"""SDK 测试夹具 —— 用 httpx.MockTransport 注入确定性响应，不打真网、不真 sleep。"""

from __future__ import annotations

import sys
from pathlib import Path

import httpx
import pytest

# 让 `import devnors_data` 在未安装时也可跑（CI 会 pip install -e，本地直接跑也行）
_SDK_DIR = Path(__file__).resolve().parent
if str(_SDK_DIR) not in sys.path:
    sys.path.insert(0, str(_SDK_DIR))

import devnors_data.client as cl  # noqa: E402


@pytest.fixture
def mock_http(monkeypatch):
    """返回 set_handler(handler)：把 SDK 内部的 httpx.Client/AsyncClient 换成走 MockTransport。"""
    real_client = httpx.Client
    real_async = httpx.AsyncClient

    def set_handler(handler):
        transport = httpx.MockTransport(handler)
        monkeypatch.setattr(cl.httpx, "Client",
                            lambda **kw: real_client(transport=transport, **kw))
        monkeypatch.setattr(cl.httpx, "AsyncClient",
                            lambda **kw: real_async(transport=transport, **kw))

    return set_handler


@pytest.fixture
def sleeps(monkeypatch):
    """记录退避 sleep 的秒数（同步 + 异步），并跳过真实等待，让重试测试秒回。"""
    recorded: list[float] = []

    def _sync_sleep(sec):
        recorded.append(float(sec))

    async def _async_sleep(sec):
        recorded.append(float(sec))

    monkeypatch.setattr(cl.time, "sleep", _sync_sleep)
    monkeypatch.setattr(cl.asyncio, "sleep", _async_sleep)
    return recorded
