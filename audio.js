// Original, locally synthesized ambient score. No network or media files.
let score=null,muted=true;
function createScore(){
 const ctx=new (window.AudioContext||window.webkitAudioContext)();
 const bus=ctx.createGain(),master=ctx.createGain(),analyser=ctx.createAnalyser(),reverb=ctx.createConvolver(),wet=ctx.createGain(),lim=ctx.createDynamicsCompressor();
 master.gain.value=0;wet.gain.value=.32;
 bus.connect(lim);bus.connect(reverb).connect(wet).connect(lim);
 lim.threshold.value=-20;lim.ratio.value=4;
 const output=ctx.createGain();output.gain.value=2.1;lim.connect(master).connect(output).connect(analyser).connect(ctx.destination);
 const impulse=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*3.6),ctx.sampleRate);
 for(let k=0;k<2;k++){
  const data=impulse.getChannelData(k);
  for(let i=0;i<data.length;i++)data[i]=(2*Math.random()-1)*Math.pow(1-i/data.length,3.7);
 }
 reverb.buffer=impulse;
 const wind=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gust=ctx.createGain();
 wind.buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
 const data=wind.buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1;
 wind.loop=true;tone.type='bandpass';tone.Q.value=1.15;gust.gain.value=0;
 wind.connect(tone).connect(gust).connect(bus);wind.start();
 // A 16-bar progression with shared tones, pulsed bass and stereo echoes.
 const delay=ctx.createDelay(2),feedback=ctx.createGain(),echo=ctx.createGain(),lp=ctx.createBiquadFilter();
 delay.delayTime.value=.625;feedback.gain.value=.22;echo.gain.value=.2;
 lp.type='lowpass';lp.frequency.value=1750;
 delay.connect(lp).connect(feedback).connect(delay);lp.connect(echo).connect(bus);
 const chords=[
  [38,45,54,57,61,64,69],[33,45,52,57,59,64,69],[35,42,50,54,57,62,66],[31,43,50,54,59,62,69],
  [38,45,52,54,57,62,66],[42,49,52,57,61,66,69],[31,43,50,54,57,62,71],[33,45,52,57,59,64,69],
  [35,47,54,57,62,66,69],[33,45,52,57,61,64,71],[31,43,50,54,59,62,69],[38,45,54,57,61,64,69],
  [40,47,52,55,59,62,66],[35,42,50,54,57,62,66],[31,43,50,54,57,62,71],[33,45,52,57,59,64,69]
 ];
 const hz=n=>440*2**((n-69)/12);
 function note(n,at,amp,life,pan,pad=false){
  const pos=ctx.createStereoPanner();pos.pan.value=pan;
  pos.connect(bus);if(!pad)pos.connect(delay);
  const partials=pad?[[1,.64],[1.003,.46],[2,.12]]:[[1,1],[2.001,.21],[3.002,.083],[4.007,.038]];
  for(const [ratio,gain] of partials){
   const osc=ctx.createOscillator(),env=ctx.createGain();
   const dur=life/(pad?1:Math.sqrt(ratio)),attack=pad?.73:.018+.018/ratio;
   osc.frequency.value=hz(n)*ratio;
   env.gain.setValueAtTime(0,at);
   env.gain.linearRampToValueAtTime(gain*amp,at+attack);
   if(pad)env.gain.linearRampToValueAtTime(gain*amp*.91,at+dur*.62);
   env.gain.exponentialRampToValueAtTime(.00001,at+dur);
   osc.connect(env).connect(pos);osc.start(at);osc.stop(at+dur+.08);
  }
 }
 const patterns=[
  [5,-1,4,-1,3,-1,-1,-1],[4,-1,-1,3,5,-1,6,-1],[5,-1,4,-1,-1,-1,3,-1],[2,-1,4,-1,-1,-1,-1,-1],
  [3,-1,5,4,-1,-1,3,-1],[2,-1,-1,3,5,-1,-1,-1],[4,-1,5,-1,6,-1,5,-1],[4,-1,-1,-1,-1,-1,-1,-1]
 ];
 function beat(step,at,group){
  const bar=Math.floor(step/8),i=step%8,notes=chords[bar%16],tempo=60/72/2;
  if(i===0){
   for(let j=1;j<=4;j++)note(notes[j],at+.024*j,.038/(1+j*.14),tempo*12,(j%2?1:-1)*.14*j,true);
   note(notes[0],at,.091,3.76,.02);
  }
  const pattern=patterns[(bar+(bar>=8?3:0))%8],k=pattern[i];
  if(k>=0)note(notes[k]+(group===3&&k<5?12:0),at,.089*(i===0?1:.7),3.17,.37*Math.sin(step*.66));
  if(i===4&&group!==0)note(notes[1],at,.049,2.87,-.17);
  if((i===1||i===5||i===7)&&(group===2||group===3||bar%4===2)){
   note(notes[[2,3,4,5][(bar+i)%4]],at+.018,.028,2.36,i===5?-.63:.52);
  }
  if(i===6&&(bar%4===3||bar%4===0))note(notes[5]+12,at,.021,4.05,-.36);
 }
 return {ctx,master,analyser,tone,gust,beat,note,chords,step:0,next:0,prev:-1,idx:-1,lastNote:-10};
}
const volume=()=>Number($('volume').value)/100;
$('volume').oninput=()=>{if(score&&!muted)score.master.gain.setTargetAtTime(volume(),score.ctx.currentTime,.06)};
const speaker=$('sound');
function soundState(){
 speaker.setAttribute('aria-pressed',!muted);
 speaker.title=muted?'Enable sound (S)':'Mute sound (S)';
 speaker.setAttribute('aria-label',speaker.title);
 $('soundText').textContent=muted?'Sound off':'Sound on';
 $('waves').style.display=muted?'none':'';
 $('silent').style.display=muted?'':'none';
}
soundState();
speaker.onclick=async()=>{
 try{
  if(!score)score=createScore();
  if(score.ctx.state!=='running')await score.ctx.resume();
  muted=!muted;soundState();
  score.prev=-1;score.next=score.ctx.currentTime+.08;score.step=0;score.idx=-1;
  $('volume').hidden=muted;
  score.master.gain.setTargetAtTime(muted?0:volume(),score.ctx.currentTime,.07);
 }catch(err){$('soundText').textContent='Unavailable';console.warn(err)}
};

function scoreFrame(x,dt,subject=current){
 if(!score||muted||document.hidden)return;
 const s=score,now=s.ctx.currentTime;
 const speed=s.prev<0?0:Math.min(1,Math.abs(x-s.prev)/Math.max(dt,.016)*.53);
 const dir=x<s.prev?-1:1;s.prev=x;
 const section=catalogue[subject][2];
 const group=section<2?0:section<4?1:section<6?2:3;
 s.group=group;
 s.tone.frequency.setTargetAtTime(123+310*x/LAST+speed*(dir>0?490:224),now,.29);
 s.gust.gain.setTargetAtTime(.008+.112*speed,now,.22);
 if(s.next<now-.15)s.next=now+.04;
 while(s.next<now+.54){
  s.beat(s.step,s.next,group);s.next+=60/72/2;s.step=(s.step+1)%128;
 }
 if(s.idx!==subject&&now-s.lastNote>1.8){
  const chord=s.chords[Math.floor(((s.step+126)%128)/8)];
  s.note(chord[dir>0?5:3],now+.07,.032,3.14,dir*.54);
  s.idx=subject;s.lastNote=now;
 }
}
document.addEventListener('visibilitychange',()=>{
 if(score&&!muted)score.master.gain.setTargetAtTime(document.hidden?0:volume(),score.ctx.currentTime,.12);
});
