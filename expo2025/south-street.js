import {mapDetail} from './map-detail.js'
import {observedTerminal} from './guide-display.js'
import {mapPrint} from './panel-print.js'
import {printedPanel} from './panel-print.js'
// 会期中の Inochi-32、Inochi-35、06OC95982C、82D、83D。
// 幅、奥行は外周。分別箱の長手軸は建物の北西側壁面に合わせている。
import * as T from './lib/three.module.min.js'
import {southLamp,southLampBlocked} from './southern-lamp.js'
import {parkIron} from './park-iron.js'
import {contacts} from './contacts.js'
import {southDirectory,parkCover} from './ring-directory.js'

const map=[-58.939,144.993,-1.2677,1.752,.911]
const wc=[-29.421,173.312,-1.2852,.900,.418]
// 241-2・06OC95982C。東の243-3は既設のwc。西棟のみ追加。
const westWC=[-86.125,156.533,-1.34565,.900,.418]
const terminal=[-22.243,178.625,.4505,.709,.243]
const wall=[-18,182,.494]
function point([x,z,a],u,v){
  return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
}
function suite(lo,hi,start,end){
  return [...point(wall,(lo+hi)*.5,(start+end)*.5),wall[2],hi-lo,end-start]
}
const clusters=[suite(1.114,3.006,-.405,.079),suite(-2.68,.556,-.405,.079),
  suite(-3.16,-2.7,-.484,.027),suite(-4.01,-3.43,-.684,.04)]
const fixed=[map,wc,westWC,terminal,...clusters]
export function southBlocked(x,z){
  const original=x>=-60.4&&x<=-13.6&&z>=143.4&&z<=184.6
  if(!original&&(Math.abs(x-westWC[0])>1||Math.abs(z-westWC[1])>1))return false
  if(original&&southLampBlocked(x,z))return true
  for(const [u,v,a,w,d] of fixed){
    const p=x-u,q=z-v,c=Math.cos(a),s=Math.sin(a)
    const i=Math.max(0,Math.abs(p*c+q*s)-w*.5)
    const j=Math.max(0,Math.abs(q*c-p*s)-d*.5)
    if(i*i+j*j<.19*.19)return true
  }
  return false
}

export function southStreet(scene,light,nav,batch){
  const lamp=southLamp(scene,light,batch)
  const group=new T.Group()
  group.name='いのちパーク南・独立案内と分別設備'
  scene.add(group)
  // 塗装面には舗装材向けの汚れを載せない。
  function coating(m){
    m.fragmentShader=m.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','base=base;')
    return m
  }
  const mat=coating(light.material(5,null,[1,1,1]))
  const bar=batch(group,mat),round=batch(group,mat,new T.CylinderGeometry(.5,.5,1,24))
  const shade=contacts(group)
  const white=0xe5e6e8,graphite=0x272934,steel=0x979ca6
  function block(base,u,y,v,w,h,d,color,rx=0){
    const [x,z]=point(base,u,v)
    bar(x,y,z,w,h,d,color,-base[2],rx)
  }
  function button(u,y,v,w,h,c){
    const [x,z]=point(wall,u,v)
    round(x,y,z,w,h,w,c,-wall[2],Math.PI/2)
  }
  const xyz=[],uv=[],index=[],facets=[]
  function quad(base,u0,u1,y0,y1,v,rect,flip=false){
    const [x,y,w,h]=rect
    const i=xyz.length/3
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
      const [px,pz]=point(base,(s===+flip)?u0:u1,t?v[1]:v[0])
      xyz.push(px,t?y1:y0,pz)
      uv.push((x+2+s*(w-4))/2048,1-(y+2+(1-t)*(h-4))/2048)
    }
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const [x,z,a,w,d]of fixed)shade(x,z,w,d,.39,-a,.0015,.24)

  for(const base of [map,wc,westWC]){
    const [x,z,a,w,d]=base,isMap=base===map
    const plinth=isMap ? .284 : .242,top=isMap?2.369:3.253
    block(base,0,plinth*.5,0,w-.096,plinth,d-.078,0x4a4c55)
    block(base,0,(plinth+top)*.5,0,w,top-plinth-.036,d,graphite)
    block(base,0,plinth+.009,0,w+.004,.018,d+.004,graphite)
    block(base,0,top-.009,0,w+.01,.018,d+.01,graphite)
    const sides=[[0,0,896,1024],[896,0,448,1024],[0,1024,896,1024],[896,1024,448,1024]]
    for(let k=0;k<4;k++){
      const len=(k%2?d:w)*.5-.018
      const off=(k%2?w:d)*.5+.001
      const tag=isMap?sides[k]:k%2?[1824,396,144,894]:[1344,0,448,1460]
      quad([x,z,a+k*Math.PI/2],-len,len,plinth+.021,top-.019,[off,off],tag)
    }
  }

  // 235-3。正面は局所−Z。裏の既設ガラスから電源状態は判断しない。
  block(terminal,0,1.046,0,.709,2.092,.243,0xd7dade)
  block(terminal,0,1.399,.124,.672,1.277,.006,0x232737)
  block(terminal,0,1.399,.1275,.620,1.232,.002,0x34445b)
  block(terminal,0,1.425,-.124,.706,1.325,.006,0x171b26)
  observedTerminal(group,light,4,terminal[0],terminal[1],Math.PI-terminal[2],1.425,.129,.123)

  // 白い箱のふたは後傾し、投入口の奥は前面から引っ込んでいる。
  const rear=.076,face=-.404
  function corner(list,u,y,v){
    const [x,z]=point(wall,u,v)
    list.push(x,y,z)
  }
  function cover(u,w,kind){
    const panel=new T.Shape()
    const lo=-w*.5,hi=w*.5
    panel.moveTo(lo,0)
    panel.lineTo(hi,0)
    panel.lineTo(hi,.276)
    panel.lineTo(lo,.276)
    panel.closePath()
    if(kind===5){
      for(const s of [-1,1]){
        const p=new T.Path()
        p.absarc(s*.073,.123,.043,0,2*Math.PI,true)
        panel.holes.push(p)
      }
    }else{
      const a=kind===6 ? .135 : kind===7 ? .106 : .123
      const p=new T.Path()
      const b=kind===7 ? .044 : .067
      const t=.123,r=.016
      p.moveTo(-a+r,t-b)
      p.lineTo(a-r,t-b)
      p.quadraticCurveTo(a,t-b,a,t-b+r)
      p.lineTo(a,t+b-r)
      p.quadraticCurveTo(a,t+b,a-r,t+b)
      p.lineTo(-a+r,t+b)
      p.quadraticCurveTo(-a,t+b,-a,t+b-r)
      p.lineTo(-a,t-b+r)
      p.quadraticCurveTo(-a,t-b,-a+r,t-b)
      panel.holes.push(p)
    }
    const geo=new T.ExtrudeGeometry(panel,{depth:.0064,bevelEnabled:false,curveSegments:5})
    const pos=geo.getAttribute('position')
    for(let j=0;j<pos.count;j++){
      const y=pos.getY(j),v=face+y*.145+pos.getZ(j)
      const [x,z]=point(wall,u+pos.getX(j),v)
      facets.push(x,.893+y,z)
    }
    geo.dispose()
    // 両端で上扉の背後を側板まで閉じる。
    for(const dir of [-1,1]){
      const side=[[.891,-.402],[1.167,-.362],[1.167,-.313],[.891,-.313]]
      for(const k of (dir>0?[0,1,2,0,2,3]:[2,1,0,3,2,0])){
        corner(facets,u+dir*(w*.5-.0004),...side[k])
      }
    }
  }
  function row(stops,first){
    for(let j=1;j<stops.length;j++){
      const k=first+j-1,w=stops[j-1]-stops[j]-.004
      const u=(stops[j-1]+stops[j])*.5
      block(wall,u,.027,-.155,w-.028,.054,.421,0x696b72)
      block(wall,u,.607,(rear-.314)*.5,w,1.109,rear+.314,white)
      block(wall,u,.476,face+.046,w-.002,.831,.092,white)
      block(wall,u,1.027,-.316,w-.018,.264,.005,0x2a2e35)
      if(j>1)block(wall,stops[j-1],.476,-.398,.009,.829,.008,0xa0a4ab)
      block(wall,u,1.162,-.144,w,.015,.441,white)
      block(wall,u,.888,-.352,w,.005,.103,steel)
      cover(u,w,k)
      const logo=({0:0,1:1,2:2,5:3,8:4})[k]
      if(logo!==undefined){
        const xx=1440+(logo%3)*208,yy=1591+Math.floor(logo/3)*213
        quad(wall,u-.101,u+.101,.557,.759,[-.4052,-.4052],[xx-92,yy-92,184,184],true)
      }
      // 扉の取手は現地で見える左端近く。
      button(u+w*.5-.047,.47,face-.004,.025,.012,0x84868b)
    }
  }
  row([3.006,2.379,1.746,1.114],0)
  row([.556,-.076,-.703,-1.345,-1.693,-2.05,-2.68],3)
  const caps=new T.BufferGeometry()
  caps.setAttribute('position',new T.Float32BufferAttribute(facets,3))
  caps.computeVertexNormals()
  const chutes=new T.Mesh(caps,coating(light.material(5,null,[.898,.902,.91])))
  chutes.name='投入口・傾斜した上扉'
  group.add(chutes)

  // 赤と水色の印がある別箱。開口と下のくぼみだけを再現し用途や文言は確定しない。
  const a=-2.93
  block(wall,a,.528,-.188,.454,1.056,.426,steel)
  for(const s of [-1,1]){
    block(wall,a+s*.19,.507,-.441,.074,1.014,.085,steel)
    const [x,z]=point(wall,a+s*.113,-.228)
    bar(x,1.092,z,.249,.024,.513,steel,-wall[2],0,-s*.445)
  }
  const gable=[]
  for(const dir of [-1,1]){
    const v=dir>0 ? .026 : -.484
    corner(gable,a-dir*.227,1.021,v)
    corner(gable,a+dir*.227,1.021,v)
    corner(gable,a,1.139,v)
  }
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute(gable,3))
  roof.computeVertexNormals()
  const end=new T.Mesh(roof,coating(light.material(5,null,[.595,.61,.652])))
  end.name='隣接箱・上端の小口'
  group.add(end)
  block(wall,a,.787,-.442,.454,.49,.084,0xc6cbd0)
  quad(wall,a-.21,a+.21,.588,1.008,[-.486,-.486],[1797,59,202,202],true)
  button(a+.064,.80,-.492,.083,.015,0x282e3a)
  block(wall,a,.344,-.405,.271,.315,.008,0x50545f)
  block(wall,a,.113,-.44,.345,.22,.081,steel)
  block(wall,a,.501,-.444,.282,.026,.097,0xc3c8cc)

  // 右端の濃色の移動箱。
  const bin=-3.724
  block(wall,bin,.538,-.277,.486,.858,.548,0x535960)
  block(wall,bin,.967,-.286,.547,.051,.641,0x353a40)
  block(wall,bin,1.013,-.315,.567,.053,.69,0x424750)
  for(const s of [-1,1]){
    const [x,z]=point(wall,bin+s*.205,-.47)
    round(x,.088,z,.176,.052,.176,0x262833,-wall[2],0,Math.PI/2)
  }

  // Inochi-31の植穴5400。手前の黒い円形部。光源と配線は未確認。
  // 既存の植穴の内側。歩行判定は park-seats に集約。
  round(-67.98,.054,145.902,.173,.108,.173,0x292931)
  round(-67.98,.1086,145.902,.121,.0012,.121,0x615f60)
  shade(-67.98,145.902,.173,.173,.4,0,.019,.063)

  // 点群06OC95982Cの断面で周辺舗装との差は中央値0mm。
  // 地面との描画の競合を避けるため表面のみ1.8mmずらす。通行高は変えない。
  // 実測中心(-53.300,135.683)。既存の点字線との法線距離を実測0.54mに合わせる。
  const cx=-53.275,cz=135.608
  const plate=new T.CircleGeometry(.3182,80)
  const ink=new T.CanvasTexture(parkCover())
  ink.anisotropy=8
  const lid=coating(light.material(5,ink,[1,1,1]))
  lid.fragmentShader=lid.fragmentShader.replace('vec3 base=tint*col;','vec3 raw=texture2D(tex,U).rgb; vec3 base=mix(raw,vec3(dot(raw,vec3(.2126,.7152,.0722))),.212)*vec3(.843,.861,.878);')
  const iron=new T.Mesh(plate,lid)
  iron.name='いのちパーク南・点字ブロック脇の彩色蓋'
  iron.position.set(cx,.0018,cz)
  iron.rotation.set(-Math.PI/2,-.322,0,'YXZ')
  group.add(iron)
  const red=parkIron(group,light)
  round(cx,.00065,cz,.6365,.0013,.6365,0x515a6a)

  bar.add().name='案内の筐体・白い分別箱・隣接する容器'
  round.add().name='車輪と丸い金具'
  shade.add()
  const print=mapPrint(nav,sample=>frame=>southDirectory(sample,frame))()
  const paper=coating(printedPanel(light,5,print))
  paper.fragmentShader=paper.fragmentShader.replace('vec3 base=tint*col;','vec3 base=texture2D(tex,U).rgb;')
    .replace('gl_FragColor=vec4(clamp(haze(result,P)',`
      // 入口の案内と同系の白い面。分別箱と端末の発光は加えない。
      bool mapFace=U.x<.65625;
      bool wcFace=U.x<.875 ? U.y>.2871 : U.y>.33&&U.y<.82;
      if(mapFace||wcFace)result=mix(result,max(result,base*.86),.85*power);
      gl_FragColor=vec4(clamp(haze(result,P)`)
  const panels=new T.BufferGeometry()
  panels.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  panels.setIndex(index)
  panels.computeVertexNormals()
  const art=new T.Mesh(panels,paper)
  art.name='案内四面とトイレ表示、分別図記号'
  group.add(art)
  const readMap=mapDetail(art,light,print,4)
  return eye=>{
    readMap(eye)
    lamp(eye)
    const d=(eye.x+38)**2+(eye.z-164)**2
    group.visible=d<151**2&&eye.y<67
    iron.visible=(eye.x-cx)**2+(eye.z-cz)**2<54**2
    red.visible=(eye.x+19.134)**2+(eye.z-171.062)**2<37**2
    art.visible=d<112**2
    end.visible=chutes.visible=d<103**2
  }
}
