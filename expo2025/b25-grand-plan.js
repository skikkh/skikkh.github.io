// B25-2 グランドフードコート（風の広場マーケットプレイスD）。位置・寸法・歩ける範囲。立体と通行判定が同じ数値を使う。
// 店の座標: s は奥の壁と平行で入って右、t は奥が正、y は会場の高さ（m）。正面だけは壁に沿った a（右）と q（店内へ）で表す。
// 2025年7月11日の来場者写真2枚（入口の外と客席）の撮影位置を連立で解き、柱・垂れ壁・品書き・卓の位置を求めた。
const {abs,min,max,hypot,floor,ceil,round,sin,cos}=Math
const A=-.3083440528,B=.9512749051,theta=.272747
export const turn=theta
const S=sin(theta),C=cos(theta)
// kit の座標は x=s、z=−t（手前が正）。原点と x 軸の向き。
export const origin=[-661.7011,-560.7429,A*C-B*S,B*C+A*S]
export const toWorld=(x,z)=>[origin[0]+x*origin[2]-z*origin[3],origin[1]+x*origin[3]+z*origin[2]]
export const toHall=(X,Z)=>{const a=X-origin[0],b=Z-origin[1];return [a*origin[2]+b*origin[3],a*origin[3]-b*origin[2]]}
export const fromFront=(a,q)=>[a*C-q*S,a*S+q*C]
export const toFront=(s,t)=>[s*C+t*S,t*C-s*S]
export const worldAt=(s,t)=>toWorld(s,-t)
export const F=.02,EYE=1.67
// 正面の戸。既存の枠 utility-parts 155 の30〜35と同じ間口。
export const door={a0:23.159,a1:25.735,top:2.298,rail:2.334,head:2.982}
export const facade={a0:-6.574,glass:-.236,a1:30.688,q:.052,top:3.0242}
// 正面のガラスの縦枠（既存の155の枠の位置）
export const mullions=[0,1.04,2.254,3.471,4.641,5.767,6.851,8.065,9.147,10.305,11.527,12.623,13.743,14.847,16.06,17.273,18.426,19.55,20.696,21.784,23.159,25.735,27.144,28.212,29.35,30.416]
// 店名の額。既存の155の箱（索引85）の前面
export const sign={a0:23.686,a1:25.156,y0:2.4135,y1:2.9425,q:-.068}
// 外形の内側
export const hall={left:-6.24,right:29.42,back:31.76,partition:-2.45,line:27.7,glassEnd:23.4}
export const roof=5.36
// 柱。wrap は下の印刷巻き（.56角、高さ2.51）
export const columns=[
 {s:8.45,t:16.72,wrap:'takeout'},{s:18.65,t:16.72,wrap:'meat'},{s:8.45,t:25.1,wrap:'bowls'},
 {s:-1.75,t:25.1,wrap:'takeout'},{s:18.65,t:25.1,wrap:'biryani'},{s:8.45,t:8.3},{s:28.9,t:8.75}
]
export const wrapHalf=.28,wrapTop=2.51
// 橙の垂れ壁 y2.50〜4.46
export const bands={y0:2.5,y1:4.46,t1:16.72,s2:8.45,t3:25.1,thick:.12}
export const boards=[
 {name:'mixed',s0:10.56,s1:12.62},{name:'pale',s0:13.28,s1:15.28},{name:'turkey',s0:15.96,s1:17.92},{name:'italy',s0:19.80,s1:21.73}
]
export const boardY=[2.58,3.43]
// 提供台。line は灯の付いた表示面、edge は客側の縁。
export const counter={over:.37,top:.97,under:.86,led:1.94,menu0:1.97,menu1:2.83,hedge:3.25}
export const left={s:-2.45,t0:17.9,t1:27.06,menus:[['italian',18.4,21.47],['turkish',21.47,23.75],['orange',24.65,26.75]],post:[22.97,23.29]}
export const back={t:27.7,s0:-1.6,s1:18.5,menus:[['yellow',.70,4.79],['bangla',7.29,11.35],['cyan',14.37,18.43]]}
// 隅の柱型と、右奥のベージュの壁
export const pier=[-3.7,-1.6,27.06,27.94]
export const poster={s0:19.11,s1:23.27,t:27.9,top:3.1}
export const rack=[23.62,25.0,27.94,28.4]
export const recess=25.05,dark=28.9
// 卓。[中心s, 中心t, 根拠]。根拠 1=写真で縁か角を測った、0=写真に写るが個々の位置は測れない。
const measured=[[19.30,10.28],[18.87,12.76],[17.63,12.76],[11.74,15.30],[13.01,15.30],[15.13,15.29],[17.05,15.45],[19.80,15.79],[21.95,15.76],[19.80,17.65],[19.62,21.34]]
const seen=[]
for(const t of [17.55,19.42,21.30,23.17])for(const s of [6.46,7.70,11.74,12.98,15.13,17.05])seen.push([s,t])
for(const t of [19.42,21.30,23.17])for(const s of [2.60,3.84])seen.push([s,t])
seen.push([19.70,19.50],[19.66,23.10],[21.95,17.66],[21.95,19.56])
// C1 の柱の巻きに触れる席は外す（柱は t16.72）
export const tables=[...measured.map(([s,t])=>({s,t,sure:1})),...seen.map(([s,t])=>({s,t,sure:0}))]
export const table={w:1.2,d:.75,h:.72}
// 椅子は長辺に2脚ずつ。色は写真で見えた4色、並びは写真で確かめた脚だけ固定。
export const palette=[0xc9b58c,0xb9b03a,0x24272b,0x1f7080]
const fixed={'19.3,10.28':[0,3,0,2],'18.87,12.76':[0,0,0,0],'17.63,12.76':[0,0,2,2],'19.8,15.79':[2,1,1,2],'21.95,15.76':[2,0,1,0],'19.8,17.65':[1,2,0,2]}
export const chair={w:.46,d:.46,h:.8,seat:.45}
export const chairs=[]
tables.forEach((p,i)=>{
 const c=fixed[p.s+','+p.t]
 for(let j=0;j<4;j++){
  const side=j<2?-1:1,x=(j%2?1:-1)*.29,pull=.17+.05*((i*7+j*5)%4)/3
  const near=i===7&&side<0||i===8&&side<0
  chairs.push({s:p.s+x,t:p.t+side*(table.d/2+(near?.42:pull)),face:side,color:palette[c?c[j]:[2,0,2,1,2,2,0,3,1,2,0][(i*5+j*3+(i>>2))%11]],i})
 }
})
// 正面のガラス沿いの席（入口の写真で窓越しに見える3脚と、その向きから置いた卓1台）。a, q, 向き
export const windowTable=[27.05,1.55]
export const windowChairs=[{a:26.35,q:.86,face:1,color:palette[3]},{a:27.0,q:.92,face:1,color:palette[0]},{a:18.42,q:.95,face:0,color:palette[1]}]
// 列を分ける赤いベルト。支柱の [s,t]。写真10の2本と、同じ帯が続く先の1本。
export const posts=[[-1.48,21.41],[-.77,21.28],[.42,21.06]]
// 入口まわり [a0,a1,q0,q1]
export const mat=[23.42,24.95,.2,1.75]
export const easel=[23.14,23.72,.34,.98]
export const cone={a:25.27,q:.62,r:.2}
export const blackboard=[25.28,25.80,.98,1.46]
// 開いた引き戸。左右とも窓の内側に重なる。[a0,a1]
export const leaves=[[21.83,23.13],[25.76,27.06]],leafQ=.17
// 吊り物。提灯は写真2枚の交点から。a,q,y（球の中心）
export const lanterns=[
 {a:17.62,q:7.82,y:3.0,kind:'white'},{a:19.94,q:7.82,y:3.0,kind:'white'},{a:22.13,q:7.82,y:3.0,kind:'white'},{a:23.62,q:7.11,y:3.02,kind:'white'},
 {a:18.43,q:8.36,y:2.92,kind:'yellow'},{a:20.78,q:8.34,y:2.93,kind:'yellow'},{a:23.27,q:8.38,y:2.95,kind:'yellow'},
 {a:23.59,q:6.02,y:2.88,kind:'yellow'},{a:23.72,q:4.58,y:3.05,kind:'blue'}
]
export const rails=[{q:7.82,a0:6,a1:28.8},{q:8.36,a0:6,a1:28.8},{q:6.02,a0:14,a1:28.8},{q:4.58,a0:14,a1:28.8}],railY=3.36
// 灯具。直管は t 方向 1.2m、角形は .6角。[s,t,y]
export const tubes=[[12.8,14.2,2.95],[16.3,14.5,2.95],[21.36,14.1,2.8],[22.12,15.55,3.55],[9.3,14.2,2.95],[5.8,14.2,2.95],[2.3,14.2,2.95],
 [16.3,18.6,2.95],[12.8,18.6,2.95],[19.8,18.6,2.95],[23.3,18.9,2.95],[16.3,22.6,2.95],[12.8,22.6,2.95],[19.8,22.6,2.95],[5.2,19.4,2.95],[1.7,19.4,2.95],[5.2,23.0,2.95],[1.7,23.0,2.95],[21.4,26.0,2.95],[14.5,26.4,2.95],[5.2,26.4,2.95]]
export const squares=[[17.25,12.85,3.65],[21.4,8.6,3.5],[13.0,9.6,3.5],[8.45,11.6,3.5],[3.8,9.6,3.5],[17.2,20.4,3.5],[13.2,20.6,3.5],[21.6,21.6,3.5],[26.4,14.6,3.5],[26.4,21.0,3.5]]
export const coolers=[[17.95,14.7,3.3],[21.9,9.4,3.4],[11.6,10.6,3.4]]

// ---- 歩ける範囲 ----
// 体の半幅。目の高さまである物は、近くへ寄っても画面が面を突き抜けないよう広く取る。
const body=.2,tall=.3
// 通れない範囲 [s0,s1,t0,t1]
export const stops=[
 [-6.6,hall.partition+.06,-3,left.t0],                         // 左の仕切り
 [-6.6,left.s+counter.over,left.t0,33],                        // 左の提供台と厨房
 [-6.6,back.s1,back.t-counter.over,33],                        // 奥の提供台と厨房
 [back.s1,poster.s0,27.42,33],[poster.s0,poster.s1,poster.t-.05,33],
 [poster.s1,30,27.9,33],                                       // 右奥は関係者側
 [hall.right-.1,30.5,7,33],
 ...columns.map(({s,t,wrap})=>wrap?[s-.28,s+.28,t-.28,t+.28]:[s-.14,s+.14,t-.14,t+.14]),
 pier
]
// 椅子と列の支柱・ベルトは、体の半幅を詰めて数える。
const low=tables.map(({s,t})=>[s-table.w/2,s+table.w/2,t-table.d/2,t+table.d/2])
export const light=[
 ...chairs.map(({s,t})=>[s-.21,s+.21,t-.21,t+.21]),
 ...posts.map(([s,t])=>[s-.15,s+.15,t-.15,t+.15])
]
// 正面の壁に沿う物は a, q で持つ。
export const frontStops=[
 [facade.a0-.5,door.a0+.05,-.2,.08],[door.a1-.18,facade.a1+.3,-.2,.08],
 [leaves[0][0],leaves[0][1],.1,.24],[leaves[1][0]-.03,leaves[1][1],.1,.24],
 easel,[cone.a-cone.r,cone.a+cone.r,cone.q-cone.r,cone.q+cone.r],blackboard,
 [windowTable[0]-.6,windowTable[0]+.6,windowTable[1]-.375,windowTable[1]+.375],
 ...windowChairs.map(({a,q})=>[a-.21,a+.21,q-.21,q+.21])
]
const belts=posts.slice(1).map((p,i)=>[posts[i],p])
const CELL=.1,X0=-6.6,Y0=-3,NX=372,NY=360
let grid
function build(){
 grid=new Uint8Array(NX*NY)
 const near=(s,t,[a,b,c,d],r)=>hypot(max(a-s,0,s-b),max(c-t,0,t-d))<r-1e-6
 const mark=(r,m)=>{for(let j=max(0,floor((r[2]-m-Y0)/CELL));j<=min(NY-1,ceil((r[3]+m-Y0)/CELL));j++)for(let i=max(0,floor((r[0]-m-X0)/CELL));i<=min(NX-1,ceil((r[1]+m-X0)/CELL));i++)if(near(X0+i*CELL,Y0+j*CELL,r,m))grid[j*NX+i]=1}
 for(const r of stops)mark(r,tall)
 for(const r of low)mark(r,body)
 for(const r of light)mark(r,.12)
 for(const [p,q] of belts){const l=hypot(q[0]-p[0],q[1]-p[1]);for(let k=0;k<=l;k+=.05){const s=p[0]+(q[0]-p[0])*k/l,t=p[1]+(q[1]-p[1])*k/l;mark([s,s,t,t],.17)}}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const [a,q]=toFront(X0+i*CELL,Y0+j*CELL);if(q<3)for(const [n,r] of frontStops.entries())if(near(a,q,r,q<-.05?0:n<4?tall:body)){grid[j*NX+i]=1;break}}
 // 椅子の間などに残る、戸から歩いて行けない床は閉じる。
 const [s0,t0]=fromFront(24.42,.6),q=[round((t0-Y0)/CELL)*NX+round((s0-X0)/CELL)],reach=new Uint8Array(NX*NY);reach[q[0]]=1
 for(let n=0;n<q.length;n++)for(const d of [1,-1,NX,-NX]){const k=q[n]+d;if(k>=0&&k<grid.length&&!grid[k]&&!reach[k]&&inside(X0+k%NX*CELL,Y0+floor(k/NX)*CELL)){reach[k]=1;q.push(k)}}
 for(let k=0;k<grid.length;k++)if(!reach[k]&&toFront(X0+k%NX*CELL,Y0+floor(k/NX)*CELL)[1]>=.1)grid[k]=1
}
export function free(s,t){
 if(!grid)build()
 const i=round((s-X0)/CELL),j=round((t-Y0)/CELL)
 return i>=0&&j>=0&&i<NX&&j<NY&&!grid[j*NX+i]
}
export const inside=(s,t)=>s>-6.34&&s<29.54&&t<31.88&&toFront(s,t)[1]>=0
// 数値=その高さの床、false=入れない、undefined=この店は関与しない。
export function access(X,Z,eye){
 const [s,t]=toHall(X,Z)
 if(s<-7.5||s>31||t<-3||t>33)return
 const [a,q]=toFront(s,t),sill=q>=-.9&&q<0&&a>door.a0+.32&&a<door.a1-.46
 if(!sill&&!inside(s,t))return
 const y=q<0?F*max(0,1+q/.9):F
 // 上空や別の高さからの問い合わせには答えない。
 if(eye!==undefined&&abs(eye-EYE-y)>.9)return
 if(sill)return y
 return free(s,t)?y:false
}
