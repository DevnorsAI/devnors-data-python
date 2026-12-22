<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
    <img alt="Devnors数据：一个 API Key 调用法律、企业、内容流量、学术、海关、招投标、教育与云服务数据" src="docs/assets/banner-light.svg" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://data.devnors.com">Devnors数据</a>官方 Python SDK。一个 API Key、一个 <code>query()</code> 方法，查询法律法规与裁判文书、企业工商与风险、关键词流量、论文专利、海关 HS 编码、招投标和高考数据，共 8 个数据域、71 项能力。
</p>

<p align="center">
  <a href="https://pypi.org/project/devnors-data/"><img alt="PyPI version" src="https://img.shields.io/pypi/v/devnors-data?color=1F53FF"></a>
  <a href="https://pypi.org/project/devnors-data/"><img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-1F53FF"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1F53FF"></a>
  <a href="https://github.com/DevnorsAI/devnors-data-python/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/DevnorsAI/devnors-data-python/actions/workflows/ci.yml/badge.svg"></a>
</p>

<p align="center">
  <a href="https://data.devnors.com/docs/usage">文档</a> ·
  <a href="https://data.devnors.com/console">获取 API Key</a> ·
  <a href="https://data.devnors.com/pricing">定价</a> ·
  <a href="https://github.com/DevnorsAI/devnors-data-mcp">MCP Server</a> ·
  <a href="CHANGELOG.md">更新日志</a> ·
  <a href="README.md">English</a>
</p>

> **上手须知**
>
> - **手机号即可注册，不需要邀请码。** 在[控制台](https://data.devnors.com/console)注册，注册页的邀请码是选填项，注册即送免费调用额度。<!-- TODO(maintainers): 写明免费额度是多少 -->
> - **按次计费，人民币结算。** 每次响应都返回本次扣费 `units`（单位：分）。法律套餐 19.9 元起，有效期 30 天，含裁判文书、法律法规条文、法律法规目录各 300 次（折合约 2.2 分/次）；各能力单价见[定价页](https://data.devnors.com/pricing)。

## 安装

```bash
pip install devnors-data
```

支持 Python 3.9 及以上，只依赖 `httpx`，同时提供同步和异步客户端。

## 快速开始

用手机号在[控制台](https://data.devnors.com/console)注册并创建 API Key，然后执行 `export DEVNORS_API_KEY=devnors_sk_live_xxx`（PowerShell：`$env:DEVNORS_API_KEY = "devnors_sk_live_xxx"`）。

```python
from devnors_data import DevnorsData

client = DevnorsData()  # 读取环境变量 DEVNORS_API_KEY；也可以写 DevnorsData(api_key="devnors_sk_...")

res = client.legal_laws("合同解除 违约金", top_k=3)
for hit in res["hits"]:
    print(hit.get("law_name"), hit.get("article_no"), hit.get("source_url"))  # 官方原文链接
print(res["total_hits"], "条命中，本次扣费", res.get("units"), "分")
```

返回值是一个 `dict`，常用字段如下：

| 键 | 含义 |
|---|---|
| `hits` | 命中列表。字段因能力而异，可在 [capabilities.json](https://data.devnors.com/capabilities.json) 的 `hit_fields` 中查到 |
| `total_hits` | 命中总数，`paginate()` 根据它判断何时结束翻页 |
| `units` | 本次扣费，单位是**分**（1 元 = 100 分） |
| `amount_cny` | 本次扣费，单位是元 |
| `request_id` | 请求 ID，反馈问题时请附上 |

`query()` 每次都会带上 `top_k`，默认值是 5。需要更多结果时请显式传入，最大 100。部分能力的单页上限更低：例如 `enterprise` 和 `education` 的列表类能力每页最多 20 条，`cloud.web_search` 和 `research.scholar_search` 最多 10 条。

不注册也可以先看看每项能力返回什么：[capabilities.json](https://data.devnors.com/capabilities.json) 里每项能力都列出了 `hit_fields` 和 `example_query`。
<!-- TODO(maintainers): 补一个折叠的真实返回示例（运行快速开始的代码后截取，不要手写数值） -->

## 能查什么

| 数据域 | `domain` | 能力数 | 主要内容 | 常用 `type` |
|---|---|:-:|---|---|
| 法律 | `legal` | 3 | 现行法律法规条文与目录（附官方原文链接 `source_url`）、裁判文书 | `case`、`law_article`、`law_catalog` |
| 企业 | `enterprise` | 19 | 工商基本信息与联系方式、股东与对外投资、主要人员与变更记录、司法风险（开庭公告、法院公告、立案信息）、经营风险（行政处罚、经营异常、严重违法）、软件与作品著作权、上市公司简介、公告、股本变动与分红 | `search`、`baseinfo_normal`、`holder`、`punishment` |
| 内容流量 | `content` | 5 | 关键词流量指数、百度/抖音/小红书/淘宝等 16 个渠道（含移动端）的下拉联想词、长尾词、网站竞价词、微信指数 | `keyword_index`、`suggest_list`、`keyword_word` |
| 学术 | `research` | 8 | 论文、专利、期刊/会议、学者的检索与详情 | `paper_search`、`patent_detail`、`scholar_search` |
| 海关 | `trade` | 5 | HS 编码查询、按商品名归类、完整税则（最惠国税率、增值税、出口退税、申报要素）、编码变更记录 | `hs_classify`、`hs_code_detail` |
| 招投标 | `tender` | 4 | 招标与中标公告检索（可按地区、金额、时间筛选）、公告详情与正文、项目全流程时间线 | `search`、`detail`、`timeline` |
| 教育 | `education` | 22 | 高校信息、投档分数线、一分一段、录取数据、学科评估、高考冲/稳/保志愿推荐 | `school_search`、`score_query`、`volunteer_list` |
| 云服务 | `cloud` | 5 | 快递物流轨迹、联网搜索、文本转向量、增值税发票 OCR | `express`、`web_search`、`text_vector` |

<details>
<summary><b>全部 71 项能力</b></summary>

- **legal**：`case` 裁判文书 · `law_article` 法律法规条文 · `law_catalog` 法律法规目录
- **enterprise**：`search` 企业搜索 · `baseinfo_normal` 企业基本信息 · `contact` 企业联系方式 · `staff` 主要人员 · `holder` 企业股东 · `invest` 对外投资 · `changeinfo` 变更记录 · `kt_announcement` 开庭公告 · `court_announcement` 法院公告 · `court_register` 立案信息 · `punishment` 行政处罚 · `illegal` 严重违法 · `abnormalinfo` 经营异常 · `copy_reg` 软件著作权 · `copy_reg_works` 作品著作权 · `company_info` 上市公司企业简介 · `stock_announcement` 上市公告 · `equity_change` 股本变动 · `bonus_info` 分红情况
- **content**：`keyword_index` 关键词流量指数 · `suggest_list` 下拉联想词 · `keyword_word` 长尾词挖掘 · `bidword` 网站竞价词 · `wechat_index_v2` 微信指数（近 7 日）
- **research**：`paper_search` 论文搜索 · `paper_detail` 论文详情 · `patent_search` 专利搜索 · `patent_detail` 专利详情 · `journal_search` 期刊搜索 · `journal_detail` 期刊详情 · `scholar_search` 学者搜索 · `scholar_detail` 学者详情
- **trade**：`hs_code_search` 海关编码查询 · `hs_code_detail` 海关编码详情 · `hs_classify` 海关归类查询 · `hs_code_map` 海关类目查询 · `hs_code_updates` 海关编码更新记录
- **tender**：`search` 招中标搜索 · `query_advanced` 标讯高级查询 · `detail` 标讯详情 · `timeline` 项目时间线
- **education**：`school_query` 高校查询 · `school_search` 高校搜索 · `school_list` 高校列表 · `school_detail` 高校详情 · `school_batch` 高校批量查询 · `score_query` 分数线查询 · `score_list` 分数线列表 · `admit_query` 录取数据查询 · `admit_list` 录取数据列表 · `segment_query` 批次线查询 · `segment_list` 批次线列表 · `rank_query` 位次查询 · `rank_list` 位次列表 · `volunteer_list` 志愿推荐列表 · `volunteer_query` 志愿推荐（霍兰德代码） · `discipline_query` 学科查询 · `discipline_list` 学科列表 · `career_list` 职业列表 · `city_list` 城市列表 · `school_types` 高校类型列表 · `score_provinces` 分数省份列表 · `segment_provinces` 批次省份列表
- **cloud**：`express` 快递查询 · `express_com` 快递公司编号 · `web_search` 联网搜索 · `text_vector` 文本转向量 · `invoice_ocr` 发票 OCR 识别

每项能力的 filters、必填项和返回字段，请查看 [capabilities.json](https://data.devnors.com/capabilities.json)，以及各能力的文档页 `https://data.devnors.com/docs/<domain>/<type>`（如 [legal/case](https://data.devnors.com/docs/legal/case)）。
</details>

## 工作原理

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/how-it-works-dark.svg">
    <img alt="你的代码或 Agent 调用 query()，SDK 带着 API Key 发送 POST /v1/data/query，Devnors数据按 domain 和 type 路由并返回结构化命中、扣费和 request_id" src="docs/assets/how-it-works-light.svg" width="100%">
  </picture>
</p>

SDK 只是一层很薄的封装。每次调用 `query()` 都会发出一个 HTTPS 请求，API Key 放在 Bearer 请求头里。网关按 `domain`/`type` 把请求路由到对应的数据源，完成计费后返回 `hits`、本次扣费和 `request_id`。不用 SDK，也可以直接发同样的请求：

```bash
curl https://data.devnors.com/v1/data/query \
  -H "Authorization: Bearer $DEVNORS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"domain":"legal","type":"case","query":"借款合同纠纷","top_k":5}'
```

## 为什么选 Devnors数据

- **一个 Key、一个方法。** 8 个数据域、71 项能力都走 `POST /v1/data/query`，在 Python 里就是 `client.query(domain, type, query, filters=..., top_k=...)`。
- **法条可回溯到官方原文。** 法规取自全国人大法律法规数据库、国务院与国家规章库、各省级人大官网，法条命中带 `source_url`。
- **为 Agent 设计。** 错误统一带 `code`、`retryable`、`next_action`；能力清单有机器可读版：[capabilities.json](https://data.devnors.com/capabilities.json)、[llms.txt](https://data.devnors.com/llms.txt)。

## 常见用法

以下示例沿用快速开始中的 `client = DevnorsData()`，filters 的字段名都取自 `capabilities.json`。为简洁起见省略了空结果检查，[`examples/`](examples/) 中的脚本做了完整处理。

**法律检索：按条件筛选裁判文书，再查相关法条**

```python
cases = client.query(
    "legal", "case", "房屋买卖 定金",
    filters={"case_type": "民事", "court_level": "中级", "trial_procedure": "二审",
             "province": "北京市", "year_start": 2020, "year_end": 2024},
    top_k=10,
)
for c in cases["hits"]:
    print(c.get("case_no"), c.get("cause_of_action"), c.get("judgment_result"))

laws = client.legal_laws("定金 违约", filters={"law_name": "中华人民共和国民法典"})
for a in laws["hits"]:
    print(a.get("law_name"), a.get("article_no"), a.get("source_url"))
```

**`legal.case` 返回什么：** 案号 `case_no`、法院 `court_name`、案由 `cause_of_action`、案件类型 `case_type`、裁判日期 `judgment_date`、裁判结果 `judgment_result`、摘要 `summary`、引用法条 `applied_laws`。官方原文链接 `source_url` 在法条和法规目录的命中里提供。<!-- TODO(maintainers): 文书来源库的准确名称、收录量与时间范围、更新频率、是否提供全文或原文链接 -->

**`legal.law_article` 可按** `law_name`（法律名称）、`law_level`（效力位阶：法律、行政法规、地方性法规、司法解释等）、`jurisdiction_scope`（`national` 或省名）筛选。

**企业尽调：先搜索企业，再查工商信息和风险记录**

```python
found = client.query("enterprise", "search", filters={"keyword": "北京百度网讯科技有限公司"}, top_k=1)
credit_code = found["hits"][0]["creditCode"]

base = client.query("enterprise", "baseinfo_normal", filters={"keyword": credit_code}, top_k=1)["hits"][0]
print(base.get("name"), base.get("regStatus"), base.get("legalPersonName"), base.get("regCapital"))

for risk in ("punishment", "abnormalinfo", "illegal"):  # 行政处罚、经营异常、严重违法
    r = client.query("enterprise", risk, filters={"keyword": credit_code}, top_k=20)
    print(risk, r.get("total_hits"), "条")
```

<details>
<summary><b>关键词研究</b>：查流量指数、下拉联想词和长尾词</summary>

```python
idx = client.content_keyword_index("劳动仲裁|劳动合同")  # 按词计费
for k in idx["hits"]:
    print(k.get("keyword"), k.get("index"), k.get("mobile_index"), k.get("douyin_index"))

sug = client.content_suggest_list("劳动仲裁", filters={"platform": "xiaohongshu"}, top_k=10)
print([s.get("keyword") for s in sug["hits"]])

tail = client.content_keyword_word("劳动仲裁", filters={"sort_fields": 4, "sort_type": "desc"}, top_k=50)
print([t.get("keyword") for t in tail["hits"][:10]])
```
</details>

<details>
<summary><b>HS 编码归类</b>：从商品名查到完整税则</summary>

```python
cls = client.query("trade", "hs_classify", filters={"keywords": "电动自行车"}, top_k=5)
for h in cls["hits"]:
    print(h.get("HSCode"), h.get("HSName"), h.get("ExportTaxRebateRate"))

detail = client.query("trade", "hs_code_detail", filters={"code": cls["hits"][0]["HSCode"]}, top_k=1)
d = detail["hits"][0]
print(d.get("MFNTaxRate"), d.get("VAT"), d.get("Regulatory"), d.get("Reporting"))
```
</details>

<details>
<summary><b>招投标监测</b>：查某省的中标公告，再拉取整个项目的时间线</summary>

```python
bids = client.query(
    "tender", "search", "智慧城市",
    filters={"bid_type": "中标", "provinces": "广东省", "begin_date": "2024-01-01",
             "end_date": "2024-12-31", "min_amount": 100},  # 金额单位：万元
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
<summary><b>高考志愿</b>：冲稳保推荐与位次查询</summary>

```python
recs = client.query("education", "volunteer_list",
                    filters={"score": 600, "province": "河北", "subject": "物理"}, top_k=10)
for r in recs["hits"]:
    print(r.get("level"), r.get("school_name"), r.get("line"), r.get("diff"))  # level：rush 冲 / stable 稳 / safe 保

rank = client.query("education", "rank_query", filters={"province": "云南", "rank": 57, "subject": "历史"})
for x in rank["hits"]:
    print(x.get("year"), x.get("score_range"), x.get("rank_range"))
```
</details>

更完整的可运行脚本在 [`examples/`](examples/) 目录。

## 接入 AI Agent

**作为 function calling 工具。** 支持工具调用的大模型都可以把 `query()` 当作一个通用工具。工具描述从线上能力清单生成，模型由此知道有哪些可用的 `domain`/`type` 组合、各自有哪些 filters。71 项能力的完整描述约 1 万字符，会随每次请求发给模型，所以这里只放名称和 filters 字段名（不到 5 千字符）；只用部分数据域时，可以再按 `c["domain"]` 过滤。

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
    "description": "查询中国法律、企业、内容流量、学术、海关、招投标、教育与云服务数据。"
                   "可用的 domain/type 组合：\n" + catalog,
    "input_schema": {  # JSON Schema；OpenAI 风格的 function calling 里这个字段叫 "parameters"
        "type": "object",
        "properties": {
            "domain": {"type": "string"},
            "type": {"type": "string"},
            "query": {"type": "string", "description": "检索词、企业名称、HS 编码等"},
            "filters": {"type": "object", "description": '各能力的筛选条件，如 {"keyword": "..."}'},
            "top_k": {"type": "integer", "minimum": 1, "maximum": 100},
        },
        "required": ["domain", "type"],
    },
}

def run_devnors_query(args: dict) -> dict:
    """执行一次工具调用。出错时不抛异常，把错误信息返回给模型，让它自己修正参数或提示用户。"""
    try:
        return client.query(args["domain"], args["type"], args.get("query", ""),
                            filters=args.get("filters"), top_k=args.get("top_k", 5))
    except DevnorsDataError as e:
        return {"error": e.code, "retryable": e.retryable, "next_action": e.next_action, "message": str(e)}
```

使用 OpenAI 兼容接口的模型（例如 DeepSeek、通义千问、智谱 GLM 的 OpenAI 兼容模式）：把 `input_schema` 改名为 `parameters`，外面套一层 `{"type": "function", "function": {...}}`。格式转换和完整的工具调用循环见 [`examples/agent_tool_calling.py`](examples/agent_tool_calling.py) 中的 `openai_style()` 和 `dispatch()`。

**作为 MCP Server，不用写代码。** 如果想在 Cursor、WorkBuddy、Claude Desktop、Codex 等 MCP 客户端里直接查数据，可以使用 [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)。远程版地址是 `https://data.devnors.com/mcp`，请求头带上 `Authorization: Bearer <你的 Key>` 即可，本机不用装 Python。也可以 `pip install devnors-mcp`，在本地以 stdio 方式运行。两种方式都用同一个 Key，计费也相同。如果客户端支持在 `mcpServers` 里配置 `url` 和 `headers`（例如 Cursor、WorkBuddy），可以这样写：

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

其他客户端（如 Claude Desktop）的配置方式见 [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)。

## 异步

`AsyncDevnorsData` 的方法和 `DevnorsData` 完全一致，调用时加上 `await` 即可；`paginate()` 需要配合 `async for` 使用。

```python
import asyncio
from devnors_data import AsyncDevnorsData

async def main():
    client = AsyncDevnorsData()
    cases, laws = await asyncio.gather(
        client.legal_cases("交通事故 责任认定", top_k=5),
        client.legal_laws("机动车 交通事故 责任"),
    )
    print(cases["total_hits"], len(laws["hits"]))

    async for hit in client.paginate("legal", "case", "交通事故", page_size=20, max_items=60):
        print(hit.get("case_no"))

asyncio.run(main())
```

限流按 Key 计算。<!-- TODO(maintainers): 写明每个 Key 的 QPS 上限 -->遇到 `429` 时 SDK 会自动退避；批量调用时建议用 `asyncio.Semaphore` 控制并发数。

## 分页

`paginate()` 会逐条返回命中。它每次把 `filters.offset` 增加一页的条数，遇到以下任一情况就停止：取满 `total_hits`、某页不满或为空、已返回 `max_items` 条。

```python
for hit in client.paginate("enterprise", "court_register", filters={"keyword": "北京百度网讯科技有限公司"},
                           page_size=20, max_items=100):
    print(hit.get("caseNo"), hit.get("caseReason"), hit.get("filingDate"))
```

- **每翻一页都是一次计费调用**，可以用 `max_items` 控制总花费。
- 只适用于支持分页的能力（capabilities.json 中 `supports_pagination: true`）。`page_size` 不要超过该能力的单页上限。
- 也可以手动翻页：传 `filters={"offset": 40}` 并配合 `top_k=20`。

## 错误与重试

所有失败都会抛出 `DevnorsDataError`，异常对象带有 `.status`、`.code`、`.retryable`、`.next_action` 和 `.request_id`。如果服务端返回了 `code`，SDK 会直接使用服务端的值。完整列表见[错误码文档](https://data.devnors.com/docs/errors)。

| `code` | HTTP | 可重试 | 怎么处理 |
|---|:-:|:-:|---|
| `unauthorized` | 401 | 否 | Key 缺失或无效，请到[控制台](https://data.devnors.com/console)创建。构造客户端时既没传 Key、也没设置 `DEVNORS_API_KEY`，同样会抛出这个错误 |
| `insufficient_balance` | 402 | 否 | 余额不足，请到 [console/recharge](https://data.devnors.com/console/recharge) 充值或购买法律套餐。充值完成前不要重试 |
| `invalid_capability` | 400 | 否 | `domain`/`type` 组合无效，可用组合见 `capabilities.json` |
| `rate_limited` | 429 | 是 | SDK 会按 `Retry-After` 等待后重试 |
| `not_implemented` | 501 | 否 | 该数据域还在规划中，尚未上线 |
| `upstream_error` | 502 | 是 | 数据检索失败，费用已退回，SDK 会自动重试 |
| `unavailable` | 503 | 是 | 服务暂时不可用，SDK 会自动重试。网络错误在重试用尽后也会抛出这个 code，此时 `status == 0` |

**超时**：SDK 默认超时 20 秒，平台建议 120 秒、最低不少于 60 秒（见[使用指南](https://data.devnors.com/docs/usage)）。客户端超时的请求可能已经扣费，SDK 仍会重发，所以超时请设得宽一些。

```python
from devnors_data import DevnorsData, DevnorsDataError

client = DevnorsData(timeout=120)  # 平台建议 120 秒，最低 60 秒；设 max_retries=0 可关闭重试
try:
    res = client.legal_cases("劳动争议 加班费")
except DevnorsDataError as e:
    print(e.status, e.code, e.retryable, e.request_id)
    print(e.next_action)  # 下一步该怎么做，比如去哪里充值
```

<details>
<summary><b>重试策略细节</b></summary>

默认最多重试 2 次，加上首次请求共 3 次。HTTP 429/500/502/503/504 以及所有网络错误（包括读超时）都会重试。两次尝试之间依次等待 0.5 秒、1 秒、2 秒……（单次最长 8 秒，±20% 抖动）；响应带 `Retry-After` 时按该值等待，不设上限。服务端返回了 `retryable` 字段时以该字段为准；没有该字段时，400/401/402/501 一律不重试。
</details>

## 计费

- **按次计费，人民币结算。** 新用户注册即送免费调用额度。控制台支持支付宝或微信支付。
- 每次成功响应都会返回 `units`（扣费金额，单位分，1 元 = 100 分）和 `amount_cny`（同一笔扣费，单位元）。把 `units` 记到日志里累加，就能统计花费。
- `content.keyword_index` 和 `content.wechat_index_v2` **按词计费**：一次查 N 个词，费用是单价 × N。
- 以下情况不计费：参数错误（400）、鉴权失败（401）、数据域尚未开放（501）；取数失败（`upstream_error`，502）会自动退款。部分能力对缓存命中按更低的缓存价计费，见[定价页](https://data.devnors.com/pricing)。
- **法律套餐**：19.9 元起，有效期 30 天，每档含一定次数的裁判文书、法律法规条文、法律法规目录调用（19.9 元档各 300 次），在[控制台充值页](https://data.devnors.com/console/recharge)购买。超出套餐的调用及其他能力仍从余额扣费。
- 各能力单价以[定价页](https://data.devnors.com/pricing)为准，登录[控制台](https://data.devnors.com/console/pricing)可查看实时价格。

## 常见问题

**数据从哪来？是官方数据吗？**
法律数据取自全国人大法律法规数据库、国务院与国家规章库、各省级人大官网、司法案例库等官方公开渠道，法条和法规目录的命中带 `source_url`。其他数据域并非都来自官方：关键词指数、微信指数、网站竞价词是第三方数据，能力说明里已注明。内容流量、学术、海关、招投标、教育数据的命中带 `source` 和 `disclaimer` 字段，标明来源和数据口径；详情见各能力的[接口文档](https://data.devnors.com/docs/query)。所有结果仅供检索和研究参考，不构成法律意见。
<!-- TODO(maintainers): 说明企业数据的来源（企业类命中没有 source 和 disclaimer 字段） -->

**注册需要邀请码吗？**
不需要。注册页的邀请码是选填项，只用手机号就能注册，注册成功后即送免费调用额度。

**在中国大陆以外可以用吗？**
数据、查询条件和返回结果都是中文。目前注册需要中国大陆（+86）手机号，以人民币结算，支持支付宝或微信支付。
<!-- TODO(maintainers): 是否支持其他支付方式？控制台是否有英文界面？ -->

**可以自定义 API 地址（`base_url`）吗？**
可以，传入 `DevnorsData(base_url="https://your-gateway.example.com")` 即可。SDK 只从环境变量读取 API Key（`DEVNORS_API_KEY`），不会从环境变量读取地址。如果地址写在配置里，请显式传入，例如 `base_url=os.environ["MY_DEVNORS_URL"]`。

**该用 SDK 还是 MCP？**
自己写代码时用 SDK，比如数据管道、后端服务或自研的 Agent 循环。如果想让现成的 MCP 客户端直接调用数据、不写代码，就用 [MCP Server](https://github.com/DevnorsAI/devnors-data-mcp)。两者共用同一个 Key 和同一套计费，本地版 MCP Server 本身就是基于这个 SDK 实现的。

## 相关项目

- [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)：同一套 API 的 MCP Server，支持远程 HTTP 和本地 stdio 两种方式。
- [Devnors数据接口文档](https://data.devnors.com/docs/query)：统一查询接口说明；每项能力在 `/docs/<domain>/<type>` 有单独的文档页，列出 filters 和返回字段。
- [capabilities.json](https://data.devnors.com/capabilities.json) · [llms.txt](https://data.devnors.com/llms.txt)：机器可读的接口说明。
- [Devnors 得若](https://devnors.com)：同一团队开发的通用 AI Agent，可以写作、做 PPT、审查合同、做法律咨询。

## 参与贡献

欢迎提 Issue 和 PR。反馈数据问题时，请附上 `request_id`、`domain`/`type` 和查询内容，不要附上 API Key。安全问题请按 [SECURITY.md](.github/SECURITY.md) 私下报告。测试基于 `httpx.MockTransport`，运行时不联网，也不需要 API Key：

```bash
git clone https://github.com/DevnorsAI/devnors-data-python.git
cd devnors-data-python
pip install -e . pytest
pytest -q
```

## 许可证

[MIT](LICENSE)
