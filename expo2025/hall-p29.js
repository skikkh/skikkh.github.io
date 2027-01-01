// P29 国際機関館。ITER・万博博物館・ASEAN・ISA・ISTC の五つの展示を、入口から出口まで一続きに置く。
// 躯体と戸口は会場データの実測。展示の位置は2025年4月29日の館内映像を基準に、画素比から求めた推定。
// 座標は u=広場から見て右（西）、d=外壁の外面から奥、y=高さ。詳しくは hall-p29-parts.js。
import * as T from './lib/three.module.min.js'
import {toLocal,K,hex,layer,planLight,bodyMaterial,printMaterial,veilMaterial} from './hall-p29-parts.js'
import {sheets,lands,parties,mapPoint} from './hall-p29-print.js'

// 外壁の四つの戸口。4月の運用では左の組の右側から入り、右の組の左側から出る。
const doors=[[39.447,42.074,false],[42.496,45.129,true],[51.458,54.08,true],[54.513,57.145,false]]
const inside=2.0,ceiling=d=>7.62-.033*d
const pi=Math.PI

export function installHall({meshes,light,mobile}){
 const body=layer(),ink=layer(),lamp=layer(),veil=layer()
 const {box,wall,rod,lathe,plate,face}=body
 const {wall:printed,glow}=sheets(mobile)
 // 歩行の障害物。線分は [u,d,u,d,半幅]、円は [u,d,半径]。
 const lines=[],rounds=[],shades=[]
 const stop=(a,b,r=.05)=>lines.push([a[0],a[1],b[0],b[1],r])
 const post=(u,d,r)=>rounds.push([u,d,r])
 const block=(u0,d0,u1,d1)=>{const r=Math.min(u1-u0,d1-d0)/2;if(u1-u0>d1-d0)stop([u0+r,(d0+d1)/2],[u1-r,(d0+d1)/2],r);else stop([(u0+u1)/2,d0+r],[(u0+u1)/2,d1-r],r)}
 // 正面から見て左の点 a から右の点 b へ張る面。x=右へ、o=手前へ。
 const plane=(a,b)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=[(b[0]-a[0])/l,(b[1]-a[1])/l],t=[r[1],-r[0]]
  const at=(x,o=0)=>[a[0]+r[0]*x+t[0]*o,a[1]+r[1]*x+t[1]*o]
  return {l,r,t,at,
   slab:(c,x0,x1,y0,y1,o0,o1,kind=0,param=0)=>wall(c,at(x0,(o0+o1)/2),at(x1,(o0+o1)/2),y0,y1,o1-o0,kind,param),
   show:(name,x0,x1,y0,y1,o=.008,gain,cut)=>{
    const lit=name in printed.rects
    ;(lit?ink:lamp).sheet((lit?printed:glow).rects[name],at(x0,o),at(x1,o),y0,y1,gain,cut)
   },
   // 画面の四隅の丸み。枠と同じ色の小片で角を覆う。
   corners:(c,x0,x1,y0,y1,o,q)=>{
    for(const [x,y,i,j] of [[x0,y0,1,1],[x1,y0,-1,1],[x1,y1,-1,-1],[x0,y1,1,-1]]){
     const p=[[x,y]];for(let k=0;k<=4;k++){const e=k*pi/8;p.push([x+i*q*(1-Math.sin(e)),y+j*q*(1-Math.cos(e))])}
     face(c,p.map(([x,y])=>{const [u,d]=at(x,o);return [u,y,d]}),K.paint)
    }
   }}
 }
 // 背の高い仕切り。照明の遮りと歩行の障害を同時に登録する。
 const panel=(c,a,b,h,th=.1,kind=0,y0=0)=>{wall(c,a,b,y0,h,th,kind);stop(a,b,th/2);if(h>1.9)shades.push([...a,...b])}
 const monitor=(f,name,x0,x1,y0,y1,gain=[1,1,1])=>{f.slab(0x111216,x0-.03,x1+.03,y0-.03,y1+.03,.02,.075,K.screen);if(name)f.show(name,x0,x1,y0,y1,.083,gain)}
 const hang=(name,a,b,y0,y1,back=name)=>{const f=plane(a,b),g=plane(b,a);f.show(name,0,f.l,y0,y1,.012);g.show(back,0,g.l,y0,y1,.012);return f}
 const stanchion=(u,d)=>{lathe(0xa9abad,[u,0,d],[[.17,0],[.17,.018],[.03,.045],[.024,.06],[.024,.92],[.034,.93],[.034,.98],[0,.98]],0,2*pi,10,K.metal);post(u,d,.1)}
 const belt=(...p)=>{p.forEach(([u,d])=>stanchion(u,d));for(let i=1;i<p.length;i++){wall(0x24262b,p[i-1],p[i],.88,.93,.006,K.cloth);stop(p[i-1],p[i],.03)}}
 const stool=(c,u,d,h=.45,r=.18)=>{lathe(c,[u,0,d],[[0,h],[r,h],[r,h-.04],[r*.74,h-.04],[r*.74,0]],0,2*pi,12,K.wood);post(u,d,r*.8)}

 shell();front();istc();iter();museum();asean();isa();rest()

 // ---- 床・壁・屋根裏と設備 ----
 function shell(){
  plate(0x9a9a9d,[[36.3,1.5],[60.25,1.5],[60.25,25.12],[36.3,25.12]],.003,K.floor,.05)
  // ITERの暗い床、ASEANとISAの砂色の敷物と金属の見切り。
  plate(0x4a4443,[[36.75,2.5],[40.47,2.5],[40.47,11.38],[41.85,11.68],[41.85,12.1],[36.75,15.3]],.006,K.floor,.12)
  plate(0xb3a88e,[[43,4.6],[50.9,4.6],[50.9,6.4],[51.2,6.4],[51.2,13.8],[43.35,13.8],[43.35,8.9],[43,8.9]],.007,K.floor,.09)
  plate(0xb1a886,[[51.45,4.9],[54.7,4.9],[55.0,11.6],[51.7,11.6]],.007,K.floor,.1)
  for(const [a,b] of [[[43,4.6],[50.9,4.6]],[[51.45,4.9],[54.7,4.9]]])wall(0xc3c2bb,a,b,.004,.014,.07,K.metal)
  // 仕切り側・奥・西の外皮。西と広場側は褐色、ITERの背後は暗い。
  const east=plane([36.32,.35],[36.32,25.1]),south=plane([36.3,25.08],[60.25,25.08]),west=plane([60.22,25.1],[60.22,.35]),north=plane([60.25,.36],[36.3,.36])
  east.slab(0x2a2828,0,east.l,0,7.6,-.02,0)
  for(let i=0;i<8;i++){
   const w=west.l/8,s=south.l/8,e=north.l/8
   for(const [f,q,c,y] of [[west,w,0x72604f,0],[south,s,0x5e5147,0],[north,e,0x63564b,3.84]]){
    const p=[f.at(i*q),f.at((i+1)*q)]
    face(c,[[p[0][0],y,p[0][1]],[p[1][0],y,p[1][1]],[p[1][0],7.6,p[1][1]],[p[0][0],7.6,p[0][1]]],K.west,[i*q,(i+1)*q,(i+1)*q,i*q])
   }
  }
  for(const [a,b] of [[60.25,57.6],[51,45.5],[39,36.3]]){const f=plane([a,.36],[b,.36]);face(0x63564b,[[a,0,.36],[b,0,.36],[b,3.84,.36],[a,3.84,.36]],K.west,[0,a-b,a-b,0]);void f}
  // 西壁の柱、胴縁、筋交い。
  const bays=[2.2,8,13.9,19.6,24.9]
  for(const d of bays){box(0x4e443c,60.05,3.75,d,.3,7.5,.28,K.paint);for(const y of [3.4,6.7])box(0x5d5249,59.98,y,d,.05,.42,.42,K.metal)}
  for(const d of [5.1,10.95,16.75,22.25])box(0x54493f,60.1,3.75,d,.2,7.5,.17,K.paint)
  for(const y of [3.4,6.78])box(0x54493f,60.08,y,12.7,.18,.17,24.6,K.paint)
  for(let i=1;i<bays.length;i++)for(const s of [0,1])rod(0x4f453d,[60.06,s?3.3:.1,bays[i-1]+.2],[60.06,s?.1:3.3,bays[i]-.2],.045,6,K.paint)
  // 西壁の高窓。映像1分43秒の看板と黄色い壁の方位から、この柱間と求めた。
  box(0x3f3a37,60.17,5.52,12.42,.1,1.14,2.8,K.paint);for(let i=0;i<2;i++)face([.77,.85,.93],[[60.1,5.02,11.08+i*1.36],[60.1,5.02,12.4+i*1.36],[60.1,6.02,12.4+i*1.36],[60.1,6.02,11.08+i*1.36]],K.glow)
  // 折板屋根と鉄骨。柱は6m間隔。
  const roof=(d,o=0)=>ceiling(d)-o
  face(0x9a9a97,[[36.3,roof(.35),.35],[60.25,roof(.35),.35],[60.25,roof(25.1),25.1],[36.3,roof(25.1),25.1]],K.deck)
  const steel=0x4d4c4b
  for(const u of [42.28,48.28,54.28]){
   for(const [y,w,h] of [[.24,.2,.02],[.42,.012,.34],[.6,.2,.02]])for(let i=0;i<4;i++){const a=.4+i*6.17,b=a+6.17;const p=(s,t,e)=>[u+s*w/2,roof(e,y)+t*h/2,e];for(const s of [-1,1])face(steel,[p(s,-1,a),p(s,-1,b),p(s,1,b),p(s,1,a)],K.paint);face(steel,[p(-1,-1,a),p(1,-1,a),p(1,-1,b),p(-1,-1,b)],K.paint)}
   box(0x85888d,u,3.3,14.5,.25,6.6,.25,K.paint);box(0x77797d,u,.02,14.5,.42,.03,.42,K.metal);post(u,14.5,.17)
  }
  for(const d of [2.2,8.1,14.5,19.6]){box(steel,48.28,roof(d,.82),d,23.8,.3,.16,K.paint);box(0x5b5a58,48.28,roof(d,.66),d,23.8,.02,.24,K.paint)}
  for(let i=0;i<13;i++){const d=1.1+i*1.93;box(0x7a7977,48.28,roof(d,.11),d,23.8,.15,.06,K.metal)}
  for(const [u,a,b] of [[42.28,2.2,8.1],[48.28,8.1,14.5],[54.28,2.2,8.1],[48.28,14.5,19.6]])for(const s of [-1,1])rod(0x656462,[u,roof(a,.7),a],[u+s*5.9,roof(b,.7),b],.022,5,K.metal)
  // 銀色の送風管と吊り金具、電線の束。
  const pipe=(p,r)=>{for(let i=1;i<p.length;i++)rod(0xb7babd,p[i-1],p[i],r,14,K.metal);for(let i=1;i<p.length;i++){const L=Math.hypot(...[0,1,2].map(j=>p[i][j]-p[i-1][j])),n=Math.floor(L/1.2);for(let j=1;j<n;j++){const q=[0,1,2].map(k=>p[i-1][k]+(p[i][k]-p[i-1][k])*j/n),e=[0,1,2].map(k=>q[k]+(p[i][k]-p[i-1][k])/L*.04);rod(0x9a9da1,q,e,r*1.05,14,K.metal);rod(0x5a5a5b,[q[0],q[1]+r,q[2]],[q[0],roof(q[2],.1),q[2]],.008,4,K.metal)}}}
  pipe([[39.6,5.55,3.2],[39.6,5.4,15.8],[43.4,5.4,16.4],[58.6,5.4,16.4]],mobile?.25:.27);pipe([[41.1,5.95,2.4],[41.1,5.85,13]],.17);pipe([[58.5,6.15,4.2],[58.5,5.95,21]],.24)
  for(const d of [7.4,13.1,18.6])rod(0x1a1b1d,[58.2,6.02,d],[58.27,6.02,d],.19,18,K.paint)
  for(const [u,d] of [[40.4,.8],[47.2,1],[53.1,.9]])box(0x8b8d8f,u,5.1,d+7,.3,.07,13.4,K.metal)
  // 線状の灯具、レールの投光器。
  const batten=(u,d,l,turnY=0,y=5)=>{box(0x3b3c3e,u,y+.05,d,.08,.05,l,K.paint,0,turnY);box([1.05,.99,.88],u,y,d,.055,.045,l-.05,K.glow,0,turnY)}
  for(const [u,d] of [[45.3,3.2],[50.6,3.5],[56.6,4.3],[47,7.6],[46.2,11.6],[50,9.4],[53.7,7.2],[57,9.6],[45.6,15.7],[51.2,15.2],[57.4,14.4],[57.6,19.6]])batten(u,d,1.5,u%2>1?.35:-.35,4.9)
  const spot=(u,y,d,to,c=[1.2,1.13,.98])=>{const v=[to[0]-u,to[1]-y,to[2]-d],l=Math.hypot(...v),q=t=>[u+v[0]/l*t,y+v[1]/l*t,d+v[2]/l*t];rod(0x17181a,q(-.1),q(.09),.05,8,K.paint);rod(c,q(.092),q(.097),.043,8,K.glow);rod(0x17181a,[u,y,d],[u,y+.16,d],.012,4,K.paint)}
  for(const [u,d] of [[43.9,4.7],[45.2,4.7],[46.7,4.8],[48.9,4.3]])spot(u,3.02,d,[u+.2,1.5,d+1.5])
  for(const [u,d,v,e] of [[44.6,8.9,43.4,10],[44.8,12.5,43.5,12],[47.1,9,48.3,9.6],[49.6,9.6,48.5,10],[50.3,11.6,51.2,11],[52.9,7,51.7,7.6],[53.6,8.8,52.4,10.4]])spot(u,4.3,d,[v,1.5,e])
  for(let i=0;i<7;i++)spot(40.1,3.62,5.4+i*1.1,[36.8,1.6,5.4+i*1.1],[1.05,.82,.58])
  box(0x151617,40.1,3.8,8.7,.05,.05,8.4,K.paint)
 }

 // ---- 広場側の戸口 ----
 function front(){
  const dark=0x434750,trim=0x5b606a
  for(const [a,b] of [[39,45.5],[51,57.6]]){
   const f=plane([b,inside],[a,inside]),o=doors.filter(q=>q[0]>a&&q[1]<b).map(q=>[b-q[1],b-q[0]]).sort((p,q)=>p[0]-q[0])
   // 映像では戸口の間の柱が室内側で太い。
   const gap=[o[0][1]-.12,o[1][0]+.12]
   for(const [x0,x1] of [[0,o[0][0]],gap,[o[1][1],b-a]]){f.slab(dark,x0,x1,0,3.38,-.28,0);f.slab(0x2c2f35,x0,x1,0,.1,0,.012)}
   f.slab(dark,0,b-a,3.36,3.84,-.28,0)
   for(const u of [a,b])wall(dark,[u,.36],[u,inside],0,3.84,.06)
   plate(0x3a3d44,[[a,.36],[b,.36],[b,inside],[a,inside]],3.84,K.paint)
   stop([a,.36],[a,inside]);stop([b,.36],[b,inside])
  }
  for(const [i,[a,b]] of doors.entries()){
   const m=(a+b)/2,w=(b-a)/2-.08
   box(trim,m,3.335,1.67,b-a,.07,.16,K.paint);box(0x34373e,m,3.36,1.02,b-a,.03,1.3,K.paint)
   for(const s of [-1,1]){
    const u=s<0?a:b
    box(trim,u-s*.037,1.65,1.67,.074,3.3,.16,K.paint)
    // 外へ90度開いた扉。引手は押し棒と縦の丸棒。
    box(0x515764,u-s*.11,1.665,1.6-w/2,.05,3.26,w,K.paint)
    box(0x2d3036,u-s*.138,1.52,1.6-w+.3,.008,.6,.16,K.screen)
    rod(0xb4babb,[u-s*.175,.86,1.6-w+.1],[u-s*.175,1.36,1.6-w+.1],.014,8,K.metal)
    for(const y of [.9,1.32])rod(0xb4babb,[u-s*.135,y,1.6-w+.1],[u-s*.175,y,1.6-w+.1],.009,6,K.metal)
    box(0x9b9fa3,u-s*.14,1.06,1.6-w+.12,.014,.24,.06,K.metal)
   }
   box(0x9b9d9e,m,.008,1.67,b-a-.14,.012,.2,K.metal)
   if(i===0)belt([a+.22,.12],[b-.22,.12]);if(i===3)belt([a+.22,-.16],[b-.22,-.16])
  }
  // 掲示。入口は二つの戸口の間の外柱、出口は室内側の柱。
  const o=plane([42.074,.0],[42.496,.0]);o.slab(0xe9e9e5,.04,.38,1.18,1.7,.012,.02);o.show('in',.04,.38,1.445,1.7,.026);o.show('reserve',.04,.38,1.18,1.44,.026)
  const q=plane([54.6,inside],[53.99,inside]);q.slab(0xe9e9e5,.1,.51,1.55,1.86,0,.01);q.show('out',.1,.51,1.55,1.86,.016)
  box(0xe3e4e2,45.2,1.32,inside+.015,.07,.11,.03,K.paint);box(0xb9322f,57.35,1.1,inside+.03,.16,.2,.05,K.paint)
  lamp.sheet(glow.rects.exitLamp,[54.52,inside+.02],[54.07,inside+.02],3.48,3.71)
 }

 // ---- ISTC：戸口の間のくぼみ ----
 function istc(){
  const f=plane([51,.44],[45.5,.44]),grey=0x8c8d8c
  f.slab(grey,0,5.5,0,3.84,-.05,0);for(let i=1;i<5;i++)f.slab(0x4e5052,i*1.1-.005,i*1.1+.005,0,3.84,0,.003);for(let i=1;i<6;i++)f.slab(0x4e5052,0,5.5,i*.64-.005,i*.64+.005,0,.003)
  const s=plane([45.53,.44],[45.53,inside]);s.slab(grey,0,1.56,0,3.84,0,.03);for(let i=1;i<6;i++)s.slab(0x4e5052,0,1.56,i*.64-.005,i*.64+.005,.03,.033)
  // 切り抜いた大陸を壁から浮かせる。青い区域は一段手前。
  const relief=(c,shape,o0,o1)=>{
   const p=shape.map(q=>{const [x,y]=mapPoint(q);return [.12+x*5.22,.62+y*2.78]})
   const v=p.map(([x,y])=>new T.Vector2(x,y))
   const at=([x,y],o)=>{const [u,d]=f.at(x,o);return [u,y,d]}
   for(const t of T.ShapeUtils.triangulateShape(v,[]))face(c,t.map(i=>at(p[i],o1)),K.paint)
   for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];face(c,[at(a,o0),at(b,o0),at(b,o1),at(a,o1)],K.paint)}
  }
  for(const p of Object.values(lands))relief(0xe6e6e8,p,0,.045)
  for(const p of Object.values(parties))relief(0x6f7fc0,p,.045,.052)
  monitor(f,'istcFilm',2.55,3.93,1.2,1.98)
  // 立体の頭文字。字画を箱と弧で組む。
  const c=0x6a7089,h=.52,y=3.18,z=[.03,.1],bar=(x0,x1,y0,y1)=>f.slab(c,x0,x1,y0,y1,...z,K.metal)
  const arc=(x,cy,rx,ry,from,to,t=.095)=>{for(let i=0;i<8;i++){const q=[from+(to-from)*i/8,from+(to-from)*(i+1)/8],P=(e,k,o)=>{const [u,d]=f.at(x+(rx-k)*Math.cos(e),o);return [u,cy+(ry-k)*Math.sin(e),d]};face(c,[P(q[0],0,z[1]),P(q[1],0,z[1]),P(q[1],t,z[1]),P(q[0],t,z[1])],K.metal);face(c,[P(q[0],0,z[0]),P(q[1],0,z[0]),P(q[1],0,z[1]),P(q[0],0,z[1])],K.metal);face(c,[P(q[0],t,z[0]),P(q[1],t,z[0]),P(q[1],t,z[1]),P(q[0],t,z[1])],K.metal)}}
  bar(2.6,2.7,y,y+h);arc(2.96,y+h*.73,.16,.14,.35,1.5*pi);arc(2.96,y+h*.27,.16,.14,.5*pi,-pi*.85);bar(3.2,3.6,y+h-.095,y+h);bar(3.35,3.45,y,y+h);arc(3.93,y+h/2,.24,h/2,.75,2*pi-.75)
  f.show('istcName',2.6,3.92,2.8,3.11,.012);s.show('istcMark',.12,1.42,1.72,2.14,.04)
  // 丸みのある受付台、案内の置台。
  lathe(0xd9dadd,[46.55,0,1.5],[[.5,0],[.5,.1],[.62,.16],[.62,.86]],-.2,pi+.2,20,K.paint);lathe(0x9b9fa6,[46.55,0,1.5],[[.626,.44],[.626,.5]],-.2,pi+.2,20,K.metal)
  lathe(0x2c3557,[46.55,0,1.5],[[0,.9],[.7,.9],[.7,.86],[.6,.86]],0,2*pi,24,K.paint);post(46.55,1.5,.66)
  box(0xf0f0ee,46.2,.99,1.75,.16,.2,.03,K.paint,0,.4);box(0xd4d8dc,46.78,.98,1.72,.05,.16,.05,K.paint);box(0xe7e4dc,46.5,.915,1.86,.3,.02,.21,K.paint,0,.2)
  lathe(0x2c3557,[49.3,0,1.35],[[0,.42],[.34,.42],[.34,.38],[.05,.36],[.05,.02],[.25,0]],0,2*pi,18,K.paint);post(49.3,1.35,.3)
  hang('bannerIstc',[50.95,2.7],[50.2,2.7],2.75,4.77);rod(0x9da0a2,[50.95,4.79,2.7],[50.2,4.79,2.7],.012,5)
  stop([51,.6],[45.5,.6],.1)
 }

 // ---- ITER：橙の長い壁、太陽、トカマク模型、透ける映写幕 ----
 function iter(){
  const orange=hex(0xc96a24),deep=hex(0xb75c1f),f=plane([36.75,4.2],[36.75,15.2]),L=f.l
  // 上から上段、画面、下段、青い巾木。
  f.slab(orange,0,L,2.32,3.4,-.2,0);f.slab(deep,0,L,.55,1.5,-.2,0);f.slab(0x226690,0,L,0,.55,-.2,-.05);f.slab(0x17212a,0,L,1.48,2.34,-.2,-.03,K.screen)
  for(const y of [.54,1.49,2.33])f.slab(0x8d4a1c,0,L,y-.006,y+.006,0,.004)
  stop([36.75,2.5],[36.75,18],.06);shades.push([36.75,4.2,36.75,15.2])
  for(let i=0;i<21;i++){const a=.05+i*.519,b=a+.519,p=[f.at(a,-.025),f.at(b,-.025)];face([1,1,1],[[p[0][0],1.5,p[0][1]],[p[1][0],1.5,p[1][1]],[p[1][0],2.32,p[1][1]],[p[0][0],2.32,p[0][1]]],K.band)}
  // 太陽は建設の見出しの端から約3.7m奥。39秒と45秒の画面から求めた。
  const ball=[];for(let i=0;i<=20;i++){const q=-pi/2+pi*i/20;ball.push([.75*Math.cos(q),.75*Math.sin(q)])}
  lathe([1,1,1],[36.73,1.7,12.95],ball,-pi/2,pi/2,24,K.sun);post(36.9,12.95,.62)
  const S=(n,d,w,y0,y1,cut)=>f.show(n,d-4.2,d-4.2+w,y0,y1,.006,[1,1,1],cut)
  S('iterTokamak',4.26,2.06,2.35,3.39);S('iterUnite',6.4,4.68,2.36,3.38);S('iterBuild',6.8,3.08,.56,1.47);S('iterClimate',10.2,2.24,.66,1.46);S('iterSun',11.1,1.93,2.35,3.38,[.25,.95]);S('iterWelcome',13.05,2.05,2.36,3.36);S('iterWay',13.74,1.41,.72,1.36)
  // 紺の背壁と裏の通路。非常口の灯だけが見える。
  panel(0x232a4d,[36.75,2.5],[39.15,2.5],3.4,.12);panel(0x1d1d20,[36.35,21.6],[38.7,21.6],4.2,.1);panel(0x232225,[36.75,15.25],[36.75,21.6],3.4,.1);panel(0x232225,[38.62,18.95],[38.62,21.6],3.75,.1)
  lamp.sheet(glow.rects.exitLamp,[37.45,21.53],[37.9,21.53],2.36,2.59);stop([36.8,18.3],[38.6,18.3],.05)
  tokamak(37.9,3.62)
  // 映写幕。黒い柱と梁の間にL字に張り、室内側にも同じ像が透ける。
  const black=0x1b1c1e,p=[[40.4,6.9],[40.4,11.3],[41.8,11.6]]
  for(const [u,d] of p){box(black,u,1.9,d,.1,3.8,.1,K.paint);box(black,u,.012,d,.4,.02,.4,K.paint)}
  for(const [i,name] of ['veilSun','veilLogo'].entries()){
   const a=p[i],b=p[i+1];wall(black,a,b,3.72,3.8,.09);wall(black,a,b,2.68,2.74,.05);wall(black,a,b,.83,.88,.05)
   const q=plane(a,b);veil.sheet(glow.rects[name],q.at(.05),q.at(q.l-.05),.88,2.68,[1,.3,0],i?[.144,.82]:[.1,.88]);stop(a,b,.06)
  }
  // 受付。橙の台、資料と折りたたみ椅子。
  box(0xc4642a,38.2,.5,15.0,.95,1,.55,K.paint);box(0xcfc8bd,38.2,1.015,15.0,1.02,.03,.62,K.paint);block(37.7,14.7,38.7,15.3)
  box(0xf0eee8,37.95,1.045,14.95,.21,.03,.3,K.paint);box(0x2f3a48,38.47,1.09,15.07,.14,.12,.1,K.paint)
  for(const s of [-1,1])rod(0x1c1c1e,[37.25,.03,14.85+s*.17],[37.25,.47,14.85-s*.17],.012,5);box(0x202123,37.25,.48,14.85,.34,.025,.34,K.cloth);post(37.25,14.85,.2)
 }
 function tokamak(u,d){
  // 円い紺の台。傾いた銘板に灯線。
  lathe(0x1f2547,[u,0,d],[[.86,0],[.86,.06],[.92,.08],[.92,.8]],0,2*pi,32,K.paint);lathe(0xa7a6b4,[u,0,d],[[.95,.8],[.98,.84],[.8,.94],[0,.94]],0,2*pi,32,K.paint)
  lathe([1.05,.98,.82],[u,0,d],[[.955,.785],[.955,.8]],0,2*pi,32,K.glow);post(u,d,1)
  for(const q of [.35,1.2]){const r=[-Math.sin(q),Math.cos(q)],c=[Math.cos(q),Math.sin(q)],at=(x,o)=>[u+c[0]*o+r[0]*x,d+c[1]*o+r[1]*x],a=at(-.3,.965),b=at(.3,.965),e=at(.3,.86),g=at(-.3,.86);ink.lay(printed.rects.iterLabel,[[a[0],.857,a[1]],[b[0],.857,b[1]],[e[0],.918,e[1]],[g[0],.918,g[1]]])}
  // 断面は通路側を向き、中心の柱の両側にドーナツ形の容器が見える。
  const y=.98,from=1.68,to=5.3,silver=0x9a9fa8,gold=0xd9b321,steel=0x737883
  lathe(silver,[u,y,d],[[.72,0],[.74,.02],[.74,.13],[.7,.15],[.7,.9],[.735,.92],[.735,1.0],[.68,1.04],[.5,1.12],[.22,1.16],[.22,1.2],[0,1.2]],from,to,30,K.metal)
  lathe(0x3a3f55,[u,y,d],[[.68,.02],[.68,1.0],[.5,1.08],[0,1.12]],from,to,24,K.paint);lathe(0x8f94a1,[u,y,d],[[0,.02],[.74,.02],[.74,0]],0,2*pi,30,K.metal)
  // 中心の柱と、黄色い磁石、赤紫に沈むドーナツ形の容器。
  lathe([.22,.4,1.25],[u,y,d],[[.115,.16],[.115,.94]],0,2*pi,16,K.glow);for(const h of [.13,.95])lathe(0xb9bdc4,[u,y,d],[[0,h+.03],[.16,h+.03],[.16,h-.03],[0,h-.03]],0,2*pi,16,K.metal)
  const bean=(k,n=14)=>Array.from({length:n+1},(_,i)=>{const q=i*2*pi/n,c=Math.cos(q),s=Math.sin(q);return [.385+(.19*c+.045*c*c)*k-.02,.54+.29*s*k]})
  lathe(gold,[u,y,d],bean(1.12),from,to,24,K.metal);lathe([.27,.05,.2],[u,y,d],bean(.86),from,to,24,K.glow)
  const cut=(q,o)=>([r,h])=>[u+r*Math.cos(q)-o*Math.sin(q),y+h,d+r*Math.sin(q)+o*Math.cos(q)]
  for(const [q,s] of [[from,-1],[to,1]]){
   const outer=bean(1.12),core=bean(.86)
   for(let i=1;i<outer.length;i++)face(gold,[outer[i-1],outer[i],core[i],core[i-1]].map(cut(q,.004*s)),K.metal)
   for(let i=1;i<core.length;i++)face([.16,.03,.17],[[.37,.54],core[i-1],core[i]].map(cut(q,-.01*s)),K.glow)
   face(gold,[[.2,.88],[.62,.88],[.66,1.0],[.2,1.04]].map(cut(q,.006*s)),K.metal)
   for(const [a,b,h,l] of [[.62,.7,.1,.2],[.62,.7,.36,.16],[.62,.7,.66,.18],[.2,.4,.05,.12],[.46,.58,.08,.1],[.6,.66,.56,.07],[.145,.175,.2,.7],[.56,.61,.8,.06]])face(steel,[[a,h],[b,h],[b,h+l],[a,h+l]].map(cut(q,.012*s)),K.metal)
  }
  for(let i=0;i<11;i++){
   const q=from+.18+i*(to-from-.36)/10,c=Math.cos(q),s=Math.sin(q)
   for(const [r,h,w,t] of [[.76,.2,.13,.13],[.77,.48,.15,.17],[.76,.76,.12,.12]])box(i%3?silver:steel,u+c*r,y+h,d+s*r,.12,t,w,K.metal,0,-q)
   if(i%2)rod(silver,[u+c*.72,y+.48,d+s*.72],[u+c*.88,y+.48,d+s*.88],.045,10)
  }
  // 容器の内壁に沿う細い光の線と、外側を巻く三本の磁石。
  lathe([.95,.76,.2],[u,y,d],[[.3,.31],[.36,.27],[.44,.3]],from,to,20,K.glow)
  for(const h of [.24,.54,.84])lathe(steel,[u,y,d],[[.63,h-.03],[.68,h-.03],[.68,h+.03],[.63,h+.03]],from,to,24,K.metal)
  for(let i=0;i<8;i++){const q=i*pi/4+.2;rod(silver,[u+Math.cos(q)*.6,y+1.05,d+Math.sin(q)*.6],[u+Math.cos(q)*.6,y+1.12,d+Math.sin(q)*.6],.035,8)}
 }

 // ---- 万博博物館 ----
 function museum(){
  const silver=0xb7babd,shadow=0x26282b,line=(a,b,y0=2.8,y1=3.73)=>{const f=plane(a,b);f.slab(0xc9cbce,0,f.l,y0-.05,y0,-.2,.03,K.metal);f.slab(0x1c1d20,0,f.l,y0,y1,-.2,0);f.slab(silver,0,f.l,y1,y1+.04,-.2,.03,K.metal);return f}
  const mast=(u,d,h=2.8,w=.14)=>{box(silver,u,h/2,d,w,h,w,K.metal);post(u,d,w*.7)}
  // 第1塔。斜めの面に触れる地球の案内、奥に上海の地図。
  line([38.62,18.9],[39.3,18.02]).show('wemShort',0,1.11,2.8,3.73,.008,[1,1,1],[.55,.94]);line([39.3,18],[42.3,18]).show('wemShort',0,3,2.8,3.73)
  const slant=plane([38.62,18.9],[39.3,18.02]);slant.slab(0xa7a3a1,0,slant.l,0,2.75,-.08,0);slant.show('touch',.2,.92,.72,2.33,.006);stop([38.62,18.9],[39.3,18.02],.08)
  const back=plane([39.35,19],[42.25,19]);back.slab(0xb9bcbe,0,2.9,0,2.78,-.06,0,K.metal);wall(silver,[39.35,18.05],[39.35,19],0,2.78,.06,K.metal);wall(silver,[42.25,18.05],[42.25,19],0,2.78,.06,K.metal)
  back.show('wemNames',.72,2.28,2.22,2.52,.006);back.slab(0xd5d7d9,.62,2.38,1.02,2.12,0,.03,K.metal);back.show('museumMap',.7,2.3,1.09,2.05,.036);back.corners(0xd5d7d9,.7,2.3,1.09,2.05,.05,.07)
  mast(39.4,18.06);mast(42.2,18.06);panel(silver,[39.4,19.05],[42.25,19.05],2.78,.05,K.metal);plate(0x3a3c40,[[39.35,18],[42.25,18],[42.25,19],[39.35,19]],2.78,K.paint)
  for(const u of [40.2,41.35]){box(0xc3c5c7,u,.73,18.42,1.08,.05,.42,K.metal);for(const s of [-1,1])box(0xb0b3b5,u+s*.51,.355,18.42,.05,.71,.38,K.metal);for(const s of [-.24,.24]){box(0xaeb1b3,u+s,.42,18.45,.34,.04,.3,K.metal);for(const q of [-.15,.15])box(0xa2a5a8,u+s+q,.2,18.45,.03,.4,.28,K.metal)}}
  block(39.66,18.18,41.9,18.66)
  // 隙間の奥の扉と設備の札。
  panel(shadow,[42.3,19.86],[43.9,19.86],4.4,.1);const door=plane([42.3,19.8],[43.9,19.8]);door.slab(0x4d5055,.28,1.22,0,2.12,0,.03);door.slab(0x5d6167,.33,1.17,.02,2.07,.03,.045);door.show('fire',.55,.9,2.17,2.285,.036);door.show('aed',.62,.86,1.02,1.21,.05);door.slab(0x9da1a5,1.06,1.1,.98,1.12,.045,.09,K.metal)
  // 青く光る大壁と大画面、左右の記念章の棚。
  const L=line([43.9,18],[51.3,18]);L.show('wemLong',0,7.4,2.8,3.73)
  const b=plane([43.9,18.9],[50.5,18.9]);panel(0x54575b,[43.9,18.98],[50.5,18.98],2.9,.1)
  b.slab(0x6d7074,0,6.6,0,.76,-.05,.05,K.metal);b.slab(silver,0,6.6,.74,.79,-.05,.07,K.metal);b.slab(silver,0,6.6,2.88,2.94,-.05,.05,K.metal)
  {const p=[b.at(0,.012),b.at(6.6,.012)];face([1,1,1],[[p[0][0],.79,p[0][1]],[p[1][0],.79,p[1][1]],[p[1][0],2.88,p[1][1]],[p[0][0],2.88,p[0][1]]],K.blue)}
  b.slab(0x9da0a4,1.27,5.33,.95,2.73,.012,.05,K.metal);b.show('timeline',1.35,5.25,1.02,2.66,.056);b.corners(0x9da0a4,1.35,5.25,1.02,2.66,.07,.14)
  for(const x of [.54,5.68]){
   b.slab(0x9da0a4,x-.03,x+.45,.87,2.79,.012,.05,K.metal);b.slab([.63,.73,.6],x,x+.42,.9,2.76,.05,.054,K.paint);b.corners(0x9da0a4,x,x+.42,.9,2.76,.062,.1)
   for(let j=0;j<9;j++)for(let i=0;i<3;i++){const [u,d]=b.at(x+.1+i*.11+(j%2?.02:-.01),.054),y=1.38+j*.145;rod((i+j)%3?0x5b574f:0x86684e,[u,y,d],[u,y,d-.014],.028,9)}
   b.slab([.76,.84,.72],x+.06,x+.36,.97,1.24,.054,.058,K.paint);for(let i=0;i<6;i++)b.slab(0x57625a,x+.09+i%3*.09,x+.14+i%3*.09,1.02+Math.floor(i/3)*.12,1.07+Math.floor(i/3)*.12,.058,.06,K.paint)
  }
  wall(silver,[43.9,18.02],[43.9,18.95],0,2.8,.07,K.metal);stop([43.9,18],[43.9,18.95]);plate(0x1d1e21,[[43.9,18.1],[51.3,18.1],[51.3,18.98],[43.9,18.98]],2.99,K.paint)
  const light1=(u0,u1,d0,d1,y=2.93)=>{box(0x303236,(u0+u1)/2,y+.03,(d0+d1)/2,u1-u0+.05,.04,d1-d0+.05,K.paint);face([1.08,1.09,1.05],[[u0,y,d0],[u1,y,d0],[u1,y,d1],[u0,y,d1]],K.glow)}
  for(let i=0;i<12;i++)light1(44+i*.605,44.55+i*.605,18.2,18.62)
  // 看板の折れと西端。
  line([51.3,18],[51.3,16.6]).show('wemShort',0,1.4,2.8,3.73,.008,[1,1,1],[0,.46]);line([51.3,16.6],[54.55,16.6]).show('wemShort',.1,3.15,2.8,3.73);line([54.55,16.6],[54.55,19.5]).show('wemShort',0,2.9,2.8,3.73)
  mast(51.3,16.64);mast(54.5,16.64);mast(54.5,19.5);for(let i=0;i<4;i++)for(let j=0;j<3;j++)light1(51.5+i*.74,52.16+i*.74,16.95+j*.78,17.65+j*.78)
  // 丸い画面が並ぶ壁。
  const v=plane([50.55,19.4],[54.3,19.4]),names=['crtArch','crtSail','crtTower','crtEiffel','crtRail','crtTrain','crtLife','crtLake','crtHall','crtCrowd'],grid=0x8f939b
  panel(grid,[50.55,19.48],[54.45,19.48],2.9,.1);v.slab(grid,0,3.75,0,2.9,-.03,0);wall(0x54575b,[50.5,18.95],[50.5,19.5],0,2.9,.08)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const x=.1+i*.605,y=.86+j*.495,n=(i*3+j*7+(i*j)%3)%10
   v.slab(0xa6a9b0,x-.022,x+.552,y-.022,y+.452,0,.02,K.paint);v.show(names[n],x,x+.53,y,y+.43,.026,[.95,.95,.97]);v.corners(0xa6a9b0,x,x+.53,y,y+.43,.04,.085)
  }
  v.slab(0x5d6066,0,3.75,.68,.72,0,.05,K.metal)
  // 歴代万博の年表を刷った鋼板と、北の袖の黒い年表。
  panel(0x87898c,[54.47,17],[54.47,19.4],2.8,.08,K.metal);const e=plane([54.42,19.3],[54.42,17.3]);e.show('chrono',.06,1.94,.2,2.74,.006)
  const n=plane([54.4,16.9],[53.0,16.9]);panel(0x202226,[53.0,16.86],[54.4,16.86],2.78,.08);n.show('museumBlack',.08,1.32,.95,1.75,.008)
  box(0x9ea1a4,52.35,.48,17.5,1.5,.96,.5,K.metal);box(0xe4e4e2,52.35,.98,17.5,1.58,.04,.58,K.paint);block(51.58,17.22,53.12,17.78);box(0xefefec,52.0,1.13,17.5,.2,.26,.03,K.paint);box(0xe9e6dd,52.7,1.01,17.48,.3,.03,.21,K.paint)
  const g=hang('bannerWem',[55.05,15.9],[55.8,15.9],2.7,4.72);rod(0x9da0a2,[55.05,4.74,15.9],[55.8,4.74,15.9],.012,5);void g
  // 緑の縁の画面と配布物の机。画面の文言は実写で判読できない。
  const k=plane([54.95,17.6],[56.0,17.6]);k.slab(0x1f8f6d,0,1.05,.95,2.45,-.12,0);k.slab(0x26365f,.07,.98,1.3,2.3,0,.012,K.screen);k.slab(0xe6e7e4,.05,1,.3,.95,-.12,0);block(54.95,17.55,56,17.75)
  for(let i=0;i<7;i++)k.slab(0x5572ae,.15,.6+(i*37%30)/100,2.14-i*.11,2.17-i*.11,.012,.016,K.paint)
  box(0xe4e4e2,55.55,.73,17.05,1.25,.03,.5,K.paint);for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])rod(0xb5b8ba,[55.55+s*.57,0,17.05+t*.2],[55.55+s*.57,.72,17.05+t*.2],.014,6);block(54.92,16.8,56.18,17.3)
  // 裏側へ回れないよう、館の奥を塞ぐ。
  panel(shadow,[38.62,19.86],[42.3,19.86],3.7,.08);panel(shadow,[43.9,19.55],[50.6,19.55],3.7,.08);panel(0x3b3c40,[54.55,19.5],[54.55,25],2.9,.1)
 }

 // ---- ASEAN ----
 function asean(){
  const white=0xe8e7e2,yellow=0xe6d87c,H=2.5
  // 赤い袖壁。東は社会・文化共同体、西は森の続き。
  panel(0xc02a38,[43.075,5],[43.075,7.6],H,.13);const r=plane([43.01,7.6],[43.01,5]);r.show('socio',0,2.6,0,H);box(white,43.075,H/2,4.99,.14,H,.02,K.paint);monitor(r,null,1.62,2.5,1.42,1.95)
  const side=plane([43.14,5],[43.14,6.15]);side.show('forestSide',0,1.15,0,H);monitor(side,null,.28,1.02,1.45,1.9)
  panel(0x2b9b3c,[43.14,6.27],[45.75,6.27],H,.13);plane([43.15,6.2],[45.72,6.2]).show('forests',0,2.57,0,H);box(white,45.755,H/2,6.27,.02,H,.14,K.paint)
  const rear=plane([45.7,6.34],[43.15,6.34]);for(let i=0;i<22;i++)rear.slab(0x8cc79a,.4,1.5+((i*53)%40)/100,2.05-i*.062,2.066-i*.062,0,.004)
  // ふせんの木、腰掛け、足踏み機、箱。
  const seed=(s=>()=>(s=s*16807%2147483647)/2147483647)(29),notes=[0xf06aa6,0xf7944a,0xf3e14d,0x8fd46a,0x62c6dc,0xee5b7e]
  lathe(0x5a4433,[45.72,0,5.55],[[.1,0],[.06,.3],[.045,1.7],[0,1.72]],0,2*pi,8,K.wood);for(let i=0;i<14;i++){const q=i*2.4,h=.75+i*.075;rod(0x6a5140,[45.72,h,5.55],[45.72+Math.cos(q)*.42,h+.22,5.55+Math.sin(q)*.36],.012,4,K.wood,.006)}
  for(let i=0;i<(mobile?230:340);i++){
   const h=.42+seed()*1.45,q=seed()*2*pi,R=.24+.3*Math.sin(Math.min(1,(1.95-h)/.7)*pi/2)*(.75+.35*seed()),u=45.72+Math.cos(q)*R,d=5.55+Math.sin(q)*R*.85,a=q+(seed()-.5)*1.2,t=(seed()-.5)*.5,s=.038
   const p=(x,y)=>[u-Math.sin(a)*x*s,h+(y*Math.cos(t)-x*Math.sin(t)*.4)*s,d+Math.cos(a)*x*s+y*Math.sin(t)*s*.3];face(notes[Math.floor(seed()*6)],[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],K.paint)
  }
  post(45.72,5.55,.42)
  for(const [u,d,h] of [[46.22,5.2,.5],[46.36,4.86,.42],[45.98,4.82,.36]])stool(0x9a7350,u,d,h,.17)
  box(0x26282b,43.95,.1,5.72,1.35,.1,.52,K.cloth);box(0x4b4e52,43.95,.155,5.72,1.18,.012,.4,K.cloth);block(43.3,5.45,44.6,5.98)
  for(const [n,u,y,s] of [['crate',44.98,.21,.42],['kunming',45.02,.58,.32]]){box(n==='crate'?0xd9efe6:0xe5dfd0,u,y,5.86,s,s,s,K.paint);plane([u-s/2,5.86-s/2],[u+s/2,5.86-s/2]).show(n,0,s,y-s/2,y+s/2,.005)}post(45,5.86,.24)
  gate()
  // 紋章の壁と紺の受付。
  panel(yellow,[47.93,6.66],[49.63,5.26],H,.12);const m=plane([47.89,6.61],[49.59,5.21]);m.show('emblemWall',0,m.l,0,H,.006)
  {const [u,d]=m.at(m.l*.52,.055),n=[u-m.t[0]*.03,d-m.t[1]*.03];lamp.disc(glow.rects.emblemLit,[u,1.55,d],m.r,.52);for(let i=0;i<32;i++){const q=[i,i+1].map(k=>k*pi/16),P=(e,R,o)=>[n[0]+m.r[0]*R*Math.cos(e)+m.t[0]*o,1.55+R*Math.sin(e),n[1]+m.r[1]*R*Math.cos(e)+m.t[1]*o];face([1.12,1.08,.86],[P(q[0],.52,0),P(q[1],.52,0),P(q[1],.565,0),P(q[0],.565,0)],K.glow);face(0x6b6a50,[P(q[0],.52,0),P(q[1],.52,0),P(q[1],.52,.03),P(q[0],.52,.03)],K.paint)}}
  box(0x1f3fa6,49.4,.5,4.75,1.1,1,.46,K.paint);box(0xe9e9e6,49.4,1.015,4.75,1.18,.03,.54,K.paint);plane([48.85,4.52],[49.95,4.52]).show('desk',.13,.97,.2,.82,.006);block(48.81,4.48,49.99,5.02)
  stool(0xb98d5c,48.35,5.1,.62,.17)
  // 橋の壁。前に小さな木橋と巻上げ看板。
  panel(yellow,[43.36,8.9],[43.36,13.8],H,.12);plane([43.295,13.8],[43.295,8.9]).show('bridges',0,4.9,0,H,.006)
  const span=x=>.12+.3*(1-(x/.95)**2),brown=0x54352a
  for(let i=0;i<10;i++){const a=-.95+i*.19,b=a+.17;box(brown,42.82,span(a+.085),11.3+a+.085,.62,.025,b-a,K.wood)}
  for(const s of [-1,1]){for(let i=0;i<10;i++){const a=-.95+i*.19;rod(brown,[42.82+s*.31,span(a)+.42,11.3+a],[42.82+s*.31,span(a+.19)+.42,11.3+a+.19],.018,5,K.wood);rod(brown,[42.82+s*.31,span(a)+.2,11.3+a],[42.82+s*.31,span(a+.19)+.2,11.3+a+.19],.012,4,K.wood)}for(const x of [-.92,-.46,0,.46,.92])box(brown,42.82+s*.31,span(x)/2+.26,11.3+x,.045,span(x)+.5,.045,K.wood)}
  block(42.48,10.3,43.18,12.3)
  const roll=plane([42.95,8.55],[42.35,7.95]);roll.show('rollup',0,roll.l,.06,2.08,.01);roll.slab(0xdedfdd,0,roll.l,.06,2.08,-.004,.004);roll.slab(0xb4b7ba,-.02,roll.l+.02,0,.07,-.07,.07,K.metal);stop([42.95,8.55],[42.35,7.95],.06)
  // 赤い袖壁と橋の壁の間は、看板とベルトで閉じている。
  belt([43.2,7.82],[43.24,8.72])
  // 内側の黄色い壁、国旗の台、編み布。
  panel(yellow,[43.36,13.86],[48.5,13.86],H,.12);const fade=plane([43.3,13.925],[48.5,13.925]),fs=plane([48.5,13.925],[43.3,13.925]);void fade;fs.show('fade',0,5.2,0,H,.006)
  box(0x5b3323,44.0,.33,11.7,.55,.66,2.56,K.wood);box(0x6b3f2b,44.0,.675,11.7,.62,.04,2.64,K.wood);for(let i=0;i<4;i++)box(0x4a2819,44.283,.36,10.75+i*.63,.012,.4,.46,K.wood);block(43.68,10.36,44.33,13.04)
  flags()
  for(let i=0;i<14;i++)for(let j=0;j<16;j++){const c=[0xc86f9a,0x5b8a86,0x7d5c8f,0xc9a15f,0x3f5f7a,0xd8b7c3,0x4a3b3f][(i*5+j*3+(i*j)%4)%7],a=(i-7)*.066,q=.32-.05*Math.cos(i*1.1);box(c,46.6+a,.14+j*.075,13.45-q*.3+.02*Math.sin(j+i),.056,.066,.02,K.cloth)}
  box(0x3a332f,46.6,.7,13.5,.9,1.3,.1,K.cloth);box(0xa5865d,46.6,.06,13.45,1,.1,.34,K.wood);block(46.05,13.2,47.15,13.7)
  // 政治・安全保障共同体（内側）と連結性（外側）の壁。
  panel(yellow,[48.4,8],[48.4,13.8],H,.18);const p=plane([48.305,11.5],[48.305,8]);p.show('political',0,3.5,0,H);monitor(p,'aseanFilm',.95,2.62,1.13,2.07)
  const o=plane([48.495,8],[48.495,13.8]);o.show('fadeOrange',0,5.8,0,H,.004);o.show('connect',1.0,2.62,0,H,.009);o.show('postcards',2.7,4.77,0,H,.009);box(white,48.4,H/2,13.93,.2,H,.02,K.paint)
  // 競技着の壁。隣との間に通り抜けを残す。
  panel(0x2347a8,[48.4,7.94],[49.95,7.94],H,.1);const j=plane([49.95,7.995],[48.5,7.995]);j.show('fadeBlue',0,1.45,0,H,.004);j.slab(0x1a1b1f,.17,1.23,.93,2.27,0,.03);j.show('jersey',.2,1.2,.96,2.24,.036)
  plane([48.4,7.885],[49.95,7.885]).show('fadeBlue',0,1.55,0,H,.004);box(white,49.96,H/2,7.94,.02,H,.12,K.paint)
  // 経済共同体の黄色い壁。大画面、体験の台と小さな旅客機。
  panel(0xc6d02b,[51.26,6.5],[51.26,13],H,.14);const ec=plane([51.185,13],[51.185,6.5]);ec.show('economic',0,3.9,.1,2.1,.006);monitor(ec,'greenFilm',.4,2.25,1.14,2.18)
  box(0xb39a7c,49.75,.52,13.25,1,1.04,.5,K.paint);box(0xcdb798,49.75,1.05,13.25,1.06,.03,.56,K.paint);block(49.2,12.95,50.3,13.55)
  {const y=1.3,d=13.2;rod(0xc4262e,[49.4,y,d],[50.05,y+.02,d],.035,10,K.paint);rod(0xe8e8e6,[49.62,y+.004,d],[49.86,y+.01,d],.0365,10,K.paint);rod(0xc4262e,[49.4,y,d],[49.3,y-.004,d],.035,8,K.paint,.01);for(const s of [-1,1]){face(0xd9d9d8,[[49.62,y,d],[49.78,y,d],[49.9,y+.03,d+s*.3],[49.84,y+.03,d+s*.3]],K.paint);rod(0xc4262e,[49.62,y-.03,d+s*.13],[49.72,y-.03,d+s*.13],.014,6,K.paint)}face(0xc4262e,[[49.94,y,d],[50.05,y,d],[50.12,y+.15,d],[50.05,y+.15,d]],K.paint);rod(0x6a6b6d,[49.74,1.06,d],[49.74,y,d],.008,5)}
  for(const [u,d] of [[50.82,10.4],[50.84,8.9]]){stool(0xb98d5c,u,d,.64,.17);for(let i=0;i<4;i++){const q=i*pi/2+.8;rod(0xb98d5c,[u+Math.cos(q)*.13,.6,d+Math.sin(q)*.13],[u+Math.cos(q)*.2,0,d+Math.sin(q)*.2],.016,5,K.wood)}}
  // 吊り看板。頂点で折れ、広場側は英語、奥側は日本語。
  for(const [a,b,front,back] of [[[42.4,5.6],[44.9,8],'signAsean','signAseanJ'],[[44.9,8],[47.6,5.4],'signOne','signOneJ'],[[47.5,12.6],[50.3,10.3],'signSea','signSea']]){
   const f=hang(front,a,b,3.1,3.95,back);f.slab(0xe6e8e8,0,f.l,3.1,3.95,-.01,.01);for(const x of [.4,f.l-.4]){const [u,d]=f.at(x);rod(0x77797b,[u,3.95,d],[u,ceiling(d)-.7,d],.007,4)}
   f.slab(0xb6b9bb,0,f.l,3.95,3.98,-.02,.02,K.metal);f.slab(0xb6b9bb,0,f.l,3.07,3.1,-.02,.02,K.metal)
  }
  hang('bannerAsean',[41.75,4.4],[42.5,4.4],2.75,4.77);rod(0x9da0a2,[41.75,4.79,4.4],[42.5,4.79,4.4],.012,5)
 }
 function gate(){
  // 透かし彫りの木の門。二本の柱は石の台に立ち、梁の中央に円い紋章。
  const wood=0x6b4226,dark=0x4a2c1b,pale=0x86572f,d=6.3
  for(const u of [45.95,47.6]){
   const p=[[-.2,0],[.2,0],[.12,.62],[-.12,.62]];for(const s of [-1,1]){face(0xc2b89f,p.map(([x,y])=>[u+x,y,d+s*(.2-.08*y/.62)]),K.paint);face(0xc2b89f,p.map(([x,y])=>[u+s*(.2-.08*y/.62),y,d+x]),K.paint)}box(0xb3a88e,u,.63,d,.27,.03,.27,K.paint)
   for(const s of [-1,1])box(0xafa48b,u,.3,d+s*.17,.13,.13,.012,K.paint,0,0)
   box(dark,u,1.75,d,.13,2.24,.13,K.wood);box(pale,u,2.62,d,.17,.72,.15,K.wood);post(u,d,.2)
   for(let i=0;i<5;i++)for(const s of [-1,1])box(dark,u+(i%2?.04:-.04),2.34+i*.14,d+s*.078,.07,.09,.012,K.wood,0,.3)
  }
  // 下の梁。中央が持ち上がる曲線と、並ぶ塔の影絵。
  for(let i=0;i<24;i++){const a=45.55+i*.1021,b=a+.1021,h=u=>2.3+.13*Math.exp(-(((u-46.775)/.33)**2))-.05*Math.cos((u-46.775)*5.2);for(const s of [-1,1])face(wood,[[a,h(a)-.09,d+s*.06],[b,h(b)-.09,d+s*.06],[b,2.56,d+s*.06],[a,2.56,d+s*.06]],K.wood);face(dark,[[a,h(a)-.09,d-.06],[b,h(b)-.09,d-.06],[b,h(b)-.09,d+.06],[a,h(a)-.09,d+.06]],K.wood)}
  box(pale,46.775,2.58,d,2.5,.05,.15,K.wood);for(let i=0;i<17;i++){const u=46.1+i*.084,h=.05+.1*Math.abs(Math.sin(i*1.9))+(i===8?.08:0);box(dark,u,2.6+h/2,d,.055,h,.035,K.wood);rod(dark,[u,2.6+h,d],[u,2.66+h,d],.022,5,K.wood,.002)}
  box(wood,46.775,3.0,d,2.6,.05,.13,K.wood);box(wood,46.775,3.2,d,2.72,.05,.14,K.wood);for(let i=0;i<26;i++)for(const s of [-1,1])rod(i%2?pale:dark,[45.58+i*.0956,3.03,d+s*.03],[45.58+(i+(i%2?1:-1)*.7)*.0956,3.18,d+s*.03],.016,5,K.wood)
  for(const s of [-1,1]){rod(wood,[46.775+s*1.34,3.2,d],[46.775+s*1.5,3.32,d],.03,6,K.wood,.01);rod(dark,[46.775,3.14,d+s*.05],[46.775,3.14,d+s*.075],.2,22,K.wood);for(let i=0;i<9;i++){const t=(i-4)/4;for(const k of [-1,1])rod(pale,[46.775+t*.035,3.14,d+s*.08],[46.775+t*.11,3.14+k*.11,d+s*.08],.007,4,K.wood)}}
 }
 function flags(){
  // 国旗。畳まれて垂れる布の配色だけを縦の帯で示す。実写で見える奥の七本は並びを合わせ、
  // 画面の外になる手前の四本は、同じ国名順が続くとみた推定。
  const sets=[[0xf1cf3a,0xf4f4f1,0x2a2a2c],[0x24418f,0xc9303a,0x24418f],[0xc9303a,0xf4f4f1],[0xc9303a,0x24418f],[0xc9303a,0xf4f4f1,0x24418f,0xf4f4f1],[0xf1cf3a,0x3f9a4f,0xc9303a],[0xf4f4f1,0x2b4aa3,0xc9303a],[0xd23540,0xf4f4f1,0xd23540],[0xc9303a,0xf2f2ee,0x2c3f83],[0xcf2c33,0xcf2c33,0xd9b83a],[0x2a55b0,0x2a55b0,0xcf2c33]]
  sets.forEach((c,i)=>{
   const u=44.0+(i%2?.1:-.08),d=10.55+i*.228
   rod(0xc9a64a,[u,.7,d],[u,2.16,d],.012,6);lathe(0xc9a64a,[u,2.16,d],[[0,0],[.05,.03],[.03,.07],[0,.1]],0,2*pi,8,K.metal);lathe(0x3b2a20,[u,.69,d],[[.09,0],[.09,.03],[0,.04]],0,2*pi,10,K.wood)
   for(let k=0;k<9;k++){const q=k/9*2*pi,Q=(k+1)/9*2*pi,R=(e,h)=>[u+(.045+.055*(2.08-h)+.02*Math.sin(e*3+i))*Math.cos(e),h,d+(.045+.055*(2.08-h)+.02*Math.sin(e*3+i))*Math.sin(e)];face(c[k%c.length],[R(q,.95+.05*(k%2)),R(Q,.95+.05*((k+1)%2)),R(Q,2.08),R(q,2.08)],K.cloth)}
  })
 }

 // ---- ISA ----
 function isa(){
  const H=2.5,cream=0xe7e5df
  // 市松の壁の南端から、解説の壁が45度に折れて北西を向く。
  panel(cream,[51.63,6.5],[51.63,9.7],H,.12);panel(cream,[51.65,9.72],[53.4,11.47],H,.1);wall(cream,[51.26,6.5],[51.69,6.5],0,H,.06);stop([51.2,6.5],[51.69,6.5])
  const f=plane([51.7,6.5],[51.7,9.7]),cw=3.2/4,ch=H/7
  for(let i=0;i<4;i++)for(let j=0;j<7;j++)f.show((i+j)%2?'isaWhite':'isaOrange',i*cw,(i+1)*cw,j*ch,(j+1)*ch,.006)
  monitor(f,'isaFilm',.12,1.58,1.42,2.25);f.slab(0xb9bcbf,.2,1.55,.27,1.28,.012,.045,K.metal)
  {const p=[f.at(.24,.05),f.at(1.51,.05)];face([1,1,1],[[p[0][0],.3,p[0][1]],[p[1][0],.3,p[1][1]],[p[1][0],1.248,p[1][1]],[p[0][0],1.248,p[0][1]]],K.solar)}
  for(const [x0,x1,y0,y1] of [[1.62,2.38,.36,.372],[1.62,2.38,2.12,2.132],[1.62,1.632,.36,2.13],[2.368,2.38,.36,2.13]])f.slab(0x9a968f,x0,x1,y0,y1,.007,.012);f.slab(0xb4b1ab,1.67,1.7,1.0,1.13,.01,.04,K.metal);f.slab(0x1c1d20,2.72,2.84,1.02,1.14,.01,.03)
  const t=plane([51.72,9.65],[53.45,11.38]);t.show('isaText',0,t.l,0,H,.006)
  // 端の細い市松と、物置の生成りの蛇腹戸。
  const e=plane([53.47,11.4],[53.47,11.72]);for(let j=0;j<7;j++)e.slab(j%2?0xd97f27:0xe9e7e2,0,.32,j*ch,(j+1)*ch,-.05,0);const g0=plane([53.44,11.74],[51.74,13.0]);panel(0xb5ab99,[53.4,11.72],[51.72,12.96],H,.06);for(let i=0;i<14;i++)g0.slab(i%2?0xbcb29f:0xa99f8d,i*g0.l/14,(i+1)*g0.l/14,.02,H-.03,0,.018)
  panel(cream,[51.2,13.0],[51.72,13.0],H,.06)
  for(const [a,b] of [[[51.6,5.9],[54.2,5.9]]]){const g=hang('signIsa',a,b,3.1,3.78);g.slab(0xe6e6e2,0,g.l,3.1,3.78,-.01,.01);for(const x of [.3,g.l-.3])rod(0x77797b,[a[0]+x,3.78,5.9],[a[0]+x,ceiling(5.9)-.7,5.9],.007,4)}
  hang('bannerIsa',[51.75,4.3],[51.0,4.3],2.75,4.77);rod(0x9da0a2,[51.75,4.79,4.3],[51,4.79,4.3],.012,5)
  // 受付台。橙と赤の円が前面に重なる。
  box(cream,54.15,.5,12.35,.55,1,1.1,K.paint);box(0xf0efeb,54.15,1.015,12.35,.62,.03,1.18,K.paint);block(53.85,11.77,54.45,12.93)
  {const g=plane([54.427,11.8],[54.427,12.9]);for(const [x,y,R,c] of [[.36,.42,.3,0xe08a2c],[.7,.5,.27,0xc6462f],[.55,.28,.2,0xe9b638]]){const [u,d]=g.at(x,.004+x*.004);face(c,Array.from({length:20},(_,i)=>{const q=i*pi/10;return [u,y+R*Math.sin(q),d+R*Math.cos(q)]}),K.paint)}}
  // 黒布を掛けた発電自転車。
  const k=0x222326,U=53.25,D=5.75
  box(k,U,.05,D-.42,.5,.06,.07,K.paint);box(k,U,.05,D+.42,.56,.06,.07,K.paint);rod(k,[U,.07,D-.42],[U,.07,D+.42],.035,8,K.paint);rod(k,[U,.1,D+.2],[U,.82,D+.3],.03,8,K.paint);box(0x18191b,U,.86,D+.32,.17,.06,.27,K.cloth)
  for(const [y,w,l] of [[.12,.22,.44],[.4,.25,.4],[.72,.24,.27],[1.05,.33,.24],[1.25,.24,.2]])lathe(0x131417,[U,y,D-.2],[[w*.7,0],[w*.62,.17],[w*.55,.34]],0,2*pi,9,K.cloth);post(U,D,.45);post(U,D-.3,.3)
  // 穴あきの折りたたみ資料立て。
  const rack=[[0,.02],[.2,.55],[-.04,1.08],[.18,1.58]],R=[.8,-.6],O=[54.0,9.9]
  for(let i=1;i<4;i++){
   const [a,y]=rack[i-1],[b,Y]=rack[i],at=(x,t)=>{const o=a+(b-a)*t;return [O[0]+R[0]*x-R[1]*o,y+(Y-y)*t,O[1]+R[1]*x+R[0]*o]}
   for(let p=0;p<3;p++)for(let q=0;q<4;q++)for(let k=0;k<12;k++){
    const e=[k,k+1].map(v=>v*pi/6),ring=(v,m)=>{const c=Math.cos(v),s=Math.sin(v),f=m?.5/Math.max(Math.abs(c),Math.abs(s)):.37;return at((p-1+c*f)*.125,(q+.5+s*f)/4)}
    face(0xb4b8ba,[ring(e[0],1),ring(e[1],1),ring(e[1],0),ring(e[0],0)],K.metal)
   }
   for(const x of [-.19,.19])rod(0xa5a9ac,at(x,0),at(x,1),.011,5)
  }
  post(54,9.9,.24)
 }

 // ---- 西の休憩区画 ----
 function rest(){
  for(const [i,[u,d]] of [[59,5.9],[58.8,8.5],[59,11.1],[58.85,13.7]].entries()){
   lathe(0xe9e8e4,[u,0,d],[[0,.72],[.4,.72],[.4,.695],[.03,.69],[.03,.03],[.24,.012],[.26,0]],0,2*pi,20,K.paint);post(u,d,.36)
   for(let k=0;k<3;k++){const q=k*2.1+i*.7+.5,x=u+Math.cos(q)*.68,z=d+Math.sin(q)*.68,c=(i+k)%3?0xe4e3de:0x2b2c2f;box(c,x,.45,z,.4,.035,.4,K.paint,0,-q);box(c,x+Math.cos(q)*.2,.66,z+Math.sin(q)*.2,.03,.34,.38,K.paint,0,-q);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])rod(0xaeb1b4,[x+a*.13,.44,z+b*.13],[x+a*.18,0,z+b*.18],.009,4);post(x,z,.24)}
  }
  belt([56.35,8.6],[56.5,10.9],[56.35,13.2])
  // 北西の白い仮設室。
  const w=0xdad9d4;panel(w,[57.6,2.66],[60.2,2.66],2.4,.06);panel(w,[57.55,.4],[57.55,2.68],2.4,.06);plate(0xd0cfca,[[57.5,.36],[60.2,.36],[60.2,2.7],[57.5,2.7]],2.4,K.paint)
  const f=plane([60.2,2.69],[57.55,2.69]);for(let i=1;i<4;i++)f.slab(0xb8b7b2,i*.66-.006,i*.66+.006,0,2.4,0,.004);f.slab(0xa3a29e,1.55,2.35,0,2.05,.002,.02);f.slab(0x8f8f8c,1.6,2.3,.02,2,.02,.03);f.slab(0x5b5d60,2.18,2.22,.96,1.1,.03,.08,K.metal)
 }

 // 天井の灯具。[u, d, 高さ, 色と強さ]
 const c=(r,g,b,k)=>[r*k,g*k,b*k]
 const lamps=[
  ...[[44.2,4.7],[45.6,4.6],[47,4.7],[48.9,4.2],[45,9],[46.8,9.2],[45.4,12],[47.2,12.2],[50.3,6.4]].map(([u,d])=>[u,d,3.4,c(1,.97,.89,.225)]),...[[49.9,9.4],[50,12.2]].map(([u,d])=>[u,d,3.4,c(1,.97,.9,.36)]),...[[41.9,9.9],[41.9,12.2]].map(([u,d])=>[u,d,3.2,c(1,.98,.93,.26)]),
  ...[[42.6,3.2],[47.6,2.8],[52,3.3],[55.9,3.6]].map(([u,d])=>[u,d,4.6,c(1,.98,.95,.15)]),
  ...[[38.6,6],[38.6,8.7],[38.6,11.3],[38.6,13.8]].map(([u,d])=>[u,d,2.7,c(1,.93,.84,.59)]),[38.3,4.3,1.8,c(.4,.56,1.35,.3)],
  [40.8,17.1,2.9,c(.97,1,1.03,.42)],...[[44.2,17.4],[47,17.4],[49.8,17.4],[52.4,18],[53.4,17.9]].map(([u,d])=>[u,d,2.9,c(.94,1,1.05,.29)]),
  ...[[45,15.5],[50,15.4],[54.6,15.6]].map(([u,d])=>[u,d,4.5,c(1,.98,.95,.17)]),
  ...[[53.3,6.6],[53.3,8.6],[54.6,10.6],[54.9,12.8]].map(([u,d])=>[u,d,3.4,c(1,.96,.88,.21)]),
  ...[[57.8,6],[57.8,9.6],[57.8,13.2],[57.6,17],[57.4,21.5]].map(([u,d])=>[u,d,4.6,c(1,.86,.74,.3)]),
  [48.2,1.9,2.9,c(1,.99,1,.36)]
 ]
 const plan=planLight(lamps,shades)
 const list=[]
 const add=(part,name,material)=>{const m=new T.Mesh(part.geometry(),material);m.name='国際機関館・'+name;meshes.push(m);list.push(m);return m}
 add(body,'造作',bodyMaterial(light,plan))
 add(ink,'解説',printMaterial(light,plan,printed.map,true))
 add(lamp,'発光',printMaterial(light,plan,glow.map,false))
 add(veil,'映写幕',veilMaterial(light,glow.map)).renderOrder=6

 // 会場側の閉じた扉は、館内がある間だけ退ける。灯具と隣館の扉には触れない。
 const removed=[],matrix=new T.Matrix4(),gone=new T.Matrix4().makeScale(0,0,0)
 let opened=false
 function openDoors(){
  const group=list[0].parent?.children.find(o=>o.name==='庇と入口　P29')
  if(!group)return
  for(const m of group.children)if(m.isInstancedMesh){
   let changed=false
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    const [x,y,z]=matrix.elements.slice(12,15)
    if(y<3.45&&z>-1.98&&z<-1.42&&doors.some(([a,b])=>x>a-.05&&x<b+.05)){removed.push([m,i,matrix.clone()]);m.setMatrixAt(i,gone);changed=true}
   }
   if(changed)m.instanceMatrix.needsUpdate=true
  }
  opened=true
 }
 const reach=.2,near=([a,b,c,e,r],u,d)=>{
  const x=c-a,z=e-b,l=x*x+z*z,t=l?Math.max(0,Math.min(1,((u-a)*x+(d-b)*z)/l)):0
  return Math.hypot(u-a-x*t,d-b-z*t)<r+reach
 }
 function floor(x,z,eyeY){
  const [u,d]=toLocal(x,z)
  if(u<36.3||u>60.56||d<-.9||d>25.43||eyeY<.9||eyeY>2.7)return undefined
  const way=doors.some(([a,b,open])=>open&&u>a+.36&&u<b-.36)
  if(d<.0)return way?0:undefined
  if(d<inside+reach)return way||d>inside-.05&&u>45.5+reach&&u<51-reach?hit(u,d)?false:0:d>.6&&u>45.7&&u<50.8&&!hit(u,d)?0:false
  // 展示の裏側と物置。会期中も立ち入れない。
  if(u<36.8||u>60.2-.35||d>25.08-.25||d>19.5&&u<54.7||d>18.2&&u<38.7||d>6.5&&d<13&&u>51.2&&u<Math.max(51.65,Math.min(d+41.93,51.72+(12.96-d)*1.355)))return false
  return hit(u,d)?false:0
 }
 const hit=(u,d)=>rounds.some(([a,b,r])=>Math.hypot(u-a,d-b)<r+reach)||lines.some(q=>near(q,u,d))
 return {
  floor,
  update(){if(!opened)openDoors()},
  dispose(){
   for(const [m,i,was] of removed){m.setMatrixAt(i,was);m.instanceMatrix.needsUpdate=true}
   removed.length=0;opened=true
   printed.map.dispose();glow.map.dispose();plan.dispose()
  }
 }
}
