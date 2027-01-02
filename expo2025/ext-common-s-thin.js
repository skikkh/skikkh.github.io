// 固まって立つ木の葉の間引き。一覧は幹1本ごとの行なので、株立ちや寄せ植えでは幹の数だけ葉が重なり、実物より濃い塊に見えていた。
// 根拠: 公式VR 28（文明の森の北の木立）、42-2、481、484。実物は葉が外側と上に付き、内側と下は幹と枝が透ける。割合は写真の見え方からの近似。
const STEMS=18,JOINTS=42,REACH=2.4,MOST=.75
// 隣の近さの合計 near と、隣の側の向き (x,z)。
export function crowd(trees){
  const cells=new Map(),key=(i,j)=>i*8192+j,at=v=>Math.floor((v+4096)/REACH)
  for(const t of trees){const k=key(at(t.x),at(t.z));if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t)}
  return t=>{
    let near=0,x=0,z=0
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of cells.get(key(at(t.x)+i,at(t.z)+j))??[]){
      const a=q.x-t.x,b=q.z-t.z,d=Math.hypot(a,b)
      if(q===t||d>=REACH)continue
      const w=1-d/REACH;near+=w;x+=a/(d||1)*w;z+=b/(d||1)*w
    }
    return {near,x,z}
  }
}
export const share=near=>Math.min(MOST,.16*near+.14*near*near)
// 骨格の表の枝先24群のうち、隣の側と下のものから消す。消した群は接続先を自分にする（描画側はその群を出さない）。
// 返すのは群の中心。近景の葉枝を同じ群ごと消すために使う。
export function thin(joints,o,t,{near,x,z}){
  const cut=Math.round(24*share(near))
  if(!cut)return null
  const l=Math.hypot(x,z)||1,tips=[]
  for(let j=STEMS;j<JOINTS;j++){
    const k=o+4*j,p=[joints[k]/1000-32,joints[k+1]/1000-32,joints[k+2]/1000-32],r=Math.hypot(p[0],p[2])||1
    const jitter=(Math.sin(t.x*12.9898+t.z*78.233+j*37.719)*43758.5453%1+1)%1
    tips.push({j,p,score:.75*Math.min(1,l/near)*(p[0]*x+p[2]*z)/(l*r)-1.9*p[1]/t.h+.55*jitter})
  }
  tips.sort((a,b)=>b.score-a.score)
  tips.forEach((q,i)=>{q.cut=i<cut;if(q.cut){const k=o+4*q.j+3;joints[k]=joints[k]&65472|q.j}})
  return tips
}
// 近景の葉枝。1本8値で、始点に最も近い群が消えていれば外す。
export function prune(sprigs,tips){
  let m=0
  for(let k=0;k<sprigs.length;k+=8){
    let best=Infinity,cut=false
    for(const q of tips){const d=(sprigs[k]-q.p[0])**2+(sprigs[k+1]-q.p[1])**2+(sprigs[k+2]-q.p[2])**2;if(d<best){best=d;cut=q.cut}}
    if(cut)continue
    if(m<k)sprigs.copyWithin(m,k,k+8)
    m+=8
  }
  return sprigs.slice(0,m)
}
