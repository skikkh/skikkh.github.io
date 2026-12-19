import {pane} from './reflecting-pane.js'
import {fixedPrint} from './static-memory.js'
// 東ゲートを入って最初の植込み。公式108-3・4、109-2、06OC95892E。
// 長手方向を u、東を向く板面を +v とする。カメラ方向には追従させない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {entryPage,statuePage} from './ring-directory.js'

const wide=[506.65438,-127.63898,-1.806508,1.75548,.90350]
const local=[505.98560,-131.94241,-1.824001,1.75682,.90310]
const white=[507.212,-125.981,-1.817,.796,.65]
const movable=[504.947,-133.58,-2.26,1.369,.782]
// East-050・051。06OC95893D。筐体中心と立札2脚を独立に取得。
const plazaMap=[399.186,-105.081,1.38,1.756,.906]
const plazaSheet=[398.851,-107.045,1.375,.798,.646]
function statueMap(scene,light,nav,batch,mobile){
  const root=new T.Group()
  root.name='東口の像の北西・周辺案内と白い立札'
  scene.add(root)
  const bar=batch(root,light.material(5,null,[1,1,1])),shade=contacts(root)
  const [x,z,a,w,d]=plazaMap
  const floor=nav.ground(x,z)
  const white=0xe6e6e6,trim=0x303238
  const box=(u,y,v,W,H,D,color)=>bar(...point(plazaMap,u,floor+y,v),W,H,D,color,-a,0)
  box(0,.15,0,w-.09,.30,d-.08,0x55545b)
  box(0,.306,0,w+.014,.026,d+.014,trim)
  box(0,1.347,0,w,2.075,d,white)
  box(0,2.39,0,w+.022,.028,d+.021,trim)
  shade(x,z,w-.09,d-.08,.48,-a,floor+.003,.23)
  const prints=[]
  for(const sign of [-1,1]){
    for(const side of [-1,1])box(sign*(w/2-.008),1.35,side*(d/2-.008),.022,2.08,.022,trim)
    // 東側の面は周辺地図と右に索引。西側は上に全体図、下に索引。
    const add=(kind,u,v,yaw,width)=>{
      const tex=new T.Texture()
      tex.anisotropy=mobile?4:8
      const face=new T.Mesh(new T.PlaneGeometry(width,2.045),light.material(10,tex,[1,1,1]))
      face.position.set(...point(plazaMap,u,floor+1.346,v))
      face.rotation.y=yaw-a
      face.name='東口の像の北西・'+kind
      root.add(face);prints.push([tex,kind,face])
    }
    add(sign<0?'周辺':'全体',0,sign*(d/2+.003),sign<0?Math.PI:0,w-.038)
    if(sign<0)add('案内記号',-w/2-.003,0,-Math.PI/2,d-.038)
  }
  // 143-2と144-4。読めない掲示本文は加えない。
  const [sx,sz,sa]=plazaSheet,H=1.31,B=.306
  const foot=nav.ground(sx,sz)
  const at=(u,y,v)=>point(plazaSheet,u,foot+y,v)
  for(const side of [-1,1]){
    for(const u of [-.378,.378]){
      const start=at(u,.014,B*side),end=at(u,H,0)
      bar.bar(new T.Vector3(...start),new T.Vector3(...end),.032,0xeeeeed,.031)
      shade(start[0],start[2],.04,.04,.49,0,foot+.003,.095)
    }
    bar(...at(0,.758,side*B*(1-.758/H)),.733,1.077,.018,0xe9e9ef,-sa,-side*Math.atan(B/H))
    // 143-2、144-4。下端の連結材と掲示枠。紙面の文字や符号は判別できない。
    const strip=(u,y,w,h,c,offset=.015)=>bar(...at(u,y,side*(B*(1-y/H)+offset)),w,h,.004,c,-sa,-side*Math.atan(B/H))
    strip(0,.023,.752,.014,0xc0c2c3,0)
    strip(0,.232,.749,.028,0xf0eeee)
    strip(0,1.282,.747,.021,0xf2f1f0)
    strip(0,.913,.707,.014,0x777784)
    strip(0,1.156,.213,.023,0xb0919b)
    strip(-.075,1.096,.061,.045,0x817f8c)
    strip(.087,.59,.464,.496,0xdee0e8)
    strip(.087,.81,.464,.064,0xc6c7d2,.021)
  }
  // 板の後ろから見える低い重り。上端の取っ手は中央に隙間を残す。
  bar(...at(0,.063,0),.452,.126,.234,0xaba7a2,-sa,0)
  for(const u of [-.131,.131])bar(...at(u,.149,0),.04,.046,.049,0x95918e,-sa,0)
  bar(...at(0,.178,0),.298,.023,.052,0xaba7a2,-sa,0)
  bar(...at(0,H,0),.796,.03,.056,trim,-sa,0)
  shade(sx,sz,.45,.24,.42,-sa,foot+.003,.14)
  bar.add();shade.add()
  return p=>{
    const r=(p.x-x)**2+(p.z-z)**2+p.y*p.y
    root.visible=r<145*145
    for(const [tex,kind,face] of prints){
      if(!tex.image&&r<86*86){
        tex.image=statuePage(nav,kind)
        fixedPrint(tex);tex.needsUpdate=true
      }else if(tex.image&&r>136*136){
        tex.dispose();tex.image=null
      }
      face.visible=!!tex.image
    }
  }
}

// Kaze-14、06OC95674A の134。上部の反射面のみ。映像や消灯の断定はしない。
const villagePanel=[-632.304,-614.608,2.159,1.66,.76]
function makeVillagePanel(scene,light,nav,batch,mobile){
  const [x,z,a,w,d]=villagePanel,y=nav.ground(x,z)
  const g=new T.Group()
  g.name='ヴィレッジ・角の黒い独立表示器'
  const bar=batch(g,light.material(5,null,[1,1,1])),shadow=contacts(g)
  const box=(h,v,width,height,depth,color)=>bar(...point(villagePanel,0,y+h,v),width,height,depth,color,-a,0)
  box(.034,0,w,.068,d,0xbab9b8)
  box(.082,0,1.57,.028,.69,0x20202a)
  box(.976,0,1.49,1.76,.243,0x201e28)
  box(1.463,.124,1.286,.568,.009,0x0e1115)
  box(1.144,.124,1.32,.012,.009,0x101019)
  shadow(x,z,w,d,.51,-a,y+.002,.115)
  bar.add();shadow.add()
  pane(scene,g,light,point(villagePanel,0,y+1.463,.131),a,1.268,.55,mobile)
  scene.add(g)
  return g
}
// 06OC95892E、東口植え込み北の横長黒面。108-4・109-3・110-3。
// 観測時の前面は暗く、点灯や映像の種類を特定しない。
const eastWideCase=[471.253,-151.849,-1.289585,3.09,.846]
function eastWideDisplay(scene,light,nav,batch,mobile){
  const g=new T.Group()
  g.name='東口北・横長の白枠と黒面'
  const bar=batch(g,light.material(5,null,[1,1,1])),shade=contacts(g)
  const base=eastWideCase,[x,z,a,w,d]=base,y=nav.ground(x,z)
  function box(u,h,v,b,l,e,t){
    const [X,Y,Z]=point(base,u,h+y,v)
    bar(X,Y,Z,b,l,e,t,-a,0)
  }
  box(0,1.218,-.031,w,2.436,d-.062,0xdededa)
  box(0,.481,.392,w,.962,.062,0xf2f1ec)
  box(0,2.262,.392,w,.348,.062,0xf2f1ec)
  for(const s of [-1,1]){
    box(s*1.385,1.525,.392,.32,1.126,.062,0xecebe7)
    box(s*1.224,1.525,.382,.018,1.126,.053,0x343335)
  }
  box(0,1.525,.367,2.45,1.126,.013,0x1b191c)
  pane(scene,g,light,point(base,0,y+1.525,.376),a,2.427,1.096,mobile)
  g.children[g.children.length-1].name='109-3 白枠内の暗い反射面'
  shade(x,z,w,d,.4,-a,y+.0015,.2)
  bar.add();shade.add();scene.add(g)
  return p=>{g.visible=(p.x-x)**2+(p.z-z)**2<145**2&&p.y<68}
}
const fixed=[eastWideCase,villagePanel,wide,local,white,movable,plazaMap,plazaSheet]
function point([x,z,a],u,y,v){
  const c=Math.cos(a),s=Math.sin(a)
  return [x+c*u-s*v,y,z+s*u+c*v]
}
export function entrySignsBlocked(x,z){
  if((x<503.5||x>508.4||z< -135||z> -124.8)&&(x<397||x>401||z< -109||z> -103)&&(x<469||x>473||z< -154||z> -149)&&(x< -634||x> -631||z< -616||z> -613))return false
  for(const [px,pz,a,w,d] of fixed){
    const c=Math.cos(a),s=Math.sin(a),i=x-px,j=z-pz
    const u=Math.max(0,Math.abs(i*c+j*s)-w/2),v=Math.max(0,Math.abs(j*c-i*s)-d/2)
    if(u*u+v*v<.19*.19)return true
  }
  return false
}

export function entrySigns(scene,light,nav,batch,mobile){
  let nearStatue,village,display
  const g=new T.Group()
  g.name='東ゲート内・会場全体図、周辺図と掲示'
  g.visible=false
  const block=batch(g,light.material(5,null,[1,1,1])),ao=contacts(g)
  const ink=0x29282f,stone=0x6b696b,whitePanel=0xecebe7
  const positions=[],uv=[],index=[]
  function quad(corners,[x,y,w,h],rotate=false){
    const i=positions.length/3
    for(const p of corners)positions.push(...p)
    const cornersUV=rotate?[[0,0],[0,1],[1,1],[1,0]]:[[0,1],[1,1],[1,0],[0,0]]
    for(const [u,v]of cornersUV)uv.push((x+2+(w-4)*u)/2560,1-(y+2+(h-4)*v)/1280)
    index.push(i,i+1,i+2,i,i+2,i+3)
  }
  function place(base){
    const [x,z,a]=base
    const p=(u,y,v)=>point(base,u,y,v)
    const box=(u,y,v,w,h,d,k,pitch=0)=>block(...p(u,y,v),w,h,d,k,-a,pitch)
    const shadow=(u,y,v,w,d,alpha,reach)=>{
      const [sx,,sz]=p(u,y,v)
      ao(sx,sz,w,d,alpha,-a,y,reach)
    }
    const beam=(u,y,v,h,e,w,d,color)=>block.bar(new T.Vector3(...p(u,y,v)),new T.Vector3(...p(u,h,e)),w,color,d)
    return {box,p,shadow,beam}
  }
  for(const [i,b] of [wide,local].entries()){
    const {p,box,shadow}=place(b)
    const w=b[3],d=b[4],cap=2.398,s=.30
    box(0,.146,0,w-.09,.307,d-.082,stone)
    box(0,.016,0,w-.089,.032,d-.079,0x393739)
    box(0,1.347,0,w,2.092,d,whitePanel)
    box(0,s,0,w+.018,.032,d+.017,ink)
    box(0,cap,0,w+.022,.032,d+.021,ink)
    shadow(0,.002,0,w-.089,d-.08,.53,.31)
    for(const sign of [-1,1]){
      for(const u of [-1,1])box(sign*(w*.5-.009),1.348,u*(d*.5-.009),.024,2.087,.024,ink)
      const q=(t,y)=>p(sign*(w/2+.004),y,-t*sign)
      const h=d/2-.019
      quad([q(-h,.32),q(h,.32),q(h,cap-.018),q(-h,cap-.018)],[1800+380*(i===1&&sign<0?1:0),0,376,1024])
    }
    const q=(u,y)=>p(u,y,d/2+.004),r=w/2-.018
    quad([q(-r,.32),q(r,.32),q(r,cap-.018),q(-r,cap-.018)],[i*900,0,896,1024])
    // 点群の背面は無地。周辺図と全体図を裏返して刷らない。
    box(0,1.351,-d*.5-.002,w-.035,2.057,.005,0xd3d3cf)
  }
  // 白い脚付きの掲示。足と天端を同じ幅とし、面は前傾した脚に沿う。
  {
    const {p,box,beam,shadow}=place(white),H=1.313,B=.316
    for(const side of [-1,1]){
      for(const u of [-.375,.375]){
        beam(u,.019,side*B,H,0,.035,.033,0xe5e5e4)
        shadow(u,.003,side*B,.045,.045,.58,.13)
      }
    }
    box(0,H,0,.799,.042,.054,0xc5c5c6)
    // 108-3。白い下枠と地際の横桟。紙面は既存の表面を使用。
    box(0,.027,B*(1-.027/H),.747,.014,.018,0xc5c6c6)
    box(0,.237,B*(1-.237/H),.749,.029,.033,0xf5f2ee)
    box(0,.061,.001,.444,.122,.252,0xada7a0)
    for(const u of [-.129,.129])box(u,.147,0,.043,.05,.053,0x928d88)
    box(0,.181,0,.297,.026,.053,0xaaa59e)
    shadow(0,.003,0,.405,.255,.51,.14)
    const a=-Math.atan(B/H)
    box(0,.765,B*(1-.765/H),.747,1.086,.021,0xc1c4c8,a)
    const q=(u,y)=>p(u,y,B*(1-y/H)+.015)
    quad([q(-.36,.249),q(.36,.249),q(.36,1.278),q(-.36,1.278)],[791,1030,481,246],true)
  }
  {
    const {box,p,shadow}=place(movable)
    for(const [i,t] of [-.416,.319].entries()){
      box(t,1.121,.018,.618,1.86,.074,0x494952)
      box(t,2.06,.02,.64,.034,.104,ink)
      for(const s of [-1,1]){
        box(t+s*.303,1.126,.025,.029,1.86,.093,0x797982)
        box(t+s*.26,.071,.018,.063,.083,.765,0x48474a)
        for(const d of [-.29,.30])box(t+s*.26,.035,d,.07,.071,.08,ink)
      }
      for(const s of [-1,1]){
        box(t,.149,s*.175,.508,.123,.235,0xe55931)
        box(t,.214,s*.175,.188,.045,.156,0xc44423)
      }
      shadow(t,.003,.02,.647,.748,.48,.23)
      const q=(u,y)=>p(t+u,y,.064)
      quad([q(-.29,.234),q(.29,.234),q(.29,2.037),q(-.29,2.037)],i?[0,1030,780,248]:[1280,1030,600,246],true)
    }
  }
  block.add().name='東ゲート・案内板の角枠、台座、脚と重し'
  ao.add()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const tex=new T.Texture()
  tex.anisotropy=mobile?4:8
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  const maps=new T.Mesh(geo,light.material(10,tex,[1,1,1]))
  maps.name='東ゲートの全体図、周辺図と東西の案内印刷'
  maps.visible=false
  g.add(maps)
  scene.add(g)
  return p=>{
    const close=(p.x-villagePanel[0])**2+(p.z-villagePanel[1])**2+p.y*p.y<74*74
    if(close&&!village)village=makeVillagePanel(scene,light,nav,batch,mobile)
    if(village)village.visible=close
    if(!display&&(p.x-eastWideCase[0])**2+(p.z-eastWideCase[1])**2<145**2&&p.y<68)display=eastWideDisplay(scene,light,nav,batch,mobile)
    if(display)display(p)
    if(!nearStatue&&(p.x-plazaMap[0])**2+(p.z-plazaMap[1])**2+p.y*p.y<145*145)nearStatue=statueMap(scene,light,nav,batch,mobile)
    if(nearStatue)nearStatue(p)
    const dist=(p.x-506.2)**2+(p.z+129.8)**2+p.y*p.y
    g.visible=dist<154*154
    if(!tex.image&&dist<90*90){
      tex.image=entryPage(nav,mobile?1792:2560)
      fixedPrint(tex)
      tex.needsUpdate=true
    }else if(tex.image&&dist>140*140){
      tex.dispose()
      tex.image=null
    }
    maps.visible=!!tex.image
  }
}
