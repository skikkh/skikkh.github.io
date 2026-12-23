import {besidePort,flight,restricted,pad} from './ride-vtol-flight.js'
import {aircraft} from './ride-vtol-aircraft.js'
import {atPad,cameraRig,lift,duration} from './ride-vtol-view.js'
import {cockpit} from './ride-vtol-ui.js'

// 歩行の視点は地上に保持する。機内の視点を地図や中断復帰用の徒歩座標にしない。
export function rideVtol({world,nav,show,gallery,ui,signal,display=cockpit,build=aircraft}){
  let phase='ground',plane,alpha=0,queued='',preparing='',warning=false
  let mode,view,craft,rig,open=false,elapsed=0
  const panel=display({board,back,turn,zoom:d=>rig?.zoom(d),change,door,replay,signal})
  const blocked=()=>restricted(show.active||preparing)
  const near=()=>!gallery.active&&besidePort(nav.focus)
  function prepare(){
    if(craft)return
    craft=build(world)
    rig=cameraRig(world,craft)
  }
  signal?.addEventListener('abort',()=>craft?.dispose(),{once:true})
  function ground(){
    const pos=nav.focus.base
    if(Math.abs(pos.x-pad[0])<160&&Math.abs(pos.z-pad[2])<160){
      prepare()
      if(!craft.root.visible)craft.pose(atPad(world),.1)
    }else if(craft)craft.root.visible=false
  }
  function change(next){
    view=next
    if(mode==='entry'&&view!=='front')mode='inspect'
    if(!['outside','front','reference'].includes(view))open=false
    rig.set(view,mode)
    panel.settings?.(mode,view,open)
  }
  function turn(dx,dy){
    if(phase!=='flying')return
    if(mode==='entry')return
    if(plane&&view!=='rear'){
      plane.turn(dx)
      rig.turn(0,dy)
    }else rig.turn(dx,dy)
  }
  function door(){
    if(mode!=='inspect')return
    open=!open
    panel.settings(mode,view,open)
  }
  function replay(next){
    if(phase!=='flying'||mode==='flight')return
    mode=next;elapsed=0;open=next==='entry'
    craft.pose({...atPad(world),open},2)
    change(open?'front':'outside')
  }
  function board(which='flight'){
    if(phase!=='ground'||!near())return
    if(blocked()){ui.message('今は乗れません');return}
    prepare()
    mode=which
    elapsed=0;open=false
    nav.stop()
    ui.engaged()
    panel.enter()
    change('outside')
    phase='boarding'
  }
  function back(){
    if(phase==='ground'||phase==='return'||phase==='landed')return
    phase='return'
    panel.clear()
    plane?.halt()
  }
  async function play(id){
    if(preparing||show.active)return
    preparing=id
    try{await show.start(id)}finally{preparing=''}
  }
  function startShow(id){
    if(phase==='ground')return play(id)
    if(!queued){queued=id;back()}
  }
  function fly(dt){
    const control=panel.input()
    let state
    if(plane){
      rig.turn(0,control.tilt*dt)
      state=plane.update(dt,control)
      if(state.blocked&&!warning)ui.message('これ以上進めません',1800)
      warning=state.blocked
    }else{
      state=atPad(world)
      rig.turn(control.rotate*dt,control.tilt*dt)
      rig.zoom(-control.forward*dt)
      if(mode==='demo'){
        elapsed=Math.min(duration,elapsed+dt)
        state.y+=lift(elapsed)
        state.rate=1
      }else if(mode==='entry'){
        elapsed=Math.min(6,elapsed+dt)
        state.entry=elapsed/6
        state.open=true
        if(elapsed===6){mode='inspect';change('front')}
      }else state.open=open
    }
    world.post.lens.value=0
    world.post.focus.set(0,0)
    rig.aim(state,mode==='demo'&&elapsed>=duration?0:dt,mode)
    panel.readout({...state,mode,elapsed})
  }
  // true のフレームだけ通常の nav.tick を休止。暗転の頂点で先に徒歩視点を復帰する。
  function tick(dt){
    if(phase==='ground'){
      ground()
      panel.prompt(near(),blocked())
      return false
    }
    const step=Math.min(.1,dt)/.42
    if(phase==='boarding'||phase==='return'){
      alpha=Math.min(1,alpha+step)
      panel.fade(alpha)
      if(alpha===1){
        if(phase==='return'){
          plane=null
          warning=false
          phase='landed'
          nav.stop()
          craft.pose(atPad(world),2)
          panel.landed()
          return false
        }
        if(mode==='flight')plane=flight(world)
        phase='flying'
      }
    }else if(alpha>0){
      alpha=Math.max(0,alpha-step)
      panel.fade(alpha)
    }
    if(phase==='landed'){
      if(alpha===0){
        phase='ground'
        panel.exit()
        const id=queued
        queued=''
        if(id)play(id)
      }
      return false
    }
    if(phase==='flying')fly(Math.min(.1,dt))
    return true
  }
  return {tick,startShow,get active(){return phase!=='ground'}}
}
