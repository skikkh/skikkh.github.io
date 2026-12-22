import {outlines as eastPostOutlines,catalog as eastPostCatalog} from './venue-outlines.js'
import {fixedPrint} from './static-memory.js'
// 117-3の左から1、2、4基目。3基目の東ゲート広場案内所はgate-screen.jsに既設。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const bases=[
 [480.033,-122.604,.64593,0],
 [489.704,-107.267,1.31023,1],
 [454.501,-88.886,1.47513,2],
 // East-065。06OC95892E、植込み南の左向き案内。117-3の右向きとは別。
 [443.964,-154.184,1.86447,3],
 // East-068。点字線が折れる奥の案内。06OC95891E。
 [467.789,-239.886,.24825,4],
 // East-056・057、点群06OC95990E。手前の灯柱とは別。
 [481.875,52.378,-.327,5],
 [-766.791,-493.218,2.172935,6],
 [174.452,186.035,2.364921,7]
]
export function plazaPostBlocked(x,z){
 if(Math.abs(x-370.426)<1.1&&Math.abs(z+79.258)<1.1){
  const i=x-370.426,j=z+79.258,c=Math.cos(1.33518),s=Math.sin(1.33518)
  return Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.5745),Math.max(0,Math.abs(j*c-i*s)-.222))<.19
 }

 if(Math.abs(x-eastRest[0])<.62&&Math.abs(z-eastRest[1])<.62){
  const [X,Z,a]=eastRest,c=Math.cos(a),s=Math.sin(a),i=x-X,j=z-Z
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.203),Math.max(0,Math.abs(j*c-i*s)-.079))<.19)return true
 }
 if(Math.abs(x-villageName[0])<.63&&Math.abs(z-villageName[1])<.63){
  const [X,Z,a]=villageName,c=Math.cos(a),s=Math.sin(a),i=x-X,j=z-Z
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.206),Math.max(0,Math.abs(j*c-i*s)-.095))<.19)return true
 }
 if((x<443||x>491||z< -241||z>54||(z> -87&&z<51))&&(Math.abs(x+766.791)>1||Math.abs(z+493.218)>1)&&(Math.abs(x-174.452)>1||Math.abs(z-186.035)>1))return false
 for(const [a,b,t,k] of bases){
  const i=x-a,j=z-b,c=Math.cos(t),s=Math.sin(t)
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-(k===1?.577:.46)),Math.max(0,Math.abs(j*c-i*s)-(k===1?.224:.21)))<.19)return true
 }
 return false
}
// Osaka-Subway.com のリング東の接写と東西の乗り場。上段の左向き線、下段の右向き線、④で上下がつながる。
// 英字は略さず、縦の和文の左に時計回りで印刷する。
const stopNames=[
 ['西ゲート北ターミナル','West Gate North Terminal'],
 ['西ゲート南停留所','West Gate South Stop'],
 ['リング東停留所','Grand Ring East Stop'],
 ['東ゲート南停留所','East Gate South Stop'],
 ['東ゲート北停留所','East Gate North Stop'],
 ['リング西ターミナル','Grand Ring West Terminal']
]
function moverType(p,s,x,y,w,h,weight=650){
 p.font=weight+' 64px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
 p.textAlign='left';p.textBaseline='alphabetic'
 const q=p.measureText(s)
 p.save();p.translate(x,y)
 p.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
 p.fillText(s,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);p.restore()
}
function moverName(p,i,x,y,size){
 const [ja,en]=stopNames[i]
 for(const [j,ch]of Array.from(ja).entries()){
  const top=y+j*size
  if(ch==='ー')p.fillRect(x+.6*size,top+.07*size,size*.09,size*.86)
  else moverType(p,ch,x+.22*size,top,size*.86,size*.91)
 }
 p.save();p.translate(x-.13*size,y);p.rotate(Math.PI/2)
 moverType(p,en,0,0,size*[7.91,6.2,6.18,6.08,5.98,7.88][i],size*.51,600);p.restore()
}
export function moverRoute(p,stopIndex,accent){
   p.save()
   const ink='#30333f'
   p.setTransform(p.canvas.width/448,0,0,p.canvas.height/1456,0,0)
   p.fillStyle='#a6a8ab';p.fillRect(41,982,366,2)
   const xList=[56,122,188,254,319,389]
   const dot=(x,y,r,col)=>{p.fillStyle=col;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
   const bar=(x,y,w,h,r,col)=>{p.fillStyle=col;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
   const track='#a5a8ad',paper='#fafafa',x0=xList[stopIndex]
   bar(47,1004,351,36,8,track);bar(61,1019,323,6,3,paper)
   for(const x of [79,351]){
    p.fillStyle=paper;p.beginPath()
    for(const [a,b]of [[0,1004],[-6,1012],[0,1019],[4,1019],[-2,1012],[4,1004]])p.lineTo(x+a,b)
    p.fill()
   }
   bar(246,1004,16,36,6,track)
   bar(251,1011,6,22,3,paper)
   dot(254,1012,6,paper)
   for(const [i,x]of xList.entries()){
    const selected=i===stopIndex
    if(selected){
     bar(x-18,1012,36,218,18,accent)
     p.fillStyle=accent;p.beginPath()
     for(const [a,b]of [[15,1025],[39,1025],[44,1032],[39,1040],[15,1040]])p.lineTo(x+a,b)
     p.fill()
    }
    dot(x,i===0||i===5?1022:1032,5.5,paper)
    dot(x,1064,16,selected?paper:ink)
    dot(x,1064,13.35,paper)
    p.fillStyle=selected?accent:ink
    moverType(p,String(i+1),x-(i?5.2:4),1056,i?10.4:8,16.5,700)
    p.fillStyle=selected?paper:ink
    moverName(p,i,x-3.2,1086,13.8)
   }
   p.textAlign='center';p.textBaseline='alphabetic'
   // 134-1下端の外周と色点。駅番号は帯と同じ順に左上から反時計回り。
   p.lineWidth=2.5;p.strokeStyle='#696e77';p.fillStyle='#e2e4e5';p.beginPath()
   for(const [x,y] of [[108,1303],[165,1246],[175,1257],[159,1277],[195,1302],[216,1281],[299,1311],[312,1302],[334,1323],[289,1359],[281,1383],[258,1399]])p.lineTo(x,y)
   p.bezierCurveTo(218,1410,193,1398,178,1370)
   p.lineTo(150,1361);p.lineTo(164,1339);p.closePath();p.fill();p.stroke()
   for(const [x,y,color] of [[137,1294,'#8b936a'],[168,1321,'#7c898d'],[193,1355,'#c16f79'],[232,1324,'#75a5cc'],[232,1343,'#cebf70'],[222,1369,'#82688b'],[253,1363,'#81a785'],[290,1346,'#c74557']]){
     p.beginPath();p.arc(x,y,7,0,Math.PI*2);p.fillStyle=color;p.fill()
   }
   for(const [i,[x,y]] of [[161,1281],[161,1345],[254,1396],[288,1371],[287,1311],[195,1301]].entries()){
     p.beginPath();p.arc(x,y,12,0,Math.PI*2);p.fillStyle='#fff';p.fill();p.strokeStyle=i===stopIndex?accent:'#7c8088';p.stroke()
     p.fillStyle=i===stopIndex?accent:ink;p.font='bold 16px sans-serif';p.fillText(String(i+1),x,y+6)
   }
   p.restore()
}

// 筐体と印刷の表示を揃える。遠景でも同じ原稿を縮小作図し、近景の解像度は維持。
// 画面外・深度パスでは作図しない。携帯の転送後は画像寸法を判定に使わない。
export function rangePrint(tex,face,paint,near,keep){
 let detail=0,next=0
 function release(){
   if(!detail)return
   tex.dispose();tex.image=null;tex.onUpdate=null;detail=0
 }
 face.onBeforeRender=(_renderer,_scene,_camera,_geometry,material)=>{
   if(material!==face.material||!next||detail===next)return
   release()
   tex.image=paint(next)
   detail=next
   fixedPrint(tex)
   tex.needsUpdate=true
 }
 return (distance2,visible)=>{
   face.visible=visible
   next=visible?(distance2<near*near||(detail===1&&distance2<keep*keep)?1:.125):0
   if(!visible||(detail===1&&next!==1))release()
 }
}

// 121-2と入場時の写真（4月5日）。長辺の東面、背後に大屋根を見て直進する側。
// 8つの区分と左の赤帯は中央の文字を含め個別に描く。読めない距離を他の柱から転記しない。
function eastArrival(c){
 const ink='#292d36',white='#fff'
 const colors={P:'#00876c',C:'#199bd1',F:'#b4bc3c',X:'#754c80',S:'#de7239',W:'#08629e',L:'#82ab3d',E:'#cb334d'}
 function text(str,x,y,w,h,weight=600,color=ink){
  c.font=weight+' 56px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
  c.textAlign='left';c.textBaseline='alphabetic'
  const q=c.measureText(str)
  c.save();c.fillStyle=color;c.translate(x,y)
  c.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  c.fillText(str,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);c.restore()
 }
 function stroke(points){
  c.beginPath()
  for(const [x,y]of points)c.lineTo(x,y)
  c.lineWidth=3.15;c.strokeStyle=ink;c.lineJoin='miter';c.stroke()
 }
 function zone(x,y,k,code,w=33.6){
  const size={C:15,F:11.5,L:11.6,W:20,S:13.2}[k]||14.6
  c.fillStyle=colors[k];c.beginPath();c.roundRect(x,y,w,33.6,16.8);c.fill()
  text(k,x+16.8-size/2,y+9,size,15.3,700,white)
  if(code)text(code,x+28.4,y+13.5,w-37.5,9.5,700,white)
 }
 function item(k,x,y,j,w,e,b){
  if(k){
   c.fillStyle=colors[k]||ink;c.beginPath();c.arc(x-13.3,y+5.3,8,0,Math.PI*2);c.fill()
   const a=k==='i'?3.3:7.1
   text(k,x-13.3-a/2,y+(k==='i'?.1:1.3),a,k==='i'?10.6:8.1,800,white)
  }
  text(j,x,y,w,7.6);text(e,x,y+9.55,b,4.55,550)
 }
 for(const y of [228.7,337.5,411.5]){
  c.fillStyle='#aeb0b8';c.fillRect(15,y,156,.55)
 }
 stroke([[31,37],[31,11]])
 stroke([[21,21],[31,11],[41,21]])
 zone(15,45,'P');zone(56.2,45,'C');zone(97.4,45,'F')
 zone(15,85.5,'X');zone(56.2,85.5,'S');zone(97.4,85.5,'W')
 zone(15,125.5,'L');zone(56.2,125.5,'E','01-04, 07-15',115)
 item('F',36.5,171.4,'静けさの森',41.1,'Forest of Tranquility',48)
 item('X',36.5,191.4,'いのちパーク',48.6,'Inochi Park',26)
 item('',15,211.1,'ウォータープラザ',64.9,'Water Plaza',29)
 stroke([[45,253],[18,253]]);stroke([[28,243],[18,253],[28,263]])
 zone(15,271.5,'E','05-06',73.2)
 item('i',36.5,318.5,'東ゲート広場案内所',73.9,'East Gate Plaza Information Center',83)
 stroke([[45,377],[45,359],[18,359]]);stroke([[28,349],[18,359],[28,369]])
 stroke([[141,445],[141,426],[168,426]]);stroke([[158,416],[168,426],[158,436]])
 crossingInk(c,84,173,10,6,8,5,'001k0bGqLWFGGw',ink,.84)
 text('m',94.2,174.6,4,3.36)
 crossingInk(c,91,193,10,6,8,5,'0000llmGGHWH_M',ink,.84)
 text('m',101.2,194.6,4,3.36)
 crossingInk(c,87,213,10,6,8,5,'000005llGGGH_M',ink,.84)
 text('m',97.2,214.6,4,3.36)
 crossingInk(c,117,320,10,6,8,5,'Bg400g461lo50g',ink,.84)
 text('m',127.2,321.6,4,3.36)
 // East-028拡大、East-049の両乗場と英語版会場図。停留所の丸数字は公式の順番。
 function bus(x,y,code,title,en,start){
  const tone='#5d6070'
  c.fillStyle=tone;c.beginPath();c.arc(x,y,8.2,0,Math.PI*2);c.fill()
  c.fillStyle=white;c.beginPath();c.arc(x,y,7.45,0,Math.PI*2);c.fill()
  c.fillStyle=tone;c.beginPath();c.roundRect(x-5.6,y-3.3,11.2,5.5,1);c.fill()
  c.fillStyle=white
  for(let i=0;i<4;i++)c.fillRect(x-4.6+2.4*i,y-2.3,1.8,2.35)
  c.fillStyle=tone
  for(const k of [-3.25,3.25]){c.beginPath();c.arc(x+k,y+2.8,1.32,0,Math.PI*2);c.fill()}
  text('e Mover',start,y-5.9,30,7)
  c.fillStyle=ink;c.beginPath();c.arc(start+36.7,y-2.35,4.4,0,Math.PI*2);c.fill()
  text(code,start+34.4,y-5.35,4.55,5.92,700,white)
  text(title,start+43.5,y-6.4,62,7.75)
  text(en,start,y+3.34,80.2,4.42,550)
 }
 bus(23,390.2,'4','東ゲート南停留所','e Mover East Gate South Stop',36.5)
 bus(162,457.6,'5','東ゲート北停留所','e Mover East Gate North Stop',43.2)
 crossingInk(c,146,386,10,6,8,5,'0000mw6L0qZ05w',ink,.84)
 text('m',156.2,387.6,4,3.36)
 crossingInk(c,21,454,10,6,8,5,'0000qw6_0rY0qw',ink,.84)
 text('m',31.2,455.6,4,3.36)
}

// East-019・020。木の向こう側。Eと東ゲート、右折、近傍の図、下部の横長索引。
// 植栽がかかる上段の数値は別角度を使い、無理に補わない。
function westDeparture(c){
 const ink='#272d36',red='#cb334d'
 function fit(s,x,y,w,h,col=ink){
  c.font='600 54px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
  c.textAlign='left';c.textBaseline='alphabetic'
  const q=c.measureText(s)
  c.save();c.fillStyle=col;c.translate(x,y)
  c.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  c.fillText(s,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);c.restore()
 }
 function arrow(x,y,a){
  c.save();c.translate(x,y);c.rotate(a)
  c.lineWidth=3.5;c.strokeStyle=ink;c.beginPath();c.moveTo(0,14);c.lineTo(0,-13)
  c.moveTo(-10,-3);c.lineTo(0,-13);c.lineTo(10,-3);c.stroke();c.restore()
 }
 function strip(x,y,w){
  c.fillStyle=red;c.beginPath();c.roundRect(x,y,w,33.5,16.75);c.fill()
  fit('E',x+10.7,y+9.3,12.3,15.4,'#fff')
 }
 arrow(31.6,25,0);strip(15,52,33.6)
 fit('東ゲート',79,55,33,7.7)
 fit('East Gate',58,76.5,50,6.8)
 c.fillStyle='#b0b1b6';c.fillRect(15,106.5,155,.57)
 arrow(155,131,Math.PI/2);strip(98,154,73.3)
 fit('05-06',126.5,167,35.8,9.8,'#fff')
 crossingInk(c,55,53,24,16,11,8,'00001k00qg02.lkrVlhHB01F005g00',ink,0.83)
 crossingInk(c,112,54,45,19,18,8,'000000g00000k00000g00000000000000000000000000000',ink,0.83)
 // 原位置から東の入口を上にして投影。中央の赤札は写真の中心に合わせる。
 c.save();c.beginPath();c.rect(13,201,158,146);c.clip()
 c.fillStyle='#eee8eb';c.fillRect(13,201,158,146)
 const x=489.704,z=-107.267,co=Math.cos(1.31023),si=Math.sin(1.31023)
 const project=(u,v)=>[97+.495*((u-x)*co+(v-z)*si),294+.495*(-(u-x)*si+(v-z)*co)]
 for(const [zone,...parts]of eastPostOutlines){
  const uv=project(parts[0][0]/2,parts[0][1]/2)
  if(uv[0]<-85||uv[0]>270||uv[1]<90||uv[1]>453)continue
  c.beginPath()
  for(const pts of parts){
   c.moveTo(...project(pts[0]/2,pts[1]/2))
   for(let i=2;i<pts.length;i+=2)c.lineTo(...project(pts[i]/2,pts[i+1]/2))
   c.closePath()
  }
  c.fillStyle=zone==='E'?'#ecb1b4':zone==='P'?'#b8d6c5':zone==='C'?'#c7deea':'#dad7d1'
  c.fill('evenodd');c.strokeStyle='#a89fa7';c.lineWidth=.39;c.stroke()
 }
 for(const [code,,u,v]of eastPostCatalog){
  const [i,j]=project(u,v)
  if(i<18||i>165||j<221||j>343)continue
  c.fillStyle=code[0]==='E'?red:'#31776a';c.beginPath();c.roundRect(i-5.7,j-2.72,11.4,5.44,2.7);c.fill()
  fit(code,i-3.3,j-1.6,6.6,3.3,'#fff')
 }
 c.fillStyle=red;c.beginPath();c.roundRect(85,289,24,10.7,1.7);c.fill()
 fit('現在地',90.6,290.2,12.8,4.2,'#fff');fit('You Are Here',88.3,295.8,17.4,2.86,'#fff')
 c.restore()
 c.fillStyle='#ededf1';c.fillRect(13,202,84,17)
 c.fillStyle=ink;c.fillRect(13,348,158,.4)
 crossingInk(c,17,206,78,13,54,10,'0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000005k000000lg1lg00000qFg1llg1LBmGk00001L.g00401_FmBk0000lLWk00001KA5lg0000q_Vg00001qg00000',ink,0.62)
 crossingInk(c,16,350,149,29,115,24,'0006GGlll1llqG_WFlBlGL_GGlmFL____Vlklpw000llll0000lllGBll00lll000lhHWK_Fg505k000010000000005l0000000000005Fllg00001000000000000000000000005Bg000qg000000005l0000mBg001l0000000005GB0005k1lg5l0041lg001rWg000mk000000000qBg001lllk0lk050lk000mGk0005B0000000006Fk000lllg00001w5l0005Gk0000lg000000000lk0005k0000000o1lk005ql0000mB0lg000000000000lg0000l060llg01llk001r.Bmk0000000000005k0001lg1w5lg000llll0mGlll0g00000000001l0000lg1o1lg0001l0l00lg5l0lk0000k00000p00005k0m0lg0001lg1k0lg0k06Fg001llllllqg0001lg5Mlg0000qg0llll0001LA001qFlllmGA0000lk1I5l0000qk05lll0000qFg005llllllF00001l0r1l00006k01k0000000lk0000000005g0005lg6M500001l0000100g005lg000000006Flhg5qB1Y0g05g0lll005Gllk1qGAll1lk000r_.GBlGGgL0lllk01lll06LFlplH_VlllGFg006___FlH.FrM5lk001qllg1qBkllqKFg00mBg000r_GBglGBlI1lg000qA0005k0005llg000000000lk000000r0Fk000mF0001g0001g00000000000000000006Malg006Kg00000000000000000000000000001I2Bg000qFg001ll00000000000000000000000r',ink,0.68)
}

function arrivalFace(back,ratio,mobile){
 const a=document.createElement('canvas')
 const factor=ratio===1?(mobile?4:6):1.25
 a.width=Math.round(184*factor);a.height=Math.round(478*factor)
 const c=a.getContext('2d')
 c.scale(a.width/184,a.height/478)
 c.fillStyle='#f9f9f8';c.fillRect(0,0,184,478)
 if(back)eastArrival(c)
 else westDeparture(c)
 return a
}

// East-018。4月29日に掲載された正対写真の162×547画素に字の外接枠を合わせる。
// 下の読みは「げーと」もひらがな。上のカタカナとの縦棒の長さ、幅を分ける。
function eastPlazaTitle(ratio,mobile){
 const a=document.createElement('canvas')
 const k=ratio===1?(mobile?4:6):1.25
 a.width=Math.round(162*k);a.height=Math.round(547*k)
 const c=a.getContext('2d'),ink='#25282d'
 c.scale(a.width/162,a.height/547)
 c.fillStyle='#f6f5f4';c.fillRect(0,0,162,547)
 function stamp(t,x,y,w,h,b){
  c.fillStyle=ink
  if(t==='ー'){c.fillRect(x,y,w,h);return}
  c.font=b+' 72px "A P-OTF UD Shin Go Pr6N","Clarimo UD PE","Hiragino Sans",Arial,"Noto Sans JP",sans-serif'
  c.textAlign='left';c.textBaseline='alphabetic'
  const q=c.measureText(t)
  c.save();c.translate(x,y)
  c.scale(w/(q.actualBoundingBoxRight+q.actualBoundingBoxLeft),h/(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent))
  c.fillText(t,q.actualBoundingBoxLeft,q.actualBoundingBoxAscent);c.restore()
 }
 const title=[[78,34,31,32],[79,69,30,31],[91,107,5,28],[87,142,20,28],[78,176,31,31],[78,212,31,31]]
 for(const [i,t]of Array.from('東ゲート広場').entries())stamp(t,...title[i],680)
 c.save();c.translate(67,35);c.rotate(Math.PI/2)
 stamp('East Gate Plaza',0,0,157,16,680);c.restore()
 c.fillStyle='#63686e';c.fillRect(44.9,356.3,74.3,1.02)
 const kana=[[76,369,14,14],[75,385,15,15],[78,404,11,14],[76,420,14,15],[81,439,2,14],[76,456,12,14],[76,474,13,13],[75,491,13,14],[75,507,15,15]]
 for(const [i,t]of Array.from('ひがしげーとひろば').entries())stamp(t,...kana[i],600)
 return a
}
// 東ゲート南・北の乗り場と、東口広場から両乗り場へ向かう柱。
// 149-4・158-2・134-1と会期中の④⑤の写真。近づいて印刷が映る時にだけ細字まで組む。
function moverPost(k,back,ratio,mobile){
 const direct=k===2||k===3,scale=ratio===1?(mobile?1.625:2.5):.4375
 const a=document.createElement('canvas')
 a.width=Math.round(448*scale);a.height=Math.round(1456*scale)
 const p=a.getContext('2d'),ink='#2d303a',paper='#f8f8f7'
 p.scale(a.width/448,a.height/1456)
 p.fillStyle=paper;p.fillRect(0,0,448,1456)
 const dot=(x,y,r,col)=>{p.fillStyle=col;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()}
 if(direct){
  p.save();p.translate(224,119);p.scale(k===3&&!back?-1:1,1)
  p.fillStyle=ink;p.beginPath()
  for(const [x,y]of [[-74,-10],[39,-10],[-1,-54],[23,-54],[76,0],[23,54],[-1,54],[39,10],[-74,10]])p.lineTo(x,y)
  p.fill();p.restore()
 }
 p.save();p.translate(224,direct?313:157)
 dot(0,0,88,ink);dot(0,0,77,paper)
 p.fillStyle=ink;p.beginPath();p.roundRect(-62,-33,124,57,7);p.fill()
 p.fillStyle=paper
 for(const [x,w]of [[-56,22],[-29,16],[10,19],[34,22]])p.fillRect(x,-26,w,29)
 for(const x of [-41,41]){
  dot(x,22,13,paper);dot(x,22,9,ink)
 }
 p.rotate(Math.PI/2);p.fillStyle=ink
 moverType(p,'e Mover',114,-34,356,68,640)
 p.restore()
 if(direct){
  p.fillStyle=ink
  if(k===3)moverType(p,'90m',161,857,126,42,620)
  else moverType(p,'160m',145,857,158,42,620)
  moverRoute(p,k===2?3:4,'#cd3855')
 }else{
  const i=k===5?3:4
  p.fillStyle='#aeb1b7';p.fillRect(123,705,202,2.4)
  dot(224,804,54,ink);dot(224,804,46,paper)
  p.fillStyle=ink
  moverType(p,String(i+1),200,773,47,60,700)
  moverName(p,i,213,875,53)
 }
 return a
}
// 東ゲート北停留所の短辺。会期の乗車記（DSC06999）、149-4、158-2、116-2。
// 上の二つの経路、下の赤青の案内と外周図は別々の線で再作図。原文を確かめられない欄だけ濃度ごとの輪郭を使う。
export function moverSideSheet(ratio,mobile){
 const a=document.createElement('canvas')
 a.width=ratio===1?(mobile?416:616):104
 a.height=Math.round(a.width*1.43)
 const p=a.getContext('2d')
 p.scale(a.width/420,a.height/1280)
 const navy='#283e75',red='#ba3d46',blue='#2867a3',paper='#f8f8f7'
 const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
 const path=(s,color,w)=>{
  const q=new Path2D(s)
  if(w){p.lineWidth=w;p.strokeStyle=color;p.stroke(q)}
  else{p.fillStyle=color;p.fill(q)}
 }
 const oval=(x,y,w,h,col)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fill()}
 box(0,0,420,1280,paper)
 // DSC08142。外周バスの運行案内。原稿を上から組み直し、細字の旧輪郭を残さない。
 p.fillStyle=navy;p.beginPath();p.roundRect(27,22,366,39,19);p.fill()
 p.fillStyle=paper
 moverType(p,'ご案内',175,32,29,19,540);moverType(p,'Information',209,36,39,15,500)
 p.fillStyle='#1c2131'
 moverType(p,'e Moverは時間帯により運行ルートが異なります',31,80,358,32,650)
 moverType(p,'行き先をよくお確かめのうえご乗車ください',45,120,330,32,650)
 moverType(p,'e Mover routes vary depending on the time of day.',53,170,314,29,460)
 moverType(p,'Please check your destination carefully before boarding.',33,203,354,28,460)
 box(20,243,380,47,'#303138')
 p.fillStyle=paper
 for(const [s,x,w,h] of [['始発',74,21,19],['First',98,14,12],['〜',115,9,8],['11:30',127,29,17],['11:30',265,29,17],['〜',297,9,8],['最終',309,21,19],['Last',333,14,12]])moverType(p,s,x,267-h/2,w,h,530)
 path('M192 251L203 266L192 282ZM204 251L215 266L204 282ZM216 251L227 266L216 282Z',paper,2.7)
 path('M20 290V586H400V290M210 290V586','#a7aab4',1.1)
 p.lineJoin='round';p.lineCap='round'
 for(const x of [18,209]){
  p.save();p.translate(x,0);p.scale(1,1.98)
  oval(99,233,34,34,'#95bde0')
  oval(99,233,24,24,paper)
  const loop='M154 241L178 211L153 193L149 201L80 181L73 194'
  if(x===18){
   p.setLineDash([1.4,1.6])
   path(loop,'#9daabc',6)
   p.setLineDash([])
  }else path(loop,'#3363a4',6)
  path('M37 174L47 160L35 153L6 195L35 216L52 221L43 238L68 245A34 34 0 0 0 125 260L143 274L155 258L147 252L154 241','#3363a4',6.5)
  p.restore()
  for(const [i,[u,v]]of [[37,174],[52,221],[127,260],[154,241],[149,201],[73,194]].entries()){
   const hollow=i>3&&x===18
   oval(x+u,1.98*v,7.6,15,i===0?'#d01b54':navy)
   oval(x+u,1.98*v,6.5,13,hollow?paper:'#1c2474')
   p.fillStyle=hollow?navy:paper
   moverType(p,String(i+1),x+u-(i?2.1:1.4),1.98*v-7,i?4.2:2.8,14,560)
  }
 }
 path('M187 602Q190 615 195 606Q199 587 193 596Q188 608 196 614Q203 615 205 608',navy,1.8)
 p.fillStyle=navy;moverType(p,'-Mover',205,595,30,19,650)
 box(0,632,420,5,'#afb3ba')
 box(0,646,420,631,'#f5f3ed')
 path('M0 646H258L288 691L0 791Z',red)
 path('M284 646H420V840Z',blue)
 box(381,656,25,57,paper);box(389,668,8,37,blue)
 box(30,736,126,65,navy)
 p.fillStyle=paper;moverType(p,'e-Mover',39,751,108,34,600)
 p.fillStyle='#32445a';moverType(p,'400円',206,724,48,28,680);moverType(p,'1,000円',312,727,59,27,680)
 path('M0 900L160 1270H126L0 960Z',blue)
 path('M0 993L124 1276H0Z','#3e769f')
 path('M0 1032L91 1277H0Z','#344862')
 path('M142 1229L420 1070V1278H142Z',blue)
 // 下の斜め上からの会場図。北の白柱の写真で判別できる外周、海側の青い帯、リング内側の六色。
 p.save();p.translate(0,31)
 const nearStop=[[73,853],[50,932],[132,874],[271,928],[257,1055],[332,991]]
 path('M37 875L100 823L140 848L129 874L197 857L287 913L336 956L376 980L332 1036L279 1087L182 1078L124 1015L65 982L82 920Z','#bfdae4')
 path('M45 887L105 840L132 853L104 934L142 950L128 995L75 967L83 921Z','#dbe7d3')
 path('M241 898L311 946L363 964L343 999L322 978L315 1016L288 1021Z','#f3cdd4')
 oval(210,988,95,99,'#517b8c')
 oval(210,983,94,98,'#e8efe5')
 oval(210,982,87,89,'#7099ab')
 oval(210,982,81,80,'#e5ece5')
 path('M211 981L170 924Q213 882 258 926L245 963Z','#8ebfd7')
 path('M220 984L261 924Q307 995 273 1038L229 1023Z','#d6a8a6')
 path('M188 1001L208 1033L183 1050Q151 1043 135 998Z','#e2b6a0')
 path('M140 990L142 943L164 925L190 990Z','#dccd89')
 oval(209,985,34,32,'#83b5a8')
 path('M105 849L78 879L46 920L100 975L91 999L144 1052Q218 1125 277 1085L305 1110L337 1069L326 1050L370 993L341 957L308 969L152 862L136 897',navy,6)
 for(const [x,y,a]of [[106,887,1],[86,912,1],[95,948,1],[138,948,0],[160,917,0],[167,1033,0],[215,1034,0],[206,931,0],[255,997,0],[310,1000,1],[318,974,1]]){
  box(x,y,17,a?11:7,'#e9eeec');box(x,y+(a?11:7),17,3,'#7f9dab')
 }
 for(const [x,y]of nearStop){
  p.save();p.translate(x,y);p.rotate(.064)
  path('M3 0H49Q52 0 52 4V24Q52 27 49 27H29L24 34L20 27H3Q0 27 0 24V4Q0 0 3 0',navy)
  oval(6,12,2.1,4,paper)
  p.restore()
 }
 p.restore()
 // 左下と右上の車体。窓枠・行先幕の濃淡だけが読み取れる。
 path('M318 839L374 834L389 847V893L382 902H322L315 895V849Z','#1b3343')
 path('M320 856H369V882H320ZM375 853L385 858V883H375Z','#416478')
 path('M319 883H370L369 892H319Z','#9da9a9')
 path('M341 856L356 886H365L350 856Z','#488c90')
 box(322,844,19,4,'#cb9655');box(319,889,7,4,paper);box(362,889,7,4,paper)
 path('M0 1054L61 1118L118 1258H0Z','#203745')
 path('M4 1072L55 1126L82 1216L7 1182Z','#37586c')
 path('M6 1184L84 1219L89 1231L7 1204Z','#7092a2')
 path('M127 1203L278 1132L298 1173L146 1253Z',red)
 path('M331 1065L410 996L420 1045L348 1109Z',red)
 box(368,1199,43,56,paper);oval(380,1223,7,14,red);oval(380,1223,4,9,paper)
 p.fillStyle=paper
 moverType(p,'ラクラク移動！',207,1212,156,42,700)
 for(const [k,paths]of sideText.entries()){
  p.fillStyle=k?paper:'#172540'
  for(const [i,s]of paths.entries()){
   p.globalAlpha=[.24,.29,.4,.64][i]
   p.fill(new Path2D(s),'evenodd')
  }
 }
 return a
}
const sideText=[["M300 818 297 824 300 836 322 839 318 830 312 831ZM279 762 280 768 290 767 294 771 299 764 303 771 309 770 309 756 299 761 292 754 281 764ZM199 759 199 769 211 765 221 767 219 756 205 754ZM259 747 256 772 264 763 268 775 269 747ZM232 747 230 768 233 771 245 765 249 773 253 762 248 747 240 747 237 754Z","M299 822 299 835 321 839 318 831 314 833ZM309 757 301 761 305 771 309 769ZM292 755 285 759 283 766 294 770 298 762ZM200 760 201 767 220 766 218 756 205 755ZM259 747 258 762 266 763 268 774 269 750ZM233 747 229 756 230 767 234 769 245 763 249 772 251 753 241 749 238 758Z","M298 825 299 834 319 839 318 833 313 834 302 824ZM309 758 302 763 304 769 309 768ZM292 756 285 765 294 769 297 761ZM202 759 204 766 220 764 218 757 205 756ZM241 753 241 763 244 759 248 765 251 757ZM233 749 230 765 234 768ZM261 747 259 761 267 763 268 751Z","M301 825 298 827 300 834 305 830ZM309 759 304 761 305 768 309 767ZM292 757 286 764 294 768 296 760ZM203 760 205 765 219 764 218 758 205 757ZM233 751 232 766 235 765ZM262 749 260 760 267 756Z"],["M182 1194 174 1194 174 1203ZM152 1194 155 1209 160 1213 167 1194 163 1194 162 1200ZM132 1194 132 1219 136 1219ZM257 1176 252 1197 258 1189 262 1193 256 1209 263 1209 263 1182ZM242 1176 231 1178 229 1199 239 1201 237 1209 244 1209 246 1204ZM279 1101 267 1102 266 1108ZM285 1097 282 1102 286 1105 288 1099ZM362 1027 358 1044 362 1043ZM341 1027 341 1038 345 1044 350 1044 346 1027ZM64 968 72 985 81 985 78 968ZM307 964 307 974 313 968 319 974 319 965ZM287 964 292 981 296 981 297 972ZM180 914 173 920 175 927ZM158 912 160 919 164 914 171 917 170 910ZM153 910 149 910 146 924 141 921 141 927 154 927 149 919ZM84 889 82 902 89 904 88 894 93 890 99 898 97 906 101 889Z","M132 1200 132 1219 136 1219ZM182 1194 175 1194 174 1202ZM153 1194 155 1208 161 1211 166 1194 161 1201ZM232 1178 230 1198 238 1194 238 1209 244 1209 244 1180ZM257 1177 252 1195 257 1189 262 1192 261 1203 256 1209 263 1209 263 1183ZM349 1037 346 1044 350 1042ZM65 968 73 977 74 985 80 985 73 968ZM289 966 295 979 297 975ZM146 926 154 927 149 922ZM160 911 160 917 164 911 169 916 168 910Z","M132 1202 132 1219 135 1219ZM164 1199 155 1201 157 1210 161 1210ZM263 1198 257 1209 262 1209ZM181 1194 175 1194 176 1202ZM242 1193 239 1209 244 1209ZM242 1179 232 1179 232 1198 242 1187ZM258 1178 253 1185 253 1195 258 1188 263 1193 263 1184ZM77 977 75 983 79 985Z"]]
// Kaze-36・37 と 06OC95761E。背面の矢印だけが左向きで、和英の順と女性の位置は同じ。
// 右矢印の面だけにある臨時の掲示は、元の濃淡に沿う輪郭のまま残す。
function futureRestroom(back,ratio,mobile){
 const a=document.createElement('canvas')
 a.width=ratio===1?(mobile?768:1152):192
 a.height=a.width*3.25
 const p=a.getContext('2d',{alpha:false}),paper='#f7f7f7',ink='#2f3038'
 p.scale(a.width/448,a.height/1456)
 p.fillStyle=paper;p.fillRect(0,0,448,1456)
 p.fillStyle=ink
 p.save();p.translate(224,124);p.scale(back?-1:1,1)
 p.fill(new Path2D('M-76 -10H40L5 -56H29L77 0 29 56H5L40 10H-76Z'))
 p.restore()
 function dot(x,y,r){
  p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fill()
 }
 p.save();p.translate(224,332)
 dot(0,0,92)
 p.fillStyle=paper;p.lineCap='round';p.lineJoin='round'
 for(const [x,female]of [[-30,true],[30,false]]){
  dot(x,-51,10.8)
  p.beginPath()
  if(female){
   p.moveTo(x-11,-36);p.lineTo(x+11,-36)
   p.lineTo(x+24,20);p.lineTo(x-24,20);p.closePath();p.fill()
   p.fillRect(x-11,19,9.4,41);p.fillRect(x+1.6,19,9.4,41)
  }else{
   p.roundRect(x-14,-36,28,53,6);p.fill()
   p.fillRect(x-13,14,11,46);p.fillRect(x+2,14,11,46)
  }
  p.strokeStyle=paper;p.lineWidth=7.5
  for(const s of [1,-1]){
   p.beginPath();p.moveTo(x+s*7,-32)
   p.quadraticCurveTo(x+(female?17:21)*s,-33,x+(female?19:22)*s,-19)
   p.lineTo(x+(female?25:22)*s,5);p.stroke()
  }
 }
 p.restore()
 // 縦組「トイレ」は上下端と折れを写真の位置に合わせる。
 p.fill(new Path2D('M241 455H252V478Q272 485 293 497L287 507Q268 495 252 490V525H241Z M222 583C247 574 271 559 285 540L294 547Q282 561 267 571V614H256V578Q242 587 228 593Z M229 631H240V686Q271 678 286 650L295 657Q275 693 231 700L229 697Z'))
 p.save();p.translate(183,454);p.rotate(Math.PI/2)
 p.font='600 80px "Clarimo UD PE","Helvetica Neue",Arial,sans-serif'
 p.textBaseline='alphabetic';p.textAlign='left'
 const m=p.measureText('Toilets')
 p.scale(184/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),40/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
 p.fillText('Toilets',m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);p.restore()
 if(!back)futureNotice(p)
 return a
}
// Kaze-36。横長の会期中の案内。英語2行目の冒頭は原画に残る筆画を濃淡別に置く。
function futureNotice(p){
 p.save()
 p.translate(126,740);p.scale(196/136,144/118)
 function shape(col,s){
  p.fillStyle=col;p.fill(new Path2D(s))
 }
 p.fillStyle='#d7d7db';p.fillRect(-1,1,138,118)
 p.fillStyle='#fff';p.fillRect(0,0,136,118)
 shape('#dce5f5','M0 0H136V8C122 16 107 11 95 7C62 23 35 -8 0 18Z')
 shape('#125675','M0 0H25C10 2 3 10 0 21Z')
 shape('#90accd','M1 0H105C83 17 65 15 49 8Q28 -1 1 3Z')
 shape('#166ca6','M37 0H101C82 15 64 14 37 0Z')
 shape('#f4edf3','M0 118V107C43 101 64 118 90 105C112 95 129 102 136 110V118Z')
 shape('#e3b4cb','M53 118Q74 115 93 107C116 98 126 110 135 118Z')
 shape('#9b385d','M83 115Q114 91 132 115Q109 105 83 115Z')
 shape('#722344','M136 58C130 70 130 87 136 101Z')
 function line(s,x,y,w,h,font){
  p.save();p.font=font
  p.fillStyle='#1e2737';p.textAlign='left';p.textBaseline='alphabetic'
  const m=p.measureText(s)
  p.translate(x,y)
  p.scale(w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  p.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);p.restore()
 }
 const ja='600 88px "A-OTF UD Shin Go Pr6N","Hiragino Sans","Yu Gothic",sans-serif'
 const en='600 80px "Clarimo UD PE","Helvetica Neue",Arial,sans-serif'
 line('EXPOアリーナでの',28.3,21.8,85.9,9.1,ja)
 line('イベント開催に伴い',28.3,34.4,85.9,9.2,ja)
 line('このトイレは使用できません',8.7,47.6,124.5,9.3,ja)
 line('Due to an event taking place',14.1,64.3,113.8,6.6,en)
 shape('#c4c7d0','M34.2 74.2L39.7 74 42.7 74.7 43.2 79.8 40.6 80.5 36.3 80 34.7 79Z')
 shape('#8c94a0','M34.8 75.4L37.2 74.4 41 74.7 42.1 76 42.2 79.6 37.8 79.9 35.6 79.3Z')
 shape('#545d70','M36 76L37.6 75.4 41 75.8 41.3 78.9 36.1 78.9Z')
 line('the EXPO Arena,',44.5,74.1,63.5,6.2,en)
 line('this toilet is unavailable.',24.6,84.3,92.8,5.4,en)
 p.restore()
}
function printFace(k,back=false,ratio=1){
 const a=document.createElement('canvas')
 a.width=448*ratio;a.height=1456*ratio
 const p=a.getContext('2d'),ink='#30333f'
 p.scale(ratio,ratio)
 p.fillStyle='#f8f8f6';p.fillRect(0,0,448,1456)
 function label(s,x,y,font){
  p.fillStyle=ink;p.font='500 '+font+'px sans-serif';p.textAlign='center';p.fillText(s,x,y)
 }
 function vertical(s,x,y,w){
  p.save();p.translate(x,y);p.rotate(Math.PI/2);label(s,0,0,w);p.restore()
 }
 if(k===7){
  Array.from('調和の広場').forEach((s,i)=>label(s,264,145+i*88,82))
  vertical('Harmony Plaza',160,331,54)
  return a
 }
 return a
}
// Kaze-14と7月17日掲載の写真。L02/L03、各2行の改行と幾分小さい英字。
// 日付入りのTE Stageの表示器はこの印刷と別の機器。
const villageName=[-633.378,-613.029,2.125]
function villageLabel(ratio,mobile){
 const canvas=document.createElement('canvas')
 canvas.width=ratio===1?(mobile?564:834):148
 canvas.height=Math.round(canvas.width*4.5)
 const p=canvas.getContext('2d'),paper='#f2f2f5'
 p.scale(canvas.width/320,canvas.height/1440)
 p.fillStyle='#3e4152';p.fillRect(0,0,320,1440)
 p.fillStyle=paper
 for(const [i,c]of Array.from('フューチャーライフヴィレッジ').entries()){
  const y=63+i*56.8
  if(c==='ー')p.fillRect(194,y,5.8,47)
  else if('ュャィッ'.includes(c))moverType(p,c,187,y+1,38,38,510)
  else moverType(p,c,166,y,56,49,510)
 }
 p.save();p.translate(139,71);p.rotate(Math.PI/2)
 moverType(p,'Future Life Village',0,0,382,38,510)
 p.restore()
 p.fillStyle='#9a9ba5';p.fillRect(27,920,259,2.3)
 for(const [i,[number,first,last,english]]of [
  ['L02','フューチャーライフ','エクスペリエンス','Future Life Experience'],
  ['L03','「TEAM EXPO','パビリオン」','“TEAM EXPO Pavilion”']
 ].entries()){
  const y=961+i*81
  p.fillStyle='#8fc850';p.beginPath();p.roundRect(31,y+1,56,31,15.5);p.fill()
  p.fillStyle=paper
  moverType(p,number,39,y+8,40,17,655)
  moverType(p,first,96,y+2,i?130:176,16.1,580)
  moverType(p,last,96,y+22,i?106:153,16.1,580)
  moverType(p,english,96,y+44,i?139:138,11.7,535)
 }
 return canvas
}
const eastRest=[457.945,-171.02,.47745]
function restMarker(scene,light,row,mobile){
 const [x,z,a]=row,corner=row===villageName
 const root=new T.Group()
 root.name=corner?'ヴィレッジ角の施設名柱':'団体休憩所 東・路側案内'
 root.position.set(x,0,z);root.rotation.y=-a
 if(corner)root.scale.set(.412/.406,1.96/1.91,.19/.157)
 const base=new T.Mesh(new T.BoxGeometry(.742,.016,.624),light.material(5,null,[.72,.73,.75]))
 base.position.y=.008;root.add(base)
 const box=new T.Mesh(new T.BoxGeometry(.406,1.91,.157),light.material(5,null,[.20,.22,.27]))
 box.position.y=.963;root.add(box)
 const draw=corner?k=>villageLabel(k,mobile):()=>{
 const page=document.createElement('canvas')
 page.width=228;page.height=1080
 const p=page.getContext('2d')
 p.fillStyle='#383d4e';p.fillRect(0,0,228,1080)
 p.fillStyle='#f1f1ee';p.beginPath();p.arc(114,93,54,0,2*Math.PI);p.fill()
 p.fillStyle='#383d4e'
 for(const [u,v] of [[114,76],[91,102],[137,102]]){
  p.beginPath();p.arc(u,v,7,0,2*Math.PI);p.fill()
 }
 p.lineWidth=6;p.strokeStyle='#383d4e';p.beginPath();p.moveTo(81,116);p.lineTo(114,86);p.lineTo(147,116);p.stroke()
 p.fillStyle='#f1f1ee';p.textAlign='center';p.font='49px sans-serif'
 for(const [i,ch] of Array.from('団体休憩所 東').entries())p.fillText(ch,148,205+i*54)
 p.save();p.translate(70,342);p.rotate(Math.PI/2);p.font='30px sans-serif';p.fillText('East Group Rest Area',0,0,357);p.restore()
 return page
 }
 const tex=new T.Texture();tex.anisotropy=4
 const face=new T.Mesh(new T.PlaneGeometry(.404,1.905),light.material(10,tex,[1,1,1]))
 face.position.set(0,.964,.080);root.add(face)
 if(corner){face.name='ヴィレッジ角・L02とL03';tex.anisotropy=mobile?4:8}
 const shade=contacts(root);shade(0,0,.41,.16,.45,0,.018,.13);shade.add()
 scene.add(root)
 return {root,faces:[[tex,face,draw]]}
}
function makePosts(scene,light,rows,mobile){
 const faces=[]
 const root=new T.Group();root.name='東ゲート広場・案内柱'
 const dark=light.material(5,null,[.27,.26,.29]),edge=light.material(5,null,[.16,.17,.21]),paper=light.material(5,null,[1.1,1.1,1.12])
 const shade=contacts(root)
 for(const [x,z,t,k]of rows){
  const post=new T.Group()
  post.rotation.y=-t;post.position.set(x,0,z);root.add(post)
  function box(w,h,d,u,y,v,mat){
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(u,y,v);post.add(m)
  }
  // 06OC95893E の2番。長辺の印刷幅と白い短辺は東西の写真と点群の両端で合わせた。
  const entry=k===1,w=entry?1.149:.919,depth=entry?.444:.418
  box(entry?1.038:.909,.342,entry?.384:.416,0,.171,0,dark)
  box(w,2.955,depth,0,1.813,0,edge)
  if(k!==1&&k!==3&&k!==5&&k!==6&&k!==7)box(.894,2.921,.006,0,1.815,-.211,paper)
  for(const sign of [-1,1])box(.005,2.918,entry?.415:.396,(entry?.576:.46)*sign,1.818,0,paper)
  // 乗場ごとに短辺の位置が異なる。紙は既存の筐体の表面に合わせる。
  if(k>=2&&k<=5){
   const plane=new T.PlaneGeometry(.36,.522)
   for(const sign of k===2?[-1,1]:[-1]){
    const sheet=new T.Texture();sheet.anisotropy=mobile?4:8
    const side=new T.Mesh(plane,light.material(10,sheet,[1,1,1]))
    side.name='東口・e Moverの短辺'+k
    side.position.set(sign*.465,[1.335,1.3,1.353,1.59][k-2],0)
    side.rotation.y=sign*Math.PI/2;post.add(side)
    faces.push([sheet,side,r=>moverSideSheet(r,mobile),true])
   }
  }
  const mover=k>=2&&k<=5
  const draw=(back,ratio)=>k===6?futureRestroom(back,ratio,mobile):mover?moverPost(k,back,ratio,mobile):k===0?eastPlazaTitle(ratio,mobile):entry?arrivalFace(back,ratio,mobile):printFace(k,back,ratio)
  const texture=new T.Texture();texture.anisotropy=(entry||k===0||mover||k===6)&&!mobile?8:4
  const side=new T.Mesh(new T.PlaneGeometry(entry?1.121:.889,2.911),light.material(10,texture,[1,1,1]))
  if(mover)side.name='東口・e Moverの表示'+k
  if(k===0)side.name='東ゲート広場・縦の読み'
  if(k===6)side.name='未来の都市側・トイレ右と貼紙'
  if(entry)side.name='東ゲート・場内側の周辺図'
  side.position.set(0,1.814,depth/2+.003);post.add(side);faces.push([texture,side,ratio=>draw(false,ratio),entry||k===0||mover])
  if(k===1||k===3||k===5||k===6||k===7){
   const reverse=k===7?texture:new T.Texture();reverse.anisotropy=texture.anisotropy
   const rear=new T.Mesh(side.geometry,light.material(10,reverse,[1,1,1]))
   if(mover)rear.name=side.name+'の裏'
   if(k===6)rear.name='未来の都市側・トイレ左'
   if(entry)rear.name='東ゲート・入場側の四方向'
   rear.position.set(0,1.814,-depth/2-.003);rear.rotation.y=Math.PI;post.add(rear);faces.push([reverse,rear,ratio=>draw(true,ratio),entry])
  }
  shade(x,z,.916,.417,.53,-t,.004,.186)
 }
 shade.add();scene.add(root)
 return {root,faces}
}

function loadFace(tex,face,draw){
 if(!tex.image){
  tex.image=draw()
  fixedPrint(tex)
  tex.needsUpdate=true
 }
 face.visible=true
}
// East-049。06OC95893Dの高さ2.70・1.65・1.05mにある赤帯を正面と照合。
function crossingPost(scene,light,mobile,plazaDirections){
 const root=new T.Group()
 root.name='東口・大屋根からの誘導柱'
 root.position.set(370.426,0,-79.258);root.rotation.y=-1.33518
 const edge=light.material(5,null,[.17,.18,.22]),white=light.material(5,null,[1.07,1.07,1.11])
 function box(w,h,d,y,mat,x=0,z=0){
  const part=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
  part.position.set(x,y,z);root.add(part)
 }
 box(1.038,.315,.384,.1575,edge)
 box(1.149,3.594,.444,2.106,edge)
 for(const k of [-1,1])box(.005,3.55,.415,2.106,white,k*.576)
 // 小さな数値と右下の施設印は別柱の数字を流用せず、551秒の濃淡のみを描く。
 function unconfirmed(c,ink){
  crossingInk(c,96,91,14,7,14,7,'5llllmGGFmL_WFq_.GlqGGB1lll000000',ink,.72)
  crossingInk(c,82,112,14,7,14,7,'1mFk0qLWB5H_.A6H_WglGGB05ll000000',ink,.72)
  crossingInk(c,95,133,14,7,14,7,'0llk06HWB5H_.BmH_.BlGLFg5llg00000',ink,.72)
  crossingInk(c,89,290,14,7,14,7,'0llg1qKGk5L_Gkm__Gkq_Wl0mGBg05l00',ink,.72)
  crossingInk(c,89,311,14,7,14,7,'05lg05GGl1L_WB6__GkqLWBglGFk00lk0',ink,.72)
  crossingInk(c,83,332,14,7,14,7,'000005qGl5G_.FmL_.FmGGGwklll00000',ink,.72)
  crossingInk(c,82,490,14,7,14,7,'05lk05G.Fhq__F5H_.AlGGBglll000000',ink,.72)
  crossingInk(c,54,510,14,7,14,7,'5GGk0mLWA1q_.A5r_Wg5qGl00l0000000',ink,.72)
  crossingInk(c,126,503,28,21,28,21,'0000000000000000001llllllll0qGGGGGGGlq__GL__.Fm_______WBH______WBqL___GGGFlqGGGGGGBl5lllmllllg5lllllllk005qGllll001qGGGFlg00mL_GGFk00mL__.Gl005L___WBg05q__GGFk01lGGGGFl005lllllk0005lk0000000000000',ink,.85)
 }
 const reverse=new T.Texture();reverse.anisotropy=mobile?4:8
 const rear=new T.Mesh(new T.PlaneGeometry(1.121,3.55),light.material(10,reverse,[1,1,1]))
 rear.position.set(0,2.106,-.225);rear.rotation.y=Math.PI;rear.name='第二柱の三段誘導'
 root.add(rear)
 const other=rangePrint(reverse,rear,ratio=>{
  const canvas=document.createElement('canvas')
  const factor=ratio===1?(mobile?4:6):1.25
  canvas.width=184*factor;canvas.height=584*factor
  plazaDirections(canvas.getContext('2d'),canvas.width,canvas.height,unconfirmed)
  return canvas
 },9,14)
 const tex=new T.Texture();tex.anisotropy=4
 const front=new T.Mesh(new T.PlaneGeometry(1.121,3.55),light.material(10,tex,[1,1,1]))
 front.position.set(0,2.106,.225);root.add(front)
 const shade=contacts(root);shade(0,0,1.038,.384,.48,0,.003,.19);shade.add()
 scene.add(root)
 const load=rangePrint(tex,front,crossingArt,28,38)
 return (r,show)=>{root.visible=show;load(r,show);other(r,show)}
}
// 案内欄ごとの文字と細い印の濃淡。用紙・外枠・色帯と分けて描く。
function crossingInk(c,x,y,w,h,n,m,source,col,opacity){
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
function crossingArt(ratio){
 const sheet=document.createElement('canvas')
 sheet.width=608*ratio;sheet.height=1888*ratio
 const ctx=sheet.getContext('2d');ctx.scale(sheet.width/202,sheet.height/628)
 const dark='#303341',red='#c82c4c',paper='#faf9fa'
 ctx.fillStyle=paper;ctx.fillRect(0,0,202,628)
 function word(text,x,y,w,h,col=dark,weight=600){
  ctx.save()
  ctx.fillStyle=col;ctx.font=weight+' 48px "Hiragino Sans","Noto Sans JP",Arial,sans-serif'
  const m=ctx.measureText(text)
  ctx.translate(x,y);ctx.scale(w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  ctx.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);ctx.restore()
 }
 function dot(x,y,r,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 function arrow(x,y,dx,bend=false){
  ctx.beginPath()
  if(dx===0){
   ctx.moveTo(x,y+27);ctx.lineTo(x,y);ctx.moveTo(x-10,y+10);ctx.lineTo(x,y);ctx.lineTo(x+10,y+10)
  }else{
   if(bend){ctx.moveTo(x-28*dx,y+20);ctx.lineTo(x-28*dx,y)}
   else ctx.moveTo(x-28*dx,y)
   ctx.lineTo(x,y);ctx.moveTo(x-10*dx,y-10);ctx.lineTo(x,y);ctx.lineTo(x-10*dx,y+10)
  }
  ctx.strokeStyle=dark;ctx.lineWidth=3.25;ctx.lineJoin='round';ctx.stroke()
 }
 function route(x,y,w,code){
  ctx.fillStyle=red;ctx.beginPath();ctx.roundRect(x,y,w,32,16);ctx.fill()
  word('E',x+10,y+7,11.1,18,paper,700)
  const tall=code.length===2
  word(code,x+24,y+(tall?9:12),w-33,tall?15:12,paper,700)
 }
 function mover(x,y,k,stop,latin,origin){
  const shade='#626575'
  dot(x,y,8.65,shade);dot(x,y,7.86,paper)
  ctx.fillStyle=shade;ctx.beginPath();ctx.roundRect(x-5.45,y-3.57,10.9,6,1);ctx.fill()
  ctx.fillStyle=paper
  for(const offset of [-4.42,-2.04,.32,2.7])ctx.fillRect(x+offset,y-2.43,1.8,2.13)
  for(const j of [-3.31,3.31])dot(x+j,y+2.95,1.31,shade)
  word('e Mover',origin,y-5.7,32.1,7.2)
  dot(origin+39,y-1.92,4.4,dark)
  word(k,origin+36.8,y-4.85,4.4,5.75,paper,700)
  word(stop,origin+45.2,y-6.27,70,8.2)
  word(latin,origin,y+5,88.6,3.45,dark,500)
 }
 // East-049 142-1。直進、左、左折、右、右折の5区画。細い距離表示は字形を残す。
 ctx.strokeStyle='#d0d0d6';ctx.lineWidth=.56
 for(const y of [132.4,225.2,332.3,428.1]){
  ctx.beginPath();ctx.moveTo(5.9,y);ctx.lineTo(196.1,y);ctx.stroke()
 }
 arrow(32.6,15.7,0)
 dot(24.2,61,8.5,dark)
 word('i',22.87,55.35,2.75,11,paper,800)
 word('東ゲート広場案内所',37.8,54.6,76.2,8.25)
 word('East Gate Plaza Information Center',38,64.7,86.3,3.65,dark,500)
 dot(24.2,85.85,8.5,red)
 word('東ゲート',37.8,79.6,32.1,8.2)
 word('East Gate',38,89.9,24,3.4,dark,500)
 word('東ゲート広場',15.9,101.9,50,8.6)
 word('East Gate Plaza',15.9,112.3,38.2,3.55,dark,500)
 arrow(18.8,159.6,-1)
 route(15.1,180.8,55.3,'03')
 arrow(18.8,248.5,-1,true)
 dot(24.2,286.7,8.6,dark)
 word('パーソナルモビリティ 東ゲート貸出所',37.8,280,128,8.2)
 word('East Gate Personal Mobility Rental',38,290.8,94,3.6,dark,500)
 mover(24.2,310.4,'5','東ゲート北停留所','e Mover East Gate North Stop',37.8)
 arrow(184,360.1,1)
 route(117.6,381.2,69.9,'04,07')
 arrow(184,449.9,1,true)
 route(117.6,478.3,69.9,'05-06')
 mover(178.6,528.9,'4','東ゲート南停留所','e Mover East Gate South Stop',49)
 crossingInk(ctx,123,57,15,6,15,6,'0000000l0001ll006GGl0m__G0q___',dark,.79)
 crossingInk(ctx,76,82,14,6,14,6,'05l1g1qGGw1LL_0mL_Y1r__M1qFl',dark,.79)
 crossingInk(ctx,70,103,57,8,57,8,'000000000000000000000000000000000000000l01ll5kk0000004g001GGGGllllk05llllllk5GG_.GGGGFlmGGGGGHF1GG_WGGGGGlGGGG___V1lGGGGGGFllGGGG___V5llllmGllllqGGGGGGF',dark,.79)
 crossingInk(ctx,131,104,19,7,19,7,'000000000000000000005lk000lGGFk1lH__Wklr__.B0',dark,.79)
 crossingInk(ctx,19,80,10,12,10,12,'05lgqFkr.B6_Fh_Wkv.B7_FhL.kaGA1lk4002k05',paper,.98)
 crossingInk(ctx,17,280,14,14,14,14,'Wl1mKlk0mBlg0mhk05k5g1Fgl1GB1k6GlqBqFmLW_WH___GGllGKk01qVg05LWllrM',paper,.98)
 crossingInk(ctx,171,282,15,7,15,7,'000000000001lll0lH_W0mL_.05G_G05lll',dark,.79)
 crossingInk(ctx,159,306,17,7,17,7,'0000000044000mGBl05L_GE0q___w1qX_W01lllk',dark,.79)
 crossingInk(ctx,25,525,18,7,18,7,'000000000000llll00qG_GlkqH__FkqGGGGglplllg',dark,.79)
 return sheet
}
export function eastPlazaPosts(scene,light,mobile,plazaDirections){
 let crossing
 const original=makePosts(scene,light,bases.slice(0,3),mobile)
 const pending=original.faces.map(([tex,face,draw,entry])=>[face.parent,rangePrint(tex,face,draw,entry?9:100,entry?14:125)])
 const extra=[...bases.slice(3),eastRest,villageName],cache=[]
 return p=>{
  const distance2=(p.x-370.426)**2+(p.z+79.258)**2+p.y*p.y,near=distance2<110**2
  if(near&&!crossing)crossing=crossingPost(scene,light,mobile,plazaDirections)
  if(crossing)crossing(distance2,near)
  for(const [post,update]of pending){
   const q=post.position
   const r=(p.x-q.x)**2+(p.z-q.z)**2+p.y*p.y
   post.visible=r<220*220
   update(r,post.visible)
  }
  for(let i=0;i<extra.length;i++){
   const row=extra[i],r=(p.x-row[0])**2+(p.z-row[1])**2+p.y*p.y
   if(!cache[i]&&r<110*110){
    const group=cache[i]=(row===eastRest||row===villageName)?restMarker(scene,light,row,mobile):makePosts(scene,light,[row],mobile)
    if(row===villageName||row[3]>=3&&row[3]<=6)group.prints=group.faces.map(([tex,face,draw])=>rangePrint(tex,face,draw,9,14))
   }
   const group=cache[i]
   if(!group)continue
   group.root.visible=r<110*110
   if(group.prints){
    for(const update of group.prints)update(r,group.root.visible)
    continue
   }
   for(const data of group.faces){
    const [tex,face]=data
    if(r<110*110)loadFace(...data)
    else if(r>125*125){
     if(tex.image){tex.dispose();tex.image=null}
     face.visible=false
    }else face.visible=!!tex.image
   }
  }
 }
}
