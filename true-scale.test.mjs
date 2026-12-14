import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1250,height:800},hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const root='file://'+resolve('dist/Continuum.html');
 const wait=s=>page.waitForFunction(s,null,{timeout:12000}),value=s=>page.evaluate(s);
 const click=s=>page.locator('#'+s).click({timeout:6000});
 const stable=()=>wait('lens&&lens.target===lens.camera');
 const pair=()=>value('lens.pair.map(i=>renderIDs[i])');
 const checkScale=async()=>{
  await stable();
  const [p,q]=await value('truePanels.map(p=>p.pixels)');
  const [a,b]=await value('lens.pair.map(i=>lengths[i])');
  assert(Math.abs(p/q/(a/b)-1)<1e-12);
  assert.equal(await value('gl.getError()'),0);
  return p;
 };
 await page.goto(root+'#human-vs-black-garden-ant');await wait('frame>1&&locked');
 await click('trueToggle');await wait('lens&&truePanels[1].pixels>0');await stable();assert.deepEqual(await pair(),[21,93]);
 assert(await value('truePanels[1].pixels<1&&!truePanels[1].locator.hidden'));
 const start=await checkScale();
 await page.mouse.move(870,376);
 for(let i=0;i<5;i++)await page.mouse.wheel(0,200);
 await wait('truePanels[1].pixels>15&&truePanels[1].locator.hidden');
 assert((await checkScale())>20*start);
 await page.mouse.down();await page.mouse.move(912,377,{steps:3});await page.mouse.up();
 assert(await value('lens.pan[1][0]>0'));
 await click('fitBoth');await stable();assert(Math.abs((await checkScale())-start)<.001);
 await page.locator('.locator:visible').click();await stable();assert(await value('truePanels[1].pixels>150'));
 for(let i=0;i<3;i++)await page.mouse.wheel(0,-200);
 await stable();await checkScale();
 await page.locator('.optic select').first().selectOption(await value('String(at(90))'));
 await page.locator('.optic select').last().selectOption(await value('String(at(21))'));
 await checkScale();assert.deepEqual(await pair(),[90,21]);
 await click('travel');await stable();
 const ratioError=await value(`(()=>{
 let worst=0;
 for(let i=0;i<=LAST;i++)for(let j=i+1;j<=LAST;j++){
  for(let x of [lens.stops[i],lens.stops[j],(lens.stops[i]+lens.stops[j])/2]){
   const a=engine.project(i,x,lens.unit),b=engine.project(j,x,lens.unit);
   worst=Math.max(worst,Math.abs(a/b/(lengths[i]/lengths[j])-1));
  }
 }
 return worst;
 })()`);
 console.log('3,081 pairs at three scales, maximum relative error',ratioError);assert(ratioError<1e-12);
 await value('still=true;motion()');
 for(let i=0;i<79;i++){
  await page.evaluate(k=>{lens.target=lens.stops[k]},i);
  await stable();assert((await value('lens.pair')).includes(i));await checkScale();
 }
 console.log('Rendered every Sizes stop');
 await page.goto(root+'#true/observable-universe-vs-planck-length');
 await wait('lens.pinned&&truePanels[1].pixels<1e-55');
 await page.keyboard.press('End');await wait('truePanels[0].pixels>1e60');await checkScale();
 await page.keyboard.press('Home');await wait('truePanels[1].pixels<1e-55');await checkScale();
 await page.goto(root+'#true/honeybee-vs-black-garden-ant');
 await wait('lens.pinned&&renderIDs[lens.pair[0]]===92');
 for(let [width,height] of [[320,568],[375,667],[393,852],[720,420],[810,810],[930,680],[1200,800],[1261,780],[1440,900]]){
  await page.setViewportSize({width,height});
  await wait('truePanels[0].window.clientHeight>45&&Math.abs(truePanels[0].box.width-truePanels[0].window.clientWidth)<1');
  const issues=await value(`(()=>{
   const overlap=(a,b)=>{a=a.getBoundingClientRect();b=b.getBoundingClientRect();return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top};
   return [overlap($('modes'),$('sound')),overlap($('modes'),$('index')),overlap($('trueToggle'),$('pin')),overlap($('physicalBar'),$('lensRatio')),overlap($('scaleFoot'),$('trueTools')), ...truePanels.map(p=>overlap(p.select,p.fit))];
  })()`);
  assert(!issues.includes(true),JSON.stringify({width,height,issues}));
 }
 await page.setViewportSize({width:390,height:844});await stable();
 const cdp=await page.context().newCDPSession(page);
 const before=await value('lens.camera');
 for(const [type,d] of [['touchStart',42],['touchMove',64],['touchMove',88],['touchEnd',0]]){
  await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:190-d,y:301,id:0},{x:190+d,y:301,id:1}]:[]});
 }
 await wait('lens.camera>'+String(before+.2));await checkScale();
 await page.locator('#trueToggle').tap();await wait('!lens&&!mode');
 await page.keyboard.press('t');await wait('!!lens');
 await page.locator('#modes button').nth(1).tap();await wait('!lens&&mode===1');
 assert.deepEqual(errors,[]);console.log('True Scale navigation, layouts and pinch passed');
}finally{await browser.close()}
