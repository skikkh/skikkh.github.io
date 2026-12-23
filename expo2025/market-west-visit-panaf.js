// 2階 アフリカンダイニングホール PANAF'。来場者・協会・施工者の写真と防音工事の実施図を照合。
// 舞台、サイン枠、板の文字の大きさと高さは実施図の寸法。注文台まわりの植物・籐の灯り・品書き板は2025年9月末の状態。
import {F2,HEAD,hall,mural,stage,sign2,register,shop2,drums,stools,longs,sofas,lows} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
const YELLOW=0xd8b70f,YDARK=0xc3a20c,OAK=0xd9bd92,PIPE=0xa4a8aa,WHITE=0xf0efeb,BLACK=0x1d1e20,GREEN=0x12402f
const Y=v=>F2+v
// アフリカ大陸の輪郭（経度・緯度の概形）
export const africa=[[-17,14.7],[-16,20],[-13,27.5],[-9.5,30],[-6,35.8],[0,36],[10,37.3],[11,33.5],[15,32.3],[20,30.5],[23,32.5],[29,31],[34,31],[32.5,29.5],[35.5,24],[37.5,19],[43,12],[44.5,10.5],[51,11.8],[48,5],[41.5,-2],[39,-7],[40.5,-15],[35,-20],[35.5,-24],[32.7,-27],[30,-31.5],[25.5,-34],[18.5,-34.2],[15,-27],[12,-18],[13.5,-11],[9,-2],[9.5,4],[4,6.4],[-4,5.2],[-8,4.5],[-13,8.5]].map(([x,y])=>[(x+17)/68,(y+34.2)/71.5])
// 光る地図の板。at(u,v)→[s,y,t]
function map(b,T,at,back){
  const pts=africa.map(([u,v])=>new T.Vector2(u,v)),f=T.ShapeUtils.triangulateShape(pts,[])
  for(const [i,j,k] of f){const p=[i,j,k].map(n=>at(africa[n][0],africa[n][1]));b.quad(p[0],p[1],p[2],p[2],0xffffff,K.glow,1.12)}
  if(back)for(let i=0;i<africa.length;i++){const p=africa[i],q=africa[(i+1)%africa.length],o=back;b.quad(at(...p),at(...q),at(q[0],q[1],o),at(p[0],p[1],o),0xd9dee0,K.glow,.8)}
}
// 並んだ品物。a→b の線に沿い、奥行 d の棚へ置く。
export function goods(b,a,c,y,d,size,pal,seed=1,high=.2,k=0){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),r=Math.atan2(c[1]-a[1],c[0]-a[0]);let u=.02,i=Math.round(Math.abs(seed)*7)
  while(u<m-size*.6){const h=((i*2654435761)>>>0)/4294967296,w=size*(.62+.6*h),v=u+w/2;if(v+w/2>m)break
    if(h>.06)b.box(a[0]+Math.cos(r)*v,a[1]+Math.sin(r)*v,y,y+high*(.55+.45*(((i*40503)&255)/255)),w*.9,d*(.6+.35*h),pal[i%pal.length],k||K.pack,k?0:[0,0,1,1],r,31)
    u+=w;i++}
}
export function acTower(b,s,t,r){b.box(s,t,F2,Y(1.86),.6,.33,0xe9eaea,K.gloss,0,r);const c=Math.cos(r),e=Math.sin(r),o=[s+e*.17,t-c*.17];b.box(o[0],o[1],Y(1.42),Y(1.74),.5,.012,0x2a2c2e,0,0,r);for(let i=0;i<6;i++)b.box(o[0]+e*.008,o[1]-c*.008,Y(1.45+i*.05),Y(1.463+i*.05),.5,.012,0xc9cccd,0,0,r);b.box(o[0],o[1],Y(1.24),Y(1.34),.1,.012,0x394047,0,0,r);b.box(o[0],o[1],Y(.1),Y(.8),.5,.008,0xd6d8d8,K.grid,.022,r)}
function stool(b,s,t){
  b.cyl(s,t,Y(.68),Y(.725),.165,.172,0xb98149,K.wood,0,12);b.cyl(s,t,Y(.62),Y(.68),.05,.05,BLACK,K.metal,0,6,0)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,c=Math.cos(a),e=Math.sin(a);b.rod([s+c*.09,Y(.66),t+e*.09],[s+c*.2,F2,t+e*.2],.011,BLACK,K.metal,0,4)}
  const q=Array.from({length:9},(_,i)=>{const a=i*Math.PI/4+.5;return [s+Math.cos(a)*.17,Y(.24),t+Math.sin(a)*.17]});b.line(q,.009,BLACK,K.metal,0,4)
}
function drum(b,s,t,col,top=true){
  b.cyl(s,t,F2,Y(.88),.29,.29,col,K.drum,F2,18,1);for(const y of [.02,.30,.59,.86])b.cyl(s,t,Y(y-.012),Y(y+.012),.298,.298,col,K.gloss,0,18,3)
  if(top)b.cyl(s,t,Y(.885),Y(.925),.45,.45,OAK,K.wood,0,26,3)
}
function sofa(b,s,t,col,l){
  const k=K.cloth,m=l-.34;b.box(s+.05,t,Y(.13),Y(.41),.74,m,col,k);b.box(s-.33,t,Y(.13),Y(.80),.2,l-.1,col,k);b.rod([s-.33,Y(.80),t-l/2+.05],[s-.33,Y(.80),t+l/2-.05],.1,col,k,0,8)
  for(const v of [-1,1]){b.box(s+.03,t+v*(l/2-.09),Y(.13),Y(.52),.76,.17,col,k);b.rod([s-.33,Y(.53),t+v*(l/2-.09)],[s+.41,Y(.53),t+v*(l/2-.09)],.087,col,k,0,8);b.box(s+.07,t+v*m/4,Y(.40),Y(.475),.66,m/2-.02,col,k)}
  for(const x of [-.32,.34])for(const v of [-1,1])b.cyl(s+x,t+v*(l/2-.12),F2,Y(.13),.018,.026,0x5a3a22,K.wood,0,6,0)
}
function flower(b,s,t,y,a){
  b.rod([s,y+.05,t],[s,y+.55,t],.012,BLACK,K.metal,0,4);b.cyl(s,t,y+.02,y+.1,.05,.05,BLACK,K.metal,0,8,1)
  // 花びら五枚。薄い長円の板で、下からも斜めからも形が読める厚みを付ける。
  for(let i=0;i<5;i++){const r=a+i*Math.PI*.4;b.ball(s+Math.cos(r)*.165,y,t+Math.sin(r)*.165,.135,.02,.06,0xfffdf6,K.glow,1.3,14,2,r)}
  b.ball(s,y,t,.06,.022,.06,0xfffdf6,K.glow,1.3,10,2)
}
function rattan(b,s,t,y,r,h){
  b.rod([s,y+h,t],[s,9.0,t],.008,BLACK,0,0,4)
  const n=20,prof=[[.13,h],[.36,h*.88],[.78,h*.58],[1,h*.27],[.93,0]]
  for(let j=1;j<prof.length;j++)for(let i=0;i<n;i++){const [p,u]=prof[j-1],[q,v]=prof[j],a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2,A=[Math.cos(a),0,Math.sin(a)],C=[Math.cos(c),0,Math.sin(c)]
    b.quad([s+A[0]*r*q,y+v,t+A[2]*r*q],[s+C[0]*r*q,y+v,t+C[2]*r*q],[s+C[0]*r*p,y+u,t+C[2]*r*p],[s+A[0]*r*p,y+u,t+A[2]*r*p],0xc07d3c,K.rattan,[i/n,(i+1)/n,(i+1)/n,i/n],[A,C,C,A])}
  for(const [q,v] of [prof[0],prof[4]])for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2;b.rod([s+Math.cos(a)*r*q,y+v,t+Math.sin(a)*r*q],[s+Math.cos(c)*r*q,y+v,t+Math.sin(c)*r*q],.009,0x9a5f2a,K.wood,0,4)}
  b.ball(s,y+h*.45,t,.05,.06,.05,0xffd9a0,K.glow,1.4,8,4)
}
// 吊り鉢の植物。茎から左右へ開く細い葉を重ね、外側ほど垂らす。
function plant(b,s,t,y,r,seed,down=.5,dense=1){
  const n=Math.round(15*dense);b.cyl(s,t,y-.04,y+.1,.09,.12,0x5b3f2b,K.wood,0,10,2);b.rod([s,y+.1,t],[s,9.3,t],.005,BLACK,0,0,4)
  for(let i=0;i<n;i++){const a=i*2.4+seed,c=Math.cos(a),e=Math.sin(a),len=r*(.75+.5*(((i*37+seed*11)%10)/10)),g=[0x2f5b2b,0x3f7434,0x24482a,0x4f8a3e,0x376a35][i%5]
    const at=u=>[s+c*len*u,y+.1+.16*u-down*u*u*1.15,t+e*len*u],m=7
    for(let j=1;j<m;j++){const u=j/m,p=at(u),q=at(u+.12),w=.085*Math.sin(Math.PI*(.12+.82*u))+.02
      for(const v of [-1,1])b.quad(p,[p[0]-e*w*v+c*.03,p[1]-.012,p[2]+c*w*v+e*.03],[p[0]-e*w*1.5*v+c*.1,p[1]-.05,p[2]+c*w*1.5*v+e*.1],[q[0],q[1],q[2]],g,K.leaf)}
  }
}
export function vine(b,s,t,y,len,seed){for(let i=0;i<len/.09;i++){const a=i*2.1+seed,r=.05+.03*Math.sin(i),v=y-i*.09,c=Math.cos(a),e=Math.sin(a);b.quad([s+c*r-e*.04,v,t+e*r+c*.04],[s+c*(r+.1),v-.05,t+e*(r+.1)],[s+c*r+e*.04,v+.01,t+e*r-c*.04],[s+c*r*.3,v+.05,t+e*r*.3],[0x3b6b30,0x2b5529][i%2],K.leaf)}}
// 単管の枠。a→b は見る側から左→右。
function rig(b,a,c,uprights,heights,off=.12){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/m,(c[1]-a[1])/m],n=[d[1],-d[0]],at=(u,y,o=off)=>[a[0]+d[0]*u+n[0]*o,Y(y),a[1]+d[1]*u+n[1]*o]
  for(const u of uprights){b.rod(at(u,0,off-.055),at(u,3.256,off-.055),.0243,PIPE,K.metal,0,8);for(const y of heights)b.box(...((q)=>[q[0],q[2]])(at(u,0,off-.02)),Y(y-.035),Y(y+.035),.06,.06,0x8d9193,K.metal,0,Math.atan2(d[1],d[0]))}
  for(const y of heights)b.rod(at(0,y),at(m,y),.0243,PIPE,K.metal,0,8)
}
function yellowWall(b,a,c,h=3.92,girt=true){
  const m=Math.hypot(c[0]-a[0],c[1]-a[1]),d=[(c[0]-a[0])/m,(c[1]-a[1])/m],n=[d[1],-d[0]]
  b.quad([a[0],F2,a[1]],[c[0],F2,c[1]],[c[0],Y(h),c[1]],[a[0],Y(h),a[1]],YELLOW,K.panel,.91)
  if(girt)for(const y of [.62,1.32,2.02,2.72,3.4])b.wall([a[0]+n[0]*.03,a[1]+n[1]*.03],[c[0]+n[0]*.03,c[1]+n[1]*.03],Y(y),Y(y+.045),.06,YDARK)
}
const paper=[0xc7452f,0xe2a32a,0x2f7a4f,0x3a5aa5,0xe9dcc3,0x6d3a24,0x8a2d54,0x1f1c1c]

export function dining(T,b,glass,p,A,fx,mobile){
  const pitch=mobile?1.6:1
  // 床。磨いたコンクリートと黄色い案内線。
  b.poly([[46.4,0],[80.25,0],[80.25,9.62],[46.4,9.62]],F2,0xb1b2ae,K.concrete)
  for(const [s,t,w,d] of [[52.6,3.62,2.4,.05],[53.8,4.55,.05,1.86],[57.9,5.72,8.2,.05]])b.box(s,t,F2,F2+.003,w,d,0xd9b52a,0,0,0,16)

  // 西の黄色い壁。単管の枠と白いネオン管の文字、地図。
  yellowWall(b,[46.45,0],[46.45,5.86]);rig(b,[46.45,.72],[46.45,4.95],[.22,2.05,4.0],[1.18,1.34,1.6,1.78,2.12,2.46,2.62])
  p.hang(A.neon1,[46.45,.98],[46.45,4.12],Y(1.27),Y(2.60),.20,1,1.1);map(b,T,(u,v,o=0)=>[46.67-o,Y(2.28+v*.52),4.18+u*.5],.03)
  b.rod([46.52,F2,.92],[46.52,Y(3.3),.92],.045,0xb9b3a6,0,0,8);b.box(46.52,1.16,Y(1.28),Y(1.62),.1,.26,0xdedfdf);b.cyl(46.58,1.16,Y(1.40),Y(1.402),.05,.05,0xc02a22)
  acTower(b,46.72,.62,Math.PI/2)
  // 受付のドラム缶の台と黒い台。
  drum(b,47.35,1.35,GREEN);b.box(47.3,1.28,Y(.93),Y(1.12),.24,.3,BLACK,K.gloss);b.box(47.42,1.55,Y(.93),Y(.95),.2,.18,0xe9e9e6);drum(b,47.3,2.2,0x25272a,false);b.cyl(47.3,2.2,Y(.88),Y(.90),.29,.29,0x25272a,K.gloss,0,18,3)
  // 白い布を掛けた単管の物販台。
  {const s=46.98,t=3.65,g=[0x8a5a32,0x2b211b,0xb7793d,0xc9a26a,0x5c2f22];for(const x of [-.33,.33])for(const z of [-.96,.96])b.rod([s+x,F2,t+z],[s+x,Y(.98),t+z],.024,PIPE,K.metal,0,8);b.box(s,t,Y(.86),Y(.90),.74,2.06,0xf3f1ea,K.cloth);b.quad([s+.375,Y(.70),t-1.03],[s+.375,Y(.70),t+1.03],[s+.372,Y(.9),t+1.03],[s+.372,Y(.9),t-1.03],0xf3f1ea,K.cloth);b.box(s,t,Y(.36),Y(.385),.66,1.96,0xb89a6c,K.wood)
    for(let i=0;i<9;i++){const z=t-.88+i*.215,h=.1+.18*((i*5)%7)/7;if(i%3===1){b.cyl(s+.02,z,Y(.90),Y(.90+h*.7),.075,.115,g[i%5],K.wood,0,12,2)}else if(i%3===2){b.cyl(s,z,Y(.90),Y(.98+h),.045,.035,g[i%5],K.wood,0,8,1);b.ball(s,Y(1.01+h),z,.045,.06,.045,g[(i+1)%5],K.wood,0,8,5)}else goods(b,[s-.2,z-.08],[s-.2,z+.1],Y(.90),.3,.1,paper,i,.2)}
    for(let i=0;i<4;i++)b.cyl(s,t-.7+i*.46,Y(.385),Y(.47),.15,.18,[0xc09a5b,0x8d5f33][i%2],K.rattan,0,12,2)}
  for(const [t,y,c] of [[1.75,1.02,0xc8a979],[2.3,1.0,0xa37444],[4.86,1.18,0x5b3a26]]){b.box(46.62,t,Y(y-.36),Y(y),.1,.3,c,K.cloth);b.line([[46.62,Y(y),t-.1],[46.62,Y(y+.2),t-.04],[46.62,Y(y+.2),t+.04],[46.62,Y(y),t+.1]],.01,c,0,0,4)}
  b.rod([46.7,F2,5.05],[46.7,Y(1.1),5.05],.018,0xe8e8e6,0,0,6);b.box(46.7,5.05,Y(1.1),Y(1.42),.1,.16,0xe8e8e6,K.gloss)

  // 壁画。山の間隔15cmの波板を面として起こす。白い枠と灰色の裏。
  const waves=Math.round((mural.r-mural.l)/.15),n=waves*(mobile?2:4),w=mural.r-mural.l
  p.wrap(A.mural,u=>{const s=mural.l+w*u,f=u*waves*Math.PI*2,c=-Math.cos(f)*.45,l=Math.hypot(1,c);return [s,mural.t-.03-.021*Math.sin(f),c/l,-1/l]},n,F2+.02,mural.h)
  b.box(50.75,mural.t+.08,F2,mural.h+.04,w+.16,.1,0x8a8c8d);b.box(50.75,mural.t-.02,mural.h,mural.h+.08,w+.2,.14,WHITE);for(const s of [mural.l-.05,mural.r+.05])b.box(s,mural.t-.02,F2,mural.h+.08,.09,.16,WHITE)
  // 注文台。白い箱三台、端末と札、前面の貼り紙。奥は店員側。
  for(let i=0;i<3;i++){const s=register[0]-1.24+i*1.24,t=register[1];b.box(s,t,F2,Y(1.0),1.2,.6,WHITE);b.box(s,t,Y(1.0),Y(1.03),1.24,.64,0xf7f6f3,K.gloss)
    b.box(s-.25,t+.02,Y(1.03),Y(1.05),.2,.2,BLACK);b.box(s-.25,t+.06,Y(1.05),Y(1.25),.3,.02,BLACK,K.gloss,0,0);b.box(s+.2,t-.05,Y(1.03),Y(1.13),.09,.14,0x2a2c30);b.box(s+.42,t,Y(1.03),Y(1.19),.12,.015,0xf4f0e2)
    p.hang([A.beer,A.coffee,A.wifi][i],[s-.2,t-.3],[s+.2,t-.3],Y(.38),Y(.88),.006)}
  fx.under(register[0],F2,register[1],4.1,1.0)
  p.both(A.menuA,[47.5,5.1],[50.05,5.1],Y(2.40),Y(3.12),.01,.35);p.both(A.menuB,[52.35,5.1],[54.5,5.1],Y(1.80),Y(3.14),.01,.35)
  for(const [a,c] of [[47.5,50.05],[52.35,54.5]]){b.box((a+c)/2,5.1,Y(a<50?2.39:1.79),Y(a<50?3.13:3.15),c-a+.03,.014,BLACK);for(const s of [a+.25,c-.25])b.rod([s,Y(3.07),5.1],[s,9.3,5.1],.006,BLACK,0,0,4)}
  for(const [s,t,y,r,h] of [[48.7,3.5,7.98,.30,.40],[50.55,3.95,8.12,.23,.48],[52.75,3.4,7.95,.28,.31],[49.3,1.7,8.12,.22,.34]])rattan(b,s,t,y,r,h)
  for(const [i,[s,t]] of [[47.5,3.9],[48.0,2.5],[49.75,3.5],[51.55,3.9],[52.1,2.0],[53.7,4.3],[54.1,2.6],[48.5,1.0],[50.7,1.1]].entries()){plant(b,s,t,8.66,.42,i*3+1,.42,mobile?.7:1.25);if(!mobile||i%2)vine(b,s+.08,t+.05,8.6,.45+.22*(i%3),i)}
  // 列を分ける黄色いベルト。
  {const q=[[48.95,.7],[48.95,1.9],[48.95,3.1]];for(const [s,t] of q){b.cyl(s,t,F2,Y(.02),.16,.15,BLACK,K.metal,0,14,1);b.cyl(s,t,F2,Y(.92),.03,.03,BLACK,K.metal,0,8,1);b.box(s,t,Y(.86),Y(.93),.07,.07,0xe2be1d)}for(let i=1;i<3;i++)b.box(48.95,(q[i-1][1]+q[i][1])/2,Y(.87),Y(.92),.006,1.14,0xe2be1d)}

  kitchen(T,b,glass,p,A,fx,mobile)

  // 立食の卓。緑のドラム缶に丸い木の天板。一台は泥染めの布を巻く。
  drums.forEach(([s,t],i)=>{drum(b,s,t,i===1?0x16140f:GREEN);if(i===1)p.wrap(A.mud,u=>{const a=u*Math.PI*2;return [s+Math.cos(a)*.302,t+Math.sin(a)*.302,Math.cos(a),Math.sin(a)]},20,Y(.05),Y(.86));fx.under(s,F2,t,1.05,1.05,.45);if(i%4===2){b.box(s+.1,t-.05,Y(.925),Y(.945),.36,.26,0xb99b73,K.wood);b.cyl(s+.03,t-.05,Y(.945),Y(1.01),.055,.072,0xb98a55,0,0,12,1);b.cyl(s+.2,t+.02,Y(.945),Y(1.07),.03,.038,0xe9b44c,K.gloss,0,10,1)}})
  for(const [s,t] of stools)stool(b,s,t)
  // 長い卓と両側の腰掛け。
  for(const [s,t,w,d] of longs){b.box(s,t,Y(.905),Y(.945),w,d,OAK,K.wood,1);b.box(s,t,Y(.86),Y(.905),w-.12,d-.12,0x8f9496,K.metal);for(const z of [-d/2+.12,0,d/2-.12])for(const x of [-w/2+.08,w/2-.08])b.box(s+x,t+z,F2,Y(.86),.035,.035,0x8f9496,K.metal);b.box(s,t,Y(.2),Y(.225),.03,d-.24,0x8f9496,K.metal);fx.under(s,F2,t,w+.5,d+.4,.4)}
  for(let i=1;i<longs.length;i++)for(let j=0;j<4;j++)stool(b,(longs[i][0]+longs[i-1][0])/2+(j%2?.14:-.14),1.3+j*.72)

  // ソファ席。舞台へ向く。
  for(const [s,t,,c,l] of sofas){sofa(b,s,t,c,l);fx.under(s,F2,t,1.15,l+.3,.5)}
  for(const [i,[s,t,w,d]] of lows.entries()){b.box(s,t,Y(.40),Y(.44),w,d,0x5b3520,K.wood,1);for(const x of [-1,1])for(const z of [-1,1])b.box(s+x*(w/2-.05),t+z*(d/2-.06),F2,Y(.40),.025,.025,BLACK);fx.under(s,F2,t,w+.2,d+.2,.35);if(i%3===0){b.box(s,t+.1,Y(.44),Y(.455),.3,.42,0xb99b73,K.wood);b.cyl(s,t+.02,Y(.455),Y(.52),.07,.09,0xb98a55,0,0,12,1);b.cyl(s-.06,t+.24,Y(.455),Y(.58),.03,.037,0xf1e6cf,K.gloss,0,10,1)}}

  east(T,b,glass,p,A,fx,mobile);souvenir(b,p,A,fx,mobile);overhead(T,b,pitch,mobile)
}

// 受取口と厨房。下は波板、木の受け台、上は波板と単管の枠。奥の黄色い壁まで奥行を作る。
function kitchen(T,b,glass,p,A,fx,mobile){
  const l=55.4,r=63.2,t=6.55,m=(l+r)/2,w=r-l,SV=0xb4b9bc
  b.quad([l,F2,t],[r,F2,t],[r,Y(.98),t],[l,Y(.98),t],SV,K.wave,.076);b.box(m,t-.08,Y(1.0),Y(1.04),w,.62,OAK,K.wood);for(const y of [.05,.93])b.rod([l,Y(y),t-.05],[r,Y(y),t-.05],.024,PIPE,K.metal,0,8)
  b.quad([l,Y(2.28),t],[r,Y(2.28),t],[r,Y(3.28),t],[l,Y(3.28),t],SV,K.wave,.076);b.box(m,t+.02,Y(2.12),Y(2.28),w,.2,0x9da2a5,K.metal);b.box(m,t+.1,Y(3.28),9.45,w,.1,0x2b2c2f)
  for(const y of [2.26,3.30])b.rod([54.35,Y(y),t-.06],[r,Y(y),t-.06],.024,PIPE,K.metal,0,8);for(let i=0;i<6;i++){const s=l+w*i/5;b.rod([s,F2,t-.055],[s,Y(3.5),t-.055],.024,PIPE,K.metal,0,8)}
  for(let i=0;i<5;i++)b.box(l+.8+i*1.55,t-.13,Y(2.17),Y(2.2),1.15,.05,0xfffaf0,K.glow,1.3)
  p.hang(A.pick,[56.6,t],[58.5,t],Y(2.5),Y(2.98),.09,.25,1);p.hang(A.coffeeAd,[55.7,t],[56.0,t],Y(.48),Y(.9),.03);p.hang(A.beer,[59.9,t],[60.2,t],Y(.48),Y(.9),.03)
  // 受け台の上の紙器、トレイ、黒い戸口の布。
  for(let i=0;i<7;i++)for(let j=0;j<3+i%3;j++)b.cyl(57.2+i*.75,t-.02,Y(1.04+j*.05),Y(1.085+j*.05),.075,.095,0xb68a57,0,0,12,1)
  for(let i=0;i<10;i++)b.box(62.55,t-.06,Y(1.04+i*.018),Y(1.052+i*.018),.44,.34,0x9c7748,K.wood)
  p.hang(A.curtain,[54.46,t+.02],[55.34,t+.02],Y(.75),Y(2.24),.0);b.quad([54.36,F2,t+.25],[l,F2,t+.25],[l,Y(2.3),t+.25],[54.36,Y(2.3),t+.25],0x1e2023);b.box(54.88,t+.05,Y(2.3),9.45,1.06,.1,0x77797b)
  // 厨房の中。
  const back=9.42;b.quad([54.4,F2,back],[r,F2,back],[r,Y(3.9),back],[54.4,Y(3.9),back],YELLOW,K.panel,.91);b.quad([l-.02,F2,back],[l-.02,F2,t],[l-.02,Y(3.9),t],[l-.02,Y(3.9),back],0xdedfdd);b.quad([r,F2,t],[r,F2,back],[r,Y(3.9),back],[r,Y(3.9),t],0xdedfdd)
  for(const [s,w] of [[56.7,1.8],[58.7,1.7],[60.8,2]]){b.box(s,back-.42,F2,Y(.85),w,.7,0xaeb3b6,K.metal);b.box(s,back-.42,Y(.85),Y(.88),w+.03,.74,0xc6cacc,K.metal);b.box(s,back-.4,Y(2.05),Y(2.45),w+.1,.8,0xb7bcbf,K.metal);b.cyl(s,back-.35,Y(2.45),9.4,.16,.16,0xb7bcbf,K.metal,0,10,0);for(let i=0;i<3;i++){b.cyl(s-.5+i*.5,back-.45,Y(.88),Y(1.06+.06*(i%2)),.14,.14,[0x8f9598,0x2b2c2f,0xa6abae][i],K.metal,0,14,1)}}
  b.box(62.6,back-.4,F2,Y(1.95),.8,.7,0xc3c7c9,K.metal);b.box(62.6,back-.77,Y(.98),Y(1.0),.76,.02,0x4d5154);b.box(58.9,7.75,F2,Y(.86),5.2,.6,0xb2b7ba,K.metal);b.box(58.9,7.75,Y(.86),Y(.89),5.24,.64,0xc9cdcf,K.metal)
  for(const y of [1.42,1.75]){b.box(58.9,7.75,Y(y),Y(y+.025),5.2,.34,0xb7bcbf,K.metal);goods(b,[56.4,7.62],[61.4,7.62],Y(y+.025),.24,.13,[0xf1f0ec,0xe7e4dc,0xb0713c,0x303236,0xd9b23a],y>1.5?5:9,.24)}
  for(const s of [56.4,61.4])for(const t of [7.6,7.9])b.box(s,t,Y(.88),Y(1.78),.03,.03,0x9da2a5,K.metal)
  // 白い返却口。
  b.quad([r,F2,6.3],[63.75,F2,6.3],[63.75,Y(3.25),6.3],[r,Y(3.25),6.3],WHITE);b.quad([65.35,F2,6.3],[66,F2,6.3],[66,Y(3.25),6.3],[65.35,Y(3.25),6.3],WHITE);b.quad([63.75,F2,6.3],[65.35,F2,6.3],[65.35,Y(.86),6.3],[63.75,Y(.86),6.3],WHITE);b.quad([63.75,Y(1.55),6.3],[65.35,Y(1.55),6.3],[65.35,Y(3.25),6.3],[63.75,Y(3.25),6.3],WHITE)
  b.box(64.55,6.55,Y(.84),Y(.88),1.6,.7,0xc6cacc,K.metal);b.quad([63.75,Y(.86),7.1],[65.35,Y(.86),7.1],[65.35,Y(1.6),7.1],[63.75,Y(1.6),7.1],0x8b8f92);b.quad([r,F2,6.3],[r,F2,t],[r,Y(3.25),t],[r,Y(3.25),6.3],WHITE);b.quad([66,F2,6.3],[66,F2,9.6],[66,Y(3.25),9.6],[66,Y(3.25),6.3],WHITE)
  b.box(64.6,6.75,Y(3.25),9.45,2.8,.9,0x2b2c2f);p.hang(A.ret,[63.9,6.3],[65.2,6.3],Y(2.0),Y(2.4),.02);for(let i=0;i<4;i++)b.box(64.0+i*.36,6.42,Y(.88),Y(.9+.03*i),.3,.3,0x9c7748,K.wood)
  // 吊り下げた画面。
  for(const [s,t] of [[60.4,5.85],[65.6,5.8]]){b.box(s,t,Y(2.35),Y(3.07),1.24,.06,BLACK,K.gloss);p.hang(A.tv,[s-.59,t-.03],[s+.59,t-.03],Y(2.39),Y(3.03),.006,1,.95);for(const x of [-.3,.3])b.rod([s+x,Y(3.07),t],[s+x,9.35,t],.014,BLACK,K.metal,0,6)}
}

// 東の舞台。平台六枚（南北5.4m・東西1.8m・高さ.3m）と北東の段は実施図の寸法。
function east(T,b,glass,p,A,fx,mobile){
  const {s0,s1,t0,t1,h}=stage,S=80.2
  yellowWall(b,[S,9.6],[S,0]);yellowWall(b,[66,9.6],[S,9.6])
  b.box((s0+s1)/2,(t0+t1)/2,F2,Y(h-.02),s1-s0,t1-t0,0x1d1b1a);for(let i=0;i<6;i++)b.box((s0+s1)/2,t0+.45+i*.9,Y(h-.02),Y(h),s1-s0-.006,.894,0x5b3c26,K.wood);b.box(79.25,6.42,F2,Y(.15),.9,.3,0x4a3120,K.wood);fx.under(78.8,F2,3.57,2.2,5.8,.5)
  // サイン枠と文字板。北（左）から南へ。水平管は3.6m、縦管は約3.24m間隔。
  rig(b,[S,5.37],[S,1.77],[.18,3.42],[.254,.504,.754,1.104,1.404,1.634,1.934,2.164,2.464,2.694,2.994]);p.hang(A.neon2,[S,5.0875],[S,2.0525],Y(1.004),Y(3.094),.21,1,1.1)
  map(b,T,(u,v,o=0)=>[S-.24+o,Y(2.285+v*.88),2.66-u*.8],.03)
  acTower(b,79.98,.42,-Math.PI/2);acTower(b,79.98,6.85,-Math.PI/2)
  for(const [s,t] of [[79.5,.55],[79.5,6.05]]){b.rod([s,Y(h),t],[s,Y(1.45),t],.018,BLACK,K.metal,0,6);b.box(s,t,Y(1.45),Y(2.05),.32,.34,BLACK);b.box(s-.165,t,Y(1.5),Y(2.0),.01,.3,0x2c2d30,K.grid,.016)}
  // 従業員用の扉（閉）。幅約1.05m・高さ約2.02m。
  b.box(S-.02,7.62,F2,Y(2.06),.07,1.12,0x9a9c9c);b.box(S-.06,7.62,F2,Y(2.02),.03,1.02,0xb4b6b5,K.panel,2);b.rod([S-.09,Y(.98),7.2],[S-.09,Y(.98),7.34],.012,0xd0d2d3,K.metal,0,6);b.box(S-.06,8.55,Y(2.28),Y(2.46),.04,.34,0x2f8f55,K.glow,.9)
  b.box(S-.09,7.6,Y(2.12),Y(2.94),.06,1.42,BLACK,K.gloss);p.hang(A.tv2,[S-.12,8.27],[S-.12,6.93],Y(2.15),Y(2.91),.006,1,.9)
  // 木琴（バラフォン）と太鼓。
  {const a=[78.35,2.5],c=[78.35,4.1];for(let i=0;i<17;i++){const t=a[1]+.08+i*.09;b.box(78.35,t,Y(h+.66),Y(h+.685),.46-.013*i,.07,0x7a4b2a,K.wood);b.ball(78.35,Y(h+.55),t,.06-.0015*i,.075,.05,0xa9763d,K.wood,0,6,4)}for(const t of [a[1],c[1]]){b.box(78.35,t,Y(h+.4),Y(h+.62),.5,.03,0x4a2c1b,K.wood);for(const x of [-.22,.22])b.rod([78.35+x,Y(h),t],[78.35+x*.9,Y(h+.62),t],.015,0x4a2c1b,K.wood,0,6)}
    for(const [s,t,r,hh,c] of [[78.9,1.75,.21,.6,0x7c3f22],[78.6,1.35,.17,.5,0x96502b],[78.8,5.0,.2,.62,0x5e2e1d],[79.0,5.5,.16,.48,0x8b4a28]]){b.cyl(s,t,Y(h),Y(h+hh*.55),r*.62,r*.55,c,K.wood,0,14,0);b.cyl(s,t,Y(h+hh*.55),Y(h+hh),r*.55,r,c,K.wood,0,14,0);b.cyl(s,t,Y(h+hh),Y(h+hh+.012),r+.01,r+.01,0xe7dcc4,0,0,14,1)}
    b.rod([78.05,Y(h),3.3],[78.05,Y(1.62),3.3],.012,BLACK,K.metal,0,6);b.rod([78.05,Y(1.62),3.3],[77.98,Y(1.74),3.34],.02,0x34363a,K.metal,0,8);b.cyl(78.05,3.3,Y(h),Y(h+.02),.14,.13,BLACK,K.metal,0,12,1)}
  // 北の壁の布と額、衣装掛け。
  for(const [r,a,c,l,hh] of [[A.wax0,72.0,73.4,.75,3.0],[A.wax1,76.3,77.8,1.55,2.55],[A.wax2,74.3,75.4,.3,1.5]]){b.box((a+c)/2,9.52,Y(l),Y(hh),c-a,.04,WHITE);p.hang(r,[a,9.5],[c,9.5],Y(l),Y(hh),.008)}
  windowDisplay(b,mobile)
  acTower(b,62.35,.42,Math.PI);for(const [s,t] of [[68.4,.45]]){b.rod([s,F2,t],[s,Y(1.5),t],.018,BLACK,K.metal,0,6);b.box(s,t,Y(1.5),Y(2.1),.3,.32,BLACK)}
}

// 6月の客席側写真と9月末の正面。窓辺の丸い品は掛け輪と中身を分ける。
// その西の長方形の吊り物は写真で読める色と輪郭まで。図柄・文字は補わない。
function windowDisplay(b,mobile){
  const rail=Y(2.34)
  for(const [i,s] of [69.6,71.4,72.33,74.15,75.97].entries()){
    const r=[.13,.16,.30,.14,.15][i],y=Y(1.69-.10*(i%2)),t=.17
    const c=[0x352620,0x845537,0x3f352e,0x633b28,0x3b2921][i]
    b.line([[s-r*.45,y+r*.85,t],[s-r*.55,y+r+.11,t],[s,y+r+.19,t],[s+r*.55,y+r+.11,t],[s+r*.45,y+r*.85,t]],.014,c,K.cloth,0,5)
    b.rod([s,y+r+.19,t],[s,rail,.062],.005,BLACK,0,0,4)
    b.ball(s,y,t,r,r,.057,c,K.cloth,0,mobile?10:16,6)
    for(const z of [-1,1])b.ball(s,y,t+z*.042,r*.71,r*.71,.036,i===2?0x685447:0x996b45,K.wood,0,mobile?8:12,4)
  }
  const colors=[0x342c29,0x1d4e60,0xa36850,0x34526a,0x906849,0x594433,0x936447]
  for(const [i,color] of colors.entries()){
    const s=53.221+27.298*(10.5+i)/30,top=rail-.17,bottom=Y(.92+.05*(i%3))
    const n=mobile?6:12
    for(const x of [s-.24,s+.24])b.rod([x,rail,.06],[x,top,.154],.006,BLACK,0,0,4)
    b.rod([s-.355,top,.154],[s+.355,top,.154],.012,0x715334,K.wood,0,6)
    const at=(j,y)=>[s-.32+.64*j/n,y,.156+.016*Math.cos(j/n*6*Math.PI)]
    for(let j=0;j<n;j++)b.quad(at(j,bottom),at(j+1,bottom),at(j+1,top),at(j,top),color,K.cloth)
  }
}

// みやげ店「PANAF' African Souvenir Shop」。木目の壁と黒い枠の棚。
function souvenir(b,p,A,fx,mobile){
  const {l,r,t0,t1}=shop2,OAKW=0xcfae7f,top=2.62
  b.quad([l,F2+.004,t0-.1],[r,F2+.004,t0-.1],[r,F2+.004,t1],[l,F2+.004,t1],0xc9ab80,K.plank);b.quad([l,F2,t1],[r,F2,t1],[r,Y(top),t1],[l,Y(top),t1],OAKW,K.wood,1);b.box(r+.03,(t0+t1)/2,F2,Y(top),.06,t1-t0,OAKW,K.wood,1)
  p.hang(A.souvenir,[67.35,t1],[68.75,t1],Y(1.62),Y(2.16),.03)
  b.box(67.75,8.95,F2,Y(.95),.55,.7,0x4b3529,K.wood,1);b.box(67.75,8.95,Y(.95),Y(.98),.6,.75,0x3a2a22,K.wood);b.box(67.7,8.95,Y(.98),Y(1.2),.3,.05,BLACK,K.gloss)
  // 両側の棚。四隅の黒い枠と五段の板、実際に並ぶ品物。
  for(const [s,side] of [[l+.25,1],[r-.24,-1]]){
    for(const t of [t0+.08,(t0+t1)/2,t1-.06])for(const x of [-.2,.2])b.box(s+x,t,F2,Y(2.5),.03,.03,BLACK)
    b.quad([s-side*.21,F2,t0+.08],[s-side*.21,F2,t1-.06],[s-side*.21,Y(2.5),t1-.06],[s-side*.21,Y(2.5),t0+.08],OAKW,K.wood,1)
    for(const [i,y] of [.3,.75,1.2,1.62,2.02].entries()){b.box(s,(t0+t1)/2,Y(y-.03),Y(y),.42,t1-t0-.14,OAK,K.wood,1);goods(b,[s,t0+.14],[s,t1-.12],Y(y),.3,side>0?.12:.09,side>0?[0xb9824b,0xf0ede4,0x2f6fae,0xcaa06a,0xe5e2da,0x7c4a28]:[0x20242c,0xb4452f,0x2f6b8a,0xd9a441,0x6a3f86,0x1b5a49],i*3+(side>0?1:8),.24)}
    for(let i=0;i<5;i++)b.box(s,t0+.35+i*.46,Y(2.5),Y(2.5+.26+.06*(i%2)),.34,.36,[0xa3262a,0x1f2024,0x7d2b2b,0x33363d,0xb5512f][i],K.cloth)
  }
  // 奥の壁の金網に掛けた鞄と首飾り。
  b.quad([68.9,Y(.4),t1-.04],[69.75,Y(.4),t1-.04],[69.75,Y(2.4),t1-.04],[68.9,Y(2.4),t1-.04],0x3c3f42,K.grid,.09)
  for(let i=0;i<12;i++){const s=69.02+(i%3)*.27,y=2.1-Math.floor(i/3)*.46,c=[0x23262b,0x8c3a24,0xb98b3e,0x3c5a7d,0x6b2f45][i%5];b.box(s,t1-.11,Y(y-.3),Y(y-.04),.2,.08,c,K.cloth);b.line([[s-.07,Y(y-.05),t1-.1],[s-.03,Y(y+.07),t1-.07],[s+.03,Y(y+.07),t1-.07],[s+.07,Y(y-.05),t1-.1]],.006,c,0,0,4)}
  // 店の前の衣装掛け。
  {const a=68.25,c=69.65,t=6.45;b.rod([a,Y(1.62),t],[c,Y(1.62),t],.016,PIPE,K.metal,0,8);for(const s of [a,c]){b.rod([s,Y(.05),t],[s,Y(1.62),t],.016,PIPE,K.metal,0,8);b.rod([s,Y(.05),t-.24],[s,Y(.05),t+.24],.014,BLACK,K.metal,0,6)}
    for(let i=0;i<14;i++){const s=a+.08+i*.095,q=[A.wax0,A.wax1,A.wax2,A.wax3][i%4];b.box(s,t,Y(.78),Y(1.5),.035,.44,paper[i%8],K.cloth);if(i===0||i===13)p.hang(q,i?[s+.018,t-.2]:[s-.018,t+.2],i?[s+.018,t+.2]:[s-.018,t-.2],Y(.8),Y(1.48),.004)}
    for(const s of [68.6,69.2])p.hang(s<69?A.wax3:A.wax1,[s-.2,t-.23],[s+.2,t-.23],Y(.84),Y(1.48),.0);fx.under(68.95,F2,t,1.7,.6,.35)}
  for(let i=0;i<4;i++){const s=66.9+i*.85;b.cyl(s,7.05,Y(2.86),Y(3.0),.035,.045,BLACK,K.metal,0,8,3);b.rod([s,Y(3.0),7.05],[s,9.3,7.05],.008,BLACK,0,0,4)}
}

// 天井。屋根裏まで見せる鉄骨の束・配管・ダクト・配線棚と、花形の白い灯り。
function overhead(T,b,pitch,mobile){
  const top=9.47,N=9.6,STEEL=0xc4c7c7;b.poly([[46.4,0],[80.25,0],[80.25,N],[46.4,N]],top,0xa9acae,K.roof,0,-1)
  b.quad([46.45,mural.h,N],[54.4,mural.h,N],[54.4,top,N],[46.45,top,N],0x3a3b3e);b.quad([46.45,F2,5.86],[46.45,F2,N],[46.45,top,N],[46.45,top,5.86],YELLOW,K.panel,.91)
  for(let s=47.2;s<80;s+=1.82*pitch){
    for(const y of [9.02,9.4])b.box(s,N/2,y-.025,y+.025,.05,N-.1,STEEL,K.metal);const n=mobile?12:21;for(let i=0;i<n;i++){const a=.1+(N-.2)*i/n,c=.1+(N-.2)*(i+1)/n;b.rod([s,i%2?9.4:9.02,a],[s,i%2?9.02:9.4,c],.011,STEEL,K.metal,0,4)}
  }
  for(const t of [.95,2.85,4.75,6.65,8.55])b.rod([46.5,8.93,t],[80.1,8.93,t],.024,STEEL,K.metal,0,6)
  for(const [t,y,r,c] of [[2.05,8.98,.15,0xcac5b6],[5.05,9.0,.19,0xcac5b6],[7.6,9.02,.17,0xb8bdc0]]){b.rod([46.6,y,t],[80,y,t],r,c,K.metal,0,12);for(let s=48;s<80;s+=2.7)b.rod([s-.03,y,t],[s+.03,y,t],r+.012,0xa9a698,K.metal,0,12)}
  for(const t of [3.45,3.85]){b.box(63.3,t,8.86,8.93,33.4,.018,STEEL,K.metal)}for(let s=46.8;s<80;s+=mobile?.7:.35)b.box(s,3.65,8.87,8.885,.025,.4,STEEL,K.metal);b.box(63.3,3.6,8.888,8.92,33,.16,0x2a2c2e)
  for(const [t,y] of [[1.45,8.84],[6.1,8.9]])b.rod([46.6,y,t],[80,y,t],.017,0x8f4a3a,K.metal,0,6)
  for(const t of [1.15,3.05,4.35])for(let s=47.4;s<79;s+=1.55)b.box(s+.6,t,8.70,8.725,1.4,.035,0xfff1d8,K.glow,1.08)
  for(const [j,t] of [1.75,3.9,5.75].entries())for(let i=0;i<14;i++){const s=47.9+i*2.36+(j%2)*1.1;if(s>79.4||t>5.5&&s>52&&s<54.6)continue;flower(b,s,t,Y(2.82)+(i%3)*.05,i*.7+j)}
  for(const t of [7.7])for(let i=0;i<5;i++)flower(b,67.4+i*2.4,t,Y(2.86),i)
  // 舞台を照らす器具。
  b.rod([76.4,8.62,.8],[76.4,8.62,6.6],.024,BLACK,K.metal,0,8);for(let i=0;i<5;i++){const t=1.2+i*1.2;b.box(76.45,t,8.28,8.55,.26,.2,BLACK);b.rod([76.52,8.36,t],[76.68,8.27,t],.085,0x2e3033,K.metal,0,10)}
  for(const s of [58.2,66.8,73.6]){b.cyl(s,4.8,8.55,8.62,.06,.06,0x5b3f2b,K.metal,0,8,3);for(let i=0;i<5;i++){const a=i*1.2566+s;b.box(s+Math.cos(a)*.36,4.8+Math.sin(a)*.36,8.565,8.575,.56,.12,0x4b3426,K.wood,0,a)}b.rod([s,8.62,4.8],[s,9.3,4.8],.012,BLACK,0,0,4)}
}
