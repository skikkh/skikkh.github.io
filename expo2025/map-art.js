import {trails} from './map-trails.js'
import {asset} from './assets.js'

// 区画記号、名称、見出し色、引き出し線の起点、拡大時の表示範囲。
export const zones=[
 ['L','フューチャーライフ','#4b801f',-670,-580,[-892,-787,-485,-248]],
 ['W','西ゲート','#1966b6',-381,-91,[-705,-439,111,81]],
 ['C','コネクティング','#007fa4',-88,-239,[-252,-306,248,-139]],
 ['F','静けさの森','#657f12',11,-104,[-90,-182,99,-24]],
 ['E','東ゲート','#cc3943',397,78,[81,-369,646,370]],
 ['S','セービング','#bd520b',-204,7,[-310,-139,-93,141]],
 ['X','シグネチャー','#8e48ab',-69,87,[-107,-43,49,178]],
 ['P','エンパワーリング','#007951',143,80,[0,-155,302,224]]
]
export function zoneOf(s){
  return zones.find(([key,name])=>s.zone===name+'ゾーン'||s.code?.startsWith(key)&&/^.[0-9]/.test(s.code)||key==='F'&&(s.index===3||s.zone?.startsWith('静けさの森')))
}
const tau=Math.PI*2
export function paper(refresh,walking=false){
  let image=null,attempts=0
  // 初回と再表示・復元時の再試行2回まで。失敗通知や毎フレームの描画からは再取得しない。
  function load(){
    if(image||attempts>=3)return
    attempts++
    const next=new Image()
    image=next
    next.onerror=()=>{
      next.onload=next.onerror=null
      image=null
    }
    next.onload=()=>{if(next.naturalWidth)refresh();else next.onerror()}
    next.src=asset(walking?'model/walk-map.svg':'model/venue-map.svg')
  }
  return {load,get image(){return image}}
}
export function baseMap(g,image,dx,dz,k,a,b,mini,paths){
  g.fillStyle='#e5ecee';g.fillRect(0,0,a,b)
  g.save()
  g.translate(dx,dz);g.scale(k,k)
  g.fillStyle='#b2dae9'
  g.beginPath();g.moveTo(-6000,202-.292*6000);g.lineTo(6000,202+.292*6000)
  g.lineTo(6000,6000);g.lineTo(-6000,6000);g.fill()
  g.beginPath();g.moveTo(-6000,-6000);g.lineTo(-957+(6000-337)*.673,-6000)
  g.lineTo(-957-(6000+337)*.673,6000);g.lineTo(-6000,6000);g.fill()
  if(image?.naturalWidth){
    g.imageSmoothingQuality='medium'
    g.drawImage(image,-980,-840)
  }
  // 金色は地上と重なる屋上。海上区間も同じ記号で連続させる。
  function ring(r,color,w){
    g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=color;g.lineWidth=w;g.stroke()
  }
  ring(322.55,'#b48349',31.3+Math.max(1.6,2.6/k))
  ring(322.55,'#fee5b2',31.3)
  if(!mini){
    g.lineJoin=g.lineCap='round'
    if(paths){
      g.beginPath()
      for(const [p,...line] of trails){
        g.moveTo(...p)
        for(const q of line)g.lineTo(...q)
      }
      g.strokeStyle='#ffffffdb';g.lineWidth=(k<.35?2.7:4.5)/k;g.stroke()
      const d=k<.35?1.6:k<.85?2.2:3
      g.setLineDash([d*.65/k,d*1.95/k])
      g.strokeStyle='#106cbe';g.lineWidth=d/k;g.stroke()
    }
  }
  g.restore()
}
export function mapScale(g,a,b,k){
  const small=a<=650||b<=550
  const span=[500,200,100,50,20,10,5].find(n=>n*k<(small?63:92))||5
  const x=a-(small?13:22)-span*k,z=b-(small?14:24)
  g.save()
  g.font='600 '+(small?10:12)+'px sans-serif';g.textAlign='center'
  g.fillStyle='#274859';g.strokeStyle='#ffffffd9';g.lineWidth=3
  const label=span+' m'
  if(x>(small?252:360)&&!(small&&document.querySelector('.map-pane.overview'))){
    g.strokeText(label,x+span*k*.5,z-6);g.fillText(label,x+span*k*.5,z-6)
    g.fillRect(x,z,span*k,1.5);g.fillRect(x,z-3,1.5,4);g.fillRect(x+span*k-1.5,z-3,1.5,4)
  }
  if(a>395){
    g.translate(a-(small?73:92),small?31:37)
    g.strokeText('北',0,1);g.fillText('北',0,1)
    g.beginPath();g.moveTo(0,-17);g.lineTo(5,-10);g.lineTo(0,-12);g.lineTo(-5,-10);g.fill()
  }
  g.restore()
}

// 近接する施設は拡大してから表示。描いたものだけをタップ対象にする。
export function stations(g,list,project,a,b,k,current,highlight,tour){
  const marks=[],used=[[0,0,300,58],[a-110,0,a,60],[a-57,b-151,a,b],[0,b-51,325,b],current]
  const empty=([x,y,r,t])=>x>3&&y>3&&r<a-3&&t<b-3&&used.every(([l,u,p,q])=>r<l||t<u||x>p||y>q)
  g.save()
  g.textAlign='center';g.textBaseline='middle'
  for(const s of list){
    const [x,y]=project(s)
    const number=tour&&s.index>=0,r=number?10:4.6
    const box=[x-r-3,y-r-3,x+r+3,y+r+3]
    if(!empty(box))continue
    marks.push({s,x,y});used.push(box)
    const zone=zoneOf(s)
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=zone?.[2]||'#163846';g.fill()
    g.strokeStyle='#fff';g.lineWidth=1.6;g.stroke()
    if(number){
      g.font='bold 11px Arial';g.fillStyle='#fff'
      g.fillText(s.index+1,x,y+.5)
    }
  }
  g.font='600 12px sans-serif'
  for(const mark of marks){
    const {s,x,y}=mark
    const short={L06:'EXPO アリーナ',W11:'EXPOメッセ',P32:'当日登録・免税センター'}
    const label=short[s.code]||(s.name.length>15?s.name.slice(0,14)+'…':s.name)
    const w=g.measureText(label).width/2+3
    for(const d of [-1,1]){
      const cy=y+(tour&&s.index>=0?24:18)*d,box=[x-w,cy-9,x+w,cy+9]
      if(!empty(box))continue
      used.push(box);mark.box=box
      g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='#fff';g.fillStyle='#17343f'
      g.strokeText(label,x,cy);g.fillText(label,x,cy)
      break
    }
  }
  g.restore()
  return marks
}

// 散策路の線に近いときだけ線上を優先。屋上と交差しても地上へ移動する。
export function trailPoint(x,z,tolerance){
  let found=null
  for(const line of trails)for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[u,v]=line[j],dx=u-a,dz=v-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    const px=a+t*dx,pz=b+t*dz,d=Math.hypot(x-px,z-pz)
    if(d<tolerance){found=[px,pz];tolerance=d}
  }
  return found
}
