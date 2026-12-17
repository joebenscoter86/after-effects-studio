#!/bin/bash
# Local engineering check. Supply a fresh staging tree containing only the
# production bundle, cut inputs, brief and a copy of this harness.
set -euo pipefail
cd "$1"
root="$(pwd -P)"
node="$(realpath "$(command -v node)")"
ff="$(realpath "$(command -v ffmpeg)")"
probe="$(realpath "$(command -v ffprobe)")"
mkdir "$root/bin"
ln -s "$ff" "$root/bin/ffmpeg"
ln -s "$probe" "$root/bin/ffprobe"
function restricted_run(){
  env -i HOME="$root" TMPDIR="$root" PATH="$root/bin" LC_ALL=C /usr/bin/sandbox-exec \
    -D "ROOM=$root" -D "NODE=$node" -D "FF=$ff" -D "PROBE=$probe" -f "$root/solo.sb" "$node" "$@"
}
restricted_run -e 'const fs=require("fs"); for(const file of process.argv.slice(1)){
  try{fs.readFileSync(file);throw Error("readable "+file)}
  catch(e){if(!["EPERM","EACCES"].includes(e.code))throw e;console.log(e.code,file)}
}' "$2" "$3" "$4"
restricted_run production.mjs draw source scene.json movie
# Move only the replay ingredients. No prior render or working tree in scope.
mkdir "moved package"
cp -R movie/{input,delivery.json,production.mjs,scene.json} "moved package/"
restricted_run "moved package/production.mjs" redraw "moved package" replay
restricted_run "moved package/production.mjs" redraw "moved package" variant edit.json
cmp movie/delivery.json replay/delivery.json
