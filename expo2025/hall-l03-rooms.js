// L03の三室の立体。寸法は98型の画面（幅2.17m）、2.1mの扉、紙の出展台の公称1m角×1.5mを物差しに写真から割り出した。
import {builder,hex,FLAT,GLOW,DECK,CONCRETE,GABION,RIB,CARD,CLOTH,SLAT,PAPER,SKY,SKIN} from './hall-l03-kit.js'
import {shell,greyWall,stageCentre,doorLength,doorPoint,doorGap,bp,polar,panelAngles,lobbyRight,nameWall,nameBack,passageLeft,closetFace,signWall,foyer,passage,areaSign,rack,outsideStand,
 roof,mix,stageRoom,stools,podium,captionStand,mist,table,chairs,counter,lobbyScreen,rad} from './hall-l03-plan.js'
import {cells,plate} from './hall-l03-art.js'
import {themes,projects} from './hall-l03-text.js'
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const toward=(p,c,d)=>{const l=length(p,c);return [p[0]+(c[0]-p[0])*d/l,p[1]+(c[1]-p[1])*d/l]}
// 見る人の右手の向き。d は見る向き。
const rightOf=d=>[-d[1],d[0]]
// 面の右手の向きから、見る人と反対の奥へ向く法線。
const awayOf=v=>[v[1],-v[0]]
const unit=(p,q)=>{const l=length(p,q);return [(q[0]-p[0])/l,(q[1]-p[1])/l]}
const add=(p,v,s)=>[p[0]+v[0]*s,p[1]+v[1]*s]
export function rooms(){
 const b=builder(),glass=builder()
 // 印刷面。左下p、右下qは正面から見た向き。
 function sheet(cell,p,q,y0,y1,{glow=false,cut=false,out=0,crop}={}){
  const [x,y,w,h]=crop??cells[cell],n=awayOf(unit(p,q)),u=k=>k/2048,c=[glow?1.2:1,cut?0:1,1]
  const P=add(p,n,-out),Q=add(q,n,-out)
  plateFace([[...P,y0],[...Q,y0],[...Q,y1],[...P,y1]],c,[[u(x),1-u(y+h)],[u(x+w),1-u(y+h)],[u(x+w),1-u(y)],[u(x),1-u(y)]])
 }
 const sheets={pos:[],rgb:[],uv:[]}
 function plateFace(points,c,uv){sheets.pos.push(points);sheets.rgb.push(c);sheets.uv.push(uv)}

 // ── TEステージ ──
 const cage=0x55565c,steel=0x4a3f3a,wallGrey=0x7b7e80,white=0xe9e8e3,cream=0xf3e3b4,black=0x18191c,pipe=0xe4e5e6
 const inset=(p,d=.3)=>toward(p,stageCentre,d)
 const soffit=t=>Math.min(3.12,1.98+Math.min(t,1-t)/.2*1.14)
 function arch(tops){
  const line=shell.slice(5,14),L=[0];for(let i=1;i<line.length;i++)L.push(L[i-1]+length(line[i-1],line[i]))
  // 開口の肩の折れ目に頂点を足して、直線の斜辺を保つ。
  const marks=[...new Set([...L.map(v=>v/L.at(-1)),.2,.8])].sort((a,c)=>a-c)
  const place=t=>{const d=t*L.at(-1);let i=1;while(i<L.length-1&&d>L[i])i++;const f=(d-L[i-1])/(L[i]-L[i-1]);return [mix(line[i-1],line[i],f),tops[i-1]+(tops[i]-tops[i-1])*f]}
  let s=0
  for(let i=1;i<marks.length;i++){
   const [p,h]=place(marks[i-1]),[q,k]=place(marks[i]),y=soffit(marks[i-1]),z=soffit(marks[i]),l=length(p,q),P=inset(p),Q=inset(q)
   b.face([[...p,y],[...q,z],[...q,k],[...p,h]],cage,GABION,[s,s+l,s+l,s]);b.face([[...P,y],[...Q,z],[...Q,k],[...P,h]],cage,GABION,[s,s+l,s+l,s])
   b.face([[...p,y],[...q,z],[...Q,z],[...P,y]],steel);b.face([[...p,h],[...q,k],[...Q,k],[...P,h]],steel)
   for(const [u,v]of [[p,q],[P,Q]]){b.rod([...u,y],[...v,z],.045,steel);b.rod([...u,h],[...v,k],.04,0x8d9094)}
   s+=l
  }
  for(const t of [0,1]){const [p]=place(t),P=inset(p);b.face([[...p,0],[...P,0],[...P,soffit(t)],[...p,soffit(t)]],cage,GABION,[0,.3,.3,0]);for(const v of [p,P])b.rod([...v,0],[...v,soffit(t)],.055,steel)}
 }
 // 蛇籠の脚の内側。外側は既存の壁を残す。
 function leg(from,to,tops){
  const line=shell.slice(from,to+1),inner=line.map(p=>inset(p));b.wall(inner,0,(p,i)=>tops[from+i],cage,GABION)
  for(let i=1;i<line.length;i++)b.face([[...line[i-1],tops[from+i-1]],[...line[i],tops[from+i]],[...inner[i],tops[from+i]],[...inner[i-1],tops[from+i-1]]],steel)
  for(const i of [0,line.length-1]){b.face([[...line[i],0],[...inner[i],0],[...inner[i],tops[from+i]],[...line[i],tops[from+i]]],cage,GABION,[0,.3,.3,0]);b.box(line[i],inner[i],.11,0,tops[from+i],0x9ba1a7)}
 }
 // 環状デッキが抜ける二つの口。上端は98型画面の寸法と公式VR Kaze-13の柱の比から約2.5m。
 // 広場側は平らな板と白い横桟、中庭側は波板。内側はどちらも灰色の板。
 function lintel(from,to,tops,kind,y=2.5){
  const line=shell.slice(from,to+1),inner=line.map(p=>inset(p,.17))
  b.wall(line,y,(p,i)=>tops[from+i],kind===RIB?0x67717c:0x5b626a,kind);if(kind!==RIB)for(let i=1;i<line.length;i++)b.rod([...toward(line[i-1],stageCentre,-.05),3.36],[...toward(line[i],stageCentre,-.05),3.36],.06,0xc9cdd1);b.wall(inner,y,(p,i)=>roof(...p)-.1,0x86877f)
  for(let i=1;i<line.length;i++){b.face([[...line[i-1],y],[...line[i],y],[...inner[i],y],[...inner[i-1],y]],0x6d6f6e);b.rod([...inner[i-1],y+.03],[...inner[i],y+.03],.05,0xc9cbcb)}
 }
 function louver(p,q,y0=.45,y1=2.5){
  const u=unit(p,q),l=length(p,q),n=8,w=l/n
  b.box(p,q,.05,y0-.06,y0,0x8f9498);b.box(p,q,.05,y1,y1+.05,0x8a7866)
  for(let i=0;i<n;i++)b.box(add(p,u,i*w+.004),add(p,u,(i+1)*w-.004),.05,y0,y1,0x6f6459,SLAT)
  b.rod([...add(p,u,.12),y0-.07],[...add(p,u,.12),.16],.045,black);b.rod([...add(p,u,.12),.16],[...add(p,u,.75),.13],.045,black)
  const m=add(p,u,l*.52);sheet('plate',add(m,u,-.17),add(m,u,.17),1.77,1.822,{out:.03})
 }
 function stage(tops){
  arch(tops.slice(5,14));leg(2,5,tops);leg(13,15,tops);lintel(0,2,tops,FLAT);lintel(15,18,tops,RIB)
  // 蛇籠の上の透光板。
  b.wall(shell.slice(2,16).map(p=>inset(p,.07)),(p,i)=>tops[2+i]+.02,p=>roof(...p)-.09,[1,1,1],SKY)
  for(let i=2;i<16;i++){const p=inset(shell[i],.12);b.rod([...p,tops[i]],[...p,roof(...p)-.1],.05,0x55595d)}
  // 灰色の画面壁。塗り分けの継ぎ目は1.2mごと。
  const top=p=>Math.min(5.02,roof(...p)-.12),W=[inset(shell[18],.17),...greyWall,inset(shell[0],.17)]
  b.wall(W,0,top,wallGrey);b.wall(W,top,p=>roof(...p)-.09,[1,1,1],SKY);b.wall(W.map(p=>inset(p,.012)),0,.07,0x5b5e60)
  // 奥行きのある枠と98型の画面。中心a=8.5。
  const L=9.83,R=7.17,F=78.42,niche=[9.68,7.32],lo=1.20,hi=2.84
  const front=(a,c,y,z)=>b.face([[a,F,y],[c,F,y],[c,F,z],[a,F,z]],0x7e8183)
  front(L,niche[0],0,3.3);front(niche[1],R,0,3.3);front(niche[0],niche[1],0,lo);front(niche[0],niche[1],hi,3.3)
  for(const a of [L,R])b.face([[a,F,0],[a,79.12,0],[a,79.12,3.3],[a,F,3.3]],0x717476)
  b.face([[L,F,3.3],[R,F,3.3],[R,79.1,3.3],[L,79.1,3.3]],0x6a6d6f)
  const D=F+.17;b.face([[niche[0],D,lo],[niche[1],D,lo],[niche[1],D,hi],[niche[0],D,hi]],0x5c5f61)
  for(const a of niche)b.face([[a,F,lo],[a,D,lo],[a,D,hi],[a,F,hi]],0x606365)
  for(const y of [lo,hi])b.face([[niche[0],F,y],[niche[1],F,y],[niche[1],D,y],[niche[0],D,y]],0x606365)
  b.box([9.6,D-.045],[7.4,D-.045],.07,1.405,2.655,black);sheet('main',[9.585,D-.085],[7.415,D-.085],1.42,2.64,{glow:true})
  sheet('title',[9.62,F-.006],[7.38,F-.006],2.915,3.243,{cut:true})
  // 右の白い扉、左右の冷輻射パネル、二台の覆われたスピーカー。
  const d0=[7.02,78.36],d1=[6.24,77.83],du=unit(d0,d1);b.box(add(d0,du,-.05),add(d1,du,.05),.05,0,2.16,0x606365);b.box(d0,d1,.09,.02,2.1,0xdcdcd6);b.rod([...add(inset(d1,.07),du,-.09),1.0],[...add(inset(d1,.07),du,-.19),1.0],.025,0xb8babb)
  louver([11.02,77.93],[10.05,78.63]);louver([6.08,77.52],[5.37,76.75]);louver(inset([12.82,73.4],.36),inset([12.62,72.35],.36),.35,2.3);louver(inset([4.02,72.0],.36),inset([4.24,71.02],.36),.35,2.3)
  for(const a of [10.03,6.98])b.block([a,78.18],0,.36,.4,0,.62,0x1d1e21)
  b.box(table[0],table[1],.44,.695,.72,0xeceae4);for(const [p,s]of [[table[0],1],[table[1],-1]])for(const o of [-.17,.17])b.rod([p[0]+s*.12,p[1]+o,0],[p[0]+s*.12,p[1]+o,.69],.028,0xb9bcc0)
  // 字幕装置。客席へ少し振る。
  {const v=unit([8.3,72.3],captionStand),r=rightOf(v),p=add(captionStand,r,-.62),q=add(captionStand,r,.62)
   b.box(p,q,.06,1.16,1.89,black);sheet('caption',add(p,r,.02),add(q,r,-.02),1.18,1.868,{glow:true,out:.034})
   b.box(add(add(captionStand,r,-.18),v,.07),add(add(captionStand,r,.18),v,.07),.1,.1,1.2,0x2a2c30);b.box(add(captionStand,r,-.45),add(captionStand,r,.45),.5,.07,.12,0x222428)
   for(const s of [-.42,.42])for(const t of [-.22,.22])b.round(add(add(captionStand,r,s),v,t),.035,.035,0,.07,black,6)}
  // 白い演台。
  {const v=unit([7.6,72.4],podium),r=rightOf(v),t=Math.atan2(r[1],r[0]);b.block(podium,t,.62,.44,0,1.04,0xeeeeec);b.block(add(podium,v,-.02),t,.68,.5,1.04,1.1,0xf2f2f0)}
  // ミスト扇風機。会期中の三つの日付の写真で同じ位置にある。
  {const c=mist;b.block(c,.5,.46,.42,.12,.72,0x3fc0c4);b.block(c,.5,.3,.3,.72,.88,0x35aeb3);b.rod([...c,.88],[...c,1.24],.05,0xb7bbbe)
   const n=[-.35,-.94],r=[.94,-.35];for(const k of [.29,.2,.1])for(let i=0;i<16;i++){const f=j=>{const t=j*Math.PI/8;return [c[0]+r[0]*Math.cos(t)*k+n[0]*.1,c[1]+r[1]*Math.cos(t)*k+n[1]*.1,1.52+Math.sin(t)*k]};b.rod(f(i),f(i+1),.012,0xaeb3b6)}
   for(let i=0;i<4;i++){const t=i*Math.PI/2+.4,e=[c[0]+r[0]*Math.cos(t)*.24+n[0]*.04,c[1]+r[1]*Math.cos(t)*.24+n[1]*.04,1.52+Math.sin(t)*.24],g=[c[0]+r[0]*Math.cos(t+.7)*.24,c[1]+r[1]*Math.cos(t+.7)*.24,1.52+Math.sin(t+.7)*.24];b.face([[...c,1.52],e,g],0x8f979b)}
   for(const [u,v]of [[-.2,-.16],[.2,-.16],[-.2,.16],[.2,.16]])b.round([c[0]+u,c[1]+v],.05,.05,0,.1,black,8)}
  // 客席。丸椅子の座面の布は柄を読めた範囲の色だけ。角材の椅子を混ぜる。
  const seat=[0xd7b98d,0x3a3634,0xc9874f],pads=[0xb9c7cf,0xd8d2c4,0x9fb0a4,0xc8b48f]
  stools.forEach(([a,c,k],i)=>{
   if(k===1){b.block([a,c],.3+i,.34,.34,0,.42,seat[1]);b.block([a,c],.3+i,.36,.36,.42,.45,seat[0]);return}
   b.round([a,c],.18,.18,.40,.435,k?seat[2]:seat[0],16);b.round([a,c],.165,.15,.435,.47,k?0xb5603a:pads[i%4],16)
   for(let j=0;j<3;j++){const t=j*2.094+i;b.rod([a+.15*Math.cos(t),c+.15*Math.sin(t),.4],[a+.165*Math.cos(t),c+.165*Math.sin(t),0],.035,seat[0])}
  })
  // 床。環状デッキの内側は研ぎ出した床。境は円弧。
  b.face([[...stageCentre,.012],...[...stageRoom,stageRoom[0]].map(p=>[...p,.012])],0x80746a,DECK)
  // 膜の天井、母屋、棟の白い鋼管。屋根面より10cm下。
  const line=[...stageRoom,stageRoom[0]],R0=8.3,y=(p,d=.16)=>roof(...p)-d
  for(let i=1;i<line.length;i++){let p=line[i-1],q=line[i];const parts=[]
   if((p[0]-R0)*(q[0]-R0)<0){const m=mix(p,q,(R0-p[0])/(q[0]-p[0]));parts.push([p,m],[m,q])}else parts.push([p,q])
   for(const [u,v]of parts){const U=[R0,u[1]],V=[R0,v[1]];b.face([[...u,y(u)],[...v,y(v)],[...V,y(V)],[...U,y(U)]],0xc9ccd0,SKIN)}
   b.rod([...inset(p,.1),y(inset(p,.1),.25)],[...inset(q,.1),y(inset(q,.1),.25)],.08,pipe)}
  b.rod([R0,67.75,y([R0,67.75],.3)],[R0,78.95,y([R0,78.95],.3)],.1,pipe)
  for(const [c,l,r]of [[70.4,[4.45,70.0],[11.85,70.35]],[73.2,[4.1,72.7],[12.95,73.4]],[76.1,[4.75,76.0],[12.5,76.35]]])for(const e of [l,r])b.rod([R0,c,y([R0,c],.3)],[...e,y(e,.28)],.075,pipe)
  // 照明の二条の配線管と下向き灯。
  for(const [c,h]of [[71.7,4.35],[75.1,4.72]]){b.rod([4.3,c,h],[12.6,c+.25,h],.03,0xd9dbdc)
   for(let i=0;i<5;i++){const a=5.2+i*1.6,d=c+(a-4.3)*.03;b.round([a,d],.045,.045,h-.24,h-.06,0xf0f0ee,8);b.round([a,d],.036,.036,h-.247,h-.241,[1.5,1.32,1.02],8,GLOW)
    b.rod([a,d,h],[a,d,roof(a,d)-.12],.012,0xb9bcc0)}}
 }

 // ── 前室と入口 ──
 function lobby(){
  const post=(u,y=2.61)=>{const p=doorPoint(u,-.03),q=doorPoint(u,-.17);b.box(p,q,.055,0,y,black)}
  for(const u of [.03,.79,doorLength-.79,doorLength-.03])post(u)
  b.box(doorPoint(0,-.1),doorPoint(doorLength,-.1),.16,2.57,2.66,black);b.box(doorPoint(0,-.1),doorPoint(doorLength,-.1),.18,0,.014,0x8f9294)
  // 扉の前の蛇籠。両角を45°に落とした口と、その下の鋼の袖。2025/7/13の正面写真と公式VR Kaze-13。
  {const L=doorLength,low=u=>Math.min(2.56,1.55+Math.min(u+.06,L+.06-u)*1.05),U=[-.06,.9,1.52,L-.9,L+.06],top=3.6
   for(const v of [-.34,-.06])for(let i=1;i<U.length;i++){const [p,q]=[U[i-1],U[i]];b.face([[...doorPoint(p,v),low(p)],[...doorPoint(q,v),low(q)],[...doorPoint(q,v),top],[...doorPoint(p,v),top]],0x55565c,GABION,[p,q,q,p])
    if(v===-.34)for(const w of [-.34,-.06])b.rod([...doorPoint(p,w),low(p)],[...doorPoint(q,w),low(q)],.045,0x7d858f)
    if(v===-.34)b.face([[...doorPoint(p,-.34),low(p)],[...doorPoint(q,-.34),low(q)],[...doorPoint(q,-.06),low(q)],[...doorPoint(p,-.06),low(p)]],0x4a4f57)}
   for(const u of [-.06,L+.06])b.box(doorPoint(u,-.36),doorPoint(u,-.05),.09,0,low(u)+.03,0x74859a)}
  // 固定2枚の内側へ、中央2枚を引き込んだ状態。
  const pane=(u,v,o)=>{glass.face([[...doorPoint(u,o),.05],[...doorPoint(v,o),.05],[...doorPoint(v,o),2.57],[...doorPoint(u,o),2.57]],0xffffff);for(const y of [.02,2.5])b.box(doorPoint(u,o),doorPoint(v,o),.045,y,y+.075,black)}
  pane(.05,.78,-.14);pane(doorLength-.78,doorLength-.05,-.14);pane(.17,doorGap[0],-.05);pane(doorGap[1],doorLength-.17,-.05)
  for(const u of [.17,doorGap[0],doorGap[1],doorLength-.17])b.box(doorPoint(u,-.075),doorPoint(u,-.025),.05,.02,2.57,black)
  for(const u of [doorGap[0]-.07,doorGap[1]+.07])b.rod([...doorPoint(u,-.11),.85],[...doorPoint(u,-.11),1.45],.03,0x33343a)
  const top=p=>Math.max(2.7,roof(...p)-.2)
  for(const w of [lobbyRight,nameWall,nameBack,passageLeft,signWall])b.wall(w,0,top,white)
  b.wall(closetFace,0,top,cream,PAPER)
  // 屋根と蛇籠の隙間から外へ見える側は暗い板で覆う。
  b.wall(lobbyRight.map(p=>toward(p,[-.783,76.301],-.035)),2.6,p=>top(p)+.04,0x3f4249)
  b.wall([doorPoint(0,-.02),lobbyRight[0]],0,2.7,white);b.wall([doorPoint(doorLength,-.02),nameWall[0]],0,2.7,white)
  // 開口の垂れ壁、扉の上の小壁。
  {const p=nameWall.at(-1),q=signWall[0];b.box(p,q,.1,2.12,2.75,white);b.wall([p,q],2.7,top,white)}
  b.wall([lobbyRight[0],nameWall[0]],2.62,top,white)
  for(const l of [lobbyRight,nameWall,passageLeft,signWall])b.wall(l.map(p=>toward(p,[-.9,75.4],.01)),0,.055,0xbfc0bd)
  for(const [loop,mid]of [[foyer,doorPoint(1.0,1.5)],[passage,doorPoint(2.0,2.35)]]){const c=[...loop,loop[0]]
   b.face([[...mid,.012],...c.map(p=>[...p,.012])],0xa8a298,CONCRETE)
   for(let i=1;i<c.length;i++)b.face([[...mid,top(mid)],[...c[i-1],top(c[i-1])],[...c[i],top(c[i])]],0x6d7175,RIB,[0,0,length(c[i-1],c[i])])}
  b.face([doorPoint(0,-.2),doorPoint(doorLength,-.2),doorPoint(doorLength,.2),doorPoint(0,.2)].map(p=>[...p,.011]),0xa8a298,CONCRETE)
  for(const u of [-.2,1.35,2.6]){const p=doorPoint(u,.25),q=doorPoint(u,u>2?.8:2.6);b.rod([...p,roof(...p)-.3],[...q,roof(...q)-.3],.12,0x565a5e)}
  {const p=doorPoint(-.8,.95),q=doorPoint(2.7,.75);b.rod([...p,3.3],[...q,3.3],.03,0xd9dbdc);for(const f of [.1,.37,.64,.91]){const m=mix(p,q,f);b.round(m,.045,.045,3.08,3.26,0xf0f0ee,8);b.round(m,.036,.036,3.072,3.079,[1.5,1.42,1.25],8,GLOW)}}
  // 館名の切り文字と、開口の右の二枚の掲示。
  {const w=nameWall.slice(-2),d=unit(...w),n=awayOf(d),l=length(...w);sheet('letters',add(add(w[0],d,.01),n,-.006),add(add(w[0],d,l-.045),n,-.006),1.05,1.228,{cut:true})}
  sheet('stand',doorPoint(.80,2.7),doorPoint(.50,2.7),1.12,1.33,{out:.006});sheet('arrow',doorPoint(.80,2.7),doorPoint(.50,2.7),.975,1.10,{out:.006})
  // 車輪付きの画面、受付台、案内のスタンド、消火器。
  {const r=unit(...lobbyScreen),l=lobbyScreen[0],e=lobbyScreen[1],c=mix(l,e,.5),n=rightOf(r)
   b.box(l,e,.06,.86,1.45,black);sheet('lobby',add(l,r,.02),add(e,r,-.02),.88,1.43,{glow:true,out:.034})
   b.box(add(c,r,-.16),add(c,r,.16),.09,.1,.95,0x25272b);b.box(add(c,r,-.42),add(c,r,.42),.44,.07,.11,0x25272b);for(const s of [-.4,.4])for(const o of [-.18,.18])b.round(add(add(c,r,s),n,o),.04,.04,0,.08,black,6)}
  // 受付台。正面に1と2の数字の列が並ぶ。車輪付き。
  b.box(counter[0],counter[1],.5,.07,.96,0xf0efeb,FLAT,0xfafaf7)
  {const p=counter[0],q=counter[1],d=unit(p,q),n=awayOf(d);sheet('numbers',add(p,d,.06),add(p,d,.66),.12,.92,{out:.254});for(const s of [.1,length(p,q)-.1])for(const o of [-.18,.18])b.round(add(add(p,d,s),n,o),.035,.035,0,.07,black,6)}
  // 扉の外の案内。丸い重しの支柱に横長の掲示。
  {const c=outsideStand,d=unit(doorPoint(1,0),doorPoint(0,0)),n=awayOf(d);b.round(c,.15,.13,0,.05,0x17181b,16);b.round(c,.12,.05,.05,.12,0x17181b,16);b.rod([...c,.1],[...c,.96],.024,0xd3d6d8);b.rod([...c,.6],[...c,.65],.034,0x202226)
   b.box(add(c,d,-.21),add(c,d,.21),.012,.94,1.245,0xe4e5e6);sheet('stand',add(c,d,-.205),add(c,d,.205),.945,1.24,{out:.008})}
  {const c=doorPoint(doorLength-.35,.36);b.round(c,.07,.07,.02,.42,0xc9222a,12);b.round(c,.03,.02,.42,.54,0x2a2a2c,8)}
 }

 // ── ベストプラクティス ──
 const ang=(p,r)=>polar(p,r)
 const sweep=(lo,hi,r,step=4)=>{const n=Math.max(1,Math.ceil((hi-lo)/step));return Array.from({length:n+1},(_,i)=>ang(lo+(hi-lo)*i/n,r))}
 function practices(){
  const [e0,e1]=bp.entry,H=2.25,sky=p=>Math.min(4.3,roof(...p)-.12),up=p=>roof(...p)-.1
  b.wall(sweep(e1,e0+360,bp.shell),0,sky,0xecebe7);b.wall(sweep(e0,e1,bp.shell),2.32,sky,0xecebe7);b.wall(sweep(0,360,bp.shell-.03,6),p=>sky(p)-.02,up,[1,1,1],SKY)
  for(const e of [e0,e1])b.face([[...ang(e,bp.wall),0],[...ang(e,bp.shell+.07),0],[...ang(e,bp.shell+.07),2.32],[...ang(e,bp.wall),2.32]],0xe4e3de)
  {const i=sweep(e0,e1,bp.shell-.01),o=sweep(e0,e1,bp.shell+.07);for(let k=1;k<i.length;k++)b.face([[...i[k-1],2.32],[...i[k],2.32],[...o[k],2.32],[...o[k-1],2.32]],0xe4e3de)}
  // 淡い黄色の展示壁。会期中の写真の型押し壁紙。通用口だけ途切れる。
  for(const [lo,hi]of [[e1,bp.staff[0]],[bp.staff[1],e0+360]]){const f=sweep(lo,hi,bp.wall,3.85),k=sweep(lo,hi,bp.wall+.09,3.85)
   b.wall(f,0,H,cream,PAPER);b.wall(k,0,H,0xd9cda9);for(let i=1;i<f.length;i++)b.face([[...f[i-1],H],[...f[i],H],[...k[i],H],[...k[i-1],H]],cream);b.wall(sweep(lo,hi,bp.wall-.008,3.85),0,.07,0xcfc9b8)
   for(const [p,q]of [[f[0],k[0]],[f.at(-1),k.at(-1)]])b.box(p,q,.02,0,H,cream,PAPER)}
  {const [lo,hi]=bp.staff,d0=ang(lo+1.6,bp.shell-.03),d1=ang(hi-1.4,bp.shell-.03);b.box(d0,d1,.05,0,2.12,0xd6d4cf);b.box(mix(d0,d1,.05),mix(d0,d1,.95),.07,.01,2.07,0xf0eeea)
   const c=ang((lo+hi)/2,bp.shell-.16),v=unit(d0,d1);b.box(add(c,v,-.62),add(c,v,.55),.27,2.42,2.76,0xe9e9e6);for(let i=0;i<4;i++)b.box(add(c,v,-.58),add(c,v,.5),.275,2.44+i*.025,2.447+i*.025,0x8d9091);b.rod([...add(c,v,.38),2.42],[...add(c,v,.38),1.98],.1,0xe9e9e6)}
  // 機器箱と縦画面、記念スタンプの台。
  const cube=([lo,hi],depth,y,color,lid)=>{const c=ang((lo+hi)/2,bp.wall-depth/2),w=2*(bp.wall-depth/2)*Math.sin(rad(hi-lo)/2)*1.05,t=unit(ang(lo,bp.wall),ang(hi,bp.wall)),n=awayOf(t);b.box(add(c,t,-w/2),add(c,t,w/2),depth,0,y,color,PAPER,lid);return {c,w,t,n,front:s=>add(add(c,t,s),n,-depth/2)}}
  {const k=cube(bp.box,.66,2.45,cream,cream),z=s=>k.front(s);b.box(add(z(-.34),k.n,-.03),add(z(.34),k.n,-.03),.06,.86,2.04,black);sheet('touch',z(-.32),z(.32),.88,2.018,{glow:true,out:.064});sheet('hint',z(-.23),z(.23),2.06,2.16,{out:.05})
   const s=(o,y)=>[...add(add(k.c,k.t,-k.w/2-.004),k.n,o),y];for(const [a0,a1,y0,y1]of [[-.2,.24,.12,.92]])for(const [p,q]of [[s(a0,y0),s(a1,y0)],[s(a1,y0),s(a1,y1)],[s(a1,y1),s(a0,y1)],[s(a0,y1),s(a0,y0)]])b.rod(p,q,.01,0xc7b27c)}
  {const k=cube(bp.desk,.5,.9,cream,0xf6f5f0);b.box(add(k.c,k.t,-k.w/2-.03),add(k.c,k.t,k.w/2+.03),.56,.9,.945,0xf6f5f0);b.box(k.front(-.17),k.front(.24),.001,.946,.947,0x4db7d9);sheet('card',add(k.c,k.t,-.13),add(k.c,k.t,.13),.95,1.31,{out:-.12});sheet('stamp',add(k.c,k.t,-.3),add(k.c,k.t,-.15),.95,1.12,{out:-.06})
   for(const o of [-.06,.1]){const p=add(add(k.c,k.t,o),k.n,-.02);b.round(p,.035,.035,.95,.99,0x2a2a2c,10);b.round(p,.025,.03,.99,1.05,0xd0232c,10)}}
  // 絵葉書の縦長の棚。上端の説明板と十段。
  {const c=rack,v=rightOf(unit(ang(190,2.5),c)),n=awayOf(v),at=(u,o,y)=>[...add(add(c,v,u),n,o),y];for(const u of [-.12,.12]){b.rod(at(u,-.16,.02),at(u,.06,1.42),.016,0xb4b8bc);b.rod(at(u,.18,.02),at(u,.05,1.3),.016,0xb4b8bc)}
   for(let i=0;i<10;i++){const y=.22+i*.092,o=-.15+i*.0145;b.face([at(-.105,o,y),at(.105,o,y),at(.105,o+.035,y+.115),at(-.105,o+.035,y+.115)],0xf4f3f4);b.face([at(-.105,o-.003,y),at(.105,o-.003,y),at(.105,o+.003,y+.018),at(-.105,o+.003,y+.018)],0x9a86bd);b.rod(at(-.12,o-.01,y),at(.12,o-.01,y),.009,0xb4b8bc)}
   b.face([at(-.14,.0,1.17),at(.14,.0,1.17),at(.14,.055,1.44),at(-.14,.055,1.44)],0xf1eef3)}
  // 25枚の二重の展示板。後板は右上へずれ、筒形の灯具が付く。
  panelAngles.forEach((deg,i)=>{
   const c=ang(deg,bp.wall-.1),v=unit(ang(deg-1,1),ang(deg+1,1)),n=awayOf(v),th=themes[projects[i][0]],lo=parseInt(th[2].slice(1),16),dp=parseInt(th[3].slice(1),16)
   const shape=(x,dy,o,t,color)=>{const at=(u,y,d)=>[...add(add(c,v,u+x),n,d),y+dy],f=[[-.25,.47],[.25,.17],[.25,2.17],[-.25,2.17]];const F=f.map(([u,y])=>at(u,y,o)),K=f.map(([u,y])=>at(u,y,o+t));b.face(F,color);b.face(K,color);for(let j=0;j<4;j++)b.face([F[j],F[(j+1)%4],K[(j+1)%4],K[j]],color.map?color:hex(color).map(k=>k*.72));return F}
   shape(.04,.23,.035,.045,mixHex(lo,dp,.35));const F=shape(0,0,-.03,.03,dp)
   panels.push(F.map(([a,d,y])=>{const p=add([a,d],n,-.002);return [...p,y]}))
   const l=add(c,v,-.06);b.rod([...add(l,n,.03),2.33],[...add(l,n,-.13),2.33],.035,0xf0f0ee);b.round(add(l,n,-.13),.043,.043,2.2,2.36,0xf4f4f2,10);b.round(add(l,n,-.13),.034,.034,2.194,2.199,[1.5,1.42,1.22],10,GLOW)
  })
  // 円柱と八角の吊り枠。
  const R=bp.column,N=48;for(let i=0;i<N;i++){const f=j=>280-j*360/N,p=ang(f(i),R),q=ang(f(i+1),R);column.push([[...p,0],[...q,0],[...q,3.3],[...p,3.3]])}
  b.face(Array.from({length:24},(_,i)=>[...ang(i*15,R),3.3]),0xe9e9e6)
  for(let i=0;i<8;i++){const p=ang(22.5+i*45,.78),q=ang(67.5+i*45,.78);for(const y of [3.36,3.66])b.rod([...p,y],[...q,y],.05,0xe6e4de);b.rod([...p,3.36],[...p,3.66],.04,0xe6e4de);b.rod([...p,3.36],[...q,3.66],.025,0xd9d8d4)}
  for(let i=0;i<6;i++){const p=ang(12+i*60,.86),q=ang(12+i*60,1.02);b.rod([...p,3.34],[...q,3.18],.13,black);b.rod([...q,3.18],[...ang(12+i*60,1.05),3.15],.11,[1.35,1.3,1.18],GLOW)}
  // 角トラスと壁際の塔、灯具を掛ける二重の環。
  for(const d of [25,70,115,160,205,250,295,340]){
   const tower=[[-.13,bp.wall+.05],[.13,bp.wall+.05],[.13,bp.wall-.19],[-.13,bp.wall-.19]].map(([u,r])=>add(ang(d,r),unit(ang(d-1,1),ang(d+1,1)),u))
   for(const p of tower)b.rod([...p,2.1],[...p,3.72],.035,0x9da1a4);for(let j=0;j<5;j++)for(let k=0;k<4;k++)b.rod([...tower[k],2.2+j*.3],[...tower[(k+1)%4],2.35+j*.3],.016,0xa9adb0)
   if((d-25)%90===0)for(const o of [-.12,.12]){const v=unit(ang(d-1,1),ang(d+1,1)),p=add(ang(d,.8),v,o),q=add(ang(d,bp.wall-.1),v,o);for(const y of [3.44,3.7])b.rod([...p,y],[...q,y],.036,0xaeb1b4);for(let j=0;j<9;j++){const f=k=>mix(p,q,k/9);b.rod([...f(j),j%2?3.44:3.7],[...f(j+1),j%2?3.7:3.44],.016,0xaeb1b4)}}
  }
  for(const [r,y,w]of [[bp.wall-.2,2.78,.048],[bp.wall-.14,2.56,.04]]){const c=sweep(0,360,r,6);for(let i=1;i<c.length;i++)b.rod([...c[i-1],y],[...c[i],y],w,0xd3d6d8)}
  for(let i=0;i<16;i++){const p=ang(11+i*22.5,bp.wall-.22);b.rod([...p,2.8],[...p,2.92],.05,black);b.block(p,i,.1,.08,2.9,2.97,black)}
  // 放射する布。色は8分野の順、桃と紺の間隔は壁の8分割。白布と交互に垂れる。
  const drape=(deg,off,w0,w1,color,sag)=>{const n=12,f=j=>{const t=j/n,r=.8+(bp.wall-1.04)*t,y=3.6-.72*t-sag*Math.sin(Math.PI*t),o=off*(.42+.58*t),w=(w0+(w1-w0)*t)/2,c=ang(deg,r),v=unit(ang(deg-1,1),ang(deg+1,1));return [[...add(c,v,o-w),y],[...add(c,v,o+w),y]]}
   for(let j=0;j<n;j++){const [p,q]=f(j),[u,v]=f(j+1);b.face([p,q,v,u],color,CLOTH)}}
  themes.forEach((t,k)=>{const d=17+(k-4)*45,c=hex(parseInt(t[3].slice(1),16)).map((v,i)=>v*.75+.25*hex(parseInt(t[2].slice(1),16))[i]+.03);for(const o of [-.28,0,.28])drape(d,o,.085,.165,c,.34);drape(d+22.5,0,.32,.92,[.955,.95,.93],.46)})
  // 椅子。茶色の背と淡い木の縁。背を外へ向ける。
  for(const d of chairs){const c=ang(d,1.12),v=unit(ang(d-1,1),ang(d+1,1)),n=awayOf(v),at=(u,o)=>add(add(c,v,u),n,o);const arc=[[-.29,-.08],[-.26,.12],[-.14,.25],[.14,.25],[.26,.12],[.29,-.08]].map(([u,o])=>at(u,o));b.wall(arc,.4,.8,0x6d6055);b.wall(arc.map(p=>toward(p,c,.03)),.4,.8,0x7a6c5e);for(let i=1;i<arc.length;i++)b.rod([...arc[i-1],.805],[...arc[i],.805],.035,0xd9bb8d)
   b.face(arc.map(p=>[...p,.42]),0x82725f);b.face(arc.map(p=>[...p,.36]),0x5f544b);for(const [u,o]of [[-.24,-.06],[.24,-.06],[-.2,.18],[.2,.18]])b.rod([...at(u,o),0],[...at(u*.95,o),.38],.032,0xd9bb8d)}
  // 展示エリアの手押し台の案内。
  {const c=areaSign,v=rightOf(unit(ang(190,2.5),c));b.rod([...add(c,v,-.3),.05],[...add(c,v,-.3),1.02],.026,0xb9bcc0);b.rod([...add(c,v,.3),.05],[...add(c,v,.3),1.02],.026,0xb9bcc0);b.rod([...add(c,v,-.3),1.02],[...add(c,v,.3),1.02],.026,0xb9bcc0);b.box(add(c,v,-.29),add(c,v,.29),.02,.56,.93,0xeeeeec);sheet('area',add(c,v,-.29),add(c,v,.29),.56,.93,{out:.013})
   for(const s of [-.3,.3])b.rod([...add(add(c,v,s),awayOf(v),-.2),.03],[...add(add(c,v,s),awayOf(v),.2),.03],.03,0x4c4f53)}
  const outline=sweep(0,360,bp.shell,8);b.face([[...bp.c,.012],...outline.map(p=>[...p,.012])],0xb7b2a8,CONCRETE)
  const rg=[0,.8,1.6,2.4,bp.shell];for(let j=1;j<rg.length;j++)for(let i=0;i<36;i++){const f=(k,r)=>{const p=ang(k*10,r);return [...p,Math.max(4.35,up(p)+.02)]};b.face([f(i,rg[j-1]),f(i+1,rg[j-1]),f(i+1,rg[j]),f(i,rg[j])],0xd3d5d8,SKIN)}
 }
 const panels=[],column=[]
 const mixHex=(p,q,t)=>hex(p).map((v,i)=>v+(hex(q)[i]-v)*t)
 return {stage,lobby,practices,sheet,build:b,glass,sheets,panels,column,plate}
}
