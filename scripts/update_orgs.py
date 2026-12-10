#!/usr/bin/env python3
"""Update README.md, docs/organizations.json, and docs/projects.json."""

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
PROJECTS_JSON_PATH = ROOT_DIR / "docs" / "projects.json"
PORTFOLIO_FILENAME = "portfolio.json"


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


def fetch_json_url(url: str) -> Any | None:
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "Tsurematsu-Profile-Updater",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            if not (200 <= resp.status < 400):
                return None
            return json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, urllib.error.HTTPError, ValueError, TimeoutError):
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


def fetch_public_repos(endpoint_base: str, token: str | None) -> list[dict[str, Any]]:
    repos: list[dict[str, Any]] = []
    page = 1
    while True:
        sep = "&" if "?" in endpoint_base else "?"
        batch = github_get(f"{endpoint_base}{sep}per_page=100&page={page}", token)
        if not batch:
            break
        repos.extend(batch)
        if len(batch) < 100:
            break
        page += 1
    return repos


def validate_portfolio_payload(
    payload: Any, pages_base_url: str
) -> dict[str, Any] | None:
    """Validate required contract: {descripcion, imagenTarget, Tools}."""
    if not isinstance(payload, dict):
        return None

    descripcion = payload.get("descripcion")
    imagen_target = payload.get("imagenTarget")
    tools = payload.get("Tools")

    if not isinstance(descripcion, str) or not descripcion.strip():
        return None
    if not isinstance(imagen_target, str) or not imagen_target.strip():
        return None
    if not isinstance(tools, list) or len(tools) == 0:
        return None

    clean_tools: list[str] = []
    for item in tools:
        if not isinstance(item, str) or not item.strip():
            return None
        clean_tools.append(item.strip())

    resolved_image = urllib.parse.urljoin(pages_base_url, imagen_target.strip())
    titulo = payload.get("titulo")
    clean_title = titulo.strip() if isinstance(titulo, str) and titulo.strip() else None

    return {
        "title": clean_title,
        "descripcion": descripcion.strip(),
        "imagenTarget": resolved_image,
        "Tools": clean_tools,
        "destacado": bool(payload.get("destacado", False)),
    }


def candidate_pages_urls(owner: str, repo: dict[str, Any]) -> list[str]:
    name = repo["name"]
    slug = owner.lower()
    urls: list[str] = []

    homepage = normalize_url(repo.get("homepage"))
    if homepage:
        host = urllib.parse.urlparse(homepage).netloc.lower()
        if host not in ("github.com", "www.github.com"):
            urls.append(homepage if homepage.endswith("/") else f"{homepage}/")

    if name.lower() == f"{slug}.github.io":
        gh_pages = f"https://{slug}.github.io/"
    else:
        gh_pages = f"https://{slug}.github.io/{name}/"

    if gh_pages not in urls:
        urls.append(gh_pages)
    return urls


def fetch_portfolio_projects(
    username: str, orgs: list[dict[str, Any]], token: str | None
) -> list[dict[str, Any]]:
    sources: list[tuple[str, str]] = [
        (username, f"https://api.github.com/users/{username}/repos?type=owner")
    ]
    for org in orgs:
        login = org["login"]
        sources.append((login, f"https://api.github.com/orgs/{login}/repos?type=public"))

    projects: list[dict[str, Any]] = []
    seen_full_names: set[str] = set()

    for owner, endpoint in sources:
        repos = fetch_public_repos(endpoint, token)
        for repo in repos:
            full_name = repo.get("full_name") or f"{owner}/{repo['name']}"
            if full_name in seen_full_names:
                continue
            seen_full_names.add(full_name)

            name = repo["name"]
            if (
                repo.get("private")
                or repo.get("archived")
                or repo.get("fork")
                or not repo.get("has_pages")
                or name in (".github", username)
            ):
                continue

            for pages_url in candidate_pages_urls(owner, repo):
                json_url = urllib.parse.urljoin(pages_url, PORTFOLIO_FILENAME)
                raw = fetch_json_url(json_url)
                if raw is None:
                    continue
                valid = validate_portfolio_payload(raw, pages_url)
                if valid is None:
                    continue

                projects.append(
                    {
                        "owner": owner,
                        "repo": name,
                        "title": valid["title"] or name,
                        "descripcion": valid["descripcion"],
                        "imagenTarget": valid["imagenTarget"],
                        "Tools": valid["Tools"],
                        "pages_url": pages_url,
                        "repo_url": repo.get("html_url")
                        or f"https://github.com/{owner}/{name}",
                        "language": repo.get("language"),
                        "stars": int(repo.get("stargazers_count") or 0),
                        "destacado": valid["destacado"],
                    }
                )
                break

    projects.sort(
        key=lambda p: (
            not p["destacado"],
            -p["stars"],
            p["owner"].lower(),
            p["repo"].lower(),
        )
    )
    return projects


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


def read_existing_json(path: Path) -> dict[str, Any] | None:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, ValueError):
        return None


def write_orgs_json(username: str, orgs: list[dict[str, Any]], updated_at: str) -> bool:
    ORGS_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    existing = read_existing_json(ORGS_JSON_PATH)
    unchanged = (
        existing is not None
        and existing.get("username") == username
        and existing.get("organizations") == orgs
    )
    effective_updated_at = (
        existing["updated_at"]
        if unchanged and isinstance(existing.get("updated_at"), str)
        else updated_at
    )
    payload = {
        "username": username,
        "updated_at": effective_updated_at,
        "count": len(orgs),
        "organizations": orgs,
    }
    next_text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
    current_text = ORGS_JSON_PATH.read_text(encoding="utf-8") if ORGS_JSON_PATH.exists() else ""
    if next_text != current_text:
        ORGS_JSON_PATH.write_text(next_text, encoding="utf-8")
        return True
    return False


def write_projects_json(
    username: str, projects: list[dict[str, Any]], updated_at: str
) -> bool:
    PROJECTS_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    schema = {
        "filename": PORTFOLIO_FILENAME,
        "required_fields": ["descripcion", "imagenTarget", "Tools"],
    }
    existing = read_existing_json(PROJECTS_JSON_PATH)
    unchanged = (
        existing is not None
        and existing.get("username") == username
        and existing.get("schema") == schema
        and existing.get("projects") == projects
    )
    effective_updated_at = (
        existing["updated_at"]
        if unchanged and isinstance(existing.get("updated_at"), str)
        else updated_at
    )
    payload = {
        "username": username,
        "updated_at": effective_updated_at,
        "schema": schema,
        "count": len(projects),
        "projects": projects,
    }
    next_text = json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
    current_text = (
        PROJECTS_JSON_PATH.read_text(encoding="utf-8") if PROJECTS_JSON_PATH.exists() else ""
    )
    if next_text != current_text:
        PROJECTS_JSON_PATH.write_text(next_text, encoding="utf-8")
        return True
    return False


def main() -> int:
    username = os.environ.get("GITHUB_USERNAME", "Tsurematsu").strip()
    token = os.environ.get("GITHUB_TOKEN") or None
    updated_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    try:
        orgs = fetch_public_orgs(username, token)
        projects = fetch_portfolio_projects(username, orgs, token)
    except urllib.error.HTTPError as exc:
        print(f"GitHub API error ({exc.code}): {exc.reason}", file=sys.stderr)
        return 1
    except urllib.error.URLError as exc:
        print(f"Network error: {exc.reason}", file=sys.stderr)
        return 1

    orgs_changed = write_orgs_json(username, orgs, updated_at)
    projects_changed = write_projects_json(username, projects, updated_at)

    block = render_table(orgs)
    original = README_PATH.read_text(encoding="utf-8")
    updated = update_readme(original, block)
    readme_changed = updated != original

    if readme_changed:
        README_PATH.write_text(updated, encoding="utf-8")

    print(
        f"Sync finished ({len(orgs)} orgs, {len(projects)} projects) · "
        f"README.md: {'updated' if readme_changed else 'unchanged'} · "
        f"organizations.json: {'updated' if orgs_changed else 'unchanged'} · "
        f"projects.json: {'updated' if projects_changed else 'unchanged'}"
    )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
