"""Batch lookups with AsyncDevnorsData: many companies at once, with bounded concurrency.

    export DEVNORS_API_KEY=devnors_sk_...
    python examples/async_batch.py 北京百度网讯科技有限公司 中航重机股份有限公司

Capability: enterprise/baseinfo_normal. One billed call per company.
A failed lookup is reported in its row and does not cancel the others.
"""

from __future__ import annotations

import asyncio
import sys
from typing import Any, Union

from devnors_data import AsyncDevnorsData, DevnorsDataError

DEFAULT_COMPANIES = [
    "北京百度网讯科技有限公司",
    "中航重机股份有限公司",
    "深圳市振业（集团）股份有限公司",
]
MAX_CONCURRENCY = 4  # rate limits are per key; the SDK backs off on 429, but keep this modest

Result = Union[dict[str, Any], DevnorsDataError, None]  # record, error, or not found


async def lookup(client: AsyncDevnorsData, sem: asyncio.Semaphore, name: str) -> Result:
    async with sem:
        try:
            res = await client.query("enterprise", "baseinfo_normal", name, top_k=1)
        except DevnorsDataError as e:
            return e
    hits = res.get("hits") or []
    return hits[0] if hits else None


async def run(names: list[str]) -> int:
    client = AsyncDevnorsData(timeout=120)  # reads DEVNORS_API_KEY; 120 s as the platform recommends
    sem = asyncio.Semaphore(MAX_CONCURRENCY)
    results = await asyncio.gather(*(lookup(client, sem, n) for n in names))

    errors: list[DevnorsDataError] = []
    for name, result in zip(names, results):  # gather keeps input order
        if isinstance(result, DevnorsDataError):
            errors.append(result)
            print(f"- {name}: error [{result.code}] {result}")
        elif result is None:
            print(f"- {name}: not found")
        else:
            print(f"- {result.get('name')} | {result.get('creditCode')} | "
                  f"{result.get('regStatus')} | {result.get('legalPersonName')} | "
                  f"est. {result.get('estiblishTime')}")

    found = sum(isinstance(r, dict) for r in results)
    print(f"\n{found} found, {len(names) - found - len(errors)} not found, {len(errors)} failed")
    for next_action in dict.fromkeys(e.next_action for e in errors if e.next_action):
        print(f"Next step: {next_action}", file=sys.stderr)
    return 1 if errors else 0


def main(argv: list[str]) -> int:
    try:
        return asyncio.run(run(argv or DEFAULT_COMPANIES))
    except DevnorsDataError as e:  # e.g. no API key configured
        print(f"Error [{e.code}] {e}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
