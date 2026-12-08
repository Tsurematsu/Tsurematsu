#!/usr/bin/env python3
"""Update the Organizations section in README.md from public GitHub org memberships."""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

START_MARKER = "<!-- ORGS:START -->"
END_MARKER = "<!-- ORGS:END -->"
README_PATH = Path(__file__).resolve().parent.parent / "README.md"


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
            orgs.append(
                {
                    "login": login,
                    "name": (detail.get("name") or login).strip(),
                    "html_url": detail.get("html_url") or f"https://github.com/{login}",
                    "avatar_url": detail.get("avatar_url") or item.get("avatar_url", ""),
                    "description": (detail.get("description") or "").strip(),
                    "public_repos": int(detail.get("public_repos") or 0),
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
        "| Organización | Descripción | Repos públicos |",
        "| :--- | :--- | :---: |",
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
        repos = org["public_repos"]

        lines.append(f"| {avatar_img}**[{name}]({url})** | {desc} | `{repos}` |")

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


def main() -> int:
    username = os.environ.get("GITHUB_USERNAME", "Tsurematsu").strip()
    token = os.environ.get("GITHUB_TOKEN") or None

    try:
        orgs = fetch_public_orgs(username, token)
    except urllib.error.HTTPError as exc:
        print(f"GitHub API error ({exc.code}): {exc.reason}", file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"Network error: {exc.reason}", file=sys.stderr)
        return 1

    block = render_table(orgs)
    original = README_PATH.read_text(encoding="utf-8")
    updated = update_readme(original, block)

    if updated == original:
        print(f"No changes needed ({len(orgs)} public org(s) found for {username}).")
        return 0

    README_PATH.write_text(updated, encoding="utf-8")
    print(f"Updated {README_PATH.name} with {len(orgs)} public org(s) for {username}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
