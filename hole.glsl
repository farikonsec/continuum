// Null orbits in a Schwarzschild potential, in inverse Schwarzschild radii.
void traceArc(inout float u,inout float du,float angle){
 float h=angle/20.;
 for(int j=0;j<20;j++){
  du+=.5*h*u*(1.5*u-1.);
  u+=h*du;
  du+=.5*h*u*(1.5*u-1.);
  if(u>1.01||u<0.)break;
 }
}
vec3 disk(float r,vec2 dir,float phi,float inc,float layer){
 if(r<2.78||r>38.)return vec3(0.);
 vec2 pos=vec2(dir.x*sin(phi),cos(inc)*cos(phi)-dir.y*sin(inc)*sin(phi));
 float a=atan(pos.y,pos.x)+yaw;
 float q=log(r);
 float spinTime=(t*1.45)/pow(r,.98);
 float b=a+spinTime+q*2.5;
 vec3 p=vec3(cos(b)*2.2,sin(b)*2.2,q*29.);
 float rip=fb(p+3.1*noise3(p*.37));
 float threads=fb(p*vec3(2.,2.,6.)+rip*1.7);
 float m=.28+1.35*rip+1.22*threads;
 float turb=pow(m*.62,3.)*(.74+.42*noise3(p*vec3(1.,1.,22.)));
 float inner=smoothstep(2.8,3.6,r);
 float beam=pow(1.-dir.x*cos(inc)*.26,2.);
 float L=inner*beam*turb*pow(3.6/r,2.25)*1.08*(1.-smoothstep(24.,38.,r));
 float heat=sat(.23+L*.49+beam*.09+.3*rip-0.026*r);
 vec3 tint=mix(vec3(1.,.17,.032),vec3(1.,.56,.22),heat);
 vec3 emission=tint*L+vec3(.17,.27,.36)*L*L*.55;
 return emission*layer;
}
vec3 hole(vec2 uv){
 vec2 p=rot(-.155)*uv/(.193*zoom);
 float d=max(length(p),.00001);
 vec2 dir=p/d;
 float inc=.115+pitch+.016*sin(t*.12);
 float phi=mod(atan(-sin(inc),dir.y*cos(inc)),PI);
 float u=0.,du=1./(2.598076*d);
 traceArc(u,du,phi);
 vec3 gas=disk(1./max(.0001,u),dir,phi,inc,1.);
 if(u>0.&&u<1.){
  traceArc(u,du,PI);
  gas+=disk(1./max(.0001,u),dir,phi+PI,inc,.87);
 }
 float side=1.-.38*dir.x*cos(inc);
 float e=abs(d-1.);
 float ring=1.32*exp(-e*280.)+.28*exp(-e*49.)+.095*exp(-e*9.);
 float band=abs(p.y)/(.07+.095*abs(p.x));
 vec3 glow=vec3(1.,.49,.16)*side*(ring+.072*exp(-band)*smoothstep(.6,1.8,d)+.046*exp(-e*1.7));
 vec3 bg=vec3(0.);
 if(d>1.)bg=sky(uv*(1.-.68/(d*d))+.045*dir*log(max(.004,d-1.)))*smoothstep(1.,1.26,d);
 return bg+gas+glow;
}
