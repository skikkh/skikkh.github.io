import * as T from './lib/three.module.min.js'
import {fireworks} from './fire.js'
import {droneSwarm} from './drone.js'
import {waterScreen} from './mist.js'
const blue=new T.Vector3(.095,.29,1)
const violet=new T.Vector3(.69,.14,.99)
const tau=Math.PI*2
const axis=new T.Vector3(-.281,0,.96)
const center=new T.Vector3(-77.88,0,229.48)
const V=(...a)=>new T.Vector3(...a)
export const acts={
 fire:{title:'万博最後の花火',label:'閉幕日の花火',by:'ABCテレビニュース 記録映像',video:'3g64JdJL9dI',duration:317,
  cues:[[0,'開演'],[3,'最初の光'],[23,'紅と緑'],[37,'紫の花'],[59,'金色の波'],[104,'銀の大輪'],[119,'光の枝'],[133,'色の重なり'],[163,'光の輪'],[175,'一輪'],[192,'青の空'],[206,'紅の連なり'],[233,'花の波'],[240,'金の庭'],[264,'紅の星'],[285,'枝垂れ'],[297,'大団円'],[310,'余韻']]},
 drone:{title:'One World, One Planet.',label:'ドローンショー',by:'REDCLIFF 公式映像',video:'tsPOB27wmLI',duration:713,start:0,
  cues:[[0,'開演'],[40,'光の列'],[108,'交差'],[148,'球体'],[179,'砂時計'],[217,'光の環'],[274,'人'],[333,'蝶'],[370,'生命の木'],[429,'開花'],[465,'世界へ'],[501,'世界へのメッセージ'],[542,'協賛の光'],[583,'光のしずく'],[611.75,'ミャクミャク'],[632.65,'感謝の花火'],[654.25,'余韻'],[700.5,'東と西へ']]},
 day:{title:'水と空気のシンフォニー',label:'昼の噴水ショー',by:'観客席からの記録映像',video:'OpIXKcGGBhE',duration:307,start:0,
  cues:[[0,'開演'],[37,'波紋'],[105,'水の弧'],[147,'交差'],[203,'連なり'],[264,'フィナーレ']]},
 night:{title:'アオと夜の虹のパレード',label:'夜の水上ショー',by:'公式アーカイブ',video:'rBrqqwsNKWg',duration:1388,start:0,
  cues:[[0,'序章'],[58,'水の光'],[137,'出会い'],[228,'緑の息吹'],[448,'光の扇'],[523,'翠の波'],[580,'炎と水'],[718,'赤い光'],[775,'静寂'],[956,'再会'],[1115,'夜の虹'],[1192,'パレード'],[1307,'フィナーレ'],[1352,'終幕']]}
}
function stageLights(stage,light){
  const colors=Array.from({length:25},()=>new T.Color())
  const beams=new T.InstancedMesh(new T.CylinderGeometry(1,.033,1,14,1,true),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec3 C;varying vec2 U;
    void main(){C=instanceColor;U=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 C;varying vec2 U;
    void main(){gl_FragColor=vec4(C,pow(max(0.,1.-U.y),1.8)*.125);}`
  }),25)
  beams.frustumCulled=false
  const lights=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial(),25)
  lights.frustumCulled=false
  const projection=waterScreen(stage,light)
  stage.add(beams,lights)
  const o=new T.Object3D(),Y=V(0,1,0)
  function update(t,night,table){
    const hue=light.uniforms.eventColor.value
    if(!night){
      beams.visible=lights.visible=false
      projection(t,false)
      return
    }
    const flame=night&&t>=717&&t<777
    if(night){
      const average=V(0,0,0)
      for(let i=0;i<24;i++){
        let k=Math.min(Math.floor(t*4)*96,table.length-96)+i*4
        const r=table[k],g=table[k+1],b=table[k+2],d=Math.max(60,r,g,b)
        colors[i].setRGB((r/d)**2.4,(g/d)**2.4,(b/d)**2.4)
        average.add(V(colors[i].r,colors[i].g,colors[i].b))
      }
      hue.lerp(average.multiplyScalar(1/24),.48)
      if(flame)hue.set(1,.145,.014)
    }else{
      hue.copy(blue).lerp(violet,.5+.5*Math.sin(t*.18))
      if(t>482){
        // フィナーレの門は薄い黄緑。出口表示で明るい白に戻る。
        const gain=T.MathUtils.smoothstep(t,699,704)
        hue.set(.444+.397*gain,.492+.403*gain,.252+.415*gain)
      }
    }
    beams.visible=night||t<491
    for(let i=0;i<25;i++){
      const u=i/24-.5
      const p=center.clone().add(V(-179*u,-.69,-52*u)).addScaledVector(axis,night?8:46)
      const v=V(42*Math.sin(t*.56+i*.34),48+86*Math.abs(Math.sin(t*.14+i*.23)),47*Math.cos(i*.3+t*.31))
      if(night){
        v.multiplyScalar(.44)
        if(flame)v.set(Math.sin(t*9+i)*1.4,8+Math.sin(i+t*7)*4,0)
      }else v.y*=2.
      const wide=flame?1.55:night?1.75:2.14
      o.position.copy(p).addScaledVector(v,.5)
      o.scale.set(wide,v.length(),wide)
      o.quaternion.setFromUnitVectors(Y,v.clone().normalize());o.updateMatrix()
      const k=night&&!flame?colors[Math.min(i,23)]:new T.Color(hue.x,hue.y,hue.z)
      const quiet=t>110&&t<435||t>774&&t<942
      const power=night?flame?1.2:(quiet?.046:.84)*(.042+.86*Math.pow(Math.abs(Math.sin(t*.52+i*.3)),4)):t<56||t>373&&t<489?.16+.37*Math.pow(Math.abs(Math.cos(t*.083)),9):.013
      beams.setMatrixAt(i,o.matrix);beams.setColorAt(i,k.clone().multiplyScalar(power))
      o.position.copy(p);o.scale.setScalar(.19+power*.18);o.updateMatrix()
      lights.setMatrixAt(i,o.matrix);lights.setColorAt(i,k)
    }
    for(const o of [beams,lights]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
    projection(t,night)
  }
  return update
}
async function score(name){
  const r=await fetch('model/'+name+'.bin')
  if(!r.ok)throw Error('演出データを取得できません')
  const data=new Uint8Array(await r.arrayBuffer())
  const night=name==='night'
  const tex=new T.DataTexture(data,night?24:21,data.length/(night?96:21),night?T.RGBAFormat:T.RedFormat)
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
}
export function performances(scene,light,jets,mobile,film){
  const stage=new T.Group()
  scene.add(stage)
  stage.visible=false
  const lights=stageLights(stage,light)
  const cache={},u=jets.material.uniforms
  let swarm=null,fire=null,name=null,token=0
  async function play(id){
    const seq=++token
    if(id&&!cache[id]){
      cache[id]=id==='fire'?fireworks(light,u.pixelHeight,mobile,film):id==='drone'?await droneSwarm(light,mobile):await score(id)
    }
    if(seq!==token)return false
    name=id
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
    if(id==='day'||id==='night'){
      u.score.value=cache[id];u.duration.value=cache[id].image.height*.25
    }
    u.mode.value=!id?0:id==='day'?1:id==='night'?2:3
    light.show(id)
    light.refresh()
    return true
  }
  function update(t){
    if(name==='fire')fire.update(t)
    if(name==='night'||name==='drone'){
      for(const child of stage.children)if(!child.userData.special)child.visible=true
      lights(t,name==='night',u.score.value?.image.data)
      if(name==='drone')swarm.update(t,u.pixelHeight.value)
    }
  }
  return {play,update,stage,get fire(){return fire}}
}
