// P19 右棟の店。掲示と画面を一枚へまとめて描く。写真は貼らず、版面・配色・文から描き直す。
// 文は 2025-07-25 と 07-30 の来場者写真で一字ずつ読めたものだけ。読めない札は色と形だけにして字を入れない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {leaf} from './p19-food-kit.js'
// 1024四方に置く各図の範囲 [x,y,幅,高さ]
export const cells={menu:[0,0,640,888],sign:[0,896,900,128],screen:[648,0,376,212],flag:[648,220,240,120],arrow:[896,220,120,84],dish:[648,350,260,170],line:[648,528,376,48],plate:[896,312,120,28]}
export function region(name){
 const [x,y,w,h]=cells[name],p=.75
 return [(x+p)/1024,1-(y+h-p)/1024,(x+w-p)/1024,1-(y+p)/1024]
}
const jp='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif',latin='"Helvetica Neue",Arial,'+jp,red='#c8202b',ink='#241d1f',navy='#2f3472'
function shape(c,p,fill){c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=fill;c.fill()}
function maple(c,x,y,r,fill){shape(c,leaf.map(([a,b])=>[x+a*r,y+b*r]),fill)}
function badge(c,x,y,r,fill=red){c.beginPath();c.arc(x,y,r*.94,0,7);c.strokeStyle=fill;c.lineWidth=r*.12;c.stroke();maple(c,x,y,r*.70,fill)}
// 指定した幅へ詰める
function fit(c,text,x,y,size,width,color=ink,weight=600,font=latin){
 c.font=`${weight} ${size}px ${font}`;const w=c.measureText(text).width
 c.save();c.translate(x,y);if(width&&w>0)c.scale(width/w,1);c.fillStyle=color;c.fillText(text,0,0);c.restore()
}
const next=(s=>()=>{s=Math.imul(s^s>>>15,2246822507)+0x9e3779b9|0;return ((s^s>>>13)>>>0)/4294967296})
// 紙の舟形の器に盛った揚げ芋。輪郭は献立の写真から測った四隅。三種は、ソースの濃い所の位置と、上にかかる物の色が違う。
// 三つ目までが色（ソース、揚げ芋、上の物）、四つ目が濃い所の中心と強さ、五つ目は品書きの行からの下がり、六つ目は上に掛かる細い線の色。
function dish(c,x,y,r,[sauce,fries,top,[gx,gy,deep],,line],seed){
 const n=next(seed),p=[[-1,-.18],[-.02,-.86],[1.04,-.12],[-.1,.88]],at=(a,b,k=1)=>[x+a*r*k,y+b*r*k],inside=(a,b)=>p.every((q,i)=>{const w=p[(i+1)%4];return (w[0]-q[0])*(b-q[1])-(w[1]-q[1])*(a-q[0])>.10})
 shape(c,p.map(q=>at(...q)),'#5a3a26');shape(c,p.map(q=>at(...q,.90)),sauce)
 c.lineCap='round'
 for(let j=0;j<150;j++){const a=n()*2.1-1,b=n()*1.8-.9,t=n()*3.14,l=r*(.10+.09*n());if(!inside(a*1.12,b*1.12)||n()<deep*Math.exp(-3.2*((a-gx)*(a-gx)+(b-gy)*(b-gy))))continue;const [u,v]=at(a,b);c.strokeStyle='#4a2a18';c.lineWidth=r*.085;c.beginPath();c.moveTo(u-Math.cos(t)*l,v-Math.sin(t)*l+r*.03);c.lineTo(u+Math.cos(t)*l,v+Math.sin(t)*l+r*.03);c.stroke();c.strokeStyle=fries[n()*fries.length|0];c.lineWidth=r*.058;c.beginPath();c.moveTo(u-Math.cos(t)*l,v-Math.sin(t)*l);c.lineTo(u+Math.cos(t)*l,v+Math.sin(t)*l);c.stroke()}
 for(let j=0;j<70;j++){const a=n()*1.7-.85,b=n()*1.4-.7;if(!inside(a*1.25,b*1.25))continue;const [u,v]=at(a,b);c.fillStyle=top[n()*top.length|0];c.beginPath();c.ellipse(u,v,r*(.04+.07*n()),r*(.03+.04*n()),n()*3,0,7);c.fill()}
 // 具の上を左右へ折り返す細い線。向きと位置は写真10に合わせた。折り返しの数と線の色は写真の細かさでは決めきれない
 if(line){c.strokeStyle=line;c.lineWidth=r*.03;c.beginPath();for(let j=0;j<=8;j++){const e=j/4-1,k=j%2?1:-1,[u,v]=at(-.07-.47*e-.38*k,-.08+.30*e-.30*k);j?c.lineTo(u,v):c.moveTo(u,v)}c.stroke()}
}
function menu(c){
 c.fillStyle='#eadfe4';c.fillRect(0,0,640,888)
 const pale='#e9c3bd',soft='#e6c8c3'
 // 上のカエデの影と、右下の大きな折り紙状の葉
 shape(c,[[232,58],[285,84],[262,112],[226,92]],pale);shape(c,[[290,58],[320,40],[352,60],[330,84],[300,84]],pale);shape(c,[[356,62],[402,58],[380,86]],pale);shape(c,[[430,76],[398,150],[380,146],[386,92]],pale);shape(c,[[214,92],[246,104],[240,140]],pale)
 shape(c,[[566,528],[618,576],[618,856],[510,856],[482,726],[424,606],[508,606]],pale);shape(c,[[346,700],[430,682],[468,722],[482,738],[494,846],[396,846],[372,780]],soft);shape(c,[[250,764],[326,766],[354,828],[250,828]],pale)
 shape(c,[[252,100],[378,82],[366,158],[246,158]],red);c.textAlign='center';c.textBaseline='middle'
 fit(c,'Menu',310,108,19,44,'#f6dfe0',500);fit(c,'La Poutinerie',310,127,19,104,'#f6dfe0',500);fit(c,'メニュー',310,146,17,66,'#f6dfe0',500,jp)
 fit(c,'FOOD',316,182,54,156,red,900)
 badge(c,250,224,10);c.textAlign='left';fit(c,'AIR CANADA',268,224,17,118,'#2c2527',600);fit(c,'プティーン',146,244,21,98,ink,700,jp);fit(c,'DESTINATION POUTINE',250,244,22,238,red,700)
 c.fillStyle='#3a3033';c.fillRect(40,258,560,2)
 const item=(y,no,ja,notes,en,en2,fr,fr2,price,top,seed)=>{
  c.textAlign='left';let h=y;fit(c,ja[0],42,h,18,ja[1],ink,600,jp);h+=16
  for(const [t,w] of notes){fit(c,t,42,h,11,w,ink,600,jp);h+=12}
  h+=4;fit(c,en[0],42,h,15,en[1],red,700);h+=14;for(const [t,w] of en2){fit(c,t,42,h,10.5,w,'#40363a',500);h+=11}
  h+=4;fit(c,fr[0],42,h,15,fr[1],navy,700);h+=14;fit(c,fr2[0],42,h,10.5,fr2[1],'#40363a',500)
  c.fillStyle=red;c.fillRect(560,y-8,40,40);c.textAlign='center';fit(c,String(no),580,y+13,24,0,'#f8ecec',700);fit(c,'¥'+price,566,y+74,20,58,red,600)
  dish(c,462,y+top[4],62,top,seed)
 }
 item(292,1,['クラシックモントリオールプティーン',276],[['ポテトにチーズとグレイビーソースをかけた定番スタイル',264]],["'The Classic' Montreal (YUL) Poutine",246],[['Crispy fries topped with cheese and savoury brown gravy.',264]],['Poutine Classique de Montréal',206],['Frites croustillantes garnies de fromage et de sauce brune savoureuse.',320],'1500',['#6e4026',['#a8733f','#c29155','#8a5730'],['#6a3a20','#532c18','#d9c79c'],[.05,0,.8],31],7)
 c.fillStyle='#6d6063';c.fillRect(42,386,556,1.4)
 item(418,2,['バンクーバープティーン',174],[['ポテトにチーズとグレイビーソース、カニカマ、ガーリックシュリンプ、のり、',352],['マヨネーズをのせたバンクーバー風',160]],['Vancouver (YVR) Poutine',164],[['Classic poutine topped with pollock, garlic prawns and drizzled with',300],['a nori kewpie mayo.',88]],['Poutine de Vancouver',142],["Poutine classique garnie de goberge, de crevettes à l'ail, mayonnaise Kewpie et nori.",372],'2000',['#4d3a2c',['#8f6c47','#a98a63','#6d4e34'],['#2c2a1f','#2c2a1f','#4a4030','#b87556'],[0,.1,.6],40,'#a5938a'],19)
 c.fillRect(42,534,556,1.4)
 item(560,3,['カルガリーロデオプティーン',202],[['ポテトにチーズとグレイビーソース。',160],['ベーコンとカナダ産ステーキをのせた豪快なカウボーイスタイル',282]],['Calgary (YYC) Rodeo Poutine',190],[['Classic poutine topped with bacon, grilled Canadian steak.',254]],['Poutine « Rodeo » de Calgary',188],['Poutine classique garnie de bacon et de steak canadien.',244],'2200',['#3a1f14',['#9a6a3c','#b98a50','#7a4a28'],['#2e150e','#42200f','#6b2c1c','#c9b489'],[.18,-.05,1.2],40],31)
 c.textAlign='left';fit(c,'デザート',224,684,19,74,ink,700,jp);fit(c,'DESSERT',304,684,20,90,red,700);c.fillStyle='#3a3033';c.fillRect(42,698,540,2)
 fit(c,'カナダ産メープルのソフトクリーム',44,716,17,246,ink,600,jp);fit(c,'Maple Soft Serve Ice Cream',44,733,14,176,red,700);fit(c,"Crème glacée au sirop d'érable",44,749,14,198,navy,700)
 shape(c,[[446,732],[470,742],[440,778]],'#7d5f4c');for(const [a,b,r] of [[461,733,13],[465,722,10],[469,713,6]]){c.beginPath();c.arc(a,b,r,0,7);c.fillStyle='#f1e6d8';c.fill()}
 c.textAlign='center';fit(c,'¥800',566,744,20,48,red,600);fit(c,'LIVING HOSPITALITY',312,812,13,104,'#6e4a52',500,'Georgia,"Times New Roman",serif')
}
// 排気フードの前の看板。両端は紙の器に盛った揚げ芋の絵。
function sign(c){
 c.translate(0,896);c.fillStyle='#f4ead9';c.fillRect(0,0,900,128);c.fillStyle='#d2342c'
 c.fillRect(0,0,900,9);c.fillRect(0,119,48,9);c.fillRect(150,119,560,9);c.fillRect(840,119,60,9);c.fillRect(0,0,8,128);c.fillRect(892,0,8,128)
 for(const x of [72,792]){shape(c,[[x-42,44],[x+46,44],[x+38,122],[x-36,122]],'#ecd6ac');c.lineCap='round';const n=next(x);for(let j=0;j<16;j++){c.strokeStyle=['#e8ad2e','#f0c04d'][j%2];c.lineWidth=6;const a=x-32+j*4.6;c.beginPath();c.moveTo(a,42);c.lineTo(a+(n()-.5)*26,14+n()*18);c.stroke()}badge(c,x+2,82,11)}
 c.textAlign='left';c.textBaseline='middle';fit(c,'POUTINERIE',176,44,46,228,ink,700,'"Arial Narrow",'+latin);fit(c,'プティーン専門店',430,42,36,228,ink,700,jp);badge(c,262,92,17);fit(c,'AIR CANADA',290,92,33,250,'#4a3f3d',500)
}
// 奥の画面。白い機体が雲の上を正面へ向かってくる一場面。
function screen(c){
 c.translate(648,0);const n=next(11)
 for(let j=0;j<53;j++){const t=j/52;c.fillStyle=`rgb(${22+34*t|0},${30+52*t|0},${150+52*t|0})`;c.fillRect(0,j*4,376,4)}
 for(let j=0;j<90;j++){const x=n(),y=n(),w=Math.max(0,x*.75+y*.6-.62);if(w<=0)continue;c.fillStyle=`rgba(236,243,252,${Math.min(.5,w*.7)})`;c.beginPath();c.ellipse(x*376,y*212,18+30*n(),9+16*n(),n(),0,7);c.fill()}
 for(let j=0;j<18;j++){c.fillStyle='rgba(210,226,248,.30)';c.beginPath();c.ellipse(n()*376,188+24*n(),24+30*n(),8+8*n(),0,0,7);c.fill()}
 shape(c,[[34,14],[78,42],[180,70],[180,88],[90,58]],'#dfe8f4');shape(c,[[366,18],[318,44],[206,70],[206,88],[306,60]],'#eef3fa');shape(c,[[180,8],[206,8],[208,122],[178,122]],'#f4f7fb')
 c.beginPath();c.ellipse(193,120,17,26,0,0,7);c.fillStyle='#fbfcfe';c.fill();c.beginPath();c.ellipse(193,133,12,5,0,0,3.15);c.fillStyle='#1c2230';c.fill()
 for(const x of [130,256]){c.beginPath();c.arc(x,80,11,0,7);c.fillStyle='#e8eef7';c.fill();c.beginPath();c.arc(x,80,7.4,0,7);c.fillStyle='#131722';c.fill()}
}
function flag(c){c.translate(648,220);c.fillStyle='#f5f2f0';c.fillRect(0,0,240,120);c.fillStyle='#d3202c';c.fillRect(0,0,60,120);c.fillRect(180,0,60,120);maple(c,120,60,44,'#d3202c')}
// 列の柱に付いた札。赤い矢印の中の白い字は読めないので入れない。
function arrow(c){c.translate(896,220);c.fillStyle='#fbf7f2';c.fillRect(0,0,120,84);shape(c,[[44,14],[78,14],[78,50],[94,50],[61,72],[28,50],[44,50]],'#d4473f')}
// 受取台の説明紙。写真の位置と色だけを写し、読めない文は薄い帯で示す。
function paper(c){c.translate(648,350);c.fillStyle='#f6f1ea';c.fillRect(0,0,260,170);c.fillStyle='#a56a48';c.fillRect(10,10,104,62);c.fillStyle='#8c8390';c.fillRect(10,82,104,76);const n=next(5);for(let j=0;j<40;j++){c.fillStyle=['#d8a85c','#7a3d22','#d9d2cf','#5b5a6d'][n()*4|0];c.fillRect(12+n()*94,(j%2?12:84)+n()*(j%2?52:66),6+8*n(),4+6*n())}/* 読めない行。文字に見せかけないため描かない（未確認） */}
function line(c){c.translate(648,528);c.fillStyle='#fff';c.fillRect(0,0,376,48);c.textAlign='center';c.textBaseline='middle';fit(c,'AIR CANADA',188,25,44,356,'#0c0a0a',600)}
function plate(c){c.translate(896,312);c.fillStyle='#e9d6b2';c.fillRect(0,0,120,28);c.fillStyle='#d8b878';c.fillRect(28,8,64,10)}
export const draw={menu,sign,screen,flag,arrow,dish:paper,line,plate}
export function prints(mobile){
 if(typeof document==='undefined')return null
 const full=document.createElement('canvas');full.width=full.height=mobile?768:1024
 const c=pen(full.getContext('2d'),letters);if(!c)return null
 const k=full.width/1024;for(const name in draw){c.save();c.scale(k,k);c.beginPath();c.rect(...cells[name]);c.clip();draw[name](c);c.restore()}
 const t=new T.CanvasTexture(full);t.colorSpace=T.NoColorSpace;t.anisotropy=mobile?2:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
