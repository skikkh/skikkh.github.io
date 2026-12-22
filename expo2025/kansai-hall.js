// 008 関西パビリオンの館内。入口の通路、中央の大関西広場、八つの府県の入口まわり。
// 平面と高さは関西広域連合の報告書にある設計図（2025年3月21日、1/200）を屋根の頂点と正面の扉へ合わせて読み取り、
// 色と形は同じ報告書の竣工写真、Panasonicの納入事例、会期中の来場者写真と照合した。
// 通路の挿絵、府県の写真、像と作品は複製せず、色の分布と大きさだけを置く。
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
 const flat=(poly,y,rgb,kind,v,up=true)=>{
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
  const [px,pz]=arc(1.78,a+20);tube(px,pz,y,.022,.2,0xf2efe8,0,1,20)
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
 // 京都。割れ石の壁と石の卓、壁際の木箱。入口は暗い二本の柱。
 flat([...arc(-47.4,-19.5),[-2.2,18.6],[-10.85,18.6],[-14,13.2]],F,0x4b4a49,9,.35)
 flat([[-4.9,4.6],[-2.2,6.2],[-2.2,18.6],[-10.85,18.6],[-14,13.2]],F+3.55,0x3d3b3c,0,.2,false)
 wall(-13.9,13,-4.55,4.35,F,F+3.55,0x4c4743,12,.4,.06);wall(-11.6,13.35,-3.9,16.6,F,F+3.55,0x57514b,12,.5,.14);wall(-3.9,16.6,-2.2,17.6,F,F+3.55,0x4c4743,12,.4,.1)
 wall(-5.5,5.85,-4.75,6.15,F,F+3.2,0x333237,0,.3,.42);wall(-3.35,6.85,-2.6,7.1,F,F+3.2,0x333237,0,.3,.42);wall(-5.5,5.85,-2.6,7.1,F+2.75,F+3.2,0x333237,0,.3,.4)
 plane([[-9.9,F+.95,14],[-5.4,F+.95,15.87],[-5.4,F+2.75,15.87],[-9.9,F+2.75,14]],0xc3b288,19,.7)
 for(const [x,z,w,d,a]of [[-6.7,8.6,.75,1.7,.6],[-3.8,11,.7,1.9,.1],[-3.9,14.2,.7,2,-.1],[-8.9,11.4,.8,2,.55]])box(x,F+.43,z,w,.86,d,0x6b6a68,12,.8,a)
 for(let i=0;i<4;i++){const z=8.4+2.55*i;box(-2.42,F+1.75,z,.34,3.5,.3,0x4c4743,12,.5);for(const h of [1.02,1.5,1.98])box(-2.5,F+h,z+1.1,.3,.42,.62,0xa9552a,10,.8)}
 // 福井。土色の壁に切文字、木の受付、恐竜の骨組みを思わせる台。
 flat([...arc(-88.6,-47.4),[-13.9,13],[-20.4,1.6]],F,0x55524c,8,.45)
 wall(-15.6,.52,-6.12,.42,F,F+4,0xcbb48d,13,.9,.1);wall(-8.05,7.35,-4.6,4.4,F,F+4,0x9c8a6e,13,.6,.08)
 wall(-8.1,7.2,-12.1,3.2,F,F+4,0x9c7f59,13,.6,.12);wall(-12.1,3.2,-16.2,6.9,F,F+4,0x9c7f59,13,.5,.12);wall(-16.1,2.6,-12.1,3.2,F,F+3.6,0x9c7f59,13,.5,.1)
 plane([[-10.2,F+1.62,.53],[-7,F+1.62,.505],[-7,F+2.62,.505],[-10.2,F+2.62,.53]],0xffffff,1,1,sheet(1024,256,512,160))
 box(-8.65,F+.52,1.05,2.7,1.04,.62,0x7b4c2c,10,.9);box(-8.65,F+1.06,1.05,2.84,.05,.74,0x936039,10,1)
 box(-11.35,F+2.35,.62,1.22,.7,.06,0x274b46,19,1);tube(-7.55,4.75,F,.46,.95,0xa5794f,13,1,9,.8)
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
 flat([[-4.4,-18.7],[13.4,-18.7],[13.4,-23.6],[-4.4,-23.6]],F+4,0xc7c5bf,0,.5,false)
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
 for(let i=2;i<24;i++){
  if(i>16&&i<20)continue
  const a=(i*15+10)*rad,b=(i*15+25)*rad,x=12,z=-6.2,r=4.35,p=t=>[x+r*Math.sin(t),z+r*Math.cos(t)]
  wall(...p(a),...p(b),F,F+3.3,i<10?0xb9c8d2:0x1b3a72,i<10?21:0,.7,.06)
 }
 for(let i=0;i<12;i++)for(let j=0;j<5;j++){
  const a=i*30*rad,b=a+30*rad,r=.6+j*.8,s=r+.8,h=k=>F+3.15+.32*Math.cos(k*2.4+j*1.3)+.08*j
  const v=(t,q,k)=>[12+q*Math.sin(t),h(k),-6.2+q*Math.cos(t)]
  plane([v(a,r,i+j),v(b,r,i+j+1),v(b,s,i+j+2),v(a,s,i+j+1)],(i+j)%3?0x2f6db0:0x5b9fd4,14,.8)
 }
 // 鳥取。円へ向く白い掲示の壁と受付、足元の芝の帯。奥は鏡張りの砂の部屋の外側。
 flat([...arc(57.9,96.6),[20.2,-2],[21.3,0],[16,9.6]],F,0xc9b48c,13,.9)
 const face=(u,h)=>[6.16+4.1*u,F+h,-.545-.485*u]
 plane([face(0,0),face(1,0),face(1,3.95),face(0,3.95)],0xf1efe9,0,1)
 plane([face(.02,.3),face(.98,.3),face(.98,3.22),face(.02,3.22)].map(([x,y,z])=>[x+.002,y,z+.012]),0xffffff,1,1,sheet(1536,0,512,416))
 box(8.2,F+.03,-.6,4.1,.06,.3,0x7ea94b,13,1,.118);box(8.05,F+.6,-.28,.5,1.2,.1,0x1c1c1e,0,.9,.118,-.2)
 for(const [a,b,c,d]of [[10.3,3.4,12.9,6.95],[12.9,6.95,17.2,6.4],[10.4,-.3,16.4,-1.1],[16.4,-1.1,19,2.4],[19,2.4,17.2,6.4],[10.3,3.4,11.2,1.3],[11.2,1.3,11.9,-.55]])wall(a,b,c,d,F,F+3.3,0x3b4243,0,.6,.1)
 flat([[10.3,3.4],[11.9,-.55],[16.4,-1.1],[19,2.4],[17.2,6.4],[12.9,6.95]],F+3.32,0x4a4f50,0,.7)
 // 兵庫。白い廊下と両開き戸、天井から下がる折り紙の鳥。
 flat([...arc(19.5,57.9),[15.9,9.6],[10.85,18.6],[2.2,18.6]],F,0x53524f,9,.8)
 flat([[2.2,5.95],[5.2,3.5],[15.9,9.6],[12.6,11],[7.4,7.45],[2.2,7.45]],F+3.35,0xe6e5e1,0,.8,false)
 wall(2.2,7.5,7.35,7.5,F,F+3.35,0xeeece8,0,1,.1);wall(7.35,7.5,12.7,11,F,F+3.35,0xeeece8,0,.9,.1);wall(5.25,3.55,15.8,9.75,F,F+3.35,0xeeece8,0,.9,.06)
 for(const x of [3.02,3.86]){box(x,F+1.08,7.43,.82,2.14,.05,0xe0ded9,0,1);box(x+(x<3.5?.3:-.3),F+1.05,7.38,.03,.5,.05,0x9b9b99,17,1)}
 box(5.05,F+2.52,7.4,1.45,.84,.07,0x1d3f6c,19,1);box(6.75,F+.86,6.7,.7,1.72,.07,0x203a5a,19,1,-.35)
 plane([[6.6,F+1.2,7.44],[4.6,F+1.2,7.44],[4.6,F+1.7,7.44],[6.6,F+1.7,7.44]],0xffffff,1,1,sheet(1024,416,512,128))
 for(let i=0;i<330;i++){
  const t=((i*61)%97)/97,s=((i*29)%53)/53
  const [x,z]=i<150?[2.5+t*4.4,7.3-s*Math.min(2.9,1.1+t*2.6)]:[6.6+t*7.4+s*-.9,6.5+t*3.6-1.5*s*0+s*.9]
  const h=F+2.62+.62*(((i*17)%31)/31),a=i*1.7,l=.13,c=Math.cos(a)*l,q=Math.sin(a)*l,rgb=[0xdfe3e4,0x9db9c6,0x5f8ea3,0xc3b59c,0x3f6f86][i%5]
  plane([[x-c,h,z-q],[x+q*.5,h+.07,z-c*.5],[x+c,h-.02,z+q],[x+q*.15,h-.05,z-c*.15]],rgb,0,1)
 }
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
  for(let j=0;j<22;j++)if(j!==10)ctx.fillRect(x+12,730+j*7,j===9||j===21?48:88,1.7)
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
 ctx.fillStyle='#eeece8';ctx.fillRect(1024,416,512,128);ctx.fillStyle='#2a83b8';ctx.font=`700 50px ${sans}`;ctx.fillText('HYOGO',1190,475,190);ctx.fillText('Mirai BUS',1210,525,250)
 // 鳥取の掲示壁。
 ctx.fillStyle='#f4f2ec';ctx.fillRect(1536,0,512,416)
 for(let i=0;i<9;i++){ctx.fillStyle=['#6b7f58','#a44b38','#5f7f98','#c99b55','#b7b0a0'][(i*3)%5];ctx.fillRect(1800+(i%3)*84,4+(i/3|0)*62,80,58)}
 ctx.textAlign='left';ctx.lineJoin='round'
 const label=(s,x,y,size,color,max)=>{ctx.font=`900 ${size}px ${sans}`;ctx.lineWidth=9;ctx.strokeStyle='#fff';ctx.strokeText(s,x,y,max);ctx.fillStyle=color;ctx.fillText(s,x,y,max)}
 label('まるごと',1550,52,34,'#1c5fa8',118);label('テーマパーク！',1668,52,34,'#d3202c',190)
 label('とっとリアル・',1550,112,50,'#1c5fa8',260);label('パビリオン',1812,112,50,'#d3202c',205);label('鳥取県へ出かけよう！',1552,160,34,'#1c5fa8',270)
 ctx.fillStyle='#1f2b38';ctx.font=`700 15px ${sans}`;ctx.fillText('A Totally Real Theme Park:Tottori Prefecture',1552,186,300);ctx.fillText("Let's travel to Tottori!",1552,206)
 ctx.fillStyle='#1c5fa8';ctx.beginPath();ctx.arc(1622,300,58,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f4f2ec';ctx.beginPath();ctx.arc(1622,300,46,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d3202c';ctx.beginPath();ctx.ellipse(1622,304,30,17,0,0,Math.PI*2);ctx.fill()
 ctx.fillStyle='#7f8b96';for(let j=0;j<13;j++)ctx.fillRect(1702,250+j*8,j%4===3?60:112,2.4)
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
function material(light,image,clear=false){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:clear,depthWrite:!clear,
  uniforms:{...light.uniforms,ink:{value:image}},vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D ink;
 `+passage+film+`
 float mottled(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cell(i),cell(i+vec2(1,0)),f.x),mix(cell(i+vec2(0,1)),cell(i+vec2(1,1)),f.x),f.y);}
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
  float open=k==1.?1.:U.y,r=length(q.xz);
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
 const kit=builder();entrance(kit);circle(kit);booths(kit)
 const mesh=new T.Mesh(kit.geometry(),material(light,image));mesh.name='関西館 館内';mesh.userData.group=1
 const glass=builder()
 for(const x of [-1.72,-.055])glass.plane([[x,.17,19.21],[x,.17,19.98],[x,2.43,19.98],[x,2.43,19.21]],0xffffff,0)
 glass.plane([[.1,.17,19.05],[1.71,.17,19.05],[1.71,2.44,19.05],[.1,2.44,19.05]],0xffffff,0)
 const pane=new T.Mesh(glass.geometry(),material(light,image,true));pane.name='関西館 入口の硝子';pane.userData.group=1;pane.renderOrder=2
 // 画布は初めて画面へ入ったときに描く。
 mesh.onBeforeRender=()=>{
  if(image.image)return
  const c=document.createElement('canvas');c.width=2048;c.height=1024
  print(c.getContext('2d'));image.image=c;image.needsUpdate=true
 }
 mesh.material.addEventListener('dispose',()=>{image.dispose();image.image=null})
 meshes.push(mesh,pane)
}
// 歩ける範囲。通路、広場と、府県の入口のうち立体にした手前だけを通す。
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
}
export function kansaiHallBlocked(x,z){
 if(x<270||x>324||z<-246||z>-194)return false
 const [u,v]=inner(x,z)
 if(u*u+v*v<2.62*2.62)return true
 // 開いた二枚の戸と、閉じた右の組。
 if(v>18.85&&v<20.25&&(Math.abs(u+1.72)<.2||Math.abs(u+.055)<.2))return true
 if(v>18.8&&v<19.3&&u>-.25&&u<2)return true
 // 坂の手すり、恐竜の台、受付、樽、映像の柱と植え込み。
 if(v>16.7&&v<18.8&&Math.abs(u)>1.5&&Math.abs(u)<2)return true
 for(const [a,b,r]of [[-7.55,4.75,1.2],[6.75,-2.5,.55],[6.1,-14.4,1.55],[2.5,-17,.42],[4.55,-17.35,.42],[6.7,-17.35,.42],[8.7,-16.75,.42],[9.55,-14.85,.42],[8.75,-12.95,.42],[7.35,-11.35,.42],[5.8,-9.95,.42]])if((u-a)**2+(v-b)**2<r*r)return true
 return false
}
