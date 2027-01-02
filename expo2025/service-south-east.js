// 大屋根リング南東のサービス施設（E52、建築物55-1）の近景。案内所・応急手当所・トイレの棟の西面。
// 公式VR RL-out05（朝、開場前）を、点群実測の方立14点から解いて（平均0.15°）各部の寸法にした。
// 室内は窓越しに見える範囲だけ。左の木の仕切りの奥行4.9mと、右側の室の壁の位置は推定。
import {serviceKit,slatBench,frame,rounded} from './service-kit.js'
import {rows} from './service-marks.js'
import {infoMark,infoSize} from './ext-w-info-mark.js'
import {guideBoard} from './ext-w-guide-maps.js'
import {southFront} from './southern-glass.js'
const TAU=2*Math.PI
export const place=[295.8061,188.3457,-.287193,.957873]
// 長椅子の中心 u,z と長手の向き。外壁に沿う3台、植え込みを囲む5台。
export const benches=[[-7.9,1.95,.05],[1.57,2.15,.166],[3.05,2.4,.12],[-.14,7.83,1.827],[1.17,7.1,-.03],[1.86,8.65,1.86],[4.19,6.88,1.63],[5.02,7.99,.218]]
const top=u=>Math.min(4.63,3.24655-.14025*u)
const posts=[-9.03,-7.93,-6.87,-5.77,-4.73,-3.53,-2.49,-1.45,-.655]
const east=[-.257,.78,1.83,2.93,4.01]
function prints(b){
  const C={},white='#dcdcd6',ink='#17171b'
  C.info=b.cell(...infoSize,infoMark,.7)
  const paper=(c,w,h)=>{c.fillStyle='#dfdfe3';c.fillRect(0,0,w,h)}
  // 引戸の右の紙。赤い楕円の中の文字は判読できない。
  C.slip=b.cell(300,210,(c,w,h)=>{paper(c,w,h);rows(c,40,34,220,2,26,{t:6});c.fillStyle='#c4343f';c.beginPath();c.ellipse(150,142,64,36,0,0,TAU);c.fill();rows(c,112,136,78,1,1,{t:8,color:'#ecd3d4'})})
  C.small=b.cell(190,270,(c,w,h)=>{paper(c,w,h);c.fillStyle='#4e5b66';c.fillRect(78,34,40,34);c.fillRect(70,150,50,44);rows(c,30,88,130,3,16,{t:4});rows(c,30,212,130,2,16,{t:4})})
  // 段違いに2枚。赤い見出しと淡い青の小見出しの位置だけを写す。
  C.left=b.cell(260,360,(c,w,h)=>{paper(c,w,h);rows(c,52,36,170,2,24,{t:9,color:'#c25f68'});rows(c,24,104,212,9,25,{t:5,color:'#8e8d99'})})
  C.right=b.cell(280,650,(c,w,h)=>{paper(c,w,h);rows(c,26,40,226,2,28,{t:7,color:'#7d8194'});for(const [y,hex]of [[150,'#a45462'],[318,'#6c7896'],[476,'#a45462']]){rows(c,26,y,150,1,1,{t:9,color:hex});rows(c,26,y+34,226,4,24,{t:5,color:'#8e8d99'})}})
  C.red=b.cell(160,190,(c,w,h)=>{paper(c,w,h);c.fillStyle='#cf4a50';c.fillRect(8,40,w-16,8);c.beginPath();c.moveTo(64,70);c.lineTo(96,70);c.lineTo(96,122);c.lineTo(116,122);c.lineTo(80,166);c.lineTo(44,122);c.lineTo(64,122);c.closePath();c.fill()})
  const figure=(c,x,y,s,skirt)=>{
    c.beginPath();c.arc(x,y+9*s,8.6*s,0,TAU);c.fill()
    if(skirt){c.beginPath();c.moveTo(x-9*s,y+21*s);c.lineTo(x+9*s,y+21*s);c.lineTo(x+20*s,y+64*s);c.lineTo(x-20*s,y+64*s);c.closePath();c.fill();for(const k of [-1,1]){c.fillRect(x+k*6*s-3.6*s,y+62*s,7.2*s,36*s);c.beginPath();c.moveTo(x+k*8*s,y+21*s);c.lineTo(x+k*14*s,y+23*s);c.lineTo(x+k*26*s,y+54*s);c.lineTo(x+k*20*s,y+56*s);c.closePath();c.fill()}}
    else{rounded(c,x-15*s,y+20*s,30*s,38*s,7*s);c.fill();for(const k of [-1,1]){rounded(c,x+k*19*s-4*s,y+21*s,8*s,37*s,4*s);c.fill();c.fillRect(x+k*7*s-6*s,y+50*s,12*s,48*s)}}
  }
  // 協会の実写521（方位56度）では、左が女性、右が男性。
  C.toilets=b.cell(360,374,(c,w,h)=>{c.fillStyle=white;rounded(c,0,0,w,h,18);c.fill();c.fillStyle=ink;figure(c,112,74,2.3,true);figure(c,248,74,2.3)})
  C.woman=b.cell(150,360,(c,w)=>{c.fillStyle='#e6e6e2';figure(c,w/2,4,3.55,true)})
  // 札の左上の白い縁の小さな札。中の細かな柄は読めないので地だけ（未確認）。
  C.code=b.cell(210,225,(c,w,h)=>{c.fillStyle=white;c.fillRect(0,0,w,h);c.fillStyle='#26272b';c.fillRect(24,26,w-48,h-52)})
  C.nursing=b.cell(264,262,(c,w,h)=>{
    c.fillStyle=white;c.fillRect(0,0,w,h);c.strokeStyle=ink;c.lineWidth=12;c.strokeRect(24,24,w-48,h-48);c.fillStyle=ink
    // 腰掛けて乳児を抱く人。
    c.beginPath();c.arc(108,74,21,0,TAU);c.fill();c.lineWidth=30;c.lineCap=c.lineJoin='round'
    c.beginPath();c.moveTo(100,118);c.lineTo(96,176);c.lineTo(156,186);c.lineTo(162,214);c.stroke()
    c.beginPath();c.arc(150,120,13,0,TAU);c.fill();c.lineWidth=20;c.beginPath();c.moveTo(146,142);c.lineTo(116,156);c.stroke()
  })
  C.notice=b.cell(340,300,(c,w,h)=>{c.fillStyle='#b9b9c0';c.fillRect(0,0,w,h);rows(c,30,40,280,7,32,{t:6,color:'#6f7078'})})
  // 小さな白い札は中が読めないので地だけ（未確認）。
  C.plate=b.cell(160,120,(c,w,h)=>{c.fillStyle='#c4c4c2';c.fillRect(0,0,w,h);})
  // 黒い縦型の盤。白い印字は判読できないので描かない（未確認）。
  C.board=b.cell(300,650,(c,w,h)=>{c.fillStyle='#15161a';c.fillRect(0,0,w,h);c.fillStyle='#8a8d92';c.fillRect(60,66,68,18);c.fillStyle='#d8dadc';})
  return C
}
function hall(b){
  const {room:r,on}=b,yellow=0xf4b21a,wood=0xb5683a,back=-11.5,line=2.48,left=-9,far=-10.8
  // 床は黄色い奥の壁を映す。
  on(.85,.9,1);r.slab(left,.36,.012,-6,-.06,0x7d5a3f,[.75,.75,1.1,1.1]);r.slab(left,.36,.012,back,-6,0xa8742c,[1.1,1.1,1.35,1.35])
  on(.8,.8);r.slab(left,.36,2.695,back,-3.4,0xa3613a);r.slab(-6,.36,2.695,-3.4,-2.6,0xa3613a);r.slab(-3,.36,2.695,-2.6,-1.75,0xa3613a)
  // 奥と右の壁は黄色。高さ2.5mで止まり、その上の間接光から下へ暗くなる。天井はその先へ続く。
  on(.8,.85);r.panel(far,.36,2.5,2.7,back-.6,0xe89a50)
  on(1.42,1.3)
  const wash=(p,y,h,g,k)=>r.quad(p(0,y),p(1,y),p(1,h),p(0,h),yellow,[g,g,k,k])
  for(const p of [(t,y)=>b.P(far+t*11.16,y,back),(t,y)=>b.P(.36,y,back+t*7.5)]){
    wash(p,0,.95,.72,.8);wash(p,.95,1.9,.8,.93);wash(p,1.9,2.3,.93,1.12);wash(p,2.3,2.5,1.12,1.3)
  }
  on(1.25,1.3,2);r.panel(far,.36,line-.05,line+.02,back+.02,0xffe08a);r.side(.34,line-.05,line+.02,back,-4,0xffe08a);on(1.3,1.2);r.side(.36,0,2.28,-4,-.35,yellow)
  on(1.05,1.05);r.side(far,0,2.7,back,-5,0xe0a52c)
  // 右の壁際の腰板。
  on(1.2,1.15,3);r.box(-.06,.35,0,.98,-7.4,-1.2,0xc27f45);on(.3,.35);r.panel(-.06,.35,.8,.81,-1.19,0x7a4a26)
  // 奥の壁の丸い器具と小さな掲示板。
  on(1,1.05);r.disc(-4.05,2.38,.15,back+.01,.03,0xf6e2a2);r.disc(-4.05,2.38,.115,back+.045,.004,0xd3a524)
  on(.7,.8);r.box(-6.2,-5.59,1.71,2.24,back,back+.03,0x7a7414)
  // 左の木の仕切り。窓の付いた袖と戸。その左は無窓の板。
  const z=-4.9,t=.06;on(.95,.95,3)
  const slat=(l,q,y,h,hex=wood)=>r.box(l,q,y,h,z-t,z,hex)
  slat(left,-8.06,0,line);slat(-8.06,-7.32,0,1.4);slat(-8.06,-7.32,2.42,line);slat(-8.06,-8.02,1.4,2.42);slat(-7.656,-7.573,1.4,2.42);slat(-7.41,-7.32,1.4,2.42)
  slat(-7.27,-6.83,0,1.137,0xba7040);slat(-7.27,-6.83,2.295,line,0xba7040);slat(-7.27,-7.185,1.137,2.295,0xba7040);slat(-6.916,-6.83,1.137,2.295,0xba7040)
  on(.2,.25);r.panel(-7.32,-7.27,0,line,z-.03,0x3b2417)
  on(.38,.46);r.side(left,0,2.7,z,.02,0x6b4a3c);on(.12,.1);r.side(left,2.7,4.6,-4,.02,0x26262b);on(1,1.1,2);r.side(left+.02,2.2,2.25,-3.4,-1.3,0xd98a52)
  // 木の長椅子と、窓際の灰色の箱、引戸の奥の衝立。
  on(1.3,1.25,3);r.box(-6.5,-4.3,.37,.42,-3.35,-2.9,0xd08a55);for(const [l,q]of [[-6.4,-5.75],[-5.3,-4.4]])r.box(l,q,.02,.37,-3.3,-2.98,0x6b4330)
  on(.6,.6);r.box(-8.55,-8.25,.012,.62,-.65,-.35,0x6d757a);r.panel(-8.49,-8.31,.34,.5,-.345,0xb9c0c0)
  on(.78,.85);r.box(-3.46,-1.7,.13,1.718,-1.11,-1.07,0x86877c,{back:true});r.panel(-2.453,-2.088,1.08,1.184,-1.066,0x3d4244)
  on(.4,.45);for(const u of [-3.3,-1.86]){r.box(u-.02,u+.02,.05,.13,-1.11,-1.07,0x55565a);r.box(u-.03,u+.03,.012,.05,-1.36,-.82,0x55565a)}
  on(.5,.6);r.box(-1.62,-1.53,2.1,2.2,-.55,-.45,0x8d8f92)
}
function clinic(b){
  const {room:r,on}=b
  // 右側の室は、閉じた引込みパネルの上から天井と灯だけが見える。
  on(1.25,1.2);r.slab(-.25,4.4,2.69,-12.1,-1.0,0xec9d57);r.panel(.4,4.4,0,2.7,-11.5,0xc98a52);r.side(4.4,0,2.7,-11.5,-.4,0xc98a52)
  for(const u of [1.06,2.98])for(let i=0;i<5;i++){const v=-2.15-1.48*i;on(1.25,1.2,2);r.lathe(u,v,[[.26,2.686],[.13,2.685]],0xffc27c,16);on(1.9,1.8,2);r.lathe(u,v,[[.13,2.685],[0,2.68]],0xfff2cf,16)}
  on(.8,.8)
  r.box(-.17,.8,.02,2.3,-.36,-.3,0x747c76)
  for(const [l,q]of [[.8,1.216],[1.23,2.595],[2.609,3.93]])r.box(l,q,.02,2.3,-.36,-.3,0x968f77)
  on(.75,.75);for(const u of [1.223,2.602])r.box(u-.006,u+.006,.02,2.3,-.32,-.285,0xb7b6aa)
  on(.2,.2);for(const u of [1.223,2.602,3.9])r.box(u-.02,u+.02,1.39,1.44,-.3,-.27,0x2a2622)
  // パネルの端から漏れる室内の光。
  on(1.1,1.2,2);r.panel(-.21,-.185,.1,2.27,-.31,0xf2ad73);r.panel(3.945,3.985,.1,2.27,-.31,0xe8a566)
}
export function southEast(meshes,light,mobile){
  const b=serviceKit(meshes,light,'南東サービス施設',frame(...place),{kind:5,size:1300,mobile}),{skin:s,glass,print,on}=b,C=prints(b)
  hall(b);clinic(b)
  // 「i」の印を貼った柱。扉の枠と下端の白い小片。
  const black=0x19191c
  s.box(-.655,-.257,0,3.3,-.06,.064,black)
  on(.85,.7);for(const [l,q,y,h]of [[-5.764,-5.661,.03,.145],[-3.72,-3.63,.03,.14]])b.room.panel(l,q,y,h,.02,0xc9ccc8)
  on(.8,.5);for(const u of [-2.616,-2.357])b.room.panel(u-.014,u+.014,.035,.06,.05,0xc9ccc8)
  // 男女のトイレと授乳室の印、右の壁の大きな女性の印、壁の丸い器具。
  on(.8,.62)
  print(C.toilets,[6.024,6.383,1.634,2.008,.012]);print(C.code,[5.666,5.876,1.93,2.155,.012]);print(C.plate,[6.234,6.393,.79,.914,.012])
  print(C.nursing,[4.593,4.857,1.697,1.959,-.215]);print(C.notice,[4.591,4.942,1.156,1.47,-.215])
  {const q=(z,y)=>b.P(9.312,y,z);print(C.woman,[q(4.35,1.36),q(4.63,1.36),q(4.63,2.03),q(4.35,2.03)])}
  // 印の下の白い切り文字。間取りは、来場者の昼の写真で形が追えた左の折れ線と下の短い線だけ。凡例は四角の地7つ。
  // 間取りの残りと凡例の字、授乳室の印の下の2行は読めないので描かない（未確認）。
  on(1.3,1)
  const mark=(l,r,y,h)=>b.room.panel(l,r,y,h,.012,0xdcdcd6)
  mark(5.935,5.98,1.438,1.444);mark(5.974,5.98,1.238,1.438);mark(5.974,6.003,1.232,1.238);mark(6.206,6.212,1.18,1.245)
  for(const y of [1.107,1.049,.995,.93,.869,.803,.741])mark(6.02,6.06,y-.02,y+.02)
  meshes.push(guideBoard(light,[[6.09,1.51],[6.31,1.51],[6.31,1.618],[6.09,1.618]].map(([u,y])=>b.P(u,y,.012)),[220,108],p=>{
    p.box(0,0,220,108,'#26262c');p.text('トイレ',28,8,164,42,'#dcdcd6',600);p.text('Toilets',60,66,100,27,'#dcdcd6',600)
  },'南東のトイレの字'))
  // 右の通路の天井。奥へ伸びる線状の灯り、手前を横切る短い灯り、吊り札。位置は来場者の昼の写真から天井面（2.7m）へ延ばした。
  // 吊り札の字は写っていないので地だけ（未確認）。短い灯りの左端は壁に隠れるので推定。
  on(1.5,1.7,2);b.room.side(9.3,2.64,2.692,-4.6,-.45,0xffc98a);b.room.slab(9.3,9.325,2.692,-4.6,-.45,0xffc98a);b.room.box(6.65,7.45,2.645,2.692,-1.03,-.98,0xffc98a,{back:true})
  on(.8,.6);b.room.box(7.94,8.42,2.46,2.7,-1.83,-1.79,0xa8a398,{back:true})
  s.box(5.1,5.2,2.665,2.7,.07,.17,0xb9bab8)
  // 筒形の監視カメラ。昼の動画と朝の実写の両方で、壁より明るい灰色。
  s.box(6.05,6.17,2.25,2.37,0,.03,0x8d8e8d);s.box(6.095,6.125,2.29,2.32,.03,.1,0x8d8e8d);s.box(6.07,6.15,2.27,2.35,.1,.3,0x8d8e8d);s.ball(6.11,2.31,.298,.034,.034,.012,0x1b1c20)
  // ガラスの内側の掲示。
  on(.92,.85);print(C.info,[-1.022,-.662,.343,2.033,.008])
  const inside={outside:false};on(.82,.9)
  print(C.slip,[-1.346,-.921,.962,1.258,-.04],inside);print(C.small,[-5.164,-4.87,1.214,1.625,-.04],inside)
  print(C.left,[-4.497,-4.093,1.023,1.587,-.04],inside);print(C.right,[-4.093,-3.652,.56,1.587,-.041],inside);print(C.red,[-4.296,-4.053,1.825,2.121,-.04],inside)
  print(C.board,[.013,.627,.498,1.833,-.294],inside)
  // 下段の窓。引戸は框の内側だけ。上段は勾配のついた軒裏まで。
  for(const e of [posts,east])for(let i=1;i<e.length;i++){
    const l=e[i-1]+.03,q=e[i]-.03,door=i>5&&i<8&&e===posts
    glass(l,q,door?.13:.08,door?2.205:2.28,0,{mirror:e===east?.45:.5})
    const y=door?2.5:2.34;b.pane([b.P(l,y,0),b.P(q,y,0),b.P(q,top(q)-.06,0),b.P(l,top(l)-.06,0)],{mirror:e===east?.7:1.45})
  }
  for(const [u,z,a]of benches)slatBench(s,u,z,a)
  b.done()
  // 遠景用の窓を隠し、この近景が解放されたら戻す。
  const far=southFront.far,own=meshes[meshes.length-1]
  if(far){far.visible=false;own.geometry.addEventListener('dispose',restoreFar(far))}
}

// 遠景を戻す処理には、近景の組立に使った配列を保持させない。
function restoreFar(far){return ()=>{far.visible=true}}
