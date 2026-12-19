import {eastPlazaPosts,plazaPostBlocked} from './east-plaza-posts.js'
import {fixedPrint} from './static-memory.js'
// 東119-4から120-2。方位と寸法は06OC95893E。机上の混雑情報等は掲出しない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'
import {pane} from './reflecting-pane.js'
const device=[468.162783,-79.80203,2.710254,1.22950,.30417]
const white=[475.43691,-90.73687,3.01065,.91744,.41845]
const bollard=[470.85286,-78.19906,3.32951,.14052,.15494]
const aed=[463.62657,-85.11571,-1.41509,.41045,.26793]
const seats=[
  [473.92797,-82.32233,1.37338],[471.04102,-84.77427,.49004],
  [467.084,-91.430,.88460],[464.45228,-86.59912,2.55114],
  [462.965,-83.494,2.393],[461.25877,-81.66790,2.39230],
  [461.46673,-77.62346,.66274],[463.87062,-75.79882,.64038],
  [481.742,-86.619,.277],[481.274,-84.654,.352],[480.342,-82.836,.460],
  [479.374,-81.056,.507],[478.227,-78.888,.392]
]
const items=[device,white,bollard,aed,...seats]
const shapes=items.map(([x,z,a,w=1.8,d=.397])=>[x,z,Math.cos(a),Math.sin(a),w/2,d/2])
export function terminalBlocked(x,z){
  if(plazaPostBlocked(x,z))return true
  if(x<459.9||x>483||z< -93||z> -74)return false
  for(const [px,pz,c,s,w,d] of shapes){
    const i=x-px,j=z-pz
    if(Math.abs(i)>1.22||Math.abs(j)>1.22)continue
    const u=Math.max(0,Math.abs(i*c+j*s)-w),v=Math.max(0,Math.abs(j*c-i*s)-d)
    if(u*u+v*v<.19*.19)return true
  }
  return false
}
function lettering(width){
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=2*width
  const c=canvas.getContext('2d')
  c.scale(width/1024,width/1024)
  const square=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
  const ink='#31303a',paper='#faf9f4'
  const text=(s,x,y,h,k=ink,b=500,max=519)=>{
    c.fillStyle=k
    c.font=b+' '+h+'px "Hiragino Sans","Yu Gothic",sans-serif'
    c.fillText(s,x,y,max)
  }
  square(0,0,584,1904,paper)
  c.fillStyle=ink;c.beginPath();c.arc(291,416,106,0,2*Math.PI);c.fill()
  c.textAlign='center'
  text('i',291,485,188,paper,800)
  c.lineWidth=14;c.lineJoin='round';c.lineCap='round'
  c.beginPath();c.moveTo(381,188);c.lineTo(194,188);c.lineTo(274,114);c.moveTo(194,188);c.lineTo(274,262);c.strokeStyle=ink;c.stroke()
  for(const [i,s] of Array.from('東ゲート広場案内所').entries()){
    const y=634+i*105
    if(s==='ー')square(345,y-76,7,83,ink)
    else text(s,348,y,92,ink,600)
  }
  c.save();c.translate(204,1050);c.rotate(Math.PI*.5)
  text('East Gate Plaza Information Center',0,0,60,ink,500,966)
  c.restore()
  text('15m',292,1722,59,ink,500)
  // AEDの二面。注意ラベルの小さな文言は未判読。
  square(600,0,420,576,'#e9e7e7');text('AED',810,120,116,'#d31d32',800)
  square(637,155,346,164,'#393542')
  square(703,162,188,144,'#191921')
  square(906,166,48,141,'#ac2231')
  square(661,389,299,16,'#bf1d26')
  square(736,418,147,21,'#bf1d26')
  square(600,595,419,444,'#ad1e31')
  text('AED',809,688,93,'white',800)
  c.beginPath();c.moveTo(808,976);c.bezierCurveTo(651,856,631,655,808,771)
  c.bezierCurveTo(994,655,966,862,808,976);c.fill()
  c.beginPath()
  for(const [x,y] of [[848,731],[765,856],[812,844],[794,942],[872,811],[827,819]])c.lineTo(x,y)
  c.fillStyle='#d02c3c';c.fill()
  return canvas
}
export function terminal(scene,light,batch,mobile){
  eastPlazaPosts(scene,light)
  const g=new T.Group()
  g.name='東ゲート広場・案内所の植込み沿い'
  g.visible=false
  const material=light.material(5,null,[1,1,1])
  const box=batch(g,material),foot=contacts(g)
  const lightBox=batch(g,incandescent(light,[1,.912,.76],1.88,1.03))
  const positions=[],uv=[],index=[]
  function place([x,z,a]){
    const c=Math.cos(a),s=Math.sin(a)
    const p=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c]
    const b=(u,y,v,w,h,d,k)=>box(...p(u,y,v),w,h,d,k,-a)
    const ao=(u,v,w,d,op,spread)=>{
      const [sx,,sz]=p(u,0,v)
      foot(sx,sz,w,d,op,-a,.004,spread)
    }
    const sign=(pts,tx,ty,tw,th)=>{
      const j=positions.length/3
      for(const corner of pts)positions.push(...p(...corner))
      for(const [u,v]of [[0,0],[1,0],[1,1],[0,1]])uv.push((tx+1+u*(tw-2))/1024,1-(ty+1+(1-v)*(th-2))/2048)
      index.push(j,j+1,j+2,j+2,j+3,j)
    }
    return {p,b,ao,sign}
  }
  {
    const {p,b,ao}=place(device)
    // 丸い角、下部の薄いステンレス座とガラス周縁の黒い目地を分離。
    const outline=new T.Shape()
    outline.moveTo(-.615,.041)
    outline.lineTo(.615,.041);outline.lineTo(.615,2.952)
    outline.quadraticCurveTo(.615,3.014,.553,3.014)
    outline.lineTo(-.553,3.014);outline.quadraticCurveTo(-.615,3.014,-.615,2.952)
    outline.closePath()
    const panel=new T.ExtrudeGeometry(outline,{depth:.294,bevelEnabled:true,bevelSegments:2,bevelThickness:.005,bevelSize:.004,curveSegments:6})
    panel.clearGroups()
    panel.translate(0,0,-.147)
    const body=new T.Mesh(panel,light.material(5,null,[.105,.186,.336]))
    body.position.set(...p(0,0,0));body.rotation.y=-device[2]
    body.name='反射する縦型表示器の筐体'
    g.add(body)
    b(0,.018,0,1.206,.036,.291,0x878f95)
    b(0,.038,0,1.215,.007,.298,0x303a43)
    b(0,1.8925,.153,.947,1.668,.009,0x060912)
    pane(scene,g,light,p(0,1.8925,.159),device[2],.914,1.631,mobile)
    b(0,.790,.157,.958,.392,.009,0x8e9db2)
    b(0,.790,.1615,.948,.383,.004,0x3e5673)
    for(const u of [-.448,.448])for(const y of [.633,.944])b(u,y,.166,.013,.009,.007,0xe2e6ee)
    // 写真で確認できた段組み。架空のQRや案内文、推定の放映内容は加えない。
    for(const [y,w] of [[.911,.47],[.867,.67],[.815,.80],[.785,.58],[.754,.624],[.727,.56],[.695,.54],[.664,.61]]){
      b(y>.85?0:-.41+w/2,y,.164,w,y>.9?.022:.006,.001,0x9caec6)
    }
    b(.342,.713,.164,.154,.133,.002,0x8297af)
    b(.342,.713,.165,.138,.119,.002,0x546982)
    ao(0,0,1.21,.292,.56,.234)
  }
  {
    const {p,b,ao}=place(bollard)
    b(0,.289,0,.14,.578,.155,0x222227)
    b(0,.040,0,.143,.077,.159,0x19191c)
    b(0,.564,0,.145,.022,.162,0x363438)
    lightBox(...p(0,.595,0),.144,.04,.157,0xfffbed,-bollard[2])
    b(0,.629,0,.149,.028,.164,0x39353b)
    ao(0,0,.142,.157,.51,.119)
  }
  {
    const {b,ao,sign}=place(white)
    b(0,.171,0,.909,.342,.416,0x524f52)
    b(0,1.813,0,.919,2.955,.418,0x333139)
    b(0,1.815,-.211,.894,2.921,.006,0xebeae6)
    for(const s of [-1,1])b(.46*s,1.818,0,.005,2.918,.396,0xfaf9f0)
    sign([[-.444,.358,.211],[.444,.358,.211],[.444,3.269,.211],[-.444,3.269,.211]],0,0,584,1904)
    ao(0,0,.916,.417,.53,.186)
  }
  {
    const {b,ao,sign}=place(aed)
    b(0,.643,0,.412,1.286,.268,0xccc9c8)
    b(0,.037,0,.396,.074,.278,0x525154)
    b(0,1.301,0,.425,.03,.279,0xe8e5e4)
    for(const u of [-.19,.19])b(u,.978,.136,.009,.56,.012,0x848286)
    sign([[-.185,.755,.143],[.185,.755,.143],[.185,1.275,.143],[-.185,1.275,.143]],600,0,420,576)
    for(const s of [1,-1])sign([[.207*s,.971,.103*s],[.207*s,.971,-.103*s],[.207*s,1.194,-.103*s],[.207*s,1.194,.103*s]],600,595,419,444)
    ao(0,0,.399,.258,.47,.169)
  }
  for(const t of seats){
    const {b,ao}=place(t)
    b(0,.312,0,1.543,.044,.052,0x3a3530)
    for(const u of [-.688,.688]){
      b(u,.339,0,.068,.046,.365,0x423d39)
      for(const v of [-.14,.14])b(u,.165,v,.048,.33,.042,0x332f2b)
      b(u,.018,0,.056,.036,.34,0x333033)
      ao(u,0,.064,.34,.53,.119)
    }
    for(let j=0;j<4;j++)b(0,.386,(j-1.5)*.101,1.80,.057,.096,[0xd5b794,0xe0c3a2,0xe5c8ac,0xdcbb99][j])
    ao(0,0,1.612,.356,.26,.449)
  }
  box.add().name='広場案内・低灯・救急設備とベンチ'
  lightBox.add().name='低灯の乳白カバー'
  foot.add()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const tex=new T.Texture()
  tex.anisotropy=mobile?4:8
  const page=new T.Mesh(geo,light.material(10,tex,[1,1,1]))
  page.name='東ゲート広場案内所とAEDの表示面'
  page.visible=false
  g.add(page)
  scene.add(g)
  return p=>{
    const d=(p.x-470)**2+(p.z+84)**2+p.y*p.y
    g.visible=d<132*132
    if(!tex.image&&d<71*71){
      tex.image=lettering(mobile?768:1024)
      fixedPrint(tex)
      tex.needsUpdate=true
    }else if(tex.image&&d>115*115){
      tex.dispose()
      tex.image=null
    }
    page.visible=!!tex.image
  }
}
