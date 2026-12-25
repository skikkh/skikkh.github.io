// S17 コモンズ-E 館内の座標・部材・材質。正面左端を原点とし、右をu、床上をy、奥をdとする（m）。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

const X0=-132.49513,Z0=22.97282,N0=-.1352494,N1=.9908116
export const toWorld=(u,d)=>[X0+N1*u-N0*d,Z0-N0*u-N1*d]
export function toHall(x,z){
 const a=x-X0,b=z-Z0
 return [a*N1-b*N0,-(a*N0+b*N1)]
}
export const hex=n=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]

// 面の種類。材質は一つにまとめ、頂点ごとの番号で塗り分ける。
export const K={paint:0,cloth:1,wood:2,floor:3,print:4,mural:5,glow:6,gold:7,steel:8,screen:9,carpet:10,fur:11,curtain:12,deck:13,panel:14,metal:15,lacquer:16}

export function builder(){
 const pos=[],nor=[],col=[],uvs=[],kind=[],idx=[]
 // 置き場所の入れ子。局所の[x,y,z]を館内の[u,y,d]へ移す。
 let place=[0,0,0,1,0,1]
 const put=([x,y,z])=>{
  const [u,h,d,c,s,k]=place
  return [u+k*(c*x-s*z),h+k*y,d+k*(s*x+c*z)]
 }
 function at(u,y,d,yaw,fn,scale=1){
  const old=place,[a,b,c]=put([u,y,d]),turn=Math.atan2(old[4],old[3])+yaw
  place=[a,b,c,Math.cos(turn),Math.sin(turn),old[5]*scale]
  fn()
  place=old
 }
 function vertex(p,c,k,uv,n){
  const [u,y,d]=put(p),[x,z]=toWorld(u,d)
  pos.push(x,y,z);col.push(...c);uvs.push(...uv);kind.push(k)
  if(n){
   const m=place[3]*n[0]-place[4]*n[2],q=place[4]*n[0]+place[3]*n[2]
   nor.push(N1*m-N0*q,n[1],-N0*m-N1*q)
  }else nor.push(0,0,0)
  return pos.length/3-1
 }
 const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 function normal(a,b,c){
  const p=minus(b,a),q=minus(c,a),n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
  const l=Math.hypot(...n)||1
  return n.map(v=>v/l)
 }
 const corner=[[0,0],[1,0],[1,1],[0,1]]
 function face(points,c,k=0,uv=corner){
  const n=normal(points[0],points[1],points[2]),s=pos.length/3
  points.forEach((p,i)=>vertex(p,c,k,uv[i]||[0,0],n))
  for(let i=2;i<points.length;i++)idx.push(s,s+i-1,s+i)
 }
 // 中心と寸法。傾きは局所z軸まわり（正面から見た回転）。uvは面内のm。
 function box(x,y,z,w,h,t,c,k=0,tilt=0){
  const C=Math.cos(tilt),S=Math.sin(tilt)
  const p=(i,j,l)=>[x+C*i*w*.5-S*j*h*.5,y+S*i*w*.5+C*j*h*.5,z+l*t*.5]
  // 木は長い方の寸法に木目を通す。
  const q=(a,b,e,f,A,B)=>face([a,b,e,f],c,k,k===K.wood&&B>A?[[0,0],[0,A],[B,A],[B,0]]:[[0,0],[A,0],[A,B],[0,B]])
  q(p(-1,-1,-1),p(1,-1,-1),p(1,1,-1),p(-1,1,-1),w,h)
  q(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),w,h)
  q(p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1),t,h)
  q(p(1,-1,-1),p(1,-1,1),p(1,1,1),p(1,1,-1),t,h)
  q(p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1),w,t)
  q(p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),w,t)
 }
 // 断面の輪を連ねた曲面。隣り合う頂点を共有して滑らかに受光させる。
 function loft(rings,c,k=0,closed=true,region=[0,0,1,1]){
  const s=pos.length/3,m=rings[0].length
  rings.forEach((ring,i)=>ring.forEach((p,j)=>vertex(p,typeof c==='function'?c(i,j):c,k,[region[0]+(region[2]-region[0])*j/(closed?m:m-1),region[3]+(region[1]-region[3])*i/Math.max(1,rings.length-1)])))
  const w=closed?m:m-1
  const add=(a,b,e)=>{
   const g=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],n=normal(g(a),g(b),g(e))
   for(const i of [a,b,e])for(let q=0;q<3;q++)nor[3*i+q]+=n[q]
   idx.push(a,b,e)
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<w;j++){
   const a=s+i*m+j,b=s+i*m+(j+1)%m,e=b+m,f=a+m
   add(a,b,e);add(a,e,f)
  }
 }
 // 縦軸まわりの回転体。profileは[半径,高さ]の列。sxとszで楕円にする。
 function lathe(x,y,z,profile,c,k=0,seg=16,sx=1,sz=1,from=0,to=Math.PI*2,region){
  const whole=!region&&Math.abs(to-from-Math.PI*2)<1e-6,m=whole?seg:seg+1
  loft(profile.map(([r,h])=>Array.from({length:m},(_,j)=>{
   const a=from+(to-from)*j/seg
   return [x+sx*r*Math.cos(a),y+h,z+sz*r*Math.sin(a)]
  })),c,k,whole,region)
 }
 // 折れ線に沿う丸棒。半径は点ごとに変えられる。
 function tube(points,r,c,k=0,seg=7){
  const rings=points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
   const dir=minus(b,a),l=Math.hypot(...dir)||1,t=dir.map(v=>v/l)
   const up=Math.abs(t[1])>.92?[1,0,0]:[0,1,0]
   let e=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]]
   const q=Math.hypot(...e)||1;e=e.map(v=>v/q)
   const f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]]
   const R=Array.isArray(r)?r[i]:r
   return Array.from({length:seg},(_,j)=>{
    const g=j/seg*Math.PI*2,A=R*Math.cos(g),B=R*Math.sin(g)
    return [0,1,2].map(n=>p[n]+A*e[n]+B*f[n])
   })
  })
  loft(rings,c,k)
 }
 // 多角形の板。局所のx-y面で輪郭を与え、厚みはz方向。
 function plate(outline,z,t,c,k=0,holes=[]){
  const contour=outline.map(p=>new T.Vector2(...p)),inner=holes.map(h=>h.map(p=>new T.Vector2(...p)))
  const all=[outline,...holes].flat(),tri=T.ShapeUtils.triangulateShape(contour,inner)
  for(const depth of t?[z-t*.5,z+t*.5]:[z]){
   const s=pos.length/3
   for(const [x,y] of all)vertex([x,y,depth],c,k,[x,y],[0,0,1])
   for(const f of tri)idx.push(s+f[0],s+f[1],s+f[2])
  }
  if(t)for(const ring of [outline,...holes])for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   face([[...a,z-t*.5],[...b,z-t*.5],[...b,z+t*.5],[...a,z+t*.5]],c,k)
  }
 }
 function geometry(){
  for(let i=0;i<nor.length;i+=3){
   const l=Math.hypot(nor[i],nor[i+1],nor[i+2])||1
   nor[i]/=l;nor[i+1]/=l;nor[i+2]/=l
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setAttribute('finish17',new T.Float32BufferAttribute(kind,1))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return g
 }
 return {at,face,box,loft,lathe,tube,plate,geometry,get triangles(){return idx.length/3}}
}

// 館内の灯りは据付け位置から直接求める。昼は開いた二つの戸口からの外光を足す。
export function hallMaterial(light,prints,mural,room){
 const f=v=>v.toFixed(4)
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
  uniforms:{...light.uniforms,prints17:{value:prints},mural17:{value:mural}},
  vertexShader:'attribute float finish17;varying float part17;\n'+vert.replace('U=uv;','U=uv;part17=finish17;'),
  fragmentShader:varying+air+`
 varying float part17;
 uniform float captureFloor;
 uniform sampler2D prints17,mural17;
 float square17(float x){return x*x;}
 float hash17(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float smooth17(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash17(i),hash17(i+vec2(1.,0.)),f.x),mix(hash17(i+vec2(0.,1.)),hash17(i+1.),f.x),f.y);
 }
 // 細かい織りや木目は、画素より細かくなる距離で平均値へ寄せる。
 float fade17(vec2 p){return 1.-smoothstep(.22,.72,max(length(dFdx(p)),length(dFdy(p))));}
 float seam17(float x,float w){
  float a=max(fwidth(x),.0002);
  return (1.-smoothstep(w,w+a*1.2,abs(fract(x+.5)-.5)))*min(1.,w*2./a+.18);
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec2 q=P.xz-vec2(${X0},${Z0});
  float u=dot(q,vec2(${N1},${-N0})),d=-dot(q,vec2(${N0},${N1})),y=P.y;
  int k=int(part17+.5);
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float facing=clamp(dot(n,eye),0.,1.);
  float day=1.-max(night,after);
  float inRoom=step(${f(room.u0-.06)},u)*step(${f(room.d0-.06)},d)*step(d,${f(room.d1+.06)});
  // 天井レールの直管。通路は奥行き6.1mごと。展示室は全体を均一に照らす。
  float lane=abs(fract((d-2.55)/6.1+.5)-.5)*6.1;
  float overhead=mix(.60+.27*exp(-lane*lane*.13)*exp(-square17((u-3.1)/3.6)),.78,inRoom);
  vec3 lit=vec3(1.,.985,.95)*overhead*(.70+.30*clamp(n.y*.7+.42,0.,1.));
  // 開いた戸口からの外光。奥へ進むほど弱まり、外を向く面だけが強く受ける。
  float front=max(0.,dot(n,vec3(${N0},0.,${N1})))*.75+.25*max(0.,n.y)+.1;
  vec2 a=vec2(u-14.1,d),b=vec2(u-3.2,d);
  float entry=exp(-.032*dot(a,a))+exp(-.045*dot(b,b));
  lit+=vec3(.93,1.,1.06)*day*front*entry*.62*(1.-inRoom);
  lit*=.80+.20*smoothstep(0.,.55,y);
  // 絵の上の真鍮灯。壁に沿うU.xの整数が灯具の中心、U.yが灯具の間隔。
  vec3 warm=vec3(1.27,.98,.55);
  float below=smoothstep(2.11,1.99,y);
  vec3 c=col;
  float grit=hash17(floor(P.xy*230.)+floor(P.z*190.));
  if(k==${K.cloth}){
   vec2 t=vec2(u+d,y)*vec2(420.,390.);
   float slub=smooth17(vec2((u+d)*36.,y*5.))*.5+smooth17(vec2((u+d)*6.,y*52.))*.5;
   c*=.90+.20*slub+fade17(t)*.13*(sin(t.x)*sin(t.y));
   if(U.y>.5){
    float s=abs(fract(U.x+.5)-.5)*U.y;
    float pool=exp(-square17(s/(.25+.21*max(0.,2.05-y))));
    lit+=warm*below*(.32+1.42*pool)*exp(-1.25*max(0.,2.02-y));
   }else if(U.y<-.5){
    // 通路の壁。引掛けレールの円筒灯が放物線の光溜まりをつくる。
    float s=abs(fract((d-1.02)/3.05+.5)-.5)*3.05,h=max(.02,4.28-y);
    float cone=1.-smoothstep(.17+.36*sqrt(h),.34+.50*sqrt(h),s);
    lit+=vec3(1.05,.98,.84)*cone*.72*exp(-.23*h);
   }
  }else if(k==${K.wood}){
   vec2 g=vec2(U.x*2.6,U.y*74.+1.7*sin(U.x*2.3));
   float ring=mix(.5,smooth17(g),fade17(g));
   c*=.88+.17*ring+.08*smooth17(vec2(U.x*1.9,U.y*17.));
   if(inRoom>.5)lit+=warm*smoothstep(2.35,2.0,y)*exp(-1.05*max(0.,2.0-y))*.58;
  }else if(k==${K.floor}){
   float joint=max(seam17((u-.06)/1.82,.0011),seam17((d-.3)/9.1,.0003));
   c*=.965+.03*smooth17(vec2(u,d)*31.)-.12*joint;
   lit=vec3(1.,.985,.95)*overhead*.98;
   lit+=vec3(.93,1.,1.06)*day*entry*.25*(1.-inRoom);
   float side=min(min(u-${f(room.u0)},${f(room.u1)}-u),min(d-${f(room.d0)},${f(room.d1)}-d));
   lit+=inRoom*warm*.17*exp(-1.6*max(0.,side));
   lit+=pow(1.-facing,4.)*(.10+.42*day*entry*(1.-inRoom));
  }else if(k==${K.print}){
   vec4 t=texture2D(prints17,U);
   if(t.a<.4)discard;
   c*=t.rgb;
   if(inRoom>.5)lit=vec3(.77,.75,.68)+warm*.27*smoothstep(.95,1.95,y);
   else lit=vec3(d<0.?mix(.88,.45,night):.90);
  }else if(k==${K.mural}){
   c*=texture2D(mural17,U).rgb;
   // 光沢フィルムの継ぎ目と、天井灯・戸口の映り込み。
   c*=1.-.09*seam17((u-5.55)/1.03,.0008);
   vec3 r=reflect(-eye,n);
   lit=vec3(.80)+vec3(.93,1.,1.06)*day*entry*.24;
   // 筒形の灯具が映るぼやけた明るみ。
   float spot=square17(max(0.,1.-abs(fract((u+r.x*1.4)/2.7)-.5)*2.2))*exp(-square17((y-2.1-r.y*1.6)*1.5));
   c+=vec3(.15,.15,.145)*spot;
  }else if(k==${K.glow}){
   lit=vec3(1.);
  }else if(k==${K.screen}){
   c=texture2D(prints17,U).rgb*1.12;lit=vec3(1.);
  }else if(k==${K.gold}||k==${K.metal}||k==${K.lacquer}||k==${K.steel}){
   vec3 r=reflect(-eye,n);
   float rim=pow(1.-facing,3.5);
   float strip=smoothstep(.55,.98,r.y)*.55+.45*smoothstep(.86,.99,abs(sin(r.x*3.3+r.z*2.1)))*max(0.,r.y+.2);
   float gain=k==${K.gold}?.95:k==${K.metal}?.72:k==${K.lacquer}?.27:.14;
   vec3 tint=k==${K.gold}?c*vec3(1.25,1.12,.82):k==${K.metal}?c:vec3(.92,.96,1.);
   if(k==${K.gold})lit*=.70+.33*clamp(dot(n,normalize(vec3(-.2,.9,.5))),-.3,1.);
   if(inRoom>.5&&y<2.15)lit+=warm*.13;
   c=c*(.98+.05*grit)+tint*gain*(strip+rim*.5)/max(.4,overhead);
  }else if(k==${K.carpet}){
   vec2 t=P.xz*460.;
   c*=.90+.16*mix(.5,hash17(floor(t)),fade17(t))+.05*smooth17(P.xz*9.);
   lit+=.10*day*entry;
  }else if(k==${K.fur}){
   vec2 t=vec2(u*310.+d*270.,y*74.);
   c*=.60+.72*mix(.5,smooth17(t),fade17(t*.5));
   lit+=.16*pow(1.-facing,2.);
  }else if(k==${K.curtain}){
   c*=.55+.62*pow(.5+.5*sin(U.x*6.28318),1.2);
  }else if(k==${K.deck}){
   float w=abs(fract(u/.3)-.5)*2.;
   c*=.72+.36*smoothstep(.22,.55,w);
   lit*=.64;
  }else if(k==${K.panel}){
   c*=.965+.05*smooth17(vec2((u+d)*1.7,y*.6));
   lit*=.92+.08*smoothstep(0.,3.,y)+.24*smoothstep(2.8,5.2,y);
  }else c*=.97+.06*grit;
  gl_FragColor=vec4(haze(max(c*lit,vec3(0.)),P),1.);
 }`})
}
