// 門の外縁の散乱光と前後の板の照度。公式の演目時計を基準に、5 Hz で観測した局所値だけを補間する。
import * as T from './lib/three.module.min.js'
import {returnLight,innerWall} from './gate-return.js'
import {gateVapor} from './gate-vapor.js'

const byLight=new WeakMap()
const sizes=[162,162,216,32]
export function registerGate(light,buffer){
  const v=new DataView(buffer)
  if(v.byteLength<6||v.getUint32(0)!==0x47415432)throw Error('門の測光ヘッダー')
  let pos=6
  const rows=[[],[],[],[]]
  for(let j=0;j<v.getUint16(4,true);j++){
    if(pos+6>v.byteLength)throw Error('門の測光区間')
    const kind=v.getUint16(pos,true),a=v.getUint16(pos+2,true),n=v.getUint16(pos+4,true)
    const stride=sizes[kind],b=a+n-1
    pos+=6
    if(!stride||n<2||b>6940||pos+n*stride>v.byteLength||rows[kind].some(r=>a<=r.b&&b>=r.a))throw Error('門の測光範囲')
    const val=new Uint8Array(buffer,pos,n*stride)
    for(let k=stride;k<val.length;k++)val[k]+=val[k-stride]
    rows[kind].push({a,b,stride,val})
    pos+=val.length
  }
  if(pos!==v.byteLength)throw Error('門の測光の長さ')
  byLight.set(light,rows)
}

// 照り返しと同じ浮動小数点バッファを使う。0行目は既存、1行目は正面・背面、2行目は霧と点状の照射。
export const gateShader=`
${innerWall}
uniform vec3 gateLevels;
vec3 gateFace(vec3 fallback, vec3 p, float panel){
  bool rear=p.z>0.;
  float amount=rear?gateLevels.y:gateLevels.x;
  if(amount<=0.)return fallback;
  float q=panel<.5?(p.y-.65)/.9-.5:8.5+p.x*1.25;
  if(!rear)q=panel<.5?(p.y-.08)/.933333-.5:8.5+p.x*1.375;
  int id=(rear?54:0)+(panel>.5?36:p.x<0.?0:18);
  q=clamp(q,0.,16.999);
  int i=id+int(q);
  vec3 e=mix(texelFetch(reflected,ivec2(i,1),0).rgb,texelFetch(reflected,ivec2(i+1,1),0).rgb,fract(q));
  if(rear&&panel>.5){
    vec3 slope=mix(beamGradient(i),beamGradient(i+1),fract(q));
    e=max(vec3(0.),e+slope*clamp((p.y-16.74)/1.55,-.5,.5));
  }
  if(rear&&gateLevels.z>.0){
    for(int k=0;k<8;k++){
      vec4 spot=texelFetch(reflected,ivec2(54+k,2),0);
      if(spot.w<=.0)continue;
      vec2 d=(p.xy-spot.xy)/max(.1,spot.z);
      float r=dot(d,d);
      e+=vec3(.85,1.04,1.23)*spot.w*(.74*exp(-1.7*r)+.19*exp(-.19*r));
    }
  }
  return mix(fallback,e,amount);
}`

export function gateAir(group,light,reflected,mobile){
  const levels=new T.Vector3(),data=reflected.image.data,n=reflected.image.width
  if(n<108)throw Error('門の照り返しの領域')
  const received=returnLight(light,reflected)
  const vapor=gateVapor(group,light,reflected,mobile)
  let prev=-1,live=0
  let j=0,u=0,val,stride
  function get(){
    const c=val[j]*(1-u)+val[j+stride]*u
    j++
    return c
  }
  function set(rows,k,t,at){
    let r
    for(const s of rows[k])if(s.a<=t&&t<=s.b){r=s;break}
    // 逆シークでも使い終えた区間が照り返しの配列に残らないよう、区間を出る時だけ消す。
    const bit=1<<k
    if(!r){
      if(live&bit)data.fill(0,at,at+(k===3?32:216))
      live&=~bit
      return 0
    }
    live|=bit
    const {a,b}=r
    const i=Math.min(b-a-1,Math.floor(t-a))
    stride=r.stride;val=r.val;u=t-a-i;j=i*stride
    let peak=0
    if(k<2){
      const factor=k===0?1.26:1.13
      for(let p=0;p<54;p++,at+=4)for(let d=0;d<3;d++)data[at+d]=Math.pow(get()/255,.89)*factor
      return Math.min(1,(t-a)/3,(b-t)/3)
    }
    if(k===2){
      for(let p=0;p<216;p++)peak=Math.max(peak,data[at++]=get()/255)
    }else{
      for(let p=0;p<8;p++){
        data[at++]=get()/12-10;data[at++]=get()/14;data[at++]=get()/200
        peak=Math.max(peak,data[at++]=get()/255)
      }
    }
    return peak
  }
  function update(t){
    const rows=byLight.get(light)
    if(light.uniforms.waterNight.value<.5||light.uniforms.night.value<.5||!rows){
      received.reset()
      levels.setScalar(0)
      vapor(-1)
      prev=-1
      return
    }
    if(prev===t)return
    prev=t
    received.reset()
    const f=t*5
    levels.set(set(rows,0,f,4*n),set(rows,1,f,4*(n+54)),set(rows,3,f,4*(2*n+54)))
    const behind=set(rows,2,f,8*n)>.032
    received.update(t,levels)
    vapor(f,behind)
  }
  return {update,levels}
}
