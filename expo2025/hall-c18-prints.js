// C18 の文字と線画。壁と台の実文は ATELIER BRÜCKNER / TMS の竣工写真と来場者写真から読めた文だけを組む。
// 円筒と壁の裂け目は、上映の題材（根・霊廟の尖頭アーチ・山と湖）による独自の静止画。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
const TAU=Math.PI*2
export const ink={
 logo:[0,0,700,500],garden:[700,0,90,330],soil:[800,0,420,330],education:[1230,0,400,330],innovation:[1640,0,408,330],
 sustainability:[800,340,520,330],name:[0,510,780,330],tag:[1330,340,700,420],
 city:[0,1024,512,512],rail:[512,1024,512,512],house:[1024,1024,512,512],research:[1536,1024,512,512],
 newcity:[0,850,300,60],infra:[320,850,400,34],venice:[740,850,440,110],
 craft:[0,1536,512,512],blossom:[512,1536,512,512],plain:[1024,1536,512,512],cubes:[1536,1536,512,512]
}
export const films={crack:[0,0,2048,160],train:[0,170,640,340],gears:[650,170,340,340],turbine:[1000,170,340,340],pyramid:[1350,170,340,340],monitor:[1700,170,340,340]}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const face='"Avenir Next","Montserrat","Hiragino Sans","Noto Sans JP",sans-serif'
function sheet(w,h,scale,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w*scale;canvas.height=h*scale
 const g=pen(canvas.getContext('2d'),letters)
 g.scale(scale,scale);paint(g)
 return canvas
}
export const inkSheet=scale=>sheet(2048,2048,scale,g=>{
 g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.fillStyle=g.strokeStyle='#fff'
 const text=(s,x,y,size,weight=500,width)=>{
  g.font=weight+' '+size+'px '+face
  const w=g.measureText(s).width||1
  g.save();g.translate(x,y);if(width)g.scale(width/w,1);g.fillText(s,0,0);g.restore()
 }
 const stack=([x,y],lines,size,pitch,widths)=>lines.forEach((s,i)=>text(s,x+12,y+size*.92+i*pitch,i===2?size*.86:size,i?500:700,widths?.[i]))
 // 字幅は入口の立体文字の比率。行送りは大文字高の1.71倍。
 const [lx,ly]=ink.logo
 ;[['UZBEKISTAN',455],['PAVILION',340],['ウズベキスタン館',412],['THE GARDEN OF',614],['KNOWLEDGE',487]].forEach(([s,w],i)=>text(s,lx+14,ly+80+i*94,i===2?52:78,i===2?600:500,w))
 ;[...'知の庭'].forEach((s,i)=>text(s,ink.garden[0]+20,60+i*74,48,600))
 stack(ink.soil,['THE SOIL','TUPROQ','土壌'],82,98)
 stack(ink.education,['EDUCATION',"TA'LIM",'教育'],68,92,[374,196])
 stack(ink.innovation,['INNOVATION','INNOVATSIYA','イノベーション'],58,92)
 stack(ink.sustainability,['SUSTAINABILITY','BARQARORLIK','持続可能性'],62,92)
 text('UZBEKISTAN',14,650,128,500,740);text('ウズベキスタン',14,800,104,700,640)
 {
  const [x,y]=ink.tag
  ;['Discover the story behind the','different trees! Scan the small tags','to explore the unique wood','origins from islands across Japan.'].forEach((s,i)=>text(s,x+18,y+50+i*42,31,600))
  ;['さまざまな木の物語を発見しよう！','小さなタグをスキャンして、日本各地の島々から','集まった木のユニークな起源を探索しよう。'].forEach((s,i)=>text(s,x+18,y+242+i*42,25,600))
  petals(g,x+632,y+72,48)
 }
 const line=(p,w=2,dash)=>{g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.setLineDash([])}
 // 展示台の題。線画の上に乗る所は、写真のとおり字の周りを空ける。
 const cap=(x,y,w,en,jp,size=17)=>{g.fillStyle='#000';g.fillRect(x-6,y-size-1,w+12,size*2.5);g.fillStyle='#fff';text(en,x,y,size,700,w);text(jp,x,y+size*1.3,size*.88,600)}
 // 円盤の手前側に沿い、台の正面から読める向きの字。
 const under=(s,x,y,r,from,size,w=700)=>{g.save();g.font=w+' '+size+'px '+face;let a=from;for(const c of s){const m=(g.measureText(c).width||size*.6)/r;g.save();g.translate(x+r*Math.cos(a-m/2),y+r*Math.sin(a-m/2));g.rotate(a-m/2-Math.PI/2);g.fillText(c,-m*r/2,0);g.restore();a-=m}g.restore()}
 {const [x,y]=ink.newcity;text('NEW TASHKENT CITY',x+4,y+22,22,700,250);text('ニュー・タシケント・シティ',x+4,y+48,19,600)}
 text('IMPROVED INFRASTRUCTURE　質の高いインフラ',ink.infra[0]+4,ink.infra[1]+22,17,700,360)
 {const [x,y]=ink.venice;['Italy, Venice – Giardini, Arsenale','Every year since 2021 at the Venice Biennale','イタリア、ヴェネツィア – ジャルディーニ、アルセナーレ','2021年以降、毎年ヴェネツィア・ビエンナーレにて'].forEach((s,i)=>text(s,x+4,y+20+i*25,i<2?19:16,600))}
 const table=(name,draw)=>{
  const [x,y]=ink[name];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,512,512);g.clip()
  g.lineWidth=2;g.strokeRect(13,13,486,486);draw?.();g.restore()
 }
 const rnd=random(71)
 function branch(x,y,a,l,n,w=2){
  // 台の光る枝。先端の小さな点まで同じ線幅の折線にする。
  let p=[[x,y]]
  for(let i=0;i<3;i++){a+=(rnd()-.5)*1.1;x+=Math.cos(a)*l;y+=Math.sin(a)*l;p.push([x,y])}
  line(p,w)
  if(n>0){branch(x,y,a+.6,l*.72,n-1,w*.7);branch(...p[1],a-.7,l*.62,n-1,w*.7)}
  else{g.beginPath();g.arc(x,y,w*1.5,0,TAU);g.fill()}
 }
 table('city',()=>{
  // 近接写真の道路・二重枠の街区・破線。車両や駅の立体と重なる位置に合わせる。
  for(const [x,y,w,h] of [[120,150,120,86],[276,150,104,86],[262,58,96,30],[262,96,96,30]]){g.lineWidth=1.6;g.strokeRect(x,y,w,h);g.strokeRect(x+7,y+7,w-14,h-14)}
  line([[40,300],[78,270],[78,150],[104,128],[400,128]],2.4);line([[60,330],[96,300],[96,164],[112,140],[250,140]],1.6)
  line([[30,452],[92,360],[430,360]],2.4);line([[120,398],[440,398]],1.6)
  line([[104,264],[420,264]],2,[16,12]);line([[96,380],[430,380]],2,[16,12]);line([[404,30],[404,440]],2,[12,10])
  line([[250,128],[250,250],[226,276],[226,330]],2);line([[392,170],[430,190],[470,190]],2);line([[392,318],[450,300],[490,300]],2)
  for(let i=0;i<25;i++)line([[430+(i%2)*2,30+i*17],[486,30+i*17]],.8)
  for(let i=0;i<4;i++)line([[430+i*18,30],[430+i*18,440]],.8)
  text('INCREASING NUMBER OF EV VEHICLES',100,440,17,700,270);text('電気自動車の増加',100,462,14,600)
  g.fillStyle='#000';g.fillRect(17,124,60,222);g.fillStyle='#fff'
  g.save();g.translate(62,130);g.rotate(Math.PI/2)
  text('FLOURISHING GREEN',0,0,15,700,152);text('TRANSPORTATION NETWORK',0,17,15,700,206);text('発展する環境に優しい交通網',0,34,13,600);g.restore()
  g.save();g.translate(424,170);g.rotate(Math.PI/2);text('EXPANSION OF HIGH-SPEED TRAIN',0,0,12,700,220);g.restore()
 })
 table('rail',()=>{
  text('GREEN TRANSPORT　環境への負荷が低い輸送',24,494,15,700,300)
  text('RIDING THE RAILS TO A GREEN FUTURE',44,438,17,700,300);text('環境に優しい未来へのレールに乗って',44,462,15,600)
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   // 座席の間の透かし文様。
   const x=120+i*136,y=70+j*90
   for(let k=0;k<4;k++){g.save();g.translate(x,y);g.rotate(k*Math.PI/2);g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(12,-34,46,-30,40,-6);g.bezierCurveTo(36,8,20,2,24,-8);g.stroke();g.beginPath();g.ellipse(26,0,20,9,0,0,TAU);g.stroke();g.restore()}
  }
 })
 table('house',()=>{
  text('GREEN ENERGY CONSUMPTION　グリーンエネルギー消費',24,488,16,700,330)
  for(const [x,y,a] of [[92,120,2.7],[84,214,3.3],[150,336,2.2],[392,330,.6],[404,150,-.3],[256,364,1.57]]){
   for(let k=0;k<3;k++){const r=52-k*13;g.lineWidth=2.4-k*.5;g.beginPath();for(let i=0;i<=8;i++){const b=i*TAU/8;const p=x+Math.cos(a)*r*Math.cos(b)-Math.sin(a)*r*.5*Math.sin(b),q=y+Math.sin(a)*r*Math.cos(b)+Math.cos(a)*r*.5*Math.sin(b);i?g.lineTo(p,q):g.moveTo(p,q)}g.stroke()}
   line([[256,220],[(256+x)/2,y],[x,y]],2)
  }
  g.save();g.translate(452,380);g.rotate(-Math.PI/2);g.fillStyle='#000';g.fillRect(-4,-13,128,18);g.fillStyle='#fff';text('SOLAR CELL ROOF',0,0,13,700,120);g.restore()
  for(let i=0;i<34;i++){const s=i%2?1:-1,y=30+i*13;line([[256+s*236,y],[256+s*222,y],[256+s*212,y+(rnd()-.5)*18]],1.4)}
  cap(100,420,318,"UZBEKISTAN'S FIRST NEARLY ZERO-ENERGY HOUSE",'ウズベキスタン初、ほぼゼロ・エネルギー住宅',16)
 })
 table('research',()=>{
  for(const [x,y,a] of [[256,256,0],[256,256,1.2],[256,256,2.3],[256,256,3.4],[256,256,4.4],[256,256,5.4]])branch(x,y,a,42,2,3)
  // 円盤の縁に沿う、読めた三つの名称。
  const curved=(s,x,y,r,from,size)=>{g.save();g.font='700 '+size+'px '+face;let a=from;for(const c of s){const w=(g.measureText(c).width||size*.6)/r;g.save();g.translate(x+r*Math.cos(a+w/2),y+r*Math.sin(a+w/2));g.rotate(a+w/2+Math.PI/2);g.fillText(c,-w*r/2,0);g.restore();a+=w}g.restore()}
  curved('ADVANCED SCHOOL OF ENGINEER',372,366,66,-.9,15);curved('RESEARCH CENTER',142,130,58,2.6,15);curved('FOOD SCIENCE',382,140,56,2.2,15)
  under('RESEARCH & PRODUCTION CLUSTER',230,410,66,2.75,14);under('研究・生産クラスタ',230,410,80,1.75,12,600)
  g.fillStyle='#000';g.fillRect(300,474,120,22);g.fillStyle='#fff';text('産業の発展',306,490,16,600)
 })
 table('craft',()=>{
  for(const [x,y,r] of [[150,210,96],[330,300,78],[372,130,54]])for(let k=0;k<5;k++)for(let i=0;i<14;i++){const a=i*TAU/14+k*.22,q=r*(k+1)/5;g.beginPath();g.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,r*.15,r*.07,a,0,TAU);k%2?g.fill():g.stroke()}
  // 題は会期の写真で読めた字だけ。ほかの小さい品名は写真で確定できないため描かない。
  cap(28,88,300,'TIMELESS CRAFTSMANSHIP – A LEGACY FOREVER FORTIFIED','時代を超えた職人技 – 永遠に揺らぐことのない遺産',10.5)
  cap(30,438,58,'SUZANI','スザニ',13)
  g.fillStyle='#000';g.fillRect(18,470,350,27);g.fillStyle='#fff';text('TRADITION & CRAFT AS A DRIVER　推進力となる伝統と工芸',24,488,12,700)
 })
 table('blossom',()=>{
  for(let i=0;i<13;i++)line([[190+i*24,40],[190+i*24,470]],1.2)
  for(const [x,y] of [[100,90],[100,210],[100,330],[190,150],[190,270],[190,390],[280,210]])for(let k=0;k<3;k++){g.lineWidth=2;g.beginPath();for(let i=0;i<=6;i++){const a=i*TAU/6,r=52-k*14;i?g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a)):g.moveTo(x+r*Math.cos(a),y+r*Math.sin(a))}g.stroke()}
  cap(200,440,288,'OVER 60% OF UZBEKS ARE UNDER 30 – EDUCATION IS KEY','人口の60%以上が30歳以下 – 教育が要',14)
  text('将来の可能性',60,490,16,600)
 })
 table('cubes',()=>{for(let i=0;i<9;i++)branch(256,256,i*TAU/9,34,1,2.2);cap(130,424,262,"BUILDING UZBEKISTAN'S URBAN FUTURE",'ウズベキスタンの都市の未来を築く',16);text('IMPROVED INFRASTRUCTURE　質の高いインフラ',24,490,16,700,330)})
 table('plain')
})
// 館章。上の5枚は一点から開き、横2枚、下4枚が離れる。
export const petal=[[-90,.16,1,.16],[-56,.12,1,.17],[-124,.12,1,.17],[-28,.1,.98,.17],[-152,.1,.98,.17],[6,.3,1,.2],[174,.3,1,.2],[42,.52,.98,.15],[138,.52,.98,.15],[74,.52,1,.15],[106,.52,1,.15]]
function petals(g,x,y,r){
 for(const [a,b,c,w] of petal){
  const t=a*Math.PI/180,X=Math.cos(t),Y=Math.sin(t)
  g.beginPath();g.moveTo(x+X*b*r,y+Y*b*r)
  g.lineTo(x+(X*c-Y*w)*r,y+(Y*c+X*w)*r);g.lineTo(x+(X*c+Y*w)*r,y+(Y*c-X*w)*r);g.closePath();g.fill()
 }
}
export const filmSheet=scale=>sheet(2048,512,scale,g=>{
 const rnd=random(19)
 g.fillStyle='#05070a';g.fillRect(0,0,2048,512)
 const [,,W,H]=films.crack
 for(const [a,b,c0,c1] of [[0,700,'#6b57a8','#d97a35'],[700,1250,'#2d4a76','#e58c3e'],[1250,2048,'#3f7fc4','#c9471b']]){
  const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,c0);s.addColorStop(.55,c1);s.addColorStop(1,'#3c1407');g.fillStyle=s;g.fillRect(a,0,b-a,H)
 }
 // 裂け目：アーチと円蓋、都市の線画、砂漠の稜線が連なる。
 for(let i=0;i<15;i++){const x=i*46+10;g.fillStyle=i%2?'#241a3d':'#3a2238';g.beginPath();g.moveTo(x,H);g.lineTo(x,70);g.quadraticCurveTo(x+4,34,x+18,22);g.quadraticCurveTo(x+32,34,x+36,70);g.lineTo(x+36,H);g.fill();g.strokeStyle='#ffc98b';g.lineWidth=1.6;g.stroke()}
 g.lineWidth=2;for(let i=0;i<34;i++){const x=700+i*16+rnd()*8,h=30+rnd()*70;g.fillStyle='rgba(20,18,34,.7)';g.fillRect(x,H-h,13,h);g.strokeStyle='#ffeccd';g.globalAlpha=.7;g.strokeRect(x,H-h,13,h);g.globalAlpha=1}
 for(let k=0;k<3;k++){g.fillStyle=['#a84a22','#d9601f','#f08a35'][k];g.beginPath();g.moveTo(1250,H);let y=60+k*26;for(let x=1250;x<=2048;x+=22){y+=(rnd()-.5)*20;y=Math.min(130,Math.max(34+k*22,y));g.lineTo(x,y)}g.lineTo(2048,y);g.lineTo(2048,H);g.fill()}
 const box=(name,draw)=>{const [x,y,w,h]=films[name];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()}
 box('train',(w,h)=>{
  const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#cfe0ea');s.addColorStop(.36,'#eef2ea');s.addColorStop(.38,'#8da25c');s.addColorStop(.7,'#d9b04a');s.addColorStop(1,'#8e6a24');g.fillStyle=s;g.fillRect(0,0,w,h)
  for(let i=0;i<60;i++){g.fillStyle=rnd()>.5?'#53602c':'#6f6a35';g.beginPath();g.ellipse(rnd()*w,h*.5+rnd()*18,12+rnd()*20,14+rnd()*16,0,0,TAU);g.fill()}
  g.fillStyle='#9fd0ee';g.fillRect(0,h*.6,w*.8,16);g.fillStyle='#255f9c';g.fillRect(0,h*.65,w*.82,9)
 })
 const holo=(name,draw)=>box(name,(w,h)=>{g.fillStyle='#0b1418';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle='#d9f6ff';g.lineWidth=4;draw(w,h)})
 holo('turbine',()=>{g.fillRect(166,150,8,150);for(let k=0;k<3;k++){g.save();g.translate(170,150);g.rotate(k*TAU/3);g.beginPath();g.moveTo(-6,0);g.lineTo(0,-110);g.lineTo(9,0);g.fill();g.restore()}g.fillRect(140,296,60,8)})
 holo('gears',()=>{for(const [x,y,r] of [[110,120,62],[222,110,52],[170,196,46]]){g.beginPath();for(let i=0;i<=48;i++){const a=i*TAU/48,q=r*(i%4<2?1:.86);i?g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a)):g.moveTo(x+q,y)}g.stroke();g.beginPath();g.arc(x,y,r*.4,0,TAU);g.stroke()}g.strokeRect(60,240,220,42)})
 holo('pyramid',()=>{for(let k=0;k<5;k++){g.beginPath();g.moveTo(170,60+k*20);g.lineTo(60+k*18,270);g.lineTo(280-k*18,270);g.closePath();g.stroke()}})
 holo('monitor',(w,h)=>{const s=g.createLinearGradient(0,0,w,h);s.addColorStop(0,'#dfeaf4');s.addColorStop(1,'#7e97b8');g.fillStyle=s;g.fillRect(12,50,w-24,h-100);g.fillStyle='#30455e';for(let i=0;i<9;i++){const b=34+rnd()*104;g.fillRect(34+i*31,h-50-b,20,b)}})
})
export const showSheet=scale=>sheet(2048,2048,scale,g=>{
 const rnd=random(37)
 g.fillStyle='#070707';g.fillRect(0,0,2048,2048)
 // 0–512：土の中へ伸びる根。
 {
  const s=g.createLinearGradient(0,0,0,512);s.addColorStop(0,'#2a3b46');s.addColorStop(1,'#241a14');g.fillStyle=s;g.fillRect(0,0,2048,512)
  g.lineCap='round'
  const root=(x,y,a,w,n,c)=>{
   g.strokeStyle=c;g.beginPath();g.moveTo(x,y)
   for(let i=0;i<9;i++){a+=(rnd()-.5)*.7;a+=(1.45-a)*.1;x+=Math.cos(a)*17;y+=Math.sin(a)*17;g.lineTo(x,y)}
   for(const [m,o] of [[5,.13],[2.2,.35],[1,1]]){g.lineWidth=w*m;g.globalAlpha=o;g.stroke()}
   g.globalAlpha=1
   if(n>0)for(let k=0;k<3;k++)root(x,y,a+(k-1)*.7+(rnd()-.5)*.4,w*.62,n-1,rnd()>.28?'#6fd6f2':'#ff8a5c')
  }
  for(let i=0;i<9;i++)for(let k=0;k<3;k++)root(110+i*228,8,.5+k*.95,4.2,2,k===1&&i%2?'#ff9468':'#86e2f7')
 }
 // 512–1280：九つの尖頭アーチと、線で起こした幾何学模様。
 g.save();g.translate(0,512)
 {
  const s=g.createLinearGradient(0,0,0,768);s.addColorStop(0,'#10245e');s.addColorStop(.6,'#0b2c3f');s.addColorStop(1,'#04121a');g.fillStyle=s;g.fillRect(0,0,2048,768)
  const w=2048/9
  const hue=(x,y)=>['#3f8fd8','#58b7c9','#c7d27a','#7a86e8'][Math.floor((x*.006+y*.011)%4)]
  const star=(x,y,r)=>{g.beginPath();for(let i=0;i<=16;i++){const a=i*TAU/16,q=i%2?r*.55:r;i?g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a)):g.moveTo(x+q,y)}g.stroke()}
  for(let y=14;y<560;y+=27)for(let x=14;x<2048;x+=26){g.strokeStyle=hue(x,y);g.globalAlpha=.35+.45*rnd();g.lineWidth=1.5;star(x,y,12)}
  g.globalAlpha=1
  const arch=(x,y,a,h,fill,stroke,lw)=>{g.beginPath();g.moveTo(x-a,y);g.lineTo(x-a,y-h*.58);g.bezierCurveTo(x-a,y-h*.84,x-a*.35,y-h*.93,x,y-h);g.bezierCurveTo(x+a*.35,y-h*.93,x+a,y-h*.84,x+a,y-h*.58);g.lineTo(x+a,y);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke()}}
  for(let i=0;i<9;i++){
   const x=(i+.5)*w
   for(const [base,h] of [[700,360],[250,190]]){arch(x,base,w*.34,h,'#051521','#eaf7ff',4);arch(x,base,w*.27,h*.8,'#071f31','#8fc6e4',2);arch(x,base,w*.13,h*.52,'#0e4a72','#b6e4ff',2)
    g.strokeStyle='#9fd9f6';g.lineWidth=1;for(let k=0;k<6;k++)star(x+(k%2-.5)*22,base-h*.38+Math.floor(k/2)*22,9)}
   g.fillStyle='#0a1a3c';g.fillRect(i*w-13,0,26,740);g.strokeStyle='#dff2ff';g.lineWidth=3;g.strokeRect(i*w-13,-4,26,746)
   for(let y=16;y<730;y+=30){g.fillStyle=y%60<30?'#5b82dc':'#c8b85c';g.save();g.translate(i*w,y);g.rotate(Math.PI/4);g.fillRect(-6,-6,12,12);g.restore()}
  }
  g.fillStyle='#d6c98a';g.fillRect(0,296,2048,3);g.fillRect(0,334,2048,3)
  for(let x=8;x<2048;x+=20){g.fillStyle=x%40<20?'#7f9c53':'#3f7a88';g.fillRect(x,304,12,24)}
 }
 g.restore()
 // 1280–2048：山あいの湖と果樹、対岸の町。
 g.save();g.translate(0,1280)
 {
  const s=g.createLinearGradient(0,0,0,768);s.addColorStop(0,'#12266a');s.addColorStop(.4,'#5fa3c8');s.addColorStop(.55,'#d9d7a4');g.fillStyle=s;g.fillRect(0,0,2048,768)
  for(let k=0;k<4;k++){g.fillStyle=['#5d86ae','#37668a','#2a5560','#274a33'][k];g.beginPath();g.moveTo(0,768);for(let x=0;x<=2048;x+=16){const a=x*TAU/2048;g.lineTo(x,250+k*60-70*Math.sin(a*3+k)-46*Math.sin(a*7+k*2)-15*Math.sin(a*23+k))}g.lineTo(2048,768);g.fill()}
  const m=g.createLinearGradient(0,500,0,640);m.addColorStop(0,'#9fdcef');m.addColorStop(1,'#1f7fa6');g.fillStyle=m;g.fillRect(0,512,2048,110)
  g.strokeStyle='#e9f8ff';for(let i=0;i<70;i++){const x=rnd()*2048,h=14+rnd()*42;g.globalAlpha=.6;g.lineWidth=1;g.strokeRect(x,512-h,9+rnd()*9,h)}g.globalAlpha=1
  for(let i=0;i<900;i++){const x=rnd()*2048,y=628+rnd()*140;g.fillStyle=['#1d4a26','#2f6b2f','#578a39','#7ea245'][Math.floor(rnd()*4)];g.beginPath();g.ellipse(x,y,9+rnd()*14,8+rnd()*10,0,0,TAU);g.fill()}
  for(let i=0;i<170;i++){g.fillStyle=rnd()>.4?'#d23b2c':'#f0744b';g.beginPath();g.arc(rnd()*2048,640+rnd()*116,5+rnd()*3,0,TAU);g.fill()}
 }
 g.restore()
})
