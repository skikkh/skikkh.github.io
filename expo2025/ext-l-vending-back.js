// 自販機の白い裏の「VENDING MACHINE／自動販売機」（南通と西環の列の、左から1、2、5、6番。0始まり）。
// 文面、並び、大きさ: 協会の360度実写297（方位174、200.5）と16。機械は床から LIFT 上がるので、高さは床からの値から引く。
import * as T from './lib/three.module.min.js'
import {record,plate} from './ext-l-ink.js'
import {fit,one} from './ext-l-serbia.js'
const grey='#77777f',BACK=-.4345,W=1200,H=340
function draw(c){
 const p={c}
 // 1画素=1mm。上端は床から1.31m
 fit(p,'VENDING MACHINE',20,1180,120,104,grey,400)
 ;[...'自動販売機'].forEach((ch,i)=>one(p,ch,600+(i-2)*180,278,130,'#8a8a92',400))
}
export function vendingBacks(parent,light,parts){
 const sites=parts.filter(p=>p.type==='本体'&&(p.key==='西環'||p.key==='南通')&&[1,2,5,6].includes(p.index)).map(p=>({p,g:null}))
 return eye=>{
  for(const s of sites){
   const {center,matrix,lift}=s.p,on=(eye.x-center.x)**2+(eye.z-center.z)**2+Math.max(0,eye.y-1.84)**2<60*60
   if(on&&!s.g){
    s.g=new T.Group();s.g.name='自販機の裏の字';parent.add(s.g)
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;draw(record(cv))
    const k=Math.hypot(matrix.elements[0],matrix.elements[2]),at=new T.Vector3(.6/k,1.31-lift,BACK).applyMatrix4(matrix),r=new T.Vector3(-1,0,0).transformDirection(matrix).multiplyScalar(1.2)
    plate(s.g,cv,light,{at:at.toArray(),right:r.toArray(),down:[0,-.34,0],name:'自販機の裏の字'})
   }
   if(s.g)s.g.visible=on
  }
 }
}
