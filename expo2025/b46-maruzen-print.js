// 東ゲート店（MARUZEN JUNKUDO）の文字と絵。会期写真で読めた文言と、見えた図柄の形・色・位置だけを描く。
// 読めない細字は行の位置だけを残し、ドラゴンボールの4枚の作品は絵柄を作らず、金地と枠の位置だけにする。
import {text,sans,latin} from './daimaru-gate-print.js'
import {L,back} from './b46-maruzen-plan.js'
const TAU=2*Math.PI,serif='Didot,"Bodoni 72","Times New Roman","Liberation Serif",serif'
const red='#d7232b',blue='#0b52b4',sky='#1a6fc4',ink='#4a4442',yellow='#c4c91d',orange='#efa21c',teal='#11a08e',purple='#9b80c6',gray='#c9cdd0',white='#f5f6f7',amber='#f4b80f'
const fill=(c,w,h,q)=>{c.fillStyle=q;c.fillRect(0,0,w,h)}
const rect=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(x,y,w,h)}
const disc=(c,x,y,r,q,s=r,a=0)=>{c.fillStyle=q;c.beginPath();c.ellipse(x,y,r,s,a,0,TAU);c.fill()}
// p は [x,y] か [制御x,制御y,x,y] の並び。
const trace=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?q.length>2?c.quadraticCurveTo(...q):c.lineTo(...q):c.moveTo(...q));c.closePath()}
const shape=(c,p,q)=>{trace(c,p);c.fillStyle=q;c.fill()}
const line=(c,p,q,w)=>{c.beginPath();p.forEach((a,i)=>i?a.length>2?c.quadraticCurveTo(...a):c.lineTo(...a):c.moveTo(...a));c.strokeStyle=q;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
const bars=(c,x,y,w,n,step,h,q)=>{c.fillStyle=q;for(let i=0;i<n;i++)c.fillRect(x,y+i*step,w*(1-.21*((i*7)%4)/3),h)}
const rnd=i=>{const s=Math.sin(i*78.233+1.7)*43758.5453;return s-Math.floor(s)}

// ミャクミャクの頭。東客10 の正面写真で、赤い瘤13個、目5個、青い面の折れ点を画素でなぞった。
const lumps=[[884,194,36,37],[822,234,46,50],[778,277,41,28],[737,321,34,34],[745,392,46,46],[819,443,47,57],[896,425,40,39],[955,424,21,47,-.15],[990,360,50,51],[986,277,43,40],[931,239,33,35],[882,250,32,36],[935,380,18,27],[868,325,122,112]]
const eyes=[[884,186,20,21,879,188],[816,243,21,22,810,245],[728,381,17,18,721,383],[820,466,25,27,815,469],[1003,347,20,22,994,347]]
const star=[[765,303],[795,300,808,277],[832,279,852,262],[880,310,910,264],[928,275,944,270],[942,303,970,314],[948,330,945,357],[912,343,917,392],[886,375,857,413],[828,373,797,392],[795,352,764,344],[776,322,765,303]]
const mouth=[[837,316],[867,326,904,308],[907,345,888,360],[850,362,837,316]]
export function head(c,x,y,s,{shade=false,rx=1,ry=1}={}){
 c.save();c.translate(x,y);c.scale(s/172*rx,s/172*ry);c.translate(-871,-328)
 for(const [d,q]of shade?[[33,amber],[17,'#ee8a1d'],[0,red]]:[[0,red]])for(const [a,b,u,v,t=0]of lumps)disc(c,a-d,b,u,q,v,t)
 shape(c,star,blue);shape(c,mouth,white)
 for(const [a,b,u,v,m,n]of eyes){disc(c,a,b,u,white,v);disc(c,m,n,u*.47,blue,v*.47)}
 c.restore()
}
// 横へ波になって流れる体。会計側の壁と、収納台の3枚の板にある姿。
export function wave(c,x,y,s){
 const body=[[-.80,.45],[-.80,1.03],[1.97,1.03],[2.04,.72,2.07,.55],[2.08,.42,1.92,.40],[1.78,.40,1.67,.58],[1.55,.66,1.42,.63],[1.32,.60,1.25,.42],[1.18,.18,.98,.22],[.5,.2]]
 c.save();c.translate(x,y);c.scale(s,s)
 for(const [d,q]of [[-.19,amber],[-.1,'#ee8a1d'],[0,blue]])shape(c,body.map(p=>p.map((v,i)=>i%2?v:v+d)),q)
 disc(c,-.86,.56,.13,blue,.11);disc(c,1.08,.08,.14,blue,.10,-.2);disc(c,1.04,-.04,.035,blue,.05);c.restore()
 head(c,x,y,s,{shade:true})
}
// 両手に紙袋を提げて歩く姿。内覧02 の窓の絵と、正面の看板。
export function stroll(c,x,y,s,{shade=false,bags=true}={}){
 c.save();c.translate(x,y);c.scale(s,s)
 const part=(q,r,d)=>{
  disc(c,-.02+d,1.42,.50,q,.74,.12);disc(c,.10+d,1.98,.20,q,.36,-.1);disc(c,-.02+d,2.27,.36,q,.15);disc(c,-.50+d,1.78,.42,q,.19,-.1)
  line(c,[[-.30+d,1.02],[-.62+d,.80,-1.02+d,.90]],q,.15);line(c,[[.34+d,1.02],[.72+d,1.16,1.14+d,1.0]],q,.15)
  if(bags){shape(c,[[-1.39+d,.86],[-.66+d,1.20],[-1.02+d,1.80],[-1.88+d,1.36]],r);shape(c,[[.70+d,1.16],[1.50+d,1.22],[1.44+d,1.99],[.57+d,1.86]],r)}
 }
 if(shade){part(amber,amber,-.2);part('#ee8a1d','#ee8a1d',-.1)}
 part(sky,red,0);disc(c,-.52,1.46,.17,red,.2)
 if(bags){
  c.save();trace(c,[[-1.39,.86],[-.66,1.20],[-1.02,1.80],[-1.88,1.36]]);c.clip();disc(c,-1.56,1.5,.36,sky);c.restore()
  c.save();trace(c,[[.70,1.16],[1.50,1.22],[1.44,1.99],[.57,1.86]]);c.clip();disc(c,.66,1.92,.44,sky);c.restore()
  line(c,[[-1.2,.94],[-1.18,.66,-.84,1.10]],red,.05);line(c,[[.92,1.17],[1.06,.86,1.28,1.20]],red,.05)
 }
 c.restore();head(c,x,y,s,{shade,rx:1.12,ry:.94})
}
// 窓いっぱいに立つ姿。大日本印刷01 の側面。
function stand(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 for(const [d,q]of [[.24,amber],[.12,'#ee8a1d'],[0,sky]]){shape(c,[[-.62+d,.6],[.62+d,.6],[.78+d,1.6,.60+d,2.35],[.60+d,2.62,.30+d,2.62],[.06+d,2.62,.06+d,2.30],[0+d,2.1,-.08+d,2.30],[-.08+d,2.62,-.34+d,2.62],[-.62+d,2.62,-.62+d,2.35],[-.80+d,1.6,-.62+d,.6]],q);disc(c,-.86+d,1.0,.2,q,.13,.5);disc(c,.88+d,1.05,.2,q,.13,-.5)}
 c.restore();head(c,x,y,s,{shade:false})
}
// 丸い色地に白い線の小さな絵。窓、左の案内板、壁に同じ組が使われている。
const tone={sock:red,fan:yellow,towel:orange,bag:teal,pen:purple,shirt:yellow,cookie:red,ring:sky,cup:red}
export function icon(c,k,x,y,r,{color=tone[k],a=0}={}){
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(a)
 disc(c,0,0,1,color,.94);disc(c,-.62,-.52,.36,color);disc(c,.66,.46,.38,color)
 const w=white,p=(q)=>shape(c,q,w),l=(q,t=.09)=>line(c,q,color,t)
 if(k==='sock'){p([[-.12,-.62],[.30,-.56],[.22,.10],[.30,.36,-.02,.52],[-.40,.70,-.50,.44],[-.52,.24,-.22,.10]]);l([[-.10,-.42],[.28,-.36]])}
 else if(k==='fan'){p([[0,.46],[-.68,-.12],[0,-.86,.68,-.12]]);for(const e of [-.4,-.14,.14,.4])l([[0,.40],[e*1.2,-.38+Math.abs(e)*.3]],.05);p([[-.12,.36],[.12,.36],[.06,.62],[-.06,.62]])}
 else if(k==='towel'){for(let i=0;i<3;i++){p([[-.56,.28-i*.27],[-.10,.46-i*.27],[.58,.20-i*.27],[.14,.02-i*.27]]);l([[-.56,.33-i*.27],[-.10,.51-i*.27],[.58,.25-i*.27]],.06)}}
 else if(k==='bag'){line(c,[[-.24,-.22],[-.22,-.62,.02,-.58],[.26,-.56,.24,-.22]],w,.10);p([[-.60,-.18],[.56,-.24],[.60,.44],[-.52,.54]]);l([[-.58,.04],[.58,-.02]],.06);l([[-.02,-.04],[0,.16]],.10)}
 else if(k==='pen'){line(c,[[-.42,.54],[.34,-.56]],w,.20);l([[-.2,.24],[.16,-.28]],.05);line(c,[[-.52,.62],[-.44,.42]],w,.07)}
 else if(k==='shirt'){p([[-.28,-.50],[0,-.32,.28,-.50],[.66,-.20],[.46,.08],[.32,-.02],[.32,.56],[-.32,.56],[-.32,-.02],[-.46,.08],[-.66,-.20]])}
 else if(k==='cookie'){disc(c,0,0,.62,w,.52);for(const [a,b]of [[-.24,-.16],[.10,-.22],[.32,.04],[-.06,.10],[-.34,.12],[.16,.28]])disc(c,a,b,.07,color)}
 else if(k==='ring'){line(c,[[-.34,.42],[-.62,-.50,0,-.52],[.62,-.50,.34,.42]],w,.17)}
 else if(k==='cup'){disc(c,0,.04,.56,w,.42);line(c,[[-.5,-.04],[0,.2,.5,-.04]],color,.08);disc(c,0,-.30,.16,w)}
 c.restore()
}
// 目の付いた雫と、ただの丸。
const drop=(c,x,y,r,q=red)=>{disc(c,x,y,r,q);disc(c,x+r*.18,y+r*.12,r*.52,white);disc(c,x+r*.12,y+r*.16,r*.24,'#143f92')}
const ghost=(c,x,y,r)=>{disc(c,x,y,r,gray,r*.78,.3);disc(c,x+r*.2,y-r*.2,r*.24,white);disc(c,x+r*.2,y-r*.2,r*.11,'#143f92')}

export function prints(b){
 const C={},cell=b.cell
 C.white=cell(8,8,(c,w,h)=>fill(c,w,h,'#fff'))
 // 角の看板。正面は1行、側面は線を挟んで2行。
 C.sign=cell(1638,333,(c,w,h)=>{fill(c,w,h,'#f0f1f3');stroll(c,153,112,72);text(c,'EXPO2025',293,176,96,ink,{weight:700,font:latin,align:'left',width:406});text(c,'OFFICIAL',725,176,100,red,{weight:700,font:latin,align:'left',width:452});text(c,'STORE',1214,176,100,sky,{weight:700,font:latin,align:'left',width:347})},.86)
 C.signSide=cell(1066,333,(c,w,h)=>{fill(c,w,h,'#f0f1f3');stroll(c,151,110,64);text(c,'EXPO2025',309,122,84,ink,{weight:600,font:latin,align:'left',width:408});rect(c,309,184,702,4,'#9fc0dc');text(c,'OFFICIAL',309,250,92,red,{weight:700,font:latin,align:'left',width:421});text(c,'STORE',750,250,92,sky,{weight:700,font:latin,align:'left',width:259})},.86)
 // 入口の左の大きな案内板。
 C.board=cell(440,574,(c,w,h)=>{
  fill(c,w,h,'#f3f4f5');icon(c,'fan',62,64,36);disc(c,126,56,12,sky);icon(c,'ring',334,60,27);drop(c,408,44,22);disc(c,422,100,12,purple);disc(c,28,118,6,orange)
  text(c,'EXPO2025',224,128,45,ink,{weight:600,font:latin,width:228});rect(c,66,164,326,2,'#6a6462');text(c,'OFFICIAL',224,212,70,red,{weight:700,font:latin,width:312});text(c,'STORE',224,288,70,sky,{weight:700,font:latin,width:232})
  disc(c,72,298,8,sky);icon(c,'sock',404,330,25);ghost(c,70,358,25);disc(c,390,372,7,orange)
  for(const [d,q]of [[-20,'#ee8a1d'],[-10,'#e65a24'],[0,'#dc3326']]){rect(c,104+d,400,208,54,q);disc(c,104+d,427,27,q);shape(c,[[270+d,350],[286+d,336,314+d,350],[388+d,420],[396+d,428,388+d,436],[314+d,508],[286+d,520,270+d,504],[256+d,486,274+d,454],[274+d,400],[256+d,370,270+d,350]],q)}
  text(c,'入口',146,428,34,white,{weight:700});rect(c,190,408,2,38,'#f3c9c2');text(c,'Entrance',278,428,34,white,{weight:700,font:latin,width:146})
  disc(c,20,470,6,orange);icon(c,'bag',62,512,31);drop(c,172,512,16);disc(c,362,508,11,yellow);icon(c,'pen',408,512,31)
 })
 // 入口の上の欄間2枚。左右の枠で文字が分かれる。
 C.transom=cell(560,162,(c,w,h)=>{
  fill(c,w,h,'#eceeed');const m=280,l=(t,y,z,q,k,o)=>text(c,t,m-7,y,z,q,{weight:700,font:latin,align:'right',width:k,...o}),r=(t,y,z,q,k,o)=>text(c,t,m+7,y,z,q,{weight:700,font:latin,align:'left',width:k,...o})
  l('EXPO',28,40,ink,106);r('2025',28,40,ink,84);l('OFFICIAL',79,60,red,257);r('STORE',79,60,sky,189);l('MARUZEN',133,44,'#3a3486',208,{weight:900});r('JUNKUDO',134,45,'#2f625f',214,{weight:400,font:serif})
 })
 // 戸の左の白い縦の板。入口と出口に同じ物が立つ。
 C.tall=cell(262,640,(c,w,h)=>{fill(c,w,h,'#eceff0');stroll(c,143,108,60);text(c,'EXPO',49,282,32,red,{weight:600,font:latin,align:'left',width:88});text(c,'2025',140,282,32,sky,{weight:600,font:latin,align:'left',width:72});rect(c,41,300,179,1.5,'#8d8987');text(c,'OFFICIAL',130,327,37,red,{weight:600,font:latin,width:172});text(c,'STORE',130,365,37,sky,{weight:600,font:latin,width:128});rect(c,41,388,179,22,'#26272a');text(c,'東ゲート店 MARUZEN JUNKUDO',130.5,399,11.5,'#e8e9ea',{weight:600,width:163})})
 const glass=(a,z)=>cell(336,180,(c,w,h)=>{fill(c,w,h,'#eef0ef');text(c,'MARUZEN',w*.495,33,61,'#2e2c70',{weight:900,font:latin,width:290});rect(c,14,61,w-28,1.5,'#9fb0ab');text(c,'JUNKUDO',w*.505,93,57,'#2c5a5c',{weight:400,font:serif,width:305});rect(c,0,127,w,53,'#1d1e20');text(c,a+'/'+z,w*.51,154,32,'#f3f4f4',{weight:600,width:255})})
 C.goIn=glass('入口','Entrance');C.goOut=glass('出口','Exit')
 // 正面の右端の硝子。七つの挨拶と、紙袋を提げた姿。
 C.welcome=cell(300,600,c=>{
  const rows=[['おいでやす',30,sky],['いらっしゃいませ',29,red],['Welcome',44,sky],['Bienvenue',44,red],['欢迎',36,sky],['歡迎',36,red],['환영합니다',34,sky]];rows.forEach(([t,s,q],i)=>text(c,t,142,40+i*47,s,q,{weight:600,font:i===2||i===3?latin:sans,width:220}))
  disc(c,24,18,15,sky);disc(c,272,36,9,'#ef6a4c',16);disc(c,264,86,6,amber);disc(c,274,98,5,sky);disc(c,274,150,9,amber,28);disc(c,266,196,13,red);icon(c,'sock',14,244,17);disc(c,28,298,15,teal);disc(c,276,224,8,gray,15);disc(c,46,192,8,yellow);disc(c,284,414,10,yellow);disc(c,280,340,8,'#ef6a4c',18)
  stroll(c,152,398,62,{shade:true})
 })
 // 側面の角側3枚。読めたのは大きな「好きに出逢う」まで。
 C.meet=cell(680,588,c=>{
  text(c,'好き',222,96,92,red,{weight:900});text(c,'に',344,92,50,red,{weight:900});text(c,'出逢う',476,72,92,sky,{weight:900,width:236})
  disc(c,60,70,22,red);disc(c,588,76,18,yellow);disc(c,644,142,14,purple);icon(c,'towel',122,258,54);ghost(c,92,388,30);disc(c,60,186,10,sky);disc(c,30,488,9,yellow);icon(c,'pen',116,508,50);disc(c,120,434,11,red);icon(c,'ring',566,236,40);disc(c,646,276,14,sky);icon(c,'sock',614,362,38);icon(c,'shirt',620,494,52)
  c.save();stand(c,356,318,118);c.restore()
 })
 const pane=(bg,list)=>cell(680,588,(c,w,h)=>{if(bg)fill(c,w,h,bg);for(const [k,x,y,r,q]of list)k==='stand'?stand(c,x,y,r):k==='dot'?disc(c,x,y,r,q):k==='drop'?drop(c,x,y,r):k==='ghost'?ghost(c,x,y,r):icon(c,k,x,y,r)},.82)
 C.walk=[
  pane('',[['sock',94,118,56],['ghost',88,266,26],['dot',50,404,14,yellow],['pen',86,484,50],['dot',190,64,12,sky],['dot',206,330,20,red],['dot',196,470,22,sky],['stand',338,178,112],['drop',506,60,20],['towel',586,150,54],['dot',500,236,20,orange],['dot',600,302,18,sky],['dot',636,392,14,purple],['shirt',582,474,52],['dot',636,70,10,teal]]),
  pane('#eceeef',[['pen',94,112,54],['drop',58,244,22],['dot',180,50,14,purple],['dot',176,300,14,sky],['ring',92,474,46],['dot',150,404,13,red],['dot',40,372,9,sky],['stand',338,178,112],['cookie',592,112,50],['dot',508,210,13,sky],['dot',640,206,8,purple],['shirt',596,420,56],['dot',500,360,12,orange]]),
  pane('',[['shirt',98,100,52],['dot',60,226,16,orange],['dot',150,270,12,sky],['towel',94,466,54],['dot',62,372,14,'#ef6a4c'],['dot',172,372,18,sky],['stand',338,178,112],['bag',588,106,50],['dot',636,236,16,sky],['dot',518,260,20,orange],['sock',594,454,44],['dot',516,470,16,yellow],['dot',648,350,10,teal]])
 ]
 // 出口の左隣の白い1枚。東客02 の左端。
 C.single=cell(200,588,(c,w,h)=>{fill(c,w,h,'#eceeef');icon(c,'shirt',16,118,58);icon(c,'cookie',139,196,38);disc(c,182,60,16,red);icon(c,'pen',25,300,44);disc(c,157,280,8,sky);disc(c,171,312,7,orange);disc(c,77,300,9,teal);ghost(c,184,250,16);icon(c,'towel',159,398,38);disc(c,37,420,26,sky);icon(c,'sock',86,506,46);disc(c,164,470,9,purple)},.82)
 // 雲形の吊り札。縁は白、内側に色。両面に同じ物。
 const cloud=(q,rows,sub,wide=1)=>cell(300*wide,275,(c,w,h)=>{
  const ring=(k,q,dx=0,dy=0)=>{c.fillStyle=q;c.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU,x=w/2+dx+(w/2-44)*Math.cos(a)*1.02,y=h/2+dy+(h/2-40)*Math.sin(a);c.moveTo(x+k,y);c.arc(x,y,k,0,TAU)}c.fill();disc(c,w/2+dx,h/2+dy,w/2-30,q,h/2-28)}
  ring(41,'#f6f5f2');for(const [a,r]of [[2.6,yellow],[3.4,'#ef8b5a'],[.5,orange],[5.8,amber]]){line(c,[[w/2+(w/2-14)*Math.cos(a-.10),h/2+(h/2-10)*Math.sin(a-.10)],[w/2+(w/2-8)*Math.cos(a),h/2+(h/2-4)*Math.sin(a),w/2+(w/2-14)*Math.cos(a+.10),h/2+(h/2-10)*Math.sin(a+.10)]],r,5)}
  ring(30,q);for(const [x,y,r,z]of [[.13,.60,7,orange],[.86,.62,8,orange],[.78,.22,4,amber],[.30,.18,4,'#ef6a4c'],[.70,.84,5,amber]])disc(c,w*x,h*y,r,q===red2?z:z===amber?teal:purple)
  const n=rows.length;rows.forEach((t,i)=>text(c,t,w/2,h*(n>1?.33:.40)+i*46,n>1?46:52,'#fbfbfa',{weight:700,font:latin,width:w*.70}))
  sub.forEach((t,i)=>t===null?bars(c,w*.36,h*.70,w*.28,1,1,11,'rgba(250,250,248,.72)'):text(c,t,w/2,h*(n>1?.70:.66)+i*20,sub.length>1?15:20,'#fbfbfa',{weight:700,width:w*.62}))
 },.9)
 const red2='#c81e25',blue2='#1461b0'
 C.signs={stuffed:cloud(red2,['Stuffed','Toy'],['ぬいぐるみ'],1.12),original:cloud(red2,['Original','Item'],['オリジナルアイテム'],1.1),food:cloud(red2,['Food'],['食品・お菓子'],1.1),foodBlue:cloud(blue2,['Food'],['食品・お菓子']),collab:cloud(blue2,['Collaboration','Goods'],['コラボレーションモデル','アイテム'],1.12),variety:cloud(blue2,['Variety','Goods'],['雑貨・日用品']),kids:cloud(red2,['For Kids'],['キッズ用品'],1.1),stationery:cloud(red2,['Stationery'],[null]),plain:cloud(red2,[],[null])}
 // ぬいぐるみの塔の台。赤・青・灰の流れる形を東客03 の正面からなぞった。[色,点,点,...]
 C.flow=cell(1040,300,(c,w,h)=>{
  fill(c,w,h,'#f1f2f1');c.save();c.translate(-258*2.2,-618*2.2+8);c.scale(2.2,2.2)
  const blob=(q,list)=>{for(const p of list)p.length>4?line(c,[[p[0],p[1]],[p[2],p[3]]],q,p[4]):disc(c,p[0],p[1],p[2],q,p[3]??p[2])}
  blob(gray,[[304,640,16,14],[292,680,24,24],[272,694,12],[490,636,11],[530,686,28,18],[545,715,30,14],[670,634,16],[660,676,13],[700,700,16,22],[720,650,14],[560,670,14,18],[720,730,20]])
  blob(sky,[[278,672,13,23],[327,637,16],[345,655,24,18],[380,638,9],[352,672,26,12],[388,667,10],[378,700,13],[362,728,9],[330,742,24,6],[424,658,11],[403,672,6],[403,672,424,658,5],[417,690,18,13],[440,690,22,20],[470,694,30,22],[500,716,18,20],[508,634,14],[512,656,17,20],[498,672,14],[450,662,14],[552,658,12],[552,658,538,644,3],[552,658,549,679,3],[558,724,11],[586,640,11],[612,664,22,26],[598,690,16,18],[640,706,13],[612,708,640,706,14],[660,640,17],[620,648,652,642,12],[712,652,12],[712,652,706,622,4],[712,652,686,642,4],[712,652,702,670,4],[728,718,10,15],[474,744,14,10],[474,744,474,722,3],[405,732,12,6],[710,738,10],[566,742,8,6],[604,744,9,4]])
  blob(red,[[276,728,12],[318,656,18,20],[322,690,20],[345,690,30,20],[350,712,22,18],[356,735,16,14],[306,716,14],[390,690,4,7],[410,702,11,8],[416,626,3],[424,633,4],[416,626,424,633,2],[450,634,14],[450,634,470,658,8],[470,656,6],[448,680,12],[455,696,5],[476,678,11,14],[492,698,12],[476,678,492,698,16],[520,636,11],[496,646,8],[496,646,520,636,8],[516,712,8],[516,712,542,694,8],[542,694,10],[434,736,14,16],[434,736,434,716,3],[520,734,16,14],[600,720,18,10],[588,736,9,8],[620,718,9,7],[650,730,14,14],[626,740,18,5],[668,672,9],[700,672,9],[682,700,24,18],[682,682,14,16],[730,696,8,10]])
  for(const [x,y,r]of [[274,658,6],[284,724,5],[318,632,5],[376,642,6],[430,652,4],[438,644,5],[520,642,5],[542,658,4],[600,660,5],[656,648,8],[640,654,6],[714,646,4],[676,692,7],[692,668,4],[534,732,5],[620,718,4],[486,674,3],[324,694,10],[334,684,5]]){disc(c,x,y,r,white,r*1.05);if(r>3.5&&r<9)disc(c,x+.5,y+.6,r*.42,'#143f92')}
  c.restore()
 },.8)
 // 左の仕切り壁。扉から会計側まで。x は奥（-v）へ進む。
 C.wall=cell(1254,384,(c,w,h)=>{
  fill(c,w,h,'#f0f1f1');const k=120,X=v=>(-4.7-v)*k,Y=y=>h-y*k
  // 右上から下りる青い波と、灰色の影。
  shape(c,[[X(-10.62),Y(3.25)],[X(-11.1),Y(2.98),X(-11.52),Y(2.76)],[X(-12.1),Y(2.52),X(-12.2),Y(2.86)],[X(-12.3),Y(3.10),X(-12.56),Y(3.04)],[X(-13.13),Y(2.95),X(-13.54),Y(2.82)],[X(-13.75),Y(3.0),X(-14.17),Y(2.94)],[X(-14.7),Y(2.84),X(-15.05),Y(2.72)],[X(-15.12),Y(2.44),X(-14.78),Y(2.19)],[X(-14.3),Y(1.95),X(-14.34),Y(1.60)],[X(-14.5),Y(1.2),X(-15.2),Y(1.08)],[w,Y(1.05)],[w,0],[X(-10.62),0]],blue)
  shape(c,[[X(-13.58),Y(2.82)],[X(-13.83),Y(2.52),X(-14.25),Y(2.35)],[X(-14.8),Y(2.2),X(-15.05),Y(2.72)],[X(-14.5),Y(2.86),X(-14.17),Y(2.94)],[X(-13.8),Y(3.0),X(-13.58),Y(2.82)]],'#cdd3d8')
  // 両開きの扉。丸窓、灰色の当て板、扉の上まで重なる絵。
  rect(c,X(-7.16),Y(2.2),2.05*k,2.2*k,'#c9cccd');rect(c,X(-7.20),Y(2.16),1.97*k,2.16*k,'#eff0f0');rect(c,X(-8.185)-1,Y(2.16),2,2.16*k,'#9da1a3')
  icon(c,'towel',X(-7.9),Y(1.32),.32*k);disc(c,X(-7.55),Y(1.06),6,teal);ghost(c,X(-7.80),Y(.72),16);icon(c,'shirt',X(-8.52),Y(.70),.26*k);disc(c,X(-8.76),Y(.98),3,purple);disc(c,X(-8.92),Y(.50),9,sky)
  for(const v of [-7.72,-8.33]){c.fillStyle='#d4d7d8';c.beginPath();c.roundRect?.(X(v),Y(1.74),.37*k,.44*k,8);c.fill();c.fillStyle='#4b4f52';c.beginPath();c.roundRect?.(X(v)+3,Y(1.74)+3,.37*k-6,.44*k-6,6);c.fill()}
  for(const v of [-7.92,-8.20])rect(c,X(v),Y(1.13),.25*k,.15*k,'#a4a8aa')
  text(c,'おおきに',X(-8.34),Y(2.75),32,sky,{weight:800,width:128});text(c,'ありがとうございました',X(-7.70),Y(2.40),32,red,{weight:800,width:322})
  text(c,'Thank you',X(-8.36),Y(1.99),47,sky,{weight:700,font:latin,width:206})
  drop(c,X(-6.26),Y(2.9),13);disc(c,X(-4.82),Y(3.04),9,purple);icon(c,'bag',X(-9.50),Y(2.76),.27*k);drop(c,X(-9.97),Y(2.80),11)
  head(c,X(-5.42),Y(2.66),.58*k,{shade:true})
  wave(c,X(-10.52),Y(1.40),1.26*k)
  text(c,'Merci beaucoup',X(-13.16),Y(1.97),37,red,{weight:700,font:latin,width:316});text(c,'谢谢',X(-12.82),Y(1.75),30,sky,{weight:800});text(c,'謝謝',X(-13.02),Y(1.40),30,red,{weight:800});text(c,'감사합니다',X(-13.48),Y(1.04),29,sky,{weight:800,width:136})
  disc(c,X(-12.57),Y(2.51),9,sky);disc(c,X(-12.89),Y(2.66),19,teal);disc(c,X(-13.15),Y(2.53),5,red);drop(c,X(-14.10),Y(1.62),21)
  // 奥の白い戸。
  rect(c,X(-12.73),Y(2.2),1,2.2*k,'#b9bdbf');rect(c,X(-13.72),Y(2.2),1,2.2*k,'#b9bdbf');rect(c,X(-12.73),Y(2.2),.99*k,1,'#b9bdbf')
 })
 // 左の仕切り壁の売場側。棚の上に見える帯。
 C.wallShop=cell(1870,150,(c,w,h)=>{fill(c,w,h,'#f0f1f1');const at=[.05,.27,.49,.71,.93];at.forEach((x,i)=>head(c,w*x,h*.60,50,{shade:true}));['cookie','bag','pen','shirt','ring','sock','towel','cookie'].forEach((k,i)=>icon(c,k,w*(.105+.11*i+(i%2)*.035),h*(.32+.34*(i%2)),17));for(let i=0;i<34;i++)disc(c,w*rnd(i+3),h*(.1+.8*rnd(i+50)),3+4*rnd(i+90),[red,sky,yellow,orange,teal,purple][i%6])},.9)
 // 会計の奥の壁。u と y は東丸07 から。
 C.till=cell(1900,232,(c,w,h)=>{
  fill(c,w,h,'#f1f2f3');const k=100,X=u=>(u+20.4)*k,Y=y=>h-(y-.9)*k
  for(const [u,y,s]of [[-12.2,1.36,.56],[-8.32,1.36,.62],[-4.70,1.34,.62],[-16.2,1.36,.58]])wave(c,X(u),Y(y),s*k)
  for(const [t,u,y,r]of [['cookie',-11.43,1.67,.18],['bag',-10.94,1.36,.20],['ring',-10.0,1.42,.15],['cookie',-9.60,1.58,.19],['pen',-7.48,1.66,.17],['shirt',-7.08,1.42,.22],['cup',-6.60,1.62,.16],['fan',-5.76,1.59,.30],['ring',-3.59,1.53,.24],['towel',-7.09,1.22,.18],['sock',-14.7,1.62,.20],['bag',-13.7,1.40,.20],['pen',-17.8,1.58,.20],['shirt',-18.7,1.34,.22]])icon(c,t,X(u),Y(y),r*k)
  for(const [u,y,r,q]of [[-10.28,1.64,5,purple],[-10.91,1.70,8,sky],[-10.58,1.34,7,sky],[-7.79,1.76,6,sky],[-6.35,1.26,9,red],[-6.05,1.70,5,sky],[-5.91,1.12,8,red],[-3.51,1.29,7,yellow],[-3.98,1.64,4,purple],[-14.2,1.84,6,teal],[-15.0,1.30,6,orange],[-17.3,1.80,7,red],[-19.3,1.7,8,sky]])disc(c,X(u),Y(y),r,q)
  ghost(c,X(-3.77),Y(1.14),20)
  shape(c,[[X(-5.0),0],[X(-4.86),Y(3.05),X(-4.92),Y(2.86)],[X(-5.05),Y(2.6),X(-5.4),0]],sky);disc(c,X(-4.50),Y(2.74),17,'#d9dcde',12);text(c,'¥',X(-4.50),Y(2.74),19,'#7c8184',{weight:600,font:latin})
  text(c,'お会計',X(-4.18),Y(2.85),23,red,{weight:800,align:'left'});text(c,'Cashier',X(-4.18),Y(2.61),25,sky,{weight:700,font:latin,align:'left'});head(c,X(-2.86),Y(2.70),24)
  shape(c,[[w,0],[w,h],[X(-1.72),h],[X(-1.55),Y(1.9),X(-2.2),Y(1.6)],[X(-2.6),Y(1.9),X(-2.45),Y(2.5)],[X(-2.3),Y(3.0),X(-2.7),0]],blue)
 })
 C.store=cell(420,122,(c,w,h)=>{fill(c,w,h,'#f6f7f8');stroll(c,66,34,24);text(c,'EXPO2025',122,34,27,ink,{weight:600,font:latin,align:'left',width:118});text(c,'OFFICIAL',122,66,32,red,{weight:700,font:latin,align:'left',width:128});text(c,'STORE',256,66,32,sky,{weight:700,font:latin,align:'left',width:96});rect(c,34,88,320,12,blue)})
 // 正面左の壁、棚の上の3枚と奥の1枚。右ほど正面の戸に近い側ではなく、奥へ進む。
 const art=(left,right,low,list,wide=412)=>cell(wide,196,(c,w,h)=>{
  fill(c,w,h,'#f1f2f1');shape(c,[[0,0],[w*.12,0],[w*.21,h*.30,w*.10,h*.48],[w*.03,h*.62,w*.09,h],[0,h]],left);shape(c,[[w,0],[w*.94,0],[w*.96,h*.42,w*.86,h*.60],[w*.80,h*.86,w*.62,h],[w,h]],right);shape(c,[[w*.16,h],[w*.30,h*.84,w*.48,h*.93],[w*.66,h*.99,w*.80,h*.80],[w*.9,h]],low)
  for(const [k,x,y,r,q]of list)k==='dot'?disc(c,w*x,h*y,r,q):icon(c,k,w*x,h*y,r)
 },.9)
 C.art=[
  art(red,blue,blue,[['ring',.20,.66,28],['pen',.46,.52,46],['cup',.78,.58,25],['dot',.30,.24,10,red],['dot',.52,.16,12,sky],['dot',.34,.36,6,orange],['dot',.62,.70,6,yellow],['dot',.16,.44,5,teal],['dot',.70,.24,14,orange]]),
  art(red,orange,orange,[['fan',.26,.64,30],['cookie',.52,.38,32],['pen',.80,.42,24],['cup',.66,.74,20],['dot',.34,.14,7,orange],['dot',.38,.42,8,'#ef6a4c'],['dot',.42,.66,7,red],['dot',.62,.20,5,yellow],['dot',.88,.16,7,red]]),
  art(teal,sky,blue,[['cookie',.32,.34,24],['pen',.20,.76,24],['shirt',.55,.56,38],['sock',.76,.28,20],['dot',.44,.16,6,yellow],['dot',.40,.68,7,orange],['dot',.70,.60,6,red],['dot',.24,.20,5,sky],['dot',.80,.66,6,teal]]),
  art('#f1f2f1',red,blue,[['bag',.12,.36,16],['cookie',.30,.60,30],['ring',.13,.72,17],['pen',.48,.76,20],['sock',.60,.40,20],['dot',.24,.24,6,red],['dot',.44,.30,7,yellow],['dot',.40,.82,6,orange],['dot',.72,.66,8,teal],['dot',.80,.30,6,purple]],551)
 ]
 // 収納台の背の板。3枚とも同じ。
 C.thanks=cell(420,250,(c,w,h)=>{
  fill(c,w,h,'#eff1f1');wave(c,112,128,66);const rows=[['おおきに',176,30,20,sky],['ありがとうございました',194,62,20,red],['Thank you',214,92,25,sky],['Merci beaucoup',236,124,25,red],['谢谢',262,154,21,sky],['謝謝',274,182,21,red],['감사합니다',290,211,21,sky]]
  for(const [t,x,y,s,q]of rows)text(c,t,x,y,s,q,{weight:700,font:/^[A-Z]/.test(t)?latin:sans,align:'left',width:Math.min(178,w-x-8)})
  disc(c,166,24,7,sky);disc(c,150,42,4,teal);disc(c,30,42,5,purple);drop(c,52,20,6);disc(c,44,60,3,teal);ghost(c,230,166,9);disc(c,366,26,6,sky);disc(c,388,16,11,teal);disc(c,404,30,3,red);disc(c,322,236,5,sky);disc(c,384,216,6,orange);disc(c,404,234,9,yellow)
 })
 // 出口側から入ろうとする人へ向く赤い札。東客09 の文言。
 C.turn=cell(168,280,(c,w,h)=>{fill(c,w,h,'#9c1f28');disc(c,84,32,21,'#f2f0ee');rect(c,69,27,30,10,'#b3232c');text(c,'出口',84,74,38,'#f5f2f0',{weight:800,spread:4});text(c,'Exit',84,101,17,'#f5f2f0',{weight:600,font:latin});text(c,'출구',84,119,14,'#f5f2f0',{weight:600});text(c,'出口です。入口へ',84,150,17,'#f5f2f0',{weight:800,width:146});text(c,'お回りください',84,174,17,'#f5f2f0',{weight:800,width:126});text(c,"This is an exit.",84,200,12,'#f0dedb',{weight:600,font:latin});text(c,'Please turn to an entrance.',84,216,12,'#f0dedb',{weight:600,font:latin,width:146});bars(c,34,232,100,3,13,5,'#d9a6a6')})
 C.number=Array.from({length:15},(_,i)=>cell(96,76,(c,w,h)=>{fill(c,w,h,'#f1f2f3');shape(c,[[0,h],[0,h*.80],[w*.3,h*.62,w*.6,h*.80],[w*.8,h*.9,w,h*.72],[w,h]],blue);disc(c,20,30,9,red);disc(c,20,31,4,blue);text(c,String(i+1),58,34,42,red,{weight:800,font:latin,width:52})}))
 // 現金チャージ機の正面。読めた文字は「おつりは出ません」だけ。
 C.charge=cell(168,470,(c,w,h)=>{fill(c,w,h,'#eef0f1');c.scale(w/180,1);rect(c,30,18,120,84,'#5d6468');rect(c,36,24,108,72,'#a9b2b5');rect(c,14,122,152,150,'#1f63b4');text(c,'おつりは出ません',90,142,14,'#f4f5f6',{weight:700,width:112});rect(c,66,160,58,24,'#e7e9ea');rect(c,72,166,46,11,'#24272a');line(c,[[78,222],[95,204,112,222]],'#dfe8f2',4);rect(c,70,224,52,6,'#dfe8f2');bars(c,60,240,70,2,11,4,'#9fbfe2');shape(c,[[8,276],[90,262,172,276],[176,300,160,318],[90,332,20,318],[4,300,8,276]],'#f4f5f6');disc(c,90,296,34,'#2a2d30',13)})
 // 非常口の表示と、出口の外に吊る緑の札。
 C.escape=cell(96,96,(c,w,h)=>{fill(c,w,h,'#f3f7f4');rect(c,6,6,84,84,'#139a53');rect(c,46,20,32,58,'#f3f7f4');disc(c,45,27,7,'#f3f7f4');line(c,[[44,38],[38,54]],'#f3f7f4',9);line(c,[[42,40],[28,46]],'#f3f7f4',5);line(c,[[44,40],[60,46]],'#139a53',5);line(c,[[39,54],[52,62],[50,78]],'#139a53',6);line(c,[[38,54],[30,66],[18,70]],'#f3f7f4',6)})
 C.exit=cell(260,120,(c,w,h)=>{fill(c,w,h,'#12813f');text(c,'出口',86,42,46,'#f4f8f5',{weight:800,spread:4});text(c,'EXIT',86,88,32,'#f4f8f5',{weight:700,font:latin});rect(c,170,16,70,88,'#f4f8f5');line(c,[[184,60],[222,60]],'#12813f',10);line(c,[[208,42],[226,60],[208,78]],'#12813f',10)})
 // 木の壁の4枚の作品。金地、上下の色の帯、白黒の濃淡。絵柄は作らない。
 C.gold=cell(265,520,(c,w,h)=>{fill(c,w,h,'#c9a95a');for(let i=0;i<150;i++){const g=['#ece9e2','#d8d3c6','#6f6b64','#f3f1ec','#b9b3a4'][i%5];c.globalAlpha=.34;disc(c,w*rnd(i),h*(.12+.76*rnd(i+200)),12+24*rnd(i+400),g,10+20*rnd(i+500))}c.globalAlpha=1;for(let i=0;i<90;i++)disc(c,w*rnd(i+700),i%2?h*(.02+.07*rnd(i+800)):h*(.91+.07*rnd(i+800)),7,[red,sky,yellow,orange,teal][i%5],5)},.5)
 C.note=cell(150,70,(c,w,h)=>{fill(c,w,h,'#eff0ef');rect(c,8,8,40,8,sky);bars(c,8,24,132,4,10,3,'#8f9396')},.8)
 // 棚の値札の縁。白地に色の丸。
 C.rail=cell(512,20,(c,w,h)=>{fill(c,w,h,'#f1f2f3');for(let i=0;i<22;i++)disc(c,12+i*23.4,5+10*rnd(i),2.6+2.4*rnd(i+9),[red,sky,yellow,orange,red,purple][i%6]);for(let i=0;i<9;i++)rect(c,30+i*56,3,20,14,'#fbfbfa')})
 // 棚に並ぶ商品の列。写真で見える色と形のまとまりだけを描き、商品名は書かない。背景は抜く。
 const row=(n,draw)=>cell(480,96,(c,w,h)=>{for(let i=0;i<n;i++){c.save();c.translate(w*(i+.5)/n,h);draw(c,w/n,i);c.restore()}},.9)
 const toy=(c,s,a,z,k=1)=>{disc(c,0,-s*.30,s*.30,z,s*.32);disc(c,-s*.20,-s*.08,s*.13,z);disc(c,s*.20,-s*.08,s*.13,z);for(let i=0;i<7;i++){const t=i/7*TAU;disc(c,s*.30*Math.cos(t),-s*.74+s*.24*Math.sin(t),s*.17,a)}disc(c,0,-s*.72,s*.27,z,s*.21);disc(c,0,-s*.68,s*.12,white,s*.07);disc(c,-s*.12,-s*1.0,s*.09,white);disc(c,s*.30,-s*.84,s*.08,white)}
 C.row={
  toys:row(9,(c,s,i)=>toy(c,s*1.12+4*rnd(i),red,'#1f57b6')),
  pastel:row(7,(c,s,i)=>toy(c,s*1.02,['#e58a92','#5fc0b8','#8f72c0','#e7b7c2'][i%4],['#6cc7c0','#d9818b','#6cc7c0','#8bb6df'][i%4])),
  mascots:row(8,(c,s,i)=>toy(c,s*1.04,[red,'#d98b97','#4fa6c9','#7a4a2c','#e6d24b'][i%5],['#1f57b6','#5ec0c0','#e9e4da','#4fa6c9','#5a9a5d'][i%5])),
  charms:row(16,(c,s,i)=>{rect(c,-1,-94,2,20,'#b9bdbf');toy(c,s*1.5,i%5===3?'#e4c93b':i%7===2?'#d98b97':red,i%5===3?'#d8b52c':'#1f57b6')}),
  packs:row(13,(c,s,i)=>{rect(c,-s*.42,-88,s*.84,84,'#eceeee');rect(c,-s*.42,-88,s*.84,16,[red,sky,red,'#e7a9b3'][i%4]);disc(c,0,-40,s*.28,[red,'#d9a63a','#3f8fc4','#6d6f74'][i%4],22);disc(c,0,-34,s*.14,[sky,white,white,sky][i%4])}),
  tins:row(10,(c,s,i)=>{for(const y of [0,-46]){rect(c,-s*.44,y-42,s*.88,40,['#c4262c','#e6e4de','#2461b0','#d8b13a'][(i+(y?1:0))%4]);disc(c,0,y-22,s*.20,['#e8e6e0','#c4262c','#e8e6e0','#c4262c'][(i+(y?1:0))%4],11)}}),
  cloth:row(8,(c,s,i)=>{for(let k=0;k<5;k++)rect(c,-s*.46,-16-k*15,s*.92,13,['#eef0ef','#dfe2e2','#2b2d31','#e9e4d8','#b83238'][(i*2+k)%5])}),
  shirts:row(9,(c,s,i)=>{const q=['#eceeed','#23252a','#eceeed','#2a4f94','#e9e6df','#23252a'][i%6];shape(c,[[-s*.30,-92],[0,-82,s*.30,-92],[s*.5,-70],[s*.40,-56],[s*.32,-62],[s*.32,-4],[-s*.32,-4],[-s*.32,-62],[-s*.40,-56],[-s*.5,-70]],q);disc(c,0,-48,s*.16,q==='#eceeed'?'#8d9196':red,12)}),
  caps:row(7,(c,s,i)=>{const q=['#1f2126','#e9e8e4','#1f2126','#8f2a2f','#c9b38b'][i%5];for(const y of [0,-42]){disc(c,0,y-14,s*.34,q,18);shape(c,[[-s*.34,y-12],[-s*.52,y-4,-s*.1,y-4],[s*.34,y-8]],q);disc(c,0,y-18,s*.09,red,6)}}),
  snacks:row(9,(c,s,i)=>{const q=['#e8c81f','#e8c81f','#d9412f','#2f63ad','#e9e5dc','#d98a2a'][Math.floor(i/1.5)%6];for(let k=0;k<4;k++){rect(c,-s*.46,-22-k*23,s*.92,20,q);rect(c,-s*.30,-18-k*23,s*.44,9,'rgba(250,248,240,.75)');disc(c,s*.30,-12-k*23,5,red)}}),
  books:row(20,(c,s,i)=>{const t=70+16*rnd(i);rect(c,-s*.46,-t,s*.92,t-2,['#eceae4','#2c5ea8','#c23a33','#e2c14a','#e9e7e2','#4f9a8f','#f0eeea'][i%7]);rect(c,-s*.3,-t+12,s*.6,10,'rgba(40,40,45,.35)')}),
  balls:row(8,(c,s,i)=>{rect(c,-s*.45,-60,s*.90,56,'#e9eceb');disc(c,0,-32,s*.36,i%3?'#d5464a':'#e6e4e0',25);disc(c,0,-30,s*.18,i%3?'#eef0ef':'#2d5fae',13)}),
  flat:row(6,(c,s,i)=>{for(let k=0;k<4;k++)shape(c,[[-s*.48,-6-k*13],[s*.48,-6-k*13],[s*.45,-16-k*13],[-s*.45,-16-k*13]],['#eceae3','#dcd8cc','#e9e7e1'][k%3]);disc(c,0,-52,s*.24,[red,sky,'#5b5e62'][i%3],6)})
 }
 // 菓子箱の山。上面と、積み重ねた側面。
 const boxes=['#e7c71c','#d7632c','#e9e4d6','#2d3b2f','#1f8a78','#7a3f8a','#c4303a','#2a62ae']
 C.box=boxes.map((q,i)=>cell(110,80,(c,w,h)=>{fill(c,w,h,q);const l=i===2?'#c4303a':'#f3efe2';rect(c,6,6,w-12,h-12,q);rect(c,10,12,w*.42,14,l);bars(c,10,34,w*.36,3,9,4,l);disc(c,w*.74,h*.52,17,i%2?'#e8b33a':red,15);disc(c,w*.74,h*.54,8,i%2?'#f3efe2':blue)},.8))
 C.stack=boxes.map((q,i)=>cell(110,128,(c,w,h)=>{for(let k=0;k<8;k++){rect(c,0,k*16,w,15,q);rect(c,0,k*16+14.5,w,1.5,'rgba(20,20,20,.35)');rect(c,8,k*16+4,w*.34,7,i===2?'#c4303a':'rgba(250,246,232,.85)');disc(c,w*.8,k*16+7.5,4.5,i%2?'#e8b33a':red)}},.8))
 // カプセル玩具の機械の面。透明な上の箱と、下の取り出し口。
 C.capsule=cell(165,170,(c,w,h)=>{fill(c,w,h,'#c9282f');rect(c,8,8,w-16,84,'#e9edf0');for(let i=0;i<30;i++)disc(c,20+(i%8)*18,82-Math.floor(i/8)*15,8,['#7fc7cf','#e7929c','#d9d9dc','#4a7fc0'][i%4]);rect(c,8,98,w-16,60,'#f0f1f1');disc(c,56,126,17,'#d3d7d9');rect(c,42,123,28,6,'#8e9497');rect(c,102,108,40,26,'#2b5fae');rect(c,102,140,40,14,'#4a4e52')})
 return C
}
