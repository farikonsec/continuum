import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1100,height:686},hasTouch:true});
let failures=[];
page.on('pageerror',e=>failures.push(e.message));
let key=k=>page.keyboard.press(k);
const value=s=>page.evaluate(s);
const wait=s=>page.waitForFunction(s,null,{timeout:10000});
const click=s=>page.locator('#'+s).click();
await page.goto('file://'+resolve('dist/Continuum.html'));await wait('frame>1');
assert.equal(await value('current'),12);
await click('sound');await wait('score&&score.ctx.state==="running"&&!muted');
await page.waitForTimeout(650);
const signal=async()=>value('(()=>{const a=new Float32Array(score.analyser.fftSize);score.analyser.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)})()');
let rms=await signal();console.log('Audio RMS',rms);assert(rms>.001&&rms<.55);
await key('s');await page.waitForTimeout(1100);
assert(await signal()<.0001);
await key('c');await wait('comparePanel.open');
await page.locator('#height').fill('182');assert.equal(await value('lengths[HUMAN]'),1.82);
await click('jump');await wait('current===HUMAN');assert.equal(await value('engine.compare(HUMAN,lengths[HUMAN])'),1);
await page.evaluate('engine.seek(6);engine.position.value=6;update(0)');
await page.mouse.move(341,225);await page.mouse.down();await page.mouse.move(520,289,{steps:6});await page.mouse.up();
await wait('engine.yaw.value>0.75 && engine.pitch.value>.2');
await key('r');await wait('Math.abs(engine.yaw.value)<.02');
await page.mouse.wheel(0,140);await wait('engine.position.value>6.1');
await key('ArrowRight');await wait('current===7');
await click('caption');await wait('detail.open');await key('Escape');
await click('index');await page.locator('#find').fill('aldebaran');await key('Enter');
await wait('current===at(40)');assert(await value("$('context').textContent.includes('44')"));
await click('name');await wait('detail.open');await key('Escape');
await click('index');await page.locator('#filters button').getByText('Particles').click();await page.locator('#list button').getByText('Graviton').click();
await wait('current===at(80)');assert(await value("$('kind').textContent.includes('Hypothetical')"));
assert(await value("mode===2 && $('distance').textContent==='Spin 2' && $('compare').hidden && !sets[0].includes(record(80))"));
await page.locator('#modes button').nth(1).click();await wait('mode===1 && renderIDs[current]===82');
assert(await value("Math.abs(engine.wavelength(C,waveFrequency)-2.99792458)<1e-7"));
await key('ArrowRight');await wait('renderIDs[current]===83');
await page.locator('#dial').fill('0.5');await click('listen');await wait('demoAudio.state==="running"');
assert(await value("Math.abs(waveFrequency-Math.sqrt(120000))<.0001 && Math.abs(demoTone.frequency.value-waveFrequency)<.01"));
await page.evaluate("switchMode(0,14)");await wait('expansion>.26');
await page.locator('#factor').fill('0.5');
assert(await value("modelLength(0)<lengths[0]*.5 && modelLength(0)>0"));
await page.locator('#factor').fill('1');assert(await value('modelLength(0)===lengths[0]'));
await click('restart');await wait('expanding&&expansion>.25&&expansion<.5');
await page.evaluate("switchMode(0,71)");assert(await value("$('context').textContent.includes('368') && ji.naturalWidth>0"));
await click('index');await page.locator('#find').fill('Expanding space');await key('Enter');
await wait('current===1');await page.locator('#factor').fill('0.5');
assert.equal(await value('engine.separation(1,expansion)'),2.5e26);
await click('info');await wait('detail.open');await key('Escape');
await click('index');await wait('menu.open');await page.locator('#list button').nth(10).click();
await wait('Math.abs(engine.position.value-10)<.005');await click('play');await wait('playing');
await page.evaluate('tourTime=5.8');await wait('current===11');await key('Space');assert(!await value('playing'));
await key('End');await wait('current===LAST');await key('Home');await wait('current===0');
await key('h');assert(await value("document.body.classList.contains('hidden')"));await key('h');
let r=await page.locator('#rail').boundingBox();
await page.mouse.move(r.x+1,r.y+12);await page.mouse.down();await page.mouse.move(r.x+10/72*r.width,r.y,{steps:6});await page.mouse.up();await wait('current===10');
await click('freeze');let t=await value('clock');await page.waitForTimeout(190);assert.equal(await value('clock'),t);
console.log('Desktop interactions OK');
const cdp=await page.context().newCDPSession(page);
await page.setViewportSize({width:393,height:852});
await page.locator('#index').tap();await wait('menu.open');await page.locator('#list button').nth(2).tap();await wait('Math.abs(engine.position.value-2)<.005');
await page.screenshot({path:'dist/phone.jpg'});
for(const [type,d] of [['touchStart',42],['touchMove',64],['touchMove',90],['touchEnd',0]]){
 await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:190-d,y:311,id:0},{x:190+d,y:311,id:1}]:[]});
}
await wait('engine.position.value>2.3');
await key('End');await wait('current===LAST');await page.locator('#compare').tap();await wait('comparePanel.open');
assert(await value('comparePanel.scrollWidth<=comparePanel.clientWidth'));await key('Escape');console.log('Touch gestures OK');
for(let w of [320,375,430,670,671,800,960,1100,1160,1161,1190,1280,1440]){
 await page.setViewportSize({width:w,height:w>670?700:820});
 const problems=await page.evaluate(()=>{
  const errs=[];
  for(let m=0;m<3;m++){switchMode(m,sets[m][0][0]);for(let id=0;id<=LAST;id++){
   engine.position.value=id;engine.seek(id);update(0);
   const a=$('name').getBoundingClientRect(),b=$('scale').getBoundingClientRect();
   if(a.right+28>b.left&&b.top<a.bottom-1)errs.push([id,'title vs scale']);
   if(b.right>innerWidth||b.left<0)errs.push([id,'scale overflow']);
   if(!$('caption').textContent||$('caption').textContent=== 'undefined')errs.push([id,'no caption']);
   if($('ratio').textContent.includes('NaN'))errs.push([id,'invalid ratio']);
   const visible=labels.filter(l=>getComputedStyle(l).visibility==='visible');
   visible.forEach((l,i)=>{
    if(i>0&&l.getBoundingClientRect().left<visible[i-1].getBoundingClientRect().right+1)errs.push([id,visible[i-1].textContent,l.textContent]);
   });
  }}return errs;
 });if(problems.length){console.log('layout issues',w,problems.slice(0,4));failures.push(w)}
}
console.log('Final WebGL error',await value('gl.getError()'),'failures',failures);
assert.equal(failures.length,0);
}finally{await browser.close()}
