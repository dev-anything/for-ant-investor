"""batch/rules.py 배당 필터(20·21번) 단위 테스트 (표준 라이브러리 unittest).

실행: 프로젝트 루트에서 `python3 -m unittest`
"""

from __future__ import annotations

import unittest

from batch import rules

YEARS = [2023, 2024, 2025]


def _paid(dps: int) -> dict:
    return {"dps_status": "paid", "dps": dps}


def _filters(dividends: dict[int, dict]) -> dict[int, bool | None]:
    _, _, out = rules.judge(YEARS, {y: {} for y in YEARS}, False, dividends)
    return out


class FilterIdsTest(unittest.TestCase):
    def test_19_removed_21_added(self) -> None:
        self.assertNotIn(19, rules.FILTER_IDS)
        self.assertIn(21, rules.FILTER_IDS)
        self.assertEqual(len(rules.FILTER_IDS), 20)
        self.assertNotIn(19, _filters({}))


class DividendRisingTest(unittest.TestCase):
    def test_rising_every_year(self) -> None:
        out = _filters({2023: _paid(100), 2024: _paid(150), 2025: _paid(200)})
        self.assertTrue(out[20])
        self.assertTrue(out[21])

    def test_same_amount_is_not_rising(self) -> None:
        out = _filters({2023: _paid(100), 2024: _paid(100), 2025: _paid(200)})
        self.assertTrue(out[20])
        self.assertFalse(out[21])

    def test_no_dividend_year_is_false(self) -> None:
        none = {"dps_status": "none", "dps": None}
        out = _filters({2023: none, 2024: _paid(150), 2025: _paid(200)})
        self.assertFalse(out[20])
        self.assertFalse(out[21])

    def test_missing_or_check_is_none(self) -> None:
        check = {"dps_status": "check", "dps": None}
        self.assertIsNone(_filters({2023: _paid(100), 2024: _paid(150)})[21])
        self.assertIsNone(_filters({2023: check, 2024: _paid(150), 2025: _paid(200)})[21])


if __name__ == "__main__":
    unittest.main()
