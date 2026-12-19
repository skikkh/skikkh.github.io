import {fixedPrint} from './static-memory.js'
// 東ゲートを入って最初の植込み。公式108-3・4、109-2、06OC95892E。
// 長手方向を u、東を向く板面を +v とする。カメラ方向には追従させない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {entryPage} from './ring-directory.js'

const wide=[506.65438,-127.63898,-1.806508,1.75548,.90350]
const local=[505.98560,-131.94241,-1.824001,1.75682,.90310]
const white=[507.212,-125.981,-1.817,.796,.65]
const movable=[504.947,-133.58,-2.26,1.369,.782]
const fixed=[wide,local,white,movable]
function point([x,z,a],u,y,v){
  const c=Math.cos(a),s=Math.sin(a)
  return [x+c*u-s*v,y,z+s*u+c*v]
}
export function entrySignsBlocked(x,z){
  if(x<503.5||x>508.4||z< -135||z> -124.8)return false
  for(const [px,pz,a,w,d] of fixed){
    const c=Math.cos(a),s=Math.sin(a),i=x-px,j=z-pz
    const u=Math.max(0,Math.abs(i*c+j*s)-w/2),v=Math.max(0,Math.abs(j*c-i*s)-d/2)
    if(u*u+v*v<.19*.19)return true
  }
  return false
}

export function entrySigns(scene,light,nav,batch,mobile){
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
    box(0,.104,.001,.411,.205,.263,0x989592)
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
