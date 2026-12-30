#!/usr/bin/env python3
"""Dependency-free integrity checks for the public Teacher Sara static site."""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE_URL = "https://teachersara.es"
PUBLIC_SUBDIRECTORIES = (
    "ai",
    "contacto",
    "guia",
    "información-para-familias",
    "pagina-principal",
    "reserva-tu-plaza",
)
REDIRECTS = {
    "contacto/index.html": "https://teachersara.es/contact.html",
    "reserva-tu-plaza/index.html": "https://teachersara.es/contact.html",
    "pagina-principal/index.html": "https://teachersara.es/",
    "información-para-familias/index.html": "https://teachersara.es/faq.html",
}
SITEMAP_NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
ERRORS: list[str] = []


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.in_title = False
        self.meta: dict[str, list[str]] = {}
        self.canonicals: list[str] = []
        self.references: list[str] = []
        self.ids: set[str] = set()
        self.refresh: list[str] = []
        self.jsonld_blocks: list[str] = []
        self._jsonld_parts: list[str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {key.lower(): (value or "") for key, value in attrs}
        if values.get("id"):
            self.ids.add(values["id"])
        if tag.lower() == "a" and values.get("name"):
            self.ids.add(values["name"])
        if tag.lower() == "title":
            self.in_title = True
        if tag.lower() == "meta":
            key = values.get("name", "").lower()
            if key and "content" in values:
                self.meta.setdefault(key, []).append(values["content"])
            if values.get("http-equiv", "").lower() == "refresh":
                self.refresh.append(values.get("content", ""))
        if tag.lower() == "link" and "canonical" in values.get("rel", "").lower().split():
            self.canonicals.append(values.get("href", ""))
        for attribute in ("href", "src", "action", "poster"):
            if values.get(attribute):
                self.references.append(values[attribute])
        if tag.lower() == "script" and values.get("type", "").lower() == "application/ld+json":
            self._jsonld_parts = []

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "title":
            self.in_title = False
        if tag.lower() == "script" and self._jsonld_parts is not None:
            self.jsonld_blocks.append("".join(self._jsonld_parts))
            self._jsonld_parts = None

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self._jsonld_parts is not None:
            self._jsonld_parts.append(data)

    @property
    def title(self) -> str:
        return " ".join("".join(self.title_parts).split())

    def first_meta(self, name: str) -> str:
        values = self.meta.get(name, [])
        return values[0].strip() if values else ""


def fail(message: str) -> None:
    ERRORS.append(message)


def public_html_paths() -> list[Path]:
    paths = set(ROOT.glob("*.html"))
    for directory in PUBLIC_SUBDIRECTORIES:
        candidate = ROOT / directory
        if candidate.exists():
            paths.update(candidate.rglob("*.html"))
    return sorted(path for path in paths if path.is_file())


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def expected_canonical(path: Path) -> str:
    rel = relative(path)
    if rel == "index.html":
        return BASE_URL + "/"
    if path.name == "index.html":
        return BASE_URL + "/" + path.parent.relative_to(ROOT).as_posix().rstrip("/") + "/"
    return BASE_URL + "/" + rel


def local_file_for_url(url: str, source_page: Path) -> Path | None:
    joined = urljoin(BASE_URL + "/" + relative(source_page), url)
    parsed = urlparse(joined)
    if parsed.scheme not in ("http", "https") or parsed.hostname not in ("teachersara.es", "www.teachersara.es"):
        return None

    url_path = unquote(parsed.path or "/")
    if url_path == "/":
        candidate = ROOT / "index.html"
    else:
        candidate = ROOT / url_path.lstrip("/")
        if url_path.endswith("/"):
            candidate = candidate / "index.html"
        elif not candidate.exists() and not candidate.suffix:
            if candidate.with_suffix(".html").exists():
                candidate = candidate.with_suffix(".html")
            elif (candidate / "index.html").exists():
                candidate = candidate / "index.html"

    try:
        candidate.resolve().relative_to(ROOT.resolve())
    except ValueError:
        return None
    return candidate


def parse_page(path: Path) -> PageParser:
    parser = PageParser()
    try:
        parser.feed(path.read_text(encoding="utf-8"))
        parser.close()
    except Exception as exc:
        fail(f"{relative(path)}: HTML parse/read error: {exc}")
    return parser


def walk_json(value: object):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk_json(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk_json(child)


def main() -> int:
    pages = public_html_paths()
    if not pages:
        fail("No public HTML pages were found.")

    parsed = {path: parse_page(path) for path in pages}
    sitemap_path = ROOT / "sitemap.xml"
    robots_path = ROOT / "robots.txt"
    css_path = ROOT / "style.css"
    js_path = ROOT / "script.js"

    for required in (sitemap_path, robots_path, css_path, js_path):
        if not required.is_file():
            fail(f"Required public file is missing: {required.name}")

    indexable: set[Path] = set()
    for path, page in parsed.items():
        robots = page.first_meta("robots").lower()
        if "noindex" in robots:
            continue
        indexable.add(path)
        rel = relative(path)
        if not page.title:
            fail(f"{rel}: missing or empty <title>.")
        if not page.first_meta("description"):
            fail(f"{rel}: missing meta description.")
        if not page.first_meta("viewport"):
            fail(f"{rel}: missing mobile viewport meta.")
        if len(page.canonicals) != 1:
            fail(f"{rel}: expected exactly one canonical link; found {len(page.canonicals)}.")
        elif page.canonicals[0].rstrip("/") != expected_canonical(path).rstrip("/"):
            fail(f"{rel}: canonical is {page.canonicals[0]!r}, expected {expected_canonical(path)!r}.")

        for block_number, block in enumerate(page.jsonld_blocks, start=1):
            try:
                payload = json.loads(block)
            except json.JSONDecodeError as exc:
                fail(f"{rel}: JSON-LD block {block_number} is invalid JSON: {exc}.")
                continue
            for node in walk_json(payload):
                channels = node.get("availableChannel")
                if isinstance(channels, list):
                    serialized_channels = [
                        json.dumps(channel, sort_keys=True, separators=(",", ":"))
                        for channel in channels
                    ]
                    if len(serialized_channels) != len(set(serialized_channels)):
                        fail(f"{rel}: availableChannel contains duplicate channel objects.")
                if node.get("@type") == "ServiceChannel" and isinstance(node.get("providesService"), str):
                    fail(
                        f"{rel}: ServiceChannel.providesService must be a Service object/reference, "
                        "not a text value."
                    )

    sitemap_urls: set[str] = set()
    sitemap_pages: set[Path] = set()
    incoming: dict[Path, set[Path]] = {}
    if sitemap_path.is_file():
        try:
            root = ET.parse(sitemap_path).getroot()
            for node in root.findall("sm:url", SITEMAP_NS):
                loc_node = node.find("sm:loc", SITEMAP_NS)
                loc = (loc_node.text or "").strip() if loc_node is not None else ""
                if not loc:
                    fail("sitemap.xml: encountered a URL entry without <loc>.")
                    continue
                if loc in sitemap_urls:
                    fail(f"sitemap.xml: duplicate URL {loc}.")
                sitemap_urls.add(loc)

                parsed_url = urlparse(loc)
                if parsed_url.scheme != "https" or parsed_url.hostname != "teachersara.es":
                    fail(f"sitemap.xml: URL must use the canonical HTTPS host: {loc}.")
                    continue

                target = local_file_for_url(loc, ROOT / "index.html")
                if target is None or not target.is_file():
                    fail(f"sitemap.xml: URL does not map to a published file: {loc}.")
                    continue
                sitemap_pages.add(target)
                page = parsed.get(target)
                if page is None:
                    fail(f"sitemap.xml: URL is not part of the public HTML set: {loc}.")
                    continue
                if "noindex" in page.first_meta("robots").lower():
                    fail(f"sitemap.xml: noindex page must not be listed: {loc}.")
                if len(page.canonicals) != 1 or page.canonicals[0].rstrip("/") != loc.rstrip("/"):
                    fail(f"sitemap.xml: URL and page canonical do not match: {loc}.")
                lastmod_node = node.find("sm:lastmod", SITEMAP_NS)
                if lastmod_node is not None and (lastmod_node.text or "").strip():
                    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", lastmod_node.text.strip()):
                        fail(f"sitemap.xml: invalid lastmod date for {loc}: {lastmod_node.text!r}.")
        except ET.ParseError as exc:
            fail(f"sitemap.xml: XML parse error: {exc}.")

    for path in indexable:
        if path not in sitemap_pages:
            fail(f"{relative(path)}: indexable page is missing from sitemap.xml.")

    for source, page in parsed.items():
        for reference in page.references:
            target = local_file_for_url(reference, source)
            if target is None:
                continue
            if not target.is_file():
                fail(f"{relative(source)}: local link/resource does not exist: {reference!r}.")
                continue
            fragment = unquote(urlparse(urljoin(BASE_URL + "/" + relative(source), reference)).fragment)
            if fragment:
                target_page = parsed.get(target)
                if target_page is None:
                    target_page = parse_page(target) if target.suffix.lower() == ".html" else None
                if target_page is not None and fragment not in target_page.ids:
                    fail(f"{relative(source)}: fragment #{fragment} does not exist in {relative(target)}.")

            if target in sitemap_pages and target != source:
                incoming.setdefault(target, set()).add(source)

    for target in sitemap_pages:
        if target != ROOT / "index.html" and not incoming.get(target):
            fail(f"{relative(target)}: sitemap page has no internal incoming link.")

    for rel, destination in REDIRECTS.items():
        path = ROOT / rel
        page = parsed.get(path)
        if page is None:
            fail(f"Missing legacy redirect page: {rel}.")
            continue
        if "noindex" not in page.first_meta("robots").lower():
            fail(f"{rel}: legacy redirect must remain noindex.")
        if len(page.canonicals) != 1 or page.canonicals[0] != destination:
            fail(f"{rel}: canonical must point to {destination}.")
        resolved_refresh_targets: list[str] = []
        for refresh in page.refresh:
            match = re.search(r"(?:^|;)\s*url\s*=\s*(.+)$", refresh, re.IGNORECASE)
            if match:
                target = match.group(1).strip().strip("'").strip('"')
                resolved_refresh_targets.append(urljoin(BASE_URL + "/" + rel, target))
        if destination not in resolved_refresh_targets:
            fail(f"{rel}: missing immediate meta-refresh to {destination}.")

    if robots_path.is_file():
        robots = robots_path.read_text(encoding="utf-8")
        if "Sitemap: https://teachersara.es/sitemap.xml" not in robots:
            fail("robots.txt: missing canonical sitemap declaration.")
        # Only the wildcard group controls the default crawl policy. Other named
        # agents may intentionally be disallowed without blocking search engines.
        wildcard_rules: list[tuple[str, str]] = []
        active_agents: list[str] = []
        for raw_line in robots.splitlines():
            line = raw_line.split("#", 1)[0].strip()
            if not line:
                continue
            if line.lower().startswith("user-agent:"):
                agent = line.split(":", 1)[1].strip().lower()
                if wildcard_rules and agent not in active_agents:
                    break
                active_agents.append(agent)
            elif ":" in line:
                directive, value = line.split(":", 1)
                if active_agents and directive.strip().lower() in ("allow", "disallow"):
                    wildcard_rules.append((directive.strip().lower(), value.strip()))
        if "*" in active_agents and any(
            directive == "disallow" and value == "/" for directive, value in wildcard_rules
        ):
            fail("robots.txt: the wildcard crawler group disallows the entire site.")

    if css_path.is_file():
        css = css_path.read_text(encoding="utf-8").replace(" ", "")
        for marker in ("@media(max-width:900px)", "@media(max-width:560px)",
                       ".topbarnav.open", "body.cookie-consent-open.wa-float"):
            if marker not in css:
                fail(f"style.css: missing expected responsive/usability rule: {marker}.")
    if js_path.is_file():
        js = js_path.read_text(encoding="utf-8")
        for marker in ("aria-expanded", "cookie-consent-open"):
            if marker not in js:
                fail(f"script.js: missing expected accessible/mobile interaction: {marker}.")

    if ERRORS:
        print(f"Teacher Sara site integrity: {len(ERRORS)} issue(s)")
        for item in ERRORS:
            print(f"::error::{item}")
        return 1

    print(
        "Teacher Sara site integrity passed: "
        f"{len(pages)} HTML pages, {len(sitemap_pages)} sitemap URLs, "
        f"{sum(len(p.references) for p in parsed.values())} references inspected."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
