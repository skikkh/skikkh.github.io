// 対岸24灯の全点灯区間。水中280灯の波とは別に扱う。
export const fullBank=[
  [54.5,54.7],[59.5,60.3],[459.5,463.4],[523.7,526.2],[531.4,538.1],
  [543.3,547.7],[1111.74,1116.2],[1227.7,1228.0],[1245.4,1245.6],[1288,1304.7]
]
export const fullAxes=[[59.5,60.3],[1111.74,1116.2]]
function inside(t,spans){
  for(let i=0;i<spans.length;i++){
    if(t<spans[i][0])return false
    if(t<=spans[i][1])return true
  }
  return false
}
// 強い側の色相を保つ。対の高い方のピークに合わせ、暗い側との平均で減光させない。
function match(a,p,q,blink){
  const hi=Math.max(a[p],a[p+1],a[p+2]),hj=Math.max(a[q],a[q+1],a[q+2])
  const v=31*(a[p]-a[q])+48*(a[p+1]-a[q+1])+21*(a[p+2]-a[q+2])
  const k=v>0||v===0&&hi>=hj?p:q
  const peak=Math.max(hi,hj),gain=peak/Math.max(1,k===p?hi:hj)
  for(let c=0;c<3;c++)a[p+c]=a[q+c]=Math.round(a[k+c]*gain)
  if(blink)a[p+3]=a[q+3]=Math.min(hi,hj)<8&&peak>=8?a[k+3]:Math.max(a[p+3],a[q+3])
}
// bankPeaks の最終段だけ。水煙と共有する転送用テクスチャには書き戻さない。
export const allBanksAt=t=>inside(t,fullBank)
const gaps=[[1112.4,10,255,254,249],[1112.4,11,255,254,249],[1113.8,11,254,247,249],[1116.2,7,5,5,5]]
const tmp=new Uint8Array(4*24)
export function pairBanks(t,rgba,delta){
  if(!allBanksAt(t))return
  for(let i=0;i<24;i++)for(let c=0;c<3;c++){
    const d=3*i+c,p=4*i+c
    tmp[p]=Math.max(0,Math.min(255,Math.round(rgba[p]+255*delta[d])))
  }
  for(let i=0;i<12;i++)match(tmp,4*i,4*(23-i),false)
  // 白い扇で光軸が続くのに点光源の測定だけ0になる3標本。両側同時に補う。
  // 中央は前後の同じ灯の平均。終端の外端は直前の12に光軸の減衰比17.1/40.9を掛ける。
  if(t>1112.2&&t<=1116.2){
    for(const [at,id,r,g,b] of gaps){
      const f=1-5*Math.abs(t-at)
      if(f<=0)continue
      for(const j of [4*id,4*(23-id)]){
        tmp[j]=Math.min(255,tmp[j]+Math.round(f*r))
        tmp[j+1]=Math.min(255,tmp[j+1]+Math.round(f*g))
        tmp[j+2]=Math.min(255,tmp[j+2]+Math.round(f*b))
      }
    }
  }
  for(let i=0;i<24;i++)for(let c=0;c<3;c++){
    const p=4*i+c
    delta[3*i+c]=(tmp[p]-rgba[p])/255
  }
}
// 同じメッシュで全24灯の光軸がある2場面。左右列の実測奥行きの差を残す。
// 長さを含む方向ベクトルを両側の平均にし、光束の色と断面は明るい方に合わせる。
const slot=new Int16Array(24)
export function pairAxes(t,a,count){
  if(!inside(t,fullAxes)||count<24)return
  const origin=a.origin??a.source,end=a.tip,tint=a.tint
  slot.fill(-1)
  let found=0
  for(let i=0;i<count;i++){
    if(Math.abs(origin.getY(i)-.54)>.001)continue
    const x=origin.getX(i),lane=x< -60?-1:x>60?1:0
    const k=3.5+(lane*71.5-x)/1.12,j=Math.round(k)
    if(j<0||j>=8||Math.abs(k-j)>.001)continue
    const id=8*(lane+1)+j
    if(slot[id]>=0)return
    slot[id]=i
    found++
  }
  if(found!==24)return
  for(let k=0;k<12;k++){
    const p=slot[k],q=slot[23-k]
    const x=.5*(end.getX(p)-origin.getX(p)-end.getX(q)+origin.getX(q))
    const y=.5*(end.getY(p)+end.getY(q))
    const z=.5*(end.getZ(p)-origin.getZ(p)+end.getZ(q)-origin.getZ(q))
    end.setXYZ(p,origin.getX(p)+x,y,origin.getZ(p)+z)
    end.setXYZ(q,origin.getX(q)-x,y,origin.getZ(q)+z)
    const l=Math.max(tint.getX(p),tint.getY(p),tint.getZ(p))
    const r=Math.max(tint.getX(q),tint.getY(q),tint.getZ(q))
    for(const name of ['tint','width','run','section','shape','extension','middle']){
      a[name]?.copyAt(l>=r?q:p,a[name],l>=r?p:q)
    }
  }
}
