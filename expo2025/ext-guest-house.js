// 迎賓館（46-1）の外側。2025年10月15日の報道公開写真（Lmaga.jp）で、壁、塀、傾いた庇の裏が
// すべてつや消しの黒で、玄関だけが床から庇までのガラスだと確認した。
// 立つ面と庇の裏は元の形のまま貼り替える。屋根、中庭の池とガラス回廊、柳には触れない。
import * as T from './lib/three.module.min.js'

const X=386.31,Z=273.29,NX=-.29237,NZ=.9563
const local=(x,z)=>[(x-X)*NZ-(z-Z)*NX,(x-X)*NX+(z-Z)*NZ]
const world=(u,y,v)=>[X+u*NZ+v*NX,y,Z-u*NX+v*NZ]
// 赤と青の差を .015 より小さく保ち、硝子扱い（空の映り込み）を避ける。
const wall=[.232,.232,.238],under=[.2,.2,.206],white=[.80,.80,.79],frame=[.30,.32,.32],jamb=[.15,.15,.155]
const pane=[.56,.64,.62],floor=[.44,.44,.43]
// 玄関側の壁の線。東西の角は元の形の頂点。
const front=u=>-32.36-.69*(u+43.59)/78.71

// scene を渡すと、離れて見るときの軽い形（玄関と庇裏なし）を同じ黒にそろえる。
export function guestHouseWalls(meshes,light,scene){
 if(meshes.some(m=>m.name==='迎賓館 黒い外壁'))return
 const P=[],C=[],V=[],J=[]
 let venue=0,taken=0
 const put=(rgb,...q)=>{
  const i=P.length/3
  for(const p of q){P.push(...p);C.push(...rgb);V.push(venue)}
  J.push(i,i+1,i+2);if(q.length>3)J.push(i,i+2,i+3)
 }
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes.position,I=g?.index?.array
  if(!I||!p?.array||m.isInstancedMesh)continue
  const cut=[]
  for(let j=0;j<I.length;j+=3){
   if(I[j]===I[j+1])continue
   const q=[0,1,2].map(k=>{const n=I[j+k];return [p.getX(n),p.getY(n),p.getZ(n)]})
   const x=(q[0][0]+q[1][0]+q[2][0])/3,z=(q[0][2]+q[1][2]+q[2][2])/3
   if(x<320||x>452||z<221||z>325)continue
   const y=(q[0][1]+q[1][1]+q[2][1])/3,[u,v]=local(x,z)
   if(u<-62.6||u>57.8||v<-39.8||v>45.2||y>6.8)continue
   if(u>-34.2&&u<23.5&&v>-21.9&&v<14.2)continue // 中庭
   const [a,b,c]=q,ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz)
   if(l<1e-6)continue
   const up=ny/l,soffit=up<-.8&&up>-.97&&v<-31
   if(!soffit&&(Math.abs(up)>.3||Math.min(a[1],b[1],c[1])>5.5))continue
   if(!taken++)venue=g.attributes.venue?.getX(I[j])||0
   put(soffit?under:wall,a,b,c);cut.push(j)
  }
  if(cut.length){for(const j of cut)I[j+1]=I[j+2]=I[j];g.index.needsUpdate=true}
 }
 if(!taken)return
 // 玄関。写真の縦線の高さの比から、2.3・8.5・2.3m の左右対称と求めた（誤差は約1.5m）。中央は完成予想図による。
 const e=[-10.85,-8.55,-.05,2.25],at=(u,y,d)=>world(u,y,front(u)-d)
 const quad=(rgb,l,r,b,t,d)=>put(rgb,at(r,b,d),at(l,b,d),at(l,t,d),at(r,t,d))
 const post=(rgb,l,r,b,t,d)=>{
  quad(rgb,l,r,b,t,d)
  for(const [u,s]of [[l,-1],[r,1]]){const q=[at(u,b,0),at(u,t,0),at(u,t,d),at(u,b,d)];put(rgb.map(n=>n*.85),...(s>0?q:q.reverse()))}
 }
 if(!scene){
  quad(pane,e[0],e[3],.02,3.27,.03)
  quad(floor,e[0],e[3],0,.09,.04);quad([.55,.55,.54],e[0],e[3],3.17,3.27,.04)
  for(let u=e[0]+1.05;u<e[3]-.4;u+=1.065)quad(frame,u-.018,u+.018,.09,3.17,.045)
  for(const u of [e[1],e[2]])post(white,u-.075,u+.075,0,3.27,.22)
  post(jamb,e[0]-.28,e[0],0,3.29,.05)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,46))
 m.name='迎賓館 黒い外壁';m.userData.group=46
 meshes.push(m)
 if(scene)scene.add(m)
}
