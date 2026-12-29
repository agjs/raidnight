#!/usr/bin/env python3
"""Tests for tools/loot.py: python3 tools/loot_test.py"""
import copy
import json
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import loot  # noqa: E402

RAIDS = [{"key": "den", "name": "The Den", "size": 10, "bosses": [
    {"name": "Old Bear", "aliases": ["Elder Bear"]}, {"name": "The Twins"}]}]
RAW = {"den": {"fetched": "2026-01-01", "gearData": [
    {"id": 1, "name": "Bear Helm", "rarity": "epic", "slot": "head", "type": "plate", "ilvl": 60},
    {"id": 2, "name": "Twin Ring", "rarity": "epic", "slot": "finger", "ilvl": 60},
    {"id": 3, "name": "Den Shield", "rarity": "epic", "slot": "off hand", "type": "shield", "ilvl": 60},
], "loot": [{"bosses": [
    {"name": "Elder Bear", "items": [1]}, {"name": "The Twins", "items": [2]}, {"name": "Trash", "items": [3]},
]}]}}


def addition(item_id, name, where, **more):
    base = {"id": item_id, "name": name, "raid": "den", "from": where, "slot": "quest", "quality": "epic",
            "source": "a guide", "confidence": "confirmed"}
    base.update(more)
    return base


ADDITIONS = {"items": [
    addition(10, "Bear Head", "Old Bear", faction="horde"),
    addition(11, "Bear Bag", "Old Bear", slot="bag", type="18 slot", quality="uncommon"),
    addition(12, "Plans: Den Blade", "Trash", slot="recipe", use="Teaches you how to make a Den Blade."),
    addition(13, "Old Leaf", "Any boss", classes=["priest", "druid"], min_level=60),
    addition(2, "Twin Ring", "Old Bear"),
], "not_loot": [{"id": 99, "name": "Crystal", "why": "disenchanting"}, {"id": 98, "name": "Dust", "why": "same"}]}


class BuildSeed(unittest.TestCase):
    def setUp(self):
        self.seed = loot.build_seed(RAIDS, RAW, ADDITIONS)
        self.raid = self.seed["raids"][0]

    def test_keeps_what_is_not_gear(self):
        items = self.seed["items"]
        self.assertEqual(items["11"]["slot"], "bag")
        self.assertEqual(items["11"]["type"], "18 slot")
        self.assertEqual(items["11"]["classes"], sorted(loot.CLASSES))
        self.assertEqual(items["10"]["faction"], "horde")
        self.assertNotIn("faction", items["11"])
        self.assertEqual(items["12"]["stats"]["secondary_stats"]["use_1"], "Teaches you how to make a Den Blade.")
        self.assertEqual(items["10"]["added"], {"source": "a guide", "confidence": "confirmed"})

    def test_a_restricted_item_names_its_classes(self):
        leaf = self.seed["items"]["13"]
        self.assertEqual(leaf["classes"], ["druid", "priest"])
        self.assertEqual(leaf["stats"]["other_stats"], {"classes": ["Priest", "Druid"], "min_level": 60})

    def test_additions_join_their_boss_after_the_source_items(self):
        bear = self.raid["bosses"][0]
        self.assertEqual(bear["items"], [1, 10, 11, 2])
        self.assertEqual(self.raid["bosses"][1]["items"], [2])

    def test_groups_keep_the_source_items_and_trash_is_last(self):
        self.assertEqual(self.raid["other_drops"], [
            {"name": "Any boss", "items": [13]}, {"name": "Trash", "items": [3, 12]}])

    def test_the_loot_page_wins_for_an_item_it_describes(self):
        ring = self.seed["items"]["2"]
        self.assertEqual(ring["slot"], "finger")
        self.assertNotIn("added", ring)

    def test_every_listed_item_has_details(self):
        listed = {i for group in self.raid["bosses"] + self.raid["other_drops"] for i in group["items"]}
        self.assertEqual(listed, {int(i) for i in self.seed["items"]})

    def test_not_loot_ids_are_sorted(self):
        self.assertEqual(self.seed["not_loot"], [98, 99])

    def test_the_same_input_gives_the_same_file(self):
        again = loot.build_seed(copy.deepcopy(RAIDS), copy.deepcopy(RAW), copy.deepcopy(ADDITIONS))
        dump = lambda seed: json.dumps(seed, ensure_ascii=False, indent=1, sort_keys=True)
        self.assertEqual(dump(self.seed), dump(again))


class Additions(unittest.TestCase):
    def test_the_kept_file_has_no_problems(self):
        self.assertEqual(loot.addition_problems(loot.load_additions(), loot.load_raids()), [])

    def test_problems_are_named(self):
        bad = {"items": [addition(1, "Stray", "Nobody"), addition(2, "Vague", "Trash", confidence="maybe"),
                         addition(3, "Odd", "Old Bear", faction="neutral", classes=["monk"])]}
        problems = loot.addition_problems(bad, RAIDS)
        self.assertEqual(len(problems), 4)
        self.assertIn("neither a boss of den", problems[0])

    def test_the_seed_in_the_repository_is_what_build_writes(self):
        raw_dir = loot.RAW
        if not os.path.isdir(raw_dir):
            self.skipTest("data/raw/wowtbc is not fetched")
        raids = loot.load_raids()
        raw = {}
        for raid in raids:
            with open(os.path.join(raw_dir, raid["key"] + ".json")) as f:
                raw[raid["key"]] = json.load(f)
        with open(loot.SEED) as f:
            kept = json.load(f)
        self.assertEqual(loot.build_seed(raids, raw, loot.load_additions()), kept)


if __name__ == "__main__":
    unittest.main()
