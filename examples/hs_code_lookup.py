"""Customs HS code lookup: classify a product, then read the full tariff line.

    export DEVNORS_API_KEY=devnors_sk_live_xxx
    python examples/hs_code_lookup.py 自行车        # classify by product name
    python examples/hs_code_lookup.py 0101290090    # or pass a 10-digit code directly

Capabilities: trade/hs_classify, trade/hs_code_detail. 2 billed calls per run
(1 when you pass a code).
"""

from __future__ import annotations

import sys

from devnors_data import DevnorsData, DevnorsDataError

DETAIL_FIELDS = [
    ("MFN import rate", "MFNTaxRate"),
    ("Provisional import rate", "ProvisionalImportTaxRate"),
    ("General import rate", "GeneralImportTaxRate"),
    ("VAT", "VAT"),
    ("Consumption tax", "ConsumptionTaxRate"),
    ("Export rebate", "ExportTaxRebateRate"),
    ("Legal units", "Units"),
    ("Regulatory conditions", "Regulatory"),
    ("Inspection", "Inspection"),
]


def main(argv: list[str]) -> int:
    term = " ".join(argv) or "自行车"
    try:
        client = DevnorsData(timeout=120)  # reads DEVNORS_API_KEY; 120 s as the platform recommends

        if term.isdigit() and len(term) == 10:
            code = term
        else:
            res = client.query("trade", "hs_classify", term,
                               filters={"filterfailurecode": True}, top_k=5)  # skip expired codes
            if not res["hits"]:
                print(f"No HS code found for {term!r}. Try a more common product name.")
                return 0
            print(f"== Classification candidates for {term!r}")
            for hit in res["hits"]:
                print(f"  {hit.get('HSCode')}  {hit.get('HSName')}  ({hit.get('InstanceName')})")
            code = res["hits"][0]["HSCode"]

        res = client.query("trade", "hs_code_detail", code, top_k=1)
        if not res["hits"]:
            print(f"No tariff line for code {code}.")
            return 0
        line = res["hits"][0]
        print(f"\n== {line.get('HSCode')} {line.get('Name')}")
        for label, field in DETAIL_FIELDS:
            print(f"  {label:<24} {line.get(field) or '-'}")
    except DevnorsDataError as e:
        print(f"Error [{e.code}] {e}", file=sys.stderr)
        if e.next_action:
            print(f"Next step: {e.next_action}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
