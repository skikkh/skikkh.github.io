// 時間軸はnull2-clock.jsと共通。画角から消えた後の繰り返しや打撃を追加しない。
import {line,side,west} from './null2-positions.js'
import {nightMotion} from './null2-night.js'
import {membraneMotion} from './tension.js'
function sample(track,time,width){
  const {t,v}=track
  const tick=time*100
  let i=0,j=t.length-1
  if(tick<t[0])return null
  while(j-i>1){
    const k=(i+j)>>1
    if(t[k]<=tick)i=k
    else j=k
  }
  const f=Math.min(1,(tick-t[i])/(t[j]-t[i]))
  return k=>((1-f)*v.charCodeAt(i*width+k)+f*v.charCodeAt(j*width+k)-128)/127
}
export function drive({scene,second},uniforms){
  const lower=uniforms.flexion.value
  const upper=uniforms.strokes.value
  // A・B・Fの変位はCの四点と独立。CとDのひねりも別の面へ伝えない。
  const travel=uniforms.singleTravel.value,tilt=uniforms.singleTilt.value
  const twist=uniforms.twists.value,eastTwist=uniforms.eastTwists.value
  travel.set(0,0,0);tilt.set(0,0,0);eastTwist.set(0,0,0,0)
  for(let k=0;k<4;k++){lower[k].set(0,0,0,0);upper[k].set(0,0,0,0)}
  twist.set(0,0,0,0)
  if(scene===0){
    const row=sample(line,second,2)
    if(row){
      // タグ8は奥、手前の2 m角は別の面。見掛けの横ずれを局所変位へ。
      travel.x=row(1)*.12
      travel.y=row(0)*.12
    }
  }else if(scene===2){
    nightMotion(second,travel,tilt)
  }else if(scene===3){
    // 制御会社の動画で計測できた一巡だけを使う。23.6秒ごとの再演は行わない。
    membraneMotion(second,upper,twist)
  }else if(scene===1||scene===4){
    const westFace=scene===4
    const row=sample(westFace?west:side,second,20)
    if(!row)return
    // 明暗の移動からの近似。深さ・角度は非公開。絶対値は既存の四点膜の推定範囲を上限とする。
    const target=westFace?upper:lower,rotation=westFace?twist:eastTwist
    for(let k=0;k<4;k++){
      const i=k*5
      target[k].set(row(i)*[.101,.122,.154,.149][k],row(i+1),row(i+2),row(i+3))
      rotation.setComponent(k,row(i+4))
    }
  }
}

// 待機列の映像に合う動きを、入口に面する小型の膜(447,448)から
// 左下ホルンの足元(205–207)へ移す。代表点だけでなく三頂点を限定する。
function nearPanel(pos,index,base){
  for(let j=0;j<3;j++){
    const i=index[base+j],x=pos.getX(i)+16.434,z=pos.getZ(i)-150.559
    const u=-.367*x+.93*z,v=-.93*x-.367*z
    if(Math.abs(u+1.025)>.012||v<12.08||v>14.08||pos.getY(i)>2.27)return false
  }
  return true
}
export function panelTag(tag,pos,index,base){
  if(tag===9)return 1
  return tag===1&&nearPanel(pos,index,base)?9:tag
}
