// 既存の発光点だけを対象に、観測時刻間で相対光量の平方根を補間する。
export function pulse(buffer){
  const view=new DataView(buffer)
  const source=new Int8Array(buffer)
  const count=view.getUint32(0,true),rows=new Map()
  let p=4
  for(let j=0;j<count;j++){
    const i=view.getUint16(p,true),n=view.getUint16(p+2,true)
    p+=4
    if(!n||n>4000||rows.has(i)||p+12*n>source.length)throw Error('明暗データの区間')
    rows.set(i,{p,n})
    p+=12*n
  }
  if(p!==source.length)throw Error('明暗データの長さ')
  const band={value:new Float32Array(2)}
  function apply(t,n,rgb){
    const win=(a,b)=>Math.max(0,Math.min(1,(t-a)/.65,(b-t)/.65))
    band.value[0]=band.value[1]=0
    const q=t*4,i=Math.floor(q)
    const row=rows.get(i)
    // 旧経路や別の飛行データに光量を誤適用しない
    if(!row||row.n!==n)return
    band.value[0]=win(389.25,406.25)
    band.value[1]=win(617,631)
    const s=(q-i)*3,k=Math.floor(s),u=s-k
    const end=n*3,a=row.p+k*end,b=a+end
    for(let j=0;j<end;j++){
      const gain=1+(source[a+j]*(1-u)+source[b+j]*u)/128
      rgb[j]*=gain*gain
    }
  }
  apply.band=band
  return apply
}

// 発光部に比べ、周りの散乱光が淡く赤側に偏っていた。色差を周囲で別に扱う。
export const pulseGLSL=`
if (band.x>0.) {
  vec3 hue=ratio*ratio*ratio;
  vec3 halo=hue*vec3(.72,1.15,1.16);
  c+=band.x*lum*(.091*halo*exp(-d*d*14.)-.34*ratio*exp(-d*d*315.));
}
if (band.y>0.) {
  float center=exp(-d*d*315.);
  c+=band.y*lum*(vec3(.40,.52,.51)-.48*ratio)*center;
}
`
