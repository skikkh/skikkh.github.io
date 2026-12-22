import {forestNorth,forestNorthBlocked} from './forest-map-north.js'
import {mapDetail} from './map-detail.js'
import {forestWest,forestWestBlocked} from './forest-map-west.js'
import {forestMap,forestMapBlocked,forestSouthBlocked} from './forest-map-east.js'
import {pane} from './reflecting-pane.js'
import {rangePrint} from './east-plaza-posts.js'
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
// 案内欄ごとの文字と細い印の濃淡。用紙・外枠・色帯と分けて描く。
function statueBoardInk(c,x,y,w,h,n,m,source,col,opacity){
 const code='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ._'
 c.fillStyle=col
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const k=i+n*j
  const a=code.indexOf(source[Math.floor(k/3)])>>(4-2*(k%3))&3
  if(a){
   c.globalAlpha=a*opacity/3
   c.fillRect(x+i*w/n,y+j*h/m,w/n+.08,h/m+.06)
  }
 }
 c.globalAlpha=1
}
function statueBoardPage(ratio){
 const page=document.createElement('canvas')
 page.width=312*ratio;page.height=928*ratio
 const c=page.getContext('2d')
 c.scale(page.width/104,page.height/308)
 c.fillStyle='#f4f5f9';c.fillRect(0,0,104,308)
 c.translate(2,2)
 function fields(y){
  c.fillStyle='#e7eaf2';c.fillRect(32,y+4,63,53)
  c.fillStyle='#d9dce8';c.fillRect(32,y+4,63,8)
  c.fillStyle='#565977';c.fillRect(2,y,96,2.65)
 }
 fields(62)
 statueBoardInk(c,21,9,51,8,34,5,'05mlllllk0005H__.GFlglk1qGL_GFlg0005llFlk0000054000000000','#3b425b',0.86)
 statueBoardInk(c,3,9,11,8,8,5,'5lhmB5qk5lg000','#3b425b',0.58)
 statueBoardInk(c,84,9,10,7,9,5,'05G05L05L01m00l','#3b425b',0.58)
 statueBoardInk(c,4,20,31,4,20,4,'mFmGW_YqlqGGHNllllmH00000lI','#a33c53',0.86)
 statueBoardInk(c,29,23,10,9,9,8,'lqG1qG1H_1L_1H_1GG1qG0ll','#a33c53',0.86)
 statueBoardInk(c,43,19,47,9,29,5,'0000llllk00001llmFg000klGGBlgg1qGGGGll11lGGGGlll0','#3b425b',0.58)
 statueBoardInk(c,5,34,85,9,40,6,'40k400lk1LGGGxGBhllmBhv__GUrFllBllk6GGBq6Fglll001l0001Fklllg0000000ll4lpk001g000','#3b425b',0.58)
 statueBoardInk(c,7,45,41,9,29,5,'1llllllll000l5lllllg000llllll000llllllk001llllllg','#3b425b',0.58)
 statueBoardInk(c,3,72,24,16,12,8,'g000g000g000g040g1k0g5k0g1lkg0ll','#3b425b',0.58)
 statueBoardInk(c,4,108,22,12,12,7,'g000g000g000g000g000g000g000','#3b425b',0.58)
 statueBoardInk(c,33,67,59,7,37,5,'G_____.GBlllhlllmGGBk000kllllqGFk00055lllmGGl00001llllGGBg0000','#3b425b',0.58)
 statueBoardInk(c,33,75,58,20,32,10,'5lllGGlk000lGGGGFll401GGGFlllll0qL__FGGGGGBG__.FlqllllGGFll0ll00mGBllk04005qFlllk0001mGBlllg0005qGllllg0004','#3b425b',0.58)
 statueBoardInk(c,34,97,58,18,34,9,'qGGllllk000mGGllllk0015qGBllg0000hqGGllk00001mGGFllg0000mGGGGllg0005qGGGBll0001lGGGGBllg00lGGGGllmB005','#3b425b',0.58)
 statueBoardInk(c,5,139,25,6,19,5,'00005lg0lllmA1mGGGF1q___.w5qGG_E','#a33c53',0.86)
 c.translate(0,154)
 fields(58)
 statueBoardInk(c,21,9,51,8,34,5,'0000000000005lll00llllhqGGGGGlGGGFr_W__.GGGGGH__GGGllllqA','#3b425b',0.86)
 statueBoardInk(c,3,9,11,8,8,5,'l02GkfV0.k2Glg','#3b425b',0.58)
 statueBoardInk(c,84,9,10,7,9,5,'0001ql5LB6Kk5Fg','#3b425b',0.58)
 statueBoardInk(c,4,16,31,4,20,4,'0001llilk5qBlv.GGGGG__WGG_U','#a33c53',0.86)
 statueBoardInk(c,29,19,10,9,9,8,'GGgWGg_Fg_Vg_Vg_Vg.FgGlg','#a33c53',0.86)
 statueBoardInk(c,43,15,47,9,29,5,'_WL___B00lmBmqGBk001lBmGGll105llGGllg01llmFllk000','#3b425b',0.58)
 statueBoardInk(c,5,30,85,9,40,6,'0005g104000005lllllllllglk2__H___.GGGG.gH_WL___WGGGGA5GlmGGGFllhlk2LWGGHWll00000','#3b425b',0.58)
 statueBoardInk(c,7,41,41,9,29,5,'GGGGGG_.GlBGl5lqGBllll001qGGGllg005lmGFllk005qGGw','#3b425b',0.58)
 statueBoardInk(c,3,68,24,16,12,8,'GFllBlglFlg0Bk00Bg00Wk00.A00lgmF','#3b425b',0.58)
 statueBoardInk(c,4,104,22,12,12,7,'Bk01Blg5Glg5GlglBl0lBk0l.Fg5','#3b425b',0.58)
 statueBoardInk(c,33,63,59,7,37,5,'G____WBkl05lllGFGBg00001glGFplk0000005qGlll0000001llllk0005k00','#3b425b',0.58)
 statueBoardInk(c,33,71,58,20,32,10,'5mBll1l1l00llllllk0001lBllllg000qGGGGGBllllL.GGHGGllBq_GGGB000llmGGGlg0005llqFll0000lhlGllllg05l5mGGGGGlg5k','#3b425b',0.58)
 statueBoardInk(c,34,93,58,18,34,9,'lqGlllll005hmGlg0000000mGBl00000005GBg00000001llg0000001kqGB05GlllllmGGBGGFlll01lll5lllk000lg000000000','#3b425b',0.58)
 statueBoardInk(c,2,139,25,6,19,5,'0000004000001lllllgGGGGGFv____.k','#a33c53',0.86)
 return page
}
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
      const direction=face.getWorldDirection(new T.Vector3())
      const off=new T.Vector3()
      const update=rangePrint(tex,face,ratio=>statuePage(nav,kind,ratio*(mobile?2:3)),5.8,7)
      root.add(face)
      prints.push((d,show,p)=>{
        off.subVectors(p,face.position)
        update(off.lengthSq(),show&&off.dot(direction)>.04)
      })
    }
    add(sign<0?'周辺':'全体',0,sign*(d/2+.003),sign<0?Math.PI:0,w-.038)
    if(sign<0)add('案内記号',-w/2-.003,0,-Math.PI/2,d-.038)
  }
  // 143-2と144-4。文字の意味が未確定の欄も面ごとの画線を残す。
  const [sx,sz,sa]=plazaSheet,H=1.31,B=.306
  const foot=nav.ground(sx,sz)
  const at=(u,y,v)=>point(plazaSheet,u,foot+y,v)
  // 143-2は西面、144-4は東面。上の短い列、横の境、下の2欄は各面を別々に採寸。
  const paper=[],uv=[],faces=[]
  for(const side of [-1,1]){
    for(const u of [-.378,.378]){
      const start=at(u,.014,B*side),end=at(u,H,0)
      bar.bar(new T.Vector3(...start),new T.Vector3(...end),.032,0xeeeeed,.031)
      shade(start[0],start[2],.04,.04,.49,0,foot+.003,.095)
    }
    bar(...at(0,.758,side*B*(1-.758/H)),.733,1.077,.018,0xe9e9ef,-sa,-side*Math.atan(B/H))
    const strip=(u,y,w,h,c,offset=.015)=>bar(...at(u,y,side*(B*(1-y/H)+offset)),w,h,.004,c,-sa,-side*Math.atan(B/H))
    strip(0,.023,.752,.014,0xc0c2c3,0)
    strip(0,.232,.749,.028,0xf0eeee)
    strip(0,1.282,.747,.021,0xf2f1f0)
    const n=paper.length/3
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      const y=.758+1.009*(j-.5)
      paper.push(...at((i-.5)*.699*side,y,side*(B*(1-y/H)+.0125)))
      uv.push((i?102:2)/104,1-((side===1?154:0)+(j?2:152))/308)
    }
    faces.push(n,n+1,n+2,n,n+2,n+3)
  }
  const leaf=new T.BufferGeometry(),print=new T.Texture()
  leaf.setAttribute('position',new T.Float32BufferAttribute(paper,3))
  leaf.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  leaf.setIndex(faces);leaf.computeVertexNormals();leaf.computeBoundingSphere()
  print.anisotropy=4
  const notice=new T.Mesh(leaf,light.material(10,print,[1,1,1]))
  notice.name='東ゲート・像脇の立て札の両面'
  root.add(notice)
  prints.push(rangePrint(print,notice,statueBoardPage,25,36))
  // 板の後ろから見える低い重り。上端の取っ手は中央に隙間を残す。
  bar(...at(0,.063,0),.452,.126,.234,0xaba7a2,-sa,0)
  for(const u of [-.131,.131])bar(...at(u,.149,0),.04,.046,.049,0x95918e,-sa,0)
  bar(...at(0,.178,0),.298,.023,.052,0xaba7a2,-sa,0)
  bar(...at(0,H,0),.796,.03,.056,trim,-sa,0)
  shade(sx,sz,.45,.24,.42,-sa,foot+.003,.14)
  bar.add();shade.add()
  return p=>{
    const r=(p.x-x)**2+(p.z-z)**2+p.y*p.y
    root.visible=r<220*220
    for(const update of prints)update(r,root.visible,p)

  }
}

// 7月17日掲載の来場者撮影。画面内の日付で一場面を再現。Kaze-14の別時点では反射だけが見える。
function villageProgram(ratio,mobile){
  const canvas=document.createElement('canvas')
  canvas.width=ratio===1?(mobile?1344:2048):352
  canvas.height=canvas.width*9/16
  const p=canvas.getContext('2d')
  p.scale(canvas.width/960,canvas.height/540)
  const bg=p.createLinearGradient(5,30,950,430)
  bg.addColorStop(0,'#bddce9');bg.addColorStop(.58,'#c6e8f9');bg.addColorStop(1,'#bbdef3')
  p.fillStyle=bg;p.fillRect(0,0,960,540)
  const ink='#213545'
  function type(s,x,y,w,h,color=ink,weight=580){
    p.fillStyle=color;p.font=weight+' 48px "Clarimo UD PE","Hiragino Sans",Arial,sans-serif'
    const a=p.measureText(s)
    p.save();p.translate(x,y);p.scale(w/(a.actualBoundingBoxRight+a.actualBoundingBoxLeft),h/(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent))
    p.fillText(s,a.actualBoundingBoxLeft,a.actualBoundingBoxAscent);p.restore()
  }
  type('TE Stage',430,42,98,26)
  type('2025.07.10',783,45,124,19)
  for(let i=0;i<2;i++){
    const x=98+i*448,step=i?40.3:39.9
    for(let k=0;k<10;k++){
      const y=110+step*k
      p.fillStyle='#a6c5db';p.fillRect(x-8,y,375,1.2)
      p.fillStyle='#80a3b7';p.beginPath();p.arc(x-34,y+step/2,2.7,0,2*Math.PI);p.fill()
      type((10+5*i+Math.floor(k/2))+(k%2?':30':':00'),x-54,y-6,41,12,'#6d94a9',545)
    }
    p.fillStyle=i?'#abcee6':'#b1d0e1'
    for(const [y,z]of i?[[111,269],[273,391],[395,431],[435,494]]:[[111,348],[352,490]])p.fillRect(x,y,357,z-y)
  }
  type('BEST PRACTICE DAY',121,387,162,13)
  type('BEST PRACTICE DAY',569,143,162,13)
  type('「TEAM EXPOパビリオン」',560,406,174,13)
  // 表題の末尾と各枠の微細な行だけを原寸の濃度で区別。時刻や内容は補わない。
  for(const [x,y,w,h,n,s] of [
  [103,116,148,17,44,'0000000001000000000000000000000000010000000000000000010000000001001000000000010000000000121222333311111111333321211112332213311000011333333222123322123332112233222333333322110100010000000011100023100011110000011230000001'],
  [106,358,89,18,26,'1100010011010000000110011113301211332321111111100100133333333333333333302002011121221122221002212001013100000000000000000002010030'],
  [549,114,85,17,25,'21110022132233300132002220000001100001000200000111012233333322333100233100002332323333333321233200000011000030020010102200011'],
  [551,276,148,18,44,'0000001001111100000000000000021110000000111100000120000000000111112000010001110000000000133333333333322333333333332333333331331220001233333322332223333333333323333231313322310100011000000000000001111110000310000011000011'],
  [734,402,67,20,20,'111011000001000000010022221222022322221122232323332333233321122332123313333333211233323333233333322122222211221222222111'],
  [550,438,149,20,45,'000013210011101012111001000031001100000000000023333333333333333333333133133333322233333210133333333333333333333333233133333333333333210011223321112332111123321132022200012222210011000000000000000000000001100000100000001100011001100000000000000000010111001200011000111110']
  ]){
    const u=w/n,v=h*n/s.length
    for(let j=0;j<s.length;j++)if(s[j]!=='0'){
      p.fillStyle='rgba(30,54,66,'+Number(s[j])*(x===734?.176:.074)+')'
      p.fillRect(x+(j%n)*u,y+Math.floor(j/n)*v,u+.08,v+.08)
    }
  }
  p.fillStyle='rgba(104,80,135,.18)'
  p.beginPath();p.moveTo(0,0);p.lineTo(210,0);p.lineTo(0,65);p.closePath();p.fill()
  p.beginPath();p.moveTo(960,312);p.lineTo(960,540);p.lineTo(384,540);p.lineTo(550,499);p.lineTo(924,499);p.lineTo(924,339);p.closePath();p.fill()
  const glass=p.createLinearGradient(0,0,260,54)
  glass.addColorStop(0,'rgba(255,255,255,.084)');glass.addColorStop(.5,'rgba(255,255,255,.01)');glass.addColorStop(1,'rgba(159,189,209,.035)')
  p.fillStyle=glass;p.fillRect(0,0,960,540)
  return canvas
}
// Kaze-14、06OC95674A の134。機器中心を維持して表示枠を来場者写真から採寸。
const villagePanel=[-632.304,-614.608,2.159,1.66,.76]
function makeVillagePanel(scene,light,nav,batch,mobile){
  const [x,z,a,w,d]=villagePanel,y=nav.ground(x,z)
  const g=new T.Group()
  g.name='ヴィレッジ・角の黒い独立表示器'
  const bar=batch(g,light.material(5,null,[1,1,1])),shadow=contacts(g)
  const box=(h,v,width,height,depth,color)=>bar(...point(villagePanel,0,y+h,v),width,height,depth,color,-a,0)
  box(.034,0,w,.068,d,0xbab9b8)
  box(.082,0,1.57,.028,.69,0x20202a)
  box(.985,0,1.422,1.778,.243,0x201e28)
  box(1.430,.124,1.257,.715,.009,0x0e1115)
  shadow(x,z,w,d,.51,-a,y+.002,.115)
  bar.add();shadow.add()
  const tex=new T.Texture()
  tex.anisotropy=mobile?4:8
  const face=new T.Mesh(new T.PlaneGeometry(1.24,.6975),light.material(11,tex,[1,1,1]))
  face.name='ヴィレッジ・七月十日のTE Stage'
  face.position.set(...point(villagePanel,0,y+1.43,.131));face.rotation.y=-a
  g.add(face)
  const update=rangePrint(tex,face,k=>villageProgram(k,mobile),7,11)
  g.userData.update=(p,close)=>{
    g.visible=close
    if(close){
      const n=Math.min(1,light.uniforms.night.value+.67*light.uniforms.after.value)
      face.material.uniforms.tint.value.set(1-.27*n,1-.295*n,1-.32*n)
    }
    update((x-p.x)**2+(z-p.z)**2+(y+1.43-p.y)**2,close)
  }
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
  if(forestMapBlocked(x,z)||forestWestBlocked(x,z)||forestSouthBlocked(x,z)||forestNorthBlocked(x,z))return true
  if((x<503.5||x>508.4||z< -135||z> -124.8)&&(x<397||x>401||z< -109||z> -103)&&(x<469||x>473||z< -154||z> -149)&&(x< -634||x> -631||z< -616||z> -613))return false
  for(const [px,pz,a,w,d] of fixed){
    const c=Math.cos(a),s=Math.sin(a),i=x-px,j=z-pz
    const u=Math.max(0,Math.abs(i*c+j*s)-w/2),v=Math.max(0,Math.abs(j*c-i*s)-d/2)
    if(u*u+v*v<.19*.19)return true
  }
  return false
}

export function entrySigns(scene,light,nav,batch,mobile){
  let nearStatue,village,display,forest,westForest,southForest,northForest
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
  // 6面だけを切り替える。近景で材質が配列に替わっても通常面の画材を共有。
  const base={material:maps.material,set visible(value){maps.visible=value}}
  const updateMaps=rangePrint(tex,base,ratio=>entryPage(nav,(mobile?1792:2560)*ratio),90,140)
  maps.onBeforeRender=base.onBeforeRender
  const detail=mapDetail(maps,light,frame=>entryPage(nav,2560,frame),6,2560,1280)
  g.add(maps)
  scene.add(g)
  return p=>{
    if(!forest&&(p.x-71.519)**2+(p.z+95.337)**2+p.y*p.y<74*74)forest=forestMap(scene,light,nav,mobile)
    if(forest)forest(p)
    if(!westForest&&(p.x+47.795)**2+(p.z+99.779)**2+p.y*p.y<74*74)westForest=forestWest(scene,light,nav,mobile)
    if(westForest)westForest(p)
    if(!southForest&&(p.x+9.196)**2+(p.z+47.776)**2+p.y*p.y<74*74)southForest=forestMap(scene,light,nav,mobile,true)
    if(southForest)southForest(p)
    if(!northForest&&(p.x-38.352)**2+(p.z+161.213)**2+p.y*p.y<74*74)northForest=forestNorth(scene,light,nav,mobile)
    if(northForest)northForest(p)
    const close=(p.x-villagePanel[0])**2+(p.z-villagePanel[1])**2+p.y*p.y<74*74
    if(close&&!village)village=makeVillagePanel(scene,light,nav,batch,mobile)
    if(village)village.userData.update(p,close)
    if(!display&&(p.x-eastWideCase[0])**2+(p.z-eastWideCase[1])**2<145**2&&p.y<68)display=eastWideDisplay(scene,light,nav,batch,mobile)
    if(display)display(p)
    if(!nearStatue&&(p.x-plazaMap[0])**2+(p.z-plazaMap[1])**2+p.y*p.y<220*220)nearStatue=statueMap(scene,light,nav,batch,mobile)
    if(nearStatue)nearStatue(p)
    const dist=(p.x-506.2)**2+(p.z+129.8)**2+p.y*p.y
    g.visible=dist<220*220
    updateMaps(dist,g.visible)
    detail(p)
  }
}
