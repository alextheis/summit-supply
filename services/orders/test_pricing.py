from datetime import date

from .pricing import delivery, fee


def test_threshold():
    assert fee(9999, "standard") == 700
    assert fee(10000, "standard") == 0
    assert fee(10001, "express") == 1500


def test_weekend():
    for day in [11, 12, 13]:
        assert delivery(date(2026, 12, day), "standard") == "2026-12-18"
        assert delivery(date(2026, 12, day), "express") == "2026-12-15"
    assert delivery(date(2026, 12, 23), "express") == "2026-12-25"
