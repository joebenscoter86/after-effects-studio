# Comp Room Setup for Mac

Private preview for Apple silicon. Run Setup, choose **Install Comp Room**, quit and reopen ChatGPT, then select Comp Room in a new local Codex chat. To remove the preview, reopen Setup and choose **Remove Preview**. This flow needs the signed ChatGPT desktop app with Codex, network for the first install and permission to use local plugins. The installer leaves login, system tools, other plugin catalogs and project folders alone.

## Building from source

This directory contains the preview installer source. Build artifacts and signing credentials stay local. Verify the signature, notarization, ticket, extracted copy and replacement behavior for each build.

Setup looks for a running, installed or user-selected copy of the signed OpenAI desktop app with Codex. It recognizes ChatGPT Classic separately. For a missed copy, click **Choose App…** and choose the app shown by the Dock’s **Options → Show in Finder** command. Confirm the initial download, plugin discovery and one real authenticated editing task. The Apple check covers the submitted setup app. Rehearse the separate downloads under normal security settings.

## Build and rehearse

On a development Mac with Xcode, Python 3 and a built studio checkout, use a new ignored output directory. No source plugin edits or public version changes are needed.

```sh
out="$PWD/release/packages/mac-preview-v1"
python3 release/mac-setup/build.py "$out"
ditto -x -k "$out/comp-room-setup.zip" "$out/Extracted copy"
app="$out/Extracted copy/Comp Room Setup.app"
codesign --verify --deep --strict "$app"
"$app/Contents/MacOS/Comp Room Setup" --snapshot "$out/screen.png"
"$app/Contents/MacOS/Comp Room Setup" --rehearse
```

The rehearsal uses a temporary home, downloads the pinned tools twice and tests install, recheck, removal, reinstall and removal. No developer tools or separate terminal setup are needed by the creator. The build tool accepts a developer-supplied COMP_ROOM_SIGNING_IDENTITY. It never submits to Apple. For an authorized distribution build use an Apple Developer ID Application identity, then [notarize](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution), staple the accepted ticket to the app and repackage and hash that stapled app. Test a real transferred copy. Keep the launch, source and third-party reviews independent.

For a deeper test in a disposable macOS login, click Install in the app, run the following engineering check, and remove the preview with the app. The check makes a separate synthetic project in temporary storage.

```sh
"$HOME/Library/Application Support/Comp Room/Mac Preview/bin/node" release/mac-setup/check-edit.mjs
```

## Boundaries

- The system desktop app supplies the user interface. It must pass the OpenAI publisher and bundle identifier checks. Setup never executes binaries from its Resources folder. The default per-user Codex home is required.
- Setup fetches [Node 24.24.0](https://nodejs.org/download/release/v24.24.0/) and [OpenAI Codex CLI 0.166.0](https://github.com/openai/codex/releases/tag/rust-v0.166.0) from the publishers. Both Apple silicon runtime archives and executable hashes are pinned. macOS checks publisher signatures before use. The tools are private to this installation. Recheck and removal reuse verified copies. Missing or corrupt copies require a fresh download. Review release pins regularly.
- [Jellyfin FFmpeg 8.1.3-2 for macarm64](https://github.com/jellyfin/jellyfin-ffmpeg/releases/tag/v8.1.3-2) comes directly from its upstream release. The archive and both executable digests are pinned. This GPL build is not inside the setup ZIP. Preserve upstream notices and review redistribution and codec obligations before changing delivery. Setup runs a one-second H.264 and AAC probe before registration. No recordings are required.
- The installer verifies the canonical archive and its files before preparing a private variant. It adapts the display name, tool environment and skill instructions, adds a shell launcher, and checks the installed files against a receipt. Catalog name is comp-room-mac-preview. The plugin ID remains after-effects-studio. No global PATH edits. The command-line tools are available to the server and to commands using the private environment. The model still has to follow that guidance in a new chat.
- Clicking Install enables a local MCP server with the native After Effects scripting capabilities of the source plugin. Use a separate project for the first test. This flow does not sign in, open AE, close ChatGPT or change data settings. No authenticated desktop model session is implied by the automated runs.
- Existing versions require removal before replacement. A changed or missing receipt, unrelated catalog or uncertain state should be inspected before retrying. Keep user projects outside the private installation folder. No unattended updates.

## Xcode Organizer handoff

For a team that normally signs from Xcode, build a native archive alongside the existing preview. This recompiles the Swift launcher and checks that its four resources match the input bundle. Use the same checkout that produced the preview. For Direct Distribution, sign in under Xcode Settings → Apple Accounts and use a local Apple Development identity for the paid team. Set team_id to that team’s ID and build_number to a new positive build number. The archive uses development signing. Keep both it and the development ZIP private.

```sh
archive="$out/Comp Room Setup $build_number.xcarchive"
python3 release/mac-setup/archive.py "$out" "$archive" --team-id "$team_id" --build-number "$build_number"
open -a Xcode "$archive"
```

Omitting --team-id makes an ad hoc archive for local testing. Organizer reports **No Team Found in Archive** if that archive is used for Direct Distribution. **No Accounts** on a team-signed build means Xcode needs a signed-in account for the team. Resolve the account in Xcode and retry the selected build after checking whether an upload started.

In Organizer confirm the team, bundle ID, build number and method summary. Choose **Distribute App → Direct Distribution** and the paid developer team. Xcode can use [cloud-managed signing](https://developer.apple.com/help/account/certificates/cloud-managed-certificates/) where permitted. The team must have [Developer ID access](https://developer.apple.com/help/account/certificates/create-developer-id-certificates/). An Apple Development identity alone cannot sign the customer copy. Submitting for notarization sends software to Apple and requires authorization. Keep authentication in Xcode.

After acceptance, export the notarized app from Organizer and verify the exact app and the extracted ZIP. Use the expected team ID and the app path from the export. This step never submits an archive. It stops if the Developer ID signature, team, hardened runtime, identifier, archived resources, build UUIDs, attached ticket or Gatekeeper checks fail.

```sh
python3 release/mac-setup/verified-zip.py "$archive" "$exported_app" "$team_id" "$out/comp-room-private.zip"
```

Rehearse the transferred ZIP on a second Mac before sharing it further. Record any permission prompts, including those from the video tools, and confirm the first authenticated task can use the installed plugin.

Run the offline archive and signature checks with `python3 -B release/mac-setup/test-distribution.py`. These exercise the verifier’s decisions. For real exports use the system trust service and verify Apple’s ticket on the app and the extracted ZIP.

## Desktop discovery checks

Run on a Mac from the checkout root. The tests create disposable fixture bundles. Passing a real signed application path as an optional argument also tests signature verification and selection in the presence of invalid alternatives.

```sh
tmp=$(mktemp -d)
sed '/^func perform(/,$d' release/mac-setup/setup.swift > "$tmp/resolver.swift"
swiftc -parse-as-library "$tmp/resolver.swift" release/mac-setup/check-discovery.swift -o "$tmp/check"
"$tmp/check"
```

## Build 3 to 4 replacement check

Run from the worktree root on a development Mac. In a local copy of the checker, fill in the empty control and candidate pins from independently verified release records. Keep those records and hashes private. The checker refuses to run with missing pins. The checker pins the two distribution ZIPs and both executables. It runs installation scripts in a temporary profile, fetches the pinned media tools, rehearses rollback and tests a synthetic revision. It does not operate the signed-in client.

```sh
control="$HOME/comp-room-tests/previous-build"
out="$PWD/release/packages/preview-build-4"
python3 tools/studio/verify-replacement.py "$control/comp-room-setup-0.1.0-3.zip" \
  "$out/comp-room-setup-0.1.0-4.zip" "$control/upstream/node-v24.24.0-darwin-arm64/bin/node" \
  "$control/upstream/codex-aarch64-apple-darwin" "$out/checks/replace-3"
```
