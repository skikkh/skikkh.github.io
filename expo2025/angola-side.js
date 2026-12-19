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
 angolaEntry(meshes,light)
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

// S23外観1・4。横架材の下、向かって左の黄土色の扉と額縁。既設壁の通行設定を維持。
function angolaEntry(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-88-0')
 if(!m||m.geometry.index.count!==60369||meshes.some(o=>o.name==='S23 玄関'))return
 const s=.95810244,c=.28642576,p=[],col=[],ix=[],gold=[.72,.412,.069],ink=[.022,.024,.028]
 function bar(a,b,y,h,k,l,rgb){
  const j=p.length/3
  for(const z of [k,l])for(const t of [y,h])for(const x of [a,b]){
   const d=-13.405+x,u=-18.16+.0022*(d+1.75)-z
   p.push(-104.126226+c*u+s*d,t+m.position.y,117.674836-s*u+c*d)
   col.push(...rgb)
  }
  for(const [r,w,v,f] of [[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])
   ix.push(j+r,j+w,j+v,j+r,j+v,j+f)
 }
 bar(-1.34,-1.24,.005,2.86,0,.15,ink)
 bar(1.24,1.34,.005,2.86,0,.15,ink)
 bar(-1.24,1.24,2.76,2.86,0,.15,ink)
 bar(-1.24,-.02,.016,2.755,0,.082,gold)
 bar(-.02,.014,.016,2.755,0,.088,ink)
 bar(-.4,-.09,2.68,2.727,.082,.119,ink)
 for(const y of [.2,1.4,2.55])bar(-1.246,-1.208,y,y+.095,.082,.109,[.22,.215,.195])
 // S23外観4の戸左の額。掲示の中身は補わない。
 bar(-2.028,-1.58,1.164,1.706,.006,.041,[.22,.222,.224])
 bar(-2.007,-1.601,1.185,1.685,.041,.045,[.49,.487,.461])
 // S23外観4、横架材の下面の折板。既存の面540・543の間に収める。
 for(let i=0;i<27;i++){
  const j=p.length/3,x=-2.615+5.23*i/27
  for(let side=0;side<2;side++){
   const z=side?2.518:.042
   for(let r=0;r<3;r++){
    const d=-13.405+x+.09685*r,u=-18.16+.0022*(d+1.75)-z
    p.push(-104.126226+c*u+s*d,(r===1?3.512:3.605)+m.position.y,117.674836-s*u+c*d)
    if(side)col.push(.417,.422,.429)
    else col.push(.027,.031,.036)
   }
  }
  ix.push(j+3,j+4,j+5,j,j+1,j+4,j,j+4,j+3,j+1,j+2,j+5,j+1,j+5,j+4)
 }
 // 既存壁303・304から右戸の開口を抜き、壁全体の元の写真座標を残す。
 const {index,attributes:{position:p0,uv:uv0,venue}}=m.geometry,I=index.array
 const x0=-104.126226,z0=117.674836
 const ends=[I[909],I[910],I[911],I[914]]
 const source=ends.map(i=>[p0.getX(i),p0.getY(i),p0.getZ(i),uv0.getX(i),uv0.getY(i)])
 const d0=source.map(([x,,z])=>(x-x0)*s+(z-z0)*c)
 if(Math.abs(d0[0]+43.379)>.003||Math.abs(d0[2]+1.753)>.003)return
 const W=[],A=[],J=[]
 function wall(l,r,a,b){
  const j=W.length/3
  for(const [u,v] of [[l,a],[r,a],[r,b],[l,b]]){
   const k=(u-d0[0])/(d0[2]-d0[0]),h=v<0?0:v>8?1:(v-source[1][1]-k*(source[2][1]-source[1][1]))/(source[0][1]-source[1][1])
   const [x,y,z,tx,ty]=source[1].map((e,i)=>e+(source[2][i]-e)*k+(source[0][i]-e)*h)
   W.push(x,y+m.position.y,z);A.push(tx,ty)
  }
  J.push(j,j+1,j+2,j,j+2,j+3)
 }
 wall(d0[0],-13.391,-.024,8.148)
 wall(-12.165,d0[2],-.024,8.148)
 wall(-13.391,-12.165,2.76,8.148)
 const backing=new T.BufferGeometry()
 backing.setAttribute('position',new T.Float32BufferAttribute(W,3))
 backing.setAttribute('uv',new T.Float32BufferAttribute(A,2))
 backing.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(W.length/3).fill(venue.getX(I[909])),1))
 backing.setIndex(J);backing.computeVertexNormals()
 const rest=new T.Mesh(backing,m.material)
 rest.name='S23 戸まわりの既存壁';rest.userData.group=88
 // 見える暗い見込みだけ。館内と奥の展示・閉鎖設備は作らない。
 bar(.014,1.24,-.02,2.76,-.29,-.28,[.004,.004,.005])
 bar(.011,.014,-.02,2.76,-.29,.001,ink)
 bar(1.24,1.245,-.02,2.76,-.29,.001,ink)
 bar(.014,1.24,2.76,2.77,-.29,.001,ink)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
 const src=m.geometry.attributes.venue
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(p.length/3).fill(src.getX(m.geometry.index.array[909])),1))
 g.setIndex(ix);g.computeVertexNormals()
 const door=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,88))
 door.name='S23 玄関';door.userData.group=88
 door.material.fragmentShader=door.material.fragmentShader.replace('if(any(isnan(result))',`
   if(col.r>.5)result+=col*mix(.63,.26,power);
   if(max(col.r,col.g)<.009)result=vec3(.009,.008,.011);
   if(any(isnan(result))`)
 for(const j of [909,912])I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 meshes.push(door,rest)
}
