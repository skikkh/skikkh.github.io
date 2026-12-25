// 隣棟の1階。京都物産出品協会の「おこしやす 京の小路」（W43-D106）と、窓から見えるつくもうどんEXPRESSの客席の東の端。
// 店先・什器の並び・布の色と文言は、協会の発表資料（2025年4月11日）と来場記の写真による。寸法は写真の並びからの推定。
import {F1,kyo} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
import {goods} from './market-west-visit-panaf.js'
import {shelf} from './market-west-visit-shops.js'
import {rnd,box,round,oval,path,text,lines,dish} from './market-west-visit-prints.js'
const y=v=>F1+v,BLACK=0x1d1e20,TOP=5.2,EAST=38.2,WEST=33.3,FRONT=kyo.front,W=1.72
const BRUSH='"HGGyoshotai","YuKyokasho Yoko","YuKyokasho","Klee","Hiragino Mincho ProN","Yu Mincho",serif'
const tate=(g,s,x,v,size,c,step=1.06,w=700,font=BRUSH)=>[...s].forEach((q,i)=>text(g,q,x,v+i*size*step,size,c,{w,font}))
// 墨絵の町並み。遠い山、瓦屋根、木立、塔、橋を奥から手前へ重ねて密に描く。
const mix=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
function ink(g,x,v,w,h,seed,dense=1){
  for(let k=0;k<3;k++){let d='',e='';for(let i=0;i<=40;i++){const a=x+w*i/40,b=v+h*(.30+.09*k)-h*(.17-.03*k)*mix(i,seed+k*3)*(.55+.45*Math.sin(i*.5+k*2));d+=(i?'L':'M')+a.toFixed(1)+' '+b.toFixed(1);if(i%2)e+=`M${a} ${b}l${-w/170} ${h*.05}M${a+w/120} ${b+2}l${-w/200} ${h*.06}`}path(g,d,'#7d8288',1.3);path(g,e,'#9a9ea3',.8)}
  const n=Math.round(w/3.4*dense),list=Array.from({length:n},(_,i)=>[mix(i,seed+1),mix(i,seed+2),mix(i,seed+4),i]).sort((a,b)=>a[1]-b[1])
  for(const [r,q,z,i] of list){
    const a=x+w*mix(i,seed+7),e=v+h*(.38+.6*q),s=(8+9*z)*(.5+.65*q)*h/300*1.3
    if(r<.52){const roof=`M${a-s} ${e}l${s*.4} ${-s*.55}h${s*1.2}l${s*.4} ${s*.55}z`;path(g,`M${a-s*.8} ${e}h${s*1.6}v${s*.62}h${-s*1.6}z`,'#fdfdfc');path(g,roof,z>.55?'#3b3e44':'#e9eaea');let d=roof+`M${a-s*.8} ${e}v${s*.6}h${s*1.6}v${-s*.6}`;for(let j=1;j<5;j++)d+=`M${a-s*.8+j*s*.32} ${e+s*.08}v${s*.5}`;path(g,d,'#24272c',.95)}
    else if(r<.88){let d='';for(let j=0;j<9;j++)d+=`M${a+(mix(i,j+20)-.5)*s*1.7} ${e-mix(i,j+40)*s*1.5}q${s*.22} ${-s*.34} ${s*.46} 0`;path(g,d+`M${a} ${e+s*.4}v${-s*.9}`,'#33363b',1.05)}
    else if(r<.95){let d=`M${a} ${e}v${-s*2.7}`;for(let j=0;j<4;j++)d+=`M${a-s*(.8-.13*j)} ${e-j*s*.58}h${s*(1.6-.26*j)}M${a-s*.4} ${e-j*s*.58}v${-s*.3}M${a+s*.4} ${e-j*s*.58}v${-s*.3}`;path(g,d,'#1f2227',1.5)}
    else path(g,`M${a-s*1.3} ${e}q${s*1.3} ${-s*.9} ${s*2.6} 0M${a-s*1.3} ${e+s*.25}q${s*1.3} ${-s*.9} ${s*2.6} 0M${a-s*.6} ${e-s*.25}v${s*.3}M${a} ${e-s*.42}v${s*.3}M${a+s*.6} ${e-s*.25}v${s*.3}`,'#24272c',1.1)
  }
}
// 協会の印。赤と灰の帯を組んだ形。
function mark(g,x,v,r){for(const [d,c] of [[-1,'#d3203a'],[1,'#9a9da2']])for(let i=-1;i<2;i++){g.save();g.translate(x+i*r*.62,v);g.rotate(d*.72);round(g,-r*.17,-r*.95,r*.34,r*1.9,r*.12,c);g.restore()}}
export function kyotoPrints(p){
  const s=p.sheet,A={}
  A.banner=[0,1].map(k=>s(900,300,(g,w,h)=>{box(g,0,0,w,h,'#fbfbfa');ink(g,k?20:150,34,w-(k?40:170),h-44,k*5+3,1.1);if(!k){tate(g,'京都',86,70,36,'#1f2226');tate(g,'名店会',48,104,34,'#1f2226')}}))
  A.lantern=s(120,96,(g,w,h)=>{for(const x of [30,60,90])oval(g,x,48,17,17,'#fff');for(const x of [30,60,90])path(g,`M${x-17} 48a17 17 0 1 0 34 0a17 17 0 1 0 -34 0`,'#c4161c',2.4)})
  A.pict=[s(100,100,(g,w,h)=>{round(g,2,2,96,96,16,'#f3f3f1');round(g,10,10,80,80,10,'#26272c');round(g,15,15,70,70,7,'#f3f3f1');box(g,26,26,48,48,'#26272c');box(g,30,30,18,18,'#f3f3f1');box(g,52,30,18,18,'#f3f3f1');box(g,30,52,18,18,'#f3f3f1');oval(g,61,58,5,5,'#f3f3f1');box(g,59,60,4,12,'#f3f3f1')}),
    s(100,120,(g,w,h)=>{box(g,0,0,w,h,'#f3f3f1');for(const [x,d] of [[30,0],[70,1]]){oval(g,x,24,8,8,'#26272c');path(g,d?`M${x-9} 36h18l9 40h-9v32h-18v-32h-9z`:`M${x-14} 36h28v38h-6v34h-16v-34h-6z`,'#26272c')}box(g,49,14,2,92,'#26272c')})]
  A.hang=s(200,640,(g,w,h)=>{box(g,0,0,w,h,'#fbfbfa');ink(g,6,8,w-12,170,2,1.6);ink(g,6,440,w-12,190,9,1.8);tate(g,'京の源流',w/2,226,58,'#17191c',.95)})
  A.tsuku=s(96,520,(g,w,h)=>{box(g,0,0,w,h,'#c9242c');oval(g,w/2,50,34,34,'#fff');oval(g,w/2,50,27,27,'#c9242c');path(g,`M22 60l26 -30l26 30z`,'#fff');tate(g,'つくもうどん',w/2,126,58,'#fff',1.16,900,'"Hiragino Sans",sans-serif')})
  A.menu=s(380,540,(g,w,h)=>{box(g,0,0,w,h,'#fbf7ee');[...'つくもうどん'].forEach((c,i)=>{box(g,14+i*59,14,56,62,'#c9242c');text(g,c,42+i*59,46,46,'#fff',{w:900})})
    for(let i=0;i<8;i++){const x=52+(i%4)*92,v=130+Math.floor(i/4)*104;dish(g,x,v,38,['#d9a04a','#e9d9a8','#b8702f','#dfe6ea'][i%4],i*3+1,'#2b3240');lines(g,x-34,v+42,66,2,8,'#6a625a')}box(g,14,326,w-28,3,'#c9242c');text(g,'いなりセット +350円',w/2,356,30,'#c9242c',{w:900,max:w-40});for(let i=0;i<2;i++){lines(g,22+i*178,392,150,13,10,'#8a8178')}})
  A.kimono=s(330,428,(g,w,h)=>{const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#eec23a');G.addColorStop(.6,'#e8ab25');G.addColorStop(1,'#d98a22');g.fillStyle=G;g.fillRect(0,0,w,h);for(let i=0;i<150;i++)oval(g,rnd(i)*w,rnd(i*3)*h,8+18*rnd(i*5),6+12*rnd(i*7),['#f6d95a55','#d9791f44','#fbe88a55'][i%3],i)
    path(g,'M118 118q-22 -62 30 -78q58 -8 60 40q0 26 -16 42z','#1f1d22');oval(g,152,98,29,36,'#f6efe4');path(g,'M120 84q30 -34 66 -4l-4 -30h-54z','#1f1d22');for(const [x,v] of [[118,66],[196,64],[204,80]])oval(g,x,v,7,5,'#d3382f');path(g,'M138 128h30l4 26h-38z','#f1e8dc')
    path(g,'M66 424C54 330 40 268 62 210C78 172 112 150 134 146L154 186L176 146C206 152 242 180 254 224C268 286 258 352 262 424Z','#2b479b');path(g,'M134 146l20 40l22 -40l10 6l-30 74l-32 -72z','#e9e4ef');for(let i=0;i<64;i++){const x=64+rnd(i*3)*190,v=190+rnd(i*7)*226;oval(g,x,v,5,4,i%4?'#dfe6f6':'#e9c1cf');oval(g,x,v,1.6,1.6,'#d9a441')}
    path(g,'M104 262h112v44h-112z','#c23a2e');path(g,'M70 246q42 52 88 44q58 10 90 -36l8 30q-44 52 -98 40q-52 8 -92 -44z','#35539f');oval(g,158,266,34,32,'#dd5a2c');oval(g,150,256,12,9,'#f0884a');path(g,'M120 300q40 26 78 0l8 34q-46 20 -92 0z','#f0a33a')})
  A.roundel=s(300,300,(g,w,h)=>{oval(g,150,150,148,148,'#c79a62');oval(g,150,150,138,138,'#1b1c1f');oval(g,150,150,96,96,'#c79a62');oval(g,150,150,90,90,'#1b1c1f');path(g,'M72 186L132 92l18 14l20 -16l58 96z','#c79a62');for(let i=0;i<4;i++)path(g,`M84 ${196+i*9}q18 -9 34 0t34 0t34 0t30 0`,'#c79a62',3);const f=(q,b,d)=>[...q].forEach((c,i)=>{g.save();g.translate(150,150);g.rotate(b+i*d);g.translate(0,-117);text(g,c,0,0,24,'#c79a62');g.restore()});f('TSUKUMO UDON',-1.02,.185);g.save();g.translate(300,300);g.rotate(Math.PI);f('JAPANESE SOUL FOOD',-1.35,.16);g.restore()})
  A.garden=s(210,300,(g,w,h)=>{box(g,0,0,w,h,'#2f5a2c');for(let i=0;i<240;i++)oval(g,rnd(i)*w,rnd(i*3)*h*.72,5+12*rnd(i*5),3+7*rnd(i*7),['#4f8a3a','#7fb04a','#24471f','#a9cf62','#3a6b30'][i%5],i);path(g,`M0 ${h}V210q60 -34 112 -6t98 -10V${h}Z`,'#5a5f4a');oval(g,112,238,44,20,'#8d8f80');oval(g,112,234,30,12,'#3f5a4a');tate(g,'京都',164,52,30,'#fff');text(g,'KYOTO JAPAN',w/2,h-14,15,'#fff')})
  A.maple=s(210,300,(g,w,h)=>{box(g,0,0,w,h,'#c8d3dc');for(let i=0;i<260;i++)oval(g,rnd(i)*w,rnd(i*3)*h*.8,5+11*rnd(i*5),4+7*rnd(i*7),['#c8452a','#e0802f','#9a2f26','#dfa83c','#8f5a3a'][i%5],i);path(g,`M20 210l60 -40h70l44 40zM34 210h146v44h-146z`,'#4a3f3a');box(g,0,254,w,46,'#7f8478')})
  A.tenugui=[s(96,300,(g,w,h)=>{box(g,0,0,w,h,'#16171b');path(g,'M44 96Q8 70 14 18Q24 58 46 74L48 78L50 74Q72 58 82 18Q88 70 52 96Z','#e0ae3f');oval(g,48,92,9,9,'#f0ca5a');path(g,'M20 128q0 -34 28 -36q28 2 28 36z','#8d2a26');path(g,'M12 128h72l6 14h-84z','#c5532d');for(let i=0;i<5;i++)box(g,20,134+i*13,56,8,i%2?'#d9a441':'#c5532d');path(g,'M18 204l30 26l30 -26v46h-60z','#a8342b')}),
    s(96,300,(g,w,h)=>{box(g,0,0,w,h,'#f0e2c8');for(let i=0;i<4;i++){path(g,`M0 ${50+i*70}q48 -34 96 0`,'#c23a2e',7);for(let j=0;j<9;j++)oval(g,rnd(i*9+j)*w,18+i*70+rnd(j*3)*22,6,5,'#e98fa6');path(g,`M${30+i*9} ${66+i*70}l8 26h-16z`,['#2f6f6a','#35539f','#c23a2e','#7a5aa0'][i])}})]
  A.tv=s(620,350,(g,w,h)=>{const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#8fd3f4');G.addColorStop(1,'#5ab4e6');g.fillStyle=G;g.fillRect(0,0,w,h);for(let i=0;i<6;i++){const a=i*Math.PI/3;oval(g,214+Math.cos(a)*18,176+Math.sin(a)*18,11,11,'#1f4f9a')}oval(g,214,176,9,9,'#8fd3f4');text(g,'KYOTO',352,178,52,'#1f4f9a',{w:500})})
  A.cloth=s(1040,230,(g,w,h)=>{box(g,0,0,w,h,'#f8f8f6');for(const x of [346,694])box(g,x,0,3,h,'#cfd0d0');ink(g,90,64,w-110,158,6,1.5);tate(g,'京都',152,40,26,'#1f2226');tate(g,'名店会',124,78,25,'#1f2226')})
  A.sign=['京','都'].map(c=>s(100,100,(g,w,h)=>{box(g,0,0,w,h,'#fbfbf9');g.strokeStyle='#d6d6d2';g.lineWidth=3;g.strokeRect(2,2,96,96);text(g,c,50,52,76,'#17181b',{w:900,font:'"Hiragino Mincho ProN","Yu Mincho",serif'})}))
  A.miyage=['土','産'].map(c=>s(76,96,(g,w,h)=>{box(g,0,0,w,h,'#fbfbf9');text(g,c,38,50,58,'#17181b',{font:BRUSH})}))
  const cloth=(c,draw,w=510)=>s(w,192,(g,q,h)=>{box(g,0,0,q,h,c);for(let i=0;i<9;i++)box(g,q*rnd(i*5+3),0,2+6*rnd(i),h,'#00000014');draw(g,q,h)})
  A.yuko=cloth('#f3a9b2',(g,w,h)=>{text(g,'生八ッ橋',w/2+10,30,34,'#1d1b1e');text(g,'夕子',w/2+14,96,82,'#d3252b',{w:900,font:'"Hiragino Mincho ProN",serif'});text(g,'ゆうこ',w/2+10,152,20,'#d3252b');oval(g,92,92,84,60,'#fbe9ea');path(g,'M24 92L126 44L132 76Z','#7f9440');path(g,'M58 122L156 84L158 112Z','#d98a4a');oval(g,436,52,26,17,'#1f1d22');path(g,'M396 118q-20 -58 38 -62q62 2 44 62l-10 14h-62z','#1f1d22');path(g,'M409 98q26 -26 54 0q2 44 -27 46q-29 -2 -27 -46z','#f8e8dc');oval(g,470,68,9,7,'#e0582f');oval(g,462,60,6,5,'#f0c24a');path(g,'M388 192q4 -40 48 -44q46 4 52 44z','#e9e3ea');path(g,'M424 148l12 18l13 -18z','#d3252b');text(g,'水上 勉「五番町夕霧楼」の主人公',w/2-20,178,14,'#1d1b1e')})
  A.yuba=cloth('#4a201c',(g,w,h)=>{for(const x of [128,255,382])box(g,x,0,3,h,'#2f1210');tate(g,'湯葉弥',192,42,46,'#f3ece2',1.08);tate(g,'京ゆば',322,60,24,'#f3ece2',1.2)})
  A.omen=cloth('#26221f',(g,w,h)=>{for(let i=0;i<5;i++)dish(g,50+(i%3)*84,56+Math.floor(i/3)*80,34,['#e9e2d0','#7f8f4a','#b87a3f'][i%3],i*4,'#38302b');box(g,w*.56,0,w*.44,h,'#f6f4ef');tate(g,'おめん',w*.80,44,48,'#1c1b1d',1.1);oval(g,w*.67,96,17,17,'#1c1b1d')})
  A.eiraku=cloth('#1d2c5c',(g,w,h)=>{oval(g,w*.52,86,34,34,'#eef0f4');oval(g,w*.52,86,28,28,'#1d2c5c');for(const [c,x,v] of [['永',-13,-13],['楽',13,-13],['通',-13,13],['寳',13,13]])text(g,c,w*.52+x,86+v,20,'#eef0f4');tate(g,'永楽屋',w*.52,136,18,'#eef0f4',1);tate(g,'日本最古の綿布商',w*.7,34,15,'#eef0f4',1.1);text(g,'EIRAKUYA since 1615',w*.84,20,11,'#eef0f4');text(g,'410',w*.93,38,22,'#eef0f4',{w:900})})
  A.kou=cloth('#b98a2c',(g,w,h)=>{for(const x of [w/3,w*2/3])box(g,x,0,3,h,'#94691d');text(g,'香',w/2,98,100,'#fbf7ec',{font:BRUSH});tate(g,'香木・薫香・匂香',w*.84,34,16,'#fbf7ec',1.12);tate(g,'山田松',w*.16,116,20,'#fbf7ec',1.1)},360)
  A.nishiri=cloth('#b58a2e',(g,w,h)=>{for(const [x,v,k] of [[56,48,0],[120,142,1],[330,44,2],[452,54,1],[452,146,0],[352,150,2],[60,150,2]]){oval(g,x,v,14,18,k?'#f3efe2':'#e9e4d8');for(let i=-2;i<3;i++)path(g,`M${x} ${v-14}q${i*7} -14 ${i*10} -22`,k===2?'#9aa05a':'#6f7a4a',3);if(k===1)path(g,`M${x-9} ${v+12}l9 26l9 -26z`,'#f3efe2')}round(g,196,58,92,74,8,'#b58a2e');g.strokeStyle='#3a2a14';g.lineWidth=3;g.strokeRect(198,60,88,70);text(g,'西利',242,102,34,'#3a2a14',{font:BRUSH});text(g,'おいしく、やさしく。',242,46,12,'#3a2a14')})
  A.eikun=cloth('#1b2a66',(g,w,h)=>{tate(g,'英勲',128,56,76,'#f2d21f',1,900);tate(g,'清酒',196,44,20,'#f2efe2');tate(g,'京都 伏見',58,40,19,'#f2efe2',1.02);tate(g,'英勲',420,104,84,'#f2d21f',1,900);tate(g,'京都 伏見',326,36,24,'#f2d21f',1.02)})
  A.kyoyuba=s(330,176,(g,w,h)=>{box(g,0,0,w,h,'#fbfaf6');path(g,'M60 90q-14 44 36 52q70 6 96 -36q14 -42 -40 -56q-66 -8 -92 40zM182 50q6 -26 22 -30','#1b1b1d',4);tate(g,'京ゆば',280,44,34,'#1b1b1d',1.1);box(g,22,136,14,16,'#c23a2e')})
  A.torimatsu=s(510,130,(g,w,h)=>{for(let i=0;i<7;i++){box(g,6+i*72,8,64,92,'#fdfdfb');box(g,6+i*72,8,64,5,'#dcdcd8')}[...'ばらずし'].forEach((c,i)=>text(g,c,110+i*72,54,46,'#1a1a1c',{font:BRUSH}));tate(g,'とり松',470,26,19,'#1a1a1c')})
  A.izutsu=s(400,122,(g,w,h)=>{box(g,0,0,w,h,'#1b1a1a');box(g,6,6,w-12,h-12,'#e9d9b4');text(g,'Since 1805',86,24,17,'#2a221a',{w:500});path(g,'M34 46h9v36h-9zM52 46h9v36h-9zM28 52h40v9h-40zM28 68h40v9h-40z','#c9242c');text(g,'井筒八ッ橋本舗',214,64,38,'#1b1a1a',{max:280,w:900});text(g,'IZUTSU YATSUHASHI HONPO',w/2,102,20,'#1b1a1a',{max:350})})
  A.yubaya=s(350,116,(g,w,h)=>{box(g,0,0,w,h,'#bfe0a9');for(let i=0;i<40;i++)oval(g,rnd(i)*110,rnd(i*3)*h,12,5,'#3f8f3f88',i);text(g,'創業天明元年',214,20,13,'#1d2a1a');text(g,'京ゆば',150,66,24,'#1d2a1a',{font:BRUSH});text(g,'湯葉弥',258,66,48,'#1d2a1a',{font:BRUSH})})
  A.name=s(360,110,(g,w,h)=>{mark(g,54,54,40);text(g,"Kyoto's Crafts & Foods",228,20,15,'#8d9096',{w:900});text(g,'おこしやす 京の小路',228,56,28,'#25262b',{max:250});text(g,'Okoshiyasu Kyonokomichi',228,92,13,'#25262b',{w:900})})
  A.cross=s(240,92,(g,w,h)=>{box(g,0,0,w,h,'#7fb8dc');for(let i=0;i<40;i++)oval(g,rnd(i)*w,20+26*rnd(i*3),16,11,['#3f7a35','#5c9a48','#2f5f2b'][i%3],i);box(g,0,48,w,h,'#4a4d52');for(let i=0;i<8;i++)path(g,`M${8+i*30} 90l8 -38h12l-2 38z`,'#eceeee');for(const [i,c] of ['#2f6f9a','#e98f3a','#c23a4a'].entries()){path(g,`M${70+i*46} 82l4 -36h12l6 36z`,c);oval(g,80+i*46,40,6,7,'#f3e6da');oval(g,80+i*46,35,7,5,'#1c1a1e')}})
  A.kiosk=s(110,146,(g,w,h)=>{box(g,0,0,w,h,'#1f6fc4');box(g,8,10,w-16,26,'#eaf3fb');for(let i=0;i<6;i++)round(g,10+(i%2)*46,46+Math.floor(i/2)*30,42,24,4,'#eaf3fb');lines(g,14,18,80,2,8,'#1f6fc4')})
  return A
}

// 卓。side が正なら東、負なら西の壁側。前縁は通路に面する。
function stand(b,fx,side,t,cloth,top=cloth,h=.74){
  const s=side>0?EAST+.4:WEST-.4
  b.box(s,t,y(.07),y(h),.8,W,cloth,K.cloth);b.box(s,t,y(h),y(h+.012),.83,W+.03,top,K.cloth)
  for(const a of [-.32,.32])for(const c of [-W/2+.12,W/2-.12])b.cyl(s+a,t+c,F1,y(.08),.035,.035,BLACK,0,0,8,0)
  fx.under(s,F1,t,1.1,W+.3,.4)
}
const front=(p,r,side,t,w,l,h,off=.006)=>side>0?p.hang(r,[EAST,t+w/2],[EAST,t-w/2],y(l),y(h),off):p.hang(r,[WEST,t-w/2],[WEST,t+w/2],y(l),y(h),off)
const at=(side,d)=>side>0?EAST+d:WEST-d
// 卓の上の一列。d は前縁からの距離、base は品物の下端。
const row=(b,side,t,d,base,deep,size,pal,seed,high,w=W)=>{const s=at(side,d),q=side>0?[t+w/2-.04,t-w/2+.04]:[t-w/2+.04,t+w/2-.04];goods(b,[s,q[0]],[s,q[1]],y(base),deep,size,pal,seed,high)}
const cards=(b,side,t,n,base=.755,d=.06)=>{for(let i=0;i<n;i++){const z=t-W/2+.1+(W-.2)*i/(n-1),s=at(side,d),e=at(side,d+.045);b.quad([s,y(base),z-.055],[s,y(base),z+.055],[e,y(base+.075),z+.055],[e,y(base+.075),z-.055],0xfbfbf8)}}
const wallShelf=(b,side,t,pal,seed,o={})=>{const s=side>0?40.13:31.34;shelf(b,side>0?[s,t+W/2+.05]:[s,t-W/2-.05],side>0?[s,t-W/2-.05]:[s,t+W/2+.05],o.levels||[.86,1.22,1.58,1.92],.36,0xf0f0ee,pal,seed,{size:.12,high:.2,top:2.0,base:false,...o})}
const step=(b,side,t,d,l,h,deep,col,k=K.cloth)=>b.box(at(side,d),t,y(l),y(h),deep,W-.08,col,k)
// 風呂敷包み。
function bundle(b,s,t,v,r,col,k=K.cloth,low){
  b.ball(s,y(v)+r*.72,t,r,r*.74,r,col,k,0,12,7);if(low)b.ball(s,y(v)+r*.5,t,r*1.012,r*.44,r*1.012,low,k,0,12,5)
  b.rod([s,y(v)+r*1.2,t],[s,y(v)+r*1.95,t],r*.42,col,k,0,8,r*.14);for(const x of [-1,1])b.rod([s,y(v)+r*1.85,t],[s+x*r*.42,y(v)+r*2.3,t+x*r*.12],r*.12,col,k,0,6,r*.03)
}
function bag(b,s,t,v,w,h,col,r=0){b.box(s,t,y(v),y(v+h),w,w*.42,col,K.cloth,0,r);const c=Math.cos(r),e=Math.sin(r),q=u=>[s+c*u*w*.32,y(v+h)+h*.62*(1-u*u),t+e*u*w*.32];b.line([-1,-.6,-.2,.2,.6,1].map(q),.008,col,K.cloth,0,5)}
const bottle=(b,s,t,v,h,col,cap=0xe9e4d8)=>{b.cyl(s,t,y(v),y(v+h*.62),.038,.038,col,K.gloss,0,9,0);b.cyl(s,t,y(v+h*.62),y(v+h*.8),.038,.014,col,K.gloss,0,9,0);b.cyl(s,t,y(v+h*.8),y(v+h),.014,.014,cap,K.gloss,0,7,1);b.cyl(s,t,y(v+h*.14),y(v+h*.46),.0392,.0392,0xf4f1e6,0,0,9,0)}
function spot(b,s,t,dx,dz){
  b.box(s,t,3.5,3.55,.05,.12,0xeceae5);b.rod([s,3.5,t],[s,3.44,t],.012,0xeceae5,0,0,5);const q=[s+dx*.14,3.36,t+dz*.14];b.rod([s-dx*.03,3.46,t-dz*.03],q,.046,0xf4f3ef,0,0,9);b.ball(q[0],q[1],q[2],.04,.03,.04,0xfff4dc,K.glow,1.35,7,3)
}

export function kyoto(b,p,A,fx,mobile){
  const [[l,f],[r],[,n]]=kyo.room,WALL=0xdbd9d4
  b.poly(kyo.room.map(([a,c])=>[a===l?l-.06:a+.03,c===f?f-.05:c+.03]),F1,0xdcc49a,K.plank,1);b.box(38.15,-4.72,F1,F1+.008,1.9,1.15,0x30333a,K.cloth)
  // 白灰色の壁に、天井の筋からのスポットライトが並ぶ。西の窓際は縦の筋の入った白い衝立。
  b.quad([r,F1,n],[r,F1,f],[r,TOP,f],[r,TOP,n],WALL,K.spot,1.45);b.quad([l,F1,n],[r,F1,n],[r,TOP,n],[l,TOP,n],WALL,K.spot,1.45);b.quad([l,F1,-3.4],[l,F1,n],[l,TOP,n],[l,TOP,-3.4],WALL,K.spot,1.45);b.quad([l,F1,f],[l,F1,-3.4],[l,TOP,-3.4],[l,TOP,f],0xefede8,K.panel,.075)
  b.quad([r,3.0,f+.07],[l,3.0,f+.07],[l,TOP,f+.07],[r,TOP,f+.07],0x8f9092);b.box(r-.12,f+.12,F1,3.0,.24,.2,0xb9bcbe)
  // 現しの天井。デッキ・梁・象牙色の配管・配線棚・空調。
  b.quad([l,TOP,n],[r,TOP,n],[r,TOP,f],[l,TOP,f],0x6b6e70,K.roof);for(let t=-4;t<n;t+=2.9)b.box((l+r)/2,t,4.86,5.1,r-l,.14,0x7f8385,K.metal)
  const PIPE=0xd9d0bd;for(const s of [34.05,34.5])b.rod([s,4.3,f+.2],[s,4.3,n-.1],.115,PIPE,K.gloss,0,12);b.rod([l+.1,4.62,-1.35],[r-.1,4.62,-1.35],.16,PIPE,K.gloss,0,12);b.rod([l+.1,4.6,5.6],[r-.1,4.6,5.6],.13,PIPE,K.gloss,0,12);b.rod([36.7,4.05,-2.2],[36.7,4.05,7.6],.07,PIPE,K.gloss,0,10)
  for(const s of [37.35,38.35])b.box(s,(f+n)/2,4.08,4.16,.03,n-f-.4,0xb9bdbf,K.metal);for(let t=f+.5;t<n-.3;t+=mobile?.6:.3)b.box(37.85,t,4.09,4.115,1,.03,0xb9bdbf,K.metal);b.box(37.85,(f+n)/2,4.12,4.15,.7,n-f-.6,0x3a3532)
  for(const [s,t] of [[33.1,1.4],[36.0,-3.2],[36.4,5.7]]){b.box(s,t,3.86,4.1,.88,.88,0xeceae6,K.gloss);b.box(s,t,3.845,3.862,.6,.6,0xc4c6c6,K.grid,.03);for(const x of [-.4,.4])b.rod([s+x,4.1,t],[s+x,TOP,t],.007,0x9a9d9f,0,0,4)}
  for(const s of [32.6,34.95,36.75,38.9]){b.box(s,(f+n)/2,3.55,3.585,.035,n-f-.5,0xe4e2dd);for(let t=f+.9;t<n-.4;t+=mobile?2.6:1.3)spot(b,s,t,s<34?-1:s>38?1:s<36?.5:-.5,s<34||s>38?0:.8)}
  // 墨絵の横幕と赤い提灯。壁から少し離して吊る。
  const lamp=(s,t,a,c)=>{b.ball(s,y(2.68),t,.145,.17,.145,0xd21a1f,K.glow,.80,14,9);for(const v of [2.50,2.86])b.cyl(s,t,y(v-.018),y(v+.018),.07,.07,BLACK,0,0,12,3);b.rod([s,y(2.87),t],[s,3.56,t],.004,BLACK,0,0,4);p.hang(A.lantern,a,c,y(2.60),y(2.76),.15,.8,.95)}
  const cloth=(i,a,c)=>{p.both(A.banner[i%2],a,c,y(2.42),y(2.92),.004);b.rod([a[0],y(2.93),a[1]],[c[0],y(2.93),c[1]],.008,0xdedcd6,0,0,5);for(const q of [a,c])b.rod([q[0],y(2.93),q[1]],[q[0],3.56,q[1]],.003,0x8d9092,0,0,3)}
  for(let i=0;i<7;i++){const t=8.3-i*1.84,u=-4.6+i*1.84;cloth(i,[39.42,t],[39.42,t-1.5]);cloth(i+1,[32.03,u],[32.03,u+1.5]);if(i<6){lamp(39.42,t-1.67,[39.42,t-1.57],[39.42,t-1.77]);lamp(32.03,u+1.67,[32.03,u+1.57],[32.03,u+1.77])}}
  for(let i=0;i<4;i++){const s=32.35+i*1.84;cloth(i,[s,8.42],[s+1.5,8.42]);if(i<3)lamp(s+1.67,8.42,[s+1.57,8.42],[s+1.77,8.42])}
  // 窓に向けた飾り棚。墨絵の布を掛けた台、三段の棚、上の段に絵。
  b.box(32.74,-5.03,y(.02),y(.74),2.7,.5,0xf4f3f0,K.cloth);p.hang(A.cloth,[31.41,-5.285],[34.07,-5.285],y(.1),y(.73),.004);b.box(32.74,-5.03,y(.0),y(.07),2.74,.54,0xdedcd8)
  // 協会の正面写真。棚を横断する箱の列ではなく、白い背板の前に間を空けて置く。
  b.box(32.74,-4.76,y(.74),y(1.74),2.64,.024,0xeeeae1)
  for(const s of [31.43,32.31,33.17,34.05])b.box(s,-4.945,y(.74),y(1.74),.02,.36,0xe6e3de)
  for(const h of [1.05,1.40,1.74]){
    b.box(32.74,-4.945,y(h-.021),y(h),2.64,.36,0xfffdf7)
    b.box(32.74,-5.105,y(h-.031),y(h-.021),2.6,.024,0xfff6e4,K.glow,1.02)
  }
  // 左の瓶、中央の赤い箱、右の袋。読めない銘柄は付けない。
  for(const s of [31.55,31.65,31.75]){
    b.cyl(s,-5.015,y(1.4),y(1.55),.038,.038,0x412b24,K.gloss,0,8)
    b.cyl(s,-5.015,y(1.55),y(1.605),.037,.018,0x442d26,K.gloss,0,8)
    b.cyl(s,-5.015,y(1.605),y(1.625),.019,.019,0x242324,K.metal,0,8)
    b.cyl(s,-5.015,y(1.43),y(1.496),.039,.039,0xf2e8d6,K.matte,0,8,0)
  }
  for(const [h,list] of [
    [.74,[[31.62,.27,.22,0xefece4],[32.05,.29,.17,0x29272a],[32.49,.25,.09,0xe4cfab],[33.48,.29,.13,0xa8794d],[33.83,.23,.16,0xede9de]]],
    [1.05,[[31.59,.2,.22,0xe2dccc],[31.9,.14,.23,0xb58147],[32.51,.2,.24,0x302528],[32.93,.26,.09,0xdecea3],[33.42,.2,.2,0xa52930],[33.77,.25,.21,0x763656]]],
    [1.40,[[31.99,.24,.22,0xf0ebdb],[32.5,.22,.22,0xca3226],[32.88,.21,.15,0xb52823],[33.35,.22,.13,0xd8c8a4],[33.77,.28,.26,0xeadaca]]]
  ])for(const [s,w,v,col] of list)b.box(s,-5,y(h),y(h+v),w,.146,col,K.pack,[0,0,1,1])
  bag(b,33.0,-5.02,.74,.26,.16,0x3b3a34)
  b.box(32.6,-4.9,y(1.74),y(2.06),.84,.03,BLACK,K.gloss);p.hang(A.cross,[32.2,-4.918],[33.0,-4.918],y(1.76),y(2.04),.004,.5)
  for(const [s,h,c] of [[31.6,.24,0x2a2522],[31.95,.22,0xf1e6e0],[33.18,.3,0xfafaf8],[33.42,.18,0xd98a4a],[33.7,.26,0x8a3a2a],[33.95,.14,0xf1ead8]]){b.box(s,-4.93,y(1.74),y(1.74+h),.2,.02,c);b.box(s,-4.945,y(1.78),y(1.78+h*.4),.12,.006,0xe9dcc0)}
  // 窓の人物画と札。店内側は白い裏面。
  p.hang(A.kimono,[35.08,f+.0],[35.93,f+.0],y(.78),y(1.88),-.03);b.quad([35.93,y(.78),f+.045],[35.08,y(.78),f+.045],[35.08,y(1.88),f+.045],[35.93,y(1.88),f+.045],0xf3f2ee)
  for(let i=0;i<2;i++){p.both(A.sign[i],[35.12+i*.4,f+.045],[35.46+i*.4,f+.045],y(2.46),y(2.82),.006);p.both(A.miyage[i],[35.27+i*.28,f+.045],[35.49+i*.28,f+.045],y(.42),y(.7),.006)}
  p.both(A.name,[36.28,f+.03],[36.84,f+.03],y(1.42),y(1.6),.006)
  // 柱と縦の幕。
  b.box(35.0,-5.12,F1,TOP,.34,.3,0xb4b8bb);b.box(35.15,-2.1,F1,TOP,.36,.36,0xb4b8bb);p.both(A.hang,[34.8,-2.36],[35.38,-2.36],y(1.02),y(2.9),.004);p.both(A.hang,[35.42,-2.28],[35.42,-1.72],y(1.02),y(2.9),.004);b.rod([34.76,y(2.92),-2.36],[35.42,y(2.92),-2.36],.01,0xdedcd6,0,0,5);for(const s of [34.8,35.38])b.rod([s,y(2.92),-2.36],[s,3.56,-2.36],.003,0x8d9092,0,0,3)
  // 窓際の折り畳み卓と青緑の箱。
  b.box(34.9,-3.85,y(.69),y(.72),1.2,.48,0xc4c5c3);for(const s of [34.42,35.38])for(const t of [-4.0,-3.7])b.rod([s,F1,t],[s+(s<35?.08:-.08),y(.69),t],.014,0x4c5a72,K.metal,0,6);goods(b,[34.4,-3.85],[35.4,-3.85],y(.72),.3,.24,[0xffffff,0xf4f3ef,0x6d4f8c],3,.03);b.box(35.65,-4.95,F1,y(.34),.5,.4,0x3f9088,K.cloth)
  // 中央の灰色のフェルトの島。
  const FELT=0x92969a
  for(const [t,d,ups] of [[-.25,1.5,[[.22,.86,1.08]]],[2.45,3.5,[[-1.1,1.0,1.06],[.9,1.1,1.0]]]]){
    b.box(35.85,t,y(.08),y(.74),.9,d,FELT,K.cloth);for(const [z,q,h] of ups)b.box(35.85,t+z,y(.74),y(h),.64,q,FELT,K.cloth);for(const x of [-.38,.38])for(const z of [-d/2+.1,d/2-.1])b.cyl(35.85+x,t+z,F1,y(.09),.035,.035,BLACK,0,0,8,0);fx.under(35.85,F1,t,1.2,d+.3,.45)}
  const SILK=0xf3f3f2,INK=0xb7babd;bundle(b,35.62,-.78,.74,.13,SILK,K.cloth,INK);bundle(b,35.95,-.82,.74,.12,SILK,K.cloth,INK);bundle(b,36.16,-.1,.74,.11,SILK,K.cloth,INK);bundle(b,35.72,-.02,1.08,.17,SILK,K.cloth,INK);bundle(b,36.0,.25,1.08,.14,SILK,K.cloth,INK)
  b.box(36.12,-.86,y(.74),y(.9),.17,.02,0xfbfbf9,0,0,-.35);p.hang(A.name,[36.03,-.86],[36.21,-.89],y(.78),y(.87),.016);b.box(36.18,-.5,y(.74),y(.88),.015,.2,0xc9b48a)
  bag(b,35.7,1.25,1.06,.24,.16,0x2f6f9a,.4);bag(b,36.0,1.5,1.06,.22,.17,0xe0b52f,-.3);b.cyl(35.72,1.62,y(1.06),y(1.13),.11,.14,0xb98a4a,K.wood,0,14,1)
  for(let i=0;i<4;i++)for(let j=0;j<2+i%2;j++)b.box(36.12,.95+i*.17,y(.74+j*.09),y(.82+j*.09),.16,.15,i%2?0x2f7f9a:0x3a5f8c,K.gloss)
  for(let i=0;i<5;i++)bundle(b,35.62+(i%2)*.42,2.2+i*.3,.74,.1,[0xd8e6d2,0xe9c7cf,0xc9d9ea,0xf1e3b4,0xd9cfe6][i]);goods(b,[35.62,3.0],[35.62,3.78],y(1.0),.24,.12,[0x7fb7bd,0xf4f1e8,0x3a5f8c],5,.16);goods(b,[36.02,2.9],[36.02,3.8],y(1.0),.2,.1,[0xc8322c,0xefe9da,0xd9a441],7,.12);goods(b,[36.16,2.0],[36.16,4.1],y(.74),.18,.14,[0xf4f1e8,0xb9d3c4,0xd99aa8,0x8d6f4a],9,.12)

  // 東の壁。戸口から奥へ、井筒八ッ橋本舗・湯葉弥・おめん・井助・永楽屋・山田松香木店。
  const E=[-2.2,-.35,1.5,3.35,5.2,7.05]
  {const t=E[0],o=[0xe9d24a,0xd8342f,0xf3c2cf,0xefe6cc,0x9db85a,0xf0a3b4];stand(b,fx,1,t,0xf3a9b2,0x58bfd6);front(p,A.yuko,1,t,W,.08,.73);row(b,1,t,.14,.752,.2,.19,o,3,.06);row(b,1,t,.34,.752,.18,.17,[0xd8342f,0xf6f2ea,0xe9c24a,0xb9cf7a],8,.17);b.box(EAST+.62,t,y(1.0),y(1.022),.32,W-.06,0xd9b983,K.wood);b.box(EAST+.62,t,y(.80),y(.82),.32,W-.06,0xd9b983,K.wood);for(const z of [-W/2+.05,0,W/2-.05])b.box(EAST+.62,t+z,y(.752),y(1.0),.3,.025,0xd9b983,K.wood);row(b,1,t,.62,.822,.22,.13,[0xd8342f,0x9dc46a,0xe9a4b4],19,.13);row(b,1,t,.62,1.022,.26,.15,[0xd9472f,0xf0ebe0,0xd8342f,0x8fae4a],12,.14)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)b.box(EAST+.22+i*.0,t-W/2+.14+i*.17,y(.752+j*.072),y(.818+j*.072),.24,.155,j%2?0x2f86c4:0x4aa3d6,K.gloss)
    wallShelf(b,1,t,o,2);b.box(39.78,t,y(2.02),y(2.34),.04,1.12,BLACK);p.hang(A.izutsu,[39.76,t+.55],[39.76,t-.55],y(2.03),y(2.33),.006);cards(b,1,t,8,.83,.1)}
  {const t=E[1],o=[0xe8cf9a,0xd8b36a,0xf4e6c4,0xc99a52];stand(b,fx,1,t,0xb3171c,0xc81e22);front(p,A.yuba,1,t-.05,1.5,.1,.72,.012);row(b,1,t,.2,.752,.26,.2,o,5,.09);row(b,1,t,.44,.8,.16,.15,o,9,.15);step(b,1,t,.68,.75,1.0,.2,0xc81e22);row(b,1,t,.68,1.0,.16,.14,[0xf4e6c4,0xd8b36a,0xffffff],14,.16);wallShelf(b,1,t,[0xc9a35c,0xe9d9ae,0xb98a4a],4);cards(b,1,t,9)
    p.hang(A.kyoyuba,[39.74,t+.66],[39.74,t-.32],y(1.6),y(2.1),.01);b.box(39.76,t+.17,y(1.59),y(2.11),.02,1.0,0xf6f5f1);p.hang(A.yubaya,[39.74,t+.4],[39.74,t-.66],y(1.18),y(1.52),.01);b.box(39.765,t-.13,y(1.17),y(1.53),.02,1.08,0xe2efd8)}
  {const t=E[2];stand(b,fx,1,t,0x2a2522,0x3a2f46);front(p,A.omen,1,t,W,.08,.73);row(b,1,t,.2,.752,.2,.16,[0x2a2522,0x6a3b26,0xe9e4d8,0x8a5a3a,0x3d4f36],6,.1);row(b,1,t,.5,.752,.2,.12,[0x4a2a1c,0xf0ece2,0x7a4a2a],11,.2);wallShelf(b,1,t,[0xf6f6f3,0xeceef0,0xf6f6f3,0xdfe4e8,0x8fc1dd],7,{size:.1,high:.27});cards(b,1,t,7)
    for(let j=0;j<2;j++)for(let i=0;i<12;i++)b.box(39.735,t-W/2+.12+i*.135,y(1.29+j*.36),y(1.42+j*.36),.004,.05,0x26262a)}
  {const t=E[3],bowl=[0xb4231f,0x1c1b1d,0xd9772c,0x2f7d5a,0x2f5f9a,0xe0b52f,0x7a2a4a];stand(b,fx,1,t,0xc81e22);for(let i=0;i<9;i++)for(let j=0;j<3;j++){const s=EAST+.14+j*.24,z=t-W/2+.14+i*.18;if(j<2||i%2)b.cyl(s,z,y(.752),y(.82),.045,.075,bowl[(i*3+j)%7],K.gloss,0,12,0);else b.box(s,z,y(.752),y(.8),.15,.15,bowl[(i+j)%7],K.gloss);b.cyl(s,z,y(.79),y(.792),.066,.066,bowl[(i*3+j+3)%7],K.gloss,0,12,1)}
    wallShelf(b,1,t,[0x1c1b1d,0xb4231f,0x2b2a2c],9,{size:.17,high:.1});for(const [v,q] of [[1.33,0],[1.69,3]])for(let i=0;i<9;i++)b.cyl(39.9,t-W/2+.12+i*.185,y(v),y(v+.075),.045,.075,bowl[(i+q)%7],K.gloss,0,12,0);cards(b,1,t,8)}
  {const t=E[4],o=[0x24386f,0xf3f1ea,0xc8322c,0xb4c23a,0x17181b,0xf3f1ea,0x3a8f8a];stand(b,fx,1,t,0x1d2c5c);front(p,A.eiraku,1,t,W,.08,.73);for(let k=0;k<3;k++)row(b,1,t,.14+k*.2,.752,.17,.19,o,k*5+4,.1);cards(b,1,t,8,.85,.1);for(const [z,c,q] of [[.7,0xf3efe8,0xc8322c],[.45,0x2f8f5a,0xe9c23a],[.22,0xe0802f,0xd96a22],[-.02,0x2450a8,0x1c3f8c]])bundle(b,EAST+.68,t+z,.752,.14,c,K.cloth,q)
    wallShelf(b,1,t,[0xf3f1ea,0x35507a,0xd9a441],13,{levels:[.86,1.22]});b.box(40.1,t,y(1.3),y(2.3),.02,W,0xf6f5f2);for(let i=0;i<2;i++)p.hang(A.tenugui[i],[40.08,t+.78-i*.36],[40.08,t+.46-i*.36],y(1.3),y(2.3),.01);b.box(40.06,t-.42,y(1.86),y(2.28),.03,.8,BLACK);p.hang(A.garden,[40.04,t-.04],[40.04,t-.8],y(1.88),y(2.26),.01);p.hang(A.maple,[40.08,t-.04],[40.08,t-.8],y(1.36),y(1.74),.01)}
  {const t=E[5],o=[0x2f4a8c,0xb83a4a,0x5b3f86,0xe9e4da,0xd9c5a0];stand(b,fx,1,t,0xb3171c,0x1f2f5f);b.box(EAST-.004,t,y(.3),y(.75),.01,W+.02,0x1f2f5f,K.cloth);front(p,A.kou,1,t,1.08,.1,.75,.014);for(let k=0;k<3;k++)row(b,1,t,.16+k*.21,.752,.18,.13,k===2?[0xf6f2ea,0xe9b7bd,0xd9c5a0]:o,k*4+6,.08);wallShelf(b,1,t,[0xf1ead8,0x2a2522,0xc9a35c,0x8fc1c9,0xb4553a],17,{size:.13});cards(b,1,t,8)}
  // 西の壁。手前から西利の冷蔵台・とり松の冷凍台・英勲の酒、その奥は週替わりの出店者の卓。
  const Q=[-2.4,-.55,1.3,3.15,5.0,6.85]
  {const t=Q[0],o=[0x8d2a66,0xb54a8a,0x2f8f4e,0x4a2f72,0xefe6cf,0xd98a2f];b.box(WEST-.4,t,y(.06),y(.74),.8,W,0xe9eaea,K.gloss);front(p,A.nishiri,-1,t,W,.08,.72,.008);for(const d of [.02,.78])b.box(WEST-d,t,y(.74),y(.90),.035,W,0xc3c7c9,K.metal);for(const z of [-W/2+.02,W/2-.02])b.box(WEST-.4,t+z,y(.74),y(.90),.8,.035,0xc3c7c9,K.metal);for(let k=0;k<3;k++)row(b,-1,t,.18+k*.22,.74,.2,.17,o,k*6+2,.12+k*.03,W-.1);fx.under(WEST-.4,F1,t,1.1,W+.3,.4);wallShelf(b,-1,t,[0x3a2a24,0x7a2f3a,0xb54a8a,0x4f8a5a,0xe0b52f,0xf3f1ea],21,{size:.15});cards(b,-1,t,8,.9,.04)}
  {const t=Q[1];b.box(WEST-.4,t,y(.06),y(.86),.8,W,0xf5f5f3,K.gloss);b.box(WEST-.4,t,y(.86),y(.93),.84,W+.02,0xfcfcfb,K.gloss);b.box(WEST-.4,t,y(.931),y(.936),.6,W-.2,0xc9dbe2,K.gloss);front(p,A.torimatsu,-1,t,W,.42,.86,.012);row(b,-1,t,.4,.936,.4,.2,[0xf3d9cf,0xe9a88f,0xf4f1e8],4,.03,W-.3);fx.under(WEST-.4,F1,t,1.1,W+.3,.4);wallShelf(b,-1,t,[0xd8342f,0xf3efe6,0x2f7d4a,0xe9a0a8],24);b.quad([31.75,y(1.12),t-.85],[31.75,y(1.12),t+.85],[31.75,y(1.6),t+.85],[31.75,y(1.6),t-.85],0x2fa9cf,K.cloth)}
  {const t=Q[2];stand(b,fx,-1,t,0x1b2a66);front(p,A.eikun,-1,t,W,.08,.73);for(let i=0;i<4;i++){bottle(b,WEST-.2,t-.72+i*.1,.752,.3,0x5a3318);bottle(b,WEST-.2,t+.62-i*.13,.752,.32,0x1f7a3c);b.box(WEST-.5,t-.7+i*.13,y(.752),y(1.08),.12,.11,i<2?0x26242a:0xf3f1ec)}
    for(let j=0;j<3;j++)for(let i=0;i<4-j%2;i++){const z=t-.22+i*.17+(j%2)*.08,v=.752+j*.13;b.cyl(WEST-.32-j*.06,z,y(v),y(v+.12),.075,.075,0xf3f0e4,0,0,12,3);b.box(WEST-.243-j*.06,z,y(v+.025),y(v+.095),.004,.07,0x26262a)}
    wallShelf(b,-1,t,[0xf3f0e4,0xf3f0e4,0xe4e0d2],27,{size:.13,high:.13,levels:[.86,1.62,1.92]});for(let i=0;i<9;i++)bottle(b,31.52,t-.55+i*.12,1.26,.3,i%2?0x1f7a3c:0x245f34);b.box(31.52,t,y(1.24),y(1.26),.36,W,0xffffff);cards(b,-1,t,8)}
  for(const [i,cloth,pal] of [[3,0x4e6b4a,[0x6a3b26,0x3d2a1e,0xe9d9ae,0x7f8f4a]],[4,0x5b3448,[0x2a2a30,0x8a3a3f,0x35507a,0xc9a35c]],[5,0xd8cfc0,[0xe9a0a8,0xf3efe6,0x9fc4c9,0xd8342f,0xe0b52f]]]){const t=Q[i];stand(b,fx,-1,t,cloth);for(let k=0;k<3;k++)row(b,-1,t,.16+k*.21,.752,.18,.12+.02*i,pal,i*9+k,.07+.03*k);wallShelf(b,-1,t,pal,30+i,{size:.13});cards(b,-1,t,7);if(i===4)for(let k=0;k<4;k++)bag(b,WEST-.6,t-.6+k*.4,.752,.26,.18,pal[k],Math.PI/2)}
  // 棚の上の小さな画面。
  for(const [i,t] of [...E,...Q].entries()){const s=i<6?39.93:31.54;b.box(s,t+(i%2?.35:-.3),y(1.94),y(2.14),.02,.28,0x17181b,K.gloss);b.box(s+(i<6?-.06:.06),t+(i%2?.35:-.3),y(1.925),y(1.94),.14,.28,0x2c2d30)}
  // 奥の壁。大きな画面、鞄の並ぶ棚、赤い布の卓、隅の折り畳み卓。
  b.box(38.55,8.96,y(1.1),y(2.2),1.94,.07,BLACK,K.gloss);p.hang(A.tv,[37.62,8.92],[39.48,8.92],y(1.13),y(2.17),.006,1,.95)
  shelf(b,[33.3,8.99],[37.25,8.99],[.5,.95,1.4,1.85],.4,0xf0f0ee,[0x35507a,0xf3efe6,0x3a2a24,0x9fc4c9],41,{size:.2,high:.26,top:2.0,base:false});for(let i=0;i<6;i++)bag(b,34.0+i*.6,8.8,i%2?1.4:1.85,.26,.19,[0xe0b52f,0x1c1b1d,0xefe6d2,0x8a3a3f,0x35507a,0xd9c5a0][i])
  b.box(35.3,7.45,y(.05),y(.74),1.8,.75,0xc81e22,K.cloth);goods(b,[34.45,7.3],[36.15,7.3],y(.74),.22,.16,[0xf3efe6,0x35507a,0xd9a441,0x7a2f3a],44,.1);goods(b,[34.45,7.6],[36.15,7.6],y(.74),.2,.14,[0xe9c7cf,0xf3efe6,0x3a5f8c],47,.2);fx.under(35.3,F1,7.45,2.0,1,.4)
  b.box(39.25,8.55,y(.69),y(.72),1.5,.48,0xc4c5c3);for(const s of [38.62,39.88])for(const t of [8.38,8.72])b.rod([s,F1,t],[s,y(.69),t],.014,0x26262a,K.metal,0,6);goods(b,[38.6,8.55],[39.9,8.55],y(.72),.3,.26,[0xffffff,0x6d4f8c,0xf4f3ef],50,.03);for(const s of [38.15,38.36])b.cyl(s,8.72,F1,y(.55),.1,.12,0xf1f1ee,K.gloss,0,12,3);p.hang(A.garden,[r,8.72],[r,8.12],y(1.2),y(2.06),.012)
  // 戸口の右。低い棚・精算機・紅葉の写真。
  shelf(b,[r-.02,-3.92],[r-.02,-5.12],[.16,.55,.94,1.33],.42,0xf4f3f0,[0xf3f1ec,0xe9a0a8,0x2a2522,0xc9a35c,0xf3f1ec],52,{size:.2,high:.2,top:1.5,base:false});b.box(39.82,-3.52,F1,y(1.02),.5,.5,0xf4f4f2,K.gloss);b.box(39.88,-3.52,y(1.02),y(1.5),.32,.46,0xf4f4f2,K.gloss);p.hang(A.kiosk,[39.72,-3.33],[39.72,-3.71],y(1.05),y(1.47),.006,.9,.9);p.hang(A.maple,[r,-3.2],[r,-3.82],y(1.72),y(2.5),.012)
}
// 窓から見えるつくもうどんEXPRESSの客席。店の入口は隣のC棟側にあり、この面の戸は閉じている。
export function tsukumo(b,p,A,fx,mobile){
  // 実物の客席は北へ長く続く。隣の売場との壁までの幅で、奥行きは机六列（携帯は四列）を見せる。
  const l=26.44,r=31.26,f=FRONT+.05,n=mobile?5:8.7,WALL=0x6a5b4f,OAK=0xc5a783
  b.poly([[l,f-.04],[r,f-.04],[r,n],[l,n]],F1,0xb5a78f,K.tile,.9);b.quad([l,F1,n],[r,F1,n],[r,TOP,n],[l,TOP,n],WALL,K.panel,.91);b.quad([l,F1,f],[l,F1,n],[l,TOP,n],[l,TOP,f],WALL,K.panel,.91);b.quad([r-.0,F1,n],[r-.0,F1,f],[r-.0,TOP,f],[r-.0,TOP,n],0x8d7a69,K.wood)
  b.quad([l,4.9,n],[r,4.9,n],[r,4.9,f],[l,4.9,f],0x2b2d2f,K.roof);b.quad([r,3.0,f+.02],[l,3.0,f+.02],[l,4.9,f+.02],[r,4.9,f+.02],0x2b2d2f)
  // 天井の銀色の蛇腹管、黒い照明の筋と小さな投光器。
  for(const s of [27.9,30.0]){b.rod([s,4.25,f+.2],[s+.3,4.2,n-.1],.2,0xc9cccd,K.metal,0,14);if(!mobile)for(let t=f+.4;t<n-.2;t+=.36){const x=s+.3*(t-f)/(n-f);b.rod([x,4.23,t],[x,4.23,t+.05],.216,0xdfe1e1,K.metal,0,12)}}
  for(const s of [27.15,29,30.75]){b.rod([s,3.5,f+.3],[s,3.5,n-.1],.016,BLACK,0,0,4);for(let t=f+.9;t<n-.3;t+=mobile?2.6:1.7){b.rod([s,3.42,t],[s+.07,3.27,t+.05],.045,BLACK,K.metal,0,8);b.rod([s+.07,3.27,t+.05],[s+.071,3.268,t+.051],.036,0xfff3da,K.glow,1.1,8)}}
  // 窓に向かって左の木目の壁にある丸い店の印。窓からは右手の壁に見える。
  p.hang(A.roundel,[r,-1.35],[r,-2.85],y(1.35),y(2.85),.02,.1)
  // 紙の丸い提灯は窓に沿って下がる。中心は窓の横桟のすぐ下。
  for(const [t,h,list] of [[f+.5,2.5,[27.0,28.05,29.1,30.15,30.95]],[f+1.7,2.62,[27.5,29.6]]])for(const s of list){b.ball(s,y(h),t,.24,.22,.24,0xffeecb,K.glow,1.02,mobile?12:16,9);b.cyl(s,t,y(h+.2),y(h+.24),.07,.07,0x3a3028,0,0,8,3);b.rod([s,y(h+.24),t],[s,4.9,t],.005,BLACK,0,0,4)}
  for(const t of [-3.5,-1.3,.9,3.1,5.3,7.5])for(const s of [27.75,30.0]){if(t>n-.8)continue
    b.box(s,t,y(.70),y(.735),1.15,.68,OAK,K.wood);b.cyl(s,t,y(.03),y(.70),.035,.035,0x5f6d75,K.metal,0,8,0);for(const a of [.55,-.55])b.box(s,t,y(0),y(.035),.95,.06,0x5f6d75,K.metal,0,a);b.box(s,t,y(.735),y(.98),.28,.1,0x1e3a34);b.box(s,t-.052,y(.78),y(.93),.2,.003,0x35564d);fx.under(s,F1,t,1.2,.9,.3)
    for(const x of [-.36,.36])for(const z of [-.58,.58]){b.cyl(s+x,t+z,y(.43),y(.485),.155,.165,0xe9dfc9,K.cloth,0,12,3);for(let i=0;i<4;i++){const a=i*Math.PI/2+.8;b.rod([s+x+Math.cos(a)*.1,y(.43),t+z+Math.sin(a)*.1],[s+x+Math.cos(a)*.16,F1,t+z+Math.sin(a)*.16],.016,0xb07a45,K.wood,0,t>2?4:5)}}
  }
  // 窓の掲示。縦の赤い看板と品書き。
  const at=FRONT+.04;p.both(A.tsuku,[29.37,at],[29.65,at],y(.5),y(1.95),.006);for(const [a,c,d,e] of [[29.72,30.26,.6,1.37],[30.62,31.12,.62,1.34],[27.36,27.9,.35,1.12],[26.5,27.1,.62,1.48]])p.both(A.menu,[a,at],[c,at],y(d),y(e),.006)
}
