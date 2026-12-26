#!/usr/bin/env python3
"""Tests for tools/publish.py with the network replaced. Run: python3 tools/publish_test.py"""
import argparse
import io
import json
import sys
import tempfile
import unittest
import zipfile
from contextlib import redirect_stdout
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).parent))
import publish  # noqa: E402
import release_meta  # noqa: E402
from release_meta import ReleaseError  # noqa: E402

TOC_TEXT = release_meta.TOC.read_text(encoding="utf-8")
VERSION = release_meta.toc_fields(TOC_TEXT)["Version"]
TAG = f"addon-v{VERSION}"
WANTED = release_meta.interface_versions(TOC_TEXT)
TOKEN = "a-token-that-must-never-be-printed"


def make_zip(folder, name, files):
    path = Path(folder) / name
    with zipfile.ZipFile(path, "w") as archive:
        for inner, text in files.items():
            archive.writestr(inner, text)
    return path


class PublishTest(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        files = {"RaidNight/RaidNight.toc": TOC_TEXT, "RaidNight/Init.lua": ""}
        self.zip = make_zip(self.folder.name, f"RaidNight-{VERSION}.zip", files)

    def run_publish(self, token, responses, **options):
        """Runs publish.run with `request` replaced; returns (what it printed, the calls it made)."""
        calls = []

        def fake(url, sent_token, data=None, content_type=None):
            calls.append((url, sent_token, data, content_type))
            return responses[len(calls) - 1]

        args = argparse.Namespace(**{"tag": TAG, "zip": self.zip, "project": "1906900", "dry_run": False, **options})
        out = io.StringIO()
        with mock.patch.object(publish, "request", fake), redirect_stdout(out):
            publish.run(args, token)
        return out.getvalue(), calls

    def test_picks_every_id_of_a_wanted_version_and_reports_the_unknown(self):
        available = [{"id": 1, "name": "1.60.1"}, {"id": 2, "name": "1.60.1"}, {"id": 3, "name": "12.0.0"}]
        ids, unknown = publish.pick_game_versions(available, ["1.60.1", "1.61.0", "1.60.1"])
        self.assertEqual(ids, [1, 2])
        self.assertEqual(unknown, ["1.61.0"])

    def test_multipart_holds_both_fields(self):
        fields = {"metadata": (None, b"{}", None), "file": ("a.zip", b"PK", "application/zip")}
        body, content_type = publish.multipart(fields)
        boundary = content_type.split("boundary=")[1]
        self.assertTrue(content_type.startswith("multipart/form-data; boundary="))
        self.assertIn(b'Content-Disposition: form-data; name="metadata"\r\n\r\n{}\r\n', body)
        self.assertIn(b'name="file"; filename="a.zip"\r\nContent-Type: application/zip\r\n\r\nPK\r\n', body)
        self.assertTrue(body.endswith(f"--{boundary}--\r\n".encode()))

    def test_the_zip_must_be_the_addon_of_this_version(self):
        publish.check_zip(self.zip, VERSION)
        stale = TOC_TEXT.replace(f"## Version: {VERSION}", "## Version: 0.0.1")
        cases = [
            ("RaidNight-9.9.9.zip", {"RaidNight/RaidNight.toc": TOC_TEXT}),
            (f"RaidNight-{VERSION}.zip", {"RaidNight/RaidNight.toc": TOC_TEXT, "README.md": "outside the folder"}),
            (f"RaidNight-{VERSION}.zip", {"RaidNight/Init.lua": ""}),
            (f"RaidNight-{VERSION}.zip", {"RaidNight/RaidNight.toc": stale}),
        ]
        for name, files in cases:
            with tempfile.TemporaryDirectory() as folder, self.assertRaises(ReleaseError, msg=str(files)):
                publish.check_zip(make_zip(folder, name, files), VERSION)

    def test_a_project_id_in_the_toc_must_be_the_one_uploaded_to(self):
        self.assertIsNone(publish.check_project("## Version: 1.0.0", "1906900"))
        self.assertEqual(publish.check_project("## X-Curse-Project-ID: 1906900", "1906900"), "1906900")
        with self.assertRaises(ReleaseError):
            publish.check_project("## X-Curse-Project-ID: 111", "1906900")

    def test_a_dry_run_without_a_token_asks_nothing_and_sends_nothing(self):
        printed, calls = self.run_publish("", [], dry_run=True, project="")
        self.assertEqual(calls, [])
        shown = json.loads(printed[printed.index("{"):printed.rindex("}") + 1])
        self.assertEqual(shown["metadata"]["gameVersions"], [])
        self.assertEqual(shown["game versions wanted"], WANTED)

    def test_a_dry_run_with_a_token_looks_the_ids_up_and_uploads_nothing(self):
        printed, calls = self.run_publish(TOKEN, [[{"id": 41, "name": WANTED[0]}]], dry_run=True)
        self.assertEqual([call[0] for call in calls], ["https://wow.curseforge.com/api/game/versions"])
        shown = json.loads(printed[printed.index("{"):printed.rindex("}") + 1])
        self.assertEqual(shown["metadata"]["gameVersions"], [41])
        self.assertNotIn(TOKEN, printed)

    def test_an_upload_sends_the_metadata_and_the_zip_to_the_project(self):
        versions = [{"id": 41, "name": WANTED[0]}, {"id": 5, "name": "12.0.0"}]
        printed, calls = self.run_publish(TOKEN, [versions, {"id": 777}])
        url, token, body, content_type = calls[1]
        self.assertEqual(url, "https://wow.curseforge.com/api/projects/1906900/upload-file")
        self.assertEqual(token, TOKEN)
        self.assertTrue(content_type.startswith("multipart/form-data; boundary="))
        meta = json.loads(body.split(b'name="metadata"\r\n\r\n')[1].split(b"\r\n--")[0])
        self.assertEqual(meta["gameVersions"], [41])
        self.assertEqual(meta["releaseType"], "release")
        self.assertEqual(meta["displayName"], f"Raid Night {VERSION}")
        self.assertIn(self.zip.read_bytes(), body)
        self.assertIn("file 777", printed)
        self.assertNotIn(TOKEN, printed)

    def test_nothing_is_uploaded_when_it_cannot_be_right(self):
        with self.assertRaisesRegex(ReleaseError, "CF_API_KEY"):
            self.run_publish("", [])
        with self.assertRaisesRegex(ReleaseError, "lists none"):
            self.run_publish(TOKEN, [[{"id": 5, "name": "12.0.0"}]])
        with self.assertRaisesRegex(ReleaseError, "number"):
            self.run_publish(TOKEN, [], project="12a")
        with self.assertRaisesRegex(ReleaseError, "--project"):
            self.run_publish(TOKEN, [[{"id": 41, "name": WANTED[0]}]], project="")


if __name__ == "__main__":
    unittest.main()
