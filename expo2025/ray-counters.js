// 鉄板焼きと鮓。竣工写真1（外観）4（鮓）5（鉄板焼き）と２階平面、点群の測点による。(a,b) は建物の軸。
// 天井まで届かない箱で、上に高窓・柱・銀色の風道が見える。店内の小物と食器は運用品なので置かない。
import {doors,furniture,shopCorner,shopEast,shopNorth,shopTip,upper as h} from './ray-plan.js'
import {rounded} from './ray-fittings.js'
const oak=0xd9a267,mahogany=0x48201a,bronze=0xa59c84,frame=0x8f8160,white=0xe6e2da
// 北面から斜面へ続く外壁。at(t) は折線に沿う位置、n は外向き。
const [cx,cz]=shopCorner,[tx,tz]=shopTip,slant=Math.hypot(tx-cx,tz-cz),dir=[(tx-cx)/slant,(tz-cz)/slant],out=[-dir[1],dir[0]]
const on=(t,d=0)=>t<=cx?[t,shopNorth+d]:[cx+dir[0]*(t-cx)+out[0]*d,cz+dir[1]*(t-cx)+out[1]*d]
function outside(part,{quad,box,beam},pane){
 const face=(l,r,y,Y,t,k,d=0)=>{const [a,b]=on(l,d),[A,B]=on(r,d);quad([a,h+y,b],[A,h+y,B],[A,h+Y,B],[a,h+Y,b],t,k)}
 // 板状の壁。表と裏、上端に厚みを付ける。
 const slab=(l,r,y,Y,t,k,e=.06)=>{face(l,r,y,Y,t,k,e);face(l,r,y,Y,t,k,-e);const [a,b]=on(l,e),[A,B]=on(r,e),[c,d]=on(l,-e),[C,D]=on(r,-e);for(const q of [y,Y])quad([a,h+q,b],[A,h+q,B],[C,h+q,D],[c,h+q,d],t,k);quad([a,h+y,b],[c,h+y,d],[c,h+Y,d],[a,h+Y,b],t,k);quad([A,h+y,B],[C,h+y,D],[C,h+Y,D],[A,h+Y,B],t,k)}
 const post=(t,w=.055)=>{const [a,b]=on(t,.075),[c,d]=on(t,-.075);beam([a,h+1.31,b],[c,h+1.31,d],w,2.62,frame,4)}
 const end=cx+slant
 // 帯壁の青銅色のむら塗り。角で折れて海側の連窓まで一続き。
 slab(shopEast,cx,2.62,3.62,bronze,17,.10);slab(cx,end,2.62,3.62,bronze,17,.10)
 quad([shopEast,h,shopNorth],[shopEast,h,-9.62],[shopEast,h+3.62,-9.62],[shopEast,h+3.62,shopNorth],0x9b9687,17)
 face(shopEast,cx,2.595,2.625,frame,4,.105);face(cx,end,2.595,2.625,frame,4,.105)
 // 東から、暗い硝子、濃赤の扉、白い板、硝子2枚。
 slab(shopEast,5.70,0,2.62,bronze,17);slab(8.60,9.55,0,2.60,white,0);slab(12.81,13.90,0,2.60,0xc7c5b7,17)
 const sheer=part('専門店の硝子の白い波',null,.49,true)
 const glazing=(l,r,n,wave,sill)=>{
  if(sill){slab(l,r,0,sill,0x9d8d6f,16,.05)}
  for(let i=0;i<=n;i++)post(l+(r-l)*i/n)
  for(let i=0;i<n;i++){const a=on(l+(r-l)*i/n),A=on(l+(r-l)*(i+1)/n);pane([a[0],h+sill,a[1]],[A[0],h+sill,A[1]],[A[0],h+2.6,A[1]],[a[0],h+2.6,a[1]])}
  if(!wave)return
  // 波の白い曇りと細い線。店名の内側を隠す高さで、山谷は写真の数点に合わせる。
  const m=Math.ceil((r-l)/.16),Y=t=>1.50+.17*Math.sin(t*1.93+.8)+.06*Math.sin(t*4.7),p=(t,y,d=.012)=>{const [a,b]=on(t,d);return [a,h+y,b]}
  for(let i=0;i<m;i++){
   const a=l+(r-l)*i/m,b=l+(r-l)*(i+1)/m
   sheer.quad(p(a,sill+.02),p(b,sill+.02),p(b,Y(b)),p(a,Y(a)),0xf1f3f0,0)
   for(const [k,s] of [[.06,1],[-.19,1.35],[-.34,.8]]){const y=t=>Y(t*s+.6*k)+k-.03;quad(p(a,y(a),.016),p(b,y(b),.016),p(b,y(b)+.006,.016),p(a,y(a)+.006,.016),0xffffff)}
  }
 }
 glazing(5.73,7.55,1,false,.0);face(5.75,7.53,.02,2.58,0x5f7a79,2,-.09)
 glazing(9.83,12.69,2,true,.62);glazing(15.12,cx-.03,2,true,.62);glazing(cx+.03,end-.05,4,true,.62)
 for(const t of [7.65,9.69,12.75,15.0])slab(t-.09,t+.09,0,2.60,frame,17,.05)
 // 出入口。扉は開けた位置に止める。
 for(const [l,r] of doors){for(const t of [l,r])post(t,.07);face(l,r,2.52,2.6,frame,4,.05);face(l,r,2.52,2.6,frame,4,-.05)}
 const [l]=doors[0];box(l+.05,h+1.25,shopNorth-.47,.045,2.48,.80,0x6b1f25,16);box(l+.09,h+1.05,shopNorth-.80,.03,.40,.03,0xc4ab6c,4)
 const [L,R]=doors[1];for(let i=0;i<13;i++)box(R+.08+i*.055,h+1.25,shopNorth-.10,.026,2.48,.03,0xc79a68,16)
 box(R+.42,h+.05,shopNorth-.10,.74,.10,.04,0xc79a68,16);box(R+.42,h+2.46,shopNorth-.10,.74,.08,.04,0xc79a68,16)
 // 縦書きの「鮓 晴日」は ray-front.js の文字面が受け持つ。小文字と鉄板焼きの金の飾り文字は判読できないため置かない。
 sheer.finish()
 // 箱の上面と、東端に見える銀色の風道。
 const top=[[shopEast,shopNorth],[cx,cz],[tx,tz],[20.05,-9.62],[shopEast,-9.62]]
 for(let i=1;i<top.length-1;i++)quad(...[top[0],top[i],top[i+1],top[0]].map(([a,b])=>[a,h+3.45,b]),0x8f8f8d)
 for(const [a,A,b,y,r] of [[5.6,8.6,-6.1,3.72,.17],[5.6,7.4,-6.9,3.74,.20]])for(let i=0;i<10;i++){const p=(j,x)=>[x,h+y+r*Math.sin(j*Math.PI/5),b+r*Math.cos(j*Math.PI/5)];quad(p(i,a),p(i+1,a),p(i+1,A),p(i,A),0xb9bcbd,4)}
}
function chairs(part){
 const list=k=>furniture().chairs.filter(q=>q[3]===k).map(([a,b,r])=>[a,h+.008,b,r])
 // 鉄板焼き。濃赤の木枠、肘、緑の花柄の張地（柄は細かな濃淡だけで表す）。
 const g=part('鉄板焼きの椅子',list(3),1,true),cloth=0x9aa27a
 for(const s of [-1,1]){
  g.beam([.24*s,0,.27],[.235*s,.42,.215],.038,.045,mahogany,16);g.beam([.235*s,.42,.215],[.225*s,.98,.30],.036,.040,mahogany,16)
  g.beam([.245*s,0,-.235],[.245*s,.66,-.215],.038,.040,mahogany,16)
  g.beam([.25*s,.665,-.235],[.245*s,.685,.24],.048,.030,mahogany,16)
 }
 g.box(0,.42,-.01,.49,.055,.46,mahogany,16);g.box(0,.468,-.015,.47,.055,.45,cloth,17)
 g.beam([0,.52,.222],[0,.90,.282],.40,.038,cloth,17)
 for(let i=0;i<4;i++){const q=j=>{const x=(j-2)/4;return [x*.50,.965+.02*(1-4*x*x),.292-.10*x*x+.02]};g.beam(q(i),q(i+1),.034,.085,mahogany,16)}
 g.finish()
 // 鮓。曲げた背板、籐色の編み座、X形の貫。
 const s=part('鮓の椅子',list(4),1,true),wood=0xa97a4e
 for(const x of [-1,1]){
  s.beam([.235*x,0,.245],[.215*x,.79,.225],.033,.036,wood,16);s.beam([.235*x,0,-.235],[.215*x,.42,-.205],.033,.034,wood,16)
  s.beam([.225*x,.27,.235],[0,.29,0],.022,.026,wood,16);s.beam([.225*x,.27,-.225],[0,.29,0],.022,.026,wood,16)
  s.beam([.215*x,.41,-.205],[.215*x,.41,.225],.026,.036,wood,16)
 }
 for(const [z,w] of [[-.205,.43],[.21,.43]])s.box(0,.41,z,w,.036,.026,wood,16)
 s.quad([-.205,.437,-.205,2,2.625],[.205,.437,-.205,2,3.375],[.205,.437,.21,2.9,3.375],[-.205,.437,.21,2.9,2.625],0xc2a56b,3)
 s.box(0,.424,0,.40,.02,.40,0xb7985d,2)
 for(let i=0;i<6;i++){
  const p=(j,y,d)=>{const x=(j-3)/6;return [x*.46,y+.03*(1-4*x*x)*(y>.7?1:0),.235-.13*(.25-x*x)*-1-.03+d]}
  for(const d of [-.009,.009])s.quad(p(i,.655,d),p(i+1,.655,d),p(i+1,.79,d),p(i,.79,d),wood,16)
  s.quad(p(i,.79,-.009),p(i+1,.79,-.009),p(i+1,.79,.009),p(i,.79,.009),wood,16);s.quad(p(i,.655,-.009),p(i+1,.655,-.009),p(i+1,.655,.009),p(i,.655,.009),wood,16)
 }
 s.finish()
}
// 天井の埋込灯
const lamps=({quad},list,y)=>{for(const [a,b] of list)for(let i=0;i<8;i++){const p=(j,r)=>[a+r*Math.cos(j*Math.PI/4),y,b+r*Math.sin(j*Math.PI/4)];quad(p(i,.062),p(i+1,.062),p(i+1,.046),p(i,.046),0xdeddd8,4);quad([a,y-.001,b],p(i,.046),p(i+1,.046),[a,y-.001,b],0xffe6bd,5)}}
function grill(part,f){
 const {quad,box,wall,slab,beam}=f,l=7.87,r=13.12,n=shopNorth-.10,s=-9.56,y=h+2.92
 // 金茶に照らされた天井、赤い花柄の絨毯（柄は濃淡で近似）、額縁モールの白壁。
 quad([l,y,n],[r,y,n],[r,y,s],[l,y,s],0xe0cdaa,17);quad([l,h+.008,n],[r,h+.008,n],[r,h+.008,s],[l,h+.008,s],0x501a17,21)
 for(const a of [l,r])quad([a,h,n],[a,h,s],[a,y,s],[a,y,n],0xd9d1c6)
 quad([l,h+2.6,n],[r,h+2.6,n],[r,y,n],[l,y,n],0xd9d1c6);quad([r-.01,h,n],[r-.01,h,s],[r-.01,h+.12,s],[r-.01,h+.12,n],0x2c1512,16)
 for(const [b,B] of [[-5.0,-6.5],[-6.8,-7.75]])for(const [p,q] of [[[b,.95],[B,.95]],[[b,2.45],[B,2.45]],[[b,.95],[b,2.45]],[[B,.95],[B,2.45]]])beam([r-.02,h+p[1],p[0]],[r-.02,h+q[1],q[0]],.022,.022,0xe9e3d8)
 box(r-.03,h+1.03,-8.42,.04,2.06,.84,0xe5dfd4);box(r-.055,h+1.0,-8.10,.03,.03,.10,0xb7b0a2,4)
 // 角の丸い大きな客席天板。鉄板の周りは不銹鋼の縁。
 const top=rounded(8.65,12.25,-7.86,-6.02,.62,6),base=rounded(8.98,11.92,-7.80,-6.42,.35,4)
 slab(top,h+.70,h+.765,0x5c1d17,13,0x33110e,13);wall([...base,base[0]],h,h+.70,0x3f1713,16)
 box(10.53,h+.775,-6.99,2.74,.022,1.10,0x8b8b88,4);box(10.53,h+.80,-6.96,2.32,.035,.82,0xa8a8a5,4)
 for(let i=0;i<16;i++)box(11.35+i*.022,h+.819,-6.67,.010,.004,.10,0x303030,4)
 // 槌目の銅板のフード。裾へ少し開く箱で、内側は暗い。
 const H=[9.15,11.9,-7.55,-6.30],Y=h+2.02
 for(const [p,q] of [[[H[0],H[2]],[H[1],H[2]]],[[H[1],H[2]],[H[1],H[3]]],[[H[1],H[3]],[H[0],H[3]]],[[H[0],H[3]],[H[0],H[2]]]]){
  quad([p[0],Y,p[1]],[q[0],Y,q[1]],[q[0],y,q[1]],[p[0],y,p[1]],0x7a4122,20)
  const m=([a,b])=>[a+(a<10.5?.09:-.09),b+(b< -6.9?.09:-.09)],P=m(p),Q=m(q)
  quad([p[0],Y,p[1]],[q[0],Y,q[1]],[Q[0],Y+.02,Q[1]],[P[0],Y+.02,P[1]],0x7f3c17,4);quad([P[0],Y+.02,P[1]],[Q[0],Y+.02,Q[1]],[Q[0],Y+.55,Q[1]],[P[0],Y+.55,P[1]],0x33231c,4)
 }
 quad([H[0]+.09,Y+.55,H[2]+.09],[H[1]-.09,Y+.55,H[2]+.09],[H[1]-.09,Y+.55,H[3]-.09],[H[0]+.09,Y+.55,H[3]-.09],0x221814,4)
 // 窓側の配膳台、流し、窓を囲む色硝子の帯と白い薄布。
 box((l+r)/2-.1,h+.42,-9.22,r-l-.3,.84,.56,0x3f1713,16);box((l+r)/2-.1,h+.865,-9.20,r-l-.2,.05,.64,0x481712,13)
 box(9.2,h+.892,-9.18,.62,.012,.36,0xb7b8b5,4);tubeTap(f,9.2,-9.42);tubeTap(f,8.35,-9.42)
 const drapes=part('鉄板焼きの薄布',null,.49,true)
 for(let i=0;i<64;i++){const a=8.5+.068*i,p=(x,y)=>[x,h+y,-9.44+.024*Math.sin(33*x),.92+.08*Math.sin(33*x),2];if(a>11.2&&a<11.5)continue;drapes.quad(p(a,.92),p(a+.069,.92),p(a+.069,2.18),p(a,2.18),0xf6f8fb,2)}
 drapes.finish()
 box(11.36,h+1.75,-9.40,.28,1.75,.26,0xd2c1a5)
 const tint=[0xe9ece6,0xdfe6dc,0xe4ebe6,0xf0eee3,0x5b9a83,0xa98d55,0x7595bb,0xe6e7dd,0xeff0ea,0xc6d8d2,0xf2f1ea,0xe9ebe3,0x9aa07a,0xe3e8e2]
 const mosaic=(a,A,y,Y,w,k)=>{let j=0;for(let v=y;v<Y-.001;v+=k,j++)for(let x=a+(j%2?-w*.5:0),i=0;x<A;x+=w,i++){const L=Math.max(a,x),R=Math.min(A,x+w-.006);if(R>L)quad([L,h+v,-9.41],[R,h+v,-9.41],[R,h+Math.min(Y,v+k-.006),-9.41],[L,h+Math.min(Y,v+k-.006),-9.41],tint[((i*374761+j*668265+(i*j*7+i)*1299)%997)%tint.length],14.3)}}
 mosaic(7.90,11.22,2.20,2.88,.115,.075);mosaic(11.50,12.95,2.20,2.88,.115,.075);mosaic(7.98,8.36,.92,2.20,.10,.085);mosaic(12.60,12.95,.92,2.20,.10,.085)
 box((7.9+12.95)/2,h+2.86,-9.36,5.0,.02,.05,0xffdf9f,5)
 for(const [a,b,c,d] of [[8.38,.92,8.38,2.88],[12.58,.92,12.58,2.88],[7.98,2.19,11.2,2.19],[11.52,2.19,12.9,2.19],[8.38,2.88,12.9,2.88]])beam([a,h+b,-9.38],[c,h+d,-9.38],.035,.035,0x1d1a19,4)
 lamps(f,[[8.4,-5.2],[9.9,-5.2],[11.4,-5.2],[12.7,-5.2],[8.5,-8.6],[10.0,-8.6],[11.6,-8.6]],y-.004)
}
function tubeTap({beam},a,b){beam([a,h+.89,b],[a,h+1.16,b],.022,.022,0xc9cbca,4);beam([a,h+1.16,b],[a,h+1.13,b+.17],.020,.020,0xc9cbca,4)}
function sushi(part,f){
 const {quad,box,wall,beam,tube}=f,l=13.28,n=shopNorth-.08,s=-9.56,low=h+2.72,high=h+2.90,step=-5.72
 const west=b=>cx+(cz-b)*(tx-cx)/(cz-tz)-.10
 // 茶の絨毯と、柾目の板張り天井。客席側だけ一段高く、段差に間接光を仕込む。
 const zone=(b,B,y,t,k)=>{const n=4;for(let i=0;i<n;i++){const p=b+(B-b)*i/n,q=b+(B-b)*(i+1)/n;quad([l,y,p],[west(p),y,p],[west(q),y,q],[l,y,q],t,k)}}
 zone(n,-8.7,h+.008,0x6b584a,6);quad([l,h+.008,-8.7],[21.2,h+.008,-8.7],[20.1,h+.008,s],[l,h+.008,s],0x6b584a,6)
 zone(n,step,high,0xc0986c,1);zone(step,-8.7,low,0xc0986c,1);quad([l,low,-8.7],[21.2,low,-8.7],[20.1,low,s],[l,low,s],0xc0986c,1)
 quad([l,low,step],[west(step),low,step],[west(step),high,step],[l,high,step],0xb97a3f,16);box((l+west(step))/2,low-.02,step+.02,west(step)-l,.05,.07,0x8a5a33,16);box((l+west(step))/2,low+.035,step+.05,west(step)-l,.012,.05,0xffb25a,5)
 quad([l,h,n],[l,h,s],[l,high,s],[l,high,n],0xd9cfbf);box(l+.01,h+.06,(n+s)/2,.02,.12,n-s,0xa86f3d,16)
 // 白木の一枚板。東端の袖、直線、鈍角に折れる先。二段の立上りは付け台側へ重ねる。
 const run=[[14.02,-6.45],[17.45,-6.45],[19.15,-8.80]],inner=(d)=>[[14.02,-6.45-d],[17.45-d*.51,-6.45-d],[19.15-d*.81,-8.80-d*.10]]
 const strip=(p,q,y,Y,t,k)=>{for(let i=0;i<2;i++){const [a,b]=[p[i],p[i+1]],[A,B]=[q[i],q[i+1]];quad([a[0],Y,a[1]],[b[0],Y,b[1]],[B[0],Y,B[1]],[A[0],Y,A[1]],t,k);quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],t,k);quad([A[0],y,A[1]],[B[0],y,B[1]],[B[0],Y,B[1]],[A[0],Y,A[1]],t,k)}for(const i of [0,2])quad([p[i][0],y,p[i][1]],[q[i][0],y,q[i][1]],[q[i][0],Y,q[i][1]],[p[i][0],Y,p[i][1]],t,k)}
 strip(run,inner(.50),h+.695,h+.75,0xd2ad7f,16);strip(inner(.50),inner(.62),h+.60,h+.85,0xc79f70,16);strip(inner(.62),inner(.82),h+.60,h+.94,0xc79f70,16)
 strip(inner(.28),inner(.36),h,h+.70,0x9a8168,16);strip(inner(.82),inner(.88),h,h+.90,0xb98f64,16)
 box(13.99,h+.47,-6.95,.075,.94,1.02,0xd6b488,16);box(13.62,h+.46,-7.42,.62,.86,.035,0x8d6b4d,16)
 // 南の配膳台、流し、焼き台、灰色のフード、窓の簾と木の柱型。
 box(16.4,h+.40,-9.24,6.1,.80,.56,0xb98f64,16);box(16.4,h+.825,-9.22,6.15,.05,.62,0xd2c3ab,17)
 tubeTap(f,15.9,-9.42);tubeTap(f,16.7,-9.42);box(15.9,h+.853,-9.18,.50,.01,.34,0xb7b8b5,4)
 box(14.15,h+1.15,-9.16,.72,.52,.46,0xa6a7a5,4);box(14.12,h+1.12,-8.925,.46,.24,.02,0x262626,4);for(let i=0;i<3;i++)box(14.44,h+1.02+i*.10,-8.92,.045,.045,.03,0x2b2b2b,4)
 for(const a of [13.86,14.44])box(a,h+.87,-9.16,.03,.05,.03,0x777777,4)
 box(14.25,h+2.24,-8.98,1.62,.78,1.02,0x6f7071,4);box(14.25,h+1.86,-8.98,1.52,.03,.92,0x3a3a3b,4)
 for(const a of [15.62,18.60])box(a,h+1.75,-9.46,.24,1.80,.20,0xbf9462,16)
 for(const [a,A] of [[13.4,15.5],[15.74,17.1],[17.14,18.48],[18.72,19.95]]){
  for(let i=0;i<13;i++)box((a+A)/2,h+2.62-.044*i,-9.47,A-a,.022,.012,0xc9a274,16)
  box((a+A)/2,h+2.04,-9.47,A-a,.03,.03,0xb98a58,16)
 }
 // 斜面の腰壁と、その内側の白い床置き空調機。
 const N=[-out[0],-out[1]],wallAt=(t,d)=>[cx+dir[0]*t+N[0]*d,cz+dir[1]*t+N[1]*d]
 for(let i=0;i<5;i++){const [a,b]=wallAt(.05+i*1.08,.075),[A,B]=wallAt(.05+(i+1)*1.08-.012,.075);quad([a,h,b],[A,h,B],[A,h+.62,B],[a,h+.62,b],0xb58a5c,16)}
 {const q=(t,d)=>wallAt(t,d),t=.75,T=2.25,d=.12,D=.40;for(const [p,P] of [[q(t,D),q(T,D)],[q(t,d),q(t,D)],[q(T,d),q(T,D)]])quad([p[0],h+.06,p[1]],[P[0],h+.06,P[1]],[P[0],h+.70,P[1]],[p[0],h+.70,p[1]],0xe9e4d8);quad(...[q(t,d),q(T,d),q(T,D),q(t,D)].map(([a,b])=>[a,h+.70,b]),0xe9e4d8);quad(...[q(t+.06,d+.05),q(T-.06,d+.05),q(T-.06,d+.13),q(t+.06,d+.13)].map(([a,b])=>[a,h+.703,b]),0x3a3a3a,4)}
 // 竹ひごを立てた行灯。写真4の柱脇。
 for(let i=0;i<10;i++){const q=i*Math.PI/5;box(19.75+.09*Math.cos(q),h+.36,-7.18+.09*Math.sin(q),.010,.70,.010,0xd3a05c,16)}
 box(19.75,h+.02,-7.18,.27,.03,.27,0xc79255,16);tube(19.75,-7.18,h+.05,h+.16,.035,0xffc67a,8,5)
 lamps(f,[[14.2,-7.1],[15.6,-7.1],[17,-7.1],[18.4,-7.6],[14.9,-8.3],[16.4,-8.3],[17.9,-8.6],[19.3,-8.9]],low-.004);lamps(f,[[14.0,-5.1],[15.5,-5.1],[17.0,-5.1]],high-.004)
}
export function rayCounters(part,pane){
 const f=part('鉄板焼きと鮓のカウンター',null,1,true)
 outside(part,f,pane);grill(part,f);sushi(part,f);f.finish()
 chairs(part)
 // ２店の境の壁
 const w=part('専門店の間仕切り',null,1,true)
 w.box(13.2,h+1.45,(shopNorth-9.56)/2,.14,2.90,-9.56*-1+shopNorth,0xd9d1c6)
 w.finish()
}
