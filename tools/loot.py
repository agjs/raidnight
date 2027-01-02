#!/usr/bin/env python3
"""Raid loot data for the planner. Standard library only.
Does: fetches each raid's loot pages and builds the loot seed the app is seeded from.
Reads: data/raids.json, data/loot-additions.json, data/raw/wowtbc/ (fetch writes there, creating it if missing).
Writes: data/seed/loot.json.

  python3 tools/loot.py fetch    download each raid's loot page from wowtbc.gg into data/raw/wowtbc/
  python3 tools/loot.py build    turn data/raids.json + the raw files into data/seed/loot.json
  python3 tools/loot.py check    verify data/seed/loot.json and print a summary; exits 1 on a problem
  python3 tools/loot.py all      fetch, build, check

data/raids.json is the hand-kept list of raids and boss order. data/seed/loot.json is what the
app's database is seeded from; the app never calls an outside service for loot.

The loot pages list gear only. What else a boss or the trash drops (quest items, bags, mounts, recipes, materials)
is kept by hand in data/loot-additions.json, one entry per item with where the fact comes from; build merges it,
so a new fetch never loses it. Every drop is kept, gear or not: an item that is not gear has a kind in place of
a slot (bag, quest, mount, recipe, material, other) and can be used by every class unless its entry names some.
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
ADDITIONS = os.path.join(ROOT, "data", "loot-additions.json")
SOURCE = "wowtbc.gg loot tables; data/loot-additions.json for the drops those lack, each with its own source"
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
    # Forever lets druids use polearms: players wear them, and a polearm is the bear's best two-hander.
    "polearm": {"two": ["druid", "hunter", "paladin", "warrior"]},
    "bow": {"one": ["hunter", "rogue", "warrior"]},
    "gun": {"one": ["hunter", "rogue", "warrior"]},
    "crossbow": {"one": ["hunter", "rogue", "warrior"]},
    "thrown": {"one": ["hunter", "rogue", "warrior"]},
    "wand": {"one": ["mage", "priest", "warlock"]},
}
ANYONE = {"finger", "neck", "trinket", "back", "held in off-hand"}
# Tier tokens, by the last word of the name. Checked against Wowhead Forever tooltips for the
# chest, shoulder and glove tokens; the other slots follow the same names.
# The kinds of an item that is not gear, in place of a slot.
KINDS = ["bag", "quest", "mount", "recipe", "material", "other"]
# Drops that belong to no one boss, in the order the app lists them after the bosses: trash last.
GROUPS = ["Any boss", "Trash"]
FACTIONS = ["alliance", "horde"]
CONFIDENCE = ["confirmed", "likely"]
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


def load_additions():
    with open(ADDITIONS) as f:
        return json.load(f)


def source_item(g):
    """One gear item as the loot page describes it."""
    return {
        "id": g["id"], "name": g["name"], "quality": g.get("rarity"), "slot": g.get("slot"),
        "type": g.get("type"), "ilvl": g.get("ilvl"), "icon": g.get("icon"),
        "bind": g.get("bind"), "set": g.get("set"), "classes": usable_by(g),
        "stats": {k: g[k] for k in ("special_stats", "primary_stats", "secondary_stats", "other_stats") if g.get(k)},
        "link": ITEM_URL.format(id=g["id"]),
    }


def added_item(a):
    """One item of data/loot-additions.json in the shape of a loot-page item, with where it comes from."""
    stats = {k: dict(v) for k, v in (a.get("stats") or {}).items()}
    if a.get("use"):
        stats.setdefault("secondary_stats", {})["use_1"] = a["use"]
    other = {}
    if a.get("classes"):
        other["classes"] = [c.capitalize() for c in a["classes"]]
    if a.get("min_level"):
        other["min_level"] = a["min_level"]
    if other:
        stats["other_stats"] = other
    item = {
        "id": a["id"], "name": a["name"], "quality": a["quality"], "slot": a["slot"],
        "type": a.get("type"), "ilvl": a.get("ilvl"), "icon": a.get("icon"),
        "bind": a.get("bind"), "set": None, "classes": sorted(a.get("classes") or CLASSES),
        "stats": stats, "link": ITEM_URL.format(id=a["id"]),
        "added": {"source": a["source"], "confidence": a["confidence"]},
    }
    if a.get("faction"):
        item["faction"] = a["faction"]
    return item


def build_seed(raids, raw_by_key, additions):
    """The loot seed from the raid list, each raid's fetched page and the hand-kept additions. Pure."""
    out = {"game": "WoW: Forever", "source": SOURCE, "raids": [], "items": {},
           "not_loot": sorted(n["id"] for n in additions.get("not_loot", []))}
    for raid in raids:
        raw = raw_by_key[raid["key"]]
        gear = {g["id"]: g for g in raw["gearData"]}
        drops = {b["name"]: list(b["items"]) for b in raw["loot"][0]["bosses"]}
        added = [a for a in additions.get("items", []) if a["raid"] == raid["key"]]
        bosses, used = [], set()
        for order, boss in enumerate(raid["bosses"], 1):
            names = [boss["name"]] + boss.get("aliases", [])
            found = [n for n in names if n in drops]
            items = list(drops[found[0]]) if found else []
            items += [a["id"] for a in added if a["from"] == boss["name"] and a["id"] not in items]
            used.update(found)
            bosses.append({"order": order, "name": boss["name"], "items": items, "guide": boss.get("guide"),
                           "path": boss.get("path"), "requires": boss.get("requires", [])})
        # what belongs to no one boss: the source's own groups (Trash, a renamed boss), then ours, trash last
        groups = {n: list(ids) for n, ids in drops.items() if n not in used and ids}
        for a in added:
            if a["from"] in GROUPS and a["id"] not in groups.setdefault(a["from"], []):
                groups[a["from"]].append(a["id"])
        order = sorted(groups, key=lambda n: (GROUPS.index(n) if n in GROUPS else -1, n))
        other = [{"name": n, "items": groups[n]} for n in order]
        out["raids"].append({"key": raid["key"], "name": raid["name"], "size": raid["size"],
                             "guide": raid.get("guide"), "requires": raid.get("requires", []), "fetched": raw["fetched"], "bosses": bosses, "other_drops": other})
        for a in added:
            # the loot page wins once it describes the item itself; the addition still says where it drops
            if a["id"] not in gear:
                out["items"][str(a["id"])] = added_item(a)
        for ids in drops.values():
            for i in ids:
                g = gear.get(i)
                if not g:
                    continue
                out["items"][str(i)] = source_item(g)
    return out


def build():
    raids = load_raids()
    raw_by_key = {}
    for raid in raids:
        with open(os.path.join(RAW, raid["key"] + ".json")) as f:
            raw_by_key[raid["key"]] = json.load(f)
    out = build_seed(raids, raw_by_key, load_additions())
    os.makedirs(os.path.dirname(SEED), exist_ok=True)
    with open(SEED, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
    added = sum(1 for v in out["items"].values() if "added" in v)
    print(f"built {os.path.relpath(SEED, ROOT)}: {len(out['raids'])} raids, {len(out['items'])} items "
          f"({added} from data/loot-additions.json)")


def addition_problems(additions, raids):
    """What is wrong with data/loot-additions.json, as lines of text."""
    problems, seen = [], set()
    bosses = {r["key"]: {b["name"] for b in r["bosses"]} for r in raids}
    for a in additions.get("items", []):
        where = f"addition {a.get('id')} ({a.get('name')})"
        if (a.get("raid"), a.get("id")) in seen:
            problems.append(f"{where}: listed twice for {a.get('raid')}")
        seen.add((a.get("raid"), a.get("id")))
        if a.get("raid") not in bosses:
            problems.append(f"{where}: no raid {a.get('raid')}")
        elif a.get("from") not in bosses[a["raid"]] and a.get("from") not in GROUPS:
            problems.append(f"{where}: '{a.get('from')}' is neither a boss of {a['raid']} nor one of {GROUPS}")
        if not a.get("source") or a.get("confidence") not in CONFIDENCE:
            problems.append(f"{where}: needs a source and a confidence of {CONFIDENCE}")
        if a.get("faction") is not None and a["faction"] not in FACTIONS:
            problems.append(f"{where}: faction {a['faction']}")
        if any(c not in CLASSES for c in a.get("classes") or []):
            problems.append(f"{where}: classes {a['classes']}")
        if not a.get("quality") or not a.get("slot"):
            problems.append(f"{where}: needs a quality and a slot or kind")
    return problems


def check():
    with open(SEED) as f:
        seed = json.load(f)
    items, notes = seed["items"], []
    problems = addition_problems(load_additions(), load_raids())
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
            for i in o["items"]:
                if str(i) not in items:
                    problems.append(f"{raid['name']} / {o['name']}: item {i} has no details: "
                                    "add it to data/loot-additions.json")
        if total == 0:
            problems.append(f"{raid['name']}: no boss has any loot")
        print(f"{raid['name']} ({raid['size']}): {len(raid['bosses'])} bosses, {total} boss drops, fetched {raid['fetched']}")
    unknown = [v for v in items.values() if v["classes"] is None]
    for v in unknown:
        notes.append(f"cannot tell who can use: {v['name']} ({v['id']}, slot {v['slot']}, type {v['type']})")
    for v in items.values():
        if not v["name"] or not v["slot"]:
            problems.append(f"item {v['id']} is missing a name or slot")
    kinds = {k: sum(1 for v in items.values() if v["slot"] == k) for k in KINDS}
    added = [v for v in items.values() if "added" in v]
    print(f"{len(items)} items, {len(unknown)} with unknown class use; not gear: "
          + ", ".join(f"{n} {k}" for k, n in kinds.items() if n)
          + f"; {len(added)} from data/loot-additions.json, {len(seed.get('not_loot', []))} ids never loot")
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
