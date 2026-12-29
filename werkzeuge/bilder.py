"""Erzeugt die ausgelieferten Bildgrößen (WebP) aus den Originalen in img/.

Aufruf:  python3 werkzeuge/bilder.py        (benötigt Pillow)
Neues Foto: Original als JPG in img/ ablegen, unten eintragen, Skript starten.
"""
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "img"
BREITEN = (480, 800, 1200, 1600)

# Name -> (Original, Ausschnitt links/oben/rechts/unten in Pixeln oder None)
BILDER = {
    "hero-aaron": ("hero-aaron.jpg", None),
    "hero-aaron-mobil": ("hero-aaron.jpg", (230, 800, 1330, 2500)),
    "aaron-kettlebell-stand": ("aaron-kettlebell-stand.jpg", None),
    "aaron-unterwegs": ("aaron-unterwegs.jpg", None),
    "aaron-wettkampf": ("aaron-wettkampf.jpg", None),
    "training-kettlebell": ("training-kettlebell.jpg", None),
    "training-medizinball": ("training-medizinball.jpg", None),
    "ernaehrung-bowl": ("ernaehrung-bowl.webp", None),
}

for name, (quelle, ausschnitt) in BILDER.items():
    original = Image.open(IMG / quelle).convert("RGB")
    if ausschnitt:
        original = original.crop(ausschnitt)
    b, h = original.size
    breiten = [w for w in BREITEN if w < b] + ([b] if b < BREITEN[-1] else [])
    for w in sorted(set(breiten)):
        ziel = IMG / f"{name}-{w}.webp"
        original.resize((w, round(h * w / b)), Image.LANCZOS).save(ziel, "WEBP", quality=72, method=6)
    print(f"{name}: {{ breite: {b}, hoehe: {h}, groessen: {sorted(set(breiten))} }}")
