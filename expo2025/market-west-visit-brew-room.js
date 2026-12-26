// Weihenstephaner Oktoberfest の店内と、隣のピザ店の店内。2025年夏の写真に写る物だけを、写った並びで置く。
// ビール店の注文台・樽・演奏の一角は、撮影点を解いた店内写真の向きと大きさから置いた。D-203 の奥と西は写真がなく、客席と無地の壁にとどめる。
import {FD,TOP,beer,pizza,posts,fin,back,panel,bar,stage,flags,counterP,kegRows,rounds,squares,udon,udonTables} from './market-west-visit-brew-plan.js'
import {F1} from './market-west-visit-plan.js'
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

const YELLOW=0xf0d022,PALE=0xe3e4e2
export function beerRoom(b,glass,p,A,fx,mobile){
  b.poly(beer,FD,0xdccfb4,K.concrete)
  const full=(x,y,c,k=0,q=0)=>wall(b,x,y,FD,CEIL,c,k,q)
  // 壁。D-204 の西は青い壁画、東は水彩の街並み。D-203 の西と北は灰白の板壁。
  full([-39.47,-24.08],[-39.47,-10.8],PALE,K.panel,.91);full([-39.5,-10.83],[-26.25,-10.83],PALE,K.panel,.91)
  full([-26.22,-10.8],[-26.22,back],BLUE);p.hang(A.blue,[-26.22,-9.4],[-26.22,back-.05],FD+.02,Y(3.32),.012,.10)
  full([-8.59,9.2],[-8.59,-13.35],WHITE);p.hang(A.stage,[-8.59,5.6],[-8.59,-9.4],FD+.02,Y(3.0),.012,.06);full([-21.54,-18.5],[-21.54,-21.2],WHITE,K.panel,.91)
  // 奥の壁。樽の上は苔色、両端に黄色い板と丸いロゴ、間に青と白の菱形の帯。その上は白い。
  full([-26.25,back],[panel.r,back],0xeceae4);p.hang(A.moss,[-25.2,back],[panel.l-.33,back],Y(1.05),Y(2.73),.012,.06);p.hang(A.lozenge,[panel.l-.33,back],[panel.l,back],Y(.1),Y(2.73),.014,.10)
  for(const [l,r] of [[-26.2,-25.2],[panel.l,panel.r]]){const m=(l+r)/2;b.box(m,back-.03,FD,Y(2.73),r-l,.06,YELLOW,0,0,0,31);p.hang(A.logo,[m-.24,back-.06],[m+.24,back-.06],Y(1.58),Y(2.06),.012,.15)}
  // 窓の上から天井まで。
  for(const [x,y] of [[[-21.46,-23.97],[-39.5,-23.97]],[[-21.57,-21.2],[-21.57,-24.08]],[[-12.5,-18.38],[-21.46,-18.38]],[[-12.61,-13.35],[-12.61,-18.5]],[[-8.56,-13.24],[-12.5,-13.24]]])wall(b,x,y,TOP-.18,CEIL,0x8e9193)
  overhead(b,beer,-39.5,-8.56,-24.08,9.2,mobile)
  for(const [s,t] of [[-15.4,-15],[-19.8,-6.3],[-12.4,-8.3],[-23.5,-3],[-12.9,1.5],[-20.2,3.3],[-23.6,-14.6],[-30.2,-16.6],[-35.6,-19.4],[-35.4,-13.3]])cassette(b,s,t)
  // 天井の太い配管。写真では戸口の上から奥へまっすぐ伸びる。
  duct(b,[[-17.2,9.06,-18.3],[-17.5,9.06,6.3]],.20);duct(b,[[-26.1,9.0,2.4],[-20.4,9.0,2.4],[-15.8,9.0,-1],[-8.7,9.0,-1]],.17);duct(b,[[-39.3,9.04,-16.4],[-26.2,9.04,-16.4],[-19.6,9.04,-13.8]],.17)
  for(const [s,t] of posts){b.box(s,t,FD,CEIL,.34,.34,0xb4b8ba,K.panel,.34);b.box(s,t,FD,FD+.1,.38,.38,0x6c6f72)}

  // 袖壁。青・白・青の縞、丸いロゴの灯り、電線管、スイッチの箱、火災の押しボタン。
  {const {s,t0,t1,w}=fin,m=(t0+t1)/2,d=t1-t0;for(const [l,h,c] of [[0,1.07,BLUE],[1.07,2.01,0xeef0f0],[2.01,2.95,BLUE],[2.95,CEIL-FD,0xd9dcdc]])b.box(s,m,Y(l),Y(h),w,d,c,0,0,0,15)
    const x=s+w/2;b.rod([x,Y(2.42),t1-1.05],[x+.07,Y(2.42),t1-1.05],.30,0x23306f,0,0,24);b.rod([x+.06,Y(2.42),t1-1.05],[x+.075,Y(2.42),t1-1.05],.262,0xffffff,K.glow,1.15,24);p.hang(A.logo,[x+.09,t1-1.30],[x+.09,t1-.80],Y(2.17),Y(2.67),.004,.85)
    b.rod([x+.02,Y(1.5),t1-.42],[x+.02,CEIL,t1-.42],.014,0xd2d4d4,0,0,5);for(let i=0;i<3;i++)b.box(x+.025,t1-.62-i*.24,Y(1.22),Y(1.44),.05,.17,0xf4f4f2);b.box(x+.03,t1-.18,Y(1.30),Y(1.62),.06,.20,0xf1f1ee);b.rod([x+.06,Y(1.46),t1-.18],[x+.075,Y(1.46),t1-.18],.062,0xc4231d,0,0,12)}
  // 店名入りの羽根旗。戸口の側へ面を向ける。
  for(const [s,t] of flags){b.rod([s-.34,FD,t],[s-.34,Y(2.72),t],.013,0xe6e8ea,0,0,6);b.box(s-.2,t,FD,FD+.03,.42,.42,BLACK);p.both(A.feather,[s-.33,t],[s+.33,t],Y(.28),Y(2.70),.004,.10);fx.under(s-.1,FD,t,.9,.7,.35)}
  // 壁画の前の白い枠の戸。戸に青い掲示。図面で D-204 の西に描かれた戸の位置。
  {const x=-26.18,t=-7.8;b.box(x,t,FD,Y(2.16),.07,1.12,0xf3f3f0);b.box(x+.045,t,FD+.01,Y(2.08),.03,.94,0xe4e6e7);p.hang(A.door,[x+.06,t-.3],[x+.06,t+.3],Y(.95),Y(1.92),.006,.05);b.box(x+.08,t+.38,Y(.98),Y(1.02),.05,.12,0x9fa3a6,K.metal)}
  for(const [s,t,way,n] of kegRows){const u=(n-1)*.1925,l=n*.385+.2;way==='s'?fx.under(s+u,FD,t,l,.62,.5):fx.under(s,FD,t+u,.62,l,.5)}

  counter(b,glass,p,A,fx,mobile);band(b,p,A,fx);bunting(b,mobile)
  for(const [s,t] of [...rounds,...squares])if(s<8.3)fx.under(s,FD,t,1.7,1.7,.34)
  // 卓の上の器。空いた卓が多い写真に合わせ、数卓だけに置く。
  const on=(i,l)=>l[i%l.length],h=.748
  for(const i of [2,9,17]){const [s,t]=on(i,rounds);mug(b,s+.14,t-.1,Y(h));mug(b,s-.18,t+.12,Y(h))}
  for(const i of [5,14]){const [s,t]=on(i,squares);b.cyl(s,t,Y(h),Y(h+.018),.10,.135,0xf4f2ec,K.gloss,0,16,1);for(let j=0;j<3;j++)b.rod([s-.07,Y(h+.036),t-.045+j*.036],[s+.05,Y(h+.036),t-.04+j*.036],.014,0x8f4a24,K.gloss,0,6);for(let j=0;j<9;j++)b.box(s+.05+.02*(j%3),t-.05+j*.012,Y(h+.02),Y(h+.032),.07,.009,0xe9b84c,0,0,j*1.3);mug(b,s+.2,t+.2,Y(h))}
}
// 注文台。黄色い前板と天板、紺と銀の円筒のサーバー5本、奥の冷蔵庫と淡黄の品書き、赤いケース、青い壁と棒状の灯り。
function counter(b,glass,p,A,fx,mobile){
  const {l,r,t,d,h,back:e}=bar,m=(l+r)/2,w=r-l,k=panel.r,B=0x2a8fe0,top=Y(2.86),f=t-.30
  wall(b,[k,e],[r,e],FD,top,B);wall(b,[k+.02,back],[k+.02,e],FD,top,B);wall(b,[r-.015,e],[r-.015,t-.4],FD,top,B);b.quad([k,top,f],[r,top,f],[r,top,e],[k,top,e],0x2b86d6,K.gloss)
  // 黄色い枠。上の横板、注文台の両脇の柱。横板の上は白い壁が天井まで続く。
  b.box((k+r)/2,f,Y(2.43),Y(2.88),r-k,.06,YELLOW);wall(b,[k,f],[r,f],Y(2.88),CEIL,0xeceae4);b.box(k,(f+back)/2,Y(2.43),CEIL,.05,back-f,0xeceae4);for(const s of [l+.02,r-.09])b.box(s,t,FD,Y(2.44),.15,.56,YELLOW)
  for(let i=0;i<4;i++)b.box(k+.9+i*1.7,t+1.1+(i%2)*.8,top-.045,top-.004,1.15,.09,0xffffff,K.glow,1.35)
  // 注文台の左の、厨房の口。白い冷蔵庫と小さな黒い機器。
  b.box(-14.98,7.7,FD,Y(1.52),.82,.72,0xeef0f0,K.gloss);b.box(-15.25,7.32,Y(.95),Y(1.35),.2,.05,0x2b2c30);b.box(-14.98,7.325,Y(.74),Y(.76),.8,.02,0xb9bdc0)
  b.box(m,t,FD,Y(h-.05),w,d-.1,YELLOW,K.panel,.91);b.box(m,t,Y(h-.05),Y(h),w,d,0xf2d33a,K.gloss);b.box(m,t-d/2+.05,FD,Y(.1),w,.04,0x23293a);fx.under(m,FD,t-.3,w,1.1,.35)
  // サーバー。紺の胴、銀の帯、釣鐘形の頭、丸い札、黒い取っ手、注ぎ口。
  for(let i=0;i<5;i++){const s=l+1.75+i*.82,y=Y(h),n=mobile?12:18,N=0x1e2a78,S=0xd9dcdf,cyl=(a,c,q,u,col,k)=>b.cyl(s,t+.05,y+a,y+c,q,u,col,k,0,n,1)
    cyl(0,.035,.098,.098,S,K.metal);cyl(.035,.05,.09,.082,S,K.metal);cyl(.05,.36,.078,.078,N,K.gloss);cyl(.36,.38,.086,.086,S,K.metal);cyl(.38,.50,.082,.082,S,K.metal);cyl(.50,.515,.092,.092,N,K.gloss);cyl(.515,.60,.088,.052,N,K.gloss);cyl(.60,.625,.03,.018,S,K.metal)
    b.rod([s,y+.625,t+.05],[s,y+.665,t+.05],.008,S,K.metal,0,6);b.rod([s,y+.75,t+.038],[s,y+.75,t+.062],.092,S,K.metal,0,20);p.hang(A.logo,[s-.085,t+.036],[s+.085,t+.036],y+.665,y+.835,.004,.10);p.hang(A.logo,[s+.085,t+.064],[s-.085,t+.064],y+.665,y+.835,.004,.10)
    p.wrap(A.logo,u=>{const a=Math.PI*(1.22+.56*u);return [s+Math.cos(a)*.0795,t+.05+Math.sin(a)*.0795,Math.cos(a),Math.sin(a)]},6,y+.13,y+.27,.06)
    b.rod([s,y+.44,t+.13],[s,y+.44,t+.20],.017,S,K.metal,0,8);b.rod([s,y+.45,t+.19],[s,y+.33,t+.225],.011,S,K.metal,0,6);b.cyl(s,t+.19,y+.45,y+.50,.012,.012,S,K.metal,0,6,1);b.cyl(s,t+.19,y+.50,y+.60,.016,.021,BLACK,K.gloss,0,8,1)
    b.box(s,t+.28,y,y+.022,.30,.17,0xc6cacd,K.metal);b.box(s,t+.28,y+.022,y+.026,.27,.14,0x7b8084,K.grid,.018)}
  for(let i=0;i<4;i++){const s=l+2.16+i*.82;mug(b,s,t+.02,Y(h),.23);if(i%2)b.cyl(s+.16,t+.12,Y(h),Y(h+.11),.034,.045,0xe8f0f2,K.gloss,0,10,0)}
  // 奥の冷蔵庫。黒い枠、色の札、段の缶。写真では赤いケースの右に5台が並ぶ。
  for(let i=0;i<5;i++){const s=l+1.56+i*.70,z=e-.36,c=[0xc84a68,0xe8eef0,0xe2b91a,0x3f8f48,0x7a4aa0][i];b.box(s,z+.05,FD,Y(1.98),.68,.6,BLACK,0,0,0,60);b.box(s,z-.24,FD,Y(.16),.68,.05,BLACK);for(const x of [-.32,.32])b.box(s+x,z-.25,Y(.16),Y(1.98),.045,.05,0x26262a);b.box(s,z-.25,Y(1.60),Y(1.66),.64,.05,0x26262a)
    b.box(s,z-.02,Y(.16),Y(1.6),.6,.02,0xe9eff2,K.glow,.62);for(let j=0;j<4;j++){const y=Y(.2+j*.35);b.box(s,z-.12,y,y+.02,.6,.2,0xf2f4f4);for(let q=0;q<(mobile?4:7);q++)b.cyl(s-.26+q*.52/(mobile?3:6),z-.17,y+.02,y+.17,.032,.032,(j+q)%4===3?0xd8dcdf:c,K.gloss,0,6,1)}
    glass.quad([s-.3,Y(.16),z-.27],[s+.3,Y(.16),z-.27],[s+.3,Y(1.6),z-.27],[s-.3,Y(1.6),z-.27],0xffffff,0,.02);p.hang(A.boards[i][1],[s-.31,z-.275],[s+.31,z-.275],Y(1.66),Y(1.95),.004,.45);p.hang(A.boards[i][0],[s-.34,z-.1],[s+.34,z-.1],Y(2.0),Y(2.42),.006,.30)}
  // 赤い飲料ケースの山。冷蔵庫の左に二列、手前に低い一列。右の壁際に茶色い天板の冷蔵ショーケース。
  for(const [s,z,n] of [[l+.36,e-.32,8],[l+.90,e-.32,7],[l+.5,e-.78,4]])for(let j=0;j<n;j++){const y=Y(j*.29);for(const [x,q,u,v] of [[0,-.18,.52,.03],[0,.18,.52,.03],[-.25,0,.03,.36],[.25,0,.03,.36]]){b.box(s+x,z+q,y,y+.10,u,v,0xd0211f,K.gloss);b.box(s+x,z+q,y+.21,y+.28,u,v,0xd0211f,K.gloss)}b.box(s,z,y,y+.02,.5,.36,0xa81a18);for(const x of [-.22,-.07,.08,.22])b.box(s+x,z-.18,y+.1,y+.21,.04,.03,0xd0211f)}
  {const s=r-.42,z=t+1.72;b.box(s,z,FD,Y(1.5),.72,1.8,0x2a2a2e,0,0,0,58);b.box(s,z,Y(1.5),Y(1.58),.78,1.86,0x6a2f22,K.wood);b.box(s-.2,z,Y(.18),Y(1.44),.02,1.66,0xe6edf0,K.glow,.6);for(let j=0;j<4;j++){const y=Y(.22+j*.31);b.box(s-.28,z,y,y+.02,.16,1.62,0xf0f2f2);for(let q=0;q<(mobile?6:12);q++)b.cyl(s-.3,z-.76+q*1.52/(mobile?5:11),y+.02,y+.17,.032,.032,[0xe5e8ea,0x2c55a8,0xd6a02a][(j+q)%3],K.gloss,0,6,1)}glass.quad([s-.365,Y(.16),z+.86],[s-.365,Y(.16),z-.86],[s-.365,Y(1.46),z-.86],[s-.365,Y(1.46),z+.86],0xffffff,0,.02)}
  // 壁の丸いロゴと、光るグラス形の灯り。
  for(let i=0;i<2;i++){const z=t+1.0+i*1.05;p.hang(A.logo,[r-.03,z+.23],[r-.03,z-.23],Y(1.86),Y(2.32),.03,.15);p.hang(A.gold,[r-.03,z+.66],[r-.03,z+.40],Y(1.82),Y(2.38),.02,1,1.15)}
  for(let i=0;i<4;i++){const s=l+1.91+i*.70;b.box(s,e-.03,Y(2.46),Y(2.80),.11,.05,0xeaf6ff,K.glow,1.3)}
  // 会計の端末と、横板の上のモニター。
  for(const s of [l+.55,l+1.15]){b.box(s,t-.05,Y(h),Y(h+.02),.22,.2,BLACK);b.box(s,t+.02,Y(h+.02),Y(h+.24),.30,.02,BLACK,K.gloss)}
  for(let i=0;i<4;i++){const s=k+.68+i*1.86;b.box(s,f-.09,Y(2.92),Y(3.62),1.22,.05,BLACK);p.hang(A.monitors[i%2],[s-.59,f-.12],[s+.59,f-.12],Y(2.94),Y(3.60),.006,1);b.rod([s,Y(3.62),f-.07],[s,9.6,f-.07],.018,STEEL,0,0,6)}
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
  for(const z of [t0-1.1,t1+1.2]){b.rod([s1-.04,Y(2.35),z],[s1-.28,Y(2.35),z],.014,BLACK,0,0,5);b.cyl(s1-.30,z,Y(2.02),Y(2.26),.05,.085,0xe9f1ff,K.glow,1.25,6,0);b.cyl(s1-.30,z,Y(2.26),Y(2.36),.105,.02,BLACK,0,0,6,3);b.cyl(s1-.30,z,Y(1.98),Y(2.02),.03,.055,BLACK,0,0,6,3);p.hang(A.gold,[s1-.04,z-.42],[s1-.04,z-.94],Y(1.05),Y(2.05),.02,1,1.05)}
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
  // 青い三角旗の連なり。長手・短手・斜めに重なる。D-204 は一面、D-203 は窓越しの写真に写る程度に間を広げる。
  for(let i=0;i<10;i++){const t=-17.3+i*2.5;string([t<-10.8?-23.4:-26.0,Y(3.05+.12*(i%3)),t],[t<-13.2?-12.8:-8.8,Y(3.1),Math.min(5.9,t+(t<-13.2?.4:1.5)*((i%3)-1))],.42,[0,1],.24,.40,i)}
  for(let i=0;i<8;i++){const s=-25.2+i*2.2;string([s,Y(3.12),s<-21.4?-10.6:s<-12.8?-17.9:-13],[s+1.6*((i%3)-1),Y(3.05+.1*(i%2)),5.8],.46,[0,0,1],.24,.42,i*2)}
  for(let i=0;i<4;i++)string([-39.1,Y(3.05),-22.6+i*3.2],[-21.9,Y(3.1),-21.6+i*2.2],.40,[0,1],.24,.44,i)
  for(let i=0;i<4;i++)string([-37+i*3.4,Y(3.12),-23.6],[-35.6+i*3.6,Y(3.05),-11],.40,[0,1],.24,.46,i+3)
  // 丸い札・グラス形・絵の札の連なり。奥の注文台の手前ほど多い。
  for(let i=0;i<6;i++){const t=-11.5+i*3.1;string([-25.8,Y(2.95),t],[-8.9,Y(3.0),t+(i%2?1.9:-1.6)],.40,[2,3,4,1],.34,.62,i)}
  // 紙の飾り。袖壁の東から西の青い壁へ。
  const paper=(a,c,sag)=>{const n=mobile?8:14,at=u=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u-sag*4*u*(1-u),a[2]+(c[2]-a[2])*u],m=Math.hypot(c[0]-a[0],c[2]-a[2]),o=[-(c[2]-a[2])/m*.075,(c[0]-a[0])/m*.075]
    for(let i=0;i<n;i++){const p=at(i/n),q=at((i+1)/n),u=[i/n*m,(i+1)/n*m];b.quad([p[0],p[1]-.075,p[2]],[q[0],q[1]-.075,q[2]],[q[0],q[1]+.075,q[2]],[p[0],p[1]+.075,p[2]],0x4fbfe6,K.paper,[u[0],u[1],u[1],u[0]]);b.quad([p[0]-o[0],p[1],p[2]-o[1]],[q[0]-o[0],q[1],q[2]-o[1]],[q[0]+o[0],q[1],q[2]+o[1]],[p[0]+o[0],p[1],p[2]+o[1]],0x3fb0dc,K.paper,[u[0],u[1],u[1],u[0]])}}
  for(let i=0;i<7;i++)paper([-13.4-i*1.2,Y(2.85),-17.6],[-15.2-i*1.7,Y(2.9),-11.3],.36+.05*(i%2));for(let i=0;i<5;i++)paper([-26.0,Y(2.75),-8.2+i*2.4],[-21.3,Y(2.95),-9.4+i*2.7],.32)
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

// つくもうどん EXPRESS。C棟1階の客席。西の黒い壁の傘、東の丸い印と障子、窓沿いの提灯、奥の注文台と冷蔵庫。
// 壁画・屏風の絵・卓上の絵は著作物のため描かず、地の色だけを置く。
export function udonRoom(b,glass,p,A,fx,mobile){
  const {room,ceil:C,top,t:S,door:d,east:E,edge,drop,counter:c,fridge:f,station,water,screen,lane,posts}=udon,y=v=>F1+v,W=8.64,N=8.6,H=2.75
  const OAK=0xcfb592,PLANK=0x8a684c,INK=0x1c1d21,GRAY=0x4a4d52,INOX=0xbfc5c9,BLUE1=0x2f7fb8,n=mobile?6:10
  b.poly(room,F1,0xc9b89d,26);b.quad([lane+.12,F1+.004,-7.9],[E,F1+.004,-7.9],[E,F1+.004,3.7],[lane+.12,F1+.004,3.7],0x5c5046,K.tile,.6);b.quad([21.42,F1+.006,-10.68],[25.95,F1+.006,-10.68],[25.95,F1+.006,-7.62],[21.42,F1+.006,-7.62],0x8f1f24,K.cloth)
  // 天井。露出した梁、銀色の蛇腹の管、黒い灯りのレール。
  b.poly(room,C,0x5b5e61,K.roof,0,-1);for(const t of [-7.7,-4.2,-.7])b.box((W+E)/2,t,4.56,4.8,E-W,.12,0x63666a,0,0,0,37)
  for(const [q,e] of [[[[11.2,4.3,-10.2],[11.0,4.36,-6.6],[11.5,4.3,-3],[11.2,4.38,2.1]],.17],[[[15.4,4.28,-10.2],[15.7,4.36,-7],[15.2,4.3,-3.2],[15.5,4.36,2.1]],.19],[[[20.2,4.3,-10],[19.9,4.38,-6],[20.3,4.3,-2],[20.1,4.36,2.1]],.17],[[[9,4.12,-8.6],[13.4,4.1,-8.9],[18.6,4.14,-8.5],[24.8,4.1,-8.8]],.14],[[[22.8,4.14,-7.2],[23.2,4.2,-3.4],[22.9,4.12,1.9]],.15]]){b.line(q,e,0xc9cdd0,K.metal,0,n);if(!mobile)for(let i=1;i<q.length;i++)for(let j=1;j<6;j++){const k=[0,1,2].map(m=>q[i-1][m]+(q[i][m]-q[i-1][m])*j/6),v=[0,1,2].map(m=>k[m]+(q[i][m]-q[i-1][m])*.012);b.rod(k,v,e*1.09,0x9ba0a4,K.metal,0,n)}}
  for(const t of [-9.1,-6.3,-3.3,-.5]){b.box((W+E)/2,t,3.56,3.60,E-W-.6,.035,INK);for(let s=9.4;s<E-.4;s+=mobile?3.4:1.7){b.cyl(s,t+.04,3.34,3.52,.045,.045,INK,0,0,7,0);b.cyl(s,t+.04,3.335,3.345,.04,.04,0xffe7bf,K.glow,1.45,7,2)}for(let s=11;s<E;s+=4.5)b.rod([s,3.6,t],[s,4.6,t],.007,INK,0,0,3)}
  // 窓の上の壁と、柱。
  wall(b,[26.2,-10.7],[W,-10.7],top+.02,C,0x6f7276);wall(b,[26.2,edge],[26.2,-10.7],top+.02,C,0x6f7276);b.quad([26.22,y(.12),udon.turn-.03],[26.22,y(.12),S+3*(udon.turn-S)/5+.03],[26.22,y(2.3),S+3*(udon.turn-S)/5+.03],[26.22,y(2.3),udon.turn-.03],0x6a5b4f)
  posts.forEach(([s,t],i)=>b.box(s,t,0,C,i===2?.22:.3,i===2?.22:.3,i===1?0x2a2b30:GRAY,0,0,0,15))
  // 西の壁。腰から下は明るい板、上に黒い長い板。両端に開いた傘が6本ずつ。中央の壁画は描かない。
  wall(b,[W,-10.8],[W,N],0,C,0x9d9a95);wall(b,[W+.02,-9.4],[W+.02,.35],0,y(1.12),0xd0c4b0,K.panel,.91);b.box(W+.05,-3.95,y(1.12),y(3.02),.06,8.7,0x25262a);b.box(W+.05,-4.5,y(1.12),y(1.16),.12,9.7,OAK,K.wood,1)
  const paper=(t,h,a,e)=>{const x=W+.09,m=mobile?10:18;b.rod([x,h,t],[x+.075,h,t],.315,a,0,0,m,.17);b.rod([x+.075,h,t],[x+.115,h,t],.17,e,0,0,m,.035);b.rod([x+.11,h,t],[x+.15,h,t],.03,INK,0,0,6)}
  const kasa=(t,list)=>list.forEach(([a,e],i)=>paper(t+(1-i%3)*-.68,y(i<3?2.62:1.82),a,e))
  kasa(-7.35,[[0xc23a34,0xe9e2da],[0x3a63b4,0xe4e6ee],[0x6d4a9c,0xe6dfe8],[0xb9cde4,0xe9edf2],[0xc8443c,0xefe5dc],[0x7a5aa6,0xe3d8ea]]);kasa(-.95,[[0x5a3a8a,0xcdbfe0],[0xe0b7a4,0xf0e3d8],[0x55b87c,0x86cfa2],[0x3f7ccc,0xe7e6ea],[0xd8483c,0xeadfda],[0x7f58ad,0xe8e2ee]])
  // 木の板壁と白い棚、給水の台。北は黒い壁。
  b.box(W+.04,1.3,0,y(3.02),.05,1.7,0xc79c58,K.wood,1);for(let i=0;i<5;i++)b.box(W+.12,1.35,y(1.7+i*.26),y(1.72+i*.26),.1,1.1,0xe9e2d2);for(const v of [.8,1.9])b.box(W+.12,v,y(1.66),y(2.8),.06,.03,0xe9e2d2);wall(b,[W+.03,2.15],[W+.03,c.t],0,C,INK)
  const tank=(s,t,h,k)=>{b.box(s,t,h,h+.50,k?.15:.26,k?.26:.15,BLUE1);b.box(s+(k?.08:0),t-(k?0:.08),h+.06,h+.20,k?.02:.11,k?.11:.02,0xeef3f6);b.box(s,t,h+.50,h+.53,k?.16:.27,k?.27:.16,0xe9eef1)}
  b.box(water[0],water[1],0,y(.93),water[2],water[3],OAK,K.wood);for(let i=0;i<3;i++)tank(water[0]-.05,water[1]-.35+i*.34,y(.93),1)
  // 返却と給水の台。明るい木の箱に戸が2枚、上に青い給水器3台と灰色の箱。
  {const [s,t,w,h]=station;b.box(s,t,0,y(1.05),w,h,OAK,K.wood);for(const v of [-1,1])for(const x of [-.55,0,.55])b.box(s+x,t+v*(h/2+.004),y(.12),y(.98),.008,.006,0x8f7a5e);for(const x of [-.12,.12])b.box(s+x,t-h/2-.01,y(.62),y(.74),.03,.02,INK);for(let i=0;i<3;i++)tank(s-.8+i*.2,t-.1,y(1.05),0);b.box(s+.25,t+.05,y(1.05),y(1.6),.8,.5,0xa9a8a4);fx.under(s,F1,t,w+.5,h+.5,.4)}
  // 東の壁。灯りに洗われた木の色の壁、丸い印、障子の格子、小さな額5枚。南の端は黒い小口。
  wall(b,[E,N],[E,edge],0,C,0xa58e76,K.spot,1.7);wall(b,[26.28,edge],[E,edge],0,C,INK);b.box(E-.02,edge+.06,0,y(3.4),.08,.16,INK)
  p.hang(A.logo,[E,-2.05],[E,-4.35],y(.40),y(2.70),.02,.05)
  {const a=-1.75,e=.05,l=y(.2),h=y(2.85);b.quad([E-.03,l,e],[E-.03,l,a],[E-.03,h,a],[E-.03,h,e],0xe7e3d6,K.glow,.62);for(let i=0;i<5;i++)b.box(E-.05,a+(e-a)*i/4,l,h,.05,.055,0x6e5238,K.wood,1);for(let i=0;i<7;i++)b.box(E-.05,(a+e)/2,l+(h-l)*i/6-.025,l+(h-l)*i/6+.025,.05,e-a+.05,0x6e5238,K.wood)}
  for(let i=0;i<5;i++)p.hang(A.view[i],[E,.88+i*.46],[E,.54+i*.46],y(1.22),y(1.50),.03,.04)
  // 待ち列の白い柱と鎖。
  {const m=6,q=i=>-5+i*8.2/m;for(let i=0;i<=m;i++){b.cyl(lane,q(i),F1,y(.05),.17,.13,0x1f1f22,0,0,n+2,1);b.cyl(lane,q(i),y(.05),y(.92),.026,.026,0xf1f1ee,0,0,6,0);b.ball(lane,y(.955),q(i),.042,.042,.042,0xf1f1ee,0,0,7,4);if(i)for(let j=0;j<6;j++){const h=u=>y(.86)-.30*4*u*(1-u)*.55,u=j/6,v=(j+1)/6;b.rod([lane,h(u),q(i-1)+u*8.2/m],[lane,h(v),q(i-1)+v*8.2/m],.011,0xeeeeea,0,0,3)}}}
  // 屏風。6つ折り、上は金、下は紺の地。絵は描かない。
  {const {l,r,t}=screen,m=6,w=(r-l)/m,z=i=>t+(i%2?.10:-.10);for(let i=0;i<m;i++){const a=[l+i*w,z(i)],e=[l+(i+1)*w,z(i+1)];wall(b,a,e,y(.02),y(1.45),0x2d4a87);wall(b,a,e,y(1.45),y(2.55),0xd3a93a);wall(b,[a[0],a[1]+.03],[e[0],e[1]+.03],y(0),y(2.58),INK);b.box(e[0],e[1],F1,y(2.58),.03,.05,INK,0,0,0,15);b.wall(a,e,y(2.55),y(2.585),.045,INK)}fx.under((l+r)/2,F1,t,r-l+.3,.7,.4)}
  // 窓際の花柄の台、鉢植え2つ、戸口の内側の立て看板、避難口の灯り。
  b.box(24.85,-10.25,F1,y(.74),2.3,.5,0x24402b,0,0,0,10);for(const v of [-1,1])p.hang(A.floral,v<0?[23.7,-10.5]:[26,-10],v<0?[26,-10.5]:[23.7,-10],F1,y(.72),.004,.03);b.box(24.85,-10.25,y(.72),y(.75),2.34,.54,OAK,K.wood)
  for(const [s,t,h] of [[24.35,-8.9,1.0],[25.35,-9.1,.8]]){b.cyl(s,t,F1,y(.42),.17,.21,0x26272a,K.gloss,0,n,1);b.cyl(s,t,y(.36),y(.38),.2,.2,0x3a2c20,0,0,n,1);for(let i=0;i<(mobile?7:12);i++){const a=i*2.4,k=.10+.05*(i%4),q=[s+Math.cos(a)*k*1.7,y(.75+h*(.35+.055*(i*5%12))),t+Math.sin(a)*k*1.7];b.rod([s+Math.cos(a)*.05,y(.38),t+Math.sin(a)*.05],q,.007,0x5b6a35,0,0,3);for(let j=0;j<(mobile?5:7);j++){const v=a+(j-3)*.52,x=Math.cos(v),z=Math.sin(v),L=.30-.03*Math.abs(j-3);b.quad(q,[q[0]+x*L*.5-z*.022,q[1]+.03,q[2]+z*L*.5+x*.022],[q[0]+x*L,q[1]-.07,q[2]+z*L],[q[0]+x*L*.5+z*.022,q[1]+.03,q[2]+z*L*.5-x*.022],i%3?0x3f6b2e:0x5a8a3c,K.leaf)}}fx.under(s,F1,t,.8,.8,.42)}
  {const a=[21.63,-9.98],e=[22.13,-9.90];for(const q of [a,e]){b.rod([q[0],F1,q[1]-.1],[q[0],y(1.32),q[1]],.013,INK,0,0,5);b.rod([q[0],F1,q[1]+.3],[q[0],y(1.3),q[1]],.013,INK,0,0,5)}p.both(A.menu,a,e,y(.34),y(1.30),.008,.12);fx.under(21.88,F1,-9.9,.7,.7,.3)}
  b.box(22.28,-10.25,2.98,3.16,.40,.05,0x1b8f58,K.glow,.95);b.box(22.12,-10.28,3.02,3.12,.05,.012,0xf4fff8,K.glow,1.1);b.rod([22.28,3.16,-10.25],[22.28,C,-10.25],.008,INK,0,0,3)
  // 窓沿いの丸い提灯。
  for(const [s,t] of [[9.7,-9.95],[10.9,-9.6],[13.1,-9.95],[14.5,-9.6],[16.8,-9.95],[19.1,-9.6],[20.6,-9.95],[23.9,-9.95],[25.2,-9.7]]){b.ball(s,y(2.36),t,.275,.255,.275,0xffe6b4,K.glow,1.02,mobile?9:14,mobile?5:8);b.cyl(s,t,y(2.60),y(2.63),.07,.07,INK,0,0,6,1);b.rod([s,y(2.63),t],[s,C,t],.005,INK,0,0,3)}
  // 天井から垂れる色布。写真で見えた色の帯だけを置く。
  for(const [s,t,a] of [[23.6,-1.6,0],[11.4,-5.4,.5]]){const col=[0xb8382c,0xd98a2e,0xe3b548,0x2f7382,0xb8382c],x=Math.cos(a),z=Math.sin(a),h=u=>y(3.95)-.30*4*u*(1-u);for(let i=0;i<5;i++){const q=(u,v)=>[s+x*(u-.5)*2.5-z*v*.7,h(u)+.03*v,t+z*(u-.5)*2.5+x*v*.7];b.quad(q(i/5,-1),q((i+1)/5,-1),q((i+1)/5,1),q(i/5,1),col[i],K.cloth)}}
  kitchen(b,glass,p,A,fx,mobile)
  for(const [s,t] of udonTables)fx.under(s,F1,t,1.55,1.6,.34)
}
// うどん店の奥。黒い下がり天井、木の枠の注文台、斜めの品書き3枚、銀色の厨房、右の黒い壁に冷蔵庫3台。
function kitchen(b,glass,p,A,fx,mobile){
  const {ceil:C,east:E,drop,counter:c,fridge:f}=udon,y=v=>F1+v,W=8.64,N=8.6,H=2.75,INK=0x1c1d21,PLANK=0x8a684c,OAK=0xb48d66,INOX=0xc3c9cc,m=(c.l+c.r)/2,w=c.r-c.l
  wall(b,[W,drop],[E,drop],H,C,INK);b.quad([W,H,drop],[E,H,drop],[E,H,c.t],[W,H,c.t],0x202125);for(let s=9.8;s<E;s+=2.1)b.cyl(s,3.6,H-.012,H-.003,.06,.06,0xffeccb,K.glow,1.4,8,2);b.box((W+E)/2,4.35,H-.05,H-.015,E-W-1,.035,INK);for(let s=10;s<c.r;s+=mobile?2.6:1.3){b.cyl(s,4.35,H-.24,H-.06,.045,.045,0x17171a,0,0,7,0);b.cyl(s,4.35,H-.245,H-.235,.04,.04,0xffe7bf,K.glow,1.4,7,2)}
  // 黒い壁に掛かる画面。映像は写さない。
  b.box(13.2,drop-.04,2.95,3.52,1.02,.06,INK);b.quad([12.72,2.98,drop-.075],[13.68,2.98,drop-.075],[13.68,3.49,drop-.075],[12.72,3.49,drop-.075],0xa9c4dc,K.glow,.85)
  // 厨房。奥と脇の銀色の壁、白い天井の直管、流し、鍋、棚、換気の箱。
  wall(b,[W,N-.02],[E,N-.02],0,C,INOX,K.panel,1.2);wall(b,[c.r+.15,N],[c.r+.15,c.t],0,H,INOX,K.panel,1.2);wall(b,[W+.02,c.t],[W+.02,N],0,H,INOX,K.panel,1.2);b.quad([W,H,c.t],[c.r+.2,H,c.t],[c.r+.2,H,N],[W,H,N],0xe2e4e4);for(const s of [10.6,13.4,16.2,18.6])b.box(s,6.5,H-.04,H-.005,1.2,.1,0xffffff,K.glow,1.3)
  b.box(m,8.1,0,y(.86),w-.3,.8,0xb4babd,K.metal);b.box(m,8.1,y(.86),y(.9),w-.2,.86,0xd3d7d9,K.metal);b.box(12.4,8.05,y(1.75),y(2.6),3.6,1,0xc9ced1,K.metal);b.box(17,8.2,y(1.45),y(1.49),4,.4,0xd3d7d9,K.metal);for(let i=0;i<4;i++)b.cyl(11.1+i*.85,8,y(.9),y(1.2+.08*(i%2)),.24,.24,0xaeb4b8,K.metal,0,mobile?8:14,1);for(let i=0;i<(mobile?5:9);i++)b.cyl(15.3+i*.42,8.2,y(1.49),y(1.62+.04*(i%3)),.11,.13,[0xf1efe8,0x3a5a9a,0xe3dccb][i%3],K.gloss,0,8,1);b.box(16.4,8,y(.9),y(1.36),.8,.6,0x33363a,K.metal);b.box(18.6,7.6,0,y(1.9),1.2,.7,0xc9ced1,K.panel,.6)
  // 注文台。灰茶の前板、木の天板、透明の仕切り、会計の端末3台。
  b.box(m,c.t+.35,0,y(c.h-.05),w,.62,0x716a64,K.panel,2.4);b.box(m,c.t+.33,y(c.h-.05),y(c.h),w+.04,.78,OAK,K.wood);glass.quad([c.l+3,y(c.h),c.t+.42],[c.r-2.6,y(c.h),c.t+.42],[c.r-2.6,y(c.h+.55),c.t+.42],[c.l+3,y(c.h+.55),c.t+.42],0xffffff,0,.02);fx.under(m,F1,c.t-.1,w,.9,.35)
  for(const s of [16.6,17.75,18.8]){b.box(s,c.t+.25,y(c.h),y(c.h+.03),.26,.24,INK);b.quad([s-.15,y(c.h+.05),c.t+.18],[s+.15,y(c.h+.05),c.t+.18],[s+.15,y(c.h+.25),c.t+.30],[s-.15,y(c.h+.25),c.t+.30],0x26272b,K.gloss);p.hang(A.till,[s-.1,c.t-.1],[s+.1,c.t-.1],y(1.42),y(1.70),.0,.15)}
  for(let i=0;i<(mobile?4:8);i++)b.box(c.l+.7+i*.42,c.t+.2,y(c.h),y(c.h+.05+.03*(i%3)),.34,.26,[0x2c2d31,0xb9b3a4,0x7d2f28][i%3])
  // 木の枠と、斜めに吊った品書き。左に受け渡し口の札。
  b.box((c.l+c.r)/2,c.t-.02,y(2.44),H,w+.5,.24,PLANK,K.wood);for(const s of [c.l-.1,c.r+.12])b.box(s,c.t+.05,0,H,.24,.42,PLANK,K.wood,1);b.box((W+c.l-.2)/2,c.t+.1,0,H,c.l-.2-W,.1,INK)
  for(let i=0;i<3;i++){const s=16.45+i*1.06,z=[c.t-.16,c.t-.50],h=[y(1.70),y(2.62)],g=(x,k,o=0)=>[s+x,h[k]+(k?1:-1)*o,z[k]];b.quad(g(-.52,0,.04),g(.52,0,.04),g(.52,1,.04),g(-.52,1,.04),PLANK,K.wood);p.lay(A.boards[i],[[-.48,0],[.48,0],[.48,1],[-.48,1]].map(([x,k])=>{const q=g(x,k);return [q[0],q[1]-.004,q[2]-.012]}),[0,-.33,-.94],.35,1.02);for(const x of [-.5,.5])b.rod([s+x,h[1],z[1]],[s+x,H,c.t-.3],.012,INK,0,0,4)}
  p.hang(A.pass,[14.5,c.t-.12],[15.28,c.t-.12],y(2.02),y(2.32),.006,.06);b.box(14.89,c.t-.1,y(2.0),y(2.34),.82,.02,0xb98d52,K.wood);for(const x of [14.6,15.2])b.rod([x,y(2.34),c.t-.1],[x,H,c.t-.1],.006,INK,0,0,3)
  // 冷蔵庫。白い枠、2枚の引き戸、5段のペットボトル。上に横長の品書き。
  wall(b,[c.r+.24,c.t+.26],[c.r+.24,f.t+.02],0,H,INK);wall(b,[c.r+.24,f.t+.02],[E,f.t+.02],y(1.98),H,INK);for(const [a,e] of [[c.r+.24,f.l],[f.r,E]])wall(b,[a,f.t+.02],[e,f.t+.02],0,y(1.98),INK)
  const k=(f.r-f.l)/3,tone=[0x7a2a2a,0x3a2436,0x9fd0ea,0xd8c23c,0xd9566a,0x8a4a1e,0x4f8f4a,0xe08a2a]
  for(let i=0;i<3;i++){const s=f.l+(i+.5)*k,z=f.t;b.box(s,z+.4,F1,y(1.98),k-.03,.74,0xf1f2f2,0,0,0,58);b.box(s,z+.03,F1,y(.44),k-.03,.03,0xeff0f0);b.box(s,z+.03,y(1.84),y(1.98),k-.03,.03,0xf4f5f5);for(const x of [-.30,.30])b.quad([s+x-.17,y(.1),z+.012],[s+x+.17,y(.1),z+.012],[s+x+.17,y(.34),z+.012],[s+x-.17,y(.34),z+.012],0x53575b,K.grid,.03)
    b.box(s,z+.62,y(.44),y(1.84),k-.1,.02,0xe9f0f3,K.glow,.72);for(const x of [-k/2+.03,0,k/2-.03])b.box(s+x,z+.05,y(.44),y(1.84),x?.05:.07,.06,0x2b2c30);for(const h of [.44,1.80])b.box(s,z+.05,y(h),y(h+.04),k-.05,.06,0x2b2c30)
    const q=mobile?5:10;for(let j=0;j<5;j++){const h=y(.50+j*.265);b.box(s,z+.34,h-.015,h,k-.1,.36,0xdfe4e6);for(let u=0;u<q;u++){const x=s-(k-.24)/2+u*(k-.24)/(q-1),col=tone[(j+(u>=q/2)*3+i*2)%8];b.cyl(x,z+.22,h,h+.165,.031,.031,col,K.gloss,0,5,0);b.cyl(x,z+.22,h+.165,h+.20,.022,.014,0xf0f2f2,0,0,5,1)}}
    glass.quad([s-k/2+.04,y(.46),z+.02],[s+k/2-.04,y(.46),z+.02],[s+k/2-.04,y(1.82),z+.02],[s-k/2+.04,y(1.82),z+.02],0xffffff,0,.02)}
  p.hang(A.fridge,[f.l,f.t-.02],[f.r,f.t-.02],y(2.01),y(2.72),.01,.12);fx.under((f.l+f.r)/2,F1,f.t+.1,f.r-f.l,.7,.35)
}
