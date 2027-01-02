import {record,follow} from './ext-l-ink.js'
// 館外の小規模な竿旗用。同じ構造の布は一つの描画にまとめる。
import * as T from './lib/three.module.min.js'
import {draw} from './approach-flags.js'
import {clothAir,windVertex} from './pavilion-wind.js'

// [旗種, 竿側上端 x,y,z, 高さ, 元の外端への水平成分 x,z, 垂れ, 斜めの竿のずれ x,z]
export function poleCloths(light,name,items){
 const codes=[...new Set(items.map(a=>a[0]))]
 const c=document.createElement('canvas')
 c.width=256*codes.length;c.height=180
 const ctx=record(c)
 for(const [j,code]of codes.entries()){
   draw(ctx,code,256*j+8,10,240,160)
 }
 const xyz=[],edge=[],uv=[],index=[],sizes=[]
 for(const [j,[code,x,y,z,h,a,b,fall, leanX=0,leanZ=0]]of items.entries()){
   const cell=codes.indexOf(code)*256
   const small=h<.25
   const patch=(nx,ny,point)=>{
     for(let r=0;r<=ny;r++)for(let i=0;i<=nx;i++){
       const [u,v]=point(i/nx,r/ny),k=xyz.length/3
       const X=x+v*leanX,Y=y-h*v,Z=z+v*leanZ
       const wave=u*h*.068*Math.sin(10*u+v*2+j)
       xyz.push(X+u*a,Y-u*fall,Z+u*b+wave)
       edge.push(X,Y,Z,u);sizes.push(h)
       uv.push((cell+9+238*u)/c.width,1-(11+158*v)/c.height)
       if(i&&r)index.push(k-nx-2,k-1,k,k,k-nx-1,k-nx-2)
     }
   }
   if(code==='np'){
     patch(9,6,(s,t)=>[s*(.011+.568*t),.511*t])
     patch(9,6,(s,t)=>[s*(.193+.375*t),.511+.489*t])
   }else patch(small?6:16,small?3:8,(s,t)=>[s,t])
 }
 const tex=new T.CanvasTexture(c)
 tex.anisotropy=4
 const mat=follow(light.material(10,tex,[1,1,1]),tex)
 mat.addEventListener('dispose',()=>tex.dispose())
 mat.uniforms.clothVelocity=clothAir(light)
 mat.vertexShader=windVertex+'attribute vec4 clothEdge;attribute float clothHeight;uniform float time;\n'+mat.vertexShader.replace('world=modelMatrix*world;',`
   float anchorKey=clothEdge.x*.758+clothEdge.z*1.63;
   world.xyz+=flyPanel(position-clothEdge.xyz,clothEdge.w,(180.*uv.y-11.)/158.,anchorKey,time,clothHeight);
   world=modelMatrix*world;
 `)
 // 光を受ける向きは変形後の微分から取る。生成時の法線に戻さない。
 mat.fragmentShader=mat.fragmentShader.replace('&&abs(dot(toolNormal,n))>.62', '&&false')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('clothEdge',new T.Float32BufferAttribute(edge,4))
 g.setAttribute('clothHeight',new T.Float32BufferAttribute(sizes,1))
 g.setIndex(index);g.computeVertexNormals()
 g.computeBoundingBox();g.boundingBox.expandByScalar(Math.max(...items.map(t=>Math.hypot(t[5],t[6],t[7])))*1.6)
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 const mesh=new T.Mesh(g,mat)
 mesh.name=name
 return mesh
}
