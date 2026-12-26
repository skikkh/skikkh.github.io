// 1階の韓流スターワールドとアニメイト大阪・関西万博店、隣棟2階の河童ラーメン本舗の店内。
// 什器の種類・色・向き・帯の文言は会期中の写真、寸法と間隔は写真の並びからの推定。
import {F1,F2,HEAD,deck,kappa,kpop,anime,boxesK,boxesA,shopDoors} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
import {goods} from './market-west-visit-panaf.js'
import {box,text} from './market-west-visit-prints.js'
const WHITE=0xf3f2ef,BLACK=0x1d1e20,STEEL=0xb0b3b4,TOP=5.2,y1=v=>F1+v
const candy=[0xd8342f,0xf0a12a,0xf3e7d0,0x2f7d4a,0xe86d9a,0x7a2f22,0x3a86c8,0xf4d24a,0xfaf6ee]
const sweet=[0xf4b7cf,0xf8e3ea,0x9fd3de,0xf2d16b,0xffffff,0xc79bd6,0xe8668f,0x7fc3a2]
const comic=[0x5f8fce,0xf1efe9,0xd9707a,0xeec867,0x454b60,0xa9cde2,0xf3e4d6,0xefb1c8,0x86b48c,0xf7f3ea,0xd9a27a,0xa98bbd,0xe6e3dc]

// 白い衝立の壁。上は屋根裏へ開く。
const partition=(b,a,c,h,col=WHITE,k=0,p=0)=>{b.quad([a[0],F1,a[1]],[c[0],F1,c[1]],[c[0],y1(h),c[1]],[a[0],y1(h),a[1]],col,k,p)}
// 壁付けの棚。a→b は見る側から左→右。棚板・背板・縦の柱と品物。
export function shelf(b,a,c,levels,depth,col,pal,seed,{size=.12,high=.2,top=2.2,back=true,base=true,fill}={}){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/m,(c[1]-a[1])/m],n=[d[1],-d[0]],r=Math.atan2(d[1],d[0]),at=(u,v)=>[a[0]+d[0]*u+n[0]*v,a[1]+d[1]*u+n[1]*v],mid=at(m/2,depth/2)
  if(back){const p=at(0,.012),q=at(m,.012);b.quad([p[0],F1,p[1]],[q[0],F1,q[1]],[q[0],y1(top),q[1]],[p[0],y1(top),p[1]],col)}
  for(let u=0;u<=m+.01;u+=m/Math.max(1,Math.round(m/.92))){const q=at(Math.min(m-.012,Math.max(.012,u)),depth/2);b.box(q[0],q[1],F1,y1(top),.022,depth,col,0,0,r)}
  if(base)b.box(mid[0],mid[1],F1,y1(.16),m,depth,col,0,0,r)
  levels.forEach((y,i)=>{b.box(mid[0],mid[1],y1(y-.022),y1(y),m,depth,WHITE,0,0,r);const p=at(.03,depth*.56),q=at(m-.03,depth*.56);fill?fill(i,p,q,y1(y),n):goods(b,p,q,y1(y),depth*.8,size,pal,seed+i*5,high);const f=at(m/2,depth+.004);b.box(f[0],f[1],y1(y-.045),y1(y),m,.008,0xffffff,0,0,r)})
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

// 売場ごとの商品の形。ふくらんだ袋菓子、ふた付きの容器、台紙に留めた小物、帽子、持ち手のある鞄。
function sack(b,s,t,y,w,h,col,mark,r=0){
  const c=Math.cos(r),e=Math.sin(r),q=(u,v,z)=>[s+c*u*w-e*z,y+v*h,t+e*u*w+c*z],k=[[-.5,0],[.5,0],[.5,1],[-.5,1]]
  for(const z of [-.05,.05]){for(let i=0;i<4;i++)b.quad(q(...k[i],0),q(...k[(i+1)%4],0),q(0,.46,z),q(0,.46,z),col,K.gloss);b.quad(q(-.24,.34,z*1.03),q(.24,.34,z*1.03),q(.24,.66,z*1.03),q(-.24,.66,z*1.03),mark)}
}
const tub=(b,s,t,y,r,h,col,lid)=>{b.cyl(s,t,y,y+h,r*.84,r,col,K.gloss,0,8,0);b.poly(Array.from({length:8},(_,i)=>[s+Math.cos(i*Math.PI/4)*r*1.05,t+Math.sin(i*Math.PI/4)*r*1.05]),y+h+.004,lid)}
const along=(p,q,step,f)=>{const m=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.floor(m/step),d=[(q[0]-p[0])/m,(q[1]-p[1])/m];for(let i=0;i<n;i++){const u=(m-n*step)/2+step*(i+.5);f(p[0]+d[0]*u,p[1]+d[1]*u,i,d)}}
// 食品の壁。下から箱、総菜の容器、カップ麺二段、袋麺と袋菓子。
const foods=(b,mobile)=>(i,p,q,y,n)=>{
  const r=Math.atan2(q[1]-p[1],q[0]-p[0]),k=mobile?1.35:1
  if(i===0)goods(b,p,q,y,.42,.2,[0xb5342c,0xe9d9b8,0x2f7d4a,0xf0a12a],3,.3)
  else if(i<4)along(p,q,(i===1?.135:.118)*k,(s,t,j)=>{const g=Math.floor(j/5),c=i===1?[0xb5402c,0x8f2a22,0x5f7f3a,0xc97a2c][g%4]:[0xc4242b,0xe98aa5,0xd8342f,0xf0a12a,0x7a2f22,0xf3e7d0][(g+i)%6];for(const z of mobile?[.12]:[-.05,.12])tub(b,s+n[0]*z,t+n[1]*z,y,i===1?.06:.052,i===1?.075:.105,c,i===1?0xf2f3ef:[0xf6f2ea,0xe9c25a][g%2])})
  else along(p,q,.2*k,(s,t,j)=>{const g=Math.floor(j/3),c=i===4?[0xd8342f,0xe07a1f,0xf0c53a,0xb3202a,0x2f7d4a][g%5]:[0xe9b23a,0x7a4a2c,0xd8342f,0x5bb7c5,0xf4e2b0][g%5];sack(b,s+n[0]*.1,t+n[1]*.1,y,.17,.215,c,j%2?0xfaf3e2:0x2b1d1a,r);if(!mobile)sack(b,s-n[0]*.03,t-n[1]*.03,y,.17,.215,c,0xfaf3e2,r)})
}
// 小物の壁。台紙に付いた髪飾りや耳飾りを、段ごとに上下二列で隙間なく吊る。
const trinkets=(b,mobile)=>(i,p,q,y,n)=>{for(const row of mobile?[0]:[0,1])along(p,q,mobile?.12:.083,(s,t,j,d)=>{
  const w=.036,h=.13+.025*((j+i)%3),top=row?.365:.2,z=(row?.02:.12)+.03*(j%2),k=Math.floor(j/4)+i*2+row,at=(u,v,z)=>[s+d[0]*u+n[0]*z,y+v,t+d[1]*u+n[1]*z]
  b.quad(at(-w,top-h,z),at(w,top-h,z),at(w,top,z),at(-w,top,z),[0xfbf7f4,0xf0b9cc,0xffffff,0xbcd7e4,0xf3dfae,0x2c2d33][k%6]);const a=top-h*.55,c=[0xd8346f,0xc9922a,0x2f8078,0x7d4fb8,0x1f2024,0xc8302b,0x4f8fc0][(k*3+j%2)%7];b.quad(at(-w*.72,a-.032,z+.012),at(w*.72,a-.032,z+.012),at(w*.72,a+.032,z+.012),at(-w*.72,a+.032,z+.012),c,K.gloss)
})}
// 服飾の黒い棚。上に帽子、中段に鞄、下に畳んだ品。
const wear=(b,mobile)=>(i,p,q,y,n)=>{
  if(i<2)return goods(b,p,q,y,.34,.2,[0x22252b,0xe9e6df,0xb9a78a,0x3c5a44,0xd94f7a,0x7fb0d0,0xf0d45a],8+i*5,.24)
  const k=mobile?1.5:1
  if(i===4)return along(p,q,.36*k,(s,t,j)=>{const c=[0xb3302a,0xd07a2c,0x4a3a30,0xe6dccb,0x23262c,0xc9a36a][j%6];b.cyl(s,t,y+.012,y+.026,j%3?.15:.12,j%3?.15:.12,c,K.cloth,0,12,3);b.ball(s,y+.05,t,.085,.085,.085,c,K.cloth,0,8,5)})
  along(p,q,(i===3?.33:.27)*k,(s,t,j)=>{const c=[0xf0efec,0xc9d13a,0x8a5a3a,0xf4f1ea,0x2b2c30,0xd98a9a,0x6a7fae][(j+i)%7],w=i===3?.24:.19,h=i===3?.2:.15,x=s+n[0]*.04,z=t+n[1]*.04,d=Math.abs(n[0])>.5;b.box(x,z,y,y+h,d?.1:w,d?w:.1,c,K.cloth);const g=[-1,-.4,.4,1].map((u,o)=>[x+(d?0:u*w*.3),y+h+(o%3?.09:0),z+(d?u*w*.3:0)]);b.line(g,.008,c,K.cloth,0,4);b.box(x+n[0]*.052,z+n[1]*.052,y+h*.62,y+h*.7,d?.004:w*.5,d?w*.5:.004,0xc9a04a,K.gloss)})
}
// K-FOOD の台の上。箱、赤と黄の瓶、白と黄の箱、水色と茶の袋菓子、段に積んだ橙色の袋麺。
function counter(b,s,t,w,d,y,mobile){
  const a=t-d/2,x=u=>s-w/2+w*u;goods(b,[x(.12),a+.09],[x(.95),a+.09],y,.13,.11,[0xb3202a,0xc9303a,0xe9e2d4],5,.15)
  for(let i=0;i<(mobile?5:7);i++)for(let j=0;j<4;j++){const u=x(.1+.8*i/(mobile?4:6)),z=a+.22+j*.075,c=j<2?0x8f1f2c:0xd6a62c;b.cyl(u,z,y,y+.19,.027,.027,c,K.gloss,0,7,0);b.cyl(u,z,y+.19,y+.25,.024,.011,c,K.gloss,0,7,0);b.cyl(u,z,y+.25,y+.275,.014,.014,0x1d1e20,0,0,6,1)}
  for(let j=0;j<2;j++)goods(b,[x(.05),a+.56+j*.1],[x(.97),a+.56+j*.1],y+j*.06,.09,.1,[0xf4f1e6,0xe9c94a,0xfaf8f2],2+j,.14)
  for(let j=0;j<3;j++){b.box(s,a+.8+j*.15,y,y+.03+j*.07,w-.06,.15,0x4a2a1c,K.wood);for(let i=0;i<4;i++)sack(b,x(.14+.24*i),a+.79+j*.15,y+.03+j*.07,.19,.23,(i+j)%3?0x6bb6c6:0x6e3320,i%2?0xfaf3e2:0xf0d9a0,.12*((i*3+j)%3-1))}
  for(let j=0;j<3;j++){b.box(s,a+1.27+j*.15,y,y+.03+j*.07,w-.06,.15,0x4a2a1c,K.wood);for(let i=0;i<4;i++)sack(b,x(.14+.24*i),a+1.26+j*.15,y+.03+j*.07,.2,.2,0xd99a3c,i%2?0xb3202a:0x2b1d1a,.14*((i+j*2)%3-1))}
}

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
  shelf(b,[l,2.98],[l,back-.12],[.2,.58,.96,1.34,1.72,2.08],.55,0xf0eee8,candy,3,{top:2.36,fill:foods(b,mobile)})
  // 白い箱の島二台。側面に K-FOOD の文字、上に段積みの菓子と瓶。
  for(const [i,q] of [boxesK[1],boxesK[2]].entries()){const [s,t,w,d]=q;b.box(s,t,F1,y1(.92),w,d,WHITE);b.box(s,t,y1(.92),y1(.94),w+.02,d+.02,0xffffff,K.gloss);fx.under(s,F1,t,w+.3,d+.3,.4)
    p.hang(A.kfood,[s-w/2,t+d/2],[s-w/2,t-d/2],y1(.06),y1(.88),.006);p.hang(A.kfood,[s+w/2,t-d/2],[s+w/2,t+d/2],y1(.06),y1(.88),.006);p.hang(A.kmark,[s-w/2,t-d/2],[s+w/2,t-d/2],y1(.06),y1(.88),.006);p.hang(A.kmark,[s+w/2,t+d/2],[s-w/2,t+d/2],y1(.06),y1(.88),.006)
    counter(b,s,t,w,d,y1(.94),mobile)}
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
  shelf(b,[l+.35,back-.02],[r-.5,back-.02],[.3,.72,1.14,1.56,1.94],.46,0xf5f3ee,sweet,5,{top:2.26,fill:trinkets(b,mobile)});shelf(b,[r-.02,back-.5],[r-.02,1.4],[.3,.72,1.14,1.56,1.94],.46,0x2a2b2f,[0x22252b,0xe9e6df,0xb9a78a,0x3c5a44,0xd94f7a,0x7fb0d0,0xf0d45a],8,{top:2.26,fill:wear(b,mobile)})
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
    for(const x of [-1,1])for(const [j,y] of [.38,.66,.94,1.22].entries()){const e=w/2*(1-j*.09);b.box(s+x*e/2,t,y1(y-.02),y1(y),e,d-.04,0xe9e2c8);b.box(s+x*e,t,y1(y-.035),y1(y+.01),.012,d-.04,0xf0d98a);goods(b,[s+x*e*.55,t-d/2+.06],[s+x*e*.55,t+d/2-.06],y1(y),e*.75,mobile?.085:.062,comic,i*17+j*3+(x>0?1:6),.19)}
    for(const z of [-1,1]){for(const x of [-1,1])b.rod([s+x*(w/2-.03),y1(.36),t+z*(d/2+.02)],[s+x*(w/2-.03),y1(1.68),t+z*(d/2+.02)],.014,BLUE,K.metal,0,6);b.rod([s-w/2+.03,y1(1.68),t+z*(d/2+.02)],[s+w/2-.03,y1(1.68),t+z*(d/2+.02)],.014,BLUE,K.metal,0,6);b.box(s,t+z*(d/2+.015),y1(.4),y1(1.66),w-.06,.004,BLUE,K.grid,.05);for(let j=0;j<4;j++)goods(b,[s-w/2+.05,t+z*(d/2+.07)],[s+w/2-.05,t+z*(d/2+.07)],y1(.45+j*.29),.09,.1,comic,j*5+i+z,.2)}}
  // 東と奥の壁の青い棚。
  shelf(b,[R-.02,7.9],[R-.02,.5],[.36,.72,1.08,1.44,1.8],.34,BLUE,comic,11,{size:mobile?.09:.066,high:.21,top:2.24});shelf(b,[77.35,8.38],[R-.4,8.38],[.36,.72,1.08,1.44,1.8],.46,BLUE,comic,21,{size:mobile?.1:.07,high:.22,top:2.24})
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

// 河童ラーメン本舗 大阪・関西万博店。昭和の学校の教室に見立てた店内。平面は kappa（market-west-visit-plan.js）。
// 寄木の床・茶色の板壁・黄色い木目の学校机・卓上の品・黒板の食材の絵・板張りの天井と扇風機は会期中の写真、
// 机の並び・レジと厨房の位置・扇風機と布の位置・寸法は推定。
const DESK=[0xcfa552,0xc79b49,0xd4ac5c],RIM=0x8c452b,PIPE=0x81796f,CREAM=0xd9d2c0,OAK=0xc79a62,BROWN=0x7b4f33
// 学校机。天板は黄色い木目に赤茶色の縁、下は鋼の物入れと四本の脚。
function desk(b,s,t,y,k){
  b.box(s,t,y(.674),y(.7),.65,.45,RIM,0,0,0,47);b.quad([s-.325,y(.7),t-.225],[s+.325,y(.7),t-.225],[s+.325,y(.7),t+.225],[s-.325,y(.7),t+.225],DESK[k%3],K.wood)
  b.box(s,t,y(.565),y(.674),.46,.34,0x9a958c,K.metal,0,0,47)
  for(const x of [-.285,.285])for(const z of [-.185,.185])b.rod([s+x,F2,t+z],[s+x,y(.674),t+z],.0125,PIPE,K.metal,0,4)
  for(const x of [-.285,.285])b.rod([s+x,y(.1),t-.185],[s+x,y(.1),t+.185],.01,PIPE,K.metal,0,4)
}
// 学校の椅子。e は背の向き（+1 北、-1 南）。
function chair(b,s,t,y,e){
  b.box(s,t,y(.405),y(.425),.38,.36,OAK,K.wood);b.box(s,t+e*.185,y(.62),y(.77),.36,.018,OAK,K.wood)
  for(const x of [-.165,.165]){b.rod([s+x,F2,t+e*.165],[s+x,y(.75),t+e*.172],.0115,PIPE,K.metal,0,4);b.rod([s+x,F2,t-e*.15],[s+x,y(.405),t-e*.15],.0115,PIPE,K.metal,0,4);b.rod([s+x,y(.14),t-e*.15],[s+x,y(.14),t+e*.165],.009,PIPE,K.metal,0,4)}
}
// 平らに置いた紙。a=0 で南側から読める。
const flat=(p,r,s,t,w,d,y,a)=>{const c=Math.cos(a),e=Math.sin(a);p.lay(r,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[s+i*w/2*c-j*d/2*e,y,t+i*w/2*e+j*d/2*c]))}
const booklet=(b,q,R,s,t,y,a)=>{b.box(s,t,y,y+.006,.182,.252,0xf3f3ee,0,0,a,31);flat(q,R.cover,s,t,.182,.252,y+.0085,a)}
// 卓上。茶色の水差し、目盛りの付いた金属の容器、金属の筒、白い箱に入った調味料、薄緑のコップ、品書きと校則。
function setting(b,q,R,s,t,y,i,mobile){
  const n=mobile?7:11,h=y(.7),e=i%2?-1:1,x=u=>s+e*u,z=v=>t+e*v
  b.cyl(x(.02),z(.02),h,h+.03,.06,.056,0x4a2c1d,K.gloss,0,n,0);b.cyl(x(.02),z(.02),h+.03,h+.215,.053,.055,0x6b412b,K.gloss,0,n,0);b.cyl(x(.02),z(.02),h+.215,h+.232,.058,.05,0x3c2417,K.gloss,0,n,1)
  b.line([[x(.07),h+.19,z(.02)],[x(.125),h+.175,z(.02)],[x(.12),h+.07,z(.02)],[x(.07),h+.045,z(.02)]],.009,0x5a3524,K.gloss,0,mobile?4:5)
  b.box(x(.2),z(.03),h,h+.13,.1,.085,0xb4b2ab,K.metal);b.box(x(.2),z(.03),h+.13,h+.138,.106,.091,0xc6c5bf,K.metal);b.box(x(.195),z(.03),h+.138,h+.152,.045,.02,0xa3a29c,K.metal);b.rod([x(.235),h+.11,z(.045)],[x(.27),h+.185,z(.06)],.007,0xb9bcbd,K.metal,0,4)
  b.cyl(x(-.33),z(.06),h,h+.17,.052,.052,0xc2c4c4,K.metal,0,n,1)
  // 調味料の箱は半透明の樹脂。底と四つの側、中仕切り。
  const cs=x(-.17),ct=z(.03);for(const v of [-.055,.055])b.box(cs,ct+v,h,h+.085,.23,.004,0xe6eaec,K.gloss);for(const u of [-.115,0,.115])b.box(cs+u,ct,h,h+.085,.004,.11,0xe6eaec,K.gloss)
  b.cyl(cs-e*.055,ct+.024,h,h+.1,.021,.021,0x2e1610,K.gloss,0,n,0);b.cyl(cs-e*.055,ct+.024,h+.1,h+.128,.023,.021,0xc9cbcc,K.metal,0,n,1);b.cyl(cs-e*.06,ct-.027,h,h+.075,.02,.02,0xd9b77c,K.wood,0,n,1)
  b.cyl(cs+e*.055,ct+.022,h,h+.09,.024,.024,0xb89a5e,K.gloss,0,n,0);b.cyl(cs+e*.055,ct+.022,h+.09,h+.135,.018,.013,0x232426,K.gloss,0,n,1);b.cyl(cs+e*.055,ct-.028,h,h+.06,.022,.022,0xbfc2c3,K.metal,0,n,1)
  for(let j=0;j<4;j++){const u=-.02+j*.075-(j>1?.02:0),v=j%2?-.115:-.1;b.cyl(x(u),z(v),h,h+.088,.026,.034,0xbfe0d6,K.gloss,0,mobile?6:9,3)}
  booklet(b,q,R,x(.44),z(-.2),h,e>0?.12:Math.PI+.12);if(i%3!==1)booklet(b,q,R,x(.41),z(-.17),h+.009,e>0?-.16:Math.PI-.16)
  flat(q,R.rules,x(.44),z(.2),.256,.18,h+.004,e>0?-.1:Math.PI-.1);if(i%4===2)flat(q,R.sides,x(-.4),z(-.2),.2,.267,h+.004,e>0?.05:Math.PI+.05)
  // 天板の端から吊ったティッシュの箱。
  const a=s+.627,c=t+.225;b.box(a,c,y(.57),y(.672),.11,.235,0xf1f2f2);b.box(a+.056,c,y(.585),y(.625),.002,.235,0x8f98a0);b.ball(a+.045,y(.665),c,.02,.014,.04,0xffffff,0,0,6,4)
}
// 積んだ丼。
const bowls=(b,s,t,h,n,col,m)=>{for(let i=0;i<n;i++)b.cyl(s,t,h+i*.03,h+i*.03+.07,.045,.1,col,K.gloss,0,m,0);b.cyl(s,t,h+n*.03+.005,h+n*.03+.012,.075,.085,0xf3efe8,K.gloss,0,m,1)}
export function ramen(b,p,A,fx,mobile,ink,R){
  const y=v=>F2+v,{west:l,turn:r,ramen:f}=deck,{back,east,top,door:d,desks,till,kitchen:k}=kappa,W=OAK,n=mobile?9:14
  // 寄木の床。約30cm角の板の組を、向きと色を替えながら敷く。厨房は灰色のタイル。
  {const N=65,Q=28,cut=39,row=20,S=i=>i<cut?l+(k.l-l)*i/cut:k.l+(r-k.l)*(i-cut)/(N-cut),Z=j=>f+(back-f)*j/Q,tone=[0xbd8a55,0xb07c48,0xc6955f,0xa87342,0xb98450]
    for(let i=0;i<N;i++)for(let j=0;j<Q;j++)if(i<cut||j<row)b.quad([S(i),F2,Z(j)],[S(i+1),F2,Z(j)],[S(i+1),F2,Z(j+1)],[S(i),F2,Z(j+1)],tone[(i*7+j*11+(i*j)%3)%5],K.wood,(i+j)%2)
    b.poly([[k.l,Z(row)],[r,Z(row)],[r,back],[k.l,back]],F2,0x9b9d9c,K.tile,.3)}
  // 壁。上は生成り、腰から下は茶色の縦板。ガラスの上は天井まで塞ぐ。
  for(const [a,c] of [[[l,back],[east,back]],[[l,f],[l,back]],[[east,back],[east,.02]]])b.quad([a[0],F2,a[1]],[c[0],F2,c[1]],[c[0],top,c[1]],[a[0],top,a[1]],CREAM)
  b.box((l+r)/2,f+.085,HEAD-.01,top,r-l,.03,CREAM);b.box(r-.1,(f+.02)/2,HEAD-.01,top,.03,.02-f,CREAM)
  for(const [a,c] of [[[l+.015,f+.07],[l+.015,back]],[[l,back-.015],[k.l-.05,back-.015]],[[east-.015,k.t+.5],[east-.015,.03]]]){b.wall(a,c,F2,y(1.12),.03,BROWN,K.panel,.145);b.wall(a,c,y(1.12),y(1.155),.045,0x5f3b26,K.wood)}
  // 板張りの天井と黒い扇風機。灯りは天井から細い棒で吊る。
  b.quad([l,top,back],[r,top,back],[r,top,f],[l,top,f],0x6a4d39,K.plank)
  for(const [s,t] of [[30.95,1.175],[41.05,1.175]]){b.rod([s,y(3.0),t],[s,top,t],.014,0x1d1d1f,0,0,6);b.cyl(s,t,y(3.24),top,.06,.075,0x1d1d1f,0,0,n,2);b.cyl(s,t,y(2.93),y(3.03),.1,.085,0x1d1d1f,K.gloss,0,n,3);for(let i=0;i<4;i++){const a=.4+i*Math.PI/2;b.box(s+Math.cos(a)*.36,t+Math.sin(a)*.36,y(2.965),y(2.975),.54,.125,0x232325,0,0,a)}}
  // 白い直管の灯り。正面と平行に、奥へ何列も並ぶ。
  for(const t of [-1.3,.35,2,3.65,5.3])for(let s=l+1;s<r-1.2;s+=2.3){b.box(s+.6,t,y(2.81),y(2.85),1.3,.08,0xd9dcdc,K.metal);b.rod([s,y(2.785),t],[s+1.2,y(2.785),t],.019,0xfdfbf2,K.glow,1.25,6);for(const x of [.15,1.05])b.rod([s+x,y(2.85),t],[s+x,top,t],.006,0x3a3634,0,0,4)}
  // 黒板。木の枠と粉受け、黒板消しと白墨。
  b.box(33.6,back-.05,y(.95),y(2.15),4.6,.06,W,K.wood);b.box(33.6,back-.09,y(1.0),y(2.1),4.45,.02,0x24483b);ink.hang(R.chalk,[31.5,back-.1],[35.7,back-.1],y(1.05),y(2.05),.008)
  b.box(33.6,back-.135,y(.945),y(.965),4.6,.11,W,K.wood);for(const s of [32.1,35.2]){b.box(s,back-.14,y(.965),y(.985),.15,.055,0x2c4f7a,K.cloth);b.box(s,back-.14,y(.985),y(1.005),.15,.055,0xd8b27c,K.wood)}for(let i=0;i<5;i++)b.rod([33.1+i*.11,y(.971),back-.14],[33.16+i*.11,y(.971),back-.13],.006,i===3?0xe9c94a:0xf6f6f2,0,0,5)
  // 机の島。二つずつ向かい合わせ、南北に椅子が二脚ずつ。
  desks.forEach(([s,t],i)=>{for(const x of [-.325,.325])for(const z of [-.225,.225])desk(b,s+x,t+z,y,i*3+(x>0?1:0)+(z>0?2:0))
    for(const x of [-.325,.325])for(const e of [-1,1]){const j=((i*5+(x>0?2:0)+(e>0?1:0))%4)*.009;chair(b,s+x+(j-.013),t+e*(.585+j),y,e)}
    setting(b,ink,R,s,t,y,i,mobile);fx.under(s,F2,t,1.75,2.05,.34)})
  // 入口の脇のレジ。客は西の台で注文と支払いをし、北と東は台と腰高の板戸で囲う。
  {const {l:a,r:c,t0,t1}=till,H=1.0,mid=(t0+t1)/2
    b.box(a+.3,mid,F2,y(H),.6,t1-t0,W,K.wood);b.box(a+.3,mid,y(H),y(H+.035),.64,t1-t0+.04,0x7a5334,K.wood);b.box((a+.6+c)/2,t1-.17,F2,y(H),c-a-.6,.34,W,K.wood);b.box((a+.62+c)/2,t1-.17,y(H),y(H+.035),c-a-.62,.38,0x7a5334,K.wood)
    b.box(c-.025,(t0+t1-.34)/2,y(.12),y(.96),.05,t1-t0-.38,W,K.wood);for(const t of [t0+.02,t1-.36])b.box(c-.025,t,F2,y(1.0),.06,.05,0x7a5334,K.wood);b.box((a+.6+c)/2,t0+.02,y(.12),y(.96),c-a-.6,.03,W,K.wood)
    ink.hang(R.order,[a,mid+.4],[a,mid-.4],y(.5),y(.84),.006)
    // 立てて開いた品書き、札、決済の端末、店側へ向いた画面。
    for(const [u,v,g] of [[[a+.2,t1-.12],[a+.12,t1-.33],R.vegan],[[a+.12,t1-.33],[a+.2,t1-.54],R.menu]]){b.wall(u,v,y(H+.035),y(H+.335),.004,0xf5f4f0);ink.hang(g,u,v,y(H+.037),y(H+.333),.004)}
    flat(ink,R.sides,a+.2,t1-.72,.2,.267,y(H+.039),-Math.PI/2)
    b.box(a+.15,mid-.32,y(H+.035),y(H+.075),.17,.085,0x26282b,K.gloss);b.box(a+.13,mid-.32,y(H+.075),y(H+.079),.07,.06,0x8fb7c4,K.glow,.7)
    b.box(a+.4,mid-.34,y(H+.035),y(H+.05),.2,.2,0x2b2d30);b.rod([a+.4,y(H+.05),mid-.34],[a+.37,y(H+.2),mid-.34],.018,0x2b2d30,0,0,6);b.box(a+.37,mid-.34,y(H+.14),y(H+.4),.03,.38,0x2b2d30,K.gloss)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.box(a+.95+i*.24,t1-.17,y(H+.035+j*.007),y(H+.041+j*.007),.182,.252,j%2?0xf3f3ee:0x0d7668,0,0,.05*((i+j)%3-1),31);for(let i=0;i<3;i++)flat(ink,R.cover,a+.95+i*.24,t1-.17,.182,.252,y(H+.066),.05*(i%3-1)+(i?0:.02))
    b.box(c-.32,t1-.17,y(H+.035),y(H+.145),.235,.115,0xf1f2f2);fx.under((a+c)/2,F2,mid,c-a+.3,t1-t0+.3,.4)}
  // 厨房。客席側は配膳の台、暖簾、灰色の梁。奥に鍋と排気の覆い。
  {const c0=k.l+.05,c1=45.2,m=(c0+c1)/2,w=c1-c0,c=k.t+.25,g=k.t+.3
    b.box(k.l,(k.t+back)/2,F2,top,.1,back-k.t,CREAM);b.box(k.l-.055,(k.t+back)/2,F2,y(1.12),.02,back-k.t,BROWN,K.panel,.145)
    b.box(m,c,F2,y(1.02),w,.5,W,K.wood);b.box(m,c,y(1.02),y(1.06),w,.56,0x7a5334,K.wood)
    b.box((c1+east)/2,c,y(.12),y(1.02),east-c1-.04,.04,W,K.wood);for(const s of [c1+.02,east-.03])b.box(s,c,F2,y(1.06),.05,.07,0x7a5334,K.wood)
    b.box((c0+east)/2,k.t+.42,y(2.64),top,east-c0,.2,0xb4b1ab)
    p.hang(A.noren,[38.9,k.t+.25],[44.7,k.t+.25],y(1.72),y(2.24),.0);b.rod([38.6,y(2.26),k.t+.25],[45,y(2.26),k.t+.25],.016,W,K.wood,0,6);for(const s of [38.7,41.8,44.9])b.rod([s,y(2.26),k.t+.25],[s,y(2.66),k.t+.36],.008,0x3a3634,0,0,4)
    p.hang(A.moment,[41.05,g],[42.55,g],y(2.3),y(2.655),.0)
    b.quad([c0,F2,back-.012],[east,F2,back-.012],[east,y(2.3),back-.012],[c0,y(2.3),back-.012],0xe4e6e3,K.tile,.1)
    // 作業台、寸胴の鍋、麺を茹でる槽、覆い、棚、冷蔵庫。
    b.box(41.6,back-.4,y(.1),y(.85),5.6,.66,0xaeb1b2,K.metal);b.box(41.6,back-.4,y(.85),y(.88),5.7,.72,0xc4c7c8,K.metal)
    for(const [i,s] of [39.7,40.4,41.1].entries()){b.cyl(s,back-.4,y(.88),y(1.3),.24,.24,0xb9bcbd,K.metal,0,n+4,0);b.cyl(s,back-.4,y(1.24),y(1.245),.235,.235,[0xc79a62,0xe3cfa4,0x9a5a30][i],K.gloss,0,n+4,1);for(const x of [-.26,.26])b.box(s+x,back-.4,y(1.14),y(1.17),.05,.12,0x9b9e9f,K.metal)}
    b.box(42.7,back-.4,y(.88),y(1.0),1.1,.56,0xb9bcbd,K.metal);for(let i=0;i<4;i++){b.cyl(42.32+i*.25,back-.5,y(1.0),y(1.06),.075,.09,0x8b8f90,K.metal,0,8,1);b.rod([42.32+i*.25,y(1.05),back-.58],[42.32+i*.25,y(1.12),back-.78],.009,0x2b2d30,0,0,4)}
    b.box(41.3,back-.42,y(1.95),y(2.4),4.2,.8,0xa9acad,K.metal);b.box(41.3,back-.42,y(2.4),top,.6,.45,0x9b9e9f,K.metal)
    b.box(44.35,back-.2,y(1.45),y(1.48),1.5,.32,0xaeb1b2,K.metal);for(let i=0;i<5;i++)b.box(43.8+i*.28,back-.2,y(1.48),y(1.66),.2,.22,i%2?0xe9ebeb:0xb9bcbd,i%2?K.gloss:K.metal)
    b.box(45.65,back-.4,y(.08),y(1.9),.95,.72,0xb7babb,K.metal);b.box(45.65,back-.765,y(.98),y(.99),.93,.004,0x54575a);for(const h of [.6,1.3])b.box(45.3,back-.78,y(h),y(h+.22),.02,.03,0x54575a)
    for(const [i,s] of [39.1,39.4,44.2,44.5,44.8].entries())bowls(b,s,c+.06,y(1.06),4+i%2,i%2?0x23201f:0xb8322a,n);b.box(40.4,c,y(1.06),y(1.075),.42,.3,0x3a2a20,K.wood);b.box(43.3,c,y(1.06),y(1.075),.42,.3,0x3a2a20,K.wood)
    fx.under(m,F2,c-.05,w+.2,.85,.4)}
  // 窓の上段の文字と、下段の掲示。
  // 上段の赤い「ラーメン」と、その下の品書き・ソーダ・ピスタチオ・バニラ・ソフトクリームの並びは2025年7月7日の写真。
  // この組が正面のどの窓かは写真だけでは決まらず、入口の西の四枚に置く。東寄りの文字は従来の照合を残す。
  const pitch=.9,wide=p.sheet(352,62,(g,w,h)=>{box(g,0,0,w,h,'#d0303b');'ラーメン'.split('').forEach((c,i)=>text(g,c,44+i*88,h/2+1,50,'#fbf7f4',{w:900}))})
  for(let i=0;i<15;i++){const c=r-.45-i*pitch,key=['N','E','M','A','R','bowl','flag','te','e','hi','N2','E2','M2','A2','R2'][i];p.both(A.ramen[key],[c-.4,f+.03],[c+.4,f+.03],y(2.41),y(2.89),.006,.12)}
  for(const [i,k] of [[0,'bowls'],[1,'kappa'],[2,'bowls'],[6,'bowls'],[7,'kappa'],[8,'bowls'],[9,'kappa'],[10,'bowls'],[14,'bowls']]){const c=r-.45-i*pitch;p.both(A.post[k],[c-.37,f+.03],[c+.37,f+.03],y(.25),y(k==='kappa'?1.72:1.5),.006)}
  const q=r-19*pitch,tape=(s,h)=>b.box(s,f+.03,y(h),y(h+.02),.09,.018,0x4fae62)
  for(let i=0;i<4;i++){const a=q+i*pitch,k=[wide[0]+(wide[2]-wide[0])*i/4,wide[1],wide[0]+(wide[2]-wide[0])*(i+1)/4,wide[3]];p.both(k,[a+.05,f+.03],[a+.85,f+.03],y(2.38),y(2.94),.006,.12);for(const x of [.09,.81])tape(a+x,x<.5?2.37:2.93)}
  for(const [k,a,c,low,high] of [['kappa',.07,.84,.62,2.16],['soda',1.01,1.25,1.12,1.64],['pistachio',1.37,1.75,.92,1.62],['vanilla',1.9,2.32,.82,1.61],['soft',2.02,2.44,1.65,1.99]])p.both(A.post[k],[q+a,f+(k==='soft'?.045:.03)],[q+c,f+(k==='soft'?.045:.03)],y(low),y(high),.006)
  for(const [s,h] of [[.45,2.15],[.8,2.15],[.8,1.3],[1.13,1.63],[1.56,1.61]])tape(q+s,h)
  // 東の側面。入口の窓から見える二枚。
  for(const [t,k] of [[-2.0,'kappa'],[-1.2,'bowls'],[-.4,'kappa']])p.both(A.post[k],[r-.03,t-.33],[r-.03,t+.33],y(.3),y(1.95),.006)
}
