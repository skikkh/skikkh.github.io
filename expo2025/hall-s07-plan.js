// S07 EU館の平面。館内の触知案内図（会期中の来場動画 HIM-kEvyfoc 31.45秒）を矩形に射影補正し、
// 入口2.40m・出口2.38mの実幅で縮尺を合わせた。図の右壁は a=72.43 で、棟モデルの72.59と16cmの差。
// 棟のローカル系: u=間口方向（外から見て右が正）、d=外壁の線から奥へ、y=会場の高さ。
const n0=.2846072,n1=-.9586442,X0=-167.85186,Z0=-89.5786
export const world=(u,d,y=0)=>[X0+n1*u-n0*d,y,Z0-n0*u-n1*d]
export const local=(x,z)=>{const a=x-X0,b=z-Z0;return [a*n1-b*n0,-(a*n0+b*n1)]}
export const axes={u:[n1,0,-n0],d:[-n0,0,-n1]}
const S=.0129
// 補正後の案内図の画素（幅1000）を棟のローカル系へ写す。
export const q=(X,Y)=>[62.57+(X-197)*S,1.99+(1060-Y)*S]
export const len=v=>v*S
export const FLOOR=.03
export const bounds={left:60.66,right:72.5,front:.06,back:15.02,recess:1.99}
export const doors=[[62.57,64.97],[65.26,67.64]]
const room=(X,Y,R)=>({c:q(X,Y),r:R*S})
export const rooms={
 A:room(302,646,201),
 C:room(708,317,201),
 D:room(732,797,201),
 P:room(842,1079,79)
}
const poly=(...p)=>p.map(v=>q(...v))
export const floors={
 lobby:poly([97,1060],[130,1060],[255,985],[350,952],[400,951],[440,953],[486,960],[530,970],[617,1012],[688,1056],[590,1062],[590,1080],[200,1080],[200,1060]),
 reception:poly([43,842],[138,780],[162,808],[200,838],[255,850],[255,985],[130,1060],[92,1056],[62,1040],[45,1010]),
 toA:poly([255,990],[255,840],[352,835],[350,956]),
 AB:poly([199,494],[170,388],[255,335],[290,460]),
 B:poly([46,410],[45,140],[60,95],[92,68],[130,58],[385,60],[378,120],[360,200],[300,292],[255,335],[170,388],[110,402]),
 BC:poly([300,292],[360,200],[545,238],[522,337]),
 CD:poly([672,500],[675,615],[771,615],[770,500]),
 AD:poly([492,660],[470,768],[544,786],[575,690]),
 exit:poly([574,905],[530,970],[617,1012],[656,968]),
 DP:poly([752,985],[776,1052],[868,1012],[836,950])
}
// 二つの開き戸の内側。間仕切り0.29mの両側は扉の見込みに合わせる。
export const porch=doors.map(([a,b])=>[[a,-.02],[b,-.02],[b,2.12],[a,2.12]])
export function within(p,u,d){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[x,y]=p[j]
  if((b>d)!==(y>d)&&u<(x-a)*(d-b)/(y-b)+a)hit=!hit
 }
 return hit
}
const shapes=[...Object.values(floors),...porch]
export function onFloor(u,d){
 for(const k in rooms){const {c,r}=rooms[k];if((u-c[0])**2+(d-c[1])**2<r*r)return true}
 return shapes.some(p=>within(p,u,d))
}
// 円周の区間。角度は u 軸から d 軸へ測る。
export function arc(name,from,to,n=24,grow=0){
 const {c,r}=rooms[name],out=[]
 for(let i=0;i<=n;i++){const t=from+(to-from)*i/n;out.push([c[0]+(r+grow)*Math.cos(t),c[1]+(r+grow)*Math.sin(t)])}
 return out
}
function between(name,p,s,way){
 const {c}=rooms[name],at=v=>{const [u,d]=q(...v);return Math.atan2(d-c[1],u-c[0])}
 let a=at(p),b=at(s)
 while(way>0&&b<a)b+=2*Math.PI
 while(way<0&&b>a)b-=2*Math.PI
 return arc(name,a,b,Math.max(6,Math.ceil(Math.abs(b-a)*14)))
}
// 触知図で茶色いコルクの四区画。苔と植物の植え床で、白い見切りの内側。
export const beds=[
 // B の右から C、D、撮影の円の外側を回って正面側の角まで。撮影室の内側は別に作る。
 [...poly([385,60],[378,120],[360,200]),...between('C',[532,232],[770,508],-1),...between('D',[770,600],[838,966],-1),
  ...poly([868,1010],[961,947],[961,215],[948,160],[915,110],[870,76],[815,58])],
 [...poly([46,410],[110,402],[170,388]),...between('A',[197,480],[138,780],1),...poly([43,842])],
 [...poly([300,292]),...between('C',[517,333],[672,514],1),...between('D',[675,604],[563,688],1),...between('A',[498,668],[290,447],1),...poly([255,335])],
 [...between('A',[352,841],[474,752],1),...between('D',[533,778],[570,917],1),...poly([530,970],[486,960],[440,953],[400,951],[350,952])]
]
// 出口の右の低い三角の植え床。撮影室の木壁と D の間。
export const nook=[...between('D',[757,997],[645,980],-1),...poly([617,1012],[688,1056],[775,1022])]
export const bench={c:q(168,188),inner:.62,mid:.72,outer:1.3,from:.64,to:4.28}
export const sand={c:q(705,307),r:1.22}
export const terminals=[
 // 写真 0002_1 は C 側からの撮影。手前と奥の低い二台が左、高い一台が右に並ぶ。
 {c:q(695,801),w:.7,d:.8,h:1.26},{c:q(751,772),w:.72,d:.78,h:.95},{c:q(751,834),w:.72,d:.78,h:.97}
]
export const planter={c:q(302,646),r:.42}
// 触知図では壁に接する記号。写真 0007_1 では背後に幕と人の入る隙間があるため、壁から離して置く。
export const desk={box:[61.2,3.95,61.86,4.92],table:[61.2,3.06,61.86,3.95]}
// 内側へ開いた白い扉。動画345秒で見えるのは間仕切り側の葉。外側の葉は通路に出ていないため置かない。
export const leaves=[[64.95,2.04,3.14],[65.28,2.04,3.14]]
// 灰色の鉢。写真 0007_1 と 0005_4 で画面の前に並ぶ順と縁からの距離から置く。
export const pots=[[61.64,7.02],[61.65,7.68],[61.86,8.32],[65.52,8.9],[66.08,8.06]]
// 撮影室は奥の木壁に円い開口がある。壁は通路の軸に直交する。
export const booth={wall:[q(690,1053),q(961,947)],center:q(816,1004),r:1.3,y:.85}
const boxed=(u,d,[a,b,c,e],m)=>u>a-m&&u<c+m&&d>b-m&&d<e+m
export function obstacle(u,d,m=.17){
 if(boxed(u,d,desk.box,m)||boxed(u,d,desk.table,m))return true
 for(const [a,b,c] of leaves)if(boxed(u,d,[a-.025,b,a+.025,c],.15))return true
 for(const t of terminals)if(boxed(u,d,[t.c[0]-t.w/2,t.c[1]-t.d/2,t.c[0]+t.w/2,t.c[1]+t.d/2],m))return true
 if(Math.hypot(u-sand.c[0],d-sand.c[1])<sand.r+m)return true
 if(Math.hypot(u-planter.c[0],d-planter.c[1])<planter.r+m)return true
 for(const [a,b] of pots)if(Math.hypot(u-a,d-b)<.17+m)return true
 const a=u-bench.c[0],b=d-bench.c[1],r=Math.hypot(a,b)
 if(r>bench.inner-m&&r<bench.outer+m){
  let t=Math.atan2(b,a);while(t<bench.from-m/r)t+=2*Math.PI
  if(t<bench.to+m/r)return true
 }
 return false
}
const ring=Array.from({length:8},(_,i)=>[.17*Math.cos(i*Math.PI/4),.17*Math.sin(i*Math.PI/4)])
// 会場座標から歩ける床の高さを返す。館の外は undefined、壁・植え床・什器は false。
export function hallFloor(x,z,eye){
 const [u,d]=local(x,z)
 if(u<60.5||u>72.62||d>15.25||d<-.02)return undefined
 if(Number.isFinite(eye)&&(eye<.6||eye>3.6))return undefined
 // 外壁の線から扉までは、開口の幅だけを通す。
 if(d<.3){
  if(doors.some(([a,b])=>u>a+.13&&u<b-.13))return FLOOR
  return d<.02?undefined:false
 }
 if(!onFloor(u,d))return false
 for(const [a,b] of ring)if(!onFloor(u+a,d+b))return false
 return obstacle(u,d)?false:FLOOR
}
