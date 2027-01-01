// P28 中国館の画面と印字。会期の写真と来場映像で読めた文言と配色だけを描き直す。写真は貼らない。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const tau=Math.PI*2
const mincho='"Hiragino Mincho ProN","Songti SC","Noto Serif CJK SC","Noto Serif JP",serif',gothic='"Hiragino Sans","PingFang SC","Noto Sans CJK SC","Noto Sans JP",sans-serif'
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function sheet(w,h,ratio){
 const el=document.createElement('canvas');el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)
 const c=pen(el.getContext('2d'),inkLetters);c.scale(ratio,ratio)
 return [el,c]
}
function texture(el,srgb=false){
 const t=new T.CanvasTexture(el);t.flipY=false;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
 return t
}
function wash(c,x,y,w,h,stops,side=false){
 const g=side?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));c.fillStyle=g;c.fillRect(x,y,w,h)
}
// 稜線を重ねた山。奥ほど薄い。
function hills(c,x,y,w,h,color,seed,rough=1){
 const r=random(seed),a=r()*9,b=r()*9,k=r()*9
 c.fillStyle=color;c.beginPath();c.moveTo(x,y+h)
 for(let i=0;i<=80;i++){
  const t=i/80,s=Math.sin(t*6.1+a)*.42+Math.sin(t*14.3+b)*.24+Math.sin(t*37+k)*.09*rough+Math.sin(t*83+a)*.03*rough
  c.lineTo(x+t*w,y+h*(.5-.46*s))
 }
 c.lineTo(x+w,y+h);c.closePath();c.fill()
}
function tree(c,x,y,h,color,leaf,seed,spread=1){
 const r=random(seed)
 c.strokeStyle=color;c.lineCap='round'
 const branch=(x,y,a,l,w,n)=>{
  const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l
  c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a+.3)*l*.5,y+Math.sin(a+.3)*l*.5,u,v);c.stroke()
  if(n)for(let i=0;i<2+(r()>.6);i++)branch(u,v,a+(r()-.5)*1.5*spread,l*(.62+.2*r()),w*.62,n-1)
  else if(leaf){c.fillStyle=leaf;c.globalAlpha=.75;for(let i=0;i<5;i++){c.beginPath();c.arc(u+(r()-.5)*l*1.5,v+(r()-.5)*l,l*.14+r()*l*.16,0,tau);c.fill()}c.globalAlpha=1}
 }
 branch(x,y,-Math.PI/2,h*.34,h*.05,3)
}
function house(c,x,y,w,roof='#4c4f55',wall='#f0ece2'){
 c.fillStyle=wall;c.fillRect(x,y-w*.42,w,w*.42)
 c.fillStyle=roof;c.beginPath();c.moveTo(x-w*.14,y-w*.4);c.quadraticCurveTo(x+w*.16,y-w*.5,x+w*.3,y-w*.72);c.lineTo(x+w*.7,y-w*.72);c.quadraticCurveTo(x+w*.84,y-w*.5,x+w*1.14,y-w*.4);c.closePath();c.fill()
 c.fillStyle='#5b4b42';c.fillRect(x+w*.42,y-w*.27,w*.16,w*.27)
}
function pagoda(c,x,y,h,color){
 c.fillStyle=color
 for(let i=0;i<5;i++){const w=h*(.34-.045*i),b=y-h*.17*i;c.fillRect(x-w*.36,b-h*.12,w*.72,h*.12);c.beginPath();c.moveTo(x-w*.68,b-h*.105);c.quadraticCurveTo(x-w*.4,b-h*.13,x-w*.3,b-h*.17);c.lineTo(x+w*.3,b-h*.17);c.quadraticCurveTo(x+w*.4,b-h*.13,x+w*.68,b-h*.105);c.closePath();c.fill()}
 c.fillRect(x-h*.008,y-h,h*.016,h*.16)
}
function bamboo(c,x,y,h,color,seed){
 const r=random(seed);c.strokeStyle=c.fillStyle=color
 for(let i=0;i<4;i++){
  const u=x+i*h*.11+(r()-.5)*h*.06,lean=(r()-.5)*h*.16
  c.lineWidth=h*.012;c.beginPath();c.moveTo(u,y);c.quadraticCurveTo(u+lean*.3,y-h*.6,u+lean,y-h*(.8+.2*r()));c.stroke()
  for(let j=0;j<16;j++){
   const t=.3+.7*r(),px=u+lean*t*t,py=y-h*t*.95,a=(r()-.5)*2.6+(r()>.5?0:Math.PI),l=h*(.06+.07*r())
   c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+Math.cos(a+.25)*l*.5,py+Math.sin(a+.25)*l*.5+l*.06,px+Math.cos(a)*l,py+Math.sin(a)*l+l*.16);c.quadraticCurveTo(px+Math.cos(a-.2)*l*.5,py+Math.sin(a-.2)*l*.5,px,py);c.fill()
  }
 }
}
function people(c,x,y,h,color,umbrella){
 c.fillStyle=color;c.beginPath();c.arc(x,y-h*.88,h*.1,0,tau);c.fill()
 c.beginPath();c.moveTo(x-h*.12,y-h*.76);c.lineTo(x+h*.12,y-h*.76);c.lineTo(x+h*.17,y-h*.2);c.lineTo(x-h*.17,y-h*.2);c.closePath();c.fill()
 c.fillRect(x-h*.09,y-h*.22,h*.06,h*.22);c.fillRect(x+h*.03,y-h*.22,h*.06,h*.22)
 if(umbrella){c.fillStyle=umbrella;c.beginPath();c.ellipse(x+h*.08,y-h*1.06,h*.42,h*.2,0,Math.PI,tau);c.fill();c.fillRect(x+h*.07,y-h*1.06,h*.025,h*.5)}
}
function text(c,s,x,y,size,color,font=mincho,align='left',weight=''){
 c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y);c.textAlign='left'
}
function column(c,s,x,y,size,color,pitch=1.12,font=mincho){
 c.font=size+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
 ;[...s].forEach((g,i)=>c.fillText(g,x,y+size*(.5+pitch*i)));c.textAlign='left';c.textBaseline='alphabetic'
}
function panda(c,x,y,s){
 const o=(u,v,a,b,f,t=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x+u*s,y+v*s,a*s,b*s,t,0,tau);c.fill()}
 const k='#17130f',w='#f7f4ec'
 o(.02,.62,.4,.36,w);o(-.3,.42,.15,.3,k,.7);o(.34,.44,.15,.3,k,-.5);o(-.2,.93,.2,.15,k);o(.24,.93,.2,.15,k)
 o(-.27,-.3,.14,.14,k);o(.27,-.3,.14,.14,k);o(0,0,.38,.34,w)
 o(-.15,.0,.09,.12,k,.5);o(.15,.0,.09,.12,k,-.5);o(-.14,-.02,.03,.03,w);o(.14,-.02,.03,.03,w);o(0,.12,.05,.035,k)
 c.strokeStyle=k;c.lineWidth=s*.018;c.beginPath();c.arc(0+x,y+.15*s,.07*s,.2,Math.PI-.2);c.stroke()
}
// 印字だけを集めた図。白の濃さを文字の範囲として使う。
// 図の大きさ。1024より下は、会期写真で読めた浮き彫りの名札と展示ケースの題。
export const letterSize=[2048,1280]
export const letterArea={poem:[0,0,768,1024],chapter:[768,0,230,1024],friends:[1000,0,260,1024],shop:[1262,0,786,260],sea:[1262,262,300,110],near:[1262,376,786,150],far:[1262,530,786,150],exit:[1566,262,482,110],glyph:[1262,690,786,330],ganjin:[0,1030,60,240],konosuke:[64,1030,60,240],deng:[128,1030,60,240],hezun:[196,1030,150,60],edict:[196,1096,560,60]}
export const pictureArea={scroll:[0,0,2048,420],ink:[0,424,2048,336],animals:[0,764,1360,336],peach:[1364,764,684,336],forest:[0,1104,338,336],sand:[342,1104,338,336],river:[684,1104,338,336],yin:[1026,1104,338,336],liang:[1368,1104,338,336],deep:[1710,1104,338,336],theatre:[0,1444,1200,300],city:[1204,1444,844,300],greet:[0,1748,700,296],tablet:[704,1748,420,296],label:[1128,1748,300,296],mural:[1432,1748,612,296]}

// 160310 の「雨」。楷書から古い字形、雲と雨粒までの変化を線で描く。
function rain(c,x,y,s,form){
 c.strokeStyle=c.fillStyle='#fff';c.lineWidth=s*.075;c.lineCap='round'
 const l=(...p)=>{c.beginPath();c.moveTo(x+p[0]*s,y+p[1]*s);for(let i=2;i<p.length;i+=2)c.lineTo(x+p[i]*s,y+p[i+1]*s);c.stroke()}
 if(form===0){column(c,'雨',x,y-s*.5,s,'#fff');return}
 c.inkShapes=1
 if(form<4){
  l(-.42,-.42,.42,-.42);l(-.38,.44,-.38,-.2,.38,-.2,.38,.44)
  if(form<3){l(0,-.42,0,.42);for(const u of [-.2,.2])for(const v of [-.02,.22])l(u-.05,v,u+.05,v+.05)}
  else for(const u of [-.13,.13])l(u,-.2,u,.42)
  if(form===2)l(-.38,.1,.38,.1)
 }else if(form===4){l(-.4,.4,-.4,-.36,.4,-.36,.4,.4);for(const u of [-.14,.14]){l(u,-.36,u,.05);l(u,.18,u,.36)}}
 else{
  c.lineWidth=s*.06;c.beginPath();c.arc(x-.2*s,y-.12*s,.17*s,1.4,4.4);c.arc(x,y-.24*s,.2*s,3.5,5.9);c.arc(x+.22*s,y-.1*s,.16*s,4.9,8);c.closePath();c.stroke()
  for(const u of [-.22,-.02,.18])l(u,.22,u-.05,.4)
 }
 c.inkShapes=0
}
export function letters(mobile){
 const [el,c]=sheet(...letterSize,mobile?.5:1)
 c.fillStyle='#000';c.fillRect(0,0,...letterSize)
 // 壁面を約0.78mごとの6列で共有。160310 で見えている字だけを使う。
 const pitch=1.13
 column(c,'水光瀲灔として晴れて方さ',448,150,64,'#fff',pitch)
 column(c,'山色空濛として雨も亦た奇な',320,64,64,'#fff',pitch)
 for(const [x,y] of [[576,560],[192,300],[704,190],[64,520]])for(let i=0;i<6;i++)rain(c,x,y+i*66,50,i)
 c.save();c.translate(768,0)
 column(c,'第二章',178,40,58,'#fff',1.02);column(c,'绿水青山',178,268,58,'#fff',1.02)
 c.translate(92,40);c.rotate(Math.PI/2);text(c,'Segment 2: Green Mountains',0,0,52,'#fff',mincho);text(c,'and Clear Waters',220,54,52,'#fff',mincho)
 c.restore()
 column(c,'有朋自遠方來',1196,40,104,'#fff',1.28);column(c,'不亦樂乎',1066,130,104,'#fff',1.28);column(c,'論語',1066,790,62,'#fff',1.2)
 text(c,'中国馆纪念品商店',1290,110,86,'#fff',gothic,'left','700');text(c,'中国パビリオンスーベニアショップ',1290,166,42,'#fff',gothic,'left','600');text(c,'China Pavilion Souvenir Shop',1290,218,42,'#fff',mincho,'left','600')
 c.save();c.translate(1284,352);c.transform(1,0,-.18,1,0,0);text(c,'蛟龙',0,0,100,'#fff','"Kaiti SC","STKaiti",'+mincho,'left','700');c.restore()
 text(c,'「嫦娥5号」が採取した月面表土のサンプル',1282,418,33,'#fff',gothic);text(c,"Chang'e-5 Lunar Samples",1282,456,30,'#fff',mincho);text(c,'Lunar samples from the near side of the moon returned to the',1282,488,24,'#fff',mincho);text(c,"earth by the Chang'e-5 mission in December 2020.",1282,516,24,'#fff',mincho)
 text(c,'「嫦娥6号」が採取した月面表土のサンプル',1282,572,33,'#fff',gothic);text(c,"Chang'e-6 Lunar Samples",1282,610,30,'#fff',mincho);text(c,'Lunar samples from the far side of the moon returned to the',1282,642,24,'#fff',mincho);text(c,"earth by the Chang'e-6 mission in June 2024.",1282,670,24,'#fff',mincho)
 // 床を流れる字。同じ古い字形を横へ並べる。
 for(let j=0;j<2;j++)for(let i=0;i<6;i++)rain(c,1330+i*126,775+j*160,104,j?5-i:i)
 text(c,'出口  EXIT',1586,344,72,'#fff',gothic,'left','700')
 column(c,'鉴真和尚',30,1050,44,'#fff',1.14);column(c,'松下幸之助',94,1038,40,'#fff',1.12);column(c,'邓小平',158,1068,46,'#fff',1.24)
 text(c,'何尊',206,1076,44,'#fff',mincho,'left','700');text(c,'秦始皇二十六年銅詔版',206,1142,44,'#fff',mincho,'left','700')
 return texture(el)
}
// 案内札の動物。写真は使わず、種類の見分けがつく輪郭だけを描く。u は横、v は縦、1 が札の半幅。
function beast(c,name,x,y,s){
 const o=(u,v,a,b,f,t=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x+u*s,y+v*s,a*s,b*s,t,0,tau);c.fill()},l=(f,w,...p)=>{c.strokeStyle=f;c.lineWidth=w*s;c.lineCap='round';c.beginPath();c.moveTo(x+p[0]*s,y+p[1]*s);for(let i=2;i<p.length;i+=2)c.lineTo(x+p[i]*s,y+p[i+1]*s);c.stroke()}
 if(name==='ジャイアントパンダ'){panda(c,x,y-.12*s,s*.46);return}
 if(name==='トキ'){o(0,-.02,.42,.19,'#f3e6df',-.2);o(-.3,.04,.3,.1,'#e9b9ab',.15);l('#f3e6df',.1,.32,-.1,.42,-.3,.5,-.36);o(.55,-.38,.1,.08,'#c43a2c');l('#2a2420',.04,.62,-.36,.76,-.28,.84,-.14);for(const u of [-.02,.1])l('#c43a2c',.035,u,.12,u+.03,.42);return}
 const deer=name==='コビトジャコウジカ',bear=name==='チベットヒグマ',f=deer?'#8a5f3b':bear?'#5a4231':name==='ユキヒョウ'?'#cfccc2':'#a98b62',k=deer?.05:bear?.13:.085,h=deer?.46:.4
 for(const u of [-.36,-.24,.22,.34])l(f,k,u,.05,u+(deer?.02:0),h);o(0,-.02,bear?.5:.45,bear?.25:deer?.18:.19,f)
 if(bear)o(-.28,-.14,.2,.15,f);o(.5,bear?-.12:deer?-.34:-.17,bear?.2:deer?.13:.16,bear?.17:deer?.09:.14,f);if(deer)l(f,.1,.36,-.1,.47,-.3)
 for(const u of [.42,.56]){const v=bear?-.28:deer?-.44:-.31;c.fillStyle=f;c.beginPath();c.moveTo(x+(u-.05)*s,y+(v+.05)*s);c.lineTo(x+u*s,y+(v-(bear?.03:.11))*s);c.lineTo(x+(u+.05)*s,y+(v+.05)*s);c.fill()}
 if(name==='ユキヒョウ'){l(f,.1,-.42,-.03,-.7,.1,-.86,-.02);for(let i=0;i<16;i++)o(-.36+.095*(i%8),-.1+.11*(i>>3)+.03*(i%3),.026,.022,'#5b5750')}
 if(name==='オオヤマネコ'){l(f,.08,-.42,-.04,-.52,-.08);for(const u of [.42,.56])l('#2c241c',.02,u,-.41,u,-.5);for(let i=0;i<9;i++)o(-.34+.085*i,-.06+.05*(i%3),.014,.014,'#6b5237')}
}
function card(c,x,y,w,h,name,body,seed){
 c.fillStyle=body;c.beginPath();c.roundRect?.(x,y,w,h,10);c.roundRect||c.rect(x,y,w,h);c.fill()
 wash(c,x+4,y+h*.24,w-8,h*.36,['#6f8c77','#c6bf9c'])
 beast(c,name,x+w*.5,y+h*.47,w*.42)
 text(c,name,x+w/2,y+h*.11,w*.115,'#fff',gothic,'center','600')
}
export function pictures(mobile){
 const [el,c]=sheet(2048,2048,mobile?.5:1)
 const draw=(name,f)=>{const [x,y,w,h]=pictureArea[name];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);f(w,h);c.restore()}
 // 画巻。来場映像1:15と施工後の写真で共通する、淡い桃色の空・川・柳・家並み・水車。
 draw('scroll',(w,h)=>{
  wash(c,0,0,w,h,['#e9c9b6','#f3dccb','#e2b9a6'])
  hills(c,0,h*.02,w,h*.5,'rgba(196,154,140,.55)',3);hills(c,0,h*.12,w,h*.46,'rgba(160,117,108,.5)',8);hills(c,0,h*.3,w,h*.4,'rgba(123,104,92,.34)',15)
  wash(c,0,h*.62,w,h*.38,['#cfa793','#eed9ca','#b98f7e'])
  c.fillStyle='rgba(247,236,224,.8)';for(let i=0;i<34;i++){c.beginPath();c.ellipse((i*251)%w,h*(.66+.3*((i*37)%19)/19),60+(i*13)%70,2.2,0,0,tau);c.fill()}
  for(let i=0;i<17;i++)house(c,60+i*118+(i%3)*22,h*(.62+.05*(i%4)),62+(i%3)*18,i%4?'#5a4f51':'#7a4a42','#efe1d2')
  for(let i=0;i<26;i++)tree(c,24+i*80,h*(.7+.07*(i%4)),96+(i%5)*22,'#53403a',i%3?'#d98f93':'#8c8a5e',40+i,i%4===0?.6:1)
  c.strokeStyle='#5c4037';c.lineWidth=5;for(const x of [330,1420]){c.beginPath();c.arc(x,h*.72,54,0,tau);c.stroke();for(let a=0;a<12;a++){c.beginPath();c.moveTo(x,h*.72);c.lineTo(x+54*Math.cos(a*tau/12),h*.72+54*Math.sin(a*tau/12));c.stroke()}}
  c.fillStyle='#53403a';for(let i=0;i<9;i++){const x=130+i*223,y=h*(.83+.04*(i%3));c.beginPath();c.moveTo(x-38,y);c.quadraticCurveTo(x,y+18,x+38,y);c.closePath();c.fill();people(c,x,y+2,32,i%2?'#a2453f':'#454a57')}
  for(let i=0;i<30;i++)people(c,40+i*67,h*(.68+.02*(i%5)),24,['#8d3e3a','#44525d','#e7d9c4'][i%3])
 })
 // 水墨の山水。8:40〜9:15の竹・太湖石・松と、斜路の実写。
 draw('ink',(w,h)=>{
  wash(c,0,0,w,h,['#c4d4d6','#e4ecea','#cfdcd8'])
  hills(c,0,h*.05,w,h*.62,'rgba(140,163,167,.36)',21);hills(c,0,h*.25,w,h*.5,'rgba(116,142,147,.4)',27);hills(c,0,h*.52,w,h*.4,'rgba(97,122,122,.36)',35)
  wash(c,0,h*.62,w,h*.38,['rgba(228,236,234,.1)','rgba(222,232,229,.92)'])
  for(let i=0;i<9;i++)bamboo(c,46+i*232,h*1.0,h*(.62+.09*(i%4)),'rgba(66,84,82,.62)',61+i)
  c.fillStyle='rgba(45,55,56,.72)'
  for(const [x,s] of [[190,1],[968,.8],[1650,1.1]]){c.beginPath();c.moveTo(x-20*s,h);c.bezierCurveTo(x-70*s,h*.8,x-30*s,h*.66,x-42*s,h*.5);c.bezierCurveTo(x-10*s,h*.34,x+20*s,h*.44,x+36*s,h*.36);c.bezierCurveTo(x+66*s,h*.6,x+22*s,h*.7,x+44*s,h);c.closePath();c.fill()}
  for(const [x,s] of [[640,1],[1310,1.12]])tree(c,x,h,h*.86*s,'rgba(52,65,64,.78)','rgba(59,84,78,.5)',90+x,1.2)
 })
 // 動物の案内。165318・165322 と映像7:25〜7:40。名札は判読できた種だけ。
 draw('animals',(w,h)=>{
  wash(c,0,0,w,h,['#2f8d5a','#8fb35a','#a4552f'],true)
  for(let i=0;i<9;i++)hills(c,0,h*(.03+.1*i),w,h*.33,['rgba(38,107,69,.5)','rgba(122,82,44,.5)','rgba(224,235,226,.42)','rgba(30,86,120,.5)'][i%4],101+i,2.2)
  c.fillStyle='#1b8f76';c.fillRect(34,24,300,40);text(c,'ジャイアントパンダ 国立公園',48,54,21,'#fff',gothic)
  ;['ジャイアントパンダ','トキ','コビトジャコウジカ'].forEach((n,i)=>card(c,40+i*190,84,172,220,n,['#2f7a4c','#a05a34','#3b7486'][i],7+i))
  c.fillStyle='#c4672a';c.fillRect(720,24,220,40);text(c,'三江源  国立公園',736,54,21,'#fff',gothic)
  ;['オオヤマネコ','チベットヒグマ','ユキヒョウ'].forEach((n,i)=>card(c,724+i*190,84,172,220,n,['#4a7e4e','#a45434','#2f7f70'][i],17+i))
 })
 draw('peach',(w,h)=>{
  wash(c,0,0,w,h,['#e9b9bd','#f4d8c8','#f0cdb6']);hills(c,0,h*.12,w,h*.4,'rgba(184,140,132,.5)',44)
  const r=random(9);for(let i=0;i<34;i++){const x=i*20.6,t=.24+.36*r();c.fillStyle=['#5f8f9f','#8db0b4','#d7c9b4','#476f86'][i%4];c.fillRect(x,h*(.72-t),17,h*t);c.fillStyle='rgba(255,248,232,.5)';for(let j=0;j<9;j++)c.fillRect(x+3,h*(.74-t)+j*12,10,3)}
  c.fillStyle='#6c9aa8';c.beginPath();c.moveTo(486,h*.72);c.lineTo(494,h*.08);c.lineTo(520,h*.08);c.lineTo(530,h*.72);c.fill();c.clearRect(500,h*.11,14,12)
  c.fillStyle='#4d7f91';c.beginPath();c.moveTo(618,h*.72);c.lineTo(630,h*.1);c.lineTo(640,h*.1);c.lineTo(650,h*.72);c.fill()
  wash(c,0,h*.7,w,h*.3,['#d9a27c','#b88f62','#7f9b77']);c.strokeStyle='#5d7e88';c.lineWidth=16;c.beginPath();c.moveTo(0,h*.92);c.quadraticCurveTo(w*.3,h*.78,w*.46,h*.7);c.stroke()
  c.fillStyle='#8fc0c5';c.beginPath();c.ellipse(w*.68,h*.86,96,14,-.1,0,tau);c.fill()
  for(let i=0;i<9;i++)tree(c,30+i*76,h*.96,44,'#6d4a43','#e47f86',300+i)
  for(const [x,y,k] of [[60,50,'#4f9fb4'],[330,26,'#e0713a'],[352,30,'#326b99'],[560,58,'#cf3f4c']]){c.fillStyle=k;c.beginPath();c.arc(x,y,17,0,tau);c.fill();c.beginPath();c.moveTo(x-9,y+14);c.lineTo(x+9,y+14);c.lineTo(x+3,y+27);c.lineTo(x-3,y+27);c.fill()}
 })
 draw('forest',(w,h)=>{wash(c,0,0,w,h,['#dfe9b4','#9fbd4f','#5f8b34']);const r=random(5);for(let i=0;i<150;i++){const x=r()*w,y=h*(.42+.58*r()),l=40+70*r(),a=-1.57+(r()-.5)*1.5;c.strokeStyle=['#7fae3b','#b6cf5c','#4b7a2d'][i%3];c.lineWidth=4+5*r();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.6,y+Math.sin(a)*l,x+Math.cos(a)*l,y+Math.sin(a)*l*.7);c.stroke()}})
 draw('sand',(w,h)=>{
  wash(c,0,0,w,h,['#5a5c93','#77739f','#a79a8f']);for(let i=0;i<5;i++)hills(c,0,h*(.5+.09*i),w,h*.3,'rgba(182,160,132,'+(.3+.1*i)+')',70+i,.3)
  text(c,'3046 公里边缘林带历史性“合龙”',w/2,h*.28,19,'#fff',mincho,'center');text(c,'3046キロの砂漠周辺の森林帯が、',w/2,h*.36,16,'#fff',mincho,'center');text(c,'歴史的な「合龍」を形成',w/2,h*.42,16,'#fff',mincho,'center');text(c,'Historic completion of a 3,046-km',w/2,h*.49,16,'#fff',mincho,'center');text(c,'green barrier around the Taklimakan Desert',w/2,h*.545,15,'#fff',mincho,'center')
 })
 draw('river',(w,h)=>{
  wash(c,0,0,w,h,['#12406b','#1d5e95','#123a5f']);const r=random(77);for(let i=0;i<620;i++){const t=r();c.fillStyle='rgba(151,205,236,'+(.16+.4*r())+')';const s=3+13*t;c.fillRect(r()*w,h*t,s,s*.7)}
  c.strokeStyle='#4fc4ff';c.lineWidth=15;c.beginPath();c.moveTo(w*.1,0);c.bezierCurveTo(w*.2,h*.4,w*.62,h*.3,w*.6,h*.62);c.bezierCurveTo(w*.6,h*.8,w*.36,h*.84,w*.3,h);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(w,h*.24);c.bezierCurveTo(w*.7,h*.3,w*.74,h*.5,w*.6,h*.6);c.stroke()
  for(const [x,y,a,b] of [[22,70,'蒲阳河 蒲陽河','The Puyang River'],[196,46,'柏条河','The Baitiao River']]){c.fillStyle='#f4f8fb';c.fillRect(x,y,124,25);c.fillStyle='#1766bf';c.fillRect(x,y+25,124,18);text(c,a,x+6,y+19,16,'#124a7f',mincho,'left','700');text(c,b,x+6,y+39,13,'#fff',mincho)}
 })
 draw('yin',(w,h)=>{
  wash(c,0,0,w,h,['#cbd9da','#9fab93','#6e7a4d']);hills(c,0,h*.2,w,h*.3,'rgba(102,120,102,.6)',88);c.strokeStyle='#5b4632';c.lineWidth=4;c.beginPath();c.ellipse(w*.34,h*.62,86,34,0,0,tau);c.stroke()
  for(let i=0;i<18;i++)people(c,140+i*11,h*(.56+.03*(i%4)),34,['#4b3b30','#7b5a41','#2d2e30'][i%3]);house(c,220,h*.44,82,'#6d5136','#9b7a55')
  c.fillStyle='rgba(18,20,18,.42)';c.fillRect(0,h*.74,w,h*.26);text(c,'考古学的発掘と甲骨文によって証明された',w/2,h*.81,15,'#fff',mincho,'center');text(c,'商時代後期の都城遺跡である',w/2,h*.87,15,'#fff',mincho,'center');text(c,'confirmed by archaeological excavations and oracle bone inscriptions',w/2,h*.94,9.5,'#fff',mincho,'center')
 })
 draw('liang',(w,h)=>{
  wash(c,0,0,w,h,['#8d8a80','#a7a397','#5f6458']);const r=random(66);for(let i=0;i<220;i++){c.fillStyle='rgba(60,62,54,'+(.05+.16*r())+')';c.beginPath();c.ellipse(r()*w,r()*h,20*r()+4,7*r()+2,r()*3,0,tau);c.fill()}
  // 映像6:00。石面の渦の線と、上端が張り出し細い横棒を持つ玉器の白い影。器の名は読めていない。
  c.strokeStyle='rgba(66,64,56,.55)';c.lineWidth=1.6;for(let i=0;i<46;i++){const x=(i%2?w*.68:0)+r()*w*.32,y=h*(.08+.8*r()),q=5+13*r();c.beginPath();for(let k=0;k<22;k++){const a=k*.5+i,d=q*(1-k/26);c.lineTo(x+d*Math.cos(a)*1.6,y+d*Math.sin(a))}c.stroke()}
  c.fillStyle='#eceae2';c.beginPath();c.moveTo(w*.4,h*.1);c.lineTo(w*.61,h*.1);c.quadraticCurveTo(w*.6,h*.2,w*.555,h*.27);c.lineTo(w*.555,h*.325);c.lineTo(w*.66,h*.315);c.lineTo(w*.66,h*.36);c.lineTo(w*.555,h*.372);c.quadraticCurveTo(w*.555,h*.6,w*.63,h*.76);c.lineTo(w*.38,h*.76);c.quadraticCurveTo(w*.46,h*.6,w*.455,h*.372);c.lineTo(w*.35,h*.36);c.lineTo(w*.35,h*.315);c.lineTo(w*.455,h*.325);c.lineTo(w*.455,h*.27);c.quadraticCurveTo(w*.41,h*.2,w*.4,h*.1);c.closePath();c.fill()
 })
 draw('deep',(w,h)=>{
  wash(c,0,0,w,h,['#04164a','#0a4aa8','#0c6fb5']);const r=random(12);for(let i=0;i<120;i++){const x=r()*w,y=h*(.62+.38*r()),s=12+26*r();c.strokeStyle=['#3fb0b6','#2a7fa3','#79c6b0','#1f5f8d'][i%4];c.lineWidth=2;for(let k=0;k<4;k++){c.beginPath();c.arc(x,y,s*(.3+.2*k),3.3,6.1);c.stroke()}}
  for(let i=0;i<14;i++){const x=r()*w,y=h*(.14+.5*r()),s=5+8*r();c.fillStyle=i%3?'#0d2c63':'#f07b30';c.beginPath();c.ellipse(x,y,s,s*.45,0,0,tau);c.fill();c.beginPath();c.moveTo(x-s,y);c.lineTo(x-s*1.6,y-s*.4);c.lineTo(x-s*1.6,y+s*.4);c.fill()}
  text(c,'現在ご覧いただいているのは浅海の世界で、海洋の中で',52,72,10.5,'#eaf5ff',gothic);text(c,'最も生命力に満ちた区域です。',52,88,10.5,'#eaf5ff',gothic);text(c,'You are now viewing the shallow sea, the most vibrant',52,112,10.5,'#eaf5ff',mincho);text(c,'zone of the ocean.',52,126,10.5,'#eaf5ff',mincho)
 })
 // 「中国人の一日」。171355 の巳の刻。日の出の海・騎馬・旅客機の三面。
 draw('theatre',(w,h)=>{
  wash(c,0,0,400,h,['#d8462a','#f79a3e','#7f3a2c']);wash(c,400,0,400,h,['#e78a52','#f5bb80','#b9663d']);wash(c,800,0,400,h,['#5fa3a4','#a9c9bd','#e8b487'])
  c.fillStyle='#ffe28c';c.beginPath();c.arc(232,150,26,0,tau);c.fill();c.fillStyle='rgba(74,31,32,.85)';c.fillRect(0,190,400,110);c.fillStyle='rgba(255,187,98,.6)';for(let i=0;i<16;i++)c.fillRect(150+((i*37)%130),196+i*6,60-(i*2),2)
  column(c,'巳时',96,14,74,'#fff',1.02);c.fillStyle='#c22b2a';c.fillRect(56,172,84,20);text(c,'9:00 - 11:00',98,187,13,'#fff',gothic,'center');text(c,'巳の刻',98,226,26,'#fff',mincho,'center');text(c,'Si Hour',98,256,24,'#fff',mincho,'center')
  c.fillStyle='rgba(120,64,38,.8)';c.fillRect(400,226,400,74);c.fillStyle='#30160f';c.beginPath();c.ellipse(596,182,46,18,-.08,0,tau);c.fill();c.beginPath();c.moveTo(632,176);c.lineTo(664,132);c.lineTo(684,146);c.lineTo(650,188);c.fill();c.lineWidth=7;c.strokeStyle='#30160f';for(const [a,b,d,e] of [[566,192,528,222],[580,196,560,232],[622,192,662,214],[612,196,636,232],[554,172,516,190]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}people(c,592,176,56,'#3b1d16')
  c.fillStyle='#eef0ea';c.save();c.translate(1000,150);c.rotate(-.24);c.beginPath();c.ellipse(0,0,152,17,0,0,tau);c.fill();c.fillStyle='#d5d9d4';c.beginPath();c.moveTo(-14,6);c.lineTo(-96,96);c.lineTo(-60,96);c.lineTo(46,8);c.fill();c.beginPath();c.moveTo(-128,-6);c.lineTo(-166,-58);c.lineTo(-142,-58);c.lineTo(-96,-10);c.fill();c.restore()
 })
 draw('city',(w,h)=>{
  wash(c,0,0,w,h,['#0a4c9c','#1c86d6','#0f63b4']);c.strokeStyle='rgba(145,214,255,.32)';c.lineWidth=1.5;for(let i=0;i<40;i++){c.beginPath();c.moveTo(0,h*.52+i*4);c.bezierCurveTo(w*.3,h*.5+i*4+6*Math.sin(i),w*.6,h*.54+i*4,w,h*.52+i*4);c.stroke()}
  for(const [x,y,a,b] of [[34,40,'海洋牧场  海洋牧場','Marine Ranch']]){c.fillStyle='rgba(23,96,170,.8)';c.fillRect(x,y,210,58);c.strokeStyle='#8fdcff';c.strokeRect(x,y,210,58);text(c,a,x+12,y+26,20,'#fff',gothic);text(c,b,x+12,y+48,18,'#d8f1ff',mincho)}
  c.strokeStyle='#e9f6ff';c.lineWidth=3;for(let i=0;i<7;i++){const x=300+i*76,y=h*(.5-.02*(i%3));c.beginPath();c.moveTo(x,y);c.lineTo(x,y-70);c.stroke();for(let k=0;k<3;k++){c.beginPath();c.moveTo(x,y-70);c.lineTo(x+30*Math.cos(k*tau/3+i),y-70+30*Math.sin(k*tau/3+i));c.stroke()}}
  c.fillStyle='#2b7f57';for(const [x,a] of [[420,120],[700,90]]){c.beginPath();c.ellipse(x,h*.55,a,11,0,0,tau);c.fill()}c.fillStyle='#e6c58e';for(let i=0;i<16;i++)c.fillRect(350+i*26,h*(.53-.05*((i*7)%4)),9,14+11*((i*7)%4))
  c.fillStyle='rgba(255,92,54,.9)';c.fillRect(196,150,46,26);c.fillStyle='#d9e9ef';c.fillRect(190,130,58,20)
 })
 draw('greet',(w,h)=>{
  c.fillStyle='#fbfbf9';c.fillRect(0,0,w,h);column(c,'中國',96,102,44,'#c5272d',1.05);text(c,'CHINA',128,132,15,'#c5272d',mincho);text(c,'PAVILION',128,151,15,'#c5272d',mincho);text(c,'2025',128,170,15,'#c5272d',mincho)
  panda(c,268,138,62);text(c,'中国馆欢迎您！',356,122,38,'#171717',gothic);text(c,'中国館へようこそ！',356,162,30,'#4c4c4c',gothic);text(c,'Welcome to the China Pavilion !',356,192,19,'#4c4c4c',mincho)
 })
 // 甲骨・竹簡・青銅の小片。字は書かず、欠けた輪郭と材の濃淡だけを残す。
 draw('tablet',(w,h)=>{
  c.fillStyle='#e8ddc0';c.fillRect(0,0,w,h);c.fillStyle='#caa86a';c.beginPath();c.moveTo(40,250);c.lineTo(58,70);c.lineTo(108,36);c.lineTo(140,96);c.lineTo(128,256);c.closePath();c.fill()
  c.fillStyle='#8a6a42';for(let i=0;i<9;i++)c.fillRect(176+i*13,54,9,190);c.fillStyle='#4a3420';c.fillRect(172,104,126,3);c.fillRect(172,190,126,3);c.fillStyle='#3f5a48';c.fillRect(328,60,64,176);c.fillStyle='#2b3f34';c.fillRect(338,74,44,148)
 })
 draw('label',(w,h)=>{c.fillStyle='#1d1c1c';c.fillRect(0,0,w,h);c.fillStyle='#d6d2c8';text(c,'【基本情報】',22,52,30,'#ece9e2',mincho);text(c,'・年代   秦代（紀元前221年）',22,98,18,'#d9d5cc',mincho);text(c,'・所蔵   鎮原県博物館',22,130,18,'#d9d5cc',mincho);text(c,'・材質   銅製',22,162,18,'#d9d5cc',mincho);text(c,'・出土地  鎮原県城関鎮富坪村',22,194,18,'#d9d5cc',mincho)})
 // 蛟竜号の背面。211054 で見える淡い水色の地、褐色の魚、白い珊瑚。絵柄は簡略で、線の流れは実物どおりではない。
 draw('mural',(w,h)=>{
  wash(c,0,0,w,h,['#c9d6da','#dfe8e8','#b9d2dc','#a7c3cf']);const r=random(93)
  for(let i=0;i<26;i++){const y=h*(.03+.5*r()),x=w*r();c.strokeStyle=['rgba(80,140,165,.4)','rgba(196,160,104,.45)','rgba(255,255,255,.7)'][i%3];c.lineWidth=1.5+3*r();c.beginPath();c.moveTo(x-90,y);c.bezierCurveTo(x-30,y-34,x+20,y+34,x+100,y-6);c.stroke()}
  for(let i=0;i<13;i++){const x=w*(.04+.92*((i*5)%13)/13),y=h*(.36+.4*r()),s=12+12*r();c.fillStyle=['#8a7a68','#b98a55','#74808a','#a8573f'][i%4];c.beginPath();c.ellipse(x,y,s,s*.36,-.12,0,tau);c.fill();c.beginPath();c.moveTo(x-s*.85,y);c.lineTo(x-s*1.45,y-s*.36);c.lineTo(x-s*1.4,y+s*.38);c.closePath();c.fill();c.beginPath();c.moveTo(x-s*.2,y-s*.3);c.lineTo(x+s*.1,y-s*.62);c.lineTo(x+s*.35,y-s*.28);c.closePath();c.fill()}
  for(let i=0;i<190;i++){const x=w*r(),y=h*(.84+.16*r()-.05*Math.sin(x*.03));c.fillStyle=['#eef0ea','#d6dcd6','#8fa7ac','#c7b79c'][i%4];c.beginPath();c.arc(x,y,3+6*r(),0,tau);c.fill()}
 })
 return texture(el)
}

// 二十四節気。来場映像 1:20〜4:50 の順序と配色。秒は 1:20 を 0 とした相対時刻（読み取り幅 5 秒）。
export const terms=[
 [0,'星'],[15,'盤'],[20,'宿'],[25,'星'],[30,'図'],[35,'緑'],[40,'紅'],[50,'白'],[55,'藍'],
 [60,'立春','りっしゅん','Start of Spring','村',['#8fb8a4','#4f7d5b','#e9d3cf']],[70,'雨水','うすい','Rain Water','傘',['#6d8f8a','#9fb8ac','#c9d3cf']],[75,'惊蛰','けいちつ','Awakening of Insects','梅',['#7fb3b2','#bcd9d2','#e8c5cb']],
 [80,'春分','しゅんぶん','Spring Equinox','桜',['#5fa7a6','#9fd0c8','#e7eee6']],[85,'清明','せいめい','Clear and Bright','霧',['#8fb9b0','#a9ccc2','#e6e4dd']],[90,'谷雨','こくう','Grain Rain','棚田',['#a8bfa1','#88a86d','#cdd8b1']],
 [95,'立夏','りっか','Start of Summer','塔',['#a4c2c2','#6b9ca3','#d5e2de']],[100,'小满','しょうまん','Grain Buds','水車',['#8fc6c0','#5ba86a','#bfe08c']],[105,'芒种','ぼうしゅ','Grain in Ear','棚田',['#d7e0ae','#9fc06d','#6d9a55']],
 [115,'夏至','げし','Summer Solstice','竹',['#4ba6ae','#8fd0cc','#dceee6']],[125,'小暑','しょうしょ','Minor Heat','蓮',['#1f7d78','#4fae9c','#9fd8c2']],[130,'大暑','たいしょ','Major Heat','蓮',['#8fb7a5','#cfd9c4','#4f7f6a']],
 [135,'立秋','りっしゅう','Start of Autumn','黄葉',['#d9d0b2','#d8b03f','#a8803a']],[140,'处暑','しょしょ','End of Heat','舟',['#e3d6b4','#c9b782','#a87f45']],[145,'白露','はくろ','White Dew','鶴',['#d9cbb1','#e6dccb','#a99a80']],
 [155,'秋分','しゅうぶん','Autumn Equinox','塔',['#ead7ac','#d9b45c','#8a6a3c']],[160,'寒露','かんろ','Cold Dew','黄葉',['#cfc6b0','#b98e45','#7a5a3a']],[165,'霜降','そうこう',"Frost's Descent",'柿',['#f1ece2','#e6e0d4','#d8d2c6']],
 [170,'立冬','りっとう','Start of Winter','畑',['#e4e0d6','#cf9f5a','#f2efe8']],[175,'小雪','しょうせつ','Minor Snow','舟',['#d9dfe0','#b9c4c6','#eef1f0']],[185,'大雪','たいせつ','Major Snow','雪橋',['#cfd6d8','#aeb9bd','#f3f4f3']],
 [190,'冬至','とうじ','Winter Solstice','橋',['#9fc6d2','#6fa3b5','#dbe8e8']],[195,'小寒','しょうかん','Minor Cold','雪木',['#8fb5bd','#cfdfe2','#eef3f4']],[200,'大寒','だいかん','Major Cold','長城',['#e3a88f','#6f97a8','#dfe9ec']]
]
export const discPeriod=214
export const discIndex=seconds=>{const t=((seconds%discPeriod)+discPeriod)%discPeriod;let i=terms.length-1;while(i&&terms[i][0]>t)i--;return i}
function scene(c,n,kind,pal,seed){
 wash(c,0,0,n,n,[pal[0],pal[2],pal[1]])
 hills(c,0,n*.18,n,n*.42,pal[1]+'99',seed);hills(c,0,n*.32,n,n*.4,pal[0]+'88',seed+5)
 const ink='#26302f'
 if(kind==='村'){hills(c,0,n*.34,n,n*.5,'#47614c',seed+2,2);for(let i=0;i<9;i++)house(c,n*(.18+.075*i),n*(.4-.012*i),n*.07,'#3b3f43','#f5f2ea')}
 if(kind==='傘')for(const [x,y,u] of [[.2,.8,'#e0566f'],[.38,.79,'#5b8fd0'],[.45,.8,'#5b8fd0'],[.6,.75,'#7a63b0'],[.74,.7,'#e58f3b']])people(c,n*x,n*y,n*.12,ink,u)
 if(kind==='梅'||kind==='桜'){for(let i=0;i<6;i++)tree(c,n*(.12+.155*i),n*(.8+.03*(i%2)),n*(.36+.05*(i%3)),'#4a2f33',i%2?'#ee9db4':'#e4718f',seed+i);for(let i=0;i<4;i++)people(c,n*(.45+.05*i),n*.86,n*.06,['#b13a3a','#3f6f96'][i%2])}
 if(kind==='霧')for(let i=0;i<9;i++)tree(c,n*(.05+.11*i),n*.85,n*.24,'#5a6d6c',i>5?'#f2c9d3':'#e4eeea',seed+i)
 if(kind==='棚田')for(let i=0;i<13;i++){c.strokeStyle=i%2?'#f3f5e4':'#5d7f45';c.lineWidth=n*.013;c.beginPath();c.ellipse(n*(.62-.01*i),n*(.62+.022*i),n*(.1+.05*i),n*(.02+.019*i),-.14,Math.PI*.9,tau);c.stroke()}
 if(kind==='棚田')for(let i=0;i<5;i++)people(c,n*(.42+.09*i),n*(.63+.04*(i%3)),n*.06,i%2?'#c0392b':'#33403b')
 if(kind==='塔'){pagoda(c,n*.32,n*.68,n*.44,'#39484d');wash(c,0,n*.68,n,n*.32,[pal[2],pal[1]]);c.fillStyle=ink;c.beginPath();c.moveTo(n*.5,n*.8);c.quadraticCurveTo(n*.64,n*.86,n*.8,n*.8);c.fill();c.fillRect(n*.57,n*.74,n*.15,n*.05)}
 if(kind==='水車'){c.strokeStyle='#3f3a36';c.lineWidth=n*.014;c.beginPath();c.arc(n*.6,n*.42,n*.2,0,tau);c.stroke();for(let i=0;i<16;i++){c.beginPath();c.moveTo(n*.6,n*.42);c.lineTo(n*(.6+.2*Math.cos(i*tau/16)),n*(.42+.2*Math.sin(i*tau/16)));c.stroke()}house(c,n*.76,n*.56,n*.15);for(let i=0;i<160;i++){c.strokeStyle=i%2?'#6fbf6c':'#a8dd7a';c.lineWidth=2;const x=(i*41)%n;c.beginPath();c.moveTo(x,n);c.lineTo(x+16,n*(.68+.1*((i*7)%5)/5));c.stroke()}}
 if(kind==='竹'){bamboo(c,n*.66,n*.98,n*.95,'#3f6f5e',seed);for(const [x,y] of [[.36,.34],[.42,.5],[.5,.62],[.33,.6]])people(c,n*x,n*y,n*.08,x>.4?'#c0392b':'#2f4a56')}
 if(kind==='蓮')for(let i=0;i<13;i++){const x=n*((i*.27)%1),y=n*(.5+.035*i);c.fillStyle=i%2?'#1f6a5a':'#3f8f73';c.beginPath();c.ellipse(x,y,n*.11,n*.045,0,0,tau);c.fill();if(i%4===0){c.fillStyle='#f6c3cf';for(let k=0;k<7;k++){c.beginPath();c.ellipse(x+Math.cos(k*.45+1.75)*n*.03,y-n*.06,n*.014,n*.045,(k-3)*.32,0,tau);c.fill()}}}
 if(kind==='黄葉')for(let i=0;i<8;i++)tree(c,n*(.06+.13*i),n*.86,n*(.4+.06*(i%3)),'#5b4632',i%2?'#e0b13a':'#c98a2f',seed+i)
 if(kind==='舟'){c.fillStyle='#3a342e';c.beginPath();c.moveTo(n*.4,n*.6);c.quadraticCurveTo(n*.55,n*.65,n*.7,n*.59);c.quadraticCurveTo(n*.55,n*.62,n*.4,n*.6);c.fill();people(c,n*.56,n*.61,n*.07,'#e0766f');tree(c,n*.86,n*.98,n*.6,'#3b3a38',null,seed)}
 if(kind==='鶴')for(let i=0;i<5;i++){const x=n*(.3+.11*i),y=n*(.3+.06*(i%3));c.fillStyle='#fff';c.beginPath();c.moveTo(x-n*.05,y-n*.03);c.quadraticCurveTo(x,y,x+n*.05,y-n*.045);c.quadraticCurveTo(x,y+n*.03,x-n*.05,y-n*.03);c.fill()}
 if(kind==='鶴')for(let i=0;i<16;i++){c.strokeStyle=i%3?'#d9d4c8':'#c0392b';c.lineWidth=n*.012;c.beginPath();c.moveTo(n*(.05+.06*i),n);c.lineTo(n*(.09+.06*i),n*.72);c.stroke()}
 if(kind==='柿'){tree(c,n*.96,n*.02,-n*.9,'#1f1a18',null,seed);c.strokeStyle='#241d1a';c.lineWidth=n*.012;c.beginPath();c.moveTo(n*.02,n*.3);c.bezierCurveTo(n*.3,n*.16,n*.6,n*.3,n*.97,n*.18);c.stroke();for(let i=0;i<13;i++){const x=n*(.1+.066*i),y=n*(.22+.12*((i*5)%4)/3);c.fillStyle='#e8641f';c.beginPath();c.arc(x,y,n*.05,0,tau);c.fill();c.fillStyle='#3d5a34';c.fillRect(x-n*.02,y-n*.055,n*.04,n*.014)}people(c,n*.44,n*.82,n*.11,'#3b4a5a');people(c,n*.56,n*.82,n*.12,'#c0392b')}
 if(kind==='畑'){for(let i=0;i<220;i++){c.fillStyle=i%3?'#d2a35a':'#c0392b';c.fillRect((i*67)%n,n*(.2+.36*((i*29)%31)/31),5,9)}people(c,n*.4,n*.8,n*.09,'#3b4a5a');people(c,n*.56,n*.82,n*.09,'#c98a2f')}
 if(kind==='雪橋'||kind==='橋'){c.strokeStyle='#5d6a70';c.lineWidth=n*.05;c.beginPath();c.moveTo(0,n*.7);c.quadraticCurveTo(n*.5,n*.4,n,n*.62);c.stroke();c.fillStyle=pal[0];for(let i=0;i<7;i++){c.beginPath();c.ellipse(n*(.12+.13*i),n*(.72-.05*Math.sin(i*.5)),n*.045,n*.08,0,Math.PI,tau);c.fill()}for(let i=0;i<3;i++)people(c,n*(.42+.1*i),n*(.56+.01*i),n*.08,i%2?'#c0392b':'#2f4a56',kind==='雪橋'?'#d8dde0':null)}
 if(kind==='雪木')tree(c,n*.72,n*.98,n*.95,'#2d2a2b','#f1f5f6',seed,1.2)
 if(kind==='長城'){hills(c,0,n*.38,n,n*.6,'#4f7484',seed+8,2);c.strokeStyle='#d9b58f';c.lineWidth=n*.026;c.beginPath();c.moveTo(0,n*.78);for(let i=1;i<=9;i++)c.lineTo(n*i/9,n*(.76-.045*i+.05*Math.sin(i*1.9)));c.stroke();c.fillStyle='#caa27c';for(const i of [2,5,8])c.fillRect(n*i/9-n*.03,n*(.7-.045*i+.05*Math.sin(i*1.9)),n*.06,n*.075)}
}
export function disc(mobile){
 const n=mobile?512:1024,el=document.createElement('canvas');el.width=el.height=n
 const c=pen(el.getContext('2d'),inkLetters),map=texture(el)
 let shown=-1
 function ring(r,k,f){for(let i=0;i<k;i++){c.save();c.translate(n/2,n/2);c.rotate(i*tau/k);c.translate(0,-r);f(i);c.restore()}}
 function show(i){
  if(i===shown)return false
  shown=i
  const [,name,kana,en,kind,pal]=terms[i],r=random(31+i)
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#0b0c12';c.fillRect(0,0,n,n)
  const stars=k=>{for(let j=0;j<k;j++){c.fillStyle='rgba(255,255,255,'+(.3+.7*r())+')';c.beginPath();c.arc(r()*n,r()*n,n*.0016*(1+r()),0,tau);c.fill()}}
  if(name==='星'){wash(c,0,0,n,n,['#33525b','#4b4c58','#6d5f5b']);stars(260)}
  else if(name==='盤'){
   // 「淮南子」24節気72候図。会期写真 e5e0a782。環に置く名は公知の二十四節気で、細字の内周は読めた範囲外のため線だけ残す。
   stars(120);c.strokeStyle='#e9eef2';c.lineWidth=n*.0022;for(const q of [.082,.4])  {c.beginPath();c.arc(n/2,n*.47,n*q,0,tau);c.stroke()}
   const names=terms.filter(t=>t.length>4).map(t=>t[1]);c.save();c.translate(0,-n*.03)
   ring(n*.41,24,j=>{c.beginPath();c.moveTo(0,n*.01);c.lineTo(0,n*.328);c.stroke()});ring(n*.43,24,j=>{c.rotate(0);text(c,names[(j+12)%24],0,0,n*.026,'#fff',gothic,'center')});c.restore()
   text(c,'《淮南子》24节气72候图',n/2,n*.955,n*.022,'#fff',gothic,'center')
  }else if(name==='宿'||name==='図'){
   stars(name==='図'?900:160);c.strokeStyle='#dfe8ee';c.lineWidth=n*.002
   if(name==='図'){for(const q of [.1,.24,.44,.465]){c.beginPath();c.arc(n/2,n/2,n*q,0,tau);c.stroke()}ring(n*.465,28,()=>{c.beginPath();c.moveTo(0,0);c.lineTo(0,n*.365);c.stroke()})}
   else for(let j=0;j<24;j++){let x=n*(.2+.6*r()),y=n*(.2+.6*r());c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.5)*n*.09;y+=(r()-.5)*n*.09;c.lineTo(x,y);c.fillStyle='#fff';c.fillRect(x-n*.004,y-n*.004,n*.008,n*.008)}c.stroke()}
  }else if(!kind){
   // 1:55〜2:15 の文様盤。竜・花・連珠の環と四つの地色。
   const p={緑:['#4a9d86','#c23c4a','#d9b46a','#1f5f54'],紅:['#a51f38','#5cb7b0','#e6c06a','#6d1226'],白:['#ece8de','#3f8f7a','#c99a55','#a43a45'],藍:['#1f3f73','#d9b46a','#e4d7bd','#8d2f45']}[name]
   c.fillStyle=p[0];c.fillRect(0,0,n,n);c.lineWidth=n*.006;c.strokeStyle=p[2];for(const q of [.47,.35,.23,.12]){c.beginPath();c.arc(n/2,n/2,n*q,0,tau);c.stroke()}
   ring(n*.41,12,()=>{c.strokeStyle=p[2];c.lineWidth=n*.012;c.beginPath();c.moveTo(-n*.08,0);c.bezierCurveTo(-n*.04,-n*.05,-n*.02,n*.05,n*.03,0);c.bezierCurveTo(n*.05,-n*.03,n*.07,-n*.02,n*.08,n*.015);c.stroke();c.lineWidth=n*.004;for(let k=0;k<4;k++){c.beginPath();c.moveTo(-n*.05+k*n*.03,0);c.lineTo(-n*.06+k*n*.03,n*.026);c.stroke()}})
   ring(n*.29,16,()=>{c.fillStyle=p[1];for(let k=0;k<6;k++){c.beginPath();c.ellipse(Math.cos(k*tau/6)*n*.02,Math.sin(k*tau/6)*n*.02,n*.014,n*.009,k*tau/6,0,tau);c.fill()}c.fillStyle=p[2];c.beginPath();c.arc(0,0,n*.008,0,tau);c.fill()})
   ring(n*.235,60,()=>{c.fillStyle='#f4efe2';c.beginPath();c.arc(0,0,n*.006,0,tau);c.fill()})
   ring(n*.175,12,()=>{c.fillStyle=p[3];c.beginPath();c.ellipse(0,0,n*.032,n*.022,0,0,tau);c.fill();c.fillStyle=p[2];c.beginPath();c.arc(0,0,n*.01,0,tau);c.fill()})
   c.fillStyle=p[0];c.beginPath();c.arc(n/2,n/2,n*.1,0,tau);c.fill()
  }else{
   scene(c,n,kind,pal,200+i)
   const lower=['傘','塔','柿','舟'].includes(kind),y=lower?.13:.2
   column(c,name,n*.3,n*(y+.06),n*.1,'#141414',1.02,'"Kaiti SC","STKaiti",'+mincho);text(c,kana,n*.3,n*(y+.32),n*.026,'#1c1c1c',mincho,'center');text(c,en,n*.3,n*(y+.357),n*.028,'#1c1c1c',mincho,'center')
  }
  map.needsUpdate=true
  return true
 }
 return {map,show,get shown(){return shown}}
}
