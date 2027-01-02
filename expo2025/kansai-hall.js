// 008 関西パビリオンの館内。入口の通路、中央の大関西広場、八つの府県の入口まわり。
// 平面と高さは関西広域連合の報告書にある設計図（2025年3月21日、1/200）を屋根の頂点と正面の扉へ合わせて読み取り、
// 色と形は同じ報告書の竣工写真、Panasonicの納入事例、会期中の来場者写真と照合した。
// 通路の挿絵、府県の写真、像と作品は複製せず、色の分布と大きさだけを置く。
// 兵庫、鳥取、徳島、京都の奥は、同じ平面図の点へ施工事例の写真の角を重ねて撮影位置を解き、高さと什器を決めた。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const CX=296.670027,CZ=-221.392389,C=.6857384,S=.7278481
const F=.14,W=1.83,H=3.1,R=5.88,LOW=2.8,TOP=4.95
export const hallPoint=(x,z)=>[CX+C*x-S*z,CZ+S*x+C*z]
const inner=(x,z)=>[C*(x-CX)+S*(z-CZ),-S*(x-CX)+C*(z-CZ)]
const rad=Math.PI/180
// 円から放射状に延びる九枚の壁。円側の端と外周側の端。
const fins=[[-5,-3.6,-15.2,-11.6],[-.95,-5.86,-3.2,-18.7],[4.05,-4.5,13.2,-14.9],[6.05,-.7,20.5,-2.4],[5.1,3.2,16.1,9.8],[2.02,5.68,2.02,18.7],[-2.02,5.68,-2.02,18.7],[-4.4,4.05,-14.1,13.3],[-5.95,.15,-20.6,.7]]
// 府県名、円周上の位置、垂れ幕の地色。並びは平面図、色は触れる展示の写真。
const names=[['福井','Fukui',-68],['滋賀','Shiga',-107.2],['三重','Mie',-148.4],['和歌山','Wakayama',163.5],['徳島','Tokushima',117.3],['鳥取','Tottori',77.3],['兵庫','Hyogo',38.7],['京都','Kyoto',-33.5]]
const flags=[['奈良県','Nara','#e8a040','#3a2417'],['兵庫県','Hyogo','#cf1f38','#fff'],['鳥取県','Tottori','#dccb48','#3b3514'],['徳島県','Tokushima','#1c4b98','#fff'],['和歌山県','Wakayama','#79a92c','#fff'],['三重県','Mie','#17864b','#fff'],['滋賀県','Shiga','#2b83c6','#fff'],['福井県','Fukui','#a3174f','#fff'],['京都府','Kyoto','#5f2a8c','#fff']]
// 通路の色の帯。壁は[奥行き,高さ]、床と天井は[横,奥行き]。報告書の五枚の写真で面ごとの交点を合わせた。
const bands=[
 ['L',[[15.35,H],[5.75,.95]],0x1580cc],['T',[[-W,15.35],[-1.5,18.9]],0x1580cc],
 ['L',[[18.75,.43],[16.3,H]],0x0b4aa8],['T',[[-W,16.3],[W,13.3]],0x0b4aa8],
 ['L',[[18.75,1.98],[15.85,H]],0xe8921c],['T',[[-W,15.85],[W,5.9]],0xe8921c],
 ['L',[[18.75,1.32],[14.8,0]],0x0c7d33],['B',[[-W,14.8],[1.4,5.75]],0x0c7d33],
 ['L',[[14.85,0],[9,H]],0xb8123f],['B',[[-W,14.85],[.2,18.3]],0xd4214f],['T',[[-W,9],[-.6,5.75]],0xb8123f],
 ['L',[[12.85,H],[11.2,0]],0x4b1a78],['B',[[-W,11.2],[W,9.56]],0x5b2390],['T',[[W,15.13],[-W,12.85]],0x4b1a78],
 ['R',[[15.13,H],[16.77,0]],0x5b1d86],['B',[[W,16.77],[-.75,18.3]],0x6a2796],
 ['R',[[9.56,0],[7.7,H]],0x4b1a78],['T',[[W,7.7],[.3,5.75]],0x4b1a78],
 ['R',[[18.72,2.33],[12.8,H]],0xe2cf10],['T',[[W,12.8],[1.2,5.75]],0xe2cf10],
 ['R',[[18.72,1],[11.2,0]],0xe0182a],['B',[[W,11.2],[1.3,5.75]],0xe0182a],
 ['R',[[13.23,H],[10.64,0]],0x6fc020],['B',[[W,10.64],[-W,7.28]],0x6fc020],['L',[[7.28,0],[5.85,1.58]],0x6fc020]
]
function builder(){
 const P=[],U=[],K=[],J=[]
 const vertex=(p,u,rgb)=>{
  const [x,z]=hallPoint(p[0],p[2])
  P.push(x,p[1],z);U.push(...u);K.push((rgb>>16)/255,(rgb>>8&255)/255,(rgb&255)/255)
 }
 // 材質の番号は u の十の位。v は天幕の明るさが届く割合、または貼り絵の縦位置。
 const plane=(q,rgb,kind=0,v=.6,uv)=>{
  const i=P.length/3
  q.forEach((p,j)=>vertex(p,uv?[kind*10+uv[j][0],uv[j][1]]:[kind*10+.5,v],rgb))
  for(let j=2;j<q.length;j++)J.push(i,i+j-1,i+j)
 }
 const flat=(poly,y,rgb,kind,v=.6,up=true)=>{
  const s=poly.map(p=>new T.Vector2(...p)),i=P.length/3
  for(const [x,z]of poly)vertex([x,y,z],[kind*10+.5,v],rgb)
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(s,[])){
   const n=(s[b].x-s[a].x)*(s[c].y-s[a].y)-(s[b].y-s[a].y)*(s[c].x-s[a].x)
   J.push(...((n<0)===up?[i+a,i+b,i+c]:[i+a,i+c,i+b]))
  }
 }
 // 水平の向き a を持つ箱。中心、幅、高さ、奥行き。
 const box=(x,y,z,w,h,d,rgb,kind=0,v=.6,a=0,tilt=0)=>{
  const c=Math.cos(a),s=Math.sin(a),e=Math.cos(tilt),f=Math.sin(tilt)
  const at=(i,j,k)=>{const u=i*w/2,m=j*h/2,n=k*d/2,t=m*e-n*f,r=m*f+n*e;return [x+c*u+s*r,y+t,z-s*u+c*r]}
  for(const q of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])plane(q.map(p=>at(...p)),rgb,kind,v)
 }
 const bar=(p,q,w,rgb,kind=0,v=.6,n=6)=>{
  const a=new T.Vector3(...p),b=new T.Vector3(...q),d=b.clone().sub(a).normalize()
  const s=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),t=new T.Vector3().crossVectors(s,d)
  const ring=c=>Array.from({length:n},(_,i)=>{const r=(i+.5)*2*Math.PI/n;return c.clone().addScaledVector(s,w*Math.cos(r)).addScaledVector(t,w*Math.sin(r)).toArray()})
  const m=ring(a),o=ring(b)
  for(let i=0;i<n;i++){const j=(i+1)%n;plane([m[j],m[i],o[i],o[j]],rgb,kind,v)}
 }
 const tube=(x,z,y,h,r,rgb,kind=0,v=.6,n=18,r2=r)=>{
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
   plane([[x+r*Math.sin(a),y,z+r*Math.cos(a)],[x+r*Math.sin(b),y,z+r*Math.cos(b)],[x+r2*Math.sin(b),y+h,z+r2*Math.cos(b)],[x+r2*Math.sin(a),y+h,z+r2*Math.cos(a)]],rgb,kind,v)
  }
  flat(Array.from({length:n},(_,i)=>[x+r2*Math.sin(i*2*Math.PI/n),z+r2*Math.cos(i*2*Math.PI/n)]),y+h,rgb,kind,v)
 }
 // 位置と太さの列をつなぐ筒。向きは前後の点の中間でそろえる。
 const loft=(q,rgb,kind,n=9)=>{
  const pts=q.map(p=>new T.Vector3(p[0],p[1],p[2])),rings=pts.map((p,i)=>{
   const d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
   const s=new T.Vector3().crossVectors(d,Math.abs(d.y)>.93?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),t=new T.Vector3().crossVectors(s,d)
   return Array.from({length:n},(_,k)=>{const a=k*2*Math.PI/n;return p.clone().addScaledVector(s,q[i][3]*Math.cos(a)).addScaledVector(t,q[i][3]*Math.sin(a)).toArray()})
  })
  for(let i=1;i<rings.length;i++)for(let k=0;k<n;k++){const m=(k+1)%n;plane([rings[i-1][m],rings[i-1][k],rings[i][k],rings[i][m]],rgb,kind,1)}
 }
 // 上から見た線に沿う壁。表は進行方向の左側。
 const wall=(x,z,u,w,l,h,rgb,kind=0,v=.6,t=.08)=>{
  const a=Math.atan2(-(w-z),u-x)
  box((x+u)/2,(l+h)/2,(z+w)/2,Math.hypot(u-x,w-z),h-l,t,rgb,kind,v,a)
 }
 return {plane,flat,box,bar,tube,loft,wall,count:()=>J.length/3,geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('color',new T.Float32BufferAttribute(K,3))
  g.setIndex(J);g.computeVertexNormals();return g
 }}
}
const polar=(r,a)=>[r*Math.sin(a*rad),r*Math.cos(a*rad)]
// 貼り絵の番地。幅2048、高さ1024。
const sheet=(x,y,w,h)=>[[x/2048,1-(y+h)/1024],[(x+w)/2048,1-(y+h)/1024],[(x+w)/2048,1-y/1024],[x/2048,1-y/1024]]

// 鳥取の六角の室と折上げ天井の角。壁の鏡、床の砂、天井の反射も同じ値から計算する。
const hexagon=[[12,-.62],[16.52,-1.03],[18.95,2.45],[17.38,6.52],[13.02,6.93],[10.42,3.42]]
const coffer=[[13.5,1.5],[15.45,1.28],[16.49,2.71],[15.82,4.37],[14.06,4.61],[12.98,3.19]]
const DUNE=3.5,DOME=4
// 兵庫の湾曲した映像面。中心、半径、+x から測った両端の角度。
const curve={x:4.555,z:11.864,r:4.879,from:-56,to:58.6}
const onCurve=(a,r=curve.r)=>[curve.x+r*Math.cos(a*rad),curve.z+r*Math.sin(a*rad)]
const arcOf=(n,r)=>Array.from({length:n+1},(_,i)=>onCurve(curve.from+(curve.to-curve.from)*i/n,r))
// 徳島の円い部屋の中心と内側の半径。
const pool=[12.05,-6.25],POOL=4.3
const around=(r,a)=>[pool[0]+r*Math.sin(a*rad),pool[1]+r*Math.cos(a*rad)]
// 二点を結ぶ壁の座標。s は始点からの長さ、t は壁から部屋の側への距離。部屋から見て右が s の向き。
const run=(a,b)=>{
 const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l]
 return {l,turn:Math.atan2(-d[1],d[0]),at:(s,t=0)=>[a[0]+d[0]*s-d[1]*t,a[1]+d[1]*s+d[0]*t]}
}
const edge=i=>run(hexagon[i],hexagon[(i+1)%6])
// 鳥取の入口は北側の壁の両開き、出口は南西の壁の片開き。壁の始点からの幅。
const inDoor=[2.54,4.14],outDoor=[3.27,4.12]
function entrance({plane,flat,box,bar}){
 const z0=5.75,z1=18.95,deep=17.42,low=.015,end=18.68
 const y=z=>z<deep?F:z>end?low:F+(low-F)*(z-deep)/(end-deep)
 for(const [a,b]of [[z0,deep],[deep,end],[end,z1]]){
  plane([[-W,y(b),b],[W,y(b),b],[W,y(a),a],[-W,y(a),a]],0x5a5654,5)
  plane([[-W,y(a),a],[-W,F+H,a],[-W,F+H,b],[-W,y(b),b]].reverse(),0x4d4947,5)
  plane([[W,y(a),a],[W,F+H,a],[W,F+H,b],[W,y(b),b]],0x4d4947,5)
 }
 plane([[-W,F+H,z0],[W,F+H,z0],[W,F+H,z1],[-W,F+H,z1]],0x4a4647,5)
 // 扉の上の下がり壁と、通路の奥で円環を受ける壁の小口。
 plane([[-W,2.62,z1],[W,2.62,z1],[W,F+H,z1],[-W,F+H,z1]].reverse(),0x1f1e1f)
 for(const s of [-1,1])box(s*(W+.1),F+H/2,z0-.03,.2,H,.05,0x191819,0,.4)
 // 色の帯は壁と天井では4cm浮かせ、床では印刷と同じ面に置く。
 const width=.29,lift=.04
 // 床の帯は坂の折れ目で分ける。
 const pieces=bands.flatMap(b=>{
  const [f,[p,q],rgb]=b
  if(f!=='B'||q[1]<=deep)return [b]
  const k=(deep-p[1])/(q[1]-p[1]),m=[p[0]+(q[0]-p[0])*k,deep]
  return [[f,[p,m],rgb],[f,[m,q],rgb]]
 })
 for(const [face,[p,q],rgb]of pieces){
  const wall=face==='L'||face==='R',s=face==='L'?-1:1
  const point=([a,b],o,e)=>{
   if(wall)return [s*(W-e*lift),F+Math.min(H,Math.max(0,b+o[1])),a+o[0]]
   return [Math.max(-W,Math.min(W,a+o[0])),face==='T'?F+H-e*lift:y(b+o[1])+.006,b+o[1]]
  }
  const d=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...d),n=[-d[1]/l*width/2,d[0]/l*width/2],m=n.map(v=>-v)
  // 面の端では隣の面の帯へ続くよう、長手方向へ少し伸ばして面の内側で切る。
  const ext=d.map(v=>v/l*.12),a=[p[0]-ext[0],p[1]-ext[1]],b=[q[0]+ext[0],q[1]+ext[1]]
  const quad=[point(a,n,1),point(b,n,1),point(b,m,1),point(a,m,1)]
  plane(quad,rgb,7)
  if(face!=='B')for(const o of [n,m])plane([point(a,o,0),point(b,o,0),point(b,o,1),point(a,o,1)],0xf5e9b0,6)
 }
 // 坂の両脇の二段手すり。
 for(const s of [-1,1]){
  const x=s*(W-.1)
  for(const h of [.72,.95]){bar([x,h+.03,18.62],[x,h+F,17.35],.019,0x8a6b50,17);bar([x,h+F,17.35],[x,h+F,16.86],.019,0x8a6b50,17)}
  for(const z of [18.5,17.35,16.92])bar([x,y(z),z],[x,.97+y(z),z],.022,0x7d6250,17)
 }
 for(const [x,z]of [[.5,17.3],[-.3,14.2],[.35,11.1],[-.3,8]]){
  for(const o of [-.045,.045])box(x,F+H-.006,z+o,1.2,.012,.045,0xd7d6d4,0,.7)
  box(x-1.18,F+H-.008,z-.06,.27,.014,.27,0x0c0c0d,0,.3)
 }
 // 左の組は外へ開き、右の組は閉じる。黒い桟は外装側に残る。
 const white=0xe4e3de
 for(const x of [-1.72,-.055]){
  for(const z of [19.17,20.02])box(x,1.29,z,.05,2.5,.085,white,16)
  for(const h of [.11,2.49])box(x,h,19.595,.05,.13,.77,white,16)
  bar([x+(x<-1?.07:-.07),.86,19.92],[x+(x<-1?.07:-.07),1.5,19.92],.014,0xb9b9b7,17)
 }
 box(.905,.11,19.05,1.72,.13,.05,white,16);box(.905,2.5,19.05,1.72,.13,.05,white,16)
 for(const x of [.06,.86,.95,1.75])box(x,1.3,19.05,.085,2.5,.05,white,16)
}
function circle({plane,flat,box,bar,tube}){
 const N=72,ring=(r,a)=>polar(r,a*360/N)
 flat(Array.from({length:N},(_,i)=>ring(6.02,i)),F,0x4d5866,8,1)
 for(let i=0;i<N;i++){
  const a=ring(R,i),b=ring(R,i+1),c=ring(6.48,i),d=ring(6.48,i+1)
  const v=(p,y)=>[p[0],F+y,p[1]]
  const u=[[i/N,0],[(i+1)/N,0],[(i+1)/N,1],[i/N,1]].map(([x,y])=>[x*.998+.001,y])
  plane([v(b,LOW+.36),v(a,LOW+.36),v(a,TOP),v(b,TOP)],0xffffff,3,1,[u[1],u[0],u[3],u[2]])
  plane([v(b,LOW),v(a,LOW),v(a,LOW+.36),v(b,LOW+.36)],0x3d3f4b,0,.6)
  plane([v(a,LOW),v(b,LOW),v(d,LOW),v(c,LOW)],0x26272d,0,.4)
  plane([v(c,LOW),v(d,LOW),v(d,TOP),v(c,TOP)],0xb9b8b6,0,.7)
  plane([v(b,TOP),v(a,TOP),v(c,TOP),v(d,TOP)],0x202126,0,.9)
 }
 for(const [,name,a]of names){
  const i=names.findIndex(n=>n[1]===name),w=name.length*.115+.36,q=sheet(1024+(i%2)*256,(i>>1)*64,256,64)
  const cut=(name.length*18.4+74)/256,k=[[q[0][0],q[0][1]],[q[0][0]+cut*.125,q[0][1]],[q[0][0]+cut*.125,q[2][1]],[q[0][0],q[2][1]]]
  const half=w/R/2,l=[(R-.012)*Math.sin(a*rad+half),(R-.012)*Math.cos(a*rad+half)],m=[(R-.012)*Math.sin(a*rad-half),(R-.012)*Math.cos(a*rad-half)]
  // 広場の内側から読む向き。
  plane([[l[0],F+LOW+.06,l[1]],[m[0],F+LOW+.06,m[1]],[m[0],F+LOW+.3,m[1]],[l[0],F+LOW+.3,l[1]]],0xffffff,1,1,k)
 }
 // 天幕の内側。頂部から外周へ36/100で下がり、鉄骨は中心から十二本と三段の輪。
 const hex=(r,y)=>Array.from({length:6},(_,i)=>{const [x,z]=polar(r/.8660254,30+60*i);return [x,y,z]})
 const eave=hex(18.7,F+4.95),peak=[0,F+11.75,0]
 for(let i=0;i<6;i++){
  const j=(i+1)%6
  plane([eave[j],eave[i],peak],0xf3f1ea,4)
  const front=eave[i][2]>1&&eave[j][2]>1,side=(a,b,l)=>plane([[a[0],l,a[2]],[b[0],l,b[2]],[b[0],F+4.95,b[2]],[a[0],F+4.95,a[2]]].reverse(),0xe6e4dd,4)
  if(front){const g=Math.sign(eave[i][0])*(W+.2);side(eave[i],[g,0,eave[i][2]],F);side([g,0,eave[i][2]],[-g,0,eave[i][2]],F+H);side([-g,0,eave[i][2]],eave[j],F)}
  else if(i===1){side(eave[1],[13.106,0,-14.7],F);side([13.106,0,-14.7],eave[2],F+4)}
  else if(i===2){side(eave[2],[-3.1,0,-18.7],F+4);side([-3.1,0,-18.7],eave[3],F)}
  else side(eave[i],eave[j],F)
  const roof=(p,k)=>[p[0]*k,F+11.55-6.8*k,p[2]*k],mid=eave[i].map((v,n)=>(v+eave[j][n])/2)
  bar(roof(eave[i],1),roof(eave[i],.015),.17,0xe2e0da,16,1,4)
  bar(roof(mid,1),roof(mid,.015),.13,0xe2e0da,16,1,4)
  for(const k of [.25,.5,.75])bar(roof(eave[i],k),roof(eave[j],k),k===.5?.1:.07,0xd8d6d0,16,1,4)
  const e=eave[i].map(v=>v*.5),g=eave[j].map(v=>v*.5)
  bar([(e[0]+g[0])/2,F+5.05,(e[2]+g[2])/2],[0,F+11.2,0],.09,0xdcdad4,16,1,4)
  bar([e[0],F+5.05,e[2]],[g[0],F+5.05,g[2]],.07,0xd8d6d0,16,1,4)
  // 円環の上の投光器。
  const [x,z]=polar(6.15,60*i+18);box(x,F+TOP+.3,z,.28,.3,.4,0x18181b,17,.8,(60*i+198)*rad,.4)
 }
 for(const a of [-52,-8,38,83,128,172,-142,-97]){
  const p=polar(9.2,a);box(p[0],F+7.55,p[1],1.25,.07,.12,0xfff1d6,18,1,(a+90)*rad)
 }
 tube(0,0,F,11.1,.14,0xc9c7c1,16,1,12)
 // 円卓。白い門形の脚九枚の間に木の天板、中央から外へ反る九枚の垂れ幕。
 const y=F+.79
 for(let k=0;k<9;k++){
  const a=20+40*k,arc=(r,t)=>polar(r,t)
  const poly=[...[0,1,2,3,4].map(i=>arc(2.16,a+3.4+33.2/4*i)),...[4,3,2,1,0].map(i=>arc(.8,a+3.4+33.2/4*i))]
  flat(poly,y,0xc8874c,10,1);flat(poly,y-.045,0x9d683a,10,.5,false)
  for(let i=0;i<4;i++){const p=poly[i],q=poly[i+1];plane([[p[0],y-.045,p[1]],[q[0],y-.045,q[1]],[q[0],y,q[1]],[p[0],y,p[1]]],0xb9793f,10,.8)}
  const line=[[.9,0],[1.78,0],[2.2,.66],[2.265,.76],[2.25,.835],[2.16,.88],[.9,.88]]
  const n=[Math.cos(a*rad),-Math.sin(a*rad)],d=[Math.sin(a*rad),Math.cos(a*rad)],w=.085
  const at=([r,h],s)=>[d[0]*r+n[0]*w*s,F+h,d[1]*r+n[1]*w*s]
  for(const s of [-1,1]){const q=line.map(p=>at(p,s));plane(s<0?q.reverse():q,0xf2f0ec,0,1)}
  line.forEach((p,i)=>{const q=line[(i+1)%line.length];plane([at(p,1),at(p,-1),at(q,-1),at(q,1)],i===1||i===2?0xe8e6e2:0xf4f2ee,0,1)})
  // 幕の断面は報告書の広場の写真からカメラを解いて逆算。高さ約8m、上端は中心から約2.7m。
  const curve=[[.8,1.42],[1.4,1.27],[2.2,1.19],[3.1,1.18],[4.1,1.28],[5.1,1.5],[6,1.8],[6.8,2.14],[7.5,2.46],[8,2.72]],t=40*k*rad,half=.2875
  const total=curve.length-1,ax=[Math.cos(t),-Math.sin(t)],ou=[Math.sin(t),Math.cos(t)],u0=k*113/2048+.0006,u1=(k*113+112)/2048
  for(let i=0;i<total;i++){
   const [h,r]=curve[i],[g,s]=curve[i+1],e=(h-.8)/7.2,f=(g-.8)/7.2
   const v=(r,h,m)=>[ou[0]*r+ax[0]*half*m,F+h,ou[1]*r+ax[1]*half*m]
   plane([v(r,h,-1),v(r,h,1),v(s,g,1),v(s,g,-1)],0xffffff,1,1,[[u0,e],[u1,e],[u1,f],[u0,f]])
   plane([v(r-.012,h,1),v(r-.012,h,-1),v(s-.012,g,-1),v(s-.012,g,1)],0xd9d6d0,0,1)
  }
 }
}
function booths(kit){
 const {plane,flat,box,bar,tube,wall}=kit
 const dark=0x5c5c64
 const arc=(a,b,r=6.02)=>Array.from({length:7},(_,i)=>polar(r,a+(b-a)*i/6))
 for(const [x,z,u,w]of fins)if(Math.abs(x)!==2.02)wall(x,z,u,w,F,F+4,dark,0,.35,.22)
 for(const s of [-1,1])wall(s*2.12,5.74,s*2.12,18.7,F,F+4,s<0?dark:0xe9e8e4,0,.4,.16)
 // 京都。入口は暗い二本の柱と高さ2.8mの下がり壁。奥は kyoto で置く。
 flat([...arc(-47.4,-19.5),[-2.2,18.6],[-10.85,18.6],[-14,13.2]],F,0x4b4a49,9,.35)
 wall(-5.5,5.85,-4.75,6.15,F,F+4,0x333237,0,.3,.42);wall(-3.35,6.85,-2.6,7.1,F,F+4,0x333237,0,.3,.42);wall(-5.5,5.85,-2.6,7.1,F+2.8,F+4,0x333237,0,.3,.4)
 // 福井。土色の壁に切文字、木の受付、恐竜の骨組みを思わせる台。
 flat([...arc(-88.6,-47.4),[-13.9,13],[-20.4,1.6]],F,0x55524c,8,.45)
 wall(-15.6,.52,-6.12,.42,F,F+4,0xcbb48d,13,.9,.1);wall(-8.05,7.35,-4.6,4.4,F,F+4,0x9c8a6e,13,.6,.08)
 wall(-8.1,7.2,-12.1,3.2,F,F+4,0x9c7f59,13,.6,.12);wall(-12.1,3.2,-16.2,6.9,F,F+4,0x9c7f59,13,.5,.12);wall(-16.1,2.6,-12.1,3.2,F,F+3.6,0x9c7f59,13,.5,.1)
 plane([[-10.2,F+1.62,.53],[-7,F+1.62,.505],[-7,F+2.62,.505],[-10.2,F+2.62,.53]],0xffffff,1,1,sheet(1024,256,512,160))
 box(-8.65,F+.52,1.05,2.7,1.04,.62,0x7b4c2c,10,.9);box(-8.65,F+1.06,1.05,2.84,.05,.74,0x936039,10,1)
 box(-11.35,F+2.35,.62,1.22,.7,.06,0x274b46,19,1);tube(-7.55,4.75,F,.46,.95,0xa5794f,13,1,9,.8)
 // 観光案内の板。写真では出口の開口の右の壁。
 {const r=run([-12.1,3.2],[-8.1,7.2]),[p,q]=[r.at(1.9,-.075),r.at(3.6,-.075)];plane([[q[0],F+1.35,q[1]],[p[0],F+1.35,p[1]],[p[0],F+1.85,p[1]],[q[0],F+1.85,q[1]]],0xffffff,1,1,sheet(1440,900,204,60))}
 dinosaur(kit)
 // 滋賀。黒い入口。奥の幕と冊子棚。
 flat([...arc(-125.8,-88.6),[-20,.4],[-15,-11.2]],F,0x2b2b2e,8,.35)
 flat([[-5.95,0],[-5.1,-3.5],[-15,-11.2],[-20,.4]],F+2.9,0x2f2f33,0,.3,false)
 wall(-9.5,-.1,-9.8,-2,F,F+2.9,0x55555d,0,.3,.12);wall(-9.9,-2.1,-8.7,-5.2,F,F+2.9,0x55555d,0,.3,.12)
 wall(-15,.1,-6.1,-.08,F,F+2.95,0x5b5b63,0,.4,.1)
 for(let r=0;r<6;r++)for(let i=0;i<5;i++)box(-9.66+.03*i*1.2-.0*r,F+.7+.27*r,-2.55-.21*i,.05,.2,.15,[0x8f9aa0,0xb7a988,0x7f97a7,0xa9b6a2,0xb9b4ab][(i*3+r*2)%5],0,.8,1.94)
 for(let i=0;i<24;i++){const a=i*Math.PI/12;box(-7.7+.13*Math.cos(a),F+1.95+.13*Math.sin(a),-.165,.03,.012,.004,0xc9c9c6,0,.9)}
 // 三重。青い折れ面のトンネルと、右側の開いた部屋。
 flat([...arc(-170.9,-125.8),[-15.1,-11.5],[-11,-18.6],[-3.3,-18.6]],F,0x4a4d5b,8,.6)
 tunnel(kit)
 wall(-3.3,-7.75,-8.9,-12,F,F+3.2,0x4c4d57,0,.4,.12)
 // 和歌山。吹き抜けの明るい部屋に八本の映像の柱、左の壁画、奥のカウンター。
 flat([...arc(138,189.1),[-3.1,-18.7],[-4.4,-23.6],[13.4,-23.6],[13,-14.7]],F,0x8f8f8d,9,1)
 wall(-1.02,-6.2,-3.02,-18.7,F,F+4,0xe4e3df,15,.9,.05)
 wall(4.25,-4.95,13,-14.75,F,F+4,0xd9d8d3,0,.8,.05)
 wall(13.3,-23.5,-4.3,-23.5,F,F+4,0xcab08a,0,.6,.1);wall(-4.35,-23.5,-3.1,-18.7,F,F+4,0xd9d8d3,0,.6,.1);wall(13.3,-14.7,13.3,-23.5,F,F+4,0xd9d8d3,0,.6,.1)
 flat([[-4.4,-18.7],[10.8,-18.7],[13.11,-14.7],[13.4,-14.7],[13.4,-23.6],[-4.4,-23.6]],F+4,0xc7c5bf,0,.5,false)
 box(5.2,F+.55,-20.6,8.4,1.1,.6,0x8c6238,10,.7);box(5.2,F+1.12,-20.6,8.6,.05,.75,0xa9763f,10,.9)
 for(let i=0;i<7;i++){box(2+i*1.05,F+.36,-19.55,.4,.72,.4,0x5c4630,10,.7);box(1.8+i*1.15,F+2.2,-23.38,.95,1.5,.06,0xe9bd72,18,.4)}
 for(const [x,z]of [[2.5,-17],[4.55,-17.35],[6.7,-17.35],[8.7,-16.75],[9.55,-14.85],[8.75,-12.95],[7.35,-11.35],[5.8,-9.95]]){
  const a=Math.atan2(6.1-x,-14.4-z),c=Math.cos(a),s=Math.sin(a),out=[]
  for(let i=0;i<20;i++){const t=i*Math.PI/10,cap=t<Math.PI;out.push([.2*Math.cos(t),(cap?2.35:.35)+.2*Math.sin(t)])}
  const v=([u,h],d)=>[x+c*u+s*d,F+h,z-s*u+c*d]
  plane(out.map(p=>v(p,.05)),0xffffff,20,1,out.map(([u,h])=>[u*2+.5,h*.37]))
  plane([...out].reverse().map(p=>v(p,-.05)),0xffffff,20,1,[...out].reverse().map(([u,h])=>[u*2+.5,h*.37]))
  out.forEach((p,i)=>{const q=out[(i+1)%20];plane([v(p,.05),v(p,-.05),v(q,-.05),v(q,.05)],0x9a1f2e,0,1)})
  box(x,F+.08,z,.5,.16,.34,0x232324,17,.8,a)
 }
 tube(6.1,-14.4,F,.22,1.32,0x5e4931,10,1,28)
 for(let i=0;i<46;i++){const a=i*2.4,r=.17*Math.sqrt(i);const h=.35+.5*((i*37)%11)/11;bar([6.1+r*Math.sin(a),F+.2,-14.4+r*Math.cos(a)],[6.1+(r+.16)*Math.sin(a+.5),F+.22+h,-14.4+(r+.16)*Math.cos(a+.5)],.045,[0x3f6b34,0x578a3e,0x2f5630][i%3],0,1,3)}
 box(2.7,F+.45,-8.6,1.2,.12,1.2,0x2a1c14,17,1);for(const o of [-.36,.36])bar([2.7+o,F+.38,-10],[2.7+o,F+.38,-7.2],.045,0x6d4426,10,1)
 box(2.7,F+.82,-8.6,.66,.62,.66,0x2f2118,17,1);for(const h of [.54,1.1])box(2.7,F+h,-8.6,.72,.05,.72,0xc79a3a,17,1);for(let i=0;i<6;i++){const h=.6*Math.pow(1-i/6,1.4)+.05;box(2.7,F+1.17+.065*i,-8.6,2*h,.075,2*h,i%2?0xb98c30:0xd2a540,17,1)}
 bar([2.7,F+1.52,-8.6],[2.7,F+1.86,-8.6],.05,0xf0cb62,17,1);for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]])bar([2.7+i*.6,F+1.18,-8.6+j*.6],[2.7+i*.6,F+.72,-8.6+j*.6],.035,0xb3222c,0,1)
 // 徳島。紺の曲面に挟まれた口と木の格子戸、奥に青い布の円い部屋。
 flat([...arc(96.6,138),[13,-14.7],[20.3,-2.6]],F,0x23365e,8,.5)
 const throat=(p)=>{for(let i=1;i<p.length;i++)wall(...p[i-1],...p[i],F,F+3.3,0x182c57,0,.55,.07)}
 throat([[4.25,-4.35],[5.2,-4.75],[6.2,-5.6],[7,-6.8],[7.55,-8.2]]);throat([[6.1,-.95],[7,-1.6],[8.2,-2.05],[9.4,-2.05],[10.6,-1.9]])
 for(const [x,z,a,wide]of [[4.98,-4.35,-.5,1.62],[6.2,-1.78,.5,1.15]]){
  for(let i=0;i*.15<wide;i++)box(x+Math.cos(a)*(i*.15-wide/2+.05),F+1.3,z-Math.sin(a)*(i*.15-wide/2+.05),.032,2.55,.03,0xb98a4e,10,1,a)
  for(let j=0;j<15;j++)box(x,F+.08+j*.18,z,wide,.03,.035,0xb98a4e,10,1,a)
  for(const s of [-1,1])box(x+s*Math.cos(a)*(wide/2+.04),F+1.35,z-s*Math.sin(a)*(wide/2+.04),.07,2.7,.07,0x14264d,0,.8,a)
 }
 tube(6.75,-2.5,F,.72,.3,0x1c3a6a,10,1,18,.36);tube(6.75,-2.5,F+.72,.012,.33,0x5d4022,10,1,18)
 // 鳥取。円へ向く白い掲示の壁と受付、足元の芝の帯。奥は鏡張りの砂の部屋の外側。
 flat([...arc(57.9,96.6),[20.2,-2],[21.3,0],[16,9.6]],F,0xc9b48c,13,.9)
 const face=(u,h)=>[6.16+4.1*u,F+h,-.545-.485*u]
 plane([face(0,0),face(1,0),face(1,3.95),face(0,3.95)],0xf1efe9,0,1)
 plane([face(.02,.3),face(.98,.3),face(.98,3.22),face(.02,3.22)].map(([x,y,z])=>[x+.002,y,z+.012]),0xffffff,1,1,sheet(1536,0,512,416))
 box(8.2,F+.03,-.6,4.1,.06,.3,0x7ea94b,13,1,.118);box(8.05,F+.6,-.28,.5,1.2,.1,0x1c1c1e,0,.9,.118,-.2)
 // 受付の控えを囲う茶色の壁と画面、向かいの赤い壁と本棚。三体の像と漫画の絵は置かない。
 for(const [a,b,c,d]of [[9.85,.5,9.2,3.72],[9.2,3.72,10,4.15],[9.85,.5,11.22,.98],[11.9,-1.32,11.95,-.66]])wall(a,b,c,d,F,F+3.6,0x6f5a47,13,.7,.1)
 box(9.31,F+2.35,2.75,1.23,.71,.06,0x101214,17,.5,-Math.atan2(3.22,-.65));plane([[9.27,F+2.02,2.18],[9.03+.1,F+2.02,3.31],[9.03+.1,F+2.68,3.31],[9.27,F+2.68,2.18]],0x5f8f9f,19,.8)
 {
  const r=run([9.2,5.66],[5.3,3.32]),put=(s,h,t,w,e,d,rgb,kind=0,v=.8)=>{const [x,z]=r.at(s,t);box(x,F+h,z,w,e,d,rgb,kind,v,r.turn)}
  put(2.2,1.75,.13,3,3.1,.04,0x3a3a40,0,.5);put(2.2,2.95,.16,3,.7,.03,0xc0202c,0,.8)
  const [p,q]=[r.at(.75,.185),r.at(3.65,.185)];plane([[p[0],F+2.66,p[1]],[q[0],F+2.66,q[1]],[q[0],F+3.24,q[1]],[p[0],F+3.24,p[1]]],0xffffff,1,1,sheet(1536,420,512,102))
  // 棚の奥の作家名の札。来場者から見て左から黄、赤、青。
  for(let i=0;i<3;i++){const s=1.57+.63*i,[p,q]=[r.at(s-.25,.204),r.at(s+.25,.204)];plane([[p[0],F+1.862,p[1]],[q[0],F+1.862,q[1]],[q[0],F+1.945,q[1]],[p[0],F+1.945,p[1]]],0xffffff,1,1,sheet(1140,900+i*30,156,26))}
  put(2.2,1.02,.18,1.9,1.9,.03,0xb08a58,10,.7);for(const h of [.07,.45,.83,1.21,1.59,1.97])put(2.2,h,.31,1.9,.03,.26,0xc9a877,10,.9);for(const s of [1.26,1.88,2.52,3.14])put(s,1.02,.31,.03,1.9,.26,0xc9a877,10,.85)
  for(let i=0;i<15;i++){const row=i/3|0,top=row>3;put(1.57+.63*(i%3)+.03*((i*5)%4-1.5),top?1.707:.23+.38*row,.3,.3+.04*((i*3)%4),top?.2:.24+.02*(i%3),.15,[0xb9b2a4,0x7d8b93,0xa8574c,0xc7b06a,0x68776a][i*3%5],0,.7)}
 }
 // 兵庫。床は扇形のまま、白い廊下と奥は hyogo で置く。
 flat([...arc(19.5,57.9),[15.9,9.6],[10.85,18.6],[2.2,18.6]],F,0x53524f,9,.8)
}
// 円卓の九つの区。来場者から見て左に白い丸台と触れる展示、中ほどに案内札、右に青い敷物と赤い押印具。
// 並びは竣工写真の奈良・京都・兵庫の区、品目と形は報告書31〜33頁。狸、熊、鬼面、緑の人形、押印の絵柄は作らない。
function touch(kit){
 const {plane,box,bar,flat}=kit,y=F+.79
 for(let k=0;k<9;k++){
  const a=40*k*rad,c=Math.cos(a),s=Math.sin(a)
  // u は来場者の右、r は中心からの距離、h は天板からの高さ。
  const at=(u,r,h=0)=>[s*r+c*u,y+h,c*r-s*u]
  const spot=(u,r)=>[s*r+c*u,c*r-s*u]
  const put=(u,r,h,w,t,d,rgb,kind=0,turn=0,tilt=0)=>{const [x,,z]=at(u,r);box(x,y+h+t/2,z,w,t,d,rgb,kind,1,a+turn,tilt)}
  const rod=(p,q,w,rgb,n=5)=>bar(at(...p),at(...q),w,rgb,17,1,n)
  // 断面を回して作る器。
  const lathe=(u,r,line,n=16)=>{
   for(let i=1;i<line.length;i++)for(let j=0;j<n;j++){
    const [m,h,rgb]=line[i-1],[o,l,tone]=line[i],p=j*2*Math.PI/n,q=(j+1)*2*Math.PI/n
    const v=(g,e,t)=>at(u+g*Math.sin(t),r+g*Math.cos(t),e),f=tone??rgb
    plane(m?o?[v(m,h,p),v(m,h,q),v(o,l,q),v(o,l,p)]:[v(m,h,p),v(m,h,q),v(o,l,p)]:[v(m,h,p),v(o,l,q),v(o,l,p)],typeof f==='function'?f(j):f,0,1)
   }
  }
  const disc=Array.from({length:20},(_,i)=>spot(-.25+.2*Math.sin(i*Math.PI/10),1.85+.2*Math.cos(i*Math.PI/10)))
  flat(disc,y+.022,0xf2efe8,0,1)
  disc.forEach((p,i)=>{const q=disc[(i+1)%20];plane([[p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+.022,q[1]],[p[0],y+.022,p[1]]],0xe4e1da,0,1)})
  // 札は透明の台に立つ縦長の二枚。敷物の上に押印具が二つ。
  for(const [u,r,i]of [[.075,1.8,k===1?2:0],[.285,1.8,k===1?3:1]]){
   const w=.082,q=[at(u-w,r,.015),at(u+w,r,.015),at(u+w,r-.055,.265),at(u-w,r-.055,.265)]
   plane(q,0xffffff,1,1,sheet(1762+i*68,640,64,104));plane([...q].reverse().map(([x,e,z])=>[x-s*.004,e,z-c*.004]),0xe9e9e6,0,1)
   put(u,r-.02,0,.17,.014,.075,0xd9dedf)
  }
  put(.335,1.99,0,.27,.006,.17,0x2f8fc4)
  for(const u of [.265,.4]){put(u,1.98,.006,.062,.034,.05,0xb8202c);put(u,1.98,.04,.026,.055,.026,0xd22f38);put(u,1.98,.09,.04,.018,.036,0xc4242f)}
  const h=.022,u=-.25,r=1.85
  if(k===0){
   // 奈良筆。内側の高い二本と外側の低い二本の柱、横木、吊った四本。
   for(const o of [-.1,.1]){put(u+o,r,h,.055,.035,.11,0x17171a,17);rod([u+o,r,h+.03],[u+o*1.12,r,h+.31],.006,0x17171a);rod([u+o*.42,r,h+.03],[u+o*.42,r,h+.42],.006,0x17171a)}
   put(u,r,h+.028,.23,.016,.075,0x17171a,17)
   rod([u-.155,r,h+.32],[u-.042,r,h+.31],.006,0x17171a);rod([u+.042,r,h+.31],[u+.155,r,h+.32],.006,0x17171a);rod([u-.085,r,h+.43],[u+.085,r,h+.43],.006,0x17171a)
   for(const [o,e,l,w,stick,hair]of [[-.1,.3,.15,.004,0x8f2f2a,0x7a4a2c],[-.018,.41,.2,.011,0x1a1718,0x5a4334],[.02,.41,.24,.008,0x3b3a3b,0xb9b4aa],[.1,.3,.15,.005,0x6f5138,0x96684a]]){rod([u+o,r+.012,h+e],[u+o,r+.012,h+e-l],w,stick,6);rod([u+o,r+.012,h+e-l],[u+o,r+.012,h+e-l-.045],w*1.25,hair,6)}
  }else if(k===1){
   // 淡路の鬼瓦。山形の板と両脇の珠まで。面の彫りは写さない。
   const lean=(o,e)=>at(u+o,r+.02-e*.25,h+e),clay=0x5f6266
   const side=[[-.125,0],[.125,0],[.108,.15],[.075,.2],[0,.225],[-.075,.2],[-.108,.15]]
   plane(side.map(p=>lean(...p)),clay,17,1);plane([...side].reverse().map(([o,e])=>{const [x,g,z]=lean(o,e);return [x-s*.045,g,z-c*.045]}),0x4b4e52,17,1)
   side.forEach((p,i)=>{const q=side[(i+1)%7],m=lean(...p),o=lean(...q);plane([o,m,[m[0]-s*.045,m[1],m[2]-c*.045],[o[0]-s*.045,o[1],o[2]-c*.045]],0x55585c,17,1)})
   for(const m of [-1,1])for(let i=0;i<6;i++){const [x,g,z]=lean(m*(.108-i*.0025),.022+i*.024);box(x+s*.008,g,z+c*.008,.017,.017,.017,0x74777b,17,1,a,.7)}
  }else if(k===2){
   // 弓浜絣の展示台だけ。
   put(u,r-.01,h,.25,.022,.17,0x3b2a22,10);put(u,r-.01,h+.022,.21,.02,.13,0xaeb0ad)
  }else if(k===3){
   // 阿波おどりの編み笠、下駄、印籠、手拭い。
   lathe(u-.02,r-.07,[[.045,h,0xc9a36c],[.045,h+.02,0xc9a36c],[.012,h+.03,0xc9a36c],[.012,h+.17,0xc9a36c]],10)
   const hat=(o,e,w)=>at(u-.02+o,r-.07+w,h+e),n=7
   for(let i=0;i<n;i++)for(const m of [-1,1]){
    const f=t=>[-.085+.17*t/n,.15-.045*Math.sin(Math.PI*t/n)],[p,g]=f(i),[q,l]=f(i+1)
    plane([hat(p,g,m*.055),hat(q,l,m*.055),hat(q*.2,.4,m*.012),hat(p*.2,.4,m*.012)],i%2?0xc7a467:0xb38f55,0,1)
   }
   for(const o of [-.105,-.055]){put(u+o,r+.09,h+.022,.04,.014,.105,0x1d1a1b,17);for(const d of [-.025,.03])put(u+o,r+.09+d,h,.038,.022,.012,0x1d1a1b,17);rod([u+o-.014,r+.115,h+.04],[u+o,r+.065,h+.05],.005,0xc12a35);rod([u+o+.014,r+.115,h+.04],[u+o,r+.065,h+.05],.005,0xeeeae4)}
   put(u+.035,r+.09,h,.036,.055,.022,0xc79f63,10);put(u+.095,r+.075,h,.075,.012,.11,0xe3e3df,0,.4)
  }else if(k===4){
   // 戻り苗の檜の鉢と紙の筒、手に持つ二つの木の小片。
   const pot=(o,w,e,g,rgb,m=.046)=>{const l=Array.from({length:6},(_,i)=>spot(u+o+m*Math.sin(i*Math.PI/3),r+w+m*Math.cos(i*Math.PI/3)));l.forEach((p,i)=>{const q=l[(i+1)%6];plane([[p[0],y+e,p[1]],[q[0],y+e,q[1]],[q[0],y+g,q[1]],[p[0],y+g,p[1]]],rgb,10,1)});flat(l,y+g,rgb,10,1)}
   pot(-.065,-.03,h,h+.045,0x33463a);pot(-.065,-.03,h+.045,h+.1,0xeeede8);pot(-.065,-.03,h+.1,h+.106,0xb52a35,.047);pot(-.065,-.03,h+.106,h+.165,0xeeede8)
   pot(.055,-.03,h,h+.155,0xd8b482)
   lathe(u+.055,r-.03,[[.03,h+.157,0x2c2620],[0,h+.157,0x2c2620]],8)
   for(let i=0;i<7;i++){const t=i*.9,g=h+.2+.012*(i%3),m=at(u+.055,r-.03,h+.16),o=at(u+.055+.07*Math.sin(t),r-.03+.07*Math.cos(t),g),b=at(u+.055+.035*Math.sin(t+.45),r-.03+.035*Math.cos(t+.45),g+.012),d=at(u+.055+.035*Math.sin(t-.45),r-.03+.035*Math.cos(t-.45),g+.012);plane([m,b,o,d],i%2?0x4f7a3a:0x3f6a34,0,1)}
   lathe(u-.06,r+.1,[[0,h,0x9a6b41],[.036,h+.012,0x9a6b41],[.03,h+.03,0xa87950],[0,h+.04,0xa87950]],9);lathe(u+.055,r+.1,[[0,h,0x8d6039],[.028,h+.014,0x8d6039],[.022,h+.034,0x9d6f47],[0,h+.042,0x9d6f47]],9)
  }else if(k===5){
   // 四日市萬古焼の土鍋。蓋の花柄は写さず、白地と淡い色の配分だけを残す。
   put(u,r,h,.27,.02,.27,0x4a3226,10);const wash=[0xf0ebe2,0xd9dce6,0xf0e2d8,0xf1ece4]
   lathe(u,r,[[.07,h+.02,0x3b2a22],[.115,h+.055,0x3b2a22],[.125,h+.09,0x46342a],[.128,h+.098,0x33241d],[.12,h+.1,0x33241d],[.105,h+.125,j=>wash[j%4]],[.065,h+.148,j=>wash[(j>>1)%4]],[.036,h+.155,0xf0ebe2],[.034,h+.158,0x33241d],[.04,h+.18,0x33241d],[.03,h+.18,0xe9e3d8],[0,h+.166,0xe9e3d8]],20)
   for(const m of [-1,1])put(u+m*.135,r,h+.08,.04,.02,.075,0x33241d)
  }else if(k===7){
   // 揉んだ越前和紙の敷物を黒い二本の受けに立てる。
   const n=5,f=(i,j)=>at(u-.16+.32*i/n,r+.03-.05*j/3+.006*(((i*7+j*5)%4)-1.5),h+.035+.2*j/3)
   for(let i=0;i<n;i++)for(let j=0;j<3;j++)plane([f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],[0xc98a5d,0xc28153,0xcf9267][(i+j*2)%3],0,1)
   for(const o of [-.08,.08]){rod([u+o,r+.07,h],[u+o,r+.045,h+.06],.0035,0x1b1a1b,4);rod([u+o,r+.07,h],[u+o,r-.06,h],.0035,0x1b1a1b,4)}
  }else if(k===8){
   // 京焼・清水焼の茶碗。紅葉の絵付けは写さず、灰色の釉と焦げ茶の斑だけを残す。
   const glaze=j=>[0x8d8a7c,0x99958a,0x5b4a3c,0x8d8a7c,0x7f7768][j*7%5]
   put(u,r,h,.2,.008,.2,0xcdbfae)
   lathe(u,r,[[.032,h+.008,0x6b5d50],[.034,h+.02,0x6b5d50],[.062,h+.04,glaze],[.076,h+.075,glaze],[.078,h+.1,glaze],[.073,h+.1,0x59483b],[.07,h+.072,0xa8a08d],[.05,h+.04,0xb9b09b],[0,h+.026,0xb9b09b]],18)
  }
 }
}
// 兵庫。白い口の右が閉じた到着口。鳥の回廊、天窓の並ぶ通路を回り、奥の戸から劇場へ入る。
function hyogo(kit){
 const {plane,flat,box,bar,tube,wall}=kit,white=0xeeece8
 const face=(r,s,e,l,h,t,rgb,kind,v,uv)=>{const p=r.at(s,t),q=r.at(e,t);plane([[p[0],F+l,p[1]],[q[0],F+l,q[1]],[q[0],F+h,q[1]],[p[0],F+h,p[1]]],rgb,kind,v,uv)}
 const lamp=(x,z,h,w=.05)=>plane([[x-w,h,z-w],[x+w,h,z-w],[x+w,h,z+w],[x-w,h,z+w]],0xfff4e2,18,1)
 const bow=arcOf(22,curve.r)
 flat([[2.2,5.95],[5.2,3.5],[15.5,9.55],[10.2,18.28],[4.4,18.28],[4.4,16.35],[9.28,16.35],[12.7,10.8],[7.35,7.5],[2.2,7.5]],F+.006,0x8d8b80,23,.8)
 flat([[2.5,7.68],[7.1,7.68],...bow,[2.5,16.05]],F+.007,0x1b2429,24)
 // 廊下は高さ4m、通路は3m、劇場は3.6m。境目は下がり壁で受ける。
 flat([[2.2,5.95],[5.2,3.5],[13.95,8.66],[12.66,10.82],[7.35,7.5],[2.2,7.5]],F+4,0xe6e6e2,23,.78,false)
 flat([[13.95,8.66],[15.5,9.55],[10.2,18.28],[4.4,18.28],[4.4,16.35],[9.28,16.35],[12.66,10.82]],F+3,0xdcdad3,23,.7,false)
 flat([[2.5,7.68],[7.1,7.68],...bow,[2.5,16.05]],F+3.6,0xd6d6d2,24,.5,false)
 wall(13.95,8.66,12.66,10.82,F+3,F+4,white,23,.8,.06)
 wall(5.25,3.55,15.5,9.55,F,F+4,white,23,.98,.06);wall(7.35,7.54,12.72,10.85,F,F+4,white,23,.98,.12)
 for(const [a,b]of [[2.2,2.72],[4.22,7.35]])wall(a,7.54,b,7.54,F,F+4,white,23,1,.3)
 wall(2.72,7.54,4.22,7.54,F+2.08,F+4,white,23,1,.3)
 wall(15.5,9.55,10.2,18.28,F,F+4,white,23,.93,.08);wall(12.72,10.8,9.28,16.42,F,F+3.05,white,23,.93,.1)
 wall(10.24,18.32,4.36,18.32,F,F+3.05,white,23,.93,.08);wall(4.4,18.3,4.4,16.35,F,F+3.05,white,23,.9,.08)
 for(const [a,b]of [[2.4,4.75],[6.25,9.3]])wall(a,16.2,b,16.2,F,F+3.6,white,23,.9,.28)
 wall(4.75,16.2,6.25,16.2,F+2.08,F+3.6,white,23,.9,.28)
 // 劇場の内側の面。
 const front=run([7.1,7.71],[2.5,7.71]),back=run([2.5,16.04],[7.16,16.04]),left=run([2.54,7.7],[2.54,16.05])
 const pale=0xdedfdf
 for(const [r,s,e,l]of [[front,0,2.88,0],[front,2.88,4.38,2.08],[front,4.38,4.6,0]])face(r,s,e,l,3.6,0,pale,24)
 for(const [s,e,l]of [[0,2.25,0],[2.25,3.75,2.08],[3.75,4.66,0]])plane([[2.5+s,F+l,16.04],[2.5+e,F+l,16.04],[2.5+e,F+3.6,16.04],[2.5+s,F+3.6,16.04]],pale,24)
 plane([[2.54,F,7.7],[2.54,F,16.05],[2.54,F+3.6,16.05],[2.54,F+3.6,7.7]],pale,24)
 plane([[7.1,F,7.71],[bow[0][0],F,bow[0][1]],[bow[0][0],F+3.6,bow[0][1]],[7.1,F+3.6,7.71]],pale,24)
 for(let i=0;i<22;i++){const p=bow[i],q=bow[i+1],m=i/22,n=(i+1)/22;plane([[p[0],F+.05,p[1]],[q[0],F+.05,q[1]],[q[0],F+3.6,q[1]],[p[0],F+3.6,p[1]]],0xffffff,25,1,[[m*.998+.001,0],[n*.998+.001,0],[n*.998+.001,1],[m*.998+.001,1]]);plane([[p[0],F,p[1]],[q[0],F,q[1]],[q[0],F+.05,q[1]],[p[0],F+.05,p[1]]],0x55606a,24)}
 // 奥の戸は両側へ開き切って壁に沿う。
 for(const x of [4.36,6.64])box(x,F+1.04,15.99,.74,2.06,.045,0xd7dadb,24)
 // 木の腰掛け四列。切れ目は平面図と写真の両方で一致した。
 for(const x of [3.3,4.07,4.81,5.55])for(const [a,b]of [[9.62,11.6],[12.08,13.72],[13.75,14.16]]){box(x,F+.2,(a+b)/2,.38,.4,b-a-.02,0x73512f,24);box(x,F+.415,(a+b)/2,.41,.03,b-a,0x86613a,24)}
 for(const z of [10.95,12.1]){box(6.2,F+3.3,z,.58,.19,.46,0xe2e4e4,24);box(6.1,F+3.5,z,.3,.2,.3,0xd3d5d5,24);bar([6.48,F+3.28,z+.1],[6.8,F+3.26,z+.1],.055,0x16181b,24,1,8);lamp(6.82,z+.1,F+3.25,.03)}
 const round=(x,z,h,r,rgb,kind,v)=>flat(Array.from({length:14},(_,i)=>[x+r*Math.sin(i*Math.PI/7),z+r*Math.cos(i*Math.PI/7)]),h,rgb,kind,v,false)
 for(const [x,z]of [[6.37,15.1],[4.32,10.1],[7.9,13.5],[6.74,8.2],[8.2,9.7],[3.64,11]]){round(x,z,F+3.595,.3,0xb9bbba,24);round(x,z,F+3.59,.21,0x4e5355,24);round(x,z,F+3.585,.12,0xb0b2b1,24)}
 box(4.78,F+.5,8,.27,1,.19,0xb9bebf,24);box(4.78,F+1.13,8.02,.33,.22,.03,0xe6eaec,24,1,0,-.35)
 // 後ろの戸の開く範囲を示す床の黄色い線。
 for(const q of [[5.44,15.1,6.94,15.15],[6.89,15.15,6.94,15.95]])flat([[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],F+.012,0xb9c62f,24)
 // 廊下の足元の光、突き当たりの画面、到着口の上の時刻表。
 const hall=run([5.25,3.55],[15.5,9.55]),far=run([7.35,7.54],[12.72,10.85]),lane=run([15.5,9.55],[10.2,18.28]),inner=run([9.28,16.42],[12.72,10.8])
 face(hall,.4,11.4,.02,.07,.04,0xffffff,18);{const p=far.at(.1,-.07),q=far.at(6.2,-.07);plane([[p[0],F+.02,p[1]],[q[0],F+.02,q[1]],[q[0],F+.07,q[1]],[p[0],F+.07,p[1]]],0xffffff,18)}
 {const p=lane.at(1.2,.07);box(p[0],F+1.82,p[1],1.23,.71,.06,0x111417,17,.4,lane.turn);face(lane,.62,1.78,1.5,2.14,.105,0x66757c,23,.9)}
 box(3.47,F+2.72,7.33,1.23,.71,.06,0x0f1a24,17,.5,0,-.12)
 plane([[4.06,F+2.4,7.255],[2.88,F+2.4,7.255],[2.88,F+3.04,7.335],[4.06,F+3.04,7.335]],0xffffff,37,1,sheet(1536,776,226,120))
 box(6.75,F+.86,6.7,.7,1.72,.07,0x203a5a,19,1,-.35)
 plane([[6.6,F+1.2,7.385],[4.6,F+1.2,7.385],[4.6,F+1.7,7.385],[6.6,F+1.7,7.385]],0xffffff,37,1,sheet(1024,416,512,128))
 // 上部のステンドグラス七枚。柄を写真で確かめた三枚だけに色を入れ、残りは乳白の面に留める。
 const slope=-Math.atan2(-.853,-.522)
 for(const [x,z,i,a]of [[13.16,12.09,0,slope],[12.3,13.5,2,slope],[11.46,14.93,3,slope],[10.72,16.35,4,slope],[8.9,17.33,0,0],[7.31,17.33,0,0],[5.6,17.33,0,0]]){
  const c=Math.cos(a),s=Math.sin(a),v=(o,e,h)=>[x+c*o+s*e,F+h,z-s*o+c*e],w=.47
  plane([v(-w,w,2.985),v(w,w,2.985),v(w,-w,2.985),v(-w,-w,2.985)],i*32<<16,34,1,[[.001,0],[.999,0],[.999,1],[.001,1]])
  for(const [o,e,l,d]of [[0,w+.03,1.06,.06],[0,-w-.03,1.06,.06],[w+.03,0,.06,1],[-w-.03,0,.06,1]]){const [p,,q]=v(o,e,0);box(p,F+2.985,q,l,.03,d,0xe4e3de,23,.75,a)}
 }
 for(let i=0;i<9;i++)for(const t of [.35,1.4]){const [x,z]=lane.at(1.3+i*.92,t);lamp(x,z,F+2.992)}
 for(let i=0;i<5;i++)for(const z of [16.72,17.95])lamp(5+i*1.05,z,F+2.992)
 // 読めた文言だけを、写真で写る順に置く。
 face(lane,4.45,5.45,2.2,2.853,.05,0xdddbd7,37,1,sheet(1024,548,300,196));face(lane,4.72,5.34,1.17,2.085,.05,0xdddbd7,37,1,sheet(1310,898,84,124));face(lane,5.78,6.05,1.3,2.59,.05,0xdddbd7,37,1,sheet(1400,898,26,124));face(lane,6.5,8.6,2.18,2.45,.05,0xdddbd7,37,1,sheet(1024,748,340,44))
 {const r=run([10.24,18.28],[4.4,18.28]);face(r,.35,1.5,1.95,2.38,.01,0xdddbd7,37,1,sheet(1024,796,240,90))}
 face(inner,inner.l-2.6,inner.l-.2,2.17,2.82,.06,0xdddbd7,37,1,sheet(1330,548,430,116))
 {const s=inner.l-.95,p=inner.at(s,.06);box(p[0],F+1.03,p[1],.86,2.06,.04,0xe3e3e0,23,.86,inner.turn);const q=inner.at(s-.33,.1);box(q[0],F+1,q[1],.03,.2,.05,0x9b9b99,17,1,inner.turn)}
 for(const s of [2.4,3.75,5.1]){const [x,z]=inner.at(inner.l-s,.17);box(x,F+2.5,z,.22,.34,.2,0xe9e9e6,23,.95,inner.turn,.35)}
 // 吊り下げた鳥。羽は付け根が白く先が黒い。青緑の細い吊り材が天井まで続く。
 for(let i=0;i<430;i++){
  const t=((i*61)%97)/97,s=((i*29)%53)/53
  const [x,z]=i<170?[4+t*3.1,7.1-s*(.6+t*1.9)]:[7+t*5.9,6.9+t*3.5-1.75*s+s*.25]
  const h=F+2.75+.62*(((i*17)%31)/31)+.18*Math.sin(x*1.7),a=i*.37+.6,c=Math.cos(a),q=Math.sin(a)
  for(const m of [-1,1]){
   const v=(o,e,w)=>[x+m*c*o-q*w,h+e,z-m*q*o-c*w]
   plane([v(0,0,-.03),v(.1,.055,-.055),v(.1,.055,.042),v(0,0,.05)],0xdfe2e4,23,.95)
   plane([v(.1,.055,-.055),v(.195,.005,-.012),v(.195,.005,.024),v(.1,.055,.042)],0x22262a,23,.95)
  }
  if(i%2===0)plane([[x-c*.009,h+.05,z+q*.009],[x+c*.009,h+.05,z-q*.009],[x+c*.009,F+3.99,z-q*.009],[x-c*.009,F+3.99,z+q*.009]],i%4?0xa9dcd8:0xd8e6e4,23,1)
 }
}
// 鳥取。鏡を六面に張り、砂を敷いた室。鏡は一面を四枚に割り、足元に吸込口がある。
function tottori(kit){
 const {plane,flat,box}=kit
 flat(hexagon,F+.012,0xdccfb6,27)
 for(let i=0;i<6;i++){
  const r=edge(i),holes=i===5?[inDoor]:i===4?[outDoor]:[],cuts=[0,...holes.flat(),r.l]
  for(let j=0;j+1<cuts.length;j++){
   const a=cuts[j],b=cuts[j+1],l=j%2?2.02:0,p=r.at(a),q=r.at(b)
   plane([[p[0],F+l,p[1]],[q[0],F+l,q[1]],[q[0],F+DUNE,q[1]],[p[0],F+DUNE,p[1]]],0xffffff,26,1,[[a/r.l*.998+.001,0],[b/r.l*.998+.001,0],[b/r.l*.998+.001,0],[a/r.l*.998+.001,0]])
   // 室の外側から見える下地。
   const m=r.at(a,-.09),n=r.at(b,-.09);plane([[n[0],F+l,n[1]],[m[0],F+l,m[1]],[m[0],F+DUNE+.1,m[1]],[n[0],F+DUNE+.1,n[1]]],0x77706a,23,.42)
  }
  for(const [a,b]of holes){for(const s of [a,b]){const p=r.at(s,-.045);box(p[0],F+1.01,p[1],.03,2.02,.1,0x8d9088,23,.6,r.turn)}const p=r.at((a+b)/2,-.045);box(p[0],F+2.02,p[1],b-a,.03,.1,0x8d9088,23,.6,r.turn)}
  // 天井と、中央の一段高い折上げ。
  const o=hexagon[i],n=hexagon[(i+1)%6],c=coffer[i],d=coffer[(i+1)%6],up=(p,h)=>[p[0],F+h,p[1]]
  plane([up(o,DUNE),up(n,DUNE),up(d,DUNE),up(c,DUNE)],0xffffff,28);plane([up(c,DUNE),up(d,DUNE),up(d,DOME),up(c,DOME)],0x4d5a63,28,0);plane([up(o,DUNE+.1),up(n,DUNE+.1),up(d,DUNE+.1),up(c,DUNE+.1)],0x4a4f50,0,.7)
 }
 flat(coffer,F+DOME,0x8197a8,28,0,false)
 for(const [x,z]of [[14.5,2.45],[15.2,3.45]]){box(x,F+3.68,z,.62,.26,.5,0x15171a,23,.8,.35);box(x+.1,F+3.57,z+.3,.13,.13,.2,0x0b0c0e,23,.8,.35);box(x+.13,F+3.56,z+.41,.05,.05,.02,0xdfe9ff,18,1,.35)}
 // 入口の戸は外へ開いたまま。
 const r=edge(5)
 for(const [s,m]of [[inDoor[1],-1],[inDoor[0],1]]){const p=r.at(s,-.1),q=r.at(s+m*.18,-.88);box((p[0]+q[0])/2,F+1,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1]),2,.045,0x8b8f8c,23,.6,Math.atan2(p[1]-q[1],q[0]-p[0]))}
}
// 徳島。布の下に映像の曲面、藍の図案六枚、藍色の床。来場者側の口は壁を切って開ける。
function tokushima(kit){
 const {plane,flat,box,bar}=kit
 const strip=(a,b,n,r,l,h,rgb,kind,v=.6,uv)=>{for(let i=0;i<n;i++){const m=a+(b-a)*i/n,o=a+(b-a)*(i+1)/n,p=around(r,m),q=around(r,o),e=uv&&[[i/n*.998+.001,0],[(i+1)/n*.998+.001,0],[(i+1)/n*.998+.001,1],[i/n*.998+.001,1]];plane([[p[0],F+l,p[1]],[q[0],F+l,q[1]],[q[0],F+h,q[1]],[p[0],F+h,p[1]]],rgb,kind,v,e)}}
 flat([...Array.from({length:40},(_,i)=>around(POOL+.02,i*9))],F+.007,0x2a62b8,33,.8)
 flat([[5.1,-4.55],[6.1,-1.1],[8.6,-2.2],[9.2,-3],[8,-6],[7.1,-6.2]],F+.005,0x2a62b8,33,.75)
 // 壁は水色のぼかし。外側から見える面は紺。
 strip(58,-39,14,POOL,0,4.1,0x7fb9c4,36,.75);strip(269,58,30,POOL,0,4.1,0x7fb9c4,36,.75);strip(-39,269,44,POOL+.08,0,4.1,0x182c57,0,.5)
 strip(179,58,24,POOL-.05,.02,3.5,0xffffff,31,.9,true)
 flat([...Array.from({length:25},(_,i)=>around(POOL-.06,58+121*i/24)),[11.75,-9.2],[12.39,-7.02],[13.26,-4.39],[14.46,-4.7]],F+.013,0xc3d6de,0,.9)
 // 図案面。六枚の木枠と、上下の細い段。
 strip(58,-39,24,POOL-.06,.42,3.37,0xffffff,32,.85,true);strip(58,-39,14,POOL-.06,0,.42,0x14264f,0,.6)
 const wood=0xa9744a
 for(let i=0;i<7;i++){const a=58-97*i/6,[x,z]=around(POOL-.09,a);box(x,F+1.895,z,.045,2.95,.05,wood,10,.9,a*rad)}
 for(const h of [.42,.88,2.87,3.37])strip(58,-39,24,POOL-.115,h-.02,h+.02,wood,10,.9)
 // 縄目の胴に白い天板を載せた台三つ。
 for(const a of [29,-2,-33]){
  const [x,z]=around(3.02,a),c=Math.cos(a*rad),s=Math.sin(a*rad),n=20,v=(t,r,e,h)=>[x+c*r*Math.sin(t)+s*e*Math.cos(t),F+h,z-s*r*Math.sin(t)+c*e*Math.cos(t)]
  for(let i=0;i<n;i++){const p=i*2*Math.PI/n,q=(i+1)*2*Math.PI/n;plane([v(p,.42,.24,0),v(q,.42,.24,0),v(q,.54,.31,.86),v(p,.54,.31,.86)],0xd3def0,35,.9,[[i/n*.998+.001,0],[(i+1)/n*.998+.001,0],[(i+1)/n*.998+.001,1],[i/n*.998+.001,1]]);plane([v(p,.55,.32,.86),v(q,.55,.32,.86),v(q,.55,.32,.89),v(p,.55,.32,.89)],0xe9ecee,0,.95)}
  flat(Array.from({length:n},(_,i)=>{const p=v(i*2*Math.PI/n,.55,.32,0);return [p[0],p[2]]}),F+.89,0xe9ecee,0,.95)
 }
 // 一枚板の卓と、帯で結んだ三本の柱。
 const board=run([11.75,-5.75],[11.3,-7.9]),mid=board.at(board.l/2)
 box(mid[0],F+.7,mid[1],board.l,.055,.56,0xc79a68,10,.95,board.turn);for(const s of [.18,board.l-.18])for(const t of [-.19,.19]){const [x,z]=board.at(s,t);box(x,F+.335,z,.075,.67,.075,0xb98a58,10,.85,board.turn)}
 const posts=[.05,1.1,2.1].map(s=>board.at(s,.42));posts.forEach(([x,z],i)=>{bar([x,F+.02,z],[x,F+.95,z],.028,0xb7babc,17,.9,8);box(x,F+.012,z,.26,.02,.26,0x9ea2a5,17,.9);if(i)bar([x,F+.9,z],[posts[i-1][0],F+.9,posts[i-1][1]],.022,0x17181b,0,.7,4)})
 // 天井。輪に沿う紺の布と中央の紺の円板を重ね、細い隙間と口の上だけ天幕を見せる。
 for(let i=0;i<6;i++){const a=i*54-34,b=a+52,n=8,h=F+4.02+.09*(i%2),p=Array.from({length:n+1},(_,j)=>around(4.24,a+(b-a)*j/n)),q=Array.from({length:n+1},(_,j)=>around(2.25,b+(a-b)*j/n));flat([...p,...q],h,0x1f47b4,0,.95,false)}
 const veil=(at,n,top,drop,seed,rgb)=>{for(let i=0;i<n;i++){const [p,q]=[at(i/n),at((i+1)/n)],d=t=>top-drop*(.72+.28*Math.sin(t*9.4+seed));plane([[p[0],F+d(i/n),p[1]],[q[0],F+d((i+1)/n),q[1]],[q[0],F+top,q[1]],[p[0],F+top,p[1]]],rgb,14,.9)}}
 veil(t=>around(4.2+.05*Math.sin(t*61),322*t-34),54,4.13,.46,.4,0x27497f)
 for(let i=0;i<5;i++)veil(t=>around(2.62+.1*Math.sin(t*22+i),i*72+4+66*t),16,4,.7,i*1.7,[0x55a6cb,0x4389c2,0x68b6d4][i%3])
 for(const [a,r,h,k]of [[25,1.4,3.92,0],[115,1.45,4.05,1],[205,1.4,3.85,2],[295,1.5,4.12,1],[0,0,4.2,0]]){
  const [x,z]=around(r,a);flat(Array.from({length:20},(_,i)=>[x+1.3*Math.sin(i*Math.PI/10),z+1.3*Math.cos(i*Math.PI/10)]),F+h,0x2350c4,0,.95,false)
  if(r)veil(t=>[x+(1.32+.05*Math.sin(t*31))*Math.sin(t*5.2+k),z+(1.32+.05*Math.sin(t*31))*Math.cos(t*5.2+k)],20,h,.7,k*2.1+a,[0x74bfdc,0x4f9fcb,0x62b0d4][k])
 }
 for(const a of [76,118,162]){const [x,z]=around(3.85,a);box(x,F+3.52,z,.3,.2,.22,0x111316,17,.5,a*rad,.35);bar([x,F+3.6,z],[x,F+4.08,z],.02,0x15171a,17,.5,5)}
 for(const [x,z,a]of [[12.3,-7.1,.7],[11.2,-5.3,2.1]]){box(x,F+3.55,z,.5,.19,.45,0x131519,17,.5,a);box(x+.3*Math.cos(a),F+3.55,z-.3*Math.sin(a),.24,.1,.1,0x0c0d10,17,.5,a)}
}
// 京都の奥。斜めの石壁に5.0×2.8mの映像、両側の窪みに亜鉛板と橙の箱、床に亜鉛の卓。
function kyoto(kit){
 const {plane,flat,box,bar}=kit,stone=0x57514b
 flat([[-4.9,4.6],[-2.2,6.2],[-2.2,18.6],[-10.85,18.6],[-14,13.2]],F+4,0x34322f,23,.62,false)
 flat([[-4.45,4.6],[-2.2,5.95],[-2.2,18.6],[-10.85,18.6],[-14,13.2]],F+.006,0x767d6d,30,.66)
 const slab=(r,s,e,l,h,t,rgb,kind,v)=>{const p=r.at(s,t),q=r.at(e,t);plane([[p[0],F+l,p[1]],[q[0],F+l,q[1]],[q[0],F+h,q[1]],[p[0],F+h,p[1]]],rgb,kind,v)}
 const screen=run([-3.7,16.6],[-11.5,13.25])
 slab(screen,0,screen.l,0,4,-.02,stone,30,.72)
 {const p=screen.at(1.67,.012),q=screen.at(6.66,.012);plane([[p[0],F+.6,p[1]],[q[0],F+.6,q[1]],[q[0],F+3.42,q[1]],[p[0],F+3.42,p[1]]],0xffff80,25,1,[[.001,0],[.999,0],[.999,1],[.001,1]])}
 for(const [a,b]of [[[-4.75,16.2],[-5.1,17.1]],[[-5.1,17.1],[-2.2,18.32]],[[-10.6,13.7],[-10.85,14.7]],[[-10.85,14.7],[-13.7,13.45]]])box((a[0]+b[0])/2,F+2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1]),4,.06,0x3a3634,30,.35,Math.atan2(a[1]-b[1],b[0]-a[0]))
 // 左右の壁。柱形の間の窪みごとに同じ什器を入れる。
 const sides=[
  [run([-2.24,5.9],[-2.24,18.5]),[[0,.7,.36],[2.25,2.75,.36],[4,4.8,.5],[6,6.75,.36],[8,8.8,.5],[10,12.4,.34]],[3.38,5.4,7.38,9.4]],
  [run([-13.92,13.37],[-4.52,4.47]),[[.4,2.5,.34],[3.85,4.55,.5],[5.75,6.55,.36],[7.85,8.45,.5],[9.75,10.5,.3]],[3.18,5.15,7.2,9.1]]
 ]
 for(const [r,piers,bays]of sides){
  slab(r,0,r.l,0,4,.02,0x3c3835,30,.55)
  for(const [a,b,t]of piers){const [x,z]=r.at((a+b)/2,t/2);box(x,F+2,z,b-a,4,t,stone,30,.6,r.turn)}
  for(const s of bays){
   slab(r,s-.6,s+.6,0,4,.05,0xb9bcbb,29,1.05)
   for(const [l,rows,h]of [[2.5,2,.32],[0,3,.25]]){
    const [x,z]=r.at(s,.2);box(x,F+l+rows*h/2,z,1.1,rows*h,.28,0x7d3a17,23,.8,r.turn)
    for(let i=0;i<3;i++)for(let j=0;j<rows;j++){const m=s-.55+i*.367;slab(r,m+.012,m+.355,l+j*h+.012,l+(j+1)*h-.01,.345,0xc65a1c,23,1);slab(r,m+.13,m+.18,l+j*h+h*.52,l+j*h+h*.8,.348,0xe2dfd8,23,.9)}
   }
   for(const o of [-.57,.57])for(const t of [.07,.34]){const [x,z]=r.at(s+o,t);box(x,F+1.61,z,.03,1.72,.03,0x18191b,17,.6,r.turn)}
   for(const h of [.8,2.46]){const [x,z]=r.at(s,.2);box(x,F+h,z,1.17,.03,.3,0x1b1c1e,17,.6,r.turn)}
   const [x,z]=r.at(s,.2);box(x,F+1.3,z,.72,.43,.05,0x101113,17,.5,r.turn);slab(r,s-.335,s+.335,1.11,1.49,.23,0x8aa7a0,23,.9)
  }
 }
 // 亜鉛板の台。写真で測れた三台は写真の位置と高さ、残る一台は平面図の並びから置く。
 for(const [x,z,a]of displays){
  const c=Math.cos(a),s=Math.sin(a),l=[[-.24,-.28],[-.13,-.4],[.16,-.4],[.25,-.29],[.24,.31],[.13,.4],[-.15,.4],[-.25,.27]].map(([u,w])=>[x+c*u+s*w,z-s*u+c*w])
  l.forEach((p,i)=>{const q=l[(i+1)%8];plane([[p[0],F,p[1]],[q[0],F,q[1]],[q[0],F+.8,q[1]],[p[0],F+.8,p[1]]],0x8f9391,29,.42)});flat(l,F+.8,0xa9adab,29,.84)
 }
 // 左奥の黒い机と、帯の付いた三本の柵。
 box(-7.5,F+.695,11.72,.48,.035,1.34,0x1b1c1e,23,.95);for(const z of [11.09,12.35])for(const x of [-7.71,-7.29])box(x,F+.34,z,.035,.68,.035,0x1b1c1e,23,.9)
 const belts=[[-7.64,10.87],[-8.28,11.42],[-8.16,12.18]];belts.forEach(([x,z],i)=>{bar([x,F+.02,z],[x,F+.88,z],.028,0x17181a,23,.9,8);box(x,F+.012,z,.27,.02,.27,0x141517,23,.9);if(i){const [u,w]=belts[i-1];plane([[u,F+.8,w],[x,F+.8,z],[x,F+.85,z],[u,F+.85,w]],0x101113,23,.9)}})
 // 天井の黒い溝と灯り、投影機。
 const slot=(a,b,w=.15)=>{const r=run(a,b),p=r.at(0,w),q=r.at(r.l,w),m=r.at(r.l,-w),o=r.at(0,-w);plane([p,q,m,o].map(([x,z])=>[x,F+3.992,z]),0x0a0a0b,23,.3);for(let i=0;i<4;i++){const [x,z]=r.at(r.l*(i+.5)/4);plane([[x-.05,F+3.985,z-.05],[x+.05,F+3.985,z-.05],[x+.05,F+3.985,z+.05],[x-.05,F+3.985,z+.05]],0xfff0d8,18)}}
 slot([-5.1,12.38],[-7.26,11.47]);slot([-5.1,13.4],[-7.98,12.18]);slot([-10.04,12.66],[-5.6,7.7]);slot([-4.05,15.2],[-4.05,8.4])
 box(-5.8,F+3.72,11.35,.5,.2,.44,0x17181a,23,.7,-.4)
}
const displays=[[-3.9,9.2,.1],[-4.2,10.5,.1],[-3.82,12.6,.1],[-3.95,14.5,-.1]]
// 兵庫の到着口と鳥取の出口。外からは写真どおり閉じ、室の中にいる客が出るときだけ開く。
// 並びは [鳥取 開][兵庫 閉][鳥取 閉][兵庫 開]。連続した範囲だけを描いて三つの状態を切り替える。
function exits(kit){
 const {plane,box,bar}=kit,marks=[0],r=edge(4),[a,b]=outDoor
 const leaf=(p,q)=>{plane([[p[0],F+.02,p[1]],[q[0],F+.02,q[1]],[q[0],F+2,q[1]],[p[0],F+2,p[1]]],0xffffff,26,1,[[.001,1],[.999,1],[.999,1],[.001,1]])}
 const open=r.at(b-.12,.84);leaf(open,r.at(b));{const p=r.at(b+.02,-.03),q=[open[0]-.03,open[1]-.02];plane([[q[0],F+.02,q[1]],[p[0],F+.02,p[1]],[p[0],F+2,p[1]],[q[0],F+2,q[1]]],0x77706a,23,.45)}
 marks.push(kit.count())
 for(const [x,m]of [[3.09,1],[3.85,-1]]){box(x,F+1.04,7.56,.745,2.06,.045,0xdadfe1,23,1);bar([x+m*.3,F+.66,7.49],[x+m*.3,F+1.42,7.49],.016,0x70767a,17,1,6);for(const h of [.72,1.36])bar([x+m*.3,F+h,7.49],[x+m*.3,F+h,7.54],.01,0x70767a,17,1,4)}
 plane([[4.03,F+1.5,7.53],[3.67,F+1.5,7.53],[3.67,F+1.62,7.53],[4.03,F+1.62,7.53]],0xffffff,37,1,sheet(1764,548,132,42));plane([[3.27,F+1.5,7.53],[2.91,F+1.5,7.53],[2.91,F+1.62,7.53],[3.27,F+1.62,7.53]],0xffffff,37,1,sheet(1764,592,132,42))
 for(const x of [3.09,3.85])plane([[x+.37,F+.02,7.59],[x-.37,F+.02,7.59],[x-.37,F+2.06,7.59],[x+.37,F+2.06,7.59]],0xd2d6d8,24)
 plane([[3.72,F+1.28,7.6],[4.12,F+1.28,7.6],[4.12,F+1.53,7.6],[3.72,F+1.53,7.6]],0xa9adb0,37,.5,sheet(1900,548,132,86))
 marks.push(kit.count());{const p=r.at(a),q=r.at(b);leaf(p,q);const m=r.at((a+b)/2,-.05);box(m[0],F+1.01,m[1],b-a,1.98,.04,0x77706a,23,.45,r.turn)}
 marks.push(kit.count())
 for(const x of [2.7,4.24])box(x,F+1.04,8.08,.045,2.06,.74,0xd2d6d8,24)
 marks.push(kit.count());return marks
}
// 実物の像を写さず、二本脚の大きさと向きが分かる塊に留める。
function dinosaur({loft}){
 const x=-7.55,z=4.75,a=-.75,c=Math.cos(a),s=Math.sin(a),y=F+.46,rgb=0xb4692f
 const v=(u,h,r,w=0)=>[x+c*u+s*w,y+h,z-s*u+c*w,r]
 loft([v(-2.1,1.3,.02),v(-1.5,1.22,.07),v(-.9,1.19,.14),v(-.35,1.2,.25),v(.1,1.21,.31),v(.5,1.31,.26),v(.78,1.5,.17),v(.95,1.68,.14),v(1.1,1.81,.16),v(1.35,1.83,.14),v(1.6,1.78,.09),v(1.72,1.75,.03)],rgb,13)
 loft([v(1.02,1.69,.1),v(1.34,1.57,.08),v(1.6,1.5,.04)],0x8e4a3a,13)
 for(const w of [-.21,.21]){
  loft([v(0,1.12,.2,w),v(.2,.74,.13,w*1.15),v(.1,.5,.085,w*1.15),v(-.04,.26,.05,w*1.15),v(.06,.04,.055,w*1.15),v(.34,.03,.035,w*1.2)],rgb,13)
  loft([v(.52,1.18,.07,w),v(.64,1,.045,w*1.15),v(.8,1.03,.03,w*1.15),v(.9,.97,.012,w*1.15)],rgb,13)
 }
}
// 口は幅約3mの半円。折れ面は番号から決まる小さなずれで作り、時刻で変えない。
function tunnel({plane,flat}){
 const a=[-4.55,-6.35],b=[-9.55,-10.35],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-d[1],d[0]]
 const jig=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)-.5}
 const at=(i,j)=>{
  const t=Math.PI*j/11,big=i===-1?1.68:1.28,r=big+.34*jig(i,j,1),u=i<0?.0:i*.62+.26*jig(i,j,2)
  const e=i===8?0:1
  return [a[0]+d[0]*u+n[0]*Math.cos(t)*r*(i===8?.72:1),F+Math.max(0,Math.sin(t))*(r*.93+.95*Math.min(1,Math.sin(t)*1.6))*(i===8?.86:1)+0*e,a[1]+d[1]*u+n[1]*Math.cos(t)*r*(i===8?.72:1)]
 }
 for(let i=-1;i<8;i++)for(let j=0;j<11;j++){
  const p=at(i,j),q=at(i,j+1),r=at(i+1,j+1),s=at(i+1,j)
  const tone=k=>[0x3a4fd0,0x4567dd,0x2b3aa0,0x5a86e6,0x1f2870,0x6f9ff0][Math.floor((jig(i,j,k)+.5)*5.99)]
  plane([p,q,r],tone(3),11,.5+i*.05);plane([p,r,s],tone(4),11,.5+i*.05)
 }
 const e=(t,u)=>[a[0]+d[0]*u+n[0]*t,a[1]+d[1]*u+n[1]*t]
 flat([e(-1.3,.1),e(1.3,.1),e(1,4.9),e(-1,4.9)],F+.006,0x5f86d8,22,.8)
 const [p,q]=[e(-1.1,5),e(1.1,5)];plane([[p[0],F,p[1]],[q[0],F,q[1]],[q[0],F+2.6,q[1]],[p[0],F+2.6,p[1]]],0x241c14,0,.5)
 // 奥の壁の題。人の背丈より上から縦に組む。
 const w=(t,h)=>{const o=e(t,4.985);return [o[0],F+h,o[1]]};plane([w(-.42,.68),w(-.18,.68),w(-.18,1.59),w(-.42,1.59)],0xffffff,1,.8,sheet(1030,898,32,121));plane([w(-.18,1.46),w(.2,1.46),w(.2,1.55),w(-.18,1.55)],0xffffff,1,.8,sheet(1066,898,64,15));plane([w(-.49,1.42),w(-.42,1.42),w(-.42,1.56),w(-.49,1.56)],0xffffff,1,.8,sheet(1066,916,14,28));plane([w(-.13,.71),w(.73,.71),w(.73,1.395),w(-.13,1.395)],0xffffff,1,.8,sheet(1780,770,250,199))
}
function print(ctx){
 const serif='"Hiragino Mincho ProN","Noto Serif JP",serif',sans='"Helvetica Neue","Hiragino Sans","Noto Sans JP",sans-serif'
 ctx.fillStyle='#1a1b21';ctx.fillRect(0,0,2048,1024)
 // 垂れ幕。上に府県名、中ほどは写真の並び、下に説明と地図。写真は色の帯で代える。
 flags.forEach(([jp,en,bg,ink],k)=>{
  const x=k*113,w=113
  ctx.save();ctx.beginPath();ctx.rect(x,0,w,1024);ctx.clip()
  ctx.fillStyle=bg;ctx.fillRect(x,0,w,1024)
  const sky=ctx.createLinearGradient(0,190,0,330)
  sky.addColorStop(0,bg);sky.addColorStop(.55,'#7fb4dd');sky.addColorStop(1,'#cfe0e6');ctx.fillStyle=sky;ctx.fillRect(x,190,w,140)
  const scene=[['#5b7a45','#8aa35a','#3e5a37'],['#d39ab0','#b8738f','#566d4c'],['#3a5f86','#7fa6bf','#c9d8d8'],['#30281f','#8c5a2c','#d59a4a']]
  scene.forEach((q,i)=>{
   const y=300+i*92,g=ctx.createLinearGradient(0,y,0,y+92);g.addColorStop(0,q[2]);g.addColorStop(.45,q[0]);g.addColorStop(1,q[1]);ctx.fillStyle=g;ctx.fillRect(x,y,w,94)
   for(let j=0;j<64;j++){const n=(j*71+k*29+i*13)%97/97,m=(j*43+k*17+i*31)%89/89;ctx.globalAlpha=.35+.4*n;ctx.fillStyle=q[j%3];ctx.beginPath();ctx.ellipse(x+m*w,y+12+n*78,2.5+(j*7+k)%8,1.6+(j*5+i)%4,m*3,0,Math.PI*2);ctx.fill()}
   ctx.globalAlpha=1
  })
  ctx.fillStyle=bg;ctx.fillRect(x,668,w,356)
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.font=`700 43px ${serif}`
  ;[...jp].forEach((c,i)=>ctx.fillText(c,x+w*.62,58+i*(jp.length>3?41:49)))
  ctx.save();ctx.translate(x+w*.19,24);ctx.rotate(Math.PI/2);ctx.textAlign='left';ctx.font=`400 25px ${sans}`;ctx.fillText(en,0,0);ctx.restore()
  ctx.font=`700 13px ${sans}`;ctx.textAlign='left';ctx.fillText(jp,x+12,705)
  ctx.font=`400 7px ${sans}`;ctx.fillText(en+' Prefecture',x+12,717)
  ctx.globalAlpha=.62
  /* 読めない行。文字に見せかけないため描かない（未確認） */
  ctx.globalAlpha=.82;ctx.fillStyle='#efece6'
  for(const q of [[4,948,22,936,34,944,30,958,38,968,22,974,16,964],[40,930,58,922,66,934,74,930,78,946,66,956,60,948,48,952],[62,962,76,952,92,960,104,950,110,966,98,984,84,978,80,994,68,986],[34,984,48,980,54,994,42,1004]]){ctx.beginPath();for(let j=0;j<q.length;j+=2)ctx[j?'lineTo':'moveTo'](x+q[j],q[j+1]);ctx.closePath();ctx.fill()}
  ctx.globalAlpha=1;ctx.restore()
 })
 names.forEach(([,en],i)=>{
  const x=1024+(i%2)*256,y=(i>>1)*64
  ctx.fillStyle='#f3f3f1';ctx.textAlign='left';ctx.font=`700 36px ${sans}`;ctx.fillText(en,x+4,y+45,en.length*18.4)
  const u=x+12+en.length*18.4;ctx.lineWidth=2.6;ctx.strokeStyle='#f3f3f1';ctx.strokeRect(u,y+15,32,34)
  for(const [a,b,c,d]of [[5,5,8,8],[18,5,8,5],[5,18,8,11],[17,15,10,4],[18,24,8,5]])ctx.fillRect(u+a,y+15+b,c,d)
 })
 // 福井の切文字。
 ctx.fillStyle='#cbb48d';ctx.fillRect(1024,256,512,160);ctx.fillStyle='#4a281b';ctx.textAlign='center'
 ctx.font=`900 74px ${sans}`;ctx.fillText('恐竜王国福井',1280,338,470);ctx.font=`italic 700 34px ${sans}`;ctx.fillText('Dinosaur Kingdom FUKUI',1280,392,440)
 ctx.fillStyle='#eeece8';ctx.fillRect(1024,416,512,128);ctx.fillStyle='#2a83b8';ctx.font=`700 50px ${serif}`;ctx.fillText('HYOGO',1190,475,190);ctx.fillText('Mirai BUS',1210,525,250)
 // 鳥取の掲示壁。
 ctx.fillStyle='#f4f2ec';ctx.fillRect(1536,0,512,416)
 for(let i=0;i<9;i++){ctx.fillStyle=['#6b7f58','#a44b38','#5f7f98','#c99b55','#b7b0a0'][(i*3)%5];ctx.fillRect(1800+(i%3)*84,4+(i/3|0)*62,80,58)}
 // 兵庫の通路の文言。来場者の写真で読めた所だけを組み、欠けた続きは補わない。
 const lay=(x,y,w,h,bg='#fff')=>{ctx.fillStyle=bg;ctx.fillRect(x,y,w,h)}
 const line=(s,x,y,size,color='#26282b',max,weight=700)=>{ctx.font=`${weight} ${size}px ${sans}`;ctx.fillStyle=color;ctx.fillText(s,x,y,max)}
 ctx.textAlign='left'
 lay(1024,548,300,196);line('湯がき',1034,602,52,undefined,170);line('1200年98℃。',1034,666,54,'#2f7a4c',282);line('生涯温泉三昧。',1034,730,50,undefined,282)
 lay(1024,748,340,44);line('淡路島の土壁を、世界のアートに',1028,779,26,undefined,332)
 lay(1024,796,240,90);line('地学上の大発見は',1030,834,29,undefined,226);line('玄武洞から',1030,874,29,undefined,142)
 lay(1330,548,430,116);line('Six Old Kilns with 800 years',1336,582,33,undefined,418);line('of history Inherit the old',1336,618,33,undefined,384);line('the',1336,654,33,undefined,56);line('new',1398,654,33,'#2d5f9e',66);line('Explore TAMBA ware village',1476,652,17,undefined,230,400)
 ctx.textAlign='center'
 lay(1764,548,132,42,'#c4252d');line('到着口',1830,579,29,'#fff',112);lay(1764,592,132,42,'#c4252d');line('Arrival',1830,623,29,'#fff',112)
 lay(1900,548,132,86,'#dfeaf2');ctx.fillStyle='#2c6fae';ctx.fillRect(1900,548,132,16);line('出口',1966,612,42,'#24364a',100)
 // 時刻表。題と行の文言だけ。読めない時刻は濃淡に留める。
 lay(1536,776,226,120,'#8fd0ea');line('タイムスケジュール',1602,794,13,'#17324c',118);line('Time Schedule',1572,806,8,'#17324c',70,400)
 for(let i=0;i<2;i++)for(let j=0;j<7;j++){const x=1544+i*108,y=811+j*11.4;ctx.fillStyle=j%2?'#2a5fd0':'#1b48b4';ctx.fillRect(x,y,102,10.8);/* 読めない行。文字に見せかけないため描かない（未確認） */line('ミライバス Mirai BUS',x+62,y+8.3,7.4,'#fff',70)}
 // 鳥取の赤い壁の題字。
 lay(1536,420,512,102,'#c0202c');line('MANGA KINGDOM TOTTORI',1792,446,24,'#fff',400);ctx.font=`900 50px ${sans}`;ctx.fillStyle='#fff';ctx.fillText('まんが王国とっとり',1792,502,480)
 // 鳥取の棚の作家名、三重の奥の題、兵庫の縦の題、福井の観光の板。
 for(const [i,bg,ink,en,jp]of [[0,'#f2d21c','#1c1c1c','Shigeru Mizuki','水木しげる'],[1,'#d8281e','#fff','Gosho Aoyama','青山剛昌'],[2,'#0f63b8','#fff','Jiro Taniguchi','谷口ジロー']]){const y=900+i*30;lay(1140,y,156,26,bg);line(en,1218,y+15.5,15,ink,150,500);line(jp,1218,y+23,6,ink,60)}
 const stack=(t,x,y,size,step,color,font=sans,weight=900)=>{ctx.font=`${weight} ${size}px ${font}`;[...t].forEach((c,i)=>{ctx.fillStyle=typeof color==='string'?color:color(i);if(c==='。')ctx.fillText(c,x+size*.62,y+i*step-size*.55);else if(c==='＝'){ctx.fillRect(x-size*.17,y+i*step-size*.78,size*.11,size*.78);ctx.fillRect(x+size*.07,y+i*step-size*.78,size*.11,size*.78)}else ctx.fillText(c,x,y+i*step)})}
 lay(1030,898,32,121,'#130f0d');stack('美し国三重',1046,923,25,23.4,'#f4f1ea',serif,700)
 lay(1066,898,64,15,'#130f0d');line('Umashi-Kuni Mie',1098,908.5,8,'#c9a24e',60,400)
 lay(1066,916,14,28,'#130f0d');stack('うま',1073,928,10.5,12,'#f4f1ea',serif,400)
 // 三重の壁の見出しと丸い札。撮影者の違う写真で読めた物。本文と県の地図は描いていない（未確認）。
 {lay(1780,770,250,199,'#130f0d');const pt=(x,y)=>[1780+x*.2198,770+y*.2198],say=(s,x,y,z,c,a,f=serif,m)=>{ctx.textAlign=a;ctx.fillStyle=c;ctx.font=`${z>60?700:400} ${z*.2198}px ${f}`;const p=pt(x,y);ctx.fillText(s,p[0],p[1],m&&m*.2198)},pale='#f4f1ea',gold='#a08a5a'
 for(const [a,ax,ay,b,bx,by,e,ex,ey,r]of [['豊かな',266,150,'自然',372,160,'Abundant Nature',340,196,156],['心',774,362,'のふるさと',846,364,'Historic Sites',772,400,122],['食',242,536,'の宝庫',314,540,'A Treasure of Food',240,574,176],['文化',760,776,'の融合',894,780,'Cultural Harmony',757,818,162]]){const h=a==='豊かな';say(a,ax,ay,h?36:64,pale,'left',serif,h?96:a==='文化'?128:64);say(b,bx,by,h?64:36,pale,'left',serif,h?124:b==='のふるさと'?148:98);say(e,ex,ey,24,gold,'left',serif,r)}
 for(const [t,e,x,y,r]of [['海','Seas',197,206,64],['山','Mountains',327,303,60],['川','Rivers',459,296,59],['伊勢','Ise',772,210,58],['熊野','Kumano',906,210,61],['聖地','Sacred Land',1036,262,64],['海の幸','From|the Sea',211,685,63],['山の幸','From|the Mountains',346,704,60],['野の幸','From|the Fields',467,634,59],['街道','Ancient Roads',700,668,59],['芸術','Arts',829,630,59],['産業','Industry',961,654,62]]){const p=pt(x,y);ctx.strokeStyle='#d8d4c4';ctx.lineWidth=.6;ctx.beginPath();ctx.arc(p[0],p[1],r*.2198,0,Math.PI*2);ctx.stroke();const q=e.split('|');say(t,x,y+(q[1]?6:14),t.length>2?32:36,pale,'center',serif,r*1.5);q.forEach((s,i)=>say(s,x,y+(q[1]?30:42)+i*17,16,pale,'center',serif,r*1.6))}
 ctx.textAlign='center'}
 lay(1310,898,84,124);ctx.fillStyle='#d81e6b';ctx.fillRect(1370,901,19,19);stack('国生み神話。',1379.5,917.5,17.5,20.5,i=>i?'#26282b':'#fff');stack('巧みな航海。',1352,917.5,18.5,20.5,'#26282b');stack('漁業＝観光。',1323,917.5,20,21,'#26282b')
 lay(1400,898,26,124);stack('自治会がつくった株式会社で',1420,906.8,9.3,9.35,i=>i<12?'#d81e6b':'#26282b',sans,700);stack('丹波の名産品を体験',1408.5,906.8,9.3,9.35,'#26282b',sans,700)
 lay(1440,900,204,60,'#f7f5f3');ctx.fillStyle='#4a2c22';ctx.beginPath();ctx.roundRect(1446,906,192,23,11.5);ctx.fill();ctx.fillStyle='#f7f5f3';ctx.beginPath();ctx.roundRect(1447,907,146,21,[10.5,0,0,10.5]);ctx.fill()
 line('福井　観光　Fukui Tourism',1520,921.5,10.5,'#4a2c22',134);ctx.strokeStyle='#f7f5f3';ctx.lineWidth=2;ctx.beginPath();ctx.arc(1612,915.5,5,0,Math.PI*2);ctx.moveTo(1616,919.5);ctx.lineTo(1621,924.5);ctx.stroke()
 line('福井県公式観光サイト',1489,940,4,'#33363a',42,400);line('ふくいドットコム',1493,950,8,'#33363a',52,500)
 ctx.fillStyle='#ef8354';ctx.beginPath();ctx.arc(1543,940,5.4,0,Math.PI*2);ctx.fill();ctx.font=`400 11px ${serif}`;ctx.fillStyle='#5a4a44';ctx.fillText('ENJOY',1572,943,32);ctx.fillText('FUKUI',1572,954,32)
 // 円卓の案内札。0と2は青い札、1は会場共通のE01の札、3は文言を写真で確かめた兵庫の札。
 for(let i=0;i<4;i++){
  const x=1762+i*68,y=640,blue=i%2===0
  lay(x,y,64,104,'#f6f5f2')
  if(blue){
   ctx.fillStyle='#2b6cab';ctx.fillRect(x,y,64,20)/* 読めない行。文字に見せかけないため描かない（未確認） */
   ctx.fillStyle='#2f3438';for(let a=0;a<13;a++)for(let b=0;b<13;b++){const corner=(a<5&&b<5)||(a>7&&b<5)||(a<5&&b>7);if(corner?((a%8===0||a%8===4||b%8===0||b%8===4)||(a%8===2&&b%8===2)):(a*7+b*11+a*b)%5<2)ctx.fillRect(x+12.5+a*3,y+30+b*3,3,3)}
   /* 読めない行。文字に見せかけないため描かない（未確認） */
  }else{
   ctx.fillStyle='#2f6db4';ctx.beginPath();ctx.moveTo(x,y+30);ctx.quadraticCurveTo(x+9,y+66,x,y+104);ctx.fill();ctx.fillStyle='#d3303c';ctx.beginPath();ctx.moveTo(x+64,y);ctx.quadraticCurveTo(x+50,y+58,x+64,y+104);ctx.fill()
   ctx.fillStyle='#c4252d';ctx.fillRect(x+8,y+30,48,10);line('E01',x+32,y+38,8,'#fff',20)
   ctx.strokeStyle='#33363a';ctx.lineWidth=.8;ctx.strokeRect(x+8,y+40,48,24)
   if(i===3){line('関西パビリオン「兵庫県」',x+32,y+51,6,'#22262a',45);line('KANSAI PAVILION Hyogo Prefecture',x+32,y+59,4,'#22262a',45,400)}
   else{ctx.fillStyle='#565b61';ctx.fillRect(x+12,y+47,40,3);ctx.fillRect(x+14,y+56,36,1.8)}
   ctx.strokeStyle='#d3303c';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x+32,y+82,12,0,Math.PI*2);ctx.stroke()
  }
 }
 ctx.textAlign='left';ctx.lineJoin='round'
 const label=(s,x,y,size,color,max)=>{ctx.font=`900 ${size}px ${sans}`;ctx.lineWidth=9;ctx.strokeStyle='#fff';ctx.strokeText(s,x,y,max);ctx.fillStyle=color;ctx.fillText(s,x,y,max)}
 label('まるごと',1550,52,34,'#1c5fa8',118);label('テーマパーク！',1668,52,34,'#d3202c',190)
 label('とっとリアル・',1550,112,50,'#1c5fa8',260);label('パビリオン',1812,112,50,'#d3202c',205);label('鳥取県へ出かけよう！',1552,160,34,'#1c5fa8',270)
 ctx.fillStyle='#1f2b38';ctx.font=`700 15px ${sans}`;ctx.fillText('A Totally Real Theme Park:Tottori Prefecture',1552,186,300);ctx.fillText("Let's travel to Tottori!",1552,206)
 ctx.fillStyle='#1c5fa8';ctx.beginPath();ctx.arc(1622,300,58,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f4f2ec';ctx.beginPath();ctx.arc(1622,300,46,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d3202c';ctx.beginPath();ctx.ellipse(1622,304,30,17,0,0,Math.PI*2);ctx.fill()
 /* 読めない行。文字に見せかけないため描かない（未確認） */
 ctx.fillStyle='#8fbfd8';ctx.fillRect(1850,236,190,150);ctx.fillStyle='#f0d45a';for(let j=0;j<5;j++){ctx.beginPath();ctx.ellipse(1880+j*33,300+(j%2)*38,20,11,.4,0,Math.PI*2);ctx.fill()}
}
const passage=`
 // 通路の一続きの面。壁は(奥行き,高さ)、床と天井は(横,奥行き)。
 // 繰り返す線。幅の計算は折り返す前の値で行い、周期の境に点線を出さない。
 float ruled(float v,float t,float w){return 1.-smoothstep(w-.004,w+.004+fwidth(v),abs((fract(v/t+.5)-.5)*t));}
 float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a,q=p-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
 float cell(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.1130,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float cloudBand(vec2 p,float s){float a=sin(p.x*1.31+s)+.6*sin(p.x*2.77+s*2.1)+.35*sin(p.y*3.1+p.x*.9+s);return smoothstep(-.12,.12,sin(p.y*2.35+a*.82+s*1.7));}
 float petals(vec2 p,float n,float k,float sharp){vec2 g=floor(p),f=fract(p)-.5;f+=.52*(vec2(cell(g+k),cell(g.yx+k*2.))-.5);float a=atan(f.y,f.x)+6.28*cell(g+3.*k),r=length(f)*(1.05+.9*cell(g+11.*k));return (1.-smoothstep(.0,.05,r-.25*mix(.62+.38*cos(a*n),1.12-1.55*abs(fract(a*n*.1591549)-.5),sharp)))*step(.34,cell(g+7.*k));}
 // 挿絵そのものではなく、季節ごとの地の色、雲、花、灯り、紅葉、雪の分布。
 vec3 seasonal(vec2 p,float s){
  vec3 c;
  if(s<.5){c=mix(vec3(.79,.78,.43),vec3(.70,.81,.77),cloudBand(p*1.5,1.));c=mix(c,vec3(.88,.69,.70),cloudBand(p*vec2(1.7,2.),3.2)*.85);c=mix(c,vec3(.88,.73,.40),cloudBand(p*vec2(1.2,2.3),5.6)*.55);c=mix(c,vec3(.95,.86,.84),petals(p*4.6,5.,1.,0.)*.85);c=mix(c,vec3(.44,.52,.33),petals(p*2.1+3.,3.,4.,0.)*.7);}
  else if(s<1.5){c=mix(vec3(.05,.12,.42),vec3(.09,.30,.55),cloudBand(p*.8,2.));c=mix(c,vec3(.93,.72,.23),cloudBand(p*vec2(.7,1.15),4.4)*.8*step(.35,cell(floor(p*.7))));vec2 g=floor(p*1.35),f=fract(p*1.35)-.5;float r=length(f),k=cell(g+9.);c=mix(c,mix(vec3(.93,.83,.62),vec3(.80,.84,.88),k)*(.93+.07*sin(r*70.)),(1.-smoothstep(.27,.29,r))*step(.42,k));c=mix(c,vec3(.83,.47,.28),petals(p*3.7,4.,6.,0.)*.6);}
  else if(s<2.5){c=mix(vec3(.90,.65,.28),vec3(.83,.42,.17),cloudBand(p*1.5,2.6));c=mix(c,vec3(.89,.80,.55),cloudBand(p*vec2(1.3,1.9),.7)*.8);c=mix(c,vec3(.33,.42,.22),cloudBand(p*vec2(2.1,2.6),6.1)*.45);c=mix(c,vec3(.80,.13,.09),petals(p*3.4,5.,2.,1.));c=mix(c,vec3(.93,.45,.10),petals(p*4.1+1.7,5.,5.,1.)*.8);}
  else{c=mix(vec3(.52,.76,.81),vec3(.70,.86,.87),cloudBand(p*1.4,1.4));c=mix(c,vec3(.10,.38,.35),cloudBand(p*vec2(1.7,2.2),4.9)*.55);c=mix(c,vec3(.78,.67,.79),petals(p*1.3,6.,3.,0.)*.7);c=mix(c,vec3(.87,.69,.36),cloudBand(p*vec2(.5,1.1),7.7)*.3);c=mix(c,vec3(.55,.20,.14),petals(p*2.3+.6,4.,8.,0.)*.6);c=mix(c,vec3(.97),(1.-smoothstep(.05,.08,length(fract(p*3.1)-.5)))*step(.5,cell(floor(p*3.1))));}
  return c;
 }
 vec3 tunnelFace(vec3 q,vec3 n,vec3 paint,float px,out float shine){
  float h=q.y-.14,z=q.z,x=q.x,art=0.,s=0.,line,halo=9.;vec2 p;shine=0.;
  float turn;
  if(abs(n.x)>.6&&x<0.){
   p=vec2(z,h);turn=17.35-.43*(3.1-h)/3.1;
   float sky=.95+(z-5.75)*.21875,green=(z-14.8)*.334,rose=(14.85-z)*.53,lime=(7.28-z)*1.105;
   art=1.;if(z>14.8&&h<green)art=0.;if(h>sky&&h>rose&&z>9.)art=0.;if(z<7.28&&h<lime)art=0.;
   s=z>11.2+h*.532?0.:1.;
   halo=min(min(seg(p,vec2(15.35,3.1),vec2(5.75,.95)),seg(p,vec2(18.75,1.32),vec2(14.8,0.))),min(seg(p,vec2(14.85,0.),vec2(9.,3.1)),seg(p,vec2(12.85,3.1),vec2(11.2,0.))));
   halo=min(halo,min(seg(p,vec2(18.75,1.98),vec2(15.85,3.1)),min(seg(p,vec2(18.75,.43),vec2(16.3,3.1)),seg(p,vec2(7.28,0.),vec2(5.85,1.58)))));
   if(art<.5&&z>14.8)paint=mix(paint,vec3(.30,.30,.34),smoothstep(16.9,17.3,z));
  }else if(abs(n.x)>.6){
   p=vec2(z,h);turn=17.35-1.4+.55*(3.1-h)/3.1;
   float gold=3.1-(z-12.8)*.13,red=(z-11.2)*.133,pur=16.77-h*.529;
   art=1.;if(h>gold&&z>12.8)art=0.;if(h<red&&z<pur)art=0.;
   s=z>10.64+h*.835?2.:3.;
   halo=min(min(seg(p,vec2(18.72,2.33),vec2(12.8,3.1)),seg(p,vec2(18.72,1.),vec2(11.2,0.))),min(seg(p,vec2(15.13,3.1),vec2(16.77,0.)),seg(p,vec2(13.23,3.1),vec2(10.64,0.))));
   halo=min(halo,seg(p,vec2(9.56,0.),vec2(7.7,3.1)));
  }else if(n.y>.5){
   p=vec2(x,z);turn=17.35-.43-.42*(x+1.83)/3.66;
   float gx=-1.83+(14.8-z)*.3569,rx=1.83-(11.2-z)*.0972,px2=1.83-(z-16.77)*1.686;
   if(z<14.8&&x<gx&&z>7.28+(x+1.83)*.918){art=1.;s=z>11.2-(x+1.83)*.448?0.:1.;}
   if(z<11.2&&x>rx){art=1.;s=3.;}
   if(z>16.77&&x>px2){art=1.;s=2.;}
   paint*=.86+.12*cell(floor(q.xz*70.));
  }else{
   p=vec2(x,z);turn=17.35-1.4-.6*(1.83-x)/3.66;
   if(z<12.8&&x>1.83-(12.8-z)*.0894){art=1.;s=3.;}
   if(z<9.&&x<-1.83+(9.-z)*.3785){art=1.;s=1.;}
  }
  vec3 c=paint;
  if(art>.5)c=seasonal(p*vec2(1.,1.),s);
  float stripe=ruled(z-turn,2.,.105);
  if(n.y>.5&&z>18.6)stripe=0.;
  c=mix(c,n.y>.5?vec3(.60,.59,.58):vec3(.86,.88,.93),stripe);
  shine=n.y<-.5?stripe*1.5:stripe*(n.y>.5?.12:.34);
  shine+=art*(1.-stripe)*exp(-max(0.,halo-.145)*15.)*.62*step(abs(n.y),.5);
  if(n.y>.5&&z>17.06&&z<17.42&&abs(x)<1.66){vec2 g=fract(q.xz/vec2(.064,.09))-.5;c=mix(c,vec3(.66,.62,.54),(1.-smoothstep(.14,.24,length(g*vec2(.8,1.1))))*(1.-smoothstep(.3,1.2,px*16.)));}
  return c;
 }`
const film=`
 // 円環の映像。季節の風景を色と起伏だけで巡らせ、文字は出さない。
 float ridge(float a,float s){return .5+.21*sin(a*3.+s)+.12*sin(a*7.+s*2.3)+.05*sin(a*17.+s*1.1);}
 vec3 scene(float k,float a,float h,float t){
  vec3 sky,far,near;float w=ridge(a,k*2.1);
  if(k<.5){sky=mix(vec3(.60,.60,.86),vec3(.13,.33,.83),h);far=vec3(.72,.42,.33);near=vec3(.80,.55,.40);}
  else if(k<1.5){sky=mix(vec3(.98,.55,.33),vec3(.62,.44,.72),h);far=vec3(.66,.36,.44);near=vec3(.80,.47,.40);}
  else if(k<2.5){sky=mix(vec3(.80,.90,.96),vec3(.35,.62,.90),h);far=vec3(.35,.52,.45);near=vec3(.89,.62,.70);}
  else if(k<3.5){sky=mix(vec3(.90,.88,.78),vec3(.47,.66,.86),h);far=vec3(.50,.40,.25);near=vec3(.80,.32,.12);}
  else{float f=.5+.5*sin(a*5.+3.*sin(h*3.+t*.14)+t*.2);vec3 c=mix(vec3(.02,.05,.16),vec3(.02,.62,.38),f*smoothstep(0.,.6,h));c+=vec3(.10,.42,.75)*pow(.5+.5*sin(a*3.-t*.11+h*4.),3.);c+=vec3(1.,.72,.35)*exp(-22.*(pow(sin(a*.5+1.1),2.)*6.+(h-.45)*(h-.45)*2.));return c;}
  vec3 c=sky;
  c=mix(c,far,1.-smoothstep(0.,.03,h-w*.52));
  float n=ridge(a*1.7,k+4.)*.34;c=mix(c,near*(.8+.35*sin(a*9.+h*21.)*.3+.2*h),1.-smoothstep(0.,.02,h-n));
  if(k>.5&&k<1.5&&h<w*.52){c=mix(near,far,h)*(.9+.16*sin(h*120.+3.*sin(a*31.)));c+=vec3(.5,.2,.05)*exp(-9.*abs(sin((a-.6)*.5)));}
  return c;
 }
 vec3 circleFilm(float a,float h,float t){
  float u=t/21.,k=mod(floor(u)+4.*step(.5,max(night,after)),5.),f=smoothstep(.86,1.,fract(u));
  return mix(scene(k,a,h,t),scene(mod(k+1.,5.),a,h,t),f);
 }`
// 四つの奥の室。天井で閉じた室は時刻に左右されない室内灯で受ける。
const at2=([x,z])=>`vec2(${x.toFixed(3)},${z.toFixed(3)})`
const chambers=`
 const vec2 duneRoom[6]=vec2[6](${hexagon.map(at2).join()});
 const vec2 duneWell[6]=vec2[6](${coffer.map(at2).join()});
 // 六角の内側からの距離。負は外。
 float hexIn(vec2 p,vec2 c[6]){float m=9.;for(int i=0;i<6;i++){vec2 d=normalize(c[(i+1)%6]-c[i]);m=min(m,dot(p-c[i],vec2(-d.y,d.x)));}return m;}
 // 割れた石や亜鉛の結晶のような不定形の区切り。x は境までの幅、y は区切りの番号。
 vec2 shards(vec2 s){vec2 g=floor(s),f=fract(s);float a=9.,b=9.,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c=vec2(float(i),float(j)),v=c+vec2(cell(g+c),cell(g.yx+c.yx+7.))-f;float d=dot(v,v);if(d<a){b=a;a=d;id=cell(g+c+3.);}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
 // 砂の床の映像。はじめの探索は白い灯りのまま、体験の写真は光の線、花、波の順に並ぶ。
 // 時間の割合と動きは確かめられないので、各場面は静止した色の配分に留める。x 線、y 花、z 波。
 vec3 duneStage(){float c=mod(time,600.);float a=smoothstep(238.,242.,c),b=smoothstep(358.,362.,c),d=smoothstep(478.,482.,c),e=smoothstep(596.,600.,c);return vec3(a-b,b-d,d-e);}
 vec3 sandAt(vec2 p,float px){
  vec3 stage=duneStage();float fine=1.-smoothstep(.004,.03,px);
  float tread=mottled(p*4.7)*.6+mottled(p*10.3+3.)*.4,grain=mottled(p*41.)*fine+.5*(1.-fine);
  vec3 sand=vec3(.93,.905,.85)*(.80+.20*tread)*(.93+.10*grain),c=sand;
  if(stage.x+stage.y+stage.z<.001)return c;
  vec2 d=p-vec2(14.9,2.95),s=vec2(dot(d,vec2(.937,.349)),dot(d,vec2(-.349,.937)));
  vec3 lines=sand*.035;
  if(stage.x>.001){
   float v=(s.y+.30*sin(s.x*.6+.5)+.09*sin(s.x*1.9+s.y*.9))*7.5,i=floor(v),w=.07+.09*cell(vec2(i,5.));
   float on=(1.-smoothstep(w,w+.05+px*9.,abs(fract(v)-.5)))*step(.2,cell(vec2(i,9.)));
   lines+=on*mix(vec3(.90,.93,.98),vec3(.10,.13,.80),step(.70,cell(vec2(i,3.))));
  }
  vec3 bloom=vec3(.20,.31,.10);
  if(stage.y>.001){
   bloom=mix(vec3(.08,.20,.05),vec3(.33,.45,.15),mottled(p*9.));
   for(int i=0;i<4;i++){
    float t=float(i),z=6.4-1.1*t,h=cell(floor(p*(1.1+.3*t)+t*5.));
    vec3 tone=h<.24?vec3(.88,.16,.08):h<.42?vec3(.93,.46,.10):h<.60?vec3(.90,.34,.62):h<.76?vec3(.88,.90,.96):h<.88?vec3(.46,.28,.62):vec3(.92,.78,.22);
    bloom=mix(bloom,tone,petals(p*z+t*3.7,5.,1.+t*3.,0.)*(1.-smoothstep(.03,.12,px*z*.5)));
   }
  }
  vec3 surf=vec3(.80,.66,.38)*(.82+.24*tread);
  if(stage.z>.001){
   float w=s.y+.16*sin(s.x*1.5)+.22*(mottled(p*2.6)-.5),foam=mottled(vec2(s.x*2.2,s.y*7.))*.6+mottled(p*13.)*.4;
   surf=mix(surf,vec3(.24,.50,.76),1.-smoothstep(.72,1.05,abs(w)));
   surf=mix(surf,vec3(.90,.97,1.),(1.-smoothstep(.42,.80,abs(w)+.35*(foam-.5))));
  }
  return sand*(1.-stage.x-stage.y-stage.z)+lines*stage.x+bloom*stage.y+surf*stage.z;
 }
 // 折上げの外の天井。小さな灯、丸い吹出口、黒い音響の円を写真の位置で置く。
 float duneLevel(){vec3 s=duneStage();return 1.-.85*s.x-.6*s.y-.85*s.z;}
 vec3 lidAt(vec2 p,float px){
  vec2 d=p-vec2(14.72,2.94);float r=length(d),a=atan(d.y,d.x)*57.29578,l=duneLevel();
  vec3 c=mix(vec3(.20,.305,.34),vec3(.455,.48,.47),l)*(.96+.07*mottled(p*17.));
  float b=(fract((a+5.5)/60.+.5)-.5)*1.0471976,v=length(vec2(r-3.53,b*3.53));
  c=mix(c,c*(.45+.35*step(.5,fract(v*17.))),(1.-smoothstep(.27,.29+px,v)));
  b=(fract((a-16.5)/60.+.5)-.5)*1.0471976;c=mix(c,vec3(.05,.055,.055),1.-smoothstep(.15,.165+px,length(vec2(r-2.88,b*2.88))));
  b=(fract((a+3.5)/30.+.5)-.5)*.5235988;v=length(vec2(r-2.76,b*2.76));
  return c+vec3(1.,.95,.84)*((1.-smoothstep(.045,.06+px,v))*.75+.10*exp(-v*7.))*(.35+.65*l);
 }
 // 天井を見上げる線。折上げの口では側面か奥の面へ届くまで進める。
 vec3 lidSeen(vec2 p,vec3 ray,float px){
  if(hexIn(p,duneWell)<0.)return lidAt(p,px);
  vec2 o=p+ray.xz*(.5/max(ray.y,.02));vec3 tone=mix(vec3(.17,.225,.25),vec3(.45,.51,.54),duneLevel());
  if(hexIn(o,duneWell)<0.)return tone*.55;
  vec2 b=o-vec2(14.5,2.45),e=o-vec2(15.2,3.45);
  return max(abs(b.x),abs(b.y))<.31||max(abs(e.x),abs(e.y))<.31?vec3(.05,.055,.06):tone;
 }
 vec3 grille(float h){return vec3(.20,.195,.18)*(.6+.8*step(.5,fract(h*36.)));}
 // 六枚の鏡どうしの映り込み。緑がかって暗くなり、床か天井へ届いた所の色を返す。
 vec3 mirrors(vec3 q,vec3 n,vec3 ray,float px){
  vec3 o=q,r=reflect(ray,n),tint=vec3(.80,.90,.83);float path=0.;
  for(int i=0;i<7;i++){
   float up=r.y>0.?(3.64-o.y)/max(r.y,.0002):(.152-o.y)/min(r.y,-.0002),near=99.;vec2 m=vec2(0.),from=vec2(0.);float span=1.;
   for(int j=0;j<6;j++){
    vec2 a=duneRoom[j],e=duneRoom[(j+1)%6]-a,w=normalize(vec2(-e.y,e.x));float s=dot(r.xz,w);
    if(s<-.00001){float t=-dot(o.xz-a,w)/s;if(t>.0004&&t<near){near=t;m=w;from=a;span=length(e);}}
   }
   path+=min(up,near);float wide=px+path*.0009;
   if(up<=near){vec3 p=o+r*max(up,0.);return tint*(r.y>0.?lidSeen(p.xz,r,wide):sandAt(p.xz,wide));}
   o+=r*near;if(o.y<.27)return tint*grille(o.y);
   float joint=abs(fract(length(o.xz-from)/span*4.+.5)-.5)*span*.25;
   tint*=vec3(.80,.90,.83)*(1.-.45*(1.-smoothstep(.004,.006+wide,joint)));
   r=reflect(r,vec3(m.x,0.,m.y));
  }
  return tint*vec3(.30,.34,.30);
 }
 // 兵庫の湾曲面。写真の左から右、上から下の色の配分。文字、車両、背景の絵は作らない。
 vec3 domeTone(vec2 p){
  float u=p.x,v=p.y;
  vec3 top=mix(mix(vec3(.60,.64,.82),vec3(.80,.78,.93),smoothstep(0.,.3,u)),mix(vec3(.84,.96,.96),mix(vec3(.61,.64,.77),vec3(.65,.57,.85),smoothstep(.7,1.,u)),smoothstep(.5,.72,u)),smoothstep(.28,.5,u));
  vec3 mid=mix(vec3(.55,.58,.89),mix(vec3(.88,.89,.98),vec3(.86,.93,.93),smoothstep(.35,.9,u)),smoothstep(0.,.35,u));
  vec3 low=mix(vec3(.62,.66,.88),mix(vec3(.47,.78,.81),vec3(.66,.97,.92),smoothstep(.6,.85,u)),smoothstep(.2,.6,u));
  vec3 c=mix(low,mid,smoothstep(.12,.5,v));c=mix(c,top,smoothstep(.55,.92,v));
  return mix(c,vec3(.93,.95,.98),.18)*(.91+.16*mottled(vec2(u*7.,v*19.+u*3.)));
 }
 vec3 chamber(float k,vec3 q,vec3 n,vec3 view,float dist,vec2 uv,vec3 paint){
  float px=dist*.0009,h=q.y-.14,fine=1.-smoothstep(2.5,8.,dist);
  vec3 ray=-normalize(vec3(dot(view.xz,vec2(.6857384,.7278481)),view.y,dot(view.xz,vec2(-.7278481,.6857384))));
  if(k==23.){
   float up=n.y>.5?.94:n.y<-.5?.88:.84+.09*smoothstep(0.,2.6,h);
   if(n.y<-.5&&paint.g>.7)paint*=1.-.13*step(.72,cell(floor(q.xz*85.)))*fine;
   if(n.y>.5)paint*=.94+.08*mottled(q.xz*3.1);
   if(abs(n.y)<.5)up*=.84+.16*smoothstep(0.,.28,h);
   return paint*uv.y*up;
  }
  if(k==24.){
   vec3 to=vec3(9.3,1.9,12.)-q;float d=length(to),face=sat(dot(n,to/d));
   vec3 lit=vec3(.42,.485,.50)+vec3(.40,.47,.56)*face/(1.+d*.16);
   if(paint.r>paint.b*1.9&&paint.r<.6)paint*=.89+.20*mottled(vec2(q.z*1.9+q.x*24.,q.y*29.+q.x*17.));
   else if(n.y<-.5&&paint.g>.8)paint*=1.-.17*step(.70,cell(floor(q.xz*85.)))*fine;
   else if(n.y>.5&&h<.1)paint*=1.25+.5*(cell(floor(q.xz*130.))-.5)*fine;
   return paint*lit;
  }
  // 京都の映像は、上の青い帯と薄い黄緑の地だけ。絵巻の図は写さない。
  if(k==25.&&paint.b<.9){vec3 c=mix(vec3(.67,.79,.72),vec3(.74,.79,.67),smoothstep(0.,.14,uv.y));c=mix(c,vec3(.62,.71,.83),smoothstep(.88,.93,uv.y+.02*mottled(vec2(uv.x*9.,1.))));return c*(.93+.12*mottled(uv*vec2(5.,23.)));}
  if(k==25.)return domeTone(uv);
  if(k==26.){
   // 外へ開いた戸の鏡は、室内の映り込みを計算せず地の色だけにする。
   if(hexIn(q.xz,duneRoom)<-.03)return vec3(.37,.43,.39);
   bool door=uv.y>.5;
   if(!door&&h<.13)return grille(q.y);
   vec3 c=mirrors(q,n,ray,px);
   float edge=door?min(uv.x,1.-uv.x)*.85:abs(fract(uv.x*4.+.5)-.5)*1.1;
   return mix(c,door?vec3(.50,.53,.49):c*.35,1.-smoothstep(door?.018:.003,(door?.022:.005)+px,edge));
  }
  if(k==27.)return sandAt(q.xz,px);
  if(k==28.)return uv.y<.01?mix(paint*.36,paint,duneLevel())*.92:lidAt(q.xz,px);
  if(k==29.){
   vec2 s=abs(n.y)>.5?q.xz:vec2(dot(q.xz,vec2(-n.z,n.x)),q.y);vec2 f=shards(s*21.),g=shards(s*8.+3.);
   float t=mix(.5,f.y*.5+g.y*.3+.1,1.-smoothstep(.006,.03,px));
   return paint*uv.y*(.66+.52*t)*(abs(n.y)>.5?1.:.78+.24*smoothstep(0.,3.4,h));
  }
  if(k==30.){
   vec2 s=abs(n.y)>.5?q.xz:vec2(dot(q.xz,vec2(-n.z,n.x)),q.y);vec2 f=shards(s*3.6);
   float gap=1.-smoothstep(.025,.075+px*3.6,f.x);
   // 壁の目地は暗く、床の目地は石より明るい。
   return paint*uv.y*(.90+.22*f.y)*(n.y>.5?1.+.22*gap:1.-.62*gap)*(.92+.16*mottled(s*19.));
  }
  if(k==34.){
   // 色を確かめた三枚だけに、桟で区切った色の配分を置く。残りは乳白。
   float id=floor(paint.r*7.96875+.5);vec3 c=vec3(.95,.955,.93);
   if(id>.5){
    vec2 f=shards(uv*5.2+id*7.);
    vec3 a=id<2.5?vec3(.16,.58,.62):id<3.5?vec3(.91,.52,.63):vec3(.16,.36,.76),b=id<2.5?vec3(.52,.82,.78):id<3.5?vec3(.42,.68,.40):vec3(.95,.72,.24),d=id<2.5?vec3(.90,.95,.90):id<3.5?vec3(.95,.64,.30):vec3(.70,.86,.94);
    c=f.y<.4?a:f.y<.72?b:d;c=mix(c,vec3(.12,.12,.13),1.-smoothstep(.03,.055+px*5.,f.x));
   }
   return c*1.05;
  }
  // 壁に貼った印刷は、周りの白い壁と同じ室内灯で受ける。
  return texture2D(ink,uv).rgb*paint*(.84+.09*smoothstep(0.,2.6,h));
 }
 // 徳島。布の下は天幕の光が届くので、他の府県の前と同じ順で受ける地の色だけを返す。
 vec3 indigo(float k,vec3 q,vec3 n,vec2 uv,vec3 paint,float dist,inout float rough,inout float glow){
  float h=q.y-.14,px=dist*.0009;
  if(k==31.){glow=.42;vec3 c=mix(vec3(.70,.80,.75),vec3(.79,.82,.86),smoothstep(.2,.9,uv.y+.25*(mottled(uv*vec2(9.,4.))-.5)));return c*(.93+.12*mottled(uv*vec2(31.,13.)));}
  if(k==32.){
   // 染めの濃淡、流れの線、鱗の密度だけ。竜の図は写さない。
   glow=.12;vec2 p=vec2(uv.x*7.28,uv.y*2.95);float flow=p.y*5.2+1.5*sin(p.x*1.25+.6)+.7*sin(p.x*2.9+p.y);
   float band=smoothstep(.15,.4,sin(flow)*.5+.5-.35*mottled(p*1.1)),field=smoothstep(.46,.54,mottled(p*.85+2.));
   vec2 g=p*vec2(3.7,5.6);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g);float id=cell(floor(g)+13.);
   vec3 deep=vec3(.03,.075,.27),mid=vec3(.09,.26,.60),pale=vec3(.55,.80,.93);
   vec3 scale=id<.45?mid:id<.75?pale:vec3(.20,.45,.76);scale=mix(scale,deep,smoothstep(.40-px*4.,.45,length((f-vec2(.5,0.))*vec2(1.,.62))));
   vec3 c=mix(deep,mix(mid,pale,smoothstep(.55,.9,mottled(p*2.3))),band*.85);
   return mix(c,scale,field*.85)*(.9+.2*mottled(p*27.));
  }
  if(k==33.){
   rough=.55;vec2 s=vec2(dot(q.xz,vec2(.978,-.205))/.31,dot(q.xz,vec2(.205,.978)));s.y=s.y/.93+cell(vec2(floor(s.x),1.));
   vec2 f=abs(fract(s)-.5);float id=cell(floor(s)+17.),seam=smoothstep(.485-px*3.,.499,f.x)+smoothstep(.495-px,.4995,f.y);
   return paint*(.72+.55*id)*(.88+.24*mottled(q.xz*vec2(7.,2.3)))*(1.-.35*min(seam,1.));
  }
  if(k==35.){rough=.5;float s=sin((uv.x*24.+uv.y*3.2+.25*sin(uv.y*9.+uv.x*37.))*6.2831853);return paint*(.90+.13*s*(1.-smoothstep(.01,.05,px)));}
  // 上ほど濃い水色へ移る塗り。横の刷毛目を残す。
  return mix(vec3(.82,.92,.88),vec3(.34,.66,.74),smoothstep(.6,3.9,h+.5*(mottled(vec2(q.x*.5+q.z*.7,h*9.))-.5)));
 }`
function material(light,image,clear=false){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:clear,depthWrite:!clear,
  uniforms:{...light.uniforms,ink:{value:image}},vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D ink;
 `+passage+film+`
 float mottled(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cell(i),cell(i+vec2(1,0)),f.x),mix(cell(i+vec2(0,1)),cell(i+vec2(1,1)),f.x),f.y);}
 `+chambers+`
 void main(){
  if(P.y<captureFloor)discard;
  vec2 o=P.xz-vec2(296.670027,-221.392389);
  vec3 q=vec3(dot(o,vec2(.6857384,.7278481)),P.y,dot(o,vec2(-.7278481,.6857384)));
  vec3 w=normalize(toolNormal),n=vec3(dot(w.xz,vec2(.6857384,.7278481)),w.y,dot(w.xz,vec2(-.7278481,.6857384)));
  vec3 view=cameraPosition-P;float dist=length(view),px=dist*.0009;
  if(dot(w,view)<0.)n=-n;
  float k=floor(U.x*.1+.0001),e=max(night,after),day=1.-e;
  vec2 uv=vec2(U.x-k*10.,U.y);
  vec3 base=col;
  float open=k==1.?1.:k==31.||k==32.||k==35.?.8:U.y,r=length(q.xz);
  float a=atan(q.x,q.z);
  ${clear?`
  float rim=pow(1.-abs(dot(normalize(view),w)),4.);
  vec3 pane=mix(vec3(.10,.11,.12),vec3(.55,.60,.64)*(day*.9+.1),.25+.75*rim);
  gl_FragColor=vec4(haze(pane,P),.16+.5*rim);return;`:''}
  vec3 result,film0=circleFilm(a+3.1,.45,time)*.5+circleFilm(a,.45,time)*.5;
  float glow=0.;
  if(k==3.){
   float h=uv.y,b=uv.x*6.2831853;
   vec3 c=circleFilm(b,h,time);
   c*=.88+.24*mottled(vec2(b*9.,h*7.+b*2.))*(1.-smoothstep(.25,.75,h));
   c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);
   vec2 grid=abs(fract(vec2(uv.x*5120.,h*300.))-.5);
   c*=1.-.12*smoothstep(.36,.5,max(grid.x,grid.y))*(1.-smoothstep(.12,.42,max(fwidth(uv.x*5120.),fwidth(h*300.))));
   result=c*1.06;
  }else if(k==4.){
   // 天幕は館内から見る面。外から屋根を見る時は描かず、外装の白い膜を見せる。
   if(q.y>5.12){
    float side=floor((a+.5235988)/1.0471976)*1.0471976;
    vec2 away=vec2(sin(side),cos(side)),eye=vec2(dot(o+view.xz,vec2(.6857384,.7278481)),dot(o+view.xz,vec2(-.7278481,.6857384)));
    if(P.y+view.y>11.89-.3636*dot(eye,away))discard;
   }
   // 膜は昼の光を通し、夜は室内の灯りだけを返す。縫い目は屋根伏図の割付。
   float pitch=2.7135,sector=floor((a+.5235988)/1.0471976)*1.0471976;
   vec2 d=vec2(sin(sector),cos(sector));
   float along=dot(q.xz,vec2(d.y,-d.x)),out2=dot(q.xz,d);
   float seam=max(ruled(along,pitch,.014),ruled(out2-1.175,2.35,.012));
   vec3 lit=vec3(1.02,1.,.955)*(.90+.10*mottled(q.xz*.45));
   vec3 dim=vec3(.245,.235,.225)+film0*.09;
   // 夜は円環の上の投光器が、雲形の青い光を膜へ送る。
   float beam=smoothstep(.54,.66,mottled(q.xz*1.15+vec2(time*.05,3.)))*smoothstep(9.5,3.5,r);
   dim+=beam*vec3(.03,.36,.52);
   result=mix(lit,dim,e)*(1.-seam*.10);
   if(n.y>-.5)result*=mix(.80,.75,e);
  }else if(k==5.){
   base=tunnelFace(q,n,col,px,glow);
   float along=.5+.5*cos((q.z-16.7)*3.14159);
   float up=n.y<-.5?.46:n.y>.5?.72:.60+.16*smoothstep(.2,3.,q.y);
   result=base*vec3(1.,.99,.97)*(up+.14*along)*.99;
   result+=glow*(n.y<-.5?vec3(1.,1.,1.02):abs(n.x)>.6?vec3(1.,.88,.48):vec3(.5));
   if(n.y>.5){float mirror=exp(-abs(q.x)*.9)*smoothstep(12.,5.8,q.z);result+=film0*.22*mirror+vec3(.05)*along;}
   result+=day*vec3(.23,.24,.25)*smoothstep(14.8,19.2,q.z)*base;
  }else if(k==6.){result=vec3(1.05,.93,.52);
  }else if(k==7.){result=base*(n.y>.5?.80:.90)*1.06+base*day*.10*smoothstep(15.,19.,q.z);
  }else if(k==18.){result=base*1.22;
  }else if(k==19.){float s=mottled(uv+q.xy*2.6+time*.02);result=base*(.85+.6*s)*1.1+vec3(.05,.07,.09);
  }else if(k==20.){
   result=seasonal(vec2(uv.x*.8+q.x,uv.y*2.6),mod(floor(abs(q.x)*3.7+abs(q.z)*1.9),4.))*1.12;
  }else if(k>22.5&&k<30.5||k==34.||k==37.){result=chamber(k,q,n,view,dist,uv,col);
  }else{
   float rough=1.;
   if(k==1.)base=texture2D(ink,uv).rgb;
   else if(k==8.){float f=cell(floor(q.xz*vec2(160.,160.))),g=mottled(q.xz*21.);base*=.72+.36*f*(1.-smoothstep(3.,9.,dist))+.34*g;}
   else if(k==9.){base*=.95+.06*mottled(q.xz*2.3)+.04*mottled(q.xz*17.);rough=.6;}
   else if(k==10.){float g=mottled(vec2(q.x*2.1+q.z*2.1,q.y*31.)+vec2(0.,q.x*9.));base*=.88+.20*g;}
   else if(k==11.){base*=.55+.9*pow(abs(dot(n,normalize(vec3(.35,.62,.70)))),2.)+.35*mottled(q.xy*2.+q.z);base+=vec3(.10,.16,.30)*pow(sat(.5+.5*sin(q.x*9.+q.y*5.+time*.6)),6.);}
   else if(k==12.){
    vec2 s=(abs(n.y)>.5?q.xz:vec2(q.x*.8+q.z*.6,q.y))*2.7,g=floor(s),f=fract(s);float m1=9.,m2=9.,id=0.;
    for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c=vec2(float(i),float(j)),v=c+vec2(cell(g+c),cell(g.yx+c.yx+7.))-f;float d=dot(v,v);if(d<m1){m2=m1;m1=d;id=cell(g+c+3.);}else if(d<m2)m2=d;}
    float crack=1.-smoothstep(.02,.09,sqrt(m2)-sqrt(m1));base*=(.82+.38*id)*(1.-.55*crack);
   }else if(k==13.){base*=.88+.17*mottled(vec2(q.x+q.z,q.y)*1.4)+.08*mottled(vec2(q.x-q.z,q.y)*23.);}
   else if(k==14.){base*=.7+.5*pow(.5+.5*sin(q.x*5.+q.z*4.),2.);}
   else if(k==15.){
    // 壁画。波と鱗の線の密度、青と黒と朱の配分。
    vec2 p2=vec2(-q.z,q.y);float wv=sin(p2.x*2.2+1.6*sin(p2.y*1.9+p2.x*.6));float ln=smoothstep(.15,.5,sin((p2.y+wv*.35)*26.)*.5+.5);
    vec3 paint=mix(vec3(.16,.27,.62),vec3(.08,.08,.10),smoothstep(1.7,2.7,p2.y+wv*.3));paint=mix(paint,vec3(.68,.10,.14),smoothstep(.55,.75,mottled(p2*.8))*step(1.1,p2.y));
    float field=smoothstep(3.55,3.2,q.y+.25*wv)*step(q.z,-7.);base=mix(base,mix(paint,vec3(.93),ln*.62),field*.9);
   }else if(k==16.){rough=.5;}
   else if(k==17.){rough=.3;}
   else if(k==21.){base*=.82+.30*mottled(vec2(q.x+q.z,q.y)*1.7+time*.05);glow=.22;}
   else if(k==22.){float s=mottled(vec2(dot(q.xz,vec2(.62,-.78))*9.,dot(q.xz,vec2(.78,.62))*1.6+time*.35));base=mix(base*.8,vec3(.92,.95,1.),smoothstep(.62,.86,s));glow=.3;}
   else if(k>30.5)base=indigo(k,q,n,uv,col,dist,rough,glow);
   // 天幕、円環、床の返り、展示灯の順に受ける。
   float upper=.5+.5*n.y,heart=1.-smoothstep(5.2,8.5,r);
   vec3 tent=mix(vec3(.80,.785,.745),vec3(.115,.11,.12),e)*open*(.40+.60*upper);
   vec3 toRing=normalize(vec3(-q.x*.12,4.-q.y,-q.z*.12)+vec3(0.,.01,0.));
   vec3 disc=film0*(.20+.30*e)*(.4+.6*sat(dot(n,toRing)))*smoothstep(12.,5.,r);
   vec3 spot=vec3(1.,.90,.76)*(.20+.17*sat(.4+.6*n.y))*mix(.75,1.25,e)*(.35+.65*open);
   vec3 floorBack=vec3(.10,.11,.13)*sat(-n.y)*(day*open+.35);
   float foot=.72+.28*smoothstep(0.,.35,q.y-.14);
   if(n.y>.5&&q.y<.2)foot=mix(1.,.62,heart*(1.-smoothstep(2.0,2.9,r)));
   result=base*(tent+disc+spot+floorBack)*foot+base*glow;
   vec3 v=normalize(vec3(dot(view.xz,vec2(.6857384,.7278481)),view.y,dot(view.xz,vec2(-.7278481,.6857384))));
   float rim=pow(1.-sat(dot(n,v)),5.);
   result+=(1.-rough)*(.08+.6*rim)*(tent+film0*.5);
   if(k==16.&&q.z>18.9)result=base*mix(vec3(.80,.79,.77),vec3(.42,.38,.33),e);
  }
  // 昼に外から戸口をのぞくときは、明るい外に目が慣れたぶん館内が沈む。
  float street=dot(cameraPosition.xz-vec2(296.670027,-221.392389),vec2(-.7278481,.6857384));
  result*=1.-.52*day*smoothstep(18.9,24.,street);
  gl_FragColor=vec4(haze(result,P),1.);
 }`})
}
// 正面の硝子戸。外装側の桟と板を外し、左の組を開け、右の組は透ける板に替える。
function doors(root){
 const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),none=new T.Matrix4().makeScale(0,0,0)
 let removed=0
 for(const o of root.children){
  if(!o.isInstancedMesh)continue
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);m.decompose(p,q,s)
   const l=p.x-s.x/2,r=p.x+s.x/2
   if(l>-5.53&&r<-1.88&&p.y-s.y/2>-.05&&p.y+s.y/2<2.78&&p.z>-.2&&p.z<.02&&s.x<1){
    // 外枠の左右の縦材と上の横材は残す。
    const post=s.y>2&&s.x<.2,side=post&&(l<-5.5||r>-1.9),head=s.y<.2&&p.y>2.5,centre=post&&Math.abs(p.x+3.67)<.03
    if(!side&&!head&&!centre){o.setMatrixAt(i,none);removed++}
   }
  }
  o.instanceMatrix.needsUpdate=true
 }
 return removed
}
export function kansaiHall(meshes,light){
 const body=meshes.find(o=>o.userData.label==='3-1-0'),root=body?.children.find(o=>o.name==='外装008')
 if(!root||meshes.some(o=>o.name==='関西館 館内'))return
 if(!doors(root))return
 const image=new T.Texture();image.colorSpace=T.NoColorSpace;image.anisotropy=4
 const kit=builder();entrance(kit);circle(kit);touch(kit);booths(kit)
 const mesh=new T.Mesh(kit.geometry(),material(light,image));mesh.name='関西館 館内';mesh.userData.group=1
 const glass=builder()
 for(const x of [-1.72,-.055])glass.plane([[x,.17,19.21],[x,.17,19.98],[x,2.43,19.98],[x,2.43,19.21]],0xffffff,0)
 glass.plane([[.1,.17,19.05],[1.71,.17,19.05],[1.71,2.44,19.05],[.1,2.44,19.05]],0xffffff,0)
 const pane=new T.Mesh(glass.geometry(),material(light,image,true));pane.name='関西館 入口の硝子';pane.userData.group=1;pane.renderOrder=2
 // 各府県の奥。館の外からは見えないので、視点が館を離れたら描く範囲を空にする。材質は広場と共用。
 const deep=builder();hyogo(deep);tottori(deep);tokushima(deep);kyoto(deep)
 const rooms=new T.Mesh(deep.geometry(),mesh.material);rooms.name='関西館 府県の奥の室';rooms.userData.group=1
 rooms.onBeforeRender=(renderer,scene,camera)=>{const [u,v]=inner(camera.position.x,camera.position.z);rooms.geometry.setDrawRange(0,camera.position.y<8&&u*u+v*v<30*30?Infinity:0)}
 const swing=builder(),marks=exits(swing),leaves=new T.Mesh(swing.geometry(),mesh.material);leaves.name='関西館 到着口と出口の戸';leaves.userData.group=1
 leaves.onBeforeRender=()=>{const [a,b]=gate===1?[2,4]:gate===2?[0,2]:[1,3];leaves.geometry.setDrawRange(marks[a]*3,(marks[b]-marks[a])*3)}
 gate=0
 // 画布は初めて画面へ入ったときに描く。
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  if(camera)attend(camera.position)
  if(image.image)return
  const c=document.createElement('canvas');c.width=2048;c.height=1024
  print(pen(c.getContext('2d'),letters));image.image=c;image.needsUpdate=true
 }
 mesh.material.addEventListener('dispose',()=>{image.dispose();image.image=null})
 meshes.push(mesh,pane,rooms,leaves)
}
// 兵庫の到着口(1)と鳥取の出口(2)。室へ入った客が出るまで開き、広場へ戻るか戸を離れたら閉じる。
let gate=0
const theatre=[[2.85,8],[7.05,8.05],[7.6,8.65],[8.45,9.6],[8.95,10.9],[9.02,12.1],[8.8,13.4],[8.2,14.6],[7.1,15.65],[2.85,15.65]]
const dune=hexagon.map(([x,z])=>[14.715+(x-14.715)*.915,2.945+(z-2.945)*.915])
const arrival=[[3.02,8.2],[3.02,6.9],[3.92,6.9],[3.92,8.2]],leave=[[11.45,4.02],[10.95,3.35],[10.2,3.95],[10.35,4.42],[9.3,4.35],[8.6,3.9],[8.4,5],[9.8,5.25]]
function attend(p){
 const [u,v]=inner(p.x,p.z)
 if(p.y>4||p.y<-1)return
 if(inside(theatre,u,v))gate=1
 else if(inside(dune,u,v))gate=2
 else if(gate===1&&(u-3.47)**2+(v-7.6)**2>2.6||gate===2&&(u-10.8)**2+(v-3.95)**2>2.6)gate=0
}
// 歩ける範囲。通路、広場と、府県の展示。奥の室は平面図の入退場の矢印に沿ってつなぐ。
const inside=(poly,x,z)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
const pockets=[
 [[-4.7,4.3],[-2.45,5.6],[-3.3,6.4],[-4.7,5.75]],
 [[-5.75,.75],[-4.4,3.7],[-6.4,5.6],[-7.2,2.2],[-7.2,1.7],[-10,1.7],[-10,.8]],
 [[-5.7,-.5],[-5.1,-3],[-8.3,-5],[-9.3,-2.2],[-9.1,-.5]],
 [[-1.3,-5.7],[-4.2,-4.3],[-5,-5.6],[-3.4,-7.2],[-1.6,-7.6]],
 [[-.7,-5.6],[3.9,-4.7],[9.6,-11],[4.6,-19],[-2.6,-18.4]],
 [[4.7,-3.9],[5.8,-1.5],[8,-2.5],[9.2,-5],[7.3,-6.4]],
 [[5.75,-.4],[5.3,2.9],[8.4,4.2],[8.9,-.7]],
 [[4.95,3.5],[2.4,5.5],[2.4,7.15],[7.2,7.15],[7.6,5.2]]
]
const beyond=[
 // 京都の入口と奥。
 [[-4.5,5.7],[-3.45,6.2],[-3.72,6.75],[-3.3,7.45],[-4.95,6.85],[-4.62,6.3]],
 [[-4.95,6.8],[-3.35,7.4],[-2.98,8],[-2.98,15.9],[-3.7,16.12],[-10.95,13],[-10.6,11.5],[-5.75,7.05]],
 // 徳島の口。
 [[7.2,-6],[8.6,-2.75],[10.4,-3.6],[10.2,-7.6],[8.4,-7]],
 // 鳥取。広場から控えの北を通る入口。
 [[8.2,-.3],[8.6,2.4],[9,.7],[9.65,.12],[10.9,.42],[11.45,.62],[12.4,.7],[12.55,-.05],[11.75,-.28],[11.3,-.92],[10.2,-.78]],
 dune,
 // 兵庫の回廊、通路、奥の戸、劇場。
 [[6.2,4.55],[6.6,6.7],[7.5,7.15],[12.75,10.35],[13.1,10.8],[14.75,10.05],[14.95,9.6]],
 [[13.02,10.72],[9.62,16.68],[4.8,16.68],[4.8,17.95],[10.05,17.95],[14.9,9.95]],
 [[5.02,15.4],[5.98,15.4],[5.98,16.9],[5.02,16.9]],
 theatre
]
export function kansaiHallLevel(x,z){
 if(x<270||x>324||z<-246||z>-194)return
 const [u,v]=inner(x,z)
 if(v>5.3&&v<20.6&&u>-1.6&&u<1.6){
  if(v<17.42)return F
  if(v<18.68)return F-(F-.015)*(v-17.42)/1.26
  // 開いた左の組だけを外へ通す。右の組は閉じている。
  if(u>-1.48&&u<-.28)return Math.max(0,.015*(20.2-v)/1.52)
  return v<18.8?.015:undefined
 }
 const r=Math.hypot(u,v),k=r<7?1+.5/Math.max(r,1):1
 if(r<5.65)return F
 // 広場の縁と各県の前は、壁の端より内側でつながっている。
 for(const p of pockets)if(inside(p,u,v)||inside(p,u*k,v*k))return F
 for(const p of beyond)if(inside(p,u,v))return F
 if((u-pool[0])**2+(v-pool[1])**2<3.8*3.8)return F
 if(gate===1&&inside(arrival,u,v)||gate===2&&inside(leave,u,v))return F
}
// 奥の室の什器。中心、半径。座席は列ごとに寄らず、かたまりで避ける。
const stands=[[-7.55,4.75,1.2],[6.75,-2.5,.55],[6.1,-14.4,1.55],[2.5,-17,.42],[4.55,-17.35,.42],[6.7,-17.35,.42],[8.7,-16.75,.42],[9.55,-14.85,.42],[8.75,-12.95,.42],[7.35,-11.35,.42],[5.8,-9.95,.42],[8.05,-.28,.32],[4.78,8,.32],[6.75,6.7,.42],
 ...displays.map(([x,z])=>[x,z,.53]),[-7.5,11.4,.42],[-7.5,12.05,.42],[-7.64,10.87,.16],[-8.28,11.42,.16],[-8.16,12.18,.16],...[29,-2,-33].map(a=>[...around(3.02,a),.58]),]
// 線に沿って避ける物。両端と半幅。福井の受付、和歌山の鐘、徳島の格子と卓と帯、鳥取の開いた戸、京都の帯。
const rails=[[-9.7,1.05,-7.6,1.05,.36],[2.7,-9.5,2.7,-7.7,.7],[4.27,-4.74,5.69,-3.96,.13],[5.7,-1.5,6.7,-2.06,.13],[11.75,-5.75,11.3,-7.9,.34],[12.16,-5.79,11.73,-7.95,.17],[11.04,-.59,11.84,-.47,.13],[10.59,.57,11.25,1.02,.13],[-7.64,10.87,-8.28,11.42,.14],[-8.28,11.42,-8.16,12.18,.14]]
export function kansaiHallBlocked(x,z){
 if(x<270||x>324||z<-246||z>-194)return false
 const [u,v]=inner(x,z)
 if(u*u+v*v<2.62*2.62)return true
 // 開いた二枚の戸と、閉じた右の組。
 if(v>18.85&&v<20.25&&(Math.abs(u+1.72)<.2||Math.abs(u+.055)<.2))return true
 if(v>18.8&&v<19.3&&u>-.25&&u<2)return true
 // 坂の手すり、恐竜の台、受付、樽、映像の柱と植え込み、奥の室の什器。
 if(v>16.7&&v<18.8&&Math.abs(u)>1.5&&Math.abs(u)<2)return true
 if(u>2.95&&u<5.9&&v>9.5&&v<14.28)return true
 for(const [a,b,r]of stands)if((u-a)**2+(v-b)**2<r*r)return true
 for(const [a,b,c,d,r]of rails){const e=c-a,f=d-b,t=Math.max(0,Math.min(1,((u-a)*e+(v-b)*f)/(e*e+f*f)));if((u-a-e*t)**2+(v-b-f*t)**2<r*r)return true}
 return false
}
