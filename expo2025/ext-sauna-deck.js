// サウナの受付棟（27-0）の屋上と、海側へ下りる外階段。
// 元の3Dは屋上の塀と手すりを灰色の箱（天端4.24m）、階段を斜めの塊で表していた。箱と塊を外し、実物の部品に替える。
// 資料: 設計者KOMPASの竣工写真2枚（昼と夕方）、協会の360度実写 287-3・288-4、大阪市の2025年の空中写真。
// 座標は棟の中心から、u は棟の長手（北東が正）、v は内陸が正。
import * as T from './lib/three.module.min.js'

const X=-832.857,Z=-416.516,c=.5561434203292143,s=-.8310863348801512
const uv=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
const ROOF=3
// 箱より上を切り、斜めの塊を抜く。壁は幕ではないので、海側の壁と同じ白にそろえる。
function clip(t){
 const out=[]
 for(let i=0;i<3;i++){
  const a=t[i],b=t[(i+1)%3],p=a[1]<=ROOF,q=b[1]<=ROOF
  if(p)out.push(a)
  if(p!==q){const k=(ROOF-a[1])/(b[1]-a[1]);out.push(a.map((v,j)=>v+(b[j]-v)*k))}
 }
 return out
}
export function saunaRoofCut(meshes,light,scene){
 const name='太陽のつぼみ 受付棟の壁'
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],V=[]
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||!p?.array||m.isInstancedMesh||m.userData.group!==27||!(m.name==='太陽のつぼみ 横の幕'||m.userData.label!==undefined))continue
  let hit=false
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])]),q=t.map(([x,,z])=>uv(x,z))
   // 北側の屋根、屋上の小さな箱、海側の庇は、ぼやけた空中写真を貼った面だった。実物は白い平らな屋根なので、壁と同じ白にする。
   if(m.userData.label!==undefined&&q.every(([u,v])=>u>-6.9&&u<7.9&&v>-6&&v<3.5)&&t.every(v=>v[1]>1.2&&v[1]<4.4)&&(q.some(([u,v])=>u>-1.45)||q.some(([,v])=>v<-2.75))){
    hit=true;const id=g.attributes.venue?.getX(I[i])||0;I[i+1]=I[i+2]=I[i]
    for(const v of t){P.push(...v);C.push(.86,.865,.87);V.push(id)}
    continue
   }
   if(!q.every(([u,v])=>u>-7.75&&u<7.72&&v>-2.72&&v<3.3)||t.some(v=>v[1]>4.4))continue
   const top=Math.max(...t.map(v=>v[1])),slope=q.some(([u])=>u<-6.7)
   const wall=m.name==='太陽のつぼみ 横の幕'&&q.some(([u])=>u<7.5)
   const inBox=q.every(([u])=>u<-1.5)
   if(!slope&&!wall&&!(inBox&&top>ROOF+.03))continue
   // 屋上の小さな箱（u=3.3〜4.95）はそのまま残す。
   if(!slope&&!inBox&&t.every(v=>v[1]>2.98))continue
   hit=true
   const id=g.attributes.venue?.getX(I[i])||0
   I[i+1]=I[i+2]=I[i]
   if(slope&&!q.some(([u])=>u>-1.7))continue
   // 近くでは海側の扉だけがこの面で見える。扉の色は変えない。
   const door=!scene&&q.every(([,v])=>v<-2.5),shade=door?[.43,.43,.435]:[.86,.865,.87]
   const poly=clip(t)
   for(let k=1;k+1<poly.length;k++)for(const v of [poly[0],poly[k],poly[k+1]]){P.push(...v);C.push(...shade);V.push(id)}
  }
  if(hit)g.index.needsUpdate=true
 }
 if(!P.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,27));m.name=name;m.userData.group=27
 meshes.push(m);if(scene)scene.add(m)
}
const WHITE=0xe9e9e6,FLOOR=0xdededb,WOOD=0x8c5740,POST=0x7a4a37,PLANK=0xa58d80,DARK=0x3b3d40
export function saunaDeck(kit,at,pos){
 const strip=(a,b,lo,hi,w,color)=>kit.strip(at(...a),at(...b),lo,hi,w,color)
 const slab=(u0,v0,u1,v1,lo,hi,color)=>kit.slab([at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)],lo,hi,color)
 // 床。木の床は空中写真の茶色い範囲、まわりの白い縁と、階段側の白い踊り場。板の向きは写真で読めず、推定。
 slab(-6.44,-2.62,-1.62,3.21,ROOF-.02,ROOF+.03,FLOOR)
 for(let u=-6.3;u<-2.6;u+=.149)strip([u+.07,-1.85],[u+.07,3.12],ROOF+.03,ROOF+.06,.138,PLANK)
 slab(-7.7,-2.62,-6.44,3.3,ROOF-.16,ROOF+.03,FLOOR)
 slab(-8.75,-.02,-7.7,3.3,ROOF-.16,ROOF+.03,FLOOR)
 strip([-6.4,-2.62],[-6.4,3.21],0,ROOF-.02,.07,WHITE)
 // 横板の塀。北の面と内陸の面。板の間は透ける。
 const fence=(a,b)=>{
  const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.9)
  for(let i=0;i<10;i++)strip(a,b,ROOF+.05+i*.121,ROOF+.05+i*.121+.099,.024,WOOD)
  const d=[(b[0]-a[0])/n,(b[1]-a[1])/n],l=Math.hypot(...d),k=[-d[1]/l*.045,d[0]/l*.045]
  for(let i=0;i<=n;i++){const p=[a[0]+d[0]*i+k[0],a[1]+d[1]*i+k[1]];strip([p[0]-d[0]/l*.03,p[1]-d[1]/l*.03],[p[0]+d[0]/l*.03,p[1]+d[1]/l*.03],ROOF+.03,ROOF+1.24,.06,POST)}
 }
 fence([-2.42,3.16],[-2.42,-2.3]);fence([-6.4,3.18],[-2.42,3.18])
 // 白い手すり。縦桟は約0.11mおき。h は a と b の床の高さ。
 const rail=(a,b,ha=ROOF+.03,hb=ha)=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h=t=>ha+(hb-ha)*t
  const pipe=(t,y,q,z,r)=>kit.pipe(pos(p(t)[0],h(t)+y,p(t)[1]),pos(p(q)[0],h(q)+z,p(q)[1]),r,WHITE,'普通',6)
  pipe(0,1.08,1,1.08,.026);pipe(0,.1,1,.1,.018)
  const n=Math.round(L/.11),m=Math.max(1,Math.round(L/1.5))
  for(let i=1;i<n;i++)pipe(i/n,.1,i/n,1.08,.0095)
  for(let i=0;i<=m;i++)pipe(i/m,0,i/m,1.08,.027)
 }
 rail([-7.7,-2.55],[-7.7,0]);rail([-7.7,-2.55],[-2.45,-2.55]);rail([-8.7,0],[-8.7,3.22]);rail([-8.7,3.22],[-6.44,3.22])
 // 外階段。海側から内陸へ上がる。段は孔あきの白い鉄で、段の間は暗く抜ける。
 const N=16,go=.18,up=(ROOF+.03)/N,foot=-N*go
 for(let i=1;i<N;i++){
  const v=foot+go*i,y=up*i
  strip([-8.66,v+.10],[-7.74,v+.10],y-.03,y,.235,FLOOR)
  strip([-8.66,v-.008],[-7.74,v-.008],y-.052,y+.001,.012,WHITE)
  for(let j=0;j<12;j++)strip([-8.63+j*.076,v-.0155],[-8.63+j*.076+.045,v-.0155],y-.04,y-.014,.004,DARK)
 }
 for(const u of [-8.7,-7.7]){
  const e=u<-8?-.025:.025,A=pos(u+e,-.02,foot-.06),B=pos(u+e,ROOF-.24,0),C=pos(u+e,ROOF+.08,0),D=pos(u+e,.26,foot-.06)
  const E=[A,B,C,D].map((q,i)=>pos(u-e,[-.02,ROOF-.24,ROOF+.08,.26][i],[foot-.06,0,0,foot-.06][i]))
  kit.surface([A,B,C,D,...E],[0,1,2,0,2,3,2,1,0,3,2,0,4,5,6,4,6,7,6,5,4,7,6,4,3,2,6,3,6,7,6,2,3,7,6,3,0,4,7,0,7,3,7,4,0,3,7,0],WHITE)
  rail([u,foot],[u,0],up*.5,ROOF+.03)
 }
 // 階段の下をふさぐ白い布と、踊り場の支え。
 kit.surface([pos(-8.66,0,-2.2),pos(-8.66,0,3.2),pos(-8.66,ROOF-.16,3.2),pos(-8.66,ROOF-.16,-.1),pos(-8.66,.55,-2.2)],[0,1,2,0,2,3,0,3,4,2,1,0,3,2,0,4,3,0],0xd9dad9)
 strip([-8.66,3.22],[-6.44,3.22],0,ROOF-.16,.05,0xd9dad9)
 strip([-7.72,-2.58],[-6.44,-2.58],0,ROOF-.16,.05,0xd9dad9)
 for(const q of [[-7.7,-2.58],[-8.68,3.2],[-7.7,3.2]])strip([q[0]-.05,q[1]],[q[0]+.05,q[1]],0,ROOF-.16,.1,WHITE)
 kit.collide(at(-8.2,foot),at(-8.2,3.2),1.1);kit.collide(at(-7.1,-2.6),at(-7.1,3.2),1.2)
}
