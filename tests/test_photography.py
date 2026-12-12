import json
from pathlib import Path


def test_all_catalog_photos_are_distinct_local_webp_files():
    root = Path(__file__).resolve().parents[1]
    catalog = json.loads((root / "database/catalog.json").read_text())
    photos = set()
    for product in catalog:
        assert product["image_path"] == f"/products/{product['id']}.webp"
        path = root / "frontend/public" / product["image_path"].lstrip("/")
        photo = path.read_bytes()
        assert photo[:4] == b"RIFF" and photo[8:12] == b"WEBP"
        photos.add(photo)
    assert len(photos) == len(catalog) == 20


def test_home_landscapes_are_local_webp_files():
    folder = Path(__file__).resolve().parents[1] / "frontend/public/landscapes"
    for name in ["misty-mountains", "winter", "mission-forest"]:
        photo = (folder / f"{name}.webp").read_bytes()
        assert photo[:4] == b"RIFF" and photo[8:12] == b"WEBP"
