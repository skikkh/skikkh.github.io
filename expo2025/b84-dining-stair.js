// 棟84の右の入口の開いた戸、3つの階段と2つの踊り場、2階のエレベーター前の広間。
// 段数・幅・折れ曲がりは協会の店舗図面19頁、上り口と段鼻の色・右壁の2段の手すりは公式VR Shinpo-30 で測ったもの。
import {stair as S,ground,upper,rise,run,landing,kindai as K,suikuu,gate} from './b84-dining-plan.js?v=230a'
import {plate,wall,lamp,paint} from './b84-dining-kit.js?v=230a'
const roof=6.95

// ---- 両開きの框戸。来場者が通れるよう内側へ開けて留めた姿 ----
export function openDoors(k,metal){
 const {box,pane,tube,within}=k,w=gate.leaf-.005
 const leaf=(s)=>{
  const bar=(a,e,y,h)=>box(Math.min(s*a,s*e),Math.max(s*a,s*e),y,h,-.015,.015,metal,1)
  bar(0,.168,.035,2.335);bar(.848,w,.035,2.335);bar(.168,.848,.035,.38);bar(.168,.848,2.2,2.335);pane(Math.min(s*.168,s*.848),Math.max(s*.168,s*.848),.38,2.2,0)
  for(const z of [-.07,.07]){const x=s*(w-.055);tube([x,.83,z],[x,1.41,z],.0125,0xd0cfcc,1,6);for(const y of [.92,1.32])tube([x,y,z],[x,y,z*.2],.009,0xd0cfcc,1,5)}
 }
 within(18.612,.07,Math.PI*.489,()=>leaf(1));within(20.568,.07,-Math.PI*.489,()=>leaf(-1))
}

function flight(k,n,base,at,tones){
 // at(i) は i 段目の蹴上げの両端 [x,d][x,d] と、次の段までの踏面の奥の両端を返す
 const [tread,riser,nose]=tones,lip=.02
 for(let i=0;i<n;i++){
  const y=base+rise*i,[a,b,c,e]=at(i)
  k.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+rise-lip,b[1]],[a[0],y+rise-lip,a[1]],riser);k.quad([a[0],y+rise-lip,a[1]],[b[0],y+rise-lip,b[1]],[b[0],y+rise,b[1]],[a[0],y+rise,a[1]],nose)
  if(i<n-1)k.quad([a[0],y+rise,a[1]],[b[0],y+rise,b[1]],[c[0],y+rise,c[1]],[e[0],y+rise,e[1]],tread)
 }
}
const rail=(k,points,tone)=>{for(let i=1;i<points.length;i++)k.tube(points[i-1],points[i],.02,tone,8,k.mobile?5:7)}

// 1階から2階の広間へ出るまで。c は entry が使う壁と天井の色。
export function stairs(k,{wall:face,shade,ceiling,high,tones}){
 const {quad,box,tube,mobile}=k
 flight(k,11,ground,i=>{const d=S.first+run*i;return [[S.x0,d],[S.x1,d],[S.x1,d+run],[S.x0,d+run]]},tones)
 flight(k,11,landing[0],i=>{const x=S.second-run*i;return [[x,S.core],[x,S.back],[x-run,S.back],[x-run,S.core]]},tones)
 flight(k,4,landing[1],i=>{const d=S.third-run*i;return [[S.inner,d],[S.left,d],[S.left,d-run],[S.inner,d-run]]},tones)
 plate(k,[[S.x0,S.turn],[S.x1,S.turn],[S.x1,S.back],[S.second,S.back],[S.second,S.core],[S.x0,S.core]],landing[0],tones[0])
 plate(k,[[S.end,S.core],[S.end,S.back],[S.left,S.back],[S.left,S.third],[S.inner,S.third],[S.inner,S.core]],landing[1],tones[0])
 // 階段室の壁。2つ目の踊り場から先はセブンの天井より上だけに作る。
 // 右の壁（x22.25）は、奥行き2.2〜3.62では上り口の天井（2.96）で止める。その上は2階の広間から近大の戸口へ抜ける通路。
 const above=3.3
 quad([S.x1,ground,2.2],[S.x1,ground,S.hole],[S.x1,high,S.hole],[S.x1,high,2.2],face);quad([S.x1,ground,S.hole],[S.x1,ground,S.back],[S.x1,roof,S.back],[S.x1,roof,S.hole],face)
 quad([S.x1,ground,S.back],[S.end,ground,S.back],[S.end,roof,S.back],[S.x1,roof,S.back],face);quad([S.end,above,S.back],[S.left,above,S.back],[S.left,roof,S.back],[S.end,roof,S.back],face)
 quad([S.left,above,S.back],[S.left,above,S.top],[S.left,roof,S.top],[S.left,roof,S.back],face)
 quad([S.x0,ground,2],[S.x0,ground,S.core],[S.x0,roof,S.core],[S.x0,roof,2],shade)
 quad([S.x0,ground,S.core],[S.end,ground,S.core],[S.end,roof,S.core],[S.x0,roof,S.core],shade);quad([S.end,above,S.core],[S.inner,above,S.core],[S.inner,roof,S.core],[S.end,roof,S.core],shade)
 quad([S.inner,above,S.core],[S.inner,above,2],[S.inner,roof,2],[S.inner,roof,S.core],shade)
 // 広間の床の端。上り口の天井はここで終わり、奥は2階の天井まで吹き抜ける。
 quad([S.x0,high,.06],[22.44,high,.06],[22.44,high,S.hole],[S.x0,high,S.hole],ceiling);quad([S.x0,high,S.hole],[S.x1,high,S.hole],[S.x1,upper,S.hole],[S.x0,upper,S.hole],shade)
 plate(k,[[S.x0,S.hole],[S.x1,S.hole],[S.x1,S.back],[S.left,S.back],[S.left,S.top],[S.inner,S.top],[S.inner,S.core],[S.x0,S.core]],roof,ceiling)
 for(const [x,d] of [[21.4,4.4],[21.4,6.8],[18.3,6.8],[15.4,6.7],[15.4,5]])lamp(k,x,d,roof,.075)
 // 手すりは外側の壁に沿って2段。折れる所で途切れさせずにつなぐ。
 const wood=paint(.17,.13,.115),off=.08,line=(b,s,h)=>b+rise+s*rise/run+h,x=S.x1-off,b=S.back-off,l=S.left+off
 for(const h of [.82,.6]){
  const a=[x,line(ground,-.09,h),2.32],up=landing[0]+h,up2=landing[1]+h
  rail(k,[a,[x,line(ground,10*run,h),S.turn],[x,up,S.turn+.2],[x,up,b],[S.second+.2,up,b],[S.second,line(landing[0],0,h),b],[S.end,line(landing[0],10*run,h),b],[S.end-.2,up2,b],[l,up2,b],[l,up2,S.third+.2],[l,line(landing[1],0,h),S.third],[l,line(landing[1],3*run,h),S.top],[l,upper+h,S.top-.2]],wood)
  tube(a,[x,a[1]-.1,2.24],.02,wood,8,mobile?5:7)
  const post=(p,q)=>tube([p[0],p[1]-.02,p[2]],[q[0],p[1]-.06,q[2]],.008,0x55524f,1,4)
  for(let d=2.7;d<S.turn;d+=1.1)post([x,line(ground,d-S.first,h),d],[S.x1,0,d])
  for(let u=S.second-.3;u>S.end;u-=1.2)post([u,line(landing[0],S.second-u,h),b],[u,0,S.back])
 }
 // 2階の広間の右壁（x22.44）と階段室の右壁（x22.25）の間の小さな返し。上の階だけに作る。
 quad([S.x1,upper,S.hole+.1],[22.44,upper,S.hole+.1],[22.44,roof,S.hole+.1],[S.x1,roof,S.hole+.1],face);quad([22.44,upper,S.hole],[22.44,upper,S.hole+.1],[22.44,roof,S.hole+.1],[22.44,roof,S.hole],face)
 // 2階の床の端の腰壁
 box(S.x0,22.44,upper,upper+1.15,S.hole,S.hole+.1,face,0,'b');box(S.x0,22.44,upper+1.15,upper+1.18,S.hole-.015,S.hole+.115,paint(.3,.29,.28),1,'b')
}

// 2階の広間。床・天井・両店の戸口。エレベーターの壁と扉、左の白い柱は upstairs がこれまでどおり作る。
export function hall(k,{tint,cells}){
 const {quad,box,card,film,within,mobile}=k,floor=upper,pale=tint([.44,.44,.455],1),light=tint([.47,.47,.48],1)
 const carpet=tint([.34,.33,.32],1.5,1),top=tint([.4,.405,.43],1.5,-1)
 plate(k,[[13.86,.06],[22.5,.06],[22.5,S.hole],[S.x0,S.hole],[S.x0,2],[S.inner,2],[S.inner,S.top],[S.left,S.top],[S.left,2.2],[13.86,2.2]],floor,carpet,15)
 quad([13.86,roof,.06],[22.5,roof,.06],[22.5,roof,S.hole],[13.86,roof,S.hole],top,15);quad([13.86,roof,S.hole],[S.inner,roof,S.hole],[S.inner,roof,S.top],[13.86,roof,S.top],top,15)
 quad([13.86,roof,.06],[22.5,roof,.06],[22.5,7.18,.06],[13.86,7.18,.06],tint([.4,.405,.43]))
 quad([S.inner,floor,2],[16.53,floor,2],[16.53,roof,2],[S.inner,roof,2],tint([.48,.465,.46],2))
 // 左: 水空への開口。図面の扉の位置で、現物の建具は写っていないため枠だけにする。
 const [a,b]=suikuu.door,head=6.4
 quad([S.left,floor,b],[S.left,floor,S.top],[S.left,roof,S.top],[S.left,roof,b],pale);quad([S.left,head,.6],[S.left,head,b],[S.left,roof,b],[S.left,roof,.6],pale)
 for(const d of [a,b])quad([13.86,floor,d],[S.left,floor,d],[S.left,head,d],[13.86,head,d],pale)
 quad([13.86,head,a],[S.left,head,a],[S.left,head,b],[13.86,head,b],pale)
 // 右: 近大の入口。白い波を重ねた看板、左の開いた扉、右の板（所在地図）、いちばん右は木目の壁。
 const [e,f]=K.door,x=22.44,door=6.2
 quad([x,floor,e],[x,floor,.62],[x,roof,.62],[x,roof,e],light);quad([x,floor,.62],[x,floor,.06],[x,roof,.06],[x,roof,.62],tint([.4,.375,.33],1),22);quad([x,floor,S.hole],[x,floor,f],[x,roof,f],[x,roof,S.hole],light);quad([x,door,f],[x,door,e],[x,roof,e],[x,roof,f],light)
 for(const d of [e,f])quad([x,floor,d],[K.wall,floor,d],[K.wall,door,d],[x,door,d],paint(.05,.1,.36));quad([x,door,e],[K.wall,door,e],[K.wall,door,f],[x,door,f],paint(.05,.1,.36))
 const jamb=tint([.5,.5,.49],1);for(const d of [e,f-.04])box(x-.012,x+.1,floor,door+.04,d,d+.04,jamb,1);quad([x,floor+.002,e],[K.wall+.02,floor+.002,e],[K.wall+.02,floor+.002,f],[x,floor+.002,f],paint(.3,.31,.33,1),8);box(x-.03,x+.12,floor,floor+.012,e,f,tint([.42,.42,.42],1,1),1,'b')
 quad([20.7,floor+.006,e-.05],[22.4,floor+.006,e-.05],[22.4,floor+.006,f+.05],[20.7,floor+.006,f+.05],tint([.15,.145,.155],2,1),15)
 within(x,2.5,-Math.PI/2,()=>{
  // a は図の右（d の小さい側）へ正。波の板は手前の段ほど低く、上端は弧を連ねる。
  const n=mobile?14:26,l=-1.1,r=2.4,edge=(j,u)=>6.93-.05*j-.1*Math.abs(Math.sin((u*1.15+j*.62)*1.55))
  for(let j=0;j<4;j++){
   const z=-.03-.05*j,tone=tint([.6-.03*j,.6-.03*j,.6-.03*j],1),low=6.28+.13*(3-j)+.02
   for(let i=0;i<n;i++){const p=l+(r-l)*i/n,q=l+(r-l)*(i+1)/n,m=u=>low-.05*Math.abs(Math.sin((u+j*.47)*1.9));quad([p,j===3?m(p)-.06:m(p),z],[q,j===3?m(q)-.06:m(q),z],[q,edge(j,q)-.06*j,z],[p,edge(j,p)-.06*j,z],tone,j===3?0:22)}
  }
  if(cells)film(-.95,1.55,6.27,6.79,-.2,cells.kindai)
  // 地図の板
  box(.93,1.86,floor+.05,6.27,-.075,-.02,tint([.53,.515,.49],1),0,'k')
  if(cells){film(1.0,1.79,5.83,5.97,-.08,cells.title);quad([.97,4.62,-.085],[1.82,4.62,-.085],[1.82,5.75,-.085],[.97,5.75,-.085],0xffffff,2,cells.board)}
 })
 // 手前へ90度開いた左の扉
 box(21.54,22.42,floor+.01,door,f+.01,f+.05,tint([.56,.56,.565],1),0,'b');box(22,22.3,door-.13,door-.06,f-.03,f+.01,0x8f9092,1)
 // 天井に見えた灯は upstairs が作る。奥の1か所だけ足す。
 lamp(k,15.4,3.2,roof,.075)
}
