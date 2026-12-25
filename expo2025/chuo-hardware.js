import {look,lamp} from './chuo-build.js'
import {flange,outline,pierced,tube} from './chuo-parts.js'
import {stroller,wheelchair} from './chuo-decals.js'

// 客室の金物。資料21・22頁の写真から、壁の幅と扉の高さを物差しに割り出した位置に置く。
const chrome=0xcfd2d4,ink=0x121417,lining=0xcbc9c5,slate=0x4b5259,resin=look(30),matt=look(44),glass=look(20,0,0,0,0,'ガラス')
export function fittings(){
 const smallWindow=flange(.455,.615,.075,.022,.016),smallSeal=flange(.425,.585,.062,.016,.05,0)
 const side=pierced(.80,0,1.985,[[0,1.27,.44,.60,.068]])
 const latch=outline([[-.026,-.024],[0,-.052,-.026,-.052],[.026,-.024,.026,-.052],[.026,.024],[0,.052,.026,.052],[-.026,.024,-.026,.052]],.010)
 // 手すりは車端が右の場合と左の場合の2つの形を持つ。
 const rail=(points,r,n)=>[1,-1].map(k=>tube(points.map(([x,y,z])=>[k*x,y,z]),r,n,7))
 const upperRail=rail([[-.36,1.10,.012],[-.345,1.10,.060],[-.30,1.10,.078],[.05,1.10,.078],[.62,1.10,.078]],.0145,14)
 const lowerRail=rail([[-.42,.44,.078],[-.42,.80,.078],[-.408,.852,.078],[-.36,.872,.078],[-.10,.872,.078],[.62,.872,.078]],.0165,18)
 const oval=(b,x,y,z)=>{
   b.detail(latch,look(128),x,y,z,0xdcdddc)
   b.bar([x,y+.020,z+.005],[x,y+.020,z+.008],.030,0x8d9093,'金属')
   b.bar([x,y-.022,z+.005],[x,y-.022,z+.009],.020,0xb4b6b8,'金属');b.box(x,y-.022,z+.0095,.0025,.009,.001,ink)
 }
 // 運転室との仕切り。右に乗務員扉、左に前方を見通す窓、その下に点検蓋が2枚。
 function partition(b,fine,panes,x,dir){
   const at=[[x,0,0],[0,0,dir],[0,1,0],[-dir,0,0]]
   for(const g of [b,fine,panes])g.frame(...at)
   const plate=(u,v,w,h,d=.074,off=0,c=slate,l=matt)=>b.box(u,v,off,w,h,d,c,l)
   plate(0,1.996,2.62,.412);plate(-.45,.575,1.70,1.15);plate(.775,.445,.75,.89)
   plate(-1.185,1.47,.25,.64);plate(.045,1.47,.71,.64);plate(1.225,1.0,.17,2.0);plate(.775,1.83,.75,.11)
   for(const [u,v,w,h] of [[-.684,1.468,.752,.632],[.772,1.334,.616,.876]]){
     for(const k of [-1,1]){
       b.box(u+k*w/2,v,.012,.030,h+.030,.106,ink,look(30));b.box(u,v+k*h/2,.012,w+.030,.030,.106,ink,look(30))
     }
     panes.box(u,v,0,w,h,.008,0x4c5f5c,look(16,0,0,0,0,'側窓'))
   }
   // 乗務員扉の枠、上の通気口、取っ手、錠
   for(const [u,w] of [[.402,.046],[1.152,.046]])plate(u,.985,w,1.90,.10,.026,ink,look(34))
   plate(.777,1.915,.796,.055,.11,.026,ink,look(34));plate(.777,1.86,.70,.012,.09,.022,ink)
   b.box(.775,1.815,.044,.135,.078,.012,0x2d2f33,look(40,16,7,9,2))
   b.bar([1.07,.832,.037],[1.07,.832,.082],.044,ink,'半艶');b.box(1.008,.832,.088,.150,.022,.022,ink,look(28))
   b.bar([1.045,.735,.037],[1.045,.735,.060],.036,ink,'半艶');b.bar([1.045,.735,.060],[1.045,.735,.064],.016,0xb9bbbd,'金属')
   b.detail(latch,look(128),1.065,.512,.042,0xd7d8d8,0,[.62,.74,1]);b.box(1.065,.512,.049,.004,.014,.002,ink)
   // 点検蓋は細い黒の見切りの内側に置き、蝶番と楕円の掛け金を付ける。
   for(const [u,w,k] of [[-.684,.752,-1],[.036,.568,1]]){
     plate(u,.592,w,1.022,.014,.040,ink,look(50));plate(u,.592,w-.024,.998,.016,.044,slate,look(40))
     for(const v of [.27,.585,.92])b.bar([u+k*(w/2+.006),v-.042,.05],[u+k*(w/2+.006),v+.042,.05],.013,chrome,'金属')
     oval(b,u-k*(w/2-.058),.563,.056)
   }
   plate(0,.036,2.60,.078,.020,.046,0xa9acae,look(132,14))
   for(let k=-6;k<=6;k++)fine.bar([k*.2,.05,.055],[k*.2,.05,.059],.009,0x6e7174,'金属')
   b.box(-1.205,.175,.105,.135,.35,.13,0xa9abab,look(136,14))
   // 窓下の手すりと薄板の足
   b.bar([-1.245,1.197,.122],[.36,1.197,.122],.030,chrome,'鏡面')
   for(const u of [-1.245,.36])b.bar([u,1.197,.037],[u,1.197,.122],.030,chrome,'鏡面')
   for(const u of [-1.142,-.65,-.217,.272]){
     b.box(u,1.135,.043,.020,.042,.010,chrome,'金属');b.bar([u,1.140,.045],[u,1.190,.118],.010,chrome,'金属')
     for(const k of [-1,1])fine.bar([u,1.135+k*.012,.047],[u,1.135+k*.012,.051],.008,0x7c7f82,'金属')
   }
   intercom(b,fine)
   fine.sign(-.062,2.058,.0395,.204,.158,0,'号車札'+(dir>0?1:6),'#15171a','#fff',{px:112,rough:22,art:(p,w,h)=>{
     p.rect(0,0,w,h,'#17191c');p.rect(0,0,w*.44,h*.58,'#4a4d51');p.text(dir>0?'1':'6',w*.67,h*.30,h*.52,w*.3);p.text('号車',w*.89,h*.47,h*.11,w*.15)
     p.disc(w*.22,h*.29,h*.20,'#f5f1ea');p.ring(w*.22,h*.29,h*.20,h*.055,'#d5542a');p.rect(w*.12,h*.27,w*.2,h*.05,'#26282b');p.line('#d5542a',h*.05,[w*.15,h*.15],[w*.29,h*.43])
     p.text(dir>0?'409-06':'406-06',w*.5,h*.73,h*.24,w*.9);p.text('HITACHI',w*.5,h*.92,h*.11,w*.6)
   }})
   fine.sign(.128,2.088,.0395,.086,.086,0,'SOS札','#ec6426','#fff',{px:72,rough:22,art:sos})
   fine.sign(.772,1.715,.012,.26,.050,0,'業務の案内','#eceae4','#33383c',{px:40,rough:26,art:(p,w,h)=>{
     p.rect(0,0,w,h,'#eeece6');p.round(w*.03,h*.14,w*.10,h*.72,h*.12,'#3a3f43');p.rect(w*.05,h*.26,w*.06,h*.42,'#d9dcdb')
     for(let k=0;k<3;k++)p.rect(w*.18,h*(.2+k*.25),w*(k===2?.55:.76),h*.10,'#6c7276')
   }})
   for(const g of [b,fine,panes])g.frame()
 }
 // 非常通報器。スピーカーの孔、押し釦、表示灯、説明板。
 function intercom(b,fine){
   const u=.127
   b.box(u,1.415,.057,.120,.258,.041,0x5b6066,resin);b.box(u,1.415,.079,.114,.252,.004,0x7b8085,look(134,14))
   b.box(u+.004,1.730,.056,.078,.110,.040,0x6b6c73,look(38))
   fine.sign(u,1.520,.0815,.104,.034,0,'非常通報器','#7b8085','#fff',{px:44,rough:32,art:(p,w,h)=>{p.rect(0,0,w,h,'#747a7f');p.text('非常通報器',w/2,h*.34,h*.50,w*.94);p.text('INTERCOM',w/2,h*.80,h*.28,w*.6)}})
   b.bar([u,1.476,.080],[u,1.476,.0825],.044,0x4a4e52,look(40,10,9,120,0))
   b.bar([u-.026,1.413,.081],[u-.026,1.413,.087],.048,chrome,'金属');b.bar([u-.026,1.413,.087],[u-.026,1.413,.091],.038,0x3d4043,resin);b.box(u-.026,1.413,.0925,.022,.020,.004,chrome,'金属')
   fine.sign(u+.033,1.440,.0815,.038,.038,0,'SOS札','#ec6426','#fff',{px:72,rough:22,art:sos})
   for(const k of [-1,1])b.bar([u+.030+k*.009,1.408,.081],[u+.030+k*.009,1.408,.084],.009,k<0?0xa8e86a:0xeaa42e,lamp(1.2))
   fine.sign(u,1.340,.0815,.098,.066,0,'通報の手順','#4b4f55','#fff',{px:58,rough:32,art:(p,w,h)=>{
     p.rect(0,0,w,h,'#4b4f55');p.line('#9ba0a4',1.5,[2,2],[w-2,2],[w-2,h-2],[2,h-2],[2,2])
     p.text('非常の場合',w*.5,h*.20,h*.17,w*.8,'#ff8a68');p.text('上の通報ボタンを押して下さい。',w*.5,h*.43,h*.14,w*.9);for(let k=0;k<2;k++)p.rect(w*.10,h*(.62+k*.16),w*(k?.62:.80),h*.055,'#b9bdc0')
   }})
 }
 // 車端の壁。小窓と点検蓋、上部の黒い鴨居。貫通路の開口は幅0.95m。
 function endWall(b,fine,x,dir){
   b.frame([x,0,0],[0,0,dir],[0,1,0],[-dir,0,0]);fine.frame([x,0,0],[0,0,dir],[0,1,0],[-dir,0,0])
   for(const s of [-1,1]){
     b.detail(side,look(36),s*.895,0,.012,lining,0)
     b.detail(smallWindow,'金属',s*.895,1.27,.016,0xb4b7b9);b.detail(smallSeal,look(48),s*.895,1.27,-.012,ink)
     b.box(s*.895,1.27,-.03,.425,.585,.006,0x55655f,glass)
     for(const [v,h] of [[.695,.295],[.350,.355]]){
       b.box(s*.895,v,.017,.640,h,.012,0x7c8083,look(44));b.box(s*.895,v,.019,.628,h-.012,.014,lining,look(34))
       oval(b,s*(.895-.27),v,.028)
       for(const k of [-1,1])fine.bar([s*(.895+.316),v+k*h*.32-.025,.03],[s*(.895+.316),v+k*h*.32+.025,.03],.010,chrome,'金属')
     }
     b.box(s*.895,.045,.018,.80,.092,.018,0x8f9396,'梨地')
     b.box(s*.482,.99,.012,.042,1.98,.070,0xc4c7c9,look(126,14))
     b.bar([s*.545,.98,.048],[s*.545,1.42,.048],.022,chrome,'鏡面')
     for(const v of [1.0,1.40])b.bar([s*.545,v,.010],[s*.545,v,.048],.016,chrome,'金属')
     fine.sign(s*.55,1.62,.0135,.055,.085,0,'貫通路の注意','#e7e5df','#333',{px:60,rough:28,art:(p,w,h)=>{
       p.rect(0,0,w,h,'#ece9e2');p.path('#e5b52b',[w*.5,h*.08],[w*.16,h*.46],[w*.84,h*.46]);p.rect(w*.47,h*.19,w*.06,h*.16,'#222');for(let k=0;k<3;k++)p.rect(w*.16,h*(.58+k*.12),w*(k===2?.4:.68),h*.05,'#6a6f72')
     }})
   }
   b.box(0,2.09,.004,2.62,.215,.06,0x222427,look(28));b.box(0,1.985,.012,1.0,.024,.072,0xb9bcbe,'金属')
   b.frame();fine.frame()
 }
 // 車いす・ベビーカーの空間。二段の手すりと案内、色を変えた床。toward は車端の向き。
 function freeSpace(b,fine,px,s,toward){
   const x0=toward>0?7.47:-8.95,x1=toward>0?8.95:-7.47,m=(x0+x1)/2,w=toward*-s,i=w>0?0:1
   b.box(m,.0028,s*.925,x1-x0,.0056,.735,0x00915a,look(46,0,0,0,1))
   const turn=s>0?Math.PI:0
   for(const [k,art] of [[-.33,wheelchair],[.36,stroller]])
     b.decal(m+toward*k,.0062,s*(k<0?.86:.98),.40,.40,turn,k<0?'床の車いす':'床のベビーカー',0xeef1ee,{px:128,tilt:-Math.PI/2,rough:46,art:(p,w,h)=>art(p,w/2,h/2,h*.94)})
   // 手すりは扉の側で壁へ折れ、車端まで延びる。
   b.frame([m,0,s*1.298],[-s,0,0],[0,1,0],[0,0,-s])
   b.detail(upperRail[i],'鏡面',0,0,0,chrome);b.detail(lowerRail[i],'鏡面',0,0,0,chrome)
   for(const u of [-.05,.42])for(const v of [1.10,.872])b.bar([w*u,v-.035,.004],[w*u,v-.012,.070],.012,chrome,'金属')
   b.box(-w*.42,.42,.040,.055,.030,.080,chrome,'金属');b.box(-w*.42,.44,.006,.075,.09,.012,chrome,'梨地')
   b.frame()
   fine.frame([m,0,s*1.2965],[-s,0,0],[0,1,0],[0,0,-s])
   for(const [v,art,name] of [[1.335,wheelchair,'車いすの札'],[1.185,stroller,'ベビーカーの札']])
     fine.sign(-w*.50,v,.001,.135,.135,0,name,'#0f63b4','#fff',{px:84,rough:24,art:(p,W,H)=>{p.rect(0,0,W,H,'#0f63b4');art(p,W/2,H*.5,H*.78)}})
   fine.box(-w*.325,1.245,.018,.125,.245,.036,0xe9e8e3,resin)
   fine.sign(-w*.325,1.245,.0365,.118,.236,0,'車いす空間の通報器','#e9e8e3','#333',{px:96,rough:30,art:(p,W,H)=>{
     p.rect(0,0,W,H,'#eae8e2');p.text('非常通報器',W/2,H*.10,H*.075,W*.84,'#2d3236');p.disc(W*.5,H*.40,W*.15,'#9a9da0');p.disc(W*.5,H*.40,W*.10,'#c8342b')
     for(let k=0;k<4;k++)p.rect(W*.14,H*(.58+k*.085),W*(k===3?.45:.72),H*.030,'#7f8587')
   }})
   fine.sign(-w*.53,1.76,.001,.085,.085,0,'SOS札','#ec6426','#fff',{px:72,rough:22,art:sos})
   fine.frame()
 }
 // 車両の間。蛇腹の襞、渡り板、上の鴨居。扉は車端の内側を滑る。
 function gangway(b,x){
   for(const s of [-1,1]){
     b.box(x,1.05,s*.60,.76,2.16,.04,0x34373a,look(62))
     for(let k=-4;k<=4;k++)b.box(x+k*.078,1.05,s*.565,.030,2.12,.044,k%2?0x25282a:0x3f4346,look(58))
     b.box(x,.07,s*.545,.74,.13,.02,0x8c9093,'梨地')
   }
   b.box(x,2.09,0,.76,.05,1.22,0x2b2e30,look(56));for(let k=-4;k<=4;k++)b.box(x+k*.078,2.055,0,.030,.04,1.10,k%2?0x25282a:0x3f4346,look(58))
   b.box(x,-.010,0,.78,.030,1.10,0x8f9396,look(136,16,18,18,1))
   for(const k of [-1,1])b.box(x+k*.21,.007,0,.34,.006,1.02,0xa0a3a5,look(134,16,18,18,1))
   // 引戸。縁だけが金属の全面ガラスに、点の印刷と会社の記号が入る。
   const u=x+.424
   b.move(3)
   for(const k of [-1,1]){
     b.box(u,.985,k*.455,.034,1.95,.036,0xb4b7b9,look(128,14))
     b.box(u,.985+k*.955,0,.034,.040,.946,0xb4b7b9,look(128,14))
     b.bar([u+k*.046,.86,-.395],[u+k*.046,1.24,-.395],.020,chrome,'鏡面')
     for(const v of [.88,1.22])b.bar([u,v,-.395],[u+k*.046,v,-.395],.014,chrome,'金属')
   }
   b.box(u,.085,0,.036,.13,.89,0xa4a7a9,look(130,14))
   b.sheet(u,1.03,0,.886,1.80,0xdfe8e2,look(20,17,0,0,0,'ガラス'),Math.PI/2)
   for(const k of [-1,1])b.sign(u+k*.006,1.36,0,.115,.135,k*Math.PI/2,'貫通扉の記号','#e9eceb','#222',{px:84,rough:24,art:(p,w,h)=>{
     p.rect(0,0,w,h,'#17191c');p.path('#f0f2f1',[w*.16,h*.80],[w*.30,h*.22],[w*.45,h*.22],[w*.31,h*.80]);p.path('#f0f2f1',[w*.42,h*.80],[w*.53,h*.36],[w*.58,h*.22],[w*.70,h*.22],[w*.58,h*.80]);p.path('#f0f2f1',[w*.70,h*.80],[w*.74,h*.58],[w*.82,h*.46],[w*.90,h*.46],[w*.86,h*.80])
   }})
   b.move(0)
 }
 // 扉の周りの札と戸袋の金物。u は車内から見て右。
 function doorside(fine,px,s){
   const a=s>0?Math.PI:0,X=u=>px-s*u
   for(const k of [-1,1]){
     for(let j=0;j<5;j++)fine.bar([X(k*.683),.24+.37*j,s*1.293],[X(k*.683),.24+.37*j,s*1.2895],.009,0x787b7e,'金属')
     for(const y of [.72,1.07,1.42]){
       fine.box(X(k*.745),y,s*1.2985,.026,.050,.006,0xb9bcbe,'金属')
       for(const t of [-1,1])fine.bar([X(k*.745),y+t*.015,s*1.2955],[X(k*.745),y+t*.015,s*1.292],.008,0x6f7275,'金属')
     }
     // 戸袋に手を引き込まれないための小札
     fine.sign(X(k*.622),1.02,s*1.3285,.045,.105,a,'戸袋の注意','#c8372f','#fff',{px:78,rough:26,art:(p,w,h)=>{
       p.rect(0,0,w,h,'#eceae4');p.rect(0,0,w,h*.30,'#cf3a30');p.path('#fff',[w*.12,h*.15],[w*.40,h*.05],[w*.40,h*.25]);p.rect(w*.38,h*.115,w*.48,h*.07,'#fff')
       p.disc(w*.42,h*.46,w*.16,'#f0c3a0');p.round(w*.24,h*.56,w*.38,h*.30,w*.08,'#2f8fc4');p.rect(w*.72,h*.36,w*.10,h*.54,'#e3b130');p.rect(w*.10,h*.91,w*.8,h*.05,'#7d8386')
     }})
   }
 }
 // 扉のガラスと戸の札。扉と一緒に動くため、部品の番号を合わせて置く。
 function doorLabel(fine,px,s,t,car,door){
   const a=s>0?Math.PI:0,x=px+t*.325,left=t*-s<0
   fine.move(t<0?1:2)
   if(left)fine.sign(x+t*-.262,1.50,s*1.3325,.075,.082,a,car+'号車'+door+'番ドア','#e8e6e0','#1d2124',{px:56,rough:28,art:(p,w,h)=>{
     p.rect(0,0,w,h,'#dedcd6');p.rect(0,0,w,h*.28,'#17191c');p.text(car+'号車'+door+'番ドア',w/2,h*.15,h*.18,w*.94)
     p.rect(w*.12,h*.38,w*.6,h*.06,'#5c6164');for(let k=0;k<9;k++)p.rect(w*(.30+k*.045),h*.52,w*.022,h*.14,'#2a2d30');p.rect(w*.3,h*.78,w*.44,h*.06,'#7e8386')
   }})
   fine.decal(x,1.02,s*1.3515,.070,.15,a,'扉に注意',0xe8cf3a,{px:96,rough:34,art:(p,w,h)=>{
     p.line('#fff',w*.045,[w*.1,h*.03],[w*.9,h*.03],[w*.97,h*.08],[w*.97,h*.92],[w*.9,h*.97],[w*.1,h*.97],[w*.03,h*.92],[w*.03,h*.08],[w*.1,h*.03])
     p.text('扉に',w/2,h*.17,h*.15,w*.8,'#fff');p.text('注意',w/2,h*.83,h*.15,w*.8,'#fff')
     p.line('#fff',w*.07,[w*.30,h*.62],[w*.30,h*.44],[w*.50,h*.32],[w*.52,h*.42],[w*.80,h*.42],[w*.80,h*.50],[w*.62,h*.52],[w*.60,h*.68],[w*.38,h*.68],[w*.30,h*.62])
   }})
   fine.move(0)
 }
 return {partition,endWall,freeSpace,gangway,doorside,doorLabel}
}
// 赤橙の地に押す手の記号
function sos(p,w,h){
 p.rect(0,0,w,h,'#e8622a');p.text('SOS',w/2,h*.21,h*.30,w*.86)
 p.round(w*.43,h*.38,w*.13,h*.34,w*.06,'#fff');p.round(w*.34,h*.58,w*.38,h*.30,w*.09,'#fff');p.round(w*.22,h*.58,w*.20,h*.11,w*.05,'#fff')
}
