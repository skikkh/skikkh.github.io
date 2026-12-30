import {padPlace,onPad,padWalk,parkModel} from './vertiport-pad.js'
import {port,besidePort,flight,restricted,pad} from './ride-vtol-flight.js'
import {flightCraft} from './ride-vtol-fleet.js'
import {aircraft} from './ride-vtol-aircraft.js'
import {atPad,cameraRig,lift,duration} from './ride-vtol-view.js'
import {cockpit} from './ride-vtol-ui.js'

// 歩行の視点は地上に保持する。機内の視点を地図や中断復帰用の徒歩座標にしない。
export function rideVtol({world,nav,show,gallery,ui,signal,display=cockpit,build=flightCraft}){
  if(signal?.aborted)return {tick:()=>false,startShow(){},active:false}
  let phase='ground',plane,alpha=0,warning=false,prompted=false
  let mode,view,craft,rig,origin,open=false,elapsed=0,away=0
  let choice='sd05',example=false
  parkModel(choice)
  function cross(){
    if(phase!=='ground'||!near()||signal?.aborted||blocked())return
    const {x,z}=nav.focus.base
    nav.place(onPad(x,z)?port:padPlace)
    prompt()
  }
  const panel=display({board,cross,select,scale,back,turn,zoom:d=>rig?.zoom(d),change,door,replay,signal})
  // 降機待ちから素材の読込完了まで、撮影側と同じ予約を参照する。
  const blocked=()=>restricted(show.active||world.pendingShow)
  const near=()=>!gallery.active&&besidePort(nav.focus)
  function prompt(){
    if(phase!=='ground'||signal?.aborted)return
    const visible=near()
    if(visible||prompted)panel.prompt(visible,blocked(),visible&&onPad(nav.focus.base.x,nav.focus.base.z))
    prompted=visible
  }
  // 「散策に戻る」と Escape はどちらも公演を解除してから徒歩視点を復元する。
  const exit=nav.exit
  function exitShow(){
    exit.call(nav)
    prompt()
  }
  if(exit)nav.exit=exitShow
  // 駐機中は pose が確定した行列を使う。非表示でも親からの強制更新が子まで届くため両方を切り替える。
  function autoMatrices(enabled){
    if(build!==flightCraft&&build!==aircraft)return
    craft.root.traverse(m=>{m.matrixAutoUpdate=m.matrixWorldAutoUpdate=enabled})
  }
  function park(dt){
    craft.pose(atPad(world),dt)
    autoMatrices(false)
  }
  function prepare(){
    away=0
    if(craft){autoMatrices(true);return}
    craft=example?aircraft(world):build(world,choice)
    rig=cameraRig(world,craft)
  }
  function select(id){
    if(phase!=='ground'||signal?.aborted||blocked()||!near()||!['sd05','joby','hexa','hexa7'].includes(id))return false
    if(id!==choice){
      release()
      choice=id
      parkModel(id)
      const {x,z}=nav.focus.base
      if(onPad(x,z)&&!padWalk(x,z))nav.place(padPlace)
      prepare()
      park(1)
    }
    return true
  }
  function release(){
    craft?.dispose()
    craft=rig=null
  }
  signal?.addEventListener('abort',()=>{
    phase='ground'
    world.pendingShow=''
    if(nav.exit===exitShow)nav.exit=exit
    plane=null
    release()
  },{once:true})
  function ground(dt){
    const pos=nav.focus.base
    const inside=Math.abs(pos.x-pad[0])<160&&Math.abs(pos.z-pad[2])<160
    if(inside){
      if(!craft?.root.visible){
        prepare()
        park(.1)
      }
    }else if(craft){
      craft.root.visible=false
      // 乗り場の境界を往復する間は再利用し、離れたままなら機体と影の除外登録を解放する。
      away+=dt
      if(away>=3)release()
    }
    return inside
  }
  let detail=-1,local=false
  function scale(){
    if(phase!=='flying'||mode!=='flight'||view!=='map'||!craft?.map)return
    local=!local
    craft.map.setZoom(local)
    panel.scale(local)
  }
  function change(next){
    if(next==='map'&&(mode!=='flight'||!craft?.map))return
    if(!rig)return
    // 従来の白い参考模型と翌年の計器は見学時の別表示に限る。
    const ref=['mock','rear','cabin','dial','reference'].includes(next)
    if(ref&&(choice!=='sd05'||mode!=='inspect'))return
    if(example!==ref){
      example=ref
      release()
      prepare()
    }
    if(next==='detail'){
      if(!craft.spec||mode!=='inspect')return
      detail=(detail+1)%craft.spec.close.length
    }else detail=-1
    view=next
    if(mode==='entry'&&view!=='front')mode='inspect'
    if(!['outside','front','reference'].includes(view))open=view==='detail'&&craft.spec?.close[detail]==='座席'&&choice==='sd05'
    rig.set(view,mode,detail)
    panel.settings?.(mode,view,open,craft.spec,detail)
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
    if(mode!=='inspect'||choice!=='sd05')return
    open=!open
    panel.settings(mode,view,open,craft.spec,detail)
  }
  function replay(next){
    if(phase!=='flying'||mode==='flight')return
    if(choice!=='sd05'&&next!=='inspect')return
    if(example){example=false;release();prepare()}
    mode=next;elapsed=0;open=next==='entry'
    craft.pose({...atPad(world),open},2)
    change(open?'front':'outside')
  }
  function board(which='flight'){
    if(signal?.aborted||phase!=='ground'||!near())return
    if(blocked()){ui.message('今は乗れません');return}
    prepare()
    local=false
    craft.map?.setZoom(false)
    panel.scale?.(local)
    mode=which
    origin=nav.spot
    elapsed=0;open=false
    phase='boarding'
    nav.stop()
    ui.engaged()
    panel.enter()
    change('outside')
  }
  function back(){
    if(phase==='ground'||phase==='return'||phase==='landed')return
    phase='return'
    panel.clear()
    plane?.halt()
  }
  async function play(id){
    if(signal?.aborted)return
    try{
      prompt()
      await show.start(id)
    }finally{
      if(!signal?.aborted){
        world.pendingShow=''
        prompt()
      }
    }
  }
  function startShow(id){
    if(signal?.aborted||world.pendingShow||show.active)return
    world.pendingShow=id
    if(phase==='ground')return play(id)
    back()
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
        state.rate=Math.min(1,elapsed/.52)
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
    if(signal?.aborted)return false
    if(phase==='ground'){
      // 乗り場は機体の表示範囲内。遠方では表示中の案内を一度だけ閉じる。
      if(ground(dt)||prompted)prompt()
      return false
    }
    // 時刻だけの変更は飛行を続ける。地図等で別地点に移れば、新しい視点を優先する。
    if(nav.spot!==origin||gallery.active||(phase!=='landed'&&!besidePort(nav.focus))){
      world.pendingShow=''
      back()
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
          if(example){example=false;release();prepare()}
          craft.map?.setZoom(false)
          park(2)
          ground(0)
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
        const id=world.pendingShow
        panel.exit()
        if(id)play(id)
        else prompt()
      }
      return false
    }
    if(phase==='flying')fly(Math.min(.1,dt))
    return true
  }
  return {tick,startShow,get active(){return phase!=='ground'},
    // 搭乗・降機を押してから最初に暗転するまでの間も含む。暗転が明けたら離陸中も撮れる。
    get photoTransition(){return phase==='boarding'||phase==='return'||phase==='landed'||alpha>0}}
}
