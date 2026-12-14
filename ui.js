const rail=$('rail'),cursor=$('cursor'),tip=$('tip'),play=$('play'),menu=$('menu'),detail=$('detail');
let prior=-1,trip=null,locked=null;
const labels=[],nodes=[],items=[];
let seenExpansion=-1,current=-1,tourFrom=0,tourTime=0;
const pi=Math.PI;
const playIcon='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.7v14.6L19 12Z"/></svg>';
const pauseIcon='<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
const freezeIcon='<svg viewBox="0 0 24 24"><path d="M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1"/></svg>';
function accessible(btn,txt,icon){btn.title=txt;btn.setAttribute('aria-label',txt);btn.innerHTML=icon}
function motion(){
 accessible($('freeze'),still?'Resume motion (M)':'Pause motion (M)',still?playIcon:freezeIcon);
 $('freeze').setAttribute('aria-pressed',still);
}
still=matchMedia('(prefers-reduced-motion: reduce)').matches;motion();
$('freeze').onclick=()=>{still=!still;motion()};
function setPlay(v){
 playing=v;accessible(play,v?'Pause tour (Space)':'Play tour (Space)',v?pauseIcon:playIcon);
 if(v){
  leavePair();
  if(engine.position.value>=LAST-.01){engine.seek(0);engine.position.value=0}
  tourFrom=Math.max(0,engine.position.value);tourTime=0;engine.reset();
 }
}
setPlay(false);
function mark(cls,x){
 let b=document.createElement(cls.includes('caption')?'span':'div');b.className=cls;b.style.left=x/LAST*100+'%';rail.insertBefore(b,cursor);return b;
}

function makeRail(){
 for(const a of [...nodes,...labels])a.remove();
 nodes.length=labels.length=0;
 for(let i=0;i<=LAST;i++){
  nodes.push(mark('node',i));
  let a=mark('caption'+(i===0?' first':i===LAST?' last':''),i);
  a.textContent=scenes[i][2];labels.push(a);
  a.onpointerdown=e=>{e.stopPropagation();go(i)};
 }
 if(HUMAN>=0)nodes[HUMAN].classList.add('human');
 rail.setAttribute('aria-valuemax',LAST);rail.setAttribute('aria-label',['Size','Wave type','Particle'][mode]);
 [...$('modes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
 tip.hidden=true;
}
function switchMode(m,id=lastVisited[m]){
 if(lens)closeTrueScale();
 if(current>=0)lastVisited[mode]=renderIDs[current];
 leavePair();prior=-1;setPlay(false);bindSet(m,id);makeRail();current=-1;update(0);
}
[...$('modes').children].slice(0,3).forEach((b,m)=>b.onclick=()=>{
 if(lens&&m===0){closeTrueScale();return}
 if(m!==mode)switchMode(m);
});
records.forEach((r,i)=>{
 let item=document.createElement('button');item.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+r[4];
 item.dataset.group=groups[r[2]];item.dataset.id=r[0];item.title=captions[r[0]];
 item.onclick=()=>{menu.close();const m=sets.findIndex(set=>set.includes(r));if(lens&&m===0){travelTo(at(r[0]));return}if(m!==mode)switchMode(m,r[0]);else{engine.reset();go(at(r[0]))}};
 $('list').appendChild(item);items.push(item);
});
let demoAudio,demoTone;
$('listen').onclick=async()=>{
 demoAudio??=new AudioContext();await demoAudio.resume();
 const ctx=demoAudio,n=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
 if(demoTone)demoTone.stop();
 demoTone=osc;osc.frequency.value=waveFrequency;
 gain.gain.setValueAtTime(0,n).linearRampToValueAtTime(.043,n+.055).setValueAtTime(.043,n+.8).linearRampToValueAtTime(0,n+1.14);
 osc.connect(gain).connect(ctx.destination);osc.start(n);osc.stop(n+1.16);
};
$('dial').oninput=()=>{
 const w=waveById(renderIDs[current]);setPlay(false);
 waveFrequency=w[7]*(w[8]/w[7])**Number($('dial').value);
 if(demoTone)demoTone.frequency.setTargetAtTime(waveFrequency,demoAudio.currentTime,.014);
};
function freqText(f){
 const k=Math.min(8,Math.max(0,Math.floor(Math.log10(f)/3)));
 return fmt(f/1000**k)+' '+['','k','M','G','T','P','E','Z','Y'][k]+'Hz';
}
function go(x,animate=true){setPlay(false);if(animate)beginTrip(x);else leavePair();engine.seek(x)}
function step(d){go(Math.max(0,Math.min(LAST,Math.round(engine.target.value)+d)))}
$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
$('plus').onclick=()=>go(engine.target.value+.2);$('minus').onclick=()=>go(engine.target.value-.2);
$('home').onclick=()=>{engine.reset();go(current)};
play.onclick=()=>setPlay(!playing);
$('index').onclick=()=>{setPlay(false);filter='All';$('find').value='';filterList();menu.showModal();$('list').scrollTop=0;if(innerWidth>670)$('find').focus()};
$('info').onclick=()=>{
 setPlay(false);let [name,kind,,desc]=scenes[current];
 $('heading').textContent=name;$('category').textContent=kind;$('description').textContent=desc;
 $('note').textContent=mode===2?'This is a symbolic view. Particle positions in the menu have no size ordering. Spin is given in units of ℏ.':mode===1?'Wavelength equals wave speed divided by frequency. The animation rescales time and distance for each band.':'Scale gives an approximate reference in meters. The journey connects separate scenes, compressing the distances between them. Motion and color are illustrative.';
 detail.showModal();
};
for(let d of [menu,detail,$('comparison')]){
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&e.clientX!==0){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
}
if(!document.fullscreenEnabled)$('full').style.display='none';
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
function update(dt){
 tickTrip(dt);
 if(playing){
  tourTime+=dt;
  const end=Math.floor(tourFrom+.001)+1;
  if(end>LAST){if(tourTime>2.5)setPlay(false)}
  else{
   let a=Math.max(0,Math.min(1,(tourTime-2.6)/3.3));
   engine.seek(tourFrom+(end-tourFrom)*(.5-.5*Math.cos(pi*a)));
   if(a>=1){tourFrom=end;tourTime=0}
  }
 }
 engine.tick(dt);const x=Math.max(0,Math.min(LAST,engine.position.value)),idx=Math.round(x);
 if(current!==idx){
  if(current>=0&&!mode&&!trip&&!locked)prior=current;
  current=idx;
  $('caption').textContent=captions[renderIDs[idx]];
  $('name').classList.toggle('long',scenes[idx][0].length>16);
  const id=renderIDs[idx];
  $('expand').hidden=id!==30&&id!==14;
  if(!$('expand').hidden){expansion=.25;expanding=true;seenExpansion=-1}
  $('tune').hidden=mode!==1;$('compare').hidden=mode!==0;
  if(mode===1){
   const w=waveById(id);waveFrequency=waveSpeed(id)/w[4];wavePhase=0;
   $('dial').value=Math.log(waveFrequency/w[7])/Math.log(w[8]/w[7]);
   $('listen').hidden=id!==83;
  }
  if(mode===0)refreshCompare();else{
   $('humanRuler').hidden=$('tinyPerson').hidden=true;
   $('context').title='Read more';
   $('context').textContent=mode===2?particleProps[id][1]+' · No measured diameter':id===81?'Strain exaggerated · slow motion':id===83?'Air at 20 °C · 343 m/s':'Vacuum · E and B fields';
  }
  items.forEach(item=>item.classList.toggle('active',+item.dataset.id===id));
  layoutRail();
  $('name').textContent=scenes[idx][0];$('kind').textContent=scenes[idx][1];
  for(let j=0;j<=LAST;j++){
   for(let l of [nodes[j],labels[j]])l.classList.toggle('active',idx===j);
   labels[j].classList.toggle('near',Math.abs(idx-j)===1);
   labels[j].classList.toggle('crowded',Math.abs(idx-j)<=3&&idx!==j);
  }
  $('next').disabled=idx===LAST;$('prev').disabled=idx===0;
  rail.setAttribute('aria-valuetext',scenes[idx][0]);
 }
 cursor.style.left=x/LAST*100+'%';rail.setAttribute('aria-valuenow',x.toFixed(2));
 scoreFrame(x,dt);
 const id=renderIDs[idx];
 if(id===30||id===14){
  if(!still&&expanding&&!locked&&!trip){
   expansion=scaleAtTime(Math.min(1,epoch(expansion)[1]+dt*(playing?.31:.062)));
  }
  $('factor').value=expansion;
  $('factorValue').textContent='a = '+expansion.toFixed(2);
  $('age').textContent=(13.8*epoch(expansion)[1]).toFixed(2)+' Gyr';
  if(Math.round(expansion*1000)!==seenExpansion){refreshCompare();seenExpansion=Math.round(expansion*1000)}
  $('restart').textContent=expansion===1?'Replay':expanding&&!still?'Pause':'Play';
 }
 const size=modelLength(idx);
 let text;
 if(mode===1){
  if(!still)wavePhase=(wavePhase+dt*(1.2+2.7*Number($('dial').value)))%(2*pi);
  $('hz').textContent=freqText(waveFrequency);
  $('dial').setAttribute('aria-valuetext',$('hz').textContent);
  text='λ '+metric(engine.wavelength(waveSpeed(id),waveFrequency));
 }else if(mode===2)text=particleProps[id][0];
 else text=idx===HUMAN?size.toFixed(2)+' m':metric(size);
 if($('distance').dataset.label!==text){$('distance').innerHTML=text;$('distance').dataset.label=text}
 if(idx===HUMAN){
  const d=Math.abs(Math.cos(engine.pitch.value));
  $('humanRuler').hidden=d<.65||d>1.25;
  $('humanRuler').style.height=Math.min(innerHeight,innerWidth*1.1)*.608*d+'px';
 }
 if(idx===TREE){
  const d=Math.abs(Math.cos(engine.pitch.value));
  $('tinyPerson').hidden=d<.8||d>1.15;
  const h=Math.min(innerHeight,innerWidth*1.1)*.304*d;
  $('tinyPerson').style.height=h*2*lengths[HUMAN]/size+'px';
  $('tinyPerson').style.top=(.44*innerHeight+h)+'px';
 }
}
let filter='All';
function filterList(){
 const query=$('find').value.trim().toLowerCase();let total=0;
 items.forEach((item,i)=>{
  const hit=(filter==='All'||item.dataset.group===filter)&&[...records[i].slice(4),captions[records[i][0]],item.dataset.group].join(' ').toLowerCase().includes(query);
  item.hidden=!hit;if(hit)total++;
 });
 for(let chip of $('filters').children)chip.classList.toggle('active',chip.textContent===filter);
 $('resultCount').textContent=total+' / '+records.length;
 $('empty').hidden=total!==0;$('list').scrollTop=0;
}
for(const tag of ['All',...groups]){
 let b=document.createElement('button');b.textContent=tag;
 b.onclick=()=>{filter=tag;filterList()};$('filters').append(b);
}
$('find').oninput=filterList;
$('find').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();items.find(i=>!i.hidden)?.click()}};
$('caption').onclick=$('name').onclick=()=>$('info').click();
$('factor').oninput=()=>{setPlay(false);expanding=false;expansion=Number($('factor').value)};
$('restart').onclick=()=>{setPlay(false);if(expansion>=1){expansion=.25;expanding=true}else expanding=still||!expanding;if(still){still=false;motion()}};
COMPARISON
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
makeRail();update(0);

function railX(e){let r=rail.getBoundingClientRect();return LAST*clamp((e.clientX-r.left)/r.width,0,1)}
let scrubbing=false,railStart=-1,railDragged=false;
rail.onpointerdown=e=>{rail.setPointerCapture(e.pointerId);scrubbing=true;railStart=railX(e);railDragged=false};
rail.onpointermove=e=>{
 let x=railX(e);
 if(scrubbing&&(railDragged||Math.abs(x-railStart)>.15)){railDragged=true;go(x,false)}if(!scrubbing&&e.target.classList.contains("caption")){tip.hidden=true;return}
 tip.textContent=scenes[Math.round(x)][0];tip.style.left=clamp(x/LAST*100,7,93)+'%';tip.hidden=false;
};
rail.onpointerleave=()=>tip.hidden=true;
rail.onlostpointercapture=rail.onpointerup=e=>{if(!scrubbing)return;scrubbing=false;tip.hidden=true;go(Math.round(railX(e)),!railDragged)};
window.addEventListener('wheel',e=>{
 if(menu.open||detail.open||comparePanel.open)return;
 e.preventDefault();
 let dir=e.deltaY*(e.deltaMode?18:1);
 if(lens){trueZoom(clamp(dir*(e.ctrlKey?-.0038:.0015),-.32,.32));return}
 if(dir)go(engine.target.value+clamp(dir*(e.ctrlKey?-.017:.0024),-.56,.56),false);
},{passive:false});
const fingers=new Map();
function dist(){let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)};
canvas.onpointermove=e=>{
 let a=fingers.get(e.pointerId);if(!a)return;
 let old=fingers.size===2?dist():0;fingers.set(e.pointerId,e);
 if(lens){
  if(old>1)trueZoom(Math.log10(Math.max(1,dist())/old));
  else panTrue(a.x,a.y,e.x-a.x,e.y-a.y);
  return
 }
 if(old>1){go(engine.target.value+Math.log(Math.max(1,dist())/old)*.73,false)}
 else engine.orbit((e.x-a.x)*.007,(e.y-a.y)*.005);
};
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>fingers.delete(e.pointerId);
const toggleUI=()=>document.body.classList.toggle('hidden');
canvas.ondblclick=toggleUI;

canvas.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'&&document.body.classList.contains('hidden'))document.body.classList.remove('hidden');
});
window.addEventListener('keydown',e=>{
 if(e.target.type==='range'&&e.key.startsWith('Arrow'))return;
 if(menu.open||detail.open||comparePanel.open||e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.key.toLowerCase();
 if(k==='t'){e.preventDefault();toggleTrueScale();return}
 if(lens&&trueKeys(e,k))return;
 const actions={s:()=>$('sound').click(),c:()=>$(mode?'info':'compare').click(),arrowleft:()=>step(-1),arrowright:()=>step(1),arrowup:()=>step(1),arrowdown:()=>step(-1),'+':()=>go(engine.target.value+.12),'=':()=>go(engine.target.value+.12),'-':()=>go(engine.target.value-.12),home:()=>go(0),end:()=>go(LAST),' ':()=>play.click(),r:()=>$('home').click(),i:()=>$('index').click(),m:()=>$('freeze').click(),f:()=>$('full').click(),h:toggleUI,escape:()=>document.body.classList.remove('hidden')};
 if(k==='escape'&&locked){focusPair(current);return}
 if(k==='v'&&!mode&&(prior>=0||livePair)){hold();return}
 if(Object.hasOwn(actions,k)){e.preventDefault();actions[k]()}
});
// A URL fragment opens a particular scene even when the app is run offline.
function openFragment(){
 const slug=location.hash.slice(1).toLowerCase();
 if(!slug)return;
 const exact=slug==='true'||slug.startsWith('true/');
 if(slug==='true'){enterTrueScale();return}
 const [match,other]=slug.replace(/^true\//,'').split('-vs-').map(part=>records.find(r=>r[4].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')===part));
 if(!match)return;
 switchMode(sets.findIndex(set=>set.includes(match)),match[0]);
 if(!mode&&other&&other!==match&&at(other[0])>=0){
  prior=at(other[0]);locked=[current,prior];
 }
 if(exact&&!mode)enterTrueScale();
}
addEventListener('hashchange',openFragment);
