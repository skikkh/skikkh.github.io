// 座標は PLATEAU frn:5020 の正面基準（3号機は両外柱の中央）。X は乗場から向かって右、Z は乗場へ。
// 高さは地表を0にした会場と屋上の仕上げ面に接続。単位 m、秒。
import {eastSites,eastHall,eastCycle,sillHeight} from './ring-east.js'
const {cos,sin,PI,abs}=Math
// id は場所の番号（床、柵、歩行）。no は札に書かれた号機、type は 1〜3号機=A、4〜6号機=B。
// 札の番号は公式360°の 575=EV1、542=EV2、659=EV3、621=EV4、601=EV5。南東は残る EV6。
export const sites=[
  {id:6,no:6,type:'B',zone:'南東',x:233.588,z:238.1491,a:.7950766,first:86,count:100,h:12.532,top:16.851,width:4.056,depth:3.46,sill:0},
  {id:4,no:2,type:'A',half:.55,travel:13.3,wait:1.7,zone:'北西',x:-248.3532,z:-222.7817,a:-2.4102228,first:420,count:86,h:12.461,top:16.95,width:4.12,depth:3.61,sill:.014},
  {id:5,no:1,type:'A',half:.55,travel:13.2,wait:1.6,zone:'西',x:-331.8857,z:34.0738,a:3.0391495,first:0,count:86,h:12.571,top:17.06,width:4.12,depth:3.61,sill:.014},
  ...eastSites
].map(b=>({...b,c:cos(b.a),s:sin(b.a)}))

export function worldPoint(b,x,y,z){
  return [b.x-b.s*x-b.c*z,y,b.z+b.c*x-b.s*z]
}
function local(b,x,z){
  const dx=x-b.x,dz=z-b.z
  return [dz*b.c-dx*b.s,-dx*b.c-dz*b.s]
}
const H=1.67
const stops=sites.flatMap(b=>[1,-1].map(dir=>{
  const up=dir>0,mode=up?'walk':'roof',h=up?0:b.h
  const p=worldPoint(b,0,h+H,up?2.92:2.13)
  const stop={p,t:worldPoint(b,0,h+1.28,-.6),mark:p,fov:66,mode,index:-1,
    code:'ev'+b.id+(up?'-up':'-down'),zone:'大屋根リング '+b.zone,
    name:b.zone+'エレベーター'+b.no+'号機 '+(up?'上り':'下り'),
    alias:'EV'+b.no+' えれべーたー エレベータ '+(up?'上る 昇る 屋上 スカイウォーク':'下りる 降りる 地上')}
  return {b,dir,mode,stop,elevator:true}
}))
export const elevatorStops=stops.map(r=>r.stop)

const sat=x=>Math.min(1,Math.max(0,x))
export function level(b,y,z){
  const r=y/b.h
  const rise=b.id<=3?sillHeight(b,z):b.sill*sat(1-z/.65)
  return y+.008*(1-r)*sat((.25-z)/.2)+r*rise
}
// 西・北西は steps 3528 / 41549 から各530面。正面を左へ折れ、横断路を内周へ。
// 柵内の中心寄りだけを通す。屋上の別段からは乗り移らない。
function west(b,u,d){
  if(d>=.24&&d<1.28&&u>-.52&&u<.85)return level(b,b.h,d)
  if(d>=1.28&&d<3.18&&u> -5.96&&u<2.61)return b.h
  const path=-5.19+.0315*(d-4.06)
  if(d>=3.18&&d<19.32&&abs(u-path)<.97)return b.h-.0805*sat((d-4.06)/14.58)
  if(u> -6.98&&u<3.46&&d> -2.6&&d<4.2)return false
  if(abs(u-path)<1.83&&d>3.1&&d<18.96)return false
}
// 未定義は既存の歩行面へ委譲。乗降動作中だけ扉を横切る。
// 屋上の高い外周通路と低い乗場を、平面位置だけで接続しない。
export function access(x,z,roof,y){
  for(const b of sites){
    const limit=roof&&b.id!==6?21:7
    if(abs(x-b.x)>limit||abs(z-b.z)>limit||roof&&abs(y-H-b.h)>.6)continue
    const [u,d]=local(b,x,z),w=abs(u)
    if(w<b.width/2+.21&&d> -b.depth-.21&&d<.24)return false
    if(roof){
      if(b.id<=3)return eastHall(b,u,d,level)
      if(b.id!==6)return west(b,u,d)
      if(d>=.24&&d<.85&&w<2.1)return w<.52?b.h:false
      if(d>=.85&&d<2.95&&w<1.2)return b.h
    }else if(w<1.2&&d>=.24&&d<3.4)return level(b,0,d)
  }
}
export function atElevator(p){
  for(const r of stops){
    const {b,dir}=r
    if(r.mode!==p.mode||abs(p.base.x-b.x)>6||abs(p.base.z-b.z)>6)continue
    if(abs(p.base.y-H-(dir>0?0:b.h))>.18)continue
    const [x,z]=local(b,p.base.x,p.base.z)
    // 6号機の地上は斜めに近づく。点状列の中央とその手前で表示を保つ。
    const onGuide=x>0&&x<=(b.id<=3?.58:.72)
    if(z<.235||z>(dir>0?3.38:2.94)||(!onGuide&&abs(x)>Math.min(.98,(b.id<=3?.34:.22)+.34*z)))continue
    if(dir<0&&access(p.base.x,p.base.z,true,p.base.y)===false)continue
    if(cos(p.yaw-b.a-PI/2)>.27)return r
  }
}
function ease(v){const t=sat(v);return t*t*(3-2*t)}
// 6号機 j2x1RSOMB80。戸の位置は中央の隙間幅を全開幅で割って補間。
function curve(t,points){
  for(let i=1;i<points.length;i++){
    const [a,x]=points[i-1],[b,y]=points[i]
    if(t<=b)return x+(y-x)*sat((t-a)/(b-a))
  }
  return points.at(-1)[1]
}
const open=t=>curve(t,[[0,0],[.3,.08],[.62,.29],[1.27,.79],[1.57,.96],[1.9,1]])
const close=t=>curve(t,[[0,1],[.32,.92],[.63,.76],[.94,.55],[1.26,.33],[1.57,.16],[1.9,.06],[2.23,0]])
// 加減速域を含む区間の長さは窓ごしの横材の変位と静止区間からの近似。
function motion(t){
  const v=sat(t),a=.14
  if(v<a)return v*v/(2*a*(1-a))
  if(v>1-a)return 1-(1-v)**2/(2*a*(1-a))
  return (v-a*.5)/(1-a)
}
const westCycle={open,close,travel:13.42,levelTime:1.25,delay:2.43,hold:8.04,openingTime:1.9,closingTime:2.23}
export function elevatorTrip(choice,eye,time,initial){
  const {b,dir,stop}=choice,up=dir>0,from=up?0:b.h,to=up?b.h:0
  const {open,close,travel,levelTime,delay,hold,openingTime,closingTime}=b.type==='A'?eastCycle(b,curve):westCycle
  const [u,d]=local(b,eye.x,eye.z)
  const call=initial.y===from?0:travel+levelTime
  const opening=time+call,ready=opening+(initial.gap===1?0:openingTime)
  const closing=ready+hold,begin=closing+closingTime+delay,finish=begin+travel
  const arrival=finish+levelTime,exit=arrival+openingTime,leaving=up?2.05:2.45
  const done=exit+(leaving+1.89)/1.27
  const origin={...stop,p:worldPoint(b,u,level(b,from,d)+H,d),t:worldPoint(b,0,from+H,-2)}
  const landing={mode:up?'roof':'walk',zone:stop.zone,index:-1,fov:63,
    name:up?'スカイウォーク':'リンググラウンドウォーク',
    p:worldPoint(b,0,to+H,leaving),t:worldPoint(b,0,to+H,leaving+5),mark:worldPoint(b,0,to,leaving)}
  function sample(t){
    if(t<opening)return {y:initial.y+(from-initial.y)*motion((t-time)/travel),gap:0}
    const y=from+(to-from)*motion((t-begin)/travel)
    const gap=t<closing?initial.gap+(1-initial.gap)*open(t-opening):
      t<begin?close(t-closing):t<arrival?0:t<exit+hold?open(t-arrival):close(t-exit-hold)
    return {y,gap}
  }
  // 戸がすでに開いた状態で操作盤側の端に立つ場合も、枠の前で横移動を済ませる。
  const alignTime=Math.min(1.45,Math.max(.3,d*.68,abs(u)*1.1))
  const enter=Math.max(ready,time+alignTime-d*.68)
  function point(t){
    const y=t<opening?from:sample(t).y
    // 乗り口に来る前に中心線へ。乗り終えた後でドアの方へ振り向く。
    const align=ease((t-time)/alignTime),x=u*(1-align)
    const k=sat((t-enter)/((d+1.89)/1.34))
    const out=sat((t-exit)/(done-exit))
    const z=d-(d+1.89)*k+(leaving+1.89)*out
    const turn=PI*ease((t-ready-3.7)/2.45)
    return {p:worldPoint(b,x,level(b,y,z)+H,z),tilt:-.11*ease(t-time)+.055*ease(t-closing+1),turn}
  }
  return {elevator:true,b,dir,yaw:b.a+PI/2,begin,finish,opening,ready,closing,arrival,exit,done,
    point,sample,origin,landing,from,to}
}
