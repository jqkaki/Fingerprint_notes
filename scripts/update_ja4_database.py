#!/usr/bin/env python3
"""Update the local JA4 database from FoxIO ja4plus-mapping.csv or a local CSV."""
from __future__ import annotations

import argparse
import csv
import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DB = ROOT / "data" / "ja4-database.json"
DEFAULT_URL = "https://raw.githubusercontent.com/FoxIO-LLC/ja4/main/ja4plus-mapping.csv"


def unique_join(*values: str) -> str:
    parts: list[str] = []
    for value in values:
        for part in (value or "").split(" / "):
            part = part.strip()
            if part and part not in parts:
                parts.append(part)
    return " / ".join(parts)


def parse_csv(text: str, source: str) -> list[dict]:
    rows = csv.DictReader(text.splitlines())
    now = datetime.now(timezone.utc).isoformat()
    by_ja4: dict[str, dict] = {}
    for row in rows:
        ja4 = (row.get("ja4") or row.get("JA4") or "").strip()
        if not ja4:
            continue
        item = {
            "id": f"ja4-{uuid.uuid4()}",
            "ja4": ja4,
            "application": (row.get("Application") or row.get("application") or "").strip(),
            "library": (row.get("Library") or row.get("library") or "").strip(),
            "device": (row.get("Device") or row.get("device") or "").strip(),
            "os": (row.get("OS") or row.get("os") or "").strip(),
            "label": "",
            "notes": (row.get("Notes") or row.get("Notes ") or row.get("notes") or "").strip(),
            "source": source,
            "imported_at": now,
        }
        item["label"] = unique_join(item["application"], item["library"], item["device"], item["os"]) or "Unlabeled JA4"
        key = ja4.lower()
        if key not in by_ja4:
            by_ja4[key] = item
            continue
        old = by_ja4[key]
        for field in ("application", "library", "device", "os", "notes"):
            old[field] = unique_join(old[field], item[field])
        old["label"] = unique_join(old["application"], old["library"], old["device"], old["os"]) or "Unlabeled JA4"
    return sorted(by_ja4.values(), key=lambda item: item["ja4"])


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the local JA4 database from FoxIO ja4plus-mapping.csv.")
    parser.add_argument("--input", help="Local ja4plus-mapping.csv file. If omitted, downloads from FoxIO GitHub.")
    parser.add_argument("--url", default=DEFAULT_URL, help="FoxIO raw CSV URL.")
    parser.add_argument("--db", default=str(DEFAULT_DB), help="Output database path.")
    parser.add_argument("--source", default="FoxIO ja4plus-mapping.csv", help="Source label stored in the database.")
    args = parser.parse_args()

    if args.input:
        text = Path(args.input).read_text()
        source_url = str(Path(args.input).resolve())
    else:
        with urlopen(args.url, timeout=30) as response:
            text = response.read().decode("utf-8", errors="replace")
        source_url = args.url

    mappings = parse_csv(text, args.source)
    db = {
        "source": {"name": args.source, "url": source_url, "imported_at": datetime.now(timezone.utc).isoformat()},
        "mappings": mappings,
        "lookups": [],
    }
    path = Path(args.db)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(db, indent=2) + "\n")
    print(f"saved {len(mappings)} JA4 mappings to {path}")


if __name__ == "__main__":
    main()
