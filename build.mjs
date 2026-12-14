import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
execFileSync('node_modules/.bin/wat2wasm',['continuum.wat','-o','continuum.wasm']);
const data=f=>read(f,'utf8');
let js=data('main.js');
for(const [k,f] of Object.entries({TRUE_JS:'true-scale.js',LIFE_JS:'life.js',BRIDGE_JS:'bridge.js',JUPITER_DATA:'jupiter.png',WAVE_SHADER:'wave.glsl',PHYSICS_JS:'physics.js',ATLAS_SHADER:'atlas.glsl',CATALOG_JS:'catalog.js',CAPTIONS_JS:'captions.js',EXTENDED_SHADER:'extended.glsl',AUDIO_JS:'audio.js',COMMON_SHADER:'common.glsl',HOLE_SHADER:'hole.glsl',SCENE_SHADER:'scene.glsl',POINTS_JS:'points.js',UI_JS:'ui.js',COMPARISON:'compare.js',EARTH_DATA:'earth.png',WASM_DATA:'continuum.wasm'}))js=js.replace(k,()=>read(f).toString(['jupiter.png','earth.png','continuum.wasm'].includes(f)?'base64':'utf8'));
mkdirSync('dist',{recursive:true});
write('dist/Continuum.html',data('shell.html').replace('MAIN_JS',()=>js));
