// 前方が +Z、乗降側が +X。車体・扉・灯火を分けて車列全体で共有する。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const v=(...a)=>new T.Vector3(...a)
const rubber=0x171822,chrome=0xbfc5c8,glass=0x324459,trim=0x222835,white=0xffffff
function parts(){
 const pos=[],col=[],index=[]
 function face(k,...pts){
   const c=new T.Color(k).convertLinearToSRGB(),j=pos.length/3
   for(const p of pts){pos.push(...p);col.push(c.r,c.g,c.b)}
   for(let n=2;n<pts.length;n++)index.push(j,j+n-1,j+n)
 }
 function box(k,x,y,z,w,h,d){
   const row=a=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*w/2,y+a*h/2,z+j*d/2])
   const a=row(-1),b=row(1)
   face(k,...b);face(k,...a.reverse());a.reverse()
   for(let i=0;i<4;i++){const j=(i+1)%4;face(k,a[i],a[j],b[j],b[i])}
 }
 function mesh(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(index);g.computeVertexNormals()
   return g
 }
 return {face,box,mesh}
}
function taxi(){
 const body=parts(),fixed=parts(),door=parts(),pane=parts(),rear=parts(),lights=parts(),wheel=parts()
 // 左スライドドアの開口を側板から切り抜く。裾、肩、窓下、ルーフで断面を変える。
 const rows=[
  [.19,.767,-2.08,2.09,.15],[.38,.84,-2.18,2.2,.17],
  [.67,.8475,-2.16,2.16,.175],[.89,.842,-2.135,1.99,.16],
  [.985,.823,-2.127,1.32,.12],[1.56,.744,-2.023,.71,.13],
  [1.695,.723,-1.985,.55,.155],[1.75,.633,-1.82,.4,.2]]
 function section([y,w,b,f,r]){
   return [[-w,y,b+r],[-w+r,y,b],[w-r,y,b],[w,y,b+r],
    [w,y,-.946],[w,y,.104],[w,y,f-r],[w-r,y,f],[-w+r,y,f],[-w,y,f-r]]
 }
 let prev=section(rows[0])
 fixed.face(rubber,...prev)
 for(let i=1;i<rows.length;i++){
   const cur=section(rows[i])
   for(let k=0;k<cur.length;k++){
     const n=(k+1)%cur.length
     const target=k===4&&i>=2&&i<=5?(i===5?pane:door):i===5?fixed:body
     const color=i===5?(k===7?0x45576b:glass):white
     target.face(color,prev[k],prev[n],cur[n],cur[k])
   }
   prev=cur
 }
 body.face(white,...prev)
 fixed.box(trim,0,.351,-.458,1.55,.08,1.09)
 fixed.box(0x6b7074,0,.431,-.765,1.35,.15,.306)
 fixed.box(rubber,0,.786,-.915,1.4,.59,.093)
 fixed.box(trim,0,.719,.187,1.3,.68,.132)
 // 窓柱、モール、取っ手、ミラー。
 for(const s of [-1,1]){
   for(const z of [-1.77,-.964,.134,.69]){
     fixed.face(trim,[s*.829,.98,z-.031],[s*.829,.98,z+.031],[s*.75,1.566,z+.031],[s*.75,1.566,z-.031])
   }
   for(const [lo,hi] of [[-1.94,-.95],[-.945,.1],[.105,1.15]]){
     const edge=lo===-.945&&s===1?pane:fixed
     edge.box(chrome,s*.832,.98,(lo+hi)/2,.018,.02,hi-lo)
     if(hi>0)edge.box(chrome,s*.854,.869,hi>.4?.25:-.049,.032,.033,.162)
   }
   fixed.box(trim,s*.853,1.038,.923,.154,.045,.062)
   body.box(white,s*.934,1.087,.942,.173,.106,.119)
   fixed.box(0x8992a0,s*.938,1.089,.879,.14,.078,.012)
   fixed.box(0x662023,s*.639,1.048,-2.118,.129,.647,.036)
   rear.box(0xff2822,s*.639,1.071,-2.141,.078,.571,.011)
   rear.box(0xff2a19,s*.588,.677,-2.165,.268,.067,.023)
   lights.box(0xfff6dc,s*.528,.714,2.158,.314,.111,.037)
   lights.box(0xffebcc,s*.532,.361,2.188,.12,.045,.037)
   fixed.box(chrome,s*.706,.347,-2.121,.17,.048,.064)
 }
 for(let j=0;j<6;j++)fixed.box(j%2?chrome:trim,0,.454+j*.049,2.201,.738,.044,.021)
 fixed.box(0x245451,0,.415,2.22,.335,.169,.016)
 fixed.box(0x1c4f43,0,.502,-2.193,.335,.169,.018)
 fixed.box(chrome,0,.785,-2.165,.916,.035,.026)
 rear.box(0xff2513,0,1.569,-2.034,.408,.032,.018)
 fixed.box(trim,0,1.765,-.458,.391,.058,.205)
 lights.box(0xfff4dd,0,1.858,-.458,.355,.138,.156)
 // タイヤ・リム・スポークは一組の車輪を左右前後で共用。
 const radial=(x,r,i)=>[x,r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8)]
 for(let i=0;i<16;i++){
   const k=i+1
   wheel.face(rubber,radial(-.092,.31,i),radial(-.092,.31,k),radial(.092,.31,k),radial(.092,.31,i))
   for(const s of [-1,1]){
     const x=.092*s
     wheel.face(rubber,radial(x,.31,i),radial(x,.31,k),radial(x,.19,k),radial(x,.19,i))
     wheel.face(0x56606a,radial(x,.19,i),radial(x,.19,k),[x,0,0])
     if(!(i%2))wheel.face(chrome,radial(x*1.02,.18,i),radial(x*1.02,.18,i+.5),[x*1.02,0,0])
   }
 }
 return {body,fixed,door,pane,rear,lights,wheel}
}
const paint=[0x17243a,0x172032,0x131722,0x212634,0xe1e3dc,0x162039,0x172231,0x262933,0x1b1e25,0x353d4c]
const tones=paint.map(c=>new T.Color(c).convertLinearToSRGB())
export function fleet(group,light,limit){
 const pieces=taxi(),items=[]
 const coat=light.material(10,null,[1,1,1],true)
 const lamp=light.material(10,null,[1,1,1],true)
 // 車体、ドア、ランプ、タイヤ。接地影には印を付けない。
 for(const mat of [coat,lamp])mat.fragmentShader=mat.fragmentShader.replace('vec4(clamp(haze(result,P),0.,16.),1.)','vec4(clamp(haze(result,P),0.,16.),0.)')
 lamp.fragmentShader=lamp.fragmentShader.replace('if(any(isnan(result))',
   'result+=col*(.49+1.36*power);\n  if(any(isnan(result))')
 function part(shape,name,material=coat,n=1){
   const obj=new T.InstancedMesh(shape.mesh(),material,limit*n)
   obj.name=name;group.add(obj);items.push(obj)
   obj.boundingSphere=new T.Sphere()
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
   return obj
 }
 const body=part(pieces.body,'タクシー・車体'),fixed=part(pieces.fixed,'窓・座席・クローム')
 const door=part(pieces.door,'左後席・スライドドア'),pane=part(pieces.pane,'後席・ドア窓')
 const lights=part(pieces.lights,'前照灯と行灯',lamp)
 const rear=part(pieces.rear,'尾灯・制動灯',lamp),wheel=part(pieces.wheel,'前後輪',coat,4)
 const shade=contacts(group)
 for(let i=0;i<limit;i++)shade(0,0,1.57,3.92,.69,0,.008,.42)
 const shadow=shade.add()
 shadow.name='車底の接地影';items.push(shadow)
 const bounds=new T.Box3(),range=new T.Sphere()
 const base=new T.Matrix4(),offset=new T.Matrix4(),world=new T.Matrix4()
 const tint=new T.Color(),up=v(0,1,0),left=v(),normal=v()
 let count=0
 const place=(mesh,i,local)=>mesh.setMatrixAt(i,world.multiplyMatrices(base,local))
 function put(a,id){
   const i=count++,color=tones[(id*7+Math.floor(id/9))%tones.length]
   bounds.expandByPoint(a.point)
   left.crossVectors(up,a.dir).normalize()
   normal.crossVectors(a.dir,left)
   base.makeBasis(left,normal,a.dir).setPosition(a.point)
   for(const m of [body,fixed,rear,lights])m.setMatrixAt(i,base)
   body.setColorAt(i,color)
   door.setColorAt(i,color)
   rear.setColorAt(i,tint.setScalar(a.brake?1.54:.22))
   place(door,i,offset.makeTranslation(.143*Math.min(1,4*a.door),0,-.995*a.door))
   place(pane,i,offset)
   place(shadow,i,offset.makeScale(2.41,1,4.76).setPosition(0,.009,0))
   for(let j=0;j<4;j++){
     offset.makeRotationX(a.s/.31).setPosition(j%2?.787:-.787,.31,j<2?1.345:-1.405)
     place(wheel,4*i+j,offset)
   }
 }
 function flush(){
   if(count){bounds.getBoundingSphere(range);range.radius+=3.3;bounds.makeEmpty()}
   for(const m of items){
     m.count=m===wheel?count*4:count
     m.visible=count>0
     if(count){
       m.boundingSphere.copy(range)
       m.instanceMatrix.needsUpdate=true
       if(m.instanceColor)m.instanceColor.needsUpdate=true
     }
   }
   count=0
 }
 return {put,flush}
}
