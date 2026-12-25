// S01 コモンズ-C 入って右の列。手前からクロアチア、ガボン、サンマリノ、グアテマラ、ウクライナ。
import {FLOOR,M} from './hall-s01-kit.js'
import {W,D,ROW,cell,ground,flag} from './hall-s01-left.js'
const {sin,cos,PI,hypot}=Math
const place=(s,i,tone)=>s.frame([43.2,ROW[i]+W],[0,-1],[1,0],tone)

function croatia(s){
 place(s,0);s.begin('クロアチア','R0')
 const steel=0xa9adb2
 for(const a of[.12,W-.12]){s.box(a-.07,a+.07,0,4.05,-.06,.08,steel,M.metal);s.block(a-.09,a+.09,-.08,.1)}
 s.box(.05,W-.05,3.12,3.36,-.05,.07,steel,M.metal);for(let i=0;i<34;i++)s.drum(.25+i*.137,-.052,.012,.001,3.22,3.244,0x2b2d30,1,{n:6})
 s.box(.35,W-.35,3.52,3.96,-.10,-.02,0x15131a);s.face(.4,W-.4,3.55,3.93,-.106,0xffffff,M.screen,'クロアチア看板')
 cell(s,4.1,0x8d9194,M.metal);ground(s,-.02,D-.07,0x6a6d70,0);s.slab(.07,W-.07,.05,D-.1,FLOOR+.03,0x8b8f92,M.mesh)
 s.slab(.07,W-.07,.1,D-.1,3.96,0x24262a,M.mesh);for(let b=.6;b<10;b+=1.6)s.box(.07,W-.07,4.0,4.08,b-.03,b+.03,0x35383d)
 // 水を通す透明な管。両脇は床まで、中央の通り道の上は輪になって垂れる。
 const hues=[[0x8ccab8,0x55a392,0x9a5fd0],[0xe2e8e4,0xb4c4c0,0xd08ae0],[0x5fa296,0x387a70,0x7048b8],[0x9adcd8,0x5fb4b2,0xe070d8],[0x6d7876,0x4c5856,0x5f489a]]
 const strand=(a,b,y1,R,h,lean)=>{
  const ys=[y1,1.25,FLOOR+.04],i0=[];ys.forEach((y,j)=>{for(let k=0;k<3;k++){const t=2*PI*k/3+a*7;const e=s.vertex(a+R*cos(t)+lean*(1-(y/y1))*.10,y,b+R*sin(t),h[j],M.metal);if(!j&&!k)i0.push(e)}})
  return i0[0]
 }
 const tubes=(a0,a1,b0,b1,da,db,skip=0)=>{for(let b=b0;b<b1;b+=db)for(let a=a0;a<a1;a+=da){if(s.random()<skip)continue;s.strandIndex(strand(a+(s.random()-.5)*da*.7,b+(s.random()-.5)*db*.7,3.94,.015+.009*s.random(),hues[Math.floor(s.random()*5)],s.random()-.5))}}
 const k=s.mobile?1.45:1
 tubes(.14,1.74,.16,8.7,.095*k,.20*k);tubes(3.33,W-.12,.16,8.7,.095*k,.20*k)
 for(let b=.6,j=0;b<8.6;b+=.195*k,j++)for(let a=1.4;a<3.7;a+=.215*k){
  const drop=2.14+.66*s.random()+.30*Math.abs(a-2.55),w=.10+.07*s.random(),h=hues[Math.floor(s.random()*5)],x=a+(s.random()-.5)*.12,z=b+(s.random()-.5)*.14,tilt=s.random()*PI
  const p=[[x-w*cos(tilt),3.94,z-w*sin(tilt)]];for(let i=0;i<=6;i++){const t=PI+PI*i/6;p.push([x+w*cos(t)*cos(tilt),drop+w+w*1.5*sin(t),z+w*cos(t)*sin(tilt)])}p.push([x+w*cos(tilt),3.94,z+w*sin(tilt)]);s.tube(p,.021,s.random()<.3?0xd3dcd9:h[0],M.metal,3)
 }
 s.block(.07,1.68,.12,8.8);s.block(3.38,W,.12,8.8)
 // 奥の銀色の断熱壁と、来場者の体温を写す画面。人物は再演しない。
 s.box(3.1,4.75,.75,2.55,D-.16,D-.08,0x101014);s.face(3.14,4.71,.79,2.51,D-.17,0xffffff,M.screen,'気候',[.003,.376,.14,.47]);s.box(.35,1.95,.75,2.55,D-.16,D-.08,0x101014);s.face(.39,1.91,.79,2.51,D-.17,0xffffff,M.screen,'気候',[.71,.0,1,.24])
 s.within([W-.09,10.2],[0,-1],()=>s.face(.1,.85,1.2,1.92,-.005,0xffffff,M.print,'気候多様性'))
 s.end()
}

function gabon(s){
 place(s,1);s.begin('ガボン','R1')
 const gold=0xd2b98c,cx=2.52,cy=1.32,R=1.62,night=0x15191b
 // 皺のある鏡面に円い口。葉の帯が上を覆い、蔓が縁をまたぐ。
 s.box(0,cx-R,0,3.4,0,.05,0x8f7d64,M.metal);s.box(cx+R,W,0,3.4,0,.05,0x8f7d64,M.metal);s.box(cx-R,cx+R,cy+R,3.4,0,.05,0x8f7d64,M.metal)
 for(const [x,y,t]of[[-1,1,PI],[1,1,PI/2],[1,-1,0],[-1,-1,-PI/2]])s.fillet([cx+x*R,cy+y*R],[cx,cy],R,t,t-PI/2,0,0x8f7d64,M.metal,10)
 // 皺の寄った箔。格子の節を前へ出し入れして、面ごとに映り込みを変える。
 const foil=(a,y)=>-.03-.10*Math.abs(sin(a*2.1+3*sin(y*1.7))*cos(y*3.1+1.3*a))-.03*Math.abs(sin(a*7.3+y*5.1)),nx=s.mobile?20:32,ny=s.mobile?14:22,skin=0xcdb994
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=W*i/nx,b=W*(i+1)/nx,y=3.3*j/ny,z=3.3*(j+1)/ny;if([[a,y],[b,y],[b,z],[a,z]].some(p=>hypot(p[0]-cx,p[1]-cy)<R+.02))continue;s.quad([[a,y,foil(a,y)],[b,y,foil(b,y)],[b,z,foil(b,z)],[a,z,foil(a,z)]],j>ny*.72?0x4a4038:skin,M.chrome)}
 const circle=(r,b,n=s.mobile?44:80)=>Array.from({length:n+1},(_,i)=>[cx+r*cos(2*PI*i/n),cy+r*sin(2*PI*i/n),b])
 s.tube(circle(R+.10,-.12),.27,gold,M.chrome,s.mobile?12:20);s.tube(circle(R+.42,-.05),.15,gold,M.chrome,9);s.ribbon(circle(R,.0),circle(R-.03,.62),0x2a2d2f,M.metal)
 s.box(0,W,3.4,4.35,-.02,.2,0x27461f,M.leaf);s.leaves(900,r=>[r()*W,3.18+r()**.8*1.2,-.05-.26*r()],.085,[0x4f8f34,0x3a7328,0x6fae45,0x2f5f22])
 for(const [t0,t1,r]of[[.06,.50,1.95],[.80,1.16,1.86],[.02,.42,2.15],[.48,.60,1.70]]){
  const vine=Array.from({length:26},(_,i)=>{const t=PI*(t0+(t1-t0)*i/25);return[cx+(r+.08*sin(i*1.3))*cos(t),cy+(r+.08*sin(i*1.3))*sin(t),-.40-.05*sin(i*.9)]});s.tube(vine,.013,0x5a3f2d,1,4)
  s.leaves(230,q=>{const p=vine[Math.floor(q()*25)];return[p[0]+(q()-.5)*.28,p[1]+(q()-.5)*.28,p[2]-.02-q()*.08]},.10,[0x5f9a48,0x76b15a,0x447a35])
 }
 s.letters('ガボン',1.12,3.0,-.34,.80,0xe9e4ff,{k:M.neon,depth:.10,side:0x15110f})
 cell(s,4.35,night);s.slab(.07,W-.07,.1,D-.07,3.25,0x0f1112)
 // 口の手前から上がる縞鋼板の緩い床。高さ0.16mは写真の見え方からの推定。
 const h=b=>FLOOR+.16*Math.min(1,Math.max(0,(b+1.15)/1.55))
 s.quad([[1.62,h(-1.15),-1.15],[3.42,h(-1.15),-1.15],[3.42,h(.4),.4],[1.62,h(.4),.4]],0x2a2d2f,M.plate);s.slab(.07,W-.07,.4,D-.07,h(1),0x25282a,M.plate)
 s.box(1.62,3.42,h(1),h(1)+.004,2.28,2.33,0x8a8d8f);s.ribbon([[1.62,FLOOR,-1.15],[1.62,FLOOR,.4]],[[1.62,h(-1.15),-1.15],[1.62,h(.4),.4]],0x25282a);s.ribbon([[3.42,FLOOR,-1.15],[3.42,FLOOR,.4]],[[3.42,h(-1.15),-1.15],[3.42,h(.4),.4]],0x25282a)
 s.level(1.6,3.44,-1.15,.4,(a,b)=>h(b));s.level(0,W,.4,D,h(1))
 for(const a of[1.6,3.44]){
  s.tube([[a,h(-1.1)+.02,-1.1],[a,h(-1.1)+.93,-1.1],[a,h(.4)+.93,.4],[a,h(1)+.93,3.9],[a,h(1)+.02,3.9]],.024,0xc3c7ca,M.metal,8)
  for(let b=-.72;b<3.8;b+=.46)s.tube([[a,h(b),b],[a,h(b)+.92,b]],.013,0xb7bbbe,M.metal,6);s.block(a-.04,a+.04,-1.15,3.92)
 }
 // 奥の小さなシアター。三面へ森の空撮。
 const y=h(1);s.within([.10,.75],[0,1],()=>s.face(0,D-.95,y+.25,3.05,-.004,0xffffff,M.screen,'ガボンの森',[0,0,1,1]));s.within([W-.10,D-.2],[0,-1],()=>s.face(0,D-.95,y+.25,3.05,-.004,0xffffff,M.screen,'ガボンの森',[1,0,0,1]));s.face(.1,W-.1,y+.25,3.05,D-.1,0xffffff,M.screen,'ガボンの森',[.2,0,.8,1])
 for(const b of[3.4,6.8]){s.box(2.2,2.85,2.92,3.12,b-.2,b+.2,0x202325);s.drum(2.52,b-.2,.06,.02,2.98,3.06,0x6f8fa0,M.metal,{n:10});s.tube([[2.52,3.12,b],[2.52,3.25,b]],.03,0x202325,1,6)}
 s.end()
}

function sanmarino(s){
 place(s,2);s.begin('サンマリノ','R2')
 const sand=0xdac8ae,pale=0xeadfcd,H=4.3
 cell(s,H,sand);ground(s,0,D-.07,0xb7a68e,0)
 s.box(0,W,3.62,H,-.02,.34,pale);s.letters('サンマリノ',2.52,3.97,-.02,.40,0xf3e9d9,{depth:.09,side:0x9a886f});for(const a of[.05,W-.05])s.box(a-.05,a+.05,0,3.62,-.02,.34,pale)
 // 地層を思わせる丸い棚。左右から中央へ張り出し、背後に斜めの光。
 // 左は目の高さより上の六段で、下ほど短い。右は腰まで十段が不揃いに続く。写真の長さの比から決めた。
 const shelf=[[1.55,1.18,.92,.68,.38,.2],[1.60,1.46,1.02,1.14,1.38,1.14,.66,.42,.86,.95]]
 shelf.forEach((row,side)=>row.forEach((reach,i)=>{
  const y=3.36-i*.27,x=side?W-.1-reach:.1+reach
  s.box(side?x:.1,side?W-.1:x,y,y+.06,.02,.38,pale);s.drum(x,.20,.18,.18,y,y+.06,pale,1,{n:14});if(i>4&&!side)return
  const o=side?W-.12:.12,e=side?-1:1;s.tube([[o,y-.02,.36],[o+e*Math.min(.52,reach*.6),y-.20,.36]],.011,0xffe2ac,M.glow,4);s.tube([[o+e*Math.min(1.1,reach*.8),y,.2],[o+e*Math.min(1.1,reach*.8),y-.21,.2]],.004,0xe6dccb,1,4)
 }))
 s.box(.1,W-.1,3.42,3.62,.0,.36,pale);s.block(0,.42,-.04,.40);s.block(W-1.1,W,-.04,.42)
 // 山肌のように湾曲する内壁。中央だけを抜く。
 const curve=(p,y0,y1,c=sand)=>{for(let i=1;i<p.length;i++)s.panel(p[i-1],p[i],y0,typeof y1==='number'?y1:y1(i),c)}
 const bend=(m,d)=>Array.from({length:15},(_,i)=>{const t=i/14;return[m?W-.07-(1.62*sin(PI*Math.min(1,t*1.12))**.75):.07+(1.52*sin(PI*Math.min(1,t*1.08))**.75),.95+4.5*t]})
 const left=bend(0),right=bend(1);curve(left,0,3.6);curve([...right].reverse(),0,3.6)
 for(const p of[left,right])for(const [a,b]of p)s.round(a+(a<2.5?-.35:.35),b,.36)
 s.block(0,.9,.9,5.4);s.block(W-.9,W,.9,5.4)
 const tangent=(p,i,draw)=>{const a=p[i],b=p[i+1],L=hypot(b[0]-a[0],b[1]-a[1]);s.within(a,[(b[0]-a[0])/L,(b[1]-a[1])/L],draw)}
 // 左壁の標題は、曲面の手前側に立つ薄い面へ置く。
 s.within([.09,.86],[.93,.3676],()=>{s.box(0,1.34,0,3.6,0,.05,sand);s.face(.30,1.26,2.14,2.53,-.012,0x9a9082,M.cut,'視界');s.face(.3,1.05,.92,1.17,-.012,0x7c7366,M.cut,'山を感じる');for(const x of[.36,.84])for(let i=0;i<9;i++)s.face(x,x+(i===8?.24:.40),1.90-i*.05,1.913-i*.05,-.004,0xa3988a)})
 s.block(0,1.34,.86,1.4)
 // 頭上の円筒形の下がり壁に、紋章と円の印。
 const hub=Array.from({length:13},(_,i)=>{const t=PI+PI*i/12;return[2.5+1.02*cos(t),2.95+.95*sin(t)]});curve(hub,2.18,3.32,pale);s.ribbon(hub.map(p=>[p[0],2.18,p[1]]),hub.map(p=>[p[0]*.94+.15,2.18,p[1]+.22]),0xffdca4,M.glow)
 s.face(1.94,3.06,2.50,3.03,1.985,0xffffff,M.cut,'紋章')
 // 円筒の上に細い糸の幕、右の壁に題名と説明板。説明文は判読できないため行だけを残す。
 for(let i=0;i<=48;i++){const t=PI+PI*i/48,a=2.5+1.0*cos(t),b=2.95+.93*sin(t);s.tube([[a,3.32,b],[a,3.98,b]],.004,0xd6dcdc,1,3)}s.ribbon(Array.from({length:25},(_,i)=>{const t=PI+PI*i/24;return[2.5+1.0*cos(t),3.96,2.95+.93*sin(t)]}),Array.from({length:25},(_,i)=>{const t=PI+PI*i/24;return[2.5+1.0*cos(t),4.0,2.95+.93*sin(t)]}),0xb9bcba,M.metal)
 s.within([W-.62,1.95],[-.55,-.835],()=>{s.face(.25,.52,1.42,1.62,-.05,0x9a9082,M.cut,'聖人');s.box(.26,.44,.98,1.34,-.05,-.03,0x6f695f);for(let i=0;i<14;i++)s.face(.28,.42,1.31-i*.022,1.318-i*.022,-.053,0xb5afa4)})
 // 吊り下げた円板。
 for(let i=0;i<22;i++){const t=i*2.4,r=1.05*Math.sqrt((i+.5)/22),a=2.5+r*cos(t),b=3.0+r*1.05*sin(t),y=3.42+.5*((i*7)%11)/11;s.drum(a,b,.17,.17,y,y+.022,pale,1,{n:18});s.tube([[a,y,b],[a,6.6,b]],.003,0xd8d4cc,1,3)}
 // 覗き窓。丸い口の奥に、山と塔の模型や青い景色が見える。
 const niche=(x,y,hw,hh,inside)=>{
  const pts=[];for(let i=0;i<=8;i++){const t=PI/2+PI*i/8;pts.push([x-hw+hh+hh*cos(t),y+hh*sin(t)])}for(let i=0;i<=8;i++){const t=-PI/2+PI*i/8;pts.push([x+hw-hh+hh*cos(t),y+hh*sin(t)])}pts.push(pts[0])
  s.ribbon(pts.map(p=>[p[0],p[1],-.12]),pts.map(p=>[(p[0]-x)*1.09+x,(p[1]-y)*1.16+y,-.004]),pale);const q=pts.map(p=>[p[0],p[1],-.10]);for(let i=1;i<q.length;i++)s.quad([[x,y,-.10],q[i-1],q[i],[x,y,-.10]],0x0c0d0f);inside()
 }
 s.within([.075,5.75],[0,1],()=>niche(1.1,1.45,.82,.30,()=>{
  // 三つの塔を載せた岩山。凹凸のある稜線を手前と奥の二層で作る。
  const ridge=[[-.62,0],[-.5,.07],[-.4,.10],[-.28,.20],[-.16,.23],[-.06,.21],[.05,.29],[.16,.27],[.28,.17],[.42,.12],[.56,.03],[.66,0]];for(const [e,c]of[[-.16,0xd9cfb6],[-.13,0xb7a98c]])for(let i=1;i<ridge.length;i++){const f=e<-.15?0:.03;s.quad([[1.1+ridge[i-1][0],1.17,e],[1.1+ridge[i][0],1.17,e],[1.1+ridge[i][0],1.19+ridge[i][1]*.9+f,e+.02],[1.1+ridge[i-1][0],1.19+ridge[i-1][1]*.9+f,e+.02]],i%2?c:0xc9bda0,M.concrete)}
  for(const [x,y]of[[-.42,1.31],[-.16,1.42],[.10,1.47],[.36,1.34]]){s.box(1.1+x-.025,1.1+x+.025,y-.03,y+.07,-.17,-.13,0xd9cfb6);s.box(1.1+x-.033,1.1+x+.033,y+.07,y+.09,-.18,-.12,0xe6dcc4);s.box(1.1+x,1.1+x+.10,y-.03,y+.02,-.17,-.13,0xcfc4a8)}
 }))
 s.within([W-.075,7.7],[0,-1],()=>niche(.95,1.42,.8,.27,()=>s.face(.52,1.38,1.20,1.64,-.125,0xffffff,M.screen,'青い山')))
 // 奥の湾曲した画面と、通路の突き当たりに見える青い山。
 s.box(1.7,W-.07,0,2.6,6.0,6.08,sand);s.face(2.0,3.65,.55,1.95,5.99,0xffffff,M.screen,'青い山');s.block(1.7,W,5.98,6.1)
 const bow=i=>{const t=-1+2*i/14;return[2.5+2.05*t,10.55-.95*t*t]};for(let i=0;i<14;i++){const p=bow(i),q=bow(i+1);s.panel(p,q,.62,2.75,0xffffff,M.screen,'ティターノ',[i/14,0,(i+1)/14,1]);s.panel(p,q,0,.62,0x9f7f63);s.panel(p,q,2.75,3.5,0xc9ad8c)}
 s.block(0,W,10.3,D);s.block(0,1.1,9.6,D);s.block(W-1.1,W,9.6,D);s.slab(.07,W-.07,6.08,D-.07,3.5,0xc7b193)
 for(const [a,b]of[[1.2,7.2],[3.8,7.2],[2.5,8.7]])s.drum(a,b,.05,.05,3.492,3.496,0xffe6bd,M.glow,{n:10})
 s.end()
}

function truss(s,a,y,b,k=.5,c=0xdcc49c,h=k,d=k){
 const v=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1]].map(([i,j,l])=>[a+i*k,y+j*h,b+l*d]),e=(i,j)=>s.tube([v[i],v[j]],.0145,c,M.wood,4)
 for(const [i,j]of[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],[0,5],[2,7],[1,6],[0,7],[0,2]])e(i,j)
}
function guatemala(s){
 place(s,3);s.begin('グアテマラ','R3')
 const green=0x5f9364,wood=0xdcc49c,H=4.35
 s.box(0,W,2.78,H,-.02,.12,green);s.letters('グアテマラ',2.52,3.6,-.02,.62,0xe2c6a2,{depth:.08,side:0x7a6248});cell(s,H,green);ground(s,0,D-.07,0x232427,1)
 for(const a of[.45,W-.45]){s.tube([[a,H,-.02],[a,H+.16,-.30]],.013,0x17181a,1,5);s.tube([[a,H+.20,-.36],[a+.02,H+.06,-.24]],.05,0x17181a,1,8)}
 // 角材を三角に組んだ枠。入口の頭上へ張り出し、棚と柱を兼ねる。
 for(let i=0;i<5;i++)truss(s,1.95+i*.52,2.26+.09*(i%3),.35+.16*(i%2),.50);for(let i=0;i<5;i++)truss(s,1.55+i*.50,2.12+.10*(i%2),.98+.1*(i%3),.46);for(let i=0;i<3;i++)truss(s,2.0+i*.5,2.10,1.55+.08*i,.44);for(const [y,b]of[[3.05,1.3],[3.35,1.3],[3.05,1.6]])s.tube([[.1,y,b],[W-.1,y,b]],.022,0x17181a,1,6);for(let i=0;i<20;i++)s.tube([[.1+i*.24,i%2?3.05:3.35,1.3],[.34+i*.24,i%2?3.35:3.05,1.3]],.010,0x17181a,1,4)
 s.within([.075,.16],[0,1],()=>{s.face(.05,.55,1.42,1.51,-.004,0xffffff,M.print,'手作り');for(let i=0;i<5;i++)s.face(.05,i===4?.32:.55,1.34-i*.045,1.355-i*.045,-.004,0xa9c3aa)});for(let i=0;i<4;i++)truss(s,.10,.05+i*.52,1.6,.5);for(let i=0;i<4;i++)truss(s,2.55,.05+i*.52,9.95,.5)
 for(let i=0;i<4;i++)truss(s,.62+i*.52,2.12,1.55,.5);for(let i=0;i<4;i++)truss(s,2.6-(i+1)*.5,2.13,9.95,.5)
 s.block(.07,.64,1.55,2.14);s.block(2.5,3.1,9.9,D);
 s.tube([[2.30,2.62,.33],[2.34,2.52,.32],[2.32,2.2,.32],[2.33,1.92,.32]],[.03,.05,.042,.035],0xa3203a,1,8);for(const [y,a]of[[2.42,2.37],[2.04,2.33]]){s.tube([[a,y+.03,.28],[a,y-.11,.28]],[.018,.045],0xe5b52e,1,7);s.ball(a,y+.05,.28,.022,[0x4f7fc0,0xc05a9a][y>2.2?0:1],1,7)}
 // 張り子の赤い鬼が並ぶ箱と、ふくろう。
 s.within([.07,2.5],[0,1],()=>{
  s.box(0,1.5,.52,.56,-.55,0,wood,M.wood);s.box(0,1.5,1.62,1.66,-.55,0,wood,M.wood);s.box(0,.04,.56,1.62,-.55,0,wood,M.wood);s.box(1.46,1.5,.56,1.62,-.55,0,wood,M.wood);s.face(.04,1.46,.56,1.62,-.01,0x2a3a2c);for(let i=0;i<3;i++)truss(s,i*.5,.03,-.52,.5,wood,.48,.5)
  for(let i=0;i<4;i++){
   const x=.24+i*.33,z=-.28-.08*(i%2),red=0xc3232d,black=0x18181a
   for(const e of[-.05,.05]){s.box(x+e-.034,x+e+.034,.57,.68,z-.05,z+.03,black);s.box(x+e-.032,x+e+.032,.68,.84,z-.035,z+.035,red)}
   s.box(x-.10,x+.10,.84,1.14,z-.06,z+.06,red);s.box(x-.104,x+.104,.90,.935,z-.064,z+.064,black);s.box(x-.022,x+.022,.885,.95,z-.068,z-.06,0xf0efe8)
   for(const e of[-1,1]){s.tube([[x+e*.10,1.11,z],[x+e*.155,.98,z-.03],[x+e*.13,.89,z-.07]],.027,red,1,6);s.ball(x+e*.13,.87,z-.075,.032,0xf0efe8,1,7);s.tube([[x+e*.06,1.36,z],[x+e*.10,1.49,z-.01]],[.03,.004],red,1,6);s.box(x+e*.045-.03,x+e*.045+.03,1.26,1.30,z-.087,z-.08,0xf4f3ee);s.box(x+e*.045-.011,x+e*.045+.011,1.265,1.295,z-.092,z-.086,black)}
   s.box(x-.09,x+.09,1.16,1.38,z-.08,z+.07,red);s.box(x-.095,x+.095,1.14,1.20,z-.09,z-.05,black);s.box(x-.095,x+.095,1.36,1.40,z-.085,z+.075,black);s.leaves(16,q=>[x+(q()-.5)*.19,1.38+q()*.03,z+(q()-.5)*.14],.05,[black])
  }
  s.ball(1.78,.82,-.28,.115,0xd98a22,1,12,1.5);s.ball(1.78,1.06,-.29,.125,0xe0691f,1,12,.8);for(const e of[-.045,.045]){s.ball(1.78+e,1.07,-.39,.036,0xf2efe6,1,9);s.ball(1.78+e,1.07,-.422,.015,0x15130f,1,7);s.ball(1.78+e*2,.80,-.24,.06,0x3a3230,1,8,1.9)}s.box(1.55,2.02,.60,.64,-.5,-.05,wood,M.wood);truss(s,1.55,.03,-.5,.45,wood,.57,.45)
  s.block(0,2.05,-.6,.02)
 })
 // 色とりどりの蝋燭の台。
 s.within([.07,5.2],[0,1],()=>{
  s.box(0,2.1,.70,.735,-.72,0,wood,M.wood);for(const x of[.15,1.45])truss(s,x,.04,-.66,.5,wood,.65,.55)
  const wax=[0xc8202c,0xe8651c,0xf0b91e,0x2f7a4a,0x24489c,0x5a2c6a,0xef8f8a,0xe9e4da,0x7fb05a,0x8a6cc0,0x3f8fc8]
  for(let i=0;i<72;i++){const x=.12+(i%12)*.168+(s.random()-.5)*.06,z=-.65+Math.floor(i/12)*.115+(s.random()-.5)*.03,c=wax[Math.floor(s.random()*11)],r=.026+.022*s.random();if(s.random()<.36)s.ball(x,.735+r,z,r,c,1,8);else{const h=.06+.16*s.random();s.drum(x,z,r,r,.735,.735+h,c,1,{n:9});s.tube([[x,.735+h,z],[x+.004,.75+h,z]],.0025,0xeae6d8,1,3)}}
  s.block(0,2.1,-.76,.02)
 })
 // 右壁の額と織物、正面奥の画面と面、黒い牛形の箱。
 s.within([W-.08,D-.15],[0,-1],()=>{
  s.face(.15,1.55,1.18,3.0,-.03,0xffffff,M.print,'織物白');s.face(.35,1.35,.86,2.05,-.065,0xffffff,M.print,'織物青');s.face(.15,1.6,.42,1.18,-.05,0xffffff,M.print,'織物帯')
  for(const [y,x0,x1]of[[3.0,.1,1.6],[2.05,.12,1.62],[1.19,.1,1.68]])s.tube([[x0,y,-.05],[x1,y,-.05]],.019,wood,M.wood,7);for(let i=0;i<46;i++)s.box(.44+i*.02,.446+i*.02,.26,.42,-.052,-.05,[0xb52a3a,0x4f9a6a,0x7a4fa8,0xe0c04a][i%4])
  s.box(4.6,5.7,.75,2.35,-.045,0,0x111113);s.face(4.64,5.66,.79,2.31,-.05,0x2c2e30);for(let i=0;i<26;i++)s.ball(4.75+s.random()*.82,.95+s.random()*.55,-.052,.03+.035*s.random(),[0x8f9294,0xb9bbbc,0x5f6264][i%3],1,7,1,.1);s.ball(5.15,1.72,-.055,.10,0xb0b1b0,1,10,1.25,.12);s.ball(5.15,1.83,-.06,.21,0xd4d4d0,1,12,.25,.12);s.face(4.93,5.37,1.12,1.52,-.056,0xc4c4bf)
 })
 s.box(3.0,4.3,1.12,1.88,D-.13,D-.07,0x0c0c0d);s.face(3.03,4.27,1.15,1.85,D-.134,0xffffff,M.screen,'織物帯');s.ball(3.65,2.13,D-.10,.075,0xa5382c,1,10,1.45,.8);for(const e of[-.027,.027])s.ball(3.65+e,2.16,D-.158,.011,0x17110e,1,6);s.box(3.61,3.69,2.05,2.075,D-.165,D-.15,0x17110e)
 s.box(3.35,4.05,.05,.34,D-.55,D-.15,wood,M.wood);s.box(3.42,3.98,.44,.62,D-.46,D-.24,0x151417);s.box(3.46,3.94,.62,.63,D-.44,D-.26,0x8a1f28);s.panel([3.42,D-.24],[3.98,D-.24],.62,.80,0x151417);for(const x of[3.48,3.92])s.box(x-.025,x+.025,.34,.44,D-.42,D-.28,0x151417);s.box(3.30,3.42,.50,.58,D-.40,D-.30,0xd8cdb8);s.tube([[3.98,.6,D-.35],[4.12,.62,D-.35]],.018,0xe0d6c0,1,6)
 s.block(3.2,4.3,D-.62,D);s.end()
}

function ukraine(s){
 place(s,4);s.begin('ウクライナ','R4')
 const y=0xecb60c,b=0x1f63c6,deep=0x174fa3,H=4.45
 cell(s,H,y);ground(s,-.02,D-.07,y,0);s.box(.07,W-.07,2.75,H,D-.5,D-.07,y)
 // 値札と同じ白い札。縦線の並びは写真の印象に留める。
 const tag=(x,h,z)=>{s.face(x-.032,x+.032,h-.12,h,z,0xffffff,M.print,'札',[0,.02,.40,.98]);s.tube([[x,h,z],[x-.02,h+.07,z+.02]],.002,0xe9e9e4,1,3)}
 const horn=(x,h,z)=>{s.tube([[x-.20,h+.09,z],[x-.06,h+.085,z],[x+.13,h+.07,z]],[.125,.05,.032],b,1,12);s.tube([[x-.205,h+.09,z],[x-.20,h+.09,z]],[.09,.125],deep,1,12);s.box(x+.06,x+.16,h+.02,h+.11,z-.035,z+.035,b);s.tube([[x+.02,h+.05,z],[x+.04,h-.0,z]],.016,b,1,6);tag(x+.05,h+.03,z-.05)}
 // 左の棚。拡声器、本の升棚、旅行鞄、ゴムボート。
 s.within([.075,.5],[0,1],()=>{
  s.box(0,2.0,1.42,2.3,-.32,-.28,y);s.box(0,2.0,1.38,1.42,-.42,0,y);s.box(.05,1.95,1.365,1.38,-.36,-.34,0xffdf7a,M.glow);for(let i=0;i<3;i++)horn(.55+i*.5,1.43,-.18)
  s.box(0,2.0,.72,.76,-.42,0,y);for(let i=0;i<3;i++){const x=.45+i*.45;s.ball(x,.86,-.2,.055,b,1,8,1.4);s.ball(x+.04,.99,-.22,.042,b,1,8);s.tube([[x-.08,.80,-.2],[x-.16,.92,-.2],[x-.11,1.04,-.2]],[.03,.045,.02],b,1,7);tag(x+.02,.82,-.30)}
  for(let i=0;i<4;i++)s.box(2.75+i*.52,2.79+i*.52,.05,2.35,-.42,0,y);for(const h of[.05,.62,1.18,1.74,2.32])s.box(2.75,4.35,h,h+.04,-.42,0,y);for(let i=0;i<3;i++)for(let j=1;j<4;j++){s.box(2.8+i*.52,3.24+i*.52,.6+j*.56,.612+j*.56,-.30,-.28,0xffdf7a,M.glow);for(let k=0;k<5;k++)s.box(2.86+i*.52+k*.055,2.905+i*.52+k*.055,.10+j*.56,.10+j*.56+.24+.03*(k%3),-.28,-.10,k%2?b:deep)}
  for(const [x,h]of[[2.15,.62],[2.48,.50]]){s.box(x-.14,x+.14,.10,h,-.34,-.12,b);for(let k=0;k<5;k++)s.box(x-.115+k*.052,x-.10+k*.052,.13,h-.03,-.352,-.34,deep);for(const e of[-.09,.09]){s.tube([[x+e,h,-.18],[x+e,h+.32,-.18]],.008,b,1,5);s.ball(x+e,.07,-.23,.036,deep,1,7)}s.tube([[x-.09,h+.32,-.18],[x+.09,h+.32,-.18]],.013,deep,1,6);tag(x,h+.02,-.36)}
  s.block(0,4.4,-.46,.02)
 })
 const boat=Array.from({length:29},(_,i)=>{const t=2*PI*i/28;return[.62+.36*cos(t),.98+.66*sin(t),.24+.10*sin(t)]});s.tube(boat,.21,b,1,12);s.quad([[.40,.42,.24],[.84,.42,.24],[.84,1.5,.34],[.40,1.5,.34]],deep);for(let i=0;i<4;i++)s.tube([[.46+i*.11,.46,.22],[.46+i*.11,1.46,.32]],.045,deep,1,6)
 for(const e of[-1,1]){s.tube([[.62+e*.42,.30,-.02],[.62+e*.10,1.15,.02]],.014,b,1,6);s.box(.62+e*.46-.075,.62+e*.46+.075,.10,.44,-.04,-.01,b)}tag(.72,1.86,-.0);s.block(0,1.2,-.1,.55)
 // 丸い台、中央の帳場、奥の三面、正面の看板。
 s.drum(1.95,1.35,.36,.36,FLOOR,.78,y,1,{n:26});horn(1.95,.79,1.35);s.round(1.95,1.35,.36)
 s.drum(2.75,5.3,.55,.55,FLOOR,1.02,y,1,{n:30});s.box(2.75,4.1,FLOOR,1.02,4.9,5.7,y);s.ball(2.75,1.32,5.3,.155,b,1,14);s.tube(Array.from({length:12},(_,i)=>{const t=-1.3+2.9*i/11;return[2.75+.185*cos(t),1.32+.185*sin(t),5.3]}),.011,deep,1,5);s.drum(2.75,5.3,.10,.10,1.02,1.05,deep,1,{n:14});tag(2.87,1.12,5.12)
 s.round(2.75,5.3,.55);s.block(2.75,4.1,4.9,5.7)
 for(let i=0;i<3;i++){s.box(1.05+i*1.03,2.03+i*1.03,1.45,2.05,D-.56,D-.5,0x1c1b18);s.face(1.08+i*1.03,2.0+i*1.03,1.48,2.02,D-.564,0xe8d8b0,M.glow);s.face(1.42+i*1.03,1.66+i*1.03,1.66,1.83,D-.568,0xffffff,M.cut,'非売')}
 s.box(1.0,4.05,.05,1.05,9.2,9.75,y);s.block(1,4.05,9.2,9.75);s.block(0,W,10.3,D)
 s.letters('非売',2.55,3.02,3.1,.86,0xffffff,{depth:.03,layers:1,side:0xffffff});for(const x of[2.2,2.9])s.tube([[x,3.4,3.1],[x,6.6,3.1]],.004,0xcfd2d4,1,3)
 // 右の高い棚と、床に立つ内照の案内板。
 s.within([W-.075,3.6],[0,-1],()=>{s.box(0,1.7,1.62,2.75,-.44,0,y);s.box(-.0,1.7,1.55,1.60,-.52,0,y);s.box(.05,1.65,1.535,1.55,-.46,-.44,0xffdf7a,M.glow);for(let k=0;k<4;k++)s.box(1.1+k*.07,1.155+k*.07,1.62,2.05+.03*k,-.56,-.45,k%2?b:deep);s.box(0,1.7,.72,.76,-.42,0,y);for(let i=0;i<3;i++)s.box(.25+i*.5,.5+i*.5,.77,.95,-.32,-.12,i%2?b:deep);s.block(0,1.7,-.5,.02)})
 s.within([3.92,.42],[1,0],()=>{s.box(0,.86,.05,1.72,0,.06,0x111113);s.face(.03,.83,.42,1.69,-.004,0xdecfae,M.glow);s.face(.03,.83,.08,.70,-.006,0x2f8fdc,M.glow);s.face(.06,.80,.42,1.02,-.010,0xffffff,M.neon,'非売')});s.block(3.9,4.82,.38,.52)
 s.end()
}
export function buildRight(s){
 croatia(s);gabon(s);sanmarino(s);guatemala(s);ukraine(s)
 s.begin('右列の国別の幕','館');['クロアチア','ガボン','サンマリノ','グアテマラ','ウクライナ'].forEach((key,i)=>{place(s,i);flag(s,key)});s.end()
}
