// Weihenstephaner Oktoberfest の店内と、隣のピザ店の店内。2025年夏の写真に写る物だけを、写った並びで置く。
// 写真に位置の手がかりがない注文台と演奏の一角は推定。寸法の確度は調査の記録に分けて書く。
import {FD,TOP,PITCH,beer,pizza,posts,fin,bar,stage,flag,counterP,kegRows,rounds,squares} from './market-west-visit-brew-plan.js'
import {K} from './market-west-visit-kit.js'
const Y=v=>FD+v,CEIL=9.75,WHITE=0xeceae4,STEEL=0x7d8083,BLACK=0x1b1b1f,BLUE=0x2f8fdc,BEIGE=0xcdbf9f
const inside=(p,s,t)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>t)!==(e>t)&&s<(d-a)*(t-b)/(e-b)+a)c=!c}return c}
const wall=(b,x,y,l,h,col,k=0,p=0)=>b.quad([x[0],l,x[1]],[y[0],l,y[1]],[y[0],h,y[1]],[x[0],h,x[1]],col,k,p)
// 天井。露出した鉄骨とデッキプレート、天井埋込でない吊り形の空調、太い配管、灯りのレール。
function overhead(b,room,l,r,a,z,mobile){
  b.poly(room,CEIL,0x7c7e7e,K.roof,0,-1)
  const ok=(s,t)=>inside(room,s,t),span=(f,from,to,step,draw)=>{let s=null;for(let u=from;u<=to+.001;u+=step){const on=u<=to&&f(u);if(on&&s===null)s=u;if((!on||u+step>to+.001)&&s!==null){if((on?u:u-step)-s>.5)draw(s,on?u:u-step);s=null}}}
  for(let s=l+2.2;s<r;s+=4.4)span(t=>ok(s,t),a+.1,z-.1,.2,(x,y)=>{b.box(s,(x+y)/2,9.28,9.30,.2,y-x,0x8d8f90);b.box(s,(x+y)/2,9.30,9.72,.03,y-x,0x828486,0,0,0,15)})
  for(let t=a+1.6;t<z;t+=mobile?4.8:2.4)span(s=>ok(s,t),l+.1,r-.1,.2,(x,y)=>b.box((x+y)/2,t,9.52,9.74,y-x,.09,0x86888a,0,0,0,37))
  // レールと円筒の灯り。
  for(let t=a+2.1;t<z-.6;t+=3.6)span(s=>ok(s,t),l+.5,r-.5,.2,(x,y)=>{b.box((x+y)/2,t,8.80,8.84,y-x,.04,0xf1f1ef);for(let s=x+.6;s<y;s+=mobile?3.4:1.7){b.cyl(s,t+.05,8.58,8.76,.042,.042,0xf4f4f2,0,0,8,0);b.cyl(s,t+.05,8.572,8.582,.04,.04,0xfff6e6,K.glow,1.5,8,2)}for(let s=x+1;s<y;s+=4)b.rod([s,8.84,t],[s,9.6,t],.006,STEEL,0,0,3)})
}
function cassette(b,s,t,y=8.5){b.box(s,t,y,y+.05,.95,.95,0xf3f3f1);b.box(s,t,y+.05,y+.3,.84,.84,0xb9bcbd);b.box(s,t,y-.004,y,.5,.5,0xc9cbcb,K.grid,.03);for(const [x,z,w,d] of [[0,.36,.6,.07],[0,-.36,.6,.07],[.36,0,.07,.6],[-.36,0,.07,.6]])b.box(s+x,t+z,y-.006,y,w,d,0x55585a);for(const x of [-.4,.4])b.rod([s+x,y+.3,t+x],[s+x,9.5,t+x],.006,STEEL,0,0,3)}
function duct(b,q,r,c=BEIGE){b.line(q,r,c,0,0,10);for(let i=1;i<q.length;i++){const a=q[i-1],d=q[i],n=Math.floor(Math.hypot(d[0]-a[0],d[2]-a[2])/2.4);for(let j=1;j<=n;j++){const u=j/(n+1),e=[0,1,2].map(k=>a[k]+(d[k]-a[k])*u),h=[0,1,2].map(k=>e[k]+(d[k]-a[k])*.012);b.rod(e,h,r*1.12,0xb5a988,0,0,10)}}}
function mug(b,s,t,y,h=.21){b.cyl(s,t,y,y+.012,.036,.034,0xe8ecec,K.gloss,0,8,1);b.cyl(s,t,y+.012,y+h*.45,.024,.030,0xe9a31c,K.gloss,0,8,0);b.cyl(s,t,y+h*.45,y+h*.84,.030,.040,0xf0ae24,K.gloss,0,8,0);b.cyl(s,t,y+h*.84,y+h,.040,.041,0xfffaf0,0,0,8,1)}

export function beerRoom(b,glass,p,A,fx,mobile){
  b.poly(beer,FD,0xdccfb4,K.concrete)
  // 壁。奥の西壁は青い壁画、東壁は水彩の街並み、ほかは灰白。
  wall(b,[-9.3,-5.2],[-9.3,12.5],FD,CEIL,0xc9ccce);p.hang(A.blue,[-9.3,-5.2],[-9.3,12.5],FD+.02,Y(3.32),.012,.10)
  wall(b,[8.28,12.5],[8.28,-8],FD,CEIL,WHITE);p.hang(A.stage,[8.28,8.0],[8.28,-7.0],FD+.02,Y(3.0),.012,.06)
  wall(b,[-9.3,12.48],[8.3,12.48],FD,CEIL,0xd9dcde);wall(b,[-18.4,-5.22],[-9.3,-5.22],FD,CEIL,0xe3e4e2,K.panel,.91);wall(b,[-18.38,-18.5],[-18.38,-5.2],FD,CEIL,0xdfe1e0,K.panel,.91)
  wall(b,[-12.52,-13.3],[-12.52,-18.5],FD,CEIL,WHITE,K.panel,.91);wall(b,[4.09-14*PITCH,-13.3],[-12.5,-13.3],FD,CEIL,WHITE,K.panel,.91)
  // 窓の上から天井まで。
  for(const [x,y] of [[[4.09,-13.24],[-9.42,-13.24]],[[3.98,-8],[3.98,-13.35]],[[8.3,-7.88],[4.09,-7.88]],[[-12.5,-18.38],[-18.4,-18.38]]])wall(b,x,y,TOP-.18,CEIL,0x8e9193)
  overhead(b,beer,-18.4,8.3,-18.5,12.5,mobile)
  for(const [s,t] of [[5.6,-4.6],[1.4,-9.6],[-4.9,-7.4],[1.8,0],[-4.9,1.4],[2.6,5.4],[-5.4,7.4],[-13.8,-9.4],[-15.4,-15.2]])cassette(b,s,t)
  duct(b,[[8.2,9.06,-5.9],[-9.2,9.06,-5.9],[-18.2,9.06,-7.2]],.20);duct(b,[[8.2,9.0,4.4],[2.2,9.0,4.4],[-1.6,9.0,1.2],[-9.2,9.0,1.2]],.17);duct(b,[[3.4,8.96,-13],[3.4,8.96,-8.6],[7.6,8.96,-5.0]],.13)
  for(const [s,t] of posts){b.box(s,t,FD,CEIL,.34,.34,0xb4b8ba,K.panel,.34);b.box(s,t,FD,FD+.1,.38,.38,0x6c6f72)}

  // 袖壁。青・白・青の縞、丸いロゴの灯り、電線管、スイッチの箱、火災の押しボタン。
  {const {s,t0,t1,w}=fin,m=(t0+t1)/2,d=t1-t0;for(const [l,h,c] of [[0,1.07,BLUE],[1.07,2.01,0xeef0f0],[2.01,2.95,BLUE],[2.95,CEIL-FD,0xd9dcdc]])b.box(s,m,Y(l),Y(h),w,d,c,0,0,0,15)
    const x=s+w/2;b.rod([x,Y(2.42),t1-1.05],[x+.07,Y(2.42),t1-1.05],.30,0x23306f,0,0,24);b.rod([x+.06,Y(2.42),t1-1.05],[x+.075,Y(2.42),t1-1.05],.262,0xffffff,K.glow,1.15,24);p.hang(A.logo,[x+.09,t1-1.30],[x+.09,t1-.80],Y(2.17),Y(2.67),.004,.85)
    b.rod([x+.02,Y(1.5),t1-.42],[x+.02,CEIL,t1-.42],.014,0xd2d4d4,0,0,5);for(let i=0;i<3;i++)b.box(x+.025,t1-.62-i*.24,Y(1.22),Y(1.44),.05,.17,0xf4f4f2);b.box(x+.03,t1-.18,Y(1.30),Y(1.62),.06,.20,0xf1f1ee);b.rod([x+.06,Y(1.46),t1-.18],[x+.075,Y(1.46),t1-.18],.062,0xc4231d,0,0,12)}
  // 店名入りの羽根旗。
  {const [s,t]=flag;b.rod([s,FD,t-.34],[s,Y(2.72),t-.34],.013,0xe6e8ea,0,0,6);b.box(s,t-.2,FD,FD+.03,.42,.42,BLACK);p.both(A.feather,[s,t-.33],[s,t+.33],Y(.28),Y(2.70),.004,.10);fx.under(s,FD,t-.2,.8,.8,.35)}
  // 壁画の前の白い枠の戸。戸に青い掲示。
  b.box(-9.26,-2.5,FD,Y(2.16),.07,1.12,0xf3f3f0);b.box(-9.215,-2.5,FD+.01,Y(2.08),.03,.94,0xe4e6e7);p.hang(A.door,[-9.2,-2.8],[-9.2,-2.2],Y(.95),Y(1.92),.006,.05);b.box(-9.18,-2.12,Y(.98),Y(1.02),.05,.12,0x9fa3a6,K.metal)
  for(const [s,t,way,n] of kegRows)fx.under(s,FD,t+(n-1)*.192,.62,n*.385+.2,.5)

  counter(b,glass,p,A,fx,mobile);band(b,p,A,fx);bunting(b,mobile)
  for(const [s,t] of [...rounds,...squares])if(s<8.3)fx.under(s,FD,t,1.7,1.7,.34)
  // 卓の上の器。空いた卓が多い写真に合わせ、数卓だけに置く。
  const on=(i,l)=>l[i%l.length],h=.748
  for(const i of [2,9,17]){const [s,t]=on(i,rounds);mug(b,s+.14,t-.1,Y(h));mug(b,s-.18,t+.12,Y(h))}
  for(const i of [5,14]){const [s,t]=on(i,squares);b.cyl(s,t,Y(h),Y(h+.018),.10,.135,0xf4f2ec,K.gloss,0,16,1);for(let j=0;j<3;j++)b.rod([s-.07,Y(h+.036),t-.045+j*.036],[s+.05,Y(h+.036),t-.04+j*.036],.014,0x8f4a24,K.gloss,0,6);for(let j=0;j<9;j++)b.box(s+.05+.02*(j%3),t-.05+j*.012,Y(h+.02),Y(h+.032),.07,.009,0xe9b84c,0,0,j*1.3);mug(b,s+.2,t+.2,Y(h))}
}
// 注文台。黄色い天板、紺と銀の円筒のサーバー5本、奥の冷蔵庫と淡黄の品書き、赤いケース、青い艶の天井と棒状の灯り。
function counter(b,glass,p,A,fx,mobile){
  const {l,r,t,d,h}=bar,m=(l+r)/2,w=r-l,B=0x2a8fe0,top=Y(2.78),back=12.44
  wall(b,[l,12.46],[r,12.46],FD,top,B);wall(b,[l-.02,t+.4],[l-.02,12.48],FD,CEIL,B);b.quad([l-.08,FD,12.48],[l-.08,FD,t+.4],[l-.08,CEIL,t+.4],[l-.08,CEIL,12.48],BLUE);wall(b,[r-.02,12.48],[r-.02,t-.4],FD,top,B)
  b.quad([l,top,t-.3],[r,top,t-.3],[r,top,12.48],[l,top,12.48],0x2b86d6,K.gloss);b.quad([l-.08,top-.02,t-.32],[r,top-.02,t-.32],[r,CEIL,t-.32],[l-.08,CEIL,t-.32],BLUE)
  for(let i=0;i<4;i++)b.box(l+1.5+i*2.6,t+1.5+(i%2)*.8,top-.045,top-.004,1.25,.09,0xffffff,K.glow,1.35)
  b.box(m,t,FD,Y(h-.05),w,d-.1,0x2f62b8,K.panel,.91);b.box(m,t,Y(h-.05),Y(h),w,d,0xf2d33a,K.gloss);b.box(m,t-d/2+.05,FD,Y(.1),w,.04,0x23293a);fx.under(m,FD,t-.3,w,1.1,.35)
  // サーバー。紺の胴、銀の帯、釣鐘形の頭、丸い札、黒い取っ手、注ぎ口。
  for(let i=0;i<5;i++){const s=l+3.2+i*.92,y=Y(h),n=mobile?12:18,N=0x1e2a78,S=0xd9dcdf,cyl=(a,c,q,u,col,k)=>b.cyl(s,t+.05,y+a,y+c,q,u,col,k,0,n,1)
    cyl(0,.035,.098,.098,S,K.metal);cyl(.035,.05,.09,.082,S,K.metal);cyl(.05,.36,.078,.078,N,K.gloss);cyl(.36,.38,.086,.086,S,K.metal);cyl(.38,.50,.082,.082,S,K.metal);cyl(.50,.515,.092,.092,N,K.gloss);cyl(.515,.60,.088,.052,N,K.gloss);cyl(.60,.625,.03,.018,S,K.metal)
    b.rod([s,y+.625,t+.05],[s,y+.665,t+.05],.008,S,K.metal,0,6);b.rod([s,y+.75,t+.038],[s,y+.75,t+.062],.092,S,K.metal,0,20);p.hang(A.logo,[s-.085,t+.036],[s+.085,t+.036],y+.665,y+.835,.004,.10);p.hang(A.logo,[s+.085,t+.064],[s-.085,t+.064],y+.665,y+.835,.004,.10)
    p.wrap(A.logo,u=>{const a=Math.PI*(1.22+.56*u);return [s+Math.cos(a)*.0795,t+.05+Math.sin(a)*.0795,Math.cos(a),Math.sin(a)]},6,y+.13,y+.27,.06)
    b.rod([s,y+.44,t+.13],[s,y+.44,t+.20],.017,S,K.metal,0,8);b.rod([s,y+.45,t+.19],[s,y+.33,t+.225],.011,S,K.metal,0,6);b.cyl(s,t+.19,y+.45,y+.50,.012,.012,S,K.metal,0,6,1);b.cyl(s,t+.19,y+.50,y+.60,.016,.021,BLACK,K.gloss,0,8,1)
    b.box(s,t+.28,y,y+.022,.30,.17,0xc6cacd,K.metal);b.box(s,t+.28,y+.022,y+.026,.27,.14,0x7b8084,K.grid,.018)}
  for(let i=0;i<4;i++){const s=l+3.65+i*.92;mug(b,s,t+.02,Y(h),.23);if(i%2)b.cyl(s+.16,t+.12,Y(h),Y(h+.11),.034,.045,0xe8f0f2,K.gloss,0,10,0)}
  // 奥の冷蔵庫。黒い枠、色の札、段の缶。
  for(let i=0;i<5;i++){const s=l+1.0+i*1.08,z=back-.36,c=[0xc84a68,0xe8eef0,0xe2b91a,0x3f8f48,0x7a4aa0][i];b.box(s,z+.05,FD,Y(1.98),1.04,.6,BLACK,0,0,0,60);b.box(s,z-.24,FD,Y(.16),1.04,.05,BLACK);for(const x of [-.5,.5])b.box(s+x,z-.25,Y(.16),Y(1.98),.05,.05,0x26262a);b.box(s,z-.25,Y(1.60),Y(1.66),1,.05,0x26262a)
    b.box(s,z-.02,Y(.16),Y(1.6),.94,.02,0xe9eff2,K.glow,.62);for(let j=0;j<4;j++){const y=Y(.2+j*.35);b.box(s,z-.12,y,y+.02,.94,.2,0xf2f4f4);for(let k=0;k<(mobile?6:11);k++)b.cyl(s-.42+k*.84/(mobile?5:10),z-.17,y+.02,y+.17,.032,.032,(j+k)%4===3?0xd8dcdf:c,K.gloss,0,6,1)}
    glass.quad([s-.47,Y(.16),z-.27],[s+.47,Y(.16),z-.27],[s+.47,Y(1.6),z-.27],[s-.47,Y(1.6),z-.27],0xffffff,0,.02);p.hang(A.boards[i][1],[s-.44,z-.275],[s+.44,z-.275],Y(1.66),Y(1.95),.004,.45);p.hang(A.boards[i][0],[s-.52,z-.1],[s+.52,z-.1],Y(2.0),Y(2.62),.006,.30)}
  // 赤い飲料ケースの山と、茶色い天板の冷蔵ショーケース。
  for(let j=0;j<5;j++){const s=l+6.75,z=back-.5,y=Y(j*.29);for(const [x,q,u,v] of [[0,-.18,.52,.03],[0,.18,.52,.03],[-.25,0,.03,.36],[.25,0,.03,.36]]){b.box(s+x,z+q,y,y+.10,u,v,0xd0211f,K.gloss);b.box(s+x,z+q,y+.21,y+.28,u,v,0xd0211f,K.gloss)}b.box(s,z,y,y+.02,.5,.36,0xa81a18);for(const x of [-.22,-.07,.08,.22])b.box(s+x,z-.18,y+.1,y+.21,.04,.03,0xd0211f)}
  {const s=r-.42;b.box(s,t+2.2,FD,Y(1.5),.72,2.3,0x2a2a2e,0,0,0,58);b.box(s,t+2.2,Y(1.5),Y(1.58),.78,2.36,0x6a2f22,K.wood);b.box(s-.2,t+2.2,Y(.18),Y(1.44),.02,2.14,0xe6edf0,K.glow,.6);for(let j=0;j<4;j++){const y=Y(.22+j*.31);b.box(s-.28,t+2.2,y,y+.02,.16,2.1,0xf0f2f2);for(let k=0;k<(mobile?8:15);k++)b.cyl(s-.3,t+1.22+k*1.96/(mobile?7:14),y+.02,y+.17,.032,.032,[0xe5e8ea,0x2c55a8,0xd6a02a][(j+k)%3],K.gloss,0,6,1)}glass.quad([s-.365,Y(.16),t+3.3],[s-.365,Y(.16),t+1.1],[s-.365,Y(1.46),t+1.1],[s-.365,Y(1.46),t+3.3],0xffffff,0,.02)}
  // 壁の丸いロゴと、光るグラス形の灯り。
  for(let i=0;i<3;i++){const z=t+1.2+i*1.15;p.hang(A.logo,[r-.03,z+.23],[r-.03,z-.23],Y(1.95),Y(2.41),.03,.15);p.hang(A.gold,[r-.03,z+.70],[r-.03,z+.44],Y(1.90),Y(2.46),.02,1,1.15)}
  for(let i=0;i<4;i++){const s=l+1.55+i*1.08;b.box(s,12.42,Y(2.30),Y(2.72),.11,.05,0xeaf6ff,K.glow,1.3)}
  // 会計の端末と、上のモニター。
  for(const s of [l+.8,l+1.9]){b.box(s,t-.05,Y(h),Y(h+.02),.22,.2,BLACK);b.box(s,t+.02,Y(h+.02),Y(h+.24),.30,.02,BLACK,K.gloss)}
  for(const [i,s] of [l+1.5,l+4.0,l+6.5,l+9.0].entries()){b.box(s,t-.40,Y(2.82),Y(3.52),1.22,.05,BLACK);p.hang(A.monitors[i%2],[s-.59,t-.43],[s+.59,t-.43],Y(2.84),Y(3.50),.006,1);b.rod([s,Y(3.52),t-.38],[s,9.6,t-.38],.018,STEEL,0,0,6)}
}
// 演奏の一角。黒い大きなスピーカー、機材の箱、鍵盤、マイク、床の配線、街灯の形の壁の灯り。
function band(b,p,A,fx){
  const {s0,s1,t0,t1}=stage,S=s1-.6
  for(const t of [t0+.45,t1-.45]){b.box(S+.1,t,FD,Y(.52),.55,.62,0x202024,K.panel,.4);b.box(S+.1,t,Y(.52),Y(1.32),.44,.56,0x141417,0,0,0,63);b.box(S-.13,t,Y(.55),Y(1.29),.02,.50,0x222227,K.grid,.016);b.box(S-.145,t,Y(.62),Y(.68),.008,.08,0xc9ccd0,K.metal);for(const z of [-.29,.29])b.box(S+.12,t+z,Y(.9),Y(1.0),.16,.02,0x2b2b30);fx.under(S+.1,FD,t,.9,1,.5)}
  const s=s0+.55,t=(t0+t1)/2;b.box(s,t,Y(.86),Y(.94),.30,1.34,BLACK,K.gloss);b.box(s-.05,t,Y(.94),Y(.948),.15,1.24,0xf4f3ee);for(let i=0;i<25;i++)if(![2,6,9,13,16,20,23].includes(i))b.box(s-.005,t-.6+i*.049,Y(.948),Y(.958),.09,.022,BLACK)
  for(const v of [-.35,.35]){b.rod([s-.18,FD,t+v],[s+.18,Y(.86),t+v],.014,0x2a2a2e,0,0,5);b.rod([s+.18,FD,t+v],[s-.18,Y(.86),t+v],.014,0x2a2a2e,0,0,5)}
  for(const [x,z,h] of [[-.28,-.05,1.42],[.1,1.02,1.5]]){b.cyl(s+x,t+z,FD,FD+.02,.13,.12,BLACK,K.metal,0,12,1);b.rod([s+x,FD,t+z],[s+x,Y(h),t+z],.009,0x2a2a2e,K.metal,0,5);b.rod([s+x,Y(h),t+z],[s+x+.13,Y(h+.05),t+z],.018,0x55585c,K.metal,0,6);b.ball(s+x+.15,Y(h+.06),t+z,.03,.03,.03,0x9a9da1,K.grid,.012,8,5)}
  b.quad([s-.42,FD+.01,t-.62],[s-.12,FD+.01,t-.62],[s-.12,Y(.28),t-.72],[s-.42,Y(.28),t-.72],0x1a1a1d);b.box(s-.27,t-.82,FD,Y(.24),.34,.26,0x1a1a1d);b.box(S,t+.05,FD,Y(.44),.5,.55,0x232327);for(let i=0;i<3;i++)b.box(S-.255,t+.05,Y(.07+i*.12),Y(.16+i*.12),.01,.48,0x8a8d92,K.grid,.03)
  for(let i=0;i<5;i++){const q=[];for(let j=0;j<=7;j++)q.push([s+.1+(S-s)*j/7,FD+.008,t-.7+i*.35+.16*Math.sin(j*1.3+i*2)]);b.line(q,.006,BLACK,0,0,3)}
  // 街灯の形の灯りと、壁の黄色いグラス。
  for(const z of [t0-1.1,t1+1.2]){b.rod([8.26,Y(2.35),z],[8.02,Y(2.35),z],.014,BLACK,0,0,5);b.cyl(8.0,z,Y(2.02),Y(2.26),.05,.085,0xe9f1ff,K.glow,1.25,6,0);b.cyl(8.0,z,Y(2.26),Y(2.36),.105,.02,BLACK,0,0,6,3);b.cyl(8.0,z,Y(1.98),Y(2.02),.03,.055,BLACK,0,0,6,3);p.hang(A.gold,[8.26,z-.42],[8.26,z-.94],Y(1.05),Y(2.05),.02,1,1.05)}
}
// 天井に張った紐の旗と札、水色の紙の飾り。
function bunting(b,mobile){
  const deg=mobile?2:1,pack=(u,v,k)=>(Math.round(u*255)<<16)|(Math.round(v*255)<<8)|k
  const string=(a,c,sag,kinds,size,gap,i0)=>{
    const m=Math.hypot(c[0]-a[0],c[2]-a[2]),n=Math.floor(m/(gap*deg)),d=[(c[0]-a[0])/m,(c[2]-a[2])/m],at=u=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u-sag*4*u*(1-u),a[2]+(c[2]-a[2])*u]
    const q=Array.from({length:9},(_,i)=>at(i/8));for(let i=1;i<9;i++)if(inside(beer,q[i-1][0],q[i-1][2])&&inside(beer,q[i][0],q[i][2]))b.quad(q[i-1],q[i],[q[i][0],q[i][1]+.008,q[i][2]],[q[i-1][0],q[i-1][1]+.008,q[i-1][2]],0xe8ecf4)
    for(let i=0;i<n;i++){const o=at((i+.5)/n);if(!inside(beer,o[0],o[2]))continue
      const k=kinds[(i+i0)%kinds.length],w=size*(k===4?1.12:k===3?.62:k<2?.92:1),h=size*(k===2?1:k===4?.86:1.3),x=d[0]*w/2,z=d[1]*w/2,y=.05*Math.sin(i*2.3+i0),tx=-d[1]*y,tz=d[0]*y
      b.quad([o[0]-x+tx,o[1]-h,o[2]-z+tz],[o[0]+x+tx,o[1]-h,o[2]+z+tz],[o[0]+x,o[1],o[2]+z],[o[0]-x,o[1],o[2]-z],[pack(0,0,k),pack(1,0,k),pack(1,1,k),pack(0,1,k)],K.pennant)}
  }
  // 青い三角旗の連なり。長手・短手・斜めに重なる。
  for(let i=0;i<9;i++){const t=-11.6+i*2.45;string([-9.1,Y(3.05+.12*(i%3)),t],[t<-7?3.9:8.1,Y(3.1),t<-7?t:Math.max(-7.7,t+1.5*((i%3)-1))],.42,[0,1],.24,.40,i)}
  for(let i=0;i<8;i++){const s=-8.4+i*2.2;string([s,Y(3.12),-7.4],[s+1.6*((i%3)-1),Y(3.05+.1*(i%2)),8.1],.46,[0,0,1],.24,.42,i*2)}
  for(let i=0;i<4;i++)string([-18.1,Y(3.05),-17+i*3.4],[-9.6,Y(3.1),-13+i*2.4],.36,[0,1],.24,.40,i)
  // 丸い札・グラス形・絵の札の連なり。
  for(let i=0;i<6;i++){const t=-10.4+i*3.1;string([-8.9,Y(2.95),t],[t<-6?3.9:8,Y(3.0),t+(i%2?1.9:-1.6)],.40,[2,3,4,1],.34,.62,i)}
  // 紙の飾り。袖壁の東から西の青い壁へ。
  const paper=(a,c,sag)=>{const n=mobile?8:14,at=u=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u-sag*4*u*(1-u),a[2]+(c[2]-a[2])*u],m=Math.hypot(c[0]-a[0],c[2]-a[2]),o=[-(c[2]-a[2])/m*.075,(c[0]-a[0])/m*.075]
    for(let i=0;i<n;i++){const p=at(i/n),q=at((i+1)/n),u=[i/n*m,(i+1)/n*m];b.quad([p[0],p[1]-.075,p[2]],[q[0],q[1]-.075,q[2]],[q[0],q[1]+.075,q[2]],[p[0],p[1]+.075,p[2]],0x4fbfe6,K.paper,[u[0],u[1],u[1],u[0]]);b.quad([p[0]-o[0],p[1],p[2]-o[1]],[q[0]-o[0],q[1],q[2]-o[1]],[q[0]+o[0],q[1],q[2]+o[1]],[p[0]+o[0],p[1],p[2]+o[1]],0x3fb0dc,K.paper,[u[0],u[1],u[1],u[0]])}}
  for(let i=0;i<7;i++)paper([3.2-i*1.75,Y(2.85),-12.6],[1.4-i*1.75,Y(2.9),-6.2],.36+.05*(i%2));for(let i=0;i<5;i++)paper([-9.1,Y(2.75),-3.8+i*2.2],[-4.4,Y(2.95),-5.4+i*2.6],.32)
}

// ピザ店。緑の壁、赤い壁、灰色の下がり壁に並ぶ画面、ガラスの奥の金色の像、白い厨房。
export function pizzaRoom(b,glass,p,Z,fx,mobile){
  const {l,r,t,d,h}=counterP,GREEN=0x22a94c,RED=0xcf2b22
  b.poly(pizza,FD,0xcfc6b2,K.concrete)
  wall(b,[8.57,-8],[8.57,10.6],FD,CEIL,GREEN);p.hang(Z.green,[8.57,-6.8],[8.57,4.6],Y(.1),Y(3.24),.012,.06)
  wall(b,[23.32,10.6],[23.32,-8],FD,CEIL,RED);p.hang(Z.red,[23.32,4.2],[23.32,-4.6],Y(.1),Y(3.22),.012,.06);b.box(23.36,-5.2,FD,TOP-.2,.05,5.6,0xe6e6e4)
  wall(b,[8.55,10.58],[23.4,10.58],FD,CEIL,0xf0efeb);wall(b,[23.5,-7.88],[8.55,-7.88],TOP-.18,CEIL,0x8e9193)
  overhead(b,pizza,8.55,23.4,-8,10.6,mobile)
  for(const [s,u] of [[13.4,3.4],[20.8,3.2],[11.4,-3.6],[18.6,-4.2]])cassette(b,s,u);duct(b,[[23.2,9.05,4.6],[16.6,9.05,4.6],[14.4,9.05,1.6],[8.7,9.05,1.6]],.17)
  b.box(15.9,.2,FD,CEIL,.34,.34,0x9a9da0,K.panel,.34)
  // 下がり壁と9面の画面。厨房の側は明るい白。
  const f=t-.12;b.box(16.05,f+.06,Y(2.18),CEIL,14.9,.12,0xb9bcbe);for(let i=0;i<9;i++){const s=9.75+i*1.55;b.quad([s-.5,Y(2.46),f-.10],[s+.5,Y(2.46),f-.10],[s+.5,Y(3.04),f-.22],[s-.5,Y(3.04),f-.22],BLACK);p.lay(Z.screen[i%3],[[s-.485,Y(2.475),f-.108],[s+.485,Y(2.475),f-.108],[s+.485,Y(3.025),f-.224],[s-.485,Y(3.025),f-.224]],[0,-.2,-.98],1,1);b.rod([s,Y(3.0),f-.12],[s,Y(3.0),f],.02,BLACK,0,0,5)}
  for(const s of [13.9,21.4])b.box(s,f-.03,Y(1.98),Y(2.28),1.0,.02,0x1f8f44)
  // 標語の板と、ガラスの奥の金色の像。形は大きな衣の塊までにとどめる。
  p.hang(Z.slogan,[8.7,t-.2],[9.5,t-.2],Y(.05),Y(2.14),.006,.08);b.box(9.1,t-.16,FD,Y(2.18),.86,.05,0x1f8f44)
  b.box(10.9,t+.9,FD,Y(2.18),2.6,.05,0xf2f1ec);b.box(10.9,t+.35,FD,Y(.42),2.6,1.1,0xefeeea);glass.quad([9.6,Y(.42),t-.2],[12.18,Y(.42),t-.2],[12.18,Y(2.18),t-.2],[9.6,Y(2.18),t-.2],0xffffff,0,.02);for(const s of [9.6,10.46,11.32,12.18])b.box(s,t-.2,FD,Y(2.18),.04,.05,0xc4c7c9)
  for(const [i,s] of [10.03,10.89,11.75].entries()){const G=0xb08a45,y=Y(.42),z=t+.3,n=mobile?8:12;b.cyl(s,z,y,y+.06,.24,.24,0x8f7038,K.gloss,0,n,1);b.cyl(s,z,y+.06,y+.72,.21,.13,G,K.metal,0,n,0);b.ball(s,y+.92,z,.17,.25,.13,G,K.metal,0,n,6);b.ball(s+.02,y+1.27,z,.085,.11,.095,G,K.metal,0,n,6);b.rod([s-.16,y+1.02,z],[s-.27+.1*i,y+.74+.12*i,z-.12],.045,G,K.metal,0,6);b.rod([s+.16,y+1.02,z],[s+.26,y+.78+.1*(2-i),z-.10],.045,G,K.metal,0,6);for(let k=0;k<6;k++){const a=k*1.05;b.rod([s+Math.cos(a)*.20,y+.08,z+Math.sin(a)*.20],[s+Math.cos(a+.3)*.12,y+.8,z+Math.sin(a+.3)*.11],.022,0x9a7738,K.metal,0,4)}}
  // 注文台。白い前面に赤い筆記体、黒い天板、低いガラス。
  const m=(l+r)/2,w=r-l;b.box(m,t,FD,Y(h-.04),w,d-.08,0xf1efea,K.panel,.91);b.box(m,t,Y(h-.04),Y(h),w,d,0x2a2a2d,K.gloss);b.box(22.9,t,FD,Y(h),1.0,d,0xb8231c);p.hang(Z.imo,[17.9,t-d/2+.04],[20.2,t-d/2+.04],Y(.18),Y(.92),.008,.05);fx.under(m,FD,t-.3,w,1.1,.35)
  glass.quad([l+.2,Y(h),t-.22],[17.4,Y(h),t-.22],[17.4,Y(h+.3),t-.22],[l+.2,Y(h+.3),t-.22],0xffffff,0,.02);b.rod([l+.2,Y(h+.3),t-.22],[17.4,Y(h+.3),t-.22],.01,0xc9cccf,K.metal,0,5)
  for(const s of [18.6,20.1,21.5]){b.box(s,t,Y(h),Y(h+.02),.22,.2,BLACK);b.box(s,t+.06,Y(h+.02),Y(h+.25),.30,.02,BLACK,K.gloss)}
  // 奥の台と冷蔵庫。
  b.box(15.4,9.9,FD,Y(.88),6,.7,0xd3d6d8,K.metal);b.box(15.4,9.9,Y(.88),Y(.92),6.1,.76,0xc4c8ca,K.metal);for(const s of [13.4,16.2]){b.box(s,10.1,Y(.92),Y(1.42),1.5,.5,0xb9bdc0,K.metal);b.box(s,9.84,Y(1.0),Y(1.2),1.2,.02,BLACK)}
  for(const s of [20.2,21.7]){b.box(s,10.15,FD,Y(1.95),1.4,.7,0xe6e8e8,0,0,0,60);b.box(s,9.9,Y(.3),Y(1.75),1.28,.02,0xe6eef2,K.glow,.62);for(let j=0;j<4;j++){const y=Y(.34+j*.35);b.box(s,9.84,y,y+.02,1.28,.14,0xf4f5f5);for(let k=0;k<(mobile?6:12);k++)b.cyl(s-.56+k*1.12/(mobile?5:11),9.83,y+.02,y+.19,.032,.024,[0xb8201c,0x2b4d2c,0x30323a,0xd9dcde][(j*2+k)%4],K.gloss,0,6,1)}glass.quad([s-.65,Y(.28),9.76],[s+.65,Y(.28),9.76],[s+.65,Y(1.78),9.76],[s-.65,Y(1.78),9.76],0xffffff,0,.02);b.box(s,9.8,Y(1.78),Y(1.95),1.4,.05,RED)}
  // 赤い壁のテレビ。
  b.box(23.16,5.2,Y(2.2),Y(2.86),.06,1.14,BLACK);b.quad([23.12,Y(2.23),5.73],[23.12,Y(2.23),4.67],[23.12,Y(2.83),4.67],[23.12,Y(2.83),5.73],0x3f9a46,K.glow,.9)
  for(const [s,u] of [...rounds,...squares])if(s>8.4)fx.under(s,FD,u,1.7,1.7,.34)
}
