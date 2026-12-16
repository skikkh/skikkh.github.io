// ウォーターカスケード。裏面、内法、霧、落水の受光量。画面座標や人物の輪郭は保存しない。
const tracks=new WeakMap()
const stride=[162,162,162,27,18,162,54]
function state(light){
  if(!tracks.has(light))tracks.set(light,{bands:{value:new Float32Array(18)},amount:{value:0}})
  return tracks.get(light)
}
export function registerReturn(light,buffer){
  const v=new DataView(buffer),rows=stride.map(()=>[])
  if(buffer.byteLength<6||v.getUint32(0)!==0x474c5231)throw Error('門の受光の形式')
  let p=6
  for(let n=v.getUint16(4,true);n>0;n--){
    if(p+6>buffer.byteLength)throw Error('門の受光の時刻')
    const kind=v.getUint8(p),rate=v.getUint8(p+1),at=v.getUint16(p+2,true),len=v.getUint16(p+4,true)
    const size=stride[kind],last=at+len-1
    p+=6
    const validRate=rate===5?[0,3,4,5].includes(kind):rate===30&&kind!==0&&kind!==5
    if(!size||!validRate||len<2||last>1388*rate||
       rows[kind].at(-1)?.end>=at/rate||p+len*size>buffer.byteLength)throw Error('門の受光の範囲')
    const values=new Uint8Array(buffer,p,len*size)
    for(let k=size;k<values.length;k++)values[k]+=values[k-size]
    rows[kind].push({values,at,last,rate,size,end:last/rate})
    p+=values.length
  }
  if(p!==buffer.byteLength||rows.some(r=>!r.length))throw Error('門の受光の長さ')
  state(light).rows=rows
}

// 既存の照り返し配列を共用。2行目の未使用αは裏梁の上下差、108番からは片側内法。
// 3行目の先頭54点は既存の裏の霧の強度に対応する色相だけを置き換える。
export function returnLight(light,reflected){
  const ctx=state(light),{width:w,data:d}=reflected.image
  if(w<117)throw Error('門の受光の領域')
  const front=4*w,rear=front+216,inside=rear+216
  let active=0,slow=false,u=0,j=0,size=0,v
  function value(){
    const k=j++
    return v[k]+u*(v[k+size]-v[k])
  }
  function select(kind,t){
    for(const row of ctx.rows[kind]){
      const x=t*row.rate
      if(x<row.at||x>row.last)continue
      const i=Math.min(row.last-1,Math.floor(x))
      u=x-i;slow=row.rate===5;size=row.size;j=(i-row.at)*size;v=row.values
      return Math.min(1,(x-row.at)/2,(row.last-x)/2)
    }
    return 0
  }
  function reset(){
    // 先に前フレームの上書きを消し、従来の5 Hz測定を読み直す。逆再生・昼への切替も同じ。
    if(!active)return
    if(active&2)d.fill(0,front,front+216)
    if(active&5)d.fill(0,rear,rear+216)
    if(active&8)d.fill(0,inside,inside+36)
    if(active&16){ctx.bands.value.fill(0);ctx.amount.value=0}
    if(active&64)for(let i=front+3;i<front+216;i+=4)d[i]=0
    reflected.needsUpdate=true
    active=0
  }
  function update(t,levels){
    if(!ctx.rows)return
    for(let k=0;k<7;k++){
      const a=select(k,t)
      if(!a)continue
      active|=1<<k
      if(k<3){
        const face=k===1
        const base=face?front:rear
        const old=face?levels.x:levels.y,gain=old*(1-a)+a
        // 元の演目光、従来値、新測光を正規化して補間。照明を足し重ねない。
        for(let i=base;i<base+216;i+=4)for(let c=0;c<3;c++){
          const sample=Math.max(0,Math.pow(value()/255,.89)*(face?1.07:1.26)-(c===2?.042:c===1?.008:0))
          d[i+c]+=a/gain*(sample-d[i+c])
        }
        if(face)levels.x=gain
        else levels.y=gain
      }else if(k===3){
        for(let i=inside;i<inside+36;i+=4){
          for(let c=0;c<3;c++)d[i+c]=Math.pow(value()/255,.89)
          d[i+3]=a
        }
      }else if(k===4){
        for(let i=0;i<18;i++)ctx.bands.value[i]=value()/255
        // 5 Hzの列は背面のみ。30 Hzでは両側を測光済み。
        ctx.amount.value=slow?-a:a
      }else if(k===5){
        for(let i=8*w;i<8*w+216;i+=4){
          for(let c=0;c<3;c++)d[i+c]=value()/248
        }
      }else{
        for(let i=front+3;i<front+216;i+=4)d[i]=(value()-128)*(2.45/255)*a
      }
    }
    if(active)reflected.needsUpdate=true
  }
  return {reset,update}
}

export const innerWall=`
vec3 innerColor(vec3 light,vec3 p){
  float q=clamp((p.y-1.65)/1.6,0.,7.999);
  int i=108+int(q);
  vec4 gain=mix(texelFetch(reflected,ivec2(i,1),0),texelFetch(reflected,ivec2(i+1,1),0),fract(q));
  return mix(light,gain.rgb*.91,gain.a*smoothstep(-1.13,.0,p.z));
}
vec3 beamGradient(int i){
  int a=3*(i-90);
  return vec3(texelFetch(reflected,ivec2(a,1),0).a,texelFetch(reflected,ivec2(a+1,1),0).a,texelFetch(reflected,ivec2(a+2,1),0).a);
}`

export function curtainBands(light){
  const {bands,amount}=state(light)
  return {rimLight:bands,rimLevel:amount}
}
// 落水幕とその水滴に限る。リングからの逆方向では客席側に見える明るい芯を減衰させる。
export const curtainLight=`
uniform vec3 rimLight[6];
uniform float rimLevel;
vec3 rimAt(float h,float rear){
  float q=clamp((h-3.62)/4.86,0.,1.999);
  int i=int(q);
  vec3 lo=mix(rimLight[i],rimLight[i+3],rear);
  vec3 hi=mix(rimLight[i+1],rimLight[i+4],rear);
  return mix(lo,hi,fract(q));
}`
export const rimFragment=`
  if(rimLevel!=0.){
    float rear=rearScatter();
    float amount=abs(rimLevel);
    vec3 flux=rimAt(p.y,rear);
    float front=rimLevel>0.?1.-rear:0.;
    float edge=smoothstep(0.,1.02,p.y)*(1.-smoothstep(5.91,6.17,abs(p.x)));
    float veil=edge*body*(1.-exp(-1.39*mix(.77,depth*concentration,.48)));
    float fill=1.-smoothstep(.04,.27,max(irradiance.r,max(irradiance.g,irradiance.b)));
    float incoming=amount*veil*(rear+front*fill);
    light*=1.-.86*amount*rear;
    // 既に明るい投影へ同じ色を重ねない。開口の端から手前の細い筋に残る明るさだけを扱う。
    vec3 wash=mix(min(flux,vec3(.115)),mix(flux,vec3(dot(flux,vec3(.299,.587,.114))),.14),rear);
    light+=wash*incoming*mix(.95,1.31,rear);
    float density=incoming*clamp(max(flux.r,max(flux.g,flux.b))*1.5,0.,1.);
    opacity=max(opacity,density);
  }`
