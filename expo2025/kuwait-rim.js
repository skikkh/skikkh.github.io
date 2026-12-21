// クウェート館小庇の外側一列と内側の5灯。正面実写の中心を下面に戻した取付位置と、その三角形の勾配。
// 配線・点灯演出は含めない。
import {court27,finish27} from './kuwait-court.js'
import {service27} from './kuwait-service.js'
import {display27} from './kuwait-display.js'
import {dome27} from './kuwait-dome.js'
import {dining27} from './kuwait-sidra.js'
import {sand27} from './kuwait-hall.js'
import {pearl27} from './kuwait-pearl.js'
import * as T from './lib/three.module.min.js'
const row=[[1.0921,3.9532,52.7724,0,0.157,0.6587],
 [1.6528,4.3531,53.2906,0,0.1307,0.56],
 [1.9433,4.4801,53.4965,0,0.0653,0.4795],
 [2.2263,4.5798,53.672,0,0.0359,0.4115],
 [2.7566,4.7022,53.9421,1,0.007,0.3641],
 [3.4478,4.8011,54.2327,0,-0.0217,0.4028],
 [4.1999,4.8574,54.4465,0,-0.0473,0.3723],
 [4.8743,4.8586,54.5566,1,-0.0713,0.3685],
 [5.4792,4.8219,54.5924,0,-0.0922,0.3777],
 [5.9686,4.7656,54.576,0,-0.1053,0.3892],
 [6.5388,4.6865,54.5229,0,-0.1215,0.3442],
 [7.157,4.5462,54.421,0,-0.2112,0.4339],
 [8.024,4.1873,54.1239,1,-0.3556,0.5774]]
// 公式10-3と別0軒の内列。奥縁から115mm控えた位置の下面勾配。
const innerRow=[[3.24499,3.87752,49.25322,0.0,0.13175,-0.0568],[4.51045,3.98301,49.11477,0.0,0.03669,-0.06462],[5.60885,3.99911,49.23805,0.0,0.00291,-0.06068],[6.97866,3.93125,49.66072,0.0,-0.04365,-0.12225],[7.97138,3.77247,50.26395,0.0,-0.13016,-0.14066]]
export function kuwaitRim(meshes,light){
 const name='P27 小庇前縁の吊下げ器具'
 const base=meshes.find(m=>m.userData.label==='3-52-0')
 if(!base||meshes.some(m=>m.name===name))return
 const x=99.24571991,z=26.77737045,s=-.30447328,c=.95252088
 const {index,attributes:{position,venue}}=base.geometry,k=index.array[8436*3]
 if(k==null)return
 const X=position.getX(k)-x,Z=position.getZ(k)-z
 if(Math.hypot(X*c-Z*s-6.204,position.getY(k)-4.781,X*s+Z*c-54.679)>.003)return
 const P=[],C=[],J=[],body=[.71,.708,.687],stem=[.23,.245,.254],rim=[.53,.54,.53],lens=[.065,.068,.072]
 for(const [u,y,d,wide,sx,sz]of [...row,...innerRow]){
  function face(rgb,...corners){
   const i=P.length/3
   for(const [a,b,h]of corners){
    P.push(x+c*(a+u)+s*(h+d),y+b+base.position.y,z-s*(a+u)+c*(h+d))
    C.push(...rgb)
   }
   for(let j=2;j<corners.length;j++)J.push(i,i+j-1,i+j)
  }
  function box(w,h,top,bottom,color,cap,offset=0){
   const ends=[[-w,-h],[-w,h],[w,h],[w,-h]]
   for(const p of ends)p[0]+=offset
   const upper=ends.map(([a,b])=>[a,cap?top:top+a*sx+b*sz,b])
   const lower=ends.map(([a,b])=>[a,bottom,b])
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    face(color,upper[i],lower[i],lower[j],upper[j])
   }
   if(cap){face(color,...upper);face(rim,...lower.reverse())}
  }
  const top=wide?-.247:-.164
  // 別0軒・写真2軒。上部の横金物から両脇へ回り込む支持材。
  const width=wide?.298:.119
  box(.038,.037,.008,top+.067,stem,false)
  box(width+.021,.034,top+.078,top+.055,rim,true)
  for(const sign of [-1,1]){
   box(.011,.034,top+.055,top-.114,rim,true,sign*(width+.010))
  }
  if(wide){
   box(.298,.148,top,top-.262,body,true)
  }else{
   const ring=(r,h)=>Array.from({length:10},(_,i)=>[r*Math.sin(Math.PI*i/5),h,r*Math.cos(Math.PI*i/5)])
   const A=ring(.119,top),B=ring(.119,top-.234),D=ring(.088,top-.216)
   face(body,...A)
   for(let i=0;i<10;i++){
    const j=(i+1)%10
    face(body,A[i],B[i],B[j],A[j]);face(rim,B[i],D[i],D[j],B[j])
   }
   face(lens,...D.reverse())
  }
 }
 // 実写庇と別0軒。厚さ150mmの軒先の上縁と下縁を別の見切りにする。
 const lip=[[0.3753,3.1533,51.6354],[0.3994,3.2716,51.8867],[0.4841,3.4078,52.125],[0.5957,3.5723,52.3461],[0.8983,3.9038,52.7437],[1.2492,4.1938,53.1003],[1.6294,4.4259,53.426],[2.043,4.5875,53.7068],[2.4822,4.7014,53.9452],[2.9363,4.7811,54.1553],[3.3996,4.8458,54.3411],[3.8756,4.8916,54.4971],[4.5346,4.9134,54.6395],[5.2048,4.8916,54.7099],[5.7044,4.8458,54.7107],[6.204,4.7811,54.6795],[6.7008,4.7014,54.6234],[7.1939,4.5875,54.5343],[7.6745,4.4259,54.3956],[8.1368,4.194,54.205],[8.5821,3.9041,53.9771],[8.9926,3.5723,53.6939],[9.1688,3.4081,53.5199],[9.3242,3.2716,53.3183],[9.4258,3.1536,53.0868],[9.4871,3.0888,52.8468]]
 for(const height of [.009,.141]){
  let last
  for(const [i,[u,y,v]]of lip.entries()){
   const a=lip[Math.max(i-1,0)],b=lip[Math.min(i+1,lip.length-1)]
   const du=b[0]-a[0],dv=b[2]-a[2],len=Math.hypot(du,dv)
   const start=P.length/3
   for(const [out,h]of [[-.003,-.009],[.014,-.009],[.014,.009],[-.003,.009]]){
    const A=u-out*dv/len,B=v+out*du/len
    P.push(x+c*A+s*B,y+height+h+base.position.y,z-s*A+c*B)
    C.push(...rim)
   }
   if(last!==undefined)for(let k=0;k<3;k++)J.push(last+k,start+k,start+k+1,last+k,start+k+1,last+k+1)
   last=start
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(k)),1))
 g.setIndex(J);g.computeVertexNormals();g.computeBoundingBox()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,52)),eye=new T.Vector3()
 m.name=name;m.userData.group=52
 m.onBeforeRender=(_renderer,_scene,camera)=>{
  eye.setFromMatrixPosition(camera.matrixWorld)
  g.setDrawRange(0,g.boundingBox.distanceToPoint(eye)<32?J.length:0)
 }
 meshes.push(m)
 // 別0軒と夜の14.63秒。26点の下端から隣接する下面96面だけを選び、外側の白い膜と器具を分ける。
 const roofFaces=[7862,7863,8180,8181,8182,8183,8184,8185,8186,8187,8188,8189,8190,8194,8196,8198,8200,8202,8206,8207,8208,8210,8213,8214,8217,8218,8219,8223,8224,8225,8226,8227,8228,8229,8230,8231,8233,8239,8240,8241,8248,8250,8252,8254,8256,8264,8265,8266,8269,8270,8272,8273,8274,8275,8277,8280,8282,8287,8288,8289,8290,8291,8293,8299,8301,8302,8303,8309,8314,8315,8316,8317,8318,8328,8329,8330,8331,8332,8333,8334,8335,8346,8347,8348,8349,8375,8376,8389,8390,8417,8418,8419,9847,9848,9849,9850]
 if(index.count<3*(roofFaces.at(-1)+1)||!base.material.uniforms.tex?.value)return
 const soffit=new T.BufferGeometry()
 const ids=roofFaces.flatMap(j=>Array.from(index.array.subarray(3*j,3*j+3)))
 if(ids.some(i=>venue.getX(i)!==65))return
 const xyz=[]
 for(const i of ids){
  const X=position.getX(i)-x,Z=position.getZ(i)-z,H=position.getY(i)
  const u=X*c-Z*s,d=X*s+Z*c
  if(u<.36||u>9.54||d<48.96||d>54.74||H<3||H>4.94)return
  xyz.push(X+x,H,Z+z)
 }
 soffit.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 const uv=base.geometry.attributes.uv
 soffit.setAttribute('uv',new T.Float32BufferAttribute(ids.flatMap(i=>[uv.getX(i),uv.getY(i)]),2))
 soffit.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(ids.length).fill(65),1))
 soffit.setIndex(ids.map((_,i)=>i));soffit.computeBoundingSphere()
 const mat=light.material(0,base.material.uniforms.tex.value,undefined,false,true,52)
 const tag='fixtures=facadeLight(P,n,view,base,sampleGrit);'
 if(!mat.fragmentShader.includes(tag))return
 mat.fragmentShader=mat.fragmentShader.replace(tag,tag+' fixtures=mix(fixtures,vec3(.92,.79,.59)*(.12+.52*base),.73);')
 const canopy=new T.Mesh(soffit,mat)
 canopy.position.copy(base.position);canopy.userData.group=52;canopy.name='P27 小庇下面'
 for(const j of roofFaces)index.array[3*j+1]=index.array[3*j+2]=index.array[3*j]
 index.needsUpdate=true
 meshes.push(canopy)
 service27(meshes,light,base)
 court27(meshes,light,base)
 finish27(base)
 display27(meshes,light,base)
 pearl27(meshes,light,base)
 sand27(meshes,light,base)
 dining27(meshes,light,base)
 dome27(meshes,light,base)
}
