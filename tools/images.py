"""Genera los favicons, el isotipo de la barra y las imágenes Open Graph.

Uso (desde la raíz del repositorio, requiere Pillow):

    python tools/images.py

Las fuentes TTF (Outfit e Inter, licencia OFL) se descargan la primera vez a
tools/.cache/, que no se versiona. Para cambiar el texto de una imagen Open
Graph, edita la lista OG de abajo y vuelve a ejecutar el script.
"""
from __future__ import annotations

import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
CACHE = Path(__file__).resolve().parent / ".cache"

FONTS = {
    "Outfit.ttf": "https://github.com/google/fonts/raw/main/ofl/outfit/Outfit%5Bwght%5D.ttf",
    "Inter.ttf": "https://github.com/google/fonts/raw/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf",
}

DARK = (11, 16, 32)          # --dark-bg
INK = (241, 245, 249)        # --dark-ink
INK_2 = (182, 194, 209)      # --dark-ink-2
ACCENT = (34, 211, 238)      # acento sobre fondo oscuro
LINE = (40, 52, 80)

# (fichero de salida, línea superior, titular, resultado)
OG = [
    ("og-home.png", "Automatización de procesos e IA para pymes",
     "Automatizo las tareas repetitivas de tu equipo", "Con las herramientas que ya usas. Sin licencias nuevas."),
    ("og-licitaciones-subscriber.png", "Caso real · Licitaciones públicas",
     "Licitaciones públicas al día, en un Excel sin duplicados", "270–550 h al año liberadas"),
    ("og-offer-subscriber.png", "Caso real · Selección",
     "Todas las ofertas de empleo en un Excel limpio cada mañana", "170–355 h al año liberadas"),
    ("og-licitaciones-agents.png", "Caso real · Licitaciones públicas con IA",
     "Los requisitos de un pliego, con su cita y su página", "185–215 h al año liberadas"),
    ("og-email-auto.png", "Caso real · Recursos Humanos",
     "Comunicaciones de RRHH personalizadas y sin duplicados", "25 h al año liberadas"),
    ("og-cv-auto.png", "Caso real · Recursos Humanos",
     "De un CV en PDF a un Word corporativo en segundos", "75–100 h al año liberadas"),
    ("og-consumo-energetico.png", "Caso real · Energía",
     "El consumo de la planta, en gráficas y sin perder ni un día", "70–105 h al año liberadas"),
    ("og-annotations-app.png", "Caso real · Visión por computador",
     "Datos limpios para entrenar modelos de visión", "3.000 imágenes por dataset, sin duplicados"),
]


def font(name: str, size: int, weight: int) -> ImageFont.FreeTypeFont:
    CACHE.mkdir(exist_ok=True)
    path = CACHE / name
    if not path.exists():
        with urllib.request.urlopen(FONTS[name], timeout=30) as resp:
            path.write_bytes(resp.read())
    f = ImageFont.truetype(str(path), size)
    try:
        axes = f.get_variation_axes()
        f.set_variation_by_axes([weight if a.get("name", b"") in (b"Weight", "Weight") else a["default"] for a in axes])
    except (OSError, AttributeError):
        pass
    return f


def isotipo() -> Image.Image:
    src = Image.open(IMG / "logo_small.png").convert("RGBA")
    src = src.crop(src.getbbox())
    side = max(src.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(src, ((side - src.width) // 2, (side - src.height) // 2), src)
    return square


def icons() -> None:
    iso = isotipo()
    iso.resize((96, 96), Image.LANCZOS).save(IMG / "isotipo.png", optimize=True)
    iso.resize((32, 32), Image.LANCZOS).save(IMG / "favicon-32.png", optimize=True)
    iso.resize((48, 48), Image.LANCZOS).save(ROOT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    touch = Image.new("RGBA", (180, 180), DARK + (255,))
    inner = iso.resize((136, 136), Image.LANCZOS)
    touch.paste(inner, (22, 22), inner)
    touch.convert("RGB").save(IMG / "apple-touch-icon.png", optimize=True)


def wrap(draw: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in text.split():
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=f) <= width:
            current = trial
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def og_images() -> None:
    out = IMG / "og"
    out.mkdir(exist_ok=True)
    iso = isotipo().resize((64, 64), Image.LANCZOS)
    brand = font("Outfit.ttf", 30, 700)
    small = font("Inter.ttf", 26, 500)
    title_f = font("Outfit.ttf", 64, 700)
    result_f = font("Outfit.ttf", 40, 600)
    foot_f = font("Inter.ttf", 24, 500)
    for filename, top, title, result in OG:
        im = Image.new("RGB", (1200, 630), DARK)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 1200, 8], fill=ACCENT)
        im.paste(iso, (72, 64), iso)
        d.text((152, 78), "Ethic AI", font=brand, fill=INK)
        d.text((72, 172), top.upper(), font=small, fill=ACCENT)
        y = 222
        for line in wrap(d, title, title_f, 1040)[:3]:
            d.text((72, y), line, font=title_f, fill=INK)
            y += 78
        d.text((72, y + 18), result, font=result_f, fill=ACCENT)
        d.line([72, 540, 1128, 540], fill=LINE, width=2)
        d.text((72, 562), "Iván Herrero · Applied AI Engineer", font=foot_f, fill=INK_2)
        cta = "Diagnóstico gratuito de 15 min"
        d.text((1128 - d.textlength(cta, font=foot_f), 562), cta, font=foot_f, fill=INK_2)
        im.save(out / filename, optimize=True)
        print(f"og/{filename}")


if __name__ == "__main__":
    icons()
    og_images()
