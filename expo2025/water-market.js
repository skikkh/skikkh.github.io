// ウォータープラザマーケットプレイス西・L棟。公募図19頁。
// 前室の幅と引込みを会期中の点群・現行の外壁に合わせる。
import {roomTool} from './bathhouse-kit.js'
import {plan} from './gate-room-kit.js'
import {marketEntry} from './ext-w-market-entry.js'
const area=plan(-282.94,93.19,-22)
const border=x=>2.593-.1173*(x-12.129)
const k=.02222
function replaces(x,y,z){
  const [u,v]=area.uv(x,z)
  return u>12.06&&u<16.14&&Math.abs(v-border(u))<.047&&y<2.64
}
function vertical(p,i,j,l){
  const ys=[p.getY(i),p.getY(j),p.getY(l)]
  return Math.max(...ys)-Math.min(...ys)>1.5
}
function build(scene,light,ground){
  const [x,z]=area.pos(-.05,-.42),[u,v]=area.pos(k-.05,-.42)
  const kit=roomTool(scene,light,ground,'ウォータープラザ西 S74',[380,472],16,[x,z,u-x,v-z])
  const {wall,strip,doors,deck,basins}=kit
  const col=0xe2ded7,metal=0xb6b4ac
  const edge=(...a)=>wall(a,col,2.582,.105)
  const side=(a,b,low=null,high=2.586)=>strip(area.pos(a,border(a)),area.pos(b,border(b)),low,high,.095,0xbbb8ad,'普通',low===null)
  side(12.126,14.665)
  side(15.729,16.071)
  side(14.665,15.729,2.27)
  for(const a of [14.665,15.729])side(a-.022,a+.022,0,2.272)
  const loop=[[35,133],[538,76],[540,141],[721,119],[721,706],[766,708],[766,966],[35,966]]
  deck(loop,.001,.012,0xc3bfb4)
  deck(loop,2.575,2.618,col)
  edge([35,963],[35,133],[539,77],[539,139])
  edge([720,118],[720,708],[766,708],[766,964],[35,964])
  edge([540,139],[540,247],[406,247],[406,385])
  edge([540,248],[603,248],[603,138],[540,138])
  edge([407,469],[276,469],[276,330])
  for(const [a,b]of [[385,469],[517,595]])wall([[406,a],[406,b]],col,2.578,.107,2.17,false)
  // 前室中央の2室。両方とも同じ通路に面している。
  edge([602,343],[499,343],[499,596],[602,596])
  edge([499,469],[602,469])
  doors([[602,343],[602,469],[602,596]],0xb2ada7,metal,2.58,'普通',1.028)
  edge([499,517],[407,517]);edge([407,595],[407,714],[763,714])
  edge([407,517],[276,517],[276,596])
  edge([35,672],[321,672])
  edge([35,791],[320,791],[320,740])
  edge([276,547],[35,547])
  edge([35,293],[181,293],[181,253])
  function row(left,right,n,y,back){
    const list=Array.from({length:n+1},(_,i)=>[left+(right-left)*i/n,y])
    doors(list,0xc8c3b9,metal,2.14,'普通',.731)
    for(const [a,b]of list)edge([a,b],[a,back])
    edge([left,back],[right,back])
  }
  row(36,181,2,375,293)
  row(36,276,5,468,548)
  row(406,764,7,793,714)
  row(36,764,15,887,964)
  // 洗面。男子小便器は資料で数が異なり保留。
  const sinks=(p,q,n)=>basins(Array.from({length:n+1},(_,i)=>p.map((a,j)=>a+(q[j]-a)*i/n)))
  sinks([517,101],[302,127],5)
  sinks([55,688],[55,772],2)
  sinks([107,775],[318,775],5)
  const entry=marketEntry(scene,light,kit,ground,{pos:area.pos,border})
  const result=kit.end();entry(result)
  result.passage=(x,z)=>{
    if(x< -285||x> -254||z<84||z>115)return false
    const [a,b]=area.uv(x,z)
    if(a>14.66&&a<15.73&&b>-.61&&b<3.12)return true
    if(a<.78||a>16.88||b>20.89||b<2.55-.112*a)return false
    if(a>11.93&&b<2.4||a>15.84&&b<15.42)return false
    return true
  }
  return result
}
export const waterMarket={build,groups:[84],replaces,vertical}
