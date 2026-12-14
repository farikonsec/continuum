// Orthographic intersection with an oblate spheroid, in equatorial radii.
vec3 jovian(vec2 uv){
 vec2 p=uv/(.296*zoom);
 vec3 bg=sky(uv)*.57;
 float tilt=pitch+.065;
 vec3 axis=vec3(1.,.93513,1.);
 vec3 o=spin(vec3(p,0.),tilt,0.)/axis,v=spin(vec3(0.,0.,1.),tilt,0.)/axis;
 float b=dot(o,v),h=b*b-dot(v,v)*(dot(o,o)-1.);
 if(h<0.)return bg+vec3(.19,.28,.42)*exp(83.*h)*sat(.5-.57*p.x+.42*p.y);
 vec3 q=(o+v*((sqrt(h)-b)/dot(v,v)))*axis;
 vec3 n=normalize(q/(axis*axis));
 vec3 sun=spin(normalize(vec3(-.84,.52,.68)),tilt,0.);
 float mu=dot(n,sun),eye=sat(dot(n,v*axis));
 float lat=.5-asin(clamp(n.y,-1.,1.))/PI;
 float lon=atan(q.x,q.z)/(2.*PI)+.235+yaw/(2.*PI)+t*.006;
 vec3 map=texture(jupiterMap,vec2(lon,clamp(lat,.069,.931))).rgb;
 map=mix(map,vec3(.51,.45,.39)*(.75+.48*noise3(q*39.)),smoothstep(.424,.495,abs(lat-.5)));
 vec3 light=pow(map,vec3(1.97))*(.021+1.12*pow(sat(mu+.045),.65))*(.55+.45*pow(eye,.36));
 return light+vec3(.29,.4,.55)*pow(1.-eye,3.8)*sat(mu+.26);
}
// Oblique parallel projection. E and B reach their maxima together.
vec3 waveView(vec2 uv){
 vec2 p=uv/zoom;
 vec3 bg=field(p,vec3(.13,.29,.64))*.44;
 float dial=bandPosition;
 if(scene==81){
  vec2 q=rot(-yaw)*p;
  q.y/=max(.32,cos(pitch));
  float strain=.23*sin(phase);
  q/=vec2(1.+strain,1.-strain);
  vec2 g=abs(fract(q*21.+.5)-.5);
  float r=length(q),a=atan(q.y,q.x),theta=PI/16.;
  vec2 point=vec2(cos(round(a/theta)*theta),sin(round(a/theta)*theta))*.229;
  float d=length(q-point);
  return bg+vec3(.19,.49,1.)*(.22*exp(-min(g.x,g.y)*38.-8.*r*r)+.51*exp(-430.*abs(r-.229)))+
   vec3(1.,.63,.24)*(2.6*exp(-d*d*34000.)+.7*exp(-88.*d))+vec3(.5,.8,1.)*exp(-117.*r);
 }
 p=rot(-.09*sin(yaw))*p;
 float k=12.+27.*dial;
 if(scene==83){
  p.y/=max(.4,cos(pitch));
  vec3 col=vec3(0.);
  float row=round(p.y/.017);
  for(int i=-4;i<=4;i++){
   float x=(round(p.x*66.)+float(i))/66.;
   float arg=k*x-phase;
   vec2 delta=p-vec2(x+.64*sin(arg)/k,row*.017);
   float d=length(delta);
   vec3 dye=abs(x)<.001||row==0.?vec3(1.,.58,.14):vec3(.18,.63,1.);
   col+=dye*(1.18*exp(-sq(d*296.))+.18*exp(-sq(d*120.)))*(.86-.42*cos(arg));
  }
  return bg+col*(1.-smoothstep(.15,.205,abs(p.y)))*(1.-smoothstep(.34,.49,abs(p.x)));
 }
 vec3 hue=scene==82?vec3(.21,.83,1.):scene==84?vec3(.16,1.,.66):scene==85?vec3(1.,.21,.029):scene==87?vec3(.59,.21,1.):scene==88?vec3(.26,.45,1.):vec3(1.,.26,.65);
 if(scene==86){
  float nm=2.99792458e17/frequency;
  hue=vec3(smoothstep(510.,620.,nm)+.37*(1.-smoothstep(390.,448.,nm)),smoothstep(438.,509.,nm)*(1.-smoothstep(562.,650.,nm)),1.-smoothstep(445.,510.,nm));
 }
 vec3 col=vec3(.31,.45,.72)*exp(-abs(p.y)*840.);
 float ang=.53+.65*pitch;
 for(int j=0;j<2;j++){
  float s=j==0?cos(ang):-sin(ang);
  float lean=(j==0?sin(ang):cos(ang))*(.61+.25*sin(yaw));
  s=sign(s)*max(.035,abs(s));
  float y=p.y/s,x=p.x-lean*y;
  float arg=k*x-phase,w=.214*sin(arg);
  float d=abs(y-w)*abs(s)/sqrt(1.+sq(.214*k*cos(arg)*s));
  float shade=step(0.,y*w)*step(abs(y),abs(w));
  float line=abs(fract(x*76.+.5)-.5);
  vec3 dye=j==0?hue:mix(vec3(.93,.64,.28),hue,.13);
  col+=dye*(1.9*exp(-sq(667.*d))+.52*exp(-154.*d)+shade*(.058+.24*exp(-line*15.)+.1*abs(y)/.214))*(1.-smoothstep(.29,.48,abs(x)));
 }
 return bg+col*(1.-smoothstep(.39,.55,abs(p.x)));
}
