// W04 館内の文字と図。文言は2025年5月22日・9月の来場写真と設計者写真で読めたものだけ。
// 読めない本文は字を作らず、確認できた行数と位置を細い灰色の線で残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',gothic='"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif',roman='"Times New Roman","Hiragino Mincho ProN",serif'
const ink='#3a3a3c',wine='#a03448',blue='#1f5f9f'
const text=(g,s,x,y,z,{c=ink,f=mincho,a='left',w,b=''}={})=>{g.font=(b?b+' ':'')+z+'px '+f;g.fillStyle=c;g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y,w)}
// 縦書き。長音と括弧は回す。colors は [文字,色]。
const tate=(g,s,x,y,z,o={})=>{let v=y;for(const ch of s){const c=o.tint?.includes(ch)?blue:o.c||ink;if('ー（）()'.includes(ch)){g.save();g.translate(x,v+z*.5);g.rotate(Math.PI/2);text(g,ch,0,0,z,{...o,c,a:'center'});g.restore()}else text(g,ch,x+('、。'.includes(ch)?z*.6:0),v+z*.5-('、。'.includes(ch)?z*.55:0),z,{...o,c,a:'center'});v+=z*(o.k||1.06)}}
const rows=(g,x,y,w,n,s=7,c='#8b8b8d')=>{g.fillStyle=c/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
const columns=(g,x,y,h,n,s=9,c='#8b8b8d')=>{g.fillStyle=c/* 読めない行。文字に見せかけないため描かない（未確認） */}
const line=(g,p,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
const oval=(g,x,y,r,s=r,c,f)=>{g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(c){g.strokeStyle=c;g.stroke()}}
const arrow=(g,p,c,w=2)=>{line(g,p,c,w);const [a,b]=p.slice(-2),t=Math.atan2(b[1]-a[1],b[0]-a[0]);g.fillStyle=c;g.beginPath();g.moveTo(b[0]+Math.cos(t)*5,b[1]+Math.sin(t)*5);for(const d of [2.5,-2.5])g.lineTo(b[0]+Math.cos(t+d)*6,b[1]+Math.sin(t+d)*6);g.fill()}
// 等角の建物の線画
const iso=(g,x,y,w,d,h,c='#5a5a5c',roof,win=2)=>{const p=(u,v,z)=>[x+(u-v)*.86,y+(u+v)*.5-z],f=(q,k)=>{g.beginPath();q.forEach((e,i)=>i?g.lineTo(...e):g.moveTo(...e));g.closePath();if(k){g.fillStyle=k;g.fill()}g.strokeStyle=c;g.lineWidth=1.1;g.stroke()};f([p(0,d,0),p(w,d,0),p(w,d,h),p(0,d,h)],'#f7f7f4');f([p(w,0,0),p(w,d,0),p(w,d,h),p(w,0,h)],'#e4e4e2');f([p(0,0,h),p(w,0,h),p(w,d,h),p(0,d,h)],roof||'#d4d4d2');for(let i=0;i<win;i++)for(let j=0;j<2;j++){const u=w*(i+.35)/win;f([p(u,d,h*(.2+j*.42)),p(u+w*.18,d,h*(.2+j*.42)),p(u+w*.18,d,h*(.42+j*.42)),p(u,d,h*(.42+j*.42))],'#7a7a7c')}}
const tree=(g,x,y,r,k)=>{line(g,[[x,y],[x,y+r*2.1]],'#4b4b4b',1.4);oval(g,x,y,r,r*1.1,'#4b4b4b',k)}
const step=(g,x,y,n)=>{text(g,'STEP',x,y,46,{f:roman,c:'#8a8a8c'});text(g,n,x+124,y-6,70,{f:roman,c:'#c98088'})}

export function prints(p,H,house,outer,mobile){
  const {sheet,hang,lay}=p
  const seg=(i,u,v)=>{const a=outer[i],b=outer[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);// u は館内から見た右端からの距離。
    return [[b[0]+(a[0]-b[0])*u/l,b[1]+(a[1]-b[1])*u/l],[b[0]+(a[0]-b[0])*v/l,b[1]+(a[1]-b[1])*v/l]]}
  const wall=(r,i,u,w,l,h)=>{const [a,b]=seg(i,u,u+w);hang(r,b,a,l,h)}
  const L=i=>{const a=outer[i],b=outer[i+1];return Math.hypot(b[0]-a[0],b[1]-a[1])}

  // STEP 1　人工光合成研究のいま
  const s1=sheet(400,330,(g)=>{step(g,150,44,'1');tate(g,'人工光合成研究のいま',352,84,22,{});g.save();g.translate(322,86);g.rotate(Math.PI/2);text(g,'About Our Research',0,0,12,{f:roman});g.restore()
    ;['人工光合成研究センターでは住宅での実用を目指して、','「二酸化炭素と水から太陽光で蟻酸を創る」方法と、','「自然由来の物から太陽光で蟻酸を創る」方法をそれ','ぞれ研究しています。','ここでは実際の研究で使用されている実験機器を','ご紹介いたします。'].forEach((s,i)=>text(g,s,70,92+i*14,9.6,{f:gothic}));rows(g,70,184,226,7,7)})
  const s1b=sheet(150,206,(g,w,h)=>{g.fillStyle='#77787c';g.fillRect(0,0,w,h);g.strokeStyle='#d5d5d5';g.strokeRect(5,5,w-10,h-10);g.fillStyle=wine;g.fillRect(44,5,62,11);text(g,'二酸化炭素と水から太陽光で創る',w/2,34,9,{c:'#fff',a:'center',f:gothic});rows(g,14,56,122,8,8,'#d9d9d9');rows(g,14,128,122,8,6,'#c9c9c9')})
  // STEP 2　二つの円図
  const s2=sheet(470,330,(g)=>{step(g,282,36,'2');tate(g,'住宅で水素を活用するしくみ',442,78,16,{});tate(g,'二酸化炭素の固定化',238,78,17,{})
    ;g.save();g.translate(422,80);g.rotate(Math.PI/2);text(g,'How to Use Hydrogen in Homes',0,0,9,{f:roman});g.restore();g.save();g.translate(218,80);g.rotate(Math.PI/2);text(g,'Carbon Dioxide Fixation',0,0,9,{f:roman});g.restore()
    ;rows(g,290,82,116,6,7);rows(g,82,82,118,6,7)
    ;g.lineWidth=2;oval(g,138,226,62,62,wine);oval(g,346,218,54,54,wine)
    ;text(g,'H₂CO₂',138,150,9,{a:'center',c:wine,f:gothic});text(g,'蟻酸',138,176,8,{a:'center',c:wine,f:gothic});text(g,'CO₂',138,276,9,{a:'center',c:wine,f:gothic});text(g,'二酸化炭素',138,300,9,{a:'center',c:wine,f:gothic})
    ;text(g,'水素の安定した生成',346,150,8.5,{a:'center',c:wine,f:gothic});text(g,'H₂',346,170,9,{a:'center',c:wine,f:gothic});text(g,'家のエネルギー循環',346,190,7,{a:'center',c:wine,f:gothic})
    ;g.strokeStyle='#555';g.lineWidth=1.2;for(let f=0;f<3;f++)g.strokeRect(102,192+f*22,70,22);for(let i=0;i<5;i++)g.strokeRect(108+i*13,196,10,9);line(g,[[98,192],[104,182],[170,182],[176,192]],'#555',1.2);line(g,[[332,214],[346,202],[360,214],[356,214],[356,236],[336,236],[336,214],[332,214]],wine,2)
    ;for(let i=0;i<8;i++){const a=i/8*6.283;oval(g,346+38*Math.cos(a),218+36*Math.sin(a),6,6,'#666')}
    ;text(g,'発生した水素のエネルギーを使用して、住宅の電気やお湯、',346,286,7,{a:'center',f:gothic});text(g,'あるいは水素で走るモビリティなどに活用します。',346,297,7,{a:'center',f:gothic})})
  // STEP 3　空気清浄システムのご紹介
  const s3=sheet(760,430,(g)=>{step(g,560,42,'3');tate(g,'空気清浄システムのご紹介',62,104,15,{});g.save();g.translate(44,106);g.rotate(Math.PI/2);text(g,'Introducing the Air Purification System',0,0,9,{f:roman});g.restore();rows(g,8,300,96,7,7)
    ;oval(g,390,216,196,186,'#c9c9c6','#fbfbf7');for(let i=0;i<30;i++){const a=i/30*6.283;line(g,[[390+10*Math.cos(a),44+10*Math.sin(a)],[390+(i%2?26:32)*Math.cos(a),44+(i%2?26:32)*Math.sin(a)]],'#9a9a98',1.2)}
    ;for(const [x,y,s,t] of [[268,102,'工場など','Factories'],[508,100,'これまでの住宅','Houses Up Till Now']]){oval(g,x,y,27,27,ink,'#fff');text(g,s,x,y-5,s.length>5?7.4:9.6,{a:'center',f:gothic,b:'bold'});text(g,t,x,y+9,6,{a:'center',f:gothic})}
    ;for(const [x,y] of [[236,60],[268,54],[216,86],[510,50],[544,58],[562,84]]){oval(g,x,y,11,11,'#555','#fff');text(g,'CO₂',x,y,7.5,{a:'center',f:gothic})}
    ;for(const [x,y] of [[336,74],[424,74],[522,284],[546,312],[236,316]]){oval(g,x,y,12,12,wine,'#fff');text(g,'CO₂',x,y,7.5,{a:'center',c:wine,f:gothic})}
    ;arrow(g,[[344,84],[372,98],[378,112]],wine);arrow(g,[[416,84],[396,98],[390,112]],wine)
    ;text(g,'二酸化炭素の貯蔵',386,126,14,{a:'center',f:gothic,b:'bold'});text(g,'Carbon Dioxide Storage',386,141,9,{a:'center',f:gothic})
    ;oval(g,384,226,56,58,wine,'#fff');text(g,'CO₂',384,158,17,{a:'center',c:wine,f:gothic,b:'bold'});iso(g,384,236,34,30,32,'#555','#c98a86',2);text(g,'新しい住宅',384,268,13,{a:'center',c:wine,f:gothic,b:'bold'});text(g,'New Houses',384,281,8.5,{a:'center',c:wine,f:gothic})
    ;for(const [x,y,w,d,h] of [[214,136,50,24,16],[192,168,40,30,14],[250,176,44,34,16],[300,120,22,18,34],[296,150,28,24,16]])iso(g,x,y,w,d,h,'#5a5a5c','#cfcfcc',3)
    ;for(const [x,y] of [[470,104],[490,134],[522,130],[546,150],[512,158],[566,132]])iso(g,x,y,20,18,18,'#5a5a5c','#e4e2d8',2)
    ;for(const [x,y,a,b,w] of [[256,232,'カーボンニュートラルに','貢献する',106],[454,216,'暮らしのエネルギーを','賄う',92],[572,158,'人間社会への','炭素貯蔵',100]]){g.fillStyle='#fff';g.fillRect(x-2,y-10,w,66);line(g,[[x-2,y-10],[x+w,y-10],[x+w,y+56]],'#777',1);text(g,a,x+4,y,9,{f:gothic,b:'bold'});text(g,b,x+4,y+12,9,{f:gothic,b:'bold'});rows(g,x+4,y+24,w-12,5,6)}
    ;for(let i=0;i<30;i++){const x=258+i*9.4,y=326+18*Math.sin(i*2.1)+(i%3)*11;tree(g,x,y,i%3?6:8,i%4===0?'#c6d66b':i%4===2?'#3c3c3c':'#f2f2ee')}
    ;text(g,'光合成',388,342,11,{a:'center',c:wine,f:gothic,b:'bold'});text(g,'Photosynthesis',388,354,8,{a:'center',c:wine,f:gothic});oval(g,388,396,24,24,ink,'#fff');text(g,'植物',388,392,10,{a:'center',f:gothic,b:'bold'});text(g,'Plants',388,404,7,{a:'center',f:gothic})})
  // 人工光合成の表題
  const s0=sheet(300,330,(g)=>{tate(g,'水素社会実現に向けた取り組み',282,14,16.5,{});tate(g,'人工光合成',236,34,42,{k:1.2})
    ;for(const [t,y,z] of [['Toward a Hydrogen Society',46,8.6],['Artificial Photosynthesis',60,12.4]])text(g,t,204,y,z,{a:'right',f:roman});[['实现氢社会的举措','人工光合作用'],['實現氫社會的舉措','人工光合作用'],['수소 사회 실현을 향한 노력','인공 광합성']].forEach(([a,b],i)=>{text(g,b,204,75+i*13,i===2?9.4:9.8,{a:'right'});text(g,a,i===2?148:141,75.6+i*13,7.2,{a:'right'})})
    ;['自然の光合成は太陽光を使い、','水と二酸化炭素から炭水化物と酸素を作ります。','その自然の光合成を手本にし、','太陽光を活用して有用な物質を作り出すことが','人工光合成です。','大阪公立大学と飯田グループホールディングスでは、','太陽光を使い水と二酸化炭素から蟻酸を生成し','水素キャリアとして活用する研究を行っており、','水素社会の実現に向けて取り組んでいます。'].forEach((s,i)=>tate(g,s,198-i*17,116,8.2,{}))})
  // STEP 2 の右。画面の上の題と、壁に薄く刷られた英文。丸い写真3枚は描いていない。
  const lab2=sheet(338,260,(g)=>{text(g,'共同研究　実験紹介',122,42,17,{a:'center'});text(g,'About Our Experiments',122,57,9.4,{a:'center',f:roman});['关于我们的实验','關於我們的實驗','우리의 실험 소개'].forEach((s,i)=>text(g,s,122,69+i*10,7.4,{a:'center'}))
    ;text(g,'Efforts Beyond Precedent',333,66,10.4,{f:roman,c:'#454340',a:'right'});text(g,'Providing Energy',118,214,15,{f:roman,c:'#454340'});text(g,'for Homes',250,233,15,{f:roman,c:'#454340',a:'right'})})
  // 家の入口の立て札
  const free=sheet(150,196,(g,w,h)=>{g.fillStyle='#f0f0ee';g.fillRect(0,0,w,h);for(const [t,y] of [['自由観覧',62],['入口',92]])text(g,t,w/2,y,26,{a:'center',c:'#1d1d1f',f:gothic,b:'bold'});text(g,'Feel free enter.',w/2,130,16,{a:'center',c:'#1d1d1f',f:'Arial,sans-serif'});text(g,'飯田グループ',36,166,7,{f:gothic});text(g,'ホールディングス',36,174,7,{f:gothic});text(g,'×',95.5,170,8,{a:'center',f:gothic});text(g,'大阪公立大学',101,170,7,{f:gothic})})
  // 未来の住宅デザイン
  const s4=sheet(330,330,(g)=>{tate(g,'未来の住宅デザイン',292,20,33,{});text(g,'The Future of House Design',258,22,13,{a:'right',f:roman});['未来的住宅设计','未来的住宅設計','미래의 주택 디자인'].forEach((s,i)=>text(g,s,258,40+i*14,9.5,{a:'right'}));['建築家・','大阪公立大学の学生・','インドネシアのバンドン工科大学の学生・','飯田グループの社員が考える','未来の住宅デザインです。'].forEach((s,i)=>tate(g,s,250-i*20,92,10.5,{}));rows(g,150,304,106,4,6)})
  const boards=[0,1,2,3].map(k=>sheet(170,166,(g,w,h)=>{
    g.fillStyle='#f7f7f4';g.fillRect(0,0,w,h);g.fillStyle='#232325';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3)
    if(k===0){g.fillStyle='#d3ddc4';g.fillRect(3,6,w-6,104);for(let i=0;i<46;i++)oval(g,8+(i*47)%154,12+(i*29)%92,4+(i%4)*2,3+(i%3),null,['#b9cfa4','#9fc3bd','#e6dfc0','#c5d2b0'][i%4])}
    if(k===1){g.fillStyle='#a9c3d8';g.fillRect(3,6,w-6,104);for(let i=0;i<7;i++)oval(g,18+i*24,22+(i%3)*8,20,8,null,'#e6edf2');g.fillStyle='#38362f';for(let i=0;i<34;i++)g.fillRect(4+(i*31)%150,70+(i*13)%26,13,12+(i%4)*5)}
    if(k===2){const q=g.createLinearGradient(0,6,0,58);q.addColorStop(0,'#cfdcd2');q.addColorStop(1,'#4f7a5c');g.fillStyle=q;g.fillRect(3,6,w-6,54);for(let i=0;i<5;i++)oval(g,20+i*32,80,12,11,'#5f7f62','#e8efd9');for(let i=0;i<4;i++)oval(g,130+(i%2)*18,72+(i>>1)*18,6,6,'#777')}
    if(k===3){g.fillStyle='#8d8f92';g.fillRect(3,6,w-6,80);g.fillStyle='#2f3032';g.beginPath();g.moveTo(3,6);g.lineTo(70,40);g.lineTo(70,70);g.lineTo(3,86);g.fill();g.beginPath();g.moveTo(w-3,6);g.lineTo(104,42);g.lineTo(104,68);g.lineTo(w-3,86);g.fill();for(let i=0;i<4;i++){g.fillStyle='#55575a';g.fillRect(4+i*41,89,38,20)}}
    rows(g,8,122,70,5,6);rows(g,86,122,58,5,6);g.fillStyle='#555';g.fillRect(w-20,h-26,14,17)}))
  // ウエルネス100年を叶える家
  const s5=sheet(560,350,(g)=>{tate(g,'健康であり続ける人生をサポート',532,22,14,{});tate(g,'ウエルネス',494,22,30,{});text(g,'100',494,192,30,{a:'center',c:blue});tate(g,'年を叶える家',494,210,29,{tint:'叶'})
    ;text(g,'Supporting a Lifetime of Health Through the Wellness Smart House',448,28,8.4,{a:'right',f:roman});text(g,'Houses That Achieve 100-Year Wellness Become a Reality',448,42,9.6,{a:'right',f:roman});['支持健康生活　一个让 100 年健康成为现实的家','支持健康生活　一個讓 100 年健康成為現實的家','건강하고 계속되는 삶을 지원　웰니스 100년을 이루는 집'].forEach((s,i)=>text(g,s,448,58+i*12,8,{a:'right'}))
    ;['飯田グループは大阪公立大学との','共同研究によって住まい手の健康データを','収集しAI解析を行う、','ウエルネス・スマートハウス®を開発しています。','ウエルネス・スマートハウス®では、','日常の生活行動を元にパーソナライズされた','健康フィードバックを実施し、','住まい手の健康意識を高めて、','健康増進・未病の改善を実現します。'].forEach((s,i)=>tate(g,s,440-i*16.5,102,7.8,{}));rows(g,306,292,104,6,6.5)
    ;oval(g,150,214,122,128,null,'#fdfdfb');text(g,'ウエルネススマートシティ®',150,98,9.5,{a:'center',c:blue,f:gothic,b:'bold'});text(g,'Wellness Smart City',150,109,7.5,{a:'center',f:gothic})
    ;for(const [x,y,r,s,t] of [[74,142,27,'研究機関','Research Institutes'],[150,142,28,'データサーバ','Data Server']]){oval(g,x,y,r,r,'#33343a','#fff');text(g,s,x,y-16,6,{a:'center',f:gothic,b:'bold'});text(g,t,x,y-10,3.6,{a:'center',f:gothic})}
    ;iso(g,66,154,14,10,16);for(let i=0;i<4;i++)g.strokeRect(134+i*8,136,6,14);arrow(g,[[104,142],[118,142]],ink,1);text(g,'データ解析',111,134,5.4,{a:'center',f:gothic})
    ;for(const x of [74,226]){iso(g,x,206,20,18,20,'#33343a','#4c4d52');text(g,'ウエルネス・スマートハウス®',x,234,4.6,{a:'center',c:blue,f:gothic})}
    ;for(const [a,b] of [[[136,168],[100,196]],[[150,172],[150,222]],[[164,168],[204,196]]]){g.setLineDash([1.5,3]);line(g,[a,b],blue,1.6);g.setLineDash([])}
    ;text(g,'データ集約',150,198,6,{a:'center',c:blue,f:gothic});text(g,'ウエルネス・スマートハウス®',150,236,9,{a:'center',c:blue,f:gothic,b:'bold'});text(g,'Wellness Smart House',150,247,7,{a:'center',c:blue,f:gothic});line(g,[[72,312],[74,254],[108,240]],blue,1.4);line(g,[[228,312],[226,254],[192,240]],blue,1.4)
    ;text(g,'健康増進に寄与する3つのAIを住宅に搭載し住まい手を見守ります。',150,258,4.8,{a:'center',f:gothic})
    ;['AIウエルネスドクター®','AIバトラー®','AIウエルネストレーナー®'].forEach((s,i)=>{const x=98+i*52;text(g,s,x,268,4.8,{a:'center',f:gothic});for(let k=0;k<9;k++){g.strokeStyle=['#2f5fae','#b39a5a','#5f9a86'][i];g.lineWidth=1;g.beginPath();g.ellipse(x,284,10,4+k*.6,k*.7,0,6.283);g.stroke()}rows(g,x-20,300,40,4,4)})})
  const s6=sheet(420,190,(g)=>{text(g,'Wellness Smart House',14,16,15,{f:roman,c:'#8c8c8e'});tate(g,'ウエルネス・',404,20,13,{});tate(g,'スマートハウス。',386,20,13,{})
    ;for(const [x,y,w,d,h] of [[120,80,46,40,10],[166,94,40,34,10],[96,116,30,26,10]])iso(g,x,y,w,d,h,'#7c8794','#eef1f3',3);for(let i=0;i<12;i++){const x=22+(i%6)*62,y=52+(i>5?86:0)+((i*13)%17);g.fillStyle='#3b74ad';g.beginPath();g.arc(x+3,y-6,2.2,0,6.283);g.fill();rows(g,x,y,34,3,4,'#7a93ad');iso(g,x+44,y+8,9,8,7,'#7c8794')}rows(g,368,150,40,5,5)})
  // ギネス世界記録と外装の生地
  const records=(g)=>{text(g,'2つのギネス世界記録®に認定されました',176,14,14,{a:'center',c:'#c2453c'});text(g,'We have achieved 2 GUINNESS WORLD RECORDS® titles',176,30,8.5,{a:'center',c:'#c2453c',f:roman})
    ;[[116,['The largest roof in the shape of a fan','in Joint Pavilion','Iida Group × Osaka Metropolitan Univ.','which measures 218.4 m²'],'世界最大の扇子形の屋根','記録達成数値：面積218.4㎡'],[218,['The largest building wrapped','in Jacquard fabric','in Joint Pavilion','Iida Group × Osaka Metropolitan Univ.','which measures 3,027.75 m²'],'世界最大の西陣織で包まれた建物','記録達成数値：表面積3,027.75㎡']].forEach(([x,t,s,u])=>{g.fillStyle='#141b28';g.fillRect(x,44,92,122);g.strokeStyle='#9a9c9e';g.lineWidth=5;g.strokeRect(x+8,52,76,106);g.fillStyle='#f1efe6';g.fillRect(x+18,64,56,80);oval(g,x+46,76,8,8,'#22365a');text(g,'CERTIFICATE',x+46,90,5.4,{a:'center',f:gothic,b:'bold'});t.concat('and was achieved by','Iida Group Holdings Co., Ltd. (Japan)','at EXPO 2025 Osaka, Kansai, Japan','on 13 April 2025').forEach((l,i)=>text(g,l,x+46,98+i*5,3.3,{a:'center',f:gothic,w:52}));text(g,s,x+46,176,6,{a:'center',f:gothic});text(g,u,x+46,185,4.8,{a:'center',f:gothic});text(g,'記録認定日：2025年4月13日',x+46,193,4.8,{a:'center',f:gothic})})
    ;g.fillStyle='#c4282c';g.fillRect(8,46,92,126);for(let i=0;i<15;i++){const x=18+(i*37)%76,y=58+(i*53)%104,r=8+(i%3)*3;for(let k=0;k<5;k++)oval(g,x+r*.6*Math.cos(k*1.257),y+r*.6*Math.sin(k*1.257),r*.5,r*.42,null,['#efb2b4','#f4ece4','#c98a4a','#8f3550'][i%4]);oval(g,x,y,2,2,null,'#d9b45a')}
    ;['この生地は','パビリオンの外装に使われている西陣織です。','これに特殊な加工を施して使用しています。'].forEach((s,i)=>text(g,s,54,182+i*9,5,{a:'center',f:gothic,w:98}))}
  // 伝統と進化の融合。来場者の写真1枚（2025年）に合わせ、証書の右に題と建設の流れを組む。説明の本文と人物の写真は空ける（未確認）。
  const fusion=sheet(600,350,(g)=>{g.save();g.translate(4,34);g.scale(.84,.84);records(g);g.restore()
    ;tate(g,'伝統と進化の融合',562,14,31,{});text(g,'Blending Tradition and Evolution',532,14,10.5,{a:'right',f:roman});['传统和进化的融合','傳統和進化的融合','전통과 진화의 융합'].forEach((s,i)=>text(g,s,532,30+i*13,9,{a:'right'}))
    ;['サステナブル・メビウス','「いのち」を紡ぎ、「いのち」を織り成し、','「いのち」を育み、「いのち」を夢見る'].forEach((s,i)=>tate(g,s,528-i*17,82,8.4,{}));['Sustainable Mobius','Spinning “Life”, Weaving “Life”,','Raising “Life”, Dreaming “Life”.'].forEach((s,i)=>text(g,s,494,286+i*9,6.6,{f:roman}))
    ;for(const [s,e,x,y,z] of [['外観デザイン','Exterior Design',462,82,12],['西陣織','Nishijin Textile',470,196,12],['建設過程','Construction Process',300,212,14]]){tate(g,s,x,y,z,{});g.save();g.translate(x-13,y+2);g.rotate(Math.PI/2);text(g,e,0,0,z*.62,{f:roman});g.restore()}
    ;g.fillStyle='#5b9bd0';g.fillRect(304,76,72,46);oval(g,340,110,30,13,null,'#c4333a');g.fillStyle='#7a7672';g.fillRect(304,118,72,4);g.fillStyle='#3a3230';g.fillRect(384,126,58,50);oval(g,413,150,25,19,null,'#b22a33');oval(g,413,147,9,5,null,'#d9d6d0')
    ;g.fillStyle='#5c1f24';g.fillRect(310,200,74,54);for(let i=0;i<4;i++){g.fillStyle=['#c0262e','#e8dfd6','#a81f2a','#d9a0a4'][i];g.fillRect(310,206+i*12,74,6)}
    ;const red='#c2453c';text(g,'設計に込めた想い',340,132,7.4,{a:'center',c:red});text(g,'Design Concept',340,140,5,{a:'center',c:red,f:roman});text(g,'西陣織に取り入れられた最新技術',365,264,5.6,{a:'center',c:red});text(g,'Infusing Innovation into Nishijin Textile Mastery',365,271,3.6,{a:'center',c:red,f:roman})
    ;line(g,[[34,226],[252,226]],red,1);[['4','完成','Completed',34],['3','張り付け','Covering',106],['2','鉄骨組立','Steel Frame Assembly',178],['1','西陣織制作','Nishijin Textile Production',250]].forEach(([n,s,e,x],i)=>{oval(g,x,226,7,7,null,'#b9232b');text(g,n,x,226.4,9,{a:'center',c:'#fff'});if(i<3){g.fillStyle='#b9232b';g.beginPath();g.moveTo(x+10,226);g.lineTo(x+16,223);g.lineTo(x+16,229);g.fill()}
      ;text(g,s,x,242,8.4,{a:'center',c:red});text(g,e,x,250,4.8,{a:'center',c:red,f:roman,w:66});g.fillStyle='#3b3b3e';g.fillRect(x-32,256,64,82);g.fillStyle=['#8c98a4','#6fa3d2','#4d7db4','#b9b2ac'][i];g.fillRect(x-32,256,64,48)
      ;if(i===0){oval(g,x,280,26,18,null,'#b22a33');oval(g,x,277,10,5,null,'#d9d6d0')}if(i===1){g.fillStyle='#c4333a';g.beginPath();g.moveTo(x-30,300);g.quadraticCurveTo(x-14,262,x+8,272);g.lineTo(x+4,302);g.fill()}if(i===1||i===2)for(let k=0;k<7;k++)line(g,[[x-28+k*9,303],[x-22+k*8,274+Math.abs(k-3)*4]],'#3a3d42',1);if(i===3){g.fillStyle='#c0262e';g.fillRect(x-32,288,64,16);oval(g,x-14,276,9,11,null,'#e9e6e0')}})})
  // 家の看板、階の表示、注意
  const sign=sheet(620,64,(g,w,h)=>{g.shadowColor='#ffffff';for(const [b,c] of [[22,'#dfe9ff'],[10,'#ffffff']]){g.shadowBlur=b;text(g,'WELLNESS SMART HOUSE',w/2,h/2,41,{a:'center',c,f:'Arial,sans-serif',b:'bold',w:590})}g.shadowBlur=0;text(g,'WELLNESS SMART HOUSE',w/2,h/2,40,{a:'center',c:'#747679',f:'Arial,sans-serif',b:'bold',w:584})})
  const floor=n=>sheet(84,56,(g)=>text(g,n,42,30,44,{a:'center',f:'Arial,sans-serif',c:'#4c4a48'}))
  const f1=floor('1F'),f2=floor('2F')
  const up=sheet(150,66,(g)=>{line(g,[[8,12],[18,12],[18,22],[28,22],[28,32],[38,32],[38,42],[110,42]],'#3b3936',4);text(g,'2F',58,26,22,{a:'center',f:'Arial,sans-serif'});for(const x of [82,96,110]){oval(g,x,14,3.4,3.4,null,'#3b3936');g.fillStyle='#3b3936';g.fillRect(x-3,18,6,18)}text(g,'Restaurant　Toilets',74,54,8,{a:'center',f:gothic})})
  const myaku=sheet(250,250,(g)=>{oval(g,125,125,122,122,null,'#f7f4ea');g.lineWidth=5;g.strokeStyle='#c23b34';g.beginPath();g.arc(125,125,118,2.1,5.2);g.stroke();g.strokeStyle='#3767a8';g.beginPath();g.arc(125,125,118,5.2,8.4);g.stroke();['ウエルネススマートシティ®の','なかに','ミャクミャクが　かくれているよ','ぜんぶで 9たい いるので さがしてみてね'].forEach((s,i)=>text(g,s,125,40+i*20,i===3?10.5:12.5,{a:'center',f:gothic,b:'bold',w:204}));text(g,'Where is MYAKU-MYAKU ?',125,122,12,{a:'center',f:gothic});text(g,"Let's find 9 MYAKU-MYAKU in the Wellness Smart City",125,136,7.6,{a:'center',f:gothic,w:214})
    ;for(const [x,y,r,c] of [[108,176,9,'#d2332e'],[118,162,9,'#d2332e'],[133,160,10,'#d2332e'],[145,170,9,'#d2332e'],[147,185,9,'#d2332e'],[106,190,8,'#d2332e'],[126,216,17,'#2b62b0'],[142,206,7,'#2b62b0']])oval(g,x,y,r,r,null,c);oval(g,127,181,12,13,null,'#2b62b0');for(const [x,y] of [[118,162],[145,172],[127,184]]){oval(g,x,y,4,4,null,'#fff');oval(g,x+1,y,2,2,null,'#23407c')}})
  const talk=sheet(196,250,(g)=>{oval(g,98,125,95,122,'#b9322f','#fbfaf4');text(g,'自然の光合成に倣った未来の技術',98,30,8,{a:'center',f:gothic});text(g,'「人工光合成」',98,46,14,{a:'center',f:gothic,b:'bold'});text(g,'Artificial Photosynthesis,',98,62,6.4,{a:'center',f:roman});text(g,'a Future Technology that Mimics Natural Photosynthesis',98,70,5.4,{a:'center',f:roman});rows(g,34,84,128,6,8);rows(g,40,134,116,5,6);g.fillStyle='#b9322f';g.fillRect(70,166,56,12);text(g,'体験の手順',98,172,8,{a:'center',c:'#fff',f:gothic});oval(g,66,206,7,7,'#555');oval(g,126,206,7,7,'#555');line(g,[[66,213],[66,230]],'#555');line(g,[[126,213],[126,230]],'#555');arrow(g,[[86,214],[104,214]],'#555')})
  // 品書き。9月の版の価格と5月の版の品目が一致する行を採る。
  const food=sheet(200,282,(g,w,h)=>{g.fillStyle='#ead9bd';g.fillRect(0,0,w,h);text(g,'フード',12,18,15,{b:'bold'});text(g,'FOOD MENU',64,19,8.5,{f:gothic});line(g,[[122,17],[192,17]],ink,1);line(g,[[122,21],[192,21]],ink,1)
    ;[['スパイシートマトビーフカレー','バターライス添え','¥2,800','#6d2a18'],['サーモンとホーレン草と','明太子のクリームパスタ','¥2,400','#b9a24c'],['ベーコンとチーズの','トマトソースパスタ','¥2,400','#c4522a']].forEach(([a,b,c,k],i)=>{const y=34+i*66;g.fillStyle='#8f877c';g.fillRect(12,y,68,54);oval(g,46,y+28,28,20,null,'#f3efe6');oval(g,46,y+28,18,12,null,k);text(g,a,86,y+9,8.4,{f:gothic,w:108});text(g,b,86,y+21,8.4,{f:gothic,w:108});text(g,c,190,y+45,12,{a:'right',f:roman,b:'bold'})})
    ;text(g,'デザート',12,240,13,{b:'bold'});text(g,'DESSERT MENU',70,241,7.5,{f:gothic});text(g,'ソフトクリーム',18,256,8.4,{f:gothic});text(g,'¥700',190,256,10,{a:'right',f:roman,b:'bold'});text(g,'ケーキ各種',18,271,8.4,{f:gothic});text(g,'¥700',190,271,10,{a:'right',f:roman,b:'bold'})})
  const drink=sheet(200,282,(g,w,h)=>{g.fillStyle='#ead9bd';g.fillRect(0,0,w,h);text(g,'ドリンク',12,18,15,{b:'bold'});text(g,'DRINK MENU',80,19,8.5,{f:gothic});line(g,[[142,19],[192,19]],ink,1)
    ;let y=38;for(const [s,c] of [['Coffee'],['ブレンドコーヒー（ホット / アイス）','¥600'],['カフェラテ','¥700'],['キャラメルマキアート','¥800'],['Tea'],['紅茶（ホット）','¥600'],['烏龍茶（アイス）','¥600'],['Softdrink'],['コカ・コーラ','¥600'],['メロンソーダ','¥600'],['ジンジャーエール','¥600'],['カルピス','¥600'],['ぶどうジュース','¥600'],['オレンジジュース','¥600']]){text(g,s,c?20:14,y,c?8.6:8,{f:gothic,b:c?'':'bold',w:128});if(c)text(g,c,190,y,10,{a:'right',f:roman,b:'bold'});y+=c?15.4:14}
    ;g.fillStyle='#f6efe0';g.fillRect(10,248,180,26);text(g,'おひとり様',38,256,7.4,{a:'center',f:gothic});text(g,'ワンオーダー制',38,266,7.4,{a:'center',f:gothic});text(g,'Please note that we ask every customer',70,256,5.8,{f:gothic,w:116});text(g,'to order at least one dish or one drink.',70,266,5.8,{f:gothic,w:116})})
  const share=sheet(130,176,(g,w,h)=>{g.fillStyle='#f4f3ef';g.fillRect(0,0,w,h);['混雑時は','お席の譲り合いに','ご協力ください'].forEach((s,i)=>text(g,s,65,26+i*20,13,{a:'center',f:gothic,b:'bold'}));text(g,'Please share tables',65,92,10,{a:'center',c:blue,f:gothic});text(g,'during busy hours',65,105,10,{a:'center',c:blue,f:gothic});for(let i=0;i<8;i++){oval(g,32+i*11,140,3,3,null,'#222');g.fillStyle='#222';g.fillRect(29+i*11,144,6,16)}g.fillRect(8,132,14,10)})
  const cakes=sheet(130,176,(g,w,h)=>{g.fillStyle='#ead9bd';g.fillRect(0,0,w,h);text(g,'ケーキ',52,12,11,{a:'center',b:'bold'});text(g,'CAKE MENU',92,13,5.6,{a:'center',f:gothic});['フロマージュフレーズ','抹茶のムースケーキ','カラメルマロンサレ','ハートフレーズ','ガトーオペラ','ブランジョーヌ'].forEach((s,i)=>{const x=6+(i%2)*60,y=22+(i>>1)*50;g.fillStyle='#f5f2ea';g.fillRect(x,y,57,32);oval(g,x+28,y+17,15,9,null,['#e8c8c4','#7f9440','#8a5228','#b5303a','#2c1e18','#dba63a'][i]);text(g,s,x+28,y+40,5.6,{a:'center',f:gothic,w:56})})})
  const goods=sheet(190,260,(g,w,h)=>{g.fillStyle='#f8eef0';g.fillRect(0,0,w,h);g.fillStyle='#eec9d2';g.fillRect(6,6,w-12,16);text(g,'商品一覧',95,14,11,{a:'center',b:'bold'});const fan=(x,y,r)=>{for(let i=0;i<10;i++){g.fillStyle=i%2?'#c9343a':'#d8584e';g.beginPath();g.moveTo(x,y);g.arc(x,y,r,-2.7+i*.226,-2.7+(i+1)*.226);g.fill()}};fan(52,64,34);text(g,'舞扇子（1尺10間）扇子立て付',94,34,6,{f:gothic});text(g,'¥500,000（税込）',94,46,8,{f:gothic,b:'bold'});fan(32,114,20);text(g,'舞扇子（9寸5分10間）',56,98,5.4,{f:gothic});text(g,'¥10,000（税込）',56,110,7,{f:gothic,b:'bold'});fan(124,114,16);text(g,'扇子（7寸5分25間）',138,122,5,{f:gothic,w:48})
    ;[['ポーチ','¥3,000（税込）',0,0],['フリクションボールペン','¥1,000（税込）',1,0],['クリアファイル','¥500（税込）',0,1],['オリジナル袋（L）','¥500（税込）',1,1]].forEach(([s,c,i,j])=>{const x=10+i*92,y=136+j*58;g.fillStyle=i&&!j?'#d9dde4':'#c9343a';if(i&&!j)g.fillRect(x+14,y+4,5,34);else g.fillRect(x,y+4,34,30);for(let k=0;k<6;k++)oval(g,x+5+(k*11)%28,y+10+(k*7)%20,3,3,null,'#f1c9c4');text(g,s,x+38,y+14,5.2,{f:gothic,w:50});text(g,c,x+38,y+27,6.4,{f:gothic,b:'bold',w:50})})})
  const poster=sheet(240,350,(g,w,h)=>{g.fillStyle='#b8242c';g.fillRect(0,0,w,h-40);const petal=(x,y,r,c)=>{for(let k=0;k<5;k++)oval(g,x+r*.55*Math.cos(k*1.257+.3),y+r*.55*Math.sin(k*1.257+.3),r*.46,r*.4,null,c);oval(g,x,y,r*.16,r*.16,null,'#c8923e')};[[46,20,24,'#ecc0bd'],[176,30,15,'#e7b3b0'],[20,290,26,'#e6ab5c'],[100,300,22,'#f0dcd6'],[196,216,24,'#e0a14c'],[218,140,14,'#eec4c1'],[120,196,12,'#d88a86'],[226,266,18,'#efc9c4'],[60,250,13,'#e9b4b0']].forEach(e=>petal(...e))
    ;tate(g,'伝統と進化を融合して、',52,68,17,{c:'#fff'});tate(g,'人は未来へ進んでいく。',30,112,15,{c:'#fff'});for(let i=0;i<13;i++){g.fillStyle=i%2?'#d4463e':'#e79a48';g.beginPath();g.moveTo(140,150);g.arc(140,150,66,-2.2+i*.15,-2.2+(i+1)*.15);g.fill()}
    ;oval(g,192,34,42,28,'#7a2226','#fbf4ea');['市川團十郎さんCMと','同絵柄の舞扇子。','職人が1本1本絵付けした、','世界に一つだけの扇子です。'].forEach((s,i)=>text(g,s,192,20+i*9,5.6,{a:'center',w:74}));g.fillStyle='#f3efe8';g.fillRect(0,h-40,w,40);text(g,'飯田グループは、大阪・関西万博に「飯田グループ×大阪公立大学共同出展館」を出展します。',120,h-33,4.4,{a:'center',f:gothic,w:200});text(g,'飯田グループホールディングス',124,h-20,11.5,{a:'center',f:gothic,b:'bold'});text(g,'一建設株式会社　株式会社飯田産業　株式会社東栄住宅　タクトホーム株式会社　株式会社アーネストワン　アイディホーム株式会社',120,h-7,4,{a:'center',f:gothic,w:226})})
  // 自立展示の版面。会期写真で題名が読めるものに限り題を入れる。
  const card=(t,e,top,k)=>sheet(150,212,(g,w,h)=>{g.fillStyle='#f3f2ee';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,86);q.addColorStop(0,top[0]);q.addColorStop(1,top[1]);g.fillStyle=q;g.fillRect(4,4,w-8,92);if(k===0){g.fillStyle='#e9e6da';g.beginPath();g.ellipse(84,58,32,28,0,0,6.283);g.fill();g.fillStyle='#4c6d52';g.fillRect(54,40,60,8)}if(k===1){g.fillStyle='#c79a62';g.fillRect(40,34,86,7);g.fillRect(26,52,90,7);g.fillStyle='#e8f1f2';g.fillRect(112,40,7,44)}if(k===2){g.fillStyle='#3a4148';for(let i=0;i<3;i++)oval(g,44+i*30,56-i*7,15,15,'#22262b','#4a525b')}if(k===3){g.fillStyle='#5b4a3d';g.beginPath();g.ellipse(76,40,60,9,0,0,6.283);g.fill();g.fillStyle='#b9ccd0';g.fillRect(28,48,96,30)}if(k===4){g.fillStyle='#8f1d1a';g.fillRect(40,20,70,40);oval(g,66,60,9,14,null,'#eee');oval(g,88,60,9,14,null,'#eee')}
    text(g,t,10,112,t.length>9?9:12,{f:gothic,b:'bold',w:130});text(g,e,10,125,6,{f:gothic,w:130});text(g,'Concept',10,138,6,{f:gothic,c:'#777'});rows(g,10,148,84,8,7);rows(g,102,148,38,6,7)})
  const cards=[card('エネドレス','Energy & Dress',['#2c5f7c','#3d5a49'],0),card(' ',' ',['#7fa9c4','#4c6b43'],1),card('災害を受け流す住宅','Housing That Accepts and Diverts Disasters',['#6d7b6a','#1f2a26'],2),card('境界を溶かす','ai-mai-mo-co　Blurring Boundaries',['#d98a5c','#6fa4b8'],3),card('火星茶室','Mars Tea Room',['#c2502c','#3b120e'],4)]
  const rule=sheet(150,226,(g,w,h)=>{g.fillStyle='#f4f4f1';g.fillRect(0,0,w,h);g.fillStyle='#1d5a96';g.fillRect(0,0,w,20);for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=12+i*46,y=74+j*36;oval(g,x+17,y,9,9,'#3b74ad');rows(g,x,y+13,34,2,5)}rows(g,12,30,126,4,7)})
  const door=sheet(70,116,(g,w)=>{text(g,'STAFF ONLY',w/2,18,8,{a:'center',f:gothic});})

  // 掲出。外壁の番号は outer の並び。館内から見た左を起点に置く。
  wall(s0,18,.9,2.0,.85,3.05);wall(s1,17,.05,2.35,1.0,2.95)
  {const l=L(16);wall(s2,16,l-6.6,3.5,.85,3.05);wall(lab2,16,.12,2.6,1.0,3.0);wall(fusion,3,.3,3.0,.6,2.35)}
  wall(s3,15,2.1,5.4,.45,3.4)
  wall(s4,14,.35,2.5,.6,3.1);boards.forEach((r,i)=>wall(r,14,3.0+(3-i)*1.2,1.06,1.25,2.28))
  wall(s5,13,.3,4.7,.55,3.4);wall(s6,11,.6,4.9,.8,2.9)
  hang(sign,house(3.75,-.1),house(8.15,-.1),2.52,2.97,.02,1.25)
  hang(f1,[-14.81,-3.93],[-14.81,-4.26],2.2,2.42,0);hang(f2,[-14.81,-3.93],[-14.81,-4.26],6.33,6.55,0)
  wall(door,18,3.15,.75,.95,1.95)
  return {s1b,free,up,myaku,talk,food,drink,share,cakes,goods,poster,cards,rule}
}

// LEDの画面。会期映像の構図を図形で描き直した静止画で、映像や音は収めない。
export function films(mobile){
  const c=document.createElement('canvas'),W=mobile?1024:2048
  c.width=c.height=W
  const g=pen(c.getContext('2d'),letters);g.scale(W/2048,W/2048)
  // 上段　街の全景 2048×576。2階からの設計者写真に写る場面。
  let q=g.createLinearGradient(0,0,0,200);q.addColorStop(0,'#1c5f9c');q.addColorStop(1,'#8fc0dc');g.fillStyle=q;g.fillRect(0,0,2048,200)
  g.fillStyle='#1f3f4c';g.beginPath();g.moveTo(0,190);for(let i=0;i<=64;i++)g.lineTo(i*32,150-34*Math.abs(Math.sin(i*.37))-26*Math.abs(Math.sin(i*.93+1)));g.lineTo(2048,230);g.lineTo(0,230);g.fill()
  q=g.createLinearGradient(0,180,0,576);q.addColorStop(0,'#1a5490');q.addColorStop(1,'#0a2f6b');g.fillStyle=q;g.fillRect(0,206,2048,370)
  const block=(x,y,s,h)=>{g.fillStyle='#cfd8e0';g.fillRect(x,y-h,s,h);g.fillStyle='#93a4b6';g.fillRect(x+s,y-h,s*.4,h)}
  for(let i=0;i<620;i++){const u=(i*.6180339)%1,v=(i*.7548776)%1,x=1080+u*960,y=220+v*330;if(x<1250+v*220)continue;block(x,y,5+v*9,7+((i*13)%19)*(.5+v))}
  for(let i=0;i<150;i++){const u=(i*.6180339)%1,v=(i*.7548776)%1;block(180+u*470,214+v*70,4+v*4,5+(i*7)%14)}
  g.fillStyle='#5d7d3e';g.beginPath();g.moveTo(420,470);g.bezierCurveTo(520,300,820,230,1240,250);g.bezierCurveTo(1420,300,1320,420,1120,560);g.lineTo(760,576);g.bezierCurveTo(560,560,430,520,420,470);g.fill()
  g.strokeStyle='#d9d5c6';g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.moveTo(500+i*78,520-i*6);g.lineTo(760+i*62,300+i*3);g.stroke()}
  for(let i=0;i<190;i++){const u=(i*.6180339)%1,v=(i*.7548776)%1,x=520+u*700,y=330+v*200;g.fillStyle=i%5?'#2f5427':'#e7e0d2';g.fillRect(x,y,i%5?7:15,i%5?13:12)}
  const loop=(x,y,r,s)=>{for(let k=0;k<5;k++){g.fillStyle='#6d747a';g.fillRect(x-r*.8+k*r*.4-10*s,y,20*s,84*s)}for(const [w,c] of [[44,'#3a4650'],[34,'#a9bccb'],[14,'#6f9a3e'],[5,'#e7f4ff']]){g.strokeStyle=c;g.lineWidth=w*s;g.beginPath();g.ellipse(x,y,r,r*.36,0,0,6.283);g.stroke()}}
  loop(1395,150,150,.62);loop(930,262,238,1)
  g.strokeStyle='#eef4f8';g.lineWidth=6;for(const [x,h,w] of [[880,190,60],[960,170,52],[1010,110,40]]){g.beginPath();g.moveTo(x-w/2,270);g.quadraticCurveTo(x,270-h*2,x+w/2,270);g.stroke()}
  g.fillStyle='#b9763e';for(const [x,h] of [[1370,96],[1424,104]]){g.fillRect(x,150-h*.55,26,h);g.fillRect(x-8,150-h*.6,42,18)}
  text(g,'This City has hope for humanity and a fulfilling li',1030,548,27,{a:'center',c:'#fff',f:gothic});g.fillStyle='rgba(255,255,255,.75)';g.fillRect(1030+310,540,150,3)
  // 中段　AIウエルネスドクター 2048×576。5月22日の写真に写る場面。
  g.save();g.translate(0,576);q=g.createLinearGradient(0,0,2048,576);q.addColorStop(0,'#b9b4f2');q.addColorStop(.5,'#d6d2fa');q.addColorStop(1,'#aeb4f0');g.fillStyle=q;g.fillRect(0,0,2048,576)
  for(let i=0;i<34;i++){const x=(i*379)%2040,y=30+(i*211)%520;if(Math.hypot(x-1030,(y-250)*1.6)<330)continue;const w=62;g.fillStyle='#efedff';g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+w*.5);g.lineTo(x,y+w);g.lineTo(x-w,y+w*.5);g.fill();iso(g,x-10,y+34,30,18,12,'#9a94c4',i%3?'#e9d9c4':'#6b6790',1);iso(g,x+16,y+44,16,14,20,'#9a94c4','#fff',1)}
  q=g.createRadialGradient(1010,190,8,1030,215,128);q.addColorStop(0,'#cfe6ff');q.addColorStop(.45,'#3f7bdc');q.addColorStop(1,'#143a93');oval(g,1030,215,122,122,null,q);for(let k=0;k<11;k++){g.strokeStyle='rgba(222,238,255,.7)';g.lineWidth=2.4;g.beginPath();g.ellipse(1030,215,118,26+k*8,k*.62,0,6.283);g.stroke()}
  g.fillStyle='rgba(255,255,255,.82)';g.fillRect(800,374,460,104);text(g,'AIウエルネスドクター®',1030,408,38,{a:'center',c:'#3b4a8c',f:gothic});text(g,'AI Wellness Doctor',1030,452,25,{a:'center',c:'#3b4a8c',f:gothic});g.restore()
  // 下段左　プロローグ 1344×756。二団体名の場面。
  g.save();g.translate(0,1160);q=g.createLinearGradient(0,0,0,756);q.addColorStop(0,'#0c6d8c');q.addColorStop(.55,'#7fd3de');q.addColorStop(.62,'#dff5f2');q.addColorStop(1,'#0f5f86');g.fillStyle=q;g.fillRect(0,0,1344,756)
  q=g.createRadialGradient(672,440,4,672,440,520);q.addColorStop(0,'rgba(255,244,222,.95)');q.addColorStop(.3,'rgba(255,226,196,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,1344,756)
  for(let i=0;i<240;i++){g.fillStyle='rgba(255,255,255,'+(.2+.7*((i*37%17)/17)).toFixed(2)+')';const r=1+(i%4)*.9;g.fillRect((i*197)%1344,(i*113)%420,r,r)}for(let i=1;i<9;i++){g.strokeStyle='rgba(230,252,255,.35)';g.lineWidth=1.6;g.beginPath();g.ellipse(672,756+i*18,1000,260-i*22,0,Math.PI,Math.PI*2);g.stroke()}
  text(g,'飯田グループホールディングス',440,250,40,{a:'center',c:'#173a4c',f:gothic,b:'bold',w:560});text(g,'株式会社',758,254,21,{a:'center',c:'#173a4c',f:gothic});text(g,'×',830,250,48,{a:'center',c:'#173a4c',f:gothic});text(g,'大阪公立大学',1090,250,38,{a:'center',c:'#173a4c',f:gothic,b:'bold'});text(g,'Iida Group Holdings',440,330,38,{a:'center',c:'#173a4c',f:gothic});text(g,'Osaka Metropolitan University',1070,330,30,{a:'center',c:'#173a4c',f:gothic,w:420});g.restore()
  // 下段右　館内の小画面
  const small=(x,y,w,h,f)=>{g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();f(w,h);g.restore();return [x/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048]}
  const scan=small(1352,1160,344,194,(w,h)=>{g.fillStyle='#dfe4fb';g.fillRect(0,0,w,h);g.strokeStyle='#8ea1d8';g.fillStyle='#eef1ff';g.fillRect(70,74,204,50);g.strokeRect(70,74,204,50);text(g,'二次元コードをかざしてください',172,92,12.5,{a:'center',c:'#3c55a4',f:gothic,b:'bold'});text(g,'Please scan the 2D code',172,110,10,{a:'center',c:'#3c55a4',f:gothic});iso(g,60,140,22,18,14,'#8ea1d8','#f6f7ff');iso(g,290,132,26,16,10,'#8ea1d8','#f6f7ff');iso(g,284,30,20,16,16,'#8ea1d8','#f6f7ff')})
  const move=small(1702,1160,340,194,(w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1d9f98');q.addColorStop(1,'#dff0e6');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.88)';g.fillRect(222,8,112,30);text(g,'肩の運動',278,20,14,{a:'center',c:'#3a3a3c',f:gothic,b:'bold'});text(g,'Shoulder Exercise',278,32,7,{a:'center',f:gothic});line(g,[[170,76],[170,112]],'#2f7fd0',22);line(g,[[160,84],[136,74],[152,58]],'#e9b894',9);line(g,[[180,84],[204,74],[188,58]],'#e9b894',9);line(g,[[164,118],[148,150]],'#4a4746',12);line(g,[[176,118],[192,150]],'#4a4746',12);oval(g,170,56,12,14,null,'#e9b894');oval(g,170,46,13,8,null,'#9b6a4a');g.fillStyle='rgba(255,255,255,.9)';g.fillRect(0,158,w,36);text(g,'背中から肩の筋肉を意識して、ゆっくりしっかり腕を広げましょう',w/2,170,10.5,{a:'center',f:gothic,w:328});text(g,'the muscles in your back and shoulders as you slowly and steadily open your arms w',w/2,185,7.4,{a:'center',f:gothic,w:328})})
  const heal=small(1352,1360,344,194,(w,h)=>{g.fillStyle='#f3f3f1';g.fillRect(0,0,w,h);const t=(x,y,a,b,s)=>{const q=g.createLinearGradient(0,y,0,y+62);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(x,y,96,62);text(g,s,x+48,y+16,11,{a:'center',c:'#fff',f:gothic,b:'bold'})};t(16,10,'#d5a23c','#a3302a','');t(124,10,'#50423c','#1c1a1c','富士山のご来光');t(232,10,'#1b1a1c','#5a7a3c','安らぎ');text(g,'HEALING WALL',180,92,16,{a:'center',c:'#3b7a5c',f:roman});text(g,'movie system',180,108,8,{a:'center',c:'#555',f:gothic});t(16,122,'#3f79b4','#243a2a','');t(124,122,'#1846b4','#0c2160','海中散歩');t(232,122,'#141416','#2c2c30','');g.strokeStyle='#e8483f';g.lineWidth=4;g.strokeRect(124,122,96,62)})
  const cook=small(1702,1360,340,194,(w,h)=>{g.fillStyle='#e6ecf5';g.fillRect(0,0,w,h);g.fillStyle='#2f6fb7';g.fillRect(150,8,184,26);text(g,'AI 健康アドバイス',242,17,12,{a:'center',c:'#fff',f:gothic,b:'bold'});text(g,'AI-Driven Health Advice',242,29,7,{a:'center',c:'#fff',f:gothic});[['#2f5fae','AIウエルネスドクター®'],['#b38a3a','AIバトラー®'],['#4d9a6a','AIウエルネストレーナー®']].forEach(([c,s],i)=>{const y=62+i*48,x=i===1?296:40;for(let k=0;k<7;k++){g.strokeStyle=c;g.lineWidth=1.4;g.beginPath();g.ellipse(x,y-4,14,5+k,k*.8,0,6.283);g.stroke()}text(g,s,x,y+17,6,{a:'center',f:gothic,w:76});g.strokeStyle=c;g.strokeRect(i===1?84:80,y-20,176,36);rows(g,i===1?92:88,y-12,160,4,7,'#6d7f9a')})})
  const r=(x,y,w,h)=>[x/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048]
  return {canvas:c,city:r(0,0,2048,576),doctor:r(0,576,2048,576),opening:r(0,1160,1344,756),scan,move,heal,cook}
}
