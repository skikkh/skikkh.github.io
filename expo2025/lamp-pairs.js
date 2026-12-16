// 左右同時の点灯区間は客席・リングの両方向で決める。赤の走光や暗転は含めない。
// 光源の基準点は u=-.27m。14列のうち柱で分かれる列も、一列ずつ対応を取る。
export const fullWater=[
  [54.4,100.8],[515.6,520.2],[522.6,524.8],[545.8,547],[547.8,548.6],[550.4,551],
  [586.8,596.6],[618.4,618.6],[619.6,620],[621,621.4],[622.4,622.8],[964.8,965.6],
  [1081.8,1082.6],[1083,1083.2],[1083.6,1084.2],[1212,1215],[1264.4,1303.8]
]
export function together(t){
  for(let i=0;i<fullWater.length;i++){
    if(t<fullWater[i][0])break
    if(t<=fullWater[i][1])return true
  }
  return false
}
export function partners(nozzles){
  const mirror=new Uint16Array(nozzles.length)
  for(let start=0,end;start<nozzles.length;start=end){
    end=start+1
    while(end<nozzles.length&&nozzles[end].row===nozzles[start].row)end++
    for(let i=start;i<end;i++){
      const j=start+end-1-i
      if(Math.abs(nozzles[i].u+nozzles[j].u+.54)>.002)throw Error('水中灯の列配置')
      mirror[i]=j
    }
  }
  return mirror
}
function match(a,p,q,blink){
  const x=Math.max(a[p],a[p+1],a[p+2]),y=Math.max(a[q],a[q+1],a[q+2])
  // 差が小さいときは平均。片側に遮蔽のある対は信号の残る側を優先する。
  const k=.5+.5*Math.min(1,Math.max(-1,(x-y)/68))
  for(let c=0;c<(blink?4:3);c++)a[p+c]=a[q+c]=Math.round(k*a[p+c]+(1-k)*a[q+c])
}
export function waterPairs(nozzles,mirror){
  // 両側とも欠測の場合に使う、段と左右位置の近い対。計算は公演の読み込み時に一度だけ。
  const set=[]
  for(let i=0;i<mirror.length;i++){
    if(i>mirror[i])continue
    const a=nozzles[i],dist=b=>(a.u-b.u)**2+(a.v-b.v)**2
    const near=nozzles.map((b,k)=>k).filter(k=>k!==i&&k!==mirror[i]&&k<=mirror[k])
      .sort((j,k)=>dist(nozzles[j])-dist(nozzles[k])).slice(0,12).map(k=>4*k)
    set.push({p:4*i,q:4*mirror[i],near})
  }
  const pending=new Uint8Array(set.length)
  return (t,core,emit)=>{
    if(!together(t))return
    let n=0
    for(let i=0;i<set.length;i++){
      const {p,q}=set[i]
      if(p!==q){
        match(core,p,q,true)
        if(emit)match(emit,p,q,true)
      }
      if(Math.max(core[p],core[p+1],core[p+2])<99)pending[n++]=i
    }
    // 全灯の区間だけ両側の欠測を補う。補間した光源は次の補間には使わない。
    for(let j=0;j<n;j++){
      const {p,q,near}=set[pending[j]]
      let r=0,g=0,b=0,phase=0,count=0
      for(let k=0;k<near.length&&count<4;k++){
        const h=near[k]
        if(Math.max(core[h],core[h+1],core[h+2])<119)continue
        r+=core[h];g+=core[h+1];b+=core[h+2];phase+=core[h+3];count++
      }
      if(count){
        const factor=Math.min(1/count,114/Math.max(r,g,b))
        core[p]=core[q]=Math.round(factor*r)
        core[p+1]=core[q+1]=Math.round(factor*g)
        core[p+2]=core[q+2]=Math.round(factor*b)
        core[p+3]=core[q+3]=Math.round(phase/count)
      }
    }
  }
}
