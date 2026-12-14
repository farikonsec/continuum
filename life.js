// Swept cross-sections and surfaces of revolution. Local +Z faces the observer.
const lifeCache=new Map();
function makeLife(id){
 const {cos,sin,sqrt,hypot,PI}=Math,T=2*PI;
 const vertices=[],tris=[],glass=[];
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k);
 const norm=a=>mul(a,1/(hypot(...a)||1));
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 let seed=3321;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function surface(rows,cols,point,tint,mat=0,part=0,alpha=1){
  const base=vertices.length/12,n=cols+1,idx=alpha<1?glass:tris;
  const rgb=[tint>>16,(tint>>8)&255,tint&255].map(v=>(v/255)**2);
  const at=(i,j)=>point(i/rows,j*T/cols);
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const p=at(i,j),u=sub(at(Math.min(i+1,rows),j),at(Math.max(0,i-1),j)),v=sub(at(i,j+1),at(i,j-1));
   const normal=norm(cross(v,u));
   vertices.push(...p,...normal,...rgb,mat,part,alpha);
   const k=base+i*n+j;
   if(i<rows&&j<cols)idx.push(k,k+n,k+1,k+1,k+n,k+n+1);
  }
 }
 function egg(p,r,col,mat=0,part=0,alpha=1,n=24){
  surface(n,2*n,(u,a)=>{const f=(u-.5)*3.1414;return [p[0]+r[0]*cos(f)*cos(a),p[1]+r[1]*sin(f),p[2]+r[2]*cos(f)*sin(a)]},col,mat,part,alpha);
 }
 // Catmull-Rom centreline, variable radii, parallel transported frames.
 function tube(path,c,mat=0,part=0,cols=12,steps=5,alpha=1,up=[0,0,1]){
  const len=(path.length-1)*steps;
  function knot(i){return path[Math.min(path.length-1,Math.max(0,i))]}
  const centers=[],axes=[];
  for(let i=0;i<=len;i++){
   const k=Math.floor(i/steps),x=i/steps-k,A=knot(k-1),B=knot(k),D=knot(k+1),E=knot(k+2);
   centers.push(B.map((b,j)=>b+.5*x*((D[j]-A[j])+x*(2*A[j]-5*b+4*D[j]-E[j]+x*(3*(b-D[j])+E[j]-A[j])))));
  }
  for(let i=0;i<=len;i++){
   const dir=norm(sub(centers[Math.min(len,i+1)].slice(0,3),centers[Math.max(i-1,0)]));
   if(Math.abs(dir.reduce((v,q,k)=>v+q*up[k],0))>.998)up=[0,1,0];
   const axis=norm(cross(up,dir));up=norm(cross(dir,axis));axes.push([axis,up]);
  }
  surface(len,cols,(u,a)=>{
   let i=Math.round(u*len),[x,y,z,h,w=h]=centers[i],[v,b]=axes[i];
   return add(add([x,y,z],mul(v,Math.max(.0001,h)*cos(a))),mul(b,Math.max(.0001,w)*sin(a)));
  },c,mat,part,alpha);
 }
 function eye(x,y,z,r){
  egg([x,y,z],[r,r*.86,r*.76],0x171116,3);
  egg([x-r*.27,y+r*.28,z+Math.sign(z)*r*.66],[r*.17,r*.14,r*.12],0xffefce,7,0,1,10);
 }
 if(id===90){
  const blue=0x64889b;
  tube([[-1,.033,0,.001,.001],[-.98,.029,0,.036,.092],[-.91,.018,0,.070,.125],[-.72,.012,0,.107,.137],[-.52,0,0,.139,.147],[-.27,-.017,0,.154,.145],[.05,-.025,0,.143,.124],[.37,-.022,0,.102,.078],[.65,-.016,0,.066,.036],[.86,-.007,0,.042,.023],[.986,0,0,.001,.002]],blue,1,0,64,10);
  tube([[.42,.056,0,.001],[.51,.102,0,.03],[.55,.127,0,.018],[.59,.144,0,0]],blue,1,0,20);
  for(let s of [-1,1]){
   tube([[.845,0,0,.035,.088],[.884,.009,s*.105,.029,.101],[.92,.012,s*.212,.018,.065],[.988,.024,s*.319,.001,.001]],blue,1,0,28,9,1,[1,0,0]);
   tube([[-.49,-.023,s*.109,.041,.021],[-.38,-.091,s*.18,.047,.025],[-.22,-.141,s*.222,.029,.014],[-.125,-.151,s*.239,.001,.001]],0x547e94,1,0,24);
   tube([[-.993,.027,0,.003],[-.973,.029,s*.101,.004],[-.91,.017,s*.126,.004],[-.72,-.004,s*.137,.004],[-.635,-.022,s*.142,.002]],0x172d3a);
   eye(-.606,.009,.143*s,.011);
   egg([-.726,.114,.019*s],[.021,.005,.006],0x253c47);
  }
 }else if(id===91){
  const hide=0x877b70;
  tube([[-.57,.19,0,0,0],[-.46,.21,0,.25,.25],[-.29,.196,0,.358,.31],[.04,.15,0,.347,.34],[.37,.164,0,.363,.329],[.59,.163,0,.304,.254],[.69,.13,0,.135,.129],[.71,.113,0,0,0]],hide,2,0,46,9);
  for(let s of [-1,1]){
   for(let back of [0,1]){
    const x=(back?.443:-.272)+s*(back?.071:-.042),z=s*.173;
    tube([[x,.272,z,.151],[x,.072,z,.18],[x-.029,-.139,z,.112],[x+.026*back,-.322,z,.092],[x-.012,-.461,z,.108],[x-.019,-.493,z,.102],[x-.019,-.497,z,.001]],hide,2,0,30,7);
    for(let j=-1;j<2;j++)egg([x-.104+.018*Math.abs(j),-.469,z+j*.052],[.027,.024,.027],0xb5a18d,2,0,1,10);
   }
  }
  egg([-.524,.254,0],[.239,.284,.259],hide,2);
  tube([[-.643,.321,0,.125],[-.719,.204,0,.103],[-.763,.06,0,.078],[-.785,-.113,0,.061],[-.834,-.283,0,.05],[-.924,-.327,0,.043],[-.988,-.253,0,.035],[-.983,-.211,0,.024]],hide,4,1,36,10);
  tube([[.621,.29,0,.03],[.714,.09,0,.016],[.738,-.189,.025,.009],[.762,-.298,.064,.022],[.773,-.36,.063,0]],0x574d44,2);
  for(let s of [-1,1]){
   tube([[-.682,.105,s*.099,.047],[-.78,.018,s*.125,.036],[-.924,-.014,s*.151,.023],[-1.032,.05,s*.167,0]],0xf5deac,0,0,22);
   eye(-.681,.253,s*.194,.022);
   // Broad, thin folded ear with a narrowing lower lobe.
   tube([[-.391,.543,s*.22,.005,.005],[-.359,.498,s*.275,.196,.033],[-.307,.383,s*.339,.278,.043],[-.316,.241,s*.362,.246,.037],[-.372,.116,s*.363,.157,.022],[-.428,.018,s*.344,.065,.013],[-.468,-.007,s*.337,0,0]],0x807269,2,2,44,9);
  }
 }else if(id===92||id===93){
  const bee=id===92,ink=0x38241d,olive=bee?0xb88035:0x57332b;
  const head=bee?-.692:-.704;
  egg([head,0,.022],bee?[.232,.276,.244]:[.245,.205,.174],ink,5);
  egg([-.19,0,0],bee?[.327,.296,.28]:[.253,.133,.127],olive,5);
  if(!bee){
   egg([-.38,0,0],[.146,.156,.14],ink,5);
   egg([.075,0,.014],[.104,.084,.114],0x613728,5);
  }
  tube(bee?[[.033,0,0,0],[.21,0,0,.229],[.415,0,0,.278],[.684,0,0,.227],[.913,0,-.018,.109],[1,0,-.026,0]]:[[.117,0,0,0],[.219,0,0,.159],[.475,0,0,.238],[.712,0,0,.205],[.93,0,0,.104],[1,0,0,0]],bee?0xe29427:0x593728,bee?6:5,0,42,10);
  for(let s of [-1,1]){
   egg([head-.051,s*(bee?.213:.166),.096],bee?[.163,.095,.165]:[.081,.05,.079],0x150f0b,3);
   tube([[head-.077,.084*s,.174,.019],[-1.011,.132*s,.191,.015],[-1.101,.219*s,.205,.018],[-1.125,.422*s,.226,.013],[-1.244,.592*s,.197,.021],[-1.258,.61*s,.197,.004]],ink,5,3);
   tube([[-.87,.079*s,.039,.057],[-.976,.085*s,.055,.034],[-1.009,.013*s,.074,.003]],0x59341a,5);
   for(let j=0;j<3;j++){
    const k=j-1,x=-.207+.153*k,w=bee?.047:.026;
    tube([[x,.078*s,-.05,w],[x+.095*k,.248*s,-.089,w],[x+.274*k,.396*s,.056,w*.77],[x+.305*k,.445*s,.064,w*.65],[x+.415*k,.635*s,-.167,w*.59],[x+.565*k,.71*s,-.242,.014],[x+.64*k+.04,.756*s,-.249,.001]],ink,5,0,13,4);
   }
   if(bee)for(let j=0;j<2;j++){
    const k=j?.75:1,part=4;
    const q=(x,y,w,h)=>[-.31+x*k,(.16+y*k)*s,.18+.16*y-.064*j,w*k,h];
    tube([q(0,0,.006,.005),q(.125,.265,.105,.009),q(.21,.598,.166,.01),q(.217,.814,.113,.008),q(.192,.886,.005,.002)].map(v=>[v[0]+j*.34*(Math.abs(v[1])-.16),...v.slice(1)]),0xc8eaff,8,part,24,7,.34);
    for(let f of [-1,-.29,.55,1]){
     const v=(x,y)=>{const a=q(x,y,.006,.006);a[0]+=j*.34*(Math.abs(a[1])-.16);a[2]+=.008;return a};
     tube([v(0,0),v(.131+f*.104,.265),v(.202+f*.155,.58),v(.21+f*.112,.798),v(.19,.878)],0x806442,0,part,6,4);
    }
   }
  }
  if(bee)for(let j=0;j<1800;j++){
   const a=T*rand(),v=2*rand()-1,b=sqrt(1-v*v),d=[v,b*cos(a),b*sin(a)];
   const p=add([-.19,0,0],d.map((q,i)=>q*[.322,.293,.277][i]));
   tube([[...p,.0037],[...add(p,mul(d,.017+.041*rand())),.0002]],rand()<.55?0xf9ba49:0x8d4c18,0,0,3,1);
  }
 }else if(id===94){
  // Two nested valves, peripheral girdle bands and golden chloroplasts.
  for(let s of [-1,1]){
   surface(12,164,(u,a)=>[u*cos(a),u*sin(a),s*(.226-.057*u*u)],0x91e2de,9,0,.76);
   for(let j=0;j<4;j++)surface(8,144,(u,a)=>{
    const r=1-.016*j+.009*cos(u*T);
    return [r*cos(a),r*sin(a),s*(.166-.046*(j+u))];
   },0x68bfb7,10,0,.78);
  }
  for(let i=0;i<128;i++){
   let a=T*rand(),r=.93*sqrt(rand());egg([r*cos(a),r*sin(a),.16*rand()-.08],[.045,.083,.061],0xdf9a28,0,0,1,8);
  }
 }else{
  for(let i=0;i<122;i++){
   const z=2*(i+.5)/122-1,a=i*2.399963,r=sqrt(1-z*z);
   const p=[r*cos(a),r*sin(a),z];
   if(z>.32&&p[0]>-.68)continue;
   egg(mul(p,.841),[.157,.157,.157],0xc98d7e,11,0,1,13);
  }
  for(let i=0;i<21;i++){
   const z=2*(i+.5)/21-1,a=i*2.399963,r=sqrt(1-z*z);
   const p=[-.381+.22*r*cos(a),.259+.233*r*sin(a),.206+.191*z];
   egg(p,[.129,.126,.125],0xffcc78,11,0,1,14);
  }
  egg([0,0,0],[1.034,1.034,1.034],0xffd8b8,12,0,.2,52);
 }
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(tris.concat(glass)),gl.STATIC_DRAW);
 gl.bindVertexArray(null);
 return {vao,n:tris.length,g:glass.length};
}
const lifeProgram=program(`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 albedo;
layout(location=3) in vec3 props;
out vec3 N,P,base;
out float mat,opacity;
uniform vec2 res,offset;
uniform int scene;
uniform float t,yaw,pitch,zoom,paired;
mat2 R(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=position,n=normal;
 P=p;mat=props.x;opacity=props.z;base=albedo;
 float s=sign(p.y),a=0.,b=0.,z=0.;
 if(scene==90){
  float amp=.137*smoothstep(.06,1.,p.x);
  p.y+=amp*sin(2.1*t-4.1*p.x);
  n.xy=R(-4.1*amp*cos(2.1*t-4.1*p.x))*n.xy;
  a=.42;z=.103;
 }else if(scene==91){
  if(props.y==1.)p.z+=.105*sin(t*1.54+p.y)*smoothstep(.0,.54,.19-p.y);
  if(props.y==2.)p.z+=.066*sin(t*1.83)*sign(p.z)*smoothstep(.0,.37,p.x+.57);
  b=.42;a=.07;p.x+=.13;
 }else if(scene<=93){
  if(props.y==4.){
   float f=s*(.13+.32*sin(10.*t));
   vec2 pivot=vec2(s*.16,.18);
   p.yz=pivot+R(f)*(p.yz-pivot);n.yz=R(f)*n.yz;
  }
  if(props.y==3.)p.x+=.093*sin(3.1*t+s)*smoothstep(.16,.61,abs(p.y));
  a=scene==92?.24:.26;z=scene==92?-.32:-.42;p.x+=.09;
 }else if(scene==94){a=.23;b=.41+.33*sin(t*.39);z=.054*t;}
 else b=.15*sin(t*.51);
 a*=1.-.73*paired;b*=1.-paired;
 b+=yaw+.12*sin(.47*t)*(1.-paired);
 a+=pitch;z*=1.-paired;
 p.yz=R(a)*p.yz;n.yz=R(a)*n.yz;
 p.xz=R(b)*p.xz;n.xz=R(b)*n.xz;
 p.xy=R(z)*p.xy;n.xy=R(z)*n.xy;N=n;
 float scale=scene==90?.386:scene==91?.389:scene==92?.27:scene==93?.282:.263;
 gl_Position=vec4(2.*min(res.y,res.x*1.1)/res*p.xy*zoom*scale+vec2(0.,.12)+offset,-p.z*.43,1.);
}`,common+`
in vec3 N,P,base;
in float mat,opacity;

void main(){
 vec3 n=normalize(N),p=P,c=base;
 if(n.z<0.)n=-n;
 float grain=noise3(p*241.),fine=noise3(p*86.);
 float sheen=.13,rim=.26,alpha=opacity;
 if(mat==1.){
  float fleck=noise3(p*33.+noise3(p*52.)*1.65);
  float pale=smoothstep(.06,.14,-p.y+.009*fine);
  c=mix(c,vec3(.63,.68,.63),pale);
  c*=.62+.35*fine+.37*smoothstep(.43,.67,fleck)+.09*grain;
  if(p.x<-.16&&p.y<-.013)c*=.7+.3*smoothstep(-.9,.15,cos(65.*atan(p.z,-p.y)));
  sheen=.26;
 }else if(mat==2.||mat==4.){
  float crease=mat==4.?sin(244.*p.y+2.*fine+7.*p.x):sin(21.*p.y+21.*noise3(12.*p)+6.*fine+33.*p.x);
  c*=(.64+.47*fine+.19*grain)*(.82+.18*smoothstep(-1.,-.5,crease));
  n=normalize(n+.059*vec3(grain-.5,crease,fine-.5));
  rim=.19;sheen=.052;
 }else if(mat==3.){
  c+=.012*grain;sheen=.88;rim=.19;
 }else if(mat==5.||mat==6.){
  if(mat==6.)c*=.044+.96*smoothstep(-.21,.21,sin(30.*p.x-4.*p.z));
  c*=.66+.64*grain;sheen=mat==5.?.35:.095;
  rim=.28;
 }else if(mat==7.)c*=1.55;
 else if(mat==8.){c*=.63+.3*cos(vec3(0.,2.,4.)+17.*n.z+5.*p.x);sheen=.86;}
 else if(mat==9.){
  float r=length(p.xy),a=atan(p.y,p.x);
  float ring=floor(r*28.);
  float sector=a*max(6.,6.*floor(.93*ring))/(2.*PI);
  vec2 d=fract(vec2(r*28.,sector+.5*mod(ring,2.)))-.5;
  float h=length(d);
  float edge=smoothstep(.16,.36,h);
  alpha*=.15+.82*edge;
  c*=.37+.47*edge+.62*exp(-sq((h-.32)*11.))+.69*smoothstep(.948,.98,r);
  c*=.81+.19*cos(36.*a);
 }else if(mat==10.)c*=.45+.52*smoothstep(-.84,.35,sin(147.*atan(p.y,p.x)));
 else if(mat==11.){
  c*=.71+.26*fine+.13*grain;
  c=mix(c,c*vec3(.52,.19,.31),.74*smoothstep(.87,.974,n.z));
  sheen=.22;rim=.42;
 }else if(mat==12.){
  alpha=.03+.66*pow(1.-n.z,2.);
  c*=1.7;
 }
 float l=dot(n,normalize(vec3(-.53,.75,.58)));
 float light=pow(max(0.,dot(n,normalize(vec3(-.36,.42,.91)))),mat==3.?85.:31.);
 vec3 rgb=c*(.13+.92*max(0.,l))+.19*c*max(0.,-l);
 rgb+=vec3(.51,.78,1.)*rim*pow(1.-n.z,2.7)+vec3(1.,.91,.76)*light*sheen;
 rgb+=vec3(.98,.53,.21)*.36*pow(max(0.,dot(n,normalize(vec3(.87,.47,-.28)))),4.);
 color=vec4(rgb*gain,alpha*gain);
}`);
function drawLife(i){
 const id=renderIDs[i];
 if(!lifeCache.has(id))lifeCache.set(id,makeLife(id));
 const {vao,n,g}=lifeCache.get(id);
 uniforms(lifeProgram,i);
 gl.bindVertexArray(vao);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,0);
 if(g){
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.drawElements(gl.TRIANGLES,g,gl.UNSIGNED_INT,n*4);
 }
 gl.disable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(null);
}
gl.useProgram(lifeProgram);
gl.uniform1i(loc(lifeProgram,'volume'),1);
