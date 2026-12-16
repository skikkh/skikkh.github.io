import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {contacts} from './contacts.js'

// 調和の広場のトイレ1前。協会 Chowa-25 の植樹縁を2方向から照合した撮影時の並び。
// X,Z,長手(rad)。位置・寸法は写真投影と06OC95992Aからの近似。測量時点との二重置きはしない。
const row=[
 [154.8682,158.3552,2.5342],[155.508,159.1245,2.5354],[152.8343,159.841,2.4467],
 [154.2927,160.8913,2.5282],[151.1032,160.4221,2.3317],[151.9362,161.2351,2.4819],
 [151.5215,162.3407,2.8941],[149.5393,163.0267,2.33],[148.1771,164.2542,2.552],
 [146.2983,165.2804,2.7284]
]
// 角形の台座、片持ち方向、膜の一辺、張出し、中心高
const white=[[154.1541,159.5784,-1.2475,-2.292,2.43,1.265,2.30],
             [150.6503,163.2163,-1.1428,-1.263,2.63,1.465,2.55]]
const shapes=[...row,...white].map(([x,z,t],i)=>[x,z,Math.cos(t),Math.sin(t),i<row.length ? .87 : .422,i<row.length ? .2 : .422])
export function chowaBlocked(x,z){
 if(x<144||x>157||z<157||z>167)return false
 for(let i=0;i<shapes.length;i++){
   const [u,v,c,s,w,d]=shapes[i],dx=x-u,dz=z-v
   const l=Math.max(0,Math.abs(c*dx+s*dz)-w),b=Math.max(0,Math.abs(c*dz-s*dx)-d)
   if(l*l+b*b<.19*.19)return true
 }
 return false
}
export function chowaSeats(scene,light,wood){
 const group=new T.Group()
 group.name='調和・植樹縁の木製ベンチと白い日傘'
 scene.add(group)
 const shadow=contacts(group)
 const timber=new T.InstancedMesh(new RoundedBoxGeometry(1.74,.087,.128,1,.003),wood,row.length*3)
 const black=new T.InstancedMesh(new T.BoxGeometry(),light.material(5,null,[.112,.113,.13]),row.length*8+white.length*26)
 const o=new T.Object3D(),pt=(...args)=>new T.Vector3(...args),axis=pt(0,1,0)
 let it=0,ib=0
 function box(x,y,z,a,w,h,d){
   o.rotation.set(0,-a,0);o.position.set(x,y,z)
   o.scale.set(w,h,d);o.updateMatrix();black.setMatrixAt(ib++,o.matrix)
 }
 function rod(p,q,w,d){
   const n=q.clone().sub(p)
   o.position.lerpVectors(p,q,.5)
   o.scale.set(w,n.length(),d)
   o.quaternion.setFromUnitVectors(axis,n.normalize())
   o.updateMatrix();black.setMatrixAt(ib++,o.matrix)
 }
 for(const [x,z,a] of row){
   const c=Math.cos(a),s=Math.sin(a)
   for(let j=-1;j<=1;j++){
     o.rotation.set(0,-a,0);o.scale.set(1,1,1)
     o.position.set(x-s*j*.136,.3625,z+c*j*.136)
     o.updateMatrix();timber.setMatrixAt(it++,o.matrix)
   }
   for(const u of [-.79,.79]){
     const X=x+u*c,Z=z+u*s
     for(const y of [.006,.313])box(X,y,Z,a,.043,.012,.36)
     for(const v of [-.174,.174])box(X-v*s,.1595,Z+v*c,a,.043,.295,.012)
     shadow(X,Z,.043,.36,.5,-a,.002,.075)
   }
   shadow(x,z,1.66,.40,.19,-a,.001,.32)
 }
 // Chowa-25 は白布の片持ち型。根元の分割と裏の骨組は Chowa-27 の近接像も参考。
 const fabric=[]
 for(const [x,z,a,dir,w,offset,h] of white){
   const cs=Math.cos(a),sn=Math.sin(a),c=Math.cos(dir),s=Math.sin(dir)
   const p=(u,v,y)=>pt(x+(u+offset)*c-v*s,y,z+(u+offset)*s+v*c)
   const top=p(0,0,h),hub=p(0,0,h-(offset>1.4 ? .49 : .42))
   for(const u of [-.214,.214])for(const v of [-.214,.214])
     box(x+u*cs-v*sn,.108,z+u*sn+v*cs,a,.416,.216,.416)
   box(x,.074,z,a,.844,.148,.844)
   shadow(x,z,.844,.844,.45,-a,.0015,.12)
   box(x,h*.5+.094,z,dir,.075,h+.04,.075)
   const end=pt(x,h+.19,z),tip=p(-.46,0,h-.268*.92/w)
   rod(pt(x,h+.11,z),end,.063,.073)
   rod(end,tip,.042,.045)
   rod(pt(x,h-.34,z),top,.069,.05)
   const ring=[]
   for(let j=0;j<8;j++){
     const u=Math.round(Math.cos(j*Math.PI/4)),v=Math.round(Math.sin(j*Math.PI/4))
     ring.push(p(u*w*.5,v*w*.5,h-.268))
   }
   for(let i=0;i<8;i++){
     const b=ring[i],m=ring[(i+1)%8]
     fabric.push(...top.toArray(),...m.toArray(),...b.toArray())
     rod(top.clone().add(pt(0,-.013,0)),b.clone().add(pt(0,-.013,0)),.022,.021)
     rod(hub,top.clone().lerp(b,.56).add(pt(0,-.013,0)),.018,.018)
   }
   rod(hub,top,.065,.065)
 }
 black.count=ib
 const sheet=new T.BufferGeometry()
 sheet.setAttribute('position',new T.Float32BufferAttribute(fabric,3))
 sheet.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(fabric.length*2/3),2))
 sheet.computeVertexNormals()
 const cloth=new T.Mesh(sheet,light.material(5,null,[.939,.938,.957]))
 timber.name='長手の座板';black.name='角脚・台座・片持ち骨組';cloth.name='白い膜'
 group.add(timber,black,cloth)
 const contact=shadow.add()
 return p=>{
   const d=(p.x-151)**2+(p.z-162)**2+p.y*p.y
   group.visible=d<156**2
   contact.visible=d<89**2
 }
}
