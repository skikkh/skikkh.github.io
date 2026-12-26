// とんかつ乃ぐち。木枠の硝子建具の左を回り、正面と平行な八席のカウンターへ着く。厨房は白い腰壁の奥。
// 寸法は会期写真3枚(店内の左端・右端の席・中央)の遠近を同時に解いた値。手前の物販と建具の右端だけは扉越しの写真からの推定。
import {K,M,circle,lighting,random,rounded} from './hall-b37-0-kit.js'
import {FLOOR as F} from './hall-b37-0-plan.js'
import {track} from './hall-b37-0-props.js'
import {room} from './hall-b37-0-shell.js'
const {sin,cos,PI,ceil,hypot}=Math
const H=3.6,BACK=8.16,DESK=.97,SEATS=[-2.75,-1.95,-1.15,-.35,.45,1.25,2.05,2.85]
const steel=M(0xb1b2b2,K.steel),black=M(0x141416,K.steel),white=M(0xf3f1ec),paper=M(0xf4f2ee),wall=M(0xe8e3d8,K.hide)
const joint=M(0xa9682f,K.wood,.4),dark=M(0x231b17,K.gloss),glaze=c=>M(c,K.gloss)

export function noguchi({B,C,mobile,p}){
 const {l,r}=p,n=mobile?9:14,lamp=lighting({ambient:[.43,.41,.375],lamps:[...[-2.8,-1.4,0,1.4,2.8].map(s=>[s,2.5,5.15,.50,.37,.22,1.3,.30]),...[-2.5,-.4,1.3,2.9].map(s=>[s,3.25,7.1,.27,.25,.215,1.9]),
  [-1.35,2.1,1.5,.26,.17,.08,1],[.75,2.1,1.5,.26,.17,.08,1],[0,3.2,3.6,.17,.155,.13,2]],window:[[0,1.7,-.2,2.6,.55]]})
 for(const q of [B,C])q.place(p.c,lamp)
 const deep=9.5
 room(B,p,{deep,top:H,floor:M(0x9b9a95,K.slab),left:wall,right:wall})
 for(const s of [-1.1,-.03])B.flat(s-.006,s+.006,.06,6.2,F+.002,1,M(0x3f3e3c),{cell:2})
 // 客席の上は配管の見える暗い天井、厨房の上は白い板張り。
 B.flat(l,r,0,5.95,H,-1,M(0x2c2826));B.flat(l,r,5.95,deep,3.56,-1,M(0xe3e0d8,K.hide));B.face(5.95,l,r,3.50,H,-1,M(0xcfcbc2))
 const foil=M(0xd4d1ca,K.foil);for(const [a,b,v,q] of [[l,r,.95,.15],[l,r,3.35,.12]])B.tube([a,3.40,v],[b,3.40,v],q,foil,10);B.tube([1.7,3.38,.95],[1.7,3.38,3.35],.11,foil,10)
 for(const v of [2.1,4.4])B.box(l,r,3.46,3.58,v-.04,v+.04,M(0x5b544c),{cell:2})
 screen(B,C)
 // 琥珀色の硝子の吊り灯。
 for(const s of [-1.35,.75]){B.tube([s,2.30,1.5],[s,H,1.5],.005,black,4);B.lathe([s,2.26,1.5],[[.028,0],[.028,.05],[.006,.06]],black,8);B.ball([s,2.20,1.5],.05,M([1.35,.86,.36],K.glow,1.35),8);C.ball([s,2.19,1.5],.088,M([1,.52,.14],4,.42),n)}
 front(B,mobile)
 // カウンター。両縁に樹皮を残した一枚板。
 const edge=(v,a,b)=>s=>v+.014*sin(s*1.7+a)+.005*sin(s*4.3+b)
 plank(B,-3.38,3.14,edge(4.80,.5,1),edge(5.50,2,.3),DESK-.095,DESK,{core:0xb56d38,sap:0xdba962,bark:0x46322a,tone:.35})
 for(const s of [-3.1,-1.55,.05,1.65,2.98]){B.box(s-.035,s+.035,F,DESK-.095,4.98,5.34,dark,{cell:.6});B.box(s-.05,s+.05,F,F+.02,4.94,5.38,dark)}
 for(const s of SEATS)highChair(B,s,4.60,mobile)
 for(const [i,s] of SEATS.entries())meal(B,C,s,5.03,mobile?7:14,i)
 for(const s of [-2.35,-.75,.85,2.45])jug(B,C,s,5.36,n)
 // 黒い筒形の灯具を並べた二本の路と、奥の壁を照らす路。
 for(const v of [4.92,5.45]){track(B,-2.9,3.1,v,v,2.72,mobile?6:9,[.1,v<5?.5:-.3]);for(const s of [-2.6,0,2.8])B.tube([s,2.75,v],[s,H,v],.006,black,4)}
 track(B,-.7,2.9,7.55,7.55,3.50,mobile?3:5,[0,.8])
 kitchen(B,C,l,r,n,mobile)
}
// 樹皮つきの板。縁の線 front・back は s の関数。上面は芯から辺材へ色を移す。
function plank(B,s0,s1,front,back,y0,y1,{core,sap,bark,tone=.4,step=.2}){
 const c=M(core).c,w=M(sap).c,rows=[0,.07,.16,.5,.84,.93,1],mix=[1,.8,.12,0,.12,.8,1],n=ceil((s1-s0)/step),at=i=>s0+(s1-s0)*i/n
 const grid=(m,row)=>{const k=[];for(let i=0;i<=n;i++)k.push(row(at(i)));for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){B.tri(k[i][j],k[i+1][j],k[i+1][j+1]);B.tri(k[i][j],k[i+1][j+1],k[i][j+1])}}
 grid(rows.length,s=>{const a=front(s),b=back(s);return rows.map((t,j)=>B.v([s,y1,a+(b-a)*t],[0,1,0],[s,a+(b-a)*t],{c:c.map((q,k)=>q+(w[k]-q)*mix[j]),k:K.wood,p:tone}))})
 const rough=M(bark,K.wood,tone),rim=M(sap,K.wood,tone),h=y1-y0
 for(const [f,d] of [[front,-1],[back,1]])grid(4,s=>{const v=f(s),e=.012*sin(s*9.1+d);return [[0,0,.5,rim],[.25,.012,.1,rough],[.7,.022+e,-.1,rough],[1,-.02,-.6,rough]].map(([t,o,y,m])=>B.v([s,y1-h*t,v+d*o],[0,y/hypot(y,1),d/hypot(y,1)],[s,y1-h*t],m))})
 grid(2,s=>[front(s)+.02,back(s)-.02].map(v=>B.v([s,y0,v],[0,-1,0],[s,v],rough)))
 for(const [s,d] of [[s0,-1],[s1,1]])B.quad([[s,y0,front(s)],[s,y0,back(s)],[s,y1,back(s)],[s,y1,front(s)]],[d,0,0],[[0,0],[back(s)-front(s),0],[back(s)-front(s),h],[0,h]],M(sap,K.wood,tone))
}
// 古い木枠の硝子戸を柱の間へ立てた仕切り。下は床から浮き、左端だけが通路。
function screen(B,C){
 const v=2.70,posts=[-2.23,-1.31,-.39,.53,1.45,2.37]
 for(const s of posts){B.box(s-.033,s+.033,F+.03,H,v-.035,v+.035,joint,{cell:.7});B.box(s-.045,s+.045,F,F+.035,v-.045,v+.045,M(0xd8d5cc))}
 for(let i=0;i<posts.length-1;i++){
  const a=posts[i]+.034,b=posts[i+1]-.034,m=M(i%2?0x9c5f2b:0xa56630,K.wood,.2+i*.13)
  for(const [e,f] of [[a,a+.075],[b-.075,b]])B.box(e,f,.245,2.285,v-.018,v+.018,m,{cell:.7})
  B.box(a+.075,b-.075,.245,.405,v-.018,v+.018,m,{cell:.7});B.box(a+.075,b-.075,2.165,2.285,v-.018,v+.018,m,{cell:.7})
  C.face(v,a+.075,b-.075,.405,2.165,-1,M([.80,.86,.84],3,.05),{cell:1})
 }
 B.box(posts[0],posts.at(-1),2.35,2.42,v-.03,v+.03,joint,{cell:.8})
 // 中央の柱の木札。墨の文字は読み取れないため書かない。
 B.box(-.485,-.295,1.245,1.655,v-.062,v-.037,M(0x8d5f38,K.wood,.7),{grain:1})
}
// 建具の手前。左の窓辺の折畳み棚と、右の窓辺の物販。品物は形と色だけ。
function front(B,mobile){
 const pine=M(0xc79a62,K.wood,.5)
 for(const [y,a,b] of [[.82,-2.74,-2.02],[.42,-2.70,-2.06]])B.box(a,b,y,y+.022,.32,.70,pine,{cell:.6})
 for(const s of [-2.70,-2.06])for(const e of [-1,1])B.tube([s,F,.51-e*.18],[s,.82,.51+e*.16],.013,pine,5)
 B.box(-2.76,-2.0,.843,.85,.30,.72,M(0xd9d5cb,K.woven));B.box(-2.76,-2.0,.70,.848,.296,.301,M(0xd9d5cb,K.woven))
 for(const [s,y,w,h,c] of [[-2.55,.85,.15,.13,0xb84a40],[-2.28,.85,.13,.10,0xe5dfd2],[-2.52,.442,.18,.14,0xa9727c],[-2.26,.442,.16,.12,0x68805c]])B.box(s-w/2,s+w/2,y,y+h,.42,.60,M(c,K.hide))
 // 硝子の足元の白い案内板二枚。店名の図柄は写さない。
 for(const [a,b] of [[.96,1.70],[1.79,2.52]])B.box(a,b,.07,.64,.045,.055,white,{cell:1})
 B.box(2.05,3.40,F,.80,.95,1.50,M(0xb08a5e,K.hide),{cell:.6});B.box(2.02,3.43,.80,.83,.92,1.53,pine,{cell:.7})
 B.block([2.42,1.03,1.24],[.30,.21,.02],dark,{pitch:.3});B.box(2.32,2.52,.83,.86,1.16,1.36,white);B.tube([2.42,.86,1.27],[2.42,.98,1.26],.018,white,6)
 for(const [s,w,h,c] of [[2.80,.22,.16,0xcbb089],[3.10,.26,.22,0xb8925f]])B.box(s-w/2,s+w/2,.83,.83+h,1.08,1.36,M(c,K.hide))
 // 掛け具の板。建具の右端から北の壁まで。
 B.box(2.41,3.50,.30,2.05,2.69,2.71,M(0xd9cdb6),{cell:.6});B.box(2.41,3.50,.98,1.0,2.52,2.69,pine);for(const s of [2.44,3.46])B.box(s-.02,s+.02,F,2.05,2.71,2.75,pine)
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){const s=2.54+i*.205,y=1.24+j*.36;B.tube([s,y+.235,2.69],[s,y+.235,2.62],.004,steel,4);B.box(s-.065,s+.065,y,y+.22,2.63,2.655,M([0xe9e5db,0x8f3f45,0x34363b][(i+j)%3],K.hide))}
 for(let i=0;i<(mobile?4:6);i++)B.lathe([2.54+i*.17,1.0,2.60],[[.04,0],[.045,.05],[.03,.075],[0,.078]],glaze(i%2?0x2a2b2e:0xb9b4a8),8)
}
// 高椅子。鋲で縁取った革張りの背と座、濃い木の脚。人は奥(+v)を向く。
function highChair(B,s,v,mobile){
 const hide=glaze(0x51463a),outer=glaze(0x5b5648),h=.68,q=.225
 B.slab(rounded(s-q,s+q,v-.20,v+.21,.05,2),h-.105,h-.03,hide);B.slab(rounded(s-q+.018,s+q-.018,v-.182,v+.192,.045,2),h-.03,h,hide)
 B.box(s-.20,s+.20,h-.145,h-.105,v-.18,v+.19,dark)
 for(const e of [-1,1]){
  B.tube([s+e*.195,h-.11,v+.175],[s+e*.20,F,v+.20],.019,dark,4);B.path([[s+e*.20,F,v-.225],[s+e*.195,h-.11,v-.17],[s+e*.19,h+.10,v-.20]],.019,dark,4)
  B.tube([s+e*.20,F+.24,v-.205],[s+e*.20,F+.24,v+.19],.013,dark,4)
 }
 B.tube([s-.20,F+.20,v+.193],[s+.20,F+.20,v+.193],.014,dark,4);B.tube([s-.20,F+.32,v-.203],[s+.20,F+.32,v-.203],.013,dark,4)
 const y=h+.225,b=v-.222,lean=.13;B.block([s,y,b],[.44,.34,.058],outer,{pitch:-lean});B.block([s,y,b+.030],[.40,.30,.02],hide,{pitch:-lean})
 const stud=M(0x9b8a66,K.steel),k=mobile?6:10,dot=(a,c)=>{const z=b-.0315-c*lean,e=.0055;B.quad([[s+a-e,y+c-e,z],[s+a+e,y+c-e,z],[s+a+e,y+c+e,z],[s+a-e,y+c+e,z]],[0,.13,-.99],[[0,0],[.01,0],[.01,.01],[0,.01]],stud)}
 for(let i=0;i<=k;i++){dot(-.203+.406*i/k,.153);if(i<k)for(const e of [-1,1])dot(e*.203,-.153+.306*i/k)}
}
// 一人分の配膳。盆の印刷、品書きの文字、敷紙の図柄は写さない。
function meal(B,C,s,v,n,i){
 const y=DESK,disc=(a,b,r,h,c)=>B.slab(circle([s+a,v+b],r,n),null,y+h,glaze(c)),dish=(a,b,r,h,c,foot=.55)=>B.lathe([s+a,y+.012,v+b],[[r*foot,0],[r,h],[r*.93,h],[r*.5,h*.45],[0,h*.4]],glaze(c),n)
 B.slab(rounded(s-.21,s+.21,v-.15,v+.15,.04,2),y+.001,y+.014,glaze(0xeae1ca));B.slab(rounded(s-.196,s+.196,v-.136,v+.136,.03,2),null,y+.0148,glaze(0xddd3b8))
 dish(-.105,-.005,.078,.016,0xb3a486,.6);disc(-.105,-.005,.034,.0215,0x869670)
 dish(.035,-.035,.068,.012,0x5b5047,.8);disc(.035,-.035,.024,.0195,0xe9e6df)
 dish(-.035,.092,.036,.014,0xf0eee8);B.ball([s-.035,y+.021,v+.092],.011,glaze(0xe2b325),6,.6)
 dish(.048,.092,.040,.016,0xf0eee8);disc(.048,.092,.028,.0225,0x23120d)
 dish(.135,.005,.056,.034,0xe6e0d2,.45);disc(.135,.005,.040,.034,0x4a2417)
 B.lathe([s+.145,y+.014,v+.098],[[.028,0],[.041,.092]],M(0x333f3d,K.woven),n);B.lathe([s+.145,y+.014,v+.098],[[.042,.092],[.038,.092],[.027,.006],[0,.006]],white,n)
 for(const e of [0,1])B.box(s-.12,s+.10,y+.016,y+.022,v-.112+e*.009,v-.106+e*.009,M(0xd8b684,K.wood,.6),{cell:9});B.box(s-.03,s-.005,y+.0155,y+.0232,v-.114,v-.095,white,{cell:9})
 B.flat(s-.365,s-.235,v-.10,v+.09,y+.002,1,paper);if(i%2)B.flat(s+.08,s+.20,v+.17,v+.24,y+.002,1,paper)
 // 茶のグラス。
 C.lathe([s+.275,y+.001,v+.055],[[.026,0],[.034,.145]],M([.90,.93,.92],2,.16),n);C.lathe([s+.275,y+.006,v+.055],[[0,0],[.025,0],[.032,.115],[0,.115]],M([.24,.065,.016],4,.84),n);B.tube([s+.272,y+.02,v+.05],[s+.225,y+.20,v+.075],.003,black,4)
}
// 二人に一つの水差し、敷いた布、調味料の瓶、立て札。
function jug(B,C,s,v,n){
 const y=DESK,o=[s,y+.017,v];B.box(s-.095,s+.095,y,y+.017,v-.075,v+.075,M(0xefece5,K.woven))
 C.lathe(o,[[0,.002],[.052,.002],[.064,.20]],M([.17,.17,.18],4,.84),n);B.lathe(o,[[.069,.195],[.069,.212],[.060,.222],[0,.226]],glaze(0x35363a),n)
 const g=glaze(0x3d3e42);B.path([[s-.058,y+.20,v-.012],[s-.112,y+.19,v-.028],[s-.108,y+.09,v-.028],[s-.054,y+.05,v-.012]],.009,g,5)
 B.lathe([s-.17,y,v+.02],[[.019,0],[.019,.062]],glaze(0xd99a2a),8);B.lathe([s-.17,y+.062,v+.02],[[.020,0],[.020,.022],[0,.023]],glaze(0xb4622a),8)
 B.block([s-.27,y+.05,v+.03],[.13,.095,.003],paper,{pitch:.14,yaw:.12})
}
function kitchen(B,C,l,r,n,mobile){
 const v=6.29,a=-3.31,b=2.77,plaster=M(0xeae9e4),shade=M(0xc3c2be),oak=M(0x5d3c27,K.wood,.3)
 // 鏝の跡を斜めに残した白い腰壁。跡は低い稜線で、灯りの向きで濃淡が出る。
 B.face(v,a,b,F,1.02,-1,plaster,{cell:.3});B.face(v+.17,a,b,F,1.02,1,plaster,{cell:1});B.box(b-.045,b+.005,F,1.02,v-.012,v+.42,oak,{cell:.5,grain:1})
 const R=random(613),m=mobile?17:34,seg=mobile?4:6
 for(let i=0;i<m;i++){
  const s0=a-1.15+(b-a+1.05)*i/m+.06*R(),lift=.06+.12*R(),run=1.15+.35*R(),f=t=>[s0+run*(t+.18*sin(PI*t)),.06+.94*t-lift*sin(PI*t)]
  for(let j=0;j<seg;j++){const p=f(j/seg),q=f((j+1)/seg);if(p[0]<a+.01||q[0]>b-.06||q[1]>1.015)continue
   const d=hypot(q[0]-p[0],q[1]-p[1]),x=-(q[1]-p[1])/d,z=(q[0]-p[0])/d,at=(e,w,o)=>[e[0]+x*w,e[1]+z*w,v-o],strip=(w0,o0,w1,o1,N)=>B.quad([at(p,w0,o0),at(q,w0,o0),at(q,w1,o1),at(p,w1,o1)],N,[[0,0],[d,0],[d,.02],[0,.02]],w0?plaster:shade)
   strip(.014,.001,0,.009,[x*.7,z*.7,-.7]);strip(0,.009,-.007,.001,[-x*.85,-z*.85,-.5])}
 }
 plank(B,-3.42,b+.01,s=>v-.025+.008*sin(s*4),()=>v+.44,1.02,1.07,{core:0x6a452c,sap:0x7d5433,bark:0x3f2a1e,tone:.6,step:.4})
 // 腰壁の上の厚い板と、器、白い小箱、黒い板。
 plank(B,-2.45,-1.24,s=>v+.02+.012*sin(s*6),s=>v+.33+.014*sin(s*5),1.072,1.125,{core:0xc78a4c,sap:0xdcb274,bark:0xb98a50,tone:.2,step:.3})
 plank(B,-.40,2.18,s=>v+.01+.016*sin(s*3.4),s=>v+.32+.02*sin(s*4.1),1.072,1.13,{core:0xc99257,sap:0xdfb87e,bark:0xb0824c,tone:.8,step:.3})
 B.block([.25,1.147,v+.17],[.72,.03,.22],M(0xb79c80,K.hide),{yaw:.05})
 for(const s of [-1.12,-.93,-.74])B.box(s-.075,s+.075,1.071,1.105,v+.04,v+.15,glaze(0xeeece6))
 B.box(-.86,-.45,1.071,1.079,v+.20,v+.32,black);B.box(-.88,-.48,1.071,1.095,v+.30,v+.41,M(0xdcc489,K.brush))
 // 会計の端末。画面は無地。
 B.block([-3.08,1.29,v+.22],[.36,.25,.025],black,{pitch:-.30,yaw:-.12});B.box(-3.17,-2.99,1.07,1.10,v+.14,v+.36,black);B.tube([-3.08,1.10,v+.26],[-3.08,1.22,v+.25],.022,black,6)
 B.block([-2.66,1.105,v+.13],[.13,.05,.19],black,{pitch:-.12});B.block([-2.66,1.135,v+.14],[.085,.004,.08],M([.25,.55,.85],K.glow,.8),{pitch:-.12})
 B.lathe([-2.84,1.07,v+.08],[[.032,0],[.040,.10]],glaze(0xeceae5),10);for(let i=0;i<4;i++)B.tube([-2.85+i*.008,1.10,v+.08],[-2.88+i*.026,1.24+.012*(i%3),v+.075],.005,M([0x2b2c30,0xd88a9a,0xe8e6e0,0x40434a][i]),4)
 // 奥の白壁。左端は奥の厨房への口、右端は暖簾の口。どちらも客は入らない。
 const d0=2.54,d1=3.41,top=2.94,left=-3.05
 B.face(BACK,left,d0,F,3.56,-1,wall,{cell:.45});B.face(BACK,d0,r,top,3.56,-1,wall);B.face(BACK,d1,r,F,top,-1,wall);B.face(BACK,l,left,2.6,3.56,-1,wall)
 B.side(left,F,2.6,BACK,BACK+.12,-1,wall);for(const [s,e] of [[d0,1],[d1,-1]])B.side(s,F,top,BACK,BACK+.12,e,M(0xb9b4a8))
 B.face(9.5,l,r,F,3.56,-1,M(0xb6a88f));B.side(-1.6,F,3.56,BACK+.12,9.5,-1,M(0xcfc6b4));B.side(1.9,F,3.56,BACK+.12,9.5,1,M(0x8f8a80))
 B.box(d0,d1,F,.13,BACK-.02,BACK+.14,M(0x6b6862,K.slab))
 // 濃紺の暖簾。二枚の布の縦の襞。
 const navy=M(0x1b2132,K.woven),k=mobile?8:14;B.tube([d0,2.90,BACK+.04],[d1,2.90,BACK+.04],.012,steel,6)
 for(const [e,f] of [[d0+.03,2.965],[2.985,d1-.02]])for(let i=0;i<k;i++){const s=j=>e+(f-e)*j/k,z=j=>BACK+.045+.014*(j%2?1:-1),g=.028/((f-e)/k)*(i%2?1:-1),q=hypot(g,1);B.quad([[s(i),.72,z(i)],[s(i+1),.72,z(i+1)],[s(i+1),2.90,z(i+1)],[s(i),2.90,z(i)]],[g/q,0,-1/q],[[s(i),0],[s(i+1),0],[s(i+1),2.18],[s(i),2.18]],navy)}
 B.lathe([3.24,.13,BACK+.30],[[.07,0],[.07,.40],[.03,.46],[.03,.52]],glaze(0x9c211c),n)
 B.box(2.56,3.50,F,F+.008,7.18,8.05,M(0x232325,K.carpet),{cell:.5})
 // 排気の大きな四角い覆い。下は開いて中が暗い。
 {const [s0,s1,v0,v1,y]=[-2.28,-.40,6.22,7.37,2.32],skin=M(0x989a99,K.steel),deepIn=M(0x3b3733,K.steel);B.box(s0,s1,y,3.56,v0,v1,skin,{cell:.5,skip:'yY',grain:1})
  for(const [e,f] of [[s0+.02,1],[s1-.02,-1]])B.side(e,y,2.95,v0+.02,v1-.02,f,deepIn);for(const [e,f] of [[v0+.02,1],[v1-.02,-1]])B.face(e,s0+.02,s1-.02,y,2.95,f,deepIn);B.flat(s0+.02,s1-.02,v0+.02,v1-.02,2.95,-1,M(0x23201e))
  for(const [e,f,g,h] of [[s0,s1,v0,v0+.025],[s0,s1,v1-.025,v1],[s0,s0+.025,v0,v1],[s1-.025,s1,v0,v1]])B.box(e,f,y-.012,y+.004,g,h,steel)}
 // 鋼線で吊った保温灯と黄色い巻取り具。
 {const z=6.76;B.box(-1.09,-.32,1.42,1.57,z-.09,z+.09,steel,{cell:.4});for(const [e,f] of [[-1.05,-.96],[-.86,-.64],[-.60,-.38]])for(let i=0;i<(mobile?4:9);i++){const s=e+(f-e)*i/(mobile?4:9);B.box(s,s+.007,1.475,1.525,z-.092,z-.09,black,{cell:9,skip:'sSyYV'})}
  B.flat(-1.05,-.36,z-.06,z+.06,1.418,-1,M([1.3,.86,.48],K.glow,.9));for(const [s,y] of [[-1.08,2.95],[-.38,2.24]])for(const e of [-.03,.03])B.tube([s+e,1.57,z],[s,y,z],.0025,steel,3)
  const g=glaze(0xd9a81c);B.tube([-.38,2.25,z-.035],[-.38,2.25,z+.035],.088,g,n);for(const e of [-1,1])disk(B,[-.38,2.25,z+e*.036],.088,e,g,n);B.tube([-.38,2.33,z],[-.38,2.95,z],.006,steel,4);B.path([[-1.10,1.52,z],[-1.17,1.75,z],[-1.12,2.05,z],[-1.04,2.36,z]],.008,black,5)}
 // 奥の壁の飾り。左の人形棚は板だけを置き、人形、署名、貼り紙は写さない。
 const shelf=M(0x7c4d30,K.wood,.5),board=(s0,s1,y)=>{B.box(s0,s1,y-.025,y,BACK-.20,BACK,shelf,{cell:.6});for(const s of [s0+.1,s1-.1]){B.box(s-.009,s+.009,y-.15,y-.025,BACK-.012,BACK,black);B.box(s-.009,s+.009,y-.04,y-.025,BACK-.15,BACK,black);B.tube([s,y-.14,BACK-.008],[s,y-.035,BACK-.13],.006,black,4)}}
 board(.98,1.62,2.24);board(1.67,2.18,2.04);B.box(-2.88,-1.90,1.42,1.455,BACK-.17,BACK,M(0xa67a4c,K.wood,.3),{cell:.6})
 {const o=BACK-.10;B.block([1.16,2.32,o],[.24,.15,.09],glaze(0x8a5d33),{roll:.06});B.lathe([1.33,2.24,o],[[.03,0],[.05,.05],[.03,.10],[.02,.11]],glaze(0xc0b29a),n);B.lathe([1.50,2.24,o],[[.035,0],[.045,.03],[0,.055]],glaze(0x4b423b),n)
  B.lathe([1.79,2.04,o],[[.035,0],[.055,.05],[.03,.10],[0,.105]],glaze(0xc9b48c),n);B.lathe([1.93,2.04,o],[[.028,0],[.04,.03],[.012,.08],[.02,.13]],glaze(0x5f6f8c),n);B.lathe([2.06,2.04,o],[[.03,0],[.05,.025],[.04,.045],[0,.05]],glaze(0x2f8fa0),n)}
 // 赤茶の砂目の額。起伏の図柄は写さない。
 B.box(-.26,.79,1.34,2.17,BACK-.03,BACK,M(0x8b8a88,K.steel),{skip:'V'});B.face(BACK-.032,-.245,.775,1.355,2.155,-1,M(0x9d6253,K.hide),{cell:.25})
 for(const [s,y] of [[2.20,1.35],[1.42,2.86]])B.box(s-.035,s+.035,y-.06,y+.06,BACK-.008,BACK,white)
 B.box(l,l+.025,1.94,2.16,7.28,7.60,M(0x6a4128,K.wood,.4));B.side(l+.027,1.98,2.12,7.33,7.55,1,M(0xd8c9a4,K.hide))
 // 奥の作業台。洗い場の設備は写真で見える分だけ。
 B.box(left+.1,2.30,F,.88,7.52,BACK-.01,steel,{cell:.8});B.box(left+.1,2.32,.88,.905,7.49,BACK-.005,M(0xc3c4c3,K.steel),{cell:.8});B.box(-2.7,2.3,F,.86,v+.44,v+.86,steel,{cell:1})
 const y=.905,o=7.92;for(const s of [-2.13,-2.0]){B.lathe([s,y,o],[[.037,0],[.037,.19],[.014,.24],[.014,.30]],glaze(0x1b2420),n);B.lathe([s,y+.05,o],[[.0385,0],[.0385,.09]],M(0xd9cfb4),n)}
 B.box(-1.88,-1.55,y,y+.12,o-.10,o+.10,M(0xeceae5));for(const [i,s] of [-1.79,-1.71,-1.62].entries())B.lathe([s,y+.10,o],[[.035,0],[.042,.07]],glaze([0x26355c,0x3a2c22,0x4b3a27][i]),10)
 for(let i=0;i<4;i++)B.lathe([-1.45+i*.105,y,o],[[.036,0],[.044,.05],[.042,.12],[.036,.12]],glaze(0x4b2a20),10)
 for(const [i,c] of [0x6d5746,0xb7ab98,0x9d6f5f,0xcfc9bd,0xb8a596,0x8f918f,0xc4c2ba].entries())B.lathe([-.98+i*.165,y,o],[[.03,0],[.07,.05],[.078,.095],[.072,.095],[.03,.02],[0,.018]],glaze(c),n)
 B.box(.22,.62,y,y+.26,o-.14,o+.14,M(0x4b4844,K.gloss));B.box(.22,.62,y+.26,y+.275,o-.15,o+.15,steel);B.box(.27,.45,y+.05,y+.20,o-.146,o-.14,M(0x2a2826,K.gloss));B.block([.87,y+.10,o],[.11,.20,.15],M(0xc9a26a,K.wood,.4),{pitch:-.35});for(let i=0;i<3;i++)B.block([.84+i*.03,y+.235,o-.075],[.018,.10,.022],black,{pitch:-.35})
 driedFlowers(B,r,mobile)
}
function disk(B,[s,y,v],q,d,m,n){const c=B.v([s,y,v],[0,0,d],[0,0],m),e=[];for(let i=0;i<=n;i++){const t=2*PI*i/n;e.push(B.v([s+q*cos(t),y+q*sin(t),v],[0,0,d],[q*cos(t),q*sin(t)],m))}for(let i=0;i<n;i++)B.tri(c,e[i],e[i+1])}
// 右の壁に掛けた枯れ枝の束。
function driedFlowers(B,r,mobile){
 const R=random(2207),twig=M(0x5b4634),tones=[0x6b4b3a,0x7d5f45,0x57404a,0x8a7358];B.tube([r,2.44,6.0],[r-.05,2.44,6.0],.006,black,4)
 for(let i=0;i<(mobile?22:46);i++){
  const far=.35+.62*R(),drop=.34-.98*R(),out=.05+.26*R(),p=[r-.04,2.42+.05*R(),5.92+.12*R()],q=[r-.03-out*.7,p[1]+drop*.35+.05,p[2]+far*.55],e=[r-.03-out,p[1]+drop*far,p[2]+far];B.path([p,q,e],[.004,.003,.002],twig,3)
  if(i%4===0)B.tube(p,[p[0]-.02,p[1]+.08+.06*R(),p[2]-.16-.10*R()],.004,twig,3)
  for(let j=0;j<6;j++){const t=.35+.65*j/5,[a,b]=t<.5?[p,q]:[q,e],k=t<.5?t*2:t*2-1,o=a.map((x,z)=>x+(b[z]-x)*k),w=.018+.022*R(),g=2*PI*R(),x=cos(g)*w,z=sin(g)*w;B.quad([[o[0],o[1]-z,o[2]-x],[o[0]-w*.6,o[1]+x*.6,o[2]-z*.6],[o[0],o[1]+z,o[2]+x],[o[0]+w*.2,o[1]-x*.6,o[2]+z*.6]],[-.9,.35,.25],[[0,0],[.02,0],[.02,.02],[0,.02]],M(tones[(i+j)%4]))}
 }
}
