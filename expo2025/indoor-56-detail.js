// 交通56　東ゲート北側の車載基地局。駅の側から楽天モバイル、KDDI・au、ソフトバンク、NTTドコモ。
// 見せる姿は2025年7月12日から26日の写真の組。4月と6月だけに写る車、社名、コーンは足さない（indoor-56-plan.js の facts の保留）。
// 来場者は柵と車体の外を通る。床の高さと既存の歩行は変えず、触れる所だけを進入不可で返す。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {S,PLATE,builder,center,nets,netting,paint,place,plate} from './indoor-56-finish.js'
import {Q,body as girth,eyeHeight,floorAt,row,toWorld,toYard,touching} from './indoor-56-plan.js'
export {facts,missingNet,season,stops,zones,toWorld,toYard} from './indoor-56-plan.js'
const {PI,cos,sin,asin,abs,min,max,hypot,ceil}=Math,rad=d=>d*PI/180
// 車輪。軸は車の左右。s は車軸の位置、w は外側の面。
function wheel(b,s,w,side,r,wide){
 const k=S.rubber,t=S.trim
 b.spin([s,r,w],[0,0,side],[[-wide,0],[-wide,r-.05],[-wide+.03,r],[-.03,r],[0,r-.035],[-.004,r*.64],[-.045,r*.58,t],[-.06,r*.3,t],[-.005,r*.24,t],[0,0,t]],k,b.mobile?12:20)
}
// 車輪の上を丸く切った下端。rear から front へ向かう点の列と、切った部分の番号を返す。
function sill(points,arches,y,r,seg){
 const line=[points[0]],cut=new Set()
 for(const s of arches){
  const R=r+.07,a=asin((y-r)/R)
  for(let i=0;i<=seg;i++){const t=PI-a-(PI-2*a)*i/seg;if(i<seg)cut.add(line.length);line.push([s+R*cos(t),r+R*sin(t)])}
 }
 return {line:[...line,...points.slice(1)],edge:i=>cut.has(i)?S.arch:undefined}
}
// 輪郭に沿う窓。side は左右、half(高さ) は車体の半分の幅。
const pane=(b,line,side,half,m,out=.007,into=.02)=>b.prism(line.map(([s,y])=>[s,y,side*(half(y)+out)]),line.map(([s,y])=>[s,y,side*(half(y)-into)]),m)
// 前後の斜めの面に重ねる窓。p と e は側面で見た下端と上端、trim は左右の逃げ。
function screen(b,p,e,half,trim,m,out=.007){
 const l=hypot(e[0]-p[0],e[1]-p[1]),n=[(e[1]-p[1])/l,-(e[0]-p[0])/l],g=(o,q,w)=>[q[0]+n[0]*o,q[1]+n[1]*o,w*(half(q[1])-trim)]
 const f=o=>[g(o,p,-1),g(o,p,1),g(o,e,1),g(o,e,-1)]
 b.prism(f(out),f(-out*3),m)
}
const along=(p,e,t)=>[p[0]+(e[0]-p[0])*t,p[1]+(e[1]-p[1])*t]
// 小型の箱車。前は s の正の側。
function truck(b,f,t){
 const F=t.L/2,R=-F,hw=t.W/2,cw=hw-.035,r=.36,low=.5,belt=1.14,top=t.cabH,back=F-t.cab,axle=F-t.front,rear=F-t.rear,floor=.86
 const half=y=>cw-max(0,y-belt)*.055,seg=b.mobile?5:9
 const u=sill([[back,low],[F-.07,low],[F-.012,.74],[F-.02,belt],[back,belt]],[axle],low,r,seg)
 b.extrude(u.line,half,S.white,u.edge)
 const p=[F-.02,belt],e=[F-.31,top-.13]
 b.extrude([[back,belt],p,e,[F-.45,top-.02],[F-.68,top],[back,top]],half,S.white)
 screen(b,along(p,e,.05),along(p,e,.94),half,.075,S.glass)
 for(const k of [1,-1]){
  pane(b,[[back+.17,belt+.05],[F-.2,belt+.05],[F-.41,top-.22],[F-.5,top-.17],[back+.17,top-.17]],k,half,S.glass)
  for(const s of [back+.1,F-.155])pane(f,[[s,low+.1],[s+.008,low+.1],[s+.008,belt],[s,belt]],k,half,S.seam,.004)
  f.box(back+.17,back+.33,belt-.13,belt-.09,...[k*(cw-.01),k*(cw+.022)].sort((a,c)=>a-c),S.plastic)
  // 後写鏡
  b.rod([F-.2,belt+.1,k*(cw-.02)],[F-.06,belt+.24,k*(cw+.17)],.012,S.plastic,6);b.rod([F-.34,top-.2,k*(cw-.07)],[F-.06,top-.3,k*(cw+.17)],.012,S.plastic,6)
  b.box(F-.085,F-.03,belt+.2,top-.27,k*(cw+.17)-.085,k*(cw+.17)+.085,S.plastic)
  b.box(F-.06,F+.008,.585,.735,k*(cw-.2)-.15,k*(cw-.2)+.15,S.lens);b.box(F-.06,F+.006,.75,.8,k*(cw-.15)-.1,k*(cw-.15)+.1,S.amber)
  wheel(b,axle,k*(cw-.005),k,r,.2);wheel(b,rear,k*(hw-.05),k,r,.43)
 }
 b.box(F-.05,F+.004,.83,1.0,-cw+.32,cw-.32,S.plastic);b.box(F-.3,F+.03,.34,.56,-hw+.01,hw-.01,S.white)
 for(const w of [-.36,.08])f.rod([F-.005,belt+.03,w],[F-.14,belt+.34,w+.3],.008,S.plastic,4)
 // 車台、車軸、燃料の容器、後ろの緩衝と灯り
 for(const w of [-.37,.37])b.box(R+.12,F-.3,.56,.74,w-.04,w+.04,S.chassis)
 for(const s of [axle,rear])b.rod([s,r,-hw+.2],[s,r,hw-.2],.055,S.chassis,8)
 for(const w of [-.37,.37])for(const s of [axle,rear])b.box(s-.28,s+.28,r+.03,.58,w-.035,w+.035,S.chassis)
 b.box(back-1.05,back-.5,.36,.72,.38,hw-.16,S.trim);b.box(back-1.0,back-.55,.4,.72,-hw+.16,-.38,S.chassis)
 b.box(R+.04,R+.12,.4,.52,-hw+.1,hw-.1,S.plastic);for(const w of [-.37,.37])b.box(R+.07,R+.2,.45,.7,w-.05,w+.05,S.chassis)
 for(const k of [1,-1])b.box(R+.02,R+.14,.56,.68,k*(hw-.24)-.17,k*(hw-.24)+.17,S.tail)
 b.box(R+.06,R+.16,.64,.84,-hw+.06,hw-.06,S.chassis)
 // 荷箱。角と上下の縁を別の材で覆う。
 const g=back-.09
 b.box(R,g,floor,t.H,-hw,hw,S.white);b.box(R+.1,g-.1,.72,floor+.01,-.5,.5,S.chassis)
 for(const [y0,y1] of [[floor-.03,floor+.07],[t.H-.055,t.H+.006]])b.box(R-.006,g+.006,y0,y1,-hw-.008,hw+.008,S.trim)
 for(const s of [R,g])for(const w of [-hw,hw])b.box(s-.003+(s===R?0:-.045),s+.003+(s===R?.045:0),floor+.06,t.H-.05,w-.004+(w<0?0:-.045),w+.004+(w<0?.045:0),S.trim)
 // 後ろの観音扉の合わせ目、締め棒、蝶番
 f.box(R-.004,R+.01,floor+.07,t.H-.055,-.006,.006,S.seam)
 for(const w of [-.3,.3]){f.rod([R-.02,floor+.0,w*hw],[R-.02,t.H-.08,w*hw],.013,S.steel,6);for(const y of [floor+.16,(floor+t.H)/2,t.H-.2])f.box(R-.035,R+.006,y-.03,y+.03,w*hw-.05,w*hw+.05,S.steel)}
 for(const k of [1,-1])for(const y of [floor+.3,(floor+t.H)/2+.1,t.H-.3])f.box(R-.014,R+.02,y-.035,y+.035,k*hw-.1*k-.045,k*hw-.1*k+.045,S.steel)
 return {F,R,g,hw,floor,back}
}
// 車体の下の張り出し脚。4本とも車体の幅の中に収める。
function jacks(b,t,{g,R,hw,floor}){
 for(const s of [g-.3,R+.5])for(const k of [1,-1]){
  const w=k*(hw-.13)
  b.box(s-.043,s+.043,.64,.74,...[k*.3,w].sort((a,c)=>a-c),S.chassis);b.box(s-.05,s+.05,.3,floor-.04,w-.05,w+.05,S.chassis)
  b.rod([s,.03,w],[s,.36,w],.032,S.steel,8);b.box(s-.13,s+.13,0,.035,w-.1,w+.1,S.foot)
 }
}
// 段付きの柱。下から上へ細くなる。
function mast(b,f,y0,top,count,r0,r1,m=S.pole){
 const seg=b.mobile?8:12,h=(top-y0)/count,R=i=>r0+(r1-r0)*i/(count-1)
 b.box(-.19,.19,y0-.02,y0+.05,-.19,.19,S.collar)
 for(let i=0;i<count;i++){
  b.rod([0,y0+h*i-(i?.12:0),0],[0,y0+h*(i+1),0],R(i),m,seg)
  if(i<count-1)b.rod([0,y0+h*(i+1)-.075,0],[0,y0+h*(i+1)+.012,0],R(i)+.028,S.collar,seg)
 }
 return y=>R(min(count-1,max(0,Math.floor((y-y0)/h))))
}
// 柱に付く板。[高さの中心, 向き, 前への傾き]。寸法は [横, 高さ, 厚さ]。
function panels(b,f,y0,list,size,reach,radius){
 const bands=[]
 for(const [y,face,tip=4] of list){
  const a=rad(face),d=[sin(a),0,-cos(a)],[w,h,t]=size,o=[d[0]*reach,y,d[2]*reach],{n,u}=b.board(o,size,face,tip,S.board)
  const at=k=>o.map((v,i)=>v+u[i]*k*h-n[i]*(t/2+.02))
  b.beam(at(-.42),at(.42),.09,.05,S.back)
  for(const k of [-.3,.3]){const e=at(k);b.rod([0,e[1],0],e,.02,S.steel,6);if(!bands.some(y=>abs(y-e[1])<.13)){bands.push(e[1]);b.rod([0,e[1]-.05,0],[0,e[1]+.05,0],radius(e[1])+.022,S.collar,8)}}
  // 板の下端から柱へ寄せた細い配線
  const q=at(-.46),c=[d[0]*(radius(y)+.03),y-h*.5-.28,d[2]*(radius(y)+.03)]
  f.pipe([q,[q[0]*.7,q[1]-.13,q[2]*.7],c,[c[0]*.4,c[1]-.06,c[2]*.4]],.011,S.cable,5)
 }
 // 柱に沿わせて下ろす配線の束。留め具で柱へつなぐ。
 const top=max(...list.map(v=>v[0]))-.5,n=ceil((top-y0)/.8),y=i=>y0+(top-y0)*i/n,out=v=>-radius(v+1e-4)-.036
 for(let i=0;i<n;i++){
  f.rod([out(y(i)),y(i),0],[out(i+1<n?y(i+1):y(i)),y(i+1),0],.022,S.cable,6)
  const v=y(i)+.27;f.box(out(y(i))-.03,0,v-.018,v+.018,-.026,.026,S.collar)
 }
}
// 緑の柵。広場の側と左右の3辺。網は別の面で返す。
function fence(b,sheets,{x0,x1,q0,q1,h}){
 for(const [A,B] of [[[x0,q0],[x1,q0]],[[x0,q0],[x0,q1]],[[x1,q0],[x1,q1]]]){
  const l=hypot(B[0]-A[0],B[1]-A[1]),n=ceil(l/1.85),d=[(B[0]-A[0])/l,(B[1]-A[1])/l]
  b.at(A[0],A[1],Math.atan2(d[1],d[0]),()=>{
   for(let i=A[0]===B[0]?1:0;i<=n;i++){
    const s=l*i/n;b.rod([s,.02,0],[s,h,0],.0215,S.green,b.mobile?6:8)
    b.box(s-.11,s+.11,0,.03,-.17,.17,S.foot)
   }
   for(const y of [.1,h*.5,h-.03])b.rod([0,y,0],[l,y,0],.0135,S.green,6)
  })
  sheets.push([A,B,.1,h-.03])
 }
}
// 淡いベージュの固定箱。s は駅の側が正、w は網の側が正。
function shelter(b,f,o){
 const l=(o.x1-o.x0)/2,hw=o.w/2,{y0,y1}=o
 for(const s of [-l+.35,0,l-.35])for(const k of [1,-1])b.box(s-.17,s+.17,0,y0+.01,k*(hw-.2)-.15,k*(hw-.2)+.15,S.foot)
 b.box(-l,l,y0,y1,-hw,hw,S.beige)
 for(const [a,c] of [[y0-.002,y0+.13],[y1-.1,y1+.012]])b.box(-l-.012,l+.012,a,c,-hw-.012,hw+.012,S.beigeEdge)
 for(const s of [-l,l])for(const w of [-hw,hw])b.box(s<0?s-.007:s-.09,s<0?s+.09:s+.007,y0+.12,y1-.09,w<0?w-.007:w-.09,w<0?w+.09:w+.007,S.beigeEdge)
 // 長い面の縦の扉と把手
 const a=-2.25,c=-1.35,face=-hw
 b.box(a,c,y0+.17,y1-.2,face-.02,face+.01,S.beige)
 for(const s of [a,c])b.box(s-.011,s+.011,y0+.15,y1-.18,face-.012,face+.005,S.seam)
 for(const y of [y0+.16,y1-.19])b.box(a,c,y-.011,y+.011,face-.012,face+.005,S.seam)
 b.box(c-.15,c-.09,1.2,1.42,face-.03,face-.015,S.steel);b.box(c-.14,c-.1,1.24,1.38,face-.075,face-.028,S.steel)
 for(const y of [.62,1.45,2.3])f.box(a-.03,a+.03,y-.06,y+.06,face-.03,face-.005,S.steel)
 // 駅の側の端面。上と下の濃い通風口
 for(const [u,v] of [[.5,1.02],[1.95,2.48]]){
  b.box(l-.01,l+.016,u,v,-.62,.62,S.louvre)
  for(const w of [-.62,.62])b.box(l-.01,l+.03,u-.03,v+.03,w-.02,w+.02,S.beigeEdge)
  for(const y of [u,v])b.box(l-.01,l+.03,y-.02,y+.02,-.6,.6,S.beigeEdge)
  const n=b.mobile?5:9;for(let i=0;i<n;i++){const y=u+.03+(v-u-.06)*(i+.5)/n;f.beam([l+.014,y,-.6],[l+.014,y,.6],.022,.012,S.blade)}
 }
}
function van(b,f,t){
 const F=t.L/2,R=-F,hw=t.W/2,r=.33,low=.27,belt=1.02,A=F-.86,B=F-3.4,half=y=>hw-max(0,y-belt)*.13
 const u=sill([[R+.05,low],[F-.07,low],[F,.48],[F-.02,.84],[F-.17,belt],[R,belt],[R,.5]],[B,A],low,r,b.mobile?5:9)
 b.extrude(u.line,half,S.white,u.edge)
 const p=[F-.17,belt],e=[F-.86,1.85]
 b.extrude([[R,belt],p,e,[F-1.15,t.H-.05],[R+.35,t.H],[R+.09,t.H-.08]],half,S.white)
 screen(b,along(p,e,.06),along(p,e,.95),half,.07,S.glass);screen(b,along([R+.09,t.H-.08],[R,belt],.16),along([R+.09,t.H-.08],[R,belt],.94),half,.12,S.glass)
 for(const k of [1,-1]){
  for(const l of [[[F-.52,1.08],[F-1.02,1.69],[F-1.16,1.75],[F-1.58,1.75],[F-1.58,1.08]],[[F-1.68,1.08],[F-1.68,1.75],[F-2.98,1.75],[F-2.98,1.08]],[[F-3.08,1.08],[F-3.08,1.75],[R+.26,1.75],[R+.2,1.08]]])pane(b,l,k,half,S.glass)
  for(const s of [F-1.625,F-3.03])pane(f,[[s,.42],[s+.008,.42],[s+.008,belt],[s,belt]],k,half,S.seam,.004)
  for(const s of [F-1.5,F-1.86])f.box(s-.08,s+.08,.9,.935,...[k*(hw-.01),k*(hw+.024)].sort((a,c)=>a-c),S.plastic)
  b.rod([F-.5,1.14,k*(hw-.05)],[F-.47,1.18,k*(hw+.08)],.014,S.plastic,6);b.box(F-.52,F-.44,1.08,1.3,k*(hw+.12)-.07,k*(hw+.12)+.07,S.plastic)
  b.box(F-.12,F+.012,.64,.8,k*(hw-.24)-.17,k*(hw-.24)+.17,S.lens);b.box(R-.012,R+.06,.66,.98,k*(hw-.1)-.06,k*(hw-.1)+.06,S.tail)
  wheel(b,A,k*(hw-.03),k,r,.19);wheel(b,B,k*(hw-.03),k,r,.19)
 }
 b.box(F-.14,F+.02,.3,.46,-hw+.05,hw-.05,S.plastic);b.box(F-.1,F+.005,.53,.61,-.46,.46,S.plastic)
 b.box(R-.02,R+.12,.3,.48,-hw+.05,hw-.05,S.plastic)
 b.box(R+.3,F-.3,.24,.4,-.6,.6,S.chassis);for(const s of [A,B])b.rod([s,r,-hw+.16],[s,r,hw-.16],.045,S.chassis,8)
}
// 列の全部を積む。main は常に出す物、fine は近くだけで見える細部。検査もこの関数をそのまま使う。
export function build(mobile=false){
 const b=builder(mobile),f=builder(mobile),sheets=[]
 const at=(x,q,turn,fn)=>b.at(x,q,turn,()=>f.at(x,q,turn,fn)),by=(n,fn)=>b.by(n,()=>f.by(n,fn)),turn=d=>d>0?0:PI
 const {docomo:D,softbank:B,au:A,rakuten:K}=row
 // ドコモ。固定箱は SoftBank 寄り、左向きの箱車は国旗寄り。
 by('ドコモの緑柵',()=>fence(b,sheets,D.fence))
 by('ドコモの固定箱',()=>at((D.shelter.x0+D.shelter.x1)/2,D.shelter.q,0,()=>shelter(b,f,D.shelter)))
 by('ドコモの柱と薄い板',()=>at(D.mast.x,D.mast.q,0,()=>{const r=mast(b,f,D.shelter.y1+.01,D.mast.top,6,.115,.045);panels(b,f,D.shelter.y1+.01,D.panels,[.42,.78,.055],.34,r)}))
 by('ドコモの蓋付きの箱と配線',()=>at(D.lidded.x,D.lidded.q,0,()=>{
  const {l,w,h}=D.lidded,wall=D.shelter.x1-D.lidded.x
  b.box(-l/2,l/2,0,h-.05,-w/2,w/2,S.box);b.box(-l/2-.02,l/2+.02,h-.055,h,-w/2-.02,w/2+.02,S.lid)
  for(const q of [-.12,.02,.15])b.pipe([[wall-.02,.44,q],[wall+.05,.42,q],[wall+.07,.3,q],[-l/2+.03,.22,q]],.017,S.cable,b.mobile?5:7)
 }))
 by('ドコモの箱車',()=>at(D.truck.x,Q,turn(D.truck.dir),()=>{
  const g=truck(b,f,D.truck),y=D.truck.cabH,s=g.back+.42
  for(const w of [-.36,.36])b.box(s-.04,s+.04,y-.01,y+.07,w-.03,w+.03,S.plastic)
  b.box(s-.07,s+.07,y+.06,y+.29,-.5,.5,S.red)
  b.box(g.back+.1,g.back+.28,y-.01,y+.05,-.09,.09,S.plastic);b.spin([g.back+.19,y+.045,0],[0,1,0],[[0,0],[0,.075],[.1,.07],[.15,.045],[.165,0]],S.beacon,mobile?8:14)
 }))
 // ソフトバンク。網の中に低い箱と窓のある車。
 by('ソフトバンクの緑の網',()=>fence(b,sheets,B.fence))
 by('ソフトバンクの低い箱',()=>at((B.low.x0+B.low.x1)/2,B.low.q,0,()=>{
  const l=(B.low.x1-B.low.x0)/2,w=B.low.w/2,h=B.low.h
  for(const q of [-w+.16,w-.16])b.box(-l+.05,l-.05,0,.11,q-.06,q+.06,S.chassis)
  b.box(-l,l,.1,h-.05,-w,w,S.box);b.box(-l-.02,l+.02,h-.055,h,-w-.02,w+.02,S.lid)
  for(const s of [-l/3,l/3])for(const k of [1,-1])f.box(s-.005,s+.005,.16,h-.1,...[k*(w-.01),k*(w+.004)].sort((a,c)=>a-c),S.seam)
 }))
 by('ソフトバンクの窓のある車',()=>{
  at(B.van.x,Q,turn(B.van.dir),()=>van(b,f,B.van))
  for(const [x,list] of B.groups)at(x,Q,0,()=>{
   for(const s of [-.16,.16])b.box(s-.025,s+.025,B.van.H-.06,B.van.H+.07,-.62,.62,S.steel)
   b.box(-.2,.2,B.van.H+.06,B.van.H+.1,-.2,.2,S.steel)
   const r=mast(b,f,B.van.H+.1,4.1,2,.045,.035);panels(b,f,B.van.H+.1,list,[.3,.95,.11],.36,r)
  })
 })
 // au。箱の背が向き合う。
 by('auの2台',()=>{for(const t of [A.low,A.tall])at(t.x,Q,turn(t.dir),()=>{const g=truck(b,f,t);by('張り出し脚',()=>jacks(b,t,g))})})
 by('auの板',()=>{for(const m of A.masts)at(m.x,Q,0,()=>{const y=A[m.on].H+.006,r=mast(b,f,y,m.top,m.on==='low'?4:6,m.on==='low'?.075:.1,.04);panels(b,f,y,m.panels,[.3,1.15,.12],.36,r)})})
 // 楽天
 by('楽天の箱車',()=>at(K.truck.x,Q,turn(K.truck.dir),()=>{const g=truck(b,f,K.truck);by('張り出し脚',()=>jacks(b,K.truck,g))}))
 by('楽天の屋根の機材',()=>{
  const o=K.rack,l=(o.x1-o.x0)/2
  at((o.x0+o.x1)/2,o.q,0,()=>{
   for(const s of [-l+.2,0,l-.2])b.box(s-.04,s+.04,o.y-.01,o.y+.1,-o.w/2+.02,o.w/2-.02,S.steel)
   b.box(-l,l,o.y+.09,o.y+.09+o.h,-o.w/2,o.w/2,S.black)
   for(const s of [-l/2,0,l/2])f.box(s-.006,s+.006,o.y+.12,o.y+.06+o.h,-o.w/2-.004,-o.w/2+.01,S.seam)
  })
  at(K.mast.x,Q+.4,0,()=>{const r=mast(b,f,K.truck.H+.006,K.mast.top,5,.09,.04);panels(b,f,K.truck.H+.006,K.mast.panels,[.32,1.2,.12],.38,r)})
 })
 return {main:b,fine:f,sheets}
}
function ground(){
 const put=contacts(new T.Group()),[X0,Z0]=toWorld(...center),angle=Math.atan2(.63085,-.77591)
 const shade=(x,q,l,w,k,r)=>{const [X,Z]=toWorld(x,q);put(X-X0,Z-Z0,l,w,k,angle,.006,r)}
 const {docomo:D,softbank:B,au:A,rakuten:K}=row
 for(const t of [D.truck,A.low,A.tall,K.truck,B.van]){
  shade(t.x,Q,t.L-.3,t.W-.2,.6,.4)
  const F=t.L/2,pair=t.cab?[F-t.front,F-t.rear]:[F-.86,F-3.4];for(const s of pair)for(const k of [1,-1])shade(t.x+t.dir*s,Q+k*(t.W/2-.16),.22,.2,.5,.1)
 }
 const s=D.shelter;shade((s.x0+s.x1)/2,s.q,s.x1-s.x0-.1,s.w-.1,.66,.34)
 const o=D.lidded;shade(o.x,o.q,o.l,o.w,.5,.14)
 shade((B.low.x0+B.low.x1)/2,B.low.q,B.low.x1-B.low.x0,B.low.w,.58,.26)
 return put.add()
}
export function installHall({meshes,light,mobile=false}){
 const made=build(mobile),coat=paint(light),mesh=netting(light),sign=plate(light,mobile),list=[]
 const add=(m,name,order=0)=>{m.name='東ゲート北側の車載基地局 '+name;m.renderOrder=order;m.userData.group=0;list.push(place(m));return m}
 add(new T.Mesh(made.main.geometry(),coat),'車両と柱')
 const fine=add(new T.Mesh(made.fine.geometry(),coat),'細部')
 const net=add(new T.Mesh(nets(made.sheets),mesh),'緑の網',3)
 // 固定箱の長い面の標記。広場から見て左上。
 const s=row.docomo.shelter,[w,h]=[PLATE.w,PLATE.h],x=s.x1-1.25,q=s.q-s.w/2-.012,g=new T.BufferGeometry(),[X0,Z0]=toWorld(...center),P=[]
 for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [X,Z]=toWorld(x-i*w/2,q);P.push(X-X0,2.1+j*h/2,Z-Z0)}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Array(4).fill([-.63085,0,.77591]).flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeBoundingSphere()
 const label=add(new T.Mesh(g,sign),'docomo の標記'),foot=add(ground(),'足元の影',-7)
 meshes.push(...list)
 const reach=mobile?40:75
 let closed=false,caught=null,first=true
 function update(camera){
  if(closed)return
  const p=camera.position??camera,[a,c]=toYard(p.x,p.z),d=hypot(max(2.6-a,0,a-56.4),max(162-c,0,c-166.1),p.y-min(max(p.y,0),10))
  // 読み込む前に車のある所へ立っていたときだけ、外へ出るまで周りを通す。
  if(first||caught){const on=abs(p.y-eyeHeight)<.6&&touching(a,c,girth-.02);caught=on?[a,c]:null;first=false}
  fine.visible=label.visible=d<reach;foot.visible=d<80;net.visible=d<(mobile?110:220)
 }
 return {
  list,update,
  floor(X,Z,eye){const v=floorAt(X,Z,eye);if(v===false&&caught){const [a,c]=toYard(X,Z);if(hypot(a-caught[0],c-caught[1])<1)return}return v},
  dispose(){
   if(closed)return
   closed=true;for(const m of list){m.visible=false;m.geometry.dispose();m.material.dispose();m.dispose?.()}
  }
 }
}
