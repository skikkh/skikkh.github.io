import * as T from './lib/three.module.min.js'
import {track} from './chuo-trip.js'

// 側窓・運転室仕切り・前面のうち視線の先の一面だけを鏡映描画する。鏡面外のガラスには色と斜入射の反射率のみを適用。
export function sideGlass(){
 const eye=new T.PerspectiveCamera(),toward=new T.Vector3(),target=new T.Vector3()
 const plane=new T.Plane(),corner=new T.Vector4(),clip=new T.Vector4()
 const uniforms={mirror:{value:null},axis:{value:new T.Vector3(0,0,1)},planePos:{value:0},amount:{value:0}}
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.FrontSide,uniforms,
   vertexShader:`
    varying vec4 projected;
    varying vec3 at;
    void main(){
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      vec4 world=modelMatrix*p;
      at=world.xyz;
      projected=projectionMatrix*viewMatrix*world;
      gl_Position=projected;
    }`,
   fragmentShader:`
    uniform sampler2D mirror;
    uniform vec3 axis;
    uniform float planePos,amount;
    varying vec4 projected;
    varying vec3 at;
    void main(){
      vec2 uv=projected.xy/projected.w*.5+.5;
      float angle=1.-abs(dot(normalize(cameraPosition-at),axis));
      float valid=1.-smoothstep(.035,.09,abs(dot(at,axis)-planePos));
      float mixLight=valid*amount;
      vec3 refl=texture2D(mirror,vec2(1.-uv.x,uv.y)).rgb;
      gl_FragColor=vec4(mix(vec3(.08,.165,.172),refl,mixLight),.099+.155*angle*angle+mixLight*(.081+.18*angle*angle));
      #include <colorspace_fragment>
    }`
 })
 mat.forceSinglePass=true
 let buffer=null
 function reflect(renderer,camera,s,root,scene){
   uniforms.amount.value=0
   if(!renderer.isWebGLRenderer||s.level||s.ramp||Math.abs(root.position.x)>1)return
   camera.getWorldDirection(toward)
   const face=s.inside?54.53:56.106
   const front=(s.inside?Math.abs(s.x)>50.2&&s.x*toward.x>0:Math.abs(s.x)>face+.24&&s.x*toward.x<0)&&Math.abs(toward.x)>.55
   if(!front&&(Math.abs(toward.z)<.12||!s.inside&&(s.z-root.position.z)*toward.z>=0))return
   const axis=front?'x':'z'
   const direction=front?Math.sign(s.x):s.inside?Math.sign(toward.z):Math.sign(s.z-root.position.z)
   const n=s.inside?direction:-direction
   const planePos=front?direction*face:s.side*track+direction*1.347
   if((planePos-camera.position[axis])*n<.12)return
   if(!buffer)buffer=new T.WebGLRenderTarget(512,384,{depthBuffer:true})
   eye.position.copy(camera.position);eye.position[axis]=2*planePos-camera.position[axis]
   toward[axis]*=-1
   eye.lookAt(target.copy(eye.position).add(toward))
   eye.updateMatrixWorld()
   eye.projectionMatrix.copy(camera.projectionMatrix)
   // 斜めの近クリップ面を窓の室内側に合わせ、外板を鏡映から外す。
   plane.normal.set(0,0,0)[axis]=-n;plane.constant=planePos*n-.051
   plane.applyMatrix4(eye.matrixWorldInverse)
   clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
   const p=eye.projectionMatrix.elements
   corner.set(Math.sign(clip.x)/p[0],Math.sign(clip.y)/p[5],-1,(1+p[10])/p[14])
   const dot=clip.dot(corner)
   if(Math.abs(dot)<1e-6)return
   clip.multiplyScalar(2/dot)
   p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w
   eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
   const old=renderer.getRenderTarget(),hidden=[],oldVisibility=mat.visible
   for(const child of scene.children){
     if((s.inside?child!==root:child===root)&&!child.isLight&&child.visible){hidden.push(child);child.visible=false}
   }
   mat.visible=false;uniforms.mirror.value=null
   try{
     renderer.setRenderTarget(buffer)
     renderer.render(scene,eye)
   }finally{
     renderer.setRenderTarget(old)
     for(const child of hidden)child.visible=true
     mat.visible=oldVisibility
   }
   uniforms.mirror.value=buffer.texture;uniforms.planePos.value=planePos
   uniforms.axis.value.set(0,0,0)[axis]=1
   uniforms.amount.value=!s.inside?.82:s.phase==='run'?.98:.53
 }
 return {mat,reflect,dispose(){buffer?.dispose();uniforms.mirror.value=null}}
}
