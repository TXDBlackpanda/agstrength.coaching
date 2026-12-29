"""Erzeugt kleinere WebP-Fassungen der Fotos in img/ für Handy und Tablet.

Aufruf: python3 werkzeuge/bilder.py   (benötigt Pillow)
Die größte Fassung bleibt img/<name>.webp. Neues Foto: Original und <name>.webp
in img/ ablegen, unten eintragen, Skript starten, srcset im HTML ergänzen.
"""
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "img"

# Quelle -> Breiten in Pixeln
BILDER = {
    "hero-aaron.jpg": (640, 960, 1280),
    "aaron-kettlebell-stand.jpg": (640, 960),
    "aaron-unterwegs.jpg": (640, 960),
    "aaron-rueckenpose.jpg": (640,),
    "training-kettlebell.jpg": (640, 960, 1280),
    "training-medizinball.jpg": (640, 960),
    "ernaehrung-bowl.webp": (640, 800),
}

for quelle, breiten in BILDER.items():
    original = Image.open(IMG / quelle).convert("RGB")
    b, h = original.size
    for w in breiten:
        ziel = IMG / f"{Path(quelle).stem}-{w}.webp"
        original.resize((w, round(h * w / b)), Image.LANCZOS).save(ziel, "WEBP", quality=78, method=6)
        print(ziel.name, ziel.stat().st_size // 1024, "KB")
