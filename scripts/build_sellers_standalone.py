#!/usr/bin/env python3
"""Bundle docs/index.html (the sellers page) into one standalone HTML file.

    python3 scripts/build_sellers_standalone.py

Inlines docs/assets/* as base64 and bakes Carbon + IBM Plex fonts in via the
helpers in bundle.py, so the output opens offline with no sibling files.
"""
from __future__ import annotations

import base64
import os
import re
import urllib.parse
from typing import Match

from bundle import MIME_TYPES, bake_offline_assets, read_text
from common import ROOT_DIR

DOCS_DIR = os.path.join(ROOT_DIR, "docs")
OUTPUT_HTML = os.path.join(ROOT_DIR, "M-GRAT-sellers-page-standalone.html")


def main() -> None:
    html = read_text(os.path.join(DOCS_DIR, "index.html"))
    missing: list[str] = []

    def to_uri(rel: str) -> str:
        path = os.path.join(DOCS_DIR, urllib.parse.unquote(rel))
        if not os.path.exists(path):
            missing.append(rel)
            return rel
        mime = MIME_TYPES.get(os.path.splitext(path)[1].lower(), "application/octet-stream")
        with open(path, "rb") as f:
            return f"data:{mime};base64," + base64.b64encode(f.read()).decode("ascii")

    def attr(m: Match[str]) -> str:
        return f'{m.group(1)}="{to_uri(m.group(2))}"'

    def css_url(m: Match[str]) -> str:
        return f'url("{to_uri(m.group(1))}")'

    html = re.sub(r'\b(src|poster)="(assets/[^"]+)"', attr, html)
    html = re.sub(r'url\(\s*["\']?(assets/[^"\')]+)["\']?\s*\)', css_url, html)
    html, baked = bake_offline_assets(html)

    with open(OUTPUT_HTML, "w", encoding="utf-8") as f:
        f.write(html)

    print(f"Wrote {OUTPUT_HTML} ({os.path.getsize(OUTPUT_HTML) / 1e6:.1f} MB)")
    print(f"Carbon + fonts baked offline: {baked}")
    print(f"Missing assets: {missing or 'none'}")
    print(f"Leftover 'assets/' references: {len(re.findall(r'assets/', html))}")


if __name__ == "__main__":
    main()
