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
  const colors=source.subarray(p)
  if(colors.length!==2607||colors.some(x=>x<0||x>3))throw Error('明暗データの長さ')
  const band={value:new Float32Array(2)}
  // 655.5〜660秒の点灯時の発光色を、登場時から同じ濃さで使う。
  // 文字は対象外。無彩色への移行と元の無点灯を保持する。
  function palette(t,n,rgb){
    if(t<611.651||t>=655.25||n<colors.length)return
    // 655.196秒からは次の対応点も現れる。元の点の順だけを使い、補間中に元の色へ戻す。
    if(n!==colors.length&&t<655.196)return
    const mix=Math.min(1,(655.25-t)/.054)
    for(let i=0,j=0;i<colors.length;i++,j+=3){
      const hue=colors[i]
      if(!hue)continue
      const r=rgb[j],g=rgb[j+1],b=rgb[j+2],v=Math.max(r,g,b)
      if(!v)continue
      const delta=Math.abs(r-b)/v
      const color=hue===3?0:Math.min(1,Math.max(0,(delta-.045)/.18))
      const red=hue===1
      const power=(.34+.53*color)*(1-Math.exp(-v*12.6))
      rgb[j]+=(power*((1-color)*.83+color*(red?1:.10))-r)*mix
      rgb[j+1]+=(power*((1-color)*.92+color*(red ? .13 : .34))-g)*mix
      rgb[j+2]+=(power*((1-color)+color*(red ? .11 : 1))-b)*mix
    }
  }
  function apply(t,n,rgb){
    const win=(a,b)=>Math.max(0,Math.min(1,(t-a)/.65,(b-t)/.65))
    band.value[0]=band.value[1]=0
    const q=t*4,i=Math.floor(q)
    const row=rows.get(i)
    // 旧経路や別の飛行データに光量を誤適用しない
    if(!row||row.n!==n)return palette(t,n,rgb)
    band.value[0]=win(389.25,406.25)
    band.value[1]=win(617,631)
    const s=(q-i)*3,k=Math.floor(s),u=s-k
    const end=n*3,a=row.p+k*end,b=a+end
    for(let j=0;j<end;j++){
      const gain=1+(source[a+j]*(1-u)+source[b+j]*u)/128
      rgb[j]*=gain*gain
    }
    palette(t,n,rgb)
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
// 余韻と同じ点像にそろえ、高彩度部に従来の白色補正が二重に掛かるのを避ける。
if(screening>0. && lum>.42){
  float matchHue=smoothstep(.65,.84,abs(ratio.r-ratio.b));
  float bright=smoothstep(.42,.70,lum);
  vec3 pin=tint*(2.01*exp(-d*d*358.)+.26*exp(-d*d*38.)+.043*exp(-d*d*12.));
  c=mix(c,pin,screening*bright*matchHue);
}
`
