#!/bin/bash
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
  catch(e){if(!["EPERM","EACCES"].includes(e.code))throw e; console.log(e.code,file)}
}' "$2" "$3" "$4"
restricted_run finish.mjs volume press.json press
restricted_run finish.mjs volume compass.json compass
mkdir "moved package"
cp press/{delivery.json,finish.mjs,scene.json} "moved package/"
restricted_run "moved package/finish.mjs" revolve "moved package" replay
cmp press/delivery.json replay/delivery.json
for item in material timing; do
  restricted_run "moved package/finish.mjs" revolve "moved package" "$item" "$item.json"
done
restricted_run finish.mjs revolve compass excess excess.json
