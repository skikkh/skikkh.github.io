// P05 の導入室、円形映像室、日秘交流、調理台、衣装、食品棚、工芸、シパン王の室。
// 期間は来場者写真のある2025年6月25日の状態に揃える（8月15日以降のナスカ特別展とは別）。
import {drum,polar,walls,gate,exitWall,exitGap,partition,doors,kitchen,desk} from './hall-p05-plan.js'
import {plane,lerp} from './hall-p05-kit.js'
import {board} from './hall-p05-pattern.js'
import {lamps,eaves} from './hall-p05-light.js'
const rad=Math.PI/180,tau=2*Math.PI,H=4.25
const red=0xd8222a,crimson=0xc8102e,pink=0xcb1457,navy=0x1d2f68,green=0x3d6a2c,brown=0x41332f,black=0x141317,coal=0x1b1a1e,wood=0xcfa57a,pine=0xe2b67c,vinyl=0xcbb59b,white=0xf3efe8,cream=0xe9dcc4,gold=0xd9aa45,iron=0x1f2024,steel=0xa9adb0
// 種別: 0塗装 1突板 2無垢板 3床材 4黒い鏡面床 5版面 6発光版面 7円形映像 8金 9灯 10布 11黒い絨毯 13天井映像 14硝子 15屋外の塗装 16編地 17透過文字 18誘導ブロック 19段差の縞
export function rooms({solid:S,decal:D,clear:G,cloth},ink,mobile){
 const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const uv=n=>{const r=ink[n];if(!r)throw Error('ペルー館の版面がありません '+n);return r}
 const print=(f,n,u0,u1,y0,y1,o,kind=5,k=S,more={})=>f.panel(k,u0,u1,y0,y1,o,0xffffff,kind,{uv:uv(n),...more})
 const label=(f,n,u0,u1,y0,y1,o=.012,shade)=>f.panel(D,u0,u1,y0,y1,o,0xffffff,17,{uv:uv(n),...(shade===undefined?{}:{shade})})
 const screen=(f,n,u0,u1,y0,y1,o,edge=.025,bezel=black)=>{f.slab(S,u0-edge,u1+edge,y0-edge,y1+edge,.002,o-.004,bezel);f.panel(S,u0,u1,y0,y1,o,0xffffff,6,{uv:uv(n),shade:1})}
 const wall=(f,u0,u1,y0,y1,color,kind=0,o=0)=>f.panel(S,u0,u1,y0,y1,o,color,kind)
 const f=Object.fromEntries(Object.entries(walls).map(([k,v])=>[k,plane(v)]))
 const flat=(p,color,kind,y=0)=>S.fan(p.map(([a,c])=>[a,y,c]),color,kind)
 const spot=(a,y,c,to,size=.075,color=iron)=>{const t=lerp([a,y,c],to,.22/Math.hypot(a-to[0],y-to[1],c-to[2]));S.tube([[a,y,c],t],size,color,0,9);const e=lerp([a,y,c],to,.235/Math.hypot(a-to[0],y-to[1],c-to[2]));S.tube([t,e],q=>size*(.92-.9*q),0xfff1d6,9,9,{shade:1.5});S.bar([a,y,c],[a,y+.16,c],.025,.025,color)}
 const glass=(a,y,c,w,h,d,turn=0)=>{
  G.box(a,y,c,w,h,d,0xcfe5e6,14,turn,{shade:1,sit:true});const s=Math.sin(turn),k=Math.cos(turn)
  for(const i of[-1,1])for(const j of[-1,1])S.bar([a+k*i*w/2+s*j*d/2,y,c-s*i*w/2+k*j*d/2],[a+k*i*w/2+s*j*d/2,y+h,c-s*i*w/2+k*j*d/2],.006,.006,0xb9d3d2)
 }

 // ── 床と天井 ──
 for(let a=38.7;a<48.6;a+=1.1)for(let c=-18.6;c<-2.1;c+=1.1){const u=Math.min(48.6,a+1.1),v=Math.min(-2.1,c+1.1);S.quad([a,0,v],[u,0,v],[u,0,c],[a,0,c],vinyl,3)}
 S.arc(drum,0,drum.r,0,tau,.004,.004,0x15110f,4,{cell:.3});flat([[44.85,-17.9],[48.45,-17.9],[48.45,-15.95],[44.85,-15.95]].reverse(),0x15110f,4,.004)
 S.quad([38.75,.004,-2.2],[41.1,.004,-2.2],[43.15,.004,-6.25],[38.75,.004,-6.25],0x242022,11)
 for(const [u,v] of [[38.7,43.2],[43.2,48.6]])for(let c=-18.6;c<-2.1;c+=2.1)S.quad([u,H,c],[v,H,c],[v,H,Math.min(-2.1,c+2.1)],[u,H,Math.min(-2.1,c+2.1)],0x141317,0,{shade:.32})
 for(const [p,q] of doors){S.quad([p,.006,-2.1],[q,.006,-2.1],[q,.006,-2.3],[p,.006,-2.3],0x8d8f90,0);S.quad([p,.006,-2.3],[q,.006,-2.3],[q,.006,-2.38],[p,.006,-2.38],0xf0c21c,19,{uv:[p*6,0,q*6,1]})}
 for(const [a,c,w,d,t] of [[44.75,-2.72,.9,.3,0],[42.35,-2.72,.9,.3,0],[46.72,-7.05,.9,.3,-.68],[46.95,-13.1,1.3,.3,.64],[43.5,-17.7,.3,1.1,Math.PI/2]])S.box(a,.001,c,w,.007,d,0x85888b,18,t)

 // ── 風除室と開いた扉 ──
 for(const [p,q] of [[41.095,-1],[45.965,1]])S.quad(...(q<0?[[p,0,.34],[p,0,-2.06],[p,2.9,-2.06],[p,2.9,.34]]:[[p,0,-2.06],[p,0,.34],[p,2.9,.34],[p,2.9,-2.06]]),red,15)
 S.quad([41.09,2.905,-2.06],[45.97,2.905,-2.06],[45.97,2.905,.34],[41.09,2.905,.34],red,15);S.box(43.53,0,-.86,.33,2.91,2.44,red,15)
 for(const [i,[p,q]] of doors.entries())for(const [x,side] of [[p,-1],[q,1]]){
  const a=x-side*.045,t=side*.05,mid=[a+side*.02,1.42,-2.08+.56]
  S.box(mid[0],.045,mid[2],.055,2.72,1.08,red,15,t)
  for(const y of[.3,1.35,2.4])S.box(a,y,-2.05,.075,.13,.04,steel,0)
  S.box(a-side*.045,1.02,-1.12,.02,.3,.1,0x7d1218,15,t);S.box(a-side*.05,.98,-1.05,.025,.12,.03,steel,0,t);S.box(a-side*.09,2.66,-1.92,.2,.05,.05,steel,0,-side*.5)
  if(i===0&&side<0){const w=plane([[a+.058,-1.28],[a+.058,-1.72]]);w.panel(S,.05,.39,1.12,1.59,0,0xffffff,5,{uv:uv('nft'),shade:.86})}
 }

 // ── 導入室 ──
 const w=f.welcome
 wall(w,0,w.l,0,2.9,red);wall(w,0,w.l,2.9,H,wood,1);w.slab(S,0,w.l,0,.06,0,.012,0xb3141d)
 w.slab(S,1.02,4.76,.52,2.55,.004,.035,red);screen(w,'welcome',1.14,4.64,.6,2.52,.05,.02)
 // 映像の角を欠く階段形の飾り
 for(const [x,y,a,b] of [[4.42,2.42,.42,.18],[4.64,2.28,.2,.15],[1.0,.5,.32,.14],[1.0,.62,.16,.14]])w.slab(S,x,x+a,y,y+b,.036,.095,red)
 label(w,'tWelcome',.24,.8,1.28,2.02)
 const p=plane(partition),pat=[['flower','squares','scales'],['waves','ripples','sun'],['squares','spiral','flower'],['pyramid','scales','waves']]
 p.slab(S,-.12,p.l+.12,0,.09,-.24,.24,0xb98458,1);p.slab(S,0,p.l,.09,2.6,-.028,.028,0xe4c4a6)
 board(p,S,0,.09,p.l,2.51,pat,0xe8cbb0,0xa06a48,.03,.045,.05);const back=plane([partition[1],partition[0]]);board(back,S,0,.09,p.l,2.51,pat.map(r=>[...r].reverse()),0xe8cbb0,0xa06a48,.03,.045,.05)
 const m=f.mural
 wall(m,0,m.l,0,H,wood,1);print(m,'mural',.6,4.1,.04,2.24,.022);m.slab(S,.6,4.1,.03,2.25,.001,.02,0x2f6f8c)
 for(const [n,u,y,a,b] of [['dancer',.2,.74,1.13,1.2],['condor',2.12,1.5,.76,.4],['marinera',3.3,.05,1.13,1.76]])for(const [o,shade] of [[.05,.16],[.075,.34],[.1,undefined]])label(m,n,u,u+a,y,y+b,o,shade)
 m.slab(S,.1,.36,1.32,1.51,.002,.012,red);print(m,'notice',.1,.36,1.32,1.51,.015)
 const g=f.gateway
 wall(g,0,g.l,0,H,wood,1);{const k=0xe0501f,x=.2,y=1.62,u=.052,b=(a,c,q,v)=>g.slab(S,x+a*u,x+(a+q)*u,y+c*u,y+(c+v)*u,.001,.02,k);b(0,0,1,8);b(0,7,8,1);b(0,0,7,1);b(6,1,1,5);b(2,5,5,1);b(2,2,1,4);b(2,2,3,1);b(4,2,1,2);for(let i=0;i<8;i++)b(8+i,0,1,8-i)}
 label(g,'tGateway',.16,1.12,1.2,1.59,.02)
 const n=f.inner;wall(n,0,n.l,0,H,red);n.slab(S,.14,.94,.02,2.12,0,.018,0xcf1c25);n.slab(S,.16,.92,.03,2.1,.018,.024,red);n.slab(S,.82,.86,.92,1.06,.024,.06,steel);n.slab(S,.74,.86,1.0,1.02,.055,.075,steel);print(n,'board',1.18,1.94,.78,2.18,.022);n.slab(S,1.18,1.94,.77,2.19,0,.02,white)
 const n2=plane([[45.95,-2.2],[41.1,-2.2]]);for(const [u,v] of[[0,.09],[2.23,2.61],[4.75,4.85]])wall(n2,u,v,0,2.95,red);wall(n2,0,n2.l,2.95,H,red)
 // 既設の扉枠と内壁の間をふさぐ見切り
 for(const [a,b]of[[41.04,41.13],[43.36,43.7],[45.92,46.02]])S.box((a+b)/2,0,-2.135,b-a,3.05,.15,red,0);S.box(43.53,2.94,-2.135,4.98,.12,.15,red,0)
 // 扉の上の風幕機
 for(const [x,y] of doors){S.tube([[x,3.02,-2.36],[y,3.02,-2.36]],.15,red,0,12);S.box((x+y)/2,2.85,-2.4,y-x-.2,.025,.12,coal);for(let i=1;i<6;i++)S.box(x+(y-x)*i/6,2.845,-2.4,.02,.03,.13,steel)}
 S.box(46.7,3.66,-3.6,.42,.045,.3,iron,0,.5);S.box(46.7,3.645,-3.6,.36,.016,.25,0xfffaf0,9,.5,{shade:1.9});S.bar([46.7,3.7,-3.6],[46.7,H,-3.6],.03,.03,iron)

 // ── 出口側の斜めの間仕切り ──
 for(const [a,b,o] of [[exitWall[0],exitWall[1],.03],[exitWall[1],exitWall[0],.03]]){
  const e=plane([a,b]),r=a===exitWall[0],q=r?exitGap:[1-exitGap[1],1-exitGap[0]]
  // plane の手前は U×上。二枚で表裏を作る。
  wall(e,0,q[0]*e.l,0,H,brown,0,o);wall(e,q[1]*e.l,e.l,0,H,brown,0,o);wall(e,q[0]*e.l,q[1]*e.l,2.7,H,brown,0,o)
  for(const t of q)e.slab(S,t*e.l-.012,t*e.l+.012,0,2.7,-o,o,coal)
 }
 S.box(41.715,0,-4.32,.09,H,.16,brown,0,.5)

 // ── 円形映像室 ──
 S.arc(drum,drum.r,drum.r,...drum.led,.05,2.6,0xffffff,7,{inward:true,shade:1})
 S.arc(drum,drum.r,drum.r,...drum.led,0,.05,black,0,{inward:true});S.arc(drum,drum.r+.02,drum.r+.02,...drum.led,2.6,H,0x111014,10,{inward:true})
 S.arc(drum,drum.wall,drum.wall,...drum.relief,.6,H,0x77736f,0,{inward:true})
 S.arc(drum,2.97,2.97,...drum.relief,0,.85,0xc9ad92,16,{inward:true});S.arc(drum,2.95,drum.wall,...drum.relief,.87,.87,0x9d7b62,16);S.arc(drum,2.95,2.95,...drum.relief,.8,.87,0x9d7b62,16,{inward:true})
 for(const t of drum.relief){const [a,c]=polar(2.96,t),[u,v]=polar(3.42,t);S.quad([a,0,c],[u,0,v],[u,.87,v],[a,.87,c],0x8f6e57,1)}
 // 投影機を収める天板の開口
 S.arc(drum,3.04,3.26,-30*rad,-14*rad,.874,.874,0x0b0b0d,0,{cell:.12});S.box(...(([a,c])=>[a,.875,c])(polar(3.16,-22*rad)),.2,.07,.3,coal,0,22*rad)
 const relief=(p0,p1,y0,y1,color,d=.035)=>{const r=drum.wall-d;S.arc(drum,r,r,p0*rad,p1*rad,y0,y1,color,0,{inward:true,cell:.12});for(const [a,b]of[[p0,p0],[p1,p1]]){const [x,z]=polar(r,a*rad),[u,v]=polar(drum.wall,b*rad);S.quad([x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z],color,0,{shade:.35})}for(const y of[y0,y1])S.arc(drum,r,drum.wall,p0*rad,p1*rad,y,y,color,0,{shade:.4,cell:.12})}
 {const steps=[[-20.5,2.98],[-17,2.84],[-13.4,2.74],[-9.8,2.58],[-6.2,2.42],[-2.6,2.26],[1,2.06],[4.6,1.86],[8.2,1.66]];for(const [q,y] of steps)relief(q,q+5,y-.02,y+.18,0x9bd879);for(const [q,y]of steps)relief(q+3.4,q+5,y-.2,y,0x9bd879)
  for(const [q,y]of[[-4.2,2.98],[3.7,3.05],[11.7,3.09],[19.6,3.12]])for(const [i,j]of[[0,0],[1,1],[-1,1],[-1,-1],[1,-1]])relief(q+i*1.55-.78,q+i*1.55+.78,y+j*.092-.046,y+j*.092+.046,0x9b6a52)
  for(let i=0;i<18;i++){const t=tau*i/18,q=-1.6+2.5*Math.cos(t);relief(q-.55,q+.55,2.61+.15*Math.sin(t)-.02,2.61+.15*Math.sin(t)+.02,0xb1489d)}relief(-3.6,.4,2.52,2.7,0xb1489d)
  for(const [a,b,y,v]of[[6,10.8,2.5,2.56],[6,10.8,2.78,2.84],[6,7,2.5,2.84],[9.8,10.8,2.5,2.84],[7.9,8.9,2.63,2.71]])relief(a,b,y,v,0x3f9c67)
  for(const [a,b,y]of[[21.3,37.7,3.26],[26,37.7,3.09],[31.5,37.7,2.93]])relief(a,b,y,y+.18,0xe9c81f);for(const [q,y]of[[22.3,2.29],[31.9,2.11],[31.9,2.48],[18.1,2.44],[15,2.28]])relief(q-1.2,q+1.2,y-.07,y+.07,0x2d5fd0)
  for(const [q,y,s]of[[-9.4,1.74,2.6],[-3.5,1.55,2],[2.2,1.31,2.2]])relief(q-s,q+s,y-s*.059,y+s*.059,0xc460a2);relief(28.7,37.7,1.12,1.27,0xd8453a);relief(33.4,37.7,1.27,1.44,0xd8453a);relief(35.6,37.7,1.52,1.67,0xd8453a)
  for(const [a,b,y,v]of[[-32.5,-29.4,1.3,1.36],[-30,-29.4,1.3,1.85],[-32.5,-31.9,1.3,1.85],[-32.5,-29.4,1.8,1.86]])relief(a,b,y,v,0xc460a2)
  for(const [a,b,y,v]of[[-26.1,-19,1.13,1.28],[-19,-13,1.28,1.44],[-13,-7.5,1.44,1.58],[10,18,1.18,1.34],[18,25,1.34,1.52],[22,30,2.62,2.68],[13,20,2.62,2.68]])relief(a,b,y,v,0x6d6966,.022)
  for(let i=0;i<13;i++){const t=Math.PI*(i/12),q=-29+4.6*Math.cos(t);relief(q-.7,q+.7,2.46-.3*Math.sin(t),2.55-.3*Math.sin(t),0xe9c81f)}}
 // 天井の円形映像。黒い幕の中央に、縁のある薄い円盤を吊る。
 S.arc(drum,0,2.13,0,tau,3.7,3.7,0xffffff,13,{down:true,shade:1,cell:.3});S.arc(drum,2.13,2.13,0,tau,3.7,3.78,0xd9d6cf,0);S.arc(drum,2.13,3.42,0,tau,4.05,4.05,0x0c0b0e,10,{down:true,shade:.3})
 for(let i=0;i<8;i++){const [a,c]=polar(2,tau*i/8);S.bar([a,3.78,c],[a,H,c],.012,.012,iron)}
 for(const t of[110,170,232,-10]){const [a,c]=polar(2.72,t*rad);spot(a,3.85,c,[drum.a,1,drum.c],.05)}
 // 出口側の木の柱、入口側の赤い柱、非常口の表示
 {const [a,c]=polar(3.16,287*rad);S.box(a,0,c,.16,3,.34,0xa87f5d,1,-.3);const d=[(drum.a-a)/3.16,(drum.c-c)/3.16],m=[a+d[0]*.24,c+d[1]*.24],e=plane([[m[0]-d[1]*.17,m[1]+d[0]*.17],[m[0]+d[1]*.17,m[1]-d[0]*.17]]);e.slab(S,-.01,.35,2.99,3.18,-.04,0,0x0d3a26);S.bar([m[0],3.18,m[1]],[m[0],3.4,m[1]],.02,.02,iron)
  e.panel(S,0,.34,3,3.17,.004,0xffffff,6,{uv:uv('exit'),shade:1})}
 {const [a,c]=polar(3.16,77*rad);S.box(a,0,c,.14,H,.36,red,0,.25);const [u,v]=polar(3.16,50.5*rad);S.box(u,0,v,.12,H,.3,wood,1,.7)}
 // 赤い細布。両脇へ束ね、中央を通れる状態にする。
 const drape=(p0,p1,n)=>{for(let i=0;i<n;i++){const q=(i+.5)/n,t=p0+(p1-p0)*q,l=q<.5,e=l?p0+(p1-p0)*(.03+q*.13):p1-(p1-p0)*(.03+(1-q)*.13),r=drum.r+.06+.04*(i%3)
  const [a,c]=polar(r,t),[u,v]=polar(r+.02,e),[x,z]=polar(r,e+(l?1:-1)*.012*(i%4)),b=.72+.18*(i%3)
  S.tube([[a,H,c],[a+(u-a)*.18,3.2,c+(v-c)*.18],[a+(u-a)*.62,2.1,c+(v-c)*.62],[u,1.25,v],[x,b,z],[x,.1,z]],h=>.034+.012*Math.sin(h*7),i%3?0xb3131f:0xd32630,10,6)}
  for(const e of[p0+(p1-p0)*.06,p1-(p1-p0)*.06]){const [a,c]=polar(drum.r+.1,e);S.box(a,1.2,c,.16,.06,.16,0x8c0f18,10,-e)}}
 drape(...drum.way,mobile?12:18)
 // 出口側は細布をまっすぐ吊る。実物は布の間を分けて通るため、歩く幅だけを空ける。
 {const [p0,p1]=drum.leave,n=mobile?13:19;for(let i=0;i<n;i++){const q=i/(n-1),e=q<.5?q*.62:1-(1-q)*.62,t=p0+(p1-p0)*(.025+.95*e),r=drum.r+.05+.07*(i%2),[a,c]=polar(r,t)
  S.tube([[a,H,c],[a,3,c],[a+.006*Math.sin(i),1.6,c],[a,.03,c]],h=>.024+.006*Math.sin(h*5+i),i%4===1?0x9c101a:0xc81c27,10,6)}}
 // 映像室の外側にある裏面と、隙間をふさぐ見切り
 S.arc(drum,drum.r+.2,drum.r+.2,-73*rad,-103*rad,0,H,wood,1)
 for(const [a,b]of[[[46.1,-6.65],polar(3.1,78*rad)],[polar(3.1,50*rad),[47.35,-7.6]],[[48.45,-12.1],polar(3.2,-33*rad)],[polar(3.2,-74*rad),[46.25,-13.1]]])S.quad([a[0],0,a[1]],[b[0],0,b[1]],[b[0],H,b[1]],[a[0],H,a[1]],a[0]>48||b[0]<46.5?wood:red,a[0]>48||b[0]<46.5?1:0)

 // ── 日本とペルーの映像面 ──
 const h=f.history,b=f.future
 wall(h,0,h.l,0,H,red);h.slab(S,0,.33,0,2.36,0,.05,0xe23a22);screen(h,'history',.36,h.l,.03,2.36,.045,.012);board(h,S,0,2.4,h.l,.8,[['lattice','spiral','flower','waves','lattice']],cream,red,.03,.085,.035)
 S.quad([44.5,0,-18.55],[44.5,0,-17.9],[44.5,H,-17.9],[44.5,H,-18.55],0xb98f68,1)
 label(h,'tPeru',.72,1.55,3.27,3.72,.05,1.9);label(h,'tJapan',2.38,3.18,3.27,3.72,.05,1.9)
 wall(b,0,2.3,0,H,red);wall(b,2.3,b.l,0,H,navy);screen(b,'future',.02,1.97,.03,2.36,.045,.012);b.slab(S,1.99,2.3,0,2.36,0,.05,0xe23a22);board(b,S,0,2.4,2.3,.8,[['spiral','waves','flower']],cream,red,.03,.085,.035)
 screen(b,'path',2.48,5.33,1.08,2.57,.055,.02,0x14204b);for(const [x,y]of[[5.2,2.42],[2.36,.98]])b.slab(S,x,x+.2,y,y+.17,.03,.12,0x263e86)
 for(const [r,o]of[[.21,.02],[.14,.02],[.07,.02]])for(const [x,y,a,c]of[[-r,-r,2*r,.035],[-r,r-.035,2*r,.035],[-r,-r,.035,2*r],[r-.035,-r,.035,2*r]])b.slab(S,2.85+x,2.85+x+a,3.38+y,3.38+y+c,.001,o,0xff9558)
 label(b,'tPath',2.62,3.1,2.72,3.08)
 for(const [a,c,t] of [[45.4,-17.05,[45.6,3.45,-17.9]],[47,-17.05,[47.3,3.45,-17.9]],[46.2,-17.05,[46.4,3.4,-17.9]]])spot(a,3.95,c,t,.06)
 S.box(48.3,3.5,-15.9,.12,.1,.16,black);S.ball(48.24,3.48,-15.9,.045,0x08080a)

 // ── 幸運の壁 ──
 const v=f.wishes
 wall(v,0,v.l,.05,2.75,pine,2,.03);wall(v,0,v.l,2.75,H,wood,1);v.slab(S,0,v.l,0,.045,.01,.03,0xffdc93,9,{shade:1.7})
 label(v,'tWishes',.531,1.511,2.128,2.388,.035,.2);label(v,'tWishes',.52,1.5,2.14,2.4,.055,1.15);v.slab(S,.32,1.74,.98,1.96,.032,.05,0xa56f42,1)
 {const r=seed(29);for(let j=0;j<6;j++)for(let i=0;i<9;i++){const x=.33+i*.157,y=1.0+j*.16+r()*.008,o=.055+r()*.012,t=(r()-.5)*.02;v.slab(S,x,x+.145,y+t,y+.135+t,o,o+.012,[0xb97b47,0xa96c3d,0xc58a54][Math.floor(r()*3)],1);v.slab(S,x+.066,x+.076,y+.132,y+.165,o,o+.006,0x7c2a22)
   if(r()<.42){v.panel(S,x+.02,x+.125,y+.02,y+.1,o+.0135,0xf0ece4,0);for(let q=0;q<3;q++)v.slab(S,x+.03,x+.06+r()*.055,y+.035+q*.02,y+.039+q*.02,o+.0137,o+.0145,0x776a66)}else for(let q=0;q<3;q++)v.slab(S,x+.025,x+.06+r()*.06,y+.035+q*.026,y+.04+q*.026,o+.0122,o+.013,0x5b3a24)}}
 S.box(desk[0],0,desk[1],desk[2],desk[4],desk[3],0xbd8a5c,1,v.turn);S.lathe(desk[0]+.16,desk[4],desk[1]-.03,[[0,0],[.04,0],[.043,.09],[.038,.09],[.036,.01]],0xf1ece4,0,12);for(let i=0;i<5;i++)S.tube([[desk[0]+.16+.012*(i-2),desk[4]+.02,desk[1]-.03],[desk[0]+.16+.03*(i-2),desk[4]+.16,desk[1]-.03+.02*(i%2)]],.005,[0x222222,0x6d4a33,0x26222b][i%3],0,5);S.box(desk[0]-.12,desk[4],desk[1]+.02,.14,.012,.09,0xf4f0e8,0,.15)

 // ── 緑の回廊と衣装の展示台 ──
 const [t0,t1]=drum.shell,al=[139*rad,232*rad],corner=polar(drum.out,257*rad),R=drum.out
 S.quad([44.35,0,-13.35],[corner[0],0,corner[1]],[corner[0],.76,corner[1]],[44.35,.76,-13.35],0xd0a273,1);S.quad([44.35,.76,-13.35],[corner[0],.76,corner[1]],[corner[0],H,corner[1]],[44.35,H,-13.35],green,0)
 S.arc(drum,R,R,t1,al[1],0,.76,0xcf9f70,1);S.arc(drum,R,R,t1,al[1],.76,H,green,0);S.arc(drum,R,R,al[0],t0,0,H,green,0);S.arc(drum,R,R,al[1],al[0],2.9,3.25,green,0);S.arc(drum,3.3,R,al[1],al[0],2.9,2.9,green,0,{down:true});S.arc(drum,3.5,R,al[1],al[0],3.25,3.25,0x24422a,0)
 S.arc(drum,3.52,3.52,al[1],al[0],3.25,H,0x9d6b4d,1);S.arc(drum,3.5,3.5,232*rad,215*rad,3.25,H,black,0)
 S.arc(drum,3.32,3.32,al[1],al[0],.3,2.9,0xffffff,5,{uv:uv('andes')})
 for(const t of al){const [a,c]=polar(3.3,t),[u,z]=polar(R,t);S.quad([a,.3,c],[u,.3,z],[u,2.9,z],[a,2.9,c],green,0)}
 const stands=[[232,212,.7],[212,202,.42],[202,183,.74],[183,172,.4],[172,156,.82],[156,139,1]]
 for(const [i,[a,c,y]] of stands.entries()){S.arc(drum,R,R,a*rad,c*rad,0,y,0xcf9f70,1);S.arc(drum,3.32,R,a*rad,c*rad,y,y,0xd7ac7c,1);for(const [t,q]of[[a,stands[i-1]?.[2]],[c,stands[i+1]?.[2]]])if(q!==undefined&&q<y){const [x,z]=polar(3.32,t*rad),[u,w]=polar(R,t*rad);S.quad([x,q,z],[u,q,w],[u,y,w],[x,y,z],0xc99868,1)}}
 for(const [a,c]of eaves){S.lathe(a,2.872,c,[[0,0],[.05,0],[.06,.028]],0xfff4dc,9,12,{shade:1.9});S.lathe(a,2.878,c,[[.06,0],[.075,.02]],0xdcdad2,0,12)}
 const place=(t,r=3.8)=>polar(r,t*rad),out=t=>Math.PI/2-t*rad
 // 人台。胴・腕・頭・帽子を立体にし、布の柄は写真の配列を描き起こした版面で巻く。
 function figure(t,y,kind){
  const [a,c]=place(t),q=out(t),s=Math.sin(q),k=Math.cos(q),P=(x,h,z)=>[a+x*k+z*s,y+h,c-x*s+z*k],skin=0xd8c9ba,o={oval:.62,turn:q}
  const arm=(side,color,up)=>{S.tube([P(side*.17,1.4,0),P(side*.29,1.16,.05),P(side*(up?.25:.33),.95,up?.2:.1)],i=>.072-.018*i,color,kind===2?5:16,8,kind===2?{uv:uv('cloth2')}:{});S.ball(...P(side*(up?.23:.34),.91,up?.23:.12),.035,skin)}
  if(kind===0){for(const x of[-.08,.08]){S.tube([P(x,.02,0),P(x,.34,0)],.045,0xece7df,0,8);S.ball(...P(x,.03,.05),.05,0xf0ece4,0,[.8,.6,1.6])}
   S.lathe(a,y+.22,c,[[.26,0],[.25,.3],[.2,.62],[.185,.85],[.225,1.1],[.13,1.25],[.075,1.3]],0xffffff,5,22,{...o,uv:uv('cloth1')});for(const x of[-1,1]){S.lathe(...P(x*.34,.74,.07),[[.17,0],[.14,.2],[.08,.42]].map(v=>v),0xffffff,5,12,{uv:uv('cloth1')});S.ball(...P(x*.36,.68,.1),.035,skin)}}
  // 羊毛の襟と房、顔の柄を織り込んだ上着と脚衣。
  if(kind===1){for(const x of[-.095,.095]){S.lathe(...P(x,.08,0),[[.088,0],[.092,.4],[.108,.82]],0xffffff,5,16,{uv:uv('cloth2')});for(let i=0;i<5;i++)S.ball(...P(x+.045*Math.sin(i*2.4),.055,.03+.05*Math.cos(i*2.4)),.068,0xf2ede4,16,[1,.75,1.15],8)}
   S.lathe(a,y+.8,c,[[.2,0],[.215,.25],[.2,.5],[.09,.66]],0xffffff,5,22,{...o,uv:uv('cloth2')})
   for(const x of[-1,1]){S.tube([P(x*.17,1.4,0),P(x*.285,1.16,.03),P(x*.27,.94,.1)],h=>.078+.016*Math.sin(h*3),0xffffff,5,12,{uv:uv('cloth2')});S.ball(...P(x*.255,.88,.13),.034,skin);for(let i=0;i<7;i++){const e=i*.9;S.ball(...P(x*(.17+.05*Math.cos(e)),1.385+.045*Math.sin(e*1.7),.02+.06*Math.sin(e)),.068,0xf3efe6,16,[1,.85,1],8)}}
   S.ball(...P(-.12,.99,.18),.12,0xf3efe6,16,[.95,1.5,.62],14);for(let i=0;i<26;i++){const e=i*2.4,h=-1+2*(i+.5)/26,q=Math.sqrt(1-h*h);S.ball(...P(-.12+.1*q*Math.cos(e),.99+.165*h,.185+.06*q*Math.abs(Math.sin(e))),.036,0xf6f2ea,16,[1,1,.8],6)}
   for(let i=0;i<6;i++)S.tube([P(-.26+.012*i,.9,.14),P(-.255+.014*i,.74+.02*(i%3),.15)],.011,i%2?0xb3202b:0x221a1d,16,5)}
  if(kind===2){S.lathe(a,y+.03,c,[[.44,0],[.36,.4],[.24,.82],[.18,.95]],0xffffff,5,24,{oval:.8,turn:q,uv:uv('cloth3')});S.lathe(a,y+.95,c,[[.19,0],[.24,.22],[.23,.42],[.09,.54]],0x17151a,16,18,o);S.lathe(a,y+1.12,c,[[.2,0],[.245,.1],[.2,.27]],0xffffff,5,18,{...o,uv:uv('cloth4')});for(const x of[-1,1]){S.tube([P(x*.17,1.4,0),P(x*.34,1.14,.04),P(x*.3,.92,.14)],i=>.07+.09*Math.sin(i*2.6),0x17151a,16,9);S.ball(...P(x*.29,.89,.17),.035,skin)}}
  if(kind===3){for(const x of[-.1,.1])S.lathe(...P(x,.02,0),[[.13,0],[.14,.1],[.1,.5],[.13,.86]],0xe9dfc9,16,12);S.lathe(a,y+.82,c,[[.36,0],[.33,.24],[.22,.5],[.09,.62]],0xffffff,5,20,{oval:.72,turn:q,uv:uv('cloth4')});for(const x of[-1,1]){S.tube([P(x*.2,1.32,0),P(x*.33,1.1,.05),P(x*.3,.9,.12)],i=>.1-.03*i,0xb1303a,16,8);S.ball(...P(x*.29,.87,.14),.035,skin)}for(let i=0;i<14;i++){const e=tau*i/14;S.tube([P(.35*Math.sin(e),.83,.25*Math.cos(e)),P(.37*Math.sin(e),.66,.27*Math.cos(e))],.008,0xe9dfc9,16,4)}}
  S.tube([P(0,1.44,0),P(0,1.56,.005)],.05,skin,0,10);S.ball(...P(0,1.66,.015),.098,skin,0,[.82,1.2,.95],14)
  if(kind===0){S.lathe(...P(0,1.74,0),[[.25,.0],[.255,.018],[.12,.03],[.115,.11],[.1,.125],[0,.127]],0xc53a2c,16,20);for(let i=0;i<20;i++){const e=tau*i/20;S.tube([P(.25*Math.sin(e),1.75,.25*Math.cos(e)),P(.26*Math.sin(e),1.61+.04*(i%3),.26*Math.cos(e))],.007,i%2?0xc53a2c:0x1f1a1d,16,4)}S.tube([P(-.1,1.5,.1),P(-.06,1.3,.18),P(-.05,.95,.2),P(-.04,.7,.21)],.04,j=>Math.floor(j*14)%2?0x1b181b:0xb3202b,16,7);S.tube([P(-.09,1.5,.05),P(0,1.46,.12),P(.09,1.5,.05)],.05,0x9c1d28,16,8)}
  if(kind===1){S.lathe(...P(0,1.66,0),[[.1,-.05],[.108,.05],[.07,.14],[0,.16]],j=>j<.5?0xb3202b:0xece4da,16,14);for(let i=0;i<22;i++){const x=(i<11?-1:1)*(.07+.012*(i%5)),z=.05+.012*(i%4);S.tube([P(x,1.6,z),P(x*1.35,1.3,z+.1),P(x*1.2,1.02+.05*(i%4),z+.13)],.008,[0xb3202b,0xd14a44,0x1f1a1d,0xece4da][i%4],16,4)}}
  if(kind===2){S.lathe(...P(0,1.75,0),[[.23,0],[.235,.012],[.11,.022],[.1,.1],[0,.105]],0x17151a,16,20);S.lathe(...P(0,1.772,0),[[.113,0],[.106,.03]],0xb3202b,16,18)}
  if(kind===3)S.lathe(...P(0,1.62,0),[[.115,-.06],[.12,.06],[.085,.16],[.03,.2],[0,.21]],0xe9dfc9,16,14)
  S.box(a,y,c,.4,.012,.34,0x3a3533,0,q)
 }
 figure(221,.7,0);figure(192.5,.74,1);figure(164,.82,2);figure(148,1,3)
 // 低い段の小物。帽子を載せた頭部、毛糸、首布。
 const head=(t,y,r,hat)=>{const [a,c]=place(t,r),q=out(t);S.lathe(a,y,c,[[.085,0],[.05,.05],[.045,.12]],0xd9c7b3,0,12);S.ball(a,y+.2,c,.085,0xd9c7b3,0,[.85,1.2,.95],12);if(hat===0){S.lathe(a,y+.2,c,[[.1,-.03],[.105,.03],[.08,.1],[.02,.15],[0,.155]],(h,j)=>[0xd23b2f,0xefc33d,0x2f6fb0,0xf1e8d7,0x3d9a57][(Math.floor(h*7)+Math.floor(j*12))%5],16,24);for(const s of[-1,1])S.tube([[a+s*.09*Math.cos(q),y+.18,c-s*.09*Math.sin(q)],[a+s*.13*Math.cos(q),y+.06,c-s*.13*Math.sin(q)]],.018,0xd23b2f,16,6);S.ball(a,y+.37,c,.03,0xd23b2f,16)}else{S.lathe(a,y+.25,c,[[.17,0],[.172,.012],[.09,.022],[.08,.09],[0,.1]],0x8a693f,16,18);S.tube([[a-.1,y+.08,c],[a,y+.05,c+.1],[a+.1,y+.08,c],[a+.13,y+.02,c+.14]],.035,0x6d5633,16,7)}}
 head(207,.42,3.86,0);head(177.5,.4,3.86,1)
 for(const [t,y,r,k]of[[210.5,.42,4.05,0xd8cfc0],[205,.42,4.1,0xb32d52],[203.6,.42,4.02,0xd9a7bd],[180.5,.4,4.08,0xd9d0bf],[175,.4,4.1,0x6b8fb5]]){const [a,c]=place(t,r);S.lathe(a,y,c,[[.028,0],[.045,.03],[.04,.09],[.018,.12]],k,16,10)}
 const info=(t,r,y,n,u=.17,e=.23)=>{const [a,c]=place(t,r),q=out(t),s=Math.sin(q),k=Math.cos(q),at=(x,h,z)=>[a+x*k+z*s,y+h,c-x*s+z*k];S.quad(at(-u/2,.0,.03),at(u/2,0,.03),at(u/2,e,-.03),at(-u/2,e,-.03),0xffffff,5,{uv:uv(n)})}
 info(214.5,4.1,.7,'info1');info(199.5,4.1,.74,'info2');info(169.5,4.1,.82,'info3');info(228,4.1,.7,'touch',.2,.14);info(186,4.1,.74,'touch',.2,.14)
 // 緑の壁の縦型映像と羊毛の織物
 {const t=237.5,[a0,c0]=polar(R+.05,(t+3.4)*rad),[a1,c1]=polar(R+.05,(t-3.4)*rad),e=plane([[a0,c0],[a1,c1]]);e.slab(S,-.03,e.l+.03,1.05,2.42,-.05,.05,0x0f2a1c);e.panel(S,0,e.l,1.1,2.24,.055,0xffffff,6,{uv:uv('history'),shade:.92});e.slab(S,-.02,e.l+.02,2.26,2.4,.05,.1,0xb0251e)
  const [x0,z0]=polar(R+.02,254*rad),[x1,z1]=polar(R+.02,240.6*rad),q=plane([[x0,z0],[x1,z1]]);label(q,'tDiscover',.05,.98,2.66,3.02,.03);label(q,'tAlpaca',.62,.98,2.42,2.64,.03)
  for(const [i,[y,k]]of[[2.18,0xc79c91],[1.74,0x5b3b36],[1.38,0x1c191b],[1,0xb68a80]].entries()){S.bar(q.at(.12,y,.16),q.at(.62,y,.16),.014,.014,steel);for(const u of[.14,.6])S.bar(q.at(u,y,.0),q.at(u,y,.16),.012,.012,steel);for(let j=0;j<9;j++){const u=.17+j*.048;S.tube([q.at(u,y+.016,.16),q.at(u,y-.16,.18+.01*(j%2)),q.at(u+.004,y-.4,.175)],.026,k,16,6);S.tube([q.at(u,y-.4,.175),q.at(u,y-.47,.175)],.006,k,16,4)}}}

 // ── 左の壁：工芸 ──
 const l=f.craft,sl=(x,y0,y1,k,o=.035)=>l.slab(S,x,x+.05,y0,y1,.004,o,k)
 wall(l,0,3.75,0,2.6,0x255a36);wall(l,0,3.75,2.6,H,0x2c5b36);for(let x=.02;x<3.55;x+=.1)sl(x,.02,2.6,0xe7d8b8);label(l,'tDiscover',1.08,2.42,2.82,3.33,.02)
 print(l,'jewel',.23,.6,1.59,2.16,.05,5,S,{shade:.82});l.slab(S,.225,.605,1.585,2.165,.036,.048,black);print(l,'amauta',2.72,3.38,1.51,2.48,.052);l.slab(S,2.715,3.385,1.505,2.485,.036,.05,0xd4aba6)
 const plinth=(u0,u1,y,o,k=0xc79a73,kind=1)=>l.slab(S,u0,u1,0,y,.04,o,k,kind)
 plinth(.02,.72,.74,.55);plinth(.72,.99,.95,.4);l.slab(S,.6,3.05,.02,.42,.04,.5,0x235c39);for(const x of[1.2,1.82,2.44])l.slab(S,x,x+.008,.05,.4,.5,.503,0x143a22);plinth(2.2,2.55,.97,.42);plinth(2.56,2.96,1.31,.42);plinth(2.96,3.78,.9,.56)
 for(const [a,b,y]of[[.03,.71,.741],[.73,.98,.951],[2.21,2.54,.971],[2.97,3.77,.901]])l.slab(S,a,b,y,y+.012,.06,.53-(a>.7&&a<2.9?.13:0),0x12131b)
 const vitrine=(u0,u1,y0,y1,o0,o1)=>{const [a,,c]=l.at((u0+u1)/2,0,(o0+o1)/2);glass(a,y0,c,o1-o0,y1-y0,u1-u0)}
 vitrine(.03,.71,.75,1.14,.08,.53);vitrine(.73,.98,.96,1.28,.08,.38);vitrine(1.02,1.56,.43,1.0,.06,.46);vitrine(1.66,2.06,.43,.79,.1,.46);vitrine(2.21,2.54,.98,1.42,.08,.4);vitrine(2.97,3.77,.92,1.58,.08,.53)
 const L=(u,y,o)=>l.at(u,y,o)
 // 銀の箱とアルマジロ、祭壇形の銀器、花模様の馬、楽団、牛、瓢、椅子の人形
 S.box(...L(.3,.755,.26),.2,.13,.26,0xc9ccd0,8,0);S.lathe(...L(.3,.885,.26),[[.12,0],[.09,.05],[0,.07]],0xd6d9dc,8,12);S.ball(...L(.54,.84,.36),.07,0xc4c8cc,8,[1,.8,1.9]);S.tube([L(.64,.83,.36),L(.7,.8,.38)],h=>.02-.014*h,0xc4c8cc,8,7);for(const x of[.49,.58])for(const o of[.32,.4])S.tube([L(x,.8,o),L(x,.76,o)],.012,0xb4b8bc,8,5)
 S.tube([L(.76,.97,.22),L(.76,1.12,.22),L(.8,1.2,.22),L(.86,1.23,.22),L(.92,1.2,.22),L(.96,1.12,.22),L(.96,.97,.22)],.016,0xd9dde1,8,8);S.lathe(...L(.86,.97,.22),[[.05,0],[.03,.05],[.025,.12],[.035,.15],[0,.19]],0xeef1f4,8,12)
 {const u=1.29,o=.26;S.ball(...L(u,.76,o),.115,0xffffff,5,[.85,.85,1.45],14,{});S.ball(...L(u-.01,.76,o),.119,0x3d2622,0,[.86,.5,1.2],12);for(const x of[-.12,-.06,.08,.14])S.tube([L(u+x,.7,o+(x<0?-.04:.04)),L(u+x,.43,o+(x<0?-.05:.05))],.032,j=>Math.floor(j*6)%2?0xc56a30:0x3b221f,0,7);S.tube([L(u+.12,.8,o),L(u+.18,.94,o),L(u+.2,1,o)],h=>.065-.02*h,0x43302a,0,9);S.ball(...L(u+.24,.96,o),.045,0x43302a,0,[1,.9,1.7]);for(const s of[-1,1])S.tube([L(u+.2,1.02,o+s*.025),L(u+.2,1.07,o+s*.03)],h=>.014*(1-h)+.002,0x43302a,0,5);S.tube([L(u-.15,.8,o),L(u-.21,.7,o),L(u-.2,.56,o)],.02,0x1f1513,16,6);const q=plane([[L(1.1,0,.375)[0],L(1.1,0,.375)[2]],[L(1.48,0,.375)[0],L(1.48,0,.375)[2]]]);q.panel(D,.06,.32,.68,.85,.002,0xffffff,17,{uv:uv('horse')})}
 l.slab(S,1.68,2.04,.43,.47,.12,.44,0x5e3a25,1);for(let i=0;i<9;i++){const u=1.71+(i%5)*.075,o=.2+Math.floor(i/5)*.12,k=[0x2f5fa0,0xc33a2f,0xe0b13d,0x4b8a4a,0xefe5d2,0x3b2a26][i%6];S.lathe(...L(u,.47,o),[[.03,0],[.032,.05],[.02,.12]],k,0,8);S.ball(...L(u,.61,o),.02,0xb9805b,0);S.lathe(...L(u,.625,o),[[.03,0],[.016,.008],[.012,.028],[0,.03]],[0x2a211e,0xc33a2f,0x7a5a33][i%3],0,8)}
 S.ball(...L(2.37,1.1,.24),.06,0xe3dccb,0,[.9,.9,1.6]);S.ball(...L(2.46,1.16,.24),.038,0xe3dccb,0);for(const s of[-1,1]){S.tube([L(2.46,1.19,.24+s*.02),L(2.48,1.24,.24+s*.045)],h=>.009*(1-h)+.002,0x9aa1a5,0,5);for(const x of[2.32,2.43])S.tube([L(x,1.06,.24+s*.03),L(x,.985,.24+s*.035)],.014,0xd3cbb8,0,6)}
 S.lathe(...L(2.76,1.31,.23),[[.1,0],[.155,.05],[.16,.1],[.1,.17],[.03,.2],[.02,.23],[0,.235]],0x6b3a22,8,20)
 {const u=3.36,o=.27,k=0x2b1c16;l.slab(S,u-.14,u+.14,1.1,1.13,o-.12,o+.12,k);l.slab(S,u-.14,u+.14,1.13,1.48,o-.13,o-.1,k);for(const x of[-.12,.12])for(const d of[-.1,.1])S.tube([L(u+x,.915,o+d),L(u+x,1.12,o+d)],.013,k,0,6);S.lathe(...L(u,1.13,o),[[.08,0],[.085,.1],[.05,.2]],0xc0304a,16,10);S.ball(...L(u,1.38,o+.02),.05,0xbfc9d6,0);S.lathe(...L(u,1.4,o),[[.065,0],[.055,.05],[0,.09]],j=>j<.4?0xe0912e:0xc0304a,16,12);for(const s of[-1,1]){S.tube([L(u+s*.08,1.28,o),L(u+s*.08,1.18,o+.1)],.02,0xc0304a,16,6);S.tube([L(u+s*.04,1.13,o+.1),L(u+s*.04,.99,o+.13)],.02,0x3a3f58,16,6)}}
 for(const [u,o,y]of[[.17,.5,.77],[3.68,.45,.93],[2.5,.38,.99]]){S.tube([L(u,y,o),L(u,y+.17,o)],.006,steel,0,5);S.ball(...L(u-.02,y+.19,o-.02),.018,0xdcecff,9,[1,1,1],8,{shade:1.9})}
 // 装身具の五つの箱
 for(const [i,[u0,u1,y0,y1]]of[[.6,1.05,1.8,2.23],[.62,1.05,1.36,1.76],[1.08,1.49,1.65,2.04],[1.09,1.49,1.18,1.57],[.15,.65,1.17,1.56]].entries()){
  l.slab(S,u0+.02,u1-.02,y0+.02,y1-.02,.045,.06,0x101017);vitrine(u0,u1,y0,y1,.04,.26);const u=(u0+u1)/2+(i===3?0:.05),y=(y0+y1)/2
  if(i<3||i===4){S.lathe(...L(u,y-.15,.12),[[.09,0],[.085,.1],[.045,.2],[.04,.27]],0x15151b,16,12);const p=Array.from({length:13},(_,j)=>{const t=-2.6+5.2*j/12;return L(u+.062*Math.sin(t),y+.05-.075*Math.cos(t),.2)});for(const q of p)S.ball(...q,.011,i===0?gold:0xdfe2e4,8,[1,1,1],6);S.ball(...L(u,y-.05,.215),.024,i===0?gold:0xdfe2e4,8,[1,1.3,.5],8)}
  if(i===3||i===1)for(const s of[-1,1])S.lathe(...L(u+s*.06-(i===1?-.05:0),y-.05,.1),[[.02,0],[.03,.012],[.02,.024]],0xdfe2e4,8,12)
  if(i===0)S.tube([L(u0+.06,y-.06,.15),L(u0+.12,y+.03,.17),L(u0+.18,y,.18),L(u0+.24,y+.06,.16)],.009,gold,8,6)
 }
 for(const [i,u]of[1.58,1.93,2.29].entries()){S.bar(L(u,2.47,.1),L(u+.31,2.47,.1),.016,.016,steel);l.slab(S,u+.01,u+.3,2.03,2.46,.05,.075,0x141318,16);print(l,'scarf'+(i+1),u+.08,u+.23,2.08,2.47,.082);for(let j=0;j<10;j++)S.tube([L(u+.085+j*.0155,2.08,.083),L(u+.085+j*.0155+.004*(j%3),1.99+.02*(j%2),.085)],.003,[0xbf2050,0xc22d7e,0x4d3a73][i],16,4)}
 // 開いた祭壇箱。中段の人形は一体ずつ小さく立てる。
 l.slab(S,1.85,2.33,1.26,1.94,.04,.06,0x2b1a12);for(const [a,b,y,v]of[[1.84,2.34,1.25,1.28],[1.84,2.34,1.47,1.49],[1.84,2.34,1.69,1.71],[1.84,2.34,1.92,1.95],[1.84,1.87,1.25,1.95],[2.31,2.34,1.25,1.95]])l.slab(S,a,b,y,v,.04,.2,0xc0303a)
 {const r=seed(88);for(let j=0;j<3;j++)for(let i=0;i<13;i++){const u=1.885+i*.034,y=[1.28,1.49,1.71][j],k=[0xc33a2f,0xe0b13d,0x3c74a8,0xefe5d2,0x4b8a4a,0xa34b86][Math.floor(r()*6)],o=.1+.05*(i%2);S.lathe(...L(u,y,o),[[.013,0],[.012,.04],[.006,.06]],k,0,6);S.ball(...L(u,y+.07,o),.01,0xb9805b,0,[1,1,1],6);S.lathe(...L(u,y+.077,o),[[.014,0],[.006,.004],[0,.014]],k,0,6)}}
 S.fan([L(1.84,1.95,.2),L(2.34,1.95,.2),L(2.09,2.09,.2)],0xe8d7b5,0,{n:[1,0,0]});for(const [u,v]of[[1.84,2.09],[2.34,2.09]])S.bar(L(u,1.95,.21),L(v,2.1,.21),.025,.025,0xc0303a)
 for(const [u,q]of[[1.84,-1],[2.34,1]]){const e=plane(q<0?[[L(u-.24,0,.24)[0],L(u-.24,0,.24)[2]],[L(u,0,.19)[0],L(u,0,.19)[2]]]:[[L(u,0,.19)[0],L(u,0,.19)[2]],[L(u+.24,0,.24)[0],L(u+.24,0,.24)[2]]]);e.panel(S,0,e.l,1.25,1.93,.004,0xffffff,5,{uv:uv('retablo')});e.slab(S,0,e.l,1.25,1.93,-.015,0,0xc0303a)}
 for(const y of[1.86,1.59])S.tube([L(2.6,y,.05),L(2.6,y,.075)],h=>.1-.02*h,0xb77336,8,18)
 // ── 結び目のある吊りひも ──
 {const r=seed(101),k=[0xe8dcc8,0xb4512c,0x8d3a24,0xcdbfa9,0x6f3b26,0xd9cbb5];for(let i=0;i<(mobile?22:38);i++){const u=3.6+r()*.42,o=.1+r()*.5,y=.12+r()*.5,q=.014+r()*.012,x=L(u,0,o),c=k[Math.floor(r()*6)];S.tube([[x[0],y,x[2]],[x[0]+.01*Math.sin(i),1.4,x[2]+.01*Math.cos(i)],[x[0],2.8,x[2]],[x[0],H,x[2]]],q,c,16,5);for(let j=0;j<(mobile?5:9);j++)S.ball(x[0],y+.15+j*.37+r()*.2,x[2],q*(1.7+r()),c,16,[1,.8,1],6)}}

 // ── 左の壁：食品 ──
 wall(l,3.75,l.l,0,H,0x8a5c41,1);for(let x=4.02;x<l.l-.06;x+=.1)sl(x,.02,2.62,0xb78560,.045)
 l.slab(S,3.86,6.92,2.62,3.16,.01,.13,0x2a2628);print(l,'foodsign',3.88,6.9,2.64,3.14,.133,6,S,{shade:1})
 const F=(s,y,wd,ht,dp,k)=>l.slab(S,3.9+s-wd/2,3.9+s+wd/2,y,y+ht,.045,.045+dp,k),bin=(s,y,wd,ht,dp,k)=>{for(const [a,b,v,q]of[[-wd/2,wd/2,0,.025],[-wd/2,wd/2,ht-.025,ht],[-wd/2,-wd/2+.025,0,ht],[wd/2-.025,wd/2,0,ht]])l.slab(S,3.9+s+a,3.9+s+b,y+v,y+q,.045,.045+dp,k);F(s,y,wd,ht,.012,k)}
 const dark=0x1f1d22,rd=0xc42a2a,org=0xe2701f,blu=0x174aa8,grn=0x1c5a3a,bwn=0x5a3026
 for(const [s,wd,ht,dp,k]of[[.1,.32,.42,.32,dark],[.38,.42,.74,.42,dark],[.86,.62,.4,.5,rd],[1.3,.34,.62,.4,rd],[1.44,.36,.38,.52,rd],[1.86,.56,.8,.42,org],[2.42,.62,.56,.5,org],[2.84,.36,.56,.42,org],[3.0,.42,.3,.5,org]])F(s,0,wd,ht,dp,k)
 F(3.02,.3,.4,.3,.38,grn);for(const x of[2.42,2.1])l.slab(S,3.9+x,3.9+x+.006,.03,.53,.544,.547,0x9c4710)
 F(.35,1.02,.5,.05,.3,dark);bin(.72,.98,.42,.32,.3,dark);F(1.26,1.05,.55,.09,.28,rd);bin(1.86,1.36,.44,.38,.28,bwn);F(1.84,2.16,.46,.12,.26,bwn);F(1.36,2.22,.5,.12,.28,org);F(2.4,2.3,.52,.16,.3,blu);bin(2.42,1.76,.5,.34,.3,blu);F(2.42,1.02,.52,.1,.3,blu);F(3.0,1.56,.48,.11,.3,grn);bin(2.96,.62,.5,.34,.38,grn)
 for(const [s,y]of[[2.42,1.735],[3,1.535]])l.slab(S,3.9+s-.2,3.9+s+.2,y-.02,y,.08,.12,0xfff0cf,9,{shade:1.8})
 for(const [n,s,y,wd,ht,dp,k]of[['tvPisco',.14,1.88,.36,.36,.4,dark],['tvCoffee',1.12,1.71,.44,.36,.34,rd],['tvFood',2.98,1.92,.54,.4,.28,grn]]){F(s,y,wd,ht,dp,k);print(l,n,3.9+s-wd/2+.02,3.9+s+wd/2-.02,y+.02,y+ht-.02,.048+dp,6,S,{shade:1.05})}
 const X=(s,y,o)=>L(3.9+s,y,o),jar=(s,y,o,r,ht,k)=>{S.lathe(...X(s,y,o),[[0,0],[r*.94,0],[r*.94,ht*.72],[0,ht*.72]],k,16,10);G.lathe(...X(s,y,o),[[r,0],[r,ht*.82],[r*.72,ht*.9],[r*.72,ht]],0xd8ecec,14,12,{shade:1});S.lathe(...X(s,y,o),[[r*.74,ht],[r*.74,ht+.018],[0,ht+.02]],0xc8c6c0,0,10)}
 const basket=(s,y,o,r,k,n=9,q=.045)=>{S.lathe(...X(s,y,o),[[r*.75,0],[r,.07],[r*1.03,.085]],0xa8794a,16,14);const e=seed(Math.round(s*97)+n);for(let i=0;i<n;i++)S.ball(...X(s+(e()-.5)*r*1.3,y+.07+e()*.05,o+(e()-.5)*r*1.3),q*(.75+.5*e()),k[i%k.length],0,[1,.8,1+e()],8)}
 for(const [s,k]of[[.26,0x24202b],[.42,0xd7e2e4],[.52,0x2b3a28]]){S.lathe(...X(s,.74,.28),[[.04,0],[.042,.17],[.016,.23],[.016,.3],[.02,.3],[0,.305]],k,8,12)}
 for(const [s,o,k]of[[2.28,.2,0xd69a45],[2.42,.2,0xe0b063],[2.56,.2,0xc78a3a]])jar(s,1.79,o,.06,.21,k);for(const [s,k]of[[2.28,0x7a2a22],[2.42,0xe6d6ae],[2.54,0x2a2225]])jar(s,1.12,.18,.04,.24,k)
 jar(1.76,1.39,.18,.05,.2,0x6b8f3c);jar(1.98,1.39,.18,.05,.2,0x3d2618);jar(1.92,2.28,.18,.075,.18,0x8aac4a);basket(2.98,.96,.24,.16,[0xe07a24,0xd8661d,0xf0a53a,0x3d5a2c],10,.055);basket(2.5,.56,.3,.17,[0x54713a,0x7b3a2a,0x6e7f42,0x3b2a22],11);basket(1.86,.8,.26,.13,[0xc8b896,0xb79a68],12,.026);basket(1.72,.8,.16,.07,[0xb3402c],8,.02);basket(2.02,.8,.16,.07,[0x5b3420],8,.02);basket(.62,1.03,.2,.1,[0x3b2350,0x51306b],12,.022)
 for(const [s,y,o,k,wd,ht]of[[1.44,.38,.3,0xb9a9a1,.14,.2],[1.18,1.14,.18,0xc9bdb1,.1,.16],[1.34,1.14,.18,0x8d5b38,.13,.13],[2.9,1.67,.18,0xf0ede6,.16,.2],[.72,1.3,.18,0xefe8ea,.16,.22],[3.16,.6,.24,0xc99a5f,.1,.1]]){S.box(...X(s,y,o),.08,ht,wd,k,0);const f=3.9+s-wd/2,q=o+.04;l.slab(S,f+wd*.16,f+wd*.84,y+ht*.3,y+ht*.78,q,q+.0015,[0x24332b,0x8b1f33,0x2b1d1a,0xb1202a,0x6b2550,0x5b3a20][Math.round(s*7)%6]);l.slab(S,f+wd*.3,f+wd*.7,y+ht*.6,y+ht*.68,q+.0015,q+.0022,0xf0e8da);for(let j=0;j<3;j++)l.slab(S,f+wd*.26,f+wd*(.6+.05*j),y+ht*(.38+.06*j),y+ht*(.4+.06*j),q+.0015,q+.002,0xcfc2ac);l.slab(S,f,f+wd,y+ht*.94,y+ht,q,q+.001,0xddd6cb)}S.lathe(...X(3.12,1.67,.18),[[.028,0],[.03,.14],[.014,.18],[.016,.21],[0,.212]],0x8fb05a,8,10)
 S.ball(...X(2.3,2.5,.18),.085,0x86563a,16,[1,.7,1.2]);S.lathe(...X(1.36,2.34,.17),[[.06,0],[.08,.05],[.05,.12],[0,.14]],0xa14b2a,0,10);S.lathe(...X(2.55,2.46,.18),[[.04,0],[.055,.06],[.03,.13],[0,.15]],0x8c2d2a,0,10);l.slab(S,5.62,5.86,2.28,2.52,.1,.2,0x1d3a2c);l.slab(S,5.65,5.83,2.31,2.49,.19,.205,0xd8a53c);print(l,'folk',5.66,5.82,2.32,2.48,.208)
 const card=(s,y,o,n,wd=.13,ht=.055)=>{const q=X(s,y,o),k=plane([[q[0],q[2]+wd/2],[q[0],q[2]-wd/2]]);k.panel(S,0,wd,y,y+ht,0,0xffffff,5,{uv:uv(n)});k.panel(S,0,wd,y,y+ht,-.004,0xf1ede6)}
 card(2.42,1.79,.33,'card1',.18,.07);card(2.28,1.12,.31,'card2');card(2.42,1.12,.31,'card3');card(2.56,1.12,.31,'card4');card(1.2,1.14,.29,'card5');card(1.86,1.39,.25,'qr1',.12,.16);card(.24,1.07,.26,'qr2',.12,.16);card(1.08,1.14,.24,'qr4',.11,.145);card(2.64,.56,.5,'touch',.2,.14)

 // ── 桃色の壁と調理台 ──
 const r=f.flavour,q=f.back
 wall(r,0,r.l,0,H,crimson);r.slab(S,0,.05,0,H,0,.1,0xa80f28);r.slab(S,.2,2.72,.96,2.5,.004,.03,0xb70c38);screen(r,'coffee',.3,2.62,1.06,2.42,.06,.015,0x8d0a2c);for(const [x,y]of[[.16,2.36],[2.52,.94]])r.slab(S,x,x+.2,y,y+.17,.03,.12,crimson);label(r,'tFlavour',1.02,1.92,2.7,3.25,.02)
 wall(q,0,q.l,0,H,wood,1)
 const door=(u0,u1)=>{q.slab(S,u0-.06,u1+.06,0,2.2,.001,.025,0xb78a62,1);q.slab(S,u0,u1,.01,2.13,.025,.045,0xc69a70,1);for(const y of[1])S.bar(q.at(u1-.12,y,.075),q.at(u1-.24,y,.075),.018,.018,steel);S.ball(...q.at(u1-.1,1,.06),.022,steel,8)}
 door(.02,.6);door(4.42,5.28);q.slab(S,0,.68,2.24,2.29,.0,.09,0xb78a62,1);q.slab(S,3.95,5.7,2.24,2.29,0,.09,0xb78a62,1)
 q.slab(S,.06,.56,2.27,3.68,.002,.06,iron);print(q,'ceviche',.08,.54,2.29,3.66,.063,6,S,{shade:1});q.slab(S,4.5,5,2.27,3.68,.002,.06,iron);print(q,'pisco',4.52,4.98,2.29,3.66,.063,6,S,{shade:1})
 q.slab(S,.65,3.9,0,2.56,.002,.73,pink);{const e=plane([[39.4,-17.82],[42.65,-17.82]]);e.slab(S,.13,3.12,1.0,2.34,.002,.03,0xb60d42);screen(e,'culinary',.2,3.05,1.07,2.28,.045,.012,0x8f0a34);for(const x of[-.06,3.05])e.slab(S,x,x+.18,2.38,2.66,.02,.2,iron)}
 const K=kitchen,e=plane([[K.a0,K.front],[K.a1,K.front]]),deep=K.front-K.rear
 e.slab(S,0,e.l,K.h-.05,K.h,-deep,.03,0xd51a58);e.slab(S,.02,e.l,K.h-.052,K.h-.05,-deep+.1,-.3,0xf0e9ea)
 e.slab(S,0,e.l,.9,K.h-.05,-.05,0,pink);wall(e,0,.56,0,.9,0xc08d63,1);e.slab(S,2.36,e.l,0,.9,-.05,0,pink);S.quad([K.a1,0,K.front],[K.a1,0,K.rear],[K.a1,K.h,K.rear],[K.a1,K.h,K.front],pink,0);S.quad([K.a1,0,K.rear],[K.a0,0,K.rear],[K.a0,K.h,K.rear],[K.a1,K.h,K.rear],0x9d1b47,0)
 for(const [x,y]of[[3.3,.02],[3.42,.02],[3.54,.02]])e.slab(S,x,e.l,y,y+.14+(x-3.3)*1.2,0,.03,0xc50f49);label(e,'tGusto',2.45,3.42,.16,.86,.02)
 // 照明入りの八つの棚。6月の籠と青果。
 wall(e,.56,2.36,.06,.9,0xe9bf7e,1,-.42);for(let i=0;i<5;i++)e.slab(S,.56+i*.45-.015,.56+i*.45+.015,.06,.9,-.42,0,0xc99a63,1);for(const y of[.06,.475,.885])e.slab(S,.545,2.375,y-.012,y+.012,-.42,0,0xc99a63,1);e.slab(S,.56,2.36,0,.05,-.42,-.01,0xb78553,1)
 for(let i=0;i<4;i++)for(const y of[.455,.865])e.slab(S,.6+i*.45,.96+i*.45,y,y+.008,-.38,-.35,0xffe2a0,9,{shade:1.8})
 {const fr=[[[0x6b8f2c,0x3d2350,0xe0b63a],[0xd23b2a,0xe8792a,0xefc13b],[0x7fa044,0x9fb865,0x4e7a33],[0xd8c79c,0xb23a2c]],[[0x2c1c33,0x4a2c4e,0x26301f],[0xdf6b26,0xe98d2f,0xc9571f],[0xe3b23f,0x7f9a3d,0xb4402c],[0xefae3a,0xe38a2b,0xf2c65a]]],n=seed(7)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const u=.785+i*.45,y=j?.075:.49,[a,,c]=e.at(u,0,-.2);if(j===1&&i>1)e.slab(S,u-.17,u+.17,y,y+.02,-.36,-.03,[0xa52f36,0x3f5c8c][i-2],16)
   S.lathe(a,y,c,[[.12,0],[.18,.07],[.187,.095]],0x9b6b3c,16,18,{oval:.78});for(let k=0;k<17;k++)S.ball(a+(n()-.5)*.27,y+.095+n()*.085,c+(n()-.42)*.2,.04+.016*n(),fr[j][i][k%fr[j][i].length],0,[1+(j?.7:.3)*n(),.85,1],8)}}
 // 手洗い器、案内札、牛の置物
 {const [a,,c]=e.at(.62,0,-.5);S.box(a,K.h-.004,c,.42,.008,.32,0x9fa4a8,8);S.tube([[a-.02,K.h,c-.2],[a-.02,K.h+.24,c-.2],[a-.02,K.h+.29,c-.15],[a-.02,K.h+.27,c-.08],[a-.02,K.h+.2,c-.07]],.013,0xd8dbde,8,8)}
 for(const [i,n]of['qr1','qr2','qr3','qr4'].entries()){const x=1.55+i*.14;e.panel(S,x,x+.125,K.h,K.h+.165,-.24,0xffffff,5,{uv:uv(n)});e.panel(S,x,x+.125,K.h,K.h+.165,-.246,0xe9e2e0)}
 {const [a,,c]=e.at(3.22,0,-.3),y=K.h;S.ball(a,y+.15,c,.09,0x7d1f1e,0,[1.35,1,.85],12);S.ball(a+.11,y+.24,c,.062,0x2a1a1b,0,[1,1.05,.9]);S.ball(a+.165,y+.215,c,.032,0xc9402f);for(const s of[-1,1]){for(const x of[-.075,.075])S.tube([[a+x,y+.12,c+s*.042],[a+x,y,c+s*.048]],.025,0x2a1a1b,0,7);S.tube([[a+.11,y+.29,c+s*.035],[a+.13,y+.35,c+s*.075],[a+.12,y+.38,c+s*.07]],h=>.014*(1-h)+.003,0xe9dfc9,0,6);for(let i=0;i<4;i++)S.ball(a-.06+i*.042,y+.17+.03*(i%2),c+s*.075,.014,[0xc9302c,0xe5b23b,0x2f7fa8,0xf0e8d8][i],0,[1,1,.5],6)}}
 // 吊り行灯。面ごとに別の題材を入れる。
 const cube=(n,a,y,c,wd,ht,dp,t=0,side=n)=>{const s=Math.sin(t),k=Math.cos(t),at=(i,j,m)=>[a+k*i*wd/2+s*m*dp/2,y+j*ht,c-s*i*wd/2+k*m*dp/2],o=x=>({uv:uv(x),shade:1})
  S.quad(at(-1,0,1),at(1,0,1),at(1,1,1),at(-1,1,1),0xffffff,6,o(n));S.quad(at(1,0,1),at(1,0,-1),at(1,1,-1),at(1,1,1),0xffffff,6,o(side));S.quad(at(1,0,-1),at(-1,0,-1),at(-1,1,-1),at(1,1,-1),0xffffff,6,o(n));S.quad(at(-1,0,-1),at(-1,0,1),at(-1,1,1),at(-1,1,-1),0xffffff,6,o(side));S.quad(at(-1,0,-1),at(1,0,-1),at(1,0,1),at(-1,0,1),0xe8d9cf,0,{shade:.8})
  for(const i of[-.8,.8])S.bar(at(i,1,0),[at(i,1,0)[0],H,at(i,1,0)[2]],.005,.005,iron)}
 cube('potato',39.75,2.92,-16.5,.6,.58,.42,.05);cube('perubox',40.7,2.86,-16.05,1.05,.43,.3);cube('avocado',39.95,2.45,-17.1,.36,.55,.3,.1);cube('cup',40.75,2.42,-17.2,.42,.38,.36,-.08,'grain');cube('grain',41.3,2.56,-17.3,.32,.32,.32,.12);cube('sushi',41.75,2.44,-17,.42,.4,.36,-.1,'lime');cube('cacao',41.65,2.98,-16.45,.48,.48,.42,.12);cube('lime',42.3,2.62,-16.8,.36,.42,.34,-.15,'sushi');cube('peruja',42.25,2.96,-15.95,.72,.34,.28)
 S.bar([38.9,3.92,-15.45],[43.2,3.92,-15.45],.05,.05,iron);for(let i=0;i<7;i++){const a=39.35+i*.58;if(i%3===0){S.box(a,3.58,-15.45,.42,.24,.22,iron,0,.1);S.box(a,3.57,-15.42,.36,.02,.18,0xfff1dc,9,.1,{shade:1.3})}else spot(a,3.82,-15.45,[a+.1,1,-16.2],.085)}

 // ── シパン王の室 ──
 const d=f.gold,x=f.lord,y=f.sacred,j=f.journey
 wall(d,0,d.l+.15,0,H,coal);wall(x,0,x.l,0,H,coal);wall(y,0,y.l,0,H,coal);S.quad([43.12,0,-6.2],[43.1,0,-5.17],[43.1,H,-5.17],[43.12,H,-6.2],coal,0)
 for(const [o,k]of[[.03,brown],[-.05,coal]]){const at=a=>43.2-a;wall(j,0,at(gate.right),0,H,k,0,o);wall(j,at(gate.left),j.l,0,H,k,0,o);wall(j,at(gate.right),at(gate.left),gate.top,H,k,0,o)}
 for(const a of[gate.left,gate.right])j.slab(S,43.2-a-.006,43.2-a+.006,0,gate.top,-.05,.03,0x2b2224);j.slab(S,43.2-gate.right,43.2-gate.left,gate.top-.006,gate.top+.006,-.05,.03,0x2b2224)
 label(j,'tJourney',1.62,2.98,3.16,3.76,.045)
 label(x,'tLord',.14,1.02,1.86,2.37,.012,.85);label(y,'tSacred',.42,1.28,1.02,1.86,.012,.62)
 x.slab(S,.68,1.66,0,.46,.03,.68,0x201d20);x.slab(S,.66,1.68,.46,.49,.02,.7,0x8c6657);x.slab(S,.2,.6,0,.2,.35,.78,0x201d20);x.slab(S,.19,.61,.2,.225,.34,.79,0x8c6657)
 // 王の立像と犬。板金を綴った上衣、貝の首飾り、青緑の肩掛け、一枚板の半月冠。
 {const Y=.49,A=(u,h,o=0)=>x.at(1.17+u,Y+h,.33+o),skin=0x93563a,D=(u,v,o)=>{const p=A(0,0,0),q=A(u,v,o);return [q[0]-p[0],q[1]-p[1],q[2]-p[2]]},n=seed(47)
  for(const s of[-1,1]){S.tube([A(s*.125,.03,.02),A(s*.115,.24,0),A(s*.095,.5,0)],h=>.042+.034*h,skin,0,10);S.ball(...A(s*.135,.03,.075),.045,skin,0,[1,.6,1.9]);for(const o of[.03,.1])S.tube([A(s*.1,.02,o),A(s*.135,.065,o),A(s*.175,.02,o)],.008,0x5b3524,0,5)}
  S.lathe(...A(0,.46),[[.2,0],[.195,.2],[.175,.42],[.19,.62],[.215,.78],[.16,.88],[.07,.94]],0x6b3f28,0,22,{oval:.68})
  const metal=[0xc08c3a,0xdcae50,0x96602f,0xb67f38,0xe6bf66],ring=(h,r,count,ht,turn=0)=>{for(let i=0;i<count;i++){const t=tau*(i+turn)/count,u=Math.sin(t),o=Math.cos(t),l=Math.hypot(.68*u,o),nu=.68*u/l,no=o/l,w=tau*r*.84/count*.9;if(o<-.75)continue;S.brick(A(r*u,h,r*.68*o),D(no*w/2,0,-nu*w/2),D(0,ht/2,0),D(nu*.004,0,no*.004),metal[Math.floor(n()*5)],8)}}
  for(let k=0;k<8;k++)ring(.52+k*.052,.207-.0025*k,24,.046,k&1?.5:0);for(let k=0;k<7;k++)ring(.97+k*.05,.186+.006*k,22,.044,k&1?.5:0)
  for(let i=0;i<30;i++){const t=tau*i/30;if(Math.cos(t)<-.6)continue;S.tube([A(.205*Math.sin(t),.485,.142*Math.cos(t)),A(.21*Math.sin(t),.435,.146*Math.cos(t))],h=>.004+.013*h,0xe2c4a8,0,5)}
  for(let k=0;k<2;k++)for(let i=0;i<17;i++){const t=-1.5+3*i/16;S.ball(...A(.2*Math.sin(t),.915-k*.045*Math.cos(t),.148*Math.cos(t)+.01),.02,k?0xe5bd60:0xc99643,8,[1,1,1],7)}
  S.tube([A(-.17,.9,.12),A(-.225,.72,.12),A(-.25,.4,.13),A(-.24,.2,.13)],.014,0xa3392a,16,6)
  // 腕。左は胸の前で小さな器を持ち、右は脇で杖を握る。
  const arms=[[-1,[-.32,1.1,.02],[-.13,1.12,.19]],[1,[.32,1.08,.01],[.3,.93,.13]]]
  for(const [s,e,w]of arms){for(let k=0;k<5;k++){const p=lerp([s*.2,1.31,0],e,k/5),q=lerp([s*.2,1.31,0],e,(k+1.12)/5);S.tube([A(...p),A(...q)],.068-.004*k,metal[(k*2+(s>0?1:0))%5],8,10)}
   S.tube([A(...e),A(...lerp(e,w,.9))],h=>.044-.012*h,skin,0,8);S.tube([A(...lerp(e,w,.62)),A(...lerp(e,w,.9))],.043,0x3fb3ae,0,10);S.ball(...A(...w),.04,skin,0,[1,1.05,1])}
  S.lathe(...A(-.1,1.12,.2),[[.018,0],[.02,.05],[.05,.09],[.052,.115]],gold,8,4);S.tube([A(.3,.6,.16),A(.3,1.0,.14)],.011,0xb47a2f,8,6)
  for(const s of[-1,1])for(let i=0;i<9;i++){const t=-.5+i*.16,p=A(s*.1,1.36,.075),q=A(s*(.1+.19*Math.cos(t)),1.36-.19*Math.sin(t)-.01,.07);S.bar(p,q,.021,.012,i%2?0xe8e0d2:0x6cb3bb,16)}
  for(let k=0;k<3;k++)for(let i=0;i<17;i++){const t=-2.25+4.5*i/16;S.ball(...A((.1+k*.034)*Math.sin(t),1.3-(.075+k*.045)*Math.cos(t),.125+.045*Math.cos(t)-.012*k),.024+.004*n(),0xece5d8,0,[1,1.1,.9],7)}
  for(let i=0;i<9;i++){const t=-1.3+2.6*i/8;S.ball(...A(.07*Math.sin(t),1.335-.04*Math.cos(t),.13),.016,0xb1452e,0,[1,1,1],6)}
  S.tube([A(0,1.34,.01),A(0,1.44,.02)],.052,skin,0,10);S.ball(...A(0,1.51,.02),.09,skin,0,[.84,1.16,.95],16);S.ball(...A(0,1.5,.105),.016,skin,0,[.8,1.5,1]);S.ball(...A(0,1.455,.07),.052,0xe6e0d4,8,[1,.62,.8],12);for(const s of[-1,1]){S.ball(...A(s*.032,1.525,.095),.011,0xf1ebdf,0);S.ball(...A(s*.032,1.525,.103),.006,0x1b1412,0);S.lathe(...A(s*.1,1.44,.04),[[0,0],[.045,.01],[.045,.022],[0,.03]],0xbfd0c6,8,14);S.ball(...A(s*.105,1.49,.04),.043,0x7fb3a6,8,[.45,1,1],12);S.ball(...A(s*.12,1.49,.04),.024,gold,8,[.4,1,1],10)}
  S.lathe(...A(0,1.545,.01),[[.1,0],[.102,.03],[.088,.1],[.05,.17],[.012,.2],[0,.2]],(h,j)=>h<.2?0xb7523b:Math.floor(j*16)%4===0?0xb7523b:0xe9d8c4,16,24)
  // 冠は外周の半円から、下側を左右に大きくえぐる。
  const top=t=>.02+.43*Math.sqrt(Math.max(0,1-t*t)),low=t=>{const v=Math.abs(t);return v<.16?-.03:.02+.17*Math.sin(Math.PI*(v-.16)/.84)**.72};let last;for(let i=0;i<=36;i++){const t=-1+i/18,u=.285*t,o=-.015-.035*t*t,p=[A(u,1.7+low(t),o),A(u,1.7+Math.max(low(t),top(t)),o-.03)];if(last)S.quad(last[0],p[0],p[1],last[1],i%9<3?0xe8c877:0xd6a94c,8);last=p}
  const B=(u,h,o)=>x.at(.4+u,.225+h,.56+o),fur=0xb0705a;S.ball(...B(0,.29,0),.09,fur,0,[1.7,.9,.85],14);S.ball(...B(.18,.36,.02),.058,fur,0,[1.25,.95,.9],12);S.ball(...B(.25,.34,.03),.032,0x8a5344,0,[1.3,.8,.8]);for(const s of[-1,1]){S.tube([B(.16,.4,s*.035),B(.15,.47,s*.05)],h=>.02*(1-h)+.004,0x8a5344,0,6);for(const u of[-.11,.1])S.tube([B(u,.25,s*.045),B(u+.01,.12,s*.05),B(u,.01,s*.05)],h=>.028-.012*h,fur,0,7)}S.tube([B(-.15,.33,0),B(-.23,.4,0),B(-.29,.42,0)],h=>.018-.012*h,fur,0,6)}
 S.box(40.15,0,-3.91,.38,.95,.36,0xd0ac7c,1,.12)
 // 映像と二つの解説、傾斜した展示ケース
 screen(d,'tomb',1.32,2.7,1.62,2.42,.09,.035);label(d,'tOld',.42,1.2,1.62,2.37,.012,.95);label(d,'tFound',2.86,3.76,1.72,2.35,.012,.95)
 const cases=[[.72,1.88,[['ulluchu',.62,.86,.1,.92],['warrior',.92,1.1,.2,.86]]],[1.98,3.68,[['breast',.75,1.23,.1,.86]]]]
 for(const [u0,u1,items]of cases){
  const at=(u,t,o)=>d.at(u,.86+.5*t+o*.74,.56-.44*t+o*.66),face=(k,a,b,t0,t1,o,c,kind,more={})=>k.quad(at(a,t0,o),at(b,t0,o),at(b,t1,o),at(a,t1,o),c,kind,more),W=u1-u0
  face(S,u0,u1,0,1,0,0x232126,11);d.slab(S,u0,u1,.78,.86,.02,.56,0x131216);for(const u of[u0,u1]){const q=[at(u,0,0),d.at(u,.86,.06),d.at(u,1.36,.06),at(u,1,0)];S.quad(...q,0x131216,0)}
  face(G,u0,u1,0,1,.11,0xd5e8e8,14,{shade:1});for(const u of[u0,u1])G.quad(at(u,0,0),at(u,1,0),at(u,1,.11),at(u,0,.11),0xd5e8e8,14,{shade:1});for(const [a,b]of[[[u0,0],[u1,0]],[[u0,1],[u1,1]],[[u0,0],[u0,1]],[[u1,0],[u1,1]]])S.bar(at(...a,.11),at(...b,.11),.008,.008,0x9ab4b2)
  S.bar(at(u0,-.035,.02),at(u1,-.035,.02),.026,.03,0xfff3d2,9,{shade:2.2});for(const s of[.17,.5,.83])S.lathe(...at(u0+W*s,.97,.1),[[0,0],[.034,.004],[.03,.03]],0xfff8e6,9,12,{shade:2.2})
  for(const u of[u0+.08,u1-.08]){d.slab(S,u-.03,u+.03,0,.8,.1,.16,iron);d.slab(S,u-.03,u+.03,0,.05,.1,.52,iron);S.bar(d.at(u,.05,.48),d.at(u,.78,.3),.045,.045,iron)}
  // 台紙と小さな解説札
  const mat=(a,b,t0,t1)=>face(S,u0+a,u0+b,t0,t1,.012,0x0e0d12,11);const note=(a,b,t0,t1)=>face(S,u0+a,u0+b,t0,t1,.008,0x3a2f33,0)
  for(const [n,a,b,t0,t1]of items){mat(a-.05,b+.05,t0-.05,t1+.05);face(D,u0+a,u0+b,t0,t1,.022,0xffffff,17,{uv:uv(n),shade:.42});face(D,u0+a,u0+b,t0,t1,.034,0xffffff,17,{uv:uv(n),shade:.7});face(D,u0+a,u0+b,t0,t1,.046,0xffffff,17,{uv:uv(n),shade:1.25})}
  if(u0<1){mat(.08,.46,.22,.88);for(const [a,t]of[[.16,.72],[.34,.74],[.14,.45],[.27,.52],[.38,.4]])face(D,u0+a-.05,u0+a+.05,t-.075,t+.075,.03,0xffffff,17,{uv:uv('mask'),shade:1.2});note(.2,.38,.08,.16);note(.93,1.09,.08,.15)}
  else{mat(.08,.6,.14,.92);for(let i=0;i<11;i++){const t=Math.PI*(1.36-1.72*i/10)*-1+Math.PI,a=.34+.17*Math.cos(t),v=.56+.27*Math.sin(t);S.ball(...at(u0+a,v,.035),.036,i%2?0xe8c566:0xd6d2c4,8,[.6,1,1],10)}
   note(.24,.42,.05,.11);note(.98,1.2,.02,.07);for(let i=0;i<14;i++){const a=.77+i*.034;S.fan([at(u0+a-.015,.1,.04),at(u0+a+.015,.1,.04),at(u0+a,.0,.04)],0xe4bd62,8,{n:[.66,.74,0]})}
   for(const [n,a,t]of[['ear1',1.5,.74],['ear2',1.4,.3],['ear2',1.6,.28]]){mat(a-.09,a+.09,t-.14,t+.14);face(D,u0+a-.06,u0+a+.06,t-.09,t+.09,.034,0xffffff,17,{uv:uv(n),shade:1.2})}note(1.41,1.59,.5,.56);note(1.42,1.58,.06,.12)}
 }
 spot(40.2,3.7,-4.6,[39.95,1.7,-2.6],.07);spot(40.9,3.7,-4.4,[39.95,1.2,-2.6],.06)
 // 天井の灯具
 for(const [a,y,c,,,,,s]of lamps)if(y>3.35&&s!=='S'&&c>-15&&!(a>44&&c<-13.9&&a<46))spot(a,3.92,c,[a+(a>44?.7:-.8),1.2,c-.25],.055)

 // ── 天井から下がる布片 ──
 {const n=seed(211),step=mobile?.16:.112,wide=mobile?.125:.094
  const allow=(a,c)=>{
   const t=Math.hypot(a-drum.a,c-drum.c);if(t<3.62)return
   if(c>-7.4&&a>41.6){const [[p,z],[u,v]]=walls.welcome;if(-(v-z)*(a-p)+(u-p)*(c-z)>.25&&a<48.25&&c<-2.55)return 0}
   if(c<-6.4&&a<43.6&&a>38.9){if(t<drum.out+.05&&Math.atan2(c-drum.c,a-drum.a)*Math.atan2(c-drum.c,a-drum.a)>4)return;return c>-13.2?2:c>-17.7?1:undefined}
   if(c<-13.45&&a>=43.6&&a<48.35&&c>-17.8)return c>-15.7+(48.4-a)*.16?3:1
  }
  const tone=[[0xc31b26,0xa9141f,0xd42a30],[0xcf1d38,0xb0142c,0xdf2f42],[0x26332a,0x1c2821,0x2f3d30],[0x1b3f96,0x15317a,0x2650ae]]
  for(let a=38.9;a<48.4;a+=step)for(let c=-17.8;c<-2.5;c+=step*1.25){const u=a+(n()-.5)*step*.5,v=c+(n()-.5)*step*.5,z=allow(u,v);if(z===undefined)continue
   const wave=.5+.5*Math.sin(u*1.35+v*.6)*Math.cos(v*.95-u*.35),low=(z===0?3.5:3.42)+.32*wave+n()*.1
   cloth(u,low,v,wide,H-low,(n()-.5)*.55+(z===0?.3:0),tone[z][Math.floor(n()*3)],z)}
 }
 for(const [a,c,l,t]of[[43.5,-4.2,3.4,0],[45.5,-15.3,4,0],[40.2,-9.7,6.2,Math.PI/2]])S.box(a,4.12,c,l,.05,.05,iron,0,t)
}
