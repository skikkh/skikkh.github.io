// X05 いのち動的平衡館 館内。戸Aから入り、クラスラを囲み、解説スクリーンの前を通って戸Bへ抜ける。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {CX,CZ,floorOf,doorA,doorB,shell,within,curve} from './hall-x05-plan.js'
import {solid} from './hall-x05-shape.js'
import {openSkin,HEAD} from './hall-x05-skin.js'
import {buildRoom,seaHigh,seaLow,seaPoint} from './hall-x05-room.js'
import {lamps,roomMaterial,seaMaterial,curtainMaterial} from './hall-x05-light.js'
import {buildCrasra,stage} from './hall-x05-crasra.js'
import {atlas,displays,furnish} from './hall-x05-screen.js'
export function installHall({meshes,light,renderer,mobile}){
 const skin=openSkin(meshes)
 if(!skin)return {floor(){}}
 const uniforms={...lamps(light),pixels:{value:new T.Vector2(1280,720)},local:{value:0},gather:{value:0},house:{value:1},opened:{value:new T.Vector2()},reel:{value:0},guest:{value:new T.Vector4()},act:{value:0}}
 const room=buildRoom(skin,mobile);furnish(room.solid,mobile)
 const crasra=buildCrasra(uniforms,mobile,room.wires)
 for(const [x,y,z,a] of crasra.boxes)room.solid.box([x,y,z],[.115,.066,.035],a,[.022,.022,.025],6)
 const body=new T.Mesh(room.solid.geometry(),roomMaterial(uniforms));body.name='X05 展示室'
 // 青い膜の内面
 const cloth=solid(),hi=curve(seaHigh,.25),lo=curve(seaLow,.25),n=mobile?30:54,m=mobile?8:14
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  const s=i/n,t=j/m,a=seaPoint(Math.min(1,s+.01),t,hi,lo),b=seaPoint(Math.max(0,s-.01),t,hi,lo),c=seaPoint(s,Math.min(1,t+.01),hi,lo),d=seaPoint(s,Math.max(0,t-.01),hi,lo)
  const u=a.map((v,k)=>v-b[k]),v=c.map((w,k)=>w-d[k])
  cloth.put(seaPoint(s,t,hi,lo),cloth.unit(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]),[1,1,1],s,t)
  if(i&&j){const k=i*(m+1)+j,o=k-m-1;cloth.index.push(o-1,k-1,o,o,k-1,k)}
 }
 const sea=new T.Mesh(cloth.geometry(),seaMaterial(uniforms));sea.name='X05 青い膜の内面'
 const veil=curtains(uniforms,mobile),print=atlas(renderer),shown=displays(uniforms,print)
 const parts=[body,sea,shown.mesh,veil,crasra.lines,crasra.points]
 // 屋根の下なので太陽の影には描かない
 for(const part of [body,sea,shown.mesh,veil]){
  const count=part.geometry.index.count;part.material.allowOverride=false
  part.onBeforeRender=(_,__,camera,geometry)=>geometry.setDrawRange(0,camera.isOrthographicCamera?0:count)
 }
 meshes.push(body);for(const part of parts.slice(1))attachDetail(body,part)
 // 演出は入館した時刻を起点に始める。長く離れたら次の回へ戻す。
 let start,left=-1e9,film=0,rolled,before
 const ways=[doorA,doorB].map(([a,b])=>[(a[0]+b[0])/2,(a[1]+b[1])/2])
 function update(camera,seconds){
  const p=camera.position,inside=p.y<9.3&&within(shell,p.x,p.z),near=inside||p.y<7&&ways.some(w=>Math.hypot(p.x-w[0],p.z-w[1])<26)
  shown.mesh.visible=sea.visible=near
  // 遮光幕は人が近づくと開き、離れると閉じて館内の暗さを保つ
  ways.forEach((w,i)=>{
   const want=p.y<6&&Math.hypot(p.x-w[0],p.z-w[1])<4.6?1:0,now=uniforms.opened.value,k=i?'y':'x',pace=before===undefined?1:1-Math.exp(-Math.max(0,Math.min(.25,seconds-before))*3.2)
   now[k]+=(want-now[k])*pace
  })
  crasra.points.visible=crasra.lines.visible=near
  if(!near){before=undefined;return}
  const step=before===undefined?0:Math.max(0,Math.min(.25,seconds-before));before=seconds
  if(start===undefined||inside&&seconds-left>45||seconds<start)start=seconds
  if(inside)left=seconds
  const time=seconds-start,s=stage(time)
  uniforms.beat.value=time;uniforms.local.value=s.local;uniforms.gather.value=s.gather;uniforms.house.value=s.house;uniforms.act.value=s.act;uniforms.show.value=s.show
  // 手すりのそばに立つ人は、正面の光に自分の影が映る
  const dx=p.x-CX,dz=p.z-CZ,far=Math.hypot(dx,dz),angle=Math.atan2(dz,dx),g=uniforms.guest.value
  let turn=angle-g.x;turn-=Math.PI*2*Math.round(turn/(Math.PI*2))
  const ease=1-Math.exp(-step*4),here=inside&&far<10.5?1:0,walk=step?Math.min(1,Math.abs(turn)*ease/step*2.5):0
  g.x+=turn*(step&&g.y>.02?ease:1);g.y+=(here-g.y)*(step?1-Math.exp(-step*1.8):1)
  g.z=.05*walk*Math.sin(seconds*7)+.012*Math.sin(seconds*.9);g.w=(1-walk)*Math.max(0,Math.min(1,(Math.sin(seconds*.42)-.35)*2.2))
  // 解説は出口側の観客の前で明るくなる。本編の間は消えている。
  const want=inside&&p.x> -79.5&&p.z>122.9?1:0
  film+=(want-film)*(1-Math.exp(-step*1.6));if(!step)film=want
  if(!want&&film<.02)rolled=undefined;else rolled??=seconds
  uniforms.film.value=film;uniforms.reel.value=rolled===undefined?0:Math.max(0,seconds-rolled)
  const u=light.uniforms,after=u.after?.value||0,night=u.night?.value||0,dusk=u.dusk?.value||0
  uniforms.sea.value=1-.18*dusk*(1-after)-.4*Math.max(after,night)
 }
 return {floor:floorOf(skin.ground),update,dispose(){shown.release()}}
}
// 戸口ごとに左右2枚の幕。閉じた形で作り、開き具合は頂点側で動かす。
function curtains(uniforms,mobile){
 const position=[],normal=[],uv=[],side=[],index=[],n=mobile?24:56
 for(const [which,[a,b]] of [doorA,doorB].entries()){
  const u=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...u),m=[u[1]/l,-u[0]/l],low=which?.475:.505
  for(const [jamb,sign] of [[a,1],[b,-1]]){
   const first=position.length/3
   for(let i=0;i<=n;i++)for(const h of [0,1]){
    const t=i/n*(l/2+.03)*sign
    position.push(jamb[0]+u[0]/l*t-m[0]*.1,low+(HEAD-low+.01)*h,jamb[1]+u[1]/l*t-m[1]*.1);normal.push(m[0],0,m[1]);uv.push(i/n,h);side.push(jamb[0]-m[0]*.1,jamb[1]-m[1]*.1,which)
   }
   for(let i=0;i<n;i++){const k=first+i*2;index.push(k,k+1,k+2,k+1,k+3,k+2)}
  }
 }
 const g=new T.BufferGeometry()
 for(const [k,v,c] of [['position',position,3],['normal',normal,3],['uv',uv,2],['side',side,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,c))
 g.setIndex(index)
 const mesh=new T.Mesh(g,curtainMaterial(uniforms));mesh.name='X05 戸口の遮光幕'
 return mesh
}
