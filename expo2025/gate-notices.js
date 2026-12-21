// 東ゲート外。可動板の持物図と撮影案内。位置が動くため柵への貼込みにはしない。
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'

function lettering(c){
 const white='#f0f3f5',dark='#343f51',black='#17212d',red='#b73520'
 function text(s,x,y,w,h,weight=620,col=white){
  c.fillStyle=col;c.textAlign='left';c.textBaseline='alphabetic'
  c.font=weight+' 56px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
  const ink=c.measureText(s)
  c.save();c.translate(x,y)
  c.scale(w/(ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight),h/(ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent))
  c.fillText(s,ink.actualBoundingBoxLeft,ink.actualBoundingBoxAscent);c.restore()
 }
 function rect(x,y,w,h,r=0,col=white){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
 }
 function circle(x,y,r,col=white){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function path(s,col=dark,b=0){
  const line=new Path2D(s)
  if(b){c.lineWidth=b;c.strokeStyle=col;c.stroke(line)}
  else{c.fillStyle=col;c.fill(line)}
 }
 function place(x,y,size,fn){
  c.save();c.translate(x,y);c.scale(size/72,size/72);fn();c.restore()
 }
 function info(x,y,r){
  circle(x,y,r)
  circle(x,y-.486*r,.19*r,dark)
  rect(x-.15*r,y-.176*r,.298*r,.853*r,0,dark)
  rect(x-.341*r,y-.208*r,.48*r,.13*r,0,dark)
  rect(x-.341*r,y+.53*r,.675*r,.14*r,0,dark)
 }
 function pict(k){
  rect(0,0,72,72,4.6)
  if(k==='財布・小銭'){
   c.save();c.translate(19,11);c.rotate(.435)
   path('M0 0H40V17H0Z',dark,1.6)
   text('10000',4,4.3,32,8.2,700,dark)
   c.restore();rect(10,37,51,22,0,dark)
  }else if(k==='携帯電話'){
   rect(22,8,28,56,4,dark);rect(24.4,10.7,23.2,50,2.1)
   rect(29,9,14,3,1.5,dark)
  }else if(k==='鍵'){
   path('M20 25H56L64 33L57 40L54 37L50 40L47 37L43 40L40 37L36 40H29V44H20V47H12Q8 47 8 43V21Q8 17 12 17H20Z')
   rect(13,25,4.5,14,2)
  }else if(k==='加熱式電子タバコ'){
   rect(33.8,7,5.5,7,0,dark);rect(29.8,15.3,13.2,49,1.1,dark)
   for(const y of [46,50,54,58])circle(39,y,1.1)
  }else if(k==='ライター'){
   path('M13 13H25V39H13ZM25 39H54V65H25ZM34 39V25H47V39ZM38 24C24 15 44 12 37 4C51 13 35 15 38 24M41 23C40 18 46 16 43 10Q49 15 41 23')
   path('M45 27Q55 24 49 32L46 33',dark,2)
  }else if(k==='カメラ'){
   path('M9 21H25L30 13H43L49 21H63V55H9Z')
   circle(36,37,12);circle(36,37,9.4,dark)
  }else if(k==='タブレット'){
   rect(16,7.5,40,57,4,dark);rect(18.3,10,35.4,52,1.8);rect(31,8.3,10,3,1,dark)
   circle(39,9.4,.6)
  }else if(k==='パソコン'){
   path('M17 15H56V40H17ZM16 42H57L65 53V55H8V53Z')
   rect(20,18,33,19)
  }else if(k==='ペットボトル'){
   rect(31,8,10,2,0,dark);rect(31,10.8,10,1.7,0,dark)
   path('M31 13H41V16Q46 19 45 24V32Q42 35 45 38V45Q42 48 45 51V59Q45 62 41 62H31Q27 62 27 59V51Q30 48 27 45V38Q30 35 27 32V24Q26 19 31 16Z',dark,1.5)
  }else if(k==='水　筒'){
   path('M27 8H43V16H27ZM27 17H44V62H27Z')
   path('M43 11C58 10 57 27 44 25',dark,1.5)
  }else if(k==='傘・日傘'){
   path('M10 35A26 26 0 0 1 62 35Q56 28 49 35Q43 28 36 35Q30 28 23 35Q16 28 10 35')
   path('M36 4V58Q31 66 26 58V55',dark,2.1)
  }
 }
 function cells(x,y,w,k,jWidth,lines){
  place(x,y,w,()=>pict(k))
  const h=k==='加熱式電子タバコ'?8.7:10.65
  text(k,x+w/2-jWidth/2,y+w+5,jWidth,h)
  lines.forEach(([s,l],i)=>text(s,x+w/2-l/2,y+w+18+i*10.3,l,9.5,600))
 }
 function tray(y){
  c.save();c.translate(0,y)
  path('M44 0H163L179 14L196 0H316M165 21L126 46Q118 51 124 54L169 71Q174 73 181 69L229 37Q238 31 227 28L195 17L184 15L141 45M123 52L127 64L171 81Q177 84 182 80L230 46L232 32',white,4)
  c.restore()
 }
 function ban(x,y,r,type){
  place(x-r,y-r,2*r,()=>{
   circle(36,36,36);circle(36,36,33,red);circle(36,36,29)
   if(type==='煙'){
    path('M17 47L39 26L46 33L24 55ZM40 24Q43 17 52 23T58 14M18 46L26 54',black,2.5)
    path('M19 47L27 39L34 46L25 55Z',black)
   }else if(type==='火'){
    path('M30 46Q8 35 37 12Q32 23 45 30Q54 35 46 45Q32 29 39 24Q24 30 30 46M24 58L49 36L54 41L29 62',black)
   }else if(type==='危'){
    path('M15 28H21V18H25V28H31V54H15ZM22 16H27V13H22ZM40 36L37 25L44 30L47 18L49 29L59 22L55 33L63 35L55 40L59 47L46 42L39 50L34 47ZM38 49L49 42L58 52L47 57Z',black)
   }else{
    path('M12 40H21L24 34H32L36 40H42V55H12ZM38 12H56V47H38Z',black)
    circle(27,47,6);circle(27,47,4,black);circle(42,16,1.8)
   }
   path('M14 14L58 58',white,8);path('M14 14L58 58',red,5.3)
  })
 }
 function warning(){
  rect(15,944,330,137,0,red)
  ban(54,985,22,'煙');ban(207,985,22,'火');ban(54,1049,22,'危')
  text('禁煙',82,965,43,21,740);text('No Smoking',82,992,74,11.8)
  text('火気厳禁',235,966,88,21,740);text('No Open Flame',235,992,87,11.5)
  text('危険物持込厳禁',82,1033,85,19,700);text('No Hazardous Materials',82,1057,85,9.4)
  text('喫煙場所',178,1032,48,11.4,700)
  text('Areas Where Smoking',231,1032,88,5.9)
  text('Is Allowed',231,1040,43.4,5.9)
  rect(178,1048,144,1)
  text('開催者が指定および',178,1052,86,8.1)
  text('承認する場所以外の喫煙は禁止',178,1062,144,8.1)
  // 下端の英語は中央の影が重なる。見える画線の濃淡を残す。
  marks(c,178,1072,144,6,94,4,fine,white)
 }
 return {text,rect,circle,path,info,cells,tray,warning,ban}
}

function luggage(c){
 const {text,info,cells,path,tray,warning}=lettering(c)
 info(75,78,31)
 text('手荷物検査',119,49,168,29,720)
 text('Baggage Inspection',119,88,191,19.7)
 text('ポケットの全ての手荷物を',50,129,213,17.1,630)
 text('カバンに入れてください。',50,153,204,17.1,630)
 text('Please remove all items from your',50,177,239,15,580)
 text('pockets and put them in your bag.',50,195,239,15,580)
 cells(50,222,68,'財布・小銭',54,[['Wallet, Coins',61]])
 cells(148,222,68,'携帯電話',44,[['Mobile Phone',68]])
 cells(246,222,68,'鍵',11,[['Key',18]])
 cells(50,333,68,'加熱式電子タバコ',70,[['Heated Electronic',71],['Cigarette',37]])
 cells(148,333,68,'ライター',44,[['Lighter',36]])
 cells(246,333,68,'カメラ',34,[['Camera',39]])
 path('M50 453H167L181 467L196 453H314M153 482H211Q215 482 215 486V516Q215 522 210 522H154Q149 522 149 516V487Q149 482 153 482M163 482V522M200 482V522M171 482V478Q171 475 174 475H190Q192 475 192 478V482','#f0f3f5',2.9)
 cells(50,545,68,'カメラ',34,[['Camera',39]])
 cells(148,545,68,'タブレット',54,[['Tablet',31]])
 cells(246,545,68,'パソコン',44,[['PC',14]])
 cells(50,652,68,'ペットボトル',63,[['PET Bottle',52]])
 cells(148,652,68,'水　筒',31,[['Water Bottle',62]])
 cells(246,652,68,'傘・日傘',44,[['Umbrella &',57],['Parasol',35]])
 tray(773)
 text('これらはトレーに入れて',61,864,213,17.8)
 text('手荷物検査をお受けください。',61,887,252,17.8)
 text('Please put these items in a tray',61,909,218,14,580)
 text('and submit to baggage inspection.',61,926,239,14,580)
 warning()
}
function portrait(c){
 const {text,info,rect,circle,ban}=lettering(c)
 info(74,99,31)
 text('大阪・関西万博での',114,67,125,14.6)
 text('肖像の使用および撮影について',114,86.5,194,14.6)
 text('Portrait Use and Photography in',114,107,199,12)
 text('Expo 2025 Osaka, Kansai, Japan',114,122,197,12)
 function para(y,ja,en,point=true){
  if(point)circle(46,y+7,4.9)
  ja.forEach(([s,w],i)=>text(s,55,y+18.5*i,w,13.4,610))
  en.forEach(([s,w],i)=>text(s,55,y+62.8+i*14.4,w,11.75,565))
 }
 para(166,[
  ['博覧会協会等による写真や動画の撮影時、',256],['ご来場のお客様の様子が写真や動画に映り',255],['こむ場合があります。予めご了承ください。',260]
 ],[
  ['There is a possibility that visitors to the',233],['Expo may be included in photos and videos',256],['taken by Japan Association for the 2025',235],['World Exposition (hereinafter referred to as',253],['“the Association”), etc.',128]
 ])
 para(316,[
  ['お客様が会場内で撮影された写真や動画は、',255],['他のお客様のご迷惑とならない範囲で、',240],['かつ私的利用の目的にのみご使用になれます。',258]
 ],[
  ['Photos and videos taken by visitors at the',242],['Expo site are permitted to be used only for',246],['your own personal use, provided that they',240],['do not disturb other visitors.',158]
 ])
 para(449,[
  ['なお、撮影においてトラブルが発生した場合、',253],['博覧会協会は一切の責任を負いませんので',254],['予めご了承ください。',130]
 ],[
  ['Please note that the Association will not be',251],['responsible for any problems that occur',235],['during photography and filming.',184]
 ],false)
 rect(15,580,330,260,0,'#505a6b')
 ban(69,620,22,'撮')
 text('会場内での禁止事項等',98,597,187,16,700)
 text('Further information on restrictions on',98,619,202,10.7)
 text('photography and filming at the Expo site',98,632,217,10.7)
 text('「持込禁止物・禁止行為に関する来場者向け規約」',43,659,253,10.9)
 text('“Rules and Regulations for Visitors Regarding',48,673,184,8)
 text('Prohibited Items and Activities.”',48,683,136,8)
 text('「会場での肖像の使用」および「撮影における禁止事項」',43,752,274,10.9)
 text('“Use of Portraits at the Expo site” and',48,767,158,8)
 text('“Restrictions on Photography and Filming.”',48,777,181,8)
 for(const y of [683,777]){
  rect(47,y+11,184,.69)
  text('右のQRコードをご確認ください。',48,y+15,118,6.9)
  text('Please scan the QR code.',48,y+25,82,6.3)
  for(const j of [0,1]){
   const x=237+j*42
   text(j?'English':'日本語',x+9,y-6,20,5.6)
   rect(x,y+2,37,37)
   // 写真の濃淡に合わせる。飛び先を新設しない。
   marks(c,x+2.7,y+4.7,31.6,31.6,18,18,codes[(y===683?0:2)+j],'#222935')
  }
 }
 text('※「QRコード」は株式会社デンソーウェーブの登録商標です。',48,718.5,165,5.5,520)
 text('※QR Code is a registered trademark of DENSO WAVE INCORPORATED.',48,726,209,5.4,520)
}
function marks(c,x,y,w,h,m,n,source,col){
 c.save();c.fillStyle=col
 const key='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ._'
 for(let i=0;i<m*n;i++){
  const k=key.indexOf(source[i/3|0])>>(4-2*(i%3))&3
  if(!k)continue
  c.globalAlpha=.32*k
  c.fillRect(x+w*(i%m)/m,y+h*Math.floor(i/m)/n,w/m+.035,h/n+.035)
 }
 c.restore()
}
const fine="KpmCllg01lllll15llllmllllpmFBllr__Bl000001llqmGGGFqCWGG._K.L__W_HA000000001llmGGGmFHX_____L__.plk000000000000lllllllqGGGGGWG_w"
const codes=["FlqhgluqCCwKqGABGGpqQoKlokFEFQqFllkUK.7_BQGGHWbRtqZWqREGUr.pUCUHCRwmiRiRhlCwhJkpbQmZkrHFqZpGVFLAKEFmVklkoqGA", "plG0gluqHBwKqKQFFqFkQEKpQkFEVA.glBAUGF7zBQGGriqQqW.WbQmSQHLlBCUHCByGiSmRRliwhFBVaQmZg_qFmZGnVFKEKwFmVllkomGA", "l00000Glh9hFGkGCWVBlGWmplhrZoEm6pLls6l.rOZmVuCGUB.E7HoG.K1_FGZrZqEGRFrmEHVWHTVmGyFBBlmAbGZGgJlFpGFqFvAGFlGHE", "l40000GqGhmFKFqCmZGqpFmFCqE6VALGViVkKKFCJpFBGr.JlBLG_ZqqGBREDFFCWZGFplZJmFqlJ4lG.iVJlKWq.AGGnHGwKuGLXQGKk5.V"]

// 東ゲートの二枚の台車。撮影案内右下と手荷物検査左下の黄黒の三角。
// 二段目以下は文字の断定を避け、現物の筆画の位置と濃度を保つ。
function steelBase(mobile,ratio){
 const a=document.createElement('canvas')
 const k=ratio===1?(mobile?1:1.5):.25
 a.width=716*k;a.height=540*k
 const c=a.getContext('2d');c.scale(k,k)
 c.fillStyle='#3c4354';c.fillRect(0,0,716,540)
 const {text}=lettering(c)
 function triangle(x,hot){
  c.save();c.translate(x,380)
  c.beginPath();c.moveTo(-43,36);c.lineTo(0,-35);c.lineTo(43,36);c.closePath()
  c.lineJoin='round'
  c.strokeStyle='#c9cdd1';c.lineWidth=10;c.stroke()
  c.fillStyle='#edd344';c.fill();c.strokeStyle='#15171c';c.lineWidth=7;c.stroke()
  if(hot){
   c.beginPath();c.moveTo(-34,29);c.lineTo(34,29)
   c.strokeStyle='#ae2e1d';c.lineWidth=6;c.stroke()
   for(const i of [-10,0,10]){
    c.beginPath();c.moveTo(i,25);c.bezierCurveTo(i-12,13,i+12,9,i,-3)
    c.strokeStyle='#1f1e1b';c.lineWidth=2.55;c.stroke()
   }
  }else{
   c.fillStyle='#171811'
   c.fill(new Path2D('M-25 10L-8 15 -11 21 -29 15ZM-4 18L27 8 31 15 -2 25ZM-13 10Q-13 6 -8 7L0 2 1 -4 8 -8 14 0 11 4 8 3 -3 11Z'))
  }
  c.restore()
 }
 triangle(299,true);triangle(417,false)
 text('高温注意',261,427,76,15,690);text('のるな！',382,427,71,15,690)
 function trace(x,y,w,h,n,source){
  const code='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ._'
  c.fillStyle='#f5f6fc'
  for(let i=0;i<9*n;i++){
   const a=code.indexOf(source[Math.floor(i/3)])>>(4-(i%3)*2)&3
   if(!a)continue
   c.globalAlpha=a*.27
   c.fillRect(x+(i%n)*w/n,y+Math.floor(i/n)*h/9,w/n+.05,h/9+.05)
  }
  c.globalAlpha=1
 }
 trace(258,445,82,20,33,'00lh2B041g401.G2ig9r0001KW6mgtL01k09B95gtL01k0pB5ghoG01004g6whgl00qGGGr.yBm005llGnKiGGWg0000141k1lg')
 trace(384,445,65,20,26,'0l1kgk9002YKl2PY00bzZAfvM00oamh..001g055mw00phBkk1003_v_zR800fZ_Zu_Q00lg4ghK00')
 return a
}

function print(draw,mobile,ratio){
 const a=document.createElement('canvas')
 const k=ratio===1?(mobile?2:3):.5
 a.width=360*k;a.height=1098*k
 const c=a.getContext('2d');c.scale(k,k)
 c.fillStyle='#384354';c.fillRect(0,0,360,1098)
 draw(c)
 return a
}
// 東ゲートを背に旗へ。位置は来場記の横柵・旗列・カルバートの開口からの推定。
// 可動板は7月掲載の2枚組。4月の腕時計・ヘッドフォンの版や別日のQR案内を重ねない。
export function inspectionNotices(S){
 const x=-39.22,z=60.81
 const {detail,pipe,stop,occlude,light,near}=S
 const mobile=innerWidth<800||navigator.maxTouchPoints>1
 const pages=[],labels=[]
 const w=.626,h=1.909,r=.029
 const shape=new T.Shape()
 shape.moveTo(-w/2+r,0)
 shape.lineTo(w/2-r,0);shape.quadraticCurveTo(w/2,0,w/2,r)
 shape.lineTo(w/2,h-r);shape.quadraticCurveTo(w/2,h,w/2-r,h)
 shape.lineTo(-w/2+r,h);shape.quadraticCurveTo(-w/2,h,-w/2,h-r)
 shape.lineTo(-w/2,r);shape.quadraticCurveTo(-w/2,0,-w/2+r,0)
 const frame=new T.ExtrudeGeometry(shape,{depth:.049,bevelEnabled:false,curveSegments:4})
 const body=light.material(5,null,[.202,.229,.27])
 const panel=new T.ShapeGeometry(shape,4)
 const {position,uv}=panel.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h)
 for(const [side,draw,label] of [[1,luggage,'手荷物検査'],[-1,portrait,'肖像の使用および撮影について']]){
  const u=x+side*.422
  const plate=new T.Mesh(frame,body)
  plate.position.set(u,.315,z);near.add(plate)
  const texture=new T.Texture();texture.anisotropy=mobile?4:8
  const face=new T.Mesh(panel,light.material(10,texture,[1,1,1]))
  face.name='東ゲート前・'+label
  face.position.set(u,.315,z-.002);face.rotation.y=Math.PI;near.add(face)
  pages.push(rangePrint(texture,face,ratio=>print(draw,mobile,ratio),6,9))
  detail(u,.083,z+.015,.716,.041,.54,0x474952)
  const steel=new T.Texture();steel.anisotropy=mobile?4:8
  const top=new T.Mesh(new T.PlaneGeometry(.716,.54),light.material(10,steel,[1,1,1]))
  top.name='台車の警告・'+label
  top.position.set(u,.1047,z+.015);top.rotation.set(-Math.PI/2,0,Math.PI);near.add(top)
  labels.push(rangePrint(steel,top,ratio=>steelBase(mobile,ratio),3.8,5.5))
  for(const j of [-1,1]){
   const b=u+.148*j
   detail(b,.048,z,.042,.068,.394,0x3a3d44)
   for(const k of [-1,1])pipe(b,.034,z+.178*k,.064,.064,.064,0x242834)
   pipe(b,.175,z,.236,.136,.236,0xb6b7b6)
   pipe(b,.243,z,.205,.014,.205,0xc7c9c6)
   pipe(b,.245,z,.052,.162,.052,0x777882)
  }
  stop(u,z+.015,.716,.54)
  occlude(u,z+.015,.746,.57,.53,0,.005,.25)
 }
 // 板の間からのぞく赤白の方向矢印と各台車の金属製の重り。
 detail(x,.579,z+.093,.36,.486,.046,0xb42a26)
 for(let j=0;j<14;j++){
  const w=.216*(1-(j+.5)/14)
  detail(x+.108-(j+.5)*.0155,.579,z+.067,.016,w,.004,0xf5f4eb)
 }
 // 夢洲駅前の別の3台。4月の撮影。黒い柱を挟み、左から禁止3種、入場口、学校団体・優先入場口。
 // 2枚の写真からの位置推定。左は正面を見て左。列柵の一部にはしない。
 const ox=71.978,oz=64.81,turn=-.105,cs=Math.cos(turn),sn=Math.sin(turn)
 const local=(u,v)=>[ox+u*cs+v*sn,oz-u*sn+v*cs]
 const more=[],bases=[]
 const tagHeight=2.156-.304,ratioY=tagHeight/h
 const move=(u,y,v,w,h,d,k)=>{
  const [x,z]=local(u,v);detail(x,y,z,w,h,d,k,turn)
 }
 for(const [i,[u,label]] of [[-.591,'禁煙、火気厳禁、危険物持込厳禁'],[.473,'入場口'],[1.17,'学校団体・優先入場口']].entries()){
  const [a,b]=local(u,.005)
  const plate=new T.Mesh(frame,body)
  plate.position.set(a,.304,b);plate.rotation.y=turn;plate.scale.y=ratioY;near.add(plate)
  const tex=new T.Texture();tex.anisotropy=mobile?4:8
  const face=new T.Mesh(panel,light.material(10,tex,[1,1,1]))
  const [xx,v]=local(u,.056)
  face.position.set(xx,.304,v);face.rotation.y=turn;face.scale.y=ratioY
  face.name='駅前の可動板・'+label;near.add(face)
  more.push(rangePrint(tex,face,r=>print(c=>gateEntry(c,i),mobile,r),5.5,8))
  move(u,.083,.055,.699,.041,.54,0x53545a)
  const steel=new T.Texture();steel.anisotropy=mobile?4:8
  const top=new T.Mesh(new T.PlaneGeometry(.699,.54),light.material(10,steel,[1,1,1]))
  top.name='台車の警告・'+label
  const [ux,vz]=local(u,.055)
  top.position.set(ux,.1047,vz);top.rotation.set(-Math.PI/2,turn,0,'YXZ');near.add(top)
  bases.push(rangePrint(steel,top,r=>steelBase(mobile,r),3.8,5.5))
  for(const j of [-1,1]){
   const w=u+.148*j
   move(w,.048,.055,.042,.068,.394,0x393c42)
   const [x,z]=local(w,.055)
   for(const k of [-1,1]){
    const [ax,bz]=local(w,.055+.178*k)
    pipe(ax,.034,bz,.064,.064,.064,0x232627)
   }
   pipe(x,.175,z,.236,.136,.236,0xacaeaa)
   pipe(x,.243,z,.205,.014,.205,0xc4c8c4)
   pipe(x,.243,z,.052,.153,.052,0x696d73)
  }
  stop(ux,vz,.739,.601)
  occlude(ux,vz,.746,.57,.53,turn,.005,.25)
 }
 // 同じ写真上の柱脚と2本ずつの黒帯、上から垂れる接続線。灯具の上端は近接写真外。
 pipe(ox,3.22,oz,.284,6.44,.284,0x292831)
 pipe(ox,.021,oz,.474,.042,.474,0x49494b)
 stop(ox,oz,.358,.372)
 for(const y of [.36,.42,1.874,1.95]){
  pipe(ox,y,oz,.301,.014,.301,0x151519)
  for(const [a,b]of [[-.277,.172],[.778,.865]])move((a+b)/2,y,.00,b-a,.008,.009,0x18171c)
 }
 const badge=new T.Texture();badge.anisotropy=4
 const patch=new T.Mesh(new T.PlaneGeometry(.094,.069),light.material(10,badge,[1,1,1]))
 const [bx,bz]=local(0,.145)
 patch.position.set(bx,1.634,bz);patch.rotation.y=turn;near.add(patch)
 bases.push(rangePrint(badge,patch,()=>{
  const a=document.createElement('canvas');a.width=99;a.height=72
  const c=a.getContext('2d');c.fillStyle='#fafaf7';c.fillRect(0,0,99,72)
  marks(c,0,0,99,72,33,24,entranceMarks[3],'#202a42')
  return a
 },4,5))
 return (u,v,y)=>{
  const distance=(u-ox)**2+(v-oz)**2+y*y
  for(const update of more)update(distance,distance<77**2)
  for(const update of bases)update(distance,distance<12**2)
  const d=(u-x)**2+(v-z)**2+y*y
  for(const update of pages)update(d,d<77**2)
  for(const update of labels)update(d,d<12**2)
 }
}

const entranceMarks=['.GGGGGGGGGV000000000V000000000V1l1kl5llgF2HqBGGmGAF6HlCqSGvAF6Hm.lXWqAF3HGuFWCGAF0lolCCBg0F1qWFqFCVgV3CXWmFGrgF3RGGlBKrgF6Hq.op__gF2VB_Apr_wV3FxHRlJF0V3HGppqWx0V3mkG6SmnwV2B6WGSFqgV2hrWCXLmgV7BvCVnGpgV1WGrBmWGgV2GKFqVrWgV1lvZuKBugV6HKp5lBvAV2XrRGGr_gV6XrWVqGCgV3HnGB4lHwV1l10100lgF000000000Vg1lllllll','6BlvGU66RkbGU66VplmE66.GFmA66WXGlka7W_.lk61H_VKF61nGB_F65mqmWAa6pqGVE6a6GGXQ65mBHTQ65lhWXA6mVBWXF6aWVGGF65pFElka0000006llllllqGGGGGGGGGGGGGGGGGGGGG','01_LH.X_qmBqCopvHXW_LllFmtuGLVFBFLmH_.FGHFk01_H.KGKqmmBCpFKvHW_.qhGBtuW.VFGCLqr..BFqql01GqFpFllpqmCCpGGBG.GmBBBaqBVqU0garHW.aGrmh05l5kk000000000040g5g0h0g1500000010g0g100000000000000000g0000000000000000000000000000001Fk00400ggl1glAhl5l7k04000k1g000500000000001.LGGFqFyBKGhG.mqHGrVBGGGEbDRGGmKlFmmw000001V__HUvWSRGLBH.rH._q.RLrWZbCWW._LHWrXQ000001llllklllklmhKBmGFq5FhlmBp6llkAqlmkllg00000000545g0040006000500g00000gg00gl45g000500001BlqlBlmxlmBqCiBpqBlVhllulVFhqmKlqlmlhqFg001WSKr.HnCHXC_riR.KLXXy.H_LW_C.nLLrrCWyKGA001XCGm_GnSGCCGqhhFqqGChBCGGGGhGmGGmGGGiFHB000g1k01165l0gk000050hggg000000000410l11gh00000000000010000000000000000000000000000000000000000000000g000000000000000000000000000001llllllllllllqGGGGG.GGGGGGBBllllllllklhlll','w0000000107w0001l00002w005Blqk003w06g000ag02w0E00000J03w7w000007w2wu0000002U2wZ0000000.2yUpyappFEvizUqCqpqaEfyDUqCqqmaEbSDQ4kll5BobSDQ0000000bTzU0g01l10bSyU6U0bZLMfOxY1IGmZ.MvywK2Y07ZvwL2wbm906pvxZ2w2Q000007w2w0q00000t02w01F0006w02w005lllk002w0000000002Rk0400l5002']

// 4月29日の会場記録の3台。文字の大きさと位置は各台を個別に射影した360×1098の版に合わせる。
function gateEntry(c,id){
 const {text,rect,circle,path,ban}=lettering(c)
 const off='#eceef0',ink='#363637',tile='#57585b',mid='#76777b'
 rect(0,0,360,1098,0,'#47464a')
 function vertical(s,x,y,w,h){
  for(let i=0;i<s.length;i++)text(s[i],x,y+i*h,w,h*.88,700)
 }
 function rotate(s,x,y,w,h){
  c.save();c.translate(x,y);c.rotate(Math.PI*.5);text(s,0,0,h,w,700);c.restore()
 }
 function squareTurn(x,y,w,fn){
  c.save();c.translate(x,y);c.scale(w/88,w/88);fn();c.restore()
 }
 function left(x,y,w){
  squareTurn(x,y,w,()=>{
   rect(0,2,88,88,5,'#363638');rect(0,0,88,88,5,'#4c4b4e')
   path('M4 44L31 12H45L22 38H82V50H22L45 76H31Z',off)
  })
 }
 function panel(x,y,student){
  squareTurn(x,y,85,()=>{
   rect(0,0,88,88,4)
   if(student){
    path('M13 75V32H31V17H57V32H75V75H53V62H35V75Z',ink)
    circle(44,25,6);path('M44 21V25H48',ink,1.8)
    for(let u=18;u<72;u+=9)for(let z=36;z<58;z+=8)rect(u,z,5.3,5.5,.4)
   }else{
    circle(36,17,6,ink)
    path('M30 22L34 48H54L67 69L75 65M32 38H48M27 41A21 21 0 1 0 53 65',ink,4.7)
   }
  })
 }
 function broadcast(y){
  rect(16,y,328,166,0,tile)
  rect(47,y+18,57,57,3)
  circle(62,y+47,7,ink);rect(56,y+54,13,21,2,ink)
  c.save();c.translate(0,y);path('M68 71L79 58',ink,5.4);c.restore()
  rect(77,y+40,9,14,.6,ink)
  c.save();c.translate(82,y+24);path('M0 1L12 12L15 0Z',ink)
  path('M-3 5Q-3 13 7 15M-6 8Q-5 16 4 18M-9 11Q-8 17 1 20',ink,1.6);c.restore()
  text('会場内放送の',117,y+17,98,14.4,620)
  text('多言語化サービス',117,y+35,132,14,620)
  text('Multilingualization Service',117,y+53,142,9.1)
  text('for On-site Broadcasts',117,y+65,122,9.1)
  text('SoundUD',281,y+18,35,5)
  text('Webサイト',281,y+24,35,5.2)
  text('SoundUD Website',281,y+32,35,4)
  rect(281,y+40,36,36,0)
  marks(c,283,y+42,32,32,30,30,entranceMarks[0],ink)
  rect(47,y+84,271,.8)
  text('上記のQRコードからWebサイトにアクセスすると、翻訳された',47,y+91,270,7.88)
  text('会場内の放送をテキストと音声で確認することができます。',47,y+102,251,7.85)
  text('Scan the QR code above to access text and audio translations of on-site broadcasts.',47,y+114,269,6.1)
  rect(47,y+127,271,.75)
  text('※「QRコード」は株式会社デンソーウェーブの登録商標です。',47,y+134,174,5.6)
  text('※ “QR Code” is a registered trademark of DENSO WAVE INCORPORATED.',47,y+143,206,5)
 }
 function cash(y){
  rect(16,y,328,150,0,mid)
  circle(77,y+45,30,'#21549a')
  text('CASH',58,y+25,38,11.6)
  text('LESS',58,y+40,36,11.9)
  text('ONLY',62,y+55,27,8.3)
  text('現金は使えません',117,y+31,132,15.5)
  text('Cash Not Accepted',117,y+51,134,12.6)
  rect(46,y+83,271,.9);rect(46,y+133,271,.9)
  marks(c,46,y+91,234,36,129,17,entranceMarks[2],off)
  rect(282,y+91,36,36,.4)
  marks(c,284,y+93,32,32,21,21,entranceMarks[1],ink)
 }
 function steps(){
  rect(16,568,328,171,0,tile)
  text('入場までの流れ',47,581,88,10.8)
  text('Flow of Admission',47,595,87,7.2)
  for(let j=0;j<3;j++){
   c.save();c.translate(47+91*j,610)
   rect(0,0,87,55,3)
   path(j<2?'M0 58H85L92 70L85 82H0Z':'M0 58H87V82H0Z',off)
   if(j===0){
    circle(18,16,5,ink);circle(68,16,5,ink)
    rect(13,22,10,29,1,ink);rect(63,22,10,29,1,ink)
    rect(5,30,75,3,0,ink);rect(38,18,21,33,1,ink)
    path('M62 11L68 8L74 11L73 14H62ZM10 26L18 21L28 28',ink,2.2)
   }else if(j===1){
    rect(37,11,22,38,3,ink);rect(39,14,18,31,2)
    path('M23 17Q27 3 40 2M27 19Q31 10 39 9M35 49L26 37L35 37L34 31L29 31L36 38L38 47',ink,2)
    marks(c,40,21,16,16,21,21,entranceMarks[1],ink)
   }else{
    circle(17,15,5,ink)
    path('M6 32L16 22L26 29L30 27M16 22L12 42L5 48M17 30L24 44',ink,4)
    rect(35,30,41,18,1,ink);marks(c,36,5,19,19,21,21,entranceMarks[1],ink)
   }
   text(['手荷物検査をする','QRコードをかざす','QRコードで入場'][j],9,61,67,7.5,700,ink)
   text(['Baggage screening','Display your QR code','Scan your QR code and enter'][j],8,71,70,5,650,ink)
   c.restore()
  }
  text('QRコードで入場できない場合は個別認証改札へ移動してください。',47,700,271,7.8)
  text('If you cannot enter with the QR code, please move to the Ticket Resolution Station.',47,713,272,5.8)
 }
 if(!id){
  rect(16,15,328,554,0,'#ce401a')
  text('大阪・関西万博会場内は',47,61,270,28)
  text('In the Expo 2025 Osaka, Kansai, Japan',47,102,271,19)
  for(const [j,[jp,en,w,t]]of [['禁煙','No Smoking',77,'煙'],['火気厳禁','No Open Flame',160,'火'],['危険物持込厳禁','No Hazardous Materials',160,'危']].entries()){
   const y=206+135*j
   ban(94,y,42,t);text(jp,147,y-33,w,35,690)
   text(en,147,y+14,j?160:141,19.4,590)
  }
  steps();broadcast(740)
 }else{
  if(id===1){
   left(108,38,141)
   vertical('入場口',171,206,82,97)
   rotate('Entrance',107,206,47,271)
  }else{
   for(const i of [0,1]){
    const x=63+i*144
    left(x-6,42,99);panel(x,155,!i)
    vertical(i?'優先入場口':'学校団体',x+39,258,50,56)
    rotate(i?'Priority':'School Group',x,258,30,i?151:264)
   }
  }
  const shift=id===2?7:0
  broadcast(571+shift);cash(738+shift)
 }
}
