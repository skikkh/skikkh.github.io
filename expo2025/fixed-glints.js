// 公式701.780〜709.332秒の俯瞰カットで読み取った直射。255 は遮蔽・画角外などの欠測で、消灯は 0。
export function fixedGlints(buf,jets){
  const h=new DataView(buf),count=h.getUint16(6,true)
  if(h.getUint32(0)!==0x46583032||h.getUint16(4,true)!==jets||count<3||
     buf.byteLength!==8+count*(4+jets))throw Error('水中固定灯の時系列')
  const t=new Uint32Array(buf,8,count),r=new Uint8Array(buf,8+count*4)
  if(t[0]!==701697||t[count-1]!==709798||t.some((ms,i)=>i>0&&ms<=t[i-1]))
    throw Error('水中固定灯の時計')
  return (seconds,dst)=>{
    const ms=seconds*1000
    if(ms<=t[0]||ms>=t[count-1])return
    let lo=0,hi=count-1
    while(lo+1<hi){
      const k=(lo+hi)>>1
      if(ms<t[k])hi=k
      else lo=k
    }
    const f=(ms-t[lo])/(t[hi]-t[lo])
    // 欠測側の重みは元の値へ戻す。高さと水幕の信号には触れない。
    for(let p=0,j=lo*jets;p<4*jets;p+=4,j++){
      const a=r[j],b=r[j+jets]
      if(a===255&&b===255)continue
      const wa=a===255?0:1-f,wb=b===255?0:f
      const k=1-wa-wb,v=wa*a+wb*b
      dst[p]=Math.round(dst[p]*k+v)
      dst[p+1]=Math.round(dst[p+1]*k+v*(34/220))
      dst[p+2]=Math.round(dst[p+2]*k+v*(36/220))
    }
  }
}

// 測定したカットの境界でのみ混ぜる。門の映像や可動の照明に波の時計を適用しない。
const redWindow=`(smoothstep(682.314,682.4,time)*(1.-smoothstep(695.499,695.583,time))
                +smoothstep(701.697,701.78,time)*(1.-smoothstep(709.573,709.798,time)))`

// 俯瞰・正面で白く飽和した点と、その周囲の赤を分ける。幅の下限は画素の角度で決まる。
export const redCore=`
  float glint=${redWindow};
  if(glint>0.){
    float second=step(701.697,time);
    float radius2=.0069+1.92*unit*unit;
    float lens=exp(-dot(p,p)/radius2);
    float bright=smoothstep(.13,.78,energy.r);
    vec3 white=mix(vec3(.23,.76,.82),vec3(.26,1.12,1.02),second)*bright*bright;
    // 光の裾が水面で直線に切れないよう、水上の飛沫へ向かう部分に限る。
    vec3 falloff=energy*(.23*rim+.21*spread*smoothstep(-.14,.23,p.y)+.25*scatter);
    vec3 spot=(energy*(1.16+.96*bright)+white)*lens;
    above=mix(above,spot+falloff*(1.+.56*second),glint);
    low=mix(low,low*.53+.63*spot+.22*falloff,glint);
  }`

// 夜の固定噴口の泡が、消灯中でも全灯平均で赤く発光するのを避ける。
// 波高、着水、反射カメラは既存のまま、局所の反射光で泡の照り返しを評価する。
export const redReflection=`
  if(waterNight>.5)bubbles=mix(bubbles,mix(c,mirror,.27),${redWindow});`
