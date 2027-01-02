// 休憩所1の円い木の広場を向く壁の、まるい案内板（トイレ担当W）。字、間取り、図記号は TOTO（トートー）の
// 納入事例2588に載る案内板の写真を読んで測った。座標は写真を5倍に拡大した画素。写真は貼らない。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'
import {tools} from './ext-w-guide-maps.js'

export const restSize=[1296,1076]
const X0=330,Y0=95
// 板のまるい外形。写真の縁を時計回りに拾った点。
const RIM=[[333,690],[338,625],[356,558],[383,505],[430,440],[490,370],[548,310],[617,252],[700,195],[800,147],[900,114],[1000,99],[1060,99],[1139,117],[1239,158],[1339,220],[1389,262],[1439,312],[1499,385],[1556,480],[1596,585],[1614,680],[1623,790],[1614,860],[1605,892],[1579,952],[1539,1007],[1479,1057],[1389,1105],[1289,1140],[1189,1161],[1119,1168],[995,1162],[865,1142],[722,1103],[610,1059],[540,1019],[480,975],[430,922],[390,872],[356,812],[338,755]]
const smooth=(P,m)=>P.flatMap((_,i)=>{const n=P.length,[a,b,c,d]=[-1,0,1,2].map(k=>P[(i+k+n)%n]);return Array.from({length:m},(_,k)=>{const t=k/m;return [0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))})})
// 外形の点（横0〜1、縦0〜1。左上が0）
export const rim=smooth(RIM,3).map(([x,y])=>[(x-X0)/restSize[0],(y-Y0)/restSize[1]])

// 板の外形で切った面。at(横,縦,手前へ) は会場座標を返す。
export function rimBoard(light,at,name,o={x:0,y:0,z:0},{edge=rim,size=restSize,draw=restMap,mid=[.5,.52]}={}){
  const P=[mid,...edge],g=new T.BufferGeometry(),F=[],v=[],uv=[],n=edge.length
  // 四隅ごとに近さを測る版の決まりに合わせ、1区画を4点で書く。
  for(let i=0;i<n;i++)for(const k of [0,1+i,1+(i+1)%n,1+(i+1)%n]){const [a,b]=P[k],q=at(a,b);v.push(q[0]-o.x,q[1]-o.y,q[2]-o.z);uv.push(a,b)}
  for(let i=0;i<n;i++)F.push(i*4,i*4+2,i*4+1)
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(Array(v.length).fill(.94),3));g.setIndex(F);g.computeVertexNormals()
  const print=letterSheet({w:size[0],h:size[1],draw,near:1.6,mid:7,fine:1.5,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name=name;print.attach(m);return m
}
const path=(P,close=true)=>P.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('')+(close?'Z':'')
const curve=P=>{let d=`M${P[0]}`;for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d}
export function restMap(p){
  const {c,box,shape,line,oval,round,text}=p,{figure}=tools(p)
  const ground='#a69189',ink='#453c40',thin='#7b7074',floor='#dcdfe1',yellow='#e6d596',pink='#dba9b5',blue='#9cc1e0',grey='#b7b2ad',red='#d0302c',W=[1.8,3.2]
  box(0,0,...restSize,ground);c.save();c.translate(-X0,-Y0);c.lineCap='butt';c.lineJoin='round'
  // 横の範囲と、字の中心の縦の位置で置く。
  const say=(s,x0,x1,y,h,w=500,col=ink)=>text(s,x0,y-h/2,x1-x0,h,col,w)
  // 屋根の下の床
  const inside=[[905,356],[935,372],[960,392],[990,407],[1020,412],[1060,407],[1092,394],[1122,370],[1143,338],[1155,308],[1160,296],[1172,290],[1186,288],[1200,292],[1210,303],[1212,335],[1180,340],[1183,372],[1192,398],[1207,424],[1228,452],[1258,473],[1289,487],[1361,505],[1389,511],[1404,532],[1409,565],[1398,597],[1366,624],[1336,641],[1318,667],[1305,705],[1299,748],[1304,800],[1317,850],[1324,880],[1321,914],[1307,942],[1279,967],[1240,979],[1199,967],[1169,943],[1146,914],[1128,890],[1120,852],[1104,824],[1080,797],[1077,800],[1040,775],[1000,752],[965,737],[930,722],[899,716],[895,750],[876,744],[861,730],[855,710],[861,692],[880,694],[905,655],[930,622],[950,590],[968,545],[975,505],[970,455],[958,420],[938,394],[912,380],[888,372]]
  shape(floor,path(inside))
  // 個室。外の線と内の線を同じ数で割り、色で塗って仕切りを引く。
  const lerp=(L,t)=>{const s=t*(L.length-1),i=Math.min(L.length-2,Math.floor(s)),k=s-i;return [0,1].map(j=>L[i][j]+(L[i+1][j]-L[i][j])*k)}
  function row(out,inn,cells){
    let t=0;const total=cells.reduce((a,[n])=>a+n,0)
    for(const [n,col]of cells){const u=t+n/total,m=[0,.25,.5,.75,1].map(k=>t+(u-t)*k);shape(col,path([...m.map(k=>lerp(out,k)),...m.reverse().map(k=>lerp(inn,k))]));line(ink,W[0],path([lerp(out,t),lerp(inn,t)],false));t=u}
    line(ink,W[0],path([lerp(out,1),lerp(inn,1)],false));line(ink,W[1],curve(out))
    c.setLineDash([13,7]);line(ink,W[0]+.6,curve(inn));c.setLineDash([])
  }
  row([[942,331],[976,356],[1020,367],[1056,365],[1080,358],[1101,322],[1120,295]],[[918,362],[950,388],[1003,410],[1035,412],[1077,402],[1118,374],[1154,309]],[[1.35,yellow],[.8,yellow],[.95,yellow],[1,yellow],[1.05,yellow],[.95,pink],[.95,pink],[.95,pink]])
  row([[1211,335],[1218,370],[1234,405],[1251,430],[1300,455]],[[1177,338],[1181,362],[1194,400],[1217,440],[1289,487]],[[1,pink],[1,pink],[1,pink],[1,pink],[1.5,yellow]])
  row([[904,383],[917,425],[922,470],[921,503],[911,555],[893,597],[866,634],[838,668]],[[940,396],[960,430],[973,470],[976,505],[965,553],[940,608],[912,648],[878,694]],[[1.35,yellow],[1.2,yellow],[1.35,yellow],[1.25,yellow],[.7,yellow],[1,blue],[1,blue]])
  row([[895,750],[925,757],[960,770],[995,787],[1030,808],[1060,828]],[[899,716],[930,722],[965,737],[1000,752],[1040,775],[1078,800]],Array(9).fill([1,blue]))
  // 便器の楕円
  for(const [x,y]of [[951,346],[1148,308],[1131,327],[1117,350],[1102,371],[1199,350],[1204,376],[1224,407],[1242,428],[930,398],[930,450],[935,470],[952,548],[880,628],[856,660]]){c.save();c.translate(x,y);c.rotate(.6);oval(0,0,6.5,4.5,thin);oval(0,0,5.2,3.2,floor);c.restore()}
  for(let k=0;k<9;k++){const q=lerp([[899,743],[925,750],[960,763],[995,780],[1030,800],[1060,820]],(k+.5)/9);oval(q[0]+1,q[1],6,4.2,thin);oval(q[0]+1,q[1],4.8,3,blue)}
  // カームダウン、身支度の小部屋、茶色い小部屋
  shape(yellow,curve([[904,354],[893,322],[872,304],[850,305],[837,320],[839,340],[850,357],[866,373],[886,380]])+'Z');line(ink,W[1],curve([[904,354],[893,322],[872,304],[850,305],[837,320],[839,340],[850,357],[866,373],[886,380]]))
  c.setLineDash([9,6]);line(ink,W[0],'M904 354L886 380');c.setLineDash([]);line(ink,W[1],'M903 353L920 363M886 380L904 389')
  shape(ground,'M905 383L886 402L914 430L921 407Z');line(ink,W[0],'M905 383L886 402L914 430')
  line(ink,W[1],curve([[1154,309],[1162,295],[1178,289],[1194,289],[1207,298],[1211,312],[1211,336]]));line(ink,W[0],'M1177 338H1212')
  // 案内所と警備の窓口
  shape(ground,'M1316 417L1362 450L1360 505L1289 488Z');shape(yellow,'M1295 473L1360 490V505L1289 488Z');line(ink,W[1],'M1289 488L1316 417L1362 450L1360 505Z');line(ink,1.2,'M1295 473L1360 490')
  shape(ground,'M1409 391L1436 410L1421 467L1378 437Z');shape(yellow,'M1427 404L1437 410L1423 465L1417 447Z');line(ink,W[1],'M1427 404L1409 391L1378 437L1422 468L1396 492L1361 503');line(ink,1.2,'M1427 404L1437 410L1422 468M1305 284L1374 330L1419 362L1432 378L1436 409M1427 404L1417 447')
  // 屋根の縁の点線
  c.setLineDash([7,6]);const dash=P=>line(ink,2,curve(P))
  dash([[906,336],[920,326],[945,325],[972,336],[1000,345],[1030,347],[1060,340],[1085,325],[1110,295],[1130,277],[1160,267],[1190,270],[1215,285],[1230,310],[1238,345],[1248,385],[1266,412],[1296,438],[1330,466],[1374,492]])
  dash([[878,368],[872,395],[885,420],[900,450],[910,490],[908,530],[895,570],[870,610],[845,640],[833,670],[829,705],[835,735],[855,757],[890,767],[920,775],[960,790],[1000,812],[1040,840],[1080,868],[1128,896],[1160,930],[1199,967],[1240,979],[1279,967],[1307,942],[1321,914],[1324,880],[1317,850],[1304,800],[1299,748],[1305,705],[1318,667],[1336,641],[1366,624],[1398,597],[1409,565],[1404,532],[1386,508]]);c.setLineDash([])
  // 広場を囲む二つの弧の壁と、洗面台
  line(ink,W[1]+.6,curve([[1072,452],[1109,446],[1149,451],[1189,466],[1229,488],[1265,517]]));line(thin,1.6,curve([[1075,447],[1109,431],[1149,427],[1189,437],[1219,458],[1231,472]])+'M1216 474L1231 453')
  for(const [x,y]of [[1105,437],[1122,436],[1140,436],[1159,440]]){oval(x,y,5.6,5.6,thin);oval(x,y,4.2,4.2,floor)}
  line(ink,W[1]+.6,curve([[964,637],[971,672],[990,705],[1015,732],[1050,755],[1117,775]]));line(thin,1.6,curve([[963,642],[966,668],[978,692],[995,712],[1012,727]]))
  for(const [x,y]of [[976,672],[983,688],[993,702]]){oval(x,y,5.6,5.6,thin);oval(x,y,4.2,4.2,floor)}
  line(ink,W[1],curve([[880,693],[861,692],[855,710],[861,730],[876,744],[896,750]]))
  line(ink,W[1],'M1101 772L1060 828');line(ink,W[1]+.6,curve([[1082,802],[1104,824],[1120,852],[1129,884]]));line(thin,1.6,curve([[1085,798],[1112,800],[1130,832],[1134,874],[1128,882]]))
  for(const [x,y]of [[1093,804],[1105,819],[1115,836],[1122,848]]){oval(x,y,5.2,5.2,thin);oval(x,y,3.9,3.9,floor)}
  line(thin,1.6,'M1006 446L1030 442L1034 452L1018 464ZM1135 392L1149 378L1158 380L1162 396M910 692L922 668Q928 664 933 670L938 690Z')
  for(const [x,y]of [[1015,452],[1022,452]]){oval(x,y,3.6,3.6,thin);oval(x,y,2.5,2.5,floor)}
  // ころころひろば
  const cx=1138,cy=615,ring=(a,b,R)=>{const n=Math.max(1,Math.round((b-a)/16.36));return Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [cx+R*Math.cos(t),cy+R*Math.sin(t)]})}
  shape(floor,path(ring(0,360,130)));shape('#cdbaa6',path(ring(0,360,104)))
  for(const [a,b,col]of [[-108,-33,grey],[-33,70,'#d5dade'],[70,136,grey],[136,205,yellow],[232,250,yellow]]){const o=ring(a,b,128),i=ring(a,b,104);shape(col,path([...o,...i.slice().reverse()]));const w=col==='#d5dade'?1.3:W[0]+.4;line(col==='#d5dade'?thin:ink,w,path([...o,...i.slice().reverse()]))
    if(w===1.3)o.forEach((q,k)=>line(thin,1.3,path([q,i[k]],false)))}
  line(ink,W[0]+.4,path(ring(-250,110,104)));oval(cx,cy,23,23,thin);oval(cx,cy,21.8,21.8,'#cdbaa6');oval(cx,cy,5,5,ink);oval(cx,cy,1.8,1.8,floor)
  say('ころころひろば',1080,1198,672,17)
  // 長い腰掛け
  shape(thin,'M1321 632Q1270 676 1265 754H1278Q1284 690 1337 648Z');shape('#d3d5d6','M1323 634.5Q1272 678 1267 752.5H1276.5Q1282 689 1334.5 647.5Z')
  const snake=curve([[1223,909],[1203,898],[1189,870],[1194,840],[1213,820],[1238,816],[1262,827],[1277,850],[1275,880],[1258,910],[1250,937],[1254,970],[1272,1005],[1302,1033],[1335,1045],[1358,1046]])
  line(thin,13,snake);line('#d3d5d6',10.4,snake);line(thin,1.4,'M1219 914L1226 904M1355 1034L1359 1055')
  // 応急手当所
  shape(floor,'M802 380L884 440L860 473L888 497L755 683L643 602Z');line(ink,W[1],'M802 380L884 440L860 473L888 497L755 683L643 602Z');shape(floor,'M714 676L729 668L727 684Z');line(thin,1.2,'M714 676L729 668L727 684Z')
  say('南西応急手当所入口',674,812,697,15)
  const cross=(x,y,s)=>{round(x-s/2,y-s/2,s,s,s*.1,ink);box(x-s*.33,y-s*.12,s*.66,s*.24,floor);box(x-s*.12,y-s*.33,s*.24,s*.66,floor)}
  // 図記号。s は高さ。
  const icon=(k,x,y,s)=>picto({...p,round:(a,b,w,h,r,col)=>{if(w!==300)p.round(a,b,w,h,r,col)}},k,x-s/2,y-s/2,s)
  const info=(x,y,s)=>{oval(x,y-s*.36,s*.13,s*.13,ink);shape(ink,`M${x-s*.2} ${y-s*.14}H${x+s*.13}V${y+s*.36}H${x+s*.24}V${y+s*.5}H${x-s*.24}V${y+s*.36}H${x-s*.13}V${y}H${x-s*.2}Z`)}
  const guard=(x,y,s)=>{shape(ink,`M${x-s*.16} ${y-s*.38}L${x+s*.12} ${y-s*.5}L${x+s*.4} ${y-s*.38}L${x+s*.3} ${y-s*.26}H${x-s*.06}Z`);oval(x+s*.12,y-s*.2,s*.15,s*.15,ink);shape(ink,`M${x-s*.2} ${y+s*.02}H${x+s*.44}V${y+s*.5}H${x-s*.1}V${y+s*.24}L${x-s*.34} ${y+s*.1}L${x-s*.5} ${y-s*.1}L${x-s*.4} ${y-s*.16}Z`)}
  const bottle=(x,y,s)=>{shape(ink,`M${x-s*.07} ${y-s*.5}H${x+s*.07}V${y-s*.32}H${x+s*.16}V${y-s*.22}H${x-s*.16}V${y-s*.32}H${x-s*.07}Z`);round(x-s*.2,y-s*.17,s*.4,s*.67,s*.07,ink);for(const k of [.02,.16,.3])line(ground,s*.035,`M${x-s*.02} ${y+s*k}H${x+s*.13}`)}
  const powder=(x,y,s)=>{shape(ink,`M${x-s*.36} ${y-s*.12}L${x-s*.32} ${y-s*.4}L${x-s*.18} ${y-s*.5}V${y-s*.12}Z`);box(x-s*.44,y-s*.06,s*.32,s*.54,ink);oval(x+s*.2,y+s*.02,s*.2,s*.2,ink);oval(x+s*.2,y+s*.02,s*.13,s*.13,ground);oval(x+s*.2,y+s*.36,s*.24,s*.12,ink)}
  const vend=(x,y,s)=>{box(x-s*.3,y-s*.5,s*.14,s*.14,ink);round(x-s*.42,y-s*.3,s*.38,s*.8,s*.08,ink);box(x-s*.36,y-s*.08,s*.26,s*.24,ground);round(x+s*.06,y-s*.12,s*.32,s*.62,s*.05,ink)}
  const bin=(x,y,s)=>{oval(x,y-s*.4,s*.11,s*.11,ink);line(ink,s*.2,`M${x} ${y-s*.24}L${x-s*.08} ${y+s*.12}`);line(ink,s*.1,`M${x-s*.08} ${y+s*.08}L${x-s*.2} ${y+s*.5}M${x-s*.03} ${y+s*.08}L${x+s*.1} ${y+s*.5}M${x} ${y-s*.22}L${x+s*.3} ${y-s*.02}`);line(ink,s*.06,`M${x+s*.2} ${y+s*.1}V${y+s*.48}H${x+s*.42}V${y+s*.1}`)}
  const quiet=(x,y,s)=>{line(ink,s*.075,`M${x-s*.45} ${y-s*.45}H${x+s*.45}V${y+s*.45}H${x-s*.45}Z`);oval(x-s*.12,y-s*.22,s*.09,s*.09,ink);line(ink,s*.13,`M${x-s*.13} ${y-s*.08}L${x-s*.03} ${y+s*.14}H${x+s*.16}L${x+s*.27} ${y+s*.36}`);line(ink,s*.06,`M${x-s*.3} ${y-s*.12}L${x-s*.14} ${y+s*.26}H${x+s*.05}`)}
  const white=(x,y,r)=>{c.globalAlpha=.8;oval(x,y,r,r,'#eceff1');c.globalAlpha=1}
  cross(773,536,25);quiet(868,333,19);white(955,368,15);figure('両',955,357,22,ink);white(1036,386,15);icon('こども',1036,386,23);white(1123,334,14);figure('女',1123,322,24,ink);white(1205,383,14);figure('女',1205,371,24,ink)
  white(922,428,14);figure('両',922,418,21,ink);white(946,478,14);icon('車椅子',946,478,23);white(946,532,14);icon('車椅子',946,532,23);white(911,594,14);icon('おむつ交換',911,594,23);white(874,657,14);figure('男',874,645,24,ink);white(989,762,14);figure('男',989,750,24,ink)
  powder(1192,319,22);quiet(1268,458,19);white(1326,484,14);info(1326,484,22);white(1415,429,15);guard(1415,429,22);white(1358,298,14);bin(1358,298,23);white(1050,529,13);bottle(1050,529,21);white(1015,615,13);vend(1015,615,22)
  say('みんなのラウンジ',959,1083,427,16);say('女子ラウンジ',1095,1187,402,16);say('男子ラウンジ',879,971,701,16)
  round(1061,464,64,24,4,red);line(red,2.4,'M1092 466V456');oval(1092,455,4,4,red);say('現在地',1066,1119,476,16,700,'#f1eeec')
  // 凡例
  oval(458,451,5.6,5.6,red);info(458,485,24);guard(456,518,24);figure('男',458,537,27,ink);figure('女',458,570,27,ink);icon('車椅子',458,616,30);figure('両',458,635,28,ink)
  for(const [ja,x1,y,en,e1]of [['現在地',523,447,'Location',523],['案内所',523,480,'Information',539],['警備窓口',539,513,'Security counter',568],['男性用トイレ',568,547,'Men',500],['女性用トイレ',568,579,'Women',513],['バリアフリートイレ',609,612,'Accessible toilet',567],['オールジェンダートイレ',632,645,'All gender toilet',564],
    ['授乳室',525,782,'Baby feeding room',580],['おむつ交換室',572,815,'Diapers changing',573],['パウダーコーナー',593,848,'Powder room',551],['調乳スペース',568,881,'Milk preparation room',600],['自販機コーナー',584,914,'Vending machine',572]]){say(ja,477,x1,y,15);say(en,477,e1,y+14.5,/[gpy]/.test(en)?11.5:9.5)}
  icon('こども',459,789,29);icon('おむつ交換',459,822,28);powder(460,853,26);bottle(460,886,26);vend(459,920,27)
  quiet(656,792,25);bin(656,840,28);cross(656,888,25)
  say('カームダウン /',675,775,785,15);say('クールダウンルーム',675,809,802,15);say('※',814,823,804,9);say('Quiet room',675,735,815,11.5)
  say('3Rステーション',675,788,835,15);say('3R station',675,726,849,9.5);say('Reduce,Reuse,and Recycle',675,824,861.5,11.5);say('南西応急手当所',675,785,884,15);say('Southwest First-aid Station',675,825,899,9.5)
  // 設備の小さな凡例
  line(ink,1.4,'M451 685H466V698Q458 708 451 698ZM527 686H553V703H527ZM527 690H553M451 716H467Q459 728 451 716ZM451 739H467V749H451ZM533 741H549Q547 754 535 752Z');shape(ink,'M535 716H546L543 724H538Z')
  oval(456,744,2,2,ink)
  for(const [ja,x0,x1,y,en,e1]of [['便器',477,498,689,'Toilet',500],['小便器',477,509,714,'Urinal',502],['手洗い',477,509,740,'Washbasin',524],['ユニバーサルシート',558,647,691,'Universal seat',620],['ベビーシート',558,619,715,'Baby seat',602],['オストメイト',558,619,741,'Ostomy toilet',618]]){say(ja,x0,x1,y,10.5);say(en,x0,e1,y+10.5,/y/.test(en)?8.5:7)}
  say('※ この部屋は、気持ちを静めるための部屋です。',644,874,961,11);say('みなさまの配慮をお願いいたします。',644,823,976,11)
  say('The room is a quiet space for people',644,804,993.5,8.5,400);say('with sensory processing issues.',644,783,1005,8.5,400);say('Thank you for your consideration.',644,791,1016.5,8.5,400)
  c.restore()
}

// 弧の壁（中心 c、半径 r、壁の厚み .124m）の、広場を向く面に付ける。deg は会場座標の角度。
export function hangRestMap(kit,light,group,c,r,deg){
  const w=.90,h=w*restSize[1]/restSize[0],mid=1.45,t=deg*Math.PI/180,o=[Math.cos(t),Math.sin(t)],n=[-o[0],-o[1]],right=[n[1],-n[0]]
  // 平らな板なので、両端が内側の面に触れる位置で止まる。
  const d=r-.062-.012-w*w/8/r-.012,at=(a,b,k=0)=>{const l=(a-.5)*w;return [c[0]+o[0]*(d-k)+right[0]*l,mid+(.5-b)*h,c[1]+o[1]*(d-k)+right[1]*l]}
  const m=rim.length,F=rim.map(([a,b])=>at(a,b)),B=rim.map(([a,b])=>at(a,b,-.012)),I=[]
  for(let i=0;i<m;i++){const j=(i+1)%m;I.push(i,j,m+j,i,m+j,m+i)}
  kit.surface([...F,...B],I,0x9a867e,'普通');kit.surface([...F,...B],I.map((_,k)=>I[k-k%3+[0,2,1][k%3]]),0x9a867e,'普通')
  kit.surface([at(.5,.52),...F],rim.flatMap((_,i)=>[0,1+(i+1)%m,1+i]),0x9a867e,'普通')
  return ()=>group().add(rimBoard(light,(a,b)=>at(a,b,.0015),'休憩所1の案内図',group().position))
}
