// A single pixel scale for two reference lengths. The object meshes have
// different framing and sometimes different measurement axes.
const modelSpan={3:.55,4:.502,5:.418,6:.538,7:.514,14:.572,18:.528,19:.34,20:.608,21:.608,22:.51,23:.51,24:.51,25:.534,46:.592,47:.532,48:.532,49:.473,50:.528,51:.562,52:.51,53:.242,54:.44,55:.491,56:.182,58:.502,62:.39,63:.527,90:.772,91:.401,92:.52,93:.549,94:.526,95:.544};
function span(i){
 const id=renderIDs[i];
 if(id===14)return .572*expansion*epoch(expansion)[2];
 return modelSpan[id]??.504;
}
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function leavePair(){
 trip=null;locked=null;
 $('stage').hidden=true;
 document.body.classList.remove('together');
}
function beginTrip(to){
 const from=current;
 leavePair();
 if(mode||from===to||from<0||!Number.isInteger(to)||to<0||to>LAST)return;
 prior=from;
 if(still)return;
 trip={from,to,time:0};
 // A direct index jump must not flash every intermediate subject.
 if(Math.abs(to-from)>1)engine.position.value=to;
}
function tickTrip(dt){
 if(trip){
  trip.time+=dt;
  if(trip.time>=1.95)trip=null;
 }
}
function focusPair(i){
 const other=livePair.find(k=>k!==i);
 leavePair();setPlay(false);engine.seek(i);engine.position.value=i;update(0);prior=other;
 if(!still)trip={from:other,to:i,time:1.33};
}
function hold(){
 setPlay(false);
 if(mode)return;
 if(locked){focusPair(current);return}
 locked=livePair&&livePair.includes(current)?livePair.slice():[current,prior];
 if(!locked.includes(current)||locked.some(i=>i<0||i>LAST)){locked=null;return}
 prior=locked.find(i=>i!==current)??-1;
 engine.seek(current);engine.position.value=current;trip=null;
}
$('versus').onclick=hold;
$('hold').onclick=hold;
$('leftItem').onclick=()=>focusPair(livePair[0]);
$('rightItem').onclick=()=>focusPair(livePair[1]);
function single(i,z=1,g=1){return {i,z,g,x:0,y:0,blend:0}}
let livePair=null,stamp='';
function compose(){
 let pair=null,v=.5;
 const x=engine.position.value,left=Math.floor(x);
 if(!mode){
  if(locked)pair=locked;
  else if(trip){
   const a=trip.time;
   pair=[trip.from,trip.to];
   v=a<.62?.5*a/.62:a<=1.33?.5:.5+.5*(a-1.33)/.62;
  }else if(left>=0&&left<LAST&&x-left>.015&&x-left<.985){
   pair=[left,left+1];v=x-left;
  }
 }
 const b=pair?ease(Math.min(v,1-v)/.36):0;
 const show=b>.54;
 document.body.classList.toggle('together',show);
 $('versus').hidden=!!mode||show||prior<0||prior===current;
 if(!$('versus').hidden&&$('vsName').textContent!==scenes[prior][0])$('vsName').textContent=scenes[prior][0];
 $('stage').hidden=!show;
 if(!pair){
  livePair=null;
  if(!mode)return [single(current,x<0||x>LAST?engine.zoom(current):1)];
  const layers=[];
  for(let i=0;i<=LAST;i++)if(engine.weight(i)>.00001)layers.push(single(i,engine.zoom(i),engine.weight(i)));
  return layers;
 }
 // Keep the larger reference on the left in either direction.
 const [big,small]=pair.slice().sort((a,b)=>modelLength(b)-modelLength(a));
 livePair=[big,small];
 const L=modelLength(big),S=modelLength(small),ratio=L/S;
 const maxW=Math.min(innerWidth*.346,innerHeight*.351);
 const scale=Math.min(innerHeight,innerWidth*1.1);
 const wide=i=>({91:1.79,53:1.94,5:1.8,56:1.2,92:1.38,93:1.33,10:1.4})[renderIDs[i]]??1;
 const ruler=Math.min(maxW/wide(big),maxW*ratio/wide(small));
 const short=engine.sharedSpan(ruler,L,S);
 // The ruler remains at actual scale, even for an enlarged inset.
 const magnification=short<14?Math.max(2,Math.ceil(ruler*.255/short)):1;
 const shift=innerWidth<700?.236:.211;
 const mid=innerHeight<540?.421:.44;
 const labelY=mid*innerHeight+maxW*.57;
 if(show){
  $('stage').style.opacity=clamp((b-.54)/.28,0,1);
  const key=[big,small,L,S,innerWidth,innerHeight,!!locked].join('/');
  if(stamp!==key){
   stamp=key;
   $('hold').textContent=locked?'Return to view':'Hold comparison';
   $('hold').setAttribute('aria-pressed',!!locked);
   $('stage').style.setProperty('--sep',shift*100+'%');
   $('stage').style.setProperty('--label',labelY+'px');
   $('mult').innerHTML=numberText(ratio)+'×';
   for(const [j,i] of livePair.entries()){
    const btn=$(j?'rightItem':'leftItem');
    btn.title='Focus on '+scenes[i][0];
    const bar=btn.querySelector('i');
    bar.style.width=(j?short:ruler)+'px';
    bar.style.setProperty('--spacing',short+'px');
    bar.classList.toggle('divisions',j===0&&ratio>1.03&&short>=5);
    bar.classList.toggle('unresolved',j===1&&short<1);
    btn.querySelector('b').textContent=scenes[i][0];
    btn.querySelector('span').innerHTML=metric(modelLength(i));
    btn.querySelector('small').textContent=renderIDs[i]===30?'Region span':axes[i];
   }
   $('inset').hidden=magnification===1;
   if(magnification!==1)$('inset').innerHTML='View enlarged '+numberText(magnification)+'×';
  }
 }
 const active=pair[v<.5?0:1];
 return livePair.map((i,j)=>{
  const target=(j?short*magnification:ruler)/(span(i)*scale);
  const main=i===active;
  const z=main?Math.exp(b*Math.log(target)):target*(.66+.34*b);
  return {i,x:(j?1:-1)*shift*2*(main?b:1),y:(.44-mid)*2*b,z,g:main?1:b,blend:b};
 });
}
