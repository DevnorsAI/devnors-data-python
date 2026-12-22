#!/usr/bin/env python3
"""Rewrite relative links in a README so it renders correctly on PyPI.

GitHub resolves relative paths in README.md; PyPI does not. Run this in CI
right before building the sdist/wheel:

    python scripts/pypi_readme.py --repo DevnorsAI/devnors-data-python [--ref main] [README.md]

Images (``<img src>``, ``<source srcset>``, ``![alt](path)``) become
``https://raw.githubusercontent.com/<repo>/<ref>/<path>``; other relative links
(``<a href>``, ``[text](path)``) become ``https://github.com/<repo>/blob/<ref>/<path>``
(``/tree/`` for directories). Absolute URLs, ``#anchors`` and ``mailto:`` are left alone,
and nothing inside fenced code blocks is touched.
The file is rewritten in place unless ``--check`` is given (then it only reports).
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ABSOLUTE = re.compile(r"^(?:[a-z][a-z0-9+.-]*:|//|#)", re.IGNORECASE)
IMG_EXT = re.compile(r"\.(?:svg|png|jpe?g|gif|webp|avif)(?:[?#].*)?$", re.IGNORECASE)


def _resolve(path: str, root: Path, repo: str, ref: str, image: bool) -> str:
    if not path or ABSOLUTE.match(path):
        return path
    clean = path[2:] if path.startswith("./") else path.lstrip("/")
    if image or IMG_EXT.search(clean):
        return f"https://raw.githubusercontent.com/{repo}/{ref}/{clean}"
    target = clean.split("#", 1)[0].split("?", 1)[0]
    kind = "tree" if target.endswith("/") or (root / target).is_dir() else "blob"
    return f"https://github.com/{repo}/{kind}/{ref}/{clean}"


def rewrite(text: str, root: Path, repo: str, ref: str) -> str:
    # HTML attributes: src / srcset (images) and href (links)
    def attr(m: re.Match[str]) -> str:
        name, quote, value = m.group(1), m.group(2), m.group(3)
        if name.lower() == "srcset":
            parts = []
            for item in value.split(","):
                bits = item.strip().split()
                if bits:
                    bits[0] = _resolve(bits[0], root, repo, ref, image=True)
                parts.append(" ".join(bits))
            new = ", ".join(parts)
        else:
            new = _resolve(value, root, repo, ref, image=name.lower() == "src")
        return f"{name}={quote}{new}{quote}"

    def md_link(m: re.Match[str]) -> str:
        bang, label, target, title = m.group(1), m.group(2), m.group(3), m.group(4)
        return f"{bang}[{label}]({_resolve(target, root, repo, ref, image=bool(bang))}{title})"

    # Rewrite outside code fences only, so code samples that contain src= / href= or
    # [text](path) stay exactly as written.
    out, in_fence = [], False
    for line in text.splitlines(keepends=True):
        if line.lstrip().startswith(("```", "~~~")):
            in_fence = not in_fence
            out.append(line)
            continue
        if not in_fence:
            line = re.sub(r"\b(src|srcset|href)=([\"'])(.*?)\2", attr, line, flags=re.IGNORECASE)
            line = re.sub(r"(!?)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?((?:\s+\"[^\"]*\")?)\s*\)", md_link, line)
        out.append(line)
    return "".join(out)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("readme", nargs="?", default="README.md")
    p.add_argument("--repo", required=True, help="owner/name on GitHub")
    p.add_argument("--ref", default="main")
    p.add_argument("--check", action="store_true", help="print the result instead of writing")
    a = p.parse_args(argv)
    path = Path(a.readme)
    src = path.read_text(encoding="utf-8")
    new = rewrite(src, path.resolve().parent, a.repo, a.ref)
    if a.check:
        sys.stdout.write(new)
    else:
        path.write_text(new, encoding="utf-8")
        print(f"rewrote relative links in {path} for {a.repo}@{a.ref}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
