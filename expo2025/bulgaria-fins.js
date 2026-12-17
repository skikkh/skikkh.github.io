// ブルガリア館。正面の細材だけを投影幅に応じて覆う。窓・扉・横架材と共通の描画はそのまま。
import * as T from './lib/three.module.min.js'
export function bulgariaFins(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-77-0'),name='S12 正面の細材'
 if(!base||meshes.some(m=>m.name===name))return
 const g=base.geometry,p=g.attributes.position,ix=g.index.array
 if(ix.length!==8130*3||g.groups.length)return
 const ids=[],near=new Map(),keys=new Map(),unique=new Map()
 // 端面の同一頂点を写真座標や法線に関係なくまとめる。断面は15mm角。
 function corner(i){
  if(keys.has(i))return keys.get(i)
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),key=x+z*256+y*65536
  if(!unique.has(key)){
   unique.set(key,i)
   near.set(i,new Set())
  }
  keys.set(i,unique.get(key));return keys.get(i)
 }
 const depth=i=>-.997132*(p.getX(i)+286.45)+.07565*(p.getZ(i)-15.12)
 for(let j=0;j<ix.length;j+=3){
  const a=ix[j],b=ix[j+1],c=ix[j+2]
  if(a===b||a===c||b===c)continue
  const x=p.getY(a),y=p.getY(b),z=p.getY(c)
  if(Math.max(x,y,z)-Math.min(x,y,z)<5.05)continue
  const A=depth(a),B=depth(b),C=depth(c)
  if(Math.min(A,B,C)<=.21||Math.max(A,B,C)<=.25)continue
  const s=Math.abs(x-y)<.002?a:c,t=Math.abs(x-z)<.002?a:b
  corner(a);corner(b);corner(c)
  const d=corner(s),e=corner(t)
  if(Math.abs(.015-Math.hypot(p.getX(d)-p.getX(e),p.getZ(d)-p.getZ(e)))>.001)return
  near.get(d).add(e);near.get(e).add(d)
  ids.push(j)
 }
 if(ids.length!==2080||unique.size!==2080)return
 const shift=new Float32Array(2*p.count),idx=[]
 for(const [i,k]of keys){
  if(near.get(k).size!==2)return
  const [a,b]=near.get(k)
  shift[2*i]=p.getX(k)-(p.getX(a)+p.getX(b))*.5
  shift[2*i+1]=p.getZ(k)-(p.getZ(a)+p.getZ(b))*.5
 }
 for(const j of ids)idx.push(ix[j],ix[j+1],ix[j+2])
 const geom=new T.BufferGeometry()
 for(const [key,a]of Object.entries(g.attributes))geom.setAttribute(key,a)
 geom.setAttribute('rimOffset',new T.BufferAttribute(shift,2))
 geom.setIndex(idx)
 const mat=light.material(0,base.material.uniforms.tex.value,undefined,false,true,77)
 const anchor='gl_Position=projectionMatrix*viewMatrix*world;'
 if(!mat.vertexShader.includes(anchor)||!mat.fragmentShader.includes('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'))return
 mat.uniforms.rimScale={value:0}
 mat.vertexShader='attribute vec2 rimOffset;uniform float rimScale;varying float coverage;\n'+mat.vertexShader.replace(anchor,`
  vec4 eye=viewMatrix*world;
  float ratio=clamp(-eye.z*rimScale,1.,4.);
  coverage=1./ratio;
  world.xz+=rimOffset*(ratio-1.);
  gl_Position=projectionMatrix*viewMatrix*world;`)
 mat.fragmentShader='varying float coverage;\n'+mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);','gl_FragColor=vec4(clamp(haze(result,P),0.,16.),coverage);')
 mat.transparent=true;mat.depthWrite=false;mat.side=T.FrontSide
 const m=new T.Mesh(geom,mat),viewport=new T.Vector4()
 m.name=name;m.userData.group=77;m.position.copy(base.position)
 m.onBeforeRender=(renderer,_scene,camera)=>{
  renderer.getCurrentViewport(viewport)
  mat.uniforms.rimScale.value=2*1.35/(Math.max(1,viewport.w)*camera.projectionMatrix.elements[5]*.015)
 }
 // 窓の処理が終わった後で抽出する。元の索引から全側面を除き、三角形数を増やさない。
 const keep=new ix.constructor(ix.length-idx.length)
 let k=0,a=0
 for(let j=0;j<ix.length;j+=3){
  if(ids[a]===j){a++;continue}
  keep[k++]=ix[j];keep[k++]=ix[j+1];keep[k++]=ix[j+2]
 }
 g.setIndex(new T.BufferAttribute(keep,1))
 meshes.push(m)
}
