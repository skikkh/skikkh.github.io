// 既設の掲示用画像の右下の余白。正面と北小口は別柄。原写真、手書きの署名・絵は使わない。
export const frontArea=[516/1024,688/1024,881/1024,1019/1024]
export const sideArea=[891/1024,688/1024,1020/1024,914/1024]
const red='#db2341',blue='#087bbc',paper='#efefef'
function dot(c,x,y,r,ink){
  c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
}
function letters(c,str,x,y,w,h,ink){
  c.fillStyle=ink;c.font=h+'px Arial,"Hiragino Sans",sans-serif'
  c.textAlign='center';c.fillText(str,x,y,w)
}
// 284-0と284-4の同じ位置の柄を左右から見る。中央の記章は会場図（map-badges.js）と共通。
function face(c){
  c.save()
  c.beginPath();c.rect(5,34,390,208);c.clip()
  const ink=(color,path)=>{c.fillStyle=color;c.fill(new Path2D(path))}
  ink('#dcdad9','M0 0H213C200 94 118 22 101 56Q95 5 0 56Z M0 102Q61 118 86 104C50 240 168 141 197 213L209 260H0Z')
  ink(paper,'M65 146C76 146 71 212 65 211C41 212 39 148 65 146Z')
  ink(blue,'M0 24L55 35C113 68 111 134 55 124L0 113V91C34 101 36 68 0 72Z M0 219Q35 220 53 245H0Z')
  ink(red,'M249 29L405 26V249H225C248 181 304 175 337 187C321 157 345 117 345 117Q338 83 289 78Q263 58 249 29Z')
  ink(blue,'M352 23H402V80C384 95 342 76 337 101C332 131 378 94 400 112V147C362 158 359 120 322 140C280 167 275 48 316 39C306 58 302 76 311 76C327 76 311 36 352 23Z M400 165C370 182 292 196 307 248H400V217C369 210 374 193 400 181Z')
  c.restore()
  c.save();c.translate(200,121);c.scale(1.55,1.55)
  for(const [a,b,r,e]of [[-14,-5,6,1],[-10,-11,5.3],[-4,-16,5],[2,-15,4.3],[9,-14,7,1],[15,-6,5.4],[13,1,4.9],[14,10,6.4,1],[8,14,5.3],[3,18,5.9,1],[-6,15,5],[-10,10,4.9],[-14,3,6.4,1]]){
    dot(c,a,b,r,red)
    if(e){dot(c,a,b,3.35,paper);dot(c,a+Math.sign(a),b+Math.sign(b),1.6,blue)}
  }
  c.restore()
  letters(c,'OSAKA, KANSAI, JAPAN',200,166,60,5.2,'#424447')
  letters(c,'EXPO',200,182,60,19,red)
  letters(c,'2 0 2 5',200,198,60,18,blue)
}
// 282-4の矢印、283-4の上半分。L08現地の表記は hall-l08-print.js でも照合。
// 隠れて読めない下段や英文の続きは補わない。
function north(c){
  const text='#4d4f55'
  c.fillStyle='#98bd47';c.beginPath();c.roundRect(124,19,49,21,11);c.fill()
  letters(c,'L 08',148,34,37,14,'#ffffff')
  for(const [j,s]of [...'万博サウナ太陽のつぼみ'].entries())letters(c,s,154,57+17*j,16,16,text)
  c.save();c.translate(133,46);c.rotate(Math.PI/2);c.textAlign='left';c.font='9px Arial,sans-serif';c.fillText('EXPO SAUNA',0,0,81);c.restore()
  c.fillStyle='#aba7a4'
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    c.beginPath();c.arc(67,76,36,a-.21,a+.21);c.arc(67,76,14,a+.114,a-.114,true);c.closePath();c.fill()
  }
  c.strokeStyle=text;c.lineWidth=4.3;c.beginPath();c.moveTo(68,252);c.lineTo(68,209)
  c.moveTo(49,228);c.lineTo(68,209);c.lineTo(87,228);c.stroke()
}
export function westPrint(c){
  c.save();c.fillStyle=paper;c.fillRect(512,683,512,341)
  c.save();c.translate(516,688);c.scale(365/400,331/280);face(c);c.restore()
  c.translate(891,688);c.scale(129/200,226/280);north(c);c.restore()
}
