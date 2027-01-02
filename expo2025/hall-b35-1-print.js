// B35-1 スシロー未来型万博店。案内板・画面・番号札の描画。
// 文言は会期中の実写で読めたものだけを使い、読めない行は入れない。写真、キャラクター、映像作品は写さない。
const {PI,sin,cos,floor}=Math
const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',serif='"Hiragino Mincho ProN","Noto Serif JP","Yu Mincho",serif'
const fill=(c,w,h,k)=>{c.fillStyle=k;c.fillRect(0,0,w,h)}
function text(c,s,x,y,n,k='#2b2420',{bold=700,font=sans,align='center',max}={}){c.font=`${bold} ${n}px ${font}`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=k;max?c.fillText(s,x,y,max):c.fillText(s,x,y)}
function round(c,x,y,w,h,r,k,line,t=2){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();if(k){c.fillStyle=k;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=t;c.stroke()}}
const disc=(c,x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=k;c.fill()}
const oval=(c,x,y,a,b,k,t=0)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fillStyle=k;c.fill()}
function random(seed){return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
function wood(c,w,h,k='#e2c39a'){fill(c,w,h,k);const r=random(77);c.lineWidth=1.2;for(let i=0;i<h/7;i++){const y=r()*h,a=4+9*r();c.strokeStyle=`rgba(150,105,60,${.08+.14*r()})`;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+a,w*.6,y-a,w,y+a*.4);c.stroke()}}
// 板の縁に見える菱形の帯。配色は受付が桃色、棚が青。
function tiles(c,x,y,w,h,colors,s=17){const r=random(31);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let j=-1;j<h/s*2+1;j++)for(let i=-1;i<w/s+1;i++){const u=x+(i+(j%2?.5:0))*s,v=y+j*s*.5;c.beginPath();c.moveTo(u,v-s*.5);c.lineTo(u+s*.5,v);c.lineTo(u,v+s*.5);c.lineTo(u-s*.5,v);c.closePath();c.fillStyle=colors[floor(r()*colors.length)];c.fill();c.strokeStyle='#fff';c.lineWidth=1.4;c.stroke()}c.restore()}
const badge=(c,n,x,y,r)=>{disc(c,x,y,r,'#2b2420');text(c,n,x,y+1,r*1.35,'#f1ddbf')}
// 白地に赤い市松の縁を持つ皿と、握り・軍艦のおおよその形。
function plate(c,x,y,s,kind){
 oval(c,x,y,s,s*.52,'#f7f7f9');c.lineWidth=s*.09
 for(let i=0;i<16;i++){const a=.35+i*.152;c.strokeStyle=i%2?'#c32a35':'#f3d9dc';c.beginPath();c.ellipse(x,y,s*.91,s*.45,0,a,a+.152);c.stroke()}
 c.lineWidth=1;c.strokeStyle='#d5d8de';c.beginPath();c.ellipse(x,y,s*.72,s*.36,0,0,2*PI);c.stroke()
 if(!kind)return
 if(kind[0]==='g'){for(const d of [-.24,.12]){c.fillStyle='#1d2b22';c.fillRect(x+(d-.14)*s,y-s*.26,s*.30,s*.28);oval(c,x+(d+.01)*s,y-s*.26,s*.16,s*.09,kind.slice(1))}return}
 oval(c,x,y-s*.03,s*.40,s*.17,'#fbfaf4',.18);oval(c,x,y-s*.12,s*.45,s*.16,kind.slice(1),.18)
 c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=s*.03;for(const d of [-.2,0,.2]){c.beginPath();c.moveTo(x+(d-.05)*s,y-s*.22);c.lineTo(x+(d+.05)*s,y-s*.03);c.stroke()}
}
const menu=[['大とろの塩炙り','','n#d98f86'],['飲めるサーモン','','n#e59a6c'],['陸上育ちの','かわハギ','n#e8e2d6'],['陸上育ちの','ピカーラうなぎ','n#5a3524'],['陸上育ちの','泉南あなご','n#c99b5c'],['まるでシーフード','な軍艦3貫','g#dd8a4a'],['大豆メンチカツ','包み','n#c9b78e']]
// デジローの注文画面。海と緑の背景に皿が並ぶ配置と、下段の操作欄。
export function order(c,w,h){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1fb2e0');g.addColorStop(.5,'#63d6ec');g.addColorStop(1,'#2c9fae');c.fillStyle=g;c.fillRect(0,0,w,h)
 const r=random(5)
 c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=3;for(let i=0;i<9;i++){const x=w*(.2+.6*r()),y=h*.28*r();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+60,y-6,x+150,y+3);c.stroke()}
 for(let i=0;i<620;i++){const x=w*r(),edge=h*(.98-.80*Math.abs(x/w-.5)**.8),y=edge*(.72+.5*r());if(y<h*.16)continue;const q=r();c.fillStyle=['#1f8a3c','#37a83f','#0f6a38','#63c24a','#188a5c'][floor(q*5)];oval(c,x,y,4+9*r(),2+5*r(),c.fillStyle,PI*r())}
 const s=w/9.15
 menu.forEach(([a,b,k],i)=>{const x=s*(1.02+i*1.185),y=h*.55;plate(c,x,y,s*.47,k);round(c,x-s*.41,y+h*.085,s*.82,h*.175,3,'rgba(252,252,250,.95)');if(b){text(c,a,x,y+h*.13,h*.044,'#2b2b2b',{font:serif,bold:600,max:s*.78});text(c,b,x,y+h*.195,h*.044,'#2b2b2b',{font:serif,bold:600,max:s*.78})}else text(c,a,x,y+h*.155,h*.044,'#2b2b2b',{font:serif,bold:600,max:s*.78})})
 const y=h*.835,H=h*.15
 const slots=(x,flip)=>{round(c,x,y,w*.205,H,6,'#f0e4c8','#c9ab74');const b=flip?x+4:x+w*.205-w*.034;round(c,b,y+4,w*.03,H-8,4,'#a98b80');text(c,'注文',b+w*.015,y+H*.32,h*.043,'#fff');text(c,'する',b+w*.015,y+H*.62,h*.043,'#fff');for(let i=0;i<4;i++){const u=x+(flip?w*.055:w*.022)+i*w*.041;disc(c,u,y+H*.38,H*.27,'#e6c88b');round(c,u-w*.016,y+H*.52,w*.032,H*.34,2,'#b79a8c')}}
 slots(w*.185,false);slots(w*.61,true)
 round(c,w*.395,y,w*.21,H,6,'#f5eedb','#c9ab74')
 for(const x of [.400,.572]){round(c,w*x,y+4,w*.028,H-8,3,'#e6f4f5','#8fc3c9',1);['商品','メニュー','を開く'].forEach((t,i)=>text(c,t,w*(x+.014),y+H*(.26+.22*i),h*.026,'#35575c'))}
 const key=(x,d,j,t,k)=>{round(c,w*x,y+4+j*(H*.46),w*d,H*.40,3,k,'#c4b48e',1);text(c,t,w*(x+d/2),y+4+j*H*.46+H*.21,h*.032,'#40372a',{max:w*d*.92})}
 key(.432,.055,0,'すしナビ','#fdfdf8');key(.490,.078,0,'注文履歴・会計','#f2c945');key(.432,.043,1,'設定変更','#fdfdf8');key(.478,.043,1,'Language','#e6f4f5');key(.524,.044,1,'スタッフ','#f4e3a5')
}
// 37番席だけは、来店記に写る言語選択の赤い画面にする。
export function seat37(c,w,h){
 fill(c,w,h,'#a5121f');c.strokeStyle='rgba(90,0,10,.35)';c.lineWidth=2;for(let i=-10;i<40;i++){c.beginPath();c.moveTo(i*30,0);c.lineTo(i*30+h,h);c.moveTo(i*30+h,0);c.lineTo(i*30,h);c.stroke()}
 round(c,w*.29,-8,w*.42,h*.42+8,6,'#f6f6f8');text(c,'37',w*.47,h*.20,h*.30,'#a5121f',{font:serif});text(c,'番席',w*.61,h*.25,h*.12,'#2b1c1c',{font:serif})
 text(c,'言語を選択してください。/ Please select a language.',w*.5,h*.485,h*.052,'#fff')
 ;['日本語','English','中文','한국어'].forEach((t,i)=>{round(c,w*(.31+.098*i),h*.54,w*.088,h*.10,4,'#fbf7f0');text(c,t,w*(.354+.098*i),h*.59,h*.055,'#3a2a26')})
 round(c,w*.31,h*.685,w*.19,h*.11,4,'#e9b89b');text(c,'言語を選択して次へ',w*.405,h*.74,h*.052,'#fff')
 text(c,'No Pork No Lard',w*.61,h*.70,h*.034,'#fff');text(c,'全商品 豚肉・豚油の使用をしておりません',w*.61,h*.75,h*.032,'#fff',{max:w*.18})
 round(c,w*.29,h*.84,w*.42,h*.2,6,'#f6f6f8');text(c,'案内札(兼)お会計札は手元にございますか？',w*.53,h*.90,h*.045,'#a5121f');text(c,'お会計の際に必要になります',w*.53,h*.96,h*.045,'#a5121f')
}
// 店の考えを伝える画面。背景の写真構成は写さず、水色の面と菱形だけにする。
export function message(c,w,h){
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0c86c4');g.addColorStop(.5,'#2fc4dc');g.addColorStop(1,'#1a9fd0');c.fillStyle=g;c.fillRect(0,0,w,h)
 const r=random(9);for(let i=0;i<34;i++){const x=w*r(),y=h*r(),s=h*(.05+.24*r());c.beginPath();c.moveTo(x-s,y);c.lineTo(x,y-s*.75);c.lineTo(x+s,y);c.lineTo(x,y+s*.75);c.closePath();c.fillStyle=['rgba(255,255,255,.12)','rgba(8,90,170,.20)','rgba(120,235,235,.20)'][floor(3*r())];c.fill()}
 const line=(s,y,n,k)=>{c.font=`700 ${n}px ${sans}`;const m=c.measureText(s).width;c.fillStyle='rgba(255,255,255,.92)';c.fillRect(w*.21-6,y-n*.72,m+12,n*1.44);text(c,s,w*.21,y,n,k,{align:'left'})}
 line('スシローは、',h*.27,h*.095,'#174a3c');line('水産の知恵と技術をあつめて、',h*.45,h*.095,'#174a3c');line('すしの未来をつくっていく。',h*.63,h*.095,'#174a3c');line('Sushiro is shaping the future of sushi culture',h*.79,h*.05,'#174a3c')
}
function strip(c,w,y,n,k,parts){
 c.font=`700 ${n}px ${sans}`;const m=parts.map(p=>c.measureText(p[0]).width),all=m.reduce((a,b)=>a+b,0),f=Math.min(1,w*.96/all);let x=(w-all*f)/2
 parts.forEach(([t,red],i)=>{const d=m[i]*f;if(red){c.fillStyle='#b3262c';c.fillRect(x,y-n*.62,d,n*1.24)}text(c,t,x,y,n,red?'#fff':k,{align:'left',max:Math.max(1,d)});x+=d})
}
export const notices={
 // 赤い地の語は実写のとおり。parts は [文字, 赤地か]。
 blue(c,w,h){fill(c,w,h,'#14718f');strip(c,w,h*.34,h*.36,'#fff',[['システムの都合上、個別でのお会計は',0],['お断り',1],['しております。ご了承ください。',0]]);strip(c,w,h*.74,h*.25,'#fff',[['Due to system limitations, ',0],['we are unable to accept individual payments.',1],[' Thank you for your understanding.',0]])},
 yellow(c,w,h){fill(c,w,h,'#d3a01c');strip(c,w,h*.34,h*.36,'#4a2c10',[['注文品は、',0],['前後',1],['に届くことや、',0],['“到着済み”',1],['と表示されてから到着までお時間がかかる場合がございます。',0]]);strip(c,w,h*.74,h*.25,'#4a2c10',[['Ordered items may arrive ',0],['separately',1],[' or may take some time to arrive after being shown as ',0],['“arrived.”',1]])},
 maker(c,w,h){c.beginPath();c.moveTo(2,h*.2);c.lineTo(h*.9,h*.2);c.lineTo(h*.46,h*.85);c.closePath();c.fillStyle='#3a2c20';c.fill();text(c,'TERAOKA',w*.58,h*.54,h*.72,'#3a2c20',{max:w*.76})}
}
// 受け台の小さな札。実写で読める行だけを入れ、絵とコードは入れない。
export const care={
 delivery(c,w,h){fill(c,w,h,'#f7f4ec');c.fillStyle='#c3272f';c.fillRect(0,0,w*.68,h*.24);text(c,'ご注文商品のお届けに関して',w*.34,h*.12,h*.13,'#fff',{max:w*.64});text(c,'・専用レーンでお届けします。',w*.03,h*.40,h*.11,'#2b2420',{align:'left',max:w*.62});text(c,'・到着時には音声と画面表示で',w*.03,h*.58,h*.11,'#2b2420',{align:'left',max:w*.62});text(c,'お知らせします。',w*.07,h*.74,h*.11,'#2b2420',{align:'left',max:w*.58});c.fillStyle='#e9b52e';c.fillRect(w*.70,0,w*.30,h)},
 stop(c,w,h){fill(c,w,h,'#f7f4ec');text(c,'完全に停止してからご注文品をお取りください。',w*.04,h*.16,h*.13,'#c3272f',{align:'left',max:w*.92});text(c,'ご注文品を取るとき以外は手を入れないでください。',w*.04,h*.34,h*.13,'#2b2420',{align:'left',max:w*.92});text(c,'レバーをまわすとお湯が出ます。',w*.34,h*.70,h*.13,'#2b2420',{align:'left',max:w*.62})}
}
export const pots={
 wasabi(c,w,h){fill(c,w,h,'#1d1916');text(c,'わさび',w/2,h*.45,h*.26,'#d9cbb4',{font:serif});text(c,'Wasabi',w/2,h*.70,h*.13,'#d9cbb4',{font:serif})},
 gari(c,w,h){fill(c,w,h,'#1d1916');text(c,'がり',w/2,h*.45,h*.28,'#d9cbb4',{font:serif});text(c,'Pickled ginger',w/2,h*.70,h*.12,'#d9cbb4',{font:serif,max:w*.8})}
}
// 席番号札。列ごとの色は、会期中の来店記と施工会社の実績写真に写る組を使う。
export const plateColors={1:'#6fa9bd',2:'#b9674f',3:'#3f8f92',4:'#8a6570',5:'#a98a3a',6:'#8c9a45'}
export const number=n=>(c,w,h)=>{fill(c,w,h,plateColors[floor(n/10)]);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(0,0,w,h*.06);text(c,String(n),w/2,h*.53,h*.58,'#f6f3ec');for(const [x,y]of [[.08,.08],[.92,.08],[.08,.92],[.92,.92]])disc(c,w*x,h*y,w*.03,'rgba(40,30,25,.45)')}
export const tag=n=>(c,w,h)=>{fill(c,w,h,'#1c1b1b');text(c,String(n),w/2,h*.54,h*.62,'#f4f2ec')}
export function reception(c,w,h){
 fill(c,w,h,'#f6eef0');tiles(c,0,0,w,h*.12,['#eab9c6','#f3dbe1','#d98ba0','#f7eff1','#c9778f']);tiles(c,w*.955,0,w*.045,h,['#eab9c6','#f3dbe1','#d98ba0','#f7eff1','#c9778f'])
 c.save();round(c,0,h*.09,w*.955,h*.91,8);c.clip();c.translate(0,h*.09);wood(c,w*.955,h*.91);c.restore()
 badge(c,'1',w*.18,h*.36,h*.105);text(c,'受付',w*.41,h*.36,h*.20);text(c,'RECEPTION',w*.32,h*.555,h*.075)
 text(c,'満員時は自動アナウンスとモニターでお呼びします',w*.335,h*.72,h*.062,'#2b2420',{max:w*.60});text(c,'When the seats are full, we will call you by automatic',w*.335,h*.83,h*.042,'#2b2420',{bold:500,max:w*.60});text(c,'announcement and monitor.',w*.335,h*.895,h*.042,'#2b2420',{bold:500,max:w*.60})
 text(c,'席番号のご案内',w*.80,h*.19,h*.058)
 const x=w*.675,y=h*.25,W=w*.25,H=h*.68;c.strokeStyle='#3a2f28';c.lineWidth=3;c.strokeRect(x,y,W,H)
 for(let i=0;i<3;i++){const u=x+W*(.19+.31*i);c.beginPath();c.moveTo(u,y);c.lineTo(u,y+H);c.stroke()}
 ;[6,5,4,3,2,1].forEach((r,i)=>{const u=x+W*(.19+.31*floor(i/2)+(i%2?.085:-.085));for(let k=1;k<8;k++){const v=y+H*(k-.5)/7.2;c.fillStyle='#b98565';c.fillRect(u-W*.062,v-H*.052,W*.124,H*.104);text(c,`${r}${k}`,u,v+1,H*.078,'#fff')}})
}
export function guidance(c,w,h){
 fill(c,w,h,'#f4f3f2');tiles(c,w*.06,h*.02,w*.90,h*.10,['#e2a08c','#f2d6cb','#c96f5a','#f6ebe6'],15);tiles(c,w*.90,0,w*.10,h*.94,['#e2a08c','#f2d6cb','#c96f5a','#f6ebe6'],15)
 c.save();round(c,w*.06,h*.10,w*.86,h*.82,8);c.clip();c.translate(w*.06,h*.10);wood(c,w*.86,h*.82);c.restore()
 badge(c,'2',w*.18,h*.27,h*.085);text(c,'座席案内',w*.54,h*.27,h*.15);text(c,'SEAT GUIDANCE',w*.48,h*.43,h*.075)
 ;['お呼出し番号札のQRコードを','リーダーにかざして下さい','座席番号をご確認ください'].forEach((t,i)=>text(c,t,w*.49,h*(.55+.085*i),h*.062))
 text(c,'Scan the QR code of your ticket number.',w*.49,h*.815,h*.040,'#2b2420',{bold:500});text(c,'Please check your table number.',w*.49,h*.87,h*.040,'#2b2420',{bold:500})
}
// 発券画面。223組は会期中の来店記に写る一時点の表示。
export function ticket(c,w,h){
 fill(c,w,h,'#dfe6f2');c.fillStyle='#3a4a7c';c.fillRect(0,0,w,h*.13);['日本語','ENGLISH','中文(简体)','한국어'].forEach((t,i)=>text(c,t,w*(.09+.155*i),h*.065,h*.045,'#fff',{max:w*.14}))
 round(c,w*.04,h*.18,w*.58,h*.30,6,'#fafbfe','#3a4a7c',3);text(c,'現在の待ち組数',w*.33,h*.24,h*.066,'#26335f');text(c,'223組',w*.33,h*.37,h*.13,'#26335f')
 text(c,'人数を選択してください',w*.33,h*.55,h*.055,'#26335f');['1','2','3','4','5','6','7+'].forEach((t,i)=>{round(c,w*(.045+.082*i),h*.60,w*.072,h*.10,4,'#f8f2c8','#c7b65f',1);text(c,t,w*(.081+.082*i),h*.652,h*.06,'#4a4320')})
 round(c,w*.19,h*.75,w*.28,h*.10,5,'#5b78c4');text(c,'発券',w*.33,h*.80,h*.068,'#fff');round(c,w*.04,h*.89,w*.27,h*.085,4,'#b84a52');text(c,'スタッフ呼び出し',w*.175,h*.933,h*.042,'#fff');round(c,w*.335,h*.89,w*.30,h*.085,4,'#b84a52');text(c,'お呼び出し時、ご不在のお客様',w*.485,h*.933,h*.036,'#fff',{max:w*.28})
 c.fillStyle='#1f222b';c.fillRect(w*.67,h*.13,w*.33,h*.87);c.beginPath();c.moveTo(w*.715,h*.18);c.lineTo(w*.735,h*.235);c.lineTo(w*.695,h*.235);c.closePath();c.fillStyle='#e8c04a';c.fill();text(c,'只今ご提供できない',w*.865,h*.19,h*.036,'#f4f4f4',{max:w*.24});text(c,'商品がございます',w*.865,h*.235,h*.036,'#f4f4f4',{max:w*.24});round(c,w*.69,h*.29,w*.29,h*.66,3,'#e8ebf4');c.strokeStyle='#b7bfd4';c.lineWidth=1;for(let i=1;i<10;i++){c.beginPath();c.moveTo(w*.69,h*(.29+.066*i));c.lineTo(w*.98,h*(.29+.066*i));c.stroke()}
}
export function reader(c,w,h){wood(c,w,h,'#ddb98a');round(c,w*.14,h*.06,w*.72,h*.62,12,'#f4f4f2','#c8c6c0');round(c,w*.24,h*.13,w*.52,h*.48,4,'#e2dfda');round(c,w*.36,h*.28,w*.28,h*.18,3,'#4a443e');c.beginPath();c.moveTo(w*.5,h*.71);c.lineTo(w*.56,h*.745);c.lineTo(w*.44,h*.745);c.fillStyle='#2b2420';c.fill();text(c,'QRコードを',w/2,h*.80,h*.058);text(c,'かざしてください',w/2,h*.865,h*.058,'#2b2420',{max:w*.9});text(c,'Scan your QR code ticket',w/2,h*.935,h*.038,'#2b2420',{max:w*.9})}
export const side=(a,b)=>(c,w,h)=>{wood(c,w,h,'#ddb98a');a.forEach((t,i)=>text(c,t,w/2,h*(.18+.18*i),h*.13,'#2b2420',{max:w*.92}));text(c,b,w/2,h*.74,h*.09,'#2b2420',{max:w*.92})}
export function direction(c,w,h){wood(c,w,h,'#e6cda8');badge(c,'3',w*.17,h*.20,h*.085);text(c,'座席番号',w*.57,h*.20,h*.15);text(c,'TABLE NUMBER',w*.5,h*.37,h*.055);text(c,'11 〜 17 →',w*.67,h*.57,h*.13);text(c,'← 21 〜 27',w*.33,h*.80,h*.13)}
export function service(c,w,h){
 fill(c,w,h,'#eef3f6');tiles(c,0,h*.72,w,h*.28,['#5f93b8','#a9c9dc','#dfeaf0','#3f6f97','#c7dce8'],20);tiles(c,w*.93,0,w*.07,h,['#5f93b8','#a9c9dc','#dfeaf0','#3f6f97','#c7dce8'],20)
 c.save();round(c,0,0,w*.955,h*.86,12);c.clip();wood(c,w*.955,h*.86,'#dcb88c');c.restore()
 const k='#4a3c33',box=(x,y)=>round(c,x,y,h*.17,h*.17,9,k)
 const x=w*.045,y=h*.12,s=h*.17,g=h*.195;box(x,y);box(x+g,y);box(x,y+g);box(x+g,y+g)
 c.strokeStyle='#f4e6cf';c.fillStyle='#f4e6cf';c.lineWidth=s*.09;c.lineCap='round'
 c.beginPath();c.moveTo(x+s*.25,y+s*.78);c.lineTo(x+s*.62,y+s*.40);c.stroke();for(const d of [-.10,0,.10]){c.beginPath();c.moveTo(x+s*(.62+d*.7),y+s*(.40+d*.7));c.lineTo(x+s*(.76+d*.7),y+s*(.24+d*.7));c.lineWidth=s*.05;c.stroke()}
 c.lineWidth=s*.08;c.save();c.translate(x+g+s*.5,y+s*.5);c.rotate(-.7);c.strokeRect(-s*.28,-s*.17,s*.56,s*.34);c.restore()
 c.beginPath();c.arc(x+s*.5,y+g+s*.42,s*.30,0,PI);c.closePath();c.fill();c.fillRect(x+s*.38,y+g+s*.70,s*.24,s*.08)
 round(c,x+g+s*.32,y+g+s*.22,s*.36,s*.56,4,'#f4e6cf')
 text(c,'セルフサービス',w*.62,h*.22,h*.155,k,{max:w*.58});text(c,'SELF SERVICE',w*.60,h*.38,h*.075,k);text(c,'必要な量をご自由にお取りください',w*.62,h*.49,h*.055,k)
 c.strokeStyle=k;c.lineWidth=2.5;c.beginPath();for(let i=0;i<=120;i++){const u=w*(.05+.87*i/120),v=h*(.595+.010*sin(i*.75));i?c.lineTo(u,v):c.moveTo(u,v)}c.stroke()
 text(c,'お子様用おわん・フォーク・湯のみ・おしぼり',w*.485,h*.685,h*.072,k,{max:w*.88});text(c,"Children's bowls and forks",w*.24,h*.785,h*.045,k,{bold:500});text(c,'teacups',w*.60,h*.785,h*.045,k,{bold:500});text(c,'wet wipes',w*.80,h*.785,h*.045,k,{bold:500})
}
export function entranceText(c,w,h){
 const k='#fff';text(c,'営業時間',w/2,h*.05,h*.045,k);text(c,'BUSINESS HOURS',w/2,h*.095,h*.022,k)
 ;[['開店','OPEN','10:00'],['閉店','CLOSE','21:00']].forEach(([a,b,t],i)=>{const y=h*(.17+.105*i);text(c,a,w*.24,y,h*.062,k);text(c,b,w*.24,y+h*.043,h*.018,k);text(c,t,w*.68,y,h*.075,k)})
 text(c,'最終ご入店',w*.24,h*.365,h*.028,k);text(c,'ラストオーダー',w*.24,h*.398,h*.028,k,{max:w*.42});text(c,'20:30',w*.68,h*.382,h*.075,k)
 text(c,'入口',w/2,h*.84,h*.115,k);text(c,'ENTRANCE',w/2,h*.93,h*.042,k)
}
export function exitText(c,w,h){text(c,'出口',w/2,h*.28,h*.40,'#fff');text(c,'EXIT',w/2,h*.62,h*.15,'#fff');text(c,'The entrance is the next door',w/2,h*.85,h*.11,'#fff',{max:w*.98})}
// 正面の窓の細長い幕。緑の地に皿が縦に並ぶ構成と、読める文だけを写す。
export function banner(c,w,h){
 fill(c,w,h,'#12301c');const r=random(21);for(let i=0;i<1500;i++){c.fillStyle=['#1d4a26','#2c6a30','#0c2414','#3f8038','#234f1d'][floor(5*r())];oval(c,w*r(),h*r(),3+11*r(),2+4*r(),c.fillStyle,PI*r())}
 c.fillStyle='rgba(6,20,10,.42)';c.fillRect(0,0,w*.42,h)
 const col=(s,x,y,n)=>[...s].forEach((t,i)=>{const small='、。'.includes(t);text(c,t,x+(small?n*.5:0),y+i*n*1.12-(small?n*.45:0),n,'#fff',{font:serif,bold:600})})
 col('まわるすしは、',w*.27,h*.17,h*.052);col('つづくすしへ。',w*.12,h*.17,h*.052)
 text(c,'Sustainable',w*.10,h*.60,h*.019,'#fff',{align:'left',bold:500});text(c,'sushi sourcing',w*.10,h*.627,h*.019,'#fff',{align:'left',bold:500});c.fillStyle='#fff';c.fillRect(w*.10,h*.648,w*.22,1.5);text(c,'SUSHIRO 2050',w*.10,h*.668,h*.019,'#fff',{align:'left',bold:500})
 ;['g#c9793a','n#d0663a','n#c9a14c','g#b8a13c','n#d98b62'].forEach((k,i)=>{const x=w*.62,y=h*(.06+.215*i),s=h*.095;disc(c,x,y,s,'#eef1f0');c.lineWidth=s*.13;for(let j=0;j<22;j++){const a=-.55+j*.075;c.strokeStyle=j%2?'#b3303a':'#efe6e2';c.beginPath();c.arc(x,y,s*.90,a,a+.075);c.stroke()}c.lineWidth=1.5;c.strokeStyle='#c4ccca';c.beginPath();c.arc(x,y,s*.70,0,2*PI);c.stroke();oval(c,x,y+s*.05,s*.42,s*.20,'#fbfaf4',.3);oval(c,x,y-s*.06,s*.44,s*.19,k.slice(1),.3)})
}
export function caution(c,w,h){fill(c,w,h,'#202226');c.fillStyle='#fff';disc(c,w*.17,h*.24,h*.10,'#fff');c.lineWidth=h*.10;c.strokeStyle='#fff';c.beginPath();c.moveTo(w*.165,h*.38);c.lineTo(w*.14,h*.60);c.lineTo(w*.20,h*.82);c.moveTo(w*.14,h*.60);c.lineTo(w*.07,h*.78);c.moveTo(w*.165,h*.42);c.lineTo(w*.24,h*.52);c.stroke();text(c,'段差注意',w*.63,h*.52,h*.44,'#fff',{max:w*.66})}
// 庇から下がる案内画面。文字は判読できないため、色の区画だけを示す。
export function monitor(c,w,h){fill(c,w,h,'#eef2f4');c.fillStyle='#58a884';c.fillRect(w*.02,h*.04,w*.66,h*.10);c.fillStyle='#d9e3e6';c.fillRect(w*.70,h*.04,w*.28,h*.52);c.fillStyle='#8fc6a8';c.fillRect(w*.05,h*.20,w*.13,h*.32);c.fillRect(w*.36,h*.20,w*.13,h*.32);c.fillStyle='#4a78b8';c.fillRect(w*.02,h*.62,w*.96,h*.10);c.fillStyle='#c5d2dc';for(let i=0;i<4;i++)c.fillRect(w*(.05+.235*i),h*.78,w*.19,h*.15)}
// 床の点状の鋲。30cm×60cm 分。
export function studs(c,w,h){for(let j=0;j<5;j++)for(let i=0;i<10;i++){const x=w*(i+.5)/10,y=h*(j+.5)/5;disc(c,x,y,h*.062,'#8d8f90');disc(c,x-h*.01,y-h*.012,h*.045,'#c9cbcb')}}
export function exitSign(c,w,h){fill(c,w,h,'#0b8f4d');c.fillStyle='#f4fff8';c.fillRect(w*.58,h*.16,w*.26,h*.68);const p=(a,t)=>{c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(w*x,h*y):c.moveTo(w*x,h*y));c.lineWidth=h*t;c.strokeStyle='#f4fff8';c.lineCap='round';c.stroke()};disc(c,w*.45,h*.26,h*.075,'#f4fff8');p([[.43,.38],[.36,.56]],.12);p([[.36,.56],[.46,.68],[.42,.84]],.08);p([[.36,.56],[.26,.70],[.14,.70]],.08);p([[.42,.40],[.54,.50]],.06);p([[.41,.40],[.28,.42],[.24,.54]],.06)}
// 看板の英字。輪郭は実写の字形（端が少し開く太字）に合わせて線で組む。
export function logo(c,w,h){
 const k='#f4f7f5',H=h*.80,t=H*.235;c.fillStyle='#c8202c';c.fillRect(w*.035,h*.80,w*.945,h*.20)
 c.strokeStyle=c.fillStyle=k;c.lineWidth=t;c.lineCap='butt';c.lineJoin='round';c.inkShapes=1
 const stem=(x,y0,y1)=>{c.beginPath();c.moveTo(x-t*.62,y0);c.lineTo(x+t*.62,y0);c.quadraticCurveTo(x+t*.48,(y0+y1)/2,x+t*.62,y1);c.lineTo(x-t*.62,y1);c.quadraticCurveTo(x-t*.48,(y0+y1)/2,x-t*.62,y0);c.closePath();c.fill()}
 const y0=h*.03,y1=y0+H,m=(y0+y1)/2,S=x=>{const a=H*.255;c.beginPath();c.arc(x,y0+a+t*.30,a*.86,-.35,PI*.5+.55,true);c.stroke();c.beginPath();c.arc(x,y1-a-t*.30,a*.86,PI-.35,-PI*.5+.55,true);c.stroke();c.beginPath();c.moveTo(x-a*.62,m-t*.62);c.quadraticCurveTo(x,m,x+a*.62,m+t*.62);c.stroke()}
 S(w*.075);S(w*.375)
 {const x=w*.225,a=w*.050;c.fillRect(x-a-t*.5,y0,t,H*.62);c.fillRect(x+a-t*.5,y0,t,H*.62);c.beginPath();c.arc(x,y0+H*.60,a,0,PI);c.lineWidth=t;c.stroke();c.fillRect(x-a-t*.62,y0,t*1.24,t*.2);c.fillRect(x+a-t*.62,y0,t*1.24,t*.2)}
 stem(w*.478,y0,y1);stem(w*.578,y0,y1);c.fillRect(w*.478,m-t*.42,w*.10,t*.84)
 stem(w*.655,y0,y1);stem(w*.725,y0,y1)
 {const x=w*.725;c.beginPath();c.moveTo(x,y0+t*.46);c.lineTo(x+w*.045,y0+t*.46);c.arc(x+w*.045,y0+H*.29,H*.29-t*.46,-PI/2,PI/2);c.lineTo(x,y0+H*.58-t*.46);c.lineWidth=t*.92;c.stroke();c.beginPath();c.moveTo(x+w*.030,y0+H*.52);c.lineTo(x+w*.062,y0+H*.52);c.lineTo(x+w*.108,y1);c.lineTo(x+w*.070,y1);c.closePath();c.fill()}
 c.beginPath();c.ellipse(w*.920,m,w*.058,H*.5-t*.5,0,0,2*PI);c.lineWidth=t;c.stroke();c.inkShapes=0
}
export const brand=(c,w,h)=>{c.strokeStyle='#2a1a10';c.lineWidth=w*.03;for(const r of [.47,.31]){c.beginPath();c.arc(w/2,h/2,w*r,0,2*PI);c.stroke()}'吉野杉'.split('').forEach((t,i)=>text(c,t,w/2,h*(.34+.16*i),h*.15,'#2a1a10'));const ring=(s,a0,d,flip)=>[...s].forEach((t,i)=>{const a=a0+d*i;c.save();c.translate(w/2+w*.39*cos(a),h/2+h*.39*sin(a));c.rotate(a+(flip?-PI/2:PI/2));text(c,t,0,0,h*.095,'#2a1a10');c.restore()});ring('YOSHINO-SUGI',-PI/2-1.25,.228,false);ring('JAPAN',PI/2+.5,-.25,true)}
// 梁から下がる細かい葉の房。2種類。
export const foliage=kind=>(c,w,h)=>{
 const r=random(kind?401:307),greens=kind?['#6f8f3a','#8aa648','#55762c','#9fb75c','#48662a']:['#3f6b30','#54853a','#2e5427','#6b9a48','#7da85a']
 for(let i=0;i<15;i++){let x=w*(.5+.62*(r()-.5)),y=h*.01,a=(x/w-.5)*.35;const end=h*(.42+.56*r())*(1-1.1*Math.abs(x/w-.5));c.strokeStyle='#4a5a2c';c.lineWidth=1.3
  while(y<end){const u=x+a*4,v=y+5;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();for(const d of [-1,1])for(let j=0;j<2;j++){const l=(kind?5:7)*(.6+.7*r())*(1-.45*y/h);c.fillStyle=greens[floor(5*r())];oval(c,u+d*l*.8,v+3*r(),l,l*(kind?.36:.52),c.fillStyle,d*(.5+.5*r()))}x=u;y=v;a+=(r()-.5)*.10}}
}
// 壁の緑に使う葉の束。0 は心臓形の蔦、1 は灰緑の丸い葉。
export const cluster=kind=>(c,w,h)=>{
 const r=random(kind?733:619),tones=kind?['#3d5a3c','#56744c','#6d8a5e','#87a077','#4a6a50']:['#2f5a28','#437a30','#5d9838','#7cb548','#4f8a3a']
 c.strokeStyle='#40502a';c.lineWidth=2;for(let i=0;i<9;i++){const a=2*PI*r();c.beginPath();c.moveTo(w/2,h/2);c.quadraticCurveTo(w/2+w*.2*cos(a+.4),h/2+h*.2*sin(a+.4),w/2+w*.40*cos(a),h/2+h*.40*sin(a));c.stroke()}
 for(let i=0;i<30;i++){
  const a=2*PI*r(),d=.40*Math.sqrt(1-i/34)*w*(.75+.25*r()),x=w/2+d*cos(a),y=h/2+d*sin(a),s=w*(.075+.045*r()),k=floor(5*r())
  c.save();c.translate(x,y);c.rotate(a+(r()-.5)*1.6);c.beginPath();c.moveTo(-s*.75,0)
  if(kind){c.bezierCurveTo(-s*.4,-s*.95,s*.7,-s*.75,s*1.05,0);c.bezierCurveTo(s*.7,s*.75,-s*.4,s*.95,-s*.75,0)}
  else{c.bezierCurveTo(-s*1.15,-s*.95,-s*.1,-s*1.0,s*.15,-s*.52);c.lineTo(s*1.15,0);c.lineTo(s*.15,s*.52);c.bezierCurveTo(-s*.1,s*1.0,-s*1.15,s*.95,-s*.75,0)}
  c.closePath();c.fillStyle=tones[k];c.fill();c.strokeStyle='rgba(18,34,14,.55)';c.lineWidth=1.6;c.stroke()
  c.strokeStyle=kind?'rgba(196,212,178,.55)':'rgba(196,224,140,.50)';c.lineWidth=1.3;c.beginPath();c.moveTo(-s*.7,0);c.lineTo(s*.9,0);for(const j of [-.25,.15,.5])for(const e of [-1,1]){c.moveTo(s*(j-.15),0);c.lineTo(s*(j+.12),e*s*.38)}c.stroke();c.restore()
 }
}
