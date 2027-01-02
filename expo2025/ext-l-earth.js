// アースマート（66-0）の正面の右にある、27個の木の樽の棚と、協賛企業の板。
// 元の3Dは計画の時の姿で、樽に企業の印が付き、上の段が宙に浮いていた。会期中の実物は、樽に各国語の館名、企業の印は左の白い板。
// 資料: 来場者の写真4枚（撮影者3人）。odekake.blog IMG_6053（正面）・6054、ameblo kahluamilk0531（9列3段の全部）、goriken343（中央の3列の正面）。
// 寸法: 正面の写真で、壁の館名「EARTH MART」の幅1.4mとの比。樽の幅は柱の間隔（0.53m）との比。
// 未確認: タミル、グジャラート、パンジャーブ、テルグの4個の字（使える書体が無い）。板の「…クルーズ」「…サキ・ビーアイ」の会社名と、小さい英字の副題は読めないので空けた。
import * as T from './lib/three.module.min.js'
import {placeBoards} from './ext-l-more.js'
import {record,sheet,outline} from './ext-l-ink.js'
import {pen} from './ext-common-l-print.js'
import {fit} from './ext-l-serbia.js'
import {words} from './ext-l-earth-words.js'
// 壁の面に沿った座標: u=右、v=手前。
const X=-53.232033,Z=47.4823,S=.84988076,C=.52697502
const at=(u,y,v)=>[X+C*u+S*v,y,Z-S*u+C*v]
const PITCH=.53,FIRST=9.33,LEVEL=[1.40,.87,.34],TALL=.42,MID=.36,POST=.029
const FRONT=.62,BACK=.10
// 深い軒下では、照明の当たる材質が写真より暗く、印刷の面が明るく出る。写真3種のカメラで、樽と白い板の明るさの比が近いので、両側から寄せる。
const GAIN=1.35,SHEET='#b4b9bb'
// 列ごとに上、中、下。文字列は表の書体、{w}は並べた輪郭、null は書体が無いので空ける。
const labels=[
 ['地球市场','アースマート','Mercato della Terra'],['Mercado de la tierra',null,'Dünya pazarı'],[{w:'ar'},'어스마트','Sklep zielny'],
 ['Marché de la Terre',null,null],[{w:'hi'},'EARTH MART',{w:'fa'}],['Pasar Bumi','Chợ trái đất',{w:'th'}],
 ['Mercado da Terra',null,'Aardemart'],[{w:'bn'},{w:'hi'},'Jordmart'],['Земляной рьıнок',{w:'ur'},'Mart ya ardhi']]
const radius=k=>k<.02?.186+k*.2:k<.62?.19+(k-.02)/.6*.0185:.2085+(k-.62)/.38*.004
function merged(list){
 const g=new T.BufferGeometry(),P=[],N=[],I=[];let o=0
 for(const q of list){const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i))}for(const i of q.index.array)I.push(i+o);o+=p.count;q.dispose()}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);return g
}
const turn=Math.atan2(S,C) // 箱のx軸を u の向きへ
function block(u0,u1,y0,y1,v0,v1){return new T.BoxGeometry(u1-u0,y1-y0,v1-v0).applyMatrix4(new T.Matrix4().makeRotationY(turn).setPosition(...at((u0+u1)/2,(y0+y1)/2,(v0+v1)/2)))}
// 元の棚と樽の三角形だけを消す。床（y<0.05）だけの面には触れない。
function clear(ring){
 let n=0
 for(const m of ring){
  const p=m.geometry?.attributes?.position,ix=m.geometry?.index,I=ix?.array;if(!I||!p?.array||m.isInstancedMesh)continue
  const inside=i=>{const a=p.getX(i)-X,b=p.getZ(i)-Z;if(Math.abs(a)>24||Math.abs(b)>24)return 0;const y=p.getY(i),u=a*C-b*S,v=a*S+b*C;return u>7&&u<16&&v>.015&&v<1.3&&y>-.1&&y<2.9?(y>.05?2:1):0}
  let k=0
  for(let j=0;j<I.length;j+=3){const a=inside(I[j]);if(!a)continue;const b=inside(I[j+1]),c=inside(I[j+2]);if(b&&c&&Math.max(a,b,c)===2){I[j+1]=I[j+2]=I[j];k++}}
  if(k){ix.needsUpdate=true;n+=k}
 }
 return n
}
export function earthRack(scene,light,mobile,ring){
 const gone=clear(ring);if(!gone){console.warn('アースマートの樽: 元の棚が見つからないので、置き換えません');return}
 const post=[],seg=mobile?14:28,stave=[[],[]],rope=[],lid=[],u0=FIRST-PITCH/2
 for(let i=-3;i<=9;i++){const u=u0+i*PITCH;for(const v of [FRONT,BACK])post.push(block(u-POST,u+POST,-.02,2,v-POST,v+POST));for(const y of [...LEVEL,1.93])post.push(block(u+POST-.004,u+POST+.03,y-.075,y-.035,BACK,FRONT))}
 for(const y of [...LEVEL,1.93])for(const v of [.17,.36,.555])post.push(block(u0-3*PITCH-.12,u0+9*PITCH+.12,y-.036,y,v-.022,v+.022))
 for(let i=0;i<9;i++)for(const y of LEVEL){
  const put=g=>g.applyMatrix4(new T.Matrix4().setPosition(...at(FIRST+i*PITCH,y,MID))),V=(r,k)=>new T.Vector2(r,k*TALL)
  // 側板は1枚ごとに色を少し変える
  const side=[0,.02,.3,.62,1].map(k=>V(radius(k),k)).concat(V(.2,1),V(.2,.972)),wide=2*Math.PI/seg
  for(let a=0;a<seg;a++)stave[a%2].push(put(new T.LatheGeometry(side,1,a*wide+i*.07,wide)))
  lid.push(put(new T.LatheGeometry([V(.2,.972),V(.0001,.972)],seg)))
  for(const k of [.08,.655])rope.push(put(new T.LatheGeometry([V(radius(1-k)-.002,1-k-.019),V(radius(1-k)+.007,1-k-.010),V(radius(1-k)+.007,1-k+.010),V(radius(1-k)-.002,1-k+.019)],seg)))
 }
 const board=[block(7.33,9.03,.29,1.985,FRONT+POST,FRONT+POST+.03)]
 for(const [list,color,name]of [[post,'#c98d5e','柱と桟'],[stave[0],'#dcbd8d','側板'],[stave[1],'#d6b584','側板の継ぎ'],[rope,'#cdbf95','縄'],[lid,'#93897f','蓋'],[board,'#d3d8da','板']]){
  const m=new T.Mesh(merged(list),light.material(5,null,new T.Color(color).toArray().map(v=>v*GAIN)));m.name='アースマートの樽の棚・'+name;scene.add(m)
 }
}
const W=600,H=300,GW=.30,GH=.15,dark='#2b2826'
export function earthLabels(key,meshes,light){
 if(+key!==66||!meshes[0]||meshes.some(m=>m.name==='アースマートの樽の字'))return
 const cv=document.createElement('canvas');cv.width=W*3;cv.height=H*9
 const p=pen(record(cv)),c=p.c,P=[],N=[],U=[],I=[]
 labels.forEach((col,i)=>col.forEach((s,j)=>{
  if(!s)return
  const x=j*W,y=i*H,wide=540
  if(s.w){const q=words[s.w],k=Math.min(wide/(q.x1-q.x0),.2);for(const d of q.g)outline(c,d,dark,{map:(a,b)=>[x+W/2+(a-(q.x0+q.x1)/2)*k,y+H/2+(b-(q.y0+q.y1)/2)*k]})}
  else{c.font='700 100px sans-serif';const size=Math.min(150,wide/c.measureText(s).width*100),w=c.measureText(s).width*size/100;fit(p,s,x+(W-w)/2,x+(W+w)/2,y+H/2+size*.36,size,dark,700)}
  // 樽の胴に沿った面
  const o=at(FIRST+i*PITCH,LEVEL[j]+TALL*.63,MID),n=10,b=P.length/3
  for(let k=0;k<=n;k++)for(const t of [1,0]){
   const a=(k/n-.5)*GW/.2085,r=radius(.63+(t-.5)*GH/TALL)+.0012,u=Math.sin(a),v=Math.cos(a),nx=C*u+S*v,nz=-S*u+C*v
   P.push(o[0]+nx*r,o[1]+(t-.5)*GH,o[2]+nz*r);N.push(nx,0,nz);U.push((x+k/n*W)/(W*3),1-(y+(1-t)*H)/(H*9))
   if(k<n&&t){const q=b+k*2;I.push(q,q+1,q+2,q+2,q+1,q+3)}
  }
 }))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({visible:false}));m.name='アースマートの樽の字';m.userData.group=66;meshes.push(m)
 sheet(m,cv,light,{name:'樽の字'})
 placeBoards(key,meshes,light,[{name:'アースマートの協賛の板',at:at(7.33,1.985,FRONT+POST+.0325),dir:[C,-S],w:1.70,h:1.695,size:[1720,1700],panel:true,draw:partners}])
}
// 板の原稿。写真 IMG_6054 を板の四隅で正面に直した画像の座標（1720×1700）。
function partners({c,box,text}){
 const o=(d,col,opt)=>outline(c,d,col,opt),k='#26282b',red='#dc1f26',green='#00a765'
 box(0,0,1720,1700,SHEET)
 text('EARTH MARTは食を通じて、いのちを考えるパビリオンです。',283,140,1105,44,k,500);text('以下のパートナー企業のご支援・ご協力のもと運営されています。',226,202,1215,44,k,500)
 text('EARTH MART is a pavilion that invites visitors to reflect on life through food.',272,288,1123,36,k,500);text('It is operated with the support and cooperation of the following partner companies.',209,341,1252,36,k,500)
 // グリコ
 o('M184 632C172 612 138 612 124 646C112 676 124 696 152 695C178 693 190 674 195 656C193 688 200 706 195 724C190 744 168 740 170 726C172 710 214 704 236 684C262 660 262 616 244 621C224 628 226 690 254 690C276 688 284 672 286 660C280 684 284 694 300 692C318 690 330 662 342 664',red,{wide:14})
 o('M342 664C326 652 312 676 318 688C326 700 346 696 364 680C374 664 394 656 402 668C410 684 390 698 374 692C362 684 380 666 392 672C402 684 420 684 460 681',red,{wide:14});o('M278 635A9 9 0 1 0 296 635A9 9 0 1 0 278 635Z',red)
 // セブン-イレブン
 o('M582 565H599L623 740Q625 754 640 754H675V765H746V754H785Q796 754 797 742L818 567H835V818H582Z',green);o('M633 549H765Q726 566 708 598H633Z','#ee6a1f');o('M787 550V603Q752 616 747 647H692Q704 580 787 550Z',red);o('M683 698H741L739 760H680Z',red)
 text('ELEVEn',627,654,164,36,green,900)
 // ニチレイ
 o('M1013 580Q1066 576 1084 620L1108 685H1116L1153 560H1216L1150 758H1076L1040 660Q1028 632 1000 632Z','#ee3a34');o('M995 640L1040 757H955Z','#ee3a34');text('ニチレイ',953,768,197,46,'#d8262c',800)
 // FOOD & LIFE COMPANIES
 o('M1466 568C1410 566 1386 634 1418 690C1408 664 1410 646 1416 634L1462 654L1468 630L1432 610C1446 596 1464 592 1480 592Z','#2f8fd0');o('M1466 568C1520 566 1536 624 1510 680C1526 676 1538 664 1548 650C1536 700 1488 722 1446 706C1488 696 1514 626 1480 592Z','#5fbf4c')
 text('FOOD',1333,742,134,34,k,800);text('&',1477,750,22,24,k,800);text('LIFE',1512,743,100,34,k,800);text('COMPANIES',1383,792,178,20,'#a9aeb3',500)
 // カンテレ
 o('M205 1044A11 11 0 1 1 204 1044ZM205 1067A13 12 0 1 1 204 1067Z','#c8186e',{wide:7});o('M196 1099H214','#c8186e',{wide:4});o('M231 1091L272 1043','#c8186e',{wide:7});text('カンテレ',250,1056,153,36,'#93aca9',500)
 // TSUBASA ALLIANCE
 o('M596 1084Q616 1104 632 1086Q618 1050 644 1028Q634 1060 642 1090Q620 1112 596 1084Z','#2e9a58');o('M640 1052Q642 1034 656 1024Q646 1042 648 1062Z','#4a4a50');o('M612 1102Q640 1100 646 1070Q654 1042 684 1030Q662 1052 662 1074Q652 1106 612 1102Z','#2b4fa8');o('M660 1084Q664 1056 688 1048Q680 1078 660 1084Z','#cf2b31');o('M640 1100Q654 1098 666 1112Q650 1110 640 1100Z','#c96a62')
 text('TSUBASA',684,1076,113,20,'#6d7176',500);text('ALLIANCE',686,1099,72,9,'#6d7176',500)
 text('GALI',981,1066,140,32,'#2f3237',900);text('LEI',1124,1066,84,32,'#22459c',900)
 // 船の会社の印（会社名は読めないので空ける）
 o('M1398 1070A68 69 0 1 1 1534 1070A68 69 0 1 1 1398 1070Z','#e9ecee');o('M1398 1070A68 69 0 1 1 1534 1070A68 69 0 1 1 1398 1070Z','#a9b2b8',{wide:2});o('M1423 1070A44 47 0 1 1 1511 1070A44 47 0 1 1 1423 1070Z','#3f8fd2')
 o('M1426 1049Q1448 1038 1470 1050Q1492 1060 1510 1052L1524 1096Q1496 1102 1470 1092Q1450 1084 1436 1092Z','#f1f2f3');for(const y of [1054,1080])o(`M1428 ${y}Q1450 ${y-8} 1470 ${y+2}Q1494 ${y+12} 1514 ${y+4}`,'#dc3a3c',{wide:9})
 // 青い丸の印（会社名は頭が写真から切れているので空ける）
 o('M133 1366A31 31 0 1 1 195 1366A31 31 0 1 1 133 1366Z','#1c3f94');o('M165 1344A6 6 0 1 1 164.9 1344ZM156 1362Q176 1358 172 1374Q166 1386 172 1392Q154 1392 160 1376Q164 1368 156 1362Z','#e6eaee')
 // キタムラ、ぐるなび、大成建設、トヨタ、NKC、LIXIL
 o('M368 1360L408 1346V1376Z',red);o('M419 1343V1383',red,{wide:5});text('KITAMURA',331,1393,127,16,'#c4262b',700);text('HOLDINGS',360,1412,66,6,'#c4262b',500)
 text('ぐるなび',557,1357,66,20,'#1c1d20',900);o('M635 1357H656V1377H635Z','#d8262c');o('M656 1357H677V1377H656Z','#a98a52');o('M677 1357H698V1377H677Z','#23283c');o('M562 1385H694L684 1397H574Z','#1c1d20')
 for(const [x,a,b]of [[846,1354,1405],[861,1339,1400],[878,1356,1412]])o(`M${x} ${a}V${b}`,'#1f3a70',{wide:10});o('M806 1384Q858 1358 914 1384','#3aa58c',{wide:4});o('M819 1363A7 7 0 1 1 833 1363A7 7 0 1 1 819 1363Z','#e0543a');text('TAISEI',824,1420,80,13,'#4a4e55',500)
 text('TOYOTA',1043,1365,97,17,'#3b3e43',500)
 o('M1267 1343H1384V1387H1267Z','#d8262c');o('M1272 1380Q1304 1348 1322 1362Q1344 1382 1380 1350','#eceff1',{wide:7});text('NKC',1280,1399,88,23,k,700)
 text('LIXIL',1481,1374,148,36,'#e2512f',600)
}
