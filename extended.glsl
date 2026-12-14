vec3 cosmos(vec2 p){
 vec3 b=sky(p)*.2;
 float d=length(p);
 if(scene==14){
  p/=max(.01,expansion*horizon);d=length(p);
  vec3 q=spin(vec3(p,sqrt(max(0.,1.-d*d))),pitch,yaw);
  float f=fb(q*6.+fb(q*11.));
  b=b*.16+vec3(1.,.81,.49)*2.8*exp(-110.*d*expansion*horizon);
  b+=mix(vec3(.14,.39,.91),vec3(1.,.41,.12),smoothstep(.39,.65,f))*(.67*exp(-58.*abs(d-1.))+.14*exp(-11.*abs(d-1.)));
  b+=vec3(.06,.12,.31)*exp(-2.4*d);
 }else if(scene==16)b+=vec3(.12,.27,.66)*.56*exp(-2.6*d)*fb(vec3(p*3.,t*.03));
 else if(scene==15)b+=vec3(.58,.29,.12)*.4*exp(-3.*d);
 else if(scene==17){
  vec3 clouds=vec3(0.);
  for(int i=0;i<24;i++){
   vec3 q=spin(vec3(p,1.38-.12*float(i)),pitch,yaw+t*.036);
   q.xy=rot(.54)*q.xy;q.y*=1.54;
   float f=noise3(q*1.4),m=noise3(q*4.+2.*f),g=noise3(q*12.+m*2.+f);
   float gas=sat((.5*f+.32*m+.18*g-.425)*3.8);
   float edge=exp(-length(q)*1.67);
   vec3 dye=mix(vec3(.12,.55,.96),vec3(1.,.21,.083),smoothstep(-.35,.24,q.y+.85*m-.41));
   clouds+=dye*edge*gas*gas*.61;
   clouds*=1.-.48*pow(gas,3.)*edge;
  }
  b+=clouds+sky(p)*.98;
 }
 return b;
}
float moonRelief(vec3 q){
 float h=0.,s=2.4;
 for(int i=0;i<4;i++){
  vec3 p=q*s;
  vec3 offset=vec3(noise3(floor(p)+.5),noise3(floor(p)+7.5),noise3(floor(p)-5.5));
  float d=length(fract(p)-.5-(offset-.5)*.29);
  float r=.16+.183*offset.z;
  h+=(.065*exp(-sq((d-r)*33.))-.092*(1.-smoothstep(r-.1,r,d)))/s;
  s*=2.51;
 }
 return h;
}
vec3 companion(vec2 p,vec3 bg){
 float d=length(p);if(d>1.)return bg;
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
 vec3 q=spin(n,pitch,yaw+t*.054);
 vec2 e=vec2(.0015,0.);
 float h=moonRelief(q);
 vec3 slope=(vec3(moonRelief(q+e.xyy),moonRelief(q+e.yxy),moonRelief(q+e.yyx))-h)/e.x;
 vec3 L=spin(normalize(vec3(-.93,.39,.29)),pitch,yaw+t*.054);
 vec3 norm=normalize(q-.32*(slope-dot(slope,q)*q));
 float alb=.16+.27*smoothstep(.31,.49,fb(q*3.))+.26*fb(q*74.);
 float light=sat(dot(norm,L))*smoothstep(-.16,.1,dot(q,L));
 return vec3(1.,.96,.91)*alb*(.044+pow(light,.71))*(.53+.91*fb(q*33.));
}
vec3 pulsar(vec2 uv){
 vec2 p=rot(.47+pitch*.62)*uv;
 float d=length(p);
 float beam=abs(p.x+.12*sin(t*1.3+yaw)*p.y)/(.017+.124*abs(p.y));
 vec3 col=sky(uv)*.7+vec3(.18,.44,1.)*(1.06*exp(-beam)+.27*exp(-.28*beam))*(.6+.7*noise3(vec3(p*7.,t*.7)));
 float a=atan(p.y,p.x);
 float fl=abs(sin(15.*(d/(.1+sq(cos(a))))-.44*t-yaw));
 col+=vec3(.16,.45,1.)*(exp(-2.*abs(1.-d))*.18+.23*exp(-24.*fl))*exp(-.7*d);
 if(d<.65){
  vec3 q=spin(vec3(p/.65,sqrt(max(0.,1.-sq(d/.65)))),pitch,yaw+t*1.2);
  col=col*.41+vec3(.45,.81,1.)*(.21+.89*fb(q*8.)+.5*exp(-12.*(.65-d)));
 }
 return col;
}
float ellipse3(vec3 p,vec3 size){return (length(p/size)-1.)*min(size.x,min(size.y,size.z));}
float smoothJoin(float a,float b,float r){float k=max(r-abs(a-b),0.);return min(a,b)-.25*k*k/r;}
float person(vec3 p){
 p.x=abs(p.x);
 float h=ellipse3(p-vec3(0.,.88,.001),vec3(.092,.121,.109));
 h=smoothJoin(h,ellipse3(p-vec3(0.,.819,.038),vec3(.078,.076,.08)),.012);
 h=smoothJoin(h,cap(p,vec3(0.,.789,0.),vec3(0.,.66,0.))-.059,.021);
 float trunk=ellipse3(p-vec3(0.,.437,0.),vec3(.211,.271,.128));
 trunk=smoothJoin(trunk,ellipse3(p-vec3(0.,.165,0.),vec3(.155,.274,.117)),.041);
 trunk=smoothJoin(trunk,ellipse3(p-vec3(0.,.062,-.013),vec3(.18,.15,.136)),.037);
 h=smoothJoin(h,trunk,.043);
 h=smoothJoin(h,cap(p,vec3(.04,.625,-.01),vec3(.209,.59,0.))-.075,.035);
 float arm=cap(p,vec3(.222,.57,0.),vec3(.313,.285,-.016))-(.059+.019*smoothstep(.28,.54,p.y));
 arm=smoothJoin(arm,cap(p,vec3(.313,.285,-.016),vec3(.372,.003,.051))-(.035+.021*smoothstep(.05,.24,p.y)),.019);
 arm=smoothJoin(arm,ellipse3(p-vec3(.385,-.069,.069),vec3(.038,.097,.046)),.015);
 h=smoothJoin(h,arm,.026);
 float leg=cap(p,vec3(.097,.045,0.),vec3(.123,-.444,.027))-(.065+.036*smoothstep(-.38,-.08,p.y));
 leg=smoothJoin(leg,cap(p,vec3(.123,-.444,.027),vec3(.146,-.895,-.005))-(.045+.024*exp(-sq((p.y+.605)*6.7))),.017);
 leg=smoothJoin(leg,ellipse3(p-vec3(.155,-.946,.067),vec3(.061,.054,.126)),.019);
 return smoothJoin(h,leg,.022);
}
vec3 figure(vec2 p,vec3 bg){
 vec3 o=spin(vec3(p,1.5),pitch,yaw+.19*sin(.53*t)),v=spin(vec3(0.,0.,-1.),pitch,yaw+.19*sin(.53*t));
 float z=0.;
 for(int i=0;i<70;i++){
  float d=person(o+v*z);if(d<.001)break;
  z+=d*.8;if(z>3.)return bg;
 }
 vec3 a=o+v*z;vec2 e=vec2(.002,0.);
 vec3 n=normalize(vec3(person(a+e.xyy),person(a+e.yxy),person(a+e.yyx))-person(a));
 float rim=pow(1.-sat(dot(-v,n)),1.24);
 float fill=sat(dot(n,spin(normalize(vec3(-.74,.56,.35)),pitch,yaw)));
 float line=pow(.5+.5*cos(a.y*285.),14.);
 return vec3(.075,.41,.61)*(.23+.65*fill+.26*line+.38*fb(a*21.))+vec3(.39,.89,1.)*rim+vec3(1.,.55,.23)*exp(-90.*abs(a.y-.99*sin(.85*t)));
}
vec3 smallBody(vec2 p,vec3 bg){
 float turn=t*.15,lean=pitch;
 if(scene==24){
  // Smooth, bounded approximation to thermal drift in a small field of view.
  vec3 jitter=vec3(noise3(vec3(t*1.72,8.,2.)),noise3(vec3(t*1.72,6.,5.)),noise3(vec3(t*1.3,12.,1.)))-.5;
  p+=.14*jitter.xy+.041*vec2(sin(t*1.34),cos(t*.98));
  turn+=.47*jitter.z;lean+=.25*jitter.y;
 }
 float d=length(p);
 float side=scene==22?1.:.817;
 vec3 q=spin(vec3(p,sqrt(max(0.,side*side-d*d))),lean,yaw+turn);
 vec3 n=normalize(q),L=spin(normalize(vec3(-.53,.74,.58)),lean,yaw+turn);
 float light=.1+.83*sat(dot(n,L));
 float f=fb(86.*q);
 if(scene==22){
  if(d>.995+.012*f)return bg;
  float seam=abs(abs(n.y)-.53-.38*(n.x*n.x-n.z*n.z));
  return mix(vec3(.91,.9,.73),vec3(.62,.77,.021),smoothstep(.028,.044,seam))*light*(.42+f);
 }
 vec3 h=n*7.;
 float pores=noise3(h*2.);
 float s=smoothstep(.4,.66,f);
 vec3 base=scene==23?vec3(.97,.51,.071):vec3(.083,.52,.51);
 vec3 col=bg;
 if(d<side)col=base*light*(.18+.55*s+.57*pores)+vec3(.17,.12,.059)*pow(1.-sqrt(1.-sq(d/side)),2.);
 for(int i=0;i<95;i++){
  float j=float(i),y=(j+.5)/47.5-1.;
  vec3 a=spin(vec3(vec2(cos(2.39996*j),sin(2.39996*j))*sqrt(1.-y*y),y),0.,-yaw-turn);
  a.yz=rot(-lean)*a.yz;
  if(a.z<0.&&d<side)continue;
  vec2 v=a.xy*.21, b=p-.79*a.xy;
  float k=sat(dot(b,v)/max(.0001,dot(v,v)));
  float r=length(b-k*v);
  float w=scene==23?.062-.054*k:.018+.028*smoothstep(.58,.9,k);
  if(r<w){
   float glint=sqrt(1.-sq(r/w));
   col=(scene==23?vec3(.96,.51,.06):vec3(.98,.19,.075))*(.21+.63*sat(dot(a,normalize(vec3(-.6,.7,.44))))+.22*k)*(.38+.75*glint);
  }
 }
 return col;
}
vec3 spheres(vec2 p,vec3 bg){
 float best=-4.;
 vec3 col=bg;
 for(int i=0;i<12;i++){
  float j=float(i),r=.4;
  vec3 a,dye;
  if(scene==25){
   if(i>2)break;
   float side=i==1?1.:-1.;
   float angle=.91193+.046*sin(3.19*t);
   float bond=.784+.026*sin(7.31*t)+side*.038*sin(7.51*t);
   a=vec3(0.,-.17,0.);
   if(i>0)a+=bond*vec3(side*sin(angle),cos(angle),0.);
   r=i==0?.625:.384;dye=i==0?vec3(.91,.044,.018):vec3(.83,.89,1.);
  }else{
   float y=(j+.5)/6.-1.;
   a=vec3(vec2(cos(j*2.39996),sin(j*2.39996))*sqrt(1.-y*y),y)*.648;
   dye=i%2==0?vec3(.94,.27,.072):vec3(.12,.51,.94);
  }
  a=spin(a,0.,yaw+.26*t);a.yz=rot(pitch)*a.yz;
  vec2 xy=(p-a.xy)/r;
  if(dot(xy,xy)>1.)continue;
  vec3 n=vec3(xy,sqrt(1.-dot(xy,xy)));
  float z=a.z+r*n.z;
  if(z>best){
   vec3 L=normalize(vec3(-.56,.79,.42));
   best=z;
   col=dye*(.065+.75*sat(dot(L,n))+.12*n.z)+vec3(.48,.68,.98)*pow(1.-n.z,3.)*.61+vec3(.99,.84,.72)*pow(sat(dot(n,normalize(L+vec3(0.,0.,1.)))),39.);
  }
 }
 return col;
}
vec3 concept(vec2 p){
 vec3 col=vec3(0.);
 for(int j=0;j<46;j++){
  vec3 a=spin(vec3(p,1.65-.072*float(j)),pitch+.32,yaw+.11*t);
  float d=length(a);
  if(d>1.65)continue;
  if(scene==29){
   a+=.065*sin(a.yzx*5.+.69*t)+.08*sin(a.zxy*3.3-t*.39);
   vec3 b=abs(fract(a*3.+.5)-.5);
   float wire=min(length(b.xy),min(length(b.yz),length(b.zx)));
   vec3 c=mix(vec3(.068,.49,1.),vec3(.97,.34,.096),smoothstep(-.5,.5,a.x+a.y+.36*sin(t)));
   col+=c*(.49*exp(-wire*23.)+.066*exp(-wire*7.1))*exp(-1.32*d*d);
   col+=vec3(.68,.86,1.)*exp(-24.*length(b))*.89;
  }else if(scene==28){
   float angle=atan(a.z,a.x)+3.9*a.y-t*.7;
   float r=length(a.xz);
   float m=exp(-4.*abs(r-.73*abs(a.y)))*pow(.5+.5*cos(angle*3.),21.);
   vec3 dye=.5+.5*cos(angle+vec3(0.,2.094,4.189));
   col+=dye*m*.39*exp(-d*d);
  }else{
   float w=noise3(a*4.+t*.41);
   float wave=abs(fract(d*1.82-t*.41+.08*w)-.5);
   col+=vec3(.19,.87,.54)*.12*exp(-wave*34.-1.86*d)*w;
  }
  col+=vec3(.58,.87,1.)*(.006/(.009+d*d))*exp(-3.35*d);
 }
 return col;
}
vec3 extended(vec2 uv){
 vec2 p=uv/zoom;
 if(scene<=17)return cosmos(p/.286);
 if(scene==18)return companion(p/.264,sky(uv)*.55);
 if(scene==19)return pulsar(p/.259);
 if(scene==20||scene==21){
  vec2 q=p/.304;
  vec3 bg=field(p,vec3(.08,.49,.59))+.12*vec3(.18,.67,.79)*exp(-dot(q,q));
  vec2 g=vec2(length(vec2(q.x,(q.y+1.)*5.)),0.);
  bg+=vec3(.11,.69,.84)*(.44*exp(-111.*abs(g.x-.54))+.25*exp(-93.*abs(g.x-.7))+.23*exp(-5.*g.x))*exp(-12.*abs(q.y+1.));
  if(scene==20)return bg;
  return figure(q,bg);
 }
 vec3 bg=field(p,vec3(.13,.38,.74));
 if(scene<=24)return smallBody(p/.255,bg);
 if(scene<=26)return spheres(p/.267,bg);
 return concept(p/.29)+bg*.55;
}
