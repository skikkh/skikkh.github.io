import {eastPlazaPosts,plazaPostBlocked,rangePrint} from './east-plaza-posts.js'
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
// East-005〜007。資料90・91の移動式サイン。北の一対は会期写真の配置を採用。
const northCarts=[[503.254,-172.122],[503.519,-173.027],[522.54,-158.347]]
const northCartAngle=.682645
function northCartBlocked(x,z){
 if(x<502||x>524||z< -175||z> -157)return false
 const c=Math.cos(northCartAngle),s=Math.sin(northCartAngle)
 for(const [X,Z] of northCarts){
  const i=x-X,j=z-Z
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.36),Math.max(0,Math.abs(j*c-i*s)-.43))<.19)return true
 }
 return false
}
function makeNorthCarts(scene,light,batch){
 const g=new T.Group()
 g.name='東ゲート北・柱際の移動式掲示'
 const mat=light.material(5,null,[1,1,1]),make=batch(g,mat),shade=contacts(g)
 const wheels=new T.InstancedMesh(new T.CylinderGeometry(.045,.045,.046,12),mat,12)
 const bags=new T.InstancedMesh(new T.SphereGeometry(1,14,8),mat,6)
 const a=northCartAngle,c=Math.cos(a),s=Math.sin(a),pose=new T.Object3D()
 const steel=0x565966,frame=0x828693
 let wi=0,bi=0
 for(const [index,[x,z]] of northCarts.entries()){
  const point=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
  const box=(u,y,v,w,h,d,k)=>make(...point(u,y,v),w,h,d,k,-a)
  for(const u of [-.295,.295])for(const v of [-.354,.354]){
   pose.position.set(...point(u,.045,v));pose.rotation.set(0,-a,Math.PI/2,'YXZ')
   pose.scale.setScalar(1);pose.updateMatrix()
   wheels.setMatrixAt(wi,pose.matrix);wheels.setColorAt(wi++,new T.Color(0x171822))
   box(u,.096,v,.05,.048,.05,frame)
   const [X,,Z]=point(u,0,v);shade(X,Z,.072,.09,.53,-a,.003,.052)
  }
  box(0,.125,0,.72,.06,.86,steel)
  box(0,1.055,0,.06,1.8,.06,frame)
  for(const k of [-1,1])box(0,1.127,.048*k,.6,1.8,.032,frame)
  for(const y of [.32,.65,.99,1.30,1.61,1.92])box(0,y,0,.574,.027,.065,steel)
  for(const v of [-.232,.232]){
   pose.position.set(...point(0,.227,v));pose.rotation.set(0,-a,0,'YXZ')
   pose.scale.set(.289,.072,.165);pose.updateMatrix()
   bags.setMatrixAt(bi,pose.matrix);bags.setColorAt(bi++,new T.Color(index===2?0xcd5736:0xb61e35))
  }
  box(0,1.127,.065,.55,1.75,.004,steel)
  // 一対の奥は裏面。文字や図記号を推測しない。
  if(index===0){
   box(0,1.665,.069,.282,.468,.004,0xe6e6eb)
   box(0,1.662,.073,.075,.248,.004,0x995663)
   box(0,1.333,.069,.328,.131,.004,0xc9cbd3)
   box(0,.906,.069,.435,.491,.004,0x767d8d)
  }else if(index===2){
   box(0,1.45,.069,.501,1.027,.004,0xdee6eb)
   box(0,1.676,.073,.501,.045,.004,0x566373)
   box(0,1.299,.073,.501,.321,.004,0x64afdb)
   box(0,1.005,.073,.501,.132,.004,0xc35a64)
   box(0,.591,.069,.505,.196,.004,0x93979f)
  }
 }
 make.add();shade.add();g.add(wheels,bags);scene.add(g)
 return g
}
// RL-out43、06OC95881A。独立したガラス面。画面の内容と点灯時刻は未確認。
const oceanPanel=[-265.668,-214.146,-.868]
function oceanPanelBlocked(x,z){
 const [X,Z,a]=oceanPanel,i=x-X,j=z-Z
 if(Math.abs(i)>1||Math.abs(j)>1)return false
 const c=Math.cos(a),s=Math.sin(a)
 return Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.663),Math.max(0,Math.abs(j*c-i*s)-.155))<.19
}
function makeOceanPanel(scene,light,batch,mobile){
 const [x,z,a]=oceanPanel,c=Math.cos(a),s=Math.sin(a)
 const g=new T.Group()
 g.name='青いドーム入口橋の脇・白い縦型表示器'
 const make=batch(g,light.material(5,null,[1.08,1.08,1.08]))
 const p=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
 const box=(u,y,v,w,h,d,k)=>make(...p(u,y,v),w,h,d,k,-a)
 box(0,.048,0,1.326,.096,.31,0xb3b4b3)
 box(0,.148,0,1.294,.104,.205,0xd9dcdf)
 box(0,.201,0,1.297,.006,.207,0x77787e)
 box(0,1.345,0,1.306,2.28,.206,0xe7e7e9)
 box(0,1.435,.106,1.035,1.784,.009,0x39363b)
 box(.653,1.329,0,.006,.156,.049,0xa3a5aa)
 box(.655,1.329,.012,.006,.135,.016,0x747680)
 box(0,2.405,.105,.035,.023,.006,0x474853)
 for(const i of [-1,1])box(i*.46,.365,.105,.055,.021,.006,0xb4b4bc)
 make.add()
 pane(scene,g,light,p(0,1.435,.112),a,1.012,1.76,mobile)
 g.children[g.children.length-1].name='橋脇の縦型・保護ガラス'
 scene.add(g)
 return g
}
// East-052、会期点群06OC95892C。淡青色の一場面のみ。時刻や番組は不明。
const east052=[[327.904,-164.939,-.69257],[314.762,-156.817,-.2042]]
// East-052。両端の表示器と柱を基準に145-4の接地位置を逆投影。前脚から奥へ0.32m。
const tentBoard=[321.815,-159.974,-.8561]
function eastFace(root,light,w,h,at,a,tilt,name,paint){
 const tex=new T.Texture(),screen=paint===blue052
 const mat=light.material(screen?11:10,tex,screen?[1.06,1.03,1.03]:[1.55,1.54,1.62])
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 mesh.name=name
 mesh.position.set(...at)
 mesh.rotation.set(tilt,-a,0,'YXZ')
 mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
  if(m!==mat||tex.image)return
  const page=document.createElement('canvas')
  page.width=screen?64:paint===plazaDirections?368:432
  page.height=screen?120:Math.round(page.width*h/w)
  const pen=page.getContext('2d')
  paint(pen,page.width,page.height,a)
  tex.image=page;tex.anisotropy=4
  fixedPrint(tex);tex.needsUpdate=true
 }
 root.add(mesh)
}
// 145-0と145-4、画像中の明度分布のみ。映像の切替と点灯時刻は不明。
function blue052(c,w,h,a){
 const front=a<-.5
 const band=c.createLinearGradient(0,0,0,h)
 for(const [t,color] of (front?[[0,'#84cefe'],[.5,'#89d1fe'],[1,'#99d9fe']]:
  [[0,'#90a6d5'],[.42,'#699dd7'],[.62,'#71a3df'],[1,'#6e98cc']]))band.addColorStop(t,color)
 c.fillStyle=band;c.fillRect(0,0,w,h)
 if(front){
  c.save();c.scale(1,2.8)
  const g=c.createRadialGradient(34,30,0,34,30,21)
  g.addColorStop(0,'#65baf689');g.addColorStop(1,'#65baf600')
  c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()
 }
}
function tentNotice(group,light,make,shadow){
 const [x,z,a]=tentBoard,c=Math.cos(a),s=Math.sin(a)
 const pos=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
 const frame=0xededef
 for(const k of [-1,1]){
  for(const side of [-1,1]){
   const start=pos(k*.448,.014,side*.32)
   make.bar(new T.Vector3(...start),new T.Vector3(...pos(k*.448,1.55,0)),.029,frame,.033)
   shadow(start[0],start[2],.065,.052,.44,-a,.002,.085)
  }
  make(...pos(0,.299,k*.258),.91,.035,.036,frame,-a)
 }
 make(...pos(0,1.552,0),.93,.034,.042,frame,-a)
 make(...pos(0,.073,.23),.525,.146,.336,0x1c1c22,-a)
 shadow(x,z,.914,.69,.4,-a,.003,.125)
 const tilt=-Math.atan(.32/1.536)
 make(...pos(0,.928,.13),.871,1.256,.021,0xe2e3ec,-a,tilt)
 eastFace(group,light,.866,1.251,pos(0,.931,.144),a,tilt,'テント横の立札',(c,w,h)=>{
  // East-052 145-4。赤い題字2群と下の見出し、色枠3段と左右の小図。
  c.scale(w/144,h/204)
  c.fillStyle='#fcfbfa';c.fillRect(0,0,144,204)
  c.strokeStyle='#bcbfc9';c.lineWidth=.85;c.strokeRect(1.1,1.1,141.8,201.8)
  const red='#c74763',blue='#3767a9'
  function panel(x,y,b,l,col,bg){
   c.fillStyle=bg;c.fillRect(x,y,b,l)
   c.fillStyle=col;c.fillRect(x,y,b,7.9)
  }
  c.fillStyle=red;c.beginPath();c.roundRect(43,58,61,8.7,3.8);c.fill()
  panel(13,70,87,39,blue,'#d7eafc')
  panel(55,112,81,40,red,'#f5e3e9')
  panel(11,153,87,40,blue,'#d7eafc')
  c.fillStyle='#fafcff';c.fillRect(77,134,36,14)
  c.fillStyle='#505570';c.fillRect(77,133.5,36,1.5)
  c.strokeStyle='#506895';c.lineWidth=.95;c.strokeRect(109,50,14,17)
  eastStrokes(c,14,10,23,4,18,3,'0000lg1llmGF0llllk','#303f66',0.77)
  eastStrokes(c,22,19,19,14,15,11,'004005lFg06_.g0m_.g0m_.llq_.mGq_WlGmLWlq6LWgl5LWg01GF00','#bb305f',0.77)
  eastStrokes(c,42,14,32,14,26,11,'000005lk00000mGGA05lGlGL.A1GGWmL_WgmGLVqL_FhqG_BG_.B5GH.lH_.AmGLVl__.xqG_BnWHGlGH.BGllhlGGFlk000','#bb305f',0.77)
  eastStrokes(c,84,9,35,13,28,10,'000000005g000001llk0000llGGF0001qGGGlg15qH_GBlk5GL_WFllG1H_.GllGLwmGllmG__U5llmG_.GF005G__Vll0','#303f66',0.58)
  eastStrokes(c,36,30,71,15,58,12,'0lk0000000000000000000000000000l00000000000000000lmk000000000015lllllqF0001llg0lllGGGmKBm.A5llGGEllFlGGGFHVm_.lFm__W5mGlllGGmGlL_BGGL_WwmGB00qGBqlL_WqGGGGE5GFg06GFmBr_.BGmGGG1qGk06GKCFlL_FlllllgmGB1lKHBFlmGFl000005GBglGBBl01lg000000','#303f66',0.58)
  eastStrokes(c,107,25,18,17,14,13,'0rV000LA001LA006.g007V5g0vBq11.mGBnVqGBvBqGlKlGFmFmGBmkllgl00','#bb305f',0.77)
  eastStrokes(c,30,49,10,8,8,6,'0000005l1HY6_ML_','#bb305f',0.77)
  eastStrokes(c,41,47,63,9,51,7,'llll00000000000001lk00000005001gg10000000000100000000000000000000000Vlk00000000000000Zllg05001k00405l0.llg10000500lg5lg','#303f66',0.58)
  eastStrokes(c,110,51,13,15,10,12,'00005lkqGGb.Gy_GEL_Xa_HxGGEl1lag4iBlkGCl','#303f66',0.77)
  eastStrokes(c,16,80,78,10,63,8,'lGGGGGGGGGGGGL_______01llllllllllllllllllG0000000000000000000000000000000000000000000000000000k1ll0001lg001llll0005llllg001lg005llll000ll5llg000l000lllllg00000000000000','#303f66',0.58)
  eastStrokes(c,17,91,78,14,63,11,'llqGFlg00000000000000llqGFlg00000000000000llqGFlg000000000000l05lqGGlg0k0005lg0lqGGk5lqGGlk1lllllllllGGGAllqGGBl1k5lllllllGGGB5lqGGBg005lllllllllqk5lqGGFg0055llkllllllk5lGGGFg00005k0001lllk5lGGGFg000000001llllk5lqGGFg000000h1lllllk','#303f66',0.58)
  eastStrokes(c,103,76,28,16,22,12,'000000g000000k000005lk00005mB00005lGA0000lrV000006.g00001LA0lg00rV1HWg0m.hL_V05mlr__k040','#303f66',0.77)
  eastStrokes(c,104,93,26,14,21,11,'plqA000k01k000g0000ll00001ll000000l1ll0000mH.g005r__A01lL__V05mGGGF005mGGk000','#303f66',0.77)
  eastStrokes(c,17,115,28,20,22,16,'00001lg000005k00000ll00001lGk0001GGB0001qGFg0005lll00lhlllk1mBhlml0q.BllBgr_Vlllk6_.llll1GGllllglllmBmElllmFmLllklGmLM','#303f66',0.77)
  eastStrokes(c,17,136,30,14,24,11,'lmGG.G_F5m__WCGl0m_WBlll0lGBg05l0lpg005l0ll0051l0lk00lgl0lg01qgq0lkg1GhK0llk1KhL0llk1.hK','#303f66',0.77)
  eastStrokes(c,61,122,67,8,54,6,'GGGGGGFlqGGH_H_X_X0000140000llhl005g0001llk0000000000000lmGGll00llllll0000lmGGBlllllllllg00005llllllllllllg0','#303f66',0.58)
  eastStrokes(c,73,136,8,9,6,7,'0b0706060q1q1r','#303f66',0.77)
  eastStrokes(c,110,136,8,9,6,7,'_AKwlg001k5k6k','#303f66',0.77)
  eastStrokes(c,15,164,77,9,63,7,'Bq______GGGGGGL____.L00lg0llllllllllllllll00000g5lllg1k00000000000lllllllllllg000000001llllllllllllg1k000000lllllllll50lk5k000000000000000000000000','#303f66',0.58)
  eastStrokes(c,18,176,74,12,60,9,'00000006____Vg00000000000006____V000000000000001GlmFk000000001ll0000lllk0000000001ll000005lg0000000005lll00055lll000000005lllk005llll040000005lllk005lk5lllllg0005llhllllllllllk0000','#303f66',0.58)
  eastStrokes(c,99,162,14,28,11,22,'g001000400001mk0rWg1LF06Fg0lg00g00000lll5qHBq_.BLL.nWHFrWKBLWGm_WGqLWFlHWBlqGl1Gk','#303f66',0.77)
  eastStrokes(c,120,159,14,33,11,26,'000000001pg0q.g1rV05qk0ll005g05lk1llk6GGxr__5L_YmL_MmL.06LE0r.g5LF1qGkmGGxHGG6.LUrC_xJrZ6ArQqgGg','#303f66',0.77)
  eastStrokes(c,45,59,55,6,36,5,'______WL____.GGGGGGGGGGGVl5lg05l05llw05k00000000w0lk00000000','#fff',0.79)
  eastStrokes(c,15,71,80,6,53,5,'________GGX____WGHGGGGGGGGGGGGGGGGGKlllllllllllllllllBk00001lllllg00002l000000llllk000000','#fff',0.79)
  eastStrokes(c,57,113,76,6,50,5,'_GWGGL___________BlllllqGGGGGGGGGF000001mFlGGBllllw000001lllqFg000l0000005lllll00000','#fff',0.79)
  eastStrokes(c,13,154,80,6,53,5,'______.H__GGGGGGGHWGGGGGBGGGGGGGGGGGllll5llllllllllllBk00005llllll00002l00000lmGlllg00000','#fff',0.79)
 })
}
// 案内欄ごとの文字と細い印の濃淡。用紙・外枠・色帯と分けて描く。
function eastStrokes(c,x,y,w,h,n,m,source,col,opacity){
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
function plazaDirections(c,w,h){
 // East-050 143-4。直進、左折、右折の3段。丸・帯は会場の色別、番号は原画線。
 c.scale(w/92,h/297)
 c.fillStyle='#faf9f6';c.fillRect(0,0,92,297)
 c.strokeStyle='#dbdbdc';c.lineWidth=.21
 for(const y of [82.8,182.6]){
  c.beginPath();c.moveTo(4.8,y);c.lineTo(87.2,y);c.stroke()
 }
 const inks={F:'#d6b73c',X:'#995487',S:'#de775a',W:'#36689b',C:'#259ad2',E:'#d34057',P:'#349364'}
 function badge(x,y,k,b=14.4){
  c.fillStyle=inks[k];c.beginPath();c.roundRect(x,y,b,14.4,7.2);c.fill()
  c.fillStyle='#fff';c.font='bold 9px Arial,sans-serif';c.textAlign='center'
  c.fillText(k,x+(b>15?6.6:7.2),y+10.48)
 }
 function bend(x,y,dx){
  c.beginPath()
  if(dx===0){
   c.moveTo(x,y+12);c.lineTo(x,y);c.moveTo(x-4.5,y+4.5);c.lineTo(x,y);c.lineTo(x+4.5,y+4.5)
  }else{
   c.moveTo(x-10.5*dx,y+9);c.lineTo(x-10.5*dx,y);c.lineTo(x,y)
   c.moveTo(x-4.6*dx,y-4.6);c.lineTo(x,y);c.lineTo(x-4.6*dx,y+4.6)
  }
  c.strokeStyle='#353841';c.lineWidth=1.8;c.lineJoin='round';c.stroke()
 }
 bend(14.7,8.9,0);bend(8.6,94.9,-1);bend(83.2,193.6,1)
 badge(7.7,25.6,'F');badge(25.1,25.6,'P',30.8)
 badge(7.7,107.6,'X');badge(25.1,107.6,'S')
 badge(7.7,125.6,'E',30.8);badge(42,125.6,'P',30.8)
 badge(34.7,207.4,'F');badge(52.2,207.4,'W');badge(69.7,207.4,'C')
 badge(23.8,224.8,'P',23.5);badge(50.5,224.8,'E',33.6)
 eastStrokes(c,35,29,19,8,19,8,'000000lkg0013hlg5llRGFlGFpG.FGLBGLWG_.lr_GH_B5GFqLY','#fff',0.92)
 eastStrokes(c,18,129,18,7,18,7,'k00001ll0000lFllllmGGBlln_.GGGn_.GGGn_WGGG','#fff',0.92)
 eastStrokes(c,52,129,19,7,19,7,'g00000k0005lmkllllBBmllq_pmGBmLVqGBlLZlqllr.g','#fff',0.92)
 eastStrokes(c,34,228,11,7,11,7,'0002lqCGG_LGH_ZlL_Nm_X1rWE','#fff',0.92)
 eastStrokes(c,61,228,20,7,20,7,'g00000mg00001ulg00llVllGFGHBmGGL_.mG_LX_Vm_WGHY','#fff',0.92)
 eastStrokes(c,8,47,35,8,35,8,'1l0000000000qB0000000006.B01ll00000L_A0lll00002_Kg1hk000006_Vgll000000q_A0ll000000qV0000000000','#33364a',0.65)
 eastStrokes(c,8,57,42,8,42,8,'1k000000lg00005qAmlghlqB0000qGBr.llCGVg400r.BH.lmGH.klg0r.BmFlqBlllllgL.Bllllllllkg0qGAlllllllllg06qgllllllllk00','#33364a',0.65)
 eastStrokes(c,8,68,44,9,44,9,'5k1klg000000000lmFqll01lllhk05lqBlllllllllll5lGlmlBlllllllklGGFllllllllglhlGGA000llll00l5llp00000000000lllk00000000000l0000000000000','#33364a',0.65)
 eastStrokes(c,23,94,40,10,40,10,'w00000000000090g0lg5lk00002g505llllk0000A1llllGGFg000d1llllGGGk0003lllllmGGB0000VlllllmGFhlllulllllllqkllpnlllllllllmGFlllk1lllllllllg','#33364a',0.65)
 eastStrokes(c,8,145,36,9,36,9,'0g00000000005l00000g00005Fg000000000v_A0lg045l00L_Vglg045l00L_Vglg5lll00L_Fllg000000L_Fllk000000qGB1lg000000','#33364a',0.65)
 eastStrokes(c,8,156,36,9,36,9,'0000000000005l0000000000qGk005lhk000r_B01lllg000v_F50lll0000v_F00llk0000v_B0lllk0000r.k1lllk00006Fg11hl00000','#33364a',0.65)
 eastStrokes(c,8,167,42,10,42,10,'00000001llllg00005k01lmGlllk5lllFlmGG.Bklk5llqFlqGGGBllk5llllllllGlllk5llllllllllllk5lllllg00lk5lkllllllg0000000llllll000000005k01l400000000','#33364a',0.65)
 eastStrokes(c,33,193,32,10,32,10,'0000000000000000000000000000lllg000001llllk001llllmGGw00kllllqGG001hllllGGE01lllllmGGlllllllllllllllllllllk','#33364a',0.65)
 eastStrokes(c,44,245,41,9,41,9,'00000000000000000000000005k0005lll00005LB000lllk5g00r_A0001ll1gk01__w0000gk0k006_.00000000g00r_U00000000g00rGw00000000001Gl','#33364a',0.65)
 eastStrokes(c,36,255,49,10,49,10,'000000001llll0ll0000005lllBllg5Fk000005lllGGGB1HG000005FllqGGFlr_w00001qlllGGGBr_U000006BllmGGFm_.000005llk1qGGBL.w00001lkl01GGBr_A0000000000mBl1qB00000000001ll01l0','#33364a',0.65)
}
function screen052Blocked(x,z){
 if(Math.abs(x-tentBoard[0])<1&&Math.abs(z-tentBoard[1])<1){
  const [X,Z,a]=tentBoard,i=x-X,j=z-Z,c=Math.cos(a),s=Math.sin(a)
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.465),Math.max(0,Math.abs(j*c-i*s-.032)-.367))<.19)return true
 }
 if(x<313||x>329||z< -166||z> -155)return false
 for(const [X,Z,a] of east052){
  const i=x-X,j=z-Z
  if(Math.abs(i)>1||Math.abs(j)>1)continue
  const c=Math.cos(a),s=Math.sin(a)
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.426),Math.max(0,Math.abs(j*c-i*s)-.306))<.19)return true
 }
 return false
}
function create052(scene,light,batch){
 const group=new T.Group()
 group.name='大阪館入口脇・自立縦型表示器'
 const make=batch(group,light.material(5,null,[1.56,1.38,1.21]))
 const shadow=contacts(group)
 for(const [x,z,a] of east052){
  const c=Math.cos(a),s=Math.sin(a)
  const box=(u,y,v,w,h,d,color)=>make(x+c*u-s*v,y,z+s*u+c*v,w,h,d,color,-a)
  const edge=0x1d1e27
  box(0,1.064,0,.832,1.808,.226,edge)
  box(0,1.237,.115,.72,1.32,.006,0x0d1521)
  eastFace(group,light,.69,1.279,[x-s*.121,1.237,z+c*.121],a,0,'独立表示器・淡青の表示',blue052)
  box(0,.379,.115,.783,.353,.008,0x171822)
  box(0,.123,0,.852,.074,.612,0x25262d)
  for(const i of [-1,1])for(const j of [-1,1])box(.349*i,.043,.237*j,.08,.086,.105,edge)
  shadow(x,z,.85,.61,.52,-a,.003,.118)
 }
 tentNotice(group,light,make,shadow)
 make.add()
 shadow.add()
 scene.add(group)
 return group
}
// East-050。06OC95893D・候補1の東面。正面の分岐3方向。
const east050=[366.261,-111.143,-1.598722]
function east050Blocked(x,z){
 const [X,Z,a]=east050,i=x-X,j=z-Z
 if(Math.abs(i)>1||Math.abs(j)>1)return false
 const c=Math.cos(a),s=Math.sin(a)
 return Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.5745),Math.max(0,Math.abs(j*c-i*s)-.222))<.19
}
function create050(scene,light,batch){
 const [x,z,a]=east050,c=Math.cos(a),s=Math.sin(a)
 const group=new T.Group()
 group.name='東口・植込み脇の三段誘導柱'
 const make=batch(group,light.material(5,null,[1,1,1]))
 const box=(u,y,v,w,h,d,color)=>make(x+c*u-s*v,y,z+s*u+c*v,w,h,d,color,-a)
 const white=0xf3f3f4
 box(0,.1575,0,1.038,.315,.384,0x535561)
 box(0,2.106,0,1.149,3.594,.444,0x303542)
 for(const k of [-1,1]){
  box(k*.576,2.106,0,.005,3.55,.415,white)
  box(0,2.106,k*.224,1.121,3.55,.004,white)
 }
 eastFace(group,light,1.121,3.55,[x-s*.229,2.106,z+c*.229],a,0,'三段誘導柱の東面',plazaDirections)
 make.add()
 const shadow=contacts(group)
 shadow(x,z,1.038,.384,.48,-a,.003,.19)
 shadow.add()
 scene.add(group)
 return group
}
export function terminalBlocked(x,z){
  if(east050Blocked(x,z)||screen052Blocked(x,z))return true
  if(oceanPanelBlocked(x,z))return true
  if(northCartBlocked(x,z))return true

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
  // East-027の白面。矢印の角、台のあるi、和英の上下端と15mの間隔。
  square(0,0,584,1904,paper)
  c.fillStyle=ink;c.textAlign='center'
  c.beginPath()
  for(const [x,y] of [[194,169],[251,98],[278,98],[229,156],[385,156],[385,181],[229,181],[278,241],[251,241]])c.lineTo(x,y)
  c.closePath();c.fill()
  c.beginPath();c.arc(290,424,110,0,2*Math.PI);c.fill()
  c.fillStyle=paper;c.beginPath();c.arc(290,364,21,0,2*Math.PI);c.fill()
  square(268,398,44,89,paper)
  square(251,394,61,12,paper)
  square(251,483,79,12,paper)
  for(const [i,s] of Array.from('東ゲート広場案内所').entries()){
    const y=693+i*114
    if(s==='ー')square(326,y-83,8,80,ink)
    else text(s,330,y,99,ink,600,111)
  }
  c.save();c.translate(206,1118);c.rotate(Math.PI*.5)
  text('East Gate Plaza Information Center',0,0,60,ink,500,1033)
  c.restore()
  text('15m',290,1773,58,ink,500)
  // 119-2と119-3は同じ筐体の2方向。正面は赤い表示、窓、心臓の図。注意書きは未読。
  square(600,0,420,576,'#e9e7e7')
  square(707,28,211,96,'#bd243b')
  text('AED',813,102,72,paper,800,192)
  square(702,143,224,110,'#827e86')
  square(708,149,212,98,'#28252e')
  square(854,150,5,96,'#82818a')
  square(859,150,24,96,'#676972')
  square(891,150,23,96,'#191a23')
  function heart(cx,y,k,fill,bolt){
    c.save();c.translate(cx,y);c.scale(k,k);c.translate(-808,-771)
    c.fillStyle=fill;c.beginPath();c.moveTo(808,976)
    c.bezierCurveTo(651,856,631,655,808,771)
    c.bezierCurveTo(994,655,966,862,808,976);c.fill()
    c.beginPath()
    for(const [x,y] of [[848,731],[765,856],[812,844],[794,942],[872,811],[827,819]])c.lineTo(x,y)
    c.fillStyle=bolt;c.fill();c.restore()
  }
  heart(805,314,.46,'#c44b59',paper)
  square(600,595,419,444,'#ad1e31')
  text('AED',809,688,93,'white',800)
  heart(808,771,1,'#fff','#d02c3c')
  // East-026の下部銘板。上と下の色の差、区切り、四隅の留め具、右下の白枠。
  // 原文とコードの内容は確認できていない。
  const metal=c.createLinearGradient(601,1080,1016,1250)
  metal.addColorStop(0,'#405c82');metal.addColorStop(.62,'#42597a');metal.addColorStop(1,'#344969')
  square(600,1080,420,172,metal)
  square(612,1153,394,2,'#889eb7')
  c.strokeStyle='#c7d4e3';c.lineWidth=4;c.strokeRect(932,1171,65,63)
  for(const x of [608,1011])for(const y of [1088,1243]){
    c.fillStyle='#d5dce5';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill()
  }
  return canvas
}
export function terminal(scene,light,batch,mobile){
  let carts,oceanSign,sign052,post050
  const updateEastPosts=eastPlazaPosts(scene,light)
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
    const {p,b,ao,sign}=place(device)
    // 丸い角、下部の薄いステンレス座とガラス周縁の黒い目地を分離。
    const outline=new T.Shape()
    outline.moveTo(-.553,.041)
    outline.lineTo(.553,.041)
    outline.quadraticCurveTo(.615,.041,.615,.103)
    outline.lineTo(.615,2.952)
    outline.quadraticCurveTo(.615,3.014,.553,3.014)
    outline.lineTo(-.553,3.014);outline.quadraticCurveTo(-.615,3.014,-.615,2.952)
    outline.lineTo(-.615,.103)
    outline.quadraticCurveTo(-.615,.041,-.553,.041)
    outline.closePath()
    const panel=new T.ExtrudeGeometry(outline,{depth:.294,bevelEnabled:true,bevelSegments:2,bevelThickness:.005,bevelSize:.004,curveSegments:6})
    panel.clearGroups()
    panel.translate(0,0,-.147)
    // 120-3の左側面は明るい青、119-4の右側面は紺。反射ガラスは従前の面。
    const normals=panel.attributes.normal,colors=new Uint8Array(normals.count*3)
    for(let i=0;i<normals.count;i++){
      const side=normals.getX(i)
      colors.set(side<-.68?[27,77,152]:side>.68?[18,30,65]:[27,47,86],i*3)
    }
    panel.setAttribute('color',new T.BufferAttribute(colors,3,true))
    const body=new T.Mesh(panel,light.material(5,null,[1,1,1],true))
    body.position.set(...p(0,0,0));body.rotation.y=-device[2]
    body.name='反射する縦型表示器の筐体'
    g.add(body)
    b(0,.018,0,1.108,.036,.291,0x878f95)
    b(0,.038,0,1.113,.007,.298,0x303a43)
    b(0,1.8925,.153,.947,1.668,.009,0x060912)
    pane(scene,g,light,p(0,1.8925,.159),device[2],.914,1.631,mobile)
    // 119-4。青い下地から離した縁と薄い前板。ガラスの反射は従来どおり。
    b(0,.790,.157,.958,.392,.009,0xadbcd2)
    b(0,.790,.162,.944,.38,.004,0x41587b)
    sign([[-.47,.601,.165],[.47,.601,.165],[.47,.979,.165],[-.47,.979,.165]],600,1080,420,172)
    for(const u of [-.457,.457])for(const y of [.615,.965])b(u,y,.168,.014,.013,.007,0xd3deee)
    // East-071の0・1。反射面の反対側。白い細字は未判読。
    b(0,2.164,-.155,1.132,.918,.005,0x15253e)
    b(0,2.612,-.159,1.118,.019,.004,0x101c31)
    b(0,1.716,-.159,1.118,.022,.004,0x111e32)
    b(0,1.116,-.155,.849,.057,.005,0x101c30)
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
    // 上扉を仕切る目地と左の黒い引手。格納箱本体と足元は既設。
    b(0,.746,0,.415,.011,.271,0x5a575f)
    b(0,1.28,0,.415,.012,.271,0x5a575f)
    for(const u of [-.19,.19])b(u,1.013,.136,.009,.53,.012,0x848286)
    b(-.138,1.005,.15,.019,.206,.012,0x2a2831)
    b(-.138,1.005,.159,.012,.169,.007,0x484650)
    sign([[-.185,.755,.143],[.185,.755,.143],[.185,1.275,.143],[-.185,1.275,.143]],600,0,420,576)
    for(const s of [1,-1])sign([[.208*s,1.107,.059*s],[.208*s,1.107,-.059*s],[.208*s,1.234,-.059*s],[.208*s,1.234,.059*s]],600,595,419,444)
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
  page.material.polygonOffset=true
  page.material.polygonOffsetFactor=-1
  page.material.polygonOffsetUnits=-3
  page.visible=false
  const updatePage=rangePrint(tex,page,ratio=>lettering((mobile?768:1024)*ratio),71,115)
  g.add(page)
  scene.add(g)
  return p=>{
    updateEastPosts(p)
    const near050=(p.x-east050[0])**2+(p.z-east050[1])**2<98*98
    if(near050&&!post050)post050=create050(scene,light,batch)
    if(post050)post050.visible=near050
    const near052=(p.x-321.333)**2+(p.z+160.878)**2<92*92
    if(near052&&!sign052)sign052=create052(scene,light,batch)
    if(sign052)sign052.visible=near052
    const nearOcean=(p.x-oceanPanel[0])**2+(p.z-oceanPanel[1])**2<74*74
    if(nearOcean&&!oceanSign)oceanSign=makeOceanPanel(scene,light,batch,mobile)
    if(oceanSign)oceanSign.visible=nearOcean
    const nearCarts=(p.x-513)**2+(p.z+166)**2<75*75
    if(nearCarts&&!carts)carts=makeNorthCarts(scene,light,batch)
    if(carts)carts.visible=nearCarts
    const d=(p.x-470)**2+(p.z+84)**2+p.y*p.y
    g.visible=d<220*220
    updatePage(d,g.visible)
  }
}
