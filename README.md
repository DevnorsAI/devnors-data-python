<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.svg">
    <img alt="裁判文书、法律法规、企业工商与海关编码数据的 Python SDK：三行 Python 检索“合同解除”，结果卡片展示《中华人民共和国民法典》第五百六十三条和官方出处链接" src="docs/assets/hero-light.svg" width="100%">
  </picture>
</p>

<div align="center">

# Devnors 数据 Python&nbsp;SDK

</div>

<p align="center">
  <b>一个 API Key，调用所有数据</b><br>
  为 AI Agent 而建的高质量数据 API
</p>

<p align="center">
  <a href="https://data.devnors.com/console"><b>获取&nbsp;API&nbsp;Key</b></a>&nbsp;·&nbsp;
  <a href="https://data.devnors.com/docs/usage"><b>文档</b></a>&nbsp;·&nbsp;
  <a href="https://data.devnors.com/pricing">定价</a>&nbsp;·&nbsp;
  <a href="https://github.com/DevnorsAI/devnors-data-mcp">MCP&nbsp;Server</a>&nbsp;·&nbsp;
  <a href="CHANGELOG.md">更新日志</a>&nbsp;·&nbsp;
  <b>简体中文</b>&nbsp;|&nbsp;<a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://pypi.org/project/devnors-data/"><img alt="PyPI 版本" src="https://img.shields.io/pypi/v/devnors-data?style=flat-square&label=PyPI&labelColor=334155&color=1F53FF"></a>
  <a href="https://pypi.org/project/devnors-data/"><img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-1F53FF?style=flat-square&labelColor=334155"></a>
  <a href="https://github.com/DevnorsAI/devnors-data-python/actions/workflows/ci.yml"><img alt="CI 状态" src="https://img.shields.io/github/actions/workflow/status/DevnorsAI/devnors-data-python/ci.yml?branch=main&style=flat-square&label=CI&labelColor=334155"></a>
  <a href="LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-1F53FF?style=flat-square&labelColor=334155"></a>
</p>

`devnors-data` 是 [Devnors 数据](https://data.devnors.com)的官方 Python SDK：一个 API Key、一个 `query()`，查询裁判文书、法律法规、企业工商信息与风险、HS 编码、论文专利、招投标和高考数据（8 个数据域、71 项能力）。返回结构化 JSON，法条附官方原文链接，可直接接入 AI Agent、RAG 和工具调用。

- **一个 Key，71 项能力**：所有能力都走同一个 `query()`；同步、异步客户端都有，只依赖 `httpx`。
- **法条附官方出处**：法律数据回源全国人大法律法规数据库、国务院、国家规章库、各省人大官网和司法案例库，法条命中带 `source_url`，可回溯原文。
- **为 Agent 设计**：JSON 能力清单供模型自查参数；出错时返回能否重试和下一步建议。

## 快速开始

1. **注册**：用中国大陆（+86）手机号在[控制台](https://data.devnors.com/console)注册并创建 API Key。不需要邀请码，注册即送 1 元调用额度。
2. **安装**（Python 3.9+）：

   ```bash
   pip install devnors-data
   # 国内可加 -i https://pypi.tuna.tsinghua.edu.cn/simple
   ```

3. **查询**：把 Key 设为环境变量 `DEVNORS_API_KEY`：

   ```bash
   export DEVNORS_API_KEY=devnors_sk_live_xxx
   # PowerShell: $env:DEVNORS_API_KEY="devnors_sk_live_xxx"
   ```

   然后运行：

   ```python
   from devnors_data import DevnorsData

   client = DevnorsData(timeout=120)
   res = client.legal_laws("合同解除", top_k=3)

   for hit in res["hits"]:
       print(hit.get("law_name"), hit.get("article_no"))
       print("  出处:", hit.get("source_url"))
   print("本次扣费", res.get("units"), "分")
   ```

返回值是一个 `dict`：`hits` 是命中列表，`units` 是本次扣费（分），`request_id` 用于反馈问题。`top_k` 默认 5、最大 100。各能力的返回字段列在 [capabilities.json](https://data.devnors.com/capabilities.json) 的 `hit_fields` 里，无需注册即可查看。

<p align="center">
  <img alt="法律法规 API 终端演示：安装 devnors-data 后运行 demo.py，检索“合同解除”，逐条打印《中华人民共和国民法典》相关条文的条号和官方出处链接 source_url" src="docs/assets/demo.svg" width="100%">
</p>
<p align="center"><i>检索“合同解除”，命中的每条法条都附官方出处 <code>source_url</code>。</i></p>

<details>
<summary><b>不用 SDK：用 curl 直接调用</b></summary>

SDK 发出的就是下面这个请求，任何语言都可以照着调用：

```bash
curl https://data.devnors.com/v1/data/query \
  -H "Authorization: Bearer $DEVNORS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"domain":"legal","type":"case","query":"借款合同纠纷","top_k":5}'
```
</details>

## 能查什么

<table align="center">
  <tr>
    <td align="center" width="25%"><img src="docs/assets/icons/legal.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/legal"><b>法律</b></a><br><sub>裁判文书<br>法律法规<br>等 <b>3</b> 项</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/enterprise.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/enterprise"><b>企业</b></a><br><sub>工商信息<br>企业风险<br>等 <b>19</b> 项</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/trade.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/trade"><b>海关</b></a><br><sub>HS 编码<br>商品归类<br>等 <b>5</b> 项</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/research.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/research"><b>学术</b></a><br><sub>论文检索<br>专利检索<br>等 <b>8</b> 项</sub></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="docs/assets/icons/tender.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/tender"><b>招投标</b></a><br><sub>招中标公告<br>项目时间线<br>等 <b>4</b> 项</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/education.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/education"><b>教育</b></a><br><sub>高考志愿<br>分数与位次<br>等 <b>22</b> 项</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/content.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/content"><b>内容</b></a><br><sub>关键词指数<br>下拉联想词<br>等 <b>5</b> 项</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/cloud.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/cloud"><b>云服务</b></a><br><sub>快递物流<br>联网搜索<br>等 <b>5</b> 项</sub></td>
  </tr>
</table>

8 个数据域、71 项能力都用同一个方法调用：`client.query(domain, type, query, filters=..., top_k=...)`。法律和内容两个数据域另有便捷方法，例如 `legal_cases()`、`legal_laws()`、`content_keyword_index()`。

<details>
<summary><b>全部 71 项能力（<code>domain</code> / <code>type</code> 对照）</b></summary>

| `domain` | `type` | 说明 |
|---|---|---|
| `legal` | `case` | 裁判文书 |
| | `law_article` | 法律法规条文 |
| | `law_catalog` | 法律法规目录 |
| `enterprise` | `search` | 企业搜索 |
| | `baseinfo_normal` | 企业基本信息 |
| | `contact` | 企业联系方式 |
| | `staff` | 主要人员 |
| | `holder` | 企业股东 |
| | `invest` | 对外投资 |
| | `changeinfo` | 变更记录 |
| | `kt_announcement` | 开庭公告 |
| | `court_announcement` | 法院公告 |
| | `court_register` | 立案信息 |
| | `punishment` | 行政处罚 |
| | `illegal` | 严重违法 |
| | `abnormalinfo` | 经营异常 |
| | `copy_reg` | 软件著作权 |
| | `copy_reg_works` | 作品著作权 |
| | `company_info` | 上市公司企业简介 |
| | `stock_announcement` | 上市公告 |
| | `equity_change` | 股本变动 |
| | `bonus_info` | 分红情况 |
| `trade` | `hs_code_search` | 海关编码查询 |
| | `hs_code_detail` | 海关编码详情 |
| | `hs_classify` | 海关归类查询 |
| | `hs_code_map` | 海关类目查询 |
| | `hs_code_updates` | 海关编码更新记录 |
| `research` | `paper_search` | 论文搜索 |
| | `paper_detail` | 论文详情 |
| | `patent_search` | 专利搜索 |
| | `patent_detail` | 专利详情 |
| | `journal_search` | 期刊搜索 |
| | `journal_detail` | 期刊详情 |
| | `scholar_search` | 学者搜索 |
| | `scholar_detail` | 学者详情 |
| `tender` | `search` | 招中标搜索 |
| | `query_advanced` | 标讯高级查询 |
| | `detail` | 标讯详情 |
| | `timeline` | 项目时间线 |
| `education` | `school_query` | 高校查询 |
| | `school_search` | 高校搜索 |
| | `school_list` | 高校列表 |
| | `school_detail` | 高校详情 |
| | `school_batch` | 高校批量查询 |
| | `score_query` | 分数线查询 |
| | `score_list` | 分数线列表 |
| | `admit_query` | 录取数据查询 |
| | `admit_list` | 录取数据列表 |
| | `segment_query` | 批次线查询 |
| | `segment_list` | 批次线列表 |
| | `rank_query` | 位次查询 |
| | `rank_list` | 位次列表 |
| | `volunteer_list` | 志愿推荐列表（冲、稳、保） |
| | `volunteer_query` | 志愿推荐（霍兰德代码） |
| | `discipline_query` | 学科查询 |
| | `discipline_list` | 学科列表 |
| | `career_list` | 职业列表 |
| | `city_list` | 城市列表 |
| | `school_types` | 高校类型列表 |
| | `score_provinces` | 分数省份列表 |
| | `segment_provinces` | 批次省份列表 |
| `content` | `keyword_index` | 关键词流量指数 |
| | `suggest_list` | 下拉联想词（百度、抖音、小红书、淘宝等 16 个渠道） |
| | `keyword_word` | 长尾词挖掘 |
| | `bidword` | 网站竞价词 |
| | `wechat_index_v2` | 微信指数（近 7 日） |
| `cloud` | `express` | 快递查询 |
| | `express_com` | 快递公司编号 |
| | `web_search` | 联网搜索 |
| | `text_vector` | 文本转向量 |
| | `invoice_ocr` | 增值税发票 OCR 识别 |

每项能力的 filters、必填项和返回字段见 [capabilities.json](https://data.devnors.com/capabilities.json)，以及文档页 `https://data.devnors.com/docs/<domain>/<type>`，例如[裁判文书 legal/case](https://data.devnors.com/docs/legal/case)。
</details>

## 常见用法

示例沿用快速开始里的 `client`，省略了空结果检查；filters 字段名取自 capabilities.json。

### 裁判文书与法律法规检索

```python
cases = client.query("legal", "case", "房屋买卖 定金", top_k=10, filters={
    "case_type": "民事", "court_level": "中级", "trial_procedure": "二审",
    "province": "北京市", "year_start": 2020, "year_end": 2024,
})
for c in cases["hits"]:
    print(c.get("case_no"), c.get("cause_of_action"), c.get("judgment_result"))

laws = client.legal_laws("定金 违约",
                         filters={"law_name": "中华人民共和国民法典"})
for a in laws["hits"]:
    print(a.get("article_no"), a.get("source_url"))
```

裁判文书命中含案号、案由、裁判结果、引用法条 `applied_laws` 等字段，不带 `source_url`；法条和法规目录命中的 `source_url` 指向官方原文。法条还可按 `law_level`（效力位阶，如法律、行政法规、地方性法规、司法解释）和 `jurisdiction_scope` 筛选。

### 企业工商信息与风险排查

```python
name = "北京百度网讯科技有限公司"
found = client.query("enterprise", "search", filters={"keyword": name}, top_k=1)
code = found["hits"][0]["creditCode"]  # 统一社会信用代码

base = client.query("enterprise", "baseinfo_normal",
                    filters={"keyword": code}, top_k=1)["hits"][0]
print(base.get("name"), base.get("regStatus"), base.get("legalPersonName"))

# 行政处罚、经营异常、严重违法
for risk in ("punishment", "abnormalinfo", "illegal"):
    r = client.query("enterprise", risk, filters={"keyword": code}, top_k=20)
    print(risk, r.get("total_hits"), "条")
```

海关编码（HS 编码）查询与商品归类、论文与专利检索、招投标、高考志愿填报和关键词研究的示例，以及可直接运行的完整脚本，见 [examples](examples/README.md)。

## 接入 AI Agent（MCP / 工具调用）

两种方式，用同一个 Key、同一套计费：

- **MCP Server，不写代码**：在 Cursor、VS Code、Claude Code、Codex 等 MCP 客户端里直接检索同一套数据。远程版免安装，也可以用 `uvx devnors-mcp` 在本地运行，详见 [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)。
- **工具调用，接入自研 Agent**：把 `query()` 注册成通用工具 `devnors_query`，工具描述由 capabilities.json 生成，出错时把错误作为数据交还给模型。Anthropic 格式和 OpenAI 兼容格式（DeepSeek、通义千问、智谱 GLM 等）都适用，见[完整示例](examples/agent_tool_calling.py)。

<p align="center">
  <a href="https://cursor.com/install-mcp?name=devnors-data&config=eyJ1cmwiOiJodHRwczovL2RhdGEuZGV2bm9ycy5jb20vbWNwIiwiaGVhZGVycyI6eyJBdXRob3JpemF0aW9uIjoiQmVhcmVyIGRldm5vcnNfc2tfbGl2ZV94eHgifX0%3D"><img alt="在 Cursor 中安装" src="https://img.shields.io/badge/Cursor-一键安装-1F53FF?style=for-the-badge&logo=cursor&logoColor=white&labelColor=334155"></a>
  <a href="https://vscode.dev/redirect/mcp/install?name=devnors-data&inputs=%5B%7B%22type%22%3A%22promptString%22%2C%22id%22%3A%22devnors_api_key%22%2C%22description%22%3A%22Devnors%20API%20Key%20%28devnors_sk_live_xxx%29%22%2C%22password%22%3Atrue%7D%5D&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fdata.devnors.com%2Fmcp%22%2C%22headers%22%3A%7B%22Authorization%22%3A%22Bearer%20%24%7Binput%3Adevnors_api_key%7D%22%7D%7D"><img alt="在 VS Code 中安装" src="https://img.shields.io/badge/VS_Code-一键安装-1F53FF?style=for-the-badge&labelColor=334155"></a><br>
  <sub>Cursor 按钮写入占位符 <code>devnors_sk_live_xxx</code>，装好后换成你的 Key；VS Code 按钮会在首次启动时询问 Key。</sub>
</p>

<details>
<summary><b>手动配置远程 MCP Server</b></summary>

远程 MCP Server 的通用配置，写进 Cursor 等客户端的 `mcp.json`（平台文档里 WorkBuddy 的写法另有一行 `"type": "http"`）：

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

Claude Code 用一条命令添加：

```bash
claude mcp add --transport http devnors-data https://data.devnors.com/mcp \
  --header "Authorization: Bearer devnors_sk_live_xxx"
```

Codex、Claude Desktop 等其他客户端的配置见 [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)。
</details>

## 进阶用法

<details>
<summary><b>异步并发：<code>AsyncDevnorsData</code></b></summary>

`AsyncDevnorsData` 的方法与 `DevnorsData` 完全一致，加上 `await` 即可；`paginate()` 配合 `async for` 使用。

```python
import asyncio
from devnors_data import AsyncDevnorsData

async def main():
    client = AsyncDevnorsData(timeout=120)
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

批量调用时建议用 `asyncio.Semaphore` 控制并发，见 [examples/async_batch.py](examples/async_batch.py)。
</details>

<details>
<summary><b>自动翻页：<code>paginate()</code></b></summary>

`paginate()` 逐条返回命中，每次把 `filters.offset` 增加一页的条数；取满 `total_hits`、遇到不满或为空的一页、或已返回 `max_items` 条时停止。

```python
pages = client.paginate(
    "enterprise", "court_register",
    filters={"keyword": "北京百度网讯科技有限公司"},
    page_size=20, max_items=100,
)
for hit in pages:
    print(hit.get("caseNo"), hit.get("caseReason"))
```

- **每翻一页都是一次计费调用**，用 `max_items` 控制总花费。
- 只适用于支持分页的能力（capabilities.json 中 `supports_pagination: true`），`page_size` 不要超过该能力的单页上限，例如 `enterprise` 和 `education` 的列表类能力每页最多 20 条。
- 也可以手动翻页：传 `filters={"offset": 40}`，配合 `top_k=20`。
</details>

<details>
<summary><b>错误处理与自动重试</b></summary>

所有失败都会抛出 `DevnorsDataError`，带有 `.status`、`.code`、`.retryable`、`.next_action` 和 `.request_id`。

```python
from devnors_data import DevnorsData, DevnorsDataError

client = DevnorsData(timeout=120)  # max_retries=0 关闭重试
try:
    res = client.legal_cases("劳动争议 加班费")
except DevnorsDataError as e:
    print(e.code, e.retryable, e.request_id)
    print(e.next_action)  # 下一步怎么做，例如去哪里充值
```

服务端返回了 `code` 时，SDK 直接使用服务端的值，完整列表见[错误码文档](https://data.devnors.com/docs/errors)。

| `code`（HTTP） | 含义与处理 |
|---|---|
| `unauthorized`（401） | Key 缺失或无效，请到[控制台](https://data.devnors.com/console)创建。构造客户端时既没传 Key、也没设置 `DEVNORS_API_KEY`，同样会抛出。不重试 |
| `insufficient_balance`（402） | 余额不足，请到[充值页](https://data.devnors.com/console/recharge)充值或购买法律套餐。充值前不要重试 |
| `invalid_capability`（400） | `domain`/`type` 组合无效，可用组合见 capabilities.json。不重试 |
| `rate_limited`（429） | 请求过快，SDK 按 `Retry-After` 等待后自动重试 |
| `not_implemented`（501） | 该数据域还在规划中，尚未上线。不重试 |
| `upstream_error`（502） | 数据检索失败，费用已退回。SDK 自动重试 |
| `unavailable`（503） | 服务暂时不可用，SDK 自动重试。网络错误在重试用尽后也会抛出这个 code，此时 `status == 0` |

**重试策略**：默认最多重试 2 次，加上首次请求共 3 次。HTTP 429/500/502/503/504 以及所有网络错误（包括读超时）都会重试，两次尝试之间依次等待 0.5 秒、1 秒、2 秒……（单次最长 8 秒，±20% 抖动）；响应带 `Retry-After` 时按该值等待，不设上限。服务端返回了 `retryable` 字段时以该字段为准；没有该字段时，400/401/402/501 一律不重试。
</details>

<details>
<summary><b>超时与 API 地址</b></summary>

平台建议超时设为 120 秒、最低 60 秒，而 SDK 默认只有 20 秒；客户端超时的请求可能已经扣费，SDK 仍会重发，所以本页示例都显式传了 `timeout=120`。

需要走自己的网关时传 `base_url`。SDK 只从环境变量读取 API Key（`DEVNORS_API_KEY`），不读取地址，地址请显式传入：

```python
from devnors_data import DevnorsData

client = DevnorsData(timeout=120, base_url="https://your-gateway.example.com")
```
</details>

## 计费

- **按次计费，人民币结算**，支持支付宝和微信支付，新用户注册即送 1 元调用额度。每次响应都返回本次扣费 `units`（分）和 `amount_cny`（元）；关键词指数和微信指数按词计费。
- 参数错误（400）、鉴权失败（401）、未开放的数据域（501）不计费；取数失败（502）自动退款。
- **法律套餐** 19.9 元起，有效期 30 天，含裁判文书、法律法规条文、法律法规目录各 300 次；单价见[定价页](https://data.devnors.com/pricing)。

## 常见问题

<details>
<summary><b>注册需要邀请码吗？</b></summary>

不需要。注册页的邀请码是选填项，用手机号就能注册，注册成功后即送 1 元调用额度。
</details>

<details>
<summary><b>数据从哪来？是官方数据吗？</b></summary>

法律数据取自全国人大法律法规数据库、国务院与国家规章库、各省级人大官网、司法案例库等官方公开渠道，法条和法规目录的命中带 `source_url`。其他数据域并非都来自官方：关键词指数、微信指数、网站竞价词是第三方数据，能力说明里已注明。内容流量、学术、海关、招投标、教育数据的多数命中带 `source`（来源标识）和 `disclaimer` 字段，标明来源和数据口径（`tender.detail` 的 `source` 是公告正文）。所有结果仅供检索和研究参考，不构成法律意见。
</details>

<details>
<summary><b>有调用频率限制吗？</b></summary>

目前没有固定的单 Key 上限。如果遇到 `429`，SDK 会按 `Retry-After` 自动退避重试；批量调用时建议用 `asyncio.Semaphore` 控制并发。
</details>

<details>
<summary><b>在中国大陆以外可以用吗？</b></summary>

数据、查询条件和返回结果都是中文。目前注册需要中国大陆（+86）手机号，以人民币结算，支持支付宝或微信支付。
</details>

## 相关项目

- [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)：Devnors 数据 MCP Server，本地版基于这个 SDK 实现。
- [统一查询接口文档](https://data.devnors.com/docs/query)：每项能力的 filters 和返回字段。
- [capabilities.json](https://data.devnors.com/capabilities.json) · [llms.txt](https://data.devnors.com/llms.txt)：机器可读的能力清单。
- [Devnors 得若](https://devnors.com)：同一团队的法律通用 AI Agent，能审合同、写文书、查法条，也能写作和做 PPT。

## 参与贡献

欢迎提 Issue 和 PR。反馈数据问题请附上 `request_id`、`domain`/`type` 和查询内容（不要附 API Key），安全问题请按 [SECURITY.md](.github/SECURITY.md) 私下报告。测试不联网、不需要 Key：`pip install -e . pytest && pytest -q`。

---

<p align="center">
  <a href="https://data.devnors.com"><img src="docs/assets/mark.svg" width="32" height="32" alt="Devnors 数据"></a><br>
  <sub><a href="https://data.devnors.com">Devnors 数据</a> · 基于 <a href="LICENSE">MIT 许可证</a>开源</sub>
</p>
