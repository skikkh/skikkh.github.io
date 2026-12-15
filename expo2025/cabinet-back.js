// PLATEAU 51357370内の88-7、北面。単位はm。06OC95981Cの断面で確認できた部分に限定。
import * as T from './lib/three.module.min.js'
const units=[
 [-12.008,-11.045,.74,1.625],[-9.168,-8.44,.732,.797],
 [-8.28,-6.76,.927,1.727],[-6.714,-5.158,.963,1.725],[-4.568,-3.09,.985,1.754],
 [-3.045,-2.14,.713,1.859],[-1.653,-.874,.55,1.733],[1.281,2.374,.882,2.293]
]
const limits=[...units,[-14.78,-14.046,.51],[-.51,-.014,.438]]
export function cabinetBackBlocked(x,z){
 const a=x+100.26557753,h=z-108.40458686
 if(a< -2.8||a>15.2||h>1||h< -1.6)return false
 const u=-.99997691*a+.00679619*h,d=-.00679619*a-.99997691*h
 if(d<-.156||d>1.305)return false
 for(const [l,r,t]of limits)if(u>l-.203&&u<r+.203&&d<t+.245)return true
 return false
}
// 連続した断面に220mmごとの起伏がある。実際に抜けているのは梯子の右側。
function sheets(pieces){
 const v=[]
 const step=.22,lo=-14.592,hi=-.482,ys=3.886,ye=4.831
 const cut=new Set([lo,hi])
 for(let i=-67;i<0;i++)for(const d of [.03,.07,.11,.15,.19]){
  const x=i*step+d
  if(x>lo&&x<hi)cut.add(x)
 }
 const edges=[...cut].sort((a,b)=>a-b)
 const face=x=>{
  const q=((x+.22*70)%step)/step
  return -.031+.033*Math.cos((q-.675)*2*Math.PI)
 }
 function quad(a,b,c,d){v.push(...a,...b,...c,...a,...c,...d)}
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],r=edges[i],p=face(a),q=face(r)
  const A=[a,ys,p],B=[r,ys,q],C=[r,ye,q],D=[a,ye,p]
  const back=([x,y,z])=>[x,y,z-.017]
  quad(A,B,C,D);quad(back(B),back(A),back(D),back(C))
  quad(D,C,back(C),back(D));quad(B,A,back(A),back(B))
  if(i===1)quad(A,D,back(D),back(A))
  if(i===edges.length-1)quad(C,B,back(B),back(C))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.computeVertexNormals()
 pieces(10,geo)(0,0,0,1,1,1,0x686c6e)
}
function cage(pieces,bar,b){
 const rail=0x878987
 const path=new T.CurvePath()
 const V=(x,z)=>new T.Vector3(x,0,z)
 // 側方2本、背面の弧、口元の絞り。横方向にずれた端から段までをつなぐ。
 const line=(x,z,X,Z)=>path.add(new T.LineCurve3(V(x,z),V(X,Z)))
 line(-.462,.221,-.609,.367)
 line(-.609,.367,-.609,.56)
 path.add(new T.CatmullRomCurve3([V(-.609,.56),V(-.571,.719),V(-.467,.836),V(-.268,.913),V(-.069,.838),V(.036,.708),V(.075,.56)]))
 line(.075,.56,.075,.367);line(.075,.367,-.065,.221)
 const turn=pieces(10,new T.TubeGeometry(path,28,.015,6,false))
 for(const t of [2.35,2.6,3.0,3.26,3.64,3.91,4.3,4.55])turn(0,t+.136,0,1,1,1,rail)
 for(const [x,d] of [[-.609,.56],[-.47,.834],[-.268,.913],[-.069,.834],[.075,.56]])bar(x-.012,x+.012,2.477,4.701,d-.011,d+.011,rail)
 for(const x of [-.462,-.065]){
  bar(x-.019,x+.019,1.473,4.721,.191,.244,rail)
  for(const y of [1.671,2.969,3.89])bar(x-.03,x+.03,y,y+.04,-.007,.191,rail)
 }
 const lower=pieces(10,new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(0,b,.436),new T.Vector3(0,.41,.403),new T.Vector3(0,.935,.305),new T.Vector3(0,1.473,.218)
 ]),8,.021,7,false))
 for(const x of [-.462,-.065])lower(x,0,0,1,1,1,rail)
 const rung=pieces(10,new T.CylinderGeometry(.5,.5,1,10))
 for(const [y,z]of [[.105,.417],[.45,.368],[.8,.304],[1.15,.251],[1.48,.218],[1.83,.218],[2.108,.218],[2.452,.218],[2.806,.218],[3.136,.218],[3.46,.218],[3.82,.218]])rung(-.2635,y+.136,z,.037,.397,.037,rail,0,0,Math.PI/2)
}
export function cabinetBack({b,holes,box,metal,pieces,ports,bay}){
 const panel=pieces(9),body=(a,r,l,h,z,d,c)=>box(a,r,l,h,z,d,c,panel)
 const bar=(a,r,l,h,z,d,c=0x747773)=>box(a,r,l,h,z,d,c,metal)
 // 既存の庇と左右端は残して、壁の画像由来の重なりだけを取り去る。
 holes.push([-14.793,3.01,b-.002,3.885],[-14.593,-.481,3.885,4.832],[-.038,3.011,3.883,4.714])
 const bays=[[-13.56,-12.008,.171,2.325],[-10.442,-9.617,.171,2.325],[-7.119,-5.426,2.278,2.752]]
 let p=-14.792
 for(const [a,r,y,h]of bays){
  body(p,a,b,3.885,-.124,0,0x454b50)
  body(a,r,b,y,-.124,0,0x454b50);body(a,r,h,3.885,-.124,0,0x454b50)
  bay(a,r,y,h,y>1?.043:.061,y>1?-.064:-.052,y>1?0x24292c:0x41474a,0x62696a)
  if(y<1)bar(a,r,2.325,2.375,.456,.47,0x848588)
  p=r
 }
 body(p,3.009,b,3.885,-.124,0,0x454b50)
 sheets(pieces)
 bar(-14.59,-.48,3.83,3.886,-.107,.029,0x797b7b)
 // 梯子右側は3列の水平材と支柱のみ。
 for(const y of [4.228,4.351,4.627])bar(.076,2.818,y,y+.045,-.236,-.175)
 for(const x of [.11,1.268,2.777])bar(x-.022,x+.022,3.879,4.67,-.246,-.184)
 cage(pieces,bar,b)
 const tube=pieces(10,new T.CylinderGeometry(.5,.5,1,12))
 for(const [x,d,w,start,end]of [
  [-14.615,.302,.203,b,3.931],[-14.353,.303,.19,b,3.635],[-14.12,.216,.112,b,2.84],
  [-11.252,.196,.109,1.625,3.902],[-10.914,.201,.105,b,3.902],[-10.611,.20,.102,b,3.902],
  [-8.92,.171,.062,.797,2.916],[-8.405,.206,.074,b,2.655],[-4.505,.173,.096,1.754,3.909],
  [-2.672,.148,.075,1.86,3.425],[-2.01,.15,.072,b,3.365],[.596,.173,.093,b,3.467],
  [1.413,.138,.065,2.293,3.414],[1.601,.155,.062,2.293,3.411]
 ]){
  tube(x,(start+end)/2,d,w,end-start,w,0x818786)
  bar(x-w*.51,x+w*.51,end-.048,end,-.01,d,0x787d7f)
 }
 for(const [l,r,d,y] of [[-14.624,-13.823,.382,3.91],[-14.38,-13.878,.38,3.59],[-14.14,-13.822,.286,2.798],[-2.703,-1.286,.259,3.364],[-2.703,-1.286,.256,3.141]]){
  tube((l+r)/2,y,d,.089,r-l,.089,0x7d8182,0,0,Math.PI/2)
  bar(r-.061,r,y-.041,y+.041,-.005,d)
  bar(l,l+.045,y-.036,y+.036,-.005,d)
 }
 for(const [i,[l,r,d,t]] of units.entries()){
  const rear=[.18,.163,.254,.239,.153,.139,.167,.132][i]
  if(i===7){
   // 浅い暗色の二つの窓は壁面より手前にある両扉上。横ずれした旧壁上の窓は作らない。
   const m=(l+r)/2
   body(l,r,b,t,rear,d-.034,0x7d7967)
   for(const [x,X] of [[l,m-.005],[m+.005,r]]){
    const center=(x+X)/2
    bar(x,X,.412,1.586,d-.034,d,0x7d7967)
    bar(x,X,1.794,t,d-.034,d,0x7d7967)
    for(const [a,f]of [[x,center-.11],[center+.11,X]])bar(a,f,1.586,1.794,d-.034,d,0x7d7967)
    box(center-.11,center+.11,1.586,1.794,d-.034,d-.017,0x1b2023)
   }
   bar(l,r,.117,.41,d-.034,d+.012,0x7c796c)
  }else{
   const c=i===0?0x939491:i===5?0x7b7e7b:0x747673
   body(l,r,b,t-.042,rear,d,c)
   bar(l-.008,r+.008,t-.042,t,rear-.006,d+.017,0x909190)
   if(i>=2&&i<=4){
    for(const x of [l,r-.046])bar(x,x+.046,b,t-.042,d,d+.02,0x696c6e)
   }
  }
 }
 ports([[-11.65,.74,.528,[.55,1.206]]])
}
