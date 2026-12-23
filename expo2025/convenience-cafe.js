// ローソンカフェ 大阪・関西万博店（ローソンと同じ棟の角）。乃村工藝社の施工写真4枚と公式VR East-063から作る。
// 配置は、施工写真2枚の撮影位置を公式VRで求めた窓側の柱に合わせて解いた値（画素の誤差は中央値0.4、2枚の差は1〜7cm）。
// 基準に使わなかった壁画が長さ10.26m・高さ1.98mとなり、施工者の「約10m」と一致する。奥の設備室は未確認のため作らない。
// 座標はローソンと共通。u=5.37 が店名の壁、4.48 が壁画、6.56 がカウンターの前面、9.7 が窓、d が店の奥。
import {fill,words,shape,dot,curve,latin} from './convenience-kit.js?v=171a'
const blue='#2f62ad',ink='#23262c',PI=Math.PI,oak=0xceb690,pine=0xdcc59c,joint=0x3f78d2

// ---- 印刷面 -----------------------------------------------------------------
// 「Lawson's Café」の中心線。施工写真の正面像からなぞった。[線幅,点列]、単位は1.25mm/1000分の1.06m幅。
const letters=[
 [52,[415,372,430,322,402,232,350,186,294,222,272,300,270,470,270,640,236,722,160,765,122,724,172,660,272,664,370,684,450,660,480,612]],
 [44,[492,470,440,450,392,528,404,580,460,556,500,478,488,446,500,505,535,550,572,500,586,418,598,490,640,530,680,470,686,396,700,462,732,500,768,442,776,356,850,350,880,308,902,372,914,422,880,462,840,430,858,384,930,362,966,340]],
 [44,[1012,292,966,350,978,412,1010,418,1052,360,1040,300,1012,292,1062,300,1120,270,1114,380,1150,318,1192,254,1206,322,1240,358,1290,286,1314,186,1350,250,1362,302,1326,334,1284,300,1302,256,1370,234,1420,194]],
 [36,[1272,104,1262,128,1246,142]],
 [54,[748,716,772,672,720,660,640,700,572,800,546,900,580,990,660,1022,750,1004,830,940,894,862]],
 [44,[902,806,860,790,806,870,822,914,870,888,908,802,902,788,920,850,955,890,996,832,1058,722,1076,652,1046,630,1012,692,1010,850,1036,940,1070,950,1110,900,1092,850,1066,838]],
 [40,[1106,866,1152,818,1212,760,1236,706,1210,690,1166,740,1172,798,1230,812,1290,790,1326,748]],
 [36,[1226,598,1206,646]]]
// 点列をなめらかにつなぐ
function smooth(p,m=5){
 const q=[],n=p.length/2,at=i=>{i=Math.max(0,Math.min(n-1,i));return [p[2*i],p[2*i+1]]}
 for(let i=0;i<n-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let j=0;j<m;j++){const t=j/m;q.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}
 q.push(at(n-1));return q
}
function strokes(c,list,x,y,s,color){c.strokeStyle=color;c.lineCap=c.lineJoin='round';for(const [w,p] of list){c.lineWidth=w*s;c.beginPath();smooth(p).forEach(([a,b],i)=>i?c.lineTo(x+a*s,y+b*s):c.moveTo(x+a*s,y+b*s));c.stroke()}}
function logo(c,w,h,color,size=1){const s=Math.min(w/1400,h/1010)*size;strokes(c,letters,w/2-766*s,h/2-570*s,s,color)}
const historyWord=[[13,[24,0,14,60,6,122]],[13,[78,-12,66,50,60,116]],[10,[2,66,40,56,80,50]],[10,[102,52,96,98,112,96]],[11,[101,26,102,28]],[10,[146,46,128,64,144,84,124,102,112,96]],[10,[176,2,164,60,162,98,178,96]],[9,[150,44,190,36]],[10,[206,50,190,74,200,98,216,80,206,50]],[10,[232,48,228,98]],[10,[229,70,240,52,254,50]],[10,[268,46,268,84,290,76,298,40]],[10,[298,40,288,112,262,146,248,128,276,104,308,88]]]
function cone(c,x,y,s,top,second){
 shape(c,[[x-s*.52,y],[x+s*.52,y-s*.06],[x+s*.28,y+s*.62],[x-s*.26,y+s*.62]],'#9c5a34');for(let i=0;i<5;i++)curve(c,[[x-s*(.42-.18*i),y+s*.06],[x-s*(.22-.11*i),y+s*.56]],'#c98455',2)
 for(let i=0;i<4;i++)dot(c,x+s*.03*(i%2?1:-1),y-s*(.06+.15*i),s*(.4-.09*i),s*.13,i%2&&second?second:top);shape(c,[[x-s*.09,y-s*.55],[x+s*.08,y-s*.56],[x+s*.05,y-s*.86]],second||top)
}
const bubble=(c,x,y,r,a)=>{for(let i=0;i<5;i++)dot(c,x+r*.62*Math.cos(i*1.257),y+r*.5*Math.sin(i*1.257),r*.55,r*.5,a);dot(c,x,y,r*.7,r*.62,a)}
function house(c,x,y,w,h,roof,wall='#f6f1e6'){
 fill(c,x,y,w,h,wall);c.strokeStyle='#55606b';c.lineWidth=1.2;c.strokeRect(x,y,w,h);fill(c,x-2,y-h*.22,w+4,h*.26,roof)
 for(let j=0;j<Math.max(1,Math.floor(h/15));j++)for(let i=0;i<Math.max(2,Math.floor(w/11));i++)fill(c,x+4+i*11,y+h*.16+j*14,6,7,(i+j)%3?'#a9c9de':'#e8d59a')
}
function town(c,w,h){
 // 壁画の構成。左は桜と春の丘、中央に「LAWSON TOWN」、右は秋から雪の山。人物は細かな色の点に留める。
 fill(c,0,0,w,h,'#f2ebdc');shape(c,[[w*.3,h*.2],[w*.6,h*.13],[w*.84,h*.26],[w*.84,h*.52],[w*.3,h*.5]],'#bcd7e4')
 shape(c,[[0,h*.36],[w*.09,h*.17],[w*.22,h*.3],[w*.34,h*.42],[w*.34,h],[0,h]],'#a8c078');shape(c,[[w*.8,h*.5],[w*.9,h*.26],[w,h*.12],[w,h],[w*.6,h],[w*.62,h*.56]],'#8fb37c');shape(c,[[w*.92,h*.22],[w,h*.1],[w,h*.5],[w*.95,h*.42]],'#74b3a8')
 shape(c,[[w*.05,h],[w*.12,h*.84],[w*.33,h*.8],[w*.47,h*.95],[w*.47,h]],'#efeae2');for(const [a,b,y] of [[.02,.3,.47],[.3,.6,.62],[.62,.95,.6]])curve(c,[[w*a,h*y],[w*(a+b)/2,h*(y-.06),w*b,h*(y+.02)]],'#b8713f',7)
 const n=i=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)}
 for(let i=0;i<150;i++){const x=.006+.988*n(i),y=.36+.6*Math.sqrt(i/150)*.96+.03*n(i+211);bubble(c,w*x,h*y,7+8*n(i+90),x<.3?['#ecb7bd','#e59da9','#9cbf72'][i%3]:x<.62?['#8fbf68','#6faa56','#a8cb7b'][i%3]:x<.8?['#e2a13b','#d9782f','#8fb35f'][i%3]:['#4f8f63','#e6eee6','#3f7a55'][i%3])}
 for(let i=0;i<96;i++){const x=n(i+500),y=.4+.5*(i/96)+.03*n(i+700),a=18+30*n(i+31);house(c,w*x*.97,h*y,a,12+17*n(i+61),i%7?'#2f5f9f':'#c7493a')}
 for(const [x,y,r] of [[.445,.3,38],[.5,.56,32],[.625,.24,36],[.59,.62,34]]){fill(c,w*x-5,h*y,10,h*.2,'#9a6238');bubble(c,w*x,h*y,r,'#7db25c');for(let i=0;i<7;i++)dot(c,w*x+r*.7*Math.cos(i*2.4),h*y+r*.55*Math.sin(i*1.7),3.4,3.4,'#d5452f')}
 for(let i=0;i<8;i++){const x=w*(.655+.009*i),y=h*(.36-.012*(i%3));shape(c,[[x-9,y],[x+9,y],[x,y-34]],i%2?'#e6a53a':'#d8872b');shape(c,[[x-10,y+15],[x+10,y+15],[x,y-14]],i%2?'#d8872b':'#e6a53a')}
 // 中央の店と縞の屋根
 house(c,w*.525,h*.3,w*.07,h*.13,'#2b5a9c');for(const [x,y,s] of [[.54,.78,46],[.8,.5,42],[.08,.72,30],[.93,.82,30],[.2,.55,26]])for(let i=0;i<6;i++)shape(c,[[w*x-s+i*s/3,h*y],[w*x-s+(i+1)*s/3,h*y],[w*x+(i-2)*2,h*y-s*.62]],i%2?'#f4f0e6':'#2b5a9c')
 house(c,w*.52,h*.8,w*.045,h*.15,'#2b5a9c');words(c,'LAWSON',w*.543,h*.86,13,'#2b4f8c',{align:'center',weight:800,face:latin})
 // 電車、観覧車、灯台、気球、船
 for(let i=0;i<3;i++)fill(c,w*(.2+.021*i),h*.45,w*.019,h*.045,'#7fb3d3');curve(c,[[w*.385,h*.55],[w*.4,h*.4,w*.42,h*.55]],'#e06b52',4);curve(c,[[w*.39,h*.55],[w*.4,h*.43,w*.415,h*.55]],'#7fbf79',4)
 shape(c,[[w*.795,h*.3],[w*.802,h*.12],[w*.81,h*.12],[w*.817,h*.3]],'#f6f2e8');fill(c,w*.799,h*.09,w*.014,h*.035,'#2b5a9c');for(const [x,a] of [[.83,'#2f6f9f'],[.848,'#cf4a3a']])dot(c,w*x,h*.17,8,11,a)
 for(const [x,y] of [[.4,.24],[.425,.2],[.72,.34],[.76,.42]]){shape(c,[[w*x-13,h*y],[w*x+13,h*y],[w*x+8,h*y+8],[w*x-8,h*y+8]],'#f6f1e6');shape(c,[[w*x,h*y-20],[w*x+10,h*y-3],[w*x,h*y-3]],'#f6f1e6');shape(c,[[w*x-1,h*y-17],[w*x-9,h*y-3],[w*x-1,h*y-3]],'#2b5a9c')}
 for(let i=0;i<260;i++){const x=w*n(i+1500),y=h*(.46+.5*n(i+900));dot(c,x,y,2,2.4,'#e9c3a0');fill(c,x-2,y+2,4,6,['#2b5a9c','#cf4a3a','#e2b23b','#3f8a5a'][i%4])}
 // 帯の文字
 const flag=(x,y,a,s,t)=>{c.save();c.translate(w*x,h*y);c.rotate(-.02);shape(c,[[-a,-s*.9],[0,-s*.7],[a,-s*.9],[a,s*.5],[0,s*.7],[-a,s*.5]],'#f4e7c6');words(c,t,0,s*.35,s,'#2b4f8c',{align:'center',weight:900,face:latin,max:a*1.86});c.restore()}
 flag(.555,.17,74,23,'LAWSON TOWN');flag(.905,.09,96,25,'LAWSON’S FUTURE')
}
function arch(c,x,y,w,h,draw,name){
 c.save();c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.quadraticCurveTo(x,y,x+w/2,y);c.quadraticCurveTo(x+w,y,x+w,y+w/2);c.lineTo(x+w,y+h);c.closePath();c.fillStyle='#d98a4a';c.fill()
 c.beginPath();const m=5;c.moveTo(x+m,y+h-14);c.lineTo(x+m,y+w/2);c.quadraticCurveTo(x+m,y+m,x+w/2,y+m);c.quadraticCurveTo(x+w-m,y+m,x+w-m,y+w/2);c.lineTo(x+w-m,y+h-14);c.closePath();c.fillStyle='#f5f1ea';c.fill()
 c.translate(x+m,y+m);draw(w-2*m,h-14-m);c.restore();if(name)words(c,name,x+w/2,y+h-4,7.5,'#5b3a1e',{align:'center',weight:600,face:latin,max:w-6})
}
function history(c,w,h){
 fill(c,0,0,w,h,'#f3ead8');shape(c,[[w*.38,h*.04],[w*.95,h*.02],[w*.96,h*.2],[w*.7,h*.3],[w*.5,h*.22],[w*.4,h*.13]],'#e9e6e6')
 c.save();c.translate(w*.12,h*.17);c.rotate(-.2);c.rotate(.2);strokes(c,letters.slice(0,4),-w*.092,-h*.135,w*.000135,ink);c.rotate(-.2);strokes(c,historyWord,-w*.045,h*.05,w*.00055,ink);c.restore()
 // 牛乳缶ならぬ牛乳瓶の線画
 c.save();c.translate(w*.285,h*.24);c.rotate(.42);c.beginPath();c.roundRect(-w*.03,-h*.05,w*.06,h*.16,8);c.fillStyle='#e6e1da';c.fill();c.strokeStyle='#6d6a68';c.lineWidth=2;c.stroke();fill(c,-w*.017,-h*.12,w*.034,h*.07,'#e6e1da');c.strokeRect(-w*.017,-h*.12,w*.034,h*.07);c.beginPath();c.roundRect(-w*.02,-h*.02,w*.04,h*.08,3);c.fillStyle='#2f6fbd';c.fill();c.restore()
 const y=(t,a,x,z)=>{words(c,t,w*x,h*z,h*.036,'#3a62a5',{weight:800,face:latin});a.forEach((s,i)=>words(c,s,w*x,h*(z+.028+.022*i),h*.018,'#4a5a75',{weight:600}))}
 y('1975',['ローソン1号店を','大阪府豊中市にオープン'],.42,.175);y('1994',['国内 5,000店'],.525,.12);y('1996',['海外初・上海1号店オープン'],.59,.225);y('1997',['47都道府県へ'],.69,.175);y('2011',['国内 10,000店'],.79,.24);y('2025',['国内約15,000店、','海外 7,300店'],.885,.185)
 words(c,'〜みんなと暮らすマチとともに50年〜',w*.82,h*.105,h*.026,'#3a62a5',{align:'center',weight:700,max:w*.28})
 'Take a photo of your ice cream with the art !'.split('').forEach((s,i)=>{const t=i/44;c.save();c.translate(w*(.405+.29*t),h*(.265+.1*t+.012*Math.sin(t*6.28)));c.rotate(.2);words(c,s,0,0,h*.027,ink,{weight:600,face:latin});c.restore()})
 fill(c,w*.355,h*.425,w*.24,h*.008,'#c08a4d');words(c,'RETURN COUNTER',w*.475,h*.42,h*.058,'#2f62ad',{align:'center',weight:900,face:latin,max:w*.24})
 const X=i=>w*(.045+.136*i),W=w*.115,tall=[h*.45,h*.5],low=[h*.6,h*.35],r='#c4513a'
 const at=(i,t,draw,n)=>arch(c,X(i),t[0],W,t[1],draw,n)
 at(0,tall,(a,b)=>{for(const [x,z] of [[.24,.52],[.72,.62]]){dot(c,a*x,b*z,a*.24,b*.12,r);fill(c,a*(x-.2),b*z,a*.4,b*.24,r);dot(c,a*(x-.08),b*(z-.03),3,3,'#fff');dot(c,a*(x+.08),b*(z-.03),3,3,'#fff')}for(const [x,z] of [[.55,.08],[.8,.1],[.14,.92],[.44,.94]])dot(c,a*x,b*z,a*.13,b*.04,'#c8202c')})
 at(1,low,(a,b)=>{dot(c,a*.3,b*.78,a*.3,b*.17,'#eab0a0');dot(c,a*.72,b*.78,a*.28,b*.19,'#e37f63');dot(c,a*.5,b*.5,a*.12,b*.07,'#efc9a2');fill(c,a*.38,b*.56,a*.24,b*.14,'#5f93c9');dot(c,a*.6,b*.12,a*.22,b*.06,'#b7a38f');fill(c,a*.1,b*.93,a*.8,b*.03,'#4f8a45')})
 at(2,tall,(a,b)=>{shape(c,[[a*.46,b*.98],[a*.54,b*.52],[a*.66,b*.52],[a*.76,b*.98]],'#8e979c');fill(c,a*.44,b*.42,a*.3,b*.09,'#a7b0b5');fill(c,a*.55,b*.35,a*.1,b*.07,'#6f7a80');fill(c,a*.42,b*.85,a*.36,b*.05,'#3f72ad');fill(c,a*.06,b*.38,a*.2,b*.26,'#fff');['通','天','閣'].forEach((s,i)=>words(c,s,a*.16,b*(.46+.08*i),b*.075,ink,{align:'center',weight:900}));fill(c,a*.82,b*.55,a*.16,b*.17,'#b3202e');dot(c,a*.24,b*.93,a*.17,b*.06,'#4a4f55')})
 at(3,low,(a,b)=>{fill(c,0,b*.5,a,b*.5,'#5f7c93');shape(c,[[0,b*.5],[a*.36,b*.27],[a*.64,b*.27],[a,b*.5]],'#34426b');shape(c,[[a*.24,b*.36],[a*.36,b*.27],[a*.64,b*.27],[a*.76,b*.36],[a*.5,b*.33]],'#ecc8c2');fill(c,0,b*.5,a,b*.17,'#2c3860');for(let i=0;i<9;i++)curve(c,[[a*.5+Math.cos(PI+i*PI/8)*a*.2,b*.22+Math.sin(PI+i*PI/8)*b*.05],[a*.5+Math.cos(PI+i*PI/8)*a*.34,b*.22+Math.sin(PI+i*PI/8)*b*.1]],'#777',1.4)})
 at(4,tall,(a,b)=>{for(let i=0;i<4;i++){fill(c,a*.16,b*(.13+.065*i),a*.26,b*.045,'#cf3b28');fill(c,a*.1,b*(.115+.065*i),a*.38,b*.014,'#6f7478')}fill(c,0,b*.36,a,b*.1,'#9a9ea2');fill(c,0,b*.47,a,b*.05,'#c0301f');for(const x of [.06,.28,.66,.88])fill(c,a*x,b*.52,a*.08,b*.33,'#c0301f');dot(c,a*.5,b*.65,a*.15,b*.11,'#cf2f20');['雷','門'].forEach((s,i)=>words(c,s,a*.5,b*(.64+.07*i),b*.06,'#1c1a1a',{align:'center',weight:900}))},'Kaminarimon Gate')
 at(5,low,(a,b)=>{dot(c,a*.55,b*.15,a*.32,b*.08,'#7a7f3c');dot(c,a*.8,b*.24,a*.18,b*.05,'#7a7f3c');dot(c,a*.68,b*.68,a*.22,b*.2,'#23262b');dot(c,a*.68,b*.64,a*.14,b*.12,'#cf3328');shape(c,[[a*.1,b*.42],[a*.25,b*.34],[a*.45,b*.4],[a*.4,b*.6],[a*.12,b*.58]],'#e4b73a');fill(c,a*.04,b*.62,a*.3,b*.3,'#c5332c');fill(c,a*.4,b*.82,a*.55,b*.14,'#3f6f4a')})
 at(6,tall,(a,b)=>{shape(c,[[a*.16,b*.78],[a*.25,b*.3],[a*.3,b*.3],[a*.38,b*.78]],'#8b8178');fill(c,a*.2,b*.52,a*.14,b*.05,'#6f665f');c.strokeStyle='#6f6a66';c.lineWidth=1.6;c.strokeRect(a*.24,b*.75,a*.66,b*.2);c.strokeRect(a*.32,b*.68,a*.5,b*.07);for(const [x,z] of [[.52,.08],[.8,.18],[.2,.2],[.62,.3],[.82,.41]])for(let i=0;i<3;i++)curve(c,[[a*x-6*Math.cos(i*PI/3),b*z-6*Math.sin(i*PI/3)],[a*x+6*Math.cos(i*PI/3),b*z+6*Math.sin(i*PI/3)]],'#8d8f94',1.3)},'Sapporo Snow Festival')
}
export function cafePrint(cell){
 cell('mural',1500,300,town);cell('history',760,410,history)

 cell('etchL',160,150,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.beginPath();c.rect(0,0,w,h);c.clip();logo(c,w*2,h,'#e9eeee88',1);c.restore()});cell('etchR',160,150,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.translate(-w,0);logo(c,w*2,h,'#e9eeee88',1);c.restore()})
 cell('mark',12,12,(c,w,h)=>{c.clearRect(0,0,w,h);dot(c,w/2,h/2,w*.44,h*.44,'#f5f7f7')})
 cell('cafeBadge',200,170,(c,w,h)=>{c.clearRect(0,0,w,h);c.beginPath();c.moveTo(w*.06,h*.1);c.quadraticCurveTo(w*.5,-h*.02,w*.94,h*.1);c.quadraticCurveTo(w*.8,h*.5,w*.96,h*.9);c.quadraticCurveTo(w*.5,h*1.04,w*.04,h*.9);c.quadraticCurveTo(w*.2,h*.5,w*.06,h*.1);c.closePath();c.fillStyle='#f4f7fb';c.fill();logo(c,w,h,'#3b63ad',.74)})
 // 献立。施工写真で読めた品名と価格。小さな説明行と二重の表記は濃淡の線に留める。
 const lines=(c,x,y,w,n,s=9,a='#9aa3ae')=>{for(let i=0;i<n;i++)fill(c,x,y+i*s,w*(i===n-1?.62:1),s*.32,a)}
 const band=(c,x,y,w,t,size=19)=>{const z=c.measureText?t.length*size*.62:0;for(let i=0;i<w/7;i++){const u=x+i*7;if(Math.abs(u-(x+w/2))<z/2+12)continue;shape(c,[[u,y],[u+4,y],[u+1,y+9],[u-3,y+9]],blue)}words(c,t,x+w/2,y+size*.62,size,blue,{align:'center',weight:900,face:latin})}
 cell('menuA',560,300,(c,w,h)=>{fill(c,0,0,w,h,'#f4f5f6');c.strokeStyle=blue;c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);band(c,24,22,w-48,'SOFT-SERVE ICE CREAM');fill(c,22,50,w-44,150,'#7fb0da');fill(c,22,156,w-44,44,'#e0c08c')
  ;[['1','ミルク','ソフトクリーム','¥598','#f7f5ef'],['2','ブルーソフトクリーム','～ラムネ味～','¥698','#7fb4dc'],['3','ブルーミックス','ソフトクリーム','¥698','#7fb4dc','#f7f5ef'],['4','ミルクソフト','クリームサンデー','¥798','#f7f5ef','#4a2f22']].forEach(([n,a,b,p,t,u],i)=>{const x=22+i*(w-44)/4;if(i)fill(c,x-1,50,2,150,'#f4f5f6');dot(c,x+12,62,9,9,ink);words(c,n,x+12,66,12,'#fff',{align:'center',weight:800,face:latin});cone(c,x+66,142,58,t,u);words(c,a,x+4,220,13,ink,{weight:800,max:118});words(c,b,x+4,236,13,ink,{weight:800,max:118});lines(c,x+4,243,84,1);words(c,p,x+118,268,16,ink,{align:'right',weight:900,face:latin});words(c,'(税込)',x+120,279,7,ink,{align:'right'})});lines(c,24,283,w*.45,1,8);fill(c,w*.55,281,w*.4,5,'#f0c23a')})
 cell('menuB',560,300,(c,w,h)=>{fill(c,0,0,w,h,'#f4f5f6');c.strokeStyle=blue;c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);band(c,24,22,240,'FOOD');band(c,290,22,246,'ICED COFFEE')
  ;[['5','プレミアムサンド','¥1,000',50],['6','カフェサンド','¥800',168]].forEach(([n,a,p,y])=>{dot(c,88,y+56,62,46,'#dfe3e6');for(let i=0;i<3;i++){fill(c,48+i*27,y+24,22,62,'#f2e6c8');fill(c,54+i*27,y+28,10,54,['#c6533d','#e6a03a','#6f9a49'][i])}dot(c,30,y+12,9,9,ink);words(c,n,30,y+16,12,'#fff',{align:'center',weight:800,face:latin});words(c,a,158,y+18,14,ink,{weight:800,max:112});lines(c,158,y+28,100,4);words(c,p,268,y+92,18,ink,{align:'right',weight:900,face:latin})})
  ;[['7','アイスコーヒー'],['8','アイスオレ']].forEach(([n,a],i)=>{const y=62+i*22;dot(c,300,y-4,8,8,ink);words(c,n,300,y,10,'#fff',{align:'center',weight:800,face:latin});words(c,a,314,y,12,ink,{weight:800,max:104});words(c,'M ¥398 L ¥598',534,y,11,ink,{align:'right',weight:900,face:latin,max:104})});band(c,290,104,246,'DRINK')
  ;['9','10','11','12','13','14'].forEach((n,i)=>{const y=142+i*23;dot(c,300,y-4,8,8,ink);words(c,n,300,y,9,'#fff',{align:'center',weight:800,face:latin});lines(c,316,y-8,70+(i*23)%46,1,10,'#565d68');lines(c,316,y+3,60,1,8);words(c,'¥298',534,y,12,ink,{align:'right',weight:900,face:latin});for(let j=0;j<8;j++)dot(c,424+j*8,y-3,1.2,1.2,'#8b929b')});fill(c,290,281,240,5,'#f0c23a')})
 cell('strapV',36,420,(c,w,h)=>{fill(c,0,0,w,h,'#f2efe9');fill(c,w*.24,0,w*.56,h,'#2a69c4');fill(c,w*.84,0,w*.05,h,'#d8a7cf');for(const y of [.2,.7]){c.save();c.translate(w*.68,h*y+48);c.rotate(-PI/2);words(c,'LAWSON',0,0,19,'#fff',{weight:900,face:'"Rockwell","Courier New",serif',max:96});c.restore()}})
 cell('townNote',220,150,(c,w,h)=>{fill(c,0,0,w,h,'#f7f8f9');words(c,'ローソンが目指す未来',w/2,20,9.5,ink,{align:'center',weight:700});fill(c,0,26,w,20,'#4a79c4');words(c,'「ハッピー ローソン タウン」',w/2,41,13,'#fff',{align:'center',weight:800,max:w*.8});lines(c,34,54,150,2,7);for(let i=0;i<60;i++)dot(c,12+196*((i*.37)%1),72+22*((i*.23)%1),5,4,['#9dbd76','#7fa7cb','#d9a765','#e6b6bb'][i%4]);fill(c,12,112,56,30,'#d8b24a');lines(c,76,114,60,4,7);lines(c,146,114,60,4,7)})
 cell('log',128,128,(c,w,h)=>{fill(c,0,0,w,h,'#d9b27a');for(let i=11;i>0;i--){c.beginPath();c.ellipse(w*.46,h*.44,w*.075*i,h*.08*i,.2,0,PI*2);c.strokeStyle=i%2?'#c2935a':'#e2c08c';c.lineWidth=3;c.stroke()}dot(c,w*.46,h*.44,6,6,'#a0713d');curve(c,[[w*.46,h*.44],[w*.86,h*.6]],'#96683a',2);c.strokeStyle='#a9793f';c.lineWidth=3;c.strokeRect(1,1,w-2,h-2)})
 ;['1','2','3','4'].forEach(n=>cell('num'+n,64,84,(c,w,h)=>{c.clearRect(0,0,w,h);words(c,n,w/2,h*.86,h*.98,'#3f86d8',{align:'center',weight:900,face:latin})}))
 cell('foot',90,60,(c,w,h)=>{c.clearRect(0,0,w,h);for(const s of [-1,1]){dot(c,w/2+s*19,h*.34,11,17,'#f4f2ec',s*.12);dot(c,w/2+s*16,h*.82,8.5,9,'#f4f2ec')}})
 cell('cups',150,130,(c,w,h)=>{fill(c,0,0,w,h,'#b9854a');for(let j=0;j<3;j++)for(let i=0;i<(j===2?5:2);i++){const x=(j===2?18:40)+i*28,y=20+j*40;c.beginPath();c.roundRect(x-11,y-13,22,27,6);c.fillStyle='#d7e2ea';c.fill();dot(c,x,y-3,6,5,'#6d8fae');fill(c,x-6,y+6,12,3,'#e6b93e')}})
 // 窓の掲示。写真で読めた語だけを文字にする。
 const plate=(n,t,draw)=>cell(n,190,68,(c,w,h)=>{fill(c,0,0,w,h,'#c5e6f2');draw?.(c,w,h);if(t)words(c,t,draw?w*.06:w/2,h*.72,h*.62,'#26303a',{align:draw?'left':'center',weight:500,max:draw?w*.5:w*.9})})
 plate('beer','ビール');plate('highball','ハイボール');plate('food','',(c,w,h)=>{dot(c,w*.68,h*.5,w*.2,h*.42,'#b5783e');dot(c,w*.66,h*.36,w*.15,h*.2,'#d9a35e');dot(c,w*.6,h*.82,w*.22,h*.14,'#7fa95a');for(let i=0;i<4;i++)curve(c,[[w*(.09+.05*i),h*.3],[w*(.08+.06*i),h*.66]],'#3a5560',3)});plate('soft1','ソフト');plate('soft2','クリーム',(c,w,h)=>cone(c,w*.8,h*.56,h*.56,'#f7f5ef'))
 cell('poster',180,290,(c,w,h)=>{fill(c,0,0,w,h,'#f5f5f3');shape(c,[[0,0],[w*.16,0],[w*.05,h*.7],[0,h*.7]],'#cf3c3a');shape(c,[[w*.86,0],[w,0],[w,h*.64],[w*.95,h*.64]],'#3f79c2');c.beginPath();c.ellipse(w*.5,h*.4,w*.4,h*.26,0,0,PI*2);c.strokeStyle='#7fa0b8';c.lineWidth=3;c.stroke();lines(c,w*.2,h*.05,w*.6,2,10,'#4a86c2');for(const [x,a] of [[.2,'#d0403a'],[.68,'#2f6fb8']])c.fillStyle=a,c.fillRect(w*x,h*.29,w*.2,h*.08);dot(c,w*.5,h*.4,8,9,'#e9c3a0');fill(c,w*.45,h*.43,w*.1,h*.13,'#2f62ad');lines(c,w*.1,h*.7,w*.8,4,12);for(let i=0;i<3;i++)lines(c,w*(.08+.31*i),h*.87,w*.24,4,8,'#6f7782')})
 cell('glass',96,330,(c,w,h)=>{c.clearRect(0,0,w,h);shape(c,[[w*.1,0],[w*.9,0],[w*.98,h],[w*.02,h]],'#d8bc3c');shape(c,[[w*.3,0],[w*.55,0],[w*.6,h*.5],[w*.34,h*.5]],'#ecd977');for(const s of [-1,1])curve(c,[[w*(.5+.3*s),h*.03],[w*(.5+.42*s),h*.18,w*(.5+.18*s),h*.36]],'#4d4630',2.4);words(c,'THE',w/2,h*.09,10,'#5a4b20',{align:'center',weight:700,face:'Georgia,serif'});words(c,'PREMIUM',w/2,h*.125,15,'#5a4b20',{align:'center',weight:700,face:'Georgia,serif',max:w*.74});words(c,'MALT’S',w/2,h*.16,14,'#5a4b20',{align:'center',weight:700,face:'Georgia,serif',max:w*.7});c.beginPath();c.roundRect(w*.05,h*.55,w*.9,h*.2,22);c.fillStyle='#f3efe4';c.fill();shape(c,[[w*.08,h*.74],[w*.92,h*.74],[w*.86,h],[w*.14,h]],'#e59a2a');shape(c,[[w*.16,h*.76],[w*.3,h*.76],[w*.3,h*.98],[w*.22,h*.98]],'#f3bf62')})
 const picture=(c,w,h)=>{fill(c,0,0,w,h,'#5fa3dc');for(const [x,y,r] of [[.25,.12,.2],[.7,.09,.24]])dot(c,w*x,h*y,w*r,h*.05,'#eef4fa');shape(c,[[0,h*.3],[w*.3,h*.2],[w*.6,h*.27],[w,h*.18],[w,h*.55],[0,h*.55]],'#4f8a45');fill(c,0,h*.52,w,h*.16,'#d9c08a')}
 cell('softPoster',210,270,(c,w,h)=>{picture(c,w,h);cone(c,w*.55,h*.42,h*.34,'#f8f6f0');words(c,'ミルク',w*.06,h*.56,h*.062,ink,{weight:800,line:'#fff',width:4});words(c,'ソフトクリーム',w*.06,h*.63,h*.062,ink,{weight:800,max:w*.5,line:'#fff',width:4});c.save();c.translate(0,h*.68);c.scale(1,.27);picture(c,w,h);c.restore();for(let i=0;i<4;i++)cone(c,w*(.16+.23*i),h*.81,h*.12,i===1?'#7fb4dc':'#f8f6f0',i===2?'#7fb4dc':0);fill(c,0,h*.95,w,h*.05,'#f0f0ec');fill(c,w*.45,h*.965,w*.5,h*.02,'#f0c23a')})
 // 酒類の札。公式VRでは瓶2点と行の配置までが見え、銘柄と価格は読めないので濃淡に留める。
 cell('whisky',130,220,(c,w,h)=>{for(const y of [0,.505]){fill(c,0,h*y,w,h*.495,'#f2f3f1');fill(c,w*.13,h*(y+.13),w*.13,h*.27,y?'#33241d':'#b86f35');fill(c,w*.165,h*(y+.06),w*.06,h*.08,'#3a2a20');fill(c,w*.14,h*(y+.23),w*.11,h*.1,y?'#c06a35':'#ecdcb6')}
  for(const [x,y,l,t,a] of [[.1,.045,.2,.012,.45],[.36,.115,.5,.03,.75],[.3,.165,.46,.024,.7],[.4,.21,.2,.018,.6],[.4,.25,.47,.014,.55],[.4,.285,.34,.014,.45],[.42,.34,.1,.028,.6],[.6,.34,.17,.028,.5],[.81,.34,.1,.016,.4],[.42,.565,.18,.016,.4],[.42,.61,.2,.038,.75],[.42,.68,.36,.026,.7],[.44,.75,.45,.016,.5],[.42,.825,.1,.03,.6],[.6,.825,.17,.03,.45],[.81,.825,.1,.016,.4]])for(let k=0,n=Math.max(2,Math.round(l*17));k<n;k++){c.globalAlpha=a;fill(c,w*(x+l*k/n),h*y,w*l/n*.76,h*t,k%4===2?'#79809a':'#4b5168')}c.globalAlpha=1})
 cell('drinks',120,160,(c,w,h)=>{fill(c,0,0,w,h,'#f6f6f2');lines(c,w*.12,h*.06,w*.7,3,14,'#4a78b8');for(const [i,a] of [[0,'#3a2a22'],[1,'#b5673a'],[2,'#7fc04a']]){const x=w*(.22+.28*i);shape(c,[[x-13,h*.44],[x+13,h*.44],[x+9,h*.72],[x-9,h*.72]],a);curve(c,[[x+2,h*.46],[x+7,h*.32]],'#d8dfe2',3)}lines(c,w*.1,h*.8,w*.8,3,9)})
 cell('note',80,90,(c,w,h)=>{fill(c,0,0,w,h,'#f7f7f4');lines(c,w*.12,h*.12,w*.76,6,11);fill(c,w*.1,h*.82,w*.3,h*.1,'#c9453c')})
 cell('roll',90,280,(c,w,h)=>{fill(c,0,0,w,h,'#eef1f2');fill(c,w*.8,0,w*.2,h,'#d9dee1');fill(c,0,h*.68,w,h*.32,'#f4efef');shape(c,[[w*.1,h*.74],[w*.5,h*.72],[w*.6,h*.94],[w*.16,h*.92]],'#dc8f8c');dot(c,w*.66,h*.84,w*.2,h*.05,'#7fb4d4')})
 cell('menuList',110,430,(c,w,h)=>{fill(c,0,0,w,h,'#f3f2ee');for(let j=0;j<21;j++){lines(c,w*.1,h*(.03+.045*j),w*(.3+.1*(j%3)),1,8,'#6a6f76');lines(c,w*.62,h*(.03+.045*j),w*.26,1,8,'#a05a50')}for(const y of [.36,.4])fill(c,w*.4,h*y,w*.12,h*.022,'#33373c');fill(c,w*.55,h*.86,w*.34,h*.03,'#c23c33')})
 cell('guide',130,130,(c,w,h)=>{fill(c,0,0,w,h,'#7d2f2c');fill(c,w*.05,h*.05,w*.9,h*.06,'#d9d2c6');for(let i=0;i<3;i++){fill(c,w*(.1+.29*i),h*.22,w*.22,h*.4,'#a94a40');lines(c,w*(.1+.29*i),h*.7,w*.2,3,8,'#d9b7ae')}})
 cell('pay',70,76,(c,w,h)=>{fill(c,0,0,w,h,'#f4f5f6');fill(c,0,0,w*.62,h,'#2a84d6');dot(c,w*.3,h*.4,12,12,'#e8f2fb');lines(c,w*.1,h*.72,w*.4,2,8,'#e8f2fb')})
 cell('notice',150,236,(c,w,h)=>{fill(c,0,0,w,h,'#f6f6f3');fill(c,0,0,w,h*.1,'#3f78c0');lines(c,w*.1,h*.15,w*.8,3,9);for(let j=0;j<8;j++)for(let i=0;i<6;i++)fill(c,w*(.1+.14*i),h*(.28+.055*j),w*.1,h*.034,['#c5533c','#3f6f9f','#d9a53c','#5f8f55','#6f6a78'][(i+j*2)%5]);for(let i=0;i<9;i++)fill(c,w*(.4+.022*i),h*.78,w*(i%2?.012:.018),h*.1,ink);lines(c,w*.1,h*.92,w*.8,2,8)})
 cell('staff',150,30,(c,w,h)=>{fill(c,0,0,w,h,'#e9e6df');lines(c,w*.1,h*.36,w*.8,1,12,'#4a4a48')})
 cell('rain',90,110,(c,w,h)=>{fill(c,0,0,w,h,'#2f86d0');fill(c,w*.08,h*.08,w*.84,h*.3,'#e9f2f8');lines(c,w*.16,h*.16,w*.6,3,8,'#2f6fb0');dot(c,w*.5,h*.66,w*.26,h*.18,'#cfe6f3')})
 cell('bagF',88,108,(c,w,h)=>{fill(c,0,0,w,h,'#e2a02c');fill(c,w*.1,h*.12,w*.8,h*.2,'#c0302c');dot(c,w*.5,h*.64,w*.3,h*.2,'#f1d27a');fill(c,w*.18,h*.4,w*.44,h*.03,'#fff3d8')})
}

// ---- 造形 -------------------------------------------------------------------
export function cafe(k,beams){
 const {box,quad,card,tube,post,within,ball,cup,shadow,random,film,mobile}=k,h=5.86,back=13.3,wall=5.37,mural=4.48,left=1.33,right=11.6
 // 床・天井・壁。壁画の前だけ厨房側へ下がる。
 const floor=(l,r,a,b)=>quad([l,.03,a],[r,.03,a],[r,.03,b],[l,.03,b],0xafb5c3,15)
 floor(wall,9.7,.1,back);floor(mural,wall,left,right);quad([mural,h,.12],[9.7,h,.12],[9.7,h,back],[mural,h,back],0x86888a)
 const side=(u,a,b,y,t,tone,kind)=>quad([u,y,a],[u,y,b],[u,t,b],[u,t,a],tone,kind),face=(d,l,r,y,t,tone,kind)=>quad([l,y,d],[r,y,d],[r,t,d],[l,t,d],tone,kind)
 face(.125,5.45,9.7,3.1,h,pine,13);within(9.7,0,PI/2,()=>quad([.1,3.1,.02],[back,3.1,.02],[back,h,.02],[.1,h,.02],pine,13))
 // 店名の壁と掲示の壁は厚さ11cmの独立した板で、壁画の入り込みはその裏まで続く。
 box(wall-.11,wall,.03,3.02,.12,1.7,oak,13);box(wall-.11,wall,.03,3.02,11.05,12.58,oak,13);side(wall,12.58,back,.03,3.02,0xeceae5,0)
 side(mural,left,right,3.02,h,0xb4b6b4,0);side(mural,left,right,.03,1.017,oak,13);side(wall-.12,.12,left,3.1,h,0xb4b6b4,0);side(wall-.12,right,back,3.02,h,0xb4b6b4,0)
 for(const [d,r] of [[left,wall-.02],[right,4.8]])face(d,mural,r,.03,3.02,oak,13)
 face(right,4.8,wall-.11,.03,2.5,0x15130f,0);face(right,4.8,wall-.11,2.5,3.02,oak,13);for(const d of [left,right])face(d,mural,wall,3.02,h,0xb4b6b4,0)
 if(!mobile)for(let i=0;i<22;i++)side(wall+.003,12.6,back,.06+i*.14,.066+i*.14,0xbfc0bd,0)
 beams(k,wall,9.7,back,h)
 // 壁画と、上を照らす光。
 within(mural+.02,left+.01,PI/2,()=>{quad([0,1.017,0],[10.25,1.017,0],[10.25,3.0,0],[0,3.0,0],0xffffff,2,'mural');box(0,10.25,3.02,3.04,-.12,-.06,0xffdf9f,4)})
 // 入口側の店名の壁。青白の帯が縦に通る。
 within(wall+.012,.2,PI/2,()=>{
  for(const [y,t] of [[.05,1.5],[1.5,3.0]])quad([.56,y,-.004],[.64,y,-.004],[.64,t,-.004],[.56,t,-.004],0xffffff,2,'strapV')
  // 厚み3cmの切文字を壁から2cm浮かせる
  const S=.000745,X=a=>.91+(a-769)*S,Y=b=>1.67-(b-574)*S
  for(const [w,p] of letters){
   const q=smooth(p,mobile?2:4),r=w*S/2,side=q.map((o,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],e=b[0]-a[0],f=b[1]-a[1],l=Math.hypot(e,f)||1;return [f/l*r,e/l*r]})
   const at=(i,z,d)=>[X(q[i][0])+z*side[i][0],Y(q[i][1])+z*side[i][1],d]
   for(let i=1;i<q.length;i++){quad(at(i-1,-1,-.05),at(i,-1,-.05),at(i,1,-.05),at(i-1,1,-.05),0xf8f8f5,8);for(const z of [-1,1])quad(at(i-1,z,-.05),at(i,z,-.05),at(i,z,-.02),at(i-1,z,-.02),0xd9d6cf,0)}
   for(const i of [0,q.length-1]){const n=8,o=[X(q[i][0]),Y(q[i][1])];for(let j=0;j<n;j+=2){const g=m=>[o[0]+r*Math.cos(m*2*PI/n),o[1]+r*Math.sin(m*2*PI/n),-.0502];quad([...o,-.0502],g(j),g(j+1),g(j+2),0xf8f8f5,8)}}
  }})
 within(wall+.012,11.05,PI/2,()=>card(.625,1.28,-.01,.59,.42,'townNote',2))
 // カウンター。横張りの木、丸太の小口、足元の光。
 within(6.555,2.7,PI/2,()=>{
  box(0,7.2,.12,1.0,0,.67,oak,22,'tkl');box(-.02,7.22,1.0,1.04,-.02,.7,0xdcc094,8);box(.05,7.15,.03,.12,.08,.62,0x3a3128,0,'b');box(.1,7.1,.1,.118,.02,.05,0xffdc9a,4)
  for(let j=0;j<7;j++)for(let i=0;i<5;i++)quad([-.004,.12+j*.126,.67-i*.134],[-.004,.12+j*.126,.67-(i+1)*.134],[-.004,.12+(j+1)*.126,.67-(i+1)*.134],[-.004,.12+(j+1)*.126,.67-i*.134],[0xffffff,0xe9dcc8,0xf6ead6][(i+j)%3],2,'log')
  quad([7.204,.12,0],[7.204,.12,.67],[7.204,1,.67],[7.204,1,0],oak,22)
  for(const x of [.09,2.43,4.78,7.12]){quad([x-.045,.1,-.008],[x+.045,.1,-.008],[x+.045,1.045,-.008],[x-.045,1.045,-.008],0xffffff,2,'strapV');quad([x-.045,1.046,-.02],[x+.045,1.046,-.02],[x+.045,1.046,.69],[x-.045,1.046,.69],0xffffff,2,'strapV')}
  // 端末と決済機
  for(const x of [.84,1.86,2.95,3.88]){box(x-.16,x+.16,1.04,1.07,.2,.42,0x1b1c1f,8);quad([x+.17,1.08,.42],[x-.17,1.08,.42],[x-.17,1.24,.24],[x+.17,1.24,.24],0x202226,8);quad([x-.17,1.075,.415],[x+.17,1.075,.415],[x+.17,1.235,.235],[x-.17,1.235,.235],0x26282c,8);box(x-.36,x-.24,1.04,1.11,.1,.24,0xeeeeea,8);box(x+.24,x+.32,1.04,1.08,.1,.22,0x232428,8)}
  for(const x of [.9,2.04,3.37,4.43])quad([x-.16,.036,-.05],[x+.16,.036,-.05],[x+.16,.036,-.3],[x-.16,.036,-.3],0xffffff,11,'foot')
 })
 // 背面の作業台、カップの棚2台、ソフトクリーム機2台
 // 両端は低い灰色の壁と開き戸で客席から仕切る。
 for(const [d,e] of [[2.63,2.7],[9.9,9.97]]){box(mural,5.52,.03,.97,d,e,0x9b9da2,0);box(5.53,5.86,.12,.93,d+.02,d+.05,0xb3b7bd,1)}
 within(5.13,2.72,PI/2,()=>{
  box(0,7.15,.03,.9,0,.62,0xa9acad,1,'k');for(let i=1;i<9;i++)box(i*.84-.004,i*.84+.004,.1,.86,-.004,0,0x5f6365,0,'k')
  for(const x of [2.03,2.82]){box(x,x+.47,1.12,1.62,.1,.55,oak,13);quad([x+.03,1.16,.095],[x+.44,1.16,.095],[x+.44,1.59,.095],[x+.03,1.59,.095],0xffffff,2,'cups');box(x+.02,x+.45,.9,1.12,.08,.5,0xb9bcbd,1);for(const [s,y] of [[-.05,1.3],[-.05,1.16],[.52,1.3],[.52,1.16]])tube([x+s,y,.05],[x+s,y,.35],.055,0xeef0ee,8,10)}
  for(const x of [5.6,6.45]){box(x,x+.62,.9,1.36,.08,.6,0xb4b6b5,1);box(x+.03,x+.59,1.22,1.33,.05,.08,0x1a1b1e,8);for(let i=0;i<5;i++)box(x+.1+i*.09,x+.14+i*.09,1.26,1.28,.045,.05,i%2?0x7fd0e8:0xf0f0ec,4,'k');for(const s of [.2,.42]){tube([x+s,1.12,.07],[x+s,1.12,.0],.075,0xc4c6c5,1,12);tube([x+s,1.12,-.001],[x+s,1.12,-.004],.05,0x17181a,0,12)}for(const s of [.17,.45])tube([x+s,1.36,.34],[x+s,1.42,.34],.13,0x1c1d1f,8,12);box(x+.08,x+.54,.92,.96,-.06,.1,0xc4c6c5,1)}
 })
 // 献立板2枚。青白の帯で吊る。
 within(5.65,2.66,PI/2,()=>{for(let i=0;i<2;i++){const x=i*1.25;box(x-.02,x+1.23,2.19,2.22,.29,.34,oak,0);box(x-.02,x+1.23,2.71,2.735,-.02,.03,oak,0);quad([x,2.22,.32],[x+1.21,2.22,.32],[x+1.21,2.71,0],[x,2.71,0],0xffffff,5,i?'menuB':'menuA');quad([x,2.22,.332],[x+1.21,2.22,.332],[x+1.21,2.71,.012],[x,2.71,.012],oak,0);for(const s of [.1,1.11])box(x+s-.025,x+s+.025,2.72,3.0,.0,.01,0x5f92e0,0)}})
 for(const [n,d] of [['1',3.71],['2',4.79],['3',6.04],['4',7.06]]){post(6.56,d,2.22,3.0,.006,0x1c1d1f);box(6.46,6.66,2.09,2.115,d-.05,d+.05,oak,0);box(6.535,6.585,2.115,2.23,d-.03,d+.03,0x1c1d1f,8);within(6.62,d-.01,0,()=>card(0,2.115,0,.09,.12,'num'+n,11))}
 // 天井の木の羽板。カウンターの上だけ、壁から客席側へ張り出す。
 for(let i=0;i<(mobile?22:44);i++){const d=.87+i*(mobile?.5:.25);box(d<left||d>right?wall-.11:mural+.01,6.76,2.98,3.12,d-.017,d+.017,oak,23)}
 // 丸太の足と青い継手の高机。
 const stool=(x,d,s=.02)=>{box(x-.155,x+.155,.7,.725,d-.155,d+.155,0x17181b,8);box(x-.045,x+.045,.7255,.727,d-.012,d+.012,0x3a3c40,0,'b');for(const a of [-1,1])for(const b of [-1,1])tube([x+a*.13,.7,d+b*.13],[x+a*.19,.03,d+b*.19],.017,0x17181b,8,mobile?4:6,false);for(const y of [.27])for(const a of [-1,1]){tube([x-.172,y,d+a*.172],[x+.172,y,d+a*.172],.008,0x17181b,8,4,false);tube([x+a*.172,y,d-.172],[x+a*.172,y,d+.172],.008,0x17181b,8,4,false)}shadow(x,d,.3,.3)}
 const bench=(l,r,a,b,rail)=>{const top=0xe2cba2; // 天板と、両端・中央の脚
  box(l,r,.92,.965,a,b,top,23);if(rail)box(l,l+.025,.965,1.04,a,b,top,23)
  const e=.08,n=b-a>3?3:b-a>2.2?2:1,legs=Array.from({length:n+1},(_,i)=>a+e+(b-a-2*e)*i/n)
  for(const d of legs){for(const x of [l+.055,r-.055]){tube([x,.05,d],[x,.92,d],.03,0xe6cda3,0,8);for(const y of [.05,.42,.84])tube([x,y,d],[x,y+.085,d],.046,joint,8,8);tube([x,.03,d],[x,.05,d],.062,joint,8,8)}for(const y of [.46,.88])tube([l+.055,y,d],[r-.055,y,d],.026,y>.8?joint:0xe6cda3,0,6)}
  tube([l+.055,.46,legs[0]],[l+.055,.46,legs.at(-1)],.024,0xe6cda3,0,6)
 }
 // 長さ4.2mの高机が2台、間を0.9mあけて並ぶ。椅子は0.41m間隔で10脚ずつ。
 for(const [a,b] of [[1.73,5.93],[6.83,10.97]]){bench(7.61,7.9,a,b,true);const n=mobile?5:10;for(let i=0;i<n;i++)stool(8.06,a+.26+i*(b-a-.5)/(n-1));if(!mobile)for(const z of [.12,.37,.63,.88])box(7.72,7.8,.9655,.968,a+(b-a)*z-.09,a+(b-a)*z+.09,0x3a3c40,0,'b')}
 // 窓際の木柱・筋交い・小机・吊り鉢
 const pillars=[.3,1.21,3.59,5.97,8.33,10.74,13.12]
 for(const d of pillars)box(9.28,9.6,.03,h,d-.1,d+.1,pine,23,'tb')
 for(const [a,b] of [[1.31,3.49],[6.07,8.23]])for(const s of [0,1]){const p=s?a:b,q=s?b:a,x=9.4+s*.08;for(const [u,v] of [[-.07,.07]])quad([x,.05,p+u],[x,.05,p+v],[x,3.0,q+v],[x,3.0,q+u],0xcb9c62,13);quad([x-.05,.05,p-.07],[x,.05,p-.07],[x,3.0,q-.07],[x-.05,3.0,q-.07],0xb98a52,13);quad([x-.05,.05,p+.07],[x,.05,p+.07],[x,3.0,q+.07],[x-.05,3.0,q+.07],0xb98a52,13);quad([x-.05,.05,p-.07],[x-.05,.05,p+.07],[x-.05,3.0,q+.07],[x-.05,3.0,q-.07],0xcb9c62,13)}
 for(const [a,b] of [[1.42,3.4],[3.8,5.78],[6.18,8.06],[8.45,10.4]]){bench(9.25,9.6,a,b);const n=mobile?2:4;for(let i=0;i<n;i++)stool(9.17,a+.26+i*(b-a-.52)/(n-1))}
 const ivy=(x,y,d,w,n)=>{ // 箱の鉢から垂れるつる
  box(x-.09,x+.09,y,y+.14,d-w/2,d+w/2,0xd9b880,0);for(const e of [d-w*.4,d+w*.4])box(x-.003,x+.003,y+.14,y+1.1,e-.003,e+.003,0x8b8d8e,1,'tb')
  for(let i=0;i<n;i++){const a=random()*6.28,r=.06+.24*random(),s=.02+.02*random(),u=x+r*Math.cos(a)*.7,v=d+(random()-.5)*w*1.35,z=y+.2-.62*random()*random()*(1+r)+.1*random(),t=random()*3.1,g=[0x5f9a3e,0x7db34c,0x47792f,0x94c25c][i%4];quad([u-s*Math.cos(t),z,v-s*Math.sin(t)],[u,z-s*.9,v+.02],[u+s*Math.cos(t),z+.01,v+s*Math.sin(t)],[u,z+s*.7,v-.02],g,8)}
 }
 const leaves=mobile?30:104;for(const [d,y] of [[2.0,2.13],[2.79,1.86],[3.38,2.13],[3.81,1.86],[5.3,2.13],[6.7,1.86],[7.7,2.13],[9.0,1.86],[10.0,2.13]])ivy(9.1,y,d,.6,leaves)
 for(let i=0;i<4;i++)ivy(6.0+i*.98,2.98,back-.16,.5,leaves)
 // 牛乳缶の吊り照明。胴の輪、肩、口、取っ手2つ。
 for(const [x,d,y] of [[7.96,2.15,2.35],[8.7,3.98,2.42],[7.96,4.89,2.35],[8.68,6.42,2.35],[7.96,8.03,2.35],[8.68,8.95,2.35],[7.96,11.08,2.35]]){
  const c=0x7f9384,n=mobile?9:16;tube([x,y,d],[x,y+.5,d],.17,c,21,n,false);tube([x,y+.5,d],[x,y+.6,d],.17,c,21,n,false,.115);tube([x,y+.6,d],[x,y+.7,d],.115,c,21,n,true,.13)
  for(let i=0;i<(mobile?2:6);i++)tube([x,y+.03+i*.085,d],[x,y+.036+i*.085,d],.1735,0x93a597,1,n,false)
  tube([x,y+.012,d],[x,y+.016,d],.155,0xffefc6,4,n,true);ball(x,y+.1,d,.05,0xfff2cf,4,.06,8);for(const s of [-1,1]){tube([x+s*.12,y+.62,d],[x+s*.19,y+.55,d],.009,0xb7bfb8,1,5);tube([x+s*.19,y+.55,d],[x+s*.17,y+.44,d],.009,0xb7bfb8,1,5)}tube([x,y+.7,d],[x,h-.5,d],.007,0x1c1d1f,0,5)
 }
 // 奥の「Lawson's History」と返却口
 face(back-.02,wall,9.7,.03,h,pine,13);quad([5.7,1.04,back-.05],[9.22,1.04,back-.05],[9.22,3.01,back-.05],[5.7,3.01,back-.05],0xffffff,2,'history');box(5.7,9.22,3.04,3.06,back-.14,back-.08,0xffdf9f,4)
 box(5.66,9.52,.97,1.0,12.9,back-.04,0x8a6f4c,23);for(const x of [8.62,9.42]){tube([x,.05,12.96],[x,.97,12.96],.03,0xe6cda3,0,8);for(const y of [.05,.89])tube([x,y,12.96],[x,y+.08,12.96],.045,joint,8,8)}for(const x of [8.75,9.15])stool(x,12.86)
 // 返却台は突き当たりの「Lawson's History」の下。角に灰色の金物が付く木の箱（口の形は写真で読めないので省く）。
 box(6.1,8.33,.03,.89,12.82,13.2,oak,22);for(const x of [6.1,8.29])box(x-.004,x+.044,.03,.894,12.812,13.2,0xa9adb3,1)
 // 入口の牛乳缶の鉢と、手前の観葉植物
 tube([5.68,.03,.5],[5.68,.42,.5],.17,0x55665a,21,12);tube([5.68,.42,.5],[5.68,.52,.5],.17,0x55665a,21,12,false,.12);for(let i=0;i<(mobile?9:20);i++){const a=i*2.4,r=.3+.32*((i*.37)%1),x=5.68+r*Math.cos(a)*.55+.05,d=.5+r*Math.sin(a)*.7,y=.78+.5*((i*.61)%1);tube([5.68,.5,.5],[(x+5.68)/2,y+.12,(d+.5)/2],.006,0x4a6b35,8,4,false);for(let j=0;j<(mobile?3:6);j++){const t=j/6,u=(x+5.68)/2+(x-5.68)/2*t,v=(d+.5)/2+(d-.5)/2*t,z=y+.12-.22*t*t;quad([u,z,v],[u+.02,z+.01,v+.03],[u-.14*Math.sin(a)+.03,z-.05,v+.14*Math.cos(a)],[u-.14*Math.sin(a),z-.06,v+.13*Math.cos(a)],i%2?0x3f6b35:0x55843f,8);quad([u,z,v],[u+.02,z+.01,v-.03],[u+.14*Math.sin(a)+.03,z-.05,v-.14*Math.cos(a)],[u+.14*Math.sin(a),z-.06,v-.13*Math.cos(a)],i%2?0x4a7a3d:0x3f6b35,8)}}
 // 銀色の風管と空調
 tube([6.76,3.53,4.38],[6.76,3.6,11.2],.125,0xc3c8ca,1,mobile?7:12);tube([6.76,3.53,4.38],[5.75,3.5,5.1],.125,0xc3c8ca,1,mobile?7:12);k.ball(6.76,3.53,4.38,.128,0xc3c8ca,1);for(const d of [3.33,7.5]){box(7.98,8.93,2.98,3.3,d-.45,d+.45,0x9da2a4,1);box(7.95,8.96,2.93,2.98,d-.5,d+.5,0x1b1c1f,8);for(const [a,b] of [[-.36,0],[.36,0],[0,-.36],[0,.36]])box(8.455+a-(a?.03:.3),8.455+a+(a?.03:.3),2.924,2.93,d+b-(b?.03:.3),d+b+(b?.03:.3),0x34363a,0,'t')}tube([7.9,3.5,5.7],[7.9,3.78,5.7],.17,0x141517,8,12);box(7.6,9.2,3.84,3.88,5.68,5.72,0x9a9d9e,1)
}
