import {pen2d} from './ext-l-ink.js'
import {mapPanelFocus} from './map-panel-focus.js'
import {guardianPage} from './guardian-page.js'
import {ringMaps} from './ext-l-ring-maps.js'
import {fixedPrint} from './static-memory.js'
import {printedPanel} from './panel-print.js'
import {japanMap,japanMapBlocked} from './map-at-japan.js'
import {eastLanternAt} from './east-lantern.js'
// 協会 RL-mid24〜26 と会期点群 06OC95991C。X、Z、長手の方位、幅、奥行き。
// 現地の外観だけを表現。用途や機構は断定しない。
import {deckPosts} from './deck-posts.js'
import * as T from './lib/three.module.min.js'
import {waterShade,waterBlocked} from './shore-bamboo.js'
import {contacts} from './contacts.js'
import {eastLiftBlocked} from './escalators.js'
import {eastSigns,eastSignsBlocked} from './east-signs.js'
import {entrySigns,entrySignsBlocked} from './entry-information.js'
import {terminal,terminalBlocked} from './gate-screen.js'
import {inochiFurniture,inochiFurnitureBlocked} from './inochi-furniture.js'
import {plazaLampBlocked} from './plaza-lamps.js'
import {westGatePost,westGateBlocked} from './west-gate-post.js'
import {pavementSigns} from './pavement-signs.js'
import {westPaving} from './west-paving.js'
import {chowaFittings,chowaBlocked} from './chowa-fittings.js'
import {ringDrains} from './ring-drain.js'
import {southStreet,southBlocked} from './south-street.js'
import {discAt} from './philippine-walk.js'
import {discLampRow} from './ext-common-q-disc-lamp.js'
import {sixLampRow} from './ext-common-q-six-lamp.js'
import {slotPostRow} from './ext-common-q-slot-post.js'
import {laneGate} from './ext-common-q-lane-gate.js'
import {stageGear} from './ext-common-q-stage-gear.js'
import {mastRow} from './ext-common-q-mast.js'
import {speakerPoleRow} from './ext-common-q-speaker-pole.js'
import {cellTowerRow} from './ext-common-q-cell-tower.js'
import {lowSpeakerRow} from './ext-common-q-low-speaker.js'
import {plazaOdds} from './ext-common-q-plaza-odds.js'
import {villageKit} from './ext-common-q-village-kit.js'
import {ringMast} from './ext-common-q-ring-mast.js'
import {fieldKit} from './ext-common-q-field-kit.js'
import {aedBoxes} from './ext-common-q-aed.js'
import {shoreCabinet} from './ext-common-q-shore-cabinet.js'
import {groundLids,lidSpots} from './ext-common-q-ground-lid.js'
import {bins} from './ext-common-q-bins.js'
import {sortBins} from './ext-common-q-sort-bin.js'
import {fountains} from './ext-common-q-fountain.js'
import {futureVendor} from './ext-common-q-future-vendor.js'
import {tapSides} from './ext-common-q-tap-side.js'
import {ringCabinets} from './ext-common-q-ring-cabinet.js'
import {goldFountains} from './ext-common-q-gold-tap.js'
import {wideTap} from './ext-common-q-wide-tap.js'
import {grooves} from './ext-common-q-lid-spots.js'
import {tapes} from './ext-common-q-floor-tape.js'
import {directory,mapAt77,ringMap02,groundPlazaPage} from './ring-directory.js'

const board=[310.269,81.231,.2389,.916,.916]
const panel=[298.846,83.790,.264,.854,.264]
const box=[301.089,76.953,.234,.566,.264]
// 06OC95991C。近くの柱から測量座標のずれを補正。外周は低反射域、色は協会記録の周囲の舗装との相対値。
// この地点のメーカー、中央文字、用途、刻印は未特定。
const lids=[
  [301.138,79.706,.695,0x636e8f],
  [304.111,76.683,.278,0x65697e],
  [300.627,75.627,.302,0xaec5ff],
  [304.975,72.717,.286,0xa0a6b1],
  [298.190,84.707,.311,0xbbc2dc],
  [296.307,88.147,.292,0xbfc3d2],
  [297.132,88.410,.284,0x879fcc],
  [314.499,79.429,.285,0xad8c80]
]
function place([x,z,a],u,v){return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]}
const pipe=place(panel,.502,0)
const board77=[221.04,232.47,.817,1.70,.90]
const fixed=[board,panel,box,board77]
// 06OC95874E。RL-mid143の07番の色丸と、RL-mid142の入口前の白面。既存の壁掛け2面から離す。
// 06OC95971E、断面の中心と長辺方位。580-4と581-2で同じ長辺を別の短辺から見る。
const pillar02=[-312.7177,71.6324,-.197615,1.752,.887]
function map02At(scene,light,nav,batch,surface,mobile){
  const panels=mapPanelFocus(mobile)
  const [x,z,a,w,d]=pillar02,g=new T.Group()
  g.name='02番柱の全体図と両短辺の周辺図'
  g.position.set(x,0,z);g.rotation.y=-a
  const box=batch(g,surface),ao=contacts(g)
  box(0,.151,0,w-.09,.302,d-.079,0x52535b,0,0)
  box(0,.017,0,w-.086,.034,d-.074,0x303037,0,0)
  box(0,1.354,0,w,2.105,d,0x323037,0,0)
  box(0,2.408,0,w+.009,.019,d+.012,0x37333a,0,0)
  box.add();ao(0,0,w-.09,d-.079,.52,0,.002,.24);ao.add()
  for(const face of [0,-1,1]){
    const mesh=new T.Mesh(new T.PlaneGeometry((face?d:w)-.035,2.065),light.material(10,new T.Texture(),[1,1,1]))
    mesh.rotation.y=face?face*Math.PI/2:Math.PI
    mesh.position.set(face*(w/2+.002),1.354,face?0:-d/2-.002)
    mesh.name=face===0?'02全体図':face<0?'02西の周辺図':'02東の周辺図'
    g.add(mesh)
    panels.add(mesh,scale=>ringMap02(nav,face,scale))
  }
  scene.add(g)
  return (p,visible)=>{
    g.visible=visible
    panels.update(p,visible)
  }
}
const westBoards=[[-322.61,-34.057,.122,.917,.917,0],[-351.16,-38.864,-1.2816,1.316,.334,.024]]
const westFootprints=[...westBoards,pillar02]
function westBoardsBlocked(x,z){
  if(x< -353||x> -311||z< -40||z>73)return false
  for(const [a,b,t,w,d] of westFootprints){
    const i=x-a,j=z-b,c=Math.cos(t),s=Math.sin(t)
    if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-w/2),Math.max(0,Math.abs(j*c-i*s)-d/2))<.19)return true
  }
  return false
}
function westBoardsAt(scene,light,batch,surface){
  const group=new T.Group()
  group.name='07番柱の誘導とWASSE入口の掲示'
  const put=batch(group,surface),ao=contacts(group)
  for(const [i,item] of westBoards.entries()){
    const [x,z,a,w,d,h]=item
    const box=(u,y,v,l,e,b,t)=>{
      const [qx,qz]=place(item,u,v)
      put(qx,y+h,qz,l,e,b,t,-a,0)
    }
    ao(x,z,w,d,.42,-a,h+.0015,.22)
    if(i){
      // 開いた背面。映像の運用は未確認。白い面と下の暗色部分だけを再現。
      box(0,.137,.112,w,.274,.11,0x282830)
      box(0,1.047,.114,w,1.546,.102,0x33343a)
      for(const s of [-1,1])box(s*(w/2-.017),.909,0,.034,1.818,d,0x39383b)
      box(0,1.812,0,w,.02,d,0x414044)
      const pane=new T.Mesh(new T.PlaneGeometry(1.265,1.487),light.material(10,null,[1,.992,.938]))
      pane.rotation.y=-a
      const [px,pz]=place(item,0,.168)
      pane.position.set(px,h+1.042,pz);pane.name='WASSE入口・白い掲示面'
      group.add(pane)
      continue
    }
    box(0,.148,0,.824,.296,.824,0x53535a)
    box(0,1.33,0,w,2.068,d,0x343847)
    for(const s of [-1,1])box(0,1.33,s*.46,.894,2.021,.005,0xe4e6e6)
    for(const side of [-1,1]){
      const draw=()=>{
      const page=document.createElement('canvas')
      page.width=360;page.height=816
      const c=pen2d(page)
      c.fillStyle='#f6f6f3';c.fillRect(0,0,360,816)
      const mark=(x,y,r,k,l=0)=>{
        c.fillStyle=k;c.beginPath();c.roundRect(x-r-l/2,y-r,2*r+l,2*r,r);c.fill()
      }
      const ink='#253443',blue='#298ec8',green='#91b950',red='#c94256'
      function code(x,y,s){
        c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
        c.font='bold 21px sans-serif';c.fillText(s,x,y)
      }
      function symbols(x,y,n){
        for(let j=0;j<n;j++){
          mark(x+j*33,y,14,ink);mark(x+j*33,y,7,'#f6f6f3')
        }
      }
      const arrow=(x,y,s)=>{
        c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.moveTo(x-26*s,y);c.lineTo(x,y)
        for(const k of [-1,1]){c.moveTo(x-10*s,y+9*k);c.lineTo(x,y)}
        c.stroke()
      }
      if(side>0){
        mark(167,106,19,'#2a927d');mark(211,106,19,red)
        code(167,106,'P');code(211,106,'E')
        mark(151,154,18,'#3973a7',35);mark(228,154,18,'#df8a6a',35)
        code(134,154,'W');code(211,154,'S')
        symbols(148,202,3)
        c.fillStyle='#adb5be';c.fillRect(14,327,332,2)
        arrow(335,356,1)
        for(const [j,k] of [green,'#c3c556',blue].entries())mark(230+j*43,402,18,k)
        mark(226,451,18,'#df8a6a',33);mark(303,451,18,'#3973a7',33)
        code(230,402,'L');code(316,402,'C');code(209,451,'S');code(286,451,'W')
        symbols(284,502,2)
      }else{
        arrow(21,55,-1)
        mark(43,104,18,blue);mark(87,104,18,green);mark(131,104,18,'#b5c569')
        code(43,104,'C');code(87,104,'L')
        mark(58,151,18,'#3973a7',35);mark(136,151,18,'#df8a6a',35)
        code(41,151,'W');code(119,151,'S');symbols(41,208,2)
        c.fillStyle='#adb5be';c.fillRect(14,296,332,2)
      }
      return page
      }
      const mesh=new T.Mesh(new T.PlaneGeometry(.891,2.023),printedPanel(light,10,draw))
      const [px,pz]=place(item,.461*side,0)
      mesh.rotation.y=side*Math.PI/2-a
      mesh.position.set(px,1.33,pz)
      mesh.name='07番柱の誘導・'+(side>0?'570-3':'569-4')
      group.add(mesh)
    }
  }
  put.add();ao.add();scene.add(group)
  return p=>{group.visible=(p.x+337)**2+(p.z+36)**2<128**2&&p.y<65}
}
// 06OC95874EとRL-mid143。会期散策2468秒の正面と2478秒の右側を作図。
// 横縞は撮影時の走査の可能性があるので描き込まない。背面の絵・時間変化は保留。
const lawnPanel=[-297.956,-35.083,.09707155]
function lawnHit(x,z){
  const [cx,cz,a]=lawnPanel,i=x-cx,j=z-cz
  if(Math.abs(i)>2.3||Math.abs(j)>2.3)return false
  const c=Math.cos(a),s=Math.sin(a)
  return Math.hypot(Math.max(0,Math.abs(i*c+j*s)-1.85),Math.max(0,Math.abs(j*c-i*s)-1.85))<.19
}
function lawnPage(front){
  const page=document.createElement('canvas')
  page.width=page.height=768
  const c=pen2d(page)
  const grad=(g,colors)=>{
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k))
    return g
  }
  function text(str,x,y,size,color){
    c.textAlign='center';c.fillStyle=color
    c.font='500 '+size+'px "Hiragino Sans",sans-serif'
    c.fillText(str,x,y)
  }
  function title(x,y,r){
    for(const [i,k] of ['#bf2847','#394bb4'].entries()){
      c.strokeStyle=k;c.lineWidth=r*.083;c.beginPath()
      c.arc(x,y+i*1.42*r,r,0,2*Math.PI);c.stroke()
      c.textAlign='left';c.font='bold '+r*.74+'px sans-serif'
      c.fillStyle=k;c.fillText(i?'ne Planet.':'ne World,',x+r*1.04,y+i*1.42*r+r*.28)
    }
  }
  c.fillStyle=grad(c.createLinearGradient(0,0,0,768),front?['#101526','#191c49','#514687','#aea9c5']:['#391633','#67244a','#180f24','#090b16'])
  c.fillRect(0,0,768,768)
  if(front){
    title(301,72,29)
    c.save()
    c.beginPath()
    c.moveTo(25,264);c.bezierCurveTo(34,109,151,220,275,166)
    c.bezierCurveTo(395,109,434,180,559,183)
    c.bezierCurveTo(811,188,788,339,638,375)
    c.bezierCurveTo(469,426,396,386,253,417)
    c.bezierCurveTo(87,419,-14,342,25,264)
    c.closePath();c.clip()
    c.fillStyle=grad(c.createLinearGradient(0,145,0,419),['#3593be','#534583','#29285b','#593b83','#3191b6'])
    c.fillRect(0,136,768,290)
    c.restore()
    text('どんな願いを届けますか。',384,295,40,'#d3cee5')
    const sea=grad(c.createLinearGradient(0,535,0,716),['#877cae','#c5b9d7','#818cc0'])
    c.fillStyle=sea;c.fillRect(0,535,768,186)
    c.fillStyle='#443a67';c.beginPath();c.moveTo(0,428);c.lineTo(101,501)
    c.bezierCurveTo(156,411,245,421,288,506)
    c.bezierCurveTo(378,420,488,426,540,501)
    c.bezierCurveTo(636,380,713,410,768,471)
    c.lineTo(768,539);c.lineTo(0,539);c.fill()
    c.save();c.translate(195,617)
    c.strokeStyle='#622238';c.lineWidth=11
    for(const k of [-1,1]){
      c.beginPath();c.moveTo(k*8,11);c.lineTo(k*9,56);c.stroke()
      c.beginPath();c.moveTo(k*15,-29);c.lineTo(k*33,-1);c.stroke()
    }
    c.fillStyle='#993646';c.beginPath();c.moveTo(-14,-35);c.lineTo(14,-35);c.lineTo(26,18);c.lineTo(-26,18);c.fill()
    c.fillStyle='#413442';c.beginPath();c.arc(0,-45,16,0,Math.PI*2);c.fill()
    c.fillStyle='#d6cedd';c.beginPath();c.arc(0,-50,17,Math.PI,2*Math.PI);c.fill()
    c.restore()
  }else{
    c.fillStyle=grad(c.createRadialGradient(401,352,5,401,352,438),['#ffd77a','#ce3c41','#ad3057','#157e9d','#31204b'])
    c.beginPath();c.moveTo(383,478);c.bezierCurveTo(98,433,-69,591,43,133)
    c.bezierCurveTo(89,-4,304,21,447,64);c.bezierCurveTo(809,-25,825,467,383,478);c.fill()
    for(const [x,y,r] of [[109,302,70],[520,81,58],[602,367,47],[718,224,42]]){
      c.fillStyle=grad(c.createRadialGradient(x+16,y-15,1,x,y,r),['#456183','#171f3e','#313868','#7bb8d4'])
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
    }
    text('世界中の願いをつないで、ひとつに。',384,155,23,'#ffffff')
    text("Connecting the world's wishes, united as one.",384,182,16,'#ffffff')
    c.fillStyle='#f2ecf1';c.fillRect(299,203,170,28)
    text('#OWOP_EXPO',384,225,21,'#36142b')
    title(236,516,63)
  }
  c.fillStyle=grad(c.createLinearGradient(0,0,768,0),['#932039','#281638','#234b88'])
  c.fillRect(0,714,768,54)
  if(front){
    c.fillStyle='#f4eff8';c.textAlign='left'
    c.font='500 15px "Hiragino Sans",sans-serif'
    c.fillText('EXPO 2025 バーチャル万博～空飛ぶ夢洲～アプリから願いを投稿し、One World, One Planet.にご参加ください。',14,735,577)
    c.font='500 14px sans-serif'
    c.fillText('Post your wishes through the “VIRTUAL EXPO - YUMESHIMA ISLANDS IN THE SKY -” app and join One World, One Planet.',14,755,577)
    c.fillStyle='#173959';c.fillRect(607,689,72,72)
    text('VIRTUAL',643,704,14,'#e6eff9')
    text('EXPO',643,720,15,'#e6eff9')
  }else{
    text('毎日20:57〜 開催',157,749,25,'#fff')
    text('Starts daily at PM8:57',439,749,23,'#fff')
    c.strokeStyle='#b5c6de';c.lineWidth=1.4;c.beginPath();c.roundRect(592,719,156,44,22);c.stroke()
    text('予約不要',670,739,18,'#fff')
    text('No reservation required',670,754,12,'#fff')
  }
  return page
}
function lawnDisplay(scene,light,nav,batch,surface){
  const [x,z,a]=lawnPanel,g=new T.Group()
  g.name='芝上の大型表示・One World, One Planet.'
  g.position.set(x,nav.ground(x,z),z);g.rotation.y=-a
  const box=batch(g,surface),shade=contacts(g)
  box(0,.438,0,3.697,.876,3.697,0x18191e,0,0)
  for(const k of [-1,1])for(const n of [-1,0,1]){
    box(n*.925,.437,k*1.851,.014,.874,.009,0x434146,0,0)
    box(k*1.851,.437,n*.925,.009,.874,.014,0x434146,0,0)
  }
  box(0,.89,0,3.706,.028,3.706,0x282634,0,0)
  box(0,2.413,0,3.012,3.018,3.002,0x191921,0,0)
  box.add();shade(0,0,3.71,3.71,.57,0,.002,.35);shade.add()
  for(const front of [true,false]){
    const board=new T.Mesh(new T.PlaneGeometry(2.996,3.006),printedPanel(light,11,()=>lawnPage(front)))
    board.position.set(front?0:-1.51,2.413,front?-1.505:0)
    board.rotation.y=front?Math.PI:-Math.PI/2
    board.name=front?'芝上・問いかけ':'芝上・告知'
    g.add(board)
  }
  scene.add(g)
  return p=>{g.visible=(p.x-x)**2+(p.z-z)**2<162**2&&p.y<68}
}
// Hikari-33、34。別の位置から測った2基。遊具側の裏は灰色の板、通路側に保護者への掲示。
const playBoards=[[264.4743,-21.0072,1.18226],[280.2014,-23.6682,.86869]]
function atPlayBoard(x,z){
  if(x<263||x>282||z< -25||z> -20)return false
  for(const [X,Z,a] of playBoards){
    const u=x-X,v=z-Z,c=Math.cos(a),s=Math.sin(a)
    if(Math.hypot(Math.max(0,Math.abs(c*u+s*v)-.319),Math.max(0,Math.abs(c*v-s*u)-.29))<.19)return true
  }
  return false
}
function makePlayBoards(scene,light,nav,mobile){
  const root=new T.Group()
  root.name='光の広場・遊具前の保護者向け立札'
  const frame=light.material(5,null,[.088,.104,.134])
  const tank=light.material(5,null,[.79,.81,.84])
  const rear=light.material(5,null,[.17,.18,.21])
  const pages=mapPanelFocus(mobile)
  const cube=new T.BoxGeometry(),weight=new T.CapsuleGeometry(.071,.313,5,12)
  const face=new T.PlaneGeometry(.583,.814)
  const d=.276,h=1.042,angle=Math.atan2(d,h)
  for(const [x,z,a] of playBoards){
    const g=new T.Group()
    g.position.set(x,nav.ground(x,z),z);g.rotation.y=-a;root.add(g)
    const shade=contacts(g)
    function box(u,y,v,w,H,D,mat,tilt=0){
      const m=new T.Mesh(cube,mat)
      m.position.set(u,y,v);m.scale.set(w,H,D);m.rotation.x=tilt;g.add(m)
    }
    for(const sign of [-1,1]){
      for(const u of [-.3045,.3045]){
        box(u,h/2,sign*d/2,.027,Math.hypot(h,d),.026,frame,-sign*angle)
        shade(u,sign*d,.035,.035,.5,0,.003,.06)
      }
      for(const y of [.036,.215,h-.01])box(0,y,sign*d*(1-y/h),.609,.023,.026,frame)
      box(0,.625,sign*d*(1-.625/h),.583,.814,.006,rear,-sign*angle)
      const base=new T.Mesh(weight,tank)
      base.rotation.z=Math.PI/2;base.position.set(0,.071,sign*.124);g.add(base)
      box(0,.151,sign*.124,.13,.018,.028,tank)
      for(const u of [-.058,.058])box(u,.138,sign*.124,.016,.04,.028,tank)
      shade(0,sign*.124,.4,.13,.42,0,.003,.06)
    }
    const panel=new T.Mesh(face,light.material(10,new T.Texture(),[1,1,1]))
    panel.name=x<270?'保護者の方へ・西の立札':'保護者の方へ・東の立札'
    panel.material.side=T.FrontSide
    panel.rotation.x=-angle
    panel.position.set(0,.625,d*(1-.625/h)+.005);g.add(panel)
    pages.add(panel,guardianPage,1080)
    shade.add()
  }
  scene.add(root)
  return (p,on)=>{root.visible=on;pages.update(p,on)}
}
// 公式84-1/2。06OC95882Aで照合。奥の灯柱とは分離。
const groundPlazaSigns=[
  [-230.3653,-137.2803,1.86076,1.777,.911,2.374,.306],
  [-240.0205,-144.4096,2.08478,.959,.413,3.256,.278]
]
function groundPlazaHit(x,z){
  if(x< -242||x> -228||z< -146||z> -135)return false
  for(const [a,b,t,w,d] of groundPlazaSigns){
    const i=x-a,j=z-b,c=Math.cos(t),s=Math.sin(t)
    if(Math.hypot(Math.max(0,Math.abs(c*i+s*j)-w/2),Math.max(0,Math.abs(c*j-s*i)-d/2))<.19)return true
  }
  return false
}
function groundPlazaAt(scene,light,nav,batch,surface,mobile){
  const panels=mapPanelFocus(mobile)
  const g=new T.Group()
  g.name='大地の広場・地図と名称標'
  const put=batch(g,surface),ao=contacts(g)
  for(const [index,item] of groundPlazaSigns.entries()){
    const [x,z,a,w,d,h,base]=item,y=nav.ground(x,z)
    function box(height,u,v,b,t,l,color){
      const [X,Z]=place(item,u,v)
      put(X,y+height,Z,b,t,l,color,-a,0)
    }
    box(base/2,0,0,w-.094,base,d-.077,0x41434a)
    box((h+base)/2,0,0,w,h-base,d,0x32343b)
    box(h-.009,0,0,w+.008,.018,d+.006,0x262933)
    ao(x,z,w,d,.42,-a,y+.0015,.23)
    for(const k of [0,1,2,3]){
      const turn=k*Math.PI/2,len=(k%2?d:w)-.036,offset=(k%2?w:d)/2+.003
      const u=-Math.sin(turn)*offset,v=Math.cos(turn)*offset
      const id=index?(k===2?2:-1):(k===0?0:k===3?1:-1)
      const tex=id>=0?new T.Texture():null
      const face=new T.Mesh(new T.PlaneGeometry(len,h-base-.051),light.material(10,tex,tex?[.78,.81,.88]:[.76,.78,.83]))
      const [X,Z]=place(item,u,v)
      face.position.set(X,y+(base+h)/2,Z);face.rotation.y=-turn-a
      g.add(face)
      if(tex)panels.add(face,scale=>groundPlazaPage(nav,id,scale),id===2?1420:1024)
    }
  }
  put.add();ao.add();scene.add(g)
  return p=>{
    const r=(p.x+235)**2+(p.z+141)**2+p.y*p.y
    g.visible=r<126**2
    panels.update(p,g.visible)
  }
}
// 大屋根リング13番「表裏一体」。公式500-4/0の両列と制作紹介4枚から図案の位置を推定。
// 印刷のない部分では実在の柱の木目と陰影を残す。花・手・動物の細かな輪郭は近似。
function columnPrint13(){
  const leaf=document.createElement('canvas')
  leaf.width=1296;leaf.height=1792
  const c=pen2d(leaf)
  c.fillStyle=c.strokeStyle='rgb(68,55,48)'
  const ink=d=>c.fill(new Path2D(d),'evenodd')
  const dot=(x,y,a,b=a)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fill()}
  const place=(x,y,w,h,a,draw)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);draw();c.restore()
  }
  const cut=fn=>{c.save();c.globalCompositeOperation='destination-out';fn();c.restore()}
  const line=(d,w)=>{c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(d))}
  // 印刷面内の粒の集まりを輪郭に沿わせ、全面の木目に点を被せない。
  let seed=13534
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function grain(x,y,w,h,n){
    cut(()=>{
      c.beginPath()
      for(let i=0;i<n;i++){
        const u=random()*w-w*.5,v=(1-random()**2)*h
        const d=.45+random()*1.4
        c.moveTo(x+u+d,y+v)
        c.arc(x+u,y+v,d,0,2*Math.PI)
      }
      c.fill()
    })
  }
  function curl(x,y,r,a=0,k=1){
    place(x,y,r/36,r/36*k,a,()=>{
      ink('M34 -6C39 17 17 39 -3 35C-28 31 -42 7 -31 -16C-19 -39 10 -42 26 -22C34 -13 27 1 16 3C8 5 1 0 1 -8C-4 10 16 20 29 5Q35 1 34 -6Z')
      grain(0,-4,70,33,106)
    })
  }
  function rose(x,y,scale){
    place(x,y,scale,scale,0,()=>{
      for(let j=-2;j<=2;j++){
        place(0,0,1,1,j*.866,()=>{
          ink('M-33 -52 Q-26 -73 0 -85 Q25 -73 31 -51 Q18 -56 0 -46 Q-16 -58 -33 -52Z')
          grain(0,-75,67,25,55)
        })
      }
      for(let j=-2;j<=2;j++){
        place(0,0,1,1,j*.966,()=>{
          ink('M-36 -14 Q-52 -40 -30 -50 Q0 -67 36 -42 C39 -24 32 -12 17 -5 Q-9 -21 -36 -14Z')
          grain(0,-44,70,30,63)
        })
      }
      curl(0,-19,36,.95)
      ink('M-41 24 C-64 13 -82 15 -91 51 Q-57 50 -26 64 Q-43 45 -41 24Z M41 24 C64 13 82 15 91 51 Q57 50 26 64 Q43 45 41 24Z')
      ink('M0 82 C-11 67 -50 65 -38 30 C-30 5 -7 17 0 17 C9 17 30 5 38 30 C50 65 11 67 0 82Z')
      grain(0,22,182,49,390)
    })
  }
  function blossom(x,y,scale){
    place(x,y,scale,scale*.736,0,()=>{
      for(let i=0;i<14;i++){
        place(0,0,1,1,(i+.2)*Math.PI/7,()=>{
          ink('M-1 -29 C-21 -48 -25 -98 -1 -99 C25 -99 18 -48 -1 -29Z')
          grain(0,-77,37,47,84)
        })
      }
      curl(0,0,25,.2)
    })
  }
  function sphere(x,y,r){
    place(x,y,r/100,r/122,-.04,()=>{
      for(const [u,v,d,a]of [[-73,-19,31,-1],[-34,-54,30,-.6],[13,-54,35,.3],[64,-34,35,.6],[-68,32,34,3.5],[71,25,35,-2],[0,6,47,.1],[-21,57,41,3.22],[36,60,24,1.8]])curl(u,v,d*.86,a)
      grain(1,-88,190,160,395)
    })
  }
  function comet(x,y,r){
    place(x,y,r/22,r/22,0,()=>{
      dot(0,0,21)
      cut(()=>{dot(-4,5,8)})
      dot(-8,9,6);grain(0,5,37,20,40)
    })
  }
  function flower(left){
    line('M-164 305 C-119 91 27 244 179 207 Q356 168 263 37',10)
    ink('M-124 232 C-70 92 173 268 299 101 C233 234 77 209 -15 191 Q-91 187 -124 232Z')
    ink('M-88 206 C-33 100 144 227 233 150 Q231 177 185 187 Q7 152 -88 206Z')
    rose(105,92,1.073)
    sphere(108,293,1.12*100)
    ink('M-110 166 C-249 326 -39 408 124 375 C225 354 194 374 255 407 Q219 420 146 419 C-69 391 -192 363 -176 257 Q-159 183 -110 166Z')
    ink('M-16 352 C105 449 282 296 246 242 Q354 314 222 371 Q69 419 -16 352Z')
    curl(188,357,31,2)
    blossom(107,495,1.025)
    ink('M-67 635 C17 531 83 570 169 584 Q260 610 293 534 Q276 661 137 606 C41 557 4 619 -67 635Z')
    ink('M-73 663 Q15 528 227 628 Q124 597 73 630 Q-28 597 -73 663Z')
    grain(106,580,248,38,189)
    sphere(118,701,95)
    ink('M-137 593 C-125 824 108 824 238 744 Q227 780 152 814 C56 868 -124 815 -137 593Z')
    {
      comet(-89,100,20);if(left)comet(288,486,10)
      ink('M-98 215 C-118 160 -33 137 15 229 C-78 159 -79 224 -64 244 Q-93 236 -98 215Z')
      ink('M-176 501 Q-200 427 -162 365 Q-96 401 -132 470 Q-87 454 -60 410 C-72 463 -64 528 -180 580 Q-122 518 -116 478 Q-152 480 -176 501Z')
      ink('M-103 748 C-242 552 -14 520 -28 409 C45 519 -123 548 -103 748Z')
      ink('M-126 716 C-106 803 0 823 86 811 C32 799 17 759 -1 748 Q-23 728 -42 719 Q-75 683 -83 699 L-38 758 L-70 751 Q-126 680 -126 716Z')
      for(let i=0;i<3;i++)line('M'+(-116+10*i)+' '+(688-12*i)+' Q-58 785 4 793',6)
      ink('M-120 400 C-107 368 -83 350 -39 352 Q-53 373 -74 392 Q-101 387 -120 400Z')
    }
    if(!left){
      comet(264,213,21);comet(338,331,11)
      sphere(358,355,82)
      ink('M349 695 Q235 622 235 423 Q306 439 328 504 Q330 428 408 409 Q392 498 336 532 Q266 606 349 695Z')
      ink('M171 112 Q323 89 346 232 C343 92 288 21 199 36 Q285 34 294 129 C298 176 233 152 171 112Z')
    }
    line('M160 799 Q180 840 245 805',9)
    for(let i=0;i<8;i++)place(247,804,1,1,i*Math.PI/4,()=>ink('M-5 0 L0 -27 L6 0Z'))
  }
  function animals(left){
    // 群れの外側を回る尾、鳥、跳ぶ獣、下側の顔の位置は両面で異なる。
    if(!left)c.transform(-1,0,0,1,216,0)
    ink('M-42 24 C48 136 85 11 163 45 Q242 47 205 93 Q173 74 165 89 Q160 147 46 140 C-16 129 -41 77 -42 24Z')
    dot(185,64,6);cut(()=>dot(178,73,3))
    ink('M190 75 L249 87 L193 90Z M24 132 C7 154 27 185 78 177 L167 113Z')
    comet(-82,155,23);comet(294,248,15);comet(-133,460,34);comet(-59,623,21)
    ink('M-24 256 C-59 277 -74 248 -48 227 L-78 184 L-26 220 Q14 186 84 198 L36 219 Q78 288 149 235 Q193 190 230 199 Q238 250 209 294 L276 315 L297 355 Q240 358 180 314 Q115 388 -31 332 L20 302 Q-4 294 -24 256Z')
    cut(()=>dot(-18,237,4))
    ink('M-5 282 Q-93 310 -83 411 Q-53 356 39 332Z M190 218 C285 132 313 168 383 91 Q346 198 186 238Z')
    ink('M-91 346 Q-52 532 65 400 Q148 300 231 410 Q294 481 365 386 Q284 575 172 487 Q140 468 132 464 Q112 554 0 546 Q-90 538 -91 346Z')
    ink('M-85 400 Q-68 612 57 480 Q89 437 103 439 C63 604 -156 542 -85 400Z')
    curl(-13,428,38,-1);curl(264,388,27,-.2)
    ink('M15 723 Q-15 637 44 572 Q70 541 103 565 L142 531 Q160 565 147 584 C161 605 109 640 148 660 Q225 562 318 655 Q285 646 264 693 Q265 773 164 783 L199 709 Q166 761 75 709Z')
    cut(()=>{dot(91,596,4);dot(113,588,3)})
    ink('M-57 739 C-121 537 69 582 12 606 C-69 623 -90 778 107 814 Q95 844 66 849 C-7 859 -56 793 -57 739Z')
    ink('M-25 743 Q24 771 56 791 Q55 747 195 780 Q252 783 295 737 Q263 861 54 856 L-23 818 Q34 829 -25 743Z')
    cut(()=>line('M13 772 Q53 858 195 812',3.3))
    grain(87,94,213,62,238);grain(114,299,209,40,180)
    grain(82,465,374,62,224);grain(79,791,240,66,405)
    if(!left){
      curl(189,152,41,1);comet(341,571,15)
      ink('M212 63 C268 32 377 67 306 224 Q258 269 199 306 C330 271 366 234 363 142 Q335 30 212 63Z')
      ink('M172 702 Q321 576 370 733 Q353 631 201 766Z')
      comet(308,801,10)
    }
  }
  for(let i=0;i<4;i++){
    c.save()
    c.translate(i%2*648+216,Math.floor(i/2)*896+10)
    c.beginPath();c.rect(-212,0,640,870);c.clip()
    if(i<2)flower(!i);else animals(i===2)
    c.restore()
  }
  return leaf
}
function installColumnPrint(scene,light){
  const pts=[],uv=[],index=[]
  // 木の実断面から立面を作る。手前から花、動物、横断帯の先の花、動物。
  for(const [x,z,w,d,theta,side,pattern]of [[-281.578,-133.7765,0.42079,0.41989,-2.70935,1,0],[-278.896,-139.282,0.42041,0.42042,-2.66732,-1,1],[-284.84732,-135.28391,0.4197,0.42059,-2.70887,1,3],[-282.09801,-140.92751,0.42064,0.41975,-2.66676,-1,2],[-291.38689,-138.29795,0.42058,0.42083,-2.7104,1,1],[-288.50249,-144.2185,0.41953,0.41952,-2.66621,-1,0],[-294.65649,-139.8055,0.41971,0.4197,-2.70885,1,2],[-291.70451,-145.864,0.41974,0.42065,-2.66677,-1,2]]){
    const c=Math.cos(theta)*side,s=Math.sin(theta)*side
    const offset=.003
    const a=w/2+offset,b=d/2+offset
    const edges=[[-a,-b],[-a,b],[a,b],[a,-b]]
    for(let i=0;i<3;i++){
      const start=pts.length/3
      for(const [f,v]of [[0,0],[1,0],[1,1],[0,1]]){
        const [u,j]=edges[i+f]
        pts.push(x+u*c-j*s,v?(pattern>1?2.022:2.209):.273,z+u*s+j*c)
        uv.push((pattern%2*648+(i+f)*216+(i===0&&!f?2:i===2&&f?-2:0))/1296,
                1-(Math.floor(pattern/2)*896+(v?2:894))/1792)
      }
      index.push(start,start+1,start+2,start,start+2,start+3)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere()
  const ink=new T.Texture()
  ink.anisotropy=4
  const print=new T.Mesh(geo,light.material(11,ink,[1,1,1]))
  print.name='13番柱・表裏一体の花と動物'
  print.castShadow=false
  print.visible=false
  scene.add(print)
  return r=>{
    if(r<85**2&&!ink.image){
      ink.image=columnPrint13()
      fixedPrint(ink)
      ink.needsUpdate=true
    }else if(r>120**2&&ink.image){
      ink.dispose()
      ink.image=null
    }
    print.visible=!!ink.image&&r<85**2
  }
}

export function ringStreetBlocked(x,z){
  if(groundPlazaHit(x,z))return true
  if(atPlayBoard(x,z))return true
  if(westBoardsBlocked(x,z)||lawnHit(x,z))return true
  if(japanMapBlocked(x,z))return true
  if(discAt(x,z)||eastLanternAt(x,z)||entrySignsBlocked(x,z)||terminalBlocked(x,z))return true
  if(plazaLampBlocked(x,z)||waterBlocked(x,z)||chowaBlocked(x,z)||westGateBlocked(x,z)||southBlocked(x,z)||inochiFurnitureBlocked(x,z)||eastSignsBlocked(x,z)||eastLiftBlocked(x,z))return true
  if((x<297||x>312||z<75||z>85)&&(x<219||x>223||z<230||z>235))return false
  for(const [u,v,a,w,d] of fixed){
    const c=Math.cos(a),s=Math.sin(a),p=x-u,q=z-v
    const l=Math.max(0,Math.abs(p*c+q*s)-w*.5)
    const b=Math.max(0,Math.abs(q*c-p*s)-d*.5)
    if(l*l+b*b<.19*.19)return true
  }
  return (x-pipe[0])**2+(z-pipe[1])**2<.236**2
}

export function ringStreet(scene,light,nav,batch,mobile){
  let play
  const japaneseGuide=japanMap(scene,light)
  const markers=deckPosts(scene,light,nav.sky,batch)
  const waterside=waterShade(scene,light,nav,batch)
  const western=westGatePost(scene,light,nav,batch)
  const discs=discLampRow(scene,light,nav.park.ground)
  const sixes=sixLampRow(scene,light,nav.park.ground)
  const slots=slotPostRow(scene,light,nav.park.ground)
  const lanes=laneGate(scene,light,nav.park.ground)
  const gear=stageGear(scene,light,nav.park.ground)
  const mast=mastRow(scene,light,nav.park.ground)
  const speaker=speakerPoleRow(scene,light,nav.park.ground)
  const cells=cellTowerRow(scene,light,nav.park.ground)
  const lows=lowSpeakerRow(scene,light,nav.park.ground),odds=plazaOdds(scene,light,nav.park.ground),village=villageKit(scene,light,nav.park.ground),turbines=ringMast(scene,light,nav.park.ground)
  const arenaKit=fieldKit(scene,light,nav.park.ground),aed=aedBoxes(scene,light,nav.park.ground),shore=shoreCabinet(scene,light,nav.park.ground)
  const covers=groundLids(scene,light,nav.park.ground,[...lidSpots,...grooves,...tapes])
  const dustbins=bins(scene,light)
  const sorting=sortBins(scene,light)
  const drinking=fountains(scene,light)
  const future=futureVendor(scene,light)
  const sideTap=tapSides(scene,light)
  const cabinets=ringCabinets(scene,light)
  const goldTap=goldFountains(scene,light)
  const wide=wideTap(scene,light)
  const signs=pavementSigns(scene,light,nav)
  const besideMaps=ringMaps(scene,light,nav,mobile)
  const westLids=westPaving(scene,light,nav)
  const chowa=chowaFittings(scene,light,nav,batch)
  const drain=ringDrains(scene,light)
  const southern=southStreet(scene,light,nav,batch)
  const eastPlaza=eastSigns(scene,light,nav,batch)
  const entrance=entrySigns(scene,light,nav,batch,mobile)
  const screen=terminal(scene,light,batch,mobile)
  const park=inochiFurniture(scene,light,nav,batch)
  const group=new T.Group()
  group.name='大屋根リング・66番の地図と67番の設備'
  scene.add(group)
  const surface=light.material(5,null,[1,1,1])
  let showWest,showLawn,sign02,groundSigns,painting13
  const bar=batch(group,surface),round=batch(group,surface,new T.CylinderGeometry(.5,.5,1,36))
  const shade=contacts(group)
  function frame(base){
    const [x,z,a,w,d]=base
    const put=(u,y,v,l,h,b,t,k=0,p=bar)=>{
      const [qx,qz]=place(base,u,v)
      p(qx,y,qz,l,h,b,t,-a,k)
    }
    shade(x,z,w,d,.42,-a,.0015,.23)
    return put
  }

  // 暗色の角枠と引っ込んだ台座。地図面は周方向、矢印の面は径方向。
  const edge=0x22242b
  const sign=frame(board)
  sign(0,.148,0,.822,.296,.822,0x292b32)
  sign(0,.303,0,.913,.014,.913,0x191a22)
  sign(0,1.33,0,.916,2.04,.916,edge)
  sign(0,2.362,0,.928,.024,.928,0x2a2a2e)
  const paper=printedPanel(light,5,()=>directory())
  paper.fragmentShader=paper.fragmentShader.replace('vec3 base=tint*col;','vec3 base=texture2D(tex,U).rgb;')
  paper.fragmentShader=paper.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P)',`
    result=mix(result,max(result,base*.718),.61*(1.-power));
    gl_FragColor=vec4(clamp(haze(result,P)`)
  const panels=new T.BufferGeometry(),pts=[],uv=[],faces=[]
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),start=pts.length/3
    for(const [u,y] of [[0,0],[1,0],[1,1],[0,1]]){
      const x=(u-.5)*.887
      pts.push(c*x-.459*s,.326+2.009*y,s*x+.459*c)
      uv.push(.25*k+.001+.248*u,.002+.996*y)
    }
    faces.push(start,start+1,start+2,start,start+2,start+3)
  }
  panels.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  panels.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  panels.setIndex(faces)
  panels.computeVertexNormals()
  const sheet=new T.Mesh(panels,paper)
  sheet.position.set(board[0],0,board[1]);sheet.rotation.y=-board[2]
  sheet.name='周辺地図と誘導面'
  group.add(sheet)

  // 77番柱。両端に地図、長辺の片面に縦長地図と左右の案内。
  const panels77=mapPanelFocus(mobile)
  const group77=new T.Group()
  group77.name='77番柱横の案内地図'
  scene.add(group77)
  // 515-3/4と516-2。柱側の小さい2枚と線状面沿いの丸い2枚は同じ舗装高さ。
  {
    const pts=[],normals=[],colors=[],indices=[]
    function vertex(x,z,hex){
      pts.push(x,0,z)
      normals.push(0,1,0)
      colors.push(hex>>16,(hex>>8)&255,hex&255)
      return pts.length/3-1
    }
    function cover(x,z,r,rim,tone,n){
      const mid=vertex(x,z,tone)
      for(let j=0;j<n;j++){
        const t=j*(2*Math.PI/n),c=Math.cos(t),s=-Math.sin(t)
        const k=vertex(x+c*(r-rim),z+s*(r-rim),tone)
        vertex(x+c*(r-rim),z+s*(r-rim),0x212329)
        vertex(x+c*r,z+s*r,0x54535b)
        const l=mid+1+3*((j+1)%n)
        indices.push(mid,k,l,k+1,k+2,l+1,l+1,k+2,l+2)
      }
    }
    cover(224.865,228.675,.319,.012,0x817b83,72)
    cover(226.308,231.658,.320,.014,0x635860,72)
    cover(227.453,228.987,.093,.009,0x86868c,32)
    const i=pts.length/3
    for(const [a,b] of [[-.114,-.143],[-.114,.143],[.114,.143],[.114,-.143]]){
      vertex(227.763+.716*a+.698*b,228.738-.698*a+.716*b,0x77696b)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    const mat=light.material(5,null,[1,1,1],true)
    mat.polygonOffset=true
    mat.polygonOffsetFactor=-1
    mat.polygonOffsetUnits=-1
    mat.fragmentShader=mat.fragmentShader.replace('if((kind==9||kind==10)&&dist<31.){',`
  // 515から見ると内周側の空が映る。昇降機側へ戻る反射と屋根で隠れる方向を除く。
  vec2 here=P.xz-vec2(226.308,231.658);
  float q=dot(here,vec2(.087,.9962))/.0248;
  float ridge=cos(6.2831853*q)*(1.-smoothstep(.24,.65,fwidth(q)));
  if(length(here)<.306)result*=1.+.138*ridge;
  if(P.x<226.7){
    vec3 reflected=reflect(-view,n);
    float span=12./max(.14,reflected.y);
    float openRing=1.-smoothstep(300.,309.,length(P.xz+reflected.xz*span));
    float fresnel=.091+.89*pow(1.-clamp(reflected.y,0.,1.),2.);
    result=mix(result,atmosphere(reflected),openRing*fresnel*(1.-after));
  }
  if((kind==9||kind==10)&&dist<31.){`)
    const lids77=new T.Mesh(geo,mat)
    lids77.name='77番柱・昇降機前の地面の4枚'
    group77.add(lids77)
  }
  const bar77=batch(group77,surface)
  const shade77=contacts(group77)
  shade77(board77[0],board77[1],board77[3],board77[4],.42,-board77[2],.0015,.23)
  const at77=(u,y,v,w,h,d,t)=>{
    const [x,z]=place(board77,u,v)
    bar77(x,y,z,w,h,d,t,-board77[2],0)
  }
  at77(0,.148,0,1.606,.296,.806,0x35394e)
  at77(0,.303,0,1.699,.014,.899,edge)
  at77(0,1.33,0,1.70,2.04,.90,edge)
  at77(0,2.362,0,1.712,.024,.91,edge)
  bar77.add();shade77.add()
  for(const [side,u,v,yaw,w] of [[1,-.852,0,-Math.PI/2,.875],[-1,.852,0,Math.PI/2,.875],[0,0,-.452,Math.PI,1.675]]){
    const face77=new T.Mesh(new T.PlaneGeometry(w,2.012),light.material(10,new T.Texture(),[1,1,1]))
    const [x,z]=place(board77,u,v)
    face77.position.set(x,1.33,z)
    face77.rotation.y=yaw-board77[2]
    face77.name='77番柱・地図と側面'
    group77.add(face77)
    panels77.add(face77,scale=>mapAt77(side,nav.park,scale))
  }

  // 67番の側管付筐体。扉、金属の端、赤い丸窓、上と下の通気口。
  const grey=0x73797d,metal=0xa6a6a2
  const shell=frame(panel)
  shell(0,.041,0,.866,.082,.276,0xa4a29c)
  shell(0,.819,0,.841,1.474,.238,0x56595b)
  shell(0,1.565,0,.854,.018,.264,0x808284)
  shell(0,.668,.124,.831,1.155,.022,grey)
  shell(0,1.403,.124,.831,.292,.022,0x73797d)
  shell(-.351,.644,.142,.021,.115,.016,0xcbc9bf)
  for(let i=0;i<6;i++){
    const y=1.46-.021*i
    shell(.253,y,.136,.091,.010,.005,0x393a3b)
    shell(.253,y+.007,.140,.092,.008,.011,0x949798,-.32)
  }
  for(const x of [-.205,.205])for(let j=0;j<3;j++){
    const y=.194+j*.021
    shell(x,y,.136,.064,.008,.005,0x494a4a)
    shell(x,y+.007,.139,.065,.006,.009,0x858685,-.32)
  }
  shell(0,1.406,.140,.148,.01,.148,0x743d44,Math.PI*.5,round)
  shell(0,1.406,.152,.126,.016,.126,0xc12038,Math.PI*.5,round)
  shell(0,1.406,.162,.079,.006,.079,0x9c192c,Math.PI*.5,round)
  shell(.502,.369,0,.074,.738,.074,metal,0,round)
  for(const [y,h] of [[.069,.138],[.155,.028],[.689,.029]])shell(.502,y,0,.09,h,.09,0x888881,0,round)
  const elbow=new T.TorusGeometry(.08,.037,10,16,Math.PI*.5)
  const bend=new T.Mesh(elbow,light.material(5,null,[.58,.58,.55]))
  const [ex,ez]=place(panel,.422,0)
  bend.position.set(ex,.738,ez);bend.rotation.y=-panel[2]
  group.add(bend)
  shade(...pipe,.084,.084,.5,0,.0015,.1)

  // 66番の柱の反対側。外枠と灰色の面、白い小片が見える。67番の配管は増やさない。
  const plain=frame(box)
  plain(0,.041,0,.562,.082,.263,0x9e9e98)
  plain(0,.783,0,.551,1.402,.248,0x666a6f)
  plain(0,1.492,0,.566,.016,.264,0x838588)
  plain(0,.602,.126,.539,1.016,.01,0x71767b)
  plain(0,1.282,.126,.539,.319,.01,0x72777a)
  plain(0,1.385,.132,.088,.033,.006,0xd2d1cc)

  // 近景で見える枠、溝と開口。明るい蓋・暗い蓋を別々に照合。
  for(const [i,[x,z,d,tone]] of lids.entries()){
    const w=i===0?.015:.009
    round(x,.001,z,d,.002,d,0x514f50)
    round(x,.0023,z,d-.005,.0006,d-.005,tone)
    round(x,.0028,z,d-2*w,.0004,d-2*w,0x28282c)
    round(x,.00325,z,d-2*w-.009,.0005,d-2*w-.009,tone)
    if(i===1||i===3){
      for(const [j,q] of [.72,.53,.33].entries()){
        const y=.00365+.0006*j
        round(x,y,z,q*d,.0003,q*d,0x393b41)
        round(x,y+.0003,z,q*d-.009,.0003,q*d-.009,tone)
      }
    }
    if(i===1||i===3||i===5||i===6||i===7){
      round(x+.385*d,.0041,z+.102*d,.021,.0014,.021,0x262429)
    }
  }
  const casing=bar.add(),parts=round.add()
  casing.name='台座・角枠・設備箱'
  parts.name='丸蓋・丸窓・側管'
  shade.add()
  return p=>{
    discs(p)
    sixes(p)
    slots(p)
    lanes(p)
    gear(p)
    mast(p)
    speaker(p)
    cells(p)
    lows(p);odds(p);village(p);turbines(p)
    arenaKit(p);aed(p);shore(p)
    covers(p)
    dustbins(p)
    sorting(p)
    drinking(p)
    future(p)
    sideTap(p)
    cabinets(p)
    goldTap(p);wide(p)
    const dist13=(p.x+286.5)**2+(p.z+139)**2+p.y*p.y
    if(!painting13&&dist13<85**2)painting13=installColumnPrint(scene,light)
    painting13?.(dist13)
    if(!showWest&&(p.x+337)**2+(p.z+36)**2<128**2&&p.y<65)showWest=westBoardsAt(scene,light,batch,surface)
    if(!showLawn&&(p.x+297.956)**2+(p.z+35.083)**2<162**2&&p.y<68)showLawn=lawnDisplay(scene,light,nav,batch,surface)
    const near02=(p.x-pillar02[0])**2+(p.z-pillar02[1])**2<134**2&&p.y<65
    besideMaps(p)
    if(!sign02&&near02)sign02=map02At(scene,light,nav,batch,surface,mobile)
    if(sign02)sign02(p,near02)
    if(!groundSigns&&(p.x+235)**2+(p.z+141)**2+p.y*p.y<126**2)groundSigns=groundPlazaAt(scene,light,nav,batch,surface,mobile)
    if(groundSigns)groundSigns(p)
    showWest?.(p)
    showLawn?.(p)
    const closePlay=(p.x-272.34)**2+(p.z+22.34)**2<68**2&&p.y<32
    if(!play&&closePlay)play=makePlayBoards(scene,light,nav,mobile)
    if(play)play(p,closePlay)
    japaneseGuide(p)
    park(p)
    eastPlaza(p)
    entrance(p)
    screen(p)
    markers(p)
    drain(p)
    waterside(p)
    signs(p)
    westLids(p)
    chowa(p)
    western(p)
    southern(p)
    const d=(p.x-305)**2+(p.z-80)**2
    group.visible=d<148**2&&p.y<65
    sheet.visible=d<88**2
    group77.visible=(p.x-board77[0])**2+(p.z-board77[1])**2<148**2&&p.y<65
    panels77.update(p,group77.visible)
  }
}
