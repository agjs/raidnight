#!/usr/bin/env python3
"""Best-in-slot lists for the planner. Standard library only.
Does: fetches each spec's best-in-slot pages and builds the best-in-slot seed.
Reads: data/seed/stat-weights.json, data/seed/loot.json, data/raw/wowtbc-bis/. Writes: data/raw/wowtbc-bis/ (fetch, created if missing) and data/seed/bis.json.

  python3 tools/bis.py fetch    download each spec's BiS page-data JSON from wowtbc.gg into data/raw/wowtbc-bis/
  python3 tools/bis.py build    turn the raw files + data/seed/stat-weights.json + data/seed/loot.json into data/seed/bis.json
  python3 tools/bis.py check    verify data/seed/bis.json and print a summary; exits 1 on a problem
  python3 tools/bis.py all      fetch, build, check

Uses the "t1" (current raid phase) list per spec. Only the accepted picks are kept (alternative: false);
alternatives are dropped. Items not in data/seed/loot.json are kept and flagged "in_loot": false. A tier piece bought with a token one of our
bosses drops carries that token ("token", "token_name"), so the app can mark the token as the best-in-slot drop.
Run by hand; the app never calls an outside service for BiS.
"""
import json
import os
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAT_WEIGHTS = os.path.join(ROOT, "data", "seed", "stat-weights.json")
LOOT = os.path.join(ROOT, "data", "seed", "loot.json")
RAW = os.path.join(ROOT, "data", "raw", "wowtbc-bis")
SEED = os.path.join(ROOT, "data", "seed", "bis.json")
URL = "https://wowtbc.gg/page-data/warcraftforever/bis-list/{slug}/page-data.json"
PHASE = "t1"
# Non-weapon slots every spec should have an entry for. Weapons are checked as a group.
SLOTS = ["head", "neck", "shoulder", "back", "chest", "wrist", "hands", "waist", "legs", "feet",
         "finger", "trinket", "ranged"]
WEAPONS = {"main hand", "off hand", "one-hand", "two-hand", "held in off-hand"}
# Our spec key -> wowtbc.gg page slug, where the name does not follow "<spec>-<class>".
PAGE_SLUG = {
    ("druid", "feral"): "feral-dps-druid",
    ("druid", "bear"): "feral-tank-druid",
    ("hunter", "beast_mastery"): "beast-mastery-hunter",
}


def page_slug(cls, spec):
    return PAGE_SLUG.get((cls, spec), f"{spec.replace('_', '-')}-{cls}")


def specs():
    with open(STAT_WEIGHTS) as f:
        return [(s["class"], s["spec"]) for s in json.load(f)["specs"]]


def raw_name(cls, spec):
    return f"{cls}-{spec}.json"


def fetch():
    os.makedirs(RAW, exist_ok=True)
    fetched = time.strftime("%Y-%m-%d")
    index = {"source": "wowtbc.gg BiS lists", "fetched": fetched, "files": {}}
    for cls, spec in specs():
        slug = page_slug(cls, spec)
        url = URL.format(slug=slug)
        req = urllib.request.Request(url, headers={"User-Agent": "bis-data-fetch"})
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read()  # saved exactly as served
        name = raw_name(cls, spec)
        with open(os.path.join(RAW, name), "wb") as f:
            f.write(body)
        index["files"][name] = {"url": url, "bytes": len(body)}
        print(f"fetched {cls}/{spec} ({slug}): {len(body)} bytes", flush=True)
        time.sleep(1)
    with open(os.path.join(RAW, "_index.json"), "w") as f:
        json.dump(index, f, indent=1, sort_keys=True)


def load_raw(cls, spec):
    with open(os.path.join(RAW, raw_name(cls, spec)), encoding="utf-8") as f:
        return json.load(f)["result"]["pageContext"]


def load_loot():
    with open(LOOT) as f:
        loot = json.load(f)
    where = {}  # item id -> "Raid / Boss"
    for raid in loot["raids"]:
        for b in raid["bosses"]:
            for i in b["items"]:
                where.setdefault(i, f"{raid['name']} / {b['name']}")
    return loot, where


def build():
    loot, where = load_loot()
    fetched = None
    with open(os.path.join(RAW, "_index.json")) as f:
        fetched = json.load(f)["fetched"]
    out = {"source": "wowtbc.gg BiS lists (" + PHASE + " phase)", "fetched": fetched, "specs": {}}
    # (boss name, class) -> the tier token that boss drops for that class
    tokens = {}
    for raid in loot["raids"]:
        for b in raid["bosses"]:
            for i in b["items"]:
                item = loot["items"][str(i)]
                if item.get("slot") == "token":
                    for c in item.get("classes") or []:
                        tokens[(b["name"], c)] = {"id": i, "name": item["name"], "where": f"{raid['name']} / {b['name']}"}
    for cls, spec in specs():
        page = load_raw(cls, spec)
        bl = page["bisList"]
        gear_data = {g["id"]: g for g in page["gearData"]}
        entries = {}
        for src_slot, picks in bl[PHASE]["gear"].items():
            for pick in picks:
                if pick.get("alternative"):
                    continue
                g = gear_data.get(pick["id"], {})
                slot = g.get("slot") or src_slot.rstrip(" 0123456789")  # "finger 2" -> "finger"
                entries.setdefault(slot, [])
                if any(e["id"] == pick["id"] for e in entries[slot]):
                    continue
                frm = where.get(pick["id"]) or g.get("source") or None
                entry = {"id": pick["id"], "name": pick["name"], "rank": len(entries[slot]) + 1,
                         "from": frm, "in_loot": str(pick["id"]) in loot["items"]}
                # a tier piece is not a drop: one of our bosses drops the token it is bought with
                token = None if entry["in_loot"] else tokens.get((g.get("source"), cls))
                if token:
                    entry.update({"token": token["id"], "token_name": token["name"], "from": token["where"]})
                entries[slot].append(entry)
        out["specs"][f"{cls}/{spec}"] = entries
    os.makedirs(os.path.dirname(SEED), exist_ok=True)
    with open(SEED, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
    print(f"built {os.path.relpath(SEED, ROOT)}: {len(out['specs'])} specs")


def check():
    with open(SEED) as f:
        bis = json.load(f)
    with open(LOOT) as f:
        loot_items = json.load(f)["items"]
    problems, notes = [], []
    expected = [f"{c}/{s}" for c, s in specs()]
    missing_specs = [k for k in expected if k not in bis["specs"]]
    extra_specs = [k for k in bis["specs"] if k not in expected]
    for k in missing_specs:
        notes.append(f"no BiS entry for {k}")
    for k in extra_specs:
        problems.append(f"{k} is not a spec in stat-weights.json")
    total_items, in_loot, outside = set(), set(), set()
    slot_gaps = 0
    for k in expected:
        entries = bis["specs"].get(k)
        if entries is None:
            continue
        for slot in SLOTS:
            if slot not in entries:
                notes.append(f"{k}: no {slot}")
                slot_gaps += 1
        if not (WEAPONS & set(entries)):
            notes.append(f"{k}: no weapon")
            slot_gaps += 1
        for slot, picks in entries.items():
            ranks = [p["rank"] for p in picks]
            if ranks != list(range(1, len(picks) + 1)):
                problems.append(f"{k} {slot}: ranks {ranks}")
            for p in picks:
                total_items.add(p["id"])
                here = str(p["id"]) in loot_items
                if here != p["in_loot"]:
                    problems.append(f"{k} {slot}: item {p['id']} in_loot flag is wrong")
                (in_loot if here else outside).add(p["id"])
    print(f"specs with an entry: {len(expected) - len(missing_specs)} of {len(expected)}")
    slots_per = [len(bis["specs"][k]) for k in expected if k in bis["specs"]]
    if slots_per:
        print(f"slots per spec: min {min(slots_per)}, max {max(slots_per)}")
    print(f"slot gaps (of {len(SLOTS)} standard slots + weapon, per spec): {slot_gaps}")
    print(f"distinct listed items: {len(total_items)}; in our loot data: {len(in_loot)}; "
          f"outside the three raids (kept, flagged): {len(outside)}")
    for n in notes:
        print("  note:", n)
    for p in problems:
        print("  PROBLEM:", p)
    return 1 if problems else 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "fetch":
        fetch()
    elif cmd == "build":
        build()
    elif cmd == "check":
        sys.exit(check())
    elif cmd == "all":
        fetch()
        build()
        sys.exit(check())
    else:
        print(__doc__)
        sys.exit(2)
