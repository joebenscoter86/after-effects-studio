"""Build a local Organizer archive from the tested preview resources. No Apple upload."""
import argparse
from pathlib import Path
import plistlib
import re
import shutil
import subprocess
import tempfile

NAME = "Comp Room Setup"
HERE = Path(__file__).resolve().parent
RESOURCES = ["Room.icns", "install.mjs", "build.json", "payload.zip"]


def project(directory, bundle, team, build_number):
    # Use a native application target so Xcode creates its own platform metadata
    # and debug symbols. Direct Distribution requires a team-signed archive.
    objects = {}

    def obj(isa, **values):
        key = f"{len(objects)+1:024X}"
        objects[key] = dict(isa=isa, **values)
        return key

    def configurations(settings):
        release = obj("XCBuildConfiguration", name="Release", buildSettings=settings)
        return obj("XCConfigurationList", buildConfigurations=[release],
                   defaultConfigurationIsVisible="0", defaultConfigurationName="Release")

    refs = []
    sources = []
    assets = []
    for name in ["setup.swift", *RESOURCES]:
        swift = name == "setup.swift"
        src = HERE / name if swift else bundle / "Resources" / name
        shutil.copyfile(src, directory / name)
        ref = obj("PBXFileReference", lastKnownFileType="sourcecode.swift" if swift else "file",
                  path=name, sourceTree="<group>")
        refs.append(ref)
        (sources if swift else assets).append(obj("PBXBuildFile", fileRef=ref))
    info = plistlib.loads((bundle / "Info.plist").read_bytes())
    info["LSApplicationCategoryType"] = "public.app-category.video"
    if build_number is not None:
        info["CFBundleVersion"] = str(build_number)
    (directory / "Info.plist").write_bytes(plistlib.dumps(info))
    product = obj("PBXFileReference", explicitFileType="wrapper.application",
                  path=NAME + ".app", sourceTree="BUILT_PRODUCTS_DIR")
    products = obj("PBXGroup", name="Products", children=[product], sourceTree="<group>")
    group = obj("PBXGroup", children=[*refs, products], sourceTree="<group>")
    phases = [obj("PBX" + kind + "BuildPhase", files=files, buildActionMask="2147483647",
                  runOnlyForDeploymentPostprocessing="0")
              for kind, files in [("Sources", sources), ("Frameworks", []), ("Resources", assets)]]
    settings = dict(PRODUCT_NAME=NAME, PRODUCT_BUNDLE_IDENTIFIER=info["CFBundleIdentifier"],
                    INFOPLIST_FILE="Info.plist", ARCHS="arm64", SDKROOT="macosx",
                    SUPPORTED_PLATFORMS="macosx", ALWAYS_SEARCH_USER_PATHS="NO",
                    MACOSX_DEPLOYMENT_TARGET=info["LSMinimumSystemVersion"],
                    ENABLE_HARDENED_RUNTIME="YES", CODE_SIGN_STYLE="Automatic",
                    CODE_SIGN_IDENTITY="-", ENABLE_APP_SANDBOX="NO", SWIFT_VERSION="5.0",
                    SWIFT_OPTIMIZATION_LEVEL="-O", SWIFT_COMPILATION_MODE="wholemodule",
                    DEBUG_INFORMATION_FORMAT="dwarf-with-dsym", SKIP_INSTALL="NO")
    if team:
        settings.update(DEVELOPMENT_TEAM=team, CODE_SIGN_IDENTITY="Apple Development")
    target = obj("PBXNativeTarget", name=NAME, productName=NAME, productReference=product,
                 productType="com.apple.product-type.application", buildPhases=phases,
                 buildConfigurationList=configurations(settings), buildRules=[], dependencies=[])
    root = obj("PBXProject", buildConfigurationList=configurations({}), mainGroup=group,
               productRefGroup=products, targets=[target], compatibilityVersion="Xcode 14.0",
               developmentRegion="en", knownRegions=["en", "Base"], projectDirPath="",
               projectRoot="", attributes={"LastUpgradeCheck": "1600"})
    path = directory / "Setup.xcodeproj"
    path.mkdir()
    (path / "project.pbxproj").write_bytes(plistlib.dumps(dict(
        archiveVersion="1", objectVersion="56", classes={}, objects=objects, rootObject=root)))
    return path


def archive(source, output, team=None, build_number=None):
    if team is not None and not re.fullmatch("[A-Z0-9]{10}", team):
        raise SystemExit("Supply the ten-character Apple developer team ID")
    if build_number is not None and build_number < 1:
        raise SystemExit("Use a positive build number")
    if output.exists() or output.suffix != ".xcarchive":
        raise SystemExit("Use a new .xcarchive path")
    app = source / (NAME + ".app")
    subprocess.run(["codesign", "--verify", "--strict", "--deep", app], check=True)
    bundle = app / "Contents"
    if (HERE / "install.mjs").read_bytes() != (bundle / "Resources/install.mjs").read_bytes():
        raise SystemExit("Rebuild the preview to match the current installer")
    with tempfile.TemporaryDirectory(prefix="studio-archive-") as scratch:
        temp = Path(scratch)
        path = project(temp, bundle, team, build_number)
        result = temp / "Setup.xcarchive"
        subprocess.run(["xcodebuild", "-quiet", "-project", path, "-scheme", NAME,
                        "-destination", "generic/platform=macOS", "-configuration", "Release",
                        "-derivedDataPath", temp / "DerivedData", "-archivePath", result,
                        "-disableAutomaticPackageResolution", "archive"], cwd=temp, check=True)
        product = result / "Products/Applications" / app.name
        subprocess.run(["codesign", "--verify", "--strict", "--deep", product], check=True)
        metadata = plistlib.loads((result / "Info.plist").read_bytes())["ApplicationProperties"]
        if team and metadata.get("Team") != team:
            raise SystemExit("Archive did not use the requested development team")
        if build_number is not None and metadata["CFBundleVersion"] != str(build_number):
            raise SystemExit("Unexpected archive build number")
        for name in RESOURCES:
            part = Path("Resources") / name
            if (product / "Contents" / part).read_bytes() != (bundle / part).read_bytes():
                raise SystemExit("Different archived resource " + name)
        output.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(result, output)
        print(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("preview", type=Path, help="Directory from build.py")
    parser.add_argument("output", type=Path, help="New .xcarchive path")
    parser.add_argument("--team-id", help="Local Apple Development team for Direct Distribution")
    parser.add_argument("--build-number", type=int, help="Unique positive build number for Organizer")
    args = parser.parse_args()
    archive(args.preview.resolve(), args.output.resolve(), args.team_id, args.build_number)
