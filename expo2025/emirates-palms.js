// 061　角の51本と同じ局所座標。ガラスを通した点群で上下の断面を照合できた17本。
import * as T from './lib/three.module.min.js'
import {emiratesFibres} from './emirates-fibres.js'
import {emiratesInteriorInfo,emiratesInteriorMat,emiratesInteriorLattice,emiratesInteriorRooms} from './emirates-exhibit.js'
import {emiratesExtra as extra,emiratesOutline as outline,emiratesLamps,emiratesRoofAt} from './emirates-interior-data.js'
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
  // 上端は屋根の厚みの中で止める。外面の高さにすると、傾けた材の角が屋根の上へ約2cm出る。
  p[k+1]=hit.y-.1
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(p.length/3).fill(previous.attributes.venue.getX(0)),1))
 g.setIndex(ix);g.computeVertexNormals()
 item.geometry=g;item.name='P18 ガラス奥の柱'
 previous.dispose()
 // 同じ測量屋根の下面に、会期写真で見える細い平行材を描く。
 // 夜景の首4では材が正面のガラスと平行に走り、間隔は約10cm。屋根そのものの面と勾配は変えない。
 if(!light)return
 emiratesFibres(root,light,p)
 emiratesInteriorLattice(root,light);emiratesInteriorMat(root,light);emiratesInteriorInfo(root,light);emiratesInteriorRooms(root,light)
 const underside=new T.BufferGeometry(),ceiling=[]
 for(const tri of roof)for(const v of tri)ceiling.push(v.x,v.y-.27,v.z)
 underside.setAttribute('position',new T.Float32BufferAttribute(ceiling,3))
 underside.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(ceiling.length/3).fill(previous.attributes.venue.getX(0)),1))
 underside.computeVertexNormals()
 const finish=light.material(0,null,[.76,.76,.73],false,true)
 finish.fragmentShader=finish.fragmentShader.replace('if(any(isnan(result))',`
   float depth18=-.900891*(P.x-269.231127)-.4340454*(P.z-88.590045);
   float slat18=depth18*10.;
   float pixel18=max(.001,fwidth(slat18));
   float seam18=1.-smoothstep(.13,.20+.35*pixel18,abs(fract(slat18+.5)-.5));
   float resolved18=1.-smoothstep(.35,.9,pixel18);
   // 正面から0.4mまでは平らな白い面。材はその奥の下がり壁から始まる。
   float field18=step(-8.06,depth18);
   result*=1.-field18*mix(.20,.56*seam18,resolved18);
   result+=vec3(.18,.15,.11)*night+base*vec3(.26,.185,.115)*night*exp(-max(0.,depth18+8.06)*.16);
   if(any(isnan(result))`)
 const ceilingMesh=new T.Mesh(underside,finish)
 ceilingMesh.name='P18 屋根下面'
 root.add(ceilingMesh)

 soffit(root,light)

 // 会期映像の明色床。範囲は測量した壁の足元の内側。
 const floor=new T.BufferGeometry(),floorPoints=[]
 for(const i of [0,2,1,0,3,2])floorPoints.push(outline[i][0],.012,outline[i][1])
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
 // 会期4K 25秒・60秒では、幅約0.17mの輪に同心の細い溝が並び、外周を鋼の縁が巻く。
 const ring=new T.RingGeometry(.80,1,40)
 const metal=light.material(10,null,[.62,.62,.60])
 metal.vertexShader='varying vec3 vent18;\n'+metal.vertexShader.replace('  col=vec3(1.);',`
  vent18=vec3(0.,0.,1.);
  #ifdef USE_INSTANCING
  vec4 hub18=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  vent18=vec3(hub18.xz,length(instanceMatrix[0].xyz));
  #endif
  col=vec3(1.);`)
 metal.fragmentShader='varying vec3 vent18;\n'+metal.fragmentShader.replace('vec3 base=tint*col;',`
  vec3 base=tint*col;
  float in18=vent18.z-length(P.xz-vent18.xy),groove18=in18/.034,pixel18=max(.001,fwidth(groove18));
  float bar18=smoothstep(.20,.20+.5*pixel18+.06,abs(fract(groove18)-.5));
  base*=in18<.013?1.15:mix(mix(.12,.66,bar18),.38,smoothstep(.3,.9,pixel18));`)
 const vents=new T.InstancedMesh(ring,metal,p.length/(3*48))
 const matrix=new T.Matrix4(),ventPosition=new T.Vector3(),scale=new T.Vector3(),turn=new T.Quaternion()
 turn.setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
 for(let column=0;column<vents.count;column++){
  let x=0,z=0
  for(let j=0;j<24;j++){const k=3*(column*48+j*2);x+=p[k];z+=p[k+2]}
  x/=24;z/=24
  const k=3*column*48,r=Math.hypot(p[k]-x,p[k+2]-z)
  ventPosition.set(x,.026,z);scale.set(r+.17,r+.17,1)
  vents.setMatrixAt(column,matrix.compose(ventPosition,turn,scale))
 }
 vents.name='P18 柱脚の換気口'
 vents.computeBoundingSphere()
 root.add(vents)
}

// 正面のガラスの上端。夜景の首4では、細い枠の0.4m奥に白い下がり壁があり、その手前に最前列の筒形の灯具が並ぶ。
function soffit(root,light){
 const u=-8.06,low=15.41,high=emiratesRoofAt(u)+.02
 const g=new T.BoxGeometry(.05,high-low,40.7);g.translate(u,(low+high)/2,-20.62)
 const wall=light.material(0,null,[.80,.80,.77])
 wall.fragmentShader=wall.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','').replace('if(any(isnan(result))',`
  // 上寄りに明るい筋が通り、下へ向かって弱まる。
  float rise18=(P.y-${low.toFixed(3)})/${(high-low).toFixed(3)};
  result+=base*vec3(.95,.62,.34)*night*(.34+.42*rise18+1.1*exp(-pow((rise18-.80)*8.,2.)));
  if(any(isnan(result))`)
 const bulkhead=new T.Mesh(g,wall);bulkhead.name='P18 正面上端の下がり壁';root.add(bulkhead)
 // 灯具：白い筒と細い軸。点灯している灯だけ下面が光る。
 const list=emiratesLamps.flatMap(([d,on,off])=>[...on.map(v=>[d,v,1]),...off.map(v=>[d,v,0])])
 const shell=light.material(0,null,[.86,.86,.84])
 shell.fragmentShader=shell.fragmentShader.replace('if(any(isnan(result))',`
  if(toolNormal.y<-.8)result=mix(result,col.g>.8?vec3(3.6,2.9,2.05):vec3(.03),max(night,col.g>.8?0.:.8));
  if(any(isnan(result))`)
 const lamps=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,10),shell,list.length*2)
 const place=new T.Object3D(),tone=new T.Color()
 list.forEach(([d,v,on],i)=>{
  const top=emiratesRoofAt(d)-.02,y=d<-8?15.27:top-.24
  place.position.set(d,y,v);place.scale.set(.052,.17,.052);place.updateMatrix();lamps.setMatrixAt(2*i,place.matrix)
  place.position.set(d+(d<-8?.06:0),(top+y+.08)/2,v);place.scale.set(.011,Math.max(.02,top-y-.08),.011);place.updateMatrix();lamps.setMatrixAt(2*i+1,place.matrix)
  const k=on?1:.62;lamps.setColorAt(2*i,tone.setRGB(k,k,k));lamps.setColorAt(2*i+1,tone.setRGB(.62,.62,.62))
 })
 lamps.name='P18 天井の灯具';lamps.computeBoundingSphere();root.add(lamps)
 // 最前列の灯が真下の横桟に落とす、横長の明るい筋。
 const front=emiratesLamps[0][1],spot=light.material(0,null,[.9,.9,.88]);spot.transparent=true;spot.depthWrite=false
 spot.fragmentShader=spot.fragmentShader.replace('vec3 base=tint*col;','if(night<.01)discard;\n  vec3 base=tint*col;')
  .replace('if(any(isnan(result))','result=vec3(3.2,2.25,1.25);\n  if(any(isnan(result))')
  .replace('haze(result,P),0.,16.),1.);','haze(result,P),0.,16.),night*exp(-pow((U.x-.5)*5.2,2.)-pow((U.y-.5)*4.,2.)));')
 const glints=new T.InstancedMesh(new T.PlaneGeometry(1,1),spot,front.length)
 front.forEach((v,i)=>{place.position.set(-8.545,14.165,v);place.rotation.set(0,-Math.PI/2,0);place.scale.set(1.05,.09,1);place.updateMatrix();glints.setMatrixAt(i,place.matrix)})
 glints.name='P18 横桟に落ちる灯';glints.computeBoundingSphere();root.add(glints)
}
