import {WebGLRenderer} from './lib/three.module.min.js'
import {originalLabel} from './visitor-english.js'
import {court} from './yumeshima.js'
// 大階段では会場と改札を同じ視点で描く。地上の復帰先を残し、乗車中は会場を描かない。
export function chuo(world,canvas,button,ui,stop,clips=null){
 let ride=null,token=0,pending=null,warming=null,last=null,railGL=null,notice=''
 let presented=false,descending=false
 function caption(text,ms){notice=text;ui.message(text,ms)}
 // 画面の小さい機器とタッチ機器は、縁の処理を合成側だけで行い描画先のメモリを増やさない。
 const small=()=>innerWidth<800||(globalThis.navigator?.maxTouchPoints||0)>1
 function clean(fn){
   try{fn()}catch(e){console.warn('中央線の終了処理',e)}
 }
 function enterRail(){
   if(world.renderer.isWebGLRenderer||!world.renderer.device)return
   const surface=document.createElement('canvas')
   surface.id='chuoScene'
   surface.setAttribute('aria-hidden','true')
   surface.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
   // 縁の段差は合成で消すため、画面側に多重標本の描画先は持たない。
   railGL=new WebGLRenderer({canvas:surface,antialias:false,alpha:true,stencil:false})
   surface.addEventListener('webglcontextlost',()=>{
     if(railGL?.domElement===surface){
       close()
       ui.message('中央線の表示が中断されました。夢洲駅の入口に戻りました。',5500)
     }
   })
 }
 // 改札階の開口から見える範囲では会場も毎フレーム描く。駅の座標と会場の座標を
 // 同じ剛体変換で往復し、目線・画角・時刻を共有する。ホームや列車では二重に描かない。
 function joined(){
   const s=ride?.state
   // 吹き抜けを望む改札階と、会場の屋根や階段が見える区間。
   return !!s&&!s.station&&(s.level===2||s.level===1&&s.x>20)
 }
 function project(){
   const camera=ride.camera,a=camera.rotation,yaw=turn-a.y
   const u=camera.position.z-court.z,v=lip-camera.position.x+ride.entryX
   const x=cx-u*c+v*s,z=cz-u*s-v*c,y=camera.position.y-15.36+.382
   const h=Math.cos(a.x)
   world.aim([x,y,z],[x+h*Math.sin(yaw),y+Math.sin(a.x),z-h*Math.cos(yaw)],camera.fov,a.z)
 }
 function render(still=false,venue){
   if(!ride)return
   const r=railGL||world.renderer,open=joined()
   if(railGL&&!still&&(r.domElement.width!==canvas.width||r.domElement.height!==canvas.height))
     r.setSize(canvas.width,canvas.height,false)
   const hour=world.light?.sceneHour
   if(open&&!still&&venue){
     ride.lens(world.camera.aspect,hour)
     project()
     const ready=venue()
     if(ready==='preparingView'){presented=false;return ready}
   }
   ride.render(r,world.camera.aspect,hour,open,!!railGL)
   if(!still)presented=true
 }
 const label=button.querySelector('span'),time=button.querySelector('small')
 const entrance={label:'中央線　夢洲駅に入る',dir:-1},plaza={}
 const shortcut=document.createElement('button')
 shortcut.id='stationTrip';shortcut.type='button';shortcut.className='glass tour';shortcut.hidden=true
 button.after(shortcut)
 let offered=null
 const arrived='コスモスクエア駅に着きました。夢洲行きは2番線です。'
 function canJump(){
   const s=ride?.state
   return !!s&&!s.station&&!s.returned&&(s.x>=65||s.z<court.wall)&&(s.level===2||s.level===1)
 }
 function shortcutLabel(){
   const title=!ride||canJump()?'コスモスクエアへ移動':'夢洲駅前へ戻る'
   if(originalLabel(shortcut)!==title)shortcut.textContent=title
 }
 function offer(choice){
   offered=choice===entrance||choice===plaza?choice:null
   button.classList.toggle('station',!!offered)
   shortcut.hidden=!offered||!!pending
   if(!offered)return
   // 地図の「夢洲駅」は正面広場。階段に近づくまでは直行だけを案内する。
   time.textContent=''
   button.hidden=offered===plaza&&!pending&&!ride
   shortcutLabel()
 }
 // yumeshima.js の地上座標。階段を下りる向きが駅内の -x、左の開口へ向かう向きが +z。
 const cx=562.40716,cz=-298.88409,c=.773014043528,s=.634388909509,lip=-26.43
 const turn=Math.atan2(s,c)+Math.PI/2
 function offset({x,z}){
   const a=x-cx,b=z-cz
   return [-a*c-b*s,a*s-b*c]
 }
 function near(aim){
   if(aim.mode!=='walk')return
   const [u,v]=offset(aim.base)
   // B0-7 は v=-48.90、METRO は -31.29。大階段の下端は -4.716。
   if(Math.abs(u)<8.2&&v>=-49&&v< -4.316)return v>=-34.6?entrance:plaza
 }
 function belowLip(aim){return offset(aim.base)[1]>=lip}
 function close(){
   // 途中の一項目が破棄済みでも、残りの描画資源と操作を片付ける。
   const current=ride||warming,req=pending,r=railGL
   if(!current&&!req&&!r)return
   token++
   ride=warming=pending=railGL=last=null
   presented=descending=false
   offer(offered)
   clean(()=>req?.abort())
   clean(()=>current?.dispose(clean))
   clean(()=>r?.domElement.remove())
   clean(()=>r?.dispose())
   clean(()=>r?.forceContextLoss())
   // 別の場所へ移動したら直前の車内放送だけを消す。新しい案内は残す。
   if(notice&&originalLabel(document.getElementById('notify'))===notice)ui.message('')
   notice=''
   label.textContent=entrance.label;time.textContent=''
   button.classList.remove('skip')
   button.classList.add('descending')
 }
 // 駅と車両を区切りながら組み、プログラムの用意まで済ませてから切り替える。途中で閉じた分は残さない。
 async function prepare(aim,id){
   const {prepareRide}=await import('./chuo-view.js'),open=()=>id===token
   if(!open())return
   const next=await prepareRide(offset(aim.base)[0],caption,clips,small()?0:4,open,pending.signal,!!aim.aboard,!!aim.cosmosquare)
   if(!next)return
   if(!open()){clean(()=>next.dispose(clean));return}
   warming=next
   return showRail(id,aim)
 }
 // 待機中の駅は warming だけが保持し、閉じたら応答前でも手放せるようにする。
 async function showRail(id,aim){
   enterRail()
   const r=railGL||world.renderer
   if(railGL)r.setSize(canvas.width,canvas.height,false)
   await warming.warm(r,world.camera.aspect,world.light?.sceneHour)
   if(id!==token)return
   if(!aim.aboard&&!aim.cosmosquare){
     // 組立中に進んだ分も含め、会場で表示した最後のカメラと実際の足の位置を別々に引き継ぐ。
     const view=world.camera,[u,v]=offset(view.position),a=view.rotation
     const from=aim.walkingAim||aim,[side,depth]=offset(from.base)
     warming.enterOnFoot(side,lip-depth,from.yaw-turn,from.pitch,view.fov,view.aspect,{
       x:warming.entryX+lip-v,y:view.position.y+15.36-.382,z:u+court.z,pitch:a.x,yaw:turn+a.y,roll:a.z
     })
   }
   if(railGL)canvas.after(railGL.domElement)
   if(!descending)stop()
   ride=warming;warming=null;pending=null;descending=false
   offer(offered)
   button.classList.remove('descending')
   button.classList.add('skip')
   label.textContent=ride.tick(0,0,0,0)
   if(aim.cosmosquare){
     caption(arrived,4700)
   }else if(aim.aboard){
     caption('夢洲発　次はコスモスクエアです。扉が閉まります。',4700)
   }else if(!aim.walkingAim)caption('大階段の下で左へ。右手の南改札を通り、1番線へ。',4700)
 }
 function enter(aim){
   if(ride){
     if(aim.cosmosquare&&canJump()){
       stop();ride.toPlatform();presented=false
       label.textContent=ride.tick(0,0,0,0)
       shortcutLabel();caption(arrived,4700)
     }else ride.act()
     return
   }
   if(pending){
     if(!aim.cosmosquare&&!aim.aboard){stop();close()}
     return
   }
   const at=near(aim)
   if(!at||at===plaza&&!aim.cosmosquare)return
   descending=!!aim.walkingAim
   if(!descending)stop()
   const id=++token
   pending=new AbortController()
   offer(at)
   label.textContent=aim.aboard?'乗車の準備を中止':aim.cosmosquare?'移動を中止':'駅の読み込みを中止'
   return prepare(aim,id).catch(()=>{
     if(id===token){stop();close();ui.message('中央線を読み込めませんでした。駅の入口で再度お試しください。')}
   })
 }
 function tick(dt,dx,dz,speed,now,leave){
   if(!ride)return !!pending&&!descending
   const above=!ride.state.station&&ride.state.level===2
   const text=ride.tick(dt,dx,dz,speed,last==null?dt:Math.min(.32,Math.max(0,now-last)))
   if(above&&ride.state.level===1&&text!=='歩行を止める'&&!ride.state.returned)
     caption('左の通路に入り、右手の南改札へ。',4000)
   last=now
   if(text!==originalLabel(label))label.textContent=text
   shortcutLabel()
   if(ride.state.exit){
     const u=ride.state.z-court.z,v=lip-ride.state.x+ride.entryX
     const a=ride.camera.rotation
     const back=leave?.(cx-u*c+v*s,cz-u*s-v*c,turn-a.y,a.x,ride.camera.fov)
     if(!back)stop()
     close();ui.message('夢洲駅　出入口 1')
     return !back
   }
   return true
 }
 return {near,offer,enter,close,tick,entrance,plaza,shortcut,belowLip,canJump,
   get descending(){return descending},get joined(){return joined()},get pending(){return !!pending},
   sound:(...args)=>ride?.sound(...args),get active(){return !!ride},
   stop:()=>ride?.stop(),look:(x,y)=>ride.look(x,y),tap:e=>ride.tap(e,canvas),zoom:d=>ride.zoom(d),
   // 準備中の地上と、駅に切り替わった直後の未表示フレームは撮影しない。
   get photoTransition(){return !!pending||!!ride&&!presented},
   render,get renderer(){return railGL||world.renderer}}
}
