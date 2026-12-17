import {sideExposure} from './side-jet-light.js'
import {fallingSpray} from './jet-fall.js'
import * as T from './lib/three.module.min.js'

// 操向噴水の水だけに適用。元の曲線は水幕の測光にも使うため、上書きしない。
export function spraySections(buf,parse,lanes){
  const view=new DataView(buf),bytes=view.getUint32(0,true),count=view.getUint32(4,true)
  if(bytes+8+count*8>=buf.byteLength)throw Error('操向噴水の補正長')
  const gate=parse(buf.slice(8,8+bytes)).lanes
  const water=lanes.map((lane,j)=>{
    if(j>=8)return lane
    const track=gate[j][0]
    const first=j<4?701907:701674,last=[708214,709448,709448,705583][j]??709663
    if(gate[j].length!==1||Math.round(track.times[0]*1000)!==first||Math.round(track.end*1000)!==last)
      throw Error('操向噴水の観測時刻')
    // 前後の実写に対して重なった粒の赤成分のピークを合わせる。
    // 飛散した後の粒の測光と、上書き部分より前のデータを保持する。
    const core={...track,values:track.values.slice()}
    if(j<4)sideExposure(j,core)
    else for(let k=8*track.stride;k<core.values.length;k+=8){
      for(let c=4;c<=6;c++)core.values[k+c]*=.025
    }
    const other=lane.filter(s=>s.end<track.times[0]||s.times[0]>track.end)
    return [...other,core].sort((a,b)=>a.times[0]-b.times[0])
  })
  const widths=new Map()
  for(let i=8+bytes;i<8+bytes+8*count;i+=8){
    const id=view.getUint32(i,true),section=id%20,row=(id-section)/20
    if(!widths.has(row))widths.set(row,new Uint8Array(80))
    const dst=widths.get(row)
    if(dst[4*section]||id>=160*1388001)throw Error('操向噴水の幅')
    dst.set(new Uint8Array(buf,i+4,4),section*4)
  }
  const values=new Float32Array(20*8*4)
  const texture=new T.DataTexture(values,20,8,T.RGBAFormat,T.FloatType)
  function sample(j,drops,s,i,u){
    const {times,stride,values:curve}=s
    const a=widths.get(8*Math.round(times[i]*1000)+j)
    const b=widths.get(8*Math.round(times[i+1]*1000)+j)
    const offset=drops*80
    if(!a&&!b){values.fill(0,offset,offset+80);return}
    for(let k=0;k<80;k++){
      const n=i*stride+(k>>2)*8+3
      const left=a?.[k]?a[k]*.01-curve[n]:0
      const right=b?.[k]?b[k]*.01-curve[n+stride]:0
      values[offset+k]=left+u*(right-left)
    }
  }
  function falling(group,common,pixelHeight,mobile){
    return fallingSpray(group,common,pixelHeight,mobile,view,8+bytes+8*count,gate,water)
  }
  return {water,texture,sample,falling}
}

// 測定したカメラから見て水筋に直交する方向だけを調整する。
// 操作中のカメラには依存しない。左右の半値、20%値の間を連続にする。
export const sprayCode=`
uniform sampler2D scatterWidth;
vec3 disperse(int jet,int k,float f,vec4 section,vec3 d,vec3 scatter){
  vec4 delta=mix(texelFetch(scatterWidth,ivec2(k,jet),0),
                 texelFetch(scatterWidth,ivec2(k+1,jet),0),f);
  if(dot(delta,delta)<.000001)return scatter*section.w;
  bool gate=texelFetch(track,ivec2(0,jet),0).y>17.;
  vec3 source=gate?vec3(1.607655,3.328598,-45.371014):vec3(33.946452,20.668198,85.358270);
  vec3 axis=cross(d,section.xyz-source);
  axis*=inversesqrt(max(.000001,dot(axis,axis)));
  float x=dot(scatter,axis);
  vec2 sigma=section.ww+(x<0.?delta.xz:delta.yw);
  // 正規分布の対応分位点の間を距離で補間し、粒の内外を逆転させない。
  float edge=max(1.17741*sigma.x,1.79412*sigma.y);
  float v=clamp((abs(x)-1.17741)/.61671,0.,1.);
  float dst=min(abs(x),1.17741)*sigma.x+v*(edge-1.17741*sigma.x)+max(0.,abs(x)-1.79412)*sigma.y;
  return scatter*section.w+axis*(sign(x)*dst-x*section.w);
}
`
