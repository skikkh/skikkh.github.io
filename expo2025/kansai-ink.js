// 関西パビリオン。白膜の印刷を2ビットの被覆率で保存し、近景でだけ1チャンネルへ戻す。
import * as T from './lib/three.module.min.js'
import {readModel} from './resources.js'
const masks=new WeakMap()
export async function prepareKansai(meshes,signal,upload){
 const body=meshes.find(o=>o.userData.label==='3-1-0')
 if(!body||signal.aborted)return
 const raw=new Uint8Array(await readModel('model/kansai-lines.dat','gzip',signal))
 if(signal.aborted)return
 if(raw.length!==524288)throw new Error('関西パビリオンの切り絵の長さ')
 const pixels=new Uint8Array(2048*1024)
 for(let i=0,j=0;i<raw.length;i++){
   const a=raw[i]
   pixels[j++]=(a&3)*85
   pixels[j++]=((a>>2)&3)*85
   pixels[j++]=((a>>4)&3)*85
   pixels[j++]=(a>>6)*85
 }
 const tex=new T.DataTexture(pixels,2048,1024,T.RedFormat)
 tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.anisotropy=8
 tex.needsUpdate=true
 if(upload){
   try{await upload(tex,signal)}catch(e){tex.dispose();throw e}
   if(signal.aborted){tex.dispose();return}
 }
 const state={tex,slot:null}
 masks.set(body,state)
 function drop(){
   body.geometry.removeEventListener('dispose',drop)
   masks.delete(body)
   if(state.slot?.value===tex)state.slot.value=null
   tex.dispose()
 }
 body.geometry.addEventListener('dispose',drop)
}
export function useKansai(body,slot){
 const state=masks.get(body)
 if(!state)return false
 state.slot=slot
 slot.value=state.tex
 return true
}
