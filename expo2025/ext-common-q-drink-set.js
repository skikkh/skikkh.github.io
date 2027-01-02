// 給水機「エブリィスリム」（OSG）と、マイボトル洗浄機（象印）。自動販売機の列の脇に組で並ぶ。
// 洗浄機の形と色: 象印の発表写真（2026年6月22日、リングの下のMYBO-09、3900画素）と、協会の実写870・873・283・560・562番。
// 給水機の形と色: OSGの発表写真（2025年4月14日、2台並び）と、協会の実写870・873・283・311・32番。寸法は実写3か所の角から（幅.353±.008、高さ1.31±.02）。
// 画面の人形の絵、掲示の字、扉の字は描いていない。原点は床の上、胴の真ん中。正面は +z。
import * as T from './lib/three.module.min.js'
import {ribbon} from './ext-common-q-gold-tap.js'
const pi=Math.PI,mix=(a,b,t)=>[16,8,0].reduce((n,k)=>n|Math.round((a>>k&255)+((b>>k&255)-(a>>k&255))*t)<<k,0)
const flat=p=>new T.ShapeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))))
const arc=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(a+(b-a)*i/n),y+r*Math.sin(a+(b-a)*i/n)])
const pill=(x0,x1,y0,y1,r)=>[...arc(x1-r,y1-r,r,0,pi/2,5),...arc(x0+r,y1-r,r,pi/2,pi,5),...arc(x0+r,y0+r,r,pi,1.5*pi,5),...arc(x1-r,y0+r,r,1.5*pi,2*pi,5)]
// ---- 洗浄機。横顔 [奥から前への出, 高さ]。板は厚さ2.5cmで縁が丸い
export const washer={w:.347,d:.361,h:1.085,sign:1.505}
const back=-.18,side=[[0,.062],[0,1.03],[.012,1.052],[.05,1.071],[.11,1.085],[.18,1.083],[.235,1.06],[.275,1.02],[.305,.97],[.333,.87],[.353,.77],[.361,.7],[.356,.65],[.338,.58],[.318,.48],[.305,.36],[.298,.2],[.295,.062]]
const at=y=>{for(let i=8;i+1<side.length;i++){const [p,q]=[side[i],side[i+1]];if(y<=p[1]&&y>=q[1])return p[0]+(q[0]-p[0])*(p[1]-y)/(p[1]-q[1])}return side[y>.9?8:side.length-1][0]}
export function bottleWasher(k,glass){
  const {part,box,face}=k,W=washer.w,t=.025,in0=W/2-t,WOOD=0xc08d5e,EDGE=0xd9a970,skin=.012
  // 側板。面を取った押し出し
  const g=new T.ExtrudeGeometry(new T.Shape(side.map(([d,y])=>new T.Vector2(d,y))),{depth:t-.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelOffset:-.006,bevelSegments:2,curveSegments:1})
  for(const s of[-1,1])part(g,WOOD,s*(W/2-t/2)+(t-.012)/2,0,back,1,1,1,0,.22,0,-pi/2)
  // 前の縁は木口が見えて明るい
  for(const s of[-1,1])for(let i=3;i+1<side.length;i++){const [a,b]=[side[i],side[i+1]],dy=b[1]-a[1],dz=b[0]-a[0],l=Math.hypot(dy,dz);box(s*(W/2-t/2),(a[1]+b[1])/2,back+(a[0]+b[0])/2+(dy?-dy/l:0)*.0004,.0125,l,.0012,EDGE,0,.2,Math.atan2(dz,dy)+(dy<0?pi:0))}
  // 木の目。側板の外の面の縦の濃淡
  for(const s of[-1,1])for(const [z,w,c]of[[.045,.05,0xb27f50],[.135,.028,0xcb9868],[.2,.045,0xb58353],[.262,.022,0xca9767]])box(s*(W/2+.0002),.53,back+z,.0006,.92,w,c,0,.22)
  // 内側の胴。下の白い板、うす灰の帯、画面のある白い面。面は側板の縁から12mm引っ込む
  const skinQ=(y0,y1,c,em=0,gl=.3,out=0,x0=-in0,x1=in0)=>{
    const ys=[y0,...side.slice(8).map(p=>p[1]).filter(y=>y>y0+.002&&y<y1-.002).sort((a,b)=>a-b),y1]
    for(let i=0;i+1<ys.length;i++){const a=ys[i],b=ys[i+1],za=at(a),zb=at(b),l=Math.hypot(b-a,zb-za);part(new T.PlaneGeometry(),c,(x0+x1)/2,(a+b)/2,back+(za+zb)/2-skin+out,x1-x0,l,1,em,gl,Math.atan2(zb-za,b-a))}
  }
  skinQ(.066,.622,0xf3f5f7);skinQ(.626,.697,0xd3d8dc,0,.2);skinQ(.7,.962,0xf6f7f8)
  box(0,.624,back+at(.624)-skin-.004,in0*2,.006,.004,0x9ba0a5);box(0,.698,back+at(.698)-skin-.002,in0*2,.004,.006,0xb9bec3)
  // 画面。白い縁取りの中の角の丸い板。絵と字は付けない。下に青い帯
  const lean=Math.atan2(at(.93)-at(.79),.14),mid=.86,zm=back+at(mid)-skin,on=(p,c,e,em=0,gl=.5)=>part(flat(p),c,0,mid,zm+e,1,1,1,em,gl,lean)
  on(pill(-.124,.124,-.081,.079,.026),0xe3e6e9,.0012);on(pill(-.117,.117,-.074,.072,.021),0xc3c9cf,.0022,.35)
  on([...arc(.096,-.053,.021,1.5*pi,2*pi,5),[.117,-.047],[-.117,-.047],...arc(-.096,-.053,.021,pi,1.5*pi,5)],0x5f97ba,.003,.35)
  // 洗う室。暗い奥の板、ステンレスの底、2つの光る目、透明の丸い蓋と手前の縁
  box(0,1.0,back+.1,in0*2,.15,.006,0x2f2a2c);box(0,.945,back+.2,in0*2,.008,.19,0x8b8783,0,.5)
  for(const x of[-.066,.062])k.ring(x,1.012,back+.1036,.05,.05,.74,0xcfeaf2,.8)
  for(const x of[-.066,.066])k.oval(x,.952,back+.225,.075,.075,.008,0x5d5a58,0,.4)
  const hood=side.slice(3,9);for(let i=0;i+1<hood.length;i++){const [a,b]=[hood[i],hood[i+1]],dy=b[1]-a[1],dz=b[0]-a[0];glass.part(new T.PlaneGeometry(),0x7a6c74,0,(a[1]+b[1])/2,back+(a[0]+b[0])/2-.006,in0*2-.004,Math.hypot(dy,dz),1,.34,.5,Math.atan2(dz,dy)-pi)}
  box(0,.976,back+.297,in0*2,.012,.012,0x6d6674,0,.7);box(0,1.03,back+.004,W-.02,.06,.008,0xb9bcc0);box(0,.55,back+.004,in0*2,1,.004,0xc4c8ce)
  // 掲示。上の角が丸い白い板で、いちばん上が青い帯
  const sx=-.093,b0=1.0,r=.012,z=back+.012;box(sx,(b0+washer.sign)/2-r/2,z-.004,.288,washer.sign-b0-r,.006,0xe9edf1)
  part(flat([[sx-.144,washer.sign-r],[sx-.144,1.06],[sx+.144,1.06],[sx+.144,washer.sign-r],...arc(sx+.144-r,washer.sign-r,r,0,pi/2,4),...arc(sx-.144+r,washer.sign-r,r,pi/2,pi,4)]),0xf2f5f8,0,0,z)
  part(flat([[sx-.144,washer.sign-.05],[sx+.144,washer.sign-.05],...arc(sx+.144-r,washer.sign-r,r,0,pi/2,4),...arc(sx-.144+r,washer.sign-r,r,pi/2,pi,4)]),0x3fb6e3,0,0,z+.0012)
  // 裏の黒い板（公式348番）
  box(0,.765,back-.0005,.2,.17,.006,0x6b6864,0,.4)
  // 足元。角の丸い鉄の板、4本の足、止めのボルトと当て板
  const S=new T.ExtrudeGeometry(new T.Shape(pill(-.2,.2,-.2,.2,.02).map(q=>new T.Vector2(...q))),{depth:.012,bevelEnabled:false});part(S,0x5e5b58,0,.008,-.02,1,1,1,0,.35,-pi/2)
  box(0,.004,-.02,.34,.008,.34,0x1b1b1d);box(0,.055,-.02,in0*2,.012,.28,0x2a2a2c)
  for(const x of[-.11,.11])for(const zz of[-.15,.09]){part(new T.CylinderGeometry(.01,.018,.035,12),0x8b8987,x,.0375,zz,1,1,1,0,.6);box(x+.035*Math.sign(x),.024,zz+.02,.05,.006,.04,0x6b6864,0,.4);part(new T.CylinderGeometry(.0085,.0085,.013,6),0x9b9896,x+.035*Math.sign(x),.033,zz+.02,1,1,1,0,.6)}
  for(const x of[-1,1])for(const zz of[-.17,.13])box(x*(W/2-.004),.045,zz,.005,.05,.03,0x7a7672,0,.4)
}
// ---- 細い給水機
export const slim={w:.353,d:.31,h:1.31}
const SW=slim.w,SD=slim.d,X=x=>x-SW/2,F=SD/2
export function slimTap(k,door,rear=0x4f8fbd){
  const {part,box,round}=k,white=0xeef1f3
  // 黒いゴムの床板、胴（正面の口を抜く）、ひさし
  part(new T.ExtrudeGeometry(new T.Shape(pill(-.3,.3,-.27,.27,.035).map(q=>new T.Vector2(...q))),{depth:.014,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:1}),0x2f3133,0,.005,-.01,1,1,1,0,.1,-pi/2)
  box(0,.655,-F+.05,SW,1.27,.1,rear);for(const s of[-1,1])box(s*(SW/2-.03),.985,.05,.06,.42,SD-.1,white,0,.2)
  box(0,.4,.05,SW,.75,SD-.1,white,0,.2);box(0,1.24,.05,SW,.1,SD-.1,white,0,.2)
  round(0,1.3,.017,SW+.03,.022,SD+.05,.004,0xf4f6f7)
  // 中。ステンレスの箱、奥の青い窓、注ぎ口、受け皿
  const b=.8,h=1.165;box(0,(b+h)/2,-.052,.24,h-b,.006,0x5d6266,0,.5);for(const s of[-1,1])box(s*.116,(b+h)/2,.05,.006,h-b,.2,0x787d81,0,.55)
  box(0,b,.05,.24,.012,.2,0x6b7074,0,.55);box(0,h-.03,.03,.232,.06,.16,0x8a8f93,0,.5)
  part(new T.CylinderGeometry(.09,.09,.01,24),0x1d1f22,0,b+.01,.055);for(let i=-5;i<=5;i++)box(i*.0148,b+.017,.055,.004,.003,2*Math.sqrt(.0077-(i*.0148)**2),0x565b5f)
  part(new T.CylinderGeometry(.011,.011,.05,14),0xb4b7ba,0,h-.08,.05,1,1,1,0,.7);box(-.03,.985,-.046,.075,.13,.008,0x57b6cc,.12);box(-.03,1.0,-.041,.04,.05,.004,0x2a2f33)
  // 扉。灰色の枠、ちょうつがい、右の黒い取手。上の黒い表示
  const l=.05,r=.312,y0=.776,y1=1.194,z=F+.014,G=0x77757c,wx0=.103,wx1=.283,wy0=.825,wy1=1.13
  for(const q of[[l,wx0,y0,y1],[wx1,r,y0,y1],[wx0,wx1,y0,wy0],[wx0,wx1,wy1,y1]])box(X((q[0]+q[1])/2),(q[2]+q[3])/2,z,q[1]-q[0],q[3]-q[2],.022,G,0,.5)
  k.oval(X(.198),1.162,z+.0125,.05,.026,.003,0x1f2124);for(const y of[.86,1.11])box(X(l+.012),y,z+.013,.018,.055,.006,0xa9abb0,0,.6)
  box(X(.336),.99,z+.03,.009,.11,.009,0x1a1b1e,0,.5);for(const y of[.94,1.04])box(X(.336),y,z+.012,.009,.009,.036,0x1a1b1e,0,.5);k.oval(X(.318),.985,z+.012,.026,.03,.012,0x1a1b1e)
  box(X(.18),1.26,F+.004,.117,.05,.008,0x15161a,0,.7)
  door.face(X((wx0+wx1)/2),(wy0+wy1)/2,z+.004,wx1-wx0,wy1-wy0,0x4a4c52,.26)
  // 左右の銀の板
  for(const s of[-1,1])box(s*(SW/2+.004),.29,F-(s<0?.172:.138),.008,.385,.076,0xc2c7cc,0,.6)
}
// 印「OSG」。赤い丸と黒い線（線の形は黒地に金の給水機と同じ）
export function osg(front){
  const m=.00108,cx=.188,cy=.668,line=(p,w)=>{const r=ribbon(p.map(([x,y])=>[cx+x*m,cy-y*m,w*m]),4);for(let i=0;i+1<r.length;i++)front([r[i][0],r[i][1],r[i+1][1],r[i+1][0]],0x24201f,.0012)}
  const disc=(r,c,e)=>front(arc(cx-42*m,cy+6*m,r*m,0,2*pi*23/24,23),c,e);disc(27,0x24201f,.001);disc(20,0xd0342c,.0012)
  line([[-26,24],[-14,29],[-4,25],[1,12],[4,-8],[9,-20],[18,-25],[27,-23]],11);line([[62,-17],[54,-25],[43,-25],[33,-16],[30,-2],[34,11],[45,16],[57,11],[61,0],[47,0]],12)
}
// 印刷の絵。自販機の絵と同じ材質（奥行きを書かない）で重ねる
export function slimArt(k){
  const {part}=k,front=(p,c,e=.0006)=>part(flat(p.map(([x,y])=>[X(x),y])),c,0,0,F+e,1,1,1,0,.2)
  const strip=(p,q,c0,c1,n=8,e=.0006)=>{for(let i=0;i<n;i++){const m=(u,t)=>u[0]+(u[1]-u[0])*t,a=i/n,b=(i+1)/n;front([[0,m(p,a)],[SW,m(q,a)],[SW,m(q,b)],[0,m(p,b)]],mix(c0,c1,(i+.5)/n),e)}}
  // 斜めの淡い帯、その下の水色、いちばん下の濃い水色
  strip([.18,.225],[.165,.384],0xc4e3ee,0xe2f0f4,4);strip([.09,.18],[.108,.165],0x86cfe6,0xb5dfeb,5);strip([.02,.09],[.02,.108],0x2f9fd0,0x55b8dd,5)
  // 四角い印3つ（それぞれ小さい四角の集まり）
  for(const [x,y,s]of[[.299,.591,.013],[.227,.451,.012],[.097,.402,.021]])for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(s>.02||(i+j)%2===0)front([[x+(i-.45)*s,y+(j-.45)*s],[x+(i+.45)*s,y+(j-.45)*s],[x+(i+.45)*s,y+(j+.45)*s],[x+(i-.45)*s,y+(j+.45)*s]],0xc3e4e8,.0008)
  // 左の面は空色から青、右の面は濃い青。下に白い波の帯と、いちばん下の紺
  const wall=(s,p,c,e=.0005)=>part(flat(s>0?p.map(([u,y])=>[-u,y]).reverse():p),c,s*(SW/2+e),0,0,1,1,1,0,.2,0,s*pi/2)
  for(const [s,a]of[[-1,[[.14,0x3f7ea8],[.45,0x5a9cc0],[1.285,0x74b4d2]]],[1,[[.14,0x35589a],[.5,0x3c66ac],[1.285,0x4a7bc0]]]]){
    for(let i=0;i+1<a.length;i++)for(let j=0;j<6;j++){const y=t=>a[i][0]+(a[i+1][0]-a[i][0])*t;wall(s,[[-F,y(j/6)],[F,y(j/6)],[F,y((j+1)/6)],[-F,y((j+1)/6)]],mix(a[i][1],a[i+1][1],(j+.5)/6))}
    wall(s,[[-F,.02],[F,.02],[F,.14],[-F,.14]],s<0?0x2f7fa8:0x2b4c84)
    const wave=u=>.145+.028*(2*u/SD)**2+(s<0?.05:.02)*u/SD;wall(s,[...Array.from({length:13},(_,i)=>{const u=-F+SD*i/12;return [u,wave(u)-.012]}),...Array.from({length:13},(_,i)=>{const u=F-SD*i/12;return [u,wave(u)+.008]})],0xaed3e2,.0008)
  }
  osg(front)
}
// 近くだけの青海波。1つのうろこに弧2本
export function slimWaves(k){
  const p=.036,q=.0205;for(const s of[-1,1])for(let j=0;.16+j*q<1.265;j++)for(let i=-5;i<=5;i++){
    const u=i*p+(j%2?p/2:0),y=.16+j*q;if(Math.abs(u)>F-p/2-.002)continue
    for(const r of[.0165,.0095]){const o=arc(u,y,r,.18,pi-.18,5),n=arc(u,y,r-.0011,pi-.18,.18,5),f=[...o,...n];k.part(flat(s>0?f.map(([a,b])=>[-a,b]).reverse():f),s<0?0x9fcfe2:0x6f97d0,s*(SW/2+.0009),0,0,1,1,1,0,.2,0,s*pi/2)}
  }
}
// 静けさの森の給水機の絵。正面は白地に、下ほど詰まる水色の角の枠。左右の面は薄い緑青に白いしずくの筋。裏は白く、紐で下げた札がある
// 根拠: OSGの記念写真（日なた、森の東の1台と見られる）と、協会の実写376・413・348・362番
export function slimDrops(k){
  const {part}=k,front=(p,c,e=.0006)=>part(flat(p.map(([x,y])=>[X(x),y])),c,0,0,F+e,1,1,1,0,.2)
  let n=11;const R=()=>(n=n*16807%2147483647)/2147483647
  const wall=(s,p,c,e=.0005)=>part(flat(s>0?p.map(([u,y])=>[-u,y]).reverse():p),c,s*(SW/2+e),0,0,1,1,1,0,.2,0,s*pi/2)
  for(const s of[-1,1]){
    wall(s,[[-F,.02],[F,.02],[F,1.285],[-F,1.285]],0x8cc7d3)
    // 筋は上の縁から下がり、先が丸く太い
    for(let i=0;i<13;i++){const u=-F+.018+i*(SD-.036)/12+(R()-.5)*.012,y=1.06-R()*.34,w=.0011,r=.0032;wall(s,[[u-w,1.285],...arc(u,y,r,pi*.85,2.15*pi,6),[u+w,1.285]],0xaedbe2,.0008)}
  }
  // 枠は傾いた四角の輪。外と内の四角の間を4枚で継ぐ
  const step=.0215;for(let r=0;r<34;r++)for(let c=0;c<17;c++){
    const y=.03+r*step+(R()-.5)*.012,x=(c+.5+(r%2?.25:-.25))*step+(R()-.5)*.012,d=Math.max(0,1-(y-.02)/.72)
    if(R()>.06+.62*d||x<.014||x>SW-.014||y>.735||(x>.09&&x<.275&&y>.615&&y<.72))continue
    const a=-.35+(R()-.5)*.5,q=.0062+.0022*R(),v=t=>j=>[x+t*Math.cos(a+j*pi/2),y+t*Math.sin(a+j*pi/2)],o=v(q*1.2),i=v(q*.72),col=mix(0x9fd8e0,0x74c3d0,R())
    for(let j=0;j<4;j++)front([o(j),o(j+1),i(j+1),i(j)],col)
  }
  osg(front)
  const rear=(p,c,e)=>part(flat(p),c,0,0,-F-e,1,1,1,0,.2,0,pi)
  rear([[-SW/2,.02],[SW/2,.02],[SW/2,1.285],[-SW/2,1.285]],0xe9edee,.0005)
  // 札と紐。字は読めないので地だけ
  rear([[-.045,.93],[.045,.93],[.045,1.045],[-.045,1.045]],0xe4eaec,.003);rear([[-.037,.938],[.037,.938],[.037,1.012],[-.037,1.012]],0x2f5f74,.0036)
  for(const s of[-1,1])rear(s<0?[[-.034,1.045],[-.03,1.045],[.002,1.15],[-.002,1.15]]:[[.03,1.045],[.034,1.045],[.002,1.15],[-.002,1.15]],0x3a4348,.003);rear([[-.0016,1.15],[.0016,1.15],[.0016,1.285],[-.0016,1.285]],0x3a4348,.003)
}
