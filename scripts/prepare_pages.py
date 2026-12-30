#!/usr/bin/env python3
"""Stage only the public Teacher Sara website files for GitHub Pages."""

from __future__ import annotations

import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "_site"

ROOT_FILES = (
    "CNAME",
    "robots.txt",
    "sitemap.xml",
    "llms.txt",
    "site.webmanifest",
    "style.css",
    "script.js",
)
PUBLIC_DIRECTORIES = {
    "assets": None,
    "guia": {".html"},
    "ai": {".html", ".js", ".css", ".json", ".webp", ".png", ".jpg", ".jpeg", ".svg", ".woff", ".woff2"},
    "contacto": {".html"},
    "información-para-familias": {".html"},
    "pagina-principal": {".html"},
    "reserva-tu-plaza": {".html"},
}


def copy_filtered(source: Path, destination: Path, allowed_suffixes: set[str] | None) -> None:
    for item in source.rglob("*"):
        if not item.is_file() or any(part.startswith(".") for part in item.relative_to(source).parts):
            continue
        if allowed_suffixes is not None and item.suffix.lower() not in allowed_suffixes:
            continue
        target = destination / item.relative_to(source)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(item, target)


def main() -> None:
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir(parents=True)

    for page in ROOT.glob("*.html"):
        shutil.copy2(page, OUTPUT / page.name)

    for filename in ROOT_FILES:
        source = ROOT / filename
        if source.is_file():
            shutil.copy2(source, OUTPUT / filename)

    for directory, suffixes in PUBLIC_DIRECTORIES.items():
        source = ROOT / directory
        if source.is_dir():
            copy_filtered(source, OUTPUT / directory, suffixes)

    forbidden = ("ai-platform", "platform", "supabase", "scripts", "social")
    leaked = [name for name in forbidden if (OUTPUT / name).exists()]
    if leaked:
        raise SystemExit("Unexpected source directory in Pages artifact: " + ", ".join(leaked))

    required = ("index.html", "404.html", "CNAME", "robots.txt", "sitemap.xml", "style.css", "script.js")
    missing = [name for name in required if not (OUTPUT / name).is_file()]
    if missing:
        raise SystemExit("Required public site file missing from Pages artifact: " + ", ".join(missing))

    (OUTPUT / ".nojekyll").write_text("", encoding="utf-8")
    print(f"Prepared {sum(1 for path in OUTPUT.rglob('*') if path.is_file())} public files in {OUTPUT}.")


if __name__ == "__main__":
    main()
