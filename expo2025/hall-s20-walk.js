// S20 の通行域。平面図の部屋を約10cmの格子へ塗り、壁・組木・展示・家具の分だけ狭める。
// 高さは目の高さに近い階を選び、階段は段線の間を連続した斜面として返す。
import {at,back,UNIT,F1,F2,RISE,pts,smooth,along,curves,rooms,upFlights,downFlights,upLandings,downLandings,grow,diner} from './hall-s20-plan.js'
import {side} from './hall-s20-kit.js'
import {clusters,seats} from './hall-s20-lower.js'
import {screens} from './hall-s20-upper.js'

const S=5,X0=80,Y0=30,W=350,H=236,BODY=.21/UNIT
const cell=(X,Y)=>{const i=Math.floor((X-X0)/S),j=Math.floor((Y-Y0)/S);return i<0||j<0||i>=W||j>=H?-1:i+j*W}
function paint(poly,fn){
 let top=1e9,low=-1e9;for(const p of poly){top=Math.min(top,p[1]);low=Math.max(low,p[1])}
 for(let j=Math.max(0,Math.floor((top-Y0)/S)-1);j<=Math.min(H-1,Math.ceil((low-Y0)/S));j++){
  const y=Y0+(j+.5)*S,xs=[]
  for(let i=0,k=poly.length-1;i<poly.length;k=i++){const a=poly[i],b=poly[k];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}
  xs.sort((a,b)=>a-b)
  for(let k=0;k+1<xs.length;k+=2)for(let i=Math.max(0,Math.ceil((xs[k]-X0)/S-.5));i<=Math.min(W-1,Math.floor((xs[k+1]-X0)/S-.5));i++)fn(i+j*W)
 }
}
// 塗った範囲の外からの距離（格子数）。
function reach(mask){
 const d=new Float32Array(W*H),R=1.41421
 for(let k=0;k<d.length;k++)d[k]=mask[k]?1e6:0
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=i+j*W;if(!d[k])continue;if(!i||!j||i===W-1||j===H-1){d[k]=1;continue}d[k]=Math.min(d[k],d[k-1]+1,d[k-W]+1,d[k-W-1]+R,d[k-W+1]+R)}
 for(let j=H-2;j>0;j--)for(let i=W-2;i>0;i--){const k=i+j*W;if(d[k])d[k]=Math.min(d[k],d[k+1]+1,d[k+W]+1,d[k+W+1]+R,d[k+W-1]+R)}
 return d
}
function block(mask,X,Y,r){
 const n=Math.ceil(r/S)+1,i0=Math.floor((X-X0)/S),j0=Math.floor((Y-Y0)/S)
 for(let j=Math.max(0,j0-n);j<=Math.min(H-1,j0+n);j++)for(let i=Math.max(0,i0-n);i<=Math.min(W-1,i0+n);i++)if(Math.hypot(X0+(i+.5)*S-X,Y0+(j+.5)*S-Y)<r)mask[i+j*W]=0
}
function line(mask,p,r){for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),n=Math.max(1,Math.ceil(l/4));for(let k=0;k<=n;k++)block(mask,p[i-1][0]+(p[i][0]-p[i-1][0])*k/n,p[i-1][1]+(p[i][1]-p[i-1][1])*k/n,r)}}
const m=v=>v/UNIT+BODY
const offset=(curve,toward,d)=>{const p=smooth(curve,6),n=side(p,toward);return p.map((q,i)=>{const [x,z]=at(...q);return back(x+n[i][0]*d,z+n[i][1]*d)})}
const quads=flights=>flights.flatMap(f=>f.left.slice(1).map((_,i)=>({a:f.left[i],b:f.right[i],c:f.right[i+1],d:f.left[i+1],h:F1+RISE*(f.base+i+1)})))
const signed=(a,b,X,Y)=>{const u=b[0]-a[0],v=b[1]-a[1];return (u*(Y-a[1])-v*(X-a[0]))/Math.hypot(u,v)}
const within=(poly,X,Y)=>{let r=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>Y)!==(b[1]>Y)&&X<a[0]+(Y-a[1])*(b[0]-a[0])/(b[1]-a[1]))r=!r}return r}
export const porch=pts('548,125 578,54 732,126 690,192'),step=pts('838,165 880,99 948,147 896,208')
const inner=pts('548,125 690,192 676,226 534,158'),shopIn=pts('838,165 896,208 878,236 818,192')
// 建物の外形。この内側で床のない所は通さない。
const shell=grow([...curves.westFront,...curves.westDark.slice(1),...pts('533,670 567,706'),...curves.westUpper.slice(1),[1102,889],[1214,881],[1286,1169],...curves.eastHerbs.slice(0,-1).reverse(),...curves.eastStair.slice(0,-2).reverse(),[1690,449],[1756,402],...curves.eastLobby.slice(0,-1).reverse(),[1390,198],...curves.lobbyIn.slice().reverse(),[926,258],[901,211],[833,163],[796,112],[752,170],[727,212],[696,195],[542,123]],8)

// レストラン。扉の開口だけが床でつながる。壁沿いの長椅子、卓、椅子、棚の分を塞ぐ。
const cafeIn=pts('317,134 326,116 394,143 385,161')
function tables(mask){
 const mid=[300,400],near=(c,p)=>smooth(c,4).reduce((a,b)=>Math.hypot(b[0]-p[0],b[1]-p[1])<Math.hypot(a[0]-p[0],a[1]-p[1])?b:a)
 line(mask,offset(diner.west.slice(2),mid,.27),m(.25));line(mask,offset(diner.east.slice(3),mid,.31),m(.29));line(mask,offset(diner.east.slice(0,4),mid,.18),m(.2))
 for(const [list,wall] of [[diner.westTables,diner.west],[diner.eastTables,diner.east]])for(const p of list){
  const q=near(wall,p),l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=.54/UNIT/l;block(mask,...p,m(.34));block(mask,p[0]-(q[0]-p[0])*e,p[1]-(q[1]-p[1])*e,m(.24))
 }
 for(const t of [diner.long,diner.high]){const [a,b]=t.dir,at=(u,v)=>[t.at[0]+a*u-b*v,t.at[1]+b*u+a*v];for(const v of [-6,6])line(mask,[at(-37,v),at(37,v)],m(.3));for(const v of [-1,1])line(mask,[at(-28,v*(t.wide+8)),at(28,v*(t.wide+8))],m(.2))}
 const {from,bay,count}=diner.shelf,f=along(smooth(diner.outer,3)),row=Array.from({length:count+1},(_,i)=>f((from+i*bay)/UNIT).p);line(mask,offset(row,[300,560],.17),m(.2))
 block(mask,...diner.desk,m(.32));const [X,Y]=diner.cart;
 // 奥の仕切り壁は格子1つより薄く、外壁は折れ線より内へふくらむので、壁の線で塞ぐ。
 line(mask,diner.back.slice(0,3),m(.04));line(mask,diner.back.slice(2),m(0));line(mask,smooth(diner.outer.slice(3),6),m(0));line(mask,[[X-4,Y-13],[X+4,Y+13]],m(.24))
}
// 店先で会場側の地図へはみ出す物：開いた扉の板2枚と品書き台2基。
const leaves=[[1.765,1],[3.485,-1]].map(([e,k])=>{const h=[-160.37+.92798*(e+.03*k),63.694+.37261*(e+.03*k)];return [back(...h),back(h[0]+.37261*.95,h[1]-.92798*.95)]})
const apart=(X,Y,[a,b])=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((X-a[0])*u+(Y-a[1])*v)/(u*u+v*v)));return Math.hypot(X-a[0]-u*t,Y-a[1]-v*t)}
const stands=(X,Y)=>Y<150&&(diner.boards.some(b=>Math.hypot(X-b[0],Y-b[1])<m(.2))||leaves.some(l=>apart(X,Y,l)<m(.03)))
export function walkway(){
 let made
 function build(){
  const low=new Uint8Array(W*H),high=new Uint8Array(W*H),stair=new Uint8Array(W*H),up=quads(upFlights),down=quads(downFlights)
  for(const p of [...rooms.lower.slice(1,4),...rooms.lower.slice(5),porch,step,inner,shopIn,diner.room,diner.porch,cafeIn])paint(p,k=>low[k]=1)
  // ホールの出入口2か所は壁の厚みを貫く。
  for(const [a,b] of [[[1046,268],[1112,300]],[[1448,512],[1380,452]]])paint(corridor(a,b,30),k=>low[k]=1)
  for(const p of rooms.upper)paint(p,k=>high[k]=1)
  paint(pts('590,404 684,395 684,440 604,440'),k=>high[k]=1)
  paint(corridor([1470,360],[1500,364],44),k=>high[k]=1);paint(corridor([985,520],[1045,520],32),k=>high[k]=1)
  for(const [list,land,v] of [[up,upLandings,1],[down,downLandings,2]]){
   for(const q of list)paint([q.a,q.b,q.c,q.d],k=>stair[k]=v)
   for(const l of land)paint(l.poly,k=>stair[k]=v)
  }
  // 低い段の下には入れない。頭上2.05m以上ある所だけ1階を残す。
  const under=low.slice()
  for(let k=0;k<low.length;k++)if(stair[k]&&low[k]){const h=height(stair[k],...centre(k));if(h!==null&&h<F1+2.4)under[k]=0}
  const lowReach=low.slice(),highReach=high.slice()
  for(let k=0;k<low.length;k++)if(stair[k]){lowReach[k]=1;highReach[k]=1}
  const a=reach(lowReach),b=reach(highReach),limit=BODY/S+.4
  const L=new Uint8Array(W*H),U=new Uint8Array(W*H),V=new Uint8Array(W*H)
  for(let k=0;k<L.length;k++){L[k]=under[k]&&a[k]>limit?1:0;U[k]=high[k]&&!stair[k]&&b[k]>limit?1:0;V[k]=stair[k]?1:0}
  const rails=flights=>['left','right'].map(n=>flights.flatMap(f=>f[n]))
  for(const p of [...rails(upFlights),...rails(downFlights)]){line(V,p,.13/UNIT+4);line(L,p,.13/UNIT+4);line(U,p.slice(3),.13/UNIT+3)}
  // 1階
  line(L,smooth(curves.waveOut.slice(2),6),m(.42));line(L,smooth(curves.ovalOut,6),m(.42))
  for(const [X,Y] of [[662,268],[640,352]]){const d=[(560-X),(-30)],l=Math.hypot(...d),t=[-d[1]/l*18,d[0]/l*18];line(L,[[X-t[0],Y-t[1]],[X+t[0],Y+t[1]]],m(.3))}
  line(L,pts('1190,762 1200,810 1213,880'),m(.08));block(L,1192,744,m(.24))
  for(const c of clusters)for(const [type,x,y,h,r] of c.items)block(L,c.at[0]+x,c.at[1]+y,m(type==='desk'?.32:type==='floor'?h:r))
  block(L,1418,742,m(.42));block(L,1440,790,m(.3))
  line(L,offset(curves.waveInShop.slice(1,8),[880,360],.25),m(.27));line(L,pts('745,341 769,359'),m(.5))
  line(L,pts('740,508 864,481'),m(.31));line(L,pts('781,603 890,552'),m(.28));line(L,pts('861,495 889,553 928,534'),m(.05))
  for(const s of seats)block(L,...s,m(.18))
  line(L,offset(rail([1380,318],[1400,366]),[1200,400],0),m(.62));block(L,1352,250,m(.24));block(L,1420,430,m(.24));block(L,1362,392,m(.22))
  {const ring=[];for(let i=0;i<=120;i++){const g=i/120*2*Math.PI,x=264*.965*Math.cos(g),y=173.5*.965*Math.sin(g);ring.push([1239+.9516*x+.3073*y,382.5-.3073*x+.9516*y])}for(const p of ring)if(Math.hypot(p[0]-1414,p[1]-482)>34&&Math.hypot(p[0]-1080,p[1]-268)>34)block(L,...p,m(.03))}
  tables(L)
  // 開いた扉の厚み。
  const g=[-154.94,63.85],c=.908837,q=.417151,door=u=>back(g[0]+c*u,g[1]+q*u),far=(p,r)=>[p[0]+r*.423,p[1]-r*.906]
  for(const u of [1.13,2.907,4.69]){const p=door(u);line(L,[p,far(p,40)],m(.03))}
  for(const p of [[833,163],[901,211]])line(L,[p,[p[0]+.63*40,p[1]-.777*40]],m(.03))
  for(const l of leaves)line(L,l,m(.03))
  // 2階
  line(U,smooth(curves.waveOutFront.slice(1),6),m(.42));line(U,smooth(curves.ovalOutUpper,6),m(.42))
  for(const [curve,stands] of screens){line(U,smooth(pts(curve),6),m(.05));for(const p of stands)block(U,...p,m(.25))}
  block(U,1442,632,m(.26));block(U,1360,686,m(.26))
  for(const p of pts('947,420 938,453 1109,596 1150,612 668,262 660,292 655,322 1160,543 1192,545 1224,541 1256,534 1288,526 1319,515 1348,502 1376,486 1402,466'))block(U,...p,m(.25))
  line(U,offset(pts('487,150 466,187 454,217 440,258 430,306 425,370'),[600,300],.3),m(.33))
  line(U,smooth(curves.aura,6),m(.15));line(U,smooth(curves.westDark,6),m(.46));line(U,pts('604,404 604,430'),m(.05));line(U,pts('606,410 630,410'),m(.1))
  line(U,smooth(pts('1622,352 1634,382 1647,415 1657,447'),6),m(.05))
  made={L,U,V,up,down,stair}
 }
 const centre=k=>[X0+(k%W+.5)*S,Y0+(Math.floor(k/W)+.5)*S]
 // 最初の段線の手前の床から最後の段線までを、途切れのない斜面でつなぐ。踊り場は一定。
 // 1段目だけ一気に上げると、歩幅が大きい端末で会場側の段差の上限を超える。
 const climb=(f,i)=>F1+RISE*(f.base+i*f.left.length/(f.left.length-1))
 function height(kind,X,Y){
  const flights=kind===1?upFlights:downFlights,land=kind===1?upLandings:downLandings
  for(const f of flights)for(let i=0;i<f.left.length-1;i++){
   const a=f.left[i],b=f.right[i],c=f.right[i+1],d=f.left[i+1],s=signed(a,b,X,Y),t=signed(d,c,X,Y)
   if(s*t<=0&&within([a,b,c,d],X,Y)){const w=Math.abs(s)/(Math.abs(s)+Math.abs(t)||1);return climb(f,i+w)}
  }
  for(const l of land)if(within(l.poly,X,Y))return F1+RISE*l.base
  let best=null,near=9
  for(const f of flights)for(let i=0;i<f.left.length;i++){const e=Math.abs(signed(f.left[i],f.right[i],X,Y)),mid=[(f.left[i][0]+f.right[i][0])/2,(f.left[i][1]+f.right[i][1])/2];if(e<near&&Math.hypot(mid[0]-X,mid[1]-Y)<60){near=e;best=climb(f,i)}}
  return best
 }
 // 入口とショップの外は、地盤0mから床11cmへゆるく上げる。
 function sill(X,Y){
  const a=within(porch,X,Y)?[porch[0],porch[3]]:within(step,X,Y)?[step[0],step[3]]:within(diner.porch,X,Y)?[diner.porch[0],diner.porch[3]]:null
  return a?F1*(1-Math.min(1,Math.max(0,Math.abs(signed(a[0],a[1],X,Y))*UNIT-.35)/1.1)):F1
 }
 return {
  footprint:(X,Y)=>within(shell,X,Y),
  diner:(X,Y)=>within(diner.room,X,Y),
  floor(x,z,eye){
   if(x<-165.5||x>-126||z<59.5||z>88)return undefined
   const [X,Y]=back(x,z),k=cell(X,Y)
   if(k<0)return undefined
   if(!made)build()
   const foot=Number.isFinite(eye)?eye-1.67:F1
   let value,gap=1.25
   const offer=y=>{const d=Math.abs(y-foot);if(d<gap){gap=d;value=y}}
   if(made.L[k])offer(sill(X,Y))
   if(made.U[k])offer(F2)
   if(made.V[k]){const y=height(made.stair[k],X,Y);if(y!==null)offer(y)}
   if(value!==undefined)return value
   if(foot<3.3&&(within(diner.shell,X,Y)||stands(X,Y)))return false
   // 展示側の範囲より西は、レストランのほかは会場側の地図に任せる。
   if(x<-158.5||X<380)return undefined
   return within(shell,X,Y)||foot>1.2&&foot<8?false:undefined
  }
 }
}
const corridor=(a,b,w)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w,(b[0]-a[0])/l*w];return [[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]]}
const rail=(a,b)=>[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b]
