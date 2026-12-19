// 床に寄った道具の接点。床の彩度を保ったまま、矩形の脚・筐体の下で天光を弱める。
import * as T from './lib/three.module.min.js'
export function contacts(parent,unitShape=null){
 const shapes=[]
 const push=(x,z,w,d,opacity=.35,angle=0,height=.004,spread=.377)=>{
   shapes.push([x,z,w,d,opacity,angle,height,spread])
 }
 push.add=()=>{
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1.1,polygonOffsetUnits:-1,
    vertexShader:`
      attribute vec4 reach;
      varying vec4 bounds;
      varying vec2 q;
      varying float range;
      void main(){
        vec4 point=modelMatrix*instanceMatrix*vec4(position,1.);
        bounds=reach;
        q=position.xz*(reach.xy+reach.w)*2.;
        range=distance(cameraPosition,point.xyz);
        gl_Position=projectionMatrix*viewMatrix*point;
      }`,
    fragmentShader:`
      varying vec4 bounds;
      varying vec2 q;
      varying float range;
      void main(){
        float d=length(max(abs(q)-bounds.xy,vec2(0.)))/bounds.w;
        float ambient=.77*exp(-5.23*d)+.23*exp(-4.*d*d);
        gl_FragColor=vec4(.013,.012,.025,bounds.z*ambient*(1.-smoothstep(32.,80.,range)));
      }`})
   mat.forceSinglePass=true
   const geom=(unitShape??new T.PlaneGeometry(1,1)).rotateX(-Math.PI/2)
   const mesh=new T.InstancedMesh(geom,mat,shapes.length)
   const reach=[],o=new T.Object3D()
   shapes.forEach(([x,z,w,d,opacity,a,y,r],i)=>{
     o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w+2*r,1,d+2*r)
     o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
     reach.push(w*.5,d*.5,opacity,r)
   })
   geom.setAttribute('reach',new T.InstancedBufferAttribute(new Float32Array(reach),4))
   mesh.computeBoundingSphere()
   mesh.renderOrder=-7
   parent.add(mesh)
   return mesh
 }
 return push
}
