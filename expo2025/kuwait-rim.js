// クウェート館小庇の外側一列。正面実写の中心を下面に戻した取付位置と、その三角形の勾配。
// 奥の列・配線・点灯演出は含めない。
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
 for(const [u,y,d,wide,sx,sz]of row){
  function face(rgb,...corners){
   const i=P.length/3
   for(const [a,b,h]of corners){
    P.push(x+c*(a+u)+s*(h+d),y+b+base.position.y,z-s*(a+u)+c*(h+d))
    C.push(...rgb)
   }
   for(let j=2;j<corners.length;j++)J.push(i,i+j-1,i+j)
  }
  function box(w,h,top,bottom,color,cap){
   const ends=[[-w,-h],[-w,h],[w,h],[w,-h]]
   const upper=ends.map(([a,b])=>[a,cap?top:top+a*sx+b*sz,b])
   const lower=ends.map(([a,b])=>[a,bottom,b])
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    face(color,upper[i],lower[i],lower[j],upper[j])
   }
   if(cap){face(color,...upper);face(rim,...lower.reverse())}
  }
  const top=wide?-.247:-.164
  box(.038,.037,.008,top,stem,false)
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
}
