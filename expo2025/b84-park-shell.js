// SUNTORY PARK CAFE の殻。閉じた正面と水辺側の硝子の絵を外し、奥行きのある窓・外へ開いた戸・壁・天井へ替える。
// 外すのは高さ3.03m以下の店の面と、描き足し済みの戸の框・窓足元の塞ぎ板・持帰りの札だけ。庇・二階・右隣の店・貼り紙の枠と卓は触らない。
import * as T from './lib/three.module.min.js'
import {K,M,circle} from './b84-park-kit.js'
import {BOX,COUNTER,DECK,DOORS,FLOOR as F,HEAD,MURAL,MURAL_LONG,PASS,PASS_LONG,ROUND,ROUND_R,SIDE,SLAB,SQUARE,SQUARE_H,TEAL,TEAL_LONG,TEAL_TOP,TURF,WIDE,toLocal} from './b84-park-plan.js'
const {abs,max,min,PI}=Math
// 焼き込みの貼り紙のうち、会期の姿として残す範囲 [a0,a1,y0,y1]。
const SHEETS=[[6.11,6.984,.19,2.252],[7.134,7.98,1.041,2.21],[13.139,14.005,.933,2.312],[15.996,16.811,.194,2.26]]
const all=(t,f)=>f(t[0])&&f(t[1])&&f(t[2])
const pane=t=>all(t,q=>abs(q[2])<.02&&q[1]<3.04)||all(t,q=>abs(q[0])<.07&&q[1]<3.04&&q[2]<SIDE+.02)
// 描き足し済みの部材のうち、戸の縦框・横框、持帰りの札、窓の足元の板。
const added=t=>DOORS.some(([x])=>all(t,([a,y,q])=>a>x-.005&&a<x+1.835&&y>.01&&y<2.3385&&q>-.1345&&q<.0095))
 ||all(t,([a,y,q])=>a>6.03&&a<14.1&&y>.12&&y<1&&q>-.0165&&q<-.0125)
function trim(poly,axis,at,side){
 const out=[]
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],m=(a[axis]-at)*side,n=(b[axis]-at)*side;if(m>=0)out.push(a);if(m>=0!==n>=0){const t=m/(m-n);out.push(a.map((v,k)=>v+(b[k]-v)*t))}}
 return out
}
export function openFront(meshes){
 const out={wall:0,door:0,sheet:0,undo:[],patches:[]},v=new T.Vector3()
 for(const mesh of [...meshes]){
  const front=mesh.userData?.label==='3-84-0',more=mesh.name==='一般施設256',g=mesh.geometry,p=g?.attributes?.position
  if(!front&&!more||!p?.array||g.index&&!g.index.array)continue
  mesh.updateWorldMatrix(true,false)
  const ix=g.index?.array,n=ix?ix.length:p.count,at=i=>{v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);const [a,q]=toLocal(v.x,v.z);return [a,v.y,q]}
  const names=Object.keys(g.attributes),keep=names.map(()=>[]),old=[]
  for(let i=0;i<n;i+=3){
   const id=ix?[ix[i],ix[i+1],ix[i+2]]:[i,i+1,i+2];if(id[0]===id[1]&&id[1]===id[2])continue
   const t=id.map(at);if(!(front?pane(t):added(t)))continue
   if(front&&all(t,q=>abs(q[2])<.02))for(const [a0,a1,y0,y1] of SHEETS){
    let poly=t.map((q,k)=>[q[0],q[1],+(k===0),+(k===1),+(k===2)])
    for(const [axis,line,side] of [[0,a0,1],[0,a1,-1],[1,y0,1],[1,y1,-1]]){poly=trim(poly,axis,line,side);if(poly.length<3)break}
    if(poly.length<3)continue
    for(let e=2;e<poly.length;e++)for(const q of [poly[0],poly[e-1],poly[e]])names.forEach((name,a)=>{
     const src=g.attributes[name],flat=name==='venue'||name==='onShell'
     for(let k=0;k<src.itemSize;k++){const w=id.map(j=>src.getComponent(j,k));keep[a].push(flat?w[0]:w[0]*q[2]+w[1]*q[3]+w[2]*q[4])}
    })
    out.sheet++
   }
   if(ix){old.push([i,id]);ix[i+1]=ix[i+2]=ix[i]}
   else{old.push([i,[1,2].map(j=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)])]);for(const j of [1,2])p.setXYZ(i+j,p.getX(i),p.getY(i),p.getZ(i))}
   out[front?'wall':'door']++
  }
  if(!old.length)continue
  if(ix)g.index.needsUpdate=true;else p.needsUpdate=true
  out.undo.push(()=>{for(const [i,q] of old)if(ix){ix[i]=q[0];ix[i+1]=q[1];ix[i+2]=q[2]}else q.forEach((w,j)=>p.setXYZ(i+j+1,...w));if(ix)g.index.needsUpdate=true;else p.needsUpdate=true})
  if(!keep[0].length)continue
  const rest=new T.BufferGeometry()
  names.forEach((name,a)=>{
   const src=g.attributes[name],attr=new T.BufferAttribute(new src.array.constructor(keep[a].length),src.itemSize,src.normalized)
   for(let i=0;i<attr.count;i++)for(let k=0;k<src.itemSize;k++)attr.setComponent(i,k,keep[a][i*src.itemSize+k])
   rest.setAttribute(name,attr)
  })
  const m=new T.Mesh(rest,mesh.material);m.name='B84-0 残す貼り紙';m.userData={group:mesh.userData.group,shared:true}
  mesh.updateMatrix();mesh.matrix.decompose(m.position,m.quaternion,m.scale);m.onBeforeRender=mesh.onBeforeRender
  out.patches.push(m)
 }
 out.close=()=>{for(const f of out.undo.reverse())f();out.undo=[]}
 return out
}

// 正面と水辺側の方立の位置。
const RUN=[[0,DOORS[0][0],4],[DOORS[0][0]+1.83,DOORS[1][0],8],[DOORS[1][0]+1.83,WIDE,4]]
export const POSTS=RUN.flatMap(([a,b,n])=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n))
export const SIDEPOSTS=[0,...Array.from({length:14},(_,k)=>.95+1.0385*k),SIDE]
const iron=M(0x807d79),rim=M(0xc6c1bd),grip=M(0x8d8c8a),dark=M(0x454349)
const LEAF=.885,HINGE=.092
const leaves=()=>DOORS.flatMap(([x,w],i)=>[[x+.051,1,i],[x+w-.051,-1,i]])
// 会場共通の材質で描く屋外の部材。水辺側の窓枠、外へ直角に開いた戸、敷居。
export function frames(A){
 for(const q of SIDEPOSTS)A.box(-.075,.0,-.018,HEAD,max(0,q-.029),min(SIDE,q+.029),iron,{cell:9,skip:'XyY'})
 for(const [y0,y1,o] of [[-.018,.055,.07],[2.291,2.369,.11],[2.93,HEAD,.09]])A.box(-o,.0,y0,y1,0,SIDE,iron,{cell:9,skip:'X'})
 for(const [a,e] of leaves()){
  const at=(d0,d1,y0,y1,t=.021,m=rim)=>A.box(a-t,a+t,y0,y1,-HINGE-d1,-HINGE-d0,m,{cell:9})
  at(0,.094,.026,2.336);at(LEAF-.094,LEAF,.026,2.336);at(.094,LEAF-.094,.026,.204);at(.094,LEAF-.094,2.203,2.336)
  for(const f of [-1,1]){
   const s=a+f*.062;A.tube([s,.84,-HINGE-LEAF+.047],[s,1.46,-HINGE-LEAF+.047],.012,grip,6)
   for(const y of [.90,1.40])A.tube([a,y,-HINGE-LEAF+.047],[s,y,-HINGE-LEAF+.047],.009,grip,5)
  }
  A.box(a-e*.03-.03,a-e*.03+.03,2.245,2.325,-HINGE-.30,-HINGE-.03,dark,{cell:9})
 }
 for(const [x,w] of DOORS)A.box(x,x+w,-.02,F+.003,-.17,.06,grip,{cell:9,skip:'y'})
 // 持帰りの札の板。左からは無地の裏が見える。
 {const a=DOORS[1][0]+DOORS[1][1]-.051;A.box(a+.0215,a+.0255,1.508,2.18,-HINGE-LEAF+.03,-HINGE-LEAF+.823,rim,{cell:9})}
}
// 持帰りの右の戸の外面に付いた札。開いた戸では右を向く。文字は印刷面。
export function takeoutPlate({P,at}){
 const a=DOORS[1][0]+DOORS[1][1]-.051,d0=.03,wide=.793
 P.print(at.takeout,[a+.027,2.18,-HINGE-LEAF+d0],[0,0,wide],[0,-.672,0],[1,0,0],M(0xffffff,0))
 return [a,HINGE+LEAF-d0-wide,HINGE+LEAF-d0]
}
// 窓・欄間・戸の硝子。
export function panes(C,mobile){
 const g=M([.105,.10,.088],1),o={cell:mobile?2.6:1.7}
 for(const [a,b] of [[0,DOORS[0][0]],[DOORS[0][0]+1.83,DOORS[1][0]],[DOORS[1][0]+1.83,WIDE]])C.face(.018,a+.02,b-.02,.05,3.0,-1,g,o)
 for(const [x,w] of DOORS)C.face(.018,x+.02,x+w-.02,2.42,2.98,-1,g,o)
 C.side(-.034,.055,2.291,.02,SIDE-.02,-1,g,o);C.side(-.034,2.369,2.93,.02,SIDE-.02,-1,g,o)
 for(const [a,e] of leaves())C.side(a,.204,2.203,-HINGE-LEAF+.094,-HINGE-.094,e,g,o)
}
// 残した貼り紙の裏。店内からは白い紙に見える。
export function sheetBacks(B){for(const [a0,a1,y0,y1] of SHEETS)B.face(.009,a0,a1,y0,y1,1,M(0xe9e8e3),{cell:9})}
// 店内を描かない距離でだけ、戸口を塞いで見せる暗い板。
export function backing(B){for(const [x,w] of DOORS)B.face(.10,x,x+w,F,2.40,-1,M([.040,.040,.036]),{cell:9})}

const mint=M(0xb4cec6),sky=M(0xa3cad6),pale=M(0xcfd6d0),white=M(0xe8e8e3),alu=M(0xbdbbb7),steel=M(0xb9bab8,K.steel),zinc=M(0xa9acab,K.steel),black=M(0x222326),beam=M(0x77797a)
// 奥の開口を抜いた壁。line に沿う [v0,v1] を y0..y1 で張り、holes を除く。向きは客席側。
export function wallRun(B,line,v0,v1,y0,y1,holes,m,cell){
 const cut=[v0,v1,...holes.flatMap(h=>[h[0],h[1]])].filter(v=>v>=v0&&v<=v1).sort((a,b)=>a-b)
 B.at(...line.o,line.t,b=>{
  for(let i=1;i<cut.length;i++){const a=cut[i-1],c=cut[i];if(c-a<.005)continue
   let y=y0;for(const h of holes.filter(h=>h[0]<=a+.001&&h[1]>=c-.001).sort((p,q)=>p[2]-q[2])){if(h[2]>y+.005)b.face(0,a,c,y,h[2],-1,m,{cell});y=max(y,h[3])}
   if(y<y1-.005)b.face(0,a,c,y,y1,-1,m,{cell})}
 })
}
export function shell(B,mobile){
 const cell=mobile?1.5:.75,fine={cell}
 // 磨いた土間を全体へ敷き、その上に人工芝を重ねる。
 B.slab(SLAB,null,F,M(0x9f9b93,K.slab),undefined,cell)
 B.slab(TURF,F-.002,F+.014,M(0x6c7c30,K.turf),M(0x434f1e),cell)
 // 正面と水辺側。窓の上の下り壁、方立の内側、足元の框。
 const inner=(a0,a1,y0,y1,q0,q1,m=alu)=>B.box(a0,a1,y0,y1,q0,q1,m,{cell:3,skip:q1===SIDE?'xzZ':a0===0?'x':a1===19.86?'zX':'z'})
 B.face(.075,.05,19.86,HEAD-.02,DECK,1,pale,fine);B.side(.03,HEAD-.02,DECK,.05,SIDE,1,pale,fine)
 for(const a of POSTS)inner(max(.02,a-.029),min(19.9,a+.029),F,HEAD-.02,.024,.078)
 for(const [a,b] of RUN)inner(a+.029,b-.029,F,.128,.024,.072)
 inner(.05,19.86,2.339,2.417,.024,.075);inner(.05,19.86,2.94,HEAD,.024,.09)
 for(const q of SIDEPOSTS.slice(1,-1))inner(0,.075,F,HEAD-.02,q-.029,q+.029)
 for(const [y0,y1,o] of [[F,.10,.06],[2.291,2.369,.075],[2.93,HEAD,.085]])inner(0,o,y0,y1,.05,SIDE)
 // 左の奥の壁と、その見返し。右隣のセブンとの境。
 B.side(.30,F,DECK,SIDE,21.6,1,mint,fine);B.face(SIDE,.0,.30,F+.014,DECK,-1,mint,fine);B.side(19.86,F,DECK,.05,10.80,-1,M(0xaacdc8),fine)
 // 階段の仕切りと奥の線。調理場の二つの開口を抜く。
 B.at(...MURAL.o,MURAL.t,b=>b.face(0,0,MURAL_LONG,F,DECK,-1,sky,fine))
 wallRun(B,PASS,0,PASS_LONG,F,DECK,COUNTER.open.map(([a,b])=>[a,b,.88,2.27]),sky,cell)
 // 柱。水辺側と正面は丸柱、店の中は白い角柱。
 const seg=mobile?12:20
 for(const [i,[a,q]] of ROUND.entries())B.lathe([a,F,q],[[ROUND_R,0],[ROUND_R,1.3],[ROUND_R,2.5],[ROUND_R,DECK-F]],i===2?M(0xc3d2bd):M(0xd3d1cb),seg)
 for(const [a,q] of SQUARE)B.at(a,q,PASS.t,b=>{b.box(-SQUARE_H,SQUARE_H,F,DECK,-SQUARE_H,SQUARE_H,M(0xdedcd6),{cell:mobile?1.8:.9,skip:'yY'});b.box(-SQUARE_H-.008,SQUARE_H+.008,F,F+.08,-SQUARE_H-.008,SQUARE_H+.008,M(0xb5b3ae),{cell:3})})
 // 水色の波板の箱。前は持帰りの上の帯と奥の壁、裏は客席側の壁。中は見せない。
 const wave=M(0x57a2bd,K.wave),lid=M(0x4d8ea6),[x0,x1,front]=BOX
 B.at(...TEAL.o,TEAL.t,b=>{b.face(0,1.56,TEAL_LONG,F,TEAL_TOP,1,wave,fine);b.face(0,0,1.56,1.96,TEAL_TOP,1,wave,fine);b.face(0,0,1.56,F,.86,1,wave,fine)})
 B.side(x0,F,TEAL_TOP,front,5.74,-1,wave,fine);B.side(x0,1.96,TEAL_TOP,5.74,6.67,-1,wave,fine);B.side(x0,F,.86,5.74,6.67,-1,wave,fine)
 B.slab([[x0,front],[x1,front],[18.62,11.27],[6.67+12.46,11.67],[x0,6.67]],null,TEAL_TOP,lid)
}
// 天井。黒ずんだ波板のデッキ、梁、保温材で包んだ風道、白い灯りの列、裸電球。
export const BULBS=(()=>{const out=[];let s=7;const r=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296
 for(const [a0,a1,q0,q1,nx,ny] of [[1.5,12.2,1.6,8.4,7,5],[1.6,10.6,9.6,16.6,6,5],[2.0,8.4,17.8,22.6,4,4],[11.0,15.6,9.6,13.4,3,3]])for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  const a=a0+(a1-a0)*(i+.5+.5*(j%2)-.25)/nx+(r()-.5)*.35,q=q0+(q1-q0)*(j+.5)/ny+(r()-.5)*.35,y=2.46+.34*r()
  const v=PASS.of(a,q),w=MURAL.of(a,q),t=TEAL.of(a,q);if(v[1]>-.5||w[1]>-.5||a>12.5&&t[1]<.5||Math.hypot(a-7,q-6.3)<1.2||Math.hypot(a-3.2,q-3.9)<1.2)continue
  out.push([a,y,q])}
 return out})()
export function ceiling(B,mobile){
 birds(B)
 const n=mobile?6:12
 B.roof([[.03,.075],[19.86,.075],[19.86,10.80],[6.9,26.9],[.30,21.6],[.30,SIDE],[.03,SIDE]],DECK,M(0x6d7070,K.deck),mobile?2.4:1.2)
 // 梁。柱の列を a・q の向きに結ぶ。
 const girder=(a0,a1,q0,q1)=>{const along=a1-a0>q1-q0,y=DECK-.34
  if(along){B.box(a0,a1,y,y+.018,q0,q1,beam,{cell:2});B.box(a0,a1,y,DECK,(q0+q1)/2-.008,(q0+q1)/2+.008,beam,{cell:2,skip:'yY'})}
  else{B.box(a0,a1,y,y+.018,q0,q1,beam,{cell:2});B.box((a0+a1)/2-.008,(a0+a1)/2+.008,y,DECK,q0,q1,beam,{cell:2,skip:'yY'})}}
 girder(.31,19.8,5.68,5.92);girder(.31,12.5,15.28,15.52);girder(9.78,10.02,.4,22.9);girder(.31,16.5,10.6,10.8);girder(4.58,4.82,.4,24.8)
 // 幅広の保温材の風道。皺で面が波打つため、断面を少しずつ変える。
 const foil=M(0xb9bdbc,K.foil),wrap=(a0,a1,q,w,y,h)=>{
  const k=mobile?6:Math.ceil((a1-a0)/.5),ring=(i)=>{const a=a0+(a1-a0)*i/k,e=.03*Math.sin(a*3.1+q),f=.025*Math.sin(a*4.7+q*2);return [[a,y+e,q-w/2-f],[a,y+h,q-w/2+f],[a,y+h,q+w/2+e],[a,y-e*.6,q+w/2+f]]}
  for(let i=0;i<k;i++){const p=ring(i),r=ring(i+1),u=a0+(a1-a0)*i/k,v=a0+(a1-a0)*(i+1)/k
   B.quad([p[0],r[0],r[3],p[3]],[0,-1,0],[[u,q],[v,q],[v,q+w],[u,q+w]],foil);B.quad([p[0],r[0],r[1],p[1]],[0,0,-1],[[u,0],[v,0],[v,h],[u,h]],foil);B.quad([p[3],r[3],r[2],p[2]],[0,0,1],[[u,0],[v,0],[v,h],[u,h]],foil)}
  for(const [i,e] of [[0,-1],[k,1]]){const p=ring(i);B.quad(p,[e,0,0],[[0,0],[0,h],[w,h],[w,0]],foil)}}
 for(const [a0,a1,q,w,y,h] of [[1.0,9.2,17.35,1.05,3.02,.34],[.9,9.0,13.55,.95,3.06,.30],[1.2,11.8,9.45,1.0,3.04,.32],[10.4,18.4,3.05,.85,3.08,.30],[.8,9.3,3.35,.9,3.08,.30],[1.8,7.6,20.4,.8,3.06,.28]])wrap(a0,a1,q,w,y,h)
 // 細い保温管と亜鉛の丸風道。
 const pipe=(p,r,m=foil)=>B.path(p,r,m,n)
 pipe([[5.45,3.0,1.2],[5.45,3.0,22.4]],.085);pipe([[5.75,3.03,6.2],[5.75,3.03,21.6]],.07);pipe([[1.1,3.0,14.55],[5.45,3.0,14.55]],.10);pipe([[5.75,3.05,7.75],[12.1,3.05,7.75]],.09);pipe([[10.6,3.02,1.3],[10.6,3.02,16.2]],.08)
 pipe([[1.0,3.2,11.6],[4.0,3.2,11.6],[4.5,3.32,12.1],[4.5,3.32,12.9]],.15,zinc);pipe([[7.2,3.22,18.8],[8.8,3.22,18.8],[9.2,3.30,18.4]],.17,zinc);pipe([[12.4,3.2,1.6],[18.6,3.2,1.6]],.15,zinc);pipe([[8.1,3.2,.9],[8.1,3.2,5.3]],.14,zinc)
 // 天井へ吊った空調の白い四角い口。
 for(const [a,q] of [[3.0,18.75],[7.4,15.9],[2.9,7.6],[8.5,11.7],[13.6,2.2],[17.3,2.3],[12.6,12.2],[6.9,22.0]]){
  B.box(a-.42,a+.42,2.99,3.24,q-.42,q+.42,beam,{cell:2,skip:'y'});B.box(a-.475,a+.475,2.945,2.99,q-.475,q+.475,white,{cell:2})
  B.flat(a-.25,a+.25,q-.25,q+.25,2.940,-1,M(0xb4b5b1),{cell:2})
  for(const e of [-1,1]){B.flat(a-.30,a+.30,q+e*.36-.03,q+e*.36+.03,2.940,-1,M(0x6b6d6d),{cell:2});B.flat(a+e*.36-.03,a+e*.36+.03,q-.30,q+.30,2.940,-1,M(0x6b6d6d),{cell:2})}
 }
 // 灯りの筋。白い細い棒と、三つずつの短い筒。
 const rail=M(0xd9d9d5),can=M(0xe4e3de),lens=M([1,.86,.62],K.glow,1.7)
 const rows=[[2.2,'q',1.0,13.6],[7.0,'q',1.4,22.0],[3.4,'q',14.6,22.2],[1.3,'a',1.6,12.0],[8.1,'a',1.4,11.9],[12.3,'a',1.2,14.2],[16.2,'a',1.3,11.4],[19.6,'a',1.2,8.8],[4.9,'a',12.9,19.5],[1.05,'a',12.9,19.5]]
 for(const [c,axis,from,to] of rows){
  const at=(s,y,o=0)=>axis==='a'?[s,y,c+o]:[c+o,y,s]
  B.tube(at(from,2.80),at(to,2.80),.014,rail,mobile?3:4)
  for(let s=from+.4;s<to;s+=mobile?3.2:1.6){B.tube(at(s,2.81),at(s,DECK),.004,black,3)
   if(!mobile||Math.round(s*10)%2===0)for(const e of [-.17,.17]){const p=at(s+e,2.755),d=[(e>0?.05:-.05),-.13,.05];B.tube(p,[p[0]+d[0],p[1]+d[1],p[2]+d[2]],.036,can,mobile?6:9);B.lathe([p[0]+d[0],p[1]+d[1]-.002,p[2]+d[2]],[[.001,0],[.031,.001]],lens,mobile?6:9)}}
 }
 // 裸電球。長さの違う黒い線で下げる。
 const bulb=M([1,.70,.34],K.glow,2.1),neck=M(0xf0ede6)
 for(const [i,[a,y,q]] of BULBS.entries()){
  if(mobile&&i%5===4)continue
  B.tube([a,y+.12,q],[a,DECK,q],.0035,black,3);B.lathe([a,y,q],[[.021,.055],[.023,.12],[.008,.135]],neck,mobile?5:8)
  B.lathe([a,y,q],[[.002,-.055],[.028,-.042],[.041,-.008],[.036,.024],[.021,.056]],bulb,mobile?6:9)
 }
}
// 天井から下げた鳥形の板。写真で白・緑・黒が混じって見える。
const BIRDS=[[2.9,15.9,.4,0],[4.5,17.6,2.1,1],[3.6,13.1,1.2,1],[5.9,15.0,.2,2],[7.3,17.3,2.8,0],[4.2,19.6,1.0,2],[8.3,14.2,.6,1],[6.6,12.3,2.4,0],[2.2,18.6,1.7,1],[9.4,17.0,.1,2]]
const SHAPE=[[-.20,-.035],[-.11,-.005],[-.045,.005],[-.075,.13],[.005,.155],[.055,.055],[.13,.04],[.175,.015],[.125,-.015],[.05,-.055],[-.05,-.05],[-.13,-.03]]
export function birds(B){for(const [i,[a,q,t,c]] of BIRDS.entries())B.at(a,q,t,b=>{
 const y=2.78-.05*(i%3),m=M([0xe9e8e1,0x39572f,0x25272a][c]),f=T.ShapeUtils.triangulateShape(SHAPE.map(p=>new T.Vector2(...p)),[])
 for(const e of [-1,1]){const k=SHAPE.map(([x,h])=>b.v([x*1.1,y+h*1.1,e*.004],[0,0,e],[x,h],m));for(const r of f)b.tri(k[r[0]],k[r[1]],k[r[2]])}
 b.tube([0,y+.06,0],[0,DECK,0],.002,black,3)})}
export const LAMPS=[
 ...[[2.4,1.7],[2.2,4.6],[2.2,8.2],[2.4,11.8],[2.5,16.0],[2.6,19.4],[5.6,2.2],[6.4,4.9],[5.6,8.0],[5.9,12.0],[6.1,16.2],[6.2,20.0],[9.4,2.6],[9.3,6.2],[9.6,9.8],[9.8,14.2],[8.4,18.0],[5.6,23.2],[11.9,6.2],[12.4,10.6],[13.4,1.7],[16.4,1.9],[18.8,1.9],[16.2,4.4]].map(([a,q])=>[a,2.62,q,.44,.385,.31,2.0]),
 // 調理場と給水の壁。
 ...[[3.4,1.2],[6.9,1.2]].map(([v,z])=>{const [a,q]=PASS.at(v,z);return [a,2.55,q,.50,.485,.45,1.8]})
]
export const DAYLIGHT=[
 ...[1.6,4.6,7.6,10.6,13.4].map(q=>[-.35,1.65,q,2.3,.52]),...[1.8,5.1,8.2,11.4,15.0,18.0].map(a=>[a,1.75,-.35,2.1,.40])
]
