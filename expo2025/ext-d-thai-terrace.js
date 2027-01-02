// タイ館の南のテラス席（丸い卓、木の折りたたみ椅子、鉢植えの針葉樹）と、売店の三角旗、電球、織物と花の飾り。
// 位置は大阪市の空中写真と、来場者2人の写真（はてなブログ 2025-07-02掲載、odekake.blog 2025年6月掲載）から。
// 日傘3張は共通部品P（ext-octagon-shades.js、P48）の物で、ここでは作らない。
import * as T from './lib/three.module.min.js'
export const tables=[[-12.05,-200.35],[-13.9,-200.05],[-15.55,-200.85],[-15.0,-198.15],[-13.55,-198.45]]
// 椅子 [卓の番号, 卓から見た方角（度）, 距離]
const seats=[[0,20,.72],[0,140,.70],[0,255,.76],[1,75,.72],[1,185,.70],[1,265,.76],[2,40,.74],[2,160,.70],[2,285,.72],[3,10,.76],[3,130,.72],[3,245,.70],[4,60,.72],[4,215,.76]]
export const chairs=seats.map(([t,a,d])=>{const r=a*Math.PI/180;return [tables[t][0]+Math.cos(r)*d,tables[t][1]+Math.sin(r)*d,r+Math.PI]})
export const pots=[[-12.95,-197.0],[-13.0,-196.35],[-13.3,-195.8],[-13.95,-195.65],[-14.6,-195.8],[-15.2,-196.1],[-15.7,-196.55],[-16.1,-197.1],[-16.35,-197.75],[-16.55,-198.4],[-16.7,-199.05],[-16.85,-199.7]]
export function thaiTerraceBlocked(x,z){
 if(x<-17.4||x>-11||z<-202.3||z>-195)return false
 const hit=(l,r)=>l.some(p=>Math.hypot(x-p[0],z-p[1])<r)
 return hit(tables,.50)||hit(chairs,.38)||hit(pots,.34)
}
const O=[-3.64,-185.73],S=[.06944,-.99759],at=(s,w,y)=>[O[0]+s*S[0]+w*S[1],y,O[1]+s*S[1]-w*S[0]]
const rnd=n=>{const x=Math.sin(n*91.7+13.3)*43758.5453;return x-Math.floor(x)}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
function maker(){
 const P=[],K=[],I=[]
 const face=(q,c)=>{const k=P.length/3;for(const p of q){P.push(...p);K.push(...c)}for(let i=1;i+1<q.length;i++)I.push(k,k+i,k+i+1)}
 // 2点を結ぶ角材。wは幅、hは厚み、sideは幅の向き
 const bar=(a,b,w,h,c,side)=>{const d=unit(sub(b,a));let s=side||(Math.abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]]);const n=unit(cross(d,s));s=unit(cross(n,d))
  const p=(e,i,j)=>[0,1,2].map(k=>e[k]+s[k]*i*w/2+n[k]*j*h/2),r=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const u=r[i],v=r[(i+1)%4];face([p(a,...u),p(a,...v),p(b,...v),p(b,...u)],c)}
  face(r.map(q=>p(b,...q)),c);face(r.map(q=>p(a,...q)).reverse(),c)}
 const disc=(x,y,z,r,c,n=20)=>face(Array.from({length:n},(_,k)=>{const a=-k/n*6.28319;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r]}),c)
 const drum=(x,z,y0,y1,r0,r1,c,n=16)=>{for(let k=0;k<n;k++){const a=k/n*6.28319,b=(k+1)/n*6.28319;face([[x+Math.cos(b)*r0,y0,z+Math.sin(b)*r0],[x+Math.cos(a)*r0,y0,z+Math.sin(a)*r0],[x+Math.cos(a)*r1,y1,z+Math.sin(a)*r1],[x+Math.cos(b)*r1,y1,z+Math.sin(b)*r1]],c)}}
 const ball=(p,r,c)=>{const n=12,m=8,q=(i,j)=>{const a=i/n*6.28319,b=j/m*3.14159;return [p[0]+r*Math.sin(b)*Math.cos(a),p[1]+r*Math.cos(b),p[2]+r*Math.sin(b)*Math.sin(a)]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)face([q(i+1,j),q(i,j),q(i,j+1),q(i+1,j+1)].reverse(),c)}
 const mesh=(name,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=true;return m}
 return {face,bar,disc,drum,ball,mesh}
}
const black=[.055,.056,.06],top=[.40,.41,.41],pine=[.61,.49,.38],pot=[.045,.045,.048]
function table(b,x,z,G){
 b.drum(x,z,G+.695,G+.72,.325,.325,black,24);b.disc(x,G+.72,z,.325,black,24);b.disc(x,G+.723,z,.308,top,24);b.disc(x,G+.6949,z,.325,black,24)
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,p=(r,y)=>[x+Math.cos(a)*r,G+y,z+Math.sin(a)*r],l=[p(.20,.70),p(.13,.52),p(.12,.34),p(.18,.14),p(.29,.0)];for(let k=0;k<4;k++)b.bar(l[k],l[k+1],.018,.018,black)}
 for(let k=0;k<10;k++){const p=i=>[x+.125*Math.cos(i/10*6.28319),G+.43,z+.125*Math.sin(i/10*6.28319)];b.bar(p(k),p(k+1),.012,.012,black)}
}
function chair(b,x,z,a,G,id){
 const f=[Math.cos(a),Math.sin(a)],r=[-f[1],f[0]],p=(u,v,y)=>[x+f[0]*u+r[0]*v,G+y,z+f[1]*u+r[1]*v],side=[r[0],0,r[1]],c=pine.map(v=>v*(.92+.16*rnd(id)))
 for(const s of[-1,1]){
  b.bar(p(.23,s*.205,0),p(-.23,s*.205,.80),.022,.042,c,side)   // 前の脚から背まで1本
  b.bar(p(-.29,s*.178,0),p(.17,s*.178,.425),.022,.036,c,side)  // 後ろの脚から座の前まで
  b.bar(p(-.17,s*.155,.425),p(.20,s*.155,.425),.022,.030,c,side)
 }
 for(let i=0;i<7;i++){const u=-.17+i*.0605;b.bar(p(u,-.20,.447),p(u,.20,.447),.046,.014,c.map(v=>v*(.94+.12*rnd(id*9+i))))}
 for(const y of[.655,.765]){const u=.23-y*.575;b.bar(p(u,-.20,y),p(u,.20,y),.062,.016,c,[-.5*f[0],.86,-.5*f[1]])}
 b.bar(p(-.225,-.178,.06),p(-.225,.178,.06),.022,.022,c);b.bar(p(.195,-.205,.06),p(.195,.205,.06),.022,.022,c)
}
function conifer(b,leaf,x,z,G,id){
 b.drum(x,z,G,G+.34,.125,.165,pot);b.drum(x,z,G+.34,G+.37,.178,.178,pot);b.disc(x,G+.37,z,.178,pot);b.disc(x,G+.372,z,.155,[.10,.075,.055])
 const tall=1.62+.42*rnd(id*3+1),lean=[.10*(rnd(id*5)-.5),.10*(rnd(id*7)-.5)]
 b.bar([x,G+.36,z],[x+lean[0]*.8,G+.36+tall*.8,z+lean[1]*.8],.026,.026,[.17,.12,.08])
 const n=420
 for(let i=0;i<n;i++){
  const t=.05+.95*i/n,a=i*2.39996+rnd(id+i),wide=.225*Math.pow(1-t,.62)*(.55+.45*Math.min(1,t*7))*(.60+.95*rnd(id*31+i)),y=G+.38+tall*t
  const cx=x+lean[0]*t,cz=z+lean[1]*t,ca=Math.cos(a),sa=Math.sin(a),l=.12+.15*rnd(i*3+id),w=.022+.020*rnd(i*7+id)
  const o=[cx+ca*wide*.55,y-.02,cz+sa*wide*.55],e=[cx+ca*(wide+.03),y+l,cz+sa*(wide+.03)],m=[(o[0]+e[0])/2+ca*.018,(o[1]+e[1])/2-.01,(o[2]+e[2])/2+sa*.018],k=.62+.62*rnd(i*11+id)
  const c=[.215*k+.03*rnd(i),.315*k,.150*k]
  leaf.face([o,[m[0]-sa*w,m[1],m[2]+ca*w],e,[m[0]+sa*w,m[1],m[2]-ca*w]],c)
 }
}
const DECK=.96
// 三角旗の色の順（写真の左から）
const flags=[[.02,.13,.60],[.86,.20,.03],[.74,.76,.78],[.03,.22,.74],[.62,.02,.06],[.74,.76,.78],[.86,.60,.02],[.80,.05,.25],[.86,.62,.02],[.02,.42,.12],[.80,.05,.25],[.86,.20,.03],[.02,.13,.60],[.62,.02,.06]]
function rail(b,cloth){
 const s0=11.2,s1=17.42,w=5.592,n=Math.round((s1-s0)/.31),p=(s1-s0)/n
 for(let i=0;i<n;i++){const s=s1-(i+.5)*p,c=flags[i%flags.length],d=.018+.03*rnd(i)
  cloth.face([at(s-.115,w,1.735),at(s+.115,w,1.735),at(s+.02*(rnd(i*3)-.5),w+d,1.735-.355)],c)}
 b.bar(at(s0,w,1.737),at(s1,w,1.737),.012,.016,[.70,.70,.68])
 const m=15,at2=i=>{const s=s0+(s1-s0)*i/m;return at(s,w+.045,1.50-.10*(i%2)+.05*rnd(i*13))}
 for(let i=0;i<=m;i++){const q=at2(i);if(i<m)b.bar(q,at2(i+1),.008,.008,black)
  b.bar([q[0],q[1]-.05,q[2]],[q[0],q[1]+.012,q[2]],.030,.030,black);b.ball([q[0],q[1]-.085,q[2]],.045,[.82,.82,.80])}
}
// 北の棟の西の面。uは外から見て左（北）から
const face2=(u,y,d)=>at(10.2+7.31-u,1.42+2.515+d,y)
function cloths(b,cloth){
 const gold=[.62,.33,.045],lines=[[.13,0],[.40,1],[2.17,1],[2.46,0]]
 const beast=[[[-.30,.05],[.24,.05],[.24,.28],[-.30,.24]],[[-.30,-.28],[-.20,-.28],[-.18,.08],[-.30,.08]],[[-.12,-.24],[-.03,-.24],[-.03,.08],[-.14,.08]],[[.05,-.28],[.13,-.28],[.13,.08],[.03,.08]],[[.17,-.24],[.25,-.24],[.25,.08],[.15,.08]],[[.16,.20],[.27,.14],[.34,.40],[.24,.42]],[[.24,.30],[.43,.28],[.43,.36],[.25,.43]],[[-.30,.22],[-.42,.02],[-.38,.0],[-.26,.16]]]
 lines.forEach(([u0,purple],l)=>{
  const c=purple?[.44,.17,.47]:[.66,.66,.63],w=.118,y0=3.70,step=.292,n=8
  const f=(u,y,d=0)=>face2(u0+u,y,.075+d+.012*Math.sin(y*5+l))
  for(let i=0;i<n;i++){const a=y0-i*step,z=a-step,k=.94+.12*rnd(l*9+i)
   cloth.face([f(-w,z),f(w,z),f(w,a),f(-w,a)],c.map(v=>v*k))
   for(const s of[-1,1])cloth.face([f(s*w-.010,z,.004),f(s*w+.010,z,.004),f(s*w+.010,a,.004),f(s*w-.010,a,.004)],gold)
   cloth.face([f(-w,a-.016,.005),f(w,a-.016,.005),f(w,a,.005),f(-w,a,.005)],gold)
   const m=(i+l)%2?1:-1;for(const q of beast)cloth.face(q.map(([x,y])=>f(x*m*.215,a-step*.52+y*.215,.006)),gold)
  }
  const e=y0-n*step,tip=Array.from({length:9},(_,k)=>{const a=Math.PI+k/8*Math.PI;return f(Math.cos(a)*w,e+Math.sin(a)*.15)});cloth.face(tip,c)
  b.bar(f(-w-.02,y0+.01),f(w+.02,y0+.01),.02,.02,gold);b.bar(f(0,e-.15),f(0,e-.24),.014,.014,[.45,.03,.05]);b.bar(f(0,y0),f(0,y0+.12),.03,.02,[.80,.28,.02])
 })
 // 白い花の網と、桃色のつぼみの房（2段）
 const f=(u,y)=>face2(3.40+u,y,.085),white=[.78,.78,.74],rose=[.80,.34,.50]
 for(const [y0,w,h]of [[3.88,.19,.34],[3.42,.25,.46]]){
  for(let i=0;i<6;i++){const t=-1+i*.4;for(const s of[-1,1]){let a=[t*w,y0],q=[a[0]+s*h*.75,y0-h];const lim=y=>w*(1-.85*(y0-y)/h);let last=a
   for(let k=1;k<=8;k++){const y=y0-h*k/8,x=a[0]+(q[0]-a[0])*k/8;if(Math.abs(x)>lim(y)+.01)break;b.bar(f(...last),f(x,y),.017,.017,white);last=[x,y]}}}
  b.bar(f(-w,y0),f(w,y0),.026,.026,white)
  for(let i=0;i<7;i++){const x=(-1+i/3)*w,y=y0-h*(1-Math.abs(x)/w)*.98,l=.10+.05*(i%2);b.bar(f(x,y),f(x,y-l),.014,.014,white);b.ball(f(x,y-l-.025),.032,rose);b.ball(f(x,y-l+.02),.022,white)}
 }
}
// 西の棟の北の端の下。車台の右の灯火と三角の反射板
function lamps(b){
 const f=(u,y)=>at(3.775+7.31+.0,7.12+u,y),d=(u0,u1,y0,y1,c)=>{const n=S,p=(u,y,o)=>{const q=f(u,y);return [q[0]+n[0]*o,q[1],q[2]+n[1]*o]};b.bar(p(u0,(y0+y1)/2,0),p(u1,(y0+y1)/2,0),y1-y0,.05,c,[0,1,0])}
 d(1.93,2.02,.76,.83,[.55,.55,.53]);d(2.02,2.10,.76,.83,[.70,.25,.02]);d(2.10,2.19,.76,.83,[.50,.02,.02])
 const o=.045,q=(u,y)=>{const a=f(u,y);return [a[0]+S[0]*o,a[1],a[2]+S[1]*o]};b.face([q(2.20,.73),q(2.38,.73),q(2.29,.885)].reverse(),[.62,.015,.03]);b.face([q(2.20,.73),q(2.38,.73),q(2.29,.885)],[.62,.015,.03])
}
export function thaiTerrace(scene,light,ground){
 const b=maker(),leaf=maker(),cloth=maker()
 for(const [x,z]of tables)table(b,x,z,ground(x,z))
 chairs.forEach(([x,z,a],i)=>chair(b,x,z,a,ground(x,z),i+1))
 pots.forEach(([x,z],i)=>conifer(b,leaf,x,z,ground(x,z),i+1))
 rail(b,cloth);cloths(b,cloth);lamps(b)
 const m=light.material(0,null,[1,1,1],true);m.side=T.DoubleSide
 scene.add(b.mesh('タイ館の南のテラス席',m),leaf.mesh('タイ館の南の鉢植えの葉',m),cloth.mesh('タイ館の売店の旗と織物',m))
}
