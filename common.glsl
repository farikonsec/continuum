#version 300 es
precision highp float;
precision highp sampler3D;
uniform vec2 res;
uniform vec2 offset;
uniform float paired,gain;
uniform float t,zoom,yaw,pitch,weight;
uniform int scene;uniform float expansion,horizon,phase,frequency,bandPosition;uniform sampler2D jupiterMap;
uniform sampler3D volume;
uniform sampler2D earth;
out vec4 color;
const float PI=3.14159265;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sat(float f){return clamp(f,0.,1.);}
float sq(float f){return f*f;}
float noise3(vec3 p){return texture(volume,p/128.).x;}
float fb(vec3 p){
 float s=0.,w=.52;
 for(int j=0;j<6;j++){
 s+=w*noise3(p);p.xy=rot(0.65)*p.xy;p=p.zxy*2.07+3.1;w*=.51;
 }return s;
}
vec3 hash(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.xxy+h.yzz)*h.zyx);
}
float stars(vec2 p,float size,float freq){
 vec3 k=hash(floor(p));vec2 a=fract(p)-.15-.7*k.xy;
 float d=dot(a,a)/(size*size);
 float l=pow(k.z,freq)*(1.-smoothstep(.35,.5,max(abs(fract(p).x-.5),abs(fract(p).y-.5))));
 return l*(exp(-d)+.11*exp(-d*.082)+.012*exp(-d*.008));
}
vec3 sky(vec2 uv) {
 vec2 p=rot(.42)*uv;
 p+=vec2(.017*yaw,.055*pitch)+vec2(0.,.066);
 p*=pow(zoom,-.18);
 vec3 v=vec3(p*3.8,2.66);
 float a=fb(v+1.45*fb(v*.72)),b=fb(v*2.6+a*1.4);
 float haze=pow(sat(a*.8+b*.7-.36),3.);
 float web=pow(sat(1.-abs(p.y+.12+.45*(a-.5))),3.);
 vec3 c=vec3(.006,.012,.025)+mix(vec3(.075,.17,.29),vec3(.31,.18,.11),smoothstep(.41,.68,b))*(haze*1.7*(.25+web*2.));
 float st=stars(p*205.,.102,14.)*.48+stars(p*93.+26.,.072,17.)*.99;
 c+=vec3(.80,.90,1.)*st*(.31+.84*web+.5*b);
 c+=vec3(1.,.84,.66)*stars(p*53.-.3,.052,22.)*.95;
 c+=vec3(.67,.79,1.)*stars(p*23.1,.029,17.)*1.36;
 return c*.8;
}
vec3 field(vec2 p,vec3 hue){
 vec3 a=vec3(p*2.4,t*.013);
 float d=fb(a+fb(a*1.6));
 return hue*(.012+.21*d*d+.15*stars(p*14.+t*.004,.15,6.)+.6*stars(p*6.-t*.008,.11,12.));
}
vec3 spin(vec3 p,float ax,float ay){
 p.yz=rot(ax)*p.yz;p.xz=rot(ay)*p.xz;return p;
}
