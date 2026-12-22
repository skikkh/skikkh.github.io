// 061　角の51本と同じ局所座標。ガラスを通した点群で上下の断面を照合できた15本。
import * as T from './lib/three.module.min.js'
import {emiratesFibres} from './emirates-fibres.js'
import {emiratesInteriorInfo,emiratesInteriorMat,emiratesInteriorLattice} from './emirates-exhibit.js'
import {emiratesExtra as extra} from './emirates-interior-data.js'
export function emiratesPalms(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-47-0')
 const root=base?.getObjectByName('外装061')
 if(!root)return
 const item=root.children.find(m=>m.geometry?.attributes.position.count===51*48&&m.geometry.index?.count===51*144)
 if(!item)return
 const {index,attributes:{position}}=base.geometry
 if(index.count!==26641*3)return
 // 既存の51本も壁上端で途切れず、実際にある屋根面に接する位置を取る。
 root.updateMatrix()
 const inv=root.matrix.clone().invert(),roof=[]
 for(let k=10473;k<=10484;k++){
  const tri=[0,1,2].map(i=>new T.Vector3().fromBufferAttribute(position,index.getX(3*k+i)).applyMatrix4(inv))
  if(tri.some(v=>v.y<9.85||v.y>16.42))return
  roof.push(tri)
 }
 const previous=item.geometry,p=Array.from(previous.attributes.position.array),ix=Array.from(previous.index.array)
 if(!previous.attributes.venue)return
 for(const [x,z,r] of extra){
  const start=p.length/3
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12,u=x+r*Math.sin(a),v=z+r*Math.cos(a)
   p.push(u,-.02,v,u,0,v)
   const m=start+2*j,n=start+2*((j+1)%24)
   ix.push(m,n,m+1,m+1,n,n+1)
  }
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,1,0)),hit=new T.Vector3()
 for(let k=3;k<p.length;k+=6){
  ray.origin.set(p[k],0,p[k+2])
  if(!roof.some(([a,b,c])=>ray.intersectTriangle(a,b,c,false,hit)))return
  p[k+1]=hit.y
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(p.length/3).fill(previous.attributes.venue.getX(0)),1))
 g.setIndex(ix);g.computeVertexNormals()
 item.geometry=g;item.name='P18 ガラス奥の柱'
 previous.dispose()
 // 同じ測量屋根の下面に、会期写真で見える細い平行材を描く。
 // 周期は写真からの近似で、屋根そのものの面と勾配は変えない。
 if(!light)return
 emiratesFibres(root,light,p)
 emiratesInteriorLattice(root,light);emiratesInteriorMat(root,light);emiratesInteriorInfo(root,light)
 const underside=new T.BufferGeometry(),ceiling=[]
 for(const tri of roof)for(const v of tri)ceiling.push(v.x,v.y-.025,v.z)
 underside.setAttribute('position',new T.Float32BufferAttribute(ceiling,3))
 underside.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(ceiling.length/3).fill(previous.attributes.venue.getX(0)),1))
 underside.computeVertexNormals()
 const finish=light.material(0,null,[.76,.76,.73],false,true)
 finish.fragmentShader=finish.fragmentShader.replace('if(any(isnan(result))',`
   float slat18=(P.x*.4340454-P.z*.900891)*10.;
   float pixel18=max(.001,fwidth(slat18));
   float seam18=1.-smoothstep(.06,.12+.35*pixel18,abs(fract(slat18+.5)-.5));
   float resolved18=1.-smoothstep(.35,.9,pixel18);
   result*=1.-.32*seam18*resolved18;
   result+=vec3(.18,.15,.11)*night;
   if(any(isnan(result))`)
 const ceilingMesh=new T.Mesh(underside,finish)
 ceilingMesh.name='P18 屋根下面'
 root.add(ceilingMesh)

 // 会期映像の明色床。平面は測量屋根の範囲を地表へ投影した近似。
 const floor=new T.BufferGeometry(),floorPoints=[]
 for(const tri of roof)for(const v of tri)floorPoints.push(v.x,.012,v.z)
 floor.setAttribute('position',new T.Float32BufferAttribute(floorPoints,3))
 floor.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(floorPoints.length/3).fill(previous.attributes.venue.getX(0)),1))
 floor.computeVertexNormals()
 // 納入元のCA-1 Calce Bianco：淡い漆喰調の大判セラミック。
 // 目地方向・正確な貼り位置が未確認なので規則的な目地は作らない。
 const flooring=light.material(0,null,[.86,.85,.82],false,true)
 flooring.fragmentShader=flooring.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 flooring.fragmentShader=flooring.fragmentShader.replace('float gloss=.025;', 'float gloss=.065;')
 flooring.fragmentShader=flooring.fragmentShader.replace('if(any(isnan(result))',`
   float mineral18=sin(P.x*.67+P.z*.41)*sin(P.x*.19-P.z*.51);
   result*=1.+.012*mineral18;
   // 会期4K 30秒の床は日向が白く飛び、日陰でも121,121,124の無彩色。緑みを除く。
   float floorLight18=dot(result,vec3(.3333));
   result=mix(result,vec3(1.,.995,.985)*floorLight18,.8*(1.-power));
   result+=vec3(.25,.248,.244)*(1.-power)+vec3(.25,.23,.20)*power;
   if(any(isnan(result))`)
 const floorMesh=new T.Mesh(floor,flooring)
 floorMesh.name='P18 館内の明色床'
 root.add(floorMesh)

 // 柱の周囲に写る円形の換気口。位置と径は66本の既存柱から求める。
 const ring=new T.RingGeometry(1.01,1.13,24)
 const metal=light.material(10,null,[.24,.25,.25])
 const vents=new T.InstancedMesh(ring,metal,p.length/(3*48))
 const matrix=new T.Matrix4(),ventPosition=new T.Vector3(),scale=new T.Vector3(),turn=new T.Quaternion()
 turn.setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
 for(let column=0;column<vents.count;column++){
  let x=0,z=0
  for(let j=0;j<24;j++){const k=3*(column*48+j*2);x+=p[k];z+=p[k+2]}
  x/=24;z/=24
  const k=3*column*48,r=Math.hypot(p[k]-x,p[k+2]-z)
  ventPosition.set(x,.025,z);scale.set(r,r,1)
  vents.setMatrixAt(column,matrix.compose(ventPosition,turn,scale))
 }
 vents.name='P18 柱脚の換気口'
 vents.computeBoundingSphere()
 root.add(vents)
}
