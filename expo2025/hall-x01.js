// X01 Better Co-Being。いのちの森に開いた展示の順路だけを作る。壁や天井で閉じない。
// 格子の雲・受付の庇・階段の手摺・柱・樹木は co-cloud.js などの既設を使い、ここでは触らない。
import {Kit,random,smooth,tone,walk} from './hall-x01-kit.js'
import {Clear,gems,mist,solid} from './hall-x01-art.js'
import {ball,booth,camera,chairs,counters,doors,floods,gravel,hillLevels,inside,masts,paving,pillars,reception,seats,slope,stairs,table,toLine,trails,walker} from './hall-x01-plan.js'
const white=tone(0xe9e8e3),steel=tone(0xb9bebf),black=tone(0x17181a),iron=tone(0x2a2422),soil=[.66,.545,.40]
const HILL=1373

// 既設の面のうち、この館の返却所の壁と球だけを差し替える。糸は下端の高さだけを変える。
function prepare(base){
 const g=base.geometry,a=g.attributes.position,p=a.array,index=g.index.array,dy=base.position.y
 const thread=new Map(),all=new Set()
 let wall=0,globe=0
 const limit=Array.isArray(base.material)?g.groups[0].count:index.length
 for(let i=0;i<limit;i+=3){
  const v=[index[i]*3,index[i+1]*3,index[i+2]*3],x=(p[v[0]]+p[v[1]]+p[v[2]])/3,z=(p[v[0]+2]+p[v[1]+2]+p[v[2]+2])/3
  const ys=v.map(k=>p[k+1]+dy),lo=Math.min(...ys),hi=Math.max(...ys)
  if(x>18.4&&x<23.9&&z>-47.4&&z<-43.2&&lo<.05&&hi>2.2&&hi<2.45){index[i+1]=index[i+2]=index[i];wall++;continue}
  if(v.every(k=>Math.abs(Math.hypot(p[k]-ball[0],p[k+1]+dy-ball[1],p[k+2]-ball[2])-1)<.03)){index[i+1]=index[i+2]=index[i];globe++;continue}
  if(lo>3.28&&x>27.6&&x<35.8&&z>2.95&&z<9.55&&v.every(k=>Math.hypot(p[k]-x,p[k+2]-z)<.012))for(const k of v)all.add(k)
 }
 g.index.needsUpdate=true
 // 糸は中心が最も長く、外は頭の上で切り揃う。机と椅子の周りだけ床近くまで届く。
 const grid=new Map(),roll=random(16701),find=(x,z)=>{
  const i=Math.floor(x/.04),j=Math.floor(z/.04)
  for(let u=-1;u<2;u++)for(let w=-1;w<2;w++)for(const t of grid.get(i+u+(j+w)*4096)||[])if(Math.hypot(t.x-x,t.z-z)<.017)return t
  const t={x,z},k=i+j*4096
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(t)
  const r=Math.hypot((x-table[0])/4.1,(z-table[1])/3.3),q=roll()
  const edge=5.18+.62*Math.min(1,r*r)
  const long=.30*Math.exp(-r*r*5)+.10
  t.y=q<long*.55?3.12+roll()*.3:q<long?3.75+roll()*.9:edge+(roll()-.35)*.62
  t.at=[]
  thread.set(t,1)
  return t
 }
 for(const k of all){
  const t=find(p[k],p[k+2]);t.at.push(k)
  if(p[k+1]+dy<3.31)p[k+1]=t.y-dy
 }
 // 既設は10mm角の棒。会期写真の毛糸に合わせ、中心を保って5mm角へ細める。
 for(const t of thread.keys()){
  const xs=t.at.map(k=>p[k]),zs=t.at.map(k=>p[k+2]),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
  for(const k of t.at){p[k]=x+(p[k]-x)*.5;p[k+2]=z+(p[k+2]-z)*.5}
  t.x=x;t.z=z
 }
 a.needsUpdate=true
 return {wall,globe,threads:[...thread.keys()]}
}

function seating(k,level){
 for(const [x,z,yaw] of chairs){
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c]
  for(const u of [-.17,.17])for(const v of [-.15,.17])k.pipe(at(u*1.35,.0,v*1.4),at(u*.7,.43,v*.7),.012,tone(0xa9814f),5)
  // 黒い布を掛けた一体の座。背側を高く、前縁を低くする。
  const rim=Array.from({length:14},(_,i)=>{const t=i*Math.PI/7,back=(1-Math.sin(t))/2;return at(.31*Math.cos(t),.52+.31*back**1.4,.27*Math.sin(t)*(1+.12*back)-.03)})
  const low=Array.from({length:14},(_,i)=>{const t=i*Math.PI/7;return at(.17*Math.cos(t),.41,.16*Math.sin(t))})
  for(let i=0;i<14;i++){const j=(i+1)%14;k.face([low[i],low[j],rim[j],rim[i]],black);k.face([low[i],rim[i],at(0,.47,.02)],tone(0x202124));k.face([rim[i],rim[j],at(0,.47,.02)],tone(0x202124))}
 }
 // 斜めに並ぶ二つ目の受付台。手前の案内面は文字を読める資料がなく、枠だけにした。
 k.box(8.98,.49,-13.28,1.5,.98,.56,tone(0xd2d2cb),-.32)
 k.box(8.98,1.0,-13.28,1.56,.05,.62,tone(0xb0b5b3),-.32)
 k.box(7.02,.62,-12.655,.3,.62,.008,white)
 // エコーブを並べた浅い盆。1組15人分。
 k.box(8.95,1.04,-13.26,.98,.03,.4,tone(0x4c4f52),-.32)
 for(let i=0;i<15;i++){
  const u=(i%5-2)*.18,v=(Math.floor(i/5)-1)*.115,c=Math.cos(-.32),s=Math.sin(-.32)
  k.ellipsoid(8.95+u*c+v*s,1.085,-13.26-u*s+v*c,.055,.032,.04,[1,1,1],[6,0],10,6)
 }
 // 入口の白い自立板。円い標章と館名のみ、映像で確認できた範囲。
 stand(k,4.55,-9.1,-Math.PI/2-.25,false)
}
function stand(k,x,z,yaw,exit){
 const u=[Math.cos(yaw),0,-Math.sin(yaw)],n=[Math.sin(yaw),0,Math.cos(yaw)],v=[0,1,0]
 const at=(a,y,h=.034)=>[x+u[0]*a+n[0]*h,y,z+u[2]*a+n[2]*h]
 k.box(x,.82,z,.46,1.56,.06,white,yaw);k.box(x,.025,z,.52,.05,.36,white,yaw)
 const green=[.035,.32,.105],red=[.48,.035,.055],ink=tone(0x35383a)
 for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/12,c=t=>[.12+.4*Math.max(0,Math.cos(t-2.2)),.24+.36*Math.max(0,Math.cos(t-.3)),.30+.45*Math.max(0,Math.cos(t+1.6))]
  k.face([at(0,1.49),at(.03*Math.cos(a),1.49+.03*Math.sin(a)),at(.03*Math.cos(b),1.49+.03*Math.sin(b))],[[.24,.28,.36],c(a),c(b)])}
 k.text('Better Co-Being',at(0,1.415),u,v,.031,.13,ink,undefined,0,.5)
 if(!exit)return
 const plate=(y,h,w,c,d=.033)=>k.face([at(-w,y-h,d),at(w,y-h,d),at(w,y+h,d),at(-w,y+h,d)],c)
 plate(1.235,.043,.145,green);plate(.92,.145,.165,tone(0xdcdcdd),.032);plate(.96,.043,.145,red)
 k.text('出口',at(0,1.21,.036),u,v,.052,.09,white,undefined,0,.5)
 k.text('Exit',at(0,1.105),u,v,.05,.125,green,undefined,0,.5)
 k.text('進入禁止',at(0,.935,.036),u,v,.05,.075,white,undefined,0,.5)
 k.text('No Entry',at(0,.835),u,v,.048,.125,red,undefined,0,.5)
}

function hillside(k,level){
 const y=(x,z)=>level(x,z)??0
 // 舗装の輪郭に沿う手摺。階段と坂の口は開ける。高さは既設の階段と同じ826mm。
 const at=(x,z)=>paving.findIndex(p=>p[0]===x&&p[1]===z)
 const run=(a,b)=>{const o=[];for(let i=at(...a);;i=(i+1)%paving.length){o.push(paving[i]);if(i===at(...b))break}return o}
 const sides=[run([24.05,3.32],[23.12,-14.2]),run([25.08,-11.98],[31.32,.02]),run([31.32,.27],[25.52,2.05])]
 const orient=paving.reduce((s,p,i)=>{const q=paving[(i+1)%paving.length];return s+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1
 for(const line of sides){
  const out=line.map((p,i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
   return [p[0]+orient*dz/l*.08,p[1]-orient*dx/l*.08]
  })
  const posts=walk(out,1.2,.1,.1).filter(p=>!pillars.some(([a,b])=>Math.hypot(p.x-a,p.z-b)<.2)),fine=walk(out,.5,.1,.1)
  const foot=p=>Math.max(y(p.x,p.z),y(p.x-orient*p.dz*.16,p.z+orient*p.dx*.16))
  k.rail(fine.map(p=>[p.x,foot(p)+.826,p.z]),.024,tone(0xc6cbcb))
  k.rail(fine.map(p=>[p.x,foot(p)+.43,p.z]),.011,tone(0xb7bdbd),4)
  for(const p of posts)k.pipe([p.x,foot(p)-.3,p.z],[p.x,foot(p)+.826,p.z],.016,tone(0xbfc4c4),6,undefined,.016,false)
 }
 // 階段上端と坂の踊り場にある点状の警告板。坂の前後2枚組は映像で確認、位置は推定。
 const plate=(x,z,dx,dz,w=1.35)=>{
  const q=(u,v)=>{const a=x+dx*v-dz*u,b=z+dz*v+dx*u;return [a,y(a,b)+.012,b]}
  for(let i=0;i<6;i++){const u0=-w/2+w*i/6,u1=u0+w/6;k.face([q(u0,-.15),q(u1,-.15),q(u1,.15),q(u0,.15)],tone(0xacafad),[12,0])}
 }
 plate(24.95,3.12,.57,.82,1.5)
 const steps=walk(smooth(slope),.5)
 for(const s of [3.6,9.2,10.6,19.8,21.2,33.4]){const p=steps[Math.min(steps.length-1,Math.round(s/.5))];plate(p.x,p.z,p.dx,p.dz)}
 // Counter Voice Network。33台の音源を坂の両脇へ、丘上を1として番号順に置く。
 // 「30 / 33」の札と円筒は写真で確認。各台の間隔と左右の別は推定。
 const line=walk(smooth(slope),.1),speakers=[]
 for(let i=0;i<33;i++){
  const p=line[Math.round((.045+.93*i/32)*(line.length-1))]
  for(const side of i%2?[1,-1]:[-1,1]){
   const w=1.36+.22*((i*7)%5)/4,x=p.x-p.dz*side*w,z=p.z+p.dx*side*w
   if(inside(x,z,paving)||toLine(x,z,stairs)<1.15||pillars.some(([a,b])=>Math.hypot(a-x,b-z)<.35))continue
   speakers.push({i,x,z,fx:p.dz*side,fz:-p.dx*side});break
  }
 }
 for(const {i,x,z,fx,fz} of speakers){
  const h=y(x,z),face=[fx*.62,.785,fz*.62],c=[x,h+.21,z],o=(d,s=0)=>c.map((v,j)=>v+face[j]*d+[-fz,0,fx][j]*s)
  k.pipe([x,h-.1,z],[x,h+.17,z],.016,black,6)
  k.pipe(o(-.055),o(.045),.074,tone(0x1c1d1f),16,undefined,.08)
  k.pipe(o(.045),o(.052),.08,tone(0x2c2d2f),16,undefined,.073)
  k.pipe(o(.046),o(.047),.071,tone(0x0f1011),16)
  // 札。ベージュの板に「番号 / 33」。
  const u=[-fz,0,fx].map(v=>-v),v=[-fx*.5,.866,-fz*.5],b=[x+fx*.17,h+.06,z+fz*.17],n=[fx*.866,.5,fz*.866]
  const q=(a,e,d=0)=>b.map((w,j)=>w+u[j]*a+v[j]*e+n[j]*d)
  k.face([q(-.056,0),q(.056,0),q(.056,.062),q(-.056,.062)],tone(0xcfc3ad));k.face([q(.056,0,-.004),q(-.056,0,-.004),q(-.056,.062,-.004),q(.056,.062,-.004)],tone(0xb5aa95))
  k.pipe(q(0,-.07,-.006),q(0,.01,-.006),.006,tone(0xb5aa95),4)
  k.text(i+1+' / 33',q(0,.019,.002),u,v,.024,.16,tone(0x26221e),undefined,0,.5)
 }
 // 坂の足元灯。黒褐色の円筒に銀の天面。
 for(let i=2;i<33;i+=5){
  const s=speakers[i];if(!s)continue
  const x=s.x+s.fx*.1-s.fz*.62,z=s.z+s.fz*.1+s.fx*.62
  if(inside(x,z,paving))continue
  const h=y(x,z);k.pipe([x,h-.1,z],[x,h+.2,z],.066,tone(0x3a332c),14);k.pipe([x,h+.2,z],[x,h+.215,z],.06,tone(0x222120),14);k.pipe([x,h+.215,z],[x,h+.262,z],.066,tone(0xaeb0b0),14)
 }
 return speakers.length
}

function wordsHill(k,clear,level,threads,mobile){
 const h=level(table[0],table[1])??3.04
 // 誰もいない机と椅子。丸鋼を3本ずつ添えた輪郭だけの形。寸法は写真の比率から。
 const frame=(x,z,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw);return (u,y,v)=>[x+u*c+v*s,h+y,z-u*s+v*c]}
 const bar=(a,b)=>k.pipe(a,b,.0055,iron,4)
 const jig=random(77),j=()=>(jig()-.5)*.014
 {
  const q=frame(...table),W=.75,D=.4,H=.74
  for(const y of [H,H-.035,H-.085])for(const v of [-D,D])bar(q(-W-.03,y+j(),v+j()),q(W+.03,y+j(),v+j()))
  for(const y of [H-.012,H-.05,H-.1])for(const u of [-W,W])bar(q(u+j(),y,-D-.03),q(u+j(),y,D+.03))
  for(const u of [-.25,.25])for(const y of [H-.006,H-.07])bar(q(u+j(),y,-D),q(u+j(),y,D))
  for(const v of [-.14,.13])bar(q(-W,H-.02,v),q(W,H-.02,v))
  for(const u of [-W,W])for(const v of [-D,D])for(const [a,b] of [[0,0],[-.035*Math.sign(u),0],[0,-.035*Math.sign(v)]])bar(q(u+a,0,v+b),q(u+a+j(),H,v+b+j()))
  for(const v of [-D,D])for(const u of [-.25,.25])bar(q(u,H-.1,v),q(u+j(),H,v))
 }
 for(const s of seats){
  const q=frame(...s),W=.21
  for(const y of [.44,.415])for(const [a,b] of [[[-W,-W],[W,-W]],[[W,-W],[W,W]],[[W,W],[-W,W]],[[-W,W],[-W,-W]]])bar(q(a[0]+j(),y,a[1]),q(b[0]+j(),y,b[1]))
  for(const v of [-.08,.05])bar(q(-W,.43,v),q(W,.43,v))
  for(const u of [-W,W])for(const d of [0,.024]){bar(q(u-d*Math.sign(u),0,W),q(u-d*Math.sign(u),.44,W));bar(q(u-d*Math.sign(u),0,-W),q(u-d*Math.sign(u),.88,-W-.05))}
  for(const y of [.6,.74,.86,.88])bar(q(-W,y,-W-.03),q(W,y+j(),-W-.03))
  for(const y of [.18,.3])bar(q(-W,y,-W),q(W,y,-W))
 }
 // 机の下の2灯と、丘の縁から糸を照らす黒い投光器。
 const spot=(x,z,yaw)=>{
  const y=level(x,z)??h,d=[Math.sin(yaw)*.55,.835,Math.cos(yaw)*.55],o=e=>[x+d[0]*e,y+.13+d[1]*e,z+d[2]*e]
  k.pipe([x,y,z],[x,y+.09,z],.05,black,8);k.pipe(o(-.07),o(.1),.075,black,14,undefined,.085);k.pipe(o(.1),o(.103),.074,[.96,.88,.78],14,[10,0])
 }
 {const q=frame(...table);for(const [u,v] of [[-.42,.05],[.5,-.12]]){const p=q(u,0,v);spot(p[0],p[2],table[2])}}
 for(const [x,z] of [[27.2,8.8],[26.9,4.6],[30.4,11.4],[34.8,10],[37.6,8.4],[37.9,3.2],[34.6,-1.4]])spot(x,z,Math.atan2(table[0]-x,table[1]-z))
 // 透明な文字。形と大きさは写真、個々の位置は糸に沿わせた推定。
 const roll=random(2025),ink=new Kit(),chars=[...'ansetdophvucr8','की']
 const near=threads.map(t=>({...t,r:Math.hypot(t.x-table[0],t.z-table[1])})).filter(t=>t.r<2.9).sort((a,b)=>a.r-b.r)
 for(let i=0;i<132;i++){
  const t=near[Math.floor(Math.pow(roll(),1.25)*near.length)],c=chars[Math.floor(roll()*chars.length)]
  const yaw=roll()*6.283,lean=(roll()-.5)*.7,size=.15+.13*roll(),y0=Math.max(4.55,t.y+.05)+Math.pow(roll(),1.15)*2.6
  const u=[Math.cos(yaw)*Math.cos(lean),Math.sin(lean),-Math.sin(yaw)*Math.cos(lean)],v=[-Math.cos(yaw)*Math.sin(lean),Math.cos(lean),Math.sin(yaw)*Math.sin(lean)]
  ink.text(c,[t.x,Math.min(7.35,y0),t.z],u,v,size,.19,[1,1,1],undefined,.006,.5)
 }
 clear.kit(ink,1)
 // 既設の糸の間を埋める細い毛糸。隣の糸から4〜9cm離し、下端は隣とほぼ揃える。
 const yarn=random(4117)
 for(let i=0;i<(mobile?1500:3000);i++){
  const t=threads[Math.floor(yarn()*threads.length)],a=yarn()*6.283,d=.04+.05*yarn(),x=t.x+d*Math.cos(a),z=t.z+d*Math.sin(a)
  clear.yarn(x,z,t.y+(yarn()-.3)*.5,7.75,.0022,[.70+.14*yarn(),.022+.02*yarn(),.05+.03*yarn()])
 }
 // 天蓋の下端に張った六角の赤い網と、糸の出どころ。
 clear.face([[27.45,7.752,2.85],[35.95,7.752,2.85],[35.95,7.752,9.65],[27.45,7.752,9.65]],3,[1,1,1])
}

function resonance(k,clear,mobile){
 k.area(smooth(gravel,true,3),.026,[.83,.825,.80],7)
 // 砂利の中と縁の草。4月は小さく、10月は人の膝ほどに伸びていた。ここでは夏以降の姿。
 const roll=random(311)
 const tuft=(x,z,h,r,n,c0,c1)=>{
  for(let i=0;i<n;i++){
   const a=roll()*6.283,l=h*(.6+.5*roll()),o=r*roll(),b=[x+Math.cos(a)*o*.5,.02,z+Math.sin(a)*o*.5],out=l*(.25+.55*roll())
   const m=[b[0]+Math.cos(a)*out*.38,l*.68,b[2]+Math.sin(a)*out*.38],e=[b[0]+Math.cos(a)*out,l*(.75+.2*roll()),b[2]+Math.sin(a)*out],w=.0045+.003*roll(),s=[-Math.sin(a)*w,0,Math.cos(a)*w],t=roll(),c=c0.map((v,j)=>v+(c1[j]-v)*t)
   k.face([b.map((v,j)=>v-s[j]),b.map((v,j)=>v+s[j]),m.map((v,j)=>v+s[j]*.8),m.map((v,j)=>v-s[j]*.8)],c,[[9,.1],[9,.1],[9,.75],[9,.75]])
   k.face([m.map((v,j)=>v-s[j]*.8),m.map((v,j)=>v+s[j]*.8),e],c,[[9,.75],[9,.75],[9,1]])
  }
 }
 const deep=[.13,.30,.075],lime=[.42,.55,.13],n=mobile?26:46
 for(let i=0;i<(mobile?44:74);i++){const a=roll()*6.283,q=Math.sqrt(roll()),x=22.1+1.75*q*Math.cos(a),z=-21.05+1.0*q*Math.sin(a);if(inside(x,z,gravel))continue;tuft(x,z,z>-20.7?.42:.58,.16,n,deep,z>-20.7?lime:[.24,.42,.1])}
 for(const [x,z,h] of [[20,-23,.38],[20.35,-22.15,.42],[16.35,-20.7,.4],[15.9,-21.3,.34],[23.9,-29.9,.5],[24.2,-30.3,.45],[16.9,-26.3,.5],[16.4,-27.2,.52]])tuft(x,z,h,.2,n*2,deep,[.27,.45,.11])
 // 球の足元の草。
 for(let i=0;i<16;i++){const a=i*.3927;tuft(ball[0]+Math.cos(a)*(.34+.2*(i%3)),ball[2]+Math.sin(a)*(.34+.2*(i%3)),.3,.16,n>>1,deep,lime)}
 // 砂利に置く角形投光器。放熱の桟を背に持つ。
 for(const [x,z] of floods){
  const yaw=Math.atan2(20.5-x,-26.5-z),c=Math.cos(yaw),s=Math.sin(yaw),at=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c]
  k.box(x,.05,z,.36,.05,.24,tone(0x44474a),yaw)
  for(const u of [-.17,.17])k.pipe(at(u,.06,0),at(u,.24,0),.012,tone(0x303336),5)
  const f=(u,v,d)=>at(u,.24+v*.8+d*.6,-v*.6+d*.8),W=.165,H=.13
  const F=[f(-W,-H,.05),f(W,-H,.05),f(W,H,.05),f(-W,H,.05)],B=[f(-W,-H,-.05),f(W,-H,-.05),f(W,H,-.05),f(-W,H,-.05)]
  k.face([...B].reverse(),tone(0x555a5e));for(let i=0;i<4;i++)k.face([B[i],B[(i+1)%4],F[(i+1)%4],F[i]],tone(0x555a5e));k.face(F,tone(0x6b7074))
  k.face([f(-W+.02,-H+.02,.052),f(W-.02,-H+.02,.052),f(W-.02,H-.02,.052),f(-W+.02,H-.02,.052)],[.92,.93,.96],[10,0])
  for(let i=-3;i<4;i++)k.face([f(i*.045,-H+.02,-.05),f(i*.045,H-.02,-.05),f(i*.045,H-.02,-.085),f(i*.045,-H+.02,-.085)],tone(0x2f3235))
 }
 // 柱に添う灯具の支柱。首振り灯・3連の丸い灯・制御箱の並びは dQMD55REkkk 78秒。
 for(const [x,z,yaw] of masts){
  const d=[Math.sin(yaw),Math.cos(yaw)],o=(e,y,s=0)=>[x+d[0]*e-d[1]*s,y,z+d[1]*e+d[0]*s]
  k.box(x,3.3,z,.1,6.6,.1,tone(0xa9adae),yaw,[13,0])
  for(const [y,w,h] of [[5.95,.14,.1],[5.6,.13,.12],[4.55,.13,.11],[4.2,.17,.15],[2.95,.08,.07],[2.7,.08,.07]]){const q=o(.09,y);k.box(q[0],y,q[2],w,h,.09,tone(0x8e9394),yaw)}
  k.box(...o(.17,5.12),.26,.1,.2,tone(0x1b1c1e),yaw);k.pipe(o(.17,5.0,-.02),o(.62,4.86),.1,tone(0x141517),12,undefined,.085);k.pipe(o(.62,4.86),o(.64,4.853),.062,[.86,.84,1],12,[10,0])
  for(const [y,r] of [[3.75,.085],[3.42,.085],[3.1,.05],[2.4,.05]]){k.pipe(o(.06,y),o(.24,y-.04),r,tone(0x1b1c1e),12);k.pipe(o(.24,y-.04),o(.245,y-.041),r*.82,[.8,.8,.95],12,[10,0])}
  k.pipe(o(.055,.05,.045),o(.055,6.4,.045),.009,tone(0x1b1c1e),4)
 }
 // 白い支柱の監視カメラ。
 {const [x,z]=camera;k.pipe([x,0,z],[x,3.05,z],.05,white,10);k.box(x,2.72,z+.12,.16,.22,.12,white);k.pipe([x,2.98,z],[x+.3,2.98,z],.025,white,8);k.pipe([x+.3,3.0,z],[x+.3,2.84,z],.07,white,12);k.ellipsoid(x+.3,2.83,z,.056,.056,.056,black,undefined,12,6,.5,1)}
 // 約400本の吊り線と約15000個の水晶（協会発表）。800mm格子の交点に吊り、園路と中央の立ち位置を空ける。
 const field=[[12.6,-20.1],[15.5,-18.9],[18.6,-18.6],[24.4,-19.6],[27.4,-22.6],[28.2,-26],[27.2,-29.6],[25.6,-32.4],[23.6,-34.6],[18.6,-35],[15.4,-33.2],[14.2,-29],[11.9,-25.2]]
 const lane=[[19.7,-18],[19.5,-20.6],[19.8,-24],[20.8,-27.2],[23,-30.3],[26,-33]],nodes=[]
 for(let u=6;u<56;u++)for(let v=-52;v<-8;v++){
  const half=(u+v)&1,x=5.17+.79998*(u*.5+3)+.005672*(v*.5),z=-14.37-.005672*(u*.5+3)+.79998*(v*.5)
  if(half||!inside(x,z,field)||toLine(x,z,lane)<.78||Math.hypot(x-20,z+25.4)<1.15||pillars.some(([a,b])=>Math.hypot(a-x,b-z)<.3))continue
  if(roll()<.27)continue
  nodes.push([x,z])
 }
 const list=[],clearTint=[.96,.98,1],coats=[[.80,.50,1],[.42,.86,1],[1,.62,.40],[.55,1,.80],[1,.56,.78]]
 const each=Math.ceil(15000/nodes.length)
 for(const [x,z] of nodes){
  clear.wire(x,z,.03,7.775,.0009)
  let y=.22+roll()*.25
  for(let i=0;i<each;i++){
   const q=roll(),coated=roll()<.12
   const e={x,z,spin:roll()*6.283,flat:1,tint:coated?coats[Math.floor(roll()*coats.length)]:clearTint,coat:coated?.55+.35*roll():.05}
   if(q<.50){e.r=.007+.006*roll();e.up=e.down=e.r*(.7+.4*roll())}
   else if(q<.79){e.r=.012+.008*roll();e.up=e.r*(2+1.7*roll());e.down=e.r*(1+.4*roll())}
   else if(q<.88){e.r=.014+.009*roll();e.up=e.down=e.r;e.flat=-.3}
   else if(q<.95){e.r=.012+.007*roll();e.up=e.r*(1.8+1.4*roll());e.down=e.r*(1.8+1.2*roll())}
   else if(q<.985){e.r=.016+.010*roll();e.up=e.down=e.r*(.8+.3*roll());e.flat=.5}
   else{e.r=.028+.016*roll();e.up=e.down=e.r*(1.35+.35*roll());e.flat=.32;e.coat=.75;if(!coated)e.tint=coats[i%5]}
   e.y=y;list.push(e)
   y+=7.35/each*(.35+1.3*roll())
   if(y>7.65)break
  }
 }
 // 遠くでは表示数を減らすため、均等に抜ける順へ並べ替える。
 for(let i=list.length-1;i>0;i--){const j=Math.floor(roll()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return {list,nodes}
}

function epilogue(k){
 k.ellipsoid(...ball,1,1,1,[1,1,1],[5,0],64,40)
 k.pipe([ball[0],-.02,ball[2]],[ball[0],.6,ball[2]],.05,black,12)
 k.pipe([ball[0],0,ball[2]],[ball[0],.03,ball[2]],.16,tone(0x2b2d2f),16)
}

function returnDesk(k,clear){
 // 既設の壁の輪郭をそのまま使い、不透明の面をガラスに替えて二つの扉を開ける。
 const cut=(p,q)=>{
  const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  return Object.values(doors).some(([a,b])=>Math.hypot(mid[0]-(a[0]+b[0])/2,mid[1]-(a[1]+b[1])/2)<Math.hypot(a[0]-b[0],a[1]-b[1])/2)
 }
 for(let i=0;i<booth.length;i++){
  const a=booth[i],b=booth[(i+1)%booth.length]
  if(!cut(a,b)){
   clear.face([[a[0],.05,a[1]],[b[0],.05,b[1]],[b[0],2.36,b[1]],[a[0],2.36,a[1]]],0,[1,1,1])
   if(i%8===4)clear.face([[a[0]-.006,.05,a[1]],[a[0]+.006,.05,a[1]],[a[0]+.006,2.36,a[1]],[a[0]-.006,2.36,a[1]]],1,[1,1,1],[1,0])
   k.box((a[0]+b[0])/2,.03,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])+.01,.05,.045,tone(0x8b8f90),-Math.atan2(b[1]-a[1],b[0]-a[0]))
  }
 }
 k.area(booth,.03,tone(0xb7b4ac),-1,.3)
 {// 天井。既設には庇の輪しかなく、室内の上が抜けていた。
  const c=new Kit();c.area(booth,2.352,tone(0xe6e4dd),-1,.3)
  for(let i=0;i<c.J.length;i+=3)[c.J[i+1],c.J[i+2]]=[c.J[i+2],c.J[i+1]]
  const o=k.P.length/3;k.P.push(...c.P);k.C.push(...c.C);k.U.push(...c.U);for(const j of c.J)k.J.push(j+o)
 }
 // 壁の外を回る灰色の砕石帯。
 const n=booth.length,area=booth.reduce((s,p,i)=>{const q=booth[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)>0?1:-1
 const off=(i,w)=>{const a=booth[(i+n-1)%n],b=booth[(i+1)%n],p=booth[i%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [p[0]+area*dz/l*w,.022,p[1]-area*dx/l*w]}
 for(let i=0;i<n;i++){const j=(i+1)%n;if(cut(booth[i],booth[j]))continue;k.face([off(i,.03),off(j,.03),off(j,.52),off(i,.52)],[.40,.41,.42],[[7,.5],[7,.5],[7,.42],[7,.42]])}
 // 開いたガラス扉。戸当たり側に縦の丸棒把手。
 const leaf=(hinge,free,turn)=>{
  const dx=free[0]-hinge[0],dz=free[1]-hinge[1],c=Math.cos(turn),s=Math.sin(turn),e=[hinge[0]+dx*c-dz*s,hinge[1]+dx*s+dz*c],l=Math.hypot(dx,dz),u=[(e[0]-hinge[0])/l,(e[1]-hinge[1])/l]
  clear.face([[hinge[0],.06,hinge[1]],[e[0],.06,e[1]],[e[0],2.3,e[1]],[hinge[0],2.3,hinge[1]]],0,[1,1,1])
  k.box((hinge[0]+e[0])/2,.09,(hinge[1]+e[1])/2,l,.06,.03,steel,-Math.atan2(u[1],u[0]))
  for(const w of [-.045,.045]){const a=[e[0]-u[0]*.09-u[1]*w,e[1]-u[1]*.09+u[0]*w];k.pipe([a[0],.72,a[1]],[a[0],1.52,a[1]],.013,steel,8);for(const y of [.86,1.38])k.pipe([a[0],y,a[1]],[e[0]-u[0]*.09,y,e[1]-u[1]*.09],.009,steel,6)}
 }
 leaf(doors.out[0],doors.out[1],-1.52);leaf(doors.in[1],doors.in[0],-1.45)
 // 出入口の踏み板と黒い敷物。
 k.box(20.2,.012,-46.62,1,.024,.42,tone(0xc4c4bf),.08);k.box(20.2,.037,-45.85,.92,.012,.62,tone(0x2b2d30),.06)
 for(const [x,z] of [[19.12,-45.55],[19.72,-44.2],[21.15,-46.1],[22.7,-43.75],[23.3,-46.55]])k.pipe([x,.03,z],[x,2.352,z],.045,white,12,undefined,.045,false)
 const put=([x,z,w,d,yaw],u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)]
 {// 会計と返却の白い台。黒い端末2台と返されたエコーブ。
  const c=counters[0];k.box(c[0],.49,c[1],c[2],.92,c[3],white,c[4]);k.box(c[0],.96,c[1],c[2]+.03,.025,c[3]+.03,tone(0xf0efea),c[4])
  for(const v of [-.5,-.05]){const [x,z]=put(c,.08,v);k.box(x,1.0,z,.2,.05,.2,black,c[4]);k.box(x,1.14,z,.02,.22,.28,black,c[4])}
  for(let i=0;i<8;i++){const [x,z]=put(c,-.14+.12*(i%2),.28+.12*(i>>1));k.ellipsoid(x,1.003,z,.052,.03,.038,[1,1,1],[6,0],10,6)}
 }
 const gradient=[[[.95,.22,.16],[.72,.2,.62]],[[.97,.55,.16],[.9,.62,.72]],[[.98,.88,.2],[.34,.36,.72]],[[.2,.76,.62],[.72,.5,.8]],[[.2,.62,.95],[.72,.72,.95]],[[.1,.28,.86],[.62,.86,.72]],[[.66,.6,.95],[.95,.78,.5]]]
 {// 細い脚の低い棚。冊子の山と網籠。
  const c=counters[1];k.box(c[0],.7,c[1],c[2],.03,c[3],white,c[4]);k.box(c[0],.48,c[1],c[2]-.02,.4,c[3]-.02,white,c[4])
  for(const u of [-.2,.2])for(const v of [-.42,0,.42]){const [x,z]=put(c,u,v);k.pipe([x,.03,z],[x,.28,z],.009,white,5)}
  for(let i=0;i<3;i++)for(let j=0;j<5-i;j++){const [x,z]=put(c,.02,-.3+i*.29);const g=gradient[(i*2+1)%7];k.box(x,.725+j*.022,z,.21,.02,.16,g[j%2],c[4])}
 }
 {// 奥の棚と、7色の手提げ。色の組は公式の土産の写真。
  const c=counters[2]
  for(const y of [.35,.75,1.15,1.45])k.box(c[0],y,c[1],c[2],.02,c[3],white,c[4])
  for(const u of [-.51,.51])for(const v of [-.15,.15]){const [x,z]=put(c,u,v);k.pipe([x,.03,z],[x,1.46,z],.01,white,5)}
  gradient.forEach((g,i)=>{const [x,z]=put(c,-.42+.14*i,-.17),[a,b]=put(c,-.42+.14*i+.115,-.17);k.face([[x,.83,z],[a,.83,b],[a,1.0,b],[x,1.0,z]],[g[0],g[0],g[1],white]);k.face([[a,.83,b],[x,.83,z],[x,1.0,z],[a,1.0,b]],[g[0],g[0],white,g[1]])
   for(const e of [.03,.085]){const [p,q]=put(c,-.42+.14*i+e,-.17);k.pipe([p,1.0,q],[p,1.07,q],.0025,white,4)}})
  for(let i=0;i<9;i++){const [x,z]=put(c,-.4+.1*i,.02);k.box(x,.41+.4*(i%2),z,.075,.1,.12,gradient[i%7][i%2],c[4])}
 }
 // 天井の埋込灯。昼は消えた白、夜は点る。
 for(const [x,z] of [[19.7,-45.4],[20.6,-44.9],[21.3,-45.6],[22.3,-46.4],[22.9,-45.5],[22.5,-44.3],[23,-46.3]])k.pipe([x,2.35,z],[x,2.342,z],.048,[.95,.93,.86],12,[10,0])
 stand(k,18.95,-47.05,Math.PI+.12,true)
}

export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-49-0')
 const skip=why=>{console.warn('X01の館内を作れません：'+why);return {floor:()=>undefined}}
 if(!base||base.geometry.attributes.position.count!==818243)return skip('建物の頂点数')
 const level=hillLevels(base.geometry.attributes.position.array,base.geometry.index.array,HILL,base.position.y)
 if(!level)return skip('丘の面')
 const {threads}=prepare(base),k=new Kit(),clear=new Clear()
 k.area(smooth(reception,true,3),.017,[.69,.575,.43],8)
 for(const [line,half] of trails)k.band(smooth(line),half,.014,soil,8)
 k.area(Array.from({length:36},(_,i)=>[ball[0]+2.9*Math.cos(i*Math.PI/18),ball[2]+2.9*Math.sin(i*Math.PI/18)]),.014,soil,8)
 seating(k,level);hillside(k,level);wordsHill(k,clear,level,threads,mobile)
 const {list}=resonance(k,clear,mobile)
 epilogue(k);returnDesk(k,clear)
 const roll=random(909),puffs=[]
 for(let i=0;i<(mobile?26:44);i++){const a=roll()*6.283,r=3.1*Math.sqrt(roll());puffs.push({x:20.6+r*Math.cos(a),y:0,z:-26.6+r*Math.sin(a)*1.2,size:.95+.7*roll(),seed:roll(),fall:.085+.035*roll(),gain:.30})}
 for(let i=0;i<(mobile?10:18);i++){const a=roll()*6.283,r=1.1+2.9*roll();puffs.push({x:(i%3?ball[0]:21.5)+r*Math.cos(a),y:.42,z:(i%3?ball[2]:-26)+r*Math.sin(a),size:1.5+roll(),seed:roll(),fall:0,gain:.17})}
 const crystals=gems(light,list,mobile),fog=mist(light,puffs)
 meshes.push(solid(light,k.geometry()),clear.mesh(light),crystals,fog)
 const total=list.length
 return {
  floor:walker(level),
  update(eye){
   const p=eye.position,d=Math.hypot(p.x-19.8,p.y-3,p.z+26.8)
   const share=d<26?1:d<48?.55:.26
   crystals.geometry.instanceCount=Math.ceil(total*(mobile?Math.min(share,.62):share))
   fog.visible=d<95
  }
 }
}
