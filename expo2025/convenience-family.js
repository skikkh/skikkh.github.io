// ファミリーマート 大阪・関西万博店（M-103）。公募図21頁の間口、公式VR Chowa-36、2025年の現地写真を照合。
// 売場名の並びは左壁の手前から OMUSUBI・BENTO・SANDWICH・DRINK。奥行き方向の什器位置は写真の視線からの推定。
import {fill,words,shape,dot,curve,latin,shelfGoods,shell,register,matAt,basketStack,screen} from './convenience-kit.js?v=171a'
const ink='#25292d',green='#17a53f',blue='#1587d2',navy='#17406f',PI=Math.PI
export const lamp=()=>[1.0,.985,.94]
function brand(c,x,y,h,color,max){c.font='800 '+h+'px '+latin;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=color;c.fillText('FamilyMart',x,y,max)}
function walker(c,x,y,h,top,leg,skin='#c98f6c'){dot(c,x,y-h*.9,h*.09,h*.1,skin);shape(c,[[x-h*.11,y-h*.8],[x+h*.11,y-h*.8],[x+h*.13,y-h*.42],[x-h*.13,y-h*.42]],top);curve(c,[[x-h*.04,y-h*.42],[x-h*.16,y]],leg,h*.1);curve(c,[[x+h*.04,y-h*.42],[x+h*.15,y-h*.02]],leg,h*.1);curve(c,[[x-h*.1,y-h*.75],[x-h*.24,y-h*.5]],top,h*.06);curve(c,[[x+h*.1,y-h*.75],[x+h*.23,y-h*.53]],top,h*.06)}
function eco(c,w,h){
 // 奥の横長画面。CO2排出量の削減目標を示す回。小さい説明は読めた範囲まで。
 fill(c,0,0,w,h,'#e9ecf5');fill(c,0,0,w*.24,h,'#24a345');fill(c,0,0,w,h*.035,'#2fb04d');fill(c,0,h*.955,w,h*.045,'#2fb04d')
 words(c,'CO₂削減',w*.2,h*.66,h*.3,'#cfeccb',{align:'center',weight:700,max:w*.12})
 for(const [x,n] of [[.33,'50'],[.505,'100']]){fill(c,w*(x-.028),h*.12,w*.056,h*.075,'#7e8aa8');words(c,n,w*x,h*.62,h*.46,'#1d4f9f',{align:'center',weight:800,face:latin});words(c,'%',w*(x+(n==='50'?.032:.044)),h*.62,h*.2,'#1d4f9f',{weight:800,face:latin});words(c,'削減',w*x,h*.86,h*.17,'#1d4f9f',{align:'center',weight:700})}
 shape(c,[[w*.405,h*.4],[w*.42,h*.4],[w*.42,h*.31],[w*.44,h*.5],[w*.42,h*.69],[w*.42,h*.6],[w*.405,h*.6]],'#7e9ac8')
 dot(c,w*.66,h*.5,h*.29,h*.29,'#1d66b8');dot(c,w*.66,h*.5,h*.2,h*.13,'#fff');words(c,'CO₂',w*.66,h*.55,h*.13,'#1d66b8',{align:'center',weight:800,face:latin})
 for(const [y,l] of [[.33,.23],[.56,.2]])for(let i=0;i<16;i++)fill(c,w*(.72+l*i/16),h*y,w*l/16*.72,h*.11,i%5===2?'#6e7688':'#465069')
}
function vision(c,w,h){
 // 会計上の画面。会期中の映像から売場の背景と vol.2 の表示だけを残し、出演者は再現しない。
 fill(c,0,0,w,h,'#dfe6ea');for(let j=0;j<6;j++){const y=h*(.1+j*.13);shape(c,[[0,y+h*.12],[w*.42,h*(.34+j*.04)],[w*.42,h*(.355+j*.04)],[0,y+h*.15]],'#f8fafb');for(let i=0;i<13;i++){const t=i/13;fill(c,w*.42*t,(y+h*.12)*(1-t)+h*(.34+j*.04)*t-h*.06*(1-t*.7),w*.018*(1-t*.5),h*.055*(1-t*.6),['#dd6f5d','#ebb0a4','#d3404d','#f0c36b'][(i+j)%4])}
  shape(c,[[w,y+h*.12],[w*.62,h*(.34+j*.04)],[w*.62,h*(.355+j*.04)],[w,y+h*.15]],'#f8fafb');for(let i=0;i<11;i++){const t=i/11;fill(c,w*(1-.38*t)-w*.02,(y+h*.12)*(1-t)+h*(.34+j*.04)*t-h*.06*(1-t*.7),w*.017*(1-t*.5),h*.055*(1-t*.6),['#a9c6d4','#cfdbd9','#8fb1c6','#e5e4d7'][(i+j)%4])}}
 shape(c,[[0,h*.62],[w*.13,h*.5],[w*.13,h*.76],[0,h*.86]],'#ef9331');words(c,'vol.',w*.025,h*.73,h*.13,ink,{weight:800,face:latin});words(c,'2',w*.09,h*.73,h*.2,ink,{weight:900,face:latin})
 dot(c,w*.93,h*.4,h*.24,h*.24,'#3bb6d6');dot(c,w*.93,h*.4,h*.21,h*.21,'#f1f6f7')
}
function notice(c,w,h){
 // 右窓の環境活動の掲示。上段の絵と先頭行を判読。先頭行の窓枠に隠れた部分と以降の行は濃淡だけ。
 fill(c,0,0,w,h,'#f3f1ec');fill(c,0,h*.215,w,h*.075,'#0f9a3b')
 for(const [x,a,b] of [[.3,.05,.15],[.34,.04,.19],[.42,.05,.1],[.94,.06,.17]])fill(c,w*(x-a/2),h*(.225-b),w*a,h*b,'#a8d3c1');shape(c,[[w*.13,h*.225],[w*.18,h*.15],[w*.24,h*.225]],'#b9d9bf');fill(c,w*.6,h*.115,w*.15,h*.105,'#7fbfae');fill(c,w*.595,h*.1,w*.16,h*.02,green);fill(c,w*.6,h*.124,w*.15,h*.008,blue);curve(c,[[w*.865,h*.225],[w*.868,h*.05]],'#9ccfbe',w*.012);dot(c,w*.867,h*.09,w*.014,h*.018,'#9ccfbe')
 for(const x of [.265,.51,.79,.88]){dot(c,w*x,h*.165,w*.018,h*.03,'#79b863');fill(c,w*x-1,h*.18,2,h*.045,'#8a7350')}
 ;[[.09,ink,'#5a5148'],[.135,'#d2483e','#7c3c36'],[.215,'#e6b32f','#e0a62b'],[.24,'#ede3c5','#d8cda9'],[.345,'#e6b32f','#c28b22'],[.39,'#1c7d6c','#204b3e'],[.45,'#2a2d31','#25282b'],[.565,ink,'#59504a'],[.59,'#cda06d','#a57f52'],[.745,'#f0efe9',ink],[.8,'#eeb82f','#e0a92a'],[.93,'#f3f2ee',ink]].forEach(([x,a,b],i)=>walker(c,w*x,h*(.255+.012*(i%3)),h*(i===1?.05:.082),a,b))
 fill(c,w*.018,h*.045,h*.028,h*.03,green);fill(c,w*.018,h*.078,h*.028,h*.03,blue);brand(c,w*.05,h*.1,h*.058,'#1c5ea6',w*.2)
 for(const x of [.07,.17,.27,.37,.52,.63,.74,.86,.95])dot(c,w*x,h*.292,w*.007,w*.007,'#8e989c')
 // 下段。左に黄の絵、中央に説明、右に小さい絵の升。
 const rows=[.305,.54,.77]
 rows.forEach((y,i)=>{fill(c,0,h*y,w*.155,h*.22,['#f2c228','#7cb63d','#eab843'][i]);dot(c,w*.078,h*(y+.11),w*.045,h*.07,['#4d8f3b','#f1e6b4','#bd7a35'][i]);fill(c,w*.165,h*y,w*.42,h*.22,'#fbfaf6')
  if(i===0){words(c,'環境目標「ファミマecoビジョン',w*.18,h*.375,h*.036,ink,{weight:500,max:w*.245});for(let k=0;k<4;k++)fill(c,w*(.43+.0195*k),h*.351,w*.0155,h*.022,'#5e6266');words(c,'基づき、',w*.511,h*.375,h*.036,ink,{weight:500,max:w*.07})}
  for(let j=i?0:1;j<4;j++)for(let k=0;k<(j===3?9:17);k++)fill(c,w*(.18+.0225*k),h*(y+.042+.046*j),w*.018,h*.022,k%6===4?'#c9c8c1':'#5e6266')})
 const tiles=['#e7de3e','#f0c14a','#e9b06c','#d6cda2','#7cc0dd','#e9b43c'];tiles.forEach((t,i)=>{const x=.6+.2*(i%2),y=rows[Math.floor(i/2)];fill(c,w*x,h*y,w*.195,h*.22,t);if(i===0)for(let q=0;q<12;q++)shape(c,[[w*(x+.05+.025*(q%4)),h*(y+.05+.035*Math.floor(q/4))],[w*(x+.07+.025*(q%4)),h*(y+.056+.035*Math.floor(q/4))],[w*(x+.066+.025*(q%4)),h*(y+.082+.035*Math.floor(q/4))],[w*(x+.046+.025*(q%4)),h*(y+.076+.035*Math.floor(q/4))]],ink);else for(let q=0;q<5;q++)dot(c,w*(x+.06+.02*q),h*(y+.1+.03*(q%2)),w*.018,h*.03,['#b06a3c','#f4ead0','#5c8e45','#ffffff','#c25b3d'][(q+i)%5])})
}
// 左端の窓の奥に立つ青い面。公式の完成予想図の文言と、VRで見える右端の文字・矢印が一致した範囲だけを書く。
function future(c,w,h){
 fill(c,0,0,w,h,'#0b84c8');words(c,'EXPO 2025',w*.07,h*.248,w*.105,'#f2e24a',{weight:800,face:latin,max:w*.56})
 ;['FUTURE','SUSTAINABLE','STORE'].forEach((s,i)=>words(c,s,w*.07,h*(.284+.036*i),w*.105,'#f4f9fc',{weight:800,face:latin,max:w*.76}))
 for(let j=0;j<4;j++)for(let i=0;i<13;i++)fill(c,w*(.07+.058*i),h*(.378+.0125*j),w*(i%4===2?.03:.047),h*.0042,'#a9d6ee')
 curve(c,[[w*.74,h*.252],[w*.92,h*.196]],'#e8f4fb',w*.012);curve(c,[[w*.75,h*.193],[w*.925,h*.193],[w*.925,h*.247]],'#e8f4fb',w*.012)
}
export function print(cell){
 cell('eco',1400,120,eco);cell('vision',620,136,vision);cell('notice',900,650,notice);cell('future',208,650,future)
 cell('brand',420,84,(c,w,h)=>{c.clearRect(0,0,w,h);brand(c,w*.01,h*.78,h*.82,'#ffffff',w*.98)})
 for(const s of ['OMUSUBI','BENTO','SANDWICH','DRINK'])cell(s,300,54,(c,w,h)=>{c.clearRect(0,0,w,h);words(c,s,w/2,h*.84,h*.94,'#fffaf0',{align:'center',weight:800,face:latin,max:w*.96})})
 cell('cafe',132,330,(c,w,h)=>{fill(c,0,0,w,h,'#8e8b85');fill(c,0,0,w*.42,h,'#a19d95');c.save();c.translate(w*.27,h*.8);c.rotate(-PI/2);words(c,'FAMIMA CAFÉ',0,0,w*.16,'#e8e5dd',{weight:600,face:latin,max:h*.6});c.restore();fill(c,w*.44,h*.06,w*.52,h*.36,'#8a6038');fill(c,w*.48,h*.08,w*.44,h*.31,'#101214');dot(c,w*.7,h*.2,w*.14,w*.14,'#e9ecec');dot(c,w*.7,h*.2,w*.09,w*.09,'#39251a');fill(c,w*.54,h*.31,w*.32,h*.03,'#eef1f1');fill(c,w*.44,h*.46,w*.52,h*.5,'#8a6038');fill(c,w*.49,h*.56,w*.42,h*.31,'#17181a')})
 cell('price',90,70,(c,w,h)=>{fill(c,0,0,w,h,'#23272b');fill(c,w*.08,h*.15,w*.84,h*.5,'#d9e9ee')})
 cell('chicken',150,52,(c,w,h)=>{fill(c,0,0,w,h,'#f4e8a7');for(let i=0;i<9;i++)fill(c,i*w/4.5,0,w/9,h*.16,'#edc83a');words(c,'ファミチキ（骨なし）',w*.04,h*.55,h*.28,ink,{max:w*.66});words(c,'223',w*.05,h*.9,h*.27,ink,{weight:700,face:latin});dish(c,w*.84,h*.56,h*.3)})
 cell('dore',210,56,(c,w,h)=>{fill(c,0,0,w,h,'#f0ebe0');words(c,'どれ はさむ?',w*.08,h*.82,h*.42,ink,{weight:900,max:w*.64});dot(c,w*.86,h*.5,w*.09,h*.34,'#c4452e')})
 // 商品
 cell('omu',120,110,(c,w,h)=>{fill(c,0,0,w,h,'#d9dcda');shape(c,[[w*.12,h*.95],[w*.18,h*.3],[w*.5,h*.12],[w*.82,h*.3],[w*.88,h*.95]],'#23291f');shape(c,[[w*.22,h*.42],[w*.5,h*.2],[w*.78,h*.42]],'#efeee6');fill(c,w*.26,h*.4,w*.48,h*.42,'#fbfaf5');dot(c,w*.62,h*.53,w*.1,h*.08,'#e4803e');fill(c,w*.3,h*.68,w*.28,h*.035,'#555b57');fill(c,w*.3,h*.75,w*.2,h*.03,'#8f9591')})
 cell('spam',120,96,(c,w,h)=>{fill(c,0,0,w,h,'#1d2f82');words(c,'SPAM',w*.5,h*.45,h*.28,'#f3c33a',{align:'center',weight:900,face:latin});words(c,'むすび',w*.5,h*.76,h*.25,'#fff',{align:'center',weight:800})})
 cell('sand',120,96,(c,w,h)=>{fill(c,0,0,w,h,'#ece7da');shape(c,[[0,h],[w,h],[w*.92,h*.2]],'#f7f1df');shape(c,[[w*.08,h*.95],[w*.95,h*.86],[w*.92,h*.45]],'#7ea844');shape(c,[[w*.2,h*.92],[w*.95,h*.75],[w*.93,h*.6]],'#e98a6d');fill(c,w*.08,h*.1,w*.38,h*.36,'#fdfcf8');fill(c,w*.12,h*.18,w*.28,h*.05,green);fill(c,w*.12,h*.3,w*.24,h*.04,'#6b7074')})
 cell('pots',128,72,(c,w,h)=>{fill(c,0,0,w,h,'#f1efe8');fill(c,0,0,w,h*.12,green);fill(c,0,h*.14,w,h*.1,blue);fill(c,w*.1,h*.42,w*.5,h*.1,ink);fill(c,w*.1,h*.62,w*.36,h*.08,'#8d9090')})
 const loaf=(n,a,b,s)=>cell(n,128,96,(c,w,h)=>{fill(c,0,0,w,h,'#e9e5da');dot(c,w*.5,h*.56,w*.38,h*.36,a);dot(c,w*.46,h*.46,w*.28,h*.18,b);fill(c,w*.28,h*.1,w*.44,h*.24,'#fbfaf4');fill(c,w*.32,h*.14,w*.2,h*.05,s);fill(c,w*.32,h*.24,w*.32,h*.035,'#62665f')})
 loaf('bread1','#b9722f','#dc9f55',green);loaf('bread2','#8a4a26','#b87342','#d23c36');loaf('bread3','#dcb776','#f0dcae',blue)
 const label=(n,s,bg,fg,strip)=>cell(n,120,64,(c,w,h)=>{fill(c,0,0,w,h,bg);fill(c,0,h*.86,w,h*.14,strip);dot(c,w*.32,h*.2,h*.09,h*.09,'#2b9fa8');words(c,s,w*.5,h*.68,h*.42,fg,{align:'center',weight:800,max:w*.6})})
 label('tea','緑茶','#f3f3ec','#2c3b2c','#7fae3c');label('mugi','麦茶','#f4f2ea','#3a2a20','#a3522b');label('water','','#dfeef5','#1e63a9','#5fb1dd');label('dark','','#20262d','#fff','#c8a44c');label('cola','','#b81f2a','#fff','#8f1420')
 const bag=(n,a,b,s,t='#fff')=>cell(n,88,108,(c,w,h)=>{fill(c,0,0,w,h,a);fill(c,0,0,w,h*.06,'#dedbd3');if(s)words(c,s,w*.5,h*.4,h*.2,t,{align:'center',weight:900,max:w*.84});else shape(c,[[0,h*.24],[w,h*.16],[w,h*.4],[0,h*.46]],b);dot(c,w*.5,h*.7,w*.34,h*.17,b);dot(c,w*.42,h*.68,w*.13,h*.07,'#f2e4c4')})
 bag('bagA','#5bb7c6','#7c4a2a','ザク');bag('bagB','#8c2c22','#e9a93d','CRUNKY');bag('bagC','#efeae0','#5b3724','');bag('bagD','#3f9a45','#e7d9a0','');bag('bagE','#d5432f','#f0c15b','');bag('bagF','#f0d43c','#3d7fc0','')
 cell('almond',144,80,(c,w,h)=>{fill(c,0,0,w,h,'#c4232b');words(c,'ALMOND',w*.5,h*.52,h*.36,'#fff',{align:'center',weight:900,face:latin,max:w*.9});dot(c,w*.75,h*.75,w*.09,h*.12,'#6b3a20');dot(c,w*.6,h*.8,w*.08,h*.1,'#7b4526')})
 cell('uv',72,120,(c,w,h)=>{fill(c,0,0,w,h,'#ece8dd');fill(c,0,0,w,h*.24,'#1b3d8c');words(c,'NIVEA',w*.5,h*.16,h*.12,'#fff',{align:'center',weight:700,face:latin});words(c,'シミ予防UV',w*.5,h*.35,h*.1,'#1b3d8c',{align:'center',weight:800,max:w*.88});c.beginPath();c.roundRect(w*.28,h*.42,w*.44,h*.5,12);c.fillStyle='#223f9b';c.fill()})
 cell('mist',72,120,(c,w,h)=>{fill(c,0,0,w,h,'#35b3cf');words(c,'Bioré UV',w*.5,h*.12,h*.09,'#fff',{align:'center',weight:700,face:latin,max:w*.86});words(c,'瞬感ミストUV',w*.5,h*.3,h*.09,'#fff',{align:'center',weight:800,max:w*.9});c.beginPath();c.roundRect(w*.3,h*.38,w*.4,h*.54,12);c.fillStyle='#1792b5';c.fill()})
 cell('cool',80,120,(c,w,h)=>{fill(c,0,0,w,h,'#eef3f6');fill(c,0,0,w,h*.16,'#e0608f');words(c,'Bioré',w*.5,h*.34,h*.13,'#2c5aa7',{align:'center',weight:700,face:latin});words(c,'冷',w*.5,h*.72,h*.34,'#2f8fd2',{align:'center',weight:800})})
 cell('goods',80,120,(c,w,h)=>{fill(c,0,0,w,h,'#24272b');fill(c,w*.08,h*.08,w*.84,h*.24,'#e7e9e8');dot(c,w*.5,h*.62,w*.22,h*.17,'#5f676d')})
 cell('ice',150,80,(c,w,h)=>{fill(c,0,0,w,h,'#e6ebec');for(let i=0;i<4;i++)curve(c,[[w*(.1+.22*i),h*.1],[w*(.2+.22*i),h*.5,w*(.08+.22*i),h*.92]],'#c9d2d5',5);curve(c,[[w*.62,h*.68],[w*.85,h*.55]],'#b4545a',7)})
}
function dish(c,x,y,s){for(let i=0;i<5;i++)dot(c,x+s*.4*Math.cos(i*1.26),y+s*.25*Math.sin(i*1.26),s*.4,s*.28,i%2?'#c4702a':'#dc913c')}

const drinks={tea:[0xf2f2ee,0xb9b650,'tea',.225],mugi:[0xf0efe9,0x5a2c16,'mugi',.225],water:[0x6fb4de,0xd5e6ee,'water',.225],dark:[0x1f2328,0x2a1c18,'dark',.2],cola:[0xb9202b,0x2b1410,'cola',.22]}
export function leaf(k,index,s,l,r,d){
 // 縦長の引手と衝突防止の丸印
 const x=s<0?r-.04:l+.04;k.tube([x,.86,d-.05],[x,1.62,d-.05],.012,0xa9abab,1,6);for(const y of [.9,1.58])k.tube([x,y,d-.05],[x,y,d],.008,0xa9abab,1,5)
 for(let i=0;i<4;i++)k.quad([l+.1+i*.2,1.18,d-.004],[l+.135+i*.2,1.18,d-.004],[l+.135+i*.2,1.215,d-.004],[l+.1+i*.2,1.215,d-.004],0xf2f4f3)
}
export function build(k){
 const {box,quad,card,film,within,sash,autoDoor,openCase,cooler,gondola,freezer,flat,belt,strap,tube,post,run,pouch,pack,ball,pane,mobile}=k,g=shelfGoods(k,drinks,{rices:['omu','omu']})
 const top=3.04,alu=0xb9bab7,wood=0xc8995c,metal=0xb4babd
 // 店先。扉の両脇のFIXを含む4mの組と、幅約.9mの連窓。
 sash([.03,.85,1.72,2.6,3.47,4.31],.0,top,[2.29],{tone:alu});sash([4.37,5.38,7.38,8.3],.0,top,[2.29],{tone:alu,skip:(i,r)=>i===1&&r<1});sash([8.36,9.25,10.17,11.1,11.99],.0,top,[2.29],{tone:alu})
 autoDoor(6.38,2,2.24,1,{tone:alu,sensor:false})
 for(const x of [.85,4.34,8.33,12.02])post(x,-.17,0,top,.036,0x1c1d20,0)
 card(6.38,2.5,.05,.46,.27,[0,0,0,0],2,0,0xf0efe9);box(6.24,6.52,2.88,3.03,-.62,-.4,0xe4e4df,8,'t')
 // 左端の窓。青い面の手前に、台車へ重ねた青いかごが2山。
 quad([.02,.05,.915],[.72,.05,.915],[.72,2.24,.915],[.02,2.24,.915],0xffffff,2,'future')
 for(const x of [.42,.7]){
  for(let i=0;i<(mobile?9:18);i++){const e=mobile?.105:.0525,y=.3+i*e;box(x-.118,x+.118,y,y+e*.86,.3,.72,i%2?0x0f7fc8:0x0b72b8,8,'bk')}
  box(x-.13,x+.13,.26,.29,.28,.74,0xb8babb,1);for(const a of [-.1,.1])for(const d of [.32,.7]){tube([x+a,.1,d],[x+a,.26,d],.009,0xb8babb,1,5);ball(x+a,.07,d,.035,0x1c1d1f,0,.035,6)}
 }
 // 続く2枚の窓。黒い枠に、上から白い箱・白い布物・白い傘と見られる長物が掛かる。品名は読めない。
 for(const u of [1.14,2.04]){
  for(const x of [u,u+.7])box(x-.012,x+.012,.03,1.52,.48,.504,0x1b1c1e);for(const y of [1.1,1.48])box(u,u+.7,y,y+.022,.44,.54,0x1b1c1e);box(u-.02,u+.72,.03,.075,.34,.66,0x222326)
  box(u+.05,u+.39,1.505,1.71,.38,.62,0xecebe5,8,'b');for(let i=0;i<4;i++){const x=u+.09+i*.172;box(x-.075,x+.075,1.185,1.465,.42,.5,i%2?0xe9e7df:0xf2f0ea,8);quad([x-.045,1.29,.418],[x+.045,1.29,.418],[x+.045,1.36,.418],[x-.045,1.36,.418],0xbfc3c2)}
  for(let j=0;j<(mobile?1:2);j++)for(let i=0;i<7;i++){const x=u+.06+i*.097,d=.43+j*.1;tube([x,.16,d],[x+.004,.93,d],.012,0xf1f1ee,8,5,false,.03);tube([x+.004,.93,d],[x+.004,1.07,d],.008,0xe8e8e4,8,5)}
 }
 // 白い案内の立て札。上端は山形、文字は読めない。
 quad([3.15,.05,.5],[3.41,.05,.5],[3.41,1.07,.5],[3.15,1.07,.5],0xf0f0ed,8);k.tri([3.15,1.07,.5],[3.41,1.07,.5],[3.28,1.19,.5],0xf0f0ed,8);box(3.13,3.43,.03,.05,.4,.62,0xd8d9d7,8,'b');for(let i=0;i<4;i++)quad([3.19,.9-.05*i,.497],[3.37-.03*(i%2),.9-.05*i,.497],[3.37-.03*(i%2),.915-.05*i,.497],[3.19,.915-.05*i,.497],0x9a9d9e)
 // 吊り下げの発光看板。昼も点灯し、夜は庇の裏へ緑が映る。
 for(const x of [4.98,7.76]){
  for(const s of [-.15,.15])tube([x+s,1.84,.2],[x+s,top,.2],.006,0x1b1c1e,0,5)
  box(x-.235,x+.235,1.655,1.84,.19,.215,0x37cf35,4);box(x-.235,x+.235,1.445,1.63,.19,.215,0x2490e6,4);box(x-.2,x+.2,1.63,1.655,.196,.21,0x1d1f21)
  film(x-.24,x+.24,1.3,1.4,.188,'brand');quad([x-.75,3.012,-2.1],[x+.75,3.012,-2.1],[x+.75,3.012,-.75],[x-.75,3.012,-.75],0x18c06a,18,[0,0,1,1])
 }
 matAt(k,6.0,1.1,.5,1.3,0x3a3b3d)
 // 内装。天井は現しで、設備と線状照明を黒い軌条に吊る。
 const h=3.92
 shell(k,[[0,.1],[12.02,.1],[12.02,10.38],[0,10.38]],h,{},{wall:metal,wallKind:17,floor:0xb3b0a7,floorKind:15,ceiling:0x2b2c2e,skirt:0x55585a})
 quad([0,top,.1],[12.02,top,.1],[12.02,h,.1],[0,h,.1],0x46494b)
 for(const [x,a,b,r,y] of [[1.6,.6,10.2,.2,3.6],[9.7,.8,10.2,.26,3.55],[5.2,3.4,10.2,.13,3.68]]){tube([x,y,a],[x,y,b],r,0xa9adb0,1,mobile?7:12);if(!mobile)for(let d=a+.9;d<b;d+=1.15)tube([x,y,d-.015],[x,y,d+.015],r+.014,0x8e9396,1,12,false)}
 tube([1.6,3.6,6.8],[9.7,3.56,6.8],.16,0xaeb2b4,1,mobile?7:12);box(7.1,8.5,3.28,3.62,3.6,4.9,0xc2c5c6,1)
 // 長手と奥行の向きが混ざる線状照明
 const rows=[[.9,3.4,1.4],[4.2,6.8,1.4],[7.8,10.8,1.4],[1.2,3.8,3.6],[4.9,7.4,3.6],[8.6,11.2,3.6],[.9,3.4,5.9],[4.4,7.2,5.9],[8.2,10.9,5.9],[1.4,4.2,8.2],[5.2,7.9,8.2],[8.7,11.1,8.2]]
 for(const [a,b,d] of rows){box(a-.3,b+.3,3.12,3.15,d-.018,d+.018,0x1c1d1f,0,'k');box(a,b,3.075,3.12,d-.03,d+.03,0x2a2b2d);quad([a,3.072,d-.026],[b,3.072,d-.026],[b,3.072,d+.026],[a,3.072,d+.026],0xfff3dc,4);for(const x of [a+.2,b-.2])tube([x,3.15,d],[x,h,d],.004,0x202123,0,4)}
 for(const [x,a,b] of [[3.95,1.8,3.2],[7.55,4.1,5.4],[4.3,6.3,7.7],[11.35,4.2,5.4]]){box(x-.03,x+.03,3.075,3.12,a,b,0x2a2b2d);quad([x-.026,3.072,a],[x+.026,3.072,a],[x+.026,3.072,b],[x-.026,3.072,b],0xfff3dc,4)}
 // 左壁の開放冷蔵ケース。上は木の縦格子と白い売場名。
 const lines=[g.trays,g.pots(0xe8d9a8,0xf4f2ea)]
 within(.8,.95,PI/2,()=>{
  openCase(8.45,{h:2.04,levels:6,bays:7,body:0x86898a,goods:(i,l,r,y,d,b)=>b<2?(i===0?(p=>run(l,r,.13,(x,j,q)=>q||pouch(x,y,d+.02,.12,.095,p)))('spam'):g.rice(l,r,y,d)):b<4?lines[i%4===3?1:0](l,r,y,d):b<6?(i<4?run(l,r,.125,(x,j,q)=>q||pouch(x,y,d+.03,.112,.1,'sand')):g.pots(0xe9e2c6,0xf5f4ef)(l,r,y,d)):i%2?g.line('dark')(l,r,y,d):g.pots(0xf1f1ec,0x3a6fae)(l,r,y,d)})
  quad([-.02,2.06,.12],[8.6,2.06,.12],[8.6,3.05,.12],[-.02,3.05,.12],wood,17);box(-.02,8.6,3.05,3.1,.08,.16,0x2c2d2f)
  ;['OMUSUBI','BENTO','SANDWICH','DRINK'].forEach((s,i)=>film(.55+2.1*i,1.65+2.1*i,2.5,2.7,.1,s))
 })
 // 奥の扉付き冷蔵庫と長さ約7.2mの横長画面
 within(1.35,9.62,0,()=>cooler(7.35,8,{h:2.02,base:.16,frame:0xc9cccb,deep:.6,goods:(j,l,r,y,d,i)=>g.line([['tea','tea','mugi','tea','water'],['mugi','mugi','tea','water','water'],['water','cola','tea','mugi','dark'],['dark','cola','cola','dark','tea']][i%4][j])(l,r,y,d)}))
 quad([1.0,2.12,9.6],[8.9,2.12,9.6],[8.9,h,9.6],[1.0,h,9.6],0x4a4d4f);box(1.62,8.98,2.26,2.99,9.44,9.6,0xd9d3d6,8);card(5.3,2.32,9.435,7.2,.617,'eco',14)
 box(9.15,10.0,.03,2.1,10.3,10.37,0x8a8f91,8,'k');box(9.86,9.9,.95,1.15,10.26,10.3,0xc9cbca,1)
 // 右壁の会計。灰色の板張りの台、手前にコーヒー機。
 within(10.25,9.3,-PI/2,()=>{
  box(0,7.6,.03,.12,.05,.62,0x2a2a2b,0,'b');for(let i=0;i<8;i++)box(i*.95+.006,(i+1)*.95-.006,.12,.88,.02,.62,i%3?0x98968f:0x8c8a84,15,'tb');box(-.03,7.63,.88,.93,-.03,.66,0x2d2724,8)
  for(let i=0;i<4;i++)register(k,[.85,2.45,3.5,4.55][i],0,0,'price')
  for(const x of [1.65,5.3]){box(x-.38,x+.38,.93,1.5,.08,.55,0xd6d8d6,1,'fb');quad([x-.35,.96,.5],[x+.35,.96,.5],[x+.35,1.46,.5],[x-.35,1.46,.5],0xffdfae,4);for(const y of [.99,1.16,1.32])for(let j=0;j<8;j++)ball(x-.3+j*.085,y+.03,.3,.045,j%2?0xc4702a:0xdc913c,8,.03,6);pane(x-.36,x+.36,.95,1.48,.08);card(x-.1,.945,.072,.36,.12,'chicken',2);card(x,.8,-.035,.7,.12,'dore',2)}
  for(let i=0;i<3;i++){const x=5.98+i*.58;box(x-.21,x+.21,.93,1.68,.1,.6,0x8e8b85,1,'fb');card(x,.93,.098,.42,.75,'cafe',2);box(x+.23,x+.36,.93,1.6,.18,.55,0x1c1d1f,0,'fb');for(let j=0;j<5;j++){box(x+.23,x+.36,.96+j*.13,.97+j*.13,.14,.55,0x303235,0,'k');tube([x+.295,1.0+j*.13,.18],[x+.295,1.0+j*.13,.32],.04,j%2?0xf0f0ea:0x2a2623,8,6)}}
  for(const x of [6.2,7.0])box(x-.16,x+.16,.2,.86,-.16,.02,0x3a3735,8)
 })
 within(12.0,8.1,-PI/2,()=>{ // 会計上の画面と切文字、緑と青の光の線
  box(-.03,3.65,2.32,3.16,-.05,-.01,0x1b1c1e);quad([0,2.35,-.055],[3.62,2.35,-.055],[3.62,3.13,-.055],[0,3.13,-.055],0xffffff,14,'vision')
  box(0,2.85,2.27,2.295,-.05,-.015,0x4fe06a,4);box(.12,2.85,1.94,1.965,-.05,-.015,0x39a4ee,4);film(.84,2.16,1.99,2.25,-.04,'brand')})
 // 中央の棚。銀色の板と、会計側に灰色の袖板。
 const silver={tone:0x8b8f91,rail:0xc3c7c8}
 within(2.35,2.48,0,()=>gondola(4.55,.96,{...silver,h:1.52,front:(i,l,r,y,d,b)=>i<1?g.boxes('goods')(l,r,y,d):b<3?g.boxes('uv','mist','cool')(l,r,y,d):g.boxes('goods','cool')(l,r,y,d),back:(i,l,r,y,d)=>g.sacks('bagA','bagB','bagC','bagF')(l,r,y,d)}))
 within(2.35,4.92,0,()=>gondola(4.55,.96,{...silver,h:1.5,front:(i,l,r,y,d,b)=>i===0?run(l,r,.16,(x,j,q)=>q||pack(x,y,d,.145,.08,.12,'almond',0x8d1b22)):g.sacks('bagC','bagD','bagE','bagB')(l,r,y,d),back:(i,l,r,y,d)=>i===4?g.sacks('bagE','bagC')(l,r,y,d):g.bread(l,r,y,d)}))
 for(const [d,e] of [[2.44,3.5],[4.88,5.94]])box(6.92,6.96,.03,1.6,d,e,0xaeb0ae,15)
 within(3.2,6.92,0,()=>freezer(3.6,.95,{h:.84,body:0xb7bbbd,glass:.24,goods:(i,l,r,y,f,b)=>flat(l,r,f,b,y,'ice',0xffffff,6)}))
 basketStack(k,7.32,2.64,0x2ba6d6);basketStack(k,7.32,3.2,0x2ba6d6)
 const q=[[9.05,3.3],[9.05,5.1],[9.05,6.9],[9.05,8.5]];belt(q);for(let i=1;i<4;i++)strap(q[i-1],q[i],0x18191c)
 for(const d of [4.4,6.1,7.7])quad([9.55,.035,d-.05],[9.65,.035,d-.05],[9.65,.035,d+.05],[9.55,.035,d+.05],0xd3423a)
 // 右窓の掲示。硝子のすぐ内側に自立する。
 card(10.02,.06,.13,2.05,1.48,'notice',2);box(8.99,11.05,.03,1.55,.135,.15,0xe9e7e1,0,'f');for(const [x,y,t] of [[9.6,1.56,0x6f9db3],[10.4,1.56,0x5f8fae]])box(x-.33,x+.33,y,y+.24,.3,.75,t,8,'b')
 box(9.0,11.0,.95,1.55,.28,.8,0xcfd0cd,0,'b')
 // 店先の仕切り柱。金属の柱に黒い帯。
 const row=[[.6,-.95],[1.75,-.95],[2.9,-.95],[4.05,-.95]],style={tone:0xb9bbbc,kind:1,y:0};belt(row,style);for(let i=1;i<row.length;i++)strap(row[i-1],row[i],0x1d1e21,.9);belt([[4.05,-2.1],[6.38,-1.3]],style);strap([4.05,-.95],[4.05,-2.1],0x1d1e21,.9)
}
