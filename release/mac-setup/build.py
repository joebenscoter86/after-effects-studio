"""Build a private Apple Silicon setup archive, without modifying either plugin tree."""
from pathlib import Path
import argparse
import hashlib
import json
import os
import plistlib
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def run(*args):
    subprocess.run(args, check=True)


def build(out):
    out.mkdir(parents=True, exist_ok=False)
    app = out / "Comp Room Setup.app"
    mac = app / "Contents/MacOS"
    assets = app / "Contents/Resources"
    mac.mkdir(parents=True)
    assets.mkdir()
    exe = mac / "Comp Room Setup"
    identity = os.environ.get("COMP_ROOM_SIGNING_IDENTITY") or "-"
    with tempfile.TemporaryDirectory(prefix="mac-setup-") as temp:
        stage = Path(temp)
        # The normal builder refuses to overwrite existing public version numbers.
        # Use a fresh destination while retaining its inventory and privacy checks.
        (stage / "release").mkdir()
        (stage / "plugin").symlink_to(ROOT / "plugin", target_is_directory=True)
        builder = stage / "release/build-package.py"
        shutil.copyfile(ROOT / "release/build-package.py", builder)
        info = json.loads(subprocess.check_output(["python3", builder]))
        shutil.copyfile(info.pop("archive"), assets / "payload.zip")
        (assets / "build.json").write_text(json.dumps(info, sort_keys=True))
        shutil.copyfile(HERE / "install.mjs", assets / "install.mjs")
        with (app / "Contents/Info.plist").open("wb") as pl:
            plistlib.dump(dict(
                CFBundleExecutable=exe.name, CFBundleName=exe.name,
                CFBundleIdentifier="com.jbtechnology.comproom.preview.setup",
                CFBundlePackageType="APPL", CFBundleVersion="1",
                CFBundleShortVersionString="0.1.0", CFBundleIconFile="Room.icns",
                LSMinimumSystemVersion="14.0", NSHighResolutionCapable=True,
                NSPrincipalClass="NSApplication"), pl)
        run("swiftc", "-parse-as-library", "-target", "arm64-apple-macosx14.0",
            "-module-cache-path", stage / "modules", "-O", HERE / "setup.swift", "-o", exe)
        iconset = stage / "Room.iconset"
        iconset.mkdir()
        run(exe, "--icon", stage / "art.png")
        for size in (16, 32, 128, 256, 512):
            for scale in (1, 2):
                tail = "@2x" if scale == 2 else ""
                name = iconset / f"icon_{size}x{size}{tail}.png"
                run("sips", "-Z", str(size*scale), stage / "art.png", "--out", name)
        run("iconutil", "-c", "icns", iconset, "--output", assets / "Room.icns")
    options = ["--timestamp"] if identity != "-" else []
    run("codesign", "--force", "--sign", identity, "--options", "runtime", *options, app)
    run("codesign", "--verify", "--strict", "--deep", app)
    archive = out / "comp-room-setup.zip"
    run("ditto", "-c", "-k", "--keepParent", "--norsrc", app, archive)
    report = {"archive": archive.name, "sha256": hashlib.sha256(archive.read_bytes()).hexdigest(),
              "payload": info["archive_sha256"], "files": info["file_count"],
              "signing": "ad hoc" if identity == "-" else "configured identity", "notarized": False}
    (out / "setup.json").write_text(json.dumps(report, indent=2)+"\n")
    print(json.dumps(report))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New private output directory")
    build(parser.parse_args().output.resolve())
