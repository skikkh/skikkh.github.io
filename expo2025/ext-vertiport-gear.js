// 離着陸場（EXPO Vertiport（エキスポ・バーティポート））の海側に立つ設備。
// 風を測る紅白の塔、気象の観測装置、充電設備と冷却装置、吹き流し、道路ぎわの黒い柱。
// 位置は大阪市の2025年の空中写真（読取誤差0.3m前後）。高さは Car Watch（カーウォッチ）の竣工公開の写真02・18を、
// 空中写真で位置の分かる5点から撮影位置を解いて読んだ（02と18で黒い柱は8.2m、紅白の塔は9.3mと9.45m）。形は写真10〜12・17・18。
// 充電設備の表示の字と、観測装置の会社の印は描かない（字は担当L）。仮の三角の標識、保護の袋、測定用の三脚は作らない。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {part} from './ext-c-one.js'
const E=[.55652887,-.83082827],F=[.83082827,.55652887] // E: 柵に沿って北東、F: 柵から駐機場の側
const TURN=Math.atan2(E[1],E[0]),Y=.045
const red=0xc43a1e,sock=0xb8232a,white=0xe6e7e8,cream=0xdfd8c5,pad=0xc9cac8,rust=0xcf3f1c,black=0x25282c,grey=0x8d9498,zinc=0x9fa5a8,amber=0xd9912c,PAINT='塗り板',SLAB=0xb4b5b1
export function vertiportGear(scene,light){
 const kit=workbench(scene,light,'離着陸場の海側の設備',-626,-730,26,()=>0)
 // 置き場所の中の座標: s は北東、q は駐機場の側、y は高さ。
 const spot=([x,z],a=0)=>{const c=Math.cos(a),k=Math.sin(a),e=[E[0]*c+F[0]*k,E[1]*c+F[1]*k],f=[F[0]*c-E[0]*k,F[1]*c-E[1]*k]
  const at=(s,y,q)=>[x+e[0]*s+f[0]*q,y+Y,z+e[1]*s+f[1]*q],turn=Math.atan2(e[1],e[0])
  return {at,box(s,y,q,w,h,d,color){const p=at(s,y+h/2,q);kit.box(...p,w,h,d,turn,color,color===pad||color===SLAB?'普通':PAINT)},
   pipe(a,b,r,color,n=8){kit.pipe(at(...a),at(...b),r,color,PAINT,n)},
   path(list,r,color,n=6){for(let i=1;i<list.length;i++)kit.pipe(at(...list[i-1]),at(...list[i]),r,color,PAINT,n)},
   // 半径 r0→r1 の筒。中が見える物は裏の面も張る。
   tube(y0,y1,r0,r1,color,n=20,o={}){const {s=0,q=0,inside=false,lid=false}=o,P=[],I=[]
    for(let i=0;i<n;i++){const t=i/n*6.283185307,c=Math.cos(t),k=Math.sin(t);P.push(at(s+r0*c,y0,q+r0*k),at(s+r1*c,y1,q+r1*k))}
    for(let i=0;i<n;i++){const a=2*i,b=a+1,c=2*((i+1)%n),d=c+1;I.push(a,b,c,b,d,c)}
    if(lid){P.push(at(s,y1,q));for(let i=0;i<n;i++)I.push(2*i+1,2*n,2*((i+1)%n)+1)}
    kit.surface(P,I,color,PAINT)
    if(inside)kit.surface(P,I.flatMap((_,i)=>i%3?[]:[I[i],I[i+2],I[i+1]]),color,PAINT)}}}
 const foot=(m,w,d)=>m.box(0,-.03,0,w,.08,d,pad)
 const base=(m,h)=>{ // 赤い円い台座と三角の支え
  m.tube(.05,.075,.21,.21,rust,20,{lid:true});m.tube(.075,h,.1,.075,rust,12)
  for(let i=0;i<4;i++){const t=.785+i*1.5708,c=Math.cos(t),k=Math.sin(t),P=[m.at(.07*c,.07,.07*k),m.at(.19*c,.07,.19*k),m.at(.07*c,h,.07*k)];kit.surface(P,[0,1,2],rust,PAINT);kit.surface(P,[0,2,1],rust,PAINT)}}
 const elbow=(m,s,q)=>{m.pipe([s,.03,q],[s,.24,q],.045,cream);m.pipe([s,.22,q-.03],[s,.24,q+.13],.052,cream)}
 // 紅白の塔。帯の境の高さは写真18から。
 const mast=spot([-634.55,-718.91]),R=y=>.235-.0105*y
 foot(mast,1,1);mast.box(0,.05,0,.62,.03,.62,zinc)
 const bands=[.08,1.18,2.57,3.98,5.36,6.7,7.81,9.45]
 for(let i=1;i<bands.length;i++)mast.tube(bands[i-1],bands[i],R(bands[i-1]),i===7?.1:R(bands[i]),i%2?red:white,18,{lid:i===7})
 mast.box(0,9.12,0,2.27,.09,.09,red)
 for(const a of [-1,1]){
  mast.pipe([a*.78,9.13,0],[a*.13,8.18,0],.026,red,6)
  mast.pipe([a*1.09,9.2,0],[a*1.09,9.62,0],.03,grey,6);mast.pipe([a*1.09,9.62,0],[a*1.09,9.8,0],.055,grey,8)
  // 風車の形の風向風速計。羽根は海の側、尾は駐機場の側。
  mast.pipe([a*1.09,9.86,-.3],[a*1.09,9.86,.24],.035,grey,8);mast.box(a*1.09,9.76,.4,.012,.34,.24,grey)
  for(let i=0;i<4;i++){const t=.4+i*1.5708;mast.pipe([a*1.09,9.86,-.3],[a*1.09+.15*Math.cos(t),9.86+.15*Math.sin(t),-.3],.013,grey,4)}
 }
 mast.box(.2,8.35,0,.16,.5,.12,red)
 // 紅白の細い柱と、銀色の筒の計器
 const thin=spot([-632.05,-723.77]);foot(thin,.95,.95);elbow(thin,.05,-.34)
 kit.surface([thin.at(-.24,.05,-.24),thin.at(.24,.05,-.24),thin.at(.24,.05,.24),thin.at(-.24,.05,.24),thin.at(0,.42,0)],[0,4,1,1,4,2,2,4,3,3,4,0],rust,PAINT)
 const rows=[.3,.63,1,1.42,1.66,2.14,2.48]
 for(let i=1;i<rows.length;i++)thin.tube(rows[i-1],rows[i],.045,.045,i%2?white:red,10,{lid:i===6})
 thin.box(0,1.88,0,.09,.05,.86,grey)
 for(const a of [-1,1]){thin.tube(1.62,1.97,.075,.075,zinc,12,{q:.33*a,lid:true});thin.tube(1.97,2,.095,.095,zinc,12,{q:.33*a,lid:true})}
 thin.box(.06,1.38,0,.1,.2,.16,grey)
 // 見通しと天気を測る装置2台。白い縦長の箱と、上に開く2本の腕。
 for(const [c,a]of [[[-629.22,-727.94],1.5708],[[-626.39,-732.24],0]]){
  const m=spot(c);foot(m,1,1);elbow(m,-.38,-.3)
  const v=spot(c,a),w=(s,y,q)=>[q,y,s];base(v,.34);v.tube(.34,1.42,.055,.055,a?rust:grey,10)
  v.box(.13,.3,0,.2,.86,.42,white);v.box(.13,1.16,0,.17,.03,.36,white);v.box(.235,.32,0,.012,.24,.33,0xd3d6d8) // 箱と下の丸い影の部分
  v.box(.1,1.19,0,.05,.27,.28,white);v.box(.19,1.24,.02,.12,.16,.16,0x7c8f94);v.tube(1.4,1.46,.035,.035,white,8,{s:.19,q:.02,lid:true})
  for(const k of [-1,1]){
   v.path([w(k*.14,1.31,.06),w(k*.3,1.33,.06),w(k*.4,1.42,.06),w(k*.45,1.55,.06),w(k*.42,1.7,.06)],.02,white,8)
   v.pipe(w(k*.5,1.73,.06),w(k*.36,1.68,.06),.032,white,8);v.pipe(w(k*.36,1.68,.06),w(k*.2,1.65,.06),.014,white,6)
   v.pipe(w(k*.12,1.4,.02),w(k*.12,1.56,.02),.006,black,4)
  }}
 // 雲の高さを測る装置。橙の囲いの中に金色の筒。
 const bowl=spot([-623.72,-736.27]);bowl.box(0,-.03,0,1,.1,.62,SLAB);elbow(bowl,-.55,-.05);elbow(bowl,-.47,.1)
 bowl.tube(.07,.36,.14,.14,rust,16);bowl.tube(.33,.6,.34,.34,rust,28,{inside:true});bowl.tube(.36,.56,.15,.15,0xb18a35,18,{inside:true});bowl.tube(.36,.5,.14,.14,rust,16,{lid:true})
 for(let i=0;i<4;i++){const t=.785+i*1.5708,c=Math.cos(t),k=Math.sin(t);bowl.pipe([.13*c,.1,.13*k],[.33*c,.17,.33*k],.012,rust,5);bowl.pipe([.33*c,.1,.33*k],[.33*c,.36,.33*k],.014,rust,5);bowl.pipe([.13*c,.3,.13*k],[.33*c,.18,.33*k],.012,rust,5)}
 // 充電設備（南西）と冷却装置（北東）。正面は駐機場の側。
 const ch=spot([-625.61,-724.24]);ch.box(0,-.03,0,4.5,.18,1.35,SLAB)
 ch.box(-1.25,.15,0,.94,2.02,.78,white);ch.box(-1.25,.15,.392,.93,.12,.006,0xc8cacc);ch.box(-1.23,1.3,.395,.46,.74,.012,0x3a4147);ch.box(-1.23,1.55,.403,.28,.37,.01,0x14171a)
 ch.pipe([-1.33,1.41,.39],[-1.33,1.41,.415],.055,0xd8b32c,14);ch.pipe([-1.33,1.41,.41],[-1.33,1.41,.435],.036,0xb3221f,12)
 for(const [k,s]of [[-1,-1.35],[1,-1.13]]){
  ch.box(s,.88,.42,.15,.32,.08,0x1d2023);ch.pipe([s,1.12,.45],[s,.98,.56],.045,black,8)
  ch.path([[s,1,.55],[s-.02,.7,.6],[s-.06,.4,.64],[s-.2*k-.1,.12,.72],[s-.35,.03,.8]],.024,black,6)
  ch.path([[-1.25+.5*k,1.86,.1],[-1.25+.56*k,1.5,.2],[-1.25+.6*k,.9,.3],[-1.25+.62*k,.4,.45],[-1.25+.5*k,.05,.75]],.02,black,6)
  const cx=-1.25+.42*k,ring=[];for(let i=0;i<=30;i++){const t=i/10*6.2832;ring.push([cx+(.36-.002*i)*Math.cos(t),.03+.0016*i,.92+(.21-.002*i)*Math.sin(t)])}ch.path(ring,.024,black,5)}
 ch.box(.85,.15,0,2,.12,1.08,zinc);ch.box(.85,.27,0,1.98,.92,1.1,cream)
 for(const s of [.2,1.03])ch.box(s,.3,.552,.006,.86,.004,0xa9a698)
 for(const [s,y]of [[.14,.99],[.14,.38],[.52,.99],[.52,.38]])for(let i=0;i<3;i++)ch.box(s,y+i*.035,.552,.1,.012,.006,0x57564f)
 ch.box(.82,.88,.553,.23,.08,.01,0x4a4d4e);ch.box(1.53,.93,.56,.16,.13,.03,cream);ch.box(1.73,.78,.56,.16,.13,.03,cream);ch.box(1.7,1.08,.553,.12,.05,.008,black)
 for(const s of [.12,1.55])for(const q of [-.3,.36])ch.box(s,1.19,q,.06,.17,.06,cream)
 ch.box(.835,1.36,.03,1.5,.06,.86,cream);ch.box(.835,2.12,.03,1.5,.06,.86,cream);ch.box(.835,1.42,-.37,1.46,.7,.05,cream)
 for(const s of [.115,1.555])ch.box(s,1.42,.03,.05,.7,.84,cream)
 ch.box(.835,1.42,.38,1.39,.7,.05,0x4b401f);for(let i=0;i<14;i++)ch.box(.835,1.44+i*.048,.407,1.39,.012,.01,0x6e602f)
 for(const s of [.47,1.2]){ch.tube(2.18,2.28,.3,.28,cream,22,{q:.03,s,inside:true});ch.tube(2.18,2.24,.27,.27,0x2f3231,22,{q:.03,s,lid:true})}
 for(const y of [.98,.58]){ch.pipe([1.85,y,.12],[2.02,y,.12],.022,0xb8b19c,6);ch.box(1.98,y+.02,.12,.12,.05,.05,0xb3221f)}
 const rail=(m,a,b)=>{const P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=(t,y)=>{const [s,q]=P(t);return [s,y,q]};m.path([p(0,0),p(0,.66),p(.03,.76),p(.1,.82),p(.9,.82),p(.97,.76),p(1,.66),p(1,0)],.042,amber,10)}
 rail(ch,[-2.2,1.02],[-.32,1.02]);rail(ch,[.13,1.02],[2.05,1.02]);rail(ch,[2.55,.75],[2.55,-.75])
 // 吹き流し。白い細い柱の上から東へ垂れる。帯は赤から始まる5段。
 const w=spot([-619.02,-737.99]);foot(w,.95,.95)
 w.pipe([0,.05,0],[0,4.2,0],.045,white,10);w.pipe([0,4.2,0],[0,5.1,0],.012,grey,5);w.pipe([0,.05,0],[0,.35,0],.075,zinc,10)
 {const c=[-619.02,-737.99],g=[.866*.985,-.5,.866*.17],a=[-.17,0,.985],b=[-.5*.985,-.866,-.5*.17],n=18,L=t=>[c[0]+g[0]*(.32+t),4.12+Y+g[1]*t,c[1]+g[2]*(.32+t)],r=t=>.3-.066*t
  for(let i=0;i<5;i++){const P=[],I=[];for(const t of [i*.46,i*.46+.46])for(let j=0;j<n;j++){const u=j/n*6.283185307,o=L(t);P.push(o.map((v,k)=>v+r(t)*(a[k]*Math.cos(u)+b[k]*Math.sin(u))))}
   for(let j=0;j<n;j++){const k=(j+1)%n;I.push(j,k,n+j,k,n+k,n+j)}
   kit.surface(P,I,i%2?white:sock,PAINT);kit.surface(P,I.flatMap((_,i)=>i%3?[]:[I[i],I[i+2],I[i+1]]),i%2?white:sock,PAINT)}
  for(const u of [0,2.094,4.189]){const o=L(0);kit.pipe([c[0],4.18+Y,c[1]],o.map((v,k)=>v+r(0)*(a[k]*Math.cos(u)+b[k]*Math.sin(u))),.007,grey,PAINT,4)}}
 // 道路ぎわの黒い柱。上に見張りのカメラ。
 const pole=spot([-634.5,-731.08]);pole.tube(-.1,8.1,.085,.05,black,12,{lid:true});pole.box(0,8.05,.06,.12,.12,.22,black)
 pole.pipe([0,7.2,0],[.28,7.35,.18],.025,black,6);pole.box(.3,7.36,.2,.12,.22,.12,0x4a4e52)
 const item=kit.end();for(const m of item.group.children)if(m.name===PAINT)part(m.material,PAINT)
 return item
}
