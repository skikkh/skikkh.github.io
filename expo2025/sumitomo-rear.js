// 住友館の裏と西の面。人の列から見えない側も、近づける園路から見える扉・換気口・鉄骨の踊り場まで作る。
// P1045076と06OC95894E。裏の外階段は地盤、下踊り場、戸前の踊り場、上階の四つの高さを使う。
// 桟・段板・小屋根の寸法は画面と反射の集まりから近似。後方は会期の写真で見える範囲。
const dark=0x4a403a,black=0x2b2623,deep=0x1b1817
const floor=2.958,upper=5.209,turn=2.074
// 正面の角から数えた板の枚数。西の面は1枚0.91mで、角がz=-0.42。
const west=n=>-.42-.91*n
export function outskirts(B,V,steel,mobile,plotLevel){
 const box=(a,b,c,d,e,f,t,k=steel)=>B.box((a+b)/2,(c+d)/2,(e+f)/2,Math.abs(b-a),Math.abs(d-c),Math.abs(f-e),t,k)
 // 横桟の換気口。枠の奥を沈め、桟を斜めに重ねて見せる。
 const louvre=(at,l,r,y,h,n)=>{
   const p=(s,y,d)=>at(s,y,d)
   B.quad(p(l,y,.012),p(r,y,.012),p(r,y+h,.012),p(l,y+h,.012),deep,steel)
   for(const [a,b,c,d] of [[l,r,y,y+.07],[l,r,y+h-.07,y+h],[l,l+.07,y,y+h],[r-.07,r,y,y+h]])
     B.quad(p(a,c,.05),p(b,c,.05),p(b,d,.05),p(a,d,.05),dark,steel)
   for(let i=0;i<n;i++){
     const v=y+.09+(h-.18)*i/n,g=(h-.18)/n
     B.quad(p(l+.07,v,.045),p(r-.07,v,.045),p(r-.07,v+g*.8,.016),p(l+.07,v+g*.8,.016),black,steel)
   }
 }
 const westFace=(z,y,d)=>V(41.015+d,y,z),slats=mobile?6:12
 // 補12号7番07。角から2〜4枚目に小さい口、7〜13枚目と15〜21枚目の上に横長の口。
 louvre(westFace,west(3.8),west(2),6.2,1.2,slats)
 louvre(westFace,west(13),west(7),8.98,1.16,slats)
 louvre(westFace,west(21),west(15),8.98,1.16,slats)
 // 庇のある両開きの扉。右の扉に取っ手がある。
 {
   const a=-9.696,b=-6.59,m=(a+b)/2
   box(41.01,41.068,0,2.757,a,b,black)
   for(const [l,r] of [[a+.06,m-.008],[m+.008,b-.06]])box(41.06,41.085,.026,2.70,l,r,0x39302c)
   box(41.085,41.13,1.02,1.1,m-.19,m-.06,0xb0aaa2)
   // 庇と枠。庇の上面の反射が10.99〜11.01m、框の上端が10.69m。
   box(41.01,41.586,2.952,3.038,-9.795,-6.489,black)
   box(41.567,41.607,2.95,3.04,-9.795,-6.489,0x423933)
   for(const z of [a+.025,m,b-.025])box(41.048,41.183,.006,2.757,z-.025,z+.025,black)
   box(41.01,41.094,2.757,2.952,a-.02,b+.02,deep)
   for(const [l,r] of [[-45.5,a],[b,west(1)]])box(41.012,41.022,-.02,.15,l,r,0x9f9b94,0)
 }
 // 店舗側の地盤標高6.860m基準。扉を結ぶ踊り場は9.818m、下で折り返す面は8.934m。
 const tread=0x625852,edge=0x423b38,guard=0x362f2c,light=0x817970
 const deck=(l,r,a,b,h,depth=.237)=>{
   box(l,r,h-.038,h,a,b,tread)
   for(const x of [l,r-.063])box(x,x+.063,h-depth,h-.038,a,b,edge)
   for(const z of [a+.035,b-.105])box(l+.063,r-.063,h-depth+.012,h-.038,z,z+.07,dark)
   const n=Math.floor((b-a)/.46)
   for(let i=1;i<=n;i++){
     const z=a+(b-a)*i/(n+1)
     box(l+.063,r-.063,h-depth+.026,h-.038,z-.022,z+.022,black)
   }
 }
 deck(3.94,6.04,-47.885,-41.78,floor,.283)
 deck(2.92,5.96,-41.78,-39.552,floor,.253)
 deck(4.492,5.96,-39.552,-37.744,floor)
 deck(2.92,4.485,-36.342,-34.85,turn)
 deck(4.485,5.939,-36.67,-34.85,turn)
 deck(2.921,4.346,-36.334,-34.85,upper)
 // 大柱と柱脚。ベースの下面は各位置の地面にめり込ませ、柱が浮く隙間を残さない。
 for(const [x,z,h,t]of [[2.815,-40.052,floor,.183],[2.827,-35.035,upper,.172]]){
   const y=plotLevel(x,z)
   box(x-.163,x+.163,y-.035,y+.071,z-.163,z+.163,0x6d6861,0)
   box(x-.143,x+.143,y+.071,y+.099,z-.145,z+.145,black)
   const r=t*.5
   box(x-.012,x+.012,y+.099,h-.037,z-r,z+r,black)
   for(const d of [-1,1]){
     box(x-r,x+r,y+.099,h-.037,z+r*d-.009,z+r*d+.009,edge)
     for(const e of [-1,1])B.rod(V(x+d*.117,y+.099,z+e*.116),V(x+d*.117,y+.123,z+e*.116),.013,light,steel,6)
   }
   box(x-.05,3.079,h-.241,h-.044,z-.099,z+.099,edge)
 }
 // 上下の横材と直線の縦桟。裏の外側で検出した約9cm間隔を携帯でも維持。
 const guardrail=(x,z,h,u,v,w,n)=>{
   const at=(j,dy)=>{const a=j/n;return V(x+(u-x)*a,h+(w-h)*a+dy,z+(v-z)*a)}
   B.rod(at(0,1.033),at(n,1.033),.021,guard,steel,mobile?5:7)
   B.rod(at(0,.122),at(n,.122),.013,guard,steel,4)
   for(let j=0;j<=n;j++){
     const post=j===0||j===n||j%12===0
     B.rod(at(j,post?-.052:.119),at(j,1.032),post?.017:.0065,post?edge:guard,steel,post?4:3)
   }
 }
 // 段数には最後の踊り場への蹴上げを含める。各踏板は独立させ、下地の折れと段鼻をそろえる。
 const flight=(l,r,z0,y0,z1,y1,steps)=>{
   const d=(z1-z0)/(steps-1),rise=(y1-y0)/steps,s=Math.sign(d)
   for(let i=0;i<steps-1;i++){
     const z=z0+d*i,h=y0+rise*(i+1)
     box(l+.027,r-.027,h-.035,h,z-.012*s,z+d,tread)
     box(l+.027,r-.027,h-.037,h-.003,z-.017*s,z-.012*s,light)
     box(l+.037,r-.037,h-.074,h-.035,z+.009*s,z+.025*s,edge)
   }
   for(const x of [l,r]){
     // 斜めの両桁。厚みを持たせ、階段の裏から開放部分と支持の両方が見える。
     const A=V(x,y0+rise-.089,z0),D=V(x,y1-.089,z1),center=A.clone().lerp(D,.5)
     B.block(center,V(.056,0,0),V(0,.28,0),D.clone().sub(A),edge,steel)
     guardrail(x,z0,y0+rise,x,z1,y1,Math.round(Math.abs(z1-z0)/.091))
   }
 }
 flight(2.934,4.335,-40.113,plotLevel(3.61,-40.113),-36.342,turn,15)
 flight(4.508,5.921,-36.67,turn,-37.744,floor,5)
 flight(2.934,4.335,-39.552,floor,-36.334,upper,13)
 // 高い棟の縁、下・上の踊り場と折り返しの接続部。水平部分でも縦桟の間隔を維持。
 for(const [l,z,x,v,h,n]of [
   [3.955,-47.86,3.955,-41.775,floor,66],[3.955,-41.775,2.934,-41.775,floor,11],
   [2.934,-41.775,2.934,-39.552,floor,24],[4.508,-39.552,4.508,-37.744,floor,20],
   [2.934,-36.342,2.934,-34.916,turn,16],[5.921,-36.67,5.921,-34.916,turn,19],
   [2.934,-36.334,2.934,-34.916,upper,16],[4.335,-36.334,4.335,-34.916,upper,16],
   [4.335,-36.342,4.335,-36.67,turn,4],[4.335,-36.67,4.508,-36.67,turn,2]
 ])guardrail(l,z,h,x,v,h,n)
 for(const [x,z,h,span] of [[4.51,-37.744,floor,.16],[5.921,-37.744,floor,.16],[4.51,-36.67,turn,.165],[5.921,-36.67,turn,.165]]){
   box(x-.025,x+.025,h+.98,h+1.054,z-.026,z+.026,guard)
   B.rod(V(x,h+1.013,z),V(x,h+1.04+span,z),.016,edge,steel,5)
 }
 // 二階。高い棟の東面は両開き、傍らに庇のある片開き。原寸は点群反射の範囲で推定。
 // 戸の灰茶は、隣の壁の約0.5倍の明るさ（測量点群のカメラ73対145、実写152も約0.48倍）。
 const door=(a,b,base,head,mid,canopy)=>{
   box(5.92,5.978,base-.011,head,a,b,deep)
   const panel=(u,v)=>{
     box(5.889,5.922,base+.027,head-.038,u,v,0x6c6562)
     for(const h of [base+.254,base+(head-base)/2,head-.283]){
       const k=u===a+.038?u:v
       B.rod(V(5.882,h-.069,k),V(5.882,h+.069,k),.013,0x918683,steel,6)
     }
   }
   if(mid){
     panel(a+.038,mid-.006);panel(mid+.006,b-.038)
   }else panel(a+.038,b-.038)
   const k=mid?mid+.089:b-.118
   box(5.85,5.891,base+.998,base+1.057,k-.026,k+.026,0x807b76)
   box(5.827,5.852,base+1.01,base+1.032,k-.013,k+.119,0xb5ada6)
   box(5.84,5.973,base,base+.026,a,b,0x736b63)
   if(canopy)box(5.96-canopy,5.97,head+.071,head+.137,a-.114,b+.114,black)
 }
 door(-44.619,-41.789,floor,5.588,-43.204,.11)
 door(-41.155,-40.165,floor,5.216,null,.605)
 // 低い棟の戸と庇。上の踊り場から開口上端までと庇の出は竣工形状で補間。
 box(3.19,3.97,upper,upper+2.1,-34.88,-34.8,black)
 box(3.25,3.91,upper+.04,upper+2.02,-34.9,-34.88,dark)
 box(3.66,3.814,upper+1.105,upper+1.145,-34.967,-34.9,0xb6aba5)
 box(3.15,4,upper+2.21,upper+2.46,-35.47,-34.81,black)
 louvre((x,y,d)=>V(x,y,-34.815-d),2.8,3.78,upper+2.534,.5,mobile?3:5)
 // 下の地盤は傾斜している。元の平坦面との間で外壁が切れないよう、木部の下の基礎をつなぐ。
 for(const [z0,z1]of [[-45.41,-41.5],[-41.5,-37.45],[-37.45,-34.82]]){
   const y0=plotLevel(5.94,z0),y1=plotLevel(5.94,z1)
   B.quad(V(5.949,y0-.06,z0),V(5.949,y1-.06,z1),V(5.949,.218,z1),V(5.949,.218,z0),0xa58d74,0)
 }
 // P1045076の横引き二枚窓、細い縦窓の付いた扉と奥の扉。
 const face=(a,b,c,d,t,out=.05,k=steel)=>box(5.96-out,5.96,c,d,a,b,t,k)
 face(-44.63,-42.731,.621,1.663,black)
 face(-44.578,-43.708,.677,1.612,0x343535,.064)
 face(-43.677,-42.782,.677,1.612,0x3c403e,.065)
 const windowsill=0x55514e
 face(-44.68,-42.68,.602,.637,windowsill,.107)
 const h=plotLevel(5.94,-42.003)
 door(-42.46,-41.535,h,1.78,null,0)
 face(-41.87,-41.794,h+.529,h+1.854,0x94938d,.086)
 door(-39.9,-38.98,plotLevel(5.94,-39.45),1.657,null,0)
}

// 139-2、補12号7番07、06OC95894E。黒い戸に直交する四箱と奥の一箱。
// 土の色、支えの細部、葉形と枝ぶりは近似。株数や樹種は断定せず、葉が密な列とその切れ目を測定位置に置く。
const screenBeds=[
 [41.754,-10.35,0],[42.503,-10.356,0],[43.252,-10.371,0],[44.001,-10.38,0],
 [44.217,-11.355,1]
]
export function serviceBarrier(x,z){
 if(z< -10.0&&z> -12.04)for(const [a,b,t] of screenBeds){
   if(Math.abs(x-a)<(t?.394:.589)&&Math.abs(z-b)<(t?.596:.392))return true
 }
 return false
}
export function serviceScreen(B,V,steel,mobile){
 const metal=0x8c8882,angle=0x766e61,trunk=0x665438
 let seed=346
 const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const shade=[0x2a4016,0x314e28,0x406326,0x4a6d24,0x597a31,0x6f8a3c]
 const tube=(x,z,y,a,b,h,r=.009,col=angle)=>B.rod(V(x,y,z),V(a,h,b),r,col,steel,5)
 for (const [x,z,t] of screenBeds){
   const q=(a,y,b)=>t?V(x+b,y,z-a):V(x+a,y,z+b)
   const box=(a,y,b,l,h,w,c,k=steel)=>B.block(q(a,y,b),V(t?0:l,0,t?-l:0),V(0,h,0),V(t?w:0,0,t?0:w),c,k)
   box(0,.139,0,.743,.278,.31,metal)
   box(0,.28,0,.709,.006,.268,0x393126,0)
   for(const f of [-1,1]){
     box(0,.277,f*.15,.745,.025,.024,0xada69e)
     box(f*.363,.277,0,.019,.025,.296,0x969187)
     box(0,.031,f*.155,.743,.011,.005,0x736e68)
   }
 }
 // 表土の前後へ出た三つの足。枠の薄い横桟は植え箱の長辺に沿う。
 for(const [x,z]of [[41.693,-10.35],[43.003,-10.363],[44.266,-10.38]]){
   B.box(x,.014,z,.044,.028,.532,angle,steel)
   tube(x,z-.183,.024,x,z-.177,1.928,.013)
 }
 for(const y of [.46,1.068,1.87])tube(41.49,-10.526,y,44.331,-10.559,y)
 // 上の反射の密なかたまり。高さは隣接路の地表から測った。点群で少し張り出す方向へ頂部を傾ける。
 const crowns=[
   [41.49,-10.36,41.43,-10.33,2.77,.23],[41.879,-10.365,41.865,-10.215,2.682,.242],
   [42.27,-10.352,42.293,-10.197,2.646,.249],[42.657,-10.342,42.512,-10.256,2.516,.226],
   [43.016,-10.36,43.04,-10.249,2.866,.284],[43.422,-10.392,43.404,-10.196,2.594,.212],
   [43.81,-10.39,43.739,-10.119,2.717,.251],[44.229,-10.408,44.319,-10.445,2.637,.234],
   [44.233,-11.161,44.265,-11.209,2.568,.244],[44.219,-11.546,43.889,-11.497,2.811,.272]]
 for(const [x,z,u,v,h,r] of crowns){
   const p=V(x,.282,z),tip=V(u,h-.076,v),n=mobile?21:30
   B.rod(p,tip,.019,trunk,0,5,.004)
   const phase=rng()*Math.PI
   for(let i=0;i<n;i++){
     const b=(i+.18+rng()*.55)/n
     const angle=phase+i*2.3999+rng()*.55
     const side=V(-Math.sin(angle),.06*Math.cos(angle),Math.cos(angle))
     const away=V(Math.cos(angle),0,Math.sin(angle))
     const len=r*(.67+.53*rng())*(1-.61*Math.max(0,(b-.82)/.18))
     const start=p.clone().lerp(tip,b),end=start.clone().addScaledVector(away,len)
     end.y+=.06+Math.min(1,1-b)*(.19*rng()+.058)
     const mid=start.clone().lerp(end,.57)
     mid.y-=.035
     const joint=side.clone().multiplyScalar(.012)
     B.quad(start.clone().sub(joint),start.clone().add(joint),end.clone().addScaledVector(joint,.14),end.clone().addScaledVector(joint,-.14),0x58492b)
     // 一つの枝につき葉の向き・明度・先端の反りを変える。奥にも小枝の葉を残す。
     const pairs=mobile?3:4
     for(let j=0;j<pairs;j++)for(const f of [-1,1]){
       const t=(j+.11+rng()*.26)/pairs,y=rng()*.14-.035
       const root=(t<.57?start.clone().lerp(mid,t/.57):mid.clone().lerp(end,(t-.57)/.43))
       const delta=side.clone().multiplyScalar(f*(.058+.093*rng())).addScaledVector(away,.036+.096*rng())
       delta.y=y+.027
       const a=root.clone().addScaledVector(delta,.48)
       a.y+=.029
       const half=V(-delta.z,(rng()-.51)*.14,delta.x).setLength((.027+.031*rng())*(mobile?1.2:1))
       const tinge=shade[Math.min(5,Math.floor(rng()*3.1+b*1.28+t*1.83))]
       B.quad(root,a.clone().add(half),root.clone().add(delta),a.clone().sub(half),tinge)
     }
   }
 }
}
