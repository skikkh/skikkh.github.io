// P19。読める掲示と壁の絵を一枚へまとめて描く。写真は貼らず、版面と配色から描き直す。
// 地図の文言・位置は会期中の来場者写真で読めたものだけ。判読できない細字は載せない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {land,lakes,others,japan,borders} from './hall-p19-map.js'
// 2048四方に置く各図の範囲 [x,y,幅,高さ]
export const cells={
 map:[0,0,1130,1025],lake:[1140,0,900,700],forest:[1140,710,900,620],
 mosaic:[0,1035,1130,700],panels:[0,1745,2048,200],guide:[1140,1340,250,170],exit:[1400,1340,250,170],
 screen:[1660,1340,380,250],stamp:[1140,1520,200,215],exitlight:[1350,1520,130,70],entrance:[1350,1600,300,135],flag:[1660,1600,190,95],tablet:[1860,1600,188,136],banner:[0,1950,2048,96]
}
export function region(name,u0=0,v0=0,u1=1,v1=1){
 const [x,y,w,h]=cells[name],p=.75
 const a=(x+p+(w-2*p)*u0)/2048,b=(x+p+(w-2*p)*u1)/2048,c=1-(y+h-p-(h-2*p)*v0)/2048,d=1-(y+h-p-(h-2*p)*v1)/2048
 return [a,c,b,d]
}
const jp='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
const narrow='"Oswald","Barlow Condensed","Arial Narrow",Impact,'+jp
function maple(c,x,y,r,fill){
 // 11の角を持つカエデ。旗と掲示に共通。
 const p=[[0,-1],[.19,-.63],[.42,-.74],[.33,-.24],[.6,-.5],[.67,-.37],[.95,-.42],[.85,-.1],[.95,0],[.51,.36],[.56,.53],[.06,.47],[.08,1],[-.08,1],[-.06,.47],[-.56,.53],[-.51,.36],[-.95,0],[-.85,-.1],[-.95,-.42],[-.67,-.37],[-.6,-.5],[-.33,-.24],[-.42,-.74],[-.19,-.63]]
 c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(x+a*r,y+b*r):c.moveTo(x+a*r,y+b*r));c.closePath();c.fillStyle=fill;c.fill()
}
function fitted(c,text,x,y,size,width,font=narrow,weight=700){
 c.font=`${weight} ${size}px ${font}`
 const w=c.measureText(text).width
 c.save();c.translate(x,y);if(width)c.scale(width/w,1);c.fillText(text,0,0);c.restore()
}
function map(c){
 c.fillStyle='#bab4ac';c.fillRect(0,0,1400,1270)
 const fill=(list,color,stroke)=>{for(const q of list){c.beginPath();for(let i=1;i<q.length;i+=2)i>1?c.lineTo(q[i],q[i+1]):c.moveTo(q[i],q[i+1]);c.closePath();c.fillStyle=q[0]?'#bab4ac':color;c.fill();if(stroke&&!q[0]){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}}}
 fill(others,'#d9d8d4')
 fill(land,'#e8341d',1);fill(lakes,'#221f63',2.4)
 c.strokeStyle='#fff';c.lineWidth=3.2;c.lineJoin='round'
 for(const b of borders){c.beginPath();for(let i=0;i<b.length;i+=2)i?c.lineTo(b[i],b[i+1]):c.moveTo(b[i],b[i+1]);c.stroke()}
 // 上の白帯と、日本を示す円
 c.fillStyle='#efeeec';c.fillRect(0,0,1400,180)
 c.beginPath();c.arc(96,146,309,0,7);c.fill()
 c.setLineDash([1,8]);c.lineCap='round';c.lineWidth=5;c.strokeStyle='#26201f';c.beginPath();c.arc(96,146,309,0,7);c.stroke();c.setLineDash([]);c.lineCap='butt'
 fill(japan,'#a19b93')
 c.fillStyle='#221c1b';c.textAlign='left';c.textBaseline='middle'
 fitted(c,'JAPAN',151,339,31,64);fitted(c,'JAPON',151,366,31,64);fitted(c,'日本',151,395,32,56,jp,800)
 clock(c,249,361,25,12,3);c.fillStyle='#221c1b';c.textAlign='center';c.font='500 17px '+jp;c.fillText('12:00',246,398)
 c.fillStyle='#e8341d';c.textAlign='left';fitted(c,'CANADA',692,92,106,296,narrow,700);fitted(c,'カナダ',1034,90,104,270,jp,900)
 c.fillStyle='#fff';c.textAlign='center'
 const names=[[243,566,['YUKON'],'ユーコン準州',52],[368,566,['NORTHWEST','TERRITORIES'],'',84],[368,609,['TERRITOIRES DU','NORD-OUEST'],'ノースウエスト準州',108],[620,641,['NUNAVUT'],'ヌナブト準州',66],
 [271,699,['BRITISH','COLUMBIA'],'',70],[271,743,['COLOMBIE-','BRITANNIQUE'],'ブリティッシュ・|コロンビア州',92],[374,834,['ALBERTA'],'アルバータ州',56],[474,898,['SASKATCHEWAN'],'サスカチュワン州',104],[591,840,['MANITOBA'],'マニトバ州',72],[745,936,['ONTARIO'],'オンタリオ州',58],[910,864,['QUÉBEC'],'ケベック州',50]]
 for(const [x,y,en,ja] of names){
  let h=y;for(const s of en){c.font='600 21px '+narrow;c.fillText(s,x,h);h+=20}
  if(ja)for(const s of ja.split('|')){c.font='700 16px '+jp;c.fillText(s,x,h);h+=17}
 }
 c.textAlign='left'
 for(const [x,y,en,ja] of [[1054,708,['NEWFOUNDLAND AND LABRADOR','TERRE-NEUVE-ET-LABRADOR'],'ニューファンドランド＆ラブラドール州'],[1146,966,['PRINCE EDWARD ISLAND','ÎLE-DU-PRINCE-ÉDOUARD'],'プリンス・エドワード・アイランド州'],[1104,1023,['NOVA SCOTIA','NOUVELLE-ÉCOSSE'],'ノバスコシア州'],[1046,1081,['NEW BRUNSWICK','NOUVEAU-BRUNSWICK'],'ニュー・ブランズウィック州']]){
  let h=y;for(const s of en){c.font='500 20px '+narrow;c.fillText(s,x,h);h+=17}
  c.font='600 15px '+jp;c.fillText(ja,x,h)
 }
 c.fillStyle='#f6f4f1';c.textAlign='center'
 for(const [x,y,l] of [[713,764,['Hudson Bay','Baie d’Hudson','ハドソン湾']],[378,422,['Arctic Ocean','Océan Arctique','北極海']],[1220,1168,['Atlantic Ocean','Océan Atlantique','大西洋']],[60,712,['Pacific Ocean','Océan Pacifique','太平洋']]])l.forEach((s,i)=>{c.font='500 10.5px '+jp;c.fillText(s,x,y+i*11)})
 const towns=[[227,626,'Whitehorse','ホワイトホース',1],[428,686,'Yellowknife','イエローナイフ',1],[382,873,'Edmonton','エドモントン',-1],[359,923,'Calgary','カルガリー',1],[224,912,'Vancouver','バンクーバー',1],[214,928,'Victoria','ビクトリア',-1],[482,965,'Regina','レジャイナ',-1],[585,985,'Winnipeg','ウィニペグ',-1],[913,1048,'Ottawa','オタワ',-1],[867,1092,'Toronto','トロント',1],[947,1027,'Montréal','モントリオール',-1],[979,987,'Québec','ケベック・シティ',-1],[857,636,'Iqaluit','イカルイト',-1],[1201,835,"St. John's",'セント・ジョンズ',1],[1040,982,'Fredericton','フレデリクトン',-1],[1094,984,'Halifax','ハリファックス',1],[1084,947,'Charlottetown','シャーロットタウン',-1]]
 for(const [x,y,en,ja,side] of towns){
  c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?2.4:5.8;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()
  c.textAlign=side>0?'left':'right';c.font='500 10px '+jp;c.fillText(en,x+side*9,y-4);c.fillText(ja,x+side*9,y+6)
 }
 for(const [x,y,h,t] of [[253,947,20,'20:00'],[401,997,21,'21:00'],[606,1020,22,'22:00'],[936,1058,23,'23:00'],[1023,1002,24,'24:00'],[1142,849,.5,'0:30']]){clock(c,x,y,10,h,1.4);c.fillStyle='#2b2524';c.textAlign='center';c.font='500 8px '+jp;c.fillText(t,x,y+17)}
 function clock(c,x,y,r,h,w){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#f3f1ee';c.fill();c.lineWidth=w*.7;c.strokeStyle='#2b2524';c.stroke();c.beginPath();const a=(h%12)/6*Math.PI-Math.PI/2,m=(h%1)*2*Math.PI-Math.PI/2;c.moveTo(x+Math.cos(m)*r*.72,y+Math.sin(m)*r*.72);c.lineTo(x,y);c.lineTo(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52);c.stroke()}
}
const seeded=s=>()=>{s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9|0;return ((s^s>>>13)>>>0)/4294967296}
function ridge(c,w,h,base,amp,seed,color,step=6){
 const r=seeded(seed),p=Array.from({length:7},()=>[r()*6.28,.6+r()*1.2])
 c.beginPath();c.moveTo(0,h)
 for(let x=0;x<=w;x+=step){let y=0;p.forEach(([a,k],i)=>{y+=Math.abs(Math.sin(x/w*(i*2.7+1.6)*k*3.1+a))/(i+1.2)});c.lineTo(x,base-amp*(y/2.1)+((x*7919)%13-6)*amp*.008)}
 c.lineTo(w,h);c.closePath();c.fillStyle=color;c.fill()
}
// 夕映えの山と湖。空、雪の稜線、青い尾根、湖面、右手前の岩という実物の構成。
function lake(c,w,h){
 let g=c.createLinearGradient(0,0,0,h*.42);g.addColorStop(0,'#c8d6e4');g.addColorStop(.45,'#f3e2bf');g.addColorStop(1,'#eebd86');c.fillStyle=g;c.fillRect(0,0,w,h)
 ridge(c,w,h,h*.40,h*.17,11,'#7f93b8',3)
 c.save();c.globalAlpha=.75;ridge(c,w,h,h*.385,h*.15,11,'#f0d9cf',3);c.restore();ridge(c,w,h,h*.41,h*.14,11,'#6c83ad',3)
 ridge(c,w,h,h*.50,h*.15,29,'#456a99',4);ridge(c,w,h,h*.58,h*.12,37,'#2c4d75',4);ridge(c,w,h,h*.63,h*.08,43,'#1c3350',3)
 // 針葉樹の縁
 const r=seeded(5);c.fillStyle='#152840';for(let i=0;i<360;i++){const x=r()*w,b=h*(.655+.03*r()),t=h*(.02+.03*r());c.beginPath();c.moveTo(x,b-t);c.lineTo(x+t*.2,b);c.lineTo(x-t*.2,b);c.fill()}
 g=c.createLinearGradient(0,h*.65,0,h*.9);g.addColorStop(0,'#5a7ca6');g.addColorStop(.35,'#c8d4e2');g.addColorStop(1,'#7f98b8');c.fillStyle=g;c.fillRect(0,h*.655,w,h*.35)
 c.strokeStyle='rgba(255,255,255,.22)';for(let i=0;i<70;i++){const x=r()*w,y=h*(.68+.24*r());c.lineWidth=.6+r();c.beginPath();c.moveTo(x,y);c.lineTo(x+20+60*r(),y);c.stroke()}
 // 手前の岩。平たい割れ面を重ねる。
 c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.95);for(let i=0;i<=22;i++){const x=w*(i/22);c.lineTo(x,h*(.955-.17*Math.pow(Math.sin(Math.min(1,i/19)*Math.PI*.62),1.5)+.012*(r()-.5)))}c.lineTo(w,h);c.closePath();c.fillStyle='#7d6552';c.fill();c.save();c.clip()
 for(let i=0;i<260;i++){const x=r()*w,y=h*(.76+.25*r()),s=10+36*r();c.fillStyle=['#a98a70','#5b4838','#c3a588','#8b7260','#3f3229'][r()*5|0];c.globalAlpha=.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+s,y-s*.28);c.lineTo(x+s*1.3,y+s*.12);c.lineTo(x+s*.3,y+s*.32);c.fill()}
 c.restore()
}
// 黄葉の林と落ち葉の小道。
function forest(c,w,h){
 const r=seeded(77);let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f4cf4c');g.addColorStop(.55,'#d89a22');g.addColorStop(1,'#8d4c17');c.fillStyle=g;c.fillRect(0,0,w,h)
 const dab=(x,y,s,color,a)=>{c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.ellipse(x,y,s,s*.62,r()*3,0,7);c.fill()}
 for(let i=0;i<1500;i++)dab(r()*w,h*.66*r(),4+13*r(),['#ffe169','#f6c22d','#e39a16','#fff0a0','#b9791a'][r()*5|0],.4)
 for(let layer=0;layer<3;layer++)for(let i=0;i<15+layer*4;i++){
  const x=r()*w,t=(1.5+layer*2.6)*(.7+r()*.8),b=h*(.62+layer*.06);if(Math.abs(x-w*.55)<w*(.03+.055*layer))continue
  c.globalAlpha=.55+layer*.18;c.strokeStyle=['#8a6a3a','#4a3820','#241a12'][layer];c.lineWidth=t;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+6*(r()-.5),h*.3,x+20*(r()-.5),-6);c.stroke()
  for(let j=0;j<5;j++){const y=h*(.08+.42*r()),d=r()<.5?-1:1;c.lineWidth=t*.3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*22,y-18,x+d*(34+40*r()),y-24-26*r());c.stroke()}
 }
 for(let i=0;i<2600;i++){const y=h*.74*Math.pow(r(),1.15);dab(r()*w,y,2+6*r(),['#ffd83f','#f8b61c','#ffeb88','#e07c12','#c9541a'][r()*5|0],.72)}
 for(let i=0;i<460;i++)dab(w*.17*r(),h*(.3+.45*r()),3+8*r(),['#c9400f','#e8641a','#9c2c10'][r()*3|0],.6)
 c.globalAlpha=1;c.fillStyle='#a5591c';c.beginPath();c.moveTo(w*.535,h*.6);c.quadraticCurveTo(w*.48,h*.75,w*.18,h);c.lineTo(w*.92,h);c.quadraticCurveTo(w*.7,h*.77,w*.585,h*.6);c.fill()
 for(let i=0;i<3200;i++){const y=h*(.6+.4*r()),k=(y/h-.6)/.4;dab(w*(.55+(r()-.5)*(.1+.95*k)),y,1.2+4.6*k*r(),['#d98a2c','#b5601a','#f0b34a','#7c3c12','#c9742a'][r()*5|0],.75)}
 c.globalAlpha=1
}
// 肖像の壁。人物の顔は再現せず、六枚の割付、帽子と旗、地色だけを描く。
function mosaic(c,w,h){
 const r=seeded(9),cw=w/3,ch=h/2
 const scenes=[['#8d9aa8','#c62a2c','#d9b08f','scarf'],['#6f4b46','#e9e3dc','#5a3a2c','cap'],['#a8692f','#2a211d','#c99470','toque'],['#cfd4da','#b2272d','#c8987a','band'],['#c9ccd2','#4a2f22','#a87455','curl'],['#d8e3ea','#c92b2e','#b98263','flag']]
 scenes.forEach(([bg,wear,skin,kind],i)=>{
  const x=i%3*cw,y=(i/3|0)*ch;c.save();c.beginPath();c.rect(x,y,cw,ch);c.clip();c.translate(x,y)
  const g=c.createRadialGradient(cw*.5,ch*.4,10,cw*.5,ch*.5,ch*.9);g.addColorStop(0,bg);g.addColorStop(1,'#4d4a4a');c.fillStyle=g;c.fillRect(0,0,cw,ch)
  for(let j=0;j<26;j++){c.globalAlpha=.16;c.fillStyle=['#fff','#d8262a','#f3c08e','#5b6c7d'][r()*4|0];c.beginPath();c.arc(r()*cw,r()*ch,10+30*r(),0,7);c.fill()}c.globalAlpha=1
  const X=cw*(kind==='flag'?.56:.5),Y=ch*(kind==='flag'?.42:.46),R=ch*.2
  c.fillStyle=wear;c.beginPath();c.moveTo(X-R*2.1,ch);c.quadraticCurveTo(X-R*1.9,Y+R*1.35,X-R*.5,Y+R*1.15);c.lineTo(X+R*.5,Y+R*1.15);c.quadraticCurveTo(X+R*1.9,Y+R*1.35,X+R*2.1,ch);c.fill()
  if(kind==='toque'||kind==='band'){c.fillStyle=kind==='toque'?'#8a5a38':'#1f1715';c.beginPath();c.ellipse(X,Y+R*.35,R*1.16,R*1.75,0,0,7);c.fill()}
  if(kind==='curl'){c.fillStyle='#33211a';for(let j=0;j<60;j++){const a=r()*6.28,d=R*(.75+.6*r());c.beginPath();c.arc(X+Math.cos(a)*d,Y-R*.12+Math.sin(a)*d*.95,R*.3,0,7);c.fill()}}
  c.fillStyle=skin;c.fillRect(X-R*.34,Y+R*.7,R*.68,R*.6);c.beginPath();c.ellipse(X,Y,R*.8,R*1.02,0,0,7);c.fill()
  if(kind==='cap'){c.fillStyle='#f2efeb';c.beginPath();c.arc(X,Y-R*.36,R*.98,Math.PI,0);c.fill();c.fillRect(X-R*1.12,Y-R*.42,R*2.24,R*.2);c.fillStyle='#d3262b';c.textAlign='center';c.textBaseline='middle';c.font=`italic 700 ${R*.5}px Georgia,serif`;c.fillText('Canada',X,Y-R*.76)}
  if(kind==='toque'){c.fillStyle='#df6a35';c.beginPath();c.arc(X,Y-R*.38,R*.94,Math.PI,0);c.fill();c.fillRect(X-R*.98,Y-R*.6,R*1.96,R*.34);c.strokeStyle='#b94f22';c.lineWidth=2;for(let j=-6;j<=6;j++){c.beginPath();c.moveTo(X+j*R*.15,Y-R*.6);c.lineTo(X+j*R*.15,Y-R*.27);c.stroke()}}
  if(kind==='scarf'){c.fillStyle='#ede8e6';c.beginPath();c.arc(X,Y-R*.2,R*1.05,Math.PI*.98,.02*Math.PI);c.fill();c.fillRect(X-R*1.05,Y-R*.3,R*.3,R*1.6);c.fillRect(X+R*.75,Y-R*.3,R*.3,R*1.6);for(let j=0;j<9;j++)maple(c,X-R*.85+R*.21*j,Y-R*.72-R*.3*Math.sin(j/8*Math.PI),R*.11,'#d3262b')}
  if(kind==='band'){c.fillStyle='#d3262b';c.beginPath();c.arc(X,Y-R*.42,R*.88,Math.PI,0);c.arc(X,Y-R*.42,R*.66,0,Math.PI,true);c.fill()}
  const flags={scarf:[[.0,.42,.34]],cap:[[.72,.0,.34],[.0,.5,.28]],flag:[[.16,.03,.26]],curl:[],band:[],toque:[]}[kind]
  for(const [fx,fy,fw] of flags)flag(c,fx*cw,fy*ch,fw*cw,fw*cw*.5,-.12)
  c.restore()
 })
 c.fillStyle='rgba(255,255,255,.5)';c.fillRect(cw-1,0,1.4,h);c.fillRect(2*cw-1,0,1.4,h);c.fillRect(0,ch-1,w,1.4)
}
function flag(c,x,y,w,h,turn=0){c.save();c.translate(x,y);c.rotate(turn);c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#d8262a';c.fillRect(0,0,w*.25,h);c.fillRect(w*.75,0,w*.25,h);maple(c,w/2,h*.5,h*.36,'#d8262a');c.restore()}
// 宇宙展示の内周の盤。迷路状の溝、赤・緑・水色の釦、つまみの列は写真で見える並び。
function panels(c,w,h){
 const n=8,pw=w/n
 const bolts=(x,y,a,b)=>{c.fillStyle='#565a5e';for(let i=0;i<=5;i++)for(const k of [0,1]){c.beginPath();c.arc(x+a*i/5,y+b*k,1.6,0,7);c.fill()}}
 const plate=(x,y,a,b,fill='#d2d4d3')=>{c.fillStyle='#767a7c';c.fillRect(x-1.5,y-1.5,a+3,b+3);c.fillStyle=fill;c.fillRect(x,y,a,b)}
 const keys=(x,y,colors,s=11,gap=17)=>colors.forEach((q,i)=>{if(!q)return;c.fillStyle='#3a3f42';c.fillRect(x+i*gap-1,y-1,s+2,s*1.25+2);c.fillStyle=q;c.fillRect(x+i*gap,y,s,s*1.25)})
 const toggles=(x,y,k,gap=15)=>{for(let i=0;i<k;i++){c.fillStyle='#4a4f53';c.beginPath();c.arc(x+i*gap,y,3.4,0,7);c.fill();c.fillStyle='#8b9094';c.fillRect(x+i*gap-1.4,y-9,2.8,9)}}
 // 写真に見える二種の迷路。輪郭線の折れをそのまま線分で置く。
 const maze=(x,y,s,kind)=>{plate(x-6,y-6,s+12,s*1.05+12,'#c9cccb');c.strokeStyle='#33373a';c.lineWidth=s*.066;c.lineCap='butt'
  const l=kind?[[0,0,.36,0],[.18,0,.18,.3],[0,.14,.05,.14,.05,.98],[.18,.42,.18,.98],[.32,.14,.32,.5,.05,.5],[.32,.64,.32,.98],[.48,0,.48,.36,.98,.36],[.62,.02,.62,.22],[.76,0,.98,0,.98,.22,.76,.22],[.46,.5,.98,.5],[.46,.64,.46,.98,.62,.98,.62,.64],[.76,.64,.76,.98],[.9,.64,.9,.98]]
   :[[0,0,.44,0,.44,.44,.14,.44,.14,.16,.3,.16,.3,.3],[0,.12,0,.6,.44,.6],[.58,0,.98,0],[.58,.0,.58,.46],[.72,.14,.98,.14],[.72,.14,.72,.46,.98,.46,.98,.28],[0,.74,.98,.74],[.58,.6,.98,.6],[0,.88,.7,.88],[.84,.88,.98,.88],[0,.74,0,1],[.0,1,.98,1]]
  for(const p of l){c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(x+p[i]*s,y+p[i+1]*s):c.moveTo(x+p[i]*s,y+p[i+1]*s);c.stroke()}}
 const G='#3f8f63',R='#c0383a',B='#58b6c4'
 for(let i=0;i<n;i++){
  const x=i*pw,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a9adae');g.addColorStop(.75,'#cfcdc6');g.addColorStop(1,'#efdfb2');c.fillStyle=g;c.fillRect(x,0,pw,h)
  c.fillStyle='#6c7073';c.fillRect(x,0,4,h);c.fillRect(x+pw-4,0,4,h);c.strokeStyle='#7d8284';c.lineWidth=1.4;c.strokeRect(x+9,8,pw-18,h-34)
  bolts(x+22,17,pw-44,h-52)
  const k=[0,1,2,3,0,1,4,3][i]
  if(k===0){plate(x+30,34,112,108);keys(x+38,40,[G,G,G,'',G,G]);toggles(x+42,76,6);keys(x+38,88,[R,R,'','',R,R]);toggles(x+42,128,6);maze(x+158,44,72,0)}
  if(k===1){plate(x+28,52,20,26,'#dfe0de');toggles(x+38,69,1);keys(x+26,96,[R,R,R],8,11);plate(x+118,28,92,122);toggles(x+128,46,6);toggles(x+128,72,6);toggles(x+128,98,6);keys(x+126,116,[G,'','','','',G],10,14)}
  if(k===2){plate(x+26,60,90,82,'#dcdedd');keys(x+34,96,[B,'','','',B],13,15);toggles(x+40,80,5);plate(x+136,48,76,94,'#dcdedd');keys(x+144,54,[B,'','',B],13,17);keys(x+144,102,[B,B,B,B],13,17)}
  if(k===3){plate(x+26,46,18,28,'#dfe0de');toggles(x+35,66,1);maze(x+92,36,96,1);c.fillStyle='#2c3033';c.beginPath();c.arc(x+224,100,8,0,7);c.fill()}
  if(k===4){plate(x+40,40,58,58,'#1f2224');c.strokeStyle='#c9ced0';c.lineWidth=2;for(let j=0;j<14;j++){c.beginPath();c.moveTo(x+44+(j*37%50),44+(j*23%50));c.lineTo(x+44+((j*37+19)%50),44+((j*23+31)%50));c.stroke()}plate(x+128,28,86,120);keys(x+134,36,[G,'',G,'',G],9,15);toggles(x+136,74,5);keys(x+134,92,['#c05a86','','#c05a86','#c05a86'],10,17);toggles(x+136,132,5)}
 }
}
export function prints(mobile){
 if(typeof document==='undefined'||!document.createElement)return null
 const canvas=document.createElement('canvas');const k=mobile?.5:1;canvas.width=canvas.height=2048*k
 const c=pen(canvas.getContext('2d'),letters);if(!c)return null
 const draw=(name,w,h,f)=>{const [x,y,a,b]=cells[name];c.save();c.scale(k,k);c.beginPath();c.rect(x,y,a,b);c.clip();c.translate(x,y);c.scale(a/w,b/h);f(c,w,h);c.restore()}
 c.fillStyle='#777';c.fillRect(0,0,canvas.width,canvas.height)
 draw('map',1400,1270,map);draw('lake',900,700,lake);draw('forest',900,620,forest);draw('mosaic',1130,700,mosaic);draw('panels',2048,200,panels)
 const blue='#57a5cb'
 draw('entrance',370,258,(c,w,h)=>{c.fillStyle=blue;c.fillRect(0,0,w,h);c.fillStyle='#fff'
  // 五枚の葉に分かれた館の印。中央の一枚が高い。
  for(const p of [[0,-31,17,-14,9,30,-9,30,-17,-14],[20,-18,37,-8,27,30,12,30],[41,-3,56,0,45,30,30,30]])for(const m of p.length>8?[1]:[1,-1]){c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(111+m*p[i],128+p[i+1]):c.moveTo(111+m*p[i],128+p[i+1]);c.closePath();c.fill()}
  c.textAlign='left';c.textBaseline='middle';fitted(c,'Main Entrance',66,175,18,120,'Helvetica,Arial,'+jp,700);fitted(c,'Entrée principale',66,195,18,143,'Helvetica,Arial,'+jp,700);c.font='800 17px '+jp;c.fillText('正面入口',66,214)})
 draw('exit',281,203,(c,w,h)=>{c.fillStyle=blue;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.font='700 19px Helvetica,Arial,'+jp;c.fillText('Exit',57,88);c.fillText('Sortie',57,109);c.font='800 18px '+jp;c.fillText('出口',57,130)})
 draw('guide',250,170,(c,w,h)=>{c.fillStyle='#efeeec';c.fillRect(0,0,w,h);maple(c,w/2,h/2,40,'#d8262a')})
 draw('exitlight',130,70,(c,w,h)=>{c.fillStyle='#e9fbf1';c.fillRect(0,0,w,h);c.fillStyle='#18a05c';c.fillRect(6,6,w-12,h-12);c.fillStyle='#e9fbf1';c.beginPath();c.arc(62,20,5.5,0,7);c.fill();c.lineWidth=6.5;c.strokeStyle='#e9fbf1';c.lineCap='round';c.beginPath();c.moveTo(60,28);c.lineTo(54,42);c.lineTo(64,48);c.lineTo(58,58);c.moveTo(54,42);c.lineTo(42,50);c.moveTo(58,31);c.lineTo(72,38);c.moveTo(58,31);c.lineTo(46,36);c.stroke();c.lineWidth=5;c.strokeRect(84,14,26,42)})
 draw('stamp',200,215,(c,w,h)=>{c.fillStyle='#fbfbfa';c.fillRect(0,0,w,h);c.fillStyle='#d8262a';c.beginPath();c.moveTo(0,0);c.lineTo(46,0);c.quadraticCurveTo(20,70,0,96);c.fill();c.fillStyle='#2458a6';c.beginPath();c.moveTo(w,h);c.lineTo(w-70,h);c.quadraticCurveTo(w-22,h-50,w,h-108);c.fill();c.fillStyle='#17867c';c.fillRect(42,56,116,24);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 19px '+jp;c.fillText('P19',100,69);c.strokeStyle='#333';c.strokeRect(42,80,116,44);c.fillStyle='#222';c.font='800 21px '+jp;c.fillText('カナダ館',100,98);c.font='600 9px '+jp;c.fillText('Canada Pavilion',100,116);c.fillStyle='#d8262a';c.font='800 15px '+jp;c.fillText('EXPO2025',100,36);c.beginPath();c.arc(100,166,30,0,7);c.lineWidth=2.5;c.strokeStyle='#d8262a';c.stroke()})
 draw('screen',380,250,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d9b9a4');g.addColorStop(.42,'#dfc5a9');g.addColorStop(.43,'#2f9aa8');g.addColorStop(.74,'#4fb9bd');g.addColorStop(1,'#3f8fae');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#e0a23c';c.beginPath();for(let i=0;i<32;i++){const a=i*Math.PI/16,r=i%2?34:22;c.lineTo(w*.82+Math.cos(a)*r,h*.2+Math.sin(a)*r)}c.fill();c.fillStyle='#7c4337';c.beginPath();c.moveTo(0,h*.52);c.quadraticCurveTo(w*.2,h*.38,w*.4,h*.56);c.quadraticCurveTo(w*.22,h*.72,0,h*.78);c.fill();c.fillStyle='#a8433e';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.8);c.quadraticCurveTo(w*.34,h*.6,w*.72,h);c.fill()})
 draw('flag',190,95,(c,w,h)=>flag(c,0,0,w,h))
 // 端末の待機画面。灰地の下に赤いカエデの光。釦の文字は現地写真でも読めないため形だけ残す。
 draw('tablet',188,136,(c,w,h)=>{c.fillStyle='#8f8f8f';c.fillRect(0,0,w,h);const g=c.createRadialGradient(94,136,6,94,132,74);g.addColorStop(0,'#ff3a1e');g.addColorStop(.7,'#e5341d');g.addColorStop(1,'rgba(170,110,105,0)');c.fillStyle=g;c.fillRect(0,40,w,96);c.fillStyle='#fff';c.beginPath();c.roundRect?.(66,14,56,6,3);c.fill();c.fillStyle='#ffb27a';c.beginPath();c.arc(94,62,4,0,7);c.fill();c.lineWidth=1.4;c.strokeStyle='#fff';c.fillStyle='#fff';[52,82,112].forEach((x,i)=>{c.beginPath();c.roundRect?.(x,103,24,7,3.5);i?c.stroke():c.fill()})})
 draw('banner',2048,96,(c,w,h)=>{c.fillStyle='#d3dce2';c.fillRect(0,0,w,h)})
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return t
}
