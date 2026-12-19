// C03 西側の独立看板。都市設備の同じ640三角形だけを入れ替える。
import * as T from './lib/three.module.min.js'
import {waType} from './wa-type.js'
import {waFaces,waEdges} from './wa-outline.js'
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
// 108 ドイツ館案内所前。公式RL-in19の2方向。既存の三輪の脚と同じ描画に収める。
function forecourt(root,light,ring){
 const positions=[],colors=[],indices=[]
 const point=(X,Y,Z,tone)=>{
  const u=X-x,v=Z-z
  positions.push(u*c-v*s,Y,u*s+v*c)
  colors.push((tone>>16)/255,((tone>>8)&255)/255,(tone&255)/255)
  return positions.length/3-1
 }
 function face(a,b,d,e){indices.push(a,b,d,a,d,e)}
 function pipe(X,Z,h,H,r,R,tone,count=10,angle=0,cap=true){
  const a=positions.length/3
  for(let i=0;i<count;i++){
   const phi=angle+i*Math.PI*2/count,U=Math.cos(phi),V=Math.sin(phi)
   point(X+r*U,h,Z+r*V,tone);point(X+R*U,H,Z+R*V,tone)
  }
  for(let i=0;i<count;i++){
   const j=a+2*i,k=a+2*((i+1)%count)
   face(j,j+1,k+1,k)
  }
  if(cap)for(let i=1;i<count-1;i++){
   const j=a+i*2
   indices.push(a,j,j+2,a+1,j+3,j+1)
  }
 }
 // 高さ・中心・径は既存の三輪看板の支柱と同じ。
 for(const [u,v,h]of [[-.4391,.00083,1.178],[.43675,-.0074,.456]])
  pipe(x+c*u+s*v,z-s*u+c*v,-.007,h,.06535,.06535,0x2a292b,40)
 const poles=[[200.246,-224.731],[199.212,-222.926],[198.2,-221.232],[197.175,-219.575]]
 // group207の4本だけを同じ頂点で移す。別の柱・案内・旗の面を拾わない。
 const source=ring.find(m=>m.userData.group===207&&m.geometry.index?.count===15078&&m.geometry.attributes.position.count===2631)
 const selected=[]
 if(source){
  const {position:p}=source.geometry.attributes,I=source.geometry.index.array
  const inRange=i=>i>=2167&&i<=2630
  for(let j=0;j<I.length;j+=3)
   if(inRange(I[j])&&inRange(I[j+1])&&inRange(I[j+2]))selected.push(j)
  let ok=selected.length===896
  for(let i=2167;ok&&i<2631;i++){
   const [X,Z]=poles[[2,0,1,3][Math.floor((i-2167)/116)]]
   ok=Math.hypot(p.getX(i)-X,p.getZ(i)-Z)<.11&&p.getY(i)<6.25
  }
  if(ok){
   const shift=positions.length/3-2167
   for(let i=2167;i<2631;i++)
    point(p.getX(i),p.getY(i),p.getZ(i),p.getY(i)<.49?0xb3b2ad:0xc7cbd1)
   const ab=new T.Vector3(),ac=new T.Vector3(),start=new T.Vector3()
   for(const j of selected){
    // 竿頭の圧縮で一直線になった2面は追加しない。
    start.fromBufferAttribute(p,I[j])
    ab.fromBufferAttribute(p,I[j+1]).sub(start)
    ac.fromBufferAttribute(p,I[j+2]).sub(start)
    if(ab.cross(ac).lengthSq()>1e-18)indices.push(I[j]+shift,I[j+1]+shift,I[j+2]+shift)
   }
   for(const [j,[X,Z]]of poles.entries()){
    const angle=Math.atan2(-.51,.86)+Math.PI/4
    pipe(X,Z,0,.025,.248,.248,0xa5abb0,4,angle)
    for(let i=0;i<4;i++){
     const u=angle+i*Math.PI/2
     pipe(X+.182*Math.cos(u),Z+.182*Math.sin(u),.024,.049,.016,.016,0x737980,6)
    }
    const sign=j===2?-1:1
    const r=Math.hypot(X-200.077,Z+231.335),a=(X-200.077)/r,b=(Z+231.335)/r
    pipe(X-.089*b*sign,Z+.089*a*sign,.43,6.19,.0055,.0055,0x9ba3ac,5)
    for(const h of [4.91,6.022])pipe(X,Z,h-.014,h+.014,.102,.102,0xb9bfc5,10)
    drape(X,Z,j,sign,a,b)
   }
  }else selected.length=0
 }
 // 477-1の垂れた布の見付。第2旗の紋は読めない。青地のみ。
 // 写真に写らない風速・周期は設定しない。日章・白地の青い波も布面を分割して着色。
 function drape(X,Z,j,sign,nx,nz){
  const cloth=(u,v,tone)=>{
   const fold=Math.sin(u*10.6+v*4.8+.76*j)
   const across=sign*(.089+u*(.12+.132*v+.062*fold)*(j===2?.46:1))-(j===1?.113*u:0)
   const back=u*(.46-.86*v+.073*Math.sin(u*5+v*9))
   const height=6.022-1.112*v-u*(1.595-.238*v)+u*fold*.041
   return point(X-nz*across+nx*back,height,Z+nx*across+nz*back,tone)
  }
  const white=0xf6f5ef
  const rows=j===0?6:j===1?6:j===2?16:30
  const cols=j<2?8:18
  // 布の折れを連続させる。色の境だけ頂点を分け、印の縁をぼかさない。
  const cache=new Map()
  function corner(i,k,tone){
   const id=(k*(cols+1)+i)*16777216+tone
   if(!cache.has(id))cache.set(id,cloth(i/cols,k/rows,tone))
   return cache.get(id)
  }
  for(let v=0;v<rows;v++){
   const t=(v+.5)/rows
   for(let i=0;i<cols;i++){
    const d=((i+.5)/cols-.5)*1.5,h=t-.5
    let tone=white
    if(j===0)tone=t<1/3?0x202228:t<2/3?0xc62f2e:0xf3b325
    if(j===1)tone=0x287fc2
    if(j===2&&d*d+h*h<.09)tone=0xb8223e
    if(j===3&&d*d+h*h<.11){
     const f=h-.021*Math.sin(15*d)
     if(Math.abs(f-.135*Math.round(f/.135))<.049)tone=0x204780
    }
    face(corner(i,v,tone),corner(i+1,v,tone),corner(i+1,v+1,tone),corner(i,v+1,tone))
   }
  }
 }
 // 黒い平ベルト、及び青白の横棒。竿をまたがず実写で連続する区間だけ。
 function span(A,B,height,width,depth,tone,begin=0,end=1){
  const [X,Z]=A,dx=B[0]-X,dz=B[1]-Z,w=.5*width/Math.hypot(dx,dz)
  const k=positions.length/3
  for(const t of [begin,end])for(const a of [-1,1])for(const h of [-depth/2,depth/2])
   point(X+dx*t+dz*w*a,height+h,Z+dz*t-dx*w*a,tone)
  face(k,k+4,k+5,k+1);face(k+2,k+3,k+7,k+6)
  face(k,k+2,k+6,k+4);face(k+1,k+5,k+7,k+3)
 }
 const black=0x222228
 const stands=[[203.061,-224.069],[201.71,-225.199],[200.695,-226.126],[199.707,-226.662],[200.52,-223.098],[199.354,-221.18],[198.12,-219.59],[198.9,-227.439],[197.711,-228.32],[196.346,-229.408],[197.184,-226.922],[196.248,-225.127],[195.234,-223.426],[194.341,-222.021],[192.61,-220.6],[190.716,-219.152]]
 for(const [i,[X,Z]]of stands.entries()){
  pipe(X,Z,i===3?.016:0,.032,.189,.168,0x2b2b31,14)
  pipe(X,Z,.031,.852,.029,.029,black,8,0,false)
  pipe(X,Z,.852,.944,.043,.043,0x191a20,10)
 }
 for(const line of [[0,1,2,3],[1,4,5,6],[7,8,9],[8,10,11,12,13,14,15]])
  for(let j=1;j<line.length;j++)span(stands[line[j-1]],stands[line[j]],.898,.009,.049,black)
 // 第一列端、黒い台のすぐ後ろの銀色の円板。台の上下を分ける。
 pipe(199.677,-226.442,0,.016,.223,.219,0xabaeb2,18)
 const cones=[[206.04,-228.773],[206.614,-228.454],[207.799,-227.252],[208.778,-226.262],[210.416,-224.822],[211.399,-223.837],[213.107,-222.252],[214.75,-220.624],[215.57,-219.696],[217.282,-217.876],[218.061,-217.097],[219.76,-215.397],[220.657,-214.435]]
 for(const [X,Z]of cones){
  const angle=Math.atan2(Z,X)+Math.PI/4
  pipe(X,Z,0,.043,.238,.231,0x242932,4,angle)
  for(const [lo,hi,tone]of [[.043,.398,0x038dc8],[.398,.489,0xe9f0f2],[.489,.55,0x0399d0],[.55,.63,0xe9f0f2],[.63,.697,0x0087bc]])
   pipe(X,Z,lo,hi,.145-.154*lo,.145-.154*hi,tone,10,angle,hi===.697)
 }
 for(const [a,b]of [[1,2],[3,4],[5,6],[6,7],[8,9],[10,11]])
  for(let i=0;i<9;i++)span(cones[a],cones[b],.624,.028,.028,i%2?0x1974b7:0xe3ecf0,i/9,(i+1)/9)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
 const group=new T.Mesh(geo,light.material(10,null,[1,1,1],true))
 group.name='ドイツ館の三輪の脚と案内所側の旗・列柵・青コーン'
 root.add(group)
 if(selected.length){
  const index=source.geometry.index,I=index.array
  for(const j of selected)I[j+1]=I[j+2]=I[j]
  index.needsUpdate=true
 }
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
 forecourt(root,light,ring)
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
