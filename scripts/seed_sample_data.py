#!/usr/bin/env python3
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
shutil.copyfile(ROOT / "data" / "seed.sample.json", ROOT / "data" / "ja4-database.json")
print("restored sample JA4 database")
