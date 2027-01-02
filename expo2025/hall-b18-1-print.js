// らぽっぽファームの印刷物。会期中の写真から読めた文字と値段だけを入れ、料理は形と色を描き起こす。写真は使わない。
// 会期の限定焼き菓子（公式キャラクターの形）は絵にせず、献立の文字だけを残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
export const SIZE=2048
const px={
  board:[0,0,440,1040],food:[448,0,880,568],sweets:[448,576,880,568],poster:[1336,0,704,610],
  one:[1336,620,170,190],three:[1514,620,170,190],exit:[1692,620,250,350],
  tall:[0,1050,330,900],scriptA:[340,1160,1100,210],scriptB:[340,1380,1100,210],
  gold:[1336,980,640,160],cup:[1450,1160,400,180],soda:[1450,1350,300,150]
}
// 図版の端のにじみを避けて2画素内側を使う。
export const R=Object.fromEntries(Object.entries(px).map(([k,[x,y,w,h]])=>[k,[(x+2)/SIZE,(y+2)/SIZE,(x+w-2)/SIZE,(y+h-2)/SIZE]]))
const SANS='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif',SERIF='"Times New Roman","Hiragino Mincho ProN","Yu Mincho",serif',BRUSH='"Klee One","Hiragino Mincho ProN","Yu Mincho",serif',SCRIPT='"Snell Roundhand","Brush Script MT","Segoe Script",cursive'
const WINE='#a51f3a',INK='#2b2320',TAU=Math.PI*2

export function draw(c){
  let seed=7
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  const text=(s,x,y,size,color=INK,{font=SANS,weight='700',align='left',width,edge,line=6}={})=>{
    c.font=`${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='alphabetic';c.lineJoin='round'
    if(edge){c.lineWidth=line;c.strokeStyle=edge;c.strokeText(s,x,y,width)}
    c.fillStyle=color;c.fillText(s,x,y,width)
  }
  const oval=(x,y,a,b,color,turn=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,turn,0,TAU);c.fill()}
  const slab=(x,y,w,h,r,color,rim)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(rim){c.strokeStyle=rim;c.stroke()}}
  const clip=(k,work)=>{const [x,y,w,h]=px[k];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);work(w,h);c.restore()}
  const wood=(w,h,base,dark,lane,flat)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h);c.strokeStyle=dark
    const n=Math.ceil((flat?h:w)/lane)
    for(let i=0;i<n;i++){
      c.globalAlpha=.55;c.lineWidth=2;c.beginPath();flat?(c.moveTo(0,i*lane),c.lineTo(w,i*lane)):(c.moveTo(i*lane,0),c.lineTo(i*lane,h));c.stroke()
      for(let j=0;j<9;j++){
        const q=(i+rnd())*lane,d=(rnd()-.5)*lane*.4;c.globalAlpha=.09+.12*rnd();c.lineWidth=1+rnd()*2.4;c.beginPath()
        flat?(c.moveTo(0,q),c.bezierCurveTo(w*.3,q+d,w*.6,q-d,w,q+d*.4)):(c.moveTo(q,0),c.bezierCurveTo(q+d,h*.3,q-d,h*.6,q+d*.4,h));c.stroke()
      }
    }
    c.globalAlpha=1
  }
  // ---- 品物 ----
  const berry=(x,y,r,turn=0)=>{
    c.save();c.translate(x,y);c.rotate(turn);c.fillStyle='#cf2436';c.beginPath();c.moveTo(0,r*1.15);c.bezierCurveTo(-r*1.3,r*.2,-r*.95,-r,0,-r*.78);c.bezierCurveTo(r*.95,-r,r*1.3,r*.2,0,r*1.15);c.fill()
    c.fillStyle='#f0c26a';for(const [a,b] of [[-.4,-.25],[.35,-.3],[0,.1],[-.35,.35],[.35,.35]]){c.beginPath();c.arc(a*r,b*r,Math.max(.7,r*.07),0,TAU);c.fill()}
    c.restore()
  }
  const cream=(x,y,a,b,tone='#f6efe6')=>{oval(x,y,a,b,tone);c.strokeStyle='rgba(150,120,110,.35)';c.lineWidth=Math.max(1,a*.07);for(let i=-1;i<2;i++){c.beginPath();c.ellipse(x,y+i*b*.4,a*.75,b*.28,.1,0,Math.PI);c.stroke()}}
  const cube=(x,y,r,color)=>{c.save();c.translate(x,y);c.rotate((rnd()-.5)*.5);c.fillStyle=color;c.fillRect(-r,-r*.85,r*2,r*1.7);c.fillStyle='rgba(255,225,190,.25)';c.fillRect(-r,-r*.85,r*2,r*.5);c.restore()}
  const wedge=(x,y,r)=>{oval(x,y,r*1.05,r*.7,'#c33a35',.15);oval(x+r*.12,y-r*.1,r*.9,r*.52,'#f5e2a8',.15)}
  const chip=(x,y,l,w,turn)=>{oval(x,y,w,l,'#d59a35',turn);oval(x,y,w*.8,l*.88,'#f0c558',turn)}
  // kind: b いちご、a りんご、p おいも、m 全部
  const parfait=(x,base,h,w,kind='m')=>{
    const jar=h*.2,top=base-h,pick={b:'bbb',a:'apa',p:'ppp',m:'bpa'}[kind],n=Math.round((h-jar)/(w*.34))
    oval(x,base-jar*.5,w*.62,jar*.52,'#d9dedc');slab(x-w*.4,base-jar*1.12,w*.8,jar*.5,4,'#e8eceb')
    oval(x,base-jar*.18,w*.52,jar*.17,'#6a4327');oval(x,base-jar*.45,w*.54,jar*.18,'#f5efe6');oval(x,base-jar*.75,w*.44,jar*.16,kind==='b'?'#b9243a':'#d8a852')
    for(let i=0;i<n;i++){const y=base-jar-w*.1-i*w*.34;for(const s of [-1,1]){const q=pick[(i+(s>0))%3];q==='b'?berry(x+s*w*.27,y,w*.2):q==='a'?wedge(x+s*w*.27,y,w*.2):cube(x+s*w*.27,y,w*.17,'#74402a')}}
    c.strokeStyle='#fbf6ee';c.lineWidth=w*.2;c.lineCap='round';c.beginPath();c.moveTo(x,base-jar*.9);for(let i=0;i<=8;i++)c.lineTo(x+(i%2?1:-1)*w*.03,base-jar-(h-jar-w*.4)*i/8);c.stroke()
    cream(x,top+w*.42,w*.36,w*.2);kind==='p'?cube(x,top+w*.16,w*.2,'#74402a'):kind==='a'?wedge(x,top+w*.16,w*.24):berry(x,top+w*.16,w*.25,.3)
  }
  const cone=(x,y,h,tone='#eadff0')=>{c.fillStyle='#d58d3e';c.beginPath();c.moveTo(x-h*.2,y-h*.5);c.lineTo(x+h*.2,y-h*.5);c.lineTo(x+h*.04,y);c.lineTo(x-h*.04,y);c.fill();cream(x,y-h*.55,h*.24,h*.12,tone);cream(x,y-h*.7,h*.19,h*.1,'#fbf4e4');cream(x,y-h*.83,h*.12,h*.08,tone)}
  const ice=(x,y,r,tone,chips=1)=>{for(let i=0;i<chips;i++)chip(x+r*(.75+i*.2),y-r*.75,r*.55,r*.17,.5+i*.2);oval(x,y-r*.25,r,r*.8,'#f7f3f1');for(let i=0;i<40;i++){const a=rnd()*TAU,q=Math.sqrt(rnd());oval(x+Math.cos(a)*q*r*.82,y-r*.4+Math.sin(a)*q*r*.52,r*.09,r*.06,tone,a)}slab(x-r*.92,y+r*.2,r*1.84,r*.5,r*.16,'#d99a52');oval(x,y+r*.22,r*.92,r*.13,'#e8b876')}
  const pizza=(x,y,r,kind)=>{oval(x,y,r,r*.62,'#c98b45');oval(x,y,r*.88,r*.53,['#d9622f','#cf5a35','#efc353'][kind]);for(let i=0;i<16;i++){const a=rnd()*TAU,q=Math.sqrt(rnd())*.72;oval(x+Math.cos(a)*q*r,y+Math.sin(a)*q*r*.6,r*.12,r*.07,[['#f5e8c0','#3e6a35','#b3283a'],['#b3283a','#e79a92','#f5e8c0'],['#f7dd86','#d3714f','#f4cf62']][kind][i%3],a)}}
  const fries=(x,y,s,top='#f5efdf')=>{for(let i=0;i<9;i++){c.save();c.translate(x+(i-4)*s*.1,y-s*.35);c.rotate((i-4)*.09);c.fillStyle=i%2?'#cf8a33':'#e2a446';c.fillRect(-s*.045,-s*.55,s*.09,s*.7);c.restore()}chip(x-s*.17,y-s*.85,s*.33,s*.14,-.14);chip(x+s*.17,y-s*.83,s*.33,s*.14,.16);for(let i=0;i<14;i++)oval(x+(rnd()-.5)*s*.6,y-s*.45+(rnd()-.5)*s*.3,s*.06,s*.035,top,rnd()*3)
    c.fillStyle='#f8f4ec';c.beginPath();c.moveTo(x-s*.46,y-s*.32);c.lineTo(x+s*.46,y-s*.32);c.lineTo(x+s*.3,y+s*.36);c.lineTo(x-s*.3,y+s*.36);c.fill();for(let i=0;i<9;i++)oval(x-s*.3+(i%5)*s*.15,y-s*.16+Math.floor(i/5)*s*.24,s*.05,s*.03,i%3?'#b7334a':'#8b8f55',i);oval(x-s*.52,y-s*.02,s*.17,s*.12,'#f0eee8');oval(x-s*.52,y-s*.04,s*.13,s*.08,'#a93424')}
  const plate=(x,y,r,kind)=>{oval(x,y,r,r*.45,'#b98247');oval(x,y-r*.03,r*.92,r*.39,'#dcae70');chip(x+r*.55,y-r*.75,r*.42,r*.13,.3);cream(x+r*.4,y-r*.42,r*.27,r*.24,kind?'#e9dfee':'#f4ece2');slab(x-r*.42,y-r*.27,r*.55,r*.25,r*.08,'#d9a14e');kind===1?berry(x-r*.15,y-r*.42,r*.16):kind===2?wedge(x-r*.15,y-r*.36,r*.18):oval(x-r*.45,y-r*.15,r*.24,r*.16,'#c98e2f',.2);cube(x-r*.62,y-r*.08,r*.08,'#74402a')}
  const jar=(x,y,s,red)=>{slab(x-s*.38,y-s,s*.76,s,s*.12,'#dfe7e6');slab(x-s*.34,y-s*.8,s*.68,s*.76,s*.1,red?'#e7a4aa':'#efe3b6');for(let i=0;i<8;i++){const a=x+(rnd()-.5)*s*.44,b=y-s*(.18+.55*rnd());red?berry(a,b,s*.12):wedge(a,b,s*.13)}slab(x-s*.32,y-s*1.08,s*.64,s*.12,3,'#cbd2d1')}
  const leaf=(x,y,r,turn,color)=>{c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=color;c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.75,r,0);c.quadraticCurveTo(0,r*.75,-r,0);c.fill();c.restore()}
  const foliage=(x,y,s)=>{for(let i=0;i<11;i++)leaf(x+(rnd()-.5)*s*1.7,y+(rnd()-.5)*s*.8,s*.3,rnd()*3,['#7fb24a','#a3cb67','#5f9440'][i%3])}
  const spud=(x,y,l,turn)=>{oval(x,y,l,l*.36,'#a83a5b',turn);oval(x-l*.1,y-l*.08,l*.7,l*.16,'#c45f7c',turn)}
  const apple=(x,y,r)=>{oval(x,y,r,r*.94,'#cc2c33');oval(x-r*.3,y-r*.3,r*.3,r*.22,'#e76d62',-.5);c.strokeStyle='#5a3a24';c.lineWidth=r*.12;c.beginPath();c.moveTo(x,y-r*.8);c.lineTo(x+r*.1,y-r*1.2);c.stroke();leaf(x+r*.4,y-r*1.05,r*.38,-.4,'#6fa443')}
  const no=(n,x,y,s=1)=>{c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.arc(x,y,11*s,0,TAU);c.stroke();text(String(n),x,y+5*s,13*s,INK,{align:'center',weight:'600'})}
  const yen=(s,x,y,size=20,align='left')=>text('¥'+s,x,y,size,WINE,{align,weight:'800'})

  // ---- 入口の立て看板 ----
  clip('board',(w,h)=>{
    wood(w,h,'#5e3c28','#24140c',62)
    for(const [x,y] of [[22,22],[w-22,22]]){oval(x,y,10,10,'#d8d8d4');oval(x,y,5,5,'#3a2a20')}
    const X=w/2,Y=212
    oval(X,Y,150,150,'#f6f4f2')
    for(let i=0;i<46;i++){const a=i/46*TAU;leaf(X+Math.cos(a)*(166+8*(i%3)),Y+Math.sin(a)*(166+8*(i%3)),21,a+1.2+(i%2)*.8,['#79ad55','#9cc777','#5c9348','#8dbb93'][i%4])}
    for(const [a,k] of [[-2.35,'s'],[-.95,'a'],[-.2,'b'],[.35,'s'],[1.05,'a'],[1.95,'A'],[2.65,'b'],[3.1,'s']]){const x=X+Math.cos(a)*168,y=Y+Math.sin(a)*168;k==='s'?spud(x,y,34,a+1.3):k==='b'?berry(x,y,22,.2):apple(x,y,k==='A'?29:20)}
    c.strokeStyle='#8d2a3c';c.lineWidth=2;c.beginPath();c.ellipse(X+10,Y-92,38,13,-.3,0,TAU);c.stroke();for(const [x,y] of [[X-52,Y-98],[X-38,Y-82],[X+62,Y-86],[X+50,Y-68]]){c.beginPath();c.arc(x,y,9,0,TAU);c.stroke()}
    text('らぽっぽ',X,Y+8,62,WINE,{font:BRUSH,align:'center',weight:'600'});text('ファーム',X,Y+54,38,WINE,{font:BRUSH,align:'center',weight:'600'})
    text('Sweetpotato, Strawberry and Apples’ Farm to the table',X,Y+80,13,WINE,{font:SCRIPT,align:'center',weight:'400',width:260});text('Lapoppo Farm  Since 1970',X,Y+106,16,'#7b2a35',{font:SERIF,align:'center',weight:'400'})
    parfait(82,986,560,92,'m')
    fries(224,524,82);cone(352,540,120);ice(226,660,62,'#cc4a5b');plate(356,672,72,0);pizza(262,800,102,2);plate(352,940,80,2);jar(222,972,74,true)
    text('good!',306,566,32,'#fff',{font:SANS,weight:'800'});text('Yummy!',212,884,28,'#fff',{weight:'800'})
    c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';for(const [x,y] of [[40,404],[56,398],[396,408],[408,416]]){c.beginPath();c.arc(x,y,18,2.4,3.6);c.stroke()}
  })
  // ---- 上段の献立 ----
  clip('food',(w,h)=>{
    wood(w,h,'#a98253','#5f4123',56,true);c.fillStyle='#f3ede0';c.fillRect(20,20,w-40,h-40);foliage(w-62,42,52);foliage(54,h-36,46)
    text('Sweet Potato Pizza',34,62,42,WINE,{font:SERIF,weight:'500',width:310});text('やきいもパウダーを練りこんだもっちりピザ生地を使用しております',40,84,12,INK,{weight:'500',width:256})
    yen('1,800',326,92,25);text('各',310,90,13,WINE);pizza(98,140,72,0);pizza(224,140,66,1);pizza(352,146,68,2)
    no(1,42,212);text('おいも豚ベーコン',60,208,15,INK,{width:110});text('マルゲリータ',60,226,15,INK);no(2,194,212);no(3,298,212);text('コグマベーコンチーズ',316,216,15,INK,{width:130})
    text('安納芋を食べて育った旨みあふれる国産黒豚です',96,262,16,INK,{font:SERIF,weight:'600',width:310})
    text('Set Menu',36,320,38,WINE,{font:SERIF,weight:'500'});text('セットメニュー',190,318,13,WINE);text('Aセット',48,352,24,WINE)
    text('おいもフライドポテト＆ポークフリット',50,378,16,INK,{width:250});text('・ドリンクセット',46,408,12,INK,{width:88});yen('1,380',136,410,18);text('・ビールセット',212,408,12,INK,{width:76});yen('1,800',290,410,18)
    fries(384,360,82,'#8a4a2c');text('Bセット',48,454,24,WINE);text('ペアセット',50,478,16);text('ピザorロコモコ・',160,462,12);text('ポテト＆ポークフリット・おさつどーなつ',160,478,12,INK,{width:190})
    text('・ドリンクセット',60,516,12,INK,{width:92});yen('4,360',156,518,18);text('・ビールセット',60,540,12,INK,{width:92});yen('5,200',156,542,18);pizza(292,522,52,0);fries(368,520,48);oval(420,504,16,16,'#7a4c2a');oval(430,526,15,15,'#c58b3c')
    text('Food',502,62,40,WINE,{font:SERIF,weight:'500'});text('フード',588,58,13,WINE);oval(676,54,25,25,WINE);text('甘熟',676,46,10,'#fff',{align:'center'});text('紅はるか',676,58,10,'#fff',{align:'center'});text('使用',676,70,10,'#fff',{align:'center'})
    fries(480,122,66);fries(520,176,66,'#c25a3a');text('おいもフライドポテト',556,96,17,INK,{width:150})
    ;['ケチャップ','はちみつバター','Wチーズ（はちみつ）','メキシカン（チーズソース）'].forEach((s,i)=>{no(4+i,578,120+i*28,.8);text(s,592,125+i*28,14,INK,{width:125})})
    text('各',584,240,13,WINE);yen('800',600,242,24);no(8,722,92);text('ロコモコ',738,97,17);oval(778,152,66,32,'#5a4436');oval(778,148,60,27,'#ece7dc');oval(754,146,24,15,'#6b3a24');oval(792,150,20,13,'#fbf7ee');oval(792,149,8,7,'#eba52c');yen('1,800',760,212,20)
    no(12,722,236,.8);text('おさつどーなつ（6個入）',734,240,13,INK,{width:120});yen('800',806,258,15);['カスタード','チョコ','ベーコンチーズ'].forEach((s,i)=>text('・'+s,728,262+i*18,11,INK,{width:70}));for(const [x,y,q] of [[818,286,'#7a4c2a'],[838,290,'#c58b3c'],[826,304,'#a96a33']])oval(x,y,12,12,q)
    fries(486,332,58);fries(588,332,58,'#8a4a2c');fries(688,332,58,'#f0c558');[['9','ポテト＆フリット','1,000',462],['10','ポークフリット','800',564],['11','おいもチップ','800',664]].forEach(([n,s,p,x])=>{yen(p,x+16,376,17);no(n,x,394,.8);text(s,x+12,398,12,INK,{width:76})})
    no(13,740,330,.8);text('安納黒豚カレーパン',754,335,13,INK,{width:104});yen('500',806,356,15);oval(804,384,36,20,'#8a532b',-.15);oval(812,382,20,9,'#4a2a18',-.15)
    text('Drink',468,448,38,WINE,{font:SERIF,weight:'500'});slab(568,424,150,24,5,WINE);text('フードセットで¥100引き',643,441,12,'#fff',{align:'center',width:134})
    slab(478,470,34,64,4,'#c87a28');slab(478,462,34,14,4,'#f8f2e4');slab(606,468,32,66,4,'#ecd989')
    text('アルコール',520,470,13,WINE);text('ビール',520,490,13);yen('900',556,506,17);text('ハイボール',520,524,13);yen('700',556,540,17);text('ノンアルコールビール',470,556,11,INK,{width:90});yen('750',566,557,14)
    text('ソフトドリンク',652,470,14,WINE);text('各',778,470,12,WINE);yen('480',792,472,19)
    ;[['コカ・コーラ','コカコーラゼロ','ジンジャーエール','コーヒー（HOT・ICE）'],['スプライト','メロンソーダ','カルピスソーダ'],['カルピス','オレンジ100%','ウーロン茶']].forEach((l,i)=>l.forEach((s,j)=>text(s,648+i*74,492+j*19,11,INK,{width:i>1?62:70})))
  })
  // ---- 甘い物の献立（入口の画架と窓の間） ----
  clip('sweets',(w,h)=>{
    wood(w,h,'#ab8a58','#694a28',56,true);c.fillStyle='rgba(244,238,232,.92)';c.beginPath();c.moveTo(352,20);c.lineTo(590,20);c.lineTo(704,h);c.lineTo(352,h);c.fill();c.fillStyle='rgba(232,214,166,.86)';c.beginPath();c.moveTo(590,20);c.lineTo(w-14,20);c.lineTo(w-14,h);c.lineTo(704,h);c.fill();foliage(w-50,30,54);foliage(56,h-30,50)
    text('Sweets',36,56,44,WINE,{font:SERIF,weight:'500',edge:'#fff'});text('スイーツ',172,54,13,WINE)
    slab(32,64,204,154,8,'#f8f3ea');slab(238,34,110,140,8,'#f8f3ea');slab(32,228,316,166,8,'#f8f3ea');slab(32,404,316,140,8,'#f8f3ea')
    cone(56,202,116);cone(88,210,106,'#e9b9c2');no(14,108,84);text('プレミアム',124,86,16);text('ソフトクリーム',124,104,16,INK,{width:106});yen('800',166,136,21);text('・おいも・バニラ・ミックス',104,160,12,INK,{width:128});text('・いちご・りんご・ミックス',104,192,12,INK,{width:128})
    for(let i=0;i<7;i++)i%2?oval(254,52+i*17,9,9,'#f2d8d6'):berry(254,52+i*17,10);no(15,278,52);text('いちご串',291,57,15,INK,{width:54});yen('600',284,90,18)
    slab(238,180,110,40,6,'#f8f3ea');text('ミャクミャク焼き',243,196,12,INK,{width:98});text('トッピング',243,212,11);text('+¥120',300,213,13,WINE)
    text('かき氷',280,256,18);ice(70,262,30,'#f1dc9a');ice(116,298,32,'#5d8b3c',2);ice(72,352,38,'#cc4a5b');oval(44,322,20,20,WINE);text('ソフト',44,316,9,'#fff',{align:'center'});text('クリーム',44,327,9,'#fff',{align:'center'});text('入り',44,338,9,'#fff',{align:'center'})
    ;[['16','おいもいちご','1,800'],['17','おいもりんご','1,400'],['18','おいも抹茶','1,500']].forEach(([n,s,p],i)=>{no(n,190,284+i*38,.9);text(s,204,289+i*38,15);text(['sweet potato & strawberry','sweet potato & apple','sweet potato & green tea'][i],204,297+i*38,7,INK,{weight:'400'});yen(p,276,306+i*38,17)});text('霧島氷',138,346,15,'#3f79b4');text('使用',146,362,15,'#3f79b4')
    text('ごろごろフルーツソーダ',62,426,17,INK,{width:160});yen('800',270,428,19);no(19,44,444,.8);text('いちご',56,449,14);no(20,124,444,.8);text('りんご',136,449,14);jar(76,536,72,true);jar(148,536,72,false);['スプライト','カルピス','カルピスソーダ','青森県産りんごジュース'].forEach((s,i)=>text('・'+s,200,452+i*22,13,INK,{width:140}))
    text('Big!!',372,76,48,WINE,{weight:'900',edge:'#fff',line:9});c.strokeStyle=WINE;c.lineWidth=2;slab(522,36,176,30,3,'#f8f3ea',WINE);text('15:00から販売♪',610,58,19,WINE,{align:'center'});oval(752,54,38,28,'#fbf8f2');text('ドリンク',752,50,15,WINE,{align:'center'});text('付き',752,68,15,WINE,{align:'center'})
    c.strokeStyle=WINE;c.lineWidth=5;c.beginPath();c.moveTo(368,96);c.lineTo(392,96);c.moveTo(380,96);c.lineTo(380,534);c.moveTo(368,534);c.lineTo(392,534);c.stroke();c.save();c.translate(374,322);c.rotate(Math.PI/2);text('40cm',0,0,24,WINE,{align:'center',edge:'#fff'});c.restore()
    parfait(430,534,444,66,'m');parfait(492,318,226,38,'b');parfait(538,342,216,38,'p');parfait(584,316,222,38,'a');parfait(642,344,132,38,'b');text('short',612,194,21,WINE,{weight:'800',edge:'#fff'});c.lineWidth=3;c.beginPath();c.moveTo(614,206);c.lineTo(614,342);c.stroke();text('20cm',612,284,13,WINE,{align:'center',edge:'#fff'})
    no(21,484,374);text('おいもといちごとりんごの',500,372,16,INK,{width:168});text('プレミアムツリーパフェ',500,392,16,INK,{width:160});text('Sweet potato & strawberry & apple parfait',500,403,8,INK,{weight:'400',width:158});text('BIG',500,424,13);yen('4,200',528,426,21)
    ;[['おいもといちごのツリーパフェ',22,'5,500',23,'2,200'],['おいもとりんごのツリーパフェ',24,'3,400',25,'1,800'],['おいもづくしのツリーパフェ',26,'3,400',27,'1,800']].forEach(([s,a,p,q,r],i)=>{const y=448+i*41;text('・'+s,492,y,13,INK,{width:160});no(a,484,y+17,.85);text('BIG',498,y+22,12);yen(p,523,y+23,17);no(q,604,y+17,.85);text('short',616,y+21,11);yen(r,650,y+22,12)})
    ;[[28,'らぽっぽ','おいもプレート',98,0,648],[29,'おいもといちごの','プレミアムプレート',176,1,692],[30,'おいもとりんごの','プレミアムプレート',316,2,690]].forEach(([n,a,b,y,k,x])=>{no(n,x,y);text(a,x+15,y+4,14,INK,{width:104});text(b,x+15,y+21,14,INK,{width:104});yen('2,200',x+4,y+(k?58:46),18);plate(826,y+(k?82:44),42,k)})
    slab(714,456,152,96,4,'#f8f3ea');text('こちらのドリンクからお選びください！',790,472,10,WINE,{align:'center',width:140});['コカ・コーラ','コカコーラゼロ','ジンジャーエール','コーヒー(HOT・ICE)','スプライト','メロンソーダ'].forEach((s,i)=>text('・'+s,718,486+i*12.4,10,INK,{width:72}));['カルピスソーダ','カルピス','オレンジ100%','ウーロン茶'].forEach((s,i)=>text('・'+s,792,488+i*14,10,INK,{width:72}))
  })
  // ---- 桃色の横断幕と、扉の左の縦の幕 ----
  const pink=(w,h)=>{c.fillStyle='#eeb2b6';c.fillRect(0,0,w,h);for(let i=0;i<9;i++){c.globalAlpha=.22;c.fillStyle=i%2?'#f7d3d0':'#e394a0';c.beginPath();const x=w*(i/8-.2);c.moveTo(x,0);c.lineTo(x+w*.2,0);c.lineTo(x+w*.45,h);c.lineTo(x+w*.12,h);c.fill()}c.globalAlpha=1}
  clip('poster',(w,h)=>{
    pink(w,h);text('Eat your',34,96,74,'#fff',{font:SERIF,weight:'500'});text('heart out!!',30,172,74,'#fff',{font:SERIF,weight:'500'})
    ice(206,404,128,'#6b9440',2);fries(500,430,236);plate(292,546,132,1);pizza(566,560,112,2)
  })
  clip('tall',(w,h)=>{pink(w,h);for(let i=0;i<13;i++)leaf((i*83)%w,30+i*66,16,i,'#d9566f');parfait(92,850,640,78,'b');parfait(172,790,620,78,'m');parfait(252,850,640,78,'a')})
  // ---- 札 ----
  const tag=(k,n,s)=>clip(k,(w,h)=>{c.fillStyle='#a81c29';c.fillRect(0,0,w,h);c.strokeStyle='#f3e6e0';c.lineWidth=5;c.beginPath();c.arc(w/2,s?76:h/2-4,58,0,TAU);c.stroke();text(n,w/2,(s?76:h/2-4)+34,96,'#fff',{align:'center',font:SERIF});if(s)text(s,w/2,170,27,'#fff',{align:'center',width:w-20})})
  tag('one','1','CASHIER');tag('three','3','')
  clip('exit',(w,h)=>{c.fillStyle='#f6efe9';c.fillRect(0,0,w,h);c.fillStyle='#b5475d';c.fillRect(0,0,w,74);c.fillRect(0,h-20,w,20);text('出口専用',w/2,140,52,INK,{align:'center',width:w-24});text('EXIT ONLY',w/2,180,30,INK,{align:'center',width:w-40});spud(w/2-32,252,44,-.3);berry(w/2+44,240,24,.2);apple(w/2+20,286,24)})
  // ---- 果樹の網の赤い筆記体 ----
  for(const [k,s,z] of [['scriptA','Lapoppo',178],['scriptB','farm to the table',138]])clip(k,(w,h)=>text(s,k==='scriptA'?44:80,150,z,'#d2374a',{font:SCRIPT,weight:'700',edge:'#f7efe8',line:14,width:w-100}))
  clip('gold',(w,h)=>{c.fillStyle='#f5efe2';c.fillRect(0,0,w,h);c.fillStyle='#8c2f4a';c.fillRect(0,0,w,10);spud(82,84,58,-.35);text('Sweet Potato  茨城県行方市',160,50,24,INK,{width:440});text('いばらきゴールド',158,102,48,WINE,{width:450});text('IBARAKI NAMEGATA IBARAKI GOLD',160,136,21,INK,{width:440,weight:'600'})})
  // ---- 紙カップの柄 ----
  clip('cup',(w,h)=>{c.fillStyle='#f7f2e8';c.fillRect(0,0,w,h);for(let i=0;i<34;i++){const x=14+(i%9)*46+(Math.floor(i/9)%2)*22,y=24+Math.floor(i/9)*44;i%3===0?berry(x,y,9,i):i%3===1?spud(x,y,14,i):leaf(x,y,12,i,'#8b9a55')}})
}
export function sheet(T,mobile){
  const k=document.createElement('canvas');k.width=k.height=mobile?SIZE/2:SIZE
  const c=pen(k.getContext('2d'),letters);c.scale(k.width/SIZE,k.width/SIZE);draw(c)
  const t=new T.CanvasTexture(k);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=mobile?2:8
  return t
}
