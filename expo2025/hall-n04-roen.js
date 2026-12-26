// W43-D105 魯園菜館 大阪・関西万博店。白布の卓、鳥籠の提灯、赤い格子窓、奥右の個室、奥左の会計台。2025年7月の店内写真による。
import {F1,kyo} from './market-west-visit-plan.js'
import {CEIL,roen as O,den,denChairs,rTables,column,robots,till,plants,board} from './hall-n04-plan.js'
import {K,y,overhead,pipe,tau} from './hall-n04-kit.js'
const WOOD=0x4a2012,PANEL=0x8a4f28,CREAM=0xf0dfc0,BLACK=0x17171a,RED=0xb52a24
export function roenRoom(b,glass,p,B,fx,mobile){
  const {l,r,t,back,jamb}=O,f=kyo.front,c=(l+r)/2
  b.poly([[jamb-.06,f-.04],[r+.05,f-.04],[r+.05,back],[l-.05,back],[l-.05,t-.02],[jamb-.06,t-.02]],F1,0xb0733c,K.plank,1)
  // 生成りの壁と木の腰壁。
  const side=(s,a,q)=>{b.quad([s,y(.92),a],[s,y(.92),q],[s,CEIL,q],[s,CEIL,a],CREAM);b.box(s,(a+q)/2,F1,y(.90),.05,Math.abs(q-a),PANEL,K.wood,1);b.box(s,(a+q)/2,y(.90),y(.95),.08,Math.abs(q-a),WOOD,K.wood);b.box(s,(a+q)/2,F1,y(.1),.07,Math.abs(q-a),0x2a1510)}
  side(l,t,back);side(r,back,t);b.quad([l,F1,t],[jamb,F1,t],[jamb,CEIL,t],[l,CEIL,t],CREAM)
  overhead(b,O,back,{rails:[l+.7,27.4,29.3,r-.7],ac:[[27.5,-3.2],[29.6,2.4],[26.9,5.9]],mobile,deck:0x5d6163,beam:0x7a7f82,spot:1.7})
  pipe(b,[[l+.1,4.22,-2.2],[27.9,4.26,-2.0],[r-.1,4.22,-2.4]],.17,0xd4d6d3,K.metal,12);pipe(b,[[28.9,4.2,t+.4],[28.8,4.24,2.8],[28.2,4.2,back-.2]],.12,0xd9cfae,K.gloss,10);for(const s of [26.4,30.4]){b.box(s,(t+back)/2,4.34,4.40,.03,back-t-.8,0xa7abad,K.metal);b.box(s+.5,(t+back)/2,4.34,4.40,.03,back-t-.8,0xa7abad,K.metal)}if(!mobile)for(const s of [26.65,30.65])for(let z=t+.6;z<back-.4;z+=.4)b.box(s,z,4.34,4.365,.5,.03,0xa7abad,K.metal)
  // 赤い品書きの帯。東は左が奥、西は左が手前。
  b.box(r-.03,-.72,y(2.18),y(3.42),.03,8.3,0x7a1014);p.hang(B.long,[r-.046,3.42],[r-.046,-4.86],y(2.18),y(3.42),.004,.16)
  b.box(l+.03,2.05,y(2.18),y(3.42),.03,4.2,0x7a1014);p.hang(B.short,[l+.046,-.04],[l+.046,4.14],y(2.18),y(3.42),.004,.16)
  // 格子窓。木の枠に赤い光。
  for(const z of [2.75,-.35,-3.05,-3.75])lattice(b,[r-.05,z+.33],[r-.05,z-.33],y(.12),y(2.08),mobile,z<-.5?0xa03a78:RED)
  for(const z of [-1.9,1.05,3.35])lattice(b,[l+.05,z-.33],[l+.05,z+.33],y(.12),y(2.08),mobile)
  const sheet=(k,s,a,q,lo,hi,g=.1)=>p.hang(k,[s,a],[s,q],y(lo),y(hi),.03,g)
  sheet(B.noodle,r-.02,2.28,1.52,1.02,2.06);sheet(B.beer,r-.02,1.38,.42,1.18,2.04);sheet(B.combo,r-.02,-1.0,-1.86,1.5,2.09);sheet(B.plates,r-.02,-1.94,-2.5,1.5,2.09);sheet(B.red,r-.02,-4.2,-4.8,1.45,1.93)
  sheet(B.combo,l+.02,1.55,2.35,1.42,1.98);sheet(B.beer,l+.02,-.9,-.1,1.1,1.83);sheet(B.plates,l+.02,2.42,2.95,1.42,1.96)
  // 柱。上は小さな灯り窓の並ぶ木の飾り、下は灰色のまま。
  {const {s,t:z}=column;b.box(s,z,F1,CEIL,.34,.34,0xa9adb0,K.panel,.34);b.box(s,z,y(1.95),y(4.2),.50,.50,WOOD,K.wood);for(const h of [1.95,2.55,4.14])b.box(s,z,y(h),y(h+.06),.56,.56,0x33150c,K.wood)
    for(let i=0;i<3;i++)for(const [x,v,a] of [[0,-.256,0],[.256,0,Math.PI/2],[0,.256,Math.PI]])for(const k of [-.11,.11]){const q=Math.cos(a),e=Math.sin(a);b.box(s+x+k*q,z+v+k*e,y(2.72+i*.46),y(2.98+i*.46),.17,.014,0xffe2a8,K.glow,1.05,a)}
    p.hang(B.combo,[s-.15,z-.17],[s+.15,z-.17],y(1.35),y(1.56),.006)}
  // 入口側の花形の灯りと、奥の小さな二つ。
  for(const [s,z,n,k] of [[28.3,-3.0,8,1],[28.5,1.7,5,.8],[27.0,5.2,5,.8]]){const h=3.42;b.cyl(s,z,h+.1,h+.3,.10*k,.16*k,0x7a1f22,K.gloss,0,12);b.rod([s,h+.3,z],[s,CEIL,z],.016,0x5a4a32,K.metal,0,6);for(let i=0;i<n;i++){const a=i*tau/n,x=s+Math.cos(a)*.40*k,v=z+Math.sin(a)*.40*k;b.line([[s+Math.cos(a)*.1,h+.16,z+Math.sin(a)*.1],[s+Math.cos(a)*.28*k,h+.22,z+Math.sin(a)*.28*k],[x,h+.1,v]],.012,0x7a1f22,K.metal,0,5);b.ball(x,h,v,.095*k,.105*k,.095*k,0xfff0cc,K.glow,1.16,mobile?8:12,mobile?6:8);b.cyl(x,v,h+.08*k,h+.13*k,.05*k,.03*k,0xb8902e,K.metal,0,8)}b.ball(s,h-.02,z,.10*k,.11*k,.10*k,0xfff0cc,K.glow,1.16,mobile?8:12,6)}
  // 鳥籠の提灯。壁際に並び、窓辺にも下がる。二つだけ紫。
  for(const [i,[s,z]] of [[26.05,-3.4],[26.05,-1.7],[26.05,1.4],[26.05,3.4],[30.6,-3.4],[30.6,-1.6],[30.6,.2],[30.6,2.0],[26.75,-4.85],[27.75,-4.85],[29.75,-4.85],[27.1,6.7]].entries())lantern(b,s,z,2.86,i===6||i===5?0x8a3ab0:0xe0392c,mobile)
  // 白布の卓。透明な敷きの下の品書き。
  for(const [i,[s,z,k]] of rTables.entries()){fx.under(s,F1,z,1.15,1.55,.36);if(k<2)p.lay(B.cloth,[[s-.29,.773,z-.22],[s+.29,.773,z-.22],[s+.29,.773,z+.17],[s-.29,.773,z+.17]]);else p.lay(B.red,[[s-.2,.773,z-.2],[s+.2,.773,z-.2],[s+.2,.773,z+.12],[s-.2,.773,z+.12]])}
  booth(b,p,B,fx,mobile);cashier(b,p,B,fx,mobile)
  // 西の壁際。山査子飴の藁束、配膳の機械二台、張り紙、食器の棚。
  for(const [s,z] of robots){robot(b,s,z);fx.under(s,F1,z,.7,.7,.4)}
  {const s=l+.24,z=5.45;b.cyl(s,z,F1,y(1.25),.02,.02,WOOD,K.wood,0,6);b.cyl(s,z,y(1.22),y(1.66),.13,.15,0xc79a4a,K.cloth,0,12);for(let i=0;i<(mobile?7:14);i++){const a=i*2.1,u=.3+.34*((i*7%10)/10),q=[s+Math.cos(a)*.07,y(1.60),z+Math.sin(a)*.09],e=[Math.max(l+.06,q[0]+Math.cos(a)*u*.34),y(1.72+.34*(1-u*.4)+.12*(i%3)),q[2]+Math.sin(a)*u*.9];b.rod(q,e,.004,0xc9a05a,0,0,3);for(let j=0;j<5;j++){const g=.42+.13*j;b.ball(q[0]+(e[0]-q[0])*g,q[1]+(e[1]-q[1])*g,q[2]+(e[2]-q[2])*g,.026,.026,.026,0xb8141c,K.gloss,0,7,5)}}}
  sheet(B.tapioca,l+.02,4.42,4.78,1.58,2.04);sheet(B.candy,l+.02,4.40,4.80,1.0,1.56);sheet(B.bomb,l+.02,6.02,6.62,1.05,2.08);b.box(l+.24,6.75,y(1.0),y(1.02),.42,.7,0xb9bdc0,K.metal);b.box(l+.24,6.75,y(.55),y(.57),.42,.7,0xb9bdc0,K.metal);for(const x of [.06,.42])for(const v of [6.42,7.08])b.rod([l+x,F1,v],[l+x,y(1.2),v],.012,0xb9bdc0,K.metal,0,5)
  // 赤い敷物、立て看板、鉢植え。
  b.box(kyo.shut.m,f+.78,F1,F1+.009,1.9,1.3,0x7d1f22,K.cloth);{const [s,z]=board,e=[[s-.23,y(.16),z-.16],[s+.23,y(.16),z-.16],[s+.23,y(1.32),z+.06],[s-.23,y(1.32),z+.06]];b.quad(...e.map(q=>[q[0],q[1],q[2]+.02]),BLACK);p.lay(B.combo,[[s-.21,y(.86),z-.032],[s+.21,y(.86),z-.032],[s+.21,y(1.3),z+.051],[s-.21,y(1.3),z+.051]],[0,.2,-.97],.06);p.lay(B.plates,[[s-.21,y(.36),z-.127],[s+.21,y(.36),z-.127],[s+.21,y(.84),z-.036],[s-.21,y(.84),z-.036]],[0,.2,-.97],.06);for(const u of [-.24,.24]){b.rod([s+u,F1,z-.19],[s+u,y(1.35),z+.066],.014,BLACK,0,0,5);b.rod([s+u,y(1.35),z+.066],[s+u,F1,z+.24],.012,BLACK,0,0,5)}}
  for(const [s,z] of plants){b.cyl(s,z,F1,y(.34),.14,.18,0xb9875c,K.cloth,0,10);b.rod([s,y(.34),z],[s+.03,y(1.2),z],.018,0x5a4028,K.wood,0,5);for(let i=0;i<(mobile?6:12);i++){const a=i*2.4,h=.62+.085*i;b.ball(s+Math.cos(a)*.15,y(h),z+Math.sin(a)*.13,.14,.12,.13,i%3?0x2f5a2a:0x44772f,K.leaf,0,7,5)}}
  // 硝子の張り紙。外からも読める。並びは2025年7月の夜の写真による。
  const g=f+.03,[w0,,,w3,w4,w5]=[26.4,27.25,28.3,29.32,30.3,31.2],q=(k,a,e,lo,hi)=>p.both(k,[a,g],[e,g],y(lo),y(hi),.005,.16)
  q(B.tapioca,w0+.30,w0+.58,1.80,2.18);q(B.candy,w0+.06,w0+.30,1.42,1.78);q(B.plates,w0+.32,w0+.58,1.42,1.78);q(B.combo,w0+.06,w0+.80,.90,1.38);q(B.beer,w0+.04,w0+.80,.18,.84)
  q(B.sign,w3+.10,w3+.33,.56,1.86);q(B.combo,w3+.40,w3+.90,1.46,1.86);q(B.plates,w3+.42,w3+.86,1.0,1.43);q(B.noodle,w3+.40,w3+.90,.22,.96);q(B.bomb,w4+.26,w4+.76,1.03,1.9);q(B.xiao,w4+.26,w4+.78,.24,.98)
}
// 中国格子。a→b は見る側から左→右。枠、上の彫りの小窓、四方へ組んだ桟。
function lattice(b,a,e,lo,hi,mobile,tone=RED,glow=.62){
  const m=Math.hypot(e[0]-a[0],e[1]-a[1]),d=[(e[0]-a[0])/m,(e[1]-a[1])/m],n=[d[1],-d[0]],r=Math.atan2(d[1],d[0]),at=(u,v)=>[a[0]+d[0]*u+n[0]*v,a[1]+d[1]*u+n[1]*v]
  const bar=(u0,u1,h0,h1,v=.028,w=.03,col=WOOD)=>{const q=at((u0+u1)/2,v);b.box(q[0],q[1],h0,h1,u1-u0,w,col,K.wood,0,r,29)}
  const F=.075,top=hi-.26,sill=lo+(hi-lo)*.30,q=(u,h)=>{const x=at(u,.012);return [x[0],h,x[1]]}
  b.quad(q(0,lo),q(m,lo),q(m,hi),q(0,hi),0x3f1a0e,K.wood,1);b.quad(...[[F,sill],[m-F,sill],[m-F,top],[F,top]].map(([u,h])=>{const x=at(u,.016);return [x[0],h,x[1]]}),tone,K.glow,glow)
  bar(0,F,lo,hi,.03,.05);bar(m-F,m,lo,hi,.03,.05);bar(F,m-F,hi-.06,hi,.03,.05);bar(F,m-F,top,top+.05,.03,.05);bar(F,m-F,sill-.06,sill,.03,.05);bar(F,m-F,lo,lo+.07,.03,.05);bar(F+.05,m-F-.05,top+.09,hi-.09,.03,.03,0x6d3a1c);bar(F+.05,m-F-.05,lo+.13,sill-.12,.026,.03,0x5a2a15)
  const W=m-2*F,H=top-sill,T=mobile?.024:.018,u=x=>F+W*x,v=x=>sill+H*x,h=(x0,x1,z)=>bar(u(x0),u(x1),v(z)-T/2,v(z)+T/2,.028,.02),k=(x,z0,z1)=>bar(u(x)-T/2,u(x)+T/2,v(z0),v(z1),.028,.02)
  for(const z of [.36,.64])h(.3,.7,z);for(const x of [.3,.7])k(x,.36,.64);for(const [x0,x1,z] of [[0,.3,.5],[.7,1,.5],[.14,.86,.22],[.14,.86,.78]])h(x0,x1,z);for(const [x,z0,z1] of [[.5,0,.36],[.5,.64,1],[.14,.1,.5],[.86,.5,.9]])k(x,z0,z1)
  if(!mobile){for(const [x0,x1,z] of [[0,.5,.1],[.5,1,.9],[.62,1,.1],[0,.38,.9],[0,.14,.36],[.86,1,.64]])h(x0,x1,z);for(const [x,z0,z1] of [[.3,.1,.22],[.7,.78,.9],[.86,0,.22],[.14,.78,1],[.3,.64,.78],[.7,.22,.36]])k(x,z0,z1)}
}
function lantern(b,s,z,h,col,mobile){
  const n=mobile?8:12,D=0x3a1512;b.cyl(s,z,h-.20,h+.18,.105,.105,col,K.glow,.86,n,0);b.cyl(s,z,h-.205,h-.195,.10,.10,0xffd9b0,K.glow,1.05,n,2)
  for(let i=0;i<n;i++){const a=i*tau/n,x=Math.cos(a),v=Math.sin(a);b.line([[s+x*.145,h-.24,z+v*.145],[s+x*.145,h+.17,z+v*.145],[s+x*.08,h+.28,z+v*.08],[s,h+.32,z]],.0045,D,0,0,3)}
  for(const v of [-.24,-.1,.17])b.cyl(s,z,h+v,h+v+.014,.15,.15,D,0,0,n,0);b.cyl(s,z,h-.27,h-.235,.13,.155,D,K.wood,0,n,3);b.rod([s,h+.32,z],[s,3.72,z],.006,BLACK,0,0,4)
}
// 奥右の個室。赤い格子四面の仕切り、縦の店名、円卓と背の高い椅子。
function booth(b,p,B,fx,mobile){
  const {l,r,t,b:q,h,gap:[g0,g1],table:[s,z,R]}=den,H=y(h),front=t+.04,n=4,x0=l+.14,x1=r-.46,w=(x1-x0)/n
  b.box((l+r)/2,front,F1,H,r-l,.08,0x6d3a1f,K.wood,1);b.box((l+r)/2,front,y(h-.36),y(h),r-l+.02,.12,0x7d4524,K.wood);for(let i=0;i<n;i++)lattice(b,[x0+w*i+.02,t-.002],[x0+w*(i+1)-.02,t-.002],y(.1),y(h-.42),mobile,0xc93422,.72)
  p.hang(B.sign,[r-.37,t-.01],[r-.09,t-.01],y(.98),y(2.36),.014,.12)
  const west=(a,e,lo,hi)=>b.box(l+.04,(a+e)/2,lo,hi,.08,e-a,0x6d3a1f,K.wood,1);west(t,g0,F1,H);west(g1,q,F1,H);west(g0,g1,y(2.06),H);lattice(b,[l-.002,q-.25],[l-.002,q-1.05],y(.1),y(2.12),mobile,0xc93422,.72);lattice(b,[l-.002,g1+.95],[l-.002,g1+.15],y(.1),y(2.12),mobile,0xc93422,.72)
  // 内側。生成りの壁と腰壁、格子の飾り。
  b.quad([l+.085,y(.92),q-.085],[r-.03,y(.92),q-.085],[r-.03,H,q-.085],[l+.085,H,q-.085],CREAM);b.box((l+r)/2,q-.07,F1,y(.92),r-l-.1,.05,PANEL,K.wood,1);b.box((l+r)/2,q-.07,y(.90),y(.95),r-l-.1,.08,WOOD,K.wood);b.quad([l,F1,q],[r,F1,q],[r,H,q],[l,H,q],0x6d3a1f,K.wood,1)
  for(const x of [28.75,30.35])lattice(b,[x-.34,q-.1],[x+.34,q-.1],y(.12),y(2.1),mobile,0xa82a20,.5)
  b.cyl(s,z,F1,y(.69),.24,.2,0x33180e,K.wood,0,10,0);b.cyl(s,z,y(.33),y(.735),R*.97,R*.9,0xd9a93e,K.cloth,0,mobile?16:28,0);b.cyl(s,z,y(.735),y(.748),R*.9,R*.9,0xe6bd56,K.cloth,0,mobile?16:28,1);b.cyl(s,z,y(.76),y(.79),.40,.40,0x7a1c14,K.gloss,0,mobile?16:26,3);b.cyl(s,z,y(.75),y(.76),.2,.2,0x4a130e,K.gloss,0,12)
  fx.under(s,F1,z,2.9,2.9,.4)
}
// 奥左の会計台。木の台、赤い彫りの飾り窓、厨房へ続く戸口、扇。
function cashier(b,p,B,fx,mobile){
  const {l,r,back,b:n}=O,{l:a,r:e,d}=till,c=(a+e)/2,z=n+d/2
  b.quad([l,F1,back],[r,F1,back],[r,CEIL,back],[l,CEIL,back],CREAM)
  b.box(c,z,F1,y(1.02),e-a,d-.06,0x5a2a16,K.wood,1);b.box(c,z,y(1.02),y(1.06),e-a+.06,d,0x33180e,K.gloss);p.hang(B.beer,[c+.05,n+.02],[c+.62,n+.02],y(.25),y(.86),.012);fx.under(c,F1,z-.1,e-a+.3,d+.4,.4)
  b.box(a+.4,z,y(1.06),y(1.08),.24,.2,BLACK);b.box(a+.4,z+.05,y(1.08),y(1.3),.32,.02,BLACK,K.gloss);for(let i=0;i<4;i++)b.box(a+.78+i*.15,z-.08,y(1.06),y(1.16+.05*(i%3)),.12,.12,[0xd9b45a,0xb8252c,0xe9e4da,0x3f7a4a][i],K.pack,[0,0,1,1]);b.cyl(e-.16,z+.05,y(1.06),y(1.5),.09,.09,0xe8eef0,K.glow,.7,10)
  // 台の奥の明るい厨房の窓と、左の暗い戸口。
  b.quad([a-.02,y(1.12),back-.012],[e,y(1.12),back-.012],[e,y(1.9),back-.012],[a-.02,y(1.9),back-.012],[0x8a9094,0x8a9094,0xdfe3e4,0xdfe3e4],K.glow,.6);for(const h of [1.1,1.9])b.box((a+e)/2,back-.03,y(h),y(h+.04),e-a+.06,.05,WOOD,K.wood);for(let i=0;i<8;i++)b.box(a+.1+i*.18,back-.035,y(1.36+.26*(i%2)),y(1.52+.26*(i%2)),.12,.03,[0xd9dcdd,0x7a8084,0xc9a05a][i%3],K.gloss)
  b.quad([l+.08,F1,back-.012],[l+.86,F1,back-.012],[l+.86,y(2.05),back-.012],[l+.08,y(2.05),back-.012],[0x1e2a38,0x1e2a38,0x3f5a78,0x3f5a78],K.glow,.55);for(const x of [l+.06,l+.88])b.box(x,back-.03,F1,y(2.1),.05,.06,0x9da2a5,K.metal);b.box(l+.47,back-.03,y(2.05),y(2.1),.86,.06,0x9da2a5,K.metal)
  // 横長の赤い彫り窓と、その両脇の縦の格子。
  b.box(c+.05,back-.03,y(2.42),y(2.86),1.25,.05,WOOD,K.wood);b.quad([c-.5,y(2.48),back-.058],[c+.6,y(2.48),back-.058],[c+.6,y(2.80),back-.058],[c-.5,y(2.80),back-.058],0xc4203a,K.glow,.78);for(let i=0;i<9;i++)b.ball(c-.40+i*.112,y(2.64+.05*Math.sin(i*1.9)),back-.066,.05,.04,.012,0x5a1a14,K.wood,0,7,4)
  for(const x of [a-.28,e+.08])lattice(b,[x-.17,back-.01],[x+.17,back-.01],y(2.12),y(3.1),mobile,0xc4203a,.7)
  for(let i=0;i<(mobile?10:18);i++){const w=(mobile?10:18),q=i/w*Math.PI,k=(i+1)/w*Math.PI,o=[29.6,y(2.72)],g=(v,u)=>[o[0]+Math.cos(v)*u,o[1]+Math.sin(v)*u,back-.03-(i%2)*.012];b.quad(g(k,.12),g(q,.12),g(q,.72),g(k,.72),i%2?0xd98a2c:0xb8321e,K.gloss)}
}
// 配膳の機械。白い胴、黒い画面、二段の盆。顔の表示は付けない。
function robot(b,s,z){
  b.cyl(s,z,y(.04),y(.24),.25,.24,0x2a2b2f,K.gloss,0,16);b.box(s-.16,z,y(.24),y(1.0),.14,.36,0xeceded,K.gloss);for(const h of [.46,.76])b.cyl(s+.03,z,y(h),y(h+.03),.23,.23,0xe3e4e4,K.gloss,0,16);b.box(s+.09,z,y(.86),y(1.08),.03,.34,BLACK,K.gloss,0,0);b.ball(s-.06,y(1.22),z,.12,.115,.17,0xeceded,K.gloss,0,12,8);b.ball(s-.01,y(1.22),z,.105,.09,.145,0x101114,K.gloss,0,12,8)
}
