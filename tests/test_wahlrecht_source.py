import json
import tempfile
import unittest
from datetime import datetime, timezone, timedelta
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))

import verify_wahlrecht_source as V

FIX = ROOT / "tests" / "fixtures" / "wahlrecht" / "unit"

class WahlrechtValuesTests(unittest.TestCase):
    """Valori letti dalle pagine vere salvate il 28/08/2026."""
    REAL = ROOT / "tests" / "fixtures" / "wahlrecht" / "2026-08-28"

    def setUp(self):
        self.main = (self.REAL / "main.html").read_text(encoding="utf-8")
        self.other = (self.REAL / "weitere-umfragen.html").read_text(encoding="utf-8")

    def test_main_values_follow_the_institute_column(self):
        polls = {p["institute"]: p for p in V.parse_main_polls(self.main)}
        self.assertEqual(set(polls), set(V.REQUIRED_PRIMARY))
        got = [polls["Verian"][k] for k in V.POLL_PARTIES]
        self.assertEqual(got, [20, 28, 13, 16, 12, 2, 4, None])
        self.assertEqual(polls["Verian"]["sample"], "1.451")
        self.assertIsNone(polls["Forsa"]["bsw"])
        self.assertEqual(polls["INSA"]["union"], 20.5)

    def test_other_values_include_bsw_from_the_last_column(self):
        polls = V.parse_other_polls(self.other, "2025-02-24")
        first = polls[0]
        self.assertEqual((first["institute"], first["date"]), ("pollytix", "2026-08-21"))
        self.assertEqual([first[k] for k in V.POLL_PARTIES], [20, 28, 15, 13, 11, 4, 5, None])
        self.assertTrue(all(p["date"] >= "2025-02-24" for p in polls))

    def test_shifted_column_is_refused(self):
        broken = self.main.replace("<td>22,5 %</td>", "", 1)
        with self.assertRaises(V.ParserSanityError):
            V.parse_main_polls(broken)

    def test_implausible_sum_is_discarded(self):
        broken = self.main.replace("<td>22,5 %</td>", "<td>42,5 %</td>", 1)
        self.assertNotIn("Allensbach", {p["institute"] for p in V.parse_main_polls(broken)})

class WahlrechtParserTests(unittest.TestCase):
    def setUp(self):
        self.main = (FIX / "main.html").read_text(encoding="utf-8")
        self.other = (FIX / "weitere-umfragen.html").read_text(encoding="utf-8")

    def test_main_parser_extracts_all_canonical_primary_institutes(self):
        obs, profile = V.parse_main_page(self.main)
        got = {x["institute"]: x["date"] for x in obs}
        self.assertEqual(got["Allensbach"], "2026-08-21")
        self.assertEqual(got["Verian"], "2026-08-28")
        self.assertEqual(got["Forsa"], "2026-08-25")
        self.assertEqual(got["Forschungsgruppe Wahlen"], "2026-08-20")
        self.assertEqual(got["GMS"], "2026-07-20")
        self.assertEqual(got["Infratest dimap"], "2026-08-06")
        self.assertEqual(got["INSA"], "2026-08-25")
        self.assertEqual(got["YouGov"], "2026-08-18")
        self.assertEqual(got["Ipsos"], "2026-09-02")
        self.assertEqual(set(profile["primaryInstitutes"]), set(V.REQUIRED_PRIMARY))
        self.assertEqual(profile["auxiliaryInstitutes"], ["Ipsos"])

    def test_other_parser_extracts_all_dated_poll_rows(self):
        obs, profile = V.parse_other_page(self.other)
        self.assertIn({"institute": "pollytix", "date": "2026-08-21"}, obs)
        self.assertGreaterEqual(profile["pollRows"], 3)
        self.assertIn("pollytix", profile["institutes"])

    def test_eligible_window_is_anchored_to_latest_canonical_poll(self):
        main, _ = V.parse_main_page(self.main)
        other, _ = V.parse_other_page(self.other)
        as_of, eligible = V.build_eligible(main + other, window_days=14)
        self.assertEqual(as_of, "2026-09-02")
        self.assertEqual(
            [(x["institute"], x["date"]) for x in eligible],
            [
                ("Allensbach", "2026-08-21"),
                ("Verian", "2026-08-28"),
                ("Forsa", "2026-08-25"),
                ("Forschungsgruppe Wahlen", "2026-08-20"),
                ("INSA", "2026-08-25"),
                ("Ipsos", "2026-09-02"),
                ("pollytix", "2026-08-21"),
            ],
        )

    def test_sanity_check_fails_closed_on_partial_primary_parse(self):
        main, mp = V.parse_main_page(self.main)
        other, op = V.parse_other_page(self.other)
        broken = [x for x in main if x["institute"] != "Verian"]
        with self.assertRaises(V.ParserSanityError):
            V.validate_snapshot(
                broken, other, mp, op,
                now=datetime(2026, 8, 28, 20, 0, tzinfo=timezone.utc)
            )

    def test_sanity_check_rejects_incomplete_source_even_with_recent_polls(self):
        main, mp = V.parse_main_page(self.main)
        other, op = V.parse_other_page(self.other)
        tiny = [x for x in main if x["institute"] in {"INSA","Forsa"}]
        with self.assertRaises(V.ParserSanityError):
            V.validate_snapshot(
                tiny, [], mp, op,
                now=datetime(2026, 8, 28, 20, 0, tzinfo=timezone.utc)
            )

    def test_complete_source_remains_valid_when_old_poll_leaves_window(self):
        dates = {
            "Allensbach": "2026-09-24", "Verian": "2026-09-25",
            "Forsa": "2026-10-13", "Forschungsgruppe Wahlen": "2026-10-08",
            "GMS": "2026-09-14", "Infratest dimap": "2026-10-01",
            "INSA": "2026-10-13", "YouGov": "2026-09-15", "Ipsos": "2026-10-08",
        }
        for insa_date, expected_count in [("2026-10-13", 5), ("2026-10-17", 4)]:
            with self.subTest(insa_date=insa_date):
                dates["INSA"] = insa_date
                main, mp = V.parse_main_page(self.main)
                main = [dict(row, date=dates[row["institute"]]) for row in main]
                other, op = V.parse_other_page(self.other)
                snap = V.validate_snapshot(
                    main, other, mp, op,
                    now=datetime(2026, 10, 17, 10, 36, tzinfo=timezone.utc),
                )
                self.assertEqual(snap["asOfDate"], insa_date)
                self.assertEqual(len(snap["eligible"]), expected_count)
                self.assertEqual(
                    "Infratest dimap" in {row["institute"] for row in snap["eligible"]},
                    expected_count == 5,
                )
                manifest = V.build_manifest(snap)
                self.assertEqual(manifest["status"], "verified")
                self.assertEqual(manifest["eligible"], snap["eligible"])

    def test_complete_source_with_only_one_recent_institute_is_not_parser_failure(self):
        main, mp = V.parse_main_page(self.main)
        other, op = V.parse_other_page(self.other)
        main = [dict(row, date="2026-10-17" if row["institute"] == "INSA" else "2026-09-24")
                for row in main]
        snap = V.validate_snapshot(
            main, other, mp, op,
            now=datetime(2026, 10, 17, 10, 36, tzinfo=timezone.utc),
        )
        self.assertEqual(snap["eligible"], [{"institute": "INSA", "date": "2026-10-17"}])

    def test_structural_drift_fails_beyond_tolerance(self):
        main, mp = V.parse_main_page(self.main)
        other, op = V.parse_other_page(self.other)
        baseline = {"main": mp, "other": op}
        live = json.loads(json.dumps(baseline))
        live["main"]["headerColumns"] += 5
        with self.assertRaises(V.MarkupDriftError):
            V.compare_profiles(live, baseline)

    def test_manifest_is_automated_and_uses_canonical_asof(self):
        main, mp = V.parse_main_page(self.main)
        other, op = V.parse_other_page(self.other)
        snap = V.validate_snapshot(
            main, other, mp, op,
            now=datetime(2026, 9, 2, 20, 0, tzinfo=timezone.utc)
        )
        manifest = V.build_manifest(
            snap,
            verified_at=datetime(2026, 8, 28, 20, 0, tzinfo=timezone.utc),
            fixture_baseline="2026-08-28",
        )
        self.assertEqual(manifest["mode"], "automated")
        self.assertEqual(manifest["status"], "verified")
        self.assertEqual(manifest["asOfDate"], "2026-09-02")
        self.assertEqual(len(manifest["eligible"]), 7)
        self.assertEqual(manifest["parserVersion"], V.PARSER_VERSION)
        self.assertEqual(V.PARSER_VERSION, 2)

    def test_conditional_refresh_on_first_automation_change_or_24h(self):
        now = datetime(2026, 8, 29, 18, 0, tzinfo=timezone.utc)
        candidate = {
            "mode": "automated", "status": "verified",
            "verifiedAt": now.isoformat().replace("+00:00","Z"),
            "asOfDate": "2026-08-28",
            "eligible": [{"institute":"Verian","date":"2026-08-28"}],
            "parserVersion": 1,
        }
        manual = dict(candidate, mode="manual", verifiedAt="2026-08-29T17:00:00Z")
        self.assertTrue(V.should_refresh_manifest(manual, candidate, now, 24))

        same_recent = dict(candidate, verifiedAt=(now-timedelta(hours=6)).isoformat().replace("+00:00","Z"))
        self.assertFalse(V.should_refresh_manifest(same_recent, candidate, now, 24))

        same_old = dict(candidate, verifiedAt=(now-timedelta(hours=24, minutes=1)).isoformat().replace("+00:00","Z"))
        self.assertTrue(V.should_refresh_manifest(same_old, candidate, now, 24))

        changed = json.loads(json.dumps(same_recent))
        changed["eligible"].append({"institute":"pollytix","date":"2026-08-21"})
        self.assertTrue(V.should_refresh_manifest(same_recent, changed, now, 24))

    def test_http_429_and_503_are_source_unavailable_not_parser_failures(self):
        self.assertEqual(V.classify_http_failure(429), "source-unavailable")
        self.assertEqual(V.classify_http_failure(503), "source-unavailable")
        self.assertEqual(V.EXIT_SOURCE_UNAVAILABLE, 20)
        self.assertNotEqual(V.EXIT_SOURCE_UNAVAILABLE, V.EXIT_PARSER_FAILURE)

if __name__ == "__main__":
    unittest.main()
