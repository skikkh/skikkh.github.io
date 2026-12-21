// ラウンジ内観と２階平面に基づく。椅子の張地・腰壁・灯具の寸法や席ごとの配置は推定。
import {upper as h,columns,furniture,displayRow,displaySill,island,rug,terraceEdge} from './ray-plan.js'
import {point} from './ray-fittings.js'
import {rayCounters} from './ray-counters.js'
import {rayGlass} from './ray-front.js'
import {attachDetail} from './detail-assets.js'
import * as T from './lib/three.module.min.js'
const oak=0xe6c39a,steel=0x303033,white=0xecece6
function diningSeats(part,chairs){
 const build=(type,title)=>part(title,chairs.filter(q=>q[3]===type||type===0&&q[3]===2).map(([u,v,a,k])=>[u,h+(k?0:.011),v,a]))
 const frame=build(0,'木枠の編み椅子')
 for(const sign of [-1,1]){
  for(const side of [-1,1])frame.box(.194*side,.209,.18*sign,.035,.418,.035,0xbb976d,1)
  frame.box(sign*.195,.624,.208,.034,.444,.042,oak,1)
  frame.box(.19*sign,.412,0,.038,.036,.45,oak,1)
  frame.box(0,.403,.19*sign,.414,.044,.042,oak,1)
 }
 frame.box(0,.831,.209,.407,.025,.03,oak,1)
 // 平編みの黒い帯。木枠に回り込む端は一本ずつ作り、座面と背の交差は椅子固有の座標で描く。
 const P=(x,y,z,s,t)=>[x,y,z,t,2.625+s*.75]
 const weave=0x39363a
 frame.quad(P(-.184,.437,-.211,0,0),P(.184,.437,-.211,1,0),P(.184,.437,.211,1,1.125),P(-.184,.437,.211,0,1.125),weave,3)
 frame.quad(P(-.184,.49,.192,0,0),P(.184,.49,.192,1,0),P(.184,.834,.213,1,1),P(-.184,.834,.213,0,1),weave,3)
 for(let i=0;i<9;i++){
  const x=(i-4)*.041
  frame.box(x,.833,.211,.033,.037,.044,weave)
  frame.box(x,.413,-.206,.033,.048,.021,weave)
 }
 for(let i=0;i<8;i++)for(const side of [-1,1]){
  const q=(i+.5)/8
  frame.quad([side*.212,.476+.344*q,.187],[side*.212,.509+.344*q,.187],
   [side*.212,.509+.344*q,.229],[side*.212,.476+.344*q,.229],weave)
 }
 frame.finish()
 const round=build(1,'海に面する丸い編み椅子')
 for(const x of [-.181,.181])for(const z of [-.158,.158])round.box(x,.209,z,.031,.418,.03,steel,4)
 round.box(0,.438,0,.437,.061,.401,0x918074,2)
 // 曲線の背から肘、縁を独立させる。
 const p=(i,k,r)=>{
  const a=-.48+4.1*i/16,t=.5+.5*Math.sin(a)
  return [(r+.029*k)*Math.cos(a),.401+k*(.125+.343*t),(r+.013*k)*Math.sin(a)-.019,2.0+k*(.125+.343*t),2.625+.75*i/16]
 }
 for(let i=0;i<16;i++){
  for(const r of [.254,.272])round.quad(p(i,0,r),p(i+1,0,r),p(i+1,1,r),p(i,1,r),0x433e38,3)
  round.quad(p(i,1,.254),p(i+1,1,.254),p(i+1,1,.272),p(i,1,.272),0x796d5b,3)
 }
 round.finish()
}
function reception(part,wall){
 const {box,quad}=wall
 // 下部の間接光、角を取った木口、背後を照らした湾曲する窪み。
 const x=10.96,y=h,z=4.075,low=t=>y+displaySill(t),high=t=>low(t)+.284-.075*t
 box(10.001,y+.506,z,1.602,.987,6.05,0x583b30,1)
 box(10.09,y+1.016,z,1.873,.065,6.114,0x484549,4)
 box(x-.134,y+.075,z,.081,.143,6.02,0x995f3d,1)
 box(x-.039,y+.108,z,.101,.032,6.02,0xffad54,5)
 for(const [v,V] of [[1.05,2.236],[5.886,7.1]])box(x-.073,y+.548,(v+V)/2,.146,.88,V-v,0x563a30,1)
 for(let j=0;j<30;j++){
  const t=j/30,T=(j+1)/30,u=5.886-3.65*t,U=5.886-3.65*T
  const panel=(a,b,l,r,k)=>quad([x,a,u],[x,b,U],[x,r,U],[x,l,u],0x563a30,k)
  panel(y+.108,y+.108,low(t),low(T),1)
  panel(high(t),high(T),y+.989,y+.989,1)
  for(const f of [low,high])quad([x,f(t),u],[x,f(T),U],[x-.15,f(T),U],[x-.15,f(t),u],0x9c6939,1)
  quad([x-.147,low(t),u],[x-.147,low(T),U],[x-.147,high(T),U],[x-.147,high(t),u],0xf4a658,5)
 }
 const bottles=part('カウンターの瓶',displayRow())
 const profile=[[0,.031],[.013,.035],[.063,.029],[.124,.036],[.142,.034],[.179,.016],[.214,.012],[.221,.014],[.225,.011]]
 for(let j=1;j<profile.length;j++){
  const p=(i,k)=>[profile[k][1]*Math.cos(i*Math.PI/5),profile[k][0],profile[k][1]*Math.sin(i*Math.PI/5)]
  for(let i=0;i<10;i++)bottles.quad(p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j),j===1?0x203c31:0x1e473a,12)
 }
 bottles.finish()
 for(const v of [2.458,3.995,5.532]){
  box(10.47,h+1.067,v,.329,.038,.284,0x292627,4)
  box(10.495,h+1.186,v,.06,.206,.038,0x302f2f,4)
  box(10.48,h+1.283,v,.055,.204,.313,0x232325,4)
  box(10.51,h+1.285,v,.006,.171,.275,0x464449,7)
 }
 box(10.658,h+1.11,2.995,.12,.123,.165,0x9a8559,4)
 // 「店内４」。石目の壁に付く輪郭の発光部と小さな下面台。
 box(4.564,h+1.933,4.14,.123,3.866,6.333,0xbdb7b9,6)
 for(const v of [3.49,4.83]){
  const profile=[[.53,.362],[.586,.421],[.773,.389],[1.06,.351],[1.49,.387],[1.883,.426],[2.336,.421],[2.52,.362],[2.768,.261],[3.00,.205],[3.251,.161],[3.33,.162],[3.342,.179],[3.395,.171],[3.4,0]]
  box(4.745,h+.554,v,.307,.085,.795,0x19191c,4)
  for(const s of [-1,1])for(let i=1;i<profile.length;i++){
   const [a,r]=profile[i-1],[b,R]=profile[i]
   const top=(q,z,k)=>[4.655,h+q+k*.014,v+s*(z+k*.014)]
   quad(top(a,r,-1),top(a,r,1),top(b,R,1),top(b,R,-1),0xffba71,5)
  }
 }
 for(let i=0;i<33;i++)box(4.572,h+4.28,-9.626+i*.494,.154,.888,.092,0x777578,4)
}
function tablesAndBooths(part,tables){
 const {box,quad,tube,finish}=part('ラウンジの卓と長椅子')
 const carpet=rug
 for(let i=1;i<carpet.length-1;i++){
  const at=j=>[carpet[j][0],h+.011,carpet[j][1]]
  quad(at(0),at(i),at(i+1),at(0),0x9d948d,6)
 }
 for(const [u,v,w,d,a] of tables){
  const c=Math.cos(a),s=Math.sin(a)
  const item=(x,y,z,b,l,D,t,k)=>box(u+c*x-s*z,h+y,v+s*x+c*z,b,l,D,t,k,a)
  item(0,.747,0,w,.041,d,a?0x59575a:oak,a?4:1)
  for(const sign of [-1,1])item(0,.72,sign*(d*.5-.073),w-.12,.023,.037,0x927554,1)
  if(d>3){
   for(const x of [-.348,.348])for(const z of [-3.42,-1.18,1.18,3.42])
    item(x,.37,z,.051,.718,.051,0xc79d70,1)
  }else{
   for(const x of (a||w<2?[0]:[-.79,.79])){
    item(x,.369,0,.065,.718,.065,steel,4)
    item(x,.036,0,.686,.043,.057,steel,4)
    item(x,.037,0,.057,.045,.65,steel,4)
   }
   if(a)for(const side of [-1,1])for(const z of [-.30,.30]){
    item(side*.265,.772,z,.282,.006,.34,0xc2beac)
    for(const k of [-1,1])item(side*.28,.779,z+.182*k,.19,.007,.011,0xc7c1bb,4)
   }
  }
 }
 // 背合わせの席の縦ひだ、低い仕切りと机の脚
 for(const [i,[a,b,v,V]] of island.entries()){
  const x=(a+b)*.5,z=(v+V)*.5,w=b-a,d=V-v
  if(i===0){
   reception(part,{box,quad})
  }else if(i<3){
   const side=i===1?1:-1,rear=z-side*(d/2-.098)
   box(x,h+.218,z,w,.436,d,0xc5b8a2,2)
   box(x,h+.466,z,w,.097,d,0xe4dbc1,2)
   box(x,h+.712,rear,w,.61,.179,0xe0d6ba,2)
   for(let j=0;j<Math.floor(w/.17);j++)box(a+.09+j*.17,h+.753,rear+.092*side,.148,.468,.039,0xeae0c7,2)
   box(x,h+1.314,rear,w,.55,.078,0xe3dfc9,2)
   box(x,h+1.611,rear,w+.035,.044,.111,steel,4)
   for(const u of [a+.22,b-.22]){
    tube(u,z,h+.48,h+1.2,.017,0xb99854,10,4)
    tube(u,z,h+1.134,h+1.386,.162,0xffe6b2,14,5)
   }
  }else if(i===3){
   box(x,h+1.778,z,w,3.556,d,0x91806c,1)
   for(let j=0;j<5;j++)box(a+.24+j*.489,h+1.38,V+.036,.424,2.696,.054,0xd3caba,2)
   box(x,h+2.77,V+.041,w,.039,.07,0xf5c684,5)
  }
 }
 finish()
}
function shell(part,parent,light,info){
 const {box,quad,tube,finish}=part('ラウンジの梁とテラス')
 // 旧屋根1485の重なりから海側に出る範囲で上面が13.233mまで下がる。吊元と梁も同じ量だけ下げる。
 const ceiling=13.145
 // 階段上端から寄木の端までの連絡床と室内側の見切り
 const c=.88448605*Math.cos(.179)-.46656664*Math.sin(.179),d=.46656664*Math.cos(.179)+.88448605*Math.sin(.179)
 const p=(s,y,t)=>{const x=12.7+c*s+d*t;return [x,y,23.5-d*s+c*t-.06235*x]}
 // 既設寄木の外周との交点。床の重複と隙間を両方避ける。
 const slope=(15.65-14.52)/(22.58-4.48)
 const end=s=>(14.52-23.5+d*s+(12.7+c*s-4.48)*slope)/(c-d*slope)
 quad(p(-.66,h,-9.08),p(1.94,h,-9.08),p(1.94,h,end(1.94)),p(-.66,h,end(-.66)),0xb49471,1)
 for(const s of [-.66,1.94])quad(p(s,h,-9.12),p(s,7.648,-9.12),p(s,7.648,end(s)),p(s,h,end(s)),0xb6aba0)
 quad(p(-.66,7.648,-9.12),p(1.94,7.648,-9.12),p(1.94,7.648,end(1.94)),p(-.66,7.648,end(-.66)),0xac8d68,1)
 const terrace=part('テラスの敷板と端部')
 const a=22.58,b=31.87,edge=14.24
 terrace.quad([a,h,edge],[b,h,edge],[b,h,terraceEdge(b)],[a,h,edge],0xbba88c,1)
 terrace.box(27.24,h-.095,edge,9.32,.19,.07,0x918c85,4)
 terrace.box(b,h-.095,7.39,.086,.19,13.72,0x918c85,4)
 // 外側の庇の端は残し、床端より内側に手すりを設ける。
 for(const [x,v,w,d] of [[27.24,14.20,9.32,.06],[31.81,7.34,.06,13.68]]){
  for(const y of [h+.09,h+1.116])terrace.box(x,y,v,w,.054,d,0xc6c3ba,4)
  const n=Math.ceil(Math.max(w,d)/1.23)
  for(let i=0;i<=n;i++)terrace.box(x+w*(i/n-.5),h+.563,v+d*(i/n-.5),.036,1.126,.044,0x96978f,4)
 }
 terrace.finish()
 // 海を向く連窓に直交する斜めのガラス。テラス入口は二枚分を開放。
 const glass=[]
 function pane(a,b,c,d){glass.push(...point(...a),...point(...b),...point(...c),...point(...c),...point(...d),...point(...a))}
 rayCounters(part,pane)
 const Q=(u,y)=>[u,y,terraceEdge(u)]
 const cuts=[a,23.32,24.05,24.79,25.52,26.38,27.24,27.98,28.73,29.47,30.21,30.96,31.72,32.27]
 for(let i=1;i<cuts.length;i++){
  const x=cuts[i-1],X=cuts[i],door=x>=25.52&&X<=27.24
  if(x!==26.38)box(x,8.614,terraceEdge(x),.073,8.05,.085,0xc5c5c4,4)
  for(const y of [h+.047,7.067,9.46,12.65]){
   if(door&&y<6)continue
   quad(Q(x,y-.036),Q(X,y-.036),Q(X,y+.036),Q(x,y+.036),0xb9b7af,4)
  }
  pane(Q(x,door?7.067:h),Q(X,door?7.067:h),Q(X,12.65),Q(x,12.65))
 }
 for(const u of [25.52,27.24])box(u,5.826,terraceEdge(u),.108,2.48,.112,0xb8ad9f,4)
 for(const [u,v] of columns){
  tube(u,v,h,ceiling,.209,0xe0e1e1,24)
  tube(u,v,h,h+.086,.222,0xc4c1b6,24,4)
 }
 // 竣工内観。白い桁、灰色の奥壁、木板天井の下面。上限は測定屋根面を越えない高さ。
 quad([4.49,h,-9.68],[4.49,h,14.18],[4.49,ceiling,14.18],[4.49,ceiling,-9.68],0x717479)
 quad([4.49,h,-9.68],[20.69,h,-9.68],[20.69,5.81,-9.68],[4.49,5.81,-9.68],0xbca381,1)
 quad([4.49,7.79,-9.68],[20.69,7.79,-9.68],[20.69,ceiling,-9.68],[4.49,ceiling,-9.68],0x8b8985)
 for(let i=0;i<130;i++){
  const v=-9.53+.182*i
  if(v<.946||v>7.334)box(4.54,h+2.055,v,.106,4.103,.079,0x706b69,2)
 }
 // 通路と壁が交差する点から両側へ壁を張り、扉の外側に残る旧壁の露出を止める。
 for(const s of [-.66,1.94]){
  const t=(14.152-23.5+d*s+.06235*(12.7+c*s))/(c-.06235*d),x=s<0?4.49:9.303
  quad([x,h,14.152],p(s,h,t),p(s,7.648,t),[x,7.648,14.152],0x898379,1)
 }
 // 高い袖壁の奥の空と旧面の隙間を塞ぎ、開口の両脇は額縁を返す。
 box(15.927,8.956,14.172,13.28,8.74,.118,0x8e8e90)
 box(6.862,10.508,14.151,4.876,5.73,.117,0x878888)
 for(let j=0;j<38;j++)box(9.41+.35*j,h+2.10,14.067,.093,4.2,.09,0x8a7971,2)
 box(15.962,8.914,14.072,13.187,.121,.143,0x49464a,4)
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
 const polygon=[[4.45,14.24],[22.58,14.24],[32.31,-.19],[20.61,-9.8],[4.45,-9.8]]
 for(let i=1;i<polygon.length-1;i++){
  const P=j=>[polygon[j][0],ceiling,polygon[j][1]]
  quad(P(0),P(i),P(i+1),P(0),0xd5a36d,1)
 }
 for(let v=-9.61;v<14.2;v+=2.17){
  const end=Math.min(32.21,(v+27)/.83065,22.58+(14.24-v)/1.486)
  box((end+4.52)/2,ceiling-.137,v,end-4.52,.229,.144,white)
 }
 for(const u of [10.1,19.84,25.55]){
  const from=Math.max(-9.64,.83065*u-27),to=Math.min(14.18,terraceEdge(u))
  box(u,ceiling-.287,(from+to)*.5,.35,.43,to-from,white)
  box(u,ceiling-.517,(from+to)*.5,.18,.037,to-from,0x434242,4)
 }
 for(let i=0;i<5;i++){
  const at=t=>[6.9+17.1*t,10.03+.55*Math.cos(Math.PI*t+.56*i),8.81-i*2.91+2.16*Math.sin(Math.PI*t+.58*i)]
  for(let j=0;j<36;j++){
   const A=at(j/36),B=at((j+1)/36)
   const q=([u,y,v],delta,k)=>[u,y+delta,v+k]
   quad(q(A,0,-.036),q(B,0,-.036),q(B,.064,-.036),q(A,.064,-.036),0x58534f,4)
   quad(q(A,0,.036),q(B,0,.036),q(B,.064,.036),q(A,.064,.036),0x58534f,4)
   quad(q(A,0,-.036),q(B,0,-.036),q(B,0,.036),q(A,0,.036),0xffdf9c,5)
   if(j%9===0||j===35)box(A[0],(A[1]+ceiling)/2,A[2],.011,ceiling-A[1],.011,0x77716b,4)
  }
 }
 finish()
 const paneMesh=rayGlass(info,light)
 if(paneMesh){
  const g=paneMesh.geometry
  g.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(glass.length/3).fill(info.venue),1))
  g.deleteAttribute('normal');g.computeVertexNormals()
  paneMesh.name='E12 テラスの開口とガラス'
  attachDetail(parent,paneMesh)
 }
}
export function rayDining(part,parent,light,info){
 const {tables,chairs}=furniture()
 diningSeats(part,chairs);tablesAndBooths(part,tables)
 shell(part,parent,light,info)
}
