// ウォータープラザの門。銀の梨地、内法、側面の鏡、梁下の開口を別々の面にする。
// https://www.lion-kenchiku.com/design/16473/
import * as T from './lib/three.module.min.js'
import {air,shade,wrap} from './light.js'
import {angle,originX,originZ,waterY,nozzles} from './basin-layout.js'
import {cladding,frame} from './arch-layout.js'
import {gateProjection,gateWall} from './gate-projection.js'
import {gateAir,gateShader} from './gate-air.js'
import {unpack} from './data.js'

const yaw=angle+frame.skew,cs=Math.cos(yaw),sn=Math.sin(yaw)
const pivot=new T.Vector3(originX,waterY,originZ)
const axis=new T.Vector3(cs,0,sn),across=new T.Vector3(-sn,0,cs)
const half=frame.width*.5,top=frame.top
const vec=a=>new T.Vector3(...a)

// この場所の外殻だけを対象とし、隣の装置、噴射盤とリングを残す。
function clearShell(meshes){
  let count=0
  for(const m of meshes){
    if(![103,205].includes(m.userData.group))continue
    const g=m.geometry,p=g.attributes.position,i=g.index
    const inside=new Uint8Array(p.count)
    for(let j=0;j<p.count;j++){
      const x=p.getX(j)-originX,y=p.getY(j)-waterY,z=p.getZ(j)-originZ
      inside[j]=y>.12&&y<17.96&&Math.abs(x*cs+z*sn)<8.656&&Math.abs(z*cs-x*sn)<1.91
    }
    const list=[]
    for(let j=0;j<i.count;j+=3){
      const a=i.array[j],b=i.array[j+1],c=i.array[j+2]
      if(inside[a]&&inside[b]&&inside[c]){count++;continue}
      list.push(a,b,c)
    }
    if(i.count!==list.length)g.setIndex(list)
  }
  return count
}
const type={pillar:0,top:1,inside:2,channel:3,slot:4,roof:5,mirror:6}
// 目地は空間を開け、奥に下地を置く。継ぎ目と斜めの端部が近距離でもつぶれないようにする。
function plates(panels,mirror){
  const positions=[],normals=[],data=[],indices=[]
  function polygon(points,n,j,id){
    const base=positions.length/3
    for(const p of points){
      positions.push(p.x,p.y,p.z)
      normals.push(n.x,n.y,n.z)
      data.push(j,id)
    }
    for(let i=2;i<points.length;i++)indices.push(base,base+i-1,base+i)
  }
  for(const [j,f] of panels.entries()){
    if((f.kind==='mirror')!==mirror)continue
    const points=f.points.map(vec),n=vec(f.normal).normalize()
    const c=points.reduce((a,p)=>a.add(p),new T.Vector3()).multiplyScalar(1/points.length)
    const whole=f.kind==='slot'||f.kind==='roof'
    const inset=points.map((p,i)=>{
      let offset=new T.Vector3()
      for(let s of [-1,1]){
        const v=points[(i+points.length+s)%points.length].clone().sub(p).normalize().cross(n)
        if(v.dot(c.clone().sub(p))<0)v.negate()
        offset.add(v)
      }
      return p.clone().addScaledVector(offset,(mirror?.0045:.0055)*2/Math.max(.01,offset.lengthSq()))
    })
    if(!whole)polygon(points.map(p=>p.clone().addScaledVector(n,-.019)),n,j,7)
    polygon(whole?points:inset,n,j,type[f.kind])
    if(!whole)for(let i=0;i<points.length;i++){
      let a=inset[i],b=inset[(i+1)%points.length]
      polygon([a,b,b.clone().addScaledVector(n,-.019),a.clone().addScaledVector(n,-.019)],n,j,7)
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('cell',new T.Float32BufferAttribute(data,2))
  return g
}
// 動的な発光データを面の色へ変換。水と柱の間の遮蔽と四次までの反射はC++で積分済み。
function indirect(panels,bin){
  const N=panels.length,K=nozzles.length+N
  const matrix=new Uint16Array(bin)
  if(matrix.length!==N*K)throw Error('門の照り返しの配列長')
  const weights=[],ind=[],sums=new Uint32Array(N+1)
  for(let i=0;i<N;i++){
    for(let j=0;j<K;j++){
      const k=matrix[i*K+j]
      if(k<28)continue
      weights.push((k/65535)**2)
      ind.push(j*3)
    }
    sums[i+1]=ind.length
  }
  const source=new Float32Array(K*3)
  const range=panels.map(f=>{
    const c=f.points.map(vec).reduce((a,p)=>a.add(p),new T.Vector3()).divideScalar(f.points.length)
    const id=f.kind==='top'?12+c.x*.293+2:(c.x<0?0:6)+Math.min(4.999,Math.max(0,c.y/2.82-.5))
    const k=f.kind==='top'?36+Math.round(8.5+c.x*1.25):(c.x<0?0:18)+Math.min(17,Math.floor(c.y/.9))
    return [Math.floor(id),id%1,['top','pillar'].includes(f.kind)?1:0,k,f.region]
  })
  const colors=new Float32Array(12*N)
  const reflected=new T.DataTexture(colors,N,3,T.RGBAFormat,T.FloatType)
  reflected.magFilter=reflected.minFilter=T.NearestFilter
  reflected.needsUpdate=true
  let last=-1
  function apply(u,t,jets,levels){
    if(!jets||u.spectacle.value<.5||u.night.value<.5||u.flying.value>.5||u.fire.value>.5||last===t)return
    last=t
    const wall=u.archLight.value
    const luma=jets.image.data
    for(let j=0;j<N;j++){
      const [a,r,z,k,region]=range[j]
      const f=wall[a],g=wall[a+1]
      source[3*j]=z*(f.x+(g.x-f.x)*r)
      source[3*j+1]=z*(f.y+(g.y-f.y)*r)
      source[3*j+2]=z*(f.z+(g.z-f.z)*r)
      const blend=region>0?levels.y:levels.x
      if(z&&blend>0){
        const p=4*(N+k+(region>0?54:0))
        for(let c=0;c<3;c++)source[3*j+c]+=(colors[p+c]-source[3*j+c])*blend
      }
    }
    for(let i=0,k=3*N;i<luma.length;i+=4){
      source[k++]=luma[i]/255
      source[k++]=luma[i+1]/255
      source[k++]=luma[i+2]/255
    }
    for(let j=0;j<N;j++){
      let r=0,g=0,b=0
      for(let a=sums[j];a<sums[j+1];a++){
        let k=ind[a],w=weights[a]
        r+=source[k]*w;g+=source[k+1]*w;b+=source[k+2]*w
      }
      colors[4*j]=r;colors[4*j+1]=g;colors[4*j+2]=b
    }
    reflected.needsUpdate=true
  }
  return {reflected,apply}
}
const vertex=`
attribute vec2 cell;
varying vec2 id;
varying vec3 P,N,A;
void main(){
  id=cell;
  P=(modelMatrix*vec4(position,1.)).xyz;
  A=position;
  N=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragment=air+shade+`
varying vec2 id;
varying vec3 P,N,A;
uniform float flying,spectacle,captureFloor;
uniform vec3 letterGate[5],archLight[17];
uniform sampler2D reflected,mirror;
uniform float mirrorSide;
${gateShader}
${gateWall}
float seed(vec2 xy){
 vec3 i=fract(xy.xyx*.1031);i+=dot(i,i.zyx+31.32);
 return fract((i.x+i.y)*i.z);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 float h=A.y,side=abs(A.x),x=A.x;
 float rough=seed(floor(263.*vec2(A.x+A.z,h-.412*A.z)));
 float near=1.-smoothstep(3.,38.,distance(cameraPosition,P));
 vec3 ray=reflect(-v,n);
 vec3 color;
 if(id.y<5.5){
   float lambert=max(0.,dot(n,sun));
   float sunlit=lightAt(P,n)*lambert;
   float gleam=pow(sat(dot(ray,sun)),44.);
   float skyVis=sat(.858+.314*n.y);
   if(id.y>1.5&&id.y<3.5)skyVis*=.64+.29*(1.-smoothstep(11.,16.,h));
   vec3 alloy=vec3(.813,.822,.844);
   vec3 worldLight=mix(vec3(.871,.901,.931),vec3(.486,.43,.414),dusk)*skyVis;
   // 照り返しのうち低い位置で空よりも水面が占める立体角の増分。
   worldLight+=vec3(.046,.041,.036)*skyVis*(1.-smoothstep(0.,14.,h));
   worldLight+=mix(vec3(.374,.319,.235),vec3(.961,.441,.174),dusk)*sunlit;
   worldLight+=vec3(.95,.823,.638)*gleam*sunlit;
   worldLight+=atmosphere(ray)*(.092+.088*pow(1.-sat(dot(n,v)),4.));
   color=alloy*worldLight;
   color*=1.+.035*(rough-.5)*near;
   if(night>.5){
     float j=id.y>1.5?(x<0.?0.:6.)+clamp(h/2.82-.5,0.,4.999):
       (id.y>.5?12.+clamp(2.+x*.293,0.,3.999):
       (x<0.?0.:6.)+clamp(h/2.82-.5,0.,4.999));
     vec3 direct=mix(archLight[int(j)],archLight[int(j)+1],fract(j));
     vec3 bounce=texelFetch(reflected,ivec2(int(id.x+.5),0),0).rgb;
     if(spectacle<.5||fire>.5){
       float up=exp(-pow(abs(h-3.2)*.129,2.));
       color=vec3(.408,.544,.607)+up*.221+vec3(.016,.116,.354)*dream+spill*.143;
     }else if(flying>.5){
       float f=clamp(2.-x*.244,0.,3.999);
       color=.965*mix(letterGate[int(f)],letterGate[int(f)+1],fract(f));
     }else{
       if(id.y<1.5)direct=gatePattern(gateFace(direct,A,id.y),A);
       float directLight=id.y<1.5?.846:id.y<2.5?.416:id.y>4.5?.18:.249;
       color=direct*directLight*.82+bounce*.62;
       if(id.y>1.5&&id.y<2.5&&x<0.)color=innerColor(color,A);
       // 梁下面では、白い上端を天面に回り込ませない。
       if(id.y>2.5&&id.y<3.5)color+=.055*eventColor;
     }
     color+=vec3(.012,.018,.034)*skyVis;
   }
   if(id.y>2.5&&id.y<3.5)color*=vec3(.412,.464,.495);
   if(id.y>3.5&&id.y<4.5)color=vec3(.012,.021,.028);
 }else if(id.y<6.5){
   float s=sign(A.x);
   vec2 uv=vec2(.5+s*A.z/4.43,(h+.4)/18.7165);
   // 竣工写真で確認した三分割と斜めの継ぎ目に沿う、面ごとの反射のずれ。
   vec2 joint=vec2(fract((A.z+1.815)/1.21),fract((17.9165-1.815+A.z-h)*.25));
   vec2 slope=(joint-.5)*vec2(.76,.92);
   vec2 bend=vec2(slope.x*(1.+slope.y),slope.y*(1.+slope.x));
   uv+=bend*vec2(.015,.004);
   vec3 env=texture2D(mirror,uv).rgb;
   if(s*mirrorSide<.5)env=atmosphere(ray);
   color=env*vec3(.853,.835,.819)+vec3(.061,.068,.075)*mix(1.,.13,night);
   // 遠方で1画素より細い目地を画素幅に従って積分。
   vec2 f=vec2((A.z+1.815)/1.21,(17.9165-1.815+A.z-h)*.25);
   vec2 pix=max(fwidth(f),vec2(.0001));
   vec2 edge=min(joint,1.-joint);
   vec2 shade=(1.-smoothstep(.002*vec2(2.,.61),.83*pix+.002*vec2(2.,.61),edge))*min(vec2(1.),vec2(.012,.005)/pix);
   color*=1.-.41*max(shade.x,shade.y);
   color+=pow(sat(dot(ray,sun)),321.)*vec3(.775,.642,.483)*(1.-night);
 }else{
   color=mix(vec3(.147,.164,.197),vec3(.027,.037,.052),night);
 }
 gl_FragColor=vec4(haze(max(vec3(0.),color),P),1.);
}`
// 観客の左右位置を鏡面で反転し、外壁の縦長の範囲だけを非対称の透視投影で描く。
export async function cascade(renderer,scene,light,meshes,mobile,film){
  const panels=cladding()
  const gi=indirect(panels,await unpack('radiosity'))
  const target=new T.WebGLRenderTarget(128,512,{
    type:renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')?T.HalfFloatType:T.UnsignedByteType,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const side=wrap(0)
  const group=new T.Group()
  const mist=gateAir(group,light,gi.reflected,mobile)
  const uniforms={...light.uniforms,...gateProjection(light).plate,gateLevels:wrap(mist.levels),reflected:wrap(gi.reflected),mirror:wrap(target.texture),mirrorSide:side}
  const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment})
  const front=new T.Mesh(plates(panels,false),material)
  const mirror=new T.Mesh(plates(panels,true),material)
  const removed=clearShell(meshes)
  if(!removed)throw Error('水上舞台の外形')
  group.name='ウォーターカスケード'
  group.position.copy(pivot)
  group.rotation.y=-yaw
  group.add(front,mirror)
  scene.add(group)
  const cam=new T.PerspectiveCamera(),targetDir=new T.Vector3(),diff=new T.Vector3()
  const clip=new T.Matrix4(),test=new T.Frustum()
  const bounds=new T.Sphere(pivot.clone().add(new T.Vector3(0,8.96,0)),12.81)
  const last=new T.Vector3(0,-2000,0)
  let token=-1,tLast=-1,flag=-1,prevMode=-1
  function capture(camera,buffer){
    const u=light.uniforms
    const p=camera.position
    diff.subVectors(p,pivot)
    const x=diff.dot(axis),z=diff.dot(across)
    const s=Math.sign(x),dist=Math.abs(x)-half
    test.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    if(dist<.025||!test.intersectsSphere(bounds))return
    const pixels=top*.5*buffer.height*camera.projectionMatrix.elements[5]/Math.max(.01,bounds.center.distanceTo(p))
    const width=Math.min(film?768:mobile?192:448,pixels>1810?768:pixels>1100?448:pixels>440?256:pixels>220?128:64)
    const t=u.time.value,active=u.spectacle.value
    const mode=u.night.value+2*u.dusk.value+4*u.after.value+u.sun.value.x
    if(!film&&target.width===width&&side.value===s&&last.distanceToSquared(p)<.00001&&mode===token&&active===prevMode&&flag===u.eventColor.value.x&&Math.abs(t-tLast)<(active?.035:.21))return
    if(width!==target.width)target.setSize(width,width*4)
    cam.position.copy(p).addScaledVector(axis,-2*s*dist)
    cam.up.set(0,1,0)
    cam.lookAt(targetDir.copy(cam.position).addScaledVector(axis,s))
    cam.updateMatrixWorld()
    cam.near=dist+.003;cam.far=5600
    const f=cam.near/dist
    cam.projectionMatrix.makePerspective((-2.215-s*z)*f,(2.215-s*z)*f,
      (top+.4-diff.y)*f,(-.4-diff.y)*f,cam.near,cam.far)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    const saved=renderer.getRenderTarget()
    group.visible=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,cam)
      last.copy(p);side.value=s;token=mode;tLast=t;flag=u.eventColor.value.x;prevMode=active
    }finally{
      renderer.setRenderTarget(saved)
      group.visible=true
    }
  }
  return {group,removed,capture,inView:f=>f.intersectsSphere(bounds),illuminate(t,jets){mist.update(t);gi.apply(light.uniforms,t,jets,mist.levels)}}
}
