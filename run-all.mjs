import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.on('pageerror',e=>console.error(e));
await page.goto('file://'+resolve('dist/Continuum.html'));
await page.waitForFunction('frame>2');
await page.screenshot({path:'dist/Continuum-preview.jpg',quality:93});
await page.setViewportSize({width:770,height:550});
await page.locator('#sound').click();
let total=0;
for(let m=0;m<3;m++){
 const count=await page.evaluate(m=>{switchMode(m,sets[m][0][0]);setPlay(true);return LAST+1},m);
 for(let i=0;i<count;i++){
 total++;
 await page.waitForFunction(i=>current===i&&Math.abs(engine.position.value-i)<.025,i,{timeout:8000});
 const check=await page.evaluate(()=>[current,gl.getError(),mode===0?engine.compare(current,lengths[HUMAN]):1,score.ctx.state,score.group]);
 assert(check[0]===i&&check[1]===0&&check[2]>=1&&check[3]==='running');
 await page.evaluate(()=>{tourTime=5.91});
}

await page.waitForFunction('!playing');}
assert.equal(total,90);console.log(total,'tour stops passed with active audio');
}finally{await browser.close()}
