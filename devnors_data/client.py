"""Devnors Data 客户端 —— 薄封装统一网关 ``POST /v1/data/query``。

设计（对齐主仓 data_api_client 契约、遵守减法）：
  * 只有一个真正的调用出口 ``query(domain, type, ...)``；``legal_cases`` /
    ``legal_laws`` / ``paginate`` 都转调它，不各自实现。
  * 鉴权 = API Key（``Authorization: Bearer devnors_sk_...``）。
  * 402/429/503 等分别抛带语义的异常，方便调用方退避/充值。
  * **传输层可重试**：仅对协议上可重试的错误（429/5xx/连接级）自动有界退避重试；
    非重试错误（400/401/402/501）绝不重试；重试耗尽后照常抛结构化错误，最终决策交调用方。
"""

from __future__ import annotations

import asyncio
import os
import random
import time
from typing import Any, AsyncIterator, Iterator, Optional

import httpx

DEFAULT_BASE_URL = "https://data.devnors.com"

# ── 退避重试参数（不硬编：集中一处 + 依据注释，可整体调，不散落字面量）──────────────
# 默认重试 2 次（共 3 次尝试）：覆盖瞬时抖动/限流，又不显著放大尾延迟。
_RETRY_MAX_DEFAULT = 2
# 指数退避基数秒：第 n 次（0-based）退避 ≈ base * 2**n（0.5→1→2…）。取 0.5 兼顾快恢复与不打爆上游。
_BACKOFF_BASE = 0.5
# 单次退避封顶秒：防止一次等待过久卡死调用方（尾延迟可控）。
_BACKOFF_CAP = 8.0
# 抖动比例（±20%）：打散并发重试，避免惊群同时打上游。
_JITTER = 0.2
# 无 body/无 retryable 字段时，按状态码兜底判可重试（限流 + 网关/上游类 5xx）。
_RETRYABLE_STATUS = {429, 500, 502, 503, 504}


class DevnorsDataError(Exception):
    """调用失败。``status`` 为 HTTP 状态码，``code`` 为语义标签，``request_id`` 供报障对账。"""

    def __init__(self, message: str, *, status: int = 0, code: str = "error",
                 request_id: str = "", retryable: bool = False, next_action: str = ""):
        super().__init__(message)
        self.status = status
        self.code = code
        self.request_id = request_id
        self.retryable = retryable
        self.next_action = next_action


# status→语义 code 映射。code 字符串必须与服务端 app/errors.py::ERROR_CODES 同名
# （SDK 是可独立发布包不能 import app，属跨 client/server 受控例外，由服务端
#  tests/test_sdk_code_alignment.py 锁死不漂移）。服务端已在响应体回传 code 时，
# 优先采用服务端的（见下）。
STATUS_TO_CODE = {
    400: "invalid_capability",
    401: "unauthorized",
    402: "insufficient_balance",
    429: "rate_limited",
    501: "not_implemented",
    502: "upstream_error",
    503: "unavailable",
}


def _raise_for(resp: httpx.Response) -> None:
    if resp.status_code < 400:
        return
    detail = ""
    server_code = ""
    retryable = False
    next_action = ""
    try:
        body = resp.json() or {}
        detail = body.get("detail") or ""
        server_code = body.get("code") or ""   # 服务端结构化错误契约（附加字段）
        retryable = bool(body.get("retryable", False))
        next_action = body.get("next_action") or ""
    except Exception:  # noqa: BLE001
        detail = resp.text[:200]
    code = server_code or STATUS_TO_CODE.get(resp.status_code, "error")
    request_id = resp.headers.get("X-Request-Id", "")
    raise DevnorsDataError(detail or f"HTTP {resp.status_code}",
                           status=resp.status_code, code=code,
                           request_id=request_id, retryable=retryable,
                           next_action=next_action)


def _is_retryable_response(resp: httpx.Response) -> bool:
    """协议上是否可重试：优先信服务端 ``retryable`` 字段，缺省按状态码兜底。"""
    if resp.status_code < 400:
        return False
    try:
        body = resp.json() or {}
        if "retryable" in body:
            return bool(body["retryable"])
    except Exception:  # noqa: BLE001
        pass
    return resp.status_code in _RETRYABLE_STATUS


def _retry_delay(attempt: int, resp: Optional[httpx.Response]) -> float:
    """下一次重试前的等待秒数。429 优先按服务端 ``Retry-After``；否则指数退避 + 抖动 + 封顶。"""
    if resp is not None:
        ra = resp.headers.get("Retry-After")
        if ra:
            try:
                return max(0.0, float(ra))
            except ValueError:
                pass  # 非秒数（HTTP 日期等）→ 退避兜底
    delay = min(_BACKOFF_CAP, _BACKOFF_BASE * (2 ** attempt))
    return max(0.0, delay * (1 + random.uniform(-_JITTER, _JITTER)))


def _build_payload(domain: str, type_: str, query: str,
                   filters: Optional[dict], top_k: int) -> dict:
    return {
        "domain": domain,
        "type": type_,
        "query": query or "",
        "filters": filters or {},
        "top_k": int(top_k),
    }


class DevnorsData:
    """同步客户端。"""

    def __init__(self, api_key: Optional[str] = None, *,
                 base_url: str = DEFAULT_BASE_URL, timeout: float = 20.0,
                 max_retries: int = _RETRY_MAX_DEFAULT):
        self.api_key = api_key or os.getenv("DEVNORS_API_KEY", "")
        if not self.api_key:
            raise DevnorsDataError("缺少 API Key（传入 api_key= 或设环境变量 DEVNORS_API_KEY）",
                                   code="unauthorized")
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.max_retries = max(0, int(max_retries))

    def _headers(self) -> dict:
        return {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}

    def query(self, domain: str, type: str, query: str = "", *,
              filters: Optional[dict] = None, top_k: int = 5) -> dict[str, Any]:
        payload = _build_payload(domain, type, query, filters, top_k)
        url = f"{self.base_url}/v1/data/query"
        attempt = 0
        with httpx.Client(timeout=self.timeout) as client:
            while True:
                try:
                    resp = client.post(url, json=payload, headers=self._headers())
                except httpx.RequestError as e:
                    if attempt < self.max_retries:
                        time.sleep(_retry_delay(attempt, None))
                        attempt += 1
                        continue
                    raise DevnorsDataError(f"网络错误: {e}", code="unavailable",
                                           retryable=True) from e
                if resp.status_code < 400:
                    return resp.json()
                if _is_retryable_response(resp) and attempt < self.max_retries:
                    time.sleep(_retry_delay(attempt, resp))
                    attempt += 1
                    continue
                _raise_for(resp)  # 非重试 or 耗尽：抛结构化错误

    def legal_cases(self, query: str, *, filters: Optional[dict] = None,
                    top_k: int = 5) -> dict[str, Any]:
        return self.query("legal", "case", query, filters=filters, top_k=top_k)

    def legal_laws(self, query: str, *, filters: Optional[dict] = None,
                   top_k: int = 5) -> dict[str, Any]:
        return self.query("legal", "law_article", query, filters=filters, top_k=top_k)

    def content_keyword_index(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 5,
    ) -> dict[str, Any]:
        return self.query(
            "content", "keyword_index", query, filters=filters, top_k=top_k,
        )

    def content_suggest_list(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 5,
    ) -> dict[str, Any]:
        return self.query(
            "content", "suggest_list", query, filters=filters, top_k=top_k,
        )

    def content_keyword_word(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 100,
    ) -> dict[str, Any]:
        return self.query(
            "content", "keyword_word", query, filters=filters, top_k=top_k,
        )

    def content_bidword(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 100,
    ) -> dict[str, Any]:
        return self.query(
            "content", "bidword", query, filters=filters, top_k=top_k,
        )

    def content_wechat_index_v2(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 5,
    ) -> dict[str, Any]:
        return self.query(
            "content", "wechat_index_v2", query, filters=filters, top_k=top_k,
        )

    def paginate(self, domain: str, type: str, query: str = "", *,
                 filters: Optional[dict] = None, page_size: int = 20,
                 max_items: Optional[int] = None) -> Iterator[dict[str, Any]]:
        """逐条产出命中：基于 ``filters.offset + top_k`` 翻页，读 ``total_hits`` 判尽头。

        复用 :meth:`query`（减法，不另造出口）。``max_items`` 截断总量；空页或不足页即停。
        """
        base_filters = dict(filters or {})
        offset = int(base_filters.get("offset", 0) or 0)
        yielded = 0
        while True:
            f = dict(base_filters)
            f["offset"] = offset
            res = self.query(domain, type, query, filters=f, top_k=page_size)
            hits = res.get("hits") or []
            if not hits:
                return
            for h in hits:
                yield h
                yielded += 1
                if max_items is not None and yielded >= max_items:
                    return
            offset += len(hits)
            total = res.get("total_hits")
            if total is not None and offset >= int(total):
                return
            if len(hits) < page_size:
                return


class AsyncDevnorsData:
    """异步客户端（同 API，方法带 ``await``）。"""

    def __init__(self, api_key: Optional[str] = None, *,
                 base_url: str = DEFAULT_BASE_URL, timeout: float = 20.0,
                 max_retries: int = _RETRY_MAX_DEFAULT):
        self.api_key = api_key or os.getenv("DEVNORS_API_KEY", "")
        if not self.api_key:
            raise DevnorsDataError("缺少 API Key（传入 api_key= 或设环境变量 DEVNORS_API_KEY）",
                                   code="unauthorized")
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.max_retries = max(0, int(max_retries))

    def _headers(self) -> dict:
        return {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}

    async def query(self, domain: str, type: str, query: str = "", *,
                    filters: Optional[dict] = None, top_k: int = 5) -> dict[str, Any]:
        payload = _build_payload(domain, type, query, filters, top_k)
        url = f"{self.base_url}/v1/data/query"
        attempt = 0
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            while True:
                try:
                    resp = await client.post(url, json=payload, headers=self._headers())
                except httpx.RequestError as e:
                    if attempt < self.max_retries:
                        await asyncio.sleep(_retry_delay(attempt, None))
                        attempt += 1
                        continue
                    raise DevnorsDataError(f"网络错误: {e}", code="unavailable",
                                           retryable=True) from e
                if resp.status_code < 400:
                    return resp.json()
                if _is_retryable_response(resp) and attempt < self.max_retries:
                    await asyncio.sleep(_retry_delay(attempt, resp))
                    attempt += 1
                    continue
                _raise_for(resp)

    async def legal_cases(self, query: str, *, filters: Optional[dict] = None,
                          top_k: int = 5) -> dict[str, Any]:
        return await self.query("legal", "case", query, filters=filters, top_k=top_k)

    async def legal_laws(self, query: str, *, filters: Optional[dict] = None,
                         top_k: int = 5) -> dict[str, Any]:
        return await self.query("legal", "law_article", query, filters=filters, top_k=top_k)

    async def content_keyword_index(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 5,
    ) -> dict[str, Any]:
        return await self.query(
            "content", "keyword_index", query, filters=filters, top_k=top_k,
        )

    async def content_suggest_list(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 5,
    ) -> dict[str, Any]:
        return await self.query(
            "content", "suggest_list", query, filters=filters, top_k=top_k,
        )

    async def content_keyword_word(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 100,
    ) -> dict[str, Any]:
        return await self.query(
            "content", "keyword_word", query, filters=filters, top_k=top_k,
        )

    async def content_bidword(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 100,
    ) -> dict[str, Any]:
        return await self.query(
            "content", "bidword", query, filters=filters, top_k=top_k,
        )

    async def content_wechat_index_v2(
        self, query: str, *, filters: Optional[dict] = None, top_k: int = 5,
    ) -> dict[str, Any]:
        return await self.query(
            "content", "wechat_index_v2", query, filters=filters, top_k=top_k,
        )

    async def paginate(self, domain: str, type: str, query: str = "", *,
                       filters: Optional[dict] = None, page_size: int = 20,
                       max_items: Optional[int] = None) -> AsyncIterator[dict[str, Any]]:
        """异步逐条产出命中（``async for``）。语义同 :meth:`DevnorsData.paginate`。"""
        base_filters = dict(filters or {})
        offset = int(base_filters.get("offset", 0) or 0)
        yielded = 0
        while True:
            f = dict(base_filters)
            f["offset"] = offset
            res = await self.query(domain, type, query, filters=f, top_k=page_size)
            hits = res.get("hits") or []
            if not hits:
                return
            for h in hits:
                yield h
                yielded += 1
                if max_items is not None and yielded >= max_items:
                    return
            offset += len(hits)
            total = res.get("total_hits")
            if total is not None and offset >= int(total):
                return
            if len(hits) < page_size:
                return
