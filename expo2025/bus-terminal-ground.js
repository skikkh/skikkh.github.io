// 西ゲート座標。51357380、51357381と団体受入マニュアル6頁。
// 上空写真で車両と屋根が地面に残る範囲のみ。タクシー専用路はtaxi-access.js。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const steel=0xb3b5b8,white=0xe8e8e4,paint=0xcbcdc9
function asphalt(group,light,name,points){
 const geometry=new T.BufferGeometry()
 const faces=T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[])
 geometry.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,.0035,z]),3))
 geometry.setIndex(faces.flat());geometry.computeVertexNormals()
 const m=light.material(17,null,[.249,.255,.267])
 m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',
  'vec3 base=tint*col*(.785+.242*texture2D(grain,P.xz*.81).g+.174*texture2D(grain,P.xz*2.7).r);')
 const mesh=new T.Mesh(geometry,m)
 mesh.name=name
 group.add(mesh)
}
function stroke(put,x,z,u,v,width=.127,k=paint){
 put((x+u)*.5,.011,(z+v)*.5,Math.hypot(x-u,z-v),.011,width,k,-Math.atan2(v-z,u-x))
}
function tent(S,put,x,z){
 // テント4張。軒から棟への勾配。脚を一本ずつ接地させる。
 const width=21.45,depth=21.23,h=3.32,rise=2.16
 const pitch=Math.atan2(rise,depth/2)
 for(const side of [-1,1]){
  const q=z+side*depth/2
  put(x,h+rise/2,z+side*depth/4,width+.24,.048,Math.hypot(depth/2,rise),white,0,side*pitch)
  put(x,h-.079,q,width+.24,.212,.107,white)
  for(let i=0;i<=4;i++){
   const u=x+width*(i/4-.5)
   put(u,h/2,q,.153,h,.156,steel)
   put(u,.07,q,.297,.14,.292,0x85898b)
   put(u,h-.148+rise/2,z+side*depth/4,.136,.176,Math.hypot(depth/2,rise),steel,0,side*pitch)
   put.bar(new T.Vector3(u,h-.86,q),new T.Vector3(u,h+.14,q-side*1.32),.078,steel)
   S.stop(u,q,.298,.291)
  }
 }
 put(x,h+rise-.074,z,width+.24,.199,.194,white)
}
export function terminalGround(S){
 const {light,group}=S
 asphalt(group,light,'乗降場・第1乗車側と中待機列',[
  [54.6,114.6],[24.3,114.6],[24.3,125.6],[-122.72,125.6],[-122.72,114.6],
  [-160.2,114.6],[-170.2,122.04],[-201.53,175.83],[-177.28,186.12],
  [-161.3,201.36],[-157.29,219.38],[-179.67,238.26],[-179.67,250.31],[54.6,250.31]
 ])
 // 第2へは同じゲート座標の別グループを使う。第1の近景を遠くまで表示し続けない。
 const second=new T.Group()
 second.name='乗降場・第2交通ターミナル'
 second.position.copy(group.position);second.rotation.copy(group.rotation);group.parent.add(second)
 asphalt(second,light,'乗降場・団体バス南北',[
  [-18,430.32],[-18,819.04],[-197.63,819.04],[-197.63,430.32]
 ])
 asphalt(second,light,'乗降場・西ゲート連絡歩道',[
  [54.6,250.31],[-179.67,250.31],[-179.67,247.6],[-203.8,247.6],[-207.2,251.31],
  [-208.96,255.62],[-208.96,440.45],[-197.63,440.45],[-197.63,430.32],
  [-202.52,430.32],[-202.52,260.1],[-200.02,256.76],[-196.72,254.54],[54.6,254.54]
 ])
 const material=light.material(17,null,[1,1,1])
 material.polygonOffset=true;material.polygonOffsetFactor=-.22;material.polygonOffsetUnits=-4
 const lines=batch(second,material),frame=batch(second,light.material(10,null,[1,1,1]))
 for(const x of [-154.2,-180.65])for(const z of [452.88,479.72])tent(S,frame,x,z)
 // 白線は解像した繰返し区間。番号と当日割当ては読めない。端の不整形枠は保留。
 for(const [x,dir,lo,hi,pitch] of [[-32.37,-1,474,746,5],[-76.93,1,478,742,5],[-88.45,-1,464,747,4.75],[-132.82,1,465,748,5]]){
  for(let z=lo;z<hi;z+=pitch){
   const side=x<-80?1:-1
   stroke(lines,x,z,x+dir*8.59,z+side*8.59)
   stroke(lines,x+dir*8.59,z+side*8.59,x+dir*10.55,z+side*6.64)
  }
 }
 for(const x of [-32.37,-51.6,-57.46,-76.93,-88.45,-107.41,-113.62,-132.82]){
  stroke(lines,x,463.4,x,745.4,.107)
 }
 // 南端の横断部と連絡路側に並ぶ点字誘導の黄線。
 for(let k=0;k<8;k++)stroke(lines,-78.4,448.84+.92*k,-88.86,448.84+.92*k,.456)
 for(const x of [-44.4,-63.73,-101.91,-120.93])stroke(lines,x,459.6,x,743.6,.28,0xd4ac58)
 for(const [x,z,u,v] of [[-18.21,435.1,-205.22,435.1],[-205.22,435.1,-205.22,256.59],
  [-205.22,256.59,-201.93,252.07],[-201.93,252.07,55.14,252.07],[55.14,252.07,55.14,190.41]]){
  stroke(lines,x,z,u,v,.293,0xe1b550)
 }
 lines.add().name='乗降場・団体バス枠と横断部'
 frame.add().name='乗降場・団体待機テント4張'
 return (x,z,y)=>{second.visible=Math.hypot(Math.max(0,x-55,-209-x),Math.max(0,247-z,z-820),y)<554}
}
