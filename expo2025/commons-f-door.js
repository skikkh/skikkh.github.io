// 009 C05 短辺。引渡し時の閉扉を会期中の外開き位置へ。入口の奥、長辺の波と既設灯には触れない。
import * as T from './lib/three.module.min.js'
const turned=new WeakSet()
const rootX=2.16431,rootZ=-15.50612,s=-.990401,c=-.138223
export function commonsFDoor(scene){
 const group=scene.getObjectByName('コモンズ-F　正面')
 if(!group||turned.has(group))return
 const iron=group.children.find(m=>m.name==='鉄骨・立体文字・国旗')
 const fine=group.children.find(m=>m.name==='戸金物・案内文字')
 const g=iron?.geometry,p=g?.attributes.position,co=g?.attributes.color
 if(!fine||p?.count!==4234||co?.count!==4234||g.index?.count!==14037)return
 // ドア2枚の16頂点をそのまま使う。閉扉の重ね描画を避け、奥の暗い面は残す。
 const turns=[]
 for(let i=0;i<p.count;i++){
   if(co.array[i*3]!==75||co.array[i*3+1]!==81||co.array[i*3+2]!==92)continue
   const x=p.getX(i)-rootX,z=p.getZ(i)-rootZ
   const u=x*c-z*s,d=x*s+z*c
   if(u<11.574||u>13.84||d<-.069||d>-.021)return
   const v=2*(u<12.706?11.577:13.835)-u,w=.028-d
   turns.push([i,rootX+c*v+s*w,rootZ-s*v+c*w])
 }
 if(turns.length!==16)return
 for(const [i,x,z]of turns)p.setXYZ(i,x,p.getY(i),z)
 p.needsUpdate=true;g.computeBoundingSphere()
 turned.add(group)
 const pts=[],cl=[],idx=[]
 function box(u,y,d,w,h,t,color,tilt=0){
   const a=pts.length/3
   for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1]){
     pts.push(u+.5*(i*w*Math.cos(tilt)-j*h*Math.sin(tilt)),y+.5*(j*h*Math.cos(tilt)+i*w*Math.sin(tilt)),d+.5*k*t)
     cl.push(...color)
   }
   for(const v of [0,2,1,1,2,3,4,5,6,5,7,6,0,1,4,1,5,4,2,6,3,3,6,7,0,4,2,2,4,6,1,3,5,3,7,5])idx.push(a+v)
 }
 const plate=[.79,.789,.758],metal=[.61,.607,.565],grey=[.34,.361,.39],ink=[.114,.126,.157]
 for(const [dir,u]of [[-1,11.577],[1,13.835]]){
   // 開いた扉の裏面 d=.050 と既存の蝶番（前端 .034）の間をつなぐ。
   for(const h of [.221,2.36,3.052]){
     box(u+dir*.018,h,.043,.054,.141,.022,metal)
   }
   box(u+dir*.156,3.174,.143,.258,.063,.088,metal)
   box(u+dir*.143,3.212,.157,.028,.043,.031,grey)
   box(u+dir*.055,3.229,.155,.19,.015,.02,metal)
   box(u-dir*.045,3.243,.128,.023,.039,.077,grey)
 }
 // かざりと細字は読めないため、左扉の白地と判読できる「入口」のみ。
 box(10.948,2.133,.102,.331,.282,.009,plate)
 box(11.31,2.133,.102,.313,.282,.009,plate)
 box(10.863,2.155,.108,.012,.091,.004,ink,-.47)
 box(10.908,2.168,.108,.012,.117,.004,ink,.52)
 for(const x of [10.974,11.062])box(x,2.165,.108,.012,.103,.004,ink)
 for(const y of [2.212,2.12])box(11.018,y,.108,.094,.012,.004,ink)
 // 短辺の入口拡大。右の下帯と左の下隅。細字は省く。
 box(11.31,2.024,.107,.292,.036,.002,[.115,.34,.54])
 for(const x of [10.817,11.079])box(x,2.035,.107,.039,.042,.002,[.73,.36,.23])
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(cl,3))
 geom.setIndex(idx);geom.computeVertexNormals()
 const details=new T.Mesh(geom,fine.material)
 details.position.set(rootX,0,rootZ)
 details.rotation.y=Math.atan2(s,c)
 details.name='第16便009 扉の閉鎖装置と入口表示'
 fine.add(details)
}
