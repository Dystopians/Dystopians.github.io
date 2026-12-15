/*
《博尔赫斯之死》 / LA MUERTE DE BORGES
Fictional interactive installation • noncommercial art research

Hidden scan: Tomb of San Gennaro and Mosaics
© Global Digital Heritage — Creative Commons Attribution-NonCommercial 4.0
https://sketchfab.com/GlobalDigitalHeritage
https://sketchfab.com/3d-models/tomb-of-san-gennaro-and-mosaics-8ed34da0eaf6434c913b3dd417652efd
https://creativecommons.org/licenses/by-nc/4.0/
Collaborators credited by the author: Zamani Project, Università degli Studi di Napoli L’Orientale, Administration of the Catacombe di Napoli.
Source collection: Objaverse, Allen Institute for AI
https://huggingface.co/datasets/allenai/objaverse/blob/main/glbs/000-140/8ed34da0eaf6434c913b3dd417652efd.glb
GLB SHA-256 dfc0d70192bda1d1250b7f996aa90ba61f66cecf62d543dadf1f38fdb54bf24d
Adaptation: coordinates transformed and scaled, vertex data quantized, index buffers repacked, UVs localized by texture tile. Original texture atlas images retained in the source project. Web and standalone copies use WebP at native resolution and a spatially reordered, losslessly compressed index and vertex layout. A second vertex-coloured mesh is derived for preview through distant doorways. Walkable bounds, a fictional threshold and color grading added. The scan is not Borges’s grave. No endorsement implied.

Cinema audience: two photographic contact sheets of fictional adult spectators, generated with OpenAI image generation.
Train: the inverted Las Meninas image was supplied by the artist.

Three.js r160 © Three.js Authors, MIT. See LICENSE-three.txt.

Cinema / A fondo — Jorge Luis Borges, TVE, 26 May 1980.
Interviewer: Joaquín Soler Serrano. Interviewee: Jorge Luis Borges.
RTVE archive: https://www.rtve.es/play/videos/a-fondo/entrevista-jorge-luis-borges-fondo-1980/1058440/
Source copy: https://archive.org/details/30anossinjorgeluisborges
The uploaded item is marked CC BY-NC-ND 4.0. https://creativecommons.org/licenses/by-nc-nd/4.0/
The site owner obtained separate permission for public use of this edited excerpt. No redistribution rights are granted here.
Source interval 02:25.30–03:21.30 of that copy. Reframed without the corner ident,
monochrome, soft focus, 10 fps. Picture dissolve and crossfaded source room tone at the loop.
Gate, dust and grain during projection. Projector filtering and room echo rendered in advance.
No synthetic voice or generated interview footage.
The MIT License

Copyright © 2010-2023 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
'use strict';
const online=true;
const $=id=>document.getElementById(id), T=THREE, PI=Math.PI, tau=2*PI, W=1.22, DH=3.42;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let seed=88122;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const v=(x,y,z)=>new T.Vector3(x,y,z);
const rgb=hex=>v(parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4),16)/255);
const canvas=$('world');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})}
catch(e){document.body.textContent='浏览器无法启动 WebGL，请开启硬件加速后重新打开。';throw e}
const camera=new T.PerspectiveCamera(62,1,.006,252),mirror=camera.clone(),other=camera.clone();
function noiseTexture(){
  const size=512,data=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    data[i*4]=rand()*256;data[i*4+1]=rand()*256;data[i*4+2]=rand()*256;data[i*4+3]=255
  }
  const t=new T.DataTexture(data,size,size,T.RGBAFormat);
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;
}
const noise=noiseTexture(),clock={value:0},resolution={value:new T.Vector2()};
// A simulated, deterministic failure. No GPU buffers or live assets are damaged.
const damage={value:0};
const mainVertex=`
uniform float damage,room;uniform vec2 faultSeed;
float faultHash(vec3 p){p+=vec3(faultSeed,0.);return fract(sin(dot(p,vec3(9.47,47.19,18.13)))*1477.721);}
varying vec3 w,n,col;varying vec2 panelUV;
attribute vec3 tint;
attribute float kind;
varying float k;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 if(damage>.095){
   vec3 q=p.xyz;
   float a=smoothstep(.115,.82,damage),b=smoothstep(.53,.99,damage);
   float board=faultHash(floor(q*vec3(.71,.6,.92))+2.);
   float bus=faultHash(floor(q*vec3(.22,1.4,.44))+1.);
   float selected=smoothstep(.71-.38*a,.78-.38*a,board);
   float part=room==0.?1.:.31;
   // Identical vertices share displacement until the face indices split.
   p.y+=(a*selected*(2.9+q.y*.96)-a*bus*1.5)*part;
   p.x+=part*(step(.76,bus)*a*(q.x-1.4)*2.36+selected*b*6.5*(board-.66));
   p.z+=part*(smoothstep(.68,.77,board)-.35)*b*(5.3+.81*q.z);
   if(room==0.&&b>0.){
     float split=faultHash(floor(position*2.)+floor(normal*1.5)+tint);
     p.xyz+=vec3(13.6,-7.4,5.6)*b*(split-.47)*step(.87,split);
   }
 }
 panelUV=uv;w=p.xyz; n=mat3(modelMatrix)*normal;col=tint;k=kind;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const common=`
uniform vec3 skyTop,horizon,stone,shade,L;
uniform vec4 clipPlane;
uniform sampler2D tex;
uniform float time,room;
varying vec3 w;
float noise(vec2 p){return texture2D(tex,(p+.5)/512.).r;}
float fb(vec2 p){return noise(p)*.5+noise(p*2.07)*.25+noise(p*4.2)*.135+noise(p*8.5)*.075+noise(p*17.)*.04;}
float grain(){return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5;}
float sat(float t){return clamp(t,0.,1.);}
float sq(float t){return t*t;}
float spot(vec2 t){return 1./(1.+dot(t,t));}
vec3 sky(vec3 d){
 float h=abs(d.y+.063);
 vec3 c=mix(horizon,skyTop,1.-exp(-h*2.34));
 vec2 p=d.xz/(h+.035);
 float q=fb(p*vec2(1.,3.)+time*.015);
 vec3 bloom=vec3(1.,.87,.74);
 if(room==6.||room==5.||room==8.){
   vec2 uv=vec2(atan(d.x,d.z),asin(d.y));
   float r=noise(floor(uv*187.));
   c+=smoothstep(.979,1.,r)*(1.-smoothstep(.04,.5,length(fract(uv*187.)-.5)))*(.8+.2*sin(time*2.+r*440.));
   c+=vec3(.2,.11,.17)*smoothstep(.42,.82,fb(uv*vec2(3.,14.)));
 }else{
   c=mix(c,bloom,smoothstep(.45,.82,q)*.66);
   float sun=distance(d,normalize(room==1.?vec3(.48,.399,-1.):vec3(.058,.24,-1.)));
   if(room==1.){
     float cloud=fb(p*vec2(1.29,2.61)+time*.012);
     c=mix(c,vec3(.99,.83,.69),.78*smoothstep(.49,.76,cloud)*smoothstep(.03,.2,h));
     c=mix(c,vec3(.95,.66,.56),smoothstep(.03,.61,-d.y)*.59);
   }
   c+=bloom*(.35*exp(-sun*4.)+.68*(1.-smoothstep(.123,.126,sun)));
   c=mix(c,vec3(1.,.84,.72),smoothstep(.10,.68,-d.y)*(.7+q*.3));
 }
 return c;
}
`;
const surf=common+`
uniform sampler2D shadowMap;
uniform mat4 lightMatrix;
uniform float day,reflections,inversion,picture,damage,chairX;uniform vec2 faultSeed;
uniform vec2 pixels;
uniform sampler2D mirrorFloor;
uniform sampler2D imprint;varying vec2 panelUV;varying vec3 col,n;
varying float k;
float shadows(vec3 N){
 vec3 uv=(lightMatrix*vec4(w+N*.015,1.)).xyz*.5+.5;
 if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)return 1.;
 float total=0.;
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)
  total+=step(uv.z-.00018,texture2D(shadowMap,uv.xy+vec2(float(i),float(j))*.00052).r);
 return total/9.;
}
void main(){
 if(dot(clipPlane,vec4(w,1.))<-.001)discard;
 vec3 N=normalize(n),V=normalize(cameraPosition-w);
 float g=grain(),dist=length(w-cameraPosition),h=w.y;
 vec2 p=abs(N.y)>.72?w.xz:vec2(abs(N.x)>.72?w.z:w.x,w.y);
 float f=fb(p*1.8),fine=noise(p*96.);
 float wear=(f-.5)*.105+(fine-.5)*.051+(noise(p*24.)-.5)*.047;
 vec3 base=col;
 if(reflections<-.5&&(k<.5||w.y<.003))discard;
 float sun=0.;
 if(day>.5)sun=shadows(N)*smoothstep(.0,.8,max(dot(L,N),0.));
 vec3 lit=shade*(.83+.15*N.y-.09*N.x+.06*N.z)+stone*sun;
 float ao=1.;
 if(k<.5){
   // Polished checkerboard
   vec2 t=p/.76;
   float checker=mod(floor(t.x)+floor(t.y),2.);
   vec2 edge=abs(fract(t)-.5);
   base=mix(vec3(.081,.108,.119),vec3(.762,.708,.594),checker);
   base=mix(base,vec3(.3,.24,.18),smoothstep(.488,.499,max(edge.x,edge.y)));
   float vein=abs(fb(p*1.37+f*.4)-.5);
   base+=.028*sin(24.*f+p.y*1.7)+.053*(noise(floor(t))-.5);
   base+=(1.-smoothstep(.0,.013,vein))*(.078-.132*checker);
   wear*=.45;
 }else if(k<1.5){
   base*=1.+.13*(fb(p*vec2(18.,1.3))-.5)+.04*sin(p.x*85.+f*15.);
 }else if(k<2.5){
   base+=.018*(noise(p*vec2(4.,48.))-.5);
   if(room<1.5||room==6.){
     vec2 block=vec2(p.x/1.93+floor(p.y/.91)*.5,p.y/.91);
     vec2 edge=abs(fract(block)-.5);
     vec2 aa=min(fwidth(block),vec2(.05));
     vec2 joint=smoothstep(vec2(.498)-aa*.4,vec2(.501)+aa*.4,edge);
     float strata=fb(p*vec2(1.37,30.)+vec2(0.,f*1.93));
     base*=.943+.076*noise(floor(block))+.081*(strata-.45);
     base*=1.-.11*max(joint.x,joint.y);
     base-=vec3(.096,.091,.077)*smoothstep(.7,.87,strata)*smoothstep(.52,.85,fine);
   }
 }else if(k<3.5){
   vec2 t=p/.23;
   vec2 edge=abs(fract(t)-.5);
   base*=.94+.11*noise(floor(t)*3.);
   base*=1.-.28*smoothstep(.456,.49,max(edge.x,edge.y));
 }
 if(room==0.){
    vec2 a=vec2(7.,5.)-abs(w.xz);
    if(abs(N.y)>.7)ao=.52+.48*smoothstep(-.05,1.2,min(a.x,a.y));
    else ao=.49+.51*smoothstep(.0,1.5,min(h,9.36-h));
    lit+=vec3(.48,.5,.49)*spot(vec2(abs(w.x)-1.88,max(0.,abs(h-1.91)-1.4))*3.55)*sat(abs(w.z)-3.7);
    lit+=vec3(.65,.47,.25)*spot(vec2(w.z*.029,h-8.69)*1.92)*sat(abs(w.z)-3.7);
    lit+=vec3(.64,.39,.21)*spot(vec2(w.x*.48,h*.34))*sat((-w.z-1.)*.36);
    lit+=vec3(.39,.21,.09)*exp(-abs(w.x+6.9)*.63);
    lit+=vec3(.38,.29,.17)*spot(vec2(w.x-3.,w.z-2.6)*.62);
    if(k<.5){
     ao*=1.-.55*spot((p-vec2(chairX,-1.26))*vec2(2.4,2.7));
     ao*=1.-.74*spot((p-vec2(4.58,-2.94))*vec2(.68,1.37));
     ao*=1.-.72*spot((p-vec2(-4.5,-3.4))*vec2(1.,1.4));
    }
 }else if(room==1.){
    lit*=vec3(.884,.936,.927);lit+=vec3(.18,.06,.038)*smoothstep(.0,1.,-N.y);
 }else if(room==2.){
    vec2 r=vec2(mod(w.x+2.5,5.)-2.5,mod(w.z+2.5,5.)-2.5);
    float glow=spot(r*.83);
    lit+=vec3(.21,.87,1.)*glow*(.51+h*.14);
    lit+=vec3(.99,.46,.14)*spot((w.xz-vec2(1.27,2.963))*1.67)*exp(-abs(h-2.6));
    lit+=vec3(.97,.52,.19)*spot((w.xz-vec2(4.83,-2.748))*1.54)*exp(-abs(h-2.6));
    if(k>2.5&&k<3.5){
      float stain=fb(p*vec2(6.2,1.15));
      base*=1.-.26*smoothstep(.45,.78,stain)*exp(-abs(h-.45)*1.72);
      base*=1.-.49*exp(-abs(h-.28-.088*stain)*29.);
      float glint=dot(normalize(vec3(r.x*-1.,4.7-h,r.y*-1.)),reflect(-V,N));
      base+=vec3(.43,.52,.43)*pow(max(glint,0.),37.);
    }
    float wave=fb(p*2.85+vec2(time*.47,-time*.29))+fb(p*3.7+time*.29);
    lit+=vec3(.15,.37,.4)*exp(-abs(wave-1.04)*29.)*(1.-smoothstep(.2,3.,h));
    lit+=vec3(.1,.35,.41)*smoothstep(2.,.0+2.01,N.y+1.5);
    if(abs(N.y)<.7)ao=.63+.37*smoothstep(.05,1.35,h);
 }else if(room==3.){
    vec2 r=vec2(mod(w.x+2.,4.)-2.,mod(w.z+2.,4.)-2.);
    lit+=vec3(1.14,.756,.364)*spot(r*.81)*(.9+.15*cos(h*2.3));
    lit+=vec3(.27,.29,.29)*exp(-.7*abs(h-5.4));
    lit*=.68+.38*smoothstep(.0,.64,abs(mod(h+.33,.656)-.33)*2.);
    if(h<.01&&N.y>.98){
      vec2 board=p*vec2(4.,.67);
      board.y+=.46*floor(board.x);
      vec2 edge=abs(fract(board)-.5);
      base*=1.-.32*smoothstep(.469,.5,max(edge.x,edge.y));
      if(abs(w.x+4.)<1.32&&w.z>0.){
        float l=abs(w.x+4.);
        float crest=length(fract(p*vec2(3.,1.5))-.5);
        base=mix(vec3(.342,.048,.036),vec3(.792,.58,.27),(.17*(1.-smoothstep(.22,.26,crest))+.62*step(abs(l-1.),.019)));
        base+=.052*(noise(p*154.)-.5);
      }
    }
    lit+=vec3(.39,.29,.13)*smoothstep(1.,10.,h);
    if(abs(N.y)<.7)ao=.3+.7*smoothstep(.0,1.,h);
 }else if(room==4.){
    lit+=vec3(.66,.64,.64)*sat(.48-.45*N.z)*spot(w.xz*.14);
    lit+=vec3(.248,.34,.33)*spot(vec2(w.x*.19,(w.z+8.)*.19));
    if(abs(w.x)>5.42&&abs(N.y)<.5){
      float folds=.21+.84*smoothstep(-.12,.94,-N.x*sign(w.x));
      lit*=folds*(.68+.32*smoothstep(.0,3.,h));
      base*=.83+.17*fb(vec2(w.z*33.,h*1.47));
      base+=vec3(.1,.025,.02)*pow(1.-abs(dot(N,V)),3.);
    }
    if(abs(N.y)>.9&&h<2.18){
      float stripe=abs(mod(w.x+.215,.43)-.215);
      base*=.72+.14*smoothstep(.16,.216,stripe)+.11*noise(p*125.);
      base*=1.-.63*smoothstep(1.31,1.78,abs(w.x))*smoothstep(1.08,2.12,w.z);
    }
    lit+=vec3(1.,.52,.26)*spot(vec2(abs(w.x)-5.4,mod(w.z,4.)-2.)*1.11)*(.12+.88*spot(vec2(0.,max(0.,abs(h-3.48)-.65))));
    lit+=vec3(.67,.34,.17)*spot(vec2(abs(w.x)-1.,w.y-.8)*1.7);
 }else if(room==5.){
    lit+=vec3(1.,.83,.62)*spot(vec2(w.x*.77,(h-3.35)*.57))*(.9+.1*sin(w.z*2.5));
    lit+=vec3(.25,.49,.66)*(.65+.35*cos(w.z*1.7+time*5.))*smoothstep(.2,2.3,abs(w.x));
    ao=.56+.44*smoothstep(.0,.9,h+.25);
    float moving=pow(max(0.,sin(w.z*1.67+w.x*.68+time*6.2)),8.);
    lit+=vec3(.13,.24,.41)*moving;
    if(h<.021){
      ao=.64+.28*(1.-smoothstep(.63,1.4,abs(w.x)));
      base*=.82+.3*fine;
      base*=1.-.33*smoothstep(.492,.499,abs(fract(w.z/1.19)-.5));
    }else if(h<1.3&&h>.48&&abs(w.x)>1.26&&k<2.5){
      vec2 grid=p*vec2(73.,98.);
      base*=.86+.13*noise(grid)+.08*sin(p.x*80.);
      base+=vec3(.084,.064,.046)*step(.93,fract(p.y*13.5+sin(7.*p.x)*.39));
    }
 }else if(room==9.){
    float altitude=h-.64*sat((w.z+2.5)/5.6);
    float fz=min(abs(w.z+2.36),abs(w.z-2.06));
    float spill=spot(vec2(abs(w.x)-4.04,fz)*3.25)*exp(-abs(altitude-2.53)*2.3);
    float edge=spot(vec2(abs(w.x)-.76,mod(w.z+2.5,.7)-.13)*5.);
    // Very low-frequency spill sampled from the projected film itself.
    float imageLight=(texture2D(imprint,vec2(.31,.51)).r+
                      texture2D(imprint,vec2(.57,.67)).r+
                      texture2D(imprint,vec2(.47,.33)).r)*.333;
    float light=exp(-max(0.,w.z+5.02)*.24);
    float crest=smoothstep(.86,1.15,altitude)*(1.-smoothstep(1.26,1.34,altitude));
    float fabric=step(abs(w.x),3.81)*step(abs(w.z-.3),2.78);
    float bounce=.72+.63*imageLight;
    lit=vec3(.067,.057,.081)*(.89+.13*N.y);
    lit+=vec3(.55,.56,.64)*(.16+.84*light)*max(.0,.16+.63*N.y-.29*N.z)*bounce;
    lit+=vec3(.138,.116,.14)*fabric*crest*bounce*max(.1,N.y);
    lit+=vec3(.047,.034,.038)*fabric*smoothstep(.22,.68,altitude)*bounce;
    lit+=vec3(.48,.136,.044)*spill;
    lit+=vec3(.31,.088,.036)*edge*exp(-abs(altitude)*2.9);
    if(altitude<.15){
      base*=.49+.08*fine;
      base*=1.-.7*fabric*smoothstep(.65,1.09,abs(w.x));
    }
    ao=.54+.46*smoothstep(.04,1.,altitude);
    if(k>1.5&&k<2.5){
      base+=vec3(.37,.12,.067)*pow(1.-abs(dot(N,V)),2.1);
      base*=.86+.23*fine;
    }
 }else if(room==8.){
    float r=length(w.xz),a=atan(w.x,w.z);
    float lightBand=mod(h+1.45,4.65)-1.45;
    float aisle=cos(a*20.);
    float light=spot(vec2((r-9.73)*1.33,(lightBand-1.83)*1.15));
    lit+=vec3(1.55,.82,.28)*light*(.62-.39*aisle);
    lit+=vec3(.57,.22,.07)*exp(-abs(lightBand-.12)*2.2);
    lit+=vec3(.12,.48,.53)*(.55+.4*N.y)*(1.-smoothstep(5.3,9.8,r));
    lit+=vec3(.27,.09,.025)*spot(vec2(w.x,abs(w.z)-6.9));
    if(k>11.5){
      base=texture2D(imprint,panelUV).rgb*(.96+.09*fine);
      lit=mix(lit,vec3(1.,.88,.69),.74);
    }else if(k>10.5){
      // Book bindings on the distant galleries. Their widths and gilt bands vary by shelf.
      vec2 t=panelUV*vec2(23.,6.);
      float row=floor(t.y);
      t.x+=noise(vec2(row,12.))*18.;
      float seed=noise(floor(t)+floor(h/4.65)*25.);
      vec2 b=fract(t);
      float height=.62+.33*fract(seed*16.);
      float spine=(.48+.49*sin(b.x*3.14159))*smoothstep(.0,.07,b.y)*smoothstep(0.,.085,height-b.y);
      base=mix(vec3(.08,.155,.17),vec3(.49,.104,.048),seed);
      base=mix(base,vec3(.77,.49,.22),.82*step(.79,fract(seed*43.)));
      float band=abs(abs(b.y-.5*height)-height*.32);
      base=mix(base,vec3(.92,.62,.26),.76*(1.-smoothstep(.009,.035,band))*step(.32,seed));
      base=base*spine+vec3(.32,.17,.061)*step(.935,b.y);
      if(abs(N.y)>.6)base=vec3(.25,.14,.07);
    }
    if(k<1.5&&abs(N.y)>.8&&r>6.36){
      float ray=abs(fract(a*20.37)-.5);
      base*=.7+.31*step(.04,ray)+.04*sin(28.*r);
      base+=vec3(.51,.3,.08)*(1.-smoothstep(.012,.029,abs(r-6.84)));
    }
 }else if(room==7.){
    lit+=vec3(.82,.57,.28)*spot(vec2(abs(w.z)-1.86,h-2.17)*1.15);
    lit+=vec3(.53,.36,.2)*spot(vec2(w.z*.38,h-3.9));
    lit*=.86+.14*N.y;
 }else{
    lit+=vec3(.92,.063,.09)*spot(vec2(w.x*.45,w.z*.3));
    lit+=vec3(.28,.48,.65)*smoothstep(1.,5.6,h);
 }
 vec3 c=(base+wear*.77)*lit*ao;
 if(k<.5||((room==5.||room==6.)&&h<.003&&N.y>.8)){
   vec3 R=reflect(-V,N);
   float gate=spot(vec2(R.x*4.+w.x*.75,(R.z+1.)*2.));
   if(room!=5.)c+=vec3(.92,.58,.33)*gate*(.078+.23*sun);
   if(reflections>.5){
     vec2 uv=gl_FragCoord.xy/pixels;
     vec2 ripple=vec2(f-.5,noise(p*32.)-.5)*.0034;
     float radius=(3.+2.*fine)/pixels.y;
     vec3 reflection=vec3(0.);
     for(int i=-2;i<=2;i++){
       vec2 du=vec2(.18,1.)*float(i)*radius;
       reflection+=texture2D(mirrorFloor,clamp(uv+du+ripple,.001,.999)).rgb*.2;
     }
     c=mix(c,reflection,clamp(.20+.32*pow(1.-abs(V.y),3.)-.114*base.r-.043*f,.074,.39));
   }
   if(room!=5.)c+=vec3(.36,.26,.17)*pow(1.-abs(V.y),3.);
 }
 if(room==6.&&h<.001&&N.y>.88){
   vec2 d=w.xz+vec2(0.,1.);
   vec3 ghost=texture2D(mirrorFloor,clamp(gl_FragCoord.xy/pixels+.002*(f-.5),.0,1.)).rgb;
   c=vec3(.016,.018,.032)+ghost*vec3(.63,.53,.62)*max(reflections,0.);
   float a=atan(d.y,d.x),r=length(d);
   float ticks=smoothstep(.975,.99,cos(a*60.))*smoothstep(1.86,1.89,r)*(1.-smoothstep(2.206,2.232,r));
   float sweep=smoothstep(.9994,.99994,cos(a+time*.11))*smoothstep(.08,.2,r)*(1.-smoothstep(2.04,2.12,r));
   c+=vec3(.83,.32,.21)*(ticks+sweep+.18*exp(-5.*abs(r-1.6)));
 }
 if(k>3.5&&k<4.5){
   vec3 R=reflect(-V,N);
   c=base*(.41+.24*sin(R.y*10.)+.13*sin(R.x*12.)+.62*sun+.5*pow(1.-abs(dot(N,V)),2.));
   c+=vec3(1.,.83,.58)*pow(max(0.,dot(R,L)),37.);
 }
 if(k>4.5&&k<5.5)c=base;
 if(k>5.5&&k<6.5){
   vec3 R=reflect(-V,N);
   c=vec3(.84,.006,.014)*(.27+.73*sat(.52+N.y*.36-N.x*.24+N.z*.21));
   float window=pow(max(0.,dot(R,normalize(vec3(-.92,.26,.24)))),15.);
   c+=vec3(.92,.79,.64)*window*(.19+.54*step(.24,fract(R.z*8.3))*step(.11,fract(R.y*3.2)));
   c+=vec3(.33,.013,.018)*pow(1.-abs(dot(N,V)),1.5);
   c+=vec3(.9,.86,.77)*pow(max(0.,dot(R,normalize(vec3(-.77,.56,.42)))),24.);
   c+=vec3(1.,.36,.23)*pow(1.-abs(dot(N,V)),3.)*.49;
 }
 if(k>6.5&&k<7.5){
    // Project three ribbons of architecture at different distances behind the wet glass.
    vec3 dir=-V/max(.15,abs(V.x));
    vec2 pane=w.zy;
    float wet=fb(pane*vec2(52.,3.1));
    float rain=0.;
    for(int j=0;j<2;j++){
      vec2 r=pane*vec2(21.,10.)*(1.+float(j)*.77);
      float seed=noise(vec2(floor(r.x),70.));
      r.y+=time*(.15+seed*.53)+seed*16.;
      vec2 gd=fract(r)-vec2(.5,.18);
      gd.x+=.125*sin(pane.y*10.+seed*54.);
      rain+=smoothstep(.63,.93,seed)*(1.-smoothstep(.014,.072,length(gd*vec2(1.,.43))));
    }
    vec2 skew=vec2(wet-.5,rain)*.012;
    vec2 city=dir.zy;
    float inv=smoothstep(.0,1.,inversion);
    float a=3.14159*inv*sign(w.x);
    city=mat2(cos(a),sin(a),-sin(a),cos(a))*city;
    vec2 street=vec2(pane.x,1.9+(pane.y-1.9)*cos(a));
    vec3 night=mix(vec3(.14,.245,.34),vec3(.026,.048,.116),smoothstep(-.14,.52,city.y));
    float sun=length(city-vec2(.03,.41));
    night+=inv*(vec3(.92,.42,.17)*exp(-2.6*sun)+vec3(1.,.84,.49)*(1.-smoothstep(.267,.27,sun)));
    night+=inv*vec3(.52,.78,.88)*smoothstep(.984,1.,noise(floor(city*141.)));
    for(int j=0;j<3;j++){
      float layer=float(j),depth=105.-42.*layer;
      vec2 p=(street+vec2(time*5.,0.)+depth*(city+skew))/vec2(7.5+3.*layer,16.);
      float id=floor(p.x),hash=noise(vec2(id,layer*12.5+3.));
      float h=(.19+hash*2.73-.62*layer)*(1.-inv*.47);
      vec2 frame=fract(p*vec2(11.,9.));
      vec2 fog=abs(frame-.5);
      float lit=noise(floor(p*vec2(11.,9.))+27.*layer);
      vec2 sm=max(fwidth(p*vec2(11.,9.)),.027);
      vec2 led=1.-smoothstep(vec2(.245,.159)-sm*.28,vec2(.245,.159)+sm*.28,fog);
      vec3 window=mix(vec3(.43,.71,.96),vec3(1.,.72,.34),step(.46,hash));
      float inside=step(p.y,h)*smoothstep(.014,.028,fract(p.x));
      vec3 building=vec3(.019,.04,.074)+.074*(2.-layer)*vec3(.46,.68,.88);
      building+=window*smoothstep(.52,.81,lit)*(.1+.89*led.x*led.y);
      float beacon=length(vec2(fract(p.x)-.4,(p.y-h)*2.));
      night=mix(night,building,inside);
      night+=vec3(.95,.113,.045)*(.84*exp(-beacon*49.))*smoothstep(.58,.83,hash);
    }
    float truss=abs(fract((w.z+time*6.+dir.z*2.)*.105)-.5);
    night=mix(night,vec3(.012,.022,.04),1.-smoothstep(.009,.024,truss));
    // The canvas stays attached to the wet pane when the skyline turns.
    if(picture>.5&&w.x<0.&&abs(w.z+2.38)<.718){
      vec2 uv=vec2(.5-(w.z+2.38)/1.405,.5+(w.y-1.946)/1.618);
      vec3 painting=texture2D(imprint,clamp(uv+skew*.11,.0,1.)).rgb;
      float reveal=mix(smoothstep(.31,.83,abs(V.x)),1.,inv);
      float margin=min(uv.y,1.-uv.y);
      night=mix(night,painting*vec3(1.13,1.105,1.08)*smoothstep(-.006,.002,margin),reveal);
      rain*=1.-.81*reveal;
      wet=mix(wet,.5,.85*reveal);
    }
    // Ceiling reflection on the window glass.
    vec2 line=vec2(w.z+dir.z*2.,w.y+dir.y*2.);
    float bulb=exp(-18.*abs(line.y-3.59))*smoothstep(.04,.21,abs(fract(line.x*.405)-.5));
    c=night*.9+vec3(.029,.046,.06)+vec3(.48,.44,.35)*bulb;
    c+=.095*(wet-.5)+.28*rain+vec3(.28,.25,.21)*pow(1.-abs(dot(V,N)),4.);
 }
 if(k>7.5&&k<8.5){
   float beam=spot(vec2(0.,(h-3.4)*.56));
   float litSide=.40+.17*N.z-.14*N.x*sign(w.x)+.20*beam;
   float strata=fb(p*vec2(2.,42.));
   float edge=1.-.18*smoothstep(.493,.5,abs(fract(h/.876)-.5));
   c=(base+wear+(strata-.5)*.12)*edge*vec3(1.,.87,.77)*litSide;
   c*=.56+.44*smoothstep(.08,1.85,h);
   c+=vec3(.13,.073,.034)*pow(max(.0,1.-abs(dot(V,N))),2.);
 }
 if(k>8.5&&k<10.){
   float i=floor(32.*(k-9.)+.5);
   vec2 tile=vec2(mod(i,8.),floor(i/8.));
   float pen=texture2D(imprint,(tile+panelUV*.974+.013)/vec2(8.,3.)).r;
   float gilt=smoothstep(.68,.935,pen);
   float spine=.47+.58*pow(max(0.,sin(3.14159*panelUV.x)),.34);
   c=mix(c*(.54+.7*pen),vec3(.91,.72,.39)*lit,gilt*.92);
   c*=spine*(.64+.36*smoothstep(.0,.19,min(panelUV.y,1.-panelUV.y)));
   if(abs(N.y)>.8)c=vec3(.85,.75,.58)*lit;
 }
 float haze=1.-exp(-max(0.,dist-1.6)*(room==1.?.027:room==2.?.043:.018));
 if(room==8.){
    haze=1.-exp(-max(0.,dist-5.)*.024-abs(h)*.019);
    c=mix(c,mix(horizon,vec3(.15,.34,.39),smoothstep(5.,40.,abs(h))),haze);
 }else c=mix(c,horizon,haze);
 if(room==0.)c+=vec3(.97,.65,.26)*.086*sat((-w.x+2.)*.16)*sat(dist*.19);
 if(room==4.){
   float veil=0.;
   for(int j=0;j<9;j++){
     vec3 loc=mix(cameraPosition,w,(float(j)+g+.5)/9.);
     float along=sat((8.78-loc.z)/17.51);
     vec2 beam=abs(loc.xy-vec2(0.,6.52))-vec2(4.68,2.6)*along;
     veil+=(1.-smoothstep(-.05,.23,max(beam.x,beam.y)))*(.2+.8*(1.-along));
   }
   c+=vec3(.69,.78,.81)*veil*.0032*min(dist,14.);
 }
 if(room==9.){
   if(k>3.5&&k<4.5)c*=.135;
   float ray=0.;
   for(int j=0;j<8;j++){
      vec3 t=mix(cameraPosition,w,(float(j)+g+.5)/8.);
      float r=clamp((4.91-t.z)/9.93,0.,1.);
      vec2 outside=abs(t.xy-vec2(0.,4.9-r*2.21))-vec2(2.965,2.23)*r;
      ray+=(1.-smoothstep(.0,.22,max(outside.x,outside.y)))*(.89-.68*r);
   }
   c+=vec3(.70,.78,.88)*ray*.0021*min(10.,dist);
 }
 if(damage>0.){
   float level=smoothstep(.0,.77,damage);
   vec2 sheet=w.xz*vec2(.73,1.14)+w.y*vec2(.39,-.81);
   float bad=fb(sheet+faultSeed);
   float corrupt=smoothstep(.86-level*.56,1.02-level*.56,bad);
   vec2 addr=fract(panelUV*vec2(1.14+bad,.22)+sheet*.078+bad*.28);
   vec3 displaced=texture2D(imprint,addr).rgb;
   vec3 wrong=mix(c.brg*vec3(1.,.78,.6),displaced.grb,.46);
   c=mix(c,wrong*mix(vec3(.42,1.13,1.07),vec3(1.28,.29,.16),bad),corrupt*.9);
 }
 gl_FragColor=vec4(c+.021*g,1.);
}`;

// The Jekyll copy escapes the opening brace byte in binary files as 7B 00.
// Decode in place, yielding between chunks of the larger scan.
const siteBuild=true;
async function assetBytes(url,priority='auto'){
 const response=await fetch(siteBuild?url+'.bin':url,{priority});
 if(!response.ok)throw Error(url+' '+response.status);
 const data=await response.arrayBuffer();
 if(!siteBuild)return data;
 const bytes=new Uint8Array(data);
 let out=0;
 for(let from=0;from<bytes.length;){
   const end=Math.min(from+1048576,bytes.length);
   while(from<end){
     const b=bytes[from++];
     bytes[out++]=b;
     if(b===123&&bytes[from++]!==0)throw Error('Bad asset '+url)
   }
   if(bytes.length>4000000&&from<bytes.length)await new Promise(resolve=>setTimeout(resolve,0))
 }
 return data.slice(0,out)
}
async function assetImage(src,priority='auto'){
 const image=new Image();
 image.decoding='async';image.fetchPriority=priority;
 const url=siteBuild?URL.createObjectURL(new Blob([await assetBytes(src,priority)],{type:'image/webp'})):src;
 try{image.src=url;await image.decode();return image}
 finally{if(siteBuild)URL.revokeObjectURL(url)}
}
function pictureTexture(url,onload){
 const t=new T.Texture();
 assetImage(url).then(image=>{
   t.image=image;t.needsUpdate=true;
   if(onload)onload(t)
 }).catch(e=>console.error('Texture',e));
 return t
}

// The projected gaze is a rotating spherical cap. Skin and lashes stay in screen space.
const negative=pictureTexture("assets/eye.webp");
negative.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const retinal=common+`
uniform sampler2D negative;uniform float following;uniform float gazeTime,gazeDist;uniform vec2 gazeAngle;
const vec2 dims=vec2(1672.,941.);
const vec2 pupil=vec2(835.,478.);
vec3 stock(vec2 px){
 vec2 uv=px/dims;
 return texture2D(negative,vec2(uv.x,1.-uv.y)).rgb;
}
float blinkAt(float now,float cycle,float delay){
 float f=mod(now+delay,cycle);
 return smoothstep(.0,.105,f)*(1.-smoothstep(.132,.307,f));
}
void main(){
 if(dot(clipPlane,vec4(w,1.))<0.)discard;
 vec2 uv=(w.xy-vec2(0.,6.52))/vec2(9.41,5.25)+.5;
 // The optical centre of the photograph coincides with the centre of the panel.
 vec2 px=pupil+(uv-.5)*vec2(1668.,-924.);
 if(following<=0.){
   vec3 still=pow(stock(px),vec3(.83))*vec3(1.06,1.13,1.16);
   gl_FragColor=vec4(still*(1.-.32*dot(uv-.5,uv-.5))+vec3(.012,.019,.022),1.);
   return;
 }
 vec2 q=px-pupil;
 float blink=following*max(blinkAt(gazeTime,8.27,3.17),blinkAt(gazeTime,8.27,6.55));
 float xx=q.x/602.;
 float upper=-300.+306.*pow(abs(xx),2.28)+32.*xx+7.*sin(xx*7.);
 float lower=315.-251.*pow(abs(xx),1.63)-29.*xx+11.*sin(xx*6.);
 float aperture=smoothstep(-12.,18.,min(q.y-upper,lower-q.y))*(1.-smoothstep(.88,1.,abs(xx)));
 vec3 c=stock(px);
 if(aperture>.0){
    // The sampled pose and even the lid animation stop together.
    float range=gazeDist;
    vec2 angle=gazeAngle;
    vec2 cs=cos(angle),sn=sin(angle);
    vec3 B=vec3(q,sqrt(max(0.,658.*658.-dot(q,q))));
    B.xz=mat2(cs.x,sn.x,-sn.x,cs.x)*B.xz;
    B.yz=mat2(cs.y,sn.y,-sn.y,cs.y)*B.yz;
    vec2 st=B.xy;
    float radius=length(st/vec2(332.,304.));
    float oldR=length(q/vec2(332.,304.));
    float dilate=following*(.18+.024*sin(gazeTime*1.37)+.08*exp(-range*.17));
    st*=1.-dilate*(1.-smoothstep(.29,.90,radius));
    vec3 iris=stock(pupil+st);
    float outer=abs(q.x)*.36+296.-38.*sq(q.y/315.);
    vec3 white=mix(stock(vec2(835.-outer,478.+q.y*.74)),
                   stock(vec2(835.+outer,478.+q.y*.74)),smoothstep(-201.,201.,q.x));
    float veins=fb(vec2(q.x*.023,q.y*.083+sin(q.x*.04)));
    white=mix(white,vec3(.41,.396,.311)*(.99+.14*(veins-.48)),.46);
    white*=1.-.32*smoothstep(.5,1.,abs(q.y/300.));
    white*=.95+.1*fb(q*.042);
    white*=.74+.26*smoothstep(.0,.19,min(q.y-upper,lower-q.y)/304.);
    vec3 sclera=mix(white,c,smoothstep(1.067,1.26,oldR));
    float rim=smoothstep(.931,1.022,radius);
    vec3 globe=mix(iris,sclera,rim);
    c=mix(c,globe,aperture*following);
    float lid=upper+blink*(lower-upper)*.79;
    float bottom=lower-blink*(lower-upper)*.25;
    float rimD=min(q.y-lid,bottom-q.y);
    float fold=sat((q.y-upper)/max(lid-upper,1.));
    vec3 skin=stock(vec2(px.x,478.+upper-28.-59.*(1.-fold)));
    skin=mix(skin,vec3(.265,.174,.125),.34);
    skin*=.48+.47*sin(3.14*fold)+.14*fb(px*.29);
    skin*=.4+.6*smoothstep(.0,18.,abs(rimD));
    c*=1.-blink*.81*exp(-max(0.,rimD)*.021);
    c=mix(c,skin,aperture*blink*(1.-smoothstep(-4.,5.,rimD)));
 }
 float g=grain();
 float dust=texture2D(tex,(floor(px*.42)+floor(gazeTime*24.)*vec2(23.,47.))/512.).r-.5;
 c=pow(c,vec3(.83))*vec3(1.06,1.13,1.16);
 c*=1.+.012*sin(gazeTime*27.)+.008*sin(gazeTime*47.);
 c+=.026*dust+.014*g;
 c*=1.-.32*dot(uv-.5,uv-.5);
 gl_FragColor=vec4(c+vec3(.012,.019,.022),1.);
}`;
// Never evolve gaze from a portal preview, mirror or old camera pose.
const gaze={clock:{value:0},angle:{value:new T.Vector2()},distance:{value:16},
 follow:{value:0},mode:'hidden',last:-1,entered:0,firstSeen:null};
function resetGaze(){
 gaze.mode='hidden';gaze.last=-1;gaze.firstSeen=null;gaze.entered=0;
 gaze.angle.value.set(0,0);gaze.follow.value=0;gaze.distance.value=16;gaze.clock.value=0
}
// Never recenter an already moving iris on eye contact. The shader keeps the
// exact pose (including dilation and lid phase) from the last peripheral frame.
function holdGaze(mode){gaze.mode=mode;gaze.entered=0}
function observeScreen(cam,now){
 const dt=gaze.last<0?0:clamp(now-gaze.last,0,.05);gaze.last=now;
 const center=v(0,6.52,-8.73),from=cam.position;
 const range=from.z-center.z,p=center.clone().project(cam);
 const mx=Math.abs(p.x),my=Math.abs(p.y);
 if(range<=.02||p.z>=1||p.z<=0||mx>=.98||my>=.98)return holdGaze('hidden');
 if(gaze.firstSeen===null)gaze.firstSeen=now;
 const dir=cam.getWorldDirection(v());
 const reach=range/Math.max(-dir.z,.00001);
 const inFrame=dir.z<0&&Math.abs(from.x+reach*dir.x)<=4.73&&Math.abs(from.y+reach*dir.y-center.y)<=2.65;
 // A full screen hit is direct even at oblique angles or from the first row.
 const edge=Math.max(mx,my);
 if(inFrame||edge<(gaze.mode==='peripheral'?.46:.54))return holdGaze('direct');
 if(gaze.mode!=='peripheral'){gaze.mode='peripheral';gaze.entered=now;return}
 if(now-gaze.firstSeen<.65||now-gaze.entered<.19)return;
 const speed=1-Math.exp(-dt*10),dist=Math.max(3,range);
 const target=new T.Vector2(clamp(.232*Math.atan2(from.x,dist*.48),-.17,.17),
                             clamp(.116*Math.atan2(6.52-from.y,dist*.64),0,.105));
 gaze.angle.value.lerp(target,speed);
 gaze.distance.value+=(dist-gaze.distance.value)*speed;
 gaze.clock.value+=dt;gaze.follow.value+=(1-gaze.follow.value)*speed
}

// Film response and contact darkening. The far side of a door has its own depth,
// so only the main room is used for this screen-space pass.
const film=new T.WebGLRenderTarget(32,32,{samples:renderer.capabilities.isWebGL2?2:0});
film.depthTexture=new T.DepthTexture(32,32,T.UnsignedIntType);
const half=new T.WebGLRenderTarget(32,32,{depthBuffer:false});
const postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
const quadVertex='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Each run has its own correlated row and column faults, fixed once the
// ending begins. Never use the scene RNG here: it controls room geometry.
const faultSeed={value:new T.Vector2()};
const scanFault=new T.DataTexture(new Uint8Array(2048*2*4),2048,2);
scanFault.minFilter=scanFault.magFilter=T.NearestFilter;
const memories=[0,1].map(()=>new T.WebGLRenderTarget(768,432,{depthBuffer:false}));
let savedFrames=0;
function resetFaults(){
  savedFrames=0;
  faultSeed.value.set(Math.random()*500,Math.random()*500);
  const bytes=scanFault.image.data;
  for(let i=0;i<4096;){
    const span=1+Math.floor(Math.random()**3*(Math.random()<.17?218:42));
    const band=Array.from({length:4},()=>Math.random()*256);
    const stop=Math.min(4096,i+span);
    for(;i<stop;i++)bytes.set(band,i*4)
  }
  scanFault.needsUpdate=true
}
const gradeUniforms={damage,faultSeed,scanFault:{value:scanFault},faultNoise:{value:noise},
 oldFrame:{value:memories[0].texture},echoFrame:{value:memories[1].texture},frame:{value:film.texture},depth:{value:film.depthTexture},resolution,glowMap:{value:half.texture},roomId:{value:0},scaleY:{value:1}};
function screenQuad(src){
 const s=new T.Scene(),m=new T.ShaderMaterial({uniforms:gradeUniforms,vertexShader:quadVertex,fragmentShader:src,depthTest:false,depthWrite:false});
 s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));return s
}
const saveFrame=screenQuad(`
uniform sampler2D frame;varying vec2 uv0;
void main(){gl_FragColor=texture2D(frame,uv0);}`);
const lights=screenQuad(`
uniform sampler2D frame;uniform vec2 resolution;varying vec2 uv0;
void main(){
 vec3 c=vec3(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec3 f=texture2D(frame,uv0+vec2(float(i),float(j))*1.45/resolution).rgb;
  c+=f*smoothstep(.54,1.,dot(f,vec3(.3,.58,.12)));
 }
 gl_FragColor=vec4(c/9.,1.);
}`);
const grade=screenQuad(`
uniform sampler2D frame,depth,glowMap;uniform vec2 resolution;
uniform float roomId,scaleY,damage;
uniform sampler2D faultNoise,scanFault,oldFrame,echoFrame;
uniform vec2 faultSeed;
varying vec2 uv0;
float field(vec2 p){
  return texture2D(faultNoise,(p+faultSeed)/512.).r;
}
float fault(vec2 p){
  vec3 h=fract(vec3(p.xyx+faultSeed.x)*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33+faultSeed.y*.017);
  return fract((h.x+h.y)*h.z);
}
// One continuous fault front crosses the picture in patches. The pixel addresses
// behind it inherit their offsets from irregular runs of adjacent scanlines.
float wound,dragged,spike,leak;
vec4 lane,col;
float shorted(vec2 p){
 return field(vec2(p.x*4.7,p.y*11.3)+field(p*5.3)*1.47);
}
vec2 damagedUV(vec2 q){
  float d=smoothstep(.035,1.,damage);
  float t=field(q*vec2(4.1,3.3));
  float edge=field(q*vec2(13.,16.)+t*.9);
  float rough=field(q*vec2(41.,65.)+edge*3.);
  float zone=t*.58+edge*.27+rough*.15;
  wound=smoothstep(.25,.67,zone-.64+d*1.13);
  // Segment boundaries follow the regions of damage, not whole rows or columns.
  float torn=shorted(q);
  float depth0=texture2D(depth,q).r;
  float pivot=step(.52,field(q*vec2(3.,6.)+2.7))*.27;
  float slip=floor((torn+.37*edge)*4.)*.041;
  lane=texture2D(scanFault,vec2(fract(q.y+pivot+.07*step(.57,zone)),.25));
  col=texture2D(scanFault,vec2(fract(q.x+slip+.00021/(1.0001-depth0)),.75));
  float gate=smoothstep(.45,.94,d);
  float row=fault(vec2(floor(q.y*resolution.y),6.));
  float along=field(vec2(q.x*3.,q.y*81.));
  float scratch=field(vec2(q.x*145.,q.y*2.));
  float strength=wound*(.15+.95*zone);
  dragged=smoothstep(.59,.85,col.z*.54+scratch*.46+zone*.23)*gate*smoothstep(.4,.69,torn);
  spike=smoothstep(.71,.93,lane.z*.6+along*.4+.08*rough)*d;
  leak=step(.945,row)*step(.41,along)*strength;
  vec2 addr=q;
  float band=(lane.x-.5)*(.08+lane.y*lane.y);
  float broken=smoothstep(.24,.69,d)*strength;
  addr.x+=band*strength*d+(.19+.51*row)*spike+.24*leak;
  addr.y+=broken*(col.x-.5)*col.y*.69*smoothstep(.5,.8,torn);
  // A lost stride replicates a single source line. Fine tears stay local.
  addr.y=mix(addr.y,lane.y,spike*strength);
  addr.y=mix(addr.y,col.w,dragged*strength);
  addr.x+=broken*(edge-.5)*.071;
  addr.x+=smoothstep(.61,.95,d)*(.06+lane.w*.24)*(row-.5)*step(.5,zone);
  addr.x=mix(addr.x,lane.w,gate*strength*smoothstep(.56,.84,along*.5+lane.y*.5));
  addr.y+=smoothstep(.7,1.,d)*(rough-.5)*.011;
  return fract(addr);
}
float zAt(vec2 uv){float d=texture2D(depth,uv).r;return .006*252./(.006+(1.-d)*251.994);}
float side(vec2 at,float z,float range){
 float diff=z-zAt(at);
 return clamp(diff/range,-1.,1.)*(1.-smoothstep(range*1.5,range*6.,abs(diff)));
}
void main(){
 vec2 uv=damage>0.?damagedUV(uv0):uv0;
 vec3 src=texture2D(frame,uv).rgb;
 float z=zAt(uv);
 float shade=0.;
 float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
 vec2 dir=vec2(cos(n*3.14159),sin(n*3.14159));
 vec3 glow=vec3(0.);
 for(int i=0;i<10;i++){
   float r=(float(i)+.8)/10.;
   float range=.028+r*r*.396;
   vec2 off=dir*clamp(range*scaleY/max(z,.34),1.4,56.)/resolution;
   float occl=side(uv+off,z,range)+side(uv-off,z,range);
   shade+=max(occl-.035,0.);
   glow+=texture2D(glowMap,uv+dir*(1.+r*r*23.)/resolution).rgb;
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 vec3 c=src*clamp(1.-shade*.042*(1.-smoothstep(11.,31.,z)),.62,1.);
 float lum=dot(c,vec3(.25,.65,.1));
 c=mix(vec3(lum),c,roomId==4.?.81:.86);
 c+=glow*.009;
 c=c*(1.10-.08*c)-.026;
 c+=vec3(.006,.014,.021)*(1.-smoothstep(.0,.48,lum));
 c*=vec3(1.015,1.,.978);
 if(damage>0.){
   float d=smoothstep(.08,1.,damage);
   float late=smoothstep(.44,.97,d);

   float ink=field(vec2(uv0.x*7.,uv0.y*27.));
   float burst=field(vec2(uv0.x*32.,uv0.y*2.9)+8.);
   // Damaged stretches of the last few good frames come through the current one.
   float latent=smoothstep(.51,.76,ink*.48+lane.z*.42+burst*.23);
   vec2 oldUV=fract(uv+vec2(lane.x-.5,col.y-.5)*vec2(.39,.17));
   vec3 other=texture2D(oldFrame,oldUV).rgb;
   vec3 ghost=texture2D(echoFrame,fract(uv.yx*vec2(.67,1.03)+lane.xy*.28)).rgb;
   c=mix(c,mix(other,ghost,smoothstep(.32,.69,col.z)),latent*late*.81);
   float shift=(.001+.025*lane.z+.125*spike)*wound*d;
   c.r=mix(c.r,texture2D(frame,fract(uv+vec2(shift,0.))).r,d*(1.-latent*.62));
   c.b=mix(c.b,texture2D(frame,fract(uv-vec2(shift*.73,.007*dragged))).b,d*.88);
   float slice=late*smoothstep(.51,.79,burst*.5+lane.w*.19+col.x*.42);
   if(faultSeed.x<164.)c=mix(c,c.brg*vec3(1.31,.71,.81),slice);
   else if(faultSeed.x<338.)c=mix(c,c.gbr*vec3(.45,1.29,.86),slice);
   else c=mix(c,c.brg*vec3(.58,.64,1.34),slice);
   c=mix(c,vec3(.004,.005,.007),late*smoothstep(.63,.86,lane.z*.56+ink*.39+spike*.32));
   float charred=smoothstep(.48,.86,ink*.47+burst*.33+col.z*.45);
   float bit=fault(floor(gl_FragCoord.xy));
   c+=late*charred*(bit-.5)*(.08+.32*spike);
   c+=vec3(.61,.72,.48)*leak*(.24+.76*bit);
   c+=late*step(.992,bit)*charred*vec3(.49,.55,.7);
   c=mix(c,floor(c*13.)/13.,late*charred);
 }
 gl_FragColor=vec4(c+.014*(n-.5),1.);
}`);
function develop(r){
 while(savedFrames<2&&damage.value>=(savedFrames===0?.024:.27)){
   const target=memories[savedFrames++];
   target.setSize(768,Math.max(1,Math.round(768/camera.aspect)));
   renderer.setRenderTarget(target);renderer.render(saveFrame,postCamera)
 }
 gradeUniforms.roomId.value=r;
 gradeUniforms.scaleY.value=resolution.value.y*.5*camera.projectionMatrix.elements[5];
 renderer.setRenderTarget(half);renderer.render(lights,postCamera);
 renderer.setRenderTarget(null);renderer.render(grade,postCamera)
}

// The reel carries a 10 fps monochrome image and uninterrupted speech.
// Projector colour and echoes are baked into projector.mp4 by projector.cjs.
const reel=document.createElement('video');
reel.playsInline=true;reel.loop=true;reel.muted=true;reel.preload='auto';
const reelSource="assets/projector.mp4";
if(siteBuild){
 assetBytes(reelSource,'high').then(data=>{
   reel.src=URL.createObjectURL(new Blob([data],{type:'video/mp4'}));
   startReel()
 }).catch(e=>console.error('Reel',e))
}else reel.src=reelSource;
const reelTexture=new T.VideoTexture(reel);
reelTexture.minFilter=reelTexture.magFilter=T.LinearFilter;
let soundUnlocked=false,playing=false,volumeFrame=0;
// The projector runs independently of the listener. Only the cinema is audible.
function roomGain(){
 if(room!==9||!playing||ending.frozen)return 0;
 return .12+.082*clamp((5.3-camera.position.z)/9.8,0,1)
}
function startReel(){
 // R can pause and restart before the previous play promise settles.
 // Use the element's current state, not a pending flag from the old request.
 if(playing&&reel.src&&reel.paused)reel.play().catch(()=>{})
}
// Only gain changes with distance. Opening an audio device and a DSP graph
// in the first movement event can block the browser for over 100 ms.
function unlockReel(){
 if(soundUnlocked&&!reel.paused)return;
 soundUnlocked=true;
 if(playing){setSpeaker(roomGain()*(1-damage.value));startReel()}
}
let targetVolume=0,lastVolumeTime=0;
function fadeSpeaker(now){
 volumeFrame=0;
 const delta=targetVolume-reel.volume;
 const step=1-Math.exp(-Math.max(1,now-lastVolumeTime)/160);
 lastVolumeTime=now;
 const old=reel.volume;
 reel.volume=Math.abs(delta)<.003?targetVolume:old+delta*step;
 if(reel.volume!==old&&reel.volume!==targetVolume)volumeFrame=requestAnimationFrame(fadeSpeaker)
}
function setSpeaker(gain){
 // The file contains the original filter chain rendered at 0.17 gain.
 const next=soundUnlocked?clamp(gain/.17,0,1):0;
 if(!next){
   if(volumeFrame)cancelAnimationFrame(volumeFrame);
   targetVolume=volumeFrame=0;
   if(!reel.muted)reel.muted=true;
   return
 }
 if(reel.muted){
   reel.volume=0;reel.muted=false;
   if(reel.volume!==0)return // devices with hardware-only volume
 }
 if(Math.abs(next-targetVolume)<.002)return;
 targetVolume=next;
 if(!volumeFrame){
   lastVolumeTime=performance.now();
   volumeFrame=requestAnimationFrame(fadeSpeaker)
 }
}
function projectReel(on,fault){
 const wanted=on&&!document.hidden;
 if(wanted!==playing){
   playing=wanted;
   if(playing)startReel();else reel.pause()
 }
 setSpeaker(wanted?roomGain()*(1-fault):0)
}
function rewindReel(){
 projectReel(false,0);
 if(reel.readyState>0)reel.currentTime=0
}
for(const ev of ['keydown','pointerdown'])window.addEventListener(ev,unlockReel,{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)projectReel(false,0)});
function filmPlaying(){return !reel.paused&&reel.readyState>=2}

// Shared index/vertex buffers. An unbroken run of visible blocks takes only
// one draw call, even when it crosses several spatial cells.
function blockMesh(geo,material,blocks,order=0){
  // Three r160's multi-draw path expects byte offsets. These batches have
  // identity transforms. Neither positions nor UVs need duplicating.
  const multi=order===1&&renderer.extensions.has('WEBGL_multi_draw');
  const root=multi?new T.BatchedMesh(blocks.length,1,0,material):new T.Group(),pool=[];
  if(multi){
    root.geometry=geo;root.frustumCulled=false;root.renderOrder=order;
    root.onBeforeRender=()=>{};
  }
  function range(i,start,end){
    if(multi){
      root._multiDrawStarts[i]=start*geo.index.array.BYTES_PER_ELEMENT;
      root._multiDrawCounts[i]=end-start;
      return
    }
    if(i===pool.length){
      const part=new T.BufferGeometry();
      part.setIndex(geo.index);
      for(const name in geo.attributes)part.setAttribute(name,geo.attributes[name]);
      part.boundingSphere=geo.boundingSphere;
      const mesh=basic(part,material);
      mesh.frustumCulled=false;mesh.renderOrder=order;
      mesh.matrixAutoUpdate=false;
      pool.push(mesh);root.add(mesh)
    }
    pool[i].visible=true;
    pool[i].geometry.setDrawRange(start,end-start)
  }
  root.select=function(view){
    let start=-1,end=0,used=0;
    for(const b of blocks){
      if(view&&!view.intersectsBox(b.box))continue;
      if(start>=0&&b.start-end>1536){
        range(used++,start,end);start=-1
      }
      if(start<0)start=b.start;
      end=b.end
    }
    if(start>=0)range(used++,start,end);
    if(multi){root._multiDrawCount=used;root.visible=used>0}
    else for(let i=used;i<pool.length;i++)pool[i].visible=false
  };
  root.select(null);
  return root
}
// Global Digital Heritage / Objaverse • 8ed34da0eaf6434c913b3dd417652efd.
// Keep the quantized data in GPU buffers. Only the vertex shader needs metres.
const memoryMaps=Array.from({length:25},()=>new T.Texture());
const scan={full:new T.Group(),portal:new T.Group(),ready:false,preview:null,loading:null};
const scanClip={value:new T.Vector4(0,0,0,1)};
function buildScan(scene,u){
  scanClip.value=u.clipPlane.value;
  scene.add(scan.full,scan.portal)
}
function scanMaterial(tex){
  const sampled=!!tex;
  return shader({atlas:{value:tex},clipPlane:scanClip},`
    varying vec2 uv0;varying vec3 pt,albedo;
    uniform sampler2D atlas;uniform vec4 clipPlane;
    void main(){
      if(dot(clipPlane,vec4(pt,1.))<0.)discard;
      gl_FragColor=vec4(${sampled?'texture2D(atlas,uv0).rgb':'albedo'},1.);
    }`,`
    varying vec2 uv0;varying vec3 pt,albedo;
    ${sampled?'':'attribute vec3 tint;'}
    void main(){
      ${sampled?'uv0=uv;':'albedo=tint;'}
      pt=(position/1250.-vec3(24.,27.665,23.45))*1.65;
      gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    }`)
}
function scanPart(pos,indices,uv,material,blocks){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  if(uv instanceof Uint16Array)g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  else g.setAttribute('tint',new T.BufferAttribute(uv,3,true));
  g.setIndex(new T.BufferAttribute(indices,1));
  // Bounds must be in world units, not the uint16 coordinate system.
  g.boundingSphere=new T.Sphere(v(2.6,4.35,1),17);
  if(blocks)return blockMesh(g,material,blocks,1);
  const mesh=basic(g,material);mesh.renderOrder=1;
  return mesh
}
function idle(){
  return new Promise(resolve=>window.requestIdleCallback?requestIdleCallback(resolve,{timeout:80}):setTimeout(resolve,10))
}
async function binary(name,packed){
  if(online)return assetBytes('assets/'+name)
  const size=packed.reduce((n,s)=>n+s.length/4*3-(s.endsWith('==')?2:s.endsWith('=')?1:0),0);
  const bytes=new Uint8Array(size);
  let start=0;
  for(const s of packed){
    if(bytes.setFromBase64)start+=bytes.subarray(start).setFromBase64(s).written;
    else{
      const raw=atob(s);
      for(let i=0;i<raw.length;i++)bytes[start++]=raw.charCodeAt(i)
    }
    if(start<size)await idle()
  }
  return bytes.buffer
}
async function previewScan(){
  if(scan.preview)return scan.preview;
  return scan.preview=(async()=>{
    const data=await binary('doorway.mesh',null);
    const [n,k]=new Uint32Array(data,0,2);
    const pos=new Uint16Array(data,8,3*n),tint=new Uint8Array(data,8+6*n,3*n);
    const idx=new Uint16Array(data,(8+9*n+3)&~3,k);
    scan.portal.add(scanPart(pos,idx,tint,scanMaterial(null)))
  })().catch(e=>{scan.preview=null;console.warn('Doorway scan',e)})
}
async function loadScan(){
  if(scan.loading)return scan.loading;
  scan.loading=(async()=>{
    const urls=["assets/scan-00.webp", "assets/scan-01.webp", "assets/scan-02.webp", "assets/scan-03.webp", "assets/scan-04.webp", "assets/scan-05.webp", "assets/scan-06.webp", "assets/scan-07.webp", "assets/scan-08.webp", "assets/scan-09.webp", "assets/scan-10.webp", "assets/scan-11.webp", "assets/scan-12.webp", "assets/scan-13.webp", "assets/scan-14.webp", "assets/scan-15.webp", "assets/scan-16.webp", "assets/scan-17.webp", "assets/scan-18.webp", "assets/scan-19.webp", "assets/scan-20.webp", "assets/scan-21.webp", "assets/scan-22.webp", "assets/scan-23.webp", "assets/scan-24.webp"];
    const warm=new T.WebGLRenderTarget(2,2),stage=new T.Scene(),cam=camera.clone();
    // One small upload at a time instead of compiling, decoding and uploading
    // the whole tomb on the first frame that sees the entrance.
    try{
      const packed=await binary('vault.mesh.gz',null);
      // Some static servers already decode files with a gzip suffix.
      const buffer=new Uint8Array(packed)[0]===31?
        await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():packed;
      const view=new DataView(buffer);
      let offset=0;
      function u32(){offset+=4;return view.getUint32(offset-4,true)}
      // Columns are delta coded, little byte plane first. Decode directly
      // into GPU attributes between frames without a second geometry copy.
      function column(n,width){
        const length=n*width,bytes=new Uint8Array(buffer,offset,2*length);
        offset+=bytes.length;
        const data=new Uint16Array(length);
        let k=0,sum=0;
        for(let axis=0;axis<width;axis++){
          for(let j=axis;j<length;j+=width,k++){
            sum=(sum+bytes[k]+(bytes[k+length]<<8))&65535;
            data[j]=sum
          }
        }
        return data
      }
      const count=u32(),parts=memoryMaps.map(()=>[]);
      const point=(a,j)=>v((a[j]/1250-24)*1.65,(a[j+1]/1250-27.665)*1.65,(a[j+2]/1250-23.45)*1.65);
      let stamp=performance.now();
      for(let i=0;i<count;i++){
        const n=u32(),k=u32(),t=u32(),stride=u32()*3,blocks=[];
        for(let start=0;start<k;start+=stride){
          const bounds=new Uint16Array(buffer,offset,6);offset+=12;
          const box=new T.Box3(point(bounds,0),point(bounds,3)).expandByScalar(.002);
          blocks.push({box,start,end:Math.min(start+stride,k)})
        }
        parts[t].push([column(n,3),column(n,2),column(k,1),blocks]);
        if(k%2)offset+=2;
        if(performance.now()-stamp>3){await idle();stamp=performance.now()}
      }
      if(offset!==buffer.byteLength)throw Error('Invalid scan data');
      let cursor=0;
      const tiles=[];
      async function nextAtlas(){
        while(cursor<urls.length){
          const i=cursor++,map=memoryMaps[i];
          const img=await assetImage(urls[i]);
          await idle();
          map.image=img;map.flipY=false;
          map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
          map.needsUpdate=true;
          const mat=scanMaterial(map);
          const group=new T.Group();
          for(const [p,uv,idx,blocks] of parts[i])group.add(scanPart(p,idx,uv,mat,blocks));
          stage.add(group);
          const rt=renderer.getRenderTarget();
          renderer.setRenderTarget(warm);renderer.render(stage,cam);renderer.setRenderTarget(rt);
          stage.remove(group);tiles[i]=group
        }
      }
      await Promise.all([nextAtlas(),nextAtlas(),nextAtlas()]);
      scan.full.add(...tiles);scan.ready=true
    }finally{warm.dispose()}
  })().catch(e=>{
    console.warn('Full scan',e);
    setTimeout(()=>{scan.loading=null},12000)
  });
  return scan.loading
}
function selectScan(level,coverage,view){
  if(!scan.ready){previewScan();loadScan()}
  scan.full.visible=scan.ready&&(!level||coverage>.075||!scan.portal.children.length);
  scan.portal.visible=!scan.full.visible;
  if(scan.full.visible)for(const tile of scan.full.children)for(const part of tile.children)part.select(view)
}
function cryptSlope(X){
 const xx=X/1.65;
 const floor=[[-3.5,5.16],[-2.8,4.96],[-.68,4.94],[.12,4.79],[.61,4.48],[1.22,4.24],[1.97,3.67],[2.27,3.665],[3.,3.665]];
 for(let j=1;j<floor.length;j++){
   const [a,b]=floor[j-1],[c,d]=floor[j];
   if(xx<=c)return (b+(d-b)*clamp((xx-a)/(c-a),0,1)-3.665)*1.65
 }
 return 0
}

const plainVertex='varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
function shader(uniforms,fragmentShader,vertexShader=plainVertex){
 return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide})
}
function basic(geo,mat,x=0,y=0,z=0){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);return m
}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,48,28);
// Indexed, interleaved geometry. A working buffer can be reused after the
// finished mesh has taken its compact copy, even for nested prop batches.
const scratch=[];
function batch(split=false){
 const cells=split?new Map():null;
 let [data,ids]=scratch.pop()||[new Float32Array(12*256),new Uint32Array(768)];
 let length=0,count=0;
 const mat=new T.Matrix4(),nm=new T.Matrix3(),euler=new T.Euler();
 const pt=v(),nn=v(),scale=v(),colorSlot=v();
 function reserve(n,k){
   if((length+n)*12>data.length){
     const next=new Float32Array(Math.max((length+n)*12,data.length*2));
     next.set(data);data=next
   }
   if(count+k>ids.length){
     const next=new Uint32Array(Math.max(count+k,ids.length*2));
     next.set(ids);ids=next
   }
 }
 function write(p,n,c,kind,u,w){
   const j=length++*12;
   data[j]=p.x;data[j+1]=p.y;data[j+2]=p.z;
   data[j+3]=n.x;data[j+4]=n.y;data[j+5]=n.z;
   data[j+6]=c.x;data[j+7]=c.y;data[j+8]=c.z;
   data[j+9]=kind;data[j+10]=u;data[j+11]=w
 }
 // Static architecture is split by prop centre, with conservative bounds
 // measured from every actual vertex, including protruding cornices.
 function spatial(geo){
   const index=geo.index.array,packed=new index.constructor(index.length);
   let cursor=0;
   const blocks=[];
   for(const [,ranges] of [...cells.entries()].sort((a,b)=>a[0]-b[0])){
     const start=cursor,box=new T.Box3();
     for(let i=0;i<ranges.length;i+=4){
       const [from,to,first,last]=[ranges[i],ranges[i+1],ranges[i+2],ranges[i+3]];
       packed.set(index.subarray(from,to),cursor);cursor+=to-from;
       for(let j=first*12;j<last*12;j+=12)box.expandByPoint(pt.fromArray(data,j))
     }
     blocks.push({box:box.expandByScalar(.01),start,end:cursor})
   }
   if(cursor!==index.length)throw Error('Missing static geometry');
   geo.setIndex(new T.BufferAttribute(packed,1));
   geo.computeBoundingSphere();
   cells.clear();
   return blocks
 }
 function record(x,y,z,start,first){
   if(!cells)return;
   const key=Math.floor((z+1.6)/3.2)*65536+Math.floor((x+1.6)/3.2)*256+Math.floor(y/4);
   let bucket=cells.get(key);
   if(!bucket){bucket=[];cells.set(key,bucket)}
   bucket.push(start,count,first,length)
 }
 function add(geo,x,y,z,sx,sy,sz,color='ffffff',kind=1,rx=0,ry=0,rz=0){
   mat.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ')).scale(scale.set(sx,sy,sz)).setPosition(x,y,z);
   nm.getNormalMatrix(mat);
   const c=typeof color==='string'?rgb(color):color;
   const a=geo.attributes,n=a.position.count,idx=geo.index?.array;
   const start=count,first=length;
   reserve(n,idx?idx.length:n);
   if(idx)for(let j=0;j<idx.length;j++)ids[count++]=length+idx[j];
   else for(let j=0;j<n;j++)ids[count++]=length+j;
   for(let i=0;i<n;i++){
     pt.fromBufferAttribute(a.position,i).applyMatrix4(mat);
     nn.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();
     write(pt,nn,a.tint?colorSlot.fromBufferAttribute(a.tint,i):c,kind,a.uv?.getX(i)??0,a.uv?.getY(i)??0)
   }
   if(cells)record(x,y,z,start,first)
 }
 function tri(p,q,r,color,kind=1){
   const start=count,first=length;
   reserve(3,3);
   nn.subVectors(q,p).cross(pt.subVectors(r,p)).normalize();
   for(const t of [p,q,r]){ids[count++]=length;write(t,nn,color,kind,0,0)}
   if(cells)record(p.x,p.y,p.z,start,first)
 }
 function finish(material){
   const geo=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(data.slice(0,length*12),12);
   for(const [key,n,offset] of [['position',3,0],['normal',3,3],['tint',3,6],['kind',1,9],['uv',2,10]])
     geo.setAttribute(key,new T.InterleavedBufferAttribute(buffer,n,offset));
   geo.setIndex(new T.BufferAttribute(length<65535?new Uint16Array(ids.subarray(0,count)):ids.slice(0,count),1));
   const result=cells?blockMesh(geo,material,spatial(geo)):basic(geo,material);
   if(scratch.length<3)scratch.push([data,ids]);
   data=ids=null;
   return result
 }
 return {add,tri,finish}
}
const sides=[[0,-1],[1,0],[0,1],[-1,0]];
const configs=[
// sky, mist, sunlight, skylight
 ['587589','ede0ba','ffcb90','999894'],['213b6e','f6c599','ffdaa2','846987'],
 ['052f3e','238593','000000','355e7a'],['2a1525','562824','000000','795444'],
 ['130c22','241722','000000','492e3e'],['14162e','203349','000000','425375'],
 ['080b24','78182b','835688','40405f'],['000000','000000','946754','79645a'],
 ['060c1a','10212b','502711','384153'],['040306','100e14','000000','302734']
];
const routes=[
 // x, elevation, z, normal, normal destination, backward destination (room.door)
 [[0,0,-5,0,'10','60'],[7,0,.85,1,'20','51'],[0,0,5,2,'90','61']],
 [[0,0,9,2,'20','62'],[-9,2.4,-2,3,'30','50'],[8,-1.6,4,1,'41','31'],[3,4.4,-10,0,'50','21']],
 [[0,0,8,2,'51','60'],[-9,0,-4.7,3,'11','40'],[5,0,-8,0,'02','32']],
 [[-4,0,8,2,'40','51'],[8,0,4,1,'21','62'],[4,0,-8,0,'52','10']],
 [[0,2.1,9,2,'12','51'],[-6,0,-4,3,'01','60'],[6,0,-4,1,'30','13'],[0,0,-9,0,'70','61']],
 [[0,0,11,2,'42','32'],[0,0,-11,0,'50','20'],[2.25,0,4,1,'00','43']],
 [[0,0,5,2,'00','22'],[0,0,-5,0,'43','12'],[-7,0,-.85,3,'13','30']],
 [[4.4,0,0,1,'30','00']],
 [[0,0,10.5,2,'10','61'],[0,0,-10.5,0,'50','42'],[10.5,0,0,1,'20','31']],
 [[0,.64,5.3,2,'02','31']]
];
const doors=routes.map((a,i)=>a.map(([x,y,z,dir,base,back],j)=>{
 const [dx,dz]=sides[dir];
 return {id:''+i+j,room:i,x,y,z,dir,dx,dz,angle:-dir*PI*.5,base,back,to:base}
}));
const door=id=>doors[+id[0]][+id[1]];
const pv='varying vec4 clip;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);clip=gl_Position;}';
const pf=`uniform sampler2D nextView;uniform float onView;uniform vec3 haze;varying vec4 clip;void main(){vec2 uv=clip.xy/clip.w*.5+.5;gl_FragColor=vec4(onView>.5?texture2D(nextView,uv).rgb:haze*(.57+uv.y*.55),1.);}`;
const cyl=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,20,12);
const finePipe=new T.CylinderGeometry(1,1,1,12),stud=new T.SphereGeometry(1,10,7);
function build(id){
 const scene=new T.Scene(),u={tex:{value:noise},time:clock,room:{value:id},L:{value:v(-1,.63,-.42).normalize()},shadowMap:{value:null},lightMatrix:{value:new T.Matrix4()},day:{value:0},clipPlane:{value:new T.Vector4(0,0,0,1)}};
 ['skyTop','horizon','stone','shade'].forEach((name,i)=>u[name]={value:rgb(configs[id][i])});
 u.picture={value:0};u.chairX={value:-1.55};u.faultSeed=faultSeed;u.damage=damage;u.inversion={value:0};u.imprint={value:noise};u.mirrorFloor={value:null};u.reflections={value:0};u.pixels=resolution;
 const mat=shader(u,surf,mainVertex);
 let a=batch(true);
 const effects={};
 const moveables=[],walls=[],nav=[],plumes=[],sync=[],changes=[],items=[];
 const put=(...args)=>a.add(...args),box=(...args)=>put(cube,...args);
 const dot=(x,y,z,r,c,k=2)=>put(r<.08?stud:sphere,x,y,z,r,r,r,c,k);
 const pipe=(x,y,z,r,l,c,k=4,rx=0,rz=0)=>put(r<.048?finePipe:cyl,x,y,z,r,l,r,c,k,rx,0,rz);
 const ring=(x,y,z,r,t,c,k=4,ry=0,rx=0)=>put(new T.TorusGeometry(r,t,t<.033?6:8,r<.23?28:r<.65?40:60),x,y,z,1,1,1,c,k,rx,ry);
 const path=(x,z,sx,sz,y=0)=>nav.push({x,z,sx:sx/2,sz:sz/2,y});
 const block=(x,z,sx,sz)=>walls.push([x,z,sx*.5+.17,sz*.5+.17]);
 function slab(x,y,z,sx,sz,c='efe0d6',k=2){path(x,z,sx,sz,y);box(x,y-.19,z,sx,.38,sz,c,k)}
 function group(fn,update){
   const save=a;a=batch();fn();const m=a.finish(mat);a=save;
   scene.add(m);moveables.push(m);if(update)sync.push(t=>update(m,t));return m
 }
 function glow(x,y,z,r,color,opacity=.5){
   const m=basic(new T.PlaneGeometry(r,r),shader({color:{value:rgb(color)},amount:{value:opacity},clipPlane:u.clipPlane},
   `uniform vec3 color;uniform float amount;uniform vec4 clipPlane;varying vec2 pt;varying vec3 point;
   void main(){if(dot(clipPlane,vec4(point,1.))<0.) discard;float q=max(0.,1.-length(pt)*2.);gl_FragColor=vec4(color,pow(q,3.)*amount);}`,
   `varying vec2 pt;varying vec3 point;void main(){pt=uv-.5;point=modelMatrix[3].xyz;vec4 p=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}`),x,y,z);
   m.material.transparent=true;m.material.blending=T.AdditiveBlending;m.material.depthWrite=false;scene.add(m);return m
 }
 function local(x,y,z,dir){
    let [dx,dz]=sides[dir],ang=-dir*PI/2;
    return (l,h,d,sx,sy,sz,c,k=2)=>box(x-l*dz+d*dx,y+h,z+l*dx+d*dz,sx,sy,sz,c,k,0,ang)
 }
 function wall(x,y,z,side,length,h,c,style=0){
   const [dx,dz]=sides[side],b=local(x,y,z,side);
   const slots=doors[id].filter(d=>d.dir===side&&Math.abs((d.x-x)*dx+(d.z-z)*dz)<.01).map(d=>({l:(d.z-z)*dx-(d.x-x)*dz,y:d.y-y})).sort((a,b)=>a.l-b.l);
   function panel(from,to){
     let l=(from+to)/2,width=to-from;
     if(width<.005)return;
     b(l,h*.5,.14,width,h,.28,c,id===2?3:2);
     if(style===1){
       b(l,.705,-.033,width,1.41,.064,'28706a',1);
       for(let i=0;i<Math.floor(width/.74);i++){
          let w=width/Math.floor(width/.74),u=from+w*(i+.5);
          b(u,.7,-.074,w-.11,1.04,.04,'1b5249',1);
          b(u,.7,-.097,w-.17,.97,.015,'296457',1)
       }
       for(let [e,t,d,tint] of [[.095,.19,.14,'302320'],[1.42,.11,.16,'332425'],[1.49,.028,.14,'e8bd6a'],[h-.24,.26,.17,'23514a'],[h-.09,.07,.28,'422e23']])b(l,e,-d/2,width,t,d,tint,1)
     }
   }
   let prev=-length/2;
   for(const slot of slots){
     panel(prev,slot.l-W);prev=slot.l+W;
     let y0=slot.y+DH;
     b(slot.l,(h+y0)/2,.14,W*2,h-y0,.28,c,id===2?3:2);
     if(slot.y>0)b(slot.l,slot.y/2,.14,W*2,slot.y,.28,c)
     if(style===1)for(const [a,t,d,co] of [[h-.24,.26,.17,'23514a'],[h-.09,.07,.28,'422e23']])b(slot.l,a,-d/2,W*2,t,d,co,1)
   }
   panel(prev,length/2)
 }
 function gate(d){
    const b=local(d.x,d.y,d.z,d.dir),h=DH;
    let c=['45261f','e9b0a5','225461','4b2720','381623','455164','30172c','33261e','442216','1d151b'][id];
    const trim=id===9?'563320':id===2?'9ffaff':id===6?'ff2b39':'efbf70';
    for(let side of [-1,1]){
      b(side*(W+.115),h/2,-.085,.23,h,.22,c,1);
      b(side*(W+.168),h/2,-.21,.041,h,.069,trim,4);
      b(side*(W+.018),h*.5,-.199,.026,h,.03,trim,5);
      b(side*(W+.12),.16,-.14,.3,.32,.26,c)
    }
    b(0,h+.13,-.094,W*2+.51,.26,.24,c,1);
    b(0,h+.022,-.203,W*2+.09,.038,.04,trim,5);
    b(0,h+.25,-.102,W*2+.62,.059,.29,trim,4);
    b(0,.009,-.11,W*2,.018,.215,trim,4);
    const m=basic(new T.PlaneGeometry(W*2+.006,h+.006),shader({nextView:{value:null},onView:{value:0},haze:{value:rgb(configs[+d.base[0]][1])}},pf,pv),d.x-d.dx*.002,d.y+h*.5,d.z-d.dz*.002);
    m.rotation.y=d.angle;scene.add(m);d.mesh=m;
 }
 function shadowFloor(x,y,z,w,d){
   const m=basic(new T.PlaneGeometry(w,d),shader({clipPlane:u.clipPlane},`varying vec2 pt;varying vec3 world;uniform vec4 clipPlane;void main(){if(dot(clipPlane,vec4(world,1.))<0.)discard;gl_FragColor=vec4(.01,.0,.01,.59*pow(max(0.,1.-length(pt)*2.),1.45));}`,
    `varying vec2 pt;varying vec3 world;void main(){pt=uv-.5;vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`),x,y+.013,z);
   m.rotation.x=-PI/2;m.material.transparent=true;m.material.depthWrite=false;scene.add(m)
 }
 function balloon(x,y,z,scale=1,base=0){
   const phase=rand()*6;
   group(()=>{
     put(ball,0,0,0,.26*scale,.325*scale,.26*scale,'ff1111',6);
     put(new T.ConeGeometry(.033,.067,10),0,-.344*scale,0,scale,scale,scale,'ff1422',6);
     let len=y-base-.37*scale;
     if(len>0)pipe(0,-.36*scale-len/2,0,.005,len,'fcd5a0',2);
   },(m,t)=>{m.position.set(x+.048*Math.cos(t*.62+phase),y+.06*Math.sin(t*.9+phase),z);m.rotation.z=.056*Math.sin(t*.73+phase)})
 }
 function chair(x,y,z,a=0,c='b71617',size=1){
   const add=(X,Y,Z,w,h,d,col,k=1)=>box(x+(X*Math.cos(a)+Z*Math.sin(a))*size,y+Y*size,z+(Z*Math.cos(a)-X*Math.sin(a))*size,w*size,h*size,d*size,col,k,0,a);
   for(let l of [-1,1])for(let j of [-1,1])add(.235*l,j<0?.5:.204,.21*j,.047,j<0?1.:.416,.05,c);
   add(0,.46,0,.57,.093,.54,c);add(0,.927,-.22,.54,.185,.054,c);
   for(let l=-2;l<=2;l++)add(.1*l,.688,-.22,.021,.36,.025,c)
 }
 function clockFace(x,y,z,r,off=0){
   pipe(x,y,z,r,.12,'2b2020',1,PI/2);pipe(x,y,z+.07,r*.9,.03,'fff1bd',5,PI/2);ring(x,y,z+.09,r*.945,.036,'e6b263');
   if(r>.5){
     const el=document.createElement('canvas');el.width=el.height=1024;
     const ctx=el.getContext('2d');
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 68px Times New Roman';
     ctx.fillStyle='#302216';
     const marks='XII I II III IV V VI VII VIII IX X XI'.split(' ');
     for(let i=0;i<12;i++)ctx.fillText(marks[i],512+310*Math.sin(i*PI/6),514-310*Math.cos(i*PI/6));
     const face=basic(new T.PlaneGeometry(1.79*r,1.79*r),new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,depthWrite:false}),x,y,z+.096);
     scene.add(face)
   }
   for(let i=0;i<60;i++){let t=tau*i/60;
     box(x+.807*r*Math.sin(t),y+.807*r*Math.cos(t),z+.093,i%5?.009:.03,(i%5?.053:.106)*r,.01,'312422',1,0,0,-t)}
   for(let i of [0,1,2])group(()=>box(0,r*.29,0,i===2?.012:.048,r*(i===0?.72:1.),.015,i===2?'ac2422':'261418',1),(m,t)=>{
     m.position.set(x,y,z+.119+.008*i);m.rotation.z=[2.06,-.68,Math.floor(t)*.105][i]+off+(effects.rewind||0)*[1,3,7][i]
   });
   dot(x,y,z+.15,.04,'af4821')
 }
 let sea=null;

 let bannerShader;
 if(id===0||id===4||id===6){
   bannerShader=shader(u,common+`
     varying vec2 cloth;
     void main(){
      if(dot(clipPlane,vec4(w,1.))<.0)discard;
      vec2 q=(cloth-vec2(.5,.644))*vec2(2.34,6.37);
      float aa=max(fwidth(q.x),.003);
      float r=length(q),a=atan(q.y,q.x);
      float ray=step(.425,r)*step(r,.884)*step(.23,cos(32.*a));
      float emblem=max(ray,1.-smoothstep(.015,.015+aa,abs(r-.36)));
      float line=abs(q.x);
      float stripe=1.-smoothstep(.018,.018+aa,abs(line-1.075));
      if(q.y<-.53&&q.y> -3.67){
       float rail=min(abs(line-.085),abs(line-.238));
       if(rail<.028)emblem=1.;
      }
      emblem=max(emblem,.65*stripe);
      vec3 base=mix(vec3(.49,.024,.048),vec3(.95,.812,.51),emblem);
      float t=cloth.x*6.283185;
      float shadow=.76+.135*sin(6.*t)+.079*cos(11.*t+.9)+.037*sin(19.*t+cloth.y*4.);
      shadow*=.58+.49*smoothstep(.16,.62,cloth.y)-.22*smoothstep(.91,1.,cloth.y);
      float nap=.06*(noise(w.xy*154.)-.5)+.057*(fb(w.xy*4.)-.5);
      vec3 c=base*(shadow+nap)*vec3(1.,.94,.91);
      if(room==4.)c*=vec3(.87,.82,.73);
      if(room==6.)c*=vec3(.8,.5,.62);
      c+=vec3(.016,.008,.009)+grain()*.02;
      gl_FragColor=vec4(c,1.);
     }`,`varying vec2 cloth;varying vec3 w;void main(){cloth=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`);
 }
 function standard(){
     const cloth=new T.PlaneGeometry(2.34,6.37,112,8),pos=cloth.attributes.position;
     for(let i=0;i<pos.count;i++){
       let a=cloth.attributes.uv.getX(i)*tau,b=cloth.attributes.uv.getY(i);
       pos.setZ(i,.052*Math.cos(a*6)+.022*Math.sin(11*a+.9)+.014*Math.cos(19*a+4*b));
       pos.setY(i,pos.getY(i)-.039*Math.sin(a*.5)*(1.-b))
     }
     return cloth
 }
 if(id===0||id===6){
   const upside=id===6,H=9.36;
   const stone=upside?'9a8294':'e8dcbf',iron='23272a',bronze='ceae72',black='272524';
   path(0,0,14,10);
   box(0,-.18,0,14,.36,10,'dfdbce',upside?2:0);
   box(0,H+.17,0,14,.34,10,stone,upside?0:2);
   for(let j of [-1,1]){
     wall(0,0,j*5,j===1?2:0,14,H,stone);
     const b=local(0,0,j*5,j===1?2:0);
     for(let s of [-1,1]){
       b(s*4.22,.24,-.067,5.55,.47,.134,black,2);
       b(s*4.22,.494,-.11,5.55,.038,.13,bronze,4);
       b(s*4.22,7.93,-.02,5.55,.055,.11,'907d65');
       for(let l of [2.41,5.47,6.73]){
         b(l*s,H/2,-.17,.37,H,.33,stone);
         b(l*s,.42,-.19,.44,.84,.38,black);
         b(l*s,H-.53,-.20,.51,1.06,.402,stone);
         for(let n=-2;n<=2;n++)b(l*s+n*.058,4.55,-.341,.014,7.31,.018,'837564')
       }
       // Continuous light strips recessed in the outer pilasters.
       b(s*5.96,4.42,-.071,.19,7.28,.17,black,2);
       b(s*5.96,4.42,-.163,.058,6.94,.026,'fff4d6',5);
       b(s*1.85,1.91,-.16,.29,3.82,.27,iron,1);
       b(s*1.85,1.92,-.311,.069,3.33,.041,upside?'ff3340':'eeffff',5);
       b(s*1.85,3.87,-.16,.34,.11,.33,bronze,4);
       b(s*1.85,.226,-.194,.34,.45,.35,black);
     }
     b(0,3.752,-.11,4.12,.14,.28,bronze,4);
     b(0,4.26,-.083,4.8,.88,.19,'282322',2);
     b(0,4.675,-.19,4.8,.03,.04,bronze,4);
     b(0,3.853,-.19,4.8,.03,.04,bronze,4);
     for(let i=-8;i<=8;i++){
       b(i*.79,8.69,-.08,.636,1.11,.14,'39312c',1);
       b(i*.79,8.69,-.166,.435,.92,.04,upside?'802038':'fff5d7',5)
     }
     b(0,8.065,-.19,14,.14,.45,stone);
     b(0,7.96,-.239,14,.038,.44,bronze,4)
   }
   // Real volumetric ribs and the recessed coffer grid.
   for(let i=-4;i<=4;i++)box(i*1.6,H-.142,0,.22,.3,10,'cabea5',2);
   for(let i=-3;i<=3;i++)box(0,H-.162,i*1.58,14,.34,.24,'c3ae90',2);
   for(let i=-4;i<4;i++)for(let j=-3;j<3;j++){
      box((i+.5)*1.6,H-.015,(j+.5)*1.58,1.12,.12,1.1,'534637',2);
      box((i+.5)*1.6,H-.079,(j+.5)*1.58,.91,.046,.91,'ac9372',2)
   }
   wall(upside?-7:7,0,0,upside?3:1,10,H,stone);
   const inside=local(upside?-7:7,0,0,upside?3:1);
   for(let i of [-4.33,-3.44,-2.55,1.29,2.18,3.07,3.96]){
     inside(i,4.68,-.13,.36,9.36,.24,stone);
     inside(i,4.68,-.255,.024,8.2,.018,'c6ae8e')
   }
   // Arched, deep window reveals lining the western gallery.
   const outside=upside?1:-1;
   for(let q=-2;q<=2;q++){
     const z=q*2,xx=outside*7;
     box(xx,.26,z,.92,.52,2,black);
     box(xx,7.89,z,.8,2.94,2,stone);
     for(let s of [-1,1])box(xx,3.38,z+s*.91,.86,6.2,.183,stone);
     const sh=new T.Shape();
     sh.moveTo(-.82,0);sh.lineTo(-.82,1.02);sh.lineTo(.82,1.02);sh.lineTo(.82,0);sh.absarc(0,0,.82,0,PI,false);
     put(new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false,curveSegments:22}),xx-.4,5.48,z,1,1,1,stone,2,0,PI/2);
     box(xx,2.98,z,.04,4.97,.057,iron);
     for(let y of [.55,1.69,4.36,5.47])box(xx,y,z,.105,.071,1.73,iron);
     box(xx-outside*.24,.588,z,.8,.08,1.96,'b8a883');
     // distant housing towers
     const top=4.6+(q*q%3)*1.33;
     box(outside*24,top*.5,q*6.5,3.64,top,5.4,stone);
     for(let i=0;i<5;i++)box(outside*22.17,top-i*1.08-.26,q*6.5,.09,.52,5.1,'807367',2)
   }
   function inscription(z,main){
     const el=document.createElement('canvas');el.width=2048;el.height=332;
     const ctx=el.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle='#f5dfae';ctx.font='106px Times New Roman, serif';
     ctx.fillText(main,1024,166,1900);
     const map=new T.CanvasTexture(el);map.anisotropy=8;
     const plaque=basic(new T.PlaneGeometry(4.53,.756),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,4.262,z);
     if(z>0)plaque.rotation.y=PI;
     scene.add(plaque)
   }
   inscription(-4.799,'ARCHIVO');
   inscription(4.799,'EL OTRO');
   for(let sign of [-1,1])for(let turn of [-1,1]){
     const x=3.94*sign,z=4.56*turn;
     const cloth=standard();
     const m=basic(cloth,bannerShader,x,4.61,z);m.rotation.y=turn>0?PI:0;scene.add(m);
     pipe(x,7.86,z,.047,2.6,bronze,4,0,PI/2);
     for(let s of [-1,1])dot(x+s*1.34,7.86,z,.074,bronze,4);
     pipe(x,1.426,z,.026,2.36,'997443',4,0,PI/2);
     const bx=x,bz=turn*3.83;
     // fixed marble seating with bronze reveals
     box(bx,.125,bz,2.31,.15,.65,'171c20');
     for(let dx of [-1,1])box(bx+dx*.86,.29,bz,.29,.44,.69,'54483b');
     box(bx,.478,bz,2.6,.16,.77,stone);
     box(bx,.387,bz,2.51,.027,.737,bronze,4);
     for(let j=-1;j<=1;j++)box(bx+j*.814,.606,bz,.79,.108,.56,'422e25',1);
     if(!upside||turn<0)block(bx,bz,2.62,.75);
     shadowFloor(x,0,bz,3.7,1.64)
   }
   clockFace(0,6.228,-4.681,1.151,upside?PI:0);
   ring(0,6.228,-4.839,1.36,.084,stone,2);
   ring(0,6.228,-4.742,1.298,.026,bronze,4);
   for(let i=0;i<48;i++){
     let t=tau*i/48;box(Math.cos(t)*1.51,6.228+Math.sin(t)*1.51,-4.81,.205,.025,.064,bronze,4,0,0,t)
   }
   // Paired inspection units pan mechanically, including their lens housings.
   for(const s of [-1,1]){
     let px=s*2.39;
     box(px,3.72,-4.472,.11,.13,.51,iron);
     pipe(px,3.58,-4.22,.09,.31,bronze);
     group(()=>{
       box(0,0,0,.36,.268,.56,'4c4940');
       box(0,.141,.06,.414,.046,.733,'242425');
       pipe(0,0,.314,.116,.129,iron,1,PI/2);pipe(0,0,.39,.086,.056,'172a2e',4,PI/2);
       dot(-.126,.059,.287,.021,'ff1306',5);
     },(m,t)=>{m.position.set(px,3.32,-4.21);m.rotation.order='YXZ';m.rotation.y=-s*.49+Math.sin(t*.59+s)*.34;m.rotation.x=.336})
   }
   for(let i=-1;i<=1;i++){
     let h=1.8+.31*(i===0);
     box(6.33,h*.5,-2.68+1.13*i,.79,h,.85,'1a2025');
     box(6.33,h,-2.68+1.13*i,.836,.079,.88,bronze,4);
     for(let j=0;j<7;j++)box(5.927,h-.15-j*.133,-2.68+1.13*i,.026,.036,.57,'6c6954',4);
     dot(5.901,h-.15,-2.68+1.13*i-.318,.024,'ff4312',5)
   }
   block(6.33,-2.68,.81,3.18);
   if(!upside){
     const seat=group(()=>chair(0,0,0,.51,'ed2814',1.14));
     seat.position.set(-1.55,0,-1.26);balloon(-1.59,2.23,-1.29,1.06,1.01);
     const tether=moveables[moveables.length-1];
     sync.push(()=>{if(seat.position.x>0)tether.position.x+=3.14});
     shadowFloor(-1.53,0,-1.21,1.63,1.29);
     const contact=scene.children[scene.children.length-1];
     sync.push(()=>{contact.position.x=u.chairX.value=seat.position.x});
     const bookRoot=new T.Group();scene.add(bookRoot);
     const jacket=group(()=>{
       for(let y of [-.034,.034])box(0,y,0,.267,.009,.351,'651811',1);
       box(0,0,0,.253,.063,.338,'e8cb89',2);box(-.129,0,0,.022,.074,.351,'722219',1);
       box(.063,-.007,.196,.026,.006,.078,'9a190f',1)
     });
     bookRoot.add(jacket);
     const jacketPrint=printMap(640,864,(g,w,h)=>{
       g.fillStyle='#641b15';g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle='#d7b270';
       g.lineWidth=4;g.strokeRect(26,26,w-52,h-52);g.strokeRect(41,41,w-82,h-82);
       g.font='46px Times New Roman';g.textAlign='center';g.fillText('LA MUERTE DE',320,200);
       g.font='84px Times New Roman';g.fillText('BORGES',320,307);
       seal(g,320,502,118,'#c19354');g.font='36px Times New Roman';g.fillText('14  ·  VI  ·  1986',320,741)
     });
     const cover=plate(jacketPrint,0,.0395,0,.261,.344,0,-PI/2);bookRoot.add(cover);
     // Keep the Spanish excerpts alongside the Chinese translations.
     function leaf(number,title,zh,es,paper){
       return printMap(640,864,(g,w,h)=>{
         const cx=w/2;
         const wash=g.createLinearGradient(0,0,w,0);
         wash.addColorStop(0,'#bfa47a');wash.addColorStop(.07,paper);wash.addColorStop(.92,paper);wash.addColorStop(1,'#d1b68a');
         g.fillStyle=wash;g.fillRect(0,0,w,h);
         g.textAlign='center';g.fillStyle='#723826';
         g.font='32px Georgia,serif';g.fillText(number,cx,82);
         g.fillRect(cx-19,109,38,2);
         g.fillStyle='#321c18';g.font='43px "Songti SC","Noto Serif CJK SC",serif';
         zh.forEach((line,i)=>g.fillText(line,/[，。]$/.test(line)?cx+20:cx,199+62*i));
         g.fillStyle='#624131';g.font='italic 30px Georgia,serif';
         es.forEach((line,i)=>g.fillText(line,cx,495+41*i));
         seal(g,cx,705,25,'#893722');
         g.fillStyle='#4b2b20';g.font='28px Georgia,serif';g.fillText(title,cx,788)
       })
     }
     const first=leaf('I','El libro de arena',
       ['如果空间是无限的，','我们就在空间的任意一点。','如果时间是无限的，','我们就在时间的任意一点。'],
       ['Si el espacio es infinito estamos','en cualquier punto del espacio.','Si el tiempo es infinito estamos','en cualquier punto del tiempo.'],'#ead5ad');
     const endpaper=leaf('XIV','Borges y yo',
       ['至于我，注定要消失，','永远地消失，或许只有','我生命中的某一瞬间','能在另一个人身上活下去。'],
       ['Por lo demás yo estoy destinado','a perderme, definitivamente,','y sólo algún instante de mí podrá','sobrevivir en el otro.'],'#dfc79d');
     const inside=plate(endpaper,.002,.041,0,.249,.336,0,-PI/2);bookRoot.add(inside);
     const origin=()=>v(seat.position.x,.616,seat.position.z+.012);
     let focus=null;
     items.push({point:origin,use:()=>{reading=true},reset:()=>{focus=null;lift=0}});
     // Only the physical reader can see the last leaf. A portal camera or
     // a reflection must never start the ending.
     function attend(t){
       if(room!==0||!readLastPage||ending.start!==null||reading){focus=null;return}
       const ray=origin().sub(camera.position);
       const close=ray.length()<2.25&&ray.normalize().dot(camera.getWorldDirection(v()))>.981;
       if(!close){focus=null;return}
       focus??=t;
       if(t-focus>.58)reading=true
     }
     const tilt=new T.Quaternion().setFromAxisAngle(v(1,0,0),PI/2);
     let lift=0,stamp=-1;
     sync.push(t=>{
       attend(t);
       const dt=clamp(t-stamp,0,.08);stamp=t;
       lift=room===0?clamp(lift+(reading?1:-1)*dt*3.7,0,1):0;
       if(lift>=.99&&reading)beginEnding();
       const blend=lift*lift*(3-2*lift);
       bookRoot.position.copy(origin());bookRoot.rotation.set(0,.31+seat.rotation.y,0);
       if(lift>0){
         const distance=.044+Math.max(.26,.196/camera.aspect)/Math.tan(camera.fov*PI/360);
         bookRoot.position.lerp(v(0,0,-distance).applyQuaternion(camera.quaternion).add(camera.position),blend);
         bookRoot.quaternion.slerp(camera.quaternion.clone().multiply(tilt),blend)
       }
       inside.material.uniforms.sheet.value=readLastPage?endpaper:first;
       inside.visible=readLastPage||lift>.46;cover.visible=!inside.visible
     });
     const seatIndex=walls.length;
     block(-1.55,-1.26,.72,.78);
     changes.push({center:v(0,1,-1.25),radius:2.55,restore:()=>{
       walls[seatIndex][0]=seat.position.x=-1.55;seat.rotation.y=0
     },act:()=>{
       if(reading||lift>0||(Math.abs(x+seat.position.x)<.57&&Math.abs(z-seat.position.z)<.61))return false;
       seat.position.x*=-1;seat.rotation.y+=PI;walls[seatIndex][0]=seat.position.x
     }});
   }else{
     for(let i=0;i<24;i++){
       const x=(i%2?1:-1)*(1.9+rand()*4.5),z=rand()*8.4-4.2;
       group(()=>chair(0,0,0,rand()*PI,'c52921'),(m,t)=>{
         m.position.set(x,3.6+2.93*Math.sin(t*.21+i*2.7),z);m.rotation.set(i+t*.153,i,.2*t+i)
       })
     }
     for(let i=0;i<85;i++){
       const x=(rand()-.5)*13,z=(rand()-.5)*9;
       if(Math.abs(x)<1.41||Math.abs(z+.85)<1.37)continue;
       put(sphere,x,.23,z,.195,.244,.195,'ff1111',6)
     }
     balloon(0,3.32,-1,2.2);
     for(let j=-1;j<2;j++)ring(0,.021,-1,1.65+j*.18,.016,'fa3441',5,0,PI/2);
   }
 }

 // Fixtures use printed matter inside the world, never a HUD.
 function printMap(w,h,paint){
    const paper=document.createElement('canvas');paper.width=w;paper.height=h;
    paint(paper.getContext('2d'),w,h);
    const map=new T.CanvasTexture(paper);map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map
 }
 function plate(map,x,y,z,sx,sy,ry=0,rx=0){
   const graphic=shader({clipPlane:u.clipPlane,sheet:{value:map}},`
   varying vec2 paperUV;varying vec3 pt;uniform vec4 clipPlane;uniform sampler2D sheet;
   void main(){
    if(dot(clipPlane,vec4(pt,1.))<0.)discard;
    vec4 ink=texture2D(sheet,paperUV);
    if(ink.a<.42)discard;
    gl_FragColor=vec4(ink.rgb*(.85+.15*paperUV.y),1.);
   }`,`varying vec2 paperUV;varying vec3 pt;void main(){paperUV=uv;vec4 p=modelMatrix*vec4(position,1.);pt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`);
   const m=basic(new T.PlaneGeometry(sx,sy),graphic,x,y,z);m.rotation.set(rx,ry,0,'YXZ');scene.add(m);return m
 }
 function fillet(w,h,d,r,div=5){
   const g=new T.BoxGeometry(w,h,d,div,div,div),at=g.attributes,hi=v(w*.5-r,h*.5-r,d*.5-r),lo=hi.clone().negate();
   for(let i=0;i<at.position.count;i++){
     const p=v().fromBufferAttribute(at.position,i),b=p.clone().clamp(lo,hi),n=p.sub(b).normalize();
     b.addScaledVector(n,r);at.normal.setXYZ(i,n.x,n.y,n.z);at.position.setXYZ(i,b.x,b.y,b.z)
   }
   return g
 }
 function rod(a0,b0,r,c='c7b292',k=4){
   const mid=a0.clone().lerp(b0,.5),l=a0.distanceTo(b0),axis=b0.clone().sub(a0).normalize();
   const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),axis),'YXZ');
   put(new T.CylinderGeometry(r,r,l,9),mid.x,mid.y,mid.z,1,1,1,c,k,rot.x,rot.y,rot.z)
 }
 function seal(ctx,x,y,r,ink){
   ctx.save();ctx.translate(x,y);ctx.strokeStyle=ink;ctx.lineWidth=r*.085;
   for(let j=0;j<28;j++){
     ctx.rotate(tau/28);ctx.beginPath();ctx.moveTo(0,r*.58);ctx.lineTo(0,r);ctx.stroke()
   }
   ctx.lineWidth=r*.04;ctx.beginPath();ctx.arc(0,0,r*.49,0,tau);ctx.stroke();ctx.restore()
 }
 function inscriptionMap(text,ink='#f3d9a2',bg='#15212a'){
   return printMap(768,240,(ctx,w,h)=>{
     ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
     ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(8,8,w-16,h-16);
     ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.font='bold 106px Helvetica';ctx.fillText(text,w/2,h/2+4,w-64)
   })
 }

// The clock winds back by a whole revolution. Both leaves cover the opening
// before its link changes. Walking towards the threshold clears the leaves.
if(id===0){
  const face=v(0,6.23,-4.68),front=doors[0][0];
  let start=null,watch=null,changed=false;
  const leaves=[-1,1].map(side=>group(()=>{
    box(0,DH/2,0,1.25,DH,.041,'271d1c',1);
    for(let i=-5;i<=5;i++)box(i*.112,DH/2,.032,.044,DH,.023,'a1773d',4);
    for(const h of [.22,DH-.22])box(0,h,.046,1.25,.07,.05,'d8af6f',4);
    for(let i=-13;i<=13;i++){
      const a=i*PI/28;
      box(side*(.77*Math.cos(a)-.617),DH/2+.77*Math.sin(a),.078,.33,.026,.03,'ffaa4e',5,0,0,side*a)
    }
    box(-side*.57,DH/2,.077,.022,DH,.032,'ffd991',5)
  }));
  const rewind=()=>{if(start===null&&z> -2.15)start=time};
  items.push({point:()=>face,reach:15,enabled:()=>start===null&&z> -2.15&&face.clone().sub(camera.position).cross(camera.getWorldDirection(v())).length()<1.45,use:rewind});
  changes.push({restore:()=>{
    start=watch=null;changed=false;effects.rewind=0;leaves.forEach(m=>m.visible=false)
  },step:()=>{
    if(start!==null)return;
    const to=face.clone().sub(camera.position);
    const facing=camera.getWorldDirection(v());
    if(z<=-2.15||to.dot(facing)<0||to.cross(facing).length()>1.12){watch=null;return}
    watch??=time;
    if(time-watch>1.16)rewind()
  }});
  sync.push(t=>{
    const age=start===null?-1:t-start;
    const u=clamp(age/2.1,0,1);
    effects.rewind=tau*(u*u*(3-2*u));
    let closed=clamp(Math.min(age/.31,(.83-age)/.44),0,1);
    if(age>=.32&&!changed){
      if(room===0){front.pending=null;front.to='80';front.watched=false;front.looks=0}
      changed=true
    }
    if(room===0&&changed)closed*=clamp((z+5-.42)/1.35,0,1);
    leaves.forEach((m,i)=>{
      m.visible=closed>0;
      m.position.set((i?1:-1)*(.615+1.245*(1-closed)),0,-4.96)
    })
  })
}

if(id===8){
  const brass='c28a45',wood='542b1c',onyx='12242a',light='ffcc77';
  const radius=10.5,lip=6.4,bays=20,delta=tau/bays;
  const outer=radius/Math.cos(delta/2),width=2*radius*Math.tan(delta/2);
  const within=(X,Z)=>Math.hypot(X,Z);
  // A circular walk surrounds an actual void. The only way across the middle
  // is the strip of paper added below, whose collision follows the last leaf.
  path(0,0,21,21,(X,Z)=>{
    const r=within(X,Z),theta=Math.atan2(X,Z);
    return r>=lip&&r*Math.cos(theta-Math.round(theta/delta)*delta)<=radius+.001?0:null
  });
  const span={x:0,z:0,sx:1.12,sz:0,y:0};
  nav.unshift(span);
  const balcony=new T.RingGeometry(lip,outer,120,1);
  const drum=new T.CylinderGeometry(lip,lip,.41,120,1,true);
  const panel=fillet(.104,4.31,.128,.022,2);
  // Repeated polygonal galleries kept in a single draw batch.
  for(let level=-10;level<=10;level++){
    const h=level*4.65;
    put(balcony,0,h,0,1,1,1,level===0?'5e3527':wood,1,-PI/2);
    put(drum,0,h-.208,0,1,1,1,onyx,1);
    ring(0,h-.36,0,lip,.047,brass,4,0,PI/2);
    ring(0,h-.06,0,lip,.018,level%3===0?light:'bf7042',5,0,PI/2);
    if(level===0){
      for(const r of [6.46,6.57,8.41,8.46,10.12])ring(0,.009,0,r,.015,brass,4,0,PI/2);
    }
    for(let j=0;j<bays;j++){
      const a=j*delta,side=a+delta*.5;
      const opening=level===0&&(j===0||j===5||j===10);
      function radial(t,r,y,wid,hei,d,c,k=1){
        box(r*Math.sin(t),h+y,r*Math.cos(t),wid,hei,d,c,k,0,t)
      }
      if(!opening){
        radial(a,10.69,2.19,width+.03,4.43,.37,wood,11);
        for(let k=1;k<6;k++)radial(a,10.46,k*.733,width,.051,.175,wood);
      }else{
        radial(a,10.65,4.09,width,.98,.3,wood);
        for(const end of [-1,1]){
          const l=end*(width+2*W)/4;
          box(radius*Math.sin(a)+l*Math.cos(a),1.81,radius*Math.cos(a)-l*Math.sin(a),(width-2*W)/2,3.62,.08,wood,1,0,a)
        }
      }
      radial(side,10.39,2.11,.235,4.38,.45,wood);
      radial(side,10.14,2.21,.052,4.38,.063,brass,4);
      radial(a,10.25,4.21,width+.03,.23,.56,wood);
      radial(a,9.971,4.27,width,.037,.03,brass,4);
      if(j%2===0||Math.abs(level)<2){
        radial(side,10,1.82,.16,.93,.24,onyx);
        radial(side,9.84,1.82,.116,.74,.117,light,5);
        if(!level)glow(9.74*Math.sin(side),1.82,9.74*Math.cos(side),2.66,'ff9e39',.54)
      }
      if(level||j!==0&&j!==10){
        for(const y of [.27,1.01])radial(a,6.53,y,2.1,.043,.055,brass,4);
        radial(side,6.613,.505,.058,1.03,.063,brass,4);
        if(Math.abs(level)<=1)for(let k=-2;k<=2;k++){
          const angle=a+delta*k/5;
          put(panel,6.51*Math.sin(angle),h+.502,6.51*Math.cos(angle),.32,.235,.32,onyx,1,0,angle)
        }
      }
    }
  }
  // Light at the two vanishing points.
  for(const s of [-1,1]){
    pipe(0,48*s,0,6.37,.1,'ffe2a3',5);
    for(let j=1;j<7;j++)ring(0,47.8*s,0,j,.042,'743d28',1,0,PI/2);
    glow(0,46*s,0,25,'ffa040',.83)
  }
  const pendulum=group(()=>{
    put(ball,0,0,0,1.5,1.5,1.5,'be101b',6);
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const theta=.92+.162*i;
      ring(0,s*1.5*Math.sin(theta),0,1.51*Math.cos(theta),.048,brass,4,0,PI/2)
    }
    pipe(0,21,0,.041,39,brass,4);
    pipe(0,1.83,0,.21,.66,onyx,4);
    pipe(0,2.24,0,.165,.17,light,5);
    put(new T.ConeGeometry(.235,1.07,24),0,-1.935,0,1,1,1,brass,4,PI)
  });
  const orbits=[0,1,2].map(i=>group(()=>{
    const r=2.13+i*.42;
    ring(0,0,0,r,.043,brass,4);
    ring(0,0,0,r+.081,.012,light,5);
    for(let j=0;j<48;j++){
      const a=j*tau/48;
      box(r*Math.cos(a),r*Math.sin(a),0,j%4?.093:.233,.022,.037,brass,4,0,0,a)
    }
    dot(0,r,0,.099,light,5)
  }));
  // The pages wind upwards, leaving the walking plane clear.
  const pages=[-1,1].map(sign=>group(()=>{
    for(let j=0;j<175;j++){
      const theta=j*2.399,rr=2.8+2.96*(.5+.5*Math.sin(j*41.38));
      const h=(j/175)*40;
      box(rr*Math.sin(theta),sign*(2.7+h),rr*Math.cos(theta),.29,.009,.41,
        j%9?'fae0a7':'bc2815',j%8?2:5,theta*.51,theta,h)
    }
  }));
  let cast=null,from=1,trail=false;
  const latches=[];
  for(const sign of [-1,1]){
    const point=v(-sign*1.38,1.31,sign*6.73);
    const axis=group(()=>{
      pipe(0,.52,0,.064,1.04,brass,4);
      pipe(0,.03,0,.226,.06,onyx,4);
      pipe(0,.95,0,.184,.094,brass,4);
      for(const y of [.16,.87,1.04])ring(0,y,0,.128,.021,light,5,0,PI/2)
    });
    axis.position.set(point.x,0,point.z);
    const book=group(()=>{
      box(0,0,0,.32,.444,.076,'fbe1ae',2);
      for(let s of [-1,1]){
        box(0,0,s*.047,.339,.459,.017,'ab120c',1);
        ring(0,0,s*.06,.099,.009,light,5);
        for(let j=0;j<2;j++)box(0,(j-.5)*.38,s*.061,.298,.011,.007,brass,4)
      }
      box(-.154,0,0,.038,.461,.116,'b21d12',1)
    });
    latches.push({book,point,sign});
    glow(point.x,point.y,point.z,.92,'ff6209',.42);
    items.push({point:()=>point,reach:3.35,enabled:()=>cast===null,
      use:()=>{cast=time;from=sign}})
  }
  // One long printed sheet, cut across 26 leaves. Each piece carries its own
  // strip of the illustration as it comes away from the binding.
  u.imprint.value=printMap(704,3900,(g,w,h)=>{
    g.fillStyle='#ecd6ab';g.fillRect(0,0,w,h);
    const gutter=g.createLinearGradient(0,0,w,0);
    for(const [at,alpha] of [[0,.46],[.065,0],[.42,0],[.496,.18],[.5,.74],[.507,.27],[.58,0],[.93,0],[1,.49]])
      gutter.addColorStop(at,'rgba(76,33,18,'+alpha+')');
    g.fillStyle=gutter;g.fillRect(0,0,w,h);
    g.strokeStyle='#a36938';g.lineWidth=2;
    for(const inset of [30,38])g.strokeRect(inset,inset,w-2*inset,h-2*inset);
    const line='Si el espacio es infinito estamos en cualquier punto del espacio. Si el tiempo es infinito estamos en cualquier punto del tiempo. ';
    g.font='italic 21px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
    for(let j=0;j<5;j++){
      g.save();g.translate(w/2,450+j*750);
      if(j%2)g.rotate(Math.PI);
      const radius=j===2?267:j%2?154:206;
      for(const d of [-16,16,21]){
        g.beginPath();g.arc(0,0,radius+d,0,tau);g.stroke()
      }
      g.save();g.fillStyle='#633d2c';
      const size=g.measureText(line).width;
      for(const letter of line){
        const a=g.measureText(letter).width*tau/size;
        g.rotate(a/2);g.fillText(letter,0,-radius,Math.max(1,radius*a));g.rotate(a/2)
      }
      g.restore();
      for(let i=0;i<48;i++){
        g.rotate(tau/48);g.fillStyle=i%4?'#a67542':'#81452d';
        g.fillRect(-1.3,radius-33,2.6,i%4?4:11)
      }
      seal(g,0,0,radius*.43,'#92432b');
      g.restore()
    }
  });
  const leaves=Array.from({length:26},(_,i)=>group(()=>{
    box(0,-.031,0,2.25,.045,.498,'6d1f19',1);
    const sheet=new T.BoxGeometry(2.22,.024,.495);
    const uv=sheet.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setY(j,(i+uv.getY(j))/26);
    put(sheet,0,-.003,0,1,1,1,'ffe3a9',12);
    for(const s of [-1,1]){
      box(s*1.117,-.004,0,.019,.018,.49,'efc578',4);
    }
  }));
  function closeBridge(){
    cast=null;from=1;trail=false;span.sz=0;span.z=7;
    for(const m of leaves)m.visible=false
  }
  closeBridge();
  changes.push({restore:closeBridge,step:()=>{}});
  sync.push(t=>{
    const age=cast===null?-1:t-cast;
    const lift=clamp(age/1.43,0,1);
    const swing=Math.sin(t*.79)*.077*(1-lift);
    const bob=pendulum.position;
    bob.set(Math.sin(swing)*39,1.66+39*(1-Math.cos(swing))+7*lift*lift*(3-2*lift),0);
    pendulum.rotation.z=swing;
    orbits.forEach((orb,i)=>{
      orb.position.copy(bob);
      orb.rotation.set(.25+i*.72,t*.22*(i%2?-1:1)+i*1.05,t*.15+i*.53)
    });
    pages[0].rotation.y=-t*.138;pages[1].rotation.y=t*.094;
    for(const {book,point,sign} of latches){
      book.position.copy(point);book.position.y+=.054*Math.sin(2*t)-.21*lift;
      book.rotation.set(-.29-lift*1.28,(sign<0?PI:0)-.52+.13*Math.sin(t*1.5),0,'YXZ')
    }
    if(cast===null)return;
    // The ink unbinds behind a reader. Distance, rather than a timer,
    // lets the leaves retrace their flight if the reader walks back.
    if(room===8&&Math.abs(x)<1.14&&Math.abs(z)<5.9)trail=true;
    let count=0,peeled=0;
    leaves.forEach((m,i)=>{
      const f=clamp((age-.055*i)/.77,0,1);
      const depth=6.25-i*.5;
      const curl=trail&&room===8?clamp((depth-from*z-2.05)/3.9,0,1):0;
      const fold=curl*curl*(3-2*curl);
      m.visible=f>0;
      if(f===0)return;
      const b=(1-f)**3,side=i%2?1:-1;
      m.position.set(2.8*b*Math.sin(i*4.1)+side*fold*(3.7+.58*Math.sin(i)),
         -9*b+fold*(4.05+.37*(i%7)+.42*Math.sin(t+i)),
         from*(depth+1.72*b-fold*(2.1+.96*Math.sin(t*.55+i))));
      m.rotation.set(b*4+fold*(2.19+.7*Math.cos(i)),3*side*b+fold*(i*.51+.68*Math.sin(t*.45+i)),
        b*Math.sin(i)*2+side*fold*1.38);
      if(f>.92){
        count++;
        if(fold>.012)peeled++
      }
    });
    span.sz=(count-peeled)*.25;span.z=from*(6.5-(count+peeled)*.25)
  })
}

// Under the tiles the shaft is real: it is drawn with the walker's camera,
// from above, and only its submerged floors are allowed into the water.
if(id===2){
  const wheelAt=v(1.21,1.43,3.19),out=doors[2][0];
  const flood=effects.flood={value:0}, impact=effects.impact={value:new T.Vector3(0,0,-100)};
  let turned=false,previous=out.base,stamp=0,air=false;
  pipe(1.21,1.43,2.996,.196,.243,'464039',4,PI/2);
  ring(1.21,1.43,3.129,.154,.022,'ffb859',5);
  const valve=group(()=>{
    ring(0,0,0,.34,.041,'bc2415',2);
    ring(0,0,0,.295,.011,'ee7437',4);
    for(let i=0;i<6;i++){
      const a=tau*i/6;
      box(.17*Math.cos(a),.17*Math.sin(a),0,.34,.035,.045,'e63413',2,0,0,a);
      dot(.34*Math.cos(a),.34*Math.sin(a),.012,.048,'cc381e')
    }
    pipe(0,0,0,.072,.224,'dda851',4,PI/2);
    pipe(0,.34,.089,.034,.189,'ffe69d',5,PI/2);
    dot(0,.34,.2,.057,'ee2311')
  });
  valve.position.copy(wheelAt);
  items.push({point:()=>wheelAt,enabled:()=>z>3.02&&x<3.3,
    use:()=>{
      if(!turned)previous=out.to;
      turned=!turned;
      const link=turned?'82':previous;
      if(aperture(out,camera))out.pending=link;
      else{out.to=link;out.pending=null}
    },
    reset:()=>{turned=air=false;flood.value=0;impact.value.z=-100}
  });
  sync.push(t=>{
    const dt=clamp(t-stamp,0,.08);stamp=t;
    flood.value=clamp(flood.value+(turned?1:-1)*dt*.62,0,1);
    valve.rotation.z=-tau*flood.value*1.5;
    if(room===2&&air&&altitude===0)impact.value.set(x,z,t);
    air=room===2&&altitude>0
  })
}

// The last traversal of the train comes back in reverse. Sample the actual
// path, including pauses, lateral steps and jumps, rather than a canned track.
if(id===5){
  let record=[],past=[],start=0,cursor=0,freed=false,lastUpdate=0;
  const inversion=u.inversion;
  const memory=group(()=>{
    put(ball,0,.69,0,.278,.358,.278,'e11018',6);
    put(new T.ConeGeometry(.033,.066,10),0,.335,0,1,1,1,'e11018',6);
    pipe(0,.063,0,.005,.52,'f4cd8b',2);
    ring(0,-.286,0,.093,.019,'ffce62',4);
    ring(0,-.286,0,.06,.008,'fff2b5',5);
    pipe(0,-.535,0,.019,.331,'dba151',4);
    for(const y of [-.58,-.66])box(.044,y,0,.109,.035,.035,'ffcb62',4);
    for(const y of [-.402,-.445])pipe(0,y,0,.035,.023,'ffcd79',4)
  });
  const halo=glow(0,-.35,0,.96,'ffad4a',.8);memory.add(halo);
  memory.visible=false;
  function clear(){
    record=[];past=[];freed=false;inversion.value=0;memory.visible=false
  }
  effects.record=()=>{
    if(!record.length||time-record[record.length-1].t>=.024)
      record.push({x,z,h:altitude,t:time});
    if(record.length>1600)record.splice(0,300)
  };
  effects.turnPage=()=>{
    if(record.length>3){
      past=record.reverse();cursor=0;start=time
    }
    record=[]
  };
  effects.clear=clear;
  items.push({point:()=>memory.position,reach:2.95,enabled:()=>memory.visible&&!freed,
    use:()=>{freed=true},reset:clear});
  sync.push(t=>{
    const dt=clamp(t-lastUpdate,0,.08);lastUpdate=t;
    inversion.value=clamp(inversion.value+(freed?1:-1)*dt*.42,0,1);
    if(!past.length||room!==5||inversion.value>=1){memory.visible=false;return}
    const duration=past[0].t-past[past.length-1].t;
    const age=(t-start)%(duration+1.7);
    if(age>=duration){cursor=0;memory.visible=false;return}
    const when=past[0].t-age;
    if(past[cursor].t<when)cursor=0;
    while(cursor+2<past.length&&past[cursor+1].t>=when)cursor++;
    const a=past[cursor],b=past[cursor+1],f=clamp((a.t-when)/Math.max(.001,a.t-b.t),0,1);
    const p=k=>a[k]+(b[k]-a[k])*f;
    memory.position.set(p('x'),1.56+p('h')+.042*Math.sin(t*3)+4*inversion.value,p('z'));
    memory.rotation.z=.086*Math.sin(t*3.14);memory.rotation.y=.5*Math.cos(t*2);
    memory.scale.setScalar(clamp(Math.min(age,duration-age)*5,.015,1));
    memory.visible=true
  })
}

// The small repertory cinema behind the foyer. Entry at the back of the rake.
if(id===9){
  const gold='976b37',black='17101a',oak='58262b',velvet='8c1e32',lamp='73351b';
  const rise=z=>.64*clamp((z+2.5)/5.6,0,1);
  path(0,0,8.8,10.6,(_,z)=>rise(z));
  for(const s of [-1,1]){
    wall(0,0,s*5.3,s===1?2:0,8.8,5.55,black);
    wall(s*4.4,0,0,s<0?3:1,10.6,5.55,'361223');
    // Pleated acoustic drapes in the two continuous side walls.
    for(let j=0;j<58;j++){
      const z=-5.05+j*.177;
      pipe(s*(4.36+.03*Math.cos(j*1.55)),2.68,z,.106,5.36,j%2?'481425':'37121c',2)
    }
  }
  box(0,5.6,0,8.8,.26,10.6,black);
  for(let i=-3;i<=3;i++){
    const z=i*1.48;
    box(0,5.4,z,8.8,.16,.24,'30212a',1);
    for(const s of [-1,1]){
      box(3.57*s,5.19,z,1.68,.14,.25,'42262b',1,0,0,-s*.24);
      box(3.57*s,5.104,z,1.68,.015,.25,gold,4,0,0,-s*.24)
    }
  }
  box(0,-.15,-3.9,8.8,.3,2.8,'481322',1);
  box(0,.49,4.2,8.8,.3,2.2,'4e1221',1);
  effects.seats=[];
  const seatBack=fillet(.883,.753,.229,.102,4);
  const pad=fillet(.818,.205,.72,.093,3);
  const arm=fillet(.109,.102,.717,.045,2);
  // Seat tops catch just enough reflected light to read their silhouettes.
  for(let row=0;row<4;row++){
    const z=-1.8+1.4*row,h=rise(z);
    for(let i=0;i<2;i++){
      const zz=z-.35+i*.7,hh=rise(zz);
      box(0,hh-.202,zz,8.8,.404,.704,'591827',1);
      for(const s of [-1,1]){
        box(.785*s,hh+.004,zz,.016,.01,.698,gold,4);
        box(.72*s,hh-.014,zz-.345,.109,.024,.02,lamp,5);
        if(!i)glow(.72*s,hh+.019,zz-.36,.33,'cc5319',.13)
      }
    }
    for(let side of [-1,1]){
      block(side*2.29,z,2.92,.81);
      for(let j=0;j<3;j++){
        const X=side*(1.30+j*.99),cloth=(row+j)%4?velvet:'681727';
        const area=(w,low,high,front,back)=>new T.Box3(
          v(X-w,h+low,z+front),v(X+w,h+high,z+back));
        effects.seats.push({
          row,side,column:j,eye:v(X,h+1.285,z-.126),aim:v(X,h+.88,z+.14),
          bounds:[area(.45,.48,1.24,.047,.461),area(.425,.39,.63,-.47,.22)]
        });
        for(let s of [-1,1]){
          box(X+s*.371,h+.281,z,.066,.54,.431,black,1);
          box(X+s*.371,h+.017,z,.091,.066,.702,'362830',1)
        }
        put(pad,X,h+.502,z-.104,1,1,1,cloth,2);
        put(seatBack,X,h+.83,z+.292,1,1,1,oak,1,-.126);
        put(seatBack,X,h+.85,z+.224,.956,1.014,1,cloth,2,-.126);
        for(const s of [-1,1]){
          rod(v(X+s*.363,h+1.192,z+.29),v(X+s*.363,h+1.20,z+.318),.008,'a26745',1);
          box(X+s*.353,h+.606,z-.143,.009,.006,.459,'521025',1)
        }
        box(X,h+.89,z+.421,.155,.069,.019,gold,4,-.126);
        for(const s of [-1,1])dot(X+s*.057,h+.894,z+.43,.009,black);
        for(const s of j===0?[-1,1]:[1]){
          const xx=X+side*s*.485;
          box(xx,h+.432,z,.079,.66,.598,'28191c',1);
          put(arm,xx,h+.772,z-.013,1,1,1,'683727',1);
          if(j===0&&s===-1)box(xx-side*.044,h+.256,z,.011,.052,.157,'6a2714',5)
        }
      }
    }
  }
  // A velvet proscenium, stitched folds, and a recessed silver screen.
  box(0,.124,-4.89,7.32,.25,.82,'31111a',1);
  block(0,-4.89,7.32,.82);
  for(let i=0;i<3;i++){
    const w=5.99+i*.075,h=4.54+i*.066;
    for(const s of [-1,1]){
      box(w*.5*s,2.69,-4.99,.034,h,.072,i===1?gold:black,i===1?4:1);
      box(0,2.69+s*h*.5,-4.99,w,.033,.068,i===1?gold:black,i===1?4:1)
    }
  }
  box(0,2.69,-5.14,6.39,4.77,.15,'19131a',1);
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      pipe(s*(3.16+i*.145),2.7,-4.8+.057*Math.sin(i*1.66),.104,5.1,i%3?'70182b':'561021',2)
    }
    for(const z of [-2.36,2.06]){
      const X=4.19*s,y=rise(z)+2.53;
      box(X,2.68,z,.194,5.4,.27,'2c1520',1);
      ring(X-.14*s,y,z,.225,.013,gold,4,PI/2);
      pipe(X-.175*s,y,z,.035,.34,lamp,5);
      for(const h of [-.195,.195])pipe(X-.175*s,y+h,z,.07,.087,gold,4);
      glow(X-.25*s,y,z,1.75,'d65818',.22)
    }
    for(const h of [4.62,4.74])box(s*4.18,h,0,.062,.035,10.42,gold,4);
  }
  box(0,4.9,5.19,1.74,.598,.19,black);
  pipe(0,4.9,5.025,.14,.18,'312527',4,PI/2);
  pipe(0,4.9,4.933,.077,.041,'ccc6aa',5,PI/2);
  glow(0,4.9,4.87,1.9,'c6dafa',.45);
  // A pair of weighted velvet drapes masks the bright foyer while seated.
  // The outer edges stay on the rail, and the hem follows the leading edge.
  pipe(0,4.339,4.943,.033,3.84,gold,4,0,PI/2);
  for(const s of [-1,1])block(s*2.99,5.136,3.08,.475);
  const draw={value:0};
  for(const sign of [-1,1]){
    const drape=shader({side:{value:sign},slide:draw,clipPlane:u.clipPlane,tex:u.tex},`
      varying vec2 fabric;varying vec3 point;
      uniform float side,slide;uniform vec4 clipPlane;uniform sampler2D tex;
      void main(){
        if(dot(clipPlane,vec4(point,1.))<0.)discard;
        float fold=fabric.x*50.265+sin(fabric.x*17.+fabric.y*3.)*.41;
        float nap=texture2D(tex,point.xy*vec2(.49,.18)).r;
        float fringe=smoothstep(.953,.99,fabric.x);
        float luster=pow(.5+.5*cos(fold+.36*side),2.);
        float shade=(.29+.85*luster)*(.58+.41*sin(fabric.y*3.14))*(.85+.22*nap);
        vec3 velvet=vec3(.207,.037,.048)*shade;
        float piping=1.-smoothstep(.001,.003,abs(fabric.y-.046));
        velvet+=vec3(.115,.075,.042)*shade*piping;
        velvet+=fringe*vec3(.048,.021,.013);
        gl_FragColor=vec4(velvet,1.);
      }`,`
      varying vec2 fabric;varying vec3 point;
      uniform float side,slide;
      void main(){
        fabric=uv;
        float ease=slide-.076*(1.-uv.y)*sin(3.14159*slide);
        float reach=mix(.39,1.88,ease);
        float a=uv.x*50.265+sin(uv.x*17.+uv.y*3.)*.41;
        point=vec3(side*(1.83-uv.x*reach),.64+uv.y*3.71,
                   4.961+.047*sin(a)+.043*side+.016*cos(uv.y*5.+a));
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`);
    const cloth=basic(new T.PlaneGeometry(1,1,160,16),drape);
    cloth.frustumCulled=false;scene.add(cloth)
  }
  sync.push(()=>{draw.value=occupied?.curtain||0});
  u.imprint.value=reelTexture;
  const filmSurface=shader({reel:{value:reelTexture},clipPlane:u.clipPlane,time:clock},`
    uniform vec4 clipPlane;uniform sampler2D reel;uniform float time;
    varying vec2 st;varying vec3 w;
    float gritAt(vec2 pt,float count){
      vec3 v=fract(vec3(pt,count)*vec3(.1031,.103,.0973));
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z)-.5;
    }
    void main(){
      if(dot(clipPlane,vec4(w,1.))<0.)discard;
      float frame=floor(time*10.);
      vec2 uv=st+vec2(.00155*sin(frame*27.3),.00275*sin(frame*47.));
      vec2 q=st-.5;
      uv+=q*dot(q,q)*.036;
      float gray=texture2D(reel,uv).r;
      vec2 px=vec2(.0062,.0083);
      float veil=(texture2D(reel,uv+px).r+texture2D(reel,uv-px).r+
                  texture2D(reel,uv+vec2(px.x,-px.y)).r+texture2D(reel,uv+vec2(-px.x,px.y)).r)*.25;
      gray=mix(gray,veil,.42)+.09*max(0.,veil-.42);
      vec2 screen=st*vec2(412.,309.);
      float grit=gritAt(floor(screen),frame);
      float grain=gritAt(floor(screen*1.81),frame+14.);
      float hair=fract(uv.x*4.7+.017*sin(frame*.38)+.005*sin(uv.y*8.+frame*.2));
      float scratch=(1.-smoothstep(.002,.009,abs(hair-.35)))*
                    smoothstep(.34,.9,sin(floor(uv.x*4.7)*8.+frame*.32+uv.y*3.));
      vec2 fleck=uv*vec2(95.,70.)+vec2(0.,frame*2.);
      float dirt=step(.9989,fract(sin(dot(floor(fleck),vec2(9.12,3.66))+frame)*241.));
      dirt*=1.-smoothstep(.03,.32,length(fract(fleck)-.5));
      float light=.82+.027*sin(frame*3.4)+.018*cos(frame*1.29);
      gray=(gray*light+.018)*(1.-.84*dot(q,q));
      gray+=(.143*grit+.105*grain+.19*scratch-.34*dirt)*smoothstep(.0,.11,gray);
      gl_FragColor=vec4(max(gray,0.)*vec3(1.,.965,.875),1.);
    }`,`varying vec2 st;varying vec3 w;void main(){st=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`);
  scene.add(basic(new T.PlaneGeometry(5.93,4.46),filmSurface,0,2.69,-5.016));
  const dust=[];
  for(let i=0;i<510;i++){
    const f=.06+.94*rand();
    dust.push((rand()-.5)*5.9*f,4.9-f*2.21+(rand()-.5)*4.44*f,4.91-9.93*f)
  }
  const motes=new T.BufferGeometry();
  motes.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  scene.add(new T.Points(motes,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`uniform float time;varying float f;void main(){vec3 p=position;
      f=.106+.082*sin(p.x*3.+time*.73);p.x+=.096*sin(time*.3+p.z);p.y+=.084*cos(time*.58+p.x);
      vec4 pt=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*pt;gl_PointSize=clamp(9./-pt.z,1.,2.6);}`,
    fragmentShader:`varying float f;void main(){gl_FragColor=vec4(.94,.92,.86,f);}` })));
}

// Only a seated observer can see the impossible rows. Choose a view of each
// person once, from the seat, never from the direction of the player's gaze.
if(id===9){
  const crowd=new T.Group(),presence={value:1};
  crowd.visible=false;scene.add(crowd);
  const perspective=`
    vec4 compressRows(vec3 p){
      float d=max(0.,p.z-3.05);
      if(d>0.){
        float depth=3.05+d/(1.+.51*d);
        p=cameraPosition+(p-cameraPosition)*((depth-cameraPosition.z)/(p.z-cameraPosition.z));
      }
      return projectionMatrix*viewMatrix*vec4(p,1.);
    }`;
  const upholstery=shader({presence},`
    varying vec3 cloth;uniform float presence;
    void main(){gl_FragColor=vec4(cloth*presence,1.);}`,perspective+`
    attribute vec3 tint;varying vec3 cloth;
    void main(){
      float key=max(dot(normal,vec3(.1,.57,-.8)),0.);
      cloth=tint*vec3(.8,.88,1.)*(.041+.185*key)*exp(-max(0.,position.z-3.)*.14);
      gl_Position=compressRows(position);
    }`);
  const sheets=[new T.Texture(),new T.Texture()];
  let available=false;
  const loaded=Promise.all(["assets/spectators.webp","assets/spectators2.webp"].map(async(src,i)=>{
    const image=await assetImage(src,'low');
    await idle();
    const atlas=sheets[i];
    atlas.image=image;atlas.flipY=false;atlas.needsUpdate=true;renderer.initTexture(atlas)
  })).then(()=>{available=true}).catch(e=>console.warn('Portraits',e));
  const portraits=shader({presence,lamp:{value:reelTexture},portraits:{value:sheets[0]},profiles:{value:sheets[1]}},`
    uniform sampler2D lamp,portraits,profiles;uniform float presence;
    varying vec2 crop,st;varying float intensity,sheet;
    void main(){
      // A single filtered lookup per spectator. Keep distant silhouettes
      // from smearing into the neighbouring cell of the contact sheet.
      vec2 face=(st-vec2(.5,.803))*vec2(3.3,4.1);
      float softness=1.74+.54*(1.-smoothstep(.41,1.12,length(face)));
      float footprint=1280.*max(length(dFdx(crop)),length(dFdy(crop)));
      float bias=clamp(softness-.48*log2(max(1.,footprint)),0.,softness);
      vec4 photo=sheet>.5?texture2D(profiles,crop,bias):texture2D(portraits,crop,bias);
      float edgeNoise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
      if(photo.a<.32+.33*edgeNoise)discard;
      // The brightest parts of the projector catch foreheads and hair.
      float beam=.75+.25*texture2D(lamp,vec2(.4,.48)).r;
      float bounce=(.53+.47*smoothstep(.12,.86,st.y))*smoothstep(.0,.13,st.y);
      vec3 skin=photo.rgb*vec3(.82,.89,1.)*beam*intensity*bounce;
      gl_FragColor=vec4((skin+.009*vec3(.73,.78,1.))*presence,1.);
    }`,perspective+`
    attribute vec4 place,frame,pose;attribute float shown;
    varying vec2 crop,st;varying float intensity,sheet;
    void main(){
      if(shown<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
      sheet=step(1.,frame.x);st=uv;crop=vec2(frame.x-sheet,frame.y)+frame.zw*vec2(uv.x,1.-uv.y);
      float side=(uv.x-.5)*pose.z;
      float crown=smoothstep(.56,.94,uv.y);
      float bow=.037*(1.-4.*(uv.x-.5)*(uv.x-.5));
      float depth=.13+.24*(1.-smoothstep(.04,.34,uv.y))+bow;
      vec3 p=place.xyz+vec3(-pose.x*side,.632+uv.y*place.w,pose.y*side-depth);
      p.x+=pose.w*crown;
      intensity=(.48+.08*sin(place.x*12.+place.z*17.))*exp(-max(0.,p.z-3.)*.19);
      gl_Position=compressRows(p);
    }`);
  // Pixel rectangles exclude shoulders and hair belonging to adjacent cells.
  const frames=[[7,15,334,409],[348,12,630,410],[649,5,973,408],[987,7,1284,408],
    [16,417,313,822],[325,417,652,822],[661,414,957,822],[968,417,1290,821],
    [4,835,337,1218],[342,833,641,1218],[647,833,958,1218],[966,836,1288,1218],
    [9,17,321,427],[327,14,640,427],[648,16,921,427],[930,18,1252,427],
    [6,438,317,844],[320,441,629,844],[634,439,947,844],[949,437,1248,844],
    [3,858,326,1253],[331,853,606,1253],[619,854,922,1253],[936,854,1253,1253]];
  const cap=64,rows=new T.InstancedBufferGeometry(),panel=new T.PlaneGeometry(1,1,6,8);
  rows.setIndex(panel.index);
  for(const key of ['position','uv'])rows.setAttribute(key,panel.attributes[key]);
  function attribute(key,n){
    const att=new T.InstancedBufferAttribute(new Float32Array(cap*n),n);
    rows.setAttribute(key,att);return att
  }
  const places=attribute('place',4),rects=attribute('frame',4),poses=attribute('pose',4),shown=attribute('shown',1);
  rows.instanceCount=cap;
  const audience=basic(rows,portraits);audience.frustumCulled=false;crowd.add(audience);
  // Seat cushions hide the top of the shins. The hem continues below the
  // photographic crop so the end of a cutout is never exposed across the aisle.
  const legs=new T.InstancedMesh(new T.SphereGeometry(1,8,6),shader({presence},`
    varying float shade;uniform float presence;
    void main(){gl_FragColor=vec4(vec3(.032,.034,.045)*presence*shade,1.);}`,perspective+`
    varying float shade;
    void main(){
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      shade=(.62+.35*normal.y-.23*normal.z)*exp(-max(0.,p.z-3.)*.15);
      gl_Position=compressRows(p);
    }`),cap*2);
  legs.frustumCulled=false;legs.count=0;crowd.add(legs);
  const legPose=new T.Matrix4();
  function placeLegs(){
    let count=0;
    for(const m of all)if(m.person.visible){
      for(const s of [-1,1]){
        legPose.makeScale(.113,.376,.144).setPosition(m.chest.x+s*.121,m.chest.y-.611,m.chest.z-.21);
        legs.setMatrixAt(count++,legPose)
      }
    }
    legs.count=count;legs.instanceMatrix.needsUpdate=true
  }
  const ranks=[],all=[];
  const chairBack=fillet(.825,.757,.201,.094,3);
  for(let row=0;row<9;row++){
    const extra=row>=4,rack=new T.Group();
    const members=[];
    crowd.add(rack);
    const benches=batch();
    const slots=extra?8:6;
    for(let j=0;j<slots;j++){
      const i=row*11+j*7;
      const actual=extra?null:effects.seats[row*6+j];
      const X=extra?(j-3.5)*.91+(row%2?.139:-.139):actual.eye.x;
      const Y=extra?.877+(row-4)*.415:actual.eye.y-1.285;
      const Z=extra?3.8+(row-4)*1.24:actual.eye.z+.126;
      if(extra){
        benches.add(chairBack,X,Y+.837,Z+.237,1,1,1,'781a26',0,-.11);
        benches.add(cube,X,Y+.47,Z,.80,.27,.78,'52101d',0);
        benches.add(cube,X,Y+.195,Z,.91,.39,.76,'20171a',0);
        benches.add(cube,X+.429,Y+.65,Z-.048,.071,.26,.69,'452027',0)
      }
      const h=.92+.054*Math.sin(i*13.81),lean=.046*Math.sin(i*4.79);
      const head=v(X+lean,Y+.632+h*.83,Z-.154),chest=v(X,Y+1.033,Z-.154);
      const box=new T.Box3(v(X-.45,Y,Z-.73),v(X+.45,Y+1.76,Z+.23));
      const member={row,j,index:all.length,person:{visible:false},head,chest,box,out:false,seen:false};
      places.setXYZW(member.index,X,Y,Z,h);
      members.push(member);all.push(member)
    }
    if(extra)rack.add(benches.finish(upholstery));
    ranks.push({row,rack,members})
  }
  const direction=v(),ray=new T.Ray(),delta=v(),view=new T.Frustum(),matrix=new T.Matrix4();
  let current=null,watched=0,refill=0,ready=false;
  function prepare(seat){
    for(const m of all){
      if(m.row<=seat.row)continue;
      const x=m.chest.x-seat.eye.x,z=m.chest.z-seat.eye.z;
      const angle=Math.atan2(x,z);
      // Relative bearing to the screen centre, distinct from the seat bearing.
      const bearing=angle-Math.atan2(m.chest.x,m.chest.z+5);
      const side=Math.abs(bearing)>.47;
      const pick=(m.j*5+(m.row%2)*6+Math.floor(m.row/2)*4+seat.column)%12;
      const id=Math.abs(bearing)>1.1?20+(m.j+m.row*3)%4:
        side?[16,9,18,11,17,8,19,10][(m.j+3*m.row)%8]:[0,13,3,5,14,2,4,15,1,7,12,6][pick];
      const [l,t,r,b]=frames[id],flip=side&&bearing<0;
      const w=(r-l)/(b-t)*(side?.952:.856),W=id>=12?1254:1290,H=id>=12?1254:1219;
      const k=m.index;
      rects.setXYZW(k,(id>=12?1:0)+(flip?r:l)/W,t/H,(flip?l-r:r-l)/W,(b-t)/H);
      poses.setXYZW(k,Math.cos(angle),Math.sin(angle),w,m.head.x-m.chest.x)
    }
    rects.needsUpdate=poses.needsUpdate=true
  }
  function clear(){
    current=null;watched=refill=0;ready=false;
    crowd.visible=false;presence.value=1;
    shown.array.fill(0);shown.needsUpdate=true;
    for(const m of all){m.out=m.seen=m.person.visible=false}
  }
  function aimAtScreen(){
    if(direction.z>=0)return false;
    const p=camera.position,k=(-5.016-p.z)/direction.z;
    return Math.abs(p.x+k*direction.x)<2.965&&Math.abs(p.y+k*direction.y-2.69)<1.93
  }
  function centered(pt,radius){
    const d=delta.subVectors(pt,camera.position).dot(direction);
    return d>0&&ray.distanceSqToPoint(pt)<(radius+.019*d)**2
  }
  function update(dt){
    if(room!==9||!occupied||occupied.phase==='sit'){if(current)clear();return}
    if(occupied.phase==='rise'){
      presence.value=clamp(1-occupied.elapsed/.2,0,1);
      if(presence.value===0)crowd.visible=false;
      return
    }
    if(occupied!==current){clear();current=occupied;prepare(current.seat)}
    camera.getWorldDirection(direction);
    const watching=aimAtScreen()&&filmPlaying()&&!document.hidden;
    if(watching){
      watched+=dt;refill+=dt;
      if(watched>=6&&available)ready=true
    }else refill=0;
    if(!ready)return;
    crowd.visible=true;
    ray.set(camera.position,direction);
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let changed=false;
    for(const rank of ranks){
      rank.rack.visible=rank.row>current.seat.row;
      if(!rank.rack.visible)continue;
      for(const m of rank.members){
        const depth=delta.subVectors(m.head,camera.position).dot(direction);
        // No popping on the edge of a wide window: only fill an unseen seat.
        if(watching&&(!m.seen||refill>1.25)&&!view.intersectsBox(m.box)){
          m.seen=true;m.out=false
        }
        if(m.seen&&!m.out&&depth>0&&(centered(m.head,.14)||centered(m.chest,.202)))m.out=true;
        const visible=m.seen&&!m.out;
        if(visible!==m.person.visible){
          changed=true;m.person.visible=visible;shown.setX(m.index,visible?1:0);shown.needsUpdate=true
        }
      }
    }
    if(changed)placeLegs()
  }
  effects.audience={loaded,update,clear,members:all,get active(){return crowd.visible},get watched(){return watched}}
}

 if(id===7){
   buildScan(scene,u);
   path(-.05,0,8.90,2.76,cryptSlope);
   const exitFrame=doors[7][0];
   gate(exitFrame);
   // The last shelf faces inward, covering the open end of the photogrammetric cut.
   // No edits are made to the original wall or mosaic texture.
   const b=local(exitFrame.x,0,0,1);
   b(0,5,.68,18,19,.42,'150e0c',1);
   const colors=['6c3422','996544','412017','8f4824','253c30','63382a'];
   u.imprint.value=bindingsAtlas;
   for(let j=0;j<19;j++){
     const y=.02+j*.61;
     const spans=j<6?[[-6,-1.452],[1.452,6]]:[[-6,6]];
     for(const [l,r] of spans){
       b((l+r)/2,y,.156,r-l,.069,.592,'76452b',1);
       b((l+r)/2,y-.012,-.147,r-l,.011,.026,'bc8b49',4);
       for(let x=l;x<r-.095;){
         const dx=Math.min(.092+rand()*.168,r-x),h=.364+rand()*.177;
         b(x+dx/2,y+.036+h*.5,.142,dx-.01,h,.44+rand()*.078,colors[Math.floor(rand()*6)],9+Math.floor(rand()*24)/32);
         x+=dx
       }
     }
   }
   for(const s of [-1,1])for(let i=0;i<4;i++){
     const l=s*(1.486+i*1.168);
     b(l,5.52,.051,.105,11.32,.448,'452c20',1);
     b(l,5.52,-.179,.018,11.32,.032,'c8a364',4)
   }
   b(0,3.929,-.18,2.93,.547,.183,'321c13',1);
   plate(inscriptionMap('XIV'),4.105,3.929,0,1.58,.481,-PI/2);
   for(const s of [-1,1]){
     b(1.86*s,2.17,-.182,.239,.928,.276,'1a120c',1);
     b(1.86*s,2.17,-.355,.136,.74,.102,'ffdc9a',5);
     glow(3.921,2.17,s*1.86,2.75,'ff9f42',.75);
   }
   const fixed=a.finish(mat);scene.add(fixed);
   return {id,scene,fixed,u,nav,walls,sync,changes,items,sea,effects,doors:doors[id]}
 }
 if(id===1){
   const c='f6dbb5',edge='9b6b53';
   function stairs(x,z,endX,endZ,w,start,finish,count){
     const dx=endX-x,dz=endZ-z,dist=Math.abs(dx+dz),l=dist/count;
     path(x+dx*.5,z+dz*.5,dx?dist:w,dz?dist:w,(X,Z)=>start+(finish-start)*(dx?(X-x)/dx:(Z-z)/dz));
     for(let j=0;j<count;j++){
        const k=(j+.5)/count,h=start+(finish-start)*(j+1)/count,X=x+dx*k,Z=z+dz*k;
        box(X,h-.34,Z,dx?l+.002:w,.68,dz?l+.002:w,c);
        box(X,h+.006,Z,dx?.031:w,.014,dz?.031:w,edge);
        for(let sign of [-1,1]){
          const mx=X+(dx?0:(w*.5-.058)*sign),mz=Z+(dz?0:(w*.5-.058)*sign);
          box(mx,h+.023,mz,dx?l:.113,.086,dz?l:.113,'cb9661',4)
        }
     }
   }
   // The landing separates two versions of the same flight. Their walkable surfaces
   // and all connected thresholds must change together, never under the viewer.
   const ramps=[[],[]],flights=[];
   for(let state=0;state<2;state++){
     const y0=state*4.8,n=nav.length;
     const floor=group(()=>{
       slab(0,y0,6,3.5,6,c);stairs(0,3,0,-1,3.5,y0,2.4,13);
       stairs(1.75,4.7,6,4.7,2.75,y0,y0-1.6,10);slab(7,y0-1.6,4,2,4.15,c);
       for(let x of [-1.68,1.68])for(let j=0;j<13;j++){
          let t=(j+.5)/13;
          box(x,y0+(2.4-y0)*(j+1)/13+.019,3-4*t,.076,.042,.31,'ffdf99',5)
       }
     });
     floor.visible=!state;flights.push(floor);ramps[state]=nav.splice(n)
   }
   nav.push(...ramps[0]);
   slab(.85,2.4,-2.5,5.2,3,c);
   slab(-5.375,2.4,-2,7.25,2.62,c);

   stairs(2.13,-4,2.13,-8,2.62,2.4,4.4,12);slab(2.46,4.4,-9,3.92,2,c);
   const frames=[];
   for(const d of doors[1]){
     const m=group(()=>{
     const b=local(d.x,d.y,d.z,d.dir);
     b(0,3.96,0,3.28,.53,.56,'ffb199');
     for(let s of [-1,1])b(s*1.497,1.89,0,.46,3.83,.56,'ffc5aa');
     b(0,-6,0,3.2,11.95,.49,'e79983');
     b(0,4.27,0,3.75,.104,.796,'e8b771',4);
     b(0,4.405,0,3.513,.151,.735,'ffe8ce');
     b(0,4.51,0,3.29,.065,.64,'8f6736',4);
     for(let j of [-1,1]){
       b(j*1.612,1.89,-.31,.053,3.57,.103,'c9934c',4);
       b(j*1.564,.215,-.07,.382,.422,.728,'d5a16c');
     }
     gate(d)
     });frames.push(m)
   }
   // Only set the trap on an actual climb, with the entire changed half behind us.
   let armed=false;
   function fold(state){
      nav.splice(0,4,...ramps[+state]);
      flights[0].visible=!state;flights[1].visible=state;
      for(const i of [0,2]){
        const d=doors[1][i];d.y=(i===0?0:-1.6)+(state?4.8:0);
        frames[i].position.y=state?4.8:0;d.mesh.position.y=d.y+DH/2
      }
      armed=false
   }
   const region=new T.Box3(v(-1.8,-8,-1),v(8.5,9.14,9.4));
   changes.push({step:()=>{
      if(z>1.4&&z<3.22&&Math.abs(x)<1.68)armed=true;
      if(armed&&z< -1.25&&!frustum.intersectsBox(region))fold(!flights[1].visible)
   },restore:()=>fold(false)})

   // A curved triple arcade, built out of individually cut voussoirs.
   function arcade(x,z,rotation,bays,width,crown){
     const b=local(x,0,z,0);
     const co=Math.cos(rotation),si=Math.sin(rotation),r=width*.414;
     const cub=(l,h,d,sx,sy,sz,col,k=2)=>box(x+l*co+d*si,h,z-l*si+d*co,sx,sy,sz,col,k,0,rotation);
     for(let ij=0;ij<=bays;ij++){
       let l=(ij-bays/2)*width;
       cub(l,crown-15,0,width*.172,30,1.65,'d49d7a');
       cub(l,crown-.04,0,width*.216,.32,1.93,'ffe0b2');
       cub(l,crown-.39,0,width*.181,.203,1.73,'78534b');
       cub(l,crown-5,.845,.14,9,.04,'64484b');
       if(ij<bays){
         let X=l+width/2;
         put(new T.TorusGeometry(r+.14,.18,7,32,PI),x+X*co,crown,z-X*si,1,1,4.42,'ffe4bb',2,0,rotation);
         for(let i=0;i<19;i++){
           const a=PI*(i+.5)/19;
           const h=crown+Math.sin(a)*(r+.39),t=X+Math.cos(a)*(r+.39);
           box(x+t*co,h,z-t*si,.63,(r+.37)*.167,1.551,'dfad89',2,0,rotation,a)
         }
       }
     }
     cub(0,crown+r+.86,0,width*bays+.78,.49,1.9,'ffe1bb');
     cub(0,crown+r+.54,0,width*bays+.86,.104,2.05,'936b51')
   }
   arcade(0,-27,0,9,6.7,1.4);
   arcade(-20,0,PI*.5,7,5.651,7.7);
   arcade(24,0,-PI*.5,8,6.18,4.48);
   arcade(0,22,PI,8,5.67,.83);
   // A suspended brass observatory beyond the steps.
   const cx=-5.52,cy=6.98,cz=-11.48;
   for(let j=0;j<3;j++)ring(cx,cy,cz,3.92+j*.211,j===0?.104:.043,'ffc884',4,.23);
   for(let i=0;i<72;i++){
     const t=i*tau/72;
     box(cx+4.134*Math.cos(t)*.974,cy+4.134*Math.sin(t),cz-4.134*Math.cos(t)*.228,.36,i%6?.032:.09,.051,'fcd3a6',4,0,.23,t);
   }
   group(()=>{
     ring(0,0,0,3.69,.046,'e4ad5c',4,.68);
     ring(0,0,0,3.33,.04,'edb56f',4,-.91,.44);
     ring(0,0,0,2.66,.032,'edb56f',4,.1,1.26);
     dot(0,0,0,1.18,'e69751',4);dot(2.66,0,0,.289,'fff5ce',5)
   },(m,t)=>{m.position.set(cx,cy,cz);m.rotation.y=t*.17;m.rotation.z=.24*Math.sin(t*.32)});
   for(let j=0;j<60;j++){
     const ang=j*.148,h=.86+j*.211;
     const xx=cx+5.21*Math.cos(ang),zz=cz+5.21*Math.sin(ang);
     box(xx,h,zz,1.825,.197,.791,'f9ceaa',2,0,-ang);
     box(xx,h-.107,zz,1.73,.059,.711,'966346',4,0,-ang);
   }
   for(let j=0;j<6;j++)for(let i=0;i<27;i++){
     const a=i*.107+j*1.91,r=16+j*3.8;
     box(r*Math.sin(a),-6+j*2.3+i*.226,r*Math.cos(a),2.29,.234,r*.109,'d69c83',2,0,a)
   }
   for(let i=0;i<39;i++){
      const angle=i*2.4,rad=26+rand()*30,h=rand()*14-6;
      const X=Math.sin(angle)*rad,Z=Math.cos(angle)*rad;
      box(X,h-14,Z,2.17,28,2.09,'c38e74');
      box(X,h,Z,2.37,.32,2.42,'eec39c');
      if(i%4===0)balloon(X,h+2,Z,2.5,h)
   }
   for(let j of [-1,1])for(let i=0;i<3;i++){
     let x=j*(2.7+i*.17),z=i*2.76+.6;
     if(j>0&&i>0)continue;
     box(x,-5,z,.7,15,.68,'ffe2b6');
     for(const [y,w,d,c] of [[2.28,.781,.12,'ac7746'],[2.44,.884,.132,'ffdfac'],[2.58,.456,.11,'956245']])box(x,y,z,w,d,w,c);
     dot(x,2.856,z,.263,'ffeab6',5);glow(x,2.88,z,2.1,'ffd28a',.57)
   }
   for(let j of [-1,1]){
     const z=-2+j*1.225;
     for(let i=0;i<11;i++){
       const X=-8.37+i*.647;
       pipe(X,2.876,z,.029,.94,'be894f');
       pipe(X,2.528,z,.062,.221,'b18258')
     }
     rod(v(-8.45,3.35,z),v(-1.843,3.35,z),.039,'e3a963');
     rod(v(-8.45,2.69,z),v(-1.843,2.69,z),.018,'e3a963')
   }
   chair(-4.62,2.4,-2.84,1.26,'d1201a');balloon(-4.61,4.89,-2.85,1.25,3.4);block(-4.62,-2.84,.55,.56);
   // A distant column of steps shifts when hidden.
   const loop=group(()=>{for(let j=0;j<25;j++)box(.88*Math.cos(j*.24),j*.168,.88*Math.sin(j*.24),1.23,.135,.386,c,2,0,-j*.24)});
   loop.position.set(6,4,-5);
   changes.push({center:v(6,2,-5),radius:6.4,act:()=>{loop.position.y=loop.position.y===4?-4:4}})
 }
 if(id===2){
   path(0,0,18,16);
   box(0,-.32,0,18,.32,16,'5bbaba',3);box(0,5.12,0,18,.22,16,'76acbc',3);
   for(let [x,z,dir,l] of [[0,-8,0,18],[9,0,1,16],[0,8,2,18],[-9,0,3,16]])wall(x,0,z,dir,l,5.1,'84cbc1');
   function partition(x,z,w,d){
     box(x,2.43,z,w,5.24,d,'9eeee4',3);block(x,z,w,d);
     box(x,1.33,z,w+.013,.22,d+.013,'105974',3)
   }
   partition(-3.66,2.42,10.64,.85);partition(4.49,-3.27,8.99,.82);
   partition(-4.44,-5.62,.96,4.7);partition(5.7,5.19,.8,5.6);
   for(let x of [-7,-2.9,2.8,7.4])for(let z of [-5.79,-.45,5.34])partition(x,z,.73,.73);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     box(i*5,4.92,j*5,2.6,.18,.72,'13494a',1);
     for(let s of [-1,1])box(i*5,4.814,j*5+s*.186,2.5,.058,.126,'c5ffff',5);
     glow(i*5,4.61,j*5,5,'63ffff',.63);
   }
   for(let i=0;i<3;i++)pipe(8.42-i*.338,4.38,0,.106,16,'8e383a',2,PI/2);
   for(const [x,z] of [[0,3],[-1,-3.77],[6,2]]){
     for(let j of [-1,1])pipe(x+j*.38,1.77,z,.054,3.88,'c6cec8',4);
     for(let j=0;j<11;j++)pipe(x,j*.327+.21,z,.04,.8,'c3cccc',4,0,PI/2);
     block(x,z,.83,.11)
   }
   for(let i=0;i<4;i++){
     const x=2+i*.8,z=.52+Math.sin(i*3);
     group(()=>{ring(0,0,0,.366,.099,'ff4a13',2,0,PI/2);for(let j of [-1,1])pipe(.366*j,0,0,.106,.119,'fdf1d2',2,PI/2)},(m,t)=>{
       m.position.set(x,.105+.039*Math.sin(t+i),z);m.rotation.z=.157*Math.sin(t+i)
     })
   }
   balloon(3.88,2.24,3.5);
   const cerulean='22628a',enamel='dcd8b7',railing='d1c8b3';
   // Numbered bays recur in the station's signage.
   const idPlate=inscriptionMap('B 07','#ede6c8','#0a3646');
   const depthMark=inscriptionMap('3,80 m','#132c39','#dedfbe');
   const vent=printMap(384,384,(g,w,h)=>{
     g.fillStyle='#526968';g.fillRect(0,0,w,h);
     for(let i=1;i<22;i++){
       g.fillStyle='#13282b';g.fillRect(13,i*16,358,10);
       g.fillStyle='#b2ab8e';g.fillRect(13,i*16+10,358,3)
     }
     g.fillStyle='#889593';for(let i=1;i<=3;i++)g.fillRect(95*i,0,7,384)
   });
   for(const [sx,sz,angle] of [[-1.8,2.855,0],[1.846,-3.694,PI],[5.278,3.9,-PI/2],[-8.986,-1,PI/2]]){
     plate(idPlate,sx,2.59,sz,1.59,.52,angle);
     plate(depthMark,sx,1.05,sz,.793,.252,angle);
     plate(vent,sx,3.95,sz,.87,.64,angle);
   }
   for(const [X,Z,num] of [[2.8,5.34,'07'],[-2.9,5.34,'08'],[2.8,-.45,'06'],[7.4,-.45,'05'],[-7,-.45,'03'],[-2.9,-5.79,'02']]){
     const enamelMark=printMap(256,384,(g,w,h)=>{
       g.fillStyle='#123643';g.fillRect(0,0,w,h);
       g.fillStyle='#ebdbac';g.font='bold 154px Helvetica';g.textAlign='center';g.fillText(num,128,292);
       seal(g,128,88,59,'#dbc498');
       g.fillRect(18,337,219,7)
     });
     for(const sign of [-1,1]){
       plate(enamelMark,X,2.07,Z+sign*.373,.435,.652,sign<0?PI:0);
       plate(enamelMark,X+sign*.373,2.07,Z,.435,.652,sign*PI/2);
     }
     for(let y of [.33,1.52,4.57])box(X,y,Z,.795,y===4.57?.156:.046,.795,cerulean,3);
     box(X,4.84,Z,1.12,.28,1.12,'598686',3)
   }
   // Pressure pipes, bolted flanges and warm inspection lamps.
   for(let col of [-7.43,-2.83,2.82,7.35]){
     box(col,4.85,0,.37,.36,16,'457b80',3);
     for(let h=0;h<2;h++){
       const x=col+.47+h*.249;
       pipe(x,4.51,0,.103,16,h===0?'c09142':'517b81',h===0?4:2,PI/2);
       for(let i=0;i<8;i++)pipe(x,4.51,-7.04+2*i,.142,.086,'6d7371',4,PI/2)
     }
   }
   for(let zz of [-6.48,-3.42,.43,4.25,7.72]){
     box(0,4.91,zz,18,.218,.17,'699fa2',3);
     for(let x of [-4.94,.04,5.1])box(x,4.76,zz,1.01,.06,.254,'eedc9f',5)
   }
   for(let [x,z] of [[1.27,2.963],[4.83,-2.748],[-3.77,-4.72],[-6.8,.34]]){
     box(x,2.61,z,.374,.81,.156,'273e42',2);
     pipe(x,2.61,z+.108,.11,.571,'ffd08f',5);
     for(let j=-3;j<=3;j++)pipe(x,2.61+j*.098,z+.108,.134,.019,'7c6234',4);
     glow(x,2.61,z+.244,3.05,'ff9f48',.96)
   }
   // Brass rungs turn back into the masonry.
   for(const [x,z] of [[0,3],[-1,-3.77],[6,2]]){
     for(const s of [-1,1]){
       const px=x+s*.38;
       rod(v(px,3.69,z),v(px,4.1,z),.054,railing);
       const toward=x===0?-1:1;
       rod(v(px,4.1,z),v(px,4.1,z+toward*.48),.054,railing);
       dot(px,4.1,z,.062,railing,4);
       for(const h of [.17,3.61])pipe(px,h,z,.084,.055,railing,4)
     }
   }
   const rippleCenters=Array.from({length:5},()=>new T.Vector3(0,0,-100));
   let stepAt=0,foot=0;
   sync.push(t=>{
     if(room!==2)return;
     const prev=rippleCenters[(foot+4)%5];
     if(t-stepAt>.205&&Math.hypot(x-prev.x,z-prev.y)>.42){
       rippleCenters[foot].set(x+Math.cos(yaw)*.127*(foot%2?1:-1),z,t);
       foot=(foot+1)%5;stepAt=t
     }
   })
   const poolU={...u,deep:{value:null},hasDeep:{value:0},flood:effects.flood,impact:effects.impact,stepsAt:{value:rippleCenters},res:{value:new T.Vector2()},mirror:{value:null},reflecting:{value:0}};
   sea=basic(new T.PlaneGeometry(18,16),shader(poolU,common+`
   uniform sampler2D deep;uniform float hasDeep,flood;uniform vec3 impact;
   uniform vec3 stepsAt[5];uniform vec2 res;uniform sampler2D mirror;uniform float reflecting;
   void main(){
    if(dot(clipPlane,vec4(w,1.))<0.)discard;
    vec2 uv=gl_FragCoord.xy/res;
    vec2 p=w.xz*vec2(4.,8.);
    vec2 wave=texture2D(tex,(p+time*.54)/512.).rg*.52+texture2D(tex,(2.7*p-time*.71)/512.).rg*.28+texture2D(tex,(p*6.+time)/512.).rg*.2-.5;
    float foam=0.;
    for(int j=0;j<5;j++){
      vec2 delta=w.xz-stepsAt[j].xy;
      float span=time-stepsAt[j].z;
      float r=length(delta),phase=r-1.45*span;
      float front=sin(phase*25.)*exp(-abs(phase)*6.-span*.84)*smoothstep(.0,.1,r);
      wave+=delta/max(.001,r)*front;
      foam+=max(front,0.);
    }
    float fres=pow(1.-abs(normalize(cameraPosition-w).y),2.);
    float shimmer=fb(p*.55+wave);
    vec3 c=mix(vec3(.007,.080,.125),vec3(.09,.47,.453),shimmer);
    if(reflecting>.5){
      vec2 distorted=clamp(uv+wave*vec2(.025,.079),.001,.999);
      vec3 reflected=texture2D(mirror,distorted).rgb;
      c=mix(c,reflected,.31+.63*fres);
    }
    if(hasDeep>.5){
      float age=clamp((time-impact.z)/3.6,0.,1.);
      float size=3.65*pow(max(sin(age*3.14159),0.),.63);
      float rad=max(size-length(w.xz-impact.xy),flood*18.-distance(w.xz,vec2(1.21,3.19)));
      rad+=(shimmer-.5)*.31;
      vec3 shaft=texture2D(deep,clamp(uv+wave*vec2(.014,.031),.001,.999)).rgb;
      c=mix(c,shaft*vec3(1.28,1.23,1.13)+vec3(.0,.039,.056),.91*smoothstep(-.1,.2,rad));
      c+=vec3(.32,.87,.87)*exp(-abs(rad)*11.);
    }
    c+=foam*vec3(.064,.23,.22);
    c+=vec3(.20,.47,.49)*smoothstep(.68,.79,shimmer);
    gl_FragColor=vec4(c+grain()*.019,1.);
   }`));
   sea.rotation.x=-PI/2;scene.add(sea)
 }
 if(id===3){
   slab(0,0,0,16,16,'975632',1);
   for(let j=0;j<4;j++)wall(sides[j][0]*8,0,sides[j][1]*8,j,16,18,'482120');
   const colors=['6b321f','ca8437','ae4832','ab8544','8a3421','35615a','836858','c9a358','542c28'];
   // Bindings share a printed atlas. Each cuboid carries its own spine coordinates.
   const binding=printMap(1536,1536,(ctx,w,h)=>{
     const names=['ESPEJOS','EL OTRO','GINEBRA','FERVOR','BABEL','MEMORIA','LUNA','EL SUR','TIEMPO','LIBROS','ARENA','FICCIONES'];
     for(let i=0;i<24;i++){
       ctx.save();ctx.translate((i%8)*192,1024-Math.floor(i/8)*512);
       ctx.fillStyle='#a00000';ctx.fillRect(0,0,192,512);
       ctx.fillStyle='#fa0000';
       for(const y of [18,24,53,170,175,397,438,484,491])ctx.fillRect(9,y,174,y===397?9:3);
       ctx.strokeStyle='#ff0000';ctx.lineWidth=2;ctx.strokeRect(13,33,166,438);
       ctx.fillStyle='#4a0000';ctx.fillRect(18,66,156,91);
       ctx.fillStyle='#ff0000';ctx.textAlign='center';ctx.font='bold 29px Times New Roman';ctx.fillText(names[i%12],96,121,146);
       if(i%3===0)seal(ctx,96,278,59,'#ff0000');
       else if(i%3===1){ctx.font='58px Times New Roman';ctx.fillText(['IV','VI','I','XV'][i%4],96,302)}
       else for(let j=0;j<5;j++){ctx.strokeRect(24,212+j*25,144,14)}
       ctx.font='bold 22px Times New Roman';ctx.fillText(String(302+i),96,429);ctx.restore()
     }
   });
   u.imprint.value=binding;bindingsAtlas=binding;
   box(0,17.87,0,16,.5,16,'221c23');
   const labels=['I','II','III','IV','V','VI'];
   let shelfId=0;
   const pageInk=printMap(512,768,(ctx,w,h)=>{
     ctx.fillStyle='#ddbd90';ctx.fillRect(0,0,w,h);
     ctx.fillStyle='#39261b';
     seal(ctx,256,169,78,'#813923');
     for(let j=0;j<23;j++)for(let i=0;i<9;i++)ctx.fillRect(62+i*44,323+j*15,10+(i*17+j*13)%32,4)
   });
   for(let i=-3;i<=3;i++){
     box(i*2.3,11.92,0,.218,.46,15.96,'542516',1);box(0,12.37,i*2.3,15.96,.46,.217,'49251d',1);
   }
   for(let line of [-5.32,-2.68]){
     for(let j=0;j<12;j++){
       box(line,.009,7.62-j*.65,.19,.018,.632,'b58043',1);
       box(line,.022,7.62-j*.65,.081,.015,.18,'432023',1,0,.7854);
     }
   }
   for(let j=0;j<15;j++)plate(pageInk,-4.03+Math.cos(j*1.7)*.67,.026+j*.002,2.24+Math.sin(j*2.1)*1.04,.28,.42,j*.77,-PI/2);
   // A rail carries a wheeled ladder just off the clear center of the aisle.
   for(const z of [2.18,3.05]){
     rod(v(-5.5,.024,z),v(-6.28,5.43,z),.053,'a0502b',1);
     pipe(-5.5,.088,z,.09,.057,'bd9c55',4,PI/2);
     ring(-6.246,5.43,z,.111,.027,'b09a65');
   }
   pipe(-6.246,5.43,.47,.033,13.83,'b09a65',4,PI/2);
   for(let j=1;j<=14;j++)box(-5.5-j*.051,.36*j,2.615,.176,.067,.90,'a87944',1);
   block(-5.91,2.615,.86,.95);

   for(let h of [3.62,7.56,11.48]){
     for(let q of [-1,1]){
       const col=-4.3+q*1.964;
       box(col,h,.903,.18,.304,13.47,'61381c',1);
       pipe(col,h+.398,.903,.027,13.47,'bea56a',4,PI/2);
       for(let n=0;n<18;n++)pipe(col,h+.24,-5.36+n*.737,.018,.42,'b3854c')
     }
   }
   function stamp(x,z,w,d,marker){
     const hr=w>d;
     for(let s of [-1,1]){
       const sideX=x+(hr?0:s*(w/2+.159)),sideZ=z+(hr?s*(d/2+.159):0);
       for(let yy of [3.016,6.95]){
         box(sideX,yy,sideZ,hr?1.12:.071,.461,hr?.071:1.12,'bf9351',4);
         plate(marker,sideX+(hr?0:.039*s),yy,sideZ+(hr?.039*s:0),1.067,.412,hr?(s>0?0:PI):s*PI/2)
       }
     }
   }

   function shelf(x,z,w,d){
     const idx=shelfId++;
     stamp(x,z,w,d,inscriptionMap(labels[idx],'#eac58e','#272023'));
     block(x,z,w,d);
     box(x,6,z,w,12,d,'31151a',1);
     const len=Math.max(w,d),hor=w>d;
     for(let j=0;j<18;j++){
       const y=.1+j*.656;
       box(x,y,z,w+.221,.094,d+.221,'985632',1);
       for(let i=0;i<len-.2;){
         let dx=.078+rand()*.154,h=.33+rand()*.22,p=i+dx/2-len/2;
         box(x+(hor?p:0),y+.052+h/2,z+(hor?0:p),hor?dx-.015:w+.111,h,hor?d+.111:dx-.015,colors[Math.floor(rand()*9)],9+Math.floor(rand()*24)/32);
         if(rand()<.2&&j<7)box(x+(hor?p:0),y+.15,z+(hor?0:p),hor?dx:w+.12,.024,hor?d+.12:dx,'e4b96e',4);
         i+=dx
       }
     }
     for(let i=0;i<=4;i++){
       const p=(i/4-.5)*len;
       box(x+(hor?p:0),6,z+(hor?0:p),hor?.09:w+.154,12,hor?d+.154:.09,'774021',1)
     }
   }
   shelf(-6.98,.5,1,14);shelf(-1.79,4.52,1.12,6.9);shelf(2,1.43,7.95,1.1);
   shelf(1.9,-2.62,1.09,7.42);shelf(-2,-4.8,4.82,1.02);shelf(7.42,-3.4,1,9.12);
   for(let x of [-4,0,4])for(let z of [-4,0,4]){
     pipe(x,9,z,.015,11,'b49b68');
     put(new T.CylinderGeometry(.192,.544,.29,36),x,3.756,z,1,1,1,'196058',2);
     ring(x,3.605,z,.538,.026,'dcaf5c',4,0,PI/2);
     pipe(x,3.93,z,.096,.18,'dbad66');
     for(let j of [-1,1])pipe(x+.349*j,3.49,z,.014,.25,'d39e66');


     dot(x,3.47,z,.237,'ffdda1',5);glow(x,3.47,z,3,'ffa832',.76);
     ring(x,3.45,z,.427,.02,'e5b462',4,0,PI/2)
   }
   group(()=>{for(let i=0;i<240;i++){
     let x=rand()*14-7,z=rand()*14-7;
     box(x,rand()*10+2.47,z,.28,.009,.39,'ffdb95',2,rand()*3,rand(),rand())
   }},(m,t)=>{m.rotation.y=.044*Math.sin(t*.46);m.position.y=.27*Math.sin(t*.65)});
   for(let j=0;j<5;j++)for(let i=0;i<4;i++)box(-4.32+j*.41,.03+i*.06,.3,.34,.057,.47,colors[i],1,0,rand());
   balloon(-4,2.52,-2.24);
   // One of two aisles seals itself once both ends are outside the view.
   const wallIndex=walls.length;
   block(-4.17,-2,4.26,.54);
   const unit=group(()=>{box(0,4,0,4.26,8,.54,'713c23',1);for(let j=0;j<14;j++){
      box(0,.27+j*.56,0,4.35,.064,.66,'d7974c',1);
      for(let k=0;k<19;k++){const h=.25+rand()*.214;box((k-9)*.22,.31+j*.56+h*.5,0,.19,h,.61,colors[Math.floor(rand()*9)],1)}
   }});
   unit.position.set(-4.17,0,-2);
   // A projecting folio disengages the automatic shelf and raises it.
   const folio=group(()=>{
     box(0,0,0,.18,.455,.255,'af160e',1);
     for(const side of [-1,1])for(const k of [.158,.184])
       box(0,side*k,.002,.19,.012,.267,'ffd78a',4);
     ring(0,0,.133,.052,.009,'ffd080',5);
     dot(0,0,.139,.019,'fff2b2',5)
   });
   unit.add(folio);folio.position.set(0,1.66,.415);
   const gleam=glow(0,0,0,.74,'ff7c29',.56);folio.add(gleam);gleam.position.z=.16;
   let opened=null;
   const restoreShelf=()=>{
     opened=null;unit.visible=true;unit.position.y=0;walls[wallIndex][0]=-4.17;folio.position.z=.415
   };
   changes.push({center:v(-4.17,3,-2),radius:4.7,restore:restoreShelf,act:()=>{
     if(opened!==null||Math.abs(z+2)<.91)return false;
     unit.visible=!unit.visible;walls[wallIndex][0]=unit.visible?-4.17:-40
   }});
   items.push({point:()=>v(-4.17,1.66,-1.45),enabled:()=>unit.visible&&opened===null&&z>-1.58&&x< -2.36,
     use:()=>{opened=time}});
   sync.push(t=>{
     if(opened===null)return;
     folio.position.z=.415+.17*clamp((t-opened)*5,0,1);
     const fraction=clamp((t-opened-.19)/1.28,0,1);
     unit.position.y=3.58*fraction*fraction*(3-2*fraction);
     if(unit.position.y>3.05)walls[wallIndex][0]=-40
   });
 }
 if(id===4){
   function cushionGeometry(sx,sy,sz,r){
     const geo=new T.BoxGeometry(sx,sy,sz,5,5,5),attrs=geo.attributes;
     const half=v(sx/2-r,sy/2-r,sz/2-r),neg=half.clone().negate();
     for(let i=0;i<attrs.position.count;i++){
       const a=v().fromBufferAttribute(attrs.position,i),b=a.clone().clamp(neg,half);
       const n=a.sub(b).normalize();b.addScaledVector(n,r);
       attrs.normal.setXYZ(i,n.x,n.y,n.z);attrs.position.setXYZ(i,b.x,b.y,b.z)
     }
     return geo
   }
   const pad=cushionGeometry(.66,.98,.216,.102),lower=cushionGeometry(.65,.262,.54,.094);
   // Auditorium with a descending rake and two wings behind a suspended screen.
   path(0,5.28,12,7.44,(x,z)=>clamp((z-1.56)/.565,0,12)*.175);
   path(0,-3.72,12,10.56);
   box(0,-.21,-3.72,12,.42,10.56,'a4112d',1);
   for(let i=0;i<12;i++){
     const y=(i+1)*.175,z=1.56+(i+.5)*.565;
     box(0,y*.5,z,12,y,.566,'b01823',2);
     for(let s of [-1,1])box(s*1.26,y+.012,z,.066,.021,.54,'ffab45',5);
     if(i%2===0)for(let side of [-1,1])for(let j=0;j<5;j++){
       let x=side*(1.86+j*.78);
       put(lower,x,y+.35,z,1,1,1,'d61c30',2);
       put(pad,x,y+.622,z+.237,1,1,1,'97132b',2,.086);
       box(x,y+.936,z+.375,.158,.063,.012,'cc9659',4);
       for(let j=-1;j<=1;j++)box(x+j*.036,y+.937,z+.384,.009,.042,.005,'341d12');
       box(x,y+.36,z,.28,.72,.32,'461728');
       box(x+.36,y+.577,z,.106,.137,.68,'573729',1)
     }
   }
   box(0,1.04,8.666,12,2.12,.668,'ab1d1a');
   for(let s of [-1,1])block(s*3.38,4.66,4.36,6.99);
   wall(0,0,9,2,12,10,'5a1621');wall(0,0,-9,0,12,10,'46121a');
   for(let sign of [-1,1]){
     wall(sign*6,0,0,sign>0?1:3,18,10,'76182b');
     for(let j=0;j<72;j++){
       let z=j*.25-8.9;if(Math.abs(z+4)<1.65)continue;
       pipe(sign*5.91,5,z,.176,10,'b50e26',2)
     }
     for(let j=0;j<4;j++){
        let z=[-7.42,-.94,1.63,5.55][j];
        pipe(sign*5.68,3.48,z,.109,1.74,'ffb670',5);glow(sign*5.42,3.48,z,3.7,'ff7734',.88)
     }
   }
   // The Ministry's public auditorium. The lower lateral archways remain clear.
   const limestone='f5d9b4',patina='8f7350',ink='191920';
   for(const sign of [-1,1]){
     const sx=sign*5.42;
     box(sx,4.87,-8.51,.69,9.74,.67,limestone,8);
     box(sx,.56,-8.33,.84,1.12,.88,ink);
     for(let j=-2;j<=2;j++)box(sx+j*.131,5.17,-8.145,.052,7.97,.08,patina,4);
     for(const z of [-6.36,-1.66,2.41,6.48]){
       const x=sign*5.53;
       const body=(z>0?1.74:0);
       box(x,4.86,z,.61,9.72,.73,limestone,8);
       box(x,.51+body,z,.72,1.02,.85,'271e21',1);
       box(x,1.04+body,z,.74,.071,.9,patina,4);
       box(x,9.25,z,.82,.82,.98,limestone,8);
       box(x,8.83,z,.86,.09,1.014,patina,4);
       box(sign*5.209,5.38,z,.048,6.85,.163,'241916',1);
       box(sign*5.173,5.38,z,.044,6.74,.061,'fbe3c1',5);
       for(let side of [-1,1])box(sign*5.201,5.4,z+side*.235,.085,6.76,.041,'9b7951',4);
       block(x,z,.68,.825);
       glow(sign*5.06,3.42,z,2.4,'ffcd76',.41)
     }
     for(const z of [-3.98,.33,4.4]){
       let cloth=basic(standard(),bannerShader,sign*5.39,6.59,z);
       cloth.scale.set(1.017,.748,.8);cloth.rotation.y=-sign*1.31;
       scene.add(cloth);
       box(5.38*sign,8.998,z,.137,.126,2.85,'cfa566',4,0,sign*.26);
       box(5.38*sign,4.209,z,.062,.061,2.42,'bd914a',4,0,sign*.26);
     }
     // Fluted stone wings and two monumental round-topped recesses.
     const tx=sign*3.274;
     box(tx,1.915,-8.84,3.28,3.83,.21,limestone,8);
     box(tx,1.02,-8.702,1.58,2.04,.086,ink,2);
     pipe(tx,2.03,-8.702,.789,.09,ink,2,PI/2);
     ring(tx,2.03,-8.612,.817,.026,patina);
     box(tx,1.034,-8.555,1.597,2.07,.038,ink,2);
     for(let j=-4;j<=4;j++)box(tx+j*.166,1.24,-8.522,.037,2.41,.07,'876e48',4);
     for(let s of [-1,1])box(tx+s*.817,1.02,-8.52,.052,2.04,.07,'c5a275',4);
     if(sign===1)for(const z of [-5.68,-1.38,2.84,6.99]){
       box(0,9.38,z,10.9,.46,.348,ink);
       box(0,9.125,z,10.91,.035,.093,'b99359',4)
     }
     for(let x of [1.43,1.49])box(sign*x,.016,-3.723,.026,.024,10.51,'d3a468',4);
     box(sign*3.456,.017,-4,3.912,.022,2.49,'65101e',2);
   }
   for(let j=-13;j<=13;j++)box(j*.35,9.535,-8.4,.22,.4,.24,'e6c79b',8);
   box(0,9.9,0,12,.34,18,'160b1b');
   box(0,6.52,8.765,3.22,.98,.46,'19191b');
   pipe(0,6.52,8.35,.234,.47,'302320',1,PI/2);
   pipe(0,6.52,8.104,.19,.06,'ffffee',5,PI/2);
   glow(0,6.52,8.01,4.62,'fff4de',.9);
   for(let s of [-1,1]){
     for(let j of [0,1,2]){
       box(s*(5.36-j*.148),9.38-j*.066,0,.063,.071,17.75,'e9ba76',4);
       box(s*(5.16-j*.137),6.52,-8.55,.042,5.79-j*.15,.068,'cb953b',4)
     }
     for(let j=0;j<4;j++){
       let z=[-7.42,-.94,1.63,5.55][j];
       box(s*5.74,3.48,z,.082,2.29,.399,'442822',1);
       for(let end of [-.92,.92])pipe(s*5.68,3.48+end,z,.14,.149,'e0a85c',4)
     }
   }
   for(let i=-4;i<=4;i++){
     box(0,9.66,i*1.94,11.98,.114,.22,'3d2226',1);
     for(let s of [-1,1])dot(s*4.27,9.51,i*1.94,.066,'ffbe63',5)
   }
   const eye=basic(new T.PlaneGeometry(9.41,5.25),shader({...u,negative:{value:negative},following:gaze.follow,gazeTime:gaze.clock,gazeAngle:gaze.angle,gazeDist:gaze.distance},retinal),0,6.52,-8.73);scene.add(eye);
   for(let x of [-4.77,4.77])box(x,6.52,-8.66,.11,5.52,.11,'dfb767',4);
   for(let h of [3.84,9.19])box(0,h,-8.66,9.64,.11,.11,'dfb767',4);

   balloon(-1.6,2.3,-2.6);
 }
 if(id===5){
   slab(0,0,0,4.5,22,'304147',1);
   wall(0,0,11,2,4.5,3.95,'818b86');wall(0,0,-11,0,4.5,3.95,'818b86');
   // The one red cushion marks the window that does not obey the city.
   const canvasArt=pictureTexture("assets/meninas.webp",map=>{
     u.imprint.value=map;u.picture.value=1
   });
   canvasArt.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   const inox='c5c4b4',enamel='adb4a9',gasket='171f23',gold='e5bc69';
   const pad=fillet(.818,.195,.552,.085),backrest=fillet(.226,.606,.55,.095);
   const map=printMap(1536,204,(ctx,w,h)=>{
     ctx.fillStyle='#e4d9b7';ctx.fillRect(0,0,w,h);
     ctx.fillStyle='#97241d';ctx.fillRect(0,0,189,h);
     ctx.fillStyle='#fff2d1';ctx.font='bold 88px Helvetica';ctx.fillText('XIV',24,115);
     ctx.font='bold 20px Helvetica';ctx.fillText('CIRCULAR',33,157);
     const names=['Retiro','Babel','Sur','Tigre','Ginebra','Babel','Retiro','Sur','Tigre','Retiro'];
     ctx.fillStyle='#ae3c25';ctx.fillRect(240,92,1240,12);
     ctx.textAlign='center';
     names.forEach((name,i)=>{
       const x=269+i*132;
       ctx.beginPath();ctx.arc(x,98,i===4?20:14,0,tau);ctx.fillStyle=i===4?'#d74b1c':'#f7ead4';ctx.fill();ctx.strokeStyle='#22232a';ctx.lineWidth=6;ctx.stroke();
       ctx.font='bold 29px Helvetica';ctx.fillStyle='#25333a';ctx.fillText(name,x,i%2?164:59)
     });
   });
   const announce=inscriptionMap('GINEBRA','#ffb257','#201816');
   const serial=inscriptionMap('XIV / 06','#d6c5a3','#263339');
   const roundel=printMap(512,512,(ctx,w,h)=>{
     ctx.fillStyle='#1b3539';ctx.fillRect(0,0,w,h);seal(ctx,256,256,152,'#dbc799')
   });
   box(0,3.88,0,4.5,.24,22,enamel);
   for(let s of [-1,1]){
     wall(s*2.25,0,0,s>0?1:3,22,3.9,'859997');
     for(let x of [.77,.82])box(s*x,.009,0,.018,.016,22,gold,4);
     box(s*1.087,.012,0,.156,.012,22,'212323',2);
     for(let n=0;n<7;n++){
       const a=(n+.5)*PI/14;
       box(s*(1.49+.753*Math.sin(a)),3.02+.746*Math.cos(a),0,.188,.052,22,'bac2bf',2,0,0,-s*a);
     }
     for(let i=0;i<9;i++){
       let z=i*2.38-9.52;
       box(s*1.1,3.69,z,.46,.076,2.341,'455456',1);
       for(let j=0;j<8;j++)box(s*(.908+j*.055),3.648,z,.021,.022,2.212,inox,4);
       if(s===1&&Math.abs(z-4)<2.11)continue;
       box(s*1.54,3.06,z,1.21,.078,2.357,'817a62',4);
       for(const x of [1.,1.31,1.63,1.91])pipe(x*s,3.16,z,.023,2.37,inox,4,PI/2);
       box(s*1.452,3.365,z-1.14,.065,.54,.067,inox,4);
       // Window trim, rubber seal and recessed destination strip.
       box(s*2.171,1.934,z,.107,1.958,2.196,gasket,2);
       box(s*2.087,1.926,z,.07,1.706,2.01,'ffffff',7);
       for(let sign of [-1,1]){
         box(s*2.04,1.926+sign*.861,z,.125,.049,2.12,inox,4);
         box(s*2.04,1.926,z+sign*1.027,.114,1.733,.036,inox,4);
         box(s*2.102,1.78,z+sign*1.139,.172,2.431,.043,enamel,2)
       }
       if(s===-1&&i===3){
         for(const side of [-1,1]){
           box(-2.034,1.926,z+side*.718,.046,1.704,.037,'412e22',1);
           box(-2.006,1.926,z+side*.704,.013,1.704,.009,'c69052',4)
         }
       }else box(s*2.03,2.438,z,.062,.048,2.01,'b0bcc1',4);
       box(s*1.982,1.016,z,.194,.076,2.21,inox,4);
       box(s*1.991,2.887,z,.102,.306,2.141,'243237',2);
       plate(i%3===1?map:serial,s*1.929,2.879,z,i%3===1?2.025:.83,.242,-s*PI/2);
       box(s*1.753,.239,z,.741,.384,2.33,'232e2e');
       box(s*1.73,.434,z,.879,.095,2.33,inox,4);
       for(let j=0;j<4;j++){
         const offset=z+(j-1.5)*.576,cloth=i===3&&j===2&&s===-1?'902619':'24636d';
         put(pad,s*1.697,.538,offset,1,1,1,cloth,2);
         put(backrest,s*1.962,.878,offset,1,1,1,cloth,2,0,0,-s*.09);
         for(let n=-1;n<=1;n++)box(s*1.842,.896,offset+n*.102,.009,.37,.008,'1a4247')
       }
       block(s*1.78,z,.95,2.25);
       pipe(s*1.267,1.87,z-1.163,.026,3.74,inox);
       for(let h of [.06,.43,2.96,3.65])pipe(s*1.267,h,z-1.163,.052,.074,'927c5f');
       rod(v(s*1.26,.84,z-1.163),v(s*2.012,.84,z-1.163),.034,inox);
       for(let k of [-1,1]){
         let zz=z+.59*k;
         pipe(s*1.02,2.975,zz,.056,.06,'403630',4,PI/2);
         group(()=>{
           box(0,-.169,0,.041,.341,.051,'7c5031',1);
           box(0,-.32,0,.059,.102,.084,gold,4);
           ring(0,-.493,0,.133,.024,'e6c688',2,PI/2)
         },(m,t)=>{m.position.set(s*1.02,2.97,zz);m.rotation.x=.095*Math.sin(t*2.03+zz*.21)+.034*Math.cos(t*2.76+zz*2.45);m.rotation.z=.033*Math.cos(t*1.69+zz)})
       }
     }
     pipe(s*1.02,2.974,0,.031,22,'d6bc8e',4,PI/2);
     for(let end of [-1,1])plate(roundel,s*1.847,1.92,end*10.77,.534,.534,end===1?PI:0);
   }
   // The side opening interrupts the luggage racks.
   for(const z of [2.42,5.58])box(2.056,1.817,z,.303,3.45,.273,'1c3033',1);
   const indicator=plate(announce,1.92,3.495,4,1.37,.42,-PI/2);
   const memoria=inscriptionMap('MEMORIA','#ffe2a2','#581615');
   // Enamel request stop button on the near jamb of the carriage side door.
   put(fillet(.091,.62,.272,.033),1.865,1.59,5.58,1,1,1,'b69661',4);
   box(1.817,1.59,5.58,.017,.554,.226,'261e1e',1);
   ring(1.795,1.57,5.58,.094,.014,'ffdc96',4,PI/2);
   for(const h of [1.38,1.8])for(const zz of [5.50,5.66])dot(1.802,h,zz,.012,gold);
   const stopKey=group(()=>{
     pipe(0,0,0,.08,.077,'d2140b',2,0,PI/2);
     ring(-.042,0,0,.061,.008,'ff4923',5,PI/2);
     pipe(-.046,0,0,.038,.008,'ff3417',5,0,PI/2)
   });
   const light=glow(1.708,1.57,5.58,.92,'ff3418',.61);
   const sideDoor=doors[id][2];
   let previous=sideDoor.base;
   items.push({point:()=>v(1.73,1.57,5.58),enabled:()=>x<1.81,use:()=>{
     if(sideDoor.to==='70')sideDoor.to=previous;
     else{previous=sideDoor.to;sideDoor.to='70'}
     sideDoor.pending=null
   }});
   sync.push(t=>{
     const changed=sideDoor.to==='70';
     indicator.material.uniforms.sheet.value=changed?memoria:announce;
     stopKey.position.set(changed?1.792:1.76,1.57,5.58);
     light.material.uniforms.amount.value=changed?.97:.47+.13*Math.sin(3*t)
   });
   for(let i=-4;i<=4;i++){
     box(0,3.712,i*2.45,.914,.138,2.32,'39423e');
     for(let sign of [-1,1]){
       box(sign*.225,3.635,i*2.45,.256,.045,2.183,'fff4cd',5);
       for(let h=0;h<4;h++)box(sign*.223,3.605,i*2.45+.54*h-.81,.342,.02,.016,'8e805c',4)
     }
     glow(0,3.51,i*2.45,2.78,'ffefc0',.27)
   }
   for(let z of [-7.77,.62,8.27]){
     box(0,3.174,z,1.63,.444,.135,'162328',2);
     for(let s of [-1,1]){
       plate(announce,0,3.174,z+s*.073,1.417,.391,s===1?0:PI);
       pipe(.66*s,3.558,z,.028,.35,inox)
     }
   }
   const luggage=group(()=>{
     for(let j=0;j<3;j++){
       box(0,.8+j*.29,0,.62,.27,1.1,['7b301e','553822','834635'][j],1);
       for(let sign of [-1,1])box(0,.8+j*.29,sign*.36,.65,.29,.04,'dfbd7a',4);
       box(-.325,.8+j*.29,0,.048,.07,.229,'ca9f5d',4)
     }
   });luggage.position.set(1.67,0,-4.7);
   for(let j=0;j<3;j++)balloon(-1.24,2.047+j*.12,2.21-j*.6,.9,.69);
 }
 if(id!==1)for(const d of doors[id])gate(d);
 const fixed=a.finish(mat);scene.add(fixed);
 if(id===0||id===1||id===6){
    const range=id===1?21:10,cam=new T.OrthographicCamera(-range,range,range,-range,.05,90);
    const l=id===1?v(-.78,.9,.48).normalize():v(-1,.49,-.41).normalize();
    u.L.value=l;cam.position.copy(l).multiplyScalar(40).add(v(0,2.5,0));cam.lookAt(0,2.5,0);cam.updateMatrixWorld();
    const depth=new T.WebGLRenderTarget(2048,2048);depth.depthTexture=new T.DepthTexture(2048,2048);
    const cast=new T.Scene();cast.add(fixed);cast.overrideMaterial=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
    renderer.setRenderTarget(depth);renderer.render(cast,cam);renderer.setRenderTarget(null);scene.add(fixed);
    u.shadowMap.value=depth.depthTexture;u.day.value=1;
    u.lightMatrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 }
 const dome=basic(new T.SphereGeometry(164,30,18),shader(u,common+'void main(){gl_FragColor=vec4(sky(normalize(w-cameraPosition))+.025*grain(),1.);}'));
 dome.renderOrder=3;scene.add(dome);
 const dust=new T.BufferGeometry(),loc=[];
 for(let i=0;i<690;i++)loc.push(rand()*16-8,rand()*9,rand()*18-9);
 dust.setAttribute('position',new T.Float32BufferAttribute(loc,3));
 const motes=new T.Points(dust,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`
 uniform float time;varying vec3 point;void main(){vec3 p=position;p.y+=.37*sin(time*.49+p.x);p.x+=.41*cos(time*.35+p.z);
 point=p;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(10./-m.z,1.,3.);}`,
 fragmentShader:`varying vec3 point;uniform vec4 clipPlane;void main(){if(dot(clipPlane,vec4(point,1.))<0.)discard;gl_FragColor=vec4(1.,.93,.71,.61*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`}));
 if(id!==9)scene.add(motes);
 return {id,scene,fixed,u,nav,walls,sync,changes,items,sea,effects,doors:doors[id]}
}

// Leave the walker's last valid foot position in the aisle. Only the head
// travels over the row boundary. The same path is clear when standing up.
let occupied=null;
function chooseSeat(){
  if(altitude>0||verticalSpeed!==0)return null;
  const from=camera.position,dir=camera.getWorldDirection(v());
  const ray=new T.Ray(from,dir);
  let hit=null,best=Infinity,near=null,score=Infinity;
  for(const seat of rooms[9].effects.seats){
    const offset=seat.aim.clone().sub(from);
    const d=offset.length();
    if(d>2.72)continue;
    for(const shape of seat.bounds){
      const pt=ray.intersectBox(shape,v());
      if(!pt)continue;
      const dist=from.distanceTo(pt);
      if(dist<best){hit=seat;best=dist}
    }
    // Small tolerance at a cushion's edge; never seize a seat while
    // looking over an entire row at the film.
    const miss=1-dir.dot(offset)/d;
    if(dir.y<-.085&&miss<.067&&miss+d*.013<score){
      score=miss+d*.013;near=seat
    }
  }
  return hit||near
}
function toggleSeat(){
  if(occupied){
    if(occupied.phase==='watch'){
      occupied.phase='rise';occupied.elapsed=0;
      occupied.duration=.91+occupied.distance*.22
    }
    return
  }
  const seat=chooseSeat();
  if(!seat)return;
  const start=camera.position.clone(),end=seat.eye;
  const distance=Math.hypot(start.x-end.x,start.z-end.z);
  const screen=v(0,2.69,-5.016).sub(end);
  const bearing=Math.atan2(-screen.x,-screen.z)-yaw;
  occupied={seat,start,head:start.clone(),distance,elapsed:0,duration:1.02+distance*.26,
    phase:'sit',dip:0,curtain:0,aim:true,
    yaw0:yaw,turn:Math.atan2(Math.sin(bearing),Math.cos(bearing)),
    pitch0:pitch,tilt:Math.atan2(screen.y,Math.hypot(screen.x,screen.z))-pitch};
  occupied.duration=Math.max(occupied.duration,.62+.389*Math.abs(occupied.turn));
  runSpeed=3.03
}
function settleSeat(dt){
  const s=occupied;
  if(s.phase==='watch')return;
  s.elapsed+=dt;
  const t=Math.min(1,s.elapsed/s.duration);
  const ease=(a,b)=>{
    const p=clamp((t-a)/(b-a),0,1);
    return p*p*p*(10+p*(-15+6*p))
  };
  const sitting=s.phase==='sit';
  const slide=sitting?ease(0,.74):1-ease(.29,1);
  const lower=sitting?ease(.29,.92):1-ease(.08,.73);
  const lean=sitting?ease(.17,.59)-ease(.59,.98):ease(0,.31)-ease(.31,.89);
  s.head.lerpVectors(s.start,s.seat.eye,slide);
  s.head.y=s.start.y+(s.seat.eye.y-s.start.y)*lower;
  // A small forward weight transfer and one soft compression into the cushion.
  s.head.z-=.152*lean;
  s.head.y-=sitting?.027*(ease(.71,.874)-ease(.874,1)):.021*lean;
  s.dip=-.049*lean;
  s.curtain=sitting?ease(.16,1):1-ease(0,.86);
  if(sitting&&s.aim){
    const turn=ease(.025,.92);
    yaw=s.yaw0+s.turn*turn;
    pitch=s.pitch0+s.tilt*turn
  }
  if(t===1){
    if(sitting){s.phase='watch';s.dip=0;s.curtain=1;s.head.copy(s.seat.eye)}
    else occupied=null
  }
}

let bindingsAtlas,readLastPage=false,reading=false;
const ending={visitedTomb:false,start:null,elapsed:0,frozen:false,hold:5.8,duration:22};
function beginEnding(){
 if(readLastPage&&room===0&&ending.start===null)ending.start=time
}
function decay(dt){
 if(ending.start===null)return;
 ending.elapsed+=dt;
 const elapsed=ending.elapsed-ending.hold;
 damage.value=clamp(elapsed/ending.duration,0,1);
 if(elapsed>=0)reading=false;
 if(damage.value===1&&!ending.frozen){
   ending.frozen=true;pressed.clear();stopMouse()
 }
}
let altitude=0,verticalSpeed=0,runSpeed=3.03;
const pole=PI/2-.0001;
// Fix the seed per room so the layout stays identical for every traversal
// order. Build visible rooms immediately and warm other rooms between frames.
const roomSeeds=[1151162426,1107104031,3215339248,2819360877,754892778,
  742753679,2654367834,1074852537,830669589,792410051];
const built=[],rooms=new Array(routes.length);
for(let id=0;id<routes.length;id++){
  Object.defineProperty(rooms,id,{configurable:true,enumerable:true,get(){
    if(id===7&&!bindingsAtlas)void rooms[3];
    const saved=seed;
    let result;
    try{seed=roomSeeds[id];result=build(id)}finally{seed=saved}
    Object.defineProperty(rooms,id,{value:result,enumerable:true});
    built.push(result);
    return result
  }})
}
let room=0,x=0,z=3.74,y=0,yaw=0,pitch=.209,walk=0,time=0,steps=0,trip=0,last=0,turn=0;
let stick=null,drag=null,fwd=0,strafe=0;
const pressed=new Set();
const eye=1.56;
const rts=[[],[],[]],mirrorRT=new T.WebGLRenderTarget(512,512);
const deepRT=new T.WebGLRenderTarget(512,512),deepCam=camera.clone();
const cams=[camera,camera.clone(),camera.clone(),camera.clone()];
const mistPalette=configs.map(c=>rgb(c[1]));
const dim=[.88,.46,.25];
let renderScale=1,slowFrames=0,goodFrames=0;
function tuneResolution(dt){
 if(!dt||dt>.16||ending.start!==null)return;
 // Hysteresis avoids repeatedly reallocating render targets around 60 Hz.
 slowFrames=dt>.021?slowFrames+1:Math.max(0,slowFrames-1);
 goodFrames=dt<.018?goodFrames+1:0;
 const lower=slowFrames>36&&renderScale>.69;
 const higher=goodFrames>480&&renderScale<1;
 if(lower||higher){
   renderScale=clamp(renderScale+(lower?-.16:.08),.68,1);
   slowFrames=goodFrames=0;resize()
 }
}
function size(rt,s){
 const w=Math.ceil(resolution.value.x*s),h=Math.ceil(resolution.value.y*s);
 rt.reuse=null;rt.setSize(w,h)
}
function resize(){
 const w=innerWidth,h=innerHeight;
 renderer.setPixelRatio(renderScale*Math.min(devicePixelRatio,1.55,Math.sqrt(2073600/(w*h))));
 renderer.setSize(w,h,false);renderer.getDrawingBufferSize(resolution.value);
 camera.aspect=w/h;camera.fov=clamp(2*Math.atan(1.07/camera.aspect)*180/PI,64,91);camera.updateProjectionMatrix();
 rts.forEach((list,i)=>list.forEach(rt=>size(rt,dim[i])));
 size(deepRT,.74);size(mirrorRT,.6);size(film,1);size(half,.25)
}
function rtFor(l,i){
 if(!rts[l][i]){const rt=new T.WebGLRenderTarget(512,512);size(rt,dim[l]);rts[l][i]=rt}
 return rts[l][i]
}
// Map a point from one threshold's local frame to the other, including height.
function transport(p,src,dst){
 const angle=dst.angle-src.angle+PI;
 const X=p.x-src.x,Z=p.z-src.z,co=Math.cos(angle),si=Math.sin(angle);
 return {x:dst.x+X*co+Z*si,z:dst.z-X*si+Z*co,y:dst.y+p.y-src.y,angle}
}
const reflected=new T.Matrix4().makeScale(1,-1,1);
const vp=new T.Matrix4(),frustum=new T.Frustum(),full=[0,0,1,1];
function aperture(d,cam,rect=full){
 if((d.x-cam.position.x)*d.dx+(d.z-cam.position.z)*d.dz<0)return null;
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 // Clip the ordered opening before dividing by w. A corner in front of
 // the near plane alone doesn't make a doorway behind the player visible.
 let poly=[[-W,0],[W,0],[W,DH],[-W,DH]].map(([l,h])=>
   new T.Vector4(d.x-d.dz*l,d.y+h,d.z+d.dx*l,1).applyMatrix4(vp));
 if(poly.every(p=>p.z< -p.w))return null;
 if(poly.some(p=>p.z< -p.w)){
   for(const side of [p=>p.w+p.z,p=>p.w+p.x,p=>p.w-p.x,p=>p.w+p.y,p=>p.w-p.y]){
     const next=[];
     let a=poly[poly.length-1],da=side(a);
     for(const b of poly){
       const db=side(b);
       if((da>=0)!==(db>=0))next.push(a.clone().lerp(b,da/(da-db)));
       if(db>=0)next.push(b);
       a=b;da=db
     }
     if(next.length<3)return null;
     poly=next
   }
 }
 let x1=1,y1=1,x2=0,y2=0;
 for(const p of poly){
   const x=.5+.5*p.x/p.w,y=.5+.5*p.y/p.w;
   x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)
 }
 const r=[Math.max(rect[0],x1-.004),Math.max(rect[1],y1-.004),Math.min(rect[2],x2+.004),Math.min(rect[3],y2+.004)];
 return r[0]<r[2]&&r[1]<r[3]?r:null
}
// Only reuse distant portal views and reflected floors while the camera is
// exactly stationary. A step or turn invalidates them before the next draw.
function reusable(rt,cam,key,interval){
 const cache=rt.reuse;
 if(!damage.value&&cache&&cache.key===key&&time>=cache.stamp&&
    time-cache.stamp<interval&&cache.pose.equals(cam.matrixWorld))return true;
 if(cache){cache.pose.copy(cam.matrixWorld);cache.stamp=time;cache.key=key}
 else rt.reuse={pose:cam.matrixWorld.clone(),stamp:time,key};
 return false
}
// The full camera frustum greatly overestimates what fits through a door.
// Intersect its screen-space crop with the ordinary clip volume for culling.
const visibleVolume=new T.Frustum(),toClip=new T.Matrix4(),subWindow=new T.Matrix4();
function volume(cam,crop=full){
  toClip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  if(crop!==full){
    const [l,b,r,t]=crop,w=r-l,h=t-b;
    subWindow.set(1/w,0,0,(1-l-r)/w,0,1/h,0,(1-t-b)/h,0,0,1,0,0,0,0,1);
    toClip.premultiply(subWindow)
  }
  return visibleVolume.setFromProjectionMatrix(toClip)
}
let frameSerial=0;
const masked=[];
function syncRoom(r){
  if(r.synced===frameSerial)return;
  r.synced=frameSerial;
  for(const update of r.sync)update(time)
}
function drawRoom(r,cam,crop=full){
  // Once geometry starts to warp, the original bounds can no longer cull it.
  const bounds=damage.value>.09?null:volume(cam,crop);
  r.fixed.select(bounds);
  if(r.id===7)selectScan(cam===camera?0:1,(crop[2]-crop[0])*(crop[3]-crop[1]),bounds);
  // A scissor clips pixels only. Also exclude the moving props, lights and
  // signs whose bounding spheres miss the actual portal, before submitting.
  if(bounds&&crop!==full)for(const obj of r.scene.children){
    if(!obj.visible||!obj.frustumCulled||!obj.geometry||obj.children.length)continue;
    obj.updateMatrixWorld();
    if(!bounds.intersectsObject(obj)){obj.visible=false;masked.push(obj)}
  }
  renderer.render(r.scene,cam);
  for(const obj of masked)obj.visible=true;
  masked.length=0
}
function render(index,level=0,entry=null,target=null,crop=full){
 const r=rooms[index],cam=cams[level],maps=[];
 syncRoom(r);

 let used=0;
 if(level<(damage.value>.7?1:3))for(let d of r.doors){
   // No portal pass for a doorway covered by both cinema drapes.
   if(entry===d||(index===9&&occupied?.curtain===1))continue;
   const rect=aperture(d,cam,crop);
   if(!rect)continue;
   let area=(rect[2]-rect[0])*(rect[3]-rect[1]);
   if((level===2&&area<.008)||(level===1&&area<.001))continue;
   const dst=door(d.to);
   if(dst.room===7&&level>0&&area<.005)continue;
   const other=cams[level+1],res=transport(cam.position,d,dst);
   other.copy(cam);other.position.set(res.x,res.y,res.z);other.rotation.set(cam.rotation.x,cam.rotation.y+res.angle,0,'YXZ');other.updateMatrixWorld();
   const rt=rtFor(level,used++);
   if(level!==0||area>.16||!reusable(rt,other,d.id+dst.id,.041)){
     if(level===0&&area>.16)rt.reuse=null;
     render(dst.room,level+1,dst,rt,rect)
   }
   maps.push([d,rt.texture])
 }
 const plane=r.u.clipPlane.value;
 if(entry)plane.set(-entry.dx,0,-entry.dz,entry.x*entry.dx+entry.z*entry.dz-.003);
 else plane.set(0,0,0,1);
 for(const d of r.doors){
   d.mesh.visible=d!==entry;const u=d.mesh.material.uniforms;
   u.nextView.value=null;u.onView.value=0;u.haze.value=mistPalette[+d.to[0]]
 }
 for(const [d,t] of maps){let u=d.mesh.material.uniforms;u.nextView.value=t;u.onView.value=1}
 if((index===0||index===5||index===6)&&level===0&&damage.value<.67){
    r.u.reflections.value=-1;
    mirror.copy(cam);mirror.matrixAutoUpdate=false;mirror.matrixWorldAutoUpdate=false;
    mirror.matrixWorld.multiplyMatrices(reflected,cam.matrixWorld);
    mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
    if(!reusable(mirrorRT,cam,index,.033)){
      renderer.setRenderTarget(mirrorRT);drawRoom(r,mirror)
    }
    r.u.mirrorFloor.value=mirrorRT.texture;r.u.reflections.value=1
 }
 if(r.sea){
    const s=r.sea.material.uniforms;
    if(level===0||level===1&&(crop[2]-crop[0])>.38){
     mirrorRT.reuse=null;r.sea.visible=false;
     mirror.copy(cam);mirror.matrixAutoUpdate=false;mirror.matrixWorldAutoUpdate=false;
     mirror.matrixWorld.multiplyMatrices(reflected,cam.matrixWorld);
     mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
     renderer.setRenderTarget(mirrorRT);drawRoom(r,mirror);
     r.sea.visible=true;s.mirror.value=mirrorRT.texture;s.reflecting.value=1
    }
    if(level===0&&(s.flood.value>0||time-s.impact.value.z<3.6)){
      const below=rooms[8],clip=below.u.clipPlane.value;
      const saved=clip.clone();
      deepCam.copy(cam);deepCam.position.sub(v(1.21,0,4.22)).multiplyScalar(.76);deepCam.updateMatrixWorld();
      clip.set(0,-1,0,-.36);
      for(const gate of below.doors)gate.mesh.visible=false;
      renderer.setRenderTarget(deepRT);syncRoom(below);drawRoom(below,deepCam);
      for(const gate of below.doors)gate.mesh.visible=true;
      clip.copy(saved);s.deep.value=deepRT.texture;s.hasDeep.value=1
    }
    s.res.value.set(target?target.width:resolution.value.x,target?target.height:resolution.value.y)
 }
 if(target){
    const w=target.width,h=target.height;
    target.scissorTest=true;target.scissor.set(Math.floor(crop[0]*w),Math.floor(crop[1]*h),Math.ceil((crop[2]-crop[0])*w)+1,Math.ceil((crop[3]-crop[1])*h)+1)
 }
 renderer.setRenderTarget(target);drawRoom(r,cam,crop);
 if(index===0||index===5||index===6){r.u.reflections.value=0;r.u.mirrorFloor.value=null}
 if(r.sea){let s=r.sea.material.uniforms;s.reflecting.value=0;s.mirror.value=null;s.hasDeep.value=0;s.deep.value=null}
 for(let d of r.doors){d.mesh.visible=true;d.mesh.material.uniforms.nextView.value=null}
}
function positionCamera(){
 if(occupied){
   camera.position.copy(occupied.head);
   camera.rotation.set(clamp(pitch+occupied.dip,-pole,pole),yaw,0,'YXZ');
   camera.updateMatrixWorld();
   return
 }
 camera.position.set(x,y+eye+altitude+.018*Math.sin(walk),z);
 for(const d of doors[room]){
    const dep=(d.x-x)*d.dx+(d.z-z)*d.dz;
    if(dep<.019&&dep>=0){camera.position.x-=d.dx*(.019-dep);camera.position.z-=d.dz*(.019-dep)}
 }
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
}
let previousRoom=null;
function show(){
 clock.value=time;
 projectReel(!ending.frozen,damage.value);
 positionCamera();
 frameSerial++;
 // Finish changes tied to the previous room once after crossing a threshold.
 if(previousRoom!==room&&previousRoom!==null)syncRoom(rooms[previousRoom]);
 previousRoom=room;
 for(const r of built)if(r.id===2&&r.sea.material.uniforms.flood.value>0)syncRoom(r);
 if(room===4)observeScreen(camera,time);else resetGaze();
 render(room,0,null,film);develop(room)
}
function heightAt(r,X,Z){
 for(const p of r.nav)if(Math.abs(X-p.x)<=p.sx+.00001&&Math.abs(Z-p.z)<=p.sz+.00001)return typeof p.y==='function'?p.y(X,Z):p.y;
 return null
}
function valid(r,X,Z){
 const h=heightAt(r,X,Z);if(h===null||Math.abs(h-y)>.26)return null;
 for(const [a,b,w,d] of r.walls)if(Math.abs(X-a)<w&&Math.abs(Z-b)<d)return null;
 for(const d of r.doors){
   const dep=(d.x-X)*d.dx+(d.z-Z)*d.dz;
   if(dep<.39&&Math.abs((d.x-X)*d.dz-(d.z-Z)*d.dx)<W+.48&&Math.abs((d.x-X)*d.dz-(d.z-Z)*d.dx)>W-.17)return null
 }
 for(const [a,b] of sides){
   const test=heightAt(r,X+a*.18,Z+b*.18);
   if(test!==null&&Math.abs(h-test)<.32)continue;
   if(!r.doors.some(d=>d.dx===a&&d.dz===b&&Math.abs((d.x-X)*b-(d.z-Z)*a)<W-.17&&Math.abs(h-d.y)<.04))return null
 }
 return h
}
const choices=['00','11','22','30','41','51','12','32','02','10','52','40','21','43','20','01'];
function alternative(d,exclude){
 for(let j=0;j<choices.length;j++){
   const id=choices[(j+steps*5+turn+Number(d.id))%choices.length];
   if(!exclude.includes(+id[0])&&door(id).room!==d.room&&id!==d.back)return id
 }
 return d.base
}
function reset(){
 mirrorRT.reuse=null;for(const target of rts[0])target.reuse=null;
 if(occupied)rooms[9].effects.audience.clear();
 occupied=null;
 resetGaze();readLastPage=reading=false;
 ending.start=null;ending.elapsed=0;ending.frozen=ending.visitedTomb=false;
 damage.value=0;
 rewindReel();resetFaults();last=0;
 altitude=verticalSpeed=0;runSpeed=3.03;
 for(const r of built)for(const item of r.items)item.reset?.();
 x=0;z=3.74;y=0;yaw=0;pitch=.209;room=steps=turn=trip=walk=0;
 for(const ds of doors)for(const d of ds){d.to=d.base;d.visits=0;d.pending=null;d.watched=false;d.looks=0;d.until=0}
 for(const r of built)for(const c of r.changes){if(c.restore)c.restore();else if(c.flipped)c.act();c.flipped=false;c.seen=false}
 positionCamera()
}
function cross(d,X,Z){
 const facing=-Math.sin(yaw)*d.dx-Math.cos(yaw)*d.dz;
 // Only a blind backward crossing may use a different destination.
 positionCamera();
 const reverse=facing<-.24&&!aperture(d,camera);
 let dest=door(reverse?d.back:d.to);
 if(reverse&&dest.room===door(d.to).room)dest=door(alternative(d,[door(d.to).room,room]));
 const prev=room;
 const p=transport({x:X,y:d.y,z:Z},d,dest);
 x=p.x-dest.dx*.006;z=p.z-dest.dz*.006;y=dest.y;yaw+=p.angle;room=dest.room;
 // Only an actual crossing counts. Seeing the scan through a portal does not.
 if(room===7)ending.visitedTomb=true;
 if(room===1||room===4||room===5||room===6||room===7)loadScan();
 if(room===0&&ending.visitedTomb)readLastPage=true;
 d.visits++;steps++;
 for(let g of doors[room]){g.watched=false;g.pending=null}
 for(let c of rooms[room].changes)c.seen=false;
 // Preserve the observed aperture until its entire projected rectangle is out of frame.
 dest.to=d.id;
 dest.pending=dest.base[0]!==String(prev)&&dest.base[0]!==String(room)?dest.base:alternative(dest,[prev,room]);
 // The back of the cinema is a reliable way back to the chair.
 if(!reverse&&d.id==='02'&&dest.id==='90')dest.pending=null;
 if(!reverse&&d.id==='51'&&dest.id==='50'){
   trip++;rooms[5].effects.turnPage();
   if(trip%2===1&&door('52').to!=='70')doors[5][2].pending=trip%4===1?'43':'32'
 }else if(prev===5||room===5)rooms[5].effects.clear();
 positionCamera();blind()
}
function blind(){
 const r=rooms[room];
 if(room===7&&x< -2.42&&!aperture(r.doors[0],camera)){
   r.doors[0].to='00';r.doors[0].pending=null;
 }
 for(const d of r.doors){
   if(aperture(d,camera)){
     if(!d.watched)d.until=time+.27;
     if(d.pending===null)d.watched=true;
   }else if(d.pending!==null){
     d.to=d.pending;d.pending=null;d.watched=false
   }else if(d.watched&&time>d.until){
     d.watched=false;d.looks++;
     if(d.id!=='43'&&d.id!=='90'&&d.id!=='02'&&((room===0&&d.id==='01')||(room===2&&d.id!=='20')||(room===3&&d.id==='32')||(room===4&&d.id==='41')||(room===6&&d.id==='61')||d.looks%3===0&&room!==5)){
       turn++;d.to=alternative(d,[+d.to[0],room])
     }
   }
 }
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(const c of r.changes){
   if(c.step){c.step();continue}
   const inView=frustum.intersectsSphere(new T.Sphere(c.center,c.radius));
   if(inView)c.seen=true;
   else if(c.seen){c.seen=false;if(c.act()!==false)c.flipped=!c.flipped}
 }
}
function move(dx,dz){
 const r=rooms[room],X=x+dx,Z=z+dz;
 for(const d of r.doors){
   const from=(x-d.x)*d.dx+(z-d.z)*d.dz,after=(X-d.x)*d.dx+(Z-d.z)*d.dz;
   const lateral=(X-d.x)*d.dz-(Z-d.z)*d.dx;
   if(from<=0&&after>0&&Math.abs(lateral)<W-.17&&Math.abs(y-d.y)<.08){cross(d,X,Z);return}
 }
 let h=valid(r,X,Z);
 if(h!==null){x=X;z=Z;y=h;return}
 h=valid(r,X,z);if(h!==null){x=X;y=h}
 h=valid(r,x,Z);if(h!==null){z=Z;y=h}
}
// Choose the nearest reachable object inside a narrow cone about the view axis.
// Each item is anchored to a physical surface, with the usable side checked locally.
function useItem(){
 if(ending.frozen)return;
 if(occupied){toggleSeat();return}
 if(damage.value>0)return;
 if(reading){reading=false;return}
 positionCamera();
 if(room===9){toggleSeat();return}
 const dir=camera.getWorldDirection(v());
 let best=null,score=Infinity;
 for(const item of rooms[room].items){
   if(item.enabled&&!item.enabled())continue;
   const delta=item.point().clone().sub(camera.position);
   const d=delta.length(),aim=delta.dot(dir)/Math.max(.001,d);
   if(d>(item.reach||2.44)||aim<.91)continue;
   const weight=1-aim+d*.012;
   if(weight<score){best=item;score=weight}
 }
 best?.use()
}
function jump(){
 if(!occupied&&!reading&&altitude===0&&verticalSpeed===0)verticalSpeed=6.15
}
function update(dt,wallTime=dt){
 if(ending.frozen)return;
 decay(wallTime);if(ending.frozen)return;
 const key=k=>pressed.has(k)?1:0;
 yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2.04;
 pitch=clamp(pitch+(key('KeyQ')-key('KeyZ'))*dt*1.25,-pole,pole);
 if(occupied){
   if(key('ArrowLeft')||key('ArrowRight')||key('KeyQ')||key('KeyZ'))occupied.aim=false;
   settleSeat(dt);
   positionCamera();rooms[9].effects.audience.update(wallTime);blind();return
 }
 if(room===5)rooms[5].effects.record();
 const f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')+fwd;
 const s=key('KeyD')-key('KeyA')+strafe;
 const running=key('ShiftLeft')||key('ShiftRight')||stick?.running;
 runSpeed+=((running?6.65:3.03)-runSpeed)*(1-Math.exp(-16*dt));
 const len=Math.hypot(f,s),stride=runSpeed*dt/Math.max(1,len);
 if(altitude>0||verticalSpeed>0){
   altitude+=verticalSpeed*dt-10*dt*dt;
   verticalSpeed-=20*dt;
   if(altitude<=0&&verticalSpeed<0)altitude=verticalSpeed=0
 }
 if(len){
   reading=false;
   if(!altitude)walk+=stride*len*2.71;
   const n=Math.max(1,Math.ceil(stride*len/.055));
   for(let i=0;i<n;i++)move((s*Math.cos(yaw)-f*Math.sin(yaw))*stride/n,(-f*Math.cos(yaw)-s*Math.sin(yaw))*stride/n)
 }
 positionCamera();blind()
}
function loop(ms){
 const wallTime=last?clamp((ms-last)/1000,0,1):0,dt=Math.min(.08,wallTime);last=ms;
 if(!document.hidden&&!ending.frozen){tuneResolution(wallTime);time+=dt;update(dt,wallTime);show()}
 requestAnimationFrame(loop)
}
// Mouse motion is a displacement, so apply it once, without dt, easing or edge velocity.
// Keep the same angle per pixel when resizing, entering fullscreen or changing rooms.
const mouseBase=.002;
let sensitivityStep=0;
function look(dx,dy,mouse=true){
 if(ending.frozen)return;
 if(occupied&&(dx||dy))occupied.aim=false;
 const gain=mouse?mouseBase*2**(sensitivityStep/4):2.85/Math.max(400,Math.min(innerWidth,innerHeight*1.24));
 yaw-=dx*gain;
 pitch=clamp(pitch-dy*gain,-pole,pole)
}
// Request relative motion on press. A drag owns the lock until release.
// A click with no travel keeps it for hands-free looking until Escape.
let mouseDrag=null,freeLook=false;
const locked=()=>document.pointerLockElement===canvas;
function stopMouse(){
 mouseDrag=null;freeLook=false;
 if(locked())document.exitPointerLock()
}
function mouseTravel(dx,dy){
 if(!mouseDrag){
   if(freeLook&&locked())look(dx,dy);
   return
 }
 const p=mouseDrag;
 p.dx+=dx;p.dy+=dy;
 if(!p.moved&&Math.hypot(p.dx,p.dy)<2)return;
 p.moved=true;
 look(p.dx,p.dy);p.dx=p.dy=0
}
canvas.onpointerdown=e=>{
 if(ending.frozen||e.button!==0||document.pointerLockElement)return;
 canvas.setPointerCapture(e.pointerId);
 if(e.pointerType==='mouse'){
   freeLook=false;
   mouseDrag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,moved:false};
   // A denied lock still leaves a normal captured drag available.
   try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
   return
 }
 const p={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};
 if(p.x<innerWidth*.42&&!stick)stick=p;
 else if(!drag)drag=p
};
canvas.onpointermove=e=>{
 if(document.pointerLockElement)return;
 if(e.pointerId===mouseDrag?.id){
   const p=mouseDrag;
   mouseTravel(e.clientX-p.x,e.clientY-p.y);
   p.x=e.clientX;p.y=e.clientY;
   return
 }
 if(e.pointerId===drag?.id){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   drag.moved=true;
   look(dx,dy,false);
   drag.x=e.clientX;drag.y=e.clientY
 }
 if(e.pointerId===stick?.id){
   const dx=e.clientX-stick.x,dz=stick.y-e.clientY,len=Math.hypot(dx,dz),k=Math.max(51,len);
   fwd=dz/k;strafe=dx/k;stick.running=len>92
 }
};
function release(e){
 if(e.pointerId===drag?.id)drag=null;
 if(e.pointerId===stick?.id){stick=null;fwd=strafe=0}
}
document.addEventListener('pointerup',e=>{
 if(e.pointerId===mouseDrag?.id){
   freeLook=!mouseDrag.moved;
   mouseDrag=null;
   if(!freeLook&&locked())document.exitPointerLock();
   return
 }
 const tap=e.pointerId===drag?.id&&!drag.moved;
 release(e);
 if(tap){if(stick&&!occupied)jump();else useItem()}
});
// Acquiring pointer lock itself releases capture. It must not end a held drag.
canvas.onlostpointercapture=release;
canvas.onpointercancel=e=>{
 if(e.pointerId===mouseDrag?.id)stopMouse();
 release(e)
};
document.addEventListener('mousemove',e=>{
 if(locked())mouseTravel(e.movementX,e.movementY)
});
document.addEventListener('pointerlockchange',()=>{
 if(locked()){
   // A fast drag may have finished before the asynchronous lock arrived.
   if(!mouseDrag&&!freeLook)document.exitPointerLock()
 }else{
   freeLook=false;
   if(mouseDrag&&!canvas.hasPointerCapture(mouseDrag.id))mouseDrag=null
 }
});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='BracketLeft'||e.code==='BracketRight'||e.code==='Backslash'){
   e.preventDefault();
   if(!e.repeat)sensitivityStep=e.code==='Backslash'?0:clamp(sensitivityStep+(e.code==='BracketRight'?1:-1),-8,8);
   return
 }
 if(e.code==='KeyR'&&!e.repeat){reset();return}
 if(e.code==='KeyF'&&!e.repeat&&document.fullscreenEnabled){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();return}
 if(ending.frozen)return;
 if(!/^(Space|Key[WASDQZE]|ShiftLeft|ShiftRight|Arrow(Up|Down|Left|Right))$/.test(e.code))return;
 e.preventDefault();
 if(e.repeat||pressed.has(e.code))return;
 pressed.add(e.code);
 if(e.code==='Space')jump();
 if(e.code==='KeyE')useItem()
});
window.addEventListener('keyup',e=>pressed.delete(e.code));
window.addEventListener('blur',()=>{stopMouse();pressed.clear();stick=drag=null;fwd=strafe=0;last=0});
window.addEventListener('resize',()=>{resize();if(ending.frozen)show()});resize();reset();
const entrances={painting:[5,.37,-2.38,PI/2,.134],cinema:[9,0,4.46,0,.04],well:[8,0,9.83,0,.08],memory:[7,3.82,0,Math.PI/2,.22],screen:[4,0,6.25,0,.223],train:[5,0,9.42,0,.044],pool:[2,0,7.3,-.44,-.036],stacks:[3,-4,7.46,0,.13],sky:[1,0,8.4,0,.18]};
if(Object.hasOwn(entrances,location.hash.slice(1))){
 [room,x,z,yaw,pitch]=entrances[location.hash.slice(1)];y=heightAt(rooms[room],x,z);ending.visitedTomb=room===7
}
async function startWorld(){
 if(room===7)await previewScan();
 show();requestAnimationFrame(loop);
 await idle();
 previewScan();
 if(!online||[1,4,5,6,7].includes(room))loadScan();
 for(const id of [9,2,1,4,5,6,3,8,7]){
   await idle();
   const r=rooms[id];
   if(id!==room&&renderer.extensions.has('KHR_parallel_shader_compile')){
     await renderer.compileAsync(r.scene,camera)
   }
 }
 scratch.length=0
}
startWorld();
