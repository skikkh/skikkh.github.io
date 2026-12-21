// West-40 の西ゲート広場、06OC95870B 112。9月16日の来場記録の白い紙面を1120×3072に正規化。
const ink='#282930',white='#fafafa'
export function westPlazaGuide(c,ring){
 const {width:w,height:h}=c.canvas
 c.fillStyle=white;c.fillRect(0,0,w,h)
 c.save()
 // 紙の左右の余白を残し、物理面で行先の色丸を真円にする。
 const k=(2.984/1.099)*(1120/3072)
 if(!ring){c.translate(w*(1-k)/2,0);c.scale(k*w/1120,h/3072)}
 function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function draw(d,color,b=0){
   const p=new Path2D(d)
   if(!b){c.fillStyle=color;c.fill(p);return}
   c.lineWidth=b;c.lineCap='butt';c.lineJoin='miter';c.strokeStyle=color;c.stroke(p)
 }
 function text(t,x,y,w,h,weight=600,color=ink,rim=0){
   c.font=weight+' 80px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
   c.textAlign='left';c.textBaseline='alphabetic'
   const a=c.measureText(t)
   c.save();c.translate(x,y)
   c.scale(w/(a.actualBoundingBoxRight+a.actualBoundingBoxLeft),h/(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent))
   if(rim){
     c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=rim
     c.strokeText(t,a.actualBoundingBoxLeft,a.actualBoundingBoxAscent)
   }
   c.fillStyle=color;c.fillText(t,a.actualBoundingBoxLeft,a.actualBoundingBoxAscent);c.restore()
 }
 function symbol(x,y,r,id){
   c.save();c.translate(x,y);c.scale(r/50,r/50)
   circle(0,0,50,ink)
   const fg=p=>draw(p,white),line=(p,b)=>draw(p,white,b)
   if(id==='i'){
     circle(0,-23,10,white)
     fg('M-15 -10H8V26H16V32H-15V26H-8V-4H-15Z')
   }else if(id==='トイレ'){
     for(const a of [-15,15])circle(a,-27,5.4,white)
     fg('M-19 -20Q-26 -20 -28 -10L-31 3H-27L-22 -10H-21L-27 10H-20L-18 33H-13L-11 10H-4L-10 -10H-9L-4 3H0L-3 -10Q-5 -20 -11 -20Z')
     fg('M9 -20Q2 -20 1 -10V5H6V-9H7L9 33H14L16 8 18 33H23L25 -9H26V5H31V-10Q30 -20 23 -20Z')
   }else if(id==='バス'){
     circle(0,0,44,white)
     draw('M-31 -19H29Q34 -19 34 -14V13H26A8 8 0 0 0 10 13H-11A8 8 0 0 0 -27 13H-34V-14Q-34 -19 -31 -19Z',ink)
     rect(-29,-14,9,13,white);rect(-17,-14,9,13,white)
     rect(-6,-14,11,23,white);rect(8,-14,21,13,white)
     circle(-19,14,6,ink);circle(18,14,6,ink)
   }else if(id==='モビリティ'){
     line('M-11 -26H-24L-28 11M-22 -2L-13 15H18M13 13L7 -2',6)
     line('M2 -7H16L18 -20',6)
     for(const u of [-27,25]){circle(u,15,10,white);circle(u,15,4.5,ink)}
   }else if(id==='救護'){
     rect(-10,-31,20,62,white);rect(-31,-10,62,20,white)
   }else if(id==='休憩'){
     for(const s of [-1,1]){
       c.save();c.scale(s,1)
       circle(9,-24,4.5,white)
       fg('M6 -18H13L17 -3H24Q28 -3 29 3L34 24H29L23 8H12Q5 8 5 2Z')
       c.restore()
     }
     rect(-26,10,52,4,white);rect(-26,13,6,11,white)
     fg('M-10 -15L-25 -9 -34 16H-27L-20 -4 -10 -7Z')
   }else if(id==='当日登録'){
     line('M-6 14H-30V-25H20V-5',4)
     for(const a of [-17,6])rect(a-2,-31,4,12,white)
     for(const b of [-16,-8,0])for(const a of [-24,-14,-4,6])if(a+b< -5)rect(a,b,6,3,white)
     circle(15,15,22,white);circle(15,15,18,ink)
     line('M15 1V15L24 21',3.5)
   }else if(id==='おむつ'){
     circle(7,-23,5.5,white)
     fg('M11 -20L29 -7Q32 -4 31 3L26 34H20V1L11 -4 7 3H0Z')
     circle(6,9,5,white)
     fg('M-15 15V10L-10 6 -8 8 -10 10H-2V4H1L4 10V15ZM-16 17H10L14 29H10L7 21H-16Z')
     line('M-30 1V-19L-27 -22V-27L-24 -31 -21 -27V-22L-18 -19V1Z',2.6)
     rect(-30,-23,12,4,white)
   }else if(id==='静養'){
     circle(0,-11,13,white)
     fg('M-12 1Q0 6 12 1L17 30H-17ZM-23 15L-15 -7 -12 -1 -16 9 -6 13 -5 21 -21 21ZM23 15L15 -7 12 -1 16 9 6 13 5 21 21 21Z')
     for(const s of [-1,1]){c.save();c.scale(s,1);line('M21 -21L29 -29M23 -14L36 -16',4);c.restore()}
   }else if(id==='親子'){
     circle(9,-26,5.5,white);circle(-19,-8,4.8,white)
     fg('M4 -18H14L25 9 17 11 19 33H13L7 13 -1 32H-7L1 5 1 -6 -11 3 -14 -1ZM-23 0H-15L-12 11 -10 26H-15L-19 13 -22 26H-27L-25 12 -31 16 -34 13Z')
   }else if(id==='無線'){
     line('M4 -31Q23 -30 29 -12M3 -23Q16 -22 21 -11M3 -15Q9 -14 13 -9',3.5)
     circle(-15,-20,4,white)
     fg('M-20 -14H-12L-9 -7H0V-3H-17L-20 -8V-2H-25ZM-32 0H12V4H-32Z')
     text('Wi-Fi',-30,11,60,17,700,white)
   }
   c.restore()
 }
 if(ring){ring(c,w,h,symbol);c.restore();return}
 const labels=[
   ['W',181,412,164,'#0563ac'],['S',432,414,112,'#e36a36'],['C',683,415,111,'#12a8dd'],['F',935,417,95,'#adbd30'],
   ['X',183,672,115,'#714673'],['P',434,673,100,'#008469'],['E',684,673,98,'#c9223b'],['L',936,2094,94,'#81b334']
 ]
 for(const [letter,x,y,b,col]of labels){
   circle(x,y,108,col);text(letter,x-b/2,y-47,b,94,700,white,3.6)
 }
 draw('M82 162L144 91H171L123 149H267V174H123L171 232H144Z',ink)
 rect(67,1746,977,2.6,'#9fa2a8')
 draw('M1033 1869L973 1798H945L992 1856H850V1881H992L945 1938H973Z',ink)
 symbol(131,927,48.5,'i')
 for(const [i,id]of ['おむつ','静養','親子','トイレ','救護','休憩','当日登録','無線'].entries())
   symbol(221+(i%4)*57,897+Math.floor(i/4)*58,24,id)
 symbol(131,1062,48.5,'トイレ');symbol(131,1197,48.5,'バス')
 for(const [y,t,b,k]of [[1332,'F',41,'#adbd30'],[1467,'X',49,'#714673']]){
   circle(131,y,48.5,k);text(t,131-b/2,y-21,b,42,700,white,3.6)
 }
 symbol(990,2326,48.5,'モビリティ');symbol(990,2463,48.5,'トイレ');symbol(990,2596,48.5,'バス')
 for(const [t,x,y,b,h]of [
   ['サービス施設',439,886,296,45],['トイレ',207,1020,125,40],['e Mover',203,1155,197,45],
   ['西ゲート南停留所',471,1156,380,45],['静けさの森',205,1291,247,45],['いのちパーク',205,1425,294,44],
   ['ウォータープラザ',88,1557,387,45],['パーソナルモビリティ',204,2284,401,45],
   ['西ゲート貸出所',629,2284,289,45],['トイレ',791,2422,126,41],['e Mover',207,2553,191,46],
   ['西ゲート北ターミナル',468,2553,450,46],['かぜのひろば',612,2702,199,31],['風の広場',834,2694,201,45]
 ])text(t,x,y,b,h)
 for(const [n,x,y]of [['2',438,1178],['1',436,2576]]){
   circle(x,y,23.5,ink);text(n,x-10,y-14,20,28,700,white)
 }
 for(const [t,x,y,b,h]of [
   ['Service Facilities',441,946,242,23],['Toilets',204,1078,95,23],
   ['e Mover West Gate South Stop',202,1216,449,28],['Forest of Tranquility',205,1350,292,28],
   ['Inochi Park',207,1485,162,24],['Water Plaza',87,1618,176,23],
   ['West Gate Personal Mobility Station',386,2344,531,30],['Toilets',822,2480,95,23],
   ['e Mover West Gate North Terminal',409,2614,508,24],['Wind Plaza',870,2754,165,24]
 ])text(t,x,y,b,h)
 for(const [n,x,y,b]of [[140,779,908,74],[200,378,1040,78],[260,897,1179,77],[600,497,1314,78],[840,546,1449,78],[730,518,1580,78],
   [130,83,2308,75],[170,667,2443,74],[340,83,2579,78],[300,487,2716,79]])text(n+'m',x,y,b,23)
 c.restore()
}
