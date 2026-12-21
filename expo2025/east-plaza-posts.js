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
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-.215),Math.max(0,Math.abs(j*c-i*s)-.095))<.19)return true
 }
 if((x<443||x>491||z< -241||z>54||(z> -87&&z<51))&&(Math.abs(x+766.791)>1||Math.abs(z+493.218)>1)&&(Math.abs(x-174.452)>1||Math.abs(z-186.035)>1))return false
 for(const [a,b,t,k] of bases){
  const i=x-a,j=z-b,c=Math.cos(t),s=Math.sin(t)
  if(Math.hypot(Math.max(0,Math.abs(i*c+j*s)-(k===1?.577:.46)),Math.max(0,Math.abs(j*c-i*s)-(k===1?.224:.21)))<.19)return true
 }
 return false
}
// 134-1の6停留所と略図。強調列は各設置地点の表示に合わせる。
// 西側の距離値、経路の色線の延長、各駅の英文は未判読。
export function moverRoute(p,stopIndex,accent){
   p.save()
   const ink='#30333f'
   p.textBaseline='alphabetic'
   p.scale(p.canvas.width/448,p.canvas.height/1456)
   p.fillStyle='#a6a8ab';p.fillRect(41,982,366,3)
   p.lineWidth=13;p.lineJoin='round';p.strokeStyle='#a7a9ae'
   p.beginPath();p.moveTo(391,1033);p.lineTo(55,1033);p.lineTo(55,1012);p.lineTo(391,1012);p.lineTo(391,1033);p.stroke()
   p.strokeStyle=accent
   if(stopIndex===3||stopIndex===4){
     p.beginPath()
     if(stopIndex===3){p.moveTo(254,1042);p.lineTo(254,1015);p.lineTo(122,1015)}
     else{p.moveTo(319,1042);p.lineTo(319,1031);p.lineTo(385,1031)}
     p.stroke()
   }
   const stops=['西ゲート北ターミナル','西ゲート南停留所','リング東停留所','東ゲート南停留所','東ゲート北停留所','リング西ターミナル']
   for(const [i,name] of stops.entries()){
    const x=[56,122,188,254,319,389][i],selected=i===stopIndex
    if(selected){
     p.fillStyle=accent;p.beginPath();p.roundRect(x-20,1014,40,219,20);p.fill()
    }
    p.fillStyle='#fff';p.beginPath();p.arc(x,1033,5,0,Math.PI*2);p.fill()
    p.lineWidth=2;p.beginPath();p.arc(x,1066,16,0,Math.PI*2);p.fill();p.strokeStyle=selected?'#fff':ink;p.stroke()
    p.fillStyle=selected?accent:ink;p.font='bold 23px sans-serif';p.textAlign='center';p.fillText(String(i+1),x,1074)
    p.fillStyle=selected?'#fff':ink;p.font='bold 13px sans-serif'
    for(const [j,ch] of Array.from(name).entries()){
     if(ch==='ー')p.fillRect(x+3,1088+14*j,1.4,12)
     else p.fillText(ch,x+4,1100+14*j)
    }
   }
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
 function arrow(x,y,r){
  p.strokeStyle=ink;p.lineWidth=9;p.lineJoin='round'
  p.beginPath();p.moveTo(x-68*r,y);p.lineTo(x+68*r,y);p.lineTo(x+13*r,y-58)
  p.moveTo(x+68*r,y);p.lineTo(x+13*r,y+58);p.stroke()
 }
 if(k===7){
  Array.from('調和の広場').forEach((s,i)=>label(s,264,145+i*88,82))
  vertical('Harmony Plaza',160,331,54)
  return a
 }
 if(k===6){
  // Kaze-36・37。白い貼紙の本文、裏面の表示は未確認。
  p.fillStyle=ink
  p.beginPath()
  for(const [x,y] of [[148,108],[267,108],[227,66],[250,66],[301,118],[250,177],[226,177],[267,128],[148,128]])p.lineTo(x,y)
  p.closePath();p.fill()
  p.fillStyle=ink;p.beginPath();p.arc(224,341,94,0,Math.PI*2);p.fill()
  p.fillStyle='#f8f8f6'
  for(const x of [188,259]){
   p.beginPath();p.arc(x,287,12,0,Math.PI*2);p.fill()
   p.beginPath();p.roundRect(x-23,304,46,56,9);p.fill()
   for(const s of [-1,1])p.fillRect(x+s*9-6,349,12,48)
  }
  p.beginPath();p.moveTo(174,322);p.lineTo(158,364);p.lineTo(218,364);p.lineTo(202,322);p.fill()
  Array.from('トイレ').forEach((s,i)=>label(s,268,522+i*88,84))
  vertical('Toilets',175,569,54)
  p.fillStyle='#ebeef1';p.fillRect(117,764,216,153)
  p.strokeStyle='#c6c9d1';p.lineWidth=2;p.strokeRect(117,764,216,153)
  return a
 }
 {
  if(k>=4){p.save();p.translate(0,-157)}
  else arrow(224,136,k===3&&!back?-1:1)
  p.lineWidth=8;p.strokeStyle=ink
  p.beginPath();p.arc(224,327,89,0,Math.PI*2);p.stroke()
   p.fillStyle=ink;p.beginPath();p.roundRect(159,296,130,55,9);p.fill()
   p.fillStyle='#f8f8f6'
   for(const x of [165,197,229,261])p.fillRect(x,302,23,31)
   for(const x of [181,267]){
    p.beginPath();p.arc(x,350,13,0,Math.PI*2);p.fill()
    p.fillStyle=ink;p.beginPath();p.arc(x,350,9,0,Math.PI*2);p.fill()
    p.fillStyle='#f8f8f6'
   }
  vertical('e Mover',204,638,76)
  if(k>=4){
   p.restore()
   // 134-1の④⑤と東ゲートの両乗場を照合。英語の細字は保留。
   p.fillStyle='#b7b9bf';p.fillRect(113,689,222,3)
   p.beginPath();p.lineWidth=7;p.strokeStyle=ink;p.arc(224,788,52,0,Math.PI*2);p.stroke()
   label(k===5?'4':'5',224,813,68)
   const stopName=k===5?'東ゲート南停留所':'東ゲート北停留所'
   for(const [j,ch] of Array.from(stopName).entries()){
    if(ch==='ー')p.fillRect(252,912+j*59-44,4,44)
    else label(ch,254,912+j*59,51)
   }
  }
  if(k===2||k===3){
   // East-041の接写とEast-065。赤い縦帯は5、経路の上段は右へ曲がる。
   // 116-2・118-1は4列目に赤帯。距離値が潰れるため90mを転用しない。
   const stopIndex=k===2?3:4
   if(k===3)label('90m',224,892,52)
   p.resetTransform()
   moverRoute(p,stopIndex,'#cd3855')
  }
 }
 return a
}
// Kaze-14。259-4は同じ地点で259-3の隣を向く。下段の番号と裏面は読めない。
const villageName=[-633.378,-613.029,2.125]
function villageLabel(){
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=1440
 const p=canvas.getContext('2d')
 p.fillStyle='#383d4e';p.fillRect(0,0,320,1440)
 p.fillStyle='#efeff2';p.textAlign='center';p.font='bold 54px sans-serif'
 for(const [i,c]of Array.from('フューチャーライフヴィレッジ').entries()){
  const y=95+i*53
  if(c==='ー')p.fillRect(178,y-40,6,45)
  else p.fillText(c,181,y,56)
 }
 p.save();p.translate(110,55);p.rotate(Math.PI/2);p.textAlign='left';p.font='bold 37px sans-serif'
 p.fillText('Future Life Village',0,0,446);p.restore()
 p.fillStyle='#81828c';p.fillRect(18,926,284,2)
 for(const [i,lines] of [['フューチャーライフ','エクスペリエンス'],['TEAM EXPO','パビリオン']].entries()){
  const y=967+i*84
  p.fillStyle='#83b452';p.beginPath();p.roundRect(24,y,48,32,12);p.fill()
  p.fillStyle='#f3f3f5';p.textAlign='left';p.font='20px sans-serif'
  lines.forEach((line,j)=>p.fillText(line,85,y+15+j*23,218))
 }
 return canvas
}
const eastRest=[457.945,-171.02,.47745]
function restMarker(scene,light,row){
 const [x,z,a]=row,corner=row===villageName
 const root=new T.Group()
 root.name=corner?'ヴィレッジ角の施設名柱':'団体休憩所 東・路側案内'
 root.position.set(x,0,z);root.rotation.y=-a
 if(corner)root.scale.set(.43/.406,1.95/1.91,.19/.157)
 const base=new T.Mesh(new T.BoxGeometry(.742,.016,.624),light.material(5,null,[.72,.73,.75]))
 base.position.y=.008;root.add(base)
 const box=new T.Mesh(new T.BoxGeometry(.406,1.91,.157),light.material(5,null,[.20,.22,.27]))
 box.position.y=.963;root.add(box)
 const draw=corner?villageLabel:()=>{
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
  if(k!==1&&k!==3&&k!==5&&k!==7)box(.894,2.921,.006,0,1.815,-.211,paper)
  for(const sign of [-1,1])box(.005,2.918,entry?.415:.396,(entry?.576:.46)*sign,1.818,0,paper)
  // 116-2・118-1。案117丁の両短辺にある白い掲示の上下分割。
  if(k===2){
   const bands=[[1.335,.502,[.71,.76,.86]],[1.54,.016,[.22,.26,.34]],[1.355,.033,[.57,.17,.23]],[1.17,.12,[.24,.36,.59]]]
   for(const [y,h,color]of bands){
    const mat=light.material(5,null,color)
    for(const sign of [-1,1])box(.003,h,.358,sign*(h>.5?.465:.469),y,0,mat)
   }
  }
  // 158-2 と149-4の左短辺。本文は判読不能、掲示面の区分のみ。
  if(k===3||k===5){
   for(const [y,h,col]of [[1.30,.53,[.68,.73,.82]],[1.47,.02,[.29,.32,.39]],[1.28,.04,[.59,.17,.22]],[1.11,.14,[.24,.35,.57]]]){
    box(.003,h,.361,y===1.30?-.465:-.469,y+(k===5?.29:0),0,light.material(5,null,col))
   }
  }
  const draw=(back,ratio)=>k===0?eastPlazaTitle(ratio,mobile):entry?arrivalFace(back,ratio,mobile):printFace(k,back,ratio)
  const texture=new T.Texture();texture.anisotropy=(entry||k===0)&&!mobile?8:4
  const side=new T.Mesh(new T.PlaneGeometry(entry?1.121:.889,2.911),light.material(10,texture,[1,1,1]))
  if(k===0)side.name='東ゲート広場・縦の読み'
  if(entry)side.name='東ゲート・場内側の周辺図'
  side.position.set(0,1.814,depth/2+.003);post.add(side);faces.push([texture,side,ratio=>draw(false,ratio),entry||k===0])
  if(k===1||k===3||k===5||k===7){
   const reverse=k===7?texture:new T.Texture();reverse.anisotropy=texture.anisotropy
   const rear=new T.Mesh(side.geometry,light.material(10,reverse,[1,1,1]))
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
   if(!cache[i]&&r<110*110)cache[i]=(row===eastRest||row===villageName)?restMarker(scene,light,row):makePosts(scene,light,[row])
   const group=cache[i]
   if(!group)continue
   group.root.visible=r<110*110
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
