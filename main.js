'use strict';
const $=s=>document.getElementById(s), canvas=$('view'), gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false});
const bytes=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
const engine=new WebAssembly.Instance(new WebAssembly.Module(bytes('WASM_DATA')),{math:Math}).exports;
let clock=0,frame=0,last=0,quality=1,still=false,playing=false;
let interval=0,measure=0;
function adapt(delta){
 if(document.hidden||delta>.3||frame<10)return;
 interval+=delta;measure++;
 if(measure>=32){
  const fps=measure/interval;
  let next=quality;
  if(fps<31)next=Math.max(.56,quality-.13);
  else if(fps>54)next=Math.min(1,quality+.07);
  if(next!==quality){quality=next;resize()}
  measure=interval=0;
 }
}
function program(v,f){
 const p=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
  gl.attachShader(p,shader);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 return p;
}
const vert=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
const common=`COMMON_SHADER`;
const visual=program(vert,common+`HOLE_SHADER
SCENE_SHADER
EXTENDED_SHADER
ATLAS_SHADER
WAVE_SHADER
void main(){
 vec2 uv=(gl_FragCoord.xy-res*(vec2(.5,.56)+.5*offset))/min(res.y,res.x*1.1);
 vec3 c=scene>=90?field(uv,scene==90||scene==94?vec3(.039,.29,.51):scene==95?vec3(.42,.12,.19):vec3(.14,.25,.34))*.64+vec3(.054,.108,.137)*exp(-12.*dot(uv,uv)):scene>=81?waveView(uv):scene==46?jovian(uv):scene>=30?atlas(uv):scene>=14?extended(uv):scene==2?hole(uv):renderScene(uv);
 if(paired>0.){
  float fall=1.-smoothstep(.42,.89,length(uv)/max(.001,zoom));
  c*=mix(1.,scene>=90?.058:fall,paired);
  vec2 st=gl_FragCoord.xy/res-.5;
  c+=vec3(.008,.022,.043)*paired*exp(-4.*dot(st,st));
 }
 color=vec4(c*gain,1.);
}`);
const post=program(vert,`#version 300 es
precision highp float;
uniform sampler2D tex;
uniform vec2 res;
out vec4 color;
vec3 blur(vec2 p,float level){
 vec2 s=exp2(level)*.48/res;
 return .25*(textureLod(tex,p+s,level).rgb+textureLod(tex,p-s,level).rgb+textureLod(tex,p+vec2(s.x,-s.y),level).rgb+textureLod(tex,p+vec2(-s.x,s.y),level).rgb);
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 float k=clamp(log2(res.y/810.),-.7,1.);
 vec3 c=textureLod(tex,uv,0.).rgb;
 vec3 b=blur(uv,2.+k)*.16+blur(uv,4.+k)*.22+blur(uv,5.5+k)*.23+blur(uv,7.+k)*.31;
 c+=b*b*1.52+b*.27;
 c*=1.-.86*dot(uv-.5,uv-.5);
 c=1.09*(1.-exp(-1.62*c));
 c=pow(max(c,vec3(0.)),vec3(.917));
 c+=.016*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);
 color=vec4(c,1.);
}`);
const loc=(p,n)=>gl.getUniformLocation(p,n),unit=(i,kind,tex)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(kind,tex)};
const T=gl.TEXTURE_2D,V=gl.TEXTURE_3D;
const planet=gl.createTexture(), noise=gl.createTexture(),target=gl.createTexture(),fb=gl.createFramebuffer();
unit(1,V,noise);engine.noise();
gl.texImage3D(V,0,gl.R8,128,128,128,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(engine.memory.buffer,65536,128**3));
gl.texParameteri(V,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
unit(2,T,planet);gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
const im=new Image();im.onload=()=>{unit(2,T,planet);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(T);};im.src='data:image/png;base64,EARTH_DATA';
const jovianMap=gl.createTexture(),ji=new Image();
unit(3,T,jovianMap);gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([105,91,76,255]));
ji.onload=()=>{unit(3,T,jovianMap);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ji);gl.generateMipmap(T)};
ji.src='data:image/png;base64,JUPITER_DATA';
gl.useProgram(visual);gl.uniform1i(loc(visual,'jupiterMap'),3);
gl.uniform1i(loc(visual,'earth'),2);gl.uniform1i(loc(visual,'volume'),1);
const hdr=gl.getExtension('EXT_color_buffer_float') && gl.getExtension('OES_texture_float_linear');
const depth=gl.createRenderbuffer();
function resize(){
 const r=Math.min(devicePixelRatio,Math.sqrt(2250000/(innerWidth*innerHeight)))*quality;
 canvas.width=Math.round(innerWidth*r);canvas.height=Math.round(innerHeight*r);
 unit(0,T,target);
 gl.texImage2D(T,0,hdr?gl.RGBA16F:gl.RGBA8,canvas.width,canvas.height,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
 for(let n of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,n,gl.CLAMP_TO_EDGE);
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,canvas.width,canvas.height);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,target,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Framebuffer unavailable');
 gl.viewport(0,0,canvas.width,canvas.height);
}
resize();addEventListener('resize',resize);
let plane;
function uniforms(p,id){
 gl.useProgram(p);
 gl.uniform2f(loc(p,'offset'),plane.x,plane.y);
 gl.uniform2f(loc(p,'res'),canvas.width,canvas.height);
 gl.uniform1i(loc(p,'scene'),renderIDs[id]);gl.uniform1f(loc(p,'expansion'),expansion);
 for(let [name,x] of Object.entries({exact:lens?1:0,zoom:plane.z,gain:plane.g,paired:plane.blend,t:clock,horizon:epoch(expansion)[2],phase:wavePhase,bandPosition:Number($('dial').value),frequency:waveFrequency,weight:engine.weight(id),pitch:engine.pitch.value*(1.-plane.blend),yaw:engine.yaw.value*(1.-plane.blend)}))gl.uniform1f(loc(p,name),x);
}
CATALOG_JS
CAPTIONS_JS
let expansion=.25,expanding=true;
PHYSICS_JS
LIFE_JS
POINTS_JS
AUDIO_JS
TRUE_JS
UI_JS
BRIDGE_JS
initTrueScale();openFragment();
function draw(ms){
 const dt=Math.min(.1,(ms-last)*.001);adapt((ms-last)*.001);last=ms;
 if(!still)clock+=dt;
 if(lens)advanceTrueScale(dt);else update(dt);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 if(lens)gl.enable(gl.SCISSOR_TEST);
 for(plane of lens?trueLayers():compose()){
  if(lens)gl.scissor(...plane.clip);
  const id=plane.i;
  uniforms(visual,id);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(renderIDs[id]>=90)drawLife(id);else drawPoints(id);
 }
 if(lens)gl.disable(gl.SCISSOR_TEST);
 gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 unit(0,T,target);gl.generateMipmap(T);
 gl.useProgram(post);gl.uniform2f(loc(post,'res'),canvas.width,canvas.height);
 gl.drawArrays(gl.TRIANGLES,0,3);
 if(!frame && gl.getError()!==gl.NO_ERROR)throw new Error('Rendering error');
 frame++;requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
