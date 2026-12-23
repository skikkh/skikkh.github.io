import * as T from './lib/three.module.min.js'

// 同じ断面・材質は可動単位ごとにまとめ、退場時にこの場面が所有するものだけを解放する。
export function workshop(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.035,270)
 scene.background=new T.Color(0x080b0d)
 scene.fog=new T.Fog(0x0b0e12,88,207)
 const ambient=new T.HemisphereLight(0xfff8ef,0xd0dcdf,1.54)
 const light=new T.DirectionalLight(0xfffdf5,1.03)
 light.position.set(2,6,-3);scene.add(ambient,light)
 const panel=new T.BufferGeometry()
 panel.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
 panel.setIndex([0,1,2]);panel.computeVertexNormals()
 const boxShape=new T.BoxGeometry(),rodShape=new T.CylinderGeometry(.5,.5,1,10)
 const paint=new T.MeshStandardMaterial({roughness:.61,metalness:.04})
 const sheet=new T.MeshStandardMaterial({metalness:.39,roughness:.33,side:T.DoubleSide})
 const steel=new T.MeshStandardMaterial({roughness:.245,metalness:.83})
 const glass=new T.MeshStandardMaterial({color:0xc4dddf,roughness:.115,metalness:.43,transparent:true,opacity:.22,depthWrite:false})
 const maps=new Set()
 // 屋内の長い照明器具と壁・腰板に対応する反射用の低解像度の放射輝度場。座席などの図柄は使わない。
 const width=384,height=192,field=new Uint16Array(width*height*4)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const k=(j*width+i)*4,phi=(i/width-.5)*2*Math.PI,theta=(j/height-.5)*Math.PI
   const y=Math.sin(theta),z=Math.abs(Math.sin(phi)*Math.cos(theta))
   const stripe=Math.exp(-((z-.81*y)**2)*940)
   const f=y>.05 ? .32+stripe*5.5+(y>.81 ? .24:.015):.12+.22*(-y)+.08*Math.cos(12*phi)
   for(let ch=0;ch<4;ch++)field[k+ch]=T.DataUtils.toHalfFloat(ch===3?1:f*[1,.975,.942][ch])
 }
 const radiance=new T.DataTexture(field,width,height,T.RGBAFormat,T.HalfFloatType)
 radiance.mapping=T.EquirectangularReflectionMapping;radiance.needsUpdate=true
 scene.environment=radiance;maps.add(radiance);scene.environmentIntensity=.68
 function material(spec){
   const mat=new T.MeshStandardMaterial(spec)
   materials.add(mat)
   for(const map of [mat.map,mat.bumpMap,mat.alphaMap])if(map)maps.add(map)
   return mat
 }
 const lit=new T.MeshBasicMaterial(),plane=new T.PlaneGeometry()
 const labels=new Map(),materials=new Set([paint,glass,lit,steel,sheet]),shapes=new Set([panel,boxShape,rodShape,plane])
 const v=(...a)=>new T.Vector3(...a)
 const up=v(0,1,0),q=new T.Quaternion(),matrix=new T.Matrix4(),p=v(),size=v()
 function group(parent=scene){
   const object=new T.Group(),batches=new Map()
   parent.add(object)
   function add(g,m,c,x,y,z,w,h,d){
     const k=g.id+'-'+m.id
     if(!batches.has(k))batches.set(k,{g,m,list:[]})
     matrix.compose(p.set(x,y,z),q,size.set(w,h,d))
     batches.get(k).list.push([matrix.clone(),c])
   }
   function surface(type,c){
     if(type?.isMaterial){materials.add(type);return type}
     if(type==='灯')return lit
     if(type==='ガラス')return glass
     if(type==='金属'||c===0xa9b1b4||c===0xb5b9bb||c===0xc9cdd0)return steel
     return paint
   }
   function detail(g,mat,x,y,z,c,ry=0,scale=1){
     shapes.add(g)
     q.setFromEuler(new T.Euler(0,ry,0))
     add(g,surface(mat,c),c,x,y,z,scale,scale,scale)
   }
   function box(x,y,z,w,h,d,c,type='',rz=0,rx=0,ry=0){
     q.setFromEuler(new T.Euler(rx,ry,rz))
     add(boxShape,surface(type,c),c,x,y,z,w,h,d)
   }
   function bar(a,b,width,c,type=''){
     const vec=v(...b).sub(v(...a)),h=vec.length()
     q.setFromUnitVectors(up,vec.normalize())
     add(rodShape,surface(type,c),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,h,width)
   }
   function facet(a,b,c,color){
     const m=v(...a),u=v(...b).sub(m),w=v(...c).sub(m)
     matrix.makeBasis(u,w,u.clone().cross(w).normalize()).setPosition(m)
     const k=panel.id+'-'+sheet.id
     if(!batches.has(k))batches.set(k,{g:panel,m:sheet,list:[]})
     batches.get(k).list.push([matrix.clone(),color])
   }
   function sign(x,y,z,w,h,angle,msg,bg='#111921',fg='#fff'){
     const key=[w,h,msg,bg,fg].join('|')
     if(!labels.has(key)){
       const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
       canvas.height=96;canvas.width=Math.min(1024,Math.round(96*w/h))
       ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,96)
       ctx.fillStyle=fg;ctx.font='600 59px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.fillText(msg,canvas.width/2,51,canvas.width-10)
       const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
       const mat=new T.MeshBasicMaterial({map})
       labels.set(key,mat);materials.add(mat)
     }
     const mesh=new T.Mesh(plane,labels.get(key))
     mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.rotation.y=angle
     object.add(mesh)
     return mesh
   }
   function finish(){
     for(const {g,m,list} of batches.values()){
       const mesh=new T.InstancedMesh(g,m,list.length)
       list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))})
       object.add(mesh)
     }
     batches.clear()
     return object
   }
   return {object,box,bar,facet,sign,finish,detail,material}
 }
 function dispose(){
   scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
   for(const mat of materials){if(mat.map)maps.add(mat.map);mat.dispose()}
   for(const g of shapes)g.dispose()
   scene.environment=null
   for(const map of maps)map.dispose()
   maps.clear();scene.clear();labels.clear();materials.clear();shapes.clear()
 }
 return {scene,camera,group,dispose}
}
