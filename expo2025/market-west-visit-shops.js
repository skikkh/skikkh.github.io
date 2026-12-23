// 1階の韓流スターワールドとアニメイト大阪・関西万博店、隣棟2階の河童ラーメン本舗の店内。
// 什器の種類・色・向き・帯の文言は会期中の写真、寸法と間隔は写真の並びからの推定。
import {F1,F2,HEAD,deck,kpop,anime,boxesK,boxesA,shopDoors} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
import {goods} from './market-west-visit-panaf.js'
const WHITE=0xf3f2ef,BLACK=0x1d1e20,STEEL=0xb0b3b4,TOP=5.2,y1=v=>F1+v
const candy=[0xd8342f,0xf0a12a,0xf3e7d0,0x2f7d4a,0xe86d9a,0x7a2f22,0x3a86c8,0xf4d24a,0xfaf6ee]
const sweet=[0xf4b7cf,0xf8e3ea,0x9fd3de,0xf2d16b,0xffffff,0xc79bd6,0xe8668f,0x7fc3a2]
const comic=[0x2f6fc4,0xe9e6df,0xd44a53,0xf1c33a,0x3a3f52,0x7fb6d8,0xe98bb0,0x5a9b63,0xf4efe4,0x8456a0]

// 白い衝立の壁。上は屋根裏へ開く。
const partition=(b,a,c,h,col=WHITE,k=0,p=0)=>{b.quad([a[0],F1,a[1]],[c[0],F1,c[1]],[c[0],y1(h),c[1]],[a[0],y1(h),a[1]],col,k,p)}
// 壁付けの棚。a→b は見る側から左→右。棚板・背板・縦の柱と品物。
export function shelf(b,a,c,levels,depth,col,pal,seed,{size=.12,high=.2,top=2.2,back=true,base=true}={}){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/m,(c[1]-a[1])/m],n=[d[1],-d[0]],r=Math.atan2(d[1],d[0]),at=(u,v)=>[a[0]+d[0]*u+n[0]*v,a[1]+d[1]*u+n[1]*v],mid=at(m/2,depth/2)
  if(back){const p=at(0,.012),q=at(m,.012);b.quad([p[0],F1,p[1]],[q[0],F1,q[1]],[q[0],y1(top),q[1]],[p[0],y1(top),p[1]],col)}
  for(let u=0;u<=m+.01;u+=m/Math.max(1,Math.round(m/.92))){const q=at(Math.min(m-.012,Math.max(.012,u)),depth/2);b.box(q[0],q[1],F1,y1(top),.022,depth,col,0,0,r)}
  if(base)b.box(mid[0],mid[1],F1,y1(.16),m,depth,col,0,0,r)
  levels.forEach((y,i)=>{b.box(mid[0],mid[1],y1(y-.022),y1(y),m,depth,WHITE,0,0,r);const p=at(.03,depth*.56),q=at(m-.03,depth*.56);goods(b,p,q,y1(y),depth*.8,size,pal,seed+i*5,high);const f=at(m/2,depth+.004);b.box(f[0],f[1],y1(y-.045),y1(y),m,.008,0xffffff,0,0,r)})
}
// 天井の設備。デッキプレート・配管・ダクト・照明の筋・天井カセット。
function plenum(b,s0,s1,t1,mobile,warm=0xb9b09a){
  b.quad([s0,TOP,t1],[s1,TOP,t1],[s1,TOP,.02],[s0,TOP,.02],0x6e7072,K.roof)
  for(const t of [1.4,3.2,5.0,6.8])if(t<t1)b.box((s0+s1)/2,t,4.86,5.06,s1-s0,.12,STEEL,K.metal)
  b.rod([s0+.2,4.62,2.3],[s1-.2,4.62,2.3],.16,warm,K.metal,0,12);b.rod([s0+.2,4.6,6.1],[s1-.2,4.6,6.1],.13,warm,K.metal,0,12);for(const s of [s0+2,s1-2])b.rod([s,4.62,2.3],[s,4.6,6.1],.11,warm,K.metal,0,10)
  for(const t of [.9,2.7,4.5,6.3])if(t<t1-.4){b.box((s0+s1)/2,t,3.86,3.9,s1-s0-.5,.05,0x2a2b2e,K.metal);for(let s=s0+.9;s<s1-.8;s+=1.75)b.box(s+.4,t,3.83,3.862,1.2,.06,0xfffaf0,K.glow,1.22)}
  for(const [s,t] of [[s0+2.4,3.6],[s1-1.9,5.4]]){b.box(s,t,4.02,4.24,.9,.9,0xe9eae8,K.gloss);b.box(s,t,4.0,4.022,.62,.62,0xc9cccc,K.grid,.03);for(const x of [-.4,.4])b.rod([s+x,4.24,t],[s+x,TOP,t],.008,STEEL,0,0,4)}
}
// ぬいぐるみ。
const plush=(b,s,t,y,r,col)=>{b.ball(s,y+r,t,r,r,r*.85,col,K.cloth,0,10,7);b.ball(s,y+r*2.35,t,r*.72,r*.68,r*.66,col,K.cloth,0,10,7);for(const x of [-1,1])b.ball(s+x*r*.5,y+r*2.95,t,r*.24,r*.26,r*.2,col,K.cloth,0,6,4)}

export function star(b,p,A,fx,mobile){
  const [[l,f],[r],[,back]]=kpop
  b.poly([[64.83,-.01],[73.1,-.01],[73.1,8],[64.83,8]],F1,0xd3d1cb,K.concrete)
  // 開いた両戸の内側、青緑の陳列台の手前までに見える赤茶色の敷物。
  b.box(shopDoors[0].m,.53,F1,F1+.006,1.88,.94,0x63292c,K.cloth,0,0,16)
  // 南の窓の内側に残る枠、左右と奥の壁。上は配管の見える屋根裏。
  partition(b,[l,f],[l,back],3.35,0xe9e4d9);partition(b,[l,back],[r,back],3.35,0xf4f1ea);partition(b,[r,back],[r,f],3.35,0xf4f1ea)
  for(const [a,c] of [[[l,f],[l,back+3]],[[l,back+.6],[r,back+.6]],[[r,back],[r,f]]])b.quad([a[0],y1(3.35),a[1]],[c[0],y1(3.35),c[1]],[c[0],TOP,c[1]],[a[0],TOP,a[1]],0xa08d5e,K.panel,.91)
  plenum(b,64.9,73.05,8.4,mobile)
  // 奥（北）と東の壁の帯。ACCESSORY・MERCH と K-Pop!。
  p.hang(A.kwall,[l+.2,back],[r-.1,back],y1(2.3),y1(3.3),.02,.12);p.hang(A.kpopwall,[r,back-.1],[r,f+.6],y1(2.3),y1(3.3),.02,.12)
  // 西の壁。冷蔵の什器と食品の棚、上の横長の看板。
  p.hang(A.kfoodwall,[l,1.1],[l,back-.1],y1(2.42),y1(3.3),.02,.15)
  for(let i=0;i<2;i++){const t=1.5+i*.98;b.box(65.27,t,F1,y1(2.05),.62,.94,0xe6e8e8,K.gloss);b.box(65.60,t,y1(.22),y1(1.96),.012,.84,0x9fb8bf,K.gloss);b.box(65.60,t,y1(2.0),y1(2.05),.02,.9,0xffffff,K.glow,1.1);for(let j=0;j<5;j++)goods(b,[65.62,t-.38],[65.62,t+.38],y1(.3+j*.33),.03,.075,[0x2f7d4a,0xe9e3cf,0xc44a35,0x8fc06a],i*9+j,.24);b.rod([65.63,y1(.9),t+.36],[65.63,y1(1.4),t+.36],.012,0x6d7173,K.metal,0,6)}
  shelf(b,[l,2.98],[l,back-.12],[.2,.58,.96,1.34,1.72,2.08],.55,0xf0eee8,candy,3,{size:.135,high:.27,top:2.36})
  // 白い箱の島二台。側面に K-FOOD の文字、上に段積みの菓子と瓶。
  for(const [i,q] of [boxesK[1],boxesK[2]].entries()){const [s,t,w,d]=q;b.box(s,t,F1,y1(.92),w,d,WHITE);b.box(s,t,y1(.92),y1(.94),w+.02,d+.02,0xffffff,K.gloss);fx.under(s,F1,t,w+.3,d+.3,.4)
    p.hang(A.kfood,[s-w/2,t+d/2],[s-w/2,t-d/2],y1(.06),y1(.88),.006);p.hang(A.kfood,[s+w/2,t-d/2],[s+w/2,t+d/2],y1(.06),y1(.88),.006);p.hang(A.kmark,[s-w/2,t-d/2],[s+w/2,t-d/2],y1(.06),y1(.88),.006);p.hang(A.kmark,[s+w/2,t+d/2],[s-w/2,t+d/2],y1(.06),y1(.88),.006)
    for(let j=0;j<4;j++){const x=s-w/2+.13+j*.22;b.box(x,t,y1(.94),y1(.96+j*.075),.2,d-.12,0xe8d9c5);goods(b,[x,t-d/2+.09],[x,t+d/2-.09],y1(.96+j*.075),.17,.13,j%2?[0xdf9a35,0xe0b45a,0xc8542c]:[0x5bb7c5,0x7a2f22,0xe8d06a,0xb5342c],i*11+j*3,.17)}}
  // 入口正面の青緑の台「Cell Fusion C」、白桃色の「HB」の台、白い会計台。
  {const [s,t,w,d]=boxesK[3];b.box(s,t,F1,y1(1.02),w,d,0x6fb2b5,K.gloss);b.box(s,t,y1(1.02),y1(1.05),w+.03,d+.03,0xeaf4f3);p.hang(A.cell,[s-w/2,t-d/2],[s+w/2,t-d/2],y1(.3),y1(.82),.006);goods(b,[s-w/2+.05,t-.1],[s+w/2-.05,t-.1],y1(1.05),.2,.09,[0xe9f3f2,0x8cc6c8,0xffffff,0x4c9ea2],7,.2);goods(b,[s-w/2+.05,t+.14],[s+w/2-.05,t+.14],y1(1.05),.16,.1,[0xffffff,0xf4b7cf,0x8cc6c8],3,.3);fx.under(s,F1,t,w+.3,d+.3,.4)}
  {const [s,t,w,d]=boxesK[4];for(let i=0;i<3;i++){const x=s-w/2+w/6+i*w/3;b.box(x,t,F1,y1(.86+.05*(i%2)),w/3-.02,d,i%2?0xf6d9e4:0xf9eef2,K.gloss);p.hang(A.hb,[x-.16,t-d/2],[x+.16,t-d/2],y1(.28),y1(.70),.006);p.hang(A.hb,[x+.16,t+d/2],[x-.16,t+d/2],y1(.28),y1(.70),.006);for(const z of [-.2,0,.2])goods(b,[x-.33,t+z],[x+.33,t+z],y1(.88+.05*(i%2)),.17,.1,[0xe9345a,0xf6b6c8,0xffffff,0xd9476e],i*7+z*20+5,.2)}fx.under(s,F1,t,w+.3,d+.3,.4)}
  {const [s,t,w,d]=boxesK[5];b.box(s,t,F1,y1(1.0),w,d,WHITE);b.box(s,t,y1(1.0),y1(1.03),w+.03,d+.03,0xffffff,K.gloss);for(const z of [-.4,.35]){b.box(s,t+z,y1(1.03),y1(1.3),.03,.32,BLACK,K.gloss);b.box(s-.2,t+z,y1(1.03),y1(1.1),.12,.1,0x3a3d42)}goods(b,[s+.28,t-.7],[s+.28,t+.7],y1(1.03),.16,.12,sweet,9,.16);fx.under(s,F1,t,w+.3,d+.3,.4)}
  // 絵葉書と文具の斜めの什器。
  for(const [i,q] of [boxesK[6],boxesK[7]].entries()){const [s,t,w,d]=q;b.box(s,t,F1,y1(.72),w,d,i?0xe45a63:0xf2ede4);for(let j=0;j<4;j++){const z=t-d/2+.1+j*(d-.2)/3;goods(b,[s-w/2+.04,z],[s+w/2-.04,z],y1(.72+j*.07),.05,.13,j%2?sweet:[0x3f9f8a,0x7fd0cc,0xf5f3ea,0xe45a63,0xf0b8cc],i*13+j,.24)}fx.under(s,F1,t,w+.25,d+.25,.35)}
  // 窓際のぬいぐるみと INGA の台。
  {const [s,t,w,d]=boxesK[8];b.box(s,t,F1,y1(.52),w,d,WHITE);for(let i=0;i<9;i++)plush(b,s-w/2+.17+i*.31,t,y1(.52),.12+.02*(i%3),[0xf2c14a,0x9a6b45,0xf6efe2,0xf0a9bd,0x8a5a3b][i%5])}
  {const [s,t,w,d]=boxesK[9];b.box(s,t,F1,y1(.8),w,d,0xd9c2a4,K.wood);p.hang(A.inga,[s-w/2,t-d/2],[s+w/2,t-d/2],y1(.2),y1(.62),.006);goods(b,[s-w/2+.05,t],[s+w/2-.05,t],y1(.8),.3,.12,sweet,4,.24);plush(b,65.35,.42,y1(.8),.12,0xb7d94c)}
  // 奥と東の棚。小物・帽子・鞄。
  shelf(b,[l+.35,back-.02],[r-.5,back-.02],[.3,.72,1.14,1.56,1.94],.46,0xf5f3ee,sweet,5,{size:.11,high:.22,top:2.26});shelf(b,[r-.02,back-.5],[r-.02,1.4],[.3,.72,1.14,1.56,1.94],.46,0x2a2b2f,[0x22252b,0xe9e6df,0xb9a78a,0x3c5a44,0xd94f7a,0x7fb0d0,0xf0d45a],8,{size:.16,high:.26,top:2.26})
  // 天井から下がる二段の円形画面と、放射状の灯り。
  {const s=69.5,t=3.7,R=1.5;for(const [i,[a,c]] of [[2.42,2.78],[2.84,3.2]].entries()){p.wrap(A.kring,u=>{const v=Math.PI*2*(u-.28+i*.06);return [s+Math.cos(v)*R,t+Math.sin(v)*R,Math.cos(v),Math.sin(v)]},mobile?28:44,y1(a),y1(c),1,1);b.cyl(s,t,y1(a),y1(c),R-.03,R-.03,0x17181b,0,0,40,3)}
    for(const y of [2.40,2.81,3.22])b.cyl(s,t,y1(y-.02),y1(y+.02),R+.03,R+.03,0x111215,K.gloss,0,40,3)
    for(let i=0;i<36;i++){const a=i*Math.PI/18;b.box(s+Math.cos(a)*.93,t+Math.sin(a)*.93,y1(2.36),y1(2.378),.86,.035,0xf6f8ff,K.glow,1.3,a,32|1|4)}
    for(let i=0;i<40;i++){const a=i*Math.PI/20,c=[0xff4d88,0x4dff9a,0xff5a3c,0x5aa9ff][Math.floor(i/10)];b.rod([s+Math.cos(a)*1.43,y1(2.37),t+Math.sin(a)*1.43],[s+Math.cos(a+.158)*1.43,y1(2.37),t+Math.sin(a+.158)*1.43],.018,c,K.glow,1.15,5)}
    for(let i=0;i<6;i++){const a=i*Math.PI/3;b.rod([s+Math.cos(a)*1.3,y1(3.22),t+Math.sin(a)*1.3],[s+Math.cos(a)*1.3,TOP,t+Math.sin(a)*1.3],.01,BLACK,0,0,4)}}
}

export function animate(b,p,A,fx,mobile){
  const BLUE=0x2447a6,L=73.2,R=80.4
  b.poly([[73.1,-.01],[80.5,-.01],[80.5,7.05],[73.1,7.05]],F1,0xd9d8d2,K.concrete);b.poly([[73.1,7.05],[80.5,7.05],[80.5,10.7],[73.1,10.7]],F1,0xc9ad86,K.plank)
  // 白い衝立。左奥の企画売場は白煉瓦調の壁と木の床。
  partition(b,[L,.05],[L,7.1],3.3);partition(b,[L,7.1],[L,10.6],3.3,WHITE,K.brick);partition(b,[L,10.6],[77.2,10.6],3.3,WHITE,K.brick);partition(b,[77.2,10.6],[77.2,8.4],3.3,WHITE,K.brick);partition(b,[77.2,8.4],[R,8.4],3.0);partition(b,[R,8.4],[R,.05],3.0)
  b.box(73.75,7.1,F1,y1(3.3),1.1,.1,WHITE,K.brick);b.box(75.2,7.1,y1(2.5),y1(3.3),4,.1,WHITE)
  for(const [a,c] of [[[L-.03,.05],[L-.03,10.6]],[[L,10.65],[R,10.65]],[[R+.04,10.6],[R+.04,.05]]])b.quad([a[0],y1(2.98),a[1]],[c[0],y1(2.98),c[1]],[c[0],TOP,c[1]],[a[0],TOP,a[1]],0xa08d5e,K.panel,.91)
  plenum(b,73.15,80.45,10.6,mobile)
  // 会計台と青い横断幕。
  b.box(74.55,3.1,F1,y1(.98),.72,3.8,WHITE);b.box(74.55,3.1,y1(.98),y1(1.02),.78,3.86,0xffffff,K.gloss);fx.under(74.55,F1,3.1,1.1,4.1,.4);p.hang(A.banner,[L,1.55],[L,4.75],y1(1.12),y1(2.72),.03,.08)
  for(let i=0;i<4;i++){const t=1.75+i*.92;b.box(74.5,t,y1(1.02),y1(1.05),.22,.22,BLACK);b.box(74.42,t,y1(1.05),y1(1.27),.03,.34,BLACK,K.gloss,0,.18);b.box(74.68,t+.28,y1(1.02),y1(1.15),.09,.09,0x35383d);b.box(74.78,t-.2,y1(1.02),y1(1.17),.015,.13,0x3a66c8)}
  for(let i=0;i<3;i++)b.box(74.93,1.9+i*1.2,y1(.70),y1(.72),.12,.5,WHITE)
  b.box(73.75,.55,F1,y1(.92),.62,.4,WHITE);b.box(73.75,.55,y1(.92),y1(.94),.66,.44,0xffffff,K.gloss)
  // 帯の看板。青と黄の筋にロゴ。
  p.hang(A.band,[77.25,8.4],[R,8.4],y1(2.32),y1(2.92),.02,.1);p.hang(A.band,[R,8.2],[R,4.3],y1(2.32),y1(2.92),.02,.1);p.hang(A.band,[R,4.3],[R,.5],y1(2.32),y1(2.92),.02,.1)
  // 青い平台二本。両面に棚、南北の端にも棚。
  for(const [i,q] of [boxesA[1],boxesA[2]].entries()){const [s,t,w,d]=q;b.box(s,t,F1,y1(.36),w,d,BLUE,K.gloss);b.box(s,t,y1(.36),y1(1.62),.03,d,BLUE);fx.under(s,F1,t,w+.3,d+.3,.45)
    for(const x of [-1,1])for(const [j,y] of [.38,.66,.94,1.22].entries()){const e=w/2*(1-j*.09);b.box(s+x*e/2,t,y1(y-.02),y1(y),e,d-.04,0xe9e2c8);b.box(s+x*e,t,y1(y-.035),y1(y+.01),.012,d-.04,0xf0d98a);goods(b,[s+x*e*.55,t-d/2+.06],[s+x*e*.55,t+d/2-.06],y1(y),e*.75,.085,comic,i*17+j*3+(x>0?1:6),.19)}
    for(const z of [-1,1]){for(const x of [-1,1])b.rod([s+x*(w/2-.03),y1(.36),t+z*(d/2+.02)],[s+x*(w/2-.03),y1(1.68),t+z*(d/2+.02)],.014,BLUE,K.metal,0,6);b.rod([s-w/2+.03,y1(1.68),t+z*(d/2+.02)],[s+w/2-.03,y1(1.68),t+z*(d/2+.02)],.014,BLUE,K.metal,0,6);b.box(s,t+z*(d/2+.015),y1(.4),y1(1.66),w-.06,.004,BLUE,K.grid,.05);for(let j=0;j<4;j++)goods(b,[s-w/2+.05,t+z*(d/2+.07)],[s+w/2-.05,t+z*(d/2+.07)],y1(.45+j*.29),.09,.1,comic,j*5+i+z,.2)}}
  // 東と奥の壁の青い棚。
  shelf(b,[R-.02,7.9],[R-.02,.5],[.36,.72,1.08,1.44,1.8],.34,BLUE,comic,11,{size:.09,high:.21,top:2.24});shelf(b,[77.35,8.38],[R-.4,8.38],[.36,.72,1.08,1.44,1.8],.46,BLUE,comic,21,{size:.1,high:.22,top:2.24})
  // 店内の書込み面は白。正面写真で窓越しに見える裏側は青灰色。細い枠と脚で支える。
  b.box(79.2,.14,y1(1.12),y1(1.98),2.16,.034,0x334b6b)
  for(const s of [78.15,80.25]){
    b.box(s,.14,F1,y1(2),.03,.05,STEEL,K.metal)
    b.box(s,.23,F1,y1(.025),.058,.32,STEEL,K.metal)
  }
  for(const h of [1.11,1.98])b.box(79.2,.14,y1(h),y1(h+.02),2.16,.05,STEEL,K.metal)
  p.hang(A.board,[80.27,.157],[78.13,.157],y1(1.13),y1(1.97),.006,0,1,1)
  b.box(79.2,.45,F1,y1(.55),2,.34,WHITE);goods(b,[78.25,.45],[80.15,.45],y1(.55),.28,.16,comic,2,.22)
  // 企画売場。会期初めは bones、終盤は MAPPA。ここは開幕時の bones で、黒い枠の島・金網・額・木の床。
  p.hang(A.bones,[L,8.3],[L,10.2],y1(2.35),y1(2.98),.02,.1);p.hang(A.bonesPanel,[73.45,10.6],[74.45,10.6],y1(.85),y1(2.75),.02,.05)
  for(let i=0;i<10;i++){const s=74.85+(i%5)*.42,y=2.08-Math.floor(i/5)*.62;b.box(s,10.57,y1(y-.26),y1(y+.26),.34,.03,BLACK);p.hang(A.art[i%4],[s-.15,10.555],[s+.15,10.555],y1(y-.235),y1(y+.235),.004)}
  b.box(L+.05,9.05,y1(1.02),y1(1.86),.07,1.5,BLACK,K.gloss);p.hang(A.tv2,[L+.085,8.34],[L+.085,9.76],y1(1.06),y1(1.82),.006,1,.95)
  {const [s,t,w,d]=boxesA[5];b.box(s,t,F1,y1(.3),w,d,0xc99e62,K.wood);for(const x of [-w/2+.02,0,w/2-.02])for(const z of [-d/2+.02,d/2-.02])b.box(s+x,t+z,F1,y1(1.42),.035,.035,BLACK);for(const y of [1.42])for(const z of [-d/2+.02,d/2-.02])b.box(s,t+z,y1(y-.035),y1(y),w,.035,BLACK);for(const [i,y] of [.68,1.04].entries()){b.box(s,t,y1(y-.03),y1(y),w-.05,d-.04,0xd9b47c,K.wood);for(const z of [-.15,.14])goods(b,[s-w/2+.05,t+z],[s+w/2-.05,t+z],y1(y),.24,.13,i?[0x23262b,0xf1efe8,0xd7a63b,0x3c5f88]:[0x3f7d5c,0xe5c9a5,0x5b3a2a,0xf3ede1],i*9+z*10+4,.2)}goods(b,[s-w/2+.05,t],[s+w/2-.05,t],y1(.3),.44,.24,[0xf6f4ee,0x24262a,0xe8d25a],3,.18);fx.under(s,F1,t,w+.3,d+.3,.4)}
  {const [s,t,w,d]=boxesA[6];b.box(s,t,y1(.7),y1(.73),w,d,0x2e6b55);for(const x of [-w/2+.03,w/2-.03])for(const z of [-d/2+.03,d/2-.03])b.box(s+x,t+z,F1,y1(.7),.03,.03,BLACK)}
}

// 河童ラーメン本舗。外から見える範囲の奥行き。学校の教室を思わせる机と椅子、黒板、暖簾。
export function ramen(b,p,A,fx,mobile){
  const y=v=>F2+v,{west:l,turn:r,ramen:f}=deck,back=6.2,W=0xc79a62
  b.poly([[l,f],[r,f],[r,back],[l,back]],F2,0xb98f5f,K.plank);b.quad([l,F2,back],[r,F2,back],[r,y(3.3),back],[l,y(3.3),back],0xd9d2c0);b.quad([l,F2,f],[l,F2,back],[l,y(3.3),back],[l,y(3.3),f],0xd9d2c0);b.quad([r-.06,F2,back],[r-.06,F2,.02],[r-.06,9.4,.02],[r-.06,9.4,back],0xd9d2c0)
  b.quad([l,9.4,back],[r,9.4,back],[r,9.4,f],[l,9.4,f],0x595b5e,K.roof);b.quad([l,y(3.3),back],[r,y(3.3),back],[r,9.4,back],[l,9.4,back],0x3b3c3f)
  for(const t of [-1.3,.7,2.7,4.7])for(let s=l+1;s<r-1.2;s+=2.3)b.box(s+.6,t,y(2.78),y(2.81),1.25,.07,0xfff8ec,K.glow,1.2)
  // 黒板と厨房への暖簾。
  b.box(33.6,back-.05,y(.95),y(2.15),4.6,.06,W,K.wood);b.box(33.6,back-.09,y(1.0),y(2.1),4.45,.02,0x24483b);p.hang(A.chalk,[31.5,back-.1],[35.7,back-.1],y(1.05),y(2.05),.008)
  b.box(41.2,back-.6,F2,y(1.02),6.2,.5,W,K.wood);b.box(41.2,back-.6,y(1.02),y(1.06),6.3,.6,0x7a5334,K.wood);p.hang(A.noren,[38.3,back-.9],[44.1,back-.9],y(1.72),y(2.24),.0);b.rod([38.2,y(2.26),back-.9],[44.2,y(2.26),back-.9],.016,W,K.wood,0,6)
  // 机と椅子。
  for(let i=0;i<(mobile?7:9);i++)for(let j=0;j<4;j++){const s=28+i*2.05*(mobile?1.28:1),t=-1.45+j*1.55;if(s>r-.9||j===3&&s>37.4)continue;b.box(s,t,y(.70),y(.725),1.15,.62,W,K.wood);b.box(s,t,y(.58),y(.70),1.0,.46,0xa9adaf,K.metal);for(const x of [-.5,.5])for(const z of [-.24,.24])b.rod([s+x,F2,t+z],[s+x,y(.70),t+z],.014,0x9fa4a6,K.metal,0,4)
    for(const x of [-.82,.82]){b.box(s+x,t,y(.42),y(.44),.36,.36,W,K.wood);b.box(s+x*1.2,t,y(.62),y(.80),.02,.36,W,K.wood);for(const z of [-.15,.15]){b.rod([s+x-.14,F2,t+z],[s+x-.14,y(.42),t+z],.011,0x9fa4a6,K.metal,0,4);b.rod([s+x+.14,F2,t+z],[s+x+.14,y(x>0?.8:.42),t+z],.011,0x9fa4a6,K.metal,0,4)}}b.cyl(s+.35,t,y(.725),y(.9),.04,.04,0x8a2d25,K.gloss,0,8,1)}
  // 窓の上段の文字と、下段の掲示。
  const pitch=.9;for(let i=0;i<20;i++){const c=r-.45-i*pitch,key=['N','E','M','A','R','bowl','flag','te','e','hi','N2','E2','M2','A2','R2','bowl','flag','te','e','hi'][i];if(c<l+.5)break;p.both(A.ramen[key],[c-.4,f+.03],[c+.4,f+.03],y(2.41),y(2.89),.006,.12)}
  const list=['bowls','kappa','bowls','soda','pistachio','vanilla','bowls','kappa'];for(let i=0;i<20;i++){if([11,12].includes(i))continue;const c=r-.45-i*pitch,k=list[i%8];if(c<l+.5)break;p.both(A.post[k],[c-.37,f+.03],[c+.37,f+.03],y(.25),y(k==='kappa'?1.72:1.5),.006)}
  p.both(A.post.soft,[33.4,f+.02],[34.0,f+.02],y(1.62),y(2.1),.006)
  // 東の側面。入口の窓から見える二枚。
  for(const [t,k] of [[-2.0,'kappa'],[-1.2,'bowls'],[-.4,'kappa']])p.both(A.post[k],[r-.03,t-.33],[r-.03,t+.33],y(.3),y(1.95),.006)
}
