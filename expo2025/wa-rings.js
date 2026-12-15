// C03 西側の独立看板。都市設備の同じ640三角形だけを入れ替える。
import * as T from './lib/three.module.min.js'
import {waType} from './wa-type.js'
import {waFaces,waEdges} from './wa-outline.js'
import {batch} from './scenery.js'
const x=181.99179734,z=-240.77258648,c=-.82271058,s=.56846046
const front=.17765,back=-.17599
const circles=[[-.05262,2.62977,.59803],[-.438,1.77625,.60648],[.43675,1.17996,.73271]]
const tints=[[.067,.062,.083],[.863,.049,.137],[1,.701,.086],[.329,.044,.097],[.979,.322,.061]]
function surface(){
 const xyz=[],normal=[],color=[],idx=[]
 function point(x,y,z,m,nx=0,ny=0,nz=1){
  xyz.push(x,y,z);normal.push(nx,ny,nz);color.push(...m)
  return xyz.length/3-1
 }
 function panel(loops,m,z,sign){
  const v=loops.map(loop=>loop.map(([x,y])=>new T.Vector2(x*.0001,y*.0001)))
  const triangles=T.ShapeUtils.triangulateShape(v[0],v.slice(1))
  const offset=xyz.length/3
  for(const loop of v)for(const p of loop)point(p.x,p.y,z,m,0,0,sign)
  for(const [a,b,c]of triangles)idx.push(offset+a,offset+(sign>0?b:c),offset+(sign>0?c:b))
 }
 for(const [k,loops]of waFaces){
  panel(loops,tints[k],front,1)
  panel(loops,tints[k],back,-1)
 }
 // 外周と三つの穴だけに小口がある。重なるレンズ状の区域は内部の板を持たない。
 for(const [j,row] of waEdges.entries()){
  for(let i=0;i<row.length;i++){
   const [x,y]=row[i].map(t=>t*.0001),[u,v]=row[(i+1)%row.length].map(t=>t*.0001)
   const d=(a,b,r)=>Math.abs(Math.hypot((x+u)/2-a,(y+v)/2-b)-r)
   let k=0
   if(j===0){
    if(d(...circles[1])<d(...circles[k]))k=1
    if(d(...circles[2])<d(...circles[k]))k=2
   }else{
    k=circles.findIndex(([a,b])=>Math.hypot(x-a,y-b)<.48)
   }
   const [a,b]=circles[k],shade=tints[k]
   const put=(px,py,z)=>{
    const m=(j?-1:1)/Math.hypot(px-a,py-b)
    return point(px,py,z,shade,(px-a)*m,(py-b)*m,0)
   }
   const b0=put(x,y,front),b1=put(x,y,back),b2=put(u,v,front),b3=put(u,v,back)
   idx.push(b0,b1,b2,b1,b3,b2)
  }
 }
 return make(xyz,normal,color,idx)
}
function make(xyz,normal,color,idx){
 const g=new T.BufferGeometry()
 for(const [name,data] of [['position',xyz],['normal',normal],['color',color]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
 g.setIndex(idx);g.computeBoundingSphere()
 return g
}
function prints(){
 const p=[],n=[],colors=[],idx=[]
 for(const [ink,cmds]of waType){
  const glyph=new T.ShapePath()
  for(const [t,...args]of cmds){
   const a=args.map(x=>x*.0001)
   if(t==='M')glyph.moveTo(...a)
   if(t==='L')glyph.lineTo(...a)
   if(t==='Q')glyph.quadraticCurveTo(...a)
   if(t==='C')glyph.bezierCurveTo(...a)
   if(t==='Z')glyph.currentPath.closePath()
  }
  const signed=glyph.subPaths.map(g=>T.ShapeUtils.area(g.getPoints(4))).reduce((a,b)=>a+b,0)
  for(const shape of glyph.toShapes(signed>0)){
   const {shape:edge,holes}=shape.extractPoints(5)
   const faces=T.ShapeUtils.triangulateShape(edge,holes),offset=p.length/3
   for(const q of [edge,...holes].flat()){
    p.push(q.x,q.y,front+.00065);n.push(0,0,1)
    colors.push(...(ink?[.069,.049,.054]:[.969,.944,.92]))
   }
   for(const face of faces)idx.push(...face.map(i=>i+offset))
  }
 }
 return make(p,n,colors,idx)
}
export function waRings(scene,light,ring,renderer,mobile){
 const old=ring.find(o=>o.userData.group===103&&o.userData.label==='signs')
 if(!old)return
 const {attributes:{position:p},index}=old.geometry,a=index.array
 const cuts=[]
 for(let i=0;i<a.length;i+=3){
  let hit=true
  for(let j=i;j<i+3;j++){
   const k=a[j]*3,X=p.array[k],Y=p.array[k+1],Z=p.array[k+2]
   if(X<180.9||X>182.99||Z< -241.61||Z> -240.01||Y<-.02||Y>3.24){hit=false;break}
  }
  if(hit)cuts.push(i)
 }
 if(cuts.length!==640)return
 const root=new T.Group()
 root.name='C03 三色の案内'
 root.position.set(x,0,z);root.rotation.y=Math.atan2(s,c)
 const coat=light.material(13,null,[1,1,1],true)
 const ink=light.material(9,null,[1,1,1],true)
 ink.polygonOffset=true;ink.polygonOffsetFactor=-1;ink.polygonOffsetUnits=-1
 const shell=new T.Mesh(surface(),coat),letters=new T.Mesh(prints(),ink)
 shell.name='三輪の輪郭と小口';letters.name='三列の標記'
 root.add(shell,letters)
 const posts=batch(root,light.material(10,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,40))
 for(const [cx,cz,top]of [[-.4391,.00083,1.178],[.43675,-.0074,.456]]){
  posts(cx,(top-.007)/2,cz,.1307,top+.007,.1307,0x2a292b)
 }
 posts.add()
 for(const i of cuts)a[i+1]=a[i+2]=a[i]
 index.needsUpdate=true
 scene.add(root)
 // 現地写真の映り込みは使わず、この看板位置から描いた景色を樹脂面に反射させる。
 // 視点移動の度には再描画しない。近づいた時と光の条件が変わった時だけ更新。
 const capture=new T.WebGLCubeRenderTarget(mobile?96:192,{
  type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 const cube=new T.CubeCamera(.18,6000,capture)
 cube.position.set(x,1.82,z)
 const mix={value:0},u=light.uniforms
 const mark='result=mix(result,coat,.672*grazing);'
 if(!coat.fragmentShader.includes(mark))return
 coat.uniforms.signMirror={value:capture.texture}
 coat.uniforms.signNear=mix
 coat.fragmentShader='uniform samplerCube signMirror;uniform float signNear;\n'+coat.fragmentShader.replace(mark,`
    if(signNear>0.){
     vec3 field=textureLod(signMirror,reflected,.87).rgb;
     float amount=(.061+.127*(1.-smoothstep(.06,.51,base.r))+.41*grazing)*signNear;
     result=mix(result,min(field,vec3(1.8)),amount);
     coat=mix(coat,field,signNear*.78);
    }
    ${mark}`)
 let last=''
 return (camera,loaded)=>{
  const d=camera.position.distanceTo(cube.position)
  mix.value=1-T.MathUtils.smoothstep(d,11,19)
  if(!mix.value)return
  const key=[loaded,u.skyReady.value,u.night.value,u.rain.value,u.dream.value,Math.round(u.sun.value.x*7),Math.round(u.sun.value.y*7),Math.round(u.dusk.value*5)].join('/')
  if(key===last)return
  const mirror=u.wetMirror.value,level=u.wetLevel.value
  try{
   root.visible=false;u.wetMirror.value=null;u.wetLevel.value=-100
   cube.update(renderer,scene)
   last=key
  }finally{
   root.visible=true;u.wetMirror.value=mirror;u.wetLevel.value=level
  }
 }
}
export function waBlocked(X,Z){
 const dx=X-x,dz=Z-z
 if(Math.abs(dx)>1.6||Math.abs(dz)>1.6)return false
 const u=c*dx-s*dz,v=s*dx+c*dz
 return v>-.412&&v<.412&&u> -1.265&&u<1.386
}
