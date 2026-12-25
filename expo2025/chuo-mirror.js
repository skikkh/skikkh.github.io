import * as T from './lib/three.module.min.js'
import {track} from './chuo-trip.js'

// 側窓・運転室仕切り・前面のうち視線の先の一面だけを鏡映描画する。
// 像は側窓の材質（chuo-gloss.js）が重ね、鏡面外のガラスは断面から計算した映り込みだけを使う。
export function sideGlass(uniforms){
 const eye=new T.PerspectiveCamera(),toward=new T.Vector3(),target=new T.Vector3()
 const plane=new T.Plane(),corner=new T.Vector4(),clip=new T.Vector4()
 let buffer=null
 function reflect(renderer,camera,s,root,scene,panes){
   uniforms.amount.value=0
   if(!renderer.isWebGLRenderer||s.level||s.ramp||Math.abs(root.position.x)>1)return
   camera.getWorldDirection(toward)
   const face=s.inside?54.53:56.106
   const front=(s.inside?Math.abs(s.x)>50.2&&s.x*toward.x>0:Math.abs(s.x)>face+.24&&s.x*toward.x<0)&&Math.abs(toward.x)>.55
   if(!front&&(Math.abs(toward.z)<.12||!s.inside&&(s.z-root.position.z)*toward.z>=0))return
   const axis=front?'x':'z'
   const direction=front?Math.sign(s.x):s.inside?Math.sign(toward.z):Math.sign(s.z-root.position.z)
   const n=s.inside?direction:-direction
   const planePos=front?direction*face:s.side*track+direction*1.385
   if((planePos-camera.position[axis])*n<.12)return
   if(!buffer){buffer=new T.WebGLRenderTarget(512,384,{depthBuffer:true});buffer.texture.colorSpace=T.SRGBColorSpace}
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
   const old=renderer.getRenderTarget(),hidden=[]
   for(const child of scene.children){
     if((s.inside?child!==root:child===root)&&child.visible){hidden.push(child);child.visible=false}
   }
   panes.visible=false;uniforms.mirror.value=null
   try{
     renderer.setRenderTarget(buffer)
     renderer.render(scene,eye)
   }finally{
     renderer.setRenderTarget(old)
     for(const child of hidden)child.visible=true
     panes.visible=true
   }
   uniforms.mirror.value=buffer.texture;uniforms.planePos.value=planePos
   uniforms.axis.value.set(0,0,0)[axis]=1
   uniforms.amount.value=!s.inside?.82:s.phase==='run'?1:.62
 }
 return {reflect,dispose(){buffer?.dispose();uniforms.mirror.value=null}}
}
