// 二次反射用の既存の三角形階層を保持したまま、ホルンの頂点法線を別の行に置く。
// 三角形ごとに一定だった映り込みの向きを補間する。鞍型と金物の境界はまたがない。
export function prepareReflections(buffer){
  const src=new Float32Array(buffer)
  const out=new Float32Array(src.length*2)
  out.set(src)
  const end=src[7]*4,keys=new Map(),rows=[]
  let at=0,oldCount=0,newCount=0
  while(at<end){
    const count=src[at+3]
    at+=8
    for(let i=0;i<count;i++,at+=12){
      const tag=src[at+3]
      const p=src.subarray(at,at+3),u=src.subarray(at+4,at+7),v=src.subarray(at+8,at+11)
      if(tag===-2){out[at+3]=0;oldCount++}
      if(tag===0&&[0,1,2].every(j=>{
        const x=p[0]+(j===1?u[0]:j===2?v[0]:0)
        const y=p[1]+(j===1?u[1]:j===2?v[1]:0)
        const z=p[2]+(j===1?u[2]:j===2?v[2]:0)
        return Math.abs(x+1.025)<.012&&y<2.27&&z>12.08&&z<14.08
      })){out[at+3]=-2;newCount++}
      if(tag!==1&&tag!==3&&tag!==5&&tag!==6)continue
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
      const len=Math.hypot(...n)
      if(len<1.e-10)continue
      const xyz=[Array.from(p),[0,1,2].map(d=>p[d]+u[d]),[0,1,2].map(d=>p[d]+v[d])]
      for(let j=0;j<3;j++){
        const x=xyz[j],a=xyz[(j+1)%3],b=xyz[(j+2)%3]
        const key=tag+'/'+x.map(c=>Math.round(c*10000)).join('/')
        let sum=keys.get(key)
        if(!sum){sum=[0,0,0];keys.set(key,sum)}
        const dot=(a[0]-x[0])*(b[0]-x[0])+(a[1]-x[1])*(b[1]-x[1])+(a[2]-x[2])*(b[2]-x[2])
        const w=Math.atan2(len,dot)/len
        for(let k=0;k<3;k++)sum[k]+=w*n[k]
        rows.push([src.length+at+4*j,sum])
      }
    }
  }
  if(at!==end||oldCount!==2||newCount!==3)throw Error('null²の反射面索引が基準版と一致しません')
  for(const [pos,sum] of rows){
    const scale=1/Math.max(1.e-10,Math.hypot(...sum))
    for(let j=0;j<3;j++)out[pos+j]=sum[j]*scale
  }
  return out
}
