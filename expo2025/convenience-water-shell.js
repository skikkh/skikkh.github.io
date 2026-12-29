// ウォータープラザ店が入る棟（棟84）の正面の枠・2階・右の階段入口・外壁の縦リブ。convenience-seven.js の water() だけが使う。
// 座標は店と同じ。x は右、y は上、d は室内へ（m）。寸法は公式VR Shinpo-30 の撮影位置を解き、棟の焼き込み画像を真正面へ展開して測った。
// 右の入口の奥の階段と2階2店は b84-dining*.js が作る。ここには窓越しに外から見える面と、1階の前室を残す。

import {stairs,openDoors,secondFloor} from './b84-dining.js?v=230a'

// 既存の外壁を外す範囲。1階は店と右の入口、2階は連窓だけ。庇・幕板・上の壁・側面は元のまま残す。
export const cuts=[{label:'3-84-0',flat:[0,22.47,-.027,3.03]},{label:'3-84-0',flat:[0,22.47,4.22,7.2]}]

// 画面での見え方（昼）から塗りの値を逆算する。式は convenience-kit.js の室内光と同じ。up は面の向き（床1、天井-1）。
export function seen([r,g,b],d=0,up=0,metal=false){
 const day=Math.exp(-.5*d),lit=.831+.22*up,E=[1.04*lit+.3*day,.975*lit+.335*day,.86*lit+.37*day]
 return [r,g,b].map((v,i)=>Math.min(1,Math.max(0,metal?(v/E[i]-.03)/1.04:v/E[i])**(1/1.12)))
}
const tone=(...a)=>seen(...a).reduce((s,v)=>s<<8|Math.round(v*255),0)
export const css=(...a)=>'rgb('+seen(...a).map(v=>Math.round(v*255)).join()+')'

// 室内光で塗る枠は夜も明るいままなので、夜だけ現れる暗い膜（種別18）を前に重ねて窓明かりに対する影にする。
const middle=[.5,.5,.5,.5]
function dusk(k,l,r,b,h,d,times=1){for(let i=0;i<times;i++){const f=d-.004*i;k.quad([l,b,f],[r,b,f],[r,h,f],[l,h,f],0x0b0c10,18,middle)}}

// 方立・無目・窓硝子。skip は省く面で、店内から裏が見える店の正面だけ全部の面を作る。枠の前面は d=.0205。.02より手前は庇の陰の光になり、昼でもほぼ黒く沈むため。
function grid(k,{xs,b,t,heads,metal,rail=.07,top=.055,w=.056,near=.0205,far=.052,times=1,skip='k',spread=0,lift=.0085,glass=.008,from=xs[0]-w/2,to=xs.at(-1)+w/2,open=()=>false,vent=()=>false}){
 const {box,quad,pane}=k,bar=(l,r,y,h)=>{box(l,r,y,h,near,far,metal,1,skip);dusk(k,l-spread,r+spread,y-spread,h+spread,near-lift,times)}
 const last=xs.length-1
 xs.forEach((x,i)=>bar(i?x-w/2:from,i<last?x+w/2:to,b,t))
 for(let i=0;i<last;i++){
  const l=xs[i]+w/2,r=xs[i+1]-w/2,rows=[[b+rail,heads[0]-.03],[heads[0]+.03,t-top]]
  if(!open(i,0)){bar(l,r,b,b+rail);bar(l,r,heads[0]-.03,heads[0]+.03)}
  bar(l,r,t-top,t)
  rows.forEach(([y,h],j)=>{
   if(open(i,j))return
   if(vent(i,j)){
    // 突出し窓。枠との間の細い影と、一回り太い内枠
    const m=.008,s=.036,f=near+.004
    quad([l,y,far-.004],[r,y,far-.004],[r,y+.05,far-.004],[l,y+.05,far-.004],0x1d1e20);quad([l,h-.05,far-.004],[r,h-.05,far-.004],[r,h,far-.004],[l,h,far-.004],0x1d1e20)
    for(const a of [l,r-.05])quad([a,y,far-.004],[a+.05,y,far-.004],[a+.05,h,far-.004],[a,h,far-.004],0x1d1e20)
    for(const [a,e,p,q] of [[l+m,r-m,y+m,y+m+s],[l+m,r-m,h-m-s,h-m],[l+m,l+m+s,y+m+s,h-m-s],[r-m-s,r-m,y+m+s,h-m-s]]){box(a,e,p,q,f,far,metal,1,skip);dusk(k,a,e,p,q,near-lift,times)}
   }
   if(glass!==false)pane(l,r,y,h,glass)
  })
 }
}

// 縦リブの継ぎ目。焼き込みの壁に残る明暗と同じ位置へ、細い影だけを重ねる。phase は1mごとの位相（リブ1本=1）。
const pitch=.1202
function ribs(k,b,t,phase,from,to){
 const [l,m,r,n]=k.page.cells.rib,at=(l+r)/2-(r-l)/2*24/26,span=(r-l)*24/26/24,v=(m+n)/2
 const f=u=>{const a=Math.min(phase.length-1.001,Math.max(0,u-1)),i=Math.floor(a);return phase[i]+(phase[i+1]-phase[i])*(a-i)}
 for(let u=from;u<to-.01;){
  const e=Math.min(to,Math.floor(u+1.001)),p=u/pitch-f(u),q=e/pitch-f(e),o=Math.floor(p)
  k.film(u,e,b,t,-.012,[at+span*(p-o),v,at+span*(q-o),v]);u=e
 }
}
const phases={
 top:[.207,.206,.214,.227,.228,.226,.221,.235,.236,.238,.245,.241,.225,.221,.193,.171,.139,.092,.07,.005,-.077],
 band:[.17,.178,.196,.199,.197,.19,.205,.211,.227,.225,.233,.22,.249,.247,.249,.203,.175,.145,.101,-.009,-.035],
 left:[.034,.016,.056,.092,.159,.213,.283,.358,.431,.506,.605,.683,.765,.848,.936,1.036,1.137,1.239],
 right:[-.176,-.108,-.023,.069,.128,.169,.222,.282,.345,.383,.414,.432,.434,.429,.424,.364,.344,.295,.211,.175,.102]
}

// ---- 1階 店の正面 ----
export function front(k){
 const metal=tone([.5,.475,.44],0,0,true),xs=[.06,1.09,2.11,3.13,4.96,5.97,6.97,7.98,8.98,9.99,11.82,12.8,13.74]
 grid(k,{xs,b:0,t:3.05,top:.075,heads:[2.38],metal,skip:'',from:-.012,open:(i,j)=>(i===3||i===9)&&!j,vent:(i,j)=>j&&i!==3&&i!==9})
 k.box(-.012,13.78,0,.034,.052,.105,0x8e8f8d,1,'fkb')
 k.site.doors.forEach(([c,w],i)=>slide(k,c,w,2.37,i+1,metal))
 return xs
}
// 自動両引き戸。形と動きは共通の autoDoor と同じで、枠の前面だけを明るい側へ下げた。
function slide(k,c,w,head,index,metal){
 const {box,pane,moving}=k,l=c-w/2,r=c+w/2,b=.035
 for(const x of [l,r])box(x-.025,x+.025,b,head,.0205,.12,metal,1,'b')
 box(l+.028,r-.028,head-.02,head+.04,.0205,.13,metal,1);dusk(k,l+.028,r-.028,head-.02,head+.04,.012)
 box(c-.13,c+.13,head-.012,head+.034,-.012,.0205,0x25272a,8,'k');box(l,r,0,.034,-.05,.13,0x8e8f8d,1,'b')
 for(const s of [-1,1])moving(index,s,()=>{
  const a=s<0?l+.025:c+.002,e=s<0?c-.002:r-.025
  for(const [p,q] of [[a,a+.055],[e-.055,e]])box(p,q,b+.01,head-.02,.055,.1,metal,1,'b')
  box(a+.055,e-.055,b+.01,b+.11,.055,.1,metal,1,'b');box(a+.055,e-.055,head-.09,head-.02,.055,.1,metal,1)
  pane(a+.055,e-.055,b+.11,head-.09,.078)
 })
}
// 売場と右の入口の間の縦リブ壁と、黒い案内板
export function ribWall(k){
 const {box,quad,card}=k,l=13.768,r=16.632,n=24,s=(r-l)/n,g=.0075,face=tone([.235,.23,.245]),dark=tone([.1,.098,.105]),side=tone([.15,.147,.156])
 for(let i=0;i<n;i++){
  const x=l+s*i,e=x+s
  quad([x+g,.09,.036],[e-g,.09,.036],[e-g,2.99,.036],[x+g,2.99,.036],face,8)
  quad([x,.09,.052],[x+g,.09,.036],[x+g,2.99,.036],[x,2.99,.052],dark);quad([e-g,.09,.036],[e,.09,.052],[e,2.99,.052],[e-g,2.99,.036],side)
 }
 box(l,r,0,.09,.0205,.06,tone([.5,.49,.47],0,0,true),1,'kb');box(l,r,2.985,3.05,.0205,.06,dark,0,'k')
 box(15.64,16.45,1.2,1.74,.022,.036,0x1c1a1e,8,'kf');card(16.045,1.2,.022,.81,.54,'plazaMap',2)
}

// ---- 1階右 階段とエレベーターの入口（2階の2店の共用。階段から先は b84-dining-stair.js） ----
export function entry(k){
 const {box,quad,card,post}=k,metal=tone([.56,.55,.55],0,0,true),xs=[16.66,17.62,18.58,20.6,21.47,22.43]
 const wall=tone([.5,.475,.45],2),shade=tone([.42,.4,.38],2),high=2.96
 // 床・天井・壁
 quad([16.65,.03,.06],[22.44,.03,.06],[22.44,.03,2.42],[16.65,.03,2.42],tone([.4,.385,.37],1,1));quad([16.65,high,.06],[20.54,high,.06],[20.54,high,2],[16.65,high,2],tone([.33,.325,.32],1,-1))
 quad([16.65,.03,2],[20.54,.03,2],[20.54,high,2],[16.65,high,2],wall);quad([16.65,.03,.06],[16.65,.03,2],[16.65,high,2],[16.65,high,.06],shade)
 quad([22.44,.03,2.2],[22.44,.03,.06],[22.44,high,.06],[22.44,high,2.2],wall);quad([22.25,.03,2.2],[22.44,.03,2.2],[22.44,high,2.2],[22.25,high,2.2],wall)
 box(16.65,17.8,.03,.1,1.985,2,shade,0,'kb');box(19.18,20.54,.03,.1,1.985,2,shade,0,'kb')
 // エレベーターの扉・札・操作盤と、壁の小さな札（文字は読めないので地色だけ）
 box(17.8,19.18,.03,2.12,1.975,2,tone([.43,.42,.41],2,0,true),1,'k');for(const [l,r] of [[17.83,18.487],[18.493,19.15]])quad([l,.035,1.97],[r,.035,1.97],[r,2.09,1.97],[l,2.09,1.97],tone([.075,.095,.135],2),8)
 card(19.49,1.72,1.972,.38,.38,'ev',2);box(19.48,19.57,.75,1.54,1.975,2,tone([.35,.345,.36],2,0,true),1,'k');quad([19.488,1.36,1.973],[19.562,1.36,1.973],[19.562,1.53,1.973],[19.488,1.53,1.973],0x17181b)
 box(19.64,19.8,1.15,1.22,1.985,2,tone([.25,.25,.25],2),0,'k');box(19.9,20.03,1.25,1.54,1.985,2,tone([.32,.45,.4],2),0,'k');box(20.3,20.5,1.25,1.54,1.985,2,tone([.1,.12,.24],2),0,'k')
 // 階段。段鼻の色・段の高さ・右壁の2段の手すりは写真の9段までの実測、折れ曲がりと段数は店舗図面による。
 const tread=tone([.17,.155,.15],3),riser=tone([.115,.105,.105],3),nose=tone([.3,.285,.27],3)
 stairs(k,{wall,shade,ceiling:tone([.33,.325,.32],1,-1),high,tones:[tread,riser,nose]})
 // 黒い印刷物の棚
 box(21.66,22.2,.22,1.39,.72,.95,0x1c1d20,0,'b');card(21.93,.3,.716,.5,1.06,'rack',2);for(const x of [21.68,22.18])for(const d of [.74,.93])post(x,d,.03,.22,.011,0x1c1d20,0,.011,5)
 // 青緑の「2F 水空」と、紺の「近畿大学 水産研究所」。硝子のすぐ内側に貼る。
 card(17.14,.07,.056,.906,2.28,'up2f',2);quad([16.688,2.41,.056],[17.592,2.41,.056],[17.592,2.975,.056],[16.688,2.975,.056],tone([.36,.45,.47]))
 card(21.95,1.42,.056,.84,1.34,'kindai',2)
 grid(k,{xs,b:0,t:3.05,top:.075,heads:[2.38],metal,open:(i,j)=>i===2&&!j,vent:(i,j)=>j&&(i===1||i===3),to:22.485})
 // 両開きの框戸。上の横枠と敷居は元の位置に残し、戸は内側へ開けて留める。
 const f=.0225,b=.052;box(18.608,20.572,2.34,2.41,f,b,metal,1,'k');dusk(k,18.608,20.572,2.34,2.41,.012)
 box(18.608,20.572,0,.02,f,.1,0x8e8f8d,1,'kb');openDoors(k,metal)
}

// ---- 2階の正面（レストランの幕と、エレベーター前の広間） ----
// 2階全体の明るさ。日陰の外壁（画面で約.3）に対する比を公式VRに近づけ、遠くの焼き込みと入れ替わるときの段差も抑える。
export const upper=.88
// 幕の白い細線。公式VRの幕の面へ戻した画像でたどれたもの。
const threads=[
 [[2.32,5.94],[2.18,5.72],[2.13,5.4],[2.18,5.08],[2.28,4.84],[2.4,4.68],[2.6,4.58]],
 [[2.8,6.23],[3.16,6.24],[3.4,6.18],[3.64,6.06],[4.04,5.66],[4.28,5.44],[4.6,5.2],[5.12,4.87],[5.66,4.61],[6.14,4.41]],
 [[3.88,4.94],[4.2,5.04],[4.6,5.14],[5.24,5.21],[6.06,5.18],[6.36,5.12],[6.6,4.99],[6.96,4.83]],
 [[4.8,4.72],[5.12,4.85],[5.68,5.09],[6.28,5.25],[6.56,5.28],[7.16,5.27],[7.48,5.22],[7.88,5.08],[8.24,4.98],[8.52,4.84],[8.96,4.56],[9.2,4.39]],
 [[9.6,4.39],[10.28,4.66],[10.88,4.98],[11.12,5.17],[11.4,5.38],[11.74,5.62],[12.16,6.02],[12.44,6.31],[12.58,6.48]],
 [[11.12,5.14],[11,4.96],[10.96,4.76],[10.98,4.6],[11.05,4.38]],
 [[12.12,6.46],[12.44,6.31],[12.72,6.19],[13.02,6.09],[13.4,5.99],[13.74,5.95]],
 [[13.74,5.89],[13.48,5.76],[13.28,5.62],[12.94,5.32],[12.76,5.12],[12.52,4.78],[12.34,4.38]],
 [[13.08,6.48],[13.04,6.08],[12.96,5.72],[12.88,5.44],[12.76,5.12],[12.44,4.68],[12.2,4.39]]
]
export function upstairs(k){
 const tint=(rgb,...a)=>tone(rgb.map(v=>v*upper),...a)
 const {box,quad,card,film,tube,mobile}=k,metal=tint([.56,.56,.55],0,0,true)
 const xs=[.045,1.13,2.11,3.1,4.06,5.03,6,6.98,7.96,8.93,9.91,10.88,11.83,12.79,13.75,14.73,15.69,16.66,17.63,18.61,19.56,20.51,21.48,22.43]
 const up=6.95,floor=4.1,wall=tint([.48,.465,.46],2),pale=tint([.44,.44,.455],1)
 // 幕の裏。左端は幕の外なので地の壁だけを置く。幕の奥の映像面・天井・曲面の壁は b84-dining-suikuu.js。
 quad([-.02,4.2,.06],[13.86,4.2,.06],[13.86,4.2,.46],[-.02,4.2,.46],tint([.3,.3,.3],.5,1));for(const [l,r,d] of [[-.02,2.5,1.6],[10.72,13.86,2.8]])quad([l,7.18,.06],[r,7.18,.06],[r,7.18,d],[l,7.18,d],tint([.4,.405,.425],.6,-1))
 quad([-.02,6.4,1.6],[1.1,6.4,1.6],[1.1,7.18,1.6],[-.02,7.18,1.6],pale);quad([-.02,4.2,.39],[.52,4.2,.39],[.52,6.6,.39],[-.02,6.6,.39],tint([.42,.43,.45],.4))
 quad([-.02,4.2,.06],[-.02,4.2,.7],[-.02,7.18,.7],[-.02,7.18,.06],pale);quad([13.86,4.1,.06],[13.86,4.1,.64],[13.86,7.18,.64],[13.86,7.18,.06],pale)
 card(7.19,4.2,.38,13.34,2.36,'curtain',2);box(.5,13.86,6.555,6.64,.33,.41,tint([.38,.385,.41],.4),0,'b')
 const white=tint([.62,.67,.69],.38),half=.011
 for(const line of threads){
  const p=[],n=mobile?1:3,at=i=>line[Math.max(0,Math.min(line.length-1,i))]
  for(let i=0;i<line.length-1;i++)for(let j=0;j<n;j++){const t=j/n,[a,b,c,e]=[at(i-1),at(i),at(i+1),at(i+2)];p.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-e[z])*t*t+(3*b[z]-a[z]-3*c[z]+e[z])*t**3)))}
  p.push(line.at(-1))
  const side=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l*half,(b[0]-a[0])/l*half]})
  for(let i=1;i<p.length;i++){const [a,b,s,e]=[p[i-1],p[i],side[i-1],side[i]];quad([a[0]-s[0],a[1]-s[1],.374],[b[0]-e[0],b[1]-e[1],.374],[b[0]+e[0],b[1]+e[1],.374],[a[0]+s[0],a[1]+s[1],.374],white)}
 }
 film(9.2,10.68,5.05,6.1,.368,'suikuu')
 // 広間のうち、窓越しに位置を測ったエレベーターの壁と扉、左の白い柱、天井灯。床と天井、両店の戸口は b84-dining-stair.js。
 quad([16.53,floor,2],[20.54,floor,2],[20.54,up,2],[16.53,up,2],wall);quad([16.53,6.58,1.99],[20.54,6.58,1.99],[20.54,up,1.99],[16.53,up,1.99],tint([.39,.41,.45],2))
 box(13.9,14.46,floor,up,.1,.6,tint([.58,.575,.565],.1),0,'tb')
 box(17.8,19.18,floor,6.19,1.975,2,tint([.4,.41,.43],2,0,true),1,'kb');for(const [l,r] of [[17.83,18.487],[18.493,19.15]])quad([l,floor,1.97],[r,floor,1.97],[r,6.16,1.97],[l,6.16,1.97],tint([.25,.285,.335],2),8)
 card(19.38,5.78,1.972,.38,.4,'ev',2);box(19.34,19.42,4.36,5.6,1.975,2,tint([.52,.52,.52],2),8,'kb');quad([19.348,5.4,1.973],[19.412,5.4,1.973],[19.412,5.58,1.973],[19.348,5.58,1.973],0x25262a)
 for(const [x,d] of [[15.79,1.24],[21.33,2.73]])tube([x,up-.012,d],[x,up,d],.075,0xfff6e2,4,mobile?6:12)
 // 衝突防止の白い点
 const dotTone=tint([.8,.8,.8])
 for(let i=15;i<xs.length-1;i++)for(const o of [-.23,0,.23]){const x=(xs[i]+xs[i+1])/2+o;quad([x-.011,5.539,.022],[x+.011,5.539,.022],[x+.011,5.561,.022],[x-.011,5.561,.022],dotTone)}
 grid(k,{xs,b:4.2,t:7.23,rail:.08,top:.085,heads:[6.49],metal,far:.1,from:-.012,to:22.485,vent:(i,j)=>j&&(i<14||i>18&&i<22)})
 secondFloor(k,{tint})
}

// ---- 外壁 ----
// 庇上の幕板。左右とも窓上とは縦溝がずれる。側面の展開図を高さ3.36〜3.90mで測った位相。
const leftBand=[-.239,-.244,-.221,-.155,-.105,-.047,.021,.108,.17,.263,.348,.433,.516,.596,.688,.792,.896,.993]
const rightBand=[-.259,-.177,-.076,.005,.075,.154,.249,.295,.365,.409,.452,.483,.516,.548,.546,.569,.553,.49,.398,.379,.298]
// 棟84の壁は両側面とも座標上の基準面から最大約3mmずれる。背面は壁に納める。
const wallDepth=.004

// 側面の窓。縦枠は通しで作り、横桟の上下と夜の陰を連続させる。交点に前面を重ねない。
function sideWindows(k,xs,b,head,t,metal,vents,doors=[]){
 const upper=b>0,w=upper?.025:.03,near=upper?-.024:-.026,times=upper?2:1,pad=upper?.045:.009
 // 内枠がある2階欄間だけ陰を広げる。幅44mmの枠と隙間、斜め75度で約15mmのずれ。
 const shadeHead=upper&&vents.length>0,wide=.061
 const shade=(l,r,y,h)=>dusk(k,l-pad,r+pad,y-pad,h+pad,near-.004,times)
 for(const [i,x] of xs.entries()){
  k.box(x-w,x+w,b,t,near,wallDepth,metal,1,'ktb')
  const left=shadeHead&&vents.includes(i-1),right=shadeHead&&vents.includes(i)
  if(left||right){
   shade(x-w,x+w,b,head+.03)
   dusk(k,x-w-(left?wide:pad),x+w+(right?wide:pad),head+.03+pad,t+pad,near-.004,times)
  }else shade(x-w,x+w,b,t)
 }
 function rail(y,h,start=0,end=xs.length-1){
  const l=xs[start]-w,r=xs[end]+w
  k.box(l,r,y,h,near,wallDepth,metal,1,'fklr')
  for(let i=start;i<end;i++)k.box(xs[i]+w,xs[i+1]-w,y,h,near,wallDepth,metal,1,'klrtb')
  if(shadeHead&&y>b)dusk(k,l-pad,r+pad,y-(y>head?wide:pad),h+(y>head?pad:wide),near-.004,times)
  else shade(l,r,y,h)
 }
 let start=0
 for(const i of doors){rail(b,b+.055,start,i);start=i+1}
 rail(b,b+(upper?.06:.055),start)
 rail(head-.03,head+.03)
 const top=t-(upper?.05:.055)
 rail(top,t)
 // 写真で二重の枠が読める欄間。内枠の周囲にはガラス側の細い隙間を残す。
 for(const i of vents){
  const l=xs[i]+w+.008,r=xs[i+1]-w-.008,y=head+.038,h=top-.008,s=.036
  for(const [a,e,p,q] of [[l,r,y,y+s],[l,r,h-s,h],[l,l+s,y+s,h-s],[r-s,r,y+s,h-s]]){
   k.box(a,e,p,q,upper?near:near+.003,wallDepth,metal,1,e-a>q-p?'klr':'ktb')
   // 2階の内枠は主枠の陰に収まる。重ねると夜だけ黒くつぶれる。
   if(!upper)dusk(k,a,e,p,q,near-.004)
  }
 }
}

// 右隣のUR。角から側面に沿う距離。両開き戸の位置と高さは棟84、桟は壁の展開図。
// ガラス越しの実写は元の壁を残す。扉は外観だけで、セブンの可動扉や通路には含めない。
function rightShop(k){
 const xs=[.53,1.45,2.43,3.43,4.42,5.42,6.4,7.38,8.436,10.266,11.28,12.25,13.23,14.22,15.257,17.086,18.12,19.03,20.03,21,21.96]
 const metal=tone([.53,.525,.51],5,0,true),pull=tone([.39,.39,.38],5,0,true)
 const head=2.377,doors=[8,14]
 sideWindows(k,xs,0,head,3.024,metal,[2,3,4,5,16,17],doors)
 // 両扉の框、足元の板と引手の比率は店舗正面写真から。厚みと出は推定。
 function bar(l,r,b,h){
  const f=-.034
  k.box(l,r,b,h,f,wallDepth,metal,1,r-l>h-b?'klr':'ktb')
  dusk(k,l-.004,r+.004,b-.004,h+.004,f-.004)
 }
 for(const i of doors){
  const l=xs[i]+.03,r=xs[i+1]-.03,c=(l+r)/2
  k.box(c-.008,c+.008,.012,head-.03,-.015,0,0x1d1e20,0,'klrtb')
  for(const sign of [-1,1]){
   const a=sign<0?l+.006:c+.008,e=sign<0?c-.008:r-.006
   for(const x of [a,e-.105])bar(x,x+.105,.012,head-.036)
   bar(a+.105,e-.105,.012,.355)
   bar(a+.105,e-.105,head-.145,head-.036)
   const x=c+sign*.08
   k.tube([x,.845,-.103],[x,1.475,-.103],.014,pull,1,6)
   for(const y of [.94,1.38])k.tube([x,y,-.103],[x,y,-.034],.012,pull,1,5,false)
  }
 }
}

// 両側面とも元の窓割と夜の陰を残し、斜めから見える桟の厚みを付ける。
export function outside(k){
 const {within,box}=k
 ribs(k,7.26,9.8,phases.top,.03,22.94);ribs(k,3.25,4.18,phases.band,.03,22.94)
 const sides=[
  [-15.57,12.47,Math.atan2(-12.47,15.57),phases.left,19.92,4.24,6.5,7.16,[.08,1.05,2.08,3.12,4.12,5.05,6,6.97,7.97,8.97,9.95,10.95,11.95,12.95,13.95,14.9,15.92,16.9,17.88,18.87,19.9]],
  [22.97,0,Math.atan2(17,14.72),phases.right,22.46,4.21,6.47,7.16,[.58,1.52,2.52,3.47,4.45,5.43,6.42,7.43,8.4,9.35,10.33,11.3,12.27,13.25,14.23,15.2,16.17,17.13,18.08,19.03,20.02,20.97,21.97]]
 ]
 sides.forEach(([x,d,turn,phase,end,b,head,t,xs])=>within(x,d,turn,()=>{
  const right=phase===phases.right
  ribs(k,7.26,9.8,phase,.03,end)
  ribs(k,3.25,4.18,right?rightBand:leftBand,.03,end)
  sideWindows(k,xs,b,head,t,tone([.42,.42,.415],5,0,true),right?[2,3,4,5,6,15,16,17,18,19]:[])
  if(right)rightShop(k)
 }))
 // 側面は斜めから見ることが多い。暗い膜が桟からずれて夜に光の点が残らないよう、膜を近づけて幅も広げてある。
 // 庇の裏の灰色の器具。両方の自動扉と右の入口の芯の上にある。
 for(const c of [4.045,10.905,19.57]){box(c-.135,c+.135,2.9,3.03,-.63,-.5,0xffffff,8,'t');box(c-.115,c+.115,2.915,3.01,-.65,-.63,0xffffff,8,'kt')}
 // 左右の角から庇の先へ渡る斜めの桟
 k.tube([-.02,2.985,-.06],[-1,2.985,-2.87],.06,0x1a191c,8,4)
 k.tube([23,2.985,-.06],[24.31,2.985,-2.94],.06,0x1a191c,8,4)
}
