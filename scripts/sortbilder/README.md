# Bildkarten für „Gleich sortiert“

Die Bilder in `data/images/sort-*.png` sind mit diesen Skripten gezeichnet (SVG → PNG, 800×600).

```bash
python3 scripts/sortbilder/gen_all.py              # alle Bilder nach scripts/sortbilder/out/
python3 scripts/sortbilder/gen_all.py sort-fondue  # nur einzelne
cp scripts/sortbilder/out/sort-*.png data/images/
```

Braucht `rsvg-convert` (`brew install librsvg`). Hintergrund und Konturstil stehen in `gen.py`, die Motive in `gen.py` (Silvester-Essen) und `gen_all.py` (alle anderen).
