#!/usr/bin/env python3
"""Per-spec stat weights for our gear score. Standard library only.
Does: fetches the stat-weight table and builds the stat-weights seed.
Reads: data/raw/pawn-forever/Weights.lua. Writes: that file (fetch, created if missing) and data/seed/stat-weights.json.

  python3 tools/weights.py fetch   download Weights.lua from pawn-forever (MIT) into data/raw/pawn-forever/
  python3 tools/weights.py build   turn it into data/seed/stat-weights.json
  python3 tools/weights.py all

Source: https://github.com/turlockmike/pawn-forever (MIT). Its README says the numbers start from
GearQuest Forever's tables, with WoWSims Forever sim values for several specs. Units are Pawn's:
rating stats (crit, hit, haste, expertise, dodge, parry, block) are per 1%.
"""
import json
import os
import re
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw", "pawn-forever", "Weights.lua")
SEED = os.path.join(ROOT, "data", "seed", "stat-weights.json")
URL = "https://raw.githubusercontent.com/turlockmike/pawn-forever/main/Pawn_Forever/Weights.lua"


def fetch():
    os.makedirs(os.path.dirname(RAW), exist_ok=True)
    req = urllib.request.Request(URL, headers={"User-Agent": "loot-data-fetch"})
    with urllib.request.urlopen(req, timeout=30) as r:
        body = r.read()
    with open(RAW, "wb") as f:
        f.write(body)
    print(f"fetched {len(body)} bytes")


def table(text):
    return {k: float(v) for k, v in re.findall(r"(\w+)\s*=\s*(-?[\d.]+)", text)}


def build():
    with open(RAW, encoding="utf-8") as f:
        lua = f.read()
    specs = []
    pattern = re.compile(
        r'\{\s*class\s*=\s*"(\w+)",\s*classID\s*=\s*(\d+),\s*key\s*=\s*"([\w-]+)",\s*specID\s*=\s*(\d+),\s*label\s*=\s*"([^"]*)",'
        r"\s*leveling\s*=\s*\{([^}]*)\},\s*max\s*=\s*\{([^}]*)\}", re.S)
    for cls, _cid, key, _sid, label, leveling, maxed in pattern.findall(lua):
        specs.append({"class": cls.lower(), "spec": key, "label": label,
                      "weights": table(maxed), "weights_leveling": table(leveling)})
    if not specs:
        sys.exit("no specs parsed: the file's shape changed")
    out = {"source": URL, "licence": "MIT (pawn-forever)", "built": time.strftime("%Y-%m-%d"),
           "units": "Pawn units; rating stats are per 1%", "specs": specs}
    os.makedirs(os.path.dirname(SEED), exist_ok=True)
    with open(SEED, "w") as f:
        json.dump(out, f, indent=1, sort_keys=True)
    classes = sorted({s["class"] for s in specs})
    print(f"built {os.path.relpath(SEED, ROOT)}: {len(specs)} specs across {len(classes)} classes")
    for c in classes:
        print(f"  {c}: {', '.join(s['spec'] for s in specs if s['class'] == c)}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd in ("fetch", "all"):
        fetch()
    if cmd in ("build", "all"):
        build()
    if cmd not in ("fetch", "build", "all"):
        print(__doc__)
        sys.exit(2)
