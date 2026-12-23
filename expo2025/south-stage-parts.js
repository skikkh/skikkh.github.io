// E15。檜の舞台、後座、橋掛り、鉄骨の床組、反りのある膜屋根、低い手すり、木階段、足元の割石と敷石。
// 断面は利用ガイド p.9、部材の色・納まりは会期の写真による。
import * as T from './lib/three.module.min.js'
import {deck,ground0,post,radius,main,back,bridge,roof,upperLine,vergeLine,verge,lowerLine,curve,sideSteps,frontSteps,boxes,pad,slabs,mat,rocky,inside} from './south-stage-plan.js'
const V=(...p)=>new T.Vector3(...p),both=[-1,1]
// 上位8ビットは仕上げの種類。south-stage.js のシェーダーと対応する。
export const kind={paint:0,board:1,cross:2,span:3,glulam:4,skin:5,lining:6,gear:7,lens:8,mesh:9,stone:10,slab:11,steel:12,flood:13,red:14,pave:15,soil:16,leaf:17}
export const tag=(k,c)=>c+k*0x1000000
export const white=tag(kind.paint,0xe6e2d8),cream=tag(kind.paint,0xe4dccb),black=tag(kind.gear,0x17181b),iron=tag(kind.gear,0x26272a)
const steel=tag(kind.steel,0x43484d),skin=tag(kind.skin,0xdfe0dd),lining=tag(kind.lining,0xe9e8e2),groove=tag(kind.paint,0x9b9d9c)
const timber=tag(kind.glulam,0xd6ae7c)
// 三角形一枚。凸多角形は扇に分ける。
function tri(m,a,b,c,col){const i=m.point(a,col);m.point(b,col);m.point(c,col);m.ids.push(i,i+1,i+2)}
// 二点を結ぶ角材。w は水平、h は上下の寸法。
export function beam(m,a,b,w,h,col,ends=true){
 const d=b.clone().sub(a).normalize(),r=Math.abs(d.y)>.999?V(1,0,0):V(-d.z,0,d.x).normalize(),n=r.clone().cross(d).normalize()
 const q=(t,i,j)=>t.clone().addScaledVector(r,i*w*.5).addScaledVector(n,j*h*.5),ring=[[-1,-1],[1,-1],[1,1],[-1,1]]
 for(let i=0;i<4;i++){const [e,f]=ring[i],[g,k]=ring[(i+1)%4];m.quad(q(a,e,f),q(a,g,k),q(b,g,k),q(b,e,f),col)}
 if(ends)for(const t of [a,b])m.quad(...ring.map(([i,j])=>q(t,i,j)),col)
}
// H形鋼。上下のフランジと薄いウェブを分ける。
function section(m,a,b,w,h,col){
 const d=b.clone().sub(a).normalize(),r=V(-d.z,0,d.x).normalize(),up=r.clone().cross(d).normalize()
 if(up.y<0)up.negate()
 for(const s of both){const o=up.clone().multiplyScalar(s*(h*.5-.0065));beam(m,a.clone().add(o),b.clone().add(o),w,.013,col)}
 beam(m,a,b,.009,h-.026,col)
}
function plank(m,poly,y,Y,face,edge){
 const top=poly.map(([p,q])=>V(p,Y,q)),low=poly.map(([p,q])=>V(p,y,q))
 for(let i=2;i<top.length;i++)tri(m,top[0],top[i-1],top[i],face)
 for(let i=0;i<top.length;i++){const j=(i+1)%top.length;if(edge[i])m.quad(low[i],low[j],top[j],top[i],edge[i])}
}
// 低い二段の手すり。図面は0.40mだが、三方向の写真では床から0.51〜0.57m。約2.5mの枠を並べ、継ぎ目に支柱が二本ずつ立つ。
function rails(m,[[a,b],[A,B]]){
 const len=Math.hypot(A-a,B-b),yaw=Math.atan2(B-b,A-a),P=(t,y)=>V(a+(A-a)*t,y,b+(B-b)*t)
 const n=Math.max(1,Math.round(len/2.55)),gap=.09/len
 for(let i=0;i<n;i++){
  const s=i/n+(i?gap:0),e=(i+1)/n-(i<n-1?gap:0),k=(e-s)*len>1.6?2:1
  for(const y of [.525,.265])m.tube(P(s,deck+y),P(e,deck+y),.0136,white,7)
  for(let j=0;j<=k;j++){
   const q=P(s+(e-s)*j/k,0)
   m.box(V(q.x,deck+.263,q.z),.021,.538,.021,white,yaw)
   m.box(V(q.x,deck+.004,q.z),.07,.008,.05,white,yaw)
  }
 }
}
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
export function platform(m,f){
 const floor=tag(kind.board,0xd8b283),cross=tag(kind.cross,0xd8b283),span=tag(kind.span,0xd5ae7f)
 const [a,A,b,B]=main,[c,C,d,D]=back,y=deck-.19
 // 本舞台の南西に入隅ができる。
 plank(m,[[a,b],[A,b],[A,B],[a,B]],y,deck,floor,[timber,timber,0,timber])
 plank(m,[[c,d],[C,d],[C,D],[c,D]],y,deck,cross,[0,0,timber,timber])
 m.quad(V(a,y,B),V(c,y,B),V(c,deck,B),V(a,deck,B),timber)
 plank(m,bridge,y,deck,span,[timber,0,timber,0])
 // 床板の下面。割石の上から見上げたときに抜けない。
 const under=tag(kind.glulam,0x9b7f5a)
 for(const poly of [[[a,b],[A,b],[A,B],[a,B]],[[c,d],[C,d],[C,D],[c,D]],bridge]){const q=poly.map(([p,z])=>V(p,y+.004,z));m.quad(q[0],q[3],q[2],q[1],under)}
 // 見付け板の継ぎ目。
 for(const [p,q,P,Q] of [[a,b,a,B],[a,b,A,b],[c,B,c,D],[c,D,C,D],[A,b,A,B]]){
  const l=Math.hypot(P-p,Q-q),n=Math.floor(l/2.4)
  for(let i=1;i<=n;i++){const t=i/(n+1);f.box(V(p+(P-p)*t,deck-.095,q+(Q-q)*t),.007,.186,.007,tag(kind.paint,0x8d6b42))}
 }
 // 床組。縁から0.12m引いた濃い青灰色の梁と、直交する小梁。
 const h=y-.147,line=(p,q,P,Q,w=.15,H=.29)=>section(m,V(p,h,q),V(P,h,Q),w,H,steel),e=.12
 line(a+e,b+e,A-e,b+e);line(a+e,b+e,a+e,B-e);line(A-e,b+e,A-e,D-e);line(a+e,B-e,A-e,B-e)
 line(c+e,B,c+e,D-e);line(c+e,D-e,C-e,D-e)
 for(let i=1;i<4;i++){const z=b+e+(B-b-2*e)*i/4;line(a+e,z,A-e,z,.1,.2)}
 for(const p of [-post,-.9,.9])line(p,b+e,p,B-e,.1,.2)
 line(.05,B,.05,D-e,.1,.2)
 // 橋掛りの床組と、両側に並ぶ細い鋼管の束。
 const [n0,n1,s1,s0]=bridge
 for(const t of [.09,.5,.91]){const p=mix(n0,s0,t),q=mix(n1,s1,t);line(...p,...q,.1,.2)}
 for(let i=0;i<=8;i++){
  const t=i/8,p=mix(n0,n1,t),q=mix(s0,s1,t),P=mix(p,q,.09),Q=mix(p,q,.91)
  line(...P,...Q,.075,.15)
  if(i%2&&i<8)for(const r of [P,Q]){
   m.tube(V(r[0],0,r[1]),V(r[0],h-.1,r[1]),.057,steel,10)
   f.box(V(r[0],.012,r[1]),.2,.024,.2,steel)
  }
 }
 // 舞台柱の床下と、西へ張り出す床の束。
 for(const p of both)for(const q of both)m.tube(V(p*post,0,q*post),V(p*post,y,q*post),radius+.004,steel,16)
 // 西と南西の縁は床下に束がなく、梁だけで持ち出す。後座の南東に錆止め色の束が一本立つ。
 beam(m,V(C-.47,0,D-.36),V(C-.47,h-.14,D-.36),.15,.15,tag(kind.paint,0x6a2a22))
 // 縁の梁の補剛板。
 for(const [p,q,P,Q] of [[a+e,b+e,a+e,B-e],[a+e,b+e,A-e,b+e],[c+e,D-e,C-e,D-e],[c+e,B,c+e,D-e]]){
  const l=Math.hypot(P-p,Q-q),n=Math.max(1,Math.round(l/1.9))
  for(let i=0;i<=n;i++)f.box(V(p+(P-p)*i/n,h,q+(Q-q)*i/n),Math.abs(P-p)>.1?.011:.142,.262,Math.abs(P-p)>.1?.142:.011,steel)
 }
 // 手すり。西辺は二枠、北西の角で短く折り返す。橋掛りは両側。
 rails(m,[[a+.045,b+.05],[a+.045,B-.04]])
 rails(m,[[a+.05,b+.045],[a+.99,b+.045]])
 rails(m,[mix(n0,n1,.075),mix(n0,n1,.985)].map(([p,q])=>[p-.02,q+.05]))
 rails(m,[mix(s0,s1,.03),mix(s0,s1,.985)].map(([p,q])=>[p+.02,q-.05]))
}
// dir は降りる向きの単位ベクトル。側板は床の上へ少し出る。
function stair(m,{p,q,width,run},[dx,dz],col,rises,overshoot){
 const side=[-dz,dx],rise=deck/rises,n=rises-1,tread=Math.max(.205,run*.98)
 const P=(o,y,k)=>V(p+dx*o+side[0]*k,y,q+dz*o+side[1]*k)
 for(let i=1;i<=n;i++){
  const y=deck-i*rise,o=.045+i*run-tread*.62
  beam(m,P(o,y-.018,0),P(o+tread,y-.018,0),width-.07,.036,col)
 }
 for(const s of both){
  const k=s*(width*.5-.018),pts=[[-.005,deck+overshoot],[.11,deck+overshoot],[n*run+.16,.21],[n*run+.16,.045],[n*run-.13,.045],[-.005,deck-.3]]
  for(const t of both){const q=pts.map(([o,y])=>P(o,y,k+t*.018));for(let i=2;i<q.length;i++)tri(m,q[0],q[i-1],q[i],col)}
  for(let i=0;i<pts.length;i++){const [o,y]=pts[i],[O,Y]=pts[(i+1)%pts.length];m.quad(P(o,y,k-.018),P(o,y,k+.018),P(O,Y,k+.018),P(O,Y,k-.018),col)}
  for(const o of [n*run+.11,n*run-.08])m.tube(P(o,0,k),P(o,.045,k),.02,iron,8)
 }
}
export function steps(m){
 stair(m,sideSteps,[-1,0],tag(kind.paint,0xe9e2d4),5,.055)
 stair(m,frontSteps,[0,-1],tag(kind.glulam,0xcfa777),5,.02)
}
// 花形の棟飾り。断面図の外形 幅0.46m・高さ0.48mに合わせる。
function wreath(m,x,y,z,w,h,d,col,seed){
 const n=11
 for(let i=0;i<n;i++){
  const t=i*2*Math.PI/n+seed,r=.155+.032*Math.sin(i*2.6+seed*3),k=1-r/.62
  const cx=x+w*.5*Math.cos(t)*k,cy=y+h*.5*Math.sin(t)*k,R=w*r*1.06
  const ring=(z0,s)=>Array.from({length:10},(_,j)=>V(cx+R*s*Math.cos(j*Math.PI/5),cy+R*s*Math.sin(j*Math.PI/5),z0))
  const a=[ring(z-d*.5,.6),ring(z-d*.33,1),ring(z+d*.33,1),ring(z+d*.5,.6)]
  for(let l=1;l<4;l++)for(let j=0;j<10;j++){const u=(j+1)%10;m.quad(a[l-1][j],a[l-1][u],a[l][u],a[l][j],col)}
  for(const q of [a[0],a[3]])for(let j=2;j<10;j++)tri(m,q[0],q[j-1],q[j],col)
 }
}
export function canopy(m,f,film){
 const [l,r,n,s]=roof,N=18,xs=Array.from({length:N+1},(_,i)=>r*i/N)
 const up=x=>curve(upperLine,Math.abs(x)),edge=x=>curve(vergeLine,Math.abs(x)),lo=x=>curve(lowerLine,Math.min(4.31,Math.abs(x)))
 // 奥行方向の割付。妻から0.6mの間で、縁の低い曲線から屋根面へ丸く立ち上がる。
 const rows=[0,.04,.12,.25,.42,.68,1].map(t=>t*verge),zs=[...rows.map(d=>n+d),...[1,2,3,4].map(i=>n+verge+(s-n-2*verge)*i/5),...rows.toReversed().map(d=>s-d)]
 const skinAt=(x,z)=>{const d=Math.min(1,Math.min(z-n,s-z)/verge);return edge(x)+(up(x)-edge(x))*Math.sqrt(Math.max(0,1-(1-d)**2))}
 for(const k of both){
  // 外側の膜。棟から軒先まで一続きの曲面。
  for(let i=0;i<N;i++){
   const a=k*xs[i],b=k*xs[i+1]
   for(let j=1;j<zs.length;j++){const z=zs[j-1],Z=zs[j];film.quad(V(a,skinAt(a,z),z),V(b,skinAt(b,z),z),V(b,skinAt(b,Z),Z),V(a,skinAt(a,Z),Z),skin)}
  }
  // 軒裏。軒先から柱通りの梁まで膜を張る。柱間の内側は骨組みを見せる。
  const inner=post+.09,M=7
  for(let i=0;i<M;i++){
   const a=k*(inner+(r-.05-inner)*i/M),b=k*(inner+(r-.05-inner)*(i+1)/M)
   for(let j=0;j<6;j++){const z=n+.05+(s-n-.1)*j/6,Z=n+.05+(s-n-.1)*(j+1)/6;m.quad(V(a,lo(a)+.018,z),V(b,lo(b)+.018,z),V(b,lo(b)+.018,Z),V(a,lo(a)+.018,Z),lining)}
  }
  // 軒先の三段の見付け。上の押さえ、奥まった目地、下の折返し。
  const x=k*r,H=up(r),L=lo(4.31)
  const line=[[-.02,H+.014,lining],[.024,H+.012,lining],[.034,H-.002,lining],[.03,H-.034,groove],[-.02,H-.04,groove],[-.02,H-.086,lining],[.018,H-.094,lining],[.022,L+.03,lining],[-.004,L+.004,lining],[-.075,L,lining],[-.06,L+.024]]
  for(let i=1;i<line.length;i++){const [o,y,c]=line[i-1],[O,Y]=line[i];m.quad(V(x+k*o,y,n),V(x+k*o,y,s),V(x+k*O,Y,s),V(x+k*O,Y,n),c)}
 }
 for(const [z,k] of [[n,-1],[s,1]]){
  const Q=48,X=i=>l+(r-l)*i/Q,wall=k*(post+.026)
  // 妻の飾り板。上端の厚い縁と下端の縁の間を一段くぼませる。
  const profile=(A,L)=>[[-.02,A+.014,lining],[.024,A+.012,lining],[.034,A-.002,lining],[.03,A-.034,groove],[-.022,A-.04,groove],[-.022,A-.088,lining],[.016,A-.096,lining],[.026,(A+L)*.5-.05,lining],[.022,L+.028,lining],[-.004,L+.003,lining],[-.06,L]]
  for(let i=0;i<Q;i++){
   const a=X(i),b=X(i+1),A=edge(a),B=edge(b),la=Math.min(A-.22,lo(a)),lb=Math.min(B-.22,lo(b)),u=profile(A,la),v=profile(B,lb)
   for(let j=1;j<u.length;j++)m.quad(V(a,u[j-1][1],z+k*u[j-1][0]),V(b,v[j-1][1],z+k*v[j-1][0]),V(b,v[j][1],z+k*v[j][0]),V(a,u[j][1],z+k*u[j][0]),u[j-1][2])
   // 妻の軒裏。柱通りまで下端の曲線のまま膜を引き込む。
   // 柱通りより外は軒裏の膜が受け持つ。
   if(Math.max(Math.abs(a),Math.abs(b))<post+.16)m.quad(V(a,la+.008,z-k*.04),V(b,lb+.008,z-k*.04),V(b,lb+.008,wall),V(a,la+.008,wall),lining)
  }
  // 陸梁の上の妻壁。中央に縦の継ぎ目が一本通る。
  const y=ground0+4.588,W=24
  for(let i=0;i<W;i++){
   const a=-2.5+5*i/W,b=-2.5+5*(i+1)/W,A=lo(a)+.03,B=lo(b)+.03
   if(Math.max(A,B)>y)film.quad(V(a,y,wall),V(b,y,wall),V(b,Math.max(y,B),wall),V(a,Math.max(y,A),wall),tag(kind.lining,0xdcdedb))
  }
  f.box(V(0,(y+lo(0))*.5,wall+k*.012),.018,lo(0)-y,.012,groove)
  // 棟飾りは縁から0.30m内側に、短い台で浮かせて載る。
  wreath(m,0,ground0+6.89,z-k*.3,.46,.48,.21,white,k*.4)
  m.box(V(0,ground0+6.6,z-k*.3),.19,.2,.15,white);f.box(V(0,ground0+6.522,z-k*.3),.27,.02,.22,white)
 }
 // 棟の押さえと、北の妻に下がる懸魚。
 beam(m,V(0,ground0+6.502,n+.02),V(0,ground0+6.502,s-.02),.17,.026,lining)
 wreath(m,0,ground0+5.66,n+.13,.33,.36,.075,white,.9)
 // 柱、柱頭の梁と陸梁。
 const top=ground0+4.6,b0=ground0+4.4605
 for(const p of both)for(const q of both){
  m.tube(V(p*post,deck,q*post),V(p*post,top,q*post),radius,cream,24)
  f.tube(V(p*post,deck,q*post),V(p*post,deck+.012,q*post),radius+.012,white,24)
 }
 for(const p of both){
  section(m,V(p*post,b0,n+.17),V(p*post,b0,s-.17),.2,.235,cream)
  section(m,V(p*4.18,ground0+3.975,n+.3),V(p*4.18,ground0+3.975,s-.3),.08,.13,cream)
 }
 for(const q of both)section(m,V(-post,ground0+4.46,q*post),V(post,ground0+4.46,q*post),.18,.255,cream)
 // 垂木。棟から梁まで直線、軒は緩い勾配で継ぐ。五本の母屋の上へ膜を留める。
 for(let i=0;i<=4;i++){
  const z=-post+i*post*.5
  for(const p of both){
   section(m,V(p*.02,ground0+6.3,z),V(p*(post-.02),ground0+4.485,z),.1,.175,cream)
   beam(m,V(p*(post+.05),ground0+4.46,z),V(p*4.2,ground0+4.0,z),.06,.1,cream)
  }
 }
 beam(m,V(0,ground0+6.29,-post-.05),V(0,ground0+6.29,post+.05),.1,.2,cream)
 for(const p of both)for(const x of [.34,.84,1.34,1.84,2.34]){
  const y=up(x)-.062,rafter=ground0+6.39-x*.677
  beam(m,V(p*x,y,-post-.02),V(p*x,y,post+.02),.062,.062,cream)
  // 膜を押さえる帯金と、丸頭のねじ。
  f.box(V(p*x,y+.037,0),.075,.007,5.42,tag(kind.paint,0xcfd6d6))
  for(let j=0;j<=4;j++){const z=-post+j*post*.5;if(y-.03>rafter)f.box(V(p*x,(y+rafter)*.5-.02,z),.05,Math.max(.03,y-rafter),.07,cream)}
  for(let j=0;j<21;j++){const z=-2.6+j*.26;f.tube(V(p*(x+.034),y+.026,z),V(p*(x+.044),y+.017,z),.008,tag(kind.gear,0x6f7475),6)}
 }
 // 細い筋交い。
 for(const p of both)for(const i of [0,2]){
  const z=-post+i*post*.5,Z=z+post*.5
  for(const [a,b] of [[z,Z],[Z,z]])f.tube(V(p*.25,ground0+6.03,a),V(p*(post-.18),ground0+4.4,b),.009,cream,6)
 }
 // 南西柱へ沿う三本の配線管と、南東柱の竪樋。
 for(let i=0;i<3;i++){
  const [p,q]=[[-post-.125,post+.123],[-post-.068,post+.163],[-post+.0035,post+.175]][i]
  m.tube(V(p,deck,q),V(p,top-.12,q),.041,white,10)
  for(const y of [.1,1.25,2.4,3.35])f.box(V(p,deck+y,q+.02),.07,.03,.075,white)
 }
 m.tube(V(post+.21,deck,post+.05),V(post+.21,top-.2,post+.05),.03,white,10)
 for(const y of [.12,1.4,2.7])f.box(V(post+.17,deck+y,post+.05),.13,.035,.055,white)
}
export function footing(m,f){
 let seed=90713
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216
 // 割石の下地。0.2m幅の帯ごとに、敷石と基礎を避けて張る。
 const bed=tag(kind.stone,0x4f4b45),step=.2
 for(let q=-3;q<10.8;q+=step){
  let from=null
  for(let p=-4.5;p<=14.6;p+=.1){
   const on=rocky(p,q+step/2)
   if(on&&from===null)from=p
   if(!on&&from!==null){m.quad(V(from,.013,q),V(from,.013,q+step),V(p,.013,q+step),V(p,.013,q),bed);from=null}
  }
 }
 // 薄く割れた石。縁では隙間なく重ね、日陰の奥ほど間引く。
 const tones=[0x7f7c76,0x8d877d,0x6d6a66,0x978c7d,0x777471,0x86776a,0x9b958a]
 const cell=.148
 for(let x=-4.45;x<14.4;x+=cell)for(let z=-3;z<10.8;z+=cell){
  const p=x+cell*(.1+.8*rand()),q=z+cell*(.1+.8*rand()),k=rand()<.7?5:6,t=rand()*6.28,big=rand(),thin=rand(),tilt=(rand()-.5)*.55,tone=tag(kind.stone,tones[Math.floor(rand()*7)])
  if(!rocky(p,q)||!rocky(p-.05,q)||!rocky(p+.05,q)||boxes.some(([a,b,w,d])=>Math.abs(a-p)<w*.55&&Math.abs(b-q)<d*.6))continue
  const depth=Math.min(p-main[0],main[1]-p,q-main[2],back[3]-q)
  if(depth>1.5&&thin<.82||p>3.4&&inside(bridge,p,q,-.45)&&thin<.8)continue
  const r=.07+.055*big**1.4,h=.022+r*(.2+.34*rand())
  const pt=(i,s,y)=>{const a=t+(i%k)*2*Math.PI/k+.25*Math.sin((i%k)*2.1+t),R=r*s*(.8+.38*Math.abs(Math.sin((i%k)*1.7+t*2)));return V(p+R*Math.cos(a),y+tilt*R*Math.cos(a)*s,q+R*Math.sin(a)*.78)}
  for(let i=0;i<k;i++){m.quad(pt(i,1,.004),pt(i+1,1,.004),pt(i+1,.8,h),pt(i,.8,h),tone);if(i>1)tri(m,pt(0,.8,h),pt(i-1,.8,h),pt(i,.8,h),tone)}
 }
 // 後座の下の基礎と、縁取りの明るい帯。梁の下に低い台座が三つ並ぶ。
 {
  const [a,A,b,B]=mat,base=tag(kind.slab,0x5d5f63),rim=tag(kind.slab,0x8b8a86),w=.24
  m.box(V((a+A)/2,.012,(b+B)/2),A-a,.024,B-b,rim)
  m.quad(V(a+w,.0255,b),V(a+w,.0255,B-w),V(A,.0255,B-w),V(A,.0255,b),base)
  for(const [p,P] of [[-2.02,-1.4],[-.95,.2],[.62,1.95]])m.box(V((p+P)/2,.2,3.9),P-p,.35,.3,tag(kind.slab,0xb5a98f))
 }
 // 階段下の敷石と、南東へ延びる帯。0.4×0.3mの石を帯の向きに二列。
 const tint=()=>tag(kind.slab,[0xb9b2a5,0xada699,0xc3bbae,0xa8a094][Math.floor(rand()*4)])
 for(let p=pad[0];p<pad[1]-.1;p+=.4)for(let q=pad[2];q<pad[3]-.1;q+=.3)m.box(V(p+.2,.014,q+.15),.392,.028,.292,tint())
 for(let i=1;i<slabs.line.length;i++){
  const [a,b]=slabs.line[i-1],[A,B]=slabs.line[i],l=Math.hypot(A-a,B-b),n=Math.round(l/.41),u=[(A-a)/l,(B-b)/l],yaw=Math.atan2(u[1],u[0])
  for(let j=0;j<n;j++)for(const k of both){const s=(j+.5)*l/n,o=k*.15;m.box(V(a+u[0]*s-u[1]*o,.014,b+u[1]*s+u[0]*o),l/n-.008,.028,.292,tint(),yaw)}
 }
 for(const [p,q,w,d,h,a,k] of boxes){
  const col=k===0?black:k===1?tag(kind.paint,0x9b9c95):k===2?tag(kind.paint,0xd3cfc3):tag(kind.red,0xb52220)
  m.box(V(p,h*.5+.05,q),w,h,d,col,a)
  const C=Math.cos(a),S=Math.sin(a),P=(x,y,z)=>V(p+x*C-z*S,y,q+x*S+z*C)
  if(k===0)f.quad(P(-w*.44,.1,-d*.504),P(w*.44,.1,-d*.504),P(w*.44,h,-d*.504),P(-w*.44,h,-d*.504),tag(kind.mesh,0x1c1d20))
  if(k===1){
   f.box(P(0,.025,0),w*1.05,.05,d*1.08,tag(kind.slab,0x9c988e),a)
   f.box(P(0,h+.066,0),w*1.05,.032,d*1.1,tag(kind.paint,0xa8a9a2),a)
   for(const s of both)f.box(P(s*w*.485,h*.5+.05,d*.503),.005,h*.94,.006,tag(kind.paint,0x55575a),a)
   // 扉の窪んだ取手は蝶番の反対側。西の側面に換気口の覆いと縦長の開口。
   f.box(P(-w*.36,h*.55,d*.503),.075,.17,.012,iron,a);f.box(P(-w*.36,h*.55,d*.515),.03,.085,.014,tag(kind.steel,0xa9abad),a)
   if(p<4){f.box(P(-w*.515,h*.74,.03),.035,.19,.15,tag(kind.paint,0xa8a9a2),a);f.box(P(-w*.503,h*.43,.03),.008,.32,.13,iron,a)}
  }
  if(k===2)f.box(P(0,h*.5+.05,d*.503),.005,h*.9,.005,tag(kind.paint,0x77766f),a)
  if(k===3)f.box(P(0,h*.62,d*.51),.15,.2,.006,tag(kind.paint,0xe8e6df),a)
 }
}
