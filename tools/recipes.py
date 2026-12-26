#!/usr/bin/env python3
"""What every crafting recipe makes, for the tooltips on the Crafting page. Standard library only.
Does: fetches each profession's recipe pages and builds the recipes seed.
Reads: data/raw/wowtbc-professions/. Writes: data/raw/wowtbc-professions/ (fetch, created if missing) and data/seed/recipes.json.

  python3 tools/recipes.py fetch    download each profession's page-data from wowtbc.gg and keep its recipes and
                                    the gear they make in data/raw/wowtbc-professions/
  python3 tools/recipes.py build    turn the raw files into data/seed/recipes.json
  python3 tools/recipes.py check    verify data/seed/recipes.json and print a summary; exits 1 on a problem
  python3 tools/recipes.py all      fetch, build, check

Each recipe becomes a few ready lines of text (slot, armor, stats, what it does when used), what it is made
from and the skill it needs. Run by hand; the app never calls an outside service for this.
"""
import json
import os
import re
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw", "wowtbc-professions")
SEED = os.path.join(ROOT, "data", "seed", "recipes.json")
URL = "https://wowtbc.gg/page-data/warcraftforever/professions/{slug}/page-data.json"
PROFESSIONS = [("Alchemy", "alchemy"), ("Blacksmithing", "blacksmithing"), ("Cooking", "cooking"), ("Enchanting", "enchanting"),
               ("Engineering", "engineering"), ("First Aid", "first-aid"), ("Leatherworking", "leatherworking"), ("Tailoring", "tailoring")]
PERCENT = {"crit", "hit", "dodge", "parry", "spell_crit", "spell_hit"}
TEXT = {"equip": "Equip", "use": "Use", "onhit": "Chance on hit"}


def fetch():
    os.makedirs(RAW, exist_ok=True)
    index = {"source": "wowtbc.gg profession pages (recipes and crafted gear only)", "fetched": time.strftime("%Y-%m-%d"), "files": {}}
    for name, slug in PROFESSIONS:
        url = URL.format(slug=slug)
        req = urllib.request.Request(url, headers={"User-Agent": "recipes-data-fetch"})
        with urllib.request.urlopen(req, timeout=40) as r:
            body = r.read()
        ctx = json.loads(body)["result"]["pageContext"]
        kept = {"name": name, "categories": (ctx.get("profession") or {}).get("categories") or [], "gearData": ctx.get("gearData") or []}
        with open(os.path.join(RAW, slug + ".json"), "w", encoding="utf-8") as f:
            json.dump(kept, f, indent=0, sort_keys=True, ensure_ascii=False)
        index["files"][slug + ".json"] = {"url": url, "bytes": len(body)}
        print(f"fetched {name}: {len(body)} bytes", flush=True)
        time.sleep(1)
    with open(os.path.join(RAW, "_index.json"), "w") as f:
        json.dump(index, f, indent=1, sort_keys=True)



def tidy(text):
    """The source leaves some numbers as unfilled placeholders ("Restores $o1 health"). Say it without the number:
    a later sentence that has one is dropped, and in the first the placeholder and a "by" before it go."""
    if not text or "$" not in text:
        return text
    first, *rest = re.split(r"(?<=\.)\s+", text)
    first = re.sub(r"\s+(?:by|of|to)\s+\$\w+", "", first)
    first = re.sub(r"\$\w+\s*", "", first)
    return " ".join([first] + [s for s in rest if "$" not in s]).strip()


def label(key):
    return key.replace("_", " ").capitalize()


def gear_lines(g):
    """A crafted piece of gear as the lines a game tooltip would show."""
    lines = []
    kind = " · ".join(label(x) for x in [g.get("slot"), g.get("type")] if x)
    if kind:
        lines.append(kind)
    special = g.get("special_stats") or {}
    if special.get("weapon_damage"):
        lines.append(f"{special['weapon_damage']} · speed {special.get('weapon_speed')}")
    if special.get("armor"):
        lines.append(f"{special['armor']} Armor")
    if special.get("block"):
        lines.append(f"{special['block']} Block")
    for key, value in (g.get("primary_stats") or {}).items():
        lines.append(f"+{value} {label(key)}")
    texts = []
    for key, value in (g.get("secondary_stats") or {}).items():
        base = key.rsplit("_", 1)[0]
        if isinstance(value, str):
            texts.append(f"{TEXT.get(base, label(base))}: {tidy(value)}")
        else:
            lines.append(f"+{value}{'%' if key in PERCENT else ''} {label(key)}")
    lines += texts
    other = g.get("other_stats") or {}
    if other.get("classes"):
        lines.append("Classes: " + ", ".join(other["classes"]))
    if other.get("requirement"):
        lines.append("Requires " + str(other["requirement"]))
    if other.get("min_level"):
        lines.append(f"Requires level {other['min_level']}")
    return lines


def build():
    with open(os.path.join(RAW, "_index.json")) as f:
        index = json.load(f)
    out = {"source": index["source"], "fetched": index["fetched"], "recipes": {}}
    for name, slug in PROFESSIONS:
        with open(os.path.join(RAW, slug + ".json"), encoding="utf-8") as f:
            raw = json.load(f)
        gear = {g["id"]: g for g in raw["gearData"]}
        recipes = {}
        for category in raw["categories"]:
            for r in category.get("recipes") or []:
                item = r.get("item") or {}
                g = gear.get(item.get("id"))
                lines = gear_lines(g) if g else []
                use = tidy(item.get("use") or r.get("text"))
                if use:
                    # an enchant's own sentence reads as it stands; anything else is something you use
                    lines.append(use if not item else "Use: " + " ".join(use.split()))
                count = item.get("count") or 1
                recipes[r["name"]] = {
                    "icon": item.get("icon") or r.get("icon"),
                    "rarity": (g or item).get("rarity"),
                    "kind": category.get("name"),
                    "lines": lines,
                    "makes": count if count > 1 else None,
                    "needs": [{"name": x["name"], "count": x.get("count") or 1} for x in r.get("reagents") or []],
                    "skill": (r.get("skill") or [None])[0],
                }
        out["recipes"][name] = recipes
    with open(SEED, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=0, sort_keys=True, ensure_ascii=False)
    print(f"wrote {os.path.relpath(SEED, ROOT)}: " + ", ".join(f"{k} {len(v)}" for k, v in out["recipes"].items()))


def check():
    with open(SEED, encoding="utf-8") as f:
        d = json.load(f)
    bad = 0
    for name, _ in PROFESSIONS:
        recipes = d["recipes"].get(name) or {}
        if not recipes:
            print(f"PROBLEM: no recipes for {name}")
            bad += 1
        bare = sorted(n for n, r in recipes.items() if not r["lines"] and not r["needs"])
        plain = sum(1 for r in recipes.values() if not r["lines"])
        print(f"{name}: {len(recipes)} recipes; {plain} say only what they are made from; {len(bare)} say nothing")
        if bare:
            print("  note: nothing known about: " + ", ".join(bare[:12]))
    return 1 if bad else 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd in ("fetch", "all"):
        fetch()
    if cmd in ("build", "all"):
        build()
    if cmd in ("check", "all"):
        sys.exit(check())
    if cmd not in ("fetch", "build", "check", "all"):
        print(__doc__)
        sys.exit(2)
