// Infinite Garden – The Joy of diversity。u,v は交差する通路の中心線。
import * as T from './lib/three.module.min.js'
import {air,shade,wrap,vert,varying} from './light.js'
import {batch} from './scenery.js'
import {planting,gardenFinish} from './understory.js'

const X=36.691,Z=-54.448,Q=-.44159,c=Math.cos(Q),s=Math.sin(Q)
const Y=.022,R=5.39,M=.665,L=2.93
const V=(...p)=>new T.Vector3(...p)
const local=(x,z)=>[c*(x-X)+s*(z-Z),-s*(x-X)+c*(z-Z)]
const section=[[M,L],[1.825,2.593],[2.593,1.825],[L,M]]
const roof=u=>3.161-.278*(u-M)
const angle=axis=>axis===0?V(c,0,s):V(-s,0,c)
const radius=(x,z)=>Math.hypot(x-X,z-Z)
export function gardenTree(x,z){
  // 実測した鏡の縁、格子と一致する4本。館外の樹冠を巻き込まない。
  return (x===39.6&&z===-55.1)||(x===37.7&&z===-54.1)||
    (x===34.4&&z===-52.5)||(x===35.7&&z===-51.4)
}
export const gardenPaving=(x,z)=>radius(x,z)<R+.024
function level(x,z){
  if(radius(x,z)<=R)return Y
}
function blocked(x,z){
  let [a,b]=local(x,z)
  a=Math.abs(a);b=Math.abs(b)
  if(Math.min(a,b)<M-.187)return false
  for(let j=1;j<section.length;j++){
    const [u,v]=section[j-1],[x1,z1]=section[j]
    if((a-u)*(v-z1)+(b-v)*(x1-u)>.202*Math.hypot(v-z1,x1-u))return false
  }
  return true
}
const coords=`
uniform float captureFloor;
const float m=${M}, endWall=${L}, floorY=${Y};
const vec3 origin=vec3(${X},floorY,${Z});
const mat2 basis=mat2(${c},${s},${-s},${c});
vec3 toLocal(vec3 w){return vec3((w.xz-origin.xz)*basis,w.y-floorY).xzy;}
vec3 toWorld(vec3 p){return vec3(basis*p.xz,p.y).xzy+origin;}
float topAt(float a){return 3.161-.278*(a-m);}
`
const floorFinish=`
float sand(vec2 v){
  vec3 k=fract(v.xyx*.1031);
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}
vec3 gravel(vec2 p,float vis,float dist){
  vec2 uv=p/1.33;
  vec2 aa=max(fwidth(uv),vec2(.00002));
  vec2 d=abs(fract(uv+.5)-.5);
  vec2 lines=1.-smoothstep(vec2(.001)-aa*.6,vec2(.001)+aa*.6,d);
  float rim=1.-smoothstep(.005,.014,abs(length(p)-5.36));
  float grain=(sand(floor(p*266.)*vec2(3.9573,7.1061))-.5)*(1.-smoothstep(.5,4.8,dist));
  float stone=(sand(floor(p*92.)*vec2(8.2563,5.1869))-.5)*(1.-smoothstep(3.,13.,dist));
  float joint=max(lines.x,lines.y)*(1.-smoothstep(.012,.12,length(aa)));
  vec3 albedo=vec3(.725,.669,.585)*(.978+.24*grain+.107*stone-.251*joint-.13*rim);
  vec3 lit=vec3(.612,.658,.683)+vis*mix(vec3(.88,.844,.753),vec3(1.,.538,.322),dusk);
  return albedo*mix(lit,vec3(.264,.234,.201),max(night,after));
}`
const ground=varying+air+shade+coords+floorFinish+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 p=toLocal(P);
  float vis=lightAt(P,vec3(0.,1.,0.));
  float edge=min(abs(abs(p.x)-m),abs(abs(p.z)-m));
  float ao=(1.-smoothstep(.0,.195,edge))*smoothstep(m-.1,m+.1,max(abs(p.x),abs(p.z)))*(1.-smoothstep(2.95,3.12,length(p)));
  vec3 k=gravel(p.xz,vis,distance(P,cameraPosition))*(1.-.27*ao);
  gl_FragColor=vec4(haze(k,P),1.);
}`
const outside=`
uniform highp samplerCube forestView;
uniform float available;
vec3 grove(vec3 p,vec3 d){
  float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz);
  float t=(sqrt(max(0.,b*b-a*(dot(p.xz,p.xz)-48.3)))-b)/max(.0001,a);
  if(d.y<-.0001)t=min(t,max(.0,-p.y/d.y));
  vec3 q=vec3(basis*(p.xz+d.xz*t),p.y+d.y*t-1.64).xzy;
  vec3 wd=vec3(basis*d.xz,d.y).xzy;
  vec3 ray=normalize(mix(normalize(q+.000001),wd,smoothstep(.31,.84,d.y)));
  if(available<.5)return atmosphere(ray);
  return textureLod(forestView,ray,.14).rgb;
}`
const reflection=varying+air+shade+coords+floorFinish+outside+`
uniform vec2 mirrorAxis;
#ifdef FIRST_HIT
 uniform mat4 projection;
 uniform sampler2D first;
#endif
vec3 continuation(vec3 p, vec3 d){
  float attenuation=1.;
  vec3 faint=vec3(.0);
  for(int bounce=0;bounce<11;bounce++){
    float stepT=100.;
    vec2 axis=vec2(0.);
    float border=0.;
    for(int i=0;i<4;i++){
      vec2 a=i<2?vec2(1.,0.):vec2(0.,1.);
      float plane=i%2==0?m:-m;
      float rate=dot(d.xz,a);
      if(abs(rate)<.00001)continue;
      float t=(plane-dot(p.xz,a))/rate;
      if(t<.00015||t>=stepT)continue;
      vec3 q=p+t*d;
      float u=abs(dot(q.xz,a.yx));
      if(u<m-.04||u>endWall+.038||q.y<.0||q.y>topAt(u)+.031)continue;
      stepT=t;axis=a;
      border=min(min(u-m,endWall-u),min(q.y-.165,topAt(u)-q.y));
    }
    if(d.y<-.00001){
      float t=-p.y/d.y;
      vec3 hit=p+d*t;
      if(t>=.0&&t<stepT&&length(hit.xz)<5.39){
        float vis=lightAt(toWorld(hit),vec3(0.,1.,0.));
        return faint+attenuation*gravel(hit.xz,vis,t+float(bounce));
      }
    }
    if(stepT>90.)return faint+attenuation*grove(p,d);
    p+=stepT*d;
    if(border<.031){
      vec3 k=mix(vec3(.791,.794,.785),vec3(.211,.196,.182),max(night,after));
      return faint+attenuation*k;
    }
    d.xz=reflect(d.xz,axis);
    attenuation*=.921;
    faint+=attenuation*vec3(.003,.007,.006);
  }
  return faint+attenuation*grove(p,d);
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 p=toLocal(P),d=normalize(p-toLocal(cameraPosition));
  d.xz=reflect(d.xz,mirrorAxis);
  #ifdef FIRST_HIT
    vec4 tex=projection*vec4(P,1.);
    vec3 result=captureFloor> -19.?continuation(p,d):texture2D(first,tex.xy/tex.w*.5+.5).rgb;
  #else
    vec3 result=continuation(p,d);
  #endif
  float u=abs(dot(p.xz,mirrorAxis.yx));
  float edge=min(min(u-m,endWall-u),min(p.y-.165,topAt(u)-p.y));
  vec3 silver=vec3(.895,.938,.923)*(.88+.12*smoothstep(.028,.054,edge));
  gl_FragColor=vec4(haze(result*silver+vec3(.003,.005,.005),P),1.);
}`
const backdrop=varying+air+coords+outside+`
uniform vec3 mirrorPlane;
void main(){
  vec3 d=normalize(toLocal(P)-toLocal(cameraPosition));
  vec3 o=toLocal(cameraPosition);
  float t=(mirrorPlane.z-dot(o.xz,mirrorPlane.xy))/dot(d.xz,mirrorPlane.xy);
  gl_FragColor=vec4(grove(o+d*t,d),1.);
}`

function shape(group,light){
  const boxes=batch(group,gardenFinish(light))
  const rim=0xf3f2ef,base=0xe3e1dc
  const bar=(a,b,width,depth=width)=>boxes.bar(a,b,width,rim,depth)
  const panels=[]
  for(const axis of [0,1])for(const dir of [-1,1]){
    const positions=[],quads=[]
    function point(side,u,y){return axis?V(side*u,y,dir*M):V(dir*M,y,side*u)}
    for(const side of [-1,1]){
      const a=point(side,M,.165),b=point(side,L,.165)
      const d=point(side,M,roof(M)),e=point(side,L,roof(L))
      for(const p of [a,b,e,a,e,d])positions.push(...p.toArray())
      quads.push([a,b,e,d])
      bar(a,d,.056);bar(b,e,.056);bar(a,b,.036,.076);bar(d,e,.053,.079)
      const mid=point(side,(L+M)/2,.085)
      boxes(mid.x,mid.y,mid.z,axis?L-M+.094:.108,.17,axis?.108:L-M+.094,base)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    panels.push({g,axis,dir,quads})
  }
  // 1区画に3面。縦4列の格子、上部の半円と斜材、頂部の開いた骨組み。
  for(const sx of [-1,1])for(const sz of [-1,1]){
    function p(a,y){return V(sx*a[0],y,sz*a[1])}
    const tip=V(sx*M,roof(M),sz*M)
    const H=roof(L)
    // 屋根の扇状の受け金具と途中の補強
    const innerRail=section.map(a=>tip.clone().lerp(p(a,H),.332))
    for(let j=1;j<4;j++)bar(innerRail[j-1],innerRail[j],.025)
    boxes(sx*.754,3.107,sz*.754,.226,.037,.226,rim)
    for(let j=0;j<4;j++){
      const b=p(section[j],H)
      if(j>0&&j<3)bar(p(section[j],.155),b,.05)
      bar(b,tip,.043)
      if(!j)continue
      const start=p(section[j-1],.0),end=p(section[j],.0)
      const at=(t,h)=>start.clone().lerp(end,t).setY(h)
      boxes.bar(at(0,.082),at(1,.082),.144,base,.16)
      for(const y of [.183,.582,.983,1.383,1.785,H])bar(at(0,y),at(1,y),y===H||y<.2?.043:.023)
      for(const t of [.25,.5,.75])bar(at(t,.17),at(t,t===.5?H:1.785),.023)
      for(const [k,l] of [[0,.5],[.5,1]])bar(at(k,H),at(l,1.785),.024)
      let inner=at(.25,1.785)
      for(let k=1;k<=14;k++){
        const t=Math.PI*k/14
        const q=at(.5-.25*Math.cos(t),1.785+.31*Math.sin(t))
        bar(inner,q,.022)
        inner=q
      }
      let prev=at(0,1.785)
      for(let k=1;k<=20;k++){
        const t=Math.PI*k/20
        const q=at(.5-.5*Math.cos(t),1.785+.59*Math.sin(t))
        bar(prev,q,.025)
        prev=q
      }
    }
  }
  const frame=boxes.add()
  frame.name='白い格子と開放屋根'
  const pavement=new T.CircleGeometry(R,128).rotateX(-Math.PI/2)
  const path=new T.Mesh(pavement,new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,fragmentShader:ground}))
  path.name='円形の舗装と十字路'
  group.add(path)
  return panels
}

// パネルを上下左右・前後の視錐面で切り、画面に写る部分の外接矩形を得る。
// 顔を近づけた時も、対向する2枚を含む全幅6mに解像度を割り振らない。
function aperture(quads,frustum,origin,right,pv){
  const ndc=V()
  let xmin=1,xmax=-1,ymin=1,ymax=-1
  let left=Infinity,r=-Infinity,top=-Infinity,bottom=Infinity
  for(let points of quads){
    for(const plane of frustum.planes){
      if(!points.length)break
      const cut=[]
      let a=points[points.length-1],d=plane.distanceToPoint(a)
      for(const b of points){
        const e=plane.distanceToPoint(b)
        if((e>0)!==(d>0))cut.push(a.clone().lerp(b,d/(d-e)))
        if(e>=0)cut.push(b)
        a=b;d=e
      }
      points=cut
    }
    for(const p of points){
      ndc.copy(p).applyMatrix4(pv)
      xmin=Math.min(xmin,ndc.x);xmax=Math.max(xmax,ndc.x)
      ymin=Math.min(ymin,ndc.y);ymax=Math.max(ymax,ndc.y)
      const x=p.dot(right)-origin.dot(right)
      left=Math.min(left,x);r=Math.max(r,x)
      top=Math.max(top,p.y-origin.y);bottom=Math.min(bottom,p.y-origin.y)
    }
  }
  if(!isFinite(left))return
  return [left-.018,r+.018,top+.018,bottom-.018,(xmax-xmin)*.5,(ymax-ymin)*.5]
}
// 周辺の木・空は現在の3D会場から取得。作品内は4つの鏡面ごとに実際の視点を反転し、
// 格子・葉・外皮の裏側を局所描画する。2回目以降は向かいの鏡と敷石の交差を解く。
export function infiniteGarden(renderer,scene,light,mobile,film){
  const group=new T.Group()
  group.name='無限の庭'
  group.position.set(X,Y,Z)
  group.rotation.y=-Q
  scene.add(group)
  group.updateMatrixWorld(true)
  const parts=shape(group,light)
  planting(group,light,mobile,scene,group.position,Q)
  const env=new T.WebGLCubeRenderTarget(mobile?256:film?768:512,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const probe=new T.CubeCamera(.11,6100,env)
  probe.position.set(X,Y+1.64,Z)
  const available=wrap(0),mirrorPlane=wrap(V())
  const common={...light.uniforms,forestView:wrap(env.texture),available,mirrorPlane}
  const bg=new T.Mesh(new T.SphereGeometry(65,16,10),new T.ShaderMaterial({
    uniforms:common,vertexShader:vert,fragmentShader:backdrop,side:T.BackSide,depthWrite:false
  }))
  bg.renderOrder=-77
  bg.visible=false
  group.add(bg)
  for(const item of parts){
    const mirrorAxis=wrap(new T.Vector2(1-item.axis,item.axis))
    const mat=(front,params)=>new T.ShaderMaterial({
      uniforms:{...common,mirrorAxis,...params},defines:front?{FIRST_HIT:1}:{},
      vertexShader:vert,fragmentShader:reflection,side:T.DoubleSide
    })
    item.flat=mat(false)
    item.mesh=new T.Mesh(item.g,item.flat)
    item.mesh.name='通路の両面鏡'
    item.quads.forEach(q=>q.forEach(p=>p.applyMatrix4(group.matrixWorld)))
    item.normal=angle(item.axis)
    item.map=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,samples:mobile?0:2})
    item.project=new T.Matrix4()
    item.live=mat(true,{first:wrap(item.map.texture),projection:wrap(item.project)})
    group.add(item.mesh)
  }
  const cam=new T.PerspectiveCamera()
  const frustum=new T.Frustum(),pv=new T.Matrix4()
  const center=V(X,Y+1.6,Z),at=V(),right=V()
  const bounds=new T.Sphere(center,3.83)
  // 遠くの庭では外接球だけが画面端にかかる。鏡の8枚の四角形を
  // 構成する全頂点が同じ面の外にあるときは周囲の6方向を描かない。
  const edges=parts.flatMap(part=>part.quads.flat())
  function outside(plane){
    for(const vertex of edges)if(plane.distanceToPoint(vertex)>=-.06)return false
    return true
  }
  const previous=V(0,-999,0)
  // 初回だけ、携帯では六方向を別フレームで用意する。準備中は既存の空を使う。
  // 反射は全方向の描画後に切り替え、以後の時間更新・撮影は一括のまま。
  const staged=mobile&&!film&&renderer.isWebGLRenderer
  // 最初の一面を描いた直後に次の面のプログラムを問い合わせると、
  // 前の描画の完了を待って画面が止まる。六方向で使う材質を先にまとめる。
  let warm=staged&&renderer.extensions.has('KHR_parallel_shader_compile')
  let side=0,lighting='',first=true,pending=null
  function clearWarm(){
    if(!pending)return
    const {gl,sync}=pending
    if(sync&&!gl.isContextLost())gl.deleteSync(sync)
    pending=null
  }
  function prepareView(view){
    if(!warm)return true
    // 地図から移った最初の一枚は、新しい視点と近景の入れ替えを先にする。
    if(first){first=false;return false}
    const gl=renderer.getContext()
    if(gl.isContextLost()){clearWarm();return false}
    if(!pending){
      const batch=new T.Group(),programs=new Set()
      scene.traverseVisible(m=>{
        if(m.material&&m.layers.test(view.layers)&&(m.isMesh||m.isLine||m.isPoints||m.isSprite))batch.children.push(m)
      })
      for(const material of renderer.compile(batch,view,scene)){
        const p=renderer.properties.get(material).currentProgram
        if(p)programs.add(p)
      }
      pending={gl,programs,sync:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}
      gl.flush()
      return false
    }
    // 散策の描画中にだけ進み、離れたときにタイマーや材質参照を残さない。
    if(pending.sync&&gl.clientWaitSync(pending.sync,0,0)===gl.TIMEOUT_EXPIRED)return false
    for(const p of pending.programs)if(p.program&&!p.isReady())return false
    for(const p of pending.programs)if(p.program)p.getUniforms()
    clearWarm()
    warm=false
    return true
  }
  function firstView(key){
    if(key!==lighting){lighting=key;side=0}
    if(probe.coordinateSystem!==renderer.coordinateSystem){
      probe.coordinateSystem=renderer.coordinateSystem
      probe.updateCoordinateSystem()
    }
    probe.updateMatrixWorld(true)
    const target=renderer.getRenderTarget(),index=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
    const xr=renderer.xr.enabled,texture=env.texture,auto=texture.mipmapsAutoUpdate
    try{
      renderer.xr.enabled=false
      texture.mipmapsAutoUpdate=side===5&&auto
      const face=probe.children[side]
      renderer.setRenderTarget(env,side,probe.activeMipmapLevel)
      if(!prepareView(face))return false
      if(!renderer.autoClear&&renderer.state.buffers.depth.getReversed())renderer.clearDepth()
      renderer.render(scene,face)
      if(++side<6)return false
      texture.needsPMREMUpdate=true
      return true
    }finally{
      texture.mipmapsAutoUpdate=auto
      renderer.setRenderTarget(target,index,level)
      renderer.xr.enabled=xr
    }
  }
  let lastLight='',last=-100,count=0
  function update(camera,seconds){
    const eye=camera.position,dist=center.distanceTo(eye)
    count=0
    for(const part of parts)part.mesh.material=part.flat
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    if(dist>29){
      for(const part of parts)if(part.map.width!==1){
        part.map.setSize(1,1);part.valid=false
      }
    }
    if(dist>58||!frustum.intersectsSphere(bounds)||(!film&&dist>16&&frustum.planes.some(outside))){
      clearWarm()
      return
    }
    const u=light.uniforms
    const key=[u.night.value,u.dream.value,u.rain.value,Math.round(32*u.after.value),Math.round(32*u.dusk.value),Math.round(32*u.sun.value.x),Math.round(32*u.sun.value.z)].join('/')
    const refresh=key!==lastLight||Math.abs(seconds-last)>(dist>18?9:mobile?4:2.6)
    const saved=renderer.getRenderTarget(),oldWet=u.wetMirror.value,wetLevel=u.wetLevel.value
    const oldCapture=u.captureFloor.value
    const changed=refresh||previous.distanceToSquared(eye)>.000002
    try{
      u.wetMirror.value=null
      u.wetLevel.value=-100
      u.captureFloor.value=-200
      if(refresh){
        group.visible=false
        if(staged&&!available.value){
          if(!firstView(key))return
        }else probe.update(renderer,scene)
        group.visible=true
        lastLight=key;last=seconds;available.value=1
        for(const item of parts)item.valid=false
      }
      if(dist>16)return
      const width=film?1792:mobile?704:1280
      const fit=f=>f>.42?width:f>.17?width/2:width/4
      bg.visible=true
      const localEye=local(eye.x,eye.z)
      for(const part of parts){
        if(changed)part.valid=false
        part.on=false

        const offset=localEye[part.axis]-part.dir*M,side=Math.sign(offset),gap=Math.abs(offset)
        if(gap<.022)continue
        const n=part.normal
        cam.position.copy(eye).addScaledVector(n,-2*offset)
        cam.up.set(0,1,0)
        cam.lookAt(at.copy(cam.position).addScaledVector(n,side))
        cam.updateMatrixWorld()
        right.setFromMatrixColumn(cam.matrixWorld,0)
        const crop=aperture(part.quads,frustum,eye,right,pv)
        if(!crop)continue
        part.on=true
        const size=fit(crop[4]),height=Math.ceil(.67*fit(crop[5]))
        if(part.valid&&part.map.width===size&&part.map.height===height&&part.crop.every((q,i)=>i>=4||Math.abs(crop[i]-q)<.001))continue
        part.crop=crop
        cam.near=gap+.012
        cam.far=170
        const f=cam.near/gap
        cam.projectionMatrix.makePerspective(crop[0]*f,crop[1]*f,crop[2]*f,crop[3]*f,cam.near,cam.far)
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
        part.project.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
        mirrorPlane.value.set(1-part.axis,part.axis,part.dir*M)
        if(part.map.width!==size||part.map.height!==height)part.map.setSize(size,height)
        renderer.setRenderTarget(part.map)
        part.mesh.visible=false
        renderer.render(group,cam)
        part.mesh.visible=true
        part.valid=true
        count++
      }
      previous.copy(eye)
      for(const item of parts)if(item.on&&item.valid)item.mesh.material=item.live
    }finally{
      group.visible=true
      bg.visible=false
      for(const item of parts)item.mesh.visible=true
      renderer.setRenderTarget(saved)
      u.wetLevel.value=wetLevel;u.wetMirror.value=oldWet;u.captureFloor.value=oldCapture
    }
  }
  return {group,update,level,blocked,get captures(){return count}}
}
