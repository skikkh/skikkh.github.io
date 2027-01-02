// FOH棟の両脇をふさぐ人工芝の築山、柄入りの塀、広場側の芝の擁壁と敷地柵。
// 331-3・331-4・334-1・334-2・312-0・312-1・313-0。塀の支柱は左右同じ角度に並ぶ。
import {at,centre,half,inside,mound,rings,yardAngle} from './arena-back-plan.js'
import {sheetAreas} from './arena-back-print.js'
import {slopeBox} from './ext-arena-cover.js'
const rad=Math.PI/180
// 3m幅6枚と無地の1枚。隣の支柱までの角度は2.45°。
export const posts=[9.95,12.4,14.85,17.3,19.75,22.2,24.65,26.35].map(a=>a*rad)
const turf=[.48,.55,.245]
const turfHex=turf.reduce((n,v)=>n<<8|Math.round(v*255),0)
const white=0xe6e8e4,frame=0x25272b,wire=0x33363b,mesh=0x17191c
// 半径rの円が、ゲート前の舗装の縁と交わる位置。
export function outer(r,side=1){
  let a=.2,b=.72
  for(let i=0;i<34;i++){
    const m=(a+b)/2
    if(inside(...at(r,side*m))>0)a=m;else b=m
  }
  return a
}
// 頂部の緩い面が、ゲートへ下りる斜面と交わる角度。
function ridge(r,end,side){
  let a=0,b=end
  const top=mound(0,centre-r)
  for(let i=0;i<34;i++){
    const m=(a+b)/2
    if(mound(...at(r,side*m))<top-1e-6)b=m;else a=m
  }
  return a
}
export function earth(kit){
  const lift=.014
  const point=(r,a)=>{const [u,v]=at(r,a);return [u,Math.max(lift,mound(u,v)+lift),v]}
  // 建物の正面から脇へ同じ半径の列を通し、腰壁の際で段差を作らない。
  const rows=[];for(let r=rings.path;r<63.2;r+=.96)rows.push(r)
  rows.push(63.13)
  kit.sheet('turf',rows.map(r=>{
    const e=Math.asin(half/r),row=[]
    for(let i=0;i<=16;i++)row.push(point(r,e*(i/8-1)))
    return row
  }),turfHex)
  const far=[...rows];for(const r of [64.2,65.4,66.6,67.8,69,70,71.1,rings.crest,73,74,74.8,rings.turf-.01])far.push(r)
  for(const side of [-1,1]){
    // 頂部とゲート側の斜面は一本の稜線で折れる（施設紹介No.27の空撮）。頂点を分けて角を残す。
    const upper=[],slope=[]
    for(const r of far){
      const start=Math.asin(half/r),end=outer(r,side),k=ridge(r,end,side),a=[],b=[]
      for(let i=0;i<=14;i++)a.push(point(r,side*(start+(k-start)*i/14)))
      for(let i=0;i<=5;i++)b.push(point(r,side*(k+(end-k)*i/5)))
      upper.push(a);slope.push(b)
    }
    kit.sheet('turf',upper,turfHex);kit.sheet('turf',slope.slice(1),turfHex)
    const tip=slope[1],from=slope[0][0]
    kit.fan('turf',from,tip,turfHex)
    // 裾の小さな縁。斜面は上の面が裾まで続く。
    const edge=[...upper.at(-1),...slope.at(-1).slice(1)],out=(rings.turf+.05)/rings.turf
    const high=edge.map(p=>[...p]),low=edge.map(([u,,v])=>[u*out,-.02,centre+(v-centre)*out])
    kit.sheet('turf',[high,low],turfHex)
    if(side<0){const a=-9.92*rad,[u,v]=at(74.27,a);slopeBox(kit,[u,v],mound(u,v)+.06,[Math.sin(a),-Math.cos(a)])}
  }
}
export function screen(kit,near){
  const y=(r,a)=>mound(...at(r,a)),height=2.02,[x,z,X,Z]=sheetAreas.panel
  for(const side of [-1,1]){
    for(let i=0;i<posts.length;i++){
      const a=side*posts[i],[u,v]=at(rings.fence,a),b=y(rings.fence,a)
      kit.pipe('paint',[u,b-.05,v],[u,b+height+.03,v],.03,frame,near?8:5)
      if(near){
        // 広場側だけに下りる控え。312-1の斜線。
        const [p,q]=at(rings.fence+1.28,a)
        kit.pipe('paint',[u,b+height-.06,v],[p,y(rings.fence+1.28,a)+.02,q],.014,wire,5)
      }
      if(i===posts.length-1)continue
      const c=side*posts[i+1],gap=.052/rings.fence*side
      const [l,m]=at(rings.fence,a+gap),[r,s]=at(rings.fence,c-gap),d=y(rings.fence,c)
      const low=[b+.055,d+.055],top=[b+height,d+height]
      // 3m幅のシートは競技面側と広場側の両面に正像で印刷。端の1枚は無地。
      const printed=i<posts.length-2
      for(const face of [-1,1]){
        const n=[Math.sin((a+c)/2)*.006*face,Math.cos((a+c)/2)*-.006*face]
        const P=(e,f,h)=>[e+n[0],h,f+n[1]],left=[P(l,m,low[0]),P(l,m,top[0])],right=[P(r,s,low[1]),P(r,s,top[1])]
        // faceが正の側は広場から見た面。見る側の左から右へ柄を進める。
        const flip=(face>0)===(side>0),A=flip?right:left,B=flip?left:right
        if(printed)kit.quad('print',A[0],B[0],B[1],A[1],0xffffff,[[x,Z],[X,Z],[X,z],[x,z]])
        else kit.quad('paint',A[0],B[0],B[1],A[1],white)
      }
      kit.pipe('paint',[u,b+height+.012,v],[...at(rings.fence,c)].reduce((o,e,j)=>j?[...o,d+height+.012,e]:[e],[]),.014,frame,5)
      kit.pipe('paint',[u,b+.035,v],[...at(rings.fence,c)].reduce((o,e,j)=>j?[...o,d+.035,e]:[e],[]),.021,frame,5)
      if(near)for(const [e,f,g]of [[l,m,low[0]],[r,s,low[1]]])for(let j=0;j<6;j++){
        // シート端の締め金具。331-3で支柱に沿う小さな点の並び。
        const h=g+.14+j*.335
        kit.box('paint',e-.014,e+.014,h-.012,h+.012,f-.014,f+.014,frame)
      }
    }
  }
}
// 高さ1.2m、支柱は約2m間隔の黒いメッシュ柵。312-0・313-0で続く範囲だけを作る。
export function yardFence(kit,near){
  const step=1.985/rings.yard,n=Math.floor(yardAngle/step)
  for(let i=-n;i<=n;i++){
    const a=i*step,[u,v]=at(rings.yard,a)
    kit.pipe('paint',[u,-.02,v],[u,1.22,v],.03,mesh,near?8:5)
    if(near)kit.box('paint',u-.045,u+.045,1.145,1.185,v-.045,v+.045,mesh)
    if(i===n)continue
    const [p,q]=at(rings.yard,a+step),w=1.985
    kit.quad('net',[u,.05,v],[p,.05,q],[p,1.19,q],[u,1.19,v],mesh,[[0,.05],[w,.05],[w,1.19],[0,1.19]])
  }
}
