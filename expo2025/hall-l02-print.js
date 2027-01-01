// L02 の版面。2025年9月2日〜15日のD棟（NEDO・BRAIN）、常設のB1・B2・A5・Cと、FLEステージの画面。
// 実写で読めた見出しと文だけを描き直す。読めない本文、二次元コード、キャラクターの図柄は入れない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
export const areas={
 earth:[0,0,1024,512],disc:[1024,0,256,256],jaxa:[1280,0,448,256],program:[1728,0,320,448],
 O2:[1024,256,128,128],N2:[1152,256,128,128],CO2:[1280,256,128,128],Ar:[1408,256,128,128],
 d01:[1024,384,192,128],d02:[1216,384,192,128],d03:[1408,384,192,128],
 arc:[0,512,1400,576],e1750:[1400,512,320,192],e1882:[1724,512,320,192],e1906:[1400,704,320,192],e1950:[1724,704,320,192],eLimit:[1400,896,320,192],connect:[1724,896,320,192],
 nitrogen:[0,1088,300,330],marine:[300,1088,300,330],green:[600,1088,300,330],limit:[900,1088,300,330],
 future:[1200,1088,300,330],crying:[1500,1088,320,330],rover:[1820,1088,228,80],lupex:[1820,1168,228,80],slim:[1820,1248,228,80],lev:[1820,1328,228,80],
 food:[0,1418,400,330],lasting:[400,1418,200,330],bio:[600,1418,300,330],catch:[900,1418,480,330],
 ticket:[1380,1418,330,240],message:[1710,1418,338,240],capsule:[1380,1658,330,90],photo:[1710,1658,338,90],
 mural:[0,1748,450,300],institute:[450,1748,300,300],patients:[750,1748,340,300],fle:[1090,1748,300,170],dots:[1390,1748,300,170],hydro:[1690,1748,110,300],tablet:[1800,1748,240,150],nedo:[1800,1898,240,150],trinity:[1090,1918,300,130],biostar:[1390,1918,300,130]
}
const face='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
// 陸の輪郭。経度と緯度の粗い折れ線。
const land=[
 [-168,66,-156,71,-128,70,-95,72,-82,68,-94,60,-82,55,-78,62,-64,59,-56,52,-66,45,-74,40,-81,31,-81,25,-84,30,-97,27,-97,20,-88,21,-83,10,-78,8,-92,15,-105,20,-114,30,-124,40,-124,48,-134,58,-152,60,-165,60],
 [-78,8,-62,10,-50,1,-35,-6,-39,-17,-48,-27,-58,-38,-66,-46,-68,-54,-74,-50,-72,-30,-70,-18,-81,-5],
 [-17,15,-10,30,-5,36,10,37,20,31,32,31,38,18,43,11,51,12,40,-4,40,-16,33,-26,26,-34,18,-34,12,-18,13,-6,8,4,-6,5,-13,9],
 [-9,37,-9,44,-1,46,2,51,10,54,8,58,5,61,15,69,28,71,42,67,60,69,75,73,105,78,140,73,170,69,179,66,163,60,156,52,142,59,135,54,140,47,128,41,129,35,122,38,121,30,110,20,106,10,100,13,103,2,98,9,94,17,88,22,80,15,77,8,72,20,62,25,56,27,50,30,56,24,59,22,44,13,35,28,36,36,27,37,22,37,18,41,12,45,18,40,12,38,8,44,3,42,-1,37],
 [114,-22,122,-18,131,-12,136,-12,142,-11,146,-19,153,-27,150,-37,140,-38,130,-32,116,-35],
 [-55,82,-22,82,-20,72,-42,60,-52,66],[130,31,135,34,141,37,142,43,145,44,140,41,137,37,131,34],[44,-25,50,-15,47,-25],[-5,50,1,52,-4,58,-6,55],
 [95,5,105,-5,104,-2],[109,1,117,6,118,-3,111,-3],[131,-1,141,-3,147,-9,138,-8],[167,-46,174,-41,178,-38,174,-35,172,-43],[-24,65,-14,65,-18,63]
]
export function sheet(p,s=1){
 p.scale(s,s);p.clearRect(0,0,2048,2048)
 const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
 const disc=(x,y,r,c,e=r)=>{p.beginPath();p.ellipse(x,y,r,e,0,0,Math.PI*2);p.fillStyle=c;p.fill()}
 const loop=(x,y,r,c,w,e=r)=>{p.beginPath();p.ellipse(x,y,r,e,0,0,Math.PI*2);p.strokeStyle=c;p.lineWidth=w;p.stroke()}
 const poly=(v,c)=>{p.beginPath();for(let i=0;i<v.length;i+=2)i?p.lineTo(v[i],v[i+1]):p.moveTo(v[i],v[i+1]);p.closePath();p.fillStyle=c;p.fill()}
 const line=(v,c,w)=>{p.beginPath();for(let i=0;i<v.length;i+=2)i?p.lineTo(v[i],v[i+1]):p.moveTo(v[i],v[i+1]);p.strokeStyle=c;p.lineWidth=w;p.stroke()}
 const text=(s,x,y,size,c='#222',align='left',weight=600,wide)=>{p.fillStyle=c;p.font=`${weight} ${size}px ${face}`;p.textAlign=align;p.textBaseline='alphabetic';wide?p.fillText(s,x,y,wide):p.fillText(s,x,y)}
 const area=(k,c)=>{const v=areas[k];box(...v,c);return v}
 // 地球儀の表示。2025/9/15の実写と同じ1880年の題。
 {const [x,y,w,h]=area('earth','#123a72')
  const at=(lon,lat)=>[x+(lon+180)/360*w,y+(90-lat)/180*h]
  box(x,y+h*.93,w,h*.07,'#8a99a5')
  for(const v of land){const q=[];for(let i=0;i<v.length;i+=2)q.push(...at(v[i],v[i+1]));poly(q,'#454d43')}
  for(let i=0;i<=24;i++)line([x+i*w/24,y,x+i*w/24,y+h],'#0f2c52',1)
  for(const lon of [-38,72,-152]){const [u,v]=at(lon,-9)
   text('1880',u,v,42,'#e8edf2','center',700,98)
   text('世界のCO₂排出量の変化',u,v+20,14,'#e8edf2','center',700,122)
   text("Changes in the world's",u,v+35,12.5,'#e8edf2','center',600,112);text('CO₂ emissions',u,v+48,12.5,'#e8edf2','center',600,80)}
  for(const [lon,lat] of [[-1,53],[10,51],[2,47],[-77,40]]){const [u,v]=at(lon,lat);disc(u,v,3.5,'#e2332c')}
 }
 // 月面の空に見える地球。経度140度を中心にした正射影。
 {const [x,y,w]=area('disc','#020308'),r=w*.47,cx=x+w/2,cy=y+w/2,L=150*Math.PI/180,B=12*Math.PI/180
  disc(cx,cy,r,'#0b4ea8')
  for(const v of land){const q=[]
   for(let i=0;i<v.length;i+=2){
    const n=(i+2)%v.length
    for(let j=0;j<4;j++){const a=(v[i]+(v[n]-v[i])*j/4)*Math.PI/180-L,b=(v[i+1]+(v[n+1]-v[i+1])*j/4)*Math.PI/180
     if(Math.sin(B)*Math.sin(b)+Math.cos(B)*Math.cos(b)*Math.cos(a)<.02)continue
     q.push(cx+r*Math.cos(b)*Math.sin(a),cy-r*(Math.cos(B)*Math.sin(b)-Math.sin(B)*Math.cos(b)*Math.cos(a)))}}
   if(q.length>5)poly(q,'#5d7d49')}
  for(const [u,v,a,b,t] of [[-40,-38,62,9,-.3],[30,-60,46,8,.2],[20,8,70,10,.15],[-52,26,40,8,-.2],[30,52,68,11,-.1],[-14,82,52,9,.1],[62,-18,30,7,.4],[-20,-82,44,8,0]]){p.beginPath();p.ellipse(cx+u,cy+v,a,b,t,0,Math.PI*2);p.fillStyle='rgba(240,247,255,.72)';p.fill()}
  // 影側。
  p.beginPath();p.arc(cx,cy,r+1,-Math.PI*.18,Math.PI*.62);p.quadraticCurveTo(cx+r*.5,cy+r*.18,cx+r*Math.cos(-Math.PI*.18),cy+r*Math.sin(-Math.PI*.18));p.closePath();p.fillStyle='rgba(1,4,18,.7)';p.fill()
  loop(cx,cy,r,'#6fb4ff',2)
 }
 // 透明の窓文字。
 {const [x,y]=areas.jaxa
  p.save();p.translate(x+24,y+150);p.transform(1,0,-.18,1.24,0,0)
  text('JAXA',46,0,98,'#fff','left',900,310)
  p.restore()
  poly([x+70,y+206,x+186,y+20,x+166,y+140],'#fff');poly([x+20,y+116,x+300,y+88,x+180,y+128],'#fff')
  text('宇宙航空研究開発機構',x+150,y+196,27,'#fff','left',600,280);text('Japan Aerospace Exploration Agency',x+150,y+220,16,'#fff','left',500,280)
 }
 {const [x,y,w]=area('program','#101114')
  text('JAXA Experience Theater “The MOON”',x+w/2,y+28,15.5,'#fff','center',600,300);text("Today's Program",x+w/2,y+56,25,'#fff','center',600)
  const a='月面重力体験',b='Moon Gravity Experience',c='上坂浩光プロデュース',d='Space Theater STORY '
  const rows=[['10:00～11:00',a,b],['11:00～12:00',c,d+'1+2'],['12:00～13:00',c,d+'1+3'],['13:00～14:00','模型展示  Space Square','絶景フォト体験  High-res Photo Experience','想いを宇宙へ  Hopeful Space'],['14:00～15:00',c,d+'1+4'],['15:00～16:00','模型展示  Space Square','絶景フォト体験  High-res Photo Experience','想いを宇宙へ  Hopeful Space'],['16:00～17:00',c,d+'1+2'],['17:00～18:00',c,d+'1+3'],['18:00～19:00',a,b],['19:00～20:00',c,d+'1+4'],['20:00～21:00',a,b]]
  rows.forEach((v,i)=>{const h=y+66+i*34.4;box(x+10,h,w-20,1,'#7d7f84');text(v[0],x+12,h+21,13,'#fff','left',600,88)
   v.slice(1).forEach((s,j)=>text(s,x+106,h+(v.length>3?11+j*10:14+j*14),v.length>3?9:j?13:10,'#fff','left',500,200))})
 }
 for(const [k,c,s,n] of [['O2','#d8303c','O','2'],['N2','#a3492d','N','2'],['CO2','#2e77ad','CO','2'],['Ar','#1fa349','Ar','']]){
  const [x,y,w]=areas[k];disc(x+w/2,y+w/2,w*.47,c);loop(x+w/2,y+w/2,w*.42,'rgba(255,255,255,.35)',2)
  text(s,x+w/2-(n?8:0),y+w*.6,s.length>1&&n?42:52,'#fff','center',500);if(n)text(n,x+w/2+(s.length>1?30:24),y+w*.68,28,'#fff','center',500)
 }
 for(const s of ['01','02','03']){const [x,y,w,h]=area('d'+s,'#8f8c93')
  for(let i=0;i<6;i++){box(x,y+12+i*20,38,8,'#eceaee');box(x+w-38,y+12+i*20,38,8,'#eceaee')}
  p.strokeStyle='#f4f2f5';p.lineWidth=4;p.strokeRect(x+50,y+10,92,108);p.strokeRect(x+59,y+19,74,90);text(s,x+w/2,y+84,58,'#fff','center',700,64)}
 // 地球儀の背後の円弧壁。
 {const [x,y,w,h]=area('arc','#49bce2'),deep='#1b6fb0'
  for(const [s,e,u,v,z] of [
   ['プラスチックの普及','Widespread adoption of plastics',30,64,50],['産業革命による社会構造の変革','Transformation of social structures by the Industrial Revolution',560,50,28],
   ['ハーバー・ボッシュ法の確立','Development of the Haber-Bosch process',60,142,37],['海に流れ着くプラスチックは年間800万トン','8 million tons of plastic ends up in the sea every year',90,216,31],
   ['富栄養化','Eutrophication',30,308,54],['プラスチックゴミによる海洋汚染','Marine pollution caused by plastic waste',330,290,30],
   ['人口増加による食料不足問題','Food shortages due to population growth',100,384,38],['オゾン層破壊','Ozone layer depletion',40,470,42],['フードロス','Food waste',360,452,27],['地下水汚染','Groundwater pollution',540,474,42],
   ['プラネタリー・バウンダリー','Planetary Boundaries',30,548,36],['地球温暖化','Global warming',880,150,60],
   ['プラスチックの普及','Widespread adoption of plastics',860,262,42],['ハーバー・ボッシュ法の確立','Development of the Haber-Bosch process',820,346,33],['地下水汚染','Groundwater pollution',900,432,46],['フードロス','Food waste',1210,424,30],['富栄養化','Eutrophication',800,530,48],['オゾン層破壊','Ozone layer depletion',1060,528,44]]){
   text(s,x+u,y+v,z,'#fff','left',700,w-u-20);text(e,x+u+6,y+v+z*.56,z*.44,deep,'left',600,w-u-30)}
 }
 // 円台の縁に立つ楕円の解説。
 const oval=(k,year,title,en,foot,body)=>{const [x,y,w,h]=areas[k],cx=x+w/2,cy=y+h/2
  p.save();p.beginPath();p.ellipse(cx,cy,w*.495,h*.495,0,0,Math.PI*2);p.fillStyle=foot;p.fill()
  p.beginPath();p.ellipse(cx,cy,w*.475,h*.47,0,Math.PI*.96,Math.PI*2.04);p.closePath();p.fillStyle='#f8f8f8';p.fill();p.restore()
  text(year,cx,y+27,13,'#33363c','center',700);text(title,cx,y+45,16,'#33363c','center',700,210)
  body?.forEach((s,i)=>text(s,x+34,y+61+i*11.3,7.8,'#44474d','left',500,176))
  text(en[0],cx,y+h*.735,11,'#fff','center',700,190);en.slice(1).forEach((s,i)=>text(s,cx,y+h*.80+i*11,8.4,'#fff','center',500,230-i*36))
  return [x,y,w,h]}
 {const [x,y]=oval('e1750','18世紀半ば～','産業革命と社会構造の変革',['The Industrial Revolution','and transformation of social structures'],'#31488c');box(x+206,y+56,54,34,'#8a8780');box(x+214,y+66,14,24,'#4e4b46');box(x+234,y+60,8,30,'#3f3d39')}
 {const [x,y]=oval('e1882','1882年','世界初の商用火力発電所',["World's first commercial thermal power plant",'Edison built the world’s first power station on Pearl Street in New York','to encourage the adoption of electricity.'],'#4a4664',['エジソンは電気を普及させるため、ニューヨーク','のパールストリートに世界初の発電所を建設しまし','た。街の一角に建てられた発電所は、石炭を燃料に','した火力発電で、街に電気照明をもたらしました。']);box(x+214,y+56,56,38,'#918b7c');for(let i=0;i<4;i++)box(x+218+i*13,y+68,9,26,'#4d483f')}
 {const [x,y]=oval('e1906','1906年','ハーバー・ボッシュ法の確立',['Development of the Haber-Bosch process'],'#2b4a92');for(let i=0;i<3;i++){box(x+206+i*20,y+58,12,32,i?'#8fc8c0':'#7aa7cf');line([x+218+i*20,y+66,x+226+i*20,y+66],'#59636e',2)}}
 {const [x,y]=oval('e1950','1950年～','プラスチックの普及',['Widespread adoption of plastics'],'#1769ad');for(const [i,c] of ['#54b4c5','#d0342f','#2b6ab0','#e9b13a'].entries()){box(x+190+i*19,y+62,13,28,c);box(x+193+i*19,y+56,7,7,'#eee')}}
 {const [x,y]=oval('eLimit','','プラネタリー・バウンダリー',['Planetary Boundaries'],'#45b8dd');for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=[24,14,20,11,22,16,10,23,15][i];p.beginPath();p.moveTo(x+226,y+76);p.arc(x+226,y+76,r,a,a+.62);p.closePath();p.fillStyle=r>19?'#e2572f':r>13?'#efb13d':'#5fae56';p.fill()}}
 // 説明壁。
 const header=(k,ja,en,c='#2b8fce',tag='#1767ad')=>{const [x,y,w,h]=area(k,'#f5f6f6');box(x,y,w,30,c);poly([x+w*.1,y,x+w*.9,y,x+w*.9-10,y+44,x+w*.1+10,y+44],tag);text(ja,x+w/2,y+31,19,'#fff','center',700,w*.68);text(en,x+w/2,y+60,11.5,'#2675aa','center',600,w*.76);return [x,y,w,h]}
 const sea=(x,y,w,h,c,d)=>{box(x,y,w,h,c);poly([x,y+h*.55,x+w*.3,y+h*.42,x+w*.62,y+h*.62,x+w,y+h*.45,x+w,y+h,x,y+h],d)}
 {const [x,y]=header('nitrogen','窒素化合物の影響','Effects of nitrogen compounds','#2478bd');box(x+30,y+78,20,20,'#8e4a92');text('N',x+40,y+93,14,'#fff','center',700)
  text('窒素化合物は、環境にどのような',x+58,y+88,12,'#33373c','left',700,214);text('影響を与えるでしょう？',x+58,y+103,12,'#33373c','left',700)
  sea(x+22,y+150,118,86,'#8fb1a0','#5f9a3d');box(x+158,y+140,120,120,'#111');disc(x+218,y+200,50,'#1c4d9f');disc(x+218,y+200,40,'#47a75c');disc(x+221,y+203,29,'#e6d94b');disc(x+214,y+205,17,'#d9782c');disc(x+209,y+206,9,'#35308f');text('オゾン層の破壊',x+218,y+132,12,'#1767ad','center',700)}
 {const [x,y]=header('marine','海洋プラスチックの影響','Effects of marine plastics');box(x+24,y+76,24,22,'#3b9b8c');text('プラスチックゴミを放置すると',x+56,y+87,12,'#33373c','left',700,214);text('海にどのような影響を与えるでしょう？',x+56,y+102,12,'#33373c','left',700,220)
  sea(x+16,y+132,126,72,'#8fb7c5','#5d7f86');sea(x+158,y+132,126,72,'#5fa9c4','#206f8f');for(let i=0;i<9;i++)box(x+24+i*13,y+178+i%3*7,8,5,['#eee','#c8574a','#e2c665'][i%3]);for(let i=0;i<5;i++)disc(x+178+i*21,y+160+i%2*16,5,'#e9eef0',3)
  sea(x+16,y+216,126,72,'#a9c8d6','#cdb98f')}
 {const [x,y]=header('green','温室効果ガスの影響','Effects of greenhouse gases','#35a5d6','#2583bf');box(x+24,y+76,24,22,'#58616a')
  sea(x+16,y+132,126,72,'#cfe2ee','#7da2bd');sea(x+158,y+132,126,72,'#9ec6e2','#4f82ab');box(x+16,y+216,126,72,'#c37e35');poly([x+16,y+262,x+60,y+250,x+142,y+268,x+142,y+288,x+16,y+288],'#6e4420');sea(x+158,y+216,126,72,'#b8b7a4','#8d7a56')}
 {const [x,y]=header('limit','地球の限界','Planetary Boundaries','#49b8dc','#2f9dcc');text('プラネタリー・バウンダリー',x+150,y+82,16,'#1767ad','center',700,220)
  for(let i=0;i<12;i++){const a=i*Math.PI/6,r=[50,30,44,24,52,34,20,46,28,40,22,48][i];p.beginPath();p.moveTo(x+150,y+196);p.arc(x+150,y+196,r,a,a+.48);p.closePath();p.fillStyle=r>42?'#d9502e':r>32?'#ec9c39':r>25?'#e6cb4c':'#55a955';p.fill()}
  for(const [u,v,c] of [[20,110,'#46606d'],[206,110,'#1b8f8d'],[20,216,'#8a2d7e'],[20,268,'#d9dcde'],[206,268,'#d9dcde'],[206,190,'#d9dcde']]){box(x+u,y+v,76,34,c);line([x+u+38,y+v+17,x+150,y+196],'#b4b8bc',1.2)}}
 // 「未来の地球」の壁。
 const wide=(k,ja,en,c='#3fb3dc')=>{const [x,y,w,h]=area(k,'#f5f6f6');box(x,y,w,24,c);poly([x+w*.16,y,x+w*.84,y,x+w*.84-9,y+37,x+w*.16+9,y+37],'#2f9fce');text(ja,x+w/2,y+27,18,'#fff','center',700,w*.6);text(en,x+w/2,y+51,10,'#2f93bd','center',600,w*.7);return [x,y,w,h]}
 {const [x,y]=wide('future','未来への取り組み','Initiatives for the future','#6cc4b8');box(x+14,y+104,272,130,'#5fb05a');box(x+14,y+104,272,22,'#4aa2d9');poly([x+14,y+214,x+100,y+200,x+190,y+222,x+286,y+206,x+286,y+234,x+14,y+234],'#3a9bd2')
  line([x+20,y+186,x+80,y+158,x+140,y+182,x+206,y+150,x+282,y+176],'#f1ead3',6);for(const [u,v] of [[40,136],[92,130],[150,140],[206,128],[252,142],[70,176],[128,196],[190,184],[244,192]]){disc(x+u,y+v,13,'#f3f6f4',11);disc(x+u,y+v,8,'#2c75a8',7)}}
 {const [x,y,w,h]=area('crying','#8d85bb');box(x,y,w,26,'#4aaed2');text('温室効果ガスの発生を抑えながら食料の生産を拡大する取り組み',x+w/2,y+18,11,'#fff','center',700,w-12);disc(x+160,y+130,62,'#c47fb4');disc(x+160,y+130,52,'#f5796b');line([x+132,y+112,x+148,y+122,x+132,y+130],'#fff',5);line([x+188,y+112,x+172,y+122,x+188,y+130],'#fff',5);p.beginPath();p.arc(x+160,y+162,13,Math.PI*1.1,Math.PI*1.9);p.strokeStyle='#fff';p.lineWidth=5;p.stroke()
  text('地球が泣いている?!',x+160,y+236,32,'#ff6f66','center',800,292);text('The Earth is crying!',x+160,y+272,25,'#ff7b72','center',800,280)}
 {const [x,y]=wide('food','食料と環境の問題','Food and environmental issues');text('今のような暮らしがずっと続けられる、あなたはそう思っていませんか？',x+200,y+78,11,'#33373c','center',700,360)
  line([x+22,y+100,x+22,y+176,x+112,y+176],'#8c9297',1.5);line([x+22,y+168,x+50,y+154,x+80,y+132,x+110,y+104],'#d4553f',2);line([x+22,y+170,x+60,y+160,x+110,y+138],'#4a86b9',2)
  for(const [u,v] of [[150,138],[182,140]]){disc(x+u,y+v,17,'#d8301f',15);poly([x+u-7,y+v-13,x+u,y+v-20,x+u+7,y+v-13],'#3c7d31')}
  for(const u of [212,230]){poly([x+u,y+118,x+u+13,y+116,x+u+8,y+162],'#ef7220');box(x+u+3,y+108,6,10,'#3c8c38')}
  box(x+262,y+92,126,82,'#d08a3f');disc(x+300,y+112,15,'#f8dc8b');box(x+262,y+150,126,24,'#40331f');box(x+318,y+122,12,40,'#5b4a35');box(x+344,y+114,10,48,'#5b4a35')
  box(x+14,y+196,110,76,'#8aa4b5');for(let i=0;i<7;i++)poly([x+14+i*16,y+272,x+24+i*16,y+272,x+70,y+220,x+68,y+220],'#5a4630');box(x+134,y+196,118,76,'#c79a50');for(let i=0;i<5;i++)line([x+134+i*24,y+272,x+146+i*20,y+240,x+140+i*24,y+222],'#8d6630',1.5)
  box(x+262,y+184,126,96,'#3e6b34');disc(x+302,y+230,21,'#c9a43b');disc(x+340,y+222,24,'#db8f38');disc(x+322,y+258,15,'#8ea845')}
 {const [x,y,w]=area('lasting','#f5f6f6');box(x,y,w,40,'#45b5dc');text('持続可能な',x+w/2,y+28,21,'#fff','center',700)}
 {const [x,y]=wide('bio','海洋生分解性プラスチック','');box(x+46,y+98,172,90,'#d6a9a0');for(let i=0;i<5;i++){disc(x+76+i*28,y+126,7,'#f0d5be');box(x+68+i*28,y+134,16,34,['#4e8f5d','#d27044','#4b7fb8','#cf5b63','#d9b14a'][i])}box(x+234,y+100,42,84,'#4a7fad');box(x+240,y+112,30,26,'#cfe3ee')}
 {const [x,y,w]=area('catch','#f5f6f6');box(x,y,w,46,'#45b5dc');text('4',x+92,y+17,15,'#fff','center',700);box(x+62,y+20,60,1.5,'#fff');text('10,000',x+92,y+37,16,'#fff','center',700);text('のCO₂を捕まえる',x+130,y+33,27,'#fff','left',700);text('Capture the 4/10,000th',x+72,y+66,13,'#2f93bd','left',600)
  box(x+30,y+150,420,150,'#8f98b5');for(let i=0;i<42;i++)for(let j=0;j<15;j++)disc(x+35+i*10,y+155+j*10,2.8,(i*7+j*13)%53===5&&i>4?'#d0453a':'#c3c8d8')}
 // 月の展示。
 for(const [k,a,b] of [['rover','有人与圧ローバー','Pressurized Rover (1/5 scale)'],['lupex','LUPEX','(1/4縮尺)  1/4 scale model'],['slim','SLIM','(1/4縮尺)  1/4 scale model'],['lev','LEV-2','SORA-Q']]){const [x,y]=area(k,'#4c4640');text(a,x+12,y+34,22,'#fff','left',700,204);text(b,x+12,y+56,11,'#e3ded8','left',500,204)}
 {const [x,y,w]=area('photo','#0a1018');text('絶景フォト体験',x+w/2,y+42,32,'#8fd8f5','center',700);text('High-res Photo Experience',x+w/2,y+70,19,'#fff','center',600)}
 // A1の案内札。
 {const [x,y,w]=area('ticket','#fbfbfb');for(const [u,v,r,c] of [[18,2,24,'#d3323c'],[86,0,18,'#2d5fb8'],[230,0,13,'#d3323c'],[326,16,22,'#2d5fb8'],[0,90,16,'#2d5fb8'],[330,112,28,'#d3323c'],[0,166,18,'#d3323c'],[44,240,30,'#2d5fb8'],[312,238,24,'#2d5fb8']]){p.save();p.beginPath();p.rect(x,y,w,240);p.clip();disc(x+u,y+v,r,c);p.restore()}
  const c=x+w/2;text('しゃべりかけるミャクミャク',c,y+62,21,'#222','center',700,270);text('Talking  MYAKU-MYAKU',c,y+82,13,'#333','center',500);text('次の整理券配布は16時30分～の予定です。',c,y+116,14.5,'#a92d33','center',700,268);text('※17時スタートの回から配布いたします。',c,y+134,14,'#a92d33','center',700,246)
  text('The next distribution of numbered tickets',c,y+156,9.5,'#333','center',500);text('is scheduled to begin at 4:30 PM.',c,y+167,9.5,'#333','center',500);text('※Tickets will be distributed starting from the 5:00 PM session.',c,y+179,9.5,'#333','center',500,262);text('Future Life Village',c,y+206,20,'#c9343b','center',700)}
 {const [x,y,w]=area('message','#fbfbfa');text('MESSAGE BOARD',x+w/2,y+34,24,'#c9343b','center',700)}
 {const [x,y,w]=area('capsule','#3b413f');loop(x+165,y+45,36,'#aab4b2',1.5);p.beginPath();p.arc(x+165,y+45,36,Math.PI*.9,Math.PI*1.5);p.strokeStyle='#fff';p.lineWidth=3.5;p.stroke();text('ZERO GRAVITY CAPSULE',x+165,y+49,14,'#eef2f1','center',400,200)}
 {const [x,y,w,h]=area('connect','#4e9a2c');for(let i=0;i<34;i++)disc(x+(i*73%312)+4,y+(i*47%184)+4,7+i%5*5,['#7dc048','#357f1f','#a6d86c'][i%3],6+i%4*4);text('MAKE IT CONNECTED',x+w/2,y+48,26,'#fff','center',500,270)
  for(const u of [60,98]){p.strokeStyle='#fff';p.lineWidth=2.5;p.strokeRect(x+u,y+116,24,46);p.strokeRect(x+u+7,y+102,10,14)}loop(x+206,y+130,24,'#fff',2.5);loop(x+206,y+130,14,'#fff',1.5);p.strokeRect(x+158,y+104,96,54)}
 // C。渦を重ねた金色の絵画は、円の大小と色だけを写した。
 {const [x,y,w,h]=area('mural','#c9962a'),c=['#5b2f17','#e8b93f','#2d1c12','#f3dda0','#a4641c','#7a3b21','#f0c04c'];p.save();p.beginPath();p.rect(x,y,w,h);p.clip()
  for(let i=0;i<86;i++){const u=x+(i*61.8)%w,v=y+(i*i*7.3+i*37)%h,r=12+(i*i*3+i*7)%27;for(let j=0;j<5;j++)disc(u+j*.7,v-j*.5,r*(1-j*.2),c[(i+j*3)%7])}p.restore()}
 {const [x,y,w]=area('institute','#f2f7f3');loop(x+150,y+160,128,'#dfe6cf',9);disc(x+96,y+160,66,'#5da63a');text('Biostar',x+96,y+134,15,'#fff','center',600);text('バイオスター',x+96,y+160,19,'#fff','center',700,112);text('幹細胞技術研究院',x+96,y+182,15,'#fff','center',700,116)
  text('Nature cell',x+216,y+120,16,'#4c8a35','center',700);text('幹細胞培地',x+216,y+144,14,'#4c555a','center',700);text('幹細胞培養液化粧品',x+222,y+164,12.5,'#4c555a','center',700,116)}
 {const [x,y]=area('patients','#f4f7f7');for(const [i,s] of ['patient 1','patient 2'].entries()){const u=x+12+i*164;box(u,y+58,152,130,'#fff');p.strokeStyle='#cdd6d8';p.lineWidth=2;p.strokeRect(u,y+58,152,130);box(u+34,y+42,84,24,'#8cb83c');text(s,u+76,y+59,15,'#fff','center',600)
   for(const [a,l] of [[14,'投与前'],[88,'投与後']]){box(u+a,y+74,50,84,'#17181a');disc(u+a+25,y+95,20,'#d8c9b8',18);disc(u+a+25,y+137,20,'#cbb9a4',18);text(l,u+a+25,y+175,12,'#444','center',600)}poly([u+68,y+112,u+76,y+112,u+76,y+106,u+85,y+116,u+76,y+126,u+76,y+120,u+68,y+120],'#9aa0a4')}
  box(x+108,y+216,124,28,'#8cb83c');text('JOINTSTEM',x+170,y+236,18,'#fff','center',700)}
 {const [x,y,w]=area('trinity','#f2f6f7');text('トリニティ',x+w/2,y+58,28,'#5c666b','center',700);text('クリニック',x+w/2,y+94,28,'#5c666b','center',700)}
 {const [x,y,w]=area('biostar','#e4b52d');text('Biostar',x+w/2,y+62,40,'#fff','center',700);text('Stem Cell Moses Project',x+w/2,y+98,20,'#fff','center',600,270)}
 // ステージの三面。
 {const [x,y]=area('fle','#fbf6f8');for(const [i,s] of ['Future','Life','Experience'].entries())text(s,x+80,y+58+i*36,34,'#d2333f','left',600)}
 {const [x,y,w,h]=area('dots','#fbf6f8');p.save();p.beginPath();p.rect(x,y,w,h);p.clip();for(const [u,v,r,c] of [[0,10,34,1],[70,0,24,0],[180,0,28,1],[262,6,30,0],[300,70,32,1],[0,96,28,0],[24,170,36,1],[104,172,26,0],[190,174,30,1],[286,164,36,0]])disc(x+u,y+v,r,c?'#2e5fc1':'#d8323f');p.restore();text('Future Life',x+150,y+82,28,'#d2333f','center',700);text('Experience',x+150,y+114,28,'#d2333f','center',700)}
 {const [x,y]=area('hydro','#1f6fd0');box(x,y+210,110,90,'#5a49b8');[...'無電解グリーン'].forEach((s,i)=>text(s==='ー'?'｜':s,x+76,y+36+i*27,24,'#d9f3ff','center',700));[...'水素生成技術'].forEach((s,i)=>text(s,x+34,y+58+i*27,24,'#fff','center',700))}
 {const [x,y,w]=area('tablet','#25a5da');text('無電解グリーン水素生成技術',x+w/2,y+66,16,'#fff','center',600,214);for(const u of [42,130]){box(x+u,y+94,68,20,'#e9f7fd')}}
 {const [x,y,w]=area('nedo','#eef5f2');text('NEDO',x+w/2,y+58,36,'#1a5fa5','center',800);text('BRAIN',x+w/2,y+118,30,'#3a7f3c','center',700)}
}
export function makeSheet(mobile){
 const size=mobile?1024:2048,canvas=document.createElement('canvas');canvas.width=canvas.height=size
 sheet(pen(canvas.getContext('2d'),letters),size/2048)
 const map=new T.CanvasTexture(canvas);map.anisotropy=mobile?2:8;fixedPrint(map)
 return map
}
// 版面の四隅。左上、右上、右下、左下。
export function corners(k,u0=0,u1=1,v0=0,v1=1){
 const [x,y,w,h]=areas[k],e=1.2,X=u=>(x+e+(w-2*e)*u)/2048,Y=v=>1-(y+e+(h-2*e)*v)/2048
 return [[X(u0),Y(v0)],[X(u1),Y(v0)],[X(u1),Y(v1)],[X(u0),Y(v1)]]
}
