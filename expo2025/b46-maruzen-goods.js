// 東ゲート店（MARUZEN JUNKUDO）の売場の什器と商品。床の占有範囲は plan の stands と同じ値を読む。
import {F,L,R,front,stands,gondola,posts} from './b46-maruzen-plan.js'
import {kit,K} from './b46-maruzen-kit.js'
import {plush} from './b46-maruzen-print.js'
const {PI,sin,cos}=Math,TAU=2*PI,white=0xf0f1f1,base=0x1c50a8,black=0x1b1c1f,oak=0xb49a79,steel=0xc6c9ca
const rnd=i=>{const s=sin(i*91.7+2.3)*43758.5453;return s-Math.floor(s)}
export const span=n=>stands.find(s=>s[0]===n).slice(1)
// 公式の座り型のぬいぐるみ。寸法は plush の値（セキグチ 606658 の3方向）。向きは +z、高さ19cm、脚と尾を含む厚み11cm。
// level 1 は手に取れる近さの塔の外側、0 は棚の上、ケースの中、携帯。目5つと瞳、口、瘤の並び、垂れ、手足、尾の目は、どちらでも省かない。
export function toy(level,red=0xd3222c,blue=0x2456ae){
 const k=kit(true),{face,ring,crest,drip,back,mouth,eyes}=plush,w=0xf6f7f9,pupil=0x2a54b1
 k.use(K.cloth);k.ball(0,.046,0,.050,.046,.034,blue,level?7:5,level?4:3)
 for(const s of [-1,1]){
  // 脚は手前に開き、足の裏も青い。
  k.within(s*.030,.016,.028,s*.32,()=>k.ball(0,0,0,.020,.016,.030,blue,level?5:4,level?3:2))
  // 肘を下げ、両手で輪を下から支える。
  k.tube([[s*.036,.066,.004],[s*.053,.050,.012],[s*.054,.072,.017],[s*.050,.088,.017]],[.010,.0105,.0110,.004],blue,3)
 }
 // 画面の左の腕の下に小さな粒が一つ、右の腕の下は三又。
 k.ball(-.055,.034,.012,.005,.007,.005,blue,level?4:3,2);for(const [q,e]of [[.046,.029],[.053,.024],[.060,.029]])k.quad([q-.0032,.044,.0155],[q,e,.0155],[q+.0032,.044,.0155],[q,.047,.0155],blue)
 // 尾は胴の下端の中央から後ろへ出る赤い玉が一つ。後ろを向いた白い目は、裏から見て中央より左。
 k.ball(0,.0145,-.038,.0142,.0130,.014,red,level?5:4,2);k.within(.005,.0145,-.0505,PI,()=>{k.lathe(0,0,0,[[.0066,0],[0,.004]],w,level?6:5);k.lathe(0,.002,0,[[.0032,0],[0,.003]],pupil,4)},1,PI/2)
 // 輪は大きさの違う11の瘤が順につながり、右上に一段高い瘤、右下に目の無い垂れが付く。
 const p=[],r=[],n=ring.length;ring.forEach(([x,y,q],i)=>{const [a,b,c]=ring[(i+1)%n],d=Math.hypot(a-x,b-y);p.push([x,face+y,0]);r.push(q);if(d>(level?.021:.026)){p.push([(x+a)/2*.97,face+(y+b)/2*.97,0]);r.push(Math.min(q,c)*.80)}});p.push(p[0]);r.push(r[0]);k.tube(p,r,red,level?5:4)
 k.ball(crest[0],face+crest[1],0,crest[2],crest[2],crest[2],red,level?6:5,3);k.ball(drip[0],face+drip[1],.002,drip[2],drip[3],drip[2],red,4,level?3:2)
 k.ball(0,face-.001,0,back[0],back[1],.026,blue,level?8:6,level?4:3)
 const m=mouth.map(([x,y])=>[x,face+y,.0275-.0045*(x*x/.000272)-.002*(y*y/.000188)]),q=(...i)=>k.quad(...i.map(i=>m[i]),w);q(0,1,2,7);q(2,3,4,7);q(4,5,6,7)
 for(const [x,y,r,o,z]of eyes)k.within(x,face+y,z,0,()=>{k.lathe(0,0,0,[[r,0],[0,r*.62]],w,level?7:6);k.lathe(o[0],r*.40,-o[1],[[r*.50,0],[0,r*.40]],pupil,level?5:4)},1,PI/2)
 // 円すいの先でつぶれた三角を捨てる。
 const g=k.sets.solid,at=i=>g.pos.slice(3*i,3*i+3).map(v=>v.toFixed(5)).join(),ix=[];for(let i=0;i<g.ix.length;i+=3){const t=g.ix.slice(i,i+3),[a,b,c]=t.map(at);if(a!==b&&b!==c&&a!==c)ix.push(...t)}g.ix=ix
 return g
}

export function goods(k,C,mobile){
 const {use,box,beam,quad,tube,lathe,ball,card,pane,within}=k,put={big:[],small:[]}
 const g={toys:[C.row.toys,.34],bags:[C.row.bags,.24],pastel:[C.row.pastel,.32],mascots:[C.row.mascots,.30],charms:[C.row.charms,.24],packs:[C.row.packs,.24],tins:[C.row.tins,.26],cloth:[C.row.cloth,.24],shirts:[C.row.shirts,.34],caps:[C.row.caps,.25],snacks:[C.row.snacks,.28],books:[C.row.books,.26],balls:[C.row.balls,.24],flat:[C.row.flat,.18]}
 tower();islands();gondolas();walls();windows();lane();boards()
 // 棚の列の札。両面。a は縦軸まわりの向き。
 function sign(cell,u,y,v,a,w,h){
  within(u,y,v,a,()=>{use(K.paint);card(cell,[-w/2,-h/2,.006],[w/2,-h/2,.006],[w/2,h/2,.006],[-w/2,h/2,.006]);card(cell,[w/2,-h/2,-.006],[-w/2,-h/2,-.006],[-w/2,h/2,-.006],[w/2,h/2,-.006]);use(K.iron);for(const x of [-w*.28,w*.28])tube([[x,h*.44,0],[x,3.64-y,0]],.004,0x8c9093,3)})
 }
 function boards(){
  const s=C.signs
  sign(s.stuffed,-4.76,2.97,3.2,0,1.06,.87);sign(s.original,-4.9,2.90,.3,0,.98,.82);sign(s.food,-4.95,2.86,-3.5,0,.96,.80);sign(s.food,-4.95,2.86,-6.7,0,.96,.80)
  const side=PI/2;sign(s.collab,-8.45,2.80,4.1,side,1.02,.84);sign(s.variety,-8.45,2.78,1.4,side,.90,.82);sign(s.foodBlue,-8.45,2.78,-1.75,side,.90,.82);sign(s.foodBlue,-8.45,2.78,-4.7,side,.90,.82)
  sign(s.kids,-15.5,2.78,3.4,side,.96,.80);sign(s.stationery,-15.5,2.78,.4,side,.88,.80);sign(s.plain,-15.5,2.78,-2.0,side,.88,.80);sign(s.plain,-15.5,2.78,-4.7,side,.88,.80)
 }
 function tower(){
  const [a,b,c,d]=span('ぬいぐるみの塔'),x=[-5.62,-3.90],z=[2.34,4.0],q=[-5.26,-4.31],r=[2.72,3.62],h=[.57,.96,2.22]
  use(K.paint,{gloss:.12});box(x[0]+.004,x[1]-.004,F,h[0],z[0]+.004,z[1]-.004,white)
  const e=.006;card(C.flow,[x[0],.05,z[1]+e],[x[1],.05,z[1]+e],[x[1],h[0]-.01,z[1]+e],[x[0],h[0]-.01,z[1]+e]);card(C.flow,[x[1],.05,z[0]-e],[x[0],.05,z[0]-e],[x[0],h[0]-.01,z[0]-e],[x[1],h[0]-.01,z[0]-e]);card(C.flow,[x[1]+e,.05,z[1]],[x[1]+e,.05,z[0]],[x[1]+e,h[0]-.01,z[0]],[x[1]+e,h[0]-.01,z[1]]);card(C.flow,[x[0]-e,.05,z[0]],[x[0]-e,.05,z[1]],[x[0]-e,h[0]-.01,z[1]],[x[0]-e,h[0]-.01,z[0]])
  // 低い箱の枠。正面2枚、側面2枚の硝子。
  box(a,b,h[0],h[0]+.05,c,d,white);const frame=(p,o,w=.05)=>beam(p,o,w,w,white)
  for(const v of [c+.025,d-.025]){frame([a,h[1]-.03,v],[b,h[1]-.03,v],.06);for(const u of [a+.025,(a+b)/2,b-.025])frame([u,h[0],v],[u,h[1],v])}
  for(const u of [a+.025,b-.025]){frame([u,h[1]-.03,c],[u,h[1]-.03,d],.06);frame([u,h[0],(c+d)/2],[u,h[1],(c+d)/2])}
  for(const [p,o]of [[[a+.03,d-.02],[b-.03,d-.02]],[[b-.03,c+.02],[a+.03,c+.02]],[[b-.02,d-.03],[b-.02,c+.03]],[[a+.02,c+.03],[a+.02,d-.03]]])pane([p[0],h[0]+.05,p[1]],[o[0],h[0]+.05,o[1]],[o[0],h[1]-.06,o[1]],[p[0],h[1]-.06,p[1]],{indoor:1})
  // 中央の柱。白い枠の中に人形が詰まる。
  use(K.paint,{gloss:.12});for(const u of q)for(const v of r)frame([u,h[1]-.1,v],[u,h[2],v],.09);for(const y of [h[2]-.05]){for(const v of r)frame([q[0]-.045,y,v],[q[1]+.045,y,v],.1);for(const u of q)frame([u,y,r[0]],[u,y,r[1]],.1)}box(q[0],q[1],h[2]-.04,h[2],r[0],r[1],white)
  for(const [p,o]of [[[q[0],r[1]],[q[1],r[1]]],[[q[1],r[0]],[q[0],r[0]]],[[q[1],r[1]],[q[1],r[0]]],[[q[0],r[0]],[q[0],r[1]]]])pane([p[0],h[1],p[1]],[o[0],h[1],o[1]],[o[0],h[2]-.1,o[1]],[p[0],h[2]-.1,p[1]],{indoor:1})
  use(K.leaf);box(q[0]+.13,q[1]-.13,h[1]-.3,h[2]-.06,r[0]+.13,r[1]-.13,0x85647f);for(const [u,i]of [[q[0],1],[q[1],-1]])for(const [v,j]of [[r[0],1],[r[1],-1]])within(u+i*.09,0,v+j*.09,i*j>0?-PI/4:PI/4,()=>box(-.062,.062,h[1]-.1,h[2]-.06,-.004,.004,0x85647f));box(a+.14,b-.14,h[0]+.05,h[1]-.13,c+.14,d-.14,0x7c6088)
  // 奥に詰まった人形は、同じ寸法の印刷で芯の面に置く。
  for(let k=0;k<4;k++){const y=h[1]-.06+k*.31,t={span:[.17*k,.17*k+.41,0,1]},[l,m,n,o]=[q[0]+.125,q[1]-.125,r[0]+.125,r[1]-.125];card(C.row.toys,[l,y,o],[m,y,o],[m,y+.33,o],[l,y+.33,o],t);card(C.row.toys,[m,y,o],[m,y,n],[m,y+.33,n],[m,y+.33,o],t);card(C.row.toys,[m,y,n],[l,y,n],[l,y+.33,n],[m,y+.33,n],t);card(C.row.toys,[l,y,n],[l,y,o],[l,y+.33,o],[l,y+.33,n],t)}
  // roll は正面から見た傾き。柱の中は正立、逆さ、横倒しが混じり、低い箱と天板は正立（東客03 の型合わせ）。
  let i=0;const add=(u,y,v,t,s=1,roll=0,sway=.4,lie=0,to=put.big)=>{i++;to.push([u,y,v,t+(rnd(i)-.5)*.45,s*(.97+.08*rnd(i+40)),roll+(rnd(i+90)-.5)*sway,lie])},tumble=(y,n)=>{const w=rnd(y*17+n*5+3);return w<.24?(w<.12?1:-1)*PI/2:(y%2?w<.80:w<.42)?PI:0}
  // 柱の四面。
  const cols=mobile?4:5,rows=mobile?5:7
  for(let y=0;y<rows;y++)for(let n=0;n<cols;n++){const s=(n+.5+(y%2?.22:-.22))/cols,Y=h[1]-.06+y*(1.16/rows),k=mobile?1.28:1.04,z=.0615*k;add(q[0]+.06+s*(q[1]-q[0]-.12),Y,r[1]-z,0,k,tumble(y,n),.7,0,put.small);add(q[1]-z,Y,r[1]-.06-s*(r[1]-r[0]-.12),PI/2,k,tumble(y,n+7),.7,0,put.small);add(q[0]+.06+s*(q[1]-q[0]-.12),Y,r[0]+z,PI,k,tumble(y,n+13),.7,0,put.small);add(q[0]+z,Y,r[0]+.06+s*(r[1]-r[0]-.12),-PI/2,k,tumble(y,n+19),.7,0,put.small)}
  // 低い箱の内側と、上に盛られた山。
  const N=mobile?8:10,M=mobile?6:8,low=h[0]+.075
  for(let n=0;n<N;n++){const u=a+.17+(b-a-.34)*n/(N-1);add(u,low,d-.09,0,1.28,0,.4,0,put.small);add(u,low,c+.09,PI,1.28,0,.4,0,put.small)}for(let n=1;n<M-1;n++){const v=c+.17+(d-c-.34)*n/(M-1);add(b-.09,low,v,PI/2,1.28,0,.4,0,put.small);add(a+.09,low,v,-PI/2,1.28,0,.4,0,put.small)}
  // 縁の上へ盛られた山。柱へ向かって高くなる。
  for(const [o,y,s]of mobile?[[.20,.86,1.3],[.40,1.0,1.3]]:[[.18,.84,1.15],[.32,.93,1.1],[.46,1.02,1.05]]){const nu=Math.round((b-a-2*o)/(.165*s)),nv=Math.round((d-c-2*o)/(.165*s));for(let n=0;n<nu;n++){const u=a+o+(b-a-2*o)*(n+.5)/nu;add(u,y,d-o,0,s,0,1.1);add(u,y,c+o,PI,s,0,1.1)}for(let n=0;n<nv;n++){const v=c+o+(d-c-2*o)*(n+.5)/nv;add(b-o,y,v,PI/2,s,0,1.1);add(a+o,y,v,-PI/2,s,0,1.1)}}
  // 天板に並ぶ人形。
  // 正面の6体は、東客03 で測った横位置、高さの差、傾き。右の側は、頭を外へ向けて伏せている（東丸07）。左の側は写真が無く、前からの並びのまま。
  for(const [u,y,o]of [[-5.19,0,0],[-5.055,.05,-.28],[-4.885,0,0],[-4.715,.055,0],[-4.57,.01,0],[-4.415,.02,.28]])add(u,h[2]+y,r[1]-(y>.04?.12:.075),0,1,o,.1);for(let n=0;n<3;n++)add(q[1]-.09,h[2],r[1]-.23-n*.18,PI/2,1,0,.3,1);for(let n=0;n<4;n++)add(q[0]+.09,h[2],r[1]-.24-n*.18,-PI/2,1,0,.3)
 }
 // 菓子箱の山。w,d は箱の大きさ、n は段数。
 function pile(u,y,v,w,d,h,i,a=0){
  i%=C.box.length;within(u,y,v,a,()=>{use(K.paint);const s=[0,1,0,h/.30];s[3]=Math.min(1,s[3]);const o={span:s}
   card(C.stack[i],[-w/2,0,d/2],[w/2,0,d/2],[w/2,h,d/2],[-w/2,h,d/2],o);card(C.stack[i],[w/2,0,-d/2],[-w/2,0,-d/2],[-w/2,h,-d/2],[w/2,h,-d/2],o);card(C.stack[i],[w/2,0,d/2],[w/2,0,-d/2],[w/2,h,-d/2],[w/2,h,d/2],o);card(C.stack[i],[-w/2,0,-d/2],[-w/2,0,d/2],[-w/2,h,d/2],[-w/2,h,-d/2],o);card(C.box[i],[-w/2,h,d/2],[w/2,h,d/2],[w/2,h,-d/2],[-w/2,h,-d/2])})
 }
 function islands(){
  ['食品の島1','食品の島2','食品の島3'].forEach((name,j)=>{
   const [a,b,c,d]=span(name),n=3,w=(b-a)/n,top=[.60,.42,.44][j]
   for(let i=0;i<n;i++){const l=a+i*w+.02,r=a+(i+1)*w-.02;use(K.wood);box(l,r,top-.04,top,c,d,oak);for(const u of [l,r-.035])box(u,u+.035,F,top-.04,c+.03,d-.03,oak);box(l,r,.10,.13,c+.05,d-.05,oak);use(K.paint);if(j<2&&(i<2||j))pile((l+r)/2,.13,(c+d)/2,.7,(d-c)*.6,top-.20,i+j*2+1)
    // 奥の島の会計側は、丸い絵の並ぶ白い板でふさがる。東客02。
    if(j>1){box(l+.04,r-.04,F,top-.05,c+.035,c+.05,white);card(C.art[i%2?0:1],[r-.04,F+.01,c+.03],[l+.04,F+.01,c+.03],[l+.04,top-.05,c+.03],[r-.04,top-.05,c+.03],{span:[0,1,.12,1]})}}
   const cols=mobile?6:9,rows=d-c>1.2?4:3,g=(b-a-.1)/cols,z=(d-c-.08)/rows
   for(let i=0;i<cols;i++)for(let r=0;r<rows;r++){const mid=rows>3?(r===1||r===2):r===1,t=Math.floor(i/2)+j*3+(r>1?4:0);pile(a+.05+g*(i+.5),top,c+.04+z*(r+.5),g*.93,z*.90,(mid?.38:.24)+(j>1?.10:0)+.10*rnd(i*7+r*3+j*31),t)}
  })
 }
 // 棚板、値札の縁、商品の列。w の向きに並べ、手前は +z。
 function bay(w,h,levels,rows,{depth=.46,foot=.12}={}){
  use(K.paint);box(-w/2,w/2,0,foot,0,depth-.03,white);quad([-w/2,0,depth-.028],[w/2,0,depth-.028],[w/2,foot-.03,depth-.028],[-w/2,foot-.03,depth-.028],base)
  levels.forEach((y,i)=>{
   const e=i?depth-.08:depth,gap=(levels[i+1]??h)-y-.05,cell=rows[i%rows.length];use(K.paint);if(i)box(-w/2,w/2,y-.025,y,.02,e,white);use(K.paint);card(C.rail,[-w/2,y-.035,e+.004],[w/2,y-.035,e+.004],[w/2,y+.022,e+.004],[-w/2,y+.022,e+.004],{span:[0,Math.min(1,w/2.4),0,1]})
   const H=Math.min(gap,cell[1]),reps=Math.max(1,Math.round(w/(H*5)));for(const [z,t]of mobile?[[e-.05,0]]:[[e-.05,0],[e-.20,.37]])for(let n=0;n<reps;n++){const l=-w/2+.02+(w-.04)*n/reps,r=-w/2+.02+(w-.04)*(n+1)/reps,s=t?[.12,1,0,1]:[0,1,0,1];card(cell[0],[l,y+.002,z],[r,y+.002,z],[r,y+H,z],[l,y+H,z],{span:s,hex:cell[2]??0xffffff})}
   use(K.leaf);quad([-w/2,y,.05],[w/2,y,.05],[w/2,y+H*.86,.05],[-w/2,y+H*.86,.05],0xd2cecb)
  })
 }
 function gondolas(){
  const lv=[.14,.52,.88,1.22],H=1.58
  // [右の組の手前側, 奥側], [左の組の手前側, 奥側]。商品の種類は写真で見えた列に合わせる。
  const kinds={right:[[[g.pastel,g.toys,g.toys,g.charms],[g.mascots,g.toys,g.toys,g.charms]],[[g.pastel,g.mascots,g.tins,g.packs],[g.flat,g.balls,g.packs,g.packs]],[[g.snacks,g.snacks,g.tins,g.packs],[g.snacks,g.snacks,g.snacks,g.packs]],[[g.snacks,g.snacks,g.snacks,g.packs],[g.snacks,g.tins,g.snacks,g.snacks]]],
   left:[[[g.cloth,g.cloth,g.shirts,g.packs],[g.toys,g.pastel,g.toys,g.charms]],[[g.books,g.books,g.packs,g.packs],[g.flat,g.books,g.packs,g.packs]],[[g.cloth,g.shirts,g.cloth,g.packs],[g.cloth,g.cloth,g.shirts,g.packs]],[[g.flat,g.balls,g.tins,g.packs],[g.snacks,g.snacks,g.tins,g.packs]]]}
  for(const key of ['right','left'])gondola.rows.forEach((v,i)=>{
   const [a,b]=gondola[key],n=4,w=(b-a-.5)/n
   use(K.paint);box(a+.02,b-.42,F+.1,1.62,v-.012,v+.012,0xe3e5e5)
   for(let j=0;j<=n;j++)box(a+.02+j*w-.018,a+.02+j*w+.018,F,1.66,v-.03,v+.03,white)
   for(const [s,t]of [[0,0],[1,PI]])for(let j=0;j<n;j++)within(a+.02+(j+.5)*w,F,v,t,()=>bay(w-.03,H,lv,kinds[key][i][s].map((_,m,l)=>l[(m+(j>2&&m<2?1:0))%l.length]),{depth:.48}))
   // 通路側の端の棚。扇子、袋、薄い箱などが別に積まれる。
   within(b-.40,F,v,PI/2,()=>bay(.92,1.62,[.14,.46,.78,1.10,1.38],key==='right'?[[g.flat,g.cloth,g.flat,g.packs,g.charms],[g.balls,g.flat,g.packs,g.packs,g.charms],[g.snacks,g.snacks,g.tins,g.snacks,g.packs],[g.snacks,g.tins,g.snacks,g.snacks,g.packs]][i]:[g.flat,g.books,g.packs,g.packs,g.packs],{depth:.38}))
   // 手前の列の上に並ぶ淡い色の品。東丸07 で1つが10〜20画素しかなく、顔も型も読めない。無地の袋として、測った平均の色（店内の光の分を割り戻した値）だけを置く。
   if(!i&&key==='right')[0xb8b6cd,0xe1b6b8,0xbc8da5,0xddb8bf,0xa5978d,0xa5867c,0xfae8db,0xfae4d4,0xe8c9c6].forEach((q,j)=>{const u=a+.4+j*(b-a-1.2)/8,t={hex:q,span:[j*.1,j*.1+.2,.04,.94]};use(K.paint);card(C.row.bags,[u-.20,1.625,v+.07],[u+.20,1.625,v+.07],[u+.20,1.88,v+.07],[u-.20,1.88,v+.07],t);card(C.row.bags,[u+.20,1.625,v-.07],[u-.20,1.625,v-.07],[u-.20,1.88,v-.07],[u+.20,1.88,v-.07],t)})
  })
 }
 function walls(){
  // 正面左の壁。内覧08 の、上から鍵飾り、小さな人形、桃と青緑の丸い人形の並び。
  const [a,b,c]=span('正面左の壁の棚'),d=c+.63,n=10,w=(b-.38-a)/n
  use(K.paint);box(a,b-.38,F+.1,1.96,d-.03,d-.01,0xe6e8e8);for(let i=0;i<=n;i++)box(a+i*w-.02,a+i*w+.02,F,2.0,d-.08,d-.01,white);box(a,b-.36,1.92,1.96,c+.06,d-.01,white)
  for(let i=0;i<n;i++)within(a+(i+.5)*w,F,d-.03,PI,()=>bay(w-.04,1.90,[.14,.48,.84,1.16,1.44,1.70],(q=>[g.pastel,g.toys,g.toys,g.mascots,q,q])([...g.bags,[0xe2c23c,0x2a2b30,0xa99ad0,0xe2c23c][i%4]]),{depth:.58}))
  // 入口側の端。東丸07 の左端に、床から白い頭の板まで段ごとに品が並ぶ。品の種類は読めないので、色の近い列を使う。
  use(K.paint);for(const v of [c+.02,d-.02])box(b-.38,b-.01,F,1.94,v-.018,v+.018,white);box(b-.38,b,1.86,1.94,c,d,white);within(b-.37,F,(c+d)/2,PI/2,()=>bay(d-c-.06,1.84,[.13,.50,.82,1.14,1.36,1.60],[g.pastel,g.toys,g.toys,g.mascots,g.snacks,g.snacks],{depth:.36}))
  // 棚の上のぬいぐるみ。東丸07 では赤と青が全体に並び、入口寄りの u -10〜-8 だけまばら。
  for(const [i,u]of [-18.9,-18.1,-17.35,-16.6,-15.8,-15.05,-14.3,-13.5,-12.75,-12,-11.2,-10.4,-8.9,-7.7].entries())put.small.push([u,1.96,d-.28,PI+(rnd(i+7)-.5)*.6,.95+.25*rnd(i+3)])
  // 左の壁の帽子と衣料。白い網の棚。
  const s=span('左壁の衣料棚'),m=6,q=(s[3]-s[2])/m;use(K.paint);for(let i=0;i<=m;i++)box(s[0]+.02,s[0]+.08,F,2.12,s[2]+i*q-.02,s[2]+i*q+.02,white)
  for(let i=0;i<m;i++)within(s[0]+.03,F,s[2]+(i+.5)*q,PI/2,()=>bay(q-.04,2.1,[.14,.52,.90,1.28,1.66],i>2?[g.cloth,g.cloth,g.caps,g.caps,g.caps]:[g.cloth,g.shirts,g.shirts,g.cloth,g.shirts],{depth:.46}))
  // 木の陳列棚3台。硝子の箱に小さな品、下は戸。東客10。
  const z=span('左壁の木の棚');use(K.wood);for(let i=0;i<3;i++){const p=z[3]-i*1.187,r=p-1.187,x=z[0]+.02
   box(x,x+.03,F,2.2,r,p,0xa48a6c);for(const v of [p-.03,r])box(x,x+.42,F,2.2,v,v+.03,oak);for(const y of [1.02,1.30,1.60,1.90,2.17])box(x,x+(y>2?.36:.30),y,y+.025,r,p,oak);box(x,x+.45,F,.62,r+.02,p-.02,oak);box(x,x+.45,.62,.65,r,p,oak)
   use(K.iron);box(x+.451,x+.455,.08,.60,(p+r)/2-.004,(p+r)/2+.004,0x6b4c2a);use(K.paint,{glow:.12});quad([x+.032,.66,p-.03],[x+.032,.66,r+.03],[x+.032,2.15,r+.03],[x+.032,2.15,p-.03],0xc79a55)
   use(K.paint);for(let y=0;y<4;y++)for(let j=0;j<4;j++){const v=p-.17-j*.28,h=.08+.10*rnd(i*31+y*7+j),Y=[.66,1.045,1.325,1.625][y];if(rnd(i*13+y*5+j)>.18)box(x+.06,x+.20,Y,Y+h,v-.10,v+.10,[0xe9e2d2,0x2a2826,0xd8c49a,0xeceae4,0x3d5c86][Math.floor(rnd(i*3+y*11+j)*5)])}
   pane([x+.44,.66,p-.03],[x+.44,.66,r+.03],[x+.44,.96,r+.03],[x+.44,.96,p-.03],{indoor:1});use(K.wood)}
 }
 function windows(){
  // 傘の什器。黒い傘が下がる。
  {const [a,b,c,d]=span('傘の什器');use(K.iron);for(const u of [a+.03,b-.03])for(const v of [c+.03,d-.03])tube([[u,.05,v],[u,1.42,v]],.014,0x7f8386,5);for(const y of [.12,.80,1.42]){for(const v of [c+.03,d-.03])tube([[a+.03,y,v],[b-.03,y,v]],.011,0x7f8386,5);for(const u of [a+.03,b-.03])tube([[u,y,c+.03],[u,y,d-.03]],.011,0x7f8386,5)}
   use(K.cloth);for(const y of [1.36,.74])for(let i=0;i<(mobile?5:8);i++)for(const u of [a+.10,(a+b)/2,b-.10]){const v=c+.08+i*(d-c-.16)/(mobile?4:7);tube([[u,y,v],[u,y-.12,v],[u,y-.50,v],[u,y-.58,v]],[.010,.030,.024,.006],i%3?0x23262e:0x2b3b5c,5)}}
  // 木の壁の4枚の作品と、台の上のTシャツ、手提げ、扇子。東客06、大日本印刷06。
  {const [a,b,c,d]=span('木の壁と展示台'),x=-1.52,w=(d-c)
   use(K.wood);box(x,x+.05,F,3.24,c,d,oak);box(a,x,F,.38,c,d-.02,oak);box(a+.12,x,.72,.76,c+.02,d-.04,oak);for(const v of [c+.03,c+w/2,d-.07])box(a+.35,x,.40,.72,v,v+.03,oak);box(a+.3,x,1.18,1.21,c+w*.60,d-.05,oak)
   use(K.iron,{gloss:.3});box(x-.05,x,1.96,3.12,c+.22,d-.22,0x15161a);use(K.paint,{gloss:.12});const z=(w-.56)/4;for(let i=0;i<4;i++){const l=c+.28+i*z+.02,r=c+.28+(i+1)*z-.02;card(C.gold,[x-.054,2.02,l],[x-.054,2.02,r],[x-.054,3.06,r],[x-.054,3.06,l])}
   use(K.paint);card(C.note,[x-.006,1.66,c+.18],[x-.006,1.66,c+.62],[x-.006,1.86,c+.62],[x-.006,1.86,c+.18])
   // 入口側に立てた板、中央の白いTシャツ、奥側に小物。
   for(let i=0;i<4;i++)box(x-.34+.02*i,x-.30+.02*i,1.21,1.84,d-.24-i*.26,d-.10-i*.26,i%2?0xe9e7e0:0xeff0ef)
   // 板の裏は、木の壁との30cmの隙間を向いて陰になる。大日本印刷01 で、側面の戸ごしに見える裏は暗い。
   for(let i=0;i<4;i++){const u=x-.297+.02*i,p=d-.24-i*.26;quad([u,1.21,p+.14],[u,1.21,p],[u,1.84,p],[u,1.84,p+.14],0x6e6a64,{n:[1,0,0]})}
   use(K.cloth);const m=c+w*.46;quad([x-.20,.98,m-.24],[x-.20,.98,m+.24],[x-.16,1.62,m+.22],[x-.16,1.62,m-.22],0xeeefee);for(const s of [-1,1])quad([x-.17,1.60,m+s*.20],[x-.18,1.34,m+s*.36],[x-.18,1.28,m+s*.24],[x-.17,1.40,m+s*.20],0xe6e8e7);quad([x-.206,1.12,m-.13],[x-.206,1.12,m+.13],[x-.186,1.44,m+.13],[x-.186,1.44,m-.13],0x6c6e70);use(K.iron);tube([[x-.10,1.74,m],[x-.17,1.68,m],[x-.17,1.62,m]],.006,0x9a7a45,4)
   use(K.paint);const show=(cell,y,z0,z1,u,h)=>card(cell,[u,y,z0],[u,y,z1],[u,y+h,z1],[u,y+h,z0]);show(C.row.flat,.385,c+.05,c+w/2,a+.08,.18);show(C.row.flat,.385,c+w/2,d-.08,a+.08,.18);show(C.row.cloth,.765,c+w*.60,d-.10,a+.24,.17);show(C.row.books,.765,c+.10,c+w*.30,x-.10,.24);for(const y of [1.28,1.50])show(C.row.packs,y,c+.12,c+w*.36,x-.05,.19)
   use(K.leaf);quad([a+.14,.385,c+.05],[a+.14,.385,d-.08],[x-.02,.56,d-.08],[x-.02,.56,c+.05],0xe0ddd2)}
  // 白い網の棚。だるま風の丸い品と、平たい袋。
  for(const [name,n]of [['網の棚1',4],['網の棚2',1]]){const [a,b,c,d]=span(name),w=(d-c)/n
   for(let i=0;i<n;i++)within(b-.02,F,c+(i+.5)*w,-PI/2,()=>bay(w-.05,1.5,[.14,.50,.82,1.14],i%2?[g.flat,g.flat,g.packs,g.charms]:[g.balls,g.balls,g.balls,g.packs],{depth:.74}))
   use(K.paint);for(let i=0;i<=n;i++)for(const u of [a+.12,b-.03])tube([[u,F,c+i*w],[u,1.56,c+i*w]],.014,white,5);for(let y=.3;y<1.5;y+=mobile?.24:.12)tube([[b-.02,y,c],[b-.02,y,d]],.004,0xdadcdc,3)
   use(K.iron);for(const v of [c+.08,d-.08])for(const u of [a+.1,b-.1])ball(u,F+.03,v,.03,.03,.02,0x24407e,6,4)}
  // 白い端末2台。用途は写真から決められないため、外形だけ。
  {const [a,b,c,d]=span('白い端末');use(K.paint,{gloss:.1});for(const v of [c+.02,c+.37]){box(a+.05,b-.04,F,1.05,v,v+.30,0xe9ebec);use(K.iron,{gloss:.3});quad([a+.045,.72,v+.04],[a+.045,.72,v+.26],[a+.045,.98,v+.26],[a+.045,.98,v+.04],0x33373b);use(K.paint,{gloss:.1})}}
  // 赤い菓子の什器。
  {const [a,b,c,d]=span('菓子の什器');const red=0xb3232c,m=(a+b)/2,w=b-a-.06;use(K.paint);for(const u of [a+.03,b-.03,m])for(const v of [c+.04,d-.03])if(u!==m||v>c+.1)box(u-.014,u+.014,.10,1.80,v-.014,v+.014,red);for(const y of [.12,1.78])for(const v of [c+.04,d-.03])box(a+.03,b-.03,y-.018,y+.018,v-.014,v+.014,red);box(a+.03,b-.03,.10,.13,c+.04,d-.03,red);box(a+.02,b-.02,1.80,2.02,d-.05,d-.02,red);box(a+.08,b-.08,1.84,1.98,d-.02,d-.016,0xe9ebec)
   for(let i=0;i<9;i++){const y=.20+i*.175;use(K.paint);box(a+.05,b-.05,y-.012,y,c+.06,d-.05,0xd9dbdc);for(const s of [0,1]){const l=a+.05+s*w/2,r=l+w/2-.02;card(C.row.snacks,[l,y,d-.06],[r,y,d-.06],[r,y+.13,d-.06],[l,y+.13,d-.06],{span:[s*.4,s*.4+.35,0,1]});card(C.row.snacks,[r,y,c+.07],[l,y,c+.07],[l,y+.13,c+.07],[r,y+.13,c+.07],{span:[s*.4,s*.4+.35,0,1]})}}
   use(K.iron);for(const u of [a+.06,b-.06])for(const v of [c+.07,d-.07])ball(u,F+.03,v,.03,.03,.02,0x55595c,6,4)}
  // 入口の右の買い物かご。白い台に青いかごが重なる。
  {const [a,b,c,d]=span('買い物かごの台');use(K.paint);box(a+.02,b-.02,.62,.65,c+.02,d-.02,white);for(const u of [a+.05,b-.05])for(const v of [c+.05,d-.05])tube([[u,F,v],[u,.62,v]],.016,0xd9dbdc,5);use(K.cloth);for(const u of [a+.29,b-.29])for(let i=0;i<4;i++){const y=.08+i*.075;box(u-.22+i*.004,u+.22-i*.004,y,y+.05,c+.17,d-.17,0x2f8fc6)}use(K.paint);box(a+.12,a+.45,.65,.86,c+.18,d-.2,0xe4e7e8)}
 }
 function lane(){
  // 白い収納台3連と、背の「おおきに」の板。東客09。戸は出口側を向く。
  {const [a,b,c,d]=span('白い収納台'),n=3,w=(d-c)/n;use(K.paint,{gloss:.08});box(a+.02,b,F+.05,.92,c+.01,d-.01,0xedeeee);box(a,b+.02,.92,.955,c,d,0xf2f3f3);use(K.iron);for(let i=0;i<=n*2;i++)box(b+.001,b+.004,.10,.90,c+i*w/2-.004,c+i*w/2+.004,0xa3a6a8);for(let i=0;i<n;i++)for(const s of [-.05,.05])box(b+.001,b+.014,.78,.80,c+(i+.5)*w+s-.012,c+(i+.5)*w+s+.012,0x6f7376)
   use(K.paint);for(let i=0;i<n;i++){const l=c+i*w+.03,r=c+(i+1)*w-.03;box(a+.02,a+.045,.955,1.52,l,r,0xe9ebeb);card(C.thanks,[a+.05,.985,r-.02],[a+.05,.985,l+.02],[a+.05,1.49,l+.02],[a+.05,1.49,r-.02])}
   // 売場側の面は写真に写っていないので、無地の白い板のまま。
  }
  // 現金チャージ機。
  {const [a,b,c,d]=span('現金チャージ機');use(K.paint,{gloss:.12});box(a+.05,b-.06,F,.86,c+.04,d-.04,0xeceeef);box(a+.05,b-.03,.86,1.36,c+.04,d-.04,0x1f63b4);quad([a+.05,1.36,d-.04],[b-.03,1.36,d-.04],[b-.12,1.58,d-.04],[a+.05,1.58,d-.04],0xe9ebec);quad([b-.12,1.58,c+.04],[b-.03,1.36,c+.04],[a+.05,1.36,c+.04],[a+.05,1.58,c+.04],0xe9ebec);quad([a+.05,1.58,d-.04],[b-.12,1.58,d-.04],[b-.12,1.58,c+.04],[a+.05,1.58,c+.04],0xe9ebec)
   card(C.charge,[b-.026,.60,d-.05],[b-.026,.60,c+.05],[b-.026,1.37,c+.05],[b-.026,1.37,d-.05],{span:[0,1,0,.78]});card(C.charge,[b-.026,1.37,d-.05],[b-.026,1.37,c+.05],[b-.116,1.585,c+.05],[b-.116,1.585,d-.05],{span:[0,1,.78,1]})}
  // 赤と白の機械の列。カプセル玩具とみられる。面は会計側へ傾く。
  {const [a,b,c,d]=span('玩具のカプセル機'),n=11,w=(b-a)/n;for(let i=0;i<n;i++){const l=a+i*w+.02,r=l+w-.04;use(K.paint,{gloss:.1});quad([l,F,c+.02],[r,F,c+.02],[r,1.42,c+.36],[l,1.42,c+.36],0xc0262e);quad([r,F,d-.02],[l,F,d-.02],[l,1.42,d-.20],[r,1.42,d-.20],0xe6e8e8);for(const u of [l,r])quad([u,F,c+.02],[u,F,d-.02],[u,1.42,d-.20],[u,1.42,c+.36],0xb3232b);box(l,r,1.42,1.45,c+.34,d-.18,0xeceded)
    const f=t=>c+.012+.34*t;for(const [y,h]of [[.06,.72],[.74,1.40]])card(C.capsule,[r-.01,y,f(y/1.42)],[l+.01,y,f(y/1.42)],[l+.01,h,f(h/1.42)],[r-.01,h,f(h/1.42)])
    if(!(i%(mobile?2:1)))put.small.push([(l+r)/2,1.45,d-.36,PI+(rnd(i+60)-.5)*.5,1.4])}}
  // 低い冷ケースとみられる台。東丸07 の奥。中身は判別できない。
  {const [a,b,c,d]=span('低い冷ケース');use(K.paint,{gloss:.08});box(a,b,F,.72,c,d,0xd9cfb9);box(a-.01,b+.01,.72,.76,c-.01,d+.01,0xe9e6dd);use(K.leaf);box(a+.06,b-.06,.76,.78,c+.06,d-.06,0x8f8c86);pane([a+.02,.76,d],[b-.02,.76,d],[b-.02,.92,d-.05],[a+.02,.92,d-.05],{indoor:1});pane([b-.02,.76,c],[a+.02,.76,c],[a+.02,.92,c+.05],[b-.02,.92,c+.05],{indoor:1})}
 }
 return put
}
