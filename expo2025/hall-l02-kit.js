// L02 専用の面のまとめ役と材質。U.x は沿った長さ、U.y は 種類×100＋高さ。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {site} from './wind-forms.js'
const R=Math.PI/180
export const kinds={paint:0,concrete:1,glow:2,poly:3,membrane:4,deckRoof:5,ground:6,carpet:7,metal:8,moonFloor:9,gloss:10,foil:11,moon:12,grass:13,machine:14,cloth:15,honey:16}
export function batch(){
 const xyz=[],rgb=[],uv=[],idx=[]
 let index=0
 function point(p,color,u,v){
  xyz.push(...site(p[0],p[1],p[2]));rgb.push((color>>16&255)/255,(color>>8&255)/255,(color&255)/255);uv.push(u,v)
  return index++
 }
 function face(points,color,kind=0,coords){
  const s=points.map((p,i)=>point(p,color,coords?coords[i][0]:0,kind*100+(coords?coords[i][1]:p[2])))
  for(let i=2;i<s.length;i++)idx.push(s[0],s[i-1],s[i])
 }
 // 立ち面。pからqへ、下端と上端は両端で別にできる。
 function wall(p,q,h0,h1,color,kind=0,k0=h0,k1=h1,u=0){
  const w=Math.hypot(p[0]-q[0],p[1]-q[1])
  face([[...p,h0],[...q,k0],[...q,k1],[...p,h1]],color,kind,[[u,h0],[u+w,k0],[u+w,k1],[u,h1]])
 }
 function box(c,deg,l,w,h0,h1,color,kind=0){
  const x=Math.cos(deg*R),y=Math.sin(deg*R)
  const at=(s,t)=>[c[0]+x*s*l/2-y*t*w/2,c[1]+y*s*l/2+x*t*w/2]
  const v=[at(-1,-1),at(1,-1),at(1,1),at(-1,1)]
  for(let i=0;i<4;i++)wall(v[i],v[(i+1)%4],h0,h1,color,kind)
  face(v.map(p=>[...p,h1]),color,kind,[[0,h1],[l,h1],[l,h1],[0,h1]])
  face(v.map(p=>[...p,h0]),color,kind,[[0,h0],[l,h0],[l,h0],[0,h0]])
 }
 // 任意の二点を結ぶ丸棒。
 function rod(p,q,r,color,kind=8,n=6,r2=r){
  const d=[0,1,2].map(i=>q[i]-p[i]),l=Math.hypot(...d);if(l<1e-6)return
  const e=d.map(x=>x/l),t=Math.abs(e[2])<.9?[0,0,1]:[1,0,0]
  const cross=(m,k)=>[m[1]*k[2]-m[2]*k[1],m[2]*k[0]-m[0]*k[2],m[0]*k[1]-m[1]*k[0]]
  let g=cross(e,t);const m=Math.hypot(...g);g=g.map(x=>x/m);const f=cross(e,g)
  const at=(o,j,s)=>{const c=Math.cos(j*2*Math.PI/n)*s,i=Math.sin(j*2*Math.PI/n)*s;return [0,1,2].map(k=>o[k]+g[k]*c+f[k]*i)}
  for(let j=0;j<n;j++)face([at(p,j,r),at(p,j+1,r),at(q,j+1,r2),at(q,j,r2)],color,kind)
 }
 function cylinder(c,h0,h1,r0,r1,color,kind=0,n=24,cap=true){
  const at=(j,r,h)=>[c[0]+r*Math.cos(j*2*Math.PI/n),c[1]+r*Math.sin(j*2*Math.PI/n),h]
  for(let j=0;j<n;j++){const u=j*2*Math.PI*r0/n,w=2*Math.PI*r0/n
   face([at(j,r0,h0),at(j+1,r0,h0),at(j+1,r1,h1),at(j,r1,h1)],color,kind,[[u,h0],[u+w,h0],[u+w,h1],[u,h1]])}
  if(cap)face(Array.from({length:n},(_,j)=>at(j,r1,h1)),color,kind)
 }
 // 円弧の帯。lo〜hiは度。topとbottomは高さか角度の関数。
 function arc(c,r,lo,hi,bottom,top,color,kind=0,step=6){
  const n=Math.max(1,Math.ceil((hi-lo)/step)),f=v=>typeof v==='function'?v:()=>v,y=f(bottom),z=f(top)
  const at=d=>[c[0]+r*Math.cos(d*R),c[1]+r*Math.sin(d*R)]
  for(let i=0;i<n;i++){const s=lo+(hi-lo)*i/n,e=lo+(hi-lo)*(i+1)/n
   wall(at(s),at(e),y(s),z(s),color,kind,y(e),z(e),s*R*r)}
 }
 function annulus(c,r0,r1,lo,hi,h,color,kind=0,step=6){
  const n=Math.max(1,Math.ceil((hi-lo)/step)),at=(r,d)=>[c[0]+r*Math.cos(d*R),c[1]+r*Math.sin(d*R),h]
  for(let i=0;i<n;i++){const s=lo+(hi-lo)*i/n,e=lo+(hi-lo)*(i+1)/n;face([at(r0,s),at(r1,s),at(r1,e),at(r0,e)],color,kind)}
 }
 function sphere(c,h,r,color,kind=0,n=16,squash=1,coords){
  const m=Math.ceil(n/2)
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const v=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([p,q])=>{
    const t=p*Math.PI/m,f=q*2*Math.PI/n
    return {p:[c[0]+r*Math.sin(t)*Math.cos(f),c[1]+r*Math.sin(t)*Math.sin(f),h+r*squash*Math.cos(t)],u:[q/n,1-p/m]}})
   if(coords)raw(v.map(x=>x.p),v.map(x=>coords(...x.u)),color)
   else face(v.map(x=>x.p),color,kind)
  }
 }
 // 版面用。uvをそのまま使う。
 function raw(points,coords,color=0xffffff){
  const s=points.map((p,i)=>{const k=point(p,color,coords[i][0],coords[i][1]);return k})
  for(let i=2;i<s.length;i++)idx.push(s[0],s[i-1],s[i])
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {face,wall,box,rod,cylinder,arc,annulus,sphere,raw,geometry,get size(){return idx.length/3}}
}
const common=varying+air+`
 uniform float captureFloor;
 float cellNoise(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float cloudNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(cellNoise(i),cellNoise(i+vec2(1.,0.)),f.x),mix(cellNoise(i+vec2(0.,1.)),cellNoise(i+vec2(1.,1.)),f.x),f.y);}
 float ground(vec2 p){return cloudNoise(p)*.5+cloudNoise(p*2.13)*.27+cloudNoise(p*4.41)*.15+cloudNoise(p*9.1)*.08;}
 float seam(float x,float w){float d=max(fwidth(x),.0001);return (1.-smoothstep(w-d*.5,w+d*.5,abs(fract(x+.5)-.5)))*min(1.,2.*w/d);}
 vec2 local(vec3 p){vec2 q=p.xz-vec2(-579.94689,-680.955632);return vec2(dot(q,vec2(.83082827,.55652887)),dot(q,vec2(-.55652887,.83082827)));}
`
export function surface(light){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms},fragmentShader:common+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  if(dot(n,v)<0.)n=-n;
  float on=max(night,smoothstep(.12,.89,after));
  float k=floor((U.y+50.)/100.),h=U.y-k*100.,s=U.x,far=distance(P,cameraPosition);
  vec3 base=col;
  float lam=.83+.12*abs(n.y)+.065*n.x-.045*n.z;
  // 昼は膜と採光帯から入る白い光、夜はスポットの列だけで明るさが上に抜けない。
  vec3 room=mix(vec3(1.,1.008,1.015)*(.93+.07*smoothstep(.4,4.8,P.y)),vec3(.93,.885,.82)*(.99-.16*smoothstep(2.2,6.2,P.y)),on);
  vec3 c=base*lam*room;
  if(k==0.){
   c*=1.07;
   c*=1.-.045*seam(s/.98,.0035)*step(.7,1.-abs(n.y));
   c*=1.-.24*(1.-smoothstep(0.,.026,h))*step(.001,s);
  }else if(k==1.){
   float g=ground(P.xz*.9),d=cellNoise(floor(P.xz*210.));
   c=base*(.76+.42*g+.05*(d-.5)*(1.-smoothstep(3.,9.,far)))*room;
   c+=vec3(.12,.128,.135)*pow(1.-max(0.,dot(n,v)),3.)*(1.-.55*on);
  }else if(k==2.){
   c=base*1.34;
  }else if(k==3.){
   float rib=.5+.5*cos(s*150.);
   float detail=1.-smoothstep(4.,17.,far);
   vec3 day=vec3(.905,.965,1.02)*(1.02-.14*rib*detail);
   vec3 dark=vec3(.115,.128,.157)*(1.-.24*rib*detail);
   c=mix(day,dark,on)*(1.-.36*seam(s/.98,.018));
  }else if(k==4.){
   c=base*mix(vec3(.80,.815,.83),vec3(.46,.436,.405),on)*(.93+.1*n.x+.06*n.z);
   c*=1.-.07*seam(s/2.05,.006);
  }else if(k==5.){
   float m=seam(s/1.83,.004);
   c=base*mix(1.,.72,on)*(.83+.3*ground(P.xz*1.7))*(1.-.3*m);
  }else if(k==6.){
   // 屋根の下の床。環状の木目デッキ、中庭側の洗い出し、外周の舗装を位置で分ける。
   vec2 q=local(P)-vec2(8.8,63.12);
   float rr=length(q),turn=atan(q.y,q.x),sector=floor(turn/.3927+.5)*.3927;
   vec2 t=vec2(dot(q,vec2(cos(sector),sin(sector))),dot(q,vec2(-sin(sector),cos(sector))));
   float board=floor(t.x/.146);
   float grain=cloudNoise(vec2(t.y*3.1+board*17.,t.x*61.));
   vec3 wood=vec3(.365,.335,.318)*(.86+.16*cellNoise(vec2(board,floor((t.y+cellNoise(vec2(board,3.))*2.)/2.)))+.11*grain);
   wood*=1.-.52*seam(t.x/.146,.014)-.38*seam((t.y+cellNoise(vec2(board,3.))*2.)/2.,.002);
   vec3 stone=vec3(.40,.415,.43)*(.74+.45*ground(q*1.3));
   vec3 back=vec3(.20,.205,.215)*(.9+.2*ground(q*3.));
   float edge=1.-smoothstep(.012,.03,abs(rr-11.92));
   bool stage=length(local(P)-vec2(1.43,51.544))<5.2;
   c=rr<11.92?stone:(rr<14.9||stage?wood:back);
   c*=1.-.35*edge;
   float under=stage?1.:.68;
   c*=mix(vec3(under),vec3(.62,.49,.35)*(stage?1.1:.8),on);
  }else if(k==7.){
   float weave=cellNoise(floor(P.xz*260.))*(1.-smoothstep(1.5,6.,far));
   c=base*(.93+.12*weave+.05*ground(P.xz*2.))*room;
  }else if(k==8.){
   vec3 r=reflect(-v,n);
   c=base*lam*room*(.80+.42*smoothstep(-.3,.8,r.y))+vec3(.16)*pow(max(0.,r.y),12.);
  }else if(k==9.){
   // 月面を印刷した床。模様は合成。
   float g=ground(P.xz*1.4),e=ground(P.xz*1.4+vec2(.05,.03));
   float pit=0.;
   for(int i=0;i<2;i++){float m=i==0?1.7:4.3;vec2 q=P.xz*m,f=floor(q);float w=.12+.2*cellNoise(f+7.);
    float d=length(fract(q)-vec2(.34)-.32*vec2(cellNoise(f),cellNoise(f+3.)));
    pit+=(smoothstep(w,w*.72,d)*-.13+.12*smoothstep(w*.34,0.,abs(d-w)))*step(.45,cellNoise(f+11.));}
   c=base*(.52+.60*g+4.2*(g-e)+pit)*.93;
  }else if(k==10.){
   vec3 r=reflect(-v,n);
   c=base*lam*room+vec3(.075,.08,.09)*(pow(1.-max(0.,dot(n,v)),3.)+.4*smoothstep(.35,.95,r.y));
  }else if(k==11.){
   // 多層断熱材。金色の皺を面の細かな傾きとして扱う。
   vec2 q=P.xz*23.+P.y*vec2(19.,-27.);
   float a=ground(q),b=ground(q+vec2(.13,.09));
   vec3 m=normalize(n+vec3(a-.5,b-.5,cloudNoise(q*1.7)-.5)*1.5),r=reflect(-v,m);
   c=base*(.31+.52*max(0.,r.y)+1.25*pow(max(0.,dot(r,normalize(vec3(.25,.9,.2)))),9.));
  }else if(k==12.){
   // 曲面LEDの月面。JAXA上映映像の複製ではなく、地平・地球・宇宙飛行士の構図だけを残した静止画。
   float x=U.x,y=h;
   float ridge=1.18+.34*ground(vec2(x*.34,2.))+.19*ground(vec2(x*1.2,7.))+.42*smoothstep(6.2,9.4,x);
   vec3 skyC=vec3(.004,.005,.010);
   vec2 cell=floor(vec2(x,y)*17.);float star=cellNoise(cell);
   skyC+=vec3(.9,.95,1.)*step(.985,star)*(1.-smoothstep(.02,.10,length(fract(vec2(x,y)*17.)-.5)*.32))*(star-.98)*46.;
   vec2 q=(vec2(x,y)-vec2(5.55,2.28))/.39;float r=length(q);
   if(r<1.){
    float z=sqrt(1.-r*r),lit=smoothstep(-.12,.62,dot(vec3(q,z),normalize(vec3(-.42,.5,.62))));
    vec2 w=vec2(atan(q.x,z),asin(q.y))*1.7;float land=smoothstep(.50,.57,ground(w*1.5+4.)),cloud=smoothstep(.47,.71,ground(w*3.1+vec2(9.,2.)));
    skyC=mix(mix(vec3(.03,.16,.48),vec3(.13,.24,.10),land),vec3(.93,.96,1.),cloud*.85)*(.06+1.12*lit)+vec3(.08,.2,.5)*pow(1.-z,3.);
   }
   float depth=clamp((ridge-y)/1.45,0.,1.),scale=mix(9.,1.7,depth);
   vec2 g=vec2(x*scale*.62,1./(depth+.11)*2.1);
   float a=ground(g),b=ground(g+vec2(.09,.05));
   vec3 soil=vec3(.50,.60,.72)*(.32+.82*a+3.1*(a-b));
   soil*=.62+.6*depth;
   c=y<ridge?soil:skyC;
   c*=1.18*(.93+.07*cos(x*640.)*(1.-smoothstep(.4,1.6,far)));
  }else if(k==13.){
   c=base*room*(.72+.5*cellNoise(floor(P.xz*90.)));
  }else if(k==14.){
   // 紫の内部照明が下から回る機械室。
   float up=exp(-1.05*max(0.,h-.75));
   c=base*(.35+.5*lam)*mix(vec3(.62,.58,.94),vec3(.55,.48,1.05),.5+.5*sin(s))*(.62+.85*up);
  }else if(k==15.){
   c*=.80+.26*(.5+.5*cos(s*31.+sin(s*7.)*1.4));
  }else if(k==16.){
   c*=.84+.18*cos(s*18.);
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
// 版面。発光する画面は頂点色の青が0.5未満（0xffff00）で区別する。
export function printed(light,map,clear=false){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:clear,depthWrite:!clear,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  uniforms:{...light.uniforms,hallPrint:{value:map}},fragmentShader:common+`
  uniform sampler2D hallPrint;
  void main(){
   if(P.y<captureFloor)discard;
   vec4 ink=texture2D(hallPrint,U);
   ${clear?'if(ink.a<.02)discard;':''}
   float on=max(night,smoothstep(.12,.89,after));
   vec3 c=ink.rgb;
   if(col.b<.5)c=c*1.26;
   else c*=mix(vec3(.955,.965,.97),vec3(.90,.86,.80),on);
   gl_FragColor=vec4(haze(c,P),${clear?'ink.a*.96':'1.'});
  }`})
}
export function glass(light){
 const m=new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{...light.uniforms},fragmentShader:common+`
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   float f=pow(1.-max(0.,dot(n,v)),4.),on=max(night,after);
   vec3 r=reflect(-v,n);
   vec3 sheen=mix(mix(vec3(.30,.33,.35),vec3(.74,.84,.92),smoothstep(-.05,.45,r.y)),vec3(.055,.065,.09),on);
   gl_FragColor=vec4(haze(mix(col*.6,sheen,.55+.45*f),P),mix(.085,.52,f));
  }`})
 m.forceSinglePass=true
 return m
}
// 外側の蛇籠と縦リブの外板。会場共通の日影と夜間の光を受ける材に、村の石と同じ粒の合成を加える。
export function outside(light){
 const m=light.material(10,null,[1,1,1],true)
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  float hallCode=floor(U.y/100.+.5),hallH=U.y-hallCode*100.;
  if(hallCode==1.&&distance(P,cameraPosition)<34.){
   vec2 face=vec2(U.x,hallH)*8.33,fw=max(fwidth(face),vec2(.001));
   vec2 lattice=abs(fract(face+.5)-.5);
   vec2 wires=mix(clamp((.032-lattice)/fw+.5,0.,1.)*min(vec2(1.),.064/fw),vec2(.064),smoothstep(.1,.31,fw));
   vec2 g=face*vec2(1.5,1.72),cell=floor(g),sub=fract(g);
   float first=4.,second=4.,tone=.5;
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec2 off=vec2(float(x),float(y)),h=fract((cell+off)*vec2(.1273,.1735));
    h+=dot(h,h.yx+19.173);h=fract(vec2(h.x*h.y,(h.x+h.y)*h.x));
    vec2 delta=off+.1+.8*h-sub;float d=dot(delta,delta);
    if(d<first){second=first;first=d;tone=h.y;}else second=min(second,d);
   }
   float grit=smoothstep(.003,.173,second-first);
   float rough=mix((.54+grit*.46)*(.71+.52*tone)*(1.091-.45*first),.88,smoothstep(.048,.27,max(fw.x,fw.y)));
   result*=mix(rough*.9,1.,smoothstep(23.,33.,distance(P,cameraPosition)));
   result=mix(result,vec3(.37,.39,.415)*mix(.91,.271,power),.66*max(wires.x,wires.y));
  }else if(hallCode==2.){
   float phase=U.x*27.,width=max(.002,fwidth(phase));
   result*=.956+.13*(1.-smoothstep(.06,.35,width))*cos(6.283185*phase);
  }else if(hallCode==3.){
   float rib=cos(U.x*150.)*(1.-smoothstep(4.,17.,distance(P,cameraPosition)));
   result=mix(vec3(.60,.67,.72)*(.93+.07*rib),vec3(.83,.73,.56)*.62,power);
  }
  if(any(isnan(result))`)
 return m
}
