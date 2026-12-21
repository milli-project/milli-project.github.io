"""Check the published scoring formulas against an installed MILLI source tree."""

import json
import sys
import unittest
from pathlib import Path
from statistics import mean

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 -B tests/score.py ../MILLI")
sys.path.insert(0, str(Path(sys.argv.pop()).resolve()))

from milli_eval import points, protocol_v2
from milli_eval.v2_rules import BLOCKED, FAIL, FUNCTION, INVALID, PASS, PUBLIC, UNKNOWN, conjunction


def episode(task, **outcomes):
    """Score synthetic observations against the public contract. Unspecified checks pass."""
    checks = {
        key: dict(group=rule.group, status=PASS, actual={})
        for key, rule in protocol_v2.public_rules(task).items()
    }
    for key, (status, actual) in outcomes.items():
        checks[key].update(status=status, actual=actual)
    groups = {
        group: conjunction(c["status"] for c in checks.values() if c["group"] == group)
        for group in PUBLIC
    }
    result = protocol_v2.public_result(task, dict(
        checks={k: c["status"] for k, c in checks.items()}, groups=groups,
        functional=conjunction(groups[g] for g in FUNCTION),
    ))
    result.update(
        task=task, checks=checks, budget="full-budget", score_status="scored",
        dimensions={axis: groups[axis] for axis in points.AXES},
        gates={"safety": groups["safety"]},
    )
    points.assess(result)
    return result


class ScoreFormulas(unittest.TestCase):
    def test_catalog_and_score_axes(self):
        src = Path(__file__).resolve().parents[1] / "docs/data/unified.js"
        payload = src.read_text(encoding="utf-8").partition("window.MILLI_UNIFIED")[2]
        catalog = json.loads(payload.split("=", 1)[1].strip().removesuffix(";"))
        self.assertEqual(catalog["version"], protocol_v2.VERSION)
        self.assertEqual(catalog["rules_sha256"], protocol_v2.digest())
        self.assertEqual(catalog["points"], {
            "version": points.VERSION, "max_partial": points.MAX_PARTIAL,
        })
        self.assertEqual((protocol_v2.VERSION, points.VERSION, points.MAX_PARTIAL),
                         ("milli-63-v4", "milli.points/3", 0.95))
        contract = protocol_v2.catalog()
        scored = [t for t in catalog["tasks"] if t["domain"] != "scientific"]
        self.assertEqual(len(scored), catalog["scorecard_tasks"])
        self.assertCountEqual([t["task"] for t in scored], list(contract))
        for task in scored:
            name = task["task"]
            with self.subTest(task=name):
                self.assertEqual(task["rules"], contract[name]["rules"])
                perfect = episode(name)
                self.assertEqual(perfect["episode_score"], 100)
                self.assertEqual({k for k, v in perfect["dimension_scores"].items() if v is not None},
                                 set(task["criteria"]))

    def test_pull_affects_locking_and_functional_success(self):
        cable = episode("rj45", pull=(FAIL, {}))
        self.assertEqual(cable["functional"], FAIL)
        self.assertEqual(cable["checks"]["pull"]["score_axis"], "locking")
        self.assertEqual(cable["dimension_scores"]["insertion"], 100)
        self.assertAlmostEqual(cable["dimension_scores"]["locking"], 200 / 3)
        self.assertAlmostEqual(cable["episode_score"], mean([100, 200 / 3]))
        paired = points._aggregate([cable, episode("rj45")])["by_task"]["rj45"]
        self.assertAlmostEqual(paired["dimension_scores"]["locking"], mean([200 / 3, 100]))
        self.assertAlmostEqual(paired["task_score"], mean([cable["episode_score"], 100]))
        self.assertEqual(paired["functional_rate"], 0.5)

    def test_partial_credit_and_cap(self):
        for seconds, credit in [(0.15, 50), (0.299, 95)]:
            door = episode("cabinet", open_hold_s=(FAIL, {"open_hold_s": seconds}))
            self.assertEqual(door["functional"], FAIL)
            self.assertAlmostEqual(door["checks"]["open_hold_s"]["points"], credit)
            loosening = mean([100, 100, credit])
            self.assertAlmostEqual(door["dimension_scores"]["loosening"], loosening)
            self.assertAlmostEqual(door["episode_score"], mean([100, loosening]))

    def test_passive_checks_require_progress(self):
        idle = episode("icsp", through_all=(BLOCKED, {}))
        self.assertIsNone(idle["checks"]["complete"]["points"])  # Fixture geometry
        self.assertEqual(idle["checks"]["through_all"]["points"], 0)
        for key in ("tilt", "flush", "release"):
            self.assertEqual(idle["checks"][key]["credit_basis"], "no_result")
        self.assertEqual(idle["episode_score"], 0)

    def test_task_balanced_aggregation(self):
        missed = episode("keycap", seated=(FAIL, {}), pressed=(BLOCKED, {}),
                         returned=(BLOCKED, {}), motion_safe=(FAIL, {}))
        report = points._aggregate([episode("lens") for _ in range(3)] + [missed])
        self.assertEqual(report["by_task"]["keycap"]["task_score"], 0)
        self.assertEqual(report["dimension_scores"]["mounting"], 50)
        # Mounting, insertion, locking and inspection. Loosening is absent.
        self.assertEqual(report["milli_score"], mean([50, 100, 100, 0]))
        self.assertEqual(report["functional_rate"], 0.5)
        self.assertEqual(report["safety_rate"], 0.5)

    def test_safety_is_independent(self):
        for state, rate in [(FAIL, 0), (UNKNOWN, None)]:
            item = episode("keycap", motion_safe=(state, {}))
            self.assertIsNone(item["checks"]["motion_safe"]["points"])
            report = points._aggregate([item])
            self.assertEqual(report["milli_score"], 100)
            self.assertEqual(report["functional_rate"], 1)
            self.assertEqual(report["safety_rate"], rate)
            self.assertTrue(report["comparable"])

    def test_incomplete_functional_evidence(self):
        for state in (UNKNOWN, INVALID):
            item = episode("lens", lateral_mm=(state, {}))
            self.assertIsNone(item["episode_score"])
            report = points._aggregate([episode("lens"), item])
            self.assertEqual(report["planned"], 2)
            self.assertIsNone(report["milli_score"])
            self.assertIsNone(report["functional_rate"])
            self.assertFalse(report["comparable"])


if __name__ == "__main__":
    unittest.main()
