// C09 の印刷物・画面・都市パネルの作図。会期写真で読めた実文だけを文字にし、読めない行は濃淡の帯で残す。
// 制作写真は撮影物を使わず、写っている素材と道具の色と輪郭だけを描く。
import * as T from './lib/three.module.min.js'
import {cityArt} from './hall-c09-city.js'
const jp='"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans JP","Noto Sans CJK JP",sans-serif'
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'
const en='"Helvetica Neue",Helvetica,Arial,'+jp
const bronze='#8d6a35',dark='#1d1b1b'
function kit(g){
  const text=(s,x,y,size,{color=dark,weight=500,font=jp,align='left',max}={})=>{
    g.fillStyle=color;g.font=`${weight} ${size}px ${font}`;g.textAlign=align;g.textBaseline='alphabetic'
    max?g.fillText(s,x,y,max):g.fillText(s,x,y)
  }
  // 行長に合わせて字間を整える。最終行だけは自然な長さで終える。
  const lines=(rows,x,y,size,step,w,o={})=>rows.forEach((s,i)=>{
    g.font=`${o.weight||500} ${size}px ${o.font||jp}`
    const natural=g.measureText(s).width,last=i===rows.length-1||s===''||o.ragged
    if('letterSpacing' in g&&!last&&natural<w)g.letterSpacing=(w-natural)/Math.max(1,s.length-1)+'px'
    text(s,o.align==='center'?x+w/2:x,y+i*step,size,{...o,max:w})
    if('letterSpacing' in g)g.letterSpacing='0px'
  })
  // 判読できない本文。行の位置と濃淡だけを示す。
  const greek=(x,y,w,n,step,h=3,color='rgba(40,38,36,.46)')=>{g.fillStyle=color;for(let i=0;i<n;i++)g.fillRect(x,y+i*step,i===n-1&&n>1?w*.62:w,h)}
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const disc=(x,y,r,c,ry=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,7);g.fill()}
  const ring=(x,y,r,w,c,ry=r)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r,ry,0,0,7);g.stroke()}
  const path=(p,c,w=0,close=true)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
  const shade=(x,y,r,a,b)=>{const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);return q}
  function clip(x,y,w,h,draw){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(w,h);g.restore()}
  return {g,text,lines,greek,block,disc,ring,path,shade,clip}
}
const becoming=(k,x,y,s,color)=>{
  k.text('Becoming',x,y,s,{color,weight:700,font:en,max:s*4.45})
  k.disc(x+s*4.98,y-s*.36,s*.56,k.shade(x+s*4.98,y-s*.36,s*.56,'#59606c','#0a0a0d'))
  k.text('NE',x+s*5.5,y,s,{color,weight:700,font:en,max:s*1.45})
  k.text('世界がつながる',x+s*1.95,y+s*.78,s*.5,{color,weight:600})
}
const base=(k,w,h)=>{const q=k.g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fbfaf6');q.addColorStop(1,'#dfded9');k.g.fillStyle=q;k.g.fillRect(0,0,w,h)}
// 木地・漆・磨きの各写真枠。人物は描かず、球・輪・工具・敷物の色と位置だけを残す。
function plate(k,kind,x,y,w,h){
  k.clip(x,y,w,h,()=>{
    const wood=['mat','rings','lathe','turn','table'].includes(kind)
    k.block(0,0,w,h,wood?'#5c4632':'#2c2a30')
    if(kind==='mat'||kind==='hoop'){k.block(0,h*.34,w,h,'#1d5fae');k.path([[0,h*.6],[w,h*.42],[w,h*.52],[0,h*.76]],'#3f86cd');k.ring(w*.58,h*.62,w*.27,h*.05,'#d9b47c',h*.27)}
    if(kind==='rings'){k.block(0,h*.4,w,h,'#2a62a5');for(let i=0;i<6;i++)k.ring(w*.55,h*(.72-i*.045),w*(.34-i*.012),h*.035,i%2?'#c79a62':'#7c4a28',h*.17)}
    if(kind==='lathe'){k.block(0,h*.55,w,h,'#b99b6c');for(let i=0;i<9;i++)k.ring(w*.68,h*.46,w*(.27-i*.022),w*.014,i%2?'#e6cfaa':'#8b5a35',h*(.46-i*.03))}
    if(kind==='turn'){k.disc(w*.64,h*.58,w*.27,k.shade(w*.64,h*.58,w*.27,'#fff1e6','#c78d85'),h*.42);for(let i=-3;i<4;i++)k.ring(w*.64,h*(.58+i*.1),w*.25,1.4,'#b78275',h*.05)}
    if(kind==='table'){k.block(0,0,w,h*.42,'#3c8d80');k.path([[0,h*.6],[w,h*.48],[w,h*.66],[0,h*.86]],'#d7b98d')}
    if(kind==='ball'){k.block(0,h*.5,w,h,'#33538d');k.disc(w*.48,h*.55,w*.3,k.shade(w*.48,h*.55,w*.3,'#c78f57','#51261a'),h*.42)}
    if(kind==='black'||kind==='polish'||kind==='gold'||kind==='arc'){
      if(kind==='black')k.block(0,0,w,h*.3,'#7a8a96')
      k.disc(w*.62,h*.84,w*.6,k.shade(w*.62,h*.72,w*.62,kind==='gold'?'#8d7428':'#3c4c60','#07070b'),h*.76)
      k.path([[w*.42,h*.3],[w*.5,h*.26],[w*.44,h*.7],[w*.36,h*.74]],'rgba(200,226,246,.62)')
      if(kind==='gold')for(let i=0;i<46;i++)k.disc(w*(.4+.5*((i*37%46)/46)),h*(.28+.6*((i*17%46)/46)),w*(.006+.02*((i*7%9)/9)),'#d8ac38')
      if(kind==='arc')k.path([[0,h*.72],[w*.4,h*.5],[w,h*.44],[w,h*.52],[w*.42,h*.6],[0,h*.84]],'#d99c2d')
    }
    if(kind==='sheet'){k.block(0,0,w,h,'#4a3e3a');for(const [a,b,r] of [[.2,.28,.2],[.5,.5,-.3],[.72,.24,.4],[.34,.72,.1]]){k.g.save();k.g.translate(a*w,b*h);k.g.rotate(r);k.block(-w*.13,-h*.14,w*.26,h*.28,'#e2dfd8');k.block(-w*.07,-h*.06,w*.13,h*.05,'#7c7a78');k.g.restore()}}
    if(kind==='pot'){k.block(0,0,w,h,'#77604f');k.disc(w*.5,h*.62,w*.33,'#e8e3da',h*.27);k.disc(w*.5,h*.48,w*.26,'#1c1210',h*.13)}
    if(kind==='panel'){k.block(0,0,w,h,'#a8781c');k.path([[w*.18,h*.45],[w*.8,h*.3],[w,h*.82],[w*.3,h]],'#141214');for(let i=0;i<24;i++)k.block(w*(.36+.4*((i*11%24)/24)),h*(.5+.3*((i*7%24)/24)),w*.05,1.6,'#c59a48')}
    if(kind==='leg'){k.block(0,0,w,h,'#53442f');k.path([[w*.08,h*.42],[w*.92,h*.55],[w*.92,h*.66],[w*.08,h*.58]],'#d0a24e')}
    if(kind==='dots'){k.block(0,0,w,h,'#17171a');for(let i=0;i<34;i++)k.disc(w*((i*29%34)/34),h*((i*13%34)/34),1.6,'#cfa450')}
  })
}
function stand(k,x,y,s,wood){
  const c=wood?'#c88a45':'#101014',d=wood?'#8c5a28':'#050507'
  for(const [dx,dy] of [[-.62,0],[.62,0],[-.34,-.12],[.36,.14]]){k.block(x+dx*s-s*.035,y-s*.98+dy*s*.4,s*.07,s*.92,dy<0?d:c);k.disc(x+dx*s,y+dy*s*.6,s*.09,c)}
  k.disc(x,y-s*.12,s*.6,d,s*.19);k.disc(x,y-s*.16,s*.56,c,s*.17);k.disc(x,y-s*.2,s*.13,d,s*.05)
  if(!wood){k.disc(x,y-s*.98,s*.58,k.shade(x,y-s*.98,s*.58,'#40434c','#060608'));k.ring(x,y-s*.98,s*.63,s*.04,'#17171b')}
  k.ring(x,y-s*1.0,s*.75,s*.1,wood?'#dcb173':'#0c0c10',s*.13)
}
const processPanel=(title,ruby,english,draw)=>(k,w,h)=>{
  base(k,w,h)
  k.block(w*.036,h*.058,3,h*.88,bronze)
  k.text(title,w*.046,h*.108,h*.066,{color:bronze,weight:700})
  if(ruby)k.text(ruby[0],w*ruby[1],h*.04,h*.017,{color:bronze})
  k.text(english,w*.965,h*.108,h*.056,{color:bronze,weight:700,font:en,align:'right'})
  draw(k,w,h)
}
const wood=processPanel('木を識り',null,'Preparing the wood with expertise',(k,w,h)=>{
  const s=h*.0195
  plate(k,'mat',w*.036,h*.155,w*.125,h*.115);plate(k,'table',w*.036,h*.283,w*.262,h*.196);plate(k,'hoop',w*.036,h*.493,w*.262,h*.203);plate(k,'rings',w*.036,h*.71,w*.262,h*.215)
  k.lines(['295本の曲輪を積み上げ、球体','を構成するための組輪を作る。'],w*.17,h*.172,s,s*1.45,w*.128)
  k.lines(['295 pieces of curved wood','arestacked to form a sphere.'],w*.17,h*.234,s*.94,s*1.2,w*.128,{font:en})
  k.block(w*.322,h*.155,3,h*.78,bronze);k.block(w*.642,h*.155,3,h*.78,bronze)
  plate(k,'lathe',w*.332,h*.155,w*.285,h*.2);plate(k,'turn',w*.332,h*.435,w*.285,h*.198)
  k.text('できあがった組輪を、ろくろ挽きで真球に成形する。',w*.332,h*.378,s,{max:w*.285})
  k.lines(['The finished wooden ring is formed into a perfect sphere using','a lathe.'],w*.332,h*.405,s*.9,s*1.05,w*.285,{font:en})
  k.disc(w*.475,h*.795,h*.137,k.shade(w*.475,h*.795,h*.137,'#e7c69b','#a5774a'))
  for(let i=-6;i<7;i++){const r=h*.137,y=i*r*.14;k.ring(w*.475,h*.795+y,Math.sqrt(r*r-y*y)*.99,1.2,'rgba(110,68,38,.65)',r*.05)}
  plate(k,'table',w*.655,h*.155,w*.31,h*.225);plate(k,'leg',w*.812,h*.405,w*.153,h*.2)
  k.lines(['台脚の柱や丸脚を、挽物で美しく','仕上げる。'],w*.655,h*.415,s,s*1.3,w*.15)
  k.lines(['The columns and round legs of','the pedestal legs are beautifully','finished with lathe-turned','wood.'],w*.655,h*.475,s*.92,s*1.1,w*.15,{font:en})
  stand(k,w*.815,h*.91,h*.21,true)
})
const urushi=processPanel('漆を生かし',['うるし',.05],'Applying the Urushi',(k,w,h)=>{
  const s=h*.0195
  plate(k,'ball',w*.036,h*.155,w*.13,h*.1);plate(k,'ball',w*.036,h*.268,w*.262,h*.19);plate(k,'black',w*.036,h*.475,w*.262,h*.195);plate(k,'pot',w*.036,h*.685,w*.13,h*.1);plate(k,'black',w*.036,h*.8,w*.13,h*.115)
  k.lines(['重要無形文化財である輪島塗','の工程を守り、漆塗りを行う。'],w*.175,h*.17,s,s*1.25,w*.124)
  k.lines(['The process of Wajima-nuri,','an important intangible cultural','asset, is followed for the','lacquering process.'],w*.175,h*.212,s*.9,s*1.05,w*.124,{font:en})
  k.lines(['輪島地の粉（焼成粉末化した珪','藻土）を下地漆に用い、下地漆','を塗っては研ぐことを繰り返す。'],w*.175,h*.7,s,s*1.3,w*.124)
  k.lines(['Wajima Jinoko (powdered','diatomaceous earth) is used','for the base lacquer, and the','process of applying and','polishing the base lacquer is','repeated.'],w*.175,h*.785,s*.9,s*1.08,w*.124,{font:en})
  k.block(w*.322,h*.155,3,h*.78,bronze);k.block(w*.642,h*.155,3,h*.78,bronze)
  k.lines(['欠けやすい箇所に生漆を塗る','地縁引きで、堅牢な作品に仕','上げる。'],w*.332,h*.17,s,s*1.25,w*.135)
  k.lines(['The work is made robust by','Jibuchibiki, in which raw','lacquer is applied to the areas','prone to chipping.'],w*.332,h*.255,s*.9,s*1.08,w*.135,{font:en})
  plate(k,'mat',w*.48,h*.155,w*.137,h*.165);plate(k,'polish',w*.332,h*.335,w*.285,h*.235);plate(k,'black',w*.332,h*.585,w*.285,h*.335)
  plate(k,'pot',w*.655,h*.155,w*.15,h*.17);plate(k,'polish',w*.815,h*.155,w*.15,h*.17)
  k.text('球体の中塗り、上塗りや、金属製の緯度環の黒漆塗りを行う。',w*.655,h*.352,s,{max:w*.31})
  k.lines(['Inner and outer coatings of the sphere and black lacquer','coating on the metal latitude ring are applied.'],w*.655,h*.39,s*.92,s*1.1,w*.31,{font:en})
  stand(k,w*.81,h*.91,h*.265,false)
})
const shine=processPanel('輝きを纏わせる',['まと',.158],'Bringing out the shine',(k,w,h)=>{
  const s=h*.0195
  plate(k,'sheet',w*.036,h*.155,w*.262,h*.205);plate(k,'panel',w*.036,h*.38,w*.125,h*.12);plate(k,'polish',w*.036,h*.525,w*.262,h*.205);plate(k,'black',w*.036,h*.795,w*.127,h*.115);plate(k,'polish',w*.171,h*.795,w*.127,h*.115)
  k.lines(['衛星画像を処理した下図を、','蒔絵と沈金の技に置き換える。'],w*.171,h*.395,s,s*1.25,w*.127)
  k.lines(['The sketch processed from','satellite imagery is replaced by','maki-e and chinkin techniques.'],w*.171,h*.45,s*.9,s*1.05,w*.127,{font:en})
  k.text('緯度環の緯度を表す数字を蒔絵で、目盛を沈金象嵌で描く。',w*.036,h*.75,s,{max:w*.262})
  k.lines(['The numbers representing the latitude of the latitude ring are','drawn in maki-e lacquer and the scale in chinkin inlaying.'],w*.036,h*.77,s*.8,s*.9,w*.262,{font:en})
  k.block(w*.322,h*.155,3,h*.78,bronze);k.block(w*.642,h*.155,3,h*.78,bronze)
  plate(k,'arc',w*.332,h*.155,w*.285,h*.205);plate(k,'gold',w*.332,h*.38,w*.135,h*.12);plate(k,'polish',w*.332,h*.525,w*.285,h*.205);plate(k,'gold',w*.332,h*.8,w*.137,h*.115);plate(k,'black',w*.48,h*.8,w*.137,h*.115)
  k.lines(['明るく輝く世界の都市部分を、','金の研出蒔絵によって描き出す。'],w*.477,h*.395,s,s*1.25,w*.14)
  k.lines(['The brightly shining urban','areas of the world are depicted','using gold tokidashi maki-e','(sprinkled and polished gold','lacquer).'],w*.477,h*.44,s*.82,s*.98,w*.14,{font:en})
  k.text('全体を手の平で磨き上げ、艶を出す。',w*.332,h*.755,s,{max:w*.2})
  k.lines(['The entire surface is polished with the palm of the hand to','bring out the shine.'],w*.332,h*.775,s*.82,s*.9,w*.285,{font:en})
  plate(k,'gold',w*.655,h*.155,w*.31,h*.3);plate(k,'panel',w*.655,h*.535,w*.31,h*.22);plate(k,'dots',w*.815,h*.82,w*.15,h*.125)
  k.text('数えきれない光の粒を一つひとつ、沈金で表す。',w*.655,h*.482,s,{max:w*.235})
  k.lines(['Each of the countless grains of light is represented by','chinkin (incised gold inlay).'],w*.655,h*.508,s*.85,s*.95,w*.31,{font:en})
  k.lines(['地球儀を取り囲む、東京、北京、ロンドン、ニューヨークの4都市の','夜景を描き、「夜の地球 Earth at Night」が完成。'],w*.655,h*.778,s*.95,s*1.2,w*.31)
  k.lines(['The four night-views of Tokyo,','Beijing, London, and New York,','surrounding the Globe is','drawn and “Earth at Night” is','complete.'],w*.655,h*.835,s*.88,s*1.08,w*.145,{font:en})
})
function introPanel(k,w,h){
  base(k,w,h)
  const q=k.g.createLinearGradient(w*.15,0,w*.8,0);q.addColorStop(0,'#5b4022');q.addColorStop(.42,'#b0803a');q.addColorStop(1,'#33271e')
  k.text('夜の地球 Earth at Night',w*.49,h*.125,h*.088,{color:q,weight:700,font:en,align:'center',max:w*.7})
  k.text('Traditional Kogei',w*.49,h*.2,h*.036,{align:'center',font:en,color:'#4a4542'})
  const ja=['日本が誇る伝統工芸、輪島塗。その代表作である「輪島塗大型地球儀」は、','直径1m、重さ215kgで、37名の技術者たちにより5年の歳月をかけて作られました。','','2024年1月1日の能登半島地震においても無傷であったことから、','“奇跡の地球儀”、“復興のシンボル”として、人類共通の課題解決に向けた','普遍的メッセージを発信し続けています。','','漆黒と金という漆芸の特性を生かした夜の地球は、','世界を高い視点から眺めた姿です。','','地球儀を眺めながら、対立や分断を超え、','他者に思いを巡らすことの大切さを感じてほしい。','技術者たちの強い願いが込められています。','','伝統工芸の美しさ・奥深さが、世界各地へ、そして次世代へと伝わり、','未来社会に向けて世界がひとつにつながっていく','きっかけとなることを願っています。']
  const eng=['Wajima-nuri is a traditional craft which reflects the pride of Japan.','Wajima-nuri Large Globe, a masterpiece of Wajima lacquerware,','is 1 meter in diameter and weighs 215 kg,','and was made by 37 artisans over a period of five years.','','Because it was unscathed by the Noto Peninsula earthquake of January 1, 2024,','it has been called the “miracle globe”','and a “symbol of resilience” and the globe continues','to send a universal message to resolve issues common to all humankind.','','The globe at night,','which makes full use of the characteristics of black and gold lacquer,','expresses the view of the world from a high vantage point.','','And the wish of the artisans is for visitors','to feel the importance of caring for others,','beyond conflicts and divisions, as they gaze at the Globe.','','We hope that the beauty and depth of traditional crafts','will be passed on to the next generation and be conveyed to all parts of the world,','and that this will serve as a catalyst to unite the world as we head toward the future.']
  k.lines(ja,w*.045,h*.268,h*.0195,h*.0355,w*.43,{align:'center',ragged:1})
  k.lines(eng,w*.525,h*.262,h*.0195,h*.0288,w*.44,{align:'center',ragged:1,font:en})
  k.block(w*.5,h*.255,2,h*.56,bronze)
  becoming(k,w*.36,h*.925,h*.052,dark)
}
const storyArt={
  // 実写の写真枠の中身（鉋、木の篦、刷毛の列、蒔絵筆）を道具の形で描く。
  1(k,w,h){k.block(0,0,w,h,'#4b281b');for(let i=0;i<12;i++){k.g.save();k.g.translate(w*(.12+.76*((i*5%12)/12)),h*(.18+.68*((i*7%12)/12)));k.g.rotate(.4*Math.sin(i*2.1));k.block(-w*.13,-h*.06,w*.26,h*.12,i%3?'#94603b':'#6d3d26');k.block(-w*.03,-h*.08,w*.07,h*.1,'#c5c2bd');k.g.restore()}},
  2(k,w,h){k.block(0,0,w,h,'#9b5729');for(let i=0;i<5;i++)k.path([[w*(.1+i*.05),h*(.1+i*.16)],[w*.94,h*(.2+i*.15)],[w*.94,h*(.33+i*.15)],[w*(.2+i*.05),h*(.2+i*.17)]],i%2?'#d99c58':'#c37f3f')},
  3(k,w,h){k.block(0,0,w,h,'#7b5439');for(let i=0;i<22;i++){k.g.save();k.g.translate(w*.5,h*(.0+i*.05));k.g.rotate(-.5);k.block(-w*.6,0,w*1.2,h*.03,['#2f1c15','#b98b61','#6a3a24','#93a08a'][i%4]);k.g.restore()}},
  4(k,w,h){k.block(0,0,w,h,'#17181d');for(let i=0;i<24;i++)k.path([[w*(.04+i*.03),0],[w*(.055+i*.03),0],[w*(.45+i*.024),h],[w*(.443+i*.024),h]],['#8d3a22','#e3b63a','#2c2f3c','#d8d4cb'][i%4])}
}
const storyPanel=(n,ja,tail,body,english,heads,bottom,two)=>(k,w,h)=>{
  base(k,w,h)
  k.text('STORY '+n,w*.09,h*.108,h*.044,{weight:700,font:en,color:'#3b3634'})
  k.text(ja,w*.955,h*.125,h*.083,{weight:700,align:'right',max:w*.45})
  ;[...tail].forEach((c,i)=>k.text(c,w*.925,h*(.205+i*.073),h*.066,{weight:700,color:bronze,align:'center'}))
  k.lines(body,w*.09,h*.18,h*.0215,h*.0366,w*.4)
  k.clip(w*.52,h*.165,w*.365,h*.335,(a,b)=>storyArt[n](k,a,b))
  k.lines(english,w*.52,h*.545,h*.0195,h*.0288,w*.365,{font:en})
  if(two)k.lines(two,w*.09,h*.545,h*.0195,h*.0288,w*.365,{font:en})
  heads.forEach((row,i)=>{
    let x=w*.045
    for(const [s,c] of row){k.text(s,x,h*(bottom-(heads.length-1-i)*.079),h*.068,{weight:700,font:en,color:c?bronze:dark});x+=k.g.measureText(s).width}
  })
}
const stories=[
  storyPanel(1,'伝統文化を未来へ','つなぐ',['現代の生活様式の変化によって急速に変容を迫られることとなっ','た伝統文化を継承するため、国は歴史上または芸術上価値の高','いものとして重要無形文化財を指定し、これを次世代に伝えるこ','とのできる保持団体を認定しています。室町時代からその芽生え','が始まる輪島塗には、数百年にわたり技を磨き積み重ねながら、','人々の暮らしを豊かに彩ってきた歴史があります。輪島塗技術保','存会は1977年に認定を受け、技の保存伝承に努めてきました。'],['The rapid transformation of traditional Japanese culture is being','compelled by changes in modern lifestyles. In order to pass these','cultures on to future generations, the Japanese government','designates those with high historical or artistic value as “important','intangible cultural properties” and certifies organizations to be in','charge of their preservation. Wajima-nuri, which has its roots in the','Muromachi period (1336 to 1573), has a history of refining the skills','of the art while enriching people’s lives over hundreds of years. The','Wajima-nuri Technique Preservation Society was certified in 1977','and has endeavored to preserve and pass on these skills.'],[[['Preserving',1]],[['traditional culture for the future',0]]],.93),
  storyPanel(2,'最高水準の技術力で','いどむ',['多彩な魅力にあふれた漆芸は日本を代表する工芸です。世界に','誇る技術力の高さと、工芸素材として他に代えがたい美しさを多','くの方に伝えることは、輪島塗の保存伝承に欠かせません。これ','を体現する作品を輪島塗技術保存会が総力をあげて制作するこ','ととなりました。輪島塗は職能による分業体制が確立しており、','輪島塗技術保存会もこれに即した「椀木地」「曲物木地」「指物木地」','「朴木地」「髹漆」「呂色」「蒔絵」「沈金」の８部門で構成されて','います。一致協力した共同制作プロジェクトに5年の歳月をかけ','て挑みます。'],['Wajima-nuri has a well-established division of labor based on','occupational ability, and the Wajima-nuri Technique Preservation','Society has established eight categories for these, including:','wan-kiji (wood turning to produce objects such as bowls),','magemono (bending of wood to produce curved items), sashimono','kiji (assembly of wood into boxes and shelves without the use of','nails), hou-kiji (specialist carving of more complex shapes),','kyushitsu (application of Urushi layers), ro-iro (polishing), maki-e','(decoration by sprinkling gold or silver powder) and chinkin','(decoration by carving patterns onto the surface and filling the','grooves with gold and silver powder). Five years have been spent','working on this collaborative project.'],[[['Taking on',1]],[['the challenge',1],[' with',0]],[['the highest level of technology',0]]],.945,['Urushi lacquer art is an iconic Japanese craft with various appealing','factors. Conveying its world-class techniques and its irreplaceable','beauty as craft material to many, is indispensable to preserve and','pass on Wajima-nuri. The Wajima-nuri Technique Preservation','Society has taken on the task to produce work that embodies this.']),
  storyPanel(3,'輪島塗の進化を','めざす',['輪島以外では実現不可能な、困難を極めたもの作りでなければ','本プロジェクトの意味はない―輪島塗技術保存会は自らそう定め','ました。制作することになったのは、佐賀県武雄市に伝わる重要','文化財の地球儀をモデルとし、輪島塗の製法に則った大型地球','儀と、世界4都市を表す蒔絵パネルです。直径1メートルに及ぶ','大型の真球を輪島塗でつくることは、熟練の技術者たちさえ経験','がありません。かつてない挑戦が始まりました。'],['The Wajima-nuri Technique Preservation Society made a','determination that the project would be meaningless unless it was','completed in Wajima, where extremely difficult work is possible.','Following the Wajima-nuri manufacturing method, maki-e panels','depicting four cities of the world and a large globe using the globe','(important cultural property) of Takeo City, Saga Prefecture as a','model, were to be produced. Even skilled artisans had no','experience creating 1-meter diameter Wajima-nuri spheres. An','unprecedented challenge began.'],[[['Heading toward',1]],[['the evolution of Wajima-nuri',0]]],.94),
  storyPanel(4,'平和への願いを','とどける',['様々な課題に直面しながら、その都度、技術者たちの経験と知恵で','乗り越えてきた輪島塗大型地球儀「夜の地球 Earth at Night」は、','2022年3月に完成しました。宇宙に浮かぶ幻想的で美しい夜の地','球の姿と都市の夜景図を、漆芸にしか表せない漆黒と金の輝きで表','現しています。地球儀を眺めることは、世界を俯瞰で捉える視点を','見る人に与えてくれます。対立や分断を超えて他者に思いを巡らす','ことの意味を、輪島の片隅から世界に向けて伝えていく作品として、','永く愛され続けることを念願します。'],['Wajima-nuri Large Globe “Earth at Night” was completed in March','2022, made possible by the artisans’ experience and wisdom that','was leveraged during the various challenges faced. The fantastic,','beautiful night views of the Earth floating in space and the cities are','depicted by jet black color and the brilliance of gold, which only','Urushi art can properly express. Examining the globe gives the','viewer a bird’s-eye view of the world. We hope that this Globe will','be cherished for a long time as work that conveys, from one corner','of Wajima to the world, the meaning of caring for others beyond','conflicts and divisions.'],[[['Expressing',1]],[['a wish for peace',0]]],.93)
]
function nameWallArt(k,w,h){
  const {g}=k
  k.block(0,0,w,h,'#101012')
  const q=g.createRadialGradient(w*.28,h*.16,10,w*.28,h*.16,w*.6);q.addColorStop(0,'#2b2b2e');q.addColorStop(1,'rgba(16,16,18,0)');g.fillStyle=q;g.fillRect(0,0,w,h)
  let s=77;const rnd=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296
  // 会期写真を文字の位置で正面へ戻し、球の縁・子午環・陸地の輪郭の比率を求めた。
  const cx=w*1.164,cy=h*1.141,R=w*1.042,mx=w*1.164,my=h*.8,M=w*.809
  for(let i=0;i<190;i++){const x=rnd()*w,y=rnd()*h,a=1+rnd()*2.6;if(Math.hypot(x-cx,y-cy)>R*1.02&&Math.hypot(x-mx,y-my)>M*1.02)k.disc(x,y,a,`rgba(196,150,64,${.45+.5*rnd()})`)}
  g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.fillStyle='#060607';g.fill();g.clip()
  const rough=(x,y)=>.5+.27*Math.sin(x*61+3*Math.sin(y*37))+.23*Math.sin(y*83+2.4*Math.sin(x*47+1.3))
  // 輪郭, 粒の数, 明るさ, 地の濃さ。中国から東南アジア、球の縁の南アジア、北東アジア、朝鮮半島、日本、千島の順。
  for(const [p,n,l,fill] of [
    [[[.263,.804],[.311,.716],[.374,.675],[.401,.6],[.477,.558],[.574,.527],[.615,.479],[.675,.516],[.663,.61],[.612,.635],[.572,.692],[.561,.731],[.513,.774],[.447,.823],[.382,.847],[.329,.834],[.316,.869],[.294,.894],[.281,.868],[.302,.839]],5200,1,.62],
    [[[.13,1],[.166,.899],[.207,.814],[.25,.726],[.293,.641],[.356,.584],[.338,.632],[.293,.694],[.267,.767],[.242,.838],[.208,.907],[.19,1]],1300,.72,.42],
    [[[.564,.505],[.615,.463],[.739,.431],[.846,.418],[.96,.38],[.96,.46],[.889,.449],[.812,.497],[.725,.564],[.674,.564],[.634,.512]],1100,.42,.1],
    [[[.651,.712],[.687,.675],[.708,.631],[.739,.634],[.733,.671],[.702,.698]],330,.82,.45],
    [[[.659,.79],[.675,.741],[.752,.726],[.805,.735],[.859,.697],[.893,.66],[.901,.689],[.841,.761],[.772,.765],[.72,.77]],760,.92,.5],
    [[[.904,.654],[.933,.624],[.967,.606],[.961,.628],[.921,.65]],70,.5,.05]
  ]){
    const P=p.map(([x,y])=>[x*w,y*h]),X=P.map(q=>q[0]),Y=P.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y)
    const inside=(x,y)=>{let c=false;for(let a=0,b=P.length-1;a<P.length;b=a++)if(P[a][1]>y!==P[b][1]>y&&x<(P[b][0]-P[a][0])*(y-P[a][1])/(P[b][1]-P[a][1])+P[a][0])c=!c;return c}
    k.path(P,`rgba(150,82,24,${fill*.62})`)
    for(let m=0,tries=0;m<n&&tries<n*9;tries++){
      const x=x0+(x1-x0)*rnd(),y=y0+(y1-y0)*rnd()
      if(!inside(x+(rnd()-.5)*w*.014,y+(rnd()-.5)*h*.014)||rnd()>.22+rough(x/w,y/h))continue
      const v=l*(.35+.65*rnd());m++
      k.disc(x,y,.7+1.9*rnd()*v,v>.72?'#ffdc9a':v>.48?'#eaa649':v>.3?'#b8711f':'#74440f')
    }
  }
  g.restore()
  // 子午環。左下ほど暗く、右上は白く光る。
  const arcs=(r,a0,a1,width,c)=>{for(let i=0;i<24;i++){const p=a0+(a1-a0)*i/24,q=a0+(a1-a0)*(i+1)/24,e=.12+.88*Math.min(1,i/13);g.strokeStyle=c.replace('A',e.toFixed(2));g.lineWidth=width;g.beginPath();g.arc(mx,my,M*r,p,q+.004);g.stroke()}}
  const from=Math.PI*1.155,to=Math.PI*1.5
  arcs(.955,from,to,h*.083,'rgba(22,15,9,A)')
  for(const [r,a] of [[1,3.4],[.957,1.6],[.905,2.4]])arcs(r,from,to,a,'rgba(222,165,98,A)')
  for(let i=0;i<92;i++){const a=from+(to-from)*i/92,c=Math.cos(a),n=Math.sin(a),e=.1+.9*Math.min(1,i/46);k.path([[mx+M*.907*c,my+M*.907*n],[mx+M*(i%8?.94:.997)*c,my+M*(i%8?.94:.997)*n]],`rgba(236,196,140,${e.toFixed(2)})`,i%8?2.6:2,false)}
  for(const [t,x,y] of [['40',.678,.198],['50',.821,.111],['60',.965,.066]]){const a=Math.atan2(y*h-my,x*w-mx);g.save();g.translate(mx+M*.977*Math.cos(a),my+M*.977*Math.sin(a));g.rotate(a+Math.PI/2);k.disc(0,0,h*.026,'#1a120c',h*.021);k.text(t,0,h*.013,h*.036,{color:'#fff3dc',align:'center',weight:700,font:en});g.restore()}
  const white='#f7f5f1'
  g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=6
  k.lines(['輪島塗大型地球儀',''],w*.43,h*.142,h*.034,0,w*.34,{color:white,weight:600})
  k.text('夜の地球',w*.395,h*.365,h*.115,{color:white,weight:700,max:w*.44})
  k.text('Earth at Night',w*.145,h*.565,h*.122,{color:white,weight:700,font:en,max:w*.8})
  k.lines(['Traditional Kogei',''],w*.33,h*.7,h*.044,0,w*.52,{color:white,font:en,weight:600})
  becoming(k,w*.45,h*.885,h*.058,white)
  g.shadowBlur=0
}
const craftPanel=cols=>(k,w,h)=>{
  base(k,w,h)
  cols.forEach(([ja,work,prize,rows,en1,en2],i)=>{
    const x=w*(.035+.322*i),cw=w*.29
    k.text(ja,x,h*.095,h*.041,{weight:700,max:cw})
    if(work)k.text(work,x,h*.13,h*.0175,{weight:600,max:cw});else k.greek(x,h*.12,cw*.8,1,1,4)
    k.block(x,h*.142,cw*.76,h*.027,'#a98434')
    if(prize)k.text(prize,x+4,h*.163,h*.018,{color:'#fff',max:cw*.74})
    if(rows.length)k.lines(rows,x,h*.198,h*.0182,h*.0268,cw);else k.greek(x,h*.19,cw,8,h*.027)
    k.text(en1,x,h*.52,h*.036,{weight:700,font:en,max:cw});k.text(en2,x,h*.56,h*.036,{weight:700,font:en,max:cw})
    k.greek(x,h*.59,cw,14,h*.022,2)
    if(i)k.block(x-w*.018,h*.05,2,h*.89,'#23211f')
  })
}
const metal=craftPanel([
  ['東京銀器（金工品）','作品名：純銀ブランデーポット、製作者：奥山峰石','1990年度全国伝統的工芸品公募展入賞作品',['江戸時代中期に、彫金師の彫刻する器物の生地の作り手として、','銀師（しろがねし）と呼ばれる銀器職人や、櫛、かんざし、神輿（み','こし）金具等を作る金工師と呼ばれる飾り職人が登場したことが','「東京銀器」の始まりでした。','江戸でこれらの金工師が育った背景には、貨幣を作る金座・銀座','の存在、また各大名が集まる政治経済、文化の中心であったこと','が挙げられます。'],'TOKYO Ginki','(Silversmithing)'],
  ['江戸切子（諸工芸品）','作品名：継往開花、製作者：中宮涼子','2019年度日本伝統工芸士会作品展入賞作品',['天保5年（1834年）に、江戸の大伝馬町でビードロ屋を営んでい','た加賀屋久兵衛という人物が、英国製のカットグラスを真似てガ','ラスの表面に彫刻を施したのが始まりと言われています。','幕末に黒船で来航したペリー提督が、加賀屋から献上されたガ','ラス瓶の見事な切子に驚嘆したという逸話が伝えられています。','明治時代には、英国人による技術指導によって、西洋式のカット','や彫刻技法が導入されました。現代に至る精巧なカットの技法','の多くはこの時に始まったとされています。'],'EDO Kiriko','(Cut Glasses)'],
  ['尾張七宝（諸工芸品）','作品名：鳳凰文三ツ脚香炉、製作者：加藤勝己','2018年度日本伝統工芸士会作品展入賞作品',['尾張七宝の起こりは、江戸時代後期に、現在の名古屋市を中心','とした地域にあたる尾張の梶常吉（かじつねきち）が作ったの','が始まりとされ、常吉によって技術・技法が確立されました。','尾張七宝として確認できる作品としては、天保4年（1833年）の','梶常吉作による七宝ぐい呑みが最も古いものとされています。'],'OWARI Shippo','(Cloisonné)']
])
const casting=craftPanel([['南部鉄器（金工品）',null,null,[],'NAMBU Tekki','(Cast Ironwork)'],['箱根寄木細工（木工品）',null,null,[],'HAKONE Yosegi Zaiku','(Marquetry Wood Mosaic)'],['樺細工（木工品）',null,null,[],'KABA Zaiku','(Cherry Bark Work)']])
const kindPanel=(ja,en1,tail,tint,art)=>(k,w,h)=>{
  base(k,w,h)
  k.text(ja,w*.035,h*.115,h*.066,{weight:700,color:tint})
  k.text(en1,w*.5,h*.115,h*.066,{weight:700,font:en,color:tint});const x=w*.5+k.g.measureText(en1).width
  k.text(tail,x,h*.115,h*.05,{weight:600,font:en,color:'#777',max:w*.97-x})
  k.text('POINT',w*.5,h*.2,h*.024,{color:tint,font:en,weight:600})
  for(const [y,l,n] of [[.225,.3,3],[.375,.22,2]]){k.path([[w*.5,h*y],[w*.52,h*y],[w*.5,h*(y+.035)]],tint);k.greek(w*.53,h*(y+.01),w*l,1,1,5,'rgba(30,28,28,.8)');k.greek(w*.5,h*(y+.055),w*.44,n,h*.026,2.4)}
  k.greek(w*.035,h*.55,w*.3,4,h*.043,3.2);k.greek(w*.035,h*.75,w*.4,5,h*.02,1.8);k.greek(w*.5,h*.53,w*.27,12,h*.022,1.8)
  art(k,w,h)
}
const wajima=kindPanel('輪島塗','Wajima','-nuri (Lacquerware)','#c32b2e',(k,w,h)=>{
  k.block(w*.04,h*.2,w*.15,h*.15,'#4d2420');k.disc(w*.29,h*.38,w*.12,'#d8301f',h*.13);k.disc(w*.29,h*.34,w*.105,'#f0923a',h*.08);k.path([[w*.38,h*.36],[w*.45,h*.33],[w*.45,h*.38],[w*.38,h*.43]],'#c62419')
  for(const [x,c] of [[.84,'#c8a62e'],[.89,'#c52a1e'],[.94,'#9bb060']]){k.path([[w*(x-.018),h*.24],[w*(x+.018),h*.24],[w*(x+.006),h*.42],[w*(x-.006),h*.42]],c);k.disc(w*x,h*.44,w*.017,'#1b1012')}
  for(let i=0;i<4;i++)plate(k,['ball','pot','polish','arc'][i],w*(.035+.085*i),h*.86,w*.07,h*.085)
  plate(k,'arc',w*.8,h*.55,w*.15,h*.2)
})
const kutani=kindPanel('九谷焼','Kutani','-yaki (Ware)','#c32b2e',(k,w,h)=>{
  k.disc(w*.29,h*.36,w*.115,'#d9d2c4',h*.17);k.ring(w*.29,h*.36,w*.1,9,'#a8352b',h*.148);k.disc(w*.29,h*.36,w*.066,'#4d7fa6',h*.1);k.disc(w*.27,h*.34,w*.025,'#d2932f')
  k.path([[w*.075,h*.2],[w*.115,h*.2],[w*.12,h*.27],[w*.145,h*.36],[w*.12,h*.46],[w*.07,h*.46],[w*.045,h*.36],[w*.07,h*.27]],'#b9473a');k.disc(w*.095,h*.36,w*.022,'#efe9da')
  for(let i=0;i<4;i++)plate(k,['pot','turn','table','arc'][i],w*(.035+.085*i),h*.86,w*.07,h*.085)
  plate(k,'pot',w*.8,h*.55,w*.15,h*.2)
})
function ishikawa(k,w,h){
  base(k,w,h)
  k.text('石川の伝統工芸',w*.5,h*.08,h*.046,{weight:600,align:'center'});k.block(w*.03,h*.066,w*.32,1.6,'#b43232');k.block(w*.65,h*.066,w*.32,1.6,'#b43232')
  k.path([[w*.035,h*.13],[w*.075,h*.13],[w*.035,h*.18]],'#b3202c')
  k.text('国指定',w*.14,h*.21,h*.04,{weight:700,align:'center'});k.text('（経済産業大臣指定）',w*.14,h*.243,h*.02,{align:'center'});k.text('伝統的工芸品',w*.14,h*.3,h*.04,{weight:700,align:'center'});k.text('全10種',w*.14,h*.365,h*.046,{weight:700,align:'center'})
  const names=['輪島塗','山中漆器','加賀友禅','九谷焼','金沢仏壇','金沢箔','七尾仏壇','金沢漆器','牛首紬','加賀繍']
  const cell=(i,x,y)=>{
    const W=w*.21,H=h*.255
    k.clip(x,y,W,H,()=>{
      k.block(0,0,W,H,['#cfd0d6','#efe0ca','#d8ccd0','#34265c','#2c2014','#3a3444','#241c12','#4b4560','#2a3e78','#121212'][i])
      if(i===0){k.path([[W*.12,H*.72],[W*.88,H*.72],[W*.8,H*.84],[W*.2,H*.84]],'#c3221c');k.block(W*.24,H*.3,W*.2,H*.4,'#c9251e');k.block(W*.54,H*.34,W*.2,H*.36,'#b51f1b');k.block(W*.28,H*.4,W*.12,H*.18,'#d9a53c')}
      if(i===1){k.disc(W*.33,H*.48,W*.24,'#c98d54',H*.22);k.disc(W*.33,H*.4,W*.23,'#a56a37',H*.09);k.disc(W*.68,H*.7,W*.25,'#4c2a1c',H*.22);k.disc(W*.68,H*.6,W*.24,'#7b4a2e',H*.09)}
      if(i===2)for(let j=0;j<20;j++)k.disc(W*((j*13%20)/20),H*((j*7%20)/20),W*(.04+.03*(j%3)),['#c92f3e','#e4a13b','#33508d','#f0e6da'][j%4])
      if(i===3){k.disc(W*.5,H*.52,W*.4,'#c5ccd6',H*.34);k.ring(W*.5,H*.52,W*.3,6,'#28487f',H*.25);k.disc(W*.5,H*.52,W*.16,'#bb8f46',H*.13)}
      if(i===4||i===6){k.block(W*.16,H*.08,W*.68,H*.86,'#a87a26');for(let j=0;j<5;j++)k.block(W*(.2+.13*j),H*.12,W*.04,H*.78,'#e0b64d');k.block(W*.4,H*.3,W*.2,H*.45,'#2a1c0c')}
      if(i===5){k.block(W*.1,H*.36,W*.26,H*.34,'#8d5d5d');k.path([[W*.5,H*.14],[W*.66,H*.3],[W*.56,H*.6],[W*.42,H*.36]],'#8c7c86');k.path([[W*.48,H*.62],[W*.94,H*.52],[W*.94,H*.7],[W*.5,H*.82]],'#d6b25a')}
      if(i===7){k.path([[W*.14,H*.36],[W*.6,H*.26],[W*.88,H*.38],[W*.88,H*.76],[W*.4,H*.9],[W*.14,H*.74]],'#6e3a24');k.path([[W*.14,H*.36],[W*.6,H*.26],[W*.88,H*.38],[W*.4,H*.5]],'#94552e')}
      if(i===8){for(let j=0;j<9;j++)k.block(0,H*j/9,W,H*.03,'#4c63a5');k.path([[W*.1,H*.1],[W*.3,H*.02],[W*.95,H*.72],[W*.72,H*.88]],'#a78d99')}
      if(i===9){k.disc(W*.44,H*.32,W*.3,'#6aa77e',H*.16);k.disc(W*.7,H*.58,W*.11,'#e2574a');k.disc(W*.6,H*.76,W*.1,'#f0e7dd');for(let j=0;j<4;j++)k.path([[W*(.1+j*.09),H*.86],[W*(.2+j*.05),H*.5],[W*(.24+j*.05),H*.52],[W*(.18+j*.09),H*.88]],'#8a63b5')}
      k.block(W*.52,0,W*.48,H*.13,'#c01f30')
    })
    k.text(names[i],x+W*.76,y+H*.098,h*.024,{color:'#fff',weight:600,align:'center'})
  }
  for(let i=0;i<3;i++)cell(i,w*(.285+.233*i),h*.125)
  for(let i=0;i<4;i++)cell(3+i,w*(.045+.24*i)-(i===3?w*.012:0),h*.4)
  for(let i=0;i<3;i++)cell(7+i,w*(.045+.24*i),h*.68)
  k.text('石川県の伝統工芸',w*.862,h*.72,h*.024,{weight:700,align:'center'})
  k.lines(['江戸時代、加賀藩前田家は武士や町人に','能楽や茶の湯などの文化を奨励し、江戸','や京都から優れた技術者たちを招いて','独自の文化を発展させました。'],w*.765,h*.765,h*.0186,h*.036,w*.2)
}
const noticePanel=(title,mark)=>(k,w,h)=>{
  base(k,w,h)
  title.forEach((s,i)=>k.text(s,w*.06,h*(.11+i*.075),h*.05,{weight:700,max:w*.86}))
  k.greek(w*.06,h*(.13+title.length*.075),w*.86,5,h*.045,3.4)
  if(mark){k.block(w*.05,h*.62,w*.1,h*.2,'#2b2725');k.disc(w*.1,h*.88,w*.05,'#d21f28');k.greek(w*.2,h*.64,w*.7,7,h*.043,3)}
  else{k.greek(w*.06,h*.58,w*.6,5,h*.045,3);k.block(w*.78,h*.76,w*.13,w*.13,'#3a3735');k.block(w*.8,h*.79,w*.09,w*.045,'#f0efe9')}
}
function movieArt(k,w,h){
  // 制作映像の代わりの静止表現。黒漆の球と金の輪、筆だけを描く。
  const {g}=k,q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#0d2a3a');q.addColorStop(.6,'#08111d');q.addColorStop(1,'#2a1a10');g.fillStyle=q;g.fillRect(0,0,w,h)
  k.disc(w*.55,h*1.02,h*.82,k.shade(w*.55,h*1.02,h*.82,'#2a5871','#020407'))
  g.strokeStyle='#caa050';g.lineWidth=5;g.beginPath();g.arc(w*.55,h*1.02,h*.87,Math.PI*1.02,Math.PI*1.98);g.stroke()
  let s=5;const rnd=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296
  for(let i=0;i<620;i++){const u=rnd(),a=rnd()*rnd();k.disc(w*(.36+.4*u),h*(.62-.14*u+.3*(a-.2)),.5+1.5*rnd(),rnd()>.5?'#ffcf72':'#bb7a2a')}
  k.path([[w*.86,h*.04],[w*.9,h*.08],[w*.66,h*.5],[w*.645,h*.49]],'#7c3d22');k.path([[w*.66,h*.5],[w*.645,h*.49],[w*.63,h*.55]],'#e8d6b2')
  k.path([[w*.3,h*.34],[w*.38,h*.27],[w*.35,h*.62],[w*.28,h*.7]],'rgba(170,226,255,.45)')
}
function handsArt(k,w,h){
  const {g}=k;k.block(0,0,w,h,'#8f6b33');k.block(0,0,w,h*.34,'#4f7e2d')
  k.path([[0,h*.62],[w,h*.48],[w,h],[0,h]],'#d9d3c4');for(let i=0;i<9;i++)k.path([[w*(.04+i*.11),h],[w*(.18+i*.09),h*.56],[w*(.22+i*.09),h*.56],[w*(.1+i*.11),h]],['#e6d12d','#2f9457','#2c55a0'][i%3])
  g.lineWidth=8;g.strokeStyle='#efe3cf';g.beginPath();g.moveTo(w*.2,h*.5);g.quadraticCurveTo(w*.5,h*.3,w*.86,h*.52);g.stroke()
}
function notoArt(k,w,h){
  k.block(0,0,w,h,'#07090c')
  // 能登半島の輪郭線。実写の画面で確認した緑の線画。被害の映像は再現しない。
  const p=[[.42,.99],[.45,.9],[.5,.8],[.47,.7],[.5,.62],[.47,.52],[.51,.44],[.5,.33],[.56,.25],[.66,.2],[.75,.17],[.8,.12],[.78,.2],[.7,.27],[.63,.31],[.6,.4],[.64,.46],[.57,.5],[.6,.57],[.56,.63],[.6,.7],[.57,.8],[.6,.9],[.57,.99]]
  k.path(p.map(([x,y])=>[x*w,y*h]),'#56c75d',2.6,false)
  k.text('復旧・支援',w*.27,h*.5,h*.15,{color:'#eef2ee',weight:700,font:mincho,align:'center',max:w*.46})
  k.greek(w*.12,h*.58,w*.3,1,1,5,'#dfe6e2')
}
function yesArt(k,w,h){
  const {g}=k
  k.block(0,0,w,h,'#59627f');let s=9;const rnd=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296
  for(let i=0;i<120;i++)k.disc(rnd()*w,rnd()*h,1+1.6*rnd(),'#d5a83a')
  becoming(k,w*.035,h*.12,h*.066,'#fff')
  const x=w*.55,y=h*.45,r=h*.32
  g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();k.block(x-r,y-r,2*r,2*r,'#1912c4')
  const land=(p,c)=>k.path(p.map(([a,b])=>[x+a*r,y+b*r]),c)
  land([[-.42,-.52],[-.1,-.6],[.3,-.55],[.5,-.3],[.72,-.2],[.5,.05],[.42,.35],[.28,.66],[.12,.72],[.02,.4],[-.05,.1],[-.4,.02],[-.56,-.2]],'#1fb244')
  land([[-.42,-.52],[-.1,-.6],[.3,-.55],[.5,-.3],[.3,-.18],[-.1,-.16],[-.5,-.2]],'#ece3ce');land([[-.3,-.98],[.3,-.98],[.5,-.72],[.1,-.66],[-.3,-.72]],'#cfe3c4')
  g.restore()
  const v=g.createRadialGradient(x-r*.4,y-r*.4,r*.2,x,y,r);v.addColorStop(0,'rgba(255,255,255,.1)');v.addColorStop(1,'rgba(0,0,40,.5)');g.fillStyle=v;g.beginPath();g.arc(x,y,r,0,7);g.fill()
  for(const [c,d] of [['#31d4dd',-.13],['#d28be0',0],['#54e04d',.13]]){const a=x+d*w*.55,b=h*.79;k.disc(a,b-h*.07,h*.024,c);k.block(a-h*.02,b-h*.045,h*.04,h*.09,c);k.block(a-h*.02,b+h*.04,h*.016,h*.09,c);k.block(a+h*.004,b+h*.04,h*.016,h*.09,c);k.block(a-h*.07,b-h*.035,h*.14,h*.018,c)}
  k.text('Number of Supporters',w*.8,h*.09,h*.046,{color:'#f0c838',weight:700,font:'Georgia,serif',align:'center',max:w*.3})
  g.strokeStyle='#f0c838';g.lineWidth=2.4;g.strokeRect(w*.665,h*.11,w*.27,h*.115)
  k.text('294663',w*.8,h*.205,h*.098,{color:'#f6cf3a',weight:700,font:'"Courier New",monospace',align:'center'})
}
const label=(ja,e)=>(k,w,h)=>{k.block(0,0,w,h,'#121213');k.g.strokeStyle='#77797b';k.g.lineWidth=3;k.g.strokeRect(1,1,w-2,h-2);k.text(ja,w/2,h*.52,h*.25,{color:'#f4f4f2',weight:700,align:'center',max:w*.84});k.text(e,w/2,h*.76,h*.15,{color:'#f4f4f2',weight:600,font:en,align:'center'})}
const doorSign=(ja,e,up)=>(k,w,h)=>{k.block(0,0,w,h,'#161617');k.text('夜の地球',w/2,h*.08,h*.055,{color:'#fff',align:'center'});k.text('Earth at Night',w/2,h*.13,h*.042,{color:'#fff',font:en,align:'center',weight:700,max:w*.86});k.greek(w*.2,h*.165,w*.6,2,h*.03,2,'#bbb');k.g.strokeStyle='#ddd';k.g.lineWidth=2;k.g.strokeRect(w*.17,h*.27,w*.66,h*.3);k.text(ja,w/2,h*.36,h*.07,{color:'#fff',weight:700,align:'center'});k.text(e,w/2,h*.41,h*.034,{color:'#fff',font:en,align:'center'});k.path(up?[[w*.4,h*.53],[w*.6,h*.53],[w*.5,h*.45]]:[[w*.4,h*.45],[w*.6,h*.45],[w*.5,h*.53]],'#fff');for(let i=0;i<4;i++)k.disc(w*(.24+.173*i),h*.67,w*.066,'#d9d9d7')}
// 文面を判読できない縦長の白い額。行の位置だけを残す。
function leaflet(k,w,h){base(k,w,h);k.greek(w*.12,h*.09,w*.62,1,1,7);k.greek(w*.12,h*.17,w*.76,11,h*.027,2.4);k.greek(w*.12,h*.52,w*.76,13,h*.027,2.4)}
const small={
  food(k,w,h){k.block(0,0,w,h,'#17181b');k.ring(w/2,h/2,w*.4,w*.055,'#efefed');k.path([[w*.24,h*.42],[w*.5,h*.42],[w*.47,h*.32],[w*.28,h*.32]],'#efefed');k.block(w*.24,h*.46,w*.27,h*.05,'#efefed');k.block(w*.24,h*.55,w*.27,h*.1,'#efefed');k.path([[w*.56,h*.42],[w*.74,h*.42],[w*.7,h*.68],[w*.6,h*.68]],'#efefed');k.path([[w*.23,h*.25],[w*.77,h*.75]],'#17181b',w*.1,false);k.path([[w*.22,h*.22],[w*.78,h*.78]],'#efefed',w*.055,false)},
  // QRは読み取れる内容を作らず、四角い印の位置だけを示す。
  guide:right=>(k,w,h)=>{k.block(0,0,w,h,'#17171a');k.lines(['こちらのQRコードからも','動画をご覧いただけます。'],w*.1,h*.1,h*.05,h*.065,w*.8,{color:'#ececea',weight:600,align:'center',ragged:1});for(const x of [.16,.56]){k.block(w*x,h*.24,w*.28,w*.28,'#ecece8');for(const [a,b] of [[.02,.02],[.19,.02],[.02,.19]]){k.block(w*(x+a),h*.24+w*b,w*.07,w*.07,'#1a1a1c');k.block(w*(x+a+.017),h*.24+w*(b+.017),w*.036,w*.036,'#ecece8')}}k.path([[.1,.77],[.27,.66],[.27,.72],[.5,.72],[.5,.82],[.27,.82],[.27,.88]].map(([x,y])=>[w*(right?.6-x:x),h*y]),'#ecece8');k.ring(w*.76,h*.77,w*.15,w*.035,'#ecece8');k.block(w*.7,h*.7,w*.12,h*.13,'#ecece8');k.path([[w*.66,h*.69],[w*.86,h*.85]],'#17171a',w*.05,false)},
  tablet(k,w,h){k.block(0,0,w,h,'#0b0c0e');k.block(0,0,w,h*.045,'#c9cbcd');becoming(k,w*.2,h*.22,h*.062,'#fff');k.disc(w/2,h*.53,w*.21,'#74561c');k.disc(w/2,h*.53,w*.19,'#1c1a18');k.text('YES',w/2,h*.565,h*.09,{color:'#e6b84e',align:'center',font:en,weight:600});k.greek(w*.16,h*.77,w*.68,1,1,5,'#ddd');k.text('Click YES and contribute to connecting the world.',w/2,h*.82,h*.022,{color:'#ddd',align:'center',font:en,max:w*.86})},
  card(k,w,h){k.block(0,0,w,h,'#242221');k.lines(['輪島塗大型地球儀は','いかがでしたか？','','「よかった！」','「世界はつながっている。」','と感じられた方は','タブレットの「YES」ボタンを','押してみてね！'],w*.08,h*.1,h*.044,h*.064,w*.84,{color:'#f0efec',weight:600,align:'center',ragged:1});k.greek(w*.12,h*.64,w*.76,5,h*.036,2.4,'#aaa');becoming(k,w*.28,h*.92,h*.05,'#fff')},
  exit(k,w,h){k.block(0,0,w,h,'#0b9a62');k.block(w*.5,h*.14,w*.3,h*.72,'#eefdf5');k.disc(w*.37,h*.25,h*.09,'#eefdf5');k.path([[w*.33,h*.36],[w*.45,h*.4],[w*.54,h*.55],[w*.42,h*.58],[w*.46,h*.86],[w*.38,h*.86],[w*.34,h*.64],[w*.22,h*.78],[w*.18,h*.7],[w*.3,h*.55]],'#eefdf5')},
  // 歌詞は権利物のため字を起こさず、表題と縦組みの行の濃淡だけを残す。
  song(k,w,h){k.block(0,0,w,h,'#efdfe3');for(let i=0;i<16;i++)k.disc(w*((i*7%16)/16),h*((i*11%16)/16),w*.03,'rgba(232,176,190,.5)',w*.018);k.text('桜、ひらり',w*.09,h*.075,h*.03,{font:mincho});k.text('サザンオールスターズ',w*.92,h*.075,h*.03,{font:mincho,align:'right'});k.g.fillStyle='rgba(60,46,50,.4)';for(const [y,n,l] of [[.13,9,.17],[.36,9,.15],[.6,6,.17]])for(let i=0;i<n;i++)k.g.fillRect(w*(.88-i*.088),h*y,2.2,h*l*(.6+.4*((i*5%7)/7)))},
  notice(k,w,h){k.block(0,0,w,h,'#f2f1ee');k.block(w*.1,h*.12,w*.8,h*.3,'#8c97a4');k.greek(w*.1,h*.5,w*.8,6,h*.065,3)},
  care(k,w,h){k.block(0,0,w,h,'#f1f0ed');for(const [x,y] of [[.22,.36],[.5,.36],[.78,.36],[.5,.76]]){k.ring(w*x,h*y,h*.15,5,'#c8282c');k.block(w*(x-.045),h*(y-.05),w*.09,h*.1,'#333')}}
}
// 正面中央の施設案内。来場写真で全文を読めた版面。
function facility(k,w,h){
  k.block(0,0,w,h,'#1b1b1f')
  k.text('施設案内',w*.06,h*.055,h*.043,{color:'#efeeec',weight:600});k.text('Facilities Guide',w*.06,h*.09,h*.026,{color:'#efeeec',font:en,weight:600})
  k.block(w*.2,h*.105,w*.76,h*.82,'#f4f4f2');k.block(w*.255,h*.13,w*.65,h*.335,'#171516')
  k.text('Earth at Night',w*.58,h*.17,h*.026,{color:'#fff',font:en,weight:700,align:'center'});k.text('展示ゾーン',w*.58,h*.2,h*.026,{color:'#fff',weight:700,align:'center'})
  k.block(w*.255,h*.24,w*.65,h*.15,'#050506')
  for(const [x,t] of [[.29,1],[.47,0],[.68,0],[.87,-1]])k.path([[w*(x-.032),h*(.268-.006*t)],[w*(x+.032),h*(.268+.006*t)],[w*(x+.032),h*(.3-.004*t)],[w*(x-.032),h*(.3+.004*t)]],'#b46a24')
  k.disc(w*.58,h*.32,w*.05,k.shade(w*.58,h*.32,w*.05,'#6d5330','#0a0a0b'));k.block(w*.53,h*.325,w*.1,h*.006,'#1d1b1b');k.block(w*.545,h*.33,w*.012,h*.035,'#1d1b1b');k.block(w*.605,h*.33,w*.012,h*.035,'#1d1b1b')
  const pale='#d3d2b2',red='#e8432e'
  k.block(w*.255,h*.475,w*.29,h*.225,pale);k.block(w*.255,h*.71,w*.29,h*.155,pale);k.block(w*.56,h*.475,w*.02,h*.39,'#8d8f90');k.block(w*.595,h*.475,w*.31,h*.39,pale)
  const t=(a,x,y)=>k.text(a,w*x,h*y,h*.021,{weight:700,align:'center',font:en})
  t('Earth at Night',.4,.575);t('ムービーゾーン',.4,.6);t('プロローグ',.4,.775);t('ゾーン',.4,.8);t('エピローグ',.75,.655);t('ゾーン',.75,.68)
  const arrow=(x,y,a)=>{k.g.save();k.g.translate(w*x,h*y);k.g.rotate(a);k.path([[0,-h*.024],[w*.045,h*.002],[w*.02,h*.002],[w*.02,h*.02],[-w*.02,h*.02],[-w*.02,h*.002],[-w*.045,h*.002]],red);k.g.restore()}
  arrow(.4,.71,0);arrow(.4,.467,.5);arrow(.72,.467,2.65)
  k.path([[w*.4,h*.873],[w*.435,h*.895],[w*.365,h*.895]],red);k.path([[w*.75,h*.895],[w*.785,h*.873],[w*.715,h*.873]],red);t('IN',.4,.917);t('OUT',.75,.917)
}
function making(k,w,h){
  base(k,w,h);k.text('夜の地球',w*.06,h*.15,h*.075,{weight:700});k.text('制作の歩み',w*.94,h*.15,h*.075,{weight:700,align:'right'});k.greek(w*.36,h*.115,w*.26,1,1,h*.03,'rgba(40,38,36,.5)')
  k.greek(w*.06,h*.23,w*.42,11,h*.04,3);k.greek(w*.53,h*.23,w*.41,11,h*.04,3);for(const x of [.22,.6])k.block(w*x,h*.76,w*.07,w*.07,'#33302e')
}
function heart(k,w,h){
  base(k,w,h);k.text('手づくりのこころ、お届けします。',w*.5,h*.19,h*.075,{weight:700,align:'center',max:w*.86});for(let i=0;i<3;i++)k.greek(w*(.12+.05*i),h*(.29+.08*i),w*(.76-.1*i),1,1,4)
  for(let i=0;i<4;i++){k.block(w*(.13+.21*i),h*.6,w*.045,w*.045,['#8d2f28','#1b1b1b','#c0457c','#c9302c'][i]);k.block(w*(.11+.21*i),h*.74,w*.085,w*.085,'#3a3735');k.block(w*(.128+.21*i),h*.74+w*.018,w*.05,w*.05,'#c9c8c4')}
}
// 産地の図。列島の並びと札の色だけを残し、読めない産地名は作らない。
function producers(k,w,h){
  k.block(0,0,w,h,'#c3c79a');k.text('伝統的',w*.06,h*.13,h*.1,{color:'#6a4c96',weight:800});k.text('工芸品',w*.06,h*.235,h*.1,{color:'#6a4c96',weight:800})
  k.greek(w*.07,h*.27,w*.42,3,h*.018,2)
  for(const [x,y,r] of [[.82,.12,.1],[.84,.32,.05],[.82,.42,.055],[.78,.52,.055],[.68,.58,.06],[.58,.64,.055],[.48,.68,.05],[.38,.7,.045],[.27,.73,.045],[.45,.78,.035],[.18,.8,.045]])k.disc(w*x,h*y,w*r,'#e6df5a',h*r*.75)
  for(let i=0;i<54;i++){const t=(i*17%54)/54,x=.16+.68*t,y=.82-.4*t*t+.12*(((i*23%54)/54)-.5);k.block(w*x,h*y,w*.032,h*.022,['#c43a31','#f3efe2','#3f6d9c','#6b4a30'][i%4])}
}
function yosegi(k,w,h){
  k.block(0,0,w,h,'#c48a4e');const n=8,s=w/n
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*s,y=j*s;k.path([[x+s/2,y],[x+s,y+s/2],[x+s/2,y+s],[x,y+s/2]],(i+j)%2?'#7d4a26':'#e3b878');k.path([[x+s/2,y+s*.24],[x+s*.76,y+s/2],[x+s/2,y+s*.76],[x+s*.24,y+s/2]],(i+j)%2?'#d9a662':'#8c5830')}
  k.g.strokeStyle='#5c3318';k.g.lineWidth=w*.03;k.g.strokeRect(w*.04,h*.04,w*.92,h*.92)
}
function pine(k,w,h){
  k.block(0,0,w,h,'#e3c514');k.g.lineWidth=1.3
  for(let j=0;j<15;j++)for(let i=0;i<15;i++)k.ring(w*(i+.5*(j%2))/14,h*j/14,w*.03,1.4,'#6b5410')
  k.path([[w*.28,h*.98],[w*.42,h*.7],[w*.5,h*.46],[w*.5,h*.28],[w*.57,h*.28],[w*.58,h*.48],[w*.72,h*.5],[w*.7,h*.55],[w*.57,h*.57],[w*.55,h*.72],[w*.46,h]],'#6e2c1c')
  k.path([[w*.52,h*.52],[w*.3,h*.42],[w*.31,h*.38],[w*.54,h*.44]],'#6e2c1c')
  for(const [x,y,a,b] of [[.53,.15,.15,.07],[.44,.25,.17,.055],[.68,.27,.16,.055],[.24,.36,.17,.07],[.45,.38,.12,.05],[.78,.42,.16,.075],[.36,.53,.12,.06],[.67,.62,.17,.06],[.17,.52,.13,.055],[.86,.55,.1,.05]]){for(let i=0;i<7;i++)k.disc(w*(x+a*(i/3-1)*.85),h*(y+b*.45*Math.sin(i*2.3)),w*a*.3,'#0f8f6a',h*b*.8);for(let i=0;i<9;i++)k.path([[w*(x+a*(i/4.5-1)),h*(y+b*.4)],[w*(x+a*(i/4.5-1)*.9),h*(y-b*.5)]],'#0a5f48',1.4,false)}
  k.ring(w/2,h/2,w*.485,w*.02,'#8a4a1a')
}
const plan=[
  ['nameWall',820,872,nameWallArt],['intro',1040,728,introPanel],['wood',880,620,wood],['urushi',880,620,urushi],['shine',880,620,shine],
  ...stories.map((d,i)=>['story'+(i+1),880,620,d]),
  ['metal',800,560,metal],['casting',800,560,casting],['ishikawa',760,540,ishikawa],['wajima',600,424,wajima],['kutani',600,424,kutani],
  ['mark',600,424,noticePanel(['経済産業大臣が指定する','伝統的工芸品とは'],true)],['densan',600,424,noticePanel(['一般財団法人伝統的工芸品産業振興協会'],false)],
  ['movie',640,360,movieArt],['hands',480,270,handsArt],['noto',480,270,notoArt],['yes',640,360,yesArt],
  ['song',300,440,small.song],['guide',220,290,small.guide(false)],['guideRight',220,290,small.guide(true)],['facility',330,540,facility],['making',480,338,making],['heart',600,424,heart],['producers',300,424,producers],['leaflet',300,424,leaflet],['yosegi',192,192,yosegi],['pine',288,288,pine],['card',220,290,small.card],['tablet',210,290,small.tablet],['doorIn',150,300,doorSign('入口','Entrance',true)],['doorOut',150,300,doorSign('出口','Exit',false)],
  ['beijing',210,130,label('北 京','Beijing')],['london',210,130,label('ロンドン','London')],['newyork',210,130,label('ニューヨーク','New York')],['tokyo',210,130,label('東 京','Tokyo')],
  ['food',128,128,small.food],['exit',160,96,small.exit],['notice',120,150,small.notice],['care',150,110,small.care]
]
export function layout(width=4096){
  const slots={};let x=2,y=2,row=0
  for(const [name,w,h] of plan.slice().sort((a,b)=>b[2]-a[2])){
    if(x+w+2>width){x=2;y+=row+4;row=0}
    slots[name]=[x,y,w,h];x+=w+4;row=Math.max(row,h)
  }
  return {slots,width,height:y+row+2}
}
export function drawArt(mobile){
  const {slots,width,height}=layout(),q=mobile?.42:.8
  const c=document.createElement('canvas');c.width=Math.ceil(width*q);c.height=Math.ceil(height*q)
  const g=c.getContext('2d',{alpha:false});g.scale(q,q);g.fillStyle='#111';g.fillRect(0,0,width,height)
  const k=kit(g)
  for(const [name,w,h,draw] of plan){
    const [x,y]=slots[name]
    g.save();g.beginPath();g.rect(x-1,y-1,w+2,h+2);g.clip();g.translate(x,y);draw(k,w,h);g.restore()
  }
  const uv={}
  for(const [name,[x,y,w,h]] of Object.entries(slots))uv[name]=[(x+.5)/width,(y+.5)/height,(x+w-.5)/width,(y+h-.5)/height]
  return {texture:finish(c),uv}
}
export function drawRule(){
  // 子午環の片面。左端が北極、右端が南極。10度ごとの数字と1度の目盛。
  const c=document.createElement('canvas');c.width=2048;c.height=128
  const g=c.getContext('2d',{alpha:false});g.fillStyle='#000';g.fillRect(0,0,2048,128)
  for(let half=0;half<2;half++){
    const y=half*64
    g.fillStyle='#fff';for(const [a,b] of [[5,2.4],[31,2],[53,2.4]])g.fillRect(0,y+a,2048,b)
    for(let i=0;i<=180;i++)g.fillRect(i/180*2046,y+(i%10?31:5),i%10?1.5:2.6,i%10?23:49)
    for(let d=10;d<180;d+=10){
      const lat=Math.abs(90-d);if(!lat)continue
      g.save();g.translate(d/180*2046,y+18);if(half)g.scale(-1,1);g.fillStyle='#000';g.fillRect(-17,-11,34,23);g.fillStyle='#fff';g.font='600 23px Georgia,"Times New Roman",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(lat),0,1);g.restore()
    }
  }
  return finish(c)
}
export function drawCities(mobile){
  const q=mobile?.5:1,c=document.createElement('canvas');c.width=2048*q;c.height=1664*q
  const g=c.getContext('2d',{alpha:false});g.scale(q,q);g.fillStyle='#000';g.fillRect(0,0,2048,1664)
  const uv={}
  ;['tokyo','beijing','london','newyork'].forEach((id,i)=>{
    const x=i%2*1024,y=(i>>1)*832
    g.save();g.beginPath();g.rect(x,y,1024,832);g.clip();g.translate(x,y);cityArt(g,id,1024,832);g.restore()
    uv[id]=[(x+1)/2048,(y+1)/1664,(x+1023)/2048,(y+831)/1664]
  })
  return {texture:finish(c),uv}
}
function finish(c){
  const t=new T.CanvasTexture(c)
  t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  // 固定の版面はGPUへの転送後に作図用の画素を手放す。
  t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1}
  return t
}
