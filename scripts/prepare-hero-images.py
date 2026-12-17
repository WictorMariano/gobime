"""Compress the five approved backgrounds without altering their artwork."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
destination = root / 'public/images/hero-studio'
destination.mkdir(parents=True, exist_ok=True)
for source in sorted((root / 'output/imagegen/hero-carousel-v1').glob('*.png')):
    with Image.open(source) as image:
        image.convert('RGB').save(destination / (source.stem + '.webp'), 'WEBP', quality=90, method=6)
        print(source.name)
