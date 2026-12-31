#!/usr/bin/env python3
"""Item levels for the gear score. Standard library only.
Does: builds one table of every gear item we can name: its item level, its quality and where it is worn.
Reads: data/raw/client-items/ (fetch), data/raw/wowtbc-bis/ (fetched by tools/bis.py), data/seed/loot.json,
       data/item-level-additions.json (kept by hand).
Writes: data/raw/client-items/ (fetch, created if missing) and data/seed/item-levels.json.

  python3 tools/items.py latest   print the newest client build wago.tools has for this game; changes nothing
  python3 tools/items.py fetch    download the client's Item and ItemSparse tables for BUILD from wago.tools
  python3 tools/items.py build    turn the three sources into data/seed/item-levels.json
  python3 tools/items.py check    verify data/seed/item-levels.json and print a summary; exits 1 on a problem
  python3 tools/items.py sample   write the worn gear the development seed gives its sample characters
  python3 tools/items.py all      fetch, build, check, sample

The table is pinned to one client build (BUILD below). To move to a newer one: run `latest`, change BUILD, run `all`.
A file already downloaded for the build is used again, never downloaded twice.

Three sources, the first that knows an item wins:
  1. the game client's own item tables for BUILD (the level and quality of about 7,800 gear items);
  2. the "gearData" block of the best-in-slot pages tools/bis.py fetched (run `python3 tools/bis.py fetch` first);
  3. the item levels in data/seed/loot.json (the raid loot).
Where an item is worn comes from the client's Item table whenever the item is there.

After the three sources come the reviewed additions in data/item-level-additions.json: worn gear no source describes,
each with its level, quality and a note saying how the level was established. An addition never overrides a source,
and `check` fails when a source has since learned the item with another level or quality.

`sample` writes apps/api/src/clients/postgres/dev-seed/dev-seed.gear.json from the same best-in-slot pages: for
each spec three whole characters (dungeon rares, the best gear before raids, raid gear), so a developer sees real
items and real scores. It is sample data for the local database only; no player's gear is in it.

Only the CSV exports and the /api/ routes of wago.tools are used: its robots rules allow nothing else. Classic Era's
tables are never used as a fallback: about one level-50+ item in forty has another level there.
Run by hand; the app never calls an outside service for item levels.
"""
import csv
import glob
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = "1.60.1.71619"
PRODUCT = "wowf"
RAW = os.path.join(ROOT, "data", "raw", "client-items", BUILD)
RAW_BIS = os.path.join(ROOT, "data", "raw", "wowtbc-bis")
LOOT = os.path.join(ROOT, "data", "seed", "loot.json")
SEED = os.path.join(ROOT, "data", "seed", "item-levels.json")
ADDITIONS = os.path.join(ROOT, "data", "item-level-additions.json")
TABLE_URL = "https://wago.tools/db2/{table}/csv?build={build}"
LATEST_URL = "https://wago.tools/api/builds/{product}/latest"
TABLES = ["Item", "ItemSparse"]
SAMPLE = os.path.join(ROOT, "apps", "api", "src", "clients", "postgres", "dev-seed", "dev-seed.gear.json")
# The three lists of a best-in-slot page, as the gear step a character wearing them stands on.
SAMPLE_STEPS = {"pre-raid-realistic": "blues", "pre-raid": "pre-raid", "t1": "raid"}
# The slot words of a best-in-slot list, as the slot names worn gear is stored under.
WORN_SLOT = {"finger 1": "finger_1", "finger 2": "finger_2", "trinket 1": "trinket_1", "trinket 2": "trinket_2",
             "weapon": "main_hand", "off hand": "off_hand"}
SOURCE = ("game client item tables, build " + BUILD + " (wago.tools CSV exports); "
          "wowtbc.gg BiS lists (gearData); wowtbc.gg loot tables; "
          "reviewed additions (data/item-level-additions.json)")
# Item.ClassID: weapon and armour.
GEAR_CLASSES = {"2", "4"}
# Item.InventoryType values that are not gear a score counts: none, shirt, bag, tabard, ammo, quiver.
NOT_GEAR = {0, 4, 18, 19, 24, 27}
QUALITY = {"poor": 0, "common": 1, "uncommon": 2, "rare": 3, "epic": 4, "legendary": 5}
# The slot words of the two wowtbc.gg sources, as the client's InventoryType number.
INVENTORY_TYPE = {
    "head": 1, "neck": 2, "shoulder": 3, "chest": 5, "waist": 6, "legs": 7, "feet": 8, "wrist": 9, "hands": 10,
    "finger": 11, "trinket": 12, "one-hand": 13, "off hand": 22, "main hand": 21, "two-hand": 17, "back": 16,
    "ranged": 15, "thrown": 25, "relic": 28, "held in off-hand": 23,
}
# Sanity bounds for `check`.
MIN_ITEMS = 9000
MAX_LEVEL = 100

csv.field_size_limit(10 ** 9)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "item-data-fetch"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def latest():
    info = json.loads(get(LATEST_URL.format(product=PRODUCT)))
    print(f"newest {PRODUCT} build: {info.get('version')} (this tool is pinned to {BUILD})")


def fetch():
    os.makedirs(RAW, exist_ok=True)
    for table in TABLES:
        path = os.path.join(RAW, table + ".csv")
        if os.path.exists(path) and os.path.getsize(path) > 0:
            print(f"kept {table}.csv for {BUILD}: already downloaded", flush=True)
            continue
        body = get(TABLE_URL.format(table=table, build=BUILD))  # saved exactly as served
        with open(path, "wb") as f:
            f.write(body)
        print(f"fetched {table} for {BUILD}: {len(body)} bytes", flush=True)


def load_table(table):
    path = os.path.join(RAW, table + ".csv")
    if not os.path.exists(path):
        sys.exit(f"{os.path.relpath(path, ROOT)} is missing: run `python3 tools/items.py fetch` first")
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def client_items():
    """(where each gear item is worn, the level and quality the base table has)."""
    worn = {}
    for row in load_table("Item"):
        kind = int(row["InventoryType"])
        if row["ClassID"] in GEAR_CLASSES and kind not in NOT_GEAR:
            worn[int(row["ID"])] = kind
    facts = {}
    for row in load_table("ItemSparse"):
        item_id = int(row["ID"])
        level = int(row["ItemLevel"])
        quality = int(row["OverallQualityID"])
        # quality 6 is the client's "artifact": developers' test items, never worn by a player
        if item_id in worn and level > 0 and quality <= QUALITY["legendary"]:
            facts[item_id] = (level, quality)
    return worn, facts


def page_items():
    """Every item the best-in-slot pages describe: id -> (level, quality, inventory type or None)."""
    files = sorted(p for p in glob.glob(os.path.join(RAW_BIS, "*.json")) if not os.path.basename(p).startswith("_"))
    if not files:
        sys.exit(f"{os.path.relpath(RAW_BIS, ROOT)} is empty: run `python3 tools/bis.py fetch` first")
    out = {}
    for path in files:
        with open(path, encoding="utf-8") as f:
            page = json.load(f)["result"]["pageContext"]
        for gear in page.get("gearData") or []:
            level, quality = gear.get("ilvl"), QUALITY.get(gear.get("rarity"))
            if isinstance(level, int) and level > 0 and quality is not None:
                out[gear["id"]] = (level, quality, INVENTORY_TYPE.get(gear.get("slot")))
    return out


def loot_items():
    with open(LOOT) as f:
        items = json.load(f)["items"]
    out = {}
    for item in items.values():
        level, quality = item.get("ilvl"), QUALITY.get(item.get("quality"))
        kind = INVENTORY_TYPE.get(item.get("slot"))
        # a tier token is not worn: it has no place in this table
        if isinstance(level, int) and level > 0 and quality is not None and kind is not None:
            out[item["id"]] = (level, quality, kind)
    return out


def additions():
    """The reviewed additions: id -> (level, quality). Exits on an entry that is not complete."""
    with open(ADDITIONS, encoding="utf-8") as f:
        entries = json.load(f)["items"]
    out = {}
    for key, entry in entries.items():
        level, quality = entry.get("level"), QUALITY.get(entry.get("quality"))
        named = all(isinstance(entry.get(field), str) and entry[field].strip() for field in ("what", "source", "reviewed"))
        if not (key.isdigit() and isinstance(level, int) and 0 < level <= MAX_LEVEL and quality is not None and named):
            sys.exit(f"{os.path.relpath(ADDITIONS, ROOT)}: item {key} needs level, quality, what, source and reviewed")
        out[int(key)] = (level, quality)
    return out


def source_tables():
    """(where the client says each gear item is worn, the table the three sources give, how many items each gave)."""
    worn, facts = client_items()
    table, counts = {}, {"client": 0, "pages": 0, "loot": 0}
    for item_id, (level, quality) in facts.items():
        table[item_id] = [level, quality, worn[item_id]]
        counts["client"] += 1
    for name, source in (("pages", page_items()), ("loot", loot_items())):
        for item_id, (level, quality, kind) in source.items():
            where = worn.get(item_id, kind)
            if item_id in table or where is None or where in NOT_GEAR:
                continue
            table[item_id] = [level, quality, where]
            counts[name] += 1
    return worn, table, counts


def build():
    worn, table, counts = source_tables()
    counts["additions"] = 0
    for item_id, (level, quality) in additions().items():
        if item_id in table:
            continue  # a source knows it now: the source wins, and `check` says whether the addition can go
        if item_id not in worn:
            sys.exit(f"addition {item_id} is not worn gear in the client's Item table for {BUILD}")
        table[item_id] = [level, quality, worn[item_id]]
        counts["additions"] += 1
    lines = [f' "{item_id}": {json.dumps(table[item_id], separators=(",", ":"))}' for item_id in sorted(table)]
    head = json.dumps({"build": BUILD, "columns": ["item level", "quality", "inventory type"], "source": SOURCE},
                      indent=1, sort_keys=True)
    os.makedirs(os.path.dirname(SEED), exist_ok=True)
    with open(SEED, "w") as f:
        # one item per line, in id order: a rebuild changes only the lines that changed
        f.write(head[:-2] + ',\n "items": {\n ' + ",\n ".join(lines) + "\n }\n}\n")
    print(f"built {os.path.relpath(SEED, ROOT)}: {len(table)} items "
          f"({counts['client']} client, {counts['pages']} pages, {counts['loot']} loot, "
          f"{counts['additions']} additions)")


def sample():
    """Three whole characters per spec, from the best-in-slot pages: [slot, item id, name] per worn item."""
    files = sorted(p for p in glob.glob(os.path.join(RAW_BIS, "*.json")) if not os.path.basename(p).startswith("_"))
    if not files:
        sys.exit(f"{os.path.relpath(RAW_BIS, ROOT)} is empty: run `python3 tools/bis.py fetch` first")
    lines = []
    for path in files:
        spec = os.path.basename(path)[:-len(".json")].replace("-", "/", 1)
        with open(path, encoding="utf-8") as f:
            lists = json.load(f)["result"]["pageContext"]["bisList"]
        for phase, step in SAMPLE_STEPS.items():
            worn = []
            for slot, picks in lists[phase]["gear"].items():
                pick = next((p for p in picks if not p.get("alternative")), None)
                if pick is not None:
                    worn.append([WORN_SLOT.get(slot, slot), pick["id"], pick["name"]])
            lines.append(f' {json.dumps(spec + "/" + step)}: {json.dumps(worn, ensure_ascii=False, separators=(",", ":"))}')
    with open(SAMPLE, "w") as f:
        f.write('{\n "source": "wowtbc.gg BiS lists (sample characters for the development seed)",\n'
                + ",\n".join(lines) + "\n}\n")
    print(f"built {os.path.relpath(SAMPLE, ROOT)}: {len(lines)} sample characters")


def check():
    with open(SEED) as f:
        data = json.load(f)
    items = data["items"]
    problems = []
    if data.get("build") != BUILD:
        problems.append(f"built for {data.get('build')}, the tool is pinned to {BUILD}")
    if len(items) < MIN_ITEMS:
        problems.append(f"only {len(items)} items")
    for item_id, row in items.items():
        ok = (isinstance(row, list) and len(row) == 3 and all(isinstance(n, int) for n in row)
              and 0 < row[0] <= MAX_LEVEL and 0 <= row[1] <= 5 and row[2] not in NOT_GEAR)
        if not ok or not item_id.isdigit():
            problems.append(f"item {item_id}: {row}")
    for item_id, (level, quality, _) in loot_items().items():
        row = items.get(str(item_id))
        if row is None:
            problems.append(f"raid loot item {item_id} is not in the table")
        elif (row[0], row[1]) != (level, quality):
            problems.append(f"item {item_id}: table {row[:2]}, loot.json {[level, quality]}")
    _, sourced, _ = source_tables()
    for item_id, (level, quality) in additions().items():
        known, row = sourced.get(item_id), items.get(str(item_id))
        if known is not None and known[:2] != [level, quality]:
            problems.append(f"addition {item_id} says {[level, quality]}, a source says {known[:2]}: remove the addition")
        elif known is not None:
            print(f"  note: addition {item_id} is now known to a source and can be removed")
        elif row is None or row[:2] != [level, quality]:
            problems.append(f"addition {item_id} is not in the table: run `python3 tools/items.py build`")
    print(f"items: {len(items)}; build {data.get('build')}; {os.path.getsize(SEED)} bytes")
    by_quality = {}
    for row in items.values():
        by_quality[row[1]] = by_quality.get(row[1], 0) + 1
    print("by quality (0 poor to 5 legendary):", dict(sorted(by_quality.items())))
    for p in problems[:40]:
        print("  PROBLEM:", p)
    return 1 if problems else 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "latest":
        latest()
    elif cmd == "fetch":
        fetch()
    elif cmd == "build":
        build()
    elif cmd == "check":
        sys.exit(check())
    elif cmd == "sample":
        sample()
    elif cmd == "all":
        fetch()
        build()
        problems = check()
        sample()
        sys.exit(problems)
    else:
        print(__doc__)
        sys.exit(2)
