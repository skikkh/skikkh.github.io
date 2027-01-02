// C10 モナコ館3階「レ・カーヴ・ドゥ・ロテル・ドゥ・パリ・モンテカルロ」の間取り、歩ける面、昇降機の動き。
// 描画と接触が同じ座標を使う。単位はm、角度は度。測り方と根拠は 調査/返却/統合.md。
import {core,cove,F1,on,polar,away,within,rad} from './hall-c10-kit.js'

// 3階の床、天井、受付台の天板。床と天井の差2.70mは会期写真三枚の逆算。
// 芯のまわりの天井は一段低い円形で、縁の弧と銅色の棒の頂から求めた。
export const F3=5.76,CEIL3=8.46,LOW=8.18,lowR=4.38,TOP=6.72,EYE=1.67
export const p=(r,a)=>on(core,r,a),q=(r,a)=>on(cove,r,a)
export const span=(f,a,b,d)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)/d));return Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n))}

// 張り出しの硝子。桟は外壁の写真の割付け（64.5度から22.5度おき）、柱は写真の三本と同じ間隔の両端二本。
export const pane=3.93,from=60,to=233.8
export const mullions=Array.from({length:8},(_,i)=>64.5+22.5*i)
export const columns=[68.5,107,145.2,184,222.5].map(a=>q(3.79,a)),columnR=.112
// 角 P1 は摩訪03と摩訪05に写る縦の線の交点で、額の掛かる面より3.4cm手前へ出る。P0から先が額の面。
export const P1=[28.679,-267.733],P0=[28.68,-267.826],P2=p(4.21,204.8),P3=p(4.32,120.2),E4=p(3.9,219.8),E1=p(5.98,203.4),E2=p(5.98,214.1),E3=p(4.79,220.5)
// テレビの壁が硝子に当たる点。
export const T1=[26.759,-268.3]
// 芯の囲い。飾り棚の背と、昇降機の正面の壁を兼ねる。
export const hub=2.3,east=289.5

// 受付台。内縁は写真の逆算点、外縁は芯と同心。
export const barOut=4.3,barEnd=152.6,barCorner=[28.55,-266.44],barIn=[[29.5,-265.17],[29.39,-265.28],[29.28,-265.43],[29.15,-265.65],[29.02,-265.9],[28.97,-266]]
export const sideIn=[29.67,-266.3],sideOut=[29.67,-266.59],backEnd=126
// 奥の台の縁（角度, 半径）と、その下のワイン庫2台（扉の中央, 右へ向かう角度）。摩訪03の縁、棚の線、床に接する台座の線から求めた。146度より先は写っていないので同じ半径で続ける。
const back=[[126,2.97],[146.2,2.98],[148.4,3.02],[151.3,3.06],[155.9,3.11],[158.9,3.14],[163.3,3.17],[167.8,3.21]]
export const backR=a=>{let i=1;while(i<back.length-1&&a>back[i][0])i++;const [m,r]=back[i-1],[n,s]=back[i];return r+(s-r)*(a-m)/(n-m)}
export const coolers=[[[29.8825,-265.959],59.7],[[30.306,-265.372],43.4]].map(([m,a])=>({m,a,at:(u,d=0)=>[m[0]+Math.cos(a*rad)*u-Math.sin(a*rad)*d,m[1]+Math.sin(a*rad)*u+Math.cos(a*rad)*d]}))
export const barTop=[...span(a=>p(barOut,a),barEnd,173.6,3),barCorner,sideOut,p(hub,174.4),...span(a=>p(hub,a),171.4,backEnd,5),...span(a=>p(backR(a),a),backEnd,167,2.5),sideIn,...[...barIn].reverse()]
// 従業員側への口。実物の仕切りは写っていないため、床の境だけを歩行の止めにする。
export const staff=4.05

// 長椅子。[背の中央, 座る人の向き]。六台とも、右端だけ背が巻き込む同じ形。
export const sofas=[[[28.39,-261.81],[-.335,-.942]],[[27.07,-263.43],[.408,.913]],[[26.58,-263.32],[-.239,-.971]],[[26.62,-265],[-.486,.874]],[[26.58,-265.16],[.498,-.867]],[[27.81,-267.92],[-.273,.962]]]
  .map(([m,n])=>{const l=Math.hypot(...n),[a,b]=[n[0]/l,n[1]/l];return {m,n:[a,b],r:[-b,a]}})
export const place=(s,u,t)=>[s.m[0]+s.r[0]*u+s.n[0]*t,s.m[1]+s.r[1]*u+s.n[1]*t]
export const tables=[[27.38,-262.44],[27.55,-264.76],[27.12,-265.99]],tableR=.265,tableH=.49
// くさび形の壁の前の細い卓と、上階への階段を閉じる帯。
const face=p(4.28,191.5),w=[P2[0]-face[0],P2[1]-face[1]],wl=Math.hypot(...w),wt=[w[0]/wl,w[1]/wl],wn=[-wt[1],wt[0]]
const inward=(core[0]-face[0])*wn[0]+(core[1]-face[1])*wn[1]>0?wn:[-wn[0],-wn[1]]
export const wedge=(u,d=0)=>[face[0]+wt[0]*u+inward[0]*d,face[1]+wt[1]*u+inward[1]*d]
export const wedgeAngle=Math.atan2(wt[1],wt[0])/rad,console3={a:.17,b:.87,d:.34,y:6.586}
export const belt=[[29.56,-269.0],[29.98,-269.28]]
// テレビの壁。uは角P1から硝子へ、dは客席側へ。
export const tv=(u,d=0)=>{const a=T1[0]-P1[0],b=T1[1]-P1[1],l=Math.hypot(a,b);return [P1[0]+(a*u+b*d)/l,P1[1]+(b*u-a*d)/l]}
export const tvAngle=Math.atan2(T1[1]-P1[1],T1[0]-P1[0])/rad

// 昇降機。軸は1階・中2階の既存の扉の中心。かごの内法は推定。
export const axis=273.5,cab={u0:4.04,u1:5.46,w:.76,door:.612,sill:3.88,h:2.3,open:2.1}
const ax=[Math.cos(axis*rad),Math.sin(axis*rad)]
export const shaft=(x,z)=>{const a=x-core[0],b=z-core[1];return [a*ax[0]+b*ax[1],-a*ax[1]+b*ax[0]]}
export const spot=(u,v)=>[core[0]+ax[0]*u-ax[1]*v,core[1]+ax[1]*u+ax[0]*v]
const levels=[F1,F3],near=(a,b,r)=>Math.abs(a-b)<r

export function elevator(){
 const s={y:F1,from:F1,to:F1,phase:'rest',clock:0,span:1,load:false,last:null,at:null,open:[0,0],rider:false,served:false,hold:null,jump:false}
 const inside=(u,v,m=0)=>u>cab.u0+m&&u<cab.u1-m&&Math.abs(v)<cab.w-m
 const floorOf=h=>near(h,F1,.75)?0:near(h,F3,.75)?1:-1,reach=h=>h>F1-.75&&h<F3+.75
 const swing=(i,target,dt)=>{s.open[i]+=Math.max(-dt/1.5,Math.min(dt/1.5,target-s.open[i]))}
 const leave=(to,load)=>{s.phase='move';s.clock=0;s.from=s.y;s.to=to;s.load=load;s.span=load?Math.max(1.6,7*Math.abs(to-s.y)/(F3-F1)):2.2}
 // その階で扉を開けて待つ。乗っている人が一度降りるまでは動かさない。
 const wait=i=>{s.y=levels[i];s.phase='rest';s.clock=0;s.load=false;s.served=true;s.hold=null;s.open=[0,0];s.open[i]=1}
 // かごがその高さの人を乗せているか。取付け直後と、無人で回っている間は乗せていない。
 const carries=h=>s.last!==null&&near(h,s.y,.75)&&(s.phase!=='move'||s.load)
 const ready=i=>s.phase==='rest'&&near(s.y,levels[i],.01)&&s.open[i]>.8
 // 人が乗り、扉が閉まってから動く。無人のかごは呼ばれた階へ先に回る。
 function update(x,z,h,seconds){
  const [u,v]=shaft(x,z),old=s.at,first=s.last===null,at=floorOf(h),aboard=inside(u,v,-.02)&&reach(h)
  // 歩く速さを超えて動いたら地図などでの移動とみなす。開いた扉を通って乗った人は、速くても歩いて乗った扱いにする。
  if(old){
   const pace=Math.hypot(u-old[0],v-old[1],h-old[2]),was=inside(old[0],old[1],-.02),t=(cab.u0-old[0])/(u-old[0]||1)
   if(aboard&&!was&&old[0]<cab.u0&&at>=0&&ready(at)&&near(h,old[2],.15)&&Math.abs(old[1]+(v-old[1])*t)<cab.door)s.jump=false
   else if(!(aboard&&was)&&pace>.25&&pace>8*Math.min(.1,Math.max(0,seconds-s.last)))s.jump=true
  }
  // 地図からの移動、再読込、館の付け直しでは、かごのない所へ先に人が現れる。かごの方をその人へ合わせる。
  if(!old||Math.hypot(u-old[0],v-old[1])<.3&&near(h,old[2],.15)){
   if(aboard&&(!carries(h)||s.jump&&s.phase!=='move')){
    if(at>=0)wait(at)
    else if(!old||near(h,old[2],.01)){s.y=h;s.open=[0,0];s.served=false;leave(levels[h-F1<F3-h?0:1],true)}
   }else if((first||s.hold)&&at>=0&&u>3.64&&u<=cab.u0+.02&&Math.abs(v)<cab.door&&!ready(at))wait(at)
   s.jump=false
  }
  const dt=first?0:Math.min(.1,Math.max(0,seconds-s.last));s.last=seconds;s.at=[u,v,h]
  const here=near(s.y,F1,.01)?0:near(s.y,F3,.01)?1:-1,riding=aboard&&near(h,s.y,.7)&&(s.phase!=='move'||s.load)
  s.rider=riding&&u>cab.u0+.24
  s.clock+=dt
  if(s.phase==='move'){
   if(!riding)s.load=false
   const t=Math.min(1,s.clock/s.span)
   s.y=s.from+(s.to-s.from)*t*t*(3-2*t)
   if(t===1){s.y=s.to;s.phase='rest';s.clock=0;s.served=riding;s.load=false}
   return
  }
  if(s.phase==='shut'){
   // 閉まる途中で戸口へ戻った人がいれば、扉を開け直す。
   if(s.rider){swing(here,0,dt);if(s.open[here]===0)leave(levels[1-here],true);return}
   s.phase='rest';s.clock=0
  }
  if(!riding)s.served=false
  if(s.rider&&!s.served){
   swing(here,1,dt)
   if(s.open[here]<1)s.clock=0
   if(s.clock>1.1){s.phase='shut';s.clock=0}
   return
  }
  if(!s.rider)s.clock=0
  const call=levels.findIndex((y,i)=>near(h,y,1)&&u<cab.u0&&Math.hypot(u-3.5,v)<(i?2.1:1.8))
  if(call===1-here){swing(here,0,dt);if(s.open[here]===0)leave(levels[1-here],false);return}
  swing(here,riding||call===here?1:0,dt)
  s.open[1-here]=0
 }
 // かごの床と両階の戸口。それ以外の場所は何も返さず、既存の床の判定を変えない。
 function floor(x,z,h){
  const [u,v]=shaft(x,z)
  if(u<3.6||u>cab.u1+.1||Math.abs(v)>cab.w+.1)return
  const i=floorOf(h)
  if(u>=cab.u0){
   if(!reach(h))return
   if(u>cab.u1-.2||Math.abs(v)>cab.w-.2)return false
   // 閉じた扉の前からは38cmの止めを越えて入れない。ここにかごなしで立つのは直行と復帰の人だけなので、その高さで支える。
   if(!carries(h))return i<0?h:levels[i]
   if(u<cab.u0+.2&&!(i>=0&&s.open[i]>.8&&Math.abs(v)<cab.door-.18))return false
   return s.y
  }
  if(i<0||Math.abs(v)>cab.door-.18)return
  if(s.last===null)return levels[i]
  if(ready(i)){s.hold=null;return levels[i]}
  // 戸口へ直行・復帰した人は、かごが合うまで同じ場所だけ支える。歩いて来た人には閉じた扉のまま。
  if(s.hold&&s.hold[2]===i&&Math.hypot(u-s.hold[0],v-s.hold[1])<.03)return levels[i]
  if(Math.hypot(u-s.at[0],v-s.at[1])>1.5||!near(h,s.at[2],1)){s.hold=[u,v,i];return levels[i]}
 }
 return {state:s,update,floor}
}

// 3階の客域の輪郭。硝子、テレビの壁、くさび形の壁、階段の格子、昇降機の壁、芯、受付台、従業員側の境の順。
const glass=span(a=>q(pane,a),from,to,4)
const lobby=span(a=>p(3.9,a),219.8,east,4),inner=span(a=>p(hub,a),east,174.4,5)
const rim=span(a=>p(barOut,a),173.6,barEnd,3),guard=span(a=>p(staff,a),barEnd,121,4)
export const room=[...glass,T1,P1,P0,P2,...lobby,...inner,sideOut,barCorner,...rim,...guard,p(staff,120.2),P3]
const walls=[[...glass,T1,P1,P0,P2,...lobby,p(hub,east)],[p(hub,east),...inner,sideOut,barCorner,...rim,[29.5,-265.17]],[p(staff,120.2),P3,q(pane,from)]]
// 座った人の足元。立って通れる幅がなく、歩く人は入れない。[一端, 他端, 半径]
// 一つ目は一台目・二台目の長椅子と円卓、硝子に囲まれた所。円卓の両脇は写真で広い側でも約0.3m。二つ目は三台目と四台目の向かい合わせから硝子際まで。
export const footwells=[[[26.35,-262.85],[27.3,-262],.42],[[25.72,-264.2],[26.35,-264.17],.42],[[25.72,-264.2],[25.72,-264.2],.75]]
const gap=(x,z,l)=>{let d=9;for(let i=1;i<l.length;i++)d=Math.min(d,away(x,z,l[i-1],l[i]));return d}
const seats=sofas.map(s=>[place(s,-.48,.28),place(s,.48,.28)])
export function level3(x,z){
 if(!within(x,z,room))return
 const [r,a]=polar(core,x,z)
 if(a>118&&a<barEnd&&r<staff+.1)return false
 for(const l of walls)if(gap(x,z,l)<.22)return false
 for(const c of columns)if(Math.hypot(x-c[0],z-c[1])<columnR+.2)return false
 for(const t of tables)if(Math.hypot(x-t[0],z-t[1])<tableR+.17)return false
 for(const l of seats)if(gap(x,z,l)<.5)return false
 if(away(x,z,wedge(console3.a+.17,console3.d/2),wedge(console3.b-.17,console3.d/2))<console3.d/2+.18)return false
 if(away(x,z,...belt)<.24)return false
 for(const [a,b,r] of footwells)if(away(x,z,a,b)<r)return false
 return F3
}
// 案内の地点。眼高は床から1.67m。
export const views={
 lift:[p(2.75,255),p(3.9,274)],arrive:[p(3.3,273.5),p(3.1,215)],corner:[p(3.35,205),[28.4,-266.2]],order:[[28.3,-265.78],[29.9,-266.05]],
 cellar:[[29.62,-264.05],[30.1,-266.6]],window:[[28.28,-263.5],[26.9,-261.9]],seat:[[26.5,-266.62],[26.6,-263.4]],art:[p(3.1,196),[28.84,-268.22]]}
