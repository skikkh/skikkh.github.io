// 平面ガラス。見ている側を法線とし、窓の四隅を反射カメラの上下左右の境界に使う。
// 反射図は近くの一面に限定。裏側、画面外、遠景、動かないカメラでは描き直さない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'

const mirrors=new WeakMap()
export function pane(scene,group,light,center,angle,width,height,mobile){
  const cos=Math.cos(angle),sin=Math.sin(angle),pt=new T.Vector3(...center)
  const n=new T.Vector3(-sin,0,cos),u=new T.Vector3(cos,0,sin)
  const uniforms={...light.uniforms,mirrorPage:wrap(null),mirrorAmount:wrap(0)}
  const mat=new T.ShaderMaterial({
    uniforms,vertexShader:vert,fragmentShader:varying+air+`
    uniform sampler2D mirrorPage;
    uniform float mirrorAmount;
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 v=normalize(cameraPosition-P),n=normalize(toolNormal);
      float cosI=sat(dot(v,n)),f=.047+.953*pow(1.-cosI,5.);
      vec3 r=reflect(-v,n);
      vec3 env=atmosphere(r)*smoothstep(-.36,.12,r.y)*.64;
      vec3 reflected=texture2D(mirrorPage,vec2(1.-U.x,U.y)).rgb;
      vec3 optical=mix(env,reflected,mirrorAmount);
      vec3 c=vec3(.016,.021,.032)*mix(1.,.24,night)+optical*sqrt(f)*vec3(.96,.985,1.);
      gl_FragColor=vec4(haze(c,P),1.);
    }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),mat)
  mesh.position.copy(pt)
  mesh.rotation.y=-angle
  mesh.name='縦型表示器・消灯時の保護ガラス'
  group.add(mesh)
  const mirror=new T.PerspectiveCamera(),view=new T.Matrix4(),frustum=new T.Frustum()
  const sphere=new T.Sphere(pt,Math.hypot(width,height)/2)
  const ray=new T.Vector3(),last=new T.Vector3(1e5,0,0)
  let previous=NaN,clock=-100,rt
  const update=(renderer,camera,available)=>{
    const eye=camera.position
    ray.subVectors(eye,pt)
    const d=ray.dot(n),dist=ray.length()
    if(dist>32){
      if(rt){
        uniforms.mirrorAmount.value=0
        uniforms.mirrorPage.value=null
        rt.dispose()
        rt=undefined
      }
      return
    }
    if(d<=.018||!group.visible||dist>=19){
      uniforms.mirrorAmount.value=0
      return
    }
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(!frustum.setFromProjectionMatrix(view).intersectsSphere(sphere))return
    const now=performance.now()
    const lift=uniforms.dusk.value+uniforms.after.value+2*uniforms.night.value
    const moved=last.distanceToSquared(eye)
    const fade=1-T.MathUtils.smoothstep(dist,11,19)
    uniforms.mirrorAmount.value=fade
    if(rt&&previous===lift&&(moved<.000012||now-clock<(mobile?62:32)&&moved<.006))return
    // 前回像のある面は次の順番まで維持。未転送の面に空の反射図を貼らない。
    if(!available){
      if(!rt)uniforms.mirrorAmount.value=0
      return false
    }
    if(!rt){
      // 画面全体の解像度には依存させない。
      const w=mobile?208:400
      rt=new T.WebGLRenderTarget(w,Math.round(w*height/width),{depthBuffer:true,stencilBuffer:false})
      rt.texture.name='縦型表示器・近景'
      rt.texture.generateMipmaps=true
      rt.texture.minFilter=T.LinearMipmapLinearFilter
      rt.texture.anisotropy=mobile?2:4
      uniforms.mirrorPage.value=rt.texture
    }
    const x=ray.dot(u),y=ray.y,clip=d+.009,k=clip/d
    mirror.position.copy(eye).addScaledVector(n,-2*d)
    mirror.lookAt(eye)
    mirror.updateMatrixWorld()
    mirror.near=clip
    mirror.far=1700
    mirror.projectionMatrix.makePerspective(k*(x-width*.5),k*(x+width*.5),k*(height*.5-y),k*(-height*.5-y),clip,mirror.far)
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    const target=renderer.getRenderTarget()
    mesh.visible=false
    try{
      renderer.setRenderTarget(rt)
      renderer.render(scene,mirror)
      last.copy(eye)
      previous=lift
      clock=now
    }finally{
      mesh.visible=true
      renderer.setRenderTarget(target)
    }
    return true
  }
  let groupState=mirrors.get(scene)
  if(!groupState)mirrors.set(scene,groupState={list:[],next:0,mobile})
  groupState.list.push(update)
}

export function reflectPanes(renderer,scene,camera){
  const state=mirrors.get(scene)
  if(!state)return 0
  const {list,next,mobile}=state
  let count=0
  for(let j=0;j<list.length;j++){
    const i=(j+next)%list.length
    // 更新を譲った面も毎回視野と距離を判定し、遠ざかったら描画先を解放。
    if(list[i](renderer,camera,!mobile||count===0)){
      count++
      if(mobile)state.next=(i+1)%list.length
    }
  }
  return count
}
