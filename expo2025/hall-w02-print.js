// W02 TECH WORLD 館内の版面。
// 文言は会期映像と写真で読めたものだけを組み直す。読めない注記・説明文は描かず、照合表に未読として残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const sans='"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif',latin='"Helvetica Neue",Arial,"Noto Sans JP",sans-serif'
const empty=()=>{const t=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);t.needsUpdate=true;return t}
function canvas(w,h,alpha,draw){
 if(typeof document==='undefined')return empty()
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=pen(c.getContext('2d',{alpha}),letters)
 if(!g)return empty()
 draw(g)
 const t=new T.CanvasTexture(c)
 t.flipY=false;t.anisotropy=8
 t.minFilter=T.LinearMipmapLinearFilter
 return t
}
// 2048×1024 の中の位置。[左,上,幅,高さ]
export const area={
 finale:[0,260,1024,252],ask:[0,0,940,250],icons:[1024,0,1024,250],soon:[1024,260,620,120],
 maji:[0,520,520,200],tech:[0,730,520,130],city:[540,520,380,500],exit:[1660,260,180,180],emergency:[940,520,220,300],both:[1850,260,180,180],arrow:[1180,520,120,120],
 ask2:[1180,660,700,250],one:[1320,520,120,120]
}
export function region(name){
 const [x,y,w,h]=area[name]
 return [x/2048,(y+h)/1024,(x+w)/2048,y/1024]
}
function appliances(g){
 // 青い帯の線画。並びは 腕時計・携帯電話・テレビ・冷蔵庫・洗濯機・自動車・列車・飛行機(ozd_uvGB3d8 23:50-24:30)。
 // 個数は読めた4種だけに添える。
 g.strokeStyle='#eef3ff';g.fillStyle='#eef3ff';g.lineWidth=3.2;g.lineJoin=g.lineCap='round';g.textAlign='center'
 const label=(s,x)=>{g.font='600 20px '+latin;g.fillText(s,x,42)}
 const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.stroke()}
 const path=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
 const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.stroke()}
 // 腕時計
 rr(26,122,40,46,9);rr(33,92,26,30,3);rr(33,168,26,30,3)
 // 携帯電話
 rr(104,100,46,94,7);path(118,110,136,110);ring(127,182,4)
 // テレビ
 label('100-200 chips',268);rr(198,86,140,92,4);rr(206,94,124,74,2);path(238,190,298,190);path(268,178,268,190)
 // 冷蔵庫。三段の扉、上段に雪の印。
 label('50-100 chips',420);rr(384,72,72,128,5);path(384,112,456,112);path(384,158,456,158);path(394,122,394,146);path(394,168,394,190)
 for(let i=0;i<3;i++){const c=9*Math.cos(i*Math.PI/3),d=9*Math.sin(i*Math.PI/3);path(432-c,92-d,432+c,92+d)}
 // 洗濯機。上に丸・四角・丸、側面に刻みのある丸窓、足二つ。
 label('50-100 chips',560);rr(512,76,96,118,5);path(512,104,608,104);ring(526,90,5);rr(541,84,38,12,2);ring(594,90,5);ring(560,148,33);ring(560,148,24)
 path(516,136,522,136);path(516,148,522,148);path(516,160,522,160);path(604,136,598,136);path(604,148,598,148);path(604,160,598,160);path(526,194,526,201);path(594,194,594,201)
 // 自動車の正面。側鏡、斜めの前照灯、車輪二つ。
 label('1500-3000 chips',724);path(676,140,692,102,756,102,772,140);rr(666,140,116,42,9);rr(676,182,20,17,3);rr(752,182,20,17,3);rr(658,122,14,10,4);rr(776,122,14,10,4)
 path(676,150,700,156,696,166,678,162,676,150);path(772,150,748,156,752,166,770,162,772,150);rr(706,160,36,11,2)
 // 列車の正面。細長い流線形と長い窓。
 g.beginPath();g.moveTo(832,196);g.bezierCurveTo(828,140,838,82,862,78);g.bezierCurveTo(886,82,896,140,892,196);g.closePath();g.stroke()
 g.beginPath();g.moveTo(846,136);g.bezierCurveTo(848,108,854,92,862,92);g.bezierCurveTo(870,92,876,108,878,136);g.closePath();g.stroke();path(840,168,850,162);path(884,168,874,162);path(824,204,900,204)
 // 飛行機。上から見た形。
 path(962,74,955,92,955,122,916,150,916,160,955,146,957,180,944,192,944,199,962,193,980,199,980,192,967,180,969,146,1008,160,1008,150,969,122,969,92,962,74)
}
export function print(){
 return canvas(2048,1024,true,g=>{
  g.clearRect(0,0,2048,1024);g.textBaseline='alphabetic'
  const put=(s,x,y,size,weight=600,font=sans,color='#f3f6ff',align='left',space=0)=>{
   g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign=align;if('letterSpacing' in g)g.letterSpacing=space+'px';g.fillText(s,x,y);if('letterSpacing' in g)g.letterSpacing='0px'}
  put('毎日の生活の中で、どれくらいの量の',20,60,47,700)
  put('ICチップが使われているでしょうか？',20,118,47,700)
  put('How many chips do you think we interact with everyday?',20,172,34,500,latin)
  put('猜猜看，一個人一天的生活中會接觸到多少顆晶片？',20,226,33,500)
  g.save();g.translate(1024,0);appliances(g);g.restore()
  // 二つ目の問い。英文と中文は途中から暗くて読めないため、読めた所までで薄れさせる。
  const fade=(s,x,y,size,weight,font,from,to)=>{const q=g.createLinearGradient(x+from,0,x+to,0);q.addColorStop(0,'rgba(243,246,255,1)');q.addColorStop(1,'rgba(243,246,255,0)');put(s,x,y,size,weight,font,q)}
  put('世界で最も先端的なICチップは',1200,718,42,700)
  put('どこで作られているでしょうか？',1200,772,42,700)
  fade('Where do you think advanced',1200,832,34,500,latin,250,450)
  fade('世界上生產最多先進',1200,886,33,500,sans,170,300)
  put('1',1380,620,104,700,latin,'#f4f5f6','center')
  put('TECH WORLD',512,352,104,800,latin,'#ffffff','center')
  put('世界をつなぎ、より良い未来の暮らしへ',512,408,38,600,sans,'#ffffff','center')
  put('CONNECTING THE WORLD, CREATING BETTER FUTURE LIVES',512,454,31,600,latin,'#ffffff','center')
  put('連結世界 共創未來美好生活',512,500,38,600,sans,'#ffffff','center')
  put('SEE YOU AGAIN SOON!',1034,312,50,600,latin,'#e9e9ec')
  put('THANKS FOR COMING.',1034,366,40,500,latin,'#e9e9ec')
  put('神農生活',260,625,112,700,'"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif','#ffffff','center')
  put('MAJI TREATS',260,694,50,600,latin,'#ffffff','center',5)
  put('TECH WORLD',260,832,82,800,latin,'#2389c2','center')
  put('城市不只是建築的堆砌，',730,640,28,500,sans,'#e6e2d8','center')
  put('而是人們的記憶與夢想。',730,684,28,500,sans,'#e6e2d8','center')
  put('A city is more than stone',730,890,25,500,latin,'#e6e2d8','center')
  put('and steel, but dreams we chase',730,926,25,500,latin,'#e6e2d8','center')
  put('and memories we make.',730,962,25,500,latin,'#e6e2d8','center')
  // 避難口。白地に緑の矢印と人形。
  const man=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineWidth=9;g.lineCap=g.lineJoin='round';g.beginPath();g.arc(8,-34,8,0,7);g.fill();g.beginPath();g.moveTo(2,-20);g.lineTo(-6,6);g.lineTo(12,16);g.lineTo(10,38);g.moveTo(-6,6);g.lineTo(-12,24);g.lineTo(-30,26);g.moveTo(0,-14);g.lineTo(20,-6);g.moveTo(0,-14);g.lineTo(-18,-4);g.stroke();g.restore()}
  const arrow=(x,y,d)=>{g.fillStyle='#0b7a45';g.beginPath();g.moveTo(x+34*d,y);g.lineTo(x+2*d,y-30);g.lineTo(x+2*d,y-12);g.lineTo(x-34*d,y-12);g.lineTo(x-34*d,y+12);g.lineTo(x+2*d,y+12);g.lineTo(x+2*d,y+30);g.closePath();g.fill()}
  g.fillStyle='#f4fbf4';g.fillRect(1660,260,180,180);arrow(1750,340,1.65);g.strokeStyle='#0b7a45';g.lineWidth=4;g.strokeRect(1674,392,34,38);man(1691,413,.36,'#0b7a45')
  g.fillStyle='#f4fbf4';g.fillRect(1850,260,180,180);arrow(1902,330,-1);arrow(1978,330,1);g.strokeRect(1922,388,36,40);man(1940,410,.38,'#0b7a45')
  man(1050,600,1,'#e8e8e8');put('EMERGENCY',1050,700,30,600,latin,'#e8e8e8','center');put('EXIT ONLY',1050,736,30,600,latin,'#e8e8e8','center')
 })
}
// 神農生活の献立。画面5枚と、台に置いた品書き。別々の来場者の写真(2025年5月、9月)で読めた字だけを組む。料理の写真は描かない。
const sheets={board:[0,0,1200,632],sheet:[0,640,1200,720],snack:[1200,0,1200,632],tea:[1200,640,1200,632],drink:[1200,1280,1200,632],ice:[0,1368,1200,632]}
export function menuRegion(name){const [x,y,w,h]=sheets[name];return [x/2400,(y+h)/2000,(x+w)/2400,y/2000]}
export function menus(){
 return canvas(2400,2000,false,g=>{
  g.textBaseline='alphabetic'
  const serif='"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif'
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},put=(s,x,y,size,weight=500,color='#16171a',font=sans,align='left')=>{g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y)}
  const mark=(n,x,y,r,open)=>{g.beginPath();g.arc(x,y,r,0,7);if(open){g.strokeStyle='#f4f2ee';g.lineWidth=1.6;g.stroke()}else{g.fillStyle='#16171a';g.fill()}put(n,x,y+r*.5,r*1.4,700,'#f4f2ee',latin,'center')}
  // 右端の画面「台湾の名物料理」
  box(0,0,1200,632,'#cfe0f2');put('台湾の名物料理',130,82,42,700);put('台灣特色美食',440,60,20,500,'#16171a',serif);put('Taiwanese Specialties',440,84,19,500,'#16171a',latin)
  mark('1',128,498,14);put('神農生活ルーローハン',156,510,32,600);put('神農生活魯肉飯',156,541,23,500,'#16171a',serif);put('Taiwanese Signature Pork Rice',156,567,20,500,'#16171a',latin);put('¥1,650',500,567,30,700,'#16171a',latin)
  mark('2',735,60,14);mark('3',650,356,14)
  box(890,380,310,252,'#17120f');mark('2',920,418,12,true);put('台湾ソーセージ豚まん',942,427,23,600,'#f4f2ee');put('¥880',942,490,25,700,'#f4f2ee',latin)
  mark('3',920,528,12,true);put('おもちのシロップ煮棗包み',942,537,20,600,'#f4f2ee');put('Handmade Red Date Mochi',942,574,15,500,'#f4f2ee',latin);put('¥1,450',942,608,25,700,'#f4f2ee',latin)
  put('點水樓手工紅棗麻糬',942,557,15,500,'#f4f2ee',serif);put('Special Sausage Fukuju Pork Bun',942,467,15,500,'#f4f2ee',latin)
  // 残りの画面4枚。左から、かき氷、飲み物、茶、点心。
  const dark='#16171a',frame=(name,title,zh,en,tx,ty,zx)=>{const [x,y,w,h]=sheets[name];g.save();g.translate(x,y);box(0,0,w,h,'#cfe0f2');put(title,tx,ty,42,700);put(zh,zx,ty-22,20,500,dark,serif);put(en,zx,ty+2,19,500,dark,latin)}
  frame('ice','台湾特製かき氷','台灣特色冰品','Taiwanese Snow Ice',150,82,470);box(620,0,580,335,'#d9e8f4')
  mark('14',112,538,14);put('愛文マンゴーミルクかき氷',136,549,32,600);put('Mango Snow Ice',136,606,20,500,dark,latin);put('¥1,850',500,590,30,700,dark,latin)
  mark('15',935,408,14);put('金鑽パイナップル',920,452,28,600);put('ミルクかき氷',920,484,28,600);put('金鑽鳳梨雪花冰',920,511,20,500,dark,serif);put('Pineapple Snow Ice',920,534,17,500,dark,latin);put('¥1,850',940,590,30,700,dark,latin);box(655,556,186,30,'#17120f');put('2025年6月発売予定',748,578,17,600,'#f4f2ee',sans,'center');g.restore()
  frame('drink','台湾特産ドリンク','台灣風味特調','Taiwanese Specialty Drinks',85,82,370);box(622,0,290,332,'#d9e8f4');box(912,338,288,294,'#17120f')
  mark('10',95,541,14);put('ミルクティー',120,553,32,600);put('特色鮮奶茶',120,582,20,500,dark,serif);put('Specialty Milk Tea',120,604,18,500,dark,latin);put('¥850',470,590,30,700,dark,latin);mark('11',652,42,14);mark('12',945,42,14);mark('13',652,372,14)
  ;[['11','台湾紅茶','古早味紅茶','Traditional Black Tea','¥750'],['12','台湾豆乳','古早味豆漿','Traditional Soy Milk','¥750'],['13','タピオカミルクティー','招牌珍珠奶茶','Signature Bubble Tea','¥950']].forEach(([n,a,b,c,p],i)=>{const t=378+i*93;mark(n,942,t-8,12,true);put(a,962,t,21,600,'#f4f2ee');put(b,962,t+18,15,500,'#f4f2ee',serif);put(c,962,t+34,14,500,'#f4f2ee',latin);put(p,962,t+60,23,700,'#f4f2ee',latin)});g.restore()
  frame('tea','台湾特産茶','台灣特色茶飲','Taiwanese Signature Tea Drinks',85,82,325);box(890,0,310,632,'#c3d3e2')
  ;[['6','四季春烏龍茶','四季春烏龍茶','Oolong Tea','¥750'],['7','四季春ミルク','四季春鮮奶茶','Milk Tea','¥850'],['8','四季春フルーツティ','四季春水果茶','Fruit Tea','¥950']].forEach(([n,a,b,c,p],i)=>{const x=150+i*295;mark(n,x,186,13);put(a,x,238,28,600,dark,sans,'center');put(b,x,268,20,500,dark,serif,'center');put('Four Seasons Spring',x,294,17,500,dark,latin,'center');put(c,x,314,17,500,dark,latin,'center');put(p,x,352,27,700,dark,latin,'center')})
  mark('9',1130,186,13);[...'タピオカ四季春ミルク'].forEach((s,i)=>put(s,1130,226+i*24,22,600,dark,sans,'center'));[...'四季春珍珠奶茶'].forEach((s,i)=>put(s,1098,222+i*21,17,500,dark,serif,'center'));g.save();g.translate(1066,206);g.rotate(Math.PI/2);put('Four Seasons Spring Pearl Milk Tea',0,0,16,500,dark,latin);g.restore();put('¥950',1040,560,28,700,dark,latin);g.restore()
  frame('snack','人気の台湾点心','台灣人氣點心','Popular Taiwanese Snacks',95,94,405);box(660,0,540,632,'#a9b3b2')
  mark('4',60,462,14);put('連珍タロ芋ケーキ',84,473,32,600);put('連珍芋泥蛋糕',84,500,20,500,dark,serif);put('Lenjen Taro Paste Cake',84,521,18,500,dark,latin);put('¥1,350',440,505,30,700,dark,latin)
  mark('5',60,551,14);put('洪瑞珍サンド',84,562,32,600);put('洪瑞珍三明治',84,589,20,500,dark,serif);put('Hung Rui Chen Sandwich',84,610,18,500,dark,latin);put('¥880',440,594,30,700,dark,latin);g.restore()
  // 台の上の品書き。照り返しで消えた行と、小さく崩れた品名は空けた。
  const o=640;box(0,o,1200,720,'#eeebe6');box(0,o+92,1200,628,'#d9dce4')
  put('神 農 生 活',40,o+60,36,500,'#16171a',serif);put('TAIWAN',420,o+42,18,600,'#16171a',latin);put('SELECT GROCERY',420,o+64,18,600,'#16171a',latin)
  put('TECH WORLD',690,o+42,18,600,dark,latin);put('万博期間限定店',690,o+66,20,600);put('[ MENU ]',1050,o+46,24,600,dark,latin)
  put('台灣特色美食',204,o+115,11,500,dark,serif);put('Taiwanese Specialties',204,o+128,11,500,dark,latin);mark('1',50,o+336,9);put('神農生活ルーローハン',66,o+342,17,600);put('神農生活魯肉飯',66,o+358,12,500,dark,serif);put('Taiwanese Signature Pork Rice',66,o+372,11,500,dark,latin);put('¥1,650',248,o+362,16,700,dark,latin);mark('2',345,o+112,8);mark('3',345,o+256,8)
  put('Special Sausage Fukuju Pork Bun',535,o+291,6.4,500,'#f4f2ee',latin);put('點水樓手工紅棗麻糬',535,o+348,7,500,'#f4f2ee',serif);put('Handmade Red Date Mochi',535,o+356,6.4,500,'#f4f2ee',latin)
  put('台灣人氣點心',814,o+115,11,500,dark,serif);put('Popular Taiwanese Snacks',814,o+128,11,500,dark,latin);mark('4',678,o+318,8);put('連珍タロ芋ケーキ',692,o+323,15,600);put('連珍芋泥蛋糕',692,o+337,11,500,dark,serif);put('Lenjen Taro Paste Cake',692,o+349,10,500,dark,latin);put('¥1,350',838,o+336,15,700,dark,latin);mark('5',678,o+368,8);put('洪瑞珍サンド',692,o+373,15,600);put('洪瑞珍三明治',692,o+386,11,500,dark,serif);put('Hung Rui Chen Sandwich',692,o+397,10,500,dark,latin);put('¥880',838,o+386,15,700,dark,latin)
  put('台湾特製かき氷',925,o+126,20,700);put('台灣特色冰品',1072,o+115,11,500,dark,serif);put('Taiwanese Snow Ice',1072,o+128,11,500,dark,latin)
  mark('14',1086,o+166,8);put('愛文マンゴー',1080,o+189,14,600);put('ミルクかき氷',1080,o+206,14,600);put('Mango Snow Ice',1080,o+222,10,500,dark,latin);put('¥1,850',1080,o+242,14,700,dark,latin)
  mark('15',1086,o+276,8);put('金鑽パイナップル',1080,o+299,13.5,600);put('ミルクかき氷',1080,o+316,14,600);put('金鑽鳳梨雪花冰',1080,o+331,11,500,dark,serif);put('Pineapple Snow Ice',1080,o+344,10,500,dark,latin);put('¥1,850',1080,o+363,14,700,dark,latin);g.strokeStyle=dark;g.lineWidth=1.2;g.strokeRect(1080,o+371,110,17);put('2025年6月発売予定',1135,o+384,10.5,500,dark,sans,'center')
  put('台灣特色茶飲',166,o+404,11,500,dark,serif);put('Taiwanese Signature Tea Drinks',166,o+417,11,500,dark,latin);put('台灣風味特調',862,o+404,11,500,dark,serif);put('Taiwanese Specialty Drinks',862,o+417,11,500,dark,latin)
  ;[...'四季春珍珠奶茶'].forEach((s,i)=>put(s,612,o+476+i*14,11,500,dark,serif,'center'));mark('11',936,o+416,8);mark('12',1095,o+416,8);mark('13',936,o+560,8)
  put('台湾の名物料理',40,o+126,22,700);box(505,o+250,140,140,'#1d1b1a');mark('2',522,o+274,8,true);put('台湾ソーセージ豚まん',535,o+279,10.5,600,'#f4f2ee');put('¥880',535,o+306,13,700,'#f4f2ee',latin);mark('3',522,o+334,8,true);put('おもちのシロップ煮棗包み',535,o+338,8.6,600,'#f4f2ee');put('¥1,450',535,o+366,13,700,'#f4f2ee',latin)
  put('人気の台湾点心',665,o+126,20,700);put('台湾特産茶',40,o+416,24,700);put('台湾特産ドリンク',665,o+416,24,700)
  ;[['6','四季春烏龍茶','四季春烏龍茶','Oolong Tea','¥750'],['7','四季春ミルク','四季春鮮奶茶','Milk Tea','¥850'],['8','四季春フルーツティ','四季春水果茶','Fruit Tea','¥950']].forEach(([n,a,b,c,p],i)=>{const x=90+i*160;box(x-79,o+430,158,290,['#d6dae2','#dfe1e6','#d8d9e0'][i]);mark(n,x,o+452,9);put(a,x,o+484,17,700,'#16171a',sans,'center');put(b,x,o+504,13,500,'#16171a',serif,'center');put('Four Seasons Spring',x,o+522,12,500,'#16171a',latin,'center');put(c,x,o+537,12,500,'#16171a',latin,'center');put(p,x,o+562,17,700,'#16171a',latin,'center')})
  mark('9',632,o+452,9);[...'タピオカ四季春ミルク'].forEach((s,i)=>s==='ー'?0:put(s,632,o+482+i*18,16,700,'#16171a',sans,'center'));put('¥950',560,o+690,18,700,'#16171a',latin)
  mark('10',690,o+640,10);put('ミルクティー',708,o+648,21,700);put('特色鮮奶茶',708,o+668,14,500,'#16171a',serif);put('Specialty Milk Tea',708,o+686,13,500,'#16171a',latin);put('¥850',890,o+684,19,700,'#16171a',latin)
  box(1080,o+520,120,200,'#1d1b1a');;[['11','台湾紅茶','古早味紅茶','Traditional Black Tea','¥750'],['12','台湾豆乳','古早味豆漿','Traditional Soy Milk','¥750'],['13','タピオカミルクティー','招牌珍珠奶茶','Signature Bubble Tea','¥950']].forEach(([n,a,b,c,p],i)=>{const t=o+546+i*62;mark(n,1090,t-4,6,true);put(a,1099,t,i===2?9.4:12,600,'#f4f2ee');put(b,1099,t+12,8.5,500,'#f4f2ee',serif);put(c,1099,t+22,8,500,'#f4f2ee',latin);put(p,1099,t+38,13,700,'#f4f2ee',latin)})
 })
}
// 8枚の絵。題材と大きな構図は会期映像の静止画を見て線と面で描き直した簡略図で、原画の複写ではない。
export function paintings(small){
 const k=small?.5:1
 return canvas(2048*k,1820*k,false,g=>{
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
  const oval=(c,x,y,a,b=a,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
  const line=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
  const wash=(cs,a=0,b=178)=>{const q=g.createLinearGradient(0,a,0,b);cs.forEach((c,i)=>q.addColorStop(i/(cs.length-1),c));g.fillStyle=q;g.fillRect(0,a,100,b-a)}
  const dabs=(n,cs,x,y,w,h,s=3,o=.25)=>{for(let i=0;i<n;i++){g.globalAlpha=o+o*1.6*rnd();oval(cs[Math.floor(rnd()*cs.length)],x+rnd()*w,y+rnd()*h,s*(.4+rnd()),s*(.15+.35*rnd()),rnd()*3)}g.globalAlpha=1}
  const list=[
   ()=>{ // 二人の奏者
    wash(['#cfd6d3','#b9c4c3']);for(let i=0;i<9;i++)line('#22262b',1.1,0,112+i*2.6,100,112+i*2.6);poly('#1c2126',0,138,100,138,100,178,0,178)
    for(const [x,s,c]of [[32,.92,'#4d9aa0'],[66,1.08,'#54b7b4']]){poly(c,x-11*s,72,x+11*s,72,x+17*s,150,x-15*s,150);poly('#eed9c6',x-3*s,56,x+3*s,56,x+3*s,72,x-3*s,72);oval('#f1dcc9',x,50,6.2*s,8*s);poly('#14171b',x-7*s,50,x-6*s,41,x+5*s,40,x+7*s,48,x+2*s,45,x-4*s,46);oval('#14171b',x+5*s,43,3.6*s);for(const d of[-2.4,2.2]){line('#2a2322',.5,x+d-1,49.5,x+d+1,49.5);line('#2a2322',.4,x+d-1.4,47,x+d+1.2,46.6)}line('#b3202a',.9,x-1,54,x+1,54);dabs(26,['#d8eeea','#d9c14d'],x-10,78,20,66,1.5);line('#eed9c6',4,x-8*s,80,x-2*s,98,x+8*s,94);oval('#b3202a',x-5,165,4,2);oval('#b3202a',x+5,166,4,2)}
    oval('#d79032',70,96,12,13);oval('#f0c777',70,96,9.6,10.4);line('#5b2f18',2.6,76,88,90,60);line('#1c1c1c',.5,66,100,88,63);line('#d9d2bd',1.5,14,60,38,57)
    line('#2b8449',5,60,150,58,170)},
   ()=>{ // 街角のスクーター
    wash(['#dfd3cb','#efe6d8','#d5c3b9']);poly('#c58d7a',0,30,24,42,24,108,0,122);poly('#7eb0a5',24,48,38,54,38,104,24,108);poly('#d99c5a',100,20,74,44,74,106,100,124);poly('#93a4b8',74,48,62,56,62,102,74,106);poly('#8d9db4',46,34,54,34,56,102,44,102);line('#a9b4c4',1.2,50,34,50,18)
    for(const [x,y,w,h,c]of [[5,58,8,26,'#1f8f56'],[16,62,6,16,'#c4322f'],[80,52,8,24,'#d3b22e'],[90,60,7,24,'#2566a5'],[66,66,5,14,'#c4322f']]){poly(c,x,y,x+w,y+2,x+w,y+h,x,y+h);line('#f7f0df',.8,x+w/2,y+4,x+w/2,y+h-3)}
    dabs(120,['#fff7ec','#b7a5a5','#d4b8a8'],0,104,100,74,5);oval('#4c4a50',34,151,8.6);oval('#4c4a50',72,148,8.6);oval('#d8d8dc',34,151,4.8);oval('#d8d8dc',72,148,4.8);poly('#71808e',26,132,48,128,57,140,68,118,75,122,78,140,60,146,38,146);poly('#3a4148',24,128,46,124,47,129,26,133);line('#2d3237',2,64,112,72,121)
    poly('#59606a',36,94,50,92,57,122,46,129,36,124);line('#59606a',5,48,100,62,114);line('#3b4350',6.5,46,124,60,126,60,141);oval('#e8e9ea',45,84,8,8.4);poly('#262b31',47,81,54,82,53,88,46,88)},
   ()=>{ // 貝を背に立つ像
    wash(['#8fb7cf','#c7d9dd','#d9cfbd']);dabs(90,['#f5efe0','#a8c6d6'],0,0,100,110,8);oval('#e8a860',52,34,13,12);oval('#5e7f96',50,112,25,42);oval('#a5b9bf',50,112,20,37);for(let i=-4;i<=4;i++)line('#50707f',.6,50,150,50+i*5,82)
    poly('#d9d0c4',44,56,57,56,59,74,56,90,60,108,55,146,46,146,43,108,46,90,42,74);oval('#d9d0c4',51,46,5.6,7.4);poly('#8c7a6b',45,45,47,37,55,37,57,45,51,41);line('#d9d0c4',4,43,60,35,82,31,104);line('#d9d0c4',4,58,60,66,82,70,104);line('#b7ab9e',1,51,108,51,144);oval('#8b8275',50,150,22,5);poly('#b8ab95',18,154,82,154,88,178,12,178);dabs(60,['#e9dcc3','#8e8271'],10,152,80,26,4)},
   ()=>{ // 丸い樹冠と瓦屋根
    wash(['#a9d0dc','#cfe4e2','#d9e3cd']);for(const [x,y,w]of [[2,36,28],[70,26,30]]){poly('#d9d5cc',x,y,x+w,y,x+w,104,x,104);for(let i=0;i<4;i++)for(let j=0;j<8;j++)poly('#5f93ab',x+3+i*w*.24,y+5+j*8,x+3+i*w*.24+w*.15,y+5+j*8,x+3+i*w*.24+w*.15,y+10+j*8,x+3+i*w*.24,y+10+j*8)}
    poly('#a14f35',12,72,24,62,66,62,78,72,74,75,16,75);poly('#e4cfae',20,75,70,75,70,92,20,92);for(let i=0;i<6;i++)poly('#8f3b2c',23+i*8,77,26+i*8,77,26+i*8,92,23+i*8,92)
    oval('#3d8740',50,122,44,34);dabs(420,['#6fb04a','#2c6b36','#a3c95c','#1f5630'],8,90,84,58,3.6);for(let i=0;i<8;i++)line('#a4614f',1.6,50,158,20+i*9,132+6*Math.sin(i*2),14+i*10,116+8*Math.cos(i));oval('#6f9e8e',50,164,48,10);dabs(70,['#c0d6c0','#c7776a'],4,156,92,20,4)},
   ()=>{ // 鶯歌駅に入る電車
    wash(['#d6dad8','#b9c2c4']);poly('#6d7377',0,0,100,0,100,22,0,30);for(let i=0;i<6;i++)line('#4b5155',1.4,i*20,0,i*20-10,28);poly('#f2f2ee',6,34,86,32,86,56,6,58);line('#2d3338',1,6,34,86,32,86,56,6,58,6,34);g.fillStyle='#2d3338';g.textAlign='center';g.font='700 13px '+sans;g.fillText('鶯歌',46,46);g.font='600 5.4px '+latin;g.fillText('YINGGE',46,53.4)
    poly('#e9eceb',0,70,100,64,100,150,0,150);poly('#2470b5',0,104,100,100,100,122,0,126);poly('#f0b52c',0,126,100,122,100,132,0,136);for(let i=0;i<3;i++){poly('#32495c',6+i*33,78,30+i*33,76.8,30+i*33,97,6+i*33,98);line('#b7cdd8',1,10+i*33,94,20+i*33,79)}
    line('#7f898d',1,68,66,68,150);poly('#8c8f8e',0,150,100,150,100,178,0,178);poly('#e4bd2d',0,152,100,152,100,157,0,157)},
   ()=>{ // 黄色い荷を担ぐ人
    wash(['#6b2d1e','#a34a24','#3c4a4a']);dabs(160,['#d06a2c','#7f2c1b','#e6a14a','#2f6a6c'],0,0,100,178,8);poly('#e2ac1d',22,24,76,18,84,44,72,56,28,58,18,44);dabs(60,['#f7d75a','#a97312'],20,20,62,36,4);poly('#a75d38',38,58,58,56,59,80,39,82);poly('#6c361f',38,62,40,54,57,53,58,61);line('#262024',1.3,43,68,48,68);line('#262024',1.3,52,67,56,67)
    poly('#f0ead9',28,92,40,82,60,80,74,92,72,150,30,150);line('#a75d38',9,29,96,20,74,26,50);line('#a75d38',9,73,96,80,72,74,48);poly('#4a5560',30,150,72,150,76,178,28,178);dabs(40,['#fffaf0','#c4b69a'],30,90,42,56,3)},
   ()=>{ // 街路の先の高層塔
    wash(['#7fb4de','#cfe2ec','#efe2d2']);poly('#4f87a8',44,30,56,30,58,38,42,38);for(let i=0;i<8;i++)poly(i%2?'#4c86a6':'#5d9bb8',43.5-i*.3,38+i*9,56.5+i*.3,38+i*9,54.6+i*.3,47+i*9,45.4-i*.3,47+i*9);poly('#4c86a6',41,110,59,110,60,122,40,122);line('#4f87a8',1.6,50,30,50,10)
    poly('#d8a27c',0,46,28,72,28,142,0,160);poly('#e2c18f',100,40,70,70,70,142,100,160);for(let i=0;i<7;i++){poly(['#c23a32','#2c6fb0','#e0b230','#26895a'][i%4],3+i*3.3,74+i*5,6.4+i*3.2,75+i*5,6.4+i*3.2,96+i*4,3+i*3.3,96+i*4);poly(['#e0b230','#c23a32','#2c6fb0'][i%3],97-i*3.7,72+i*5,93.4-i*3.6,73+i*5,93.4-i*3.6,94+i*4,97-i*3.7,95+i*4)}
    poly('#8e9197',0,178,28,140,70,140,100,178);line('#f3efe4',1.6,49,178,49,144);for(let i=0;i<9;i++)oval(i%2?'#3c4048':'#b1473a',14+rnd()*72,150+rnd()*24,2.4,3.6)},
   ()=>{ // 廟に集う人々
    wash(['#c98f86','#d7b8a5','#a9a49b']);for(let i=0;i<34;i++)oval(['#d9862f','#cb5a4b','#e6c9a2','#5b83a0','#2f4f6a','#e39aa0'][i%6],4+rnd()*92,6+rnd()*48,5,6.4);poly('#cc7a70',0,84,100,80,100,96,0,100);for(let i=0;i<18;i++){const x=5+(i%6)*18+rnd()*6,y=62+Math.floor(i/6)*9;oval('#2b2422',x,y,3,3.4);oval('#e8c4a8',x,y+1.4,2.4,2.6);poly(['#637b78','#c97f8e','#d8d2c4'][i%3],x-5,y+5,x+5,y+5,x+6,y+18,x-6,y+18)}
    poly('#d9662a',34,112,66,110,74,150,28,152);dabs(50,['#f0b04a','#9e3420'],32,112,38,38,3);oval('#e8c4a8',50,101,7.4,8.6);poly('#24201f',44,104,56,104,53,122,50,126,46,121);poly('#5b2a22',41,97,42,87,58,86,59,96);poly('#3a75a4',44,131,58,131,58,137,44,137)
    for(let i=0;i<7;i++){const x=6+i*15,y=150+(i%2)*6;oval('#e8c4a8',x,y,4,4.6);poly('#211d1e',x-4.6,y-1,x-3,y-6,x+3,y-6,x+4.6,y-1,x,y-3);poly(['#3f464f','#e8e2d6','#9a4b48'][i%3],x-7,y+6,x+7,y+6,x+9,178,x-9,178)}}
  ]
  for(let i=0;i<8;i++){g.save();g.scale(k,k);g.translate((i%4)*512,Math.floor(i/4)*910);g.scale(5.12,910/178);g.beginPath();g.rect(0,0,100,178);g.clip();list[i]();dabs(420,['#ffffff','#3a2c28','#d9b48a'],0,0,100,178,1.7,.045);g.restore()}
 })
}
