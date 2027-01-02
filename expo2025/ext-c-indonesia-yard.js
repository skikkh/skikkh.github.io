// インドネシア館〔Indonesia〕の前庭。白い曲面の壁、階段、壁の灯りの線、大型画面。
// 位置は、立ち位置の分かっている協会の360度実写2地点（530と532）から三角測量した。舞台、旗竿、芝は indonesia-visit.js が作る。
import {part} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
// 館の向きに沿った座標（u=右、d=前）から会場座標へ。
export const at=(u,d)=>[-124.228-.88621*u-.46329*d,-194.357+.46329*u-.88621*d]
// 舞台を囲む壁の、外側の足元の線。元の形の頂点をそのまま使う。階段の左と右。
export const rimL=[[-11.32,58.71],[-11.42,59.54],[-11.46,60.77],[-11.44,61.36],[-11.37,61.96],[-11.26,62.58],[-11.10,63.22],[-10.90,63.85],[-10.64,64.49],[-10.33,65.13],[-9.76,65.94],[-9.22,66.78],[-8.52,67.49],[-7.72,68.02],[-6.88,68.36],[-6.26,68.50]]
export const rimR=[[-4.93,68.53],[-4.48,68.47],[-3.67,68.22],[-2.86,67.79],[-2.11,67.19],[-1.49,66.42],[-1.03,65.53],[-.77,64.57],[-.71,63.61],[-.83,62.71]]
const WOOD=0xb88f80,DARK=0x26272b,WHITE=0xe3e0d9
export function indonesiaYard(scene,light,ground){
 const kit=workbench(scene,light,'インドネシア館の前庭',...at(-5.6,65),16,ground)
 const mid=[-5.5,63.5]
 for(const line of [rimL,rimR])for(let i=1;i<line.length;i++){
  // 壁の面から1cm浮かせた、幅2.6cmの灯りの線。高さは実写2地点で0.55m前後。
  const out=line.slice(i-1,i+1).map(([u,d])=>{const x=u-mid[0],y=d-mid[1],l=Math.hypot(x,y);return at(u+x/l*.012,d+y/l*.012)})
  kit.strip(out[0],out[1],.537,.573,.018,0xffe2ae,'灯り')
 }
 // 階段。元の蹴込みには影の写真が貼られていた。舞台の床と同じ板で、4段とも一体に張る。段の端に小さな灯具が付く。
 for(const [y,b,f] of [[.776,68.50,68.736],[.576,68.736,69.036],[.376,69.036,69.336],[.176,69.336,69.636]]){
  const [x,z]=at(-5.597,(b+f)/2),a=at(-6.216,0),c=at(-4.978,0),turn=Math.atan2(c[1]-a[1],c[0]-a[0])
  kit.box(x,(y-.03)/2,z,1.238,y+.03,f-b,turn,WOOD)
  const [p,q]=at(-5.597,f+.001);kit.box(p,y-.008,q,1.238,.012,.006,turn,0xe2cdb2)
  for(const u of [-6.225,-4.969]){const [s,t]=at(u,f-.02);kit.box(s,y-.045,t,.03,.055,.05,turn,DARK)}
 }
 // 階段の両脇で、低くなった壁の上に見える舞台の側面。階段と同じ板。
 for(const line of [rimL.slice(-6),rimR.slice(0,5)])for(let i=1;i<line.length;i++){
  const q=line.slice(i-1,i+1).map(([u,d])=>{const x=u-mid[0],y=d-mid[1],l=Math.hypot(x,y);return at(u-x/l*.205,d-y/l*.205)})
  kit.strip(q[0],q[1],.44,.772,.02,WOOD)
 }
 // 壁の足元の換気口。
 {const a=at(-8.36,67.63),b=at(-7.83,67.98),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
  const s=n[0]*(a[0]-at(...mid)[0])+n[1]*(a[1]-at(...mid)[1])>0?1:-1,o=(p,e)=>[p[0]+n[0]*s*e,p[1]+n[1]*s*e]
  kit.strip(o(a,.01),o(b,.01),.30,.53,.03,0xa9a9a6)
  for(let y=.325;y<.52;y+=.026)kit.strip(o(a,.03),o(b,.03),y,y+.010,.014,0x8b8b88)}
 // 舞台の上の大型画面。白い枠、黒い面、足元の台と配線。530の実写で幅1.28m、上端3.2m。
 {const [x,z]=at(-7.8,61.3),ex=-157.43-x,ez=-276.12-z,l=Math.hypot(ex,ez),F=[ex/l,ez/l],R=[F[1],-F[0]],turn=Math.atan2(R[1],R[0]),p=(r,f)=>[x+R[0]*r+F[0]*f,z+R[1]*r+F[1]*f]
  const b=(r,f,y,w,h,d,c)=>{const [X,Z]=p(r,f);kit.box(X,y+h/2,Z,w,h,d,turn,c)}
  b(0,0,.86,1.28,2.34,.07,WHITE);b(0,.037,1.22,1.11,1.91,.006,0x1d1f24)
  for(let i=1;i<6;i++)b(0,.041,1.22+1.91*i/6,1.11,.003,.001,0x101114)
  for(const r of [-.46,.46]){b(r,0,.785,.07,.075,.62,DARK);for(const f of [-.27,.27])b(r,f,.785,.05,.05,.05,0x111214)}
  b(0,-.12,.80,.92,.05,.06,DARK);b(-.62,.12,.785,.42,.16,.34,DARK)}
 const done=kit.end()
 done.group.traverse(m=>{if(m.name!=='灯り')return
  part(m.material,'灯り')
  m.castShadow=false})
 return done
}
// 前庭の白い壁と笠木。元の写真では、壁の一部に黒い影や地面が写り込んでいた。元の形はそのままで、面の貼り先だけを1点へ集め、式の側で白い塗り壁にする。
export const spot=[.0004,.9996]
export function yardWall(mesh){
 const g=mesh.geometry,p=g?.attributes?.position,uv=g?.attributes?.uv,ix=g?.index
 if(!p?.array||!uv?.array||!ix?.array||mesh.userData.yardWall)return 0
 mesh.userData.yardWall=true
 const I=ix.array,key=i=>Math.round(p.getX(i)*50)+','+Math.round(p.getY(i)*50)+','+Math.round(p.getZ(i)*50),wall=new Set(),cap=[],hit=[]
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  const V=[0,1,2].map(j=>{const k=I[i+j],x=p.getX(k)+124.228,z=p.getZ(k)+194.357;return [-.88621*x+.46329*z,p.getY(k),-.46329*x-.88621*z]})
  if(V.some(([u,y,d])=>u< -11.6||u>8.95||d<48||d>68.62||y>3.45||y< -.1))continue
  const [a,b,c]=V,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n);if(l<1e-7)continue
  const u=(a[0]+b[0]+c[0])/3,d=(a[2]+b[2]+c[2])/3
  // 館の円い部屋の壁、奥のくぼみの壁、階段は別の面。
  if(Math.hypot(u-1.28,d-53.85)<4.0||(u> -4.95&&u< -2.1&&d<55.9)||(d>68.29&&u> -6.24&&u< -4.94))continue
  if(Math.abs(n[1]/l)<.4){for(let j=0;j<3;j++)wall.add(key(I[i+j]));hit.push(i)}
  else{const long=Math.max(Math.hypot(...e),Math.hypot(...f),Math.hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2]));if(l/long<.27&&!(d>58.5&&Math.max(a[1],b[1],c[1])<.80&&Math.min(a[1],b[1],c[1])>.74))cap.push(i)}
 }
 for(const i of cap)if([0,1,2].every(j=>wall.has(key(I[i+j]))))hit.push(i)
 // 隣の面と頂点を共有していると、隣の貼り先まで動いてしまう。共有する頂点だけを複製して分ける。
 const own=new Set(hit.flatMap(i=>[I[i],I[i+1],I[i+2]])),mine=new Set(hit),shared=new Set()
 for(let i=0;i<I.length;i+=3)if(!mine.has(i)&&I[i]!==I[i+1])for(let j=0;j<3;j++)if(own.has(I[i+j]))shared.add(I[i+j])
 if(shared.size&&g.setAttribute){
  const from=[...shared],to=new Map(from.map((v,j)=>[v,p.count+j]))
  for(const [name,a] of Object.entries(g.attributes)){
   const s=a.itemSize,A=new a.array.constructor(a.array.length+from.length*s);A.set(a.array)
   from.forEach((v,j)=>{for(let q=0;q<s;q++)A[a.array.length+j*s+q]=a.array[v*s+q]})
   const b=new T.BufferAttribute(A,s,a.normalized);b.gpuType=a.gpuType;g.setAttribute(name,b)
  }
  const J=p.count+from.length>65535&&I instanceof Uint16Array?new Uint32Array(I):I
  for(const i of hit)for(let j=0;j<3;j++)if(to.has(J[i+j]))J[i+j]=to.get(J[i+j])
  if(J!==I)g.setIndex(new T.BufferAttribute(J,1));else ix.needsUpdate=true
 }
 const U=g.attributes.uv,K=g.index.array
 for(const i of hit)for(let j=0;j<3;j++)U.setXY(K[i+j],...spot)
 U.needsUpdate=true
 mesh.userData.yardCount=[hit.length,shared.size]
 return hit.length
}
