// E05 三菱未来館の印字と表示。会期中の実写で読めた語と版面だけを文字にする。
// 判読できない本文は行数と濃淡だけを灰色の帯で残し、文言・QRの中身は作らない。
import {F1,F2,PIT,world,local,entry,along,slant} from './hall-e05-plan.js'
import {bankPoint} from './hall-e05-form.js'
const RED='#e60012',INK='#24262b'
const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
function text(c,s,x,y,size,o={}){
 c.font=(o.w||500)+' '+size+'px '+(o.face||sans);c.fillStyle=o.c||INK;c.textAlign=o.a||'left';c.textBaseline='alphabetic'
 if(o.sx){c.save();c.translate(x,y);c.scale(o.sx,1);c.fillText(s,0,0);c.restore()}
 else c.fillText(s,x,y,o.m)
}
export function diamonds(c,x,y,r,color=RED){
 c.fillStyle=color
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3;c.beginPath();for(const [u,v] of [[0,0],[-.29,-.5],[0,-1],[.29,-.5]])c.lineTo(x+r*(u*Math.cos(a)-v*Math.sin(a)),y+r*(u*Math.sin(a)+v*Math.cos(a)));c.fill()}
}
function lines(c,x,y,w,n,pitch,h,last=.62,color='#8b8d92'){c.fillStyle=color/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
// 位置決めの三隅だけは写真で見える。中身の模様は読めないため平均の濃さ。
function code(c,x,y,s){
 c.fillStyle='#9a9a9a';c.fillRect(x,y,s,s)
 for(const [i,j] of [[0,0],[1,0],[0,1]]){const u=x+i*s*.72,v=y+j*s*.72,q=s*.28;c.fillStyle='#fff';c.fillRect(u-(i?s*.04:0),v-(j?s*.04:0),q+s*.04,q+s*.04);c.fillStyle='#111';c.fillRect(u,v,q,q);c.fillStyle='#fff';c.fillRect(u+q/7,v+q/7,q*5/7,q*5/7);c.fillStyle='#111';c.fillRect(u+q*2/7,v+q*2/7,q*3/7,q*3/7)}
}
function globe(c,x,y,r,front=true){
 const g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#58e0dc');g.addColorStop(.62,'#149fae');g.addColorStop(1,'#083d6b')
 c.save();c.shadowColor='#32a6ff';c.shadowBlur=r*.22;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()
 c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip()
 // 実写の向き。ユーラシア、アフリカ東岸、東南アジア、豪州。
 const land=(p,k)=>{c.fillStyle=k;c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(x+u*r,y+v*r):c.moveTo(x+u*r,y+v*r));c.fill()}
 land([[-.86,-.5],[-.55,-.8],[-.1,-.95],[.4,-.86],[.72,-.55],[.6,-.36],[.5,-.2],[.42,.02],[.3,.1],[.3,-.12],[.14,-.2],[.05,.02],[-.02,.16],[-.12,-.08],[-.25,-.22],[-.4,-.24],[-.3,-.05],[-.48,.0],[-.6,-.26]],'#cfc5a0')
 land([[-.86,-.5],[-.55,-.8],[-.1,-.95],[.3,-.88],[.5,-.7],[.1,-.62],[-.3,-.6],[-.62,-.4]],'#48a94c')
 land([[-1,-.2],[-.62,-.2],[-.5,.02],[-.62,.3],[-.75,.52],[-1,.5]],'#c0a765');land([[-1,.1],[-.7,.08],[-.7,.3],[-.8,.5],[-1,.5]],'#58ad42')
 land([[.38,-.3],[.6,-.4],[.62,-.2],[.46,-.02],[.4,-.12]],'#3da945');land([[.24,.14],[.42,.24],[.6,.26],[.5,.34],[.3,.28]],'#4eb64c')
 land([[.5,.55],[.72,.42],[.86,.5],[.8,.72],[.6,.76]],'#bca46f')
 c.restore()
}
// 館の案内役。正面の顔と体を、輪郭と色の区切りで描く。
export function guide(c,x,y,s,kind,reach=1){
 const v=kind==='vivi',main=v?'#f6df25':'#b69bd8',deep=v?'#d8b90b':'#8f6fc0'
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 const path=(f,k)=>{c.beginPath();f();c.closePath();c.fillStyle=k;c.fill()}
 // 胴、腕、脚
 path(()=>{c.moveTo(-.17,.02);c.bezierCurveTo(-.3,.28,-.26,.5,-.18,.66);c.lineTo(-.16,.98);c.lineTo(-.04,.98);c.lineTo(0,.72);c.lineTo(.04,.98);c.lineTo(.16,.98);c.lineTo(.18,.66);c.bezierCurveTo(.26,.5,.3,.28,.17,.02)},'#fbfbf8')
 path(()=>{c.moveTo(-.02,.14);c.bezierCurveTo(-.2,.24,-.24,.48,-.17,.66);c.lineTo(-.16,.98);c.lineTo(-.06,.98);c.bezierCurveTo(-.06,.6,-.16,.42,-.02,.14)},main)
 for(const i of [-1,1])path(()=>{c.moveTo(i*.14,.07);c.bezierCurveTo(i*.34,.12,i*.4,.05*-reach,i*.52,-.1*reach);c.lineTo(i*.60,-.2*reach);c.lineTo(i*.62,-.08*reach);c.lineTo(i*.7,-.08*reach);c.lineTo(i*.6,.04);c.bezierCurveTo(i*.42,.22,i*.3,.24,i*.15,.22)},i<0===v?'#fbfbf8':main)
 // 頭
 if(!v)for(const i of [-1,1])path(()=>{c.moveTo(i*.3,-.42);c.bezierCurveTo(i*.42,-.62,i*.52,-.76,i*.55,-.86);c.bezierCurveTo(i*.68,-.6,i*.6,-.3,i*.42,-.16)},i<0?main:'#d5c6ea')
 path(()=>{c.moveTo(0,.06);c.bezierCurveTo(-.36,.08,-.52,-.16,-.46,-.42);c.bezierCurveTo(-.4,-.7,-.2,v?-.84:-.76,v?-.02:0,v?-.94:-.78);c.bezierCurveTo(.24,-.76,.42,-.66,.46,-.42);c.bezierCurveTo(.52,-.16,.36,.08,0,.06)},'#fbfbf8')
 if(v){path(()=>{c.moveTo(-.02,-.94);c.bezierCurveTo(-.2,-.84,-.42,-.7,-.46,-.42);c.bezierCurveTo(-.5,-.22,-.44,-.06,-.34,0);c.bezierCurveTo(-.36,-.3,-.3,-.52,-.02,-.62);c.bezierCurveTo(.1,-.7,.06,-.84,-.02,-.94)},main);path(()=>{c.moveTo(.45,-.3);c.bezierCurveTo(.5,-.12,.36,.06,.12,.06);c.bezierCurveTo(.28,0,.36,-.1,.45,-.3)},main)}
 else path(()=>{c.moveTo(.45,-.36);c.bezierCurveTo(.52,-.12,.34,.08,.06,.06);c.bezierCurveTo(.28,-.02,.38,-.14,.45,-.36)},'#cdbbe6')
 for(const i of [-1,1]){
  c.save();c.translate(i*.2,-.27);c.fillStyle='#161b30';c.beginPath();c.ellipse(0,0,.135,.155,0,0,7);c.fill()
  c.fillStyle='#fff';c.beginPath();c.ellipse(0,.008,.115,.135,0,0,7);c.fill();c.fillStyle='#2c78d8';c.beginPath();c.ellipse(-i*.015,.01,.095,.12,0,0,7);c.fill();c.fillStyle='#0c1d52';c.beginPath();c.ellipse(-i*.015,.015,.045,.062,0,0,7);c.fill()
  c.fillStyle='#fff';c.beginPath();c.arc(-.04,-.045,.026,0,7);c.fill();c.restore()
  c.strokeStyle='#c92b33';c.lineWidth=.026;c.beginPath();c.moveTo(i*.33,-.38);c.quadraticCurveTo(i*.38,-.27,i*.34,-.16);c.stroke()
  c.fillStyle='#d23a3a';c.beginPath();c.arc(i*.035,-.52,.012,0,7);c.fill()
 }
 c.fillStyle='#d6353b';c.beginPath();c.moveTo(-.08,-.075);c.quadraticCurveTo(0,.035,.08,-.075);c.quadraticCurveTo(0,-.05,-.08,-.075);c.fill()
 c.strokeStyle=deep;c.lineWidth=.008;c.beginPath();c.moveTo(-.06,.3);c.quadraticCurveTo(0,.34,.06,.3);c.stroke();c.restore()
}
// JOURNEY / T地球 / LIFE の組み方は外の案内板・映像・ポスターで共通。
export function title(c,x,y,h,color,caption=true){
 const f='"Arial Narrow","Helvetica Neue Condensed",Impact,'+sans,o={w:900,c:color,face:f,a:'center'}
 if(caption)text(c,'いのちの始まり、いのちの未来',x+h*.6,y-h*1.02,h*.17,{w:500,c:color,a:'center'})
 text(c,'JOURNEY',x,y,h,{...o,m:h*3.65});text(c,'T',x-h*.42,y+h*.98,h,o);globe(c,x+h*.22,y+h*.64,h*.35)
 c.strokeStyle=color;c.lineWidth=h*.035;c.beginPath();c.ellipse(x+h*.25,y+h*.64,h*.72,h*.13,-.28,-.7,3.7);c.stroke()
 text(c,'LIFE',x+h*.06,y+h*1.96,h,{...o,m:h*1.75})
}
export function emblem(c,W,H){
 const T=(k,color)=>{const x=W/2,y=H*.055,r=.09*W;c.fillStyle=color;c.beginPath();const p=[[x,y+k],[W*.985-k*1.7,H*.945-k],[W*.015+k*1.7,H*.945-k]];c.moveTo((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2);for(let i=0;i<3;i++)c.arcTo(...p[i],...p[(i+1)%3],Math.max(4,r-k*.4));c.closePath();c.fill()}
 T(0,'#8d2fe0');T(W*.062,'#f3e36c');T(W*.071,'#1f2a9e')
 const dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x*W,y*H,r*W,0,7);c.fill()}
 dot(.31,.71,.125,'#12d98d');c.fillStyle='rgba(18,176,214,.55)';c.beginPath();c.arc(.31*W,.71*H,.125*W,-1.1,2.1);c.fill()
 c.strokeStyle='#fff';c.lineWidth=.017*W;c.beginPath();c.ellipse(.32*W,.735*H,.19*W,.05*H,-.32,-.4,3.45);c.stroke()
 dot(.685,.715,.075,'#f3e23c');dot(.485,.31,.045,'#f3e23c')
 c.fillStyle='#fff';c.beginPath();c.moveTo(W*.62,H*.27);c.lineTo(W*.565,H*.345);c.lineTo(W*.605,H*.34);c.lineTo(W*.635,H*.37);c.fill();c.strokeStyle='#fff';c.lineWidth=.006*W;c.beginPath();c.moveTo(.6*W,.35*H);c.lineTo(.56*W,.43*H);c.stroke()
 for(const [x,y,s] of [[.55,.69,.03],[.42,.79,.016],[.78,.8,.02],[.4,.545,.014],[.76,.62,.017],[.56,.41,.01],[.5,.24,.011]]){c.fillStyle='#fff';for(const a of [0,1.5708]){c.save();c.translate(x*W,y*H);c.rotate(a);c.beginPath();c.moveTo(-s*W,0);c.lineTo(0,s*W*.13);c.lineTo(s*W,0);c.lineTo(0,-s*W*.13);c.fill();c.restore()}}
 for(const [x,y] of [[.37,.6],[.67,.55],[.6,.82],[.72,.5],[.53,.83]])dot(x,y,.005,'#fff')
 for(const [s,y] of [['JOURNEY',.485],['TO',.545],['LIFE',.605]])text(c,s,W*.505,H*y,H*.052,{w:700,c:'#fff',a:'center',sx:1.24,face:'"Helvetica Neue",Arial,sans-serif'})
 text(c,'Keeping the World Vibrant',W/2,H*.918,H*.04,{w:700,c:'#fff',a:'center',face:'"Helvetica Neue",Arial,sans-serif'})
}
function photo(c,x,y,w,h,kind){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 const f=(k,...r)=>{c.fillStyle=k;c.fillRect(x+r[0]*w,y+r[1]*h,r[2]*w,r[3]*h)},g=(a,b)=>{const q=c.createLinearGradient(0,y,0,y+h);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(x,y,w,h)}
 const p=(k,...q)=>{c.fillStyle=k;c.beginPath();q.forEach(([u,v])=>c.lineTo(x+u*w,y+v*h));c.fill()},o=(k,u,v,r)=>{c.fillStyle=k;c.beginPath();c.arc(x+u*w,y+v*h,r*h,0,7);c.fill()}
 if(kind==='net'){g('#02060f','#06152c');globe(c,x+w*.72,y+h*.66,h*.5);text(c,'MISSION',x+w*.04,y+h*.4,h*.26,{w:900,c:'#fff'});text(c,'NET ZERO',x+w*.04,y+h*.68,h*.26,{w:900,c:'#fff'})}
 else if(kind==='river'){g('#c9d8dd','#758a62');p('#cfdfe8',[.0,1],[.36,.34],[.52,.34],[.5,1]);p('#38583a',[.52,.34],[1,.3],[1,1],[.62,1]);o('#c23b2d',.31,.12,.05);for(const [u,v,k] of [[.62,.42,'#4b8f9b'],[.8,.25,'#5b9854'],[.88,.68,'#4a68a5']]){o(k,u,v,.19);o('#fff',u,v,.165)}}
 else if(kind==='hill'){g('#aac4d4','#31492f');p('#34512f',[0,.6],[.3,.3],[.55,.5],[.8,.26],[1,.5],[1,1],[0,1])}
 else if(kind==='reef'){g('#4aa4a5','#1f5f63');for(let i=0;i<9;i++)o(['#a9803d','#6b6e36','#c39a52'][i%3],.1+i*.1,.82-.05*(i%3),.2)}
 else if(kind==='aircon'){f('#fff',0,0,1,1);f('#e4e5e6',.03,.3,.94,.42);f('#c9cccd',.03,.66,.94,.08)}
 else if(kind==='satellite'){g('#02040a','#142a49');p('#214f85',[0,1],[0,.86],[.5,.72],[1,.86],[1,1]);f('#a98a49',.44,.36,.13,.2);f('#28384d',.2,.42,.22,.09);f('#28384d',.59,.42,.22,.09)}
 else if(kind==='tower'||kind==='brick'){g('#bccbd2','#90a0a4');const k=kind==='brick'?'#6d3a2a':'#8f9890';p(k,[.1,1],[.1,.28],[.5,.08],[.94,.36],[.94,1]);for(let i=0;i<6;i++)for(let j=0;j<6;j++)f('#40484c',.16+i*.125,.4+j*.1,.07,.045)}
 else if(kind==='wind'){g('#3f86c4','#b8d8e8');f('#295d86',0,.78,1,.22);for(const u of [.3,.74]){f('#fff',u-.012,.38,.024,.42);for(let i=0;i<3;i++){const a=i*2.094+.4;p('#fff',[u,.38],[u+.17*Math.cos(a),.38+.3*Math.sin(a)],[u+.17*Math.cos(a+.12),.38+.3*Math.sin(a+.12)])}}}
 else if(kind==='plant'){g('#93a9b7','#4b5f63');for(const [u,q,b] of [[.2,.5,.08],[.4,.7,.05],[.62,.85,.07],[.8,.45,.08]])f('#7d6f62',u,1-q,b,q)}
 else if(kind==='night'){g('#070a14','#0b0d12');c.strokeStyle='#e8a552';c.lineWidth=h*.03;c.beginPath();c.arc(x+w*.32,y+h*.5,h*.33,0,7);c.stroke();for(let i=0;i<14;i++)o('#f3c878',.55+.03*i,.8-.04*(i%4),.02);f('#e9e9e9',.77,.55,.17,.07)}
 else if(kind==='forest'){g('#1d2417','#0b120a');for(let i=0;i<9;i++)f('#4b3c25',.05+i*.11,0,.025,1);p('#8f9a8b',[.2,1],[.42,.56],[.5,.56],[.62,1])}
 else if(kind==='pie'){f('#fff',0,0,1,1);o('#1f8d7c',.5,.52,.4);p('#8fd2c7',[.5,.52],[.5,.12],[.72,.19]);p('#0e6255',[.5,.52],[.72,.19],[.89,.42])}
 else if(kind==='flow'){f('#fff',0,0,1,1);o('#75c61d',.14,.5,.23);o('#2187cf',.87,.5,.23);c.strokeStyle='#33ad27';c.lineWidth=h*.1;c.strokeRect(x+w*.38,y+h*.14,w*.25,h*.72);o('#fff',.505,.32,.13);o('#fff',.505,.68,.13);p('#33ad27',[.27,.44],[.34,.5],[.27,.56]);p('#33ad27',[.67,.44],[.74,.5],[.67,.56])}
 else if(kind==='rows'){['#2283c5','#6b52b8','#229051'].forEach((k,i)=>{f(k,0,i*.35,1,.28);f('#d5dcc8',.36,.03+i*.35,.13,.22);o('#fff',.05,.14+i*.35,.075)})}
 else if(kind==='field'){g('#c6ae45','#6a8a2b');for(let i=0;i<5;i++){o(['#c84b31','#e8e4d8','#335'][i%3],.15+i*.17,.4+.07*(i%2),.075);f('#3a3a36',.13+i*.17,.46,.045,.2)}}
 else if(kind==='work'){g('#63725a','#3c4534');for(let i=0;i<5;i++)o(['#eaeae2','#e0c84a'][i%2],.42+i*.11,.38+.07*(i%2),.075)}
 else if(kind==='car'){g('#7d929b','#45504f');p('#aebfc7',[.12,.72],[.16,.5],[.34,.44],[.46,.27],[.78,.29],[.9,.72]);o('#111',.28,.72,.11);o('#111',.74,.72,.11);p('#26333a',[.4,.46],[.49,.32],[.74,.33],[.76,.46])}
 else if(kind==='solar'){g('#a9b86c','#1f2521');for(let i=0;i<6;i++)p('#3b4850',[.02+i*.17,1],[.32+i*.09,.34],[.36+i*.09,.34],[.14+i*.17,1])}
 else if(kind==='hands'){g('#3c332f','#2a2524');for(let i=0;i<5;i++){const a=i*1.257;p('#c59478',[.5+.45*Math.cos(a),.5+.5*Math.sin(a)],[.5+.08*Math.cos(a+1.2),.5+.12*Math.sin(a+1.2)],[.5+.08*Math.cos(a-1.2),.5+.12*Math.sin(a-1.2)])}}
 else if(kind==='truck'){g('#525b62','#24282c');p('#523c98',[.03,.78],[.08,.4],[.3,.32],[.95,.38],[.96,.78]);f('#1b2030',.1,.42,.14,.2);o('#111',.2,.8,.11);o('#111',.78,.8,.11)}
 else if(kind==='vines'){g('#83b3c4','#3b6f2b');for(let i=0;i<8;i++)p('#5d9a35',[-.1+i*.17,1],[.38+i*.035,.42],[.42+i*.035,.42],[.02+i*.17,1])}
 else if(kind==='ship'){g('#20496e','#0d2a47');p('#d5dbdf',[.1,.62],[.85,.5],[.92,.6],[.2,.76]);f('#b43a32',.68,.4,.09,.14)}
 else g('#7f898b','#555d5e')
 c.restore()
}
// 列順は公開映像と右端までの写真で照合。空欄は社名を判読できない一枚。
// [商標の種類, 社名, 英文名, 見出し, 英文見出し, 図の配置, 小見出し...]
const cards=[
 ['m','三菱重工','Mitsubishi Heavy Industries, Ltd.','2040年カーボンニュートラル宣言',"MHI Group's Declaration to achieve Carbon Neutral by 2040",['wide','net'],'2040年に向けた三菱重工グループの宣言'],
 ['u','三菱UFJ銀行','MUFG Bank, Ltd.','社会課題の解決〜未来につなぐ','Drive Social & Environmental Progress',['center','river'],'持続可能な社会の実現をめざして'],
 ['m','三菱商事','Mitsubishi Corporation','森林やサンゴ礁を守る環境保全を推進','Promoting environmental activities to protect forests and coral reefs',['cross','hill','reef'],'高知県で続ける森づくり事業','沖縄で進めるサンゴ礁保全プロジェクト'],
 ['e','','Mitsubishi Electric Corporation','グリーンな社会へ。より豊かな未来へ。','For a greener society and a more prosperous future.',['pair','aircon','satellite'],'くらしを彩る家電から、地球を観測する人工衛星まで。'],
 ['m','三菱地所','MITSUBISHI ESTATE CO.,','ストックの有効活用を推進するリノベーション事業','Renovation business that promotes effective use of stock',['pair','tower','brick'],'都市におけるストックの有効活用を推進'],
 ['t','東京海上グループ','','災害レジリエンスの向上','Improving Disaster Resilience',['table','night'],'自然災害時の迅速な対応態勢','レジリエント情報配信サービス'],
 ['y','明治安田','','','',['pair','field','work'],''],
 ['u','三菱UFJ信託銀行','Mitsubishi UFJ Trust and Banking Corporation','人をつなぐ。未来をつなぐ。','',['cross','plain','plain'],''],
 ['k','','','','',['pair','vines','vines'],''],
 ['q','','','','',['cross','night','plant'],''],
 ['m','三菱マテリアル','','','',['cross','plain','plain'],''],
 ['a','','','','',['wide3','rows'],''],
 ['s','','MITSUBISHI MOTORS CORPORATION','','',['cross','car','car'],''],
 ['u','三菱UFJ証券ホールディングス','Mitsubishi UFJ Securities Holdings Co., Ltd.','金融のチカラで変革を後押し。','',['cross','hands','solar'],'変革へのチャレンジ'],
 ['f','','Mitsubishi Fuso Truck and Bus Corporation','新型ごみ収集車の開発でカーボンニュートラル化に貢献','',['cross','plain','truck'],'新型のごみ収集車を厚木市で導入'],
 ['c','','Mitsubishi Chemical Group Corporation','サーキュラーエコノミーへの貢献','Contributing to circular economy',['cross','plant','pie'],'油化ケミカルリサイクルで資源循環に貢献','サーキュラーエコノミーの取り組みを加速'],
 ['m','三菱ガス化学','MITSUBISHI GAS CHEMICAL COMPANY, INC.','エネルギー・気候変動問題への独自アプローチ','A unique approach to energy and climate change issues',['center','carbopath'],'化学会社として長年培ってきた経験を活かして'],
 ['m','三菱倉庫','Mitsubishi Logistics Corporation','「災害に強いECO倉庫」と「環境配慮型不動産施設」','Disaster proof ECO warehouses & Environment friendly buildings',['pair','tower','night'],'物流と不動産で地球環境を守るために'],
 ['m','三菱製鋼','Mitsubishi Steel Mfg. Co., Ltd.','環境にやさしい製品が紡ぐ環境負荷軽減','Reducing environmental impact through environmentally friendly products',['pair','wind','plain'],'洋上風力発電とリサイクル資源の回収における選別機の開発'],
 ['p','','Mitsubishi Paper Mills Ltd.','地球環境保全、循環型社会に貢献する','Contributing to global environmental conservation and a recycling-oriented society',['cross','forest','plain'],'自然素材を使った循環型産業','100%国産チップを使用'],
 ['m','三菱化工機','Mitsubishi Kakoki Kaisha, Ltd.','水素製造技術で循環型社会の実現に貢献','Contributing to the realization of a recycling-oriented society with hydrogen production technology',['pair','tower','plain'],'無から有を生み出す「創エネルギー技術」の持つ大きな可能性'],
 ['n','日本郵船','Nippon Yusen Kabushiki Kaisha','','',['pair','ship','ship'],''],
 ['i','','','','',['center','plain'],''],
 ['r','三菱総合研究所','','','',['center','plain'],''],
 ['l','','','','',['cross','plain','plain'],''],
 ['m','','','','',['cross','plain','car'],''],
 ['d','','','','',['center','pie'],''],
 ['m','三菱電線工業株式会社','MITSUBISHI CABLE INDUSTRIES, LTD.','','',['center','flow'],''],
 ['w','西日本三菱自動車販売株式会社','','災害時における電動車両等の支援に取り組む','',['cross','plain','car'],''],
 ['v','田辺三菱製薬','Mitsubishi Tanabe Pharma Corporation','生物多様性と自然環境の保全活動に従事','Engaged in activities to conserve biodiversity and the natural environment',['pair','field','work'],'東京グリーンシップ・アクションと生駒山系花屏風活動に参画']
]
function card(c,W,H,d){
 const [mark,name,en,head,sub,[layout,...art],h1,h2]=d,s=W/290,X=16*s
 c.fillStyle='#fafafa';c.fillRect(0,0,W,H)
 const T=(t,x,y,z,o)=>text(c,t,x*s,y*s,z*s,{...o,m:(o?.m||258)*s})
 let nx=40
 if(mark==='u'){c.fillStyle=RED;c.beginPath();c.ellipse(29*s,30*s,13*s,10*s,0,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2*s;c.beginPath();c.arc(29*s,30*s,5.5*s,0,7);c.stroke();T('MUFG',46,35,16,{w:700,c:'#555'});nx=100}
 else if('mcsf'.includes(mark))diamonds(c,26*s,31*s,11*s)
 else if(mark==='p')diamonds(c,26*s,29*s,11*s,'#174f9f')
 else if(mark==='e'){diamonds(c,24*s,28*s,9*s);T('MITSUBISHI',37,25,9,{w:800,c:RED});T('ELECTRIC',37,34,9,{w:800,c:RED});T('Changes for the Better',17,45,7,{c:'#333'})}
 else if(mark==='c')'MITSUBISHI|CHEMICAL|GROUP'.split('|').forEach((t,i)=>T(t,42,25+8*i,7.6,{c:'#444'}))
 else if(mark==='a')T('AGC',16,37,22,{w:800,c:'#27324b'})
 else if(mark==='r'){T('MRI',16,36,17,{w:800,c:'#1b4a92'});nx=54}
 else if(mark==='k')T('KIRIN',36,36,19,{w:800,c:'#d5202c'})
 else if(mark==='l')T('LAWSON',16,35,15,{w:500,c:'#1b7fc0'})
 else if(mark==='i'){c.fillStyle='#ffe100';c.fillRect(17*s,14*s,24*s,24*s)}
 else if(mark==='q'){c.fillStyle='#d92b2f';c.fillRect(17*s,17*s,17*s,17*s)}
 else if(mark==='d')T('DNT',16,34,16,{w:700,c:'#333'})
 else if(mark==='n'){c.fillStyle='#fff';c.fillRect(17*s,20*s,22*s,15*s);c.fillStyle='#d31f2d';c.fillRect(17*s,23*s,22*s,3*s);c.fillRect(17*s,29*s,22*s,3*s);nx=44}
 else if(mark==='y'){c.fillStyle='#17868c';c.fillRect(14*s,17*s,70*s,17*s);T('明治安田',20,31,13,{c:'#fff',w:700});nx=0}
 else if(mark==='t'){c.strokeStyle='#4a80a8';c.lineWidth=2.4*s;for(let i=0;i<3;i++){c.beginPath();c.ellipse(27*s,27*s,7*s,11*s,.5+i*1.05,0,7);c.stroke()}}
 else if(mark==='w')nx=16
 else if(mark==='v'){c.strokeStyle='#395a9c';c.lineWidth=2*s;for(let i=0;i<3;i++){c.beginPath();c.ellipse((24+i*3)*s,27*s,10*s,5*s,.4+i*.7,0,7);c.stroke()}}
 if(mark==='s')T('MITSUBISHI MOTORS',40,35,13,{w:800,c:'#333',m:140})
 if(mark==='p')T('MITSUBISHI PAPER MILLS LIMITED',42,31,9,{w:600,c:'#174f9f',m:92})
 if(name&&nx)T(name,nx,36,16,{w:600,m:232-nx})
 if(en)T(en,16,54,8,{m:206})
 T('ホームページ',274,13,6.3,{a:'right'});T('（日本語／English）',277,20,5.6,{a:'right'});code(c,240*s,25*s,32*s)
 if(head)T(head,16,80,13.5,{w:500});else lines(c,X,69*s,190*s,1,1,9*s,1)
 if(sub)T(sub,16,95,7,{c:'#555'});else lines(c,X,89*s,150*s,1,1,4*s,1)
 c.fillStyle='#777';c.fillRect(X,106*s,W-2*X,1.1*s)
 const P=(k,x,y,w,h)=>k==='carbopath'?(()=>{c.strokeStyle='#1a63ae';c.lineWidth=12*s;for(const q of [-27,27]){c.beginPath();c.arc((x+w/2+q)*s,(y+h/2)*s,22*s,0,7);c.stroke()}text(c,'Carbopath',(x+w/2)*s,(y+h/2+4)*s,13*s,{w:700,a:'center',c:'#123f7c'})})():photo(c,x*s,y*s,w*s,h*s,k)
 const S=(t,x,y,m)=>{if(t)T(t,x,y,9.4,{w:700,m});else lines(c,x*s,(y-7)*s,Math.min(m,120)*s,1,1,6*s,1)}
 const B=(x,y,w,n)=>lines(c,x*s,y*s,w*s,n,9.7*s,3.3*s)
 if(layout==='wide'){P(art[0],16,118,258,82);S(h1,16,216,250);B(16,224,258,6)}
 else if(layout==='wide3'){lines(c,X,113*s,60*s,1,1,6*s,1);P(art[0],16,127,258,96);B(16,234,258,4)}
 else if(layout==='center'){P(art[0],70,117,150,84);S(h1,16,216,250);B(16,224,258,5)}
 else if(layout==='pair'){P(art[0],16,117,122,76);P(art[1],150,117,122,76);S(h1,16,212,258);B(16,221,258,6)}
 else if(layout==='table'){T('応援派遣者数（延べ）',18,119,8);[['2022年 台風','(14号 15号)','約550人'],['2023年 震災','(7月 15号)','約300人'],['能登半島地震','','約2,300人']].forEach(([a,b,n],i)=>{c.fillStyle='#1f73bd';c.fillRect(18*s,(124+i*21)*s,54*s,20*s);c.fillStyle='#eaf2f8';c.fillRect(73*s,(124+i*21)*s,50*s,20*s);T(a,45,132+i*21,7,{c:'#fff',a:'center'});T(b,45,140+i*21,5.4,{c:'#fff',a:'center'});T(n,98,138+i*21,8.5,{a:'center'})});S(h1,132,140,142);B(132,148,140,4);S(h2,16,214,150);B(16,222,122,6);P(art[0],160,196,112,78)}
 else{P(art[0],16,117,88,70);S(h1,114,125,160);B(114,133,160,6);S(h2,16,208,150);B(16,216,140,6);P(art[1],168,197,104,70)}
}
function intro(c,W,H){
 const s=W/920,T=(t,x,y,z,o)=>text(c,t,x*s,y*s,z*s,o)
 c.fillStyle='#fbfbfb';c.fillRect(0,0,W,H);diamonds(c,293*s,79*s,37*s);T('三菱未来館',343,91,52,{w:500});T('MITSUBISHI PAVILION',468,128,22,{w:800,a:'center'})
 T('三菱グループの地球規模で広がる諸問題への取り組みと解決策をご紹介するとともに、1870年の創業以来培ってきた',82,184,16,{m:760*s});T('社会的役割を改めて世界に広く発信し、持続可能な地球と社会の発展に向けて貢献し続けてまいります。',82,219,16,{m:680*s})
 T('いのち輝く地球を未来に繋ぐ',84,300,31,{w:700});T('〜 Keeping the World Vibrant 〜',90,336,19)
 T('「いのち」にまつわる、「いのちの始まり、いのちの未来」「いのちの尊さ」',132,393,15.5,{m:470*s});T('「いのちの出会いと共に生きる奇跡」といった様々な思いや不思議を共有し、',136,427,15.5,{m:490*s});T('一人ひとりがいのちの未来を想像する時間と空間を体験できるパビリオンです。',144,461,15.5,{m:510*s})
 T('ホームページ',712,362,10,{a:'center'});T('（日本語／English）',712,376,10,{a:'center'});code(c,676*s,385*s,72*s)
 c.strokeStyle='#333';c.lineWidth=1.3*s;c.beginPath();c.moveTo(528*s,290*s);c.lineTo(864*s,290*s);c.lineTo(864*s,512*s);c.lineTo(96*s,512*s);c.lineTo(88*s,376*s);c.stroke()
 T('次の世代に、いのち輝く未来を繋ぐため──三菱グループ各社が取り組む「環境づくり」の事例をご紹介します。',96,558,17,{m:706*s});c.beginPath();c.moveTo(96*s,576*s);c.lineTo(852*s,576*s);c.lineTo(840*s,566*s);c.stroke()
}
function stars(c,W,H,n,seed=7){let r=seed;const q=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){c.globalAlpha=.3+.7*q();c.fillStyle='#fff';c.fillRect(q()*W,q()*H,1+q()*W/900,1+q()*W/900)}c.globalAlpha=1}
function space(c,W,H,a,b){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)}
function display(c,W,H){space(c,W,H,'#0b1a86','#241369');const g=c.createRadialGradient(W*.52,H*.5,0,W*.52,H*.5,W*.4);g.addColorStop(0,'#2458d8');g.addColorStop(1,'rgba(20,40,160,0)');c.fillStyle=g;c.fillRect(0,0,W,H);stars(c,W,H,240);title(c,W*.53,H*.38,H*.29,'#9df0f7');guide(c,W*.31,H*.58,H*.46,'vivi');guide(c,W*.79,H*.6,H*.46,'nana')}
function earth(c,W,H){
 space(c,W,H,'#04070f','#0a1426');stars(c,W,H,150,31);globe(c,W*.51,H*.45,H*.31);guide(c,W*.14,H*.36,H*.23,'vivi',-.3);guide(c,W*.87,H*.38,H*.21,'nana',.7)
 for(const [t,x,y,z,k,a] of [['Wir sehen uns',.225,.42,.07,'#f1e53a',1],['vê você',.305,.55,.062,'#4bd34f',-1],['sampai jumpa',.372,.27,.06,'#e93f34',-1],['magkita tayo',.55,.235,.068,'#f1cf3a',0],['다시',.455,.345,.085,'#ea3b33',0],['à bientôt',.645,.335,.08,'#4a8fe8',0],['thấy bạn',.555,.505,.082,'#f3e93d',0],['またね',.46,.62,.085,'#ea3b33',0],['再見',.535,.725,.09,'#f4eb3c',0],['再见',.655,.58,.085,'#ea3b33',1],['see you',.345,.755,.078,'#4d92ec',0],['ci vediamo',.475,.83,.08,'#52d651',0],['nos vemos',.722,.63,.08,'#f1e53a',1]]){c.save();c.translate(x*W,y*H);c.rotate(a*Math.PI/2);text(c,t,0,0,z*H,{w:700,c:k,a:'center'});c.restore()}
 text(c,'Hope to see you again.',W*.5,H*.935,H*.068,{w:500,c:'#f0f4f6',a:'center'})
}
function poster(c,W,H){
 space(c,W,H,'#010305','#07120f');const g=c.createRadialGradient(W*.47,H*.55,0,W*.47,H*.55,W*.42);g.addColorStop(0,'#dff5ff');g.addColorStop(.28,'#4e8fc0');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);stars(c,W,H*.6,120,11)
 title(c,W*.5,H*.2,H*.105,'#fff',false)
 c.fillStyle='#050b0a';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.66);c.lineTo(W*.3,H*.7);c.lineTo(W*.62,H*.7);c.quadraticCurveTo(W*.6,H*.5,W*.5,H*.475);c.lineTo(W*.44,H*.472);c.lineTo(W*.45,H*.452);c.quadraticCurveTo(W*.68,H*.44,W*.72,H*.65);c.lineTo(W,H*.7);c.lineTo(W,H);c.fill()
 text(c,'深海から火星へ、いのちを巡る壮大な旅！',W*.5,H*.9,H*.028,{w:700,c:'#fff',a:'center',face:'"Hiragino Mincho ProN","Yu Mincho",serif'});lines(c,W*.22,H*.72,W*.56,6,H*.021,H*.006,.4,'#9fb2b8')
}
function astro(c,W,H){
 space(c,W,H,'#05060d','#1c1636');for(const [x,y,r,k] of [[.62,.2,.3,'rgba(150,200,120,.55)'],[.86,.5,.32,'rgba(120,60,130,.55)'],[.55,.75,.3,'rgba(50,60,150,.5)'],[.95,.85,.25,'rgba(60,130,110,.45)']]){const g=c.createRadialGradient(x*W,y*H,0,x*W,y*H,r*W);g.addColorStop(0,k);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}stars(c,W,H,420,19)
 // 横顔の輪郭と縁の光
 c.beginPath();c.moveTo(0,0);c.lineTo(W*.2,0);c.bezierCurveTo(W*.24,H*.14,W*.25,H*.2,W*.29,H*.27);c.bezierCurveTo(W*.33,H*.34,W*.37,H*.38,W*.372,H*.42);c.bezierCurveTo(W*.36,H*.46,W*.35,H*.47,W*.352,H*.5);c.lineTo(W*.372,H*.55);c.lineTo(W*.36,H*.585);c.lineTo(W*.374,H*.63);c.bezierCurveTo(W*.36,H*.68,W*.4,H*.76,W*.375,H*.84);c.bezierCurveTo(W*.35,H*.9,W*.3,H*.9,W*.26,H);c.lineTo(0,H);c.closePath();const g=c.createLinearGradient(0,0,W*.38,0);g.addColorStop(0,'#050608');g.addColorStop(.8,'#17181c');g.addColorStop(1,'#60626a');c.fillStyle=g;c.fill();c.strokeStyle='rgba(235,232,215,.8)';c.lineWidth=W*.0022;c.stroke()
 text(c,'宇宙に“いのち”を探る──アストロバイオロジー',W*.69,H*.1,H*.052,{w:700,c:'#fff',a:'center'});text(c,'Searching for life in the Universe : Astrobiology',W*.69,H*.165,H*.036,{c:'#fff',a:'center'})
 const ja=['この宇宙は“いのち”であふれているのでしょうか？ なぜ地球では“いのち”が生まれ、進化','とするのが「アストロバイオロジー」です。地球のお隣の惑星・火星には、かつて海があり、厚い','大気もありました。さらに、地球のような水の惑星は、我々のすむ天の川銀河の中に数億個','ほどあるといわれています。これらの惑星たちは、地球と同じように“いのち”を育む星なので']
 ja.forEach((t,i)=>text(c,t,W*.485,H*(.27+.043*(i+(i>0))),H*.0245,{c:'#fff',m:W*.46}));lines(c,W*.485,H*.485,W*.46,2,H*.043,H*.012,.75,'#d9dce6')
 const en=['Is our universe full of life? Why was life able to emerge and evolve on Earth?','Astrobiology seeks to address these fundamental questions related to the origin','and evolution of life, life beyond Earth, future of life. Mars, an Earth’s neighboring','planet, had possessed oceans and a thick atmosphere. In our galaxy, several','hundred millions of Earth-like planets with surface oceans would exist. Are these','planets inhabited by life? The elements that constitute you were generated in the','universe. What about considering the story that has led from the universe to you,','and the future that expands from you to the universe?']
 en.forEach((t,i)=>text(c,t,W*.485,H*(.585+.043*i),H*.026,{c:'#fff',m:W*.46}))
 c.fillStyle='#c5b9a8';c.beginPath();c.arc(W*.075,H*.62,H*.055,0,7);c.fill();text(c,'関根 康人　Yasuhito sekine',W*.115,H*.61,H*.028,{w:600,c:'#fff'});text(c,'東京科学大学 地球生命研究所　所長/教授',W*.115,H*.638,H*.02,{w:600,c:'#fff'});text(c,'Director/Professor of Earth-Life Science Institute (ELSI),',W*.115,H*.662,H*.016,{c:'#fff'});text(c,'Institute of Science Tokyo.',W*.115,H*.682,H*.016,{c:'#fff'});lines(c,W*.045,H*.71,W*.21,5,H*.032,H*.011,.6,'#cfd2da');code(c,W*.27,H*.8,H*.055)
}
function building(c,W,H){
 c.fillStyle='#f6f6f4';c.fillRect(0,0,W,H);diamonds(c,W*.045,H*.055,H*.026);text(c,'三菱未来館',W*.065,H*.066,H*.04);text(c,'持続可能な未来へ──SDGsを展開するパビリオン',W*.5,H*.118,H*.03,{w:600,a:'center'})
 lines(c,W*.2,H*.12,W*.44,4,H*.016,H*.006)
 // 断面図の骨格。階高は設計者の断面パースの比。
 c.strokeStyle='#4b4d50';c.lineWidth=W*.0012;const L=(...p)=>{c.beginPath();p.forEach(([x,y])=>c.lineTo(x*W,y*H));c.stroke()}
 L([.345,.5],[.345,.2],[.49,.27],[.525,.24],[.525,.5]);L([.28,.5],[.6,.5]);L([.29,.39],[.58,.39]);L([.28,.5],[.28,.32],[.345,.32]);L([.6,.5],[.6,.27],[.57,.32],[.525,.32]);L([.06,.55],[.24,.53],[.3,.62],[.56,.62],[.64,.53],[.8,.56]);for(let i=0;i<9;i++)L([.355+i*.02,.25+i*.004],[.36+i*.02,.39])
 for(const [x,y,w] of [[.03,.2,.17],[.09,.31,.12],[.08,.58,.14],[.28,.64,.18],[.5,.64,.17],[.62,.2,.16],[.67,.29,.12],[.63,.44,.12]]){c.strokeRect(x*W,y*H,w*W,H*.045);lines(c,(x+.005)*W,(y+.012)*H,(w-.01)*W,2,H*.015,H*.005)}
 text(c,'BIMを活用した生産性の向上',W*.03,H*.72,H*.022,{w:600});for(let i=0;i<8;i++){const x=.03+i*.097;c.fillStyle=['#d6ead2','#dbe3a5','#b9c5dd','#a9a0c5','#a6bdd8','#9f93bf','#bfd6c4','#bfc6cf'][i];c.beginPath();c.moveTo((x+.02)*W,.77*H);c.lineTo((x+.055)*W,.75*H);c.lineTo((x+.085)*W,.785*H);c.lineTo((x+.05)*W,.81*H);c.fill();c.strokeRect((x+.022)*W,.755*H,.055*W,.04*H);text(c,'0'+(i+1),x*W,.8*H,.017*H)}
 for(let i=0;i<8;i++){c.fillStyle=['#4c4f55','#3e6d86','#77868a','#28465e','#8fc23c','#8f8f6a','#8a8074','#a89f8c'][i];c.fillRect((.03+i*.097)*W,.87*H,.082*W,.075*H)}
 lines(c,.83*W,.18*H,.13*W,3,H*.016,H*.006);for(let i=0;i<10;i++){c.fillStyle=['#5c7ea0','#8e9ca4','#717a7c','#98a0a0','#8d8a81','#767d7b','#a8a496','#6f7573','#4c87a4','#7c6b5b'][i];c.fillRect((.835+(i%2)*.068)*W,(.24+Math.floor(i/2)*.105)*H,.055*W,.075*H)}
}
function credits(c,W,H){
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#b8bab9');g.addColorStop(.5,'#d3d4d2');g.addColorStop(1,'#a7a9a8');c.fillStyle=g;c.fillRect(0,0,W,H)
 diamonds(c,W*.41,H*.075,H*.03);text(c,'三菱未来館',W*.44,H*.09,H*.045);text(c,'いのち輝く地球を未来に繋ぐ',W*.5,H*.135,H*.024,{a:'center'});text(c,'〜Keeping the World Vibrant〜',W*.5,H*.17,H*.02,{a:'center'})
 for(const [x,y,w,n] of [[.33,.22,.34,1],[.12,.28,.3,6],[.46,.28,.2,3],[.72,.28,.2,3],[.12,.5,.3,7],[.46,.46,.2,3],[.72,.46,.2,2],[.3,.72,.4,1],[.16,.78,.16,4],[.42,.78,.18,5],[.68,.78,.18,5]])lines(c,x*W,y*H,w*W,n,H*.022,H*.007,.7,'#55575a')
 diamonds(c,W*.36,H*.695,H*.016,'#444');text(c,'JOURNEY TO LIFE　〜いのちの始まり、いのちの未来〜',W*.385,H*.703,H*.02)
}
function exitBoard(c,W,H){
 c.fillStyle='#fbfaf7';c.fillRect(0,0,W,H);c.fillStyle='#b3202c';c.fillRect(0,0,W,H*.13);text(c,'Exit  출구',W*.5,H*.095,H*.05,{w:600,c:'#fff',a:'center'});c.fillStyle='#fbfaf7';c.fillRect(W*.1,0,W*.11,H*.045);c.fillRect(W*.79,0,W*.11,H*.045)
 title(c,W*.5,H*.225,H*.052,'#141414',false);guide(c,W*.145,H*.27,H*.07,'vivi',.2);guide(c,W*.855,H*.27,H*.07,'nana',.2);const o={a:'center',c:'#a21d2d',w:700,m:W*.92}
 text(c,'すべてのプログラムが終了しました！',W/2,H*.425,H*.029,o);text(c,'ご来館ありがとうございました。',W/2,H*.46,H*.029,o);text(c,'大阪・関西万博をどうぞご堪能ください！',W/2,H*.495,H*.029,o)
 text(c,'All programs are finished!',W/2,H*.535,H*.023,o);text(c,'Thank you very much for visiting our pavilion.',W/2,H*.563,H*.023,o);text(c,'Enjoy the Expo 2025 Osaka, Kansai, Japan!',W/2,H*.591,H*.023,o);lines(c,W*.18,H*.62,W*.64,5,H*.026,H*.011,.8,'#a21d2d')
 c.fillStyle='#17223a';c.fillRect(0,H*.77,W,H*.23);c.fillStyle='#fff';c.fillRect(W*.03,H*.8,W*.94,H*.085);c.fillStyle='#0b1020';c.fillRect(W*.05,H*.805,W*.4,H*.075);code(c,W*.52,H*.808,H*.068);code(c,W*.75,H*.808,H*.068);diamonds(c,W*.34,H*.95,H*.018,'#fff');text(c,'三菱未来館',W*.46,H*.958,H*.03,{c:'#fff'})
}
function street(c,W,H){
 c.fillStyle='#f4f4f1';c.fillRect(0,0,W,H);c.strokeStyle='#2c2d30';c.lineWidth=W*.022;c.strokeRect(W*.011,W*.011,W*.978,H-W*.022)
 text(c,'MITSUBISHI PAVILION',W/2,H*.23,H*.075,{w:500,a:'center'});text(c,'三菱未来館',W/2,H*.39,H*.15,{w:500,a:'center'});title(c,W*.5,H*.66,H*.13,'#1a1b1d')
}
function banner(c,W,H){space(c,W,H,'#0a1730','#1a2333');stars(c,W,H,300,5);globe(c,W*.5,H*.24,H*.15);title(c,W*.5,H*.56,H*.17,'#f4f6f7',false);guide(c,W*.18,H*.47,H*.23,'vivi',.9);guide(c,W*.82,H*.47,H*.23,'nana',.9);text(c,'ビビ',W*.09,H*.77,H*.045,{c:'#fff',a:'center'});text(c,'ViVi',W*.09,H*.83,H*.04,{c:'#fff',a:'center'});text(c,'ナナ',W*.91,H*.77,H*.045,{c:'#fff',a:'center'});text(c,'NaNa',W*.91,H*.83,H*.04,{c:'#fff',a:'center'})}
function duo(c,W,H){
 space(c,W,H,'#1a1c20','#0c0d10');for(const [t,y] of [['“ナナ”と“ビビ”がいのちをめぐる壮大なツアーをナビゲート',.13],['息がぴったり合った楽しい掛け合いは大きな見所のひとつ！',.21]])text(c,t,W/2,H*y,H*.055,{w:700,c:'#e6ea2f',a:'center',m:W*.94})
 globe(c,W*.5,H*.6,H*.27);title(c,W*.5,H*.52,H*.13,'#fff',false);guide(c,W*.17,H*.6,H*.22,'vivi');guide(c,W*.83,H*.6,H*.22,'nana')
}
function cutout(kind){return (c,W,H)=>{c.clearRect(0,0,W,H);c.save();c.shadowColor='#fff';c.shadowBlur=W*.03;for(let i=0;i<3;i++)guide(c,W*.5,H*.485,H*.475,kind,1);c.restore();guide(c,W*.5,H*.485,H*.475,kind,1);c.fillStyle='#fff';c.fillRect(W*.2,H*.93,W*.6,H*.07);diamonds(c,W*.35,H*.968,H*.014);text(c,'三菱未来館',W*.41,H*.977,H*.026)}}
function boarding(c,W,H){c.clearRect(0,0,W,H);c.strokeStyle='#e9edf0';c.lineWidth=H*.022;for(let i=0;i<3;i++){const x=W*(.12+i*.12),y=H*(.6-i*.2);c.beginPath();c.moveTo(x,y);c.lineTo(x+W*.24,y);c.lineTo(x+W*.24,y+H*.26);c.stroke()}text(c,'BOARDING',W*.5,H*.93,H*.16,{w:500,c:'#e9edf0',a:'center'})}
// 額の三点。乗り物の外観は公式のキービジュアルと、無彩色の展示写真の構図。
function craft(kind){return (c,W,H)=>{
 space(c,W,H,'#3a3330','#6d625c');c.save();c.translate(W*.5,H*.5)
 const g=c.createLinearGradient(-W*.2,-H*.2,W*.2,H*.3);g.addColorStop(0,'#f0ece6');g.addColorStop(.55,'#8f8882');g.addColorStop(1,'#d8d3cd');c.fillStyle=g
 if(kind===0){c.rotate(.5);for(const i of [-1,1])for(let j=0;j<3;j++){c.beginPath();c.moveTo(0,-H*.12);c.bezierCurveTo(i*W*(.1+.08*j),-H*(.25-.05*j),i*W*(.24+.05*j),H*(.0+.07*j),i*W*(.2+.03*j),H*(.18+.05*j));c.bezierCurveTo(i*W*.12,H*(.1+.04*j),i*W*.05,H*.1,0,H*.06);c.fill()}}
 else if(kind===1){c.beginPath();c.moveTo(0,-H*.34);c.bezierCurveTo(W*.14,-H*.22,W*.05,-H*.05,W*.15,H*.06);c.bezierCurveTo(W*.1,H*.2,W*.03,H*.12,W*.03,H*.36);c.lineTo(-W*.03,H*.36);c.bezierCurveTo(-W*.03,H*.14,-W*.12,H*.24,-W*.15,H*.08);c.bezierCurveTo(-W*.04,-H*.04,-W*.13,-H*.2,0,-H*.34);c.fill()}
 else{c.strokeStyle=g;for(const i of [-1,1])for(let j=0;j<4;j++){c.lineWidth=W*(.05-.008*j);c.beginPath();c.moveTo(i*W*(.05+.1*j),-H*.46);c.bezierCurveTo(i*W*(.02+.1*j),-H*.1,i*W*(.12+.1*j),H*.0,i*W*(.4),H*(.05+.07*j));c.stroke()}c.beginPath();c.ellipse(0,H*.22,W*.16,H*.035,0,0,7);c.fill()}
 c.restore()
}}
function watch(c,W,H){c.fillStyle='#e8e9e7';c.fillRect(0,0,W,H);text(c,'Watch your step',W/2,H*.8,H*.15,{w:600,a:'center',m:W*.92});c.strokeStyle='#222';c.lineWidth=H*.03;c.beginPath();c.arc(W*.5,H*.14,H*.05,0,7);c.stroke();c.beginPath();c.moveTo(W*.5,H*.2);c.lineTo(W*.47,H*.36);c.lineTo(W*.53,H*.48);c.moveTo(W*.47,H*.36);c.lineTo(W*.42,H*.5);c.stroke()}
// 面の左上・右上・左下。[u,y,v]
const plate=(o,right,w,h,y)=>{const d=[right[0]*w/2,right[1]*w/2];return {corners:[[o[0]-d[0],y+h/2,o[1]-d[1]],[o[0]+d[0],y+h/2,o[1]+d[1]],[o[0]-d[0],y-h/2,o[1]-d[1]]],w,h}}
export function sheet(mobile){
 const list=[],add=(p,density,draw,glow=0,cut=false)=>list.push({...p,density:density*(mobile?.5:1),draw,glow,cut})
 // 通路の掲示。北壁を向くと左が +u。
 const north=(u,w,h,y,d=.052)=>plate([u,-6.6-d],[-1,0],w,h,y)
 add(north(30.5,.94,.61,F1+1.42),1000,intro)
 cards.forEach((d,i)=>add(north(29.62-.4*(i%15),.3,.3,F1+1.42+(i<15?.195:-.195),.054),1260,(c,W,H)=>card(c,W,H,d)))
 // 前室。六角の部屋の裏は北西を向く。
 const e=[-.8808,.4735],bw=(s,w,h,y,d=.04)=>plate([22.75+e[0]*s-e[1]*d,-6.5+e[1]*s+e[0]*d],e,w,h,y)
 add(bw(1.55,.78,1.1,F1+1.55),640,poster);add(bw(3.25,2.1,.95,F1+1.55),680,astro);add(bw(5.35,1.36,.77,F1+1.62,.115),560,earth,1.15);add(bw(5.35,.72,.44,F1+.86,.06),560,duo)
 add(plate([15.68,-3.11],[-1,0],1.25,.88,F1+1.55),700,building);add(plate([14.32,-3.11],[-1,0],1.12,.8,F1+1.55),640,credits)
 // プレショー。正面の映像と右奥の章
 add(plate([29.74,0],[0,1],5.2,1.88,F1+1.8),mobile?380:300,display,1.05)
 const q=along(1.75,-.1);add(plate(q,slant.d,1.12,1,F1+1.72),620,emblem,1.25,true)
 // 搭乗口前の通路。南壁を向くと左が +u。内観、機体、縦長の機体の順は公開映像。
 for(const [i,u] of [[2,27.9],[0,29.6],[1,31.1]])add(plate([u,6.35],[-1,0],.86,.86,F1+1.55),380,craft(i),.14)
 // 搭乗を示す矢印。上り口の正面から見て左の濃紺の壁。
 add(plate([31.695,3.52],[0,-1],1.05,.62,F1+1.5),420,boarding,.62,true)
 add(plate([26.5,5.99],[-.98,-.2],.62,1.15,F1+.6),500,cutout('vivi'),.3,true);add(plate([25.8,6.06],[-.98,-.2],.62,1.15,F1+.6),500,cutout('nana'),.3,true)
 // 沈んだ座席の先、退場口、入口前の案内
 add(plate([13.42,2.35],[0,1],.62,1.62,F1+.86),500,exitBoard)
 const [su,sv]=local(entry.x0-1,entry.top-.72),[r0,r1]=local(entry.x0-2,entry.top-.72);add(plate([su,sv],[r0-su,r1-sv],1,.76,.82+entry.level),640,street)
 {const w=6.1,h=3.35;list.push({grid:(s,t)=>{const p=bankPoint(2.38+.31*s,.80-.62*t);return [p[0]+.03,p[1]+.05,p[2]-.03]},w,h,density:mobile?90:170,draw:banner,glow:0})}
 for(const [f,x] of [[1,1],[-1,-1]])add(plate([33.675+x*4.98,f*5.99],[0,-f],.36,.42,F2+1.72),420,watch,.08)
 return list
}
export function pack(list,width){
 const order=[...list].sort((a,b)=>b.h*b.density-a.h*a.density),rows=[];let end=0
 for(const p of order){
  p.W=Math.round(p.w*p.density);p.H=Math.round(p.h*p.density);if(p.W+6>width)throw Error('印字の幅が大きすぎます')
  let slot=null
  for(const r of rows)for(const q of r.stacks)if(!slot&&q.w>=p.W+6&&r.h-q.h>=p.H+6)slot={x:q.x,y:r.y+q.h,use:()=>{q.h+=p.H+6}}
  if(!slot){let r=rows.find(r=>r.x+p.W+6<=width&&r.h>=p.H+6);if(!r){r={y:end,x:0,h:p.H+6,stacks:[]};rows.push(r);end+=r.h}
   const q={x:r.x,w:p.W+6,h:0};r.stacks.push(q);r.x+=q.w;slot={x:q.x,y:r.y,use:()=>{q.h=p.H+6}}}
  p.x=slot.x+3;p.y=slot.y+3;slot.use()
 }
 return end
}
export function surfaces(list,width,height){
 const P=[],U=[],C=[],I=[]
 for(const p of list){
  const nx=p.grid?10:1,ny=p.grid?6:1,base=P.length/3
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const s=i/nx,t=j/ny,q=p.grid?p.grid(s,t):p.corners[0].map((v,k)=>v+(p.corners[1][k]-v)*s+(p.corners[2][k]-v)*t)
   const [x,z]=world(q[0],q[2]);P.push(x,q[1],z);U.push((p.x+s*p.W)/width,1-(p.y+t*p.H)/height);C.push(p.glow,p.cut?1:0,p.grid||q[1]<1.8&&q[0]<13?1:0)
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=base+j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
 }
 return {P,U,C,I}
}
export {cards}
