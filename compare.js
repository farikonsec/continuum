$('tinyPerson').appendChild($('compare').querySelector('svg').cloneNode(true));
const comparePanel=$('comparison'),heightInput=$('height');
const fmt=n=>Number(n.toPrecision(3)).toLocaleString('en-US',{maximumSignificantDigits:3});
function numberText(n){
 if(n<1e6&&n>=.001)return fmt(n);
 if(n>=1e6&&n<1e15){
  let i=Math.floor(Math.log10(n)/3);return fmt(n/(1000**i))+' '+['','','million','billion','trillion'][i];
 }
 const e=Math.floor(Math.log10(n));
 return fmt(n/10**e)+' × 10<sup>'+String(e).replace('-','−')+'</sup>';
}
function metric(m){
 if(m>=1e-15&&m<1e7)return measureText(m);
 const e=Math.floor(Math.log10(m)),co=fmt(m/10**e);
 return (co==='1'?'':co+' × ')+'10<sup>'+String(e).replace('-','−')+'</sup> m';
}
function measureText(m){
 let units=[[9.46e15,'light-years'],[1e3,'km'],[1,'m'],[.01,'cm'],[.001,'mm'],[1e-6,'µm'],[1e-9,'nm'],[1e-12,'pm'],[1e-15,'fm']];
 for(const [n,s] of units)if(m>=n)return numberText(m/n)+' '+s;
 return numberText(m)+' m';
}
function comparison(i){
 const id=renderIDs[i],group=catalogue[i][2];
 if(id===90)return [91,'elephant shoulder height'];
 if(id===91)return [21,'human height'];
 if(id===92)return [93,'ant body length'];
 if(id===93)return [92,'bee body length'];
 if(id===94||id===95)return [56,'hair width'];
 if(id===24)return [71,'gold-atom width'];
 if(id===71)return [24,'SARS-CoV-2 diameter'];
 if(id===2||group===2)return id===4?[6,'Earth diameter']:[4,'Sun diameter'];
 if(id===1)return [32,'Andromeda disk'];
 if(group<=1)return [1,'Milky Way disk'];
 if(group===3)return id===6?[18,'Moon diameter']:[6,'Earth diameter'];
 if(id===20||id===21)return null;
 if(id===22)return [49,'apple width'];
 if(id===56)return [9,'red cell width'];
 if(group===4)return lengths[i]<.01?[56,'hair width']:[22,'tennis ball'];
 if(group===5)return id===9?[56,'hair width']:[9,'red cell width'];
 if(group===6)return id===10?[11,'hydrogen atom']:[10,'DNA width'];
 if(group===7)return id===11?[73,'carbon atom']:[11,'hydrogen atom'];
 return id===12?[26,'carbon nucleus']:[12,'proton width'];
}
function contextual(size){
 const ref=comparison(current);if(!ref){$('context').textContent='';$('relative').textContent='';return}
 const [id,unit]=ref,other=lengths[at(id)],n=size/other;
 const short=id===24?'1 / '+fmt(1/n)+' of a virion diameter':(n>=.001&&n<1e6?fmt(n):numberText(n))+' × '+(id===4?'solar diameter':id===6?'Earth diameter':id===1?'Milky Way width':unit);
 $('context').innerHTML=short;$('context').title='Compare with '+unit;
 const labels=[scenes[current][0],scenes[at(id)][0]],pct=[size,other].map(v=>v/Math.max(size,other)*100);
 const bars=n<.003||n>333?'':labels.map((label,i)=>'<small>'+label+'</small><div class="bar '+(i?'ref':'')+'" style="width:'+pct[i]+'%"></div>').join('');
 const circles=[2,3].includes(catalogue[current][2])&&Math.min(...pct)>.8;
 const tone=renderIDs[current]===42||renderIDs[current]===45?'#9dc9ff':catalogue[current][2]===3?'#86afdc':'#ff7227';
 const pair=labels.map((txt,j)=>'<div class="orbitCell"><div><i style="width:'+pct[j]+'px;--tone:'+(j===0?tone:id===4?'#ffc53f':'#5da6ff')+'"></i></div><small>'+txt+'</small></div>').join('');
 $('relative').innerHTML='<b>'+short+'</b>'+(circles?'<div class="pair">'+pair+'</div>':bars?'<div style="margin-top:9px">'+bars+'</div>':'<small>Reference · '+unit+'</small>');
}
function refreshCompare(){
 const h=lengths[HUMAN],size=modelLength(current),n=[14,30].includes(renderIDs[current])?size/h:engine.compare(current,h),count=numberText(n);
 const isYou=current===HUMAN,large=size>h;
 contextual(size);
 $('ratio').innerHTML=isYou?'Adjust height':large?count+' human heights':count+' per human height';
 $('compare').title='Compare with a '+h.toFixed(2)+' m person (C)';
 $('compareTitle').textContent=scenes[current][0];
 $('measure').innerHTML=(renderIDs[current]===30?'Region span':axes[current])+' · '+measureText(size);
 $('humanHeight').textContent=h.toFixed(2)+' m';
 $('howMany').innerHTML=isYou?'This figure matches your reference height.':large?'It takes about <b>'+count+' people</b> standing head to toe to span this distance.':'About <b>'+count+'</b> of these lengths fit into the height of one person.';
 $('jump').textContent=isYou?'Back to scene':'Visit human scale';
 $('jump').onclick=()=>{comparePanel.close();if(!isYou){engine.reset();go(HUMAN)}};
 $('decades').textContent=isYou?'Same height':Math.log10(n).toFixed(2)+' orders of magnitude';
 const analog={6:'If Earth shrank to the size of a tennis ball, a person would be only '+fmt(h*.067/size*1e9)+' nanometers tall.',20:'The small figure next to the tree shows a person at this scale.',21:'Use the slider to personalize all the comparisons.',29:'The Planck length is a unit. The lattice is an artistic illustration.'};
 $('analog').textContent=analog[renderIDs[current]]||'Each step on this logarithmic scale represents up to a tenfold change in length.';
 const k=Math.max(1,Math.ceil(Math.log10(n)));
 $('ladder').innerHTML=Array.from({length:k},(_,j)=>'<i style="animation-delay:'+j*.021+'s;height:'+ (8+22*(large?j+1:k-j)/k)+'px"></i>').join('');
 $('scaleCaption').textContent=isYou?'Human reference':large?'Human → '+scenes[current][2]:scenes[current][2]+' → Human';
 $('humanRuler').hidden=!isYou;
 $('tinyPerson').hidden=current!==TREE;
 $('metric').textContent=h.toFixed(2)+' m';
}
heightInput.oninput=()=>{heightM=lengths[HUMAN]=Number(heightInput.value)/100;refreshCompare()};
$('context').onclick=$('compare').onclick=()=>{if(mode){$('info').click();return}setPlay(false);engine.seek(current);if([14,30].includes(renderIDs[current]))expanding=false;refreshCompare();comparePanel.showModal()};
function layoutRail(){
 labels.forEach(a=>a.style.visibility="hidden");
 const used=[],width=rail.clientWidth;
 for(let j of new Set(mode?[current,...labels.keys()]:[current,HUMAN,0,LAST,...[2,4,6,90,93,1,10,12,9,24,11,49,20,56,19,30,50,36,23,65].map(at)])){
  if(j<0)continue;
  const a=labels[j],w=a.offsetWidth,x=Math.max(w*.42,Math.min(width-w*.42,width*j/LAST));
  const ok=used.every(([l,r])=>x+w/2+14<l||x-w/2-14>r);
  a.style.visibility=ok?'visible':'hidden';
  a.style.left=x+'px';a.style.transform='translate(-50%,-50%)';
  if(ok)used.push([x-w/2,x+w/2]);
 }
}
addEventListener('resize',layoutRail);
