// 風の広場の店舗棟3棟を離れて見るときの店先。暗い硝子、銀色の方立と横桟、戸、庇を吊る棒、黒い竪樋。
// H棟とG棟の割りは近景と同じ表から取る。物販棟（26-3）は近景の割りの表がないため、約1.02mの等間隔で近似した。貼り紙は遠景に入れない。
import {MULLIONS,PIPES,DOORS,LEFT,RIGHT,toWorld as gAt} from './b26-wind-g-plan.js'
import {panes,doors,toWorld as hAt} from './b26-wind-h-plan.js'
const S={x:-617.211531,z:-450.541747,a:-.3519297,b:.93602644}
const sAt=(u,q)=>{const v=11.03+.14*(u-.5)/50.6-q;return [S.x+u*S.a-v*S.b,S.z+u*S.b+v*S.a]}
const rows=[
 {at:gAt,list:[LEFT,...MULLIONS,RIGHT],doors:DOORS.map(d=>[d.a0,d.a1]),pipes:PIPES},
 {at:hAt,list:panes,doors:doors.map(d=>[d.l,d.r]),pipes:panes.filter((_,i)=>i%2===1)},
 {at:sAt,list:Array.from({length:50},(_,i)=>.6+i*1.03),doors:[],pipes:Array.from({length:25},(_,i)=>1.63+i*2.06)}
]
export function windFronts(put){
 const glass=[.085,.095,.11],high=[.12,.135,.155],silver=[.60,.595,.585],black=[.10,.10,.105]
 for(const {at,list,doors:open,pipes}of rows){
  // 面の向きは店の外。q は正面から外への出。
  const probe=at(0,0),X=at(1,0),Z=at(0,-1),flip=(X[0]-probe[0])*(Z[1]-probe[1])-(X[1]-probe[1])*(Z[0]-probe[0])>0
  const face=(l,r,b,t,q,c)=>{const p=(u,y)=>{const [x,z]=at(u,-q);return [x,y,z]},Q=[p(l,b),p(r,b),p(r,t),p(l,t)];put(flip?Q:Q.reverse(),c)}
  const l=list[0],r=list.at(-1),shut=u=>open.some(([a,b])=>u>a+.1&&u<b-.1)
  face(l,r,.02,2.3,.05,glass);face(l,r,2.3,2.99,.05,high)
  for(const y of [.02,2.27,2.93])face(l,r,y,y+.075,.075,silver)
  for(const u of list)face(u-.035,u+.035,shut(u)?2.3:.02,2.99,.08,silver)
  for(const [a,b]of open){const m=(a+b)/2;face(a,b,.02,.24,.085,silver);for(const u of [a,m-.045,m+.045,b])face(u-.045,u+.045,.02,2.3,.09,silver)}
  for(const u of pipes)face(u-.045,u+.045,.06,2.99,.12,black)
  // 吊り棒は2.05mごと。上は壁、下は庇の先。
  for(let u=l+.6;u<r;u+=2.05){
   const p=(d,y,q)=>{const [x,z]=at(u+d,-q);return [x,y,z]},Q=[p(-.03,3.17,2.85),p(.03,3.17,2.85),p(.03,4.33,.04),p(-.03,4.33,.04)]
   put(flip?Q:[...Q].reverse(),black);put(flip?[...Q].reverse():Q,black)
  }
 }
}
