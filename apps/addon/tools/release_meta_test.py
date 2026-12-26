#!/usr/bin/env python3
"""Tests for tools/release_meta.py. Run: python3 tools/release_meta_test.py"""
import io
import json
import sys
import unittest
from contextlib import redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import release_meta  # noqa: E402
from release_meta import Release, ReleaseError  # noqa: E402

TOC = "## Interface: 16001, 16002, 16100, 16001\n## Title: Raid Night\n## Version: 0.2.0\n## X-License: MIT\n\nInit.lua\n"
CHANGELOG = """# Changelog

## [Unreleased]

## [0.2.0] - 2027-01-10

### Added

- Second thing.

## [0.1.0] - 2026-12-26

### Added

- First thing.

[Unreleased]: https://example.invalid/compare
[0.1.0]: https://example.invalid/0.1.0
"""


class TagTest(unittest.TestCase):
    def test_a_plain_tag_is_a_release(self):
        self.assertEqual(release_meta.parse_tag("addon-v0.1.0"), Release("0.1.0", "release", "0.1.0"))
        self.assertFalse(release_meta.parse_tag("addon-v0.1.0").prerelease)

    def test_a_suffix_names_the_release_type(self):
        self.assertEqual(release_meta.parse_tag("addon-v1.2.3-beta"), Release("1.2.3", "beta", "1.2.3-beta"))
        self.assertEqual(release_meta.parse_tag("addon-v1.2.3-alpha.4"), Release("1.2.3", "alpha", "1.2.3-alpha.4"))
        self.assertTrue(release_meta.parse_tag("addon-v1.2.3-beta").prerelease)

    def test_other_tags_are_refused(self):
        for tag in ("v0.1.0", "addon-v0.1", "addon-v0.1.0-rc1", "addon-v0.1.0-beta-2", "addon-v0.1.0 ", "", None):
            with self.assertRaises(ReleaseError, msg=tag):
                release_meta.parse_tag(tag)

    def test_the_tag_must_name_the_version_in_the_toc(self):
        self.assertEqual(release_meta.release_for("addon-v0.2.0-beta", TOC).release_type, "beta")
        with self.assertRaisesRegex(ReleaseError, "the TOC says 0.2.0"):
            release_meta.release_for("addon-v0.3.0", TOC)


class TocTest(unittest.TestCase):
    def test_fields(self):
        fields = release_meta.toc_fields(TOC)
        self.assertEqual(fields["Version"], "0.2.0")
        self.assertEqual(fields["X-License"], "MIT")
        self.assertNotIn("Init.lua", fields)

    def test_interface_numbers_become_client_versions_once_each(self):
        self.assertEqual(release_meta.interface_versions(TOC), ["1.60.1", "1.60.2", "1.61.0"])
        self.assertEqual(release_meta.interface_versions("## Interface: 120005"), ["12.0.5"])

    def test_no_interface_line_is_an_error(self):
        for text in ("## Title: x", "## Interface: 160"):
            with self.assertRaises(ReleaseError):
                release_meta.interface_versions(text)


class ChangelogTest(unittest.TestCase):
    def test_takes_only_the_section_of_the_version(self):
        self.assertEqual(release_meta.changelog_section(CHANGELOG, "0.2.0"), "### Added\n\n- Second thing.")

    def test_the_last_section_ends_before_the_link_definitions(self):
        self.assertEqual(release_meta.changelog_section(CHANGELOG, "0.1.0"), "### Added\n\n- First thing.")

    def test_a_heading_without_brackets_or_date_is_read_too(self):
        self.assertEqual(release_meta.changelog_section("## 0.1.0\n\nText.\n", "0.1.0"), "Text.")

    def test_a_missing_or_empty_section_stops_the_release(self):
        with self.assertRaisesRegex(ReleaseError, "no section for 0.3.0"):
            release_meta.changelog_section(CHANGELOG, "0.3.0")
        with self.assertRaisesRegex(ReleaseError, "no section for 0.1"):
            release_meta.changelog_section(CHANGELOG, "0.1")
        with self.assertRaisesRegex(ReleaseError, "empty"):
            release_meta.changelog_section("## [0.3.0] - 2027-02-01\n\n## [0.2.0]\n\nText.\n", "0.3.0")


class MetadataTest(unittest.TestCase):
    def meta(self, **changes):
        meta = release_meta.build_metadata(Release("0.2.0", "beta", "0.2.0-beta.1"), "- Thing.", [7, 9])
        meta.update(changes)
        return meta

    def test_carries_what_the_upload_api_asks_for(self):
        self.assertEqual(release_meta.validate_metadata(self.meta()), {
            "changelog": "- Thing.",
            "changelogType": "markdown",
            "displayName": "Raid Night 0.2.0-beta.1",
            "gameVersions": [7, 9],
            "releaseType": "beta",
        })

    def test_bad_metadata_is_refused(self):
        bad = [
            {"changelog": " "},
            {"changelogType": "bbcode"},
            {"releaseType": "stable"},
            {"gameVersions": []},
            {"gameVersions": ["7"]},
            {"gameVersions": [7, 7]},
            {"gameVersions": [True]},
            {"gameVersions": [0]},
            {"extra": 1},
        ]
        for change in bad:
            with self.assertRaises(ReleaseError, msg=change):
                release_meta.validate_metadata(self.meta(**change))

    def test_a_dry_run_may_have_no_game_versions_yet(self):
        release_meta.validate_metadata(self.meta(gameVersions=[]), for_upload=False)


class RepositoryTest(unittest.TestCase):
    """The real TOC and CHANGELOG.md must give a release: this is what stops a tag that cannot be published."""

    def test_the_current_version_can_be_released(self):
        toc_text = release_meta.TOC.read_text(encoding="utf-8")
        version = release_meta.toc_fields(toc_text)["Version"]
        release = release_meta.release_for(f"addon-v{version}", toc_text)
        notes = release_meta.changelog_section(release_meta.CHANGELOG.read_text(encoding="utf-8"), version)
        self.assertNotIn("\n## ", "\n" + notes)
        self.assertTrue(release_meta.interface_versions(toc_text))
        release_meta.validate_metadata(release_meta.build_metadata(release, notes, [1]))

    def test_the_toc_says_what_curseforge_reads(self):
        fields = release_meta.toc_fields(release_meta.TOC.read_text(encoding="utf-8"))
        self.assertEqual(fields["X-License"], "MIT")
        self.assertEqual(fields["X-Website"], "https://raidnight.party")
        self.assertRegex(fields.get("X-Curse-Project-ID", "1"), r"^\d+$")

    def test_the_command_line_prints_github_outputs_and_json(self):
        version = release_meta.toc_fields(release_meta.TOC.read_text(encoding="utf-8"))["Version"]
        out = io.StringIO()
        with redirect_stdout(out):
            release_meta.main(["tag", f"addon-v{version}-alpha"])
        expected = [f"version={version}", "release_type=alpha", f"label={version}-alpha", "prerelease=true"]
        self.assertEqual(out.getvalue().splitlines(), expected)
        out = io.StringIO()
        with redirect_stdout(out):
            release_meta.main(["metadata", f"addon-v{version}", "--game-version-id", "12"])
        self.assertEqual(json.loads(out.getvalue())["gameVersions"], [12])
        with self.assertRaises(SystemExit):
            release_meta.main(["tag", "addon-v99.0.0"])


if __name__ == "__main__":
    unittest.main()
