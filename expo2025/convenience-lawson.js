// ローソン 大阪・関西万博店（東ゲート側A棟）。公式VR East-063、2025年の店頭・店内写真、開店資料を照合。
// 原点は連続サッシの左端。扉3枚分・細い枠3枚・カフェ側3枚の比は店頭写真、奥の什器位置は視線からの推定。
import {fill,words,shape,dot,curve,latin,shelfGoods,shell,register,matAt,umbrellas,basketStack,screen} from './convenience-kit.js?v=167a'
const sky='#1f86d6',ink='#22262c',PI=Math.PI
export const lamp=()=>[1.03,.93,.76]
function badge(c,w,h){
 // 牛乳缶の看板。白縁の青い盾形に白い缶、上下に店名。
 c.clearRect(0,0,w,h);const p=k=>{const a=w*.5,q=w*.47*k,t=h*(.5-.46*k),b=h*(.5+.46*k);c.beginPath();c.moveTo(a-q,t);c.quadraticCurveTo(a,t+h*.05,a+q,t);c.lineTo(a+q*.93,h*.4);c.quadraticCurveTo(a+q*.72,h*.5,a+q*.93,h*.62);c.lineTo(a+q,b);c.quadraticCurveTo(a,b-h*.05,a-q,b);c.lineTo(a-q*.93,h*.62);c.quadraticCurveTo(a-q*.72,h*.5,a-q*.93,h*.4);c.closePath()}
 p(1);c.fillStyle='#fbfcfd';c.fill();p(.93);c.fillStyle=sky;c.fill();p(.865);c.fillStyle='#fbfcfd';c.fill();p(.835);c.fillStyle=sky;c.fill()
 words(c,'LAWSON',w*.5,h*.265,h*.155,'#fff',{align:'center',weight:900,face:latin,max:w*.76});words(c,'STATION',w*.5,h*.856,h*.15,'#fff',{align:'center',weight:900,face:latin,max:w*.76})
 c.beginPath();c.roundRect(w*.375,h*.42,w*.25,h*.31,w*.035);c.fillStyle='#fff';c.fill();shape(c,[[w*.385,h*.43],[w*.43,h*.35],[w*.57,h*.35],[w*.615,h*.43]],'#fff');c.beginPath();c.roundRect(w*.415,h*.295,w*.17,h*.05,5);c.fillStyle='#fff';c.fill();curve(c,[[w*.39,h*.5],[w*.35,h*.54],[w*.39,h*.6]],'#fff',5);curve(c,[[w*.61,h*.5],[w*.65,h*.54],[w*.61,h*.6]],'#fff',5)
}
function happy(c,w,h,flip){
 c.clearRect(0,0,w,h);c.save();if(flip){c.translate(w,0);c.scale(-1,1)}
 // 青い体と手足。文字は反転させない。
 c.beginPath();c.moveTo(w*.13,h*.12);c.quadraticCurveTo(w*.5,h*.16,w*.86,h*.0);c.quadraticCurveTo(w*.86,h*.32,w*.98,h*.55);c.quadraticCurveTo(w*.6,h*.62,w*.1,h*.82);c.quadraticCurveTo(w*.14,h*.45,w*.02,h*.28);c.closePath();c.fillStyle='#fff';c.fill()
 c.beginPath();c.moveTo(w*.17,h*.16);c.quadraticCurveTo(w*.5,h*.2,w*.83,h*.05);c.quadraticCurveTo(w*.84,h*.33,w*.93,h*.52);c.quadraticCurveTo(w*.58,h*.58,w*.14,h*.76);c.quadraticCurveTo(w*.18,h*.45,w*.07,h*.29);c.closePath();c.fillStyle=sky;c.fill()
 for(const l of [[[w*.38,h*.68],[w*.35,h*.88],[w*.22,h*.9]],[[w*.6,h*.6],[w*.68,h*.76],[w*.8,h*.72]]])curve(c,l,sky,w*.07);c.restore()
 c.save();c.translate(w*.5,h*.4);c.rotate(flip?.2:-.2);words(c,'ローソンで',-w*.07,-h*.13,h*.105,'#fff',{align:'center',weight:700,max:w*.5});words(c,'ハピろー！',0,h*.075,h*.19,'#fff',{align:'center',weight:900,max:w*.72});curve(c,[[-w*.26,h*.11],[0,h*.19,w*.24,h*.1]],'#e25a86',5);c.restore()
}
// 47枚の染め物。店内写真に写る柄の配色と形だけを、12種で繰り返す。都道府県との対応は未確認。
const cloth=[
 (c,w,h)=>{fill(c,0,0,w,h,'#f2ede2');for(let j=0;j<7;j++)for(let i=0;i<3;i++){c.beginPath();c.roundRect(w*(.02+.34*i-(j%2)*.16),h*(.02+.14*j),w*.29,h*.105,9);c.fillStyle=['#dd4b2b','#e4602f','#c93d27'][(i+j)%3];c.fill()}shape(c,[[w*.1,0],[w*.75,0],[w*.62,h*.16],[w*.2,h*.12]],'#1e2025')},
 (c,w,h)=>{fill(c,0,0,w,h,'#2f6b3c');for(let i=0;i<34;i++){const x=w*((i*.377)%1),y=h*((i*.219)%1);curve(c,[[x,y+18],[x+4,y+4,x+13,y-8]],i%2?'#79a94f':'#1e4a2b',5)}},
 (c,w,h)=>{fill(c,0,0,w,h,'#5c4147');for(const x of [.2,.62]){c.beginPath();c.roundRect(w*(x-.12),h*.22,w*.24,h*.6,18);c.fillStyle='#eee3b7';c.fill()}for(const x of [.41,.86]){shape(c,[[w*(x-.09),h*.2],[w*(x+.09),h*.2],[w*(x+.05),h*.5],[w*(x-.05),h*.5]],'#8e2434');fill(c,w*(x-.025),h*.5,w*.05,h*.3,'#ddd0a8')}},
 (c,w,h)=>{fill(c,0,0,w,h,'#675457');for(let j=0;j<5;j++)for(let i=0;i<4;i++){dot(c,w*(.14+.24*i),h*(.11+.195*j),w*.1,h*.085,'#efe9da');dot(c,w*(.14+.24*i),h*(.11+.195*j),w*.065,h*.055,['#2f6d4a','#c6592d','#83272f','#d99b34'][(i*3+j)%4])}},
 (c,w,h)=>{fill(c,0,0,w,h,'#e5e6e4');for(let i=0;i<13;i++)shape(c,[[w*((i*.31)%1),h*((i*.17)%1)],[w*((i*.31)%1)+20,h*((i*.17)%1)+5],[w*((i*.31)%1)+14,h*((i*.17)%1)+20],[w*((i*.31)%1)-5,h*((i*.17)%1)+13]],'#5a7ba9')},
 (c,w,h)=>{fill(c,0,0,w,h,'#cf6b2a');c.beginPath();c.moveTo(w*.72,h*.3);c.quadraticCurveTo(w*.3,h*.3,w*.34,h*.52);c.quadraticCurveTo(w*.42,h*.72,w*.8,h*.72);c.quadraticCurveTo(w*.56,h*.58,w*.72,h*.3);c.fillStyle='#26408c';c.fill();curve(c,[[w*.4,h*.46],[w*.7,h*.44]],'#cf6b2a',4)},
 (c,w,h)=>{fill(c,0,0,w,h,'#f1ece2');shape(c,[[w*.2,0],[w*.7,0],[w*.9,h*.55],[w*.55,h*.7]],'#1f2126');shape(c,[[w*.45,h*.2],[w,h*.35],[w,h*.75],[w*.7,h*.9]],'#d8442d');shape(c,[[0,h*.55],[w*.4,h*.6],[w*.3,h]],'#e27c34')},
 (c,w,h)=>{fill(c,0,0,w,h,'#d8b44e');for(let j=0;j<6;j++)for(let i=0;i<4;i++){c.beginPath();c.ellipse(w*(.13+.25*i+(j%2)*.06),h*(.09+.165*j),w*.09,h*.055,.5,0,PI*2);c.fillStyle='#2d5a41';c.fill();c.strokeStyle='#1d2422';c.lineWidth=3;c.stroke()}},
 (c,w,h)=>{fill(c,0,0,w,h,'#ece4d5');for(let j=0;j<10;j++)curve(c,[[0,h*(.05+.1*j)],[w*.25,h*(.0+.1*j),w*.5,h*(.05+.1*j)],[w*.75,h*(.1+.1*j),w,h*(.05+.1*j)]],'#c4583f',5)},
 (c,w,h)=>{fill(c,0,0,w,h,'#2d8a56');shape(c,[[0,h*.1],[w*.6,h*.3],[w*.3,h*.7],[0,h*.6]],'#e58fa6');shape(c,[[w*.6,h*.5],[w,h*.35],[w,h*.95],[w*.5,h*.9]],'#e9c9b6')},
 (c,w,h)=>{fill(c,0,0,w,h,'#2a59a6');shape(c,[[w*.15,0],[w*.5,0],[w*.35,h],[0,h]],'#d23f35');shape(c,[[w*.7,0],[w,0],[w,h],[w*.55,h]],'#e8e4d8')},
 (c,w,h)=>{fill(c,0,0,w,h,'#23262b');for(let i=0;i<12;i++)curve(c,[[w*(.05+.08*i),h*.05],[w*(.12+.07*i),h*.5,w*(.02+.085*i),h*.95]],i%3?'#d7d3c8':'#d08a35',6)}
]
export function print(cell){
 cell('badge',300,320,badge);cell('happyR',300,290,(c,w,h)=>happy(c,w,h,false));cell('happyL',300,290,(c,w,h)=>happy(c,w,h,true))
 cell('hours',240,48,(c,w,h)=>{c.clearRect(0,0,w,h);words(c,'9:00-21:00',w/2,h*.8,h*.8,'#fff',{align:'center',weight:600,face:latin})})
 cell('enter',180,240,(c,w,h)=>{fill(c,0,0,w,h,'#f8f8f6');words(c,'入口',w/2,h*.45,h*.2,ink,{align:'center',weight:600});words(c,'ENTRANCE',w/2,h*.64,h*.105,ink,{align:'center',weight:600,face:latin,max:w*.84})})
 cloth.forEach((draw,i)=>cell('cloth'+i,150,200,draw))
 // 会計上の3連画面と接客画面。写る人物は描かず、湖と緑の背景、紙パックだけを残す。
 cell('lake',300,168,(c,w,h)=>{fill(c,0,0,w,h,'#cfe3d8');for(let i=0;i<9;i++)dot(c,w*(i/8),h*.2,w*.1,h*(.12+.03*(i%3)),i%2?'#5f9a5b':'#4a864e');fill(c,0,h*.25,w,h*.75,'#5da9c6');for(let i=0;i<7;i++)fill(c,w*((i*.29)%1)-20,h*(.34+.09*i),w*.24,h*.018,'#8cc6d9');shape(c,[[w*.16,h*.62],[w*.3,h*.58],[w*.34,h],[w*.2,h]],'#eef2f3');fill(c,w*.2,h*.72,w*.12,h*.1,'#6a86c0')})
 cell('avatar',180,340,(c,w,h)=>{fill(c,0,0,w,h,'#a9c6e8');dot(c,w*.5,h*.46,w*.62,h*.34,'#c9ddf2');fill(c,0,h*.82,w,h*.18,'#234a9a');fill(c,w*.12,h*.86,w*.76,h*.022,'#e8eefa');fill(c,w*.12,h*.905,w*.5,h*.018,'#b8cbee')})
 cell('warm',120,130,(c,w,h)=>{fill(c,0,0,w,h,'#1f7dd2');words(c,'温めは',w/2,h*.3,h*.2,'#fff',{align:'center',weight:700});words(c,'セルフで',w/2,h*.6,h*.27,'#fff',{align:'center',weight:900,max:w*.92});words(c,'お願いします',w/2,h*.85,h*.15,'#fff',{align:'center',weight:700,max:w*.9})})
 const tag=(n,s,bg='#f2f1ea',fg=ink)=>cell(n,400,40,(c,w,h)=>{fill(c,0,0,w,h,bg);dot(c,h*.5,h*.5,h*.28,h*.28,fg);words(c,'!',h*.5,h*.68,h*.5,bg,{align:'center',weight:900,face:latin});words(c,s,h*1.0,h*.72,h*.58,fg,{weight:700,max:w-h*1.3})})
 tag('tagA','アルコールスプレーの使用をお願いします');tag('tagB','つまようじを忘れずに取ってください');tag('tagC','からあげクン購入時、セロハンテープでとめてください');cell('pull',240,32,(c,w,h)=>{fill(c,0,0,w,h,'#b6c232');words(c,'この取っ手を引いてください',w/2,h*.74,h*.62,ink,{align:'center',weight:800,max:w*.94})})
 cell('kara',100,120,(c,w,h)=>{fill(c,0,0,w,h,'#ee9d3c');fill(c,0,0,w,h*.24,'#f7d44f');words(c,'REGULAR',w/2,h*.17,h*.12,'#c8453a',{align:'center',weight:800,face:latin,max:w*.7});dot(c,w*.5,h*.78,w*.4,h*.36,'#f3b75d');for(const x of [.35,.65])dot(c,w*x,h*.6,4,5,ink);shape(c,[[w*.43,h*.68],[w*.57,h*.68],[w*.5,h*.78]],'#e8a42e');dot(c,w*.5,h*.84,w*.05,h*.07,'#cf3c34');for(const x of [.42,.5,.58])dot(c,w*x,h*.4,w*.05,h*.07,'#cf3c34')})
 cell('price',90,70,(c,w,h)=>{fill(c,0,0,w,h,'#1f4f9b');fill(c,w*.1,h*.2,w*.8,h*.5,'#e9eff4')})
 // 商品
 cell('oni',110,120,(c,w,h)=>{fill(c,0,0,w,h,'#1d231f');shape(c,[[w*.3,h*.42],[w*.72,h*.36],[w*.8,h*.86],[w*.34,h*.92]],'#f2efe6');dot(c,w*.56,h*.52,w*.09,h*.06,'#c83d37');fill(c,w*.42,h*.66,w*.28,h*.04,ink);fill(c,w*.42,h*.75,w*.2,h*.035,'#777')})
 cell('wrap',120,96,(c,w,h)=>{fill(c,0,0,w,h,'#ddd3c2');dot(c,w*.5,h*.58,w*.36,h*.33,'#a9632d');dot(c,w*.4,h*.52,w*.16,h*.14,'#d59a4e');fill(c,w*.5,h*.14,w*.4,h*.36,'#8e2030');fill(c,w*.55,h*.22,w*.28,h*.06,'#f2e6ca')})
 cell('pots',128,72,(c,w,h)=>{fill(c,0,0,w,h,'#f6f4ee');fill(c,w*.05,h*.1,w*.28,h*.16,'#e2502f');fill(c,w*.4,h*.14,w*.5,h*.1,ink);fill(c,w*.05,h*.44,w*.6,h*.08,'#777b7e');fill(c,w*.72,h*.42,w*.2,h*.36,'#20242a')})
 const loaf=(n,a,b)=>cell(n,128,96,(c,w,h)=>{fill(c,0,0,w,h,'#ece6d8');dot(c,w*.5,h*.55,w*.4,h*.38,a);dot(c,w*.45,h*.44,w*.27,h*.17,b);fill(c,w*.3,h*.62,w*.4,h*.24,'#f7f5ee');fill(c,w*.34,h*.68,w*.3,h*.05,'#4f5458')})
 loaf('bread1','#c07c35','#e2ab62');loaf('bread2','#d9b066','#f0d9a0');loaf('bread3','#8a5128','#b67c45')
 const label=(n,s,bg,fg,strip)=>cell(n,120,64,(c,w,h)=>{fill(c,0,0,w,h,bg);fill(c,0,0,w,h*.2,strip);words(c,s,w*.5,h*.74,h*.46,fg,{align:'center',weight:900,max:w*.62})})
 label('mugi','むぎ茶','#e4702b','#fff','#6fb6e0');label('ocha','お〜いお茶','#6cb52d','#fff','#3f8b28');label('koi','濃い茶','#1c5b33','#e8dfb0','#123f24');label('red','','#c9304a','#fff','#f0eef0');label('water','','#dfeef6','#1e63a9','#3f86cc');label('grey','','#ece9ee','#54407e','#6a54a0')
 const ice=(n,s,bg,fg,a)=>cell(n,144,76,(c,w,h)=>{fill(c,0,0,w,h,bg);shape(c,[[w*.62,0],[w,0],[w,h],[w*.5,h]],a);words(c,s,w*.05,h*.62,h*.36,fg,{weight:900,max:w*.72,line:'#ffffff55',width:2})})
 ice('ice1','ジャンボ','#eadfc6','#17489a','#d98a34');ice('ice2','ビスケットサンド','#2a2f7c','#f4e9cf','#e2b56a');ice('ice3','papico','#e8d5b8','#b3271f','#8a5a37');ice('ice4','スーパーカップ','#4a3a8e','#f4d34c','#e9e4f2')
 const bag=(n,a,b,d)=>cell(n,88,108,(c,w,h)=>{fill(c,0,0,w,h,a);fill(c,w*.1,h*.12,w*.8,h*.2,b);dot(c,w*.5,h*.64,w*.3,h*.2,d);fill(c,w*.18,h*.4,w*.44,h*.03,'#f2f1ec')})
 bag('bagA','#4a3f8c','#e9e6ef','#2d2752');bag('bagB','#d5476b','#f6f0f2','#efc2cd');bag('bagC','#23262b','#e4e2dc','#5c6066');bag('bagD','#3a8f8a','#f3f4f0','#bfe0dc');bag('bagE','#eceae6','#5b87a8','#c5ccd0')
}
const drinks={mugi:[0xf3f3f0,0xb5531f,'mugi',.225],ocha:[0x7fc03a,0x9fca4e,'ocha',.22],koi:[0xd9c25a,0x1f5a33,'koi',.22],red:[0xf2f2f2,0xe3b7c0,'red',.22],water:[0x3f7fd0,0xd5e6ee,'water',.225],grey:[0xf0f0ee,0xe4e6ea,'grey',.24]}
export function leaf(k,index,s,l,r,d){k.box(l,r,.9,.94,d-.02,d,0x2a2b2e,0,'k')}
export function build(k){
 const {box,quad,card,film,within,sash,autoDoor,openCase,gondola,belt,strap,tube,post,run,pouch,pack,flat,pane,ball,shadow,mobile}=k,g=shelfGoods(k,drinks,{rices:['oni','oni']})
 const b=.03,top=3.04,iron=0x26272c,wood=0xc4914f,head=[2.33]
 // 左から、扉を含む3枚分・細い枠3枚・カフェの3枚分。上段は同じ割りの欄間。
 const left=[.05,1.0,2.84,3.8],mid=[3.86,4.5,5.12,5.74],right=[5.8,6.77,8.61,9.56]
 for(const [xs,skip] of [[left,(i,r)=>i===1&&r<1],[mid,()=>false]])sash(xs,b,2.33,[],{tone:iron,w:.075,skip})
 sash([.05,1.28,2.56,3.8],2.33,top,[],{tone:iron,w:.075});sash(mid,2.33,top,[],{tone:iron,w:.075})
 box(-.0,3.84,2.27,2.43,-.05,.11,iron,1);box(3.84,5.77,2.29,2.39,-.05,.09,iron,1)
 autoDoor(1.92,1.76,2.27,1,{tone:iron,jamb:.07})
 // カフェ側は連続サッシだけをつなぎ、ガラス奥は従来どおり濃色の面で止める。
 sash(right,b,2.33,[],{tone:iron,w:.075,glass:false});sash([5.8,7.05,8.33,9.56],2.33,top,[],{tone:iron,w:.075,glass:false});box(5.77,9.6,2.27,2.43,-.05,.09,iron,1);box(7.66,7.72,b,2.3,-.03,.08,iron,1)
 quad([5.77,b,.016],[9.6,b,.016],[9.6,top,.016],[5.77,top,.016],0x4c4d53,8)
 // 薄い黒い庇2枚と、上の連続する見切り
 for(const [l,r] of [[.22,3.66],[5.95,9.38]]){box(l,r,3.095,3.168,-1.04,0,0x1d1d22,8);for(const x of [l+.35,r-.35])box(x-.03,x+.03,3.168,3.2,-.7,0,0x26272c)}
 box(0,9.6,3.0,3.09,-.12,0,iron,8)
 // 硝子の青い絵と看板
 film(3.03,3.63,1.44,2.08,-.002,'badge');film(3.08,3.58,1.24,1.34,-.002,'hours');film(2.96,3.7,.4,1.12,-.003,'happyR');film(.13,.93,.24,.99,-.003,'happyL')
 card(.62,1.02,.03,.21,.28,[0,0,0,0],2,0,0xf4f4f0)
 // 足元の集水溝と水切り
 box(-.05,3.9,0,.03,-.06,.12,0x4a4b4e,1,'b');for(let i=0;i<(mobile?0:52);i++)box(.32+i*.062,.36+i*.062,.004,.012,-.52,-.3,0x6c6e70,1,'b')
 matAt(k,1.92,1.7,.5,1.7,0x77718a)
 // 内装。縦張りの木壁、黒い天井、灰色の床。
 const h=4.75,room=[[-7.4,.3],[-.04,.3],[-.04,.1],[5.76,.1],[5.76,2.2],[3.95,2.2],[3.95,15.1],[-7.4,15.1]]
 shell(k,room,h,{},{wall:wood,wallKind:13,floor:0x8f8c87,floorKind:15,ceiling:0x212224,skirt:0x2b2624})
 quad([-.04,top,.1],[5.76,top,.1],[5.76,h,.1],[-.04,h,.1],wood,13)
 for(let i=0;i<5;i++){const d=2.4+i*2.7;box(-7.1,3.7,4.36,4.4,d-.03,d+.03,0x17181a,0,'t');for(let j=0;j<8;j++){const x=-6.6+j*1.42+(i%2)*.5;tube([x,4.36,d],[x,4.22,d],.012,0x17181a,0,5);tube([x,4.22,d],[x+.04,4.07,d-.05],.045,0x1a1b1d,0,7);ball(x+.045,4.06,d-.055,.036,0xfff0cf,4,.02,6)}}
 // 47枚を数えて吊る
 let count=0
 for(let j=0;j<6&&count<47;j++)for(let i=0;i<8&&count<47;i++,count++){
  const x=-6.7+i*1.33+(j%2)*.42,d=2.9+j*2.02+.25*((i*5+j)%3),y=2.98+.17*((i*3+j*2)%4),a=((i*7+j*5)%5-2)*.24,s=.86
  within(x,d,a,()=>{const t='cloth'+((i*5+j*7)%12),W=s*.42,H=1.02;quad([-W,y,.03],[W,y,.03],[W,y+H,0],[-W,y+H,0],0xffffff,2,t);tube([-W-.03,y+H,0],[W+.03,y+H,0],.009,0x2b2523,0,5);tube([-W-.02,y,.03],[W+.02,y,.03],.008,0x2b2523,0,5);for(const q of [-W,W])tube([q,y+H,0],[q,4.36,0],.003,0xcfcac0,0,4)})
 }
 // 左壁の会計。木の台、上に3連の画面。
 within(-5.75,3,PI/2,()=>{box(0,6,.03,.1,.05,.68,0x26211d,0,'b');box(0,6,.1,.9,.02,.7,0xc99a5c,13,'tb');box(-.03,6.03,.9,.95,-.02,.73,0xd2a566,8);for(let i=0;i<5;i++)register(k,.75+i*1.12,.05,0,'price')})
 within(-7.37,3.5,PI/2,()=>{for(let i=0;i<3;i++){box(i*1.27,i*1.27+1.25,2.12,2.84,-.07,0,0x141517,8);quad([i*1.27+.015,2.135,-.073],[i*1.27+1.235,2.135,-.073],[i*1.27+1.235,2.825,-.073],[i*1.27+.015,2.825,-.073],0xffffff,5,'lake')}})
 // からあげクンの保温ケース
 within(-5.72,9.35,PI/2,()=>{box(0,1.3,.03,.9,.02,.7,0x23211f,8,'t');box(0,1.3,.9,1.72,.03,.68,0x1c1b1b,8,'f');for(const y of [.95,1.33]){quad([.06,y,.6],[1.24,y,.6],[1.24,y+.33,.6],[.06,y+.33,.6],0x6a4326,0);box(.05,1.25,y+.31,y+.325,.1,.5,0xffc977,4,'t');box(.04,1.26,y-.03,y,.06,.62,0x4b4744,1,'b');for(let i=0;i<9;i++)pack(.12+i*.132,y,.16+(i%2)*.04,.115,.15,.09,'kara',0xe9a53f);pane(.05,1.25,y,y+.32,.04);card(.65,y-.034,.026,.46,.05,'pull',2)};['tagA','tagB','tagC'].forEach((t,i)=>card(.23+.42*i,1.66,.026,.4,.04,t,2))})
 // 中央の冷凍ケース3台。木目の腰、前へ傾くガラス、上棚にパン。
 const ices=['ice1','ice2','ice3','ice4']
 for(let u=0;u<3;u++)within(-3.85+u*1.82,6.65,0,()=>{
  const W=1.76,D=.94;box(0,W,.03,.1,.05,D-.05,0x211d1a,0,'b');box(0,W,.1,.76,.02,D,0xc8985a,13,'tb');box(-.01,W+.01,.76,.86,-.02,.06,0xc5c8c9,1);box(-.01,W+.01,.76,.86,D-.05,D+.01,0xc5c8c9,1);for(const x of [0,W])box(x-.02,x+.02,.76,.88,0,D,0xc5c8c9,1)
  quad([.03,.62,.05],[W-.03,.62,.05],[W-.03,.62,D-.05],[.03,.62,D-.05],0xe9f0f2,12);for(let i=0;i<4;i++)flat(.06+i*.42,.44+i*.42,.1,D-.12,.62,ices[(i+u)%4])
  for(let i=0;i<=2;i++){const x=.03+(W-.06)*i/2;tube([x,.86,.04],[x,1.3,.5],.012,0xb9bcbd,1,5);tube([x,.86,D-.03],[x,1.3,D-.12],.012,0xb9bcbd,1,5)}
  quad([.02,.87,.04],[W-.02,.87,.04],[W-.02,1.29,.49],[.02,1.29,.49],0xe4efec,10);for(const x of [.02,W-.02])quad([x,.87,.04],[x,.87,D-.04],[x,1.29,D-.12],[x,1.29,.49],0xe4efec,10)
  box(-.01,W+.01,1.29,1.35,.44,D-.06,0xcf9f5d,13);run(.06,W-.06,.165,(x,i,q)=>q||pouch(x,1.35,.56,.145,.12,['bread1','bread3','bread2'][(i+u)%3]));for(const x of [.0,W])box(x-.022,x+.022,.03,2.95,D-.04,D,0x9da0a1,1)
 })
 // 手前の棚（飲料とパン）と、奥の日用品の棚
 const oak={tone:0xb98949,rail:0xd9b27a}
 within(-3.62,3.9,0,()=>gondola(4.6,.92,{...oak,h:1.12,levels:3,front:(i,l,r,y,d)=>i<2?g.bread(l,r,y,d):g.line('grey')(l,r,y,d),back:(i,l,r,y,d)=>g.bread(l,r,y,d)}))
 within(-3.62,3.9,0,()=>{box(0,4.6,1.12,1.15,.02,.9,0xc4914f,13);run(.08,2.1,.085,(x,i,q)=>{for(let j=0;j<(mobile?2:4);j++)q||k.bottle(x,1.15,.12+j*.19,.24,.034,0xf0f0ee,0xe4e6ea,'grey')});run(2.25,4.5,.17,(x,i,q)=>{for(let j=0;j<3;j++)q||pouch(x,1.15,.14+j*.27,.15,.12,['bread1','bread2','bread3'][(i+j)%3])})})
 within(-4.55,11.2,0,()=>gondola(5.6,.8,{h:1.72,levels:5,front:(i,l,r,y,d,s)=>g.sacks(...[['bagC','bagE'],['bagC','bagD'],['bagB','bagD'],['bagA','bagC'],['bagA','bagE']][i])(l,r,y,d),back:(i,l,r,y,d)=>g.sacks('bagE','bagB')(l,r,y,d)}))
 // 右壁の開放冷蔵ケース。木の框と幕板、上部に照明。
 within(3.18,13.4,-PI/2,()=>{
  openCase(10.3,{h:2.1,levels:6,bays:8,body:0xb98a4e,goods:(i,l,r,y,d,s)=>s<2?(i<2?g.trays:i<4?g.pots(0xefe6cf,0xf5f3ec):g.bread)(l,r,y,d):s<4?(i<3?run(l,r,.13,(x,j,q)=>q||pouch(x,y,d+.03,.118,.1,'wrap')):g.rice(l,r,y,d)):s<6?g.trays(l,r,y,d):g.line([['water','koi'],['ocha','water'],['koi','red'],['koi','red'],['mugi','ocha'],['mugi','ocha']][i][s%2])(l,r,y,d)})
  box(-.03,10.33,2.1,2.62,-.02,.74,0xc99a5c,13,'k');for(const x of [0,5.15,10.3])box(x-.04,x+.04,.03,2.1,-.03,.7,0xc08f50,13)
  for(const y of [1.08,.74])card(5.35,y,.04,.12,.13,'warm',2)})
 // 入口を入った正面の接客画面、買い物かご、窓際の傘
 within(.82,3.25,0,()=>{box(-.42,.42,.03,.08,-.2,.2,0x2a2624);for(const x of [-.4,.4])box(x-.02,x+.02,.08,2.1,-.02,.02,0x8f9293,1);box(-.35,.35,.6,1.9,-.03,.03,0x141517,8);card(0,.63,-.034,.64,1.24,'avatar',5);box(-.4,.4,2.06,2.1,-.02,.02,0x8f9293,1);shadow(0,0,.5,.3)})
 basketStack(k,1.32,2.2,0x2270c4);basketStack(k,2.98,2.2,0x2270c4)
 umbrellas(k,4.5,.42,0,10);umbrellas(k,5.3,.42,0,8)
 // 店先の仕切り柱。青い帯と「入口」の札。
 const chrome={tone:0xb9bcbd,kind:1,y:0},blue=0x1f5fd0
 belt([[-1.2,-1.5],[.12,-1.5],[-1.2,-2.7],[.12,-2.7]],chrome);for(const d of [-1.5,-2.7])strap([-1.2,d],[.12,d],blue,.9);strap([-1.2,-2.7],[-1.2,-1.5],blue,.9)
 belt([[3.9,-1.25],[4.55,-1.0],[5.2,-1.0]],chrome);strap([3.9,-1.25],[4.55,-1.0],blue,.9);strap([4.55,-1.0],[5.2,-1.0],blue,.9)
 box(3.75,4.05,.94,1.38,-1.27,-1.25,0x2a2b2e);card(3.9,.955,-1.275,.28,.41,'enter',2)
}
