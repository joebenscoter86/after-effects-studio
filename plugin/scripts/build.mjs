import { build } from '../runtime/node_modules/esbuild/lib/main.js';
import { fileURLToPath } from 'node:url';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import path from 'node:path';
await import('./manifest.mjs');
const runtime=fileURLToPath(new URL('../runtime/',import.meta.url));
// The same dependency-free planning entry travels with both host packages.
const studio = await build({
  absWorkingDir:runtime, entryPoints:['../studio/cli.mjs'], outfile:'../scripts/studio.mjs',
  define:{STUDIO_PORTRAIT_SWIFT:JSON.stringify(readFileSync(path.join(runtime,'../studio/portrait.swift'),'utf8'))},
  platform:'node', target:'node24', format:'esm', bundle:true, write:false,
  banner:{js:'// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.'},
});
if(studio.outputFiles[0].contents.byteLength > 262144) throw new Error('Studio bundle exceeds the package file limit');
writeFileSync(studio.outputFiles[0].path,studio.outputFiles[0].contents);
const finish=await build({absWorkingDir:runtime,entryPoints:['../studio/finish.mjs'],outfile:'../scripts/finish.mjs',
  define:{STUDIO_BLENDER:JSON.stringify(readFileSync(path.join(runtime,'../studio/press.py'),'utf8')),
    STUDIO_PORTRAIT_SWIFT:JSON.stringify(readFileSync(path.join(runtime,'../studio/portrait.swift'),'utf8')),
    STUDIO_LETTERING:JSON.stringify(readFileSync(path.join(runtime,'../studio/lettering.swift'),'utf8')),
    STUDIO_PRESS_AE:JSON.stringify(readFileSync(path.join(runtime,'../studio/press.jsx'),'utf8'))},
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.'}})
if(finish.outputFiles[0].contents.byteLength>262144)throw new Error('Finish bundle exceeds the package file limit')
writeFileSync(finish.outputFiles[0].path,finish.outputFiles[0].contents)
const production=await build({absWorkingDir:runtime,entryPoints:['../studio/production.mjs'],outfile:'../scripts/production.mjs',
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.'}})
if(production.outputFiles[0].contents.byteLength>262144)throw new Error('Production bundle exceeds the package file limit')
writeFileSync(production.outputFiles[0].path,production.outputFiles[0].contents)
const mix=await build({absWorkingDir:runtime,entryPoints:['../studio/mixer.mjs'],outfile:'../scripts/mix.mjs',
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.'}})
if(mix.outputFiles[0].contents.byteLength>262144)throw new Error('Mix bundle exceeds the package file limit')
writeFileSync(mix.outputFiles[0].path,mix.outputFiles[0].contents)
const rush=await build({absWorkingDir:runtime,entryPoints:['../studio/rush.mjs'],outfile:'../scripts/rush.mjs',
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from plugin/studio/ by scripts/build.mjs. Edit the sources.'}})
if(rush.outputFiles[0].contents.byteLength>262144)throw new Error('Rush bundle exceeds the package file limit')
writeFileSync(rush.outputFiles[0].path,rush.outputFiles[0].contents)
const study=await build({absWorkingDir:runtime,entryPoints:['../studio/reference.mjs'],outfile:'../scripts/study.mjs',
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from the studio reference entry and the local observation reader.'}})
if(study.outputFiles[0].contents.byteLength>262144)throw new Error('Study bundle exceeds the package file limit')
writeFileSync(study.outputFiles[0].path,study.outputFiles[0].contents)
// Keep earlier desk commands self-contained. Load the motion checks on demand.
const journey=await build({absWorkingDir:runtime,entryPoints:['../studio/journey.mjs'],outfile:'../scripts/journey.mjs',
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from plugin/studio/journey.mjs. Edit the sources.'}})
if(journey.outputFiles[0].contents.byteLength>262144)throw new Error('Journey bundle exceeds the package file limit')
writeFileSync(journey.outputFiles[0].path,journey.outputFiles[0].contents)
const desk=await build({absWorkingDir:runtime,external:['./journey.mjs'],entryPoints:['../studio/desk.mjs'],outfile:'../scripts/desk.mjs',
  define:{STUDIO_READBACK_SWIFT:JSON.stringify(readFileSync(path.join(runtime,'../studio/readback.swift'),'utf8'))},
  platform:'node',target:'node24',format:'esm',bundle:true,write:false,
  banner:{js:'// Generated from the local director entry. Edit plugin/studio/.'}})
if(desk.outputFiles[0].contents.byteLength>262144)throw new Error('Desk bundle exceeds the package file limit')
writeFileSync(desk.outputFiles[0].path,desk.outputFiles[0].contents)
const built=await build({absWorkingDir:runtime,entryPoints:['src/index.ts'],outfile:'dist/index.js',bundle:true,metafile:true,platform:'node',format:'esm',target:'node24',legalComments:'eof',banner:{js:"import { createRequire as __aesRequire } from 'node:module'; var require = __aesRequire(import.meta.url);"}});
const packages=new Set();
for(const input of Object.keys(built.metafile.inputs)){
  if(!input.includes('node_modules/'))continue;
  let dir=path.dirname(path.resolve(runtime,input));
  while(dir!==path.dirname(dir)){
    if(existsSync(path.join(dir,'package.json'))){
      const pkg=JSON.parse(readFileSync(path.join(dir,'package.json'),'utf8'));
      if(pkg.name){packages.add(dir);break;}
    }
    dir=path.dirname(dir);
  }
}
const notices=['Native AE runtime\n'+readFileSync(path.join(runtime,'LICENSE'),'utf8')];
for(const dir of [...packages].sort()){
 const pkg=JSON.parse(readFileSync(path.join(dir,'package.json'),'utf8'));
 const license=['LICENSE','LICENSE.md','LICENSE.txt','LICENSE-MIT','license','license.md'].find(n=>existsSync(path.join(dir,n)));
 if(!license)throw new Error(`Missing license notice for bundled dependency ${pkg.name}`);
 notices.push(`${pkg.name}@${pkg.version}\n${readFileSync(path.join(dir,license),'utf8')}`);
}
const styleLicense=new URL('../library/styles/LICENSE-lemo-opuscar.txt',import.meta.url);
if(existsSync(styleLicense))notices.push('Lemo-Opuscar (style grammars adapted in library/styles/)\n'+readFileSync(styleLicense,'utf8'));
const emsTech=new URL('../library/styles/whiteboard/assets/fonts/OFL-EMSTech.txt',import.meta.url);
if(existsSync(emsTech))notices.push('EMS Tech font stroke data (library/styles/whiteboard/assets/fonts/EMSTech.json)\n'+readFileSync(emsTech,'utf8'));
writeFileSync(new URL('../THIRD-PARTY-NOTICES.txt',import.meta.url),notices.join('\n\n========================================\n\n'));
console.log('Built self-contained MCP server. No npm install required by plugin users.');
