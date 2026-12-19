import {fixedPrint} from './static-memory.js'
// 117-3の左から1、2、4基目。3基目の東ゲート広場案内所はgate-screen.jsに既設。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const bases=[
 [480.033,-122.604,.64593,0],
 [489.704,-107.267,1.31023,1],
 [454.501,-88.886,1.47513,2]
]
export function plazaPostBlocked(x,z){
 if(x<453||x>491||z< -124||z> -87)return false
 for(const [a,b,t] of bases){
  const i=x-a,j=z-b,c=Math.cos(t),s=Math.sin(t)
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.46),Math.max(0,Math.abs(j*c-i*s)-.21))<.19)return true
 }
 return false
}
function printFace(k){
 const a=document.createElement('canvas')
 a.width=448;a.height=1456
 const p=a.getContext('2d'),ink='#30333f'
 p.fillStyle='#f8f8f6';p.fillRect(0,0,448,1456)
 function label(s,x,y,font){
  p.fillStyle=ink;p.font='500 '+font+'px sans-serif';p.textAlign='center';p.fillText(s,x,y)
 }
 function vertical(s,x,y,w){
  p.save();p.translate(x,y);p.rotate(Math.PI/2);label(s,0,0,w);p.restore()
 }
 function arrow(x,y,r){
  p.strokeStyle=ink;p.lineWidth=9;p.lineJoin='round'
  p.beginPath();p.moveTo(x-68*r,y);p.lineTo(x+68*r,y);p.lineTo(x+13*r,y-58)
  p.moveTo(x+68*r,y);p.lineTo(x+13*r,y+58);p.stroke()
 }
 if(!k){
  Array.from('東ゲート広場').forEach((s,i)=>{
   if(s==='ー'){p.fillStyle=ink;p.fillRect(260,94+i*78,6,61)}
   else label(s,263,148+i*78,66)
  })
  vertical('East Gate Plaza',150,333,48)
 }else if(k===1){
  // 121-2 色区分。細字・区画コードは保留。
  for(const [x,y,color] of [[77,136,'#815582'],[213,136,'#5b94bc'],[346,136,'#e6bd54'],[77,284,'#c14c61'],[213,284,'#92909a'],[346,284,'#50b1c1'],[77,424,'#96bc60']]){
   p.fillStyle=color;p.beginPath();p.arc(x,y,52,0,2*Math.PI);p.fill()
  }
  p.fillStyle='#bb343e';p.fillRect(150,373,259,97)
  arrow(95,755,-1);arrow(93,1041,-1);arrow(347,1335,1)
 }else{
  arrow(224,136,1)
  p.lineWidth=8;p.strokeStyle=ink
  p.beginPath();p.arc(224,327,89,0,Math.PI*2);p.stroke()
  p.beginPath();p.roundRect(174,270,100,102,14);p.stroke()
  p.fillStyle=ink;p.fillRect(182,282,84,43)
  for(const x of [193,255]){
   p.beginPath();p.arc(x,350,8,0,Math.PI*2);p.fill()
   p.fillRect(x-9,374,18,15)
  }
  vertical('e Mover',204,638,76)
 }
 return new T.CanvasTexture(a)
}
export function eastPlazaPosts(scene,light){
 const root=new T.Group();root.name='東ゲート広場・案内柱三基'
 const dark=light.material(5,null,[.27,.26,.29]),edge=light.material(5,null,[.16,.17,.21]),paper=light.material(5,null,[1.1,1.1,1.12])
 const shade=contacts(root)
 for(const [x,z,t,k]of bases){
  const post=new T.Group()
  post.rotation.y=-t;post.position.set(x,0,z);root.add(post)
  function box(w,h,d,u,y,v,mat){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(u,y,v);post.add(m)
  }
  box(.909,.342,.416,0,.171,0,dark)
  box(.919,2.955,.418,0,1.813,0,edge)
  box(.894,2.921,.006,0,1.815,-.211,paper)
  for(const sign of [-1,1])box(.005,2.918,.396,.46*sign,1.818,0,paper)
  const texture=printFace(k);texture.anisotropy=4;fixedPrint(texture)
  const side=new T.Mesh(new T.PlaneGeometry(.889,2.911),light.material(10,texture,[1,1,1]))
  side.position.set(0,1.814,.212);post.add(side)
  shade(x,z,.916,.417,.53,-t,.004,.186)
 }
 shade.add();scene.add(root)
}
