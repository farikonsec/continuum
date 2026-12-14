engine.helix();
let helixData=new Float32Array(engine.memory.buffer,1024,45*10);
gl.useProgram(visual);
gl.uniform3fv(loc(visual,'dna[0]'),helixData.filter((x,i)=>i%10<3));
const dots=program(`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec2 attr;
uniform int scene;uniform float expansion,horizon;
uniform float t,zoom,yaw,pitch,weight;
uniform vec2 res,offset;uniform float gain,paired,exact;
out vec3 hue;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=pos;
 float size=1.,brightness=attr.y;
 float scale=min(res.y,res.x*1.1);
 if(scene==69){p.xz=rot(yaw+.19*t)*p.xz;p.yz=rot(pitch+.11*t)*p.yz;p*=.155;size=attr.x>.5?28.:5.;hue=vec3(.18,.73,.96)*(.64+1.8*p.z)*(attr.x>.5?2.3:.61);}else if(scene==30){
  p.xz=rot(yaw)*p.xz;p.yz=rot(-pitch)*p.yz;
  p*=.39*expansion;
  hue=mix(vec3(.27,.54,1.),vec3(1.,.64,.25),attr.x)*(.25+.99*attr.y);
  size=1.8+12.*pow(attr.y,5.);
 }else if(scene>=70&&scene<=75){
  int shells=scene==71?6:scene==70||scene==72?3:scene==75?1:2;
  // Sample principal-shell populations using an independent uniform variate.
  float u=attr.y*(scene==71?79.:scene==70?11.:scene==72?14.:scene==73?6.:scene==74?8.:2.);
  int k=u<2.?0:u<10.?1:u<28.?2:u<60.?3:u<78.?4:5;
  float r=float(k+1)/float(shells);
  p.xz=rot(yaw)*p.xz;p.yz=rot(-pitch)*p.yz;
  p=normalize(p)*(.258*r*(.78+.24*attr.x));
  hue=(.53+.46*cos(float(scene)*1.75+vec3(0.,2.,4.)+r*2.))*.35;
  size=1.55+.64*r;
 }else if(scene>=31&&scene<=35){
  float r=length(p.xz);
  if(scene==32){p.z*=.81;p.y*=.65;}
  if(scene==33||scene==31){
   float a=atan(p.z,p.x);
   p.xz=vec2(cos(a),sin(a))*r;
   if(scene==33&&attr.y>.91)p=vec3(1.43,.05,.41)+p*.25;
  }
  if(scene==34){p.y*=1.65;p.xz=rot(51.*r)*p.xz;}
  if(scene==35){p.x*=.86;p.z*=.48;p.z+=.27*sin(p.x*2.8);p.y*=2.2;}
  p.xz=rot(yaw+t*.026)*p.xz;
  float incl=scene==31?.73:scene==32?.31:scene==33?1.23:scene==34?.126:.94;
  p.yz=rot(-incl-pitch)*p.yz;
  p.xy=rot(scene==32?.54:scene==34?.12:scene==35?-.55:-.28)*p.xy;
  p*=scene==31?.291:scene==32?.309:scene==33?.211:scene==34?.31:.32;
  hue=mix(vec3(.24,.53,1.),vec3(1.,.68,.41),smoothstep(.24,.92,attr.x));
  if(scene==34)hue=mix(hue,vec3(1.,.77,.54),.76)*(.21+.74*smoothstep(.01,.034,abs(p.y)));
  if(scene==35)hue=mix(vec3(.17,.37,1.),vec3(1.,.28,.53),attr.x*.52);
  size=1.15+3.*pow(brightness,15.);
  hue*=(.104+.42*pow(brightness,6.))*(.27+.73*smoothstep(.0,.1,length(p)));
 }else if(scene==14||scene==15||scene==16||scene==20){
  float r=length(p);
  p.xz=rot(yaw+t*(scene==20?.08:scene==14?0.:.039))*p.xz;
  p.yz=rot(-pitch)*p.yz;
  if(scene==14){p*=expansion;p.xy=rot(.35)*p.xy;p.yz=rot(.85)*p.yz;}
  p*=scene==20?.304:.288;
  if(scene==14){
   hue=mix(vec3(.18,.51,1.),vec3(1.,.51,.16),attr.x)*(.08+.42*brightness);
   hue*=(1.-smoothstep(.965*horizon,horizon,r))*(.42+.66*expansion);
   size=1.04+1.96*pow(brightness,13.);
  }else if(scene==15){
   hue=mix(vec3(.08,.49,.94),vec3(1.,.53,.16),attr.x)*(.1+.43*brightness);
   size=1.28+2.1*pow(brightness,6.);
  }else if(scene==16){
   hue=mix(vec3(.2,.55,1.),vec3(1.,.69,.36),attr.x)*(.15+.46*brightness);
   size=1.4+4.*pow(brightness,4.);
  }else{
   hue=attr.x<0.?vec3(.71,.255,.075)*.22:mix(vec3(.023,.147,.083),vec3(.76,.92,.31),attr.x)*(.17+.32*brightness);
   hue*=clamp(.72-p.x*3.+p.z*2.,.27,1.5);
   size=1.85+1.94*brightness;
  }
 }else if(scene==1){
  p.xz=rot(yaw+t*.022)*p.xz;
  p.yz=rot(-pitch-.63)*p.yz;
  p.xy=rot(.38)*p.xy;
  p*=.34;
  hue=mix(vec3(.28,.54,1.),vec3(1.,.69,.38),smoothstep(.29,.89,attr.x));
  size=1.1+3.2*pow(brightness,14.);
  hue*=(.099+.63*pow(brightness,6.))*mix(.35,1.,smoothstep(.0,.11,length(p)));
 }else if(scene==0){
  p.xz=rot(yaw+t*.037)*p.xz;
  p.yz=rot(-pitch-.48)*p.yz;
  p*=.284;
  hue=mix(vec3(.31,.39,1.),vec3(1.,.61,.28),attr.x)*(.16+.44*brightness);
  size=1.1+3.1*pow(brightness,18.);
 }else{
  p.xz=rot(yaw)*p.xz;
  p.yz=rot(-pitch)*p.yz;
  p*=.26;
  hue=mix(vec3(.65,.87,1.),vec3(.16,.38,1.),smoothstep(.14,.82,attr.x))*(.1+.5*brightness);
  size=1.3+1.6*pow(brightness,5.);
 }
 if(scene==11||(scene>=70&&scene<=75))hue*=.92+.87*cos(float(gl_VertexID)*2.39996+t*(1.8+3.*attr.x));
 float perspective=exact>.5||scene==14||scene==30?1.:1./max(.12,1.-p.z*.81*zoom);
 gl_Position=vec4(p.xy*zoom*scale*2./res*perspective+vec2(0.,.12)+offset,0.,1.);
 gl_PointSize=clamp(size*scale/805.*pow(perspective*zoom,.62),1.3,20.);
 if(exact>.5)gl_PointSize=min(gl_PointSize,max(1.,zoom*scale*.018));
 hue*=gain*mix(1.,1.-smoothstep(.31,.47,length(p.xy)),paired);
}`,`#version 300 es
precision highp float;
in vec3 hue;
out vec4 color;
void main(){vec2 d=gl_PointCoord-.5;color=vec4(hue*exp(-12.*dot(d,d)),1.);}`);
const buffers={};
function geometry(id,n){
 const data=new Float32Array(engine.memory.buffer,2162688,5*n);
 if(id<14){engine.points(id,n);return}
 let seed=7041;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),g=()=>rnd()+rnd()+rnd()-1.5;
 const {cos,sin,pow,sqrt}=Math;
 if(id===14)engine.points(0,n);
 if(id===30){for(let k=0;k<n;k++){data.set([g()*2,g()*2,g()*2,rnd(),rnd()],k*5)}return}
 if(id===33){
  engine.points(1,n);
  for(let k=0;k<n;k++){
   let i=k*5,r=Math.hypot(data[i],data[i+2]),a=Math.log(.16+r)*2.6+Math.PI*(k%2)+g()*.29;
   if(k%4!==0){data[i]=r*cos(a);data[i+2]=r*sin(a)}
  }
  return;
 }
 let x,y,z,s,c;
 for(let i=0;i<n;i++){
  const a=rnd()*6.283, u=rnd(), v=rnd(), b=rnd();
  let X,Y,Z,C;
  if(id===14){
   const k=i*5;
   X=data[k];Y=data[k+1];Z=data[k+2];
   const r=Math.hypot(X,Y,Z);
   const m=Math.min(.48,(.77+.23*b)/Math.max(r,1e-8));
   X*=m;Y*=m;Z*=m;C=sqrt(u);
  }else if(id===15){
   const j=i%370, theta=j*2.4, branch=j%9, angle=branch*2.4;
   const w=.014+.025*u;
   X=(1.33*cos(angle)+.28*cos(theta))*u+.23*sin(u*5.)+g()*w;
   Y=(.63*sin(angle)+.29*cos(theta*1.2))*u+.18*cos(u*4.)+g()*w;
   Z=(.56*sin(theta)+.34*cos(angle))*u+.19*sin(u*7.)+g()*w;
   C=branch===2||branch===3?.09:.76+v*.2;
  }else if(id===16){
   if(i%30===0){x=g()*.81;y=g()*.74;z=g()*.65;s=.009+pow(rnd(),7)*.056;c=rnd()}
   X=x+s*g();Y=y+s*g()*.74;Z=z+s*g();C=c;
  }else{
   if(i%570===0){x=rnd()*6.283;y=.17+.82*rnd();z=.08+.34*(1.-y)*rnd()+.088*sin(3.14*y);c=rnd()}
   if(b<.106){
    Y=u*2-1;X=.041*(1.35-u)*cos(a);Z=.041*(1.35-u)*sin(a);C=-1;
   }else{
    const theta=x+g()*.43;
    const r=z*sqrt(v)*(1.-.97*pow(y,14));
    X=r*cos(theta);Z=r*sin(theta);Y=2*y-1+.047*g()+.095*v*v-.18*r;
    C=.12*c+.4*pow(v,3)+.22*u;
   }
  }
  let k=i*5;data[k]=X;data[k+1]=Y;data[k+2]=Z;data[k+3]=C;data[k+4]=rnd();
 }
}
for(const [id,n] of [[30,3400],[33,168000],[14,120000],[15,126000],[16,39510],[20,106000],[0,215000],[1,260000],[11,125000]]){
 geometry(id,n);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(engine.memory.buffer,2162688,5*n),gl.STATIC_DRAW);
 for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3-j,gl.FLOAT,false,20,12*j);}
 buffers[id]={vao,n};gl.bindVertexArray(null);
}
function drawPoints(index){
 const id=renderIDs[index];
 const buffer=buffers[id]||(id>=31&&id<=35?buffers[1]:id>=70&&id<=75?buffers[11]:null);if(!buffer)return;
 uniforms(dots,index);gl.bindVertexArray(buffer.vao);gl.drawArrays(gl.POINTS,0,buffer.n);gl.bindVertexArray(null);
}
// Truncate an icosahedron at one third of each edge to form a C60 cage.
function cage(){
 const phi=(1+Math.sqrt(5))/2,verts=[],atoms=[],rows=[];
 for(let x of [-1,1])for(let y of [-phi,phi])verts.push([0,x,y],[x,y,0],[y,0,x]);
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 for(const a of verts)for(const b of verts)if(Math.abs(d(a,b)-2)<.001)atoms.push(mix(a,b,1/3));
 for(const a of atoms){
  rows.push(...a,1,1);
  for(const b of atoms)if(Math.abs(d(a,b)-2/3)<.001)
   for(let i=1;i<17;i++)rows.push(...mix(a,b,i/34),0,0);
 }
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rows),gl.STATIC_DRAW);
 for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3-j,gl.FLOAT,false,20,12*j)}
 gl.bindVertexArray(null);buffers[69]={vao,n:rows.length/5};
}
cage();
