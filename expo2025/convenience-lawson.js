// ローソン 大阪・関西万博店（東ゲート側A棟）。公式VR East-063、2025年の店頭・店内写真、開店資料を照合。
// 原点は連続サッシの左端。方立・扉・庇・換気口・目地は公式VR East-063の逆算（残差0.3度）、
// 売場の什器の並びは乃村工藝社の施工写真と店内写真から求めた推定（前後±1〜2m）。カフェは convenience-cafe.js。
import {cafe,cafePrint} from './convenience-cafe.js?v=8be742016a'
import {fill,words,shape,dot,curve,latin,shelfGoods,shell,register,matAt,umbrellas,basketStack} from './convenience-kit.js?v=0dacb4685f'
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
// 天井の47枚の染め物。乃村工藝社の施工写真で見える36柄を、配色と形で描き起こす。残り11枚は柄を確認できず、見えた柄を再掲する。
// どの柄がどの都道府県かは確認できていない。
const grid=(c,w,h,m,n,f)=>{for(let j=0;j<n;j++)for(let i=0;i<m;i++)f(w*(i+.5)/m,h*(j+.5)/n,i,j)}
const ground=(c,w,h,a)=>fill(c,0,0,w,h,a)
const cloth=[
 (c,w,h)=>{ground(c,w,h,'#ece6d9');const b='#2f5fb0';shape(c,[[w*.42,h*.16],[w*.62,h*.12],[w*.74,h*.3],[w*.7,h*.5],[w*.55,h*.62],[w*.42,h*.58],[w*.45,h*.36]],b);for(const [x,y,a,e] of [[.3,.72,.09,.04],[.22,.84,.07,.03],[.48,.72,.05,.07],[.6,.76,.03,.05],[.85,.08,.09,.02],[.12,.2,.03,.02],[.2,.3,.05,.015],[.88,.3,.02,.03],[.14,.44,.02,.02],[.78,.62,.02,.02]])dot(c,w*x,h*y,w*a,h*e,b,-.6)},
 (c,w,h)=>{ground(c,w,h,'#523543');for(const [x,t] of [[.17,0],[.39,1],[.61,0],[.83,1]]){const y=t?.62:.42;dot(c,w*x,h*y,w*.085,h*.24,t?'#f0dfa9':'#8a2130');fill(c,w*(x-.028),t?h*.16:h*.62,w*.056,h*.24,t?'#f0dfa9':'#8a2130');if(!t)fill(c,w*(x-.028),h*.68,w*.056,h*.18,'#f0dfa9')}},
 (c,w,h)=>{ground(c,w,h,'#1f5c72');shape(c,[[w*.44,h*.02],[w*.5,h*.14],[w*.55,0],[w*.58,h*.02],[w*.53,h*.2],[w*.53,h*.52],[w*.75,h*.98],[w*.6,h*.98],[w*.48,h*.6],[w*.36,h*.98],[w*.2,h*.98],[w*.44,h*.5]],'#e2462e');for(const y of [.23,.45])shape(c,[[w*.28,h*y],[w*.7,h*(y-.02)],[w*.72,h*(y+.06)],[w*.26,h*(y+.07)]],'#f1ece0')},
 (c,w,h)=>{ground(c,w,h,'#f0e7da');fill(c,0,0,w,h*.16,'#1c2a49');shape(c,[[0,h*.22],[w*.5,h*.08],[w,h*.22],[w,h*.3],[0,h*.3]],'#e2532d');for(let j=0;j<7;j++)for(let i=0;i<4;i++){c.beginPath();c.roundRect(w*(.02+.25*i-(j%2)*.1),h*(.27+.105*j),w*.22,h*.085,8);c.fillStyle='#df4c2a';c.fill()}for(const [x,y] of [[.38,.45],[.55,.45],[.38,.55],[.55,.55]])fill(c,w*x,h*y,w*.13,h*.075,'#20303c')},
 (c,w,h)=>{ground(c,w,h,'#22305a');shape(c,[[0,h*.1],[w*.7,0],[w,h*.3],[w*.8,h*.8],[w*.2,h],[0,h*.7]],'#d8372c');for(const [x,y] of [[.3,.32],[.72,.12],[.7,.5],[.28,.78]]){dot(c,w*x,h*y,w*.2,h*.13,'#f1ede3');dot(c,w*x,h*y,w*.1,h*.07,'#1b2238')}for(let i=0;i<4;i++)curve(c,[[w*(.5+.12*i),h*.62],[w*(.46+.13*i),h*.8,w*(.55+.12*i),h*.95]],'#f1ede3',7);curve(c,[[w*.5,h*.3],[w*.42,h*.5,w*.55,h*.62]],'#e7a43a',7)},
 (c,w,h)=>{ground(c,w,h,'#e8cf8d');fill(c,0,0,w,h*.13,'#2f6fae');for(const [y,a] of [[.3,'#dcbb70'],[.5,'#d9b262'],[.72,'#d3a955']])shape(c,[[0,h*y],[w*.5,h*(y-.05)],[w,h*(y+.06)],[w,h*(y+.13)],[w*.4,h*(y+.05)],[0,h*(y+.1)]],a)},
 (c,w,h)=>{ground(c,w,h,'#4e7a3a');grid(c,w,h,4,6,(x,y,i,j)=>dot(c,x,y,w*.115,h*.078,(i+j)%3?'#e6a93a':'#d98a2c'))},
 (c,w,h)=>{ground(c,w,h,'#f0ddab');for(let j=-1;j<6;j++)for(let i=-1;i<4;i++){const x=w*(.34*i+(j%2)*.17),y=h*(.19*j);curve(c,[[x,y],[x+w*.16,y-h*.09,x+w*.34,y+h*.03]],'#1f4b70',6);curve(c,[[x,y],[x+w*.12,y+h*.13,x+w*.34,y+h*.03]],'#1f4b70',6);shape(c,[[x+w*.3,y+h*.03],[x+w*.38,y-h*.06],[x+w*.46,y+h*.03],[x+w*.38,y+h*.1]],'#1f4b70')}},
 (c,w,h)=>{ground(c,w,h,'#c5722c');const b='#2a4f9d';shape(c,[[w*.5,h*.1],[w*.55,h*.12],[w*.52,h*.3],[w*.47,h*.28]],b);for(let i=0;i<4;i++)shape(c,[[w*.3,h*(.36+.12*i)],[w*.5,h*(.3+.12*i)],[w*.74,h*(.4+.12*i)],[w*.72,h*(.46+.12*i)],[w*.5,h*(.37+.12*i)],[w*.31,h*(.42+.12*i)]],b);dot(c,w*.48,h*.86,w*.11,h*.08,b);dot(c,w*.48,h*.85,w*.045,h*.045,'#c5722c')},
 (c,w,h)=>{ground(c,w,h,'#242b3c');grid(c,w,h,5,7,(x,y,i,j)=>{dot(c,x,y,w*.085,h*.058,'#e3b272');if((i*3+j)%4===0)dot(c,x+4,y+3,w*.05,h*.03,'#9a5a33')});for(let i=0;i<60;i++)dot(c,w*((i*.377)%1),h*((i*.219)%1),1.6,1.6,i%3?'#3f8b46':'#efe8d8')},
 (c,w,h)=>{ground(c,w,h,'#85808f');grid(c,w*.84,h*.8,4,3,(x,y,i,j)=>{x+=w*.08;y+=h*.12;dot(c,x,y,w*.1,h*.12,'#f3f1ea');dot(c,x,y,w*.055,h*.078,['#8d2a3b','#d99b2e','#5f8f45','#8d2a3b'][(i+j*3)%4])})},
 (c,w,h)=>{ground(c,w,h,'#efebe0');shape(c,[[0,h*.3],[w*.6,h*.12],[w,h*.05],[w,h*.2],[w*.3,h*.5]],'#db3a28');shape(c,[[w*.45,h*.12],[w*.8,h*.22],[w*.6,h*.55],[w*.35,h*.85],[w*.08,h*.8],[w*.3,h*.45]],'#1e2742');shape(c,[[w*.5,h*.9],[w*.9,h*.5],[w,h*.55],[w*.7,h]],'#db3a28')},
 (c,w,h)=>{ground(c,w,h,'#6f6560');for(let i=0;i<46;i++){const x=w*((i*.377)%1),y=h*((i*.219)%1);curve(c,[[x,y+16],[x+7,y+4,x+3,y-6],[x+14,y-12,x+12,y+2]],i%3?'#5fae4a':'#3f8a3a',2.6)}},
 (c,w,h)=>{ground(c,w,h,'#d5b48c');fill(c,0,h*.84,w,h*.16,'#2f78bf');shape(c,[[w*.34,h*.08],[w*.66,h*.12],[w*.56,h*.48],[w*.78,h*.94],[w*.26,h*.9],[w*.46,h*.46]],'#dc3f28');for(let i=0;i<7;i++){curve(c,[[w*(.33+.03*i),h*(.2+.1*i)],[w*(.58+.02*i),h*(.1+.12*i)]],'#a5281d',2.4);curve(c,[[w*(.36+.01*i),h*(.1+.1*i)],[w*(.62+.02*i),h*(.24+.11*i)]],'#a5281d',2.4)}},
 (c,w,h)=>{ground(c,w,h,'#37323c');const o='#d08a2b';dot(c,w*.55,h*.2,w*.14,h*.12,o);dot(c,w*.22,h*.38,w*.08,h*.1,o);c.beginPath();c.roundRect(w*.3,h*.34,w*.56,h*.32,22);c.fillStyle=o;c.fill();c.beginPath();c.roundRect(w*.2,h*.7,w*.74,h*.18,20);c.fill()},
 (c,w,h)=>{ground(c,w,h,'#f0ece2');shape(c,[[0,h*.55],[w*.4,h*.7],[w*.6,h*.85],[w,h*.75],[w,h],[0,h]],'#4a9342');dot(c,w*.32,h*.42,w*.19,h*.17,'#23262b');dot(c,w*.6,h*.55,w*.09,h*.06,'#23262b');dot(c,w*.12,h*.06,w*.16,h*.09,'#23262b')},
 (c,w,h)=>{ground(c,w,h,'#5aa9d4');for(let i=0;i<9;i++)curve(c,[[w*(-.1+.12*i),h*(1-.05*i)],[w*(.1+.12*i),h*(.5-.02*i),w*(.2+.12*i),h*(.05+.03*i)]],i%2?'#d9432c':'#c33726',15)},
 (c,w,h)=>{ground(c,w,h,'#f0ead9');for(let j=0;j<7;j++)for(let i=0;i<5;i++){const x=w*(.1+.2*i+(j%2)*.1),y=h*(.08+.15*j);c.beginPath();c.moveTo(x-w*.1,y);c.quadraticCurveTo(x,y-h*.1,x+w*.1,y);c.lineTo(x,y+h*.09);c.closePath();c.fillStyle=(i+j)%3?'#d9a22b':'#4d3a2c';c.fill()}},
 (c,w,h)=>{ground(c,w,h,'#3f9a63');for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(const r of [.13,.09,.05]){c.beginPath();c.ellipse(w*(.13+.25*i),h*(.18+.32*j),w*r,h*r*1.1,0,0,PI*2);c.strokeStyle='#1f6b45';c.lineWidth=3;c.stroke()}},
 (c,w,h)=>{ground(c,w,h,'#20283f');for(let j=0;j<4;j++)for(let i=0;i<5;i++)shape(c,j%2?[[w*(.04+.2*i),h*(.1+.23*j)],[w*(.18+.2*i),h*(.1+.23*j)],[w*(.11+.2*i),h*(.31+.23*j)]]:[[w*(.11+.2*i),h*(.08+.23*j)],[w*(.18+.2*i),h*(.29+.23*j)],[w*(.04+.2*i),h*(.29+.23*j)]],'#efe9da')},
 (c,w,h)=>{ground(c,w,h,'#2a57a4');for(let i=0;i<16;i++)curve(c,[[w*((i*.31)%1),h*((i*.17)%1)],[w*((i*.31)%1)+14,h*((i*.17)%1)-9,w*((i*.31)%1)+20,h*((i*.17)%1)+10]],'#d9a54c',9)},
 (c,w,h)=>{ground(c,w,h,'#2b56a2');shape(c,[[w*.4,h*.4],[w*.6,h*.4],[w*.86,h*.9],[w*.14,h*.9]],'#17191e');for(let i=0;i<9;i++)curve(c,[[w*(.42+.02*i),h*.4],[w*(.2+.07*i),h*.9]],'#e0532f',2.6)},
 (c,w,h)=>{ground(c,w,h,'#f2efe4');for(let i=0;i<4;i++)fill(c,w*(.04+.26*i),0,w*.13,h,'#4b9a50')},
 (c,w,h)=>{ground(c,w,h,'#f3ece2');for(let i=0;i<22;i++){const x=w*((i*.29)%1),y=h*((i*.41)%1);curve(c,[[x,y],[x+5,y+24]],'#6c9a55',2);dot(c,x,y,w*.09,h*.075,['#d63a4d','#e88b98','#c42138'][i%3])}},
 (c,w,h)=>{ground(c,w,h,'#d8402b');for(let i=0;i<7;i++)curve(c,[[w*(.18+.08*i),h*.75],[w*(.1+.1*i),h*.3,w*(.26+.09*i),h*.3],[w*(.36+.08*i),h*.45,w*(.24+.09*i),h*.78]],'#f3eee4',4.5);fill(c,0,0,w,h*.14,'#222a3c')},
 (c,w,h)=>{ground(c,w,h,'#24293a');fill(c,0,h*.78,w,h*.22,'#d8402b');dot(c,w*.55,h*.45,w*.13,h*.13,'#d8402b');for(const [x,y] of [[.3,.32],[.78,.3],[.34,.62],[.76,.62],[.55,.24]])dot(c,w*x,h*y,w*.07,h*.06,'#d8402b');curve(c,[[w*.2,h*.12],[w*.12,h*.3,w*.26,h*.38]],'#e2b13c',7)},
 (c,w,h)=>{ground(c,w,h,'#2e7a3f');for(const [x,y] of [[.3,.24],[.72,.24],[.3,.62],[.72,.62]]){dot(c,w*x,h*y,w*.15,h*.12,'#e2ac2f');fill(c,w*(x-.17),h*(y+.1),w*.34,h*.06,'#e2ac2f');dot(c,w*x,h*y,w*.05,h*.045,'#23262b')}},
 (c,w,h)=>{ground(c,w,h,'#4a6fa8');for(let i=0;i<9;i++)dot(c,w*(.1+.1*i),h*(.75+.12*((i*3)%2)),w*.09,h*.09,'#b8854a');for(let i=0;i<8;i++)curve(c,[[w*(.1+.11*i),h*.1],[w*(.05+.12*i),h*.4,w*(.14+.1*i),h*.7]],'#c79a62',2.4)},
 (c,w,h)=>{ground(c,w,h,'#c93b32');for(const [x,y] of [[.25,.24],[.76,.3],[.3,.68],[.8,.74]]){dot(c,w*x,h*y,w*.22,h*.17,'#d8402b');dot(c,w*(x-.06),h*(y-.05),w*.06,h*.04,'#ee8d78');curve(c,[[w*x,h*(y-.15)],[w*(x+.05),h*(y-.23)]],'#23301f',4);dot(c,w*(x+.13),h*(y-.2),w*.09,h*.035,'#3f7f3a')}},
 (c,w,h)=>{ground(c,w,h,'#262a3a');for(const x of [.3,.7])for(let j=0;j<3;j++)curve(c,[[w*(x-.16),h*(.14+.2*j)],[w*x,h*(.02+.2*j),w*(x+.14),h*(.16+.2*j)],[w*x,h*(.28+.2*j),w*(x-.1),h*(.2+.2*j)]],'#d7d3c8',2.6);for(const [x,a] of [[.18,'#c43b36'],[.5,'#e8e2d2'],[.82,'#3f6fb6']]){c.beginPath();c.arc(w*x,h*.8,w*.13,0,PI);c.fillStyle=a;c.fill()}},
 (c,w,h)=>{ground(c,w,h,'#f2efe4');for(let i=0;i<13;i++)dot(c,w*((i*.37)%1),h*((i*.23)%1),w*.14,h*.055,i%3?'#3f8a42':'#68a851',(i*1.3)%3)},
 (c,w,h)=>{ground(c,w,h,'#2f8a4d');dot(c,w*.62,h*.25,w*.48,h*.36,'#e58f97');curve(c,[[w*.1,h*.7],[w*.5,h*.62,w*.9,h*.78]],'#dff0dc',6);curve(c,[[w*.05,h*.86],[w*.5,h*.78,w*.95,h*.92]],'#1f6b39',12)},
 (c,w,h)=>{ground(c,w,h,'#a4552f');for(let i=0;i<13;i++)curve(c,[[w*((i*.19)%1),h*((i*.31)%1)],[w*((i*.47)%1),h*((i*.61)%1),w*((i*.73)%1),h*((i*.13)%1)]],'#efe4d2',3.4)},
 (c,w,h)=>{ground(c,w,h,'#3f8a42');for(let i=0;i<17;i++){dot(c,w*(.2+.6*((i*.37)%1)),h*(.18+.62*((i*.23)%1)),w*.12,h*.085,'#ead9a6');dot(c,w*(.2+.6*((i*.37)%1)),h*(.18+.62*((i*.23)%1)),w*.09,h*.062,'#f3e8c2')}},
 (c,w,h)=>{ground(c,w,h,'#b9332f');for(let j=0;j<6;j++)for(let i=0;i<4;i++)dot(c,w*(.12+.25*i),h*(.09+.165*j),w*.1,h*.065,(i+j)%2?'#e5b13f':'#2f6f3c')},
 (c,w,h)=>{ground(c,w,h,'#efe9dc');for(let i=0;i<9;i++)shape(c,[[0,h*(.02+.12*i)],[w*.6,h*(-.04+.12*i)],[w,h*(.05+.12*i)],[w*.5,h*(.05+.12*i)]],i%3===1?'#4f84b8':'#22304e')}
]
export const side=2560
export function print(cell){
 cafePrint(cell)
 cell('badge',300,320,badge);cell('happyR',300,290,(c,w,h)=>happy(c,w,h,false));cell('happyL',300,290,(c,w,h)=>happy(c,w,h,true))
 cell('hours',240,48,(c,w,h)=>{c.clearRect(0,0,w,h);words(c,'9:00-21:00',w/2,h*.8,h*.8,'#fff',{align:'center',weight:600,face:latin})})
 cell('enter',180,240,(c,w,h)=>{fill(c,0,0,w,h,'#f8f8f6');words(c,'入口',w/2,h*.45,h*.2,ink,{align:'center',weight:600});words(c,'ENTRANCE',w/2,h*.64,h*.105,ink,{align:'center',weight:600,face:latin,max:w*.84})})
 cloth.forEach((draw,i)=>cell('cloth'+i,122,160,draw))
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
export function leaf(k,index,s,l,r,d){
 if(index===1)k.box(l,r,.9,.94,d-.02,d,0x2a2b2e,0,'k')
 if(index!==1){k.film(s<0?l+.02:l-.01,s<0?r+.01:r-.02,1.5,1.98,d-.004,s<0?'etchL':'etchR');for(let i=0;i<5;i++)k.film(l+.07+i*(r-l-.14)/4-.012,l+.07+i*(r-l-.14)/4+.012,1.06,1.084,d-.004,'mark')}
 if(index===2)s<0?k.film(l+.1,l+.54,.54,1.1,d-.006,'drinks'):k.film(l+.1,l+.62,.32,1.02,d-.006,'happyR')
 if(index===3&&s<0)k.film(l+.06,l+.6,.34,1.02,d-.006,'happyL')
}

// ---- 棟の外側 ---------------------------------------------------------------
// 高さ: 基礎.28 / サッシ上端3.05 / 水切り3.36 / 上部見切り5.36 / 笠木7.13。縦目地は2.4〜2.5m間隔。
const iron=0x1f2023,board=0xe9d3bb,crown=0xb9ada0
function skin(k,l,r,low,joints,vent){
 const {box,quad}=k,mobile=k.mobile
 const line=[l,...joints.filter(x=>x>l+.1&&x<r-.1),r]
 for(let i=1;i<line.length;i++){
  const a=line[i-1],e=line[i],b=low((a+e)/2)
  quad([a,b<1?.02:b,-.01],[e,b<1?.02:b,-.01],[e,5.36,-.01],[a,5.36,-.01],0x2d2620)
  const holes=vent&&vent[0]<e&&vent[1]>a
  if(!holes)box(a+.013,e-.013,b+.01,5.345,-.036,-.008,board,20,'k')
  else{
   const [p,q,y,h]=vent;box(a+.013,e-.013,b+.01,y,-.036,-.008,board,20,'k');box(a+.013,e-.013,h,5.345,-.036,-.008,board,20,'k')
   if(p>a+.03)box(a+.013,p,y,h,-.036,-.008,board,20,'ktb');if(q<e-.03)box(q,e-.013,y,h,-.036,-.008,board,20,'ktb')
   quad([p,y,-.012],[q,y,-.012],[q,h,-.012],[p,h,-.012],0x0c0d0f);for(let z=y+.03;z<h-.02;z+=mobile?.12:.06)quad([p,z,-.04],[q,z,-.04],[q,z+.035,-.016],[p,z+.035,-.016],0x232427,1)
   for(const x of [p,q])box(x-.02,x+.02,y-.02,h+.02,-.046,-.008,iron,1,'k');for(const z of [y,h])box(p,q,z-.02,z+.02,-.046,-.008,iron,1,'k')
  }
 }
 // 上部の見切りは木壁より少し前へ出る。上端は濃色の笠木。
 box(l-.02,r+.02,5.36,5.4,-.1,0,0x3a332c,0,'k');box(l-.05,r+.05,5.4,7.1,-.085,-.0,crown,19,'kb');box(l-.075,r+.075,7.1,7.165,-.115,.27,0x3b3936,1)
}
function hood(k,l,r){
 // 薄い鋼板の庇。先端の折返し、裏の補強、壁の受け金物。
 const {box}=k
 box(l,r,3.185,3.205,-1.45,.0,0x1b1b1f,8);box(l,r,3.165,3.245,-1.46,-1.44,0x202024,1);for(const x of [l,r])box(x-.01,x+.01,3.165,3.245,-1.45,0,0x202024,1)
 for(let i=1;i<4;i++)box(l+(r-l)*i/4-.02,l+(r-l)*i/4+.02,3.205,3.235,-1.42,-.02,0x202024,1,'b')
 for(const x of [l+.05,r-.05])box(x-.045,x+.045,3.1,3.35,-.09,0,0x1b1b1f,1,'k')
}
function shellOutside(k){
 const {box,quad,within,sash,autoDoor,film,card,tube,post,mobile}=k,b=.03,head=2.33,top=3.05,opt={tone:iron,w:.072}
 // 正面。左の3枚がローソン、細い3枚、右の5枚がカフェ。
 sash([.05,1.02,2.74,3.54],b,head,[],{...opt,skip:i=>i===1});sash([3.54,4.17,4.81,5.45],b,head,[],opt);sash([5.45,6.35,8.0,8.84,9.32,9.74],b,head,[],{...opt,skip:i=>i===1})
 sash([.05,1.21,2.38,3.54,4.17,4.81,5.45,6.58,7.71,8.84,9.32,9.74],head,top,[],opt)
 box(-.02,9.8,top-.02,3.1,-.075,.06,iron,1);box(-.02,9.8,head-.05,head+.05,-.052,.09,iron,1)
 autoDoor(1.88,1.72,2.27,1,{tone:iron,jamb:.07});autoDoor(7.175,1.65,2.27,2,{tone:iron,jamb:.07})
 // 右側面。連窓16枚と、奥の扉。
 within(9.76,0,PI/2,()=>{
  const xs=[.02,.68,1.28,2.08,2.87,3.67,4.48,5.29,6.09,6.88,7.67,8.47,9.28,10.23,11.09,12.745,13.38]
  sash(xs,b,head,[],{...opt,skip:i=>i===14});sash([...xs.slice(0,15),11.92,12.745,13.38],head,top,[],opt)
  box(-.06,13.42,top-.02,3.1,-.075,.06,iron,1);box(-.06,13.42,head-.05,head+.05,-.052,.09,iron,1)
  autoDoor(11.918,1.65,2.27,3,{tone:iron,jamb:.07})
  // 羽目板。連窓の上は短い板の帯と水切り、その上が大きな木壁。
  box(-.03,13.42,3.1,3.35,-.045,0,0xc4a583,19,'k');box(-.07,13.44,3.35,3.4,-.1,0,0x2e2a27,1,'k')
  skin(k,-.03,18.0,x=>x<13.4?3.4:.28,[1.21,3.59,5.97,8.33,10.74,13.4,15.5],[13.6,15.46,3.62,4.24])
  box(13.42,18.0,0,.28,-.05,0,0xb4b1aa,0,'k');box(13.4,13.47,.0,3.4,-.05,0,iron,1,'k')
  hood(k,10.4,13.1)
  // 監視カメラ
  box(9.0,9.1,3.66,3.76,-.05,0,0xd9d9d6,8,'k');tube([9.05,3.7,-.05],[9.05,3.66,-.16],.018,0xd9d9d6,1,6);tube([8.94,3.62,-.2],[9.2,3.7,-.14],.045,0xdededb,8,8)
  // 窓の掲示。位置は公式VRから逆算。
  film(.19,.68,.18,.99,-.02,'poster');film(.92,1.26,.44,1.79,-.02,'glass');quad([.86,.04,-.02],[1.27,.04,-.02],[1.27,.44,-.02],[.86,.44,-.02],0xf0f0ec,8);quad([.92,.05,-.024],[1.22,.05,-.024],[1.22,.37,-.024],[.92,.37,-.024],0x26272a,8)
  ;[[1.43,2.05,.1,.88],[2.18,2.82,.38,1.08],[3.0,3.62,.12,.86],[6.36,6.86,.3,1.04],[7.02,7.62,.14,.8],[7.82,8.42,.38,1.04]].forEach(([l,r,y,h],i)=>film(l,r,y,h,-.02,i%3===1?'happyR':i%3?'happyL':'happyR'))
  ;[['beer',3.71],['highball',4.52],['food',5.33],['soft1',8.51],['soft2',9.32]].forEach(([n,x])=>film(x,x+(n==='soft2'?.87:.73),1.79,2.05,-.02,n))
  // 腰の乳白の膜
  for(const [l,r] of [[3.71,4.44],[4.52,5.25],[5.33,6.05],[8.51,9.24],[9.32,10.19],[10.27,11.05]])quad([l,.1,.006],[r,.1,.006],[r,.98,.006],[l,.98,.006],0xe9eceb,16)
  // 巻き上げた日よけと、窓の内側を通る青い帯
  for(const [l,r] of [[1.32,3.6],[3.72,6.0],[6.12,8.4],[8.5,11.0]])tube([l,2.94,.13],[r,2.94,.13],.04,0xf1f1ec,0,8)
  stripe(k,.2,11.0,.38)
 })
 box(9.69,9.815,.03,3.1,-.055,.07,iron,1)
 // 正面の木壁。左は基礎から、窓の上は水切りから。
 box(-.02,9.79,3.1,3.35,-.045,0,0xc4a583,19,'k');box(-.02,9.86,3.35,3.4,-.1,0,0x2e2a27,1,'k')
 skin(k,-7.64,9.79,x=>x<0?.28:3.4,[-5.24,-2.74,-.03,2.5,5.02,7.41],[-2.1,-.06,3.64,3.97])
 box(-7.69,-.02,0,.28,-.05,0,0xb4b1aa,0,'k');box(-.06,.02,0,3.4,-.05,0,iron,1,'k')
 hood(k,.4,3.15);hood(k,5.75,8.45)
 // 左の側面。写真は角の手前まで。奥は同じ目地で続けた推定。
 within(-7.64,18,-PI/2,()=>{skin(k,0,18.03,()=>.28,[2.5,5,7.5,10,12.5,15.4]);box(0,18.06,0,.28,-.05,0,0xb4b1aa,0,'k')})
 // 壁の銘板と小さな機器箱
 box(-5.8,-5.52,1.08,1.88,-.06,-.03,0x2f2b28,8,'k');box(-4.92,-4.82,.8,1.0,-.08,-.03,0xe8e8e4,8,'k')
 stripe(k,.2,9.4,.38)
 // 硝子の青い絵と看板
 film(2.83,3.45,1.44,2.08,-.02,'badge');film(2.89,3.39,1.24,1.34,-.02,'hours');film(2.78,3.5,.4,1.12,-.02,'happyR');film(.13,.93,.24,.99,-.02,'happyL');film(.52,.8,1.1,1.45,-.02,'note');film(.18,.42,1.3,1.45,-.02,'note')
 film(3.62,4.08,.2,1.62,-.016,'roll');film(4.24,4.74,.18,2.2,-.02,'menuList');film(4.88,5.36,.98,1.46,-.02,'guide');film(5.5,5.72,1.12,1.36,-.02,'pay')
 film(8.05,8.78,1.4,2.02,-.02,'cafeBadge');film(8.05,8.76,.19,1.11,-.02,'softPoster');film(8.9,9.27,1.34,1.98,-.02,'whisky')
 // 足元。集水溝、マット、敷居。
 box(-.05,9.8,0,.03,-.06,.12,0x4a4b4e,1,'b');for(let i=0;i<(mobile?0:46);i++)box(-1.3+i*.062,-1.26+i*.062,.004,.012,-.5,-.3,0x6c6e70,1,'b')
 quad([6.15,.012,-1.5],[8.2,.012,-1.5],[8.2,.012,-.12],[6.15,.012,-.12],0x7c7f82,15);quad([.95,.012,-1.5],[2.85,.012,-1.5],[2.85,.012,-.12],[.95,.012,-.12],0x7c7f82,15)
 matAt(k,1.88,1.7,.5,1.9,0x77718a);matAt(k,7.175,1.62,.5,1.5,0x66686b)
}
function stripe(k,l,r,d){
 // 窓の上部で外から見える青い帯。吊り金物付き。
 k.box(l,r,2.72,2.8,d-.02,d+.02,0x3b78dc,8);k.box(l,r,2.695,2.72,d-.02,d+.02,0xeef0f0,8)
 for(let x=l+.5;x<r;x+=1.6)k.tube([x,2.8,d],[x,3.2,d],.012,0x1c1d1f,0,5)
}

// ---- 売場 -------------------------------------------------------------------
function hall(k){
 const {box,quad,card,within,openCase,gondola,tube,post,run,pouch,pack,flat,pane,ball,shadow,mobile}=k,g=shelfGoods(k,drinks,{rices:['oni','oni'],box:'pots'})
 const wood=0xd6b680,h=5.86,oak=0xceb690,far=13.15,right=4.35
 // 縮尺は接客画面（55型）の幅と、店外の公式VRで決まる左の壁。奥の壁と右の壁はカフェ側の寸法とも合う。
 const front=12.23,room=[[-7.5,.12],[5.24,.12],[5.24,1.31],[right,1.31],[right,far],[-7.5,far]]
 shell(k,room,h,{},{wall:wood,wallKind:13,floor:0xafb5c3,floorKind:15,ceiling:0x86888a,skirt:0x54402c})
 // 正面の壁の裏（会計の背面）と、窓の上の裏壁
 quad([-7.5,.03,.125],[-.06,.03,.125],[-.06,h,.125],[-7.5,h,.125],wood,13);quad([-.06,3.1,.125],[5.24,3.1,.125],[5.24,h,.125],[-.06,h,.125],0xd6b680,13);box(-.1,.0,.03,3.1,.08,.2,0x2a2a2c,1)
 beams(k,-7.5,right,far,h);box(right-.012,right,3.0,h,1.33,far,0xd3d2cc,0,'k')
 // 47枚の染め物。4枚ずつ12列を互い違いに吊り、1か所だけ空ける。列の間隔.62m、下端の高さ2.52m。
 // 施工写真で読めた位置は柄も合わせ、写真の外にある所は読めた柄を入れる。
 const hung=[[32,0,2,15],[30,5,1,4],[6,8,3,28],[33,7,10,27],[35,9,12,29],[34,31,11,26],[24,13,23,30],[14,16,18,24],[35,9,21,25],[20,15,17,22],[5,26,19,16],[-1,14,11,20]]
 hung.forEach((row,j)=>row.forEach((n,i)=>{if(n<0)return
  const x=(j%2?-5.9:-4.66)+i*2.41,d=4.23+j*.62,y=2.52,w=.31,t=.82
  const a='cloth'+n;quad([x-w,y,d],[x+w,y,d],[x+w,y+t,d],[x-w,y+t,d],0xffffff,2,a)
  for(const [z,r] of [[y+t,.011],[y,.014]])tube([x-w-.025,z,d],[x+w+.025,z,d],r,0xd8d4ca,1,5)
  if(!mobile)for(const q of [-w-.012,w+.012]){box(x+q-.0015,x+q+.0015,y-.12,3.92,d-.0015,d+.0015,0xb9b7b0,0,'tb');ball(x+q,y-.14,d,.013,0xc9c7be,1,.022,5)}
 }))
 // 天井から下がる黒い音響器
 tube([-1.84,3.02,5.2],[-1.84,3.36,5.2],.15,0x1b1b1d,8,mobile?8:14,true);tube([-1.84,3.36,5.2],[-1.84,3.92,5.2],.008,0x8f9293,1,4)
 // 会計。正面の壁を背にし、客は店の奥側に並ぶ。壁に55型の画面が3枚。
 within(-.42,1.95,PI,()=>{
  box(0,6.4,.03,.1,.06,.62,0x26211d,0,'b');box(0,6.4,.1,.9,.02,.66,oak,22,'tb');box(-.02,6.42,.9,.95,-.02,.7,0xdcc094,8)
  for(let i=0;i<5;i++)register(k,1.45+i*.9,.05,0,'price')
 })
 within(-1.5,.2,PI,()=>{for(let i=0;i<3;i++){box(i*1.24,i*1.24+1.232,1.94,2.64,0,.06,0x141517,8);quad([i*1.24+.012,1.952,-.003],[i*1.24+1.22,1.952,-.003],[i*1.24+1.22,2.628,-.003],[i*1.24+.012,2.628,-.003],0xffffff,5,'lake')}})
 // 会計の背面の戸棚
 within(-.6,.55,PI,()=>{box(0,6,.03,.86,0,.4,0xcfae78,13,'k');for(let i=1;i<7;i++)box(i*.86-.004,i*.86+.004,.08,.84,-.004,0,0x5a4024,0,'k')})
 // からあげクンの保温ケース。店内写真では左の壁際に見えないため、写真に写らない右の壁際へ置く（位置は推定）。
 within(3.75,2.61,-PI/2,()=>{box(0,1.3,.03,.9,.02,.58,0x23211f,8,'t');box(0,1.3,.9,1.72,.03,.58,0x1c1b1b,8,'f');for(const y of [.95,1.33]){quad([.06,y,.5],[1.24,y,.5],[1.24,y+.33,.5],[.06,y+.33,.5],0x6a4326,0);box(.05,1.25,y+.31,y+.325,.1,.45,0xffc977,4,'t');box(.04,1.26,y-.03,y,.06,.52,0x4b4744,1,'b');for(let i=0;i<9;i++)pack(.12+i*.132,y,.16+(i%2)*.04,.115,.15,.09,'kara',0xe9a53f);pane(.05,1.25,y,y+.32,.04);card(.65,y-.034,.026,.46,.05,'pull',2)};['tagA','tagB','tagC'].forEach((t,i)=>card(.23+.42*i,1.66,.026,.4,.04,t,2))})
 // 左壁の日用品。棚の前面は壁から.95m。
 within(-6.55,4.7,PI/2,()=>gondola(5.9,.9,{h:1.55,levels:6,tone:0x7a5c36,rail:0xd9d6cc,front:(i,l,r,y,d,s)=>g.sacks(...[['bagE','bagC'],['bagE','bagD'],['bagB','bagE'],['bagA','bagE'],['bagE','bagB'],['bagD','bagE']][(i+s)%6])(l,r,y,d)}))
 within(-7.47,11.1,PI/2,()=>{card(0,1.64,-.01,.6,.82,'notice',2)})
 // 菓子の棚。.9mの区画が6つ。両端に木の枠と金網、手前の端に紙袋。
 within(-3.51,4.46,PI/2,()=>gondola(5.4,.91,{h:1.5,levels:6,tone:0x8c6a3f,rail:0xd8d6ce,front:(i,l,r,y,d,s)=>i<2?g.sacks('bagC','bagD','bagF')(l,r,y,d):g.sacks(...[['bagB','bagF'],['bagF','bagA'],['bagA','bagC'],['bagA','bagB']][i-2])(l,r,y,d),back:(i,l,r,y,d)=>g.sacks('bagF','bagB','bagD')(l,r,y,d)}))
 const mesh=(W,t)=>{
  for(const x of [0,W])box(x-.02,x+.02,.05,t+.02,-.02,.02,oak,0);for(const y of [.06,t,.84])box(0,W,y-.015,y+.015,-.02,.02,oak,0)
  if(!mobile){for(let i=1;i<10;i++)box(i*W/10-.002,i*W/10+.002,.07,t,-.004,0,0xd8d4c8,1,'ktb');for(let i=1;i<14;i++)box(0,W,.07+i*(t-.06)/14-.002,.07+i*(t-.06)/14+.002,-.004,0,0xd8d4c8,1,'klr')}}
 within(-4.42,4.44,0,()=>{mesh(.91,1.5)
  for(const y of [.86,.3])for(let i=0;i<4;i++){box(-.03+i*.235,.2+i*.235,y,y+.37,-.09,-.03,0xb9905c,0,'k');for(const x of [.03,.13])tube([x+i*.235,y+.37,-.06],[x+i*.235,y+.45,-.06],.006,0xa67f4e,0,4);box(.02+i*.235,.13+i*.235,y+.43,y+.47,-.03,-.02,0x3f74bd,2,'k')}
 })
 within(-3.51,9.88,PI,()=>mesh(.91,1.5))
 // 中央の冷凍ケース3台。長さ1.5m、継ぎ目.15mに天井まで通る柱。
 const ices=['ice1','ice2','ice3','ice4']
 for(let u=0;u<3;u++)within(-1.22,4.2+u*1.65,PI/2,()=>peak(k,1.5,.92,(W,D)=>{for(let i=0;i<4;i++)flat(.06+i*.35,.37+i*.35,.1,D-.1,.62,ices[(i+u)%4])},(x,i,z)=>pouch(x,1.35,z,.145,.11,['bread1','bread3','bread2'][(i+u)%3])))
 for(const d of [5.775,7.425])box(-1.713,-1.647,.0,h,d-.033,d+.033,0x9a9d9e,1,'tb')
 // 2列目。斜めガラスの冷蔵台、太い柱、飲料・パンの傾斜棚
 within(1.04,5.3,PI/2,()=>{peak(k,1.5,.76,(W,D)=>{for(let i=0;i<4;i++)flat(.06+i*.35,.37+i*.35,.1,D-.1,.62,i%2?'pots':'wrap')},(x,i,z)=>pack(x,1.35,z,.12,.1,.07,'pots'))
  if(!mobile){for(const x of [.16,.6,1.04])for(let i=0;i<7;i++)box(x,x+.34,.13+i*.026,.139+i*.026,.735,.745,0x5b4224,0,'ltbr');for(let i=0;i<7;i++)box(-.004,.004,.13+i*.026,.139+i*.026,.1,.66,0x5b4224,0,'tb')}})
 box(.605,.72,.0,h,6.83,6.94,0x9a9d9e,1,'tb')
 within(1.04,6.98,PI/2,()=>rack(k,2.88,.76,g));within(.28,9.86,-PI/2,()=>rack(k,2.88,.0,g,true))
 // 接客画面。55型の縦画面、黒い枠と、手前の木の小棚。画面の下は向こうが見える。
 within(.165,4.68,0,()=>{
  for(const x of [0,.94])for(const d of [0,.33])box(x,x+.05,.03,1.82,d,d+.05,0x17181a,8)
  box(.05,.94,.53,1.78,.05,.33,0x1a1b1d,8);box(0,.99,1.775,1.82,0,.38,0x17181a,8)
  for(const y of [.055,.455])for(const [a,b,c,e] of [[.05,.94,0,.05],[.05,.94,.33,.38],[0,.05,.05,.33],[.94,.99,.05,.33]])box(a,b,y-.025,y+.025,c,e,0x17181a,8)
  box(.045,1.09,.485,.52,-.2,.04,oak,23);card(.485,.56,.046,.685,1.215,'avatar',5);shadow(.5,.19,.62,.34)
  if(!mobile)for(let i=0;i<9;i++)quad([-.002,1.0+i*.05,.3],[-.002,1.0+i*.05,.1],[-.002,1.02+i*.05,.1],[-.002,1.02+i*.05,.3],0x3a3b3e)
 })
 // 右壁の開放冷蔵ケース。木の幕板は前面でそろい、その上は白い壁。
 within(3.37,11.05,-PI/2,()=>{
  openCase(8.4,{h:1.99,deep:.92,levels:6,bays:7,body:0xd0ab76,inner:0xf5f5f1,goods:(i,l,r,y,d,s)=>s<2?(i<2?g.trays:i<4?g.pots(0xefe6cf,0xf5f3ec):g.bread)(l,r,y,d):s<5?(i<3?run(l,r,.13,(x,j,q)=>q||pouch(x,y,d+.03,.118,.1,'wrap')):g.rice(l,r,y,d)):g.trays(l,r,y,d)})
  box(-.03,8.43,1.99,3.0,-.02,.98,oak,13);for(const x of [0,2.4,4.8,8.4])box(x-.035,x+.035,.03,1.99,-.03,.9,0xd0aa72,13);box(0,8.4,.03,.3,-.01,.02,oak,13,'kb')
  for(const y of [1.08,.74])card(7.0,y,.04,.12,.13,'warm',2)})
 // 奥の壁。木の面は棚の前面でそろい、従業員口と機器置き場が引っ込む。
 for(const [l,r,b] of [[-7.5,-7.15,.03],[-7.15,-6.2,2.72],[-6.2,-5.9,.03],[-5.9,-.84,1.86],[-.84,-.79,.03],[-.79,.2,2.0],[.2,.25,.03],[.25,2.5,2.13],[2.5,right,.03]])box(l,r,b,h,front,front+.05,wood,13,'kt')
 for(const [x,t] of [[-7.15,2.72],[-6.2,2.72],[.25,2.13],[2.5,2.13]])box(x-.02,x+.02,.03,t,front+.05,far,wood,13,'kt')
 box(-7.15,-6.2,2.72,2.76,front,far,0xb79a6c,13,'k');box(.25,2.5,2.13,2.17,front,far,0xb79a6c,13,'k')
 box(-7.13,-6.22,.03,1.88,far-.1,far-.03,0xa98a62,13,'k');for(const x of [-7.12,-6.23])box(x-.03,x+.03,.03,1.92,far-.13,far,0x5a4634,0);card(-6.68,1.62,far-.11,.42,.09,'staff',2)
 within(-5.88,front-.02,0,()=>{openCase(5.02,{h:1.7,deep:.86,levels:6,base:.29,bays:7,body:0xd0ab76,goods:(i,l,r,y,d,s)=>g.line([['red','red','red','mugi','water','water','water'],['koi','koi','red','koi','ocha','water','water'],['red','koi','red','koi','koi','water','water'],['water','water','water','ocha','water','ocha','water'],['water','koi','water','koi','red','koi','mugi'],['water','water','water','ocha','water','ocha','mugi']][i][s%7])(l,r,y,d)});box(-.02,5.04,1.69,1.87,-.03,.03,oak,22,'k')
  for(const x of [1.0,2.5,4.4])box(x-.13,x+.13,1.785,1.8,-.036,-.03,0xd9dbda,1)})
 within(-.8,front-.03,0,()=>{box(0,1.0,.03,2.0,.02,.8,0xeceded,8,'f');quad([.05,.35,.75],[.95,.35,.75],[.95,1.92,.75],[.05,1.92,.75],0xf6f7f5,12);for(let i=0;i<6;i++){box(.05,.95,.36+i*.25,.375+i*.25,.08,.7,0xdfe2e2,1);box(.05,.95,.35+i*.25,.39+i*.25,.07,.08,0xf0f0ec,0);if(i<5)(i%2?g.pots(0xf2efe4,0xe2502f):g.cartons)(.08,.92,.378+i*.25,.14)}box(.03,.97,1.88,1.9,.1,.2,0xffffff,4);box(0,1.0,1.9,2.0,.0,.05,0x7a6a55,8);box(0,1.0,.03,.17,.0,.05,0x17181a,0);box(0,1.0,.17,.33,.0,.05,oak,13)})
 quad([.27,.03,far-.02],[2.48,.03,far-.02],[2.48,2.13,far-.02],[.27,2.13,far-.02],0xa98a62,13);box(.27,2.48,.03,.66,front+.22,far-.04,0xa98a62,22,'kb');for(const x of [.8,1.36,1.92])box(x-.004,x+.004,.08,.62,front+.21,front+.22,0x4a3522,0,'k')
 for(const x of [.32,.92,1.5])for(let i=0;i<3;i++){const y=.68+i*.265;box(x,x+.5,y,y+.25,front+.26,far-.08,0x1b1c1e,8);quad([x+.03,y+.03,front+.255],[x+.36,y+.03,front+.255],[x+.36,y+.22,front+.255],[x+.03,y+.22,front+.255],0x34363a,8);box(x+.4,x+.46,y+.16,y+.19,front+.25,front+.26,0x8fc4d8,4,'k')}
 for(const x of [.7,1.4,2.1])box(x-.04,x+.04,2.115,2.13,front+.3,front+.38,0xffe6bd,4)
 // 買い物かごと窓際の傘・雨具
 basketStack(k,1.3,2.43,0x2270c4);basketStack(k,3.02,1.73,0x2270c4);umbrellas(k,4.35,.5,0,10);umbrellas(k,5.0,.5,0,9)
 within(3.9,1.27,0,()=>{for(let i=0;i<3;i++){box(.02,1.4,.5+i*.5,.52+i*.5,-.32,0,0xd9dad6,1);run(.06,1.36,.17,(x,j,q)=>q||pouch(x,.52+i*.5,-.24,.15,.2,'rain'),false)}for(const x of [0,1.42])box(x-.015,x+.015,.03,1.9,-.34,0,0xb7b9ba,1)})
 // 天井の空調2台
 for(const [x,d] of [[-5.77,4.6],[2.6,4.6]]){box(x-.45,x+.45,4.02,4.3,d-.45,d+.45,0x8f9394,1);box(x-.5,x+.5,3.96,4.02,d-.5,d+.5,0x131416,8);box(x-.28,x+.28,3.945,3.96,d-.28,d+.28,0x202124,0);for(const a of [-.4,.4])for(const e of [-.4,.4])box(x+a-.006,x+a+.006,4.3,h,d+e-.006,d+e+.006,0x8c8f90,1,'tb')}
}
// 木の梁、波板、照明レール、銀色の風管。店とカフェで共通。
export function beams(k,l,r,far,h,y=3.92){
 const {box,tube,mobile}=k
 for(let x=l+.45;x<r;x+=.91)box(x-.045,x+.045,h-.3,h,.14,far,0xb08a5c,13,'t')
 for(let d=2.7;d<far;d+=2.7)box(l,r,h-.62,h-.3,d-.075,d+.075,0xa67f52,13)
 if(!mobile)for(let d=.6;d<far;d+=.3)box(l,r,h-.012,h-.004,d-.02,d+.02,0x6f7274,0,'tlr')
 for(let d=1.6;d<far;d+=1.36)box(l+.05,r-.05,y,y+.04,d-.02,d+.02,0x8b8e90,1)
 for(let i=0;i<Math.round((r-l)/2.8);i++){
  const x=l+1.4+i*2.8;box(x-.018,x+.018,y-.12,y-.085,.6,far-.3,0x141517,0)
  for(let j=0;j<Math.floor(far/1.7);j++){const d=1.3+j*1.7,s=(i+j)%2?1:-1;tube([x,y-.12,d],[x,y-.2,d],.01,0x141517,0,5);tube([x,y-.19,d],[x+.05*s,y-.35,d+.05],.042,0x17181a,0,8);k.ball(x+.052*s,y-.355,d+.052,.034,0xfff0cf,4,.018,6)}
 }
 for(const x of r-l>8?[l+4.4,l+7.4]:[l+2.6]){tube([x,4.62,.7],[x,4.62,far-1],.2,0xcfc3a6,21,mobile?7:12);for(let d=1.4;d<far-1;d+=1.8)tube([x,4.62,d],[x,4.62,d+.03],.206,0xb9bcbd,1,mobile?7:12)}
 for(const [a,z] of [[.35,4.35],[far*.62,4.42]])tube([l+.1,z,a+1],[r-.1,z,a+1],.05,0x6f7678,1,7)
}
// 両側へ傾くガラスの平台。W=長さ、D=幅。
function peak(k,W,D,goods,upper){
 const {box,quad,tube,run,flat,mobile}=k,m=D/2,c=0xc3c6c7
 box(.02,W-.02,.03,.1,.06,D-.06,0x211d1a,0,'b');box(0,W,.1,.76,.02,D-.02,0xd8b27c,23,'tb')
 for(const [f,b] of [[-.02,.06],[D-.06,D+.02]])box(-.01,W+.01,.76,.87,f,b,c,1);for(const x of [0,W])box(x-.02,x+.02,.76,.87,0,D,c,1)
 quad([.03,.62,.05],[W-.03,.62,.05],[W-.03,.62,D-.05],[.03,.62,D-.05],0xe9f0f2,12);for(const z of [.06,D-.06])quad([.03,.62,z],[W-.03,.62,z],[W-.03,.78,z],[.03,.78,z],0xf4f7f7,12)
 goods(W,D)
 for(const [e,t] of [[.02,m-.09],[D-.02,m+.09]]){
  for(let i=0;i<=2;i++){const x=.03+(W-.06)*i/2;tube([x,.87,e],[x,1.29,t],.011,0xb9bcbd,1,5)}
  quad([.02,.87,e],[W-.02,.87,e],[W-.02,1.29,t],[.02,1.29,t],0xe4efec,10)
 }
 for(const x of [.02,W-.02])quad([x,.87,.02],[x,.87,D-.02],[x,1.29,m+.09],[x,1.29,m-.09],0xe4efec,10)
 box(-.01,W+.01,1.28,1.35,m-.1,m+.1,0xdcb57c,23);box(W-.05,W-.02,.8,1.28,m-.025,m+.025,0xdcb57c,0,'tb')
 if(!mobile)for(const x of [-.016,W+.016])for(const [y,z] of [[1.325,-.07],[1.325,.07],[1.3,0]])tube([x-.004,y,m+z],[x+.004,y,m+z],.013,0x1a1a1c,0,8,true)
 run(.08,W-.08,.165,(x,i,q)=>{if(!q)upper(x,i,m-.08);else upper(x,i,m+.02)})
}
// 木枠と金網の傾斜棚。片面ずつ。
function rack(k,W,deep,g,second){
 const {box,quad,run,bottle,pouch,mobile}=k,oak=0xceb690
 if(!second){for(const x of [0,W/2,W])for(const d of [.02,deep-.02])box(x-.018,x+.018,.03,1.36,d-.018,d+.018,oak,0);for(const d of [.02,deep-.02])for(const y of [.1,1.34])box(0,W,y-.015,y+.015,d-.015,d+.015,oak,0)}
 for(let i=0;i<4;i++){
  const y=.24+i*.3,f=.05+i*.03;quad([0,y,f],[W,y,f],[W,y+.07,.37],[0,y+.07,.37],0xe6e2d8,1);box(0,W,y-.02,y+.025,f-.015,f,0xe9e4d6,0,'k')
  if(i<2)run(.05,W-.05,.09,(x,j,q)=>q||bottle(x,y+.02,f+.05,.2,.032,0xf2f2ee,0x7a6fa8,'grey'));else run(.08,W-.08,.17,(x,j,q)=>pouch(x,y+(q?.045:.02),f+(q?.2:.05),.15,.11,['bread2','bread1','bread3'][(i+j)%3]))
 }
}
export function build(k){
 const {box,card,belt,strap}=k
 shellOutside(k);hall(k);cafe(k,beams)
 // 店先の行列柱。青い帯と「入口」の札。
 const chrome={tone:0xb9bcbd,kind:1,y:0},blue=0x1f5fd0,row=(p)=>{belt(p,chrome);for(let i=1;i<p.length;i++)strap(p[i-1],p[i],blue,.9)}
 row([[-5.04,-1.15],[-3.73,-1.15],[-2.42,-1.15],[-1.11,-1.15],[.2,-1.15]]);row([[-4.63,-2.3],[-3.27,-2.3],[-1.91,-2.3],[-.55,-2.3],[.8,-2.3]]);row([[3.72,-1.2],[4.7,-1.2],[5.62,-1.45]])
 box(3.55,3.89,.94,1.38,-1.24,-1.22,0x2a2b2e);card(3.72,.955,-1.245,.3,.41,'enter',2)
}
