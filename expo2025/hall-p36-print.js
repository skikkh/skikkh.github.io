// P36 北欧館の文字と印刷面。館内写真と来場映像で読めた文だけを新しく組む。
// 未読: 廃棄物の台の見出し、食の台の和文見出し、水の掲示の手に隠れた行頭。これらは描かない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const S=2048
export const at={
 green:[0,0,760,120],life:[770,0,470,120],move:[1250,0,560,120],
 energyName:[0,130,400,72],foodName:[820,130,520,72],healthName:[1350,130,440,72],
 societyName:[0,210,320,72],designName:[330,210,380,72],mobilityName:[720,210,380,72],digitalName:[1110,210,360,72],cityName:[1480,210,560,72],
 energy:[0,290,392,244],waste:[400,290,392,244],food:[800,290,392,244],health:[1200,290,392,244],society:[1600,290,392,244],
 design:[0,540,392,244],mobility:[400,540,392,244],digital:[800,540,392,244],city:[1200,540,392,244],intro:[1600,540,392,244],
 goals:[0,800,620,620],thanks:[630,800,760,420],powered:[1400,800,420,640],exit:[630,1230,330,190],water:[970,1230,330,220],
 eventExit:[1830,800,72,440],entrance:[1906,800,66,250],exitMark:[1976,800,66,210],shop:[1830,1250,100,560],foodbar:[1940,1250,100,590],
 bar:[1630,1455,190,150],aarke:[1630,1610,190,220],moomin:[1630,1840,190,110]
}
export const prints=Array.from({length:12},(_,i)=>[(i%6)*271,1455+Math.floor(i/6)*200,266,194])
const face='"Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
const white='#f7f5f0'
// 十字旗。協会の掲出順（丁・芬・氷・諾・瑞）は来場写真の並びに従う。
function flag(c,k,x,y,h){
 const [w,bg,cross,inner]=[[37/28,'#c8102e','#fff'],[18/11,'#fff','#003580'],[25/18,'#02529c','#fff','#dc1e35'],[22/16,'#ba0c2f','#fff','#00205b'],[16/10,'#006aa7','#fecc02']][k]
 const W=h*1.5,v=W*[.38,.34,.36,.36,.375][k],a=h*[.14,.27,.22,.25,.2][k]
 c.fillStyle=bg;c.fillRect(x,y,W,h);c.fillStyle=cross
 c.fillRect(x+v-a/2,y,a,h);c.fillRect(x,y+h/2-a/2,W,a)
 if(inner){c.fillStyle=inner;c.fillRect(x+v-a/4,y,a/2,h);c.fillRect(x,y+h/2-a/4,W,a/2)}
 return W
}
export function printing(mobile){
 const board=document.createElement('canvas'),ratio=mobile?.5:1
 board.width=board.height=S*ratio
 const c=pen(board.getContext('2d'),letters)
 c.scale(ratio,ratio)
 let seed=3609
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function text(t,x,y,size,o={}){
  c.font=(o.weight??600)+' '+size+'px '+face;c.fillStyle=o.ink??white;c.textAlign=o.align??'left';c.textBaseline='alphabetic'
  o.fit?c.fillText(t,x,y,o.fit):c.fillText(t,x,y)
 }
 function stroke(points,width=4,ink=white,close=false){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
  c.lineWidth=width;c.strokeStyle=ink;c.lineJoin=c.lineCap='round';c.stroke()
 }
 const loop=(x,y,rx,ry=rx,width=4,ink=white)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.lineWidth=width;c.strokeStyle=ink;c.stroke()}
 const pair=(r,ja,en,size,align='left')=>{
  const x=align==='right'?r[0]+r[2]-8:r[0]+8
  text(ja,x,r[1]+r[3]*.43,size,{align,weight:500,fit:r[2]-16});text(en,x,r[1]+r[3]*.88,size*1.02,{align,weight:700,fit:r[2]-16})
 }
 pair(at.green,'環境にやさしく、循環する経済','Green Transition & Circular Economy',42,'right')
 pair(at.life,'暮らしと健康','Lifestyle & Wellbeing',42)
 pair(at.move,'移動とデジタルのつながり','Mobility & Connectivity',42)
 // この見出しは写真の枠で行末が切れている。読めた字だけを置く。
 pair(at.energyName,'環境にやさし','Green',28)
 text('Food, Food Technology & Safety',at.foodName[0]+8,at.foodName[1]+63,28,{fit:504,weight:700})
 pair(at.healthName,'健康とライフサイエンス','Health & Life Science',28)
 pair(at.societyName,'北欧の社会','Nordic Society',28)
 pair(at.designName,'デザインとイノベーション','Design & Innovation',28)
 pair(at.mobilityName,'未来の移動のカタチ','Future Mobility',28)
 pair(at.digitalName,'デジタル環境','Digital Connectivity',28)
 pair(at.cityName,'スマートシティと都市デザイン','Smart Cities & Urban Design',28)
 // 9台の待機画面。環状の光の粒と、設計報告書に載る設問。映像の線画は題材の分かる範囲の静止画。
 const ask={energy:['北欧ではどんなグリーンエネルギーが使われているの？','What are the green energy sources in the Nordics?'],waste:['北欧ではゴミをどのように扱っているの？','How do the Nordics deal with waste?'],
  food:['','Why is Nordic food so excellent?'],health:['','What does it mean to live in a society built on trust?'],society:['','What is the basis of equality in the Nordics?'],design:['','Why is Nordic Design so excellent?'],
  mobility:['','What will Nordic mobility look like in the future?'],digital:['','How advanced is digital connectivity in the Nordics?'],city:['','How do the Nordics bring urban spaces alive?']}
 for(const [k,[ja,en]] of Object.entries(ask)){
  const [x,y,w,h]=at[k],g=c.createLinearGradient(x,y,x+w,y+h)
  g.addColorStop(0,'#16344a');g.addColorStop(.6,'#0c1c30');g.addColorStop(1,'#1d4158');c.fillStyle=g;c.fillRect(x,y,w,h)
  for(let i=0;i<760;i++){
   const a=rnd()*7,r=.39*h+(rnd()+rnd()+rnd()-1.5)*8
   c.fillStyle='rgba(240,248,255,'+(.45+.55*rnd())+')';c.fillRect(x+w/2+r*Math.cos(a),y+h/2+r*Math.sin(a),1+rnd()*2,1+rnd()*2)
  }
  if(ja)text(ja,x+w/2,y+h/2-3,13,{align:'center',weight:700,fit:176})
  text(en,x+w/2,y+h/2+(ja?14:5),12.5,{align:'center',weight:700,fit:180})
 }
 {// 前室右側の画面。来場写真の静止文と冬の枝。
  const [x,y,w,h]=at.intro;c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  c.fillStyle='#7f9bb8';c.fillRect(x,y,w,h)
  for(let i=0;i<90;i++){
   let a=x+rnd()*w,b=y+h;const lean=rnd()*1.2-.6
   for(let j=0;j<9;j++){const u=a+lean*14+rnd()*10-5,v=b-18-rnd()*18;stroke([[a,b],[u,v]],3-j*.27,i%3?'#1c2636':'#c9d8e6');a=u;b=v}
  }
  for(const [t,j] of [['ノルディック・サークルと考える、',0],['よりグリーンな未来',1],['The Nordic Circle of Trust,',2],['Reimagining a greener future for all',3]])text(t,x+w/2,y+94+j*29,21,{align:'center',weight:700,fit:330})
  c.restore()
 }
 {// SDGs の掲示。17の目標は国連の図記号の題材を単純な線で組む。
  const [x,y,w]=at.goals
  c.fillStyle='#0d0f12';c.fillRect(x,y,w,620)
  text('SUSTAINABLE',x+14,y+34,25,{weight:800});text('DEVELOPMENT',x+14,y+60,25,{weight:800});text('GOALS',x+216,y+60,55,{weight:800})
  text('北欧各国は、地域間または国際的な取り組みを通じて、',x+14,y+97,24,{weight:500,fit:580})
  text('国連の持続可能な開発目標（SDGs）の達成を目指しています',x+14,y+127,24,{weight:500,fit:590})
  text('The Nordics Will Continue to Pursue the UN SDGs through',x+14,y+159,22,{weight:700,fit:580})
  text('Regional and International Collaborations with a Global Scope.',x+14,y+187,22,{weight:700,fit:590})
  const ink='#15181c'
  for(let i=0;i<17;i++){
   const X=x+12+(i%6)*101,Y=y+210+Math.floor(i/6)*137
   c.fillStyle='#d9dadb';c.fillRect(X,Y,92,104)
   text(String(i+1),X+6,Y+24,23,{ink,weight:800})
   const u=X+46,v=Y+66,l=p=>stroke(p.map(([a,b])=>[u+a,v+b]),5,ink),o=(a,b,r,s=r)=>loop(u+a,v+b,r,s,5,ink)
   if(i===0||i===9)for(let j=-2;j<3;j++){o(j*15,-15,4);l([[j*15,-6],[j*15,17]])}
   else if(i===1){l([[-27,0],[27,0],[17,20],[-17,20],[-27,0]]);for(const a of [-9,0,9])l([[a,-9],[a+3,-16],[a,-23]])}
   else if(i===2)l([[-34,0],[-14,0],[-5,-20],[6,18],[14,0],[34,0]])
   else if(i===3){l([[0,-14],[-28,-19],[-28,14],[0,19],[28,14],[28,-19],[0,-14],[0,19]])}
   else if(i===4){o(-3,0,15);l([[8,-11],[22,-25]]);l([[-3,15],[-3,29]]);l([[-10,22],[4,22]])}
   else if(i===5){l([[-16,-20],[16,-20],[12,22],[-12,22],[-16,-20]]);l([[0,-8],[0,9]])}
   else if(i===6){o(0,0,11);for(let j=0;j<8;j++){const a=j*Math.PI/4;l([[18*Math.cos(a),18*Math.sin(a)],[27*Math.cos(a),27*Math.sin(a)]])}}
   else if(i===7){for(let j=0;j<4;j++)l([[-22+j*13,20],[-22+j*13,8-j*7]]);l([[-26,0],[-8,-16],[4,-8],[26,-26]])}
   else if(i===8){l([[0,-22],[20,-11],[20,11],[0,22],[-20,11],[-20,-11],[0,-22]]);l([[-20,-11],[0,0],[20,-11]]);l([[0,0],[0,22]])}
   else if(i===10){l([[-28,20],[-28,-6],[-12,-6],[-12,20]]);l([[-4,20],[-4,-22],[12,-22],[12,20]]);l([[18,20],[18,2],[29,2],[29,20]])}
   else if(i===11){o(-13,0,13);o(13,0,13)}
   else if(i===12){c.beginPath();c.ellipse(u,v,29,15,0,0,7);c.lineWidth=5;c.strokeStyle=ink;c.stroke();o(0,0,9)}
   else if(i===13){l([[-26,0],[-8,-12],[14,0],[28,-11],[28,11],[14,0],[-8,12],[-26,0]])}
   else if(i===14){l([[0,24],[0,-2]]);o(0,-12,14);l([[-26,24],[26,24]])}
   else if(i===15){l([[-24,14],[2,14],[24,-12]]);o(-6,-6,11,8)}
   else for(let j=0;j<5;j++){const a=j*Math.PI*.4;o(11*Math.sin(a),-11*Math.cos(a),12)}
  }
 }
 {// 出口通路の黒い掲示。
  const [x,y,w,h]=at.thanks;c.fillStyle='#14110f';c.fillRect(x,y,w,h)
  for(let i=0;i<5;i++)flag(c,i,x+40+i*140,y+34,78)
  text('北欧パビリオンからあなたへ',x+w/2,y+190,43,{align:'center',weight:700})
  text('From the Nordic Pavilion to You',x+w/2,y+240,43,{align:'center',weight:700,fit:700})
  for(const [t,j] of [['信頼と協力が、',0],['より良い未来を描くための力となります',1],['Trust and Collaboration',2],['Will Help Us Reimagine a Better Future.',3]])text(t,x+215,y+282+j*31,22,{align:'center',weight:j<2?500:700,fit:374})
  for(const [t,j] of [['ご参加ありがとうございました。',0],['Thank You for Being Part of',1],['the Nordic Circle!',2]])text(t,x+576,y+290+j*32,22,{align:'center',weight:j?700:500,fit:320})
 }
 {// 入口左の運営表示。
  const [x,y,w,h]=at.powered;c.fillStyle='#4a4341';c.fillRect(x,y,w,h)
  text('ノルディック・サークルは、',x+w/2,y+76,28,{align:'center',weight:700});text('北欧５カ国によって運営されています。',x+w/2,y+116,28,{align:'center',weight:700,fit:388})
  text('The Nordic Circle is',x+w/2,y+186,38,{align:'center',weight:700});text('Powered by',x+w/2,y+232,38,{align:'center',weight:700})
  for(let i=0;i<5;i++)flag(c,i,x+58+i*63,y+272,36)
  const blue='#2f7fd6'
  for(const [t,j] of [['北欧閣僚理事会',0],['Nordic Council',1],['of Ministers',2]])text(t,x+158,y+[392,452,484][j],27,{ink:blue,weight:700})
  for(const v of [383,453]){loop(x+122,y+v,21,21,4,blue);for(let i=0;i<4;i++)stroke([[x+109+i*7,y+v+12],[x+121+i*3,y+v-15]],3,blue);stroke([[x+106,y+v+10],[x+138,y+v+10]],3,blue)}
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  c.fillStyle='#8c7476';for(let i=0;i<7;i++){c.beginPath();c.ellipse(x+70+i*25,y+h-8-22*Math.sin(i*.9+.5),26,38,.6*(i-3),0,7);c.fill()}
  c.restore()
 }
 {const [x,y]=at.exit;text('出口',x+186,y+74,62,{weight:500});text('<<<',x+6,y+160,72,{weight:500,fit:128});text('Exit',x+148,y+160,78,{weight:700})}
 {// 無料の水の掲示。手で隠れた行頭を空けて、読めた語だけを原位置に置く。
  const [x,y,w,h]=at.water,k='#2c2825',r='#c4202a';c.fillStyle='#f3f0ea';c.fillRect(x,y,w,h)
  text('Join the recycling journey!',x+w/2,y+36,22,{align:'center',ink:k});text('リサイクルにご協力下さい！',x+w/2,y+62,20,{align:'center',ink:k})
  text('Free Tetrapak bottled water!!',x+w/2,y+90,21,{align:'center',ink:k});text('パック製の',x+58,y+120,19,{ink:k});text('お水を無料配布中',x+150,y+121,21,{ink:r,weight:800,fit:166})
  text('お持ちになりお進み下さい',x+88,y+149,19,{ink:k,fit:226});text('are the same water',x+116,y+176,19,{ink:k});text('お水は全て同じです',x+96,y+203,20,{ink:r,weight:800})
 }
 function upright(r,lines,size,front=''){// 縦の案内は横組みを右へ90度回した納まり。
  const [x,y,w,h]=r;c.save();c.translate(x+w,y);c.rotate(Math.PI/2)
  lines.forEach((t,i)=>text(t,10+(front?66:0),w*(i+.78)/lines.length,size,{weight:i?700:500,fit:h-20-(front?66:0)}))
  if(front)text(front,8,w*.42,size,{weight:500});c.restore()
 }
 upright(at.eventExit,['イベント出口','Event Exit'],33);upright(at.entrance,['入口','Entrance'],32);upright(at.exitMark,['出口','Exit'],32)
 upright(at.shop,['ノルディック・ショップ','The Nordic Shop'],46);upright(at.foodbar,['ノルディック・フードバー','The Nordic Food Bar'],44,'<<<')
 {const [x,y,w,h]=at.bar;c.fillStyle='#cfa878';c.fillRect(x,y,w,h);const k='#6b4a2c'
  for(const [t,i] of [['THE',0],['NORDIC',1],['FOOD BAR',2]])text(t,x+8,y+24+i*17,17,{ink:k,weight:800});loop(x+116,y+26,11,11,3,k);text('Nordic',x+134,y+24,14,{ink:k});text('Circle',x+134,y+40,14,{ink:k})
  text('THE HELSINKI',x+52,y+128,13,{ink:k});text('DISTILLING CO.',x+52,y+143,13,{ink:k});stroke([[x+22,y+118],[x+40,y+118],[x+24,y+131],[x+40,y+143],[x+22,y+143]],3,k)}
 {const [x,y,w,h]=at.aarke;c.fillStyle='#eceded';c.fillRect(x,y,w,h);text('aarke',x+w/2,y+38,31,{align:'center',ink:'#26282a',weight:700});c.fillStyle='#55585b';c.fillRect(x+80,y+70,26,120);c.fillRect(x+80,y+66,62,20);c.fillRect(x+66,y+186,72,10)}
 {const [x,y,w,h]=at.moomin;c.fillStyle='#17181a';c.fillRect(x,y,w,h);text('MOOMIN',x+w/2,y+46,35,{align:'center',weight:900,fit:160});text('by',x+w/2,y+66,14,{align:'center'});text('Nordic Buddies',x+w/2,y+92,22,{align:'center',weight:500})}
 // 紙に刷られた白黒写真。会期写真で題材が判別できたものを、輪郭と濃淡だけの独自の図に置き換える。
 const scenes=[
  (x,y)=>{for(let i=0;i<9;i++)stroke([[x+60+i*20,y+140-i*3],[x+66+i*20,y+118-i*3]],6,'#1d1d1d');stroke([[x,y+150],[x+266,y+104]],2,'#777')}, // 雪の斜面を登る列
  (x,y)=>{stroke([[x,y+70],[x+60,y+34],[x+120,y+62],[x+200,y+26],[x+266,y+58]],30,'#6d6d6d');c.fillStyle='#262626';c.fillRect(x+92,y+92,92,14);c.fillRect(x+126,y+68,34,24)}, // 船と山
  (x,y)=>{for(const a of [80,170])loop(x+a,y+130,31,31,5,'#1b1b1b');stroke([[x+80,y+130],[x+112,y+84],[x+154,y+84],[x+170,y+130],[x+122,y+130],[x+112,y+84]],5,'#1b1b1b');for(const a of [112,165]){c.fillStyle='#2b2b2b';c.beginPath();c.ellipse(x+a,y+48,20,40,0,0,7);c.fill()}}, // 自転車の二人
  (x,y)=>{c.fillStyle='#444';c.fillRect(x,y+104,266,90);for(const [a,b] of [[70,96],[120,62],[158,82],[196,112]]){c.fillStyle='#202020';c.beginPath();c.ellipse(x+a,y+b,9,24,.5-a*.004,0,7);c.fill();loop(x+a+5,y+b-31,6,6,7,'#202020')}}, // 水辺へ飛び込む人々
  (x,y)=>{c.fillStyle='#1f1f1f';for(const [a,b,r] of [[92,92,42],[172,104,40]]){c.beginPath();c.arc(x+a,y+b-28,r*.62,0,7);c.fill();c.beginPath();c.ellipse(x+a,y+b+52,r*1.25,r*1.3,0,0,7);c.fill()}}, // 寄り添う二人
  (x,y)=>{c.fillStyle='#2a2a2a';c.beginPath();c.ellipse(x+170,y+104,44,20,0,0,7);c.fill();for(const a of [140,156,186,202])stroke([[x+a,y+112],[x+a,y+158]],6,'#2a2a2a');stroke([[x+212,y+92],[x+230,y+62],[x+246,y+66]],10,'#2a2a2a');stroke([[x+228,y+60],[x+214,y+30],[x+204,y+42]],4,'#2a2a2a');c.fillRect(x+66,y+70,22,84)}, // トナカイと人
  (x,y)=>{c.fillStyle='#3a3a3a';c.beginPath();c.arc(x+130,y+84,46,0,7);c.fill();c.fillStyle='#777';c.beginPath();c.ellipse(x+130,y+92,28,33,0,0,7);c.fill();c.fillStyle='#262626';c.fillRect(x+54,y+138,154,56)}, // 帽子の人
  (x,y)=>{c.fillStyle='#2f2f2f';c.fillRect(x,y+128,266,66);for(let i=0;i<9;i++){c.beginPath();c.arc(x+26+i*27,y+104+8*Math.sin(i*2),11,0,7);c.fill()}}, // 食卓を囲む人々
  (x,y)=>{c.fillStyle='#303030';for(let i=0;i<5;i++)c.fillRect(x+20+i*48,y+60+(i%3)*18,38,100);c.fillStyle='#bcbcbc';for(let i=0;i<20;i++)c.fillRect(x+28+(i%5)*48,y+92+Math.floor(i/5)*18,9,9)}, // 港の家並み
  (x,y)=>{for(let i=0;i<8;i++){c.beginPath();c.arc(x+240,y+190,40+i*24,3.2,4.7);c.lineWidth=6;c.strokeStyle=i%2?'#777':'#444';c.stroke()}c.fillStyle='#222';c.fillRect(x+120,y+66,9,25)}, // 畝と人影
  (x,y)=>{c.fillStyle='#262626';for(const a of [86,150]){c.beginPath();c.ellipse(x+a,y+100,17,44,0,0,7);c.fill();c.beginPath();c.arc(x+a,y+44,13,0,7);c.fill()}stroke([[x+100,y+92],[x+136,y+92]],8,'#262626')}, // 手をつなぐ二人
  (x,y)=>{c.fillStyle='#2c2c2c';c.beginPath();c.moveTo(x+40,y+190);c.lineTo(x+130,y+30);c.lineTo(x+226,y+190);c.fill();for(let i=0;i<4;i++)stroke([[x+70+i*8,y+150-i*30],[x+194-i*14,y+150-i*30]],4,'#8a8a8a')} // 山の斜面
 ]
 prints.forEach(([x,y,w,h],i)=>{
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#bdbab4');g.addColorStop(1,'#7e7b77');c.fillStyle=g;c.fillRect(x,y,w,h)
  scenes[i](x,y)
  for(let j=0;j<2600;j++){c.fillStyle=rnd()<.5?'rgba(20,20,20,.18)':'rgba(240,238,230,.13)';c.fillRect(x+rnd()*w,y+rnd()*h,2.2,2.2)}
  c.restore()
 })
 const map=new T.CanvasTexture(board);map.anisotropy=4
 return map
}
