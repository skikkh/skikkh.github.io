// 西側の広場と、リングの南東の外の案内板の字。板は ext-future-plaza.js（未来の都市の前の壁と塔）と ext-arena-east.js（EXPOアリーナの前の塔）の物。
// 文面と位置: 協会の360度実写。塔は304（方位306）、305（191）、301（224）、302（87）、968（150）、298（216）、壁は305（95）と269（132）、e Moverの板は669（142）。
// 進歩の広場の塔は868（87）と870（277）。
// 空けた所（最大の細かさでも読めない）: 距離の数字、小さい英語の一部、壁の下段の5社、アリーナの塔の「m」の前の数字、968の塔の裏。壁の上に立つ「未来の都市 Future City」の切文字と丸い飾りは未着手。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {pen} from './ext-common-l-print.js'
import {placeBoards} from './ext-l-more.js'
import {record,plate,outline} from './ext-l-ink.js'
import {fit,one} from './ext-l-serbia.js'
import {moverRoute} from './east-plaza-posts.js'
import {water,towerFace} from './ext-l-toilet-tower.js'
import {belgiumName,belgiumWest} from './ext-l-belgium.js'
import {eastStand} from './ext-l-east-stand.js'
import {maltaGate,maltaTower} from './ext-l-malta-gate.js'
import {pasonaKitchen} from './ext-l-pasona-kitchen.js'
import {priorityLane,shopExits} from './ext-l-shop-exits.js'
const ink='#30343d',green='#7cbf45',white='#fbfcfa',grey='#a9adb4'
const K=.5523,disc=(c,x,y,r,col)=>outline(c,`M${x+r} ${y}C${x+r} ${y+r*K} ${x+r*K} ${y+r} ${x} ${y+r}C${x-r*K} ${y+r} ${x-r} ${y+r*K} ${x-r} ${y}C${x-r} ${y-r*K} ${x-r*K} ${y-r} ${x} ${y-r}C${x+r*K} ${y-r} ${x+r} ${y-r*K} ${x+r} ${y}Z`,col)
const pill=(c,l,t,r,b,col)=>{const h=(b-t)/2,y=t+h,k=h*K;outline(c,`M${l+h} ${t}H${r-h}C${r-h+k} ${t} ${r} ${y-k} ${r} ${y}C${r} ${y+k} ${r-h+k} ${b} ${r-h} ${b}H${l+h}C${l+h-k} ${b} ${l} ${y+k} ${l} ${y}C${l} ${y-k} ${l+h-k} ${t} ${l+h} ${t}Z`,col)}
const bar=(c,l,t,w,h,col=ink)=>outline(c,`M${l} ${t}H${l+w}V${t+h}H${l}Z`,col)
// 矢印。先端の向きは右から時計回りの回数（0右、1下、2左、3上）。
const arrow=(c,x,y,s,turn,w=16)=>{const map=[(a,b)=>[x+a,y+b],(a,b)=>[x-b,y+a],(a,b)=>[x-a,y-b],(a,b)=>[x+b,y-a]][turn],line=(...q)=>outline(c,q.map(([a,b],i)=>(i?'L':'M')+map(a,b).join(' ')).join(''),ink,{wide:w})
 line([-s/2,0],[s/2-w*.6,0]);line([s*.08,-s*.42],[s/2-w*.4,0],[s*.08,s*.42])}
// 縦書き。長音とかぎ括弧だけ右へ90度回す。英字は立てたまま積む（298の最大の細かさで確かめた）。
const down=(p,s,x,top,step,h,col=ink,weight=600)=>[...s].forEach((ch,i)=>{const {c}=p,y=top+step*(i+.5);if(/[ー「」]/.test(ch)){c.save();c.translate(x,y);c.rotate(Math.PI/2);one(p,ch,0,h*.37,h,col,weight);c.restore()}else one(p,ch,x,y+h*.37,h,col,weight)})
const side=(p,s,x,y0,y1,h,col=ink,weight=600)=>{const {c}=p;c.save();c.translate(x,y0);c.rotate(Math.PI/2);fit(p,s,0,y1-y0,h*.36,h,col,weight);c.restore()}
const code=(p,l,t,r,b,digits)=>{const {c}=p,h=b-t,big=!digits;pill(c,l,t,r,b,green);if(big)return fit(p,'L 07',l+.16*(r-l),r-.15*(r-l),t+h*.76,h*.72,white,600);fit(p,'L',l+.17*(r-l),l+.29*(r-l),t+h*.77,h*.72,white,600);fit(p,digits,l+.37*(r-l),r-.11*(r-l),t+h*.77,h*.42,white,600)}
const toilet=(c,x,y,r)=>{disc(c,x,y,r,ink);for(const s of [-1,1]){disc(c,x+s*r*.36,y-r*.46,r*.13,white);outline(c,s<0?`M${x-r*.56} ${y-r*.26}H${x-r*.16}V${y+r*.18}H${x-r*.24}V${y+r*.62}H${x-r*.48}V${y+r*.18}H${x-r*.56}Z`:`M${x+r*.24} ${y-r*.26}H${x+r*.48}L${x+r*.64} ${y+r*.24}H${x+r*.5}V${y+r*.62}H${x+r*.22}V${y+r*.24}H${x+r*.08}Z`,white)}}
const bus=(c,x,y,r,k=ink,w=white)=>{disc(c,x,y,r,k);disc(c,x,y,r*.88,w);outline(c,`M${x-r*.7} ${y-r*.38}H${x+r*.7}V${y+r*.27}H${x-r*.7}Z`,k);for(const [a,b]of [[-.62,.26],[-.31,.18],[.11,.22],[.39,.24]])outline(c,`M${x+r*a} ${y-r*.3}H${x+r*(a+b)}V${y+r*.03}H${x+r*a}Z`,w);for(const s of [-.42,.42]){disc(c,x+r*s,y+r*.27,r*.17,w);disc(c,x+r*s,y+r*.27,r*.11,k)}}
const east=p=>{const {c}=p // 304の側
 arrow(c,815,150,150,0);code(p,513,316,907,522,'01-05');bar(c,70,658,850,3,grey);arrow(c,160,827,155,2);code(p,70,977,448,1182,'06,08')
 toilet(c,113,1315,41);fit(p,'トイレ',168,272,1326,46,ink,600);fit(p,'Toilets',168,252,1364,28,ink,500)
 fit(p,'風の広場',74,250,1470,50,ink,600);fit(p,'かぜのひろば',262,448,1466,30,ink,500);fit(p,'Wind Plaza',74,192,1508,26,ink,500)}
const west=p=>{const {c}=p // 305の側
 arrow(c,832,173,160,3)
 ;[['F','#c5cf52',174,405],['C','#4a9ddd',389,405],['S','#ec8860',605,405],['W','#2c70bf',821,405],['E','#d73a4b',389,644],['P','#31a184',605,644],['X','#8a59a4',821,644]].forEach(([s,k,x,y])=>{disc(c,x,y,93,k);one(p,s,x,y+39,106,white,600)})
 code(p,611,790,910,989)
 disc(c,868,1106,42,ink);fit(p,'パーソナルモビリティ 西ゲート貸出所',203,809,1112,44,ink,600)
 bus(c,868,1233,42);fit(p,'e Mover',203,352,1240,40,ink,600);disc(c,381,1225,21,ink);one(p,'1',381,1237,32,white,700);fit(p,'西ゲート北ターミナル',410,809,1240,42,ink,600)
 disc(c,868,1366,42,'#3b6ea8');fit(p,'西ゲート',653,809,1378,46,ink,600);fit(p,'West Gate',690,809,1412,26,ink,500)
 fit(p,'西ゲート広場',653,906,1506,50,ink,600);fit(p,'にしげーとひろば',383,623,1502,30,ink,500);fit(p,'West Gate Plaza',727,906,1546,26,ink,500)
 bar(c,90,1612,820,3,grey);arrow(c,832,1720,160,0);code(p,527,1839,910,2038,'06,08')
 toilet(c,868,2145,42);fit(p,'トイレ',689,809,2154,46,ink,600);fit(p,'Toilets',722,809,2192,28,ink,500)
 fit(p,'風の広場',728,906,2300,50,ink,600);fit(p,'かぜのひろば',533,712,2296,30,ink,500);fit(p,'Wind Plaza',782,906,2338,26,ink,500)
 bar(c,90,2376,820,3,grey);arrow(c,162,2490,160,2);code(p,78,2609,467,2808,'01-05')}
const title=(ja,en,kana,[t0,t1],[e0,e1],line,[k0,k1])=>p=>{down(p,ja,546,t0,(t1-t0)/[...ja].length,172);side(p,en,332,e0,e1,98);bar(p.c,250,line,450,3,grey);down(p,kana,470,k0,(k1-k0)/[...kana].length,82,ink,500)}
const wind=title('風の広場','Wind Plaza','かぜのひろば',[160,895],[190,785],1912,[1983,2527]),gate=title('西ゲート広場','West Gate Plaza','にしげーとひろば',[160,1277],[190,1064],1893,[1946,2684])
const arena=p=>{const {c}=p;arrow(c,449,272,290,2,24);pill(c,200,520,695,838,green);fit(p,'L06',282,622,748,190,white,500);down(p,'EXPOアリーナ',628,915,156,140);down(p,'「Matsuri」',458,915,114,130);side(p,'EXPO Arena “Matsuri”',266,925,2135,92,ink,500)}
// 壁の北東の面。会社の印は、字の形が近い所は書体の字、くせの強いクボタは太さのそろった線で起こした。
const sponsors=p=>{const {c}=p,blue='#1b93c4'
 fit(p,'HITACHI',68,476,153,92,'#3a3b41',500);fit(p,'Tomorrow, Together',557,806,53,28,'#77808c',300)
 c.save();c.transform(1,0,-.24,1,0,0);fit(p,'KDDI',578,832,158,116,'#17405a',900);c.restore();outline(c,'M572 146Q700 96 806 100Q700 110 640 140Q620 122 600 128Q614 134 622 146Z',white)
 for(const d of ['M873 68V162','M932 72L884 114L936 160','M960 98V136Q960 154 982 154H1006M1016 98V160','M1040 68V160M1058 154H1072Q1096 154 1096 129Q1096 104 1072 104H1056','M1116 118Q1124 104 1140 104Q1164 104 1164 129Q1164 154 1140 154Q1124 154 1116 142','M1190 68V136Q1190 154 1204 154H1212M1200 104H1214','M1234 104H1246Q1262 104 1262 122V160M1250 154H1240Q1226 154 1226 142'])outline(c,d,blue,{wide:13})
 fit(p,'Kawasaki',325,498,243,38,'#d4283f',800);fit(p,'KOBELCO',598,750,244,42,'#1d5fb2',700);fit(p,'Niterra',857,999,236,44,'#5d7a75',600);fit(p,'日本特殊陶業',879,979,258,17,'#5d7a75',500)
 fit(p,'IHI',462,520,322,32,'#4a4d55',700);fit(p,'KOMATSU',745,840,316,19,'#2c2e36',900)}
const happy=p=>{fit(p,'幸せの都市へ',52,1832,262,300,'#f7f8f7',600);fit(p,'To the city of happiness',4,1856,532,190,'#f7f8f7',500)}
const post=(x,z,g,draw,s=1)=>{const n=[Math.cos(g)*s,Math.sin(g)*s],r=[n[1],-n[0]];return {at:[x+n[0]*.1985-r[0]*.5,3.26,z+n[1]*.1985-r[1]*.5],right:[r[0],0,r[1]],down:[0,-2.95,0],size:[1000,2950],draw}}
// 白い案内塔 zoneTower の1面。s=1が正面、-1が裏。
const plazaTower=(x,z,t,s,draw)=>{const n=[Math.sin(t),-Math.cos(t)],r=[-Math.cos(t)*s,-Math.sin(t)*s],o=s>0?.0085:-.4265;return {at:[x+n[0]*o-r[0]*.456,3.254,z+n[1]*o-r[1]*.456],right:[r[0]*.912,0,r[1]*.912],down:[0,-2.976,0],size:[912,2976],draw}}
// 進歩の広場の塔（板は ext-common-q-shore-cabinet.js の zoneTower）。両面とも同じ字（868と870が反対の面を写す）。寸法は868の切出しから。
const PT=1.3,progress=s=>plazaTower(-269.735,72.457,PT,s,p=>{down(p,'進歩の広場',516,205,185,160);side(p,'Progress Plaza',334,214,1002,92);bar(p.c,270,1927,361,3,grey);down(p,'しんぽのひろば',450,2005,92.4,78,ink,500)})
// 空の広場の塔（板は同じ zoneTower、Q51）。文面と寸法は910（VRの方位113度）で全部読める。反対の面も同じ字なのは912（252度）。
const sky=s=>plazaTower(59.403,-268.236,3.369,s,p=>{down(p,'空の広場',516,186,182,160);side(p,'Sky Plaza',334,190,697,92);bar(p.c,270,1914,361,3,grey);down(p,'そらのひろば',450,1980,94,78,ink,500)})
// ウォータープラザの塔。北の面は888（VRの方位172度）、南の面は896（166度）で読める。南の面の、トイレまでの距離2つは最大の細かさでも読めないので空けた。
const waterPlaza=s=>plazaTower(...water,s,s>0?p=>{down(p,'ウォータープラザ',526,186,182,160);side(p,'Water Plaza',334,204,861,92)}:p=>{const {c}=p,line=q=>outline(c,q.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(''),ink,{wide:24})
 line([[523,324],[354,157]]);line([[354,298],[354,157],[498,157]]);line([[324,1694],[545,1694]]);line([[472,1602],[548,1694],[472,1786]])
 for(const y of [0,1450]){toilet(c,444,569+y,138);down(p,'トイレ',509,792+y,132,122);side(p,'Toilets',342,783+y,1062+y,78)}})
// 両替機（形は ext-common-q-plaza-odds.js、Q52）。文面と寸法は411（VRの方位320度）の面を真正面へ直した物から。1mm=1画素。
// 青い札の旗の絵、いちばん下の小さい1行、右上の貼り紙は読めないので空けた。側面のミャクミャクは型を公式資料と照らせていないので付けていない。
const moneyBox=ground=>{const [X,Z,t]=[91.111,-106.221,3.034],y=ground(X,Z)||0,u=[Math.cos(t),Math.sin(t)],w=[-Math.sin(t),Math.cos(t)],red='#c8283c',teal='#17677f',blue='#0d6aa8'
 const face=(a,b,r,W,draw)=>({at:[X+u[0]*a+w[0]*b,y+1.54,Z+u[1]*a+w[1]*b],right:[r[0]*W,0,r[1]*W],down:[0,-1.51,0],size:[W*1000,1510],draw})
 return [face(.2045,.2575,[-w[0],-w[1]],.515,p=>{const {c}=p
   fit(p,'MONEY',28,325,95,76,red,700);fit(p,'EXCHANGE',28,492,177,76,teal,700)
   fit(p,'Get yen here',170,338,1137,30,white,600)
   for(const [s,l,r,b]of [['MONEY',182,342,1187],['EXCHANGE',138,382,1230]])fit(p,s,l,r,b,49,white,700)}),
  face(-.2,.2605,u,.4,p=>{side(p,'EXCHANGE',85,45,1445,152,blue,700);side(p,'MONEY',250,55,915,165,red,700)})]}
// リングの下の緑のトレーラー（車体は ext-r-trailer.js、R18）。北東の端の TAKENAKA は540（VRの方位318度）、南西の端の OGF は543（139度）と542（215度）で読める。
// 社名の左の丸い印、OGF の下の小さい1行、側面の青い印と貼り紙は読めないので空けた。OGF は会社の印の字を太い字で近づけた形。
const trailer=()=>{const [X,Z,t]=[-231.87,-222.03,44*Math.PI/180],u=[Math.sin(t),-Math.cos(t)],v=[Math.cos(t),Math.sin(t)],a=33.8*Math.PI/180,white='#dfe3dc'
 const face=(e,b,y,k,lean,W,H,draw)=>{const up=[-e*u[0]*Math.sin(lean),Math.cos(lean),-e*u[1]*Math.sin(lean)],r=[-e*v[0],-e*v[1]]
  return {at:[X+u[0]*k+v[0]*b-r[0]*W/2+up[0]*H/2,y+up[1]*H/2,Z+u[1]*k+v[1]*b-r[1]*W/2+up[2]*H/2],right:[r[0]*W,0,r[1]*W],down:up.map(q=>-q*H),size:[W*1000,H*1000],kind:5,draw}}
 return [face(1,.15,1.985,2.156,0,.6,.1,p=>fit(p,'TAKENAKA',8,592,88,106,white,800)),
  face(-1,0,2+.466*Math.sin(a),-(1.69+.466*Math.cos(a)),a,.4,.16,p=>{const {c}=p;c.save();c.transform(1,0,-.15,1,0,0);fit(p,'OGF',38,398,149,186,white,800);c.restore()})]}
// Wi-Fi（ワイファイ）の札（黒い丸柱、ext-common-q-plaza-odds.js、Q52）。印は366（VRの方位37度）で読める。下の小さい字は読めないので空けた。
const wifi=ground=>{const X=75.78,Z=-65,t=4.555,y=ground(X,Z)||0,u=[Math.cos(t),Math.sin(t)],r=[Math.sin(t),-Math.cos(t)]
 return [{at:[X+u[0]*.204-r[0]*.072,y+1.74,Z+u[1]*.204-r[1]*.072],right:[r[0]*.144,0,r[1]*.144],down:[0,-.18,0],size:[144,180],
  draw:p=>{for(const q of [20,35,50]){const k=q*Math.SQRT1_2;outline(p.c,`M${72-k} ${93-k}Q72 ${93-q*1.414} ${72+k} ${93-k}`,white,{wide:9})}disc(p.c,72,90,8,white)}}]}
// フューチャーライフヴィレッジの前の進入禁止の札（板と赤い丸は ext-common-q-village-kit.js の noEntry、Q61）。文面と寸法は259（VRの方位151.7度）。裏は写っていないので無地。
const noEntry=ground=>{const X=-631.65,Z=-610.92,a=299*Math.PI/180,y=ground(X,Z)||0,n=[Math.sin(a),-Math.cos(a)],r=[n[1],-n[0]]
 return [{at:[X+n[0]*.0285-r[0]*.145,y+1.49,Z+n[1]*.0285-r[1]*.145],right:[r[0]*.29,0,r[1]*.29],down:[0,-1.24,0],size:[290,1240],kind:5,
  draw:p=>{down(p,'進入禁止',186,336,125,122,white,700);side(p,'No Entry',84,336,733,100,white,700)}}]}
// 東ゲートの柱のホース格納箱（ext-i-details.js の箱、門の局所座標 x）。字は協会の実写95（方位0）と97（方位352）で全部読める。赤は同じ字のリングの箱（ext-common-q-ring-cabinet.js）の値。
const hydrant=x=>{const u=.77591,v=.63085,q=-13.5475,X=556.63-u*x+v*q,Z=-147.41-v*x-u*q
 return site('東ゲートのホース格納箱の字',X,Z,1,[{at:[X-u*.2,1.42,Z-v*.2],right:[u*.4,0,v*.4],down:[0,-.18,0],size:[800,360],
  draw:p=>{[...'消火栓'].forEach((ch,i)=>one(p,ch,138+262*i,168,116,'#b23a48',500));fit(p,'ホース格納箱',80,720,300,90,'#b23a48',500)}}])}
// リングの4番と33番の柱の消火用の盤（ext-r-post-kit.js、R06）。協会の実写575（方位37度）と659（126度）で2行とも形が合う。62番の盤は601（122度）に字が見えないので付けない。
const ringHydrant=(x,z,s)=>{const h=Math.hypot(x,z),e=[x/h,z/h],q=[-e[1]*s,e[0]*s],r=[q[1],-q[0]],X=x+e[0]*1.38+q[0]*.0935,Z=z+e[1]*1.38+q[1]*.0935
 return site('リングの消火用の盤の字',X,Z,1,ground=>[{at:[X-r[0]*.17,(ground(X,Z)||0)+1.15,Z-r[1]*.17],right:[r[0]*.34,0,r[1]*.34],down:[0,-.14,0],size:[1020,420],
  draw:p=>{[...'消火栓'].forEach((ch,i)=>one(p,ch,192+318*i,170,130,'#b23a48',500));fit(p,'ホース格納箱',70,950,355,125,'#b23a48',700)}}],()=>{})}
// 壁: 南東の端 E から A の向きへ LEN。B は北東の面の外向き。
const E=[-696.35,-543.75],A=[-.91104,-.41233],B=[-.41233,.91104],LEN=6.55,on=(a,y,b)=>[E[0]+A[0]*a+B[0]*b,y,E[1]+A[1]*a+B[1]*b]
const site=(name,X,Z,R,items,extra,boards)=>({build(scene,light,ground){
 if(typeof items==='function')items=items(ground)
 const hit=workbench(scene,light,name,X,Z,R,ground);if(extra)extra(hit,light);else hit.collide([X-.02,Z],[X+.02,Z],.1)
 const made=hit.end()
 // 字は近づいた時に初めて作る。離れている間は描かない。
 const move=made.update,words=new T.Group();made.group.add(words);let ready=false
 const dress=()=>{ready=true
  items.forEach(({at,right,down,size,draw,kind,tail},i)=>{const cv=document.createElement('canvas');[cv.width,cv.height]=size;draw(pen(record(cv)));plate(words,cv,light,{at,right,down,kind,tail,name:name+(i+1)})})
  if(boards){const list=[words];placeBoards(0,list,light,boards);for(const m of list.slice(1)){m.position.x-=X;m.position.z-=Z;words.add(m)}}}
 made.update=p=>{move(p);const near=Math.hypot(p.x-X,p.z-Z)<R+75;if(near&&!ready)dress();words.visible=near}
 return made
}})
const mover=p=>{const {c}=p;c.fillStyle='#f7f8f7';c.fillRect(0,0,896,2912);c.save();c.scale(2,2);arrow(c,224,119,150,2,20);bus(c,224,313,88);side(p,'e Mover',224,427,783,92,ink,650);fit(p,'50m',161,281,899,58,ink,500);moverRoute(c,2,'#d0213a');c.restore()}
// EXPOメッセ「WASSE」の前の案内柱（板は ext-common-q-shore-cabinet.js の messePost、Q47）。文面と寸法は協会の360度実写719（VRの方位51度）で全部読める。1mm=1画素。
const MT=2.035,messe=()=>{const n=[Math.sin(MT),-Math.cos(MT)],r=[n[1],-n[0]],o=.004;return {at:[-341.82+n[0]*o-r[0]*.18,1.954,-13.81+n[1]*o-r[1]*.18],right:[r[0]*.36,0,r[1]*.36],down:[0,-1.942,0],size:[360,1942],
 draw:p=>{const {c}=p,col='#d3d6da';outline(c,round(55,77,311,252,72),'#eef1f4');outline(c,round(60,82,306,247,67),'#0f53a8');fit(p,'W 11',97,268,198,99,'#eef1f4',700)
  for(const [ch,y]of [['E',344],['X',450],['P',554],['O',658],['メ',789],['ッ',892],['セ',998],['W',1184],['A',1288],['S',1389],['S',1490],['E',1592]])one(p,ch,219,y+42,115,col,500)
  for(const [ch,y]of [['「',1062],['」',1694]]){c.save();c.translate(219,y);c.rotate(Math.PI/2);one(p,ch,0,42,115,col,500);c.restore()}
  side(p,'EXPO Exhibition Center “WASSE”',107,304,1327,60,col,500)}}}
const round=(l,t,rr,b,k)=>{const q=k*(1-K);return `M${l+k} ${t}H${rr-k}C${rr-q} ${t} ${rr} ${t+q} ${rr} ${t+k}V${b-k}C${rr} ${b-q} ${rr-q} ${b} ${rr-k} ${b}H${l+k}C${l+q} ${b} ${l} ${b-q} ${l} ${b-k}V${t+k}C${l} ${t+q} ${l+q} ${t} ${l+k} ${t}Z`}
// コモンズ-Bの南の壁の、館名の縦の白い板。協会の360度実写65（VRの方位13度）。1mm=1画素。下の国名26行（2列×13行）は最大の細かさでも読めないので空ける。
const CG=.0767,commonsB=()=>{const u=[Math.cos(CG),Math.sin(CG)],n=[-u[1],u[0]],o=.037;return {at:[-106.061+n[0]*o-u[0]*.31,3.03,-128.187+n[1]*o-u[1]*.31],right:[u[0]*.62,0,u[1]*.62],down:[0,-2.46,0],size:[620,2460],
 draw:p=>{const {c}=p,col='#30353f';outline(c,round(107,182,513,428,122),'#1b86cb');fit(p,'C 23',161,456,360,145,'#eef1f4',500)
  for(const [ch,y]of [['コ',554],['モ',701],['ン',849],['ズ',990],['B',1191],['館',1342]])one(p,ch,370,y+54,147,col,500)
  bar(c,363,1067,14,42,col)
  side(p,'COMMONS-B PAVILION',188,507,1532,97,col,400)}}}
// 同じ壁の、板の左の両開きの戸の「締切 CLOSED」2つ。同じ実写で全部読める。
const shut=x=>{const u=[Math.cos(CG),Math.sin(CG)],n=[-u[1],u[0]],z=-128.41+(x+108.2)*.0769;return {at:[x-u[0]*.15+n[0]*.005,1.74,z-u[1]*.15+n[1]*.005],right:[u[0]*.3,0,u[1]*.3],down:[0,-.23,0],size:[600,460],
 draw:p=>{fit(p,'締切',40,560,234,250,'#dfe3ea',500);fit(p,'CLOSED',46,554,424,138,'#dfe3ea',600)}}}
// 氷のクールスポットの看板2枚。文面は協会の360度実写856（VRの方位189度）と866（10度）、来場者の夜の写真（salonkinoe.com、2025-07）で読んだ。
// 2枚目の「presented by」は写真のつぶれた字の長さと形からの読み。会社の印は、上の暗い三角と下の青い三角までしか見えない。位置は±1m、向きは±15度。
const iceBoard=(x,z,g,maker)=>{const n=[Math.sin(g),-Math.cos(g)],r=[n[1],-n[0]],o=.032;return {at:[x+n[0]*o-r[0]*.25,1.36,z+n[1]*o-r[1]*.25],right:[r[0]*.5,0,r[1]*.5],down:[0,-1.36,0],size:[500,1360],
 draw:p=>{
  const ink='#4f535d';if(!maker){fit(p,'氷のクールスポット',46,446,100,42,ink,500);fit(p,'Ice Cool Spot',170,310,143,26,ink,400);return}
  fit(p,'氷のクールスポット',92,388,118,40,ink,500);fit(p,'Ice Cool Spot',182,289,160,24,ink,400)
  const c=p.c,flat=(q,color)=>outline(c,q.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('')+'Z',color)
  flat([[219,298],[469,288],[469,291],[219,301]],ink);flat([[192,361],[300,376],[498,409],[498,413],[300,380],[192,364]],ink)
  flat([[238,315],[242,315],[249,354],[245,354]],ink);flat([[407,305],[452,302],[433,388],[405,385]],ink)
  fit(p,'presented by',91,219,464,20,ink,400);flat([[231,434],[263,434],[235,463]],'#20262c');flat([[266,434],[288,434],[237,486],[235,467]],'#178ac1')
  fit(p,'DAIKIN',290,478,494,44,'#20262c',700)}}}
const iceSign=(name,x,z,g,maker)=>site(name,x,z,.4,[iceBoard(x,z,g,maker)],k=>{k.box(x,.68,z,.5,1.36,.06,g,0xe9e8e8);k.collide([x-Math.cos(g)*.2,z-Math.sin(g)*.2],[x+Math.cos(g)*.2,z+Math.sin(g)*.2],.1)})
// ルーマニア館の北の入口の奥の壁の「展示 EXHIBITION」の下の段。上の「展示」は元から立体の字がある。下の段は厚さ6cmの板1枚に字がつぶれて写っていたので、板は ext-f-walls.js で壁の色へ戻し、板の前の面に字だけを置く。文面と並びは協会の360度実写874（VRの方位314度）。
const romania=()=>{const l=Math.hypot(1.45,.28),r=[-1.45/l,.28/l],o=.006,W=1.477;return {at:[-189.43-r[1]*o,2.81,70.24+r[0]*o],right:[r[0]*W,0,r[1]*W],down:[0,-.24,0],size:[1477,240],
 draw:p=>fit(p,'EXHIBITION',6,1471,236,316,'#8b96a6',500)}}
// 「幸せの都市へ」の壁の東の端の札。文面は協会の360度実写269（VRの方位109度）で全部読めた。1mm=4画素。
const futureEnd=p=>{const {c}=p;outline(c,'M206 158H298C368.7 158 426 215.3 426 286V375C426 445.7 368.7 503 298 503H206C135.3 503 78 445.7 78 375V286C78 215.3 135.3 158 206 158Z','#d0213a');fit(p,'L 05',130,374,410,196,'#fbfcfa',700);down(p,'未来の都市',302,574,205,146);side(p,'Future City',163,600,1222,104,ink,400)}
const futureTag=()=>{const [x,,z]=on(-.025,0,-.028);return site('「幸せの都市へ」の壁の端の札',x,z,.4,[{at:on(-.0515,1.8,.0335),right:[-B[0]*.123,0,-B[1]*.123],down:[0,-.44,0],size:[492,1760],draw:futureEnd}],k=>k.box(x,1.11,z,.286,2.22,.05,Math.atan2(-A[0],A[1]),0xeceef0))}
export const westPosts=[
 maltaGate(site),maltaTower(site),pasonaKitchen(site),priorityLane(site),shopExits(site), site('村の前の進入禁止の札の字',-631.65,-610.92,1,noEntry,()=>{}),
 eastStand(site),
 futureTag(),
 site('コモンズ-Bの館名の縦の板',-106.061,-128.187,2,[commonsB(),shut(-107.1),shut(-108.19)],k=>k.box(-106.062,1.8,-128.17,.62,2.46,.034,CG,0xeceded)),
 site('ルーマニア館の入口の展示の字',-190.31,70.47,4,[romania()],()=>{}),iceSign('氷のクールスポットの看板・道の側',-242.85,46.65,1.309,false),iceSign('氷のクールスポットの看板・入口の右',-250.16,51.78,1.676,true),
 hydrant(-26.04),hydrant(21.94),ringHydrant(-327.715,37.035,1),ringHydrant(1.355,-329.795,-1),
 site('未来の都市の前の塔と壁の字',-699,-535,14,[post(-699.3,-523.4,.5875,east),post(-699.3,-523.4,.5875,west,-1),
  {at:on(LEN+.02,2.2,.1535),right:[-A[0]*6.57,0,-A[1]*6.57],down:[0,-2.125,0],size:[1314,425],draw:sponsors},
  {at:on(2.42,1.53,-.1745),right:[A[0]*1.86,0,A[1]*1.86],down:[0,-.62,0],size:[1860,620],draw:happy}]),
 site('西ゲート広場の塔の字',-637,-249,2,[post(-637,-249,-.9833,gate)]),
 site('風の広場の塔の字',-672.56,-474.2,2,[post(-672.56,-474.2,1.445,wind),post(-672.56,-474.2,1.445,wind,-1)]),
 site('EXPOアリーナの前の塔の字',-673.7,-422.6,2,[{at:[-673.7-.475,3.28,-422.6+.2135],right:[.95,0,0],down:[0,-3.02,0],size:[950,3020],draw:arena}]),
 site('EXPOメッセの前の案内柱の字',-341.82,-13.81,2,[messe()]),
 site('進歩の広場の塔の字',-269.735,72.457,2,[progress(1),progress(-1)]),
 site('ベルギー館の館名の字',-244,-119,110,[belgiumName],()=>{}),site('ベルギー館の西の館名の字',-274.3,-93.7,110,[belgiumWest],()=>{}),site('空の広場の塔の字',59.403,-268.236,2,[sky(1),sky(-1)]),site('両替機の字',91.111,-106.221,1,moneyBox,()=>{}),site('緑のトレーラーの社名',-231.87,-222.03,3,trailer(),()=>{}),site('休憩所3の柱のWi-Fiの札',75.78,-65,1,wifi,()=>{}),
 site('進歩の広場の東のトイレの塔の字',-218.284,83.925,2,[1,-1].map(s=>towerFace(s,{down,side,toilet}))),
 site('ウォータープラザの塔の字',water[0],water[1],2,[waterPlaza(1),waterPlaza(-1)]),
 // e Moverの板。角の2点は担当Hが床で測った値。裏の面は写っていないので無地。
 site('リング南東の外のe Moverの案内板',218.433,261.628,2,[],
  k=>{const g=Math.atan2(-.18,-.81);k.box(218.433,1.63,261.628,.87,2.74,.2,g,0x3a3d43);k.box(218.433,.13,261.628,.62,.26,.16,g,0x35383d);k.collide([218.8,261.71],[218.05,261.55],.2)},
  // 路線図は東ゲートの塔と同じ描き方。線や丸も要るので、板ごと置く。
  [{name:'リング南東の外のe Moverの案内板の面',at:[218.861,2.98,261.614],dir:[-.81,-.18],w:.83,h:2.7,size:[896,2912],panel:true,draw:mover}])
]
