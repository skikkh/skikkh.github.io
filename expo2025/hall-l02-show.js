// L02 の展示。代表時点は2025年9月15日。
// D棟はNEDO・BRAINの期間展示（9/2〜9/15）、B1・B2・A5・Cは常設、A1は当日の整理券待ち、FLEステージは催事の合間。
import {lobes,polar,angle,ring,pond,block,fronts,wallTop} from './hall-l02-plan.js'
import {areas,corners} from './hall-l02-print.js'
const R=Math.PI/180
const P=(key,r,d)=>polar(lobes[key].c,r,d)
const lit=0xffff00,white=0xf5f5f3
export function shows(tools){
 const {inner,panes,print,decal,mobile}=tools
 const fine=mobile?.6:1,N=n=>Math.max(6,Math.round(n*fine))
 // degの向きから見る平らな版。uは見る人の左から右。
 function board(p,deg,w,h0,h1,k,{color=0xffffff,to=print,lean=0,crop}={}){
  const x=Math.cos((deg-90)*R)*w/2,y=Math.sin((deg-90)*R)*w/2,c=corners(k,...crop||[]),a=-Math.cos(deg*R)*lean,b=-Math.sin(deg*R)*lean
  to.raw([[p[0]-x+a,p[1]-y+b,h1],[p[0]+x+a,p[1]+y+b,h1],[p[0]+x,p[1]+y,h0],[p[0]-x,p[1]-y,h0]],c,color)
 }
 // 円弧の版。内側から見る時は角度の増える向き、外側から見る時は減る向きが右。
 function curve(c,r,lo,hi,h0,h1,k,{color=0xffffff,to=print,outward=false,n=0}={}){
  n||=Math.ceil((hi-lo)/6)
  for(let i=0;i<n;i++){
   const s=lo+(hi-lo)*i/n,e=lo+(hi-lo)*(i+1)/n,p=polar(c,r,s),q=polar(c,r,e)
   const [u,v]=outward?[1-i/n,1-(i+1)/n]:[i/n,(i+1)/n],g=corners(k,u,v)
   to.raw([[...p,h1],[...q,h1],[...q,h0],[...p,h0]],g,color)
  }
 }
 // 帯の仕切り。黒い帯と銀の支柱。
 function belts(list,gold=false){
  list.forEach((p,i)=>{
   inner.cylinder(p,.024,.05,gold?.15:.17,gold?.14:.16,gold?0x18191b:0x8b8e93,gold?0:8,N(16))
   inner.rod([...p,.05],[...p,gold?.86:.95],gold?.024:.03,gold?0xf1eedf:0x55585e,gold?0:8,8)
   if(gold)inner.sphere(p,.9,.042,0xf7f6f0,0,8)
   block(['c',...p,.12])
   if(!i)return
   const q=list[i-1]
   if(!gold)inner.wall(p,q,.84,.89,0x17181a,15)
   else for(let j=0;j<8;j++){const at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,.82-1.1*t*(1-t)];inner.rod(at(j/8),at((j+1)/8),.012,0xe0b52d,0,5)}
   const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],l=Math.hypot(p[0]-q[0],p[1]-q[1]);block(['b',...m,Math.atan2(q[1]-p[1],q[0]-p[0])/R,l,.05])
  })
 }
 function monitor(p,deg,w,h,mid,k,stand=true){
  const at=s=>[p[0]+Math.cos(deg*R)*s,p[1]+Math.sin(deg*R)*s]
  inner.box(p,deg+90,w+.05,.05,mid-h/2-.025,mid+h/2+.025,0x101113,10)
  // 映像の内容を確認できない画面は消灯した黒い面にする。
  if(k)board(at(.031),deg,w,mid-h/2,mid+h/2,k,{color:lit})
  if(stand){inner.rod([...at(-.06),.06],[...at(-.06),mid],.035,0x17181a,8,8);inner.box(at(-.03),deg+90,w*.62,.52,.024,.075,0x17181a,10);block(['b',...p,deg+90,w*.7,.5])}
 }
 function cooler(key,deg,h){
  // 壁掛けの室内機。
  const p=P(key,lobes[key].r-.42,deg);inner.box(p,deg+90,.92,.23,h,h+.3,0xf4f4f1,0)
  const q=P(key,lobes[key].r-.545,deg);inner.box(q,deg+90,.82,.02,h+.02,h+.07,0x6d7073,0)
 }
 function table(p,deg,l,w,h,color=white){
  inner.box(p,deg,l,w,h-.035,h,color,0)
  const x=Math.cos(deg*R),y=Math.sin(deg*R)
  for(const s of [-1,1])for(const t of [-1,1])inner.rod([p[0]+x*s*(l/2-.06)-y*t*(w/2-.05),p[1]+y*s*(l/2-.06)+x*t*(w/2-.05),.024],[p[0]+x*s*(l/2-.06)-y*t*(w/2-.05),p[1]+y*s*(l/2-.06)+x*t*(w/2-.05),h-.03],.018,0x9a9ca0,8,6)
  block(['b',...p,deg,l,w])
 }
 reception();past();future();jaxa();hydrogen();gravity();waiting();stem();stage();court()

 function reception(){
  // D5・D6。入口側の受付と、出口側のアンケート机・六段の冊子棚（NEDO仕様書8〜12頁）。
  const p=P('D5',2.72,46)
  inner.box(p,136,1.8,.6,.024,.95,white,0);inner.box(p,136,1.88,.68,.95,.985,0xe9e9e6,0);block(['b',...p,136,1.88,.68])
  inner.box([p[0]+.25,p[1]-.2],136,.3,.22,.985,1.0,0x2e7ab8,0)
  monitor(P('D5',3.28,36),216,.93,.53,1.5,null)
  const q=P('D5',3.12,212);table(q,122,1.8,.6,.72)
  for(const [s,c] of [[-.5,0xf8f8f8],[.05,0xf8f8f8],[.5,0x2e7ab8]]){const x=Math.cos(122*R)*s,y=Math.sin(122*R)*s;inner.box([q[0]+x,q[1]+y],122,.3,.21,.72,.74,c,0)}
  for(const d of [193,232]){
   const r=P('D5',3.32,d),x=Math.cos(d*R),y=Math.sin(d*R)
   for(let i=0;i<6;i++){const h=.32+i*.2,b=[r[0]+x*i*.025,r[1]+y*i*.025];inner.box(b,d+90,.5,.16,h,h+.015,0xa9adb1,8);for(const s of [-.13,.12])inner.box([b[0]-y*s,b[1]+x*s],d+90,.2,.02,h+.015,h+.17,[0x2f86c0,0x74b75f,0xf2f2ef][(i+(s>0?1:0))%3],0)}
   for(const s of [-.26,.26])inner.rod([r[0]-y*s,r[1]+x*s,.024],[r[0]-y*s+x*.15,r[1]+x*s+y*.15,1.52],.015,0x8f9397,8,6)
   block(['b',...r,d+90,.56,.42])
  }
  belts([[17.45,49.36],[18.2,48.84],[18.95,48.32]])
  cooler('D5',50,2.0)
 }
 function past(){
  // 地球儀。白い二段の円台、黒い窪み、φ1.24mの表示球。
  const g=P('D1',.4,12)
  inner.cylinder(g,.024,.34,1.94,1.9,0xededea,0,N(56));inner.cylinder(g,.34,.94,1.55,1.53,0xf3f3f0,0,N(56))
  inner.annulus(g,.0,.6,0,360,.945,0x55595f,8,15);inner.cylinder(g,.945,1.0,.42,.40,0x2b2d31,8,N(28));inner.rod([...g,.98],[...g,1.16],.1,0x26282c,8,12)
  const m=N(48),n=N(28),face=187,rad=.62,h=1.7
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const v=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>{const lat=Math.PI/2-a*Math.PI/n,lon=b/m*360-180,f=(face-(lon-18))*R;return [g[0]+rad*Math.cos(lat)*Math.cos(f),g[1]+rad*Math.cos(lat)*Math.sin(f),h+rad*Math.sin(lat)]})
   print.raw(v,corners('earth',j/m,(j+1)/m,i/n,(i+1)/n),0xdfffff&0xffff60)
  }
  block(['c',...g,1.94])
  // 円台の縁に立てた楕円の解説板。
  ;[['e1950',118],['e1750',152],['e1882',187],['e1906',222],['eLimit',256]].forEach(([k,d])=>oval(k,polar(g,1.2,d),d))
  function oval(k,p,d){
   const w=.35,t=.225,pitch=36*R,out=[Math.cos(d*R),Math.sin(d*R)],right=[Math.cos((d-90)*R),Math.sin((d-90)*R)],n=N(32),mid=1.13
   const at=(u,v,o=0)=>{const back=-v*t*Math.cos(pitch),up=v*t*Math.sin(pitch);return [p[0]+right[0]*u*w+out[0]*(back+o*Math.sin(pitch)),p[1]+right[1]*u*w+out[1]*(back+o*Math.sin(pitch)),mid+up+o*Math.cos(pitch)]}
   const points=Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n)])
   const [x,y,W,H]=areas[k]
   print.raw(points.map(([u,v])=>at(u,v,.012)),points.map(([u,v])=>[(x+W/2+u*W*.493)/2048,1-(y+H/2-v*H*.49)/2048]))
   inner.face(points.map(([u,v])=>at(u*1.01,v*1.01)),0xe9e9e6,0)
   points.forEach(([u,v],i)=>{const q=points[(i+1)%n];inner.face([at(u,v),at(...q),at(...q,.012),at(u,v,.012)],0xf0f0ee,0)})
   // 支えの白い台。
   const a=at(-.45,.1),b=at(.45,.1);inner.face([[a[0],a[1],.94],[b[0],b[1],.94],b,a],0xe4e4e1,0)
   const c=at(-.45,-.8),e=at(.45,-.8);inner.face([[c[0],c[1],.94],[e[0],e[1],.94],e,c],0xe4e4e1,0)
  }
  // 地球儀を背後から抱く水色の円弧壁と、両端の白い門形。
  const lo=-42,hi=78,r=2.42
  curve(g,r,lo,hi,.024,2.32,'arc');inner.arc(g,r+.07,lo,hi,.024,2.32,0xf4f4f2,0,6)
  inner.annulus(g,r,r+.07,lo,hi,2.32,0xf4f4f2,0,6)
  for(const d of [lo,hi])inner.wall(polar(g,r,d),polar(g,r+.07,d),.024,2.32,0xf4f4f2,0)
  block(['r',...g,r-.02,r+.09,lo,hi])
  for(const d of [lo+2,hi-2,22]){
   const p=polar(g,r+.16,d),e=angle(lobes.D1.c,p),q=polar(lobes.D1.c,4.52,e)
   for(const s of [p,q])inner.box(s,d,.12,.36,.024,2.62,white,0)
   const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];inner.box(m,Math.atan2(q[1]-p[1],q[0]-p[0])/R,Math.hypot(p[0]-q[0],p[1]-q[1]),.36,2.5,2.62,white,0)
   block(['b',...p,d,.12,.36],['b',...q,d,.12,.36])
  }
  // 外周の説明壁。青い見出し帯が続く。
  const c=lobes.D1.c
  inner.arc(c,4.55,-80,92,.024,2.36,0xf3f3f1,0,4);inner.annulus(c,4.55,4.64,-80,92,2.36,0xf3f3f1,0,6)
  for(const d of [-80,92])inner.wall(polar(c,4.55,d),polar(c,4.64,d),.024,2.36,0xf3f3f1,0)
  for(const [k,a,b] of [['nitrogen',-76,-47],['marine',-46,-17],['green',-16,13],['limit',42,71]])curve(c,4.535,a,b,.04,2.34,k,{n:6})
  belts([110,134,158].map(d=>polar(g,2.24,d)));belts([214,238].map(d=>polar(g,2.24,d)))
  cooler('D1',40,2.92);cooler('D1',128,2.7)
 }
 function future(){
  const g=P('D3',.55,238)
  // 大気からCO₂を集める塔の模型。三つの灰色の帯の間に青緑の積層フィン。
  inner.cylinder(g,.024,.2,1.22,1.2,white,0,N(48));inner.annulus(g,.82,1.08,0,360,.205,0xc9fff6,2,10)
  inner.cylinder(g,.2,.42,.72,.72,0xc8fff7,2,N(36),false)
  const band=(h0,h1,k,r)=>{inner.cylinder(g,h0,h1,r,r,0x8f8c93,0,N(40));inner.annulus(g,0,r,0,360,h0,0x78757c,0,12)
   for(let i=0;i<4;i++){const d=55+i*90;curve(g,r+.012,d-20,d+20,h0+.03,h1-.03,k,{outward:true,n:5})
    for(let j=0;j<4;j++)inner.arc(g,r+.012,d+25,d+65,h0+.05+j*(h1-h0-.06)/4,h0+.1+j*(h1-h0-.06)/4,0xf0eef2,0,10)}}
  band(.42,.92,'d03',.82);band(1.24,1.72,'d02',.79);band(2.02,2.52,'d01',.82)
  for(const [lo,hi] of [[.92,1.24],[1.72,2.02]]){inner.cylinder(g,lo,hi,.58,.58,0x1f3a3d,8,N(28),false);for(let h=lo+.035;h<hi-.01;h+=.047){inner.annulus(g,.58,.73,0,360,h,0x3f8f8c,8,15);inner.cylinder(g,h-.006,h+.006,.73,.73,0x7fd6cf,8,N(32),false)}}
  inner.cylinder(g,2.52,2.6,.7,.68,0x9d9a9f,0,N(36));for(let i=0;i<5;i++)inner.cylinder(g,2.6+i*.035,2.627+i*.035,.61,.61,i%2?0x8b8578:0xa59f92,0,N(36))
  // 02の段の両脇は二次元コードの板。読取用の柄は起こさず、灰色の地だけを置く。
  for(const d of [55,145,235,325])for(const s of [-34,34])curveBlank(g,.81,d+s-9,d+s+9,1.28,1.68)
  function curveBlank(c,r,a,b,h0,h1){inner.arc(c,r,a,b,h0,h1,0x35587f,0,6)}
  block(['c',...g,1.22])
  // 分子の透明球。円板は四種の気体名。
  const kinds=['CO2','Ar','N2','O2','N2','O2','CO2','Ar','CO2','N2','Ar','N2','CO2'],spots=[[-1.0,.3,4.35],[-.45,-.25,4.55],[.75,.2,4.5],[1.1,-.2,4.42],[-.35,.35,4.15],[-.72,.1,3.98],[.3,-.35,4.1],[.95,.3,4.02],[.88,-.1,3.7],[.22,.25,3.62],[-.2,-.2,3.78],[.3,.02,3.25],[-.25,.18,3.3]]
  kinds.forEach((k,i)=>{const [x,y,h]=spots[i],p=[g[0]+x*Math.cos(145*R)+y*Math.cos(55*R),g[1]+x*Math.sin(145*R)+y*Math.sin(55*R)],d=55+(i*37)%70-35,r=.2
   panes.sphere(p,h,r,0xeaf2f4,0,N(14))
   const n=N(20),[X,Y,W]=areas[k],c=Math.cos((d-90)*R),s=Math.sin((d-90)*R)
   for(const f of [1,-1]){const v=Array.from({length:n},(_,j)=>[Math.cos(j*2*Math.PI/n),Math.sin(j*2*Math.PI/n)]);const o=.004*f
    print.raw(v.map(([u,w])=>[p[0]+c*u*.155+Math.cos(d*R)*o,p[1]+s*u*.155+Math.sin(d*R)*o,h+w*.155]),v.map(([u,w])=>[(X+W/2+u*f*W*.46)/2048,1-(Y+W/2-w*W*.46)/2048]))}
   inner.rod([...p,h+r],[...p,4.92],.004,0xd9dbdd,8,3)})
  for(let i=0;i<=10;i++){const at=(s,t)=>[g[0]+s*Math.cos(145*R)+t*Math.cos(55*R),g[1]+s*Math.sin(145*R)+t*Math.sin(55*R),4.92];inner.rod(at(-1.4+i*.28,-.55),at(-1.4+i*.28,.55),.006,0xf4f4f2,8,3);if(i<5)inner.rod(at(-1.4,-.55+i*.275),at(1.4,-.55+i*.275),.006,0xf4f4f2,8,3)}
  // 手前の白い円弧卓。五本の角脚と板状端末。
  const a=0,b=112,r0=1.95,r1=2.42
  inner.annulus(g,r0,r1,a,b,.88,white,0,6);inner.annulus(g,r0,r1,a,b,.8,0xe3e3e0,0,6);inner.arc(g,r0,a,b,.8,.88,white,0,6);inner.arc(g,r1,a,b,.8,.88,white,0,6)
  for(const d of [a,b])inner.wall(polar(g,r0,d),polar(g,r1,d),.8,.88,white,0)
  for(let i=0;i<5;i++)inner.box(polar(g,2.18,a+9+i*(b-a-18)/4),a+9+i*(b-a-18)/4,.34,.3,.024,.8,0xf0f0ed,0)
  for(let i=0;i<6;i++){const d=a+11+i*18,p=polar(g,2.2,d);inner.box(p,d,.17,.25,.895,.905,0x202227,10);inner.rod([...p,.88],[...p,.9],.03,0x9b9ea3,8,6);print.raw([[-.075,.115],[-.075,-.115],[.075,-.115],[.075,.115]].map(([u,v])=>[p[0]+Math.cos(d*R)*u-Math.sin(d*R)*v,p[1]+Math.sin(d*R)*u+Math.cos(d*R)*v,.9065]),corners('tablet',.1,.9,.55,.6),lit)}
  block(['r',...g,r0,r1,a,b])
  // 壁沿いの展示壁。左から未来への取り組み、投影、食料と環境、奥に試料棚、右にCO₂の割合。
  const c=lobes.D3.c,r=4.72
  const wall=(lo,hi,h=2.36)=>{inner.arc(c,r,lo,hi,.024,h,0xf3f3f1,0,4);inner.annulus(c,r,r+.09,lo,hi,h,0xf3f3f1,0,6);inner.arc(c,r-.012,lo,hi,h-.17,h-.001,0x45b2dc,0,4);for(const d of [lo,hi])inner.wall(polar(c,r,d),polar(c,r+.09,d),.024,h,0xf3f3f1,0)}
  wall(130,213);wall(219,264);wall(271,318)
  curve(c,r-.02,131,154,.36,2.34,'future',{n:5});curve(c,r-.02,155,178,.62,2.35,'crying',{color:0xffffb8,n:5});curve(c,r-.02,180,212,.05,2.34,'food',{n:7})
  curve(c,r-.02,220,231,.05,2.34,'lasting',{n:3});curve(c,r-.02,235,263,.05,2.34,'bio',{n:6});curve(c,r-.02,272,317,.05,2.34,'catch',{n:9})
  // 牧場の模型。白い台、草地、赤い屋根の牛舎と牛。
  const q=P('D3',4.02,163),d=163
  const L=(u,v)=>[q[0]+Math.cos((d+90)*R)*u-Math.cos(d*R)*v,q[1]+Math.sin((d+90)*R)*u-Math.sin(d*R)*v]
  inner.box(q,d+90,1.95,.92,.024,.3,0xe9e9e6,0);inner.box(L(0,.02),d+90,2.05,1.0,.3,.8,white,0);inner.face([L(-1.0,-.47),L(1.0,-.47),L(1.0,.51),L(-1.0,.51)].map(p=>[...p,.806]),0x6d9a3c,13)
  block(['b',...q,d+90,2.05,1.04])
  const barn=(u,v,w,t,h,color)=>{const m=L(u,v);inner.box(m,d+90,w,t,.806,.806+h,0xf0efe9,0);const e=.03,top=.806+h+t*.3;for(const s of [-1,1])inner.face([[...L(u-w/2-e,v+s*(t/2+e)),.8+h],[...L(u+w/2+e,v+s*(t/2+e)),.8+h],[...L(u+w/2+e,v),top],[...L(u-w/2-e,v),top]],color,0)
   for(const s of [-1,1])inner.face([[...L(u+s*w/2,v-t/2),.8+h],[...L(u+s*w/2,v+t/2),.8+h],[...L(u+s*w/2,v),top-.01]],0xf0efe9,0)
   for(let i=0;i<5;i++)inner.box(L(u-w*.38+i*w*.19,v+t/2+.003),d+90,w*.1,.006,.82,.806+h*.72,0x3f4246,0)}
  barn(.12,-.12,.78,.4,.17,0xd23b33);barn(-.62,-.2,.42,.28,.12,0x8a9298)
  for(let i=0;i<9;i++){const m=L(-.8+(i*.41)%1.62,.2+(i*.137)%.26);inner.box(m,d+90+i*41,.075,.032,.832,.868,i%2?0x26262a:0xf2f1ed,0);const k=(d+90+i*41)*R;inner.box([m[0]+Math.cos(k)*.046,m[1]+Math.sin(k)*.046],d+90+i*41,.026,.02,.85,.878,0x2c2c30,0);for(const s of [-1,1])inner.rod([m[0]+Math.cos(k)*.025*s,m[1]+Math.sin(k)*.025*s,.808],[m[0]+Math.cos(k)*.025*s,m[1]+Math.sin(k)*.025*s,.835],.006,0x47443f,0,4)}
  for(let i=0;i<12;i++){const s=-.96+i*.175;inner.rod([...L(s,.46),.806],[...L(s,.46),.86],.005,0xefeee8,0,4);if(i<11)inner.rod([...L(s,.46),.846],[...L(s+.175,.46),.846],.004,0xefeee8,0,4)}
  for(let i=0;i<7;i++){const m=L(-.9+i*.3,-.4+(i%2)*.03);inner.sphere(m,.86,.055,i%3?0x3f6d2c:0x557f35,13,8)}
  for(const u of [-.6,.55]){const m=L(u,.36);inner.box(m,d+90,.17,.012,.82,.95,0xf6f6f3,0)}
  // 奥の試料棚と黒い機器台。
  const s=P('D3',4.2,216.5);inner.box(s,306,.52,.5,.024,.98,0x17181b,10);block(['b',...s,306,.52,.5])
  belts([P('D3',3.55,236),P('D3',3.55,256)])
  cooler('D3',108,2.9);cooler('D3',326,2.9)
 }
 function jaxa(){
  const c=lobes.B1.c,r=3.98
  // 幅10m・高さ3mの曲面LED。静止した月面と地球（上映映像の複製ではない）。
  const lo=-71,hi=71,n=24
  for(let i=0;i<n;i++){const s=lo+(hi-lo)*i/n,e=lo+(hi-lo)*(i+1)/n,u=10*i/n,v=10*(i+1)/n,p=polar(c,r,s),q=polar(c,r,e)
   inner.face([[...p,.64],[...q,.64],[...q,3.64],[...p,3.64]],0xffffff,12,[[u,0],[v,0],[v,3],[u,3]])}
  // 黒い機器台と、上の茶灰色の化粧板。
  inner.arc(c,r-.16,lo,hi,.024,.52,0x141518,10,6);inner.annulus(c,r-.16,r+.06,lo,hi,.52,0x1c1d20,10,6)
  for(let i=0;i<12;i++){const d=lo+6+i*11.8;inner.box(polar(c,r-.14,d),d+90,.3,.2,.52,.6,0x111214,10)}
  inner.arc(c,r-.04,lo,hi,3.66,4.28,0x4a3f36,0,6);inner.annulus(c,r-.04,r+.3,lo,hi,3.66,0x26211d,0,6)
  for(const d of [lo,hi])inner.wall(polar(c,r-.16,d),polar(c,4.4,d),.024,4.28,0x141517,0)
  {const p=polar(c,r-.03,5),x=Math.cos((5+90)*R),y=Math.sin((5+90)*R),h=3.02,s=.33;print.raw(Array.from({length:28},(_,j)=>{const a=j*2*Math.PI/28;return [p[0]+x*Math.cos(a)*s,p[1]+y*Math.cos(a)*s,h+Math.sin(a)*s]}),Array.from({length:28},(_,j)=>{const a=j*2*Math.PI/28,[X,Y,W]=areas.disc;return [(X+W/2+Math.cos(a)*W*.465)/2048,1-(Y+W/2-Math.sin(a)*W*.465)/2048]}),lit)}
  block(['r',...c,r-.18,r+.5,lo,hi])
  // 周囲の暗幕。
  for(const [a,b] of [[72,142],[218,288]])inner.arc(c,4.36,a,b,.024,(d=>{const p=polar(c,4.36,d);return wallTop(lobes.B1,...p)-.03}),0x1b1b1e,15,4)
  // 入口から見て左の大型ケース：有人与圧ローバー（1/5）とLUPEX（1/4）。
  const a=P('B1',2.98,268)
  inner.box(a,0,2.5,1.0,.1,.72,0x121316,10);inner.box(a,0,2.4,.9,.03,.1,0xdfe9ff,2);inner.box(a,0,2.46,.96,.72,.735,0x5b6470,0)
  glassBox(a,0,2.46,.96,.735,1.75);block(['b',...a,0,2.5,1.0])
  rover([a[0]-.48,a[1]+.02],.735);lupex([a[0]+.78,a[1]],.735)
  board([a[0]-.95,a[1]+.47],90,.3,.75,.86,'rover',{lean:.05});board([a[0]+.62,a[1]+.47],90,.3,.75,.86,'lupex',{lean:.05})
  {const q=[a[0],a[1]-.4];inner.box(q,0,1.9,.06,2.28,2.86,0x101113,10);board([q[0],q[1]+.034],90,1.82,2.32,2.82,'photo',{color:lit});for(const s of [-.7,.7])inner.rod([q[0]+s,q[1],2.86],[q[0]+s,q[1],4.7],.014,0x2a2b2e,8,5)}
  // 右のケース：SLIM（1/4）とLEV-2。
  const b=P('B1',2.98,92)
  inner.box(b,0,1.7,1.0,.1,.78,0x121316,10);inner.box(b,0,1.6,.9,.03,.1,0xdfe9ff,2);inner.box(b,0,1.66,.96,.78,.795,0x4e6079,0)
  glassBox(b,0,1.66,.96,.795,1.72);block(['b',...b,0,1.7,1.0])
  slim([b[0]-.2,b[1]],.795);lev([b[0]+.55,b[1]-.22],.795)
  board([b[0]-.35,b[1]-.47],270,.3,.81,.92,'slim',{lean:.05});board([b[0]+.55,b[1]-.47],270,.24,.81,.9,'lev',{lean:.05})
  // 直管ライト。
  for(const t of [-1.6,1.6]){const p=[c[0]-1.5,c[1]+t],q=[c[0]+1.3,c[1]+t*.75];inner.rod([...p,4.72],[...q,4.72],.024,0xfff4e2,2,6);inner.rod([...p,4.77],[...q,4.77],.034,0x232427,8,6);for(const s of [p,q])inner.rod([...s,4.77],[...s,5.9],.008,0x2a2b2e,8,4)}
  // 入口の窓文字と当日の時刻表。
  const f=fronts.B1
  curveFront('jaxa',f.door+f.half+.45,f.door+f.half+6.9,1.2,2.15)
  const q=polar(pond,14.35,f.door-f.half-1.6),d=f.door-f.half-1.6+180
  inner.rod([...q,.024],[...q,1.0],.02,0x222327,8,6);inner.box(q,d+90,.5,.4,.02,.05,0x222327,8);inner.box(q,d+90,.62,.03,.78,1.66,0x101114,0);board([q[0]+Math.cos(d*R)*.02,q[1]+Math.sin(d*R)*.02],d,.6,.8,1.64,'program');block(['b',...q,d+90,.62,.4])
 }
 function curveFront(k,lo,hi,h0,h1){
  // 外周線のガラスに貼る白文字。池側から見て読める向き。
  curve(pond,14.85-.055,lo,hi,h0,h1,k,{to:decal,n:4})
 }
 function glassBox(p,deg,l,w,h0,h1){
  const x=Math.cos(deg*R),y=Math.sin(deg*R),at=(s,t)=>[p[0]+x*s*l/2-y*t*w/2,p[1]+y*s*l/2+x*t*w/2],v=[at(-1,-1),at(1,-1),at(1,1),at(-1,1)]
  v.forEach((q,i)=>{const n=v[(i+1)%4];panes.wall(q,n,h0,h1,0xe4edf0);inner.rod([...q,h0],[...q,h1],.007,0xc9d3d8,8,4);inner.rod([...q,h1],[...n,h1],.007,0xc9d3d8,8,4)})
  panes.face(v.map(q=>[...q,h1]),0xe4edf0)
 }
 function rover(p,h){
  // 白い角丸の客室、前の大窓、上の日除け状の板、片側三輪ずつの金属車輪。全長1.2m。
  const at=(u,v)=>[p[0]+u,p[1]+v]
  const ring=(u,s,t)=>[[-.26*s,.21],[-.26*s,.4*t+.05],[-.17*s,.5*t+.04],[.17*s,.5*t+.04],[.26*s,.4*t+.05],[.26*s,.21]].map(([v,z])=>[...at(u,v),h+z])
  const parts=[[-.56,.82,.86],[-.5,1,1],[.42,1,1],[.55,.9,.82]].map(v=>ring(...v))
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){const k=(j+1)%6;inner.face([parts[i][j],parts[i+1][j],parts[i+1][k],parts[i][k]],0xf1f1ee,0)}
  for(const e of [0,3])inner.face(parts[e],e?0xe9e9e6:0xe0e0dd,0)
  inner.box(at(-.05,0),0,.98,.5,h+.55,h+.565,0xe3e4e4,0);for(const u of [-.45,.35])for(const v of [-.17,.17])inner.rod([...at(u,v),h+.52],[...at(u,v),h+.55],.01,0x8d9094,8,4)
  inner.box(at(-.02,0),0,1.08,.44,h+.15,h+.225,0x33353a,8)
  for(const v of [-.12,.12]){const n=16,q=o=>Array.from({length:n},(_,j)=>{const a=j*2*Math.PI/n;return [...at(.566+o-Math.sin(a)*.006,v+Math.cos(a)*.052),h+.35+Math.sin(a)*.052]});inner.face(q(0),0xd9dadb,0);inner.face(q(.004).map(([x,y,z])=>[x,p[1]+v+(y-p[1]-v)*.75,h+.35+(z-h-.35)*.75]),0x111318,10)}
  for(const u of [-.4,-.02,.38])for(const v of [-.27,.27]){const w=at(u,v),n=N(18);for(let j=0;j<n;j++){const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n,t=v>0?.06:-.06,q=(s,r,o)=>[w[0]+Math.cos(s)*r,w[1]+o,h+.112+Math.sin(s)*r];inner.face([q(a,.11,-t),q(b,.11,-t),q(b,.11,t),q(a,.11,t)],j%2?0x5d6066:0x7b7f86,8);inner.face([q(a,.11,t),q(b,.11,t),q(b,.035,t*1.1),q(a,.035,t*1.1)],0x8b8f95,8)}inner.rod([...at(u,v*.5),h+.15],[...at(u,v),h+.112],.02,0x4a4d52,8,5)}
  inner.rod([...at(-.3,.12),h+.56],[...at(-.3,.12),h+.72],.008,0xb7babd,8,4);inner.cylinder(at(-.3,.12),h+.72,h+.75,.02,.07,0xeeeeeb,0,12)
 }
 function lupex(p,h){
  const at=(u,v)=>[p[0]+u,p[1]+v]
  inner.box(at(0,0),0,.36,.3,h+.13,h+.27,0xc89a35,11);inner.box(at(0,0),0,.4,.34,h+.27,h+.285,0x27406e,10);inner.box(at(-.05,0),0,.16,.16,h+.285,h+.36,0xd4a640,11)
  for(const u of [-.17,.17])for(const v of [-.2,.2])for(let j=0;j<10;j++){const a=j*Math.PI/5,b=a+Math.PI/5,q=(s,o)=>[...at(u+Math.cos(s)*.075,v+o),h+.077+Math.sin(s)*.075];inner.face([q(a,-.035),q(b,-.035),q(b,.035),q(a,.035)],0x9a9da2,8);inner.face([[...at(u,v+(v>0?.035:-.035)),h+.077],q(a,v>0?.035:-.035),q(b,v>0?.035:-.035)],0x63666c,8)}
  inner.rod([...at(.1,0),h+.28],[...at(.1,0),h+.58],.013,0xc9ccd0,8,6);inner.box(at(.1,0),0,.09,.15,h+.56,h+.62,0xd8d9da,0);inner.rod([...at(.18,.05),h+.2],[...at(.18,.05),h+.42],.022,0xb99035,11,8)
 }
 function slim(p,h){
  // 二つの推薬タンクを抱えた本体、金色の断熱材、上を向く薄膜電池、五つの半球脚。
  const at=(u,v)=>[p[0]+u,p[1]+v]
  inner.cylinder(at(-.13,0),h+.2,h+.62,.2,.2,0xd5a02c,11,N(18));inner.cylinder(at(.15,0),h+.2,h+.6,.18,.18,0xe0ad38,11,N(18))
  inner.box(at(0,0),0,.56,.36,h+.24,h+.56,0xcf9928,11);inner.sphere(at(-.13,0),h+.62,.17,0xdaa634,11,12,.45)
  for(const s of [-1,1])inner.face([[...at(-.3,s*.12),h+.68],[...at(.32,s*.12),h+.66],[...at(.3,s*.3),h+.42],[...at(-.28,s*.3),h+.44]],0x1f2a44,10)
  for(const [u,v] of [[-.3,-.2],[-.3,.2],[.02,.27],[.32,-.18],[.32,.18]]){inner.rod([...at(u*.7,v*.7),h+.27],[...at(u*1.12,v*1.12),h+.07],.018,0x8a8d92,8,6);inner.sphere(at(u*1.12,v*1.12),h+.05,.055,0xbdbfc2,8,10,.8)}
  for(const u of [-.1,.12]){inner.cylinder(at(u,0),h+.05,h+.2,.085,.03,0x35363a,8,N(14),false)}
  inner.rod([...at(.24,.05),h+.6],[...at(.3,.1),h+.86],.009,0xd0d2d5,8,5);inner.rod([...at(-.24,-.05),h+.66],[...at(-.3,-.1),h+.84],.009,0xd0d2d5,8,5)
 }
 function lev(p,h){
  // 直径約8cmの球が左右に開いた車輪と、中央の撮像部。
  const r=.055;for(const s of [-1,1]){const c=[p[0],p[1]+s*.034];inner.sphere(c,h+r,r,0xb9bcc1,8,14);inner.cylinder([p[0]+.1,c[1]],h,h+.004,.01,.01,0x777777,8,6)}
  inner.box(p,0,.045,.04,h+.035,h+.1,0x3a3c41,8);inner.rod([...p,h+.05],[p[0]-.09,p[1],h+.01],.008,0x8f9297,8,5)
 }
 function hydrogen(){
  // 無電解グリーン水素生成。白い格子窓の奥で青紫に光る機器室、前に斜めの黒い操作卓。
  const a=26.35,b0=57.25,b1=62.05
  inner.box([a,b0+.35],90,.7,.12,.024,2.75,0xf0f0f1,0);inner.box([a,b1-.35],90,.7,.12,.024,2.75,0xf0f0f1,0)
  const g0=b0+.7,g1=b1-.7
  inner.box([a,(g0+g1)/2],90,g1-g0,.12,.024,.72,0xf0f0f1,0);inner.box([a,(g0+g1)/2],90,g1-g0,.12,2.55,2.75,0xf0f0f1,0)
  for(let i=0;i<=3;i++)inner.box([a,g0+(g1-g0)*i/3],90,.07,.1,.72,2.55,0xf4f4f5,0);inner.box([a,(g0+g1)/2],90,g1-g0,.08,1.58,1.65,0xf4f4f5,0)
  panes.wall([a,g0],[a,g1],.72,2.55,0xd5d8ff)
  // 機器室の内側。
  const back=a+1.72
  inner.wall([back,g0-.3],[back,g1+.3],.024,2.75,0xa79ee8,14);for(const b of [g0-.3,g1+.3])inner.wall([a+.06,b],[back,b],.024,2.75,0x9a92e0,14)
  inner.face([[a+.06,g0-.3,.04],[back,g0-.3,.04],[back,g1+.3,.04],[a+.06,g1+.3,.04]],0x8c86c4,14);inner.face([[a+.06,g0-.3,2.74],[back,g0-.3,2.74],[back,g1+.3,2.74],[a+.06,g1+.3,2.74]],0x5a549a,14)
  for(const [b,r,h] of [[g0+.55,.26,1.75],[g0+1.25,.2,1.5],[g1-.6,.3,1.35]]){const p=[a+.95,b];inner.cylinder(p,.3,h,r,r,0xb8bace,14,N(20));inner.sphere(p,h,r,0xb8bace,14,N(14),.4);for(const s of [-1,1])for(const t of [-1,1])inner.rod([p[0]+s*r*.7,p[1]+t*r*.7,.04],[p[0]+s*r*.7,p[1]+t*r*.7,.32],.025,0x8d8fa6,14,5);inner.rod([...p,h+r*.35],[...p,2.18],.03,0xc8cadf,14,6)}
  for(let i=0;i<5;i++)inner.rod([a+1.35,g0-.2,1.92+i*.085],[a+1.35,g1+.2,1.92+i*.085],.026,i%2?0xd7d9ea:0xaeb1cd,14,6)
  for(const b of [g0,g0+.95,g0+1.9,g1])inner.rod([a+1.42,b,.04],[a+1.42,b,2.4],.032,0x9a9cb8,14,5)
  inner.box([a+1.2,(g0+g1)/2+.1],90,.62,.5,.04,1.2,0x9fa2c0,14);inner.box([a+.94,(g0+g1)/2+.1],90,.4,.02,.72,1.05,0x3d63c9,2)
  inner.rod([a+.95,g0+.55,2.18],[a+.95,g1-.6,2.18],.03,0xc8cadf,14,6)
  block(['b',(a+29.5)/2-.04,(b0+b1)/2,0,29.5-a+.1,6.4])
  // 操作卓。
  const d=[25.62,(g0+g1)/2],w=1.5
  const v=[[-.24,.024],[-.3,.82],[.16,1.06],[.24,.024]]
  for(let i=0;i<3;i++){const [s,h]=v[i],[t,k]=v[i+1];inner.face([[d[0]+s,d[1]-w/2,h],[d[0]+s,d[1]+w/2,h],[d[0]+t,d[1]+w/2,k],[d[0]+t,d[1]-w/2,k]],0x1c1e22,10)}
  for(const s of [-1,1])inner.face(v.map(([u,h])=>[d[0]+u,d[1]+s*w/2,h]),0x1c1e22,10)
  for(const t of [-.4,.4]){const q=(u,y)=>[d[0]-.3+.46*u-.005,d[1]+t+y,.82+.24*u+.012];print.raw([q(.86,-.15),q(.86,.15),q(.2,.15),q(.2,-.15)],corners('tablet'),lit)}
  block(['b',...d,90,w,.56])
  board([26.27,b0+.36],180,.52,.75,2.2,'hydro',{color:0xffffb8})
  // 隣との仕切りの白い幕。
  inner.arc(lobes.B1.c,4.86,228,300,.05,2.62,0xefeeea,15,2);inner.arc(lobes.B1.c,4.86,228,300,2.62,2.68,0x9a9ca0,8,4)
 }
 function gravity(){
  // 計画図の六角のカプセルと、壁面の画面。現地写真がないため外形だけを置く。
  const p=P('A5',2.12,336),n=6
  for(let i=0;i<n;i++){const d=156+30+i*60,a=polar(p,.98,d),b=polar(p,.98,d+60),c=polar(p,.9,d),e=polar(p,.9,d+60)
   inner.wall(a,b,.024,2.36,0x3c4240,0);inner.face([[...a,2.36],[...b,2.36],[...e,2.36],[...c,2.36]],0xa8adab,8)}
  inner.face(Array.from({length:6},(_,i)=>[...polar(p,.9,186+i*60),2.3]),0x2c302f,0)
  const f=polar(p,.98*Math.cos(30*R)+.012,156);board(f,156,.9,1.28,1.55,'capsule');block(['c',...p,.94])
  const w=lobes.A5;inner.arc(w.c,3.3,294,322,.024,2.25,0x3f4442,0,5);inner.arc(w.c,3.3,344,355,.024,2.25,0x3f4442,0,5)
  const m=P('A5',3.2,306);monitor(m,126,1.18,.68,1.52,'connect',false);inner.box(P('A5',3.08,306),216,1.25,.42,.024,.92,0x343937,0);block(['b',...P('A5',3.08,306),216,1.25,.42])
 }
 function waiting(){
  // A1・A2。白い間仕切りと整理券の待ち列。
  const c=lobes.A1.c,d=36.5,x=Math.cos(d*R),y=Math.sin(d*R),L=(u,v)=>[c[0]+x*u-y*v,c[1]+y*u+x*v]
  for(let i=0;i<5;i++){const p=L(-1.6+i*.98,-.35);inner.box(p,d,.96,.05,.05,1.98,0xf4f4f2,0);inner.box(L(-2.05+i*.98,-.35),d+90,.55,.05,.024,.05,0xb7babd,8)}
  block(['b',...L(.36,-.35),d,4.9,.3])
  // 寄せ書き板。来場者の絵とキャラクターは描き起こさず、題と白地だけ。
  const m=L(-2.3,-2.62),n=d+180;inner.box(m,n+90,2.0,.04,.45,1.95,0xf6f6f4,0);board([m[0]+Math.cos(n*R)*.024,m[1]+Math.sin(n*R)*.024],n,1.96,.47,1.93,'message')
  for(const s of [-.85,.85]){const q=[m[0]+Math.cos((n+90)*R)*s,m[1]+Math.sin((n+90)*R)*s];inner.rod([...q,.04],[...q,1.9],.028,0xb78f5e,0,5);inner.box(q,n,.5,.05,.024,.08,0xb78f5e,0)}
  block(['b',...m,n+90,2.0,.42])
  belts([-1.3,0,1.3,2.6].map(u=>L(u,1.15)));belts([-.9,.35,1.6].map(u=>L(u,.38)),true);belts([L(-2.6,2.5),L(-1.2,2.75),L(.2,2.9),L(1.7,2.9)])
  const s=L(-2.55,.62);inner.rod([...s,.03],[...s,1.12],.016,0xa9adb1,8,6);inner.cylinder(s,.024,.045,.17,.16,0xa9adb1,8,16);inner.box(s,n+90,.46,.02,1.08,1.42,0xdfe5e8,8);board([s[0]+Math.cos(n*R)*.013,s[1]+Math.sin(n*R)*.013],n,.44,1.09,1.41,'ticket');block(['c',...s,.14])
  cooler('A1',95,2.7);cooler('A1',340,2.7);cooler('A3',90,2.6);cooler('A3',345,2.6)
 }
 function stem(){
  // C。金色の渦の絵、光る説明壁、実験台と顕微鏡、安全キャビネット。
  const c=lobes.C.c,r=2.93
  for(const [k,a,b,color] of [['trinity',212,226,0xffffb8],['institute',227,257,0xffffb8],['patients',259,294,0xffffb8]])curve(c,r,a,b,.55,2.2,k,{color,n:5})
  curve(c,r,227,294,2.2,2.52,'biostar',{n:8});inner.arc(c,r+.02,211,295,.024,2.54,0xf3f3f1,0,5)
  curve(c,r,300,346,.25,2.45,'mural',{n:8});inner.arc(c,r+.02,299,347,.024,2.5,0x6b4a22,0,5)
  // 実験台。
  const p=[5.55,45.35];inner.box(p,8,1.65,.68,.82,.87,0x16171a,10)
  for(const s of [-1,1])for(const t of [-1,1]){const q=[p[0]+Math.cos(8*R)*s*.72-Math.sin(8*R)*t*.27,p[1]+Math.sin(8*R)*s*.72+Math.cos(8*R)*t*.27];inner.box(q,8,.06,.06,.024,.82,0xf1f1ef,0)}
  inner.box([p[0],p[1]],8,1.5,.05,.2,.25,0xf1f1ef,0);block(['b',...p,8,1.65,.68])
  for(const s of [-.42,.3])scope([p[0]+s,p[1]+.04],.87)
  function scope(q,h){inner.box(q,8,.2,.34,h,h+.1,0xeeeeec,0);inner.box([q[0],q[1]-.12],8,.12,.1,h+.1,h+.46,0xeeeeec,0);inner.box([q[0],q[1]+.02],8,.24,.2,h+.2,h+.22,0x2c2e33,0);inner.rod([q[0],q[1]+.02,h+.27],[q[0],q[1]+.02,h+.44],.05,0x35373c,8,10);inner.box([q[0],q[1]-.03],8,.1,.24,h+.42,h+.5,0xeeeeec,0)
   for(const u of [-.033,.033])inner.rod([q[0]+u,q[1]+.1,h+.38],[q[0]+u,q[1]+.24,h+.5],.021,0x1f2023,8,8);for(let i=0;i<3;i++)inner.rod([q[0]-.03+i*.03,q[1]+.02,h+.1],[q[0]-.03+i*.03,q[1]+.02,h+.19],.013,0xc7c9cc,8,6)}
  // 安全キャビネット。
  const k=polar(c,2.45,196),d=196;inner.box(k,d+90,1.05,.66,.7,1.0,0xeceff0,0);inner.box(k,d+90,1.05,.66,1.62,2.05,0xeceff0,0);inner.box(polar(c,2.74,d),d+90,1.05,.08,1.0,1.62,0xdfe6e8,8)
  for(const s of [-.5,.5]){const q=[k[0]-Math.sin(d*R)*s,k[1]+Math.cos(d*R)*s];inner.box(q,d,.66,.05,.024,2.05,0xeceff0,0)}
  {const q=polar(c,2.14,d),x=-Math.sin(d*R)*.48,y=Math.cos(d*R)*.48;panes.wall([q[0]-x,q[1]-y],[q[0]+x,q[1]+y],1.15,1.62,0xd8ecef)};inner.box(polar(c,2.4,d),d+90,.9,.03,1.58,1.61,0xdff4ff,2);block(['b',...k,d+90,1.05,.7])
  // 化粧品の透明ケースと立ち画面、黒い丸椅子。
  const e=polar(c,2.38,2);inner.box(e,92,.62,.42,.024,.95,0xf3f3f1,0);glassBox(e,92,.6,.4,.95,1.3);for(let i=0;i<4;i++)inner.cylinder([e[0]+(i%2)*.1-.05,e[1]-.2+i*.13],.95,1.08+(i%2)*.05,.026,.02,[0x2f8f98,0xe8e8e4,0x3d9fae,0xd9c594][i],10,10);block(['b',...e,92,.62,.42])
  inner.rod([...polar(c,2.72,2),.95],[...polar(c,2.72,2),1.9],.03,0x1c1d20,8,6);monitor(polar(c,2.66,2),182,.72,.42,1.72,null,false)
  for(const q of [[4.7,46.12],[6.35,46.18]]){inner.cylinder(q,.5,.55,.16,.16,0x18191b,10,N(18));inner.rod([...q,.05],[...q,.5],.022,0x9a9da1,8,6);inner.cylinder(q,.024,.05,.19,.17,0x303236,8,N(16));block(['c',...q,.13])}
  cooler('C',262,2.62)
 }
 function stage(){
  // FLEステージ。低い黒い壇に三つの画面、青い格子状の曲面ベンチ、柄物のクッション。
  const c=lobes.F.c,f=polar(c,4.2,171)
  inner.arc(c,3.35,144,198,.024,.2,0x17181b,0,6);inner.annulus(c,3.35,5.12,144,198,.2,0x25262a,0,6);for(const d of [144,198])inner.wall(polar(c,3.35,d),polar(c,5.12,d),.024,.2,0x17181b,0)
  block(['r',...c,3.33,5.3,144,198])
  ;[['dots',151],['fle',171],['fle',191]].forEach(([k,d])=>{const p=polar(c,4.3,d),v=[p[0]+Math.cos(d*R)*.08,p[1]+Math.sin(d*R)*.08];inner.box(v,d+90,.55,.45,.2,1.1,0x17181b,10);inner.box(p,d+90,1.42,.05,1.08,1.9,0x0e0f11,10);board(polar(c,4.268,d),d+180,1.36,1.11,1.87,k,{color:lit})})
  // 紙を貼り合わせたような青い格子のベンチ。
  const bench=(lo,hi)=>{const r0=2.72,r1=3.18,n=Math.round((hi-lo)/3.4)
   for(let i=0;i<=n;i++){const d=lo+(hi-lo)*i/n
    for(const s of [-1,1]){if(i+s<0||i+s>n)continue;const e=lo+(hi-lo)*(i+s/2)/n;inner.wall(polar(f,r0,d),polar(f,(r0+r1)/2,e),.024,.43,s>0?0x2f7fb4:0x2a71a4,16);inner.wall(polar(f,(r0+r1)/2,e),polar(f,r1,d),.024,.43,s>0?0x3688bd:0x2b75a8,16)}}
   for(const r of [r0,(r0+r1)/2,r1])inner.arc(f,r,lo,hi,.38,.43,0x3a93c8,0,4)
   for(let i=0;i<n*2;i++){const d=lo+(hi-lo)*(i+.5)/n/2;inner.wall(polar(f,r0,d),polar(f,r1,d),.39,.43,0x3a93c8,0)}
   block(['r',...f,r0,r1,lo,hi])}
  bench(-66,-24);bench(-9,33)
  for(const [r,d,col] of [[1.95,-46,0x88b24a],[2.02,2,0x4d9a83],[1.9,38,0xb9bd4e]]){const p=polar(f,r,d);inner.sphere(p,.225,.36,col,15,N(16),.56);inner.sphere([p[0]+.05,p[1]],.37,.2,col,15,N(12),.5);block(['c',...p,.3])}
  const e=polar(c,4.95,142.6);inner.rod([...e,.04],[...e,.46],.075,0xc62a28,0,12);inner.rod([...e,.46],[...e,.54],.03,0x25262a,8,8);block(['c',...e,.09])
  cooler('F',171,2.45);cooler('F',250,2.45)
 }
 function court(){
  // D棟の入口札と、白い支柱・金色の鎖。
  const f=fronts.D5,d=f.door-f.half-3.0,p=polar(pond,14.85-.06,d);board(p,d+180,.46,1.5,1.79,'nedo')
  belts([polar(pond,13.05,f.door-f.half-3.4),polar(pond,12.45,f.door-f.half-8)],true)
 }
}
