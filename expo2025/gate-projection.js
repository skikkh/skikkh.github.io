// ウォーターカスケード専用。正面板の明暗差と、落水に入射した非人物の光の筋・円を分ける。
// 保存するのは短い線ごとの中心、方向、二軸の広がりと光量。実写の画像は読み込まない。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {frame} from './arch-layout.js'

const size=180, radius=13, shape=[
  [.72,.84],[1.6,.78],[2.7,.9],[3.7,1.29],[5.6,1.64],
  [5.2,2.6],[6.8,4.2],[7.2,7.2],[10.8,5.6],[12.6,12.6]
]
const kernels=[]
function stroke(k){
  if(kernels[k])return kernels[k]
  const [a,b]=shape[k>>4],theta=(k&15)*Math.PI/16,c=Math.cos(theta),s=Math.sin(theta)
  const u=[]
  for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){
    const r=((i*c+j*s)/a)**2+((j*c-i*s)/b)**2
    const h=Math.min(1,Math.max(0,(14-Math.hypot(i,j))/6))
    if(r<11.56&&h>0)u.push(i,j,Math.exp(-r*.5)*h*h*(3-2*h))
  }
  return kernels[k]=new Float32Array(u)
}

// 正面の柱を高さで、梁を横位置で分け、各帯で色別の受光量を保存する。
// 目地、内側、屋根、側面、背面、門の霧・照り返しには変調をかけない。
let bands
function faceBands(){
  if(bands)return bands
  const rows=Array.from({length:54},()=>[])
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)/10-9,y=(j+.5)/10
    const a=(Math.abs(x)-frame.opening/2)/((frame.width-frame.opening)/2)
    const b=(y-frame.soffit)/(frame.top-frame.soffit)
    if(Math.max(a,b)<0||Math.max(a,b)>1)continue
    const band=b>a?36+Math.min(17,Math.max(0,Math.floor(9+x*1.375))):
      (x<0?0:18)+Math.min(17,Math.max(0,Math.floor((y-.08)/.933333)))
    rows[band].push(4*(j*size+i))
  }
  return bands=rows.map(row=>new Uint32Array(row))
}
function decode(buffer){
  const v=new DataView(buffer),rows=[[],[]]
  if(v.byteLength<5||v.getUint32(0)!==0x47505231)throw Error('門の投影の形式')
  let p=5
  for(let j=0;j<v.getUint8(4);j++){
    const kind=v.getUint8(p),a=v.getUint32(p+1,true)/120,count=v.getUint16(p+5,true),rate=v.getUint8(p+7)
    const b=a+(count-1)/rate
    if(kind>1||count<2||!(rate===5||rate===24)||b>1388||a<=1035.625&&b>=1013.25||
       rows[kind].length&&rows[kind].at(-1).b>a+1e-7)throw Error('門の投影の時刻')
    p+=8
    const offsets=new Uint32Array(count)
    for(let n=0;n<count;n++){
      offsets[n]=p
      const strokes=v.getUint8(p++)
      if(!kind)p+=14
      for(let i=0;i<strokes;i++,p+=6){
        if(v.getUint8(p)>=size||v.getUint8(p+1)>=size||v.getUint8(p+2)>=shape.length*16)throw Error('門の投影の座標')
      }
    }
    rows[kind].push({a,b,rate,offsets})
  }
  if(p!==buffer.byteLength)throw Error('門の投影のデータ長')
  return {rows,v}
}

function grid(){
  const pixels=new Uint8Array(size*size*4)
  const map=new T.DataTexture(pixels,size,size,T.RGBAFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return {map,offset:-1}
}
// 単位は門のローカル座標の m。照射の分布を計算して、同じ時刻の幕と飛沫で共用する。
function deposit(map,v,p,plate,work){
  work.fill(0)
  const count=v.getUint8(p++)
  if(!plate){
    const x=v.getInt16(p,true)/1000,y=v.getInt16(p+2,true)/1000
    const a=v.getInt16(p+4,true)/1000,b=v.getInt16(p+6,true)/1000
    if(a>0&&b>0){
      const r=v.getInt16(p+8,true)/1000,g=v.getInt16(p+10,true)/1000,l=v.getInt16(p+12,true)/1000
      for(let j=0;j<size;j++)for(let i=0;i<size;i++){
        const d=Math.hypot(((i+.5)/10-9-x)/a,((j+.5)/10-y)/b)
        const u=Math.min(1,Math.max(0,(1.014-d)/.031)),f=u*u*(3-2*u)
        const k=4*(i+j*size)
        work[k]=r*f;work[k+1]=g*f;work[k+2]=l*f
      }
    }
    p+=14
  }
  const q=plate?1/46:1/88
  for(let l=0;l<count;l++,p+=6){
    const cx=v.getUint8(p),cy=v.getUint8(p+1),line=stroke(v.getUint8(p+2))
    const r=q*v.getInt8(p+3),g=q*v.getInt8(p+4),b=q*v.getInt8(p+5)
    for(let j=0;j<line.length;j+=3){
      const x=cx+line[j],y=cy+line[j+1]
      if(x<0||y<0||x>=size||y>=size)continue
      const i=4*(x+size*y),w=line[j+2]
      work[i]+=r*w;work[i+1]+=g*w;work[i+2]+=b*w
    }
  }
  const pixels=map.image.data
  if(plate){
    pixels.fill(64)
    for(const row of faceBands())for(let c=0;c<3;c++){
      let sum=0,peak=0
      for(let j=0;j<row.length;j++){
        const k=row[j]+c
        sum+=work[k]=Math.min(3.96,Math.max(.15,1+1.26*work[k]))
        peak=Math.max(peak,work[k])
      }
      // 量子化の端数を次へ送る。一区画の合計は従来値のまま。
      const mean=sum/row.length,scale=Math.min(1/mean,2.98/Math.max(.001,peak-mean))
      let rest=0
      for(let j=0;j<row.length;j++){
        const k=row[j]+c
        const v=64*(1+(work[k]-mean)*scale)+rest
        rest=v-(pixels[k]=Math.min(255,Math.floor(v+.5)))
      }
    }
  }else{
    for(let i=0;i<pixels.length;i++)pixels[i]=Math.min(255,Math.max(0,Math.round(work[i]*192)))
  }
  map.needsUpdate=true
}

function track(plate){
  const gain={value:0},phase={value:0},start={value:null},end={value:null}
  let cache
  function update(t,d,work){
    const part=d?.rows[plate].find(r=>t>=r.a&&t<=r.b)
    if(!part||t>=1013.25&&t<=1035.625){
      gain.value=phase.value=0
      return
    }
    const {offsets,a,b,rate}=part
    const f=Math.min(offsets.length-1,(t-a)*rate)
    const k=Math.min(offsets.length-2,Math.floor(f))
    cache??=[grid(),grid()]
    for(let i=k;i<=k+1;i++){
      const slot=cache[i&1]
      if(slot.offset!==offsets[i]){
        deposit(slot.map,d.v,offsets[i],plate,work)
        slot.offset=offsets[i]
      }
    }
    start.value=cache[k&1].map
    end.value=cache[(k+1)&1].map
    phase.value=f-k
    gain.value=Math.min(1,a===1007.4?1:(t-a)*rate,b===1007.4?1:(b-t)*rate)
  }
  return {uniforms:{gateMix:gain,gateU:phase,gateA:start,gateB:end},update}
}
// 正面の点群再投影と明部が3画素以内で連続する標本列だけを使う。
// 最初と最後の1区間は平面での測定に戻す。窓候補を板の光源にしない。
const runs=[[557.8,560.4],[560.8,561.2],[561.6,565],[990.8,1003],[1006,1013.2],[1036,1041.2]]
function centralPath(t){
  for(const [a,b] of runs)if(t>=a&&t<=b)return Math.min(1,(t-a)*5,(b-t)*5)
  return 0
}
const group=new WeakMap()
export function gateProjection(light){
  let entry=group.get(light)
  if(entry)return entry
  const sheet=track(0),plate=track(1)
  const path=sheet.uniforms.gatePath={value:0}
  let data,work,pending
  entry={sheet:sheet.uniforms,plate:plate.uniforms,enabled:true,
    load(){
      return pending??=unpack('gate-projection').then(buffer=>{
        data=decode(buffer)
      }).catch(error=>{pending=null;throw error})
    },
    update(t){
      work??=new Float32Array(size*size*4)
      const valid=entry.enabled&&Number.isFinite(t)?data:null
      sheet.update(t,valid,work)
      plate.update(t,valid,work)
      path.value=sheet.uniforms.gateMix.value>0?centralPath(t):0
    }
  }
  group.set(light,entry)
  return entry
}
const gateIllumination=`
uniform sampler2D gateA,gateB;
uniform float gateMix,gateU;
vec3 gateRead(vec2 p){
  vec2 uv=(p+vec2(9.,0.))/18.;
  return mix(texture2D(gateA,uv).rgb,texture2D(gateB,uv).rgb,gateU);
}
`
export const gateWall=gateIllumination+`
vec3 gatePattern(vec3 light,vec3 p){
  if(gateMix<=0.||p.z>=0.)return light;
  return light*mix(vec3(1.),gateRead(p.xy)*(255./64.),gateMix);
}
`
export const gateCurtain=gateIllumination+`
uniform float gatePath;
vec3 gateShift=vec3(0.,0.,1.);
void gateRay(vec3 point,vec2 base){
  if(gatePath<=0.)return;
  // カスケード原点は舞台 (.06,.10,-.05)。窓は点群と施工写真による代表点。
  // 現在の水滴を通る光線と測光面 z=0 の交点へ戻し、同一光線の距離比で補正。
  vec3 O=vec3(.098,2.730,66.804)-vec3(.06,.10,-.05);
  float k=O.z/(O.z-point.z);
  vec2 hit=O.xy+(point.xy-O.xy)*k;
  gateShift=mix(gateShift,vec3(hit-base,k*k),gatePath);
}
float gateWeight(float h){
  // 枝が重なる場面では、人物の上にある梁寄りだけを対象にする。
  if(time<250.)return gateMix*smoothstep(10.35,10.73,h+.10);
  // 赤・黄・青の広い散乱域は既存の測光の一部を保持。二つの照度を足さない。
  if(time>=634.4&&time<=663.2)return .71*gateMix;
  return gateMix;
}
vec3 gateDrops(vec2 xy){
  vec3 e=gateRead(xy+gateShift.xy+vec2(.06,.10))*(255./192.);
  // 明るい芯と薄い散乱の差を保つ。裏では客席側からの逆光を抑える。
  float high=max(e.r,max(e.g,e.b));
  vec3 tint=pow(max(e,vec3(0.)),vec3(1.11));
  // 白く飽和した核の付近でも青と黄の境を保つ。
  float line=time<630.?1.37:time<990.?1.32:time<1035.?1.21:1.10;
  float blue=smoothstep(1005.8,1006.35,time)*(1.-smoothstep(1009.85,1010.3,time));
  float core=smoothstep(.63,1.,high);
  tint*=line*(1.-core*(.055+.137*blue));
  tint.rg*=1.-vec2(.077,.023)*blue;
  return gateShift.z*tint*mix(1.,.26,rearScatter())/(1.+.26*max(0.,high-.76));
}
`
