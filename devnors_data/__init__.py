"""Devnors Data Python SDK —— 一个 API Key 调用所有数据。

用法::

    from devnors_data import DevnorsData

    client = DevnorsData(api_key="devnors_sk_live_xxx")
    res = client.legal_cases("民间借贷 利息", top_k=10)
    for hit in res["hits"]:
        print(hit.get("case_no"), hit.get("title"))

契约对齐统一网关 ``POST /v1/data/query``；同步 + 异步两套客户端。
"""

from __future__ import annotations

from .client import AsyncDevnorsData, DevnorsData, DevnorsDataError

__all__ = ["DevnorsData", "AsyncDevnorsData", "DevnorsDataError"]
__version__ = "0.1.2"
