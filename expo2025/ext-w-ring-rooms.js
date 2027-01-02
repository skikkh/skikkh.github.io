// 大屋根リングの上の5か所のトイレ（41〜45）の前室。床板、壁、梁、扉、案内板、点字ブロック、ごみ箱、消火栓の箱。
// 寸法は協会の360度実写 760（43番の前室の手前）から読み、730（41）、748（42）、766（44）、779（45）で同じ型を確かめた。
// t は通路の中心からの左右（案内板の側が正）、r は会場の中心からの距離、高さは前室の床から。
import * as T from './lib/three.module.min.js'
import {letterSheet} from './ext-common-l-print.js'

// 杉の色は2通り。雨のかからないくぼみと梁は蜂蜜色、日と雨の当たる通路の壁は白く褪せる（協会の実写5地点と、来場者の昼の写真で同じ）。
const HONEY=0xc67f45,PALE=0xf2c8a2,WALL=PALE,BEAM=HONEY,PLANK=0xcbb19c,STEEL=0xb9bab8,BOARD=0x3a3a3c,FRAME=0xc6b498,WHITE=0xe9e7e1,BLACK=0x232323
export const roomWall=PALE,roomHoney=HONEY,roomPlank=PLANK
// 案内板は、確かめられた物だけを描く。白い角丸の中の男性の図記号。下の細かい字と図は読めないので描かない。
const W=600,H=1690,TW=1960
// 手すりの柱の「座り込み禁止」の札。小さい英字は読めないので描かない（未確認）。
const TAG=[120,566]
const tag=ink=>p=>{
  p.box(0,0,...TAG,'#ebe9e8')
  p.oval(60,66,42,42,ink);p.oval(60,66,34,34,'#ebe9e8')
  p.oval(57,46,7,7,ink);p.line(ink,10,'M56 58L52 76L68 80L74 94');p.line(ink,7,'M56 60L70 68');p.line(ink,8,'M31 37L89 95')
  ;[...'座り込み禁止'].forEach((c,i)=>p.text(c,38,130+i*68,44,46,'#4a4650',500))
}
// 銀色の箱の「消火器」と赤い印。箱の下の小さい英字は読めない（未確認）。
const FIRE=[200,100]
const fire=p=>{p.box(0,0,...FIRE,'#b9b6b0');p.text('消火器',14,26,92,28,'#c8584c',500);p.box(134,10,56,80,'#cf3b36');p.box(156,34,14,44,'#f4efe9');p.box(159,24,8,10,'#f4efe9')}
// ごみ箱の前面。燃やすごみと、ペットボトル・かん。貼り紙の細かい字と二次元コード、下の札の印は読めないので無地（未確認）。
const BIN=[550,690]
const bin=k=>p=>{
  p.box(0,0,...BIN,'#c9bba9');p.line('#a89b8b',2,'M0 30H550')
  p.box(66,70,140,190,'#f0e6d4');for(const d of ['M66 100V70H130','M206 100V70H170'])p.line(d[1]==='6'?'#c0303a':'#3a2f66',6,d);p.line('#3a2f66',6,'M66 240V260H100')
  p.box(66,570,130,100,'#f3e9d8')
  if(!k){p.shape('#3f3b38','M332 66C322 100 288 120 290 168C291 206 314 224 334 224C358 224 380 206 380 168C380 146 370 130 364 118C362 132 356 140 346 140C338 120 344 96 332 66Z');p.shape('#c9bba9','M334 166C326 182 316 186 316 200C316 212 324 218 334 218C345 218 353 212 353 200C353 186 342 182 334 166Z')
    p.text('燃やすごみ',276,296,116,27,'#3f3b38',500)}
  else{p.box(272,86,18,18,'#3f3b38');p.round(260,110,42,120,10,'#3f3b38');p.round(266,116,30,108,7,'#c9bba9');p.text('ペットボトル',222,272,124,25,'#3f3b38',500)
    p.round(424,66,36,132,14,'#3f3b38');p.oval(442,84,14,14,'#c9bba9');p.oval(445,86,7,7,'#3f3b38');p.text('かん',421,250,46,25,'#3f3b38',500)}
}
const draw=man=>p=>{
  p.box(0,0,W,H,'#343536')
  p.box(215,60,170,170,'#ece8e0');p.box(233,78,134,134,'#2b2624')
  p.round(115,258,370,370,22,'#efe9e2')
  if(!man)return
  p.oval(300,308,21,21,'#2f3a4a')
  p.round(252,342,96,140,26,'#2f3a4a');p.box(270,440,26,160,'#2f3a4a');p.box(304,440,26,160,'#2f3a4a')
}
export function ringRoom({kit,light,o,a,b,c,end,sill,top,hi}){
  const {at,h0,h1:y,id}=o
  const side=(()=>{const [x0,z0]=at(0,330),[x1,z1]=at(1,330),[x2,z2]=at(0,331);return (x1-x0)*(z2-z0)-(z1-z0)*(x2-x0)>0?1:-1})()
  const lift=r=>h0+(y-h0)*Math.max(0,Math.min(1,(r-314.9)/14.8))
  // 上を向いた板。角の順は左右の裏返しに合わせる。
  const plate=(t0,t1,r0,r1,h,color,kind='普通',f=lift)=>{
    const q=[[t0,r0],[t1,r0],[t1,r1],[t0,r1]].map(([t,r])=>{const [x,z]=at(t,r);return [x,f(r)+h,z]})
    kit.surface(q,side>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],color,kind)
  }
  const strip=(t0,r0,t1,r1,lo,h,d,color,kind='普通',solid=false)=>kit.strip(at(t0,r0),at(t1,r1),y+lo,y+h,d,color,kind,solid)
  const flat=()=>sill,up=o.drop?sill:y
  // 前室の床。リング屋上の歩廊と同じ、長手の板。
  plate(-1.338,1.338,329.9,end,.012,PLANK,'床',()=>y)
  if(id===41)plate(-1.338,1.338,329.48,329.9,.004,PLANK,'床',()=>y)
  // 床の高さは、41番の両側と42番の片側だけ9cm低い（重ねた会場で測った）。実写730・748・760では、開口の中まで木の床が続く。
  const left=id===42?()=>y:flat
  plate(-2.07,-1.338,329.99,b,.012,PLANK,'床',left);plate(1.338,2.07,329.99,a,.012,PLANK,'床',flat);plate(1.31,2.62,c,end,.012,PLANK,'床',flat)
  // 43番は、壁の線の淡い帯が開口の前まで続く（来場者の写真）。
  if(id===43)plate(-1.34,-1.23,329.99,b,.014,0xe8bd86,'床',()=>y)
  // 壁。案内板の側は、扉の所だけ奥へ下がる。
  const d0=a+.68,d1=a+1.85
  const wall=(t0,r0,t1,r1,lo=sill-y,h=hi)=>strip(t0,r0,t1,r1,lo,h,.103,WALL,'板壁',lo<.1)
  wall(1.39,a,1.39,d0);wall(1.39,d1,1.39,c);wall(1.39,d0,1.39,d1,2.08,hi)
  wall(-1.39,b,-1.39,end);wall(-1.39,a,-1.39,b,2.3,hi)
  // 左の壁ぎわの、褪せていない床の帯。
  plate(-1.34,-1.23,b,end,.014,0xe8bd86,'床',()=>y)
  // 扉。枠は灰みの淡い茶、扉は同じ色で、縦の長い引手と、小さな図記号の札が付く。
  strip(1.44,d0+.02,1.64,d0+.02,0,2.08,.04,FRAME);strip(1.44,d1-.02,1.64,d1-.02,0,2.08,.04,FRAME)
  strip(1.62,d0,1.62,d1,0,2.08,.045,FRAME,'普通',true)
  kit.slab([at(1.34,d0),at(1.66,d0),at(1.66,d1),at(1.34,d1)],y+2.05,y+2.08,FRAME)
  strip(1.592,d1-.30,1.592,d1-.285,.03,2.02,.012,BLACK)
  const pt=(t,r,h)=>{const [x,z]=at(t,r);return [x,y+h,z]}
  kit.pipe(pt(1.535,d1-.16,.77),pt(1.535,d1-.16,1.19),.013,STEEL,'鋼板',8)
  for(const h of [.80,1.16])kit.pipe(pt(1.535,d1-.16,h),pt(1.60,d1-.16,h),.008,STEEL,'鋼板',6)
  strip(1.47,d1-.043,1.585,d1-.043,1.94,2.055,.006,WHITE);strip(1.485,d1-.048,1.57,d1-.048,1.955,2.04,.006,BLACK)
  strip(1.32,a+1.02,1.32,a+1.10,2.25,2.39,.05,0xa09a92)
  // 梁。手前の太い梁はリングの木組みにある。扉の先と、奥の手すりの上の2本。
  strip(-1.34,b-.2,1.34,b-.2,2.06,2.48,.12,BEAM,'梁');strip(-1.34,end-.45,1.34,end-.45,2.07,2.31,.12,BEAM,'梁')
  // ごみ箱の並ぶくぼみの天井と、端の銀色の箱。
  kit.slab([at(-2.12,a),at(-1.34,a),at(-1.34,b),at(-2.12,b)],y+2.24,y+2.30,0xdcb48c,'普通')
  strip(-1.63,b-.19,-1.40,b-.19,0,.64,.25,0x8f8e8c,'鋼板',true)
  // ごみ箱2台（41〜43番の実写にある）。黒い胴、淡い前板、斜めの投入口。
  const bins=id<44?[b-1.53,b-.95]:[],N=8,bow=k=>.055*(1-(2*k/N-1)**2)
  for(const r of bins){
    const w=.55,front=k=>-1.615+bow(k),top=k=>-1.79+bow(k)*.6,R=k=>r+w*k/N
    const quad=(q,col)=>kit.surface(q,side>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],col,'普通')
    const row=(f,h0,g,h1,col)=>{for(let k=0;k<N;k++)quad([pt(f(k),R(k),h0),pt(f(k+1),R(k+1),h0),pt(g(k+1),R(k+1),h1),pt(g(k),R(k),h1)],col)}
    row(k=>front(k)-.03,0,front,.09,0x9d9184);row(front,.78,k=>front(k)-.012,.815,0xc9bba9);row(k=>front(k)-.012,.815,top,1.09,0xc9bba9);row(top,1.09,()=>-1.86,1.10,0x3a3632)
    const slope=(x,v)=>{const k=x/w*N,a=front(k)-.012,c=top(k);return pt(a+(c-a)*v+.004,r+x,.815+.275*v+.003)}
    const patch=(x0,x1,v0,v1,col,o=0)=>{const n=6;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n;quad([slope(a,v0),slope(c,v0),slope(c,v1),slope(a,v1)].map(([x,h,z])=>{const [X,Z]=at(o,330),[X0,Z0]=at(0,330);return [x+X-X0,h+o,z+Z-Z0]}),col)}}
    patch(.05,.50,.09,.86,0x6d7073);patch(.273,.277,.09,.86,0x45484b,.002);patch(.10,.245,.22,.74,0x17171a,.003);patch(.305,.45,.22,.74,0x17171a,.003)
    // 黒い胴。側面は前の丸みの手前まで。
    for(const [x,e]of [[r,1],[r+w,-1]]){const P=[[-1.645,0],[-1.615,.09],[-1.627,.815],[-1.79,1.09],[-1.86,1.10],[-2.03,1.02],[-2.03,0]].map(([t,h])=>pt(t,x,h)),F=[];for(let i=1;i<P.length-1;i++)F.push(0,i,i+1,0,i+1,i);kit.surface(P,F,0x2a2624,'普通')}
    quad([pt(-1.86,r,1.10),pt(-1.86,r+w,1.10),pt(-2.03,r+w,1.02),pt(-2.03,r,1.02)],0x2a2624)
    kit.collide(at(-1.80,r),at(-1.80,r+w),.44)
  }
  // 反対側の壁の消火栓の箱（上の扉に赤い灯りと換気の切り込み）と、灰色の金属の扉。位置は2台のカメラで合わせた。箱の赤い字は読めない（未確認）。
  const h0b=b+1.23,h1b=b+2.08,mid=(h0b+h1b)/2
  strip(-1.33,h0b,-1.33,h1b,.09,1.50,.02,0x8b8e92,'鋼板');strip(-1.318,h0b,-1.318,h1b,1.155,1.167,.006,BLACK);strip(-1.32,h0b,-1.32,h1b,1.49,1.515,.05,0xa9acae)
  strip(-1.318,mid-.028,-1.318,mid+.028,1.265,1.405,.012,0xc0655c)
  for(const e of [-1,1])for(let k=0;k<6;k++)strip(-1.316,mid+e*.235-.033,-1.316,mid+e*.235+.033,1.255+k*.028,1.267+k*.028,.008,0xe4e4e2)
  for(const e of [-1,1])for(let k=0;k<3;k++)strip(-1.316,mid+e*.19-.033,-1.316,mid+e*.19+.033,.235+k*.03,.249+k*.03,.008,0xe4e4e2)
  strip(-1.312,h0b+.045,-1.312,h0b+.06,.70,.82,.016,0xc9cbcc)
  strip(-1.33,b+2.30,-1.33,b+3.30,.02,2.13,.02,0xb9bcb4,'普通');strip(-1.317,b+2.36,-1.317,b+3.25,.05,2.09,.006,0xc3c5bd)
  for(const h of [.45,1.55])strip(-1.31,b+3.235,-1.31,b+3.265,h-.075,h+.075,.02,0x3c3c3c)
  strip(-1.312,b+2.42,-1.312,b+2.45,1.0,1.10,.008,0xa9aba6)
  // 壁の上の黒い投光器と、奥の梁の下の白い半球の監視カメラ。
  for(const t of [-1.36,1.36])for(const r of [330.25,b+1.9]){kit.pipe(pt(t,r,hi),pt(t,r,hi+.12),.02,BLACK,'普通',6);kit.pipe(pt(t*.99,r-.10,hi+.13),pt(t*.93,r+.10,hi+.20),.085,BLACK,'普通',10)}
  kit.pipe(pt(1.09,end-.56,2.07),pt(1.09,end-.56,2.26),.075,WHITE,'普通',12)
  // 奥の手すりの柱3本。
  for(const t of [-1.27,0,1.27])strip(t-.02,end-.11,t+.02,end-.11,0,1.17,.03,STEEL,'鋼板')
  // 点字ブロック。中央から案内板の側の2か所へ枝分かれする。
  // 筋は黄色、点の面は褪せた色。43番は2台のカメラ、ほかの4か所は協会の実写730・748・766・779で、手前の帯が同じ黄色に写る。
  const G=0xe3ae5c,Gt=0xedbd70,D=0xdcbd9b,Dt=0xe6cbab
  const line=(r0,r1)=>{plate(-.42,-.12,r0,r1,.018,G);for(let k=0;k<4;k++)plate(-.385+k*.075,-.35+k*.075,r0,r1,.022,Gt)}
  const dots=(t0,r0)=>{const near=t0<-.2;plate(t0,t0+.3,r0,r0+.3,.018,near?0xe2b670:D);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const [x,z]=at(t0+.03+i*.06,r0+.03+j*.06),h=lift(r0)+.018;kit.pipe([x,h,z],[x,h+.005,z],.011,near?0xe9c184:Dt,'普通',6)}}
  const branch=(t0,t1,r)=>{plate(t0,t1,r,r+.27,.018,G);for(let k=0;k<4;k++)plate(t0,t1,r+.02+k*.065,r+.052+k*.065,.022,Gt)}
  const g0=id===43?b-1.86:a-.18,g1=c-1.03
  line(315.05,g0);line(g0+.6,g1)
  for(const r of [g0,g0+.3]){dots(-.42,r);dots(-.12,r)}
  branch(.18,.76,g0+.15);dots(.76,g0+.14)
  for(const r of [g1]){dots(-.42,r);dots(-.12,r)}
  branch(.18,.73,g1+.02);dots(.73,g1)
  // 列の足形。暗い円に、番号と、かかとの分かれた靴底が2つ。番号は8から奥へ減る（来場者の写真）。最後の1つの番号は読めない（未確認）。
  const R=.165,flip=(ox,or)=>(u,v,h)=>{const [x,z]=at(ox-side*u,or+v);return [x,y+h,z]}
  const poly=(f,pts,h,col)=>{const P=pts.map(([u,v])=>f(u,v,h)),F=[];for(let i=1;i<pts.length-1;i++)F.push(0,i+1,i);kit.surface(P,F,col,'普通')}
  const oval=(cx,cy,rx,ry,n=18,from=0,to=6.2832)=>Array.from({length:n},(_,i)=>{const w=from+(to-from)*i/(to-from>6.2?n:n-1);return [(cx+rx*Math.cos(w))*R,(cy+ry*Math.sin(w))*R]})
  const digits={1:[[-.10,.12],[0,.2],[0,-.2]],2:[[-.12,.1],[-.07,.19],[.05,.2],[.12,.11],[.09,.01],[-.13,-.19],[.13,-.19]],3:[[-.12,.14],[-.04,.2],[.07,.18],[.11,.1],[.05,.02],[-.02,.01],[.06,0],[.13,-.09],[.08,-.18],[-.04,-.2],[-.13,-.14]],
    4:[[.06,-.2],[.06,.2],[-.14,-.08],[.14,-.08]],5:[[.11,.19],[-.09,.19],[-.11,.01],[0,.05],[.1,.01],[.13,-.08],[.08,-.17],[-.03,-.2],[-.13,-.15]],6:[[.09,.19],[-.05,.08],[-.12,-.05],[-.1,-.16],[0,-.2],[.1,-.16],[.12,-.07],[.07,.01],[-.03,.02],[-.11,-.05]],7:[[-.13,.19],[.13,.19],[-.03,-.2]],
    8:[[0,.01],[-.09,.06],[-.09,.15],[0,.2],[.09,.15],[.09,.06],[0,.01],[-.11,-.06],[-.11,-.15],[0,-.2],[.11,-.15],[.11,-.06],[0,.01]]}
  const INK=0x45433f,FOOT=0xeee2c8
  const mark=(t,r,no)=>{
    const f=flip(t,r);poly(f,oval(0,0,1,1,28),.017,INK)
    for(const e of [-1,1]){poly(f,oval(e*.29,-.02,.2,.36,14,-.62,3.7616),.021,FOOT);poly(f,oval(e*.27,-.36,.145,.22,10,3.1416,6.2832),.021,FOOT)}
    const q=digits[no]||[]
    for(let i=1;i<q.length;i++){const [a,b]=[q[i-1],q[i]].map(([u,v])=>[u*1.05,v*1.05+.61]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L*.036,(b[0]-a[0])/L*.036],e=[(b[0]-a[0])/L*.02,(b[1]-a[1])/L*.02]
      poly(f,[[a[0]-n[0]-e[0],a[1]-n[1]-e[1]],[b[0]-n[0]+e[0],b[1]-n[1]+e[1]],[b[0]+n[0]+e[0],b[1]+n[1]+e[1]],[a[0]+n[0]-e[0],a[1]+n[1]-e[1]]].map(v=>v.map(k=>k*R)),.0215,FOOT)}
  }
  mark(-.95,b-2.96,8);for(let k=0;k<6;k++)mark(-1.02,b+.43+k*.537,7-k);mark(-.44,b+3.16,1);mark(.14,b+3.16)
  // 床の継ぎ目と、木の栓。
  plate(-1.31,1.31,b-2.745,b-2.737,.0145,0x6d6052)
  for(const v of [-2.2,-1.56])poly(flip(-.96,b+v),oval(0,0,.12,.12,12),.0145,0x8d7d6b)
  // 手すりの端の、灰色の鋼の板と台座。
  const post=b-2.99
  for(const e of [-1,1]){strip(e*1.21,post,e*1.295,post,0,.84,.012,0x9ba1a3);kit.slab([at(e*1.14,post-.07),at(e*1.36,post-.07),at(e*1.36,post+.07),at(e*1.14,post+.07)],y,y+.012,0xa4a8a8)}
  return {sign(group){
    const P=[],U=[],J=[]
    const add=(r0,r1,u)=>{const i=P.length/3;for(const [r,h,p,q]of [[r0,.62,1,0],[r1,.62,0,0],[r1,2.31,0,1],[r0,2.31,1,1]]){const [x,z]=at(1.318,r);P.push(x-o.X,y+h,z-o.Z);U.push((u+(side>0?1-p:p))*W/TW,1-q)}
      side>0?J.push(i,i+1,i+2,i,i+2,i+3):J.push(i,i+2,i+1,i,i+3,i+2)}
    add(a+.03,a+.63,0);add(c-.86,c-.26,1)
    // 札（柱の手前の面）と消火器の印（箱の通路側の面）
    const cell=(q,x0,x1,y0,y1)=>{const i=P.length/3;for(const v of q)P.push(v[0]-o.X,v[1],v[2]-o.Z);U.push(x0/TW,y1/H,x1/TW,y1/H,x1/TW,y0/H,x0/TW,y0/H);J.push(i,i+1,i+2,i,i+2,i+3)}
    const face=(l,r0,r1,h0,h1)=>[pt(l,r0,h0),pt(l,r1,h0),pt(l,r1,h1),pt(l,r0,h1)]
    for(const e of [-1,1]){const l=e*1.2525,w=-side*.036,r=post-.0085;cell([pt(l-w,r,.32),pt(l+w,r,.32),pt(l+w,r,.66),pt(l-w,r,.66)],W*2,W*2+TAG[0],0,TAG[1])}
    {const l=-1.392,q=[b-.30,b-.10],d=side<0?q:[...q].reverse();cell(face(l,side<0?d[0]:d[0],d[1],.50,.60),W*2,W*2+FIRE[0],600,600+FIRE[1])}
    bins.forEach((r,n)=>{for(let k=0;k<N;k++){const [a,c]=side<0?[k,k+1]:[k+1,k],x=v=>r+.55*v/N,f=v=>-1.615+bow(v);const u=v=>1400+(side<0?v/N:1-v/N)*BIN[0]
      cell([pt(f(a),x(a),.09),pt(f(c),x(c),.09),pt(f(c),x(c),.78),pt(f(a),x(a),.78)],u(a),u(c),n*700,n*700+BIN[1])}})
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(new Array(P.length).fill(.8),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
    const print=letterSheet({w:TW,h:H,flipY:false,draw:p=>{draw(true)(p);p.at(W,0,W,H,W,H,()=>draw(false)(p));p.at(W*2,0,...TAG,...TAG,()=>tag(id===42?'#8d2438':'#3b3444')(p));p.at(W*2,600,...FIRE,...FIRE,()=>fire(p));for(const k of [0,1])p.at(1400,k*700,...BIN,...BIN,()=>bin(k)(p))}})
    const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='リング上トイレの案内板';print.attach(m);group.add(m)
  }}
}
