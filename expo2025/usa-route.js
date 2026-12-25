// 展示順は Trahan Architects の順路図、扉は竣工写真、上下は断面図からの近似。
// x は正面から見て右、d は奥。壁の両端と開口を描画・歩行の両方で使う。
import {deck,edge,inRoom} from './usa-path.js'
export const rooms=[]
function cell(id,l,r,a,b,y,h,doors,dy=0,dx=0,cross=0,taper=0){
  const left=d=>l+dx*(d-a)/(b-a)
  // 中庭側が斜めの宇宙展示は、手前の角も既存外壁より内に置く。
  const right=d=>left(d)+r-l+taper*(d-a)/(b-a)-(id==='宇宙'?.69*(b-d)/(b-a):0)
  const floor=(x,d)=>y+dy*(d-a)/(b-a)+cross*(x-left(d))/(r-l)
  const walls=[],gaps=[]
  for(let i=0;i<4;i++){
    const along=i%2===1,near=i===0?a:b
    const point=v=>along?[i===1?right(v):left(v),v]:[v,near]
    const from=along?a:left(near),end=along?b:right(near)
    const gap=doors[i]
    const add=(u,v,list)=>{if(v-u>.00001)list.push([...point(u),...point(v),i])}
    let pos=from
    for(let j=0;j<(gap?.length||0);j+=2){
      add(pos,gap[j],walls)
      add(gap[j],gap[j+1],gaps)
      pos=gap[j+1]
    }
    add(pos,end,walls)
  }
  const obj={id,a,b,left,right,floor,h,walls,gaps}
  rooms.push(obj)
  return obj
}
const welcome=[-11.86,-9.53],elbow=[29.82,32.12],connect=[-14.14,-11.86]
const leftRamp=[-16.95,-14.67],round=[-9.84,-7.58],fork=[-6.23,-4]
const space=[-12.5,-10.75],bridge=[31.70,34.36],east=[8.5,10.7],far=[16.16,18.34]
const entry=[42.36,44.77],exit=[14.01,16.19],transfer=[63,65.4]
cell('入口',-11.86,-6,...entry,deck,2.57,{0:welcome,1:entry})
cell('導入',...welcome,29.82,42.36,deck,2.66,{2:welcome,3:elbow})
cell('折返し',...connect,...elbow,deck,2.66,{1:elbow,2:connect})
cell('交流',...connect,32.12,61.85,deck,2.74,{0:connect,2:leftRamp},2.54,-2.81)
cell('革新',-17.7,-6.23,61.85,72.44,3.7,5.86,{0:leftRamp,2:round})
cell('旅',-18.18,-3.34,72.44,84.4,3.7,5.86,{0:[...round,...fork]})
cell('旋回',...fork,61.85,72.44,4.5,2.74,{0:fork,2:fork},-.8)
cell('宇宙',-12.5,-4,56.3,61.85,5.05,4.48,{2:fork,0:space},-.55)
cell('連絡',...space,34.36,56.30,5.05,2.74,{0:space,2:space})
cell('左舷',-12.5,-6,...bridge,5.05,2.74,{2:space,1:bridge})
cell('打上げ',-6,6,23.6,35.15,5.05,10.78,{3:bridge,1:bridge})
cell('右舷',6,8.5,...bridge,5.05,2.74,{3:bridge,1:bridge})
cell('月',8.5,13.9,27.88,34.36,5.05,4.84,{3:bridge,2:east})
cell('参加',...east,34.36,56,5.05,2.82,{0:east,2:east},-.91)
cell('回廊',...east,56,63,4.14,2.82,{0:east,2:east},-.60)
cell('曲角',...east,...transfer,3.54,2.82,{0:east,1:transfer})
cell('横断',10.7,16.16,...transfer,3.54,2.82,{3:transfer,1:transfer},0,0,-.84)
cell('帰路',...far,...transfer,2.7,2.82,{3:transfer,0:far})
// 1階右棟。来場記の触知案内（平面の縮尺が先端・飲食店・仕切りの3点で一致）と設計者の順路図では、
// 外壁沿いの下りは先端 d=19 付近で折り返し、中庭側の通路を戻って案内壁の前に出る。左が出口、右が売店。
// 協会360度242秒では先端が月の石の室。既存の展示は上階に置いたままなので、ここは無地の折り返しにする。
// 売店は二つの通路に挟まれたくさび形。床は協会360度245・249秒の写真の列の傾き(約1/21)から求めた。
export const gate=42.36,rear=45.1
const nose=24.9,level=33.1,tip=19.2,apex=28.6
const inner=d=>edge(d)+.8,partition=d=>edge(d)+3.13
const outer=d=>11.985+.10191*(d-nose),backing=d=>outer(d)-.2
const aisle=2.13,slope=.385,head=deck+slope,mid=head+(2.7-head)*(44.77-nose)/(63-nose)
const turnL=[inner(nose),inner(nose)+aisle],turnR=[outer(nose),outer(nose)+2.18],flat=[inner(level),inner(level)+aisle]
const mouth=[7.3,9.25]
cell('下り奥',...exit,44.77,63,mid,2.82,{0:exit,2:far},2.7-mid,2.15)
cell('下り',...turnR,nose,44.77,head,2.82,{0:turnR,2:exit},mid-head,exit[0]-turnR[0])
cell('先端',inner(tip),outer(tip)+2.18,tip,nose,head,2.82,{2:[...turnL,...turnR]},0,inner(nose)-inner(tip),0,outer(nose)-outer(tip)-inner(nose)+inner(tip))
cell('写真',...turnL,nose,level,head,2.82,{0:turnL,2:flat},-slope,flat[0]-turnL[0])
cell('別れ',...flat,level,gate,deck,2.82,{0:flat,2:mouth},0,inner(gate)-flat[0])
cell('出口',6,7.23,...entry,deck,2.57,{1:entry,3:entry})
cell('広間',7.23,partition(gate)+.002,gate,rear,deck,2.82,{0:mouth,1:[gate,rear],3:entry},0,0,0,partition(rear)-partition(gate))
cell('売店',partition(apex),backing(apex),apex,rear,deck,2.82,{3:[gate,rear]},0,partition(rear)-partition(apex),0,backing(rear)-backing(apex)-partition(rear)+partition(apex))

// 売場の棚は壁に沿って傾く。u は棚に向かって左から右、v は壁から室内へ。描画と歩行で共用する。
function shelf(line,d,count,dir,side){
  const c=1/Math.hypot(1,line(1)-line(0)),t=[dir*c*(line(1)-line(0)),dir*c]
  const n=[side*c,-side*c*(line(1)-line(0))]
  return {count,size:.61,at:(u,v)=>[line(d)+u*t[0]+v*n[0],d+u*t[1]+v*n[1]],
    from:(x,e)=>[(x-line(d))*t[0]+(e-d)*t[1],(x-line(d))*n[0]+(e-d)*n[1]]}
}
export const shelves=[shelf(backing,rear-.13,5,-1,-1),shelf(partition,gate-2.33,3,1,1)]
// 傘掛けと帯仕切り。外側の下りに背を向けた棚の手前。[u左,u右,v手前,v奥] と柱の [u,v]。
export const rack=[.84,2.08,1.24,1.58],posts=[[2.46,1.79],[4.16,1.72]]
export const table=[7.3,8.03,44.68,rear]
function shopBlocked(x,d){
  for(const s of shelves){
    const [u,v]=s.from(x,d)
    if(u>-.24&&u<s.count*s.size+.24&&v<.4+.24)return true
  }
  const [u,v]=shelves[0].from(x,d)
  if(u>rack[0]-.22&&u<rack[1]+.22&&v>rack[2]-.2&&v<rack[3]+.2)return true
  const [[a,b],[c,e]]=posts,w=c-a,h=e-b
  const t=Math.min(1,Math.max(0,((u-a)*w+(v-b)*h)/(w*w+h*h)))
  return Math.hypot(u-a-t*w,v-b-t*h)<.27||posts.some(q=>Math.hypot(u-q[0],v-q[1])<.36)
}

// 各室の機器、低い舞台、手すり。円形展示窓の張出しを含む。
export const screens=[[-16.88,74.88],[-16.88,79.35],[-13.39,82.6],[-8.2,82.6],[-4.67,79.35],[-4.67,74.88]]
export const rail=(x,d)=>[-10.79+(x+10.79)*.844,75+(d-75)*.844]
const fence=screens.map(v=>rail(...v))
const obstructions=[
 ['革新',-17.7,-16.43,64,72.44],['革新',-7.42,-6.23,63,70],
 ['革新',-13.83,-10.12,69.33,72.44],
 ['宇宙',-12.50,-10.78,59.87,61.85],['宇宙',-9.1,-7.08,58.08,59.99],['宇宙',-6.52,-5.1,56.3,57.83],
 ['月',11.91,13.9,27.88,34.36],['広間',...table]
]
export function galleryAt(x,d,eye){
  if(d<tip||d>84.4||Math.abs(x)>18.36)return
  const below=Math.abs(x)<=edge(d)||inRoom(x,d)
  const low=!(eye>4.45)
  if(low&&below&&!(d>=42.36&&d<=44.77&&Math.abs(x)>=6))return
  let best,miss=Infinity
  for(const r of rooms){
    if(d<r.a||d>r.b||x<r.left(d)||x>r.right(d))continue
    const y=r.floor(x,d)
    if(below&&low&&y>3.6)continue
    const delta=Math.abs(y-(eye||2.83)+1.67)
    if(delta<miss){best=r;miss=delta}
  }
  return best
}
export function galleryBlocked(x,d,r){
  const y=r.floor(x,d)
  if(d>42.36&&d<44.77&&x> -7.65&&x<7.47&&y<2)
    return Math.abs(d-43.56-.13824*(Math.abs(x)-6.25))>.77
  for(const q of rooms){
    if(d<q.a-.34||d>q.b+.34||x<q.left(d)-.34||x>q.right(d)+.34||Math.abs(q.floor(x,d)-y)>.5)continue
    for(const [a,b,c,e] of q.walls){
      const u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(d-b)*v)/(u*u+v*v)))
      if((x-a-t*u)**2+(d-b-t*v)**2<.093)return true
    }
  }
  // 大窓は斜め。扉側のすき間も窓面の法線から距離を取る。
  if(r.id==='革新'&&d>65.54&&d<71.52&&Math.abs(x+12)>.01+3.98-.259*(d-68.48))return true
  if(r.id==='旅'&&d>fence[0][1]-.24){
    for(let i=1;i<fence.length;i++){
      const [a,b]=fence[i-1],[u,v]=fence[i]
      if((x-a)*(v-b)-(d-b)*(u-a)<.25*Math.hypot(u-a,v-b))return true
    }
  }
  if(r.id==='売店'&&shopBlocked(x,d))return true
  return obstructions.some(([id,a,b,c,e])=>r.id===id&&x>a-.24&&x<b+.24&&d>c-.24&&d<e+.24)
}
