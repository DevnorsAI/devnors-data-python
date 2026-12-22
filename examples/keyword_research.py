"""Keyword research: traffic index, search suggestions, long-tail words, WeChat Index.

    export DEVNORS_API_KEY=devnors_sk_live_xxx
    python examples/keyword_research.py 劳动合同 竞业限制

Capabilities: content/keyword_index, content/suggest_list, content/keyword_word,
content/wechat_index_v2. 4 calls per run; keyword_index and wechat_index_v2 bill per keyword.
These are third-party commercial signals, not official platform data; each hit carries a
`disclaimer` field describing the data's scope.
"""

from __future__ import annotations

import sys

from devnors_data import DevnorsData, DevnorsDataError


def main(argv: list[str]) -> int:
    words = argv or ["劳动合同", "竞业限制"]
    seed = words[0]
    try:
        client = DevnorsData(timeout=120)  # reads DEVNORS_API_KEY; 120 s as the platform recommends

        print("== Traffic index")
        res = client.content_keyword_index("|".join(words))  # up to 50 words, "|"-separated
        for hit in res["hits"]:
            print(f"  {(hit.get('keyword') or '-'):<12} index={hit.get('index')} "
                  f"mobile={hit.get('mobile_index')} douyin={hit.get('douyin_index')} "
                  f"cpc={hit.get('bidword_price')}")
        if res["hits"]:
            print(f"  ({res['hits'][0].get('disclaimer')})")

        print(f"\n== Baidu suggestions for {seed!r}")
        res = client.content_suggest_list(seed, filters={"platform": "baidu"}, top_k=10)
        for hit in res["hits"]:
            print(f"  {hit.get('rank')}. {hit.get('keyword')}")

        print(f"\n== Long-tail keywords for {seed!r}, by traffic index")
        res = client.content_keyword_word(seed, filters={"sort_fields": 4, "sort_type": "desc"},
                                          top_k=10)
        for hit in res["hits"]:
            print(f"  {(hit.get('keyword') or '-'):<24} index={hit.get('index')} "
                  f"pc_pv={hit.get('bidword_pcpv')} mobile_pv={hit.get('bidword_wisepv')}")

        print("\n== WeChat Index, latest score (7-day series in `time_indexes`)")
        res = client.content_wechat_index_v2("|".join(words))
        for hit in res["hits"]:
            print(f"  {(hit.get('keyword') or '-'):<12} {hit.get('latest_score')}")
    except DevnorsDataError as e:
        print(f"Error [{e.code}] {e}", file=sys.stderr)
        if e.next_action:
            print(f"Next step: {e.next_action}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
