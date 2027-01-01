// 2025年日本国際博覧会 政府出展報告 pp.98–137。平面図の紙面座標を plan() で会場に移す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {C,rad,at,plan,polar,step,bearing,len,lerp} from './japan-parts.js'
const black=0x252531,iron=0x62626b,glass=0x93aeb2,cream=0xe4e0d7
const h=p=>2.085+1.3*Math.min(1,Math.max(0,(len(p,C)-14.4)/9.3))*Math.min(1,Math.max(0,(34.85-len(p,C))/10.6))
// 図面と写真で確かめた吹抜け。会場座標の凸な四角形で、床の切抜き・手摺・1階の設備が同じ点を使う。
// 藻の池の図面上の内縁は半径28.85 m。案内「farm-jp」がその中に立つため、案内を移すまで外寄りに止める。
export const pondEdge=28.85
// 製造場の木壁のうち、案内「line-jp」の正面だけを開ける角度。案内を見学路へ移したら null にする。
export const lineView=null
export const wells={
 pond:[polar(pondEdge,192.4),polar(pondEdge,199.35),polar(34.6,199.35),polar(34.6,192.4)],
 north:[plan(451.9,317.2),plan(434.9,348.6),plan(497,377.4),plan(509.5,358.8)],
 south:[plan(421.3,389.4),plan(489.1,403.1),plan(488.5,421.9),plan(418,422.6)],
 green:[plan(709.6,427.4),plan(780.5,427.4),plan(776.5,460),plan(708.5,446.3)],
 filter:[plan(697.5,476.2),plan(763.9,500.1),plan(747.7,529.3),plan(691.9,489.5)]
}
// 共有の乱数列を進めると既存の石や小物の並びが変わるため、追加部材は別の列を使う。
const dice=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647}
const middle=ring=>ring.reduce((s,p)=>[s[0]+p[0]/ring.length,s[1]+p[1]/ring.length],[0,0])
// 四角形の中を長手 s、短手 t で指定する。
const within=(ring,s,t)=>lerp(lerp(ring[0],ring[3],s),lerp(ring[1],ring[2],s),t)
// 上端の細い金物、内側の丸手摺、黒い床小口、足元の有孔金物。竣工7・8・12。
function guard(o,ring,walls,deep=.62){
 const core=middle(ring)
 ring.forEach((a,i)=>{
  const b=ring[(i+1)%ring.length],n=Math.max(1,Math.round(len(a,b)/1.28)),t=bearing(a,b)
  const s=Math.sign((core[1]-a[1])*Math.cos(t)-(core[0]-a[0])*Math.sin(t))
  for(let j=0;j<n;j++){
   const p=lerp(a,b,j/n),q=lerp(a,b,(j+1)/n),y=h(p),v=h(q),off=(e,d)=>step(e,0,d*s,t)
   o.face([at(p,y-deep),at(q,v-deep),at(q,v),at(p,y)],0x292a2e)
   o.block(p,q,.05)
   if(walls.includes(i))continue
   o.face([at(off(p,-.2),y+.02),at(off(q,-.2),v+.02),at(q,v+.02),at(p,y+.02)],0x66686b,3)
   o.face([at(p,y-.1),at(q,v-.1),at(q,v+1.12),at(p,y+1.12)],glass,9)
   o.rod(at(p,y+1.12),at(q,v+1.12),.011,0x46474b,3,4)
   o.rod(at(off(p,.075),y+.92),at(off(q,.075),v+.92),.02,0x37383c,3,6)
   o.rod(at(p,y+.95),at(off(p,.075),y+.92),.011,iron,3,4)
    if(j%2===0)o.box(off(lerp(p,q,.5),.02),.036,.03,(y+v)/2-.17,(y+v)/2-.135,0xdfe9f5,5,t)
  }
 })
}
// 吹抜けより一回り広い1階。床下の奥行きが見えるように外周を黒く囲う。
function cellar(o,ring,grow=1.2,open=-1){
 const c=middle(ring),wide=ring.map(p=>lerp(c,p,grow))
 o.face(wide.map(p=>at(p,.19)),0x26272b)
 wide.forEach((p,i)=>{
  if(i===open)return
  const q=wide[(i+1)%4]
  o.face([at(p,.19),at(q,.19),at(q,h(q)-.3),at(p,h(p)-.3)],0x1b1c20)
 })
}
// 木壁の足元の砕石。夜も見えるよう館内機器の材質を使い、石は一つずつ割れ口を持つ。
function pebbles(o,path,wide,floor,per,seed,tones=[0x9c9d9b,0x7f8183,0xb4b2ac,0x6b6e71,0xa6a49d]){
 const next=dice(seed)
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],t=bearing(p,q),n=Math.round(len(p,q)*per)
  o.face([step(p,0,-wide/2,t),step(q,0,-wide/2,t),step(q,0,wide/2,t),step(p,0,wide/2,t)].map(e=>at(e,floor(e)+.012)),0x3b3c3e)
  for(let j=0;j<n;j++){
   const c=step(lerp(p,q,(j+next())/n),0,(next()-.5)*wide*.86,t),y=floor(c)+.01
   const d=.05+.055*next(),a=next()*6.283,w=.55+.35*next(),k=.5+.5*next(),tone=tones[Math.floor(next()*tones.length)]
   const f=(x,z,b)=>at(step(c,d*x,d*z,a),y+d*b)
   const A=f(-1,-w,0),B=f(.8,-w*.9,0),D=f(1,w*.8,0),E=f(-.7,w,0),G=f(-.45,.1,k),K=f(.4,-.15,k*.85)
   o.face([A,B,K,G],tone,22);o.face([E,G,K,D],tone,22)
   o.face([A,G,E],tone,22);o.face([B,D,K],tone,22)
  }
 }
}
const ringPath=(r,a,b,inc=2)=>Array.from({length:Math.ceil((b-a)/inc)+1},(_,i)=>polar(r,Math.min(b,a+i*inc)))
// 白いFRPの水盤。円、ひょうたん形、三つ葉形の三種。
function tub(o,p,form,size,a,b,t,tint,wall=0xc2c9c3){
 const n=form===0?16:28
 const r=w=>form===0?1:form===1?.74+.36*Math.cos(2*w):.76+.3*Math.cos(3*w)
 const edge=k=>Array.from({length:n},(_,i)=>{const w=i*2*Math.PI/n,d=size*r(w)-k;return step(p,d*Math.cos(w),d*Math.sin(w),a)})
 const out=edge(0),rim=edge(.045)
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  o.panel(out[i],out[j],b,t,wall,22)
  o.face([at(out[i],t),at(out[j],t),at(rim[j],t),at(rim[i],t)],0xe3e8e1,22)
  o.face([at(rim[i],t),at(rim[j],t),at(rim[j],t-.06),at(rim[i],t-.06)],wall,22)
  o.face([at(p,t-.055),at(rim[i],t-.055),at(rim[j],t-.055)],tint,5)
 }
}
function pipes(o,runs,y,r=.042,tint=0x9fa3a3){
 for(const run of runs)for(let i=1;i<run.length;i++)o.rod(at(run[i-1],y),at(run[i],y),r,tint,22,5)
}
// 記録60-3の俯瞰と竣工7。形と色の並びは写真、寸法は手摺との比からの近似。
function pond(o){
 const f=(r,a)=>polar(r,a)
 o.face([f(28.4,190.9),f(28.4,196),f(28.4,200.9),f(34.78,200.9),f(34.78,196),f(34.78,190.9)].map(p=>at(p,.19)),0x27282c)
 o.panel(f(28.4,190.9),f(28.4,200.9),.19,2.55,0x1b1c20,0)
 for(const a of [190.9,200.9])o.panel(f(28.4,a),f(34.78,a),.19,2,0x1b1c20,0)
 for(let a=190.9;a<200.8;a+=2)o.panel(f(34.84,a),f(34.84,a+2),.19,2.08,0x1d1e21,0)
 guard(o,wells.pond,[2],.8)
 const lime=0x8fcf3c,deep=0x4fae3c,gold=0xc3cf3e
 // [半径, 角度, 形, 大きさ, 向き, 高さ, 色]
 const list=[[33.9,193.2,0,.33,0,.42,lime],[33.75,194.75,2,.62,.3,.5,lime],[33.95,196.5,0,.24,0,.36,deep],[33.7,198.1,1,.66,1.2,.46,gold],
  [32.75,192.9,1,.62,.2,.5,lime],[32.9,196.2,1,.7,-.5,.5,deep],[32.6,198.9,0,.36,0,.44,lime],[32.7,194.6,0,.22,0,.34,gold],
  [31.7,193.4,0,.3,0,.4,deep],[31.75,195.2,1,.6,1.1,.48,gold],[31.6,197.5,2,.7,.9,.54,lime],[31.65,199.6,0,.25,0,.36,lime],
  [30.6,192.5,0,.28,0,.38,lime],[30.7,194.4,0,.21,0,.34,deep],[30.5,196.1,0,.44,0,.46,gold],[30.6,198.6,1,.62,.4,.5,lime],
  [29.5,193.6,1,.62,-.2,.48,deep],[29.6,196.7,0,.26,0,.36,lime],[29.4,199,2,.6,0,.5,gold]]
 // 床の下に隠れて見えない列は作らない。
 for(const [r,a,k,s,t,y,c]of list)if(r>pondEdge-1.7)tub(o,f(r,a),k,s,t,.2,.19+y,c)
 const link=(r,a,R,b)=>[f(r,a),f(R,a),f(R,b)]
 pipes(o,[link(33.9,193.2,33.3,194.6),link(33.3,194.6,32.7,196.2),link(33.95,196.5,33.35,198.1),link(32.75,192.9,32.2,195.2),
  link(32.9,196.2,32.2,197.5),link(32.6,198.9,32.1,197.5),link(31.7,193.4,31.1,194.4),link(31.75,195.2,31.1,196.1),link(31.6,197.5,31.05,198.6),
  link(30.6,192.5,30,193.6),link(30.5,196.1,30,196.7),link(30.6,198.6,30,199),[f(33.3,193),f(32.2,193),f(32.2,199.3)]],.27)
 const next=dice(913)
 for(let i=0;i<13;i++)o.box(f(29.2+5*next(),191.6+8.6*next()),.13,.1,.19,.3,0x8c8f8f,22,next()*3)
 pebbles(o,ringPath(34.42,191.2,200.7,1.6),.52,()=>.19,19,4021)
}
// 藻の培養を支える1階の機器。竣工8の丸蓋と箱、政府出展報告58枚目の区画図の組合せ。
function culture(o,ring,flip){
 cellar(o,ring)
 const f=(s,t)=>within(ring,flip?1-s:s,flip?1-t:t),t=bearing(ring[0],ring[3]),gray=0x9ba0a1
 const drum=f(.83,.4)
 o.cyl(drum,.5,.19,1.24,gray,22,18);o.cyl(drum,.53,1.24,1.31,0xb7bcbc,22,18);o.cyl(drum,.17,1.31,1.35,0x5a5d5f,22,10)
 const tank=f(.5,.42)
 o.box(tank,2.1,1.06,.3,1.02,gray,22,t);o.box(tank,2.16,1.12,1.02,1.07,0xb7bcbc,22,t)
 for(const x of [-.52,.52])for(const z of [-.26,.26])o.box(step(tank,x,z,t),.9,.42,1.072,1.078,0x54585b,22,t)
 const small=f(.22,.56)
 o.box(small,.84,.62,.26,.8,gray,22,t);o.box(small,.78,.56,.8,.83,0xe1e4e2,22,t)
 for(let i=0;i<3;i++){
  const p=step(f(.36,.2),i*.31,0,t)
  o.turn(p,[[.19,.12],[1.35,.12],[1.5,.05]],0x2f8a4a,22,8);o.cyl(p,.028,1.5,1.62,iron,3,5)
 }
 pipes(o,[[f(.2,.24),f(.62,.24),f(.62,.7),f(.86,.7)],[f(.22,.56),f(.22,.82),f(.55,.82),f(.55,.55)],[f(.7,.42),f(.83,.42)],[f(.32,.4),f(.32,.16)]],.34)
 pipes(o,[[f(.12,.12),f(.92,.12)],[f(.12,.9),f(.92,.9)]],.3,.03,0x6d7173)
}
// 1階の台座は縁が白く光り、画面と機器を載せる。画面の映像は資料の人形を写したものなので収録しない。
function deck(o,p,w,d,t){
 o.box(p,w,d,.19,.33,0x3b3d41,22,t)
 o.box(p,w-.02,d-.02,.33,.342,0xeef5ff,5,t)
 o.box(p,w-.28,d-.28,.342,.35,0x74787a,22,t)
}
function screen(o,p,w,d,t){
 o.box(p,w,d,.35,.4,0x1c1d20,22,t);o.box(p,w-.09,d-.09,.4,.404,0x08090c,22,t)
}
function water(o){
 // 緑化壁は幅約11.7 m。壁の南面を1階から格子天井まで覆う。設計10、記録54-1。
 const next=dice(5177),z0=plan(700,424.85)[1],x0=plan(709.5,424)[0],W=11.55,H=8.4
 const nx=33,ny=22,grid=[]
 for(let j=0;j<=ny;j++)grid.push(Array.from({length:nx+1},(_,i)=>[x0+W*i/nx,.2+H*j/ny,z0+.05+(i%nx&&j%ny?.17*next():.02)]))
 // 葉の濃淡は大きなむらを先に決め、面ごとの差は小さくする。
 const tone=(x,y,k)=>{
  const v=.5+.2*Math.sin(x*.9+1.3*Math.sin(y*.7))+.16*Math.sin(y*1.7-x*.55)+k*(next()-.5)
  const m=(a,b)=>Math.round(a+(b-a)*Math.min(1,Math.max(0,v)))
  return m(0x34,0x7e)<<16|m(0x55,0xa8)<<8|m(0x20,0x3e)
 }
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)o.face([grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],tone(i*.35,j*.4,.3)-0x101808,22)
 for(let i=0;i<880;i++){
  const p=[x0+.1+(W-.2)*next(),z0+.13],y=.35+(H-.5)*next(),r=.2+.2*next(),a=.3+2.5*next()
  const q=step(p,r,0,a),m=step(p,r*.5,r*.3,a),n=step(p,r*.5,-r*.26,a),drop=-r*(.1+.8*next())
  o.face([at(p,y),at(m,y+r*.12),at(q,y+drop),at(n,y-r*.1)],tone(p[0]-x0,y,.85),22)
 }
 // 緑化壁の前の吹抜け。水盤側に大きな水槽、中央に小型機器、外周側に黒い画面。
 {
  const ring=wells.green,t=.06
  cellar(o,ring,1.08,0);guard(o,ring,[0])
  deck(o,plan(743,437),7.7,1.92,t)
  const p=plan(724,435.2),k=(x,z)=>step(p,x,z,t)
  o.box(p,1.95,1.46,.35,2.62,0x7d8285,22,t)
  o.box(p,2.02,1.53,2.62,2.68,0x969b9d,22,t);o.box(p,2,1.51,1.42,1.47,0x969b9d,22,t)
  for(const x of [-.96,0,.96])for(const z of [-.735,.735])o.box(k(x,z),.06,.03,.35,2.62,0x696e71,22,t)
  o.cyl(k(-.3,.1),.33,2.68,2.75,0xa9aeaf,22,16);o.cyl(k(-.3,.1),.26,2.75,2.79,0x8a8f91,22,16)
  o.rod(at(k(.45,-.3),2.68),at(k(.45,-.3),3.05),.07,0xb4b8b9,22,8);o.rod(at(k(.45,-.3),3.05),at(k(1.5,-.3),3.05),.07,0xb4b8b9,22,8)
  o.rod(at(k(1.5,-.3),3.05),at(k(1.5,-.3),.7),.07,0xb4b8b9,22,8)
  for(const z of [.31,.69])o.rod(at(k(1.08,z),.35),at(k(1.08,z),3.45),.018,0x2a2b2e,22,5)
  for(let i=0;i<11;i++)o.rod(at(k(1.08,.31),.55+i*.28),at(k(1.08,.69),.55+i*.28),.012,0x2a2b2e,22,4)
  for(const [x,s]of [[2.05,.27],[2.75,.31],[3.4,.24]]){
   const q=k(x,-.12)
   o.box(q,s*2,s*1.7,.35,.47,0x55595c,22,t);o.cyl(q,s*.8,.47,.47+s*2.1,0xa5aaab,22,12)
   o.cyl(q,s*.86,.47+s*2.1,.51+s*2.1,0xc3c7c7,22,12);o.rod(at(q,.5+s*2.1),at(q,.85+s*2.1),.03,0xc3c7c7,22,6)
  }
  pipes(o,[[k(1.5,-.3),k(2.05,-.3),k(2.05,-.12)],[k(2.05,-.52),k(3.4,-.52),k(3.4,-.12)]],.7,.035,0xb4b8b9)
  screen(o,plan(764,440.5),1.5,1.18,t)
 }
 // 斜路の反対側の吹抜け。記録54-3の大小二つの円筒と画面。
 {
  const ring=wells.filter,t=bearing(plan(697.5,476.2),plan(763.9,500.1))+.1
  cellar(o,ring,1.08);guard(o,ring,[])
  const p=plan(731,500.5),k=(x,z)=>step(p,x,z,t)
  deck(o,p,5.6,1.9,t)
  const big=k(.75,-.05),low=k(1.95,.2)
  o.cyl(big,.5,.35,.5,0x4b4f52,22,18);o.cyl(big,.43,.5,1.72,0x8f9799,22,18)
  for(const y of [.62,1.05,1.48])o.cyl(big,.45,y,y+.045,0xc6cbcb,22,18)
  o.cyl(big,.56,1.72,1.79,0xd3d5cc,22,20)
  for(let i=0;i<9;i++)o.cyl(polar(i<6?.4:.17,i<6?i*60:i*120,big),i<6?.05:.075,1.79,1.86,i%2?0x5b6063:0xaeb3b3,22,8)
  o.cyl(low,.27,.35,1.55,0x868e91,22,14);o.cyl(low,.34,1.55,1.61,0xb9bebd,22,14)
  for(let i=0;i<4;i++)o.cyl(polar(.19,i*90,low),.045,1.61,1.75,0x9da3a3,22,7)
  for(let i=0;i<4;i++){const e=polar(.52,45+i*90,big);o.rod(at(e,.35),at(e,1.72),.022,0xb4b8b9,22,5)}
  pipes(o,[[k(1.2,-.05),k(1.7,-.05),k(1.7,.2)],[k(.75,.45),k(-.2,.45),k(-.2,-.5)]],.6,.04,0xb4b8b9)
  screen(o,k(-1.55,0),1.35,1.3,t)
 }
}
// 会期記録56・110頁。水盤の扉から南西へ広がる白い部屋。奥の壁の窓に石、南の壁に触れる円盤。
function mars(o){
 const white=0xf3f3ef,near=plan(525.7,505.4),far=plan(407.9,637.8),t=bearing(far,near),L=len(near,far)
 // 南の壁。xは奥から水盤側へ増える。
 const s=(d,z)=>step(near,-d,-z,t)
 const lining=(p,q,top)=>{
  const n=Math.ceil(len(p,q)/1.5)
  for(let i=0;i<n;i++){
   const a=lerp(p,q,i/n),b=lerp(p,q,(i+1)/n)
   o.face([at(a,h(a)),at(b,h(b)),at(b,top),at(a,top)],white,22)
  }
 }
 lining(s(.1,.115),s(12.4,.115),8.62)
 const from=plan(511.1,489.8),to=plan(425.6,551.3),u=bearing(to,from),D=len(from,to)
 const n=(d,z)=>step(from,-d,z,u)
 lining(n(.1,.115),n(10.6,.115),8.62)
 // 65型の縦画面を収めた白い張出しが3台。映像は判読できないため消灯時の黒い面とする。
 for(const v of [[499.2,500.2],[480.2,514.2],[461.3,528]]){
  const c=plan(...v),y=h(c),p=step(c,0,.04,u)
  o.box(p,1.25,.42,y-.12,y+2.86,white,22,u,true)
  o.box(step(p,0,.212,u),.93,.012,y+.52,y+2.16,0x17181b,22,u)
  o.box(step(p,0,.219,u),.84,.006,y+.57,y+2.11,0x0b0c10,22,u)
 }
 // 直径約2.55 mの黒い円盤。白い点は記録56-0での位置、触れる欠片は形だけを置く。
 const hub=s(6.2,.13),y=h(hub)+1.95,along=(x,b,z=0)=>at(step(hub,x,-z,t),y+b)
 const disc=(r,z,c)=>o.face(Array.from({length:48},(_,i)=>along(r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24),z)),c,22)
 disc(1.31,.012,0x050608);disc(1.275,.02,0x15181d)
 const marks=[[-17,-97],[-37,-62],[46,-68],[-18,-35],[-73,-20],[19,-13],[-102,9],[-31,15],[56,3],[96,8],[-45,43],[-66,58],[-12,70],[97,43]]
 const next=dice(77)
 for(const [i,[x,b]]of marks.entries()){
  // 南の壁を部屋から見ると、写真の右は奥の壁の側になる。
  const X=-x/98,Y=-b/98
  o.face(Array.from({length:6},(_,k)=>along(X+.014*Math.cos(k*1.047),Y+.014*Math.sin(k*1.047),.026)),0xf4f8ff,5)
  if(i>9)continue
  const c=along(X,Y-.085,.055),R=.034+.012*next(),e=Array.from({length:5},(_,k)=>along(X+R*(.8+.4*next())*Math.cos(k*1.257),Y-.085+R*(.7+.3*next())*Math.sin(k*1.257),.021))
  for(let k=0;k<5;k++)o.face([e[k],e[(k+1)%5],c],k%2?0x6d665c:0x554f49,22)
 }
 // 奥の壁と石の窓。右の開口から退出の廊下へ抜ける。
 const a=plan(464.6,571.6),b=plan(449.6,554.4),w=bearing(a,b),K=len(a,b),q=(x,z)=>step(a,x,z,w),f=h(middle([a,b]))
 const x0=K*.5-.1,x1=x0+.92,b0=f+1.02,b1=f+1.72
 const slab=(l,r,lo,hi)=>{o.panel(q(l,.1),q(r,.1),lo,hi,white,22);o.panel(q(l,-.1),q(r,-.1),lo,hi,white,22)}
 slab(0,x0,f-.5,8.62);slab(x1,K,f-.5,8.62);slab(x0,x1,f-.5,b0);slab(x0,x1,b1,8.62)
 o.panel(q(0,-.1),q(0,.1),f-.5,8.62,white,22);o.panel(q(K,-.1),q(K,.1),f-.5,8.62,white,22);o.block(a,b,.1)
 const ink=0x0d0e11
 o.panel(q(x0,-.45),q(x1,-.45),b0,b1,ink,22)
 for(const x of [x0,x1])o.panel(q(x,-.45),q(x,.1),b0,b1,ink,22)
 for(const e of [b0,b1])o.face([q(x0,-.45),q(x1,-.45),q(x1,.1),q(x0,.1)].map(p=>at(p,e)),ink,22)
 o.panel(q(x0,.101),q(x1,.101),b0,b1,glass,9)
 const m=q((x0+x1)/2,-.16),base=b0+.16
 o.box(m,.8,.34,base-.02,base,0x34363a,22,w)
 // 幅29×奥行22×高さ16 cm。右上に明るい切断面。輪郭は記録55-1。
 const side=[[-.145,.012],[-.138,.062],[-.105,.105],[-.052,.14],[-.028,.158],[.02,.146],[.1,.098],[.137,.05],[.14,.01],[.075,.002],[-.07,.002]]
 const put=([x,b],z)=>at(step(m,x,z,w),base+b)
 const olive=[0x7d7a5c,0x68664f,0x8a8768,0x5c5a48,0x757257]
 const front=side.map(([x,b])=>put([x*.8,b*.82+.012],.085)),back=side.map(([x,b])=>put([x*.8,b*.82+.012],-.09)),belt=side.map(e=>put(e,0))
 side.forEach((_,i)=>{
  const j=(i+1)%side.length
  o.face([belt[i],belt[j],front[j],front[i]],i>=4&&i<7?0xb5b7b5:olive[i%5],22)
  o.face([belt[i],belt[j],back[j],back[i]],olive[(i+2)%5],22)
 })
 const nose=put([-.03,.06],.112)
 front.forEach((p,i)=>o.face([p,front[(i+1)%front.length],nose],i>=4&&i<7?0xa9aba9:olive[(i*2)%5],22))
 for(const x of [-.075,.082])o.box(step(m,x,.1,w),.007,.007,base,base+.15,0xe9edf0,22,w)
 o.box(q((x0+x1)/2,.02),.5,.03,b1-.035,b1-.02,0xf7f9ff,5,w)
 o.print(q(x0-1.03,.106),q(x0-.12,.106),f+.72,1.79,1792,182,256,330)
}
function entry(o,[x,z,a]){
 const p=plan(x,z),y=.155
 const t=a*rad
 // 直径6m、高さ9mの上下の曲面。曲線は側面写真からの近似。
 o.cyl(p,3.24,y,y+.15,black,0,40)
 o.cyl(p,3.18,y+.151,y+.18,0xffeabc,5,40)
 // 下端が光るガラスの手摺と、左右に回り込む投影の暗い縁。
 o.cyl(p,3.37,9.43,9.57,0x110f1e,0,48)
 o.turn(p,[[9.35,3.02],[9.41,3.42],[9.56,3.57]],0x15131e,0,48,false)
 // 吹抜け上端は軒の手前で絞る。外側へ伸ばすと回廊の上に露出する。
 o.turn(p,[[6.402,6.28],[7.55,5.19],[9.58,3.57]],0x17151e,26,48,false)
 o.cyl(p,3.589,9.58,9.615,0x13111a,26,48)
 const rings=[[0,3],[.185,2.39],[.61,1.72],[1.139,1.16],[1.96,.717],[2.86,.368],[3.8,.161],[4.5,.061]]
 const shape=rings.concat(rings.slice(0,-1).reverse().map(([d,r])=>[9-d,r]))
 o.turn(p,shape.map(([d,r])=>[d+y+.19,r]),0x7585ee,8,36)
 o.block(p,p,3.13)
 for(let i=0;i<36;i++){
  const u=i*10,l=polar(3.39,u,p),m=polar(3.39,u+10,p)
  const Y=h(l),Z=h(m)
  o.face([at(l,Y-.18),at(m,Z-.18),at(m,Z+1.04),at(l,Y+1.04)],glass,9)
  o.rod(at(l,Y+1.04),at(m,Z+1.04),.018,iron,3,7)
  o.rod(at(l,Y+.057),at(m,Z+.057),.056,black,0,6)
  o.rod(at(l,Y+.024),at(m,Z+.024),.017,0xffecd0,5,5)
  if(i%3===0)o.rod(at(l,Y+.038),at(l,Y+1.03),.008,iron,3,4)
  o.face([at(l,Y),at(m,Z),at(m,.142),at(l,.142)],black)
  const rel=(u+360-a)%360
  if(rel>324||rel<32){
   const b=polar(4.25,u,p),c=polar(4.25,u+10,p)
   o.panel(b,c,.15,10.53,0x201f27)
   o.block(b,c,.028)
  }
 }
 // 砂時計の両端は下がり壁で囲う。1階床から上部までの背面だけを延長する。
 const low=x===827?58:64,high=x===827?89:78
 for(const sign of [-1,1]){
  for(let u=low;u<high;u+=5){
   const b=polar(4.21,a+sign*u,p),c=polar(4.21,a+sign*Math.min(u+5,high),p)
   o.panel(b,c,.14,9.62,0x17161e)
   o.block(b,c,.022)
  }
 }
 // 入口から見える側面に扉のない黒い前室。
 for(const s of [-1,1]){
  const b=step(p,2.87,s*3.16,t),c=step(p,1.32,s*4.26,t)
  o.bar(b,c,.097,1.96,9.8,black,0,true)
 }
}
function pit(o,a,b,side){
 const bot=.22
 for(let u=a;u<b;u+=2){
  const t=Math.min(b,u+2)
  for(const r of side?[27.53,34.84]:[27.53,29.97])o.panel(polar(r,u),polar(r,t),.14,r>34?2.088:2.94,black)
  if(side){
   o.panel(polar(34.81,u),polar(34.81,t),.19,6.43,u%4?0x986343:0xb67b52,1)
   o.rod(at(polar(27.46,u),3.94),at(polar(27.46,t),3.94),.022,iron)
  }
  if(side===0){
   o.panel(polar(30.33,u),polar(30.33,t),2.38,6.91,0x24232a)
   o.panel(polar(34.51,u),polar(34.51,t),2.1,6.91,0x181822)
   o.rod(at(polar(34.46,u),4.19),at(polar(34.46,t),4.19),.024,0xffce7c,5)
   o.rod(at(polar(30.28,u),3.61),at(polar(30.28,t),3.61),.024,0xffe9ad,5)
  }
 }
 if(side===0){
  for(let j=0;j<48;j++){
   const u=a+(j+.5)*(b-a)/48
   o.box(polar(28.75,u),1.74,.47,bot,bot+.22,0x434046,0,u*rad)
   o.box(polar(28.75,u),1.37,.05,bot+.22,bot+.262,0x99928a,3,u*rad)
   const p=polar(28.75+o.random()*.7-.35,u)
   o.turn(p,[[.45,.085],[.55,.17],[.61,.115],[.71,.014]],0xc69963,0,6)
  }
 }
}
function plant(o,words){
 pit(o,32,81,0)
 // 写真1533。ごみを運ぶ台を左に見る通路の、右手の暗い壁の題。端からの距離は推定。
 {const q=77.5,d=.253/34.39/rad,y=h(polar(32.5,q)),f=(u,v)=>at(polar(34.39,u),y+1.05+v);o.box(polar(34.46,q),1.5,.1,y-.3,6.9,0x181822,0,(q+90)*rad)
  words.push([5,[f(q-d,0),f(q+d,0),f(q+d,.96),f(q-d,.96)]])}
 // 政府出展報告 p.101 の2階平面。外側から中へ折り返す渡り廊下。
 const rail=(p,q)=>{
  const y=h(p),v=h(q)
  o.face([at(p,y-.28),at(q,v-.28),at(q,v+1.065),at(p,y+1.065)],glass,9)
  o.face([at(p,.074),at(q,.074),at(q,v+.068),at(p,y+.068)],black,0)
  o.rod(at(p,y+1.065),at(q,v+1.065),.031,iron)
  o.rod(at(p,y+.16),at(q,v+.16),.019,0xffdfaa,5)
  o.block(p,q,.053)
 }
 for(const [r,end]of [[30.96,112],[28.52,106],[21.61,106],[19.11,112]]){
  for(let a=83.5;a<end;a+=1.5)rail(polar(r,a),polar(r,Math.min(a+1.5,end)))
 }
 for(const [a,r,R]of [[112,19.11,30.96],[106,21.61,28.52]]){
  for(let d=r;d<R;d++)rail(polar(d,a),polar(Math.min(R,d+1),a))
 }
 const under=(r,a)=>a>=83.5&&a<130&&r>=14.5&&r<34.5&&
   !(a<112&&(a>=106&&r>19.04&&r<31.07||r>19.04&&r<21.65||r>28.46&&r<31.07))
 // 37台のタンクと約700枚の円形発光面。見通しのある一階床上に立て、廊下は空ける。
 for(const [r,n,lo,hi] of [[16.65,6,87,126],[23.5,5,87,103],[26.7,5,87,103],[32.72,11,86,127],[21.25,3,117,126],[24.78,3,117,126],[28.59,4,116,127]]){
  for(let i=0;i<n;i++){
   const p=polar(r,lo+(hi-lo)*i/(n-1)),top=.95+o.random()*.64
   o.cyl(p,.82,.069,top,0x704525,24,12)
   o.cyl(p,.866,top,top+.086,0x9b7c55,3,12)
   o.cyl(p,.734,top+.088,top+.095,0x573a21,0,12)
   o.turn(p,[[.097,.827],[.166,.827]],0xaaa18f,3,12,false)
   for(let j=0;j<6;j++)o.cyl(polar(.79,j*60,p),.033,top+.086,top+.136,0xcdaf78,3,4)
  }
 }
 for(let i=0,j=0;i<700&&j<5000;j++){
  const r=15.12+o.random()*19.1,a=84.6+o.random()*44.2
  if(!under(r,a)||!under(r-.28,a-.8)||!under(r+.28,a+.8))continue
  const p=polar(r,a),top=1.97+.517*Math.sin(.466*r+.22*a)+.24*o.random()
  const span=.117+.137*o.random()
  o.face([at(step(p,-.009,0),.116),at(step(p,.009,0),.116),at(step(p,.009,0),top),at(step(p,-.009,0),top)],0x432c1d,3)
  const ring=[]
  const n=span>.18?12:8,twin=i%8===3
  for(let k=0;k<n;k++){
   const w=k*360/n+i*37,d=span*(twin?.8+.36*Math.cos((w-i*37)*2*rad):1)
   ring.push(at(polar(d,w,p),top+.021*Math.cos(k*6.283/n)))
  }
  o.face(ring,i%9?0xe5f0ff:0xffd394,14,i*.72)
  i++
 }
 for(let u=83.5;u<130;u+=2.5){
  const a=Math.min(u+2.5,130)
  o.face([at(polar(14.35,u),.066),at(polar(14.35,a),.066),at(polar(34.95,a),.066),at(polar(34.95,u),.066)],0x242023)
 }
 // 麹菌標本、12点。拡散照明のケースと着色した微細な枝。
 const p=plan(682,594),t=-.427,y=h(p)
 o.box(p,5.84,.48,y-.45,y+2.32,black,0,t,true)
 o.box(step(p,0,.26,t),5.54,.11,y+1.05,y+1.75,0xddebea,5,t)
 for(let i=0;i<12;i++){
  const s=step(p,(i-5.5)*.455,.33,t)
  o.cyl(s,.108,y+1.064,y+1.109,0xcfcaca,0,8)
  for(let l=0;l<5;l++){
   const q=polar(.078,l*72,s)
   o.rod(at(s,y+1.108),at(q,y+1.22+o.random()*.14),.011,i%2?0x415eac:0x6e62a7,0,3)
  }
 }
 // 日本デザインセンターの正面写真。奥の木壁と5基の間に手摺と印字した透明面が続く。
 for(let i=0;i<19;i++){
  const a=26.53+i*1.38
  const p=polar(26.26,a),q=polar(26.26,a+1.38)
  o.panel(p,q,2.75,8.746,i%3?0xb88359:0x9e6947,1,i*.762)
  o.block(p,q,.059)
  const g=polar(24.68,a),f=polar(24.68,a+1.38),base=h(g)
  o.panel(g,f,base,base+1.592,0x688484,9)
  o.bar(g,f,.037,base+.007,base+.085,0x292929,3)
  o.rod(at(g,base+1.04),at(f,base+1.04),.017,0x88958f,3,6)
  if(i%2===0){
   o.rod(at(g,base+.023),at(g,base+1.59),.006,0x647070,3,4)
   o.rod(at(g,base+.976),at(polar(24.626,a),base+1.04),.013,iron,3,5)
  }
  o.block(g,f,.022)
 }
 const level=h(polar(24.68,33))
 const ink=(a,w,y,height,x,z,W,H)=>{
  const d=w*.5/(rad*24.659)
  o.plantPrint(polar(24.659,a-d),polar(24.659,a+d),level+y,height,x,z,W,H)
 }
 ink(32.14,1.049,.113,.755,533,8,449,370)
 ink(38.20,1.074,.298,.492,1012,12,518,228)
 ink(35.21,1.823,1.176,.286,523,397,1006,155)
 // 発光する縦の画面。拡大図と注記は正面記録の一場面に限る。
 const display=polar(25.4,28.7),caseBase=h(display),t0=118.7*rad
 const front=(x,z)=>step(display,x,z,t0)
 o.box(display,1.413,.536,caseBase-.21,caseBase+3.118,0x686467,22,t0,true)
 o.box(front(0,.272),1.134,.031,caseBase+.552,caseBase+2.82,0x10131e,0,t0)
 o.plantPrint(front(-.558,.289),front(.558,.289),caseBase+.604,2.008,2,2,506,913)
 const down=polar(26.192,28.71)
 o.rod(at(down,level-.15),at(down,caseBase+3.195),.071,iron,3,8)
 o.rod(at(down,caseBase+3.195),at(polar(26.192,33),caseBase+3.195),.071,iron,3,8)
 // 天端3.28 m。アクリル15 mm。250 Lから見積もった水の内寸は625×318×1258 mm。
 for(let i=0;i<5;i++){
  const a=33+4.36*i,s=polar(25.49,a),b=h(s),r=(a+90)*rad
  const pt=(x,z)=>step(s,x,z,r)
  o.box(s,.712,.557,b-.26,b+1.032,0x313136,22,r,true)
  o.box(pt(0,-.151),.699,.144,b+1.03,b+2.338,0x10131a,0,r)
  o.box(pt(0,.053),.705,.615,b+2.317,b+2.649,0x6f6969,22,r)
  for(const side of [-1,1]){
   o.box(pt(side*.343,-.039),.024,.226,b+1.027,b+2.322,0x25252a,22,r)
   o.box(pt(side*.317,.166),.015,.348,b+1.029,b+2.317,0xbadbd9,9,r)
  }
  const tank=pt(0,.166)
  o.box(tank,.655,.348,b+1.029,b+2.317,glass,9,r)
  o.box(pt(0,-.022),.652,.021,b+1.029,b+2.317,0x496266,20,r)
  o.box(tank,.625,.318,b+1.03,b+1.045,0xdbfafd,5,r)
  o.box(pt(0,.151),.314,.276,b+1.589,b+1.604,0x44454a,3,r)
  o.box(pt(0,.018),.095,.076,b+1.523,b+1.594,0x202429,3,r)
  const bend=pt(0,.04),elbow=pt(0,-.112)
  o.rod(at(bend,b+2.636),at(bend,b+3.048),.071,iron,3,10)
  let prev=at(bend,b+3.048)
  for(let k=1;k<=6;k++){
   const w=k*Math.PI/12
   const joint=at(step(elbow,0,.152*Math.cos(w),r),b+3.048+.152*Math.sin(w))
   o.rod(prev,joint,.071,0x737174,3,8)
   prev=joint
  }
  o.rod(prev,at(pt(0,-.702),b+3.2),.071,iron,3,8)
  for(const v of [2.658,2.766,2.988])o.cyl(bend,.081,b+v,b+v+.021,0x525052,3,10)
  if(i>0){
   const drop=polar(26.19,a-2.18)
   o.rod(at(polar(26.192,a-4.36),b+3.2),at(polar(26.192,a),b+3.2),.073,0x958e88,22,10)
   o.rod(at(drop,b-.15),at(drop,b+3.2),.062,0x958e88,22,10);o.cyl(drop,.09,b+3.12,b+3.28,0xa29b95,22,10)
  }
  o.cyl(polar(26.192,a),.09,b+3.13,b+3.28,0x828284,3,9)
  // 器自体の外形は5点とも直径23 cm、高さ13 cm。表面から桜の模様が現れる。
  const low=b+1.604
  const rim=[[0,.036],[.008,.037],[.016,.042],[.038,.069],[.061,.087],[.091,.102],[.126,.112],[.13,.115],[.13,.112],[.091,.099],[.056,.081],[.024,.043],[.018,.019]]
  o.turn(tank,rim.map(([z,r])=>[low+z,r]),0xf5f4ec,30,22,false)
  for(const x of [-.32,.32])o.rod(at(pt(x,.34),b+1.03),at(pt(x,.34),b+2.317),.005,0xabb8b9,3,4)
  // 溶け残った白い小片が展示台に落ちた場面。
  for(let j=0;j<(4-i)*4;j++){
   const q=polar(.085+.048*o.random(),23*j,tank)
   o.cyl(q,.009*o.random(),b+1.604,b+1.607,0xe0f0f4,0,4)
  }
 }
 water(o)
 mars(o)
}
// 記録60-2、竣工12。光る低い台に高圧容器が3列8段。北端に器の台、南端に黒い門形。
function bottles(o,words){
 const b=polar(33.2,185.5),y=h(b),t=.09,f=(x,z)=>step(b,x,z,t)
 o.box(b,1.9,6.1,y-.3,y+.33,0x1d1e21,0,t);o.block(f(0,-2.1),f(0,2.1),.95);o.box(b,1.83,6.03,y+.33,y+.36,0xf0ffe8,5,t)
 for(let i=0;i<24;i++){
  const p=f((i%3-1)*.517,(Math.floor(i/3)-3.5)*.603+.1)
  o.turn(p,[[y+.36,.125],[y+1.46,.128],[y+1.56,.112],[y+1.64,.07],[y+1.68,.034]],0x2f9a44,22,10)
  o.cyl(p,.03,y+1.68,y+1.78,0x3d5a45,22,5);o.box(p,.11,.035,y+1.78,y+1.82,0x33513c,22,t)
  // 通路側に縦書きの館名。
  if(i%3===2){
   const e=(z,v)=>at(step(p,.1285,z,t),y+v)
   words.push([3,[e(.045,1.4),e(.045,.62),e(-.045,.62),e(-.045,1.4)]])
  }
 }
 const s=f(-.2,-3.42)
 o.box(s,.86,.56,h(s)-.1,h(s)+1.02,0x3a3c3f,22,t,true)
 const k=h(s)+1.02
 o.turn(s,[[k,.055],[k+.03,.05],[k+.06,.09],[k+.13,.155],[k+.14,.15],[k+.07,.08]],0xe2e6e2,22,16,false)
 o.box(s,.62,.44,k,k+.42,0xbccfd0,9,t)
 const e=f(0,3.28)
 for(const x of [-.93,.93])o.box(step(e,x,0,t),.12,.5,y-.2,y+1.95,0x151619,22,t)
 o.box(e,1.98,.5,y+1.83,y+1.95,0x151619,22,t);o.block(f(-.95,3.28),f(.95,3.28),.25)
}
// 流路178本の中心線。高さは会場の床から測る。緩いU字と投影が交差する二列を作る。
function photoTubes(o,local,L,height,endGap=2.429973106){
 const ceiling=x=>Math.min(8.33,height(x)+5.88)
 const hood=x=>len(local(x,0),C)>28.22?6.21:ceiling(x)
 function cord(n,f,i){
  const color=[0x819a51,0x769453,0x8ea658,0x9eb45b,0x597445,0x779041][i%6]
  let prev=f(0)
  for(let j=0;j<=n;j++){
   const p=f(j/n)
   if(j>0)o.rod(prev,p,.0134,color,18,3)
   if(j===0||j===n){
    const xz=[p[0],p[2]]
    const top=len(xz,C)>29.32?6.27:8.36
    if(top>p[1]+.012)o.rod(p,at(xz,top),.0026,0x333632,0,3)
   }
   prev=p
  }
 }
 for(const sign of [-1,1])for(let bank=0;bank<2;bank++){
  for(let k=0;k<32;k++){
   const u=k/31,w=(k%8)/7,tier=Math.floor(k/8),phase=sign*2.44+bank*.64+tier*2.2
   const mid=(bank?[11.76,13.23,10.93,13.31]:[4.52,6.72,7.99,4.03])[tier]
   cord(18,t=>{
    const center=mid+(.98*w-.49)*Math.cos(phase)+.119*sign
    const x=center+(t-.5)*(L*.5-endGap)+.16*Math.sin(phase+u+t*4.31)
    const c=4*t*(1-t)
    const z=sign*(1.388+.19*Math.sin(t*5.3+phase)+.19*(w-.5)+.045*Math.cos(u*4.75))
    const bottom=.085+.41*u+.45*tier+.232*w+.19*Math.cos(phase+.74*u)
    const y=Math.min(hood(x)-.12,height(x)+3.13+.95*u+.43*Math.cos(phase+2.7*t+.71*u))
    return at(local(x,z),y*(1-c)+(height(x)+Math.max(.091,bottom))*c)
   },k+bank)
  }
 }
 for(let k=0;k<50;k++){
  const u=(k%10)/9,bundle=Math.floor(k/10),ph=bundle*1.242
  cord(16,t=>{
   const x=.36+bundle*2.246+u*1.86+t*5.42
   const z=(bundle%2?1:-1)*(1.723-3.446*t)+.096*Math.sin(6.283*t)
   const ceilingY=hood(x)-.07
   const target=height(x)+2.58+.81*(.5+.5*Math.cos(u*3.44+ph))+.22*Math.sin(6*t+u)
   const y=ceilingY*(1-4*t*(1-t))+target*4*t*(1-t)
   return at(local(x,z),Math.min(ceilingY,Math.max(y,height(x)+2.39)))
  },k)
 }
}
function farm(o,data,orders){
 // 円卓の両脇。壁と同一面になっていた縦木に、押縁と鋼の小口を加える。
 for(let i=0;i<16;i++){
  const u=191.9+i*1.44
  const foot=u<200.6?.2:1.986
  o.bar(polar(34.79,u),polar(34.51,u+.534),.125,foot,6.59,i%3?0xb08050:0xc39163,1)
  o.bar(polar(34.546,u+.481),polar(34.493,u+.556),.097,foot,6.58,0x393537,3)
 }
 bottles(o,orders.words)
 pond(o)
 for(const [key,flip,edge]of [['north',false,3],['south',true,2]]){culture(o,wells[key],flip);guard(o,wells[key],[edge])}
 // 政府出展報告の円卓奥。ガラス越しに見える台の手前の縁と緑の列。
 // 台の背後に十分な通路を残し、角を通行帯へ出さない。
 const end=plan(402,278),axis=bearing(end,plan(502,352))
 const rear=(x,z)=>step(end,x,z,axis)
 o.panel(rear(.001,.097),rear(5.24,.097),1.971,6.618,0x201e25,0)
 o.panel(rear(3.02,.098),rear(5.24,.098),6.618,8.763,0x201e25,0)
 o.panel(rear(.006,.108),rear(5.238,.108),2.213,6.446,0x45525b,9)
 for(let i=0;i<4;i++){
  const a=.06+i*1.227,b=a+1.223,base=h(rear(b,.32))
  o.bar(rear(a,.277),rear(b,.277),.339,2.011,base+.593,0x242329,0,true)
  o.bar(rear(a,.285),rear(b,.285),.359,base+.593,base+.619,0x526263,3)
  o.panel(rear(a,.446),rear(b,.446),base+.619,base+1.192,glass,9)
  o.bar(rear(a,.441),rear(b,.441),.014,base+1.192,base+1.209,0x788482,3)
  if(i!==1)continue
  o.bar(rear(a+.051,.262),rear(b-.063,.262),.222,base+.621,base+.634,0xe8ffdb,5)
  for(let j=0;j<7;j++){
   const q=rear(a+.133+j*.156,.256)
   o.turn(q,[[base+.636,.067],[base+1.051,.067],[base+1.097,.031]],0x8dc855,0,8)
   o.cyl(q,.024,base+1.097,base+1.127,iron,3,6)
  }
 }
 // 光る円形展示台。来場記11の46〜49で比較対象の1個と樹脂の模型群を識別。
 for(const [slot,[x,z]]of data.farm.entries()){
  // 手前左CO₂・右Water、奥左Oil・右Protein。図面の4座標は奥左から行順。
  const j=[2,1,0,3][slot]
  // 2階平面で読み取った角度を保持し、現行の3-46内壁から卓の縁を離す。
  const p=polar(j%2?30.01:33.23,bearing(C,plan(x,z))/rad),v=h(p),n=[14,36,14,50][j]
  o.block(p,p,1)
  o.turn(p,[[v-.26,.83],[v+.082,.83],[v+.14,1],[v+.75,1],[v+.78,.994]],0x4a4d55,23,48)
  o.turn(p,[[v+.75,1.001],[v+.76,1.001]],0x959398,3,40,false)
  o.cyl(p,.876,v+.052,v+.124,0xfff9d9,5,22)
  o.cyl(p,.996,v+.781,v+.79,0x969598,22,40)
  o.cyl(p,.821,v+.79,v+.794,0xfff9ed,5,42)
  o.cyl(p,.791,v+.794,v+.796,0xf9f5eb,5,42)
  const theta=[-.17,.896,-.057,.828][j],bottom=v+.796
  const gap=Math.PI/(n+1)
  // 左の扇形に1個の比較物。残りが緑色の樹脂。1 : 14 のときは計15個。
  o.face([p,...[-gap,0,gap].map(a=>step(p,-.791,0,theta+a))].map(q=>at(q,bottom+.001)),0xbab9b4)
  for(let i=0;i<=n;i++){
   const az=theta+Math.PI+i*gap*2,q=step(p,.695,0,az)
   const pos=(x,z=0)=>step(q,x,z,az),k=i?0x58852f:[0xd4ae7a,0xe0bd8d,0xd7a639,0xb96043][j]
   const hi=i?0xa5cb55:0xf8dfbb
   if(j===0){
    o.box(q,.171,.064,bottom,bottom+.048,k,0,az)
    o.box(pos(.012,-.01),.13,.004,bottom+.048,bottom+.049,hi,0,az)
    o.box(q,.174,.067,bottom,bottom+.05,0xabbfa6,9,az)
   }else if(j===1){
    o.turn(q,[[bottom,.021],[bottom+.01,.034],[bottom+.014,.035]],0xf3f3e1,0,7)
    for(let m=0;m<6;m++){
     const r=m?polar(.016,m*72,q):q
     o.turn(r,[[bottom+.013,.0086],[bottom+.022+(m?0:.008),.01],[bottom+.029+(m?0:.008),.004]],m%3?k:hi,0,4)
    }
   }else if(j===2){
    // 瓶は卓面の円周に沿って寝かせ、細い首を一方にそろえる。
    const b=bottom+.028,pt=z=>at(pos(0,z),b)
    o.rod(pt(-.084),pt(.05),.028,k,0,7)
    o.rod(pt(.046),pt(.084),.015,hi,0,7)
    o.rod(pt(.08),pt(.094),.017,0xdfdbb6,3,7)
    o.rod(pt(-.086),pt(.054),.03,0xb8c6ae,9,7)
    o.box(pos(0,-.084),.036,.005,b-.017,b+.017,k,0,az)
   }else{
    // 小さな牛の頭が外側を向く。四肢は胴の下で離す。
    o.box(pos(-.008),.091,.036,bottom+.031,bottom+.075,k,0,az)
    for(const x of [-.04,.019])for(const z of [-.012,.012])o.rod(at(pos(x,z),bottom+.036),at(pos(x*1.12,z),bottom),.0055,k,0,3)
    o.box(pos(.048),.034,.025,bottom+.053,bottom+.079,k,0,az)
    o.box(pos(.046),.008,.05,bottom+.073,bottom+.08,hi,0,az)
    o.box(pos(-.021),.04,.033,bottom+.075,bottom+.077,hi,0,az)
   }
  }
  // 中央の比率と小字、外縁の白い英字を別の高さに置く。
  const u=j%2?1344:1024,w=j<2?512:768
  function label(x,z,d,y,v0,v1){
   o.face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>at(step(p,a*x,z+b*d,theta),v+y)),0xffffff,0,0,false,
    [[u,w+v0],[u,w+v1],[u+320,w+v1],[u+320,w+v0]].map(([x,z])=>[x/2048,z/2304]))
  }
  label(.423,.105,.334,.799,0,181)
  label(.247,.898,.068,.793,181,256)
 }
 const a=lerp(plan(392,391),plan(418,315),.5)
 o.bar(plan(392,391),plan(418,315),.33,1.94,8.67,0xbf8b5e,1,true)
 for(let i=0;i<12;i++){
  const p=lerp(plan(392,391),plan(418,315),(i+.46)/12),t=1.9004
  const q=step(p,0,.181,t)
  if(i<4||i>7){
   o.bar(q,step(p,.13,.33,t),.115,2.43,8.61,0xab764b,1)
   o.bar(step(p,.153,.327,t),step(p,.187,.343,t),.041,2.43,8.61,0x493c38,3)
  }
 }
 const cy=h(a)
 for(const d of [-.42,.42])pebbles(o,[step(plan(392,391),0,d,1.9004+Math.PI),step(plan(418,315),0,d,1.9004+Math.PI)],.36,h,11,3301+d*50)
 pebbles(o,ringPath(34.32,201,214.6,1.7),.36,h,10,6151)
 for(const [l,u]of [[147,180],[191.5,203.5]])pebbles(o,ringPath(14.68,l,u,2.4),.3,h,9,7001+l)
 o.print(step(a,-1.01,.207,1.9004),step(a,1.02,.207,1.9004),cy+.5,1.35,1024,0,768,512)
 // 培養室。実写にある側壁のたるみと頭上を横切る束、黒い手摺、反射面。
 const from=plan(412,257),to=plan(512,337),ang=bearing(from,to),L=len(from,to)
 const local=(x,z)=>step(from,x,z,ang)
 const height=x=>h(local(x,0))
 for(const sign of [-1,1]){
  const p=local(0,sign*1.85),q=local(L,sign*1.85)
  o.bar(p,q,.085,1.96,8.56,0x101511,19,true)
  for(let i=0;i<16;i++){
   const x=L*i/16,X=L*(i+1)/16
   const l=local(x,sign*1.014),r=local(X,sign*1.014)
   const top=t=>height(t)+.928
   o.rod(at(l,top(x)),at(r,top(X)),.023,0x1f261f)
   o.block(l,r,.032)
   if(i%4===0)o.cyl(l,.033,height(x),top(x),0x20231e,3,5)
  }
 }
 photoTubes(o,local,L,height)
 // 写真1533秒の明るい壁は床まで連続し、手前の通路から横に回れる。
 // 手摺の延長上にあった袖を外し、案内位置から配布側へ曲がる通路を確保。
 o.panel(local(L+1.294,-1.87),local(L+1.294,1.88),1.89,8.58,0xb9eb84,16)
 o.block(local(L+1.294,-1.87),local(L+1.294,1.88),.035)
 o.bar(local(0,0),local(L+1.3,0),3.78,8.379,8.46,0x12191d,19)
 const counter=plan(532,233),v=h(counter)
 o.box(counter,4.72,.69,v-.33,v+.925,cream,0,-.33,true)
 // 2025年6月18日以降。カウンターの試供品と透明な説明立て。
 const center=step(counter,-.3,.089,-.33)
 o.box(center,.277,.086,v+.925,v+.935,0xd9d7d0,3,-.33)
 o.box(center,.238,.009,v+.933,v+1.266,glass,9,-.33)
 o.print(step(center,-.11,.006,-.33),step(center,.11,.006,-.33),v+.938,.308,1680,516,360,504)
 o.box(step(counter,.281,0,-.33),.868,.486,v+.926,v+.945,0xd5d6d4,3,-.33)
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
  const s=step(counter,-.062+i*.113,(j-1.5)*.104,-.33),b=v+.945+.0046*j
  o.box(s,.102,.126,b,b+.016,0x43832f,0,-.33)
  o.face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>at(step(s,.051*x,.065*z,-.33),b+.022-.005*z)),0xffffff,0,0,false,
   [[664,382],[664,508],[763,508],[763,382]].map(([x,z])=>[x/2048,z/2304]))
 }
 const wall=plan(521,191),yy=h(wall)
 o.box(wall,5.9,.4,yy-.22,yy+3.4,0x1c1d20,22,-.36,true)
 for(let i=0;i<9;i++){
  const x=(i-4)*.63
  o.box(step(wall,x,.21,-.36),.5,.03,yy+.2,yy+3.2,0xdfe5e4,5,-.36)
  for(const s of [-1,1])o.box(step(wall,x+s*.265,.31,-.36),.03,.22,yy+.17,yy+3.23,0x1c1d20,22,-.36)
  for(let j=0;j<6;j++){
   const p=step(wall,x,.315,-.36),b=yy+.24+j*.49
   o.box(p,.5,.17,b-.012,b,0xcfe0e0,9,-.36)
   o.cyl(p,.058,b,b+.13,(i+j)%4?0x24292a:0x3b3a2c,22,7);o.turn(p,[[b+.13,.06],[b+.18,.05],[b+.225,.034]],0xd9e6e8,22,7,false)
  }
 }
 for(const v of [.17,3.2])o.box(step(wall,0,.31,-.36),5.62,.22,yy+v,yy+v+.03,0x1c1d20,22,-.36)
}
function collection(o,p,a,v,i){
 // Factory-03 の対になる素材。割付は展示平面に合わせ、個品の高さは会期写真からの近似。
 const atShelf=(x,z=0)=>step(p,x,z,a)
 const cloth=(x,y,w,l,c,z=0)=>o.box(atShelf(x,z),w,.048,v+y,v+y+l,c,0,a)
 const panel=(x,y,w,b=.47)=>{
  o.box(atShelf(x,0),w,.811,v+y,v+y+.023,0x505050,3,a)
  o.box(atShelf(x,.055),w*b,.21,v+y-.027,v+y,0xfaf6e7,5,a)
 }
 const line=(x,y,z,X,Y,Z,b,c)=>o.rod(at(atShelf(x,z),v+y),at(atShelf(X,Z),v+Y),b,c,3,5)
 // ガラス手前の吹出しと側面の見出し。平面図で正面を決め、ケースに沿って回す。
 const w=i>3?3.28:2.57,edge=w/2-.163
 const labelX=i===3?-edge:i===4?0:edge
 const headline=(x,y)=>step(p,x,y,a)
 o.box(atShelf(labelX,.401),.332,.093,v+.35,v+2.09,0x131219,0,a)
 o.print(headline(labelX-.081,.449),headline(labelX+.081,.449),v+1.048,.804,646+i*62,512,62,307)
 for(const j of [0,1]){
  const x=(j?1:-1)*(edge-.12),y=i===3&&j===1||i===5&&j===0?1.834:.376
  o.print(headline(x-.176,.5),headline(x+.176,.5),v+y,.201,i*168,828+j*96,168,96)
 }
 // 上下の張り出し、奥行きのあるケース、床際の間接照明。
 o.box(atShelf(0),w+.19,1.18,v+.192,v+.22,0x202128,0,a)
 o.box(atShelf(0,.42),w-.06,.134,v+.139,v+.162,0xfffbeb,5,a)
 o.box(atShelf(0),w+.27,1.29,v+(i%2?2.194:2.38),v+(i%2?2.23:2.411),black,0,a)
 for(const q of [-1,1])o.box(atShelf(q*(w/2-.09),.48),.021,.021,v+.188,v+(i%2?2.19:2.38),black,3,a)
 if(i===0){
  o.plantPrint(headline(labelX-.113,.451),headline(labelX+.113,.451),v+.658,.074,769,628,223,93)
  // サッカーボールと木桶。中央から放射する構成部品。
  for(const k of [-1,1]){
   const x=k*.522
   panel(x,.733,.639,.75)
   for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    const c=Math.cos(t),s=Math.sin(t)
    line(x+.13*c,1.5+.13*s,-.19,x+.31*c,1.5+.31*s,-.19,k>0?.032:.018,k>0?0xd8ae76:0xeeeeed)
    if(k<0)line(x+.31*c,1.5+.31*s,-.19,x+.34*c-.04*s,1.5+.34*s+.04*c,-.19,.018,iron)
   }
  }
  const q=atShelf(.522),b=v+.762
  o.turn(q,[[b,.112],[b+.152,.133]],0xd7ac79,1,18,false)
  for(const h of [.024,.113])o.cyl(q,h>.1?.132:.119,b+h,b+h+.011,0x695745,3,16)
  const ball=atShelf(-.522)
  o.turn(ball,[[b,.033],[b+.049,.112],[b+.128,.136],[b+.21,.108],[b+.263,.046]],0xdddede,0,10)
  for(let k=0;k<6;k++){
   const t=k*Math.PI/3
   line(-.522+.108*Math.cos(t),.889+.108*Math.sin(t),.085,-.522+.071*Math.cos(t+.45),.889+.071*Math.sin(t+.45),.117,.015,iron)
  }
 }else if(i===1){
  for(const [j,c]of [0x433fd9,0x6930d8,0x9b4fa8,0xc04086].entries()){
   cloth(-.967+.154*j,.55,.118,1.39-j*.056,c)
  }
  cloth(.116,.982,.322,.851,0x7552c6)
  for(const k of [-1,1])cloth(.116+k*.247,1.49,.161,.333,0xab64b2)
  cloth(.116,1.011,.043,.82,0xe54c96,.041)
  line(-.318,1.843,.07,.55,1.843,.07,.009,cream)
  for(let k=0;k<4;k++)o.box(atShelf(.548+.082*k,.05),.04,.155,v+.78,v+1.024+k*.103,k%2?0xb6af9e:0x383940,3,a)
 }else if(i===2){
  // 東京スカイツリーの制振技術と和釘。XTX2CHgS_SQ 1960–1968秒。
  for(const k of [-1,1]){
   const x=.468*k
   for(const [d,e,g,h,c]of [
    [.375,.827,.157,.104,k<0?0xad3240:0x49469b],[.827,1.57,.104,.058,cream],
    [1.57,1.688,.058,.108,0xf5f6ef],[1.688,1.819,.087,.068,cream],
    [1.819,2.002,.064,.042,cream],[2.002,2.249,.025,.019,cream]]){
    const face=(l,z,b)=>at(atShelf(x+l,z),v+b)
    const y=.086
    o.face([face(-g,y,d),face(g,y,d),face(h,y,e),face(-h,y,e)],c,0)
    for(const side of [-1,1])o.face([face(side*g,y,d),face(side*g,-y,d),face(side*h,-y,e),face(side*h,y,e)],c,0)
   }
   cloth(x,.81,.036,.891,k<0?0xd44643:0x696bcc,.09)
  }
  line(.758,1.561,.06,.792,1.131,.07,.016,0xb4b4b2)
  line(.792,1.131,.07,.894,1.007,.062,.017,0x89877f)
  cloth(.758,1.552,.095,.024,0xc1b79e,.06)
 }else if(i===3){
  // 吊られた小型月着陸実証機 SLIM と、白い月面、流れ橋。
  const body=atShelf(.117),H=v+1.706
  const gold=[0xb57506,0xc9900a,0xeab611,0xfade40]
  const rim=(t,b,r)=>at(step(body,Math.sin(t)*r,Math.cos(t)*r,a),H+b+Math.sin(t+.2)*.074)
  for(let j=0;j<24;j++){
   const u=j*Math.PI/12,b=u+Math.PI/12
   const c=rim(u,-.239,.378),d=rim(b,-.239,.378),e=rim(b,.19,.399),f=rim(u,.19,.399)
   const center=rim(u+.104,0,.406+.038*Math.sin(11*u))
   for(const [q,t] of [[c,d],[d,e],[e,f],[f,c]])o.face([q,center,t],gold[(j*5+Math.round(q[1]*7))%4],17)
   o.face([e,f,rim(0,.263,.002)],gold[(j+2)%4],17)
   o.face([c,d,rim(0,-.323,.002)],gold[(j+1)%4],17)
   if(j%6===0){
    const foot=rim(u,-.306,.453)
    o.rod(d,foot,.012,0xffe158,17)
    o.rod(c,foot,.013,0xfbce22,17)
    o.cyl([foot[0],foot[2]],.041,foot[1]-.016,foot[1]+.012,0xc48a0a,17,7)
   }
  }
  for(let i=0;i<24;i++){
   const rim=t=>at(atShelf(.072+.157*Math.cos(t),.433),H+.157*Math.sin(t))
   const q=rim(i*Math.PI/12),t=rim((i+1)*Math.PI/12)
   o.rod(q,t,.014,0xe5deac,3,5)
   o.face([q,t,at(atShelf(.072,.391),H)],0xeac51e,17)
  }
  line(.12,2.18,0,.12,1.94,0,.008,iron)
  const moon=atShelf(.232,-.021)
  o.turn(moon,[[v+.362,.469],[v+.51,.424],[v+.69,.312],[v+.775,.144],[v+.795,.042]],0xebeafa,0,19)
  for(let j=0;j<5;j++){
   const x=-.908+j*.079
   cloth(x,.68,.067,.034,0x957151,.184)
   line(x,.378,.159,x,.683,.159,.012,iron)
  }
  panel(.831,.873,.471,.67)
  o.box(atShelf(.82),.382,.362,v+.898,v+1.136,glass,9,a)
 }else if(i===4){
  // 風呂敷を折る、包む、結ぶ。対側は資料で確認できた棚まで。
  for(const x of [-.846,.846])for(let j=0;j<6;j++){
   const y=.433+j*.298
   panel(x,y,1.11,.38)
   if(x>0)continue
   for(let i=-1;i<=1;i++){
    const q=atShelf(x+i*.33)
    const b=v+y+.026
    o.turn(q,[[b,.082],[b+.08,.112],[b+.143,.074],[b+.16,.031]],j%2?0xe0d6b6:i?0xa685b7:0x7fb3be,0,6)
    for(const sign of [-1,1])line(x+i*.33,y+.186,0,x+i*.33+.058*sign,y+.238,.026,.021,0x969086)
   }
  }
 }else{
  // カプセルの積層試料と炭化させた杉材。
  for(let k=0;k<6;k++)cloth(.58+k*.104,.545,.108,1.491,[0x48413b,0x65605b,0x574c3d][k%3])
  for(const x of [-.929,-.207]){
   panel(x,.74,.707)
   const q=atShelf(x)
   for(let j=0;j<3;j++){
    const b=v+.772+j*.181
    o.turn(q,[[b,.087],[b+.044,.172],[b+.067,.177],[b+.11,.101]],j===1?0xbe8753:0xaab0bf,3,16)
   }
   o.box(q,.605,.523,v+.771,v+1.3,glass,9,a)
  }
 }
}
// 製造場。1階平面65枚目、記録65-0・65-4、竣工9、来場記0-40・0-41・1-27・1-28・5-12。
// 木壁は内側、見学路は外側。北西端に緑の水盤、南東端に格子棚が並ぶ。
function workshop(o){
 const g=.36,gray=0xc9cccb,on=(r,a)=>polar(r,a),ang=a=>a*rad
 // 内側の木壁。1階から天井まで一枚ずつ少し振れて立つ。案内の正面だけ上部を残して開ける。
 for(let a=286;a<322;a+=2){
  const open=lineView&&a>=lineView[0]&&a<lineView[1],b=open?5.7:.2
  const p=on(28.02,a),q=on(27.64,a+2.04)
  o.bar(p,q,.2,b,8.72,[0xcf9c6a,0xc08a58,0xd6a878,0xb98352][a/2%4],1)
  o.panel(on(27.56,a),on(27.56,a+2),b,8.72,0x232427,0)
  // 木の材質は2階床の高さに接地の影を持つ。吹抜けには床がないため、その帯だけ機器側の材質で木肌を継ぐ。
  if(!open){
   const e=bearing(p,q),A=step(p,0,-.106,e),B=step(q,0,-.106,e),face=len(A,C)>len(p,C)?[A,B]:[step(p,0,.106,e),step(q,0,.106,e)]
   for(let i=0;i<4;i++)for(const [v,V,m]of [[.2,3,1],[3,3.32,.9],[3.32,4.02,.69]]){
    const k=m*(.93+.05*((a*3+i*5)%4)),c=[249,187,126].map(x=>Math.min(255,Math.round(x*k)))
    o.panel(lerp(...face,i/4),lerp(...face,(i+1)/4),v,V,c[0]<<16|c[1]<<8|c[2],22)
   }
  }
  // ギャラリー側にも同じ縦板の小口が並ぶ。
  o.bar(on(27.5,a),on(27.24,a+1.86),.12,open?5.7:h(on(27.5,a))-.1,8.6,a%4?0xc18d5d:0xd0a070,1)
  if(!open)o.block(on(27.6,a),on(27.6,a+2),.27)
 }
 if(lineView)for(const a of lineView)o.panel(on(27.45,a),on(27.94,a),.2,5.7,0x232427,0)
 // 見学路の外側の木壁は1階まで続く。
 for(let a=286;a<322;a+=2){
  o.panel(on(34.83,a),on(34.83,a+2),.19,6.43,a%4?0xa87148:0xbd875a,1,a*.6)
  o.bar(on(34.8,a),on(34.58,a+1.9),.13,2.02,6.42,[0xc28f5f,0xb27d4e,0xcb9a6b][a/2%3],1)
 }
 pebbles(o,ringPath(28.33,286.4,321.6),.44,()=>g,15,1207,[0xd8d5cd,0xc3c1ba,0xe6e3db,0xa9a8a3])
 pebbles(o,ringPath(34.5,286.4,321.6),.4,()=>.205,6,1511,[0x8d8e8c,0xa5a49f,0x6f7173])
 // 高さ45 cm、直径30 cmの3Dプリント品。上が濃褐色、下が金色で、三つの山が緩くねじれる。
 const shades=[0xd0b478,0xae8d45,0x806732,0x52432a]
 function stool(p,b,H=.45,R=.15,turnBy=0,n=9){
  const rows=[[0,.99],[.24,.8],[.5,.69],[.77,.82],[1,1.02]].map(([v,r])=>Array.from({length:n},(_,i)=>{
   const w=i*2*Math.PI/n,d=R*r*(1+.09*Math.cos(3*w+v*1.3))
   return at(step(p,d*Math.cos(w),d*Math.sin(w),turnBy+v*.5),b+v*H)
  }))
  for(let k=0;k<4;k++)for(let i=0;i<n;i++){const j=(i+1)%n;o.face([rows[k][i],rows[k][j],rows[k+1][j],rows[k+1][i]],shades[k],24)}
  o.face(rows[4],0x3b3226,24)
 }
 // 奥行二列、4段4列の格子棚。
 {
  const p=on(29.9,319.3),t=ang(319.3),f=(x,z)=>step(p,x,z,t),W=.825,H=.8
  for(const z of [-.74,0,.74]){
   for(let i=0;i<=4;i++)o.box(f((i-2)*W,z),.036,.036,g,g+4*H+.02,gray,22,t)
   for(let j=0;j<=4;j++)o.box(f(0,z),4*W+.036,.034,g+.05+j*H-.03,g+.05+j*H,gray,22,t)
  }
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)o.box(f((i-2)*W,0),.034,1.5,g+.05+j*H-.03,g+.05+j*H,gray,22,t)
  for(let j=0;j<4;j++)for(const z of [-.37,.37]){
   o.box(f(0,z),4*W,.3,g+.05+j*H,g+.06+j*H,0xaeb3b2,22,t)
   for(let i=0;i<4;i++)stool(f((i-1.5)*W,z),g+.06+j*H,.54,.19,i*1.7+j*2.3+z)
  }
  o.block(f(-1.65,0),f(1.65,0),.78)
 }
 // 棚の前の机2台。椅子、ノート型の端末、手元灯。
 const chair=(p,t)=>{
  o.cyl(p,.24,g+.44,g+.5,0x1d1e21,22,10);o.rod(at(p,g+.08),at(p,g+.44),.025,0x2a2b2e,22,5)
  for(let i=0;i<5;i++)o.rod(at(p,g+.1),at(polar(.27,i*72,p),g+.05),.018,0x2a2b2e,22,4)
  o.box(step(p,0,-.23,t),.4,.05,g+.6,g+1.02,0x1d1e21,22,t)
 }
 for(const r of [30.75,29.25]){
  const p=on(r,316.5),t=ang(316.5),f=(x,z)=>step(p,x,z,t)
  o.box(p,1.4,.68,g+.69,g+.72,0xe1e2df,22,t)
  for(const x of [-.68,.68])o.box(f(x,0),.03,.64,g,g+.69,0xcfd2d0,22,t)
  o.box(f(0,.31),1.34,.02,g+.25,g+.69,0xcfd2d0,22,t)
  o.box(f(-.25,-.05),.34,.24,g+.72,g+.735,0x2b2d30,22,t)
  o.face([f(-.42,.07),f(-.08,.07),f(-.08,.13),f(-.42,.13)].map((e,i)=>at(e,g+(i<2?.735:.94))),0x3c4a55,22)
  o.box(f(.32,.05),.3,.22,g+.72,g+.75,0xf0f0ec,22,t)
  o.rod(at(f(.58,.2),g+.72),at(f(.5,.1),g+1.15),.011,0x222326,22,4);o.cyl(f(.46,.05),.06,g+1.1,g+1.15,0x222326,22,8)
  chair(f(-.2,-.62),t+Math.PI)
 }
 // 白い小型の運搬台。下段は黄土色の箱。
 const cart=(p,t,top)=>{
  const f=(x,z)=>step(p,x,z,t)
  for(const x of [-.25,.25])for(const z of [-.36,.36]){o.box(f(x,z),.025,.025,g+.09,g+.95,0xe7e8e4,22,t);o.cyl(f(x,z),.04,g,g+.09,0x2b2c2f,22,6)}
  for(const y of [.14,.5,.87])o.box(p,.54,.76,g+y,g+y+.025,0xdfe3df,22,t)
  o.box(p,.45,.66,g+.17,g+.46,0xc99a4e,22,t)
  if(top===1)for(let i=0;i<8;i++)o.cyl(f((i%2-.5)*.24,(Math.floor(i/2)-1.5)*.17),.068,g+.895,g+.99,0x7fb2a6,22,8)
  if(top===2)for(const z of [-.17,.17])o.box(f(0,z),.4,.28,g+.895,g+.95,0xb98a45,22,t)
  if(top===3)o.box(p,.5,.7,g+.895,g+.93,0x9cbcae,22,t)
 }
 cart(on(30.55,313.9),ang(313.9),1);cart(on(29.85,314.1),ang(314.1),0)
 cart(on(30.7,298.4),ang(298.4),3);cart(on(30,298.1),ang(298.1),2)
 // 裾の広い台に立つ、黄色い粒の入った透明な筒が6本。
 for(let i=0;i<6;i++){
  const p=on(30.15+.62*(i%2)+.1*Math.floor(i/2),312.5-1.12*Math.floor(i/2)),y=g+[.95,1.02,.9,1.05,.98,.92][i]
  o.turn(p,[[g,.19],[g+.09,.15],[g+.3,.085],[g+.62,.075],[g+.68,.1]],0xb9bebf,22,12)
  o.cyl(p,.078,g+.68,y,0xd8ab38,22,12);o.turn(p,[[y,.088],[g+1.24,.088]],0xd6e2e6,9,12,false)
  o.turn(p,[[g+.68,.1],[g+.72,.1]],0xd5d9d9,22,12,false)
 }
 // 青と白の筒を載せた混合装置、縦型タンク、箱を載せた架台。
 {
  const p=on(29.05,315.1),t=ang(315.1)-Math.PI/2,f=(x,z)=>step(p,x,z,t)
  o.box(p,1.12,.82,g,g+1.24,0xdcdedc,22,t);o.box(p,1.18,.88,g+1.24,g+1.3,0xc0c4c4,22,t)
  o.box(f(-.06,.412),.66,.02,g+.62,g+1.06,0x22272b,22,t)
  o.rod(at(f(-.32,.4),g+.84),at(f(.2,.4),g+.84),.13,0x8a9092,22,12)
  o.cyl(f(.44,.42),.012,g+.72,g+.98,0x585c5e,22,5);o.rod(at(f(.44,.41),g+.85),at(f(.44,.46),g+.85),.12,0x9da2a3,22,12)
  for(const [x,c,y]of [[-.24,0x3f86a0,.62],[.2,0xeef1fb,.74]]){
   o.cyl(f(x,0),.165,g+1.3,g+1.34,0x9da2a3,22,14);o.cyl(f(x,0),.15,g+1.34,g+1.34+y,c,22,14)
   o.turn(f(x,0),[[g+1.34,.16],[g+2.3,.16]],0xdfe8eb,9,14,false)
  }
  o.box(on(28.95,313.4),.32,.2,g,g+.46,0xd6d8d6,22,ang(313.4))
  const c=on(28.95,311.9)
  for(let i=0;i<3;i++)o.cyl(polar(.24,i*120,c),.025,g,g+.22,0x9ba0a1,22,5)
  o.turn(c,[[g+.2,.1],[g+.28,.27],[g+.4,.31],[g+1.55,.31],[g+1.68,.26],[g+1.74,.09]],0xb4babb,22,18)
  o.cyl(c,.05,g+1.74,g+1.84,0x8c9293,22,8)
  const b=on(29.55,310.6),s=ang(310.6)+.3
  for(const x of [-.42,.42])for(const z of [-.3,.3])o.box(step(b,x,z,s),.03,.03,g,g+.5,0xced2d1,22,s)
  for(const y of [.08,.5])o.box(b,.87,.63,g+y,g+y+.025,0xced2d1,22,s)
  o.box(b,.9,.66,g+.52,g+.9,0xd3d6d5,22,s);o.box(b,.92,.68,g+.9,g+.93,0xe2e4e2,22,s)
  for(const x of [-.22,.22])o.box(step(b,x,.2,s),.05,.12,g+.93,g+.96,0x3b4a4d,22,s)
 }
 // 積層の途中を並べた成形品が5つ、床の縁に沿う。
 for(let i=0;i<5;i++)stool(on(31.15-.05*i,313.9-.98*i),g,[.44,.34,.25,.16,.09][i],.15,i)
 // 2台の腕。大きい腕が押し出し、小さい腕が台を持つ。運転の周期は記録がなく、1-28の姿勢で止める。
 function arm(p,a,H,k,head){
  const f=(x,z=0)=>step(p,x,z,a),y=v=>g+v*k
  o.box(p,.86*k,.86*k,g,y(.3),0xc3c7c6,22,a);o.box(p,.98*k,.98*k,y(.3),y(.34),0xe4e6e3,22,a)
  o.turn(p,[[y(.34),.36*k],[y(.42),.37*k],[y(.6),.3*k],[y(.72),.29*k]],0xf4f2ea,22,16)
  for(let i=0;i<8;i++)o.cyl(polar(.33*k,45*i,p),.02,y(.42),y(.45),0x6b6f70,22,5)
  const joint=(x,v,w,z=0)=>{
   const e=d=>at(f(x,z+d),v)
   o.rod(e(-w*1.05),e(w*1.05),w,0xf7f5ee,22,12)
   for(const s of [-1,1]){o.rod(e(s*w*1.05),e(s*w*1.12),w*.7,0xc9c7bf,22,12);o.rod(e(s*w*1.12),e(s*w*1.17),w*.36,0x7f8486,22,8)}
  }
  const elbow=y(H),shoulder=y(.86),tip=elbow-.09*k
  const limb=(x,v,X,V,w,W)=>{
   const A=at(f(x),v),B=at(f(X),V),m=t=>A.map((e,i)=>e+(B[i]-e)*t)
   o.rod(A,B,W,0xf1eee6,22,10);o.rod(m(.12),m(.55),w,0xf9f6ef,22,10)
   o.rod(m(.55),m(.575),w*1.03,0xb9b7b0,22,10)
  }
  limb(-.06*k,shoulder,-.27*k,elbow,.2*k,.15*k);limb(-.27*k,elbow,.92*k,tip,.145*k,.105*k)
  joint(-.06*k,shoulder,.235*k);joint(-.27*k,elbow,.185*k);joint(.92*k,tip,.115*k)
  // 駆動部は黒い円筒、配線は腕の外側をたるみながら渡る。
  o.rod(at(f(-.3*k,.2*k),shoulder-.06),at(f(-.3*k,.46*k),shoulder-.06),.095*k,0x1c1d20,22,10)
  o.rod(at(f(-.46*k,-.05),elbow+.05),at(f(-.7*k,-.05),elbow+.05),.085*k,0x1c1d20,22,10)
  for(let j=0;j<2;j++){
   const c=[[-.4,.5],[-.5,1.05],[-.52,H-.25],[-.44,H+.22],[-.05,H+.26],[.45,H+.12],[.86,H-.02]].map(([x,v],i)=>at(f(x*k,(-.24-.035*j+(i>3?.09:0))*k),y(v)))
   for(let i=1;i<c.length;i++)o.rod(c[i-1],c[i],.017,j?0x1a1b1e:0x2c4760,22,5)
  }
  const end=f(.92*k)
  if(head){
   o.box(end,.25,.25,tip-.36,tip-.12,0xf3f1e9,22,a);o.box(step(end,.17,0,a),.14,.2,tip-.3,tip-.05,0x2b2d30,22,a)
   o.cyl(end,.055,tip-.52,tip-.36,0xa6abac,22,10);o.turn(end,[[tip-.6,.012],[tip-.52,.045]],0xc59c4a,22,8)
  }else{
   o.cyl(end,.06,tip+.09*k,tip+.16*k,0x3a3c3f,22,10);o.cyl(end,.2,tip+.16*k,tip+.18*k,0x2a2b2e,22,18)
   stool(end,tip+.18*k,.5,.15,.4,12)
  }
 }
 const large=on(29.05,307.7),small=on(30.5,309.2),pit=on(30.75,306.5)
 arm(large,bearing(large,small)-.12,2.05,1.08,true)
 arm(small,bearing(small,pit)-.35,1.32,.92,false)
 for(const [r,a,s]of [[28.95,306.1,.44],[31.15,310.4,.34]])o.box(on(r,a),s*1.5,s,g,g+s,0xd3d6d5,22,ang(a))
 // 床に埋めた黒い枡、灰色の球、横たわる成形品。
 {
  const t=ang(306.5)+.55,f=(x,z)=>step(pit,x,z,t)
  o.box(pit,1,1,g,g+.018,0x232427,22,t);o.box(pit,.92,.92,g+.018,g+.02,0x0f1012,22,t)
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const p=f((i-3.5)*.111+(j%2?.02:-.02),(j-3.5)*.111)
   o.turn(p,[[g+.018,.045],[g+.05,.05],[g+.083,.028]],(i*3+j*5)%4?0x8c9192:0x74797b,22,5,false)
  }
  const A=f(-.2,-.12),B=f(.2,.14)
  o.rod(at(A,g+.17),at(B,g+.17),.135,0xa88743,24,14);o.rod(at(lerp(A,B,.62),g+.17),at(B,g+.17),.139,0x5b4a2c,24,14)
 }
 // 床の黒い細線。
 for(const [r,a,R,b]of [[29.75,309.4,30.1,307.6],[28.75,305.2,29.4,304.2],[30.6,304.9,31.1,303.8],[29.2,301.9,30.2,301.6],[28.8,309.7,28.9,308.9]])
  o.bar(on(r,a),on(R,b),.035,g+.002,g+.006,0x17181a,0)
 // 赤い配線の付いた溶融装置。竣工9と来場記0-40では左右二つの箱が並ぶ。
 {
  const p=on(30.45,302),t=ang(302)+.2,f=(x,z)=>step(p,x,z,t)
  o.box(p,1,.9,g+.12,g+1.32,0xe6e7e3,22,t);o.box(f(.72,.05),.5,.74,g+.12,g+.86,0xd6d8d5,22,t)
  for(const x of [-.4,.4,.86])for(const z of [-.35,.35])o.cyl(f(x,z),.045,g,g+.12,0x2b2c2f,22,7)
  o.turn(f(-.1,0),[[g+1.32,.24],[g+1.38,.24],[g+1.38,.15],[g+1.33,.15]],0x1c1d20,22,16,false)
  for(let j=0;j<3;j++){
   let prev
   for(let i=0;i<=12;i++){
    const w=i*Math.PI/6+j*.4,q=at(f(-.1+(.29+.03*j)*Math.cos(w),(.27+.02*j)*Math.sin(w)),g+1.37+.035*j+.03*Math.sin(3*w))
    if(prev)o.rod(prev,q,.012,0xc0392f,22,4)
    prev=q
   }
   o.rod(at(f(.38,-.3+.08*j),g+1.34),at(f(.62,-.42+.08*j),g+.88),.012,0xc0392f,22,4)
  }
  o.box(f(-.2,.455),.34,.012,g+.8,g+1.1,0x2a3238,22,t);o.box(f(.72,.425),.3,.012,g+.42,g+.72,0x33373a,22,t)
 }
 // 木壁側の押出ライン。制御盤、本体、細長い搬送部。
 {
  const t=ang(298.6)+Math.PI/2,p=on(29,298.6),f=(x,z)=>step(p,x,z,t)
  o.box(f(-1.62,.12),.95,.66,g+.08,g+1.0,0xd9dbd9,22,t);o.box(f(-1.92,-.1),.62,.4,g+1,g+1.72,0xd0d3d1,22,t)
  o.box(f(-1.92,.106),.34,.014,g+1.28,g+1.56,0x1c2023,22,t);o.box(f(-1.92,.115),.28,.006,g+1.32,g+1.52,0x5f8597,22,t)
  o.cyl(f(-1.36,.12),.13,g+1,g+1.16,0xa3a8a9,22,10);o.turn(f(-1.36,.12),[[g+1.16,.09],[g+1.4,.2]],0xc7cbca,22,12,false)
  for(const x of [-.95,-.1,.75,1.55])for(const z of [-.05,.29])o.box(f(x,z),.04,.04,g,g+.84,0xb9bebe,22,t)
  o.box(f(.3,.12),2.62,.4,g+.84,g+.92,0xcfd3d2,22,t);o.box(f(.3,.12),2.5,.22,g+.92,g+.94,0x4c5153,22,t)
  for(let i=0;i<6;i++)o.rod(at(f(-.75+i*.42,-.03),g+.97),at(f(-.75+i*.42,.27),g+.97),.045,0xaab0b0,22,8)
  o.box(f(.05,.12),.5,.44,g+.94,g+1.2,0xdadcda,22,t);o.box(f(1.2,.12),.36,.4,g+.94,g+1.42,0xdadcda,22,t)
  o.box(f(1.2,.325),.2,.012,g+1.15,g+1.34,0x2a3238,22,t)
  o.rod(at(f(-1.1,.12),g+.985),at(f(1.55,.12),g+.985),.008,0xd6b25a,22,4)
  const q=on(29.75,300.3),s=ang(300.3)
  o.box(q,.5,.42,g+.1,g+.92,0xd8dad8,22,s);o.box(step(q,.04,0,s),.42,.36,g+.92,g+1.02,0xd58a3a,22,s)
  o.box(step(q,-.19,0,s),.1,.42,g+.92,g+1.2,0xd0d3d1,22,s)
 }
 // 見学路の下から出入りする自走機。
 for(const a of [303.6,308.2]){
  const p=on(32.05,a),t=ang(a),b=.205
  o.box(p,.62,.74,b+.07,b+.3,0xe9ebe9,22,t);o.box(p,.5,.6,b+.3,b+.42,0xf4f5f3,22,t);o.box(p,.4,.46,b+.42,b+.428,0x17181b,22,t)
  for(const x of [-.27,.27])for(const z of [-.26,.26])o.cyl(step(p,x,z,t),.06,b,b+.1,0x1f2023,22,8)
  o.box(step(p,-.312,0,t),.01,.34,b+.15,b+.22,0x25313a,22,t)
 }
 // 縁の立つ緑の水盤。
 const green=0x74cf3f
 tub(o,on(29.75,292.1),2,1.24,.4,g,g+.42,green,0xb5bab4)
 tub(o,on(30.9,290.1),1,1.36,2.2,g,g+.42,green,0xb5bab4)
 tub(o,on(28.75,293.9),0,.36,0,g,g+.36,0xa9d63c,0xb5bab4)
 tub(o,on(28.85,290),0,.3,0,g,g+.34,green,0xb5bab4)
 pipes(o,[[on(29.4,293.6),on(30.4,293.4),on(31.05,292.1)],[on(28.8,290.6),on(29.2,291.3)]],g+.32,.03,0xd8dad8)
}
// Factory-05。円盤室の東に続く白い売場。平面2階、区画図64枚目、来場記3-5、店01、記録69-4・89-6、映像2411秒。
// 階段側の長い壁に棚・傘・価格表・会計台、北の斜め壁の前に陳列窓、南に広間への開口。
function shop(o,orders){
 const A=plan(765.9,328),B=plan(803.7,306.9),D=plan(827.1,359.6),E=plan(819.6,377.7),F=plan(803,381.3),G=plan(792.6,384),H=plan(779.3,341.9)
 const white=0xf2f1ed,dark=0x2b2c30,mid=polar(29.8,-29.9),far=polar(34.75,-29.83)
 o.bar(A,mid,.3,1.94,8.66,dark,0,true);o.bar(mid,far,.3,1.94,6.45,dark,0,true)
 o.bar(B,D,.2,1.94,6.45,white,22,true);o.bar(D,E,.16,1.94,6.45,white,22,true)
 o.bar(G,F,.34,1.94,8.66,dark,0,true);o.bar(H,plan(787,340.7),.4,1.94,8.66,dark,0,true)
 o.bar(E,plan(855,370.8),.28,1.94,6.45,dark,0,true)
 // 広間への開口。厚い暗灰色の枠と、まぐさの内側の白い壁。
 const door=bearing(E,F),head=h(E)+3.08
 o.bar(E,F,.44,head,8.66,0x37393d,0)
 for(const p of [E,F])o.box(p,.2,.46,1.94,head,0x3f4146,0,door,true)
 o.panel(step(E,-.1,.232,door),step(F,.1,.232,door),head+.02,8.6,white,22)
 // 売場の床は濃い青灰。円盤室の暗さの計算が掛からない材質で薄く重ねる。
 const west=[plan(776.6,340),plan(792,381.2)],east=[B,plan(825.5,368)]
 for(let i=0;i<8;i++)for(let j=0;j<5;j++){
  const c=(s,t)=>{const p=lerp(lerp(west[0],west[1],s),lerp(east[0],east[1],s),t);return at(p,h(p)+.013)}
  o.face([c(i/8,j/5),c((i+1)/8,j/5),c((i+1)/8,(j+1)/5),c(i/8,(j+1)/5)],(i*5+j*3)%4?0x71777e:0x6b7178,22)
 }
 // 円盤室との境の黒い壁の売場側。点の標章は映像2411秒の左端に写る。
 {
  const p=plan(795,389),t=bearing(p,plan(777,341)),y=h(plan(780,350))
  o.print(step(p,4.78,.1,t),step(p,6.38,.1,t),y+.7,1.6,1808,1669,222,220)
 }
 const label=(p,q,y,hh,j)=>orders.push([j,[at(p,y),at(q,y),at(q,y+hh),at(p,y+hh)]])
 // 陳列窓。白い箱を黒い壁の前へ張り出し、右端は長い壁との入隅に付く。
 {
  const t=bearing(A,B),f=(x,z)=>step(A,x,z,t),y=h(f(4.6,.9)),z1=.92,z0=.2,l=2.3,r=5.72,a=3.42,b=5.52,lo=y+.28,hi=y+2.55,top=y+3.36
  const wall=(x,X,v,V)=>o.panel(f(x,z1),f(X,z1),v,V,white,22)
  wall(l,a,1.94,top);wall(b,r,1.94,top);wall(a,b,1.94,lo);wall(a,b,hi,top)
  o.panel(f(l,.1),f(l,z1),1.94,top,white,22);o.face([f(l,.1),f(r,.1),f(r,z1),f(l,z1)].map(p=>at(p,top)),0xdedfdc,22)
  o.block(f(l,.55),f(r,.55),.4)
  const lit=0xd2d3cf
  o.panel(f(a,z0),f(b,z0),lo,hi,lit,5)
  for(const x of [a,b])o.panel(f(x,z0),f(x,z1),lo,hi,0xc6c8c5,5)
  for(const [v,c]of [[lo,0xc2c4c1],[hi,0xd9dad8]])o.face([f(a,z0),f(b,z0),f(b,z1),f(a,z1)].map(p=>at(p,v)),c,5)
  for(const [x,X]of [[a,(a+b)/2-.004],[(a+b)/2+.004,b]])o.panel(f(x,z1-.02),f(X,z1-.02),lo,hi,0xc7d3d6,9)
  o.bar(f(a,z1-.02),f(b,z1-.02),.02,hi+.32,hi+.325,0xb5b7b5,22)
  const X=v=>a+(b-a)*v,Y=v=>lo+(hi-lo)*v,shelf=(u,v,s)=>o.box(f(X((u+v)/2),z0+.1),(v-u)*2.1,.19,Y(s)-.02,Y(s),0xeeefec,22,t)
  shelf(.41,.63,.57);shelf(.41,.64,.475);shelf(.41,.85,.39);shelf(.53,.97,.27);shelf(.31,.62,.19)
  const put=(u,z=0)=>f(X(u),z0+.1+z)
  // 旅客機と船、器と杯。衣服は形だけを置き、布の絵柄は収録しない。
  const j=put(.47)
  o.rod(at(step(j,-.13,0,t),Y(.57)+.13),at(step(j,.13,.02,t),Y(.57)+.19),.018,0xe9ecee,22,8)
  for(const s of [-1,1])o.face([at(step(j,.03,0,t),Y(.57)+.16),at(step(j,-.04,0,t),Y(.57)+.145),at(step(j,-.09,.1*s,t),Y(.57)+.15)],0x9fa9ae,22)
  o.face([at(step(j,-.09,0,t),Y(.57)+.14),at(step(j,-.14,0,t),Y(.57)+.135),at(step(j,-.15,0,t),Y(.57)+.21)],0x7c8b95,22)
  o.cyl(put(.5),.02,Y(.475),Y(.475)+.05,0x9a8468,22,7);o.turn(put(.5),[[Y(.475)+.05,.036],[Y(.475)+.08,.01]],0x866a4b,22,9)
  for(const u of [.66,.72])o.turn(put(u),[[Y(.39),.03],[Y(.39)+.12,.036]],0xbfe0dc,9,10,false)
  for(const [u,c]of [[.67,0x9a6c3e],[.8,0x6d5137]])o.turn(put(u),[[Y(.27),.035],[Y(.27)+.05,.062],[Y(.27)+.075,.068]],c,22,12)
  o.box(put(.58,-.05),.09,.012,Y(.27),Y(.27)+.12,0x6fae4a,22,t)
  o.box(f(X(.665),z0+.016),.36,.012,Y(.62),Y(.77),0xf3f4f2,22,t)
  const hull=(u,b0,b1,w,c)=>o.box(f(X(u),z0+.4),w,.13,Y(0)+b0,Y(0)+b1,c,22,t)
  hull(.72,.04,.09,.86,0xa92f2b);hull(.72,.09,.15,.88,0x20252b);hull(.72,.15,.165,.84,0x2d5f9e);hull(.89,.165,.25,.09,0xe8eae8);hull(.9,.25,.29,.03,0x2d5f9e)
  const m=f(X(.17),z0+.34),body=[[.34,.27],[.6,.25],[1.0,.2],[1.25,.17],[1.5,.2],[1.66,.13],[1.7,.055],[1.8,.05]]
  o.rod(at(m,lo),at(m,lo+.4),.014,0xb9bdbc,22,5)
  for(let i=1;i<body.length;i++){
   const [v,d]=body[i-1],[V,e]=body[i],oval=(r,y)=>Array.from({length:12},(_,k)=>at(step(m,r*Math.cos(k*Math.PI/6),r*.55*Math.sin(k*Math.PI/6),t),lo+y))
   const P=oval(d,v),Q=oval(e,V)
   for(let k=0;k<12;k++)o.face([P[k],P[(k+1)%12],Q[(k+1)%12],Q[k]],i>5?0xe5e6e2:[0xa3ad7f,0x9aa678,0xadb488][k%3],22)
  }
 }
 // 階段側の長い壁。左から文字、棚3連、傘、価格表、会計台。
 const t=bearing(B,D),f=(x,z=0)=>step(B,x,z,t),y=h(f(3,.3)),W=1.35,tall=2.42
 const goods=[0xf2f1ec,0x24262b,0xe6dfcf,0xb8a888,0xeceae3,0x33363c,0xd9cdb2,0x8b8c84]
 const next=dice(8080)
 for(let i=0;i<3;i++){
  const c=1.05+W*(i+.5),s=x=>c+x
  for(const x of [-W/2,W/2])for(const z of [.14,.54])o.box(f(s(x),z),.032,.032,y-.06,y+tall,0xf4f5f2,22,t)
  for(const z of [.14,.54])for(const v of [0,tall-.03])o.box(f(c,z),W,.03,y+v,y+v+.03,0xf4f5f2,22,t)
  for(const x of [-W/2,W/2])o.box(f(s(x),.34),.03,.4,y+tall-.03,y+tall,0xf4f5f2,22,t)
  o.panel(f(s(-W/2),.13),f(s(W/2),.13),y+.44,y+1.93,0xd9d8d2,22)
  o.box(f(c,.35),W-.04,.4,y+1.93,y+1.945,0xc3dcd9,9,t)
  o.panel(f(s(-W/2+.03),.138),f(s(W/2-.03),.138),y+1.78,y+1.9,0xd8bd6d,22)
  // 帽子、手提げ、額、だるまの段。
  for(let j=0;j<4;j++){
   const p=f(s((j-1.5)*.31),.36),b=y+1.945,k=(i*4+j)%5
   if(k===0||k===3){o.cyl(p,.15,b,b+.018,goods[(i+j*3)%8],22,12);o.turn(p,[[b+.018,.1],[b+.1,.095],[b+.13,.05]],goods[(i+j*3)%8],22,12)}
   else if(k===1){o.box(p,.25,.07,b,b+.27,0xe6dfcf,22,t);for(const e of [-1,1])o.rod(at(step(p,.07*e,0,t),b+.27),at(step(p,.03*e,0,t),b+.38),.008,0xd7ccb4,22,4)}
   else if(k===2)o.box(p,.27,.025,b,b+.33,j%2?0x2e3a4a:0xc9c4b8,22,t)
   else for(const [e,q]of [[-.08,0xb8322b],[.08,0x3a5f9c]])o.turn(step(p,e,0,t),[[b,.045],[b+.05,.07],[b+.1,.055],[b+.12,.02]],q,22,9)
  }
  for(let v=0;v<4;v++){
   const b=y+[1.42,1.05,.72,.46][v]
   if(v>0)o.box(f(c,.35),W-.04,.4,b-.045,b-.03,0xc3dcd9,9,t)
   for(let j=0;j<7;j++){
    const p=f(s((j-3)*.178),.24+.05*next()),tone=goods[Math.floor(next()*8)],d=[.32,.24,.2,.15][v]*(.86+.2*next())
    o.box(p,.142,.05,b,b+d,v===3?[0xb98f5c,0x2d3036,0xdedad0][j%3]:tone,22,t)
    if(v<3){
     const l=step(p,-.082,.034,t),r=step(p,.082,.034,t)
     o.panel(l,r,b-.012,b+d+.05,0xc9d6d7,9);o.panel(l,r,b+d+.05,b+d+.064,0xe8e8e3,22)
     o.rod(at(step(p,0,.05,t),b+d+.07),at(step(p,0,-.1,t),b+d+.08),.005,0x8f9495,22,3)
     if((j+v*2+i)%5===0)o.print(step(p,-.045,.038,t),step(p,.045,.038,t),b+d*.35,.09,1808,1669,222,220)
    }
   }
  }
  // 下段。奥の2連は白い引出し、手前の1連は床置きの籠。
  if(i<2){o.box(f(c,.35),W-.03,.42,y-.05,y+.4,0xf0f0ec,22,t);o.box(f(c,.563),.004,.006,y,y+.4,0xaab0b0,22,t)}
  else for(let j=0;j<4;j++)o.box(f(s((j-1.5)*.31),.36),.27,.32,y,y+.2+.06*next(),[0xb4342c,0x7fb8cf,0x2b2d32,0xc9a067][j],22,t)
  for(const x of [-.36,.3]){o.cyl(f(s(x),.52),.045,y+tall-.13,y+tall-.05,0xf6f7f4,22,8);o.cyl(f(s(x),.52),.036,y+tall-.137,y+tall-.13,0xfffaf0,5,8)}
 }
 o.block(f(1.1,.32),f(5.05,.32),.24)
 // 壁に掛けた白い傘、価格表、紙袋。価格表の文字は写真から判読できず、白い板だけを置く。
 {
  const p=f(5.42,.12),b=y+3.02,rim=Array.from({length:8},(_,k)=>at(step(p,.4*Math.cos(k*Math.PI/4+.3),.09+.03*(k%2),t),b+.4*Math.sin(k*Math.PI/4+.3)))
  const peak=at(step(p,0,.3,t),b)
  rim.forEach((q,k)=>o.face([q,rim[(k+1)%8],peak],k%2?0xdad8d2:0xeceae4,22))
  o.rod(peak,at(step(p,0,.38,t),b),.01,0x55585a,22,5);o.rod(at(f(5.42,.1),b+.62),rim[1],.008,0x8f9495,22,4)
  o.box(f(6.5,.13),1.42,.03,y+2.2,y+3.06,0xb9bcba,22,t);o.box(f(6.5,.15),1.39,.012,y+2.215,y+3.045,0xf8f8f5,22,t)
  o.box(f(6.5,.12),1.75,.02,y+1.02,y+2.12,0xf0f0ec,22,t)
  for(const x of [6,6.38,6.76]){
   const e=f(x,.21)
   o.box(e,.26,.09,y+1.55,y+1.89,0xf6f5f1,22,t)
   for(const s of [-.05,.05])o.rod(at(step(e,s,.02,t),y+1.89),at(step(e,s*.4,.02,t),y+2.04),.006,0x4c4f52,22,4)
   o.print(step(e,-.06,.047,t),step(e,.06,.047,t),y+1.66,.12,1808,1669,222,220)
  }
 }
 // 会計台。端末2台と受け皿。
 {
  const z=1.36,l=5.15,r=8.15,c=(l+r)/2,v=h(f(c,z))
  o.box(f(c,z),r-l,.58,v-.12,v+1,0xf3f3ef,22,t,true);o.box(f(c,z),r-l+.02,.6,v+1,v+1.03,0xe3e4e0,22,t)
  for(const x of [5.95,7.35]){
   const e=f(x,z-.04)
   o.box(e,.34,.28,v+1.03,v+1.09,0x2a2c2f,22,t)
   o.face([step(e,-.17,-.02,t),step(e,.17,-.02,t),step(e,.17,.1,t),step(e,-.17,.1,t)].map((q,i)=>at(q,v+(i<2?1.38:1.12))),0x202225,22)
   o.box(step(e,.42,.1,t),.1,.17,v+1.03,v+1.09,0xdfe1de,22,t);o.box(step(e,-.36,.12,t),.22,.15,v+1.03,v+1.045,0x3d4a59,22,t)
  }
 }
 // 開口の脇の来店案内。見出しは館外と共通、本文は館内版が判読できないため空ける。
 {
  const p=f(8.3,4.78),a=t+Math.PI/2,b=h(p),q=(x,z)=>step(p,x,z,a)
  o.box(p,.66,.02,b+.26,b+1.54,0x2a2b2e,22,a);o.box(q(0,.014),.62,.012,b+.28,b+1.52,0xf7f7f4,22,a)
  o.box(p,.5,.32,b,b+.03,0x2a2b2e,22,a,true);o.box(p,.05,.05,b,b+.3,0x2a2b2e,22,a)
  label(q(-.3,.022),q(.3,.022),b+1.09,.42,10)
 }
 // 壁の三行。映像2411秒と記録69-4。隣の二次元コードは読み取れないため収録しない。
 for(const [j,x,w,v,d]of [[0,.4,.15,1.52,.6],[1,.4,.46,1.34,.115],[2,.35,.34,1.24,.055]])
  orders.words.push([j,[at(f(x-w/2,.104),y+v),at(f(x+w/2,.104),y+v),at(f(x+w/2,.104),y+v+d),at(f(x-w/2,.104),y+v+d)]])
}
// 既存の文字版にない確認済みの4行と、会期写真1533・1539で読めた題2つ。近づいた時だけ小さな版を作り、解放時に破棄する。
const lines=[[0,0,128,512],[128,0,512,128],[128,128,512,96],[0,512,640,112],[128,224,360,288],[488,224,152,288]]
export function japanWords(light,words){
 const p=[],v=[],index=[]
 for(const [j,corners]of words){
  const [x,y,w,d]=lines[j],base=p.length/3
  for(const [i,c]of corners.entries()){p.push(...c);v.push((x+(i===1||i===2?w:0))/640,1-(y+(i<2?d:0))/640)}
  index.push(base,base+1,base+2,base+2,base+3,base)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(v,2))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 const tex=new T.Texture(),m=new T.ShaderMaterial({
  uniforms:{...light.uniforms,jpWords:{value:tex}},side:T.FrontSide,vertexShader:vert,
  fragmentShader:varying+air+`
   uniform sampler2D jpWords;
   uniform float captureFloor;
   void main(){
    vec4 t=texture2D(jpWords,U);
    if(P.y<captureFloor||t.a<.41)discard;
    gl_FragColor=vec4(haze(t.rgb,P),1.);
   }`})
 const mesh=new T.Mesh(g,m)
 mesh.name='E10 館内の追加表示';mesh.userData.group=46
 m.addEventListener('dispose',()=>tex.dispose())
 let ready=false
 mesh.onBeforeRender=()=>{
  if(ready)return
  const canvas=document.createElement('canvas'),c=pen(canvas.getContext('2d'),letters)
  canvas.width=canvas.height=640
  const put=(s,x,y,px,w,tone,font)=>{
   c.save();c.font=`700 ${px}px ${font}`;c.fillStyle=tone;c.textAlign='center';c.textBaseline='middle'
   c.translate(x,y);if(w)c.scale(w/c.measureText(s).width,1);c.fillText(s,0,0);c.restore()
  }
  const jp='"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
  for(const [i,s]of [...'ものもの'].entries())put(s,64,64+i*128,116,0,'#1c1d20',jp)
  put('ALGAL',384,68,122,500,'#1c1d20','Arial,sans-serif');put('By MATSURI',384,178,80,490,'#1c1d20','Arial,sans-serif')
  // 縦書き。右の列から置き、読点は右上、小さい「っ」は右上寄り、化学式の2は小さく右下へ寄せる。
  const tall=(list,right,top,px,gap,pitch,tone)=>list.forEach((t,i)=>{
   let y=top
   for(const s of t){
    const e=s==='、'?[.58,-.56]:s==='っ'?[.08,-.08]:s==='2'?[.36,-.22]:[0,0],k=s==='2'?.55:1
    put(s,right-px/2-i*gap+e[0]*px,y+pitch*k/2+e[1]*px,px*k,0,tone,jp);y+=pitch*k
   }
  })
  tall(['生ごみが、','水になって','熱になって','電気になって','CO2になって','養分になって'],486,225,46,60,43.5,'#f4f2f6')
  tall(['ごみは、','いのちの','はじまりだ'],632,226,44,50,46,'#e9ebea')
  put('Japan pavilion',320,570,96,620,'#bfe6c0','Arial,sans-serif')
  tex.image=canvas;tex.anisotropy=4;tex.needsUpdate=true;ready=true
 }
 return mesh
}
function factory(o,data,orders){
 workshop(o)
 for(const [l,u]of lineView?[[286.6,lineView[0]],[lineView[1],321.6]]:[[286.6,321.6]])pebbles(o,ringPath(27,l,u),.36,h,10,8101+l)
 pebbles(o,ringPath(14.68,266,316,2.4),.3,h,9,9007)
 // ギャラリー6台。ガラスケース、底板、棚、灯具を別に持たせる。
 for(const [i,[x,z,d]]of data.factory.entries()){
  const p=plan(x,z),a=d*rad,v=h(p),w=i>3?3.28:2.57,high=i%2?2.194:2.38
  o.box(p,w,.97,v-.33,v+.36,0x171619,0,a,true)
  // 竣工時の張り出す天板、手前の額縁、接地部の細い台輪。
  for(const s of [-1,1]){
   o.box(step(p,s*(w*.5-.088),-.408,a),.051,.041,v+.21,v+high,0x191b1e,3,a)
   o.box(step(p,s*(w*.5+.008),0,a),.02,1.04,v+.19,v+.244,0x151618,3,a)
  }
  o.box(step(p,0,.063,a),w+.375,1.311,v+high+.104,v+high+.142,0x141516,22,a)
  o.box(step(p,0,.45,a),w+.118,.103,v+high+.139,v+high+.164,0x35363a,22,a)
  o.box(step(p,0,.501,a),w-.128,.014,v+.051,v+.076,0xf5ecdb,5,a)
  if(i===2)o.panel(step(p,-w/2,-.45,a),step(p,w/2,-.45,a),v+.35,v+high,glass,9)
  else o.box(step(p,0,-.45,a),w,.11,v+.35,v+high,0x1f1f24,0,a)
  o.box(p,w,.94,v+.36,v+high,glass,9,a)
  for(const x of [-.5,.5])o.box(step(p,x*w,0,a),.042,.955,v+.34,v+high,black,0,a)
  collection(o,p,a,v,i)
  o.box(p,w,1,v+high,v+high+.114,black,0,a)
  o.box(step(p,0,.111,a),w*.8,.18,v+high-.018,v+high,0xe5f1fd,5,a)
 }
 const p=plan(748,385),y=h(p)
 o.block(p,p,3.1)
 o.cyl(p,3.1,y-.41,y+.704,black,0,60)
 o.cyl(p,3.064,y+.704,y+.715,0xd6d6ce,13,108)
 for(let k=1;k<6;k++){
  const r=.51*k
  o.turn(p,[[y+.714,r],[y+.718,r+.009]],0x9f9d9a,0,48,false)
 }
 o.cyl(p,3.12,7.64,7.94,black,0,54)
 o.cyl(p,2.91,7.625,7.637,0x8e8780,0,54)
 o.box(step(p,1.525,0,-.47),3.16,.121,7.462,7.625,iron,3,-.47)
 for(let j=0;j<108;j++){
  const q=step(p,.018+j*.0278,0,-.47)
  o.cyl(q,.008,7.419,7.466,black,3,3)
  // 108口それぞれの直下だけに水滴を通す。開始時刻と位相は映像の近似。
  const l=step(q,0,-.004,-.47),r=step(q,0,.004,-.47)
  o.face([at(l,y+.722),at(r,y+.722),at(r,7.424),at(l,7.424)],0xd2d2d7,25,j)
 }
 shop(o,orders)
}
function leaf(o,p,y,c,r,a){
 const q=step(p,r,0,a),m=step(p,r*.49,r*.21,a),n=step(p,r*.49,-r*.19,a)
 o.face([at(p,y),at(m,y+r*.52),at(q,y+r*.32),at(n,y+r*.36)],c,2)
}
function pot(o,p,y,r){
 o.block(p,p,r*.82)
 o.turn(p,[[y,.55*r],[y+.94*r,.81*r],[y+r,.83*r]],0x484740,2,10)
 o.cyl(p,r*.74,y+1.001*r,y+1.026*r,0x28251b,0,9)
 for(let j=0;j<5;j++){
  const a=2.4*j,q=step(p,r*(.46+o.random()*.76),0,a),v=y+r*(2.5+o.random()*2.97)
  o.rod(at(p,y+r*.95),at(q,v),.015,0x665031,2,4)
  for(let i=0;i<22;i++){
   const s=.47+.54*o.random(),m=lerp(p,q,s),b=(y+r)*(1-s)+v*s
   leaf(o,m,b,[0x416331,0x749049,0x859944,0x37552f][i%4],r*(.24+.48*o.random()),i*2.4)
  }
 }
}
function signs(o){
 // 一般入口の低い木壁。原面3656・3658の外側に印字を載せる。
 {
  const f=(x,d)=>step([343.858,100.437],x,d,.675)
  o.print(f(-.426,.012),f(.426,.012),.559,1.183,1799,1666,240,315)
  for(const x of [-.54,.57]){
   o.rod(at(f(x,.005),2.039),at(f(x,.252),2.11),.019,iron)
   o.rod(at(f(x,.252),2.11),at(f(x,.21),1.988),.055,black)
  }
  // 低い面を広く見せ、角張った暗灰色の割栗石で板端を包む。
  o.face([f(-1.6,.01),f(1.31,.01),f(1.323,.84),f(-1.66,.97)].map(q=>at(q,.049)),0x625e57,27)
  const colors=[0x696766,0x878681,0x777a78,0x444646,0xa5a297,0xc1bbae,0x555451,0x63686b,0x808580]
  for(let j=0;j<10;j++)for(let i=0;i<30;i++){
   const x=-1.57+2.893*(i+.83*o.random())/30
   const p=f(x,.037+(.92-.11*i/30)*(j+.94*o.random())/10)
   const sz=.051+.057*o.random()
   o.rock(p,.043+.017*Math.sin(j*.69+i*1.18),sz,colors[(i*7+j*5+j*i)%9])
  }
 }

 // 一般入口の進行右手に縦型3面。会期映像 783、785.5、789、792、795、799 秒。
 for(const u of [158.98,162.98,166.98]){
  const p=polar(48.72,u),a=(u+194)*rad,y=.045+.776*Math.max(0,(u-165)/25)
  const q=(x,z)=>step(p,x,z,a)
  o.box(p,.872,.267,y,y+1.928,0x323033,0,a,true)
  o.box(q(0,.142),.657,.035,y+.717,y+1.823,0x1e1d23,3,a)
  o.print(q(-.305,.164),q(.305,.164),y+.734,1.076,6,1034,328,620)
  o.box(p,.818,.577,y+.009,y+.049,0x242425,3,a)
 }
 const plant=polar(38.82,-5.4),d=84.6*rad
 o.box(plant,2.56,.093,2.066,5.647,0xc28c63,1,d,true)
 o.print(step(plant,1.1,-.055,d),step(plant,-1.1,-.055,d),2.838,1.35,1792,0,256,178)
 // 入口の向きは平面図の各開口。表示のうち距離が読めたのは設計写真の一面。
 for(const a of [0,141,253]){
  const p=polar(38.86,a+6.3),d=(a+96.3)*rad
  o.box(p,3.18,.102,2.08,4.876,0xbd8a60,1,d,true)
  if(a===253)o.print(step(p,1.05,-.058,d),step(p,-1.05,-.058,d),2.73,1.65,0,0,640,512)
  for(let i=0;i<2;i++)pot(o,polar(39.5+i*.22,a+8.6+i),2.085,.48-i*.1)
  o.box(polar(39.47,a+11.6),2.78,.59,2.085,2.516,0xce9e6b,1,d,true)
 }
 for(const [p,y,r]of [[polar(53.26,229.6),.823,.49],[polar(53.27,228.26),.823,.37],[polar(53.24,230.6),.823,.43],[polar(49.66,224.76),.80,.39],[polar(49.59,225.82),.8,.44],[[350.2,104.81],.063,.55],[[351.45,105.82],.062,.48]])pot(o,p,y,r)
}
export function japanExhibits(o,data,orders){
 for(let i=0;i<3;i++){o.section(3+i);entry(o,data.hourglasses[i])}
 o.section(3);plant(o,orders.words)
 for(let k=0;k<data.plant.length;k++){
  const [x,z,w]=data.plant[k],p=plan(x,z),y=h(p),t=[45,-43.4,-30.8,-28.7][k]*rad
  o.block(step(p,-w/4,0,t),step(p,w/4,0,t),w/2)
  o.box(p,w-.16,w-.16,y+.012,y+.03,0x08090b,22,t)
  // 写真1539。奥のガラスの左寄りに白い縦書き。どの画面かは順路の番号からの推定。
  if(k===1){const e=t+Math.PI,f=(x,v)=>at(step(p,x,w/2-.012,e),y+v),l=w/2-.4;orders.words.push([4,[f(l,.44),f(l-.75,.44),f(l-.75,1.04),f(l,1.04)]])}
  for(let i=0;i<4;i++){
   const e=t+i*Math.PI/2,a=step(p,-w/2,w/2,e),b=step(p,w/2,w/2,e)
   o.bar(a,b,.1,y-.05,y+.2,0x232427,22);o.panel(a,b,y+.2,y+1.12,glass,9)
   o.rod(at(a,y+1.12),at(b,y+1.12),.008,0x3a3c40,3,4);o.rod(at(a,y+.2),at(a,y+1.12),.008,0x3a3c40,3,4)
  }
 }
 o.section(4);farm(o,data,orders)
 o.section(5);factory(o,data,orders)
 o.section(6);signs(o)
}
