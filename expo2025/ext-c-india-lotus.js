// インド館（C17、32群）の花びら。元は離れて見ると粗く崩れ、近くでは中の骨が見えない不透明な板だった。
// 形は元の近景の三角形をそのまま使い、近景でも離れた所でも同じ物を出す。
// 布は向こうが透ける網。協会の360度実写530・RU-out22（晴れ、曇り）と、動画484〜505秒（読売テレビ、2025-10-06、10時ごろ、晴れ）の両方で、
// 奥の幕の境目と中央の骨が布越しに見える。下ほど詰まって見え、上ほど透ける。陰の側も明るいので、布を抜ける日の光を足した（強さは見た目からの推定）。
// 色は下が桃色、上へ白い。360度実写494の画素と、nippon.comの2025年4月の写真の両方で同じ向き。
import {register,coat} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {clothPoints,clothFaces,framePoints,frameFaces} from './ext-c-india-lotus-data.js'
const X=-161.69934845,Z=-216.758606,C=.8825245,S=.47026643
// 夜の灯りを館（16番）の外壁と同じ式で受ける印。
const lit=g=>g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count).fill(16),1))
const bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer
export function lotusShape(points,faces){
 const q=new Int16Array(bytes(points)),F=new Uint16Array(bytes(faces)),p=new Float32Array(q.length)
 for(let i=0;i<q.length;i+=3){const u=q[i]/1000,v=q[i+2]/1000;p[i]=u*C+v*S;p[i+1]=q[i+1]/1000;p[i+2]=-u*S+v*C}
 return {p,F}
}
// 布の端の辺（一つの三角だけが使う辺）に沿って、幅9cmの帯を布の4cm内側に置く。
export function lotusRim(p,F){
 const id=new Map(),of=i=>{const k=[0,1,2].map(j=>Math.round(p[3*i+j]*250)).join();let v=id.get(k);if(v===undefined)id.set(k,v=id.size);return v},edges=new Map(),out=[]
 for(let i=0;i<F.length;i+=3){
  const [a,b,c]=[F[i],F[i+1],F[i+2]].map(v=>[p[3*v],p[3*v+1],p[3*v+2]]),e=b.map((x,j)=>x-a[j]),g=c.map((x,j)=>x-a[j])
  const n=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]],l=Math.hypot(...n)||1;n.forEach((x,j)=>n[j]=x/l)
  // 外を向く面だけ。u=-12.2とv=-24.9より外の、館の外側へ向く向き。
  const u=n[0]*C-n[2]*S,v=n[0]*S+n[2]*C,at=[a[0]*C-a[2]*S,a[0]*S+a[2]*C];if(!(at[1]<-24?v<-.05:u<-.05))continue
  for(const [s,t]of [[0,1],[1,2],[2,0]]){const A=F[i+s],B=F[i+t],x=of(A),y=of(B),k=x<y?x+'_'+y:y+'_'+x;if(edges.has(k))edges.set(k,null);else edges.set(k,[[a,b,c][s],[a,b,c][t],n])}
 }
 for(const v of edges.values()){
  if(!v)continue
  const [a,b,n]=v,d=b.map((x,j)=>x-a[j]),l=Math.hypot(...d);if(l<.03||Math.max(a[1],b[1])<.08)continue
  const w=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]].map(x=>x/l*.045),q=(e,s)=>e.map((x,j)=>x-n[j]*.04+w[j]*s)
  const A=q(a,1),B=q(b,1),D=q(b,-1),E=q(a,-1);out.push(...A,...B,...D,...A,...D,...E)
 }
 return out
}
// 布の縫い目。正面の口のある花びら3枚は、口の頂点から外の縁へ上がるV字と、口の縁から外の縁へ上がる短い線。後ろの花びらは中央に縦の1本。
// 360度実写494（正面と左斜め）で位置を読み、動画498〜505秒でも斜めの線と、その上の明るいひし形が写る。高さの誤差は約0.3m。
// [左右u, 高さ] の折れ線。front は手前の布、false は奥の布に置く。
export const seamHeights={apex:3.9,wing:5.5,low:2,brow:3.3}
export function lotusSeams(p,F){
 const tri=[],out=[],lost=[]
 for(let i=0;i<F.length;i+=3){
  const t=[0,1,2].map(k=>{const j=3*F[i+k];return [p[j]*C-p[j+2]*S,p[j+1],p[j]*S+p[j+2]*C]}),[a,b,c]=t
  const area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(area)<1e-4||Math.max(a[2],b[2],c[2])>-23)continue
  const nv=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(nv>0)continue
  tri.push([a,b,c,area])
 }
 const hits=(u,y)=>{const r=[];for(const [a,b,c,k]of tri){const s=((u-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/k,t=((b[0]-a[0])*(y-a[1])-(u-a[0])*(b[1]-a[1]))/k;if(s>=-1e-6&&t>=-1e-6&&s+t<=1+1e-6)r.push(a[2]+s*(b[2]-a[2])+t*(c[2]-a[2]))}return r.sort((x,y)=>x-y)}
 // 花びらの縁の位置。口の中心uから外へ探す。
 const edge=(u0,y,dir,want)=>{let last=null;for(let d=.02;d<3.6;d+=.02){const h=hits(u0+dir*d,y);const on=h.length>0&&(last===null||Math.abs(h[0]-last)<.12);if(want==='in'){if(h.length)return u0+dir*d}else{if(on)last=h[0];else if(last!==null)return u0+dir*(d-.02)}}return null}
 const line=(A,B,front)=>{
  const n=Math.max(4,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.12)),L=[]
  for(let i=0;i<=n;i++){const u=A[0]+(B[0]-A[0])*i/n,y=A[1]+(B[1]-A[1])*i/n,h=hits(u,y);if(h.length)L.push([u,y,(front?h[0]:h.at(-1))-.008])}
  if(L.length<n*.8)lost.push([A,B,L.length,n])
  for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(Math.abs(a[2]-b[2])>.25)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*.011,y=(b[0]-a[0])/l*.011,q=(e,s)=>[(e[0]+x*s)*C+e[2]*S,e[1]+y*s,-(e[0]+x*s)*S+e[2]*C]
   const [A1,B1,B2,A2]=[q(a,1),q(b,1),q(b,-1),q(a,-1)];out.push(...A1,...B1,...B2,...A1,...B2,...A2)}
 }
 const H=seamHeights
 for(const u of mouths)for(const dir of [-1,1]){
  const w=edge(u+dir*.12,H.wing,dir,'out'),i=edge(u,H.low,dir,'in'),o=i===null?null:edge(i,H.brow,dir,'out')
  if(w===null||o===null){lost.push([u,dir,w,i,o]);continue}
  line([u+dir*.1,H.apex+.09],[w-dir*.03,H.wing],true);line([i+dir*.03,H.low],[o-dir*.03,H.brow],true)
 }
 for(const [a,b]of backs)line(a,b,false)
 return {out,lost}
}
// 口のある花びら3枚の中心。後ろの花びらの中央の線の両端。
export const mouths=[-5.98,.02,5.93],backs=[[[-3.34,9.4],[-3.47,4.1]],[[2.99,9.2],[3.5,4.1]],[[-8.27,9.05],[-7.6,4.1]],[[7.74,9.0],[7.59,4.1]]]
register('lotusCloth',`
    vec2 petalSide=normalize(n.xz+vec2(.00001,0.)),petalAt=vec2(dot(P.xz-vec2(-162.,-218.),vec2(-petalSide.y,petalSide.x)),P.y),petalPixel=max(fwidth(petalAt),vec2(.0003));
    base=mix(mix(vec3(.905,.690,.775),vec3(.915,.840,.890),smoothstep(.6,4.6,P.y)),vec3(.950,.940,.965),smoothstep(4.2,7.6,P.y));
    vec2 petalMesh=abs(fract(petalAt/.006)-.5);
    base*=(1.-(1.-smoothstep(.0012,.0035,max(petalPixel.x,petalPixel.y)))*.16*smoothstep(.30,.44,max(petalMesh.x,petalMesh.y)))*(.985+.03*texture2D(grain,petalAt*vec2(.11,.07)).r);`)
export function indiaLotus(scene,light){
 const group=new T.Group();group.name='インド館の花びら';group.position.set(X,0,Z)
 for(const [name,points,faces,see]of [['花びらの骨',framePoints,frameFaces,false],['花びらの布',clothPoints,clothFaces,true]]){
  const {p,F}=lotusShape(points,faces),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(new T.BufferAttribute(F,1));lit(g);g.computeVertexNormals()
  const m=light.material(0,null,[.93,.945,.955],false,true,32)
  if(see){
   coat(m,'lotusCloth')
   m.transparent=true
  }
  const mesh=new T.Mesh(g,m);mesh.name=name;mesh.userData.group=32
  // 先に奥行きだけを描き、一番手前の布だけを透かす。重なった布の三角が濃く見えるのを防ぐ。
  if(see){
   const near=new T.Mesh(g,light.material(0,null,[1,1,1],false,true,32));near.name='花びらの奥行き';near.userData.group=32
   Object.assign(near.material,{colorWrite:false,transparent:true,depthWrite:true});near.renderOrder=1;group.add(near)
   Object.assign(m,{depthWrite:false,depthFunc:T.LessEqualDepth});mesh.renderOrder=2
  }
  group.add(mesh)
 }
 // 縁の鋼管と中央の骨、後ろの建物の幕。近景では元の太い管と布の陰に隠れ、離れて見る軽い形のときに見える。
 const {p,F}=lotusShape(clothPoints,clothFaces),rim=lotusRim(p,F),kitP=[...rim]
 const at=(u,y,v)=>[u*C+v*S,y,-u*S+v*C],wall=(a,b)=>{const [A,B]=[a,b],q=[at(A[0],3.66,A[1]),at(B[0],3.66,B[1]),at(B[0],8.5,B[1]),at(A[0],8.5,A[1])];kitP.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3])}
 const m=light.material(0,null,[.93,.945,.955],false,true,32);m.side=T.DoubleSide
 const add=(list,name,tint)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(list.length/3*2),2));g.computeVertexNormals();lit(g);const k=new T.Mesh(g,tint?light.material(0,null,tint,false,true,32):m);if(tint)k.material.side=T.DoubleSide;k.name=name;k.userData.group=32;group.add(k)}
 add(lotusSeams(p,F).out,'花びらの縫い目',[.955,.945,.965])
 add(rim,'花びらの縁');kitP.length=0;wall([11.2,-24.79],[-12.17,-24.79]);wall([-12.17,-24.79],[-12.17,21.5]);add(kitP,'後ろの幕',[.753,.761,.776])
 scene.add(group)
 return group
}
