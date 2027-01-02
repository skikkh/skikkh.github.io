import {pen2d,outline} from './ext-l-ink.js'
// 共有の印刷面に埋め込まれた柱。両側の文字は個別に正立させ、側面・脚・無地の裏を維持。
// 未来食堂は4月19日、P25は4月29日と公式のChowa-07の同じ柱を照合。
import * as T from './lib/three.module.min.js'
import {rangePrint} from './east-plaza-posts.js'

const latin='Arial, "Helvetica Neue", sans-serif'
const jp='"Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif'
function art(w,h,width){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=Math.round(width*h/w)
 const c=pen2d(canvas)
 c.scale(canvas.width/w,canvas.height/h);c.textBaseline='middle'
 function box(x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function letters(s,x,y,size,to,color='#f7f8f9',bold=500,font=jp,edge=false){
  c.save();c.font=bold+' '+size+'px '+font;c.fillStyle=color
  const m=c.measureText(s)
  c.translate(x,y);c.scale(to/m.width,1)
  if(edge){c.lineJoin='round';c.lineWidth=2.8;c.strokeStyle='#337d77';c.strokeText(s,0,0)}
  c.fillText(s,0,0);c.restore()
 }
 function disk(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 return {canvas,c,box,letters,disk}
}

function foodMark(p,x,y,r,ink){
 const {c,disk}=p
 disk(x,y,r,'#f5f6f8')
 c.save();c.translate(x,y);c.scale(r/100,r/100);c.fillStyle=ink
 c.beginPath();c.moveTo(-22,68);c.lineTo(-32,68);c.lineTo(-32,-5)
 c.quadraticCurveTo(-45,-12,-44,-26);c.lineTo(-42,-71)
 for(let i=0;i<4;i++){
  const t=-42+i*9
  c.lineTo(t+5,-71)
  if(i!==3){
   c.lineTo(t+5,-31);c.quadraticCurveTo(t+7,-26,t+9,-31);c.lineTo(t+9,-71)
  }
 }
 c.lineTo(-10,-26);c.quadraticCurveTo(-10,-12,-22,-5);c.closePath();c.fill()
 c.beginPath();c.moveTo(38,-71);c.quadraticCurveTo(20,-68,20,-38)
 c.lineTo(20,4);c.quadraticCurveTo(21,11,29,14);c.lineTo(29,68);c.lineTo(39,68);c.lineTo(39,-71);c.fill();c.restore()
}

function future(ratio,mobile){
 const p=art(416,2156,ratio===1?(mobile?352:496):80)
 const {canvas,c,box,letters}=p
 const surface=c.createLinearGradient(0,0,0,2156)
 surface.addColorStop(0,'#787d88');surface.addColorStop(.33,'#656b77');surface.addColorStop(1,'#727984')
 box(0,0,416,2156,surface);box(0,0,3.4,2156,'#8e95a0');box(412,0,4,2156,'#565b65')
 foodMark(p,208,156,106,'#707680')
 letters('EARTH TABLE',83,306,35,249,undefined,600,latin)
 letters('～未来食堂～',107,348,34,202,undefined,600)
 letters('EARTH TABLE - Future Diner',68,381,21.5,280,undefined,600,latin)
 box(51,548,318,811,'#666c75',6);box(54,550,313,805,'#444d57',5)
 box(57,553,306,2.1,'#aeb3be');foodMark(p,90,590,21.8,'#424b54')
 for(const y of [620,691,781,852,923])box(124,y,241,1.7,'#c8ced4')
 const rows=[
  ['f fields',580,54,'f fields',602,32],
  ['とんかつ乃ぐち',648,113,'tonkatsu NOGUCHI',672,88],
  ['EARTH SWEETS',717,103,'EARTH SWEETS ～Presented by Takeshita Seika～',760,224],
  ['GF RAMEN LAB 大阪・関西万博店',808,226,'GF RAMEN LAB EXPO 2025 STORE',832,166],
  ['テラスニチレイ',879,109,'Terrace Nichirei',901,77],
  ['THEO’S CAFÉ',949,102,'THEO’S CAFÉ',972,65]
 ]
 for(const [text,y,w,en,ey,ew]of rows){
  const family=/[ぁ-龥]/.test(text)?jp:latin
  letters(text,128,y,17.7,w,undefined,600,family)
  letters(en,128,ey,11.3,ew,undefined,600,latin)
 }
 letters('～Presented by Takeshita Seika～',128,738,17,225,undefined,600,latin)
 return canvas
}

function rest(ratio,mobile){
 const p=art(416,1428,ratio===1?(mobile?432:592):96)
 const {canvas,c,box,letters,disk}=p
 const shell=c.createLinearGradient(0,0,300,1150)
 shell.addColorStop(0,'#e0e5ec');shell.addColorStop(1,'#f2f2f3')
 box(0,0,416,1428,'#edece9');box(12,12,392,1404,shell)
 for(const x of [9,406])for(const y of [12,242,503,762,1011,1230,1416]){
  disk(x,y,3.2,'#c3c6c3');disk(x-.6,y-1,2.4,'#f4f2ed')
 }
 box(70,37,278,168,'#52ae98',84)
 letters('P',109,127,94,54,'#fafbff',700,latin,true)
 letters('25',181,127,94,117,'#fafbff',700,latin,true)
 for(const [i,ch]of Array.from('団体休憩所').entries())letters(ch,202,290+i*101,94,92,'#463f3c',600)
 c.save();c.translate(149,249);c.rotate(Math.PI/2)
 letters('Group Rest area',0,0,52,465,'#46413e',600,latin);c.restore()
 // 4月29日には団体の「団体」と英語の先頭が白い紙の下に隠れる。元の版を先に組む。
 box(70,208,290,211,'#dedfe7',2);box(70,207,288,209,'#f1f1f9',2)
 // 紙の下の字は輪郭なので、紙も同じ層に塗って隠す。
 outline(c,'M70 207H358V416H70Z','#f1f1f9')
 for(const x of [77,327])box(x,209,22,11,'#f6f6fb')
 letters('一般開放中',145,264,35,139,'#242427',600)
 letters('ご自由にご利用ください',109,314,21,208,'#29282b',500)
 letters('Feel free to use',124,349,24,174,'#2a292d',600,latin)
 letters('the rest area',139,374,24,146,'#2a292d',600,latin)
 // 同じ開放案内の下の閉場時刻は公式360度の正面と斜めの両方で確認。
 box(40,781,336,221,'#c6bfb7',8);box(43,782,330,216,'#f5ede0',6)
 box(52,808,312,167,'#e6e4dc');box(61,814,294,153,'#333439',2)
 letters('CLOSE',96,859,57,225,'#f7f6ee',700,latin)
 letters('21:00',88,926,71,244,'#f7f6ee',700,latin)
 for(const y of [789,801,980,992])for(const x of [51,365]){disk(x,y,4.6,'#aaa699');disk(x-.6,y-1,3,'#d4d2c5')}
 return canvas
}

// ウォータープラザの店舗案内。公式店舗一覧、日英の会場図、上下の行数はPLATEAUの原寸で照合。
// 白丸の3番目はサンドイッチと飲み物。売店の包みと袋、トイレの男女とは分ける。
function storeMark(p,x,y,r,kind,ink){
 if(kind==='食'){foodMark(p,x,y,r,ink);return}
 const {c,box,disk}=p
 const white='#f5f6f8'
 disk(x,y,r,white)
 c.save();c.translate(x,y);c.scale(r/100,r/100)
 const path=(v,color=ink)=>{
  c.beginPath();for(const [a,b] of v)c.lineTo(a,b)
  c.closePath();c.fillStyle=color;c.fill()
 }
 if(kind==='店'){
  c.beginPath();c.arc(5,-40,16,Math.PI,2*Math.PI);c.lineWidth=9;c.strokeStyle=ink;c.stroke()
  box(-43,-43,96,110,ink);box(-34,-34,78,91,white)
  box(-70,-25,65,100,white);box(-59,-11,48,75,ink)
  for(const [u,v] of [[-61,-2],[-52,-16],[-38,-17],[-22,-18],[-7,-9],[-2,4],[-60,25],[-60,55],[-40,68],[-10,60]]){
   c.beginPath();c.moveTo(u,v);c.lineTo(-23,13);c.strokeStyle=white;c.lineWidth=5;c.stroke()
  }
 }else if(kind==='コンビニ'){
  path([[-71,-41],[0,-65],[71,-41],[71,-29],[0,-53],[-71,-29]])
  path([[-52,6],[-52,68],[-4,68]])
  path([[-49,4],[-32,4],[14,68],[0,68]])
  box(6,4,38,64,ink,7);box(12,7,26,56,white,5)
  box(16,-17,19,24,ink,3)
  path([[23,-20],[31,-34],[55,-30],[53,-25],[34,-29],[27,-17]])
  box(6,12,7,28,ink);box(36,10,8,50,ink)
 }else{
  for(const u of [-28,28]){
   disk(u,-51,12,ink);box(u-14,-33,28,51,ink,5)
   for(const j of [-1,1]){box(u+j*7-5,16,10,47,ink,3);box(u+j*18-4,-30,8,45,ink,4)}
  }
  path([[16,-19],[2,32],[54,32],[40,-19]])
 }
 c.restore()
}

function waterfront(p,west){
 const {canvas,c,box,letters}=p,ink=west?'#474c55':'#424a54'
 const W=west?115:76,H=west?506:358
 const g=c.createLinearGradient(0,0,W*.3,H)
 g.addColorStop(0,west?'#666971':'#5e6570');g.addColorStop(.69,west?'#535862':'#454d58');g.addColorStop(1,'#68717b')
 box(0,0,W,H,g);box(.3,.2,.6,H,'#898f94')
 for(const [k,kind]of ['食','店','コンビニ'].entries()){
  const x=(k===0?.278:k===1?.722:.5)*W,y=(k===2?.632:.256)*W
  storeMark(p,x,y,W*.19,kind,'#5d646d')
 }
 const titleW=.665*W
 letters('ウォータープラザ',.5*(W-titleW),.927*W,.077*W,titleW,undefined,600)
 letters('マーケットプレイス '+(west?'西':'東'),.098*W,1.035*W,.077*W,.804*W,undefined,600)
 letters(west?'Water Plaza West Marketplace':'Water Plaza East Marketplace',.113*W,1.125*W,.0505*W,.774*W,undefined,600,latin)
 const x0=west?221.85:222.16,y0=west?3.95:99.3
 c.save();c.translate(-x0,-y0)
 const l=west?239:229.5,r=west?326:290.5,t=west?151:196,b=west?334:317
 const x=west?258:242.5,xi=west?246:235
 const large=west?4.35:3.12,small=west?2.9:2.16
 box(l-.35,t-.2,r-l+.6,b-t+.6,'#727981',.87);box(l,t,r-l,b-t,ink,.8)
 box(l+.5,t+.34,r-l-1,west?.37:.25,'#adb2ba')
 const line=(y,all=false)=>box(all?l+.76:x-.4,y,r-(all?l+.76:x-.4)-.8,west?.31:.22,'#c5c9ce')
 const mark=(kind,y)=>storeMark(p,xi,y,west?5.77:4.17,kind,ink)
 const title=(name,y,w,n=large)=>letters(name,x,y,n,w,undefined,600,/[ぁ-龥]/.test(name)?jp:latin)
 const sub=(name,y,w)=>title(name,y,w,small)
 const floor=(s,y)=>letters(s,xi-large*.9,y,large*1.3,large*1.7,undefined,700,latin)
 if(west){
  floor('2F',155);mark('食',167)
  title('水空 SUIKUU',165,31);sub('SUIKUU',171,12);line(177)
  title('近大卒の魚と紀州の恵み',183,48);title('近畿大学水産研究所',189,40);title('大阪・関西万博ウォータープラザ店',195,65)
  sub('Kindai University Aquaculture Research',201,57)
  sub('Institute Restaurant at the Water Plaza,',205,60)
  sub('Expo 2025 Osaka, Kansai, Japan',209,48)
  line(216,true);floor('1F',223);mark('食',235)
  title('SUNTORY PARK CAFE',233,53);sub('SUNTORY PARK CAFE',239,32)
  line(244,true);mark('店',252)
  title('URBAN RESEARCH EXPO2025 STORE',250,67);sub('URBAN RESEARCH EXPO2025 STORE',256,47)
  line(261,true);mark('コンビニ',269)
  title('セブン-イレブン',267,36);title('ウォータープラザ店',273,42)
  sub('7-Eleven Water Plaza',278,38)
  line(283,true);mark('トイレ',292)
  title('トイレ',289,12.3);sub('Toilet',295,8)
 }else{
  floor('2F',200);mark('食',207)
  title('好きやねん大阪 フードコート',205,41);title('EAST SIDE',209,17.7)
  sub('I LOVE OSAKA FOOD COURT EAST',213,34)
  line(216,true);mark('トイレ',223)
  title('トイレ',221,9);sub('Toilet',225,6)
  line(228,true);floor('1F',233);mark('食',242)
  title('醗酵食堂 Hasshoku',240,31)
  sub('Hasshoku - Japanese fermented food dining hall',244,45.5)
  line(248)
  title('MARE produced by Mrs.Istanbul',252,45);sub('MARE produced by Mrs.Istanbul',256,31)
  line(260,true);mark('店',265)
  title('felissimore（フェリシモっと）大阪・関西万博店',264,45)
  sub('felissimore EXPO2025 STORE',268,29)
  line(272,true);mark('コンビニ',278)
  title('ファミリーマート',276,25);title('大阪・関西万博店',280,24)
  sub('FamilyMart Expo 2025 STORE',284,28)
  line(287,true);mark('トイレ',294)
  title('トイレ',292,9);sub('Toilet',296,6)
 }
 c.restore()
 return canvas
}
function marketWest(ratio,mobile){return waterfront(art(115,506,ratio===1?(mobile?400:568):96),true)}
function marketEast(ratio,mobile){return waterfront(art(76,358,ratio===1?(mobile?384:528):96),false)}

// 建物東の独立表示器。会期記録にある章と標語のコマ。下の無関係な筐体は共有画像のまま残す。
function themeScreen(ratio,mobile){
 const {canvas,c,box,letters,disk}=art(125,248,ratio===1?(mobile?600:900):142)
 const tint=c.createLinearGradient(0,0,117,248)
 tint.addColorStop(0,'#bfc9d4');tint.addColorStop(.48,'#d1dce5');tint.addColorStop(1,'#bcc8d7')
 box(0,0,125,248,'#0e1118');box(3.4,7,118.2,231,tint,1.3)
 box(1,0,123,.65,'#c8cacf');box(4,236.8,117,.5,'#9aa6b5')
 const ink='#21263b'
 letters('いのち輝く',37,56.5,9.5,51,ink,700)
 letters('未来社会のデザイン',16,70.8,9.7,93,ink,700)
 c.save();c.translate(42.5,89);c.scale(.176,.178)
 const red='#c61626',blue='#05549b'
 for(const [x,y,r]of [[27,80,27],[64,90,23],[66,52,24],[99,28,28],[158,37,37],[182,121,26],[178,178,39],[127,216,34],[79,211,25],[36,135,33]])disk(x,y,r,red)
 for(const [x,y,rx,ry]of [[185,81,44,20],[56,176,18,31]]){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=red;c.fill()
 }
 for(const [x,y,r,u,v]of [[21,79,14,15,75],[44,140,14.5,44,133],[168,25,15.5,174,18],[189,181,18,201,178],[124,230,12,124,236]]){
  disk(x,y,r,'#f1f2f0');disk(u,v,r*.49,blue)
 }
 c.restore()
 letters('OSAKA, KANSAI, JAPAN',48.8,137.8,2.1,27.4,ink,500,latin)
 letters('EXPO',48.8,143.7,9.6,27.4,ink,600,latin);letters('2025',48.8,155.4,9.5,27.4,ink,600,latin)
 letters('ぜんぶのいのちと、',27,178.8,8.1,71,ink,650)
 letters('ワクワクする未来へ。',23,188.1,8.1,79,ink,650)
 return canvas
}

// 中心x,z、法線x,z、幅、高さ、表示面。元の法線に向いた側だけに印刷する。
const columns=[
 ['ウォータープラザ西',marketWest,[[-257.6814,82.76796,.32435,-.94594,.49583,2.20165],[-257.70395,82.84032,-.31885,.94781,.50435,2.20165]]],
 ['ウォータープラザ東',marketEast,[[161.76329,203.49413,-.80707,.59045,.45829,2.12726],[161.83997,203.43784,.81645,-.57741,.45302,2.12726]]],
 ['東棟の会場テーマ',themeScreen,[[167.96436,213.81865,.83954,-.5433,.74707,2.3396,248/392.79]]],
 ['未来食堂',future,[[-46.547,-51.021,.952,-.305,.414,2.139],[-46.584,-51.005,-.952,.305,.414,2.139]]],
 ['団体休憩所 P25',rest,[[132.368,99.007,-.372,.928,.584,1.998]]]
]

function geometry(P,U){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.computeVertexNormals()
 return g
}

export function shopColumns(scene,light,mobile,ring){
 const base=ring.find(m=>m.userData.group===103&&m.userData.label==='signs')
 const index=base?.geometry.index,I=index?.array
 if(!I||scene.getObjectByName('未来食堂・共用印刷'))return ()=>{}
 const {position:p,uv}=base.geometry.attributes
 const entries=[]
 for(const [name,draw,planes]of columns){
  const farP=[],farU=[],pending=[],replaced=[]
  for(const [x,z,nx,nz,w,h,heightRatio=1]of planes){
   const P=[],U=[]
   const belongs=i=>{
    const a=p.getX(i)-x,b=p.getZ(i)-z,y=p.getY(i)
    return Math.abs(a*nx+b*nz)<.006&&Math.abs(Math.abs(a*nz-b*nx)-w*.5)<.007&&Math.min(Math.abs(y+.0069),Math.abs(y-h))<.006
   }
   for(let j=0;j<I.length;j+=3){
    if(Math.abs(p.getX(I[j])-x)>.5||!belongs(I[j])||!belongs(I[j+1])||!belongs(I[j+2]))continue
    if(I[j]===I[j+1]||I[j]===I[j+2]||I[j+1]===I[j+2])continue
    replaced.push(j)
    for(let k=j;k<j+3;k++){
     const i=I[k],a=p.getX(i),b=p.getY(i),d=p.getZ(i)
     P.push(a,b,d);farP.push(a,b,d)
     U.push((a-x)*nz-(d-z)*nx>0?1:0,b>h*.5?1:0)
     farU.push(uv.getX(i),uv.getY(i))
    }
   }
   pending.push({P,U,x,z,nx,nz,heightRatio})
  }
  if(pending.some(m=>m.P.length!==18))continue
  const far=new T.Mesh(geometry(farP,farU),base.material)
  far.name=name+'・共用印刷';scene.add(far)
  for(const [k,m]of pending.entries()){
   if(m.heightRatio<1){
    // 下端の筐体と表面反射は元のUVを切り分けて維持する。表示面と二重に描かない。
    const S=m.P.slice(),V=farU.slice(k*12,k*12+12)
    const a=m.U[1]?0:m.U[3]?1:2,b=!m.U[1]?0:!m.U[3]?1:2
    const top=m.P[a*3+1],low=m.P[b*3+1]
    const from=top+(low-top)*m.heightRatio,uvEdge=V[2*a+1]+(V[2*b+1]-V[2*a+1])*m.heightRatio
    for(let j=0;j<6;j++){
     if(m.U[j*2+1]){S[3*j+1]=from;V[2*j+1]=uvEdge}
     else m.P[3*j+1]=from
    }
    const foot=new T.Mesh(geometry(S,V),base.material)
    foot.name=name+'・筐体';foot.visible=false;scene.add(foot);m.foot=foot
   }
   const tex=new T.Texture();tex.anisotropy=mobile?4:8
   const face=new T.Mesh(geometry(m.P,m.U),light.material(10,tex,[1,1,1]))
   face.name=name+(k?'・反対側':'・正面')
   face.visible=false;scene.add(face)
   m.update=rangePrint(tex,face,ratio=>draw(ratio,mobile),5,8)
  }
  for(const j of replaced)I[j+1]=I[j+2]=I[j]
  entries.push({far,pending})
 }
 if(entries.length)index.needsUpdate=true
 return camera=>{
  for(const {far,pending}of entries){
   const a=camera.x-pending[0].x,b=camera.z-pending[0].z
   const distance=a*a+b*b+(camera.y-1.23)**2
   if(distance>=32*32&&far.visible)continue
   far.visible=distance>=32*32
   for(const m of pending){
    const front=!far.visible&&(camera.x-m.x)*m.nx+(camera.z-m.z)*m.nz>0
    m.update(distance,front)
    if(m.foot)m.foot.visible=front
   }
  }
 }
}
