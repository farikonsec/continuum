uniform vec3 dna[45];
vec3 sun(vec2 p,bool giant){
 float d=length(p);
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
 vec3 q=spin(normalize(n),pitch,yaw+.041*t);
 vec3 red=giant?vec3(1.,.17,.027):vec3(1.,.49,.084);
 float f=fb(q*5.+t*.042);
 float l=fb(q*24.+f*4.+vec3(0.,t*.12,0.));
 float fuzz=fb(q*68.+4.*l);
 float e=abs(d-1.);
 vec3 corona=red*(.072*exp(-2.*e)+.56*exp(-10.*e)+.5*exp(-50.*e))*(.2+2.1*f*f);
 if(d>1.){
  float h=fb(vec3(q*29.+f*3.+d*6.))+l*.2;
  float loop=abs(h-.65);
  return corona+red*exp(-e*14.)*(1.5*exp(-loop*80.)+pow(h,6.)*8.);
 }
 float flow=fb(q*(giant?3.:10.)+1.4*f+vec3(0.,0.,t*.08));
 float grain=fb(q*143.+fuzz*2.3);
 float m=giant?(.48*flow+.25*l+.17*fuzz+.1*grain):(.18*flow+.18*l+.25*fuzz+.39*grain);
 float j=.78*pow(m*2.,giant?4.7:3.8)*(.42+.61*sqrt(n.z));
 j*=.21+.79*smoothstep(.22,.42,flow);
 return red*(j+.11)+vec3(.12,.29,.23)*j*j*.41+corona*.18;
}
vec3 globe(vec2 p){
 float d=length(p);
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
 vec3 L=normalize(vec3(-.87,.45,.38));
 float light=dot(normalize(n),L);
 vec3 atm=vec3(.1,.45,1.)*(.28+sat(light))*exp(-abs(1.-d)*(d>1.?85.:16.));
 if(d>1.)return atm;
 vec3 q=spin(n,pitch-.18,yaw+t*.033-.34);
 vec2 uv=vec2(atan(q.x,q.z)/6.283185+.5,.5-asin(clamp(q.y,-1.,1.))/PI);
 vec3 land=texture(earth,uv).rgb;
 float water=smoothstep(.02,.18,land.b-land.r);
 land=mix(land,land*vec3(.42,.84,1.18),water);
 float sun=sat(light);
 vec3 sea=vec3(.85,.94,1.)*water*pow(sat(dot(reflect(-L,n),vec3(0.,0.,1.))),48.)*.46;
 vec3 air=vec3(.05,.18,.42)*(.26+pow(1.-n.z,2.))*sun;
 return .78*land*(.012+sqrt(sun))+sea+air+atm+vec3(.16,.28,.61)*.13*pow(1.-n.z,2.);
}
float rings(float r){
 if(r<1.25||r>2.38)return 0.;
 float g=(.42+.58*noise3(vec3(r*260.,2.,3.)))*(.55+.45*noise3(vec3(r*49.,.4,3.3)));
 g*=.1+.9*smoothstep(.008,.027,abs(r-2.02));
 g*=.32+.68*smoothstep(1.5,1.54,r);
 return g*(1.-.77*smoothstep(2.23,2.38,r));
}
vec3 saturn(vec2 p,vec3 bg){
 float i=pitch+.365;
 vec3 L=normalize(vec3(-.75,.48,.46));
 float y=p.y/(abs(sin(i))<.002?.002:sin(i));
 vec3 rn=vec3(p.x,p.y,-y*cos(i));
 float r=length(rn),k=rings(r);
 vec3 col=bg;
 float d=length(p);
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
 if(d<1.){
  vec3 q=spin(n,-i,yaw+t*.06);
  float a=q.y+fb(q*5.)*.019;
  float bands=noise3(vec3(a*16.,1.,3.))*.5+noise3(vec3(a*62.,2.,2.))*.17+.26*fb(q*4.);
  vec3 shade=mix(vec3(.36,.242,.126),vec3(.9,.79,.59),bands);
  vec3 normal=vec3(0.,cos(i),sin(i));
  float s=-dot(n,normal)/dot(normal,L);
  float shadow=s>0.?rings(length(n+L*s)):0.;
  col=shade*(.08+sat(dot(n,L))*.85)*(1.-shadow*.81);
  col+=vec3(.23,.19,.09)*pow(1.-n.z,3.)*sat(dot(n,L));
 }
 if(k>0.&&(d>1.||rn.z>n.z)){
  float sh=dot(L,rn)<0.?smoothstep(.96,1.04,length(cross(L,rn))):1.;
  col=mix(col,vec3(.98,.84,.66)*k*(.08+.91*sh),sat(k*2.4));
 }
 return col;
}
float rock(vec3 p){
 return length(p*vec3(.91,1.2,1.03))-.75-.38*(fb(p*3.5)+.38*noise3(p*1.8))-.046*fb(p*32.);
}
vec3 asteroid(vec2 p,vec3 bg){
 if(length(p)>1.5)return bg;
 vec3 o=spin(vec3(p,1.6),pitch+.48,yaw+.09*t),v=spin(vec3(0.,0.,-1.),pitch+.48,yaw+.09*t);
 float z=0.;
 for(int i=0;i<70;i++){
  float d=rock(o+z*v);
  if(d<.0015)break;
  z+=.61*d;if(z>3.25)return bg;
 }
 vec3 a=o+z*v;
 vec2 e=vec2(.003,0.);
 vec3 n=normalize(vec3(rock(a+e.xyy)-rock(a-e.xyy),rock(a+e.yxy)-rock(a-e.yxy),rock(a+e.yyx)-rock(a-e.yyx)));
 vec3 light=spin(normalize(vec3(-1.,.64,.32)),pitch+.48,yaw+.09*t);
 float occ=sat(rock(a+n*.097)*9.);
 float shade=1.,s=.012;
 for(int j=0;j<14;j++){float r=rock(a+s*light);shade=min(shade,sat(9.*r/s));s+=max(.008,r);}
 return (vec3(.59,.49,.41)*shade*sat(dot(n,light))+vec3(.047,.061,.088))*occ*(.38+fb(a*70.));
}
vec3 drop(vec2 p){
 float d=length(p);
 vec3 n=normalize(vec3(p,sqrt(max(0.,1.-d*d))));
 vec3 v=vec3(0.,0.,-1.);
 vec3 ref=reflect(v,n);
 vec3 a=spin(refract(v,n,.751),pitch,yaw+t*.094);
 vec3 b=spin(ref,pitch,yaw+t*.094);
 float caustic=fb(a*5.+vec3(.1,t*.08,0.));
 float rim=pow(1.-n.z,2.);
 vec3 c=vec3(.018,.072,.101)*(.5+caustic*1.5);
 c+=vec3(.26,.8,1.)*pow(sat(.33-.57*p.y+.18*p.x),4.)*(.45+caustic*2.);
 c+=vec3(.55,.92,1.)*(rim*(.4+fb(b*6.))+.13*exp(-abs(caustic-.48)*29.));
 c+=vec3(.77,.93,1.)*(pow(sat(dot(b,normalize(vec3(-1.,1.,-.28)))),24.)+1.62*pow(sat(dot(ref,normalize(vec3(-.94,1.,.18)))),96.));
 return c;
}
float erythro(vec3 p){
 float r=length(p.xz);
 float h=.31-.234*exp(-5.2*r*r);
 return (length(vec2(max(r-.7,0.),p.y))-h)*.85;
}
vec3 cell(vec2 p,float a,float b,vec3 bg){
 if(length(p)>1.1)return bg;
 vec3 o=spin(vec3(p,1.24),a,b),v=spin(vec3(0.,0.,-1.),a,b);
 float z=0.;
 for(int j=0;j<42;j++){
  float d=erythro(o+z*v);if(d<.001)break;
  z+=d;if(z>2.65)return bg;
 }
 vec3 h=o+v*z;
 vec2 e=vec2(.002,0.);
 vec3 n=normalize(vec3(erythro(h+e.xyy),erythro(h+e.yxy),erythro(h+e.yyx))-erythro(h));
 vec3 L=spin(normalize(vec3(-.53,.8,.38)),a,b);
 float l=dot(n,L),rim=1.-sat(dot(n,-v)),spec=pow(sat(dot(n,normalize(L-v))),17.);
 float grain=fb(h*74.);
 vec3 col=mix(vec3(.19,.005,.013),vec3(.72,.049,.031),sat(.37+.69*l));
 return col*(.54+.72*grain)+vec3(.66,.15,.13)*(rim*rim+.44*spec)*(.58+grain);
}
float cap(vec3 p,vec3 a,vec3 b){vec3 h=b-a;return length(p-a-h*sat(dot(p-a,h)/dot(h,h)));}
vec2 segment(vec3 p,int i){
 vec3 a=dna[i],b=dna[i+1],c=vec3(-a.x,a.y,-a.z),d=vec3(-b.x,b.y,-b.z);
 float m=min(cap(p,a,b),cap(p,c,d))-.065;
 m=min(m,min(min(length(p-a),length(p-b)),min(length(p-c),length(p-d)))-.084);
 float base=cap(p,a,c)-.033;
 if(base<m)return vec2(base,1.+mod(float(i)*3.+step(0.,dot(p.xz,a.xz)),4.));
 return vec2(m,0.);
}
vec2 molecule(vec3 p){
 int id=clamp(int(floor(p.y/.14))+22,0,43);
 vec2 a=segment(p,id);
 for(int j=-1;j<=1;j+=2){
  vec2 b=segment(p,clamp(id+j,0,43));
  if(b.x<a.x)a=b;
 }
 return a;
}
vec3 helix(vec2 uv,vec3 bg){
 vec2 p=rot(-.49)*uv;
 float ax=.32+pitch,ay=yaw+.24*t;
 vec3 o=spin(vec3(p,3.6),ax,ay),v=spin(vec3(0.,0.,-1.),ax,ay);
 float z=0.;vec2 d;
 for(int i=0;i<95;i++){
  d=molecule(o+v*z);
  if(d.x<.0015)break;
  z+=min(.091,d.x*.86);if(z>7.2)return bg;
 }
 if(d.x>.005)return bg;
 vec3 h=o+v*z;
 vec2 e=vec2(.002,0.);
 vec3 n=normalize(vec3(molecule(h+e.xyy).x,molecule(h+e.yxy).x,molecule(h+e.yyx).x)-d.x);
 vec3 L=spin(normalize(vec3(-.8,.8,.4)),ax,ay);
 vec3 dye=d.y<.5?vec3(.15,.55,.86):d.y<1.5?vec3(1.,.29,.09):d.y<2.5?vec3(1.,.64,.19):d.y<3.5?vec3(.05,.81,.62):vec3(.5,.29,.91);
 float ao=.3+.7*sat(molecule(h+n*.098).x/.098);
 return mix(bg,(dye*(.24+.75*sat(dot(n,L)))+.88*pow(sat(dot(n,normalize(L-v))),17.)+vec3(.42,.75,1.)*pow(1.-sat(dot(n,-v)),2.))*ao,1.-smoothstep(3.7,4.88,z)*.85);
}
vec3 quantum(vec2 p,bool quark){
 vec3 col=vec3(0.);
 float r=length(p);
 if(r>1.6)return col;
 vec3 rgb[3]=vec3[3](vec3(.18,.64,1.),vec3(1.,.19,.09),vec3(.1,1.,.55));
 vec3 pts[3];
 for(int j=0;j<3;j++){
  float a=float(j)*2.094395+t*.39;
  pts[j]=vec3(.52*cos(a),.52*sin(a),.22*sin(a+t*1.1));
 }
 for(int i=0;i<42;i++){
  vec3 h=spin(vec3(p,1.4-float(i)*.068),pitch+.4*sin(.18*t),yaw+.32*t);
  float rad=length(h);
  if(rad>1.54)continue;
  float m=noise3(h*3.+t*.45);
  float s=noise3(h*8.2+2.*m+t*.31);
  float gas=noise3(h*18.+s*1.24);
  if(quark){
   float a=abs(m*.48+s*.37+gas*.15-.51);
   col+=mix(vec3(.21,.08,1.),vec3(.22,.89,1.),sat(m))*exp(-a*33.)*exp(-rad*3.7)*.29;
   col+=vec3(.51,.86,1.)*.08/(.001+rad*rad)*.023;
   col+=vec3(.42,.67,1.)*.078*exp(-70.*abs(m+.3*s-.66)-3.1*rad);
  }else{
   col+=vec3(.32,.23,.6)*(.009+.19*gas*gas)*exp(-12.*abs(rad-.89))*s;
   for(int j=0;j<3;j++){
    float d=length(h-pts[j]);
    float seg=cap(h+vec3(m-.5,s-.5,gas-.5)*.48,pts[j],pts[(j+1)%3]);
    col+=rgb[j]*(.44*exp(-sq(d*8.1))+.14*exp(-d*5.)+.48*exp(-21.*seg)*gas+.13*exp(-abs(m+.5*s-.75)*44.-3.*d));
    col+=vec3(.51)*exp(-sq(d*14.));
   }
  }
 }
 return col*(1.-smoothstep(.93,1.51,r));
}
vec3 renderScene(vec2 uv){
 vec2 p=uv/zoom;
 if(scene<=1){
  vec3 c=sky(uv)*.51;
  if(scene==1){
   vec2 q=rot(-.38)*p/.34;
   q.y/=max(abs(sin(pitch+.63)),.16);
   float d=length(q);
   float a=atan(q.y,q.x)-yaw-.022*t-3.22*log(d+.16);
   float arms=.2+.8*pow(.5+.5*cos(4.*a),3.);
   vec2 cloud=rot(-yaw-.022*t)*q;
   float dust=fb(vec3(cloud*8.,1.)+1.4*fb(vec3(cloud*5.,1.)));
   float patches=fb(vec3(cloud*26.,4.)+dust*2.);
   c+=vec3(.49,.11,.23)*pow(sat((patches-.43)*4.),5.)*arms*exp(-1.5*d);
   c+=vec3(.19,.32,.54)*smoothstep(.34,.8,dust)*(.14+arms)*exp(-1.5*d);
   c+=vec3(.23,.39,.73)*arms*.41*dust*exp(-1.45*d)+vec3(1.,.62,.32)*.96*exp(-8.*d);
  }
  return c;
 }
 if(scene<=7){
  vec3 bg=sky(uv)*.59;
  if(scene<=4){
   vec2 q=p/(scene==3?.275:.251);
   return sun(q,scene==3)+bg*smoothstep(1.,1.06,length(q));
  }
  if(scene==5)return saturn(rot(-.32)*p/.209,bg);
  if(scene==6)return globe(p/.269)+bg*smoothstep(1.,1.03,length(p/.269));
  return asteroid(p/.257,bg);
 }
 if(scene==8){
  vec3 hue=vec3(.14,.6,.94);
  vec2 q=p/.244;
  return length(q)<1.?drop(q):field(p,hue)+hue*.32*exp(-58.*abs(length(q)-1.));
 }
 if(scene==9){
  vec3 c=field(p,vec3(.74,.044,.072));
  c=cell((p-vec2(.42,.12))/.16,.38,-1.,c)*.57;
  c=cell((p+vec2(.41,.17))/.19,.74,.5,c)*.69;
  return cell(rot(.54)*p/.318,pitch+.51+.36*sin(.49*t),yaw+t*.145,c);
 }
 vec3 bg=field(p,vec3(.12,.36,.72))*.58;
 if(scene==10)return helix(p/.334,bg);
 if(scene==11)return bg+vec3(.06,.32,.65)*.55*exp(-10.*length(p))+vec3(1.,.46,.11)*1.6*exp(-140.*length(p));
 return bg+quantum(p/.295,scene==13);
}
