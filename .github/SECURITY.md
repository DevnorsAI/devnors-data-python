# Security policy / 安全策略

## Supported versions

Security fixes go into the latest release of `devnors-data` on [PyPI](https://pypi.org/project/devnors-data/). Upgrade with `pip install -U devnors-data`.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately through [GitHub Security Advisories](https://github.com/DevnorsAI/devnors-data-python/security/advisories/new) ("Report a vulnerability" on the repository's Security tab). Include the SDK version, a description of the issue and steps to reproduce it. Never include a real API key.

This policy covers the Python SDK in this repository. For problems with the Devnors Data API or console, signed-in users can also open a feedback ticket (反馈意见) in the [console](https://data.devnors.com/console).

## Protecting your API key

- Keep keys (`devnors_sk_...`) out of source code, issues, pull requests, logs and screenshots. Load them from the `DEVNORS_API_KEY` environment variable or a secret manager.
- If a key leaks, rotate it right away in the console under **API 令牌** (API keys). Every call made with a key is billed to its account.
- The SDK sends the key only in the `Authorization` header, to the `base_url` you configure (by default `https://data.devnors.com`). Only point `base_url` at a gateway you trust.

---

## 报告安全漏洞

请不要在公开 Issue 中讨论安全问题，请通过 [GitHub Security Advisories](https://github.com/DevnorsAI/devnors-data-python/security/advisories/new)（仓库 Security 页的「Report a vulnerability」）私下报告，附上 SDK 版本、问题描述和复现步骤，不要附带真实的 API Key。安全修复会发布在 PyPI 上 `devnors-data` 的最新版本中。

## 保护 API Key

- 不要把 Key（`devnors_sk_...`）写进代码、Issue、PR、日志或截图。请通过环境变量 `DEVNORS_API_KEY` 或密钥管理服务读取。
- Key 泄露后，请立即在控制台的 **API 令牌** 页面更换 Key。用某个 Key 发起的调用都会计入对应账户的费用。
- SDK 只通过 `Authorization` 请求头发送 Key，目标是你配置的 `base_url`（默认 `https://data.devnors.com`）。请只把 `base_url` 指向可信的网关。
