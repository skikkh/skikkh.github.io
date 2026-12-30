import {pad} from './ride-vtol-flight.js'
import {instrumentMap} from './ride-vtol-map.js'
import * as T from './lib/three.module.min.js'
import {buildJobyS4,VIEWS as jobyViews} from './joby-s4.js'
import {buildHexa,VIEWS as hexaViews} from './hexa.js'
import {buildSd05Flight,VIEWS as sdViews} from './sd05.js'
import {aircraftFinish} from './ride-vtol-finish.js'

// 離着陸場の飛行用。展示機や別機体の客席をここへ混ぜない。
const sky={name:'SD-05',build:buildSd05Flight,option:{leftDoor:0,panelCover:false},views:sdViews,
  close:['電動機','尾の開口','窓越しの室内','座席','計器盤','計器盤の裏'],size:13.8,level:1.43}
const hex={name:'HEXA',build:buildHexa,option:{battery:true,covers:true},views:hexaViews,
  close:['画面と操縦桿','座席','室内右横'],size:6.9,level:1.34}
const fleet={
  sd05:sky, joby:{name:'Joby S4',build:buildJobyS4,option:{cabin:'expo',pilot:false},views:jobyViews,
    close:['機首','計器盤'],size:15.3,level:1.68},
  hexa:hex,hexa7:{...hex,option:{battery:true,covers:false}}
}
const smooth=x=>x*x*(3-2*x)
const unit=x=>Math.max(0,Math.min(1,x))
export function flightCraft(world,id='sd05'){
  const spec=fleet[id]
  if(!spec)throw Error('未登録の飛行機体')
  const {light,scene}=world
  const root=new T.Group(),options={...spec.option,interior:true,marks:true,screen:true,shadows:false,
    environment:null,textureWidth:world.camera.aspect<1?1536:id==='joby'?3072:2048}
  const model=spec.build({T,options})
  // 返却原本は機首が +X、右が +Z。会場は機首が -Z、右が +X。
  root.name='EXPO Vertiport '+model.group.name
  const finish=aircraftFinish(model.group,light)
  const map=instrumentMap(world,model,id)
  model.group.rotation.y=Math.PI/2
  root.add(model.group)
  const masks=[],cutout=new T.MeshBasicMaterial({visible:false})
  model.group.traverse(m=>{
    if(!m.isMesh)return
    if(m.isInstancedMesh)m.frustumCulled=false
    masks.push({m,mat:m.material,cutout})
  })
  light.cutouts.push(...masks)
  root.visible=false
  scene.add(root)
  let groundY,door=0,angle=0,tilt=0,disposed=false
  function pose({x,y,z,yaw,bank=0,nod=0,rate=0,open=false,forwardSpeed=0,virtual=false},dt){
    root.visible=true
    if(groundY===undefined)groundY=world.terrainMap.ground(pad[0],pad[2])
    map.update({x,z,yaw,virtual})
    root.position.set(x,y,z)
    root.rotation.set(nod,-yaw,bank,'YXZ')
    // 視覚上の補間。会期中の回転数や各ナセルの時系列を示すものではない。
    const advance=dt*1.55
    door+=Math.max(-advance,Math.min(advance,(open?1:0)-door))
    const k=unit(rate)
    angle=k?(angle+dt*k*31)%(Math.PI*2):0
    tilt=k?tilt+(smooth(unit(forwardSpeed/25))-tilt)*(1-Math.exp(-dt*1.4)):0
    root.updateMatrixWorld(true)
    model.update({rotor:angle,blur:smooth(unit((k-.12)/.85)),door,
      tilt,gearLoad:1-smooth(unit((y-groundY)/.55)),lights:false})
    finish.update()
    root.updateMatrixWorld(true)
  }
  function dispose(){
    if(disposed)return
    disposed=true
    root.removeFromParent()
    for(const mask of masks){
      const i=light.cutouts.indexOf(mask)
      if(i>=0)light.cutouts.splice(i,1)
      if(mask.m.isInstancedMesh)mask.m.dispose()
    }
    cutout.dispose()
    map.dispose()
    finish.dispose()
    model.dispose()
  }
  return {root,pose,dispose,spec,id,map}
}
