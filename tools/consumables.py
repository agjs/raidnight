#!/usr/bin/env python3
"""Recommended consumables per spec, for the Crafting page. Standard library only.
Does: fetches each spec's consumable pages and builds the consumables seed.
Reads: data/seed/stat-weights.json, data/raw/wowtbc-bis/. Writes: data/raw/wowtbc-consumables/ (fetch, created if missing) and data/seed/consumables.json.

  python3 tools/consumables.py fetch    download each spec's class-guide page-data from wowtbc.gg and keep the
                                        consumable parts in data/raw/wowtbc-consumables/
  python3 tools/consumables.py build    turn the raw files into data/seed/consumables.json
  python3 tools/consumables.py check    verify data/seed/consumables.json and print a summary; exits 1 on a problem
  python3 tools/consumables.py all      fetch, build, check

A guide page is about 750 KB, nearly all of it talents and abilities. Only what the guide says about
consumables is kept per spec, and the site's catalogue of consumable items (the same on every page) once.
Run by hand; the app never calls an outside service for this.
"""
import json
import os
import re
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAT_WEIGHTS = os.path.join(ROOT, "data", "seed", "stat-weights.json")
RAW = os.path.join(ROOT, "data", "raw", "wowtbc-consumables")
SEED = os.path.join(ROOT, "data", "seed", "consumables.json")
URL = "https://wowtbc.gg/page-data/warcraftforever/class-guides/{slug}/page-data.json"
# Our spec key -> wowtbc.gg page slug, where the name does not follow "<spec>-<class>". Same as tools/bis.py.
PAGE_SLUG = {
    ("druid", "feral"): "feral-dps-druid",
    ("druid", "bear"): "feral-tank-druid",
    ("hunter", "beast_mastery"): "beast-mastery-hunter",
}
# The guide's own groups, in the order the page shows them, and what we call them.
GROUPS = [("flask", "Flasks and elixirs"), ("food", "Food"), ("potion", "Potions"), ("weapon", "Weapon"), ("misc", "Other")]
BEST = {"flask": "bestFlask", "food": "bestFood", "potion": "bestPotion", "weapon": "bestWeapon"}
# Enchants come from the best-in-slot pages tools/bis.py fetched: the current phase's pick for each slot.
BIS_RAW = os.path.join(ROOT, "data", "raw", "wowtbc-bis")
BIS_PHASE = "t1"
SLOTS = ["head", "neck", "shoulder", "back", "chest", "wrist", "hands", "waist", "legs", "feet", "finger", "weapon", "off hand", "ranged"]
NAME = re.compile(r'\{"consume":\s*"([^"]+)"\}')


def page_slug(cls, spec):
    return PAGE_SLUG.get((cls, spec), f"{spec.replace('_', '-')}-{cls}")


def specs():
    with open(STAT_WEIGHTS) as f:
        return [(s["class"], s["spec"]) for s in json.load(f)["specs"]]


def raw_name(cls, spec):
    return f"{cls}-{spec}.json"


def fetch():
    os.makedirs(RAW, exist_ok=True)
    index = {"source": "wowtbc.gg class guides (consumables only)", "fetched": time.strftime("%Y-%m-%d"), "files": {}}
    catalogue = None
    for cls, spec in specs():
        slug = page_slug(cls, spec)
        url = URL.format(slug=slug)
        req = urllib.request.Request(url, headers={"User-Agent": "consumables-data-fetch"})
        with urllib.request.urlopen(req, timeout=40) as r:
            body = r.read()
        ctx = json.loads(body)["result"]["pageContext"]
        sd = ctx.get("specData") or {}
        kept = {
            "guideConsumables": ctx.get("guideConsumables"),
            "specData": {k: sd.get(k) for k in ("bestFlask", "flask", "bestFood", "food", "bestPotion", "potion", "bestWeapon", "misc")},
        }
        with open(os.path.join(RAW, raw_name(cls, spec)), "w", encoding="utf-8") as f:
            json.dump(kept, f, indent=1, sort_keys=True, ensure_ascii=False)
        if catalogue is None and ctx.get("consumablesData"):
            catalogue = ctx["consumablesData"]
        index["files"][raw_name(cls, spec)] = {"url": url, "bytes": len(body)}
        print(f"fetched {cls}/{spec} ({slug}): {len(body)} bytes", flush=True)
        time.sleep(1)
    with open(os.path.join(RAW, "_catalogue.json"), "w", encoding="utf-8") as f:
        json.dump(catalogue or [], f, indent=0, sort_keys=True, ensure_ascii=False)
    with open(os.path.join(RAW, "_index.json"), "w") as f:
        json.dump(index, f, indent=1, sort_keys=True)


PROFESSIONS = {"Alchemy", "Blacksmithing", "Cooking", "Enchanting", "Engineering", "First Aid", "Leatherworking", "Tailoring"}
BY_TYPE = {"Flasks": "Alchemy", "Elixirs": "Alchemy", "Potions": "Alchemy", "Food & Drink": "Cooking", "Bandages": "First Aid"}


def craft_of(c):
    """The profession that makes an item, or None when players do not craft it (a quest reward, a vendor, a
    drop, a class's own spell). ASSUMPTION: every flask, elixir and potion is Alchemy and every food is Cooking;
    the source names a profession outright only for some items."""
    named = (c.get("profession") or {}).get("name")
    if named in PROFESSIONS:
        return named
    if (c.get("source") or "") in PROFESSIONS:
        return c["source"]
    if c.get("type") in PROFESSIONS:
        return c["type"]
    return BY_TYPE.get(c.get("type"))


def note_of(line):
    """What the guide says beside the items: text in brackets, without the item markup."""
    plain = NAME.sub("", line).replace("*", "")
    m = re.search(r"\(([^)]+)\)", plain)
    return m.group(1).strip() if m else None


def enchants_of(cls, spec):
    """The current phase's enchant for each slot, with what the source says about it: its picture, its effect,
    and either the profession that makes it or where it comes from."""
    path = os.path.join(BIS_RAW, raw_name(cls, spec))
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        page = json.load(f)["result"]["pageContext"]
    about = {e["name"]: e for e in page.get("enchantsData") or []}
    picks = ((page.get("bisList") or {}).get(BIS_PHASE) or {}).get("enchants") or {}
    order = sorted(picks, key=lambda slot: SLOTS.index(slot) if slot in SLOTS else len(SLOTS))
    out = []
    for slot in order:
        name = picks[slot].get("name")
        if not name:
            continue
        e = about.get(name) or {}
        crafted = e.get("source_type") == "Crafted"
        where = ", ".join(x for x in [e.get("source_type"), e.get("source") if e.get("source") != name else None, e.get("zone")] if x)
        out.append({"slot": slot, "name": name, "icon": e.get("icon"), "text": e.get("text"),
                    "craft": e.get("source") if crafted else None, "from": None if crafted else where or None})
    return out



def tidy(text):
    """The source leaves some numbers as unfilled placeholders ("Restores $o1 health"). Say it without the number:
    a later sentence that has one is dropped, and in the first the placeholder and a "by" before it go."""
    if not text or "$" not in text:
        return text
    first, *rest = re.split(r"(?<=\.)\s+", text)
    first = re.sub(r"\s+(?:by|of|to)\s+\$\w+", "", first)
    first = re.sub(r"\$\w+\s*", "", first)
    return " ".join([first] + [s for s in rest if "$" not in s]).strip()


def build():
    with open(os.path.join(RAW, "_index.json")) as f:
        index = json.load(f)
    with open(os.path.join(RAW, "_catalogue.json"), encoding="utf-8") as f:
        catalogue = {c["name"]: c for c in json.load(f)}
    out = {"source": index["source"], "fetched": index["fetched"], "groups": [{"key": k, "label": label} for k, label in GROUPS], "specs": {}, "items": {}, "enchants": {}}
    used = set()
    for cls, spec in specs():
        with open(os.path.join(RAW, raw_name(cls, spec)), encoding="utf-8") as f:
            raw = json.load(f)
        guide = raw.get("guideConsumables") or {}
        sd = raw.get("specData") or {}
        entry = {}
        for key, _ in GROUPS:
            best = set(n for line in (sd.get(BEST.get(key, "")) or []) for n in NAME.findall(line))
            rows = []
            for line in guide.get(key) or []:
                names = NAME.findall(line)
                if not names:
                    continue
                used.update(names)
                row = {"options": names}
                note = note_of(line)
                if note:
                    row["note"] = note
                # the guide's "best" list names the first choice; the rest of the line are stand-ins
                if any(n in best for n in names):
                    row["best"] = [n for n in names if n in best]
                rows.append(row)
            if rows:
                entry[key] = rows
        out["specs"][f"{cls}/{spec}"] = entry
        out["enchants"][f"{cls}/{spec}"] = enchants_of(cls, spec)
    for name in sorted(used):
        c = catalogue.get(name)
        if not c:
            out["items"][name] = {"known": False}
            continue
        prof = c.get("profession") or {}
        out["items"][name] = {
            "known": True, "id": c.get("id"), "type": c.get("type"), "icon": c.get("icon"), "use": tidy(c.get("use")),
            "profession": prof.get("name"), "skill": prof.get("skill"), "source": c.get("source"),
            "craft": craft_of(c),
        }
    # every consumable the source knows, by name: what the app shows when a recipe's name is hovered
    out["catalogue"] = {name: {"icon": c.get("icon"), "use": tidy(c.get("use")), "type": c.get("type")} for name, c in sorted(catalogue.items()) if c.get("icon") or c.get("use")}
    with open(SEED, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, sort_keys=True, ensure_ascii=False)
    print(f"wrote {os.path.relpath(SEED, ROOT)}: {len(out['specs'])} specs, {len(out['items'])} items")


def check():
    with open(SEED, encoding="utf-8") as f:
        d = json.load(f)
    problems = []
    want = [f"{c}/{s}" for c, s in specs()]
    for key in want:
        e = d["specs"].get(key)
        if e is None:
            problems.append(f"{key}: missing")
        elif not e:
            print(f"note: {key} has no consumables in its guide")
        elif "flask" not in e or "food" not in e:
            print(f"note: {key} has no {'flask' if 'flask' not in e else 'food'} group")
    unknown = sorted(n for n, i in d["items"].items() if not i.get("known"))
    crafted = sorted(n for n, i in d["items"].items() if i.get("profession"))
    by_type = {}
    for i in d["items"].values():
        by_type[i.get("type") or "?"] = by_type.get(i.get("type") or "?", 0) + 1
    print(f"{len(d['specs'])} specs, {len(d['items'])} items; with a profession named by the source: {len(crafted)}; not in the source's catalogue: {len(unknown)}")
    by_craft = {}
    for i in d["items"].values():
        by_craft[i.get("craft") or "not crafted"] = by_craft.get(i.get("craft") or "not crafted", 0) + 1
    print("made by:", ", ".join(f"{k} {v}" for k, v in sorted(by_craft.items(), key=lambda x: -x[1])))
    print("not crafted:", ", ".join(sorted(n for n, i in d["items"].items() if not i.get("craft"))))
    print("by type:", ", ".join(f"{k} {v}" for k, v in sorted(by_type.items(), key=lambda x: -x[1])))
    if unknown:
        print("note: named in a guide but not in the catalogue:", ", ".join(unknown))
    for p in problems:
        print("PROBLEM:", p)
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
        fetch(); build(); sys.exit(check())
    else:
        print(__doc__)
        sys.exit(2)
