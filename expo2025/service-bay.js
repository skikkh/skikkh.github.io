// 67-1の裏面。06OC95884A / 06OC95980A の測点を既存壁の原点に合わせる。
// u範囲と前縁。描画と歩行の双方で用いる。
import * as T from './lib/three.module.min.js'
const units=[[-10.054,-9.035,.635],[-8.714,-7.741,.662],[-7.264,-6.238,.628],[2.418,3.275,.558]]
export function serviceBayBlocked(x,z){
 const a=x+237.84523837,d=z+4.63391346
 if(Math.abs(a)>1.34||Math.abs(d)>10.7)return false
 const u=-.03518656*a-.99938076*d,v=.99938076*a-.03518656*d
 if(v<-.062||v>.89)return false
 for(const [l,r,p]of units)if(l-.205<u&&u<r+.205&&v<p+.214)return true
 if(v<.444&&(Math.abs(u+5.337)<.291||Math.abs(u-1.824)<.291))return true
 return v<.463&&u> -9.18&&u< -5.21
}
export function serviceBay({b,holes,box,metal,pieces,ports}){
 const wall=pieces(9)
 const body=(l,r,a,t,z,d,c)=>box(l,r,a,t,z,d,c,wall)
 const bar=(l,r,a,t,z,d,c=0x73787b)=>box(l,r,a,t,z,d,c,metal)
 holes.push([-9.796,5.64,b-.003,3.737])
 body(-9.7926,5.6373,b,3.7332,-.053,0,0x969b9d)
 // 既存屋根の下に出る軒先と奥の見付け。天端そのものはLOD3を維持。
 bar(-9.784,5.619,3.584,3.733,-.001,.071,0x818689)
 bar(-9.966,5.738,3.534,3.733,.368,.482,0xa9adb0)
 bar(-9.972,5.746,3.661,3.701,.48,.51,0x92999b)
 for(const x of [-8.954,-7.15,-5.337,-3.561,-1.765,.022,1.824,3.627,5.405]){
  bar(x-.038,x+.038,.508,3.584,-.003,.055,0x70767a)
 }
 // 斜めの材は測点が二つの直線に分かれる3区画だけ。
 for(const [l,r,f,g,h,k]of [[-5.33,-3.56,.499,3.571,3.488,.348],[-1.76,.02,.443,3.52,3.518,.35],[3.62,5.41,.376,3.455,3.537,.396]]){
  for(const [a,t,z]of [[f,g,.013],[h,k,.029]]){
   const x=Math.max(0,((l>3?.483:.509)-Math.min(a,t))/Math.abs(t-a))
   const p=a<t?x:0,q=a<t?1:1-x
   const length=Math.hypot(r-l,t-a)*(q-p)
   metal(l+(r-l)*(p+q)/2,a+(t-a)*(p+q)/2,z,length,.032,.015,0x83888b,0,0,Math.atan2(t-a,r-l))
  }
 }
 bar(-8.957,-5.338,2.806,2.901,-.002,.083)
 for(const [a,t]of [[1.257,1.336],[1.518,1.604]])bar(-8.943,-5.347,a,t,-.003,.251)
 for(const a of [.779,1.355,1.933])bar(2.416,3.633,a,a+.058,-.004,.086)
 // 下段の二条と外周の丸い部分。右端ほど低い。
 const tube=pieces(10,new T.CylinderGeometry(.5,.5,1,14))
 for(const [l,r,y,h]of [[-6.195,1.797,.349,.321],[3.291,5.49,.309,.301]]){
  const a=Math.atan2(h-y,r-l),len=Math.hypot(r-l,h-y)
  for(const [dy,ht]of [[0,.063],[.182,.09]])metal((l+r)/2,(y+h)/2+dy,.041,len,ht,.088,0x5f6368,0,0,a)
  tube((l+r)/2,(y+h)/2+.303,.074,.117,len,.117,0x858989,0,0,a-Math.PI/2)
 }
 for(const x of [-5.337,1.824])tube(x,1.854,.143,.127,3.759,.127,0x767a7e)
 // 左上の小さな張出しは断面の測定値に沿わせる。
 const s=new T.Shape()
 s.moveTo(0,2.347)
 for(const [y,z]of [[2.347,.357],[2.51,.364],[2.603,.343],[2.693,.292],[2.756,.213],[2.756,0]])s.lineTo(-z,y)
 s.closePath()
 pieces(10,new T.ExtrudeGeometry(s,{depth:.395,bevelEnabled:false}))(-9.604,0,0,1,1,1,0xb9bbb8,Math.PI/2)
 const fans=[]
 for(const [i,x,y,diam,top]of [[0,-9.665,[.614],.62,1.158],[1,-8.35,[.463,1.173],.6,1.551],[2,-6.892,[.584],.597,1.125]]){
  const [l,r,d]=units[i]
  body(l,r,b,top,.261,d,0x939997)
  fans.push([x,d,diam,y])
 }
 const [l,r,d]=units[3]
 body(-8.637,-7.831,1.551,1.99,.308,.643,0x818785)
 body(l,r,b,1.937,.132,.456,0x898f92)
 bar(l-.007,r+.003,1.937,2.064,.119,d,0x91999e)
 ports(fans)
}
