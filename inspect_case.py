"""Inspect one MILLI configuration from the published case table."""

import argparse
import csv
import json
import sys
from pathlib import Path


def index_cases(path):
    with path.open(encoding="utf-8-sig", newline="") as fp:
        records = list(csv.DictReader(fp))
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("key", help="case ID such as 05-ac-s10")
    args = parser.parse_args()
    table = Path(__file__).resolve().parent / "docs" / "data" / "cases.csv"
    index = index_cases(table)
    if args.key not in index:
        parser.error("unknown case ID, see docs/data/cases.csv")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(describe_case(index, args.key), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
