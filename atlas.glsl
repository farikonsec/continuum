// New sky layers, silhouettes and optical shading for the scale atlas.
vec3 island(vec2 uv){
 vec2 p=uv/zoom;
 vec3 bg=sky(uv)*.45;
 if(scene==30){
  vec2 q=p/(.157*expansion);
  vec2 cell=abs(fract(q+.5)-.5);
  float grid=exp(-min(cell.x,cell.y)*160.*expansion);
  return bg*.12+vec3(.062,.16,.34)*exp(-3.*length(p))*(.49+grid);
 }
 float inc=scene==31?.73:scene==32?.31:scene==33?1.23:scene==34?.126:.94;
 vec2 q=rot(scene==32?-.54:scene==34?-.12:scene==35?.55:.28)*p/(scene==33?.211:.31);
 float d=length(q);q.y/=max(.086,abs(sin(inc+pitch)));
 float r=length(q);float a=atan(q.y,q.x)-yaw-.026*t;
 float lane=.5+.5*cos((scene==33?2.:4.)*(a-(scene==33?2.6:3.22)*log(r+.16)));
 float f=fb(vec3(rot(-yaw-.026*t)*q*6.,float(scene)));
 if(scene==34)return bg+(vec3(.74,.52,.35)*exp(-3.3*d)+vec3(.55,.36,.17)*exp(-2.*r))*(.13+.87*smoothstep(.08,.61,abs(q.y)+.16*f));
 if(scene==35)return bg+vec3(.26,.32,.75)*exp(-2.*r)*f;
 vec3 gas=mix(vec3(.17,.46,.97),vec3(.92,.16,.31),smoothstep(.57,.74,f));
 return bg+gas*(.06+.83*pow(lane,3.))*f*exp(-1.57*r)+vec3(1.,.62,.31)*exp(-5.*r);
}
vec3 stellar(vec2 uv){
 float k=float(scene)-36.;
 vec2 p=uv/zoom/.252;
 float r=length(p);
 vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
 vec3 q=spin(normalize(n),pitch+.64*k,yaw+.04*t+k*1.78);
 float x=fb(q*(2.4+mod(k,4.)*1.43)+t*.035);
 float y=fb(q*13.+x*3.6+vec3(t*.028,k*.66,.3));
 float f=fb(q*64.+y*2.5);
 vec3 tint=scene==42||scene==45?vec3(.42,.72,1.):scene==40?vec3(1.,.37,.084):scene==41?vec3(1.,.54,.19):scene==43?vec3(1.,.13,.044):scene==44?vec3(.82,.054,.016):mix(vec3(.97,.083,.019),vec3(1.,.3,.056),k*.23);
 float m=.43*x+.32*y+.25*f;
 float rad=r-(scene<40?.057:0.)*(y-.5);
 if(rad>1.){
  float rim=exp(-12.*(rad-1.));
  float g=fb(vec3(q*22.+vec3(rad*4.,t*.08,k)));
  vec3 cloud=tint*(.11*exp(-2.7*(rad-1.))+.63*rim*pow(g*1.97,5.));
  if(scene==37||scene==38)cloud+=tint*.36*pow(fb(vec3(p*3.,q.y+.07*t)),2.)*exp(-.83*(r-1.));
  if(scene==43)cloud+=vec3(1.,.44,.26)*exp(-38.*abs(length(p-vec2(-.78,.72))-.23))*rim;
  return sky(uv)*.43+cloud;
 }
 float b=pow(1.94*m,scene==42||scene==45?1.45:4.46)*(.46+.57*n.z);
 if(scene>=43&&scene<45)b*=.2+.9*smoothstep(.35,.48,y);
 return tint*(.106+b)+vec3(.43,.28,.15)*b*b*.42;
}
vec3 planetView(vec2 uv){
 vec2 p=uv/zoom/.266;float d=length(p);
 vec3 rim=scene==47?vec3(1.,.36,.19):vec3(.44,.73,.96);
 if(d>1.)return sky(uv)*.61+rim*.17*exp(-72.*(d-1.));
 vec3 n=vec3(p,sqrt(1.-dot(p,p)));
 vec3 q=spin(n,pitch+.1,yaw+t*.08);
 float f=fb(4.*q+noise3(4.*q)),s=fb(q*43.+f);
 float a=q.y+.041*f+.013*s;
 float b=.6*noise3(vec3(a*28.,23.,5.))+.4*noise3(vec3(a*87.,1.,4.));
 vec3 c=mix(vec3(.26,.085,.026),vec3(.91,.75,.56),b);
 if(scene==46){
  float r=length((q.xy-vec2(-.24,-.26))*vec2(5.,10.));
  if(q.z>0.)c=mix(c,vec3(.74,.166,.035)*(.61+.4*sin(21.*r+4.*s)),1.-smoothstep(.88,1.08,r));
 }else if(scene==48)c=mix(vec3(.024,.111,.51),vec3(.26,.79,1.),.47*b+.36*f)+.41*smoothstep(.71,.79,b);
 else c=mix(vec3(.17,.078,.03),vec3(.85,.315,.138),smoothstep(.26,.64,f))*(.61+.69*s)+.56*smoothstep(.92,1.,abs(q.y)+.05*s);
 return c*(.027+sat(dot(n,normalize(vec3(-.75,.45,.63)))))+rim*.13*pow(1.-n.z,3.);
}
float octBox(vec3 p,vec3 s){vec3 a=abs(p)-s;return length(max(a,0.))+min(max(a.x,max(a.y,a.z)),0.);}
vec2 hitMin(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 thing(vec3 a){
 vec3 p=a;
 if(scene==49){
  float l=length(p.xz);
  p.y+=.161*exp(-12.*l*l);
  p.xz*=1.-.115*p.y;
  vec2 d=vec2(ellipse3(p,vec3(.84,.77,.84))+.013*cos(5.*atan(p.z,p.x))*l,0.);
  d=hitMin(d,vec2(cap(a,vec3(0.,.54,0.),vec3(.113,1.04,.0))-.032,1.));
  p=a-vec3(.36,.917,.025);p.xy=rot(-.31)*p.xy;
  return hitMin(d,vec2(ellipse3(p,vec3(.324,.064,.154)),2.));
 }
 if(scene==51){
  p.xy=rot(.26)*p.xy;
  float h=max(abs(p.x),abs(p.x*.5)+abs(p.z*.866));
  return vec2(max(h-.405,max((h+.73*p.y-.825)*.78,-p.y-.94)),0.);
 }
 if(scene==52){
  float s=ellipse3(p-vec3(0.,-.205,0.),vec3(.596,.657,.244));
  vec2 d=vec2(min(s,ellipse3(p-vec3(0.,.45,0.),vec3(.38,.27,.21))),0.);
  d=hitMin(d,vec2(ellipse3(p-vec3(0.,.739,0.),vec3(.231,.207,.139)),1.));
  p.x=abs(p.x);
  for(int i=0;i<3;i++){
   float j=float(i);
   vec3 knee=vec3(.625+j*.109,.685-j*.433,.09);
   vec3 toe=vec3(.81+.14*j,.94-.79*j,-.034);
   d=hitMin(d,vec2(min(cap(p,vec3(.17,.45-.18*j,0.),knee)-.052,cap(p,knee,toe)-.026),1.));
  }
  return hitMin(d,vec2(cap(p,vec3(.085,.82,0.),vec3(.42,1.147,.1))-.014,1.));
 }
 if(scene==53){
  p.y+=.024*sin(13.*p.x+7.*p.z);
  vec2 d=vec2(octBox(p,vec3(.85,.43,.59))-.033,0.);
  for(int j=0;j<3;j++){
   float x=float(j)*.54-.55;
   d=hitMin(d,vec2(cap(p,vec3(x,.365,.22*x),vec3(x+.126,.841,.22*x))-.023,1.));
  }
  return d;
 }
 if(scene==54||scene==55||scene==57){
  vec3 s=scene==55?vec3(.871,.39,.17):vec3(.652,.561,.551);
  float h=octBox(p,s);
  if(scene==54)h=max(h*.73,ellipse3(p,vec3(.78,.681,.685)));
  if(scene==57)h=ellipse3(p,vec3(.84,.653,.598));
  float rough=scene==57?.36:.102;
  return vec2(h+rough*(noise3(p*3.8)-.56)+.041*(noise3(p*22.)-.51),0.);
 }
 if(scene==56){
  p.xy=rot(-.68)*p.xy;
  float r=length(p.xz);
  return vec2(r-.323-.016*fract(p.y*12.+.17*cos(atan(p.z,p.x)*3.)),0.);
 }
 if(scene==58||scene==59||scene==60||scene==63){
  p.xy=rot(-.81)*p.xy;
  float d=scene==58?cap(p,vec3(0.,-.545,0.),vec3(0.,.545,0.))-.345:ellipse3(p,vec3(scene==60?.52:.39,.934,scene==60?.52:.39));
  vec2 h=vec2(d,0.);
  if(scene==59||scene==60)h=hitMin(h,vec2(max(length(p.xz)-.17,abs(p.y-.88)-.063),1.));
  if(scene==58)for(int i=0;i<3;i++){
   float j=float(i);vec3 b=p;
   float phi=15.*b.y+6.*t+2.0944*j;
   b.xz+=vec2(cos(phi),sin(phi))*(.082+.023*j)+vec2(.053*(j-1.)*b.y,0.);
   h=hitMin(h,vec2(cap(b,vec3(0.,-.73,0.),vec3(0.,-1.96+.11*j,0.))-.017,2.));
  }
  if(scene==63)h.x+=.018*sin(94.*p.y+1.6*sin(23.*p.y-5.*t))*sin(26.*atan(p.x,p.z)+1.4*sin(23.*p.y-5.*t));
  return h;
 }
 if(scene==61){
  vec2 h=vec2(length(p)-.34,0.);
  for(int i=0;i<8;i++){
   float v=float(i)*2.4;
   h=hitMin(h,vec2(length(p-vec3(cos(v)*.59,sin(v)*.59,.37*sin(v*2.63)))-.328,float(i)));
  }
  return h;
 }
 if(scene==62){float grow=smoothstep(.0,.91,fract(t/15.));return hitMin(vec2(ellipse3(p-vec3(-.174,-.138,0.),vec3(.566,.695,.56)),0.),vec2(length(p-mix(vec3(.22,.29,.08),vec3(.41,.47,.2),grow))-(.092+.306*grow),1.));}
 if(scene==66||scene==68){
  p.xy=rot(.56)*p.xy;
  float a=atan(p.z,p.x)/6.283185;
  if(scene==66){
   float v=fract(a*13.)-.5,w=fract(p.y*4.+a)-.5;
   return vec2(max(abs(p.y)-1.,length(vec3(length(p.xz)-.468,v*.225,w*.25))-.146),floor(a*13.));
  }
  vec2 uv=vec2(a*12.,p.y*3.9);
  vec2 h=abs(fract(uv)-.5),g=abs(fract(uv+.5)-.5);
  float e=min(max(h.x,h.x*.5+1.5*h.y),max(g.x,g.x*.5+1.5*g.y));
  return vec2(max(abs(p.y)-1.,length(vec2(length(p.xz)-.485,(e-.5)*.16))-.025),0.);
 }
 return vec2(length(p)-.78,0.);
}
vec3 specimen(vec2 uv){
 vec2 xy=uv/zoom/(scene==52?.236:.282);
 vec3 bg=field(xy*.26,vec3(.17,.42,.67))*.74;
 float ax=pitch+(scene==53?.42:.13),ay=yaw+(scene==53?.49:0.)+.35*sin(t*.213);
 vec3 o=spin(vec3(xy,2.),ax,ay),v=spin(vec3(0.,0.,-1.),ax,ay);
 float z=0.;vec2 h;
 for(int j=0;j<88;j++){
  h=thing(o+v*z);
  if(h.x<.0013)break;
  z+=h.x*.78;if(z>4.2)return bg;
 }
 if(h.x>.003)return bg;
 vec3 p=o+v*z;vec2 e=vec2(.002,0.);
 vec3 n=normalize(vec3(thing(p+e.xyy).x,thing(p+e.yxy).x,thing(p+e.yyx).x)-h.x);
 vec3 L=spin(normalize(vec3(-.72,.85,.62)),ax,ay);
 float rim=pow(1.-sat(dot(n,-v)),2.4),spec=pow(sat(dot(n,normalize(L-v))),46.);
 float f=fb(p*9.),s=fb(p*71.);
 vec3 c=vec3(.74,.36,.13);
 if(scene==49){
  float skin=fb(p*vec3(44.,3.,44.));
  c=mix(vec3(.27,.004,.007),vec3(1.,.045,.019),skin)+vec3(.47,.36,.13)*smoothstep(.74,.85,s);
  if(h.y>.5)c=h.y>1.5?vec3(.16,.42,.036):vec3(.138,.053,.018);
 }
 if(scene==50){
  vec2 iris=p.xy/.78;float r=length(iris);float a=atan(iris.y,iris.x);
  c=vec3(.77,.68,.61)-vec3(.1,.23,.21)*exp(-81.*abs(f-.57));
  if(p.z>0.&&r<.57){
   float fiber=fb(vec3(cos(a)*35.,sin(a)*35.,r*8.));
   c=mix(vec3(.025,.099,.127),vec3(.16,.61,.69),fiber)*smoothstep(.0,.14,.57-r);
   c+=vec3(.65,.33,.011)*exp(-12.*abs(.228-r))*fiber;
   if(r<.218)c=vec3(.004,.008,.012);
  }
  spec*=2.;
 }
 if(scene==51)c=vec3(.37,.46,.84)*(.38+f)+vec3(.48,.25,.58)*pow(.5+.5*cos(48.*p.y+6.*s),7.)*.24;
 if(scene==52)c=vec3(.41,.105,.039)*(h.y<.5?.66+.38*cos(40.*p.y+3.*p.x*p.x):.54);
 if(scene==53)c=h.y>.5?vec3(.09,.036,.018):p.y>.29?vec3(.91,.56,.349):p.y>-.22?vec3(.82,.294,.21):vec3(.86,.53,.16)*(.45+f);
 if(scene==54)c=vec3(.86,.58,.27)*(.47+s);
 if(scene==55)c=vec3(.045,.38,.86)*(.36+f);
 if(scene==56)c=vec3(.39,.127,.043)*(.46+fb(p*vec3(119.,12.,38.)));
 if(scene==57)c=vec3(.46,.37,.29)*(.17+s);
 if(scene==58)c=h.y>1.?vec3(.29,.84,.99):vec3(.077,.55,.37);
 if(scene==59||scene==60)c=h.y>.5?vec3(.77,.39,.12):(scene==59?vec3(.61,.273,.065):vec3(.53,.19,.59))*(.52+.35*sin(130.*(p.x+p.y))+s*.7);
 if(scene==61)c=vec3(.87,.48,.09);
 if(scene==62)c=vec3(.49,.32,.77);
 if(scene==63)c=vec3(.14,.63,.62)*(.18+1.25*f)+vec3(.16,.09,.34)*smoothstep(.39,.58,s);
 if(scene==65)c=vec3(.99,.57,.105)*(.3+.68*noise3(floor(p*14.)));
 if(scene==66)c=mix(vec3(.047,.55,.73),vec3(.32,.24,.84),mod(h.y,2.));
 if(scene==67)c=mix(vec3(.82,.09,.48),vec3(.16,.47,1.),noise3(floor(p*9.)))+vec3(.13,.02,.16);
 if(scene==68)c=vec3(.13,.66,.69);
 float grain=scene>=58&&scene<=63?.46+1.09*s:.86+.25*s;
 return c*grain*(.17+.81*sat(dot(n,L)))+vec3(.23,.39,.48)*rim+vec3(.68,.81,.92)*spec*(scene==52?.17:.73);
}
vec3 waves(vec2 p){
 vec3 col=vec3(.0);
 float x=p.x;float y=p.y;
 for(int i=0;i<47;i++){
  vec3 q=spin(vec3(p,1.64-.071*float(i)),pitch+.36,yaw+.25);
  float r=length(q);
  if(scene==80){
   float a=.18*sin(q.z*5.-t*2.);
   q.xy/=vec2(1.+a,1.-a);
   vec3 b=abs(fract(q*3.5+.5)-.5);
   float w=min(length(b.xy),min(length(b.xz),length(b.yz)));
   col+=vec3(.31,.54,.98)*exp(-25.*w-1.18*r*r)*.34+vec3(.65,.94,1.)*exp(-29.*length(b)-r*r);
   col+=vec3(.95,.47,.19)*exp(-90.*abs(length(q.xy)-.72)-45.*abs(q.z))*.71;
  }else if(scene==64){
   float a=q.x*9.5-t*2.7;
   float wave=length(vec2(q.y-.43*sin(a),q.z));
   float envelope=exp(-.61*q.x*q.x);
   col+=vec3(.15,.99,.45)*envelope*(.91*exp(-23.*wave)+.067*exp(-6.*wave));
   col+=vec3(.18,.45,.98)*envelope*.62*exp(-28.*length(vec2(q.z-.43*sin(a),q.y)));
  }else if(scene==77){
   for(int j=0;j<3;j++){
    float phase=2.0944*float(j)+17.*q.x-t*2.;
    vec2 h=q.yz-.23*vec2(cos(phase),sin(phase))*sat(1.-q.x*q.x);
    col+=(.53+.47*cos(vec3(0.,2.,4.)+float(j)*2.09))*.79*exp(-32.*length(h)-.62*q.x*q.x);
   }
   col+=vec3(.54,.74,1.)*exp(-8.*length(vec3(abs(q.x)-1.,q.yz)));
  }else{
   vec3 tint=scene==76?vec3(.33,.41,1.):scene==78?vec3(.97,.35,.095):vec3(.17,.62,1.);
   float wave=abs(fract(r*1.82-t*.35+.18*noise3(q*4.))-.5);
   if(scene==76)wave=abs(sin(17.*length(q.xy)-2.4*t+q.z*5.))*.27;
   if(scene==79)wave=abs(length(vec2(length(q.xz)-.67,q.y))-.24);
   col+=tint*(.17*exp(-23.*wave-1.21*r*r)+.54*exp(-9.*r));
  }
 }
 return col;
}
vec3 atlas(vec2 uv){
 vec2 p=uv/zoom;
 if(scene<=35)return island(uv);
 if(scene<=45)return stellar(uv);
 if(scene<=48)return planetView(uv);
 vec3 bg=field(p,vec3(.24,.34,.69))*.48;
 if(scene==64||scene>=76)return bg+waves(p/.259);
 if(scene==69)return bg;
 if(scene>=70)return bg+vec3(.98,.53,.15)*1.86*exp(-83.*length(p));
 return specimen(uv);
}
