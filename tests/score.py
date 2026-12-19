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
from milli_eval.v2_rules import BLOCKED, FAIL, INVALID, NA, PASS, UNKNOWN, conjunction


def episode(task, **outcomes):
    """Use the real contract with synthetic check results. Unspecified checks pass."""
    checks = {
        key: dict(group=rule.group, status=PASS, actual={})
        for key, rule in protocol_v2.rules(task).items()
    }
    for key, (status, actual) in outcomes.items():
        checks[key].update(status=status, actual=actual)
    result = dict(
        task=task, checks=checks, budget="full-budget", score_status="scored",
        strict=conjunction(c["status"] for c in checks.values()),
        unknown=[k for k, c in checks.items() if c["status"] == UNKNOWN],
        dimensions={
            axis: conjunction(c["status"] for c in checks.values() if c["group"] == axis)
            for axis in points.AXES
        },
    )
    points.assess(result)
    return result


class ScoreFormulas(unittest.TestCase):
    def test_catalog_and_weights(self):
        src = Path(__file__).resolve().parents[1] / "docs/data/unified.js"
        payload = src.read_text(encoding="utf-8").partition("window.MILLI_UNIFIED")[2]
        catalog = json.loads(payload.split("=", 1)[1].strip().removesuffix(";"))
        self.assertEqual(catalog["version"], protocol_v2.VERSION)
        self.assertEqual(catalog["points"], {
            "version": points.VERSION, "skill_weight": 0.8, "max_partial": 0.95,
        })
        self.assertEqual((points.SKILL_WEIGHT, points.MAX_PARTIAL), (0.8, 0.95))
        self.assertEqual({t["task"]: t["milestones"] for t in catalog["tasks"]}, points.MILESTONES)
        for task in points.MILESTONES:
            with self.subTest(task=task):
                self.assertEqual(episode(task)["episode_score"], 100)

    def test_check_credit_and_weights(self):
        # Three insertion checks and one locking check. Each skill has one vote.
        cable = episode("rj45", pins=(FAIL, {}))
        self.assertAlmostEqual(cable["skill_score"], mean([200 / 3, 100]))
        self.assertAlmostEqual(cable["episode_score"], 0.8 * mean([200 / 3, 100]) + 0.2 * 100)
        pull = episode("rj45", pull=(FAIL, {}))
        self.assertAlmostEqual(pull["operation_score"], 500 / 6)
        self.assertAlmostEqual(pull["episode_score"], 80 + 0.2 * (500 / 6))
        for seconds, credit in [(0.15, 50), (0.299, 95)]:
            door = episode("cabinet", open_hold_s=(FAIL, {"open_hold_s": seconds}))
            self.assertAlmostEqual(door["episode_score"], 80 + 0.2 * credit)
            self.assertEqual(door["strict"], FAIL)

    def test_no_operation_checks(self):
        # Synthetic absence of the only operation check exercises the fallback.
        door = episode("cabinet", open_deg=(FAIL, {"open_deg": 20}), open_hold_s=(NA, {}))
        self.assertIsNone(door["operation_score"])
        self.assertAlmostEqual(door["episode_score"], mean([100, 75]))
        self.assertAlmostEqual(points._aggregate([door])["milli_score"], door["episode_score"])

    def test_action_milestones(self):
        bag = episode("zip-bag", closed=(FAIL, {"closed": 8, "stations": 17}))
        for field in ("milestone_cap", "skill_score", "operation_score", "episode_score"):
            self.assertAlmostEqual(bag[field], 100 * 8 / 17)
        leaf = episode("yellow-leaf", detached=(FAIL, {}))
        self.assertEqual(leaf["milestone_cap"], 100)  # The other milestone passed.
        key = episode("keycap", lifted=(FAIL, {}), seated=(BLOCKED, {}))
        self.assertEqual(key["episode_score"], 0)
        self.assertEqual(key["checks"]["seated"]["points"], 0)

    def test_task_balanced_aggregation(self):
        report = points._aggregate([
            episode("rj45"), episode("rj45", pins=(FAIL, {})),
            episode("cabinet", open_hold_s=(FAIL, {"open_hold_s": 0.15})),
            episode("keycap", lifted=(FAIL, {})),
        ])
        # Average across episodes first, then applicable tasks, then covered skills.
        cable_insertion = 0.8 * mean([100, 200 / 3]) + 0.2 * 100
        self.assertAlmostEqual(report["by_task"]["rj45"]["task_score"], mean([cable_insertion, 100]))
        insertion = mean([cable_insertion, 90])
        self.assertAlmostEqual(report["milli_score"], mean([0, insertion, 100, 90, 0]))
        self.assertAlmostEqual(report["strict_rate"], mean([1 / 2, 0, 0]))
        self.assertTrue(report["full_five"])

    def test_incomplete_evidence_and_motion_stop(self):
        for state in (UNKNOWN, INVALID):
            item = episode("lens", motion_safe=(state, {}))
            self.assertIsNone(item["episode_score"])
            report = points._aggregate([episode("lens"), item])
            self.assertIsNone(report["milli_score"])
            self.assertIsNone(report["strict_rate"])
            self.assertFalse(report["comparable"])
        stopped = episode("lens", motion_safe=(FAIL, {}))
        self.assertIsNone(stopped["checks"]["motion_safe"]["points"])
        self.assertEqual(stopped["episode_score"], 0)
        self.assertEqual(stopped["score_reason"], "motion_stop")


if __name__ == "__main__":
    unittest.main()
