// 会期の記録 RU-in13,02,73,65,57,46,35,20 と回廊外縁の点群。
// 写真番号、会場の角度目盛（19600で一周）、半径m。手すりの切れ目を基準に既存の通路へ位置合わせ。
// 南の RU-in73 は原点群で 4214.35、既存の横断路が約3.6m手前。北の3号機前には置かない。
import * as T from './lib/three.module.min.js'
import {linkLevel} from './roof-links.js'
import {webnet} from './fixtures.js'
import {eastSites} from './ring-east.js'
const cabinets=[
  [737,149.86,314.275],[726,2546.73,314.167],[797,4178.65,314.41],[789,7379.68,314.41],
  [781,9414.3,314.34],[770,12014.62,314.34],[759,14343.1,314.31],[744,17787.55,314.27]
]
const pi=Math.PI
function lettering(light){
  // 表・側面の小印と階段の図。細字を推定で補わず、赤帯と窓は別の部材にする。
  const page=document.createElement('canvas')
  page.width=512;page.height=256
  const c=page.getContext('2d')
  c.fillStyle='#f5f6f4';c.fillRect(0,0,512,256)
  c.fillStyle='#b12d3a';c.fillRect(0,0,256,256)
  c.textAlign='center';c.fillStyle='#fffdfa';c.font='bold 95px sans-serif'
  c.fillText('AED',128,83,231)
  c.beginPath();c.moveTo(128,232)
  c.bezierCurveTo(-31,153,69,56,128,117)
  c.bezierCurveTo(189,55,284,153,128,232)
  c.fill();c.fillStyle='#265c98'
  c.fill(new Path2D('M133 121 L101 174 L126 170 L118 209 L156 153 L130 156Z'))
  c.strokeStyle='#1a3651';c.fillStyle=c.strokeStyle;c.lineWidth=10
  c.stroke(new Path2D('M288 89 H329 V122 H370 V155 H411 V188 H452 V220 H487'))
  c.fill(new Path2D('M310 146 L353 190 L353 167 L366 167 L366 215 L318 215 L318 202 L342 202 L300 156Z'))
  c.beginPath();c.arc(423,38,15,0,2*pi);c.fill()
  c.lineCap='round';c.lineJoin='round';c.lineWidth=14
  c.stroke(new Path2D('M386 79 L412 59 L429 64 L451 90 L472 90 M417 65 L405 109 L381 104 L381 133 M405 106 L439 122 L439 160'))
  const tex=new T.CanvasTexture(page)
  tex.anisotropy=4
  return light.material(10,tex,[1,1,1])
}
function marks(group,material){
  const points=[],uv=[],faces=[]
  function face(x,y,z,size,h,angle,sign=false){
    const j=points.length/3
    const c=Math.cos(angle),s=Math.sin(angle)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      points.push(x+c*size*(u-.5),y+h*(v-.5),z-s*size*(u-.5))
      uv.push((sign ? .5 : 0)+.008+.484*u,.016+.968*v)
    }
    faces.push(j,j+1,j+2,j,j+2,j+3)
  }
  function add(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const label=new T.Mesh(geo,material)
    label.name='標識の印刷面'
    group.add(label)
    return label
  }
  return {face,add}
}
const white=0xe1e4e4,edge=0x52595d
function cabinet(put,mark,foot){
  // 脚の裏は通路ごとの勾配に合わせる。横材の奥にも脚がある。
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=.154*a,z=.113*b,y=foot(x,z)
    put(x,y+.005,z,.061,.010,.058,0x7b8282)
    put(x,(y+.041)/2,z,.023,.041-y,.022,0x63686c)
  }
  put(0,.042,0,.396,.019,.324,edge)
  put(0,.366,0,.414,.634,.338,white)
  put(0,.690,0,.406,.014,.336,edge)
  // 正面の窓は周囲を切り分け、銘板より奥へ引っ込める。
  put(0,.933,-.015,.414,.472,.308,0xdde2e4)
  put(0,.861,.154,.414,.328,.030,white)
  put(0,1.141,.154,.414,.056,.030,white)
  for(const a of [-1,1])put(.149*a,1.069,.154,.116,.088,.030,white)
  put(0,1.069,.145,.184,.088,.013,0x33373e)
  put(0,1.143,.170,.207,.043,.004,0xb3303e)
  put(-.185,.897,.178,.025,.20,.022,0x232632)
  put(-.185,.888,.191,.012,.013,.007,0xaaaeba)
  put(0,1.178,0,.409,.018,.33,edge)
  put(0,1.20,0,.428,.026,.353,0xcdd2d6)
  mark.face(0,.929,.171,.105,.11,0)
  for(const a of [-1,1]){
    mark.face(a*.209,1.054,.004,.106,.108,a*pi/2)
    put(a*.208,.958,.004,.003,.025,.106,0xb1a88b)
  }
}
function stair(put,mark){
  // 1・2号機へ続く通路の左手すり。写真では白い支柱を上下2か所で固定。
  put(0,.876,0,.053,1.765,.053,0xe1e5e6)
  put(0,.016,0,.096,.032,.096,0xc7d0d3)
  for(const y of [.33,.978])put(.042,y,0,.144,.024,.032,0xcbd5db)
  put(0,1.946,0,.026,.413,.371,0xe1e4e4)
  mark.face(-.015,1.946,0,.359,.399,-pi/2,true)
}

// RU-in74・66の両開きの網戸。既存の左右の金網の終端を親柱の基準にする。
// 測量の座標だけを丸ごと移すと、旧床と平面位置がずれて通路にすき間が開く。
function gates(scene,light,sky,batch,finish,cube){
  const panels=[],net=webnet(light)
  const mesh=new T.PlaneGeometry(1,1)
  for(const [i,ends] of sky.doors.entries()){
    const [[x,h,z],[u,y,v]]=ends
    const width=Math.hypot(u-x,v-z),inner=width/2-.19
    const group=new T.Group()
    group.position.set((x+u)*.5,(h+y)*.5-1.15,(z+v)*.5)
    group.rotation.y=-Math.atan2(v-z,u-x)
    group.name='水辺側の連絡路・網扉 '+(i+1)
    scene.add(group)
    const put=batch(group,finish,cube)
    const frame=0xa7a5a0,trim=0x757678
    for(const side of [-1,1]){
      put(side*(width*.5-.044),1.093,0,.096,2.186,.111,trim)
      put(side*(inner+.053),1.074,0,.075,2.097,.082,frame)
      put(side*.048,1.074,0,.074,2.097,.082,frame)
      for(const level of [.095,2.061])put(side*(inner*.5+.013),level,0,inner-.12,.1,.077,frame)
      for(const level of [.245,1.10,1.9])put(side*(inner+.096),level,.051,.047,.098,.027,trim)
      const panel=new T.Mesh(mesh,net)
      panel.position.set(side*(inner*.5+.03),1.078,0)
      panel.scale.set(inner-.066,1.887,1)
      panel.name='網'
      group.add(panel)
    }
    put(0,2.175,0,width-.08,.081,.112,trim)
    put(0,1.01,.057,.211,.065,.034,trim)
    // 左手の低い灰色盤。扉と横桟に重ならない位置に止める。
    put(-width*.5+.147,.718,1.31,.195,1.368,1.24,trim)
    put(-width*.5+.249,.718,1.31,.014,1.332,1.199,0x9b9995)
    put(-width*.5+.258,.694,1.31,.009,.011,1.19,0x454447)
    put(-width*.5+.261,1.193,1.295,.018,.065,.066,0xb3342b)
    put.add().name='門柱と二枚の框・左の盤'
    group.visible=false
    panels.push({group,axis:group.rotation.y,width})
  }
  return panels
}

// 柵のないように見えていた植栽側。開口ごとに内側の回廊から見た方位角と長さを指定。
// 既設の降り口、内縁網、昇降機の返しはそのまま残す。
function lowRails(scene,sky,batch,finish,cube){
  const edges=[
    [184,1,314.56,8.4],[17794,-1,314.55,16.8],
    [9420.7,-1,314.645,18],[9444.7,1,314.65,12],
    [12020.7,-1,314.645,15.2],[12044.9,1,314.65,11],
    [14349.6,-1,314.64,13.2],[14376.3,1,314.64,12],
    [4185.65,-1,314.69,16.8],[4215.95,1,314.69,8.65],
    [7386.4,-1,314.69,15.6],[7416.7,1,314.69,5.6]
  ]
  const out=[]
  for(const [tick,side,r,length] of edges){
    const group=new T.Group()
    group.name='内周の分岐の横桟 '+tick
    const segments=Math.round(length/1.2)
    const put=batch(group,finish,cube)
    let previous
    for(let j=0;j<=segments;j++){
      const a=tick*pi/9800+j*side*length/(segments*r)
      const x=Math.cos(a)*r,z=Math.sin(a)*r,h=sky.slab(x,z)
      if(h===undefined)throw Error('桟の床を再照合 '+tick)
      const pos=new T.Vector3(x,h,z)
      put(x,h+.404,z,.045,.805,.045,0x979ba0,-a)
      put(x,h+.017,z,.108,.034,.106,0x696b69,-a)
      if(j===0)put.bar(pos.clone().setY(h+.797),new T.Vector3(x*314.92/r,h+.797,z*314.92/r),.036,0x9a9fa1)
      if(previous)for(const [y,w,tint] of [[.796,.045,0xb4b8bb],[.445,.022,0xa3a5a5],[.163,.028,0x7b8186]]){
        const high=p=>new T.Vector3(p.x,p.y+y,p.z)
        put.bar(high(previous),high(pos),w,tint)
      }
      previous=pos
    }
    const frame=put.add()
    frame.name='植栽前の三段の横桟'
    group.visible=false
    scene.add(group)
    const mid=tick*pi/9800+side*length*.5/r
    out.push({group,mid,r,half:length*.5,x:r*Math.cos(mid),z:r*Math.sin(mid)})
  }
  return out
}

export function deckPosts(scene,light,sky,batch){
  const finish=light.material(5,null,[1,1,1]),ink=lettering(light)
  const cube=new T.BoxGeometry(),items=[]
  const doors=gates(scene,light,sky,batch,finish,cube)
  const lines=lowRails(scene,sky,batch,finish,cube)
  function one(name,x,z,theta,y,box){
    const group=new T.Group()
    group.name=name
    group.position.set(x,y,z)
    group.rotation.y=-theta-pi/2
    const c=Math.cos(theta),s=Math.sin(theta)
    const put=batch(group,finish,cube),mark=marks(group,ink)
    if(box)cabinet(put,mark,(u,v)=>{
      const X=x-u*s-v*c,Z=z+u*c-v*s
      return (linkLevel(X,Z,y+1.67)??sky.slab(X,Z)??y)-y-.002
    })
    else stair(put,mark)
    const frame=put.add()
    frame.name=box?'収納箱・窓・取っ手・脚':'白い支柱と固定金具'
    const label=mark.add()
    group.visible=false
    scene.add(group)
    items.push({group,label,x,z,y,c,s,box})
  }
  for(const [id,k,r]of cabinets){
    const a=k*pi/9800,x=r*Math.cos(a),z=r*Math.sin(a)
    const h=sky.slab(x,z)
    one('内周のAED収納箱 '+id,x,z,a,linkLevel(x,z,h+1.67)??h,true)
  }
  for(const b of eastSites){
    if(b.id>2)continue
    const points=b.rails[b.id-1], [a,d]=points.at(-1),[lo,back]=points.at(-2)
    const s=Math.sin(b.a),c=Math.cos(b.a)
    const v=d-1.41,u=a+(lo-a)*1.41/(d-back)-.10
    const y=b.h-b.drop*Math.min(1,(v-b.join)/14.66)
    one('内周の階段標識 '+b.id,b.x-u*s-v*c,b.z+u*c-v*s,b.a,y,false)
  }
  const blocked=sky.blocked
  sky.blocked=(x,z,eye)=>{
    if(blocked(x,z,eye))return true
    if(eye<12||eye>16)return false
    const r2=x*x+z*z
    if(r2>314.25**2&&r2<315**2){
      const a=Math.atan2(z,x),r=Math.sqrt(r2)
      for(const l of lines){
        if(Math.abs(l.r-r)>.233)continue
        const diff=Math.abs(a-l.mid)
        if(Math.min(diff,2*pi-diff)*r<l.half+.178)return true
      }
    }
    if(r2>327**2&&r2<330**2)for(const {group,axis,width} of doors){
      const X=x-group.position.x,Z=z-group.position.z,c=Math.cos(axis),s=Math.sin(axis)
      const u=c*X-s*Z,v=s*X+c*Z
      if(Math.abs(eye-group.position.y-1.67)<.65&&u<.43-width*.5&&u>-.16-width*.5&&v>.47&&v<2.13)return true
    }
    for(const p of items){
      const u=x-p.x,v=z-p.z
      if(Math.abs(u)>.6||Math.abs(v)>.6||Math.abs(eye-p.y-1.67)>.66)continue
      if(!p.box){if(u*u+v*v<.045)return true;continue}
      const a=Math.max(0,Math.abs(u*p.s-v*p.c)-.214)
      const b=Math.max(0,Math.abs(u*p.c+v*p.s)-.179)
      if(a*a+b*b<.18**2)return true
    }
    return false
  }
  return p=>{
    for(const {group} of doors)group.visible=p.distanceToSquared(group.position)<112**2
    for(const l of lines)l.group.visible=(p.x-l.x)**2+(p.z-l.z)**2<113**2
    for(const it of items){
      const d=(p.x-it.x)**2+(p.z-it.z)**2+(p.y-it.y)**2
      it.group.visible=d<116**2
      it.label.visible=d<54**2
    }
  }
}
