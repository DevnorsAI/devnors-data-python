# Changelog

All notable changes to the `devnors-data` Python SDK are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Dates are commit dates (UTC+8). Only 0.1.0 (uploaded 2026-07-21) and 0.1.4 (uploaded 2026-12-16) are on [PyPI](https://pypi.org/project/devnors-data/#history). Both were built outside this repository, so their PyPI descriptions differ from this README. Versions 0.1.1 to 0.1.3 were version bumps in this repository that were never uploaded.

Platform-side changes, such as new data domains or retired capabilities, are listed in the [Devnors Data changelog](https://data.devnors.com/changelog).

## [Unreleased]

Documentation, examples and project metadata only. No SDK code changes; the version stays 0.1.4.

**Not yet on PyPI.** The PyPI page for 0.1.4 still shows the old README and project links. PyPI never accepts a second upload of the same version, so these docs reach PyPI only when 0.1.5 is released from this repository (see `.github/workflows/publish.yml`).

### Added

- `examples/`: six runnable scripts (legal research, company due diligence, keyword research, HS code lookup, async batching with bounded concurrency, and a framework-agnostic agent tool definition with a dispatcher), plus an index README with a Chinese section. The scripts set `timeout=120`, as the platform recommends.
- `CHANGELOG.md` (this file).
- GitHub Actions CI that runs the test suite on Python 3.9 to 3.13 and checks that the package builds.
- A tag-triggered PyPI publish workflow that uses trusted publishing and checks that the tag matches `__version__`.
- `.github/SECURITY.md`: how to report vulnerabilities privately and how to protect and rotate API keys.
- GitHub issue forms for bug reports and feature requests, in English and Chinese.
- README banner and "how it works" diagram under `docs/assets/`.

### Changed

- Rewrote `README.md` (English) and `README.zh-CN.md` (Chinese) with the same structure. The first screen now has a plain one-sentence summary, a "Before you start" note (phone sign-up with no invite code, pay-per-call pricing, Chinese-language data), then install and quickstart; the less common recipes and the retry details are collapsed.
- The README data-domain table now matches the live capabilities: 8 domains and 71 types, including the 19 current enterprise types, `cloud/text_vector`, and the `trade`, `tender` and `education` domains (2026-12-16).
- The function-calling example builds its tool description from capability labels and filter names (under 5,000 characters) instead of the full descriptions (about 10,000).
- Package metadata: a one-line PyPI summary in place of the keyword list, more keywords, trove classifiers, and `Changelog`, `MCP Server` and `Pricing` project links. `Documentation` points to the usage guide.
- The license is now declared as the SPDX expression `MIT` (PEP 639), and the build requires `setuptools>=77`.

### Fixed

- The README documented a `DEVNORS_DATA_BASE_URL` environment variable that the SDK never reads. It now documents the `base_url=` argument.
- The README described `units` as tokens charged. `units` is the cost of the call in 分 (CNY cents, 100 分 = 1 元).
- The retry docs said only connection errors are retried and implied that `Retry-After` is capped. The SDK retries every network error, including read timeouts, and waits the full `Retry-After`. The README now gives the platform's timeout guidance (120 s, at least 60 s) instead of a 30 s example.
- Removed links to `openapi.json`, which currently returns HTTP 500, and replaced the `/docs` link, which redirects to the platform changelog, with the usage guide and per-type docs pages.
- The README no longer implies that court-judgment hits link to an official source (only law-article and law-catalog hits carry `source_url`), and says "provincial people's congress websites" instead of "34 provinces".
- The remote MCP config example now includes `"type": "http"`, as in the platform docs.
- The billing section lists the legal bundle tiers and the cases that are not billed.

### Known issues (fix planned)

- The default timeout is 20 s, below the platform's recommended 120 s (minimum 60 s). Because the SDK retries read timeouts on the billed `POST`, a slow call can be sent, and billed, more than once.
- `Retry-After` is not capped, so a large value makes the SDK sleep that long before each retry.
- `paginate()` stops on a short page even when `total_hits` says more results exist.
- `query()` always sends `top_k` (default 5), which overrides each type's server-side `default_top_k` (for example 20 for most enterprise lists and 50 for `tender.timeline`). Only `content_keyword_word()` and `content_bidword()` match their server default (100).
- Each call creates a new `httpx` client, so connections are not reused.
- No `User-Agent` header, no `py.typed` marker, and a single `DevnorsDataError` class rather than typed subclasses. `str(error)` shows only the server's `detail`, the server's `docs_url` is not exposed, and a non-JSON error body falls back to the first 200 characters of the response text.
- The package docstring (`help(devnors_data)`) still shows an older sample that passes the key inline and prints a `title` field that `legal.case` hits do not have. Docstrings and comments in `devnors_data/` also still refer to the internal monorepo.

## [0.1.4] - 2026-09-15

### Added

- Convenience methods for the `content` domain on both `DevnorsData` and `AsyncDevnorsData`: `content_keyword_index()`, `content_suggest_list()`, `content_keyword_word()`, `content_bidword()` and `content_wechat_index_v2()`. `content_keyword_word()` and `content_bidword()` default to `top_k=100`. The others default to 5.

### Removed

- `content/hot_rank` from the docs, because the platform retired the hot-rank capability on the same day. The capability table lists `bidword` in its place.

## [0.1.3] - 2026-08-13

_Version bump in the repository only; not published to PyPI._

### Changed

- The README capability tables list live types only. Deprecated types were removed.

## [0.1.2] - 2026-08-13

_Version bump in the repository only; not published to PyPI._

### Changed

- The README capability table was synced with the data API: `content/suggest_list`, `keyword_word` and `wechat_index_v2`, the new set of `enterprise` types, and `cloud/web_search` and `invoice_ocr`.

## [0.1.1] - 2026-07-27

_Version bump in the repository only; not published to PyPI._

### Added

- The `research` domain (paper, patent, journal and scholar search and detail) in the README capability table.

## [0.1.0] - 2026-07-24

First standalone release.

### Added

- `DevnorsData` (sync) and `AsyncDevnorsData` (async) clients for the unified endpoint `POST /v1/data/query`. They authenticate with an API key passed as `api_key=` or read from the `DEVNORS_API_KEY` environment variable.
- `query(domain, type, query, *, filters, top_k)`, plus the shortcuts `legal_cases()` and `legal_laws()`.
- `paginate()`, which yields hits one by one (`for` or `async for`). It advances `filters.offset` by `top_k` and stops at `total_hits` or at `max_items`.
- `DevnorsDataError` with `status`, `code`, `request_id`, `retryable` and `next_action`. The server's error `code` is used when present, with a fallback mapping from the HTTP status.
- Bounded automatic retries for HTTP 429, 500, 502, 503 and 504 and for connection errors. Retries use exponential backoff with jitter, capped at 8 seconds, and honour `Retry-After`. Errors 400, 401, 402 and 501 are never retried. The retry count is set by `max_retries` (default 2).
- Python 3.9+, a single dependency (`httpx>=0.24`), MIT license.

[Unreleased]: https://github.com/DevnorsAI/devnors-data-python/compare/b6d5295752aec16425447ce3a4f84255d7618a28...main
[0.1.4]: https://github.com/DevnorsAI/devnors-data-python/commit/b6d5295752aec16425447ce3a4f84255d7618a28
[0.1.3]: https://github.com/DevnorsAI/devnors-data-python/commit/75cb2c6e950455c7523d4efc9ef41688b9e38f0d
[0.1.2]: https://github.com/DevnorsAI/devnors-data-python/commit/bc675e4f4ec9b60a7234f737238ebbf025dab780
[0.1.1]: https://github.com/DevnorsAI/devnors-data-python/commit/c93f5f905b59586edd152433543acb2d146e6340
[0.1.0]: https://github.com/DevnorsAI/devnors-data-python/commit/f624bca2e249678bca12e4cf74d28a04fd4f76bd
