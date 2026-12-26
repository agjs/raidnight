#!/usr/bin/env python3
"""Raid loot data for the planner. Standard library only.
Does: fetches each raid's loot pages and builds the loot seed the app is seeded from.
Reads: data/raids.json, data/raw/wowtbc/ (fetch writes there, creating it if missing). Writes: data/seed/loot.json.

  python3 tools/loot.py fetch    download each raid's loot page from wowtbc.gg into data/raw/wowtbc/
  python3 tools/loot.py build    turn data/raids.json + the raw files into data/seed/loot.json
  python3 tools/loot.py check    verify data/seed/loot.json and print a summary; exits 1 on a problem
  python3 tools/loot.py all      fetch, build, check

data/raids.json is the hand-kept list of raids and boss order. data/seed/loot.json is what the
app's database is seeded from; the app never calls an outside service for loot.
"""
import json
import os
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAIDS = os.path.join(ROOT, "data", "raids.json")
RAW = os.path.join(ROOT, "data", "raw", "wowtbc")
SEED = os.path.join(ROOT, "data", "seed", "loot.json")
URL = "https://wowtbc.gg/page-data/warcraftforever/loot-tables/raids/{slug}/page-data.json"
ITEM_URL = "https://www.wowhead.com/forever/item={id}"

CLASSES = ["druid", "hunter", "mage", "paladin", "priest", "rogue", "shaman", "warlock", "warrior"]
# Who can equip what, by Classic rules. ASSUMPTION: Forever kept these; see CLAUDE.md.
ARMOR = {
    "cloth": CLASSES,
    "leather": ["druid", "hunter", "paladin", "rogue", "shaman", "warrior"],
    "mail": ["hunter", "paladin", "shaman", "warrior"],
    "plate": ["paladin", "warrior"],
    "shield": ["paladin", "shaman", "warrior"],
    "libram": ["paladin"],
    "totem": ["shaman"],
    "idol": ["druid"],
}
WEAPON = {
    "axe": {"one": ["hunter", "paladin", "rogue", "shaman", "warrior"], "two": ["hunter", "paladin", "shaman", "warrior"]},
    "mace": {"one": ["druid", "paladin", "priest", "rogue", "shaman", "warrior"], "two": ["druid", "paladin", "shaman", "warrior"]},
    "sword": {"one": ["hunter", "mage", "paladin", "rogue", "warlock", "warrior"], "two": ["hunter", "paladin", "warrior"]},
    "dagger": {"one": ["druid", "hunter", "mage", "priest", "rogue", "shaman", "warlock", "warrior"]},
    "fist weapon": {"one": ["druid", "hunter", "rogue", "shaman", "warrior"]},
    "staff": {"two": ["druid", "hunter", "mage", "priest", "shaman", "warlock", "warrior"]},
    "polearm": {"two": ["hunter", "paladin", "warrior"]},
    "bow": {"one": ["hunter", "rogue", "warrior"]},
    "gun": {"one": ["hunter", "rogue", "warrior"]},
    "crossbow": {"one": ["hunter", "rogue", "warrior"]},
    "thrown": {"one": ["hunter", "rogue", "warrior"]},
    "wand": {"one": ["mage", "priest", "warlock"]},
}
ANYONE = {"finger", "neck", "trinket", "back", "held in off-hand"}
# Tier tokens, by the last word of the name. Checked against Wowhead Forever tooltips for the
# chest, shoulder and glove tokens; the other slots follow the same names.
TOKENS = {
    "Warden": ["druid", "hunter", "mage"],
    "Sentinel": ["paladin", "priest", "rogue"],
    "Harbinger": ["shaman", "warlock", "warrior"],
}


def usable_by(item):
    """Classes that can equip the item, or None when we cannot tell (the check command lists those)."""
    slot, kind = item.get("slot"), item.get("type")
    if slot == "token":
        return TOKENS.get(item.get("name", "").rsplit(" ", 1)[-1])
    if slot in ANYONE:
        return list(CLASSES)
    if kind in ARMOR:
        return list(ARMOR[kind])
    if kind in WEAPON:
        hands = "two" if slot == "two-hand" else "one"
        return list(WEAPON[kind].get(hands, [])) or None
    return None


def load_raids():
    with open(RAIDS) as f:
        return json.load(f)["raids"]


def fetch():
    os.makedirs(RAW, exist_ok=True)
    for raid in load_raids():
        url = URL.format(slug=raid["source_slug"])
        req = urllib.request.Request(url, headers={"User-Agent": "loot-data-fetch"})
        with urllib.request.urlopen(req, timeout=30) as r:
            ctx = json.load(r)["result"]["pageContext"]
        # keep only what build() reads; the page also carries every item set in the game
        keep = {"fetched": time.strftime("%Y-%m-%d"), "url": url, "loot": ctx["loot"], "gearData": ctx["gearData"]}
        with open(os.path.join(RAW, raid["key"] + ".json"), "w") as f:
            json.dump(keep, f, ensure_ascii=False, indent=1, sort_keys=True)
        print(f"fetched {raid['name']}: {len(ctx['gearData'])} items", flush=True)
        time.sleep(1)


def build():
    out = {"game": "WoW: Forever", "source": "wowtbc.gg loot tables", "raids": [], "items": {}}
    for raid in load_raids():
        with open(os.path.join(RAW, raid["key"] + ".json")) as f:
            raw = json.load(f)
        gear = {g["id"]: g for g in raw["gearData"]}
        drops = {b["name"]: b["items"] for b in raw["loot"][0]["bosses"]}
        bosses, used = [], set()
        for order, boss in enumerate(raid["bosses"], 1):
            names = [boss["name"]] + boss.get("aliases", [])
            found = [n for n in names if n in drops]
            items = drops[found[0]] if found else []
            used.update(found)
            bosses.append({"order": order, "name": boss["name"], "items": items, "guide": boss.get("guide"),
                           "path": boss.get("path"), "requires": boss.get("requires", [])})
        # anything the source lists under a name we don't have as a boss (Trash, Unknown, a renamed boss)
        other = [{"name": n, "items": ids} for n, ids in drops.items() if n not in used and ids]
        out["raids"].append({"key": raid["key"], "name": raid["name"], "size": raid["size"],
                             "guide": raid.get("guide"), "requires": raid.get("requires", []), "fetched": raw["fetched"], "bosses": bosses, "other_drops": other})
        for ids in drops.values():
            for i in ids:
                g = gear.get(i)
                if not g:
                    continue
                out["items"][str(i)] = {
                    "id": i, "name": g["name"], "quality": g.get("rarity"), "slot": g.get("slot"),
                    "type": g.get("type"), "ilvl": g.get("ilvl"), "icon": g.get("icon"),
                    "bind": g.get("bind"), "set": g.get("set"), "classes": usable_by(g),
                    "stats": {k: g[k] for k in ("special_stats", "primary_stats", "secondary_stats", "other_stats") if g.get(k)},
                    "link": ITEM_URL.format(id=i),
                }
    os.makedirs(os.path.dirname(SEED), exist_ok=True)
    with open(SEED, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
    print(f"built {os.path.relpath(SEED, ROOT)}: {len(out['raids'])} raids, {len(out['items'])} items")


def check():
    with open(SEED) as f:
        seed = json.load(f)
    items, problems, notes = seed["items"], [], []
    for raid in seed["raids"]:
        total = 0
        for b in raid["bosses"]:
            total += len(b["items"])
            if not b["items"]:
                notes.append(f"{raid['name']}: no loot listed yet for {b['name']}")
            for i in b["items"]:
                if str(i) not in items:
                    problems.append(f"{raid['name']} / {b['name']}: item {i} has no details")
        for o in raid["other_drops"]:
            notes.append(f"{raid['name']}: {len(o['items'])} items under '{o['name']}', not tied to a boss")
        if total == 0:
            problems.append(f"{raid['name']}: no boss has any loot")
        print(f"{raid['name']} ({raid['size']}): {len(raid['bosses'])} bosses, {total} boss drops, fetched {raid['fetched']}")
    unknown = [v for v in items.values() if v["classes"] is None]
    for v in unknown:
        notes.append(f"cannot tell who can use: {v['name']} ({v['id']}, slot {v['slot']}, type {v['type']})")
    for v in items.values():
        if not v["name"] or not v["slot"]:
            problems.append(f"item {v['id']} is missing a name or slot")
    print(f"{len(items)} items, {len(unknown)} with unknown class use")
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
