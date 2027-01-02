import {shoreline} from './yume-coast.js'
import {lampReflections} from './lamp-wakes.js'
import {basinView} from './basin-view.js'
import {stationOpening,stationCut} from './yumeshima.js'
import {sumitomoOpening} from './sumitomo.js'
import {eastOpening} from './east-stage.js'
import {inochiOpening} from './inochi.js'
import {reflectiveInterface} from './micro.js'
import {splashField,seaMesh,oscillate,spectrum} from './hydrodynamics.js'
import {basins} from './basins.js'
import {pond} from './pond.js'
import * as T from './lib/three.module.min.js'
import {shade,air,varying,wrap} from './light.js'
const sea=-1.15
export function island(scene,light,park){
  const shape=shoreline(scene,light)
  park.surface(scene,light,shape)
  inochiOpening(shape)
  eastOpening(shape)
  sumitomoOpening(shape)
  stationOpening(shape)
  const surface=new T.Mesh(new T.ShapeGeometry(shape),light.material(1))
  surface.rotateX(-Math.PI/2)
  scene.add(surface)
  surface.name='夢洲の地面'
}
export async function water(renderer,scene,light,mobile,film,jets,parkMap,arch){
  const hdr=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')
  const type=hdr?T.HalfFloatType:T.UnsignedByteType
  const make=()=>new T.WebGLRenderTarget(2,2,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,type})
  const street=make(),fb=make()
  const cam=new T.PerspectiveCamera(),reflected=new T.Matrix4()
  fb.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
  const simulation=splashField(renderer,mobile,hdr,jets)
  const shared={reflection:wrap(fb.texture),mirrored:wrap(reflected)}
  const uniforms={...light.uniforms,...shared,mirrorDepth:wrap(fb.depthTexture),nearFar:wrap(new T.Vector2()),
    seaReady:wrap(0),seaBlend:wrap(0),impactMap:simulation.uniform,hasSplash:simulation.hasSplash}
  const hydrology=oscillate+`
    uniform sampler2D impactMap;
    uniform float hasSplash;
    vec3 impulse(vec2 coord){
      return textureLod(impactMap,coord,0.).rgb;
    }
    vec3 longWaves(vec2 p,float footprint){
      vec3 sum=vec3(0.);
      `+spectrum(false,mobile)+`
      return sum*openSea(p);
    }`
  lampReflections(jets,simulation,hydrology,mobile)
  const surface=new T.Mesh(seaMesh(mobile),new T.ShaderMaterial({
    uniforms,
    vertexShader:varying+`uniform float time;`+hydrology+`
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      float span=.67+smoothstep(215.,680.,length(P.xz-vec2(-50.,207.)))*7.;
      P.y+=longWaves(P.xz,span).x;
      if(hasSplash>.5)P.y+=impulse(localWater(P.xz)).r;
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:varying+air+shade+hydrology+reflectiveInterface+`
    uniform sampler2D reflection,mirrorDepth;
    uniform float seaReady,seaBlend;
    uniform vec2 nearFar;
    uniform mat4 mirrored;
    float hash(vec2 pos){
      vec3 m=fract(vec3(pos.xyx)*.1031);
      m+=dot(m,m.yzx+33.33);
      return fract((m.x+m.y)*m.z);
    }
    float noise(vec2 x){
      vec2 f=fract(x);
      f=f*f*(3.-2.*f);
      vec2 i=floor(x);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    vec3 shortWaves(vec2 p,float footprint){
      vec3 sum=vec3(0.);
      `+spectrum(true,mobile)+`
      return sum;
    }
    float forwardDepth(vec2 uv){
      float z=textureLod(mirrorDepth,uv,0.).r;
      return nearFar.x/(1.-z*(1.-nearFar.x/nearFar.y));
    }
    // 鏡像カメラの深度から反射先までの距離を推定し、傾いた局所法線で光線を折り返す。
    vec3 radiance(vec3 ray,vec3 view,float roughness,out float skyWeight){
      // 降りた先で海の鏡を省いたら、上空の投影・深度・色を読まずに今の空を映す。
      if(seaReady<.5){
        skyWeight=1.;
        return atmosphere(ray);
      }
      vec4 base=mirrored*vec4(P,1.);
      vec2 uv=base.xy/base.w*.5+.5;
      vec3 plane=vec3(-view.x,view.y,-view.z);
      float forward=max(dot(plane,vec3(mirrored[0].w,mirrored[1].w,mirrored[2].w)),.25);
      float depth=forwardDepth(uv);
      float travel=clamp((depth-base.w)/forward,.03,1800.);
      vec4 hit=mirrored*vec4(P+ray*travel,1.);
      vec2 bent=hit.xy/max(.001,hit.w)*.5+.5;
      float alt=forwardDepth(bent);
      float valid=smoothstep(base.w*.87,base.w*.999,alt);
      vec2 q=mix(uv,bent,valid);
      vec2 edge=smoothstep(vec2(.002),vec2(.051),min(q,1.-q));
      q=clamp(mix(uv,q,edge.x*edge.y),.002,.998);
      skyWeight=smoothstep(730.,1660.,max(alt,depth));
      float show=waterNight*(1.-smoothstep(74.,118.,length(P.xz-vec2(-78.,229.48))));
      float lod=.16+roughness*1.72+.682*show;
      vec3 color=textureLod(reflection,q,lod).rgb;
      vec3 soft=textureLod(reflection,q,lod+1.73).rgb;
      vec3 hitRGB=mix(color,soft,.09+roughness*.32);
      if(show>0.){
        // 近くの水柱や灯具が背後の構造物の深度で極端に横へ飛ばないよう、細い反射を面積で平均する。
        vec3 nearRGB=textureLod(reflection,mix(uv,q,.16),lod+.68).rgb;
        hitRGB=mix(hitRGB,nearRGB,.38*show);
      }
      if(seaBlend<1.){
        skyWeight=mix(1.,skyWeight,seaBlend);
        hitRGB=mix(atmosphere(ray),hitRGB,seaBlend);
      }
      return hitRGB;
    }
    void main(){
      ${stationCut}
      vec3 view=normalize(cameraPosition-P);
      float r=distance(P,cameraPosition);
      vec2 p=P.xz;
      float pixel=max(length(dFdx(p)),length(dFdy(p)));
      // 近い水面ほど細い毛管波を残し、画素より小さくなるにつれて鏡像の粗さに移す。
      float footprint=min(pixel,.0014*r+.015);
      vec3 low=longWaves(p,footprint);
      vec3 cap=shortWaves(p,.65*footprint);
      float wind=.165+.19*noise(p*.056+time*.046)+.16*rain;
      float ocean=openSea(p);
      float sheltered=1.-smoothstep(.266,.917,ocean);
      float still=night*sheltered*(1.-hasSplash)*(.27+.58*noise(p*.044+time*.021));
      // 堤の内側は、夕方の公式写真（834-1、846-3）では鏡、昼の動画2本ではさざ波。その間の弱い波にする。沖も遠くほど波が細かくならされる。
      // 堤の線は yume-coast.js の内水面の岸（opposite）と同じ。
      float inner=min(min(646.+(p.x-129.)*.0799-p.y,(646.-p.y)*.843-(p.x-129.)*.538),(p.x+629.)*.866-(p.y-187.)*.4995);
      float pond=smoothstep(-6.,6.,inner);
      float calm=(1.-night)*(1.-hasSplash)*max(pond*mix(.16+.34*noise(p*.017+time*.012),.80,dusk),.45*smoothstep(250.,1500.,r));
      vec2 slope=(low.yz*(.34+.27*ocean)+cap.yz*wind*ocean)*(1.-still*.799)*(1.-calm);
      // 着水の履歴は波の減衰だけに使う。水面には勾配に応じた反射を残す。
      if(hasSplash>.5){
        vec2 uv=localWater(p);
        vec2 px=1./vec2(textureSize(impactMap,0));
        vec2 grad=vec2(impulse(uv+vec2(px.x,0)).r-impulse(uv-vec2(px.x,0)).r,
                       impulse(uv+vec2(0,px.y)).r-impulse(uv-vec2(0,px.y)).r);
        grad/=512.*px.x;
        slope+=mat2(.95994,.28019,-.28019,.95994)*grad;
        slope+=cap.yz*min(.38,2.6*length(grad));
      }
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
      vec3 ray=reflect(-view,n);
      float alpha=sat(.03+wind*.31+.49*smoothstep(.072,1.5,pixel));
      float skyWeight;
      vec3 mirror=radiance(ray,view,alpha,skyWeight);
      float nv=sat(dot(n,view));
      float fres=fresnelDielectric(nv,1.,1.333);
      float reef=noise(p*.023);
      // 昼の水の色は、動画 vpPcCDuBP5g（900、1020秒）と PJ9Ier-RM2I（910秒）に共通する、くすんだ緑がかった灰色。
      vec3 c=mix(vec3(.285,.352,.290),vec3(.365,.412,.345),reef);
      c=mix(c,vec3(.033,.117,.21),dusk*.82+smoothstep(400.,2000.,r)*.18);
      c=mix(c,vec3(.009,.024,.045),night);
      float sh=night>.5?1.:lightAt(P,vec3(0.,1.,0.));
      c*=.43+.57*sh;
      float lantern=(.095+.169*still)*night+.033*dusk;
      c=sqrt(mix(c*c,mirror*mirror,fres+(1.-fres)*lantern));
      c*=1.-waterNight*.29*smoothstep(138.,189.,P.z-.292*P.x);
      float sunray=sat(dot(ray,sun));
      c+=vec3(1.,.84,.59)*(pow(sunray,1490.)*2.35+pow(sunray,212.)*.33)*sh*(1.-night)*(1.-after)*(.21+.79*skyWeight);
      c+=vec3(.98,.453,.147)*dusk*(1.-night)*(1.-after)*pow(sunray,34.)*.225;
      if(night>.5){
        c+=spill*vec3(.133,.122,.112)*(.58+.45*noise(p*.95+time))*exp(-abs(P.z-298.)*.007);
        if(dream>.5){
          float moon=sat(dot(ray,normalize(vec3(-.61,.213,-1.))));
          c+=vec3(.947,.827,.61)*pow(moon,986.)*.64;
          float life=noise(p*.067+sin(.14*time)*.31);
          float crest=smoothstep(.046,.12,length(slope))+.33*smoothstep(.001,.007,cap.x);
          float light=.042+.59*crest*life;
          c+=vec3(.017,.677,.926)*light*(.22+.78*reef)*(.2+.79*exp(-r*.005));
        }
      }
      gl_FragColor=vec4(haze(c,P),1.);
    }`
  }))
  surface.position.y=sea
  surface.visible=false
  scene.add(surface)
  const up=new T.Vector3(),target=new T.Vector3()
  const park=pond(scene,light,shared,parkMap)
  const basinMirror=make(),poolProjection=new T.Matrix4()
  const pools=await basins(scene,light,{reflection:wrap(basinMirror.texture),mirrored:wrap(poolProjection)})
  const land=scene.getObjectByName('夢洲の地面')
  // 実測高の違う水盤が同じ反射カメラを奪い合わないよう、各水位の投影を別々に維持する。
  const surfaces=new Map(),frustum=new T.Frustum(),clip=new T.Matrix4()
  for(const obj of park.patches){
    const k=obj.level.toFixed(3)
    if(!surfaces.has(k))surfaces.set(k,{level:obj.level,target:make(),projection:new T.Matrix4(),band:2,objs:[]})
    const sheet=surfaces.get(k),mat=obj.mesh.material.uniforms
    sheet.objs.push(obj)
    mat.reflection=wrap(sheet.target.texture)
    mat.mirrored=wrap(sheet.projection)
  }
  function reflectView(camera,level,overScan){
      cam.copy(camera,false)
      cam.zoom/=overScan
      cam.updateProjectionMatrix()
      cam.position.y=2*level-camera.position.y
      camera.getWorldDirection(target);target.y*=-1
      up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1
      cam.up.copy(up)
      cam.lookAt(target.add(cam.position));cam.updateMatrixWorld()
  }
  // 最初の鏡に入る物も一緒に準備。実描画と同じ水位、向き、画角。
  function seaVisible(render,p,r=Math.hypot(p.x-10.61,p.z+103.85)){return render&&!(r<96&&p.y<48)}
  let poolLayer=false
  // M棟の折り返し階段。海側には踊り場の壁と昇降機があり、反対側の窓の先は内陸。
  // 画面の四隅を含む全視線が北向きの時に限り、南側の海面用の会場全体の反射描画を省く。
  function lookingInland(camera){
    const {x,y,z}=camera.position
    if(x<158||x>171||z<207||z>222||y<1.54||y>6.27||film||camera.view?.enabled||!camera.isPerspectiveCamera)return false
    const u=47.1168+(.82913*(x-181.6087)-.55905*(z-236.209))/1.0075
    const v=(-.55905*(x-181.6087)-.82913*(z-236.209))/1.0155
    if(u<43.12||u>46.69||v<24.33||v>30.28)return false
    const e=camera.matrixWorld.elements,k=camera.projectionMatrix.elements
    if(k[8]!==0||k[9]!==0)return false
    return -e[10]+Math.abs(e[2]/k[0])+Math.abs(e[6]/k[5])<-.025
  }
  const draw=(camera,render=true,targetBuffer)=>{
    uniforms.seaReady.value=0
    const inland=lookingInland(camera)
    const p=camera.position,u=light.uniforms
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const poolView=pools.update(p,frustum),grove=park.update(p)
    u.wetLevel.value=-100
    simulation.step(jets.material.uniforms.time.value,jets.visible)
    u.wetMirror.value=null
    function mirrorPass(level,buffer,transform,scale,overScan){
      const w=Math.max(2,Math.ceil(targetBuffer.width*scale)),h=Math.max(2,Math.ceil(targetBuffer.height*scale))
      if(buffer.width!==w||buffer.height!==h)buffer.setSize(w,h)
      reflectView(camera,level,overScan)
      transform.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
      uniforms.nearFar.value.set(cam.near,cam.far)
      u.captureFloor.value=level+.002
      const hideLand=(buffer===basinMirror||buffer===street)&&land.visible
      if(hideLand)land.visible=false
      try{
        renderer.setRenderTarget(buffer)
        renderer.render(scene,cam)
      }finally{
        if(hideLand)land.visible=true
        u.captureFloor.value=-200
        renderer.setRenderTarget(null)
      }
      // 水盤・池・路面も同じカメラを使う。海の描画が終わった時だけ有効にする。
      if(buffer===fb)uniforms.seaReady.value=1
    }
    const rForest=Math.hypot(p.x-10.61,p.z+103.85)
    if(!inland&&seaVisible(render,p,rForest)){
      // 会場南端・高度・森の境界から1mかけて現在の空と実際の反射をつなぐ。
      const outside=Math.max(rForest-96,p.y-48)
      const reach=film?outside:Math.min(outside,Math.max(p.y-18,p.z-80))
      uniforms.seaBlend.value=T.MathUtils.smoothstep(reach,0,1)
      mirrorPass(sea,fb,reflected,film?.96:mobile?.64:.835,1.12)
    }
    // カスケードの鏡にも水盤が映り得る。水中灯・噴霧の可視判定は変更しない。
    if(poolView&&(arch.inView(frustum)||basinView(pools.water,frustum))){
      mirrorPass(.036,basinMirror,poolProjection,film?.9:mobile?.526:.712,1.12)
    }
    for(const sheet of surfaces.values()){
      let dist=Infinity
      for(const {bounds,mesh} of sheet.objs){
        mesh.material.uniforms.pondReady.value=0
        mesh.visible=frustum.intersectsBox(bounds)
        if(mesh.visible)dist=Math.min(dist,bounds.distanceToPoint(p))
      }
      if(!grove||dist>78||dist>42&&p.y<8)continue
      // 手前に寄る時の解像度は従来通り。遠ざかる時だけ余裕を設けて境界付近の再確保を防ぐ。
      const band=dist<=19+(!film&&sheet.band===0?1.5:0)?0:dist<=40+(!film&&sheet.band<2?1.5:0)?1:2
      sheet.band=band
      const k=band===0?(film?.91:mobile?.53:.748):band===1?.454:.26
      mirrorPass(sheet.level,sheet.target,sheet.projection,k,1.093)
      for(const {mesh} of sheet.objs)mesh.material.uniforms.pondReady.value=1
    }
    const rain=u.rain.value>.5,evening=u.night.value>.5||u.after.value>.087
    if((rain&&p.y<114)||(evening&&p.y<16&&rForest>42)){
      const r=Math.hypot(p.x,p.z)
      const roof=r>306&&r<338&&p.y>12.6&&p.y<27
      const level=roof?12.43:parkMap.ground(p.x,p.z)+.012
      u.wetLevel.value=level
      const width=rain?(film?.76:mobile?.48:.67):(film?.62:mobile?.364:.464)
      mirrorPass(level,street,u.wetProjection.value,width,rain?1.045:1.184)
      u.wetMirror.value=street.texture
    }else u.wetLevel.value=-100
    renderer.setRenderTarget(targetBuffer)
    surface.visible=!inland
    pools.water.visible=true
    park.water.visible=true
    try{
      arch.capture(camera,targetBuffer)
      renderer.render(scene,camera)
    }finally{hideWater()}
  }
  function hideWater(){
    surface.visible=false
    pools.water.visible=false
    park.water.visible=false
    poolLayer=pools.layer.visible
    pools.layer.visible=false
  }
  // 水面は鏡像に入り込まないよう、画面を描く間だけ表示している。
  // 入口の視野に入る分は通常の地形と同時に準備できるようにする。
  draw.firstSurfaces=(batch,view,p)=>{
    if(view.intersectsObject(surface))batch.children.push(surface)
    for(const m of pools.water.children){
      const sphere=m.geometry?.boundingSphere
      if(sphere&&sphere.distanceToPoint(p)<136&&view.intersectsSphere(sphere))batch.children.push(m)
    }
    for(const {bounds,mesh} of park.patches)if(view.intersectsBox(bounds))batch.children.push(mesh)
  }
  draw.firstMirror=(camera,render)=>{
    if(lookingInland(camera)||!seaVisible(render,camera.position))return null
    reflectView(camera,sea,1.12)
    return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  }
  draw.photoWater=on=>{
    surface.visible=pools.water.visible=park.water.visible=on
    pools.layer.visible=on&&poolLayer
  }
  return draw
}
