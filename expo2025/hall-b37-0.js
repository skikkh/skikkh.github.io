// EARTH TABLE～未来食堂～（E棟、会場番号37-0）。北から f fields、とんかつ乃ぐち、EARTH SWEETS、GF RAMEN LAB、テラスニチレイ、THEO'S CAFÉ。
// 入れるのは正面の六つの一般口と客席まで。厨房、作業台の内側、背面の搬入面、持帰り専用の台の奥は通さない。
import * as T from './lib/three.module.min.js'
import {builder,clearMaterial,mirrorMaterial,printMaterial,solidMaterial} from './hall-b37-0-kit.js'
import {GLASS,POSE,SHOPS,floor,shopAt,toLocal,toWorld} from './hall-b37-0-plan.js'
import {prints} from './hall-b37-0-print.js'
import {backing,frames,openFront,panes,posts} from './hall-b37-0-shell.js'
import {ffields,sweets} from './hall-b37-0-north.js'
import {noguchi} from './hall-b37-0-noguchi.js'
import {nichirei,ramen,theo} from './hall-b37-0-south.js'
import {terrace} from './hall-b37-0-terrace.js'
import {nichireiSign} from './ext-g-nichirei-sign.js'
const rooms={ffields,noguchi,sweets,ramen,nichirei,theo}
const [OX,OZ,DX,DZ]=POSE,MIRROR=.10
export function installHall({meshes,light,mobile}){
 const cut=openFront(meshes),reach=mobile?34:46,text=prints(mobile)
 const solid=solidMaterial(light),clear=clearMaterial(light,reach),print=printMaterial(light);print.uniforms.b37Print.value=text.texture
 const own=[],add=(g,m,name,order=0)=>{
  const mesh=new T.Mesh(g,m);mesh.name='B37-0 '+name;mesh.renderOrder=order;mesh.userData.group=37
  mesh.position.set(OX,0,OZ);mesh.rotation.y=Math.atan2(-DZ,DX);mesh.updateMatrix();mesh.matrixAutoUpdate=false
  meshes.push(mesh);own.push(mesh);return mesh
 }
 const P=builder(mobile),shops=SHOPS.map(p=>{
  const B=builder(mobile),C=builder(mobile);rooms[p.id]({B,C,P,at:text.at,mobile,p})
  return {id:p.id,c:p.c,body:add(B.geometry(),solid,p.id+' 造作'),clear:C.count?add(C.geometry(),clear,p.id+' 透明',3):null}
 })
 const letters=add(P.geometry(),print,'文字と画面',2)
 // EARTH SWEETS の北壁の鏡。部屋の形を共有し、鏡の面で折り返した位置へ置く。
 const p=SHOPS.find(q=>q.id==='sweets'),room=shops.find(q=>q.id==='sweets').body,face=p.c+p.r-.002,normal=[-DX,0,-DZ],on=toWorld(face,0)
 const a=toWorld(face,GLASS-9.0),b=toWorld(face,GLASS-1.72),axis=[-DZ,DX],along=q=>q[0]*axis[0]+q[1]*axis[1]
 const glass=add(room.geometry,mirrorMaterial(light,{plane:normal[0]*on[0]+normal[2]*on[1],normal,gap:MIRROR,y:[.985,2.95],span:{axis,from:Math.min(along(a),along(b)),to:Math.max(along(a),along(b))},reach}),'鏡')
 glass.scale.x=-1;{const o=toWorld(2*face,0);glass.position.set(o[0],0,o[1])}glass.updateMatrix();glass.frustumCulled=false
 const F=builder(mobile);panes(F,mobile);const front=add(F.geometry(),clear,'正面と側面の硝子',4)
 const A=builder(mobile);frames(A,mobile);add(A.geometry(true),light.material(9,null,[1,1,1],true),'枠と開いた扉')
 const Y=builder(mobile);posts(Y);terrace(Y,mobile);add(Y.geometry(true),light.material(0,null,[1,1,1],true),'前庭')
 const S=builder(mobile);nichireiSign(S);add(S.geometry(),solid,'テラスニチレイの館名')
 const D=builder(mobile);backing(D);const doors=add(D.geometry(),solid,'遠景の扉口'),plates=doors.geometry.index,plate=plates.array.slice()
 let done=false,shown=''
 // 店内では自分の区画だけ、外では届く距離の区画を描く。硝子は同じ距離で不透明へ寄せてあるため、入替わりは見えない。
 const show=(u,y,d)=>{
  const inside=d<GLASS-.25&&d>-2.5&&Math.abs(u)<22&&y<3.4,mine=inside?SHOPS[shopAt(u)].id:'',behind=!inside&&d<-2.6&&Math.abs(u)<22.1
  let any=false,key=mine
  for(const q of shops){
   const du=Math.max(0,Math.abs(u-q.c)-3.6),dd=d>GLASS?d-GLASS:d<-2.4?-2.4-d:0
   const v=inside?q.id===mine:!behind&&Math.hypot(du,dd,Math.max(0,y-3))<reach
   key+=v?1:0;q.show=v;any||=v
  }
  key+=u<face-.02?'m':'';if(key===shown)return
  shown=key
  for(const q of shops){q.body.visible=q.show;if(q.clear)q.clear.visible=q.show}
  letters.visible=any;glass.visible=room.visible&&u<face-.02;doors.visible=!inside&&!shops.every(q=>q.show)
  // 中を描いている店の扉口は塞がない。
  if(doors.visible){const n=plate.length/shops.length;shops.forEach((q,i)=>{for(let j=0;j<n;j++)plates.array[i*n+j]=q.show?plate[i*n]:plate[i*n+j]});plates.needsUpdate=true}
 }
 show(0,1.7,12)
 return {
  floor,
  update(camera){if(done)return;const {x,y,z}=camera.position,[u,d]=toLocal(x,z);show(u,y,d)},
  dispose(){if(done)return;done=true;text.dispose();print.uniforms.b37Print.value=null;for(const m of own)m.visible=false},
  cut,used:text.used
 }
}
