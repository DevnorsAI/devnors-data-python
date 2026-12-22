# Examples

Short, runnable scripts for the `devnors-data` Python SDK. Each one is self-contained: copy it into your project and change the query.

| Script | What it shows | Capabilities (`domain/type`) | Calls per run |
|---|---|---|---|
| [`legal_research.py`](legal_research.py) | Statute articles with their official `source_url`, filtered court judgments, and `paginate()` to tally causes of action | `legal/law_article`, `legal/case` | up to 4 |
| [`company_due_diligence.py`](company_due_diligence.py) | Search a company by name, then read its registry record, administrative penalties and abnormal-operations listings. Exits cleanly when nothing matches | `enterprise/search`, `baseinfo_normal`, `punishment`, `abnormalinfo` | 4 (1 if no match) |
| [`keyword_research.py`](keyword_research.py) | The `content_*` convenience methods: traffic index, Baidu suggestions, long-tail words and WeChat Index | `content/keyword_index`, `suggest_list`, `keyword_word`, `wechat_index_v2` | 4 (two bill per keyword) |
| [`hs_code_lookup.py`](hs_code_lookup.py) | Classify a product into an HS code, then read the full tariff line (MFN, VAT and export rebate rates, plus regulatory and inspection conditions) | `trade/hs_classify`, `trade/hs_code_detail` | 2 (1 if you pass a code) |
| [`async_batch.py`](async_batch.py) | `AsyncDevnorsData` with `asyncio.gather` and a semaphore to cap concurrency. A failed lookup stays in its own row and does not cancel the others | `enterprise/baseinfo_normal` | 1 per company |
| [`agent_tool_calling.py`](agent_tool_calling.py) | One generic `devnors_query` tool for any function-calling LLM: a JSON Schema definition built from the live `capabilities.json`, plus a dispatcher that returns compact JSON and returns errors as data. No LLM SDK needed | any (demo: `legal/case`) | 1 |

## Run

```bash
pip install devnors-data
export DEVNORS_API_KEY=devnors_sk_...        # create a key at https://data.devnors.com/console
python examples/legal_research.py "民间借贷 利息"
```

On Windows PowerShell, use `$env:DEVNORS_API_KEY = "devnors_sk_..."` instead of `export`.

Every script except `agent_tool_calling.py` takes an optional query on the command line and falls back to a sensible default:

```bash
python examples/company_due_diligence.py 中航重机股份有限公司
python examples/keyword_research.py 劳动合同 竞业限制
python examples/hs_code_lookup.py 自行车
python examples/hs_code_lookup.py 0101290090
python examples/async_batch.py 北京百度网讯科技有限公司 中航重机股份有限公司
python examples/agent_tool_calling.py
```

## Good to know

- **These calls are real and billed.** "Calls per run" in the table above is the number of API requests a script makes with its default arguments. Each response reports its cost in `units`, measured in 分 (CNY cents, 100 分 = 1 元). New accounts get 1 元 of free credits, and sign-up needs only a phone number (no invite code). Live prices are at [data.devnors.com/pricing](https://data.devnors.com/pricing).
- **Timeouts.** The scripts set `timeout=120`, as the platform's [usage guide](https://data.devnors.com/docs/usage) recommends (never below 60 s). The SDK default is 20 s. A call that times out on your side may already have been billed, and the SDK will send it again.
- **Errors are structured.** Every script catches `DevnorsDataError` and prints its `code`, for example `insufficient_balance` or `invalid_capability`, together with the server's `next_action`. The SDK already retries `429` and transient `5xx` responses with backoff, so the scripts do not add their own retries.
- **Exact names matter.** Domain, type and filter names come from [`capabilities.json`](https://data.devnors.com/capabilities.json), which also lists each type's response fields. Per-page limits are stated in each type's `description` (for example, enterprise list types return at most 20 hits per page).
- **Third-party data is labelled.** Keyword indexes, WeChat Index and bid words are commercial third-party signals, not official platform data; their capability descriptions say so, and each hit carries a `disclaimer` field describing the data's scope.

## 中文说明

| 脚本 | 内容 | 默认参数下的调用次数 |
|---|---|---|
| `legal_research.py` | 先查法条（带官方原文 `source_url`），再按条件查裁判文书，并用 `paginate()` 统计案由 | 最多 4 次 |
| `company_due_diligence.py` | 按企业名称搜索，再查工商信息、行政处罚和经营异常；查无此企业时正常退出 | 4 次（无匹配时 1 次） |
| `keyword_research.py` | `content_*` 便捷方法：流量指数、百度下拉词、长尾词、微信指数 | 4 次（其中两项按词计费） |
| `hs_code_lookup.py` | 商品名归类到 HS 编码，再查完整税则 | 2 次（直接传编码时 1 次） |
| `async_batch.py` | `AsyncDevnorsData` 配合信号量批量查询企业，单个失败不影响其他 | 每家企业 1 次 |
| `agent_tool_calling.py` | 从线上 `capabilities.json` 生成通用工具 `devnors_query`，附带调度函数；不依赖任何大模型 SDK | 1 次 |

- 运行前先 `export DEVNORS_API_KEY=devnors_sk_...`（PowerShell：`$env:DEVNORS_API_KEY = "devnors_sk_..."`）。用手机号即可注册，不需要邀请码。
- **脚本会产生真实扣费。** 上表的调用次数按默认参数计算，每次响应的 `units` 是本次扣费（单位：分）。
- 脚本把超时设为 120 秒，与平台[使用指南](https://data.devnors.com/docs/usage)的建议一致；SDK 默认是 20 秒。
- 除 `agent_tool_calling.py` 外，每个脚本都可以在命令行传入查询词，不传时使用默认值。
