// 操作表示は仮想体験用。実機の計器盤や風防の形状を仮定しない。
const style=`
:is(.loading,.failed,.uncluttered) #vtolBoard,.failed #vtolFlight,.failed #vtolBlack,
.vtol #viewer :is(#moving,#navigator,#spot,#brand,#moreOpen,#morePanel,#pins,#help,#liftAction,#enterFrance,#volume){display:none!important}
.vtol header{justify-content:flex-end}
.vtol #viewer #hint{display:none!important}
.vtol #viewer #notify{top:calc(var(--top) + 117px)}
#vtolBoard,#vtolFlight,#vtolBlack{position:absolute}
#vtolBoard{left:50%;translate:-50% 0;bottom:calc(var(--bottom) + 92px);z-index:3;display:grid;justify-items:center;gap:4px;background:#f4fcff;color:#103044;box-shadow:0 4px 25px #00142944;border-radius:24px;padding:11px 22px;line-height:1.4}
#vtolBoard .vtCraft{display:flex;padding:3px;border-radius:24px;gap:1px;background:#dcecf4;max-width:100%;white-space:nowrap}
#vtolBoard .vtCraft button{padding:0 clamp(5px,1.85vw,13px);border-radius:24px;font-size:12px;font-weight:600;color:#284e64;min-height:34px}
#vtolBoard .vtCraft [aria-pressed=true]{color:white;background:#174761}
#vtolBoard{max-width:calc(100vw - 12px)}
#vtolBoard small{font-size:11px;letter-spacing:.04em;color:#346173}
#vtolBoard .vtOptions{display:flex;gap:10px;white-space:nowrap}
#vtolBoard button{font-size:13px;min-height:37px}
#vtolBoard .vtInspect,#vtolBoard .vtCross{border-left:1px solid #85929a;padding:0 0 0 10px;color:#1d526f}
#vtolBoard[aria-disabled=true]{background:#153545ef;color:#fff}
#vtolBoard[aria-disabled=true] small{color:#d3e6ed}
body[data-act] #vtolBoard{top:37%;bottom:auto}
#vtolFlight,#vtolBlack{inset:0;touch-action:none}
#vtolBlack{z-index:100;background:black;opacity:0}
#vtolFlight{z-index:3;color:white;cursor:grab;--gap:max(16px,env(safe-area-inset-bottom));--pad:clamp(102px,19vh,132px)}
#vtolFlight button,#vtolFlight .vtStick{touch-action:none;cursor:pointer}
#vtolFlight .vtBar,#vtolFlight .vtStick,#vtolFlight .vtLift{position:absolute;bottom:var(--gap);border-radius:48px}
#vtolFlight .vtBar{left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:15px;padding:5px 6px 5px 19px}
#vtolFlight .vtRead{display:grid;gap:3px;white-space:nowrap;font-size:11px;color:#d9f4ff;letter-spacing:.03em}
#vtolFlight output{font:600 14px/1.3 system-ui;font-variant-numeric:tabular-nums;color:white}
#vtolFlight .vtBar button{height:44px;padding:0 16px;background:#f5fcff;color:#103044;border-radius:28px;font-size:13px}
#vtolFlight .vtLift{right:max(18px,env(safe-area-inset-right));display:grid;padding:4px}
#vtolFlight .vtLift button{width:54px;height:52px;display:grid;gap:0;justify-items:center;align-content:center;font-size:11px;border-radius:30px}
#vtolFlight .vtLift button:active{background:#fff3}
#vtolFlight .vtStick{left:max(18px,env(safe-area-inset-left));border-radius:50%;width:var(--pad);height:var(--pad);display:grid;place-items:center;background:radial-gradient(transparent 39%,#fff3 40%,#fff3 41%,transparent 42%),#0823319e}
#vtolFlight .vtStick svg{width:88%;height:88%;stroke-width:2}
#vtolFlight .vtStick b{position:absolute;width:36%;height:36%;border-radius:50%;background:#f2fcff;box-shadow:0 2px 9px #001b2c66}
#vtolFlight .vtRate{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:calc(var(--gap) + 122px);padding:5px 7px;min-width:62px;min-height:42px;border-radius:23px;font-size:12px;color:white}
#vtolFlight .vtRate small{display:block;font-size:10px;line-height:1.25}
#vtolFlight .vtRate[data-rate=fast]{background:#105577;color:#ecfcff}
#vtolFlight .vtHelp{position:absolute;bottom:calc(var(--gap) + 70px);left:50%;translate:-50% 0;width:max-content;max-width:88%;line-height:1.55;text-align:center;padding:7px 13px;border-radius:20px;font-size:12px;pointer-events:none}
#vtolFlight .vtTouch{display:none}
#vtolFlight .vtViews{display:flex;align-items:center;gap:4px;position:absolute;top:calc(var(--top) + 60px);left:max(12px,env(safe-area-inset-left));border-radius:23px;padding:4px}
#vtolFlight .vtViews button,#vtolFlight .vtInspectTools button{border-radius:30px;padding:0 13px;min-height:39px;font-size:12px}
#vtolFlight .vtViews [aria-pressed=true],#vtolFlight .vtInspectTools [aria-pressed=true]{color:#12354b;background:#f1fbff}
#vtolFlight .vtInspectTools{display:flex;align-items:center;position:absolute;bottom:calc(var(--gap) + 72px);left:50%;translate:-50% 0;border-radius:25px;padding:4px;gap:2px}
#vtolFlight .vtViews,#vtolFlight .vtInspectTools{max-width:96%;white-space:nowrap}
@media(max-width:820px),(max-height:545px){
 #vtolFlight .vtViews{top:calc(var(--top) + 53px)}
 #vtolFlight .vtViews button,#vtolFlight .vtInspectTools button{padding:0 clamp(5px,2vw,10px)}
}
@media(pointer:coarse),(max-width:760px){
 #vtolFlight .vtTouch{display:inline}
 #vtolFlight .vtKeys{display:none}
 #vtolBoard{bottom:calc(var(--bottom) + 78px);padding:10px 16px}
}
@media(max-width:570px){
 #vtolFlight .vtBar{bottom:calc(var(--gap) + var(--pad) + 12px);gap:10px;padding-left:14px}
 #vtolFlight .vtHelp{bottom:var(--gap);left:max(calc(var(--pad) + 28px),env(safe-area-inset-left));right:88px;translate:none;width:auto;background:none;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;border:0;text-shadow:0 1px 4px #001522;padding:0;font-size:11px}
 #vtolFlight .vtLift button{height:47px}
 #vtolFlight .vtRate{bottom:auto;top:calc(var(--top) + 112px);right:max(11px,env(safe-area-inset-right))}
 #vtolFlight .vtRate:not([hidden]){display:flex;align-items:center;justify-content:center;padding:0 12px;gap:5px}
 #vtolFlight .vtBar button{padding:0 11px}
 #vtolFlight output{font-size:13px}
 #vtolFlight[data-static] .vtBar{bottom:var(--gap)}
}
@media(max-width:420px){
 #vtolFlight .vtViews button,#vtolFlight .vtInspectTools button{padding:0 6px;font-size:11px}
 #vtolFlight .vtBar{width:max-content;max-width:96%}
}
@media(max-height:460px){
 #vtolBoard{padding:7px 14px}
 #vtolFlight .vtHelp{max-width:48%}
}
/* 同じ場所で機種を切り替える間も移動と地図を使えるよう、案内とナビを避ける。 */
#vtolBoard{top:calc(var(--top) + 61px);bottom:auto;width:max-content;max-width:calc(100% - 2 * var(--edge));border-radius:20px}
#vtolBoard .vtCross{font-weight:600}
#vtolBoard .vtOptions,#vtolBoard .vtCraft{max-width:100%;align-items:center;justify-content:center}
#vtolFlight .vtBar button{flex-shrink:0;white-space:nowrap}
#vtolFlight .vtBar{width:max-content;max-width:96%}
#vtolFlight .vtRead{min-width:0}
#vtolFlight output{line-height:1.35;letter-spacing:0}
#vtolFlight .vtViews,#vtolFlight .vtInspectTools{max-width:calc(100% - 24px);justify-content:center;flex-wrap:wrap}
#vtolFlight .vtInspectTools:has(> :not([hidden])){width:max-content}
#viewer:has(#vtolBoard:not([hidden])) #paceTip{display:none}
body:has(#morePanel:not([hidden]),#speedMenu:not([hidden]),#eventsMenu.expand,#weather:not([hidden])) #vtolBoard{visibility:hidden}
#viewer:has(#vtolBoard:not([hidden])) #notify{top:calc(var(--top) + 207px)}
@media(max-width:610px),(max-height:570px){
 #vtolBoard{top:calc(var(--top) + 51px);max-width:calc(100% - 16px);padding:8px 10px;gap:2px}
 #vtolBoard .vtOptions{gap:7px}
 #vtolBoard .vtInspect,#vtolBoard .vtCross{padding-left:7px}
 #vtolBoard .vtCraft button{font-size:12px;padding:0 clamp(5px,1.85vw,11px)}
 #vtolBoard button{font-size:12px}
 #vtolBoard small{font-size:10px}
 #viewer:has(#vtolBoard:not([hidden])) #notify{top:calc(var(--top) + 168px)}
}
@media(max-width:365px){
 #vtolBoard{padding:7px}
 #vtolBoard button,#vtolBoard .vtCraft button{font-size:11px;letter-spacing:0}
 #vtolBoard .vtCraft button{padding:0 5px}
 #vtolFlight .vtBar{gap:8px;padding-left:12px}
 #vtolFlight .vtBar button{font-size:12px}
 #vtolFlight .vtViews button,#vtolFlight .vtInspectTools button{padding:0 5px}
}
@media(max-width:480px){
 :lang(en) .handheld #viewer #brand span{font-size:10.5px;letter-spacing:0}
 :lang(en) .handheld #viewer #brand small{font-size:6px;letter-spacing:.04em}
}
@media(max-height:420px) and (orientation:landscape){
 #vtolBoard{top:calc(var(--top) + 44px);padding:4px 8px;gap:0}
 #vtolBoard small{display:none}
 #vtolFlight .vtRate{padding:2px 7px;min-height:40px}
}

`

export function cockpit({board,cross,select,scale,back,turn,zoom,change,door,replay,signal}){
  const root=document.createElement('div')
  root.innerHTML=`<style>${style}</style>
    <section id="vtolBoard" hidden aria-label="EXPO Vertiport">
      <div class="vtCraft" role="group" aria-label="飛行機体を選ぶ">
        <button data-vtol="sd05" aria-pressed="true">SD-05</button>
        <button data-vtol="joby" aria-pressed="false">Joby S4</button>
        <button data-vtol="hexa" aria-pressed="false">HEXA 4月</button>
        <button data-vtol="hexa7" aria-pressed="false">HEXA 7月</button>
      </div>
      <div class="vtOptions"><button class="vtGo"><strong>空飛ぶクルマに乗る</strong></button>
      <button class="vtInspect">機体を見る</button><button class="vtCross">発着場を歩く</button></div><small>仮想体験・会期中はデモ飛行</small>
    </section>
    <section id="vtolFlight" aria-label="空飛ぶクルマの仮想飛行" hidden tabindex="-1">
      <div class="vtViews glass" role="group" aria-label="視点">
        <button data-seat="outside">機体の外</button><button data-seat="front">操縦席</button><button data-seat="map">計器の地図</button><button class="vtScale">現在地周辺</button><button data-seat="mock">模型前席</button><button data-seat="rear">模型後席</button><button class="vtDetail">接写</button>
      </div>
      <div class="vtInspectTools glass"><button class="vtEntry">乗り込む</button><button class="vtReference">26年の計器</button><button class="vtCabin">後席を見る</button><button class="vtDoor">扉を開く</button>
        <button class="vtReset">見学</button><button class="vtReplay">7月31日の離陸</button><button class="vtIn" aria-label="近づく">＋</button><button class="vtOut" aria-label="離れる">−</button></div>
      <div class="vtBar glass"><div class="vtRead"><span class="vtMode">仮想飛行</span><output aria-live="off"></output></div>
        <button type="button" aria-keyshortcuts="Escape">乗り場へ戻る</button></div>
      <div class="vtStick glass" aria-label="ドラッグで前後左右に移動">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M45 9L50 4L55 9M45 91L50 96L55 91M9 45L4 50L9 55M91 45L96 50L91 55"/></svg><b></b></div>
      <button class="vtRate glass" type="button" aria-label="飛行速度を切り替え"><span>標準</span><small>135 km/h</small></button><div class="vtLift glass"><button aria-keyshortcuts="E"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16L12 9L19 16"/></svg>上昇</button>
        <button aria-keyshortcuts="Q"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8L12 15L19 8"/></svg>下降</button></div>
      <div class="vtHelp glass"><span class="vtTouch">左のスティックで移動<br>ドラッグで見回す</span>
        <span class="vtKeys">WASD で移動　ドラッグ・矢印で見回す　E / Q で上昇・下降　Shift で加速</span></div>
    </section>
    <div id="vtolBlack" hidden></div>`
  document.getElementById('viewer').append(root)
  const find=q=>root.querySelector(q)
  const button=find('#vtolBoard'),screen=find('#vtolFlight'),black=find('#vtolBlack')
  const stick=find('.vtStick'),knob=find('.vtStick b'),read=find('output'),title=find('strong')
  const keys=new Set(),holds=new Map()
  let drag=null,thumb=null,x=0,y=0,active=false
  const padEnd=()=>{thumb=null;x=y=0;knob.style.transform='none'}
  function release(id){
    if(id!=null&&screen.hasPointerCapture(id))screen.releasePointerCapture(id)
  }
  function clear(){
    release(drag?.id);release(thumb)
    for(const id of holds.keys())release(id)
    drag=null;keys.clear();holds.clear();padEnd()
  }
  function enter(){
    button.hidden=true
    document.getElementById('weatherClose')?.click()
    document.body.classList.add('vtol')
    rate=0;rateText()
    active=true
    screen.hidden=false
    read.textContent='搭乗中'
    screen.focus({preventScroll:true})
  }
  function exit(){
    clear()
    screen.hidden=true
    black.hidden=true
    document.body.classList.remove('vtol')
    active=false
    document.getElementById('scene')?.focus({preventScroll:true})
  }
  let selected='sd05'
  const tabs=root.querySelectorAll('[data-vtol]')
  for(const tab of tabs)tab.onclick=()=>{
    if(!select(tab.dataset.vtol))return
    selected=tab.dataset.vtol
    for(const other of tabs)other.setAttribute('aria-pressed',String(tab===other))
  }
  find('.vtCross').onclick=cross
  find('.vtGo').onclick=()=>board('flight')
  find('.vtInspect').onclick=()=>board('inspect')
  find('.vtDoor').onclick=door
  find('.vtEntry').onclick=()=>replay('entry')
  const details=['motor','rivets','skid','dial']
  const labels=['モーターと留め具','小窓と鋲列','スキッドと支持具','模型の案内画面']
  find('.vtCabin').onclick=()=>change('cabin')
  find('.vtReference').onclick=()=>change('reference')
  find('.vtReplay').onclick=()=>replay('demo')
  find('.vtReset').onclick=()=>replay('inspect')
  find('.vtIn').onclick=()=>zoom(-.23)
  find('.vtOut').onclick=()=>zoom(.23)
  for(const item of root.querySelectorAll('[data-seat]'))item.onclick=()=>change(item.dataset.seat)
  screen.onwheel=e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*.108)}
  let rate=0
  const rateButton=find('.vtRate')
  function rateText(){
    rateButton.dataset.rate=['normal','fast','slow'][rate]
    rateButton.querySelector('span').textContent=['標準','高速','低速'][rate]
    rateButton.querySelector('small').textContent=[135,300,36][rate]+' km/h'
  }
  rateButton.onclick=()=>{rate=(rate+1)%3;rateText()}
  function settings(mode,view,open,spec,part=-1){
    const sky=selected==='sd05'
    const reference=sky&&mode==='inspect'
    for(const button of root.querySelectorAll('[data-seat="mock"],[data-seat="rear"]'))button.hidden=!reference
    const preview=mode!=='flight'
    find('[data-seat="map"]').hidden=preview||!spec
    find('.vtScale').hidden=preview||view!=='map'
    find('.vtScale').onclick=scale
    const index=details.indexOf(view)
    find('.vtDetail').onclick=()=>change(spec?'detail':details[(index+1)%details.length])
    find('.vtDetail').hidden=mode!=='inspect'
    find('.vtDetail').textContent=index<0&&part<0?'接写':'次へ'
    find('.vtDetail').setAttribute('aria-pressed',String(index>=0||part>=0))
    screen.toggleAttribute('data-static',preview)
    for(const item of root.querySelectorAll('[data-seat]'))item.setAttribute('aria-pressed',String(view===item.dataset.seat))
    find('.vtInspectTools').hidden=!preview
    find('.vtEntry').hidden=!sky||mode!=='inspect'||view!=='outside'
    find('.vtReference').hidden=!sky||mode!=='inspect'||view!=='front'
    find('.vtCabin').hidden=mode!=='inspect'||view!=='mock'
    find('.vtDoor').hidden=!sky||mode!=='inspect'||!['outside','front','reference'].includes(view)
    find('.vtReplay').hidden=!sky||mode==='entry'||mode==='inspect'&&view!=='outside'
    find('.vtReset').hidden=mode==='inspect'
    find('.vtDoor').textContent=open?'扉を閉じる':'扉を開く'
    find('.vtReplay').textContent=mode==='demo'?'離陸をもう一度':'7月31日の離陸'
    find('.vtIn').hidden=find('.vtOut').hidden=view!=='outside'&&index<0&&part<0
    find('.vtMode').textContent=mode==='demo'?'7月31日・離陸の推定':preview?'SD-05・機体見学':'仮想飛行'
    if(view!=='outside'){
      const ref=view==='reference'?'26年東京の試験機を参考':view==='front'?'実機前席を参考':'展示模型を参考'
      find('.vtMode').textContent=(mode==='demo'?'離陸推定・':preview?'':'仮想飛行・')+ref
    }
    if(index>=0)find('.vtMode').textContent=labels[index]+'　'+(index+1)+' / 4'
    if(spec&&mode!=='demo'){
      const name=spec.name
      const desc=mode==='flight'?'仮想飛行':view==='front'?sky?'操縦席':'同型機を参考':mode==='entry'?'左扉から':'機体見学'
      find('.vtMode').textContent=part>=0?spec.close[part]+'　'+(part+1)+' / '+spec.close.length:name+'・'+desc
    }
    stick.hidden=find('.vtLift').hidden=rateButton.hidden=preview
    find('.vtHelp').hidden=preview||view==='map'
  }
  find('.vtBar button').onclick=back
  function move(e){
    const rect=stick.getBoundingClientRect(),r=rect.width*.32
    if(!r){release(thumb);padEnd();return}
    const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2
    const length=Math.max(r,Math.hypot(dx,dy))
    x=dx/length;y=-dy/length
    knob.style.transform='translate('+x*r+'px,'+-y*r+'px)'
  }
  screen.onpointerdown=e=>{
    if(!active||e.button!==0)return
    const b=e.target.closest('button')
    if(b&&!b.closest('.vtLift'))return
    if(b)holds.set(e.pointerId,b===find('.vtLift button')?1:-1)
    else if(stick.contains(e.target)){
      if(thumb!==null)return
      thumb=e.pointerId;move(e)
      if(thumb===null)return
    }else if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    else return
    screen.setPointerCapture(e.pointerId)
  }
  screen.onpointermove=e=>{
    if(thumb===e.pointerId)move(e)
    if(drag?.id!==e.pointerId)return
    turn((e.clientX-drag.x)*.004,(drag.y-e.clientY)*.004)
    drag.x=e.clientX;drag.y=e.clientY
  }
  screen.onpointerup=screen.onpointercancel=screen.onlostpointercapture=e=>{
    if(e.pointerId===thumb)padEnd()
    if(e.pointerId===drag?.id)drag=null
    holds.delete(e.pointerId)
  }
  const controls=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE','KeyQ','ShiftLeft','ShiftRight','KeyH','Escape'])
  function handle(e){
    if(!active||!controls.has(e.code))return
    // 時刻欄にフォーカスを移したり修飾キーを押したりしても、離した操作は必ず解除する。
    if(e.type==='keyup')keys.delete(e.code)
    if(e.metaKey||e.altKey||e.ctrlKey)return
    if(e.target.matches?.('input,select')&&e.code!=='Escape')return
    e.stopImmediatePropagation()
    e.preventDefault()
    if(e.type==='keyup')return
    if(e.code==='Escape')back()
    else keys.add(e.code)
  }
  for(const type of ['keydown','keyup'])window.addEventListener(type,handle,{capture:true,signal})
  window.addEventListener('blur',clear,{signal})
  document.addEventListener('visibilitychange',clear,{signal})
  signal.addEventListener('abort',()=>{if(active)exit();root.remove()},{once:true})
  const key=k=>Number(keys.has(k))
  function input(){
    let v=key('KeyE')-key('KeyQ')
    for(const n of holds.values())v+=n
    return {forward:y+key('KeyW')-key('KeyS'),right:x+key('KeyD')-key('KeyA'),vertical:Math.sign(v),
      rotate:key('ArrowRight')-key('ArrowLeft'),tilt:key('ArrowUp')-key('ArrowDown'),slow:rate===2,fast:rate===1||key('ShiftLeft')||key('ShiftRight')}
  }
  function readout({y,yaw,takingOff,mode,elapsed,groundSpeed=0}){
    const compass=['北','北東','東','南東','南','南西','西','北西']
    const dir=compass[(Math.round(yaw*4/Math.PI)%8+8)%8]
    const text=mode==='entry'?'地上試乗の視点・推定':mode==='inspect'?'ドラッグで見回す':mode==='demo'?Math.floor(elapsed)+' 秒 / 13 秒':(takingOff?'離陸中':dir)+'　'+Math.round(y)+' m'
    const output=mode==='flight'&&!takingOff?text+'　'+Math.round(groundSpeed*3.6)+' km/h':text
    if(read.textContent!==output)read.textContent=output
  }
  let atPad
  function prompt(near,blocked,inside=false){
    if(button.hidden===near)button.hidden=!near
    if(!near)return
    if(atPad!==inside){
      atPad=inside
      find('.vtCross').textContent=inside?'柵の外へ戻る':'発着場を歩く'
      find('#vtolBoard small').textContent=inside?'発着場内の仮想見学':'仮想体験・会期中はデモ飛行'
    }
    const label=blocked?'今は乗れません':'空飛ぶクルマに乗る'
    if(title.textContent!==label)title.textContent=label
    if(button.getAttribute('aria-disabled')!==String(blocked)){
      button.setAttribute('aria-disabled',String(blocked))
      find('.vtInspect').hidden=find('.vtCross').hidden=blocked
      find('.vtCraft').hidden=blocked
    }
  }
  function mapScale(local){
    find('.vtScale').textContent=local?'夢洲全図':'現在地周辺'
  }
  return {enter,exit,scale:mapScale,clear,input,readout,prompt,settings,landed(){screen.hidden=true},
    fade(a){black.hidden=a===0;black.style.opacity=a}}
}
