// 柱形状と歩行判定が共有する点群由来の位置。半径には輪と展示のわずかな出を含まない。
export const emiratesMeasured=[[6.348,-35.507,0.693],[12.354,-34.468,0.587],[8.371,-33.408,0.805],[2.358,-31.452,0.702],[14.343,-30.412,0.81],[-1.668,-30.529,0.594],[6.342,-29.458,0.596],[-6.601,-28.485,0.8],[20.355,-28.413,0.733],[12.402,-27.436,0.82],[4.411,-27.485,0.628],[24.353,-27.416,0.606],[-5.653,-26.507,0.613],[0.366,-26.463,0.601],[14.391,-26.453,0.696],[-1.704,-24.471,0.806],[2.376,-24.479,0.714],[18.362,-24.441,0.605],[6.287,-23.461,0.797],[-6.677,-22.518,0.919],[-3.643,-22.462,0.613],[2.367,-21.449,0.705],[-5.651,-20.472,0.702],[0.392,-20.458,0.617],[24.35,-19.448,0.788],[8.275,-19.448,0.836],[-3.663,-18.488,0.593],[2.403,-17.44,0.798],[-5.642,-16.464,0.894],[-1.637,-16.456,0.812],[-3.641,-14.451,0.704],[4.353,-13.483,0.604],[-6.68,-12.493,0.791],[6.307,-11.485,0.697],[10.338,-11.431,0.878],[2.354,-10.476,0.812],[-3.685,-8.475,0.691],[14.288,-8.403,0.649],[6.37,-7.411,0.637],[10.318,-7.48,0.626],[-5.695,-6.479,0.798],[0.3,-6.469,0.798],[16.237,-6.395,0.539],[4.275,-5.472,0.876],[-1.667,-4.504,0.9],[12.298,-4.412,0.676],[-3.701,-2.495,0.793],[14.31,-2.451,0.816],[0.309,-2.466,0.597],[18.305,-2.42,0.676],[6.305,-1.487,0.762]]
// 末尾の2本は、点群の低・中・高の3帯とも残差3〜4cmで円弧に乗り、ほかの柱と同じ2m格子に並ぶ。
export const emiratesExtra=[[-5.647,-38.505,.600],[-6.653,-36.498,.904],[-1.613,-36.478,.704],[2.357,-36.476,.579],[-3.632,-32.456,.897],[10.422,-23.441,.763],[30.368,-23.439,.788],[28.364,-21.373,.648],[20.327,-20.456,.774],[16.358,-18.450,.598],[26.363,-17.415,.602],[16.372,-14.465,.792],[12.357,-13.439,.618],[.314,-12.486,.892],[-6.705,-4.536,.638],[22.420,-31.450,.690],[28.350,-29.450,.690],
 // 第212回：会期中の館内写真5枚の撮影位置を既知の柱から解き、床際と左右の縁を合わせた14本。どれも2m格子の交点に乗る。
 [8.350,-15.450,.620],[12.350,-18.450,.600],[20.350,-15.450,.840],[24.350,-11.450,.700],[26.350,-7.450,.670],[36.350,-7.450,.690],[38.350,-19.450,.680],[42.350,-25.450,.560],[44.350,-5.450,.670],[50.350,-21.450,.680],[50.350,-15.450,.780],[50.350,-13.450,.580],[52.350,-23.450,.650],[54.350,-21.450,.580]]
const columns=[...emiratesMeasured,...emiratesExtra]
const pose=[269.231127,88.590045,.4340454,-.900891]
// 会場座標と館の座標。u は正面のガラスから奥へ、v は館内を向いて右が正。
export const emiratesLocal=(x,z)=>{
 const X=x-pose[0],Z=z-pose[1]
 return [pose[3]*X-pose[2]*Z,pose[2]*X+pose[3]*Z]
}
// 測量屋根の折れ。天井灯・柱頭・ガラスの上端が同じ値を使う。
export const emiratesRoof=[[-8.46,16.029],[-5.594,14.743],[.395,12.49],[6.373,11.091],[12.433,10.236],[18.391,9.816],[44.809,9.695],[59.12,9.63]]
export function emiratesRoofAt(u){
 let k=1;while(k<emiratesRoof.length-1&&emiratesRoof[k][0]<=u)k++
 const [a,h]=emiratesRoof[k-1],[b,t]=emiratesRoof[k]
 return h+(t-h)*(u-a)/(b-a)
}
// 天井から下がる筒形の灯具 [奥行きu,[点灯しているv],[消えているv]]。夜景 首4 で位置と点灯を読めた6列だけ。
// 奥の列と器具の向きは写真で確かめられないため置かない。
export const emiratesLamps=[[-8.2,[-37.44,-35.69,-35.26,-34.85,-27.32,-24.98,-21.19,-18.41,-15.22,-11.45,-8.67,-4.69,-3.08],[-40.49,-40.06,-23.86,-23.45,-18.13,-16.01,-15.62,-8.13,-7.74]],
 [-5.85,[-38.47,-33.38,-31.60,-31.20,-24.66,-21.13,-15.12,-14.26,-8.09,-2.29,-1.22,-0.11],[-32.39,-31.99]],
 [-2.98,[-37.85,-36.46,-35.38,-34.96,-12.45,-9.83,-6.24,-.20],[-25.83]],
 [-0.1,[-35.94,-35.51,-29.75,-21.57,-8.81,-7.99],[-26.41,-26.06,-17.40,-8.40]],
 [2.85,[-34.24,-27.85,-26.20,-19.29,-7.57,-7.09,-3.33],[]],
 [5.8,[-35.52,-35.14],[]]]
// 床の外形。測量モデル 3-47-0 の壁の足元。奥の端面は斜め、海側の側壁も斜めに開く。
export const emiratesOutline=[[-8.43,-.03],[44.81,.05],[59.11,-22.86],[-8.40,-41.03]]
export const emiratesSide=u=>-41.03+.26919*(u+8.40)
// 正面の扉 [左端v,右端v,高さ,開いているか]。
// 開閉は会期映像に合わせる：入口は右の組（xo-Qa4gji8Q 25秒）、出口は中央の組（夜景 首0）。
export const emiratesDoors=[[-34.64,-32.69,2.437,0],[-32.29,-30.34,2.397,1],[-29.90,-27.95,2.437,0],[-12.98,-11.03,2.436,0],[-10.63,-8.68,2.396,0],[-8.24,-6.29,2.436,1],[-2.30,-.23,2.352,0]]
// レストランを囲む低い曲面の壁。40秒の館内図の形を、床近くの点群の3区間へ合わせた円弧。
// 売場側の端は小部屋の壁に続く。高さは点群の低い帯だけに現れることからの近似。
export const emiratesCurve=(()=>{
 const p=[[6.40,-30.20],[7.35,-30.02],[8.20,-29.50]],c=[19.3,-36.1],r=12.7
 for(let a=145;a>=27;a-=6){const t=a*Math.PI/180;p.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)])}
 const [x,z]=p[p.length-1];p.push([31.15,emiratesSide(31.15)+.12]);return p
})()
// 売場の奥の小部屋。左の壁は上端が丸く、右の仕切りは曲面の壁の付け根へ続く。
export const emiratesRoom=[
 [[.80,-30.20],[.80,-31.70],[1.02,-32.55],[1.62,-33.18],[2.42,-33.42]],
 [[.80,-30.20],[6.40,-30.20]],
 [[3.80,-34.30],[3.80,-31.10],[3.98,-30.55],[4.42,-30.20]]
]
export const emiratesLow=1.12
// 入口の右のガラス際に立つ真鍮色の誘導柱。25秒の床から。
export const emiratesPosts=[[-7.95,-3.72]]
// 縦割り材を巻いた円筒の台 [u,v,半径,高さ]。35秒（前の2つ）と30秒の画像で、左右の端・床際・天板の縁から解いた値。
export const emiratesPlinths=[[.93,-9.40,.25,.97],[2.70,-6.47,.38,.97],[-1.77,-6.67,.31,.80],[1.79,-4.42,.17,.77]]
// 編んだ縄を巻いた円卓 [u,v,半径,高さ,題字の有無]。60秒の宇宙の展示。
export const emiratesTables=[[-2.39,-20.97,.885,.80,1]]
// 上面が傾いた麻縄巻きの説明台 [u,v,裾の半径,上の半径,中心の高さ,高い側の方位,傾き]。
// 宇宙・医療・サステナビリティの区画の入口側に1つずつ。以前「低い円卓」とした物は1つ目。
export const emiratesBoards=[[3.73,-16.08,.385,.485,.375,-1.73,.20],[12.32,-16.65,.385,.485,.375,-1.60,.22],[21.10,-10.33,.385,.485,.40,.75,.24]]
// ヤシの葉を編んだロケット。3方向の写真の柱から撮影位置を解いて求めた中心と、補助の向き。
export const emiratesRocket={u:5.00,v:-19.07,turn:.284,arm:.755}
// 操作卓 [u,v,画面を見る人が向く方位]。ロケットの4つの画面と太陽光の台の4方向に、2台ずつ組で並ぶ。
const pairs=(u,v,r,turn,half)=>[0,1,2,3].flatMap(k=>[-half,half].map(d=>{const a=turn+k*Math.PI/2+d;return [u+r*Math.cos(a),v+r*Math.sin(a),turn+k*Math.PI/2+d*.55+Math.PI]}))
// 太陽光の円形の台 [u,v,半径,高さ]。
export const emiratesSolar=[21.20,-6.45,2.0,.30]
export const emiratesConsoles=[...pairs(emiratesRocket.u,emiratesRocket.v,1.48,emiratesRocket.turn+Math.PI/4,.36),...pairs(emiratesSolar[0],emiratesSolar[1],2.95,.318,.127)]
// 医療の織機形の長い卓。始点・向き・長さ・幅。始点に枠付きの織物が立つ。奥の端は柱に隠れるので、脚の間隔からの近似。
export const emiratesLoom={u:15.23,v:-16.46,yaw:-.4363,length:6.0,width:1.0}
const loomAt=(s,w)=>{const {u,v,yaw}=emiratesLoom,c=Math.cos(yaw),n=Math.sin(yaw);return [u+c*s-n*w,v+n*s+c*w]}
export const emiratesLoomAt=loomAt
// 伝統の区画。円形の画面 [u,v,正面の方位]。直径3.5m、中心の高さ2.05m。
export const emiratesScreens=[[34.38,-22.76,2.115],[41.05,-15.60,3.042],[34.32,-9.79,-2.157]]
// 奥の部屋の壁。見える面の床際は写真から。side は外壁まで見えない部分をつないだ面。
// 中央の部屋の二つの戸 [方位の始め,終わり,開いているか]。高さ2.3m、幅約1m。
export const emiratesHallDoors=[[3.790,4.010,1],[2.405,2.600,0]]
const arc=(u,v,r,a,b,n)=>[...Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),...emiratesHallDoors.flatMap(d=>d.slice(0,2))].sort((p,q)=>q-p).map(t=>[u+r*Math.cos(t),v+r*Math.sin(t)])
export const emiratesHalls=[
 {kind:0,print:3.42,top:4.10,wall:[[36.10,-25.10],[36.32,-24.62],[36.60,-24.12],[37.05,-23.62],[37.70,-23.27],[38.50,-23.12],[39.25,-23.28],[39.90,-23.70],[40.50,-23.38],[41.20,-23.08],[42.00,-22.86],[42.70,-22.88],[43.40,-23.15],[43.95,-23.60]],side:[[35.80,-29.05],[36.10,-25.10]],back:[[43.95,-23.60],[44.30,-24.60],[44.35,-26.78]]},
 {kind:1,print:3.42,top:4.10,wall:[[44.72,-20.05],[45.30,-20.45],[45.95,-21.05],[46.65,-21.85],[47.25,-22.75],[47.70,-23.75]],back:[[47.70,-23.75],[47.95,-24.70],[48.05,-25.78]]},
 {kind:2,print:4.47,top:5.12,wall:arc(47.20,-15.70,4.70,Math.PI*1.335,Math.PI*.675,28)},
 {kind:3,print:4.60,top:4.60,wall:[[44.95,-11.62],[44.10,-11.25],[43.30,-10.88],[42.55,-10.30],[41.90,-9.72],[41.20,-9.40]]},
 {kind:4,print:3.90,top:4.50,wall:[[39.50,-10.05],[38.70,-10.02],[37.90,-9.90],[36.95,-9.72],[36.00,-9.45],[35.10,-9.02],[34.40,-8.55],[33.95,-7.95],[33.70,-7.45]],back:[[33.70,-7.45],[33.62,-6.60],[33.60,-.14]]},
 // 二つの部屋のすき間は奥が写らない。無地の面で閉じ、中へ入れない。
 {kind:5,print:3.42,top:4.10,wall:[[41.20,-9.40],[41.05,-8.80],[39.95,-8.95],[39.50,-10.05]]}]
export const emiratesReception=[[43.42,-22.28],[44.62,-21.05]]
// 割った材を格子に組んだ立て札 [u,v,向き]。
export const emiratesStands=[[27.07,-23.75,.25],[26.04,-16.36,1.30],[41.05,-11.55,3.30]]
// 足元に緑のガラス円盤がある柱 [u,v,柱半径,円盤半径]。館内図の輪と映像の双方で確認した6本。
export const emiratesDiscs=[[2.354,-10.476,.812,1.55],[4.275,-5.472,.876,1.68],[-1.667,-4.504,.900,1.67],[6.307,-11.485,.697,1.42],[12.298,-4.412,.676,1.42],[10.318,-7.480,.626,1.37]]
// 売場の格子を巻いた柱 [u,v,格子半径]。60秒と夜景の首0・首4、点群の外周の弧。
export const emiratesShop=[[-3.632,-32.456,1.25],[-6.653,-36.498,1.25],[-1.613,-36.478,1.25]]
// 売場の淡い戸棚と格子の衝立 [始点,終点,厚さ,高さ]。60秒の床際から。見えない側の長さは近似。
export const emiratesCabinets=[[[-5.98,-33.55],[-4.86,-34.22],.42,.90],[[-6.02,-23.66],[-6.80,-24.52],.34,.97]]
export const emiratesScreen=[[-6.22,-23.42],[-7.02,-24.32],1.95]

const near=(u,v,[a,b],[c,d],r)=>{
 const x=c-a,z=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*z)/(x*x+z*z)))
 return Math.hypot(u-a-x*t,v-b-z*t)<r
}
const line=(u,v,p,r)=>{for(let i=1;i<p.length;i++)if(near(u,v,p[i-1],p[i],r))return true;return false}
// 奥の部屋。壁の手前0.24mから奥は、部屋の中と裏側を含めて入れない。
const halls=emiratesHalls.map(h=>[...(h.side??[]),...h.wall,...(h.back??[])])
const shells=[
 [...halls[0],[44.35,-27.6],[35.80,-29.8]],
 [...halls[1],[48.05,-26.6],[60,-26.6],[60,.5],[33.60,.5],...halls[4].slice().reverse(),...halls[5].slice().reverse().slice(1,-1),...halls[3].slice().reverse(),...halls[2].slice().reverse()]]
const inside=(u,v,p)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit}return hit}
const inHall=(u,v)=>shells.some(p=>inside(u,v,p))||halls.some(p=>line(u,v,p,.24))
// 開いた扉の間口。両脇の枠と、外側へ開いた扉の厚みを除く。
const open=emiratesDoors.filter(d=>d[3])
const inDoor=(v,m)=>open.some(d=>v>d[0]+m&&v<d[1]-m)
// 壁・柱・展示の台に人の余裕0.15mを含めて止める。館の外と隣の館には影響させない。
export function emiratesInteriorBlocked(x,z){
 const [u,v]=emiratesLocal(x,z)
 if(u<-9.7||u>60||v<-41.6||v>.4)return false
 if(u<-8.18){
  if(u>-8.72)return !inDoor(v,.14)
  // 外へ開いた扉。蝶番は間口の両端。
  return open.some(d=>Math.abs(v-d[0]+.08)<.17||Math.abs(v-d[1]-.08)<.17)
 }
 const side=v-emiratesSide(u),end=(22.91*(u-44.81)+14.30*(v-.05))/27.0
 // 内側は、壁から約0.33m出る支柱の手前で止める。
 if(v<.26&&v>-.40&&u<45.1||side>-.32&&side<.44&&u<59.2||Math.abs(end)<.27&&v>-23.2)return true
 if(v>0||side<0||end>0)return false
 for(const [a,b,r] of columns){const du=u-a,dv=v-b,rr=r+.15;if(du*du+dv*dv<rr*rr)return true}
 // 案内板・格子・編み物の立上り。
 const du=u-.314,dv=v+12.486,R=Math.hypot(du,dv),angle=(Math.atan2(dv,du)+Math.PI*2)%(Math.PI*2)
 // 編み物の裾は外へ広がるので、その範囲だけ広く取る。
 if(R<(angle>2.35&&angle<4.95?1.78:1.55)&&angle>=1.1&&angle<=5.1)return true
 for(const [a,b,r] of emiratesPlinths)if(Math.hypot(u-a,v-b)<r+.15)return true
 for(const [a,b,r] of emiratesTables)if(Math.hypot(u-a,v-b)<r+.17)return true
 for(const [a,b,r] of emiratesShop)if(Math.hypot(u-a,v-b)<r+.17)return true
 for(const [a,b] of emiratesPosts)if(Math.hypot(u-a,v-b)<.27)return true
 for(const [a,b,r,q] of emiratesBoards)if(Math.hypot(u-a,v-b)<q+.12)return true
 {// 宇宙：4本の補助と本体はまとめて一つの塊。太陽光：円形の台。
  const {u:a,v:b,arm}=emiratesRocket;if(Math.hypot(u-a,v-b)<arm+.25+.15)return true
  const [c,d,r]=emiratesSolar;if(Math.hypot(u-c,v-d)<r+.17)return true
 }
 for(const [a,b] of emiratesConsoles)if(Math.hypot(u-a,v-b)<.37)return true
 if(near(u,v,loomAt(.02,0),loomAt(emiratesLoom.length-.02,0),emiratesLoom.width/2+.15))return true
 for(const [a,b] of emiratesStands)if(Math.hypot(u-a,v-b)<.38)return true
 for(const [a,b,k] of emiratesScreens){const c=-Math.sin(k)*1.62,d=Math.cos(k)*1.62;if(near(u,v,[a-c,b-d],[a+c,b+d],.32))return true}
 if(near(u,v,emiratesReception[0],emiratesReception[1],.44))return true
 if(u>33&&inHall(u,v))return true
 for(const [a,b,d] of emiratesCabinets)if(near(u,v,a,b,d/2+.15))return true
 if(near(u,v,emiratesScreen[0],emiratesScreen[1],.20))return true
 return line(u,v,emiratesCurve,.24)||emiratesRoom.some(p=>line(u,v,p,.24))
}
// 館内の全床と、開いた入口・出口の間口。地形の粗い格子が館内に残す遮断より先に通す。
export function emiratesInteriorEntrance(x,z){
 const [u,v]=emiratesLocal(x,z)
 if(u<-9.8||u>59.2||v<-41.1||v>.1)return false
 if(u<=-8.18)return inDoor(v,.12)
 return v<-.24&&v-emiratesSide(u)>.30&&(22.91*(u-44.81)+14.30*(v-.05))/27.0< -.25
}
