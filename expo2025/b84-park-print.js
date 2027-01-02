// SUNTORY PARK CAFE の壁画・番号表示・品書き・案内の印刷面。会期中の写真で読めた文字だけを組み、読めない文は行の濃淡に留める。
// 壁画は写真を貼らず、見えた図柄の輪郭を簡略にして描き起こした。写らない範囲は地の色だけ。二次元コード・個人の番号・支払いの画面は作らない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {blob,curve} from './b84-park-kit.js'
import {STROKES} from './b84-park-garden.js'
const W=2048,H=1280
const jp='"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",sans-serif',latin='"Helvetica Neue",Arial,sans-serif',slab='"Rockwell","Bodoni 72","Times New Roman",Georgia,serif'
const {PI,sin,cos}=Math
const navy='#123f8f',royal='#1f6fc4',mid='#4f9fda',light='#9fd0de',mint='#b9dcd6',cream='#eef4e8',orange='#f08a3c',pale='#a9cfd8'
function words(g,s,x,y,size,to,color,font=latin,weight=600,align=0){
 g.save();g.font=weight+' '+size+'px '+font;g.fillStyle=color;g.textBaseline='middle';g.textAlign='left'
 const w=g.measureText(s).width||1,k=to>0?to/w:to<0?Math.min(1,-to/w):1;g.translate(x-align*k*w,y);g.scale(k,1);g.fillText(s,0,0);g.restore()
}
const box=(g,c,x,y,w,h,r=0)=>{g.fillStyle=c;g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
const disc=(g,x,y,r,c,line,w)=>{g.beginPath();g.ellipse(x,y,Array.isArray(r)?r[0]:r,Array.isArray(r)?r[1]:r,0,0,2*PI);if(c){g.fillStyle=c;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}}
const rows=(g,x,y,w,n,step,h,c)=>{/* 読めない行。文字に見せかけないため描かない（未確認） */}
// 点列の面と線。soft なら点を通る曲線。
function area(g,p,c,line,w=.05,soft=true){const q=soft?blob(p,6):p;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(c){g.fillStyle=c;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.lineJoin='round';g.stroke()}}
function stroke(g,p,c,w=.05,soft=true){const q=soft&&p.length>2?curve(p,8):p;g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
const metres=(w,h,draw)=>(g,W0,H0)=>{g.save();g.scale(W0/w,H0/h);draw(g,w,h);g.restore()}
const at=(g,x,y,s,f,flip=1)=>{g.save();g.translate(x,y);g.scale(s*flip,s);f(g);g.restore()}
// 二本線の目。この店の絵の決まり。
const eyes=(g,x,y,h=.10,w=.032)=>{stroke(g,[[x-.035,y],[x-.035,y+h]],navy,w,false);stroke(g,[[x+.035,y],[x+.035,y+h]],navy,w,false)}
// 三つの波の印。
function wave(g,x,y,w,c){g.save();g.translate(x,y);g.scale(w/290,w/290);g.fillStyle=c;for(const p of [[[0,28],[88,0],[110,8],[104,34],[8,62]],[[96,34],[182,0],[204,8],[196,36],[102,66]],[[188,36],[278,0],[292,14],[196,68]]]){g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill()}g.restore()}
// 屋号の筆記体。看板でなぞった画を、一行に並べ直す。
function script(g,x,y,w,c,line=.052){
 const one=STROKES.map((s,i)=>s.map(([u,v])=>i<13?[u,-(v-1.5)]:[u+1.56,-(v-.83)*.98])),xs=one.flat().map(p=>p[0]),a=Math.min(...xs),b=Math.max(...xs),k=w/(b-a);g.save();g.translate(x-a*k,y);g.scale(k,k);for(const s of one)stroke(g,s,c,line);g.restore()
}
// 円周に沿う文字。
function arc(g,s,cx,cy,r,from,to,size,c,inward=false,font=slab){g.save();g.font='700 '+size+'px '+font;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';const w=[...s].map(q=>g.measureText(q).width+size*.06),sum=w.reduce((a,b)=>a+b,0);let t=0;[...s].forEach((q,i)=>{const e=from+(to-from)*(t+w[i]/2)/sum;t+=w[i];g.save();g.translate(cx+cos(e)*r,cy+sin(e)*r);g.rotate(e+(inward?-PI/2:PI/2));g.fillText(q,0,0);g.restore()});g.restore()}
// 写真07(訪問者)の画素でなぞった輪郭を、板1枚の幅へ直す。
const trace=(k,x0,wide)=>t=>t.split(' ').map(q=>{const [x,y]=q.split(',').map(Number);return [1.375*(k+(x-x0)/wide),(y-90)/347]})
const mural=metres(8.40,2.64,(g,w,h)=>{
 const p=1.375,m=1.32;box(g,mint,0,0,w,h)
 // 口を開いた白い鳥と、青い尾。
 let t=trace(0,-95,380);area(g,t('-60,150 -20,110 30,92 78,80 95,96 270,106 192,184 268,276 70,262 34,300 44,352 80,368 142,370 136,440 -40,425 -90,330'),cream,null,0,false)
 area(g,t('92,184 246,112 192,184 256,268'),mid,null,0,false);stroke(g,t('95,96 270,106 192,184 268,276 92,184 246,112'),navy,.05,false);stroke(g,t('268,276 110,262 60,266 32,300 38,348 70,368 142,370'),navy,.05);stroke(g,t('78,78 40,120 20,175 12,215 36,250'),navy,.05)
 area(g,t('142,370 236,312 230,516 136,438'),mid,navy,.05,false);for(const y of [378,402,428])stroke(g,t('176,'+y+' 226,'+y),navy,.028,false);stroke(g,t('136,440 40,436 -60,424'),navy,.05);stroke(g,t('-10,348 12,350 18,384 46,386'),navy,.045);stroke(g,t('58,128 52,184'),navy,.03,false);stroke(g,t('78,128 72,184'),navy,.03,false)
 // 雪の山、白い草むら、丘。
 g.save();g.beginPath();g.rect(p,0,p,m);g.clip();t=trace(1,285,380);box(g,light,p,0,p,m);const line='285,200 318,132 360,118 402,152 446,286 472,254 510,235 546,256 586,326 620,250 668,194';area(g,[...curve(t(line),6),...t('668,560 285,560')],royal,null,0,false);stroke(g,t(line),navy,.05)
 area(g,t('316,166 334,134 360,127 388,144 399,180 386,174 372,212 356,180 340,212 328,178'),cream,null,0,false);area(g,t('476,286 490,258 510,248 534,266 536,292 520,274 508,294 496,270'),cream,null,0,false);area(g,t('632,268 650,212 670,200 670,280 652,252'),cream,null,0,false)
 area(g,t('280,424 292,396 300,408 312,376 324,390 338,356 346,376 352,344 366,372 384,358 398,372 416,336 426,356 446,346 458,360 476,344 486,362 500,346 512,362 530,348 540,366 556,350 566,384 572,412 480,430 380,430'),cream,null,0);area(g,t('580,420 592,390 604,402 612,376 628,396 642,384 650,402 670,396 670,470 620,452'),cream,null,0)
 area(g,t('270,500 370,436 470,415 570,436 680,500 680,570 270,570'),mid,navy,.05);for(const [x,y] of [[352,490],[430,474],[524,468],[608,502]])area(g,t([[-24,18],[-14,-6],[-8,8],[2,-14],[6,4],[22,-18],[20,18]].map(([u,v])=>(x+u)+','+(y+v)).join(' ')),navy,null,0,false);g.restore()
 // 向かい合う二羽。
 t=trace(2,665,340);box(g,'#3f8fd2',2*p,0,p,.72);area(g,t('684,150 726,214 746,168 772,212 776,140 860,146 894,182 880,222 916,226 930,196 950,214 950,262 926,262 910,240 876,246 900,298 886,322 766,312 770,254 744,264 716,270 690,238'),mint,navy,.045,false);area(g,t('950,212 992,210 974,236 992,268 950,262'),orange,navy,.03,false)
 for(const q of ['782,166 806,162 832,176','782,186 806,182 832,196','782,204 806,204 828,212','778,262 802,260 828,266','778,280 802,280 828,286','932,198 932,230','942,196 942,228'])stroke(g,t(q),navy,.028)
 area(g,t('990,394 984,500 916,494 890,470 890,536 836,530 794,490 810,448 750,446 740,470 680,462 702,432 680,404 750,392 752,426 814,426 806,386 850,356 906,360 900,420 926,414 940,386 950,410'),mid,navy,.045,false);for(const q of ['826,376 854,370 880,376','820,396 850,390 880,396','838,484 862,482 886,488','838,504 862,504 886,508','940,470 974,468','946,450 976,440','730,396 730,428','740,394 740,426'])stroke(g,t(q),navy,.028)
 // 橙の瓶と、橙の実の木。
 t=trace(3,1005,315);area(g,t('1036,176 1080,162 1126,178 1126,330 1100,350 1094,480 1090,560 1020,560 1012,480 1040,400'),cream,null,0,false);disc(g,3*p+.33,.27,[.17,.10],mint,navy,.045);stroke(g,t('1126,190 1126,330'),navy,.05,false);area(g,t('1050,300 1080,280 1112,302 1112,344 1086,380 1080,540 1040,540 1040,350'),orange,null,0);disc(g,3*p+.31,.76,[.17,.05],null,mid,.03)
 area(g,t('1086,360 1116,342 1160,346 1160,560 1090,560'),cream,navy,.045);area(g,t('1196,150 1226,156 1262,160 1262,196 1300,206 1322,256 1310,330 1300,380 1262,398 1230,372 1186,350 1168,300 1172,250 1200,232 1190,190'),'#3a86cf',navy,.05);for(const [x,y] of [[1224,208],[1194,302],[1242,322],[1292,378]])disc(g,...t(x+','+y)[0],.062,orange)
 // 波。右の角まで続く。
 g.save();g.beginPath();g.rect(4*p,0,w,h);g.clip();const f=x=>.16*sin((x-4*p)*2.6+.6)+.04*sin(x*1.3),band=(y0,y1,c,line)=>{const q=[];for(let i=0;i<=40;i++){const x=4*p-.05+i*.075;q.push([x,y0+f(x)])}const e=[...q];for(let i=40;i>=0;i--){const x=4*p-.05+i*.075;q.push([x,y1+f(x)*1.05])}area(g,q,c,null,0,false);if(line)stroke(g,e,navy,.05,false)}
 band(.36,3.2,mid,true);band(.62,.80,cream);band(.80,1.02,mid,true);band(1.02,1.22,royal);band(1.22,1.36,cream);band(1.36,1.66,mid,true);band(1.66,1.80,cream);band(1.80,3.2,royal,true);g.restore()
 // 下の段。人と樽に隠れない上半分だけ図柄があり、残りは地の青。
 box(g,light,0,m+.02,p,m);t=trace(0,-95,380);area(g,t('-95,560 -60,640 -40,556 -10,640 10,560 40,650 90,640 116,600 124,640 132,1020 -95,1020'),mid,null,0,false);area(g,t('100,1020 104,650 118,602 126,642 148,1020'),navy,null,0,false);area(g,t('140,1020 164,640 178,556 194,606 216,560 232,616 254,554 262,610 274,690 285,1020'),royal,null,0,false)
 box(g,royal,p,m+.02,2*p,m);t=trace(1,285,380);area(g,t('324,622 352,614 362,566 376,552 392,566 394,590 416,604 394,618 398,650 376,668 344,660'),cream,null,0);area(g,t('290,572 330,556 362,566 356,592 318,584 300,600'),mid,null,0);stroke(g,t('368,578 366,612'),navy,.026,false);stroke(g,t('378,578 376,612'),navy,.026,false)
 area(g,t('412,700 424,640 470,606 520,612 560,650 580,700 548,712 520,664 480,650 452,680 446,720'),cream,null,0);stroke(g,t('446,720 454,680 482,652 518,664 540,706'),navy,.05);for(const q of ['604,594 646,606 630,706 584,694','692,604 740,598 724,704 700,706'])area(g,t(q),cream,null,0,false)
})
// 鳥と話す人。左の柱に当たる面。
const man=metres(1.72,2.64,(g,w,h)=>{
 box(g,pale,0,0,w,h);area(g,[[.02,2.7],[.06,2.05],[.30,1.86],[.62,1.80],[1.10,1.80],[1.42,1.88],[1.62,2.10],[1.70,2.7]],royal,navy,.05)
 for(const e of [1,-1])at(g,.86,0,1,g=>{area(g,[[.44,1.30],[.42,.86],[.50,.76],[.58,.86],[.60,1.22],[.76,1.40],[.72,1.74],[.52,1.88],[.36,1.78]],mint,navy,.045);area(g,[[.42,1.10],[.42,.86],[.50,.76],[.58,.86],[.59,1.10]],mid,navy,.04);stroke(g,[[.48,.90],[.48,1.0]],navy,.026,false);stroke(g,[[.53,.90],[.53,1.0]],navy,.026,false);area(g,[[.59,.94],[.72,1.0],[.59,1.05]],cream,navy,.02,false)},e)
 area(g,[[.66,.92],[.70,.80],[.88,.74],[1.02,.82],[1.08,1.04],[1.14,1.10],[1.06,1.20],[1.02,1.46],[.86,1.56],[.70,1.44],[.66,1.20],[.58,1.12],[.62,1.04]],cream,navy,.045);area(g,[[.66,.94],[.70,.78],[.88,.72],[1.04,.82],[1.06,.94],[.86,.88]],royal,navy,.04);eyes(g,.86,1.02,.15,.034);stroke(g,[[.90,1.22],[.94,1.34],[.86,1.36]],navy,.032);box(g,cream,.76,1.54,.22,.20)
 area(g,[[.62,.30],[.84,.22],[1.04,.30],[1.30,.18],[1.24,.44],[1.10,.60],[.82,.70],[.60,.56]],mint,navy,.045);area(g,[[.80,.26],[.80,.08],[.90,.02],[.98,.12],[.96,.32]],mid,navy,.04);stroke(g,[[.86,.10],[.86,.19]],navy,.024,false);stroke(g,[[.91,.10],[.91,.19]],navy,.024,false);area(g,[[.79,.10],[.66,.12],[.79,.17]],cream,navy,.02,false)
})
// 開口の上の帯。左に縞の羽、続いて四つの青い峰。
const peak=(g,x,b,l,r,hgt,c=royal)=>{const p=[];for(let i=0;i<=20;i++){const t=i/20*2-1;p.push([x+(t<0?t*l:t*r),b-hgt*(1.10-Math.hypot(t*1.045,.10)-.055*sin(PI*Math.abs(t)))])}area(g,[[x-l,b+.02],...p,[x+r,b+.02]],c,null,0,false)}
const peaks=metres(6.88,.91,(g,w,h)=>{
 box(g,pale,0,0,w,h);const b=h;area(g,[[.0,.92],[.0,.10],[.30,.02],[.62,.12],[.86,.10],[1.00,.36],[1.02,.92]],royal,navy,.05);for(const x of [.16,.36,.56,.76]){stroke(g,[[x,.28],[x+.05,.44],[x-.02,.60],[x+.05,.78],[x,.94]],cream,.075);stroke(g,[[x+.09,.24],[x+.14,.42],[x+.07,.60],[x+.14,.78],[x+.09,.94]],navy,.035)}
 peak(g,1.72,b,.70,.70,.40);peak(g,4.02,b,.50,.60,.44);peak(g,4.94,b,.34,.36,.32);peak(g,6.50,b,.42,.50,.38)
})
// 右へ続く大きな青い山と、冠の白い獅子。写真に入る範囲まで描き、その先は地の色で終える。
const lion=metres(6.40,3.48,(g,w,h)=>{
 box(g,pale,0,0,w,h);const grd=g.createLinearGradient(0,.5,0,h);grd.addColorStop(0,'#2a7fd0');grd.addColorStop(1,'#1b5fb4')
 area(g,[[-.1,h+.1],[-.1,1.26],[.34,1.52],[.98,.84],[1.24,.66],[1.50,.82],[2.30,1.62],[2.62,1.90],[3.30,1.20],[3.62,1.02],[3.95,1.22],[4.70,1.96],[5.4,2.6],[6.2,h+.1]],grd,null,0,false)
 area(g,[[.98,1.72],[1.02,1.44],[1.10,1.60],[1.18,1.38],[1.24,1.58],[1.34,1.44],[1.34,1.70]],cream,null,0,false)
 area(g,[[1.00,2.10],[1.18,1.76],[1.62,1.60],[2.06,1.72],[2.34,2.06],[2.36,2.56],[2.10,2.92],[1.70,3.02],[1.24,2.92],[.98,2.56]],mid,navy,.065);area(g,[[1.30,2.24],[1.40,2.02],[1.66,1.94],[1.94,2.02],[2.06,2.26],[2.00,2.58],[1.68,2.74],[1.38,2.58]],light,navy,.05);for(const x of [1.52,1.80]){stroke(g,[[x-.03,2.18],[x-.03,2.32]],navy,.034,false);stroke(g,[[x+.04,2.18],[x+.04,2.32]],navy,.034,false)}area(g,[[1.58,2.40],[1.78,2.40],[1.68,2.52]],navy,null,0,false)
 for(const x of [.52,.70])area(g,[[x-.06,3.5],[x-.05,2.62],[x+.02,2.44],[x+.08,2.62],[x+.08,3.5]],cream,navy,.03)
 at(g,3.42,2.40,1.5,g=>{area(g,[[-.30,.18],[-.14,-.02],[.06,-.06],[.10,-.22],[.24,-.24],[.30,-.10],[.22,.14],[.02,.26],[-.20,.26]],cream,navy,.034);area(g,[[.30,-.18],[.42,-.12],[.30,-.07]],cream,navy,.02,false);stroke(g,[[.19,-.18],[.19,-.10]],navy,.018,false);stroke(g,[[.235,-.18],[.235,-.10]],navy,.018,false)})
})
// 左の奥の壁。紺の大きな山形、橙の楕円、淡い青の長い羽。
const left=metres(5.90,2.94,(g,w,h)=>{
 box(g,'#a9c9bd',0,0,w,h);const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#143f8c');grd.addColorStop(1,'#2a78bf')
 area(g,[[-.02,h+.1],[-.02,1.20],[.30,.60],[.70,.16],[1.12,.02],[1.70,.10],[2.40,.48],[3.0,1.0],[3.6,1.6],[4.6,2.1],[5.4,2.5],[6.0,h+.1]],grd,null,0,false)
 area(g,[[-.02,h+.1],[-.02,1.72],[.60,1.40],[1.10,1.62],[1.60,2.10],[2.10,h+.1]],mid,null,0)
 disc(g,1.10,.72,[.52,.30],orange);for(const y of [.66,.78,.90])stroke(g,[[.92,y],[1.42,y+.02]],navy,.05);stroke(g,[[.84,.56],[1.0,.60],[1.44,.52]],navy,.045)
 for(const [a,b,c,d] of [[.36,1.40,1.36,1.92],[.62,1.24,1.62,1.74]]){area(g,[[a,b],[a+.24,b-.06],[a+.62,b+.10],[c,d-.14],[c+.10,d+.02],[c-.16,d+.02],[a+.40,b+.36],[a+.10,b+.20]],light,navy,.045)}
 area(g,[[1.06,1.82],[1.46,1.72],[1.86,1.86],[2.02,2.24],[1.86,2.60],[1.40,2.70],[1.08,2.44],[.98,2.10]],light,navy,.05);area(g,[[.98,2.10],[.90,2.72],[1.36,2.62],[1.16,2.34]],orange,navy,.045,false);for(const y of [2.36,2.46,2.56])stroke(g,[[.96,y],[1.22,y+.04]],navy,.035);at(g,1.56,2.02,1,g=>eyes(g,0,0,.14,.034))
 for(const [x,y] of [[2.9,2.2],[3.5,2.42]])area(g,[[x-.24,y+.8],[x-.20,y+.2],[x,y],[x+.22,y+.2],[x+.26,y+.8]],royal,navy,.05)
})
// 持帰りの右の壁。写真20の右端に入った縦長の範囲を、壁までの距離で幅を戻してなぞった。
// 写真の外へ続く側は、同じ色の面を丸く閉じただけで、新しい図柄は足していない。
const right=metres(1.60,2.40,(g,w,h)=>{
 const t=s=>s.split(' ').map(q=>{const [x,y]=q.split(',').map(Number),d=3.36-(x-830)/360*.58;return [3.45-d,1.90-(1120-y)*d/1736]}),blue='#1b80bd',ice='#8cc4e2'
 box(g,'#aacdc8',0,0,w,h)
 area(g,[...t('1110,1090 1010,1040 940,990 905,920 880,830 885,760 890,700 940,640 1000,435 1030,330 1100,210 1190,125'),[.95,.16],[1.24,.28],[1.44,.66],[1.52,1.2],[1.44,1.7],[1.20,1.94]],blue,null,0)
 area(g,t('1110,1100 1190,1076 1190,1268 1150,1242'),ice,null,0,false);area(g,[...t('870,1410 890,1340 935,1300 1000,1360 1060,1350 1110,1246 1190,1272'),[1.0,2.18],[1.02,2.44]],blue,null,0,false)
 area(g,[...t('1190,640 1150,632 1080,620 980,650 910,672 896,640 920,600 990,575 985,545 950,500 970,460 1050,440 1060,420 1120,330 1190,285'),[.92,.56],[1.02,.86],[.90,1.12]],ice,null,0);area(g,[...t('1155,632 1160,552 1110,532 1066,520 1060,500 1080,480 1130,460 1190,390'),[.86,.80],[.92,.98],[.82,1.12]],cream,null,0)
 for(const q of ['1135,445 1156,490','1174,414 1194,460'])stroke(g,t(q),navy,.034,false)
 stroke(g,t('1050,440 960,455 925,510 935,548 988,560 905,590 870,640 895,692 980,652'),navy,.055);stroke(g,t('895,692 876,780 890,880 934,990'),navy,.055)
 area(g,[...t('1130,1014 1085,755 1190,725'),[.96,1.20],[1.01,1.66]],cream,null,0,false);area(g,[...t('1184,930 1160,796 1190,788'),[.86,1.33],[.89,1.55]],navy,null,0,false);stroke(g,[...t('1134,1030 1190,1022'),[1.02,1.68]],navy,.045,false)
 area(g,t('842,1076 860,1046 910,1040 1012,1014 1018,1060 1070,1066 1092,1104 1070,1150 1000,1172 924,1152 892,1106 854,1102'),cream,null,0);area(g,t('900,1040 930,992 975,975 1008,998 1106,974 1106,986 1010,1016'),orange,null,0,false)
 stroke(g,t('890,1106 916,1156 990,1180 1070,1160 1106,1106 1080,1062 1020,1056 1018,992 975,970 945,978'),navy,.04);stroke(g,t('937,1036 940,1090'),navy,.03,false);stroke(g,t('974,1020 976,1080'),navy,.03,false)
 area(g,t('978,1182 1030,1184 1046,1240 1110,1246 1060,1350 1000,1356 942,1312 930,1270 974,1240'),cream,null,0,false);stroke(g,t('1040,1176 1056,1236'),navy,.04,false);stroke(g,t('970,1228 912,1268 886,1330 874,1404'),navy,.04)
})
const screen=numbers=>(g,w,h)=>{
 box(g,'#a9d6f2',0,0,w,h);wave(g,w*.035,h*.03,w*.13,'#fff');script(g,w*.045,h*.155,w*.115,'#fff',.05);box(g,'#fff',w*.215,h*.02,w*.80,h*.165,h*.08)
 words(g,'お呼出し中の番号',w*.27,h*.105,h*.115,w*.43,'#3e6fc4',jp,700);words(g,'Now Serving',w*.73,h*.08,h*.05,w*.17,'#7d9fd8',latin,500);rows(g,w*.77,h*.125,w*.10,1,1,h*.028,'#9db7e2')
 for(let j=0;j<2;j++)for(let i=0;i<5;i++)box(g,'#fbfdff',w*(.035+i*.188),h*(.215+j*.27),w*.178,h*.25)
 numbers.forEach((s,i)=>words(g,s,w*(.035+i*.188+.089),h*.345,h*.16,0,'#4a78c6',latin,400,.5))
 box(g,'#fbfdff',0,h*.76,w,h*.24);words(g,'番号が表示されましたらカウンターまでお越しください',w*.5,h*.83,h*.062,w*.72,'#3a4f86',jp,700,.5);words(g,'Please pick up at the offer counter',w*.42,h*.925,h*.044,w*.40,'#5d70a4',latin,500,.5);rows(g,w*.67,h*.912,w*.18,1,1,h*.028,'#a9b8d6')
}
const menu=(list,font)=>(g,w,h)=>{box(g,'#f4f7fb',0,0,w,h);let y=0;for(const [head,n,tone,span] of list){const q=h*span;if(tone)box(g,'#cfe0f3',0,y,w,q);let t=y+h*.032;for(const s of head){words(g,s,w*.045,t,h*.046,-w*.91,'#1f4fa8',font,700);t+=h*.045}
  const [list,cost]=n,m=list.length;list.forEach((s,i)=>words(g,s,w*.045,t+h*.0105+i*h*.0365,h*.027,-w*.64,'#3c5c94',font,500));cost.forEach((s,i)=>words(g,s,w*.955,t+h*.0105+(m-cost.length+i)*h*.0365,h*.025,-w*.27,'#3c5c94',font,600,1));y+=q}}
const cone=(g,x,y,s,a,b)=>{g.save();g.translate(x,y);g.scale(s,s);box(g,'#9b8f93',-.012,1.52,.024,.42);disc(g,0,1.96,[.30,.055],'#c9c3d6','#8d8494',.02);area(g,[[-.30,.36],[.30,.36],[.03,1.62],[-.03,1.62]],'#c9803a','#a3602a',.02,false);for(let i=0;i<4;i++){stroke(g,[[-.24+i*.12,.40],[-.02+i*.03,1.30]],'#a9662c',.014,false);stroke(g,[[.24-i*.12,.40],[.02-i*.03,1.30]],'#e0a35c',.012,false)}disc(g,0,.34,[.31,.24],b);disc(g,0,.08,[.33,.30],a);g.restore()}
const cells={
 mural:[1080,340,mural],lion:[640,348,lion],left:[600,299,left],peaks:[760,100,peaks],man:[236,362,man],right:[200,300,right],
 cask:[400,400,(g,w,h)=>{const c=w/2,k='#fff',L=(r,a,b)=>{g.beginPath();g.arc(c,c,r,a,b);g.strokeStyle=k;g.lineWidth=2.2;g.stroke()}
  L(158,PI*1.02,PI*1.98);L(158,PI*.06,PI*.94);for(let i=0;i<6;i++)L(104,PI*(1.10+i*.14),PI*(1.10+i*.14+.09));for(let i=0;i<6;i++)L(104,PI*(.12+i*.13),PI*(.12+i*.13+.08))
  arc(g,'WHISKY DISTILLERY',c,c,131,PI*1.06,PI*1.94,40,k);arc(g,'SUNTORY PARK CAFE',c,c,131,PI*.90,PI*.10,36,k,true);words(g,'REST',c,c-42,36,84,k,slab,700,.5);words(g,'WHISKY BARREL',c,c+2,34,196,k,slab,700,.5);words(g,'2025',c,c+48,36,82,k,slab,700,.5)}],
 call:[430,236,screen(['59','60','53'])],waiting:[430,236,screen(['557'])],
 handover:[300,79,(g,w,h)=>words(g,'お渡し口',w/2,h*.53,54,w*.72,'#fff',jp,600,.5)],pickup:[300,79,(g,w,h)=>words(g,'PICK UP',w/2,h*.54,54,w*.60,'#fff',latin,600,.5)],
 takeout:[236,200,(g,w,h)=>{box(g,'#e6e4df',0,0,w,h);words(g,'TAKE',w/2,h*.28,64,w*.80,'#2d3c46',latin,600,.5);words(g,'OUT',w/2,h*.70,64,w*.62,'#2d3c46',latin,600,.5)}],
 script:[460,120,(g,w,h)=>script(g,8,h*.50,w-16,'#fff',.062)],
 enter:[168,120,(g,w,h)=>{wave(g,14,10,140,'#fff');words(g,'ENTER',w/2,h*.76,36,w*.80,'#fff',latin,600,.5)}],
 water:[320,160,(g,w,h)=>{words(g,'New テクノロジーで、',6,26,38,w*.88,'#fff',jp,500);words(g,'New おいしい。',6,72,38,w*.60,'#fff',jp,500);rows(g,6,102,w*.36,1,1,6,'#d8d8d8');words(g,'+Greentap',w*.64,h*.88,24,w*.32,'#fff',latin,500)}],
 tile:[112,112,(g,w,h)=>{box(g,'#d6cdbc',0,0,w,h);words(g,'MOBILE ORDER',w/2,18,13,w*.80,'#6f695e',latin,700,.5);rows(g,12,36,40,4,14,5,'#a69e90');rows(g,60,40,40,3,18,4,'#b8b0a2')}],
 order:[420,297,(g,w,h)=>{box(g,'#2e86ab',0,0,w,h);box(g,'#1f6f98',0,0,w,56);wave(g,14,10,46,'#fff');words(g,'HOW TO ORDER',74,20,24,140,'#fff','"Arial Black",'+latin,900);words(g,'モバイルオーダーのご利用方法',74,42,12,140,'#e6f3f8',jp,600);rows(g,232,12,172,4,11,4,'#bcdcea')
  const s=[['QRコードの','読み取り'],['アプリの認証'],['ご注文・決済'],['ご注文の完了'],['料理・ドリンクの完成','商品の受け取り']];s.forEach((t,i)=>{const x=12+i*80;box(g,'#f3f8fa',x,66,74,206,4);disc(g,x+37,84,12,i===4?'#c22a56':'#1f6f98');words(g,String(i+1),x+37,85,17,0,'#fff',latin,800,.5);t.forEach((q,j)=>words(g,q,x+37,104+j*9,8,Math.min(68,q.length*8),'#1d4d68',jp,700,.5));box(g,i===4?'#c22a56':'#d3e6ec',x+9,124,56,i===4?62:74,3);rows(g,x+7,i===4?196:206,60,6,11,4,'#aebfc7')});rows(g,40,281,330,1,1,5,'#cfe6ef')}],
 ice:[280,270,(g,w,h)=>{box(g,'#a9b9e2',0,0,w,h*.6);box(g,'#d0cdea',0,h*.58,w,h*.42);disc(g,40,20,[30,13],'#fff');words(g,'Häagen-Dazs',40,20,11,50,'#7b2c3a',slab,700,.5);for(const [x,s,a,b,c] of [[.24,'GREEN TEA','#9ccf24','#8fc21f','#7fb2a0'],[.50,'VANILLA','#f6e6bd','#efd9a4','#ffffff'],[.75,'STRAWBERRY','#f3d3d3','#ecc2c6','#cf5bb0']]){cone(g,w*x,h*.27,70,a,b);arc(g,s,w*x,h*.31,44,PI*1.24,PI*1.76,11,c,false,latin)}
  disc(g,w*.78,h*1.0,[w*.32,h*.25],'#f7f7fb');[['ハーゲンダッツ アイスクリーム',.846,8.5,jp],['ダブル（コーン）',.878,8.5,jp],['Double Ice Cream Cone',.910,8,latin],['グリーンティー / バニラ / ストロベリー',.940,5.5,jp],['Green Tea / Vanilla / Strawberry',.965,5.5,latin]].forEach(([s,y,q,f])=>words(g,s,w*.555,h*y,q,-w*.195,'#4b4d5c',f,500));words(g,'¥700',w*.97,h*.945,24,58,'#33343c',latin,500,1)}],
 menuJ:[200,335,menu([[['ドリンク'],[['サントリー BOSS アイスコーヒー','ペプシコーラ','サントリー なっちゃんオレンジ','サントリー C.C.レモン','サントリー POP メロンソーダ','サントリー 烏龍茶'],['REGULAR ¥500','LARGE ¥700']],0,.30],[['ハーゲンダッツ アイスクリーム','フロート'],[['BOSS アイスコーヒーフロート','ペプシコーラフロート','C.C.レモンフロート','POP メロンソーダフロート'],['REGULAR ¥800','LARGE ¥1,000']],1,.29],[['サンドウィッチ'],[['まい泉 ヒレかつサンド（3切）','まい泉 ポケットサンド'],['¥780','¥880']],0,.19],[['ハーゲンダッツ アイスクリーム'],[['ダブル（コーン）','グリーンティー / バニラ / ストロベリー'],['ALL ¥700']],1,.22]],jp)],
 menuE:[190,330,menu([[['DRINK'],[['Suntory BOSS Coffee (Ice)','Pepsi','Suntory "Natchan" Orange','Suntory C.C.Lemon','Suntory POP Melon Soda','Suntory Oolong Tea'],['REGULAR ¥500','LARGE ¥700']],0,.31],[['Häagen-Dazs Ice Cream','Float'],[['BOSS Ice Coffee Float','Pepsi Float','C.C.Lemon Float','POP Melon Soda Float'],['REGULAR ¥800','LARGE ¥1,000']],1,.29],[['SANDWICH'],[['"Maisen" Fillet Cutlet Sandwich','"Maisen" Pocket Sandwich'],['¥780','¥880']],0,.19],[['Häagen-Dazs Ice Cream'],[['Double Ice Cream Cone','Green Tea / Vanilla / Strawberry'],['ALL ¥700']],1,.21]],latin)],
 logo:[270,284,(g,w,h)=>{box(g,'#4fb0de',0,0,w,h);wave(g,w*.27,h*.17,w*.47,'#fff');script(g,w*.31,h*.36,w*.42,'#fff',.055);words(g,'SUNTORY',w*.5,h*.44,10,w*.17,'#fff',latin,900);
  g.save();g.scale(w/630,h/640);const b='#1c59b8';area(g,[[60,640],[70,500],[150,430],[260,450],[330,520],[320,640]],'#7fb4e6',b,11);area(g,[[560,640],[560,520],[480,430],[380,430],[320,470],[330,560],[430,590]],'#f59a43',null,0);area(g,[[380,640],[420,560],[560,560],[540,640]],'#fff',null,0)
  area(g,[[370,410],[370,370],[430,350],[500,350],[540,400],[560,430],[565,500],[500,520]],'#7fb4e6',b,11);for(const [x,y,e] of [[210,410,1],[420,415,-1]]){area(g,[[x-46,y-40],[x,y-58],[x+44,y-40],[x+72*e+(e<0?-8:0),y-10],[x+38,y+14],[x+8,y+62],[x-30,y+40],[x-58,y+4]],'#fff',b,10);stroke(g,[[x-9,y-24],[x-9,y+10]],b,9,false);stroke(g,[[x+11,y-24],[x+11,y+10]],b,9,false)}
  disc(g,110,455,44,'#fff');disc(g,520,480,44,'#fff');box(g,'#fff',235,525,70,115);box(g,'#fff',325,525,72,115);stroke(g,[[318,524],[398,524],[398,640]],b,11,false);stroke(g,[[60,640],[66,520],[120,450]],b,11);stroke(g,[[540,640],[560,560],[555,520]],b,11);g.restore()}],
 sando:[256,274,(g,w,h)=>{box(g,'#f6cf2e',0,0,w,h);disc(g,22,20,12,null,'#7a4a1c',2.4);for(let i=0;i<4;i++)disc(g,22+5*cos(PI*i/2+.8),20+5*sin(PI*i/2+.8),4,null,'#7a4a1c',1.4);words(g,'まい泉',52,25,18,36,'#5a3c1c','"Hiragino Mincho ProN","Yu Mincho",serif',600);arc(g,'SANDWICH',w*.36,h*.36,56,PI*1.28,PI*1.72,13,'#5a3c1c',false,latin)
  disc(g,w*.51,h*.54,[w*.39,h*.235],'#fbfbf6','#e3dcc6',3);disc(g,w*.35,h*.42,[w*.165,h*.13],'#f7e6c0','#ddc391',2);disc(g,w*.36,h*.42,16,null,'#8b4a22',1.6);for(let i=0;i<4;i++)disc(g,w*.36+7*cos(PI*i/2),h*.42+7*sin(PI*i/2),6,null,'#8b4a22',1.4);for(let i=0;i<3;i++){const x=w*(.44+i*.105),y=h*(.62-i*.055);area(g,[[x,y],[x+22,y-14],[x+46,y+14],[x+24,y+34]],'#f3e3c4','#d3b98c',1.6,false);area(g,[[x+5,y+1],[x+18,y-6],[x+32,y+9],[x+21,y+17]],'#c98a55','#8a3a1c',2.2)}
  disc(g,w*.80,h*1.0,[w*.36,h*.24],'#fbfbf6');[['まい泉 ヒレかつサンド（3切）',.846,8,jp],['"Maisen" Fillet Cutlet Sandwich',.876,7,latin],['まい泉 ポケットサンド',.941,8,jp],['"Maisen" Pocket Sandwich',.971,7,latin]].forEach(([s,y,q,f])=>words(g,s,w*.52,h*y,q,-w*.27,'#4a453b',f,500));words(g,'¥780',w*.985,h*.86,19,46,'#33302a',latin,500,1);words(g,'¥880',w*.985,h*.955,19,46,'#33302a',latin,500,1)}],
 ...Object.fromEntries([0,1].map(i=>['pepsi'+i,[200,150,(g,w,h)=>{box(g,'#e4eaec',0,0,w,h);box(g,i?'#16244e':'#8a7468',6,6,88,92);disc(g,50,52,24,'#fff');g.save();g.beginPath();g.arc(50,52,24,0,2*PI);g.clip();box(g,i?'#d0303a':'#e07a52',26,28,48,15);box(g,i?'#2350a8':'#e9b9a0',26,61,48,16);g.restore();words(g,'PEPSI',50,52,15,38,i?'#101a38':'#c0492e','"Arial Black",'+latin,900,.5)
  const c=['#4a79c8','#8fc6e0','#e8d84a','#a9d05a','#f0b23c','#6cc0a4'];for(let y=0;y<3;y++)for(let x=0;x<3;x++)disc(g,114+x*30,22+y*30,11,c[(x*2+y+i)%6]);for(let x=0;x<6;x++)disc(g,22+x*31,124,12,c[(x*5+2+i)%6])}]]))
}
export function prints(mobile){
 const q=mobile?.5:1,canvas=document.createElement('canvas');canvas.width=W*q;canvas.height=H*q
 const g=pen(canvas.getContext('2d'),letters);g.scale(q,q);g.fillStyle='#000';g.fillRect(0,0,W,H)
 const at={};let foot=0,free=[[0,0,W,H]]
 for(const [key,[w,h,draw]] of Object.entries(cells).sort((a,b)=>b[1][1]-a[1][1]||b[1][0]-a[1][0])){
  const e=w+8,f=h+8,spot=free.filter(q=>q[2]>=e&&q[3]>=f).sort((a,b)=>a[1]+f-(b[1]+f)||a[0]-b[0])[0]
  if(!spot)throw Error('印刷面の領域が足りません '+key)
  const [X,Y]=spot,x=X+4,y=Y+4,next=[]
  for(const q of free){
   const [a,b,c,d]=q;if(X>=a+c||X+e<=a||Y>=b+d||Y+f<=b){next.push(q);continue}
   if(X>a)next.push([a,b,X-a,d]);if(X+e<a+c)next.push([X+e,b,a+c-X-e,d]);if(Y>b)next.push([a,b,c,Y-b]);if(Y+f<b+d)next.push([a,Y+f,c,b+d-Y-f])
  }
  free=next.filter((q,i)=>!next.some((r,j)=>j!==i&&r[0]<=q[0]&&r[1]<=q[1]&&r[0]+r[2]>=q[0]+q[2]&&r[1]+r[3]>=q[1]+q[3]&&(j<i||r[2]*r[3]>q[2]*q[3])))
  foot=Math.max(foot,Y+f)
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(g,w,h);g.restore()
  at[key]={x:(x+1.5)/W,y:(y+1.5)/H,w:(w-3)/W,h:(h-3)/H,ratio:w/h}
 }
 const texture=new T.CanvasTexture(canvas);texture.flipY=false;texture.anisotropy=mobile?2:8;fixedPrint(texture)
 return {at,texture,canvas,used:foot,dispose(){texture.dispose();canvas.width=canvas.height=1}}
}
