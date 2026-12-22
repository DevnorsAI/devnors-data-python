<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-en-dark.svg">
    <img alt="Python SDK for Chinese court judgments, laws, company records and HS codes: three lines of Python search for 合同解除 (contract termination), and the result card shows Article 563 of the Civil Code of the PRC with a link to its official source" src="docs/assets/hero-en-light.svg" width="100%">
  </picture>
</p>

<div align="center">

# Devnors Data Python&nbsp;SDK

</div>

<p align="center">
  <b>One API key, all the data</b><br>
  Chinese data APIs built for AI&nbsp;agents
</p>

<p align="center">
  <a href="https://data.devnors.com/console"><b>Get&nbsp;an&nbsp;API&nbsp;key</b></a>&nbsp;·&nbsp;
  <a href="https://data.devnors.com/docs/usage"><b>Docs</b></a>&nbsp;·&nbsp;
  <a href="https://data.devnors.com/pricing">Pricing</a>&nbsp;·&nbsp;
  <a href="https://github.com/DevnorsAI/devnors-data-mcp">MCP&nbsp;Server</a>&nbsp;·&nbsp;
  <a href="CHANGELOG.md">Changelog</a>&nbsp;·&nbsp;
  <a href="README.md">简体中文</a>&nbsp;|&nbsp;<b>English</b>
</p>

<p align="center">
  <a href="https://pypi.org/project/devnors-data/"><img alt="PyPI version" src="https://img.shields.io/pypi/v/devnors-data?style=flat-square&label=PyPI&labelColor=334155&color=1F53FF"></a>
  <a href="https://pypi.org/project/devnors-data/"><img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-1F53FF?style=flat-square&labelColor=334155"></a>
  <a href="https://github.com/DevnorsAI/devnors-data-python/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/DevnorsAI/devnors-data-python/ci.yml?branch=main&style=flat-square&label=CI&labelColor=334155"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1F53FF?style=flat-square&labelColor=334155"></a>
</p>

`devnors-data` is the official Python SDK for [Devnors Data](https://data.devnors.com)'s Chinese legal, company and customs data APIs. One API key and one `query()` cover court judgments, laws and regulations, company registry and risk records, HS codes, papers and patents, tenders and gaokao (college admissions) data: 8 domains, 71 capabilities. Results are structured JSON in Chinese, and law articles link to the official text.

- **One key, 71 capabilities**: all through the same `query()`, with sync and async clients and one dependency, `httpx`.
- **Official sources for laws**: legal data comes from the National People's Congress law database and other official sources, and law-article hits carry a `source_url` back to the official text.
- **Built for agents**: a JSON capability spec the model can check its arguments against, and errors that say whether to retry and what to do next.

## Quickstart

1. **Sign up.** Create an API key in the [console](https://data.devnors.com/console) with a mainland China (+86) phone number. No invite code is needed, and new accounts get ¥1 of free credit.
2. **Install** (Python 3.9+):

   ```bash
   pip install devnors-data
   ```

3. **Run a query.** Set your key as the `DEVNORS_API_KEY` environment variable:

   ```bash
   export DEVNORS_API_KEY=devnors_sk_live_xxx
   # PowerShell: $env:DEVNORS_API_KEY="devnors_sk_live_xxx"
   ```

   Then search the law articles for 合同解除 (contract termination):

   ```python
   from devnors_data import DevnorsData

   client = DevnorsData(timeout=120)
   res = client.legal_laws("合同解除", top_k=3)

   for hit in res["hits"]:
       print(hit.get("law_name"), hit.get("article_no"))
       print("  source:", hit.get("source_url"))
   print("cost:", res.get("units"), "fen")
   ```

Every call returns a `dict`: `hits` holds the results, `units` is the cost in fen (1/100 CNY), and `request_id` identifies the call. `top_k` defaults to 5, up to 100. Each capability's response fields are listed under `hit_fields` in [capabilities.json](https://data.devnors.com/capabilities.json), no account needed.

<p align="center">
  <img alt="Legal data API terminal demo: after installing devnors-data, demo.py searches the Civil Code for 合同解除 (contract termination) and prints each matching article number with its official source_url" src="docs/assets/demo.svg" width="100%">
</p>
<p align="center"><i>Search 合同解除 (contract termination): every matching article comes with its official <code>source_url</code>.</i></p>

<details>
<summary><b>Without the SDK: call the API with curl</b></summary>

This is the request the SDK sends, so you can make the same call from any language:

```bash
curl https://data.devnors.com/v1/data/query \
  -H "Authorization: Bearer $DEVNORS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"domain":"legal","type":"case","query":"借款合同纠纷","top_k":5}'
```
</details>

## What you can query

<table align="center">
  <tr>
    <td align="center" width="25%"><img src="docs/assets/icons/legal.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/legal"><b>Legal</b></a><br>Judgments<br>Laws<br><b>3</b> in all</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/enterprise.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/enterprise"><b>Company</b></a><br>Registry<br>Risk<br><b>19</b> in all</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/trade.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/trade"><b>Customs</b></a><br>HS codes<br>Classify<br><b>5</b> in all</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/research.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/research"><b>Research</b></a><br>Papers<br>Patents<br><b>8</b> in all</sub></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="docs/assets/icons/tender.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/tender"><b>Tenders</b></a><br>Notices<br>Timelines<br><b>4</b> in all</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/education.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/education"><b>Gaokao</b></a><br>Schools<br>Scores<br><b>22</b> in all</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/content.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/content"><b>Content</b></a><br>Keywords<br>Long tail<br><b>5</b> in all</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/cloud.svg" width="40" height="40" alt=""><br><sub><a href="https://data.devnors.com/docs/cloud"><b>Cloud</b></a><br>Parcels<br>Search<br><b>5</b> in all</sub></td>
  </tr>
</table>

All 8 domains and 71 capabilities go through one method: `client.query(domain, type, query, filters=..., top_k=...)`. The legal and content domains also have shortcut methods such as `legal_cases()`, `legal_laws()` and `content_keyword_index()`.

<details>
<summary><b>All 71 capabilities (<code>domain</code> / <code>type</code>)</b></summary>

| `domain` | `type` | Description |
|---|---|---|
| `legal` | `case` | Court judgments |
| | `law_article` | Law and regulation articles |
| | `law_catalog` | Law and regulation catalog |
| `enterprise` | `search` | Company search |
| | `baseinfo_normal` | Registration details |
| | `contact` | Contact details |
| | `staff` | Key personnel |
| | `holder` | Shareholders |
| | `invest` | Outbound investments |
| | `changeinfo` | Change history |
| | `kt_announcement` | Court hearing notices |
| | `court_announcement` | Court announcements |
| | `court_register` | Case filings |
| | `punishment` | Administrative penalties |
| | `illegal` | Serious violations |
| | `abnormalinfo` | Business anomalies |
| | `copy_reg` | Software copyrights |
| | `copy_reg_works` | Work copyrights |
| | `company_info` | Listed-company profile |
| | `stock_announcement` | Listed-company announcements |
| | `equity_change` | Share-capital changes |
| | `bonus_info` | Dividends |
| `trade` | `hs_code_search` | HS code or tariff-name lookup |
| | `hs_code_detail` | Full tariff detail |
| | `hs_classify` | Classify a product by name |
| | `hs_code_map` | HS category tree |
| | `hs_code_updates` | HS code change log |
| `research` | `paper_search` | Paper search |
| | `paper_detail` | Paper detail |
| | `patent_search` | Patent search |
| | `patent_detail` | Patent detail |
| | `journal_search` | Journal search |
| | `journal_detail` | Journal detail |
| | `scholar_search` | Scholar search |
| | `scholar_detail` | Scholar detail |
| `tender` | `search` | Tender and award search |
| | `query_advanced` | Advanced tender query |
| | `detail` | Notice detail |
| | `timeline` | Project timeline |
| `education` | `school_query` | University lookup |
| | `school_search` | University search |
| | `school_list` | University list |
| | `school_detail` | University detail |
| | `school_batch` | University batch lookup |
| | `score_query` | Cut-off score lookup |
| | `score_list` | Cut-off score list |
| | `admit_query` | Admissions data lookup |
| | `admit_list` | Admissions data list |
| | `segment_query` | Score-to-rank table lookup |
| | `segment_list` | Score-to-rank table list |
| | `rank_query` | Rank lookup |
| | `rank_list` | Rank list |
| | `volunteer_list` | Reach, match and safety picks |
| | `volunteer_query` | Majors by Holland code |
| | `discipline_query` | Discipline evaluation lookup |
| | `discipline_list` | Discipline evaluations by university |
| | `career_list` | Careers |
| | `city_list` | City industries |
| | `school_types` | University types |
| | `score_provinces` | Provinces with cut-off scores |
| | `segment_provinces` | Provinces with score-to-rank tables |
| `content` | `keyword_index` | Keyword traffic index |
| | `suggest_list` | Autocomplete suggestions from 16 sources, including Baidu, Douyin, Xiaohongshu and Taobao |
| | `keyword_word` | Long-tail keywords |
| | `bidword` | A site's paid-search keywords |
| | `wechat_index_v2` | WeChat Index (7 days) |
| `cloud` | `express` | Parcel tracking |
| | `express_com` | Courier codes |
| | `web_search` | Web search |
| | `text_vector` | Text embeddings |
| | `invoice_ocr` | VAT invoice OCR |

Each capability's filters, required fields and response fields are listed in [capabilities.json](https://data.devnors.com/capabilities.json) and on its docs page, `https://data.devnors.com/docs/<domain>/<type>` (for example [legal/case](https://data.devnors.com/docs/legal/case)).
</details>

## Common tasks

These snippets reuse `client` from the Quickstart; filter names come from capabilities.json.

### Court judgments and law articles

```python
# home-sale deposit disputes: civil, intermediate court, appeal, Beijing
cases = client.query("legal", "case", "房屋买卖 定金", top_k=10, filters={
    "case_type": "民事", "court_level": "中级", "trial_procedure": "二审",
    "province": "北京市", "year_start": 2020, "year_end": 2024,
})
for c in cases["hits"]:
    print(c.get("case_no"), c.get("cause_of_action"), c.get("judgment_result"))

laws = client.legal_laws("定金 违约",  # deposit, breach; in the Civil Code
                         filters={"law_name": "中华人民共和国民法典"})
for a in laws["hits"]:
    print(a.get("article_no"), a.get("source_url"))
```

Judgment hits include the case number, cause of action, result and cited articles (`applied_laws`), but no `source_url`; law-article and law-catalog hits carry a `source_url` to the official text. Law articles also filter by `law_level` (法律, 行政法规, 地方性法规, 司法解释…) and `jurisdiction_scope`.

### Company registry and risk checks

```python
name = "北京百度网讯科技有限公司"
found = client.query("enterprise", "search", filters={"keyword": name}, top_k=1)
code = found["hits"][0]["creditCode"]  # unified social credit code

base = client.query("enterprise", "baseinfo_normal",
                    filters={"keyword": code}, top_k=1)["hits"][0]
print(base.get("name"), base.get("regStatus"), base.get("legalPersonName"))

# administrative penalties, business anomalies, serious violations
for risk in ("punishment", "abnormalinfo", "illegal"):
    r = client.query("enterprise", risk, filters={"keyword": code}, top_k=20)
    print(risk, r.get("total_hits"), "records")
```

HS code lookup and classification, paper and patent search, tenders, gaokao planning and keyword research are in [examples](examples/README.md), together with complete scripts you can run.

## Use with AI agents (MCP and tool calling)

Two ways in, with the same key and the same billing:

- **MCP server, no code**: search the same data from Cursor, VS Code, Claude Code, Codex and other MCP clients, remotely with nothing to install or locally with `uvx devnors-mcp`. See [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp).
- **Tool calling, in your own agent**: register `query()` as one generic tool, `devnors_query`, described from capabilities.json, with errors handed back to the model as data. Works with Anthropic and OpenAI-compatible APIs (DeepSeek, Qwen, GLM…); see the [full example](examples/agent_tool_calling.py).

<p align="center">
  <a href="https://cursor.com/install-mcp?name=devnors-data&config=eyJ1cmwiOiJodHRwczovL2RhdGEuZGV2bm9ycy5jb20vbWNwIiwiaGVhZGVycyI6eyJBdXRob3JpemF0aW9uIjoiQmVhcmVyIGRldm5vcnNfc2tfbGl2ZV94eHgifX0%3D"><img alt="Install in Cursor" src="https://img.shields.io/badge/Cursor-Install-1F53FF?style=for-the-badge&logo=cursor&logoColor=white&labelColor=334155"></a>
  <a href="https://vscode.dev/redirect/mcp/install?name=devnors-data&inputs=%5B%7B%22type%22%3A%22promptString%22%2C%22id%22%3A%22devnors_api_key%22%2C%22description%22%3A%22Devnors%20API%20Key%20%28devnors_sk_live_xxx%29%22%2C%22password%22%3Atrue%7D%5D&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fdata.devnors.com%2Fmcp%22%2C%22headers%22%3A%7B%22Authorization%22%3A%22Bearer%20%24%7Binput%3Adevnors_api_key%7D%22%7D%7D"><img alt="Install in VS Code" src="https://img.shields.io/badge/VS_Code-Install-1F53FF?style=for-the-badge&labelColor=334155"></a><br>
  <sub>The Cursor button writes the placeholder <code>devnors_sk_live_xxx</code>; replace it with your key. VS Code asks for your key the first time the server starts.</sub>
</p>

<details>
<summary><b>Configure the remote MCP server by hand</b></summary>

The generic remote config for the `mcp.json` of Cursor and similar clients (the platform docs' WorkBuddy example also sets `"type": "http"`):

```json
{
  "mcpServers": {
    "devnors-data": {
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer devnors_sk_live_xxx" }
    }
  }
}
```

In Claude Code, add it with one command:

```bash
claude mcp add --transport http devnors-data https://data.devnors.com/mcp \
  --header "Authorization: Bearer devnors_sk_live_xxx"
```

For Codex, Claude Desktop and other clients, follow the setup in [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp).
</details>

## Advanced

<details>
<summary><b>Async: <code>AsyncDevnorsData</code></b></summary>

`AsyncDevnorsData` has the same methods as `DevnorsData`. Await them, and use `async for` with `paginate()`.

```python
import asyncio
from devnors_data import AsyncDevnorsData

async def main():
    client = AsyncDevnorsData(timeout=120)
    # traffic accident liability: judgments and law articles, concurrently
    cases, laws = await asyncio.gather(
        client.legal_cases("交通事故 责任认定", top_k=5),
        client.legal_laws("机动车 交通事故 责任"),
    )
    print(cases["total_hits"], len(laws["hits"]))

    async for hit in client.paginate(
        "legal", "case", "交通事故", page_size=20, max_items=60
    ):
        print(hit.get("case_no"))

asyncio.run(main())
```

For batch jobs, cap concurrency with an `asyncio.Semaphore`, as [examples/async_batch.py](examples/async_batch.py) does.
</details>

<details>
<summary><b>Pagination: <code>paginate()</code></b></summary>

`paginate()` yields hits one at a time. It advances `filters.offset` by the page size and stops when it reaches `total_hits`, gets a short or empty page, or has yielded `max_items` hits.

```python
pages = client.paginate(
    "enterprise", "court_register",
    filters={"keyword": "北京百度网讯科技有限公司"},
    page_size=20, max_items=100,
)
for hit in pages:
    print(hit.get("caseNo"), hit.get("caseReason"))
```

- **Each page is a billed call.** Use `max_items` to cap spend.
- Use it only with capabilities that support pagination (`supports_pagination: true` in capabilities.json), and keep `page_size` within the per-page limit, for example 20 for `enterprise` and `education` lists.
- To page by hand, pass `filters={"offset": 40}` together with `top_k=20`.
</details>

<details>
<summary><b>Errors and retries</b></summary>

Every failure raises `DevnorsDataError` with `.status`, `.code`, `.retryable`, `.next_action` and `.request_id`.

```python
from devnors_data import DevnorsData, DevnorsDataError

client = DevnorsData(timeout=120)  # max_retries=0 turns retries off
try:
    res = client.legal_cases("劳动争议 加班费")  # labor dispute, overtime pay
except DevnorsDataError as e:
    print(e.code, e.retryable, e.request_id)
    print(e.next_action)  # a concrete next step, e.g. where to top up
```

When the server returns a `code`, the SDK uses it as is. The full list is on the [error codes page](https://data.devnors.com/docs/errors).

| `code` (HTTP) | Meaning and what to do |
|---|---|
| `unauthorized` (401) | The key is missing or invalid; create one in the [console](https://data.devnors.com/console). The constructor raises this too when no key is passed and `DEVNORS_API_KEY` is unset. Not retried |
| `insufficient_balance` (402) | Top up or buy a legal bundle on the [recharge page](https://data.devnors.com/console/recharge). Don't retry until you have |
| `invalid_capability` (400) | The `domain`/`type` pair is invalid; check capabilities.json. Not retried |
| `rate_limited` (429) | Too many requests. The SDK waits for `Retry-After`, then retries |
| `not_implemented` (501) | The domain is planned but not live yet. Not retried |
| `upstream_error` (502) | The data fetch failed and the charge was refunded. The SDK retries |
| `unavailable` (503) | A temporary outage; the SDK retries. Network errors also raise this code once retries run out, with `status == 0` |

**Retry policy**: by default the SDK makes 2 retries, so 3 attempts in total. It retries HTTP 429/500/502/503/504 and any network error, including read timeouts, waiting 0.5 s, 1 s, 2 s and so on between attempts (capped at 8 s, ±20% jitter). When the response has a `Retry-After` header, it waits exactly that long, with no cap. If the server returns a `retryable` flag, the SDK follows the flag; without one, 400/401/402/501 are never retried.
</details>

<details>
<summary><b>Timeouts and the API address</b></summary>

The platform recommends a 120 s timeout and no less than 60 s, but the SDK default is 20 s. A call that times out on your side may already have been billed, and the SDK will send it again, so every example on this page passes `timeout=120`.

To go through your own gateway, pass `base_url`. The SDK reads only the API key from the environment (`DEVNORS_API_KEY`), never the address, so pass the address explicitly:

```python
from devnors_data import DevnorsData

client = DevnorsData(timeout=120, base_url="https://your-gateway.example.com")
```
</details>

## Billing

- **Pay per call, in RMB**, by Alipay or WeChat Pay; new accounts get ¥1 of free credit. Each response reports its cost as `units` (fen) and `amount_cny`. Keyword and WeChat indexes bill per keyword.
- Not billed: parameter errors (400), auth failures (401) and domains not live yet (501). Failed fetches (502) are refunded.
- **Legal bundles** start at ¥19.9 for 30 days: 300 calls each of judgments, law articles and the law catalog. See [pricing](https://data.devnors.com/pricing).

## FAQ

<details>
<summary><b>Do I need an invite code?</b></summary>

No. The invite code field on the sign-up form is optional. A phone number is enough, and new accounts get ¥1 of free credit as soon as they register.
</details>

<details>
<summary><b>Where does the data come from, and is it official?</b></summary>

Legal data comes from official public sources: the National People's Congress law database, the State Council and the national database of departmental rules, provincial people's congress websites and the judicial case database. Law-article and law-catalog hits carry `source_url`. Not every domain is official: keyword indexes, the WeChat Index and paid-search keywords are third-party data, as their capability descriptions state. Most hits in the content, research, trade, tender and education domains carry `source` (a source label) and `disclaimer` fields that describe where the data comes from and its scope (in `tender.detail`, `source` holds the notice text). All results are for search and research and are not legal advice.
</details>

<details>
<summary><b>Is there a rate limit?</b></summary>

There is no fixed per-key limit at the moment. If you do get a `429`, the SDK waits for `Retry-After` and retries; for batch jobs, cap concurrency with an `asyncio.Semaphore`.
</details>

<details>
<summary><b>Can I use it from outside mainland China?</b></summary>

The data, queries and results are in Chinese. Sign-up currently takes a mainland China (+86) mobile number, and payment is in RMB by Alipay or WeChat Pay.
</details>

## Related projects

- [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp): the Devnors Data MCP server; the local version is built on this SDK.
- [Unified query API docs](https://data.devnors.com/docs/query): each capability's filters and response fields.
- [capabilities.json](https://data.devnors.com/capabilities.json) · [llms.txt](https://data.devnors.com/llms.txt): machine-readable specs.
- [Devnors 得若](https://devnors.com): the team's legal AI agent for contracts, legal documents and statute lookup, plus writing and slides.

## Contributing

Issues and pull requests are welcome. With a data problem, include the `request_id`, `domain`/`type` and query, never your API key; report security issues privately per [SECURITY.md](.github/SECURITY.md). Tests need no network or key: `pip install -e . pytest && pytest -q`.

---

<p align="center">
  <a href="https://data.devnors.com"><img src="docs/assets/mark.svg" width="32" height="32" alt="Devnors Data"></a><br>
  <sub><a href="https://data.devnors.com">Devnors Data</a> · Released under the <a href="LICENSE">MIT License</a></sub>
</p>
