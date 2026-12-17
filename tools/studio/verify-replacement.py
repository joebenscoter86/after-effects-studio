#!/usr/bin/env python3
"""Rehearse the two signed Setup installers' local registration scripts in a temporary home."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
APP = "Comp Room Setup.app"
# Run only the already verified private releases and the matching preview tools.
PINS = {
    "control": "",
    "candidate": "",
    "node": "83f766c7d54f39f0f8f99bf6ae4364c1db505399c2fb270155d3d975d2789c37",
    "cli": "39acf979729dd290f9a24ee38b2914e036c91b65952872e28ae2a6b88a7db7c1",
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def check(value, label):
    if not value:
        raise RuntimeError(label)


def run(*args, **kwargs):
    return subprocess.run(args, check=True, **kwargs)


def main(args):
    for key, expected in PINS.items():
        check(expected, "Set the trusted release SHA-256 locally for " + key)
        check(digest(getattr(args, key)) == expected, "Unexpected " + key)
    out = args.output.resolve()
    out.mkdir(mode=0o700, parents=True, exist_ok=False)
    node, cli = args.node.resolve(), args.cli.resolve()
    with tempfile.TemporaryDirectory(prefix="Comp Room replacement ") as temp:
        home = Path(temp).resolve()
        state = home / ".codex"
        install = home / "Library/Application Support/Comp Room/Mac Preview"
        project = home / "Preserved project"
        project.mkdir()
        proof = project / "source.txt"
        proof.write_text("keep this project")
        env = dict(HOME=str(home), CODEX_HOME=str(state), TMPDIR=str(home),
                   PATH="/usr/bin:/bin:/usr/sbin:/sbin", LANG="en_US.UTF-8")
        def execute(*argv):
            return subprocess.run(argv, cwd=home, env=env, timeout=450, capture_output=True, text=True)

        def extract(zipfile, label):
            dest = home / label
            run("/usr/bin/ditto", "-x", "-k", zipfile.resolve(), dest)
            app = dest / APP
            run("/usr/bin/codesign", "--verify", "--deep", "--strict", app)
            run("/usr/sbin/spctl", "--assess", "--type", "execute", app)
            resources = app / "Contents/Resources"
            payload = json.loads((resources / "build.json").read_text())["archive_sha256"]
            check(payload == digest(resources / "payload.zip"), "Unexpected payload")
            return resources / "install.mjs", payload

        old, new = extract(args.control, "control"), extract(args.candidate, "candidate")
        check(old[1] != new[1], "Use two different payloads")
        receipt = install / "receipt.json"

        def step(bundle, op, collision=False):
            script, identity = bundle
            before = digest(receipt) if receipt.exists() else None
            result = execute(node, script, op, cli)
            if collision:
                check(result.returncode != 0 and "A different version is installed" in result.stderr,
                      "A different payload must request removal first")
                check(before and digest(receipt) == before, "Refusal changed the receipt")
            else:
                check(result.returncode == 0, result.stderr)
                if op == "install":
                    check(json.loads(receipt.read_text())["archive"] == identity, "Wrong archive installed")
                else:
                    check(not install.exists(), "Private preview was left behind")
            check(proof.read_text() == "keep this project", "Project changed")
            print(identity[:12], op, "refused with original receipt intact" if collision else "passed", flush=True)

        step(old, "install")
        step(new, "install", collision=True)
        step(old, "install")
        step(old, "remove")
        step(new, "install")
        step(new, "install")
        version = json.loads(receipt.read_text())["version"]
        cache = state / "plugins/cache/comp-room-mac-preview/after-effects-studio" / version
        check(cache.resolve().is_relative_to(state), "Unexpected cache location")
        result = execute("/usr/bin/sandbox-exec", "-f", ROOT/"plugin/runtime/tests/no-osascript.sb",
                         node, ROOT/"plugin/tests/smoke.mjs", "--plugin-root", cache,
                         "--output", out/"smoke")
        check(result.returncode == 0, result.stderr[-500:])
        print("Installed candidate smoke passed", flush=True)
        result = execute(install/"bin/node", ROOT/"release/mac-setup/check-edit.mjs")
        check(result.returncode == 0, result.stderr[-500:])
        print(result.stdout.split(" passed in")[0], "passed", flush=True)
        step(new, "remove")
        step(old, "install")
        step(old, "remove")
        print("Rollback and project preservation passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("control", "candidate", "node", "cli", "output"):
        parser.add_argument(name, type=Path)
    main(parser.parse_args())
