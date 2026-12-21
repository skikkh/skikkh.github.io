import {西の告知,西の図} from './bus-print-lines.js'
// 標柱と液晶の印刷原稿。現地写真 20250531_06/07、DSC07005/07138/07045。
// 運行間隔、現在位置と空席数は当日の可変情報。実在しない便や車両を表示しない。
export const names=['西ゲート北ターミナル','西ゲート南停留所','リング東停留所','東ゲート南停留所','東ゲート北停留所','リング西ターミナル']
const en=['West Gate North Terminal','West Gate South Stop','Grand Ring East Stop','East Gate South Stop','East Gate North Stop','Grand Ring West Terminal']
function tools(c){
 const ink='#20232c',white='#fafafa'
 function word(t,x,y,size,w,col=ink,weight=600){
  c.font=weight+' '+size+'px "Hiragino Sans",sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,w)
 }
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function disk(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function vehicle(x,y,s,col){
  rect(x-34*s,y-16*s,68*s,29*s,col,4*s)
  for(const i of [-1,1])disk(x+i*21*s,y+13*s,6*s,col)
  for(let i=-2;i<=2;i++)rect(x+(12.5*i-4.7)*s,y-12*s,9.4*s,13*s,white,1.4*s)
 }
 return {word,rect,disk,vehicle,ink,white}
}
export function stopPrint(c,n){
 const {word,rect,disk,vehicle,ink,white}=tools(c)
 rect(0,0,400,1200,'#ebebee')
 disk(200,114,83,ink);disk(200,114,75,white);vehicle(200,114,1.84,ink)
 c.save();c.translate(200,354);c.rotate(Math.PI/2)
 word('e Mover',0,0,78,302,ink,500);c.restore()
 rect(102,552,196,2,'#909296')
 disk(200,633,48,ink);disk(200,633,43,white);word(n,200,637,64,67)
 const name=names[n-1]
 for(const [j,t] of [...name].entries()){
  if(t==='ー')rect(226,701+j*45,4,35,ink)
  else word(t,228,718+j*45,37,42)
 }
 c.save();c.translate(168,704+name.length*21);c.rotate(Math.PI/2)
 word(en[n-1],0,0,24,name.length*44,ink,500);c.restore()
}
// 表のガラス、白い駅名欄、裏の名札・通風口を別のUVに置く。
export function monitor(c,n){
 const {word,rect,disk,vehicle,white}=tools(c)
 const blue='#253c91',deep='#223256',paper='#f2f4fa'
 rect(0,0,600,1200,'#1758a4')
 word('e Mover',300,51,48,360,white,700)
 for(const y of [142,1040]){
  rect(55,y-48,490,96,paper,2)
  disk(96,y-15,23,deep);disk(96,y-15,20,paper)
  word(n,96,y-14,28,33,deep);vehicle(96,y+23,.8,deep)
  word(names[n-1],334,y-18,32,390,deep);word(en[n-1],334,y+20,24,385,deep)
 }
 for(let j=0;j<7;j++)for(let i=0;i<22;i++)rect(65+21*i,1100+j*10,16,5,'#142f54',2)
 rect(60,236,480,726,'#121c29',5);rect(68,244,464,709,'#d9e7f3')
 rect(68,244,464,35,blue)
 word('e Mover',300,261,22,388,white)
 const col='#4366c2'
 rect(102,355,396,7,col)
 for(let i=0;i<6;i++){
  const x=106+77*i
  word(names[i],x,303,10,74,deep)
  word(en[i],x,319,7.6,73,deep)
  disk(x,358,16,i===n-1?'#db4275':col)
  disk(x,358,12,white);word(i+1,x,359,18,22,deep)
 }
 rect(68,412,464,34,deep)
 word('運行中のバス位置情報　Real-time Bus Location Information',300,429,15,438,white)
 const stops=[[170,499],[180,633],[386,733],[442,664],[388,569],[239,533]]
 const path=[stops[0],[186,474],[153,461],[107,536],[158,591],[200,594],stops[1],[168,663],[224,676],[259,712],[309,732],[352,719],stops[2],[407,753],[438,713],[422,695],stops[3],[489,600],[422,542],stops[4],[253,514],stops[5]]
 c.beginPath();c.arc(301,634,85,0,Math.PI*2);c.lineWidth=13;c.strokeStyle='#94c5ca';c.stroke()
 c.lineJoin='round'
 for(const [width,color] of [[10,blue],[5,'#9aace8']]){
  c.beginPath();for(const p of path)c.lineTo(...p)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 for(const [i,[x,y]] of stops.entries()){
  disk(x,y,11,white);disk(x,y,9,col);word(i+1,x,y+1,12,13,white)
  const [u,v]=[[130,468],[132,614],[431,771],[466,688],[400,520],[270,484]][i]
  rect(u-60,v-14,120,28,i===n-1?'#c44284':blue,5)
  word(names[i],u,v-5,11,115,white);word(en[i],u,v+6,8,115,white)
 }
 rect(68,797,464,30,blue)
 word('ご案内　Information',300,812,17,393,white)
 // DSC08142の時間帯区分。車両の現在位置は固定しない。
 word('e Moverは時間帯により運行ルートが異なります',300,848,17,448,deep)
 word('行き先をよくお確かめのうえご乗車ください',300,869,17,444,deep)
 word('e Mover routes vary depending on the time of day.',300,891,13,415,deep)
 word('Please check your destination carefully before boarding.',300,908,13,418,deep)
 rect(82,920,435,25,deep)
 word('始発 First 〜 11:30　　　 11:30 〜 最終 Last',300,933,14,420,white)
}

// 原寸を斜め補正して抽出した印字のエッジ。判読できない字をフォントで置き換えない。
export function traces(c,src,x,y,w,h,color){
 const [u,v,mask]=src,bits=atob(mask)
 c.fillStyle=color
 for(let i=0;i<u*v;i++){
  if(!(bits.charCodeAt(i>>3)&(128>>(i&7))))continue
  const a=i%u,b=Math.floor(i/u)
  c.fillRect(x+a*w/u,y+b*h/v,w/u+.14,h/v+.14)
 }
}
// DSC07045（⑥の側面）、DSC08142（中央の運行区分の正面）。
export function sideNotices(c){
 const {word,rect,disk}=tools(c)
 const blue='#273879',white='#eff0ee'
 rect(0,0,400,1600,'#d7d9dd')
 rect(35,12,342,447,white)
 for(const y of [64,365])rect(76,y,247,40,'#eabb4a')
 traces(c,西の告知,35,12,342,447,'#633337')
 rect(3,486,394,526,'#f5f4ee')
 rect(22,505,356,32,blue,15)
 word('ご案内　Information',200,522,16,331,white)
 word('e Moverは時間帯により運行ルートが異なります',200,559,18,355)
 word('行き先をよくお確かめのうえご乗車ください',200,585,17,355)
 word('e Mover routes vary depending on the time of day.',200,607,14,349)
 word('Please check your destination carefully before boarding.',200,625,14,349)
 rect(18,659,364,46,'#252630')
 word('始発 First 〜 11:30　　　　11:30 〜 最終 Last',200,681,16,344,white)
 for(let i=0;i<2;i++){
  const left=15+186*i
  c.strokeStyle='#86c5d7';c.lineWidth=9;c.beginPath();c.arc(left+88,838,48,0,Math.PI*2);c.stroke()
  c.strokeStyle='#3865ac';c.lineWidth=8;c.beginPath()
  for(const [x,y] of [[41,764],[54,732],[47,726],[13,798],[57,839],[45,868],[87,887],[119,867],[146,894],[160,855],[149,833]])c.lineTo(left+x,y)
  if(i)for(const [x,y] of [[173,789],[148,753],[142,768],[81,744],[72,780]])c.lineTo(left+x,y)
  c.stroke()
  for(const [j,[x,y]] of [[41,764],[57,839],[119,867],[149,833],[142,768],[72,780]].entries()){
   const active=i||j<4
   disk(left+x,y,12,active?blue:'#bfc2c8');word(j+1,left+x,y,13,20,active?white:blue)
  }
 }
 word('e Mover',203,973,22,127,blue)
 rect(3,1034,394,546,'#eceef4')
 rect(5,1037,390,43,'#ba3443')
 rect(5,1497,390,79,blue)
 traces(c,西の図,5,1037,390,540,'#193d74')
 word('e Mover',88,1134,19,105,blue)
}
