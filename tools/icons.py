"""Expande los iconos SVG en línea de las páginas del sitio.

En el HTML se escribe un marcador vacío:

    <svg class="icon" data-icon="mail"></svg>

y este script lo rellena con el contenido del icono Lucide del mismo nombre
(https://lucide.dev, licencia ISC). Es idempotente: se puede volver a ejecutar
tras añadir o cambiar iconos. Los SVG se guardan en tools/lucide/ la primera
vez que se usan, así que solo hace falta conexión para iconos nuevos.

Uso (desde la raíz del repositorio):

    python tools/icons.py
"""
from __future__ import annotations

import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = Path(__file__).resolve().parent / "lucide"
VERSION = "0.469.0"
PAGES = ["index.html", "projects/*.html", "legal/*.html"]

MARKER = re.compile(
    r'<svg(?P<attrs>[^>]*?\bdata-icon="(?P<name>[a-z0-9-]+)"[^>]*)>.*?</svg>',
    re.S,
)
INNER = re.compile(r"<svg[^>]*>(?P<body>.*)</svg>", re.S)
KEEP_ATTRS = re.compile(r'\b(class|data-icon|aria-label|role)="[^"]*"')


def icon_body(name: str) -> str:
    CACHE.mkdir(exist_ok=True)
    path = CACHE / f"{name}.svg"
    if not path.exists():
        url = f"https://cdn.jsdelivr.net/npm/lucide-static@{VERSION}/icons/{name}.svg"
        with urllib.request.urlopen(url, timeout=20) as resp:
            path.write_bytes(resp.read())
    match = INNER.search(path.read_text(encoding="utf-8"))
    if not match:
        raise ValueError(f"Icono sin contenido: {name}")
    body = re.sub(r"\s*\n\s*", "", match.group("body")).replace(" />", "/>")
    return body


def expand(html: str) -> str:
    def repl(m: re.Match[str]) -> str:
        attrs = " ".join(a.group(0) for a in KEEP_ATTRS.finditer(m.group("attrs")))
        labelled = "aria-label=" in attrs
        a11y = 'role="img"' if labelled and 'role="img"' not in attrs else ""
        if not labelled:
            a11y = 'aria-hidden="true" focusable="false"'
        extra = " ".join(x for x in (attrs, a11y) if x)
        return f'<svg {extra} viewBox="0 0 24 24">{icon_body(m.group("name"))}</svg>'

    return MARKER.sub(repl, html)


def main() -> int:
    changed = 0
    for pattern in PAGES:
        for page in sorted(ROOT.glob(pattern)):
            old = page.read_text(encoding="utf-8")
            new = expand(old)
            if new != old:
                page.write_text(new, encoding="utf-8", newline="\n")
                changed += 1
                print(f"actualizado: {page.relative_to(ROOT)}")
    print(f"{changed} página(s) actualizada(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
