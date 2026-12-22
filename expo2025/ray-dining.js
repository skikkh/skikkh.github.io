// E12 二階 LOUNGE & DINING。乃村工藝社の竣工写真1〜3、出店者の2025年4月の内覧写真、設計側の２階平面、点群の測点から組む。
// 位置は建物の軸 (a,b)。a は海側、b は広場側へ正。読み取れない寸法は写真の比からの近似で、実測値ではない。
import {upper as h,bar,benches,booths,buffet,columns,furniture,displayRow,displaySill,displayHead,limit,local,plan,reception,room,rug,rugNorth,seaAt,terraceAt,terraceEdge,wallEast,wallNorth} from './ray-plan.js'
import {rounded} from './ray-fittings.js'
import {rayCounters} from './ray-counters.js'
import {rayGlass} from './ray-front.js'
import {attachDetail} from './detail-assets.js'
import * as T from './lib/three.module.min.js'
const oak=0xd2ae84,steel=0x26262a,white=0xe9e9e5,ash=0xc4bbad,moss=0xc8c4ae,walnut=0x4b3027,amber=0xffb058
function diningSeats(part){
 const {chairs}=furniture()
 const build=(type,title)=>part(title,chairs.filter(q=>q[3]===type).map(([a,b,r])=>[a,h+.009,b,r]),1,true)
 // 後ろへ傾く角材の枠に、幅5cmほどの黒い帯を平編みにした椅子。脚は前後とも外へ開く。
 const seat=build(0,'木枠と革帯の椅子'),strap=0x26262b
 for(const s of [-1,1]){
  seat.beam([.232*s,0,.275],[.232*s,.40,.185],.034,.045,oak,16)
  seat.beam([.232*s,.38,.190],[.232*s,.80,.305],.034,.043,oak,16)
  seat.beam([.232*s,0,-.262],[.232*s,.425,-.196],.034,.042,oak,16)
  seat.beam([.232*s,.418,-.235],[.232*s,.388,.21],.030,.046,oak,16)
 }
 seat.beam([-.22,.414,-.205],[.22,.414,-.205],.04,.036,oak,16)
 seat.beam([-.22,.392,.182],[.22,.392,.182],.04,.036,oak,16)
 seat.beam([-.22,.772,.297],[.22,.772,.297],.026,.03,oak,16)
 const P=(x,y,z,s,t)=>[x,y,z,t,2.625+s*.75]
 seat.quad(P(-.215,.446,-.222,0,0),P(.215,.446,-.222,1,0),P(.215,.417,.196,1,1),P(-.215,.417,.196,0,1),strap,3)
 seat.quad(P(-.215,.452,.195,0,0),P(.215,.452,.195,1,0),P(.215,.79,.290,1,.75),P(-.215,.79,.290,0,.75),strap,3)
 // 枠を巻いて裏へ回る帯。帯の間には木部が見える。
 for(let i=0;i<9;i++){
  const x=(i-4)*.0478
  if(i%2===0)seat.beam([x,.775,.297],[x,.797,.302],.040,.036,strap)
  seat.beam([x,.448,-.214],[x,.392,-.226],.040,.010,strap)
 }
 for(let i=0;i<6;i++)for(const s of [-1,1]){
  const t=(i+.5)/6,y=.47+.30*t,z=.215+.082*t
  seat.beam([s*.232,y-.021,z-.006],[s*.232,y+.021,z+.006],.041,.052,strap)
 }
 for(let i=0;i<7;i++)for(const s of [-1,1]){
  const t=(i+.5)/7,z=-.18+.35*t
  seat.box(s*.232,.420-.03*t,z,.040,.055,.036,strap)
 }
 seat.finish()
 const round=build(1,'窓際とブースの丸い編み椅子'),cane=0x4f4841
 for(const x of [-.19,.19])for(const z of [-.17,.17])round.beam([x*1.12,0,z*1.12],[x,.40,z],.026,.026,steel,4)
 round.box(0,.437,-.015,.36,.055,.37,0x6e6b69,2)
 const p=(i,k,r)=>{
  const q=-.48+4.1*i/14,t=.5+.5*Math.sin(q)
  return [(r+.034*k)*Math.cos(q),.30+k*(.32+.20*t),(r+.034*k)*Math.sin(q)-.012,2.0+k*(.32+.20*t),2.625+.75*i/14]
 }
 for(let i=0;i<14;i++){
  for(const r of [.262,.281])round.quad(p(i,0,r),p(i+1,0,r),p(i+1,1,r),p(i,1,r),cane,3)
  round.quad(p(i,1,.255),p(i+1,1,.255),p(i+1,1,.292),p(i,1,.292),0x5f574e,3)
 }
 round.finish()
 // 焦茶の布張りの背、黄土色の座、木の脚と足掛け。
 const stool=build(5,'バーの背付き椅子')
 for(const s of [-1,1]){
  stool.beam([.215*s,0,.225],[.185*s,.70,.175],.033,.038,0xa8683c,16)
  stool.beam([.215*s,0,-.225],[.185*s,.70,-.18],.033,.038,0xa8683c,16)
  stool.box(.205*s,.30,0,.022,.028,.41,0xa8683c,16)
 }
 for(const z of [-.208,.208])stool.box(0,z<0?.26:.38,z,.40,.03,.022,0xa8683c,16)
 stool.box(0,.735,0,.43,.085,.42,0xb98b4c,2)
 for(let i=0;i<4;i++){
  const q=(j,y,d)=>{const x=(j-2)/4;return [x*.42,y,.185+.12*(y-.74)-.16*x*x+d,.9]}
  for(const d of [0,.05])stool.quad(q(i,.74,d),q(i+1,.74,d),q(i+1,1.10,d),q(i,1.10,d),d?0x4b443f:0x57504a,2)
  stool.quad(q(i,1.10,0),q(i+1,1.10,0),q(i+1,1.10,.05),q(i,1.10,.05),0x57504a,2)
 }
 for(const x of [-.21,.21])stool.box(x,.92,.177,.012,.36,.05,0x4b443f,2)
 stool.finish()
}
// 受付。入口に近い北端ほど切欠きが高く薄い。並ぶ瓶は一本ずつ立体にする。
function front(part,f){
 const [a,A,b,B]=reception,{quad,box,wall,slab}=f
 const outer=rounded(a,A,b,B,.22,4),y=h
 slab(rounded(a-.05,A+.05,b-.05,B+.05,.25,4),y+1.035,y+1.075,0x15151a,13,0x101014,13)
 const foot=rounded(a+.07,A-.07,b+.07,B-.07,.18,4);wall([...foot,foot[0]],y,y+.10,0x33221c,1)
 wall([...foot.map(q=>[q[0],q[1]]),foot[0]],y+.098,y+.112,amber,5)
 // 東面以外は一枚の化粧板。切欠きのある東面だけ高さを変えた帯で組む。
 const south=b+.26,north=b+2.66
 const rest=[...outer,outer[0]]
 for(let i=1;i<rest.length;i++){
  const [x,z]=rest[i-1],[X,Z]=rest[i]
  if(Math.abs(x-a)<.001&&Math.abs(X-a)<.001)continue
  quad([x,y+.11,z],[X,y+.11,Z],[X,y+1.035,Z],[x,y+1.035,z],walnut,16)
 }
 for(const [z,Z] of [[b+.22,south],[north,B-.22]])quad([a,y+.11,z],[a,y+.11,Z],[a,y+1.035,Z],[a,y+1.035,z],walnut,16)
 const n=24,deep=.17
 for(let i=0;i<n;i++){
  const t=i/n,q=(i+1)/n,z=south+(north-south)*t,Z=south+(north-south)*q,l=y+displaySill(t),L=y+displaySill(q),u=y+displayHead(t),U=y+displayHead(q)
  quad([a,y+.11,z],[a,y+.11,Z],[a,L,Z],[a,l,z],walnut,16)
  quad([a,u,z],[a,U,Z],[a,y+1.035,Z],[a,y+1.035,z],walnut,16)
  quad([a,l,z],[a,L,Z],[a+deep,L,Z],[a+deep,l,z],0xb9773f,16)
  quad([a,u,z],[a,U,Z],[a+deep,U,Z],[a+deep,u,z],0x6b412c,16)
  quad([a+deep,l,z],[a+deep,L,Z],[a+deep,U,Z],[a+deep,u,z],0xe08d3e,5)
 }
 for(const [t,z] of [[0,south],[1,north]])quad([a,y+displaySill(t),z],[a+deep,y+displaySill(t),z],[a+deep,y+displayHead(t),z],[a,y+displayHead(t),z],0x8a5733,16)
 const bottles=part('受付台の瓶',displayRow(),1,true)
 const profile=[[0,.029],[.012,.031],[.06,.027],[.118,.031],[.138,.029],[.172,.014],[.186,.013],[.194,.015],[.198,.011]]
 for(let j=1;j<profile.length;j++){
  const p=(i,k)=>[profile[k][1]*Math.cos(i*Math.PI/4),profile[k][0],profile[k][1]*Math.sin(i*Math.PI/4)]
  for(let i=0;i<8;i++)bottles.quad(p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j),0x2f6a45,12)
 }
 bottles.finish()
 // 会計の端末。内覧時の写真で天板の奥に3台並ぶ。画面の内容は再現しない。
 for(const z of [11.75,12.6,13.35]){box(9.80,h+1.09,z,.22,.03,.24,steel,4);f.beam([9.82,h+1.09,z],[9.80,h+1.25,z],.05,.04,steel,4);f.beam([9.84,h+1.20,z],[9.74,h+1.38,z],.31,.02,0x1b1b1f,7)}
}
// 縦リブの腰と黒い天板のバー、銀色の格子棚。棚の瓶や食器は開業後の運用品なので置かない。
function barCounter({quad,box,wall,slab}){
 const [a,A,b,B]=bar,path=rounded(a+.12,A-.12,b+.12,B-.12,.34,6),y=h
 let rest=0
 const ring=[...path,path[0]],ribs=[]
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[X,Z]=ring[i],m=Math.hypot(X-x,Z-z)
  for(;rest<m;rest+=.088)ribs.push([x+(X-x)*rest/m,z+(Z-z)*rest/m])
  rest-=m
 }
 for(let i=0;i<ribs.length;i++){
  const [x,z]=ribs[i],[X,Z]=ribs[(i+1)%ribs.length],m=Math.hypot(X-x,Z-z)||1,n=[(Z-z)/m*.026,-(X-x)/m*.026]
  const M=[(x+X)/2+n[0],(z+Z)/2+n[1]]
  quad([x,y+.10,z,.78],[...[M[0],y+.10,M[1]],1.04],[M[0],y+.93,M[1],1.04],[x,y+.93,z,.78],0x6d3324,2)
  quad([M[0],y+.10,M[1],1.04],[X,y+.10,Z,.78],[X,y+.93,Z,.78],[M[0],y+.93,M[1],1.04],0x632c20,2)
 }
 const foot=rounded(a+.2,A-.2,b+.2,B-.2,.3,6);wall([...foot,foot[0]],y,y+.10,0x3a1f18,1)
 wall([...path,path[0]].map(([x,z])=>[x+(x>8.3?-.03:.03),z+(z>7.5?-.03:.03)]),y+.93,y+.985,0xffa44a,5)
 const out=rounded(a-.03,A+.03,b-.03,B+.03,.42,6),inn=rounded(a+.72,A-.72,b+.60,B-.60,.12,6)
 for(let i=0;i<out.length;i++){
  const j=(i+1)%out.length,[x,z]=out[i],[X,Z]=out[j],[p,q]=inn[i],[P,Q]=inn[j]
  quad([x,y+1.035,z],[X,y+1.035,Z],[P,y+1.035,Q],[p,y+1.035,q],0x141418,13)
  quad([x,y+.985,z],[X,y+.985,Z],[P,y+.985,Q],[p,y+.985,q],0x202024,13)
  quad([x,y+.985,z],[X,y+.985,Z],[X,y+1.035,Z],[x,y+1.035,z],0x101013,13)
  quad([p,y,q],[P,y,Q],[P,y+1.035,Q],[p,y+1.035,q],0x9a9a98,4)
 }
 const l=6.95,r=9.72,s=6.98,t=8.12,silver=0xb9bbbc
 for(const x of [l,(l+r)/2,r])for(const z of [s,t])box(x,y+1.68,z,.034,1.30,.034,silver,4)
 for(const [e,w] of [[2.32,.03],[2.10,.022],[1.86,.03]]){
  for(const z of [s,t])box((l+r)/2,y+e,z,r-l+.03,w,.028,silver,4)
  for(const x of [l,(l+r)/2,r])box(x,y+e,(s+t)/2,.028,w,t-s,silver,4)
  if(e>2)for(const z of [s+.17,s+.34])box((l+r)/2,y+e,z,r-l,.012,.012,silver,4)
 }
 for(let i=0;i<30;i++)box(l+.05+i*.092,y+2.10,s+.17,.010,.010,.34,silver,4)
 box((l+r)/2,y+1.865,s+.17,r-l,.018,.34,0x8c8f90,4)
 box((l+r)/2-.35,y+1.26,s,r-l-.75,.42,.022,0xe6ebee)
}
// 料理の台。上の料理は日と時間で替わるため、台・皿棚の照明・飛沫よけの枠だけを常設とする。
function buffetTables({box,slab,wall,beam}){
 const wood=0xc3a07c,stone=0xa09c96,y=h
 for(const [i,[a,A,b,B]] of buffet.entries()){
  const r=i===0?.24:.10,o=rounded(a,A,b,B,r,3),n=rounded(a+.07,A-.07,b+.07,B-.07,r,3)
  wall([...n,n[0]],y+.09,y+.86,wood,16)
  const k=rounded(a+.13,A-.13,b+.13,B-.13,r,3);wall([...k,k[0]],y,y+.09,0x38332f)
  slab(o,y+.86,y+.905,stone,17,0x8f8b86,17)
 }
 const [a,A,b,B]=buffet[0]
 for(const [x,s] of [[a+.055,-1],[A-.055,1]]){
  box(x,y+.60,(b+B)/2,.03,.30,B-b-.95,0xffd9a0,5)
  box(x+s*.012,y+.44,(b+B)/2,.05,.022,B-b-.90,wood,16)
  for(let i=0;i<5;i++)box(x+s*.012,y+.60,b+.5+i*(B-b-1)/4,.045,.31,.028,wood,16)
 }
 for(const x of [a+.32,A-.32]){
  for(const z of [b+.62,(b+B)/2,B-.3])box(x,y+1.16,z,.030,.52,.030,0x3b3d41,4)
  box(x,y+1.42,(b+B)/2+.16,.034,.034,B-b-.90,0x3b3d41,4)
 }
 // L字の台の南側、黒い笠木の付く乳白の衝立。右端と壁際の台に黒い給茶・珈琲の機械。
 box(7.8,y+1.15,-2.80,4.95,.48,.03,0xe9edef);box(7.8,y+1.405,-2.80,5.0,.035,.05,steel,4)
 for(const [x,z] of [[6.75,-2.42],[9.72,-2.42],[4.84,-.70]]){box(x,y+1.23,z,.36,.65,.42,0x18191c,4);box(x,y+1.33,z+.215,.25,.26,.012,0x33363b,7)}
}
function tables({box,beam}){
 for(const [a,b,w,d,r,k] of furniture().tables){
  const c=Math.cos(r),s=Math.sin(r),at=(x,z)=>[a+c*x-s*z,b+s*x+c*z]
  const item=(x,y,z,W,H,D,t,m)=>{const [X,Z]=at(x,z);box(X,h+y,Z,W,H,D,t,m,r)}
  if(k===0){
   // 三枚継ぎの木目天板。継ぎ目は写真1の細い線だけにする。
   for(const j of [-1,0,1])item(j*w/3,.718,0,w/3-.003,.034,d,0xc9ab89,16)
   for(const x of [-w/2+.62,0,w/2-.62])pedestal(item,x,0,.82,.62)
  }else if(k===1){
   if(d>w){box(a,h+.718,b,w,.034,d,0xc9ab89,16);const n=d>3?[-1.3,0,1.3]:d>1.3?[-.42,.42]:[0];for(const z of n)pedestal(item,0,z,.60,.60)}
   else{box(a,h+.718,b,w,.034,d,0xc9ab89,16);for(const x of w>1.3?[-.42,.42]:[0])pedestal(item,x,0,.60,.60)}
  }else{
   box(a,h+.722,b,w,.028,d,k===2?0x5d5e62:0x4f4b48,17,r);pedestal(item,0,0,Math.min(w,.62),Math.min(d,.62))
  }
 }
}
function pedestal(item,x,z,w,d){
 item(x,.368,z,.052,.70,.052,steel,4)
 item(x,.030,z,w,.026,.046,steel,4);item(x,.030,z,.046,.026,d,steel,4)
}
// 縦畝の張地。折線を畝の幅で割り直し、一本ずつ丸みを付ける。畝の向きは進行方向の右を室内側とする。
function tuft(quad,path,low,high,color,lean=0){
 const pts=[];let rest=0
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i],m=Math.hypot(X-x,Z-z)
  for(;rest<m;rest+=.118)pts.push([x+(X-x)*rest/m,z+(Z-z)*rest/m])
  rest-=m
 }
 pts.push(path[path.length-1])
 const normal=i=>{const [x,z]=pts[Math.max(0,i-1)],[X,Z]=pts[Math.min(pts.length-1,i+1)],m=Math.hypot(X-x,Z-z)||1;return [(Z-z)/m,-(X-x)/m]}
 for(let i=1;i<pts.length;i++){
  const A=pts[i-1],B=pts[i],n=normal(i-1),N=normal(i)
  const q=(k,y,e)=>{const t=k/3,g=[.012,.046,.046,.012][k]*e-lean*(y-low);return [A[0]+(B[0]-A[0])*t+(n[0]+(N[0]-n[0])*t)*g,h+y,A[1]+(B[1]-A[1])*t+(n[1]+(N[1]-n[1])*t)*g,[.62,1.08,1.08,.62][k]]}
  for(let k=0;k<3;k++){
   quad(q(k,low,1),q(k+1,low,1),q(k+1,high-.03,1),q(k,high-.03,1),color,2)
   quad(q(k,high-.03,1),q(k+1,high-.03,1),q(k+1,high,.2),q(k,high,.2),color,2)
  }
  const back=(a,n)=>[a[0]-n[0]*.10,h+high,a[1]-n[1]*.10,1.05]
  quad(q(0,high,.2),q(3,high,.2),back(B,N),back(A,n),color,2)
 }
}
// M(s,d) は長手 s と室内側への奥行き d を建物の軸へ移す。端は写真1のとおり張地が丸く回り込む。
function bench(f,drape,M,length,parts,{ledge=.24,depth=.77,color=moss,flip=false,screen=true,high=.98}={}){
 const {quad}=f,Q=(s,y,d,t,k)=>{const [a,b]=M(s,d);return [a,h+y,b,t,k].slice(0,t===undefined?3:5)}
 const block=(s,S,y,Y,d,D,c,k)=>{
  const p=(i,j,l)=>Q(i?S:s,j?Y:y,l?D:d)
  quad(p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0),c,k);quad(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),c,k)
  quad(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),c,k);quad(p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0),c,k)
  quad(p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1),c,k);quad(p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1),c,k)
 }
 block(0,length,0,.90,0,ledge-.06,ash,16);block(-.01,length+.01,.90,.935,-.012,ledge+.01,ash,16)
 for(const [s,S] of parts){
  block(s,s+.045,0,.90,ledge-.06,depth,ash,16);block(S-.045,S,0,.90,ledge-.06,depth,ash,16)
  const e=.10,r=.22,p=[[s+.045+e-.05,depth-.05]]
  for(let i=0;i<=4;i++){const q=i/4*Math.PI/2;p.push([s+e+r-r*Math.cos(q),ledge+e+r-r*Math.sin(q)])}
  for(let i=0;i<=4;i++){const q=i/4*Math.PI/2;p.push([S-e-r+r*Math.sin(q),ledge+e+r-r*Math.cos(q)])}
  p.push([S-.045-e+.05,depth-.05])
  const path=p.map(([x,d])=>M(x,d));tuft(quad,flip?path.reverse():path,.40,high,color,.05)
  block(s+.05,S-.05,.10,.36,ledge+.06,depth-.03,color,2);block(s+.05,S-.05,.36,.445,ledge+.06,depth+.01,0xd3cfba,2)
  block(s+.05,S-.05,0,.10,ledge+.06,depth-.10,0x3b3834)
 }
 if(!screen)return
 for(const [s,S] of parts){
  const l=s+.52,L=S-.42,n=Math.round((L-l)/.075),mid=ledge*.42
  block(l-.03,L+.03,1.385,1.41,mid-.022,mid+.022,steel,4)
  for(const x of [l,(l+L)/2,L])block(x-.008,x+.008,.935,1.39,mid-.01,mid+.01,0xcfd0cc,4)
  for(let i=0;i<n;i++){
   const d=j=>mid+.016*Math.cos(j*Math.PI),a=l+(L-l)*i/n,b=l+(L-l)*(i+1)/n
   drape.quad(Q(a,.955,d(i),i%2?.72:1.08,2),Q(b,.955,d(i+1),i%2?1.08:.72,2),Q(b,1.385,d(i+1),i%2?1.08:.72,2),Q(a,1.385,d(i),i%2?.72:1.08,2),0xf4f3ec,2)
   drape.quad(Q(a,.955,d(i+1),1,2),Q(b,.955,d(i),1,2),Q(b,1.385,d(i),1,2),Q(a,1.385,d(i+1),1,2),0xffffff,2)
  }
 }
}
function lamps(part,list){
 const lamp=part('布笠の卓上灯',list.map(([a,b])=>[a,h+.935,b,0]),1,true)
 const ring=(r,R,y,Y,t,k)=>{for(let i=0;i<12;i++){const p=(j,q,e)=>[q*Math.cos(j*Math.PI/6),e,q*Math.sin(j*Math.PI/6)];lamp.quad(p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y),t,k)}}
 ring(.055,.055,0,.018,0xb08d4f,4);ring(.001,.055,.018,.018,0xb08d4f,4)
 ring(.026,.058,.018,.055,0xcfd6cf,12);ring(.058,.022,.055,.105,0xcfd6cf,12);ring(.011,.011,.105,.16,0xb08d4f,4)
 ring(.150,.150,.150,.335,0xffdf9f,5);ring(.001,.146,.32,.32,0xfff0c8,5);ring(.001,.146,.165,.165,0xfff0c8,5)
 lamp.finish()
}
function seating(part,f){
 const drape=part('長椅子の白い透け布',null,.49,true),list=[]
 const half=5.1,long=10.06,two=[[0,half-.05],[half+.05,long]]
 bench(f,drape,(s,d)=>[11.95+d,-2.86+s],long,two,{ledge:.24,depth:.77})
 bench(f,drape,(s,d)=>[17.28+d,-2.86+s],long,two,{ledge:.31,depth:.82})
 bench(f,drape,(s,d)=>[17.28-d,-2.86+s],long,two,{ledge:.31,depth:.83,flip:true,screen:false})
 bench(f,drape,(s,d)=>[17.78+s,8.95+d],5.69,[[0,5.69]],{ledge:.22,depth:.67,flip:true})
 bench(f,drape,(s,d)=>[11.83+s,8.95+d],5.17,[[0,5.17]],{ledge:.22,depth:.67,flip:true})
 for(const a of [12.06,17.28])for(const b of [-2.62,2.24,7.0])list.push([a,b])
 for(const a of [18.0,23.25,12.05,16.78])list.push([a,9.05])
 // 海側の先端の席と、南の低い荷台。
 bench(f,drape,(s,d)=>[27.2-d,.1+s],3.5,[[0,3.5]],{ledge:.18,depth:.80,flip:true,screen:false,high:.82})
 const [a,A,b,B]=benches[5],m=(b+B)/2
 f.box((a+A)/2,h+.45,m,A-a,.90,B-b,ash,16);f.box((a+A)/2,h+.918,m,A-a+.03,.035,B-b+.03,ash,16)
 f.box((a+A)/2,h+1.40,m,1.02,.026,.045,steel,4)
 for(const x of [-.5,.5])f.box((a+A)/2+x,h+1.17,m,.018,.45,.02,steel,4)
 for(let i=0;i<14;i++){const x=(a+A)/2-.5+i/14,e=j=>m+.016*Math.cos(j*Math.PI);drape.quad([x,h+.94,e(i),i%2?.72:1.08,2],[x+1/14,h+.94,e(i+1),i%2?1.08:.72,2],[x+1/14,h+1.39,e(i+1),i%2?1.08:.72,2],[x,h+1.39,e(i),i%2?.72:1.08,2],0xf4f3ec,2)
  drape.quad([x,h+.94,e(i+1),1],[x+1/14,h+.94,e(i),1],[x+1/14,h+1.39,e(i),1],[x,h+1.39,e(i+1),1],0xffffff,2)}
 list.push([a+.2,m],[A-.2,m])
 lamps(part,list);drape.finish()
 // ブース。三方を囲む長椅子と厚い袖壁。写真2の右端で茶の張地と暗い卓が紗越しに見える。
 for(const [w,e] of booths){
  const p=[[e+.10,12.35],[e+.10,13.72],[e+.36,14.0],[w-.36,14.0],[w-.10,13.72],[w-.10,12.35]]
  tuft(f.quad,p,.40,.98,0x8d7459,.04)
  f.box((w+e)/2,h+.24,13.80,w-e-.24,.40,.44,0x856c53,2)
  for(const x of [e+.30,w-.30])f.box(x,h+.24,13.05,.40,.40,1.30,0x856c53,2)
 }
 for(const [e,w] of [[18.46,19.05],[14.3,14.9]]){f.box((e+w)/2,h+.70,13.22,w-e,1.40,1.96,ash,16);f.box((e+w)/2,h+1.41,13.22,w-e+.03,.03,1.99,steel,4)}
 f.box(22.53,h+.55,13.22,.12,1.10,1.9,ash,16)
}
// 受付とブースの間の黒い紗。枠は黒、布は縦ひだで奥が透ける。
function gauze(part,{box}){
 const cloth=part('受付脇の黒い紗',null,.49,true),a=10.77
 box(a,h+.03,12.7,.09,.06,2.86,steel,4);box(a,h+2.14,12.7,.09,.06,2.86,steel,4)
 for(const b of [11.30,14.10])box(a,h+1.08,b,.09,2.16,.06,steel,4)
 for(let i=0;i<34;i++){
  const b=11.33+i*.0806,p=(z,y,k)=>[a+.024*Math.cos(k*2.2),y,z,.7+.3*Math.cos(k*2.2),2]
  cloth.quad(p(b,h+.06,i),p(b+.0806,h+.06,i+1),p(b+.0806,h+2.11,i+1),p(b,h+2.11,i),0x24242a,2)
  for(const e of [-.05,.05])cloth.quad(...[p(b,h+.06,i+1),p(b+.0806,h+.06,i),p(b+.0806,h+2.11,i),p(b,h+2.11,i+1)].map(([x,...q])=>[x+e,...q]),0x1d1d22,2)
 }
 cloth.finish()
}
// 東の壁。石柄の板と白熱色の二本の瓶、濃灰のひだ幕、厨房への扉、便所側の開口。
function eastWall({quad,box,beam,tube}){
 const a=wallEast,top=8.39,stone=0x9b9ba0
 const face=(b,B,y,Y,t,k,d=0)=>quad([a+d,y,b],[a+d,y,B],[a+d,Y,B],[a+d,Y,b],t,k)
 // 便所側の開口と奥の床・天井。奥は通行できない見込みの深さだけ作る。
 const l=10.02,r=11.20,lintel=h+2.13,back=1.5
 face(9.65,l,h,top,stone,15);face(l,r,lintel,top,stone,15);face(r,11.3,h,top,stone,15);face(6.10,9.65,h,top,stone,15)
 for(const b of [l,r])box(a-.02,h+1.07,b,.11,2.14,.05,0x141416,4)
 box(a-.02,lintel,(l+r)/2,.11,.05,r-l+.05,0x141416,4)
 for(const b of [l,r])quad([a,h,b],[a-back,h,b],[a-back,lintel,b],[a,lintel,b],b===l?0x9a7352:0x6b6966,b===l?16:0)
 quad([a-back,h,l],[a-back,h,r],[a-back,lintel,r],[a-back,lintel,l],0x5d5c5b)
 quad([a,lintel,l],[a-back,lintel,l],[a-back,lintel,r],[a,lintel,r],0x4a4a4b);quad([a,h+.004,l],[a-back,h+.004,l],[a-back,h+.004,r],[a,h+.004,r],0xb9824f,16)
 box(a-back+.03,h+1.02,(l+r)/2,.04,2.04,.86,0x8b8a88);box(a-back+.07,h+1.0,l+.30,.03,.26,.03,0xd0d0ce,4)
 // 石柄の扉は継ぎ目だけで見分ける。
 for(const b of [6.16,7.10])box(a+.004,h+1.06,b,.012,2.12,.012,0x232326,4)
 box(a+.004,h+2.125,6.63,.012,.012,.95,0x232326,4);box(a+.03,h+1.02,6.27,.05,.05,.05,0x2b2b2e,4)
 // 瓶の輪郭灯。写真1と写真5（2025年4月）の位置と比で、線は丸断面に近い六角。
 const shape=[[.32,.40],[.36,.425],[.62,.40],[.95,.345],[1.35,.375],[1.72,.425],[2.10,.42],[2.35,.36],[2.62,.265],[2.88,.215],[3.10,.185],[3.13,.20],[3.19,.20],[3.22,.185]]
 for(const b of [9.03,7.84]){
  box(a+.09,h+.30,b,.18,.055,.88,0x101012,4)
  const loop=[...shape.map(([y,q])=>[y,-q]),...shape.slice().reverse()]
  for(let i=1;i<loop.length;i++)beam([a+.035,h+loop[i-1][0],b+loop[i-1][1]],[a+.035,h+loop[i][0],b+loop[i][1]],.026,.026,0xffc081,5)
 }
 // ひだ幕と石柄の柱型、丸窓の付いた両開き戸。
 const cloth=(b,B)=>{const n=Math.round((B-b)/.105),z=i=>b+(B-b)*i/n,d=i=>.075+.045*Math.cos(i*Math.PI)
  for(let i=0;i<n;i++)quad([a+d(i),h+.03,z(i),i%2?.45:1.02],[a+d(i+1),h+.03,z(i+1),i%2?1.02:.45],[a+d(i+1),top-.03,z(i+1),i%2?1.02:.45],[a+d(i),top-.03,z(i),i%2?.45:1.02],0x7d7a74,2)}
 cloth(.64,6.06);cloth(-5.98,-.36)
 face(-6.0,6.1,h,top,0x2b2b2d);box(a+.10,h+2.95,.14,.20,1.70,1.0,stone,15)
 for(const b of [-.32,.60])box(a+.10,h+1.05,b,.20,2.10,.06,0x1a1a1c,4)
 box(a+.10,h+2.10,.14,.20,.05,.98,0x1a1a1c,4)
 for(const s of [-1,1]){
  box(a+.07,h+1.03,.14+s*.215,.045,2.03,.42,0x3a3b3d,4)
  const c=[a+.098,h+1.48,.14+s*.215];for(let i=0;i<14;i++){const p=j=>[c[0],c[1]+.115*Math.sin(j*Math.PI/7),c[2]+.115*Math.cos(j*Math.PI/7)];quad(c,p(i),p(i+1),c,0xb9c6cc,5)}
 }
 // 幕の上は一段奥まった青灰の壁。下端に丸い吹出口が並ぶ。
 face(-9.8,14.3,top,13.4,0x7d8694,0,-.18);quad([a-.18,top,-9.8],[a-.18,top,14.3],[a+.12,top,14.3],[a+.12,top,-9.8],0x2f3135)
 for(const b of [5.9,4.4,1.9,-1.2,-3.9])for(let i=0;i<14;i++){const p=j=>[a-.165,top+.20+.17*Math.sin(j*Math.PI/7),b+.17*Math.cos(j*Math.PI/7)];quad([a-.165,top+.20,b],p(i),p(i+1),[a-.165,top+.20,b],0x0f0f11)}
 // 専門店の裏へ回る通路の壁と扉。
 face(-9.8,-6.0,h,top,0x77787b);box(a+.02,h+1.03,-8.1,.04,2.06,.92,0x55575a,4);box(a+.06,h+1.0,-7.74,.05,.03,.12,0xc5c5c2,4)
 // 昇降機の外枠。硝子と灰色の鉄骨、案内は写真6の図柄。
 const g=0x8b9094,x=6.19,X=a,n=14.2,s=11.28
 for(const [p,q] of [[x,s],[x,n],[X+.06,s]])box(p-.06,h+2.2,q+(q===s?.06:-.06),.14,4.4,.14,g,4)
 for(const y of [.06,2.35,3.55,4.35]){box((x+X)/2,h+y,s+.06,x-X,.13,.12,g,4);box(x-.06,h+y,(s+n)/2,.12,.13,n-s,g,4)}
 box((x+X)/2,h+1.17,s+.07,x-X-.16,2.22,.02,0x5b6266,4);box((x+X)/2,h+2.95,s+.07,x-X-.16,1.1,.02,0x50575b,4)
 box(x-.10,h+1.17,12.75,.02,2.22,2.7,0x5b6266,4);box(x-.10,h+3.3,12.75,.02,1.9,2.7,0x50575b,4)
 // 扉（籠の入口）は入口側の西面
 for(const b of [12.18,13.06])box(x+.012,h+1.05,b,.03,2.1,.86,0xa9acad,4)
 box(x+.02,h+2.16,12.62,.05,.10,1.90,0xb9bbbb,4)
}
// 写真6の便所案内。人物を瓶の輪郭に置き換えた黒と赤の図、下に TOILET と右向き矢印。
function toiletSign({quad,beam}){
 const a=3.95,b=11.262,y=h+1.62
 const q=(x,X,z,Z,t,k=0,e=0)=>quad([x,z,b-e],[X,z,b-e],[X,Z,b-e],[x,Z,b-e],t,k)
 q(a-.17,a+.17,y-.42,y+.45,0xe3e8e6)
 for(const [s,t] of [[1,0x17171a],[-1,0xd8414b]]){
  const c=a+s*.065,pr=[[-.03,.020],[.03,.030],[.10,.024],[.17,.034],[.22,.024],[.26,.014]]
  for(let i=1;i<pr.length;i++){const [l,r]=pr[i-1],[L,R]=pr[i];quad([c-r,y+l,b-.004],[c+r,y+l,b-.004],[c+R,y+L,b-.004],[c-R,y+L,b-.004],t)}
  for(let i=0;i<8;i++){const p=j=>[c+.022*Math.cos(j*Math.PI/4),y+.30+.022*Math.sin(j*Math.PI/4),b-.004];quad([c,y+.30,b-.004],p(i),p(i+1),[c,y+.30,b-.004],t)}
 }
 // 北側から南を見ると右が a の正。この面は南から北を見るので左右を反転する。
 word('TOILET',a+.125,y-.145,.062,.25,-1,(p,P)=>beam([p[0],p[1],b-.005],[P[0],P[1],b-.005],.004,.011,0x1b1b1e))
 for(const [p,P] of [[[.11,-.27],[-.10,-.27]],[[-.10,-.27],[-.03,-.20]],[[-.10,-.27],[-.03,-.34]]])beam([a+p[0],y+p[1],b-.005],[a+P[0],y+P[1],b-.005],.004,.014,0x1b1b1e)
}
// 必要な字だけを線の骨組みで持つ。幅1・高さ1の枠。
const arc=(x,y,r,R,a,b,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+r*Math.cos(t),y+R*Math.sin(t)]})
const glyph={
 T:[.62,[[0,1],[1,1]],[[.5,1],[.5,0]]],O:[.86,arc(.5,.5,.5,.5,0,360,16)],I:[.12,[[.5,0],[.5,1]]],L:[.56,[[0,1],[0,0],[1,0]]],
 E:[.58,[[1,1],[0,1],[0,0],[1,0]],[[0,.52],[.8,.52]]],U:[.78,[[0,1],[0,.36],...arc(.5,.36,.5,.36,180,360,8),[1,1]]],N:[.80,[[0,0],[0,1]],[[0,1],[1,0]],[[1,0],[1,1]]],
 G:[.82,[...arc(.5,.5,.5,.5,42,360-12,14)],[[.98,.40],[.98,.06]],[[.62,.42],[1.08,.42]]],D:[.82,[[0,0],[0,1]],[[0,1],...arc(.36,.5,.64,.5,90,-90,10),[0,0]]],
 '&':[.82,[[1,.0],[.22,.68],...arc(.44,.80,.24,.20,200,-20,8),[.60,.62],[.18,.40],...arc(.36,.22,.34,.22,150,320,8),[.86,.42]]]}
function word(text,x,y,size,width,dir,draw){
 const gap=.24,total=Array.from(text).reduce((n,c)=>n+(glyph[c]?.[0]??.35)+gap,-gap),k=width/total
 let at=0
 for(const c of text){const g=glyph[c];if(!g){at+=.35+gap;continue}
  for(const line of g.slice(1))for(let i=1;i<line.length;i++){const p=([u,v])=>[x+dir*(at+u*g[0])*k,y+v*size];draw(p(line[i-1]),p(line[i]))}
  at+=g[0]+gap}
}
// 入口。階段の上端と建物の間の三角の踊り場、両開きの硝子戸、欄間の内側の緑の立体文字。
function entrance(f,pane){
 const {quad,box,beam}=f,b=wallNorth,l=7.72,r=9.02,head=h+2.28,top=9.16,frame=0xd3d1cb
 // ray-steps の最上段 t=−9.08、s=−.66 と 1.94 を室内の軸へ変換。
 const landing=[[7.611211,16.316657],[9.554488,14.589325],[9.554488,b],[7.0,b]]
 quad(...landing.map(([x,z])=>[x,h,z]),0xc9c1b3,1);quad(...landing.map(([x,z])=>[x,h-.24,z]),0xb6aba0)
 for(const [p,q] of [[landing[3],landing[0]],[landing[1],landing[2]]]){
  quad([p[0],h-.24,p[1]],[q[0],h-.24,q[1]],[q[0],h,q[1]],[p[0],h,p[1]],0xbdb2a6)
  const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.14))
  for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n;box(x,h+.52,z,.032,1.12,.032,0xdddad2,4)}
  beam([p[0],h+1.055,p[1]],[q[0],h+1.055,q[1]],.064,.066,0xdddad2,4)
 }
 // 広場側の連窓。方立は平面図の印、間仕切りの割付に合わせる。
 const posts=[6.19,l,r,10.76,12.26,13.75,15.57,17.2,18.75,20.2,21.8,22.7]
 for(let i=0;i<posts.length;i++){
  box(posts[i],(h+top)/2,b,.075,top-h,.15,frame,4)
  if(!i)continue
  const p=posts[i-1],q=posts[i],door=p===l
  if(!door)pane([p,h+.05,b],[q,h+.05,b],[q,head,b],[p,head,b])
  pane([p,head+.13,b],[q,head+.13,b],[q,top,b],[p,top,b])
  if(!door)box((p+q)/2,h+.035,b,q-p,.07,.12,frame,4)
 }
 box((6.19+22.7)/2,head+.065,b,16.5,.13,.17,frame,4);box((l+r)/2,head-.02,b,r-l,.05,.10,0x2c2d30,4)
 box((6.19+22.7)/2,top+.05,b,16.5,.14,.18,frame,4)
 // 開いた両扉。床の丁番側へ寄せ、通路を1.1m空ける。
 for(const [x,s] of [[l+.06,1],[r-.06,-1]]){
  for(const z of [b-.05,b-.70])box(x,h+1.13,z,.036,2.24,.044,frame,4)
  for(const y of [.04,2.22])box(x,h+y,b-.375,.036,.06,.65,frame,4)
  box(x+s*.05,h+1.05,b-.62,.03,.34,.03,0x8f8f8c,4)
 }
 box((l+r)/2,h+.004,b-.55,r-l-.1,.008,.9,0x3a3a3c,2)
 // 文字は写真2で上段が欄間の上から2段。厚みの側面が若草色、正面が深緑、中央に白い発光線。
 const letters=(text,y,size,w)=>word(text,7.86,y,size,w,1,(p,q)=>{
  const run=Math.abs(q[0]-p[0]),rise=Math.abs(q[1]-p[1]),bold=.011+.021*rise/(run+rise+1e-6)
  beam([p[0],p[1],b-.17],[q[0],q[1],b-.17],bold,.070,0x86a544)
  beam([p[0],p[1],b-.131],[q[0],q[1],b-.131],bold,.010,0x2f5c49)
  beam([p[0],p[1],b-.124],[q[0],q[1],b-.124],Math.min(.008,bold*.5),.006,0xf6f8ee,5)
 })
 letters('LOUNGE',head+.49,.205,1.12);letters('& DINING',head+.19,.195,1.14)
 // 昇降機の脇から東側の外周をふさぐ壁。
 box(4.70,(h+top)/2,b+.02,3.05,top-h,.10,0xb9bab8,4)
 // 広場側の屋根の上は外殻の内面が迫るため、窓の外は空の面で受ける。
 quad([11.6,5.09,18.30],[24.5,5.09,18.30],[24.5,10.4,18.30],[11.6,10.4,18.30],0xf2f5f8,14)
 // 軒より上は外の躯体の内側に沿わせる壁。躯体の外面（b=14.27〜14.31）より外へは出さない。
 box((3.2+22.7)/2,11.25,b-.05,19.5,4.05,.08,0x8e8e90)
}
const bend=(q,n=6)=>{
 const out=[],get=i=>q[Math.max(0,Math.min(q.length-1,i))]
 for(let i=0;i<q.length-1;i++)for(let j=0;j<n;j++){
  const t=j/n,[a,b,c,d]=[-1,0,1,2].map(k=>get(i+k))
  out.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))
 }
 out.push(q[q.length-1]);return out
}
// 天井。中央は木板が柱列の高さで水平、広場側と海側の高窓へ向けて反り上がる。
export const mainCeiling=(a,b)=>{
 if(b>4.72)return 12.5+(b-4.72)*.185
 if(b> -.23)return 12.5
 const edge=12.4+.092*(Math.min(a,23.5)-3.4)
 return 12.5+(edge-12.5)*(-.23-b)/4.97
}
function ceilings(f){
 const {quad,box,beam,tube}=f,wood=0xd9a263,E=3.2
 const strip=(b,B,Y,n=8)=>{for(let i=0;i<n;i++){const p=(j,z)=>{const a=E+(limit(z)-E)*j/n;return [a,Y(a,z),z]};quad(p(i,b),p(i+1,b),p(i+1,B),p(i,B),wood,18)}}
 for(const [b,B] of [[-5.2,-2.7],[-2.7,-.23],[-.23,2.2],[2.2,4.72],[4.72,7.1],[7.1,9.5]])strip(b,B,mainCeiling)
 const low=(a,b)=>8.95+(b-9.5)*.05,south=()=>11.72
 strip(9.5,14.25,low,4);strip(-9.8,-7,south,4);strip(-7,-4.3,south,4)
 // 柱列の上を東西に通る大梁。二枚の白い板の間に黒い溝と照明用の軌道。
 for(const b of [4.72,-.23]){
  const A=limit(b)-.05,m=(E+A)/2
  for(const s of [-1,1])box(m,12.24,b+s*.36,A-E,.46,.24,white,4)
  box(m,12.40,b,A-E,.16,.48,0x17181b);box(m,12.27,b+.07,A-E,.05,.05,0x2f3136,4)
  for(let a=E+.4;a<A;a+=.62)box(a,12.30,b,.03,.05,.46,0x2b2d31,4)
 }
 // 南北の梁。柱筋は太く、中間は細い。天井の折れに沿わせる。
 for(let i=0;i<9;i++){
  const a=3.73+3.27*i,thick=i%2===1,w=thick?.26:.13,d=thick?.30:.16
  const cuts=[-5.1,-2.7,-.6,4.35,7.1,9.35]
  for(let j=1;j<cuts.length;j++){const b=cuts[j-1],B=cuts[j];if(a>Math.min(limit(b),limit(B)))continue
   beam([a,mainCeiling(a,b)-d/2,b],[a,mainCeiling(a,B)-d/2,B],w,d,white,4)}
  if(a<limit(14)&&a>E)beam([a,low(a,9.6)-.11,9.6],[a,low(a,14.1)-.11,14.1],w,.22,white,4)
  for(const b of [[-9.6,-4.45]])if(a<limit(-7))beam([a,11.72-d/2,Math.max(b[0],a>20?-(32.28-a)/1.2465:b[0])],[a,11.72-d/2,b[1]],w,d,white,4)
 }
 // 海側の高窓を受ける白い見付け梁。奥のガラス面の縦枠は外殻の枠と同じ割付。
 const A=limit(-4.3)-.05
 box((E+A)/2,11.30,-4.3,A-E,.90,.24,0xe2e3e1,4);box((E+A)/2,10.835,-4.3,A-E,.04,.30,0x2a2b2e,4)
 quad([E,11.74,-4.3],[A,11.74,-4.3],[A,11.74,-5.2],[E,11.74,-5.2],0xcfd0ce)
 for(let i=0;i<16;i++){
  const a=E+i*1.45,B=Math.min(E+(i+1)*1.45,limit(-5.2));if(a>=B)break
  quad([a,11.74,-5.16],[B,11.74,-5.16],[B,mainCeiling(B,-5.2),-5.16],[a,mainCeiling(a,-5.2),-5.16],0xffffff,14)
  box(a,(11.74+mainCeiling(a,-5.2))/2,-5.08,.07,mainCeiling(a,-5.2)-11.74,.13,0xdfe1e0,4)
 }
 for(let i=0;i<12;i++){const a=E+i*2,B=Math.min(a+2,limit(-5.2)-.02);if(a<B)beam([a,mainCeiling(a,-5.1)-.09,-5.06],[B,mainCeiling(B,-5.1)-.09,-5.06],.10,.18,0xdfe1e0,4)}
 // 南の外周窓。下段は実際に透ける窓を残し、旧写真面が残る上段だけ空と方立に替える。
 for(let i=0;i<9;i++){
  const a=6.2+i*1.54,B=a+1.54
  quad([a,9.16,-9.63],[B,9.16,-9.63],[B,11.72,-9.63],[a,11.72,-9.63],0xffffff,14);box(a,9.93,-9.56,.075,3.55,.14,0xd9dbda,4)
 }
 box(13.1,8.18,-9.56,13.9,.10,.12,0xd9dbda,4);quad([E,h,-9.62],[6.2,h,-9.62],[6.2,11.72,-9.62],[E,11.72,-9.62],0x6d7075)
 // 広場側。柱列の白い見付け梁の上に縦羽の高窓。羽は梁の内側に立つ。
 const N=limit(9.55)-.1
 box((E+N)/2,8.84,9.55,N-E,.66,.22,0xdfe0dd,4);box((E+N)/2,8.50,9.40,N-E,.05,.34,0x2a2b2e,4)
 const count=Math.floor((N-E)/.82)
 quad([E,9.17,9.66],[N,9.17,9.66],[N,mainCeiling(N,9.5),9.66],[E,mainCeiling(E,9.5),9.66],0xf4f6f8,14)
 for(let i=0;i<=count;i++){const a=E+.05+i*(N-E-.1)/count;box(a,(9.17+mainCeiling(a,9.4))/2,9.42,.055,mainCeiling(a,9.4)-9.17,.30,0xc9d0d5,4)}
 // 海側の連窓を横切る太い横桟。
 for(const [p,q] of [[[32.2,-.06],[21.3,-8.79]],[[23.0,13.8],[32.1,.2]]]){
  const m=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/m*.12,-(q[0]-p[0])/m*.12],s=p[1]<0?-1:-1
  beam([p[0]+s*Math.abs(n[0]),8.16,p[1]+(p[1]<1?Math.abs(n[1]):-Math.abs(n[1]))],[q[0]+s*Math.abs(n[0]),8.16,q[1]+(p[1]<1?Math.abs(n[1]):-Math.abs(n[1]))],.17,.24,0xc9cac8,4)
 }
 // 海側の連窓は、内側から見える方立と横桟を淡い金物色で覆う。外の枠は変えない。
 for(const b of [-8.9,-7.88,-6.84,-5.80,-3.93,-2.9,-1.88,-.85]){
  const a=seaAt(b)-.05,top=b< -4.4?11.72:mainCeiling(a,b);box(a,(h+top)/2,b+.04,.10,top-h,.10,0xc6c8c7,4)
 }
 tube(26.18,-5.02,h,11.72,.24,0xc9ced3,16)
 beam([32.12,9.41,-.02],[20.2,9.41,-9.58],.08,.24,0xc6c8c7,4);beam([32.12,6.55,-.02],[21.36,6.55,-8.65],.05,.05,0xc6c8c7,4)
 // 柱。頭は大梁の下端。北の列は低い梁、南の列は低い屋根まで。
 for(const [a,b] of columns){const top=b>9?8.55:b< -5?11.72:12.02;tube(a,b,h,top,.188,0xc9ced3,24);tube(a,b,h,h+.07,.196,0xb3b5b6,24,4);tube(a,b,top-.05,top,.215,0xdfe0df,24,4)}
 for(const [a,b] of [[3.25,4.72],[3.25,-.4]])tube(a,b,8.39,12.02,.188,0xc9ced3,16)
 // 写真1の逆算で通した６本の曲がる線状灯。黒い丸断面の下面だけが光る。写真の外側の端は延長した推定。
 const lines=[
  [[6.5,8.54,8.6],[11.7,6.58,8.75],[14.54,6.19,8.9],[17.6,5.73,9.6],[19.67,5.48,10.1],[21.2,5.11,10.8],[24.2,4.4,11.15],[27.2,4.1,11.2]],
  [[4.95,5.46,8.6],[9.62,5.54,8.9],[12.7,6.12,9.2],[15.73,6.62,9.7],[17.77,6.79,10.2],[19.67,6.6,11],[23.2,6.4,11.3]],
  [[7.36,.48,8.4],[9.25,3.33,8.7],[11.96,5.32,9.2],[15.06,6.69,9.7],[17,7.65,10.2],[18.3,8.5,11.05]],
  [[10.91,2.33,8.8],[11.6,3.1,8.85],[14.05,3.44,9],[16.78,3.54,9.4],[18.93,2.61,9.8],[21.77,.75,10.3],[24.59,-1.69,11],[27,-3.3,11.2]],
  [[4.36,4.34,8.4],[8.92,1.75,8.6],[14.9,.85,8.75],[20.4,1.55,8.85],[23.2,.55,9.4],[24.7,-.58,10],[28,-1.6,10.6]],
  [[7.92,4.21,8.8],[12.33,.62,8.9],[17.28,-1.27,9.1],[21.43,-2.72,9.4],[24.39,-4.0,9.7],[27.2,-4.6,9.9]]]
 for(const q of lines){
  const p=bend(q.map(([u,z,y])=>{const [a,b]=plan(u,z);return [a,y,b]}))
  for(let i=1;i<p.length;i++){
   beam([p[i-1][0],p[i-1][1]+.032,p[i-1][2]],[p[i][0],p[i][1]+.032,p[i][2]],.078,.062,0x27282b,4)
   beam([p[i-1][0],p[i-1][1]-.006,p[i-1][2]],[p[i][0],p[i][1]-.006,p[i][2]],.050,.016,0xffe2ae,5)
  }
  // 端と途中は細い線で吊る。
  for(let i=0;i<p.length;i+=9){const [a,y,b]=p[i];if(a<limit(b)-.1&&b>-4.2&&b<9.3)box(a,(y+mainCeiling(a,b))/2,b,.007,mainCeiling(a,b)-y,.007,0x4a4c50,4)}
 }
}
function floors({quad,box}){
 for(const [k,path] of [rug,rugNorth].entries()){
  const y=h+.009,c=path.reduce(([a,b],[x,z])=>[a+x/path.length,b+z/path.length],[0,0])
  for(let i=0;i<path.length;i++){const [a,b]=path[i],[A,B]=path[(i+1)%path.length];quad([c[0],y,c[1]],[a,y,b],[A,y,B],[c[0],y,c[1]],0xffffff,19)}
 }
 // 床の線状吹出口。写真1の右下で長卓の間を東西に通る黒い格子2本。
 for(const b of [5.10,.22]){box(22.9,h+.012,b,5.8,.008,.13,0x1c1d1f,4);for(const s of [-.07,.07])box(22.9,h+.014,b+s,5.8,.010,.012,0x8a8a88,4)}
}
function terrace(part,parent,light,info,glass,pane){
 const {box,quad,finish}=part('テラス側の軒と枠')
 const deck=part('テラスの敷板と端部')
 const b=31.87,edge=14.24,a=local(...[22.75,14.2])[0]
 deck.quad([a,h,edge],[b,h,edge],[b,h,terraceEdge(b)],[a,h,edge],0xbba88c,1)
 deck.box(27.24,h-.095,edge,9.32,.19,.07,0x918c85,4);deck.box(b,h-.095,7.39,.086,.19,13.72,0x918c85,4)
 // 外側の庇の端は残し、床端より内側に手すりを設ける。
 for(const [x,v,w,d] of [[27.24,14.20,9.32,.06],[31.81,7.34,.06,13.68]]){
  for(const y of [h+.09,h+1.116])deck.box(x,y,v,w,.054,d,0xc6c3ba,4)
  const n=Math.ceil(Math.max(w,d)/1.23)
  for(let i=0;i<=n;i++)deck.box(x+w*(i/n-.5),h+.563,v+d*(i/n-.5),.036,1.126,.044,0x96978f,4)
 }
 deck.finish()
 // テラスとの境の斜めのガラス。開口は平面図の戸の印の位置。
 const from=local(22.75,14.2)[0],to=local(32.1,.25)[0],Q=(u,y)=>[u,y,terraceEdge(u)],open=[local(terraceAt(8.75),8.75)[0],local(terraceAt(7.45),7.45)[0]]
 const cuts=[from];for(let i=1;i<=6;i++)cuts.push(from+(open[0]-from)*i/6);cuts.push(open[1]);for(let i=1;i<=8;i++)cuts.push(open[1]+(to-open[1])*i/8)
 for(let i=1;i<cuts.length;i++){
  const x=cuts[i-1],X=cuts[i],door=i===7
  box(x,8.614,terraceEdge(x),.073,8.05,.085,0xc5c5c4,4)
  for(const y of [h+.047,7.067,9.46,12.4]){
   if(door&&y<6)continue
   quad(Q(x,y-.036),Q(X,y-.036),Q(X,y+.036),Q(x,y+.036),0xb9b7af,4)
  }
  const y=door?7.067:h,uv=(u,y)=>{const v=terraceEdge(u);return [u,y,v+.06235*u]}
  pane(uv(x,y),uv(X,y),uv(X,12.5),uv(x,12.5))
 }
 // 外周の格子。旧画像の真っ黒な垂れ壁の内側に木の軒、支持桁、金属見切りを戻す。
 box(28.776,9.046,11.994,6.305,.142,4.326,0xbe9365,1)
 box(28.772,11.40,9.870,6.303,3.448,.086,0x947350,1)
 box(25.344,11.513,12.148,.087,3.782,4.576,0xb48c64,1)
 for(let j=0;j<5;j++)box(25.716+j*1.454,8.913,11.973,.113,.151,4.343,0xe2ded7)
 box(28.78,9.372,9.772,6.343,.533,.255,0xe0dbd1,4)
 box(25.31,9.374,12.086,.244,.533,4.485,0xe0dbd1,4)
 box(25.322,6.823,14.109,.257,4.47,.212,0xd0ccc5,4)
 // 窓際の外側に連続して見える軒の小口。古い１枚の画像に焼かれた継ぎ目を隠す。
 for(const [u,U,z,Z] of [[20.48,26.03,-10.626,-10.571],[26.03,32.37,-10.571,-4.885]]){
  quad([u,5.116,z],[U,5.116,Z],[U,5.736,Z],[u,5.736,z],0xcfcac2,4)
  quad([u,5.738,z],[U,5.738,Z],[U,5.738,Z-.054],[u,5.738,z-.054],0x958b76,4)
 }
 finish()
}
export function rayDining(part,parent,light,info){
 const glass=[],pane=(...q)=>{const [a,b,c,d]=q;for(const p of [a,b,c,c,d,a])glass.push(...p)}
 const planar=(a,b,c,d)=>pane(...[a,b,c,d].map(([x,y,z])=>{const [u,w]=local(x,z);return [u,y,w]}))
 diningSeats(part)
 const f=part('ラウンジの卓と長椅子',null,1,true)
 floors(f);tables(f);seating(part,f);front(part,f);barCounter(f);buffetTables(f);gauze(part,f);f.finish()
 const s=part('ラウンジの壁と入口',null,1,true)
 eastWall(s);toiletSign(s);entrance(s,planar);s.finish()
 const c=part('ラウンジの天井と梁',null,1,true);ceilings(c);c.finish()
 terrace(part,parent,light,info,glass,pane)
 rayCounters(part,planar)
 const sheet=rayGlass(info,light)
 if(sheet){
  const g=sheet.geometry
  g.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(glass.length/3).fill(info.venue),1))
  g.deleteAttribute('normal');g.computeVertexNormals()
  sheet.name='E12 テラスの開口とガラス'
  attachDetail(parent,sheet)
 }
}
