import * as T from './lib/three.module.min.js'
import {ORIGIN,TURN,LEVEL,ROOM,DOOR,floorAt,toLocal} from './hall-x04-plan.js'
import {aisles,lobbies,fittings,roomLeaves} from './hall-x04-parts.js'
import {roomMaterials,roomShell,panes,slabShape,cubeShape,PANES} from './hall-x04-room.js'
import {armShape,armPose,housings} from './hall-x04-arm.js'
import {paintMaterials,bands} from './hall-x04-paint.js'
import {prints} from './hall-x04-print.js'
import {screens} from './hall-x04-show.js'

// null²（X04）の館内。西扉から西の回廊・鏡の展示室・北の回廊・観覧ステージ・東の回廊・南扉まで一続き。
// 外壁・可動膜・待機列・外の音は既設のまま。扉の奥を塞ぐ既設の仮の面だけを、館内が見える間よける。
export function installHall({meshes,light,renderer,mobile}){
  const show=screens(renderer,mobile),paper=prints(mobile),arm=armPose()
  const own=light?.uniforms||{},value=(k,v)=>own[k]||{value:v}
  const slab=new T.Matrix4(),slabPose=new T.Vector4(1,0,0,0)
  const shared={
    captureFloor:value('captureFloor',-100),night:value('night',0),after:value('after',0),dusk:value('dusk',0),
    floorMap:{value:show.textures.floor},ceilMap:{value:show.textures.ceil},sideMap:{value:show.textures.side},slabMap:{value:show.textures.slab},
    slabPose:{value:slabPose},cubeAt:{value:arm.at},cubeTurn:{value:arm.turn},arm:{value:arm.arm},links:{value:arm.links},
    // 床・天井・モノリス・回廊のLEDの明るさ。床はハーフミラーを通る分だけ暗い。
    power:{value:new T.Vector4(.50,2.,1.7,1.25)},porch:{value:1},place:{value:new T.Matrix4()}
  }
  const {opaque,glass,echo}=roomMaterials(shared,mobile),{still,led,machine}=paintMaterials(shared)
  const body=aisles();lobbies(body);fittings(body);roomLeaves(body.b)
  const [north,east]=panes(),fixed=shared.place.value,shell=opaque(fixed)
  const made=[]
  function add(geometry,material,name,order=0){
    const m=new T.Mesh(geometry,material)
    m.name='null²　'+name
    m.position.set(ORIGIN[0],LEVEL,ORIGIN[1]);m.rotation.y=Math.atan2(-TURN[1],-TURN[0])
    m.renderOrder=order;m.visible=false;m.castShadow=m.receiveShadow=false
    m.updateMatrixWorld()
    made.push(m);meshes.push(m)
    return m
  }
  add(body.b.geometry(),still,'回廊と階段・扉')
  // 掲示は面ごとに画像を持ち、近さで描き直す。
  paper.pages.forEach((p,i)=>p.watch(add(p.geometry,paintMaterials({...shared,printMap:{value:p.map}}).print,['協賛の壁','スタッフ一覧','#null2 の掲示','入口の協賛の壁','館内の掲示　機材室の扉','館内の掲示　消毒の案内','館内の掲示　消火器の印'][i])))
  add(bands(),led,'回廊のLED面')
  add(roomShell(),shell,'鏡の展示室')
  add(housings(),opaque(fixed),'天井の支柱と箱')
  // 動く部材は、材質が受け持つ行列で館内座標へ置く。描画の枠は動く範囲を含む球にする。
  const moving=(geometry,material,name,at,r)=>{geometry.boundingSphere=new T.Sphere(new T.Vector3(...at),r);return add(geometry,material,name)}
  moving(slabShape(),opaque(slab),'モノリス',[ROOM.u,1.2,ROOM.v],1.6)
  moving(cubeShape(),opaque(arm.cube),'ミラーキューブ',[ROOM.u,6.2,ROOM.v],3.2)
  const limbs=armShape(mobile?.6:1)
  moving(limbs,machine,'天井の腕',[ROOM.u+1.2,6.5,ROOM.v+1.2],2.6)
  const pane=[add(north,glass,'北の合わせガラス',3),add(east,glass,'東の合わせガラス',3)]
  // 南と西の鏡、床、北と東のガラスに映る腕。形状は一つを共有し、面ごとに鏡像の位置へ描く。
  const echoes=PANES.map((p,i)=>{const m=add(limbs,echo(new T.Vector4(...p)),'鏡に映る腕'+(i+1),4);m.frustumCulled=false;return m})

  // 既設の扉の奥にある仮の閉塞面・側板・天井と、閉じたガラス戸をよける。離れるか解放すると元へ戻す。
  let gate,open=false
  function find(){
    let scene=meshes[0]
    while(scene?.parent)scene=scene.parent
    const group=scene?.getObjectByName?.('null²　入口のガラスと待機列')
    if(!group)return
    gate=[]
    const m=new T.Matrix4(),box=new T.Box3(),unit=new T.Box3(),q=new T.Vector3()
    for(const layer of group.children)if(layer.isInstancedMesh){
      layer.geometry.computeBoundingBox();unit.copy(layer.geometry.boundingBox)
      const keep=[]
      for(let i=0;i<layer.count;i++){
        layer.getMatrixAt(i,m);box.copy(unit).applyMatrix4(m);box.getCenter(q)
        const west=Math.abs(q.x-DOOR.west)<1.02&&q.z>-1.86&&q.z<.03&&box.max.y<2.236&&box.max.z<.1
        const south=Math.abs(q.z-DOOR.south)<1.02&&q.x>-.86&&q.x<1.01&&box.max.y<2.236&&box.max.x<1.09
        if(west||south)keep.push([i,m.clone()])
      }
      if(keep.length)gate.push([layer,keep])
    }
  }
  const none=new T.Matrix4().makeScale(0,0,0)
  function doors(on){
    if(on===open)return
    if(!gate)find()
    if(!gate)return
    open=on
    for(const [layer,list] of gate){
      for(const [i,m] of list)layer.setMatrixAt(i,on?none:m)
      layer.instanceMatrix.needsUpdate=true
    }
  }

  let state=null
  function update(camera,seconds){
    const p=camera.position,[u,v]=toLocal(p.x,p.z),y=p.y-LEVEL
    const inside=u>-15.2&&u<1.05&&v>-16.3&&v<.05&&y>-1&&y<9.6
    // 外からは、開いた扉の正面側にいるときだけ描く。
    const seen=inside||y<40&&(v>-.05&&Math.hypot(u-DOOR.west,v)<55||u>.9&&Math.hypot(u-1,v-DOOR.south)<55)
    doors(seen)
    for(const m of made)m.visible=seen
    if(!seen)return
    // 映り込みは、面の表側に目があるときだけ描く。外から覗くガラスは、映った腕より後に重ねる。
    PANES.forEach((q,i)=>{echoes[i].visible=(inside||i<3)&&q[0]*u+q[1]*y+q[2]*v-q[3]>.02})
    pane[0].renderOrder=u<PANES[3][3]?5:3;pane[1].renderOrder=v<PANES[4][3]?5:3
    state=show.draw(seconds,inside&&!mobile?2:1,inside?(mobile?.055:.034):.25)
    arm.set(state.t,state.move)
    // モノリスは体験の場面で向きを変える。静止時は竣工写真の向き（南から西へ25度）。
    const turn=Math.PI*115/180+.5*state.move*Math.sin(state.t*.043)
    slabPose.x=Math.cos(turn);slabPose.y=Math.sin(turn)
    slab.makeRotationY(-turn).setPosition(ROOM.u,0,ROOM.v)
  }
  function dispose(){
    doors(false)
    show.dispose();paper.dispose()
    // 形状と材質は区画の解放処理がまとめて捨てる。取付が途中で終わった場合に備えて一覧からも外す。
    gate=null
  }
  return {floor:floorAt,update,dispose}
}
