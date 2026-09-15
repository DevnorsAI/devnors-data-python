"""SDK 客户端契约 + 重试 + 分页测试（plan 二·根因层守护）。"""

from __future__ import annotations

import asyncio
import json

import httpx
import pytest

from devnors_data import AsyncDevnorsData, DevnorsData, DevnorsDataError

_KEY = "devnors_sk_live_test"


def _json_resp(status: int, body: dict, headers: dict | None = None) -> httpx.Response:
    return httpx.Response(status, json=body, headers=headers or {})


# ── 鉴权 / payload / 委派 ─────────────────────────────────────────────────
def test_missing_key_raises(monkeypatch):
    monkeypatch.delenv("DEVNORS_API_KEY", raising=False)
    with pytest.raises(DevnorsDataError) as ei:
        DevnorsData(api_key="")
    assert ei.value.code == "unauthorized"


def test_query_builds_payload_and_headers(mock_http):
    seen = {}

    def handler(req: httpx.Request) -> httpx.Response:
        seen["url"] = str(req.url)
        seen["auth"] = req.headers.get("Authorization")
        seen["body"] = json.loads(req.content)
        return _json_resp(200, {"hits": [], "total_hits": 0, "status": "ok"})

    mock_http(handler)
    out = DevnorsData(api_key=_KEY).query("legal", "case", "借贷",
                                          filters={"case_type": "民事"}, top_k=5)
    assert out["status"] == "ok"
    assert seen["url"].endswith("/v1/data/query")
    assert seen["auth"] == f"Bearer {_KEY}"
    assert seen["body"] == {"domain": "legal", "type": "case", "query": "借贷",
                            "filters": {"case_type": "民事"}, "top_k": 5}


def test_convenience_methods_delegate(mock_http):
    seen = {}

    def handler(req: httpx.Request) -> httpx.Response:
        body = json.loads(req.content)
        seen.setdefault("types", []).append((body["domain"], body["type"]))
        return _json_resp(200, {"hits": [], "total_hits": 0})

    mock_http(handler)
    c = DevnorsData(api_key=_KEY)
    c.legal_cases("x")
    c.legal_laws("y")
    c.content_keyword_index("词")
    c.content_suggest_list("词", filters={"platform": "baidu"})
    c.content_keyword_word("词", top_k=20)
    c.content_bidword("example.com", top_k=20)
    c.content_wechat_index_v2("php")
    assert seen["types"] == [
        ("legal", "case"),
        ("legal", "law_article"),
        ("content", "keyword_index"),
        ("content", "suggest_list"),
        ("content", "keyword_word"),
        ("content", "bidword"),
        ("content", "wechat_index_v2"),
    ]
    assert not hasattr(c, "content_hot_rank")


# ── 错误映射 ─────────────────────────────────────────────────────────────
def test_error_prefers_server_code_and_fields(mock_http):
    def handler(req):
        return _json_resp(402, {"detail": "余额不足", "code": "insufficient_balance",
                                "retryable": False, "next_action": "去 /console 充值"},
                          headers={"X-Request-Id": "rid-123"})

    mock_http(handler)
    with pytest.raises(DevnorsDataError) as ei:
        DevnorsData(api_key=_KEY).legal_cases("x")
    e = ei.value
    assert e.status == 402 and e.code == "insufficient_balance"
    assert e.request_id == "rid-123" and e.retryable is False
    assert e.next_action == "去 /console 充值"
    assert str(e) == "余额不足"          # detail 仍是字符串


def test_error_falls_back_to_status_map(mock_http):
    def handler(req):
        return _json_resp(402, {"detail": "余额不足"})   # 无 code

    mock_http(handler)
    with pytest.raises(DevnorsDataError) as ei:
        DevnorsData(api_key=_KEY).legal_cases("x")
    assert ei.value.code == "insufficient_balance"


# ── 重试 ─────────────────────────────────────────────────────────────────
def test_retry_429_honors_retry_after_then_succeeds(mock_http, sleeps):
    calls = {"n": 0}

    def handler(req):
        calls["n"] += 1
        if calls["n"] == 1:
            return _json_resp(429, {"detail": "限流", "code": "rate_limited",
                                    "retryable": True}, headers={"Retry-After": "0"})
        return _json_resp(200, {"hits": [], "total_hits": 0, "status": "ok"})

    mock_http(handler)
    out = DevnorsData(api_key=_KEY, max_retries=2).legal_cases("x")
    assert out["status"] == "ok"
    assert calls["n"] == 2
    assert sleeps == [0.0]      # 按 Retry-After=0 精确退避一次


def test_retry_503_then_succeeds(mock_http, sleeps):
    calls = {"n": 0}

    def handler(req):
        calls["n"] += 1
        if calls["n"] <= 2:
            return _json_resp(503, {"detail": "服务暂不可用", "code": "unavailable",
                                    "retryable": True})
        return _json_resp(200, {"hits": [], "total_hits": 0, "status": "ok"})

    mock_http(handler)
    out = DevnorsData(api_key=_KEY, max_retries=2).legal_cases("x")
    assert out["status"] == "ok"
    assert calls["n"] == 3 and len(sleeps) == 2


def test_non_retryable_never_retries(mock_http, sleeps):
    calls = {"n": 0}

    def handler(req):
        calls["n"] += 1
        return _json_resp(402, {"detail": "余额不足", "code": "insufficient_balance",
                                "retryable": False})

    mock_http(handler)
    with pytest.raises(DevnorsDataError) as ei:
        DevnorsData(api_key=_KEY, max_retries=3).legal_cases("x")
    assert ei.value.code == "insufficient_balance"
    assert calls["n"] == 1 and sleeps == []      # 一次即抛，无退避


def test_retry_exhausted_raises(mock_http, sleeps):
    calls = {"n": 0}

    def handler(req):
        calls["n"] += 1
        return _json_resp(503, {"detail": "服务暂不可用", "code": "unavailable",
                                "retryable": True})

    mock_http(handler)
    with pytest.raises(DevnorsDataError) as ei:
        DevnorsData(api_key=_KEY, max_retries=1).legal_cases("x")
    assert ei.value.code == "unavailable"
    assert calls["n"] == 2 and len(sleeps) == 1   # 1 次重试后耗尽


def test_max_retries_zero_equals_old_behavior(mock_http, sleeps):
    calls = {"n": 0}

    def handler(req):
        calls["n"] += 1
        return _json_resp(503, {"detail": "服务暂不可用", "code": "unavailable",
                                "retryable": True})

    mock_http(handler)
    with pytest.raises(DevnorsDataError):
        DevnorsData(api_key=_KEY, max_retries=0).legal_cases("x")
    assert calls["n"] == 1 and sleeps == []      # 向后兼容：等同旧版不重试


# ── 分页 ─────────────────────────────────────────────────────────────────
def _paging_handler(total: int, page_size: int):
    def handler(req):
        body = json.loads(req.content)
        offset = int(body["filters"].get("offset", 0))
        size = int(body["top_k"])
        hits = [{"i": i} for i in range(offset, min(offset + size, total))]
        return _json_resp(200, {"hits": hits, "total_hits": total, "status": "ok"})
    return handler


def test_paginate_walks_all_pages(mock_http):
    mock_http(_paging_handler(total=3, page_size=2))
    items = list(DevnorsData(api_key=_KEY).paginate("legal", "case", "x", page_size=2))
    assert [h["i"] for h in items] == [0, 1, 2]


def test_paginate_respects_max_items(mock_http):
    mock_http(_paging_handler(total=10, page_size=2))
    items = list(DevnorsData(api_key=_KEY).paginate("legal", "case", "x",
                                                    page_size=2, max_items=3))
    assert [h["i"] for h in items] == [0, 1, 2]


# ── 异步 ─────────────────────────────────────────────────────────────────
def test_async_query_and_retry(mock_http, sleeps):
    calls = {"n": 0}

    def handler(req):
        calls["n"] += 1
        if calls["n"] == 1:
            return _json_resp(503, {"detail": "服务暂不可用", "code": "unavailable",
                                    "retryable": True})
        return _json_resp(200, {"hits": [], "total_hits": 0, "status": "ok"})

    mock_http(handler)

    async def run():
        return await AsyncDevnorsData(api_key=_KEY, max_retries=2).legal_cases("x")

    out = asyncio.run(run())
    assert out["status"] == "ok" and calls["n"] == 2 and len(sleeps) == 1


def test_async_paginate(mock_http):
    mock_http(_paging_handler(total=3, page_size=2))

    async def run():
        got = []
        async for h in AsyncDevnorsData(api_key=_KEY).paginate("legal", "case", "x",
                                                               page_size=2):
            got.append(h["i"])
        return got

    assert asyncio.run(run()) == [0, 1, 2]
