// 西ゲート施設 東棟2（W55）の案内板・引戸の表示・貼り紙・壁画。写真は貼らず、確認できた形だけを描き起こす。
// 図記号の内訳は協会の設備一覧（No.10 西ゲート施設 東棟2 W55：バリアフリートイレ2、女性用、男性用）。
// 左右の男女は、設備数が同じ西棟2 W63 の来場写真で左が赤、右が青だったことによる推定。
// 小さな文章は実写で読めないため、行の位置と濃淡だけを残す。
import * as T from './lib/three.module.min.js'
import {printedPanel} from './panel-print.js'
import {boards,mural} from './w55-front.js'
const W=1536,H=864
const area={mural:[0,0,1152,650],women:[1160,0,176,424],men:[1344,0,176,424],access:[1160,432,176,424],
  door:[1352,440,72,128],stop:[1440,440,88,88],small:[1352,580,176,66],notice:[1352,660,80,112],sheet:[1440,660,80,112]}
const ink='#24252a',paper='#e7e7e4',black='#1f242b'
function person(c,x,y,s,skirt){
  c.beginPath();c.arc(x,y-.39*s,.1*s,0,7);c.fill()
  c.beginPath()
  if(skirt)c.moveTo(x-.1*s,y-.26*s),c.lineTo(x+.1*s,y-.26*s),c.lineTo(x+.25*s,y+.14*s),c.lineTo(x-.25*s,y+.14*s)
  else c.rect(x-.14*s,y-.26*s,.28*s,.42*s)
  c.fill()
  for(const k of [-1,1])c.fillRect(x+k*.065*s-.045*s,y+.1*s,.09*s,.38*s)
}
function chair(c,x,y,s){
  c.lineWidth=.075*s;c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.arc(x-.08*s,y-.38*s,.085*s,0,7);c.fill()
  c.beginPath();c.moveTo(x-.07*s,y-.24*s);c.lineTo(x-.05*s,y+.06*s);c.lineTo(x+.17*s,y+.06*s);c.lineTo(x+.28*s,y+.33*s);c.stroke()
  c.beginPath();c.moveTo(x-.06*s,y-.1*s);c.lineTo(x+.15*s,y-.1*s);c.stroke()
  c.beginPath();c.arc(x-.03*s,y+.17*s,.24*s,-.05,4.35);c.stroke()
}
function rows(c,list,tint){
  // 判読できない行。長さだけを写し、文字は当てはめない。
  c.fillStyle=tint
  for(const [x,y,w,h] of list)c.fillRect(x,y,w,h)
}
function signboard(c,[x,y,w,h],kind){
  c.save();c.translate(x,y)
  c.fillStyle='#1a1b1f';c.fillRect(0,0,w,h)
  c.fillStyle=paper;c.fillRect(26,8,124,116)
  c.fillStyle=ink;c.strokeStyle=ink
  if(kind==='access'){
    chair(c,58,42,46);person(c,117,41,46,false);c.fillRect(131,24,4,36)
    // 介助用ベッドとおむつ交換台。
    c.fillRect(38,98,42,6);c.fillRect(40,104,5,12);c.fillRect(73,104,5,12);c.beginPath();c.arc(44,90,5,0,7);c.fill();c.fillRect(51,88,27,8)
    c.beginPath();c.arc(117,80,6,0,7);c.fill();c.fillRect(110,88,14,16);c.fillRect(103,104,29,5)
  }else person(c,88,68,98,kind==='women')
  rows(c,[[44,158,88,5],[52,171,72,4],[40,196,96,4],[46,207,84,4]],'#6f7175')
  c.fillStyle='#c5c6c5';c.beginPath();c.ellipse(43,262,6,24,.12,0,7);c.fill()
  if(kind==='access'){c.fillStyle='#d9dad7';c.fillRect(82,308,50,28);rows(c,[[88,315,38,3],[88,322,33,3],[88,329,36,2]],'#85878a')}
  c.restore()
}
function picture(c){
  // 963-2・3 の面を正対へ補正し、964-3 でも同じ位置に見える形だけを写す。上段は群像、下段は黄土色の面の並び。
  // 上端の約25cmはどの地点からも日よけに隠れるため、図柄を足さず地色のままにする。作者と題名は未確認。
  const spot=(x,y,a,b,t,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()}
  const line=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);for(const q of pts.slice(1))c.lineTo(...q);c.stroke()}
  const tile=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  c.fillStyle='#e3e4e2';c.fillRect(0,0,1152,650)
  // 上段。淡い藤色の人影、灰緑の布、白い大きな布。
  tile(640,112,236,44,20,'#c9cad6');spot(530,162,50,27,.1,'#51636b');line([[566,172],[618,196]],26,'#3a434b')
  c.fillStyle='#eceef0';c.beginPath();c.moveTo(478,292);c.quadraticCurveTo(486,190,560,194);c.quadraticCurveTo(650,214,706,292);c.closePath();c.fill()
  spot(640,300,70,26,0,'#bac1cb')
  line([[42,96],[70,150]],12,'#3c3842');line([[114,112],[86,152]],12,'#3c3842')
  spot(77,186,27,45,.18,'#46303f');line([[60,218],[30,284]],25,black)
  line([[152,140],[186,160],[226,136]],19,'#7c2f49');line([[140,184],[172,193],[206,184]],12,'#2f2a33')
  spot(178,262,69,29,-.25,'#c8213a')
  spot(362,232,92,58,0,'#e6e9ea')
  c.strokeStyle=black;c.lineWidth=19;c.beginPath();c.ellipse(358,212,94,82,0,.62,3.36);c.stroke()
  spot(342,140,89,38,.04,'#a3172d');spot(338,166,60,13,.03,'#c5293d')
  line([[470,204],[466,286]],11,'#6b4058')
  spot(702,96,17,26,.1,'#563350')
  line([[606,204],[640,178],[690,240],[720,186],[766,276],[820,190],[850,276]],33,black)
  line([[914,96],[936,164]],13,'#454b58');spot(890,130,10,14,.4,'#4a4d59')
  line([[906,280],[940,184],[974,280]],33,black)
  c.fillStyle='#bf2140';c.fillRect(1035,118,74,74);line([[1040,280],[1072,204],[1104,280]],31,black)
  c.strokeStyle='#908f7d';c.lineWidth=11;c.beginPath();c.arc(1086,88,25,0,7);c.stroke()
  // 段を分ける淡い緑の帯。
  c.fillStyle='#d2dcd4';c.fillRect(14,306,1124,13);c.fillRect(548,318,26,314)
  // 下段左。二つの目と淡い縦筋のある大きな面、3枚続き、丸い2面。
  tile(22,356,174,266,[10,10,62,62],'#cf9b40');spot(70,411,25,10,0,'#5d3416');spot(141,411,25,10,0,'#5d3416');line([[106,446],[106,536]],7,'#bd8733')
  tile(210,342,110,110,8,'#cf9f58');tile(322,342,108,110,8,'#d8a15b');tile(432,342,110,110,8,'#d0a159')
  spot(370,332,33,11,0,black)
  for(const [x,y] of [[232,370],[292,370],[490,396]])spot(x,y,10,7,0,'#a87439')
  spot(290,555,68,53,0,'#cb9249');spot(285,521,26,12,0,'#d88b31');spot(322,596,21,10,.2,'#b6563f')
  spot(466,546,62,57,0,'#c79653')
  // 下段右。黒い髪と髭の面、2枚、楕円、濃い曲線の面、輪で囲んだ面。
  tile(590,336,108,112,36,'#c98f4f');spot(642,334,45,13,0,black);spot(605,366,15,12,.3,black);spot(681,366,15,12,-.3,black)
  c.strokeStyle=black;c.lineWidth=21;c.beginPath();c.ellipse(642,394,51,50,0,.12,3.02);c.stroke()
  tile(720,332,136,122,12,'#d5943b');line([[770,412],[758,434]],8,'#a5632f');line([[796,416],[790,436]],8,'#a5632f')
  tile(868,332,98,122,10,'#cf9a40');for(const [x,y] of [[890,350],[912,378],[914,404]])spot(x,y,14,7,.2,'#76532a')
  spot(1048,400,36,48,0,'#c5a26c')
  tile(584,490,118,126,10,'#cd9442');spot(616,501,28,16,.1,black);line([[694,526],[692,566],[662,600]],18,'#4c2c1e')
  tile(714,490,118,126,10,'#c99047');spot(750,506,17,8,.2,'#6c5131');spot(790,508,17,8,-.2,'#6c5131')
  spot(893,550,52,56,0,'#c38e4d');c.strokeStyle='#58432a';c.lineWidth=14;c.beginPath();c.ellipse(893,550,52,57,0,0,7);c.stroke();line([[872,578],[930,520]],12,'#58432a')
  line([[990,476],[990,516]],20,'#2f3138');spot(1046,470,16,13,0,'#2f3138');spot(1106,466,18,7,0,'#80848a');spot(1022,610,19,8,.2,'#4a4a50')
  c.fillStyle='#b5264f';c.beginPath();c.moveTo(1088,518);c.lineTo(1099,588);c.lineTo(1050,602);c.lineTo(1062,556);c.closePath();c.fill()
  for(const [x,y] of [[218,456],[298,456],[422,456],[490,456],[212,618],[402,618],[528,618]])spot(x,y,11,6,0,'#55504a')
}
function paint(){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
  const c=canvas.getContext('2d')
  c.fillStyle='#d9d9d5';c.fillRect(0,0,W,H)
  picture(c)
  for(const k of ['women','men','access'])signboard(c,area[k],k)
  let [x,y,w,h]=area.door
  // 引戸の表示。丸い図記号の下に小さな説明札。
  c.fillStyle='#46505a';c.fillRect(x-4,y-4,w+8,h+8)
  c.fillStyle='#dcdedd';c.beginPath();c.arc(x+36,y+36,33,0,7);c.fill()
  c.fillStyle=ink;c.strokeStyle=ink;chair(c,x+36,y+37,44)
  c.fillStyle='#d2d5d5';c.fillRect(x+10,y+84,52,38);rows(c,[[x+15,y+91,42,4],[x+15,y+100,35,4],[x+15,y+109,40,4]],'#767c82')
  ;[x,y,w,h]=area.stop
  c.fillStyle=ink;c.fillRect(x-4,y-4,w+8,h+8)
  c.fillStyle='#a59a88';c.fillRect(x-4,y-4,w+8,h+8);c.fillStyle='#17181a';c.beginPath();c.arc(x+44,y+44,43,0,7);c.fill()
  c.fillStyle='#d6d3ca';c.fillRect(x+14,y+36,60,16)
  ;[x,y,w,h]=area.small
  c.fillStyle='#2b2c30';c.fillRect(x,y,w,h);rows(c,[[x+18,y+18,100,9],[x+18,y+38,128,7]],'#8c8e91')
  for(const k of ['notice','sheet']){
    [x,y,w,h]=area[k]
    c.fillStyle='#dedcd5';c.fillRect(x,y,w,h)
    rows(c,k==='notice'?[[x+14,y+16,52,10],[x+10,y+44,60,4],[x+10,y+54,54,4],[x+10,y+76,60,16]]:[[x+12,y+14,56,7],[x+12,y+32,50,4],[x+12,y+42,56,4],[x+12,y+52,45,4],[x+12,y+70,56,4],[x+12,y+80,50,4]],'#8e8c86')
  }
  return canvas
}
export function prints(kit,light,pos,X,Z,ground){
  const p=[],uv=[],ix=[]
  function face(l,r,y0,y1,d,key,side=0){
    // 面は広場側。u が増える向きは正面から見て右。
    const [ax,ay,aw,ah]=area[key],n=p.length/3
    for(const [u,y,s,t] of [[l,y0,0,1],[r,y0,1,1],[r,y1,1,0],[l,y1,0,0]]){
      const [x,z]=pos(u,d);p.push(x-X,y,z-Z);uv.push((ax+aw*s)/W,1-(ay+ah*t)/H)
    }
    ix.push(n,n+1,n+2,n,n+2,n+3)
  }
  const plate=(l,r,y0,y1,d,t,col)=>kit.strip(pos(l,d),pos(r,d),y0,y1,t,col,'板')
  const [l,r,y0,y1]=mural
  // 壁画の右下の白い説明札。964-3 で小さな白い面として見える。
  face(19.16,19.42,1.2,1.41,-.004,'sheet')
  plate(l,r,y0,y1,-.022,.04,0xd8d9d5);face(l+.01,r-.01,y0+.01,y1-.01,-.044,'mural')
  for(const [i,key] of ['women','access','men'].entries()){
    const [a,b]=boards[i]
    plate(a,b,.57,2.13,-.02,.036,0x1a1b1f);face(a+.004,b-.004,.574,2.126,-.04,key)
    // 左右の板の右上に出る小さな白い札。用途は未確認。
    if(key!=='access')plate(b-.1,b+.03,1.985,2.04,-.052,.02,0xd5d6d2)
  }
  // 女性用入口の両脇の貼り紙と、右端の出口脇の小さな札。
  face(2.96,3.24,1.27,1.67,-.004,'notice');face(4.73,5.01,1.25,1.67,-.004,'sheet')
  plate(22.0,22.23,1.29,1.4,-.012,.02,0x2b2c30);face(22.0,22.23,1.29,1.4,-.024,'small')
  // 引戸2枚の表示と、右端の奥の壁にある進入禁止の図記号。
  face(7.12,7.29,1.1,1.4,.318,'door');face(7.95,8.12,1.1,1.4,.358,'door')
  face(22.86,23.16,1.13,1.43,3.35,'stop')
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ix);geo.computeVertexNormals()
  const mat=printedPanel(light,5,paint)
  mat.side=T.DoubleSide
  mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;','vec3 base=texture2D(tex,U).rgb;')
  const mesh=new T.Mesh(geo,mat);mesh.name='W55 案内板と壁画'
  return mesh
}
