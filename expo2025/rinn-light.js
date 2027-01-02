// 検品019。既存の文字と輪の面番号を検査してから、外した408面を実測の輪と交換する。
import * as T from './lib/three.module.min.js'
import {gold,garden,finishOak} from './rinn-form.js'
const textRuns=[[1042,1070],[2066,2090],[2774,2902],[3246,3258],[3426,3486],[3558,3610],[4554,4574],[4622,4698],[5914,5958],[6462,6490],[6526,6598],[6634,6690],[9926,9978],[10038,10102],[11398,11410],[11566,11622],[12138,12158],[12182,12366],[12414,12598],[13042,13118],[13142,13154],[13518,13594],[14662,14674],[14900,14968]]
const end='if(any(isnan(result))'
export function rinnLight(meshes,light,art=false){
 const name=art?'Magnus RINN・金箔とねじれた断面':'第17便019 ÉIRE アイルランド IRELAND'
 const src=meshes.find(m=>art?m.userData.group===103&&m.userData.label==='signs':m.userData.label==='3-13-0')
 if(!src||src.getObjectByName(name)||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv}}=src.geometry,tex=src.material.uniforms?.tex?.value
 if(!index||!uv||!tex||!p.array)return
 const I=index.array,ids=new Map(),pos=[],U=[],J=[],skip=[]
 for(const [a,b] of art?[[51587,51995]]:textRuns)for(let j=a*3;j<b*3;j++){
  const i=I[j]
  if(!ids.has(i)){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(!(art?x>266.89&&x<271.44&&z> -117.76&&z< -112.72&&y>-.02&&y<6.08:
          x>258.08&&x<260.62&&z> -115.38&&z< -110.89&&y>5.29&&y<7.66))return
   ids.set(i,pos.length/3);pos.push(x,y,z);U.push(uv.getX(i),uv.getY(i))
  }
  J.push(ids.get(i))
  if(j%3===0)skip.push(j)
 }
 if(skip.length!==(art?408:1416))return
 if(art){
  const sculpture=gold(light)
  for(const j of skip)I[j+1]=I[j+2]=I[j]
  index.needsUpdate=true
  // 柱と帯と投光器は、館内の読み込みを待たずに最初から出す。
  meshes.push(sculpture,garden(light))
  return
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const mat=light.material(0,tex)
 mat.fragmentShader=mat.fragmentShader.replace(end,('float dir01=dot(n.xz,vec2(.882652,.470027))*(gl_FrontFacing?1.:-1.);result+=mix(vec3(.578,.549,.52),vec3(1.85,1.73,1.34),power)*(.56+.44*abs(dot(n,view)))*(1.-smoothstep(.3,.9,-dir01))*mix(.12,1.,smoothstep(.3,.9,dir01));')+end)
 const m=new T.Mesh(g,mat);m.name=name
 for(const j of skip)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 finishOak(src)
 src.add(m)
}
