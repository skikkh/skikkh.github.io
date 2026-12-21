// 既存の三つの区間の後に、制御会社の実写と別の昼の連続撮影を置く。
// 展示の周期ではない。同じ区間内では音、色、可動膜が同じ撮影時刻を参照する。
import {reading as original} from './resonance.js'
import {measure as primary} from './bands.js'
import {bands} from './null2-records.js'
import {annexBands} from './null2-annex-audio.js'
const edges=[30,46,62,85,109,133,168,215,285]
const gains=Float32Array.from({length:256},(_,k)=>10**((k*.25-58)/20))
const loop=t=>Math.round((t-217.3*Math.floor(t/217.3))*1e8)/1e8%217.3
export function reading(t,night=false){
  if(night)return original(t,true)
  const sec=loop(t)
  if(sec<144.8){
    // 昼の正面から側面、側面から別の撮影への切り替えで次の録画の音を先取りしない。
    const stamp=sec<44?Math.min(sec,43.8):Math.min(sec,144.6)
    const state=original(stamp,false)
    state.scene=sec<44?0:1
    state.second=sec<44?sec:sec-44
    state.sec=sec
    return state
  }
  // 既存4区間と別の昼の記録。4.15〜17.35秒の間だけ。打音の同期を仮定しない。
  if(sec>=204.1){
    const second=sec-204.1+4.15
    const at=Math.min(Math.floor(second*10),annexBands.length/16-1)*16
    return {sec,scene:5,second,pitch:46+annexBands.charCodeAt(at+3)*16/255,force:0,hit:0}
  }
  const scene=sec<164.9?3:4
  const second=scene===3?sec-144.8+1.08:sec-164.9+1.74
  // 追加区間には音からの打撃判定を行わない。
  const data=bands[scene-3],at=Math.min(Math.floor(second*10),data.length/16-1)*16
  const pitch=46+data.charCodeAt(at+3)*16/255
  return {sec,scene,second,pitch,force:0,hit:0}
}
export function measure(state,tones){
  const {scene,second}=state
  if(scene<3){
    if(scene===1&&second>100.7)return primary({scene,second:100.7},tones)
    if(scene===0&&second>43.9)return primary({scene,second:43.9},tones)
    return primary(state,tones)
  }
  const data=scene===5?annexBands:bands[scene-3],m=second*10,last=data.length/16-1
  const i=Math.min(last,Math.floor(m)),f=m-i
  for(let k=0;k<8;k++){
    const a=16*i+2*k,b=16*Math.min(last,i+1)+2*k
    tones[k].power=gains[data.charCodeAt(a)]*(1-f)+gains[data.charCodeAt(b)]*f
    const ratio=(data.charCodeAt(a+1)*(1-f)+data.charCodeAt(b+1)*f)/255
    tones[k].pitch=edges[k]+(edges[k+1]-edges[k])*ratio
  }
}
