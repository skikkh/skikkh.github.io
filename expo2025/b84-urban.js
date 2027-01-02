// 西の URBAN RESEARCH EXPO2025 STORE。7月26日公開の来場映像にある「海の展示」と、A・B両方の戸が外へ開いた状態を基準にする。
// 壁・柱・照明・固定の什器は開幕時と夕景の写真で寸法を合わせた。寸法は m、床は y=.03。
import {turn,toUD,toSQ,bars,gates,hinges,walls,room,poles,leaf} from './b84-urban-plan.js?v=u1'
import {goods,wood,steel,red,aqua,ply} from './b84-urban-goods.js?v=396d51780f'
import {messageSize} from './b84-urban-print.js?v=4daa17968f'
import {matAt} from './convenience-kit.js?v=0dacb4685f'
export {print} from './b84-urban-print.js?v=4daa17968f'
export const lamp=()=>[1.12,1.09,1.03]
const white=0xf3f3f0,high=3.13,deck=3.86,silver=0xb4b5b2,outside=0xf4f4f0
// 掛かっている服の色。写真で見える並びの大まかな順だけを使う。
const pale=[0xece7da,0xd9d3c3,0xf0efe9,0xcfc7b4],dark=[0x25272d,0x30323a,0x1d1e22,0x3b3d44],mixed=[0x8f8fa3,0x4a4d57,0xe7e4da,0x7d6f7c,0x2c3036,0xb9b7a8,0x3d5268,0xf0eee8,0x5d6170,0xa7a08c]
const list=(name,tones,n,opt)=>Array.from({length:n},(_,i)=>[name,tones[i%tones.length],opt])

export function build(k){
 const g=goods(k)
 facade(k);within(k,()=>{shellOf(k);ceiling(k);redWall(k,g);boxes(k,g);messageWall(k);register(k,g);fitting(k,g);scaffolds(k,g)})
 windows(k,g);middle(k,g);entrance(k,g)
}
const within=(k,draw)=>k.within(0,0,turn,draw)

// ---- 店先の枠・ガラス・開いた戸 ----
function facade(k){
 const {box,quad,pane,tube,post,film,mobile}=k,head=2.377,top=3.024,w=.028
 // 外側の枠は rightShop が持つ。ここは室内側の厚みだけを足し、両方がそろわない間も単独で枠に見えるようにする。
 const bar=(l,r,b,h,skip)=>{box(l,r,b,h,.004,.07,silver,1,'f'+skip);quad([l,b,.0205],[r,b,.0205],[r,h,.0205],[l,h,.0205],silver,1)}
 for(const x of bars)bar(x-w,x+w,.03,top,'bt')
 for(let i=1;i<bars.length;i++){
  const a=bars[i-1]+w,b=bars[i]-w,door=i===9||i===15
  bar(a,b,head-.03,head+.03,'lr');bar(a,b,top-.055,top,'lr');pane(a,b,head+.03,top-.055,.012)
  if(!door){bar(a,b,.03,.086,'lr');pane(a,b,.086,head-.03,.012)}
  if([3,4,5,6,17,18].includes(i))for(const [l,r,y,h] of [[a+.01,b-.01,head+.038,head+.07],[a+.01,b-.01,top-.095,top-.063],[a+.01,a+.042,head+.07,top-.095],[b-.042,b-.01,head+.07,top-.095]])box(l,r,y,h,.0205,.05,silver,1,r-l>.2?'lr':'tb')
  // ガラスの衝突防止の小さな点
  if(!door)for(let j=0,n=mobile?2:4;j<n;j++){const x=(a+b)/2+(j-(n-1)/2)*.23*(mobile?2:1);quad([x-.008,1.483,.0085],[x+.008,1.483,.0085],[x+.008,1.499,.0085],[x-.008,1.499,.0085],0x8f9291)}
 }
 for(const s of [7.909,10.794,14.725,17.628])film(s-.3,s+.3,1.585,1.915,.009,'decal')
 // 隅の壁の裏と、欄間から天井までの下がり壁
 box(-.16,bars[0]-w,.03,top,.012,.05,0x55585a,0,'fb');box(bars.at(-1)+w,22.47,.03,top,.012,.05,0x55585a,0,'fb');box(-.16,22.47,top,deck,.012,.1,0x5f6262,0,'ft')
 for(const [c,l] of gates){
  box(c-l/2+w,c+l/2-w,-.02,.036,-.06,.1,0x8e8f8d,1,'b')
  matAt(k,c,1.86,.34,1.72,0x6d7072)
 }
 // 4枚とも外へ直角に開いたまま。框、足元の板、両面の引手。
 for(const [h,side] of hinges)k.within(h,-.0505,-Math.PI/2,()=>{
  const f=-.02,b=.02,y=.012,t=head-.036,z=outside
  for(const x of [.008,leaf-.105])box(x,x+.105,y,t,f,b,z,1)
  box(.113,leaf-.105,y,.355,f,b,z,1,'lr');box(.113,leaf-.105,t-.109,t,f,b,z,1,'lr')
  quad([.113,.355,0],[leaf-.105,.355,0],[leaf-.105,t-.109,0],[.113,t-.109,0],0xffffff,10)
  for(const s of [-1,1]){tube([leaf-.055,.845,s*.075],[leaf-.055,1.475,s*.075],.014,0xd8d6d0,1,mobile?5:7);for(const v of [.94,1.38])tube([leaf-.055,v,s*.075],[leaf-.055,v,s*.02],.011,0xd8d6d0,1,5,false)}
  box(leaf-.09,leaf-.02,.68,.78,-.026,.026,0x9a9b98,1);if(!mobile)for(const v of [.3,2.05])box(-.014,.012,v,v+.12,-.026,.026,0x9a9b98,1)
 })
 // 店先の丸柱4本。左端は白壁の面より売場側に出る部分だけを作り、隣の階段室側へは出さない。
 for(const [i,[s,q]] of poles.entries()){
  if(i){post(s,q,.03,deck,.178,0xdfe3e4,0,.178,mobile?12:20);continue}
  const n=mobile?10:16,p=j=>{const a=Math.PI*2*j/n;return [s+.178*Math.cos(a),q+.178*Math.sin(a)]}
  for(let j=0;j<n;j++){const a=p(j),b=p(j+1);if(toUD(...a)[0]<walls.north||toUD(...b)[0]<walls.north||a[1]<.05||b[1]<.05)continue;quad([a[0],.03,a[1]],[b[0],.03,b[1]],[b[0],deck,b[1]],[a[0],deck,a[1]],0xdfe3e4)}
 }
}

// ---- 床・壁・天井 ----
const floorLine=[toUD(-.16,.0),[walls.north,walls.fold],[walls.message,walls.fold],[walls.message,walls.back],[walls.side,walls.back],[walls.side,walls.rear],[walls.end,walls.rear],toUD(22.46,.0)]
function shellOf(k){
 const {quad,tri,box,page,mobile,T,ball}=k,tile=3.4,[l,t,r,b]=page.cells.floor
 const cut=(poly,axis,at,side)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],e=poly[(i+1)%poly.length],m=(a[axis]-at)*side,n=(e[axis]-at)*side;if(m>=0)out.push(a);if(m>=0!==n>=0)out.push(a.map((v,j)=>v+(e[j]-v)*m/(m-n)))}return out}
 for(let i=-1;i<5;i++)for(let j=-1;j<6;j++){
  let p=floorLine;for(const [axis,at,side] of [[0,i*tile,1],[0,(i+1)*tile,-1],[1,j*tile,1],[1,(j+1)*tile,-1]])if(p.length)p=cut(p,axis,at,side)
  p=p.filter((v,n)=>Math.hypot(v[0]-p[(n+1)%p.length][0],v[1]-p[(n+1)%p.length][1])>1e-6);if(p.length<3)continue
  const flip=[(i&1),(j&1)],uv=([u,d])=>{const a=u/tile-i,c=d/tile-j;return [l+(r-l)*(flip[0]?1-a:a),t+(b-t)*(flip[1]?1-c:c)]}
  for(const f of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]))tri(...f.map(n=>[p[n][0],.03,p[n][1]]),0xbab0a2,2,f.map(n=>uv(p[n])))
 }
 // 床の細い目地。写真で見える十字の間隔から約3.3m。
 const seam=(a,c)=>{const [x,z]=a,[u,v]=c,h=.004,n=x===u?[h,0]:[0,h];quad([x-n[0],.0318,z-n[1]],[u-n[0],.0318,v-n[1]],[u+n[0],.0318,v+n[1]],[x+n[0],.0318,z+n[1]],0x82796d)}
 for(const u of [2.35,5.65,8.95,12.25])seam([u,Math.max(.2,(u*.75598+.1)/.65459)],[u,u<walls.side?walls.back:walls.rear])
 for(const d of [2.6,5.9,9.2,12.5,15.8])seam([d<7.95?-.18:1.6,d],[(d*.65459-.1)/.75598,d])
 // 白壁は赤い壁とレジ背面が3.13m、寄せ書きの間仕切りが2.52m、奥の短い壁が2.85m。上は軽量鉄骨の下地が天井裏まで続く。
 const tall=[3.13,2.52,2.52,2.85,2.85,3.13,3.13]
 const run=[floorLine[0],...floorLine.slice(1)]
 for(let i=0;i<run.length-1;i++){
  const a=run[i],e=run[i+1],n=Math.hypot(e[0]-a[0],e[1]-a[1]),high=tall[i]
  k.within(a[0],a[1],Math.atan2(e[1]-a[1],e[0]-a[0]),()=>{
   quad([0,.03,0],[n,.03,0],[n,high,0],[0,high,0],white);quad([0,high,0],[n,high,0],[n,high,.075],[0,high,.075],0xd6d6d2)
   quad([0,high,.075],[n,high,.075],[n,deck,.075],[0,deck,.075],0x928f88);box(0,n,deck-.09,deck,.02,.075,0x74777a,1,'kt')
   for(let x=.15,s=mobile?.606:.303;x<n;x+=s)box(x-.022,x+.022,high,deck-.09,.018,.075,0x6b7074,1,'kbt')
  })
 }
 // 寄せ書きの壁の角は、姿見の側から見える厚みがそのまま続く
 // 売場の中に立つ角柱（一辺30cm）
 box(4.41,4.71,.03,deck,10.83,11.13,0xd9dad7,0,'tb')
 // 寄せ書きの壁の右端の白い片開き戸。閉じたまま。把手は左、上に緑の誘導標識。
 k.within(walls.message,0,Math.PI/2,()=>{
  box(15.2,16.08,.03,2.21,-.012,0,0xdadad6,0,'kb');box(15.25,16.03,.035,2.17,-.02,-.012,0xefefec,0,'kb');for(const x of [15.25,16.03])box(x-.003,x+.003,.035,2.17,-.0212,-.02,0xa9a9a5,0,'k')
  box(15.3,15.37,.98,1.1,-.035,-.02,0xb3b5b4,1,'k');box(15.32,15.46,1.03,1.05,-.075,-.055,0xb3b5b4,1)
  box(15.45,15.82,2.24,2.42,-.07,0,0xe6e8e5,0,'k');k.card(15.635,2.252,-.072,.35,.156,'exit',5)
 })
 // 壁のスイッチとコンセント
 for(const [y,h,w] of [[1.28,.28,.12],[.21,.13,.075]])k.within(walls.north,y>1?1.25:1.58,Math.PI/2,()=>box(-w/2,w/2,y,y+h,-.012,0,0xe4e4e0,0,'k'))
 if(!mobile)ball(.7,3.25,4.4,.05,0xe9e9e6,0,.03,6)
}

// 露出した天井。暗い折板、梁、銀の風道、空調、線状照明と細いスポット。照明の向きは赤い壁に直角。
function inRoom(u,d,pad=.25){
 const f=floorLine;let hit=false
 for(let i=0,j=f.length-1;i<f.length;j=i++){const [a,b]=f[i],[c,e]=f[j];if((b>d)!==(e>d)&&u<(c-a)*(d-b)/(e-b)+a)hit=!hit}
 return hit&&toSQ(u,d)[1]>pad
}
function ceiling(k){
 const {tri,quad,box,tube,mobile,T}=k
 for(const f of T.ShapeUtils.triangulateShape(floorLine.map(v=>new T.Vector2(...v)),[]))tri(...f.map(n=>[floorLine[n][0],deck,floorLine[n][1]]),0x64676a)
 // 折板の溝
 if(!mobile)for(let d=.4;d<17.1;d+=.4){const a=d<7.95?-.18:d<16.2?1.6:walls.side,e=(d*.65459-.12)/.75598;if(e-a>.2)quad([a,deck-.004,d-.05],[e,deck-.004,d-.05],[e,deck-.004,d+.05],[a,deck-.004,d+.05],0x3d4042)}
 // H形の梁。下端は3.42m。
 const beamU=d=>{const a=d<7.95?-.18:1.6,e=(d*.65459-.12)/.75598;for(const [y,h,z] of [[3.42,3.445,.1],[3.445,deck,.012],[deck-.03,deck-.004,.1]])box(a,e,y,h,d-z,d+z,0x8f9698,1,h===deck?'lrtb':'lr')}
 for(const d of [4.55,10.98,16.05])beamU(d)
 for(const [u,d0,d1] of [[4.56,5.35,16.1],[9.6,11.25,17.15]])for(const [y,h,z] of [[3.36,3.385,.1],[3.385,deck,.012]])box(u-z,u+z,y,h,d0,d1,0x8f9698,1,h===deck?'fktb':'fk')
 // 銀色の風道と吹出し
 const duct=(a,b,r=.15)=>{tube(a,b,r,0xb8bcbd,21,mobile?7:11,true);if(!mobile){const n=Math.floor(Math.hypot(b[0]-a[0],b[2]-a[2])/.9);for(let i=1;i<n;i++){const p=a.map((v,j)=>v+(b[j]-v)*i/n),q=a.map((v,j)=>v+(b[j]-v)*(i+.04)/n);tube(p,q,r+.008,0x9ba0a1,21,11,false)}}}
 duct([.9,3.58,1.6],[.9,3.58,7.7]);duct([2.3,3.6,8.3],[2.3,3.6,15.9],.17);duct([2.3,3.6,12.9],[8.6,3.6,12.9],.13);duct([6.6,3.62,9.7],[6.6,3.62,16.9],.15);duct([2.9,3.64,5.2],[2.9,3.64,8.3],.12)
 for(const [u,d] of [[1.35,3.2],[3.4,8.45],[3.2,14.9],[7.6,14.6],[11.2,16.1]]){
  // 天井吊りの四方向空調
  box(u-.42,u+.42,3.31,3.5,d-.42,d+.42,0xb9bcbb,0,'t');box(u-.47,u+.47,3.285,3.312,d-.47,d+.47,0xe7e8e5,0);box(u-.24,u+.24,3.279,3.286,d-.24,d+.24,0xc4c6c4,0,'t')
  for(const s of [-1,1]){box(u-.3,u+.3,3.28,3.286,d+s*.35-.03,d+s*.35+.03,0x4c4f50,0,'t');box(u+s*.35-.03,u+s*.35+.03,3.28,3.286,d-.3,d+.3,0x4c4f50,0,'t')}
  if(!mobile)for(const a of [-.36,.36])for(const c of [-.36,.36])tube([u+a,3.5,d+c],[u+a,deck,d+c],.006,0x9ba0a1,1,3,false)
 }
 // 吊りの線状照明とスポット。1.25mの器具を1.36m間隔の列に並べる。
 for(let j=0;j<12;j++)for(let i=0;i<7;i++){
  const d=.95+j*1.36,u=.85+i*2.02+((j+1)%2)*.38,a=u-.625,e=u+.625
  if(!inRoom(a-.12,d)||!inRoom(e+.12,d)||!inRoom(e+.12,d+.3))continue
  box(a,e,3.1,3.145,d-.033,d+.033,0xe9eae7,0,'b');quad([a+.02,3.098,d-.026],[e-.02,3.098,d-.026],[e-.02,3.098,d+.026],[a+.02,3.098,d+.026],0xfffaf0,4)
  for(const s of mobile?[]:[a+.15,e-.15])tube([s,3.145,d],[s,deck,d],.004,0x8d9294,1,3,false)
  // 片端のスポット。壁や棚へ少し傾ける。
  const x=i%2?e-.1:a+.1,t=i%2?.05:-.05
  tube([x,3.1,d],[x,3.03,d],.013,0xe6e7e4,0,mobile?4:6,false);tube([x,3.04,d],[x+t,2.92,d+.03],.036,0xeceded,0,mobile?6:8,true);tube([x+t,2.9195,d+.03],[x+t*1.01,2.918,d+.03],.028,0xfff6e4,4,mobile?6:8,true)
 }
}

// ---- 赤い壁と、折返しの姿見 ----
function redWall(k,g){
 const {quad,tri,box,card,tube,page,mobile}=k,y0=.715,y1=2.295,wide=1.82
 k.within(walls.north,0,Math.PI/2,()=>{
  card(4.27,2.475,-.004,4.13,.36,'title',2,0,white)
  // 左端と右端だけ外側の角を丸めた3枚。間は8cm。
  for(const [i,x] of [1.46,3.36,5.26].entries()){
   const R=.17,cell=page.cells[i?'panelB':'panelA'],p=[],arc=(cx,cy,a)=>{for(let j=0;j<=5;j++){const t=a+Math.PI/2*j/5;p.push([cx+R*Math.cos(t),cy+R*Math.sin(t)])}}
   i===2?arc(x+wide-R,y0+R,-Math.PI/2):p.push([x+wide,y0]);i===2?arc(x+wide-R,y1-R,0):p.push([x+wide,y1])
   i===0?arc(x+R,y1-R,Math.PI/2):p.push([x,y1]);i===0?arc(x+R,y0+R,Math.PI):p.push([x,y0])
   const uv=([a,b])=>[cell[0]+(cell[2]-cell[0])*(a-x)/wide,cell[3]+(cell[1]-cell[3])*(b-y0)/(y1-y0)],c=[x+wide/2,(y0+y1)/2]
   for(let j=0;j<p.length;j++){const a=p[j],b=p[(j+1)%p.length];tri([...a,-.06],[...b,-.06],[...c,-.06],0xffffff,2,[uv(a),uv(b),uv(c)]);quad([...a,0],[...b,0],[...b,-.06],[...a,-.06],0xd8b98a)}
  }
  const f=-.06
  // 左の板。麻布の「食はもうファッションだ」、上の白い札、右の紙3枚。
  tube([1.62,1.985,f-.03],[2.42,1.985,f-.03],.013,wood,6,6);card(2.02,1.02,f-.022,.64,.955,'linen')
  card(2.03,2.09,f-.012,.7,.11,'slip');for(let i=0;i<3;i++)card(2.75,1.74-i*.36,f-.012,.27,.33,'slip')
  // 中央の板。帽子、小棚、吊り袋。
  const X=a=>3.36+a*wide,Y=b=>y1-b*(y1-y0)
  for(const [a,b,t] of [[.07,.24,0x23315a],[.22,.24,0xc02a35],[.37,.25,0xe9b9be],[.07,.52,0xcbb8a4],[.22,.53,0x3e557f],[.37,.53,0xb9222e]]){g.cap(X(a),Y(b),f-.005,t,{up:0});if(!mobile)k.ball(X(a),Y(b)+.1,f-.02,.018,0x8d9294,1,.018,5)}
  for(const [a,b] of [[.05,.8],[.17,.85],[.29,.82],[.36,.93]])g.cap(X(a),Y(b),f-.005,0x232327,{up:0,r:.105})
  for(const [b,u,v] of [[.27,0xc7303b,0xf1ece4],[.49,0xf1ece4,0xc7303b]]){box(X(.58),X(.92),Y(b)-.016,Y(b),f-.16,f,0xe7cfa6,6);g.cap(X(.68),Y(b),f-.075,u,{r:.085});g.cap(X(.84),Y(b),f-.075,v,{r:.085})}
  g.bag(X(.61),Y(1.07),f-.075,.3,.5,.12,0x6d63a8,{handle:.17});g.bag(X(.8),Y(1.16),f-.06,.22,.42,.08,0xa9d1ca,{handle:.24})
  // 右の板。青・茶・黄のかばん、色ひも、小物、白とカーキのトート。
  const Z=a=>5.26+a*wide
  for(const [a,t,w] of [[.17,0x27506f,.46],[.45,0x7d3f1c,.5],[.76,0xefe08a,.6]]){g.bag(Z(a),Y(.5),f-.12,w,.3,.2,t,{handle:.36,span:.62,taper:.92});box(Z(a)-.05,Z(a)+.05,Y(.5)+.17,Y(.5)+.2,f-.205,f-.19,g.shade(t,.7),8,'k')}
  for(const [a,t] of [[.07,0x4a3a78],[.13,0xa82536],[.22,0xe2c64a]]){for(const s of [-1,1])tube([Z(a),Y(.58),f-.015],[Z(a)+s*.045,Y(.86),f-.02],.007,t,0,4,false);quad([Z(a)-.05,Y(.93),f-.02],[Z(a),Y(.98),f-.02],[Z(a)+.05,Y(.93),f-.02],[Z(a),Y(.86),f-.02],t)}
  for(const [i,a] of [.32,.4,.48].entries()){box(Z(a)-.022,Z(a)+.022,Y(.86),Y(.68),f-.018,f-.004,0xe9e4da,0,'k');k.ball(Z(a),Y(.7),f-.03,.03,[0xd8404a,0xf1ede2,0xefe3d3][i],8,.03,6)}
  g.bag(Z(.66),Y(1.17),f-.075,.4,.62,.1,0xe9e2d0,{handle:.2,taper:.72});g.bag(Z(.88),Y(1.18),f-.07,.38,.64,.1,0x8c9072,{handle:.2,taper:.68})
 })
 // 折返しの姿見。床から2mの鏡板だけで、映り込みは明るい灰色の面に留める。
 const d=walls.fold;box(.76,1.42,.06,1.99,d-.03,d-.004,0xd4d6d3,1,'k');quad([.772,.072,d-.0315],[1.408,.072,d-.0315],[1.408,1.978,d-.0315],[.772,1.978,d-.0315],0xd3dad9,8)
 quad([.95,.8,d-.032],[1.35,.95,d-.032],[1.35,1.7,d-.032],[.95,1.62,d-.032],0xa93a48,8)
}
function messageWall(k){
 k.within(walls.message,8,Math.PI/2,()=>k.card(messageSize[0]/2,.3,-.004,...messageSize,'message',2,0,white))
}

// 10: 赤い壁の手前の木箱棚。4段2列、口は窓の側、奥板は赤と水色が交互。
function boxes(k,g){
 k.within(2,4.64,Math.PI/2,()=>{
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){
   const x=i*.65,y=.034+j*.445,c=x+.325,h=y+.021;g.crate(x,x+.65,y,y+.442,0,.6,(i+j)%2?0x9f2134:0x6fb0c2)
   if((i+j)%3===0)for(const v of [-.17,.05])g.shoe(c+v+.05,h,.22,[0x2a2c31,0x7a5a42,0xd9d3c6,0x3e557f][(i+j)%4],0xeae7df)
   else if((i+j)%3===1)g.fold(c,h,.27,.36,.28,4+j%2,[[0x2c3a58,0xefece4],[0xc9b08a,0x5b4a3e],[0xe9e2ee,0x8f8fa3]][j%3])
   else {g.bag(c-.12,h,.24,.26,.2,.12,[0x7d3f1c,0x27506f][i],{handle:.1});k.box(c+.08,c+.24,h,h+.12,.14,.34,0xe8dcc6,8,'b')}
  }
  g.cap(.3,1.815,.3,0x23315a);g.cap(.62,1.815,.28,0xe9e2d4);g.bag(1.0,1.815,.3,.34,.2,.14,0xc9b08a,{handle:.12})
 })
}

// ---- レジと大きな UR ----
const letters=[
 // Uは左の縦棒が裾で丸まり、内側のすき間が右下へ細くとがる。Rの穴は細いレンズ形。開幕11・13の拡大から。
 {x:0,line:[[0,1.39],[.28,1.39],[.28,.55],[.31,.37],[.375,.21],[.455,.09],[.455,1.39],[.74,1.39],[.74,0],[.19,0],[.1,.12],[.03,.28],[0,.46]]},
 {x:.96,line:[[0,0],[0,1.39],[.42,1.39],[.57,1.35],[.67,1.22],[.71,1.02],[.69,.85],[.63,.71],[.55,.63],[.72,0],[.41,0],[.3,.5],[.27,.5],[.27,0]],hole:[[.3,1.25],[.38,1.15],[.41,1.0],[.39,.86],[.3,.73]]}
]
function register(k,g){
 const {box,quad,tri,card,tube,page,mobile,T}=k,d=walls.rear,[a,b,c,e]=page.cells.flame
 for(const {x,line,hole} of letters){
  const all=hole?[...line,...hole]:line,tris=T.ShapeUtils.triangulateShape(line.map(p=>new T.Vector2(...p)),hole?[hole.map(p=>new T.Vector2(...p))]:[])
  const at=([u,v],z)=>[10.8+x+u,1.32+v,d-z],uv=([u,v])=>[a+(c-a)*(x+u)/1.69,e+(b-e)*v/1.4]
  for(const f of tris)tri(...f.map(i=>at(all[i],.13)),0xffffff,2,f.map(i=>uv(all[i])))
  for(const p of hole?[line,hole]:[line]){
   // 輪郭の外（穴は内）へ3.2cm出る灰色の縁。角は両隣の辺の向きを合わせて留める。
   const n=p.length,side=p.reduce((t,q,i)=>{const r=p[(i+1)%n];return t+q[0]*r[1]-r[0]*q[1]},0)>0?1:-1,way=side*(p===hole?-1:1)
   const edge=i=>{const q=p[(i+n)%n],r=p[(i+1+n)%n],l=Math.hypot(r[0]-q[0],r[1]-q[1]);return [(r[1]-q[1])/l*way,(q[0]-r[0])/l*way]}
   const out=p.map((q,i)=>{const a=edge(i-1),b=edge(i),m=[a[0]+b[0],a[1]+b[1]],l=Math.max(.55,(m[0]*m[0]+m[1]*m[1])/2);const o=p===hole?.016:.032;return [q[0]+m[0]/l*o,q[1]+m[1]/l*o]})
   for(let i=0;i<n;i++){const j=(i+1)%n;quad(at(p[i],.13),at(p[j],.13),at(out[j],.125),at(out[i],.125),0xc9c2b4,1);quad(at(out[i],.0),at(out[j],.0),at(out[j],.125),at(out[i],.125),0x5e574d,1)}
  }
 }
 // 赤い半透明の板の腰、合板の台輪、白い天板。長さ2.2m、奥行.75m。
 const [l,r,f,z]=[9.94,12.12,15.57,16.32]
 box(l+.05,r-.05,.03,.17,f+.05,z-.03,0xe3bd87,6,'b');box(l+.012,r-.012,.17,.95,f+.02,z-.01,0x9f1a2e,8,'tb');box(l,r,.95,1.0,f,z,0xf1f0ec)
 for(const u of [.71,1.41])box(l+u-.006,l+u+.006,.17,.95,f+.016,f+.02,0x5d0d1b,0,'ktb');for(const u of [l+.35,l+1.05,l+1.78])quad([u-.18,.2,f+.0185],[u+.06,.2,f+.0185],[u+.2,.92,f+.0185],[u+.02,.92,f+.0185],0xb7253a,8)
 // 会計の端末・読取機・小さな札
 for(const u of [10.45,11.45]){k.within(u,15.92,Math.PI,()=>{box(-.14,.14,1.0,1.012,-.1,.1,0x2a2c2f);quad([-.16,1.03,.02],[.16,1.03,.02],[.16,1.24,.09],[-.16,1.24,.09],0x17191d,8);quad([-.15,1.04,.016],[.15,1.04,.016],[.15,1.23,.084],[-.15,1.23,.084],0x9fb9c6,4);tube([0,1.01,.06],[0,1.1,.06],.012,0x3a3c40,1,5)});quad([u-.16,1.03,15.935],[u+.16,1.03,15.935],[u+.16,1.24,15.865],[u-.16,1.24,15.865],0x1b1d21,8)}
 box(10.86,10.96,1.0,1.05,15.72,15.86,0x202226,8,'b');box(11.78,11.98,1.0,1.03,15.7,15.96,0x34373b,8,'b');for(const u of [10.15,11.12])k.within(u,15.7,0,()=>card(0,1.002,0,.13,.1,'slip',2,.04))
 // 左の白い小型冷蔵ケース。上に青い札。
 k.within(9.27,16.62,0,()=>{
  box(0,.58,.03,.99,.02,.56,0xeceeec,8,'bf');quad([.03,.12,.05],[.55,.12,.05],[.55,.95,.05],[.03,.95,.05],0xcfdadb,4);for(const y of [.12,.4,.68]){box(.03,.55,y-.012,y,.05,.4,0xf4f5f3,12);g.line(.05,.53,y,.12,.075,(x,v,w,i)=>k.stub(x,v,w,.2,.028,0xe9e9e4,[0x3b2a20,0xd9b36a,0x5f8f4a][i%3]))}
  for(const [p,q,u,v] of [[0,.58,.03,.12],[0,.58,.95,.99],[0,.035,.12,.95],[.545,.58,.12,.95]])box(p,q,u,v,0,.04,0xe4e6e4,1);k.pane(.035,.545,.12,.95,.012);box(.5,.52,.45,.65,-.03,-.012,0xb7baba,1)
  k.within(.29,.2,0,()=>{box(-.14,.14,.99,1.0,-.05,.1,0xe9ebea);quad([-.13,1.0,0],[.13,1.0,0],[.13,1.33,.05],[-.13,1.33,.05],0x3f7fb4,8);card(0,1.04,-.004,.2,.14,'slip',2,.02)})
 })
 // 右端の細い置台
 box(12.62,13.32,.03,.74,16.72,17.12,0x8b9094,1,'b');box(12.6,13.34,.74,.76,16.7,17.14,0xb3b8ba,1);for(const u of [12.8,13.12]){k.within(u,16.86,0,()=>{box(-.13,.13,.76,.772,-.06,.08,0xe8eaea);card(0,.775,0,.22,.27,'slip',2,.05)})}
 // 会計列の銀色の支柱と青い帯。来場映像の約1〜2秒と6月の外からの写真で同じ位置。
 const line=[[10.5,14.72],[11.45,14.68]];k.belt(line,{tone:0xc9cccc,kind:1});k.strap(...line,0x2b4f95)
 // レジの右端の脇、折った茶色の袋を積んだ銀色の台車
 const [q,w,m,n]=[12.3,12.74,15.72,16.04];for(const x of [q,w])for(const y of [m,n]){tube([x,.1,y],[x,1.0,y],.011,0xc9cccc,1,mobile?4:6);k.ball(x,.062,y,.03,0x1d1e20,8,.03,5)}
 for(const y of [.11,.99]){for(const z of [m,n])tube([q,y,z],[w,y,z],.011,0xc9cccc,1,mobile?4:6,false);for(const x of [q,w])tube([x,y,m],[x,y,n],.011,0xc9cccc,1,mobile?4:6,false)}
 for(let i=0,c=mobile?5:13,h=.62/c;i<c;i++){const o=.008*((i*5)%4-1.5);box(q+.02+o,w-.02+o,.125+i*h,.125+(i+.88)*h,m+.02-o,n-.02,i%3?0xb98f5c:0xa87f4f,0,'b')}
}

// ---- 奥の試着室 ----
// 来場映像の約1〜12秒の6コマから撮影位置を解いて求めた。短い白壁の先に2室が並び、カーテンはどちらも右の支柱側へ寄せてある。
// 短い壁の角へ立て掛けた姿見は、室の口へ少しはみ出す。鏡の映り込みは作らず、明るい灰色の面に留める。
function leaning(k,u,d,w,h=1.92,lean=.36){
 const {quad}=k,m=(x,y,o=0)=>[u+x,.04+y,d-lean*(1-y/h)-.02+o],q=(a,b,p,s,t,kind,o)=>quad(m(a,p,o),m(b,p,o),m(b,s,o),m(a,s,o),t,kind)
 q(0,w,0,h,0xc3c8c8,1,0);q(.022,w-.022,.022,h-.022,0xcfd6d5,8,-.004);q(w,0,0,h,0x8d9292,0,.022)
 for(const x of [0,w])quad(m(x,0),m(x,h),m(x,h,.022),m(x,0,.022),0xa8adad,1);quad(m(0,h),m(w,h),m(w,h,.022),m(0,h,.022),0xa8adad,1)
}
function fitting(k,g){
 const {box,quad,tube,post,mobile}=k,b=walls.rear,y=2.32
 const rail=p=>{for(let i=1;i<p.length;i++)tube([p[i-1][0],y,p[i-1][1]],[p[i][0],y,p[i][1]],.0135,steel,1,mobile?4:7,false)}
 rail([[walls.side,16.26],[5.83,16.26],[5.83,b]]);rail([[7.12,b],[7.12,16.26],[8.76,16.26],[8.76,b]])
 // 前角の2本1組の足場管。赤い留め具を細い棒でつなぐ。
 for(const u of [5.83,8.76]){
  for(const d of [16.28,16.68]){post(u,d,.03,deck,.0243,steel,21,.0243,mobile?5:8);box(u-.05,u+.05,1.48,1.69,d-.05,d+.05,red,8);box(u-.075,u+.075,.03,.044,d-.075,d+.075,steel,1,'b')}
  for(const v of [1.5,1.67])tube([u-.045,v,16.28],[u-.045,v,16.68],.011,0x4c4547,1,mobile?3:5,false)
 }
 // カーテンの竿は一段低い2.06m。左の室は右側面に沿って壁まで、右の室は支柱の裏へ寄せてある。
 for(const [a,c] of [[[5.68,16.3],[5.72,b]],[[8.86,16.34],[9.04,b]]])tube([a[0],2.06,a[1]],[c[0],2.06,c[1]],.0125,steel,1,mobile?4:7,false)
 // 寄せたカーテン。上で細く、裾へ広がるひだ。下端は床から4cm。
 for(const [a,c,p,q] of [[[5.68,16.36],[5.72,17.14],[5.6,16.33],[5.73,17.12]],[[8.85,16.38],[8.98,16.84],[8.8,16.42],[9.14,16.92]]]){
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/l,nd=(p[0]-q[0])/l,n=mobile?12:26,rows=[[2.045,0,.026],[1.8,.12,.034],[1.0,.62,.044],[.07,1,.055]]
  const at=(j,[h,t,w])=>{const e=j/n,o=j&1?w:-w,f=i=>(a[i]+(c[i]-a[i])*e)*(1-t)+(p[i]+(q[i]-p[i])*e)*t;return [f(0)+nx*o,h,f(1)+nd*o]}
  for(let j=0;j<n;j++)for(let i=1;i<rows.length;i++){const s=[at(j,rows[i]),at(j+1,rows[i]),at(j+1,rows[i-1]),at(j,rows[i-1])];quad(...s,j&1?0xd8d6d0:0xc6c4be);quad(s[1],s[0],s[3],s[2],j&1?0xcdcbc5:0xbdbbb5)}
 }
 leaning(k,4.2,walls.back,.82,1.9,.2);leaning(k,5.9,b,.62);leaning(k,7.74,b,.68)
 // 3段の木箱棚。口は売場の側、右の側板が奥の通路から見える。
 k.within(3.31,15.72,0,()=>{
  for(let j=0;j<3;j++){const v=.075+j*.51;g.crate(0,.54,v,v+.505,0,.44,ply);for(const x of mobile?[.27]:[.15,.38])g.fold(x,v+.021,.2,.2,.24,3+(j+(x>.3?1:0))%3,[[0xb4323f,0x2a4a86,0xece7da],[0x2f6a55,0x31343c],[0xc9b08a,0xf0eee8]][j])}
  for(const x of [.06,.48])for(const z of [.06,.38])k.ball(x,.052,z,.022,0x1d1e20,0,.022,5)
 })
 // 腰掛けの木箱2つと、壁ぎわの深緑・濃灰・赤茶の箱
 for(const [u,d] of [[6.13,16.74],[8.2,16.74]]){box(u,u+.35,.03,.42,d,d+.3,ply,6,'b');box(u+.015,u+.335,.4205,.4225,d+.015,d+.285,0xc79a62,6,'b')}
 box(6.5,6.76,.03,.44,16.84,17.16,0x25545a,8,'b');box(6.8,7.06,.03,.62,16.78,17.16,0x4b4845,8,'b');box(6.788,6.8,.05,.6,16.8,16.83,0xe4e4e0,1);box(7.12,7.5,.03,.42,16.76,17.14,0x1f5257,8,'b');box(7.66,8.12,.03,.27,16.72,16.98,0x5a1620,8,'b')
 // 靴を脱ぐ位置の黒い足形。1室に1組。
 for(const [u,v] of [[6.29,16.0],[8.24,15.9]])for(const s of [-1,1])for(const [z,a,c] of [[-.055,.045,.085],[.085,.036,.045]]){const o=[u+s*.075,v+z],n=8;for(let i=0;i<n;i++)k.tri([o[0],.0335,o[1]],[o[0]+a*Math.cos(i*Math.PI/4),.0335,o[1]+c*Math.sin(i*Math.PI/4)],[o[0]+a*Math.cos((i+1)*Math.PI/4),.0335,o[1]+c*Math.sin((i+1)*Math.PI/4)],0x1b1b1d)}
}

// ---- 足場管の棚 3組 ----
function scaffolds(k,g){
 const {box,quad,tube,ball,card,mobile,within:put}=k,{posts,pole,board,row,wear,hanger,cap,bag,fold,line}=g
 const rim=0xe9e9e5
 // 11: Aの正面。長手は赤い壁へ向かう方向。
 {
  const xs=[2.8,3.92],ds=[7.24,8.02,8.8,9.56];posts(xs,ds)
  for(const u of xs)for(const y of [.35,.94,1.53,2.14,2.62])pole([u,y-.04,ds[0]-.06],[u,y-.04,ds[3]+.06])
  for(const d of ds)for(const y of [.35,.94,2.14])pole([xs[0]-.06,y+.012,d],[xs[1]+.06,y+.012,d])
  board(3.3,3.98,7.2,8.84,1.005,0xf1f0ec,0xd9c29a);board(3.3,3.98,7.2,8.06,.42,0xf1f0ec,0xd9c29a);board(3.3,3.98,8.06,8.84,.62,aqua,0x6fb6c9);board(3.3,3.98,8.84,9.62,.42,aqua,0x6fb6c9)
  // 卓上のたたみ物、だるま、低い段の印刷Tシャツ、帽子
  for(let i=0;i<3;i++)card2(k,3.48+.02*i,.421,7.38+i*.25,.34,.2,'tees')
  line(7.32,7.98,1.006,3.68,.17,(d,y,u,i)=>fold(u,y,d,.4,.15,1+i%2,[0xf0ede6,0xe3ddd0]));line(8.12,8.5,1.006,3.72,.13,(d,y,u,i)=>daruma(k,u,y,d,.055+.012*(i%2),i%2));line(8.55,8.8,1.006,3.7,.13,(d,y,u)=>cap(u,y,d,0x57506e,{turn:-Math.PI/2}))
  for(const [d,t] of [[9.0,0xeeece6],[9.23,0xa61e30],[9.45,0x26406f]])cap(3.72,.421,d,t,{turn:-Math.PI/2,r:.1})
  // 奥の竿の濃い色の列と、右端の白い列
  rail(k,[2.95,1.56,7.28],[2.95,1.56,8.76]);rail(k,[3.86,1.56,8.86],[3.86,1.56,9.52])
  alongD(k,g,8.88,9.5,1.5,3.86,[...list('coat',[0xf1efe9],3),...list('coat',pale,7)])
  alongD(k,g,7.32,8.72,1.5,2.95,[...list('long',[0x1f5a5c],2),...list('long',[0x7c1c2c,0x8d2233],3),...list('tee',[0xd9c6a8],1),...list('long',dark,8)])
  // 上の横管から通りに向けて吊った、のれん・Tシャツ・花柄の羽織
  put(3.96,7.62,Math.PI/2,()=>{tube([-.19,2.52,0],[.19,2.52,0],.009,wood,6,5);k.card(0,1.62,.0,.24,.89,'noren')})
  put(3.96,8.4,Math.PI/2,()=>{hanger(2.5);wear('tee',2.48,0xf3f2ee,{t:.1,full:true,cell:['backprint',.3,.38,.16]})})
  put(3.96,9.18,Math.PI/2,()=>{hanger(2.5);wear('coat',2.48,0xf3f1ea,{t:.12,full:true,cell:['flowers',.46,.58,.12]})})
  // 角に掛けた赤い水玉のトート
  bagD(k,g,4.0,9.66,.98,.36,.42,0xead9cc,{cell:'giraffe',handle:.32})
  // 床の折りたたみ椅子
  for(const [u,d] of [[3.05,8.3],[2.98,9.05]])for(const s of [-1,1]){for(const t of [-1,1])tube([u-.13*t,.04,d+s*.12],[u+.13*t,.36,d+s*.12],.009,0x22262a,1,4,false);box(u-.15,u+.15,.355,.365,d-.15,d+.15,0x2a3b3d,0)}
 }
 // 12: 角柱のわき。水色の棚と小物、裏の合板の孔あき板。
 {
  const xs=[2.82,4.1],ds=[9.88,10.56,11.18];posts(xs,ds)
  for(const u of xs)for(const y of [.35,.94,1.53,2.14])pole([u,y-.04,ds[0]-.06],[u,y-.04,ds[2]+.06]);for(const d of ds)for(const y of [.35,.94,1.53,2.14])pole([xs[0]-.06,y+.012,d],[xs[1]+.06,y+.012,d])
  board(3.42,4.16,9.84,11.2,.42,aqua,0x6fb6c9);board(3.42,4.16,9.84,11.2,1.005,aqua,0x6fb6c9);board(3.3,4.16,9.84,11.2,1.6,0xf1f0ec,0xd9c29a)
  box(3.02,3.05,.98,2.3,9.9,11.16,ply,6)
  for(const y of [1.25,1.45,1.9,2.1])line(10.0,11.08,y,3.075,.17,(d,h,u,i)=>box(u-.012,u+.012,h-.07,h+.05,d-.045,d+.045,[0x4f9f6a,0x3f6fae,0xe7ddc8,0xb4323f,0xe9e6de][(i+Math.round(y*10))%5],8,''))
  line(9.95,11.1,.421,3.8,.155,(d,y,u,i)=>fold(u,y,d,.36,.13,2+i%3,[[0x2d4a78,0xefede6],[0xb0263a,0x2a2c31],[0xefede6,0xd4c9b2]][i%3]))
  line(9.95,11.1,1.006,3.86,.12,(d,y,u,i)=>i%4===3?cap(u,y,d,0xb0263a,{turn:-Math.PI/2}):box(u-.07,u+.07,y,y+.03+.05*(i%3),d-.045,d+.045,[0xeae4d4,0xb4323f,0x74b3bd,0x2f3238][i%4],8,'b'))
  line(9.95,11.1,1.6,3.8,.19,(d,y,u,i)=>box(u-.07,u+.07,y,y+.1+.05*(i%2),d-.06,d+.06,[0xf0eee8,0xc23341,0xe9dfc9][i%3],8,'b'))
  bagD(k,g,4.2,10.24,.42,.3,.36,0xf0ece2,{cell:'tees',handle:.3});bagD(k,g,4.2,9.98,.52,.28,.34,0xb0263a,{handle:.28})
  // 角柱の奥の木の台。掛け物を下げる。
  put(3.5,11.12,0,()=>{for(const s of [-.3,.3])box(s-.02,s+.02,.05,1.72,-.02,.02,wood,6,'b');box(-.32,.32,1.68,1.72,-.02,.02,wood,6);box(-.32,.32,1.3,1.34,-.02,.02,wood,6)
   for(const s of [-.22,-.08,.08,.22]){tube([s,1.3,-.03],[s,1.22,-.03],.004,0x2a2c31,0,3,false);ball(s,1.16,-.03,.026,0x23262c,8,.06,5)}for(const s of [-.3,.3])box(s-.03,s+.03,.032,.07,-.2,.1,wood,6,'b')})
 }
 // 13: 奥の棚。3段の台に帽子・小型画面・たたみ物、角に生成りのトート。
 {
  const xs=[3.58,4.82],ds=[12.45,13.33];posts(xs,ds)
  for(const y of [.35,.94,1.53,2.14]){for(const u of xs)pole([u,y-.04,ds[0]-.06],[u,y-.04,ds[1]+.06]);for(const d of ds)pole([xs[0]-.06,y+.012,d],[xs[1]+.06,y+.012,d])}
  board(3.54,4.86,12.41,13.37,1.4,0xe6cda2,0xd5b37d);board(3.54,4.86,12.41,13.37,.9,aqua,0x5fb2c8);board(3.54,4.86,12.41,13.37,.44,aqua,0x5fb2c8)
  // 帽子の山と、頭上に吊った帽子
  for(const [u,d,t,y] of [[3.85,12.66,0x55565a,1.401],[4.12,12.62,0x6b6a6c,1.401],[3.96,12.86,0x3b3c42,1.47],[4.6,12.62,0x55565a,1.401]])cap(u,y,d,t,{r:.115,brim:.1,turn:u})
  for(const [u,d,t] of [[4.0,13.3,0x26272b],[4.28,13.3,0x8d8b8a],[4.56,13.3,0x2d2f34]])if(!mobile||u<4.3){tube([u,2.12,d],[u,2.0,d],.004,0x9ba0a1,1,3,false);cap(u,1.95,d,t,{up:0,r:.1})}
  put(4.74,12.9,Math.PI/2,()=>{box(-.13,.13,1.401,1.415,-.02,.1,0x2a2c2f);quad([-.13,1.42,-.01],[.13,1.42,-.01],[.13,1.58,.035],[-.13,1.58,.035],0x17191d,8);card(0,1.43,-.014,.235,.135,'display',5,.038)})
  line(12.5,12.78,1.401,4.68,.1,(d,y,u,i)=>box(u-.06,u+.06,y,y+.02,d-.035,d+.035,i%2?0x2a2622:0xc79a45,8,'b'));for(const [d,t] of [[13.1,0xb0263a],[13.22,0xe6c33f]])fold(4.62,1.401,d,.32,.1,3,[t,0xefece4])
  // 畳んだTシャツ、袋物
  for(let i=0;i<4;i++){fold(4.6,.901,12.58+i*.2,.36,.18,4,[0xf0eee8,0xe7e4da]);card2(k,4.6,1.02,12.58+i*.2,.3,.16,'tees');fold(3.98,.901,12.58+i*.2,.36,.18,3,[[0x24366a,0xf0eee8],[0xb0263a,0xefece4]][i%2])}
  for(const u of [3.8,4.1,4.4,4.68])line(12.5,13.28,.441,u,.15,(d,y,x,i)=>box(x-.11,x+.11,y,y+.035+.02*(i%2),d-.06,d+.06,[0x2b2e35,0xdfe2e2,0x6d7479,0xf0eee8][i%4],8,'b'))
  bagD(k,g,4.88,12.62,.74,.37,.44,0xefe5cf,{cell:'okini',handle:.34});bagD(k,g,4.88,13.12,.74,.37,.44,0xeadfc6,{handle:.34})
  // 衣類の列と、端で正面を見せる灰色のTシャツ
  const u0=2.8,u1=4.5;posts([u0,u1],[14.2],{});for(const y of [.35,2.14])pole([u0-.06,y,14.2],[u1+.06,y,14.2]);for(const u of [u0,u1])for(const y of [.35,2.14])pole([u,y,13.33],[u,y,14.26]);pole([u0-.06,.35,13.45],[u1+.06,.35,13.45])
  rail(k,[u0,1.68,13.85],[u1,1.68,13.85]);for(const u of [u0,u1])pole([u,1.68,13.33],[u,1.68,14.26])
  row(2.88,4.36,1.62,13.85,[...list('tee',mixed,8),...list('long',mixed,8)],{t:.075})
  put(4.62,13.86,Math.PI/2,()=>{hanger(1.62);wear('wide',1.6,0xa69d8c,{t:.12,full:true,cell:['figure',.34,.42,.14]})})
  board(2.76,4.54,13.43,14.24,.42,0xe6cda2,0xd5b37d);line(2.95,4.35,.421,13.8,.3,(u,y,d,i)=>box(u-.11,u+.11,y,y+.08,d-.16,d+.16,[0x30333a,0xe8e2d4,0x9a6b3c][i%3],0,'b'))
  g.crate(4.0,4.44,.032,.24,13.62,14.04,ply);for(const u of [2.98,3.16])g.shoe(u,.032,12.9,u<3.1?0x2b4a94:0xb0263a,0x2b4a94,.5)
 }
}
const rail=(k,a,b)=>k.tube(a,b,.0125,steel,1,k.mobile?4:7,false)
// 棚の上に平らに置いた柄物。上を向く1枚。
function card2(k,u,y,d,w,h,cell){k.quad([u+w/2,y+.002,d-h/2],[u+w/2,y+.002,d+h/2],[u-w/2,y+.002,d+h/2],[u-w/2,y+.002,d-h/2],0xffffff,2,cell)}
// 竿がDへ伸びる列。服の面は竿に直角。
function alongD(k,g,d0,d1,y,u,items){k.within(u,0,Math.PI/2,()=>g.row(d0,d1,y,0,items))}
function bagD(k,g,u,d,y,w,h,tone,opt){k.within(u,d,Math.PI/2,()=>g.bag(0,y,0,w,h,.09,tone,opt))}
// だるまの置物。写真で見える白地に赤・黒の塗り分けだけを面の色で置き、顔や文字は描かない。
function daruma(k,x,y,d,r,black){const t=black?0x27282c:0xb92f3c;k.ball(x,y+r*1.05,d,r,0xefece4,8,r*1.08,k.mobile?6:8);k.ball(x,y+r*.72,d,r*1.02,t,8,r*.4,k.mobile?6:8)}

// ---- 窓際: 赤い継手の衣類掛け、海の展示の背面、消火器 ----
function windows(k,g){
 const {box,quad,card,tube,ball,film,mobile}=k,{row,rack,wear,torso,framed,shoe}=g
 for(const [s,items] of [[3.42,[...list('long',[0xefe3cd,0xe9d9bd],4),...list('coat',[0xb0263a],2),...list('tee',dark,3),...list('coat',[0x5b4a3e,0x2a2c31],4),...list('wide',pale,3)]],[5.2,[...list('wide',[0xf0e4d2,0xead6c0],4),...list('tee',[0xc02a35],2),...list('coat',[0x3b3d44,0x5a4f47],4),...list('long',[0x23252b,0xa4988a],4)]]])
  k.within(s,.45,0,()=>{rack(1.52);row(-.68,.68,1.55,0,items);for(let i=0;i<(mobile?2:5);i++)shoe(-.6+i*.27,.03,-.02,[0x2a2c31,0x6b5648,0xd9d3c6][i%3],0xeae7df,.15*(i%3-1));for(const v of [-.6,.6])box(v-.09,v+.09,1.8,1.95,-.06,.06,ply,6)})
 // 窓ぎわに正面を向けたTシャツと、赤い水玉の袋を掛けた人台
 k.within(4.32,.42,0,()=>{g.hanger(1.6);wear('tee',1.58,0xc02a35,{t:.1,full:true})})
 k.within(6.52,.45,.5,()=>{torso(1.5,'wide',0xf1efe9);quad([-.2,1.5,-.115],[-.16,1.5,-.115],[.12,1.02,-.13],[.08,1.02,-.13],0xb81f38);g.bag(.1,.62,-.16,.42,.42,.1,0xead9cc,{cell:'giraffe',handle:0})})
 // 水色の腰掛け
 box(6.9,7.14,.03,.45,.3,.58,aqua,8,'b');box(6.94,7.1,.03,.4,.29,.3,0x5fa9bd,8,'kb')
 // 丸柱わきに吊った白い提灯と、Aのわきの黒い球
 k.within(7.37,.68,0,()=>{const y=1.98,h=.52,r=.17,n=mobile?8:14,[a,b,c,e]=k.page.cells.lantern;for(let i=0;i<n;i++)for(let j=0;j<4;j++){const p=(u,v)=>{const w=r*(.62+.38*Math.sin(Math.PI*(.12+.76*v))),t=2*Math.PI*u/n;return [w*Math.sin(t)*-1,y+h*v,-w*Math.cos(t)]},q=(u,v)=>[a+(c-a)*(1-u/n),e+(b-e)*v],o=[[i,j/4],[i+1,j/4],[i+1,(j+1)/4],[i,(j+1)/4]].map(v=>[p(...v),q(...v)]);k.tri(o[0][0],o[1][0],o[2][0],0xffffff,5,[o[0][1],o[1][1],o[2][1]]);k.tri(o[0][0],o[2][0],o[3][0],0xffffff,5,[o[0][1],o[2][1],o[3][1]])}
  for(const v of [y-.05,y+h-.01])tube([0,v,0],[0,v+.06,0],.108,0x1c1c1e,8,n,true);tube([0,y+h+.05,0],[0,deck,0],.004,0x2a2c2f,0,3,false)})
 for(const [s,q,y] of [[10.72,.62,2.02],[11.12,.6,2.14]]){ball(s,y,q,.085,0x1f2124,8,.085,mobile?6:9);tube([s,y+.08,q],[s+.02,3.42,q],.005,0x1f2124,0,3,false)}
 // 海の柄の立て板
 k.within(10.9,.42,0,()=>{box(-.34,.34,.05,1.42,-.012,.012,0x33383a,0,'f');card(0,.05,-.014,.68,1.37,'sea');k.within(0,.0,Math.PI,()=>card(0,.05,-.014,.68,1.37,'sea'));for(const s of [-.28,.28])box(s-.02,s+.02,.03,.06,-.13,.13,0x2a2c2f,1,'b')})
 // 木枠3台をびょうぶのようにつなぐ。通りへ掲示、売場側へ衣類と小棚。
 k.within(11.78,.52,.06,()=>framed(.92,1.98,{inner:(l,r,b,h)=>{box(l,r,b,h,-.012,.012,0xeff0ed,0,'lrtb');card(0,b+.02,-.014,r-l-.04,h-b-.04,'bulletin');k.within(0,.0,Math.PI,()=>{if(!mobile)for(let i=0;i<9;i++)for(let j=0;j<14;j++)quad([l+.05+i*.09,b+.08+j*.115,-.0135],[l+.06+i*.09,b+.08+j*.115,-.0135],[l+.06+i*.09,b+.09+j*.115,-.0135],[l+.05+i*.09,b+.09+j*.115,-.0135],0x4b4d50);k.within(.08,-.07,0,()=>{g.hanger(1.62);wear('long',1.6,0x25272d,{t:.08,full:true})})})}}))
 k.within(12.72,.56,-.1,()=>framed(.92,1.98,{inner:(l,r,b,h)=>{rail(k,[l,1.78,0],[r,1.78,0]);row(l+.12,r-.12,1.7,0,list('coat',[0x34302c,0x2a2c31,0x4a4038],mobile?4:6),{t:.1});for(const y of [.46,.8])box(l,r,y,y+.022,-.1,.1,0xa51a30,0);for(let i=0;i<3;i++)shoe(l+.16+i*.25,.482,0,[0x2a2c31,0x7a5a42,0x33404e][i],0xe9e6de);g.line(l+.1,r-.1,.822,0,.16,(x,y,d,i)=>box(x-.05,x+.05,y,y+.09,d-.05,d+.05,[0xe8dcc6,0x2b4a78,0xb0263a][i%3],8,'b'))}}))
 k.within(13.62,.5,.04,()=>framed(.84,1.98,{inner:(l,r,b,h)=>{box(l,r,b,h,-.01,.01,0xf0efec,0,'lrtb');card(0,b+.1,-.013,.7,1.52,'poster');k.within(0,0,Math.PI,()=>{for(const y of [.55,.95,1.35]){box(l+.04,r-.04,y,y+.02,-.15,-.012,ply,6);g.line(l+.1,r-.1,y+.021,-.08,.17,(x,v,d,i)=>i%2?daruma(k,x,v,d,.045,i%4===1):box(x-.05,x+.05,v,v+.11,d-.04,d+.04,[0x2b4a78,0xe8dcc6][i>>1&1],8,'b'))}})}}))
 // Bの左の消火器
 tube([14.58,.05,.4],[14.58,.47,.4],.075,0xc0182a,8,mobile?7:12);ball(14.58,.47,.4,.074,0xc0182a,8,.05,mobile?6:9);tube([14.58,.5,.4],[14.58,.58,.4],.02,0x202226,8,6);box(14.52,14.64,.57,.595,.385,.415,0x202226,8);tube([14.6,.56,.4],[14.66,.24,.36],.011,0x202226,8,4,false)
 // Bの右のガラス際に立つ白い細い台。上の箱は写真で読めないため無地。
 box(17.37,17.41,.05,.98,.28,.32,0xe9ecec,0,'b');box(17.29,17.49,.032,.05,.2,.4,0xdfe3e3,0,'b');box(17.32,17.46,.98,1.0,.24,.36,0xe9ecec);box(17.35,17.43,1.0,1.17,.27,.33,0xf3f4f4,8,'b')
}

// ---- 窓から一列奥 ----
function middle(k,g){
 const {box,tube,mobile}=k,{row,rack,torso,wear,hanger}=g
 k.within(12.98,2.66,0,()=>{rack(1.24);row(-.54,.54,1.55,0,[...list('pants',dark,7),...list('coat',[0x2f3138,0x4a4d57],4)],{t:.08})})
 // 薄茶の羽織を着せた人台と、コーヒーの缶の台。羽織の英字は一部しか読めないため色の帯だけにする。
 k.within(12.62,2.16,Math.PI,()=>{torso(1.52,'coat',0xc2a578,{long:1.1});for(const [y,w] of [[1.36,.26],[1.3,.2],[1.12,.16],[1.04,.22]])k.quad([-w/2,y,-.108],[w/2,y,-.108],[w/2,y+.03,-.108],[-w/2,y+.03,-.108],0x7c5636)})
 k.within(13.42,2.14,0,()=>{box(-.24,.24,.72,.75,-.19,.19,ply,6);for(const x of [-.2,.2])for(const z of [-.15,.15])box(x-.02,x+.02,.03,.72,z-.02,z+.02,wood,6,'tb');for(const [x,z,y] of [[-.13,-.06,.75],[.02,-.08,.75],[.15,-.05,.75],[-.05,.08,.75],[.1,.09,.75],[-.05,-.02,.9]]){tube([x,y,z],[x,y+.12,z],.052,0x7a4326,8,mobile?6:10);tube([x,y+.12,z],[x,y+.142,z],.055,0xe9e2d8,8,mobile?6:10)}})
 // 15: 長い衣類掛け。Bの側の端に、白いTシャツと黒いワンピースを正面に見せる。
 k.within(14.9,4.24,0,()=>{rack(1.98,{h:1.84});row(-.9,.88,1.61,0,[...list('tee',[0x23252b,0x2c4a5a,0x7f95a6],5),...list('wide',[0xe9e2ee,0xd8c9dc,0xefe9c9],5),...list('long',[0xf0eee8,0x25272d,0x37404c],6),...list('coat',[0x2a2c31,0x3d4a55],4)],{t:.075})
  k.within(1.08,0,Math.PI/2,()=>{hanger(1.66);wear('wide',1.64,0xf3f2ee,{t:.13,full:true});wear('dress',1.56,0x32343a,{t:.2,full:true,long:1.12});for(const s of [-.11,.11])k.quad([s-.012,1.5,-.108],[s+.012,1.5,-.108],[s*.7+.012,1.64,-.06],[s*.7-.012,1.64,-.06],0x2a2c31)})})
}

// ---- Bの正面。合板の台と水色の天板、画面、海の展示 ----
function entrance(k,g){
 // 来場映像の約1〜3秒の3コマから位置を解いた。台の上の竿は台の天板から立つ。
 const {box,quad,card,tube,mobile}=k,{torso,wear,hanger,rack,row,bag,fold}=g,top=.802
 k.within(15.43,2.14,0,()=>{
  box(-.48,.48,.03,.42,-.2,.24,0xd9ab72,6,'b');box(-.6,.6,.42,.74,-.31,.31,0xd9ab72,6)
  for(const [l,r,b,h,z] of [[-.6,.6,.42,.74,-.312],[-.48,.48,.03,.42,-.202]])card((l+r)/2,b,z,r-l,h-b,'plywood')
  box(-.53,.53,.74,.8,-.31,.27,0x7cc6d8,8,'b');quad([-.515,top,-.295],[.515,top,-.295],[.515,top,.255],[-.515,top,.255],0xb9dbe0,8)
  // 幅53cmほどの一体型画面。海の色の面だけを映す。
  k.within(.23,-.06,.1,()=>{box(-.09,.09,top,top+.008,-.08,.08,0xd0d3d4,1);quad([-.045,top,.04],[.045,top,.04],[.045,.95,.02],[-.045,.95,.02],0xc6cacb,1);box(-.265,.265,.89,1.25,-.012,.028,0xd3d6d7,1);quad([-.263,.955,-.0135],[.263,.955,-.0135],[.263,1.248,-.0135],[-.263,1.248,-.0135],0x0c0d0f,8);card(0,.962,-.0145,.5,.28,'display',5)})
  // 左に黒い小袋と灰色の箱、画面の下にたたんだ黄土色と赤、手前に白い台紙。札や柄の文字は読めないので入れない。
  box(-.46,-.16,top,top+.05,.02,.2,0x2c2f34,8,'b');box(-.42,-.2,top+.05,top+.066,.03,.17,0xe8b9b4,0,'b')
  for(const [x,z] of [[-.4,-.1],[-.27,-.13],[-.33,-.02],[-.17,-.07]])k.within(x,z,.3-x,()=>box(-.055,.055,top,top+.018,-.045,.045,0x24272c,0,'b'))
  fold(-.02,top,.12,.2,.16,mobile?1:2,[0xb8902c,0xc79a34]);fold(.17,top,.13,.16,.14,1,[0xa92f3a])
  for(const [x,z] of [[-.03,-.17],[.09,-.2],[.21,-.19],[.33,-.21],[.03,-.08]])k.within(x,z,.15-x,()=>box(-.05,.05,top,top+.012,-.04,.04,0xefece4,0,'b'))
 })
 // 台の上の銀色の竿。左からデニム、白い袋、海の柄の看板。
 const y=1.7,z=2.2,l=14.93,r=15.95,pipe=(a,b)=>tube(a,b,.0125,0xd1d5d5,1,mobile?5:8,false)
 for(const s of [l,r]){pipe([s,top,z],[s,y-.1,z]);if(!mobile)tube([s,top,z],[s,top+.01,z],.032,0xc3c7c7,1,8)}
 for(const [a,b] of [[[l,y-.1,z],[l+.03,y-.03,z]],[[l+.03,y-.03,z],[l+.1,y,z]],[[l+.1,y,z],[r-.1,y,z]],[[r-.1,y,z],[r-.03,y-.03,z]],[[r-.03,y-.03,z],[r,y-.1,z]]])pipe(a,b)
 card(15.6,1.405,z-.03,.58,.215,'ocean');quad([15.89,1.405,z-.028],[15.31,1.405,z-.028],[15.31,1.62,z-.028],[15.89,1.62,z-.028],0x5d7f8c);for(const s of [15.36,15.84])tube([s,1.62,z-.029],[s,y,z],.0025,0x2a2c2f,0,3,false)
 row(14.98,15.1,1.59,z,[['pants',0x7d93ad,{long:.68}],['pants',0x8ea4bb,{long:.68}]],{every:1});row(15.4,15.52,1.5,z+.03,[['tee',0x1d1f24,{long:.72}]],{every:1})
 k.within(15.27,z-.06,.1,()=>{bag(0,1.05,0,.27,.45,.07,0xf4f3ee,{handle:.19,taper:.86})})
 // 左: 灰緑の継手の木の柱が2本、奥へ1.2m。通りへ向けた白いTシャツ。
 k.within(14.6,2.48,Math.PI/2,()=>{rack(1.24,{tone:0x5a7a74,foot:.5,h:1.66});row(-.5,.54,1.44,0,[...list('long',[0xf2f1ec,0xe9e8e4,0xf2f1ec],3),...list('coat',[0x7c8071,0x4c5058],3),...list('long',[0x31343c],1)],{t:.09})})
 k.within(14.6,1.75,0,()=>{hanger(1.44);wear('wide',1.42,0xf5f4f0,{t:.12,full:true});box(-.13,.13,1.0,1.15,-.0645,-.063,0x7d7d88,0,'k')})
 // 右: 奥の細い支柱に紺灰・青・橙の上着、その右に橙の上着の人台。袖先は白。
 row(15.98,16.42,1.45,2.42,[['coat',0x2b2f36],['coat',0x2a52a8,{cuff:0xf5f3ee}],['coat',0xe8641a,{cuff:0xf5f3ee}]],{t:.13,turn:1.25,every:1})
 tube([16.24,.04,2.46],[16.24,1.57,2.46],.013,0xd1d5d5,1,mobile?5:7);tube([15.98,1.57,2.42],[16.46,1.57,2.42],.011,0xd1d5d5,1,mobile?4:6);tube([16.24,.032,2.46],[16.24,.045,2.46],.14,0xc3c7c7,1,mobile?8:14)
 k.within(16.74,2.6,.12,()=>torso(1.47,'long',0xee6a1c,{cuff:0xf5f3ee,long:.82}))
 // 透明な箱。下は黒い縁の暗い箱で、黄色い物が少し透けて見える。
 box(16.12,16.62,.05,.32,1.97,2.24,0x3f4b47,8,'b');box(16.11,16.63,.32,.35,1.96,2.25,0x1f2524,8,'b');if(!mobile)for(const [s,v,w,h] of [[16.14,.1,.05,.13],[16.29,.07,.09,.06],[16.46,.14,.04,.05]])quad([s,v,1.968],[s+w,v,1.968],[s+w,v+h,1.968],[s,v+h,1.968],0xb4b440)
 if(!mobile)k.pane(16.1,16.64,.05,.5,1.95,0xdfeef0);box(16.08,16.66,.5,.512,1.93,2.28,0xd7e6e8,16);for(const s of [16.09,16.65])quad([s,.04,1.94],[s,.04,2.27],[s,.5,2.27],[s,.5,1.94],0xd7e6e8,16)
}
