import {WebGLRenderer} from './lib/three.module.min.js'
// 地上では乗入口の判定のみ。乗車中も会場のカメラ、地形、復帰位置はそのまま保つ。
export function chuo(world,canvas,button,ui,stop,clips=null){
 let ride=null,token=0,pending=null,warming=null,last=null,railGL=null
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
   railGL=new WebGLRenderer({canvas:surface,antialias:false,alpha:false,stencil:false})
   surface.addEventListener('webglcontextlost',()=>{
     if(railGL?.domElement===surface){
       close()
       ui.message('中央線の表示が中断されました。夢洲駅の入口に戻りました。',5500)
     }
   })
 }
 function render(still=false){
   if(!ride)return
   const r=railGL||world.renderer
   if(railGL&&!still&&(r.domElement.width!==canvas.width||r.domElement.height!==canvas.height))
     r.setSize(canvas.width,canvas.height,false)
   ride.render(r,world.camera.aspect,world.light?.sceneHour)
 }
 const label=button.querySelector('span'),time=button.querySelector('small')
 const entrance={label:'中央線　夢洲駅に入る',dir:-1}
 function offset({x,z}){
   const a=x-562.40716,b=z+298.88409
   return [-a*.773014043528-b*.634388909509,a*.634388909509-b*.773014043528]
 }
 function near(aim){
   if(aim.mode!=='walk')return
   const [u,v]=offset(aim.base)
   if(Math.abs(u)<8.2&&v>=-34.6&&v< -26.94)return entrance
 }
 function close(){
   // 途中の一項目が破棄済みでも、残りの描画資源と操作を片付ける。
   const current=ride||warming,req=pending,r=railGL
   if(!current&&!req&&!r)return
   token++
   ride=warming=pending=railGL=last=null
   clean(()=>req?.abort())
   clean(()=>current?.dispose(clean))
   clean(()=>r?.domElement.remove())
   clean(()=>r?.dispose())
   clean(()=>r?.forceContextLoss())
   label.textContent=entrance.label;time.textContent=''
   button.classList.remove('skip')
   button.classList.add('descending')
 }
 // 駅と車両を区切りながら組み、プログラムの用意まで済ませてから切り替える。途中で閉じた分は残さない。
 async function prepare(aim,id){
   const {prepareRide}=await import('./chuo-view.js'),open=()=>id===token
   if(!open())return
   const next=await prepareRide(offset(aim.base)[0],(msg,ms)=>ui.message(msg,ms),clips,small()?0:4,open,pending.signal)
   if(!next)return
   if(!open()){clean(()=>next.dispose(clean));return}
   warming=next
   return showRail(id)
 }
 // 待機中に駅と車両を参照するのは warming だけにし、閉じたら応答前でも手放せるようにする。
 async function showRail(id){
   enterRail()
   const r=railGL||world.renderer
   if(railGL)r.setSize(canvas.width,canvas.height,false)
   await warming.warm(r,world.camera.aspect,world.light?.sceneHour)
   if(id!==token)return
   if(railGL)canvas.after(railGL.domElement)
   ride=warming;warming=null;pending=null
   button.classList.remove('descending')
   button.classList.add('skip')
   ui.message('階段を下りて改札を通り、1番線の開いた扉へ。乗車後に出発できます。',4700)
 }
 function enter(aim){
   if(ride){ride.act();return}
   if(pending||!near(aim))return
   stop()
   const id=++token
   pending=new AbortController();label.textContent='中央線を準備しています'
   return prepare(aim,id).catch(()=>{
     if(id===token){close();ui.message('中央線を読み込めませんでした。駅の入口で再度お試しください。')}
   })
 }
 function tick(dt,dx,dz,speed,now){
   if(!ride)return !!pending
   const text=ride.tick(dt,dx,dz,speed,last==null?dt:Math.min(.32,Math.max(0,now-last)))
   last=now
   if(text!==label.textContent)label.textContent=text
   if(ride.state.exit){
     stop();close();ui.message('夢洲駅　出入口 1')
   }
   return true
 }
 return {near,enter,close,tick,entrance,sound:(...args)=>ride?.sound(...args),get active(){return !!ride},
   stop:()=>ride?.stop(),look:(x,y)=>ride.look(x,y),tap:e=>ride.tap(e,canvas),zoom:d=>ride.zoom(d),
   render,get renderer(){return railGL||world.renderer}}
}
