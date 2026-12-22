"""Give any function-calling LLM one generic tool: `devnors_query`.

No LLM SDK is imported. The tool definition is plain JSON Schema, and `dispatch()` takes a
tool call as a dict and returns compact JSON text, so you can plug it into whichever model
client you use.

    export DEVNORS_API_KEY=devnors_sk_live_xxx
    python examples/agent_tool_calling.py      # builds the tool and simulates one call

How to wire it into a tool-calling loop:

  Anthropic Messages API
    tools=[tool]                                  # name / description / input_schema
    for each response content block with block["type"] == "tool_use":
        result = dispatch(client, block)          # block has "id", "name", "input"
        send back, in the next user message:
        {"type": "tool_result", "tool_use_id": block["id"], "content": result}

  OpenAI-style chat completions (and the many APIs that follow that format)
    tools=[openai_style(tool)]                    # {"type": "function", "function": {...}}
    for call in assistant_message["tool_calls"]:
        result = dispatch(client, call)           # call["function"]["arguments"] is a JSON string
        append {"role": "tool", "tool_call_id": call["id"], "content": result}

Errors come back as data ({"error": code, "next_action": ...}) rather than exceptions, so
the model can fix its arguments or tell the user what to do (for example, top up the balance).
"""

from __future__ import annotations

import json
import sys
from typing import Any

import httpx

from devnors_data import DevnorsData, DevnorsDataError

TOOL_NAME = "devnors_query"
SPEC_URL = "https://data.devnors.com/capabilities.json"  # public, no key needed
MAX_FIELD_CHARS = 500  # trim long text fields to save context tokens


def load_catalog() -> str:
    """One line per live domain/type, with its filter names, from the machine-readable spec.

    Only labels and filter names go in (under 5,000 characters): the full capability
    descriptions add up to about 10,000 and would be sent with every model request.
    To send fewer, keep only the domains you need (filter on cap["domain"]).
    """
    with httpx.Client(timeout=20.0) as http:
        resp = http.get(SPEC_URL)
        resp.raise_for_status()
        spec = resp.json()
    lines = []
    for cap in spec["capabilities"]:
        if cap.get("status") != "live":
            continue
        filters = [f["name"] for f in cap.get("filters", []) if f["name"] != "offset"]
        line = f"- {cap['domain']}/{cap['type']}: {cap.get('label', '')}"
        lines.append(line + (f" (filters: {', '.join(filters)})" if filters else ""))
    return "\n".join(lines)


def build_tool(catalog: str) -> dict[str, Any]:
    """Tool definition in the Anthropic shape; use openai_style() for OpenAI-style APIs."""
    return {
        "name": TOOL_NAME,
        "description": (
            "Query Chinese data from Devnors Data: laws and court judgments, company registry "
            "and risk records, keyword and WeChat indexes, papers, patents and scholars, customs "
            "HS codes, tenders, gaokao and university data, express tracking and web search. "
            "Choose one domain/type pair from the list. Put the search text, company name, credit "
            "code, HS code or ID in `query`; only use the filter names listed for that type.\n"
            "Available domain/type pairs:\n" + catalog
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "domain": {"type": "string", "description": "e.g. legal, enterprise, trade"},
                "type": {"type": "string", "description": "e.g. case, baseinfo_normal"},
                "query": {"type": "string", "description": "Search text, company name, code or ID"},
                "filters": {"type": "object", "description": 'e.g. {"case_type": "民事"}'},
                "top_k": {"type": "integer", "minimum": 1, "maximum": 100,
                          "description": "Number of hits (default 5). Keep it small."},
            },
            "required": ["domain", "type"],
        },
    }


def openai_style(tool: dict[str, Any]) -> dict[str, Any]:
    return {"type": "function", "function": {"name": tool["name"],
                                             "description": tool["description"],
                                             "parameters": tool["input_schema"]}}


def _json(obj: Any) -> str:
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))


def _compact(hit: dict[str, Any]) -> dict[str, Any]:
    out = {}
    for key, value in hit.items():
        if value is None or value == "" or value == [] or value == {}:
            continue
        if isinstance(value, str) and len(value) > MAX_FIELD_CHARS:
            value = value[:MAX_FIELD_CHARS] + "…"
        out[key] = value
    return out


def dispatch(client: DevnorsData, call: dict[str, Any]) -> str:
    """Run one tool call (Anthropic `tool_use` block or OpenAI-style `tool_calls` item)."""
    fn = call.get("function", call)
    try:
        if fn.get("name") != TOOL_NAME:
            raise ValueError(f"unknown tool {fn.get('name')!r}")
        args = fn.get("input", fn.get("arguments")) or {}
        if isinstance(args, str):
            args = json.loads(args)
        domain, type_ = args["domain"], args["type"]
        top_k = max(1, min(int(args.get("top_k") or 5), 100))
    except (ValueError, KeyError, TypeError) as e:
        return _json({"error": "invalid_arguments", "message": f"bad tool call: {e}",
                      "next_action": f"Call {TOOL_NAME} with at least domain and type."})
    try:
        res = client.query(domain, type_, str(args.get("query") or ""),
                           filters=args.get("filters") or None, top_k=top_k)
    except DevnorsDataError as e:
        return _json({"error": e.code, "message": str(e), "retryable": e.retryable,
                      "next_action": e.next_action, "request_id": e.request_id})
    return _json({"total_hits": res.get("total_hits"), "units": res.get("units"),
                  "request_id": res.get("request_id"),
                  "hits": [_compact(h) for h in res.get("hits") or []]})


def main() -> int:
    try:
        client = DevnorsData(timeout=120)  # reads DEVNORS_API_KEY; 120 s as the platform recommends
    except DevnorsDataError as e:
        print(f"Error [{e.code}] {e}", file=sys.stderr)
        return 1
    try:
        catalog = load_catalog()
    except httpx.HTTPError as e:
        print(f"Could not load {SPEC_URL} ({e}); continuing without the catalog.", file=sys.stderr)
        catalog = f"(see {SPEC_URL})"
    tool = build_tool(catalog)
    print(f"Tool {tool['name']!r}: {catalog.count(chr(10)) + 1} domain/type pairs, "
          f"{len(tool['description'])} chars of description")

    # What a model might emit for "民间借贷的利息上限是多少？找几个判例。"
    simulated_call = {
        "type": "tool_use", "id": "toolu_demo", "name": TOOL_NAME,
        "input": {"domain": "legal", "type": "case", "query": "民间借贷 利息 上限",
                  "filters": {"case_type": "民事"}, "top_k": 3},
    }
    print("tool_result content:")
    print(dispatch(client, simulated_call))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
