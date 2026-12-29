import {icon} from './icons.js'
// 協会6地点は写真の目印を再投影。7〜9は中継エリア、10・11は第1交通ターミナルの配信から推定。正確な設置座標・焦点距離は未公表のため推定。
const cameras=[
 ['東エントランス広場',[590.018,5.217,-275.455],[562.984,7.728,-179.211],42.144,[576,-188]],
 ['西エントランス広場',[-618.576,3.508,-364.41],[-571.852,-0.008,-276.067],34.523,[-574,-308]],
 ['シグネチャーパビリオン付近',[-41.293,4.053,111.134],[-50.805,2.995,210.675],38.147,[-43,151]],
 ['EXPOホール付近',[317.758,3.725,161.475],[400.525,2.411,105.368],37.799,[347,140]],
 ['万博会場俯瞰',[704.982,34.775,-25.714],[657.576,26.354,-113.36],34.681,[570,-181]],
 ['光のひろば〜静けさの森',[97.473,6.005,-103.745],[56.326,-8.797,-13.813],37.319,[95.2,-101.4]],
 ['東ゲートと夢洲駅',[724.0,34.78,-49.0],[496.371,4.124,-241.99],42.0,[569,-187]],
 ['咲洲から望む大屋根リング',[2872.8,252.0,1212.04],[-1,6,-33],13.29,[312,-9]],
 ['ウォータープラザ全景',[-54,16.2,115],[-81,2.65,224],49,[-55,155]],
 ['タクシー乗降場①',[-333.994,2.912,-274.642],[-337.45,-10.376,-304.65],63.071,[-356.791,-304.877]],
 ['タクシー乗降場②',[-343.195,3.184,-272.9],[-359.091,-12.569,-297.152],77.307,[-356.791,-304.877]]
].map(([name,p,t,fov,ground],cam)=>({name,cam,p,t,fov,ground,zone:cam<6?'公式定点の推定視点':cam<9?'中継エリアの推定視点':'交通映像の推定視点',index:-1,mode:'camera',mark:t}))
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
    $('#number').textContent=String(s.cam+1).padStart(2,'0')+' / '+String(cameras.length).padStart(2,'0')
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
        img.onerror=()=>{img.onerror=null;img.remove()}
        img.src='views/c'+s.cam+'.webp'
        n.textContent=String(s.cam+1).padStart(2,'0')
        label.textContent=s.name
        b.append(img,n,label);b.onclick=()=>{setAuto(false);choose(s.cam)}
        $(s.cam<6?'#officialCams':s.cam<9?'#otherCams':'#taxiCams').append(b)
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
