// W05 館内の印刷と画面。2025年4月13日〜5月12日の掲示を対象に、
// 来場写真で読めた文言だけを組む。読めない小さい行は、確認できた行数と濃淡の線で残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {marks} from './hall-w05-marks.js'
const sans='Arial,"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
const serif='Georgia,"Hiragino Mincho ProN","Noto Serif JP",serif'
const brush='"HGGyoshotai","Hiragino Mincho ProN","Yu Mincho",serif'
const W=2048
const sizes={
 history:[2040,470],sdgs:[400,330],teal:[760,210],red:[760,260],
 kitchen:[900,176],cafe:[620,170],tamanoi:[560,150],
 goiyan:[760,150],vinegar:[400,150],ideal:[760,176],shelf:[1180,250],aging:[300,196],rice:[460,196],
 disc1:[330,330],disc2:[330,330],disc3:[330,330],title:[250,250],tea:[330,430],wabi:[90,150],
 movie:[420,240],sdgtv:[320,184],meettv:[240,150],hci:[330,200],lab:[520,220],
 art1:[160,160],art2:[160,190],art3:[160,190],art4:[160,190],art5:[160,190],art6:[160,160],
 poster1:[180,250],poster2:[180,250],poster3:[150,200],poster4:[150,200],
 cell1:[170,170],cell2:[360,170],cell3:[170,340],cell4:[330,170],cell5:[170,170],cell6:[170,170],cell7:[170,170],cell8:[170,170],
 hcirobo:[180,170],hcihouse:[180,170],hciplate:[120,150],tag1:[180,120],tag2:[180,120],tag3:[180,120],
 lamp1:[110,130],lamp2:[110,130],lamp3:[110,130],staff:[150,44],exit:[210,76],robot:[130,84],robot2:[90,140],qr:[70,70],notice:[120,170],
 smile1:[210,140],smile2:[210,140],smile3:[210,140],smile4:[210,140],smile5:[210,140],smile6:[210,140],craft:[330,60],craftsign:[330,46],ev:[64,64],
 lids:[330,330],chibo:[330,170],cloth1:[1000,130],cloth2:[1000,130],view:[520,212],hciblack:[150,70]
}
export const areas={}
let H=0
{
 // 高さ順に、いちばん低い段へ置く。隣の印刷との間は6単位。
 const top=new Array(W).fill(4)
 for(const [name,[w,h]]of Object.entries(sizes).sort((a,b)=>b[1][1]-a[1][1]||b[1][0]-a[1][0])){
  let best=[1e9,0]
  for(let x=4;x+w+4<=W;x+=4){
   let y=0
   for(let i=x;i<x+w+6&&i<W&&y<best[0];i+=2)y=Math.max(y,top[i])
   if(y<best[0])best=[y,x]
  }
  const [y,x]=best
  areas[name]=[x,y,w,h];top.fill(y+h+6,x,Math.min(W,x+w+6));H=Math.max(H,y+h+4)
 }
}
export const uv=name=>{const [x,y,w,h]=areas[name];return [x/W,y/H,w/W,h/H]}
export const sheetSize=[W,H]
function draw(q){
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(W*q);canvas.height=Math.round(H*q)
 const c=pen(canvas.getContext('2d'),letters)
 c.scale(canvas.width/W,canvas.height/H)
 let seed=17
 const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const box=(x,y,w,h,k,r=0)=>{c.fillStyle=k;c.beginPath();r?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
 const dot=(x,y,r,k,s=r,a=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,s,a,0,7);c.fill()}
 const hoop=(x,y,r,k,w=2,s=r)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(x,y,r,s,0,0,7);c.stroke()}
 const poly=(p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 function line(p,k,w=2,smooth=false){
  c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(...p[0])
  if(!smooth)for(const v of p.slice(1))c.lineTo(...v)
  else{for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);c.lineTo(...p.at(-1))}
  c.stroke()
 }
 function text(s,x,y,h,k='#222',max=9999,font=sans,weight=700,align='center'){
  c.font=weight+' '+h+'px '+font;c.fillStyle=k;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
 }
 const upright=(s,x,y,h,k,font=serif,gap=h*1.09,weight=500)=>Array.from(s).forEach((v,i)=>{
  if('「」ー'.includes(v)){c.save();c.translate(x,y+i*gap);c.rotate(Math.PI/2);text(v,0,0,h,k,999,font,weight);c.restore()}
  else text(v,x,y+i*gap,h,k,999,font,weight)
 })
 const grad=(x,y,X,Y,...k)=>{const g=c.createLinearGradient(x,y,X,Y);k.forEach((v,i)=>g.addColorStop(i/(k.length-1),v));return g}
 // 未読の小さな行。文字に見せず、行の位置と濃さだけを示す。
 const lines=(x,y,w,n,gap,k,h=1.6)=>{/* 読めない行。文字に見せかけないため描かない（未確認） */}
 const zone=(name,fn)=>{const [x,y,w,h]=areas[name];c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h);c.restore()}
 const mark=(name,x,y,w,k)=>{const [a,,p]=marks[name];c.save();c.translate(x,y);c.scale(w/a,w/a);c.fillStyle=k;c.inkShapes=1;c.fill(Object.assign(new Path2D(p),{d:p}),'evenodd');c.inkShapes=0;c.restore()}
 const wheel=(x,y,r,w)=>['#e5243b','#dda63a','#4c9f38','#c5192d','#ff3a21','#26bde2','#fcc30b','#a21942','#fd6925','#dd1367','#fd9d24','#bf8b2e','#3f7e44','#0a97d9','#56c02b','#00689d','#19486a'].forEach((k,i)=>{
  c.strokeStyle=k;c.lineWidth=w;c.lineCap='butt';c.beginPath();c.arc(x,y,r,(i/17)*6.283-1.57,((i+.88)/17)*6.283-1.57);c.stroke()})
 const tamanoi=(x,y,s,k='#1c1c20')=>{
  for(let i=0;i<4;i++)box(x+(i%2)*s*.52,y+Math.floor(i/2)*s*.52,s*.48,s*.48,i===3?'#9cc7da':'#d8202b')
  hoop(x+s*.76,y+s*.76,s*.16,'#fff',s*.06)
 }
 // 1 食博覧会の沿革。読める年は1985〜2005年まで確認。
 zone('history',(w,h)=>{
  c.beginPath();c.moveTo(0,142);c.bezierCurveTo(380,126,720,156,1080,170);c.bezierCurveTo(1420,182,1760,166,w,150)
  c.lineTo(w,h-20);c.bezierCurveTo(1500,h+8,800,h-16,0,h-6);c.closePath();c.fillStyle='#c02a28';c.fill()
  text('THE INTERNATIONAL FESTIVAL',330,38,26,'#f3f1ec',400,sans,400,'left')
  mark('UTAGE',330,54,560,'#fffdf6')
  mark('宴',14,196,240,'#fffdf6')
  text('History of “UTAGE” from 1985 to 2025',18,400,18,'#fbeee3',300,sans,400,'left')
  const eras=[['1985','昭和60年'],['1989','平成元年'],['1993','平成5年'],['1997','平成9年'],['2001','平成13年'],['2005',''],['2009',''],['2013',''],['2017',''],['2025','']]
  eras.forEach(([y,e],i)=>{
   const x=330+i*171
   text(y,x,198,33,'#fff',90,sans,800,'left');if(e)text(e,x+88,204,11,'#fff',46,sans,500,'left')
   box(x,221,136,4,'#fff')
   // 写真は同じ構図を小さな絵に描き分ける。天蓋、群衆、舞台、飾り。
   box(x,237,108,68,i%2?'#e7dfcf':'#dcd6c8')
   for(let j=0;j<7;j++)line([[x+54,237],[x+j*18,268]],'#9aa39f',1.2)
   for(let j=0;j<3;j++){c.strokeStyle='#9aa39f';c.lineWidth=1;c.beginPath();c.arc(x+54,238,20+j*17,.1,3.04);c.stroke()}
   if(i===0){box(x+20,250,68,38,'#eae3d3');text('宴',x+54,271,31,'#b52a2b',60,brush,900);text('85国際食博覧会・大阪',x+54,245,8,'#8d2a25',100)}
   if(i===4){for(let j=0;j<5;j++){box(x+22+j*13,286-j%2*9,9,20+j%2*9,'#efeef1');poly([[x+20+j*13,286-j%2*9],[x+26.5+j*13,268-j%2*11],[x+33+j*13,286-j%2*9]],'#f7f6f8')}}
   else if(i)for(let j=0;j<5;j++)line([[x+8+j*22,240],[x+15+j*22,254],[x+24+j*21,242]],['#c23a35','#e4b13c','#3e5e8f'][j%3],2)
   for(let j=0;j<62;j++)dot(x+3+rnd()*102,292+rnd()*12,1.7,['#2f2926','#6b4b3b','#ede2d0','#a33834'][j%4])
   box(x,308,52,30,'#ede7da');box(x+55,308,53,30,'#bfa98f')
   for(let j=0;j<20;j++){dot(x+2+rnd()*48,326+rnd()*11,1.5,'#39302c');dot(x+58+rnd()*47,322+rnd()*14,1.6,j%3?'#7b2c27':'#f0dfbd')}
   line([[x+4,324],[x+26,312],[x+49,324]],'#5c6f66',2)
   if(i%2){box(x,341,52,34,'#ece2cf');line([[x+4,372],[x+16,349],[x+28,372],[x+42,346]],'#b33a30',2.4)}
  })
 })
 // 2 SDGs壁。題字と、上下の龍（形と色の流れを描き起こし）。
 zone('sdgs',(w)=>{
  const g=grad(0,0,w,300,'#7aa3d5','#2f6fbd','#3a86cf')
  c.textAlign='left';text('SUSTAINABLE',4,42,57,g,390,sans,800,'left');text('DEVELOPMENT',4,104,55,g,390,sans,800,'left')
  text('G',2,222,166,g,130,sans,800,'left');wheel(187,222,46,27);text('ALS',246,222,166,g,150,sans,800,'left')
 })
 // 絵具を置いた短い筆跡を胴の流れに重ねる。線の太さと向きは来場写真の筆致に寄せた。
 function dragon(path,tones,wide,h,dense=1){
  const n=path.length-1,at=t=>{
   const i=Math.min(n-1,Math.floor(t*n)),f=t*n-i,p=path[Math.max(0,i-1)],a=path[i],b=path[i+1],q=path[Math.min(n,i+2)]
   const g=k=>.5*(2*a[k]+(b[k]-p[k])*f+(2*p[k]-5*a[k]+4*b[k]-q[k])*f*f+(3*a[k]-p[k]-3*b[k]+q[k])*f*f*f)
   return [g(0),g(1)]
  }
  const body=t=>wide*(.34+.66*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,t*.93+.05))),.55))
  // 胴の通し筋を先に引き、鱗の弧をその上へ密に重ねる。
  for(let j=0;j<8;j++){let run=[];for(let i=0;i<=90;i++){const t=i/90,[x,y]=at(t),[u,v]=at(Math.min(1,t+.012)),a=Math.atan2(v-y,u-x),o=((j+.5)/4-1)*body(t)*.52+Math.sin(i*.7+j*2)*1.6;run.push([x-Math.sin(a)*o,y+Math.cos(a)*o]);if(run.length>9+(j*5)%7){line(run,tones[(j+i)%tones.length],2+((i+j)%4),true);run=run.slice(-1)}}}
  for(let i=0;i<Math.round(430*dense);i++){
   const t=.985*((i+rnd()*.8)/(430*dense)),[x,y]=at(t),[u,v]=at(Math.min(1,t+.012)),a=Math.atan2(v-y,u-x),w=body(t),o=(rnd()*2-1)*w*.46,l=w*(.2+rnd()*.24)
   const X=x-Math.sin(a)*o,Y=y+Math.cos(a)*o,q=(f,g)=>[X+Math.cos(a)*f-Math.sin(a)*g,Y+Math.sin(a)*f+Math.cos(a)*g]
   line([q(-l*.5,-l*.7),q(l*.6,0),q(-l*.5,l*.7)],tones[Math.floor(rnd()*tones.length)],1.3+rnd()*2.9,true)
  }
  // 頭。目、開いた口、ひげ、角は始点側だけに置く。
  {const [x,y]=path[0],[u,v]=path[1],a=Math.atan2(y-v,x-u),q=(f,g)=>[x+Math.cos(a)*f-Math.sin(a)*g,y+Math.sin(a)*f+Math.cos(a)*g],m=wide*.62
   for(const g of [-1,1]){line([q(-m*.4,g*m*.5),q(m*.5,g*m*.55),q(m*1.35,g*m*.2)],tones[g>0?0:4],m*.24,true);line([q(m*.9,g*m*.35),q(m*1.7,g*m*.9),q(m*1.2,g*m*1.6)],tones[1],1.6,true);line([q(-m*.3,g*m*.4),q(-m*1.1,g*m*1.3),q(-m*1.9,g*m*1.2)],tones[4],m*.13,true)}
   dot(...q(m*.35,-m*.3),m*.17,'#f8f4e4');dot(...q(m*.38,-m*.3),m*.08,'#20202a')}
  for(let i=0;i<Math.round(70*dense);i++){const t=rnd(),[x,y]=at(t),s=rnd()<.5?-1:1,w=body(t),[u,v]=at(Math.min(1,t+.012)),a=Math.atan2(v-y,u-x);line([[x-Math.sin(a)*w*.5*s,y+Math.cos(a)*w*.5*s],[x-Math.sin(a)*w*.95*s+Math.cos(a)*7,y+Math.cos(a)*w*.95*s+Math.sin(a)*7]],tones[i%tones.length],1.2+rnd()*1.6)}
  for(let i=0;i<Math.round(190*dense);i++){const [x,y]=at(rnd()),a=rnd()*6.3,r=wide*(.55+rnd()*.95);dot(x+Math.cos(a)*r,y+Math.sin(a)*r*.8,.5+rnd()*rnd()*3,tones[i%tones.length])}
 }
 zone('teal',(w,h)=>{
  const k=['#2c8f9d','#e4c33f','#4cb3b0','#f1dc77','#1d4f8d','#f4f1dc','#7ac6b1','#e9b44a','#c9e2d9']
  dragon([[60,52],[104,40],[138,72],[108,112],[62,98],[58,60],[112,68],[166,130],[230,144],[300,118],[360,96],[420,108],[474,112],[530,82],[594,58],[656,56],[706,86],[690,132],[630,146],[566,122],[508,96]],k,36,h)
  line([[712,150],[728,118],[734,160],[752,126],[738,144]],'#3a3432',1.5,true)
 })
 zone('red',(w,h)=>{
  const k=['#b32a22','#e6952c','#d2572b','#f2c65b','#7c1b2c','#f6ead2','#c63f36','#e8a08c']
  dragon([[196,80],[140,92],[82,142],[56,200],[92,228],[150,198],[186,140],[214,92],[270,84],[332,104],[396,122],[452,108],[512,76],[566,66],[620,74],[664,52],[704,46],[730,66]],k,38,h)
  for(let i=0;i<9;i++)line([[204,84],[236+i*5,42+i*6],[270+i*7,58+i*7]],k[i%7],2.2,true)
 })
 function poster(name,title,tone,rows){zone(name,(w,h)=>{
  box(0,0,w,h,'#fbfaf5');rows(w,h);text(title,w/2,24,23,tone,w-16)
 })}
 poster('poster1','食べる。笑う。生きる。','#c38a2b',(w,h)=>{
  for(const [x,y,r]of [[30,72,20],[148,60,15],[22,140,15],[156,130,19],[42,212,11],[136,205,16]]){dot(x,y,r,'#eab95d');dot(x-r*.25,y-r*.2,r*.6,'#f3d694')}
  lines(50,56,80,4,9,'#8d8069');for(let i=0;i<3;i++)box(50+i*29,108,24,24,['#dda63a','#bf8b2e','#19486a'][i]);lines(42,150,98,7,8,'#a29682');text('ORA',46,h-14,11,'#224989')
 })
 poster('poster2','スター食堂','#33323a',(w)=>{
  box(0,42,w,14,'#b9343c');lines(14,68,96,11,9,'#77747a');dot(146,92,13,'#c89f80');box(130,105,33,43,'#30343e')
  box(12,178,w-24,58,'#4c9a52');for(let i=0;i<4;i++)box(20+i*37,188,29,29,['#dda63a','#4c9f38','#fd9d24','#bf8b2e'][i]);
 })
 for(const [j,n]of ['poster3','poster4'].entries())zone(n,(w,h)=>{
  box(0,0,w,h,'#fbfbf6');for(let r=0;r<2;r++){box(8,10+r*96,w-16,13,r?'#4c9f38':'#3b8f63');for(let i=0;i<8;i++){const x=9+i%4*34,y=30+r*96+Math.floor(i/4)*34;box(x,y,30,21,['#c79c62','#7c9c55','#d0a7a0','#5e6a72'][(i+j+r)%4]);dot(x+12,y+10,6,'#efe3cf');lines(x,y+24,28,2,4,'#8e8a83',1)}}
 })
 // 3 宴ボックスの見出し。題字と英文は来場写真で判読。
 zone('kitchen',(w,h)=>{
  text('OSAKA FOOD EXPO 2025',56,36,33,'#383122',800,sans,400,'left')
  text("Eat! Laugh! Live!  It's the key to a bright future!",56,80,30,'#383122',760,serif,400,'left')
  text('A New Kitchen of the World',56,130,48,'#211d17',800,serif,800,'left')
 })
 const cell=(name,a,b,fn)=>zone(name,(w,h)=>{box(0,0,w,h,grad(0,0,0,h,a,b));fn(w,h)})
 cell('cell1','#fdf6e9','#f1e6d3',(w,h)=>{c.save();c.translate(80,96);c.rotate(-.17);box(-52,-56,100,122,'#e7e3d4');lines(-44,-44,60,14,8,'#9d9480');text('北摂',28,-18,26,'#4c6156',60);c.restore()})
 cell('cell2','#2d72b4','#d94a35',(w,h)=>{text('Asahi',120,34,26,'#f1f3f5',120,serif,900);for(let i=0;i<13;i++)box(16+i*26,118-((i*17)%5)*9,19,42+((i*17)%5)*9,['#cfd3d2','#8f9c9f','#e7e2d6'][i%3]);poly([[60,110],[80,74],[98,110],[110,80],[128,112]],'#f2f1ec');dot(306,86,15,'#d9443a')})
 cell('cell3','#e9d7bd','#c9572d',(w,h)=>{dot(85,254,82,'#34302b',60);for(let i=0;i<34;i++)line([[20+rnd()*120,220+rnd()*54],[30+rnd()*110,212+rnd()*66],[30+rnd()*110,222+rnd()*50]],i%3?'#c38843':'#9c5b26',5,true);dot(94,234,27,'#f8f3e4',19);dot(96,232,12,'#eda42c',9);for(let i=0;i<22;i++)dot(30+rnd()*110,220+rnd()*50,4,'#62843c',2.5)})
 cell('cell4','#efe5d6','#d9cdbb',(w,h)=>{for(const [x,y,s]of [[14,70,82],[84,22,84],[150,72,86],[214,30,64],[236,84,78]]){box(x,y,s,s*.82,'#5f3d2c');box(x+6,y+6,s-12,s*.82-12,'#f1eadc');dot(x+s/2,y+s*.41,s*.24,'#8d4432',s*.17);dot(x+s*.62,y+s*.34,s*.1,'#77964a')};box(92,150,140,17,'#fff');text('IWASAKI',162,159,16,'#24409a',130,sans,900);text('Delicious Art Frame with Replica Food',165,10,11,'#4b4037',300)})
 cell('cell5','#f39b35','#e4752a',()=>{box(24,30,122,58,'#35302c');for(let i=0;i<7;i++)dot(42+i*15,58+(i%2)*8,9,i%3?'#b0502d':'#7a9a45',6);dot(52,122,25,'#c98a45',15);box(29,122,46,6,'#6d9440');dot(118,128,25,'#4a3a35',16);dot(118,122,19,'#a9bd5b',9)})
 cell('cell6','#cfc8e0','#eceaf3',()=>{for(let i=0;i<12;i++)for(let j=0;j<8;j++)if((i+j)%2)box(i*15,j*15,15,15,'#7d78ab');box(18,120,134,44,'#f6f4ee');lines(26,128,110,4,8,'#8d857c')})
 cell('cell7','#f5a93d','#eb8128',()=>{dot(112,46,45,'#f8f5ea',26);dot(100,45,25,'#7c4a24',15);dot(130,42,18,'#fbf6e8',12);for(let i=0;i<5;i++)dot(48+i*20,86,12,'#8a5525');dot(92,136,55,'#d7543a',25);dot(92,130,47,'#e9bd63',17);dot(82,128,11,'#f5efe1');hoop(82,128,5,'#e2738c',2)})
 cell('cell8','#f0852c','#ec6426',()=>{dot(56,50,35,'#a4362a',26);dot(56,40,30,'#f4e9d2',13);line([[110,20],[96,72]],'#6d3e22',7);dot(64,122,49,'#e8b653',30);for(let i=0;i<20;i++)dot(26+rnd()*78,104+rnd()*36,5,['#c23c2e','#688c3b','#f4e2b5'][i%3]);poly([[108,106],[154,122],[124,162]],'#3d7a4a')})
 // 4 未来のカフェ。マスコットは描かず、青空の看板と題字だけを作る。
 zone('cafe',(w,h)=>{
  box(0,0,w,h,'#eef2f3');box(9,9,w-18,h-18,grad(0,0,0,h,'#5ba3d6','#cfe6f1','#6cabd2'))
  for(let i=0;i<26;i++)dot(20+rnd()*(w-40),24+rnd()*(h-48),30+rnd()*36,'rgba(255,255,255,.17)',8+rnd()*9)
  box(24,22,84,84,'#1d3f83');text('ORA',66,66,35,'#fff',76,serif,700)
  text('未来のカフェ',288,64,62,'#182a54',340,sans,900);text('Cafe of the future',276,122,34,'#1d2c49',330,serif,500)
 })
 zone('hcirobo',(w,h)=>{box(0,0,w,h,'#f6f7f8');text('HCI Robotics',w/2,30,23,'#2458a6',150);line([[40,140],[60,96],[104,82],[132,112]],'#c9ced2',17);line([[40,140],[60,96],[104,82],[132,112]],'#eef1f2',11);box(22,138,46,20,'#3b4757')})
 zone('hcihouse',(w,h)=>{box(0,0,w,h,'#f7f7f5');text('HCI',62,24,27,'#d64040',90);text('ROBO',62,50,21,'#547fc0',90);text('HOUSE',62,72,17,'#444',90);box(8,92,w-16,66,'#40454c');for(let i=0;i<4;i++)line([[24+i*38,152],[34+i*38,116],[50+i*38,132]],'#cfd4d8',7)})
 zone('hciplate',(w,h)=>{box(0,0,w,h,'#fbfbf9');lines(12,18,94,11,10,'#696c70',2)})
 zone('hci',(w,h)=>{box(0,0,w,h,'#9f2f23');box(0,170,w,30,'#24262a');text('RoBoHoN',242,24,17,'#f3d14b',120);dot(150,56,23,'#6f2219',19);box(126,76,48,54,'#6f2219',10);for(const s of [-1,1]){dot(150+s*36,96,10,'#d39538');box(150+s*18-7,130,14,24,'#6f2219',4)};for(const s of [-1,1])dot(150+s*9,55,4,'#e7a43f')})
 zone('robot',(w,h)=>{box(0,0,w,h,'#07090d',14);for(const x of [43,87]){c.strokeStyle='#56c4ff';c.lineWidth=5;c.strokeRect(x-7,27,14,28)}})
 zone('robot2',(w,h)=>{box(0,0,w,h,'#d8e7f0');box(0,0,w,46,'#40505f');text('HCI',45,66,21,'#2a61ad');box(0,92,w,h-92,'#5a8cc0')})
 // 5 タマノイ酢のミートアップ。
 zone('tamanoi',(w,h)=>{box(0,0,w,h,'#f4f3ef');tamanoi(28,30,90);text('タマノイ酢',334,76,91,'#1d1c20',400,sans,900)})
 zone('goiyan',(w,h)=>{box(0,0,w,h,'#d9c9ac');for(let i=0;i<44;i++)box(0,i*3.5,w,.8,'rgba(125,96,59,.17)');hoop(289,76,57,'#c22a28',7);text('すぅー',120,76,82,'#221d1c',196,brush,900);text('酢',289,78,94,'#c22a28',96,brush,900);text('ごいやん',540,76,96,'#221d1c',352,brush,900)})
 zone('vinegar',(w,h)=>{box(0,0,w,h,'#ddd3bc');for(let i=0;i<44;i++)box(0,i*3.5,w,.8,'rgba(125,96,59,.14)');c.save();c.translate(200,75);c.transform(1,0,-.14,1,0,0);text('NO VINEGAR',2,-31,51,'#1f1c1b',345,sans,900);text('NO LIFE',26,39,51,'#1f1c1b',230,sans,900);c.restore();line([[18,14],[42,8],[374,10]],'#1f1c1b',4,true)})
 zone('ideal',(w,h)=>{
  box(0,0,w,h,'#f5f1e8');for(const s of [0,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)box(s?w-13-i*13:i*13,j*13,13,13,'#c2262c')
  text('理想の寿司を',185,36,37,'#26201d',226,serif,800);text('極',329,34,52,'#c2262c',60,brush,900);text('める',383,36,37,'#26201d',72,serif,800)
  text('〜いろんな“困った”を',500,20,16,'#2c2522',170);text('国際すし知識認証協会公認のアドバイザーが“解決”します〜',562,43,16,'#2c2522',284)
  for(let i=0;i<4;i++){const x=72+i*166;box(x,68,132,96,['#e7e2d7','#e8dcae','#b75346','#443a34'][i]);if(i<3)text('⋙',x+149,116,26,'#5d5650')
   if(i===0)for(let j=0;j<120;j++)dot(x+3+rnd()*126,84+rnd()*76,3.2,'#f8f5ed',1.7,rnd()*3)
   if(i===1){dot(x+64,122,50,'#f4edcf',30);line([[x+72,70],[x+66,108]],'#d5b45c',5)}
   if(i===2){dot(x+66,112,54,'#c65a55',23);line([[x+20,104],[x+110,118]],'#e69c8e',3)}
   if(i===3){dot(x+64,130,42,'#f3ecde',15);dot(x+64,115,46,'#c2574a',14);line([[x+25,115],[x+105,109]],'#e9a08a',3)}
   text(['米','酢','ネタ','寿司'][i],x+112,150,14,i<2?'#33302c':'#fff',36)}
 })
 function sushiPanel(name,title,fn){zone(name,(w,h)=>{box(0,0,w,h,'#f8f5ee');for(let i=0;i<3;i++)for(let j=0;j<3;j++)if((i+j)%2===0){box(i*11,j*11,11,11,'#b83239');box(w-11-i*11,j*11,11,11,'#b83239')};fn(w,h);tamanoi(w/2-42,h-20,14);text('タマノイ酢',w/2+14,h-12,13,'#222',70,sans,900)})}
 sushiPanel('aging','',(w,h)=>{
  text('米の',78,24,23,'#26211e',60,serif,800);text('老化',121,24,25,'#c2262c',54,serif,800);text('とメカニズム',206,24,23,'#26211e',114,serif,800)
  c.strokeStyle='#b8393f';c.lineWidth=2;c.beginPath();c.roundRect(18,42,w-36,130,6);c.stroke()
  for(let i=0;i<3;i++){dot(62+i*88,64,i?17:9,'#fbfaf5',i?11:13);hoop(62+i*88,64,i?17:9,'#6b625a',1.3,i?11:13);if(i<2)text('⋙',106+i*88,64,14,'#c99c58')}
  text('米',62,86,9);text('炊き立てのごはん',150,86,9,undefined,70);text('冷えてかたくなった',238,83,8,undefined,72);text('ごはん',238,92,8)
  text('でんぷんの構造',150,104,13,undefined,110)
  for(let i=0;i<3;i++){c.strokeStyle='#8b8178';c.lineWidth=1.3;c.strokeRect(38+i*88,114,48,34);for(let j=0;j<8;j++)dot(42+i*88+rnd()*40,118+rnd()*26,1.7,'#4c8abb');line([[42+i*88,142],[56+i*88,122],[70+i*88,140],[82+i*88,120]],'#a89b80',1.7,true)}
  text('生米（生でんぷん）',62,156,7,undefined,62);text('炊飯米（糊化）',150,156,7,undefined,60);text('白蝋化米（老化）',238,156,7,undefined,62)
 })
 sushiPanel('rice','',(w,h)=>{
  text('旨い',74,24,23,'#c2262c',52,serif,800);text('シャリの炊き方',164,24,22,'#26211e',122,serif,800);text('白シャリと赤シャリ',345,24,20,'#26211e',150,serif,800)
  for(let i=0;i<3;i++){box(14+i*82,44,74,120,['#6b6f70','#aeb0ab','#d7d0c4'][i],14);if(i<2)for(let j=0;j<5;j++)box(22+i*82,70+j*17,58,7,'#dfe0da');else box(196,74,43,64,'#f7f4ed',7)}
  for(let i=0;i<4;i++){const x=270+i%2*92,y=44+Math.floor(i/2)*62;box(x,y,84,57,i<2?['#eeebe2','#d8b56c'][i]:'#39312d',8);if(i>1)for(let j=0;j<5;j++)dot(x+16+j*13,y+30,9,i===2?'#e7dcc6':'#b34f39',6);else for(let j=0;j<60;j++)dot(x+4+rnd()*76,y+4+rnd()*49,2.7,i?'#e7cd90':'#fbfaf5',1.6)}
 })
 for(const [n,a,b]of [['lamp1','酢','タマノイ'],['lamp2','す','Tamanoi'],['lamp3','','タマノイ']])zone(n,(w)=>{
  if(a)text(a,w/2,52,75,'#1e1a19',96,brush,900)
  else{for(let i=0;i<2;i++){const s=i?-1:1;line([[14,50+s*2],[34,50+s*24],[55,50+s*37],[76,50+s*24],[96,50+s*2]],'#1e1a19',5)};text('玉',w/2,50,45,'#1e1a19',50,serif,900)}
  text(b,w/2,108,17,'#1e1a19',72)
 })
 zone('meettv',(w,h)=>{box(0,0,w,h,grad(0,0,0,h,'#7fb2cf','#6f9a5a'));dot(120,132,96,'#5e8a42',36);box(16,16,86,20,'#fff');text('タマノイ酢',60,26,14,'#222')})
 // 6 黄緑の階段壁の円図。広重「道とんぼりの図」（江戸期）の構図を線と色面で描き直す。
 function dotonbori(w,h,mode){
  c.save();c.beginPath();c.arc(w/2,h/2,w/2-3,0,7);c.clip()
  box(0,0,w,h,'#ece0c8');box(0,0,w,64,grad(0,0,0,64,'#34506f','#a9c0c9','#ece0c8'))
  for(let i=0;i<9;i++)dot(100+i*23,60-(i%3)*7,24,'#253244',12)
  for(let i=0;i<8;i++){const x=4+i*43;poly([[x-14,112],[x+7,72],[x+40,72],[x+53,112]],i%2?'#776a5e':'#8f7d69');for(let j=0;j<6;j++)line([[x-6+j*9,109],[x+9+j*5,75]],'#4e463f',1.2);box(x-2,111,40,22,'#c79c6a');for(let j=0;j<4;j++)box(x+2+j*9,113,5,17,'#6a4b36')}
  const flags=[['#23437a','#e8e1cf'],['#2f6a54','#e8e1cf'],['#b43c35','#f0e4cd'],['#efe7d5','#a53c36'],['#243f76','#efe7d5'],['#efe7d5','#2a5846'],['#b43c35','#efe7d5']]
  flags.forEach(([a,b],i)=>{const x=36+i*41,y=43+(i*13)%22;line([[x,y-13],[x,118]],'#2b2520',1.7);box(x+1,y,12,62,a)/* のぼりの字は読めない。文字に見せかけないため描かない（未確認） */})
  for(let i=0;i<16;i++)dot(28+i*18,126,5,i%4?'#e7c178':'#c05b45',7)
  poly([[0,136],[w,127],[w,150],[0,158]],'#2c2a2b');for(let i=0;i<44;i++)line([[i*8,136],[i*8-7,154]],'#5b5652',1.1)
  box(0,156,w,64,'#ece0c8');for(let i=0;i<8;i++)line([[0,160+i*4],[w*(.45+.12*(i%4)),157+i*4]],'#53504d',1.2)
  box(0,214,w,h-214,grad(0,206,0,h,'#d3dcd2','#5b8fb4','#285b8d','#6d9cb4'));for(let i=0;i<26;i++)line([[0,218+i*4],[w,214+i*4]],'rgba(222,235,236,.3)',1)
  c.save();c.translate(178,166);upright('道とんぼりの図',0,0,12,'#2b2522',brush,13,600);c.restore();upright('廣重画',42,172,10,'#2b2522',brush,12,600)
  if(mode!==1){line([[150,298],[330,232]],'#2a2624',9);line([[150,310],[330,246]],'#c29a5d',4)
   for(const [x,y,s,k]of [[186,292,1,'#2c3b52'],[222,276,1.12,'#4d4742'],[258,260,1.24,'#23262c'],[300,238,1.35,'#4b3a35']]){poly([[x-15*s,y+45*s],[x-11*s,y+8*s],[x+12*s,y+8*s],[x+17*s,y+45*s]],k);dot(x,y,8*s,'#dfb793',9.5*s);dot(x,y-5*s,8*s,'#211d1c',5*s);line([[x+8*s,y+14*s],[x+18*s,y+29*s]],k,6*s)}
  }
  c.restore();hoop(w/2,h/2,w/2-5,'#f5f3ea',8)
 }
 zone('disc1',(w,h)=>dotonbori(w,h,0));zone('disc2',(w,h)=>{c.save();c.translate(-54,-8);c.scale(1.35,1.35);c.restore();dotonbori(w,h,1)})
 zone('disc3',(w,h)=>{
  c.save();c.beginPath();c.arc(w/2,h/2,w/2-3,0,7);c.clip();box(0,0,w,h,'#d9b87f');box(0,0,w,82,'#d8cdb5');poly([[0,78],[w,50],[w,88],[0,118]],'#2b2927')
  for(let i=0;i<14;i++)line([[0,150+i*17],[w,112+i*17]],'#b38f58',2)
  for(let i=0;i<13;i++){line([[i*27,64],[i*27,116]],'#3b322c',4)};line([[0,86],[w,56]],'#3b322c',5)
  for(const [x,y,s,k]of [[72,176,1.6,'#2d3b41'],[112,196,1.8,'#40453f'],[158,144,1.6,'#35322e'],[222,118,1.7,'#2f2d33'],[262,126,1.75,'#8c4a42']]){poly([[x-14*s,y+50*s],[x-10*s,y+8*s],[x+10*s,y+8*s],[x+14*s,y+50*s]],k);dot(x,y,7*s,'#d9b18f',8.5*s);dot(x,y-5*s,7.5*s,'#1f1b1b',4.6*s);line([[x-6*s,y+50*s],[x-8*s,y+63*s]],'#c79f7e',4);line([[x+6*s,y+50*s],[x+8*s,y+63*s]],'#c79f7e',4)}
  box(141,114,36,42,'#4d695b');c.restore();hoop(w/2,h/2,w/2-5,'#f5f3ea',8)
 })
 zone('title',(w,h)=>{dot(w/2,h/2,108,'#211f1a');hoop(w/2,h/2,119,'#211f1a',3);text('道頓堀の今昔',w/2,112,34,'#f6f3e4',178,brush,700);text('Dotonbori - Then and Now',w/2,152,16,'#f6f3e4',158,serif,400)})
 // 7 茶室。文言は近景写真で判読。
 zone('tea',(w,h)=>{
  const ink='#e9e9e6'
  upright('茶室　わ美',292,28,29,ink,serif,31);upright('映像「日本の美」上映中',240,30,18,ink,serif,18.6)
  const t=['「和牛懐石　わ美」について','','日本が誇る食文化、そして、日本人のおもてなしの心を世界へ。','和食の真髄を伝える「わ美」では、日本三大和牛と言われる','神戸牛・近江牛の魅力を余すことなく引きだし、自然の美しさや','季節の移ろいを五感で味わっていただく心尽くしのお料理を','ご提供します。','お料理や抹茶のお点前、侘び寂びが宿る店内の設えを通じて','日本の美を表現しました。','茶道の心得と一期一会のおもてなしで、お心に残るひと時を','お届けいたします。','','和牛懐石　わ美','大阪市北区大深町5-54 グラングリーン大阪 南館 3F']
  t.forEach((s,i)=>text(s,8,250+i*12.6,8.6,ink,212,serif,500,'left'))
 })
 zone('wabi',(w,h)=>{box(0,0,w,h,'#e8e0b9');c.strokeStyle='#6d6550';c.lineWidth=1.3;c.strokeRect(38,48,14,51);for(let i=0;i<3;i++){poly([[41,62+i*15],[45,53+i*15],[49,62+i*15]],'#2c2823')}})
 // 8 映像と作品。上映全編は再現せず、確認できた場面から静止画面を描く。
 // 木桶の内側。板目は縁から水面へ寄り、水面に淡い波紋が重なる。
 zone('movie',(w,h)=>{
  box(0,0,w,h,'#5b201c');const X=214,Y=62
  for(let i=0;i<26;i++){const a=i/26*6.283,b=(i+1)/26*6.283,q=(t,r)=>[X+Math.cos(t)*r,Y+34+Math.sin(t)*r*.62];poly([q(a,150),q(b,150),q(b,330),q(a,330)],['#6d2a24','#5a1f1c','#7a332a','#64251f'][i%4]);line([q(a,150),q(a,330)],'#34100f',1.6);for(let k=1;k<4;k++)line([q(a+(b-a)*k/4,152),q(a+(b-a)*(k/4+.02),320)],'rgba(150,80,62,.33)',1)}
  dot(X,132,186,'#7c3a32',88);c.save();c.beginPath();c.ellipse(X,132,186,88,0,0,7);c.clip()
  for(let i=0;i<34;i++){const x=20+i*12;line([[x,40],[x+(x-X)*.13,226]],i%3?'rgba(168,96,78,.42)':'rgba(70,24,24,.6)',2+i%3)}
  dot(X,216,150,'rgba(196,120,112,.32)',38);for(let i=0;i<9;i++)hoop(X-6,126,16+i*14,i%2?'rgba(226,196,226,.62)':'rgba(120,76,120,.5)',2.6,7+i*5.6);dot(X-6,125,26,'rgba(214,190,232,.5)',8);c.restore()
  hoop(X,132,187,'#2e0e0e',3,89);for(const s of [0,1]){c.strokeStyle='#8f6a45';c.lineWidth=15;c.beginPath();c.ellipse(X,64,232,176,0,s?-.5:2.5,s?.75:3.75);c.stroke()}
 })
 zone('sdgtv',(w,h)=>{box(0,0,w,h,grad(0,0,w,h,'#223d78','#4164a4','#16254c'));box(12,12,132,22,'#e5eaf2');dot(226,76,19,'#d7a98c',24);dot(226,60,22,'#171519',14);poly([[176,160],[196,106],[256,104],[284,160]],'#23262f');line([[248,118],[258,82]],'#d7a98c',11);text('アプローチする権利を手にしたわけです',160,162,17,'#fff457',290)})
 // 円い鏡板と額の龍。来場写真で読める色の組合せと、体の曲がりだけを採る。
 const plate=(name,ks,bg,rim)=>zone(name,(w,h)=>{
  box(0,0,w,h,bg);dot(w/2,h/2,66,rim);dot(w/2,h/2,59,ks[0]);c.save();c.beginPath();c.arc(w/2,h/2,59,0,7);c.clip()
  for(let i=0;i<360;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*58,x=w/2+Math.cos(a)*r,y=h/2+Math.sin(a)*r,t=a+1.4+.5*Math.sin(r*.1);line([[x,y],[x+Math.cos(t)*9,y+Math.sin(t)*9],[x+Math.cos(t+.6)*17,y+Math.sin(t+.6)*17]],ks[Math.floor(rnd()*ks.length)],1.5+rnd()*4,true)}
  c.restore()
 })
 const coil=(name,ks,bg,wash,path)=>zone(name,(w,h)=>{
  box(0,0,w,h,bg);for(let i=0;i<46;i++)dot(rnd()*w,rnd()*h,9+rnd()*24,wash[i%wash.length]+'2e',7+rnd()*17)
  dragon(path,ks,23,h,.5)
 })
 plate('art1',['#e0562c','#f1b53a','#c8322c','#f7d885','#e98b2e','#5b8f5e'],'#c79f63','#b33a26');plate('art6',['#27468f','#49a38f','#d553a0','#ebc34d','#5fb7c9','#f0e6ee'],'#c3a673','#2c2f7a')
 const S1=[[122,36],[84,30],[52,52],[58,84],[98,96],[116,122],[92,150],[52,146],[36,164]],S2=[[36,40],[72,28],[112,44],[120,78],[86,92],[48,104],[42,138],[76,160],[122,150]]
 coil('art2',['#b7322b','#dd7a5e','#e9bb8a','#873033','#f1dfc6'],'#dfe3cf',['#8fae83','#e0b1a0','#e8d8a9'],S1);coil('art3',['#3a7f63','#a5bf77','#c4a94f','#5e98a0','#eef0d8'],'#ecebd2',['#a6c38e','#d8cf87','#8fb7ab'],S2)
 coil('art4',['#bb4e63','#dfa251','#8d9c55','#e8b7b0','#6a4a6e'],'#efe1cb',['#e2a69b','#ecd091','#b7c08d'],S2);coil('art5',['#4a8b8b','#c6ab57','#739f6f','#2e5d72','#e9ecd6'],'#e9ebdc',['#b8cba0','#e1d493','#9cbfc0'],S1)
 // 9 調理体験の棚。写真で確認できた野菜・魚・肉・海老など。
 zone('shelf',(w,h)=>{
  const cw=w/15,ch=h/3
  for(let j=0;j<3;j++)for(let i=0;i<15;i++){
   const x=i*cw,y=j*ch,X=x+cw/2,Y=y+ch/2,m=(i*7+j*5)%15
   box(x,y,cw,ch,['#f3e3bf','#f8ebd0','#efdcb4'][(i+j)%3])
   if(m<2){for(let k=0;k<3;k++)line([[X-7+k*7,Y+24],[X-6+k*7,Y+2],[X-15+k*14,Y-27]],k%2?'#5b9142':'#7bae4c',6,true);line([[X,Y+27],[X,Y+6]],'#f1efdc',8)}
   else if(m<4){for(let k=0;k<6;k++)dot(X-13+(k%2)*26,Y-19+Math.floor(k/2)*19,10,'#dd5b36',7)}
   else if(m<5){dot(X,Y,25,'#7d929f',9,.18);poly([[X+22,Y+2],[X+34,Y-7],[X+33,Y+12]],'#667c8a');dot(X-17,Y-3,1.8,'#111')}
   else if(m<7){dot(X-6,Y+5,17,'#c2352c');dot(X+9,Y-9,14,'#d74e34');line([[X-6,Y-12],[X+2,Y-24]],'#558338',4)}
   else if(m<8){for(let k=0;k<4;k++)box(X-26,Y-19+k*11,52,7,k%2?'#e8a99c':'#c44f46',3)}
   else if(m<10){for(let k=0;k<4;k++)dot(X-15+k*10,Y+(k%2)*13-5,8,'#5a4183',15,.3)}
   else if(m<11){dot(X,Y,20,'#8b4c2a',25);for(let k=0;k<4;k++)line([[X-15,Y-13+k*9],[X+15,Y-15+k*9]],'#5e3018',2)}
   else if(m<13){dot(X,Y+6,21,'#eee7d4',16);line([[X-3,Y-9],[X-12,Y-29]],'#69984a',7);line([[X+4,Y-9],[X+14,Y-27]],'#7fae52',7)}
   else{line([[X-27,Y+11],[X-4,Y-13],[X+21,Y-9],[X+27,Y+10]],'#e0724a',9,true);for(let k=0;k<5;k++)line([[X-14+k*8,Y-10],[X-16+k*8,Y+7]],'#b84c30',1.8)}
   c.strokeStyle='#a39b89';c.lineWidth=2.2;c.strokeRect(x,y,cw,ch)
  }
 })
 zone('lab',(w,h)=>{
  box(0,0,w,h,'#d9dee0');for(let i=0;i<4;i++){const x=6+i*129;box(x,8,122,h-16,'#f1f0ec');box(x,8,122,34,'#2b63a6');text('日本能率協会',x+61,25,15,'#fff',104);for(let j=0;j<3;j++){box(x+8,52+j*52,51,43,['#8898a1','#b7b9b4','#6d7d80'][(i+j)%3]);lines(x+65,57+j*52,48,5,7,'#7c7a77',1.5)}}
 })
 const tag=(n,s,a,b)=>zone(n,(w,h)=>{box(0,0,w,h,grad(0,0,w,h,a,b));box(20,38,w-40,34,'rgba(255,255,255,.72)');text(s,w/2,56,24,'#5b3344',w-46,serif,700);lines(30,84,120,2,9,'rgba(255,255,255,.8)')})
 tag('tag1','和の紅茶','#ecabc4','#d780a4');tag('tag2','日本産・和紅茶','#eccaa9','#c86f6b');tag('tag3','亜細亜のお茶','#5ba5ab','#5a5aa5')
 zone('staff',(w,h)=>{box(0,0,w,h,'#f2f2ef');text('STAFF ONLY',w/2,h/2,18,'#303236',w-12)})
 zone('exit',(w,h)=>{box(0,0,w,h,'#0c8a4c');box(6,6,w-12,h-12,'#f5fbf6');box(14,12,48,52,'#0c8a4c');dot(41,22,5,'#fff');line([[39,30],[35,43],[44,52],[43,62]],'#fff',5);line([[35,43],[27,56]],'#fff',5);line([[30,34],[39,31],[50,38]],'#fff',4);text('非常口',122,32,29,'#0c8a4c',96);text('EXIT',122,56,17,'#0c8a4c')})
 zone('qr',(w)=>{box(0,0,w,w,'#fff');for(let i=0;i<19;i++)for(let j=0;j<19;j++)if(rnd()<.45)box(7+i*3,7+j*3,3,3,'#232323')})
 zone('notice',(w,h)=>{box(0,0,w,h,'#b22b33');box(7,7,w-14,h-14,'#fbf9f4');lines(20,28,80,4,11,'#8e3c40',3);hoop(60,102,21,'#b22b33',4);lines(20,138,80,2,10,'#8c8782')})
 // 10 1階天井の「笑顔の写真」パネル。肖像は写さず、背景色と人数・姿勢の配列だけを描く。
 ;[['#c5cf49','#fff',2],['#f2ece0','#c23a32',1],['#e4b13d','#eee5d2',2],['#d1572f','#fff5e4',1],['#7c9dac','#f1e9da',3],['#e8d6b8','#a63b38',2]].forEach(([bg,cloth,n],j)=>zone('smile'+(j+1),(w,h)=>{
  box(0,0,w,h,bg);for(let i=0;i<n;i++){const x=w*(i+1)/(n+1)+(j%2?9:-7),y=62+(i*13+j*7)%14,r=26-n*2
   poly([[x-r*1.8,h],[x-r*1.2,y+r],[x+r*1.2,y+r],[x+r*1.8,h]],cloth);dot(x,y,r,'#e0b392',r*1.13);dot(x,y-r*.62,r*1.07,'#2a2220',r*.62);dot(x+r*.18,y+r*.16,r*.7,'rgba(255,226,200,.35)',r*.8);dot(x-r*.42,y+r*.1,r*.42,'rgba(120,62,44,.18)',r*.8)}
  dot(w*.5,h-14,24,'#f6f1e6',9);dot(w*.5,h-20,15,['#a35331','#76923e','#d39a3a'][j%3],8)
 }))
 zone('craft',(w,h)=>{box(0,0,w,h,'#232b44');for(let i=0;i<8;i++)dot(48+15*Math.cos(i*.785),30+15*Math.sin(i*.785),4,'#e3d6a9');dot(48,30,5,'#e3c742');text('全国菓子工業組合連合会',194,31,23,'#f5f1e4',244)})
 zone('craftsign',(w,h)=>{box(0,0,w,h,'#c9a566');text('作品は和菓子の材料で作られています',w/2,h/2+1,18,'#2c2018',310,serif,600)})
 // 宴ボックスの右上。コーヒー用ミルクの蓋を並べた面。蓋の個々の絵柄は写真で読めないため、色の配列だけ。
 zone('lids',(w,h)=>{
  box(0,0,w,h,'#f4f0e6')
  const tone=['#b3342f','#e2b13f','#47714d','#33508c','#8c5a3a','#d9d3c2','#c9788a','#5d9aa8','#3d3431','#e88a3c']
  for(let j=0;j<12;j++)for(let i=0;i<14;i++){const x=13+i*23.4,y=15+j*27.2,k=tone[(i*7+j*3+((i*j)%5))%10];box(x-8,y-9,17,19,k,3);dot(x+.5,y-1,5,j%2?'#f7ecd6':'#efe3c2',4)}
  dot(165,142,62,'#d3222a',48);poly([[122,172],[208,172],[165,226]],'#d3222a');text('スジャータ',165,132,25,'#fff',112);text('めいらく',165,160,19,'#fff',84)
 })
 zone('chibo',(w,h)=>{box(0,0,w,h,grad(0,0,w,h,'#24262a','#3b3e42'));for(const [x,s]of [[222,'千'],[266,'房']]){c.strokeStyle='#e2382f';c.lineWidth=3;c.strokeRect(x-20,16,40,42);text(s,x,38,31,'#ff4a3c',38,brush,900)};box(268,146,50,17,'#f0eee8')})
 // 2階の天井に巡らせた布。焼き菓子と麺、手仕事の写真柄を色面で描き直す。
 zone('cloth1',(w,h)=>{
  box(0,0,w,h,grad(0,0,w,0,'#b8aba0','#d4c6b8','#8c7b70','#4b3b34'))
  for(let i=0;i<5;i++){const x=64+i*122,y=76+(i%2)*9;poly([[x-38,y+4],[x+38,y+4],[x+28,y+52],[x-28,y+52]],['#c98f58','#b97844'][i%2]);for(let j=0;j<6;j++)line([[x-32+j*13,y+6],[x-25+j*10,y+50]],'#8f5a33',2);dot(x,y-4,45,['#f3e4d3','#eec3bb','#e7c46b'][i%3],20);dot(x,y-19,32,['#fbf1e4','#f5d9d2','#f0d58d'][i%3],15);dot(x+2,y-32,17,'#fdf6ea',9);dot(x+5,y-40,7,['#c33c3c','#a53250','#7c4b2c'][i%3])}
  dot(814,98,176,'#efe9df',62);for(let i=0;i<90;i++){const a=rnd()*6.28,x=814+Math.cos(a)*rnd()*132,y=88+Math.sin(a)*rnd()*36;line([[x-25,y+rnd()*12],[x,y-10*rnd()],[x+25,y+rnd()*12]],['#e3a03c','#d0702b','#eec368'][i%3],4,true)};for(let i=0;i<22;i++)dot(716+rnd()*196,58+rnd()*52,6,i%2?'#5f8a3a':'#c13d2b',4)
 })
 zone('cloth2',(w,h)=>{
  box(0,0,w,h,grad(0,0,w,0,'#8d8177','#c8baa9','#ded3c5','#a3968c'))
  for(const [x,f]of [[170,1],[352,-1],[646,1],[838,-1]]){c.save();c.translate(x,48);c.scale(f,1);poly([[-96,-50],[-20,-52],[40,8],[36,42],[-14,52],[-52,18]],'#d9a98a');for(let i=0;i<4;i++)line([[8+i*9,6+i*8],[56-i*3,20+i*10]],i%2?'#cf9c7c':'#e2b699',13);line([[0,38],[40,60]],'#c48f70',12);c.restore()}
  dot(262,98,96,'#f1e6d2',29);box(590,86,300,30,'#ead9b8',14);for(let i=0;i<7;i++)dot(606+i*44,96,17,'#f4e9d1',12);dot(498,86,66,'#a9896a',24);dot(498,78,58,'#f5edde',16)
 })
 // 茶室の投影。日本の風景のうち、来場写真で確認した夕映えの山並みを静止画として描く。
 zone('view',(w,h)=>{
  box(0,0,w,h,grad(0,0,0,h,'#c3b6b4','#e3c2ae','#dcb2ac','#a69abb','#7f83b6'));dot(300,30,150,'rgba(255,240,215,.33)',34)
  poly([[0,128],[70,118],[132,128],[190,124],[262,136],[330,132],[400,146],[470,150],[w,143],[w,h],[0,h]],'#7f86b4');poly([[0,146],[90,138],[170,150],[260,154],[350,164],[440,162],[w,172],[w,h],[0,h]],'#6d76a8')
  dot(288,136,15,'rgba(255,248,232,.9)',2.6);for(let i=0;i<8;i++)box(0,170+i*6,w,1.4,'rgba(214,205,226,.16)')
 })
 zone('hciblack',(w,h)=>{box(0,0,w,h,'#1c191b');text('HCI',98,36,38,'#e9e9e9',80,sans,700);line([[18,56],[30,20],[40,30],[34,56]],'#e9e9e9',4)})
 zone('ev',(w,h)=>{box(0,0,w,h,'#f6f6f3',8);text('EV',w/2,h/2,30,'#26282c')})
 return canvas
}
export function sheet(mobile){
 const texture=new T.Texture()
 texture.anisotropy=mobile?4:8
 let level=0
 return {
  texture,
  // 遠くでは縮小版、館内では原寸。作画は最初に見えたときだけ。
  watch(mesh,center){
   mesh.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
    if(material!==mesh.material)return
    const e=camera.matrixWorld.elements,d=Math.hypot(e[12]-center[0],e[14]-center[2])
    const next=d<(level===2?25:19)?2:1
    if(next===level)return
    if(level)texture.dispose()
    texture.image=draw(next===1?.25:mobile?.75:1.25)
    level=next;fixedPrint(texture);texture.needsUpdate=true
   }
  },
  dispose(){texture.dispose();texture.image=null}
 }
}
