// 店名・品書き・掲示の版面。会期中の写真で読めた文言、色、並びだけを描き直す。写真は使わない。
// 店名の字形は hall-n03-marks.js の輪郭。読めない本文は薄い線、料理は色と形だけ。人物と登場キャラクターは描かない。
import {rnd,box,round,oval,path,text,lines,dish} from './market-west-visit-prints.js'
import {marks} from './hall-n03-marks.js'
export {rnd}
const SERIF='"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho",serif',TAU=Math.PI*2
const paths=new Map()
// 幅 w に合わせて字形を置く。edge は縁取り。
function mark(g,name,x,y,w,c,{edge,line=0}={}){
  const [a,,d]=marks[name],k=w/a;let p=paths.get(name);if(!p)paths.set(name,p=Object.assign(new Path2D(d),{d}))
  g.save();g.inkShapes=1;g.translate(x,y);g.scale(k,k);if(edge){g.strokeStyle=edge;g.lineWidth=line/k;g.lineJoin='round';g.stroke(p)}g.fillStyle=c;g.fill(p,'evenodd');g.inkShapes=0;g.restore()
  return marks[name][1]*k
}
const column=(g,s,x,y,step,size,c,o)=>[...s].forEach((q,i)=>text(g,q==='～'||q==='ー'?'｜':q,x,y+i*step,size,c,o))
const ring=(g,x,y,r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}
// 円周に沿う文字。a は中央の角度。
function arc(g,s,x,y,r,a,step,size,c,{flip=false,w=700,edge,line=0}={}){[...s].forEach((q,i)=>{const b=a+(i-(s.length-1)/2)*step*(flip?-1:1);g.save();g.translate(x+Math.cos(b)*r,y+Math.sin(b)*r);g.rotate(b+(flip?-Math.PI/2:Math.PI/2));text(g,q,0,0,size,c,{w,edge,line});g.restore()})}
// 焼いた餃子。
const bun=(g,x,y,w,h)=>{path(g,`M${x} ${y}Q${x+w*.5} ${y+h*.42} ${x+w} ${y}Q${x+w*.93} ${y+h} ${x+w*.5} ${y+h}Q${x+w*.07} ${y+h} ${x} ${y}Z`,'#a8561c');path(g,`M${x+w*.1} ${y+h*.36}Q${x+w*.5} ${y+h*.72} ${x+w*.9} ${y+h*.36}Q${x+w*.84} ${y+h*.86} ${x+w*.5} ${y+h*.88}Q${x+w*.16} ${y+h*.86} ${x+w*.1} ${y+h*.36}Z`,'#d9923f')}
const steak=(g,x,y,w,h,seed=1)=>{path(g,`M${x} ${y+h*.5}Q${x+w*.05} ${y} ${x+w*.45} ${y+h*.06}Q${x+w} ${y} ${x+w} ${y+h*.55}Q${x+w*.95} ${y+h} ${x+w*.5} ${y+h*.94}Q${x+w*.04} ${y+h} ${x} ${y+h*.5}Z`,'#b8404a');for(let i=0;i<9;i++)path(g,`M${x+w*(.12+.09*i)} ${y+h*(.2+.12*rnd(i+seed))}q${w*.03} ${h*.24} ${w*.01} ${h*.48}`,'#f0c5bd',Math.max(1,w*.012))}
const glassBeer=(g,x,y,w,h)=>{round(g,x,y+h*.2,w,h*.8,w*.12,'#e7a21c');round(g,x-w*.04,y,w*1.08,h*.27,w*.16,'#fffaf0');box(g,x+w*.14,y+h*.32,w*.1,h*.56,'#f8d06a')}
const monitor=(g,w,h,draw)=>{box(g,0,0,w,h,'#0b0c10');g.save();g.beginPath();g.rect(4,4,w-8,h-8);g.clip();draw(g,w,h);g.restore()}
const leafs=[[.05,.62,.10,-.5],[.215,.30,.11,.35],[.36,.62,.10,1.9],[.50,.40,.12,-.2],[.665,.30,.12,.5],[.80,.66,.10,2.2],[.94,.32,.10,-.35]]

export function signs(p){
  const S=(w,h,f)=>p.sheet(w,h,f),out={}
  out.kukuru=S(480,262,g=>{mark(g,'kukuru',62,16,314,'#17130f');round(g,404,74,42,116,6,'#c22a1f');column(g,'たこ家',425,95,36,31,'#fff3df',{font:SERIF,w:900})})
  out.noren=[0,1,2].map(k=>S(118,144,(g,w,h)=>{
    box(g,0,8,w,h,k===1?'#b8321f':'#efe9dc');for(let i=0;i<5;i++)box(g,8+i*23,0,11,10,k===1?'#b8321f':'#efe9dc')
    if(k===1){oval(g,w/2,63,42,44,'#f4ecdd');mark(g,'kukuru',26,35,68,'#1b1512');text(g,'KUKURU',w/2,125,17,'#1b1512',{w:900})}
    else{column(g,k?'大たこ入り':'名物',96,34,k?21:24,k?17:21,'#17130f',{font:SERIF,w:900});column(g,k?'たこ焼':'明石焼',46,42,38,37,'#17130f',{font:SERIF,w:900})}}))
  out.leaves=S(1024,150,(g,w,h)=>{for(const [x,y,r,a] of leafs){g.save();g.translate(x*w,y*h);g.rotate(a);const k=r*w*.72;path(g,`M${-k*.9} ${k*.12}C${-k*.55} ${-k*.62} ${k*.35} ${-k*.72} ${k} ${-k*.24}C${k*.6} ${k*.42} ${-k*.3} ${k*.56} ${-k*.9} ${k*.12}`,'#b3202c',7);g.restore()}})
  out.lapoppo=S(200,150,g=>mark(g,'lapoppo',8,8,184,'#fff2e4'))
  out.kunthep=S(420,196,g=>{const k=mark(g,'stupa',178,14,60,'#dc5a26');oval(g,208,10,5,5,'#1f4a36');mark(g,'krung',92,28+k,236,'#1f4a36');text(g,'タイ国政府認定タイ料理レストラン',210,168,24,'#26332c',{w:500,max:396})})
  out.gapao=S(440,250,(g,w,h)=>{oval(g,w/2,h/2,214,120,'#23211f');oval(g,w/2,h/2,210,116,'#f6f3ea');oval(g,w/2,h/2,186,96,'#e9e4d6')
    for(const [x,c,q] of [[118,'#efdcae',['#d9772c','#4f7d34','#f7edcf','#c0452a']],[322,'#6d3f1f',['#3d2110','#8d5a2c','#4f7d34','#c0301f']]]){oval(g,x,h/2,80,80,c);for(let i=0;i<70;i++){const a=i*2.4,r=74*Math.sqrt((i+.5)/70);oval(g,x+Math.cos(a)*r,h/2+Math.sin(a)*r,5+7*rnd(i),3+4*rnd(i+9),q[i%4],a)}}
    oval(g,w/2,h/2+4,70,86,'#fbf8f0');oval(g,w/2,h/2-6,52,44,'#fffdf7');oval(g,w/2,h/2-8,30,24,'#eb8a1e');oval(g,w/2-8,h/2-14,9,6,'#f9c86a')})
  out.darumaV=S(76,190,g=>{g.save();g.beginPath();g.rect(0,0,76,190);g.clip();const [a,b]=marks.daruma;const cut=a*.525,k=.44;for(let i=0;i<3;i++){g.save();g.beginPath();g.rect(17,i*62,42,64);g.clip();g.translate(38-(cut+(a-cut)/3*(i+.5))*k,i*62+31-b*k/2);g.scale(k,k);g.fillStyle='#191614';g.fill(new Path2D(marks.daruma[2]),'evenodd');g.restore()}g.restore()})
  out.darumaH=S(360,150,g=>{mark(g,'darumaTop',112,4,136,'#f7f1e6');mark(g,'daruma',20,28,320,'#f7f1e6');mark(g,'darumaSub',74,119,212,'#f7f1e6')})
  out.mitsuru=S(320,320,g=>{mark(g,'mitsuru',66,30,214,'#fbf5e8');text(g,'MITSURU',84,206,19,'#fbf5e8',{w:800});g.save();g.translate(88,258);g.rotate(Math.PI/4);box(g,-27,-27,54,54,'#c1272d');ring(g,0,0,15,4,'#2a1210');g.restore()})
  out.kureoru=S(460,226,g=>{mark(g,'katsu',28,24,404,'#a51f22',{edge:'#fdf6e6',line:7});mark(g,'kureoru',96,136,268,'#1a1512',{edge:'#fdf6e6',line:6})})
  out.soup=S(900,84,g=>{g.font='800 70px "Helvetica Neue",Arial,sans-serif';g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';let x=12;for(const q of 'SOUP WITH NOODLES'){g.lineWidth=9;g.strokeStyle='#bfeaf6';g.strokeText(q,x,44);g.lineWidth=4;g.strokeStyle='#ffffff';g.strokeText(q,x,44);g.fillStyle='#35424a';g.fillText(q,x,44);x+=g.measureText(q).width+9}})
  out.kamu=S(210,190,g=>{mark(g,'kamu',22,18,166,'#14161c');round(g,34,118,28,28,3,'#b3262a');/* 読めない行。文字に見せかけないため描かない（未確認） */})
  out.kamuW=S(300,40,g=>{text(g,'KAMUKURA',74,12,20,'#8f2430',{w:700});text(g,'SOUP WITH NOODLES',76,31,11,'#5b4450',{w:600});text(g,'KAMUK',236,24,22,'#8f2430',{w:700})})
  out.yamamoto=S(440,120,g=>{mark(g,'yamamoto',26,6,328,'#0f4236',{edge:'#fffdf5',line:9});ring(g,404,88,17,3,'#1d3a33');text(g,'R',404,89,20,'#1d3a33')})
  out.notes=S(272,68,g=>[0,1,2,3].forEach(i=>{const x=i*68+34;g.lineCap='round';if(i%2){oval(g,x-12,46,8,6,'#201b33',-.3);oval(g,x+12,42,8,6,'#201b33',-.3);path(g,`M${x-5} 45V20L${x+19} 16V41`,'#201b33',4)}else{oval(g,x-6,46,9,7,'#201b33',-.3);path(g,`M${x+2} 45V16Q${x+14} 20 ${x+13} 32`,'#201b33',4)}}))
  out.steak=S(480,166,g=>{mark(g,'pan',18,18,126,'#16130f');[['STEAK',38],['TEPPAN',84],['TOYOSHIMAKE',130]].forEach(([s,y])=>{const a=170,b=456;[...s].forEach((q,i)=>text(g,q,a+(b-a)*i/(s.length-1),y,s.length>9?31:34,'#16130f',{font:SERIF,w:600}))})})
  out.osho=[0,1,2,3].map(i=>S(136,136,g=>{const [a,b]=marks.osho,x=a*[0,.293,.55,.803][i],w=a*.215,k=88/w;ring(g,68,68,62,6,'#1c1712');g.save();g.beginPath();g.rect(16,10,104,116);g.clip();g.translate(24-x*k,68-b*k/2);g.scale(k,k);const q=new Path2D(marks.osho[2]);g.strokeStyle='#fff6d8';g.lineWidth=9/k;g.stroke(q);g.fillStyle='#b3202a';g.fill(q,'evenodd');g.restore()}))
  out.oshoTv=S(256,148,g=>monitor(g,256,148,(g,w,h)=>{box(g,0,0,w,h,'#9fd8ea');ring(g,38,h/2,17,5,'#17498c');mark(g,'osho',64,h/2-17,172,'#17498c')}))
  out.maguro=S(420,420,g=>{ring(g,210,210,206,5,'#f6fafd');ring(g,210,210,128,4,'#f6fafd');arc(g,'街のみなと',210,210,164,-Math.PI/2,.25,44,'#f6fafd',{w:900});arc(g,'DAIKI SUISAN',210,210,164,-.24,.115,31,'#f6fafd');arc(g,'DAIKI',210,210,164,Math.PI+.02,.14,32,'#f6fafd');mark(g,'maguro',58,250,304,'#c1272d',{edge:'#fbfdff',line:12})})
  out.daiki=S(900,92,g=>{mark(g,'daiki',30,16,250,'#1c1a1a');mark(g,'kaiten',330,14,270,'#1c1a1a')})
  out.pan=S(720,76,g=>text(g,'世界で1番おいしいパン屋さん',360,40,50,'#5a2e17',{w:900,max:690}))
  out.nebuta=S(270,166,g=>{text(g,'鬼子母神',135,60,56,'#15110c',{font:SERIF,w:900,max:236});text(g,'北村麻子 作',174,124,29,'#15110c',{font:SERIF,w:900,max:170})})
  // 会場中央の灯籠。飲料会社の筆記体の商標は、写真で一部が隠れるため描かない。
  out.taste=S(200,34,g=>text(g,'ORIGINAL TASTE',100,18,22,'#fff6ee',{w:900,max:190}))
  out.bottle=S(330,92,(g,w,h)=>{box(g,0,0,w,h,'#c23a22');text(g,'ハッピーなひとときを、',w/2,32,23,'#f4e3d2',{w:500});text(g,'ボトルから。',w/2,62,23,'#f4e3d2',{w:500})})
  out.can=S(150,70,g=>{text(g,'PREMIUM',75,22,28,'#2a4a8c',{font:SERIF,w:800,max:140});text(g,"MALT'S",75,52,20,'#2a4a8c',{font:SERIF,w:800})})
  // 大阪王将の幕板の絵。町並みと雲の色面だけ。人物は描かない。
  out.town=S(720,190,(g,w,h)=>{box(g,0,0,w,h,'#9c8d7c');for(let i=0;i<14;i++)oval(g,w*rnd(i),h*.2+rnd(i+4)*26,40+rnd(i+2)*46,15+rnd(i)*10,'#b9ab99');for(let i=0;i<9;i++)oval(g,i*92,h*.60+8*(i%3),62,22,['#5f7a4a','#74875a'][i%2])
    for(let i=0;i<17;i++){const x=i*44+rnd(i)*14,k=34+rnd(i+3)*64;box(g,x,h*.72-k,28+rnd(i)*12,k,['#c9bfae','#7f8b93','#ab6f4b','#d3c8b4'][i%4]);for(let j=0;j<k/12-1;j++)box(g,x+5,h*.72-k+7+j*12,18,4,'#5b5148')}
    box(g,0,h*.70,w,h*.3,'#7e8f97');for(let i=0;i<30;i++)path(g,`M${w*rnd(i*3)} ${h*(.75+.22*rnd(i))}q14 -6 28 0`,'#d8d5cc',2.4);for(let i=0;i<8;i++)path(g,`M${i*96+10} ${h*.18}q18 -16 36 0t36 0`,'#4a3d33',2.4)})
  return out
}

export function menus(p){
  const S=(w,h,f)=>p.sheet(w,h,f),out={},yen=(g,s,x,y,z,c='#fff')=>text(g,s,x,y,z,c,{w:900})
  out.tako=[S(420,142,(g,w,h)=>{box(g,0,0,w,h,'#17120f');text(g,'ドリンクセットでお得！',236,20,25,'#f7f0e2',{w:900});text(g,'DRINK SET',120,42,11,'#f7f0e2');dish(g,72,92,50,'#8a4a1f',3,'#c1301f');glassBeer(g,152,52,40,72);round(g,218,48,96,21,9,'#e1b43a');text(g,'ビールセット',266,59,14,'#221a12');yen(g,'¥1,900',272,88,28);round(g,322,82,92,20,9,'#e1b43a');text(g,'ソフトドリンクセット',368,92,9.5,'#221a12');yen(g,'¥1,480',366,120,23)}),
    S(420,142,(g,w,h)=>{box(g,0,0,w,h,'#17120f');for(let i=0;i<5;i++){oval(g,40+i%3*34,58+(i/3|0)*34,20,18,'#b0672a');oval(g,40+i%3*34,52+(i/3|0)*34,14,8,'#4a2413')}round(g,150,22,22,92,8,'#dfe6cc');oval(g,161,72,11,15,'#e8b82e');text(g,'たこシャンセット',282,24,25,'#f7f0e2',{w:900,max:200});text(g,'Sparkling wine goes well with our Takoyaki',286,48,10,'#f7f0e2',{max:220});yen(g,'¥2,300',352,76,25);round(g,186,96,222,34,17,'#e1b43a');text(g,'100年畑のカタシモワイナリー',297,107,12,'#8f2015',{w:900});text(g,'こだわりの本格スパークリングワイン',297,122,11,'#221a12')}),
    S(420,142,(g,w,h)=>{box(g,0,0,w,h,'#17120f');dish(g,84,74,62,'#6d3518',7,'#8f1f18');for(let i=0;i<6;i++)oval(g,166+i%3*24,66+(i/3|0)*24,13,12,'#b0672a');text(g,"Big cut “Octopus” Takoyaki 6pcs",300,26,13,'#f7f0e2',{max:200});text(g,'& Fried noodles with octopus',300,42,13,'#f7f0e2',{max:200});round(g,250,62,96,20,9,'#e1b43a');text(g,'ソフトドリンクセット',298,72,9.5,'#221a12');yen(g,'¥1,680',300,102,28);lines(g,250,122,140,2,9,'#b9b0a0')})]
  out.thai=[S(214,196,(g,w,h)=>{box(g,0,0,w,h,'#f6f2ea');dish(g,48,42,34,'#c24a20',1);dish(g,58,98,28,'#5d8a3a',4);text(g,'グリーンカレーと',150,16,14,'#b3202a',{w:900});text(g,'マッサマンカレーの',150,33,14,'#b3202a',{w:900});text(g,'お得！2種類が楽しめる！',150,50,10.5,'#1c1a1a',{max:116});lines(g,98,64,104,3,10,'#7c7468');text(g,'Green&Massaman Curry(Chicken)',84,122,9.5,'#234a9a',{max:158});text(g,'2280円',184,126,20,'#1c1a1a',{w:900,max:52});text(g,'グリーン・マッサマン',107,150,21,'#c1272d',{w:900,max:200});text(g,'カレーセット',107,176,21,'#c1272d',{w:900})}),
    S(214,196,(g,w,h)=>{box(g,0,0,w,h,'#2f8fc0');text(g,'マンゴーかき氷',150,42,19,'#fff',{w:900,max:118});text(g,'マンゴーソフトのせ',150,64,15,'#fff',{w:900,max:118});for(const [x,y,r] of [[52,110,36],[152,130,42]]){oval(g,x,y+r*.4,r,r*.56,'#f6efe0');path(g,`M${x-r*.8} ${y+r*.3}Q${x-r*.3} ${y-r} ${x} ${y-r*1.1}Q${x+r*.4} ${y-r} ${x+r*.8} ${y+r*.3}Z`,'#f2a12c');for(let i=0;i<9;i++)oval(g,x-r*.5+rnd(i)*r,y-r*.5+rnd(i+5)*r*.7,5,4,'#ffd35e')}text(g,'マンゴーづくし!!',76,176,20,'#c1272d',{w:900,line:5,edge:'#fff',max:140})}),
    S(230,150,(g,w,h)=>{box(g,0,0,w,h,'#f6f2ea');dish(g,56,48,42,'#c8893c',9);text(g,'お米で作った麺',164,22,15,'#c1272d',{w:900,max:118});text(g,'タイ式焼きそば',164,46,17,'#234a9a',{w:900,max:122});text(g,'ผัดไทย',164,72,21,'#1c1a1a');text(g,'Thai Fried Noodle',156,96,14,'#234a9a',{w:800,max:140});text(g,'パッタイ',72,126,33,'#c1272d',{w:900,max:126});text(g,'1580円',182,128,25,'#1c1a1a',{w:900,max:84})}),
    S(170,140,(g,w,h)=>{box(g,0,0,w,h,'#d7ecf4');text(g,'ご注文口',85,30,31,'#c1272d',{w:900,line:5,edge:'#fff'});text(g,'こちらから先に',85,70,20,'#234a9a',{w:900,max:156});text(g,'お願いします',85,96,20,'#234a9a',{w:900,max:156});path(g,'M85 108v16m-9 -8l9 10l9 -10','#1c1a1a',5)}),
    S(170,140,(g,w,h)=>{box(g,0,0,w,h,'#d7ecdf');text(g,'料理お渡し口',85,30,25,'#c1272d',{w:900,line:5,edge:'#fff',max:158});text(g,'こちらから',85,70,20,'#234a9a',{w:900,max:156});text(g,'お願いします',85,96,20,'#234a9a',{w:900,max:156});path(g,'M85 108v16m-9 -8l9 10l9 -10','#1c1a1a',5)})]
  out.beerStand=S(300,150,(g,w,h)=>{box(g,0,0,w,h,'#c9b23a');for(let i=0;i<5;i++){path(g,`M${150+i*17} ${128-i*6}l34 -58`,'#e6c98a',3);oval(g,172+i*17,88-i*6,22,10,'#b8702a',-1.04)}glassBeer(g,244,34,42,100);text(g,'樽生ビール',72,28,24,'#fff',{w:900,line:5,edge:'#5a2a12'});text(g,'販売所',72,58,30,'#2a1712',{w:900});text(g,'ザ・プレミアム・モルツ',84,92,14,'#2a1712',{w:900,max:150});text(g,'DRAFT BEER STAND',84,114,12,'#2a1712')})
  out.katsu=S(180,250,(g,w,h)=>{box(g,0,0,w,h,'#1b1613');column(g,'おつまみ豚かつ',158,24,32,24,'#d8432c',{w:900});for(const [y,s,q] of [[48,'ロースかつ','2,100円'],[170,'ヘレかつ','2,200円']]){dish(g,68,y,46,'#c98a3c',y);for(let i=0;i<4;i++)round(g,36+i*17,y-14,13,28,5,['#e7b05a','#f0c9b4'][i%2]);text(g,s,64,y+46,13,'#f6efe2',{w:800});text(g,q,64,y+62,13,'#f0c04a',{w:900,max:100})}})
  out.beer=S(150,430,(g,w,h)=>{box(g,0,0,w,h*.36,'#b78d3d');box(g,0,h*.36,w,h*.33,'#f0b91f');box(g,0,h*.69,w,h*.31,'#a98236');glassBeer(g,52,26,46,84);glassBeer(g,86,176,44,94);glassBeer(g,52,312,46,80);for(const y of [122,408]){text(g,'The',44,y-10,18,'#fff',{font:SERIF});text(g,'PREMIUM',w/2,y+6,22,'#fff',{font:SERIF,w:800});if(y<200)text(g,"MALT'S",w/2,y+24,14,'#fff',{font:SERIF,w:800})}})
  out.okonomi=S(430,150,(g,w,h)=>{box(g,0,0,w,h,'#14110f');const cells=[[4,186],[194,112],[310,116]];cells.forEach(([x,l],k)=>{g.save();g.beginPath();g.rect(x,4,l,h-8);g.clip();box(g,x,0,l,h,['#3a1d10','#2c1710','#3d2412'][k]);oval(g,x+l*.52,h*.58,l*.5,h*.38,['#c98a3a','#8f4a1c','#a9682c'][k]);for(let i=0;i<60;i++)oval(g,x+l*rnd(i+k*70),h*(.28+.6*rnd(i*3+k)),3+7*rnd(i),2+4*rnd(i+2),['#6a2d12','#e8c26a','#5b8a3a','#f1dfb4','#a8421c'][i%5],i);if(k===2)oval(g,x+l*.5,h*.3,26,18,'#fbf6ea'),oval(g,x+l*.5,h*.3,11,9,'#eb8a1e');g.restore()})})
  const beef=(a,b,c,f)=>S(176,136,(g,w,h)=>{box(g,0,0,w,h,'#fbf7ee');box(g,0,0,w,76,'#3b2a1c');f(g,w,h);text(g,a,w/2,92,18,'#1b1613',{w:900,max:166});text(g,b,w/2,109,9.5,'#1b1613',{max:160});text(g,c,w/2,125,16,'#b3202a',{w:900,max:160})})
  out.steak=[beef('A5ステーキBOX','LUNCH BOX WITH A5 SIRLOIN WAGYU','1,980',g=>{for(let i=0;i<5;i++)steak(g,26+i*24,16,30,48,i);oval(g,152,28,13,11,'#4f8f3d');oval(g,24,54,12,9,'#d9772c')}),beef('和牛フィリーチーズステーキ','WAGYU PHILLY CHEESE STEAK','2,800／Half size 1,500',g=>{for(const x of [10,92]){round(g,x,22,74,38,18,'#d79a4c');for(let i=0;i<12;i++)oval(g,x+8+i*5,36+6*rnd(i),6,5,['#7a3d1c','#f2c65a','#8f4a22'][i%3])}}),beef('和牛丼','WAGYU BOWL','2,980',g=>{oval(g,88,44,56,28,'#1d1512');oval(g,88,40,50,22,'#8f4a26');for(let i=0;i<14;i++)oval(g,48+i*6,36+8*rnd(i),9,5,i%2?'#b8604a':'#7a3d1c',i);oval(g,90,38,11,9,'#efa52a')})]
  out.steakFront=S(620,130,(g,w,h)=>{box(g,0,0,w,h,'#1c1613');for(let i=0;i<8;i++)steak(g,8+i*77,14+34*(i%2),70,66,i*3);for(let i=0;i<34;i++)oval(g,w*rnd(i*7),h*(.7+.28*rnd(i)),9,7,['#5b7a32','#e7dcc4','#8f3a24','#d8b46a'][i%4]);text(g,'TEPPAN TOYOSHIMAKE',w/2,h*.6,27,'#fff7e8',{font:SERIF,w:800,line:6,edge:'#1c1613'})})
  out.sizzle=S(256,148,g=>monitor(g,256,148,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#1c2350');G.addColorStop(1,'#0b1020');g.fillStyle=G;g.fillRect(0,0,w,h);for(let i=0;i<18;i++)oval(g,w*(.2+.7*rnd(i)),h*(.1+.45*rnd(i+3)),30+20*rnd(i),12,'rgba(110,135,220,.16)',.6);for(let i=0;i<44;i++)oval(g,w*(.26+.5*rnd(i*5)),h*(.58+.26*rnd(i)),6+7*rnd(i),4+4*rnd(i),['#d9a9b0','#8f4a58','#e8dfe6','#6a2a3a'][i%4],i)}))
  out.gyoza=[S(224,140,(g,w,h)=>{box(g,0,0,w,h,'#f0cf2e');oval(g,58,42,56,38,'#24201d');oval(g,58,38,48,31,'#f3e6b8');for(let i=0;i<40;i++)oval(g,18+80*rnd(i),16+44*rnd(i+7),4,3,['#e2a63a','#5b8a3a','#c86a3a','#fff6d8'][i%4]);text(g,'五目炒飯',166,20,25,'#1b1613',{w:900,max:108});text(g,'Fried rice',166,40,11,'#1b1613');yen(g,'¥800',166,62,23,'#b3202a');for(const x of [54,166]){oval(g,x,106,48,22,'#fff');for(let i=0;i<4;i++)bun(g,x-40+i*19,92,24,20)}}),
    S(224,140,(g,w,h)=>{box(g,0,0,w,h,'#f0cf2e');box(g,0,70,w,3,'#c99a12');oval(g,46,36,42,26,'#fff');for(let i=0;i<4;i++)bun(g,12+i*17,24,22,20);text(g,'道頓堀餃子・',152,18,20,'#1b1613',{w:900,max:122});text(g,'唐揚げセット',134,40,17,'#1b1613',{w:900,max:86});yen(g,'¥1,550',196,42,15,'#b3202a');text(g,'Source mayonnaise ginger Gyoza & Fried chicken set',156,58,8,'#1b1613',{max:128});text(g,'ねぎマヨ餃子・',74,92,20,'#1b1613',{w:900,max:138});text(g,'唐揚げセット',66,116,17,'#1b1613',{w:900});oval(g,176,106,42,24,'#fff');for(let i=0;i<5;i++)oval(g,150+i*13,102+6*(i%2),11,9,'#b8641f')}),
    S(224,140,(g,w,h)=>{box(g,0,0,w,h,'#8f1a1c');for(const [q,x,y] of [['和',56,36],['牛',56,102]]){g.save();g.translate(x,y);g.rotate(Math.PI/4);box(g,-24,-24,48,48,'#17110f');g.restore();text(g,q,x,y,38,'#fff',{font:SERIF,w:900})}text(g,'WAGYU',56,69,13,'#f0c04a',{w:900});oval(g,154,62,58,44,'#17110f');oval(g,154,58,50,36,'#7a3018');for(let i=0;i<24;i++)oval(g,112+84*rnd(i),36+44*rnd(i+4),9,5,['#b8604a','#5b2414','#d99a5a'][i%3],i);text(g,'黒毛和牛',156,122,20,'#f0c04a',{w:900})})]
  out.gyozaTall=S(116,300,(g,w,h)=>{box(g,0,0,w,h,'#f0b91f');text(g,'大阪王将',w/2,22,22,'#b3202a',{w:900});for(let k=0;k<2;k++)for(let i=0;i<3;i++){oval(g,30+i*28,62+k*42,16,12,'#1b1613');oval(g,30+i*28,60+k*42,12,8,['#c8641f','#e8d19a','#5b8a3a'][(i+k)%3])}for(let i=0;i<9;i++)bun(g,8+(i%3)*34,140+(i/3|0)*46,34,40)})
  out.gyozaPane=S(116,150,(g,w,h)=>{box(g,0,0,w,h,'#d8c9bd');round(g,8,8,w-16,h-16,8,'#4a1512');dish(g,w/2,54,38,'#c98a3c',5);for(let i=0;i<4;i++)bun(g,18+i*19,92,26,32)})
  out.fish=S(460,120,(g,w,h)=>{box(g,0,0,w,h,'#f4eee2');for(let i=0;i<5;i++){const x=10+i*90;round(g,x,12,82,96,5,['#1c1a1a','#8f1a1c'][i%2]);for(let j=0;j<6;j++){const u=x+8+(j%3)*24,v=30+(j/3|0)*40;round(g,u,v+8,20,14,6,'#fbf8f0');round(g,u-1,v,22,13,6,['#c1272d','#e8875a','#f0c0b0','#d64a50'][(i+j)%4])}}})
  out.price=S(300,40,(g,w,h)=>{for(let i=0;i<6;i++){box(g,2+i*50,2,46,36,'#fffdf6');box(g,2+i*50,2,46,8,['#c1272d','#1d5fa8'][i%2]);lines(g,7+i*50,17,34,2,7,'#8a8278')}})
  out.bread=S(330,44,(g,w,h)=>{for(let i=0;i<6;i++){round(g,3+i*55,3,49,38,4,'#fbf3e2');lines(g,9+i*55,12,36,3,9,'#7a5a3e')}})
  return out
}
