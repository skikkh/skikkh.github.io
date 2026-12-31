// P36 北欧館3階「The Nordic Food Bar（ザ・ノルディック・フード・バー）」の床・障害物・昇降機。
// 座標は hall-p36-plan.js と同じ、右 u・奥 w（m）。高さは世界Y。床高 F と眼高 EYE は分けて扱う。
// 外周と傘・棚屋根は b59.dat の実測、厨房正面と卓の割付は北席04（6月掲載）と北訪04（9月掲載）の撮影位置を
// 解いて求めた。根拠と残差は 調査/返却/統合.md。
import {F3,G} from './hall-p36-plan.js'
export {G}
export const F=F3,EYE=1.67
// 屋根の下（w<17.08）と、空に開いた屋上。側壁は床の縁から上へ内へ倒れる。
export const deck={u0:-6.24,u1:12.56,w0:17.08,w1:28.78}
export const lean=.364
export const left=y=>-6.2+lean*(y-F),right=y=>12.52-lean*(y-F)
// 注文口のある厨房棟。軒は壁から約1.5m出る。
// 左の通路の内側の壁と、案内の合板 back。側壁の隙間の高さを夜の北席03で測り（間隔0.316m）、同じ隙間が写る昼の北訪03の撮影位置を解いた（残差0.3画素）。
// 両方の写真で見える合板の左端が一致する位置。奥行きの幅は±0.1m。
export const inner=-2.47
// 正面回廊の右奥、VIP の部屋の硝子壁 w。北席03の撮影位置を床板の目（12cm）と正面の柱から解いた。左端 u0 より左は奥へ広がり、back が案内の合板。
export const room={w:2.77,u0:.45,u1:3.55,core:4.06,back:3.36}
export const kitchen={u0:-1.96,u1:8.39,front:26.2,back:28.74,eave:24.68,r0:-2.75,r1:9,low:F+2.98,high:F+3.21,shelf:25.85}
// 窓口は [u左,u右,方立…]。左が注文口、右は閉じた引違い窓の奥に調理場が見える。
export const windows=[[-.35,2.6,.92],[4.02,6.87,4.71,5.28]]
// 左の品書きの白い面の左端は、北席06 で u−1.70（親の照合）、北席04 で −1.83 より左。2枚の重みつきで −1.80。
export const boards={left:[-1.80,-.58],logo:[2.68,3.98],right:[6.97,8.33],low:F+.86,high:F+2.24}
// 棚屋根3基 [u左,u右]。柱は四隅の内側。中央の1基は、北席04 の奥の柱2本（画素x393〜400・488〜491）がどちらも右へ0.19〜0.20mずれていたので、幅を保って移した。
export const pergola={bays:[[-1.62,1.71],[2.28,5.62],[5.97,9.32]],w0:17.53,w1:21.66,top:F+2.95,inset:.17}
export const posts=pergola.bays.flatMap(([a,b])=>[pergola.w0,pergola.w1].flatMap((w,i)=>[a,b].map((u,j)=>[u+(j?-1:1)*pergola.inset,w+(i?-1:1)*pergola.inset])))
// 柱の脇に束ねた幕 [柱u,柱w,柱から離れる向き]。左手前の柱の奥向きは、北席04 の画角の右端に写らないので置かない。
// 5番目は張り出しの上限、6番目は上が大きく開いた幕の印。北席04 では、左の1基の右奥の柱の幕は芯から左へ0.35m、手前へ0.29mまでで後ろの品書きが見え、中央の1基の左奥の柱の幕は、上で右へ0.85mまで開いて帯の所へ寄る。
export const curtains=posts.flatMap(([u,w],i)=>[[u,w,i%2?-1:1,0,i===3?.30:9,i===6],...(i?[[u,w,0,i%4<2?1:-1,i===3?.24:9]]:[])])
// 傘 [u,w,六角形の向き(度),半径]。頂部と縁の高さは2枚の写真で 2.55〜2.65m、1.93〜2.16m。
export const umbrellas=[[-3.55,20.01,3.4,1.48],[-1.63,23.39,43.7,1.48],[1.73,23.3,12.1,1.48],[4.76,23.28,.7,1.48],[8.12,23.26,29.4,1.48],[10.23,25.59,12,1.32]]
// 木のすのこ卓 [u,w,椅子,椅子までの距離,卓上灯,半幅,向き]。椅子は s=手前・n=奥・l=左・r=右。半幅を省くと 0.46m、向きは u 軸から奥への回転（rad）。
// 棚屋根の外の列は、再現日に近い6月の夜の北席04・06 に合わせる。9月掲載の北訪04（撮影日は不明）では左の2組が緑の卓3つに替わっている。
export const teak=[
 ...[-.95,.9,2.85,4.7,6.7,8.55].flatMap((u,i)=>[[u,18.42,'slrn',.62,i%3===0||i===4],[u,20.86,'slrn',.62,i%2===0]]),
 [-2.2,23.0,'sn',.22,false,.3],[.2,23.08,'slrn',.58,true,.46,.227],[2.36,23.36,'srn',.62,false],[4.15,23.45,'slrn',.62,false],[6.95,23.4,'slrn',.62,true]]
// 折畳みの木卓。正面の回廊は 2025年6月20日 20時57分の北席03 の配置 [u,w,椅子[向き,卓からの距離],卓上灯]。椅子は卓の下へ寄せてある。
// 3台目の左の椅子は、灯りに隠れて有無が分からないので置かない。屋上の右手 bistro は航空写真の跡（形式は推定）。
export const fold={half:.30,high:.75}
export const facade=[[4.05,.70,[['l',.41],['r',.37]],false],[2.16,.70,[['r',.31]],false],[.05,.70,[['r',.26]],true]]
export const bistro=[[10.45,19.55,'sn'],[10.45,21.35,'sn'],[10.45,23.15,'sn']]
// 立って使う高い丸卓 [u,w,半径,色,椅子,高さ]。位置は6月の北席03、形は撮影日不明の北訪03（天板・底・笠の画素の比）。緑の椅子2脚の位置は推定。
// 北訪03 ではこの卓が左奥へ移り、黒い丸卓もあるが、6月の写真では同じ場所に床が見えるので混ぜない。
export const bars=[[-2.83,1.13,.275,'green',[[-2.83,.66],[-2.31,1.22]],.86]]
// 列の仕切り。左の通路から注文口へ向かう列と、席へ向かう人を分ける。
export const ropes=[[-3.03,21.81],[-3.17,23.04],[-3.24,24.34],[-1.62,24.36],[.06,24.36]]
export const tray={u0:-5.2,u1:-4.12,w0:25.35,w1:25.9}// 食器とごみの返却台
export const fence={w:26.08,u0:-5.95,u1:-1.96,high:F+1.95}
// 返却台の上の小さな斜め屋根を受ける前の柱。左は北席04で確認、右は屋根の端からの推定。
export const shed=[[-4.1,25.46],[-2.12,25.46]]
export const service=[[8.62,27.25],[10.3,27.25],[11.95,27.25]]// 背面の外階段（来場者の経路外）の手前
export const stand={u:9.74,w:1.95}// 1階の専用入口脇の品書き
// ---- 昇降機 ----
// 平面の昇降路 u4.64〜7.49・w2.65〜4.92。1階は奥側、3階は正面の回廊側の扉で乗り降りする。
export const cab={u0:5.0,u1:7.09,w0:2.8,w1:4.66,door0:5.54,door1:6.55,front:2.42,back:5.06,high:2.3}
// 1階の昇降機前の小部屋と、階段室との両開き扉（平面 w5.36〜6.95）。
export const lobby={u0:4.8,u1:7.56,w0:5.06,w1:7.32,high:G+2.7,wall:7.86,door0:5.5,door1:6.92,lintel:G+2.14}
export function elevator(){
 // y=かごの床。open[0]=1階、open[1]=3階の扉の開き。last が空の間は、近景の取付直後の静止した状態。
 const s={y:G,from:G,to:G,phase:'rest',clock:0,wait:0,last:null,open:[0,0],rider:false,served:false,long:0,hold:false,want:null,at:[0,0,0]}
 const near=(a,b,r)=>Math.abs(a-b)<r
 const mid=(cab.door0+cab.door1)/2
 const within=(u,w,m)=>u>cab.u0+m&&u<cab.u1-m&&w>cab.w0+m&&w<cab.w1-m
 const swing=(level,to,dt)=>{s.open[level]+=Math.max(-dt/1.6,Math.min(dt/1.6,to-s.open[level]))}
 const leave=here=>{s.phase='move';s.clock=0;s.from=s.y;s.to=here?G:F;s.long=0}
 // 高さから階を選ぶ。途中の高さなら undefined。
 const storey=feet=>near(feet,F,.5)?1:near(feet,G,.4)?0:undefined
 // 地図・再読込・近景の再装着で、かごや敷居の上に直接現れた人のところへ、かごを合わせる。
 // その階の扉を開けて待ち、降りて乗り直すまでは動かさない。走行中の高さだったなら近い階まで走る。
 function join(u,w,feet){
  const level=storey(feet),room=within(u,w,-.06)
  if(level===undefined){
   if(!room||feet<G||feet>F)return
   s.y=feet;s.open[0]=s.open[1]=0;leave(feet<(G+F)/2)
   return
  }
  if(!room&&!(near(u,mid,.55)&&(level?w>2.2&&w<cab.w0:w>cab.w1&&w<5.3)))return
  s.y=s.from=s.to=level?F:G;s.phase='rest';s.clock=s.wait=0;s.open[level]=1;s.open[1-level]=0;s.served=room
 }
 function update(u,w,feet,seconds){
  if(s.want)join(...s.want)
  else if(s.last===null||within(u,w,-.06)&&!near(feet,s.y,.75)&&storey(feet)!==undefined)join(u,w,feet)
  const came=Math.hypot(u-s.at[0],w-s.at[1],feet-s.at[2])>4.5
  s.want=null;s.at=[u,w,feet]
  // 視点は足元より少し遅れて届く。敷居の床を返したばかりなら、人がいるものとして扉を閉めない。
  const hold=s.hold;s.hold=false
  const dt=s.last===null?0:Math.min(.1,Math.max(0,seconds-s.last));s.last=seconds;s.clock+=dt
  const inside=within(u,w,-.06)&&near(feet,s.y,.75)
  if(came&&inside)s.served=true
  if(s.phase==='move'){
   // 人が乗っているときは平均毎秒0.9m。空のかごは待ち時間を短くする。
   s.long=Math.max(s.long,inside?Math.abs(s.to-s.from)/.9:2.4)
   const t=Math.min(1,s.clock/s.long)
   s.y=s.from+(s.to-s.from)*t*t*(3-2*t)
   if(t===1){s.y=s.to;s.phase='rest';s.clock=0;s.served=inside}
   return
  }
  const here=near(s.y,F,.01)?1:0,sill=here?w<cab.w0+.22:w>cab.w1-.22
  s.rider=inside&&!sill&&!hold
  if(s.phase==='shut'){
   swing(here,s.rider?0:1,dt)
   if(!s.rider){if(s.open[here]===1){s.phase='rest';s.clock=0}}
   else if(s.open[here]===0)leave(here)
   return
  }
  if(!inside)s.served=false
  if(s.rider&&!s.served){
   swing(here,1,dt);if(s.open[here]<1)s.clock=0
   if(s.clock>1.2){s.phase='shut';s.clock=0}
   return
  }
  // 扉の前に少し立つと、その階へかごが来て扉が開く。回廊を通り過ぎるだけの人では動かない。
  const call=level=>near(feet,level?F:G,.4)&&near(u,mid,1.1)&&(level?w>1.5&&w<cab.w0:w>cab.w1&&w<6.45)
  const up=call(1),down=call(0);s.wait=up||down?s.wait+dt:0
  if(s.wait>.45&&(here?down:up)){
   swing(here,0,dt);if(s.open[here]===0)leave(here)
   return
  }
  // 閉まりかけた扉は、前に人が来た時点で開き直す。敷居に立つ人の足元を消さない。
  const front=here?up:down,stay=inside||hold||front&&(s.open[here]>0||s.wait>.45)
  if(stay)s.clock=0
  swing(here,stay||s.open[here]===1&&s.clock<2.5?1:0,dt)
 }
 // かごの床と両階の敷居。閉まった扉、かごのいない階は通さない。
 function floor(u,w,feet){
  if(u<cab.u0-.05||u>cab.u1+.05||w<2.2||w>cab.back+.16)return
  const top=near(feet,F,.5),bottom=near(feet,G,.4),at=l=>s.phase!=='move'&&near(s.y,l?F:G,.01)&&s.open[l]>.8
  const gate=u>cab.door0+.17&&u<cab.door1-.17
  // 歩いて来た人の視点は必ずそばにある。離れた所からの問い合わせは、地図・再開・再装着で直接現れる人のもの。
  // 床を返して位置を覚え、次の update でかごと扉を合わせる。
  const fresh=s.last===null||Math.hypot(u-s.at[0],w-s.at[1],feet-s.at[2])>4.5,ask=y=>{s.want=[u,w,y];return y}
  const sill=l=>{if(!gate)return false;const y=l?F:G;if(at(l)){s.hold=true;return y}return fresh?ask(y):false}
  if(w<2.72||w>4.74){
   if(w<2.72?!top:!bottom)return
   if(w<2.72&&w<2.25||w>5.24)return
   return sill(w<2.72?1:0)
  }
  if(u<cab.u0+.2||u>cab.u1-.2)return feet<F+.7?false:undefined
  // 出入口の奥行。扉の開いた階でだけ通れる。
  const side=w<cab.w0+.2?1:w>cab.w1-.2?0:undefined
  if(side!==undefined)return (side?top:bottom)?sill(side):feet<F+.7?false:undefined
  // 昇降路の中。歩いて入れるのは開いた扉口からだけ。
  if(!(fresh&&(top||bottom))&&s.last!==null&&near(feet,s.y,.75))return s.y
  if(top)return ask(F)
  if(bottom)return ask(G)
  if(fresh&&feet>G&&feet<F)return ask(feet)
  return feet<F+.7?false:undefined
 }
 return {state:s,update,floor}
}
// ---- 床と障害物 ----
const chair=(u,w,l=.24)=>[u-l,u+l,w-l,w+l]
export const seats=[]// 描画と判定で共有する椅子 [種類,u,w,向き(卓へ向く角度)]
const side={s:[0,-1,0],n:[0,1,Math.PI],l:[-1,0,Math.PI/2],r:[1,0,-Math.PI/2]}
for(const [u,w,list,d,,,t=0] of teak)for(const k of list){const [a,b,q]=side[k],c=Math.cos(t),s=Math.sin(t);seats.push(['teak',u+(a*c-b*s)*d,w+(a*s+b*c)*d,q-t])}
for(const [u,w,list] of bistro)for(const k of list){const [a,b,q]=side[k];seats.push(['fold',u+a*.62,w+b*.62,q])}
for(const [u,w,list] of facade)for(const [k,d] of list){const [a,b,q]=side[k];seats.push(['fold',u+a*d,w+b*d,q])}
for(const [u,w,,,list] of bars)for(const [a,b] of list)seats.push(['stool',a,b,Math.atan2(u-a,w-b)])
const askew=([k,,,q])=>k==='teak'&&Math.abs(Math.sin(2*q))>.01
const rects=[
 ...teak.filter(t=>!t[6]).map(([u,w,,,,h=.46])=>[u-h,u+h,w-h,w+h]),...[...bistro,...facade].map(([u,w])=>[u-fold.half,u+fold.half,w-fold.half,w+fold.half]),
 ...seats.filter(s=>!askew(s)).map(([k,u,w])=>chair(u,w,k==='stool'?.26:k==='fold'?.23:.24)),
 [tray.u0,tray.u1,tray.w0,tray.w1]
]
const rounds=[...posts.map(([u,w])=>[u,w,.15]),...umbrellas.map(([u,w])=>[u,w,.05]),...bars.map(([u,w,r])=>[u,w,r]),...ropes.map(([u,w])=>[u,w,.16]),...service.map(([u,w])=>[u,w,.16]),...shed.map(([u,w])=>[u,w,.08])]
const turned=[...teak.filter(t=>t[6]).map(([u,w,,,,h,t])=>[u,w,h,-t]),...seats.filter(s=>askew(s)).map(([,u,w,q])=>[u,w,.24,q])].map(([u,w,h,q])=>[u,w,h,Math.cos(q),-Math.sin(q)])// 斜めに置いた卓と椅子
const pad=.17
const segment=([a,b],[c,d],u,w)=>{const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(w-b)*y)/(x*x+y*y)));return Math.hypot(u-a-x*t,w-b-y*t)}
export function blocked(u,w){
 for(const [a,b,c,d] of rects)if(u>a-pad&&u<b+pad&&w>c-pad&&w<d+pad)return true
 for(const [a,b,h,c,s] of turned)if(Math.max(Math.abs((u-a)*c+(w-b)*s),Math.abs((w-b)*c-(u-a)*s))<h+pad)return true
 for(const [a,b,r] of rounds)if((u-a)**2+(w-b)**2<(r+pad)**2)return true
 for(let i=1;i<ropes.length;i++)if(segment(ropes[i-1],ropes[i],u,w)<.12)return true
 for(const [a,b,c,d,e] of curtains)if(segment([a,b],[a+c*Math.min(.33,e+.05),b+d*Math.min(.33,e+.05)],u,w)<.2)return true// 体の高さで幕が張り出す長さ
 return false
}
// 客が歩ける範囲 [u0,u1,w0,w1]。壁・手すり・窓口からは体の幅だけ離す。
export const areas=[
 [-4.95,5.0,.75,2.24],     // 正面の横材沿い
 [-4.95,room.core-.2,.75,room.w-.2],[-4.95,room.u0-.2,.75,room.back-.2],// 硝子の前と、案内の壁の前の広がり
 [-4.95,inner-.2,.75,17.4],    // 左の側壁沿いを屋上へ。傾いた側壁の枠に頭が触れない線で切る
 [-4.95,11.25,17.28,25.62],// 屋上
 [8.6,11.25,25.5,27.05]    // 厨房の右脇
]
const inside=([a,b,c,d],u,w)=>u>=a&&u<=b&&w>=c&&w<=d
// 1階の小部屋と扉。3階とは足の高さで分ける。
const ground=[[lobby.u0+.2,6.68,lobby.w0+.14,lobby.w1-.2],[6.6,8.1,lobby.door0+.22,lobby.door1-.22]]// 右は開いた扉の間
// 数値=床高、false=遮断、undefined=この担当の範囲外（既存の館の床へ渡す）。
export function foodFloor(u,w,eye,lift){
 const feet=eye-EYE
 if(!Number.isFinite(feet))return
 const car=lift.floor(u,w,feet)
 if(car!==undefined)return car
 if(Math.abs(feet-G)<.24){
  for(const a of ground)if(inside(a,u,w))return G
  if(Math.hypot(u-stand.u,w-stand.w)<.5)return false
  return
 }
 if(Math.abs(feet-F)>.5)return
 // 階段口の右端。外壁は上へ行くほど内へ倒れるので、3階では目の高さの壁の手前で止める。
 if(u>11.45&&u<12.6&&w<4)return false
 // 階段の口の両脇の手すり。既存の床は手すりの芯まで続くので、体が触れない所で止める。
 if(w>3.5&&w<3.8&&u>7.7&&u<12.2&&(u<9.4||u>10.46))return false
 for(const a of areas)if(inside(a,u,w))return blocked(u,w)?false:F
}
