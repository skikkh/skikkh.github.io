// 台帳096。右側面の3枚だけ。正面の三角幕・上部横架材・裏面は元の形を残す。
import * as T from './lib/three.module.min.js'
function type(){
 // 写真の横位置・行間を各幕の幅で正規化。機種ごとの代替書体を使わない。
 const cv=document.createElement('canvas')
 cv.width=640;cv.height=800
 const ctx=cv.getContext('2d'),red='#ab4146',white='#e1dad0'
 ctx.fillStyle='#303036';ctx.fillRect(0,0,640,800)
 for(let i=0;i<3;i++){
  ctx.save();ctx.translate(i*208+8,0)
  ctx.beginPath();ctx.rect(-6,0,204,800);ctx.clip()
  ctx.fillStyle=i===2?red:white;ctx.fillRect(-6,0,204,800)
  ctx.strokeStyle=i===2?'#e6d9ce':'#918785'
  const broad=i===2
  ctx.lineWidth=broad?5:2.9
  // 左右が逆勾配の山形が交わる位置を基準に、赤地だけ段間を広げる。
  const step=broad?26:14.5,period=broad?382:218
  for(let j=-1;j<6;j++)for(const m of [-1,1])for(let k=0;k<6;k++){
   const h=(broad?190:i===0?111:129)+period*j+m*step*k,alt=broad?61:36.5
   ctx.beginPath()
   for(let q=-3;q<=3;q++){
    const u=(broad?92:i===0?38:48)+(broad?97:67)*q
    const y=h+(q%2===0?0:m*alt)
    if(q===-3)ctx.moveTo(u,y);else ctx.lineTo(u,y)
   }
   ctx.stroke()
  }
  ctx.restore()
 }
 ctx.fillStyle='#9e313c'
 const letters={
  A:'M0 100L15 0H38L53 100H36L33 78H19L16 100ZM21 62H31L26 23Z',
  N:'M1 100V0H18L36 60V0H51V100H35L16 39V100Z',
  G:'M49 31H33V20L30 16H21L17 20V80L21 84H30L34 80V59H26V44H50V90L40 100H11L1 90V10L11 0H39L49 10Z',
  O:'M11 0H41L51 10V90L41 100H11L1 90V10ZM21 16L17 20V80L21 84H31L35 80V20L31 16Z',
  L:'M4 0H21V84H49V100H4Z'
 }
 ctx.save();ctx.translate(54,502);ctx.rotate(-Math.PI/2)
 for(const l of 'ANGOLA'){ctx.fill(new Path2D(letters[l]),'evenodd');ctx.translate(82,0)}
 ctx.restore()
 const jp=[
  'M4 7H91L99 14Q89 36 68 53L58 44Q73 32 80 20H4ZM43 29H57Q57 75 19 97L9 85Q43 69 43 29Z',
  'M6 13L14 2Q34 11 46 21L37 33Q21 20 6 13ZM5 80Q62 68 87 14L99 24Q72 78 11 95Z',
  'M6 18H89V95H75V89H5V76H75V31H6ZM67 3L75 0L83 14L75 17ZM82 1L90 -2L98 12L90 15Z',
  'M12 3H87V16H12ZM2 29H91L98 35Q83 83 32 98L24 85Q66 73 79 42H2Z'
 ]
 ctx.save();ctx.translate(265,45);ctx.scale(1.08,1.17)
 for(const path of jp){ctx.fill(new Path2D(path));ctx.translate(0,109)}
 ctx.restore()
 // 幕の端を余白にも延ばし、縮小時の黒い筋を防ぐ。最後の暗色部は小口用。
 for(let i=0;i<3;i++){
  const x=i*208+8
  ctx.drawImage(cv,x,0,1,800,x-8,0,8,800)
  ctx.drawImage(cv,x+191,0,1,800,x+192,0,8,800)
 }
 const map=new T.CanvasTexture(cv)
 map.flipY=false;map.anisotropy=4
 return map
}
export function angolaSide(meshes,light){
 const name='S23 側面の館名幕'
 const base=meshes.find(m=>m.userData.label==='3-88-0')
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:A,venue:V}}=base.geometry,I=index.array
 if(I.length<1658*3)return
 const o=[-104.12622593,117.67483582],c=.28642575735,s=.95810244
 const panels=[
  [[1641,1642,1644,1645,1647,1657],-17.852,-16.196,.499,.191,.188,0],
  [[1405,1406,1409,1413,1414,1415],-14.456,-12.672,.543,.184,.179,1],
  [[1624,1625,1626,1629,1631,1632],-10.662,-9.146,.599,.174,.172,2]
 ]
 const P=[],U=[],J=[],drop=[]
 function put(u,y,d){P.push(o[0]+c*u+s*d,y+base.position.y,o[1]-s*u+c*d)}
 function face(q,uv){
  const j=P.length/3
  for(let i=0;i<q.length;i++){put(...q[i]);U.push(...(uv?uv[i]:[.99,.5]))}
  J.push(j,j+1,j+2)
  if(q.length===4)J.push(j,j+2,j+3)
 }
 for(const [ids,L,R,Y,d0,d1,n]of panels){
  for(const id of ids){
   for(let j=0;j<3;j++){
    const a=I[id*3+j],x=A.getX(a)-o[0],z=A.getZ(a)-o[1],u=c*x-s*z
    if(u<L-.24||u>R+.18||Math.abs(x*s+z*c-d0)>.009||A.getY(a)<Y-.002||A.getY(a)>7.316)return
   }
   drop.push(id*3)
  }
  // 既設柱側の不整形な取り合いを閉じる。下のすき間は各幕で異なる。
  const H=7.315,a=[L,Y,d0],b=[R,Y,d1],e=[R,H,d1],f=[L,H,d0]
  if(n===0)face([a,f,[-18.014,H,.192],[-18.014,3.842,.192]])
  if(n===1)face([b,[-12.501,3.842,.178],[-12.501,H,.178],e])
  if(n===2){
   const j=[-10.898,3.842,.174],k=[-10.825,4.004,.175]
   face([a,[-10.664,H,.175],k,j])
   face([[-10.664,H,.175],f,a])
  }
  const front=[a,b,e,f].map(([u,y,d])=>[u,y,d+.031])
  const x=(n*208+8)/640,w=192/640
  face(front,[[x,1],[x+w,1],[x+w,0],[x,0]])
  const rear=[a,b,e,f]
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   face([rear[j],rear[k],front[k],front[j]])
  }
 }
 const g=new T.BufferGeometry(),tex=type()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(V.getX(I[drop[0]])),1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,tex,undefined,false,true,88))
 m.name=name;m.userData.group=88
 m.material.addEventListener('dispose',()=>tex.dispose())
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;meshes.push(m)
}
