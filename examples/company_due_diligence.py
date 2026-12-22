"""Company due diligence: find a company, read its registry record, check risk lists.

    export DEVNORS_API_KEY=devnors_sk_live_xxx
    python examples/company_due_diligence.py 北京百度网讯科技有限公司

Capabilities: enterprise/search, enterprise/baseinfo_normal, enterprise/punishment,
enterprise/abnormalinfo. 4 billed calls per run (1 if nothing matches).
"""

from __future__ import annotations

import sys
from typing import Any

from devnors_data import DevnorsData, DevnorsDataError

STOP_CODES = {"unauthorized", "insufficient_balance"}  # account problems: stop the whole report
REGISTRY_FIELDS = [
    ("Status", "regStatus"),
    ("Legal representative", "legalPersonName"),
    ("Registered capital", "regCapital"),
    ("Established", "estiblishTime"),
    ("Industry", "industry"),
    ("Address", "regLocation"),
    ("Business scope", "businessScope"),
]


def short(text: Any, limit: int = 80) -> str:
    text = " ".join(str(text or "").split())
    return text if len(text) <= limit else text[:limit] + "…"


def fetch(client: DevnorsData, type_: str, key: str, top_k: int = 20) -> dict[str, Any] | None:
    """One enterprise lookup. Returns None (and keeps the report going) if that section fails."""
    try:
        return client.query("enterprise", type_, key, top_k=top_k)
    except DevnorsDataError as e:
        if e.code in STOP_CODES:
            raise
        print(f"  ! {type_} unavailable [{e.code}] {e}")
        return None


def main(argv: list[str]) -> int:
    name = " ".join(argv) or "北京百度网讯科技有限公司"
    try:
        client = DevnorsData(timeout=120)  # reads DEVNORS_API_KEY; 120 s as the platform recommends
        matches = client.query("enterprise", "search", name, top_k=5)["hits"]
        if not matches:
            print(f"No company matches {name!r}. Try the full registered name or the "
                  "unified social credit code (统一社会信用代码).")
            return 0

        company = matches[0]
        # The credit code is the most precise key; the company id also works.
        key = str(company.get("creditCode") or company.get("id"))
        print(f"Matched: {company.get('name')} ({key})")
        for other in matches[1:]:
            print(f"  also matched: {other.get('name')} [{other.get('regStatus')}]")

        print("\n== Registry record")
        base = fetch(client, "baseinfo_normal", key, top_k=1)
        if base and base["hits"]:
            info = base["hits"][0]
            for label, field in REGISTRY_FIELDS:
                print(f"  {label:<21} {short(info.get(field)) or '-'}")
        elif base is not None:
            print("  No registry record returned.")

        print("\n== Administrative penalties (行政处罚)")
        penalties = fetch(client, "punishment", key)
        if penalties is not None:
            for hit in penalties["hits"]:
                print(f"  {hit.get('decisionDate')} {hit.get('departmentName')} "
                      f"{hit.get('punishNumber')}: {short(hit.get('content') or hit.get('type'))}")
            print(f"  total on record: {penalties.get('total_hits', len(penalties['hits']))}")

        print("\n== Abnormal operations list (经营异常)")
        abnormal = fetch(client, "abnormalinfo", key)
        if abnormal is not None:
            for hit in abnormal["hits"]:
                removed = hit.get("removeDate")
                state = f"removed {removed}" if removed else "still listed"
                print(f"  {hit.get('putDate')} {short(hit.get('putReason'))} ({state})")
            print(f"  total on record: {abnormal.get('total_hits', len(abnormal['hits']))}")
    except DevnorsDataError as e:
        print(f"Error [{e.code}] {e}", file=sys.stderr)
        if e.next_action:
            print(f"Next step: {e.next_action}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
