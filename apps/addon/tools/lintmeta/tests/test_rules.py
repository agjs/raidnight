"""Each rule passes its clean fixture and catches its broken one."""

import contextlib
import io
import tempfile
import unittest
from pathlib import Path

import cli
import docs
from registry import RULES
from runner import run

FIXTURES = Path(__file__).resolve().parent / "fixtures"
WORKFLOW_RULES = ("ci-runs-gate", "actions-pinned", "downloads-checksummed")

# rule -> (path, line, part of the message) of everything its failing fixture must report
UTIL = "Features/Loot/Loot.utils.lua"
TEXT = "Core/Text/Text.utils.lua"
TOC = "RaidNight.toc"
CI = "../../.github/workflows/ci.yml"
EXPECTED = {
    "one-concern-per-file": [
        ("Features/Loot/Desk.lua", 1, "expected"),
        ("Features/Loot/Roll.utils.lua", 1, "expected"),
        ("Widgets/Loot/Loot.utils.lua", 1, "expected"),
        ("Core/Helper.utils.lua", 1, "expected"),
        ("Core/Json/Json.helpers.lua", 1, "expected"),
    ],
    "file-length": [
        (UTIL, 301, "301 lines"),
        ("Features/Loot/Loot.utils.test.lua", 401, "401 lines"),
        ("tools/test.lua", 301, "301 lines"),
    ],
    "function-length": [(UTIL, 1, "41 lines"), (UTIL, 42, "42 lines")],
    "identifier-length": [(UTIL, 1, "'a'"), (UTIL, 2, "'f'"), (UTIL, 3, "'b'"), (UTIL, 4, "'c'"),
                          (UTIL, 5, "'k'"), (UTIL, 5, "'v'")],
    "layer-dependencies": [
        (TEXT, 3, "higher layer"),
        (UTIL, 3, "internal to Features.Plan"),
        (UTIL, 4, "'Plan' is not"),
        ("Features/Plan/Plan.utils.lua", 2, "belongs to another feature"),
    ],
    "toc-load-order": [
        (TOC, 5, "Core/Namespace must be loaded first"),
        (TOC, 7, "not together"),
        (TOC, 9, "is a test"),
        (TOC, 10, "does not exist"),
        (TOC, 11, "listed twice"),
        (TOC, 1, "Text.utils.lua is not listed"),
        (TOC, 1, "dependency cycle"),
    ],
    "sibling-test-exists": [
        (UTIL, 1, "Loot.utils.test.lua"),
        ("UI/Views/Views.ui.lua", 1, "Views.ui.test.lua"),
        ("Core/Store/Store.service.lua", 1, "Store.service.test.lua"),
    ],
    "no-inline-suppression": [
        (UTIL, 1, "suppression"), (UTIL, 2, "suppression"), (UTIL, 3, "suppression"),
        ("Features/Loot/Loot.utils.test.lua", 1, "suppression"),
        ("tools/test.lua", 1, "suppression"),
    ],
    "version-parity": [
        ("Core/Namespace/Namespace.service.lua", 3, "1.2.4"),
        ("CHANGELOG.md", 3, "1.2.2"),
    ],
    "ci-runs-gate": [
        (CI, 4, "never runs ./check.sh"), (CI, 20, "runs luacheck"), (CI, 21, "runs luajit"),
        (CI, 22, "runs stylua"),
    ],
    "actions-pinned": [(CI, 10, "checkout@v4"), (CI, 22, "setup-bun@main")],
    "downloads-checksummed": [(CI, 13, "sha256sum")],
}


def root_of(rule, outcome):
    tree = FIXTURES / rule / outcome
    return tree / "apps" / "addon" if rule in WORKFLOW_RULES or rule == "complete" else tree


def rule_named(name):
    return next(rule for rule in RULES if rule.name == name)


class RuleFixtures(unittest.TestCase):
    def test_every_rule_has_fixtures(self):
        self.assertEqual(sorted(EXPECTED), sorted(rule.name for rule in RULES))
        for name in EXPECTED:
            for outcome in ("pass", "fail"):
                self.assertTrue((FIXTURES / name / outcome).is_dir(), f"{name}/{outcome}")

    def test_passing_fixtures(self):
        for rule in RULES:
            with self.subTest(rule.name):
                self.assertEqual(run(root_of(rule.name, "pass"), [rule]), [])

    def test_failing_fixtures(self):
        for name, expected in EXPECTED.items():
            with self.subTest(name):
                found = run(root_of(name, "fail"), [rule_named(name)])
                self.assertEqual({item.rule for item in found}, {name})
                for path, line, part in expected:
                    # addon-release.yml mirrors ci.yml apart from the job name, so ci.yml stands for both
                    self.assertTrue(
                        any(item.path == path and item.line == line and part in item.message for item in found),
                        f"{path}:{line} {part!r} not in {found}",
                    )

    def test_complete_tree_passes_every_rule(self):
        self.assertEqual(run(root_of("complete", "pass")), [])


class Docs(unittest.TestCase):
    def check_docs(self, root):
        with contextlib.redirect_stdout(io.StringIO()):
            return cli.main(["--root", str(root), "--check-docs"])

    def test_check_docs_detects_missing_and_stale(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            self.assertEqual(self.check_docs(root), 1)
            docs.write(root)
            self.assertEqual(self.check_docs(root), 0)
            (root / docs.RULES_FILE).write_text(docs.render() + "stale\n", encoding="utf-8")
            self.assertEqual(self.check_docs(root), 1)


class Registry(unittest.TestCase):
    def test_names_are_unique_and_descriptions_one_line(self):
        names = [rule.name for rule in RULES]
        self.assertEqual(len(names), len(set(names)))
        for rule in RULES:
            self.assertRegex(rule.name, r"^[a-z]+(-[a-z]+)*$")
            self.assertTrue(rule.description.strip())
            self.assertEqual(len(rule.description.splitlines()), 1, rule.name)


if __name__ == "__main__":
    unittest.main()
