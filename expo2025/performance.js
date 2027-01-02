import {together} from './lamp-pairs.js'
import {modelSignal} from './resources.js'
import {waterTraces} from './water-traces.js'
import {mistGlints} from './mist-glints.js'
import {waterDrawing} from './water-drawing.js'
import {wingProjection} from './wing-projection.js'
import * as T from './lib/three.module.min.js'
import {fireworks} from './fire.js'
import {droneSwarm} from './drone.js'
import {waterScreen} from './mist.js'
import {flames} from './blaze.js'
import {lagoon} from './lagoon.js'
import {rainbow} from './rainbow.js'
import {petals} from './petals.js'
import {upper} from './uplift.js'
import {waterScore} from './water-score.js'
import {blueAct,blueImpulse} from './blue-impulse.js'
import {daylightEvents} from './daylight-events.js'
import {dayScore} from './noon.js'
import {flight} from './flight.js'
import {steering} from './steering.js'
import {shafts} from './shafts.js'
import {columnMist} from './column-mist.js'
export const acts={
 blue:blueAct,
 fire:{title:'EXPO Thanks 花火大会',label:'閉幕日の花火',by:'ABCテレビニュース 記録映像',video:'3g64JdJL9dI',duration:317,
  cues:[[0,'開演'],[3,'最初の光'],[23,'紅と緑'],[37,'紫の花'],[59,'金色の波'],[104,'銀の大輪'],[119,'光の枝'],[133,'色の重なり'],[163,'光の輪'],[175,'一輪'],[192,'青の空'],[206,'紅の連なり'],[233,'花の波'],[240,'金の庭'],[264,'紅の星'],[285,'枝垂れ'],[297,'大団円'],[310,'余韻']]},
 drone:{title:'One World, One Planet.',label:'ドローンショー',by:'REDCLIFF 公式映像',video:'tsPOB27wmLI',duration:713,start:0,
  cues:[[0,'開演'],[40,'光の列'],[108,'交差'],[148,'球体'],[179,'砂時計'],[217,'光の環'],[274,'人'],[333,'蝶'],[370,'生命の木'],[429,'開花'],[465,'世界へ'],[501,'世界へのメッセージ'],[542,'協賛の光'],[583,'光のしずく'],[611.75,'ミャクミャク'],[632.08,'感謝の花火'],[654.25,'余韻'],[700.5,'東と西へ']]},
 day:{title:'水と空気のシンフォニー',label:'昼の噴水ショー',by:'観客席からの記録映像',video:'OpIXKcGGBhE',duration:307,start:0,
  cues:[[0,'開演'],[37,'波紋'],[105,'水の弧'],[147,'交差'],[203,'連なり'],[264,'フィナーレ']]},
 night:{title:'アオと夜の虹のパレード',label:'夜の水上ショー',by:'公式アーカイブ',video:'rBrqqwsNKWg',duration:1388,start:0,
  cues:[[0,'序章'],[58,'水の光'],[137,'出会い'],[228,'緑の息吹'],[448,'光の扇'],[523,'翠の波'],[580,'炎と水'],[590.1,'金色の扇'],[598.1,'光の波紋'],[667.41,'最初の炎'],[685.6,'赤い水面'],[701.9,'門の上の扇'],[718,'赤い光'],[734.03,'水上を巡る炎'],[749.08,'炎の列'],[775,'静寂'],[956,'再会'],[1115,'月の光'],[1136,'夜の虹'],[1192,'パレード'],[1307,'フィナーレ'],[1352,'終幕']]}
}
export function performances(scene,light,jets,mobile,film,renderer){
  const stage=new T.Group()
  scene.add(stage)
  stage.visible=false
  const cache={},u=jets.material.uniforms
  const basin=new T.Group()
  stage.add(basin)
  const surface=waterScreen(basin,light,u.pixelHeight,mobile)
  const traces=waterTraces(basin,surface,mobile)
  let drawings,drawingLoad,glints,glintLoad
  let wings,wingLoad
  let rays,raysLoad,petal,petalLoad
  let haze,hazeLoad,ignition,motion,motionLoad,finale,finaleLoad,rise,riseLoad
  const pending={}
  const daytime=daylightEvents(acts.day.duration,blueAct.duration)
  let aircraft,usingDay=false,automatic=false,failedDay=-1
  const waterBounds=new T.Box3(new T.Vector3(-153,-2,186),new T.Vector3(-3,40,273))
  const clip=new T.Frustum(),matrix=new T.Matrix4()
  function hideAircraft(){if(aircraft)aircraft.group.visible=false}
  function request(id){
    return pending[id]??=Promise.resolve(load(id)).then(result=>{
      cache[id]=result
      if(!film&&id!==wanted&&id!==name&&!(id==='day'&&automatic))retire(id)
    }).finally(()=>{delete pending[id]})
  }
  // 自動表示では play() を呼ばず、散策の操作と照明を保つ。読込の完了は
  // 表示の許可と分け、夜景や手動公演に移ったあとの反映を防ぐ。
  function ambientWater(t,camera){
    if(t<0){
      failedDay=-1
      if(automatic){
        automatic=false
        if(!name&&wanted!=='day')retire('day')
      }
    }
    const visible=t>=0&&camera&&clip.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(waterBounds)
    // 初期表示に追加読込を重ねない。記録の水柱は3.437秒から294.843秒未満。
    if(visible&&t<294.843&&failedDay!==daytime.slot&&!cache.day&&!pending.day&&t>.65){
      automatic=true
      const slot=daytime.slot
      request('day').catch(error=>{
        failedDay=slot
        if(!modelSignal.aborted)console.warn('散策中の噴水を読み込めません',error)
      })
    }
    if(visible&&cache.day&&t>=3.437&&t<294.843){
      automatic=usingDay=true
      u.impulse.value=cache.day.impulse
      u.score.value=cache.day.texture
      u.mode.value=1
      u.time.value=t
      cache.day.update(t)
    }else if(usingDay){
      u.mode.value=0
      u.impulse.value=u.score.value=null
      usingDay=false
    }
  }
  function load(id){
    if(id==='night'){
      wingLoad??=wingProjection(basin,surface).then(x=>{wings=x}).catch(error=>{wingLoad=null;throw error})
      drawingLoad??=wingLoad.then(()=>waterDrawing(basin,surface,mobile)).then(x=>{drawings=x}).catch(error=>{drawingLoad=null;throw error})
      glintLoad??=drawingLoad.then(()=>mistGlints(basin,surface)).then(x=>{glints=x}).catch(error=>{glintLoad=null;throw error})
      hazeLoad??=columnMist(basin,light,mobile).catch(error=>{hazeLoad=null;throw error})
      petalLoad??=petals(basin,light.uniforms.time,u.pixelHeight,mobile).catch(error=>{petalLoad=null;throw error})
      raysLoad??=shafts(basin,light,u.pixelHeight,mobile).catch(error=>{raysLoad=null;throw error})
      motionLoad??=steering(basin,light,u.pixelHeight,mobile).catch(error=>{motionLoad=null;throw error})
      finaleLoad??=rainbow(basin,surface.opt,light.uniforms.time,mobile).catch(error=>{finaleLoad=null;throw error})
      riseLoad??=upper(basin,surface.opt,light.uniforms.time,u.pixelHeight,mobile).catch(error=>{riseLoad=null;throw error})
      return Promise.all([raysLoad,waterScore(),motionLoad,finaleLoad,riseLoad,petalLoad,flight(false),hazeLoad,surface.gate.load(),wingLoad,drawingLoad,glintLoad]).then(([beams,score,parts,end,plume,flower,impulse,cloud])=>{
        haze=cloud
        petal=flower
        rays=beams
        rise=plume
        finale=end
        motion=parts
        return {...score,impulse}
      })
    }
    if(id==='day')return Promise.all([dayScore(),flight(true)]).then(([score,impulse])=>({...score,impulse}))
    if(id==='fire')return fireworks(light,u.pixelHeight)
    if(id==='drone')return droneSwarm(light,mobile)
    return null
  }
  let swarm=null,fire=null,name=null,token=0
  const tourColor=new T.Vector3()
  function select(id){
    // 散策時の色を退避し、次の演目や散策に前の演目の色を持ち越さない。
    if(!name&&id)tourColor.copy(light.uniforms.eventColor.value)
    if(name&&name!==id)light.uniforms.eventColor.value.copy(tourColor)
    name=id
  }
  // 再入場時には同じ版指定の HTTP キャッシュから展開する。
  // 直後の見直しは保持し、別の公演へ移る時は大きな記録を同時に持たない。
  let wanted=null,expiry=0
  function retire(id){
    const item=cache[id]
    if(!item)return
    delete cache[id]
    if(id==='drone'||id==='fire'){
      const root=id==='drone'?item.swarm:item.group
      if(item===swarm)swarm=null
      if(item===fire)fire=null
      root.removeFromParent()
      root.traverse(m=>{
        if(m.geometry&&!modelSignal.aborted)renderer?.releaseDetails?.([m])
        m.geometry?.dispose()
        m.material?.dispose()
      })
    }else{
      for(const key of ['score','impulse','emit','ledCore','sections']){
        const ref=u[key]
        if(ref.value&&(ref.value===item.impulse||ref.value===item.texture||ref.value===item.illuminated||
          ref.value===item.emit||ref.value===item.ledCore||ref.value===item.profile))ref.value=null
      }
      item.impulse.dispose()
      if(id==='day')item.texture.dispose()
      else item.dispose(surface)
    }
  }
  function trim(){
    for(const id of Object.keys(cache))if(id!==wanted&&id!==name&&!(id==='day'&&automatic))retire(id)
  }
  if(!film)modelSignal.addEventListener('abort',()=>{
    token++
    aircraft?.dispose()
    aircraft=null
    automatic=false
    clearTimeout(expiry)
    wanted=null
    select(null)
    trim()
  },{once:true})
  async function play(id,at){
    const seq=++token
    if(id)automatic=false
    if(!film){
      clearTimeout(expiry)
      wanted=id
      if(id)trim()
    }
    // 準備中の連打で複数公演を同時に展開しない。最新の選択と同じ公演の共有は従来どおり。
    if(mobile&&!film&&id&&id!=='blue'&&!cache[id]&&!pending[id]){
      const loading=Object.values(pending)
      if(loading.length){
        await Promise.allSettled(loading)
        if(seq!==token)return false
      }
    }
    if(id&&id!=='blue'&&!cache[id]){
      try{await request(id)}catch(error){
        if(seq===token)wanted=null
        throw error
      }
    }
    if(seq!==token)return false
    if(id==='night'){
      try{await traces.prepare(at)}catch(error){
        if(seq===token)wanted=null
        throw error
      }
    }
    if(seq!==token)return false
    hideAircraft()
    usingDay=false
    select(id)
    if(!film){
      if(id)trim()
      // 携帯では他の区画を開く前に公演専用の記録を返す。再生中や準備中のものは trim の対象外。
      else expiry=setTimeout(trim,mobile?2000:45000)
    }
    if(swarm)swarm.swarm.visible=false
    if(fire)fire.group.visible=false
    stage.visible=id==='night'||id==='drone'||id==='fire'
    for(const child of stage.children)if(!child.userData.special)child.visible=false
    light.uniforms.spill.value.setScalar(0)
    light.uniforms.spectacle.value=stage.visible?1:0
    light.uniforms.flying.value=light.uniforms.droneSky.value=id==='drone'?1:0
    light.uniforms.fire.value=id==='fire'?1:0
    if(id==='fire'){
      fire=cache[id]
      if(!fire.group.parent)stage.add(fire.group)
      fire.group.userData.special=true
      fire.group.visible=true
      light.uniforms.eventColor.value.set(.22,.14,.205)
    }
    if(id==='drone'){
      swarm=cache[id]
      if(!swarm.swarm.parent)stage.add(swarm.swarm)
      swarm.swarm.userData.special=true
      swarm.swarm.visible=true
    }
    basin.visible=id==='night'
    u.impulse.value=basin.visible||id==='day'?cache[id].impulse:null
    if(id==='day'){cache.day.update(0);u.score.value=cache.day.texture}
    if(id==='night'){
      ignition??=flames(basin,mobile)
      surface.lamps??=lagoon(basin,light.uniforms.time,u.pixelHeight,mobile)
      u.score.value=cache.night.illuminated
      u.emit.value=cache.night.emit
      u.ledCore.value=cache.night.ledCore
      u.sections.value=cache.night.profile
    }
    u.mode.value=!id?0:id==='day'?1:id==='night'?2:3
    light.show(id)
    light.refresh()
    return true
  }
  function update(t,camera){
    u.time.value=t
    const outdoor=!film&&!name&&!wanted&&!modelSignal.aborted
    const airTime=name==='blue'?t:outdoor?daytime.state.air:-1
    if(airTime>=0){
      aircraft??=blueImpulse(scene,mobile,renderer)
      aircraft.update(airTime)
    }else if(aircraft){
      aircraft.dispose()
      aircraft=null
    }
    if(!name&&!film)ambientWater(outdoor?daytime.state.water:-1,camera)
    if(name==='day')cache.day.update(t)
    if(name==='fire')fire.update(t)
    if(name==='drone')swarm.update(t,u.pixelHeight.value)
    if(name==='night'){
      rays.update(t)
      petal.update(t)
      motion.update(t)
      finale.update(t)
      rise.update(t)
      u.allOn.value=together(t)?1:0
      cache.night.update(t,light.uniforms,surface,ignition,motion.curves)
      wings.update(t)
      drawings.update(t)
      glints.update(t)
      traces.update(t)
      surface.gate.update(t)
      surface.lamps.userData.sampleBanks(t)
      haze.update(t,surface.lamps)
    }
  }
  return {play,update,daylight:daytime.step,hideAircraft,stage,gateProjection:surface.gate,get drawings(){return drawings},get wings(){return wings},get fire(){return fire}}
}
