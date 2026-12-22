#!/usr/bin/env python3
"""Count declarative Loon config attributes without executing any rule, JS, or regex."""
import argparse
import collections
import hashlib
import json
import re
from pathlib import Path

CONFIGS = {
    "daysmatter": "daysmatter.plugin",
    "gamersky": "gamersky.plugin",
    "heybox": "heybox.plugin",
    "hupu": "hupu.plugin",
    "ithome": "ithome.plugin",
    "manga": "manga.plugin",
    "sunlogin": "sunlogin.plugin",
    "yinxiang": "yinxiang.plugin",
    "zhibo8": "zhibo8.plugin",
    "weibo": "development/snapshots/2026-12-22/weibo-cleanup-0827/current/weibo-profile-compat.plugin",
}
SECTION = re.compile(r"^\[([A-Za-z][A-Za-z0-9_-]*)\]$")
VERSIONED_URL = re.compile(r"[?&](?:v|version|rev|hash|sha)=[^&#]+", re.I)
SCRIPT_URL = re.compile(r'\bscript\(\s*"(https?://[^"]+)"|\bscript-path=(https?://[^,\s]+)')
PARAM = {
    "body_required": re.compile(r"(?<![\w-])requires[-_]body\s*=\s*(true|false)\b", re.I),
    "binary_mode": re.compile(r"(?<![\w-])binary[-_]body[-_]mode\s*=\s*(true|false)\b", re.I),
    "timeout": re.compile(r"(?<![\w-])timeout\s*=\s*(\d+)\b", re.I),
}
SECTIONS = ("rule", "rewrite", "script", "argument")

def summarize(content, *, eligible_script_scope=True):
    cnt = collections.Counter()
    outs = collections.Counter()
    urls = set()
    timeouts = collections.Counter()
    section = None
    for row in content.splitlines():
        line = row.strip()
        if not line or line.startswith(("#", ";", "//")):
            continue
        matched = SECTION.fullmatch(line)
        if matched:
            section = matched[1].lower()
            continue
        if section in SECTIONS:
            cnt[section] += 1
        if section != "script" or not eligible_script_scope:
            continue
        kind = ("request" if line.startswith(("request ", "http-request ")) else
                "response" if line.startswith(("response ", "http-response ")) else "unknown")
        outs[kind] += 1
        for name in ("body_required", "binary_mode"):
            m = PARAM[name].search(line)
            outs[name + "_" + (m[1].lower() if m else "unspecified")] += 1
        m = PARAM["timeout"].search(line)
        timeouts[m[1] if m else "unspecified"] += 1
        m = SCRIPT_URL.search(line)
        if m:
            url = m[1] or m[2]
            urls.add(url)
            outs["remote_declarations"] += 1
            if VERSIONED_URL.search(url):
                outs["explicit_version_parameter_declarations"] += 1
        else:
            outs["non_https_or_unparsed_source_declarations"] += 1
    return (
        {**{k: cnt[k] for k in SECTIONS}, "script_contract": dict(outs),
         "timeout_options": dict(sorted(timeouts.items())),
         "distinct_remote_script_urls": len(urls)
         if eligible_script_scope else None,
         "script_scope": "declarations only" if eligible_script_scope else "uninspected"},
        urls,
    )

def inventory(root, commit):
    root = root.resolve()
    results = {}
    total_urls = set()
    for plugin, rel in CONFIGS.items():
        p = (root / rel).resolve()
        if not p.is_relative_to(root):
            raise ValueError("input escapes checkout")
        data = p.read_bytes()
        measures, urls = summarize(data.decode("utf-8-sig"), eligible_script_scope=plugin != "manga")
        total_urls.update(urls)
        results[plugin] = {"path": rel, "bytes": len(data),
                           "file_sha256": hashlib.sha256(data).hexdigest(), **measures}
    counts = {k: sum(p[k] for p in results.values()) for k in SECTIONS}
    counts["distinct_remote_script_urls"] = len(total_urls)
    return {"schema": 1, "scope": "frozen user-owned declarations; no live traffic, no rule execution",
            "source_commit": commit, "plugins": results, "total": counts}

def self_test():
    raw = '\n'.join([
        "# comment", "[rewrite]", "example contains timeout=123 but is not a Script",
        "[Script]", 'response if opaque then script("https://local.invalid/a.js?v=1") with requires_body=true, binary_body_mode=true, timeout=5',
        'response if opaque then script("https://local.invalid/a.js?v=1") with timeout=10',
        'http-request example script-path=https://local.invalid/a.js?v=1, requires-body=false, timeout=5',
        'http-request example script-path=unknown, requires-body=false',
        '[Other]', 'never count this',
    ])
    row, sources = summarize(raw)
    assert row["script"] == 4 and row["rewrite"] == 1
    assert row["script_contract"] == {"response": 2, "body_required_true": 1, "binary_mode_true": 1,
                                      "remote_declarations": 3, "explicit_version_parameter_declarations": 3,
                                      "body_required_unspecified": 1, "binary_mode_unspecified": 3,
                                      "request": 2, "body_required_false": 2, "non_https_or_unparsed_source_declarations": 1}
    assert row["timeout_options"] == {"10": 1, "5": 2, "unspecified": 1}
    assert len(sources) == 1 and "local.invalid" not in json.dumps(row)
    obscured, sources = summarize(raw, eligible_script_scope=False)
    assert obscured["script"] == 4 and obscured["script_contract"] == {} and not sources
    print("static inventory parser: 6 assertions passed")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("checkout", type=Path, nargs="?")
    ap.add_argument("--commit", help="caller-verified Git revision for the supplied checkout")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()
    if args.self_test:
        self_test()
    else:
        if args.checkout is None or not args.commit or not re.fullmatch(r"[0-9a-f]{40}", args.commit):
            ap.error("provide checkout and pinned 40-digit --commit, or --self-test")
        print(json.dumps(inventory(args.checkout, args.commit), ensure_ascii=False, indent=2))
