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
  const colors=source.subarray(p,p+2607)
  p+=2607
  if(colors.length!==2607||colors.some(x=>x<0||x>6))throw Error('明暗データの長さ')
  const word=()=>{const v=view.getUint16(p,true);p+=2;return v}
  const frames=word(),size=word()
  if(frames<2||size!==colors.reduce((s,x)=>s+(x!==0),0))throw Error('測光点の個数')
  const ticks=new Uint16Array(frames),offsets=new Uint32Array(frames)
  for(let i=0;i<frames;i++){
    ticks[i]=word()
    if(i&&ticks[i]<=ticks[i-1])throw Error('測光時刻の順序')
    offsets[i]=p
    p+=size
  }
  const tail=new Map(),segments=word()
  for(let k=0;k<segments;k++){
    const i=word(),n=word(),count=word(),ids=new Uint16Array(count)
    for(let j=0;j<count;j++){
      ids[j]=word()
      if((ids[j]&32767)>=n)throw Error('余韻の点番号')
    }
    tail.set(i,{n,ids})
  }
  if(p!==source.length)throw Error('測光区間の長さ')
  const band={value:new Float32Array(2)}
  // 655.5〜660秒の点灯時の発光色を、登場時から同じ濃さで使う。
  // 文字は対象外。無彩色への移行と元の無点灯を保持する。
  function palette(t,n,rgb){
    // 閉幕日正面の611.700秒までは暗く、611.757秒の弱い点灯は元の標本にある。
    // 編隊の切替で色補正まで跳ね上げず、次の増光を観測した611.808秒までに重ねる。
    if(t<611.757||t>=655.25||n<colors.length)return
    // 655.196秒からは次の対応点も現れる。元の点の順だけを使い、補間中に元の色へ戻す。
    if(n!==colors.length&&t<655.196)return
    const mix=Math.min(1,(t-611.757)/.051,(655.25-t)/.054)
    // 時刻の間隔が変わる区間でも同じ点を追い、シーク方向に依存しない。
    const at=(t-611)*1000
    let lo=0,hi=frames-1
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(ticks[mid]<=at)lo=mid
      else hi=mid
    }
    const f=Math.min(1,Math.max(0,(at-ticks[lo])/(ticks[hi]-ticks[lo])))
    let index=0
    for(let i=0,j=0;i<colors.length;i++,j+=3){
      const hue=colors[i]
      if(!hue)continue
      const left=source[offsets[lo]+index],right=source[offsets[hi]+index]
      index++
      const contrast=(left+(right-left)*f)/120
      const r=rgb[j],g=rgb[j+1],b=rgb[j+2],v=Math.max(r,g,b)
      if(!v)continue
      // 赤と青の比は定常時のものを維持。短い増光を彩度から切り離す。
      const red=hue===1||hue===5
      const color=hue>4?Math.min(1,Math.max(0,(Math.abs(r-b)/v-.045)/.18)):hue===3||hue===4?0:1
      const modulation=1+Math.max(-.58,Math.min(1.72,contrast*2.55))
      const normal=(hue===4 ? .37 : .34+.53*color)*(1-Math.exp(-v*12.6))
      const power=normal*modulation
      if(hue===4){
        // 腕と区別できる青白い光。腕そのものは定常時の青を維持。
        rgb[j]+=(power*.61-r)*mix
        rgb[j+1]+=(power*.88-g)*mix
        rgb[j+2]+=(power-b)*mix
        continue
      }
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
  // 複数の画角や一時停止でも同じ色にするため、時刻の補間前に色だけを直す。
  apply.tone=(index,points)=>{
    const row=tail.get(index)
    if(!row||points.length!==row.n)return
    for(const id of row.ids){
      const p=points[id&32767],v=Math.max(p[2],p[3],p[4])
      if(id&32768){
        p[2]=.61*.45*v;p[3]=.88*.45*v;p[4]=.45*v
        continue
      }
      p[2]=v;p[3]=v*.13;p[4]=v*.11
    }
  }
  apply.band=band
  return apply
}

// 発光部に比べ、周りの散乱光が淡く赤側に偏っていた。色差を周囲で別に扱う。
export const pulseGLSL=`
if (band.x>0.) {
  vec3 hue=ratio*ratio;
  // 近くの点を白い光芒で埋めないよう、観測した色を中心と光芒の両方に残す。
  vec3 halo=hue*vec3(.72,1.15,1.16);
  vec3 beam=tint*(1.69*core+.26*exp(-d*d*38.)+.040*exp(-d*d*12.));
  beam+=lum*.105*halo*exp(-d*d*14.);
  c=mix(c,beam,band.x);
}
if (band.y>0.) {
  float center=coreScale*exp(-d*d*315.*coreScale);
  c+=band.y*lum*(vec3(.40,.52,.51)-.48*ratio)*center;
}
// 余韻と同じ点像にそろえ、高彩度部に従来の白色補正が二重に掛かるのを避ける。
if(screening>0. && lum>.42){
  float matchHue=smoothstep(.65,.84,abs(ratio.r-ratio.b));
  float bright=smoothstep(.42,.70,lum);
  vec3 pin=tint*(2.01*core+.26*exp(-d*d*38.)+.043*exp(-d*d*12.));
  // 測光した短い増光だけに色付きの光芒を足す。
  pin+=max(0.,lum-.92)*ratio*.29*exp(-d*d*24.);
  c=mix(c,pin,screening*bright*matchHue);
}
`
