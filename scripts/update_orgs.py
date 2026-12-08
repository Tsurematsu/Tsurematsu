#!/usr/bin/env python3
"""Update the Organizations section in README.md and export docs/organizations.json."""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

START_MARKER = "<!-- ORGS:START -->"
END_MARKER = "<!-- ORGS:END -->"
ROOT_DIR = Path(__file__).resolve().parent.parent
README_PATH = ROOT_DIR / "README.md"
ORGS_JSON_PATH = ROOT_DIR / "docs" / "organizations.json"


def github_get(url: str, token: str | None) -> Any:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "Tsurematsu-Profile-Updater",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def normalize_url(raw_url: str | None) -> str | None:
    if not raw_url:
        return None
    url = raw_url.strip()
    if not url:
        return None
    if not url.startswith(("http://", "https://")):
        url = f"https://{url}"
    parsed = urllib.parse.urlparse(url)
    if not parsed.netloc:
        return None
    return url


def is_url_live(url: str) -> str | None:
    headers = {"User-Agent": "Tsurematsu-Profile-Updater"}
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                if 200 <= resp.status < 400:
                    return resp.geturl()
                return None
        except urllib.error.HTTPError as exc:
            if method == "HEAD" and exc.code in (403, 405, 501):
                continue
            return None
        except urllib.error.URLError:
            return None
    return None


def detect_dashboard(login: str, blog: str | None) -> tuple[bool, str | None]:
    slug = login.lower()
    candidates: list[str] = []

    normalized_blog = normalize_url(blog)
    if normalized_blog:
        host = urllib.parse.urlparse(normalized_blog).netloc.lower()
        if host not in ("github.com", "www.github.com"):
            candidates.append(normalized_blog)

    for pages_url in (
        f"https://{slug}.github.io/",
        f"https://{slug}.github.io/.github/",
    ):
        if pages_url not in candidates:
            candidates.append(pages_url)

    for candidate in candidates:
        resolved = is_url_live(candidate)
        if resolved:
            return True, resolved

    return False, None


def fetch_public_orgs(username: str, token: str | None) -> list[dict[str, Any]]:
    orgs: list[dict[str, Any]] = []
    page = 1

    while True:
        url = f"https://api.github.com/users/{username}/orgs?per_page=100&page={page}"
        batch = github_get(url, token)
        if not batch:
            break

        for item in batch:
            login = item["login"]
            detail = github_get(f"https://api.github.com/orgs/{login}", token)
            blog = (detail.get("blog") or "").strip() or None
            has_dashboard, dashboard_url = detect_dashboard(login, blog)
            orgs.append(
                {
                    "login": login,
                    "name": (detail.get("name") or login).strip(),
                    "description": (detail.get("description") or "").strip(),
                    "html_url": detail.get("html_url") or f"https://github.com/{login}",
                    "blog": blog,
                    "avatar_url": detail.get("avatar_url") or item.get("avatar_url", ""),
                    "public_repos": int(detail.get("public_repos") or 0),
                    "has_dashboard": has_dashboard,
                    "dashboard_url": dashboard_url,
                }
            )

        if len(batch) < 100:
            break
        page += 1

    orgs.sort(key=lambda o: (-o["public_repos"], o["login"].lower()))
    return orgs


def escape_cell(text: str) -> str:
    cleaned = " ".join(text.splitlines()).strip()
    return cleaned.replace("|", "\\|")


def render_table(orgs: list[dict[str, Any]]) -> str:
    if not orgs:
        return "_Sin organizaciones públicas visibles todavía._"

    lines = [
        "| Organización | Descripción | Dashboard | Repos públicos |",
        "| :--- | :--- | :---: | :---: |",
    ]
    for org in orgs:
        avatar = org["avatar_url"]
        if avatar:
            sep = "&" if "?" in avatar else "?"
            avatar_img = (
                f'<img src="{avatar}{sep}s=64" width="24" height="24" '
                f'align="absmiddle" alt="{escape_cell(org["login"])}" /> &nbsp; '
            )
        else:
            avatar_img = ""

        name = escape_cell(org["name"])
        desc = escape_cell(org["description"]) if org["description"] else "—"
        url = org["html_url"]
        dashboard = (
            f'[Ver sitio]({org["dashboard_url"]})'
            if org["has_dashboard"] and org["dashboard_url"]
            else "—"
        )
        repos = org["public_repos"]

        lines.append(
            f"| {avatar_img}**[{name}]({url})** | {desc} | {dashboard} | `{repos}` |"
        )

    return "\n".join(lines)


def update_readme(content: str, block: str) -> str:
    pattern = re.compile(
        rf"({re.escape(START_MARKER)})(.*?)({re.escape(END_MARKER)})",
        flags=re.DOTALL,
    )
    if not pattern.search(content):
        raise RuntimeError(
            f"Markers {START_MARKER} / {END_MARKER} not found in {README_PATH}"
        )
    replacement = f"{START_MARKER}\n{block}\n{END_MARKER}"
    return pattern.sub(lambda _: replacement, content, count=1)


def write_orgs_json(username: str, orgs: list[dict[str, Any]], updated_at: str) -> None:
    ORGS_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "username": username,
        "updated_at": updated_at,
        "count": len(orgs),
        "organizations": orgs,
    }
    ORGS_JSON_PATH.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


def main() -> int:
    username = os.environ.get("GITHUB_USERNAME", "Tsurematsu").strip()
    token = os.environ.get("GITHUB_TOKEN") or None
    updated_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    try:
        orgs = fetch_public_orgs(username, token)
    except urllib.error.HTTPError as exc:
        print(f"GitHub API error ({exc.code}): {exc.reason}", file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"Network error: {exc.reason}", file=sys.stderr)
        return 1

    write_orgs_json(username, orgs, updated_at)

    block = render_table(orgs)
    original = README_PATH.read_text(encoding="utf-8")
    updated = update_readme(original, block)

    if updated != original:
        README_PATH.write_text(updated, encoding="utf-8")
        print(
            f"Updated {README_PATH.name} and {ORGS_JSON_PATH.relative_to(ROOT_DIR)} "
            f"({len(orgs)} public org(s), updated_at={updated_at})."
        )
    else:
        print(
            f"Updated {ORGS_JSON_PATH.relative_to(ROOT_DIR)} "
            f"({len(orgs)} public org(s), updated_at={updated_at}); README.md unchanged."
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
