"""Inspect a MILLI v1.0 configuration or legacy base ID using only the public CSV files."""

import argparse
import csv
import json
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent / "docs" / "data"


def read_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as fp:
        return list(csv.DictReader(fp))


def index_cases(path):
    records = read_rows(path)
    index = {r["key"]: r for r in records}
    if len(index) != len(records):
        raise ValueError("Duplicate case keys in the catalog")
    return index


def describe_case(index, key):
    item = index[key]
    comparisons = ([item["paired"]] if item["paired"] else
                   [r["key"] for r in index.values() if r["paired"] == key])
    links = [index[k] for k in comparisons]
    if any(a[field] != item[field] for a in links for field in ("task", "arm", "seed")):
        raise ValueError("Invalid paired comparison")
    return {"case": item, "comparisons": links}


def lookup(key, original=False, data=DATA):
    registry = index_cases(data / "registry.csv")
    base = index_cases(data / "cases.csv")
    full_key = "base/" + key if key in base else key
    if full_key not in registry:
        raise KeyError(key)
    row = registry[full_key]
    legacy = row["base_case"]
    if original and not legacy:
        raise ValueError("--original requires a base case")
    revisions = {}
    if legacy:
        for change in read_rows(data / "m3-instructions.csv"):
            revisions.setdefault(change["key"], {})[change["language"]] = change["instruction"]
    if key in base or original:
        # Existing clients can keep using unprefixed case IDs and comparison IDs.
        result = describe_case(base, legacy)
        if not original:
            for item in [result["case"], *result["comparisons"]]:
                revised = revisions.get("base/" + item["key"])
                if revised:
                    item["instruction"] = revised["zh"]
    else:
        result = describe_case(registry, full_key)
    result["registry"] = row
    if legacy:
        result["instruction_revision"] = (
            "instruction-1" if not original and full_key in revisions else "original"
        )
        if not original and full_key in revisions:
            result["instructions"] = revisions[full_key]
        else:
            result["instructions"] = {"zh": base[legacy]["instruction"]}
    if row["split"] == "matched":
        # Other embodiments of this layout aren't paired test/stress trials.
        result["same_layout"] = [
            r["key"] for r in registry.values() if r["key"] != full_key
            and all(r[x] == row[x] for x in ("track", "task", "profile", "seed", "split", "variant"))
        ]
    if row["exclusion"]:
        result["excluded"] = {
            "view": "Insufficient visibility in the required camera view.",
            "ik": "No feasible inverse kinematics solution was found.",
        }[row["exclusion"]]
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("key", help="e.g. 05-ac-s10, base/05-ac-s10 or usb_c/common/00/piper")
    parser.add_argument("--original", action="store_true", help="read the original base wording")
    args = parser.parse_args()
    try:
        result = lookup(args.key, args.original)
    except KeyError as exc:
        parser.error("Unknown case ID " + str(exc) + ". See docs/data/registry.csv")
    except ValueError as exc:
        parser.error(str(exc))
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
