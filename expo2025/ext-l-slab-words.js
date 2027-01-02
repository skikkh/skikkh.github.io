// 灰色の案内の柱10本と森の方向標2本のうち、読めた字と絵。柱の形は担当Q（ext-common-q-shore-cabinet.js）。
// 読んだ実写（協会の360度実写）: L 06=309、L 01=263と266、E11=87、A=315、B=318、C=323、休憩所=349、トイレ=361。
// 描く単位はmm。x は柱の中心から右、y は上端から下。
// 読んだ実写（L20）: E12と緑の案内柱=671、JKAの画面=918。
// 描いていない物（未確認）: E12の赤い小さい札3行、緑の案内柱の字、 E11の英字の列、A・B・Cの英字の行と下の細かい字、Aの丸の絵、E・F・G・Jの字、休憩所の3つ目の小さい丸の絵、トイレの下の小さい印。
import {record,plate,outline} from './ext-l-ink.js'
import {fit,one} from './ext-l-serbia.js'
const pale='#eceef0',ink='#3a3f49'
const turn=(p,x,y,draw)=>{p.c.save();p.c.translate(x,y);p.c.rotate(Math.PI/2);draw();p.c.restore()}
// 縦書き。英字は立てたまま、「ー」とかぎ括弧は90度回す。
export function column(p,text,x,top,bottom,size,color=pale,weight=600){
 const list=[...text],span=ch=>ch===' '?.5:1,all=list.reduce((s,ch)=>s+span(ch),0),step=(bottom-top)/all
 let y=top
 for(const ch of list){
  const h=step*span(ch),m=y+h/2;y+=h
  if(ch===' ')continue
  if('ー「」'.includes(ch))turn(p,x,m,()=>one(p,ch,0,size*.36,size,color,weight))
  else one(p,ch,x,m+size*.36,size,color,weight)
 }
}
export const side=(p,text,x,y0,y1,cap,color=pale)=>turn(p,x-cap/2,y0,()=>fit(p,text,0,y1-y0,0,cap/.733,color,500))
const badge=(p,letter,number)=>{fit(p,letter,-58,-10,200,70/.733,pale,500);fit(p,number,8,126,200,70/.733,pale,500)}
const row=(p,s,half,base,cap,weight=600)=>fit(p,s,-half,half,base,cap/.733,pale,weight)
const market=letter=>p=>{row(p,'風の広場',65,224,25);row(p,'マーケットプレイス '+letter,146,261,24)}
const shape=(p,d,[x,y],k,o={})=>outline(p.c,d,ink,{map:(a,b)=>[x+a*k*(o.flip||1),y+b*k],...(o.wide?{wide:o.wide}:{})})
const dot=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}A${r} ${r} 0 0 1 ${x-r} ${y}Z`
// 男女の絵（森の方向標 woods-markers.js の絵と同じ形）。
function people(p,[x,y],k){
 shape(p,dot(0,-26,6)+'M-12 -11Q-12 -17 -7 -17H7Q12 -17 12 -11V9H7V31H-7V9H-12Z',[x-19*k,y],k)
 shape(p,dot(0,-26,6)+'M-7 -17H7L16 11H6V31H-6V11H-16Z',[x+19*k,y],k)
}
// 向き合って座る2人（休憩所）
const seats=p=>{
  for(const flip of [-1,1]){const at=[0,345],k=.68,o={flip}
   shape(p,dot(22,-50,15),at,k,o)
   shape(p,'M20 -22L23 4L61 8L72 52',at,k,{flip,wide:17*k});shape(p,'M32 -17L38 -8L53 -7',at,k,{flip,wide:9*k});shape(p,'M5 -33L9 23H45',at,k,{flip,wide:8*k});shape(p,'M32 26V54',at,k,{flip,wide:8*k})}
}
const words={
 slabL06:p=>{badge(p,'L','06');column(p,'EXPO アリーナ「Matsuri」',62,298,1655,84);side(p,'EXPO Arena “Matsuri”',-30,298,975,46)},
 slabL01:p=>{badge(p,'L','01');column(p,'ギャラリー WEST',62,298,1035,84);side(p,'Gallery WEST',-30,298,700,46)},
 slabE11:p=>{badge(p,'E','11');column(p,'EXPO ホール「シャインハット」',62,298,1500,84)},
 slabE12:p=>{badge(p,'E','12');column(p,'EXPO ナショナルデーホール',54,312,1235,72);column(p,'「レイガーデン」',-33,312,765,62);side(p,'EXPO National Day Hall “Ray Garden”',-107,312,1190,36);people(p,[-10,1688],1.55)},
 // 白い枠の画面の下の、公益財団法人JKAの印と名前。印は2つの輪と、右の先のとがり。印の色は実写1種類から。
 wideScreen:p=>{
  const {c}=p,navy='#2c3f4e',loop=(x,r,w,tip,parts)=>{for(const [a,b,col]of parts){const f=q=>{const t=q*Math.PI/180;return `${(x+r*Math.cos(t)).toFixed(1)} ${(2010+r*Math.sin(t)).toFixed(1)}`};outline(c,`M${f(a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${f(b)}`,col,{wide:w})}
   const u=x+r*Math.cos(.62),v=r*Math.sin(.62);outline(c,`M${u} ${2010-v}Q${u+r*.12} ${2010-v*.42} ${tip} 2010Q${u+r*.12} ${2010+v*.42} ${u} ${2010+v}Q${u+r*.17} 2010 ${u} ${2010-v}Z`,parts.at(-1)[2])}
  loop(-532,139,13,-339,[[60,200,'#8d99a6'],[200,275,'#d99a72'],[275,325,'#d98f80'],[-35,60,'#c98d9c']])
  loop(-684,139,32,-486,[[35,325,navy],[-35,35,navy]])
  fit(p,'公益財団法人',-286,400,2060,112,navy,500);fit(p,'JK',430,690,2071,203,navy,700)
  outline(c,'M698 2071L757 1923H792L850 2071H812L774 1968L736 2071Z',navy)
  fit(p,'Japan Keirin Autorace Foundation',-286,866,2146,50,navy,500)},
 // 緑の案内柱の、中ほどの白い波の帯。
 greenPost:p=>outline(p.c,'M-305 440C-215 478 -130 502 -50 498C60 492 150 436 305 390V452C215 446 160 462 90 492C0 536 -90 566 -190 560C-240 556 -280 545 -305 530Z','#d3d6d3'),
 slabA:market('A'),slabB:market('B'),slabC:market('C'),
 postRest:p=>{
  seats(p)
  shape(p,dot(0,-27,8)+'M-12 -12h19v39h8v6h-30v-6h8v-33h-5Z',[-50,520],.76);people(p,[50,520],.76)
  column(p,'休憩所',28,669,924,84);side(p,'Rest Area',-60,675,917,40)},
 // 4つ目の小さい丸の絵は、最大の細かさでも読めないので丸だけ。
 postRest2:p=>{
  seats(p)
  shape(p,dot(0,-27,8)+'M-12 -12h19v39h8v6h-30v-6h8v-33h-5Z',[-47,503],.69);people(p,[44,503],.69)
  shape(p,'M-9 -31H9V-9H31V9H9V31H-9V9H-31V-9H-9Z',[-47,600],.6)
  column(p,'休憩所',36,672,930,82);side(p,'Rest Area',-52,678,915,38)},
 // 海沿いの受変電設備の箱（協会の360度実写287）。読めない札（緑の枠の「?電中」、「高電圧」の上の2字、低圧側の札）は空ける。
 power:p=>{
  ;[...'変電設備'].forEach((ch,i)=>one(p,ch,-715+i*89,437,75,'#3b403b',700))
  ;[...'高電圧'].forEach((ch,i)=>one(p,ch,-641+i*62,1209,50,'#4a4f5c',700))
  ;[...'高圧受電盤'].forEach((ch,i)=>one(p,ch,-683+i*50.5,69.5,43,'#565b66',500))},
 postToilet:p=>{people(p,[0,345],1.46);column(p,'トイレ',32,449,685,76);side(p,'Toilets',-55,457,610,40)}
}
const zoom={slabE12:1.134}
const half={slabE12:[221,2200,.053],wideScreen:[1510,2410,.003],greenPost:[305,1850,.003],power:[1050,2200,.0066],postRest2:[160,1540,.032],postRest:[160,1540,.032],postToilet:[160,1540,.032]}
// 両面に付ける（表裏とも同じ字。L 01は実写の両面で確認、ほかは片面の実写から）。
export function slabWords(group,key,light){
 const draw=words[key];if(!draw)return
 const [w,h,d]=half[key]||[195,1940,.0335]
 for(const face of key==='power'||key==='wideScreen'||key==='greenPost'||key.startsWith('post')&&key!=='postRest2'?[1]:[1,-1]){
  const cv=document.createElement('canvas');cv.width=2*w;cv.height=h
  const c=record(cv);c.translate(w,0);if(zoom[key])c.scale(zoom[key],zoom[key]);draw({c})
  group.updateMatrixWorld(true)
  const at=group.localToWorld(group.position.clone().set(-w/1e3*face,h/1e3,d*face)),to=group.localToWorld(group.position.clone().set(w/1e3*face,h/1e3,d*face)).sub(at)
  plate(group,cv,light,{at:at.toArray(),right:to.toArray(),down:[0,-h/1e3,0],name:'案内の柱の字 '+key})
 }
}
