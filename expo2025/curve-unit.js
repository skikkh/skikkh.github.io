// 24-1。06OC95674Bの弧、機器の前面の向きと2本ずつの脚。単位はmとrad。
import * as T from './lib/three.module.min.js'
const cx=-.645,cz=-5.031,radius=4.940
// 角度、左右、壁からの背面と正面、天端、脚の中心、脚の前端、円の中心、径、四角い前板の幅。
const data=[
 [-.8033,-.368,.43,.115,.486,.805,-.227,.275,.54,-.045,.454,.47,0],
 [-.5885,-.422,.519,.151,.551,1.291,-.248,.35,.62,-.069,.716,.527,.624],
 [-.3707,-.375,.431,.185,.525,.797,-.226,.272,.58,-.056,.442,.467,0],
 [-.1688,-.344,.603,.152,.545,1.312,-.173,.43,.634,.005,.753,.542,.628],
 [.0753,-.37,.563,.208,.594,1.313,-.211,.391,.689,-.003,.759,.53,.623]
]
const facing=data.map(([a])=>[Math.sin(a),Math.cos(a)])
export function curveUnitBlocked(x,z){
 const a=x+580.50908339,d=z+626.92480854
 if(a< -2.72||a>1.53||d< -1.76||d>5.48)return false
 const u=.05832398*a-.99829771*d,v=.99829771*a+.05832398*d
 if(u>.645&&u<1.43&&v>.037&&v<1.067)return true
 for(let i=0;i<data.length;i++){
  const [s,c]=facing[i],q=(u-cx)*c-(v-cz)*s
  const spec=data[i]
  if(q<spec[1]-.215||q>spec[2]+.215)continue
  const h=(u-cx)*s+(v-cz)*c-radius
  if(h>-.086&&h<spec[8]+.216)return true
 }
 return false
}
function curvedWall(pieces,b){
 // 残す左右の端、軒裏に接続する頂線は既存の7区間と同じ位置。
 const edges=[[-6.19,-5.757,5.002],[-6.002,-4.528,5.191],[-5.394,-2.887,5.671],[-4.698,-1.983,6.046],[-3.683,-1.08,6.502],[-2.666,-.503,6.85],[-1.391,0,7.32],[.018,0,7.523]]
 const theta=edges.map(([x,z])=>Math.atan2(x-cx,z-cz))
 const pos=[],norm=[],index=[]
 for(let i=0;i<7;i++){
  const [x,z,y]=edges[i],[X,Z,Y]=edges[i+1]
  for(let j=i?1:0;j<=10;j++){
   const t=j/10,a=theta[i]+t*(theta[i+1]-theta[i])
   const l=x+(X-x)*t,h=z+(Z-z)*t,top=y+(Y-y)*t
   const s=Math.sin(a),c=Math.cos(a)
   const w=Math.min(1,(a-theta[0])*2.66,(theta[7]-a)*8.5)
   const u=l+(cx+radius*s-l)*w,v=h+(cz+radius*c-h)*w
   const k=pos.length/3
   pos.push(u,b,v,u,top-.25,v,l,top,h)
   for(let n=0;n<3;n++)norm.push(s,0,c)
   if(k)for(const q of [k,k+1])index.push(q-3,q,q+1,q-3,q+1,q-2)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setIndex(index)
 pieces(9,g)(0,0,0,1,1,1,0x43444c)
}
export function curveUnit({b,holes,pieces,metal}){
 holes.push([-6.196,.024,b-.01,7.535])
 curvedWall(pieces,b)
 const panel=pieces(9)
 const disc=pieces(10,new T.CylinderGeometry(.5,.5,1,24))
 for(const [i,[a,l,h,back,front,top,left,right,end,x,y,d,plate]]of data.entries()){
  const [s,c]=facing[i]
  const draw=(kind,u,f,z,w,t,p,color,pitch=0)=>kind(cx+c*u+s*(radius+z),f,cz-s*u+c*(radius+z),w,t,p,color,a,pitch)
  for(const u of [left,right]){
   const rear=back-.017
   draw(metal,u,(b+.164)/2,(rear+end)/2,.101,.164-b,end-rear,0x94949a)
  }
  draw(panel,(l+h)/2,(.164+top)/2,(back+front)/2,h-l,top-.164,front-back,0xbdbebb)
  if(plate)draw(metal,x,y,front+.009,plate,plate,.018,0x8e9190)
  const depth=plate ? .018 : 0
  draw(disc,x,y,front+depth+.006,d,.012,d,0x656867,Math.PI/2)
  draw(disc,x,y,front+depth+.017,.149,.01,.149,0x939692,Math.PI/2)
 }
 // 直交する側の箱。前板は計測した傾きに沿い、背面を隣の壁で止める。
 const a=-1.379
 panel(.998,(b+.167)/2,.523,.595,.167-b,.16,0x55575b,a)
 panel(.998,1.132,.523,.595,1.930,.16,0xa7a8a2,a)
}
