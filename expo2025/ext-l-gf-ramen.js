// 未来食堂（37-0）の「GF RAMEN LAB」の欄間の、左の丸い印、大きい字、下の小さい1行。大きい字は、event-walls.js にあった細い書体の字と入れ替えた。
// 来場者の写真（アメブロ hello-odadada-n 12916584748、2025年7月、8枚目）の欄間を真正面に直し、1mm単位で読んだ。写真は使っていない。
import {outline} from './ext-l-ink.js'
const O=[-61.922,-67.728],U=[-.30770168,-.95148288],left=-4.413,front=6.882
const gold='#cfa43e',pale='#eedcae'
const fit=(c,text,x0,x1,y,size,weight,family)=>{c.save();c.font=`${weight} ${size}px ${family}`;c.fillStyle='#eceae6';c.textAlign='left';c.textBaseline='alphabetic';const w=c.measureText(text).width;c.translate(x0,y);c.scale((x1-x0)/w,1);c.fillText(text,0,0);c.restore()}
// 印の絵は、写真を拡大した座標（1mm=2.829）で書く。
// 大きい字。写真を4倍にした座標。太い字で、手元の書体と形が違うので、直線と曲線で起こした。
const A='M1255 52H1338L1482 438H1385L1362 372H1235L1210 438H1118ZM1298 175L1262 300H1336Z'
const left5='M330 66Q285 40 225 40C110 40 38 125 38 240C38 355 115 436 230 436Q295 436 342 412V245H252V345Q240 350 228 350C165 350 128 305 128 240C128 175 170 128 235 128Q275 128 308 146Z'
+'M410 46H622V132H498V190H614V272H498V432H410Z'
+'M788 48H915C1005 48 1050 95 1050 165C1050 225 1030 262 995 282L1082 438H978L905 298H880V438H788ZM876 126V220H912C945 220 960 202 960 173C960 142 945 126 912 126Z'
+A+'M1530 52H1590L1718 192L1850 52H1912V438H1825V238L1722 335L1618 232V438H1530Z'
const right5='M102 58H310V143H188V204H300V282H188V362H330V446H102Z'
+'M392 58H455L625 262V58H715V446H655L485 250V446H392Z'
+'M885 62H975V362H1112V450H885Z'
+'M1556 65H1690C1770 65 1810 100 1810 155C1810 195 1795 222 1768 238C1815 255 1835 290 1835 335C1835 410 1785 452 1700 452H1556ZM1640 143V213H1690C1718 213 1728 200 1728 177C1728 155 1718 143 1690 143ZM1645 290V375H1695C1730 375 1742 358 1742 332C1742 306 1730 290 1695 290Z'
const big=(ox,oy)=>({even:true,map:(x,y)=>[(x/4+ox)*1.2479,(y/4+oy)*1.2479]})
const at={map:(x,y)=>[130+x/2.829,130+y/2.829]}
export const gfRamen=[{name:'GF RAMEN LAB の欄間の印と小さい字',at:[O[0]+U[0]*left-U[1]*front,2.997,O[1]+U[1]*left+U[0]*front],dir:U,w:1.747,h:.59,size:[1747,590],draw:({c})=>{
 outline(c,'M275 112A264 264 0 0 1 275 640A264 264 0 0 1 275 112Z','#e0202c',at)
 for(const x of [234,278,323,369])outline(c,`M${x} 400L${x} 590L${x-4} 772`,pale,{...at,wide:8})
 outline(c,'M150 370L190 360L500 355L650 342Q668 342 668 352L668 410Q668 422 652 422L500 405L190 408L150 402Z',gold,at)
 outline(c,'M172 594Q250 520 330 540C400 560 440 604 500 604Q560 600 598 552',gold,{...at,wide:9})
 outline(c,left5,'#dddcd7',big(340,180));outline(c,right5,'#dddcd7',big(810,180));outline(c,A,'#dddcd7',big(810+37/4,180+10/4))
 fit(c,'by',665,718,462,48,400,'sans-serif');fit(c,'TSURUMEN',750,1002,462,45,400,'serif');fit(c,'ケンミン食品',1034,1242,463,37,700,'sans-serif')
}}]
