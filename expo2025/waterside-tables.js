// 256 水辺の西棟、2口の間。基準はevent-wallsの84。天板と座面は06OC95981A、95982A。
// 左から天板、窓側と通路側の椅子の中心・向き。列の両端が少しずれる。単位はm。
const sets=[
 [7.71,1.486,7.582,.94,-.23,7.83,2.088,.25],
 [9.054,1.473,9.012,.869,-.06,9.13,2.033,.13],
 [10.3,1.442,10.388,.862,.125,10.22,2.012,-.131],
 [11.493,1.412,11.512,.849,.04,11.414,1.986,-.15],
 [12.72,1.356,12.761,.769,.082,12.642,1.941,-.142]
]
export function tablesBlocked(x,z){
 if(x< -241.55||x> -237.01||z<121.75||z>129.01)return false
 x+=243.431496;z-=134.889445
 const u=.28496595*x-.95853374*z,d=.95853374*x+.28496595*z
 if(d<.26||d>2.63||u<6.94||u>13.44)return false
 for(const a of sets){
  if(Math.abs(u-a[0])>.64)continue
  if((u-a[0])**2+(d-a[1])**2<.567**2)return true
  for(let j=2;j<8;j+=3)if(Math.abs(u-a[j])<.376&&Math.abs(d-a[j+1])<.385)return true
 }
 return false
}
export function tableRow(face,quad,rail){
 const rim=0x969596,al=0x939595,edge=0x665e57,cloth=0x686666
 // 窓の腰に旧写真の席が残る範囲だけ。元の方立の間で止め、上段の掲示には掛けない。
 const left=6.044,w=(14.088-left)/8
 for(let j=1;j<=7;j++){
  const u=left+j*w+.029,v=u+w-.058
  const h=j===7?.93:.997
  const c=j%2?0x22242c:0x24252c
  quad([u,.128,.013],[v,.128,.013],[v,h,.013],[u,h,.013],c)
  quad([u,.128,.015],[v,.128,.015],[v,.228,.015],[u,.275,.015],0x303137)
 }
 // 中央のポスターの枠。印刷面は既設を残す。文字、価格は足さない。
 for(const [a,b,y,h] of [[6.11,6.984,.19,2.252],[7.134,7.98,1.041,2.21],[13.139,14.005,.933,2.312],[15.996,16.811,.194,2.26]]){
  const k=.022
  for(const x of [a,b])rail(x-k,x+k,y,h,0,.071,edge)
  for(const t of [y,h-k])rail(a+k,b-k,t,t+k,0,.071,rim)
 }
 function disc(u,d,y,h,r,n,c,t){
  const ring=(i,v)=>[u+r*Math.cos(i*2*Math.PI/n),v,d+r*Math.sin(i*2*Math.PI/n)]
  for(let j=0;j<n;j++){
   const a=ring(j,y),b=ring(j+1,y),p=ring(j,h),q=ring(j+1,h)
   quad(a,p,q,b,c)
   if(t)face([u,h,d],q,p,t)
  }
 }
 function chair(u,d,angle,sign){
  const c=Math.cos(angle)*sign,s=Math.sin(angle)*sign
  const p=(x,y,z)=>[u+x*c+z*s,y,d+z*c-x*s]
  function strip(x,v,y,Y,r,l,X=x,V=v){
   const q=(i,j,t)=>p((t?X:x)+i*r/2,t?Y:y,(t?V:v)+j*l/2)
   for(const i of [-1,1]){
    quad(q(i,-i,0),q(i,-i,1),q(i,i,1),q(i,i,0),al)
    quad(q(-i,-i,0),q(-i,-i,1),q(i,-i,1),q(i,-i,0),al)
   }
   quad(q(-1,-1,1),q(-1,1,1),q(1,1,1),q(1,-1,1),al)
  }
  for(const i of [-1,1]){
   strip(.242*i,.21,-.004,.623,.025,.026,.224*i,.154)
   strip(.242*i,-.241,-.004,.609,.025,.027,.224*i,-.177)
   strip(.224*i,-.177,.603,.794,.025,.026,.224*i,-.243)
   strip(.224*i,-.017,.609,.634,.028,.373)
  }
  const seat=(v,y,w)=>[p(-w,y,v),p(w,y,v)]
  const [a,b]=seat(-.181,.421,.219),[e,f]=seat(.201,.45,.219)
  const [k,l]=seat(-.239,.789,.219),[m,n]=seat(-.202,.555,.215)
  quad(a,e,f,b,cloth)
  quad(k,m,n,l,cloth)
  quad(k,l,p(.219,.808,-.239),p(-.219,.808,-.239),rim)
  quad(e,p(-.219,.424,.201),p(.219,.424,.201),f,rim)
 }
 for(const v of sets){
  const [x,z]=v
  disc(x,z,-.003,.028,.246,10,0x55575a,0x676669)
  disc(x,z,.028,.713,.047,8,0x858183)
  disc(x,z,.713,.751,.406,16,0xaaa9a6,0xc4c3bd)
  chair(v[2],v[3],v[4],1);chair(v[5],v[6],v[7],-1)
 }
}
