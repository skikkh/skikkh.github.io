// P29の印字と映像。会期の実写で読めた文言だけを描き直す。写真や動画は使わない。
// 読めない本文は、確認できた行の位置と長短だけを薄い線で残す。二次元コードは位置決めの枠だけにする。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
const sans='"Helvetica Neue","Hiragino Sans","Noto Sans JP","Yu Gothic",Arial,sans-serif'
const humane='"Gill Sans","Hiragino Sans","Noto Sans JP","Yu Gothic",Arial,sans-serif'
const tau=2*Math.PI
export function sheets(mobile){
 return {wall:compose(4096,2560,wallTiles,mobile),glow:compose(2048,2048,glowTiles,mobile)}
}
function compose(W,H,list,mobile){
 const k=mobile?.5:1,canvas=document.createElement('canvas')
 canvas.width=W*k;canvas.height=H*k
 const a=pen(canvas.getContext('2d',{alpha:false}),letters)
 if(!a)throw Error('国際機関館の印刷面を作成できません')
 a.scale(k,k);a.fillStyle='#808080';a.fillRect(0,0,W,H)
 const rects={},tiles=[];list((name,w,h,draw)=>tiles.push([name,w,h,draw]))
 tiles.sort((p,q)=>q[2]-p[2])
 // 全体が収まる縮尺を1から順に下げて探す。縮小しても図版の座標系は変えない。
 let s=1,spots
 while(!(spots=pack(tiles,W/s,H/s)))if((s-=.01)<.7)throw Error('国際機関館の印刷面が収まりません')
 a.scale(s,s)
 for(const [i,[name,w,h,draw]] of tiles.entries()){
  const [x,y]=spots[i]
  a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip()
  a.textAlign='left';a.textBaseline='alphabetic'
  draw(a,w,h);a.restore()
  rects[name]=[(x+.7)*s/W,(y+.7)*s/H,(x+w-.7)*s/W,(y+h-.7)*s/H]
 }
 const map=new T.CanvasTexture(canvas)
 map.flipY=false;map.anisotropy=mobile?4:8
 fixedPrint(map)
 return {map,rects,scale:s}
}
// 高い図版から順に、最も余りの小さい空きへ置き、重なる空きを切り直す。
function pack(tiles,W,H){
 let free=[[0,0,W+4,H+4]]
 const spots=[]
 for(const [,w,h] of tiles){
  const p=w+4,q=h+4
  let best,least=Infinity
  for(const r of free){const v=Math.min(r[2]-p,r[3]-q);if(v>=0&&v<least){least=v;best=r}}
  if(!best)return
  const [x,y]=best,next=[]
  spots.push([x,y])
  for(const r of free){
   const [a,b,c,d]=r
   if(x>=a+c||x+p<=a||y>=b+d||y+q<=b){next.push(r);continue}
   if(x>a)next.push([a,b,x-a,d])
   if(x+p<a+c)next.push([x+p,b,a+c-x-p,d])
   if(y>b)next.push([a,b,c,y-b])
   if(y+q<b+d)next.push([a,y+q,c,b+d-y-q])
  }
  free=next.filter((r,i)=>!next.some((t,j)=>i!==j&&r[0]>=t[0]&&r[1]>=t[1]&&r[0]+r[2]<=t[0]+t[2]&&r[1]+r[3]<=t[1]+t[3]&&(j<i||r[2]!==t[2]||r[3]!==t[3]||r[0]!==t[0]||r[1]!==t[1])))
 }
 return spots
}
function type(a,text,x,y,size,color,weight=400,width,align='left',family=sans){
 a.font=weight+' '+size+'px '+family;a.fillStyle=color;a.textAlign=align
 if(width)a.fillText(text,x,y,width);else a.fillText(text,x,y)
 a.textAlign='left'
}
function rect(a,c,x,y,w,h){a.fillStyle=c;a.fillRect(x,y,w,h)}
function round(a,c,x,y,w,h,r){
 a.beginPath();a.moveTo(x+r,y);a.lineTo(x+w-r,y);a.quadraticCurveTo(x+w,y,x+w,y+r);a.lineTo(x+w,y+h-r);a.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
 a.lineTo(x+r,y+h);a.quadraticCurveTo(x,y+h,x,y+h-r);a.lineTo(x,y+r);a.quadraticCurveTo(x,y,x+r,y);a.closePath()
 if(c){a.fillStyle=c;a.fill()}
}
function disc(a,c,x,y,r){a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,tau);a.fill()}
function poly(a,c,p){a.fillStyle=c;a.beginPath();p.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();a.fill()}
function stroke(a,c,w,p){a.strokeStyle=c;a.lineWidth=w;a.beginPath();p.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.stroke()}
function shade(a,h,stops,w=4096){
 const g=a.createLinearGradient(0,0,0,h);stops.forEach(([t,c])=>g.addColorStop(t,c));a.fillStyle=g;a.fillRect(0,0,w,h)
}
const random=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
// 未読の本文。文字の形は作らない。
function unread(a,x,y,w,n,step,color,tall=.34,seed=7){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
function code(a,x,y,s){
 rect(a,'#f4f4f1',x,y,s,s)
 for(const [i,j] of [[0,0],[1,0],[0,1]]){
  const u=x+s*(.08+i*.58),v=y+s*(.08+j*.58)
  rect(a,'#17181b',u,v,s*.26,s*.26);rect(a,'#f4f4f1',u+s*.04,v+s*.04,s*.18,s*.18);rect(a,'#17181b',u+s*.08,v+s*.08,s*.1,s*.1)
 }
}
// ASEANの紋章。赤い円、白い輪、束ねた十本の稲。
function emblem(a,x,y,r,ring=true){
 if(ring)disc(a,'#f6f4ee',x,y,r)
 disc(a,'#c9282d',x,y,ring?r*.9:r)
 a.strokeStyle='#f3d22e';a.lineWidth=r*.085
 for(let i=0;i<10;i++){
  const t=(i-4.5)/4.5
  a.beginPath();a.moveTo(x+t*r*.56,y-r*.5);a.quadraticCurveTo(x+t*r*.2,y,x+t*r*.56,y+r*.5);a.stroke()
 }
}
// 万博博物館の円い印と、博覧会国際事務局の波の印。
function wem(a,x,y,r,c,w=r*.13){
 a.strokeStyle=c;a.lineWidth=w;a.beginPath();a.arc(x,y,r,-.5,tau-.95);a.stroke()
 a.beginPath();a.moveTo(x-r*.5,y-r*.2);a.quadraticCurveTo(x-r*.42,y+r*.45,x,y+r*.12);a.quadraticCurveTo(x+r*.3,y-r*.2,x+r*.52,y-r*.2);a.stroke()
 a.beginPath();a.moveTo(x+r*.05,y-r*.55);a.quadraticCurveTo(x-r*.05,y,x+r*.3,y+r*.45);a.stroke()
}
function bie(a,x,y,r,c){
 a.save();a.beginPath();a.arc(x,y,r,0,tau);a.clip();a.strokeStyle=c;a.lineWidth=r*.17
 for(let i=-3;i<=3;i++){const v=y+i*r*.29;a.beginPath();a.moveTo(x-r,v);a.quadraticCurveTo(x-r*.4,v-r*.16,x,v);a.quadraticCurveTo(x+r*.45,v+r*.16,x+r,v);a.stroke()}
 a.restore()
}
function isa(a,x,y,s,c,c2){
 type(a,'isa',x,y,s,c,700,s*1.36,'left','"American Typewriter","Rockwell","Courier New",serif')
 disc(a,'#e5b82c',x+s*.17,y-s*.7,s*.09)
 for(const [i,t] of ['INTERNATIONAL','SOLAR','ALLIANCE'].entries())type(a,t,x+s*1.46,y-s*.44+i*s*.2,s*.155,c2,500)
}
// 花の地紋。橋の壁と紋章の壁の波に重なる。
function petals(a,c,w,h,step,seed){
 const r=random(seed)
 for(let y=step*.4;y<h;y+=step)for(let x=step*.4+(Math.round(y/step)%2)*step*.5;x<w;x+=step){
  a.save();a.translate(x+r()*3,y+r()*3);a.rotate(r()*tau)
  for(let i=0;i<5;i++){a.rotate(tau/5);a.fillStyle=c;a.beginPath();a.ellipse(0,-step*.2,step*.095,step*.17,0,0,tau);a.fill()}
  a.restore()
 }
}
function foliage(a,w,h,top,seed,tones){
 const r=random(seed)
 a.globalAlpha=.24
 for(let i=0;i<230;i++){
  const x=r()*w,y=top+r()*(h-top),s=h*(.025+.05*r())
  disc(a,tones[Math.floor(r()*tones.length)],x,y,s)
 }
 a.globalAlpha=1
}
function leaf(a,c,x,y,s){a.fillStyle=c;a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x-s*.2,y-s*.9,x+s,y-s);a.quadraticCurveTo(x+s*.9,y-s*.1,x,y);a.fill()}
// 輪郭で切り抜いた区画に地紋を敷く。
function region(a,c,draw,inside){a.save();a.beginPath();draw();a.closePath();a.fillStyle=c;a.fill();a.clip();inside?.();a.restore()}

function wallTiles(tile){
 // 森の壁。6月20日の IMG_8628、4K動画0:19〜0:23、夜の動画0:10〜0:16で文言を照合。
 tile('forests',900,880,(a,w,h)=>{
  shade(a,h,[[0,'#1590e0'],[.17,'#1aa3d8'],[.27,'#2ba45c'],[.5,'#209c31'],[1,'#125a27']],w)
  foliage(a,w*.96,h,h*.22,41,['#1b8b2c','#157a2b','#2fae35','#0f6a2a'])
  a.save();a.translate(w*.66,h*.2);foliage(a,w*.36,h*.46,0,77,['#0f6d2b','#19852f','#0d5a26']);a.restore()
  type(a,"ASEAN REGION'S",194,182,45,'#f4f7f2',600,262,'left',humane)
  type(a,'FORESTS',190,252,74,'#fbfcf8',700,290,'left',humane);leaf(a,'#f4f7f2',478,196,32)
  const y='#e4e63d',s='#e9f3df'
  const line=(t,x,v,size,c=s,b=400,m)=>type(a,t,x,v,size,c,b,m)
  // 本文は壁の左寄りの6割ほどに収まる。
  a.save();a.translate(68,55);a.scale(.72,.72)
  line('47%',44,322,54,y,700);line("of ASEAN's total land area is covered",44,344,12.5,s,500,200);line('by forests (over 200M ha as of 2020),',44,360,12.5,y,500,200);line('supporting over 70 million people',44,376,12.5,s,500,200)
  line('Harbours',44,420,13);line('42%',102,420,33,y,700);line("of the world's mangroves and at least",44,438,12.5,s,500,200);line('60%',44,470,33,y,700);line("of the world's",120,456,12.5);line('tropical peatlands',120,471,12.5)
  line('ASEAN has',44,520,13);line('15%',112,520,33,y,700);line("of the world's tropical forests",44,538,12.5,s,500,180);line('with at least 12 forest types',44,554,12.5,s,500,180)
  line('About',44,602,13);line('19%',84,602,33,y,700);line("of the region's total forest",44,620,12.5);line('cover is intact forest landscapes',44,636,12.5,y);line('(approx. 38.3 ha)',44,652,12.5)
  line('The ASEAN region has the highest mean',44,692,12.5,s,500,212);line('proportion of country-endemic species',44,708,12.5,y,500,212)
  line('11%',44,748,34,y,700);line('mammals',84,762,13);line('9%',164,746,34,y,700);line('birds',192,760,13);line('25%',44,802,34,y,700);line('vascular',96,804,11);line('plant species',96,816,11)
  line('WHY DO',290,308,24,y,600);line('FORESTS',274,336,30,'#fff',700);line('MATTER',310,364,27,y,700);line('?',420,358,72,y,700)
  const why=[['Provide shelter and protection',"for ASEAN's flora and fauna"],['Provide clean air and water, food,','and livelihoods for people'],['Help enhance human health','and well-being'],['Protect us from adverse','effects of disasters'],['Mitigate climate change impacts'],["Represent and preserve ASEAN's",'cultural and spiritual heritage'],['Serve as natural laboratories for','research and academe']]
  let v=398
  why.forEach((t,i)=>{a.strokeStyle='#d8ead0';a.lineWidth=2;a.beginPath();a.arc(282,v+4,12,0,tau);a.stroke();t.forEach((q,j)=>line(q,302,v+j*15,12.5,j===(i%2)?y:s,500,164));v+=i===4?28:41})
  line('ASEAN',474,344,46,'#fff',700,124);leaf(a,'#fff',596,314,24);line('FOREST',604,344,20,y,700);line('CONSERVATION INITIATIVES',474,366,18.5,y,700,206)
  const work=[[392,['Promotes effective protected area','management in the ASEAN region'],'#d9b13f'],[436,['Encourages the 10 ASEAN Member','States to plant at least 10 million','native trees in 10 years'],'#3f8c4b'],[482,['Promotes biodiversity conservation','and the sustainable use of natural','resources while enhancing','the livelihoods of local communities','within and around the AHPs']],[556,['Aims to integrate biodiversity','considerations into forest','management practices, plans,','and policies'],'#2f7fb8']]
  for(const [yy,t,c] of work){round(a,'#eef2ea',474,yy,60,32,5);if(c)disc(a,c,494,yy+16,8);else line('SGP',484,yy+22,17,'#c3432f',700);t.forEach((q,j)=>line(q,544,yy+10+j*14,11.5,s,500,142))}
  rect(a,y,270,630,400,2)
  rect(a,'#f1f3ee',270,648,180,54);disc(a,'#4f9a4a',288,676,9);line('ASEAN CENTRE',306,672,16,'#29343a',700,104);line('BIODIVERSITY',306,691,16,'#29343a',700,104);emblem(a,430,675,17)
  ;['The Asean Centre for Biodiversity was','established in 2005 by the ASEAN Member','States as a response to biodiversity loss','in the region.'].forEach((t,i)=>line(t,470,658+i*15,11.5,s,500,186))
  ;['The ACB supports and coordinates','the implementation of activities in','the ASEAN that lead to the conservation','and sustainable use of biological diversity','for the benefit of the region and its people.'].forEach((t,i)=>line(t,470,732+i*15,11.5,s,500,190))
  code(a,272,716,66);line('Connect with us',348,730,12.5,y,700);['ASEANBiodiversity','ASEANBiodiversity','aseanbiodiversity','TheASEANbiodiversity','ASEAN_Biodiversity','aseanbiodiversity.org'].forEach((t,i)=>line(t,358,744+i*12,9.5,s,500))
  line('In partnership with',318,832,12,y);rect(a,'#eef0ef',318,838,92,34);line('METRO',326,853,15,'#29417e',700);line('PACIFIC',326,868,15,'#29417e',700)
  code(a,486,812,56);line('Access the Japanese',552,828,12,y,700);line('version here!',552,842,12,y,700);line('日本語版はこちら',552,859,12,s)
  a.restore()
  // 左下に座るオランウータンの影絵。
  a.save();a.translate(45,-250);a.scale(1.27,1.27)
  a.fillStyle='#6b3a22';a.beginPath();a.ellipse(150,846,64,62,0,0,tau);a.fill();disc(a,'#6b3a22',150,774,34);a.fillStyle='#4a2a1c';a.beginPath();a.ellipse(150,780,20,24,0,0,tau);a.fill();stroke(a,'#6b3a22',22,[[108,812],[84,850],[96,884]]);stroke(a,'#6b3a22',22,[[192,812],[216,850],[204,884]]);a.restore()
  // 右上を飛ぶ鷲。
  a.fillStyle='#4c4038';a.beginPath();a.moveTo(640,196);a.quadraticCurveTo(700,150,742,152);a.quadraticCurveTo(780,80,874,52);a.quadraticCurveTo(852,120,800,158);a.quadraticCurveTo(812,176,846,190);a.quadraticCurveTo(772,196,738,176);a.quadraticCurveTo(700,178,640,196);a.fill()
  a.fillStyle='#f1ede2';a.beginPath();a.ellipse(742,160,26,12,-.2,0,tau);a.fill()
 })
 tile('forestSide',380,880,(a,w,h)=>{
  shade(a,h,[[0,'#1590e0'],[.17,'#1aa3d8'],[.27,'#2ba45c'],[.5,'#209c31'],[1,'#125a27']],w)
  foliage(a,w,h,h*.2,19,['#1b8b2c','#157a2b','#2fae35','#0f6a2a'])
  for(let i=0;i<5;i++){stroke(a,'#7aa53a',4,[[30+i*34,0],[22+i*36,70+i*22],[40+i*30,150+i*16]]);for(let j=0;j<6;j++)leaf(a,'#8fb63f',28+i*35,18+j*24,15)}
  type(a,'Virtual Tour',150,300,26,'#ee8d32',700,110)
 })
 // 橋の壁。左から十の建物。4K動画0:58〜1:06、夜の動画0:42〜0:47。
 tile('bridges',1240,640,(a,w,h)=>{
  shade(a,h,[[0,'#f4eee3'],[.47,'#f5ecd6'],[.52,'#eae06a'],[1,'#ddd038']],w)
  region(a,'#a6dc92',()=>{a.moveTo(0,0);a.lineTo(470,0);a.quadraticCurveTo(400,150,250,118);a.quadraticCurveTo(130,130,0,240)})
  region(a,'#d7e34d',()=>{a.moveTo(0,0);a.lineTo(430,0);a.quadraticCurveTo(360,120,220,88);a.quadraticCurveTo(100,140,0,210)})
  region(a,'#d9572e',()=>{a.moveTo(0,0);a.lineTo(350,0);a.quadraticCurveTo(300,88,190,58);a.quadraticCurveTo(80,110,0,172)},()=>petals(a,'#eda34d',360,180,42,5))
  region(a,'#1f6cb6',()=>{a.moveTo(0,0);a.lineTo(250,0);a.quadraticCurveTo(120,30,0,104)},()=>petals(a,'#64b7dd',260,110,38,9))
  region(a,'#d34e63',()=>{a.moveTo(w,0);a.lineTo(850,0);a.quadraticCurveTo(910,60,1010,48);a.quadraticCurveTo(1090,170,w,236)},()=>petals(a,'#f0a75e',w,250,42,13))
  region(a,'#e6a92b',()=>{a.moveTo(0,h);a.lineTo(0,520);a.quadraticCurveTo(90,480,180,540);a.quadraticCurveTo(270,570,300,h)},()=>{a.translate(0,480);petals(a,'#f6d873',310,170,40,21)})
  region(a,'#d9542f',()=>{a.moveTo(620,h);a.quadraticCurveTo(700,520,820,560);a.quadraticCurveTo(900,580,950,h)},()=>{a.translate(600,520);petals(a,'#f0a040',360,130,38,33)})
  region(a,'#1c5fa9',()=>{a.moveTo(820,h);a.quadraticCurveTo(960,510,1080,500);a.quadraticCurveTo(1180,470,w,360);a.lineTo(w,470);a.quadraticCurveTo(1100,590,980,h)},()=>{a.translate(800,350);petals(a,'#56add6',450,300,38,43)})
  type(a,'ASEAN PAVILION',388,232,48,'#24479c',700,356,'left',humane);type(a,'BUILDING BRIDGES',756,232,48,'#3a66ad',400,352,'left',humane)
  type(a,'Supported through',586,76,11,'#7a7a70',400,96)
  disc(a,'#7fbf3f',598,110,22);type(a,'JAIF',582,115,17,'#fff',700,32);rect(a,'#fff',640,90,60,40);disc(a,'#c8102e',670,110,12)
  a.strokeStyle='#d02b3a';a.lineWidth=9;a.beginPath();a.arc(736,110,14,0,tau);a.stroke();type(a,'EXPO',760,108,17,'#4a4a4a',700,46);type(a,'2025',760,126,17,'#4a4a4a',700,46);emblem(a,834,110,21)
  const B=372
  const dome=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.moveTo(x-r,y);a.quadraticCurveTo(x-r*1.25,y-r*1.1,x,y-r*1.9);a.quadraticCurveTo(x+r*1.25,y-r*1.1,x+r,y);a.closePath();a.fill()}
  const tier=(x,w,n,c,H,shrink)=>{let y=B,t=w,s=H/n;for(let i=0;i<n;i++){poly(a,c[i%c.length],[[x-t/2,y],[x+t/2,y],[x+t*.45,y-s],[x-t*.45,y-s]]);y-=s;t*=shrink}poly(a,c[0],[[x-t*.3,y],[x+t*.3,y],[x,y-s*1.4]])}
  rect(a,'#cdbf8e',88,B-44,124,44);for(const x of [96,204]){rect(a,'#e7dcae',x-6,B-74,12,74);dome(x,B-74,8,'#e7b82f')}dome(150,B-44,30,'#e7b82f');for(let i=0;i<6;i++)rect(a,'#7c714c',100+i*19,B-30,9,30)
  for(const [x,W,H] of [[276,112,38],[240,36,62],[276,44,86],[312,36,62]]){rect(a,'#b7333f',x-W/2,B-H*.5,W,H*.5);poly(a,'#b7333f',[[x-W*.3,B-H*.5],[x+W*.3,B-H*.5],[x,B-H]])}for(let i=0;i<7;i++)rect(a,'#7e1f30',226+i*15,B-22,7,22)
  tier(414,136,5,['#2f66b0','#4583c6'],64,.72);for(let i=0;i<9;i++)dome(358+i*14,B-14-10*Math.min(i,8-i),4,'#6aa1d6')
  rect(a,'#e08a3a',496,B-74,66,74);rect(a,'#a4532a',516,B-46,26,46);for(const x of [500,529,558])poly(a,'#e08a3a',[[x-7,B-74],[x+7,B-74],[x,B-(x===529?116:98)]]);rect(a,'#f2b05b',492,B-78,74,6)
  for(const x of [594,628]){rect(a,'#39ac7b',x-9,B-98,18,98);rect(a,'#39ac7b',x-6,B-116,12,18);poly(a,'#39ac7b',[[x-4,B-116],[x+4,B-116],[x,B-138]]);for(let i=0;i<8;i++)rect(a,'#1f8a66',x-9,B-94+i*12,18,3)}rect(a,'#39ac7b',602,B-58,18,5)
  tier(690,118,6,['#edbd32','#f4d257'],70,.66);poly(a,'#edbd32',[[684,B-60],[696,B-60],[690,B-110]])
  rect(a,'#a9835d',760,B-16,48,16);rect(a,'#b9946b',772,B-34,24,18);poly(a,'#b9946b',[[777,B-34],[791,B-34],[786,B-104],[782,B-104]])
  a.fillStyle='#b5bcc0';a.beginPath();a.moveTo(832,B);a.quadraticCurveTo(872,B-6,852,B-40);a.quadraticCurveTo(838,B-62,850,B-80);a.quadraticCurveTo(866,B-84,866,B-62);a.quadraticCurveTo(872,B-30,884,B);a.closePath();a.fill()
  rect(a,'#2c4f9b',908,B-34,112,34);for(let i=0;i<8;i++)rect(a,'#e3b23a',912+i*14,B-32,6,32);for(const [x,y] of [[936,58],[964,80],[992,58]]){poly(a,'#d9962f',[[x-20,B-34],[x+20,B-34],[x,B-y]]);poly(a,'#e8bd48',[[x-3,B-y+6],[x+3,B-y+6],[x,B-y-22]])}
  rect(a,'#d6693a',1050,B-40,134,40);for(const x of [1072,1117,1162]){rect(a,'#8a3425',x-9,B-26,18,26);poly(a,'#e69a4c',[[x-26,B-40],[x+26,B-40],[x+18,B-52],[x-18,B-52]]);if(x===1117){rect(a,'#d6693a',x-17,B-66,34,14);poly(a,'#e69a4c',[[x-25,B-66],[x+25,B-66],[x+16,B-78],[x-16,B-78]])}}
 })
 // 社会・文化共同体の赤い壁。夜の動画0:20〜0:22で読めた項目だけを文字にする。
 tile('socio',820,790,(a,w,h)=>{
  shade(a,h,[[0,'#cf2430'],[.55,'#bd1f33'],[1,'#7c1b3b']],w)
  const y='#f1d64b',c='#fbe9e8'
  type(a,'ASEAN Socio-Cultural',40,116,33,'#fff',700,282,'left',humane);type(a,'Community',40,152,33,'#fff',700,undefined,'left',humane);type(a,'アセアン社会・文化共同体',40,184,24,y,700,282)
  disc(a,y,56,46,8);disc(a,y,78,46,8);a.strokeStyle=y;a.lineWidth=4;a.beginPath();a.arc(67,70,17,0,tau);a.stroke()
  unread(a,40,226,130,17,17,'rgba(255,238,232,.52)',.36,3);unread(a,40,532,130,12,17,'rgba(241,214,75,.5)',.36,4)
  type(a,'Scan to find out more',606,640,21,'#f3dfe0',600,180);type(a,'詳しくはこちら',606,662,17,y,500)
  code(a,634,674,78);round(a,'#d8323f',612,758,166,25,12);type(a,'bit.ly/ASEAN_ASCC',622,777,17,'#fff',700,146)
  for(let i=0;i<2;i++)for(let j=0;j<5;j++){disc(a,y,200+i*96,648+j*28,6);unread(a,210+i*96,642+j*28,70,2,9,'rgba(255,240,236,.5)',.5,i*9+j)}
  ;[['4.1% of GDP spent on healthcare'],['81 gold medals (26 for olympics','and 55 for paralympics)'],['47 UNESCO heritage sites','located in the region'],['101.9m visited the region in 2023'],['1,800 disaster events in 2022']].forEach((t,i)=>{disc(a,y,398,646+i*29,7);t.forEach((q,j)=>type(a,q,412,650+i*29+j*13,12,c,500,176))})
 })
 // 政治・安全保障共同体の青い壁。9月8日の来場写真と夜の動画0:13。
 tile('political',980,700,(a,w,h)=>{
  shade(a,h,[[0,'#1b2f9e'],[.45,'#1f55b8'],[.75,'#1c86c9'],[1,'#18a3cf']],w)
  const y='#f1d64b'
  stroke(a,'#e8f0ff',4,[[60,40],[60,78]]);stroke(a,'#e8f0ff',4,[[40,50],[80,50]]);for(const x of [42,78]){a.beginPath();a.arc(x,62,9,0,Math.PI);a.stroke()}
  type(a,'ASEAN Political-Security Community',104,76,36,'#fff',700,440,'left',humane);type(a,'アセアン政治・安全保障共同体',556,76,30,y,700,380)
  round(a,'#2f8fd6',40,104,122,42,4);type(a,'CONNECTING LIVES',48,122,12,'#fff',700,106);type(a,'いのちをつなぐ',48,138,12,'#fff',500)
  unread(a,40,168,126,16,13,'rgba(226,238,255,.55)',.36,8);unread(a,40,392,126,14,13,'rgba(226,238,255,.5)',.36,9)
  type(a,'ASEAN Member States',206,520,17,'#fff',700,186);type(a,'アセアン加盟国',206,540,15,y,700)
  const state=[['Brunei Darussalam','#f3d02c'],['Cambodia','#1c3d9a'],['Indonesia','#d22a30'],['Lao PDR','#b5223a'],['Malaysia','#d53a42'],['Myanmar','#e8b52c'],['Philippines','#284fa8'],['Singapore','#d8303a'],['Thailand','#a3243c'],['Viet Nam','#cf2530']]
  state.forEach(([t,c],i)=>{const x=206+Math.floor(i/5)*132,v=562+i%5*25;rect(a,'#fff',x,v-10,18,12);rect(a,c,x,v-10,18,7);type(a,t,x+24,v,12.5,'#fff',500,100)})
  type(a,'Partners',506,520,17,'#fff',700);type(a,'パートナー',506,540,15,y,700)
  ;[['11','Dialogue Partners'],['8','Sectoral Dialogue Partners'],['6','Development Partners']].forEach(([n,t],i)=>{disc(a,'#2247ab',520,566+i*36,14);type(a,n,520,572+i*36,16,'#fff',700,undefined,'center');type(a,t,542,570+i*36,12.5,'#fff',500,150)})
  type(a,'Treaty of Amity',740,516,18,'#fff',700,150);type(a,'& Cooperation',740,538,18,'#fff',700,150);type(a,'東南アジア友好',740,560,16,y,700);type(a,'協力条約',740,580,16,y,700)
  disc(a,'#2247ab',756,612,17);type(a,'55',756,618,16,'#fff',700,undefined,'center');type(a,'High Contracting Parties',782,617,13,'#fff',500,150);type(a,'*as of October 2024',740,650,11,'#d5e6fa')
 })
 // 連結性の橙の壁。4K動画1:47〜1:51。
 tile('connect',520,800,(a,w,h)=>{
  shade(a,h,[[0,'#d2574c'],[.5,'#cf6244'],[1,'#d9773f']],w)
  const y='#efd348'
  a.save();a.translate(90,116);a.rotate(-.25);poly(a,y,[[-34,-4],[18,-6],[40,-2],[18,5],[-34,6]]);poly(a,y,[[-2,-4],[14,-4],[-14,-34],[-22,-34]]);poly(a,y,[[-2,4],[14,4],[-14,34],[-22,34]]);poly(a,y,[[-32,0],[-22,0],[-38,-18]]);a.restore()
  ;['Strengthening','ASEAN','Connectivity'].forEach((t,i)=>type(a,t,58,200+i*46,43,'#f7efe9',700,320,'left',humane));type(a,'ASEAN連結性の強化',58,330,30,y,600,300)
  ;['Connectivity, among other things, enhances','tourism in ASEAN by improving access,','infrastructure, and collaboration between','our member states. Initiatives such as visa-free','travel and improved transportation networks'].forEach((t,i)=>type(a,t,58,366+i*18,14.5,'#fbece4',500,330))
  ;['facilitate greater mobility, encourage cultural','appreciation of diverse traditions, and improve','livelihoods of local communities. It also attracts','investment and fosters a vibrant tourism','industry across Southeast Asia.'].forEach((t,i)=>type(a,t,58,456+i*18,14.5,'#fbece4',500,330))
  ;['コネクティビティは、アクセスの向上、インフラの','整備、ASEAN加盟国間の協力強化を通じて、人','交流や観光などを促進しています。ビザなし渡','通ネットワークの整備といった取り組みにより、','人と人とのモビリティの活発化、多様な文化へ','理解の深化、そして地域社会の生計の向上に'].forEach((t,i)=>type(a,t,58,562+i*17,13,y,500,316))
  type(a,'Scan to find out more',58,694,19,'#fff',600,196);code(a,72,704,68);round(a,'#c23a3e',58,776,122,19,9);type(a,'connectivity.asean.org',66,790,11.5,'#fff',600,106);code(a,214,704,68)
 })
 tile('postcards',430,520,(a,w,h)=>{
  shade(a,h,[[0,'#d2574c'],[.55,'#d06743'],[1,'#d9773f']],w);disc(a,'#e8c63c',210,140,116)
  for(const [x,y,r,c] of [[120,120,-.12,'#8fc3cf'],[300,170,.09,'#78b7d9'],[130,290,.07,'#e3a54e'],[300,320,-.08,'#c4d7a8'],[220,440,.04,'#c65b50']]){
   a.save();a.translate(x,y);a.rotate(r);rect(a,'#f6f2ea',-62,-46,124,92);rect(a,c,-55,-39,110,70);poly(a,'#7b5a3d',[[-30,24],[30,24],[20,2],[-20,2]]);poly(a,'#d9b04a',[[-14,2],[14,2],[0,-26]]);a.restore()
  }
 })
 // 経済共同体の黄色い壁。画面の下と右。
 tile('economic',700,360,(a,w,h)=>{
  rect(a,'#c6d02b',0,0,w,h)
  const k='#7e7a1d',r='#c2452f'
  type(a,'ASEAN Economic',470,38,25,r,700,206,'left',humane);type(a,'Community',470,66,25,r,700,undefined,'left',humane);type(a,'アセアン経済共同体',470,90,17,k,700)
  unread(a,470,112,96,14,13,'rgba(95,92,20,.5)',.38,12);unread(a,584,112,96,14,13,'rgba(95,92,20,.5)',.38,13)
  type(a,'ASEAN in Numbers',44,206,17,r,700);type(a,'数字で見るASEAN',44,224,13,k,600)
  type(a,'Regional Comprehensive Economic Partnership',208,206,14.5,r,700,236);type(a,'地域的な包括的経済連携協定',208,224,13,k,600)
  for(let i=0;i<8;i++){const x=44+Math.floor(i/4)*164,y=240+i%4*27;round(a,'#cf4a34',x,y,20,20,4);unread(a,x+28,y+3,108,2,10,'rgba(95,92,20,.55)',.45,i+30)}
  code(a,390,238,50);round(a,'#cf3b3c',380,294,72,15,7)
 })
 tile('emblemWall',620,700,(a,w,h)=>{
  rect(a,'#cdbf3a',0,0,w,h)
  region(a,'#cf5546',()=>{a.moveTo(0,0);a.lineTo(w,0);a.lineTo(w,250);a.quadraticCurveTo(530,190,470,96);a.quadraticCurveTo(300,40,190,90);a.quadraticCurveTo(110,150,0,120)},()=>petals(a,'#e59a55',w,250,46,3))
  region(a,'#1e67ae',()=>{a.moveTo(0,0);a.lineTo(190,0);a.quadraticCurveTo(130,60,0,76)},()=>petals(a,'#5cb0da',200,90,38,6))
  region(a,'#e3a52c',()=>{a.moveTo(0,h);a.lineTo(0,560);a.quadraticCurveTo(110,520,190,620);a.quadraticCurveTo(230,650,250,h)})
 })
 tile('jersey',420,540,(a,w,h)=>{
  rect(a,'#17181c',0,0,w,h)
  poly(a,'#e8c928',[[140,40],[206,56],[272,40],[372,96],[340,176],[296,156],[294,330],[118,330],[116,156],[72,176],[40,96]])
  for(const s of [-1,1])poly(a,'#c43a34',[[206+s*166,96],[206+s*134,176],[206+s*114,167],[206+s*146,84]])
  type(a,'ASEAN',206,124,27,'#2c3d8f',700,110,'center');type(a,'ELEVEN',206,146,18,'#c43a34',700,90,'center');type(a,'11',206,196,50,'#2c3d8f',700,undefined,'center')
  for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){const x=206+i*23,y=222+j*26;poly(a,j%2?'#2f8a4d':'#2c3d8f',[[x-10,y],[x,y-11],[x+10,y],[x,y+11]]);poly(a,'#e8c928',[[x-5,y],[x,y-5],[x+5,y],[x,y+5]])}
  poly(a,'#24377f',[[122,346],[290,346],[306,476],[216,480],[206,410],[196,480],[106,476]])
  for(const s of [-1,1])stroke(a,'#d9a02c',7,[[206+s*92,468],[206+s*60,440],[206+s*86,404],[206+s*70,360]]);type(a,'11',136,456,30,'#f2f2ee',700)
  for(let i=0;i<4;i++)rect(a,i<2?'#e8e8e2':'#8a9488',346,206+i*50,60,40)
 })
 // ISAの市松と解説。9月8日の来場写真。
 for(const [n,bg,c,s] of [['isaOrange',['#dd9a26','#c8512f'],'#f7e9de','#f2ddca'],['isaWhite',['#eceae6','#e6e6e6'],'#c04a63','#a8555f']])tile(n,340,170,(a,w,h)=>{
  const g=a.createLinearGradient(0,0,w,0);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);a.fillStyle=g;a.fillRect(0,0,w,h);isa(a,64,112,72,c,s)
 })
 tile('isaText',840,920,(a,w,h)=>{
  rect(a,'#e9e8e4',0,0,w,h);shade(a,210,[[0,'#d4622c'],[1,'#c44f2c']],w)
  const r=random(5);region(a,'#463127',()=>{a.moveTo(0,0);a.lineTo(560,0);a.lineTo(560,72);a.lineTo(0,72)},()=>{for(let i=0;i<230;i++)disc(a,['#c08a62','#7b4c32','#e2bd86','#b6452f','#2d2a33'][Math.floor(r()*5)],r()*560,14+r()*58,5)});disc(a,'#7d8fbd',18,34,17)
  ;['#e5243b','#dda63a','#4c9f38','#c5192d','#ff3a21','#26bde2','#fcc30b','#a21942','#fd6925','#dd1367','#fd9d24','#bf8b2e','#3f7e44','#0a97d9','#56c02b','#00689d','#19486a'].forEach((c,i)=>{a.strokeStyle=c;a.lineWidth=21;a.beginPath();a.arc(700,38,45,i*tau/17,(i+.9)*tau/17);a.stroke()})
  const k='#4a4440',o='#c4502d'
  type(a,'EASING SOLAR DEPLOYMENT GLOBALLY',18,112,36,'#fff',700,560);unread(a,18,126,790,5,15,'rgba(255,236,226,.72)',.4,4)
  type(a,'STRATEGIC PRIORITY AREAS',w/2,238,19,k,700,undefined,'center');type(a,'Analytics',w/2,256,14,k,600,undefined,'center')
  for(const [i,t] of [['Framework for Energy','Storage'],['Accelerating Green','Hydrogen Adoption']].entries()){const x=16+i*408;rect(a,'#f6f5f2',x,266,396,146);type(a,t[0],x+10,286,15,o,700,146);type(a,t[1],x+10,303,15,o,700);unread(a,x+10,316,250,8,11,'rgba(70,66,62,.45)',.4,20+i);rect(a,i?'#cf5a30':'#3f3a52',x+290,274,84,84);code(a,x+312,364,40)}
  type(a,'STRATEGIC PRIORITY AREAS',w/2,438,17,k,700,undefined,'center');rect(a,o,0,448,w,28);type(a,'Advocacy',w/2,469,18,'#fff',700,undefined,'center')
  rect(a,o,0,482,w,112);type(a,'CEO Caucus',436,502,15,'#fff',700);unread(a,16,510,372,7,11,'rgba(255,232,220,.6)',.4,31);unread(a,436,510,372,7,11,'rgba(255,232,220,.6)',.4,32)
  type(a,'PROGRAMMATIC SUPPORT',w/2,612,15,k,700,undefined,'center');rect(a,'#b93d2c',0,618,w,22);type(a,'NINE PROGRAMMES OF ISA',w/2,635,15,'#fff',700,undefined,'center')
  for(let i=0;i<9;i++){const x=48+i*93;rect(a,'#f7f6f3',x-42,644,86,76);a.strokeStyle='#b93d2c';a.lineWidth=2.6;a.beginPath();a.arc(x,668,17,0,tau);a.stroke();disc(a,'#b93d2c',x,668,5);unread(a,x-30,694,60,2,10,'rgba(70,66,62,.5)',.4,i+50)}
  rect(a,'#b93d2c',0,724,w,58);type(a,'Capacity Building',w/2,744,15,'#fff',700,undefined,'center');unread(a,60,752,720,2,12,'rgba(255,232,220,.65)',.4,60)
  worldMap(a,20,798,380,112,'#a9ab9f');worldMap(a,436,798,380,112,'#a9ab9f')
 })
 // 歴代万博の年表。鋼板に刷った路線図。国名の札は実写で読めたもの。
 tile('chrono',680,920,(a,w,h)=>{
  shade(a,h,[[0,'#8e9092'],[.3,'#a7a9ab'],[.62,'#8b8d90'],[1,'#77797c']],w)
  const c='rgba(238,241,244,.9)',plate=(t,x,y)=>{rect(a,'#c9cccf',x,y-9,72,18);type(a,t,x+36,y+5,12.5,'#55585c',700,66,'center')}
  for(const [x,y,Y] of [[150,150,640],[236,286,740],[330,120,700],[418,214,580],[540,100,456],[604,160,640]])stroke(a,c,2.4,[[x,y],[x,Y]])
  const r=random(9)
  ;[['AUSTRALIA',92,214,3],['FRANCE',178,286,5],['QATAR',470,352,2],['BELGIUM',470,414,7],['USA',500,456,11],['ITALY',64,498,12],['CANADA',500,540,5],['SPAIN',500,580,6],['SWEDEN',64,640,2],['FINLAND',64,696,2]].forEach(([t,x,y,n],i)=>{
   stroke(a,c,2.4,[[40,y],[w-34,y]]);plate(t,x,y)
   for(let j=0;j<n;j++){const u=150+(j+.6)*(w-240)/n+r()*14;if(Math.abs(u-x-36)<48)continue;a.fillStyle='#8f9194';a.strokeStyle=c;a.lineWidth=2;a.beginPath();a.arc(u,y,6.5,0,tau);a.fill();a.stroke();stroke(a,c,2,[[u-16,y-32],[u+16,y-32],[u+16,y-18],[u-16,y-18],[u-16,y-32]])}
  })
  a.strokeStyle=c;a.lineWidth=2.4;a.beginPath();a.arc(52,766,8,0,tau);a.stroke();stroke(a,c,2.4,[[44,798],[60,798],[52,784],[44,798]]);a.beginPath();for(let i=0;i<=6;i++){const q=i*tau/6;a[i?'lineTo':'moveTo'](52+9*Math.cos(q),815+9*Math.sin(q))}a.stroke();stroke(a,c,2.4,[[44,831],[60,831],[60,847],[44,847],[44,831]])
  type(a,'WORLD EXPO',72,770,12,c,600);type(a,'SPECIALISED',72,794,12,c,600);unread(a,72,812,86,1,12,c,.4,2);unread(a,72,836,86,1,12,c,.4,3)
  type(a,'EXPO',44,878,34,'#eceef0',700);type(a,'CHRONOLINES',142,878,34,'#eceef0',700,240);type(a,'エキスポ・クロノラインズ',44,906,21,'#dfe2e4',600)
 })
 tile('touch',250,560,(a,w,h)=>{
  rect(a,'#a9a6a4',0,0,w,h);region(a,'#c5c1be',()=>{a.moveTo(34,8);a.lineTo(w-34,8);a.quadraticCurveTo(w-8,8,w-8,34);a.lineTo(w-8,h-34);a.quadraticCurveTo(w-8,h-8,w-34,h-8);a.lineTo(34,h-8);a.quadraticCurveTo(8,h-8,8,h-34);a.lineTo(8,34);a.quadraticCurveTo(8,8,34,8)},()=>rect(a,'#262529',8,8,w-16,54))
  type(a,'DESTINATION FUTURE',w/2,44,17,'#e8e8e8',700,186,'center');disc(a,'#c23a3e',92,84,5);wem(a,150,84,8,'#4b4a4c')
  ;['TOUCH','THE WORLD','PERCEIVE','THE FUTURE'].forEach((t,i)=>type(a,t,w/2,132+i*36,33,'#3a3a3c',700,190,'center'));type(a,'世界を触れ',w/2,292,29,'#3a3a3c',700,undefined,'center');type(a,'未来を感じる',w/2,326,29,'#3a3a3c',700,undefined,'center')
  a.strokeStyle='rgba(120,116,114,.8)';a.lineWidth=2;for(let i=0;i<7;i++){a.beginPath();a.moveTo(12,392+i*20);a.quadraticCurveTo(110,350+i*26,238,400+i*15);a.stroke()}
 })
 tile('wemNames',520,100,(a,w,h)=>{rect(a,'#b9bcbe',0,0,w,h);wem(a,52,50,28,'#7e8184');['WORLD EXPO','MUSEUM','万博博物館'].forEach((t,i)=>type(a,t,92,36+i*19,17,'#7e8184',700));bie(a,284,50,30,'#7e8184');['Bureau','International','des Expositions'].forEach((t,i)=>type(a,t,328,32+i*24,22,'#7e8184',600))})
 // ITERの橙の壁に載る文字と図。壁の地色は形状側と同じ色にする。
 const orange='#c96a24',ink='#2a2220',brown='#4a3325',faint='rgba(66,38,20,.6)'
 tile('iterBuild',900,270,(a,w,h)=>{
  // 33秒の画面で、見出し約2.0m、写真約0.9m幅。壁の下段に横長に並ぶ。
  rect(a,orange,0,0,w,h);code(a,4,18,28);type(a,'Construction and Assembly',34,50,56,ink,500,594,'left',humane);type(a,'建設と組み立て',352,104,50,brown,500,378)
  unread(a,34,72,296,8,12,faint,.36,2);unread(a,34,176,296,7,12,faint,.36,3)
  region(a,'#5f5b57',()=>{a.moveTo(358,122);a.lineTo(632,122);a.lineTo(632,h);a.lineTo(358,h)},()=>{const r=random(4);for(let i=0;i<120;i++)rect(a,['#8d8983','#3d3a3b','#b7aea0','#7a4a37'][i%4],358+r()*270,122+r()*140,4+r()*14,8+r()*26);a.strokeStyle='#c4b9ab';a.lineWidth=9;a.beginPath();a.ellipse(495,200,42,66,0,0,tau);a.stroke()})
 })

 tile('iterSun',760,300,(a,w,h)=>{
  rect(a,orange,0,0,w,h);a.strokeStyle='rgba(255,220,170,.35)';a.lineWidth=1.6;for(let i=0;i<3;i++){a.beginPath();a.ellipse(560,90,150+i*42,72+i*24,.3,0,tau);a.stroke()}
  type(a,'FUSION POWERS',330,58,15,'#3d2a1d',600);type(a,'The Sun And Stars',330,96,40,ink,500,276,'left',humane);type(a,'太陽と星のエネルギー',392,136,32,brown,500,300)
  unread(a,330,152,150,10,11,faint,.36,5)
  for(const [x,y,s] of [[200,60,11],[262,48,11],[214,130,17],[242,130,17],[204,212,9],[266,206,8]]){disc(a,'#f3dfc5',x,y,s);disc(a,orange,x+s*.34,y,s*.26)}
 })
 tile('iterUnite',960,220,(a,w,h)=>{
  rect(a,orange,0,0,w,h)
  // 石炭の山と、並べて比べる一つのパイナップル。その右に見出しと旗の立つ世界地図。
  rect(a,'#d9d3c8',4,0,144,152);poly(a,'#2f2b2a',[[4,152],[148,152],[148,96],[84,24],[4,88]])
  a.fillStyle='#c99a45';a.beginPath();a.ellipse(184,122,20,31,0,0,tau);a.fill();for(let i=-2;i<=2;i++)poly(a,'#7d8a45',[[177+i*3,94],[191+i*3,94],[184+i*11,54+Math.abs(i)*7]])
  worldMap(a,500,74,450,144,'#f0dcc2');['#2b4f9b','#24489c','#d9d9d9','#2f7f46','#c9332f','#c43a34','#e6e0d8'].forEach((c,i)=>{const x=560+i*52,y=70+(i%3)*8;rect(a,c,x,y,28,17);stroke(a,'#eadfcd',2,[[x,y],[x,y+44]])})
  type(a,'A Unique International Collaboration',470,34,30,ink,500,452,'left',humane);type(a,'世界に例のない国際協力',560,62,24,brown,500,250);unread(a,248,40,196,10,16,faint,.36,6)
 })

 tile('iterTokamak',900,456,(a,w,h)=>{
  // トカマクの模型の後ろの壁。題は会期の来場者の写真で読めた。題の下の細かい本文は長い説明文なので空けている。
  rect(a,orange,0,0,w,h);a.strokeStyle='rgba(255,226,190,.5)';a.lineWidth=1.4;for(const [x,y,p,q] of [[470,640,560,600],[560,640,640,470]]){a.beginPath();a.ellipse(x,y,p,q,0,Math.PI,tau);a.stroke()}
  for(const [x,y,R] of [[430,34,13],[546,80,8],[262,140,8],[30,372,8]]){const g=a.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,240,215,.95)');g.addColorStop(1,'rgba(255,240,215,0)');a.fillStyle=g;a.beginPath();a.arc(x,y,R,0,tau);a.fill()}
  type(a,'The ITER Tokamak',196,166,64,ink,500,520,'left',humane);type(a,'ITERトカマク',420,232,56,brown,400,330,'left',humane)
  a.save();a.translate(560,262);a.scale(1.35,.98);rect(a,'#5f6b62',0,0,240,180);a.strokeStyle='#c9cbc2';a.lineWidth=15;round(a,null,66,34,108,108,34);a.stroke();a.fillStyle='#d98d7e';a.beginPath();a.ellipse(120,92,34,22,0,0,tau);a.fill();a.restore()
 })
 tile('iterClimate',560,200,(a,w,h)=>{
  rect(a,orange,0,0,w,h);type(a,'Climate and Environment',30,60,42,ink,500,410,'left',humane);type(a,'気候と環境',214,104,36,brown,500);unread(a,30,82,160,7,12,faint,.36,7)
  const g=a.createLinearGradient(0,76,0,172);g.addColorStop(0,'#cfd8d2');g.addColorStop(1,'#4f7d42');a.fillStyle=g;a.fillRect(398,76,130,96)
 })
 // 太陽の右の題。会期の写真で読めた文。ITERの題の下の細かい本文は未確認で空けている。
 tile('iterWelcome',820,400,(a,w,h)=>{
  rect(a,orange,0,0,w,h);type(a,'WELCOME TO THE MACHINE',14,66,50,'#3a2c22',500,610,'left',humane);type(a,'FUSION ENERGY IS OUR FUTURE',262,98,25,'#3a2c22',500,362,'left',humane)
  type(a,'最先端の機構へようこそ',266,130,22,brown,400);type(a,'“フュージョンエネルギーは私たちの未来です”',258,160,22,brown,400,480);type(a,'ITER',392,262,48,ink,400,110,'left',humane)
 })
 tile('iterWay',880,400,(a,w,h)=>{
  rect(a,'#b75c1f',0,0,w,h);a.save();a.transform(1,0,-.16,1,0,0);type(a,'ITER ("The Way" in Latin) is one of the most',50,120,45,ink,400,800,'left',humane);type(a,'ambitious energy projects in the world today.',58,184,45,ink,400,812,'left',humane);a.restore()
  type(a,'ITER（ラテン語で「道」を意味する）は、現在世界で最も野心的なエネルギープロジェクトの一つです。',30,232,22,brown,400,820)
 })
 tile('iterLabel',620,60,(a,w,h)=>{rect(a,'#a7a6b4',0,0,w,h);type(a,'The ITER Tokamak',34,44,36,'#8c2a4b',600)})
 // ISTCの壁の文字と社章。
 tile('istcName',640,150,(a,w,h)=>{rect(a,'#8c8d8c',0,0,w,h);type(a,'INTERNATIONAL SCIENCE',14,62,46,'#383f63',700,600);type(a,'AND TECHNOLOGY CENTER',14,120,46,'#383f63',700,600)})
 tile('istcMark',560,180,(a,w,h)=>{
  rect(a,'#8c8d8c',0,0,w,h);a.save();a.translate(110,92);a.rotate(.12);for(const [c,x,y] of [['#e9eaec',92,37],['#8088a6',72,25],['#e9eaec',44,15]]){a.fillStyle=c;a.beginPath();a.ellipse(0,0,x,y,0,0,tau);a.fill()}disc(a,'#383f63',0,0,11);a.restore()
  type(a,'ISTC',236,100,84,'#6c7391',700,250);type(a,'INTERNATIONAL SCIENCE',238,126,21,'#6c7391',600,250);type(a,'AND TECHNOLOGY CENTER',238,150,21,'#6c7391',600,250)
 })
 // 機関ごとの吊り幕。
 const flow=(a,w,h,low=0)=>{
  rect(a,'#ece8de',0,0,w,h)
  region(a,'#1f5fa6',()=>{a.moveTo(0,h*(.52+low));a.quadraticCurveTo(w*.5,h*(.44+low*1.3),w*.55,h*(.56+low*.6));a.quadraticCurveTo(w*.8,h*.66,w,h*(.54+low*.7));a.lineTo(w,h*.76);a.quadraticCurveTo(w*.4,h*.8,0,h*.68)})
  region(a,'#d9d23c',()=>{a.moveTo(0,h*.6);a.quadraticCurveTo(w*.3,h*.56,w*.36,h*.66);a.quadraticCurveTo(w*.2,h*.74,0,h*.7)})
  region(a,'#2f9e7a',()=>{a.moveTo(0,0);a.lineTo(w,0);a.lineTo(w,h*.1);a.quadraticCurveTo(w*.6,h*.05,w*.4,h*.12);a.quadraticCurveTo(w*.2,h*.17,0,h*.1)})
  region(a,'#1f5fa6',()=>{a.moveTo(w,h*.02);a.quadraticCurveTo(w*.6,h*.1,w*.78,h*.17);a.lineTo(w,h*.2)})
 }
 for(const [n,t,e] of [['bannerAsean',['ASEAN','誰もが','チャンスを','得られる','共同体'],''],['bannerWem',['万博博物館'],'World Expo Museum'],['bannerIsa',['ISA','ソーラーハブ','太陽光で','輝くミライ'],'The International Solar Alliance'],['bannerIstc',['国際科学技術','センター'],'']])tile(n,230,620,(a,w,h)=>{
  const left=n==='bannerIsa',at=left?w*.06:w/2,side=left?'left':'center';flow(a,w,h,n==='bannerAsean'?.07:0);t.forEach((s,i)=>type(a,s,at,n==='bannerAsean'||n==='bannerIsa'?126+i*27:h*.27+i*30,n==='bannerIsa'?29:26,'#4a5148',700,w-24,side));if(e&&n!=='bannerIsa')type(a,e,w/2,h*.27+t.length*30+2,13,'#5b625a',500,w-24,'center')
  // 題の下の小さい字。写真で読めた2枚だけ。
  const small={bannerAsean:['ASEAN','Community of Opportunities','for All','','アセアン','（東南アジア諸国連合）','ASEAN','（The Association of','Southeast Asian Nations）'],bannerIsa:['ISA Solar Hub','Transforming Lives','with the Power of Solar','','太陽に関する国際的な同盟','The International Solar Alliance']}[n]
  if(small)small.forEach((s,i)=>s&&type(a,s,at,112+t.length*27+i*11,10,'#4a5148',600,w-24,side))
  for(let i=0;i<7;i++)rect(a,['#e5243b','#dda63a','#4c9f38','#c5192d','#26bde2','#fd6925','#00689d'][i],w/2-66+i*19,h*.8,16,11)
  if(n==='bannerAsean'){rect(a,'#1f4b98',0,h*.78,w,h*.22);emblem(a,w/2,h*.89,42)}else if(n==='bannerWem')wem(a,w/2,h*.9,30,'#2b5fa8')
  else if(n==='bannerIsa')isa(a,w/2-58,h*.92,40,'#c04a63','#a8555f');else type(a,'ISTC',w/2,h*.91,34,'#4d5577',700,undefined,'center')
 })
 tile('rollup',300,720,(a,w,h)=>{
  rect(a,'#ecebe7',0,0,w,h);rect(a,'#c5202c',0,0,w,430);a.fillStyle='#c5202c';a.beginPath();a.ellipse(w/2,430,w/2,92,0,0,tau);a.fill()
  type(a,'AirAsia',40,92,44,'#fff',700,118,'left','"Snell Roundhand","Brush Script MT",cursive');emblem(a,214,78,32)
  type(a,'ASEAN TRAIL',w/2,178,37,'#fff',700,244,'center');type(a,'CHALLENGE',w/2,216,37,'#fff',700,226,'center');type(a,'アセアントレイルチャレンジ',w/2,248,17,'#fff',500,214,'center');code(a,92,268,116)
  type(a,'SCAN TO JOIN THE CHALLENGE',w/2,410,14.5,'#fff',700,244,'center');type(a,'& WIN EXCLUSIVE PRIZES',w/2,428,14.5,'#fff',700,200,'center');type(a,'参加するには、QRコードをスキャン',w/2,458,13.5,'#fff',500,234,'center');type(a,'して、限定景品をゲット！',w/2,476,13.5,'#fff',500,undefined,'center')
  a.lineWidth=11;for(const [c,x,y,b] of [['#d6452f',44,570,-.4],['#e8b52f',44,612,.4],['#2458a6',78,612,3.5]]){a.strokeStyle=c;a.beginPath();a.arc(x+18,y+10,22,b,b+2.4);a.stroke()}
  type(a,'ASEAN PAVILION',118,592,20,'#2a4a8d',700,150);type(a,'BUILDING BRIDGES',118,614,18,'#3a66ad',400,150);round(a,'#46a6d8',118,624,150,19,9);type(a,'EXPO 2025 OSAKA',193,638,13,'#fff',600,undefined,'center')
 })
 // 会場共通の案内札。
 for(const [n,t,e] of [['in','入口','ENTRANCE'],['reserve','予約なしで',''],['out','出口専用','EXIT ONLY']])tile(n,220,168,(a,w,h)=>{rect(a,'#f0f0ec',0,0,w,h);disc(a,'#285a9e',-14,54,42);disc(a,'#285a9e',w+16,18,32);disc(a,'#c3324c',w,h,42);type(a,t,w/2,82,n==='in'?36:27,'#2c2d30',700,150,'center');if(e)type(a,e,w/2,110,18,'#2c2d30',500,120,'center');else{type(a,'ご入場いただけます。',w/2,102,13,'#2c2d30',500,150,'center');type(a,'You may enter without any',w/2,124,14.5,'#2b6c9c',600,170,'center');type(a,'reservations.',w/2,141,14.5,'#2b6c9c',600,undefined,'center')}})
 // 青から黄へ変わる無地の面と、東南アジア共同体の壁の続き。
 tile('fade',40,300,(a,w,h)=>shade(a,h,[[0,'#2f7fc4'],[.35,'#4aa0b4'],[.62,'#a8b45a'],[1,'#d6b53e']],w))
 tile('fadeBlue',40,300,(a,w,h)=>shade(a,h,[[0,'#1b2f9e'],[.45,'#1f55b8'],[.75,'#1c86c9'],[1,'#18a3cf']],w))
 tile('fadeOrange',40,300,(a,w,h)=>shade(a,h,[[0,'#d2574c'],[.5,'#cf6244'],[1,'#d9773f']],w))
 tile('fire',170,56,(a,w,h)=>{rect(a,'#9c2534',0,0,w,h);type(a,'火災受信所',w/2,38,28,'#f2dfe0',700,150,'center')})
 tile('aed',120,96,(a,w,h)=>{rect(a,'#c93639',0,0,w,h);rect(a,'#f2f2ee',6,6,w-12,48);type(a,'AED',w/2,44,34,'#c93639',700,undefined,'center');unread(a,14,64,92,2,13,'rgba(255,240,240,.8)',.5,5)})
 tile('desk',300,220,(a,w,h)=>{rect(a,'#1f3fa6',0,0,w,h);for(let i=0;i<4;i++){a.save();a.translate(40+i*30,48);for(let j=0;j<5;j++){a.rotate(tau/5);a.fillStyle='#e8c93a';a.beginPath();a.ellipse(0,-7,3.4,6,0,0,tau);a.fill()}a.restore()}type(a,'Association of',34,110,28,'#fff',700,246);type(a,'Southeast Asian Nations',34,140,28,'#fff',700,246);type(a,'東南アジア諸国連合',34,176,28,'#e8c93a',700,246);type(a,'www.asean.org',34,204,17,'#dfe6fa',500)})
 tile('crate',150,150,(a,w,h)=>{rect(a,'#d9efe6',0,0,w,h);type(a,'TARGET 10',w/2,46,24,'#2f8f7c',700,124,'center');unread(a,22,62,106,6,12,'rgba(60,130,114,.6)',.4,3)})
 tile('kunming',150,150,(a,w,h)=>{const c=['#d9733b','#2e9a86','#e6b93d','#8bbf4a','#c94d46','#efe8da'],r=random(8);rect(a,'#efe8da',0,0,w,h);for(let i=0;i<22;i++){const x=r()*w,y=r()*h;poly(a,c[i%6],[[x-24,y-10],[x+4,y-22],[x+24,y+4],[x-2,y+22]])}rect(a,'#efe8da',10,8,130,42);type(a,'Kunming-Montreal',w/2,28,14,'#3b4a48',700,122,'center');type(a,'GLOBAL BIODIVERSITY FRAMEWORK',w/2,43,9,'#3b4a48',600,122,'center')})
}
// 粗い大陸の輪郭。展示で見える白い地図の形。経度と緯度。
export const lands={
 eurasia:[[-9,37],[-9,43],[-2,43],[-1,47],[-4,48],[2,51],[8,54],[9,57],[11,54],[20,55],[24,59],[30,60],[23,60],[25,65],[18,61],[16,56],[12,56],[6,58],[5,62],[15,69],[28,71],[41,67],[35,64],[44,68],[60,69],[68,73],[80,73],[105,78],[130,72],[160,70],[180,69],[190,66],[180,63],[164,60],[162,56],[157,51],[156,58],[142,59],[136,55],[141,52],[140,48],[131,43],[127,40],[129,36],[126,34],[125,39],[121,40],[118,38],[122,37],[119,35],[122,31],[118,24],[108,21],[106,18],[109,13],[105,9],[100,13],[103,4],[104,1],[101,3],[98,9],[98,16],[94,17],[90,22],[86,20],[80,15],[80,10],[77,8],[73,17],[72,21],[67,25],[57,26],[50,30],[51,25],[56,24],[59,22],[55,17],[44,13],[39,21],[35,28],[35,32],[36,36],[27,37],[26,40],[30,41],[41,42],[38,45],[34,45],[30,46],[28,43],[23,40],[23,37],[19,42],[13,46],[18,40],[16,38],[12,42],[8,44],[3,43],[0,39],[-5,36]],
 africa:[[-6,35],[10,37],[11,33],[20,31],[32,31],[37,21],[43,12],[51,12],[42,-2],[40,-15],[35,-20],[33,-27],[27,-34],[18,-34],[12,-17],[13,-6],[9,4],[-5,5],[-13,9],[-17,15],[-16,22],[-10,30]],
 australia:[[114,-22],[114,-34],[118,-35],[131,-31],[138,-35],[146,-39],[150,-37],[153,-28],[146,-19],[142,-11],[140,-17],[136,-12],[130,-12],[122,-18]],
 north:[[192,66],[204,71],[232,70],[250,68],[265,72],[278,70],[266,60],[268,57],[280,52],[282,60],[295,59],[304,52],[294,50],[300,46],[290,43],[285,38],[279,31],[280,25],[276,30],[265,29],[263,22],[270,21],[273,16],[280,9],[275,11],[265,16],[255,20],[250,24],[246,31],[243,33],[236,40],[236,48],[225,58],[210,60],[200,55],[202,59],[195,62]],
 south:[[280,9],[288,12],[300,9],[310,0],[325,-7],[321,-15],[312,-27],[302,-38],[295,-42],[291,-52],[286,-50],[289,-30],[290,-18],[279,-6],[282,2]],
 greenland:[[305,60],[315,60],[338,70],[338,80],[300,82],[290,77]],
 sumatra:[[95,5],[106,-6],[101,-2]],borneo:[[109,1],[117,7],[118,1],[115,-4],[110,-3]],java:[[105,-6],[114,-7],[114,-9],[106,-8]],sulawesi:[[119,1],[125,1],[121,-1],[123,-5],[120,-5]],
 guinea:[[131,-1],[141,-3],[150,-10],[140,-8],[133,-4]],luzon:[[120,18],[122,18],[124,12],[126,7],[122,7],[121,13]],zealand:[[173,-35],[178,-38],[174,-42],[168,-47],[167,-45],[172,-41]],britain:[[-5,50],[1,52],[-2,56],[-3,58],[-6,57],[-4,54]],iceland:[[-23,64],[-14,65],[-18,66]]
}
// 実写で青く塗り分けられていた地域。
export const parties={
 europe:[[-9,37],[-9,43],[-2,43],[-1,47],[2,51],[8,54],[20,55],[24,59],[28,57],[24,50],[28,46],[28,43],[23,40],[23,37],[19,42],[13,46],[8,44],[3,43],[0,39],[-5,36]],
 kazakhstan:[[47,48],[52,51],[62,54],[77,54],[87,49],[80,43],[68,41],[56,45]],
 japan:[[130,31],[136,34],[140,35],[142,40],[145,43],[141,45],[140,41],[137,37],[131,34]],
 usa:[[236,48],[265,49],[276,46],[290,45],[290,43],[285,38],[279,31],[280,25],[276,30],[263,26],[254,31],[243,33],[236,40]],
 alaska:[[192,66],[204,71],[219,70],[219,60],[210,60],[200,55],[202,59],[195,62]]
}
export const mapPoint=([lon,lat])=>[(lon+20)/360,(Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))+1.15)/3.95]
function worldMap(a,x,y,w,h,c){for(const p of Object.values(lands))poly(a,c,p.map(q=>{const [u,v]=mapPoint(q);return [x+u*w,y+h-v*h]}))}

function glowTiles(tile){
 // 万博博物館の表示帯。白地に四色の点と「未来の目的地」、下の黒帯に DESTINATION FUTURE。
 const strip=(a,w,h,text,size,x,step)=>{
  rect(a,'#eceaf2',0,0,w,h);rect(a,'#19191d',0,h*.72,w,h*.28)
  for(let u=x;u<w+step;u+=step){['#2f9ee6','#54c02c','#e7d529','#dd2f86'].forEach((c,i)=>disc(a,c,u+i*26,h*.12,10));type(a,'未来の目的地',u+118,h*.17,28,'#2a2a30',700,170)}
  type(a,text,w*.5,h*.62,size,'#26262b',700,w*.93,'center')
  for(let u=x+80;u<w+step;u+=step)type(a,'DESTINATION FUTURE',u,h*.915,36,'#f1f1f3',700,330)
 }
 tile('wemLong',2040,264,(a,w,h)=>strip(a,w,h,'WORLD EXPO MUSEUM',132,120,620))
 tile('wemShort',860,264,(a,w,h)=>strip(a,w,h,'万博博物館',116,30,560))
 // 奥で折れ合うASEANの吊り看板。広場側は英語、奥側は日本語。
 const blue=(a,w,h)=>{shade(a,h,[[0,'#dff2fb'],[.7,'#bfe6f7'],[1,'#46b5e4']],w);a.lineWidth=20;a.strokeStyle='#efc93c';a.beginPath();a.arc(46,-20,96,.2,1.5);a.stroke();a.strokeStyle='#d7543a';a.beginPath();a.arc(16,-34,86,.2,1.5);a.stroke()}
 tile('signAsean',960,230,(a,w,h)=>{blue(a,w,h);emblem(a,196,116,82);type(a,'asean',306,164,164,'#2a63b2',700,430)})
 tile('signAseanJ',960,230,(a,w,h)=>{blue(a,w,h);emblem(a,196,116,82);type(a,'アセアン',316,158,132,'#2a63b2',700,500)})
 for(const [n,t] of [['signOne',['vision','identity','community']],['signOneJ',['ビジョン','身元','コミュニティ']]])tile(n,960,230,(a,w,h)=>{shade(a,h,[[0,'#fbfbe9'],[.62,'#f5f2b4'],[1,'#e8d92f']],w);emblem(a,128,130,62);type(a,'one',206,186,176,'#2f7fc4',700,330);t.forEach((s,i)=>type(a,s,566,66+i*62,56,'#2f86c8',600,330,'left',humane))})
 tile('signSea',900,200,(a,w,h)=>{const g=a.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c22a35');g.addColorStop(1,'#d95a3e');a.fillStyle=g;a.fillRect(0,0,w,h);type(a,'東南アジア諸国連合',w/2,134,90,'#f7ece8',700,810,'center')})
 tile('signIsa',760,200,(a,w,h)=>{shade(a,h,[[0,'#f7f5f0'],[.62,'#f5f0e4'],[.8,'#f3cf46'],[1,'#e88f2c']],w);isa(a,196,130,112,'#c9465c','#a8555f')})
 // ITERの半円の印と、映写幕の星雲・太陽。夜の動画0:23〜0:27。黒は透ける。
 const cosmos=(a,w,h,seed)=>{
  const g=a.createRadialGradient(w*.6,h*.5,10,w*.6,h*.5,w*.7);g.addColorStop(0,'#123a63');g.addColorStop(1,'#0a0f22');a.fillStyle=g;a.fillRect(0,0,w,h)
  const r=random(seed)
  for(let i=0;i<26;i++){let x=r()*w,y=r()*h,q=r()*tau;const p=[[x,y]];for(let j=0;j<9;j++){q+=(r()-.5)*1.5;x+=Math.cos(q)*w*.024;y+=Math.sin(q)*w*.024;p.push([x,y]);if(r()>.7)disc(a,'#ffe9c8',x,y,2+r()*3)}stroke(a,i%3?'rgba(214,150,104,.55)':'rgba(146,196,226,.6)',2.2,p)}
  for(let i=0;i<220;i++)disc(a,'#dfe9f2',r()*w,r()*h,.7+r()*1.2)
 }
 tile('veilLogo',520,440,(a,w,h)=>{cosmos(a,w,h,12);a.fillStyle='#f4f6f4';a.beginPath();a.arc(250,250,112,Math.PI,tau);a.closePath();a.fill();type(a,'iter',282,250,94,'#0d2233',700,108);rect(a,'#0d2233',100,250,320,4);type(a,'china eu india japan korea russia usa',250,276,19,'#eef2f0',600,310,'center')})
 tile('veilSun',1160,366,(a,w,h)=>{
  cosmos(a,w,h,31);const g=a.createRadialGradient(790,176,12,790,176,150);for(const [t,c] of [[0,'#ffb04a'],[.5,'#e8622a'],[.92,'#a5321a'],[1,'#421410']])g.addColorStop(t,c);disc(a,g,790,176,150)
  const r=random(17);a.globalAlpha=.4;for(let i=0;i<70;i++){const q=r()*tau,s=r()*132;disc(a,i%2?'#ffd277':'#8c2814',790+Math.cos(q)*s,176+Math.sin(q)*s,4+r()*12)}a.globalAlpha=1
  const e=a.createRadialGradient(270,190,20,270,190,130);e.addColorStop(0,'#ff8b52');e.addColorStop(1,'#321018');disc(a,e,270,190,96)
 })
 // 博物館の大画面。夜の動画0:36〜0:39で読めた項目だけを文字にする。
 tile('timeline',1180,500,(a,w,h)=>{
  rect(a,'#141519',0,0,w,h);wem(a,54,50,24,'#3f78c8');['WORLD EXPO','MUSEUM','万博博物館'].forEach((t,i)=>type(a,t,88,42+i*15,14,'#3f78c8',600))
  ;[['TECHNOLOGY',330],['Expo',480],['SDGs',700],['GEOGRAPHIC',850]].forEach(([t,x])=>{disc(a,'#6b8fd8',x-12,54,3);type(a,t,x,60,17,'#a7b8dc',500)});type(a,'1949 Port-au-Prince',480,78,14,'#a7b8dc',500)
  type(a,'The Luminous Water Show of the 1949 Haiti Expo',66,146,15,'#a9c23a',600,330);round(a,'#b9b5cc',66,160,170,94,8);rect(a,'#3a3540',76,168,150,78);const r=random(6);for(let i=0;i<9;i++)stroke(a,'#a89fae',2.4,[[151,244],[90+i*15,176+Math.abs(i-4)*9]]);unread(a,250,166,130,8,10,'rgba(150,160,130,.35)',.35,4)
  stroke(a,'#a9c23a',3,[[70,284],[420,284]]);['#dd2f86','#dd2f86','#a9c23a','#e06a2e','#3f9ed8'].forEach((c,i)=>disc(a,c,92+i*22,284,6));type(a,'1949 Port-au-Prince',300,276,17,'#c4d93e',700,128)
  round(a,'#d6246a',66,304,170,64,6);type(a,'Tree of Life, a captivating attraction',226,322,10.5,'#fff',500,150,'right');type(a,'featuring nightly light and sound shows',226,336,10.5,'#fff',500,150,'right');type(a,'World Expo 2015 Milano',226,350,10.5,'#fff',500,undefined,'right');type(a,'Humanities',226,364,10.5,'#fff',600,undefined,'right')
  rect(a,'#1f3f86',80,372,84,48);rect(a,'#b8322e',118,384,8,36);disc(a,'#c94a3c',122,388,13)
  for(let i=0;i<4;i++){stroke(a,'#a9c23a',2,[[104+i*24,420],[92+i*26,462]]);a.strokeStyle='#4aa6e2';a.lineWidth=4;a.beginPath();a.arc(90+i*26,470,7,0,tau);a.stroke();unread(a,80+i*26,484,20,1,8,'#4aa6e2',.6,i+1)}
  round(a,'#93b82c',300,392,136,58,6);type(a,'Technology',310,410,12,'#23300a',700);unread(a,310,418,116,3,10,'rgba(35,48,10,.7)',.4,5);type(a,'EXPO',244,392,11,'#a9c23a',600);type(a,'Water Show',236,412,11,'#a9c23a',600,60)
  const c=['#dd2f86','#e23b34','#ee8b2c','#e7d529','#54c02c','#22a3a0','#2f9ee6','#6a4bd0']
  a.strokeStyle='#4f78d8';a.lineWidth=4;a.beginPath();a.ellipse(690,262,42,58,0,0,tau);a.stroke();disc(a,'#4f78d8',690,262,4);for(let i=0;i<46;i++){const q=i*tau/46,s=1.42+.5*r();disc(a,c[i%8],690+Math.cos(q)*56*s,262+Math.sin(q)*74*s,4+r()*8)}
  type(a,'ARCHITECTURE',900,330,15,'#dd2f86',700);round(a,'#aab0c8',880,222,104,68,6);stroke(a,'#5e8fc4',4,[[896,268],[934,238],[966,266]]);for(let i=0;i<5;i++)stroke(a,'#8a2447',2,[[900,350+i*20],[1010+i*14,350+i*20]]);round(a,'#7e8296',1070,238,58,40,5)
 })
 tile('museumMap',500,300,(a,w,h)=>{
  shade(a,h,[[0,'#cfdcf0'],[1,'#e8edf5']],w);a.strokeStyle='#5cc0e4';a.lineWidth=20;a.beginPath();a.moveTo(0,70);a.quadraticCurveTo(120,60,190,112);a.quadraticCurveTo(300,160,500,96);a.stroke();a.lineWidth=11;a.beginPath();a.moveTo(330,300);a.quadraticCurveTo(400,190,500,210);a.stroke()
  stroke(a,'#3d9e58',3,[[60,60],[150,56],[210,96],[250,160],[330,210],[352,232]]);for(const [x,y,c] of [[96,58,'#cf5b44'],[176,62,'#e8a13e'],[206,122,'#d2473f'],[268,78,'#59697e'],[322,72,'#59697e'],[176,166,'#c7483f'],[120,132,'#e8a13e']]){rect(a,c,x-13,y-12,26,18);poly(a,c,[[x-16,y-12],[x+16,y-12],[x,y-27]])}
  unread(a,28,222,180,5,13,'rgba(70,82,98,.5)',.36,3);unread(a,232,235,120,4,13,'rgba(70,82,98,.5)',.36,4)
 })
 // 持続可能な開発の軌道。年と題は会期の来場者の写真で読めた。年ごとの説明文は長いので空けている。絵は大まかな形だけ。
 tile('museumBlack',900,580,(a,w,h)=>{
  rect(a,'#15131f',0,0,w,h);for(let i=0;i<30;i++)rect(a,'#c9c6da',10+i*30,262,18,4)
  const bone='#e6e3f0',pic=(x,y,p,q,c)=>round(a,c,x-p/2,y,p,q,6)
  ;[[34,'1972',1],[82,'1974',0],[140,'1987',1],[186,'1992',0],[216,'1994',0],[286,'2000',1],[362,'2002',1],[402,'2005',0],[486,'2010',1],[536,'2012',0],[616,'2015',1],[716,'2020',0],[850,'2025',1]].forEach(([x,t,up])=>{
   const far=t==='1992'||t==='1974',y=up?(t==='2000'||t==='1972'?222:t==='2025'||t==='2015'?186:200):far?352:300
   stroke(a,bone,1.6,[[x,y],[x,264]]);disc(a,bone,x,264,7);disc(a,'#15131f',x,264,5);rect(a,'#15131f',x-23,y-12,46,24);a.strokeStyle=bone;a.lineWidth=1.4;a.strokeRect(x-23,y-12,46,24);type(a,t,x,y+6,17,bone,700,40,'center')
  })
  type(a,'21世紀最初の万博',250,178,10,bone,600);type(a,'THE FIRST WORLD EXPO OF',250,191,7,bone,600);type(a,'THE 21ST CENTURY',250,200,7,bone,600)
  pic(82,182,62,54,'#5d7fa6');pic(196,170,52,64,'#a55a5c');pic(34,298,54,38,'#4c5470');pic(140,284,38,66,'#dfe3ee');rect(a,'#2f55a8',126,308,28,26);pic(286,296,66,56,'#5f8fbf');pic(402,188,62,56,'#8b98bb');pic(536,100,100,66,'#c9752f');pic(716,150,110,66,'#4f7fc0');pic(806,352,170,92,'#6f9fc0');disc(a,'#4d7f5a',800,398,30);a.strokeStyle='#d8c59c';a.lineWidth=4;a.beginPath();a.arc(800,398,33,0,tau);a.stroke();disc(a,'#4f8fd6',370,396,22)
  type(a,'持続可能な開発の軌道',872,506,31,'#f4f2fa',800,330,'right');type(a,'SUSTAINABLE DEVELOPMENT TRACK',872,534,19,'#f4f2fa',700,330,'right')
 })
 // 丸い画面の壁。実写で輪郭を確認できた図だけを面ごとに描く。
 const crt=(n,sky,ground,draw)=>tile(n,206,164,(a,w,h)=>{shade(a,h,[[0,sky],[1,ground]],w);draw(a,w,h)})
 crt('crtArch','#8a6f86','#6d5164',(a,w,h)=>{for(let i=0;i<3;i++){const x=34+i*56;a.fillStyle='#3b2f3f';a.beginPath();a.moveTo(x,h);a.lineTo(x,66);a.quadraticCurveTo(x+2,28,x+24,12);a.quadraticCurveTo(x+46,28,x+48,66);a.lineTo(x+48,h);a.closePath();a.fill()}rect(a,'#4b3a49',0,138,w,26)})
 crt('crtSail','#4f64c8','#b8c0e6',(a,w,h)=>{poly(a,'#f3f2ee',[[18,132],[64,34],[110,18],[150,60],[196,120],[196,134]]);stroke(a,'#aaaabb',3,[[64,34],[90,134]]);rect(a,'#d7c23c',0,134,w,30);for(let i=0;i<22;i++)disc(a,'#3d4152',8+i*9,138+i%3*5,4)})
 crt('crtTower','#8ea5c8','#4d5f82',(a,w,h)=>{poly(a,'#e4e9f2',[[88,116],[96,116],[92,8]]);disc(a,'#e4e9f2',128,98,25);rect(a,'#2c3a55',0,120,w,44);type(a,'NEW YORK',26,24,15,'#fff',700);type(a,'ニューヨーク',26,41,13,'#fff',600)})
 crt('crtEiffel','#a8bfa0','#5f8a45',(a,w,h)=>{for(let i=0;i<6;i++)rect(a,'#7d9b7a',18+i*30,104+i%2*14,22,9);poly(a,'#38452f',[[120,112],[146,112],[136,60],[133,16],[130,60]]);rect(a,'#5f8a45',128,96,10,16)})
 crt('crtRail','#7fb0dc','#5a7f58',(a,w,h)=>{stroke(a,'#dfe3e6',9,[[0,132],[90,104],[206,58]]);poly(a,'#eef0f2',[[40,104],[150,64],[156,82],[48,124]]);poly(a,'#c4323c',[[44,112],[152,72],[154,78],[46,119]]);type(a,'1988 BRISBANE',22,24,14,'#fff',700,120);type(a,'ブリスベン',22,41,13,'#fff',600)})
 crt('crtTrain','#6fa3d6','#4c7d55',(a,w,h)=>{disc(a,'#3f7a49',40,70,34);disc(a,'#4a8a50',170,66,30);rect(a,'#eceff2',18,96,170,34);rect(a,'#c2333f',18,104,58,18);rect(a,'#2f55a3',80,104,50,18);for(let i=0;i<7;i++)rect(a,'#33425c',26+i*23,101,14,11);type(a,'OSAKA',24,24,15,'#fff',700);type(a,'大阪',24,42,13,'#fff',600)})
 crt('crtLife','#d9a36a','#6a5a86',(a,w,h)=>{stroke(a,'#6b4a33',9,[[103,164],[103,90]]);for(let i=0;i<13;i++){const q=Math.PI+i*Math.PI/12;stroke(a,'#a8743e',4,[[103,96],[103+Math.cos(q)*62,84+Math.sin(q)*54]])}})
 crt('crtLake','#7fa9cc','#5b83a8',(a,w,h)=>{stroke(a,'#4a5a62',5,[[136,96],[136,60]]);disc(a,'#7a4650',136,50,22);disc(a,'#3f5b46',34,82,24);rect(a,'#89a9c4',0,98,w,66);a.globalAlpha=.5;disc(a,'#5a4a5c',136,136,20);a.globalAlpha=1})
 crt('crtHall','#c4c2c0','#8b8987',(a,w,h)=>{for(let i=0;i<9;i++)stroke(a,'#6f6d6c',3,[[103,28],[i*26,150]]);for(let i=0;i<5;i++){a.strokeStyle='#6f6d6c';a.lineWidth=3;a.beginPath();a.ellipse(103,150,24+i*22,26+i*24,0,Math.PI,tau);a.stroke()}for(let i=0;i<18;i++)disc(a,'#4a4847',8+i*11,150+i%3*4,4)})
 crt('crtCrowd','#b9a6b2','#5b4b58',(a,w,h)=>{const r=random(11);for(let i=0;i<120;i++){const y=60+r()*104;disc(a,['#4b3d49','#d8cdd3','#8d7886'][i%3],r()*w,y,3+y*.03)}rect(a,'#7e6a78',0,40,w,14)})
 // 各機関の画面。
 tile('gong',400,226,(a,w,h)=>{shade(a,h,[[0,'#7f8ea6'],[1,'#262833']],w);for(let i=0;i<7;i++){const x=30+i*44,y=78+i*15,s=13+i*4.5;a.fillStyle='#8f7434';a.beginPath();a.ellipse(x,y+s*.7,s*1.2,s*.8,0,0,tau);a.fill();a.fillStyle='#c4a553';a.beginPath();a.ellipse(x,y,s*1.15,s*.5,0,0,tau);a.fill();disc(a,'#dcc377',x,y-s*.4,s*.4)}stroke(a,'#c9a467',15,[[120,86],[258,70]]);stroke(a,'#c08a66',30,[[258,70],[400,24]]);poly(a,'#26418f',[[400,150],[400,226],[320,226]]);poly(a,'#d7d034',[[300,226],[340,226],[326,184]])})
 tile('aseanFilm',400,226,(a,w,h)=>{shade(a,h,[[0,'#2f3452'],[1,'#7e6a2c']],w);emblem(a,250,74,29,false);['one vision','one identity','one community'].forEach((t,i)=>type(a,t,250,126+i*17,15,'#dfe4ef',500,undefined,'center'));stroke(a,'#aab0bf',1.4,[[130,176],[372,176]]);type(a,'www.asean.org',112,196,11,'#dfe4ef',500);type(a,'ASEAN',222,196,11,'#dfe4ef');type(a,'@ASEAN',296,196,11,'#dfe4ef')})
 tile('greenFilm',400,226,(a,w,h)=>{shade(a,h,[[0,'#7fa9cf'],[.35,'#a9c2d3'],[.45,'#3e6d4a'],[1,'#285a2c']],w);poly(a,'#4d7690',[[0,96],[90,50],[170,88],[262,42],[400,94],[400,112],[0,112]]);const r=random(3);a.globalAlpha=.6;for(let i=0;i<90;i++)disc(a,['#2f6a34','#3c7f3c','#20502a'][i%3],r()*w,112+r()*114,8+r()*13);a.globalAlpha=1})
 tile('istcFilm',400,226,(a,w,h)=>{shade(a,h,[[0,'#143a5e'],[1,'#0a1d33']],w);const g=a.createRadialGradient(230,116,8,230,116,86);g.addColorStop(0,'#7fd2ee');g.addColorStop(1,'#123a5a');disc(a,g,230,116,78);type(a,'ISTC ESTABLISHED IN',24,60,14,'#e3f2fa',600,130);type(a,'1992',24,98,42,'#f3fbff',700)})
 // 発電量の画面。会期の来場者の写真で読めた。数字は写真の時の値。
 tile('isaFilm',400,226,(a,w,h)=>{
  for(const [x,bw,c,ink2,ja,en,n] of [[0,186,'#e3a02f','#e08a3c','ソーラーパネルの発電量','POWER GENERATION BY SOLAR PANEL','250 W'],[186,214,'#1f4fd0','#2446a8','エアロバイクの発電量','POWER GENERATION BY EXERCISE BIKE','187.2 W']]){
   rect(a,c,x,0,bw,h);round(a,'#eef1f4',x+9,9,bw-18,h-18,6);type(a,ja,x+bw/2,40,15.5,ink2,700,bw-34,'center');rect(a,ink2,x+18,48,bw-36,1.4);type(a,en,x+bw/2,60,8.6,ink2,600,bw-34,'center');type(a,n,x+bw/2,200,32,ink2,700,bw-40,'center')
   a.strokeStyle=ink2;a.lineWidth=1.6
   if(!x){a.beginPath();a.arc(72,104,12,0,tau);a.stroke();for(let i=0;i<8;i++){const q=i*tau/8;stroke(a,ink2,1.6,[[72+16*Math.cos(q),104+16*Math.sin(q)],[72+22*Math.cos(q),104+22*Math.sin(q)]])}a.strokeRect(88,108,46,32);for(const t of [1,2,3])stroke(a,ink2,1.2,[[88+t*11.5,108],[88+t*11.5,140]]);for(const t of [1,2])stroke(a,ink2,1.2,[[88,108+t*10.6],[134,108+t*10.6]])}
   else{for(const q of [264,310]){a.beginPath();a.arc(q,136,14,0,tau);a.stroke()}stroke(a,ink2,1.8,[[264,136],[310,136],[302,114]]);stroke(a,ink2,1.8,[[264,136],[272,106],[282,104]]);stroke(a,ink2,1.8,[[296,113],[308,113]]);stroke(a,ink2,1.8,[[322,84],[312,102],[321,101],[314,116]])}
  }
 })
 tile('exitLamp',150,76,(a,w,h)=>{rect(a,'#eaf5ee',0,0,w,h);rect(a,'#2aa36b',56,8,60,60);disc(a,'#fff',88,20,6);stroke(a,'#fff',7,[[88,28],[82,44],[92,54],[88,66]]);stroke(a,'#fff',6,[[82,44],[72,60]]);stroke(a,'#fff',5,[[74,38],[86,32],[100,38]])})
 // 照らされた紋章。輪の背後から光が回る。
 tile('emblemLit',360,360,(a,w,h)=>{disc(a,'#5b604f',180,180,176);rect(a,'#5b604f',0,0,w,h);disc(a,'#b52c2b',180,180,168);a.strokeStyle='#d8b435';a.lineWidth=12;for(let i=0;i<10;i++){const t=(i-4.5)/4.5;a.beginPath();a.moveTo(180+t*92,86);a.quadraticCurveTo(180+t*33,180,180+t*92,274);a.stroke()}type(a,'asean',180,320,44,'#31406f',700,undefined,'center')})
}
