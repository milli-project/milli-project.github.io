"""Regenerate the public task catalog from a clean MILLI benchmark checkout.

    python3 tools/export_catalog.py ../MILLI
    python3 tools/export_catalog.py ../MILLI --check

Use the revision recorded in docs/data/unified.js to reproduce a snapshot.
The site reads the generated files directly, without Python or a build step.
"""

import argparse
import csv
import io
import json
from pathlib import Path
import subprocess
import sys


DOCS = Path(__file__).resolve().parents[1] / "docs"
ROBOT_NAMES = {
    "ac": "AC-One", "piper": "PiPER", "l5": "L5", "panda": "Panda",
    "dual_piper": "Dual PiPER", "tianji": "Tianji", "ur5e": "UR5e",
    "aloha2": "ALOHA 2", "widowx": "WidowX 250S", "dual_ur5e": "Dual UR5e",
    "kinova_gen3": "Kinova Gen3", "yumi": "ABB YuMi", "dual_panda": "Dual Panda",
}


def read_literal(path, prefix):
    """Read an embedded JSON value without executing the surrounding JavaScript."""
    content = (DOCS / path).read_text(encoding="utf-8")
    _, marker, body = content.partition(prefix)
    if not marker:
        raise ValueError(f"Missing {prefix} in {path}")
    return json.JSONDecoder().raw_decode(body.lstrip())[0]


def attach_routes(source, tasks):
    # Only use the snapshot for versioned IDs. Its capability flags predate v2.
    with (source / "runner/data/dimensions.csv").open(encoding="utf-8-sig", newline="") as f:
        ids = {int(row["task_number"]): row["task_id"] for row in csv.DictReader(f)}

    stations = read_literal("catalog.js", "window.MILLI_CATALOG=")
    routes = {}
    for number, station in enumerate(stations[1:], 1):
        for sub, (key, *_) in enumerate(station[4]):
            if key in routes:
                raise ValueError(f"Duplicate industrial ID {key}")
            routes[key] = (number, sub)

    replays = read_literal("data/replays.js", "window.MILLI_REPLAYS =")
    scenes = read_literal("everyday/library/catalog.js", "scenes:")
    for row in tasks:
        key = row["task"]
        if row["domain"] == "industrial":
            site_id = ids.pop(row["native_id"])
            station, sub = routes.pop(site_id)
            row.update(siteId=site_id, station=station, sub=sub)
            runs = replays.pop(key)
        elif row["domain"] == "everyday":
            runs = scenes.pop(key)["runs"]
            row.update(siteId=key)
        else:
            raise ValueError(f"Unknown domain for {key}")

        # The benchmark can support more robots than the recorded examples.
        if "ac" not in runs or not set(runs) <= set(row["robots"]):
            raise ValueError(f"Missing or unsupported replay robots for {key}")
        row["replay_robots"] = ["ac", *(r for r in row["robots"] if r != "ac" and r in runs)]
    if ids or routes or replays or scenes:
        raise ValueError(f"Unmapped entries: {list(ids)}, {list(routes)}, {list(replays)}, {list(scenes)}")


def export(source):
    def git(*args):
        return subprocess.check_output(["git", "-C", source, *args], text=True).strip()

    if git("status", "--porcelain", "--untracked-files=no"):
        raise ValueError("Tracked files in the benchmark checkout have local changes")
    revision = git("rev-parse", "HEAD")
    sys.path.insert(0, str(source))
    from engine.milli_robots import available
    from milli_eval.points import MAX_PARTIAL, VERSION
    from milli_eval.protocol_v2 import listing
    from milli_eval.v2_rules import PUBLIC

    data = listing()
    tasks = [dict(row) for row in data.pop("entries")]
    if len({row["task"] for row in tasks}) != len(tasks) or len(tasks) != data.pop("tasks"):
        raise ValueError("Inconsistent task count or duplicate task slug")
    robot_names = {key: ROBOT_NAMES[key] for key in available()}
    if sum(len(set(row["robots"])) for row in tasks) != data["robot_tasks"]:
        raise ValueError("Inconsistent number of robot and task combinations")
    attach_routes(source, tasks)

    columns = ("task", "native_id", "domain", "zh", "en")
    axes = data["by_dimension"]
    table = io.StringIO(newline="")
    writer = csv.writer(table, lineterminator="\n")
    writer.writerow([*columns, "robots", "replay_robots", *axes])
    for row in tasks:
        if not row["criteria"] or not row["criteria"].keys() <= axes.keys():
            raise ValueError(f"Invalid capabilities for {row['task']}")
        if not set(row["robots"]) <= robot_names.keys():
            raise ValueError(f"Unknown robot for {row['task']}")
        rules = row["rules"]
        keys = {r["key"] for r in rules}
        if {r["score_axis"] for r in rules if r["score_axis"]} != set(row["criteria"]):
            raise ValueError(f"Scored skills disagree with the catalog for {row['task']}")
        for rule in rules:
            references = set(rule["requires"]) | set(rule["credit_evidence"])
            if rule["group"] not in PUBLIC or not references <= keys:
                raise ValueError(f"Non-public check in {row['task']}: {rule['key']}")
            if rule["group"] == "safety" and rule["score_axis"] is not None:
                raise ValueError(f"Safety check earns points in {row['task']}: {rule['key']}")
        writer.writerow([*(row[k] for k in columns), " ".join(row["robots"]),
                         " ".join(row["replay_robots"]), *(int(axis in row["criteria"]) for axis in axes)])

    points = {"version": VERSION, "max_partial": MAX_PARTIAL}
    payload = {
        "revision": revision, **data, "points": points, "robot_names": robot_names,
        "replay_count": sum(len(row["replay_robots"]) for row in tasks), "tasks": tasks,
    }
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    return {
        "unified.js": f"window.MILLI_UNIFIED = {body};\n".encode("utf-8"),
        "unified.csv": table.getvalue().encode("utf-8-sig"),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("benchmark", type=Path, help="Path to the MILLI Git checkout")
    parser.add_argument("--check", action="store_true", help="Fail if the exports differ")
    args = parser.parse_args()
    for name, contents in export(args.benchmark.resolve()).items():
        path = DOCS / "data" / name
        if args.check:
            if not path.exists() or path.read_bytes() != contents:
                raise SystemExit(f"Outdated or missing {path}")
        else:
            path.write_bytes(contents)


if __name__ == "__main__":
    main()
