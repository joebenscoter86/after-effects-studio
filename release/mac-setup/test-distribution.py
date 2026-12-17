"""Offline checks for Mac preview signing and Organizer handoff."""
import importlib.util
from pathlib import Path
import plistlib
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import archive

spec = importlib.util.spec_from_file_location("exporter", Path(__file__).with_name("verified-zip.py"))
exporter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(exporter)

TEAM = "TEAM000001"
DETAILS = f"""CodeDirectory v=20500 size=723 flags=0x10000(runtime) hashes=11+7 location=embedded
Executable Segment flags=0x1
Authority=Developer ID Application: Example
TeamIdentifier={TEAM}
"""


class DistributionTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.app = self.base / "App.app"
        self.reference = self.base / "Archive.app"
        self.info = dict(CFBundleIdentifier="com.jbtechnology.comproom.preview.setup",
                         CFBundleShortVersionString="0.1", CFBundleVersion="1",
                         LSMinimumSystemVersion="14.0")
        for app in (self.app, self.reference):
            directory = app / "Contents"
            (directory / "Resources").mkdir(parents=True)
            (directory / "Info.plist").write_bytes(plistlib.dumps(self.info))
            for name in archive.RESOURCES:
                (directory / "Resources" / name).write_bytes(name.encode())

    def test_team_is_explicit_and_build_number_is_distinct(self):
        for key in (None, TEAM):
            root = self.base / str(key)
            root.mkdir()
            project = archive.project(root, self.app / "Contents", key, 2)
            graph = plistlib.loads((project / "project.pbxproj").read_bytes())["objects"]
            settings = next(o["buildSettings"] for o in graph.values() if o.get("buildSettings"))
            self.assertEqual(settings.get("DEVELOPMENT_TEAM"), key)
            self.assertEqual(settings["CODE_SIGN_IDENTITY"], "Apple Development" if key else "-")
            self.assertEqual(plistlib.loads((root / "Info.plist").read_bytes())["CFBundleVersion"], "2")

    def check(self, details=DETAILS, team=TEAM):
        with patch.object(exporter.subprocess, "check_output", side_effect=[
                details, "UUID: 00112233 (arm64)", "UUID: 00112233 (arm64)"]), \
                patch.object(exporter.subprocess, "run") as run:
            exporter.verify(self.app, self.reference, team)
            self.assertEqual([call.args[0][0] for call in run.call_args_list],
                             ["codesign", "xcrun", "spctl"])
            self.assertTrue(all(c.kwargs["check"] for c in run.call_args_list))

    def test_runtime_is_read_from_code_directory(self):
        self.check()
        with self.assertRaisesRegex(SystemExit, "hardened runtime"):
            self.check(DETAILS.replace("0x10000(runtime)", "0x0(none)").replace("0x1\n", "0x1(runtime)\n"))

    def test_developer_and_wrong_team_cannot_pass(self):
        with self.assertRaisesRegex(SystemExit, "Developer ID Application"):
            self.check(DETAILS.replace("Developer ID Application", "Apple Development"))
        with self.assertRaisesRegex(SystemExit, "team"):
            self.check(team="TEAM000002")

    def test_same_binary_with_different_version_cannot_pass(self):
        (self.app / "Contents/Info.plist").write_bytes(
            plistlib.dumps({**self.info, "CFBundleVersion": "2"}))
        with self.assertRaisesRegex(SystemExit, "CFBundleVersion"):
            self.check()


if __name__ == "__main__":
    unittest.main()
