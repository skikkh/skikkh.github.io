// セブン‐イレブン 西ゲート店（J-101）とウォータープラザ店（L-102）。
// 平面は公募図17・19頁の区画、公式発表の店内俯瞰図を区画の四隅で透視から戻した位置。
// 色・商品の並び・掲示は会期中の店内写真。読めない札は図形だけで、値段や品名を補わない。
import {fill,words,shape,dot,curve,latin,shelfGoods,shell,matAt,umbrellas,basketStack,screen} from './convenience-kit.js?v=171a'
import {cuts,front,ribWall,entry,upstairs,outside} from './convenience-water-shell.js?v=230au'
import {waterCells} from './convenience-water-print.js?v=230a'
import {ready,plate} from './convenience-water-art.js?v=191a'
const green='#0b8f5c',orange='#f08a2c',red='#d8283c',ink='#23262a',PI=Math.PI
export const lamp=id=>id==='W'?[1.02,.965,.86]:[1.04,.975,.86]

// ---- 看板・掲示 ------------------------------------------------------------
// 点灯看板のロゴ。7は橙から赤へ、欧文は最後だけ小文字のn。
function logo(c,x,y,h,seven=[orange,red],tone=green){
 const u=h/100,at=p=>p.map(([a,b])=>[x+a*u,y+b*u])
 shape(c,at([[0,0],[84,0],[84,25],[60,25],[60,34],[0,34]]),seven[0])
 c.beginPath();c.moveTo(x+84*u,y);c.lineTo(x+84*u,y+12*u);c.quadraticCurveTo(x+57*u,y+46*u,x+55*u,y+112*u)
 c.lineTo(x+22*u,y+112*u);c.quadraticCurveTo(x+25*u,y+58*u,x+58*u,y+18*u);c.closePath();c.fillStyle=seven[1];c.fill()
 const E=o=>shape(c,at([[0,8],[64,8],[64,33],[28,33],[28,48],[60,48],[60,71],[28,71],[28,87],[65,87],[65,112],[0,112]].map(([a,b])=>[a+o,b])),tone)
 shape(c,at([[92,49],[131,49],[131,70],[92,70]]),tone)
 E(143);shape(c,at([[217,8],[245,8],[245,86],[279,86],[279,112],[217,112]]),tone);E(288)
 shape(c,at([[360,8],[390,8],[406,73],[422,8],[451,8],[421,112],[390,112]]),tone);E(459)
 c.beginPath();c.moveTo(x+533*u,y+112*u);c.lineTo(x+533*u,y+22*u);c.lineTo(x+561*u,y+22*u);c.lineTo(x+561*u,y+31*u)
 c.quadraticCurveTo(x+573*u,y+18*u,x+589*u,y+19*u);c.quadraticCurveTo(x+611*u,y+21*u,x+611*u,y+48*u);c.lineTo(x+611*u,y+112*u)
 c.lineTo(x+583*u,y+112*u);c.lineTo(x+583*u,y+55*u);c.quadraticCurveTo(x+582*u,y+45*u,x+572*u,y+45*u);c.quadraticCurveTo(x+562*u,y+45*u,x+561*u,y+56*u);c.lineTo(x+561*u,y+112*u)
 c.closePath();c.fillStyle=tone;c.fill()
}
// 商品の小さい商標。7とELEVEnの帯だけ。
function mark(c,x,y,s){
 shape(c,[[x,y],[x+s,y],[x+s,y+s*.22],[x+s*.62,y+s*1.1],[x+s*.3,y+s*1.1],[x+s*.6,y+s*.28],[x,y+s*.28]],red)
 fill(c,x,y,s*.74,s*.24,orange);fill(c,x-s*.05,y+s*.45,s*1.1,s*.27,'#fff');words(c,'ELEVEn',x,y+s*.68,s*.27,green,{weight:800,face:latin,max:s})
}
function stripes(c,x,y,w,h,list){let a=y;for(const [t,color] of list){fill(c,x,a,w,h*t+.6,color);a+=h*t}}
const bands=[[.24,'#f29a31'],[.14,'#fbfaf4'],[.25,green],[.14,'#fbfaf4'],[.23,'#dc3b34']]

function sdgs(c,w,h){
 // 2025年4月掲載写真。白地に円・角・菱形、右中央へ縦に題字。
 fill(c,0,0,w,h,'#f4f3f1')
 c.beginPath();c.moveTo(0,0);c.lineTo(w*.355,0);c.quadraticCurveTo(w*.35,h*.145,w*.22,h*.145);c.lineTo(0,h*.145);c.fillStyle='#dc2f2c';c.fill()
 c.save();c.translate(w*.775,h*.06);c.rotate(.08);c.beginPath();c.roundRect(-w*.098,-h*.17,w*.2,h*.27,14);c.fillStyle='#efa032';c.fill();c.restore()
 dot(c,w*.865,h*.2,w*.063,w*.063,'#2f7d46');dot(c,w*.238,h*.69,w*.115,w*.115,'#eda042')
 fill(c,0,h*.6,w*.066,h*.17,'#2f7d46')
 shape(c,[[w*.376,h*.255],[w*.494,h*.462],[w*.376,h*.668],[w*.259,h*.462]],'#1c62b8')
 fill(c,w*.78,h*.765,w*.22,h*.235,'#df312d')
 c.beginPath();c.moveTo(w*.625,h);c.quadraticCurveTo(w*.63,h*.86,w*.79,h*.845);c.lineTo(w*.79,h);c.fillStyle='#1d68c2';c.fill()
 const t={align:'center',weight:500}
 words(c,'2024年度',w*.376,h*.455,h*.047,'#eef2f8',t);words(c,'第5回',w*.376,h*.515,h*.047,'#eef2f8',t)
 ;['SDGs','全国子ども','ポスター','コンクール'].forEach((s,i)=>words(c,s,w*.62,h*(.385+i*.077),h*.061,'#3f4146',t))
 ;['2025　5th','SDGs',"Children’s",'Poster Contest'].forEach((s,i)=>words(c,s,w*.62,h*(.7+i*.05),h*.032,'#50525a',{align:'center',weight:500,face:latin}))
}
const dish={
 skewer(c,x,y,s,a){c.save();c.translate(x,y);c.rotate(-.35);fill(c,-s*.95,-s*.42,s*1.9,s*.84,'#e9e4d8');for(const o of [-.2,.2]){curve(c,[[-s*.85,s*o],[s*.95,s*o]],'#d9b680',s*.05);for(let i=0;i<4;i++)dot(c,-s*.6+i*s*.36,s*o,s*.17,s*.15,i%2?a:'#8a4a21')}c.restore()},
 cookie(c,x,y,s,a){dot(c,x,y,s*.62,s*.5,a);for(let i=0;i<7;i++)dot(c,x+s*.4*Math.cos(i*2.4)*(i%3)/2,y+s*.3*Math.sin(i*2.4)*(i%3)/2,s*.08,s*.06,'#40261b')},
 loaf(c,x,y,s,a){c.save();c.translate(x,y);c.rotate(-.35);dot(c,0,0,s*.75,s*.3,a);dot(c,-s*.05,-s*.06,s*.55,s*.13,'#edbf79');c.restore()},
 fried(c,x,y,s){for(let i=0;i<5;i++)dot(c,x+s*.34*Math.cos(i*1.26),y+s*.2*Math.sin(i*1.26),s*.3,s*.22,i%2?'#c97f2f':'#dd9a43')},
 cone(c,x,y,s){shape(c,[[x-s*.22,y+.0*s],[x+s*.22,y],[x,y+s*.8]],'#d99b4f');for(let i=0;i<3;i++)dot(c,x,y-s*.08-i*s*.17,s*(.27-.07*i),s*.13,i%2?'#f4efe2':'#fffdf4');shape(c,[[x-.05*s,y-.5*s],[x+.05*s,y-.5*s],[x,y-.72*s]],'#fffdf4')},
 bowl(c,x,y,s){for(let i=0;i<3;i++)dot(c,x,y-s*.08-i*s*.17,s*(.3-.08*i),s*.14,i%2?'#f4efe2':'#fffdf4');shape(c,[[x-s*.34,y],[x+s*.34,y],[x+s*.25,y+s*.52],[x-s*.25,y+s*.52]],'#1b2f27')},
 glass(c,x,y,s,a,lid=true){shape(c,[[x-s*.3,y-s*.5],[x+s*.3,y-s*.5],[x+s*.22,y+s*.55],[x-s*.22,y+s*.55]],'#e9eeee');shape(c,[[x-s*.28,y-s*.28],[x+s*.28,y-s*.28],[x+s*.22,y+s*.52],[x-s*.22,y+s*.52]],a);if(lid)c.fillStyle='#fff',c.fillRect(x-s*.34,y-s*.6,s*.68,s*.11);fill(c,x-s*.26,y-s*.05,s*.52,s*.08,'#f1994a');fill(c,x-s*.25,y+.05*s,s*.5,s*.08,green)}
}
// 厨房上の5面の献立画面。ウォータープラザ店の会期中写真で読めた品名・番号・価格を記す。
function menu(c,w,h,id){
 const dark='#123b22',mid='#1c7a35',cream='#f5f5ea'
 fill(c,0,0,w,h,dark)
 const a=id==='W'?[0,.297,.553,.679,.797,1]:[0,.205,.434,.562,.698,1],x=i=>a[i]*w
 const code=(s,px,py)=>{fill(c,px,py-h*.05,h*.13,h*.068,'#fff');words(c,s,px+h*.065,py,h*.052,ink,{align:'center',weight:700,face:latin})}
 const item=(s,en,px,py,m,size=.062)=>{words(c,s,px,py,h*size,cream,{max:m});en.forEach((t,i)=>words(c,t,px,py+h*(.058+.046*i),h*.04,'#d8e5d7',{weight:400,face:latin,max:m}))}
 const price=(s,px,py,m)=>words(c,s,px,py,h*.062,'#dfe95b',{weight:600,face:latin,max:m})
 const title=(pre,s,suf,px,py)=>{let q=px;if(pre){words(c,pre,q,py,h*.05,cream);q+=c.measureText(pre).width+h*.02}words(c,s,q,py,h*.092,cream,{weight:800,face:latin});q+=c.measureText(s).width+h*.03;words(c,suf,q,py,h*.052,cream)}
 if(id==='W'){
  title('','Deep-fried food','揚げ物',w*.008,h*.11)
  for(let i=0;i<3;i++)dish.loaf(c,w*(.045+.098*i),h*.31,h*.12,'#c98736')
  title('お店で焼いた','Yakitori','焼き鳥',w*.008,h*.56)
  for(let i=0;i<3;i++)dish.skewer(c,w*(.05+.098*i),h*.74,h*.13,['#a45c28','#7a4321','#b56e36'][i])
  title('お店で焼いた','Baked goods','パン',x(1)+8,h*.11)
  for(let i=0;i<3;i++)dish.loaf(c,x(1)+w*(.045+.08*i),h*.29,h*.13,['#d99b4b','#c5843c','#e3ad60'][i])
  for(let i=0;i<4;i++)dish.cookie(c,x(1)+w*(.035+.062*i),h*.72,h*.1,['#c58845','#8b5b34','#7d8b48','#d7a158'][i])
 }else{
  title('お店で焼いた','Yakitori','焼き鳥',w*.008,h*.12)
  ;[['Y01','焼き鳥もも','Grilled Chicken Thigh'],['Y02','焼き鳥皮','Grilled Chicken Skin'],['Y03','焼き鳥つくね','Grilled Chicken Meatballs']].forEach(([k,s,e],i)=>{
   const px=w*(.012+.066*i);dish.skewer(c,px+w*.026,h*.36,h*.13,['#a45c28','#7a4321','#b56e36'][i]);code(k,px,h*.6);item(s,[e,'with Sauce'],px,h*.7,w*.062)})
  words(c,'1本あたり',w*.058,h*.93,h*.05,cream);price('¥139(税込¥150.12)',w*.103,h*.93,w*.095)
  title('お店で焼いた','Baked sweets','焼き菓子',x(1)+6,h*.12)
  fill(c,x(1)+w*.008,h*.17,w*.112,h*.34,'#f5f3ea');dish.cookie(c,x(1)+w*.034,h*.34,h*.2,'#c58845')
  code('B20',x(1)+w*.063,h*.27);words(c,'チョコクッキー',x(1)+w*.063,h*.36,h*.06,ink,{max:w*.054});words(c,'Chocolate Cookie',x(1)+w*.063,h*.41,h*.04,ink,{weight:400,face:latin,max:w*.054});words(c,'¥186(税込¥200.88)',x(1)+w*.063,h*.48,h*.052,ink,{face:latin,max:w*.054})
  dish.cookie(c,x(1)+w*.146,h*.22,h*.1,'#66743a');code('B21',x(1)+w*.13,h*.33);item('抹茶クッキー',['Matcha & Chocolate','Chip Cookie'],x(1)+w*.13,h*.4,w*.044,.052);price('¥232(税込¥250.56)',x(1)+w*.13,h*.553,w*.044)
  dish.loaf(c,x(1)+w*.198,h*.22,h*.1,'#d99b4b');code('B22',x(1)+w*.179,h*.33);item('焦がしバター香るフィナンシェ',['Brown Butter Financier'],x(1)+w*.179,h*.4,w*.048,.052);price('¥149(税込¥160.92)',x(1)+w*.179,h*.553,w*.046)
  title('お店で焼いた','Japanese sweets','和菓子',x(1)+6,h*.64)
  ;[['W01','みたらし団子','Rice Dumpling with Salty-Sweet Sauce','¥139(税込¥150.12)'],['W02','あん団子','Rice Dumpling with Red Bean Paste','¥139(税込¥150.12)'],['W03','たいやき','Sweet Red Bean Paste Filled Cake','¥176(税込¥190.08)']].forEach(([k,s,e,p],i)=>{
   const px=x(1)+w*(.01+.074*i);i<2?dish.skewer(c,px+w*.034,h*.73,h*.09,i?'#4c2a32':'#b26a2c'):dish.loaf(c,px+w*.036,h*.73,h*.13,'#c98a43');code(k,px,h*.75);item(s,[e],px,h*.85,w*.068,.056);price(p,px,h*.97,w*.06)})
 }
 // 白い2枠
 fill(c,x(2),0,x(3)-x(2),h,'#f7f6f0');words(c,'Soft serve',x(2)+6,h*.1,h*.09,green,{weight:800,face:latin,max:(x(3)-x(2))*.55});words(c,'ソフトクリーム',x(2)+(x(3)-x(2))*.58,h*.1,h*.056,green,{max:(x(3)-x(2))*.4})
 ;[['S01','コーン','in a cone','cone'],['S02','カップ','in a cup','bowl']].forEach(([k,s,e,d],i)=>{
  const y=h*(.13+.44*i),l=x(2)+5,m=x(3)-x(2);fill(c,l,y,m*.36,h*.39,'#1e6f3a');dish[d](c,l+m*.18,y+h*(i?.2:.19),h*.23)
  code(k,l+m*.4,y+h*.075);words(c,'北海道十勝',l+m*.54,y+h*.08,h*.07,ink,{max:m*.43});words(c,'ソフトクリーム',l+m*.4,y+h*.155,h*.07,ink,{max:m*.56});words(c,s,l+m*.4,y+h*.215,h*.052,ink)
  words(c,'Hokkaido Tokachi Soft',l+m*.4,y+h*.265,h*.042,ink,{weight:400,face:latin,max:m*.56});words(c,'Serve '+e,l+m*.4,y+h*.31,h*.042,ink,{weight:400,face:latin,max:m*.56});words(c,'¥250(税込¥270)',l+m*.4,y+h*.38,h*.06,ink,{face:latin,max:m*.56})})
 const s0=x(3),sw=x(4)-s0
 fill(c,s0,0,sw,h,'#7cc142');fill(c,s0,0,sw,h*.085,red);words(c,'スムージーカップはスタッフからお渡しします。',s0+sw/2,h*.045,h*.042,'#fff',{align:'center',max:sw*.94});words(c,'The staff will hand you a smoothie cup.',s0+sw/2,h*.078,h*.028,'#fff',{align:'center',weight:400,face:latin,max:sw*.8})
 words(c,'Smoothies',s0+sw*.16,h*.18,h*.09,'#173c20',{weight:800,face:latin,max:sw*.48});words(c,'スムージー',s0+sw*.67,h*.18,h*.05,'#173c20',{max:sw*.3})
 dish.glass(c,s0+sw*.18,h*.36,h*.17,'#5f9f3a');dot(c,s0+sw*.36,h*.3,h*.07,h*.07,'#6a4a9c');words(c,'限定',s0+sw*.36,h*.32,h*.058,'#fff',{align:'center',weight:800})
 words(c,'香り広がる',s0+sw*.47,h*.3,h*.075,'#173c20',{weight:800,max:sw*.5});words(c,'抹茶スムージー',s0+sw*.47,h*.38,h*.075,'#173c20',{weight:800,max:sw*.52});words(c,'Matcha Smoothie',s0+sw*.47,h*.43,h*.045,'#173c20',{weight:400,face:latin,max:sw*.5});words(c,'¥371(税込¥400.68)',s0+sw*.47,h*.5,h*.06,'#173c20',{face:latin,max:sw*.5})
 fill(c,s0,h*.55,sw,h*.45,mid)
 ;[['いちごバナナ','ソイスムージー','¥306(税込¥330.48)','#e8a0a8'],['ベリーベリー','ヨーグルト','','#b85a80'],['グリーン','スムージー','¥278(税込¥300.24)','#7db548']].forEach(([p,q,r,t],i)=>{const px=s0+sw*(.17+.33*i);dish.glass(c,px,h*.65,h*.11,t);words(c,p,px,h*.8,h*.05,'#fff',{align:'center',max:sw*.31});words(c,q,px,h*.86,h*.05,'#fff',{align:'center',max:sw*.31});if(r)words(c,r,px,h*.96,h*.045,'#dfe95b',{align:'center',face:latin,max:sw*.31})})
 const d0=x(4),dw=w-d0
 fill(c,d0,0,dw,h,'#176a30');words(c,'Drinks',d0+dw*.02,h*.12,h*.105,'#fff',{weight:800,face:latin,max:dw*.18});words(c,'ドリンク',d0+dw*.21,h*.12,h*.06,'#fff')
 fill(c,d0+dw*.48,0,dw*.52,h*.1,red);words(c,'アイスは冷凍ケースからカップをお持ちください。',d0+dw*.74,h*.05,h*.045,'#fff',{align:'center',max:dw*.5});words(c,'For ice coffee and ice tea, bring a cup from the freezer.',d0+dw*.74,h*.086,h*.032,'#fff',{align:'center',weight:400,face:latin,max:dw*.48})
 ;[['コーヒー','Coffee','¥112','¥120.96~','','#4a2415','#ece7da'],['カフェラテ','Cafe Latte','¥176','¥190.08~','¥223(税込¥240.84~)','#c99a63','#d9b980'],['セレクト ブレンドコーヒー','Selectable Origin Blend Coffee','¥130~','','','#3a2018','#1f3557']].forEach(([s,e,p,q,r,t,u],i)=>{
  const px=d0+dw*(.05+.32*i);dish.glass(c,px+dw*.12,h*.27,h*.17,u);dish.glass(c,px+dw*.045,h*.36,h*.22,t)
  words(c,s,px,h*.61,h*.058,'#fff',{max:dw*.27});words(c,e,px,h*.67,h*.042,'#dfeade',{weight:400,face:latin,max:dw*.27})
  fill(c,px,h*.735,dw*.034,h*.055,red);words(c,'HOT',px+dw*.017,h*.777,h*.038,'#fff',{align:'center',weight:700,face:latin,max:dw*.03});words(c,p+(q?'(税込'+q+')':''),px+dw*.042,h*.785,h*.055,'#dfe95b',{face:latin,max:dw*.2});if(r){fill(c,px,h*.8,dw*.034,h*.055,'#2d86c6');words(c,'ICE',px+dw*.017,h*.842,h*.038,'#fff',{align:'center',weight:700,face:latin,max:dw*.03});words(c,r,px+dw*.042,h*.85,h*.055,'#dfe95b',{face:latin,max:dw*.2})}})
 for(let i=1;i<5;i++)fill(c,x(i)-1.5,0,3,h,'#0d1a12')
}
function queue(c,w,h){
 fill(c,0,0,w,h,'#cfdcf2');fill(c,0,0,w/2,h*.17,'#2459a8');fill(c,w/2,0,w/2,h*.17,'#cf2634')
 words(c,'調理中',w*.2,h*.125,h*.12,'#fff',{align:'center'});words(c,'1/1',w*.42,h*.125,h*.11,'#fff',{align:'center',face:latin});words(c,'出来上り',w*.69,h*.125,h*.12,'#fff',{align:'center'});words(c,'1/1',w*.92,h*.125,h*.11,'#fff',{align:'center',face:latin})
 ;['166','165','329','328'].forEach((s,i)=>{fill(c,w*.03,h*(.22+.17*i),w*.14,h*.13,'#f7f8fb');words(c,s,w*.1,h*(.32+.17*i),h*.11,ink,{align:'center',weight:500,face:latin})})
 ;['164','163'].forEach((s,i)=>{fill(c,w*.53,h*(.22+.18*i),w*.22,h*.15,'#ecd834');words(c,s,w*.64,h*(.34+.18*i),h*.14,ink,{align:'center',weight:700,face:latin})})
}
// 壁の光る切文字。黒い木質壁の上に、輪郭だけが温白色に光る。
function future(c,w,h){
 // 木目の黒い壁に、真鍮色の切文字と裏からの光。2025年9月の会計写真の形に合わせた。
 fill(c,0,0,w,h,'#1d1917');for(let i=0;i<w;i+=26)fill(c,i,0,1.4,h,'#141110')
 const X=w*.03,Y=h*.05,W=w*.29,H=h*.9,at=(a,b)=>[X+a*W,Y+b*H],metal=c.createLinearGradient(X,Y,X+W,Y+H);for(const [t,v] of [[0,'#8d785a'],[.3,'#d8c6a0'],[.52,'#97815f'],[.8,'#c5b089'],[1,'#7c694d']])metal.addColorStop(t,v)
 const glow=draw=>{c.lineJoin='round';c.shadowColor='#ffcf8a';c.shadowBlur=h*.05;c.strokeStyle='#ffe6ba';c.lineWidth=h*.02;draw();c.stroke();c.shadowBlur=0;c.fillStyle=metal;c.fill()}
 glow(()=>{c.beginPath();c.moveTo(...at(0,0));c.lineTo(...at(1,0));c.lineTo(...at(1,.065));c.quadraticCurveTo(...at(.68,.1),...at(.53,.265));c.lineTo(...at(0,.265));c.closePath()})
 glow(()=>{c.beginPath();c.moveTo(...at(1,.1));c.quadraticCurveTo(...at(.5,.16),...at(.41,.485));c.lineTo(...at(.78,.485));c.quadraticCurveTo(...at(.82,.36),...at(1,.29));c.closePath()})
 glow(()=>{c.beginPath();c.moveTo(...at(.335,.71));c.lineTo(...at(.71,.71));c.lineTo(...at(.71,1));c.lineTo(...at(.335,1));c.closePath()})
 const line=(t,x,y,size,max,weight)=>{c.font=weight+' '+size+'px '+latin;c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';c.shadowColor='#ffcf8a';c.shadowBlur=h*.045;c.strokeStyle='#ffe9c4';c.lineWidth=h*.022;c.strokeText(t,x,y,max);c.shadowBlur=0;c.fillStyle='#b29d79';c.fillText(t,x,y,max)}
 line('ELEVEn',X-W*.03,Y+H*.678,H*.225,W*1.05,900)
 ;['Building','a joyful future,','together.'].forEach((t,i)=>line(t,w*.4,h*(.3+.293*i),h*.262,w*.585,700))
}
// 会計機の化粧。上から白・橙・白・緑・白・赤・白。
const till=[[.14,'#f4f2ec'],[.12,'#e98a35'],[.12,'#f4f2ec'],[.22,'#138a4c'],[.12,'#f4f2ec'],[.13,'#d02c33'],[.15,'#f4f2ec']]
function kiosk(c,w,h,id){
 if(id==='W'){
  // 注文端末の待受画面。
  fill(c,0,0,w,h,'#f4f5ef');shape(c,[[0,0],[w,0],[w,h*.2],[0,h*.44]],'#42a348');shape(c,[[0,h*.66],[w*.6,h*.6],[w,h*.83],[w,h],[0,h]],'#2f8f43');shape(c,[[w*.55,0],[w,0],[w,h*.24]],'#c7dd74')
  dot(c,w*.3,h*.17,w*.24,h*.075,'#f6f3ea');dish.fried(c,w*.3,h*.155,w*.28);dish.bowl(c,w*.62,h*.12,w*.17);dot(c,w*.78,h*.2,w*.17,h*.05,'#f6f3ea');dish.fried(c,w*.78,h*.19,w*.2)
  words(c,'Deep-fried food',w*.06,h*.29,h*.03,'#fff',{weight:500,face:latin,max:w*.5});words(c,'Yakitori',w*.12,h*.325,h*.03,'#fff',{weight:500,face:latin})
  words(c,'お店で',w*.18,h*.4,h*.024,ink);['焼いた','揚げた','淹れた'].forEach((s,i)=>{c.beginPath();c.roundRect(w*(.37+.17*i),h*.377,w*.15,h*.033,h*.016);c.fillStyle='#f5e27a';c.fill();words(c,s,w*(.445+.17*i),h*.4,h*.021,ink,{align:'center'})})
  words(c,'ファストフードのご注文',w*.5,h*.46,h*.047,ink,{align:'center',weight:800,max:w*.9})
  c.beginPath();c.roundRect(w*.27,h*.485,w*.46,h*.06,6);c.fillStyle='#d13232';c.fill();words(c,'ご注文開始 〉',w*.5,h*.527,h*.036,'#fff',{align:'center',weight:700,max:w*.4})
  dot(c,w*.5,h*.7,w*.29,h*.105,'#c08b52');dot(c,w*.48,h*.7,w*.23,h*.085,'#d7642f');for(let i=0;i<6;i++)dot(c,w*(.48+.13*Math.cos(i*1.05)),h*(.7+.05*Math.sin(i*1.05)),w*.05,h*.02,'#f7eeda');dish.glass(c,w*.14,h*.68,w*.17,'#c9762e');dish.cookie(c,w*.8,h*.79,w*.14,'#c98f4c')
  words(c,'Drinks・Pizza・Baked goods',w*.05,h*.86,h*.026,'#e6f1dc',{weight:500,face:latin,max:w*.7});words(c,'Baked sweets',w*.1,h*.89,h*.026,'#e6f1dc',{weight:500,face:latin})
  ;['日本語','English','简体中文'].forEach((s,i)=>{fill(c,w*(.05+.2*i),h*.925,w*.18,h*.045,'#24282c');words(c,s,w*(.14+.2*i),h*.956,h*.024,'#fff',{align:'center',max:w*.16})})
  ;['こちらで注文・発券後、','カウンターでレシートを渡し、','お会計してください'].forEach((s,i)=>words(c,s,w*.66,h*(.935+.021*i),h*.016,ink,{max:w*.32}))
 }else{
  fill(c,0,0,w,h,'#23492e');words(c,'お店で焼いた',w*.05,h*.075,h*.025,'#fff');words(c,'パン・ピザ',w*.36,h*.078,h*.042,'#fff',{weight:800,max:w*.32});words(c,'Baked goods･Pizza',w*.69,h*.075,h*.024,'#fff',{weight:500,face:latin,max:w*.28})
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=w*(.045+.31*i),y=h*(.1+.155*j);c.beginPath();c.roundRect(x,y,w*.29,h*.145,5);c.fillStyle='#f8f7f0';c.fill();dish[(i+j)%3?'loaf':'cookie'](c,x+w*.145,y+h*.052,w*.13,['#d99b4b','#c5843c','#e0b063'][(i*2+j)%3]);fill(c,x+w*.03,y+h*.1,w*.2,h*.009,'#8c8f86');fill(c,x+w*.03,y+h*.121,w*.13,h*.011,'#3a3c3a')}
  words(c,'1/3',w*.5,h*.765,h*.03,'#fff',{align:'center',face:latin});fill(c,w*.04,h*.8,w*.92,h*.105,'#eef2ea');fill(c,w*.04,h*.92,w*.92,h*.06,'#f8f8f3');words(c,'¥298',w*.72,h*.967,h*.044,ink,{face:latin})
 }
}
function coffee(c,w,h){
 fill(c,0,0,w,h,'#d8d9d6');fill(c,0,h*.04,w,h*.075,'#eceae4');words(c,'7',w*.5,h*.095,h*.06,ink,{align:'center',weight:800,face:latin})
 stripes(c,0,h*.115,w,h*.36,[[.23,'#ed8d2e'],[.17,'#fbfaf5'],[.24,green],[.16,'#fbfaf5'],[.2,'#d43235']])
 fill(c,w*.22,h*.155,w*.56,h*.27,'#191b1e');fill(c,w*.26,h*.17,w*.48,h*.24,'#cbe8e3');dish.glass(c,w*.5,h*.28,h*.11,'#4a2415');fill(c,w*.32,h*.375,w*.36,h*.018,'#f4f7f4')
 fill(c,0,h*.475,w,h*.525,'#dadbd8');fill(c,w*.18,h*.5,w*.64,h*.46,'#17181a');dot(c,w*.5,h*.53,w*.17,h*.03,'#c4c5c4');fill(c,w*.24,h*.62,w*.52,h*.3,'#2a2b2d');fill(c,w*.31,h*.63,w*.07,h*.27,'#4b4d50')
}

// ---- ウォータープラザ店の窓絵（2025年春の掲載写真） ----
const feet=(c,list,color)=>{for(const [a,b,d,e,f,g] of list){curve(c,[[a,b],[d,e,f,g]],color,6);dot(c,f+4,g+2,10,5,color,-.2)}}
// 両端の2枚は公式キャラクターの窓。原画があるときだけ絵と説明文を置き、ないときは白いフィルムのままにする。
const windows=[
 (c,w,h)=>{if(!plate('left',c,w,h))return;words(c,'大阪・関西万博 公式キャラクター',w*.6,h*.945,h*.017,ink,{weight:500});words(c,'ミャクミャク',w*.6,h*.968,h*.021,ink,{weight:500});words(c,'©Expo 2025',w*.05,h*.968,h*.016,ink,{weight:400,face:latin})},
 (c,w,h)=>{
  // ななチキと冷やし中華
  curve(c,[[w*.27,h*.2],[w*.1,h*.12,w*.12,h*.25]],'#8cc63f',7);dot(c,w*.13,h*.26,11,9,'#8cc63f');curve(c,[[w*.76,h*.22],[w*.9,h*.2,w*.93,h*.07]],'#8cc63f',7);dot(c,w*.94,h*.055,12,9,'#8cc63f')
  c.beginPath();c.moveTo(w*.29,h*.34);c.quadraticCurveTo(w*.24,h*.05,w*.38,h*.035);c.quadraticCurveTo(w*.55,h*.0,w*.68,h*.05);c.quadraticCurveTo(w*.77,h*.15,w*.73,h*.35);c.closePath();c.fillStyle='#df9a3f';c.fill()
  for(let i=0;i<18;i++)dot(c,w*(.33+.36*((i*.37)%1)),h*(.06+.2*((i*.61)%1)),5,3.4,i%2?'#c9812c':'#ecb260',i)
  for(const x of [.44,.61])curve(c,[[w*(x-.03),h*.14],[w*x,h*.115,w*(x+.03),h*.14]],'#4a2a18',4.5);dot(c,w*.525,h*.2,13,19,'#b02a28');dot(c,w*.525,h*.212,8,9,'#ea6a62')
  shape(c,[[w*.22,h*.26],[w*.83,h*.25],[w*.76,h*.47],[w*.29,h*.48]],'#eebcd9');for(const y of [.35,.385])curve(c,[[w*.25,h*y],[w*.8,h*(y-.007)]],'#fff',4)
  feet(c,[[w*.4,h*.475,w*.4,h*.51,w*.35,h*.53],[w*.6,h*.47,w*.61,h*.52,w*.6,h*.55]],'#8cc63f')
  dot(c,w*.53,h*.75,w*.4,h*.135,'#e9f3f7');dot(c,w*.53,h*.745,w*.37,h*.12,'#fbfdfb');dot(c,w*.55,h*.745,w*.26,h*.1,'#f0d463')
  for(let i=0;i<9;i++){curve(c,[[w*(.38+.012*i),h*(.655+.004*i)],[w*(.45+.012*i),h*(.71+.003*i)]],'#d23a34',4);curve(c,[[w*(.72+.014*i),h*(.69+.012*i)],[w*(.62+.016*i),h*(.74+.013*i)]],'#6fae45',4);curve(c,[[w*(.33+.016*i),h*.79],[w*(.37+.016*i),h*.84]],'#e79ab4',5)}
  for(const [x,y] of [[.6,.665],[.68,.675]])dot(c,w*x,h*y,w*.085,h*.032,'#dcb88b',.2);dot(c,w*.24,h*.69,w*.085,h*.05,'#fff');dot(c,w*.24,h*.69,w*.042,h*.025,'#f0a12b')
  dot(c,w*.44,h*.745,5,7,ink);dot(c,w*.65,h*.75,5,7,ink);curve(c,[[w*.47,h*.785],[w*.55,h*.835,w*.63,h*.79]],'#c4262c',9)
  feet(c,[[w*.4,h*.88,w*.38,h*.92,w*.36,h*.945],[w*.66,h*.88,w*.68,h*.92,w*.69,h*.945]],'#e99a33')},
 (c,w,h)=>{
  // 冷たいコーヒーと丸いパン。小さい写真で確認できる外形だけを描く。
  curve(c,[[w*.32,h*.22],[w*.17,h*.2,w*.17,h*.1]],'#3c86c8',7);curve(c,[[w*.68,h*.24],[w*.83,h*.26,w*.82,h*.37]],'#3c86c8',7);shape(c,[[w*.3,h*.1],[w*.7,h*.1],[w*.64,h*.44],[w*.36,h*.44]],'#dfe9ea');shape(c,[[w*.32,h*.16],[w*.68,h*.16],[w*.635,h*.43],[w*.365,h*.43]],'#3b241c');fill(c,w*.27,h*.075,w*.46,h*.03,'#f3f6f4');curve(c,[[w*.55,h*.08],[w*.59,h*-.01]],'#ffffff',8)
  for(const x of [.44,.56])dot(c,w*x,h*.25,6,8,'#fff');curve(c,[[w*.45,h*.31],[w*.5,h*.345,w*.55,h*.31]],'#ea6a62',6);feet(c,[[w*.43,h*.44,w*.42,h*.48,w*.38,h*.5],[w*.57,h*.44,w*.59,h*.48,w*.61,h*.5]],'#3c86c8')
  curve(c,[[w*.27,h*.75],[w*.13,h*.72,w*.13,h*.63]],'#e78b2f',7);curve(c,[[w*.74,h*.75],[w*.87,h*.76,w*.88,h*.67]],'#e78b2f',7);dot(c,w*.5,h*.735,w*.27,h*.145,'#efcf3f');for(let i=-2;i<3;i++){curve(c,[[w*(.5+.09*i),h*.61],[w*(.5+.12*i),h*.735,w*(.5+.09*i),h*.86]],'#d8ae2c',3)}
  for(const x of [.42,.58])dot(c,w*x,h*.715,6,8,ink);curve(c,[[w*.43,h*.77],[w*.5,h*.81,w*.57,h*.77]],'#c4262c',6);feet(c,[[w*.42,h*.875,w*.41,h*.91,w*.37,h*.94],[w*.58,h*.875,w*.6,h*.91,w*.63,h*.94]],'#e78b2f')},
 (c,w,h)=>{
  // おにぎりと星形眼鏡のソフトクリーム
  curve(c,[[w*.2,h*.27],[w*.08,h*.25,w*.05,h*.17]],'#eda43a',7);curve(c,[[w*.73,h*.16],[w*.82,h*.12,w*.77,h*.05]],'#eda43a',7);dot(c,w*.78,h*.04,11,8,'#eda43a')
  c.beginPath();c.moveTo(w*.17,h*.31);c.quadraticCurveTo(w*.13,h*.1,w*.27,h*.055);c.quadraticCurveTo(w*.44,h*.03,w*.56,h*.13);c.lineTo(w*.9,h*.25);c.quadraticCurveTo(w*.86,h*.4,w*.62,h*.455);c.quadraticCurveTo(w*.34,h*.5,w*.22,h*.455);c.closePath();c.fillStyle='#f7f5e6';c.fill();c.strokeStyle='#dcd8bd';c.lineWidth=3;c.stroke()
  shape(c,[[w*.16,h*.31],[w*.45,h*.355],[w*.66,h*.16],[w*.91,h*.25],[w*.86,h*.36],[w*.62,h*.455],[w*.24,h*.465]],'#1f2a24');curve(c,[[w*.45,h*.355],[w*.42,h*.44]],'#e9e8d8',3)
  for(let i=0;i<9;i++)dot(c,w*(.22+.045*(i%4)),h*(.1+.024*Math.floor(i/3)+.004*(i%2)),2.4,3.6,ink,.4);dot(c,w*.27,h*.23,6,8,'#5c7b86');dot(c,w*.42,h*.2,6,8,'#5c7b86');curve(c,[[w*.32,h*.275],[w*.4,h*.285,w*.45,h*.245]],'#d02d2b',7)
  feet(c,[[w*.52,h*.46,w*.53,h*.49,w*.5,h*.52],[w*.7,h*.43,w*.78,h*.45,w*.82,h*.47]],'#eda43a')
  shape(c,[[w*.26,h*.69],[w*.56,h*.68],[w*.47,h*.92]],'#dfa04e');for(let i=1;i<4;i++){curve(c,[[w*(.26+.07*i),h*.688],[w*(.39+.04*i),h*(.93-.035*i)]],'#c4803a',2);curve(c,[[w*(.56-.07*i),h*.684],[w*(.35+.02*i),h*(.75+.03*i)]],'#c4803a',2)}
  for(const [y,r] of [[.675,.16],[.645,.14],[.612,.1],[.585,.055]])dot(c,w*.41,h*y,w*r,h*.028,'#fbf8ec');for(let i=0;i<4;i++)curve(c,[[w*(.29+.018*i),h*(.664-.027*i)],[w*.41,h*(.684-.028*i),w*(.53-.018*i),h*(.66-.027*i)]],'#e4dfcb',2)
  for(const x of [.345,.475]){const p=[];for(let i=0;i<10;i++){const r=i%2?w*.029:w*.062,a=-PI/2+i*PI/5;p.push([w*x+r*Math.cos(a),h*.638+r*.95*Math.sin(a)])}shape(c,p,'#2f7fc9');dot(c,w*x,h*.64,w*.023,w*.02,'#d6e9f6')}curve(c,[[w*.37,h*.683],[w*.42,h*.7,w*.46,h*.68]],'#d02d2b',7)
  curve(c,[[w*.29,h*.76],[w*.14,h*.76,w*.17,h*.81]],'#b0369c',6);curve(c,[[w*.53,h*.74],[w*.63,h*.73,w*.66,h*.645]],'#b0369c',6);dot(c,w*.67,h*.635,9,7,'#b0369c');feet(c,[[w*.42,h*.87,w*.4,h*.92,w*.36,h*.945],[w*.49,h*.88,w*.58,h*.87,w*.63,h*.9]],'#b0369c')},
 (c,w,h)=>{if(!plate('right',c,w,h))return;words(c,'大阪・関西万博 公式キャラクター',w*.05,h*.945,h*.017,ink,{weight:500});words(c,'ミャクミャク',w*.05,h*.968,h*.021,ink,{weight:500});words(c,'©Expo 2025',w*.74,h*.968,h*.016,ink,{weight:400,face:latin})}
]

// ---- 商品の版面 ----
function goods(cell){
 const rice=(name,s,e,p)=>cell(name,128,112,(c,w,h)=>{fill(c,0,0,w,h,'#f8f7f2');stripes(c,0,h*.2,w,h*.8,[[.2,'#f0922f'],[.17,'#fff'],[.3,green],[.13,'#fff'],[.2,'#d53742']]);fill(c,w*.3,h*.26,w*.4,h*.66,'#fbfaf6');mark(c,w*.45,h*.3,w*.1);words(c,s,w*.5,h*.6,h*.15,ink,{align:'center',max:w*.36});words(c,e,w*.5,h*.7,h*.07,ink,{align:'center',weight:400,face:latin,max:w*.36});if(p)words(c,p,w*.5,h*.84,h*.09,ink,{align:'center',face:latin,max:w*.37})})
 rice('rice1','しゃけ','Grilled Salmon','¥155(税込¥167.40)');rice('rice2','紀州南高梅','Pickled Plum','')
 const bread=(name,a,b)=>cell(name,128,96,(c,w,h)=>{fill(c,0,0,w,h,'#e6e3d9');stripes(c,0,h*.05,w*.2,h*.9,bands);stripes(c,w*.82,h*.05,w*.18,h*.9,bands);dot(c,w*.5,h*.55,w*.3,h*.38,a);dot(c,w*.46,h*.45,w*.2,h*.2,b);fill(c,w*.34,h*.12,w*.34,h*.25,'#fbf9f1');mark(c,w*.37,h*.15,w*.07);fill(c,w*.47,h*.18,w*.18,h*.03,'#5e5851');fill(c,w*.47,h*.26,w*.13,h*.03,'#8d867b')})
 bread('bread1','#b97a3a','#d9a25c');bread('bread2','#5a3524','#7d4f35');bread('bread3','#e4c98f','#f1deb2')
 const label=(name,s,bg,fg,strip,small='')=>cell(name,120,64,(c,w,h)=>{fill(c,0,0,w,h,bg);fill(c,0,0,w,h*.13,strip);fill(c,0,h*.87,w,h*.13,strip);words(c,s,w*.5,h*.6,h*.36,fg,{align:'center',weight:800,max:w*.62});if(small)words(c,small,w*.5,h*.8,h*.14,fg,{align:'center',max:w*.6})})
 label('mugi','むぎ茶','#f4f1e8','#3b2a20','#a4432b');label('oolong','烏龍茶','#f3efe6','#2b2524','#b5532d');label('jasmine','ジャスミン茶','#eef3f4','#26475f','#3f8fc0');label('green','お〜いお茶','#5aa733','#ffffff','#2f7a2a');label('water','天然水','#dcecf4','#1e63a9','#5fb1dd');label('cola','','#b81f2a','#fff','#8f1420');label('citrus','','#f2d535','#a87413','#6fae3b');label('barley','','#e2662b','#fff','#2b4a8f')
 const ice=(name,s,bg,fg,a,e='')=>cell(name,144,76,(c,w,h)=>{fill(c,0,0,w,h,bg);shape(c,[[w*.62,0],[w,0],[w,h],[w*.5,h]],a);words(c,s,w*.06,h*.5,h*.34,fg,{weight:900,max:w*.62,line:'#ffffff66',width:2});if(e)words(c,e,w*.08,h*.8,h*.2,fg,{weight:700,face:latin,max:w*.5})})
 ice('ice1','板チョコ','#4c2219','#f5e7d2','#bb2430');ice('ice2','ジャンボ','#f3ead4','#17489a','#e08c2d','VANILLA');ice('ice3','匠茶最中','#26361d','#e8dfb4','#6d8b36','MATCHA');ice('ice4','カリッとアーモンド','#8e1f24','#f8ead6','#542018')
 const box=(name,s,bg,a)=>cell(name,144,108,(c,w,h)=>{fill(c,0,0,w,h,bg);fill(c,0,0,w,h*.16,a);dot(c,w*.62,h*.62,w*.2,h*.3,'#f2f2ec');dot(c,w*.62,h*.52,w*.16,h*.12,'#24302c');dot(c,w*.62,h*.52,w*.04,w*.04,'#f0c34b');fill(c,w*.05,h*.3,w*.25,h*.28,'#fff');mark(c,w*.1,h*.33,w*.14);words(c,s,w*.05,h*.93,h*.13,'#fff',{weight:900,face:latin,max:w*.8,line:ink,width:3})})
 box('zaku','ZAKUPLA-KUN','#0d8a58','#e9ece6');box('gunpla','GUNPLA-KUN','#ece7dc','#cf2c31')
 cell('tee',256,300,(c,w,h)=>{fill(c,0,0,w,h,'#f4f1e6');const o='#e4632d',g='#1f9a5b';fill(c,w*.26,h*.36,w*.5,h*.055,o);fill(c,w*.29,h*.375,w*.44,h*.014,'#fff');for(let i=0;i<5;i++){c.strokeStyle=i%2?g:o;c.lineWidth=3;c.strokeRect(w*(.3+.09*i),h*.42,w*.08,h*.1)}curve(c,[[w*.27,h*.53],[w*.76,h*.53]],o,3);c.strokeRect(w*.52,h*.53,w*.2,h*.07);for(const x of [.56,.68])dot(c,w*x,h*.61,7,7,g);shape(c,[[w*.15,h*.45],[w*.2,h*.37],[w*.25,h*.45]],g);c.strokeStyle=o;c.strokeRect(w*.17,h*.52,w*.05,h*.08);c.strokeRect(w*.8,h*.42,w*.08,h*.1);for(let i=0;i<4;i++)curve(c,[[w*(.3+.07*i),h*.55],[w*(.3+.07*i),h*.61]],i%2?o:g,3)})
 cell('bag',112,96,(c,w,h)=>stripes(c,0,0,w,h,[[.2,'#f3a22d'],[.2,'#fbfaf4'],[.22,'#139a63'],[.19,'#fbfaf4'],[.19,'#ee6a2c']]))
 cell('ucc',72,120,(c,w,h)=>{fill(c,0,0,w,h*.36,'#c5652b');fill(c,0,h*.36,w,h*.32,'#f7f5ef');fill(c,0,h*.68,w,h*.32,'#d32b34');words(c,'UCC',w*.5,h*.5,h*.14,red,{align:'center',weight:900,face:latin});words(c,'MILK',w*.5,h*.58,h*.075,'#25509d',{align:'center',weight:800,face:latin});words(c,'COFFEE',w*.5,h*.655,h*.075,'#25509d',{align:'center',weight:800,face:latin});words(c,'ミルクコーヒー',w*.5,h*.8,h*.07,'#fff',{align:'center',max:w*.9});words(c,'SINCE 1969',w*.5,h*.87,h*.055,'#fff',{align:'center',face:latin})})
 cell('uv',72,120,(c,w,h)=>{fill(c,0,0,w,h,'#ece8dd');fill(c,0,0,w,h*.3,'#1b3d8c');words(c,'NIVEA',w*.5,h*.17,h*.13,'#fff',{align:'center',weight:700,face:latin});c.beginPath();c.roundRect(w*.28,h*.36,w*.44,h*.56,12);c.fillStyle='#223f9b';c.fill();words(c,'UV',w*.5,h*.66,h*.12,'#f0dd9d',{align:'center',weight:700,face:latin});fill(c,w*.32,h*.84,w*.36,h*.09,'#c9a955')})
 cell('mist',72,120,(c,w,h)=>{fill(c,0,0,w,h,'#cdeaf0');fill(c,0,0,w,h*.2,'#28a6bd');words(c,'Bioré UV',w*.5,h*.14,h*.1,'#fff',{align:'center',weight:700,face:latin,max:w*.86});c.beginPath();c.roundRect(w*.28,h*.3,w*.44,h*.62,12);c.fillStyle='#1c9db2';c.fill()})
 // 品名まで読めない袋は、色の区切りと写真の濃淡だけを残す。
 const bag=(name,a,b,d)=>cell(name,88,108,(c,w,h)=>{fill(c,0,0,w,h,a);fill(c,0,0,w,h*.07,'#dedbd3');fill(c,0,h*.94,w,h*.06,'#dedbd3');shape(c,[[0,h*.3],[w,h*.18],[w,h*.44],[0,h*.52]],b);dot(c,w*.5,h*.7,w*.33,h*.16,d);dot(c,w*.4,h*.67,w*.12,h*.07,'#f4ead0')})
 bag('sackR','#c53531','#f3dfb0','#8b4a25');bag('sackY','#e9bb35','#c33c2f','#d28d34');bag('sackG','#3f8e4a','#efe3a8','#b9a45a');bag('sackB','#24539a','#f3f3ee','#d49a49');bag('sackK','#2a2a2c','#c9a24c','#6d4329');bag('sackW','#e9e8e2','#5aa7c7','#cdd7da')
 cell('can',88,72,(c,w,h)=>{fill(c,0,0,w,h,'#dfa62e');fill(c,0,h*.2,w,h*.6,'#3c8a45');dot(c,w*.5,h*.5,w*.24,h*.24,'#f3ecd9')})
 cell('carton',64,112,(c,w,h)=>{fill(c,0,0,w,h,'#f2efe6');stripes(c,0,h*.1,w,h*.3,bands);dish.glass(c,w*.5,h*.68,h*.2,'#a86a3b',false)})
 cell('box7',72,120,(c,w,h)=>{fill(c,0,0,w,h,'#f4f3ef');stripes(c,0,h*.16,w,h*.12,[[.34,orange],[.33,green],[.33,red]]);words(c,'SEVENCAFÉ',w*.5,h*.4,h*.07,ink,{align:'center',weight:700,face:latin,max:w*.8})})
 cell('pots',128,72,(c,w,h)=>{fill(c,0,0,w,h,'#f4eed8');stripes(c,0,0,w,h*.28,[[.33,orange],[.33,green],[.34,red]]);mark(c,w*.08,h*.4,h*.3);fill(c,w*.4,h*.45,w*.48,h*.08,'#5f5b50');fill(c,w*.4,h*.64,w*.32,h*.07,'#9b9585')})
}
// 右の縦リブ壁に付く黒い案内板。公式VRでは地図の形までが見え、文字は読めないので線の濃淡に留める。
function plazaMap(c,w,h){
 const at=list=>list.map(([x,y])=>[x*w,y*h])
 fill(c,0,0,w,h,'#201d23');shape(c,at([[.122,.613],[.312,.273],[.353,.2],[.765,.197],[.792,.513],[.611,.867],[.321,.867],[.262,.803]]),'#a39da6')
 shape(c,at([[.38,.227],[.529,.227],[.529,.54],[.588,.547],[.588,.562],[.403,.562],[.394,.733],[.38,.733]]),'#2b272d');shape(c,at([[.566,.307],[.674,.307],[.683,.367],[.747,.373],[.742,.413],[.566,.416]]),'#efedf2');dot(c,w*.557,h*.76,h*.034,h*.034,'#ece8e4')
 fill(c,w*.835,h*.62,w*.034,h*.273,'#c3dce1');for(let i=0;i<5;i++)fill(c,w*.885,h*(.63+.056*i),w*(.05+.012*(i%3)),h*.014,'#77727b')
 for(let i=0;i<9;i++)fill(c,w*(.041+.0215*i),h*.075,w*.0165,h*.062,i%3===1?'#cfccd2':'#e6e4e8');fill(c,w*.041,h*.16,w*.195,h*.02,'#a9a6ad')
}
// ウォータープラザ店で使わない版。棟の正面と2階の版を足すため、この店だけ省いて背の高い順に詰める。
const spare=['avatar','band','pet','self','zaku','gunpla','carton']
export function print(cell,{id}){
 if(id==='W')return sheet(cell,id)
 const list=[],keep=(...a)=>list.push(a)
 sheet(keep,id);waterCells(keep)
 for(const a of list.filter(a=>!spare.includes(a[0])).sort((a,b)=>b[2]-a[2]||b[1]-a[1]))cell(...a)
}
function sheet(cell,id){
 cell('menu',1480,240,(c,w,h)=>menu(c,w,h,id))
 cell('queue',300,180,queue)
 if(id==='P')cell('plazaMap',340,208,plazaMap)
 if(id==='W')cell('sdgs',1040,590,sdgs)
 else windows.forEach((draw,i)=>cell('window'+i,398,452,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.fillStyle='rgba(247,250,250,.95)';c.fillRect(0,0,w,h);const edge=['#dc2b30','#dc2b30','#2d7ecb','#2d7ecb','#2d7ecb'][i];fill(c,0,0,w,11,edge);fill(c,0,h-11,w,11,edge)
  if(i===0)fill(c,0,0,9,h,edge);if(i===4)fill(c,w-9,0,9,h,edge);if(i===2){fill(c,0,0,w*.4,11,'#dc2b30');fill(c,0,h-11,w*.4,11,'#dc2b30')}
  c.save();c.translate(w*.04,h*.04);c.scale(.92,.92);draw(c,w,h);c.restore()}))
 cell('kiosk',256,456,(c,w,h)=>kiosk(c,w,h,id))
 cell('coffee',160,400,coffee)
 cell('future',436,190,future)
 cell('till',64,96,(c,w,h)=>{stripes(c,0,0,w,h,till);fill(c,w*.18,h*.13,w*.64,h*.74,'#33383d')})
 cell('tillSide',40,96,(c,w,h)=>stripes(c,0,0,w,h,till))
 cell('tillScreen',72,96,(c,w,h)=>{fill(c,0,0,w,h,'#dfe6ec');fill(c,0,0,w,h*.34,'#a9b7d4');for(let i=0;i<9;i++)dot(c,w*(.08+.11*i),h*(.24+.04*(i%2)),w*.05,h*.05,['#c9a3b8','#6f86b8','#e4d6a8'][i%3]);fill(c,0,h*.34,w,h*.24,'#d9a6cc');for(let i=0;i<3;i++)fill(c,w*.1,h*(.38+.06*i),w*(.7-.16*i),h*.03,'#7a4a76');for(let i=0;i<12;i++)fill(c,w*(.08+.145*(i%6)),h*(.72+.11*Math.floor(i/6)),w*.1,h*.06,['#5b87c9','#e08a4a','#6fae7a'][i%3])})
 cell('sign',760,204,(c,w,h)=>{fill(c,0,0,w,h,'#f3f2f7');logo(c,w*.13,h*.23,h*.45)})
 cell('avatar',120,196,(c,w,h)=>{fill(c,0,0,w,h,'#dfeaf2');c.save();c.translate(w*.15,h*.62);c.rotate(-PI/2);words(c,'newme ×',0,0,h*.085,ink,{weight:500,face:latin,max:h*.55});c.restore();fill(c,w*.72,h*.06,w*.18,h*.07,'#31353a');fill(c,0,h*.94,w,h*.06,'#1b1d20')})
 cell('band',760,92,(c,w,h)=>{fill(c,0,0,w,h,'#e6ecec');fill(c,0,0,w*.33,h,'#1f9a55');fill(c,w*.33,0,w*.02,h,'#75c36d');mark(c,w*.05,h*.25,h*.5);words(c,'選んで',w*.15,h*.66,h*.44,'#fff',{weight:800});c.strokeStyle='#8c989a';c.lineWidth=3;for(const [x,y,a,b] of [[.6,.3,.045,.46],[.635,.2,.06,.4]])c.strokeRect(w*x,h*y,w*a,h*b)
  for(let i=0;i<3;i++){const a=i*2.094;c.beginPath();c.arc(w*.765,h*.5,h*.31,a,a+1.55);c.strokeStyle='#219a56';c.lineWidth=h*.13;c.stroke();const q=a+1.8;shape(c,[[w*.765+h*.31*Math.cos(q+.22),h*.5+h*.31*Math.sin(q+.22)],[w*.765+h*.48*Math.cos(q-.25),h*.5+h*.48*Math.sin(q-.25)],[w*.765+h*.14*Math.cos(q-.25),h*.5+h*.14*Math.sin(q-.25)]],'#219a56')}fill(c,w*.86,h*.2,w*.05,h*.42,'#fafcfb');c.strokeRect(w*.925,h*.38,w*.05,h*.24)})
 cell('pet',400,120,(c,w,h)=>{fill(c,0,0,w,h,'#bfe0ee');words(c,'回収されたペットボトル',w*.05,h*.38,h*.25,'#12804a',{weight:700,max:w*.9});words(c,'再びペットボトル',w*.05,h*.7,h*.25,'#12804a',{weight:700,max:w*.68});words(c,'PET bottles',w*.05,h*.9,h*.11,'#12804a',{weight:500,face:latin})})
 cell('coffeeSign',150,56,(c,w,h)=>{fill(c,0,0,w,h,'#23201e');dot(c,w*.17,h*.5,h*.3,h*.3,'#ede6da');dot(c,w*.17,h*.5,h*.22,h*.22,'#3c2418');words(c,'BLACK',w*.36,h*.45,h*.33,'#f5f2ea',{weight:800,face:latin});words(c,'COFFEE',w*.36,h*.83,h*.33,'#f5f2ea',{weight:800,face:latin})})
 cell('tea',110,80,(c,w,h)=>{fill(c,0,0,w,h,'#c93a30');fill(c,0,0,w*.42,h,'#ece7dc');dot(c,w*.21,h*.45,w*.15,w*.15,'#8e3a1c');words(c,'TEA',w*.71,h*.6,h*.3,'#fff',{align:'center',weight:700,face:latin})})
 cell('stop',84,84,(c,w,h)=>{c.clearRect(0,0,w,h);dot(c,w/2,h/2,w*.47,h*.47,'#e23a32');fill(c,w*.18,h*.41,w*.64,h*.18,'#f7f3ee')})
 cell('self',116,170,(c,w,h)=>{fill(c,0,0,w,h,'#f4efe4');words(c,'セルフレジ',w*.5,h*.16,h*.09,ink,{align:'center',weight:700,max:w*.85});dot(c,w*.36,h*.62,w*.13,w*.13,'#b13230');dot(c,w*.62,h*.6,w*.13,w*.13,'#3a2a26');fill(c,w*.2,h*.76,w*.6,h*.08,'#c9372f')})
 if(id==='W'){
  // 注文端末の横の発電床。黒い板に山形の線、縁に白い文字列（判読できない）。
  cell('step',128,128,(c,w,h)=>{fill(c,0,0,w,h,'#17181a');for(let i=0;i<40;i++)fill(c,(i*37)%w,(i*53)%h,3,1,'#24262a');c.lineJoin='miter';c.beginPath();c.moveTo(w*.62,h*.2);c.lineTo(w*.32,h*.5);c.lineTo(w*.62,h*.8);c.strokeStyle='#3f6b55';c.lineWidth=w*.075;c.stroke();for(let i=0;i<17;i++)fill(c,w*(.08+.05*i),h*.915,w*.034,h*(i%3?.035:.028),'#e2e2de')})
  // 菓子棚の札。2025年9月の写真で読めた文言だけを書く。
  cell('cacao',520,54,(c,w,h)=>{fill(c,0,0,w,h,'#eef0ea');fill(c,w*.03,h*.13,w*.39,h*.74,'#6b4a2c');words(c,'カカオ感のあるチョコ',w*.225,h*.66,h*.46,'#fff',{align:'center',weight:800,max:w*.36});words(c,'と',w*.445,h*.66,h*.36,'#5c5348',{weight:600});words(c,'上品な甘さと豊かな風味のシャインマスカット',w*.485,h*.66,h*.36,'#8f7f3c',{weight:700,max:w*.4});words(c,'が相性抜群！',w*.895,h*.65,h*.27,'#5c5348',{weight:600,max:w*.095})})
  cell('gummy',88,108,(c,w,h)=>{fill(c,0,0,w,h,'#dccb2e');shape(c,[[w*.5,h*.3],[w*.2,h*.04],[w*.38,h*.12],[w*.5,0],[w*.62,h*.12],[w*.8,h*.04]],'#4d7a2c');dot(c,w*.5,h*.6,w*.34,h*.32,'#d9782d');dot(c,w*.5,h*.45,w*.33,h*.2,'#3a2016');words(c,'チョコっとグミ',w*.5,h*.62,h*.15,'#fff8e0',{align:'center',weight:900,line:'#3a2016',width:4,max:w*.92});fill(c,w*.1,h*.86,w*.8,h*.05,'#7d8f2c')})
  cell('salt',88,84,(c,w,h)=>{fill(c,0,0,w,h,'#2a62b4');fill(c,w*.43,h*.05,w*.14,h*.13,'#f3efe4');words(c,'ちょいながポテコ',w*.5,h*.36,h*.13,'#fff',{align:'center',weight:800,max:w*.9});words(c,'うま塩味',w*.5,h*.6,h*.22,'#fff',{align:'center',weight:900,max:w*.9});for(let i=0;i<4;i++)curve(c,[[w*(.26+.13*i),h*.74],[w*(.34+.13*i),h*.92]],'#ecd08a',8)})
  cell('redcup',72,72,(c,w,h)=>{fill(c,0,0,w,h,'#c42a3c');dot(c,w*.5,h*.6,w*.3,h*.2,'#e8b05c');fill(c,w*.3,h*.14,w*.4,h*.1,'#fbf4ea')});cell('orcup',72,72,(c,w,h)=>{fill(c,0,0,w,h,'#dd8420');dot(c,w*.5,h*.62,w*.33,h*.24,'#a4532a');dot(c,w*.4,h*.58,w*.1,h*.08,'#e6c07a');fill(c,w*.25,h*.12,w*.5,h*.14,'#fbf4ea')})
  // 右壁の冷蔵庫扉に映る傘。色の重なりは透明のまま残す。
  cell('umbrella',820,240,(c,w,h)=>{c.clearRect(0,0,w,h);for(const [x,y,r,t,a] of [[.17,.32,.8,'rgba(226,40,140,.72)',.2],[.45,.75,.9,'rgba(120,196,60,.66)',-.3],[.71,.22,.75,'rgba(90,170,225,.5)',.4],[.93,.7,.7,'rgba(228,60,150,.62)',-.1]]){
    c.save();c.translate(w*x,h*y);c.rotate(a);c.beginPath();for(let i=0;i<8;i++){const p=i*PI/4,q=p+PI/8,s=p+PI/4,R=h*r;i||c.moveTo(R,0);c.quadraticCurveTo(R*.86*Math.cos(q),R*.86*Math.sin(q),R*Math.cos(s),R*Math.sin(s))}c.fillStyle=t;c.fill();for(let i=0;i<8;i++)curve(c,[[0,0],[h*r*Math.cos(i*PI/4),h*r*Math.sin(i*PI/4)]],'rgba(120,20,70,.35)',2);c.restore()}})
  cell('power',256,280,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(20,74,64,.9)';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=(i*97.3)%w,y=(i*61.7+i*i*.013)%h;fill(c,x,y,2+i%3,5+i%7,i%4?'rgba(40,128,112,.9)':'rgba(112,196,176,.85)')}for(let i=0;i<w;i+=16)fill(c,i,0,1.4,h,'rgba(10,36,32,.8)')})
 }
 goods(cell)
}

// ---- 共通の什器 ----
const wall=0x8c9c9c
const drinks={water:[0x6fb4de,0xd5e6ee,'water',.225],mugi:[0xf0efe9,0x4a2415,'mugi',.225],oolong:[0xefefe9,0x5d2a14,'oolong',.225],jasmine:[0xf0efe9,0xd8b03a,'jasmine',.225],green:[0x4f9e34,0x9db54a,'green',.22],cola:[0xb9202b,0x2b1410,'cola',.22],citrus:[0xe8c33b,0xf0dd6a,'citrus',.22],barley:[0x365aa0,0x6b3517,'barley',.22]}
function counter(k,l,r,f,b,{glow=true,ends='',tone=[0x54dfe6,0x5fe08a,0xd9ef62]}={}){
 const {box,quad}=k
 box(l,r,.03,.13,f+.05,b,0x1c1d1f,0,'b')
 if(glow){
  // 前面の乳白板は、写真で確認できる青緑から黄緑への移りを頂点色で渡す。
  const n=Math.max(2,Math.round((r-l)/.6))
  for(let i=0;i<n;i++){
   const a=l+(r-l)*i/n,e=l+(r-l)*(i+1)/n,mix=t=>{const u=t*(tone.length-1),j=Math.min(tone.length-2,Math.floor(u)),v=u-j;return [16,8,0].reduce((s,o)=>s|Math.round((tone[j]>>o&255)*(1-v)+(tone[j+1]>>o&255)*v)<<o,0)}
   quad([a,.13,f+.03],[e-.012,.13,f+.03],[e-.012,.84,f+.03],[a,.84,f+.03],mix((i+.5)/n),4)
   box(e-.012,e,.13,.84,f+.025,f+.034,0xdde4de,1,'ktb')
  }
 }else quad([l,.13,f+.03],[r,.13,f+.03],[r,.84,f+.03],[l,.84,f+.03],0x2a2b2d)
 for(const x of [l,r])quad([x,.03,f+.03],[x,.03,b],[x,.84,b],[x,.84,f+.03],0xc9cbc7)
 quad([r,.13,b],[l,.13,b],[l,.84,b],[r,.84,b],0x8d8f8c)
 box(l-.03,r+.03,.84,.9,f-.02,b+.02,0x9a9a96,8)
}
function coffeeRow(k,n,pitch=.62){
 const {box,card,cup,page}=k
 for(let i=0;i<n;i++){
  const x=(i+.5)*pitch
  // 抽出口は奥まった黒い筒。機械の右に紙コップ・蓋の棚。
  box(x-.26,x+.02,.92,1.62,.06,.56,0xc6c8c5,1,'bf');card(x-.12,.92,.058,.28,.7,'coffee',2);k.tube([x-.12,1.0,.03],[x-.12,1.2,.03],.055,0x2a2b2d,8);box(x-.17,x-.07,1.21,1.24,-.02,.06,0xb9bbba,1)
  box(x+.05,x+.27,.92,1.6,.12,.5,0x1d1e20,0,'fb');for(let j=0;j<5;j++){const y=.95+j*.13;box(x+.05,x+.27,y-.012,y,.08,.5,0x2c2d30,0,'k');for(const s of [.11,.21])k.tube([x+s,y+.035,.13],[x+s,y+.035,.28],.034,j%2?0xefefea:0x25211e,8,6)}
  box(x-.12,x+.24,1.62,1.74,.1,.4,0xf1efe8,8,'b');card(x+.06,1.63,.095,.3,.11,'coffeeSign',2)
 }
}
function tillAt(k,x,d,rot=0){
 k.within(x,d,rot,()=>{
  // 客側へ画面を向けた白い角錐台。左右の袖に同じ縞が回り込む。左に紫の台のテープ、右に釣銭の口。
  const {quad,box,tube,mobile}=k,b=.905,t=1.285
  quad([-.2,b,.0],[.2,b,.0],[.14,t,.17],[-.14,t,.17],0xffffff,2,'till');quad([-.118,b+.055,.018],[.118,b+.055,.018],[.092,t-.052,.14],[-.092,t-.052,.14],0xffffff,5,'tillScreen')
  quad([.2,b,.0],[.23,b,.36],[.15,t,.27],[.14,t,.17],0xffffff,2,'tillSide');quad([-.23,b,.36],[-.2,b,.0],[-.14,t,.17],[-.15,t,.27],0xffffff,2,'tillSide')
  quad([-.14,t,.17],[.14,t,.17],[.15,t,.27],[-.15,t,.27],0xf2f0ea,8);quad([.23,b,.36],[-.23,b,.36],[-.15,t,.27],[.15,t,.27],0xe9e7e1,8);box(-.17,.17,b,1.08,.34,.54,0xefede7,8,'b')
  box(.24,.35,b,1.04,.1,.36,0xf1efe9,8,'b');quad([.25,.97,.098],[.34,.97,.098],[.34,1.02,.098],[.25,1.02,.098],0x55595c)
  box(-.37,-.26,b,.955,.06,.24,0x6f68a8,8,'b');if(!mobile)for(const [e,c] of [[.11,0xc9622f],[.19,0xe6e2d8]])tube([-.34,.985,e],[-.29,.985,e],.036,c,8,10)
 })
}
function kioskAt(k,x,d,rot){
 k.within(x,d,rot,()=>{
  const {box,quad,shadow}=k
  // TERAOKA の注文端末。側面は明るい灰、正面は黒、縦長画面だけが前へ傾く。
  shadow(0,0,.42,.42);box(-.25,.25,.03,.08,-.24,.25,0x1b1c1e,0,'b')
  for(const s of [-1,1])box(s*.235-.018,s*.235+.018,.08,1.02,-.2,.23,0xa9a8a5,1,'b')
  box(-.217,.217,.08,.98,-.17,.21,0x1d1e20,8,'b');box(-.1,.1,.52,.62,-.19,-.17,0x343639,8,'k');box(-.2,.2,.98,1.1,-.02,.2,0x242528,8,'b')
  quad([-.21,.92,-.215],[.21,.92,-.215],[.21,1.62,-.09],[-.21,1.62,-.09],0x0d0e10,8)
  quad([-.185,.975,-.211],[.185,.975,-.211],[.185,1.6,-.099],[-.185,1.6,-.099],0xffffff,5,'kiosk')
  quad([.21,.92,-.17],[-.21,.92,-.17],[-.21,1.62,-.05],[.21,1.62,-.05],0x2b2d30,8);for(const s of [-1,1])quad([s*.21,.92,-.215],[s*.21,.92,-.17],[s*.21,1.62,-.05],[s*.21,1.62,-.09],0x2b2d30,8)
 })
}
function robot(k,x,d,rot){
 k.within(x,d,rot,()=>{
  const {post,ball,quad,shadow,tube}=k
  // 橙・白・緑・赤の胴、上に縦長の画面。画面に映る人物は再現しない。
  shadow(0,0,.34,.34);post(0,0,.03,.11,.22,0xd9d8d2,8);post(0,0,.11,.4,.1,0xcf2e33,8);ball(0,.45,0,.095,0xf0eee6,8);post(0,0,.5,.78,.098,0x1f8a52,8);ball(0,.83,0,.09,0xf0eee6,8);post(0,0,.88,1.08,.098,0xec7f2a,8)
  tube([0,1.1,-.06],[0,1.24,-.06],.085,0x1b1c1e,8);tube([0,1.17,-.1],[0,1.17,-.16],.075,0x26282a,8);post(0,0,1.08,1.36,.03,0x1c1d1f)
  k.box(-.115,.115,1.3,1.68,-.06,-.02,0x121315,8);quad([-.1,1.32,-.064],[.1,1.32,-.064],[.1,1.655,-.064],[-.1,1.655,-.064],0xffffff,5,'avatar');ball(-.05,1.7,-.045,.036,0x101113,8)
 })
}
const slat=(k,xs,h)=>{for(const [x,d=-.17] of xs){k.post(x,d,0,h,.034,0x1b1c1f,0);for(let i=1;i<5;i++)k.tube([x-.03,h*i/5,d],[x+.05,h*i/5+.02,d-.05],.007,0x1b1c1f,0,4)}}
function ledSign(k,c,b,w=2.02,h=.54,roof=3.322,front=-1.75){
 // 夜は看板の白と青紫が、艶のある庇の裏へ淡く映る。
 k.quad([c-w*.72,roof,front],[c+w*.72,roof,front],[c+w*.72,roof,-.45],[c-w*.72,roof,-.45],0x8c86cf,18,[0,0,1,1])
 k.box(c-w/2-.02,c+w/2+.02,b-.02,b+h+.03,.045,.13,0x2a2c30,0);k.card(c,b,.04,w,h,'sign',14)
 for(const s of [-.42,.42])k.box(c+s*w-.03,c+s*w+.03,b+h+.03,b+h+.09,.05,.1,0x1d1e21)
}
function shirt(k,x,y,d,rot,scale=1){
 k.within(x,d,rot,()=>{
  // 肩から袖を折った本体。前身頃だけに図柄を置く。
  const s=scale,p=(a,b,z=0)=>[a*s,y+b*s,z],{quad,tri,tube}=k
  quad(p(-.24,0,-.02),p(.24,0,-.02),p(.22,.52,-.03),p(-.22,.52,-.03),0xffffff,2,'tee');quad(p(.24,0,.06),p(-.24,0,.06),p(-.22,.56,.03),p(.22,.56,.03),0xece8dc)
  quad(p(-.22,.52,-.03),p(.22,.52,-.03),p(.1,.62,0),p(-.1,.62,0),0xf2eee2);for(const a of [-1,1]){quad(p(a*.22,.52,-.03),p(a*.4,.3,-.01),p(a*.31,.24,-.01),p(a*.23,.36,-.03),0xeeeade);tri(p(a*.22,.52,-.03),p(a*.4,.3,-.01),p(a*.1,.62,0),0xf0ecdf);quad(p(a*.24,0,-.02),p(a*.24,0,.06),p(a*.22,.52,.03),p(a*.22,.52,-.03),0xe4e0d3)}
  tube(p(-.17,.57),p(.17,.57),.008,0x222326,0,5);tube(p(0,.6),p(0,.72),.005,0x222326,0,5)
 })
}

// ---- 西ゲート店 ----
function west(k){
 const {box,quad,card,sash,autoDoor,film,openCase,cooler,gondola,freezer,flat,within,belt,strap,louvres,pane,mobile}=k,g=shelfGoods(k,drinks)
 const top=3.327,xs=[.06,1.03,2.07,4.12,5.13,6.16,6.36,7.42,8.47,9.56,10.64,11.73,12.81,13.89,14.03,15.16,16.29,18.55,19.67,20.75]
 // 扉上は欄間を残し、扉の幅では下段の硝子を除く。
 sash(xs.slice(0,6),.03,top,[2.41],{skip:(i,r)=>i===2&&r<1});sash(xs.slice(6,14),.03,top,[2.41]);sash(xs.slice(14),.03,top,[2.41],{skip:(i,r)=>i===2&&r<1})
 for(const x of [6.23,13.96])box(x-.07,x+.07,.01,top,-.124,.1,0x292a30);for(const x of [-.0,20.8])box(x-.05,x+.03,.01,top,-.1,.1,0x292a30)
 slat(k,[[1.03],[5.13],[9.56],[11.73],[15.16],[19.67]],top)
 autoDoor(3.095,2.05,2.4,1);autoDoor(17.42,2.26,2.4,2)
 ledSign(k,3.095,2.56);ledSign(k,17.42,2.56)
 // 庇の吊り材。白い座金と斜めの丸鋼が約1.01mおきに並ぶ（公式VR West-41から逆算）。店の間口の分だけを作る。
 for(let i=0;i<21;i++){
  const x=.48+1.008*i
  box(x-.09,x+.09,4.115,4.285,-.03,.0,0xb9bdc4,1,'k');k.tube([x,4.2,-.03],[x,3.5,-2.42],.026,0x3a3d45,1,mobile?4:6,false);k.tube([x,3.49,-2.42],[x,3.56,-2.42],.05,0x33363d,1,mobile?4:6)
 }
 // 庇の裏。壁際に一段下がる帯と、手前へ通る板の継ぎ目。
 quad([0,3.285,-.47],[20.81,3.285,-.47],[20.81,3.345,-.47],[0,3.345,-.47],0x54565c,8);quad([20.81,3.285,-.47],[0,3.285,-.47],[0,3.285,-.05],[20.81,3.285,-.05],0x1b1c21,8)
 for(let i=0;i<=41;i++){const x=.12+.5*i;quad([x-.006,3.334,-2.9],[x+.006,3.334,-2.9],[x+.006,3.334,-.47],[x-.006,3.334,-.47],0x08080a)}
 // 扉間の大型表示。4枚の硝子越しに16:9の一画面。
 box(8.68,12.6,.12,2.36,.11,.2,0x17181b,0);card(10.64,.155,.105,3.82,2.165,'sdgs',14)
 // 欄間3枚目のガラリ
 for(let i=0;i<11;i++)box(10.68,11.69,2.5+i*.07,2.53+i*.07,-.02,.05,0x8d8f8e,1,'k')
 // 発電ガラス
 for(const i of [4,6,7,12,14])film(xs[i]+.03,xs[i+1]-.03,.11,1.24,-.0,'power')
 matAt(k,17.42,2.1);matAt(k,3.095,1.9)
 shell(k,[[0,.1],[20.81,.1],[20.81,3.02],[19.05,3.02],[19.05,3.19],[19.05,9.35],[19.05,10.2],[4.62,10.2],[4.62,5.06],[1.42,5.06],[1.42,2.98],[0,2.98]],3.29,{4:2.16})
 // 扉付近の袖壁と、店内の天井から下がる木ルーバー
 louvres({x0:.2,x1:20.6,d0:.62,d1:10,y:3.17,pitch:mobile?.5:.34,inside:(x,d)=>d<2.8||d<4.95&&x>1.6&&x<18.9||x>4.8&&x<18.9})
 // 注文を受ける厨房側
 counter(k,1.66,6.4,3.49,4.2)
 within(6.45,4.2,Math.PI/2,()=>counter(k,0,3.84,0,.72,{tone:[0xd9ef62,0x7be886,0xeef7ee]}))
 for(const x of [2.55,3.2,3.85,4.5])tillAt(k,x,3.56);for(const d of [4.75,5.7,6.65,7.6])tillAt(k,6.38,d,Math.PI/2)
 within(4.63,5.1,Math.PI/2,()=>{ // 黒い木質壁。上に5面の献立、下に光る標語。
  box(0,5.04,.03,3.2,-.02,.0,0x211c1a,6,'kb');quad([.06,2.22,-.03],[4.98,2.22,-.03],[4.98,3.02,-.03],[.06,3.02,-.03],0xffffff,5,'menu');box(.04,5.0,2.19,2.21,-.05,-.02,0x111214);quad([1.2,1.2,-.03],[3.3,1.2,-.03],[3.3,2.115,-.03],[1.2,2.115,-.03],0xffffff,5,'future')
  box(4.1,4.9,.03,2.05,-.035,-.02,0x34302d,8,'k')})
 quad([1.44,.03,5.045],[4.62,.03,5.045],[4.62,3.2,5.045],[1.44,3.2,5.045],0x211c1a,6)
 box(2.35,3.55,1.02,1.75,5.0,5.04,0x9a9c9b,1,'k');quad([2.42,1.08,4.995],[3.48,1.08,4.995],[3.48,1.69,4.995],[2.42,1.69,4.995],0xe8dfcf,4)
 // 揚げ物の保温ケース
 box(4.72,5.5,.9,1.42,3.62,4.05,0xc9cbca,1,'fb');quad([4.75,.95,4.0],[5.47,.95,4.0],[5.47,1.38,4.0],[4.75,1.38,4.0],0xffd9a0,4);pane(4.75,5.47,.95,1.38,3.62);for(const y of [1.0,1.2])for(let i=0;i<7;i++)k.ball(4.82+i*.1,y+.03,3.8,.045,i%2?0xc07c2f:0xd9953f,8,.03,6)
 screen(k,1.44,1.62,4.0,1.15,.66,Math.PI/2,'queue')
 within(.32,2.16,0,()=>{box(0,2.5,.03,.9,.0,.72,0x1f2022,0,'b');coffeeRow(k,4)})
 // 奥の客用扉
 for(const x of [5.05,6.1]){box(x,x+.86,.03,2.1,10.15,10.19,0x55625b,8,'k');box(x+.72,x+.76,.95,1.15,10.1,10.13,0xbfc1c0,1)}
 // 奥の壁
 within(7.14,9.5,0,()=>cooler(1.78,2,{levels:5,goods:(j,l,r,y,d)=>g.pots(0xe9f2f4,0xf5f7f6)(l,r,y,d)}))
 const chilled=[g.trays,g.pots(0xf2e3b0,0xf4f2ea),g.bread,g.rice,g.rice,g.pots(0x9c5a3a,0xf1eee6)]
 within(8.95,9.5,0,()=>openCase(5.55,{levels:6,goods:(i,l,r,y,d,b)=>i===5?g.cartons(l,r,y,d):chilled[(i+(b>2?1:0))%6](l,r,y,d)}))
 within(14.7,9.5,0,()=>openCase(4.1,{levels:6,goods:(i,l,r,y,d,b)=>[g.trays,g.trays,g.bread,g.rice,g.rice,g.pots(0x6fae45,0xf4f4ee)][i](l,r,y,d)}))
 box(14.5,14.7,.03,3.2,9.42,10.2,wall);box(7.0,18.95,2.12,2.2,9.5,9.56,0x1d1f20)
 for(let i=0;i<3;i++)quad([8.95+3.26*i,2.22,9.52],[12.21+3.26*i,2.22,9.52],[12.21+3.26*i,2.62,9.5],[8.95+3.26*i,2.62,9.5],0xffffff,5,'band')
 // 右壁の扉付き冷蔵庫
 within(19.05,9.35,-Math.PI/2,()=>cooler(6.16,8,{sheet:'umbrella',goods:(j,l,r,y,d,i)=>[['water','green','mugi','jasmine','water'],['water','water','oolong','green','barley'],['citrus','cola','mugi','green','water'],['cola','citrus','barley','oolong','green']][i%4][j]&&g.line([['water','green','mugi','jasmine','water'],['water','water','oolong','green','barley'],['citrus','cola','mugi','green','water'],['cola','citrus','barley','oolong','green']][i%4][j])(l,r,y,d)}))
 // 冷凍平台とゴンドラ
 const ices=['ice1','ice2','ice4','ice3']
 within(11.56,6.62,0,()=>freezer(4.92,.88,{goods:(i,l,r,y,f,b)=>flat(l,r,f,b,y,ices[i%4])}))
 within(16.52,6.7,0,()=>gondola(.4,.72,{h:1.35,levels:4,front:(i,l,r,y,d)=>g.sacks('sackK','sackG')(l,r,y,d)}))
 within(12.03,4.6,0,()=>freezer(2.6,.72,{goods:(i,l,r,y,f,b)=>flat(l,r,f,b,y,ices[(i+2)%4])}))
 within(14.66,4.6,0,()=>gondola(2.32,.72,{front:(i,l,r,y,d)=>[g.cans,g.boxes('ucc','box7'),g.sacks('sackY','sackR'),g.sacks('sackG','sackK'),g.sacks('sackR','sackB')][i](l,r,y,d),back:(i,l,r,y,d)=>g.sacks('sackR','sackY','sackG')(l,r,y,d)}))
 within(12.34,2.58,0,()=>gondola(4.62,.98,{front:(i,l,r,y,d,b)=>i>2?g.boxes('uv','mist')(l,r,y,d):i===2?g.boxes('ucc','box7')(l,r,y,d):g.sacks('sackW','sackB')(l,r,y,d),back:(i,l,r,y,d)=>g.sacks('sackY','sackR','sackG','sackK')(l,r,y,d)}))
 // 扉から見えるTシャツと、奥まった棚のガンプラ、窓際の白い傘
 shirt(k,16.62,.9,2.38,0,.98);shirt(k,17.12,.9,3.06,Math.PI/2,.98)
 within(19.35,2.44,0,()=>{box(0,1.36,.03,2.0,.52,.55,0x242628);for(let i=0;i<5;i++){const y=.22+.36*i;box(0,1.36,y-.03,y,.05+.03*i,.52,0x20253a,0,'k');if(!i)continue;for(let j=0;j<6;j++)k.pack(.12+j*.225,y,.1+.03*i,.21,.17,.13,i>2?'zaku':j%2?'gunpla':'zaku',0xe5e4dc)}})
 umbrellas(k,19.22,.32,0);card(19.0,1.28,.055,.24,.3,'self',2);box(19.7,20.1,1.0,1.02,.3,.7,0x202123)
 for(const d of [3.98,5.2,6.43])kioskAt(k,10.45,d,Math.PI/2)
 robot(k,10.35,7.3,Math.PI/2)
 for(const d of [3.98,5.2,6.43]){quad([11.14,.036,d-.27],[11.68,.036,d-.27],[11.68,.036,d+.27],[11.14,.036,d+.27],0xffffff,2,'step')}
 // 窓寄りの棚の妻側。黒い網の枠に、袋菓子・札・青い紙カップ・赤と橙のカップ。
 within(11.92,3.53,-Math.PI/2,()=>{
  for(const x of [0,.92]){box(x-.012,x+.012,.05,1.42,.02,.4,0x141517)}
  box(0,.92,.03,.1,.02,.4,0x17181a,0,'b');for(const [y,f] of [[1.2,.03],[.84,.05],[.5,.05],[.16,.03]])box(0,.92,y-.025,y,f,.4,0x1d1e20,0,'k')
  card(.46,1.085,.022,.9,.0935,'cacao',5);for(let i=0;i<6;i++)k.pouch(.09+i*.148,1.2,.12,.135,.17,'gummy')
  for(const [y,c,t] of [[.84,'salt',0x2a62b4],[.5,'redcup',0xc42a3c],[.16,'orcup',0xdd8420]])for(let i=0;i<9;i++)for(let j=0;j<2;j++){k.cup(.06+i*.1,y,.12+j*.11,.043,.085,t,0xe7e2d6);if(!j)card(.06+i*.1,y+.008,.074,.066,.066,c,7)}
 })
 belt([[7.45,3.2],[7.45,4.75],[7.45,6.3]]);strap([7.45,3.2],[7.45,4.75],0x18191c);strap([7.45,4.75],[7.45,6.3],0x18191c)
 within(7.45,3.2,Math.PI/2,()=>card(0,1.02,-.04,.24,.34,'self',2));card(9.6,2.4,8.6,2.0,.6,'pet',2);for(const x of [8.7,10.5])k.tube([x,3.0,8.6],[x,3.18,8.6],.004,0x202224,0,4)
 belt([[1.35,-1.05],[1.66,-1.05]],{y:0});belt([[15.35,-1.02],[15.72,-1.02]],{y:0})
}

// ---- ウォータープラザ店 ----
function water(k){
 const {box,quad,card,film,openCase,gondola,freezer,flat,within,belt,strap,mobile}=k,g=shelfGoods(k,drinks)
 // 外壁を外す範囲は、このあと openFront が読む。店の間口だけでなく、右の入口と2階の窓までを1回で外す。
 k.site.cuts=cuts
 const xs=front(k)
 ledSign(k,4.045,2.45,1.72,.47,3.018);ledSign(k,10.905,2.45,1.72,.47,3.018)
 for(let i=0;i<5;i++)film(xs[4+i]+.03,xs[5+i]-.03,.1,1.24,.004,'window'+i)
 film(9.12,9.33,1.42,1.63,.003,'stop');film(12.28,12.49,1.65,1.86,.003,'stop')
 // 店の外側。縦リブの壁、右の階段入口、2階、側面。
 ribWall(k);entry(k);upstairs(k);outside(k)
 matAt(k,4.045,1.55);matAt(k,10.905,1.55)
 shell(k,[[0,.1],[16.62,.1],[16.62,13.1],[8.86,13.1],[8.86,6.48],[4.34,2.3],[1.86,2.3],[1.05,1.32]],2.99,{4:2.1})
 quad([13.78,.03,.12],[16.62,.03,.12],[16.62,2.99,.12],[13.78,2.99,.12],wall)
 // 室内の中段天井と木ルーバー
 beams(k,{x0:.4,x1:16.5,d0:.55,d1:12.9,y:2.95,pitch:mobile?.5:.34,inside:(x,d)=>d<2||x>4.5+(d-2.3)*1.08+.25&&(d<6.5||x>9)})
 // 左の二枚扉と斜めの飲料壁
 for(const x of [2.0,3.02]){box(x,x+.96,.03,2.12,2.24,2.29,0x53605a,8,'k');box(x+.44,x+.48,.95,1.2,2.2,2.23,0xbec0bf,1)}
 const a=Math.atan2(6.48-2.3,8.86-4.34),len=Math.hypot(4.52,4.18),pick=[['water','green','mugi','green','oolong','barley'],['water','water','water','water','water','water'],['water','jasmine','jasmine','water','water','water'],['barley','citrus','barley','citrus','jasmine','citrus'],['cola','cola','cola','cola','green','citrus'],['oolong','cola','mugi','oolong','cola','barley']]
 within(4.34,2.3,a,()=>{
  // 会期中の写真では扉のない白い棚。6列6段で、2列ごとに鏡のような金属の柱が立つ。
  within(.1,-.04,0,()=>{const w=len-.2;openCase(w,{base:.2,h:2.06,levels:6,deep:.52,bays:6,goods:(i,l,r,y,d,b)=>g.line(pick[b][5-i])(l,r,y,d)});for(const i of [0,2,4])box(w*i/6-.03,w*i/6+.03,.2,2.06,-.022,.2,0xb9b2a6,1,'kbt')})
  box(.08,len-.08,2.1,2.36,-.06,.0,0xfbfbf6,4,'k');for(let i=0;i<=3;i++)box(.08+(len-.16)*i/3-.02,.1+(len-.16)*i/3,2.09,2.37,-.065,0,0x6a543f,1,'k')
 })
 basketStack(k,8.62,5.72);k.within(9.55,7.7,-.5,()=>{box(-.5,.5,2.15,2.72,-.03,.05,0x141517,8);quad([.48,2.17,.052],[-.48,2.17,.052],[-.48,2.7,.052],[.48,2.7,.052],0x2f5f42,4);k.tube([0,2.72,.02],[0,2.97,.02],.02,0x1b1c1e,0,6)})
 // 左奥の冷蔵ケースと扉、柱
 const chilled=[g.trays,g.pots(0xf2e3b0,0xf4f2ea),g.bread,g.rice,g.rice]
 within(8.92,12.36,0,()=>openCase(3.05,{levels:5,goods:(i,l,r,y,d)=>chilled[i](l,r,y,d)}));within(12.0,12.36,0,()=>openCase(1.35,{levels:5,goods:(i,l,r,y,d)=>[g.trays,g.pots(0xd8b26a,0xf5f4ee),g.pots(0xefe2b8,0xf4f1e8),g.bread,g.pots(0x3f7c46,0xeef0ea)][i](l,r,y,d)}))
 box(13.45,14.3,.03,2.1,13.02,13.07,0x55625b,8,'k');box(14.2,14.72,.03,2.99,11.2,12.15,wall)
 within(8.88,11.9,Math.PI/2,()=>{for(let i=0;i<2;i++)box(-1.6+i*.9,-.8+i*.9,.03,2.1,-.02,.02,0x55625b,8,'k')})
 // 右の長いカウンター。手前4.3mまではコーヒー機、奥が会計8台。
 within(14.77,11.5,-Math.PI/2,()=>{counter(k,0,7.1,0,.72,{tone:[0x5fe0d8,0x6fe58c,0xdcee66]});counter(k,7.12,9.66,0,.72,{glow:false});within(7.14,.0,0,()=>coffeeRow(k,4,.63));for(let i=0;i<7;i++)tillAt(k,.55+i*.95,.05)})
 within(16.6,12.5,-Math.PI/2,()=>{
  box(0,7.65,.03,2.96,-.03,.0,0x211c1a,6,'kb');quad([.15,2.12,-.04],[4.62,2.12,-.04],[4.62,2.845,-.04],[.15,2.845,-.04],0xffffff,5,'menu');box(.13,4.64,2.09,2.11,-.06,-.03,0x111214)
  box(4.86,5.84,2.16,2.76,-.09,-.03,0x141517,8);quad([4.88,2.18,-.095],[5.82,2.18,-.095],[5.82,2.74,-.095],[4.88,2.74,-.095],0xffffff,5,'queue')
  quad([5.2,1.14,-.04],[7.28,1.14,-.04],[7.28,2.045,-.04],[5.2,2.045,-.04],0xffffff,5,'future');box(3.35,4.2,.03,2.0,-.04,-.03,0x35302d,8,'k')
  box(1.2,2.7,1.0,1.65,-.06,-.03,0x9a9c9b,1,'k');quad([1.26,1.06,-.065],[2.64,1.06,-.065],[2.64,1.6,-.065],[1.26,1.6,-.065],0xe8dfcf,4)})
 card(15.2,2.25,2.6,.4,.29,'tea',2);k.tube([15.2,2.54,2.6],[15.2,2.8,2.6],.003,0x222326,0,4)
 // 中央の島
 const ices=['ice1','ice2','ice4','ice3']
 within(10.88,9.05,0,()=>freezer(2.18,.6,{goods:(i,l,r,y,f,b)=>flat(l,r,f,b,y,ices[i%4])}));within(10.88,6.9,0,()=>freezer(2.18,.6,{goods:(i,l,r,y,f,b)=>flat(l,r,f,b,y,ices[(i+1)%4])}))
 within(10.46,5.04,0,()=>gondola(2.68,.94,{front:(i,l,r,y,d)=>[g.sacks('sackR'),g.cans,g.cans,g.sacks('sackY'),g.sacks('sackY','sackR')][i](l,r,y,d),back:(i,l,r,y,d)=>g.bread(l,r,y,d)}))
 within(9.02,2.74,0,()=>gondola(4.16,.94,{front:(i,l,r,y,d,b)=>i>2?g.boxes('uv','mist')(l,r,y,d):g.sacks('sackW','sackB','sackK')(l,r,y,d),back:(i,l,r,y,d)=>g.sacks('sackR','sackG','sackY')(l,r,y,d)}))
 // 左の扉を入った正面に見える棚の妻側。タオル・箱入り水筒・Tシャツ。
 within(8.46,3.66,-Math.PI/2,()=>{box(0,.94,.03,.12,.0,.5,0x17181a,0,'b');for(let i=0;i<5;i++){const y=.14+.31*i;box(0,.94,y-.025,y,.02,.5,0x1d1e20,0,'k');run5(k,i,y)}box(0,.94,.12,1.62,.5,.52,0x222326)})
 shirt(k,8.42,.72,2.98,-Math.PI/2,.92)
 // 棚の手前の角に掛かる深緑の帽子3つと、左の扉の脇の斜めの壁に寄せた傘掛け（白が主で、上段の右だけ黒）
 for(const [y,d,t] of [[1.42,2.77,0x66705f],[1.25,2.67,0x545e4a],[1.08,2.73,0x3d4341]]){k.tube([8.4,y,d],[8.415,y+.01,d],.14,t,0,mobile?8:14);k.tube([8.4,y,d],[8.33,y,d],.085,t,0,mobile?7:12,true,.07)}
 umbrellaWall(k,.595,.71,Math.atan2(1.22,1.05))
 // 持ち帰り袋の縞模様は会計列の反対面
 within(13.2,2.76,Math.PI/2,()=>{for(let j=0;j<3;j++)for(let i=0;i<4;i++)k.pack(.13+i*.22,.35+j*.36,-.05,.18,.2,.04,'bag',0xf2efe6)})
 // 注文端末は奥の冷蔵ケースを背に2台。俯瞰図の雑誌棚の位置を、会期中の写真に合わせて置き換える。
 kioskAt(k,10.72,10.72,0);kioskAt(k,11.55,10.72,0)
 // 店先の黒い仕切り。細い柱は既存の棟データにある。
 const row=[[-.2,-1.55],[1.3,-1.55],[2.7,-1.55],[4.1,-1.55],[5.5,-1.55],[7,-1.55]];belt(row,{y:0});for(let i=1;i<row.length;i++)strap(row[i-1],row[i],0x18191c,.9);belt([[9.1,-1.35],[9.1,-.62]],{y:0});strap([9.1,-1.35],[9.1,-.62],0x18191c,.9)
}
// 木ルーバー。並びは共通の louvres と同じで、写真に合わせて縞のない滑らかな木目にし、下端に線状の照明を付ける。
function beams(k,{x0,x1,d0,d1,y,pitch,inside}){
 let row=0
 for(let d=d0;d<d1;d+=pitch,row++)for(let x=x0+((row*1.37)%2.1)-2.1,n=0;x<x1;n++){
  const l=Math.max(x0,x),e=x+2.7+((row*5+n*3)%4)*.36,r=Math.min(x1,e)
  if(r-l>.25&&inside((l+r)/2,d)&&inside(l,d)&&inside(r,d)){
   const low=y-.17-((row*3+n*5)%4)*.055
   k.box(l+.03,r-.03,low,low+.17,d-.024,d+.024,0xc6a67a,23)
   if((row+n*2)%3===0)k.box(l+.22,Math.min(r-.22,l+1.75),low-.014,low,d-.02,d+.02,0xffe6bf,4,'t')
  }
  x=e+.02
 }
}
// 斜めの壁に沿う浅い傘掛け。共通の umbrellas は奥行きがあり、壁際の通れる床へ柄が出るため使わない。
function umbrellaWall(k,x,d,rot){
 const {box,tube,within,mobile}=k,n=mobile?8:12
 within(x,d,rot,()=>{
  for(const y of [.35,.95,1.5])box(-.37,.37,y,y+.016,-.075,.06,0x1b1c1e);for(const a of [-.37,.37])tube([a,.03,0],[a,1.5,0],.012,0x1b1c1e,0,5)
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const u=-.32+.62*i/(n-1),y=.366+.6*j,z=.022*(i%3-1),c=j&&i>n*.55?0x26272a:0xf1f2ef
   tube([u,y,z],[u+.01,y+.4,z],.011,c,8,5,false,.019);tube([u+.01,y+.4,z],[u+.01,y+.49,z],.007,c,8,5);tube([u+.01,y+.49,z],[u+.01,y+.505,z-.04],.0075,c,8,5);tube([u+.01,y+.505,z-.04],[u+.01,y+.45,z-.062],.0075,c,8,5)
  }
  for(let i=0;i<3;i++)box(-.33+.225*i,-.13+.225*i,1.516,1.61,-.07,.05,0xeeefec,8,'b')
 })
}
function run5(k,i,y){
 if(i===0){for(let j=0;j<4;j++)k.box(.05+j*.22,.24+j*.22,y,y+.07,.06,.4,0xe9e6dc,8,'b');return}
 if(i===1){for(let j=0;j<8;j++)k.pack(.08+j*.11,y,.08,.1,.22,.1,j<4?'box7':'ucc',0xefe9dc);return}
 if(i===4){for(let j=0;j<5;j++)k.pouch(.1+j*.185,y,.1,.16,.2,j<3?'sackG':'sackR');return}
 for(let j=0;j<4;j++)k.card(.13+j*.225,y+.01,.08,.2,.25,'tee',7,.02)
}
// 窓の原画があるときだけ、店を組む前に読み終える。ない間はすぐ終わる。
export {ready}
export function build(k){k.site.id==='W'?west(k):water(k)}
