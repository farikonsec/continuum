// Distances on the three rails have different semantics.
const C=299792458;
const particleIds=[64,76,13,77,27,79,78,80];
const particleProps={64:['Spin 1','Electromagnetic force'],76:['Spin ½','Lepton'],13:['Spin ½','Quark'],77:['Spin 1','Strong force'],27:['Spin 1','Weak force'],79:['Spin 1','Weak force'],78:['Spin 0','Scalar field'],80:['Spin 2','Hypothetical']};
const waveSpecs=[
 [81,'Gravitational wave','Gravity','Spacetime strain',C/100,'A passing wave alternately stretches and squeezes a ring of free masses.','A plus-polarized gravitational wave travels perpendicular to the ring. The strain is greatly exaggerated. The wavelength follows from the frequency and the speed of light. This is a wave measurement, not evidence for individual gravitons.',.1,1000],
 [82,'Radio waves','Radio','Electromagnetic',C/1e8,'Oscillating electric and magnetic fields carry a radio signal.','A 100 MHz carrier is a familiar FM broadcast example. Each crest is one wavelength from the next. The two perpendicular fields peak together.',1e6,3e8],
 [83,'Sound in air','Sound','Longitudinal pressure wave',343/440,'Air moves back and forth as compressions travel through it.','The gold dots mark a group of air parcels. They oscillate along the direction of propagation, with no net transport over a cycle. This example uses dry air near 20 °C and an approximate sound speed of 343 m/s. Use Listen to hear the selected frequency.',100,1200],
 [84,'Microwaves','Microwave','Electromagnetic',C/2.45e9,'A microwave is a short-wavelength radio wave.','This example starts at 2.45 GHz. The fields oscillate in phase, perpendicular to each other and to the direction of travel.',1e9,3e11],
 [85,'Infrared','Infrared','Electromagnetic',1e-5,'Warm objects emit much of their radiation in the infrared.','The selected frequency is below the visible band. The orange tint is a visual code. Infrared spans a broad range of wavelengths.',4e11,3e14],
 [86,'Visible light','Visible','Electromagnetic',532e-9,'Sweep the frequency to move from deep red to violet.','The color approximates what we see at the selected wavelength. The perpendicular ribbons show electric and magnetic field components of a linearly polarized plane wave, normalized to the same display height.',C/720e-9,C/390e-9],
 [87,'Ultraviolet','UV','Electromagnetic',280e-9,'Ultraviolet light oscillates faster than visible violet light.','Ultraviolet spans wavelengths shorter than visible light. It is invisible to human eyes, so the animation uses violet as a code.',C/380e-9,C/12e-9],
 [88,'X-rays','X-ray','Electromagnetic',1e-10,'An X-ray wavelength can be comparable to atomic spacing.','The default is 0.1 nm in vacuum. X-ray diffraction can reveal how atoms are arranged in crystals. The color is illustrative.',C/10e-9,C/1e-11],
 [89,'Gamma rays','Gamma','Electromagnetic',1e-12,'These photons carry much more energy than visible light.','The example starts at one picometer. The boundaries of the electromagnetic bands are conventional. X-rays and gamma rays can overlap in energy and are often distinguished by their origin.',C/1e-11,C/1e-14]
];
groups.push('Waves');
const records=baseCatalogue.concat(waveSpecs.map(([id,n,s,k,l,c,d])=>[id,l,9,'Wavelength',n,k,s,d]));
const record=id=>records.find(q=>q[0]===id);
for(const [id,,,,,c] of waveSpecs)captions[id]=c;
const sets=[records.filter(r=>!particleIds.includes(r[0])&&r[2]!==9),waveSpecs.map(w=>record(w[0])),particleIds.map(record)];
let mode=0, catalogue,renderIDs,axes,scenes,lengths,HUMAN,TREE,LAST;
const at=id=>renderIDs.indexOf(id);
let heightM=1.70;
const lastVisited=[2,82,80];
function bindSet(m,focus){
 mode=m;catalogue=sets[m];renderIDs=catalogue.map(r=>r[0]);axes=catalogue.map(r=>r[3]);scenes=catalogue.map(r=>r.slice(4));
 HUMAN=at(21);TREE=at(20);LAST=renderIDs.length-1;
 lengths=new Float64Array(engine.memory.buffer,0,catalogue.length);
 // Particle thumbnails use unit zoom without a physical scale.
 lengths.set(catalogue.map(r=>r[1]??1));if(HUMAN>=0)lengths[HUMAN]=heightM;
 engine.setup(LAST,Math.max(0,at(focus)));engine.reset();
}
bindSet(0,2);
// Flat FLRW, matter + radiation + Lambda. Tabulate lookback history and the particle horizon.
const historyGrid=(()=>{let t=0,h=0,table=[[0,0,0]];const N=8192;
 for(let i=1;i<=N;i++){
  const a=(i-.5)/N,dh=1/(N*Math.sqrt(.000092+.315*a+.684908*a**4));
  t+=dh*a;h+=dh;table.push([i/N,t,h]);
 }
 return table.map(([a,x,y])=>[a,x/t,y/h]);
})();
function epoch(a){
 const u=Math.min(8192,a*8192),i=Math.min(8191,Math.floor(u));
 return historyGrid[i].map((v,k)=>v+(u-i)*(historyGrid[i+1][k]-v));
}
function scaleAtTime(f){
 let l=0,r=8192;
 while(r-l>1){let m=(l+r)>>1;if(historyGrid[m][1]<f)l=m;else r=m}
 return (l+(f-historyGrid[l][1])/(historyGrid[r][1]-historyGrid[l][1]))/8192;
}
function modelLength(i){
 const id=renderIDs[i];return (id===14||id===30)?engine.separation(i,expansion)*(id===14?epoch(expansion)[2]:1):lengths[i];
}
let waveFrequency=1,wavePhase=0;
const waveSpeed=id=>id===83?343:C;
const waveById=id=>waveSpecs[id-81];
