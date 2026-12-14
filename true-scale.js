// Both viewports use the same orthographic camera in CSS pixels per metre.
// Model coordinates need calibration because the artwork usually fills its frame.
let lens=null;
const truePanels=[];
const calibratedSpan={
 0:.75,1:.57,2:.386,8:.488,9:.636,10:.336,11:.52,12:.59,15:.72,16:.68,17:.59,19:.3367,26:.58,
 30:.78,31:.582,32:.618,33:.422,34:.62,35:.64,50:.44,51:.565,52:.427,57:.474,59:.527,60:.527,
 61:.192,65:.44,66:.346,67:.44,68:.288,69:.472,90:.768,91:.408,92:.52,93:.549,94:.526,95:.544
};
function trueSpan(i){
 const id=renderIDs[i];
 if(id===14)return .572;
 return calibratedSpan[id]??modelSpan[id]??.504;
}
function initTrueScale(){
 for(let j=0;j<2;j++){
  const pane=document.createElement('section');
  pane.className='optic';
  pane.innerHTML='<div class="opticTitle"><label><select aria-label="Subject '+(j+1)+'"></select></label><div></div></div><div class="glass"><button class="locator" hidden></button></div><div class="measured"><i></i><span></span></div><button class="fitOne">Fit</button>';
  $('optics').append(pane);
  const get=s=>pane.querySelector(s);
  const p={pane,select:get('select'),length:get('.opticTitle div'),window:get('.glass'),locator:get('.locator'),line:get('.measured i'),status:get('.measured span'),fit:get('.fitOne')};
  sets[0].forEach((r,i)=>p.select.add(new Option(r[4],i)));
  p.select.onchange=()=>{
   const next=Number(p.select.value),old=lens.pair[j];
   if(next===lens.pair[1-j])lens.pair[1-j]=old;
   lens.pair[j]=next;p.select.blur();
   pinTrue();fitTrue();
  };
  p.fit.onclick=p.locator.onclick=()=>{pinTrue();fitTrue(j)};
  truePanels.push(p);
 }
 $('trueToggle').onclick=toggleTrueScale;
 $('fitBoth').onclick=()=>{pinTrue();fitTrue()};
 $('pin').onclick=pinTrue;
 $('travel').onclick=()=>travelTo(closestSubject(lens.camera));
 $('inScale').onclick=()=>trueZoom(.30103);
 $('outScale').onclick=()=>trueZoom(-.30103);
 $('logZoom').oninput=e=>{lens.target=Number(e.target.value);zeroPan()};
 addEventListener('resize',()=>{if(lens){measureWindows();zeroPan()}});
}
function trueNav(selected){
 [...$('modes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
 document.body.classList.toggle('trueMode',selected===3);
 $('trueView').hidden=selected!==3;
}
function toggleTrueScale(){if(lens)closeTrueScale();else enterTrueScale()}
function enterTrueScale(){
 if(lens)return;
 if(mode)switchMode(0);
 const pinned=locked||(!$('stage').hidden&&livePair);
 const pair=pinned?pinned.slice():[Math.min(current,LAST-1),Math.min(current+1,LAST)];
 setPlay(false);leavePair();
 lens={pair,pinned:!!pinned,stops:Array.from(lengths,m=>-Math.log10(m)),camera:0,target:0,
  pan:[[0,0],[0,0]],epoch:expansion,run:expanding,parity:pair[0]%2};
 // Both cosmology records use their present-day sizes here.
 expansion=1;expanding=false;
 trueNav(3);
 for(const p of truePanels)p.length.innerHTML='&nbsp;';
 measureWindows();
 if(pinned){pinTrue();fitTrue()}else travelTo(current);
 lens.camera=lens.target;
}
function closeTrueScale(){
 const i=lens.pinned?lens.pair.reduce((a,b)=>Math.abs(lens.camera-lens.stops[a])<Math.abs(lens.camera-lens.stops[b])?a:b):closestSubject(lens.camera);
 const other=lens.pair.find(q=>q!==i);
 expansion=lens.epoch;expanding=lens.run;lens=null;
 trueNav(0);engine.seek(i);engine.position.value=i;update(0);
 prior=other??-1;livePair=null;
}
function measureWindows(){
 for(const p of truePanels)p.box=p.window.getBoundingClientRect();
 const {width,height}=truePanels[0].box;
 lens.unit=Math.min(width*.74,height*.82);
 lens.key='';
}
function zeroPan(){lens.pan=[[0,0],[0,0]]}
function trueRange(){
 const r=$('logZoom'),L=lens;
 const q=L.pinned?L.pair.map(i=>L.stops[i]):L.stops;
 L.lo=Math.min(...q)-1.15;L.hi=Math.max(...q)+1.45;
 r.min=L.lo;r.max=L.hi;
 $('pin').setAttribute('aria-pressed',L.pinned);
 $('travel').setAttribute('aria-pressed',!L.pinned);
 $('logMarks').replaceChildren();
 const names=L.pinned?L.pair:[0,at(1),at(4),at(6),HUMAN,at(24),at(12),LAST];
 for(let i of names){
  const tick=document.createElement('i');
  tick.style.left=(L.stops[i]-L.lo)/(L.hi-L.lo)*100+'%';
  tick.title=scenes[i][0];$('logMarks').append(tick);
 }
 L.key='';
}
function pinTrue(){
 lens.pinned=true;trueRange();lens.target=clamp(lens.target,lens.lo,lens.hi);
}
function travelTo(i){
 lens.pinned=false;lens.parity=Math.min(i,LAST-1)%2;
 trueRange();lens.target=lens.stops[i];zeroPan();
}
function closestSubject(q){
 const s=lens.stops;
 let i=0;
 while(i<LAST&&q>(s[i]+s[i+1])/2)i++;
 return i;
}
function trueZoom(delta){
 lens.target=clamp(lens.target+delta,lens.lo,lens.hi);
}
function fitTrue(j){
 const ids=j===undefined?lens.pair:[lens.pair[j]];
 lens.target=Math.min(...ids.map(i=>{
  const wide=({91:1.82,53:1.95,5:2,92:1.23,93:1.23})[renderIDs[i]]??1;
  return lens.stops[i]-Math.log10(wide);
 }));
 zeroPan();
}
function panTrue(x,y,dx,dy){
 for(const [j,p] of truePanels.entries()){
  const b=p.box;
  if(x<b.left||x>b.right||y<b.top||y>b.bottom)continue;
  const s=Math.max(1,p.pixels);
  lens.pan[j][0]=clamp(lens.pan[j][0]+dx/s,-.95,.95);
  lens.pan[j][1]=clamp(lens.pan[j][1]+dy/s,-.95,.95);
 }
}
function trueKeys(e,k){
 if(['s','m','f','i','h'].includes(k)&&e.target.tagName!=='SELECT')return false;
 if(e.target.tagName==='SELECT'&&k!=='escape')return true;
 const L=lens;
 if(k==='escape'){e.preventDefault();if(document.body.classList.contains('hidden'))document.body.classList.remove('hidden');else closeTrueScale();return true}
 if(k==='v'){L.pinned?travelTo(closestSubject(L.camera)):pinTrue()}
 if(['arrowright','arrowleft'].includes(k)){
  const d=k==='arrowright'?1:-1;
  if(L.pinned)fitTrue(L.pair.indexOf(d>0?Math.max(...L.pair):Math.min(...L.pair)));
  else L.target=L.stops[clamp(closestSubject(L.target)+d,0,LAST)];
  zeroPan();
 }
 if(['+','=','arrowup'].includes(k))trueZoom(.30103);
 if(['-','arrowdown'].includes(k))trueZoom(-.30103);
 if(k==='home'||k==='end'){L.target=k==='home'?L.lo:L.hi;zeroPan()}
 if(k==='r'){pinTrue();fitTrue()}
 if(k===' '&&e.target.tagName==='BUTTON')return true;
 if(['v','arrowright','arrowleft','arrowup','arrowdown','+','=','-','home','end','r',' '].includes(k))e.preventDefault();
 return true;
}
function advanceTrueScale(dt){
 const L=lens;
 L.camera+=(L.target-L.camera)*(still?1:1-Math.exp(-dt*11));
 if(Math.abs(L.target-L.camera)<.00001)L.camera=L.target;
 if(!L.pinned){
  let left=0;
  while(left<LAST-1&&L.camera>=L.stops[left+1])left++;
  const next=left%2===L.parity?[left,left+1]:[left+1,left];
  next.forEach((i,j)=>{if(i!==L.pair[j])L.pan[j]=[0,0]});
  L.pair=next;
 }
 if(L.key!==L.pair.join('/')){
  L.key=L.pair.join('/');
  const [a,b]=L.pair.map(i=>lengths[i]);
  $('lensRatio').innerHTML=numberText(Math.max(a/b,b/a))+'× <small>length ratio</small>';
  truePanels.forEach((p,j)=>{
   const i=L.pair[j],id=renderIDs[i];
   p.select.value=i;p.fit.title='Fit '+scenes[i][0];
   p.length.innerHTML=metric(lengths[i])+' <span>· '+(id===30?'Region span today':id===14?'Diameter today':axes[i])+'</span>';
  });
 }
 const r=$('logZoom');r.value=L.target;
 // Cross-fade decade grids. The line spacing on both panes is identical.
 const density=Math.log10(L.unit)+L.camera;
 const phase=density-Math.floor(density);
 const coarse=10**(1+phase);
 const grid=$('optics').style;
 grid.setProperty('--coarse',coarse*10+'px');
 grid.setProperty('--fine',coarse+'px');
 grid.setProperty('--strong',String((1-phase)*.073));
 grid.setProperty('--faint',String(phase*.073));
 r.style.setProperty('--fill',100*(L.target-L.lo)/(L.hi-L.lo)+'%');
 const example=metric(80/L.unit*10**(-L.camera));
 if($('physicalBar').innerHTML!==example)$('physicalBar').innerHTML=example;
 r.setAttribute('aria-valuetext',$('physicalBar').textContent+' per 80 screen pixels');
 const near=closestSubject(L.camera);
 scoreFrame(near,dt,near);
}
function trueLayers(){
 const L=lens,scale=Math.min(innerHeight,innerWidth*1.1),layers=[];
 const rx=canvas.width/innerWidth,ry=canvas.height/innerHeight;
 for(let j=0;j<2;j++){
  const i=L.pair[j],p=truePanels[j],b=p.box;
  const px=engine.project(i,L.camera,L.unit);
  p.pixels=px;
  const tiny=px<1,far=px>Math.max(b.width,b.height)*4096;
  p.locator.hidden=!(tiny||far);
  if(tiny||far)p.locator.textContent=tiny?'Below 1 px · Zoom in':'Beyond view · Zoom out';
  const full=px<=b.width*.89;
  p.line.style.width=Math.min(px,b.width*.89)+'px';
  p.line.hidden=tiny;p.line.classList.toggle('clipped',!full);
  p.status.innerHTML=numberText(px)+' px'+(!full?' · full span':'');
  if(tiny||far)continue;
  const x=b.left+b.width/2+L.pan[j][0]*px,y=b.top+b.height/2+L.pan[j][1]*px;
  const clip=[Math.round(b.left*rx),Math.round((innerHeight-b.bottom)*ry),Math.round(b.width*rx),Math.round(b.height*ry)];
  layers.push({i,x:2*x/innerWidth-1,y:.88-2*y/innerHeight,z:px/(trueSpan(i)*scale),g:1,blend:1,clip});
 }
 return layers;
}
