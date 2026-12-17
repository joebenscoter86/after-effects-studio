"""Check the Organizer export and a round-trip copy before creating a private ZIP."""
import argparse
import hashlib
import os
import plistlib
import re
import subprocess
import tempfile
from pathlib import Path

NAME = "Comp Room Setup"


def verify(app, reference, team):
    if app.is_symlink() or not app.is_dir():
        raise SystemExit("Choose the exported app bundle.")
    subprocess.run(["codesign", "--verify", "--strict", "--deep", app], check=True)
    details = subprocess.check_output(["codesign", "-dv", "--verbose=4", app],
                                      stderr=subprocess.STDOUT, text=True)
    if "\nAuthority=Developer ID Application:" not in details:
        raise SystemExit("Developer ID Application signature missing. No ZIP created.")
    # codesign also prints "Executable Segment flags" later in verbose output.
    flags = re.search(r"^CodeDirectory .*?\bflags=0x[\da-fA-F]+\(([^)]*)\)", details, re.MULTILINE)
    if (f"TeamIdentifier={team}" not in details.splitlines()
            or not flags or "runtime" not in flags[1].split(",")):
        raise SystemExit("Unexpected developer team or missing hardened runtime.")
    info = plistlib.loads((app / "Contents/Info.plist").read_bytes())
    if info.get("CFBundleIdentifier") != "com.jbtechnology.comproom.preview.setup":
        raise SystemExit("Unexpected application identifier.")
    # Rebuilding just the version metadata can leave the executable UUID unchanged.
    original = plistlib.loads((reference / "Contents/Info.plist").read_bytes())
    for key in ("CFBundleIdentifier", "CFBundleShortVersionString", "CFBundleVersion"):
        if not original.get(key) or original[key] != info.get(key):
            raise SystemExit("Different archived build metadata: " + key)
    for file in ["payload.zip", "install.mjs", "build.json", "Room.icns"]:
        path = Path("Contents/Resources") / file
        if (reference / path).read_bytes() != (app / path).read_bytes():
            raise SystemExit("Different installer resource " + file)
    def uuids(bundle):
        data = subprocess.check_output(["xcrun", "dwarfdump", "--uuid",
                                        bundle / "Contents/MacOS" / NAME], text=True)
        return set(re.findall(r"UUID: ([A-Fa-f0-9-]+) ", data))
    expected = uuids(reference)
    if not expected or expected != uuids(app):
        raise SystemExit("Different build of the setup executable.")
    subprocess.run(["xcrun", "stapler", "validate", app], check=True)
    subprocess.run(["spctl", "--assess", "--type", "execute", "--verbose=2", app], check=True)


def package(archive, app, team, output):
    if output.exists() or output.suffix != ".zip":
        raise SystemExit("Choose a new ZIP path.")
    reference = archive / "Products/Applications" / (NAME + ".app")
    verify(app, reference, team)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        path = Path(temp)
        candidate = path / "candidate.zip"
        subprocess.run(["ditto", "-c", "-k", "--keepParent", app, candidate], check=True)
        subprocess.run(["ditto", "-x", "-k", candidate, path / "copy"], check=True)
        verify(path / "copy" / app.name, reference, team)
        os.link(candidate, output)
        print(hashlib.sha256(output.read_bytes()).hexdigest(), output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("app", type=Path)
    parser.add_argument("team", help="Expected Apple Developer Team ID")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    package(args.archive, args.app, args.team, args.output)
