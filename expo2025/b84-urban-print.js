// 店内の文字と柄。文字は会期の写真で読めた語だけを描く。来場者の書き込みと値札は、個人の字を写さず
// 色の短い線と薄い帯の濃淡に留める。写真は貼らない。
import {fill,words,shape,dot,curve,jp} from './convenience-kit.js?v=0dacb4685f'
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',thin='"Avenir Next","Hiragino Sans","Noto Sans JP",sans-serif'
const ink='#c0192c'
const dice=n=>{let s=n;return ()=>{s=s*16807%2147483647;return s/2147483647}}
const bars=(c,x,y,w,n,gap,tone,h=gap*.42,r)=>{if(r)for(let i=0;i<n;i++)r()/* 読めない行。文字に見せかけないため描かない（未確認） */}
// 寄せ書きの壁。D 8.0〜16.2、y .3〜2.5 を描く。文字の位置は来場映像の約9〜12秒から解いた。
export const messageSize=[8.2,2.2]
function message(c,w,h){
 const m=w/messageSize[0],X=d=>(d-8)*m,Y=y=>(2.5-y)*m,r=dice(8401)
 fill(c,0,0,w,h,'#fff')
 const inks=['#3f8f6d','#2f5fa8','#c9483f','#7a58a5','#d9a52e','#3a3d42','#d9739a','#4f9fc0']
 // 書き込みは手前（Dの小さい側）ほど密。字形は作らない。
 for(let i=0;i<560;i++){
  const d=8.25+7.3*Math.pow(r(),1.15),y=.42+1.36*r();if(d>10.95&&y>.52&&y<1.14||d<12.25&&y>1.44)continue
  const tone=inks[Math.floor(r()*8)],n=2+Math.floor(r()*5),s=.018+.03*r()*r();c.globalAlpha=.42+.34*r()
  let x=X(d);for(let j=0;j<n;j++){const a=s*m*(.5+r()),b=s*m*(r()-.5);curve(c,[[x,Y(y)+b],[x+a*.6,Y(y)-b*1.4,x+a,Y(y)+b*.5]],tone,1+1.3*r());x+=a*1.35}
 }
 c.globalAlpha=1
 words(c,'すごいをシェアする',X(8.42),Y(1.9),.42*m,ink,{face:mincho,weight:800,max:3.72*m})
 words(c,'「すごいをシェアする」ことで、ファッションを通じたエンターテイメントを届け、人々に勇気と楽しさを提供します。',X(8.44),Y(1.68),.082*m,ink,{face:mincho,weight:600,max:3.9*m})
 words(c,'私たちらしく面白いことに挑戦し、単なる小売店を超えた存在を目指します。',X(8.44),Y(1.52),.098*m,ink,{face:mincho,weight:700,max:3.35*m})
 words(c,'SUGO SHARE “SUGOI”',X(11.1),Y(.82),.385*m,ink,{face:thin,weight:'italic 800',max:3.86*m})
 words(c,'By sharing',X(11.12),Y(.7),.075*m,ink,{face:thin,weight:600});bars(c,X(11.57),Y(.745),2.6*m,1,1,'rgba(192,25,44,.42)',.03*m)
 words(c,'We challenge',X(11.12),Y(.595),.075*m,ink,{face:thin,weight:600});bars(c,X(11.68),Y(.64),2.1*m,1,1,'rgba(192,25,44,.42)',.03*m)
}
// 赤い壁の英字。線の端が直線の細い書体を線で描く。
const strokes={
 U:[.74,[[.05,0],[.05,.62],[.05,1.02,.37,1],[.69,1,.69,.62],[.69,0]]],
 R:[.68,[[.07,1],[.07,.02],[.3,.02],[.58,.04,.58,.27],[.58,.52,.3,.54],[.09,.54]],[[.3,.54],[.66,1]]],
 B:[.66,[[.07,.98],[.07,.02],[.3,.02],[.53,.04,.53,.24],[.53,.46,.3,.47],[.09,.47]],[[.3,.47],[.6,.5,.6,.73],[.6,.98,.3,.98],[.07,.98]]],
 A:[.82,[[.03,1],[.4,.0],[.79,1]],[[.16,.68],[.65,.68]]],
 N:[.8,[[.07,1],[.07,.02],[.71,.98],[.71,0]]],
 E:[.6,[[.55,.02],[.07,.02],[.07,.98],[.56,.98]],[[.07,.48],[.5,.48]]],
 S:[.58,[[.5,.08],[.36,0,.26,.02],[.06,.05,.08,.25],[.1,.4,.29,.48],[.52,.58,.52,.76],[.5,.98,.25,.99],[.12,.99,.04,.92]]],
 C:[.76,[[.71,.1],[.55,.0,.42,.02],[.06,.05,.05,.5],[.06,.96,.43,.98],[.58,1,.72,.9]]],
 H:[.78,[[.07,0],[.07,1]],[[.7,0],[.7,1]],[[.07,.48],[.7,.48]]]
}
function title(c,w,h){
 fill(c,0,0,w,h,'#fff')
 const text='URBAN RESEARCH',gap=.115,total=[...text].reduce((s,q)=>s+(q===' '?.3:strokes[q][0]+gap),-gap),top=h*.06,size=h*.88,k=(w*.985)/(total*size)
 let x=w*.0075
 for(const q of text){
  if(q===' '){x+=.3*size*k;continue}
  const [a,...lines]=strokes[q]
  c.inkShapes=1;for(const l of lines)curve(c,l.map(p=>p.map((v,i)=>i%2?top+size*(.045+.91*v):x+v*size*k)),ink,size*.098);c.inkShapes=0
  x+=(a+gap)*size*k
 }
}
const panel='#c8283f'
function holes(nx,ny,edge,r){return (c,w,h)=>{fill(c,0,0,w,h,panel);c.fillStyle='rgba(92,8,22,.72)';for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=w*(edge+(1-2*edge)*i/(nx-1)),y=h*(edge+(1-2*edge)*j/(ny-1));c.fillRect(x-r,y-r,2*r,2*r)}}}
// 立体URの面。橙から赤へ、斜めの面取りのような明暗が放射する。
function flame(c,w,h){
 fill(c,0,0,w,h,'#dc2a26');const r=dice(77)
 for(const [x0,x1] of [[0,.45],[.54,1]])for(let i=0;i<13;i++){
  const a=i/13,b=a+.05+.05*r(),L=x0*w,W=(x1-x0)*w,cx=L+W*.5,cy=h*(.35+.3*(i%2))
  shape(c,[[cx,cy],[L+W*(i%2?1.05:-.05),h*a],[L+W*(i%2?1.05:-.05),h*b]],['#f0522e','#c11a26','#ee6a35','#b3152a'][i%4])
 }
 for(let i=0;i<7;i++)shape(c,[[w*(.03+i*.15),0],[w*(.07+i*.15),0],[w*(.06+i*.14),h*(.3+.4*r())]],i%2?'#f2743c':'#bd1a28')
}
function linen(c,w,h){
 fill(c,0,0,w,h,'#d5a878');const r=dice(31)
 for(let i=0;i<260;i++)fill(c,w*r(),h*r(),3+12*r(),1,r()>.5?'rgba(255,226,180,.24)':'rgba(120,74,40,.16)')
 for(const [t,y,s] of [['食はもう',.2,.19],['ファッションだ',.4,.16],['WEARABLE',.61,.17],['FOOD',.8,.2]])words(c,t,w/2,h*y,w*s*1.12,'#4b1d18',{align:'center',weight:900,max:w*.92})
 fill(c,0,h*.9,w,h*.1,'#dcb457');for(let i=0;i<34;i++)fill(c,w*i/34,h*.9,1.4,h*.1,'#a97f3a')
}
// 海の展示の柄。藻と砂の色の細かな面だけを散らし、写真は使わない。
function reef(c,w,h,tones,n,seed=5){fill(c,0,0,w,h,tones[0]);const r=dice(seed);for(let i=0;i<n;i++)dot(c,w*r(),h*r(),2+7*r(),1.5+4*r(),tones[1+Math.floor(r()*(tones.length-1))],3*r())}
function ocean(c,w,h){
 reef(c,w,h,['#33413e','#5d6f63','#8b8f78','#26302f','#4f7f86','#b1aa90','#3d5a4d'],620)
 words(c,'OCEANTECH',w*.09,h*.52,h*.4,'#f3f6f2',{face:'"DIN Alternate","Avenir Next",Arial,sans-serif',weight:800,max:w*.84})
 words(c,'海への愛を。',w*.09,h*.82,h*.23,'#f3f6f2',{weight:900})
}
// 通りから見える「OCEANTECH」の掲示。見出しと、色の面へ置き換えた写真枠、読めない説明の帯。
function bulletin(c,w,h){
 fill(c,0,0,w,h,'#e9f0f3');words(c,'OCEANTECH',w*.07,h*.075,w*.115,'#33413e',{weight:800,face:thin,max:w*.62});bars(c,w*.07,h*.1,w*.5,2,h*.016,'rgba(60,80,90,.4)')
 const blues=['#6fa3bf','#3d6f93','#9fc3d3','#2d5876','#7fb0a8'];const r=dice(12)
 for(let j=0;j<5;j++)for(let i=0;i<3;i++){const x=w*(.07+i*.3),y=h*(.16+j*.165),pic=(i*2+j)%5<3;if(pic){fill(c,x,y,w*.26,h*.1,blues[(i+j*2)%5]);for(let n=0;n<5;n++)shape(c,[[x+w*.26*r(),y+h*.1],[x+w*.26*r(),y+h*(.03+.05*r())],[x+w*.26*r(),y+h*.1]],blues[Math.floor(r()*5)])}bars(c,x,y+h*(pic?.111:.01),w*.24,pic?2:7,h*.014,'rgba(60,80,90,.38)')}
}
// 「アーバン博」の縦長の掲示。円の位置、縦の題字、上下の英字は正面写真で読める範囲。
function poster(c,w,h){
 fill(c,0,0,w,h,'#f7f6f3')
 for(const [x,y,q,t] of [[.2,.09,.13,'#e0564b'],[.74,.02,.14,'#4fa9d6'],[.93,.21,.13,'#e0564b'],[.05,.4,.14,'#4fa9d6'],[.5,.5,.3,'#dd4a40'],[.98,.62,.13,'#4fa9d6'],[.1,.7,.1,'#e0564b'],[.18,.86,.12,'#4fa9d6'],[.66,.95,.12,'#e0564b']])dot(c,w*x,h*y,w*q,w*q,t)
 const dark='#22242a';[...'アーバン博'].forEach((t,i)=>{const y=h*(.335+i*.085);if(t==='ー'){fill(c,w*.485,y-h*.062,w*.05,h*.07,dark)}else words(c,t,w*.51,y,w*.2,dark,{align:'center',weight:900})})
 words(c,'OSAKA',w*.68,h*.29,w*.095,dark,{weight:800,max:w*.28});words(c,'JAPAN',w*.68,h*.37,w*.095,dark,{weight:800,max:w*.28})
 for(let i=0;i<7;i++)fill(c,w*(.68+.04*(i%2)),h*(.4+i*.052),w*(.22-.03*(i%3)),h*.026,dark)
 for(const x of [.06,.17,.27])for(let i=0;i<9;i++)fill(c,w*x,h*(.23+i*.055),w*(.05+.015*(i%2)),h*(.03+.008*((i+x*100)%3)),dark)
 words(c,'URBAN RESEARCH',w*.04,h*.765,w*.105,dark,{weight:800,max:w*.92});words(c,'EXPO2025 STORE',w*.04,h*.815,w*.105,dark,{weight:800,max:w*.92})
}
function upright(c,text,x,y,size,tone){[...text].forEach((t,i)=>{if(t==='ー')fill(c,x-size*.055,y+(i-.82)*size,size*.11,size*.78,tone);else words(c,t,x,y+i*size,size,tone,{align:'center',weight:900})})}
function noren(c,w,h){
 fill(c,0,0,w,h,'#f2f1ec');for(let j=0;j<46;j++)for(const x of [.07,.17,.76,.86])if((j*7+x*100)%5>1)fill(c,w*x,h*(.03+j*.0205),w*.08,h*.012,'#26282d')
 fill(c,w*.27,h*.05,w*.46,h*.88,'#f6f5f1');upright(c,'アーバンリサーチ',w*.5,h*.15,h*.1,'#1c1d21')
}
function lantern(c,w,h){fill(c,0,0,w,h,'#f3ead2');for(let i=0;i<22;i++)fill(c,0,h*i/22,w,1.2,'rgba(150,130,90,.3)');for(const x of [.25,.75])upright(c,'アーバンリサーチ',w*x,h*.17,h*.108,'#1d1c1c')}
const u=(c,x,y,h,tone)=>{const s=h,q=(a,b)=>[x+a*s,y+b*s];shape(c,[q(0,0),q(.2,0),q(.2,.72),q(.24,.8),q(.36,.8),q(.36,0),q(.57,0),q(.57,1),q(.2,1),q(.08,.94),q(.01,.8)],tone)
 c.beginPath();[[.74,0],[1.08,0],[1.22,.05],[1.29,.17],[1.28,.4],[1.17,.52],[1.31,1],[1.09,1],[.99,.6],[.94,.6],[.94,1],[.74,1]].forEach((p,i)=>i?c.lineTo(...q(...p)):c.moveTo(...q(...p)));c.closePath();[[.94,.17],[.94,.42],[1.03,.42],[1.08,.36],[1.08,.22],[1.03,.17]].forEach((p,i)=>i?c.lineTo(...q(...p)):c.moveTo(...q(...p)));c.closePath();c.fillStyle=tone;c.fill('evenodd')}
function decal(c,w,h){c.clearRect(0,0,w,h);u(c,w*.28,h*.04,h*.6,'rgba(168,22,38,.93)');words(c,'URBAN RESEARCH',w/2,h*.95,h*.2,'rgba(150,24,38,.86)',{align:'center',weight:500,face:thin,max:w*.94})}
function pebbles(base,tones,n,seed){return (c,w,h)=>{fill(c,0,0,w,h,base);const r=dice(seed);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const s=w/n*(.34+.12*r());dot(c,(i+.5+.22*(r()-.5))*w/n,(j+.5+.22*(r()-.5))*h/n,s,s*(.85+.25*r()),tones[Math.floor(r()*tones.length)],r())}}}
function flowers(c,w,h){fill(c,0,0,w,h,'#f4f2ec');const r=dice(9);for(let i=0;i<30;i++){const x=(i%5+.5+.4*(r()-.5))*w/5,y=(Math.floor(i/5)+.5+.4*(r()-.5))*h/6;for(let j=0;j<4;j++)dot(c,x+4*Math.cos(j*1.7+i),y+4*Math.sin(j*1.7+i),3.4,1.9,'#34353a',j*1.7+i)}}
function floor(c,w,h){
 fill(c,0,0,w,h,'#fff');const r=dice(4001)
 for(let i=0;i<150;i++){const x=w*r(),y=h*r(),s=w*(.06+.17*r());for(const a of [-w,0,w])for(const b of [-h,0,h]){if(x+a+s<0||x+a-s>w||y+b+s<0||y+b-s>h)continue;const g=c.createRadialGradient(x+a,y+b,0,x+a,y+b,s),t=i%3?'120,108,92':'255,250,240';g.addColorStop(0,'rgba('+t+',.085)');g.addColorStop(1,'rgba('+t+',0)');c.fillStyle=g;c.fillRect(x+a-s,y+b-s,2*s,2*s)}}
}
function plywood(c,w,h){fill(c,0,0,w,h,'#dcb27c');const r=dice(61);for(let i=0;i<34;i++){const y=h*i/34;curve(c,[[0,y+4*r()],[w*.25,y+10*(r()-.5),w*.5,y+4*(r()-.5)],[w*.75,y+12*(r()-.5),w,y+4*r()]],r()>.4?'rgba(150,98,48,.32)':'rgba(255,226,170,.35)',1+1.6*r())}for(let i=0;i<5;i++){const x=w*r(),y=h*r();dot(c,x,y,7,4.5,'rgba(150,98,48,.35)');dot(c,x,y,3.6,2.4,'#7a4a24')}}
const slip=(c,w,h)=>{fill(c,0,0,w,h,'#f6f5f1');bars(c,w*.1,h*.14,w*.8,6,h*.13,'rgba(60,60,66,.42)')}
function exit(c,w,h){fill(c,0,0,w,h,'#0f8a53');fill(c,w*.56,h*.16,w*.2,h*.68,'#f2f7f2');dot(c,w*.42,h*.26,h*.09,h*.09,'#f2f7f2');for(const l of [[[.4,.38],[.33,.58]],[[.4,.42],[.52,.5]],[[.33,.58],[.44,.7],[.4,.86]],[[.33,.58],[.24,.78]],[[.39,.42],[.29,.46]]])curve(c,l.map(([x,y])=>[x*w,y*h]),'#f2f7f2',h*.1);shape(c,[[w*.06,h*.5],[w*.17,h*.28],[w*.17,h*.72]],'#f2f7f2')}
function display(c,w,h){fill(c,0,0,w,h,'#0b1523');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4f8eb4');g.addColorStop(.55,'#1d4f78');g.addColorStop(1,'#0b2338');c.fillStyle=g;c.fillRect(w*.02,h*.03,w*.96,h*.94);const r=dice(3);for(let i=0;i<14;i++)curve(c,[[w*r(),h*.05],[w*r(),h*.5,w*r(),h*.95]],'rgba(170,215,235,.1)',5*r()+2)}
function okini(c,w,h){fill(c,0,0,w,h,'#efe5cf');['rgba(47,103,172,.28)','rgba(47,103,172,.4)','#2f67ac','rgba(47,103,172,.4)','rgba(47,103,172,.28)'].forEach((t,i)=>words(c,'OOKINI',w/2,h*(.3+i*.12),w*.18,t,{align:'center',weight:800,max:w*.62}))}
function backprint(c,w,h){c.fillStyle='#f3f2ee';c.fillRect(0,0,w,h);const dark='#26272b';[...'アーバン博'].forEach((t,i)=>t==='ー'?fill(c,w*.47,h*(.23+i*.0),w*.06,h*.13,dark):words(c,t,w*.5,h*(.18+i*.175),w*.2,dark,{align:'center',weight:900}));for(const x of [.08,.2,.72,.84])for(let i=0;i<11;i++)fill(c,w*x,h*(.05+i*.083),w*.09,h*(.035+.02*((i*3+x*50)%2)),dark)}
function figure(c,w,h){fill(c,0,0,w,h,'#a69d8c');const r=dice(15);bars(c,w*.14,h*.05,w*.72,1,1,'#2e2c2a',h*.06);for(let i=0;i<44;i++){const a=r()*6.3,q=r();dot(c,w*(.5+.26*q*Math.cos(a)),h*(.56+.34*q*Math.sin(a)),w*(.03+.06*r()),h*(.02+.05*r()),i%4?'#2b2a29':'#7c7465',a)}}
function tees(c,w,h){fill(c,0,0,w,h,'#f1efe9');const r=dice(23);for(let j=0;j<9;j++)for(let i=0;i<5;i++)if(r()>.22)fill(c,w*(.1+i*.165),h*(.08+j*.098),w*(.07+.07*r()),h*.06,'#25262a')}
export function print(cell){
 cell('message',1902,594,message)
 cell('title',1240,108,title);cell('ocean',410,152,ocean);cell('exit',96,50,exit);cell('slip',120,84,slip);cell('okini',104,124,okini)
 cell('poster',290,540,poster);cell('bulletin',290,520,bulletin);cell('noren',112,430,noren);cell('floor',420,420,floor);cell('panelA',380,330,holes(40,35,.09,1.2));cell('flame',380,288,flame)
 cell('linen',210,310,linen);cell('plywood',330,200,plywood);cell('sea',190,340,(c,w,h)=>reef(c,w,h,['#2b302e','#59625c','#8d968c','#1c201f','#707a72','#b9beb2'],760,8))
 cell('decal',240,132,decal);cell('panelB',200,172,holes(10,9,.1,1));cell('display',210,120,display);cell('lantern',220,230,lantern);cell('giraffe',150,190,pebbles('#f0dfd2',['#b81f38','#a81a32'],6,19))
 cell('flowers',150,170,flowers);cell('backprint',120,150,backprint);cell('figure',110,140,figure);cell('tees',110,140,tees)
}
