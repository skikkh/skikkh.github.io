// W09 PASONA NATUREVERSE 館内。いのちの歴史、からだ、こころ・きずなを、公式の配置図と会期中の写真・映像から組み立てる。
// 上映は独自の静止画、音声と登場人物の再演は含めない。操作は歩行だけ。
import * as T from './lib/three.module.min.js'
import {mesher,surface,crystal} from './hall-w09-kit.js'
import {lettering} from './hall-w09-type.js'
import {FLOOR,level,conch,inTunnel,T0,B0,arches,column,heart,stage,ring,span} from './hall-w09-plan.js'
import {history,mouth} from './hall-w09-history.js'
import {body} from './hall-w09-body.js'
import {mind} from './hall-w09-mind.js'
import {shop} from './hall-w09-shop.js'
// 灯具 [x,y,z, r,g,b, 距離減衰, 向きx,y,z, 角の余弦]。
const lit=([x,z],y,c,k,d=[],cone)=>[x,y,z,...c,k,...(d.length?[...d,cone]:[])]
const down=[0,-1,0]
const rooms={
  outside:{lamps:[],fill:[.16,.17,.19],outdoor:.8},
  tree:{fill:[.055,.014,.02],bounce:[.13,.022,.02],lamps:[
    ...[1.1,3.1,5.1,6.9].map(y=>lit(conch(-1.9,-7.7),y,[1.15,1.13,1.06],1.05)),
    ...[[1.7,-6],[-3.6,-11],[-5.6,-6.4],[1.2,-10.2]].map(p=>lit(conch(...p),.9,[.98,.075,.05],.05)),
    lit(conch(-5,-5),8.8,[.62,.16,.95],.035),lit(conch(1,-10.5),8.4,[.5,.17,1.05],.035),
    lit(conch(1.36,-5.1),3.3,[2.1,.42,.3],.16),lit(conch(-.2,-2.7),3.1,[.5,.43,.42],.24),lit(conch(-1.4,-5.4),3.3,[.8,.42,.44],.2)]},
  tunnel:{fill:[.035,.03,.042],bounce:[.025,.02,.03],lamps:[
    lit(T0(.15,1.1),1.9,[.34,.1,.72],.42),...[-1.75,.25,2.15].map(s=>lit(T0(s,-1.05),3.55,[2.1,1.95,1.9],.12,down,.86)),
    ...[5.15,6.75].map(s=>lit(T0(s,2.0),3.5,[1.7,1.6,1.7],.13,down,.88)),lit(T0(1.3,-.5),3.4,[.95,.62,.42],.12),lit(T0(-4.9,.4),2.6,[1.45,.24,.2],.13),lit(T0(6.9,-1),3.2,[.8,.68,.7],.22),lit(T0(8.4,.7),2.6,[.7,.5,.65],.2)]},
  birth:{fill:[.15,.112,.17],bounce:[.05,.04,.055],lamps:[[-377.5,8.1,-117.2,.5,.36,.54,.012],[-372.3,8.2,-122.4,.5,.36,.54,.012],[-371.6,6.4,-116.4,.4,.29,.44,.02],[-370.4,2.7,-122.4,.46,.42,.66,.07],[-377.8,2.6,-114.5,.28,.36,.72,.08],[-374.9,4.1,-125.0,.7,.52,.66,.05]]},
  dark:{fill:[.04,.045,.062],bounce:[.015,.016,.022],lamps:[
    ...[[-370.35,-112.9],[-370.95,-111.1],[-371.5,-108.2],[-372.35,-106.0]].map(p=>lit(p,3.45,[1.5,1.25,.95],.26)),
    [heart.x,3.95,heart.z-2.6,.62,.67,.78,.07],[heart.x+2.6,3.95,heart.z,.56,.6,.7,.07],[heart.x-2.6,3.95,heart.z,.56,.6,.7,.07],[heart.x,3.95,heart.z+2.6,.62,.67,.78,.07],
    [heart.x-.75,1.5,heart.z-1.15,1.0,.07,.04,1.6],[heart.x+.55,1.5,heart.z+1.15,1.0,.07,.04,1.6],[heart.x-2.2,1.9,heart.z-3.7,.12,.32,.8,.32]]},
  hall:{fill:[.014,.024,.075],bounce:[.007,.012,.034],lamps:[
    [-385.3,6.8,-99.6,.048,.102,.422,.012],[-398.2,6.2,-100.6,.041,.095,.408,.014],[-398.6,5.6,-109.4,.034,.082,.340,.02],[-388.4,5.8,-109.7,.048,.109,.394,.016],[-393.5,6.6,-120.0,.136,.061,.422,.022],[-380.8,7.4,-105.6,.034,.082,.374,.016],
    [stage.x,4.2,stage.z-3.6,.3,.62,.66,.06],[stage.x+3.6,4.2,stage.z,.3,.62,.66,.06],[stage.x-3.6,4.2,stage.z,.3,.62,.66,.06],[stage.x,4.2,stage.z+3.6,.3,.62,.66,.06],
    [column.x,.5,column.z+3.3,.3,.5,1.1,.35],lit([-402.0,-105.0],2.3,[1.0,.68,.5],.42),[-389.2,3.7,-112.4,.5,.75,.3,.3]]},
  self:{fill:[.4,.42,.44],bounce:[.1,.1,.1],lamps:[lit(B0(-.95,1.6),3.35,[.62,.6,.56],.09),lit(B0(-3.4,1.8),3.35,[.62,.6,.56],.09),lit(B0(-2.2,3.9),3.35,[.55,.55,.54],.09)]},
  sleep:{fill:[.31,.28,.39],bounce:[.1,.09,.12],lamps:[lit(B0(1.4,4.75),3.25,[.36,.27,.8],.14),lit(B0(4.0,4.75),3.25,[.36,.27,.8],.14),lit(B0(6.7,4.75),3.25,[.36,.27,.8],.14),lit(B0(2.35,2.4),3.4,[.58,.55,.57],.09),lit(B0(5.55,2.4),3.4,[.58,.55,.57],.09),lit(B0(4,-1.7),3.4,[.6,.57,.62],.1)]},
  medical:{fill:[.4,.43,.47],bounce:[.07,.08,.09],lamps:[lit(B0(9.6,-4.7),3.4,[.7,.75,.8],.12),lit(B0(12,-5.0),3.4,[.7,.74,.78],.12),lit(B0(14.3,-6.2),3.4,[.68,.72,.76],.12)]},
  shop:{fill:[.27,.235,.225],bounce:[.08,.062,.052],lamps:[lit([-408.6,-104],4,[.5,.42,.36],.045),lit([-407.1,-107.4],4.2,[.5,.42,.36],.045),lit([-409.4,-110.4],4.2,[.5,.42,.36],.045),lit([-407.4,-113.3],4.0,[.5,.42,.36],.05),lit([-402.7,-100.3],3.5,[.62,.48,.37],.09),lit([-406.2,-100.2],3.5,[.62,.48,.37],.09)]},
  exit:{fill:[.17,.145,.135],bounce:[.05,.045,.042],outdoor:.34,lamps:[
    ...[-158,-147,-137].map(a=>lit([ring.x+13.0*Math.cos(a*Math.PI/180),ring.z+13.0*Math.sin(a*Math.PI/180)],3.85,[.95,1,1.05],.32)),
    ...[-163,-150,-136,-122].map(a=>lit([ring.x+13.5*Math.cos(a*Math.PI/180),ring.z+13.5*Math.sin(a*Math.PI/180)],3.6,[.72,.5,.38],.12))]},
  earth:{fill:[.05,.024,.02],bounce:[.015,.01,.012],lamps:[
    [-385.9,1.0,-119.4,1.25,.5,.2,.3],[-390.4,.9,-120.6,1.15,.45,.17,.34],[-395.2,.9,-120.8,1.2,.48,.19,.34],[-398.9,1.0,-120.3,.95,.38,.2,.45],
    [-387.9,3.7,-118.5,.36,.12,.95,.2],[-393.5,3.9,-119.4,.1,.5,.24,.2],[-397.0,3.6,-118.8,.4,.13,1.0,.24],[-386.2,3.0,-116.8,.2,.5,.16,.35],[-394.5,2.1,-122.75,.62,.5,1.5,.5]]},
  ship:{fill:[.19,.21,.26],bounce:[.05,.055,.06],lamps:[[-401.4,2.4,-116.6,.42,.48,.58,.07],[-400.9,3.3,-112.7,.35,.42,.6,.12]]}
}
const names=Object.keys(rooms)
export function installHall({meshes,light,renderer,mobile}){
  const low=!!mobile,M=Object.fromEntries(names.map(n=>[n,mesher()])),G=mesher()
  history({M,G,low});body({M,G,low});mind({M,G,low});shop({M,G,low})
  const print=lettering(renderer,low),letters={value:print}
  const gates={gate:{value:[]},gateSize:{value:[]}},rise=[6.139,5.603,6.171,5.394]
  arches.forEach(([a,b],i)=>{const l=span(a,b);gates.gate.value.push(new T.Vector4(a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l));gates.gateSize.value.push(new T.Vector2(l,rise[i]))})
  const own=[]
  names.forEach((n,i)=>{
    if(!M[n].count)return
    const m=new T.Mesh(M[n].geometry(),surface(light,i,rooms[n],letters,gates))
    m.name='W09 館内 '+n;m.userData.group=41;own.push(m)
  })
  const pane=new T.Mesh(G.geometry(),crystal(light));pane.name='W09 館内 透明部';pane.userData.group=41;pane.renderOrder=3;own.push(pane)
  meshes.push(...own)
  let porch=null,closed=false,shown=true
  return {
    floor:(x,z,eye)=>closed?undefined:level(x,z,eye),
    update(camera,seconds){
      if(closed)return
      const p=camera.position,near=Math.hypot(p.x+392,p.z+112)<120
      if(near!==shown){shown=near;for(const m of own)m.visible=near}
      const scene=own[0].parent
      if(!porch&&scene)porch=entrance(scene)
      porch?.update(p,seconds)
    },
    dispose(){
      if(closed)return
      closed=true;porch?.restore();porch=null;print.dispose()
    }
  }
}
// 既設の入口棟と四つの開口を、館内へ通じる状態に切り替える。原本の値は控え、解放時に戻す。
export function entrance(scene){
  const shellMesh=scene.getObjectByName?.('貝の螺旋と四つの開口'),group=shellMesh?.parent
  if(!group)return null
  const undo=[],leaf=[],vertex=new T.Vector3()
  function open(mesh,drop){
    const g=mesh?.geometry,index=g?.index,p=g?.attributes.position
    if(!index?.array||!p?.array)return
    const at=i=>vertex.fromBufferAttribute(p,i).toArray(),saved=[]
    for(let i=0;i<index.count;i+=3){
      const t=[0,1,2].map(j=>index.getX(i+j))
      if(!drop(t.map(at),t,at))continue
      saved.push([i,...t]);index.setX(i+1,t[0]);index.setX(i+2,t[0])
    }
    if(!saved.length)return
    index.needsUpdate=true
    undo.push(()=>{if(!index.array)return;for(const [i,a,b,c]of saved){index.setX(i,a);index.setX(i+1,b);index.setX(i+2,c)}index.needsUpdate=true})
  }
  // 粗い三角形の口の壁。縦桟の壁を館内側で描き直している。
  // 曲面は元の三角形ごとに15点へ細分されているため、元の三つの角で面を選ぶ。
  open(shellMesh,(t,ids,at)=>{
    const first=Math.floor(ids[0]/15)*15
    return [0,4,14].every(j=>{const [u,,v]=at(first+j),[x,z]=conch(u,v),a=x-mouth.o[0],b=z-mouth.o[1],s=a*mouth.d[0]+b*mouth.d[1];return Math.abs(a*mouth.n[0]+b*mouth.n[1])<.45&&s>-.5&&s<mouth.length+.5})
  })
  open(group.getObjectByName('頭部の膜、片持ちの先端と隆起した六本の縁'),t=>{
    const c=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3),[s,n]=inTunnel(...conch(c[0],c[2]))
    return s>-8&&Math.abs(n)<3.3&&c[1]<4.72
  })
  // 袖の奥は樹の部屋と重なるため、前室より奥を外す。
  open(group.getObjectByName('袖の入隅から曲面を回る化粧額縁'),t=>t.every(p=>p[2]< -3.5))
  // 個体の行列。ガラス、読込用の箱、方立、扉を位置で選ぶ。
  const M=new T.Matrix4(),pos=new T.Vector3(),size=new T.Vector3(),turn=new T.Quaternion(),local=arches.map(([a,b])=>[a,b].map(p=>{const x=p[0]-conch(0,0)[0],z=p[1]-conch(0,0)[1];return [-.9216579620071104*x+.38800335187843416*z,-.38800335187843416*x-.9216579620071104*z]}))
  const alcove=(x,z)=>local.some(([a,b])=>{const l=span(a,b),c=(b[0]-a[0])/l,s=(b[1]-a[1])/l,u=(x-a[0])*c+(z-a[1])*s,v=(z-a[1])*c-(x-a[0])*s;return u>-.3&&u<l+.3&&v<-1.2&&v>-3.7})
  const axis=new T.Vector3(),inRing=(p,q,s)=>{axis.set(0,s.y/2,0).applyQuaternion(q);return [-1,1].some(k=>{const [x,z]=conch(p.x+axis.x*k,p.z+axis.z*k);return Math.hypot(x-ring.x,z-ring.z)<ring.r+.3||local.some(([a,b])=>{const l=span(a,b),c=(b[0]-a[0])/l,s=(b[1]-a[1])/l,X=p.x+axis.x*k-a[0],Z=p.z+axis.z*k-a[1],u=X*c+Z*s,v=Z*c-X*s;return u>-.4&&u<l+.4&&v<-1.15&&v>-2.6})})}
  const found={panes:0,door:0,plate:0,rods:0}
  for(const mesh of group.children){
    if(!mesh.isInstancedMesh||!mesh.instanceMatrix.array)continue
    const attr=mesh.instanceMatrix,rod=mesh.geometry.type==='CylinderGeometry'&&mesh.geometry.parameters?.radialSegments===9,garden=mesh.material.fragmentShader?.includes('vec2 garden='),saved=[]
    const put=(i,m)=>{m.toArray(attr.array,i*16);attr.needsUpdate=true}
    for(let i=0;i<mesh.count;i++){
      M.fromArray(attr.array,i*16);M.decompose(pos,turn,size)
      // 仮に置かれていた内側の脚は、リング壁や回廊の通り道に入る。館内側の骨組へ引き継ぎ、開口面の骨組だけ残す。
      if(rod&&inRing(pos,turn,size)){saved.push([i,attr.array.slice(i*16,i*16+16)]);put(i,M.compose(pos,turn,size.set(1e-5,1e-5,1e-5)));found.rods++}
      else if(!rod&&alcove(pos.x,pos.z)){saved.push([i,attr.array.slice(i*16,i*16+16)]);put(i,M.compose(pos,turn,size.set(1e-5,1e-5,1e-5)));found.panes++}
      else if(garden&&pos.x<0){saved.push([i,attr.array.slice(i*16,i*16+16)]);leaf.push({put,i,from:[pos.x,size.x],to:[-2.47,.34],y:pos.y,z:pos.z,h:size.y,d:size.z,q:turn.clone()});found.door++}
      else if(Math.abs(pos.x)<.01&&Math.abs(pos.y-2.161)<.01&&Math.abs(pos.z+1.403)<.01&&size.x>5){saved.push([i,attr.array.slice(i*16,i*16+16)]);leaf.push({put,i,from:[0,size.x],to:[1.33,2.66],y:pos.y,z:pos.z,h:size.y,d:size.z,q:turn.clone(),plate:true});found.plate++}
    }
    if(saved.length)undo.push(()=>{if(!attr.array)return;for(const [i,v]of saved)attr.array.set(v,i*16);attr.needsUpdate=true})
  }
  const [dx,dz]=conch(0,-1.4);let q=-1,last
  return {
    found,
    // 左の一枚が横へ引かれ、右の一枚は閉じたまま。近づく前は従来の外観を保つ。
    update(p,seconds){
      const want=Math.hypot(p.x-dx,p.z-dz)<11||Number.isFinite(level(p.x,p.z,p.y))?1:0,dt=last===undefined?1:Math.max(0,Math.min(.1,seconds-last));last=seconds
      const next=q<0?want:want>q?Math.min(1,q+dt*.9):Math.max(0,q-dt*.7)
      if(next===q)return
      q=next;const e=q*q*(3-2*q)
      for(const l of leaf){const k=l.plate?(q>0?1:0):e;l.put(l.i,M.compose(pos.set(l.from[0]+(l.to[0]-l.from[0])*k,l.y,l.z),l.q,size.set(l.from[1]+(l.to[1]-l.from[1])*k,l.h,l.d)))}
    },
    restore(){for(const f of undo.reverse())f();undo.length=leaf.length=0}
  }
}
