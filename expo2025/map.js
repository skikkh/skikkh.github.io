import {megaStop} from './mega-canvas.js'
import {restroomStops} from './restroom-stops.js'
import {nozzles} from './basin-layout.js'
import {Vector3} from './lib/three.module.min.js'
import {elevatorStops} from './elevator-ride.js'
import {crossingStops,taxiStop} from './crossing.js'
import {liftStops} from './escalators.js'
import {spots,catalogue} from './tour.js'
import {icon} from './icons.js'
const $=q=>document.querySelector(q)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[ぁ-ゖ]/g,k=>String.fromCharCode(k.charCodeAt(0)+96)).replace(/[・、"',() 　「」]/g,'').replace(/パビリオン/g,'館').replace(/[-−ー‐²]/g,c=>c==='ー'?c:c==='²'?'2':'')
const groupName=s=>s.name.length>34?s.name.slice(0,34)+'…':s.name
const digit=n=>('0'+n).slice(-2)
const tau=Math.PI*2
function cartography(w){
  const tile=document.createElement('canvas')
  tile.width=tile.height=2048
  const pen=tile.getContext('2d')
  pen.fillStyle='#93c6d3';pen.fillRect(0,0,2048,2048)
  pen.translate(1024,1024);pen.scale(1.25,1.25)
  function shape(points,fill){
    pen.beginPath()
    for(const p of points)pen.lineTo(...p)
    pen.closePath();pen.fillStyle=fill;pen.fill()
  }
  function circle(x,z,r,color,width=0){
    pen.beginPath();pen.arc(x,z,r,0,tau)
    if(width){pen.strokeStyle=color;pen.lineWidth=width;pen.stroke()}
    else{pen.fillStyle=color;pen.fill()}
  }
  shape([[-963,-337],[-495,-1032],[338,-1032],[1487,-878],[1487,90],[844,795],[-408,648]],'#eeeada')
  shape([[-652,12],[359,307],[129,639],[-393,598]],'#88c1d1')
  for(const row of w.landscape.trees){
    const [x,z,h,dx=0,dz=0]=row
    const spread=row.length>13?row.slice(6,14).reduce((a,b)=>a+b,0)/8:h*.244
    circle(x+dx,z+dz,Math.max(.74,spread),'#a3bf9c')
  }
  const {plan,texture}=w.terrainMap.park
  const [ox,oz]=plan.origin,[sw,sd]=plan.span
  const patch=document.createElement('canvas')
  patch.width=sw*3;patch.height=sd*3
  const c=patch.getContext('2d'),base=c.createImageData(patch.width,patch.height)
  for(let j=0;j<patch.height;j++)for(let i=0;i<patch.width;i++){
    const u=4*(Math.round(i*plan.scale/3)+texture.image.width*Math.round(j*plan.scale/3))
    const data=texture.image.data
    if(data[u+2]<79)continue
    base.data.set(data[u+3]&7?[113,187,207,255]:data[u+1]>113?[253,246,219,255]:data[u]>67?[135,176,135,179]:[237,236,216,213],4*(i+j*patch.width))
  }
  c.putImageData(base,0,0)
  pen.drawImage(patch,ox,oz,sw,sd)
  const h=w.terrainMap.map
  const layer=document.createElement('canvas')
  layer.width=layer.height=1024
  const l=layer.getContext('2d'),b=l.createImageData(1024,1024)
  for(let i=0;i<h.length;i++){
    if(h[i]<3)continue
    const v=clamp(h[i]*.6,2,48)
    b.data.set([171-v,183-v,174-v*.76,255],i*4)
  }
  l.putImageData(b,0,0)
  pen.drawImage(layer,-819.2+1.1,-819.2+1.4,1638.4,1638.4)
  for(let i=0;i<h.length;i++)if(h[i]>=3){
    const v=h[i]
    b.data.set([244+v*.1,247+v*.08,245+v*.08,255],i*4)
  }
  l.putImageData(b,0,0);pen.drawImage(layer,-819.2,-819.2,1638.4,1638.4)
  for(let i=0;i<w.terrainMap.westMap.length;i++){
    const v=w.terrainMap.westMap[i]
    if(v<3)continue
    pen.fillStyle='#f6f3e9'
    pen.fillRect(i%192*1.6-1100.8,Math.floor(i/192)*1.6-819.2,1.66,1.66)
  }
  circle(0,0,323,'#a8845f',33)
  circle(0,0,323,'#f3e1be',28)
  circle(0,0,324,'#8fb58c',13)
  circle(0,0,331,'#f7f0d7',3)
  for(const {x,z} of nozzles)circle(x,z,1.04,'#ffffffce')
  return tile
}
export function atlas(w,nav,go,ui){
  const image=cartography(w),all=catalogue(w.db,w.guide).concat(liftStops,elevatorStops,crossingStops,taxiStop)
  restroomStops(all)
  all.push(megaStop(innerWidth<800))
  all.push({index:-1,code:'DRAIN',name:'柱沿いの側溝と集水ます',zone:'大屋根リング下',alias:'集水桝 排水溝 グレーチング 格子 みぞ',
    mode:'walk',p:[230.889,1.67,201.589],t:[229.505,.14,204.585],fov:64,mark:[230.168,.03,203.836]})
  all.push({index:-1,code:'CULVERT',name:'二連カルバートの通路',zone:'東ゲート前',alias:'夢洲駅 連絡通路 地下道 誘導帯 点字ブロック',
    mode:'walk',p:[720.157,1.67,-240.24],t:[713.69,.85,-232.36],fov:69,mark:[717.44,1.18,-236.92]})
  all.push({index:-1,code:'WESTPAV',name:'西ゲートの路面サイン',zone:'西ゲート',alias:'西門 床 文字 目地 WELCOME THANK YOU',
    mode:'walk',p:[-605.49,1.67,-261.96],t:[-600.505,.74,-269.453],fov:69,mark:[-603.06,.1,-265.61]})
  all.push({index:-1,code:'EASTPAV',name:'東ゲートの路面サイン',zone:'東ゲート',alias:'東門 床 文字 目地 WELCOME THANK YOU',
    mode:'walk',p:[536.443,1.67,-122.581],t:[545.906,1,-134.22],fov:67,mark:[539.461,.1,-126.293]})
  all.push({index:-1,code:'PARASOL',name:'日傘と植え込み',zone:'いのちパーク',alias:'緑の日傘 パラソル 丸ベンチ 足元',
    mode:'walk',p:[-55.61,1.67,144.33],t:[-54.238,1.23,140.82],fov:63,mark:[-54.32,1.3,141.88]})
  all.push({index:-1,code:'PARKSW',name:'いのちパーク南西の案内板',zone:'シグネチャーゾーン',alias:'動的平衡館前 会場図 周辺地図 日傘 植え込み',
    mode:'walk',p:[-48.09,1.67,136.845],t:[-55.43,1.01,140.52],fov:64,mark:[-58.939,1.29,144.993]})
  all.push({index:-1,code:'PARKSE',name:'いのちパーク南東の分別箱',zone:'シグネチャーゾーン',alias:'ゴミ箱 ごみ箱 分別 くず入れ 植え込み 日傘 ベンチ null²南',
    mode:'walk',p:[-20.5,1.67,175.95],t:[-17.93,.97,181.3],fov:66,mark:[-18.779,.69,181.126]})
  all.push({index:-1,code:'FORECOURT',name:'null²前の遊歩道',zone:'シグネチャーゾーン',alias:'ヌルヌル 前庭 手すり 西 いのちパーク 舗装 誘導帯',
    mode:'walk',p:[-37.03,1.67,157.56],t:[-29.97,.65,156.55],fov:66,mark:[-31.772,.03,161.141]})
  all.push({index:-1,code:'IRISHG',name:'アイルランド館前の植栽',zone:'エンパワーリングゾーン',alias:'金の輪 Ireland 樹木 植え込み',
    mode:'walk',p:[279.2,1.67,-118.967],t:[272.612,.95,-122.001],fov:65,mark:[272.612,.13,-122.001]})
  all.push({index:-1,code:'PARKX',name:'いのちパークの案内板',zone:'シグネチャーゾーン',alias:'X いのちパーク 地図 案内図 幟 照明柱',
    mode:'walk',p:[-17.58,1.67,36.63],t:[-13.94,1.42,30.96],fov:60,mark:[-13.13,1.3,31.173]})
  all.push({index:-1,code:'MAP66',name:'66番柱の案内板',zone:'大屋根リング下',alias:'地図 案内図 カタール館 グラウンドウォーク',
    mode:'walk',p:[309.45,1.67,84.45],t:[310.269,1.21,81.231],fov:58,mark:[310.269,1.32,81.231]})
  all.push({index:-1,code:'UAEG',name:'UAE館前の植栽',zone:'エンパワーリングゾーン',alias:'アラブ首長国連邦 デーツ ナツメヤシ 館前 敷き材',
    mode:'walk',p:[275.2,1.67,125.2],t:[270.67,1.03,131.93],fov:59,mark:[270.65,0.3,131.5]})
  // 南の植樹列を一望し、「歩く」で傘と座面のそばに降りる。
  all.push({index:-1,code:'PARKSEAT',name:'いのちパークの円形ベンチ',zone:'シグネチャーゾーン',alias:'イス 椅子 腰掛け 植樹 休憩 日傘 パラソル',
    mode:'air',p:[-55.17,16.78,157.59],t:[-32.72,.76,83.48],fov:43.05,
    mark:[-49.96,.43,127.61],street:[[-47.8,1.67,131.21],[-49.85,1.07,127.61]]})
  all.push({index:-1,code:'BENCH54',name:'54番柱の木製ベンチ',zone:'大屋根リング下',alias:'長椅子 イス いす 腰掛け 休憩 グラウンドウォーク',
    mode:'walk',p:[299.5899,1.67,-132.9843],t:[304.7532,1.22,-137.1724],fov:65,mark:[304.7532,.44,-137.1724]})
  all.push({index:-1,code:'RAMP',name:'東側の上り坂',zone:'大屋根リング屋上',alias:'斜路 登路 スカイウォーク 坂道 手すり',
    mode:'roof',p:[317.7199,17.801,33.3937],t:[318.7823,17.171,27.8898],fov:68,mark:[317.7199,16.13,33.3937]})
  const countries=all.flatMap(s=>(s.members||[]).map(m=>{
    const shared=s.members.length>1
    const name=shared?m.name.replace(/館$/,'')+(s.code==='P29'?'':'館'):s.name
    return {...s,name,zone:shared?s.name+' 内':s.zone,alias:[s.alias,s.name,m.kana,m.en,m.full].join(' '),member:true,order:m.kana}
  })).sort((a,b)=>a.order.localeCompare(b.order,'ja'))
  const library=[...spots,...all,...countries.filter(s=>all.find(t=>t.code===s.code).members.length>1)]
  const names=s=>normalize([s.name,s.alias,s.zone,s.code,...(!s.member&&s.members?.length===1?Object.values(s.members[0]):[])].join(' '))
  const groups={tour:spots,all,countries}
  const radar=$('#mini'),map=$('#atlas'),dialog=$('#guide'),list=$('#places'),field=$('#find')
  const focus=$('#mapTitle'),pins=$('#pins')
  let mode='tour',group=spots,highlight=null,scale=1,cx=0,cz=-6,drag=null,open=false
  let fs=0,angle=0,labels=true
  const mini={}
  radar.addEventListener('contextrestored',()=>{mini.width=0})
  const tw=1.25
  function diagram(canvas,zoom,x,z,isMini){
    const ratio=Math.min(2,devicePixelRatio||1)
    const a=canvas.clientWidth,b=canvas.clientHeight
    if(!a||!b)return
    const resized=canvas.width!==Math.round(a*ratio)||canvas.height!==Math.round(b*ratio)
    // 地図の下絵は固定。移動・方位・縮尺・画素比のどれかが変わった時だけ縮小合成する。
    if(isMini&&!resized&&mini.width===a&&mini.height===b&&mini.ratio===ratio&&mini.zoom===zoom&&
      mini.x===x&&mini.z===z&&mini.yaw===nav.focus.yaw)return
    if(isMini){
      mini.width=a;mini.height=b;mini.ratio=ratio;mini.zoom=zoom
      mini.x=x;mini.z=z;mini.yaw=nav.focus.yaw
    }
    if(resized){
      canvas.width=Math.round(a*ratio);canvas.height=Math.round(b*ratio)
    }
    const g=canvas.getContext('2d')
    g.setTransform(ratio,0,0,ratio,0,0)
    g.fillStyle='#93c6d3';g.fillRect(0,0,a,b)
    const dx=a/2-x*zoom,dz=b/2-z*zoom
    g.drawImage(image,dx-1024*zoom/tw,dz-1024*zoom/tw,2048*zoom/tw,2048*zoom/tw)
    const p=nav.focus.base
    const px=p.x*zoom+dx,pz=p.z*zoom+dz
    if(isMini){
      g.globalCompositeOperation='multiply'
      g.fillStyle='#527885';g.fillRect(0,0,a,b)
      g.globalCompositeOperation='source-over'
      g.strokeStyle='#fff';g.lineWidth=1.7
      g.beginPath();g.arc(dx,dz,322*zoom,0,tau);g.stroke()
    }else{
      g.fillStyle='#3b6069';g.font='600 12px sans-serif'
      g.textAlign='center';g.fillText('北',30,25)
      g.beginPath();g.moveTo(30,31);g.lineTo(36,49);g.lineTo(30,45);g.lineTo(24,49);g.fill()
      const span=zoom<.8?100:zoom<2?50:20
      const left=a-90-span*zoom
      g.fillStyle='#103e4e';g.font='600 11px sans-serif'
      g.fillText(span+' m',left+span*zoom*.5,b-35)
      g.fillRect(left,b-30,span*zoom,2)
      g.fillRect(left,b-34,1.5,6);g.fillRect(left+span*zoom-1.5,b-34,1.5,6)
      for(let s of group){
        let [u,,v]=s.mark
        u=u*zoom+dx;v=v*zoom+dz
        if(u<0||u>a||v<0||v>b)continue
        let hover=s===highlight
        g.beginPath();g.fillStyle=hover?'#e14c3c':'#183e4b';g.strokeStyle='#fff';g.lineWidth=1.45
        g.arc(u,v,hover?12:mode==='tour'?10:4,0,tau);g.fill();g.stroke()
        if(mode==='tour'&&s.index>=0){
          g.font='600 11px Arial';g.fillStyle='white';g.fillText(s.index+1,u,v+3.5)
        }
      }
    }
    const r=isMini?Math.min(a*.36,49):44
    angle=nav.focus.yaw-Math.PI*.5
    const grad=g.createRadialGradient(px,pz,2,px,pz,r)
    grad.addColorStop(0,'#ff4b40dd');grad.addColorStop(1,'#ff4b4000')
    g.beginPath();g.moveTo(px,pz);g.arc(px,pz,r,angle-.61,angle+.61);g.fillStyle=grad;g.fill()
    g.beginPath();g.arc(px,pz,isMini?4.6:6,0,tau);g.fillStyle='#ff4e40';g.strokeStyle='#fff';g.lineWidth=2;g.fill();g.stroke()
    if(!isMini&&highlight){
      const [x,,z]=highlight.mark
      g.font='600 12px sans-serif';g.textAlign='center'
      const name=groupName(highlight)
      const width=Math.min(a-20,g.measureText(name).width+24)
      const tx=clamp(x*zoom+dx,width/2+6,a-width/2-6),tz=clamp(z*zoom+dz-31,18,b-20)
      g.beginPath();g.roundRect(tx-width/2,tz-14,width,28,14);g.fillStyle='#113743';g.fill()
      g.fillStyle='#fff';g.fillText(name,tx,tz+4,width-16)
    }
  }
  function render(){
    if(!open)return
    fs=Math.min(map.clientWidth,map.clientHeight)/817*scale
    diagram(map,fs,cx,cz,false)
  }
  function center(s){
    highlight=s
    if(s){
      const [x,,z]=s.mark
      if(Math.abs(x-cx)*fs>map.clientWidth*.39||Math.abs(z-cz)*fs>map.clientHeight*.36){cx=x;cz=z}
      focus.textContent=groupName(s)
    }else focus.textContent='地点を選んで移動'
    render()
  }
  function pick(s){
    dialog.close()
    go(s)
  }
  function updateList(){
    const q=normalize(field.value.trim())
    if(q){
      const score=s=>normalize(s.name)===q?0:normalize(s.name).startsWith(q)?1:normalize(s.name).includes(q)?2:3
      const hits=new Set()
      group=library.filter(s=>names(s).includes(q)&&!hits.has(s.name)&&hits.add(s.name)).sort((a,b)=>score(a)-score(b))
     }else group=groups[mode]
    list.replaceChildren()
    if(!group.length){
      const p=document.createElement('p');p.textContent='該当する施設がありません。';list.append(p)
    }
    for(const s of group){
      const row=document.createElement('button'),order=document.createElement('b'),title=document.createElement('span')
      order.textContent=s.code&&/^[CSPXWEL]\d/.test(s.code)?s.code:s.index>=0?digit(s.index+1):''
      if(!order.textContent)order.append(icon('pin'))
      const subtitle=document.createElement('small')
      title.textContent=s.name
      subtitle.textContent=s.zone+' ・ '+({walk:'地上',air:'上空',roof:'屋上',food:'拡大',seat:'観客席'}[s.mode])
      title.append(subtitle)
      row.append(order,title,icon('right'))
      row.setAttribute('aria-current',String(s.name===nav.spot.name))
      if(s.code)row.dataset.venue=s.code
      row.onclick=()=>pick(s)
      row.onpointerenter=e=>{if(e.pointerType==='mouse')center(s)}
      row.onfocus=()=>center(s)
      list.append(row)
    }
    list.scrollTop=0
    for(let b of document.querySelectorAll('[data-list]'))b.setAttribute('aria-pressed',String(b.dataset.list===mode))
    if(q&&group.length)center(group[0])
    else center(null)
  }
  function nearest(e){
    const box=map.getBoundingClientRect()
    const dx=e.clientX-box.left-box.width*.5,dz=e.clientY-box.top-box.height*.5
    const x=dx/fs+cx,z=dz/fs+cz
    let d=16/fs,t=null
    for(let s of group){
      const r=Math.hypot(x-s.mark[0],z-s.mark[2])
      if(r<d){t=s;d=r}
    }
    return [x,z,t]
  }
  map.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,cx,cz,dist:0};map.setPointerCapture(e.pointerId)}
  map.onpointermove=e=>{
    if(!drag){
      const s=nearest(e)[2]
      if(s!==highlight){highlight=s;render()}
      map.style.cursor=s?'pointer':'crosshair'
      return
    }
    const x=drag.x-e.clientX,z=drag.y-e.clientY
    drag.dist=Math.max(drag.dist,Math.hypot(x,z))
    cx=clamp(drag.cx+x/fs,-953,791);cz=clamp(drag.cz+z/fs,-816,612)
    highlight=null;render()
  }
  map.onpointerup=e=>{
    if(drag&&drag.dist<6){
      const [x,z,s]=nearest(e)
      if(s)pick(s)
      else{
        dialog.close()
        if(!nav.near(x,z,42)&&Math.abs(Math.hypot(x,z)-322)>16)go({name:'夢洲の眺め',index:-1,zone:'夢洲上空',mark:[x,1,z],p:[x+48,102,z+85],t:[x,0,z],fov:55,mode:'air'})
        else nav.land(x,z,{index:-1,name:'会場散策',zone:'夢洲',mark:[x,0,z]})
      }
    }
    drag=null
  }
  map.onlostpointercapture=()=>{drag=null}
  function setZoom(n){scale=clamp(n,.45,8);render()}
  map.onwheel=e=>{e.preventDefault();setZoom(scale*Math.exp(-e.deltaY*.0018))}
  $('#mIn').onclick=()=>setZoom(scale*1.45)
  $('#mOut').onclick=()=>setZoom(scale/1.45)
  $('#mFit').onclick=()=>{cx=-80;cz=-166;highlight=null;setZoom(.55)}
  for(let b of document.querySelectorAll('[data-list]'))b.onclick=()=>{mode=b.dataset.list;field.value='';updateList()}
  field.oninput=updateList
  field.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&group.length)pick(group[0])}
  function show(near=false){
    nav.stop();open=true
    mode='tour';field.value='';scale=near?1.54:1
    cx=near?nav.focus.base.x:0;cz=near?nav.focus.base.z:-9
    dialog.showModal()
    updateList()
    render()
  }
  $('#map').onclick=$('#showMap').onclick=()=>show()
  $('#others').onclick=()=>show()
  $('#radar').onclick=()=>show(true)
  dialog.addEventListener('close',()=>{open=false})
  new ResizeObserver(render).observe(map)
  $('#labels').onclick=e=>{
    labels=!labels;e.currentTarget.querySelector('span').textContent=labels?'オン':'オフ';e.currentTarget.setAttribute('aria-pressed',String(labels));ui.message(labels?'地名を表示します':'地名を隠しました')
  }
  const anchors=[9,3,8,7,2,4,5,6,1,10].map(i=>{
    const s=spots[i],b=document.createElement('button')
    b.className='marker';b.textContent=s.name;b.hidden=true
    b.onclick=()=>go(s)
    pins.appendChild(b)
    return {s,b,p:new Vector3(...s.mark),x:NaN,y:NaN}
  })
  const projected=new Vector3(),used=new Float64Array(6)
  let last=-1
  function update(sec){
    if(document.body.dataset.act)return
    if(sec-last>.085){
      const p=nav.focus.base,r=nav.focus.mode==='air'&&nav.focus.range>250?960:320
      const k=radar.clientWidth/r
      if(k>0){
        diagram(radar,k,p.x,p.z,true)
      }
      last=sec
    }
    const hide=!labels||nav.focus.mode!=='air'||nav.focus.range<89
    if(pins.hidden!==hide)pins.hidden=hide
    if(hide)return
    const width=innerWidth,height=innerHeight,limit=width<620?4:6
    let count=0
    for(const anchor of anchors){
      const {s,b,p}=anchor
      const v=projected.copy(p).project(w.camera),x=(v.x+1)*width*.5,y=(1-v.y)*height*.5-59
      let ok=count<limit&&v.z<1&&x>(width<620?53:76)&&x<width-(width<620?54:85)&&y>Math.min(126,height*.27)&&y<height-(width<940?198:151)&&s.index!==nav.spot.index
      for(let i=0;ok&&i<count;i+=2)if(Math.abs(x-used[i])<139&&Math.abs(y-used[i+1])<66)ok=false
      if(ok){
        used[count++]=x;used[count++]=y
        const left=Math.round(x),top=Math.round(y)
        if(anchor.x!==left||anchor.y!==top){
          anchor.x=left;anchor.y=top
          b.style.transform='translate3d('+left+'px,'+top+'px,0) translateX(-50%)'
        }
      }
      if(b.hidden===ok)b.hidden=!ok
    }
  }
  function step(point,d){
    const entries=point.member?countries:all
    const idx=entries.findIndex(s=>s.code===point.code&&s.name===point.name)
    if(idx>=0)go(entries[(idx+d+entries.length)%entries.length])
  }
  return {update,show,all,step,countries}
}
