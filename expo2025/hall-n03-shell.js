// D101の外殻。南の2面と折返しの窓・戸を開け、土間・壁・天井・梁・風道・照明レールを作る。
// 外階段、庇、上階、隣の区画の壁は残す。窓割りと高さは南立面図（戸2.33m、欄間上端2.98m）、色と換気口は会期前の外観写真。
import {drop,fromWorld,fromLocal,sash,leafDoor,names} from './market-west-visit-deck.js'
import {punch} from './hall-n03-kit.js'
import {F,CEIL,RAIL,HEAD,room as outline,gates,posts} from './hall-n03-plan.js'
import {Q} from './hall-n03-light.js'
const TAUPE=0x8d837b,DARK=0x292a2f,BLACK=0x1d1d20,STEEL=0x77797a
const A={t:-21.43,l:-18.6,r:-9.6},MID={t:-27.01,l:-36.5,r:-18.75},C={s:-18.65,l:-26.93,r:-21.5}
export function openFront(meshes){
  const block=meshes.find(m=>m.userData?.label===names.block),baked=meshes.find(m=>m.name===names.baked),near=(a,b)=>Math.abs(a-b)<.06
  return {
    // 東の入口の面は1階分だけの三角形。中央と折返しは2階まで一続きなので、窓の範囲だけを抜く。
    front:drop(block,fromWorld,(a,b)=>near(a[2],A.t)&&near(b[2],A.t)&&a[0]>-18.75&&b[0]<-9.5&&b[1]<4.65),
    cut:punch(block,[{k:2,v:MID.t,x0:MID.l,x1:MID.r,y0:-.1,y1:HEAD},{k:0,v:C.s,x0:C.l,x1:C.r,y0:-.1,y1:HEAD}]),
    // 店先を平面へ焼き込んだ絵のうち、東の入口の1階の分。
    baked:drop(baked,fromLocal,(a,b)=>a[0]>-18.75&&b[0]<-9.6&&b[1]<3.4&&b[2]<-21.2)
  }
}
// 隣棟の組立が後から足す、旧い窓割りの方立。戸の位置が違うため、自分の間口の1階の分だけ外す。
export const trim=meshes=>drop(meshes.find(m=>m.name==='西市場 隣棟の外廊下の手すりと外壁'),fromWorld,(a,b)=>a[0]>-18.72&&b[0]<-9.56&&a[2]>-21.78&&b[2]<-21.34&&b[1]<3.42)

export function shell(ext,B,glass,mobile){
  const opt={top:HEAD-F,rail:RAIL-F,sill:.11,out:.08,back:.06,col:TAUPE},[g1,g2,g3]=gates
  sash(ext,glass,[A.l,A.t],[A.r,A.t],F,[0,.75,1.65,g1.l-A.l,(g1.l+g1.r)/2-A.l,g1.r-A.l,(g2.l+g2.r)/2-A.l,g2.r-A.l,7.12,8.02,A.r-A.l],{...opt,gates:[[g1.l-A.l,g1.r-A.l],[g2.l-A.l,g2.r-A.l]]})
  const marks=[0];for(let k=16;k>=1;k--)marks.push(g3.l-k*.895-MID.l);marks.push(g3.l-MID.l,g3.m-MID.l,g3.r-MID.l,MID.r-MID.l)
  sash(ext,glass,[MID.l,MID.t],[MID.r,MID.t],F,marks,{...opt,gates:[[g3.l-MID.l,g3.r-MID.l]]})
  sash(ext,glass,[C.s,C.l],[C.s,C.r],F,[0,1,2,3,4,5,6].map(i=>i*(C.r-C.l)/6),opt)
  for(const g of gates){
    for(const [x,k] of [[g.l+.04,1],[g.r-.04,-1]])leafDoor(ext,glass,[x,g.t-.05],-Math.PI/2,.86,F+.015,RAIL-.05,TAUPE)
    ext.box(g.m,g.t-.02,-.01,F+.004,g.r-g.l,.24,0x9a9b9b)
  }
  // 足元の立上り。戸口は切る。
  for(const [l,r,t] of [[A.l,g1.l,A.t],[g2.r,A.r,A.t],[MID.l,g3.l,MID.t],[g3.r,MID.r,MID.t]])ext.box((l+r)/2,t-.03,-.03,F+.09,r-l,.10,DARK)
  ext.box(C.s+.03,(C.l+C.r)/2,-.03,F+.09,.10,C.r-C.l,DARK)
  // 東の入口の上の折板と黒い換気口、中央の窓の上の換気口。角の柱形。
  ext.folded([-18.62,A.t],[-9.57,A.t],HEAD+.05,4.6);ext.box((A.l+A.r)/2,A.t-.02,HEAD,HEAD+.06,9.05,.13,DARK)
  for(const [l,r,t,n] of [[-17.85,-10.45,A.t-.02,4],[-27.8,-18.95,MID.t-.01,5]]){
    ext.box((l+r)/2,t-.04,3.09,3.72,r-l,.05,0x17181b)
    for(let i=0;i<=n;i++)ext.box(l+(r-l)*i/n,t-.08,3.07,3.74,.05,.12,0x2a2b30)
    for(let i=0;i<7;i++)ext.quad([l,3.12+i*.084,t-.13],[r,3.12+i*.084,t-.13],[r,3.18+i*.084,t-.07],[l,3.18+i*.084,t-.07],0x3b3c42)
  }
  ext.box(-18.60,-27.0,-.03,HEAD+.02,.20,.16,TAUPE);ext.box(-18.62,-21.47,-.03,HEAD+.02,.10,.10,TAUPE);ext.box(-9.6,-21.45,-.03,HEAD+.05,.10,.12,TAUPE)

  // 土間・天井・壁。窓のある辺は、欄間より上だけを黒い垂れ壁にする。
  B.poly(outline,F,0xb7a88f,Q.floor);B.poly(outline,CEIL,0x8f9394,Q.deck,0,-1)
  outline.forEach((a,i)=>{
    const b=outline[(i+1)%outline.length],glazed=a[1]===b[1]&&(a[1]===A.t||a[1]===MID.t&&a[0]===-36.95)||a[0]===C.s&&b[0]===C.s,lo=glazed?HEAD-.02:F
    const m=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/m*.05,-(b[0]-a[0])/m*.05],k=glazed?1:0
    B.quad([a[0]-n[0]*k,lo,a[1]-n[1]*k],[b[0]-n[0]*k,lo,b[1]-n[1]*k],[b[0]-n[0]*k,CEIL,b[1]-n[1]*k],[a[0]-n[0]*k,CEIL,a[1]-n[1]*k],BLACK,Q.panel,1.82)
  })
  // やまもとと神座のあいだの入り込みの突き当たり。
  B.wall([-55.45,7.44],[-53.2,7.44],F,CEIL,.08,BLACK,Q.panel,1.1)
  // 柱は薄い灰色の角形鋼管。
  for(const [s,t] of posts)B.box(s,t,F,CEIL,.35,.35,0x9b9a94,Q.panel,9,0,15)
  B.box(-18.95,-26.62,F,CEIL,.35,.35,0xb9b8b2,Q.panel,9,0,15)
  // H形鋼の梁。上下のつばと腹。
  const beam=(a,b,h=.42)=>{B.wall(a,b,CEIL-h,CEIL-h+.03,.24,STEEL);B.wall(a,b,CEIL-h+.03,CEIL-.01,.03,0x66686a)}
  for(const [t,l,r] of [[-21.12,-60.2,-9.7],[-15.7,-60.2,-9.7],[-10.28,-60.2,-9.7],[-4.9,-60.2,-9.7],[.55,-60.2,-9.7],[-26.5,-55.6,-18.8]])beam([l,t],[r,t])
  for(const [s,l,r] of [[-55.39,-26,12.2],[-46.3,-31,12.2],[-37.17,-27,9],[-28.02,-26.8,9],[-18.94,-26.8,9]])beam([s,l],[s,r],.50)
  for(let s=-51;s<-10;s+=9.05)B.wall([s,-21],[s,4],CEIL-.2,CEIL-.02,.10,0x6f7173)
  // 銀色の断熱材を巻いた風道。店の上へ枝を出す。
  const duct=(q,r)=>{for(let i=1;i<q.length;i++)B.rod(q[i-1],q[i],r,0xc4c3bd,Q.foil,0,mobile?7:10);for(const [a,b] of [[q[0],q[1]],[q.at(-1),q.at(-2)]]){const m=Math.hypot(...a.map((x,i)=>x-b[i])),e=a.map((x,i)=>x+(x-b[i])/m*.01);B.rod(a,e,r,0x8f8f8b,Q.foil,0,mobile?7:10,.005)}}
  duct([[-54,4.12,3.3],[-11.2,4.12,3.3]],.25);duct([[-53.9,4.14,3.6],[-53.9,4.14,-20]],.25);duct([[-16.2,4.16,2.9],[-16.2,4.16,-15.5]],.22);duct([[-44.6,4.05,-24.8],[-30.5,4.05,-24.8]],.18)
  for(const s of [-50,-44,-37,-33,-28,-23,-13.5])duct([[s,4.12,3.3],[s,4.0,4.5],[s,3.98,7]],.15)
  for(const t of [1.5,-3.6,-8,-13,-17.5])duct([[-53.9,4.14,t],[-55.2,4.0,t],[-58,3.98,t]],.15)
  for(const t of [-3,-7.4,-12])duct([[-16.2,4.16,t],[-14.6,4.0,t],[-12,3.98,t]],.15)
  // 天井を渡る細い配管と、吊りボルト。
  for(const [t,y,r,c] of [[-6.6,4.32,.05,0xb9b6ac],[-7,4.32,.035,0xb9b6ac],[-13.8,4.30,.055,0xc6c1b2],[-18.6,4.33,.045,0xb9b6ac],[-23.4,4.28,.05,0xc6c1b2]])B.rod([-55,y,t],[t<-21?-19:-10,y,t],r,c,0,0,6)
  if(!mobile)for(let s=-52;s<-11;s+=4.5)for(const t of [-6.8,-13.8,-18.6])B.rod([s,4.3,t],[s,CEIL,t],.008,0x8f9193,0,0,3)
  // 吊り下げた空調機。
  for(const [s,t] of [[-42,-7],[-32.5,-7],[-24,-7],[-42,-16.5],[-33,-16.5],[-27.5,-11.5],[-49.5,-1.5],[-24,1.9]]){B.box(s,t,3.92,4.22,1.62,.88,0xc9c5ba);B.box(s,t,3.905,3.92,1.42,.62,0xa39f95,Q.wave,.09,0,32)}
}
// 黒い照明レールと円筒のスポット。a→b の左手側へ向ける。
export function track(B,a,b,step,face,y=3.86,skip=()=>false){
  const m=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(m/step));B.wall(a,b,y,y+.035,.035,0x141416)
  for(let i=0;i<n;i++){const f=(i+.5)/n,s=a[0]+(b[0]-a[0])*f,t=a[1]+(b[1]-a[1])*f;if(skip(s,t))continue;const q=[s+face[0]*.10,y-.24,t+face[1]*.10],o=[s-face[0]*.02,y-.05,t-face[1]*.02];B.rod(o,q,.045,0x18181a,0,0,7);B.rod(q,[q[0]+face[0]*.004,q[1]-.01,q[2]+face[1]*.004],.040,0xfff0d2,Q.glow,1.5,7,.038)}
}
