import {westSide} from './west-side-imprint.js'
import {westRingGuide} from './west-ring-guide.js'
import {westPlazaGuide} from './west-plaza-guide.js'
import {mapPanelFocus} from './map-panel-focus.js'
import {seatWood,stockMesh} from './seat-rows.js'
import {skySide} from './sky-imprint.js'
import {westGatePage,skyPage} from './ring-directory.js'
import {moverRoute,moverSideSheet,rangePrint} from './east-plaza-posts.js'
import {observedTerminal} from './guide-display.js'
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

// 地上植樹候補から外した12点。西側の2点は同じ案内面の左右として扱う。
// 点群は水平10cm・鉛直15cm。角度は水平面のX軸からZ軸へ、寸法はm。
const iron=0x333436,foot=0x555454,white=0xe5e6e5
function frame(S,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const p=(u,v,y=0)=>new T.Vector3(x+c*u-s*v,y,z+s*u+c*v)
 const box=(u,y,v,w,h,d,t,pitch=0,put=S.bar)=>{
   const q=p(u,v)
   put(q.x,y,q.z,w,h,d,t,-a,pitch)
 }
 const occlude=(u,v,w,d,alpha=.39)=>{
   const q=p(u,v)
   S.contact(q.x,q.z,w,d,alpha,-a)
 }
 // 外周歩道が加える人体半径24.5cmはここでは加算しない。
 const stop=(u,v,b,l,r)=>S.stop(p(u,v),p(b,l),r)
 return {p,box,occlude,stop}
}

// 協会のKaze-48・49。L07とサステナドームに向かう角の東面。
// 行ごとの始端、ピクトと英字のベースラインを白い面の四隅に合わせて組む。
function windPlazaDirections(ratio,mobile){
 const a=document.createElement('canvas')
 a.width=ratio===1?(mobile?976:1464):240
 a.height=Math.round(a.width*2.3)
 const p=a.getContext('2d'),ink='#24262c',paper='#f5f5f5',lime='#98c856'
 p.scale(a.width/320,a.height/736)
 p.fillStyle=paper;p.fillRect(0,0,320,736)
 function word(s,x,y,w,h,b=620,c=ink){
  p.save()
  p.font=b+' 72px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
  p.fillStyle=c;p.textBaseline='alphabetic';p.textAlign='left'
  const t=p.measureText(s)
  p.translate(x,y);p.scale(w/(t.actualBoundingBoxLeft+t.actualBoundingBoxRight),h/(t.actualBoundingBoxAscent+t.actualBoundingBoxDescent))
  p.fillText(s,t.actualBoundingBoxLeft,t.actualBoundingBoxAscent);p.restore()
 }
 const disk=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
 const inkPath=(d,c)=>{p.fillStyle=c;p.fill(new Path2D(d))}
 function toilets(x,y,w,h){
  p.save();p.translate(x,y);p.scale(w/200,h/200)
  disk(0,0,100,ink)
  for(const x of [-27,32])disk(x,-56,9.7,paper)
  inkPath('M-55 14V-24Q-54 -42 -41 -42H-16Q-1 -42 0 -25V14H-10V-22H-11V70H-24L-27 13L-30 70H-44V-22H-45V14Z',paper)
  inkPath('M8 2L14 -33Q16 -42 27 -42H39Q49 -42 51 -33L58 1L51 2L43 -23L52 23H39L37 69H26L24 23H12L21 -23L14 3Z',paper)
  p.restore()
 }
 function bus(x,y){
  disk(x,y,13.5,ink);disk(x,y,12.1,paper)
  p.save();p.translate(x,y)
  p.fillStyle=ink;p.beginPath();p.roundRect(-10,-5.6,20,9.8,1.1);p.fill()
  for(const [u,w]of [[-9,3.4],[-4.6,2.5],[1.6,3.1],[5.6,3.3]]){p.fillStyle=paper;p.fillRect(u,-4.3,w,4.9)}
  for(const t of [-6.3,6.3]){disk(t,4.2,2.4,paper);disk(t,4.2,1.9,ink)}
  p.restore()
 }
 function code(x,y,w,num){
  p.fillStyle=lime;p.beginPath();p.roundRect(x,y,w,54,27);p.fill()
  word('L',x+20,y+14,15,25,620,paper)
  if(w>120)word(num,x+48,y+18.5,w-64,20.6,600,paper)
  else word(num,x+47,y+15,w-63,23,620,paper)
 }
 function arrow(x,y,turn){
  p.save();p.translate(x,y);p.scale(turn,1)
  inkPath('M-26 -3H14L1 -17H9L26 0L9 17H1L14 3H-26Z',ink)
  p.restore()
 }
 arrow(270,40,1);code(131,79,169,'01-06, 08')
 word('40m',196,159,17.8,5.7)
 word('トイレ',218,155,45,10.2);word('Toilets',238,168.8,25,5.1,560)
 toilets(285,165.4,27.1,24.4)
 word('230m',25,196.4,22.6,5.7)
 word('e Mover',59.2,192.9,57,9.8,600)
 disk(126.1,197.8,6.1,ink);word('1',124.6,194.4,2.7,6.7,690,paper)
 word('西ゲート北ターミナル',134,192.4,129.1,10.8)
 word('e Mover West Gate North Terminal',117.4,207.3,145.8,5.5,580)
 bus(285,204.3)
 word('170m',142.5,236,21.6,5.7)
 word('かぜのひろば',176,234.7,59.7,7.2)
 word('風の広場',241,231.7,56.9,10.8)
 word('Wind Plaza',251,246.7,46.9,5.5,580)
 p.fillStyle='#9d9da0';p.fillRect(25,281.7,273,.94)
 arrow(53,320,-1);code(23,360.5,102.5,'07')
 inkPath('M155 490V448L130 465V449L162 424L193 449V465L168 448V490Z',ink)
 toilets(161,615.5,268,226)
 return a
}

// このファイルで作る印刷面は転送後の原画を再利用しない。携帯の fixedPrint と同じく、
// PCでも全ミップの転送後に作画領域だけを返す。解像度を変える時は別の原画を作る。
function releasePaper(tex){
 tex.onUpdate=null
 tex.image.width=tex.image.height=1
}
function focusMap(focus,panel,w,h,draw,max=1024){
 const tex=panel.material.uniforms.tex.value
 focus.add(panel,scale=>{
   const canvas=document.createElement('canvas')
   canvas.width=Math.round(scale*w);canvas.height=Math.round(scale*h)
   draw(canvas.getContext('2d',{alpha:false}))
   tex.onUpdate=releasePaper
   return canvas
 },max)
}

// 平面の印刷だけを初回の近景表示時に作図する。深度パスでは生成しない。
function face(S,light,name,geometry,width,height,draw){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const panel=new T.Mesh(geometry,mat)
 panel.name=name
 panel.onBeforeRender=(_r,_s,_c,_g,m)=>{
   if(m!==mat||tex.image)return
   const paper=document.createElement('canvas')
   paper.width=width;paper.height=height
   draw(paper.getContext('2d',{alpha:false}))
   tex.image=paper;tex.onUpdate=releasePaper;tex.anisotropy=2;tex.needsUpdate=true
 }
 S.near.add(panel)
 return panel
}

// ウォータープラザ側とは別の西の2本。白い誘導面と短辺の紙を、実際に映る時に作図。
function moverBoardWest(ratio,mobile,which,turn){
 const a=document.createElement('canvas')
 const k=ratio===1?(mobile?1.625:2.5):.4375
 a.width=Math.round(448*k);a.height=Math.round(1456*k)
 const p=a.getContext('2d'),ink='#292e35'
 p.scale(a.width/448,a.height/1456)
 p.fillStyle='#f6f6f7';p.fillRect(0,0,448,1456)
 p.save();p.translate(224,126);p.scale(turn,1);p.fillStyle=ink
 p.beginPath()
 for(const [x,y] of [[-76,-10],[41,-10],[0,-57],[24,-57],[78,0],[24,57],[0,57],[41,10],[-76,10]])p.lineTo(x,y)
 p.fill();p.restore()
 const circle=(x,y,r,col)=>{p.fillStyle=col;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
 circle(224,322,87,ink);circle(224,322,77,'#f6f6f7')
 p.fillStyle=ink;p.beginPath();p.roundRect(162,288,124,57,7);p.fill()
 p.fillStyle='#f6f6f7'
 for(const [x,w]of [[168,22],[195,16],[234,19],[258,22]])p.fillRect(x,295,w,29)
 for(const x of [183,265]){circle(x,344,13,'#f6f6f7');circle(x,344,9,ink)}
 const word=(s,x,y,w,h)=>{
  p.font='620 64px "Clarimo UD PE",Arial,"Hiragino Sans",sans-serif';p.textBaseline='alphabetic';p.textAlign='left';p.fillStyle=ink
  const t=p.measureText(s)
  p.save();p.translate(x,y);p.scale(w/(t.actualBoundingBoxRight+t.actualBoundingBoxLeft),h/(t.actualBoundingBoxAscent+t.actualBoundingBoxDescent))
  p.fillText(s,t.actualBoundingBoxLeft,t.actualBoundingBoxAscent);p.restore()
 }
 p.save();p.translate(224,441);p.rotate(Math.PI/2);word('e Mover',0,-34,354,68);p.restore()
 // West-15・16・23の両面は60m。別の店舗前はKaze-54正面、Kaze-53の2方向で100m。
 if(which===1)word('60m',161,849,126,42)
 else word('100m',142,849,164,42)
 moverRoute(p,which,which?'#286ca9':'#77a847')
 return a
}

// 地図移動では遠景の描画を経ず、乗場の原寸面が転送先に残る。
// outer-walk の区画更新で、すぐ戻る場合の猶予を過ぎた原寸面だけを返す。
function moverFocus(){
 const pages=new Set()
 let until=0
 return {pages,update(_eye,visible){
   if(visible){until=0;return}
   if(!pages.size)return
   const now=performance.now()
   if(!until)until=now+12000
   if(now<until)return
   for(const release of pages)release()
   pages.clear();until=0
 }}
}
function moverPrint(near,panel,tex,draw){
 const {pages}=near.userData.westGuideFocus??=moverFocus()
 const keep=14
 let restore=false
 function release(){
   set(0,false)
   panel.visible=true // 次の onBeforeRender で解像度を決める。区画自体は非表示。
   restore=true
 }
 const set=rangePrint(tex,panel,k=>{
   const paper=draw(k)
   if(k===1)pages.add(release)
   else pages.delete(release)
   tex.onUpdate=releasePaper
   return paper
 },9,keep)
 return distance=>{
   // 解放前が原寸なら再訪時も9〜14mの区間で原寸を保つ。
   set(restore&&distance<keep*keep?0:distance,true)
   restore=false
 }
}
function printMoverWest(S,light,name,w,h,position,yaw,draw){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 tex.anisotropy=mobile?4:8
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 panel.name=name;panel.position.copy(position);panel.rotation.y=yaw
 const set=moverPrint(S.near,panel,tex,k=>draw(k,mobile)),paint=panel.onBeforeRender
 const here=new T.Vector3(),eye=new T.Vector3()
 panel.onBeforeRender=function(r,s,c,g,m){
  if(m!==mat)return
  const distance=here.setFromMatrixPosition(this.matrixWorld).distanceToSquared(eye.setFromMatrixPosition(c.matrixWorld))
  set(distance);paint(r,s,c,g,m)
 }
 S.near.add(panel)
 return panel
}

// Kaze-53、54。06OC95773Aの6。正面は局所−U、貼紙は+V側。
function moverWest(S,light){
 const a=.617,{p,box,occlude,stop}=frame(S,-651.105,-407.545,a)
 box(0,.165,0,.423,.33,.91,foot)
 box(0,1.84,0,.48,3.02,1.01,white)
 for(const y of [.341,3.339])box(0,y,0,.498,.022,1.029,iron)
 for(const v of [-.498,.498])box(-.238,1.84,v,.022,3,.018,iron)
 occlude(0,0,.423,.91);stop(0,-.335,0,.335,.242)
 printMoverWest(S,light,'西の店舗前・e Mover',.978,2.973,p(-.242,0,1.84),-Math.PI/2-a,(k,m)=>moverBoardWest(k,m,0,-1))
 printMoverWest(S,light,'西の店舗前・乗場への貼紙',.396,.539,p(0,.509,1.798),-a,moverSideSheet)
}

function wayfinding(S,light){
 const a=.588
 const {p,box,occlude,stop}=frame(S,-694.002,-319.074,a)
 box(0,.19,0,.46,.38,1.16,foot)
 box(0,1.82,0,.516,2.82,1.23,white)
 box(0,3.247,0,.54,.034,1.246,iron)
 box(0,.395,0,.54,.032,1.246,iron)
 for(const v of [-.608,.608])box(.249,1.82,v,.035,2.82,.023,iron)
 occlude(0,0,.46,1.16);stop(0,-.47,0,.47,.264)
 printMoverWest(S,light,'西交通南・L07案内',1.19,2.806,p(.261,0,1.82),Math.PI/2-a,windPlazaDirections)
 const display=frame(S,-692.914,-320.68,a)
 display.box(0,1.105,0,.276,2.21,.814,white)
 display.box(.148,1.506,0,.022,1.400,.803,0x1b2027)
 // 294-0。同じ筐体の局所+Xだけ。293-1は別場面で切替順不明。
 observedTerminal(S.near,light,9,-692.914,-320.68,Math.PI/2-a,1.506,.162,.14)
 display.box(0,.017,0,.301,.034,.85,0xc9c9c9)
 display.occlude(0,0,.28,.82);display.stop(0,-.327,0,.327,.154)
}

// 灯柱3本の幕。高さ別の張り出し方向と色の傾向だけを反映。図柄は保留。
// 191-4、192-0と通りを歩く映像の東内の一枚。表と裏を同じ布の座標で持つ。
function eastCloth(u,v){
  const oval=(a,b,w,h)=>((u-a)/w)**2+((v-b)/h)**2<1
  if(oval(.59,.94,.303,.148)){
    if(oval(.54,.825,.095,.048))return 0x1634a3
    if(oval(.575,.869,.174,.085))return 0xf8faf9
  }
  if(oval(.32,.965,.554,.314))return 0x0296d4
  if(oval(.08,.499,.339,.173)){
    if(oval(.18,.437,.085,.044))return 0x184098
    if(oval(.208,.398,.151,.076))return 0xf4faf8
    return 0x0399d1
  }
  if(oval(.979,.406,.325,.204))return 0xf8d65e
  if(oval(.48,.235,.279,.154))return 0x82d5a5
  if(oval(.216,-.058,.219,.145))return 0x289daa
  return v<.34?0xb5e2af:0xcbebf7
}
function lamp(S,light,x,z,angles,tones,back){
 const a=angles[0],{p,box,occlude,stop}=frame(S,x,z,a)
 function pole(y,d,h,col){S.post(x,y,z,d,h,d,col)}
 pole(2.77,.17,5.54,iron);pole(.026,.292,.052,foot);pole(5.717,.069,.386,0x676665)
 pole(5.865,.156,.068,0x484a4c);pole(5.907,.604,.045,0xeee9da)
 pole(5.964,.69,.074,iron);pole(6.023,.54,.046,0x505054)
 pole(4.375,.214,.078,foot);pole(2.735,.204,.045,foot)
 S.post.bar(p(.04,0,4.382),p(.908,0,4.382),.037,iron)
 const end=angles.at(-1)
 S.post.bar(p(.077,0,2.735),new T.Vector3(x+.168*Math.cos(end),2.812,z+.168*Math.sin(end)),.009,iron)
 if(back){
   S.bar(x+.167,1.361,z-.165,.247,.53,.3,0x434649,.815)
   for(const y of [1.207,1.51])S.bar(x+.073,y,z-.073,.107,.039,.163,iron,.815)
   S.stop(p(0,0),new T.Vector3(x+.167,0,z-.165),.155)
 }
 occlude(0,0,.24,.24);stop(0,0,0,0,.122)
 // 西は実写926の下側と923の上端で確認した色の境だけを頂点色で近似。
 const palette={r:0xdf2447,b:0x047ec9,w:0xeeeeed}
 const warp=back?[
   'wwwwrrwww','wwrrwwrrw','wrwwrrrrw','rrwrrrwww','wwrrrwwww','wrrwwwwww',
   'wwwwwbbww','wwwwbbbwb','wwwbbwwbb','wwwbbbbbb','wwwwwwwww','bwwwwwwww',
   'bbwwbbwww','bbwbwbbww','bwwbbbbbb','wwwbbbbbb','wwwwbbbbw','rrwwwwwww'
 ]:null
 const pos=[],cols=[],idx=[],colsN=tones===eastCloth?24:back?9:4,rows=tones===eastCloth?47:back?warp.length:angles.length
 for(let j=0;j<rows;j++){
   const k=j*(angles.length-1)/(rows-1),b=Math.min(Math.floor(k),angles.length-2)
   const y=4.372-k*.39,t=angles[b]+(k-b)*(angles[b+1]-angles[b])
   for(let i=0;i<colsN;i++){
     const r=.168+.72*i/(colsN-1)
     pos.push(r*Math.cos(t),y,r*Math.sin(t))
     const hex=tones===eastCloth?eastCloth(1-i/(colsN-1),j/(rows-1)):warp?palette[warp[j][i]]:tones[j][i]
     cols.push((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255)
     const n=colsN*j+i
     if(i&&j)idx.push(n-colsN-1,n-colsN,n,n-colsN-1,n,n-1)
   }
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 cloth.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 cloth.setIndex(idx);cloth.computeVertexNormals()
 const face=new T.Mesh(cloth,light.material(5,null,[1,1,1],true))
 face.name='灯柱の幕';face.position.set(x,0,z);S.plot.add(face)
}

function shade(S,light){
 const {box,occlude,stop}=frame(S,327.51,-130.48,.29321)
 const wood=batch(S.plot,light.material(15,null,[1,1,1]))
 const plank=(u,v,slope,h,w,d)=>{
   const y=h/2
   box(u,y,v+y*slope,w,h*Math.hypot(1,slope),d,white,Math.atan(slope),wood)
 }
 // 上部中心線 v=0.782−0.614y。長短の材を横にずらして交差させる。
 for(let i=0;i<25;i++){
   const u=(i-12)*.152
   plank(u-.038,.782,-.614,3.61,.068,.103)
   plank(u+.038,-.619,.602,1.43,.068,.103)
 }
 for(let j=0;j<4;j++)box(0,.433,-.731+.092*j,3.804,.055,.084,white,0,wood)
 wood.add().name='55番柱外側・日除けと腰掛け'
 for(const u of [-1.672,0,1.672]){
   box(u-.038,.194,-.643,.042,.388,.05,foot)
   box(u-.038,.382,-.562,.042,.048,.408,foot)
   box(u+.038,.154,.543,.042,.308,.047,foot)
   // 座面直下から後脚までを一体にする。断面には桟の両端が見える。
   box(u-.038,.184,-.205,.042,.044,.89,foot)
   box(u+.038,.184,.382,.042,.044,.337,foot)
   box(u,.184,.23,.104,.04,.04,foot)
 }
 for(const [y,v] of [[.29,.658],[1.157,.136]])box(0,y,v,3.795,.04,.04,iron)
 for(const v of [-.617,.71])occlude(0,v,3.751,.106,.34)
 for(const v of [-.57,-.19,.19,.57])stop(-1.76,v,1.76,v,.228)
}

// 西ゲート北ターミナル。白標の両面、青い案内面、裏の小さな名札を1枚の作図面に収める。
// 西ゲート北ターミナル。8月の乗車記と現地の④②の接写から、通常運行時の英語のコマを再作図。
// 7月以降の運行。運賃・区間表示は会期中のもの。現在時刻と連動させない。
function northTerminalSheet(ratio,mobile){
 const k=ratio===1?(mobile?4.125:6.75):1.5
 const a=document.createElement('canvas');a.width=Math.round(352*k);a.height=Math.round(552*k)
 const p=a.getContext('2d')
 p.scale(a.width/352,a.height/552)
 const ink='#213046',blue='#1f4199',violet='#434397',deep='#34358d',paper='#f8f8f8',pink='#c72b78',teal='#168c9a'
 function rect(x,y,w,h,color,r=0){
  p.fillStyle=color
  if(!r)p.fillRect(x,y,w,h)
  else{p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
 }
 function disk(x,y,r,color){
  p.fillStyle=color;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
 }
 function path(cmd,color,stroke=0){
  const q=new Path2D(cmd)
  if(stroke){p.strokeStyle=color;p.lineWidth=stroke;p.stroke(q)}
  else{p.fillStyle=color;p.fill(q)}
 }
 function text(s,x,y,w,h,c=ink,b=620,align=0){
  p.save()
  p.font=b+' 72px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
  p.fillStyle=c;p.textAlign='left';p.textBaseline='alphabetic'
  const t=p.measureText(s),h0=t.actualBoundingBoxDescent+t.actualBoundingBoxAscent,w0=t.actualBoundingBoxRight+t.actualBoundingBoxLeft
  const width=align?Math.min(w,h*w0/h0):w
  p.translate(x+(align===1?(w-width)/2:0),y)
  p.scale(width/w0,h/h0);p.fillText(s,t.actualBoundingBoxLeft,t.actualBoundingBoxAscent)
  p.restore()
 }
 const ja='西ゲート北ターミナル',en='West Gate North Terminal'
 rect(0,0,352,552,'#f4f5f5')
 disk(88,59,35,ink);disk(88,59,31,paper)
 rect(64,46,48,22,ink,2)
 for(const [x,w]of [[66,9],[77,6],[92,7],[101,9]])rect(x,49,w,11,paper)
 for(const x of [72,104]){disk(x,68,5,paper);disk(x,68,3.6,ink)}
 p.save();p.translate(88,0);p.rotate(Math.PI/2);text('e Mover',104,-13,134,26);p.restore()
 rect(49,260,78,1,'#acb0b7')
 disk(88,300,20,ink);disk(88,300,17,paper);text('1',83,289,9.8,22,ink,740)
 for(const [j,ch] of Array.from(ja).entries()){
  const y=329+j*19.4
  if(ch==='ー')rect(97,y+1,1.9,14,ink)
  else text(ch,89.5,y,16.5,17.25)
 }
 p.save();p.translate(82,329);p.rotate(Math.PI/2);text(en,0,0,154,10.6);p.restore()
 rect(192,399,149,42,'#1c54a7')
 rect(178,0,174,341,'#1c54a7')
 function logo(x,y,w){
  p.save();p.translate(x,y);p.scale(w/74,w/74)
  path('M0 9Q5 15 13 11Q19 7 16 2Q12 -1 9 6Q6 16 16 16Q20 16 23 13',paper,1.9)
  text('- Mover',21,3,52,11,paper,710)
  p.restore()
 }
 logo(231,9,68)
 for(const y of [43,376]){
  rect(194,y-15,142,31,paper)
  disk(208,y-6,7.2,'#486295');disk(208,y-6,6.3,paper)
  text('1',206.5,y-10,3,8,blue)
  rect(198,y+3,20,8,deep,1.4)
  for(let i=0;i<5;i++)rect(199.3+3.6*i,y+4,2.7,4,paper)
  for(const x of [202,214])disk(x,y+11,1.8,deep)
  text(ja,222,y-12.5,108,11.6,'#31518a',675)
  text(en,222,y+1.5,108,9.2,'#31518a',660)
 }
 disk(265,69,1.7,'#102341')
 rect(193,80,144,235,'#162948')
 for(let x=198;x<334;x+=12)for(let y=406;y<434;y+=4)rect(x,y,8,1.6,'#142f59')
 // ①の青い表示器。表示領域の横1080に合わせ、縮小前に全ての文字を配置。
 p.save();p.translate(195,82);p.scale(140/1080,231/1800)
 rect(0,0,1080,1800,'#eaf4ff')
 const stops=[['①西ゲート北','ターミナル','West Gate North','Terminal'],['②西ゲート南','停留所','West Gate South','Stop'],['③リング東','停留所','Grand Ring East','Stop'],['④東ゲート南','停留所','East Gate South','Stop'],['⑤東ゲート北','停留所','East Gate North','Stop'],['⑥リング西','ターミナル','Grand Ring West','Terminal']]
 const centers=[121,308,476,648,818,989]
 for(const [i,[a,b,c,d]] of stops.entries()){
  const x=centers[i],col=i===0?pink:ink
  text(a,x-81,17,162,21,col,690,1);text(b,x-78,43,156,19,col,680,1)
  text(c,x-71,65,142,15,col,610,1);text(d,x-63,84,126,14,col,610,1)
  rect(x-1.1,113,2.2,99,'#72829d');disk(x,113,4,'#72829d')
 }
 rect(10,163,106,58,violet,5);logo(19,174,85)
 rect(121,145,868,27,'#879399',8);rect(121,220,868,29,pink,7)
 for(const x of [216,735]){
  disk(x,110,29,'#e8bf52');path('M'+(x-17)+' 90l-5 -12 22 10Z','#e8bf52')
 }
 for(const [j,y]of [156,233].entries()){
  for(let x=169;x<982;x+=59){
   p.save();p.translate(x,y);p.scale(j?1:-1,1)
   path('M-4 -12L5 0L-4 12','#e3eafa',4);p.restore()
  }
 }
 for(const [j,s]of ['6min','6min','3min','4min','4min'].entries()){
  const x=(centers[j]+centers[j+1])/2
  rect(x-27,221,54,26,pink)
  text(s,x-24,227,48,14,paper)
 }
 for(const x of [394,830]){
  rect(x-29,146,58,25,'#879399')
  text(x===394?'15min':'7min',x-22,151,44,14,paper,580,1)
 }
 for(const [i,x]of centers.entries()){
  const full=[0,3,5].includes(i),y=full?132:201,h=full?135:67
  rect(x-35,y,70,h,i?ink:pink,34)
  rect(x-28,y+7,56,h-14,i?'#e8f4fa':'#ffdfef',29)
 }
 const sides=[[13,413,'西側  West side'],[431,474,'東側  East side'],[908,164,'西側  West side']]
 for(const [x,w,title]of sides){
  rect(x,279,w,22,'#d3e3f1',9);text(title,x,282,w,16,violet,600,1)
 }
 const blocks=[
 [18,309,167,94,'#fff2c7',['EXPO Arena “Matsuri”','Wind Plaza Marketplace','Future City','Future Life Village','Mobility Experience']],
 [189,309,203,94,'#c5e9ff',['PASONA NATUREVERSE','YOSHIMOTO Pavilion','  waraii myraii','EXPO Exhibition Center','  “WASSE”','West Gate Marketplace']],
 [396,309,181,43,'#f1e6f0',['National Day Hall','EXPO Hall – JPN Pavilion']],
 [396,356,181,47,'#c0ebe4',['Water Plaza East','  Marketplace','MYAKU-MYAKU’s HOUSE']],
 [581,309,150,94,'#f3dfd6',['Japan Marché','Panasonic Group','Sumitomo  ·  Mitsubishi','Electric Power','Women’s Pavilion']],
 [735,309,169,94,'#f1deda',['Osaka Healthcare','NTT Pavilion','KANSAI PAVILION','East Gate Marketplace','Lost and Found Center']],
 [908,309,164,94,'#d4ebe2',['','BLUE OCEAN DOME','GUNDAM NEXT FUTURE','Iida Group × Osaka','  Metropolitan Univ.','GAS PAVILION']]
 ]
 for(const [x,y,w,h,col,items]of blocks){
  rect(x,y,w,h,col,8)
  const step=Math.min(17,(h-4)/items.length)
  for(const [i,s]of items.entries()){
   if(!s)continue
   if(!s.startsWith(' '))disk(x+6,y+8+i*step,1.7,ink)
   text(s,x+(s.startsWith(' ')?17:10),y+4+i*step,w-18,Math.min(12,step-3),ink,550,2)
  }
 }
 for(const [x,direction,dist]of [[219,'To West Gate','250m (4min.)'],[592,'To East Gate','250m (4min.)'],[763,'To East Gate','150m (2min.)']]){
  text(direction,x,411,107,12,ink,660,2);text(dist,x,427,107,12,ink,580,2)
 }
 for(const x of [32,104,417,488,926,985]){
  rect(x,413,53,23,ink,4);rect(x+3,416,47,9,'#99cbe1')
  path('M'+(x+11)+' 414l12 21h7l-12 -21Z',teal)
  disk(x+11,436,4,ink);disk(x+43,436,4,ink)
 }
 text('1回利用 400円',99,462,188,26,ink,700);text('1 ride 400 yen',115,496,155,18)
 text('1日乗り放題 1,000円',343,462,274,26,ink,700);text('1-day pass 1,000 yen',368,496,219,18)
 for(const [x,label,time,col]of [[684,'e-Mover','9:00〜21:15',violet],[873,'自動運転 Autonomous','11:30〜17:30',teal]]){
  rect(x,465,182,21,col,5);text(label,x,468,182,14,paper,600,1)
  text(time,x+9,493,162,19,ink,670,1)
 }
 rect(0,530,1080,88,'#242834')
 const traces=[[913,311,false,["M29 7 32 5 35 6 34 9 30 9ZM11 7 12 9 13 6 15 9 22 8 17 5 12 5 13 6ZM61 10 62 11 63 10 69 11 72 9 75 10 78 9 79 10 96 10 97 9 113 10 115 8 118 9 123 6 125 8 124 10 141 9 142 11 148 10 147 9 148 8 152 10 152 6 142 6 140 4 138 4 137 6 122 6 115 4 114 8 111 9 110 8 112 6 111 7 110 6 100 6 99 5 100 4 96 6 94 5 86 6 85 4 75 7 68 6 69 8 68 9 65 9 64 7ZM63 4 60 3 57 9 58 10 60 8 59 6ZM26 6 27 9 29 10 54 9 51 4 45 5 31 3Z","M96 7 97 6 99 8 97 9ZM126 7 126 9 138 10 136 9 137 7 143 9 142 10 145 10 147 7 152 9 152 7 144 8 143 7 144 6 136 6 133 8 131 6ZM15 7 16 9 21 8 19 6ZM115 5 115 8 119 8 118 6 119 5ZM41 5 43 4 45 6 42 7ZM62 10 70 10 77 7 83 7 84 8 83 9 79 9 84 10 95 6 96 7 94 10 91 10 99 8 103 9 104 7 106 8 107 6 100 7 99 4 96 6 94 5 84 6 83 4 81 6 76 7 69 6 71 8 70 9ZM27 7 31 5 36 6 35 9 33 10 29 9 30 10 43 9 44 7 46 7 47 9 53 9 53 6 51 5 45 6 43 4 36 5 33 3 29 4Z","M126 7 132 9 130 7ZM99 7 100 9 102 9 101 7ZM34 9 43 8 37 7 36 9ZM16 8 18 9 20 7 16 7ZM48 5 52 7 48 8 49 9 53 9 52 6Z"]],[191,89,true,["M33 43 34 44 46 44 46 43 37 44 36 42ZM25 43 25 44 31 44 30 42ZM27 35 31 36 33 34ZM24 31 20 33 22 37 25 35ZM14 31 11 38 17 39 18 36 17 31ZM5 31 3 33 6 36 4 39 6 38 7 39 8 36 10 35 8 31ZM46 30 43 33 45 35 44 38 46 37 48 33ZM38 30 36 34 38 38 39 37ZM50 18 49 23 47 16 45 21 41 18 42 20 40 24 44 24 45 21 48 25 50 23ZM33 16 32 22 34 25 38 24 37 21 35 23 34 22 34 19 36 16ZM4 16 4 20 7 25 13 22 16 25 17 24 16 22 19 20 22 21 21 24 22 25 25 23 26 25 28 24 27 23 28 18 25 18 26 21 24 22 22 18 20 20 16 18 13 21 11 18 10 19 9 17ZM32 6 33 7 39 6 38 5ZM13 3 17 5 18 9 16 11 12 11 10 9ZM28 3 24 2 22 4 22 6 23 5 26 6 23 11 26 10ZM45 1 43 3 44 12 45 9 49 6 44 3ZM11 0 8 3 9 11 18 12 19 4 14 2 15 0ZM3 0 0 0 0 5 0 3Z","M27 44 30 44 30 42 28 42ZM46 31 44 33 45 36 47 34ZM37 31 38 32 37 37 39 32ZM22 31 21 33 24 36 24 32ZM16 31 12 35 13 36 12 39 17 38ZM4 32 5 34 8 33 7 31ZM43 20 40 23 43 24ZM17 19 15 20 15 24 18 20ZM6 20 7 21 6 23 8 22 10 24 11 23 9 19 7 21ZM26 18 25 19 27 20ZM36 16 33 17 32 19 33 22 32 20ZM32 6 33 7 39 6 37 5ZM44 4 44 7 48 7ZM23 3 23 5 28 4ZM10 3 10 4 12 3 18 4 15 3 14 1ZM2 0 0 0 0 3Z","M15 31 12 38 16 38 17 36 16 37 15 36 16 34ZM45 4 44 6 46 7 47 6ZM23 4 26 5 28 4 27 3ZM2 0 0 0 0 3Z"]],[713,89,true,["M35 36 36 35 38 36 37 37ZM0 34 0 40 3 40ZM19 33 16 35 17 37 20 36ZM8 32 6 36 9 38 10 33ZM41 34 37 31 33 32 31 36 40 38ZM27 31 23 32 24 39 27 35ZM38 18 35 19 31 23 37 22ZM14 18 12 22 15 20ZM21 17 21 21 23 22 22 17ZM28 16 25 19 27 23ZM8 14 6 15 7 21 6 22 8 22 7 20ZM29 5 29 7 32 6ZM36 3 37 6 36 8 40 7 38 3ZM19 2 20 4 24 5 22 2ZM12 1 10 8 16 9 15 2ZM2 0 0 0 0 4Z","M0 36 0 40 2 40ZM24 33 25 32 26 34 25 35ZM19 33 17 35 18 37 20 35ZM8 33 7 35 9 37 9 33ZM27 31 24 32 24 38 25 38ZM2 0 0 0 0 3Z",""]],[903,515,false,["M143 6 143 2 138 4 136 3 139 6ZM86 5 88 6 93 5 128 6 131 4 126 2 124 3 119 2 92 3 88 1ZM49 2 50 6 61 4 82 6 84 4 79 2 66 3 60 1 55 3 52 3 50 1ZM20 3 27 4 33 3 34 4 33 5 41 4 40 1 37 0 30 1 21 0ZM6 1 5 6 11 5 17 6 18 3 17 1 14 1 13 3 9 0Z","M118 5 127 6 130 4 122 3ZM143 6 143 2 139 4ZM87 5 96 4 98 6 110 4 115 6 115 5 111 5 106 2 104 3 88 2ZM50 5 53 6 63 3 68 5 80 6 83 4 76 2 72 4 68 4 64 2 52 3ZM5 5 6 6 11 4 15 6 17 5 13 5 10 1 7 1ZM20 2 21 3 32 2 35 4 34 5 40 4 40 1 33 0 25 2 22 0Z","M143 3 141 5 143 5ZM121 5 129 4 124 3 126 4ZM87 4 88 5 97 4 100 6 104 4 109 4 108 3 100 4 89 3ZM51 5 58 5 62 3 81 5 81 4 79 3 67 4 58 2ZM21 3 34 2 35 5 40 4 39 1 29 2 22 1ZM7 1 8 3 6 5 10 5 11 4 10 1Z"]]]
 for(const [x,y,rev,paths]of traces){
  p.save();p.translate(x,y);p.fillStyle=rev?paper:ink
  for(const [i,s]of paths.entries()){
   p.globalAlpha=[.23,.32,.4][i];p.fill(new Path2D(s),'evenodd')
  }
  p.restore()
 }
 // 電光帯は①と②で同じ英字が確認できる。先頭に残る前文の送りだけ左で切る。
 p.save();p.beginPath();p.rect(0,530,1080,88);p.clip()
 text('す',-22,551,33,39,paper,590)
 text('Autonomous service every 20 minutes',65,551,779,38,paper,570)
 p.restore()
 // 5月4日掲載の来場記。地図は1000×586の英語併記。①の表示に従い番号1を桃にする。
 p.save();p.translate(0,618);p.scale(1.08,578/586)
 rect(0,0,1000,586,'#e4e0de')
 path('M215 345L278 367L292 398L369 391L472 586H450L346 415L278 419Z','#f2f3ee')
 path('M155 214L282 31L333 61L292 137L378 201L416 159L781 272L814 215L886 277L838 330L753 471L785 516L753 546L701 500L625 487Q463 574 348 440L324 415L261 389L296 316L260 297Z','#e2f0fa')
 path('M166 212L285 39L314 62L275 145L315 161L252 261Z','#b6de9c')
 path('M210 174L238 156L279 166L259 212L219 218Z','#f7fcfa')
 path('M736 239L779 257L810 228L877 274L771 397L752 377L692 432L740 478L722 502L679 450L607 472L634 315Z','#f7b1b9')
 disk(558,369,144,'#e4e2ca')
 path('M441 288Q550 170 675 297L636 337L563 307L501 336Z','#81cee8')
 path('M461 412L521 397L612 446L555 475L478 454Z','#f3c5db')
 path('M438 300L525 315L526 367L456 406L422 373Z','#f2ac75')
 path('M492 306L552 303L568 341L501 359Z','#f7da8c')
 path('M530 301L601 304L603 347L548 363Z','#c7db6c')
 path('M594 312L660 320L687 365L644 462L604 481L576 386Z','#71c199')
 path('M483 442L549 391L591 388L617 464Z','#a6e0cf')
 disk(553,369,22,'#58a98b')
 for(const [x,y,w,h,r]of [[270,111,22,17,.56],[230,137,43,7,.49],[201,163,39,12,.53],[286,266,35,10,.55],[312,285,38,9,.49],[318,380,37,25,-.5],[699,403,22,20,.19],[741,328,23,18,.25],[809,283,55,7,-.72],[828,319,51,13,-.71],[744,360,37,14,-.86]]){
  p.save();p.translate(x,y);p.rotate(r);rect(-w/2,-h/2,w,h,paper,2);p.restore()
 }
 for(const [r,col,width] of [[141,'#9e6d42',14],[141,'#fcd194',8],[141,'#fbf3d4',4],[129,'#f9f6e1',2],[155,'#f8faf6',4]]){
  p.strokeStyle=col;p.lineWidth=width;p.beginPath();p.arc(558,369,r,0,Math.PI*2);p.stroke()
 }
 path('M602 467 606 470 607 476 600 480 596 471ZM631 471 624 464 617 468 615 475 624 477ZM645 439 641 445 648 452 654 446ZM640 433 634 439 637 442 643 437ZM612 427 621 436 619 440 612 434 610 430ZM469 424 472 432 469 436 464 437 460 434 460 428ZM458 421 465 421 466 424 460 426ZM646 461 617 428 597 419 597 426 605 430 613 439 613 444 616 443 616 446 613 447 613 450 604 461 592 464 554 453 544 453 542 455 536 453 502 453 607 487 612 485 608 481 614 466 623 462 618 462 615 459 621 451 618 450 620 447 625 445 632 453 627 456 632 458 629 461 627 460 634 471 641 466 634 461 638 455ZM654 413 667 423 672 415 670 413ZM756 411 754 418 759 443 752 463 760 443 754 415ZM700 410 694 432 677 463 692 439 699 420ZM459 407 463 409 463 414 465 415 462 419 456 417 455 410ZM690 407 673 444 661 463 676 442 686 422ZM462 399 470 397 473 401 469 404 469 400 465 403ZM444 403 450 397 459 400 450 406ZM488 397 498 395 500 397 503 396 505 400 491 400ZM433 400 434 403 443 401 446 407 436 410 437 415 445 410 455 416 457 421 456 433 454 436 448 436 485 447 485 431 474 426 467 407 472 402 498 400 539 409 522 397 499 393 437 397ZM796 379 789 390 794 422 805 431 806 428 797 422 792 389 799 381 806 382 805 378ZM761 377 763 375 774 375 776 378 773 381 764 381ZM756 375 761 374 760 378 762 379 760 381 757 380ZM737 376 742 374 743 377 749 374 754 375 755 379 741 381ZM720 375 724 374 724 378 726 375 734 374 736 379 722 381ZM779 368 773 373 770 372 777 366ZM760 364 760 369 754 373 757 365ZM746 364 752 369 748 370 747 373 745 372ZM734 364 734 368 728 373 729 369 726 370 726 367 729 364 730 366ZM716 366 724 364 726 372 717 373ZM654 361 658 370 670 370 671 368 682 370 682 361 662 361 669 367 667 369 660 365 658 361ZM768 359 773 353 784 356 782 360 775 357ZM792 351 793 354 785 361 784 355ZM783 341 785 344 782 348 773 353 772 349 779 347 778 345ZM790 336 796 343 792 349 785 342 787 340 792 343 788 340ZM622 335 623 344 628 343 628 340 643 339 650 347 647 352 650 352 650 338ZM767 321 770 322 770 326 777 329 775 332 770 330 768 337 766 335ZM769 317 770 320 766 321 764 325 763 321ZM459 319 462 317 467 322 461 322ZM754 317 756 312 762 313 758 318ZM622 313 622 327 630 329 631 313ZM756 300 754 307 751 304 752 310 749 313 749 324 760 326 762 329 754 331 754 337 756 338 754 340 757 340 758 335 763 330 766 331 766 336 770 339 772 334 774 336 772 339 774 336 770 332 775 332 780 340 768 354 768 350 765 353 759 353 758 350 765 349 769 344 773 344 774 341 770 344 768 341 760 339 768 342 766 348 758 348 757 343 757 347 754 348 755 353 762 354 762 357 757 359 754 357 753 361 746 362 718 361 714 370 709 366 709 374 713 371 720 386 726 386 727 383 730 385 733 383 734 386 742 383 743 386 747 386 749 382 752 382 754 386 755 382 758 387 760 406 762 400 759 383 771 382 777 390 775 385 779 388 777 382 780 378 782 379 779 377 779 373 786 370 789 371 782 368 780 364 790 359 804 338 772 313 770 309 765 313 756 309 754 304ZM433 346 442 322 486 331 489 330 483 326 485 324 489 326 493 324 500 325 501 327 498 329 517 325 518 327 514 333 518 333 518 324 477 320 481 323 480 326 469 325 467 318 460 314 452 305 456 298 449 308 452 309 450 311 456 317 452 321 446 320 446 316 444 316 436 333ZM778 293 776 296 783 302 782 304 784 306 783 302 789 307 782 298 783 296 795 308 792 308 795 312 797 308ZM773 282 777 287 764 301 760 296ZM775 283 772 282 760 296 764 301 778 287ZM643 259 643 264 654 272 671 291 662 277ZM606 260 603 263 601 258 595 256 593 268 595 265 604 264ZM806 252 780 277 788 282 784 285 788 282 794 288 806 275ZM568 249 568 255 576 260 574 268 580 268 581 260 578 260 579 254 574 250 575 257 572 258ZM564 249 562 249 561 261 563 262ZM727 247 738 247 745 257 739 268 727 268 723 263 721 256ZM209 224 207 228 223 238 225 234ZM259 222 257 224 258 227 247 241 250 239 256 241 259 235ZM254 218 243 233 245 234 253 224ZM731 212 732 244 724 246 718 259 726 271 740 271 748 257 740 245 734 244 734 212ZM300 197 290 213 300 200ZM292 177 293 179 286 193 285 188 288 180ZM254 162 260 157 265 159 263 163ZM269 146 282 158 283 168 277 164 279 158 270 152 272 159 276 163 272 164 265 153ZM272 131 270 139 267 140 267 136ZM300 92 294 96 289 104 291 117 300 124 294 119 290 111 293 100 300 95ZM275 87 255 116 256 118 275 90ZM287 81 254 127 222 96 249 125 231 151 233 151 250 126 264 140 259 147 245 138 227 165 232 165 230 162 247 139 256 146 257 149 254 153 258 156 252 160 250 159 245 165 251 163 262 165 266 163 267 165 274 165 280 170 277 173 275 170 275 175 281 176 280 178 275 178 275 182 278 185 275 188 280 184 282 185 275 191 275 194 284 194 285 198 275 199 275 211 272 213 278 213 276 211 277 206 285 213 288 209 281 202 283 201 287 204 285 202 289 201 298 188 296 184 300 182 300 178 288 170 286 161 291 155 300 155 300 150 286 152 283 156 279 151 285 142 276 136 274 142 270 143 273 133 285 116 284 111 279 118 281 116 283 118 275 128 273 127 266 138 255 128 262 129 292 85ZM185 54 215 55 222 62 222 85 214 93 185 94 216 94 224 86 224 60 217 54Z','#f7f5ec')
 for(const line of ['M427 287L519 300L566 304L618 319L671 321','M438 404L510 394L548 364L596 343','M213 178L281 123L304 85','M790 264L748 321L692 348L700 385L667 423','M465 460L500 433L577 426L610 461L646 416']){
  path(line,paper,3.5)
 }
 const route='M305 110L350 66Q357 51 340 42L313 24Q300 17 289 30L171 200Q152 219 181 235L304 311L368 327L324 384Q311 403 335 410L410 429Q483 600 662 501L710 522L746 554Q759 568 769 559L806 519Q815 508 800 493L761 455L772 428L769 416L802 410L798 382L886 311Q904 295 875 269L818 226Q807 210 792 230L771 252L486 166Q472 163 463 175L426 228'
 for(const [col,w]of [['#222661',32],['#4d56bd',26],['#747cdc',11]])path(route,col,w)
 p.setLineDash([8,20]);path(route,'#b5bfed',1.7);p.setLineDash([])
 for(const [x,y,a]of [[206,135,-.96],[244,278,.59],[334,350,2.03],[541,540,.03],[755,556,-.94],[785,413,-.21],[850,342,-.86],[871,265,-2.43],[666,221,-2.86],[458,182,2]]){
  p.save();p.translate(x,y);p.rotate(a);path('M-4 -6L5 0L-4 6','#e5edff',2);p.restore()
 }
 for(const [s,x,y,w,h,c] of [
  ['フューチャー',226,176,50,9,'#42ad55'],['ライフゾーン',226,188,50,9,'#42ad55'],['Future Life Zone',225,201,55,7,'#42ad55'],
  ['交通',356,112,32,13,ink],['ターミナル',356,129,74,13,ink],['方面',356,146,32,13,ink],['Toward',356,164,39,9,ink],['Transportation',356,176,74,9,ink],['Terminal',356,188,43,9,ink],
  ['西ゲート',316,218,58,13,ink],['West Gate',316,234,55,10,ink],['西ゲートゾーン',351,258,82,11,'#48abce'],['West Gate Zone',351,272,72,8,'#48abce'],
  ['夢洲駅',813,285,45,13,ink],['Yumeshima',813,301,58,9,ink],['Station',813,313,38,9,ink],
  ['東ゲート',713,322,54,13,ink],['East Gate',713,339,52,10,ink],['東ゲートゾーン',715,364,79,11,'#e3486b'],['East Gate Zone',715,378,77,8,'#e3486b'],
  ['コネクティングゾーン',516,276,93,11,'#1c93b6'],['Connecting Zone',524,290,72,8,'#1c93b6'],
  ['静けさの森ゾーン',521,324,78,10,'#75a140'],['Silent Forest Zone',521,336,78,8,'#75a140'],
  ['セービングゾーン',448,357,75,11,'#dc8e45'],['Saving Zone',455,371,64,9,'#dc8e45'],
  ['エンパワーリングゾーン',566,378,102,11,'#419e78'],['Empowering Zone',577,392,85,8,'#419e78'],
  ['シグネチャーゾーン',489,417,81,11,'#bb5988'],['Signature Zone',495,430,70,8,'#bb5988']
 ]){
  rect(x-3,y-1,w+6,h+3,'#f9fcf5',2)
  text(s,x,y,w,h,c,670)
 }
 for(const [i,[u,v,x,y,w]]of [[305,110,28,54,195],[363,336,97,357,172],[665,501,825,526,166],[802,403,825,439,166],[733,258,691,136,169],[426,229,483,53,195]].entries()){
  const col=i?violet:pink
  const tail='M'+u+' '+v+'L'+Math.max(x+7,Math.min(x+w-7,u))+' '+(y+20)
  path(tail,paper,5);path(tail,col,2)
  p.save();p.translate(u,v);p.rotate(i===3?1.48:i===5?.55:0)
  if(i===3||i===5){rect(-24,-10,48,20,paper,10);rect(-21,-7,42,14,col,7)}
  else{
   path('M-8 -12L8 -12L15 0L8 12H-8L-15 0Z',paper)
   path('M-6 -9H6L11 0L6 9H-6L-11 0Z',col)
  }
  p.restore()
  rect(x-2,y-2,w+4,44,paper,8);rect(x,y,w,40,col,7)
  disk(x+14,y+11,9,paper);disk(x+14,y+11,7.3,col)
  text(String(i+1),x+11,y+6,6,10,paper)
  rect(x+9,y+24,10,8,paper,2);rect(x+12,y+30,4,7,paper)
  text(stops[i][0].slice(1)+stops[i][1],x+26,y+5,w-33,14,paper,650,2)
  text(stops[i][2]+' '+stops[i][3],x+26,y+23,w-33,11,paper,640,2)
 }
 rect(880,14,103,128,'#f7f9fb',5)
 for(const [i,row] of [['時計回り','Clockwise'],['反時計回り','Counterclockwise']].entries()){
  const y=23+i*57
  rect(896,y,69,10,i?'#7896d7':deep,2)
  text(row[0],883,y+15,96,12,deep,615,1);text(row[1],883,y+31,96,9,deep,560,1)
 }
 p.restore()
 rect(0,1196,1080,40,'#e4e0df')
 text('運行中のバス位置情報',22,1197,212,17,ink,620)
 text('Real-time Bus Location Information',22,1217,252,13,ink,570)
 rect(0,1236,1080,564,paper)
 path('M0 1236H1080V1274H386Q342 1274 324 1300L298 1322H0Z',violet)
 text('Fares and Payment Methods',713,1244,334,22,paper,600)
 text('料金・お支払い方法',28,1269,260,31,paper,665)
 for(const [i,[s,u]]of [['料金','（大人・子ども共通）'],['お支払い','方法']].entries()){
  const y=1432+205*i
  disk(121,y,77,'#ddebf7')
  text(s,54,y-30,134,26,ink,650,1);text(u,64,y+9,114,i?26:12,ink,590,1)
 }
 for(const [i,[s,t,z,e]]of [['1回利用','1 ride','400円','400 yen'],['1日乗り放題','1 day pass','1,000円','1,000 yen']].entries()){
  const x=223+269*i
  rect(x,1351,260,161,'#6782a6',12);rect(x+2,1353,256,157,paper,10)
  text(s,x,1364,260,29,ink,690,1);text(t,x,1400,260,19,ink,600,1)
  text(z,x,1431,260,36,ink,680,1);text(e,x,1477,260,19,ink,580,1)
 }
 rect(779,1354,248,34,violet,12);text('お求めは係員まで',789,1361,228,19,paper,630,1)
 path('M814 1430Q844 1399 982 1417L976 1472L837 1487Z','#aaca44')
 path('M814 1430Q856 1445 935 1436L918 1500Q847 1510 816 1489Z','#e8f3f4')
 text('e-Mover',828,1461,75,16,blue)
 for(const [i,[s,e]]of [['交通系IC','IC Cards'],['タッチ決済','Tap-to-Pay']].entries()){
  const x=209+i*426
  rect(x,1584,195,151,'#603987',12)
  text(s,x+8,1621,179,29,paper,665,1);text(e,x+8,1669,179,21,paper,620,1)
 }
 const notes=[[227,1522,"#293343","M259 15 268 15 268 13 260 13ZM212 14 232 15 228 13ZM200 15 209 14 202 13ZM191 15 189 13 176 15ZM129 14 134 15 132 13ZM109 14 124 15 112 15 110 13ZM96 13 95 15 97 15ZM69 13 70 15 72 15 71 13ZM311 13 312 15 325 13 326 14 326 12 316 12 313 14ZM283 13 278 12 275 14 272 13 271 15 273 13 274 15 282 15ZM256 14 253 14 251 12 249 14 244 13 239 15ZM368 14 366 11 361 11 358 13 356 11 352 14 350 13 350 11 342 13 329 12 329 15 334 13 337 14 339 12 340 14 347 12 351 14 362 14 365 12ZM297 11 297 14 299 15 301 13 303 15 308 14 307 12 299 13ZM286 12 287 15 293 15 294 13 289 14 287 11ZM43 6 45 5 46 7 44 9ZM19 6 23 6 21 8ZM271 5 273 4 274 6 273 7ZM235 5 239 5 237 7ZM149 4 151 7 151 5ZM235 3 235 8 241 7 240 3ZM209 3 209 6 211 9 213 9 215 7 213 4 214 3ZM191 3 192 5 190 8 196 9 197 4ZM183 3 183 8 187 9 187 4ZM93 4 93 9 101 9 100 3ZM85 3 83 9 89 9 89 3ZM73 4 76 5 77 8 72 8 74 10 78 10 79 4ZM51 4 52 6 50 9 58 9 59 4ZM38 7 39 9 45 10 48 8 48 5 46 3 42 3ZM31 10 34 7 36 7 34 5 37 3 28 3 31 5ZM17 4 18 6 16 9 26 10 26 3ZM6 4 5 10 14 10 13 3ZM1 3 0 10 3 8ZM346 2 344 5 342 3 342 6 347 6ZM326 3 327 6 332 5 331 2ZM300 3 301 7 314 7 315 5 317 8 316 5 313 4 313 2 308 2 307 7 305 2ZM293 2 292 3 297 8 295 5 297 3 298 4 297 2ZM285 3 285 7 291 7 290 2ZM268 5 272 8 275 6 277 8 282 8 282 2 277 2 275 5 271 2ZM260 2 260 6 265 8 266 3ZM251 4 252 7 258 8 257 2ZM244 2 243 6 247 8 249 4 248 2ZM226 3 228 5 226 8 228 7 231 9 232 5 230 4 233 3ZM224 4 221 2 217 5 217 7 223 8ZM206 3 199 3 200 9 201 7 206 9ZM163 4 165 10 170 6 173 9 179 9 178 2 172 3 171 6 167 2ZM154 3 154 9 160 9 160 3ZM147 7 145 6 145 4 143 5 141 2 139 4 134 4 134 9 138 9 142 5 144 9 147 9ZM131 3 123 3 123 9 130 9ZM103 4 104 9 116 9 115 7 113 8 111 6 111 2ZM68 2 62 3 64 4 63 6 61 6 64 8 63 10 70 6 68 5ZM371 2 371 6 382 6 378 1 377 6 375 5 376 3 374 1ZM364 1 364 6 368 6 368 1ZM357 1 357 5 361 6 361 2ZM352 1 349 4 349 6 354 7 354 2ZM336 1 334 5 336 7 339 7 339 2ZM318 2 319 7 325 7 324 2Z"],[220,1743,"#293343","M372 10 374 14 379 14ZM367 10 367 13 371 14ZM105 10 107 12 113 11ZM358 10 363 14 363 9ZM347 14 351 14 355 9 349 9ZM341 9 339 13 343 14 341 12 343 9ZM335 10 334 9 328 11 330 14 334 14ZM320 10 319 12 321 14 322 11 324 13 323 14 325 14 323 9ZM308 10 310 14 316 14 316 9ZM301 9 299 14 302 14 303 12 305 14 305 10ZM290 9 290 14 295 14 293 14ZM281 9 281 14 286 14 286 9ZM270 10 271 14 277 13 276 9ZM261 9 261 14 267 14 267 9 264 10 264 13 261 12ZM253 9 252 14 256 14 257 9ZM169 9 170 12 172 12 171 9ZM164 9 165 14 168 13ZM2 9 4 8 5 11 3 12ZM242 10 245 11 247 14 248 10 246 8ZM233 8 232 13 238 14 237 11 239 9ZM224 8 222 14 224 14 226 11 228 12 228 14 229 10ZM213 10 213 13 215 13 217 10 219 14 219 10 217 8ZM202 9 204 11 204 14 209 14 210 8ZM194 8 193 12 199 14 199 8ZM191 8 184 9 189 10ZM175 8 175 13 179 14 178 13 180 10 178 8ZM154 8 155 14 162 14 159 8 158 10ZM145 8 146 14 151 14 151 9ZM136 8 135 13 140 14 141 9ZM127 8 125 10 125 13 128 13 127 12 130 10 132 12 130 13 131 14 131 8ZM116 8 115 9 120 14 119 11 122 10 122 8ZM86 8 87 12 90 14 93 10 93 8ZM56 8 56 13 63 12 62 8 60 8 59 12ZM96 9 96 12 98 13 103 12 102 8 100 7ZM82 7 77 7 76 11 78 12 78 14 81 11 83 11ZM66 7 66 12 72 14 73 8ZM47 7 46 13 48 12 51 14 52 13 50 11 52 10 49 7ZM38 7 37 13 40 13 42 11 42 8ZM26 7 28 9 26 12 33 11 33 7ZM0 10 5 14 7 9 8 11 12 12 14 9 12 7 9 7 8 9 2 7ZM23 8 20 6 16 7 19 8 16 12 23 13ZM241 0 247 2 335 2 339 0Z"],[411,1651,"#b94b48","M80 30 79 32 82 34 83 32Z"],[411,1651,"#b9a65c","M28 29 22 31 28 32ZM66 7 64 13 68 17 75 17 79 12 75 6 70 5Z"],[411,1651,"#428f66","M35 5 33 11 34 16 46 17 47 16 43 7 41 5Z"],[411,1651,"#246095","M64 23 61 26 61 31 64 34 72 35 77 31 77 28 73 23ZM33 24 33 33 52 35 55 32 53 22 51 24 43 24 38 22 35 22ZM1 20 0 31 5 31 6 21ZM87 14 87 18 90 20 105 20 105 14 97 10 89 11ZM61 6 62 12 60 17 62 15 64 17 62 14 64 6ZM0 5 0 17 6 16 8 13 8 6Z"],[411,1651,"#ae3e65","M13 7 14 10 12 12 12 15 19 15 19 11 14 10 18 9 19 7Z"],[841,1642,"#b94b48","M66 31 69 37 72 37 71 32ZM62 13 63 24 67 26 71 24 72 18 70 14ZM77 6 75 5 69 8 65 8 76 8ZM26 3 26 7 29 6 30 8 62 8 57 8 53 4 51 7 46 3 46 7 39 5 30 6Z"],[841,1642,"#b9a65c","M47 3 51 6 53 3 55 6 61 6 63 8 65 6 69 7 71 5 76 4 68 5 65 3 62 5 55 5 52 3 49 5ZM28 3 30 5 39 4 46 6 45 3Z"],[841,1642,"#246095","M84 33 83 37 90 37 90 32ZM36 33 36 37 42 37 40 32ZM12 31 12 37 25 37 25 33 23 31ZM25 15 29 23 49 23 46 15 44 15 44 18 42 20 40 18 40 15 31 15 29 17ZM10 17 11 21 16 24 19 24 19 17 17 14ZM80 12 77 14 79 26 82 25 82 14ZM60 0 61 3 64 1 67 3 75 1ZM47 0 48 3 52 1 57 3 57 0ZM45 0 36 2 37 3 40 1 43 3ZM28 0 30 3 33 1Z"],[841,1642,"#ae3e65","M79 32 78 37 82 37 83 32ZM83 13 83 24 84 26 87 26 87 14ZM58 13 54 16 54 22 57 25 61 26 63 25 61 22 61 13Z"]]
 for(const [x,y,col,s]of notes){
  p.save();p.translate(x,y);p.scale(2,2);p.globalAlpha=.7;p.fillStyle=col;p.fill(new Path2D(s),'evenodd');p.restore()
 }
 text('1-Day',931,1439,32,13,paper)
 text('i',464,1595,18,46,'#8b6946',750)
 text('C',489,1607,52,36,'#b8293d',780)
 disk(504,1641,5,'#b8293d');disk(531,1641,5,'#b8293d')
 rect(849,1584,166,49,'#1d4d88',4)
 text('タッチ決済',863,1596,73,16,paper,660)
 p.restore()
 return a
}
function applyNorthTerminalSheet(S,light,mesh,grey,blue,sx,sy){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 tex.anisotropy=mobile?4:8
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const panel=new T.Mesh(mesh,mat)
 panel.name='西ゲート北・乗場案内'
 const set=moverPrint(S.near,panel,tex,k=>northTerminalSheet(k,mobile)),paint=panel.onBeforeRender
 const here=grey.p(0,0,1.6),eye=new T.Vector3()
 panel.onBeforeRender=function(r,s,c,g,m){
  if(m!==mat)return
  const distance=here.distanceToSquared(eye.setFromMatrixPosition(c.matrixWorld))
  set(distance);paint(r,s,c,g,m)
 }
 const front=new T.PlaneGeometry(140*sx,231*sy)
 const texCoord=front.attributes.uv
 for(let i=0;i<4;i++){
  const u=texCoord.getX(i),v=texCoord.getY(i)
  texCoord.setXY(i,(195+140*u)/352,1-(313-231*v)/552)
 }
 const lit=light.material(11,tex,[1,1,1])
 lit.side=T.FrontSide
 const display=new T.Mesh(front,lit)
 display.position.copy(blue.p(0,.149,1.313+(170-197.5)*sy))
 display.rotation.y=-.588
 display.name='西ゲート北・運行表示の液晶'
 display.onBeforeRender=function(r,s,c,g,m){
  if(m!==lit)return
  // 夜は発光部の白飛びを抑え、路線とゾーンの塗りを残す。
  const n=Math.min(1,light.uniforms.night.value+.67*light.uniforms.after.value)
  lit.uniforms.tint.value.set(1-.27*n,1-.295*n,1-.32*n)
  panel.onBeforeRender(r,s,c,g,mat)
 }
 S.near.add(display)
 S.near.add(panel)
}
function terminalPrint(S,light,grey,blue){
 const xyz=[],uv=[],indices=[]
 function quad(f,side,offset,y,w,h,x1,y1,x2,y2,shift=0){
   const k=xyz.length/3
   for(const j of [-1,1])for(const i of [-1,1]){
     const q=f.p(shift+side*i*w*.5,side*offset,y+j*h*.5)
     xyz.push(q.x,q.y,q.z);uv.push((i<0?x1:x2)/352,1-(j<0?y2:y1)/552)
   }
   indices.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 for(const s of [1,-1])quad(grey,s,.246,1.868,.977,3.04,2,2,174,548)
 // 液晶だけ材質11。名札・青い金属・通風口は同じ光らない材質10。
 // 液晶域を前板から切り抜く。文字面を重ねない。
 const sx=.946/170,sy=1.882/336
 for(const [l,t,r,b]of [[180,2,350,82],[180,313,350,338],[180,82,195,313],[335,82,350,313]]){
  quad(blue,1,.149,1.313+(170-(t+b)/2)*sy,(r-l)*sx,(b-t)*sy,l,t,r,b,((l+r)/2-265)*sx)
 }
 // 1167.68秒・1170.75秒。背面名札と直下の通気部は区別する。
 quad(blue,-1,.149,2.043,.756,.163,194,361,336,392)
 quad(blue,-1,.149,1.832,.756,.157,194,404,336,435)
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh.setIndex(indices)
 applyNorthTerminalSheet(S,light,mesh,grey,blue,sx,sy)
 printMoverWest(S,light,'西ゲート北・短辺の運行区分',.41,.586,grey.p(-.514,0,1.43),-Math.PI/2-.588,moverSideSheet)
}

function terminal(S,light){
 const a=.588
 // 低い仕切りと上屋の足。隣の柱や屋根へは延ばさない。
 const rail=frame(S,-603.941,-501.616,1.853)
 for(const [u,d] of [[-.28,.108],[.29,.106],[.501,.07]]){
   const p=rail.p(u,0)
   S.post(p.x,.602,p.z,d,1.204,d,iron)
   const width=u>.4?.14:.238
   S.post(p.x,.017,p.z,width,.034,width,foot)
   rail.occlude(u,0,.19,.19)
 }
 rail.stop(-.28,0,.484,0,.08)
 const pier=frame(S,-600.133,-501.829,a)
 S.post(-600.133,1.141,-501.829,.222,2.282,.222,iron)
 // ①の既設円柱は直径 .222。外周歩道の人体分 .245 は stop 側で加える。
 pier.stop(0,0,0,0,.111);pier.occlude(0,0,.223,.226)
 // 協会周囲320-4では上端に灰色の覆い。内部の機構は未同定。
 const x=-601.376,z=-499.955,base=frame(S,x,z,a)
 S.post(x,.41,z,.102,.82,.102,foot)
 const pos=[],idx=[],sides=24
 for(const [y,r,v] of [[.377,.193,-.02],[.49,.19,-.02],[.65,.123,-.03],[.695,.09,-.03],[.74,.086,-.03],[.845,.224,-.03],
   [.94,.274,-.022],[1.09,.302,-.018],[1.21,.301,-.01],[1.337,.265,.012],[1.435,.23,.055],[1.49,.195,.099],[1.537,.089,.121]]){
   for(let j=0;j<sides;j++){
     const angle=j*Math.PI*2/sides+.34*y,k=pos.length/3,l=k-j+(j+1)%sides
     const dr=r*(.95+.05*Math.cos(7*angle+3*y))
     pos.push(dr*Math.cos(angle),y,v+dr*Math.sin(angle))
     if(k>=sides)idx.push(k-sides,k,l,l,l-sides,k-sides)
   }
 }
 const last=pos.length/3
 pos.push(0,1.54,.122,0,.388,-.02)
 for(let i=0;i<sides;i++){
   const j=(i+1)%sides
   idx.push(last-sides+i,last,last-sides+j,i,j,last+1)
 }
 const profile=new T.BufferGeometry()
 profile.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 profile.setIndex(idx);profile.computeVertexNormals()
 const body=new T.Mesh(profile,light.material(13,null,[.718,.73,.77]))
 body.position.set(x,0,z);body.rotation.y=-a;body.name='西交通・灰色の覆い'
 S.plot.add(body);base.stop(0,0,0,0,.313);base.occlude(0,0,.206,.206)
 const blue=frame(S,-598.778,-498.185,a)
 blue.box(0,.184,0,.141,.368,.154,foot)
 blue.box(0,.348,0,.218,.099,.214,iron)
 blue.box(0,1.313,0,.972,1.914,.29,0x164988)
 blue.stop(-.402,0,.402,0,.145);blue.occlude(0,0,.348,.2)
 const grey=frame(S,-598.418,-496.866,a)
 grey.box(0,.16,0,.98,.32,.445,foot)
 grey.box(0,1.868,0,1.022,3.096,.485,0xd8d9db)
 for(const u of [-.501,.501])grey.box(u,1.868,0,.022,3.096,.495,foot)
 for(const y of [.33,3.406])grey.box(0,y,0,1.04,.024,.51,iron)
 terminalPrint(S,light,grey,blue)
 grey.stop(-.414,0,.414,0,.244);grey.occlude(0,0,.98,.445)
}

// West-15、隣接933、940。West-15の拡大で60m。短辺の図は他の柱も参照し英訳と時刻は元の画線。
function westPassage(S,light){
 const a=1.85179,{p,box,occlude,stop}=frame(S,-406.775,-173.82,a)
 box(0,.157,0,.86,.314,.4,iron)
 box(0,1.82,0,1,3.016,.48,white)
 for(const y of [.318,3.32])box(0,y,0,1.016,.022,.49,iron)
 for(const i of [-1,1]){
   for(const j of [-1,1])box(.493*i,1.82,.235*j,.017,3,.017,iron)
   printMoverWest(S,light,'西通路・乗場誘導'+i,.972,2.974,p(0,.243*i,1.82),(i<0?Math.PI:0)-a,(k,m)=>moverBoardWest(k,m,1,i))
 }
 printMoverWest(S,light,'西通路・短辺の掲示',.43,.51,p(.503,0,1.365),Math.PI/2-a,moverSideSheet)
 occlude(0,0,.9,.43);stop(-.26,0,.26,0,.24)
}

// 932-0の格子面と933-0の赤い面は同じ車輪付き設備。発光・再生は確認なし。
function westPanel(S,light){
 const a=2.0281,{p,box,occlude,stop}=frame(S,-412.736,-169.399,a)
 const dark=0x17191e,cream=0xe9dac9,red=0xb21b44
 box(0,1,.0,1.53,1.49,.1,dark)
 box(0,.309,-.41,1.53,.14,.78,dark)
 box(0,.418,-.41,1.4,.041,.71,cream)
 box(0,.442,-.402,1.4,.013,.674,red)
 box(0,.958,-.064,1.4,1.06,.035,cream)
 box(0,.958,-.089,1.4,1,.017,red)
 box(.54,1.26,-.1,.225,.3,.006,0x5cacca)
 box(-.463,1.365,-.1,.362,.144,.006,white)
 box(0,1.83,-.09,.55,.2,.25,dark)
 box(0,1.969,-.5,1.55,.07,1.085,dark,.231)
 box(0,2.012,-.5,1.45,.024,1.04,0xb6bdc0,.231)
 S.post.bar(p(0,-.21,1.765),p(-.08,-.32,1.505),.117,white)
 S.post.bar(p(-.08,-.32,1.505),p(-.124,-.38,1.363),.203,0xd3d5d4)
 for(const i of [-1,1]){
   const u=i*.742
   S.post.bar(p(u,0,.18),p(u,0,1.84),.062,dark)
   S.post.bar(p(u,-.704,.16),p(u,-1,2.092),.06,dark)
   S.post.bar(p(u,-.78,.73),p(u,-.06,.73),.038,dark)
   box(u,.416,-.42,.055,.096,.81,dark)
   box(.656*i,1.68,.054,.145,.056,.008,0x4687a8)
 }
 for(const v of [0,-.668]){
   box(-.745,.138,v,.054,.276,.054,dark)
   box(.691,.113,v,.226,.092,.226,dark,Math.PI/2,S.post)
   box(.691,.113,v,.117,.096,.117,foot,Math.PI/2,S.post)
 }
 const panel=face(S,light,'西通路・黒い格子面',new T.PlaneGeometry(1.345,1.075),512,408,c=>{
   c.fillStyle='#c0c5cc';c.fillRect(0,0,512,408)
   c.fillStyle='#797e84';c.fillRect(9,8,494,392)
   for(let i=0;i<8;i++)for(let j=0;j<6;j++){
     const x=10+i*61.6,y=9+j*65.2
     c.fillStyle='#101219';c.fillRect(x,y,60,63.8)
     c.fillStyle='#373c42';for(let k=1;k<3;k++)c.fillRect(x+20*k,y,1,63)
   }
 })
 panel.position.copy(p(0,.056,1.052));panel.rotation.y=-a
 occlude(0,-.36,1.5,.85);stop(-.361,-.36,.361,-.36,.425)
}

// 06OC95870B・871BとWest-40。2基の地図は互いに別で、見えた面だけ作図。
// 06OC95880E の鉛直面。長辺は施工写真側が全体図、Sora-07 の側が周辺図。
// Sora-07 と Sora-09 の短辺は同じポーズの反転ではない。
// 調和は06OC95993A。逆立ちを正面に見るとポルトガル館が後ろ。全体図と周辺図の向きは空と逆。
function skyInformation(S,light,harmony=false){
 const [x,z,a,site]=harmony?[173.8452,192.2178,-.6882642,'調和の広場']:[48.5704,-267.9728,.2068294,'空の広場']
 const {box,p,occlude,stop}=frame(S,x,z,a)
 const focus=mapPanelFocus(globalThis.matchMedia?.('(max-width: 800px), (pointer: coarse)')?.matches)
 S.near.userData.westGuideFocus=focus
 box(0,.15,0,1.64,.30,.816,0x454552)
 box(0,1.347,0,1.762,2.079,.904,white)
 for(const y of [.308,2.387])box(0,y,0,1.785,.025,.924,iron)
 for(const edge of [-1,1]){
   for(const j of [-1,1])box(.875*edge,1.347,.445*j,.019,2.06,.021,iron)
   const full=harmony?edge<0:edge>0
   const main=c=>skyPage(c,!full,harmony)
   const page=face(S,light,site+(full?'・全体図':'・周辺図'),new T.PlaneGeometry(1.727,2.044),896,1024,main)
   page.position.copy(p(0,edge*.455,1.347));page.rotation.y=(edge<0?Math.PI:0)-a
   focusMap(focus,page,896,1024,main)
   // Chowa-12 の反対面はマーク以下が9×13画素。情報記号だけ保持。
   const side=c=>skySide(c,edge>0,harmony?(edge<0?0:-1):null)
   const info=face(S,light,site+(edge>0?'・短辺東':'・短辺西'),new T.PlaneGeometry(.865,2.044),448,1024,side)
   info.position.copy(p(.884*edge,0,1.347));info.rotation.y=edge*Math.PI/2-a
   focusMap(focus,info,448,1024,side)
 }
 stop(-.44,0,.44,0,.452);occlude(0,0,1.66,.84)
}
function westGateSigns(S,light){
 const focus=mapPanelFocus(globalThis.matchMedia?.('(max-width: 800px), (pointer: coarse)')?.matches)
 S.near.userData.westGuideFocus=focus
 for(const [x,z,a,k,sign] of [[-600.791,-240.955,.581,'奥',1],[-592.432,-234.784,2.231,'手前',-1]]){
   const {box,p,occlude,stop}=frame(S,x,z,a)
   box(0,.15,0,1.62,.3,.815,0x414351)
   box(0,1.347,0,1.756,2.08,.904,white)
   for(const y of [.309,2.389])box(0,y,0,1.766,.024,.914,iron)
   for(const i of [-1,1])for(const j of [-1,1])box(.871*i,1.347,.445*j,.02,2.06,.021,iron)
   const front=face(S,light,'西門・地図'+k,new T.PlaneGeometry(1.717,2.044),896,1024,c=>westGatePage(c,k))
   front.position.copy(p(0,-.455,1.347));front.rotation.y=Math.PI-a
   focusMap(focus,front,896,1024,c=>westGatePage(c,k))
   // 周辺図は両側に指差し。全体図の右は片脚。全体図左は9月16日の写真で右半分しか見えないため従来の版を維持。
   for(const edge of [sign,-sign]){
    const draw=k==='奥'&&edge===1?c=>westGatePage(c,'短辺'):c=>westSide(c,k==='奥')
    const info=face(S,light,'西門・案内記号'+k+(edge===sign?'':'の反対側'),new T.PlaneGeometry(.865,2.044),352,816,draw)
    info.position.copy(p(.881*edge,0,1.347));info.rotation.y=edge*Math.PI/2-a
    focusMap(focus,info,448,1024,draw)
   }
   stop(-.426,0,.426,0,.452);occlude(0,0,1.64,.83)
 }
 // 同日の測量には残らない手前の仮設札。957-0の四隅と反対の脚で推定。
 const a=-1.024,{box,p,occlude,stop}=frame(S,-596.731,-240.34,a)
 const b=.312,h=1.318,tilt=Math.atan(b/h)
 for(const side of [-1,1]){
   for(const i of [-1,1]){
     S.bar.bar(p(i*.382,side*b,.014),p(i*.382,0,h),.032,white)
     occlude(i*.382,side*b,.053,.053)
   }
   box(0,.024,b*side,.761,.014,.016,white)
   box(0,.758,side*b*(1-.758/h),.738,1.085,.019,white,-side*tilt)
   box(0,.226,side*b*(1-.226/h),.775,.033,.032,white,-side*tilt)
 }
 box(0,h,0,.795,.036,.06,foot)
 box(0,.064,0,.448,.128,.24,0x767777)
 box(0,.15,0,.301,.044,.11,foot)
 const f=face(S,light,'西門・脚付掲示',new T.PlaneGeometry(.72,1.048),240,352,c=>{
   c.fillStyle='#f5f3f4';c.fillRect(0,0,240,352)
   c.fillStyle='#9e6c7c';c.fillRect(7,43,83,6)
   c.fillStyle='#504d5a';c.fillRect(55,56,18,13)
   c.fillStyle='#32749e';c.fillRect(5,139,230,16)
   c.fillStyle='#e5e7ec';c.fillRect(83,174,145,142)
   c.fillStyle='#d0d5df';c.fillRect(83,174,145,17)
 })
 f.position.copy(p(0,b*(1-.758/h)+.013,.758));f.rotation.set(-tilt,-a,0,'YXZ')
 stop(-.092,0,.092,0,.313);occlude(0,0,.45,.25)
}

// West-40は会期9月16日来場の記録から両方向の行先を作図。West-21は青帯の数字を継続照合。
function westGuide(S,light,gate){
 const [x,z,a,h]=gate?[-598.58,-239.8,.583,3.34]:[-334.008,-154.141,2.028,3.85]
 const {box,p,occlude,stop}=frame(S,x,z,a),y=(h+.328)/2
 box(0,.164,0,1.092,.328,.405,0x444650)
 const width=gate?1.159:1.2
 box(0,y,0,width,h-.328,.48,white)
 for(const t of [.329,h])box(0,t,0,width+.008,gate?.03:.023,.497,iron)
 for(const u of [-1,1])for(const v of [-.233,.233])box(u*(gate?.565:.593),y,v,gate?.032:.019,h-.33,.019,iron)
 occlude(0,0,1.12,.436);stop(-.36,0,.36,0,.24)
 const f=face(S,light,gate?'西門・誘導':'球体前・誘導',new T.PlaneGeometry(gate?1.099:1.163,h-.356),448,gate?1140:1328,gate?westPlazaGuide:c=>{
   c.fillStyle='#f5f5f5';c.fillRect(0,0,448,c.canvas.height)
   function arrow(x,y,t){
     c.save();c.translate(x,y);c.rotate(t);c.lineWidth=7;c.lineJoin='round'
     c.strokeStyle='#2a2c39';c.beginPath();c.moveTo(-32,0);c.lineTo(32,0);c.lineTo(6,-24);c.moveTo(32,0);c.lineTo(6,24);c.stroke();c.restore()
   }
   function badge(x,y,w,col,letter){
     c.fillStyle=col;c.beginPath();c.roundRect(x-42,y-42,w,84,42);c.fill()
     if(letter){c.fillStyle='#fff';c.font='bold 48px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(letter,x,y+2)}
   }
   const green='#89bc5e',blue='#36618d'
   function rule(y){c.fillStyle='#b7bac1';c.fillRect(24,y,400,2)}
     arrow(59,62,-Math.PI/2);badge(64,159,84,green,'L')
     rule(538);arrow(63,613,Math.PI);badge(65,700,181,blue,'W')
     rule(840);arrow(383,893,0);badge(288,977,137,blue,'W')
 })
 f.position.copy(p(0,-.243,y));f.rotation.y=Math.PI-a
 if(gate)focusMap(S.near.userData.westGuideFocus,f,1120,3072,westPlazaGuide,3072)
}


// W07南の独立柱。West-44、06OC95871E。西口広場・よしもと前とは異なる柱。
function westRingPost(S,light){
 const a=1.575,x=-317.976,z=-187.918
 const {box,p,occlude,stop}=frame(S,x,z,a)
 const wide=1.164,depth=.476,h=3.862,base=.291,y=(h+base)*.5
 box(0,base*.5,0,1.061,base,.398,0x434551)
 box(0,y,0,wide,h-base,depth,white)
 for(const level of [base,h])box(0,level,0,wide+.016,.024,depth+.018,iron)
 for(const u of [-1,1])for(const v of [-1,1])box(.572*u,y,.231*v,.023,h-base,.023,iron)
 occlude(0,0,wide,depth);stop(-.346,0,.346,0,.238)
 const draw=c=>westPlazaGuide(c,westRingGuide)
 const f=face(S,light,'西・大屋根外の三段案内',new T.PlaneGeometry(1.12,3.55),184,584,draw)
 f.position.copy(p(0,.240,y));f.rotation.y=-a
 const focus=mapPanelFocus(globalThis.matchMedia?.('(max-width: 800px), (pointer: coarse)')?.matches)
 S.near.userData.westGuideFocus=focus
 focusMap(focus,f,968,3072,draw,3072)
}

// 951-0の正面と951-1の斜め。一般施設207のガラス面の位置に合わせる。
// 入口、窓、厨房、店内の什器は変更しない。8枚を一つの近景メッシュにまとめる。
// 位置は、右から氷・戸口・持ち帰りの窓と並ぶ951-0の区画を、柱型の間の区画（右の柱型は局所-15.5m）に合わせた。
function westShopWindow(S,light){
 const angle=Math.atan2(-.667,-1),{p}=frame(S,-619.862,-213.754,angle)
 const xyz=[],uv=[],indices=[]
 const centers=[-20.16,-19.06,-17.96,-16.85,-15.75,-14.64,-8.09,-7.02]
 for(const [i,u]of centers.entries()){
   const w=[.93,.957,.913,1.005,1.034,1.012,.982,.996][i]
   const b=.117,h=i<3?1.236:i===7?1.826:2.148
   const start=xyz.length/3
   for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
     xyz.push(...p(u+(x-.5)*w,.013,b+y*h).toArray())
     uv.push((i*208+1+x*206)/1664,(1+y*(i<3?212:i===7?322:382))/384)
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 face(S,light,'西門・店頭のメニュー',geo,1664,384,c=>{
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,color)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=color;c.fill()}
   const red='#bd2542',dark='#302b3b',cream='#fff6d7',green='#8db550',blue='#194f84'
   function title(s,x,y,size,col=dark,max=193){
     c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
     c.lineWidth=size*.07;c.strokeStyle=col===cream?dark:'#f2f2eb';c.strokeText(s,x,y,max)
     c.fillStyle=col;c.fillText(s,x,y,max)
   }
   function vertical(s,x,y,size,col){
     Array.from(s).forEach((k,i)=>title(k,x,y+i*size,size,col))
   }
   function bowl(x,y,r,fruit,base){
     oval(x,y+24*r,68*r,23*r,'#d1d9df')
     oval(x,y+14*r,60*r,29*r,base)
     oval(x,y,61*r,19*r,'#fcf3eb')
     oval(x,y-9*r,53*r,28*r,fruit)
     oval(x+4*r,y-26*r,41*r,18*r,fruit)
     oval(x-5*r,y-39*r,24*r,15*r,fruit)
     for(const [i,j]of [[-23,-29],[21,-19],[3,-42],[-5,-8]])oval(x+i*r,y+j*r,10*r,5*r,'#fffef374')
   }
   function cone(x,y,r,color){
     c.beginPath();c.moveTo(x-r*.62,y);c.lineTo(x+r*.62,y);c.lineTo(x,y+r*1.55);c.fillStyle='#ab7540';c.fill()
     for(let i=0;i<4;i++)oval(x,y-i*r*.34,r*(.72-i*.13),r*.35,color)
   }
   for(let i=0;i<8;i++){
     c.save();c.translate(i*208,0);c.beginPath();c.rect(0,0,208,384);c.clip()
     rect(0,0,208,384,'#b4dbe9')
     for(let x=0;x<208;x+=48)for(let y=0;y<384;y+=48){
       rect(x,y,24,24,'#f9f9f983');rect(x+24,y+24,24,24,'#f9f9f983')
     }
     rect(0,338,208,46,'#47883d')
     for(let x=0;x<208;x+=13){rect(x,338,7,46,'#87bc52');rect(x+1,338,2,46,'#acd476')}
     if(i===0){
       rect(42,222,114,104,'#eec354');rect(42,213,114,26,cream)
       for(let x=55;x<156;x+=26)oval(x,214,16,10,'#fff7eb')
       title('生',99,265,40,blue);vertical('生ビール',181,195,27,dark);title('Draft Beer',97,308,23)
     }else if(i===1){
       bowl(92,278,1.2,'#e7c376','#4b2730')
       for(const [x,y,col]of [[51,235,'#cf4b26'],[98,242,'#64332c'],[121,218,'#f4ad4a'],[69,253,'#f9d9aa']])oval(x,y,21,21,col)
       vertical('あんみつ',174,192,32,dark);title('Anmitsu',83,320,24,cream)
     }else if(i===2){
       bowl(97,277,1.18,'#fa8da6','#ae4854');oval(48,274,23,29,'#eede97')
       title('氷',164,198,37,red);vertical('かき氷',167,238,31,red);title('Shaved Ice',87,316,22,cream)
     }else if(i===3){
       rect(0,0,208,158,'#f4e7de')
       oval(85,62,75,40,cream);oval(101,62,55,33,'#945c38')
       vertical('カレーライス',176,18,17,dark);title('Curry rice',67,103,19)
       title('食事',50,138,40,red);title('メニュー',151,127,17);title('Meal',145,150,18)
       bowl(93,272,1.23,'#ebd578','#cdddd2');oval(82,239,24,11,red)
       vertical('冷やし中華',174,195,28,dark);title('Cold noodle',81,321,19)
     }else if(i===4){
       rect(0,0,208,337,'#e8cadd')
       for(let j=0;j<3;j++){
         rect(15,41+j*25,167,4,'#9b6a39')
         for(let k=0;k<4;k++)oval(35+k*30,43+j*25,15,14,j===0?'#c98d4e':'#a26634')
       }
       title('DANGO',74,106,22);vertical('だんご',179,40,22,dark)
       bowl(89,214,1.13,'#a79d63','#4d4850')
       for(const [x,y]of [[43,209],[75,175],[108,189]])rect(x,y,28,31,'#718346')
       vertical('わらびもち',173,154,26,dark);title('わらびもち',104,292,25);title('WARABI-MOCHI',102,320,19)
     }else if(i===5){
       rect(0,0,208,338,'#523c39');rect(0,0,208,76,'#322a3b')
       title('芭蕉堂',111,48,35,cream)
       oval(81,226,77,65,'#b88260');oval(66,253,58,20,'#7c5440')
       bowl(68,294,.79,'#899360','#533931');vertical('わらびもち',169,184,25,cream)
     }else if(i===6){
       title('氷',83,71,78,red);vertical('かき氷',175,28,28,red)
       rect(8,117,122,42,blue);title('TAKE OUT',69,141,19,cream,116)
       for(const [j,col]of ['#edb138','#99b660','#904936','#e2a53e','#cb454b','#98b95d'].entries())
         bowl(34+j%3*67,211+Math.floor(j/3)*76,.49,col,'#f7f4ed')
       bowl(167,142,.48,'#eed967',dark)
     }else{
       rect(0,61,208,79,blue);title('Souvenirs',111,109,29,cream)
       bowl(52,201,.68,'#af4747',cream);bowl(149,210,.55,'#e6b257',cream)
       cone(42,300,22,'#d8726e');cone(97,300,22,'#fcf2e7');cone(159,288,31,green)
     }
     c.restore()
   }
 })
 const windowAds=()=>{
 const xyz=[],uv=[],indices=[]
 // 949〜952。窓下・欄間・縦長を分け、間のガラスと扉を残す。
 // 950の土産店の戸口は採寸済みの局所-8.64m。右に札一枚と柱型、左に五区画で柱型という並びで決まる。
 // 芭蕉堂はその左の七区画、952の飲食店は棟の左端から数えた。949の三枚は元の位置で写真と合う。
 const ads=[
  [-9.69,2.43,2.17,.62,'芭蕉堂'],[-13.42,1.12,1.02,1.05,'餅'],[-12.35,1.12,.91,1.05,'餅'],
  [-4.64,.46,.76,1.66,'べんとう'],[-1.23,.36,.83,1.54,'おみやげ'],[2.18,.36,.83,1.54,'英'],
  [.45,2.43,2.04,.62,'眉'],[17.05,.36,.86,1.54,'土産'],[18.65,2.43,2.03,.62,'眉'],
  [-28.08,.11,1.01,.87,'ソフト'],[-26.96,.11,1.01,.87,'氷'],[-25.83,.11,.95,.87,'杯'],
  [-24.58,.11,1.01,.87,'肉'],[-23.47,.11,1.01,.87,'パン'],
  [-28.08,1.96,1.01,.37,'キン'],[-26.96,1.96,1.01,.37,'キン'],
  [-30.33,.12,.98,2.18,'DRY'],[-31.46,.12,.95,2.18,'果汁'],[-32.58,.12,.94,2.18,'柑橘'],
  [-33.71,.12,1.01,2.18,'カレー'],[-38.21,.12,1,2.18,'DRY'],[15.96,.1,.99,2.19,'販売中']
 ]
 const columns=8,rows=3
 for(const [i,[u,b,w,h]] of ads.entries()){
   const start=xyz.length/3
   for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
     xyz.push(...p(u+(x-.5)*w,.025,b+y*h).toArray())
     uv.push(((i%columns)*144+2+x*140)/(columns*144),1-(Math.floor(i/columns)*272+270-y*268)/(rows*272))
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 const signs=new T.BufferGeometry()
 signs.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 signs.setAttribute('uv',new T.Float32BufferAttribute(uv,2));signs.setIndex(indices)
 face(S,light,'西店舗・欄間と連続広告',signs,columns*144,rows*272,c=>{
   const ink='#252029',gold='#edbb24',paper='#fff9e9'
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function dot(x,y,w,h,col,a=0){
     c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=col;c.fill()
   }
   function word(t,x,y,h,col,w=134){
     c.font='bold '+h+'px sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
   }
   function down(t,x,y,h,col){Array.from(t).forEach((s,i)=>word(s,x,y+i*h,h,col))}
   function cup(x,y,w,h,col){
     box(x-w/2,y,w,h,'#efe4c3');box(x-w*.45,y+3,w*.9,h-6,col)
     box(x-w*.34,y+5,w*.08,h-10,'#ffffff78')
     dot(x,y,w*.5,h*.07,paper);dot(x,y+h,w*.49,h*.04,'#d7bf91')
   }
   for(const [i,[,,,,tag]]of ads.entries()){
     c.save();c.translate(i%columns*144,Math.floor(i/columns)*272)
     c.beginPath();c.rect(0,0,144,272);c.clip()
     box(0,0,144,272,paper)
     if(tag==='販売中'){
       word('ミャクミャク',72,49,22,'#a22443')
       word('焼き',104,72,23,'#b5293f',66)
       word(tag,100,105,22,ink,82)
       box(28,151,73,31,'#cd193c')
       c.beginPath();c.moveTo(96,126);c.lineTo(139,166);c.lineTo(96,206);c.closePath();c.fill()
     }else if(tag==='眉'){
       for(const s of [-1,1]){
         dot(72+s*42,58,27,14,'#692524',s*.8)
         dot(72+s*41,172,29,34,'#889390',s*.83)
         dot(72+s*31,140,6,21,'#353b3d')
       }
     }else if(tag==='芭蕉堂'){
       box(0,0,144,272,'#302333')
       for(const s of [-1,1])dot(23+s*5,137,7,74,'#619673',s*.08)
       c.scale(1,3.5);word(tag,88,40,30,paper,93)
     }else if(tag==='おみやげ'||tag==='英'||tag==='土産'){
       const jp=tag==='おみやげ'
       if(jp)down(tag,72,63,50,ink)
       else word(tag==='英'?'SOUVENIRS':'おみやげ',72,47,tag==='英'?18:24,ink)
       const areas=['OSAKA','KYOTO','SHIGA','NARA','HYOGO','WAKAYAMA']
       areas.forEach((s,j)=>{
         const x=jp?(j<3?23:121):tag==='英'?72:39+66*(j%2)
         const y=jp?78+j%3*71:tag==='英'?82+j*33:174+Math.floor(j/2)*37
         c.beginPath();c.roundRect(x-(jp?15:tag==='英'?60:32),y-(jp?33:15),jp?30:tag==='英'?120:64,jp?66:30,14)
         c.fillStyle=gold;c.fill()
         if(tag==='土産'){
           c.fillStyle=gold;c.beginPath();c.roundRect(8+j*22,71,19,69,9);c.fill()
         }
         if(!jp)word(s,x,y,tag==='英'?14:10,ink,tag==='英'?113:60)
       })
     }else if(tag==='べんとう'){
       box(0,0,144,272,'#cc9937');down(tag,72,60,48,'#492615')
     }else if(tag==='キン'){
       box(0,0,144,272,'#a52134');c.scale(1,2.6);word(tag,72,54,65,paper)
     }else if(tag==='DRY'||tag==='杯'){
       const dry=tag==='DRY'
       if(dry)box(0,0,144,272,'#191920')
       cup(72,61,73,137,'#efac22')
       if(dry){word('DRY',72,76,23,'#972231');word('辛口〈生〉',72,239,18,'#cfecff')}
     }else if(tag==='カレー'){
       box(0,0,144,272,'#442327')
       for(let y=50;y<270;y+=83){
         dot(30,y,60,38,paper);dot(23,y,48,30,'#6e371f')
         for(let j=0;j<5;j++)dot(10+j*11,y+9*Math.sin(j),8,6,'#a55b32')
       }
       down('タンドリーチキン',116,31,26,gold);down('フェア',86,217,15,gold)
     }else if(tag==='果汁'||tag==='柑橘'||tag==='氷'||tag==='ソフト'){
       const split=tag==='果汁'||tag==='柑橘'
       box(0,0,144,272,'#284934')
       for(let j=0;j<10;j++)dot(j*16,24+18*Math.sin(j),18,19,j%2?'#799239':'#526c3c')
       c.save();if(split)c.scale(1,.52)
       dot(74,209,60,58,paper)
       for(let j=0;j<7;j++)dot(72,183-j*16,56-j*6,24,'#fff4da')
       if(tag==='柑橘'||tag==='氷'){
         for(let j=0;j<9;j++)dot(27+j%3*36,125+35*Math.floor(j/3)+12*Math.cos(j),17,19,j%2?'#ec8b20':'#f7b447')
       }else{dot(66,228,63,24,'#ad662d');dot(115,141,7,85,'#bf7b37',.16)}
       c.restore()
       if(split){box(0,145,144,127,'#e9e0c4');cup(82,174,55,86,gold);if(tag==='果汁')cup(36,164,40,93,'#bc2738')}
     }else if(tag==='パン'){
       dot(71,135,39,129,'#dba366',.4);dot(71,135,19,112,'#a74b22',.4)
       for(let j=0;j<7;j++)dot(40+j*10,213-j*26,18,5,'#fff3ce',.16)
     }else{
       const meat=tag==='肉'
       box(0,0,144,272,meat?'#442929':'#393332')
       dot(72,150,78,101,meat?'#78381e':'#dfbd8a')
       for(let j=0;j<9;j++)dot(23+j%3*48,93+57*Math.floor(j/3),21,26,meat?'#b76537':'#ac7541',.25)
     }
     c.restore()
   }
 })
 }
 windowAds()
}

// 西門のマーケット前。公式949〜953、964と現地の10cm点群。
// 門内の店の直線を基準にする。写真で見える座板の湾曲と脚、傘の骨の断面は推定。
function terraceGeometry(type){
 const xyz=[],uv=[],idx=[]
 const quad=(a,b,c,d)=>{
  let i=xyz.length/3
  for(const p of [a,b,c,d]){xyz.push(...p);uv.push(p[0],p[2])}
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function band(a,b){
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    quad(a[i],a[j],b[j],b[i])
  }
 }
 function cover(loop,centre){
  for(let i=0;i<loop.length;i++){
    const j=xyz.length/3
    for(const p of [centre,loop[i],loop[(i+1)%loop.length]]){xyz.push(...p);uv.push(p[0],p[2])}
    idx.push(j,j+1,j+2)
  }
 }
 function rect(x,y,z,w,d){
   return [[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]]
 }
 function beam(x,y,z,w,h,d){
   const a=rect(x,y-h/2,z,w/2,d/2),b=rect(x,y+h/2,z,w/2,d/2)
   band(a,b);quad(...b);quad(...a.reverse())
 }
 if(type===0){
   // 各傘は独立した四角い膜が四枚。縫い目の中央は骨に沿い、辺の間にたわみを残す。
   const edge=r=>{
    const pts=[]
    for(let j=0;j<4;j++){
     const a=-j*Math.PI/2
     for(let i=-2;i<2;i++){
      const x=i*.5*r,z=r-(Math.abs(i)===1?.025:0)
      pts.push([Math.cos(a)*x-Math.sin(a)*z,2.895-.372*r-(i===0?0:Math.abs(i)===1?.068:.085),Math.cos(a)*z+Math.sin(a)*x])
     }
    }
    return pts
   }
   const edge1=edge(1.495),edge2=edge(.856)
   cover(edge2,[0,2.9,0]);band(edge1,edge2)
   band(edge1.map(([x,y,z])=>[x*.999,y-.027,z*.999]),edge1)
 }else if(type===1){
   // 木の卓。共通の木目を天板・幕板・脚に使う。
   beam(0,.724,0,.88,.042,1.26)
   for(const i of [-1,1]){
    beam(i*.379,.668,0,.036,.074,1.096)
    beam(0,.668,i*.563,.711,.074,.034)
    for(const j of [-1,1]){
     const a=rect(i*.389,0,j*.575,.018,.018),b=rect(i*.38,.706,j*.563,.029,.029)
     band(a,b)
    }
   }
 }else if(type===3){
   // 693-0の二人掛け。左右の座板は別々、長辺の木部を中央の脚で支える。
   for(const u of [-.27,.27]){
     const loop=(y,r)=>Array.from({length:14},(_,j)=>{
       const a=-j*Math.PI/7,c=Math.cos(a),s=Math.sin(a)
       return [u+.257*r*c*(1-.08*s),y+.017*c*c,.201*r*s*(1-.13*c*Math.sign(u))]
     })
     const low=loop(.398,.965),high=loop(.428,1)
     cover(high,[u,.421,0]);band(low,high);cover(low.reverse(),[u,.398,0])
   }
   // 薄くなる脚先と、湾曲した幕板の内側の抜けを残す。
   for(const v of [-.149,.149]){
     const path=[[-.542,.005,-.519,.005],[-.536,.162,-.495,.162],[-.508,.314,-.454,.247],[-.438,.39,-.391,.295],[-.277,.402,-.275,.315],[-.139,.39,-.155,.305],[-.063,.382,-.089,.261],[-.035,.382,-.043,.171],[-.014,.382,-.014,.005]]
     const seq=path.concat(path.slice(0,-1).reverse().map(([x,y,q,h])=>[-x,y,-q,h]))
     let prev
     for(const [x,y,q,h]of seq){
       const loop=[[x,y,v-.019],[q,h,v-.019],[q,h,v+.019],[x,y,v+.019]]
       if(prev)band(prev,loop)
       prev=loop
     }
   }
   for(const x of [-.36,.36])beam(x,.382,0,.058,.042,.342)
 }else{
   // 鞍形の座面。外周の曲線から、裏側へ回る四本脚を起こす。
   const rim=(h,f)=>Array.from({length:16},(_,i)=>{
    const a=-i*Math.PI/8,s=Math.sin(a),c=Math.cos(a)
    return [.292*f*c*(1.05-.15*s),h+.03*c*c+.008*s,.228*f*s*(1-.21*c)]
   })
   const a=rim(.397,.925),b=rim(.415,1),d=rim(.438,.964)
   cover([...a].reverse(),[0,.391,0]);band(a,b);band(b,d);cover(d,[0,.422,0])
   for(const i of [-1,1])for(const j of [-1,1]){
    let last
    for(const [x,y,z,w]of [[.254,.002,.17,.017],[.245,.22,.166,.02],[.206,.35,.129,.026],[.135,.406,.104,.033]]){
      const curr=rect(i*x,y,j*z,w,w*.94)
      if(last)band(last,curr)
      last=curr
    }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
function westTerrace(section,light){
 const angle=Math.atan2(-.667,-1),rad=Math.PI/180
 const covers=[
  [-32.1,11.43,1],[-25.12,11.44,0.5],[-18.09,11.46,1.7],[-11.1,11.52,0.8],[-4.13,11.51,2],
  [2.75,11.52,-0.9],[47.3,11.55,1.5],[54.34,11.6,0.5],[61.85,8.9,2.1]
 ]
 const tables=[
  [-33.56,9.94,-2],[-33.42,12.57,2.8],[-30.86,10.11,-0.4],[-30.82,12.83,2.8],[-26.62,12.96,-0.4],
  [-26.34,10.06,2.8],[-23.73,10.2,-0.4],[-23.47,12.89,1.5],[-19.84,12.6,-0.4],[-19.75,10.22,-0.4],
  [-17.48,13.28,2.8],[-16.52,10.36,-0.4],[-12.48,10.35,-0.4],[-12.45,13.58,1.5],[-10.01,13.68,-0.4],
  [-9.78,10.26,-0.4],[-6.09,9.91,-2.4],[-6.03,11.21,-2.4],[-5.89,13.15,-2],[-2.85,13.42,-4.3],
  [-2.68,9.69,-0.4],[-2.59,11.38,-0.4],[-0.265,9.57,0.8],[-0.28,10.86,0.8],[-0.3,12.15,0.8],
  [-0.32,13.44,0.8],[2.75,13.48,-3.1]
 ]
 const seats=[
  [-34.36,9.72,-7],[-34.34,10.28,0],[-32.82,9.63,-4],[-32.78,10.22,3],[-34.25,12.24,0.8],
  [-34.27,12.8,7.8],[-32.49,12.29,3.8],[-32.55,12.88,-0.2],[-31.65,9.79,0.6],[-31.7,10.43,-3.4],
  [-30.07,9.81,3.6],[-30.06,10.39,-0.4],[-31.56,12.53,6.8],[-31.6,13.23,2.8],[-30.03,12.55,-1.2],
  [-30.08,13.17,5.8],[-27.44,12.68,-4.4],[-27.41,13.26,2.6],[-25.78,12.67,-1.4],[-25.82,13.21,-5.4],
  [-27.07,9.72,1.8],[-27.13,10.34,-2.2],[-25.53,9.86,4.8],[-25.6,10.47,0.8],[-24.6,9.91,1.6],
  [-24.57,10.5,-2.4],[-22.91,9.87,4.6],[-22.94,10.48,0.6],[-24.31,12.6,6.5],[-24.25,13.16,2.5],
  [-22.69,12.6,-1.5],[-22.72,13.2,5.5],[-20.73,12.44,-3.4],[-20.7,12.98,3.6],[-18.99,12.35,-0.4],
  [-19.08,12.97,-4.4],[-20.51,9.9,-0.4],[-20.59,10.48,-4.4],[-18.95,9.93,2.6],[-18.83,10.47,-1.4],
  [-18.43,13.01,5.8],[-18.49,13.59,1.8],[-16.65,13.08,-2.2],[-16.64,13.7,4.8],[-17.36,10.04,-5.4],
  [-17.31,10.64,1.6],[-15.7,10.02,-2.4],[-15.7,10.63,4.6],[-13.26,10.09,-2.4],[-13.31,10.65,4.6],
  [-11.71,10,0.6],[-11.65,10.61,-3.4],[-13.27,13.28,2.5],[-13.26,13.84,-1.5],[-11.66,13.32,5.5],
  [-11.65,13.88,1.5],[-10.76,13.4,3.6],[-10.77,13.99,-0.4],[-9.23,14.14,2.6],[-10.65,9.88,-4.4],
  [-10.66,10.46,2.6],[-8.96,9.95,-1.4],[-8.96,10.53,-5.4],[-6.9,9.61,-3.4],[-6.85,10.19,-7.4],
  [-5.26,9.57,-0.4],[-5.24,10.15,-4.4],[-6.82,10.91,-0.4],[-6.79,11.49,-4.4],[-5.29,10.93,2.6],
  [-5.27,11.54,-1.4],[-6.72,12.88,3],[-6.61,13.43,-1],[-5.09,12.9,-5],[-5.09,13.5,2],
  [-3.64,13.19,-7.3],[-3.63,13.76,-0.3],[-2.09,13.07,-4.3],[-2.03,13.71,-8.3],[-3.5,9.41,-0.4],
  [-3.51,9.95,-4.4],[-1.89,9.38,2.6],[-1.89,9.99,-1.4],[-1.82,11.06,-5.4],[-1.79,11.68,1.6],
  [-1.12,9.27,-4.2],[-1.06,9.79,2.8],[0.52,9.34,-1.2],[0.55,9.89,5.8],[-1.08,10.57,-1.2],
  [-1.11,11.18,5.8],[0.6,10.62,1.8],[0.53,11.18,-2.2],[-1.1,11.9,1.8],[-1.12,12.48,-2.2],
  [0.56,11.84,4.8],[0.48,12.44,0.8],[-1.09,13.12,4.8],[-1.1,13.79,0.8],[0.52,13.19,-3.2],
  [0.48,13.77,3.8],[1.93,13.24,-7.1],[1.99,13.88,-0.1],[3.5,13.22,-4.1],[3.52,13.77,-8.1]
 ]
 const benches=[
  [45.75,11.63,-88.5],[47.09,12.94,-0.4],[47.83,10.01,2.2],[48.73,11.6,88.4],[52.87,12.17,88],
  [54.33,10.26,-1.6],[54.34,13.07,1.5],[55.7,11.79,-89.1],[60.43,8.93,-87.2],[61.8,10.18,3.5],
  [61.85,7.89,-2.4],[63.18,8.94,-88.5]
 ]
 const panel=terraceGeometry(0),cloth=light.material(5,null,[.964,.953,.921])
 const honey=seatWood(light,[.665,.49,.393]),nut=seatWood(light,[.55,.36,.305])
 for(const storeSide of [true,false])section(storeSide?'西門・店舗前の木の卓と四連傘':'西門・広場側の四連傘と長椅子',S=>{
   const {p}=frame(S,-619.862,-213.754,angle)
   const coversHere=storeSide?covers.slice(0,6):covers.slice(6)
   const items=[]
   for(const [u,v,t] of coversHere){
     const c=p(u,v),a=angle+t*rad
     const {p:place,box,occlude,stop:edge}=frame(S,c.x,c.z,a)
     box(0,.146,0,1.159,.275,1.159,0x242329)
     occlude(0,0,1.16,1.16,.45)
     edge(-.12,0,.12,0,.55)
     S.post(c.x,1.344,c.z,.128,2.192,.128,0x19191e)
     box(0,2.391,0,.23,.142,.23,0x1b191c)
     for(const i of [-1,1])for(const j of [-1,1]){
       const x=1.53*i,z=1.53*j
       box(.285*i,.215,.285*j,.552,.278,.552,0x26262a)
       box(.285*i,.366,.285*j,.22,.048,.089,0x393a40,0,S.wire)
       const f=place(x,z)
       items.push([f.x,0,f.z,a,1,1,1])
       S.bar.bar(place(0,0,2.354),place(x,z,2.556),.058,0x211e21,.075)
       S.wire.bar(place(.04*i,.04*j,2.025),place(.64*x,.64*z,2.479),.035,0x252328)
       S.wire.bar(place(x,z,2.522),place(x,z,2.94),.047,0x232126)
       box(x,2.551,z,.145,.062,.145,0x1c1b21,0,S.wire)
       for(let k=0;k<8;k++){
         const dx=Math.round(Math.cos(k*Math.PI/4)),dz=Math.round(Math.sin(k*Math.PI/4))
         const y=k%2?2.241:2.323
         S.wire.bar(place(x,z,2.872),place(x+1.502*dx,z+1.502*dz,y),.021,0x221f20,.026)
         S.wire.bar(place(x,z,2.544),place(x+.427*dx,z+.427*dz,2.87+(y-2.87)*.285),.014,0x302e31)
       }
     }
   }
   stockMesh(S.plot,panel,cloth,items,'独立した四枚の白い膜')
   if(storeSide){
     const block=(rows,type,w,d,name,wood)=>{
       const poses=[]
       for(const [u,v,t] of rows){
         const loc=p(u,v),a=angle+t*rad
         poses.push([loc.x,0,loc.z,a,1,1,1])
         S.contact(loc.x,loc.z,w*.87,d*.85,type===1?.194:.251,-a,.004,type===1?.34:.193)
         const spread=(d-w)/2
         const dx=spread>=0?spread*Math.sin(a):spread*Math.cos(a),dz=spread>=0?spread*Math.cos(a):-spread*Math.sin(a)
         S.stop(new T.Vector3(loc.x+dx,0,loc.z-dz),new T.Vector3(loc.x-dx,0,loc.z+dz),Math.min(w,d)/2)
       }
       stockMesh(S.plot,terraceGeometry(type),wood,poses,name)
     }
     block(tables,1,.88,1.26,'店舗前・天板と細い四本脚',honey)
     block(seats,2,.552,.458,'店舗前・曲木の丸い腰掛け',nut)
   }else{
     const slats=[]
     for(const [u,v,t] of benches){
       const c=p(u,v),a=angle+t*rad
       const {p:place,box,occlude,stop:edge}=frame(S,c.x,c.z,a)
       for(let i=-1;i<=1;i++){
         const f=place(0,i*.152)
         slats.push([f.x,.423,f.z,a,1.86,.067,.146])
       }
       for(const s of [-.71,.71]){
         for(const t of [-.178,.178])box(s,.202,t,.059,.396,.041,0x424041)
         box(s,.03,0,.059,.04,.406,0x37363a)
       }
       occlude(0,0,1.82,.45,.234);edge(-.75,0,.75,0,.223)
     }
     stockMesh(S.plot,new T.BoxGeometry(),honey,slats,'広場側・木の長椅子')
   }
 })
}

// リング北、会期の周囲写真691〜702と床上の反射列。格子・店舗への通りを空ける。
// 連なる反射を標準の天板幅で割った推定。卓の3値は座面が手前と奥の両側。
function northernDining(section,light){
 const tables=[[-56.72,-337.31,-9.4,3],[-55.8,-341.63,12.0,3],[-55.23,-337.55,-9.4,3],[-54.55,-341.37,12.0,3],[-53.76,-344.33,12.6,3],[-53.3,-341.1,12.0,3],[-52.51,-344.05,12.6,3],[-51.96,-341.23,12.0,1],[-51.51,-337.56,-5.5,1],[-51.47,-340.08,10.7,2],[-51.29,-343.64,12.6,3],[-50.24,-337.81,-5.5,1],[-50.01,-343.49,12.6,3],[-49.96,-339.94,10.7,3],[-48.97,-337.94,-5.5,1],[-48.79,-343.08,12.6,3],[-47.86,-339.81,10.7,3],[-47.57,-342.67,12.6,3],[-42.21,-339.83,0.2,3],[-40.93,-339.82,0.2,3],[-40.74,-342.48,11.3,3],[-39.65,-339.82,0.2,3],[-38.25,-339.94,0.2,3],[-37.85,-342.27,1.8,3],[-37.59,-344.16,6.9,3],[-36.58,-341.96,1.8,3],[-36.32,-344.0,6.9,3],[-31.35,-340.25,-1.1,1],[-31.27,-342.41,7.9,3],[-30.76,-345.43,10.0,3],[-30.0,-342.23,7.9,3],[-29.83,-340.15,-1.1,1],[-29.5,-345.21,10.0,3],[-28.65,-343.5,12.3,1],[-27.37,-343.36,12.3,3],[-23.54,-341.81,13.4,1],[-23.14,-343.8,13.2,3],[-22.29,-341.51,13.4,3],[-21.05,-341.21,13.4,1],[-20.68,-344.04,15.7,3],[-20.55,-346.08,18.7,3],[-19.8,-340.92,13.4,1],[-19.48,-343.57,15.7,3],[-19.3,-345.79,18.7,3],[-12.6,-342.71,-0.9,3],[-11.32,-342.6,-0.9,3],[-11.31,-345.76,11.2,3],[-10.06,-345.51,11.2,3],[-10.04,-342.75,-0.9,3],[-7.03,-342.99,8.9,3],[-5.83,-342.4,8.9,3],[-5.42,-345.73,8.3,3],[-4.62,-343.81,8.4,1],[-4.13,-345.68,8.3,3],[-3.35,-343.62,8.4,3],[-2.87,-345.49,8.3,3],[-2.1,-343.31,8.4,3],[0.06,-342.75,5.2,3],[0.64,-345.01,10.2,3],[1.34,-342.64,5.2,3],[1.9,-344.78,10.2,3],[2.6,-342.39,5.2,3],[6.82,-344.09,95.2,3],[6.97,-342.79,95.2,3],[6.98,-341.5,95.2,3],[9.25,-341.61,96.6,3],[9.4,-342.88,96.6,3],[9.55,-344.15,96.6,3],[12.16,-342.8,94.0,3],[12.25,-344.08,94.0,3],[12.47,-341.5,94.0,3],[13.53,-347.12,20.4,3],[14.63,-344.41,93.5,3],[14.69,-343.13,93.5,3],[14.74,-341.84,93.5,3],[16.02,-346.48,20.4,3],[17.21,-342.7,95.9,3],[17.34,-343.97,95.9,3],[21.35,-340.66,3.7,1],[21.59,-343.3,15.7,3],[22.62,-340.58,3.7,1],[22.82,-342.95,15.7,3],[23.04,-345.38,27.0,1],[24.12,-344.67,27.0,3],[24.87,-340.46,4.5,1],[25.15,-342.45,20.2,3],[25.94,-344.64,20.5,3],[27.19,-340.28,4.5,1],[27.35,-342.35,18.7,2],[27.81,-344.66,20.5,3],[28.46,-340.18,4.5,1],[28.56,-341.94,18.7,1],[32.62,-340.33,7.7,3],[33.32,-342.29,6.9,3],[33.83,-339.76,7.7,1],[34.58,-342.01,6.9,3],[35.1,-339.59,7.7,1],[35.85,-341.85,6.9,3],[36.37,-339.42,7.7,1],[37.12,-341.7,6.9,3],[37.51,-343.92,18.4,3],[37.64,-339.25,7.7,1],[38.73,-343.52,18.4,3],[38.93,-339.21,7.7,1],[39.42,-341.25,12.6,3],[40.19,-339.03,7.7,1],[40.58,-340.58,12.6,1],[41.46,-338.86,7.7,1],[42.22,-341.48,26.2,3],[42.73,-338.69,7.7,1],[43.3,-340.79,26.2,3],[44.0,-338.52,7.7,1],[45.27,-338.35,7.7,1],[46.14,-341.12,18.8,3],[46.54,-338.18,7.7,1],[47.36,-340.7,18.8,3],[52.47,-339.78,105.8,3],[52.61,-338.29,105.8,3],[59.81,-336.33,13.6,1],[60.38,-338.83,14.6,3],[61.02,-335.9,13.6,1],[61.53,-340.55,14.7,3],[61.55,-338.24,14.6,3],[62.3,-335.73,13.6,1],[62.77,-340.22,14.7,3],[62.79,-337.92,14.6,3],[63.54,-335.43,13.6,1],[64.01,-339.9,14.7,3],[64.03,-337.6,14.6,3],[64.82,-335.26,13.6,1],[65.25,-339.57,14.7,3],[65.27,-337.28,14.6,3],[66.06,-334.96,13.6,1],[66.44,-336.69,14.6,3],[66.48,-339.25,14.7,3],[108.64,-323.97,18.6,1],[109.3,-326.05,18.6,3],[109.82,-323.44,18.6,1],[110.05,-327.92,18.6,3],[110.52,-325.64,18.6,3],[110.68,-330.1,18.6,3],[111.26,-327.51,18.6,3],[111.77,-322.99,19.3,3],[111.89,-329.69,18.6,3],[112.26,-325.02,19.3,3],[112.93,-326.99,19.3,3],[112.98,-322.57,19.3,3],[113.47,-324.6,19.3,3],[113.71,-328.96,19.3,3],[114.13,-326.57,19.3,3],[114.72,-324.3,19.3,3],[114.92,-328.54,19.3,3],[115.34,-326.15,19.3,3],[117.56,-322.74,111.0,3],[118.14,-323.89,111.0,3],[118.73,-320.97,110.3,3],[119.17,-322.18,110.3,1],[120.66,-319.72,110.7,3],[121.11,-320.92,110.7,3],[123.44,-321.37,111.0,3],[125.13,-318.25,111.5,3],[125.6,-319.44,111.5,3],[128.05,-319.65,111.9,3],[129.16,-316.54,112.2,3],[129.65,-317.73,112.2,3],[130.34,-318.99,112.2,3],[135.98,-316.82,22.3,3],[136.1,-314.15,23.4,3],[137.17,-316.33,22.3,3],[138.3,-313.26,23.9,3],[138.81,-315.43,26.8,3],[139.47,-312.74,23.9,3],[140.08,-317.29,18.9,3],[140.69,-312.18,24.3,3],[141.07,-314.37,20.4,3],[142.27,-313.93,20.4,3],[142.47,-311.22,24.6,3],[143.14,-316.02,17.5,3],[143.38,-317.48,17.4,1],[143.47,-313.48,20.4,3],[144.36,-315.64,17.5,3],[144.6,-317.1,17.4,1],[146.6,-309.42,22.5,3],[147.78,-308.93,22.5,3],[149.02,-310.69,20.6,3],[152.61,-305.81,22.6,1],[153.16,-308.26,15.6,2],[153.79,-305.32,22.6,3],[154.39,-307.91,15.6,3],[155.42,-310.32,12.7,3],[155.62,-307.57,15.6,3],[157.5,-303.76,16.3,0],[157.51,-304.66,18.5,1],[158.56,-306.56,15.6,3],[158.73,-304.25,18.5,1],[159.79,-306.22,15.6,3],[159.94,-303.84,18.5,3],[161.02,-305.88,15.6,3],[164.28,-300.09,13.9,3],[165.49,-299.65,13.9,3],[166.99,-299.33,17.3,3],[168.12,-301.6,13.2,3],[168.17,-298.82,17.3,3],[169.37,-301.31,13.2,3],[172.32,-295.42,29.3,3],[173.59,-294.07,28.8,1],[174.14,-297.84,28.3,3],[174.77,-293.56,28.8,1],[175.89,-292.95,28.8,1],[175.92,-295.29,30.8,3],[176.29,-297.52,24.8,3],[176.89,-299.65,19.7,3],[177.45,-296.98,24.8,3],[178.1,-299.22,19.7,3],[180.79,-291.2,24.9,3],[181.42,-293.25,22.7,3],[181.95,-290.66,24.9,3],[183.83,-292.44,22.2,3],[183.88,-289.07,29.6,3],[184.49,-294.78,21.1,3],[184.99,-288.44,29.6,3],[185.09,-297.16,12.8,3],[185.39,-291.2,22.6,3],[186.57,-290.71,22.6,3],[188.31,-284.85,27.5,1],[188.99,-286.26,21.4,1],[189.71,-288.53,23.3,3],[190.44,-283.4,25.0,1],[191.12,-287.75,19.7,3],[191.49,-290.65,21.6,3],[191.58,-285.23,24.9,3],[191.6,-282.86,25.0,1],[192.71,-287.33,19.7,3],[192.73,-290.3,21.6,3],[193.83,-291.4,19.7,1],[193.87,-289.71,21.6,3],[195.12,-291.22,19.7,3],[197.82,-280.51,21.3,3],[198.19,-283.49,18.0,3],[199.01,-280.05,21.3,3],[199.33,-285.45,17.1,3],[199.97,-277.15,33.8,1],[200.55,-285.08,17.1,3],[201.43,-279.0,30.8,3],[201.77,-284.7,17.1,3],[202.0,-286.53,19.2,3],[202.59,-280.97,28.8,3],[203.21,-286.11,19.2,3],[204.29,-273.49,34.8,1],[205.34,-275.43,25.7,3],[206.29,-277.51,20.6,3],[206.68,-272.09,33.2,1],[207.57,-274.41,19.1,3],[208.68,-270.64,37.6,1],[209.1,-278.59,19.9,3],[209.4,-272.77,25.5,3],[210.17,-274.85,23.4,3],[212.62,-268.45,29.5,3],[213.73,-267.82,29.5,3],[214.77,-273.42,19.2,3],[215.04,-270.3,24.5,3],[215.39,-267.07,31.0,3],[215.98,-273.0,19.2,2],[216.42,-266.3,31.0,3],[216.5,-269.26,21.8,3],[217.69,-268.79,21.8,3],[218.13,-272.26,19.9,3],[218.47,-274.6,19.6,3],[221.22,-261.11,32.3,3],[222.98,-263.35,25.4,3],[222.98,-266.27,19.0,3],[223.43,-260.39,18.6,3],[224.14,-265.72,19.0,1],[224.16,-268.13,18.0,3],[224.2,-262.91,25.4,3],[224.89,-270.53,18.8,3],[225.42,-267.86,18.0,3],[226.06,-269.99,18.8,3],[227.19,-260.02,22.1,3],[227.46,-257.41,20.6,3],[228.34,-254.66,22.9,3],[228.44,-262.21,20.2,3],[228.61,-256.84,20.6,3],[229.2,-259.45,20.4,3],[229.24,-264.36,20.0,3],[229.67,-266.45,19.9,3],[230.09,-261.6,20.2,3],[230.66,-263.84,20.0,3],[231.36,-265.98,19.9,3],[231.85,-251.62,23.7,3],[232.44,-253.63,22.7,3],[233.62,-253.13,22.7,3],[234.04,-251.31,28.0,2],[234.15,-257.32,23.3,3],[234.78,-259.95,22.1,3],[234.8,-252.64,22.7,3],[235.52,-254.73,18.8,3],[235.95,-256.85,19.6,3],[236.96,-258.99,21.5,3],[237.63,-256.25,18.8,2],[237.73,-261.48,20.4,3],[238.2,-257.84,22.7,2],[238.69,-259.38,19.6,2],[238.93,-261.03,20.4,3]]
 const covers=[[-54.24,-342.94,18.3,4.9],[-49.32,-341.31,18.3,4.9],[-39.22,-342.14,-9,4.9],[-29.93,-343.95,-6,4.9],[-21.38,-342.78,14.9,4.9],[-20.05,-347.77,14.9,4.9],[-11.43,-344.16,-0.9,4.9],[-6.07,-344.25,-2.0,4.9],[-0.64,-344.53,-3.0,4.9],[14.59,-347.09,3,4.9],[22.16,-344.74,17.3,4.9],[27.18,-343.18,17.3,4.9],[40.05,-342.71,16.2,4.9],[45.04,-341.26,16.2,4.9],[53.06,-340.62,11.6,4.9],[117.6,-321.25,17.3,4.9],[122.6,-319.7,18.0,4.9],[127.51,-318.04,18.7,4.9],[136.72,-318.48,18.9,4.9],[141.6,-316.8,18.9,4.9],[149.51,-316.19,21.1,4.9],[147.64,-311.35,21.1,4.9],[156.33,-313.95,18.2,4.9],[154.74,-309.08,17.0,4.9],[159.72,-307.66,17.5,4.9],[157.99,-302.7,19.2,4.9],[166.4,-302.16,18.8,4.9],[175.45,-298.97,18.8,4.9],[183.77,-297.23,15.1,4.9],[182.42,-292.21,15.1,4.9],[191.25,-289.36,17.2,4.9],[189.74,-284.32,16.6,4.9],[200.38,-286.78,17.5,4.9],[198.8,-281.78,17.5,4.9],[208.2,-280.16,17.0,4.9],[206.66,-275.13,17.0,4.9],[216.53,-273.86,18.4,4.9],[214.9,-268.97,18.4,4.9],[223.79,-264.8,20.0,4.9],[221.95,-259.74,20.0,4.9],[230.3,-265.54,19.4,4.9],[228.55,-260.57,19.6,4.9],[226.76,-255.55,19.7,4.9],[236.3,-260.19,20.3,4.9],[234.43,-255.15,20.0,4.9],[232.66,-250.19,19.6,4.9]]
 const panel=terraceGeometry(0),desk=terraceGeometry(1),seats=terraceGeometry(3)
 const fabric=light.material(5,null,[.961,.957,.948])
 const honey=seatWood(light,[.928,.624,.42]),nut=seatWood(light,[.824,.493,.393])
 const rad=Math.PI/180
 const pos=(a,x,z)=>[x,0,z,a]
 for(const [lo,hi] of [[-60,-18],[-18,21],[21,84],[84,148],[148,183],[183,218],[218,260]])section('リング北・店先の卓と白い角傘 '+lo,S=>{
   // 北の店舗の外階段。背面の壁と有効高さ2m未満の段裏のみ。ピザの入口へは踊り場の下を通る。
   if(lo===-60){
     const foot=(x,v)=>{
       const z=v+.00633*x
       return {x:-17.092-.95975052*x+.28085396*z,z:-355.799-.28085396*x-.95975052*z}
     }
     for(const [l,r,v,wall,i,j]of [[-65.65,-61.55,8.14,-53.21,5.42,10.85],[-20.25,-16.16,-2.64,-8.44,-5.39,.06],[24.59,28.93,-18.93,36.95,-24.28,-16.17]]){
       for(let k=0;k<4;k++){
         const q=v+.275+.55*k
         S.stop(foot(l+.275,q),foot(r-.275,q),.275)
       }
       S.stop(foot(wall,i),foot(wall,j),.034)
     }
   }
   const tents=[],tops=[],chairs=[]
   for(const [x,z,t,width] of covers){
     if(x<lo||x>=hi)continue
     const a=t*rad,r=width/2,{p,box,occlude,stop}=frame(S,x,z,a)
     tents.push([x,0,z,a,r/1.495,1,r/1.495])
     box(0,.064,0,.515,.115,.515,0xaaa7a3);box(0,.132,0,.413,.026,.413,0xcbc9c5)
     occlude(0,0,.536,.55,.42)
     stop(-.11,0,.11,0,.218)
     S.post(x,1.541,z,.087,2.832,.087,0xe2dfda)
     S.post(x,1.897,z,.124,.1,.124,0xd4d1cd)
     S.post(x,2.861,z,.154,.093,.154,0xd8d5d0)
     for(let i=0;i<8;i++){
       const dx=Math.round(Math.cos(i*Math.PI/4)),dz=Math.round(Math.sin(i*Math.PI/4))
       const y=i%2?2.244:2.331
       const pole=p(0,0,2.854),tip=p(dx*r*.991,dz*r*.991,y)
       S.wire.bar(pole,tip,.024,0xe0dfdc,.032)
       S.wire.bar(p(0,0,1.91),pole.lerp(tip,.453),.023,0xd4d2d1)
     }
   }
   for(const [x,z,t,side] of tables){
     if(x<lo||x>=hi)continue
     const a=t*rad,{p,stop,occlude}=frame(S,x,z,a)
     tops.push([...pos(a+Math.PI/2,x,z),.901,1,.984])
     occlude(0,0,1.203,.77,.197)
     stop(-.298,0,.298,0,.407)
     for(const s of [-1,1]){
       if(!(side&(s<0?1:2)))continue
       const c=p(0,.654*s)
       chairs.push([...pos(a+(s>0?Math.PI:0),c.x,c.z),1,1,1])
       occlude(0,.654*s,1.051,.398,.277)
       stop(-.381,.654*s,.381,.654*s,.201)
     }
   }
   stockMesh(S.plot,panel,fabric,tents,'北の店・角形の白い日傘')
   stockMesh(S.plot,desk,honey,tops,'北の店・木の天板と四本の脚')
   stockMesh(S.plot,seats,nut,chairs,'北の店・二つの座面と弧状の脚')
 })
}

export function avenueFittings(section,light){
 northernDining(section,light)
 westTerrace(section,light)
 section('西門・店舗の窓の表示',S=>westShopWindow(S,light))
 section('調和の広場・ポルトガル館の前の地図',S=>skyInformation(S,light,true))
 section('空の広場・エスカレーター脇の地図',S=>skyInformation(S,light))
 section('西門・二つの地図と誘導柱と立札',S=>{westGateSigns(S,light);westGuide(S,light,true)})
 section('西通路・W07南の三段',S=>westRingPost(S,light))
 section('西通路・球体前の案内',S=>westGuide(S,light,false))
 section('西通路・乗場と可搬設備',S=>{westPassage(S,light);westPanel(S,light)})
 section('西の店舗前・乗場への誘導',S=>moverWest(S,light))
 section('西交通南・案内2基',S=>wayfinding(S,light))
 section('西交通東・乗場の端',S=>terminal(S,light))
 // 55番柱外側は crossed-bamboo.js の実測列で描画・接触を扱う。
 section('西門東・灯柱',S=>lamp(S,light,-492.96,-205.69,[1.59,1.47,1.34,1.27,1.24],null,true))
 section('東内・灯柱',S=>lamp(S,light,258.292,-100.954,[1.02,.96,.95,.96,.97],eastCloth))
 section('東門南・灯柱',S=>lamp(S,light,439.31,-82.29,[-.27,-.09,.01,.13,.19],[
   [0xbfc3d9,0xb4c0d5,0xb8baca,0xbecad0],[0x848ea9,0x9192b1,0x968ca2,0xaca7b8],
   [0xb6b8c2,0xc099a4,0xd8c4d0,0xd8c5d2],[0xb76f68,0xcb9cab,0xd2c1ca,0xc8c6c1],
   [0xba605c,0xad6868,0xcfbaba,0xd6dbd4]]))
}
