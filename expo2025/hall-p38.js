// P38 チェコ館の館内。前庭の登り口から時計回りのらせん回廊、案内、吹き抜けの展示、屋上とCTPラウンジ、出口階段、1階の食堂、大末ホールまで。
// 平面・床高は hall-p38-plan.js、壁画は hall-p38-art.js。建物データ60の 3-60-1 と正面ガラスだけを扱う。
import * as T from './lib/three.module.min.js'
import {CX,CZ,TURN,BASE,RAD,CORE,DISC,RING,level,outer,inner,bay,bays,voids,voidIn,voidOut,stairs,landings,stairLevel,terraceEdge,point,fromPlan,cafe,cafeDoors,stops,roofItems,floorAt,facet,loungeIn,loungeOut,parapet,loungeLevel,HEAD,endWall,loungeDoor,loungeSets,loungeBar,cart,boards,boardFace,BENCH,tip,deckAt,outerDeck,STAGE,HALL,aisle,tier,climb,CLIMB,climbLevel,piano} from './hall-p38-plan.js'
import {KIND as K,batch,solidMaterial,clearMaterial,printMaterial,carve} from './hall-p38-kit.js'
import {paintWalls,printSheet} from './hall-p38-art.js'

const white=[.925,.93,.925],pale=[.86,.875,.875],steel=[.70,.725,.73],zinc=[.60,.625,.64],black=[.055,.058,.063]
const floorTone=[.80,.815,.82],timber=[.83,.715,.585],rib=[.80,.69,.55],trunk=[.80,.645,.45],deckTone=[.74,.62,.48],lamp=[1,.86,.62]
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
// 建物は36角形。10°ごとの頂点を直線で結ぶ。
export function ring(f,radius,y){
 const a=Math.floor((f+1e-6)/10)*10,t=(f-a)/10,rf=typeof radius==='function'?radius:()=>radius
 const p=point(a,rf(a),y)
 return t<1e-5?p:lerp(p,point(a+10,rf(a+10),y),t)
}
// 上階は既設の屋根面が断面図より低い。面が突き抜けない高さまで天井を下げる。
const drop=[[715,0],[725,.07],[790,.09],[820,.17],[840,.23],[860,.28],[900,.35],[940,.27],[980,.23],[1010,.10],[1030,.06],[1100,.06]]
export const ceiling=f=>{
 let y=level(f+360)-(f+360<1079?.42:.46)
 if(f>715){let i=1;while(i<drop.length-1&&f>drop[i][0])i++;const [a,b]=drop[i-1],[c,d]=drop[i];y-=b+(d-b)*Math.min(1,(f-a)/(c-a))}
 return y
}

export function buildHall({mobile=false}={}){
 const shell=batch(),fit=batch(),low=batch(),roof=batch(),glass=batch(),art=batch(),show=batch(),veil=batch(),bar=batch(),stage=batch()
 const seams=new Set([-121,1097])
 for(let f=-120;f<=1095;f+=5)seams.add(f)
 for(const [a,b]of bays){seams.add(a);seams.add(b)}
 const cut=[...seams].sort((a,b)=>a-b)
 const slab=(o,a,b,r0,r1,y,color,kind,aux)=>o.face([ring(a,r0,y(a)),ring(a,r1,y(a)),ring(b,r1,y(b)),ring(b,r0,y(b))],color,kind,aux)
 const wall=(o,a,b,r,lo,hi,color,kind=K.wall,aux=0)=>o.face([ring(a,r,lo(a)),ring(b,r,lo(b)),ring(b,r,hi(b)),ring(a,r,hi(a))],color,kind,aux)
 const spoke=(o,f,r0,r1,lo,hi,color,kind=K.wall,aux=0)=>o.face([point(f,r0,lo),point(f,r1,lo),point(f,r1,hi),point(f,r0,hi)],color,kind,aux)
 const along=(f,d)=>{const a=(f+TURN)*RAD;return [Math.cos(a)*d,0,Math.sin(a)*d]}
 const outward=(f,d)=>{const a=(f+TURN)*RAD;return [Math.sin(a)*d,0,-Math.cos(a)*d]}
 const shift=(p,...d)=>d.reduce((q,e)=>[q[0]+e[0],q[1]+e[1],q[2]+e[2]],p)
 const col=(o,p,y0,y1,r,color,kind,sides=12)=>{const n=[p[0],0,p[2]];o.tube([[n[0],y0+BASE,n[2]],[n[0],y1+BASE,n[2]]],r,sides,color,kind,0,false)}

 // 回廊の床、天井、中心側の壁。
 for(let i=1;i<cut.length;i++){
  const a=cut[i-1],b=cut[i],m=(a+b)/2,r0=inner(m),R=outer
  if(m<-70)continue
  const open=voids.some(([p,q])=>m>p&&m<q)
  const kind=K.floor,tone=floorTone
  if(open){slab(shell,a,b,r0,voidIn,level,tone,kind,outer(m));slab(shell,a,b,voidOut,R,level,tone,kind,outer(m))}
  else slab(shell,a,b,r0,R,level,tone,kind,outer(m))
  const over=voids.some(([p,q])=>m+360>p&&m+360<q)
  if(over){slab(shell,a,b,r0,voidIn,ceiling,timber,K.clt);slab(shell,a,b,f=>voidOut(f+360),R,ceiling,timber,K.clt)}
  else slab(shell,a,b,r0,R,ceiling,timber,K.clt)
  wall(shell,a,b,r0,f=>level(f)-.03,f=>ceiling(f)+.02,white)
  // 屋上へ出る前の廊下は外側も壁になる。
  if(m>1030)wall(shell,a,b,11.72,f=>level(f)-.03,f=>ceiling(f)+.02,white)
 }
 for(const [a,b,r]of bays)for(const f of [a,b])spoke(shell,f,r,CORE,level(f)-.02,ceiling(f)+.02,white)
 // 回廊の終わりと、廊下の屋上側の扉枠。
 {const f=1030,y=level(f),h=ceiling(f)
  spoke(shell,f,CORE,10.35,y,h,white);spoke(shell,f,11.62,outer(1029.9),y,h,white);spoke(shell,f,10.35,11.62,y+2.12,h,white)
  for(const [r,s]of [[10.35,1],[11.62,-1]])fit.beam(point(f,r,y),point(f,r,y+2.12),.06,.06,zinc,K.metal)
  for(const [r,g]of [[10.37,-3.9],[11.6,-3.6]])fit.face([point(f,r,y+.02),point(f+g,r+.03,y+.02),point(f+g,r+.03,y+2.1),point(f,r,y+2.1)],pale,K.wall)
 }

 // 外周の柱、縦枠、上枠、ガラス。
 const sides=mobile?8:12
 for(let f=-70;f<=1020;f+=10){
  const r=outer(f)-.42,y=level(f),h=ceiling(f),p=point(f,r,0)
  const over=voids.find(([a,b])=>f+360>a+1&&f+360<b-1)
  col(shell,p,y,h-.02-.24,.135,white,K.plain,sides)
  col(shell,p,h-.26,h-.02,.098,steel,K.metal,sides)
  shell.lathe(p[0],h-.05+BASE,p[2],[[.03,0],[.165,0],[.165,.02],[.03,.02]],sides,steel,K.metal)
  if(!mobile)for(let k=0;k<6;k++){const a=k*Math.PI/3+.3;fit.box([p[0]+Math.cos(a)*.105,h-.15+BASE,p[2]+Math.sin(a)*.105],[.013,0,0],[0,.013,0],[0,0,.013],black,K.metal)}
  // 梁。進む向きに鋼板・木の小梁・線灯の順。
  const spans=over?[[inner(f+.01),voidIn-.16]]:[[inner(f+.01)+.02,r-.02]]
  for(const [r0,r1]of spans){
   if(r1-r0<.5)continue
   const at=(rr,d,q)=>shift(point(f,rr,h-q),along(f,d))
   fit.beam(at(r0,-.09,.05),at(r1,-.09,.05),.012,.10,steel,K.metal)
   fit.beam(at(r0,-.05,.095),at(r1,-.05,.095),.10,.010,steel,K.metal)
   fit.beam(at(r0,.03,.045),at(r1,.03,.045),.09,.09,rib,K.clt)
   {fit.beam(at(r0+.12,.105,.03),at(r1-.25,.105,.03),.05,.05,pale,K.plain);fit.beam(at(r0+.14,.105,.066),at(r1-.27,.105,.066),.042,.022,lamp,K.lamp)}
  }
 }
 const sill=(f,d)=>ring(f,g=>outer(g)-d,0)
 for(let f=-70;f<1030;f+=5){
  const a=f,b=f+5,La=level(a),Lb=level(b),Ha=ceiling(a),Hb=ceiling(b)
  const at=(g,d,y)=>{const p=sill(g,d);p[1]=y+BASE;return p}
  // 上の鋼の横枠と下枠。
  fit.face([at(a,.24,Ha-.30),at(b,.24,Hb-.30),at(b,.24,Hb),at(a,.24,Ha)],steel,K.metal)
  fit.face([at(a,.24,Ha-.30),at(b,.24,Hb-.30),at(b,.06,Hb-.30),at(a,.06,Ha-.30)],steel,K.metal)
  fit.face([at(a,.20,La+.045),at(b,.20,Lb+.045),at(b,.05,Lb+.045),at(a,.05,La+.045)],pale,K.metal)
  fit.face([at(a,.20,La),at(b,.20,Lb),at(b,.20,Lb+.045),at(a,.20,La+.045)],[.55,.44,.32],K.plain)
  // 各ガラスの両脇にある灰白の袖板と、黒いパッキン。
  const p=at(a,.07,0),q=at(b,.07,0),w=Math.hypot(q[0]-p[0],q[2]-p[2]),t=[(q[0]-p[0])/w,(q[2]-p[2])/w],n=[t[1],-t[0]]
  const put=(s,d,y)=>[p[0]+t[0]*s+n[0]*d,y+BASE,p[2]+t[1]*s+n[1]*d]
  const lo=s=>La+(Lb-La)*s/w+.045,hi=s=>Ha+(Hb-Ha)*s/w-.30
  const pane=(o,s,e,d,color,kind,aux)=>o.face([put(s,d,lo(s)),put(e,d,lo(e)),put(e,d,hi(e)),put(s,d,hi(s))],color,kind,aux)
  const jamb=.215,sign=Math.sign(n[0]*(CX-p[0])+n[1]*(CZ-p[2]))
  pane(fit,0,jamb,sign*.10,pale,K.metal)
  fit.face([put(jamb,sign*.10,lo(jamb)),put(jamb,0,lo(jamb)),put(jamb,0,hi(jamb)),put(jamb,sign*.10,hi(jamb))],pale,K.metal)
  pane(fit,jamb,jamb+.022,sign*.012,black,K.plain)
  pane(fit,w-.022,w,sign*.012,black,K.plain)
  const x=(f*.31%90+90)%90
  glass.face([put(jamb,0,lo(jamb)),put(w,0,lo(w)),put(w,0,hi(w)),put(jamb,0,hi(jamb))],[1,1,1],0,[[x,0],[x+w-jamb,0],[x+w-jamb,2.3],[x,2.3]])
 }

 // 中心側の手すり。扉と区画で切れる。
 const doors=[80,215,395,453,703,775],lifts=[613,973]
 const railGap=f=>bay(f)||f>1027&&f<1036||doors.some(g=>Math.abs(f-g)<3.24)||lifts.some(g=>Math.abs(f-g)<5.6)
 const rail=(o,list,color=white)=>{if(list.length>1)o.tube(list,.021,8,color,K.plain)}
 {let run=[]
  const marks=doors.flatMap(g=>[g-3.25,g+3.25]);for(let f=-68;f<=1096;f+=2)marks.push(f)
  for(const f of marks.sort((a,b)=>a-b)){
   if(railGap(f)){rail(fit,run);run=[];continue}
   run.push(ring(f,CORE+.095,level(f)+.815))
   if(f%6===0){
    const p=ring(f,CORE+.045,level(f)+.735),t=along(f,.055),n=outward(f,.036)
    fit.box(p,t,[0,.045,0],n.map(v=>v*.22),zinc,K.metal)
    fit.box(shift(p,n,[0,.01,0]),t.map(v=>v*.3),[0,.036,0],n.map(v=>v*.6),zinc,K.metal)
   }
  }
  rail(fit,run)
 }
 // 上階の壁にも同じ手すりが続く。
 {const run=[];for(let f=815;f<=946;f+=3)run.push(ring(f,8.215,level(f)+.815));rail(fit,run)}
 // 自立する手すり。案内以外の区画の縁と、吹き抜け下の二つの歩廊の間。
 for(const [a,b,step]of [[281,299,3],[311,329,3],[641,659,3],[500,580,4]]){
  const run=[]
  for(let f=a;f<=b;f+=step){
   run.push(ring(f,9.93,level(f)+.88))
   col(fit,ring(f,9.93,0),level(f),level(f)+.86,.019,zinc,K.metal,8)
   const p=ring(f,9.93,level(f)+BASE)
   fit.lathe(p[0],level(f)+BASE,p[2],[[.05,.012],[.045,.02],[.019,.03]],8,zinc,K.metal)
  }
  rail(fit,run)
 }
 // 木の丸柱。下端に固定孔、割り溝を付ける。
 for(const [a,b,r,list]of bays)for(const f of list){
  const p=point(f,9.9,0),y=level(f),h=ceiling(f)
  if(a>800&&voids.some(([c,d])=>f>c+1&&f<d-1)){col(shell,p,y-.4,h,.155,trunk,K.post,sides);continue}
  col(shell,p,y,h,f===520||f===560?.135:.155,f===520||f===560?white:trunk,f===520||f===560?K.plain:K.post,sides+2)
  if(!mobile&&f!==520&&f!==560)for(let k=0;k<4;k++){
   const g=k*Math.PI/2+f,c=Math.cos(g),s=Math.sin(g)
   for(const [e,H]of [[y+.02,.62],[h-.55,.5]])fit.box([p[0]+c*.152,e+H/2+BASE,p[2]+s*.152],[c*.004,0,s*.004],[0,H/2,0],[-s*.006,0,c*.006],[.32,.24,.16],K.dark)
  }
 }
 // 空調の吹出口。
 const vents=[-24,-14,-5];for(let f=22;f<1020;f+=(f>480&&f<590||f>812&&f<948?12:24))vents.push(f)
 vents.push(373.9)
 for(const f of vents){
  if([...doors,...lifts].some(g=>Math.abs(f-g)<5)||[262,358,382,406].includes(f))continue
  const small=f===373.9,r=inner(f)+.012,y=small?level(f)+2.51:ceiling(f)-.34,w=(small?.85:2.1)*10/r
  const q=(s,h,d=0)=>ring(f+s*w,r+d,y+(small?h*.42:h))
  fit.face([q(-1,-.13),q(1,-.13),q(1,.13),q(-1,.13)],black,K.dark)
  const n=mobile?6:12
  for(let k=0;k<=n;k++){const s=-1+2*k/n;fit.face([q(s-.022,-.13,.006),q(s+.022,-.13,.006),q(s+.022,.13,.006),q(s-.022,.13,.006)],zinc,K.metal)}
  for(const h of [-.13,0,.13])fit.face([q(-1.03,h-.008,.007),q(1.03,h-.008,.007),q(1.03,h+.008,.007),q(-1.03,h+.008,.007)],zinc,K.metal)
 }
 // 30チャンネル音響の小型スピーカー。外周の柱脇。
 for(let k=0;k<30;k++){
  const f=6+k*34,p=point(f+.9,outer(f)-.52,ceiling(f)-.42)
  if(f>1015)break
  const t=along(f,.085),n=outward(f,.07);n[1]=.05
  fit.box(p,t,[0,.14,0],n,black,K.dark);fit.beam(shift(p,[0,.13,0]),shift(p,[0,.38,0]),.02,.02,black,K.dark)
 }
 // 壁画に映像を重ねる天井の投影機。
 for(const f of [252,262,455,468,672,684]){
  const p=point(f,11.1,ceiling(f)-.24),t=along(f,.24),n=outward(f,.17)
  fit.box(p,t,[0,.085,0],n,[.88,.89,.89],K.plain);fit.box(shift(p,n.map(v=>-v*1.12),t.map(v=>v*.45)),t.map(v=>v*.22),[0,.05,0],n.map(v=>v*.12),black,K.dark)
 }
 // 扉。枠の内側に白い板、上に誘導灯。
 for(const f of doors){
  const y=level(f),w=3.1,q=(s,h,d)=>ring(f+s*w,CORE+d,y+h)
  fit.face([q(-1,.005,.012),q(1,.005,.012),q(1,2.08,.012),q(-1,2.08,.012)],[.895,.905,.905],K.wall)
  for(const s of [-1,1])fit.face([q(s-.05,0,.016),q(s+.05,0,.016),q(s+.05,2.13,.016),q(s-.05,2.13,.016)],zinc,K.metal)
  fit.face([q(-1.05,2.08,.016),q(1.05,2.08,.016),q(1.05,2.13,.016),q(-1.05,2.13,.016)],zinc,K.metal)
  const g=q(.76,1.0,.05);fit.tube([g,q(.55,1.0,.05)],.011,6,zinc,K.metal)
  const c=ring(f,CORE+.09,Math.min(y+2.36,ceiling(f)-.16)),t=along(f,.17),n=outward(f,.03)
  fit.box(c,t,[0,.085,0],n,[.93,.94,.93],K.plain)
  for(const s of [1.04]){const e=n.map(v=>v*s),u=t.map(v=>v*.94);fit.face([shift(c,e,u.map(v=>-v),[0,-.075,0]),shift(c,e,u,[0,-.075,0]),shift(c,e,u,[0,.075,0]),shift(c,e,u.map(v=>-v),[0,.075,0])],[.02,.50,.30],K.lamp)}
 }
 for(const f of lifts){
  const y=level(f),q=(s,h,d)=>ring(f+s*4.1,CORE+d,y+h)
  for(const s of [-1,0])fit.face([q(s+.01,.005,.01),q(s+.99,.005,.01),q(s+.99,2.1,.01),q(s+.01,2.1,.01)],[.90,.91,.91],K.wall)
  for(const s of [-1,1])fit.face([q(s-.03,0,.016),q(s+.03,0,.016),q(s+.03,2.14,.016),q(s-.03,2.14,.016)],zinc,K.metal)
  fit.face([q(-1.03,2.1,.016),q(1.03,2.1,.016),q(1.03,2.14,.016),q(-1.03,2.14,.016)],zinc,K.metal)
 }
 // 床の金属点鋲。階段の扉がある踊り場の前後。
 for(const f of [215,395,703,775])for(const [d,n]of [[-6.5,24],[5.5,24]])for(let j=0;j<(mobile?3:5);j++)for(let k=0;k<n;k++){
  const g=f+d+j*.28,p=ring(g,10.42+k*.05,level(g)+.004),s=.011
  fit.face([[p[0]-s,p[1],p[2]-s],[p[0]+s,p[1],p[2]-s],[p[0]+s,p[1],p[2]+s],[p[0]-s,p[1],p[2]+s]],zinc,K.metal)
 }

 // 二つの吹き抜けの木の縁、ワイヤーの柵、斜材。
 for(const [a,b]of voids){
  const edge=(p,q,k)=>{
   fit.face([p,q,shift(q,[0,-.42,0]),shift(p,[0,-.42,0])],k%2?timber:rib,K.post)
   const len=Math.hypot(q[0]-p[0],q[2]-p[2])
   glass.face([shift(p,[0,.03,0]),shift(q,[0,.03,0]),shift(q,[0,1.08,0]),shift(p,[0,1.08,0])],[.42,.44,.46],2,[[200,0],[200+len,0],[200+len,1.05],[200,1.05]])
   fit.tube([shift(p,[0,1.09,0]),shift(q,[0,1.09,0])],.004,5,zinc,K.metal)
   const n=Math.max(1,Math.round(len/1.5))
   for(let i=0;i<=n;i++){const c=lerp(p,q,i/n);fit.box(shift(c,[0,.38,0]),[.024,0,0],[0,.74,0],[0,0,.024],zinc,K.metal)}
  }
  for(let f=a;f<b;f+=10){edge(ring(f,voidIn,level(f)),ring(f+10,voidIn,level(f+10)),f/10);edge(ring(f,voidOut,level(f)),ring(f+10,voidOut,level(f+10)),f/10+1)}
  for(const f of [a,b]){edge(point(f,voidIn,level(f)),point(f,voidOut(f),level(f)),f/10)
   const c=f<900?-1:1,g=f===890||f===910
   if(g)fit.tube([point(f-c*.8,10.05,ceiling(f)-.12),point(f-c*.8,13.7,level(f)+.12)],.075,10,white,K.plain)
  }
 }

 // 出口階段。黒い段、白い根太の天井、外側の壁の点模様は、会期中の来場写真による。
 const slate=[.265,.26,.255],pad=[.60,.595,.585]
 const flightWalls=(a,b,y,h)=>{
  const n=Math.max(1,Math.ceil((b-a)/5))
  for(let i=0;i<n;i++){
   const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
   for(const r of RING)low.face([point(p,r,y(p)-.2),point(q,r,y(q)-.2),point(q,r,h(q)),point(p,r,h(p))],white,r===RING[1]?K.dots:K.wall)
   low.face([point(p,RING[0],h(p)),point(p,RING[1],h(p)),point(q,RING[1],h(q)),point(q,RING[0],h(q))],white,K.wall)
  }
 }
 for(const [a,b,h0,h1]of stairs){
  const n=Math.round((h0-h1)/.166)
  for(let k=0;k<n;k++){
   const p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n,y=h0-(h0-h1)*(k+1)/n+(h0-h1)/n*.5
   low.face([point(p,RING[0],y),point(p,RING[1],y),point(q,RING[1],y),point(q,RING[0],y)],slate,K.tread)
   low.face([point(p,RING[0],y),point(p,RING[1],y),point(p,RING[1],Math.min(h0,y+(h0-h1)/n)),point(p,RING[0],Math.min(h0,y+(h0-h1)/n))],[.17,.168,.165],K.tread)
   if(k===n-1)low.face([point(q,RING[0],h1),point(q,RING[1],h1),point(q,RING[1],y),point(q,RING[0],y)],[.17,.168,.165],K.tread)
   low.beam(point(q,RING[0],y+2.49),point(q,RING[1],y+2.49),.07,.19,white,K.wall,0,mobile?'YxX':'xX')
   low.face([point(q-.35,RING[0]+.05,y+.003),point(q-.35,RING[1]-.05,y+.003),point(q-.05,RING[1]-.05,y+.003),point(q-.05,RING[0]+.05,y+.003)],[.40,.40,.39],K.metal)
  }
  flightWalls(a,b,f=>stairLevel(f),f=>stairLevel(f)+2.6)
  // 段の始まりと終わりの黄黒の帯、丸い筒形の灯具。
  for(const [g,y]of [[a-.55,h0],[b+.2,h1]])for(let k=0;k<13;k++)low.face([[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>point(g+j*.36,RING[0]+.07+(k+i)*.125,y+.006)),k%2?[.93,.66,.10]:[.12,.12,.12],K.tread)
  for(let g=a+7;g<b;g+=13){const p=point(g,8.74,stairLevel(g)+2.18);low.lathe(...p,[[.062,0],[.066,.02],[.066,.30]],mobile?8:14,white,K.plain);low.lathe(...p,[[.0,.006],[.062,.006]],mobile?8:14,lamp,K.lamp)}
  for(const r of [RING[0]+.09]){const run=[];for(let f=a;f<=b+.01;f+=(b-a)/8)run.push(point(f,r,stairLevel(Math.min(b,f))+.88));rail(low,run)}
 }
 for(const [a,b,y]of landings){
  for(let f=a;f<b;f+=5){const q=Math.min(b,f+5);low.face([point(f,RING[0],y),point(f,RING[1],y),point(q,RING[1],y),point(q,RING[0],y)],y===.02?floorTone:slate,y===.02?K.floor:K.tread,0)}
  if(a>-70)flightWalls(a,b,()=>y,()=>y+2.6)
  if(a>-70&&y>1)for(const g of [a+1.1,b-3.4])low.face([point(g,RING[0]+.4,y+.004),point(g,RING[1]-.4,y+.004),point(g+2.2,RING[1]-.4,y+.004),point(g+2.2,RING[0]+.4,y+.004)],pad,K.floor,0)
 }
 for(const [f,y]of [[-14,7.1],[35,4.6],[85,1.8]])for(const [r,s]of [[RING[1],-1]]){
  const q=(d,h,o)=>point(f+d*3,r+s*o,y+h)
  low.face([q(-1,.01,.012),q(1,.01,.012),q(1,2.05,.012),q(-1,2.05,.012)],[.89,.90,.90],K.wall)
  for(const d of [-1,1])low.face([q(d-.05,0,.016),q(d+.05,0,.016),q(d+.05,2.1,.016),q(d-.05,2.1,.016)],zinc,K.metal)
 }
 // 外側の壁に並ぶ写真の位置。写真は複製せず、縁取りのない無地の色面だけを置く。
 for(const [a,b,h,k,c,d]of [[-4.5,2.5,.55,2.0,[.20,.15,.12],[.36,.24,.17]],[5,11,.75,2.0,[.15,.13,.13],[.58,.40,.18]],[14,19,.85,2.05,[.17,.17,.15],[.33,.38,.20]],[41.2,47.5,.85,2.05,[.13,.12,.12],[.25,.20,.17]]]){
  const q=(g,t)=>point(g,RING[1]-.03,stairLevel(g)+t),m=(h+k)/2,n=Math.ceil((b-a)/3)
  for(let i=0;i<n;i++){const e=a+(b-a)*i/n,f=a+(b-a)*(i+1)/n;low.face([q(e,h),q(f,h),q(f,k),q(e,k)],[d,d,c,c],K.plain)}
 }
 // 階段の上の前室。屋上の扉、昇降機、内側の壁の開口。
 {const y=DISC,h=DISC+2.45,L=low
  for(const [f,q]of [[-79,-75],[-75,-70],[-70,-65],[-65,-60]]){
   L.face([point(f,5.8,y),point(f,RING[0],y),point(q,RING[0],y),point(q,5.8,y)],floorTone,K.floor,0)
   L.face([point(f,5.8,h),point(f,RING[1],h),point(q,RING[1],h),point(q,5.8,h)],timber,K.clt)
   L.face([ring(f,5.78,y),ring(q,5.78,y),ring(q,5.78,h),ring(f,5.78,h)],white,K.wall)
   L.face([point(f,RING[1],y),point(q,RING[1],y),point(q,RING[1],h),point(f,RING[1],h)],white,K.wall)}
  L.face([point(-70,7.62,y),point(-60,7.62,y),point(-60,7.62,h),point(-70,7.62,h)],white,K.wall)
  L.face([point(-70,RING[0]+.02,y),point(-60,RING[0]+.02,y),point(-60,RING[0]+.02,h),point(-70,RING[0]+.02,h)],white,K.wall)
  L.face([point(-70,7.62,y),point(-70,RING[0]+.02,y),point(-70,RING[0]+.02,h),point(-70,7.62,h)],white,K.wall)
  L.face([point(-79,7.62,y+2.15),point(-70,7.62,y+2.15),point(-70,7.62,h),point(-79,7.62,h)],white,K.wall)
  spoke(L,-79,5.8,RING[1],y,h,white)
  for(const s of [0,1])spoke(L,-78.9,8.2+s*.52,8.2+s*.52+.5,y+.01,y+2.1,[.66,.68,.69],K.metal)
  for(const r of [8.13,9.28])spoke(L,-78.85,r-.04,r+.04,y,y+2.16,zinc,K.metal)
  spoke(L,-60.02,5.62,5.95,y,h,white);spoke(L,-60.02,7.3,7.62,y,h,white);spoke(L,-60.02,5.95,7.3,y+2.12,h,white)
  for(const r of [5.97,7.28])L.beam(point(-60,r,y),point(-60,r,y+2.12),.07,.07,zinc,K.metal)
  L.beam(point(-60,5.95,y+2.12),point(-60,7.3,y+2.12),.07,.07,zinc,K.metal)
  // 屋上側へ開いた二枚の扉。
  for(const [r,d]of [[5.98,-.05],[7.27,.03]])L.face([point(-60,r,y+.01),point(-60+(r<6?6:4.7),r+d,y+.01),point(-60+(r<6?6:4.7),r+d,y+2.08),point(-60,r,y+2.08)],[.55,.58,.59],K.metal)
 }
 // 1階の出口。放射方向の壁に開口を取り、扉を外側へ開く。
 {const f=119.8,y=.02
  spoke(low,f,RING[0],8.3,y,2.5,white);spoke(low,f,9.4,RING[1]+.45,y,2.5,white);spoke(low,f,8.3,9.4,2.1,2.5,white)
  for(const r of [8.3,9.4])low.beam(point(120,r,y),point(120,r,y+2.1),.07,.07,zinc,K.metal)
  low.beam(point(120,8.3,y+2.1),point(120,9.4,y+2.1),.07,.07,zinc,K.metal)
  low.face([point(120,9.38,y+.01),point(126.4,9.44,y+.01),point(126.4,9.44,y+2.08),point(120,9.38,y+2.08)],pale,K.metal)
 }

 // 登り口の手すりと床の側面。
 {for(const r of [f=>outer(f)-.22,()=>CORE+.12]){
   const run=[]
   for(let f=-119;f<=-70;f+=3.5){const p=ring(f,r,level(f)+.9);run.push(p);col(fit,p,level(f),level(f)+.88,.017,zinc,K.metal,6)}
   rail(fit,run,zinc)
  }
 }

 terrace({roof,veil,mobile,shift,along,outward})
 // 北の扉。既設の壁の開口に合わせた枠と開いた扉。
 {const y=level(1100),f=20.6
  for(const r of [10.35,11.55])roof.beam(point(f,r,y),point(f,r,y+2.12),.08,.08,zinc,K.metal)
  roof.beam(point(f,10.35,y+2.12),point(f,11.55,y+2.12),.08,.08,zinc,K.metal)
  roof.face([point(f,11.53,y+.02),point(f+6,11.6,y+.02),point(f+6,11.6,y+2.08),point(f,11.53,y+2.08)],[.80,.82,.81],K.metal)
  const c=point(f+.3,10.95,y+2.32),t=outward(f,.2),n=along(f,.03)
  roof.box(c,t,[0,.1,0],n,[.03,.52,.31],K.lamp)
  spoke(shell,1097,CORE,10.37,level(1097),ceiling(1097),white);spoke(shell,1097,11.53,11.75,level(1097),ceiling(1097),white);spoke(shell,1097,10.37,11.53,level(1097)+2.12,ceiling(1097),white)
  slab(shell,1097,1101,10.2,11.75,level,floorTone,K.floor,0)
 }
 roofItems.forEach(([u,v,w],i)=>{
  const p=fromPlan(u,v,DISC)
  if(i<3){
   roof.lathe(p[0],p[1],p[2],[[.02,.715],[.40,.715],[.41,.73],[.40,.745],[.0,.745]],16,[.93,.93,.92],K.plain)
   col(roof,p,DISC,DISC+.72,.03,[.16,.16,.17],K.metal,8);roof.lathe(p[0],p[1],p[2],[[.24,.0],[.23,.03],[.03,.05]],12,[.16,.16,.17],K.metal)
   return
  }
  // 日除けの下の木の卓と長椅子。
  const a=(i*50+20)*RAD,x=[Math.cos(a),0,Math.sin(a)],z=[-Math.sin(a),0,Math.cos(a)],at=(d,e,y)=>[p[0]+x[0]*d+z[0]*e,p[1]+y,p[2]+x[2]*d+z[2]*e]
  roof.box(at(0,0,.73),x.map(k=>k*.75),[0,.022,0],z.map(k=>k*.34),[.80,.62,.40],K.tread)
  for(const e of [-.58,.58])roof.box(at(0,e,.44),x.map(k=>k*.75),[0,.02,0],z.map(k=>k*.13),[.80,.62,.40],K.tread)
  for(const d of [-.58,.58]){roof.beam(at(d,-.6,.40),at(d,.6,.40),.05,.07,[.74,.56,.36],K.tread);for(const e of [-1,1])roof.beam(at(d,e*.52,0),at(d,e*.2,.71),.05,.08,[.74,.56,.36],K.tread)}
  col(roof,p,DISC,DISC+2.5,.025,[.84,.84,.82],K.metal,8)
  roof.lathe(p[0],p[1],p[2],[[1.5,2.22],[.75,2.42],[.03,2.6]],8,[.95,.95,.93],K.plain);roof.lathe(p[0],p[1],p[2],[[1.5,2.22],[1.5,2.08]],8,[.92,.92,.90],K.plain)
 })

 exhibits({show,glass,fit,ring,point,level,ceiling,along,outward,shift,mobile})
 cafeRoom({low,glass,mobile,shift,along,outward})
 lounge({roof,veil,glass,bar,mobile,shift,along,outward})
 climbWell({low,mobile,shift,along,outward})
 daisueHall({stage,glass,roof,mobile,shift,along,outward})
 paintWalls({art,ring,level,ceiling,mobile,prints:show})
 return {shell,fit,low,roof,glass,art,show,veil,bar,stage}
}

function exhibits({show,glass,fit,ring,point,level,ceiling,along,outward,shift,mobile}){
 let seed=38
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 // 案内スペースの壁に立て掛けた、しわのある銅橙色の面。9月の写真で奥から3枚、手前へ続く。
 for(const [f,w,h]of [[-25.6,.42,2.0],[-18.8,.56,2.12],[-10.4,.66,2.16],[-2.9,.42,2.1]]){
  const y=level(f),r=8.33,t=along(f,w),n=outward(f,1),p=point(f,r+.03,y+.02)
  const at=(s,k,d)=>shift(p,t.map(v=>v*s),[0,h*k,0],n.map(v=>v*(.17*(1-k)+d)))
  const N=mobile?4:8,q=(i,j)=>{const s=i/N*2-1,k=j/N;return at(s,k,.012*Math.sin(i*2.3+j*1.7)*Math.cos(j*2.1-i))}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)show.face([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],[.80,.40,.12],K.resin)
  for(const s of [-1,1])show.face([at(s,0,0),at(s,1,0),at(s,1,-.02),at(s,0,-.15)],[.45,.22,.08],K.plain)
 }
 // 細い糸で下がる雫形のガラス。白い区画の奥行き全体に高さを変えて並ぶ。
 {const f=320,y=level(f),h=ceiling(f),count=mobile?64:128
  for(let i=0;i<count;i++){
   const a=313+rnd()*14,r=8.65+rnd()*1.05,top=h-.02,yy=y+.35+Math.pow(rnd(),.75)*(h-y-.75),p=point(a,r,yy),s=.7+rnd()*.7
   glass.lathe(p[0],p[1],p[2],[[.004,-.10*s],[.036*s,-.075*s],[.046*s,-.03*s],[.030*s,.03*s],[.010*s,.10*s],[.003,.20*s]],mobile?6:8,[1,1,1],3,300)
   fit.tube([[p[0],p[1]+.2*s,p[2]],[p[0],top+BASE,p[2]]],.0012,3,[.75,.77,.78],K.plain,0,false)
  }
 }
 // 戸口の敷居。食堂の開口、1階の出口、屋上の前室。
 for(const [g0,g1,r0,r1,y]of [[200,220,9.78,10.32,.021],[118.5,124,8.32,9.42,.021],[-79,-69,7.5,8.05,DISC+.002]])for(let g=g0;g<g1-.01;g+=(g1-g0)/4){const q=g+(g1-g0)/4;fit.face([point(g,r0,y),point(q,r0,y),point(q,r1,y),point(g,r1,y)],[.52,.54,.55],K.metal)}
 // 回廊の入口の両開きガラス扉。1階平面の -40° の線、来場者を通す開いた位置。
 {const f=-39.8,y=level(f),h=2.18
  for(const [r,s]of [[10.13,1],[11.56,-1]]){
   fit.box(point(f,r-s*.05,y+h/2),along(f,.03),[0,h/2,0],outward(f,.028),zinc,K.metal)
   const a=f-1.0,b=f-4.7,R=r-s*.02,q=[point(a,R,y+.03),point(b,R,y+.03),point(b,R,y+h-.06),point(a,R,y+h-.06)]
   glass.face(q,[1,1,1],0,[[100,0],[100,0],[100,0],[100,0]])
   for(let i=0;i<4;i++)fit.beam(q[i],q[(i+1)%4],.045,.04,zinc,K.metal)
  }
  fit.beam(point(f,10.1,y+h),point(f,11.6,y+h),.06,.06,zinc,K.metal)
 }
 // ウランガラスの薔薇。逆さの茎と棘、開いた花弁。南西の吹き抜けに高さを変えて吊る。
 const leaf=[.93,1,.55]
 const rose=(f,r,yy,s)=>{
  const [x,y,z]=point(f,r,yy),top=ceiling(f)+BASE-.05
  const n=mobile?10:16
  // 萼から花の膨らみ。y は花先を0とする。
  show.lathe(x,y,z,[[.085*s,.10*s],[.135*s,.18*s],[.168*s,.31*s],[.160*s,.42*s],[.105*s,.52*s],[.058*s,.60*s],[.047*s,.70*s],[.044*s,1.15*s],[.038*s,1.62*s],[.034*s,1.68*s]],n,[leaf,leaf,leaf,leaf,leaf,leaf,leaf,leaf,leaf,leaf],K.uranium,.25)
  // 重なる花弁。外側ほど反り、縁が波打つ。
  for(let layer=0;layer<3;layer++)for(let k=0;k<(layer?5:4);k++){
   const a0=k*2*Math.PI/(layer?5:4)+layer*.63+f,wide=layer?.92:1.05,R=[.166,.132,.092][layer]*s,hi=[.40,.33,.27][layer]*s,lo=[.02,-.035,-.02][layer]*s
   const grid=(i,j)=>{const u=i/6*2-1,v=j/5,a=a0+u*wide,flare=Math.pow(1-v,4)*(.034-.010*layer)*s*(1+.5*Math.sin(u*7+k)),rr=(R*(.70+.36*Math.sin(Math.min(1,v*1.15)*Math.PI*.62))+flare)*(1-.05*u*u)
    const yy=lo+(hi-lo)*v+Math.pow(Math.abs(u),2.2)*(1-v)*.085*s+.010*s*Math.sin(u*11+k*2)*(1-v)
    return [x+rr*Math.cos(a),y+yy,z+rr*Math.sin(a)]}
   for(let i=0;i<6;i++)for(let j=0;j<5;j++)show.face([grid(i,j),grid(i+1,j),grid(i+1,j+1),grid(i,j+1)],leaf,K.uranium,.75-.13*j)
  }
  for(let k=0;k<9;k++){
   const h=(.72+k*.098)*s,a=k*2.4+f,c=Math.cos(a),e=Math.sin(a),b=.04*s,len=(.075+.025*(k%3))*s
   const tip=[x+c*(b+len),y+h+len*.55,z+e*(b+len)],w=.045*s
   const base=[[x+c*b,y+h+w,z+e*b],[x+c*b-e*.018*s,y+h,z+e*b+c*.018*s],[x+c*b,y+h-w,z+e*b],[x+c*b+e*.018*s,y+h,z+e*b-c*.018*s]]
   for(let i=0;i<4;i++)show.face([base[i],base[(i+1)%4],tip],leaf,K.uranium,.5)
  }
  // 黄緑の吊り帯と天井の金具。
  for(const d of [-.012,.012])show.beam([x+d,y+1.6*s,z],[x+d,top,z],.030,.006,[.62,.68,.16],K.plain)
  fit.box([x,top+.02,z],[.06,0,0],[0,.012,0],[0,0,.03],zinc,K.metal);fit.box([x,top-.10,z],[.012,0,0],[0,.08,0],[0,0,.012],black,K.metal)
 }
 for(const a of [[913.2,12.6,8.05,1.02],[915.8,10.95,8.40,1.18],[920.5,13.1,7.98,.92],[925.4,11.7,8.02,1.12],[929.2,12.8,8.30,.96],[934.6,11.1,8.12,1.05],[936.4,12.3,8.45,.90]])rose(...a)
 // 桜の枝。白いガラスの幹に銅の継手、五弁の花と反射鏡。設計者の竣工写真46番の輪郭から。
 {const f=875,o=point(f,11.75,level(f)+.53),t=along(f,1),n=outward(f,1),S=1/350,rope=760-(ceiling(f)-level(f)-.55)*350
  const at=([px,py,d=0])=>shift(o,n.map(v=>v*(960-px)*S),t.map(v=>v*d),[0,(760-py)*S,0])
  const bark=(list,r0,r1)=>{
   const pts=[],rr=[],N=mobile?2:4
   for(let i=1;i<list.length;i++)for(let k=0;k<N;k++){const u=k/N,w=(i-1+u)/(list.length-1);pts.push(lerp(at(list[i-1]),at(list[i]),u).map((v,j)=>v+.010*Math.sin(i*5.1+k*2.7+j*2.1)));rr.push((r0+(r1-r0)*w)*(1+.10*Math.sin(i*3.7+k*2.9)))}
   pts.push(at(list.at(-1)));rr.push(r1)
   show.tube(pts,rr,mobile?7:10,[1,1,1],K.ice,.5)
  }
  bark([[960,225],[945,300],[938,380],[940,450],[915,530],[885,612]],.082,.066)
  bark([[930,560],[965,720,.03],[1010,830,.05],[1050,930,.08],[1130,985,.06],[1150,1040,.05]],.055,.045)
  bark([[1150,1040,.05],[1158,1090,.08],[1168,1135,.1]],.034,.030);bark([[1150,1040,.05],[1200,1075,.02],[1240,1106,0]],.034,.028)
  bark([[885,612],[850,690,-.05],[800,745,-.1],[740,815,-.14],[702,785,-.16]],.060,.036)
  bark([[850,690,-.05],[900,790,.02],[938,852,.05]],.045,.030)
  bark([[930,455],[870,470,-.1],[830,545,-.16],[770,555,-.2],[715,590,-.22]],.046,.030)
  bark([[948,425],[1000,430,.12],[1078,437,.2]],.038,.026);bark([[965,430],[1040,530,.16],[1110,580,.22],[1182,626,.26]],.044,.028)
  bark([[945,250],[925,246,-.03]],.030,.028);bark([[975,255],[992,266,.03]],.030,.028)
  const copper=[.72,.40,.24]
  const joint=(a,b)=>show.tube([at(a),at(b)],.027,10,copper,K.metal)
  joint([925,246,-.03],[868,254,-.06]);joint([992,266,.03],[1040,312,.06]);joint([715,590,-.22],[660,668,-.25]);joint([1168,1135,.1],[1190,1188,.12]);joint([1240,1106,0],[1298,1144,-.02])
  const horn=(a,b)=>{const p=at(a),q=at(b);show.tube([p,lerp(p,q,.5),q],[.020,.032,.072],12,copper,K.metal);const m=lerp(p,q,1.02);show.box(m,[.010,0,0],[0,.078,0],[0,0,.078],copper,K.metal)}
  horn([702,785,-.16],[655,768,-.2]);horn([938,852,.05],[962,884,.09]);horn([1078,437,.2],[1112,440,.24]);horn([1182,626,.26],[1210,652,.3])
  const blossom=(p,s,k)=>{
   const a=k*1.7,e=new T.Vector3(Math.sin(a*2.1),.5*Math.cos(a),Math.cos(a*1.3)).normalize(),u=new T.Vector3().crossVectors(e,new T.Vector3(.2,1,.1)).normalize(),w=new T.Vector3().crossVectors(e,u)
   for(let i=0;i<5;i++){
    const q=(b,r,h)=>p.map((v,j)=>v+s*(r*(Math.cos(b)*u.getComponent(j)+Math.sin(b)*w.getComponent(j))+h*e.getComponent(j))),b=i*1.2566+a
    show.face([q(b,.10,0),q(b-.46,.66,.20),q(b-.18,1.0,.30),q(b,.90,.24),q(b+.18,1.0,.30),q(b+.46,.66,.20)],[[.92,.42,.50],[1,.93,.94],[1,.96,.96],[1,.95,.95],[1,.96,.96],[1,.93,.94]],K.ice,.8)
   }
  }
  const cluster=(c,count,spread,k0)=>{for(let i=0;i<count;i++){const p=at([c[0]+(rnd()-.5)*spread,c[1]+(rnd()-.35)*spread*1.35,(c[2]||0)+(rnd()-.5)*spread*S]);blossom(p,.058+.018*rnd(),k0+i)}}
  const many=mobile?.5:1
  cluster([832,268,-.08],Math.round(11*many),52,1);cluster([1078,338,.08],Math.round(9*many),46,20);cluster([626,720,-.27],Math.round(17*many),74,40);cluster([1222,1224,.14],Math.round(18*many),76,70);cluster([1335,1170,-.03],Math.round(9*many),54,100)
  for(const [px,d,qx,qy,e]of [[935,-.04,900,330,-.05],[950,.02,960,250,0],[968,.03,1002,300,.06],[985,.05,1130,560,.22],[925,-.06,742,800,-.14]]){
   const a=at([px,rope,d]),b=at([qx,qy,e]);fit.tube([a,lerp(a,b,.55).map((v,j)=>v+(j===1?-.03:0)),b],.006,5,black,K.plain,0,false)
  }
 }
 // 《岩に座る裸婦》とルビーチェクのガラス、9月に加わった展示。白い台と透明箱。
 const stand=(f,r,w,h,H)=>{
  const y=level(f),p=point(f,r,y),t=along(f,w),n=outward(f,w)
  fit.box(shift(p,[0,h/2,0]),t,[0,h/2,0],n,[.90,.905,.90],K.wall);fit.box(shift(p,[0,h+.006,0]),t.map(v=>v*.99),[0,.006,0],n.map(v=>v*.99),[.86,.72,.55],K.plain)
  const q=(a,b,c)=>shift(p,t.map(v=>v*a*.98),n.map(v=>v*b*.98),[0,h+c,0])
  for(const [a,b,c,d]of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])glass.face([q(a,b,.01),q(c,d,.01),q(c,d,H),q(a,b,H)],[1,1,1],0,[[100,0],[100,0],[100,0],[100,0]])
  glass.face([q(-1,-1,H),q(1,-1,H),q(1,1,H),q(-1,1,H)],[1,1,1],0,[[100,0],[100,0],[100,0],[100,0]])
  return shift(p,[0,h+.012,0])
 }
 {const [x,y,z]=stand(962,10.62,.27,1.02,.62),bronze=[.215,.175,.14]
  // 岩は面ごとに角度を変え、上に背を丸めて腰掛ける人物。
  let prev=null
  const rock=[[.125,0],[.135,.06],[.115,.12],[.120,.17],[.085,.225],[.07,.25]]
  for(let j=0;j<rock.length;j++){
   const n=9,row=[];for(let k=0;k<n;k++){const a=k*2*Math.PI/n,r=rock[j][0]*(1+.16*Math.sin(k*2.7+j*4.1));row.push([x+r*Math.cos(a),y+rock[j][1]+.012*Math.sin(k*3.1+j),z+r*Math.sin(a)*.85])}
   if(prev)for(let k=0;k<n;k++)show.face([prev[k],prev[(k+1)%n],row[(k+1)%n],row[k]],bronze,K.metal)
   prev=row
  }
  show.face(prev,bronze,K.metal)
  const g=(...p)=>p.map(([a,b,c])=>[x+a,y+b,z+c])
  show.tube(g([-.035,.262,0],[-.05,.31,.005],[-.035,.365,.008],[0,.40,.01]),[.048,.040,.044,.026],9,bronze,K.metal)
  show.lathe(x+.032,y+.408,z+.012,[[.002,-.034],[.026,-.018],[.031,.004],[.022,.028],[.002,.036]],9,bronze,K.metal)
  for(const s of [-1,1]){show.tube(g([-.03,.268,s*.022],[.055,.30,s*.03],[.078,.20,s*.026],[.07,.135,s*.03]),[.030,.026,.018,.012],8,bronze,K.metal);show.tube(g([-.02,.372,s*.045],[.03,.318,s*.052],[.06,.33,s*.012]),[.016,.013,.010],7,bronze,K.metal)}
 }
 {const [x,y,z]=stand(976,10.62,.27,1.12,.62)
  // 透明ガラスの生き物。四本の脚、膨らんだ胴と細い突起。
  const G=(pts,r)=>glass.tube(pts.map(([a,b,c])=>[x+a,y+b,z+c]),r,mobile?7:10,[1,1,1],3,300)
  for(const [a,c]of [[-.13,-.05],[-.05,.09],[.07,-.08],[.13,.05]])G([[a*.35,.24,c*.5],[a*.7,.15,c*.8],[a,.002,c]],[.036,.021,.008])
  for(const [a,b,c,s]of [[-.075,.29,0,.085],[.045,.28,.02,.070],[.13,.285,-.02,.058],[-.01,.36,.03,.045]])glass.lathe(x+a,y+b,z+c,[[.004,-s],[s*.72,-s*.7],[s,0],[s*.72,s*.7],[.004,s]],mobile?8:12,[1,1,1],3,300)
  for(const [a,b,c,d,e,g]of [[-.02,.36,.03,-.05,.53,.05],[.05,.34,0,.08,.52,-.03],[.12,.32,-.02,.22,.45,.0],[-.09,.35,0,-.16,.47,-.04]])G([[a,b,c],[d,e,g]],[.012,.004])
 }
 // 展示の最後、来場者の作品を並べた黒布の卓。個々の絵柄は再現しない。
 {const f=1012,p=point(f,10.36,level(f)),t=along(f,.62),n=outward(f,.27)
  fit.box(shift(p,[0,.37,0]),t,[0,.37,0],n,[.07,.07,.075],K.plain)
  for(let i=0;i<(mobile?22:46);i++){
   const s=rnd()*2-1,d=rnd()*2-1,g=.022+.03*rnd(),q=shift(p,t.map(v=>v*s*.92),n.map(v=>v*d*.8),[0,.74,0]),c=[[.55,.76,.12],[.72,.86,.18],[.24,.58,.20],[.85,.82,.22],[.80,.18,.36]][Math.floor(rnd()*5)]
   show.lathe(q[0],q[1],q[2],[[g*.8,0],[g*1.15,g*.8],[g*.95,g*1.9],[g*.6,g*2.6],[.003,g*3]],7,c,K.plain)
   if(i%2===0)for(const e of [-1,1])show.tube([shift(q,[0,g*2.4,0]),shift(q,t.map(v=>v*e*.05),[0,g*3.9,0])],[g*.22,g*.06],5,c,K.plain)
  }
  for(let i=0;i<(mobile?24:52);i++){
   const s=(i%13)/12*2-1,row=Math.floor(i/13),a=f+s*4.9,h=1.02+row*.31+.03*Math.sin(i*2.3),w=.55+.18*Math.sin(i*1.9),c=[[.80,.88,.45],[.95,.93,.80],[.62,.80,.86],[.90,.62,.66],[.36,.62,.32],[.97,.96,.92]][(i*7)%6]
   show.face([ring(a-w,CORE+.012,level(a)+h),ring(a+w,CORE+.012,level(a)+h),ring(a+w,CORE+.012,level(a)+h+.24),ring(a-w,CORE+.012,level(a)+h+.24)],c,K.plain)
   show.face([ring(a-w*.55,CORE+.015,level(a)+h+.05),ring(a+w*.5,CORE+.015,level(a)+h+.04),ring(a+w*.62,CORE+.015,level(a)+h+.14),ring(a,CORE+.015,level(a)+h+.2),ring(a-w*.6,CORE+.015,level(a)+h+.13)],[[.48,.72,.10],[.62,.80,.15],[.22,.52,.18]][i%3],K.plain)
  }
 }
}

function cafeRoom({low,glass,mobile,shift,along,outward}){
 const H=2.98,wood=[.80,.66,.47]
 for(let a=0;a<360;a+=10){
  const b=a+10,m=a+5,wide=m>160&&m<230,R=wide?10:7.55
  low.face([point(a,0,.02),point(a,R,.02),point(b,R,.02)],floorTone,K.floor,0)
  if(wide){
   const h=r=>H-.08*(r-3)
   for(const [r,k]of m<180?[[3,CLIMB[0]+.01],[CLIMB[1]+.045,R]]:[[3,R]])low.face([point(a,r,h(r)),point(a,k,h(k)),point(b,k,h(k)),point(b,r,h(r))],timber,K.clt)
  }else{const k=m>130&&m<160?5.66:R;low.face([point(a,3,H),point(a,k,H),point(b,k,H),point(b,3,H)],timber,K.clt);if(m<100||m>160)low.face([point(a,R,.02),point(b,R,.02),point(b,R,H),point(a,R,H)],m>240&&m<350?wood:white,m>240&&m<350?K.post:K.wall)}
  // 天井の厚い円盤と、灯具を収めた小円盤。
  low.face([point(a,0,H-.34),point(a,3,H-.34),point(b,3,H-.34)],timber,K.clt);low.face([point(a,3,H-.34),point(b,3,H-.34),point(b,3,H),point(a,3,H)],rib,K.post)
  low.face([point(a,0,H-.52),point(a,1.5,H-.52),point(b,1.5,H-.52)],[.95,.84,.66],K.clt);low.face([point(a,1.5,H-.52),point(b,1.5,H-.52),point(b,1.5,H-.45),point(a,1.5,H-.45)],rib,K.post)
  low.face([point(a+2,1.1,H-.526),point(a+5,1.13,H-.526),point(a+8,1.1,H-.526),point(a+5,1.05,H-.526)],lamp,K.lamp)
  // 円卓。中央はガラス片を敷いた浅い皿。
  low.face([point(a,.98,.74),point(a,1.64,.74),point(b,1.64,.74),point(b,.98,.74)],[.90,.80,.66],K.tread);low.face([point(a,1.64,.68),point(b,1.64,.68),point(b,1.64,.74),point(a,1.64,.74)],rib,K.post)
  low.face([point(a,.92,.79),point(a,.98,.79),point(b,.98,.79),point(b,.92,.79)],rib,K.post);for(const r of [.92,.98])low.face([point(a,r,.72),point(b,r,.72),point(b,r,.79),point(a,r,.79)],rib,K.post)
  low.face([point(a,0,.735),point(a,.92,.735),point(b,.92,.735)],[.80,.82,.82],K.plain)
 }
 for(const [f,r,R]of [[160,7.55,10],[230,7.55,10]])low.face([point(f,r,.02),point(f,R,.02),point(f,R,2.9),point(f,r,2.9)],white,K.wall)
 for(const a of [22,112])low.beam(point(a,1.3,.34),point(a+180,1.3,.34),.05,.66,[.84,.72,.56],K.post)
 let seed=12;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<(mobile?60:150);i++){const p=point(rnd()*360,.88*Math.sqrt(rnd()),.735),s=.018+.026*rnd();glass.lathe(p[0],p[1],p[2],[[s*.7,0],[s,s*.5],[s*.6,s*1.1],[.002,s*1.3]],5,[1,1,1],3,300)}
 cafe.posts.forEach(([u,v],i)=>{
  const p=fromPlan(u,v),top=i<4?H-.34:H
  low.tube([[p[0],.02+BASE,p[2]],[p[0],top+BASE,p[2]]],.15,14,trunk,K.post,0,false)
  low.lathe(p[0],BASE,p[2],[[.165,.02],[.165,.11],[.15,.11]],14,white,K.metal);low.lathe(p[0],BASE,p[2],[[.15,top-.02],[.235,top-.02],[.235,top-.003]],14,white,K.metal)
 })
 // 六角に組んだ気泡入りガラス管のシャンデリア。真鍮の継手で上へ広がる。
 const brass=[.62,.46,.18],glow=[1,.88,.62]
 const rod=(p,q)=>{const a=lerp(p,q,.10),b=lerp(p,q,.90);low.tube([a,b],.0165,mobile?6:8,glow,K.lamp,0,false);low.tube([p,lerp(p,q,.14)],.021,6,brass,K.metal);low.tube([lerp(p,q,.86),q],.021,6,brass,K.metal)}
 const hex=(k,r,y)=>point(k*60+30,r,y)
 for(let k=0;k<6;k++){
  rod(hex(k,.36,.80),hex(k,.36,1.18));rod(hex(k,.36,1.2),hex(k,.36,1.62));rod(hex(k,.36,1.64),hex(k,.36,2.06))
  if(k%2===0)rod(hex(k,.36,1.2),hex(k+1,.36,1.2))
  rod(hex(k,.36,1.64),hex(k+1,.36,1.64));rod(hex(k,.36,1.64),hex(k,.76,1.64));rod(hex(k,.76,1.64),hex(k+1,.76,1.64))
  rod(hex(k,.76,1.66),hex(k,.76,2.06));rod(hex(k,.76,2.08),hex(k,1.18,2.08));rod(hex(k,1.18,2.08),hex(k+.5,1.10,2.08));rod(hex(k+.5,1.10,2.08),hex(k+1,1.18,2.08));rod(hex(k,1.18,2.08),hex(k,1.18,2.38))
  if(!mobile){rod(point(k*60,1.95,2.3),point(k*60+14,1.95,2.3));rod(point(k*60+24,2.35,2.42),point(k*60+34,2.35,2.42));rod(point(k*60+46,1.62,2.0),point(k*60+46,1.62,2.35))}
 }
 // 席。木の卓と背もたれ椅子。
 const seat=(c,x,z,s)=>{
  const at=(a,b,y)=>[c[0]+x[0]*a+z[0]*b,BASE+.02+y,c[2]+x[2]*a+z[2]*b],e=s
  low.box(at(0,0,.44),x.map(v=>v*.2),[0,.012,0],z.map(v=>v*.2),wood,K.tread)
  for(const a of [-.17,.17])for(const b of [-.17,.17])low.beam(at(a*1.1,b*1.1,0),at(a,b,b*e>0?.78:.43),.028,.028,wood,K.tread,0,'xX')
  low.box(at(0,.185*e,.70),x.map(v=>v*.2),[0,.055,0],z.map(v=>v*.011),wood,K.tread)
 }
 cafe.sets.forEach(([u,v,deg])=>{
  const p=fromPlan(u,v,.02),a=(deg+TURN)*RAD,x=[Math.cos(a),0,Math.sin(a)],z=[-Math.sin(a),0,Math.cos(a)]
  low.box([p[0],BASE+.74,p[2]],x.map(k=>k*.62),[0,.015,0],z.map(k=>k*.34),wood,K.tread)
  for(const i of [-.52,.52])for(const j of [-.26,.26])low.beam([p[0]+x[0]*i+z[0]*j,BASE+.02,p[2]+x[2]*i+z[2]*j],[p[0]+x[0]*i+z[0]*j,BASE+.73,p[2]+x[2]*i+z[2]*j],.04,.04,wood,K.tread,0,'xX')
  for(const i of [-.3,.3])for(const s of [-1,1])seat([p[0]+x[0]*i+z[0]*s*.56,0,p[2]+x[2]*i+z[2]*s*.56],x,z,s)
 })
 // 厨房前の台。縦格子の木と濃色の天板。
 for(const [a,b]of [[[-.95,3.55],[1.35,4]],[[-.95,3.55],[-3.15,9.1]]]){
  const p=fromPlan(...a,.02),q=fromPlan(...b,.02),len=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.round(len/.09)
  low.beam(shift(p,[0,.5,0]),shift(q,[0,.5,0]),.42,1,[.16,.14,.12],K.dark);low.beam(shift(p,[0,1.04,0]),shift(q,[0,1.04,0]),.52,.05,[.20,.19,.19],K.metal)
  if(!mobile)for(let i=0;i<=n;i++){const c=lerp(p,q,i/n),d=[(q[2]-p[2])/len,0,-(q[0]-p[0])/len];for(const s of [-1,1])low.box(shift(c,d.map(v=>v*s*.225),[0,.5,0]),[.02,0,0],[0,.5,0],[0,0,.02],wood,K.tread)}
 }
 // 南の開口。二枚戸の枠と、開いた二組の扉。
 for(let a=160;a<230;a+=10){
  const b=a+10,opened=cafeDoors.some(([p])=>p===a),dark=[.22,.235,.24],top=2.34
  const q=(t,y,d=0)=>ring(a+10*t,10-.02+d,y)
  low.tube([point(a,9.95,.02),point(a,9.95,2.45)],.105,10,white,K.plain,0,false)
  low.beam(q(0,top),q(1,top),.08,.08,dark,K.metal)
  for(const t of [.06,.5,.94])if(!opened||t!==.5)low.beam(q(t,.02),q(t,top),.05,.05,dark,K.metal)
  if(!opened){for(const y of [.06,1.05])low.beam(q(.06,y),q(.94,y),.04,.05,dark,K.metal);glass.face([q(.06,.08),q(.94,.08),q(.94,top),q(.06,top)],[1,1,1],0,[[100,0],[100,0],[100,0],[100,0]])}
  else for(const [t,s]of [[.06,1],[.94,-1]]){
   const h=q(t,.02),e=shift(h,outward(a+5,.72),along(a+5,-s*.16))
   low.beam(e,shift(e,[0,top-.02,0]),.05,.05,dark,K.metal);for(const y of [.05,1.05,top-.05])low.beam(shift(h,[0,y,0]),shift(e,[0,y,0]),.04,.05,dark,K.metal)
   glass.face([h,e,shift(e,[0,top-.02,0]),shift(h,[0,top-.02,0])],[1,1,1],0,[[100,0],[100,0],[100,0],[100,0]])
  }
 }
}

// 屋上。中央の円い木床、北の扉から上がる外周、ワイヤーの柵、段差に沿う木の腰掛け、天窓。
// 腰掛けと柵の位置は最上階平面と、設計者の竣工写真24番の撮影位置の逆算による。
function terrace({roof,veil,mobile,shift,along,outward}){
 const lane=q=>level(q+1080),far=q=>q<124.9?terraceEdge(q+1080)+.12:facet(parapet,q)+.05,pale=[.82,.65,.43],side=[.78,.60,.38],line=[.60,.50,.39]
 for(let a=-180;a<180;a+=10){
  const b=a+10,m=a+5,edge=m>20&&m<70?10:m>70&&m<90?8.4:m>90&&m<130?BENCH[3]:m>-60&&m<20?7.62:m<-60&&m>-120?5.55:7.62
  roof.face([point(a,1.56,DISC),point(a,edge,DISC),point(b,edge,DISC),point(b,1.56,DISC)],deckTone,K.deck)
  for(const r of [3.4,7])if(r<edge)roof.face([point(a,r,DISC+.004),point(a,r+.12,DISC+.004),point(b,r+.12,DISC+.004),point(b,r,DISC+.004)],line,K.tread)
  veil.face([point(a,0,DISC+.012),point(a,1.5,DISC+.012),point(b,1.5,DISC+.012)],[1,1,1],0,[[400,0],[400,0],[400,0]])
  roof.face([point(a,1.5,DISC+.016),point(a,1.58,DISC+.016),point(b,1.58,DISC+.016),point(b,1.5,DISC+.016)],zinc,K.metal)
 }
 // 天窓の木枠と一本の梁。ホールの天井まで通る。
 const oak=[.86,.72,.52]
 for(let a=0;a<360;a+=20){
  const b=a+20
  roof.face([point(a,1.28,9.97),point(b,1.28,9.97),point(b,1.42,10.98),point(a,1.42,10.98)],oak,K.post)
  roof.face([point(a,1.28,9.97),point(a,1.56,9.97),point(b,1.56,9.97),point(b,1.28,9.97)],oak,K.clt)
  roof.face([point(a,1.56,9.97),point(b,1.56,9.97),point(b,1.56,10.5),point(a,1.56,10.5)],oak,K.post)
  if(!mobile)for(const h of [10.34,10.42,10.50])roof.face([point(a+3,1.325,h),point(a+17,1.325,h),point(a+17,1.328,h+.022),point(a+3,1.328,h+.022)],[.62,.48,.31],K.dark)
 }
 roof.beam(point(58,1.36,DISC-.17),point(238,1.36,DISC-.17),.14,.28,oak,K.clt)
 // 外周の床。70〜92°は広場とほぼ同じ高さで行き来でき、その先は一段高い。
 const cuts=[20.6,25,30,35,40,45,50,55,60,65,70,75,80,85,90,92,95,100,105,110,115,120,124.9,128.5]
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],m=(a+b)/2,P=(q,r)=>point(q,r,deckAt(m<92?Math.min(q,91.99):Math.max(q,92),r))
  const L=(q,r)=>point(q,r,lane(q))
  if(m>70&&m<92)roof.face([P(a,8.35),P(b,8.35),P(b,10),P(a,10)].reverse(),deckTone,K.deck)
  if(m>90&&m<92)roof.face([point(a,7.3,DISC),point(a,8.4,DISC),point(b,8.4,DISC),point(b,7.3,DISC)],deckTone,K.deck)
  const r=m>92?BENCH[3]-.02:10
  roof.face([L(a,r),L(a,far(a)),L(b,far(b)),L(b,r)],deckTone,K.deck)
  if(a%10===0)roof.beam(L(a,r).map((v,j)=>v+(j===1?.006:0)),L(a,far(a)).map((v,j)=>v+(j===1?.006:0)),.12,.012,line,K.tread)
  // 坂より高い広場の縁。
  if(m<70)roof.face([L(a,10),L(b,10),point(b,10,DISC+.06),point(a,10,DISC+.06)],pale,K.tread)
 }
 for(let a=20.6;a<69;a+=4.84){const b=a+4.84;roof.face([point(a,9.86,DISC+.06),point(a,10,DISC+.06),point(b,10,DISC+.06),point(b,9.86,DISC+.06)],pale,K.tread);roof.face([point(a,9.86,DISC),point(b,9.86,DISC),point(b,9.86,DISC+.06),point(a,9.86,DISC+.06)],side,K.tread)}
 // ラウンジの外側を回る細いデッキ。
 {const g=[...new Set([...loungeOut,...parapet].map(v=>v[0]).filter(v=>v>129.2))].sort((a,b)=>a-b);g.unshift(128.3)
  for(let i=1;i<g.length;i++){
   const at=q=>[point(q,(q<128.9?12.66:facet(loungeOut,q))-.05,outerDeck(q)),point(q,facet(parapet,q)+.04,outerDeck(q))],[a,b]=at(g[i-1]),[c,d]=at(g[i])
   roof.face([a,b,d,c],deckTone,K.deck)
  }
  for(let q=130;q<236;q+=10)roof.beam(point(q,facet(loungeOut,q),outerDeck(q)+.006),point(q,facet(parapet,q),outerDeck(q)+.006),.12,.012,line,K.tread)
 }
 // 坂と広場の間。亜鉛めっきの角柱とワイヤーの網、坂の側に丸い手すり。
 {const posts=[];for(let q=21.4;q<69.5;q+=5.94)posts.push(q)
  posts.forEach((q,i)=>{
   const p=point(q,9.94,DISC)
   roof.box(shift(p,[0,.56,0]),along(q,.05),[0,.56,0],outward(q,.05),zinc,K.metal,0,'y')
   if(!i)return
   const o=point(posts[i-1],9.94,DISC),len=Math.hypot(p[0]-o[0],p[2]-o[2])
   veil.face([shift(o,[0,.08,0]),shift(p,[0,.08,0]),shift(p,[0,1.02,0]),shift(o,[0,1.02,0])],[.42,.44,.46],2,[[200,0],[200+len,0],[200+len,.94],[200,.94]])
   for(const h of [.08,1.02])roof.tube([shift(o,[0,h,0]),shift(p,[0,h,0])],.005,4,zinc,K.metal,0,false)
  })
  const run=[]
  for(let q=23.4;q<69.5;q+=4.1){const p=point(q,10.17,lane(q));run.push(shift(p,[0,.9,0]));roof.tube([p,shift(p,[0,.88,0])],.018,mobile?5:8,steel,K.metal,0,false);roof.lathe(p[0],p[1],p[2],[[.045,.004],[.018,.02]],8,steel,K.metal)}
  roof.tube(run,.021,mobile?6:8,steel,K.metal)
 }
 // 点字鋲。
 for(let j=0;j<5;j++)for(let k=0;k<(mobile?6:12);k++){const p=point(72+j*1.2,10+k*(mobile?.09:.045),lane(72+j*1.2)+.006),s=.011;roof.face([[p[0]-s,p[1],p[2]-s],[p[0]+s,p[1],p[2]-s],[p[0]+s,p[1],p[2]+s],[p[0]-s,p[1],p[2]+s]],zinc,K.metal)}
 // 段差の腰掛け。上面は水平で、ラウンジの手前で上段の床と揃う。
 {const [q0,q1,r0,r1,h]=BENCH,n=11
  for(let i=0;i<n;i++){
   const a=q0+(q1-q0)*i/n,b=q0+(q1-q0)*(i+1)/n
   for(let k=0;k<3;k++){const w=(r1-r0)/3;roof.face([point(a,r0+k*w,h),point(a,r0+(k+1)*w-.008,h),point(b,r0+(k+1)*w-.008,h),point(b,r0+k*w,h)],k===1?[.80,.63,.41]:pale,K.tread)}
   for(const r of [r0,r1]){const lo=q=>r===r0?DISC:Math.min(h,q<92?DISC:lane(q))-.02;roof.face([point(a,r,lo(a)),point(b,r,lo(b)),point(b,r,h),point(a,r,h)],side,K.tread)
    if(r===r0)roof.face([point(a,r-.003,DISC+.18),point(b,r-.003,DISC+.18),point(b,r-.003,DISC+.19),point(a,r-.003,DISC+.19)],[.44,.33,.21],K.dark)}
  }
  roof.face([point(q0,r0,DISC),point(q0,r1,DISC),point(q0,r1,h),point(q0,r0,h)],side,K.tread)
  const p=point(tip[0],tip[1],DISC)
  roof.box(shift(p,[0,.46,0]),along(tip[0],.13),[0,.46,0],outward(tip[0],.13),[.80,.60,.36],K.post,0,'y')
  roof.face([[-1,-1,.94],[1,-1,.94],[1,1,1.08],[-1,1,1.08]].map(([x,z,y])=>shift(p,along(tip[0],x*.17),outward(tip[0],z*.15),[0,y,0])),[.90,.91,.91],K.plain)
 }
 // 北側の外壁に沿う低い腰掛け。
 for(let a=-48;a<14;a+=6){
  roof.face([point(a,7.05,DISC+.42),point(a,7.5,DISC+.42),point(a+6,7.5,DISC+.42),point(a+6,7.05,DISC+.42)],pale,K.tread)
  roof.face([point(a,7.05,DISC),point(a+6,7.05,DISC),point(a+6,7.05,DISC+.42),point(a,7.05,DISC+.42)],side,K.post)
 }
}

// 屋上のCTPラウンジ。最上階平面の壁・窓・柱・卓を、既設外殻の折れ点に合わせて置く。
function lounge({roof,veil,glass,bar,mobile,shift,along,outward}){
 const L=loungeLevel,panel=[.62,.645,.67],frame=[.69,.71,.73],plain=[.90,.905,.895],oak=[.84,.70,.50],stone=[.60,.615,.62] // 床は滑らかな灰色
 const at=(g,r,h=0)=>point(g,r,L(g)+h),W=220,C=[[100,0],[100,0],[100,0],[100,0]],pane=q=>veil.face(q,[1,1,1],0,C)
 const inR=g=>facet(loungeIn,g),outR=g=>facet(loungeOut,g)
 const cuts=[...new Set([...loungeIn,...loungeOut].map(v=>v[0]).filter(v=>v>129.5&&v<W).concat(W))].sort((a,b)=>a-b)
 // 床と天井。床は緩く上り、天井は同じ勾配の木の板。
 for(let i=0;i<cuts.length;i++){
  const b=cuts[i],p=i?[at(cuts[i-1],inR(cuts[i-1])),at(cuts[i-1],outR(cuts[i-1]))]:[point(128.1,7.32,L(128.5)),point(128.9,12.69,L(128.5))],q=[at(b,outR(b)),at(b,inR(b))]
  roof.face([...p,...q],stone,K.tread)
  roof.face([...p,...q].map(v=>shift(v,[0,HEAD,0])),[.86,.74,.56],K.clt)
 }
 // 面の上の位置。t は面の左右、h は床から、d は外向きの距離。
 const facetAt=(list,i)=>{const [a,ra]=list[i],[b,rb]=list[i+1],m=(a+b)/2;return {a,b,m,len:Math.hypot(...point(a,ra).map((v,j)=>v-point(b,rb)[j])),q:(t,h,d=0,flat)=>{const y=flat?[L(m),L(m)]:[L(a),L(b)];return shift(lerp(point(a,ra,y[0]+h),point(b,rb,y[1]+h),t),outward(m,d))}}}
 // 外側は床から天井までのガラス。150〜160°と200〜210°の面は外開きの二枚戸で、会期中の一般の出入りの資料はなく閉じておく。
 for(let i=0;i<9;i++){
  const {a,q,len}=facetAt(loungeOut,i),door=i===2||i===7
  roof.beam(q(0,0),q(0,2.4),.11,.13,frame,K.metal)
  if(i===8)roof.beam(q(1,0),q(1,2.4),.11,.13,frame,K.metal)
  roof.beam(q(0,.045),q(1,.045),.09,.09,frame,K.metal);roof.beam(q(0,2.27),q(1,2.27),.11,.12,frame,K.metal)
  roof.face([q(0,2.2,.035),q(1,2.2,.035),q(1,2.68,.035),q(0,2.68,.035)],panel,K.corrugated)
  roof.face([q(0,2.2,-.05),q(1,2.2,-.05),q(1,HEAD,-.05),q(0,HEAD,-.05)],plain,K.wall)
  if(door){
   const w=.9/len
   for(const t of [.5-w,.5+w])roof.beam(q(t,.05),q(t,2.24),.07,.08,frame,K.metal)
   for(const s of [-1,1]){roof.beam(q(.5+s*.035,.05),q(.5+s*.035,2.24),.055,.06,frame,K.metal);roof.beam(q(.5+s*.075,.92,-.06),q(.5+s*.075,1.16,-.06),.02,.03,black,K.metal)}
   roof.beam(q(.5-w,.17),q(.5+w,.17),.05,.16,frame,K.metal)
  }
  pane([q(.02,.09),q(.98,.09),q(.98,2.21),q(.02,2.21)])
 }
 // 広場に面した六つの窓。面ごとに水平に据わり、床の勾配に合わせて一段ずつ上がる。
 for(let i=0;i<6;i++){
  const {q,m}=facetAt(loungeIn,i),lo=.12,hi=2.1,Q=(t,h,d)=>q(t,h,d,true),x=[.13,.87]
  for(const [t,u,h,k]of [[0,x[0],0,HEAD],[x[1],1,0,HEAD],[x[0],x[1],0,lo],[x[0],x[1],hi,HEAD]])roof.face([Q(t,h?h:-.06,.2),Q(u,h?h:-.06,.2),Q(u,k===HEAD?k+.05:k,.2),Q(t,k===HEAD?k+.05:k,.2)],plain,K.wall)
  const e=[[x[0],lo],[x[1],lo],[x[1],hi],[x[0],hi]]
  e.forEach(([t,h],j)=>{const [u,k]=e[(j+1)%4];roof.face([Q(t,h,-.02),Q(u,k,-.02),Q(u,k,.2),Q(t,h,.2)],frame,K.metal);roof.beam(Q(t,h,.02),Q(u,k,.02),.07,.07,frame,K.metal)})
  pane(e.map(([t,h])=>Q(t,h,.05)))
 }
 // 西寄りの厚い壁と、酒台の後ろの壁。その先の廊下の扉は閉じる。
 for(const [a,b]of [[189.7,199.8],[199.8,209.9],[209.9,215]])roof.face([at(a,8,-.02),at(b,8,-.02),at(b,8,HEAD+.02),at(a,8,HEAD+.02)],plain,K.wall)
 roof.face([at(189.7,7.4),at(189.7,8),at(189.7,8,HEAD),at(189.7,7.4,HEAD)],plain,K.wall)
 roof.face([at(215,8),at(215,11),at(215,11,HEAD),at(215,8,HEAD)],plain,K.wall)
 for(const [a,b]of [[210,215],[215,220]])roof.face([at(a,11),at(b,11),at(b,11,HEAD),at(a,11,HEAD)],plain,K.wall)
 roof.face([at(220,11),at(220,13.08),at(220,13.08,HEAD),at(220,11,HEAD)],plain,K.wall)
 for(const [r,k]of [[11.16,11.98],[12,12.82]]){const d=g=>along(220,-g);roof.face([[r,.01],[k,.01],[k,2.08],[r,2.08]].map(([x,h])=>shift(at(220,x,h),d(.02))),[.83,.845,.845],K.wall);roof.beam(shift(at(220,r===12?12.09:11.89,.9),d(.05)),shift(at(220,r===12?12.09:11.89,1.14),d(.05)),.02,.025,zinc,K.metal)}
 for(const r of [11.13,12.85])roof.beam(shift(at(220,r),along(220,-.02)),shift(at(220,r,2.12),along(220,-.02)),.06,.06,zinc,K.metal)

 // 東の端の壁。二枚戸、外側の袖窓、広場側の大窓。扉は会期中の写真どおり屋外へ開いておく。
 const y0=L(128.5),[d0,d1]=loungeDoor,H=2.17
 const E=(r,h,d=0)=>shift(point(endWall(r),r,y0+h),along(128.5,d))
 for(const [a,b,h,k]of [[7.32,7.95,-.05,HEAD],[12.15,12.69,-.05,HEAD],[7.95,12.15,H,HEAD+.03]])roof.face([E(a,h,.13),E(b,h,.13),E(b,k,.13),E(a,k,.13)],plain,K.wall)
 for(const r of [7.95,9.805,11.635,12.15]){roof.beam(E(r,0,.03),E(r,H+.06,.03),.07,.14,frame,K.metal);if(r===7.95||r===12.15)roof.face([E(r,0,-.04),E(r,0,.13),E(r,H,.13),E(r,H,-.04)],frame,K.metal)}
 roof.beam(E(7.92,H+.02,.03),E(12.18,H+.02,.03),.14,.08,frame,K.metal);roof.face([E(7.95,H,-.04),E(12.15,H,-.04),E(12.15,H,.13),E(7.95,H,.13)],frame,K.metal)
 for(const [a,b]of [[7.98,9.77],[11.67,12.12]]){roof.beam(E(a,.04,.03),E(b,.04,.03),.12,.08,frame,K.metal);pane([E(a,.08,.03),E(b,.08,.03),E(b,H,.03),E(a,H,.03)])}
 roof.face([E(d0,.006,-.05),E(d1,.006,-.05),E(d1,.006,.14),E(d0,.006,.14)],steel,K.metal)
 for(const [r,s]of [[d0,1],[d1,-1]]){
  const D=(d,h)=>E(r+s*.02,h,-.05-d),w=.86
  for(const d of [.045,w-.045])roof.beam(D(d,.02),D(d,H-.03),.09,.05,frame,K.metal)
  for(const [h,k]of [[.10,.18],[H-.08,.10]])roof.beam(D(.04,h),D(w-.04,h),.05,k,frame,K.metal)
  pane([D(.08,.18),D(w-.08,.18),D(w-.08,H-.12),D(.08,H-.12)])
  for(const n of [-1,1])roof.beam(shift(D(w-.07,.86),outward(128.5,n*.045)),shift(D(w-.07,1.14),outward(128.5,n*.045)),.018,.022,steel,K.metal)
 }
 // 入口の内側の溝付きの敷物。
 for(let k=0;k<(mobile?8:16);k++){const n=mobile?8:16,w=1.1/n,d=.2+k*w;roof.face([E(d0+.2,.008,d),E(d1-.2,.008,d),E(d1-.2,.008,d+w),E(d0+.2,.008,d+w)],k%2?[.20,.22,.26]:[.30,.32,.36],K.tread)}
 // 梁と木の柱、感知器。
 for(let g=130;g<211;g+=10){
  const w=g===130?12.33:g===140?12.8:g===150?13.2:g===160?13.6:g===170?13.87:g===180?13.97:g===190?13.87:g===200?13.6:13.18
  roof.beam(at(g,g>189?8:7.52,HEAD-.09),at(g,outR(g)-.06,HEAD-.09),.15,.20,oak,K.clt)
  const post=r=>roof.box(at(g,r,HEAD/2),along(g,.085),[0,HEAD/2,0],outward(g,.175),oak,K.post,0,'yY')
  if(g>130)post(w);if(g<185)post(7.72)
  if(!mobile&&g%20===0&&g<200){const p=at(g+4.6,10.4,HEAD);bar.lathe(p[0],p[1],p[2],[[.003,-.045],[.045,-.04],[.055,-.01],[.055,-.002]],12,[.94,.94,.93],K.plain)}
  if(g===160||g===170||g===180){const p=at(g-3,7.98,HEAD-.32);bar.box(p,along(g,.1),[0,.14,0],outward(g,.09),black,K.dark)}
 }
 // 床の勾配の変わり目に貼られた黄黒の帯。
 for(const g of [147.4,168.2])for(let k=0;k<12;k++){const r=9.95+k*.1;bar.face([at(g,r,.005),at(g,r+.1,.005),at(g+.26,r+.1,.005),at(g+.26,r,.005)],k%2?[.10,.10,.10]:[.90,.62,.10],K.tread)}

 // 木の卓と、白い木の椅子。
 const legs=(o,c,x,z,a,b,h,w,color)=>{for(const i of [-a,a])for(const j of [-b,b])o.beam(shift(c,x.map(v=>v*i),z.map(v=>v*j)),shift(c,x.map(v=>v*i*.93),z.map(v=>v*j*.93),[0,h,0]),w,w,color,K.tread,0,'xX')}
 const chair=(c,x,z)=>{ // z は背の向き
  const cream=[.93,.93,.90],p=(a,b,y)=>shift(c,x.map(v=>v*a),z.map(v=>v*b),[0,y,0])
  bar.box(p(0,0,.445),x.map(v=>v*.215),[0,.014,0],z.map(v=>v*.205),cream,K.tread)
  for(const s of [-1,1]){bar.beam(p(s*.19,-.18,0),p(s*.185,-.17,.44),.032,.032,cream,K.tread,0,'xX');bar.beam(p(s*.19,.21,0),p(s*.18,.20,.80),.032,.036,cream,K.tread,0,'xX')}
  bar.face([p(-.18,.205,.60),p(.18,.205,.60),p(.18,.225,.80),p(-.18,.225,.80)],cream,K.tread);bar.face([p(-.18,.225,.80),p(.18,.225,.80),p(.18,.20,.80),p(-.18,.20,.80)],cream,K.tread)
 }
 for(const [g,r,k]of loungeSets){
  const c=at(g,r),X=k?along(g,1):outward(g,1),Z=k?outward(g,1):along(g,1),w=k===2?.42:.36,n=k===2?.62:.36
  // X は椅子が並ぶ向き、Z は卓の長手。
  bar.box(shift(c,[0,.735,0]),X.map(v=>v*w),[0,.016,0],Z.map(v=>v*n),oak,K.tread);legs(bar,c,X,Z,w-.06,n-.06,.72,.045,oak)
  for(const s of [-1,1])for(const j of k===2?[-.31,.31]:[0])chair(shift(c,X.map(v=>v*s*(w+.13)),Z.map(v=>v*j)),Z,X.map(v=>v*s))
 }
 // 酒台と、上から下がる黒いグラス掛け。
 {const p=at(...loungeBar.a),q=at(...loungeBar.b),w=loungeBar.w,len=Math.hypot(q[0]-p[0],q[2]-p[2]),t=[(q[0]-p[0])/len,0,(q[2]-p[2])/len],n=[t[2],0,-t[0]],P=(d,s,h)=>shift(lerp(p,q,d/len),n.map(v=>v*s),[0,h,0])
  bar.beam(P(0,0,.51),P(len,0,.51),w-.08,1.02,oak,K.post);bar.beam(P(-.02,0,1.05),P(len+.03,0,1.05),w,.05,[.20,.205,.21],K.metal)
  for(const s of [-.3,.3]){bar.beam(P(.35,s,2.06),P(len-.2,s,2.06),.03,.03,black,K.metal);for(const d of [.35,len/2,len-.2])bar.beam(P(d,s,2.06),P(d,s,HEAD),.02,.02,black,K.metal)}
  const m=mobile?7:15
  for(let i=0;i<=m;i++){const d=.35+(len-.55)*i/m;bar.beam(P(d,-.3,2.06),P(d,.3,2.06),.012,.012,black,K.metal)
   if(!mobile&&i<m)for(const s of [-.2,0,.2]){const c=P(d+.08,s,1.86);glass.lathe(c[0],c[1],c[2],[[.030,0],[.036,.05],[.022,.09],[.004,.11],[.004,.17],[.03,.18]],7,[1,1,1],1,100)}}
  // 後ろの棚。
  for(const h of [.95,1.35,1.75])bar.beam(at(214.4,8.35,h),at(214.4,10.7,h),.28,.03,black,K.metal)
  for(const r of [8.35,9.5,10.7])bar.beam(at(214.2,r),at(214.2,r,2.02),.03,.03,black,K.metal)
 }
 // 入口脇のビールの台車。生成り色の箱、ステンレスの天板、銅色の注ぎ柱。
 {const [g,r]=cart,c=at(g,r),x=outward(g,1),z=along(g,1),p=(a,b,h)=>shift(c,x.map(v=>v*a),z.map(v=>v*b),[0,h,0]),cream=[.92,.90,.80]
  bar.box(p(0,0,.51),x.map(v=>v*.5),[0,.40,0],z.map(v=>v*.30),cream,K.plain);bar.box(p(0,0,.935),x.map(v=>v*.54),[0,.03,0],z.map(v=>v*.33),steel,K.metal)
  for(const a of [-.42,.42])for(const b of [-.24,.24])bar.lathe(...p(a,b,0),[[.05,.0],[.05,.10]],8,black,K.dark)
  for(const a of [-.02,.34]){bar.lathe(...p(a,.02,.965),[[.095,0],[.07,.05],[.062,.10],[.062,.42],[.075,.50],[.085,.53],[.0,.535]],mobile?10:16,[.70,.36,.20],K.metal);bar.beam(p(a,-.05,1.36),p(a,-.24,1.36),.03,.03,[.62,.34,.18],K.metal)}
 }
 // 屋外の仕切りの柱と黒い帯、品書きの立て札。
 {const top=boards.posts.map(([g,r])=>{const p=point(g,r,deckAt(g,r));bar.lathe(...p,[[.17,.004],[.165,.03],[.03,.05],[.03,.90],[.036,.91],[.036,.97],[.0,.975]],mobile?10:16,steel,K.metal);return shift(p,[0,.93,0])})
  bar.face([shift(top[0],[0,-.03,0]),shift(top[1],[0,-.03,0]),shift(top[1],[0,.02,0]),shift(top[0],[0,.02,0])],black,K.dark)
  for(const name of ['menu','big']){
   const {p,x,n,w,h,lo,lean}=boardFace(name),at=(a,b,d=0)=>shift(p,x.map(v=>v*a),[0,lo+b*h,0],n.map(v=>v*(d-b*lean)))
   bar.face([at(-w-.015,-.02),at(w+.015,-.02),at(w+.015,1.02),at(-w-.015,1.02)],name==='menu'?black:steel,K.metal)
   if(name==='menu'){bar.beam(p,at(0,.4,-.02),.03,.03,black,K.metal);bar.lathe(...p,[[.16,.003],[.15,.02],[.02,.03]],14,black,K.metal)}
   else for(const s of [-1,1]){bar.beam(shift(p,x.map(v=>v*s*w)),at(s*w,1),.035,.035,steel,K.metal);bar.beam(shift(p,x.map(v=>v*s*w),n.map(v=>v*-.42)),at(s*w,1,-.02),.03,.03,steel,K.metal)}
  }
 }
 // 屋根の上の黒い照明。三つとも広場を向く。
 for(const [g,r]of [[130.4,8.3],[147.5,7.75],[164.5,7.75]]){
  const h=14.31+(g-128.1)*.0093,p=point(g,r,h),x=along(g,1),n=outward(g,-1)
  roof.box(shift(p,[0,.05,0]),x.map(v=>v*.13),[0,.05,0],n.map(v=>v*.11),black,K.dark);for(const s of [-1,1])roof.beam(shift(p,x.map(v=>v*s*.15),[0,.08,0]),shift(p,x.map(v=>v*s*.15),[0,.42,0]),.03,.08,black,K.dark)
  roof.tube([shift(p,n.map(v=>v*-.2),[0,.52,0]),shift(p,n.map(v=>v*.02),[0,.41,0]),shift(p,n.map(v=>v*.26),[0,.29,0])],[.09,.13,.115],mobile?8:12,black,K.dark)
 }
}

// 1階の出口脇の前室から大末ホールへ上る階段。1階・2階平面の壁と段、断面Aの床から。
function climbWell({low,mobile,shift,along,outward}){
 const [r0,r1]=CLIMB,I=5.66,O=7.55,top=5.12,high=5.5,Y=.02,arc=(a,b,r,h0,h1,color=white,kind=K.wall)=>{const n=Math.max(1,Math.ceil((b-a)/5-1e-6)),f=typeof h0==='function'?h0:()=>h0,g=typeof h1==='function'?h1:()=>h1;for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;low.face([point(p,r,f(p)),point(q,r,f(q)),point(q,r,g(q)),point(p,r,g(p))],color,kind)}}
 const spoke=(f,a,b,lo,hi,color=white,kind=K.wall)=>low.face([point(f,a,lo),point(f,b,lo),point(f,b,hi),point(f,a,hi)],color,kind)
 const flat=(a,b,p,q,y,color,kind)=>{const n=Math.max(1,Math.ceil((b-a)/5-1e-6)),h=typeof y==='function'?y:()=>y;for(let i=0;i<n;i++){const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n;low.face([point(s,p,h(s)),point(s,q,h(s)),point(t,q,h(t)),point(t,p,h(t))],color,kind)}}
 // 前室。レストランとの間の二枚戸は閉じ、外への扉だけを開ける。
 arc(100,103,I,Y,2.98);arc(103,118,I,2.12,2.98);arc(118,160,I,Y,2.98);spoke(100,I,O,Y,2.98)
 for(const [a,b]of [[103.2,110.45],[110.55,117.8]])for(const d of [-.012,.012])low.face([point(a,I+d,Y+.01),point(b,I+d,Y+.01),point(b,I+d,2.1),point(a,I+d,2.1)],[.86,.87,.87],K.wall)
 for(const g of [103,118])low.beam(point(g,I,Y),point(g,I,2.12),.07,.07,zinc,K.metal)
 low.beam(point(103,I,2.12),point(118,I,2.12),.07,.06,zinc,K.metal)
 for(const s of [-1,1])for(const d of [-.05,.05])low.beam(point(110.5+s*.9,I+d,.94),point(110.5+s*.9,I+d,1.14),.02,.02,zinc,K.metal)
 const [d0,d1,h]=[121.3,127.9,1.97]
 arc(100,d0,O,Y,2.98);arc(d0,d1,O,h,2.98);arc(d1,130,O,Y,2.98);arc(130,136,r1,Y,2.98);arc(136,160,r1,Y,top)
 for(const g of [d0,d1])spoke(g,O,7.96,Y,h,pale,K.metal)
 flat(d0,d1,O,7.96,h,pale,K.metal);flat(d0,d1,O-.05,8.75,Y+.004,[.52,.54,.55],K.metal)
 for(const g of [d0,d1])low.beam(point(g,7.95,Y),point(g,7.95,h),.06,.06,zinc,K.metal);low.beam(point(d0,7.95,h),point(d1,7.95,h),.06,.06,zinc,K.metal)
 // 扉板は壁に添わせて開ける。出口階段からの通路に張り出さない。
 low.face([point(d1+.4,7.99,Y+.01),point(d1+7,8.0,Y+.01),point(d1+7,8.0,h-.02),point(d1+.4,7.99,h-.02)],pale,K.metal)
 {const p=point(124.6,O-.05,2.42),t=along(124.6,.17),n=outward(124.6,-.03);low.box(p,t,[0,.085,0],n,[.93,.94,.93],K.plain);low.face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>shift(p,n.map(v=>v*1.05),t.map(v=>v*a*.94),[0,b*.075,0])),[.02,.50,.30],K.lamp)}
 // 段。
 for(const [a,b,l,u,n]of climb)for(let k=0;k<n;k++){
  const p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n,s=(u-l)/n,y=l+s*(k+.5)
  low.face([point(p,r0,y),point(p,r1,y),point(q,r1,y),point(q,r0,y)],[.72,.735,.74],K.tread)
  low.face([point(p,r0,y-s),point(p,r1,y-s),point(p,r1,y),point(p,r0,y)],[.80,.81,.81],K.tread)
  low.face([point(p+.06,r0+.05,y+.003),point(p+.06,r1-.05,y+.003),point(p+.42,r1-.05,y+.003),point(p+.42,r0+.05,y+.003)],zinc,K.metal)
  if(k===n-1)low.face([point(q,r0,y),point(q,r1,y),point(q,r1,u),point(q,r0,u)],[.80,.81,.81],K.tread)
 }
 flat(177.5,192.3,r0,r1,2.94,floorTone,K.floor);flat(199.5,219,r0,r1,STAGE,floorTone,K.floor)
 // 両側の壁、天井、食堂側から見える階段の裏。
 const under=g=>climbLevel(g)-(g>=177.5?.14:.2)
 arc(129,136,r0,Y,2.98);arc(136,160,r0,under,top);for(const [g,a,b,t]of [[129,I,r0+.004,2.98],[130,r1-.01,O+.01,2.98],[160,I,r0,under(160)]])spoke(g,a,b,Y,t);arc(160,193,r0,under,top);arc(193,219,r0,under,high);arc(160,181,r1,under,top);arc(193,219,r1,under,high);arc(181,193,r1,2.80,2.94)
 arc(181,193,r1,5.02,top)
 flat(129,136,I,O,2.98,white,K.wall);spoke(136,r0,r1+.02,2.98,top);flat(136,193,r0,r1+.02,top,white,K.wall);flat(193,219,r0,r1+.02,high,white,K.wall);spoke(193,r0,r1+.02,top,high)
 flat(160,177.5,r0,r1,under,white,K.wall);flat(177.5,180,r0,r1,2.80,white,K.wall);low.face([point(180,r0,2.76),point(180,r1,2.62),point(180,r1,2.80),point(180,r0,2.80)],white,K.wall);flat(100,130,I-.04,O+.04,Y+.002,floorTone,K.floor);spoke(160,I,O,Y,under(160))
 // 踊り場の外側に見える廊下。一般の経路の資料がなく、通さない。
 flat(178,207,r1,9.74,2.94,floorTone,K.floor);flat(178,207,r1,9.74,5.02,white,K.wall);arc(178,207,9.74,2.94,5.02)
 for(const g of [178,207])spoke(g,r1,9.74,2.94,5.02)
 for(const r of [r0+.07,r1-.07])for(const list of r<6?[[129,219]]:[[129,180.4],[193.6,213]]){const run=[];for(let g=list[0];g<=list[1]+.01;g+=(list[1]-list[0])/(mobile?18:36))run.push(point(g,r,climbLevel(g)+.86));low.tube(run,.021,mobile?6:8,white,K.plain)}
 // 天井の灯具とホールの扉。扉は前室側へ開けておく。
 for(const g of [142,156,170,185,200,211]){const y=(g>193?high:top)-.03,p=[point(g-1.8,6.61,y),point(g+1.8,6.61,y)];low.beam(...p,.12,.05,lamp,K.lamp)}
 for(const g of [108,116,125])low.beam(point(g-1.6,6.6,2.95),point(g+1.6,6.6,2.95),.12,.05,lamp,K.lamp)
 spoke(219,r0,5.88,STAGE,high);spoke(219,7.47,r1,STAGE,high);spoke(219,5.88,7.47,STAGE+2.12,high)
 for(const r of [5.9,7.45])low.beam(point(219,r,STAGE),point(219,r,STAGE+2.12),.07,.07,zinc,K.metal)
 low.beam(point(219,5.88,STAGE+2.12),point(219,7.47,STAGE+2.12),.07,.07,zinc,K.metal)
 for(const [r,k,w]of [[5.92,5.84,7.4],[7.43,7.45,6]])low.face([point(218.7,r,STAGE+.01),point(218.7-w,k,STAGE+.01),point(218.7-w,k,STAGE+2.08),point(218.7,r,STAGE+2.08)],[.17,.175,.18],K.metal)
}

// 大末ホール。30°ごとに一段上がる客席が舞台を一周し、外側の通路は続いた坂になる。
// 天井は断面図で10.44m。既設の広場の縁が10.19mから下がれないため、外側だけ10.17mにする。
function daisueHall({stage,glass,mobile,shift,along,outward}){
 const o=stage,ink=[.150,.155,.162],pitch=[.075,.072,.070],bandA=[.060,.057,.054],bandB=[.20,.182,.152],edge=[.30,.31,.32],top=10.17,S0=-51.4
 const quad=(a,b,r0,r1,h0,h1,color,kind=K.tread)=>o.face([point(a,r0,h0(a)),point(a,r1,h0(a)),point(b,r1,h1(b)),point(b,r0,h1(b))],color,kind)
 const flat=(a,b,r0,r1,h,color,kind)=>quad(a,b,r0,r1,()=>h,()=>h,color,kind)
 const wall=(a,b,r,l,h,color,kind=K.post)=>{const f=typeof l==='function'?l:()=>l,g=typeof h==='function'?h:()=>h;o.face([point(a,r,f(a)),point(b,r,f(b)),point(b,r,g(b)),point(a,r,g(a))],color,kind)}
 const spoke=(f,a,b,l,h,color,kind=K.tread)=>o.face([point(f,a,l),point(f,b,l),point(f,b,h),point(f,a,h)],color,kind)
 for(let j=0;j<36;j++){
  const a=S0+10*j,b=a+10,g=(a+365)%360,open=g>218.6&&g<308.6,back=g>88.6&&g<218.6,R=open?HALL:back?5.2:4.92,f=a+5
  o.face([point(a,0,STAGE),point(a,R,STAGE),point(b,R,STAGE)],ink,K.tread)
  if(!open)wall(a,b,R,STAGE,tier(Math.floor(j/3))+.02,pitch)
  // 外側の壁。黒い縦桟の明るい帯と暗い帯が交互に続く。
  const lo=back?q=>aisle(q)-.05:STAGE
  for(let k=0;k<4;k++){const p=a+k*2.5,q=p+2.5;o.face([[p,0],[q,0],[q,1],[p,1]].map(([t,s])=>{const v=ring38(a,b,HALL,t);return [v[0],(s?top:typeof lo==='function'?lo(t):lo)+BASE,v[2]]}),k%2?bandB:bandA,K.post)
   if(!mobile)for(const t of [p+.35,p+1.2,p+2.05]){const v=ring38(a,b,HALL-.012,t),w=ring38(a,b,HALL-.012,t+.18),y=(typeof lo==='function'?lo(t):lo)+BASE;o.face([[v[0],y,v[2]],[w[0],y,w[2]],[w[0],top+BASE,w[2]],[v[0],top+BASE,v[2]]],[.028,.027,.027],K.dark)}}
  flat(a,b,3.86,HALL,top,[.052,.054,.060],K.plain)
 }
 spoke(S0+140,4.92,5.2,STAGE,tier(4)+.02,pitch)
 // 段床。前後二段の台と外側の通路。
 for(let k=0;k<13;k++){
  const F=tier(k),s=S0+30*k,cuts=k===12?[s,s+10,s+20,s+30,350]:[s,s+10,s+20,s+30],over=k>8&&k<12
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],lo=Math.max(STAGE,F-.34)
   flat(a,b,4.70,5.57,F,ink);wall(a,b,5.57,F,F+.3,edge,K.tread);flat(a,b,5.57,6.40,F+.3,ink);wall(a,b,4.70,lo,F,edge,K.tread)
   if(lo>STAGE)flat(a,b,4.70,over?6.40:5.22,lo,pitch)
   quad(a,b,6.40,HALL,aisle,aisle,[.17,.175,.182]);wall(a,b,6.40,q=>Math.min(F+.3,aisle(q))-(over?.32:.02),q=>Math.max(F+.3,aisle(q)),edge,K.tread)
   if(over)quad(a,b,6.40,HALL,q=>aisle(q)-.3,q=>aisle(q)-.3,pitch)
  }
  const e=k===12?350:null,from=k?tier(k-1)-.34:STAGE
  spoke(s,4.70,5.57,Math.max(STAGE,from),F,edge);spoke(s,5.57,6.40,k>9?from:k?tier(k-1)+.28:STAGE,F+.3,edge)
  if(e){spoke(e,4.70,5.57,F-.34,F,edge);spoke(e,5.57,6.40,F-.34,F+.3,edge);spoke(e,6.40,HALL,aisle(e)-.3,aisle(e),edge);flat(338.6,350,4.70,6.40,F-.34,pitch);quad(338.6,350,6.40,HALL,q=>aisle(q)-.3,q=>aisle(q)-.3,pitch)}
  // 前縁の亜鉛めっきの柱とワイヤーの網。
  for(let i=0;i<cuts.length;i++){
   const q=cuts[i],p=point(q+(i?i===cuts.length-1?-.35:0:.35),4.68,F),big=!i||i===cuts.length-1
   o.box(shift(p,[0,big?.45:.42,0]),along(q,big?.028:.014),[0,big?.79:.70,0],outward(q,big?.03:.014),zinc,K.metal,0,'yY')
   if(!i)continue
   const v=point(cuts[i-1],4.68,F),len=Math.hypot(p[0]-v[0],p[2]-v[2])
   net(v,p,len)
  }
  if(e){const v=point(e,4.68,F),p=point(e,HALL-.05,F);net(v,p,HALL-4.73);for(const r of [5.57,6.40,HALL-.05])o.box(shift(point(e,r,F),[0,.6,0]),along(e,.02),[0,.6,0],outward(e,.02),zinc,K.metal,0,'yY')}
  // 紺色の折畳み座席。前後の列。
  for(const [r,h,n]of [[5.27,F,4],[6.06,F+.3,5]])for(let i=0;i<n;i++)seat(s+30*((i+.62)/(n+.24)),r,h)
 }
 function net(a,b,len){
  glass.face([shift(a,[0,-.28,0]),shift(b,[0,-.28,0]),shift(b,[0,1.16,0]),shift(a,[0,1.16,0])],[.46,.48,.50],2,[[200,0],[200+len,0],[200+len,1.44],[200,1.44]])
  o.tube([shift(a,[0,1.17,0]),shift(b,[0,1.17,0])],.006,4,steel,K.metal,0,false)
 }
 function seat(g,r,h){
  const p=point(g,r,h),x=along(g,1),n=outward(g,1),navy=[.115,.145,.31],at=(b,y)=>shift(p,n.map(v=>v*b),[0,y,0])
  o.box(at(.16,.66),x.map(v=>v*.225),[0,.20,0],n.map(v=>v*.035).map((v,j)=>j===1?0:v),navy,K.plain,0,'y')
  o.box(at(.06,.52),x.map(v=>v*.215),[0,.19,0],n.map(v=>v*.045),[.135,.168,.35],K.plain,0,'yZ')
  o.box(at(.12,.17),x.map(v=>v*.05),[0,.17,0],n.map(v=>v*.05),black,K.metal,0,'yY')
  if(!mobile)o.face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>shift(at(.012,.62),x.map(v=>v*a*.045),[0,b*.028,0])),[.86,.87,.86],K.plain)
 }
 // 前室との境の壁。戸口だけを開ける。
 for(const [a,b,l]of [[5.2,5.88,STAGE],[5.88,HALL,STAGE+2.12]])spoke(219.1,a,b,l,tier(8)+.32,pitch,K.post)
 // 通路の坂の始まり。舞台と同じ高さから客席の外側へ上がる。
 for(const [a,b]of [[-105.6,-101.4],[-101.4,-91.4],[-91.4,-81.4],[-81.4,-71.4],[-71.4,-61.4],[-61.4,S0]]){quad(a,b,6.40,HALL,q=>aisle(q)+.004,q=>aisle(q)+.004,[.17,.175,.182]);wall(a,b,6.40,STAGE,q=>aisle(q)+.004,edge,K.tread)}
 // 平土間の席。
 for(const [r,n]of [[5.28,9],[6.0,8]])for(let i=0;i<n;i++)seat(260+(306-260)*(i+.5)/n,r,STAGE)
 // 天井。天窓を囲む金色の有孔板18枚と黒い管、外側の暗い天井と送風管。
 for(let a=0;a<360;a+=20){
  const b=a+20,P=(g,r)=>point(g,r,10.30-(r-1.6)*.335)
  o.face([P(a+.6,1.6),P(a+.6,3.72),P(b-.6,3.72),P(b-.6,1.6)],[.56,.43,.21],K.tread);o.face([P(a+.6,3.72),P(a+.6,3.86),P(b-.6,3.86),P(b-.6,3.72)],[.84,.69,.38],K.tread)
  o.face([point(a,1.56,10.4),point(a,4,10.4),point(b,4,10.4),point(b,1.56,10.4)],[.05,.05,.052],K.dark)
  o.tube([shift(P(a,1.6),[0,-.07,0]),shift(P(a,3.95),[0,-.07,0])],.045,mobile?5:8,black,K.metal,0,false)
  o.tube([shift(P(a,3.95),[0,-.07,0]),shift(P(b,3.95),[0,-.07,0])],.045,mobile?5:8,black,K.metal,0,false)
  o.tube([shift(P(a,3.95),[0,-.07,0]),point(a,4.6,top)],.02,4,black,K.metal,0,false)
 }
 {const n=mobile?24:36,run=[];for(let i=0;i<=n;i++)run.push(point(i*360/n,6.78,9.84));o.tube(run,.33,mobile?6:10,[.17,.175,.18],K.metal,0,false)
  const m=mobile?18:36,rail=[[4.32,8.98],[4.58,8.98],[4.45,8.76]]
  for(const [r,h]of rail){const t=[];for(let i=0;i<=m;i++)t.push(point(i*360/m,r,h));o.tube(t,.022,mobile?3:5,black,K.metal,0,false)}
  for(let i=0;i<m;i++)for(const [u,v]of mobile?[[0,2]]:[[0,2],[2,1],[1,0]])o.tube([point(i*360/m,...rail[u]),point((i+.5)*360/m,...rail[v]),point((i+1)*360/m,...rail[u])],.009,3,black,K.metal,0,false)
  for(let a=10;a<360;a+=40)o.tube([point(a,4.45,8.98),point(a,4.45,top)],.012,4,black,K.metal,0,false)
 }
 for(let i=0;i<9;i++){
  const a=i*40+10,p=point(a,4.45,8.52),x=along(a,.25),n=outward(a,.13);n[1]=.05
  o.box(p,x,[0,.19,0],n,[.42,.43,.44],K.plain)
  const q=point(a+20,4.45,8.74),w=outward(a+20,1),t=along(a+20,1)
  o.box(shift(q,[0,-.05,0]),t.map(v=>v*.13),[0,.06,0],w.map(v=>v*.1),black,K.dark);for(const s of [-1,1])o.beam(shift(q,t.map(v=>v*s*.14),[0,-.1,0]),shift(q,t.map(v=>v*s*.14),[0,-.38,0]),.03,.07,black,K.dark)
  const u=shift(q,[0,-.26,0]),v=shift(q,w.map(k=>-k*.10),[0,-.58,0]);o.tube([u,lerp(u,v,.6),v],[.09,.115,.105],mobile?7:12,black,K.dark)
  const d=[v[0]-u[0],v[1]-u[1],v[2]-u[2]],l=Math.hypot(...d),e=shift(v,d.map(k=>k/l*.006));o.tube([v,e],.082,mobile?7:12,[.62,.72,.80],K.plain)
 }
 // 通路の外側の閉じた扉と誘導灯。
 for(const f of [-26,35,93,343]){
  const y=aisle(f),q=(s,h,d)=>shift(point(f,HALL-.05-d,y+h),along(f,s*.46))
  o.face([q(-1,.01,0),q(1,.01,0),q(1,2.05,0),q(-1,2.05,0)],[.125,.127,.132],K.metal)
  for(const s of [-1,1])o.beam(q(s*1.04,0,0),q(s*1.04,2.09,0),.05,.05,[.19,.195,.2],K.metal);o.beam(q(-1.04,2.09,0),q(1.04,2.09,0),.05,.05,[.19,.195,.2],K.metal)
  o.beam(q(.78,.95,.04),q(.52,.95,.04),.02,.02,zinc,K.metal);const c=q(0,2.36,.03);o.box(c,along(f,.17),[0,.085,0],outward(f,.025),[.90,.92,.91],K.lamp);o.face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>shift(c,along(f,a*.075),outward(f,-.028),[0,b*.075,0])),[.02,.46,.28],K.lamp)
 }
 // 舞台のグランドピアノと椅子。鍵盤は西、尾は東へ向く。
 {const c=point(piano[0],piano[1],STAGE),x=along(piano[0],1),z=outward(piano[0],1),gloss=[.035,.035,.038],p=(a,b,h)=>shift(c,x.map(v=>v*a),z.map(v=>v*b),[0,h,0])
  const body=[[-.78,.74],[-.50,.74],[.30,.74],[.66,.66],[.80,.42],[.74,.16],[.52,-.06],[.26,-.26],[.04,-.50],[-.16,-.70],[-.50,-.74],[-.78,-.74]]
  body.forEach(([a,b],i)=>{const [d,e]=body[(i+1)%body.length];o.face([p(a,b,.64),p(d,e,.64),p(d,e,.98),p(a,b,.98)],gloss,K.metal)})
  o.face(body.map(([a,b])=>p(a,b,.95)),[.36,.25,.12],K.tread);o.face(body.map(([a,b])=>p(a,b,.64)),gloss,K.metal)
  // 奥の縁を軸に開いた屋根。
  const lid=(a,b)=>p(a,.74-(.74-b)*.80,1.0+(.74-b)*.60);o.face(body.filter(([a])=>a>=-.5).map(([a,b])=>lid(a,b)),gloss,K.metal);o.beam(p(-.16,-.62,.96),lid(-.12,-.46),.02,.02,gloss,K.metal)
  o.box(p(-.93,0,.70),x.map(v=>v*.16),[0,.06,0],z.map(v=>v*.73),gloss,K.metal);o.face([p(-1.07,-.62,.765),p(-.93,-.62,.765),p(-.93,.62,.765),p(-1.07,.62,.765)],[.94,.94,.91],K.plain)
  if(!mobile)for(let i=0;i<35;i++)if(![2,6].includes(i%7)){const b=.60-i*.0349;o.box(p(-.965,b,.772),x.map(v=>v*.045),[0,.008,0],z.map(v=>v*.008),[.02,.02,.02],K.plain,0,'y')}
  for(const [a,b]of [[-.62,.58],[-.62,-.58],[.50,.36]])o.lathe(...p(a,b,0),[[.035,.0],[.03,.08],[.045,.12],[.06,.62]],8,gloss,K.metal)
  o.box(p(-1.52,.05,.46),x.map(v=>v*.17),[0,.045,0],z.map(v=>v*.29),gloss,K.plain);for(const a of [-.13,.13])for(const b of [-.24,.24])o.beam(p(-1.52+a,.05+b,0),p(-1.52+a,.05+b,.42),.035,.035,gloss,K.metal,0,'xX')
 }
}
// a と b の頂点を結ぶ直線の上で、角 t の方向にある点。
const ring38=(a,b,r,t)=>{const R=r*Math.cos((b-a)/2*RAD)/Math.cos((t-(a+b)/2)*RAD);return point(t,R)}

// 既設外殻の開口。扉、食堂の南側、ラウンジの窓と戸口、ホールの天窓、ホールの前室の扉だけ。
export function openings(){
 const D=RAD
 const radial=(f,s)=>{const a=(f+TURN)*D,nx=Math.cos(a)*s,nz=Math.sin(a)*s;return (x,y,z)=>(x-CX)*nx+(z-CZ)*nz}
 const reach=(f,r,s)=>{const a=(f+TURN)*D,nx=Math.sin(a),nz=-Math.cos(a);return (x,y,z)=>((x-CX)*nx+(z-CZ)*nz-r)*s}
 const box=(f0,f1,r0,r1,y0,y1)=>[radial(f0,1),radial(f1,-1),reach((f0+f1)/2,r0,1),reach((f0+f1)/2,r1,-1),(x,y)=>y-y0-BASE,(x,y)=>y1+BASE-y]
 const list=[box(-52.4,-48.6,10.06,11.8,.935,3.3),box(18,23,10.37,11.53,level(1100)-.4,level(1100)+2.12),box(-62.5,-57.5,5.96,7.29,DISC-.9,DISC+2.12),box(117.5,122.5,8.3,9.4,-.1,2.12)]
 for(let a=160;a<230;a+=10)list.push(box(a,a+10,9.4,10.4,.03,2.36))
 // 前室の扉、天窓、ラウンジの東の戸口、外側と広場側の窓。
 list.push(box(121.3,127.9,7.6,8.2,.03,1.97))
 {const lid=[(x,y)=>y-BASE-9.9,(x,y)=>BASE+10.6-y];for(let a=0;a<360;a+=30)lid.push(reach(a,1.38,-1));list.push(lid)}
 list.push(box(127,130.2,7.95,12.15,loungeLevel(128.5)-.75,loungeLevel(128.5)+2.17))
 for(let i=0;i<9;i++){const [a,r]=loungeOut[i],[b,R]=loungeOut[i+1];list.push(box(a+.15,b-.15,Math.min(r,R)-.5,Math.max(r,R)+.2,loungeLevel(a)-.1,loungeLevel(a)+2.3))}
 for(let i=0;i<6;i++){const [a]=loungeIn[i],[b]=loungeIn[i+1],w=(b-a)*.13,y=loungeLevel((a+b)/2);list.push(box(a+w,b-w,7,7.6,y+.12,y+2.1))}
 return list
}

export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-60-1'),front=meshes.find(m=>m.name==='P38 回廊正面')
 const made=[],undo=[]
 if(base){
  const cuts=carve(base,openings());undo.push(()=>cuts.restore())
  // 外から見る面は変えず、館内からだけ外周ガラスの裏面を描かない。
  const back=splitShell(base);if(back){meshes.push(back.mesh);made.push(back.mesh);undo.push(back.restore)}
 }
 if(front&&!front.material.fragmentShader.includes('inside38')){
  const before=front.material.fragmentShader
  front.material.fragmentShader=before.replace('void main(){','void main(){\n  bool inside38=U.x<.5&&!gl_FrontFacing;if(inside38)discard;')
  front.material.needsUpdate=true
  undo.push(()=>{front.material.fragmentShader=before;front.material.needsUpdate=true})
 }
 const parts=buildHall({mobile}),names={shell:'回廊の床と壁',fit:'枠と設備',low:'出口階段と食堂',roof:'屋上',show:'展示',art:'壁画',glass:'ガラスと柵',veil:'屋上のガラス',bar:'ラウンジの家具',stage:'大末ホール'}
 for(const key of ['shell','fit','low','roof','show','bar','stage','art','glass','veil']){
  const m=new T.Mesh(parts[key].geometry(),key==='glass'||key==='veil'?clearMaterial(light):solidMaterial(light,key==='art'?-1:0))
  m.name='P38 '+names[key];m.userData.group=60
  if(key==='glass'||key==='veil')m.renderOrder=3
  meshes.push(m);made.push(m)
 }
 const sheet=printSheet(ring,mobile)
 if(sheet){
  const m=new T.Mesh(sheet.geometry,printMaterial(light,sheet.texture))
  m.name='P38 館内の文字';m.userData.group=60;meshes.push(m);made.push(m);undo.push(()=>sheet.texture.dispose())
 }
 // 屋上とラウンジの外殻は常に描く。館内は近くだけ、家具とホールは見える位置だけ。
 const named=n=>made.find(m=>m.name==='P38 '+n),bar=named(names.bar),stage=named(names.stage)
 const inside=made.filter(m=>!['P38 外周の裏面','P38 屋上','P38 屋上のガラス',bar.name,stage.name].includes(m.name))
 let shown=true,done=false
 return {
  floor:floorAt,
  update(camera){
   // 外からは入口と食堂の開口から見える距離だけ描く。
   const p=camera.position,r=Math.hypot(p.x-CX,p.z-CZ),h=p.y-BASE,near=r<62&&h<18
   if(near!==shown){shown=near;for(const m of inside)m.visible=near}
   bar.visible=near&&(h>9.6||r>30)
   // ホールは踊り場から上の扉口、ホールの中、天窓の真上からだけ見える。
   stage.visible=h<10.9?h>3.2&&r<7.86:r<7.4&&h<18
  },
  dispose(){if(done)return;done=true;for(const f of undo.reverse())f()}
 }
}
// 外周の帯の三角形を、同じ材質を共有する片面描画のメッシュに移す。
function splitShell(base){
 const g=base.geometry,p=g.attributes.position.array,a=g.index.array,keep=[],band=[]
 for(let i=0;i<a.length;i+=3){
  const [A,B,C]=[a[i]*3,a[i+1]*3,a[i+2]*3]
  const ux=p[B]-p[A],uy=p[B+1]-p[A+1],uz=p[B+2]-p[A+2],vx=p[C]-p[A],vy=p[C+1]-p[A+1],vz=p[C+2]-p[A+2]
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.hypot(nx,ny,nz)
  const x=(p[A]+p[B]+p[C])/3-CX,y=(p[A+1]+p[B+1]+p[C+1])/3,z=(p[A+2]+p[B+2]+p[C+2])/3-CZ,r=Math.hypot(x,z)
  const on=len>1e-7&&r>11.55&&r<18&&y>1.9&&y<12.5&&Math.abs(ny)<.35*len&&nx*x+nz*z>.6*len*r
  ;(on?band:keep).push(a[i],a[i+1],a[i+2])
 }
 if(!band.length)return
 const old=g.index,Type=a.constructor
 const geo=new T.BufferGeometry()
 for(const name of Object.keys(g.attributes))geo.setAttribute(name,g.attributes[name])
 geo.setIndex(new T.BufferAttribute(Type.from(band),1));geo.boundingSphere=g.boundingSphere?.clone()??null
 g.setIndex(new T.BufferAttribute(Type.from(keep),1))
 const s=base.material
 const mat=s.isShaderMaterial?new T.ShaderMaterial({defines:{...s.defines},uniforms:s.uniforms,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,vertexColors:s.vertexColors,side:T.FrontSide}):s.clone()
 mat.side=T.FrontSide
 if(s.isShaderMaterial){mat.onBeforeCompile=s.onBeforeCompile;mat.customProgramCacheKey=s.customProgramCacheKey;if(s.defaultAttributeValues)mat.defaultAttributeValues={...s.defaultAttributeValues}}
 const mesh=new T.Mesh(geo,mat);mesh.name='P38 外周の裏面';mesh.userData.group=60
 return {mesh,restore(){g.setIndex(old)}}
}
