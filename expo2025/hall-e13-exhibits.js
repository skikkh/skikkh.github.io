// E13 の展示。2025年5月20〜25日の Craft x Tech の写真から、白い台・木枠・垂れ布・卓の位置と量感を起こす。
// 器・織物・小物は作品の複製ではなく、大きさと色、置き方だけを示す簡略な形。
import {F} from './hall-e13-kit.js'
import {along,crate,darkBox,floorY,frames,looms,monitor,pallets,plinthH,plinths,tables} from './hall-e13-plan.js'
import {cell} from './hall-e13-print.js'
const pine=0xdcc6a2,pineLight=0xe7d6b6,clothWhite=0xf6f4f0,plain=0xf5f3ef,post=.045
export function exhibits(k,prints,shade,mobile){
 const shadow=(a,b,w,d,r=0,y=floorY+.004)=>{
  const c=Math.cos(r),s=Math.sin(r),p=(i,j)=>[a+(c*w*i-s*d*j)/2,y,b+(s*w*i+c*d*j)/2],q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(e=>p(...e))
  const i=shade.pos.length/3;for(const [e,v] of q.entries()){shade.pos.push(...v);shade.uv.push(...[[-1,-1],[1,-1],[1,1],[-1,1]][e])}
  shade.ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 const steps=mobile?3:5
 // 白い台。床から少し浮いて見える細い影を下に残す。
 for(const [a,b,w,d] of plinths){k.box(a,floorY+.012,b,w,plinthH-.012,d,plain,F.wall);shadow(a,b,w*1.13,d*1.13)}
 {
  const [a,b]=plinths[0],y=floorY+plinthH
  k.pillow(a-.02,y+.012,b+.10,.95,.20,1.25,.062,0xe0bb74,F.lacquer,0,steps)
  k.pillow(a+.03,y+.215,b-.095,1.0,.21,.95,.062,0xe4c07b,F.lacquer,-.105,steps)
  shadow(a-.02,b+.10,1.04,1.34,0,y+.003);shadow(a-.02,b+.10,.88,1.18,0,y+.213)
  for(const [x,z] of [[-.34,-.44],[.30,-.44],[-.34,.62],[.30,.62]])k.box(a+x,y,b+z,.05,.014,.05,0x55493b,F.metal)
 }
 {
  const [a,b]=plinths[1],y=floorY+plinthH
  k.pillow(a,y+.010,b,.44,.20,.44,.052,0x34101a,F.lacquer,.12,steps)
  k.pillow(a+.02,y+.213,b-.03,.45,.25,.52,.052,0x3b131b,F.lacquer,-.10,steps)
  shadow(a,b,.52,.52,.12,y+.003)
 }
 // 木枠。細い角材を井桁に重ね、白い布を垂らし、低い卓を柱に渡す。
 for(const f of frames){
  const {t,n,m}=along(f),at=(s,o,y)=>[f.p[0]+t[0]*s+n[0]*o,y,f.p[1]+t[1]*s+n[1]*o],r=Math.atan2(t[1],t[0]),front=f.side||1
  for(const s of [0,m]){k.box(at(s,0)[0],floorY,at(s,0,0)[2],post,2.80,post,pine,F.wood,r,0);shadow(at(s,0)[0],at(s,0,0)[2],.15,.15,r)}
  const lift=2.655,beam=.046,seen=f.print===1||f.print===2?1:front
  k.beam(at(-.19,seen*beam,lift),at(m+.19,seen*beam,lift),post,post,pineLight,F.wood,1)
  // 布。柱の間に平らに下がり、裾に細い棒を通す。
  const half=f.cloth/2,mid=m/2,foot=f.deep?.36:.52,o=seen*(beam+.030),back=seen*(beam+.024),[u0,v0,u1,v1]=cell(f.print)
  const flip=(at(1,0,0)[0]-at(0,0,0)[0])*n[1]*seen-(at(1,0,0)[2]-at(0,0,0)[2])*n[0]*seen>0
  prints.quad(at(mid-half,o,foot),at(mid+half,o,foot),at(mid+half,o,lift+.02),at(mid-half,o,lift+.02),flip?[u1,v0,u0,v1]:[u0,v0,u1,v1])
  k.quad(at(mid-half,back,foot),at(mid+half,back,foot),at(mid+half,back,lift+.02),at(mid-half,back,lift+.02),clothWhite,F.cloth)
  k.tube(at(mid-half-.012,o,foot),at(mid+half+.012,o,foot),.009,.009,pineLight,F.wood,6,3)
  k.tube(at(mid-half,o,lift+.024),at(mid+half,o,lift+.024),.011,.011,clothWhite,F.cloth,6,3)
  if(!f.deep)continue
  const top=.585,d=f.side*f.deep,x=at(mid,d/2+f.side*.02,0)
  k.box(x[0],top-.028,x[2],m+.12,.028,f.deep,pineLight,F.wood,r,1)
  for(const s of [0,m]){
   const l=at(s,d,0);k.box(l[0],floorY,l[2],post,top-.028-floorY,post,pine,F.wood,r,0)
   k.beam(at(s,0,top-.062),at(s,d,top-.062),.026,.062,pine,F.wood,1);shadow(l[0],l[2],.15,.15,r)
  }
  for(const e of [f.side*.03,d])k.beam(at(0,e,top-.062),at(m,e,top-.062),.026,.056,pine,F.wood,1)
  shadow(x[0],x[2],m+.25,f.deep*1.25,r)
  // 卓上の小物。写真で輪郭だけ分かるものを無地で置く。
  const thing=(s,e,w,h,q,c,z=F.metal,turn=0)=>{const p=at(s,d*e,0);k.box(p[0],top,p[2],w,h,q,c,z,r+turn)}
  const pot=(s,e,R,Q,h,c)=>{const p=at(s,d*e,0);k.tube([p[0],top,p[2]],[p[0],top+h,p[2]],R,Q,c,F.metal,mobile?9:16,2)}
  if(f.print===1){
   thing(.30,.50,.10,.30,.10,0x7a5b34,F.wood);thing(.62,.55,.16,.09,.12,0xb6bfae,F.wall,.2)
   for(const [i,c] of [0x9b5a44,0x46382f,0x8d5141].entries())thing(1.04+(i-1)*.012,.50,.17-i*.02,.085,.15,c,F.wood,.15*i)
   pot(1.27,.35,.045,.055,.12,0x4d5a46)
  }else if(f.print===2){pot(.42,.55,.13,.145,.022,0xcfc7a8);pot(1.05,.5,.06,.075,.09,0x6a4a37)}
  else if(f.print===4)for(const [s,e,q,c] of [[.28,.45,.1,0xdfe3df],[.62,.55,-.15,0xb9c6ad],[.98,.45,.05,0xeae7df],[1.24,.6,.3,0xc9ced2]])thing(s,e,.21,.012,.29,c,F.wall,q)
 }
 for(const [a,b,w,d,r,h] of tables){
  const c=Math.cos(r),s=Math.sin(r),at=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  k.box(a,h-.028,b,w,.028,d,pineLight,F.wood,r,1);shadow(a,b,w*1.2,d*1.2,r)
  for(const x of [-1,1])for(const z of [-1,1]){const [p,q]=at(x*(w/2-.05),z*(d/2-.05));k.box(p,floorY,q,post,h-.028-floorY,post,pine,F.wood,r,0)}
  for(const z of [-1,1]){const p=at(-w/2+.05,z*(d/2-.05)),q=at(w/2-.05,z*(d/2-.05));k.beam([p[0],h-.06,p[1]],[q[0],h-.06,q[1]],.026,.06,pine,F.wood,1)}
  if(h>.5){k.tube([a+.06,h,b+.05],[a+.06,h+.17,b+.05],.12,.15,0x5b3427,F.metal,mobile?9:18,2);k.tube([a-.22,h,b-.24],[a-.22,h+.018,b-.24],.10,.115,0xd8d3c4,F.wall,mobile?9:18,2)}
  else for(const [x,z,q,g,t] of [[-.10,-.30,.22,.05,0xcdd2cf],[.08,.02,.18,.09,0x7d8c86],[-.06,.32,.24,.03,0xe6e1d6]]){const [p,o]=at(x,z);k.box(p,h,o,q,g,.17,t,F.wall,r+x)}
 }
 // 白い木箱と、差し込んだ巻布
 {
  const [a,b,w,d,r,h]=crate,c=Math.cos(r),s=Math.sin(r),at=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  for(let i=0;i<4;i++){const y=floorY+.02+i*.103;for(const z of [-1,1]){const [p,q]=at(0,z*d/2);k.box(p,y,q,w,.078,.014,0xe9e1d2,F.wood,r,1)}for(const x of [-1,1]){const [p,q]=at(x*w/2,0);k.box(p,y,q,.014,.078,d,0xe9e1d2,F.wood,r,1)}}
  for(const x of [-1,1])for(const z of [-1,1]){const [p,q]=at(x*(w/2-.03),z*(d/2-.03));k.box(p,floorY,q,.035,h,.035,0xddd3c1,F.wood,r,0)}
  k.box(a,floorY+.03,b,w-.03,.02,d-.03,0xcfc4b0,F.wood,r,1)
  for(let i=0;i<5;i++){const [p,q]=at(-.12+(i%2)*.10,-.22+i*.11),[P,Q]=at(.10+(i%2)*.10,-.20+i*.11);k.tube([p,h-.01,q],[P,h+.10,Q],.040,.040,[0x2c3140,0x4a4f5c,0x232733,0x5c5650,0x303848][i],F.cloth,mobile?7:12,3)}
  shadow(a,b,w*1.35,d*1.3,r)
 }
 // 低い荷台。窓際には背の高い椅子が二脚。
 for(const [i,[a,b,w,d,r,h]] of pallets.entries()){
  const c=Math.cos(r),s=Math.sin(r),at=(x,z)=>[a+x*c-z*s,b+x*s+z*c],n=i?11:6
  for(let j=0;j<n;j++){const [p,q]=at(0,-d/2+(j+.5)*d/n);k.box(p,h-.022,q,w,.022,d/n-.022,0xcfae7d,F.wood,r,1)}
  for(const x of [-1,0,1]){const [p,q]=at(x*(w/2-.05),0);k.box(p,floorY,q,.09,h-.022-floorY,d,0xb99567,F.wood,r,1)}
  shadow(a,b,w*1.14,d*1.12,r)
  if(!i){k.pillow(a,h,b,.62,.13,.56,.055,0x7e8078,F.cloth,r+.12,mobile?2:3);continue}
  for(const [z,t] of [[-.42,0x2a3348],[.42,0x34302c]]){
   const [p,q]=at(.02,z),y=h,R=r+(z>0?.12:-.08),e=Math.cos(R),f=Math.sin(R),g=(x,o)=>[p+x*e-o*f,q+x*f+o*e]
   for(const x of [-.19,.19])for(const o of [-.18,.18]){const l=g(x,o);k.box(l[0],y,l[1],.028,x>0?.83:.43,.028,t,F.wood,R,0)}
   const seat=g(0,0);k.box(seat[0],y+.41,seat[1],.42,.032,.42,t,F.wood,R,1)
   for(const v of [.60,.76]){const l=g(.19,0);k.box(l[0],y+v,l[1],.022,.07,.36,t,F.wood,R,1)}
   for(const o of [-.18,.18]){const A=g(-.19,o),B=g(.19,o);k.beam([A[0],y+.18,A[1]],[B[0],y+.18,B[1]],.02,.02,t,F.wood,1)}
   shadow(p,q,.55,.55,R,h+.003)
  }
 }
 // 黒い古材の箱
 {
  const [a,b,w,d,r,h]=darkBox
  k.box(a,floorY,b,w,h-.05,d,0x4a4038,F.board,r);k.box(a,floorY+h-.05,b,w+.08,.05,d+.08,0x2f2923,F.board,r);shadow(a,b,w*1.2,d*1.25,r)
 }
 // 消灯した画面と、足元に置いたヘッドホン
 {
  const [a,b,r]=monitor,c=Math.cos(r),s=Math.sin(r),at=(x,z)=>[a+x*c-z*s,b+x*s+z*c]
  const [p,q]=at(0,.06);k.box(p,1.22,q,1.12,.65,.045,0x17181b,F.metal,r)
  const g=[-.545,.545].map(x=>at(x,.085));k.quad([g[0][0],1.235,g[0][1]],[g[1][0],1.235,g[1][1]],[g[1][0],1.855,g[1][1]],[g[0][0],1.855,g[0][1]],0x202329,F.screen)
  k.tube([a,floorY,b],[a,1.62,b],.021,.021,0xe9e8e5,F.metal,10);k.tube([a,floorY,b],[a,floorY+.022,b],.24,.23,0xe9e8e5,F.metal,mobile?14:24,2);shadow(a,b,.68,.68)
  const [x,z]=at(-.06,.42);for(const e of [-1,1])k.tube([x+e*.075*c,floorY,z+e*.075*s],[x+e*.075*c,floorY+.045,z+e*.075*s],.042,.038,0x1d1d20,F.metal,10,2)
  for(let i=0;i<6;i++){const A=Math.PI*i/6,B=Math.PI*(i+1)/6,o=v=>[x+Math.cos(v)*.082*c-Math.sin(v)*.10*s,floorY+.03,z+Math.cos(v)*.082*s+Math.sin(v)*.10*c];k.beam(o(A),o(B),.018,.012,0x1d1d20,F.metal)}
 }
 // 織物の枠。低い横木と、上の横木に掛けた布。
 for(const [i,l] of looms.entries()){
  const box=l.length===4,top=box?2.6:2.35,edges=box?[[0,1],[1,2],[2,3],[3,0]]:[[0,1]]
  for(const [a,b] of l){k.box(a,floorY,b,post,top-floorY+.06,post,pine,F.wood,0,0);shadow(a,b,.15,.15)}
  for(const [p,q] of edges){
   const [a,b]=l[p],[A,B]=l[q],m=Math.hypot(A-a,B-b),x=(A-a)/m*.10,z=(B-b)/m*.10
   k.beam([a-x,top,b-z],[A+x,top,B+z],.036,.045,pineLight,F.wood,1);k.beam([a,.21,b],[A,.21,B],.032,.040,pineLight,F.wood,1)
  }
  if(!box)for(const [a,b] of l)k.box(a,floorY,b,.42,.045,.05,pine,F.wood,Math.atan2(l[1][1]-l[0][1],l[1][0]-l[0][0])+Math.PI/2,1)
  // 掛け布は横木の前後に垂れる。[辺の始まり,終わり,裾,色,地紋]
  const [a,b]=l[0],[A,B]=l[1],m=Math.hypot(A-a,B-b),t=[(A-a)/m,(B-b)/m],n=[-t[1],t[0]]
  const drapes=[
   [[.07,.50,1.42,0x323b5c,2],[.53,1.54,1.36,0xcba472,2]],
   [[.08,.80,1.52,0xe9dcc4,1],[.84,1.54,1.46,0xe0bf92,1]],
   [[.10,.98,.95,0xe4e6e8,0]],
   [[.08,.90,1.05,0xdedfe0,0]]
  ][i]
  for(const [s,S,foot,c,g] of drapes)for(const [o,y] of [[.030,foot],[-.030,foot+.22]]){
   const p=[a+t[0]*s+n[0]*o,b+t[1]*s+n[1]*o],q=[a+t[0]*S+n[0]*o,b+t[1]*S+n[1]*o]
   k.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],top+.026,q[1]],[p[0],top+.026,p[1]],c,F.lattice,g)
   if(o>0){const P=[a+t[0]*s-n[0]*o,b+t[1]*s-n[1]*o],Q=[a+t[0]*S-n[0]*o,b+t[1]*S-n[1]*o];k.quad([p[0],top+.026,p[1]],[q[0],top+.026,q[1]],[Q[0],top+.026,Q[1]],[P[0],top+.026,P[1]],c,F.lattice,g)}
  }
 }
}
// 灯具を向ける先
export function targets(){
 const list=[...plinths,...tables,...pallets,crate,darkBox,monitor].map(([a,b])=>[a,b])
 for(const f of frames)list.push([(f.p[0]+f.q[0])/2,(f.p[1]+f.q[1])/2])
 for(const l of looms)list.push([(l[0][0]+l[1][0])/2,(l[0][1]+l[1][1])/2])
 return list
}
