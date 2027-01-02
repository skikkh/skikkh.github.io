// 日本館（46-4）の東の裏壁と、EXPOホール（46-11）の東側の付属棟。
// 協会の360度実写 149-1・149-2 で、日本館側は上から黒い軒、白い採光帯、茶灰色の壁、1階の開口、
// ホール側は無地の濃い灰色と確かめた。元の面の位置は変えず、同じ平面を高さで切って塗り分ける。
import * as T from './lib/three.module.min.js'

const JX=397.105,JZ=80.74,HX=396.645,HZ=167.925,NX=.29237,NZ=-.9563
// 赤と青の差は .015 未満。light.js の硝子扱い（空の映り込み）にしない。
const eave=[.15,.15,.155],band=[.73,.73,.70],wall=[.405,.392,.375],low=[.33,.325,.315]
const annex=[.295,.288,.292],post=[.17,.165,.16],pale=[.70,.66,.62],dark=[.12,.12,.125],glass=[.23,.25,.25]
const deg=Math.PI/180
// 外周面の半径。元の頂点から。
const table=[[-16,57.76],[8,57.74],[20,57.85],[28,57.97],[36,58.16],[44,58.41],[52,58.66],[58.4,58.82]]
function radius(a){
 for(let i=1;i<table.length;i++)if(a<=table[i][0]){
  const [p,r]=table[i-1],[q,s]=table[i]
  return r+(s-r)*Math.max(0,(a-p)/(q-p))
 }
 return 58.82
}
const ring=(a,y,d=0)=>[JX+(radius(a)+d)*Math.cos(a*deg),y,JZ+(radius(a)+d)*Math.sin(a*deg)]
// 多角形を高さ y で切り、上側（s=1）か下側（s=-1）を残す。
function slice(poly,y,s){
 const out=[]
 poly.forEach((p,i)=>{
  const q=poly[(i+1)%poly.length],a=s*(p[1]-y),b=s*(q[1]-y)
  if(a>=0)out.push(p)
  if(a*b<0){const t=a/(a-b);out.push(p.map((v,k)=>v+(q[k]-v)*t))}
 })
 return out
}
// scene を渡すと、離れて見る軽い形を同じ色にそろえる。柱と桟は近景だけに置く。
export function eastRearWalls(meshes,light,scene){
 if(meshes.some(m=>m.name==='日本館裏とEXPOホール東の壁'))return
 const P=[],C=[],V=[],J=[]
 // venue は棟ごとの夜の照明の番号。面ごとに元の値を引き継ぐ。
 let venue=0,japan=0,taken=0
 const put=(rgb,q)=>{
  if(q.length<3)return
  const i=P.length/3
  for(const p of q){P.push(...p);C.push(...rgb);V.push(venue)}
  for(let k=2;k<q.length;k++)J.push(i,i+k-1,i+k)
 }
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes.position,I=g?.index?.array
  if(!I||!p?.array||m.isInstancedMesh||m.name)continue
  const cut=[]
  for(let j=0;j<I.length;j+=3){
   if(I[j]===I[j+1])continue
   const q=[0,1,2].map(k=>{const n=I[j+k];return [p.getX(n),p.getY(n),p.getZ(n)]}),[a,b,c]=q
   const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3
   if(x<405||x>458||z<28||z>216||y>11)continue
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz)
   if(l<1e-6)continue
   const up=ny/l,dx=x-JX,dz=z-JZ,r=Math.hypot(dx,dz)
   let bands=null
   if(z<133&&dx>30&&r>47.5&&r<59.2){
    if(Math.abs(up)<.3&&r>52){
     // 近景は japan-board.js が測点に合わせて1.973m下げている。軽い形は元の高さのまま。
     const lift=scene?1.973:0,top=(r<54.6?6.94:6.78)+lift
     bands=[[low,-9,2.92+lift],[wall,2.92+lift,top-.98],[band,top-.98,top-.35],[eave,top-.35,99]]
    }
   }else if(z>133.5){
    // 円錐の外に出た箱の部分だけ。u は東が正。長い南北の面は円錐に接する所まで一枚。
    const u=(x-HX)*-NZ+(z-HZ)*NX,d=(x-HX)*NX+(z-HZ)*NZ
    if(u<50.2&&Math.abs(up)<.3&&y<9&&(u>14.5||u>-12&&(Math.abs(d-33.2)<.5||Math.abs(d+29.3)<.6)))bands=[[annex,-9,99]]
   }
   if(!bands)continue
   taken++;venue=g.attributes.venue?.getX(I[j])||0
   if(z<133)japan=venue
   for(const [rgb,lo,hi]of bands)put(rgb,slice(slice(q,lo,1),hi,-1))
   cut.push(j)
  }
  if(cut.length){for(const j of cut)I[j+1]=I[j+2]=I[j];g.index.needsUpdate=true}
 }
 if(!taken)return
 if(!scene){
  venue=japan
  // 木口の部材に切り出されていた、方位11度から34度の壁の上部137面。写真ではここも採光帯と無地の壁が続く。
  const boards=meshes.find(m=>m.name==='E10 CLT木口')?.geometry
  if(boards?.index){
   const p=boards.attributes.position,I=boards.index.array
   let from=99,to=-99,n=0
   for(let j=0;j<I.length;j+=3){
    if(I[j]===I[j+1])continue
    const v=[0,1,2].map(k=>[p.getX(I[j+k])-JX,p.getY(I[j+k]),p.getZ(I[j+k])-JZ])
    const mid=k=>(v[0][k]+v[1][k]+v[2][k])/3
    if(mid(0)<28||mid(1)<4.9||mid(1)>7||Math.hypot(mid(0),mid(2))<54)continue
    for(const q of v){const a=Math.atan2(q[2],q[0])/deg;from=Math.min(from,a);to=Math.max(to,a)}
    I[j+1]=I[j+2]=I[j];n++
   }
   if(n){
    boards.index.needsUpdate=true
    const part=(rgb,a,b,lo,hi)=>put(rgb,[ring(a,lo),ring(a,hi),ring(b,hi),ring(b,lo)])
    for(let i=0,k=12;i<k;i++){
     const a=from+(to-from)*i/k,b=from+(to-from)*(i+1)/k
     part(wall,a,b,5.05,5.8);part(band,a,b,5.8,6.43);part(eave,a,b,6.43,6.78)
    }
   }
  }
  // 角度は東を0度、南へ正。面は外向き。
  const face=(rgb,a,b,lo,hi,d)=>put(rgb,[ring(a,lo,d),ring(a,hi,d),ring(b,hi,d),ring(b,lo,d)])
  const under=(rgb,a,b,y,d,e)=>put(rgb,[ring(a,y,d),ring(b,y,d),ring(b,y,e),ring(a,y,e)])
  for(let a=-13;a<58;a+=2.05){
   const b=Math.min(58.3,a+2.05)
   // 軒の先。壁から約40cm出ると見た（奥行は推定）。採光帯の上で折り返す。
   face(eave,a,b,6.43,6.82,.4);under(eave,a,b,6.43,0,.4)
   put(eave,[ring(a,6.82,.4),ring(a,6.82,-.1),ring(b,6.82,-.1),ring(b,6.82,.4)])
   face(post,a-.035,a+.035,5.8,6.43,.02)
  }
  // 2本1組の柱。写真で位置を測れたのは20.9度と8.6度。ほかは同じ間隔で続ける。
  for(let a=-3.7;a<58;a+=12.3){
   face(post,a-.14,a+.14,0,6.43,.14)
   face(post,a-.95,a-.82,5.8,6.43,.05)
   face([.36,.35,.34],a-.14-.32,a-.14,0,2.92,.03)
  }
  // 1階。20.9度から8.6度の間は写真の並び。北は淡い板が続く。ほかの区画は開口が読めず置かない。
  for(const a of [19.6,18.9,18.2])face(pale,a-.38,a,0,2.88,.03)
  face(pale,12.9,17.4,2.5,2.88,.03);face(glass,12.9,17.4,0,2.5,.03)
  face(dark,9.0,12.5,0,2.92,.03)
  for(let i=0;i<9;i++)face(pale,7.6-1.62*i-1.5,7.6-1.62*i,0,2.88,.03)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,46))
 m.name='日本館裏とEXPOホール東の壁';m.userData.group=46
 meshes.push(m)
 if(scene)scene.add(m)
}
