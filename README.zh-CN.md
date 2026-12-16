# Devnors Data Python SDK

简体中文 | [English](README.md)

用一个 API Key，在 Python 里调用 Devnors Data。

通过统一网关 `POST /v1/data/query`，可检索裁判文书、法律法规、企业工商 / 年报 /
税号开票 / 失信与被执行人核查、关键词指数与拓词、学术研究（论文 / 专利 / 期刊 /
学者）、快递物流等数据。面向 AI Agent，命中结果在适用场景下可回溯官方出处。

## 安装

```bash
pip install devnors-data
```

## 快速开始

先在 [开发者控制台](https://data.devnors.com/console) 创建 API Key：

```python
from devnors_data import DevnorsData

client = DevnorsData(api_key="devnors_sk_live_xxx")  # 或设环境变量 DEVNORS_API_KEY

# 裁判文书
res = client.legal_cases("民间借贷 利息", top_k=10)
for hit in res["hits"]:
    print(hit.get("case_no"), hit.get("title"))

# 法条
laws = client.legal_laws("合同解除 违约金")

# 统一入口（任意 domain / type）
res = client.query(domain="legal", type="case", query="劳动争议", top_k=5)
print(res["units"], "tokens used")
```

异步：

```python
import asyncio
from devnors_data import AsyncDevnorsData

async def main():
    client = AsyncDevnorsData(api_key="devnors_sk_live_xxx")
    res = await client.legal_cases("交通事故 责任认定")
    print(res["total_hits"])

asyncio.run(main())
```

## Token

使用 Devnors Data API Key：

```text
DevnorsData(api_key="devnors_sk_live_xxx")
```

或：

```text
DEVNORS_API_KEY=devnors_sk_live_xxx
```

可选私有化 / 自建地址：

```text
DEVNORS_DATA_BASE_URL=https://data.devnors.com
```

## 使用示例

```text
帮我查民间借贷相关的裁判文书。
```

```text
查一下合同解除、违约金相关的现行法条。
```

```text
用企业名称或统一社会信用代码查工商照面信息。
```

```text
核查这家公司是否被列入失信被执行人。
```

```text
查「律师」在百度的下拉联想词。
```

```text
用快递公司编号和运单号查物流轨迹。
```

```text
搜论文 / 专利 / 期刊 / 学者，再按 ID 查详情。
```

```text
把案例结果翻页，直到凑够 100 条。
```

## 自动重试与分页

- **自动退避重试**：`429` / `5xx` / 连接级错误默认有界重试；`400` / `401` / `402` /
  `501` 等不可重试。关闭：`DevnorsData(..., max_retries=0)`。
- **分页遍历**：`paginate(...)` 按 `total_hits` 自动翻页。

```python
for hit in client.paginate("legal", "case", "借贷纠纷", page_size=20, max_items=100):
    print(hit.get("case_no"))
```

## 计费与错误

- 成功响应含 `units`（本次消耗 tokens）与 `request_id`。
- 余额不足抛 `DevnorsDataError(code="insufficient_balance", status=402)`。
- 限流抛 `code="rate_limited"`（429）。
- 每个错误都带 `code` / `retryable` / `next_action` / `request_id`，便于 Agent 自纠与报障。

## 数据域

| domain | type | 状态 |
|---|---|---|
| legal | case / law_article / law_catalog | 已上线 |
| content | keyword_index / suggest_list / keyword_word / bidword / wechat_index_v2 | 已上线 |
| enterprise | search / contact / staff / holder / invest / changeinfo / kt_announcement / court_announcement / court_register / punishment / illegal / abnormalinfo / copy_reg / copy_reg_works / company_info / stock_announcement / equity_change / bonus_info / baseinfo_normal | 已上线 |
| cloud | express / express_com / web_search / text_vector / invoice_ocr | 已上线 |
| research | paper_search / patent_search / journal_search / paper_detail / patent_detail / journal_detail / scholar_search / scholar_detail | 已上线 |
| trade | hs_code_search / hs_code_detail / hs_classify / hs_code_map / hs_code_updates | 已上线 |
| tender | search / query_advanced / detail / timeline | 已上线 |
| education | school_query / school_search / school_list / school_detail / score_query / segment_query / admit_query / rank_query / volunteer_list / discipline_query / school_batch / score_list / segment_list / admit_list / discipline_list / volunteer_query / rank_list / career_list / city_list / school_types / score_provinces / segment_provinces | 已上线 |

文档：[https://data.devnors.com/docs](https://data.devnors.com/docs)

## 相关

- 给 Claude / Cursor / WorkBuddy 用的 MCP：
  [devnors-data-mcp](https://github.com/DevnorsAI/devnors-data-mcp)
- 产品站：[https://data.devnors.com](https://data.devnors.com)

## 许可证

MIT
