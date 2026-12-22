"""Legal research: statute articles first, then court judgments on the same topic.

    export DEVNORS_API_KEY=devnors_sk_live_xxx
    python examples/legal_research.py "民间借贷 利息"

Capabilities: legal/law_article, legal/case. Up to 4 billed calls per run.
"""

from __future__ import annotations

import sys
from collections import Counter
from typing import Any

from devnors_data import DevnorsData, DevnorsDataError


def short(text: Any, limit: int = 120) -> str:
    text = " ".join(str(text or "").split())
    return text if len(text) <= limit else text[:limit] + "…"


def show_law_articles(client: DevnorsData, topic: str) -> None:
    res = client.legal_laws(topic, filters={"law_level": "法律"}, top_k=3)
    print(f"== Law articles: {res.get('total_hits', 0)} hits (units: {res.get('units')} 分)")
    for hit in res["hits"]:
        print(f"- {hit.get('law_name')} {hit.get('article_no')}")
        print(f"  {short(hit.get('content'))}")
        print(f"  source: {hit.get('source_url')}")


def show_cases(client: DevnorsData, topic: str) -> None:
    filters = {"case_type": "民事", "court_level": "中级", "year_start": 2020}
    res = client.legal_cases(topic, filters=filters, top_k=5)
    print(f"\n== Civil judgments, intermediate courts, 2020+: {res.get('total_hits', 0)} hits")
    for hit in res["hits"]:
        print(f"- {hit.get('case_no')} | {hit.get('court_name')} | {hit.get('judgment_date')}")
        print(f"  {hit.get('cause_of_action')}: {short(hit.get('summary'))}")


def tally_causes(client: DevnorsData, topic: str, limit: int = 40) -> None:
    # paginate() follows filters.offset + top_k for you; each page is one billed call.
    hits = client.paginate("legal", "case", topic, filters={"case_type": "民事"},
                           page_size=20, max_items=limit)
    causes = Counter(hit.get("cause_of_action") or "unknown" for hit in hits)
    print(f"\n== Most common causes of action in the first {limit} civil cases")
    for cause, count in causes.most_common(5):
        print(f"  {count:>3}  {cause}")


def main(argv: list[str]) -> int:
    topic = " ".join(argv) or "民间借贷 利息"
    try:
        client = DevnorsData(timeout=120)  # reads DEVNORS_API_KEY; 120 s as the platform recommends
        show_law_articles(client, topic)
        show_cases(client, topic)
        tally_causes(client, topic)
    except DevnorsDataError as e:
        print(f"Error [{e.code}] {e}", file=sys.stderr)
        if e.next_action:
            print(f"Next step: {e.next_action}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
