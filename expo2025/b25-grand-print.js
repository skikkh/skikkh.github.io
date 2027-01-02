// B25-2 グランドフードコート。品書き、柱の巻き、看板、掲示の描き起こし。
// 写真は貼らず、読めた文字だけを書く。読めない行は行数と濃淡だけを線で残す。人物・マスコット・調理人の絵は描かない。
const {PI,cos,sin,min,max,floor,abs}=Math
const JP='"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans JP","IPAPGothic",sans-serif'
const LATIN='"Helvetica Neue",Arial,sans-serif'
const NARROW='"Arial Narrow","Roboto Condensed","Helvetica Neue",Arial,sans-serif'
const seeded=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
const fill=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const oval=(c,x,y,rx,ry,k,turn=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,max(.2,rx),max(.2,ry),turn,0,2*PI);c.fill()}
const poly=(c,pts,k)=>{c.fillStyle=k;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function text(c,t,x,y,size,k,{font=JP,weight=700,align='center',width,italic=false,edge}={}){
 c.font=`${italic?'italic ':''}${weight} ${size}px ${font}`;c.textAlign=align;c.textBaseline='middle'
 if(edge){c.strokeStyle=edge;c.lineWidth=size*.18;c.lineJoin='round';c.strokeText(t,x,y,width)}
 c.fillStyle=k;c.fillText(t,x,y,width)
}
const column=(c,t,x,y,size,k,gap=1.06,weight=700)=>[...t].forEach((ch,i)=>{
 if(ch==='ー'){c.save();c.translate(x,y+i*size*gap);c.rotate(PI/2);text(c,ch,0,0,size,k,{weight});c.restore()}
 else text(c,ch,x,y+i*size*gap,size,k,{weight})
})
// 読めない文の並び。字は作らず、行の長さと濃さだけを示す。
function rows(c,x,y,w,n,gap,k,rnd,thick=.34){c.fillStyle=k;for(let i=0;i<n;i++)rnd()/* 読めない行。文字に見せかけないため描かない（未確認） */}
function gradient(c,w,h,stops){const g=c.createLinearGradient(0,0,w,0);for(const [t,k]of stops)g.addColorStop(t,k);fill(c,0,0,w,h,g)}
// 料理。器の形と、具の色・粒で描き分ける。
const food={
 carbonara:{rim:'#f4f4f2',base:'#e8d9a4',strand:['#f2e6bb','#d9c37e','#efe0ad'],bits:['#8d3a34','#f7f3e4','#a54e40'],n:16},
 napolitan:{rim:'#f1f1ef',base:'#cf5a24',strand:['#e57a35','#c04a1b','#ee9145'],bits:['#8e2a1d','#b8321f'],n:14},
 stew:{rim:'#6b3a2b',base:'#a32a18',bits:['#d8452a','#7d1f14','#e8a231','#4f8b35','#c0331f'],n:42},
 wings:{rim:'#eef0f6',base:'#b9441d',bits:['#d9622a','#a83618','#ec8540','#c54d20'],n:26,big:1.7},
 bowl:{rim:'#eef0ea',base:'#cf7a35',bits:['#e8a04c','#d2542a','#8fb24a','#c0702d','#f0c98a','#7fa23c'],n:52},
 tray:{tray:true,rim:'#f6f6f2',base:'#c98a45',bits:['#e0b06a','#b87a38','#f2e7cd','#d59a50','#c4402b','#8a5a2a'],n:60},
 rice:{rim:'#eef1f0',base:'#8a4b20',half:'#f6f4ec',bits:['#b8622a','#6d3a1a','#d58a3c'],n:20},
 naan:{rim:'#eef1f0',base:'#8c4a1e',flat:'#edd9a6',bits:['#b8622a','#6d3a1a'],n:16},
 salad:{rim:'#f0f2ee',base:'#7ba03a',bits:['#9cc04c','#4f7d28','#d8402a','#e9e4c0','#c8d86a'],n:34},
 curry:{rim:'#efefec',base:'#a04a1c',bits:['#c46a2c','#7f3714','#d9902f'],n:18},
 meat:{rim:'#efefec',base:'#8a4a2a',bits:['#a8603a','#6c3620','#c98a5a'],n:20},
 biryani:{rim:'#edeeea',base:'#d9a23a',bits:['#f0cd6b','#b8641f','#8a4a1c','#6f9a3a','#f6e3a6'],n:56}
}
function dish(c,x,y,r,kind,rnd,squash=.72){
 const f=food[kind],ry=r*squash
 if(f.tray){
  c.save();c.translate(x,y);c.rotate(-.12);c.fillStyle=f.rim;c.beginPath();c.moveTo(-r,-ry*.6);c.quadraticCurveTo(-r,-ry*.85,-r*.75,-ry*.85);c.lineTo(r*.75,-ry*.85);c.quadraticCurveTo(r,-ry*.85,r,-ry*.55);c.lineTo(r*.92,ry*.6);c.quadraticCurveTo(r*.9,ry*.85,r*.66,ry*.85);c.lineTo(-r*.66,ry*.85);c.quadraticCurveTo(-r*.9,ry*.85,-r*.92,ry*.6);c.closePath();c.fill();c.restore()
  oval(c,x,y-ry*.05,r*.82,ry*.66,f.base,-.12)
 }else{
  oval(c,x,y+ry*.10,r,ry,'rgba(20,16,12,.22)');oval(c,x,y,r,ry,f.rim);oval(c,x,y-ry*.04,r*.80,ry*.78,f.base)
 }
 if(f.half){c.save();c.beginPath();c.ellipse(x,y-ry*.04,r*.80,ry*.78,0,0,2*PI);c.clip();fill(c,x-r,y-ry,r,2*ry,f.half);c.restore()}
 if(f.flat)poly(c,[[x-r*.95,y+ry*.15],[x-r*.3,y-ry*1.05],[x+r*.15,y-ry*.75],[x-r*.15,y+ry*.45]],f.flat)
 if(f.strand){c.lineWidth=max(.8,r*.055);for(let i=0;i<30;i++){const a=rnd()*2*PI,d=rnd()*.62;c.strokeStyle=f.strand[floor(rnd()*3)];c.beginPath();c.ellipse(x+cos(a)*r*d*.7,y+sin(a)*ry*d*.7,r*(.12+.22*rnd()),ry*(.10+.22*rnd()),rnd()*3,rnd()*3,3+rnd()*3);c.stroke()}}
 for(let i=0;i<f.n;i++){const a=rnd()*2*PI,d=Math.sqrt(rnd())*.70,s=r*(.05+.075*rnd())*(f.big||1);if(f.half&&cos(a)<0)continue;oval(c,x+cos(a)*r*d,y-ry*.04+sin(a)*ry*d,s*1.35,s,f.bits[floor(rnd()*f.bits.length)],rnd()*3)}
}
// 串、骨付き、巻き物など、皿に乗らない品。
function skewer(c,x,y,l,a,rnd,k='#7b5a3a'){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#d9c08a';c.lineWidth=max(1,l*.018);c.beginPath();c.moveTo(-l*.72,0);c.lineTo(l*.5,0);c.stroke();for(let i=0;i<6;i++){oval(c,-l*.36+i*l*.155,0,l*.085,l*.115,k);oval(c,-l*.37+i*l*.155,-l*.03,l*.05,l*.05,'#a07b52');oval(c,-l*.33+i*l*.155,l*.04,l*.03,l*.03,'#4a3220')}c.restore()}
function chops(c,x,y,r,rnd){for(const [a,d]of [[-.55,-.5],[.08,.02],[.7,.52]]){c.save();c.translate(x+r*d,y);c.rotate(a);c.strokeStyle='#efe6d4';c.lineWidth=r*.10;c.beginPath();c.moveTo(0,-r*.75);c.lineTo(0,0);c.stroke();oval(c,0,r*.18,r*.30,r*.46,'#6e4a31');oval(c,-r*.05,r*.14,r*.19,r*.32,'#94694a');oval(c,r*.08,r*.30,r*.07,r*.14,'#3f281a');c.restore()}}
function rawPack(c,x,y,r){for(let i=0;i<8;i++){const a=(i%4-1.5)*.16;c.save();c.translate(x+(i%4-1.5)*r*.34,y+(floor(i/4)-.5)*r*.62);c.rotate(a);fill(c,-r*.17,-r*.42,r*.34,r*.84,i%2?'#c25560':'#a83f4c');for(let j=0;j<4;j++)fill(c,-r*.17,-r*.36+j*r*.21,r*.34,r*.06,'#f0d3cf');c.restore()}}
function naanStick(c,x,y,r,rnd){c.save();c.translate(x,y);c.rotate(-.5);oval(c,0,0,r,r*.44,'#e9c98a');oval(c,-r*.05,-r*.04,r*.9,r*.34,'#f3ddac');for(let i=0;i<9;i++)oval(c,(rnd()-.5)*r*1.5,(rnd()-.5)*r*.5,r*.05,r*.035,'#c88f45');c.restore();skewer(c,x,y,r*1.5,-.5,rnd)}
function wrap(c,x,y,r,rnd){c.save();c.translate(x,y);c.rotate(.14);oval(c,r*.18,0,r*.85,r*.46,'#e8cf96');oval(c,r*.18,-r*.06,r*.8,r*.36,'#f0ddb0');for(let i=0;i<14;i++)oval(c,r*(-.1+rnd()*.95),(rnd()-.5)*r*.6,r*.045,r*.03,'#a86a34');oval(c,-r*.5,0,r*.36,r*.42,'#8fb24a');for(let i=0;i<16;i++)oval(c,-r*.5+(rnd()-.5)*r*.5,(rnd()-.5)*r*.6,r*.09,r*.06,['#c9722f','#e09a4c','#f4ead0','#a6551f'][i%4]);c.restore()}
function sandwich(c,x,y,r,rnd){c.save();c.translate(x,y);c.rotate(.42);oval(c,r*.12,-r*.1,r*.95,r*.56,'#f1e2ba');oval(c,-r*.02,r*.08,r*.86,r*.44,'#c9763a');for(let i=0;i<26;i++)oval(c,(rnd()-.55)*r*1.4,r*.06+(rnd()-.5)*r*.6,r*.10,r*.06,['#d98a45','#a9571f','#f0dcb4','#7d9c3c','#e6a95e'][i%5]);c.restore()}
function shrimpDog(c,x,y,r,rnd){c.save();c.translate(x,y);c.rotate(.24);poly(c,[[-r,r*.12],[-r*.45,-r*.42],[r*.2,-r*.2],[r,r*.18],[r*.8,r*.42],[-r*.3,r*.42]],'#ecd6a2');for(let i=0;i<26;i++)oval(c,(rnd()-.5)*r*1.5,(rnd()-.5)*r*.5+r*.06,r*.10,r*.06,['#c8602a','#dd8b44','#8fae48','#b8402a','#f3e6c6'][i%5]);c.restore()}
function pot(c,x,y,r,rnd){oval(c,x-r*.12,y-r*.62,r*.62,r*.30,'#c65a22',-.5);oval(c,x-r*.16,y-r*.70,r*.42,r*.16,'#e08443',-.5);oval(c,x-r*.42,y-r*.98,r*.10,r*.12,'#b04c1a');oval(c,x+r*.14,y+r*.18,r*.78,r*.66,'#b84e1c');oval(c,x+r*.14,y-r*.04,r*.70,r*.42,'#d9a23a');for(let i=0;i<44;i++){const a=rnd()*2*PI,d=Math.sqrt(rnd());oval(c,x+r*.14+cos(a)*d*r*.62,y-r*.04+sin(a)*d*r*.35,r*.06,r*.035,['#f0cd6b','#b8641f','#8a4a1c','#6f9a3a','#f6e3a6'][i%5],a)}}
function chili(c,x,y,r,a){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#d0202a';c.lineCap='round';c.lineWidth=r*.34;c.beginPath();c.moveTo(-r*.6,-r*.3);c.quadraticCurveTo(0,r*.5,r*.7,-r*.1);c.stroke();c.lineWidth=r*.13;c.strokeStyle='#3d7a2e';c.beginPath();c.moveTo(-r*.62,-r*.32);c.lineTo(-r*.86,-r*.62);c.stroke();c.lineCap='butt';c.restore()}
// 「TAKE OUT OK!」の袋、ハラールの印、国旗、菱形の三つ印。
function bag(c,x,y,w,k='#cf2030'){const h=w*1.25;poly(c,[[x-w*.42,y-h*.2],[x+w*.42,y-h*.2],[x+w*.5,y+h*.5],[x-w*.5,y+h*.5]],k);c.strokeStyle=k;c.lineWidth=w*.10;c.beginPath();c.moveTo(x-w*.27,y-h*.18);c.lineTo(x-w*.22,y-h*.44);c.moveTo(x+w*.27,y-h*.18);c.lineTo(x+w*.22,y-h*.44);c.stroke();text(c,'TAKE OUT',x,y+h*.02,w*.17,'#fff',{font:LATIN,width:w*.8});text(c,'OK!',x,y+h*.25,w*.38,'#fff',{font:LATIN,width:w*.8})}
function halal(c,x,y,r){c.fillStyle='#fff';c.beginPath();for(let i=0;i<48;i++){const a=i/48*2*PI,d=r*(1+.06*cos(a*12));c.lineTo(x+cos(a)*d,y+sin(a)*d)}c.fill();c.fillStyle='#17874c';c.beginPath();for(let i=0;i<48;i++){const a=i/48*2*PI,d=r*(.94+.06*cos(a*12));c.lineTo(x+cos(a)*d,y+sin(a)*d)}c.fill();text(c,'حلال',x,y-r*.22,r*.62,'#fff',{font:'"Geeza Pro","Noto Naskh Arabic","DejaVu Sans",sans-serif',width:r*1.3});text(c,'HALAL',x,y+r*.42,r*.36,'#fff',{font:LATIN,width:r*1.3})}
function italy(c,x,y,w,h){fill(c,x,y,w/3,h,'#1f8a4c');fill(c,x+w/3,y,w/3,h,'#f5f5f1');fill(c,x+2*w/3,y,w/3,h,'#cf2b34')}
// 国の輪郭（赤い地の形）。上に細い塔が2本。
function turkeyMap(c,x,y,w,h,k){poly(c,[[.02,.42],[.10,.30],[.20,.34],[.30,.22],[.42,.16],[.52,.24],[.62,.27],[.74,.22],[.84,.12],[.94,.20],[1,.42],[.97,.62],[.90,.70],[.78,.70],[.66,.78],[.55,.76],[.46,.90],[.36,.86],[.26,.94],[.17,.82],[.07,.84],[.03,.66],[0,.55]].map(([a,b])=>[x+a*w,y+b*h]),k);for(const a of [.36,.60])fill(c,x+a*w,y-h*.10,w*.018,h*.42,k)}
function star(c,x,y,r,k,a0=0){c.fillStyle=k;c.beginPath();for(let i=0;i<10;i++){const a=a0+i*PI/5,d=i%2?r*.4:r;c.lineTo(x+cos(a)*d,y+sin(a)*d)}c.closePath();c.fill()}
function crescent(c,x,y,r,k,under){oval(c,x,y,r,r,k);oval(c,x+r*.26,y,r*.8,r*.8,under);star(c,x+r*1.15,y,r*.44,k,PI)}
function trio(c,x,y,r){for(const [i,k]of ['#4aa83c','#d02a2c','#ef9a1f'].entries()){const u=x+i*r*1.55;poly(c,[[u-r,y],[u,y-r],[u+r,y],[u,y+r]],k);fill(c,u-r*.07,y-r*.42,r*.14,r*.9,'#fff');oval(c,u,y-r*.36,r*.15,r*.22,'#fff')}}
function eatIn(c,x,y,s,k){trio(c,x-s*1.0,y-s*1.1,s*.52);text(c,'EAT IN',x-s*.55,y,s*.42,k,{font:LATIN});text(c,'OK',x+s*.75,y-s*.04,s*.72,k,{font:LATIN})}
const label=(c,jp,en,x,y,s,k,{align='center',width,edge}={})=>{text(c,jp,x,y,s,k,{align,width,edge});text(c,en,x,y+s*1.0,s*.82,k,{font:NARROW,align,width,edge})}

// ---- 品書き ----
// 黄色い灯り板の品。上下2段、左から。会期中の写真で読めた文。
const INDIA=[[['ビリヤニ壺','BIRYANI POT'],['チキンカレーセット(ライス)','CHICKEN CURRY SET (RICE)'],['チキンカレーセット(ナン)','CHICKEN CURRY SET (NAN)'],['豆カレーセット(ライス)','DAL CURRY SET (RICE)'],['豆カレーセット(ナン)','DAL CURRY SET (NAN)'],['チキンキーマカレーセット(ライス)','CHICKEN KEEMA CURRY SET (RICE)'],['チキンキーマカレーセット(ナン)','CHICKEN KEEMA CURRY SET (NAN)'],['ポテトフライ','POTATO FRY']],[['チキンビリヤニ','CHICKEN BIRYANI'],['野菜カレーセット(ライス)','VEGETABLE CURRY SET (RICE)'],['野菜カレーセット(ナン)','VEGETABLE CURRY SET (NAN)'],['バターチキンカレーセット(ライス)','BUTTER CHICKEN CURRY SET (RICE)'],['バターチキンカレーセット(ナン)','BUTTER CHICKEN CURRY SET (NAN)'],['ジャンボタンドリーチキンカレーセット','JUMBO TANDOORI CHICKEN CURRY SET'],['タンドリーチキン','TANDOORI CHICKEN'],['サモサ','SAMOSA']]]
export const art={
 italian:[920,258,(c,w,h)=>{
  const r=seeded(31);fill(c,0,0,w,h,'#3f9bb4');gradientDown(c,w,h,'rgba(255,255,255,.07)','rgba(0,20,40,.10)')
  italy(c,w*.026,h*.07,w*.058,h*.17);bag(c,w*.112,h*.15,h*.15);halal(c,w*.064,h*.38,h*.10)
  column(c,'イタリア料理メニュー',w*.018,h*.30,h*.062,'#fff',1.08);text(c,'ITALIAN MENU',w*.088,h*.60,h*.07,'#fff',{font:NARROW,width:w*.09})
  dish(c,w*.225,h*.25,h*.275,'carbonara',r,.84);label(c,'カルボナーラ','CARBONARA SPAGHETTI',w*.150,h*.415,h*.066,'#fff',{width:w*.125})
  dish(c,w*.222,h*.72,h*.275,'napolitan',r,.62);label(c,'ナポリタン','NEAPOLITAN SPAGHETTI',w*.128,h*.87,h*.062,'#fff',{width:w*.11})
  dish(c,w*.405,h*.26,h*.270,'stew',r,.86);label(c,'トマトチキン','TOMATO CHICKEN',w*.335,h*.43,h*.07,'#fff',{width:w*.115})
  dish(c,w*.405,h*.70,h*.245,'wings',r,.80);label(c,'バッファローチキン','BUFFALO CHICKEN',w*.335,h*.86,h*.062,'#fff',{width:w*.12})
  shrimpDog(c,w*.585,h*.24,h*.38,r);label(c,'ジャンボエビフライナンドッグ','JUMBO FRIED SHRIMP NAN DOG',w*.565,h*.445,h*.062,'#fff',{width:w*.19})
  chops(c,w*.585,h*.68,h*.33,r);label(c,'ラムチョップ','LAMB CHOPS',w*.555,h*.865,h*.07,'#fff',{width:w*.13})
  naanStick(c,w*.84,h*.25,h*.40,r);label(c,'ジャンボ牛串とナン','JUMBO BEEF SKEWER AND NAAN',w*.88,h*.46,h*.062,'#fff',{width:w*.18})
  skewer(c,w*.77,h*.70,h*.62,-.42,r);label(c,'ジャンボ牛串単品','JUMBO BEEF SKEWER',w*.77,h*.86,h*.068,'#fff',{width:w*.17})
  rawPack(c,w*.935,h*.73,h*.13)
 }],
 turkish:[700,258,(c,w,h)=>{
  const r=seeded(47);gradient(c,w,h,[[0,'#f6e21c'],[.45,'#f8c81f'],[1,'#ee7322']])
  turkeyMap(c,w*.045,h*.075,w*.245,h*.30,'#dc2a2a')
  crescent(c,w*.140,h*.225,h*.075,'#fff','#dc2a2a');halal(c,w*.066,h*.14,h*.085);bag(c,w*.098,h*.52,h*.17)
  column(c,'トルコ料理メニュー',w*.026,h*.38,h*.062,'#c9511c',1.06);text(c,'TURKISH',w*.098,h*.735,h*.07,'#3a2412',{font:NARROW});text(c,'MENU',w*.098,h*.80,h*.07,'#3a2412',{font:NARROW})
  dish(c,w*.43,h*.30,h*.245,'bowl',r,.88);label(c,'ケバブ丼','KEBAB RICE BOWL',w*.505,h*.50,h*.075,'#24170c',{width:w*.19})
  dish(c,w*.725,h*.28,h*.30,'tray',r,.72);label(c,'おつまみケバブ','OTSUMAMI KEBAB',w*.735,h*.49,h*.075,'#24170c',{width:w*.21})
  sandwich(c,w*.285,h*.70,h*.26,r);label(c,'ケバブサンド','KEBAB SANDWICH',w*.165,h*.885,h*.07,'#24170c',{width:w*.16})
  wrap(c,w*.59,h*.74,h*.27,r);label(c,'ケバブラップ','KEBAB WRAP',w*.52,h*.885,h*.07,'#24170c',{width:w*.17})
  sandwich(c,w*.93,h*.66,h*.20,r);label(c,'チーズドッグ','CHEESE DOG',w*.83,h*.86,h*.072,'#7a3b12',{width:w*.18})
  fill(c,w*.955,h*.17,h*.05,h*.15,'#f3c33a');fill(c,w*.970,h*.14,h*.05,h*.18,'#f7d458');fill(c,w*.984,h*.18,h*.05,h*.14,'#eeb62e')
 }],
 // 左の台の奥寄り。黄から橙へ変わる地に、皿が並ぶところまでが写る。
 orange:[430,176,(c,w,h)=>{const r=seeded(61);gradient(c,w,h,[[0,'#f8d51e'],[.55,'#f5a52a'],[1,'#e65a28']]);const k=['bowl','tray','stew','rice'];for(let j=0;j<2;j++)for(let i=0;i<4;i++)dish(c,w*(.17+.225*i),h*(.29+.44*j),h*.165,k[(i+j)%4],r,.8)}],
 yellow:[800,168,(c,w,h)=>{const r=seeded(71);gradient(c,w,h,[[0,'#f7e01b'],[1,'#f4c51f']]);bag(c,w*.055,h*.32,h*.24);halal(c,w*.055,h*.75,h*.13);const k=['rice','bowl','curry','salad','meat','tray','stew'];for(let j=0;j<2;j++)for(let i=0;i<8;i++){const x=w*(.155+.112*i),y=h*(.27+.46*j);dish(c,x,y,h*.165,k[(i*3+j*2)%7],r,.72);rows(c,x-w*.038,y+h*.165,w*.076,2,h*.045,'rgba(70,40,10,.75)',r);const q=INDIA[j][i];text(c,q[0],x,y+h*.170,h*.045,'#3a2412',{width:w*.104});text(c,q[1],x,y+h*.215,h*.038,'#3a2412',{font:NARROW,width:w*.104})}}],
 bangla:[1010,214,(c,w,h)=>{
  const r=seeded(83);fill(c,0,0,w,h,'#14804a');poly(c,[[0,0],[w*.30,0],[w*.27,h*.48],[0,h*.62]],'#cf2f22')
  column(c,'バングラデシュ料理メニュー',w*.020,h*.085,h*.063,'#fff',1.06)
  fill(c,w*.050,h*.05,w*.062,h*.16,'#0f6b4a');oval(c,w*.079,h*.13,h*.052,h*.052,'#e0243a');halal(c,w*.080,h*.325,h*.090);bag(c,w*.085,h*.535,h*.155)
  text(c,'MENU',w*.095,h*.700,h*.095,'#fff',{font:LATIN,weight:900,width:w*.09});eatIn(c,w*.105,h*.935,h*.105,'#fff')
  pot(c,w*.225,h*.30,h*.27,r);poly(c,[[w*.175,h*.555],[w*.275,h*.555],[w*.27,h*.63],[w*.18,h*.63]],'#c9301f');text(c,'ビリヤニ壺',w*.225,h*.592,h*.066,'#fff',{width:w*.085});fill(c,w*.178,h*.635,w*.094,h*.062,'#fff');text(c,'BIRYANI POT',w*.225,h*.668,h*.055,'#222',{font:NARROW,width:w*.085})
  dish(c,w*.225,h*.80,h*.14,'biryani',r,.62);poly(c,[[w*.172,h*.885],[w*.278,h*.885],[w*.274,h*.945],[w*.176,h*.945]],'#c9301f');text(c,'チキンビリヤニ',w*.225,h*.914,h*.055,'#fff',{width:w*.092});text(c,'CHICKEN BIRYANI',w*.225,h*.972,h*.048,'#fff',{font:NARROW,width:w*.095})
  const top=[['チキンカレーセット(ライス)','CHICKEN CURRY SET (RICE)','rice'],['チキンカレーセット(ナン)','CHICKEN CURRY SET (NAN)','naan'],['豆カレーセット(ライス)','DAL CURRY SET (RICE)','rice'],['豆カレーセット(ナン)','DAL CURRY SET (NAN)','naan']]
  const low=[['野菜カレーセット(ライス)','VEGETABLE CURRY SET (RICE)','rice'],['野菜カレーセット(ナン)','VEGETABLE CURRY SET (NAN)','naan']]
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
   const x=w*(.340+.0855*i),y=h*(.235+.47*j),q=(j?low:top)[i],k=q?.[2]??['rice','naan','curry','meat','salad','curry','rice','meat'][(i+3*j)%8];dish(c,x,y,h*.150,k,r,.86)
   fill(c,x-w*.038,y+h*.150,w*.076,h*.062,'#c9301f');fill(c,x-w*.038,y+h*.212,w*.076,h*.05,'#fff')
   if(q){text(c,q[0],x,y+h*.182,h*.046,'#fff',{width:w*.073});text(c,q[1],x,y+h*.238,h*.040,'#222',{font:NARROW,width:w*.073})}
   else{rows(c,x-w*.034,y+h*.172,w*.068,1,h*.03,'rgba(255,255,255,.8)',r,.7);rows(c,x-w*.034,y+h*.228,w*.068,1,h*.03,'rgba(40,40,40,.7)',r,.6)}
  }
 }],
 cyan:[800,168,(c,w,h)=>{const r=seeded(97);gradient(c,w,h,[[0,'#bfe3f2'],[.5,'#e4f3f8'],[1,'#d5ecf5']]);for(let i=0;i<30;i++)oval(c,w*r(),h*r(),w*.05*r()+6,h*.12,'rgba(120,196,226,.20)');const k=['tray','salad','stew','','curry','wings','meat','bowl'];for(let j=0;j<2;j++)for(let i=0;i<7;i++){const x=w*(.075+.142*i),y=h*(.26+.46*j);if((i+j)%7===4)skewer(c,x,y,h*.34,j?0:-.3,r);else dish(c,x,y,h*.155,k[(i*2+j)%8]||'salad',r,.66);rows(c,x-w*.040,y+h*.17,w*.08,2,h*.042,'rgba(60,70,90,.6)',r)}}],
 // ---- 橙の帯の板 ----
 mixed:[430,178,(c,w,h)=>{const r=seeded(103);gradient(c,w,h,[[0,'#ecc51e'],[1,'#d9a51c']]);bag(c,w*.075,h*.80,h*.15);halal(c,w*.075,h*.22,h*.09);const k=['bowl','rice','naan','curry','salad','meat','tray','stew','wings'];for(let i=0;i<13;i++)dish(c,w*(.20+.165*(i%5)+(i>4&&i<9?.08:0)),h*(.22+.28*floor(i/4.6)),h*.145,k[i%9],r,.74)}],
 pale:[430,178,(c,w,h)=>{const r=seeded(109);gradient(c,w,h,[[0,'#a9cfe6'],[1,'#cfe3ee']]);for(const [x,y,s,k]of [[.17,.27,.19,'salad'],[.40,.24,.20,'salad'],[.63,.25,.20,'meat'],[.17,.70,.19,'curry'],[.41,.68,.19,'curry'],[.67,.70,.21,'bowl'],[.90,.62,.17,'wings']])dish(c,w*x,h*y,h*s,k,r,.80);skewer(c,w*.86,h*.24,h*.42,.5,r);bag(c,w*.055,h*.89,h*.13);text(c,'ALL MENU',w*.17,h*.93,h*.075,'#fff',{font:LATIN,width:w*.15})}],
 turkey:[430,178,(c,w,h)=>{const r=seeded(113);gradient(c,w,h,[[0,'#f2d41c'],[.5,'#f0a322'],[1,'#d8392a']]);turkeyMap(c,w*.03,h*.07,w*.29,h*.30,'#cf2424');crescent(c,w*.15,h*.215,h*.08,'#fff','#cf2424');halal(c,w*.055,h*.10,h*.075);dish(c,w*.40,h*.24,h*.18,'stew',r,.86);dish(c,w*.65,h*.22,h*.20,'tray',r,.75);dish(c,w*.14,h*.60,h*.15,'biryani',r,.7);dish(c,w*.40,h*.72,h*.19,'bowl',r,.8);skewer(c,w*.90,h*.20,h*.34,-.75,r);skewer(c,w*.56,h*.63,h*.46,1.25,r,'#8a4a28');skewer(c,w*.70,h*.60,h*.52,1.15,r);rawPack(c,w*.88,h*.68,h*.15);text(c,'ALL MENU',w*.16,h*.80,h*.075,'#3a2412',{font:LATIN,width:w*.18});bag(c,w*.06,h*.90,h*.13);trio(c,w*.13,h*.91,h*.045)}],
 italy:[480,204,(c,w,h)=>{const r=seeded(127);fill(c,0,0,w,h,'#3d8a9c');italy(c,w*.015,h*.04,w*.10,h*.15);halal(c,w*.055,h*.30,h*.085);column(c,'イタリア料理メニュー',w*.018,h*.24,h*.055,'#d7e9ee',1.05);dish(c,w*.29,h*.22,h*.19,'carbonara',r,.80);shrimpDog(c,w*.55,h*.19,h*.24,r);dish(c,w*.85,h*.25,h*.205,'stew',r,.88);dish(c,w*.48,h*.53,h*.20,'napolitan',r,.66);dish(c,w*.235,h*.68,h*.17,'wings',r,.80);chops(c,w*.64,h*.68,h*.22,r);skewer(c,w*.755,h*.62,h*.40,1.2,r);rawPack(c,w*.90,h*.66,h*.16);text(c,'ALL MENU',w*.16,h*.92,h*.10,'#fff',{font:LATIN,width:w*.24});bag(c,w*.335,h*.88,h*.15);eatIn(c,w*.47,h*.93,h*.11,'#f4e08a')}],
 // ---- 柱の巻き ----
 meat:[168,753,(c,w,h)=>{const r=seeded(131);wrapBase(c,w,h,r);rawPack(c,w*.5,h*.085,w*.30);text(c,'DELICIOUS',w*.5,h*.185,w*.145,'#2a3340',{font:LATIN,width:w*.86});text(c,'MEAT',w*.5,h*.228,w*.27,'#c23a35',{font:LATIN,width:w*.8});dish(c,w*.5,h*.345,w*.27,'wings',r,.95);rawPack(c,w*.5,h*.415,w*.17);text(c,'おいしい肉',w*.5,h*.485,w*.17,'#222',{width:w*.86});chops(c,w*.5,h*.575,w*.32,r);skewer(c,w*.5,h*.70,w*.62,-.5,r);dish(c,w*.5,h*.83,w*.30,'stew',r,.9)}],
 chili:[168,753,(c,w,h)=>{const r=seeded(137);wrapBase(c,w,h,r);for(const [x,y,s,a]of [[.45,.05,.30,.3],[.62,.10,.26,1.4],[.36,.155,.20,-.5]])chili(c,w*x,h*y,w*s,a);dish(c,w*.55,h*.34,w*.22,'meat',r,1.1);dish(c,w*.5,h*.56,w*.24,'curry',r,1.05);dish(c,w*.58,h*.78,w*.22,'biryani',r,1.2);chili(c,w*.3,h*.68,w*.16,.9)}],
 takeout:[168,753,(c,w,h)=>{const r=seeded(139);wrapBase(c,w,h,r);bag(c,w*.5,h*.095,w*.62);/* 読めない行。文字に見せかけないため描かない（未確認） */dish(c,w*.5,h*.38,w*.32,'salad',r,.78);dish(c,w*.5,h*.53,w*.28,'rice',r,.82);dish(c,w*.5,h*.68,w*.30,'biryani',r,.78);dish(c,w*.5,h*.84,w*.28,'curry',r,.80)}],
 bowls:[168,753,(c,w,h)=>{const r=seeded(149);wrapBase(c,w,h,r);fill(c,w*.14,h*.02,w*.72,h*.20,'#cf2030');bag(c,w*.5,h*.115,w*.40,'#b81626');for(const [i,k]of ['stew','bowl','curry','salad'].entries())dish(c,w*.5,h*(.31+.155*i),w*.36,k,r,.96)}],
 biryani:[168,753,(c,w,h)=>{const r=seeded(151);wrapBase(c,w,h,r);column(c,'ビリヤニ壺',w*.5,h*.038,w*.245,'#c0282c',1.02,900);fill(c,w*.10,h*.288,w*.80,h*.038,'#c0282c');rows(c,w*.2,h*.300,w*.6,1,h*.02,'rgba(255,255,255,.85)',r,.6);poly(c,[[w*.16,h*.362],[w*.5,h*.340],[w*.84,h*.362],[w*.80,h*.438],[w*.5,h*.464],[w*.20,h*.438]],'#7d838b');pot(c,w*.5,h*.575,w*.32,r);dish(c,w*.5,h*.72,w*.34,'biryani',r,.8);dish(c,w*.5,h*.87,w*.32,'biryani',r,.8)}],
 // ---- 看板と入口 ----
 // 左の調理人の絵は描かず、空けたまま残す。
 sign:[560,223,(c,w,h)=>{
  fill(c,0,0,w,h,'#eef3f3');poly(c,[[w*.215,h*.215],[w*.985,h*.215],[w*.965,h*.255],[w*.205,h*.255]],'#1f8a4c')
  poly(c,[[w*.205,h*.245],[w*.985,h*.245],[w*.955,h*.545],[w*.165,h*.545]],'#c3222a')
  c.save();c.translate(w*.57,h*.40);c.transform(1,0,-.12,1,0,0);text(c,'グランドフードコート',0,0,h*.235,'#fff',{weight:900,width:w*.72});c.restore()
  text(c,'GRAND FOOD COURT',w*.545,h*.665,h*.225,'#24418c',{font:LATIN,weight:900,italic:true,width:w*.80})
  trio(c,w*.395,h*.885,h*.095);c.fillStyle='#2c4f9c';c.beginPath();c.moveTo(w*.865,h);c.quadraticCurveTo(w*.90,h*.80,w*.985,h*.79);c.quadraticCurveTo(w*.93,h*.86,w*.985,h*.94);c.lineTo(w*.985,h);c.fill()
  oval(c,w*.958,h*.105,h*.055,h*.055,'#b81f2c');oval(c,w*.948,h*.125,h*.030,h*.026,'#f3efe8')
 }],
 window:[300,660,(c,w,h)=>{const r=seeded(157);fill(c,0,0,w,h,'#eef1f2');halal(c,w*.25,h*.105,w*.19);rawPack(c,w*.76,h*.11,w*.20);dish(c,w*.24,h*.285,w*.15,'wings',r,1);rawPack(c,w*.24,h*.375,w*.13);text(c,'DELICIOUS',w*.70,h*.245,w*.115,'#2a3340',{font:LATIN,width:w*.5});text(c,'MEAT',w*.70,h*.30,w*.20,'#c23a35',{font:LATIN,width:w*.46});text(c,'おいしい肉',w*.70,h*.375,w*.12,'#222',{width:w*.52});chops(c,w*.25,h*.52,w*.20,r);skewer(c,w*.74,h*.52,w*.40,-1.1,r);dish(c,w*.25,h*.70,w*.21,'stew',r,1);wrap(c,w*.74,h*.70,w*.22,r);dish(c,w*.25,h*.88,w*.20,'wings',r,.95);dish(c,w*.74,h*.89,w*.21,'curry',r,1)}],
 samurai:[260,430,(c,w,h)=>{const r=seeded(163);fill(c,0,0,w,h,'#f4f5f6');arc(c,'サムライカレー',w*.56,h*.30,w*.37,-PI*.92,-PI*.12,w*.085,'#23306a');dish(c,w*.56,h*.285,w*.265,'rice',r,1);text(c,'SAMURAI CURRY',w*.56,h*.475,w*.075,'#b3262c',{font:LATIN,width:w*.60});dish(c,w*.33,h*.585,w*.075,'curry',r,.9);oval(c,w*.47,h*.565,w*.07,w*.05,'#f1ead6');text(c,'サムライカレー',w*.71,h*.565,w*.050,'#23306a',{width:w*.34});text(c,'1490',w*.71,h*.605,w*.060,'#b3262c',{font:LATIN});c.strokeStyle='#8a909a';c.lineWidth=1.5;c.strokeRect(w*.05,h*.655,w*.90,h*.315);rows(c,w*.09,h*.675,w*.82,9,h*.0325,'rgba(70,74,84,.62)',r,.40)}],
 board:[150,210,(c,w,h)=>{const r=seeded(167);fill(c,0,0,w,h,'#191a1d');fill(c,w*.10,h*.06,w*.80,h*.14,'#c3282c');dish(c,w*.5,h*.42,w*.32,'curry',r,.7);dish(c,w*.5,h*.72,w*.32,'salad',r,.7)}],
 hours:[230,138,(c,w,h)=>{fill(c,0,0,w,h,'#dfeceb');text(c,'OPEN　AM',w*.33,h*.25,h*.15,'#26343a',{font:LATIN,width:w*.46});text(c,'CLOSE　PM 9 : 30',w*.49,h*.56,h*.15,'#26343a',{font:LATIN,width:w*.78});text(c,'LAST ORDER　PM8:45',w*.49,h*.79,h*.115,'#26343a',{font:LATIN,width:w*.74});c.strokeStyle='#26343a';c.lineWidth=1.2;c.beginPath();c.moveTo(w*.10,h*.345);c.lineTo(w*.56,h*.345);c.moveTo(w*.10,h*.655);c.lineTo(w*.89,h*.655);c.stroke()}],
 bring:[110,196,(c,w,h)=>{const r=seeded(173);fill(c,0,0,w,h,'#e6efee');nope(c,w*.5,h*.29,w*.36,()=>{c.strokeStyle='#39424a';c.lineWidth=3;c.strokeRect(w*.36,h*.25,w*.26,h*.10);c.beginPath();c.moveTo(w*.42,h*.25);c.lineTo(w*.40,h*.17);c.stroke()});text(c,'外からの飲食物の',w*.5,h*.62,w*.10,'#26343a',{width:w*.86});fill(c,w*.08,h*.685,w*.20,h*.03,'rgba(60,70,80,.6)');text(c,'はご遠慮ください',w*.62,h*.70,w*.10,'#26343a',{width:w*.64});rows(c,w*.12,h*.77,w*.76,4,h*.045,'rgba(60,70,80,.45)',r,.34)}],
 // 窓の赤枠の注意書き。文は読めないので、禁止の印と行だけ。
 caution:[110,142,(c,w,h)=>{const r=seeded(179);fill(c,0,0,w,h,'#f3efe9');c.strokeStyle='#c8343a';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);rows(c,w*.16,h*.18,w*.68,2,h*.17,'rgba(196,60,60,.70)',r,.42);nope(c,w*.62,h*.74,w*.15,()=>{})}],
 redcard:[90,120,(c,w,h)=>{const r=seeded(181);fill(c,0,0,w,h,'#f6f2ee');c.strokeStyle='#cf2f36';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);rows(c,w*.2,h*.2,w*.6,3,h*.16,'rgba(200,50,55,.6)',r,.4)}],
 // 飲料の広告。人物と銘柄の文は描かず、下地と色の置き方だけ。
 beer:[120,166,(c,w,h)=>{fill(c,0,0,w,h,'#e3ebf0');fill(c,w*.62,h*.10,w*.26,h*.30,'#efb51f');fill(c,w*.62,h*.06,w*.26,h*.07,'#fbf7ea');fill(c,0,h*.82,w,h*.18,'#2c68b0');fill(c,w*.10,h*.12,w*.06,h*.34,'rgba(40,60,110,.55)')}],
 summer:[120,166,(c,w,h)=>{const r=seeded(191);fill(c,0,0,w,h,'#dfe7ea');fill(c,0,h*.94,w,h*.06,'#2b5fae');fill(c,w*.05,h*.05,w*.13,h*.86,'rgba(40,70,150,.55)');for(let i=0;i<6;i++)fill(c,w*(.36+.18*(i%3)),h*(.08+.05*floor(i/3)),w*.12,h*.05,'#e4b625');poly(c,[[w*.48,h*.52],[w*.86,h*.52],[w*.80,h*.88],[w*.54,h*.88]],'#efc02a');for(let i=0;i<14;i++)oval(c,w*(.3+.6*r()),h*(.25+.5*r()),3+4*r(),3+3*r(),'rgba(255,255,255,.65)')}],
 // ---- 台の前と小物 ----
 frontLeft:[1500,132,(c,w,h)=>{
  const r=seeded(193),m=w/9.16;fill(c,0,0,w,h,'#f0eadd')
  for(let i=0;i<150;i++){const x=w*r(),y=h*(.02+.30*r()*r()+.12*r());oval(c,x,y,22+60*r(),7+15*r(),i%3?'rgba(214,62,58,.085)':'rgba(236,170,60,.12)')}
  for(let i=0;i<120;i++)oval(c,w*r(),h*(.35+.5*r()),30+70*r(),9+17*r(),'rgba(246,206,84,.085)')
  italy(c,m*1.68,h*.10,m*.44,h*.38);const ink='#33302c';c.strokeStyle=ink;c.lineWidth=1.3
  // 円形闘技場
  const u=m*2.72,v=h*.58;for(let j=0;j<3;j++){c.beginPath();c.ellipse(u,v-h*.13*j,m*.20,h*.055,0,0,PI);c.stroke()}c.beginPath();c.moveTo(u-m*.20,v-h*.26);c.lineTo(u-m*.20,v);c.moveTo(u+m*.20,v-h*.20);c.lineTo(u+m*.20,v);c.stroke();for(let j=0;j<2;j++)for(let i=0;i<8;i++){const x=u+(i-3.5)*m*.048,y=v+h*.045*Math.sqrt(1-((i-3.5)/4)**2)-h*.13*j;c.beginPath();c.moveTo(x-3,y);c.lineTo(x-3,y-h*.07);c.arc(x,y-h*.07,3,PI,0);c.lineTo(x+3,y);c.stroke()}
  // 枝と葉
  c.beginPath();c.moveTo(m*2.98,h*.06);c.quadraticCurveTo(m*3.15,h*.10,m*3.30,h*.34);c.stroke();for(let i=0;i<8;i++){const x=m*(3.02+.036*i),y=h*(.09+.028*i),a=i%2?.2:1.1;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.ellipse(11,0,11,4,0,0,2*PI);c.stroke();c.restore()}
  // 舟
  poly(c,[[m*2.98,h*.62],[m*3.02,h*.74],[m*3.24,h*.74],[m*3.32,h*.55],[m*3.22,h*.66],[m*3.06,h*.67]],'#c9564c');c.strokeStyle='#5f9fc0';for(let i=0;i<4;i++){c.beginPath();c.moveTo(m*(3.0+.03*i),h*(.80+.04*i));c.lineTo(m*(3.36-.02*i),h*(.79+.04*i));c.stroke()}
  // 斜塔
  c.strokeStyle=ink;c.save();c.translate(m*3.54,h*.86);c.rotate(.07);for(let j=0;j<8;j++){const y=-h*.088*j,q=m*(.088-.003*j);c.strokeRect(-q,y-h*.088,2*q,h*.088);for(let i=0;i<5;i++){c.beginPath();c.moveTo((i-2)*q*.38,y);c.lineTo((i-2)*q*.38,y-h*.055);c.stroke()}}c.restore()
  for(const x of [m*.42,m*5.28])weave(c,x,h*.66,m*.44)
 }],
 frontBack:[1300,92,(c,w,h)=>{const r=seeded(197);fill(c,0,0,w,h,'#eceae6');for(let i=0;i<130;i++){const x=w*r();oval(c,x,h*r(),26+70*r(),8+16*r(),x>w*.62?(i%3?'rgba(112,160,208,.13)':'rgba(236,206,120,.12)'):(i%2?'rgba(226,120,80,.07)':'rgba(240,200,90,.10)'))}}],
 pilaf:[130,120,(c,w,h)=>{const r=seeded(199);fill(c,0,0,w,h,'#f5f4f1');text(c,'チキンパラオ ¥2,500-',w*.5,h*.10,h*.105,'#c23238',{width:w*.92});dish(c,w*.5,h*.50,w*.30,'biryani',r,.92);rows(c,w*.16,h*.86,w*.68,1,h*.08,'rgba(200,60,60,.6)',r,.5)}],
 lassi:[116,140,(c,w,h)=>{fill(c,0,0,w,h,'#f3f4f4');text(c,'ラッシー(Lassi)',w*.5,h*.13,h*.095,'#4a5560',{width:w*.86});glass(c,w*.5,h*.52,w*.17,h*.46);text(c,'¥680',w*.5,h*.89,h*.10,'#c23238',{font:LATIN})}],
 flute:[170,124,(c,w,h)=>{fill(c,0,0,w,h,'#f4f5f5');text(c,'バングラデッシュ',w*.5,h*.13,h*.11,'#3c7a50',{width:w*.62});text(c,'木製フルート',w*.5,h*.40,h*.22,'#d0453c',{width:w*.88});text(c,'BASHI',w*.22,h*.68,h*.14,'#333',{font:LATIN});text(c,'2本',w*.52,h*.68,h*.14,'#333');text(c,'990円',w*.80,h*.68,h*.15,'#d0453c');text(c,'1本',w*.52,h*.88,h*.14,'#333');text(c,'700円',w*.80,h*.88,h*.15,'#d0453c')}],
 tea:[116,150,(c,w,h)=>{fill(c,0,0,w,h,'#f2f3f3');text(c,'バングラデシュ',w*.5,h*.12,h*.085,'#3c7a50',{width:w*.80});text(c,'マサラティー',w*.5,h*.23,h*.095,'#c8503a',{width:w*.80});poly(c,[[w*.24,h*.38],[w*.76,h*.38],[w*.66,h*.76],[w*.34,h*.76]],'#bd5a2c');oval(c,w*.5,h*.38,w*.26,h*.045,'#dca45c');text(c,'¥680',w*.5,h*.88,h*.095,'#c23238',{font:LATIN})}],
 curry:[100,140,(c,w,h)=>{const r=seeded(211);fill(c,0,0,w,h,'#f2efe6');text(c,'サムライカレー',w*.5,h*.11,h*.095,'#2a2a2a',{width:w*.86});text(c,'SAMURAI CURRY',w*.5,h*.22,h*.085,'#26459a',{font:LATIN,width:w*.86});dish(c,w*.46,h*.56,w*.32,'rice',r,1);dish(c,w*.78,h*.80,w*.13,'curry',r,.9)}],
 // 白地に広がる肉料理や飲み物の紙で、文字が読めないもの。
 sheet:[116,116,(c,w,h)=>{const r=seeded(223);fill(c,0,0,w,h,'#f1f1ef');dish(c,w*.5,h*.48,w*.30,'rice',r,.9);rows(c,w*.18,h*.84,w*.64,1,h*.07,'rgba(200,70,60,.55)',r,.5)}],
 map:[150,84,(c,w,h)=>{const r=seeded(227);fill(c,0,0,w,h,'#eef1f2');fill(c,w*.05,h*.10,w*.90,h*.72,'#4f9fc8');for(const [x,y,a,b]of [[.2,.35,.09,.16],[.28,.60,.05,.16],[.5,.34,.08,.14],[.53,.56,.06,.16],[.72,.34,.14,.16],[.82,.64,.06,.08]])oval(c,w*x,h*y,w*a,h*b,'#d9cf8e')}],
 lantern:[120,240,(c,w,h)=>{fill(c,0,0,w,h,'#f0cc17');column(c,'角ハイボール',w*.5,h*.20,w*.27,'#3a3418',.98,600)}],
 // 右奥の壁に並ぶ飲料の広告。人物は描かず、白地と黄色のジョッキの色面だけ。
 poster:[96,146,(c,w,h)=>{fill(c,0,0,w,h,'#eeefee');fill(c,w*.44,h*.12,w*.42,h*.34,'#ecc22e');fill(c,w*.44,h*.08,w*.42,h*.07,'#faf6e6');fill(c,0,h*.90,w,h*.10,'#33548f');c.strokeStyle='rgba(90,70,130,.55)';c.lineWidth=5;c.beginPath();c.moveTo(w*.14,h*.12);c.lineTo(w*.24,h*.44);c.stroke()}],
 notice:[110,110,(c,w,h)=>{const r=seeded(229);fill(c,0,0,w,h,'#7fd0dc');fill(c,w*.10,h*.12,w*.80,h*.16,'rgba(255,255,255,.75)');rows(c,w*.12,h*.40,w*.76,4,h*.13,'rgba(30,80,110,.5)',r,.36)}],
 exit:[84,42,(c,w,h)=>{fill(c,0,0,w,h,'#f2f7f3');fill(c,w*.03,h*.06,w*.94,h*.88,'#1c9a56');oval(c,w*.30,h*.25,h*.10,h*.10,'#fff');poly(c,[[w*.24,h*.38],[w*.36,h*.36],[w*.44,h*.56],[w*.40,h*.60],[w*.33,h*.50],[w*.38,h*.80],[w*.32,h*.82],[w*.26,h*.62],[w*.16,h*.80],[w*.12,h*.74],[w*.22,h*.54]],'#fff');fill(c,w*.60,h*.16,w*.24,h*.70,'#fff')}]
}
function gradientDown(c,w,h,a,b){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);fill(c,0,0,w,h,g)}
function wrapBase(c,w,h,r){fill(c,0,0,w,h,'#f0f1f4');for(let i=0;i<26;i++){c.strokeStyle='rgba(150,150,176,.30)';c.lineWidth=1;const x=w*r(),y=h*r();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.1*r(),y-h*.02,x+w*.16*r(),y+h*.01);c.stroke()}}
function nope(c,x,y,r,inner){inner();c.strokeStyle='#d0463c';c.lineWidth=r*.17;c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke();c.beginPath();c.moveTo(x-r*.7,y-r*.7);c.lineTo(x+r*.7,y+r*.7);c.stroke()}
function glass(c,x,y,r,l){poly(c,[[x-r,y-l/2],[x+r,y-l/2],[x+r*.72,y+l/2],[x-r*.72,y+l/2]],'#e9ecec');poly(c,[[x-r*.9,y-l*.36],[x+r*.9,y-l*.36],[x+r*.66,y+l*.46],[x-r*.66,y+l*.46]],'#fafaf6');oval(c,x,y+l*.54,r*1.5,l*.06,'#2d3036')}
function arc(c,t,x,y,r,a0,a1,size,k){const list=[...t];list.forEach((ch,i)=>{const a=a0+(a1-a0)*i/(list.length-1);c.save();c.translate(x+cos(a)*r,y+sin(a)*r);c.rotate(a+PI/2);text(c,ch,0,0,size,k);c.restore()})}
// 赤い編み目の円。幅のある帯を円の中で組む。
function weave(c,x,y,r){c.save();c.beginPath();c.arc(x,y,r,0,2*PI);c.clip();c.strokeStyle='#c4262c';c.lineWidth=r*.115;for(let j=0;j<7;j++)for(let i=0;i<7;i++){const u=x+(i-3+(j%2)*.5)*r*.40,v=y+(j-3)*r*.33;c.beginPath();c.ellipse(u,v,r*.21,r*.115,(i+j)%2?.5:-.5,0,2*PI);c.stroke()}c.lineWidth=r*.10;c.beginPath();c.arc(x,y,r*.95,0,2*PI);c.stroke();c.restore()}
