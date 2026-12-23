import * as T from './lib/three.module.min.js'
import {bearing,pad} from './ride-vtol-flight.js'

// MBS NEWS 2025/7/31 冒頭。1秒ごとのスキッドと着陸円の画面上の距離を
// 機体の見かけの高さで換算。ズームで地面が切れる前まで。高度計の値ではない。
const observed=[0,.04,.13,.27,.48,.72,1.02,1.34,1.66,1.96,2.13,2.25,2.42,2.55]
export const duration=observed.length-1
export function lift(t){
  const v=Math.max(0,Math.min(duration,t)),i=Math.floor(v)
  return observed[i]+((observed[i+1]??observed[i])-observed[i])*(v-i)
}
export function atPad(world){
  const [x,,z]=pad
  return {x,y:world.terrainMap.ground(x,z),z,yaw:bearing,rate:0}
}
// 地上試乗時の左側からの入室。テレビ大阪 23〜29秒に合わせた視点の補間で、実測の頭部軌跡ではない。
const approach=new T.CatmullRomCurve3([[-1.94,1.55,-.374],[-1.44,1.635,-.379],[-1.046,1.553,-.487],
  [-.665,1.515,-.536],[-.408,1.584,-.591],[-.212,1.681,-.642],[0,1.674,-.596]].map(v=>new T.Vector3(...v)))
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function cameraRig(world,craft){
  const eye=new T.Vector3(),target=new T.Vector3()
  const close={
    motor:[-4.505,2.398,-2.464,.807,1.81,.321],
    rivets:[-.733,1.637,.593,.835,1.682,.093],
    skid:[-.868,.261,-.563,1.429,1.823,.134],
    dial:[0,1.168,-1.356,.556,0,.088]
  }
  let view,azimuth,elevation,distance
  function set(which,mode){
    view=which
    azimuth=which==='outside'&&mode!=='flight'?1.773:0
    elevation=view==='outside'?(mode==='flight'?.39:.145):-.15
    if(view==='cabin'){azimuth=2.653;elevation=-.234}
    distance=mode==='flight'?13.7:11.9
    if(close[which]){
      distance=close[which][3]
      azimuth=close[which][4]
      elevation=close[which][5]
    }
  }
  function turn(dx,dy){
    azimuth+=dx
    elevation=clamp(elevation+dy,view==='outside'?-.21:-1.37,1.34)
  }
  function zoom(d){
    const min=close[view]?close[view][3]*.49:3.38
    distance=clamp(distance*Math.exp(d),min,close[view]?2.2:21)
  }
  function aim(state,dt,mode){
    const {x,y,z,yaw,bank=0}=state
    const inside=(view!=='outside'&&!close[view])||view==='dial'||mode==='entry'
    craft.pose({...state,inside,mock:view==='mock'||view==='rear'||view==='cabin'||view==='dial',reference:view==='reference'},dt)
    const ratio=world.camera.aspect
    if(close[view]){
      target.fromArray(close[view])
      const d=distance*Math.max(1,Math.min(1.64,1/ratio))
      eye.set(-d*Math.cos(elevation)*Math.sin(azimuth),d*Math.sin(elevation),d*Math.cos(elevation)*Math.cos(azimuth)).add(target)
      eye.y=Math.max(.062,eye.y)
      eye.applyMatrix4(craft.root.matrixWorld)
      target.applyMatrix4(craft.root.matrixWorld)
    }else if(inside){
      if(mode==='entry')approach.getPoint(clamp(state.entry,0,1),eye)
      else if(view==='cabin')eye.set(-.591,1.593,-.537)
      else if(view!=='rear')eye.set(0,1.674,-.596)
      else eye.set(-.325,1.634,.479)
      const t=state.entry??1
      const u=t*t*(3-2*t)
      const head=mode==='entry'?1.47*(1-u):azimuth
      const look=mode==='entry'?-.08-.314*Math.sin(t*Math.PI):elevation
      const c=Math.cos(look)
      target.set(c*Math.sin(head),Math.sin(look),-c*Math.cos(head)).add(eye)
      eye.applyMatrix4(craft.root.matrixWorld)
      target.applyMatrix4(craft.root.matrixWorld)
    }else{
      const a=yaw+azimuth,d=distance*Math.max(1,Math.min(1.68,1.015/ratio))
      target.set(x,y+1.31,z)
      eye.set(x-d*Math.cos(elevation)*Math.sin(a),Math.max(.48,y+1.31+d*Math.sin(elevation)),z+d*Math.cos(elevation)*Math.cos(a))
      if(mode==='flight')eye.y=Math.max(y+1.6,eye.y)
    }
    world.aim(eye.toArray(),target.toArray(),close[view]?(ratio<1?68:46):inside?(ratio<1?100:79):ratio<1?78:55,inside?bank:0)
    if((inside||close[view])&&world.camera.near>.034){
      world.camera.near=.034
      world.camera.updateProjectionMatrix()
    }
  }
  return {set,turn,zoom,aim}
}
