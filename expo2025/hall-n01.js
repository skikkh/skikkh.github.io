// リングサイドマーケットプレイス東 E46 の西側4店。韓国市場、インドカレーの店、ソウル Live！、讃岐うどん。
// 近景の読込みと一緒に組み立て、離れると返す。u=4.40 より東と、西端のトイレには触れない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {access,at,X,Z,C,S,WEST,EAST,edges} from './hall-n01-plan.js'
import {batch,finishes} from './hall-n01-kit.js'
import {openFront,shopFront,outerWall} from './hall-n01-front.js'
import {canvasPen,drawSheet,SHEET} from './hall-n01-prints.js'
import {mart,curry} from './hall-n01-west.js'
import {seoul,udon} from './hall-n01-east.js'
export {access}
export function shopSheet(mobile){
  const sheet=document.createElement('canvas'),size=mobile?1536:SHEET
  sheet.width=sheet.height=size
  const g=pen(sheet.getContext('2d'),letters)
  if(!g)throw Error('掲示の描画領域を確保できません')
  g.scale(size/SHEET,size/SHEET)
  const {areas}=drawSheet(canvasPen(g)),map=new T.CanvasTexture(sheet)
  map.anisotropy=4;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
  return {areas,map}
}
export function installHall({meshes,light,mobile}){
  const opened=openFront(meshes)
  // 店構えの構成が変わっていれば、面を消さずに従来の外観のままにする。
  if(!opened)return {floor(){},stats:()=>({opened:false})}
  let sheet
  try{
    sheet=shopSheet(mobile)
    const mat=finishes(light),own=[],small=[],rooms=[]
    const solid=mat.room(),paper=mat.print(sheet.map),glow=mat.neon(sheet.map),shade=mat.shade(),pane=mat.glass()
    const add=(g,material,title,order=0)=>{
      const o=new T.Mesh(g,material)
      o.name='市場東 '+title;o.renderOrder=order
      o.position.set(X,0,Z);o.rotation.y=Math.atan2(-S,C)
      o.matrixAutoUpdate=false;o.updateMatrix();own.push(o)
      return o
    }
    const prints=batch(),neon=batch(),fx=batch(),glass=batch(),frame=batch()
    // flat は床に貼る札の手前と奥。
    const lay=to=>(name,a,b,y0,y1,self=0,flat)=>{
      const [u,v,U,V]=sheet.areas[name],[f,k]=flat||[]
      to.quad([a[0],y0,flat?f:a[1]],[b[0],y0,flat?f:b[1]],[b[0],y1,flat?k:b[1]],[a[0],y1,flat?k:a[1]],Math.round(self*255)<<16,0,0,[u,v,U,v,U,V,u,V])
    }
    const put=lay(prints),tube=lay(neon)
    shopFront(frame,glass,opened.cards)
    for(const [title,build]of [['韓国市場',mart],['インドカレーの店',curry],['ソウル Live！',(m,s,p,f)=>seoul(m,s,p,tube,f)],['讃岐うどん',udon]]){
      const m=batch(),s=batch()
      build(m,s,put,fx)
      rooms.push(add(m.geometry(),solid,title));small.push(add(s.geometry(),solid,title+'の小物'))
    }
    rooms.push(add(frame.geometry(),solid,'店先'))
    const wall=outerWall(light,opened.row);wall.name='市場東 カレー店の外壁';wall.position.set(X,0,Z);wall.rotation.y=Math.atan2(-S,C);wall.matrixAutoUpdate=false;wall.updateMatrix();own.push(wall)
    add(prints.geometry(),paper,'掲示');const under=add(fx.geometry(),shade,'足元',1)
    add(neon.geometry(),glow,'ネオン',2);add(glass.geometry(),pane,'ガラス',3)
    meshes.push(...own)
    const reach=mobile?38:62
    return {
      floor:access,
      update(camera){
        const {x,y,z}=camera.position,[u,v]=at(x,z)
        // 店内に入ると外光との差を縮める。小物だけを遠方で省き、壁・灯り・掲示・ガラスは消さない。
        const deep=(u<edges[2]?WEST:EAST)-v
        mat.near.value=u>edges[0]&&u<edges[4]&&y<4?Math.min(1,Math.max(0,(deep+1.6)/2.8)):0
        small.forEach((o,k)=>{
          const g=k<2?WEST:EAST
          o.visible=Math.hypot(Math.max(0,edges[k]-u,u-edges[k+1]),Math.max(0,v-g,-14-v),Math.max(0,y-4))<reach
        })
        under.visible=small.some(o=>o.visible)
      },
      dispose(){opened.close();sheet.map.dispose()},
      stats:()=>({opened:opened.count,kept:opened.cards.length,parts:own.length,faces:own.reduce((n,o)=>n+o.geometry.index.count/3,0),list:own.map(o=>[o.name,o.geometry.index.count/3])}),
    }
  }catch(error){opened.close();sheet?.map.dispose();throw error}
}
