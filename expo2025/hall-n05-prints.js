// 遊んでい館？と SOLEIL の版面。会期写真で読めた文字だけを、字形を線で起こして描く。写真は貼らない。
// 品書き・価格・説明文は読めないため、行の位置だけを薄い線で残す。人物の写る壁の写真は、空と芝の色だけにする。
import {rnd,box,round,oval,path,text} from './market-west-visit-prints.js'
const INK='#1c1c1e',PAPER='#f4f3ef'
// 遊んでい館の細い角形の文字。横4・縦6の枠の折れ線。
const S={
  A:[[0,6,0,1,1,0,3,0,4,1,4,6],[0,3.7,4,3.7]],C:[[4,0,1,0,0,1,0,5,1,6,4,6]],D:[[0,0,3,0,4,1,4,5,3,6,0,6,0,0]],E:[[4,0,0,0,0,6,4,6],[0,3,3.4,3]],F:[[4,0,0,0,0,6],[0,3,3.4,3]],
  G:[[4,0,1,0,0,1,0,5,1,6,4,6,4,3.2,2.3,3.2]],I:[[2,0,2,6]],L:[[0,0,0,6,4,6]],M:[[0,6,0,0,2,2.4,4,0,4,6]],N:[[0,6,0,0,4,6,4,0]],O:[[0,0,4,0,4,6,0,6,0,0]],P:[[0,6,0,0,4,0,4,3.4,0,3.4]],
  R:[[0,6,0,0,3.6,0,3.6,3,0,3],[1.9,3,4,6]],S:[[4,0,0,0,0,2.7,4,3.3,4,6,0,6]],T:[[0,0,4,0],[2,0,2,6]],U:[[0,0,0,6,4,6,4,0]],W:[[0,0,0,6,2,3.4,4,6,4,0]],X:[[0,0,4,6],[4,0,0,6]],Y:[[0,0,0,2.2,2,3.4,4,2.2,4,0],[2,3.4,2,6]],
  0:[[.4,0,3.6,0,3.6,6,.4,6,.4,0]],2:[[.2,0,3.6,0,3.6,2.8,.2,3.4,.2,6,3.6,6]],5:[[3.6,0,.4,0,.4,2.8,3.6,2.8,3.6,6,.2,6]],'?':[[0,1.2,0,0,4,0,3.7,3,2,3,1.8,4.3],[1.2,5,2.4,5,2.3,6.3,1.1,6.3,1.2,5]],g:[[4,0,0,0,0,3.4,4,3.4,4,0],[4,3.4,4,6,.2,6]]
}
// ロゴの和文。カップの印刷（03_034）の線の折れ点を写した座標。[左,上,幅,高さ] と折れ線。
const J={
  遊:[70,50,305,335,[[108,55,108,115],[70,148,112,148,82,235],[85,278,112,278,92,352],[70,369,372,371],[140,80,368,80],[185,52,185,165,142,332],[196,158,231,161,231,294,192,295],[272,52,272,186],[290,148,335,148,336,190,318,206,326,236,326,314,288,322],[255,240,375,240]]],
  ん:[105,510,252,287,[[205,512,120,782],[165,626,250,628,252,766,268,780,356,780]]],
  で:[98,905,247,275,[[98,912,315,928,332,976,310,986,165,968,148,986,145,1160,160,1172,248,1174],[290,1038,290,1096],[331,1042,331,1099]]],
  い:[470,932,285,280,[[492,935,480,1196,492,1208,578,1210],[742,950,732,1155]]],
  館:[890,930,315,335,[[936,932,905,992],[928,956,1044,964,1026,1000],[968,1000,968,1024],[920,1026,1000,1026,994,1140,920,1140],[930,1083,992,1083],[920,1026,912,1240,922,1252,990,1254,993,1206],[1131,942,1131,972],[1070,1008,1072,972,1190,976,1190,1012],[1086,1040,1152,1040,1150,1110,1086,1110],[1086,1036,1070,1250,1156,1254,1150,1156,1086,1152]]],
  '？':[1272,928,122,315,[[1286,976,1288,936,1382,940,1375,1040,1326,1046,1318,1132],[1290,1165,1331,1166,1325,1229,1285,1227,1290,1165]]]
}
const stroke=(g,lines,at,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='miter';g.miterLimit=3;g.lineCap='butt';for(const l of lines){g.beginPath();for(let i=0;i<l.length;i+=2){const [x,y]=at(l[i],l[i+1]);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}}
// 欧文。h は字の高さ。戻り値は右端。
export function latin(g,s,x,y,h,{w=h*.135,c=INK,gap=1.55,wide=.66}={}){
  for(const q of s){if(q===' '){x+=h*.42;continue}const k=h/6,j=q==='I'?.3:wide;stroke(g,S[q]??[],(a,b)=>[x+(q==='I'?(a-1.6)*k:a*k*j*1.0),y+b*k],w,c);x+=q==='I'?k*gap*1.0:4*k*j+k*gap}
  return x
}
export function logo(g,s,x,y,h,{step=1.12,c=INK}={}){
  for(const q of s){const [l,t,,,lines]=J[q],k=h/335;stroke(g,lines,(a,b)=>[x+(a-l)*k,y+(b-t+(q==='い'||q==='で'?20:0))*k],27*k,c);x+=(q==='い'?320:q==='？'?150:q==='遊'||q==='館'?345:290)*k*step/1.05}
  return x
}
// 図記号。茸形の雲、茶わん形、家形。写真の札に添えられた小さな線画。
const cloud=(g,x,y,k,c=INK)=>{g.strokeStyle=c;g.lineWidth=k*.11;g.lineJoin='round';g.beginPath();g.moveTo(x-k*.55,y+k*.1);g.bezierCurveTo(x-k*.8,y-k*.3,x-k*.35,y-k*.55,x-k*.2,y-k*.42);g.bezierCurveTo(x,y-k*.75,x+k*.45,y-k*.6,x+k*.4,y-k*.35);g.bezierCurveTo(x+k*.8,y-k*.3,x+k*.7,y+k*.15,x+k*.5,y+k*.12);g.lineTo(x+k*.28,y+k*.12);g.lineTo(x+k*.22,y+k*.5);g.moveTo(x-k*.55,y+k*.1);g.lineTo(x-k*.2,y+k*.12);g.lineTo(x-k*.24,y+k*.42);g.moveTo(x,y+k*.12);g.lineTo(x,y+k*.62);g.stroke()}
const faint=(g,x,y,w,n,step,c='#b9b8b3',h=2.2)=>{for(let i=0;i<n;i++)box(g,x,y+i*step,w*(.62+.38*Math.abs(Math.sin(i*2.3+x))),h,c)}
export function prints(p){
  const A={}
  // 段違いの二枚の白い札。上段と下段の文字の左端がずれる。
  const steps=(w,h,rows,mark)=>p.sheet(w,h,(g)=>{rows.forEach(([s,x,y,q,bx,by,bw,bh])=>{box(g,bx,by,bw,bh,PAPER);latin(g,s,x,y,q)});mark?.(g)})
  A.name=p.sheet(640,128,(g)=>{box(g,0,0,640,100,PAPER);box(g,170,98,300,30,PAPER);logo(g,'遊んでい館？',34,18,66,{step:1.34});latin(g,'WIDE LEISURE EXPO 2025',188,103,15,{w:2.1})})
  A.crane=steps(360,128,[['ASONDE',20,16,34,0,0,300,66],['CRANE?',120,78,34,100,62,260,66]],g=>{g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(246,50);g.lineTo(246,34);g.arc(260,34,14,Math.PI,0);g.lineTo(274,50);g.moveTo(260,20);g.lineTo(260,12);g.stroke()})
  A.picnic=steps(330,116,[['PICNIC',18,14,30,0,0,280,58],['SPACE',118,70,30,100,56,200,60]],g=>{g.strokeStyle=INK;g.lineWidth=3.4;g.beginPath();g.moveTo(222,44);g.lineTo(222,20);g.lineTo(254,20);g.lineTo(254,44);g.moveTo(214,20);g.lineTo(262,20);g.stroke()})
  A.mirappa=p.sheet(176,330,g=>{box(g,0,0,72,330,PAPER);box(g,70,132,106,198,PAPER);'MIRA'.split('').forEach((c,i)=>latin(g,c,18,16+i*62,44,{w:6}));latin(g,'PPA',18,268,44,{w:6});cloud(g,122,196,34)})
  A.cafe=p.sheet(220,170,g=>{box(g,0,86,220,84,PAPER);box(g,0,0,150,90,PAPER);latin(g,'g',26,30,44,{w:6});round(g,84,16,28,44,8,INK);round(g,89,21,18,34,5,PAPER);latin(g,'CAFE',26,102,48,{w:6.4})})
  A.slime=steps(420,184,[['SLIME',26,20,50,0,0,300,90],['FACTORY',128,104,50,106,86,314,98]],g=>cloud(g,250,46,40))
  A.mega=p.sheet(700,92,g=>{box(g,0,0,700,92,'#f1f0ec');latin(g,'MEGA CRANE',50,17,58,{w:8,gap:1.9})})
  // 大型機の側面。白い見出しに青緑の線の雲。
  A.cloud=p.sheet(300,54,g=>{box(g,0,0,300,54,'#f1f0ec');for(const [x,y,k] of [[60,30,24],[146,28,26],[238,30,24]])cloud(g,x,y,k,'#5fa3a0')})
  // 入口の右の窓に貼られたカフェの品書き。見出しと写真の並びだけを写し、読めない品名と価格は行の位置だけを残す。
  A.qmenu=p.sheet(250,400,g=>{const L='"Helvetica Neue",Arial,sans-serif',h=(s,x,y)=>text(g,s,x,y,9,INK,{a:'left',w:500,font:L}),cup=(x,y,k,c)=>{path(g,`M${x-k*.36} ${y-k*.5}h${k*.72}l${-k*.1} ${k}h${-k*.52}Z`,c);box(g,x-k*.4,y-k*.56,k*.8,k*.1,'#d9d4c8')}
    box(g,0,0,250,400,'#fbfaf7');text(g,'Q CAFE',125,28,25,INK,{w:300,font:L});text(g,'MENU',125,50,11,INK,{w:400,font:L})
    h('HOT DRINK',16,76);h('ICE DRINK',98,76);faint(g,16,90,62,6,8.5,'#a9a7a1',1.6);faint(g,98,90,62,6,8.5,'#a9a7a1',1.6);cup(190,112,34,'#7b4a2c');cup(224,112,34,'#a9743f')
    h('GELATO',16,160);for(let i=0;i<5;i++){const x=16+i*45;round(g,x,168,40,56,3,['#e6f0f2','#f6efd9','#e9f1e0','#f4e6ea','#e8edf4'][i]);cup(x+20,204,22,'#f2eee4');for(const [u,c] of [[-5,['#9fc6d8','#f1dc9a','#b9d59b','#f0b9c6','#d8443c'][i]],[5,['#f7f5ef','#d9b25a','#f7f5ef','#f7f5ef','#3f74b8'][i]]])oval(g,x+20+u,190,7,8,c);faint(g,x+5,216,30,2,4,'#a9a7a1',1.4)}
    h('DORAYAKI',16,246);h('PASTA',98,246);round(g,16,256,70,48,3,'#eee7da');oval(g,40,274,15,9,'#a5673a');oval(g,60,286,15,9,'#8f5630');for(const [x,c] of [[98,'#e2c98c'],[170,'#c98a4a']]){round(g,x,256,64,48,3,'#e9ecef');oval(g,x+32,281,26,17,'#fbfbfa');oval(g,x+32,281,18,11,c);for(let i=0;i<14;i++)oval(g,x+20+rnd(i+x)*24,274+rnd(i*3)*14,2.4,1.6,['#f3e4b4','#7b8f3f','#b5512f'][i%3])}
    faint(g,16,314,66,2,8,'#a9a7a1',1.6);faint(g,98,314,60,2,8,'#a9a7a1',1.6);faint(g,170,314,60,2,8,'#a9a7a1',1.6);faint(g,16,346,150,4,8,'#bdbbb5',1.5);for(let i=0;i<5;i++)round(g,180+i*11,368,8,8,2,'#8d8b86')})
  // 仕切りの大きな題字。遊・ん を縦に、でい館？ を横に並べる。
  A.board=p.sheet(640,470,g=>{box(g,0,0,640,470,'#f2f1ed');const q=(s,x,y,h)=>logo(g,s,x,y,h);q('遊',44,46,116);q('ん',58,190,112);q('で',54,328,108);q('い',188,330,104);q('館',344,322,118);q('？',500,322,112);latin(g,'WIDE LEISURE EXPO 2025',268,176,27,{w:3.6})})
  // 壁の横長の写真。青空と芝の色だけを残し、人物は描かない。
  A.sky=p.sheet(520,150,g=>{const q=g.createLinearGradient(0,0,0,118);q.addColorStop(0,'#a9cfe8');q.addColorStop(.6,'#d4e5ee');q.addColorStop(1,'#eef1ea');box(g,0,0,520,150,q);box(g,0,116,520,34,'#8fb63c');for(let i=0;i<260;i++){g.strokeStyle=i%3?'#a7c852':'#739a2c';g.lineWidth=1.4;const x=i*2+Math.sin(i*7)*2;g.beginPath();g.moveTo(x,150);g.lineTo(x+Math.sin(i*3)*3,112+Math.abs(Math.sin(i*5))*8);g.stroke()}})
  // スライムの壁。白から淡い緑の地に黄色い帯、色の輪郭の雲形の枠。
  A.wave=p.sheet(620,560,g=>{const q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,'#eef2ea');q.addColorStop(.7,'#f2f4e6');q.addColorStop(1,'#e2edc8');box(g,0,0,620,560,q);g.fillStyle='#f5e08e';g.beginPath();g.moveTo(0,190);g.bezierCurveTo(120,210,150,270,240,250);g.bezierCurveTo(330,230,360,170,440,200);g.bezierCurveTo(520,230,560,300,620,200);g.lineTo(620,280);g.bezierCurveTo(560,370,500,300,440,270);g.bezierCurveTo(360,240,330,330,240,320);g.bezierCurveTo(150,310,110,260,0,250);g.fill()
    g.strokeStyle='#ffffffaa';g.lineWidth=2;for(let i=0;i<40;i++){const x=(i*97)%620,y=(i*61)%420;g.beginPath();g.moveTo(x,y);g.lineTo(x+22,y-14);g.stroke()}
    for(const [x,y,r,c] of [[230,170,24,'#e98f7f'],[290,150,34,'#e98f7f'],[265,215,34,'#e98f7f'],[205,262,46,'#b9cbe6'],[305,268,34,'#b9cbe6'],[372,300,40,'#eecb52'],[215,340,32,'#eecb52'],[285,340,40,'#a9cf9a'],[360,385,46,'#a9cf9a'],[225,410,44,'#a9cf9a'],[322,428,26,'#eecb52']]){g.strokeStyle=c;g.lineWidth=6;g.fillStyle='#fbfaf4';g.beginPath();for(let i=0;i<=30;i++){const a=i/30*Math.PI*2,k=r*(1+.16*Math.cos(a*3+x));i?g.lineTo(x+k*1.15*Math.cos(a),y+k*.86*Math.sin(a)):g.moveTo(x+k*1.15*Math.cos(a),y+k*.86*Math.sin(a))}g.fill();g.stroke()}
    round(g,412,196,54,64,14,'#f8efc4');faint(g,422,206,34,4,13,'#8c8a80',3)})
  A.stand=p.sheet(200,280,g=>{box(g,0,0,200,280,'#e9d8d2');for(const [x,y,r,c] of [[8,8,40,'#a9c4d4'],[190,30,34,'#e6a593'],[10,262,36,'#e6a593'],[176,268,40,'#a9c4d4']])oval(g,x,y,r,r*.7,c);latin(g,'SLIME',58,28,24,{w:3.4});latin(g,'FACTORY',34,60,24,{w:3.4});faint(g,34,98,132,3,8,'#a59a98');for(let i=0;i<3;i++){round(g,28+i*52,132,42,40,5,['#dbe6ea','#f0dfa8','#e8c0b4'][i]);faint(g,28+i*52,180,42,3,7,'#a59a98')}faint(g,34,214,132,4,9,'#b0a5a2')})
  // カフェの奥の壁の品書き。行だけ。
  A.menu=p.sheet(520,130,g=>{for(const [x,w] of [[0,150],[176,150],[352,168]]){box(g,x,0,w,130,'#f7f6f2');for(let c=0;c<3;c++)faint(g,x+12+c*w/3.1,16,w/4.2,9,11.5,'#c3c1ba')}})
  A.poster=p.sheet(230,96,g=>{const q=g.createLinearGradient(0,0,230,96);q.addColorStop(0,'#dff1f6');q.addColorStop(.5,'#5fb4d8');q.addColorStop(1,'#eaf5f4');box(g,0,0,230,96,q);round(g,14,16,96,18,5,'#ffffffcc');round(g,14,42,70,34,6,'#ffffff99');for(let i=0;i<4;i++)oval(g,132+i*24,60,10,15,['#f3d2d6','#cfe3ef','#f4ecc9','#d9ead0'][i])})
  // SOLEIL。店名は外階段の協会案内板の表記に合わせた白い文字。店先の現物の看板は未確認。
  A.soleil=p.sheet(620,104,g=>{box(g,0,0,620,104,'#2e3033');oval(g,54,52,34,34,'#f3f3f1');g.fillStyle='#2e3033';for(const x of [41,45.5,50])g.fillRect(x-1.2,32,2.4,14);g.fillRect(39.8,44,11.4,4);g.fillRect(43.6,46,3.6,28);g.beginPath();g.moveTo(61,30);g.quadraticCurveTo(69,38,67,54);g.lineTo(64.4,54);g.lineTo(64.4,74);g.lineTo(61,74);g.fill();text(g,'SOLEIL EXPO2025 STORE',350,54,38,'#f3f3f1',{font:'"Hiragino Sans","Noto Sans JP",Arial,sans-serif',w:500,max:486})})
  A.yellow=p.sheet(90,120,g=>{box(g,0,0,90,120,'#e9c437');round(g,12,14,66,34,5,'#f7e8a0');faint(g,14,62,62,5,10,'#a58515',3)})
  A.blue=p.sheet(90,120,g=>{box(g,0,0,90,120,'#4aa5d4');oval(g,45,50,24,20,'#f1cf4a');faint(g,16,86,58,3,9,'#d9eef7',3)})
  return A
}
