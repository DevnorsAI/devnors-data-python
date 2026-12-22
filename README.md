<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/DevnorsAI/devnors-data-python/main/docs/assets/banner-dark.svg">
    <img alt="Devnors Data: one API key for Chinese legal, company, content and SEO, research, customs, tender, education and cloud data" src="https://raw.githubusercontent.com/DevnorsAI/devnors-data-python/main/docs/assets/banner-light.svg" width="100%">
  </picture>
</p>

<p align="center">
  The official Python SDK for <a href="https://data.devnors.com">Devnors Data</a>. Query Chinese laws and court judgments, company registry and risk records, keyword traffic, papers and patents, customs tariffs, tenders and gaokao admissions data with one API key and one <code>query()</code> method: 8 domains, 71 data types.
</p>

<p align="center">
  <a href="https://pypi.org/project/devnors-data/"><img alt="PyPI version" src="https://img.shields.io/pypi/v/devnors-data?color=1F53FF"></a>
  <a href="https://pypi.org/project/devnors-data/"><img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-1F53FF"></a>
  <a href="https://github.com/DevnorsAI/devnors-data-python/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1F53FF"></a>
  <a href="https://github.com/DevnorsAI/devnors-data-python/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/DevnorsAI/devnors-data-python/actions/workflows/ci.yml/badge.svg"></a>
</p>

<p align="center">
  <a href="https://data.devnors.com/docs/usage">Docs</a> ·
  <a href="https://data.devnors.com/console">Get an API key</a> ·
  <a href="https://data.devnors.com/pricing">Pricing</a> ·
  <a href="https://github.com/DevnorsAI/devnors-data-mcp">MCP Server</a> ·
  <a href="https://github.com/DevnorsAI/devnors-data-python/blob/main/CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/DevnorsAI/devnors-data-python/blob/main/README.zh-CN.md">中文</a>
</p>

> **Before you start**
>
> - **Sign up with a phone number. No invite code needed.** Create an account in the [console](https://data.devnors.com/console). The invite code field on the sign-up form is optional, and new accounts get free call credits.<!-- TODO(maintainers): state the free credit amount -->
> - **Pay per call, in RMB.** Each response reports its cost in `units` (fen/分, 1/100 CNY). Legal bundles start at 19.9 元 for 30 days, with 300 calls each of the three legal types (about 2.2 分 per call). Prices for every type are on the [pricing page](https://data.devnors.com/pricing).
> - **The data is in Chinese.** Queries, filter values and results are Chinese text.

## Install

```bash
pip install devnors-data
```

Python 3.9+. The only dependency is `httpx`. Sync and async clients are included.

## Quickstart

Sign up in the [console](https://data.devnors.com/console) with a phone number and create a key, then `export DEVNORS_API_KEY=devnors_sk_live_xxx` (PowerShell: `$env:DEVNORS_API_KEY = "devnors_sk_live_xxx"`).

```python
from devnors_data import DevnorsData

client = DevnorsData()  # reads DEVNORS_API_KEY; or DevnorsData(api_key="devnors_sk_...")

res = client.legal_laws("合同解除 违约金", top_k=3)  # "contract termination, liquidated damages"
for hit in res["hits"]:
    print(hit.get("law_name"), hit.get("article_no"), hit.get("source_url"))  # link to the official text
print(res["total_hits"], "matches, charged", res.get("units"), "分")
```

Every call returns a `dict`. The main keys:

| Key | Meaning |
|---|---|
| `hits` | List of result dicts. Fields differ by type and are listed under `hit_fields` in [capabilities.json](https://data.devnors.com/capabilities.json) |
| `total_hits` | Total number of matches. `paginate()` uses it to know when to stop |
| `units` | What this call cost, in **分** (fen, CNY cents; 100 分 = 1 元) |
| `amount_cny` | The same cost in 元 |
| `request_id` | Include it when you report a problem |

`query()` always sends `top_k`. It defaults to 5, so pass a larger value when you want more, up to 100. Some types allow fewer per page, for example 20 for `enterprise` and `education` lists and 10 for `cloud.web_search` and `research.scholar_search`.

You can see what each type returns before you have a key: every entry in [capabilities.json](https://data.devnors.com/capabilities.json) lists its `hit_fields` and an `example_query`.
<!-- TODO(maintainers): add a collapsed, truncated real response captured from the quickstart call (do not hand-write values) -->

## What you can query

| Domain | `domain` | Types | What you get | Common types |
|---|---|:-:|---|---|
| Legal | `legal` | 3 | Current laws and regulations, with `source_url` links to the official text; court judgments | `case`, `law_article`, `law_catalog` |
| Companies | `enterprise` | 19 | Registration details and contacts, shareholders and investments, key personnel and change history, court hearing notices, announcements and filings, administrative penalties, business-anomaly and serious-violation lists, software and work copyrights, listed-company profiles, announcements, share changes and dividends | `search`, `baseinfo_normal`, `holder`, `punishment` |
| Content and SEO | `content` | 5 | Keyword traffic index, autocomplete suggestions from 16 sources (incl. mobile), long-tail keywords, a site's paid-search keywords, WeChat Index | `keyword_index`, `suggest_list`, `keyword_word` |
| Research | `research` | 8 | Search and detail lookups for papers, patents, journals and conferences, and scholars | `paper_search`, `patent_detail`, `scholar_search` |
| Customs and trade | `trade` | 5 | HS code lookup, product-to-HS classification, full tariff detail (MFN, VAT, rebate, declaration elements), code change log | `hs_classify`, `hs_code_detail` |
| Tenders | `tender` | 4 | Tender and award notices filtered by region, amount and date; full notice text; project timeline | `search`, `detail`, `timeline` |
| Education | `education` | 22 | Universities, admission cut-off scores, score-to-rank tables (一分一段), admissions data, discipline evaluations, gaokao reach/match/safety recommendations | `school_search`, `score_query`, `volunteer_list` |
| Cloud utilities | `cloud` | 5 | Parcel tracking, web search, text embeddings, VAT invoice OCR | `express`, `web_search`, `text_vector` |

<details>
<summary><b>All 71 types</b></summary>

- **legal**: `case` court judgments · `law_article` law and regulation articles · `law_catalog` law and regulation catalog
- **enterprise**: `search` company search · `baseinfo_normal` registration details · `contact` contact info · `staff` key personnel · `holder` shareholders · `invest` outbound investments · `changeinfo` change history · `kt_announcement` court hearing notices · `court_announcement` court announcements · `court_register` case filings · `punishment` administrative penalties · `illegal` serious violations · `abnormalinfo` business anomalies · `copy_reg` software copyrights · `copy_reg_works` work copyrights · `company_info` listed-company profile · `stock_announcement` listed-company announcements · `equity_change` share-capital changes · `bonus_info` dividends
- **content**: `keyword_index` keyword traffic index · `suggest_list` autocomplete suggestions · `keyword_word` long-tail keywords · `bidword` a site's paid-search keywords · `wechat_index_v2` WeChat Index (7 days)
- **research**: `paper_search` · `paper_detail` · `patent_search` · `patent_detail` · `journal_search` · `journal_detail` · `scholar_search` · `scholar_detail`
- **trade**: `hs_code_search` HS code / tariff name lookup · `hs_code_detail` full tariff detail · `hs_classify` classify by product name · `hs_code_map` HS category tree · `hs_code_updates` code change log
- **tender**: `search` tender and award search · `query_advanced` advanced query · `detail` notice detail · `timeline` project timeline
- **education**: `school_query` · `school_search` · `school_list` · `school_detail` · `school_batch` universities · `score_query` · `score_list` cut-off scores · `admit_query` · `admit_list` admissions data · `segment_query` · `segment_list` score-to-rank tables · `rank_query` · `rank_list` rank-to-score lookups · `volunteer_list` reach/match/safety picks · `volunteer_query` Holland code to majors · `discipline_query` · `discipline_list` discipline evaluations · `career_list` careers · `city_list` city industries · `school_types` · `score_provinces` · `segment_provinces` reference lists
- **cloud**: `express` parcel tracking · `express_com` courier codes · `web_search` web search · `text_vector` text embeddings · `invoice_ocr` VAT invoice OCR

Each type's filters, required fields and response fields are listed in [capabilities.json](https://data.devnors.com/capabilities.json) and on each type's docs page, `https://data.devnors.com/docs/<domain>/<type>` (for example [legal/case](https://data.devnors.com/docs/legal/case)).
</details>

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/DevnorsAI/devnors-data-python/main/docs/assets/how-it-works-dark.svg">
    <img alt="Your code or agent calls query(); the SDK sends POST /v1/data/query with your API key; Devnors Data routes by domain and type and returns structured hits, cost and request_id" src="https://raw.githubusercontent.com/DevnorsAI/devnors-data-python/main/docs/assets/how-it-works-light.svg" width="100%">
  </picture>
</p>

The SDK is a thin client. Each `query()` sends one HTTPS request with your key as a Bearer token. The gateway routes the request by `domain` and `type`, bills the call, and returns `hits` together with the cost and a `request_id`. You can make the same request without the SDK:

```bash
curl https://data.devnors.com/v1/data/query \
  -H "Authorization: Bearer $DEVNORS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"domain":"legal","type":"case","query":"借款合同纠纷","top_k":5}'
```

## Why Devnors Data

- **One key, one method.** All 71 types across 8 domains go through `POST /v1/data/query`; in Python that is `client.query(domain, type, query, filters=..., top_k=...)`.
- **Law articles link to the official text.** Statutes come from the National People's Congress law database, the State Council and the national database of departmental rules, and provincial people's congress websites; each law-article hit has a `source_url`.
- **Built for agents.** Errors carry `code`, `retryable` and `next_action`, and the full spec is machine-readable: [capabilities.json](https://data.devnors.com/capabilities.json) and [llms.txt](https://data.devnors.com/llms.txt).

## Recipes

These snippets assume `client = DevnorsData()` from the Quickstart. The filter names are copied from `capabilities.json`. For brevity they skip empty-result checks; the scripts in [`examples/`](https://github.com/DevnorsAI/devnors-data-python/tree/main/examples) handle them.

**Legal research: judgments with structured filters, plus the governing articles**

```python
cases = client.query(
    "legal", "case", "房屋买卖 定金",  # "home sale, deposit"
    filters={"case_type": "民事", "court_level": "中级", "trial_procedure": "二审",  # civil, intermediate court, appeal
             "province": "北京市", "year_start": 2020, "year_end": 2024},
    top_k=10,
)
for c in cases["hits"]:
    print(c.get("case_no"), c.get("cause_of_action"), c.get("judgment_result"))

laws = client.legal_laws("定金 违约", filters={"law_name": "中华人民共和国民法典"})  # "deposit, breach", Civil Code
for a in laws["hits"]:
    print(a.get("law_name"), a.get("article_no"), a.get("source_url"))
```

**What a `legal.case` hit contains:** `case_no`, `court_name`, `cause_of_action`, `case_type`, `judgment_date`, `judgment_result`, `summary` and `applied_laws` (cited articles). `source_url` comes with law-article and law-catalog hits.<!-- TODO(maintainers): name the judgment source database, its volume and date range, how often it updates, and whether full text or a link to the original is available -->

**`legal.law_article` filters:** `law_name`, `law_level` (法律 / 行政法规 / 地方性法规 / 司法解释 and so on) and `jurisdiction_scope` (`national` or a province name).

**Company due diligence: search, then registration details, then risk records**

```python
found = client.query("enterprise", "search", filters={"keyword": "北京百度网讯科技有限公司"}, top_k=1)
credit_code = found["hits"][0]["creditCode"]

base = client.query("enterprise", "baseinfo_normal", filters={"keyword": credit_code}, top_k=1)["hits"][0]
print(base.get("name"), base.get("regStatus"), base.get("legalPersonName"), base.get("regCapital"))

for risk in ("punishment", "abnormalinfo", "illegal"):  # penalties, business anomalies, serious violations
    r = client.query("enterprise", risk, filters={"keyword": credit_code}, top_k=20)
    print(risk, r.get("total_hits"), "records")
```

<details>
<summary><b>Keyword research</b>: traffic index, autocomplete and long-tail terms</summary>

```python
idx = client.content_keyword_index("劳动仲裁|劳动合同")  # "labor arbitration|labor contract"; billed per keyword
for k in idx["hits"]:
    print(k.get("keyword"), k.get("index"), k.get("mobile_index"), k.get("douyin_index"))

sug = client.content_suggest_list("劳动仲裁", filters={"platform": "xiaohongshu"}, top_k=10)
print([s.get("keyword") for s in sug["hits"]])

tail = client.content_keyword_word("劳动仲裁", filters={"sort_fields": 4, "sort_type": "desc"}, top_k=50)
print([t.get("keyword") for t in tail["hits"][:10]])
```
</details>

<details>
<summary><b>HS code classification</b>: from product name to full tariff line</summary>

```python
cls = client.query("trade", "hs_classify", filters={"keywords": "电动自行车"}, top_k=5)  # "e-bike"
for h in cls["hits"]:
    print(h.get("HSCode"), h.get("HSName"), h.get("ExportTaxRebateRate"))

detail = client.query("trade", "hs_code_detail", filters={"code": cls["hits"][0]["HSCode"]}, top_k=1)
d = detail["hits"][0]
print(d.get("MFNTaxRate"), d.get("VAT"), d.get("Regulatory"), d.get("Reporting"))
```
</details>

<details>
<summary><b>Tender monitoring</b>: award notices in one province, then the whole project timeline</summary>

```python
bids = client.query(
    "tender", "search", "智慧城市",  # "smart city"
    filters={"bid_type": "中标", "provinces": "广东省", "begin_date": "2024-01-01",  # award notices, Guangdong
             "end_date": "2024-12-31", "min_amount": 100},  # amounts in 万元 (10,000 CNY)
    top_k=20,
)
for b in bids["hits"]:
    print(b.get("pub_time"), b.get("title"), b.get("money_wan"), b.get("winner_names"))

timeline = client.query("tender", "timeline", filters={"bid_url": bids["hits"][0]["url"]}, top_k=50)
for t in timeline["hits"]:
    print(t.get("pub_time"), t.get("bid_process"), t.get("title"))
```
</details>

<details>
<summary><b>Gaokao (college entrance exam) planning</b>: reach/match/safety picks and rank lookups</summary>

```python
recs = client.query("education", "volunteer_list",
                    filters={"score": 600, "province": "河北", "subject": "物理"}, top_k=10)  # Hebei, physics track
for r in recs["hits"]:
    print(r.get("level"), r.get("school_name"), r.get("line"), r.get("diff"))  # level: rush / stable / safe

rank = client.query("education", "rank_query", filters={"province": "云南", "rank": 57, "subject": "历史"})
for x in rank["hits"]:
    print(x.get("year"), x.get("score_range"), x.get("rank_range"))
```
</details>

More complete scripts are in [`examples/`](https://github.com/DevnorsAI/devnors-data-python/tree/main/examples).

## Use with AI agents

**As a function-calling tool.** Any LLM that supports tool or function calling can use `query()` as a single generic tool. Build the tool description from the live spec, so the model sees every available `domain`/`type` pair and its filter names. The full capability descriptions add up to about 10,000 characters and would go out with every request, so this keeps only labels and filter names (under 5,000); filter on `c["domain"]` to send fewer.

```python
import httpx
from devnors_data import DevnorsData, DevnorsDataError

client = DevnorsData()
spec = httpx.get("https://data.devnors.com/capabilities.json", timeout=20).json()

def describe(c: dict) -> str:
    names = [f["name"] for f in c.get("filters", []) if f["name"] != "offset"]
    return f'- {c["domain"]}/{c["type"]}: {c["label"]}' + (f' (filters: {", ".join(names)})' if names else "")

catalog = "\n".join(describe(c) for c in spec["capabilities"] if c["status"] == "live")

devnors_tool = {
    "name": "devnors_query",
    "description": "Query Chinese legal, enterprise, content, research, customs, tender, "
                   "education and cloud data. Available domain/type pairs:\n" + catalog,
    "input_schema": {  # JSON Schema. OpenAI-style function calling names this field "parameters"
        "type": "object",
        "properties": {
            "domain": {"type": "string"},
            "type": {"type": "string"},
            "query": {"type": "string", "description": "Search text, company name, HS code, etc."},
            "filters": {"type": "object", "description": 'Per-type filters, e.g. {"keyword": "..."}'},
            "top_k": {"type": "integer", "minimum": 1, "maximum": 100},
        },
        "required": ["domain", "type"],
    },
}

def run_devnors_query(args: dict) -> dict:
    """Run one tool call. Return errors to the model as data so it can fix the call or tell the user."""
    try:
        return client.query(args["domain"], args["type"], args.get("query", ""),
                            filters=args.get("filters"), top_k=args.get("top_k", 5))
    except DevnorsDataError as e:
        return {"error": e.code, "retryable": e.retryable, "next_action": e.next_action, "message": str(e)}
```

For OpenAI-compatible chat APIs, which many Chinese model providers also offer (for example DeepSeek, Qwen and GLM), rename `input_schema` to `parameters` and wrap the tool as `{"type": "function", "function": {...}}`. For that conversion and a complete tool-calling loop, see `openai_style()` and `dispatch()` in [`examples/agent_tool_calling.py`](https://github.com/DevnorsAI/devnors-data-python/blob/main/examples/agent_tool_calling.py).

**As an MCP server, with no code.** To use the data in Cursor, WorkBuddy, Claude Desktop, Codex or another MCP client, use [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp). You can connect to the remote server at `https://data.devnors.com/mcp` with `Authorization: Bearer <your key>`, which needs no local Python, or run it locally with `pip install devnors-mcp` (stdio). Both use the same key and the same billing. For clients that accept `url` and `headers` in an `mcpServers` config, such as Cursor and WorkBuddy:

```json
{
  "mcpServers": {
    "devnors-data": {
      "type": "http",
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer devnors_sk_live_xxx" }
    }
  }
}
```

For other clients, such as Claude Desktop, follow the setup in [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp).

## Async

`AsyncDevnorsData` has the same methods as `DevnorsData`. Await them, and use `async for` with `paginate()`.

```python
import asyncio
from devnors_data import AsyncDevnorsData

async def main():
    client = AsyncDevnorsData()
    cases, laws = await asyncio.gather(
        client.legal_cases("交通事故 责任认定", top_k=5),  # "traffic accident, liability"
        client.legal_laws("机动车 交通事故 责任"),
    )
    print(cases["total_hits"], len(laws["hits"]))

    async for hit in client.paginate("legal", "case", "交通事故", page_size=20, max_items=60):
        print(hit.get("case_no"))

asyncio.run(main())
```

Rate limits apply per key.<!-- TODO(maintainers): state the per-key rate limit --> The SDK backs off on `429`; for batch jobs, cap concurrency with an `asyncio.Semaphore`.

## Pagination

`paginate()` yields hits one at a time. It advances `filters.offset` by the page size and stops when it reaches `total_hits`, gets a short or empty page, or has yielded `max_items` hits:

```python
for hit in client.paginate("enterprise", "court_register", filters={"keyword": "北京百度网讯科技有限公司"},
                           page_size=20, max_items=100):
    print(hit.get("caseNo"), hit.get("caseReason"), hit.get("filingDate"))
```

- **Each page is a billed call.** Use `max_items` to cap spend.
- Use it only with types that support pagination (`supports_pagination: true` in capabilities.json), and keep `page_size` within each type's per-page limit.
- To page by hand, pass `filters={"offset": 40}` together with `top_k=20`.

## Errors and retries

Every failure raises `DevnorsDataError` with `.status`, `.code`, `.retryable`, `.next_action` and `.request_id`. When the server returns a `code`, the SDK uses it as is. The full list is on the [error codes page](https://data.devnors.com/docs/errors).

| `code` | HTTP | Retryable | What to do |
|---|:-:|:-:|---|
| `unauthorized` | 401 | no | The key is missing or invalid. Create one in the [console](https://data.devnors.com/console). If no key is passed and `DEVNORS_API_KEY` is unset, the constructor raises this too |
| `insufficient_balance` | 402 | no | Top up or buy a legal bundle at [console/recharge](https://data.devnors.com/console/recharge). Don't retry until you have done so |
| `invalid_capability` | 400 | no | The `domain`/`type` pair is invalid. Check `capabilities.json` |
| `rate_limited` | 429 | yes | The SDK waits for `Retry-After`, then retries |
| `not_implemented` | 501 | no | The domain is planned but not live yet |
| `upstream_error` | 502 | yes | The data fetch failed and the charge was refunded. The SDK retries |
| `unavailable` | 503 | yes | A temporary outage. The SDK retries. Network errors also raise this code, after retries run out (`status == 0`) |

**Timeouts.** The default timeout is 20 s. The platform recommends 120 s and no less than 60 s ([usage guide](https://data.devnors.com/docs/usage)). A call that times out on your side may already have been billed, and the SDK will send it again, so set a generous timeout.

```python
from devnors_data import DevnorsData, DevnorsDataError

client = DevnorsData(timeout=120)  # platform guidance: 120 s, never below 60 s; max_retries=0 turns retries off
try:
    res = client.legal_cases("劳动争议 加班费")  # "labor dispute, overtime pay"
except DevnorsDataError as e:
    print(e.status, e.code, e.retryable, e.request_id)
    print(e.next_action)  # a concrete next step, e.g. where to top up
```

<details>
<summary><b>Retry policy details</b></summary>

By default the SDK makes 2 retries, so 3 attempts in total. It retries HTTP 429/500/502/503/504 and any network error, including read timeouts. It waits 0.5 s, 1 s, 2 s and so on between attempts (capped at 8 s, ±20% jitter). When the response has a `Retry-After` header, it waits exactly that long, with no cap. If the server returns a `retryable` flag, the SDK follows the flag instead of the status code; without a flag, 400/401/402/501 are never retried.
</details>

## Billing

- **Pay per call, priced in RMB.** New accounts get free call credits when they sign up. Payment in the console is by Alipay or WeChat Pay.
- Every successful response includes `units` (the cost in 分; 100 分 = 1 元) and `amount_cny` (the same cost in 元). Add up `units` to track spend in your own logs.
- `content.keyword_index` and `content.wechat_index_v2` bill **per keyword**: a batch of N keywords costs N × the unit price.
- Not billed: parameter errors (400), authentication failures (401) and domains that are not live yet (501). If the data fetch fails after the charge (`upstream_error`, 502), the charge is refunded automatically. Some types bill repeat queries at a lower cache price; see [pricing](https://data.devnors.com/pricing).
- **Legal bundles** from 19.9 元 for 30 days. Each tier includes a fixed number of `legal.case`, `legal.law_article` and `legal.law_catalog` calls (the 19.9 元 tier has 300 of each). Buy them on [console/recharge](https://data.devnors.com/console/recharge). Calls beyond the bundle, and calls to all other types, are billed from your balance.
- Current per-type prices are on the [pricing page](https://data.devnors.com/pricing) and in the [console](https://data.devnors.com/console/pricing).

## FAQ

**Where does the data come from, and is it official?**
Legal data comes from official public sources: the National People's Congress law database, the State Council and the national database of departmental rules, provincial people's congress websites and the judicial case database. Law-article and law-catalog hits carry `source_url`. Not every domain is official: keyword indexes, the WeChat Index and paid-search keywords are third-party data, as their capability descriptions state. Hits in the content, research, trade, tender and education domains carry `source` and `disclaimer` fields that name the source and describe the data's scope; each type's [docs page](https://data.devnors.com/docs/query) has the details. All results are for search and research. They are not legal advice.
<!-- TODO(maintainers): state the sources of the enterprise data, whose hits carry no source or disclaimer field -->

**Do I need an invite code?**
No. The invite code field on the sign-up form is optional. A phone number is enough, and new accounts get free credits as soon as they register.

**Can I use it from outside mainland China?**
The data, queries and results are in Chinese. Sign-up currently takes a mainland China (+86) mobile number, and payment is in RMB by Alipay or WeChat Pay.
<!-- TODO(maintainers): Other payment methods? Is there an English console? -->

**Can I set a custom API address (`base_url`)?**
Yes. Pass `DevnorsData(base_url="https://your-gateway.example.com")`. The SDK reads only the API key from the environment (`DEVNORS_API_KEY`). To set the base URL from config, pass it explicitly, e.g. `base_url=os.environ["MY_DEVNORS_URL"]`.

**Should I use the SDK or the MCP server?**
Use the SDK when you write the code yourself: pipelines, backends, or your own agent loop. Use the [MCP server](https://github.com/DevnorsAI/devnors-data-mcp) when an existing MCP client should call the data without code. Both use the same key and the same billing, and the local MCP server is built on this SDK.

## Related projects

- [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp): an MCP server for the same API (remote HTTP or local stdio).
- [Devnors Data docs](https://data.devnors.com/docs/query): the unified query reference, with a page for each type at `/docs/<domain>/<type>` listing its filters and response fields.
- [capabilities.json](https://data.devnors.com/capabilities.json) · [llms.txt](https://data.devnors.com/llms.txt): machine-readable specs.
- [Devnors 得若](https://devnors.com): the general-purpose AI agent (writing, slides, contract review, legal Q&A) from the same team.

## Contributing

Issues and pull requests are welcome. If you report a data problem, include the `request_id`, the `domain`/`type` and your query, and never your API key. Report security issues privately, as described in [SECURITY.md](https://github.com/DevnorsAI/devnors-data-python/blob/main/.github/SECURITY.md). The test suite uses `httpx.MockTransport`, so it needs no network access and no API key:

```bash
git clone https://github.com/DevnorsAI/devnors-data-python.git
cd devnors-data-python
pip install -e . pytest
pytest -q
```

## License

[MIT](https://github.com/DevnorsAI/devnors-data-python/blob/main/LICENSE)
