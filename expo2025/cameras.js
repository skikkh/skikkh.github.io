import {icon} from './icons.js'
// 協会の公表写真と会場記録を基に視点を設定。正確な設置座標・焦点距離は未公表のため推定。
const cameras=[
 ['東エントランス広場',[626,6.08,-234],[551,6.15,-160],46,[576,-188]],
 ['西エントランス広場',[-594,4.83,-357],[-555,2.41,-263],46,[-574,-308]],
 ['シグネチャーパビリオン付近',[-35.7,4.73,128.5],[-60.5,2.91,215],49,[-43,151]],
 ['EXPOホール付近',[329,4.46,157],[371,3.12,111],44,[347,140]],
 ['万博会場俯瞰',[744,41,-123],[609,22,-244],38,[570,-181]],
 ['光のひろば〜静けさの森',[187,4.35,-88],[138,2.37,-82],48,[162,-88]],
 ['東ゲートと夢洲駅',[716,47,-93],[502,12,-169],42,[569,-187]],
 ['咲洲から望む大屋根リング',[967,252,1351],[-1,6,-33],18,[312,-9]],
 ['ウォータープラザ全景',[-54,16.2,115],[-81,2.65,224],49,[-55,155]]
].map(([name,p,t,fov,ground],cam)=>({name,cam,p,t,fov,ground,zone:cam<6?'公式定点の推定視点':'中継エリアの推定視点',index:-1,mode:'camera',mark:t}))
export {cameras}
const $=q=>document.querySelector(q)
export function stations(nav,ui){
  const panel=$('#broadcast'),button=$('#cameras'),cycle=$('#cycle')
  let auto=false,remaining=12
  function setAuto(on){
    auto=on
    cycle.setAttribute('aria-pressed',String(on))
    cycle.replaceChildren(icon(on?'pause':'play'),document.createTextNode(on?'自動巡回中':'自動巡回'))
    remaining=12
  }
  function choose(index){
    panel.close()
    remaining=12
    nav.place(cameras[index])
  }
  function move(step){
    choose((nav.spot.cam+step+cameras.length)%cameras.length)
  }
  function mark(s){
    const here=s.mode==='camera'
    button.setAttribute('aria-pressed',String(here))
    if(!here)setAuto(false)
    if(!here)return
    const halfWidth=Math.tan(s.fov*Math.PI/360)*16/9
    const horizontal=Math.atan(halfWidth)*360/Math.PI
    $('#cameraLens').textContent='固定　水平 '+horizontal.toFixed(1)+'°　約 '+(18/halfWidth).toFixed(1)+' mm 相当'
    $('#number').textContent=String(s.cam+1).padStart(2,'0')+' / 09'
    $('#title').classList.toggle('long',s.name.length>=10)
    for(const b of panel.querySelectorAll('button[data-station]'))b.setAttribute('aria-pressed',String(+b.dataset.station===s.cam))
  }
  function open(){
    nav.stop()
    if(!panel.querySelector('button[data-station]')){
      for(const s of cameras){
        const b=document.createElement('button'),img=new Image(),label=document.createElement('span'),n=document.createElement('b')
        b.dataset.station=s.cam
        img.alt=''
        img.onerror=()=>{img.onerror=null;img.src='./cover.jpg'}
        img.src='views/c'+s.cam+'.webp'
        n.textContent=String(s.cam+1).padStart(2,'0')
        label.textContent=s.name
        b.append(img,n,label);b.onclick=()=>{setAuto(false);choose(s.cam)}
        $(s.cam<6?'#officialCams':'#otherCams').append(b)
      }
    }
    for(const b of panel.querySelectorAll('button[data-station]'))b.setAttribute('aria-pressed',String(nav.spot.mode==='camera'&&+b.dataset.station===nav.spot.cam))
    panel.showModal()
  }
  button.onclick=$('#camList').onclick=open
  $('#watchAll').onclick=()=>{choose(0);setAuto(true)}
  cycle.onclick=()=>setAuto(!auto)
  addEventListener('keydown',e=>{
    if(document.body.dataset.act||nav.spot.mode!=='camera'||document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return
    if(e.key==='Escape'){nav.sky();return}
    if(e.code==='BracketLeft'||e.code==='BracketRight')move(e.code==='BracketRight'?1:-1)
    if(e.code.startsWith('Digit')&&cameras[+e.key-1])choose(+e.key-1)
  })
  function update(dt){
    if(!auto||nav.spot.mode!=='camera')return
    remaining-=dt
    if(remaining<0)move(1)
  }
  setAuto(false)
  return {choose,move,mark,update}
}
