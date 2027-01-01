import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import {windVertex,clothAir} from './pavilion-wind.js'
// P34 正面の左上投影を原点とし、右・高さ・奥行の順で組む。
// 会期写真・断面との対応は第162回と第209回 バーレーン館/調査を参照。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {attachDetail,releaseChildren} from './detail-assets.js'
import {bahrainLocal,bahrainRuns,bahrainTables,bahrainShop} from './bahrain-route.js'
const C=.74500527,S=.66705858,tau=2*Math.PI
const wood=0xd5ab7b,honey=0xb98450,pale=0xe2c8a4,oak=0x91623c,white=0xede6d9,iron=0x46413c,brass=0xc49757
// 蹴込み・柱の赤みの木、腰壁の合板、膜と笠木の生成り、天井の化粧板。
const cedar=0xc4875a,ply=0xd8b186,cream=0xefe6d5,ceiling=0xcdb9a9
const add=(a,b,t=1)=>a.map((x,i)=>x+t*b[i])
const diff=(a,b)=>add(a,b,-1)
const unit=a=>a.map(x=>x/Math.hypot(...a))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const shift=(a,b)=>add(a,diff(b,a),.5)
// 外へ傾いた窓側の壁面。高さと奥行から左右の位置を返す。
const wallAt=(side,h,d)=>6.31+side*(4.067+h*.151*Math.max(.05,1-d/30))
// 一枚の図版に収めた印刷物の位置。2階の地図、織物、のれん、案内、札、幕、真珠の掲示。
// 読めない解説は字群の濃淡のみ。航路や地名、展示番号を推作しない。
const trade=[0,0,660,307],rug=[0,311,510,470],curtain=[514,311,504,470],exit=[0,788,180,68],caption=[190,787,206,74],cafeMenu=[468,866,152,152],welcome=[643,786,172,235],cartTab=[837,788,117,210]
const banner=[[664,0,95,238],[763,0,95,238],[862,0,95,238]],photo=[[958,0,64,153],[958,154,64,153]],pearl=[0,1246,580,290],emblem=[554,358,424,346],cafeBoard=[640,1450,180,84],cafeTab=[892,1450,130,84]
// 香りの板の札。会期写真の接写で題まで読めた九枚と、題が読めない一枚。
const scents=[['ナツメヤシ、ナツメヤシ糖蜜、ヤシの木水','Dates, Date Molasses & Palm Water'],['貨幣','Money'],['陶器','Pottery'],['ラピスラズリ','Lapis Lazuli'],['アルミニウム','Aluminium'],[],['織物','Textile'],['剣','Swords'],['真珠','Pearls'],['石油','Oil']]
// 枠材・家具・展示を一括。見付けのテキストは別の描画呼び出しにせず同じアトラスに置く。
function make(){
 const P=[],U=[],V=[],I=[]
 function point(v,col,k,u=0,w=1536){
   P.push(v[0],v[1],v[2])
   V.push(col>>16,(col>>8)&255,col&255,k)
   U.push(u/1024,1-w/1536)
 }
 function quad(a,b,c,d,col,k=0,uv){
   const j=P.length/3
   let i=0
   for(const v of [a,b,c,d])point(v,col,k,uv?.[i++],uv?.[i++])
   I.push(j,j+1,j+2,j,j+2,j+3)
 }
 function prism(o,x,y,z,col,k){
   const a=add(o,x,-.5),b=add(o,x,.5)
   const ring=(p)=>[add(add(p,y,-.5),z,-.5),add(add(p,y,.5),z,-.5),add(add(p,y,.5),z,.5),add(add(p,y,-.5),z,.5)]
   const l=ring(a),r=ring(b)
   const j=P.length/3
   for(const v of l)point(v,col,k)
   for(const v of r)point(v,col,k)
   I.push(j,j+1,j+2,j,j+2,j+3,j+4,j+5,j+6,j+4,j+6,j+7)
   for(let i=0;i<4;i++){
     const a=j+i,b=j+(i+1)%4
     I.push(a,b,b+4,a,b+4,a+4)
   }
 }
 function box(x,y,z,w,h,l,col=wood,k=1){prism([x,y,z],[w,0,0],[0,h,0],[0,0,l],col,k)}
 function basis(a,b){
   const ax=unit(diff(b,a)),u=unit(cross(ax,Math.abs(ax[1])>.999?[0,0,1]:[0,1,0]))
   return [u,cross(ax,u)]
 }
 function beam(a,b,w,h,col=wood,k=1){
   const [u,v]=basis(a,b)
   prism(shift(a,b),diff(b,a),u.map(x=>x*w),v.map(x=>x*h),col,k)
 }
 function rod(a,b,r,col=wood,k=1,n=8,s=r,cap=true){
   const [u,v]=basis(a,b)
   // 法線はシェーダーの偏微分で求めるので、側面と小口の頂点を共有できる。
   const start=P.length/3
   if(cap){point(a,col,k);point(b,col,k)}
   const first=P.length/3
   for(let i=0;i<n;i++){
     const t=tau*i/n,vec=add(u.map(x=>x*Math.cos(t)),v,Math.sin(t))
     point(add(a,vec,r),col,k)
     point(add(b,vec,s),col,k)
     const j=first+2*i,h=first+2*((i+1)%n)
     I.push(j,h,h+1,j,h+1,j+1)
     if(cap)I.push(start,j,h,start+1,j+1,h+1)
   }
 }
 function sign(a,b,h,region,col=0xffffff,k=6){
   const [x,y,w,l]=region
   quad(a,b,add(b,[0,h,0]),add(a,[0,h,0]),col,k,[x,y+l,x+w,y+l,x+w,y,x,y])
 }
 // 窓側の傾いた壁に沿う印刷面。高さ y0〜y1、奥行 d0〜d1、壁からの浮き gap。
 function onWall(side,y0,y1,d0,d1,gap,region,col=0xffffff,k=6){
   const [l,r]=side<0?[d0,d1]:[d1,d0],p=(y,d)=>[wallAt(side,y,d)-side*gap,y,d],[x,y,w,h]=region
   quad(p(y0,l),p(y0,r),p(y1,r),p(y1,l),col,k,[x,y+h,x+w,y+h,x+w,y,x,y])
 }
 // 頂点を共有する格子。布・外板・外殻の曲面をひと続きで張る。
 function sheet(n,k,at,col,kind,uv){
   const j=P.length/3
   for(let a=0;a<=n;a++)for(let b=0;b<=k;b++){
     point(at(a,b),typeof col==='function'?col(a,b):col,kind,...(uv?uv(a,b):[]))
     if(a&&b){const q=j+a*(k+1)+b;I.push(q-k-2,q-1,q,q-k-2,q,q-k-1)}
   }
 }
 // 折れ線に沿って太さを保つ縄・管。断面の向きを前の区間から引き継ぎ、ねじれを出さない。
 function tube(line,r,n,col,kind=0){
   const j=P.length/3,z=line.length-1
   let u
   for(let i=0;i<=z;i++){
     const ax=unit(diff(line[Math.min(i+1,z)],line[Math.max(i-1,0)]))
     u=u?unit(add(u,ax,-(u[0]*ax[0]+u[1]*ax[1]+u[2]*ax[2]))):basis([0,0,0],ax)[0]
     const v=cross(ax,u),R=typeof r==='function'?r(i/z):r
     for(let a=0;a<n;a++){
       const t=tau*a/n,b=(a+1)%n
       point(add(add(line[i],u,R*Math.cos(t)),v,R*Math.sin(t)),typeof col==='function'?col(i,a):col,kind)
       if(i){const q=j+(i-1)*n;I.push(q+a,q+b,q+n+b,q+a,q+n+b,q+n+a)}
     }
   }
 }
 // 回転体。rings は [半径, 軸方向の位置] の並び。壺・鼓胴・錘・外殻に使う。
 function lathe(o,axis,rings,n,col,kind=0){
   const [u,v]=basis([0,0,0],axis),ax=unit(axis),j=P.length/3
   rings.forEach(([r,h],i)=>{
     for(let a=0;a<n;a++){
       const t=tau*a/n,b=(a+1)%n
       point(add(add(add(o,ax,h),u,r*Math.cos(t)),v,r*Math.sin(t)),typeof col==='function'?col(i,a):col,kind)
       if(i){const q=j+(i-1)*n;I.push(q+a,q+b,q+n+b,q+a,q+n+b,q+n+a)}
     }
   })
 }
 // 中心からの向きを図版座標に持たせた円板。鼓面・編み盆の模様を半径と角度で描く。
 function disc(o,u,v,r,n,col,kind){
   const j=P.length/3
   point(o,col,kind,512,768)
   for(let a=0;a<n;a++){
     const c=Math.cos(tau*a/n),s=Math.sin(tau*a/n)
     point(add(add(o,u,r*c),v,r*s),col,kind,512+512*c,768-768*s)
     I.push(j,j+1+a,j+1+(a+1)%n)
   }
 }
 function mesh(mat,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('finish',new T.Uint8BufferAttribute(V,4))
   g.setIndex(I);g.computeBoundingSphere()
   const m=new T.Mesh(g,mat)
   m.name='P34 '+name
   m.matrix.set(C,0,-S,110.2301178,0,1,0,0,-S,0,-C,178.87380981,0,0,0,1)
   m.matrixAutoUpdate=false
   return m
 }
 function letter(tri){
   const i=P.length/3
   for(const v of tri)point(v,0xffffff,13)
   I.push(i,i+1,i+2)
 }
 function strip(pairs,col,k){
   for(let i=0;i<pairs.length;i++){
     const j=P.length/3
     for(const p of pairs[i])point(p,col,k)
     if(i)I.push(j-2,j-1,j+1,j-2,j+1,j)
   }
 }
 // 連続する金属の環と縄。継ぎ目で端面を作らず断面を共用。
 function hoop(center,r,height,start,end,n,col,k,axis=1){
   const first=P.length/3
   for(let i=0;i<=n;i++){
     const a=start+(end-start)*i/n
     for(let j=0;j<4;j++){
       const b=tau*(j+.5)/4,h=height*Math.sin(b),w=r+height*Math.cos(b)
       point(add(center,axis===1?[w*Math.cos(a),h,w*Math.sin(a)]:[h,w*Math.sin(a),w*Math.cos(a)]),col,k)
       if(!i)continue
       const v=first+i*4+j,z=first+i*4+(j+1)%4
       I.push(v-4,z-4,z,v-4,z,v)
     }
   }
 }
 return {quad,box,beam,rod,sign,onWall,sheet,tube,lathe,disc,mesh,letter,strip,hoop}
}
function printing(){
 const board=document.createElement('canvas')
 board.width=1024;board.height=1536
 const c=pen(board.getContext('2d'),inkLetters)
 let seed=417
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
 const ink='#373131',ivory='#f5f2eb'
 function text(t,x,y,w,size,colour=ink){
   c.font='bold '+size+'px "Times New Roman",serif';c.fillStyle=colour;c.textAlign='center';c.fillText(t,x,y,w)
 }
 function left(t,x,y,w,size,colour=ink,weight='bold '){
   c.font=weight+size+'px "Times New Roman",serif';c.fillStyle=colour;c.textAlign='left';c.fillText(t,x,y,w)
 }
 function rows(x,y,n,w){
   for(let i=0;i<n;i++)for(let j=0;j<w-(i===n-1?w*.37:2);j+=3){r();r()}/* 読めない行。文字に見せかけないため描かない（未確認） */
 }
 function path(v,colour,line=0){
   c.beginPath()
   for(const p of v)c.lineTo(...p)
   if(line){c.lineWidth=line;c.strokeStyle=colour;c.stroke()}
   else {c.fillStyle=colour;c.fill()}
 }
 rect(...trade,'#f2f1ed')
 // 「海をつなぐ」。実際の左欄の海岸、網かけ、航路の線。読めない凡例の文言は補わない。
 rect(18,32,238,251,'#efede8')
 const shore='#d4bfb4'
 path([[18,32],[256,32],[256,145],[244,156],[234,146],[218,136],[212,118],[207,134],[208,145],[202,148],[189,146],[191,137],[185,135],[174,139],[163,137],[155,141],[145,131],[139,123],[134,132],[128,121],[122,121],[117,109],[106,111],[96,101],[89,90],[87,85],[79,84],[75,75],[65,81],[76,96],[78,105],[93,111],[98,122],[110,122],[112,133],[118,134],[120,143],[124,145],[130,136],[134,142],[128,152],[138,169],[143,175],[132,187],[118,194],[112,202],[101,201],[91,206],[84,216],[64,217],[60,199],[48,186],[39,166],[32,157],[26,132],[18,124]],shore)
 path([[18,144],[28,171],[46,194],[54,217],[65,228],[92,224],[113,216],[109,224],[89,243],[67,254],[58,274],[51,283],[18,283]],shore)
 path([[256,170],[249,163],[245,169],[237,168],[239,186],[233,195],[226,184],[220,165],[205,154],[198,156],[181,188],[176,194],[169,194],[175,214],[176,233],[189,256],[198,244],[204,248],[205,225],[214,219],[215,205],[224,203],[223,215],[229,220],[238,217],[255,228]],shore)
 for(let i=0;i<230;i++)rect(18+i,32,1,249,'rgba(250,251,249,'+(.32*r())+')')
 for(const route of [[[74,83],[86,100],[104,108],[121,119],[124,130],[144,141],[175,151],[204,151]],[[91,106],[101,121],[122,124],[130,134],[149,140],[183,148],[206,151],[225,182]],[[61,217],[91,212],[120,193],[151,167],[183,158]],[[131,138],[143,155],[145,176],[128,189]]]){
   path(route,'#ae8a78',.72)
   for(const [x,y] of route)rect(x-1,y-1,2,2,'#745343')
 }
 rows(73,273,1,79)
 for(const [x,y] of [[461,10],[493,108]])for(let i=0;i<3;i++)path([[x-7+i*3,y],[x+15+i*3,y+24]],'#6b8082',.9)
 text('تلاقي البحار',441,47,193,29);text('Connecting Seas',443,78,212,29);text('海をつなぐ',442,102,147,21)
 for(const x of [269,510]){rows(x,134,14,122);rows(x,191,12,122);rows(x,245,9,122)}
 rows(510,107,2,53)
 rect(397,134,103,81,'#ceb79f')
 for(let i=0;i<69;i++)rect(397+r()*101,133+r()*81,1,4+r()*3,'#e0cfbe')
 path([[401,212],[401,174],[420,164],[428,186],[432,214]],'#6e5549')
 path([[435,190],[480,186],[491,181],[479,202],[447,204]],'#422d21')
 for(const x of [449,458,463,478])rect(x,141+r()*20,2,38,'#695041')
 for(const y of [240,266])for(const x of [430,463]){
   c.strokeStyle='#a99785';c.lineWidth=1;c.beginPath();c.arc(x,y,11,0,tau);c.stroke()
   for(let i=0;i<28;i++)rect(x+r()*13-7,y+r()*13-6,1,2,'#b9a999')
 }
 rows(398,219,2,102)
 // 玄関右の三枚の幕。中央の題字と四隅の線は読める。両脇の一覧は字群だけを置く。
 for(const [i,[x]] of banner.entries()){
   rect(x,0,95,238,i===1?'#eceff0':'#a5c8d4')
   for(let j=0;j<95;j+=2)rect(x+j,0,1.2,238,'rgba(255,255,255,'+r()*.17+')')
   if(i===1){
     for(const [a,b] of [[36,92],[52,99],[42,121]])for(let j=0;j<3;j++)path([[x+a+j*2,b],[x+a+17+j*2,b+(a<50?27:-29)]],'#7d8587',.6)
     text('تلاقي البحار',x+47,108,48,10);text('Connecting Seas',x+47,117,50,8);text('海をつなぐ',x+47,127,40,8.5)
     for(const [a,b] of [[14,34],[81,34],[14,205],[81,205]])for(let j=0;j<3;j++)path([[a<50?x+a+j*2:x+a-j*2,b+(b<99?12:-12)],[a<50?x+a+4+j*2:x+a-4-j*2,b+(b<99?5:-5)],[a<50?x+a+12:x+a-12,b+(b<99?j*2:-j*2)]],'#5a6062',.6)
     rows(x+32,33,1,32);rows(x+28,204,1,40);continue
   }
   rows(x+9,16,3,30)
   for(let j=0;j<11;j++){rows(x+24,44+j*12.6,2,14+r()*10);if(j<9)rows(x+56,44+j*12.6,2,16+r()*10)}
   rect(x+7,186,81,.6,'#5d7077');rect(x+7,222,81,.6,'#5d7077')
   for(const a of [8,29,52,73])rows(x+a,206,3,14)
 }
 // 3階右の写真の幕。写っている人物や街並みは写さず、紙面の割付けと濃淡だけにする。
 for(const [i,[x,y]] of photo.entries()){
   rect(x,y,64,153,'#ebe3d4')
   for(const [a,b,h] of i?[[y+12,46,45],[y+66,46,43]]:[[y+13,48,58]]){
     for(let j=0;j<h;j++){const v=Math.round((i?86:62)+58*Math.abs(Math.sin(j*.11+i))+r()*16);rect(x+(64-b)/2,a+j,b,1.1,'rgb('+(v+(i?6:26))+','+v+','+(v-(i?2:18))+')')}
   }
   rows(x+9,y+(i?116:80),3,30);rows(x+9,y+(i?131:96),i?4:7,38)
 }
 // 3階奥の「真珠の遺産」。湾の形、国名、採取床の赤い点は会期写真から起こした。
 // 日本語の本文と凡例は判読できないため字群にとどめる。
 c.save();c.translate(269,1246);c.scale(.502,.48)
 c.beginPath();c.rect(-536,0,1156,604);c.clip()
 rect(-536,0,1156,604,'#e2d6c2')
 path([[-536,250],[-300,240],[-120,262],[-20,262],[5,290],[25,300],[40,330],[60,360],[80,395],[105,425],[120,460],[135,478],[150,468],[165,470],[180,495],[195,500],[205,512],[230,520],[215,540],[212,572],[240,575],[270,560],[310,550],[330,530],[345,500],[380,490],[395,470],[400,445],[415,455],[425,480],[440,510],[470,535],[500,560],[530,590],[536,604],[-536,604]],'#cfb8a3')
 path([[-24,258],[5,254],[20,262],[45,250],[55,232],[75,235],[82,255],[95,262],[125,270],[150,290],[175,305],[180,340],[205,372],[235,405],[270,425],[310,440],[345,440],[385,420],[405,405],[425,402],[440,430],[445,455],[470,470],[540,468],[622,462],[622,604],[536,604],[530,590],[500,560],[470,535],[440,510],[425,480],[415,455],[400,445],[395,470],[380,490],[345,500],[330,530],[310,550],[270,560],[240,575],[212,572],[215,540],[230,520],[205,512],[202,488],[190,470],[180,488],[176,512],[165,500],[168,478],[165,470],[150,468],[135,478],[120,460],[105,425],[80,395],[60,360],[40,330],[25,300],[5,290]],'#f6f2e8')
 for(const [x,y,w,h,n] of [[84,378,26,40,26],[158,436,34,16,46],[204,448,26,16,18],[262,500,52,30,96],[330,486,44,24,30],[384,462,18,20,9],[62,338,12,26,8],[312,440,16,8,4]])for(let i=0;i<n;i++){
   const a=r()*tau,b=Math.sqrt(r()),s=1.6+r()*3.4
   c.fillStyle='#d95b3e';c.beginPath();c.ellipse(x+w*b*Math.cos(a),y+h*b*Math.sin(a)+(x>200&&x<300?b*8*Math.cos(a):0),s,s*(.5+r()*.6),a,0,tau);c.fill()
 }
 c.strokeStyle='#d95b3e';c.lineWidth=2;for(const [x,y] of [[140,305],[313,438],[551,425]]){c.beginPath();c.arc(x,y,4,0,tau);c.stroke()}
 rect(548,400,5,8,'#d95b3e')
 for(const [t,x,y,s] of [['IRAQ',-52,276,12],['KUWAIT',24,311,13],['IRAN',320,396,12],['SAUDI ARABIA',46,474,13],['BAHRAIN',158,489,14],['QATAR',186,528,12],['UNITED ARAB',362,530,11],['EMIRATES',362,542,11],['OMAN',400,561,11]])text(t,x,y,130,s,t==='BAHRAIN'?'#33291f':'#7a6c60')
 left('真珠の遺産',280,68,90,18);left('Pearling Legacies',280,90,120,18);left('إرث اللؤلؤ',280,109,70,17)
 for(const [y,n,w] of [[148,2,282],[172,6,288],[248,2,270],[274,7,282]])for(let i=0;i<n;i++)for(let j=0;j<(i===n-1?w*.6:w);j+=3){r();r()/* 読めない行。文字に見せかけないため描かない（未確認） */}
 for(const [y,w] of [[366,46],[384,92]])for(let j=0;j<w;j+=3)r()/* 読めない行。文字に見せかけないため描かない（未確認） */
 for(const [y,w] of [[401,18],[409,30],[421,46],[430,76]])for(let j=0;j<w;j+=3)r()/* 読めない行。文字に見せかけないため描かない（未確認） */
 for(let j=0;j<4;j++){c.strokeStyle='#6d6257';c.lineWidth=1.3;c.beginPath();c.moveTo(556+j*4,69);c.quadraticCurveTo(586,70+j*2,590-j*3,108-j*7);c.stroke()}
 c.restore()
 // 2階左の壁の「海をつなぐ」の幕。縦長の紙面を横に寝かせて収める。本文は字群。
 c.save();c.translate(0,1020);c.rotate(-Math.PI/2)
 rect(0,0,154,460,'#f0ece4')
 left('海をつなぐ',14,34,70,13);left('Connecting Seas',14,50,92,13);left('تلاقي البحار',14,65,64,13)
 rows(14,92,2,52);rows(14,118,14,60);rows(82,118,12,58);rows(14,200,17,60);rows(82,200,15,58);rows(14,300,9,60);rows(82,300,8,58);rows(14,440,2,80)
 c.restore() // 2階右廊の織物。淡青の両端と中央の濃紺、魚と珊瑚の糸。
 rect(...rug,'#2e2343')
 for(const x of [0,428])rect(x,311,84,470,'#a5b4b1')
 for(let i=0;i<510;i++)rect(i,311,.74,470,'rgba(213,194,227,'+r()*.22+')')
 for(let j=0;j<6;j++)rect(j*85,311,2,470,'#4b4759')
 const yarn='#f1d8a2'
 for(let i=0;i<12000;i++){
   const x=72+r()*374,y=330+r()*209,a=(x-257)/153,b=(y-521)/135,q=a*a+b*b
   if(q<1&&(q>.803&&b<.04||b<.05&&b>-.212+.077*Math.sin(x/28)||Math.abs(a-.14)<.13&&b>-.545&&b<-.12&&Math.sin(x/6+y/11)>.1))
     rect(x,y,1.27,3+r()*6,yarn)
 }
 const fish=(x,y,len,h)=>{
   const p=(t,s)=>[x+len*t,y+Math.sin(t*4)*.15*h+s*h*Math.sin(t*3.142)]
   for(const s of [-1,1]){
     path(Array.from({length:17},(_,j)=>p(j/16,s)),yarn,1.74)
     for(let j=0;j<len;j++){const [a,b]=p(j/len,s);rect(a,b+r()*3-1.5,1.1,3,yarn)}
     path([[x+len*.85,y+s*h*.45],[x+len*1.22,y+s*h*.81],[x+len*1.19,y]],yarn,2)
   }
   rect(x+len*.2,y-1,3,3,yarn)
 }
 for(const [x,y]of [[146,544],[212,567],[279,552]])fish(x,y,41,11)
 for(let i=0;i<21;i++){const x=13+r()*454,y=336+r()*290;if(y<381||x<97||x>372||y>579)fish(x,y,9+r()*14,3+r()*3)}
 for(let i=0;i<4500;i++){const x=r()*506;rect(x,696+12*Math.sin(x/43)+8*r()+(i%2)*38,1,4+r()*8,yarn)}
 for(let i=0;i<28;i++){
   let x=5+r()*494,y=726
   for(let j=0;j<10;j++){
     const u=x+r()*13-6,v=y-r()*17
     path([[x,y],[u,v],[u+10*r(),v-10]],yarn,1.6)
     for(let k=0;k<13;k++)rect(u+r()*8-3,v+r()*10-4,1,3,yarn)
     x=u;y=v
   }
 }
 // 来場記の接写で読める見出しのみ。各組の壁面内での並びは推定。
 // 上下二枚で一組。読み取れない一枚は題を空ける。
 for(const [i,[jp,en]] of scents.entries()){
   const x=640+i%3*128,y=1024+Math.floor(i/3)*106
   rect(x,y,127,105,'#c5c7c5')
   for(let j=0;j<53;j++)rect(x,y+2*j,127,.9,'rgba(255,255,255,'+r()*.16+')')
   if(jp){left(jp,x+13,y+19,102,6.6);left(en,x+13,y+27,102,7)}else rows(x+13,y+15,3,30)
   rows(x+13,y+36,4,92);rows(x+13,y+55,5,96);rows(x+13,y+76,i%3?2:4,88)
 }
 // 真珠のケースの札二枚。題の読めない採取道具は字群だけにする。
 for(const [y,t] of [[1342,1],[1395,0]]){
   rect(768,y,187,52,'#c2c3bd')
   if(t){left('商人タワッシュの道具',774,1352,60,5.6);left("The Merchant Tawwash's Equipment",774,1359,96,6)}else rows(774,1398,3,52)
   rows(774,y+20,3,150);rows(774,y+34,3,164)
 }
 // カフェの奥の壁の板と、入口の袖札。
 // のれんの脇の献立札。7月と会期の写真二枚で題と組みが読める。コードは三つの隅と濃淡だけで、読み取れない。
 rect(...cafeMenu,'#c0d3e2')
 text('قائمة المقهى',544,887,50,13,'#2a3240')
 for(let i=0;i<29;i++)for(let j=0;j<29;j++)if(!(i<8&&j<8||i>20&&j<8||i<8&&j>20)&&r()<.47)rect(515+i*2,909+j*2,2,2,'#2a3240')
 for(const [x,y] of [[515,909],[559,909],[515,953]]){rect(x,y,14,14,'#2a3240');rect(x+2,y+2,10,10,'#c0d3e2');rect(x+4,y+4,6,6,'#2a3240')}
 text('カフェメニュー',544,993,62,10.5,'#2a3240');text('CAFÉ MENU',544,1005,58,11,'#2a3240')
 for(const [x,y,s,t] of [[480,879,1,1],[608,879,-1,1],[480,1005,1,-1],[608,1005,-1,-1]])for(let j=0;j<4;j++){
   c.strokeStyle='#2a3240';c.lineWidth=.9;c.beginPath();c.moveTo(x+s*18,y+t*j*1.2);c.lineTo(x+s*(11+j*.6),y+t*j*1.4)
   c.quadraticCurveTo(x+s*(3+j*2.2),y+t*(2+j*2),x+s*j*2,y+t*(13-j*1.5));c.stroke()
 }
 rect(640,1450,180,84,'#a5a7a2');rect(892,1450,130,84,'#98a1a4')
 left('مقهى جناح البحرين',653,1482,104,12);left('バーレーンパビリオンカフェ',653,1501,154,12);left('BAHRAIN PAVILION CAFÉ',653,1519,154,12)
 left('カフェ',934,1490,58,21);left('CAFÉ',934,1513,60,22)
 rect(...curtain,'#121b3a')
 for(let i=0;i<494;i++)rect(518+i,313,.58,466,'rgba(110,137,192,'+r()*.17+')')
 // 国名の印。上半分は下半分と同じ文字を上下に返して組む。屋台の腰板にも同じ印を刷る。
 text('KINGDOM',766,384,190,38,ivory)
 const country=()=>{text('مملكة',762,575,212,72,ivory);text('البحرين',766,628,258,64,ivory)}
 country();c.save();c.translate(766,532);c.rotate(Math.PI);c.translate(-766,-532);c.beginPath();c.rect(560,548,420,100);c.clip();country();c.restore()
 text('OF',766,541,40,22,ivory)
 for(const s of [-1,1])path([[766+s*30,s<0?540:526],[766+s*98,s<0?556:510]],ivory,2.6)
 text('BAHRAIN',766,696,184,38,ivory)
 for(const s of [-1,1])for(const [y,d] of [[371,1],[683,-1]]){
   // KINGDOM / BAHRAIN の両脇から伸びる線が角を回り、三本の細い弧を添える。
   c.strokeStyle=ivory;c.lineWidth=2.6;c.beginPath();c.moveTo(766+s*106,y);c.lineTo(766+s*150,y)
   c.quadraticCurveTo(766+s*196,y+d*6,766+s*203,y+d*62);c.stroke()
   for(let j=1;j<4;j++){c.lineWidth=2;c.beginPath();c.moveTo(766+s*(160+j*9),y-d*2);c.quadraticCurveTo(766+s*(200+j*2),y+d*(6-j),766+s*207,y+d*(44-j*11));c.stroke()}
 }
 for(const x of [563,969]){   c.strokeStyle=ivory;c.lineWidth=3;c.beginPath();c.roundRect(x-19,450,38,162,19);c.stroke()
   Array.from('バーレーン王国').forEach((a,i)=>text(a,x,476+i*20,23,17,ivory))
 }
 text('Café',650,760,120,42,ivory);text('カフェ',884,758,118,34,ivory)
 rect(...exit,'#008467');rect(104,793,50,58,ivory)
 path([[15,821],[46,796],[46,813],[88,813],[88,827],[46,827],[46,845]],ivory)
 path([[115,838],[126,818],[140,840],[126,832]],'#018365',5)
 rect(...caption,'#ccc3b4');rows(201,800,5,184);rows(201,826,6,165)
 rect(410,786,80,74,'#eeeae2')
 // メニューのコードは写真で読み取れた3つの隅と印刷の濃淡に限定。リンク化しない。
 for(const [x,y] of [[426,797],[451,797],[426,822]]){
   rect(x,y,9,9,ink);rect(x+2,y+2,5,5,ivory);rect(x+3,y+3,3,3,ink)
 }
 rows(437,801,7,12);rows(450,811,6,13);rows(426,809,3,10)
 rect(...welcome,'#94b8b5')
 text('バーレーンパビリオン喫',729,827,156,13,ivory)
 text('茶店へようこそ',729,846,125,13,ivory)
 text('WELCOME TO BAHRAIN',729,874,166,14,ivory)
 text('PAVILION CAFÉ',729,891,115,14,ivory)
 for(let i=0;i<25;i++)rect(679+i*4,904+r()*4,3,r()*5+1,'#e9e9d8')
 rect(694,936,70,65,ivory)
 for(const [x,y] of [[698,940],[744,940],[698,981]]){
   rect(x,y,16,16,ink);rect(x+3,y+3,10,10,ivory);rect(x+6,y+6,4,4,ink)
 }
 rows(716,941,15,25);rows(699,960,5,16);rows(742,959,11,20)
 // 屋台の小札の行。 // 「天然真珠」の札を回転して右端に収める。未読の本文は字群として扱う。
 c.save();c.translate(1020,790);c.rotate(Math.PI/2)
 rect(0,0,227,61,'#bbb7a8')
 text('天然真珠',18,10,27,7)
 text('Natural Pearls',32,18,54,8)
 rows(6,23,3,190);rows(6,36,3,202)
 rows(11,49,2,62);rows(110,49,2,74)
 c.restore()
 rect(...cartTab,'#a1d4e8')
 for(const [x,y,n,w] of [[874,803,2,65],[893,820,2,29],[866,839,3,82],[877,861,1,62],[865,880,4,84],[874,911,3,67],[864,935,2,87]]){
   rows(x,y,n,w)
 }
 // 膜の両面に落ちる椰子の葉影の一場面。会期4K（2025年4月24日公開）の54.988秒を参照。
 // 羽状の葉を軸から左右に細長く伸ばし、輪郭を立てたまま膜の継ぎ目をまたぐ一枚の像にする。
 c.save();c.beginPath();c.rect(0,1024,640,220);c.clip()
 rect(0,1024,640,220,'#101010')
 for(const [x,y,dx,dy,bend,n] of [[-14,1236,150,-196,34,34],[96,1262,64,-226,-26,32],[130,1254,176,-158,46,34],[262,1256,-58,-222,20,30],[286,1262,120,-236,36,34],[398,1252,-34,-206,-24,30],[420,1260,156,-190,40,34],[560,1258,-86,-214,-30,32],[584,1262,92,-214,22,30]]){
   const stem=t=>[x+dx*t+bend*Math.sin(3.14*t),y+dy*t]
   path(Array.from({length:20},(_,i)=>stem(i/19)),'#cfcfcf',2.6)
   const L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L
   for(let j=0;j<n;j++)for(const side of [-1,1]){
     const t=.1+.88*j/n+.01*side,[a,b]=stem(t),len=(74-46*Math.abs(t-.42)*1.4)*(.8+r()*.34)
     const f=.62+.3*r(),X=ux*f-uy*side*.82,Y=uy*f+ux*side*.82,sag=10+r()*16
     const rib=(u,w)=>[a+X*len*u-Y*w,b+Y*len*u+X*w+sag*u*u],e=[]
     for(let i=0;i<=5;i++)e.push(rib(i/5,(1.9+r()*.5)*Math.sin(.5+2.6*i/5)))
     for(let i=5;i>=0;i--)e.push(rib(i/5,-1.7*Math.sin(.5+2.6*i/5)))
     path(e,'rgba(255,255,255,'+(.74+r()*.26)+')')
   }
 }
 c.restore()
 const map=new T.CanvasTexture(board);map.anisotropy=4
 return map
}
function finish(light,ink,glass=false){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
   uniforms:{...light.uniforms,clothVelocity:clothAir(light),bahrainInk:{value:ink}},
   vertexShader:windVertex+`
     attribute vec4 finish;
     uniform float time;
     varying vec3 P,Q;
     varying vec4 shade34;
     varying vec2 panel;
     void main(){
       Q=position;panel=uv;shade34=finish;
       if(finish.w==17.){
         vec3 pin=vec3(-5.465,5.836-1.24*(1.-uv.y),-3.64);
         Q+=flyPanel(position-pin,uv.x,uv.y,34.1,time,1.24);
       }
       P=(modelMatrix*vec4(Q,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
     }`,
   fragmentShader:air+`
     uniform float captureFloor;
     uniform sampler2D grain,bahrainInk,wood,grass;
     varying vec3 P,Q;
     varying vec2 panel;
     varying vec4 shade34;
     float fillet(float x,float w){
       float dx=max(fwidth(x),.0001);
       return (1.-smoothstep(w-dx*.43,w+dx*.43,abs(fract(x+.5)-.5)))*min(1.,w*2./dx);
     }
     void main(){
       if(P.y<captureFloor)discard;
       vec3 N=normalize(cross(dFdx(Q),dFdy(Q))),V=normalize(cameraPosition-P);
       float e=max(night,smoothstep(.12,.89,after)),k=floor(shade34.w+.5),y=Q.y;
       vec3 base=shade34.rgb/255.;
       vec2 face=abs(N.x)>.65?Q.zy:abs(N.z)>.65?Q.xy:Q.xz;
       vec3 grit=texture2D(grain,face*.94).rgb;
       float lam=.81+.16*abs(N.y)+.065*N.x-.043*N.z;
       float floorDist=min(min(abs(y-.082),abs(y-2.94)),abs(y-5.82));
       float side=abs(Q.x-6.31);
       float edge=min(abs(side-2.09),abs(side-4.06));
       float gleam=pow(abs(1.-abs(dot(normalize(cross(dFdx(P),dFdy(P))),V))),3.);
       float pool=pow(max(0.,1.-abs(fract((Q.z-.3)/1.82)-.5)*2.),3.);
       vec3 colour=base*lam*mix(vec3(1.02,1.,.97),vec3(.95,.832,.718),e);
       float opacity=1.;
       float aisle=smoothstep(1.84,2.37,side);
       float lamp=1.-abs(fract((Q.z-9.9)/2.73+.5)-.5)*2.;
       float atWall=max(exp(-edge*5.),exp(-abs(29.42-Q.z)*6.));
       float display=step(25.61,Q.z)*step(Q.z,29.52);
       float lit=.916-.122*aisle-.067*e*aisle+.16*lamp*lamp*aisle;
       if(k==1.||k==2.||k==22.||k==28.){
         bool plane34=abs(N.y)>.71;
         // 22 は灯りの付いた蹴込み、28 は腰壁や板壁の合板。上階の床は 0.91×1.82 m の合板張り。
         bool riser34=k==22.,plain34=k==28.;
         bool boards=plane34&&floorDist<.013&&y>.05&&k<3.;
         bool sheets34=boards&&y>1.;
         vec2 fiber=riser34?vec2(face.x,y-.082):k==1.?face.yx:face.xy;
         if(boards)fiber=side<2.09&&y<1.?face.xy:face.yx;
         float width=riser34?.143:boards?.194:.173;
         float rank=floor(fiber.y/width);
         float rand=fract(sin(rank*7.23+1.59)*932.61);
         vec2 tile34=vec2(floor(Q.x/.91),0.);
         tile34.y=floor(Q.z/1.82+.5*mod(tile34.x,2.));
         if(sheets34)rand=fract(sin(dot(tile34,vec2(12.71,7.37))+1.59)*932.61);
         if(plain34)rand=.5;
         vec2 plankUv=vec2(fiber.x+rand*3.14,fiber.y);
         vec3 plank=texture2D(wood,plankUv*vec2(.341,1.42)).rgb;
         float grain34=texture2D(grain,plankUv*vec2(.53,6.7)).g;
         float seam=riser34||plain34?0.:sheets34?fillet(Q.x/.91,.0021)+fillet(Q.z/1.82+.5*mod(tile34.x,2.),.0011):fillet(fiber.y/width,.004)+fillet(plankUv.x/2.89,.00046);
         float cell34=riser34?2.35:sheets34?1.72:.916;
         vec2 uv34=vec2(fract(plankUv.x*cell34)-.5,fract(fiber.y/width)-.5);
         uv34.y+=.221*sin(4.29*floor(plankUv.x*cell34)+rank);
         float knots=fract(sin(35.619*rank+71.41*floor(plankUv.x*cell34))*78.999);
         uv34.x+=.24*(knots-.5);
         float radius=length(uv34*vec2(33./cell34,39.2*width))*(.88+.65*knots);
         float clarity=1.-smoothstep(.36,1.69,fwidth(radius));
         float knot=(1.-smoothstep(.39,.94,radius)+.25*(1.-smoothstep(.64,1.82,radius))*(1.+sin(17.*radius)))*clarity*(plain34?0.:1.);
         colour*=vec3(.697)+.513*plank+.167*(grain34-.5)+.13*(grit.r-.5)+.108*(rand-.5)-.29*seam-.416*knot*(.17+.83*smoothstep(.28,.56,knots));
         colour*=lit*(1.-.37*atWall*exp(-floorDist*3.9));
         if(riser34||plain34){
           float far34=(1.-panel.y)*1.5;
           float led34=panel.x*(riser34?.8*exp(-far34*17.):.72*exp(-far34*10.5)+.27*exp(-far34*2.1));
           colour+=vec3(.63,.335,.115)*led34*(.72+.28*e);
         }
         // 2階左の板壁に落ちる、二つの球の淡い影。札の左右は板ごとに変わる。
         if(abs(N.x)>.8&&y>3.08&&y<4.9&&Q.x<2.7&&Q.z>12.1&&Q.z<24.&&k<3.){           float z34=mod(Q.z-12.585+1.365,2.73)-1.365;
           if(abs(Q.z-15.315)<.6)z34=-z34;
           vec2 a34=vec2((z34+.005)/.112,(y-4.015)/.2);
           vec2 b34=vec2((z34-.265)/.112,(y-3.575)/.2);
           float r34=min(length(a34),length(b34));
           float s34=1.-smoothstep(.7,1.25,r34);
           colour*=1.-s34*(.075+.045*pow(abs(cos(5.1*r34)),2.)+.075*r34);
           colour+=vec3(.05,.037,.02)*exp(-24.*abs(r34-.7));
         }
         if(boards){
           float stair=step(18.52,Q.z)*step(Q.z,19.02)*exp(-5.2*abs(19.02-Q.z));
           float behind=step(2.6,y)*step(y,3.1)*display;
           vec2 sh=vec2((Q.x-6.16)/1.82,(Q.z-28.79)/.448);
           float mid34=abs(Q.x-6.31);
           vec2 foot34=max(abs(vec2(mid34>.68?mid34-1.36:mid34,Q.z-27.62))-vec2(.58,.37),0.);
           float case34=step(5.78,y)*exp(-6.5*length(foot34))*(1.-aisle);
           colour*=1.-.371*behind*(1.-smoothstep(.68,1.18,dot(sh,sh)))-.3*case34-.32*stair*(1.-aisle);
           colour+=vec3(.63,.39,.156)*behind*exp(-abs(29.39-Q.z)*5.8);
           // 金属の点状鋲。階段の上下と2階の踊り場、2階左廊の手前端で確認した範囲だけ。
           float mark34=y<1.?step(18.45,Q.z)*step(Q.z,18.72)*step(side,1.62):y<3.?
             (step(25.15,Q.z)*step(Q.z,25.42)+step(8.86,Q.z)*step(Q.z,9.13))*step(side,1.44)+step(9.7,Q.z)*step(Q.z,9.97)*step(Q.x,4.04)*step(2.4,Q.x):0.;
           if(mark34>.5){
             vec2 stud34=(fract(vec2(Q.x-6.31,Q.z-.02)/.054)-.5)*.054;
             float dot34=length(stud34),soft34=max(fwidth(dot34),.0008);
             float cap34=(1.-smoothstep(.0115-soft34,.0115+soft34,dot34))*(1.-smoothstep(.006,.02,soft34));
             colour*=1.-.24*(1.-smoothstep(.0115,.0175+soft34,length(stud34+vec2(.002,-.003))));
             colour=mix(colour,mix(vec3(.74,.71,.65),vec3(.8,.62,.42),e)*(.78+.5*smoothstep(.009,.0,length(stud34-vec2(.003,.003)))),cap34);
           }
           colour+=vec3(.115,.074,.04)*aisle*lamp;
         }else if(!plane34){
           float floorGlow=exp(-abs(y-2.98)*5.1)*display;
           colour+=vec3(.27,.16,.07)*floorGlow;
         }
       }else if(k==3.){
         // 会期4Kの54.988秒の投影に合わせ、葉の像は継ぎ目をまたぐ一枚として扱う。
         float storey34=y<2.94?(y-.08)/2.86:y<5.82?(y-2.94)/2.88:(y-5.82)/2.88;
         float band34=smoothstep(.828,.842,storey34)*step(y,8.7);
         float pane34=smoothstep(2.93,2.96,y)*(1.-band34);
         float hem34=fillet((Q.z-.3)/1.82,.043);
         float veil=smoothstep(2.,5.,Q.z)*(1.-smoothstep(22.,25.6,Q.z));
         vec2 st=clamp(vec2((Q.z-3.)*.046,y*.128),.0,1.);
         if(Q.x<6.)st.x=1.-st.x;
         float leaves=texture2D(bahrainInk,vec2((4.+632.*st.x)/1024.,1.-(1240.-212.*st.y)/1536.)).r;
         float projection=veil*(1.-.55*max(band34,hem34))*smoothstep(.33,.55,leaves)*(1.-smoothstep(6.4,7.8,y));
         colour=base*(.885+.045*grit.r)*mix(vec3(.985,.925,.845),vec3(1.004,1.035,1.03),pane34);
         colour*=mix(vec3(1.),vec3(.945,.862,.738),band34)*(1.-.05*hem34)*(1.-.115*veil);
         colour+=.176*projection*vec3(.94,1.,1.09)+.062*smoothstep(5.4,10.4,y);
         colour*=1.-.17*exp(-abs(y-.082)*4.6);
         colour*=mix(vec3(1.),vec3(.963,.875,.775),e);
         if(Q.z<1.)colour*=mix(vec3(.874,.872,.889),vec3(.641,.48,.344),e);
       }else if(k==4.){
         colour=base*vec3(1.36,1.23,1.071);
       }else if(k==15.){
         vec3 ray=reflect(-V,normalize(cross(dFdx(P),dFdy(P))));
         float high=pow(max(0.,dot(ray,normalize(vec3(.47,.77,-.33)))),24.);
         float edgeGlint=pow(max(0.,1.-abs(ray.x-.28)),14.);
         colour=vec3(.625,.594,.537)+.44*gleam+.618*high+.59*edgeGlint;
         opacity=.071+.55*gleam+.68*high+.45*edgeGlint;
       }else if(k==5.){
         // 廊の手摺は緑がかった厚い硝子。図版座標の横に濃さを持たせる。
         colour=mix(base*mix(vec3(.807,.889,.926),vec3(.98,1.,.95),panel.x),vec3(1.,.824,.57),gleam*(1.-.6*panel.x))*mix(1.,.6,e*panel.x);
         opacity=.12+.34*gleam+.04*pool+.3*panel.x;
       }else if(k==19.){
         // 3階の窓から革を通る光。縁の押さえと胴の影を丸い膜の外周に回す。
         vec2 rel=(panel-.5)*2.;
         float shadow=exp(-14.*rel.x*rel.x)+.86*smoothstep(.72,1.,length(rel));
         float hide=texture2D(grain,rel*2.16).r;
         colour=base*mix(vec3(1.093,1.12,1.133),vec3(.931,.816,.661),e);
         colour*=.951+.146*(grit.g-.5)+.136*(hide-.5)-.402*shadow;
       }else if(k==20.){
         vec3 fibre34=texture2D(wood,vec2(.545*Q.x,11.19*Q.y+7.137*Q.z)).rgb;
         colour=base*(.877+.327*fibre34+.206*(grit.r-.5)+.135*abs(N.y))+.082*gleam;
         colour*=mix(vec3(1.02,1.,.995),vec3(.989,.902,.787),e);
       }else if(k==18.){
         colour=mix(vec3(.112,.209,.324),vec3(.97,.93,.821),fillet(y/.013,.27))*(.78+.22*abs(N.z));
       }else if(k==17.){
         float teeth=.21+.145*(1.-abs(fract(panel.y*5.)*2.-1.));
         float red=smoothstep(teeth-.002,teeth+.002,panel.x);
         vec3 flag=mix(vec3(.921,.926,.94),vec3(.791,.067,.149),red);
         float lambert=abs(dot(sun,normalize(cross(dFdx(P),dFdy(P)))));
         colour=flag*(.793+.266*lambert+.094*(grit.r-.5))*mix(vec3(1.),vec3(.491,.489,.549),e);
       }else if(k==16.){
         vec3 print34=texture2D(bahrainInk,panel).rgb;
         vec3 dye=base.r+base.g+base.b>1.21?vec3(.096,.123,.142):vec3(.89,.843,.721);
         colour=mix(colour,dye,smoothstep(.19,.67,print34.r))*(.88+.21*grit.g);
       }else if(k==6.||k==7.){
         vec4 print34=texture2D(bahrainInk,panel);
         if(print34.a<.33)discard;
         colour=print34.rgb*mix(vec3(1.),vec3(1.,.94,.85),e);
         if(k==7.)colour*=.83+.11*sin(face.x*43.+face.y*.9)+.13*grit.g;
       }else if(k==8.){
         colour*=.66+.28*abs(N.y)+.24*grit.g;
         colour+=vec3(.35,.29,.185)*(gleam+.38*pool);
       }else if(k==9.){
         colour*=.88+.17*grit.r;
         colour*=lit*(1.-.37*atWall);
         if(Q.z>10.9&&Q.x<4.31){
           float desk34=abs(fract((Q.z-11.83)/1.82+.5)-.5)*1.82;
           vec2 off34=vec2(Q.x-2.89,desk34);
           colour*=1.-.45*exp(-dot(off34,off34)*5.77);
         }
       }else if(k==10.){
         vec3 lawn=texture2D(grass,Q.xz*.328).rgb;
         colour*=.635+.46*lawn+.265*grit.r;
         float shadow=exp(-.47*dot(Q.xz-vec2(20.1,23.),Q.xz-vec2(20.1,23.)))+exp(-.38*dot(Q.xz-vec2(23.4,21.42),Q.xz-vec2(23.4,21.42)))+exp(-.44*dot(Q.xz-vec2(26.,23.66),Q.xz-vec2(26.,23.66)));
         // 四つの既存の幹群の根元から日向側へも芝は連続し、樹冠の陰が反対へ延びる。
         vec2 stem34=Q.xz-vec2(23.47,17.93);
         vec2 sun34=vec2(dot(sun.xz,vec2(.745005,-.667059)),dot(sun.xz,vec2(-.667059,-.745005)))/max(.41,sun.y);
         vec2 leaf34=stem34+sun34*2.9;
         vec2 canopy34=Q.xz+sun34*4.01;
         float foliage34=exp(-.87*dot(leaf34,leaf34))+
           exp(-.45*dot(canopy34-vec2(20.,23.),canopy34-vec2(20.,23.)))+
           exp(-.35*dot(canopy34-vec2(23.4,21.42),canopy34-vec2(23.4,21.42)))+
           exp(-.41*dot(canopy34-vec2(26.,23.66),canopy34-vec2(26.,23.66)));
         float blade34=texture2D(grass,Q.zx*vec2(1.93,2.8)).g;
         colour*=vec3(.85,.978,.94)*(.87+.26*blade34+.245*(grit.g-.5));
         colour*=1.-.32*shadow-.43*exp(-5.9*dot(stem34,stem34));
         colour*=1.-.47*(1.-e)*min(1.,foliage34*(.5+.71*grit.g));
         float path34=abs(Q.x+.242*Q.z-20.226);
         float verge34=1.-smoothstep(.0,.255,path34);
         vec2 local34=Q.xz-(Q.x<21.73?vec2(20.06,22.96):Q.x<24.75?vec2(23.34,21.49):vec2(25.96,23.63));
         vec2 box34=abs(vec2(dot(local34,vec2(.994,.108)),dot(local34,vec2(-.108,.994))));
         float border34=abs(max(box34.x,box34.y)-1.);
         colour*=.99-.246*exp(-19.*border34)-.274*verge34+.148*(texture2D(grass,Q.xz*2.73).r-.5);
         colour+=vec3(.042,.016,.004)*verge34*blade34;
         colour*=mix(1.,.353,e);
       }else if(k==11.){
         colour=base*(.81+.236*grit.r)*mix(vec3(1.),vec3(.46,.31,.21),e);
         if(Q.z<0.&&Q.x>2.21&&Q.x<10.51){
           vec2 foot=vec2(abs(abs(Q.x-6.29)-1.76),abs(abs(Q.z+1.795)-.975));
           vec2 stall=max(abs(Q.xz-vec2(9.435,-1.29))-vec2(.71,.277),vec2(0.));
           colour*=1.-.47*exp(-16.*dot(stall,stall))-.29*exp(-24.*dot(foot,foot))-.17*exp(-abs(Q.z)*1.79);
           colour*=1.-.31*exp(-21.*dot(Q.xz-vec2(8.48,-1.994),Q.xz-vec2(8.48,-1.994)));
           colour+=vec3(.148,.106,.067)*e*exp(-abs(Q.z)*1.05-abs(Q.x-7.26)*.508);
         }
       }else if(k==14.){
         vec3 ray34=reflect(-V,normalize(cross(dFdx(P),dFdy(P))));
         float room34=.236+.48*abs(ray34.y)+.17*cos(5.4*ray34.x);
         colour=base*(room34+.32*gleam)+vec3(1.36,1.21,.874)*pow(max(0.,dot(ray34,normalize(vec3(.32,.7,.41)))),19.);
       }else if(k==13.){
         colour=mix(vec3(.795,.801,.794),vec3(2.54,2.27,1.62),e);
       }else if(k==21.){
         // 天井と奥の壁の化粧板。0.91 m ごとの目地と、壁では腰より上の横目地一本。
         float flat34=step(.6,abs(N.y)),foot34=y<2.7?.25:y<5.6?2.94:5.82;
         float joint34=fillet((abs(N.x)>.65?Q.z:Q.x-6.31)/.91+.5,.0031);
         joint34+=flat34>.5?fillet(Q.z/1.82,.0016):fillet((y-foot34-1.9)/9.,.00032);
         colour=base*mix(vec3(1.),vec3(1.,.895,.76),e)*(flat34>.5?.9:.985)*(1.+.045*(grit.r-.5)-.36*min(1.,joint34));
         colour*=1.-.13*exp(-edge*4.2);
         colour+=(1.-flat34)*display*vec3(.33,.205,.106)*exp(-abs(y-2.98)*3.9);
       }else if(k==23.||k==24.){
         // 布。襞の向きで明るさを変え、薄い紗は透かす。
         float fold34=abs(dot(N,normalize(vec3(.62,.13,.77))));
         colour=base*(.62+.47*fold34+.11*(grit.g-.5))*mix(vec3(1.),vec3(.98,.83,.67),e);
         opacity=k==23.?1.:.5+.42*pow(1.-abs(dot(normalize(cross(dFdx(P),dFdy(P))),V)),1.6);
       }else if(k==25.){
         // 種真珠。5 mm 間隔の千鳥の粒を面の上に描き、離れると平均の色へ戻す。
         vec2 seed34=Q.xz*vec2(200.,231.);seed34.x+=.5*mod(floor(seed34.y),2.);
         vec2 bead34=fract(seed34)-.5;
         float show34=1.-smoothstep(.35,.9,max(fwidth(seed34.x),fwidth(seed34.y)));
         float body34=1.-smoothstep(.2,.56,length(bead34)),shine34=1.-smoothstep(.02,.2,length(bead34-vec2(-.14,.15)));
         float tone34=fract(sin(dot(floor(seed34),vec2(12.99,78.23)))*437.58);
         colour=base*mix(1.,.66+.4*body34+.1*tone34,show34)*mix(vec3(1.),vec3(1.,.9,.74),e)+.21*shine34*show34;
       }else if(k==30.){
         // 貝殻。蝶番から広がる成長線と、付着物で白く斑になった地。
         vec2 sh34=panel*2.-1.;float grow34=length(sh34+vec2(0.,1.08));
         float blotch34=smoothstep(.43,.6,.55*texture2D(grain,sh34*.31+shade34.rg).r+.45*texture2D(grain,sh34*1.1+shade34.b).g);
         float line34=.5+.5*sin(grow34*52.+3.*grit.r);
         float fan34=.5+.5*cos(atan(sh34.x,sh34.y+1.08)*34.);
         colour=mix(base,vec3(.8,.745,.65),blotch34*(.72-.4*shade34.r))*(.7+.2*line34+.17*fan34*shade34.r+.12*abs(N.y))*mix(vec3(1.),vec3(1.,.88,.72),e);
       }else if(k==26.){
         colour=base*(.8+.15*abs(N.y)+.085*N.x-.05*N.z+.06*(grit.g-.5))*mix(vec3(1.02,1.,.985),vec3(.97,.845,.7),e);
       }else if(k==27.){
         // 椰子の葉柄の束。図版座標の縦を本数に直し、一本ごとに丸みと色を変える。
         float rib34=panel.y*22.,id34=floor(rib34),across34=fract(rib34)*2.-1.;
         float round34=sqrt(max(0.,1.-across34*across34)),hue34=fract(sin(id34*17.13+shade34.r)*91.7);
         float grain34=texture2D(grain,vec2(panel.x*3.1+hue34,id34*.137+panel.y*3.)).r;
         float near34=1.-smoothstep(.3,.8,fwidth(rib34));
         colour=base*mix(.79,.36+.62*round34,near34)*(.8+.4*mix(.5,hue34,near34)+.3*(grain34-.5));
         colour*=1.-.18*near34*smoothstep(.93,1.,abs(sin(panel.x*(5.+4.*hue34)+hue34*9.)));
         colour*=mix(vec3(1.02,1.,.97),vec3(.99,.89,.76),e);
       }else if(k==29.){
         // 渦に編んだ平たい盆。地の色が明るい盆は藍と淡い水色、暗い盆は焦茶の升が外へ並ぶ。
         vec2 rel34=(panel-.5)*2.;float rad34=length(rel34),coil34=rad34*19.;
         float turn34=atan(rel34.y,rel34.x)/6.2831853+.5,row34=floor(rad34*9.5);
         float cut34=step(.5,fract(turn34*(6.+row34*4.)+.13*row34));
         vec3 straw34=base,blue34=shade34.r<.74?vec3(.27,.2,.15):mix(vec3(.27,.37,.48),vec3(.57,.69,.72),step(.5,fract(row34*.5)));
         colour=mix(straw34,blue34,cut34*step(2.5,row34)*step(row34,8.5));
         colour*=(.78+.24*abs(sin(coil34*3.14159)))*(.93+.16*(grit.g-.5))*mix(vec3(1.),vec3(1.,.87,.7),e);
       }
       if(Q.z<0.&&(k<10.||k==26.)&&k!=4.)colour*=mix(vec3(.892,.911,.954),vec3(.537,.452,.378),e);
       if(k==0.){
         float foot=exp(-floorDist*5.2);
         colour*=lit*(1.-.169*foot-.137*atWall+.052*(grit.g-.5));
         colour+=display*vec3(.37,.231,.12)*exp(-abs(y-2.98)*3.9);
       }
       // 売店の棚下の線光源、窓からの光、カフェの椅子と注文台の接地。
       if(y<2.62&&Q.z>9.8&&Q.z<22.58&&Q.x>9.54&&k!=4.){
         float shelf=abs(fract((Q.z-10.76)/1.821+.5)-.5)*1.821;
         float z34=min(abs(y-1.445),abs(y-2.015));
         float spill=exp(-z34*3.42)*(1.-smoothstep(.577,.741,shelf));
         colour*=.88+.58*spill+.106*smoothstep(.97,1.3,y);
         colour+=vec3(.29,.176,.05)*spill;
       }
       if(y<2.63&&Q.z>10.3&&Q.z<23.6&&Q.x<4.11&&k!=4.){
         float cafe=abs(fract((Q.z-11.83)/1.82+.5)-.5)*1.82;
         float direct=exp(-cafe*1.37-abs(Q.x-2.89)*.89);
         colour*=.82+.39*direct;
         colour+=vec3(.12,.079,.045)*direct;
       }
       if(y<2.61&&Q.z>25.15&&Q.z<26.55&&side<2.06&&k!=4.){
         colour*=.891+.169*smoothstep(.47,1.95,y);
         colour+=vec3(.4,.276,.125)*exp(-abs(y-2.47)*5.2);
       }
       gl_FragColor=vec4(haze(colour,P),opacity);
     }`})
}
function hall(m,g){
 const {box,beam,rod,quad,sign,sheet,tube}=m
 const side=[-1,1],at=s=>6.31+s*2.09
 // 図版座標の横に灯りの強さ、縦に灯りからの距離（1 m = 1024）を持たせた木の面。
 const glow=(a,b,c,d,col,k,s,l,t=0)=>quad(a,b,c,d,col,k,[s*1024,l*1024,s*1024,l*1024,s*1024,t*1024,s*1024,t*1024])
 // 踏面は淡い木、蹴込みは節のある赤い木。段鼻は焦茶の滑り止めと、その下の細い光。
 const flight=([across,a,b,l,r,h,H,n])=>{
   const p=(x,y,t)=>across?[t,y,x]:[x,y,t],rise=(H-h)/n,run=(b-a)/n,way=Math.sign(run)
   for(let i=0;i<n;i++){
     const y=h+(i+1)*rise,z=a+i*run
     quad(p(l,y,z),p(r,y,z),p(r,y,z+run),p(l,y,z+run),i%2?0xdab07b:0xe0b985,2)
     glow(p(l,y-rise,z),p(r,y-rise,z),p(r,y-.015,z),p(l,y-.015,z),cedar,22,across?.2:.95,rise-.015)
     quad(p(l,y+.003,z-.014*way),p(r,y+.003,z-.014*way),p(r,y+.003,z+.046*way),p(l,y+.003,z+.046*way),0x4b382b,0)
     quad(p(l,y-.018,z-.014*way),p(r,y-.018,z-.014*way),p(r,y+.003,z-.014*way),p(l,y+.003,z-.014*way),0x6d4c36,0)
   }
   if(!across)return
   // 裏の折返し階段は側板と裏板で閉じる。
   quad(p(l,h-.1,a),p(r,h-.1,a),p(r,H-.1,b),p(l,H-.1,b),white,0)
   for(const s of [l,r]){
     beam(p(s,h+.33,a),p(s,H+.33,b),.086,1.16,wood)
     rod(p(s,h+.91,a),p(s,H+.91,b),.042,0xbb8c57)
     beam(p(s,h+.84,a),p(s,H+.84,b),.089,.021,0xffdb9a,4)
   }
 }
 for(const v of bahrainRuns)flight(v)
 // 折れ線に沿う腰壁。path は [右, 奥, 床高]。s は見える面の向き。
 // 上端の内側に間接光、その上に割った丸太のような笠木を載せる。wave は下の階段の波形。
 const parapet=(path,s,h,wave=0)=>{
   const move=(list,t,y,i)=>{
     const d=(a,b)=>unit([b[0]-a[0],0,b[1]-a[1]])
     const u=d(list[Math.max(0,i-1)],list[Math.max(1,i)]),v=d(list[Math.min(i,list.length-2)],list[Math.min(i+1,list.length-1)])
     const q=1+u[0]*v[0]+u[2]*v[2]
     return [list[i][0]+t*s*(u[2]+v[2])/q,y,list[i][1]-t*s*(u[0]+v[0])/q]
   }
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],A=a[2]!==b[2]
     glow(move(path,0,a[2]-(A?.16:0),i-1),move(path,0,b[2]-(A?.16:0),i),move(path,0,b[2]+h,i),move(path,0,a[2]+h,i-1),ply,28,1,h)
   }
   const line=[]
   path.forEach((b,i)=>{
     const a=path[i-1],n=!a?0:a[2]!==b[2]?(wave||8):1
     for(let j=a?1:0;j<=n;j++){
       const t=j/(n||1)
       line.push(a?[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+(wave&&n>8?.021*Math.abs(Math.sin(Math.PI*t*20)):0)]:b)
     }
   })
   const cut=[[.052,-.014],[.058,.016],[.026,.044],[-.03,.044],[-.058,.014],[-.052,-.014]]
   sheet(line.length-1,5,(i,j)=>move(line,cut[j][0],line[i][2]+h+cut[j][1],i),0xe9d2a8,20)
   sheet(line.length-1,1,(i,j)=>move(line,.006,line[i][2]+h-.029+.014*j,i),0xffd68f,4)
 }
 for(const s of side){
   const u=x=>6.31+s*(6.31-x)
   parapet([[u(4.22),18.3,.082],[u(4.56),18.3,.082],[u(4.61),18.325,.082],[u(4.635),18.38,.082],[u(4.635),19.02,.082],[u(4.635),24.85,2.94],[u(4.635),25.7,2.94],[u(4.22),25.7,2.94]],-s,.93,80)
   parapet([[u(4.22),9.36,2.94],[u(4.62),9.36,2.94],[u(4.8),9.18,2.94],[u(4.815),8.56,2.94],[u(4.815),3.91,5.82],[u(4.815),3.46,5.82],[u(4.22),3.46,5.82]],s,.95)
   // 腰壁と膜の間は、笠木の少し下を斜めの合板で閉じる。
   const lid=(x,line)=>line.forEach(([d,y],i)=>{if(i){const [D,Y]=line[i-1];quad([u(4.22),Y,D],[u(x),Y,D],[u(x),y,d],[u(4.22),y,d],ply,28)}})
   lid(4.62,[[18.31,.93],[19.02,.93],[24.85,3.79],[25.69,3.79]])
   lid(4.8,[[9.35,3.81],[8.56,3.81],[3.91,6.69],[3.47,6.69]])
 }
 // 床。上階は外へ傾いた壁まで届かせ、足元と天井際に隙間を残さない。
 const deck=(a,b,d,D,y,w=.21,c=wood,k=1)=>box((a+b)/2,y-w/2,(d+D)/2,b-a,w,D-d,c,k)
 const slab=(s,a,b,y,col,k)=>{
   const cuts=a<28.5&&b>28.5?[a,28.5,b]:[a,b]
   for(let i=1;i<cuts.length;i++){
     const [p,q]=[cuts[i-1],cuts[i]],r=d=>[wallAt(s,y,d)+s*.02,y,d]
     quad([at(s),y,p],r(p),r(q),[at(s),y,q],col,k)
   }
 }
 quad([6.38,.019,-.26],[8.25,.019,-.26],[8.25,.082,.36],[6.38,.082,.36],0xaf9474,9)
 deck(2.12,10.5,.36,19.02,.082,.084,0xb39e88,9)
 deck(4.23,8.39,.38,19.02,.086,.08)
 quad([4.28,.001,-.25],[8.33,.001,-.25],[8.33,.083,.36],[4.28,.083,.36],pale,1)
 deck(2.12,4.31,19.02,29.4,.082,.09,0xb39e88,9)
 deck(4.31,8.4,22.12,26.64,.082,.09,0xb39e88,9)
 deck(8.4,10.5,19.02,35.25,.082,.09,0xb39e88,9)
 for(const y of [2.94,5.82]){
   for(const s of side)slab(s,y<3?9.4:.3,29.48,y,wood,1)
   quad([at(-1),y,25.6],[at(1),y,25.6],[at(1),y,29.48],[at(-1),y,29.48],wood,1)
   deck(8.34,10.45,29.48,35.25,y)
   deck(3.17,4.76,32.52,35.25,y-(y===2.94?1.429:1.44))
 }
 quad([4.22,2.94,24.85],[8.4,2.94,24.85],[8.4,2.94,25.6],[4.22,2.94,25.6],wood,1)
 deck(4.215,8.405,8.56,11.26,2.94)
 deck(4.215,8.405,1.91,3.91,5.82)
 // 天井の化粧板。1階左の手前だけは2階の天井まで抜け、四本の梁が渡る。
 for(const s of side){
   slab(s,9.4,29.48,2.6,ceiling,21)
   for(const y of [5.46,8.29])slab(s,.3,29.48,y,ceiling,21)
 }
 slab(1,.3,2.12,2.6,ceiling,21);slab(1,7.86,9.4,2.6,ceiling,21)
 // 2階左の天井を縦に走る黒い軌条。
 box(3.05,5.45,18.4,.03,.02,14.2,0x3f3b38,0)
 for(const y of [5.46,8.29])quad([4.2,y,25.6],[8.42,y,25.6],[8.42,y,29.48],[4.2,y,29.48],ceiling,21)
 for(const d of [2.12,3.94,5.76,7.58])beam([4.16,2.72,d],[wallAt(-1,2.72,d),2.72,d],.12,.24,honey,2)
 quad([4.22,2.94,9.4],[wallAt(-1,2.94,9.4),2.94,9.4],[wallAt(-1,2.6,9.4),2.6,9.4],[4.22,2.6,9.4],cream,26)
 // 上の階段の裏。踊り場の下から3階の前端まで一枚の斜面になる。
 quad([4.22,2.47,8.5],[8.4,2.47,8.5],[8.4,5.42,3.9],[4.22,5.42,3.9],ceiling,21)
 quad([4.22,2.47,8.5],[8.4,2.47,8.5],[8.4,2.47,11.26],[4.22,2.47,11.26],ceiling,21)
 quad([4.22,5.42,1.9],[8.4,5.42,1.9],[8.4,5.42,3.9],[4.22,5.42,3.9],ceiling,21)
 // 右の手前、閉じた階段室の中。平面の段割りだけを残し、来場者は降りられない。
 for(let i=0;i<22;i++){
   const y=2.94-i*.13,d=7.9-i*.27
   quad([8.68,y,d],[10.1,y,d],[10.1,y,d-.27],[8.68,y,d-.27],0xcfa877,2)
   quad([8.68,y-.13,d-.27],[10.1,y-.13,d-.27],[10.1,y,d-.27],[8.68,y,d-.27],cedar,2)
 }
 quad([8.42,2.94,7.9],[10.75,2.94,7.9],[10.75,2.94,9.42],[8.42,2.94,9.42],wood,1)
 // 奥の壁は白い化粧板。横に抜ける戸口の両脇と、裏の階段室・昇降路。
 quad([2.05,.05,29.42],[8.31,.05,29.42],[8.31,8.41,29.42],[2.05,8.41,29.42],0xf4ede2,21)
 box(5.19,4.23,29.5,6.24,8.36,.1,white,0)
 box(8.31,4.22,30.96,.12,8.44,3.01,white,0)
 box(5.69,4.24,32.5,5.34,8.45,.12,white,0)
 box(3.07,4.24,33.96,.12,8.45,2.87,white,0)
 box(5.65,4.27,35.29,5.32,8.47,.045,white,0)
 for(const y of [1.511,4.38]){
   // 踊り場は外周の三辺に笠木を回し、階段へ続く二つの口を開ける。
   rod([3.17,y+.94,32.63],[3.17,y+.94,35.2],.036,honey)
   for(const d of [32.63,35.2])rod([3.17,y+.94,d],[4.76,y+.91,d],.036,honey)
   box(3.15,y+.43,33.86,.12,.92,2.67)
 }
 for(const y of [.082,2.94,5.82]){
   for(const x of [8.38,10.38])box(x,y+1.29,29.48,.103,2.58,.1)
   box(9.37,y+2.39,29.48,2,.44,.12,0xf4ede2,21)
   for(const x of [8.72,10.09])box(x,y+1.12,29.48,.51,2.24,.06,0xf4ede2,21)
   sign([9.1,y+2.22,29.4],[9.71,y+2.22,29.4],.22,exit)
   box(9.37,y+2.55,32.35,2.05,.1,5.75,white,0)
   for(const d of [30.21,32.9,34.53])rod([9.39,y+2.48,d],[9.39,y+2.53,d],.092,0xffecd9,4)
 }
 // 2階の奥。左の戸、二枚の黒い吹出口、右の送風機。
 box(3.36,4.0,29.41,.92,2.08,.016,0xfaf5ec,26)
 for(const x of [2.9,3.82])box(x,4.0,29.405,.016,2.1,.02,0xb9b0a4,0)
 rod([3.69,3.93,29.4],[3.69,3.93,29.35],.013,0xc3beb6,14,7)
 for(const x of [2.98,3.76]){
   box(x,5.15,29.4,.73,.29,.03,0x2e2a28,0)
   for(let i=0;i<6;i++)box(x,5.03+i*.048,29.38,.7,.011,.012,0x55504b,0)
 }
 m.lathe([8.36,2.945,29.12],[0,1,0],[[.02,0],[.125,.01],[.125,.05],[.108,.09],[.104,.44],[.09,.46],[.03,.47]],18,0xf3f1ed,26)
 m.hoop([8.36,3.58,29.12],.118,.028,0,tau,20,0xf3f1ed,26,0)
 // 右の階段口に続く合板の低い台。公式VRの2階正面のコマから位置を逆算。
 box(8.27,3.4,26.8,.29,.92,.9,ply,28)
 box(8.27,3.875,26.8,.33,.035,.94,0xe9d2a8,20)
 for(const s of side){
   const x=at(s),panel=(a,b,y,h)=>quad([x,y,a],[x,y,b],[x,h,b],[x,h,a],0xeadcc6,3)
   // 膜。1階の手前と階段前、2階の踊り場、3階の前端に開口を残す。
   panel(.23,2.12,2.34,2.94);panel(2.12,9.4,.08,2.94);panel(9.4,11.22,2.34,2.94);panel(11.22,23.61,.08,2.94)
   panel(23.61,24.88,2.56,2.94)
   panel(.23,9.4,2.94,5.82);panel(9.4,11.22,5.06,5.82);panel(11.22,25.62,2.94,5.82)
   panel(.23,2.12,5.82,10.62);panel(2.12,3.94,8.12,10.62);panel(3.94,25.62,5.82,10.62)
   // 室内側の淡い押縁は柱芯に一本ずつ。隣の廊には赤みの木の柱が立つ。
   for(let i=0;i<15;i++){
     const d=.3+1.82*i,lo=d<18.3?.09:d<24.85?.93+(d-19.02)*.4904:3.8
     box(x-s*.011,(lo+10.6)/2,d,.022,10.6-lo,.055,0xe3c89d,2)
     for(const [y,h,from] of [[.08,2.6,.3],[2.94,5.46,9.4],[5.82,8.29,2.1]]){
       if(d<from-.01||y<1&&d>23.8)continue
       box(x+s*.066,(y+h)/2,d,.13,h-y,.12,cedar,1)
     }
   }
   for(const [y,a,b] of [[2.34,.3,2.12],[2.34,9.4,11.22],[5.06,9.4,11.22],[8.12,2.12,3.94]])box(x-s*.004,y+.02,(a+b)/2,.06,.04,b-a,0xe3c89d,2)
   for(const [a,b] of [[2.12,9.4],[11.22,18.32]])box(x-s*.015,.175,(a+b)/2,.03,.19,b-a,0xdcbf93,2)
   // 廊の手摺。緑がかった硝子、暗い上端、内側に一本の丸い木。
   for(const [y,a,b] of [[2.94,11.24,25.56],[5.82,3.96,25.5]]){
     const X=x+s*.036
     g.quad([X,y+.05,a],[X,y+.05,b],[X,y+1.1,b],[X,y+1.1,a],0xb7dca9,5,[860,1536,860,1536,860,1536,860,1536])
     box(X,y+1.106,(a+b)/2,.018,.014,b-a,0x5c6357,8)
     box(X,y+.035,(a+b)/2,.03,.07,b-a,0xdfc8a2,2)
     tube([[x+s*.2,y+.84,a+.08],[x+s*.2,y+.84,b-.08]],.02,8,0xe0bd8d,20)
     for(let d=Math.ceil((a-.3)/1.82)*1.82+.3;d<b;d+=1.82)rod([x+s*.13,y+.79,d],[x+s*.2,y+.83,d],.007,0x9a958c,14,5)
   }
   for(const y of [2.94,5.82])box(x+s*.02,y+1.26,27.6,.12,2.5,.12,cedar,1)
   for(const y of [2.94,5.82])box(x+s*.02,y+1.26,25.63,.14,2.5,.13,cedar,1)
 }
 // 2階廊下の手前端。左は硝子越しに1階の梁を見下ろし、右は階段室の腰壁。
 g.quad([2.12,2.99,9.46],[4.16,2.99,9.46],[4.16,4.04,9.46],[2.12,4.04,9.46],0xb7dca9,5,[860,1536,860,1536,860,1536,860,1536])
 box(3.05,4.045,9.46,2.2,.014,.018,0x5c6357,8)
 tube([[1.72,3.8,9.6],[4.1,3.8,9.6]],.02,8,0xe0bd8d,20)
 box(9.56,3.47,9.44,2.28,1.05,.085,ply,28);box(9.56,4.01,9.44,2.28,.05,.12,0xe9d2a8,20)
 // 渡り廊の腰壁。吹抜け側は生成りの膜と縦桟、踊り場側は合板と灯り。
 const rail=(d,y,s,h=1.1)=>{
   quad([4.22,y-.02,d+s*.052],[8.4,y-.02,d+s*.052],[8.4,y+h,d+s*.052],[4.22,y+h,d+s*.052],0xddd8c9,26)
   for(let i=0;i<9;i++)box(4.49+i*.455,y+h/2,d+s*.057,.055,h-.02,.012,0xf3eee0,26)
   glow([4.22,y,d-s*.045],[8.4,y,d-s*.045],[8.4,y+h,d-s*.045],[4.22,y+h,d-s*.045],ply,28,.8,h)
   box(6.31,y+h+.02,d,4.18,.06,.14,0xf1e7d3,26)
   tube([[4.28,y+.8,d-s*.13],[8.34,y+.8,d-s*.13]],.021,8,0xe0bd8d,20)
   // 床の小口。二本の継ぎ目が膜の桟と別に見える。
   box(6.31,y-.24,d+s*.03,4.18,.45,.05,0xe9e0cf,26)
   for(const x of [5.6,7.02])box(x,y-.24,d+s*.056,.012,.45,.006,0xb7ad9c,0)
 }
 rail(25.52,5.82,-1);rail(11.22,2.94,1)
 // 3階の手前端は硝子。その先に4階へ続く関係者用の階段が横切る。
 g.quad([4.22,5.86,1.95],[8.4,5.86,1.95],[8.4,6.92,1.95],[4.22,6.92,1.95],0xb7dca9,5,[860,1536,860,1536,860,1536,860,1536])
 box(6.31,6.926,1.95,4.18,.014,.018,0x5c6357,8)
 tube([[4.28,6.65,2.06],[8.34,6.65,2.06]],.02,8,0xe0bd8d,20)
 for(let i=0;i<15;i++){
   const u=8.3-i*.263,y=5.82+(i+1)*.192
   quad([u,y,.62],[u,y,1.72],[u-.263,y,1.72],[u-.263,y,.62],0xcfa877,2)
   quad([u,y-.192,.62],[u,y-.192,1.72],[u,y,1.72],[u,y,.62],cedar,2)
 }
 for(const d of [.6,1.74])beam([8.3,6.35,d],[4.35,9.23,d],.05,1.02,ply,28)
 // 4階の窓と腰壁。手前は三分割、奥は四分割。
 for(const [d,s,n] of [[3.81,1,3],[25.61,-1,4]]){
   box(6.31,8.78,d,4.2,.98,.12,cream,26)
   quad([4.22,9.27,d],[8.4,9.27,d],[8.4,10.56,d],[4.22,10.56,d],0xb9c3c4,26)
   for(let i=0;i<=n;i++)box(4.25+i*4.12/n,9.92,d+s*.04,.05,1.3,.05,0x6f665d,0)
   for(const y of [9.28,10.55])box(6.31,y,d+s*.04,4.18,.05,.05,0x6f665d,0)
 }
 box(6.31,2.224,24.326,4.16,.108,1.642,white,0)
 quad([4.22,2.52,24.9],[8.4,2.52,24.9],[8.4,2.52,26.6],[4.22,2.52,26.6],0xe2dace,21)
 box(6.3,10.58,15,4.24,.15,23,0xffe2ae,4)
 for(let d=3.94;d<25.64;d+=.91)box(6.31,10.3,d,4.32,.33,.12,wood,2)
 // 舟と真珠の上の天井。中央の円い吹出口、感知器、白い軌条の小さな照明。
 for(const y of [5.46,8.29]){
   rod([6.31,y-.018,27.62],[6.31,y,27.62],.145,0xe9e4dc,26,18)
   for(const d of [26.7,28.75])rod([6.31,y-.03,d],[6.31,y,d],.045,0xe9e4dc,26,10)
   const n=y<6?9:3,w=y<6?1.7:3.5
   box(6.31,y-.012,y<6?27.1:26.25,w+.14,.022,.03,0xf2efe9,26)
   for(let i=0;i<n;i++)for(const o of y<6?[0]:[-.07,.07]){
     const x=6.31+(i/(n-1)-.5)*w+o,d=y<6?27.1:26.25
     rod([x,y-.03,d],[x,y-.1,d+.045],.024,0xf2efe9,26,8)
     rod([x,y-.101,d+.046],[x,y-.104,d+.048],.019,0xffedc8,4,8)
   }
 }
 box(6.31,5.32,26.05,.15,.24,.19,0xf2efe9,26);rod([6.31,5.2,26.05],[6.31,5.14,26.05],.035,0x4c4844,8,10)
 // 2階から3階へ上がる前の誘導。細長い台は長手を奥行に向け、二枚の札を立てる。
 box(6.4,3.43,10.45,.3,.98,.96,0xdcb888,28)
 box(6.4,3.93,10.45,.33,.03,.99,0xe9d2a8,20)
 for(const d of [10.12,10.72]){
   beam([6.4,3.945,d],[6.36,4.08,d],.11,.012,0xb9b7b0,8)
   m.quad([6.392,3.95,d+.055],[6.392,3.95,d-.055],[6.352,4.08,d-.055],[6.352,4.08,d+.055],0xffffff,6,[486,833,418,833,418,790,486,790])
 }
 // 上への向きを示す細い矢印の立札。
 rod([7.62,2.94,10.72],[7.62,2.955,10.72],.13,0x8d877d,14,14)
 rod([7.62,2.95,10.72],[7.62,4.22,10.72],.011,0xd8d4cb,14,6)
 beam([7.62,4.22,10.9],[7.62,4.22,10.5],.012,.022,0xe9e5dc,26)
 for(const s of side)beam([7.62,4.22,10.5],[7.62,4.22+s*.11,10.62],.012,.022,0xe9e5dc,26)
 sign([8.36,5.12,9.13],[8.36,5.12,9.69],.21,exit)
 // 玄関の三方枠。実際の正面から左右に回り込む溜まりを確保。
 for(const x of [4.31,8.32])box(x,1.48,.16,.117,2.97,.286,honey)
 box(6.31,2.93,.19,4.08,.232,.29,honey)
 box(6.3,2.73,.88,4.14,.17,1.31,white,0)
 box(5.38,1.42,.24,1.97,2.69,.052,0xf2ead8,3)
 beam([4.413,2.76,.177],[6.363,.104,.177],.079,.111,honey)
 for(const x of [4.369,6.369])box(x,1.44,.18,.061,2.76,.09)
 // 入口の引戸は片側に寄せた状態。受付台は平面どおり長手を奥行に向ける。
 box(5.93,.541,1.24,.5,.906,1.24,honey)
 box(5.93,1.015,1.24,.56,.046,1.3,pale)
 box(5.86,1.111,1.0,.035,.159,.159,white,0)
 // 右の膜の手前に掛かる協賛の幕。文字は読める資料がないため字群だけを置く。
 for(const [i,d] of [2.86,3.68,4.5].entries()){
   sign([8.372,.86,d+.37],[8.372,.86,d-.37],1.86,banner[i],0xffffff,7)
   for(const y of [.87,2.72])rod([8.36,y,d-.39],[8.36,y,d+.39],.009,0x8b8a85,14,6)
 }
 // 階段室と売店の境。売店の入口画角が奥行 9.1 m に立つため、奥の壁は従来の位置を保つ。
 box(9.36,1.34,2.1,1.89,2.61,.1,ply,28)
 box(9.44,1.34,7.86,2.05,2.61,.13,white,0)
}
function enclosure(m,g){
 const {box,beam,quad,rod}=m
 // 外側の斜材と同じ 910 mm の通り芯。見付けの柱・頭つなぎ・合わせのボルト。
 for(const side of [-1,1]){
   const u=(h,d)=>wallAt(side,h,d)
   for(let j=0;j<32;j++){
     const d=.3+j*.91,D=d+.91
     for(const [a,b] of [[.08,2.65],[2.94,5.47],[5.82,8.32]]){
       const p=[u(a,d),a,d],q=[u(b,d),b,d],t=[u(a,D),a,D],r=[u(b,D),b,D]
       beam(p,q,.094,.119,0xcf9d6d)
       // 板壁と窓の並びは平面図どおり階ごとに一区画ずれる。1階の売店側は閉じた階段室だけが板壁。
       const solid=j>30||d>24&&side<0&&a<1||(a<1?side<0?j%3===0:j>1&&j<10:j%3===(a<3?1:2))
       if(solid)quad(p,q,r,t,0xe0bf92,1)
       else g.quad(p,q,r,t,0xd0e2e2,5)
       beam(q,r,.12,.14,honey)
       if(!solid)beam(add(p,[0,.98,0]),add(t,[0,.98,0]),.048,.073,pale)
       if(j%2===0){
         for(const h of [.16,b-a-.18]){
           const v=add(p,diff(q,p),h/(b-a))
           rod(add(v,[side*.05,0,0]),add(v,[-side*.071,0,0]),.017,iron,8,5)
         }
       }
       const y=a<1?2.94:a<3?5.82:8.53
       quad(q,r,[u(y,D),y,D],[u(y,d),y,d],wood,2)
     }
     const upper=d=>Math.min(14,11.1+.0091*(d-17.6)**2)
     quad([u(8.5,d)-side*.06,8.5,d],[u(8.5,D)-side*.06,8.5,D],[u(upper(D),D)-side*.06,upper(D),D],[u(upper(d),d)-side*.06,upper(d),d],0x9a785d,1)
   }
   // 入口脇の水盤仕舞い、黒色の天端と狭い見付け
   for(const h of [.06,.118])beam([6.31+side*4.13,h,.12],[6.31+side*10.67,h,.12],.096,.058,0x3d3734,8)
 }
 for(const x of [3.15,9.28]){
   for(const y of [2.6,5.46,8.29]){
     for(let i=0;i<7;i++){
       const d=9.9+2.73*i
       rod([x,y-.069,d],[x,y-.03,d],.089,0xfff1d0,4)
       if(i%2===0){
         box(x,y-.123,d+.44,.27,.146,.32,0xeeeae1,0)
         box(x,y-.049,d+.44,.234,.051,.26,0x373431,0)
         for(let a=0;a<5;a++)box(x+.023*a-.053,y-.141,d+.28,.009,.068,.006,0x5d5a55,0)
         const s=x<6?1:-1
         box(x+s*.136,y-.124,d+.44,.013,.139,.302,0x37383a,0)
         rod([x+s*.13,y-.13,d+.44],[x+s*.18,y-.13,d+.44],.047,0xb4e1fa,4)
       }
     }
   }
 }
}
// 葉柄の舟。茎を一本ずつ立体にせず、束の断面に沿う面へ茎の丸みを描く。
// 船縁の太い茎、両端の切り口、縄、帯金、横木だけは形にして輪郭を残す。
function palmBoat(m,x,y,z){
 const {sheet,tube,rod,lathe}=m
 const at=(t,s,h)=>{
   const b=Math.pow(Math.abs(t),2.6)
   return [x+1.785*t,y+.052+.235*b+h*(1-.12*b),z+s*(.385-.302*b)]
 }
 const shell=(t,a,o=1)=>at(t,o*Math.sin(a),.165-.165*o*Math.cos(a))
 const uv=(n,k,l,from=0)=>(i,j)=>[1024*l*i/n,1536*(1-(from+j/k))]
 // 外側の束、内底、内側の舷。茎の太さは約 25 mm。
 sheet(30,16,(i,j)=>shell(.985*(i/15-1),(j/8-1)*2.06),(i,j)=>[0xcfa56a,0xd9b277,0xc79a5e][(i+j)%3],27,(i,j)=>[1024*3.5*i/30,1536*(1-2*j/16)])
 sheet(26,2,(i,j)=>at(.9*(i/13-1),(j-1)*.7,.108),0xe3c48b,27,uv(26,2,3.2))
 for(const s of [-1,1]){
   sheet(28,1,(i,j)=>at(.95*(i/14-1),s*(.69+.11*j),.108+.135*j),0xb98a52,27,uv(28,1,3.4,.4))
   // 船縁に重なる太めの茎。長さと曲がりを少しずつ変える。
   for(const [a,h,r,c] of [[.8,.258,.018,0xd9b47a],[.87,.272,.021,0xc39257],[.94,.256,.019,0xe0be86],[.985,.222,.019,0xb9854c],[1.0,.184,.017,0xd2a768],[.76,.235,.015,0xa9763f]]){
     const e=.97-.05*Math.abs(Math.sin(a*37))
     tube(Array.from({length:14},(_,i)=>{const t=e*(i/6.5-1);return at(t,s*(a+.012*Math.sin(5*t+a*40)),h+.006*Math.sin(7*t+a*23))}),r,5,(i,k)=>k%3?c:0x9a6c3c,20)
   }
 }
 // 三本の横木と縄の結び、外側を巻く鋼の帯。
 for(const t of [-.5,.02,.5]){
   tube([at(t,-.86,.205),at(t,-.3,.197),at(t,.35,.203),at(t,.86,.205)],i=>.043+.004*Math.sin(i*9),9,0x6d4329,20)
   for(const s of [-1,1])for(let k=0;k<4;k++)m.hoop(at(t,s*(.66+k*.045),.203),.049,.0075,0,tau,6,k%2?0x9b6d3d:0x7d5029,20,2)
   const T=t+(t<0?-.035:.035)
   sheet(18,1,(i,j)=>{const a=(i/9-1)*2.12,p=shell(T+(j-.5)*.022,a,1.085);if(i<1||i>17)p[1]+=.03;return p},0xb8b2a6,14)
   for(const s of [-1,1])sheet(1,1,(i,j)=>{const p=at(T+(j-.5)*.022,s*(.93-.22*i),.302-.03*i);return p},0xb8b2a6,14)
 }
 // 両端。割れた葉柄の太い切り口を重ね、縄を幾重にも回して余りを垂らす。
 for(const s of [-1,1]){
   for(let k=0;k<13;k++){
     const a=k<7?(k-3)*.29:(k-10)*.31,h=k<7?.255-.03*Math.abs(k-3):.075+.02*Math.abs(k-10),l=1.01+.024*Math.sin(k*5.1)
     rod(at(s*.78,a*1.03,h-.01),at(s*l,a*1.28,h+.012*Math.sin(k*3)),.024,[0xa27a4e,0xc09a66,0x866040,0xb58a55][k%4],20,6,.034+.006*Math.sin(k*2.3))
   }
   for(let k=0;k<4;k++){
     const t=s*(.855+.0125*k)
     tube(Array.from({length:14},(_,i)=>{const a=tau*i/13;return at(t+.004*Math.sin(3*a+k),1.16*Math.cos(a),.15+.185*Math.sin(a))}),.0095,5,k%2?0x7b4d2a:0x93602f,20)
   }
   for(const e of [-1,1])tube(Array.from({length:7},(_,i)=>at(s*(.835+.08*i/6),e*(1.14-.38*i),.27+.035*Math.sin(i*.52))),.009,5,0x855329,20)
   const p=at(s*.87,-.95,.03)
   tube([p,add(p,[s*.012,-.05,-.018]),add(p,[s*.004,-.1,-.012]),add(p,[s*.02,-.15,-.02])].map(q=>[q[0],Math.max(q[1],y+.012),q[2]]),.007,5,0x7b4d2a,20)
 }
 for(const t of [-.42,.42])rod(at(t,0,-.05),at(t,0,.02),.05,0x2c2927,0,10)
}
// 2階。奥の舟と掲示、左の廊の香り、右の廊の織物、廊を仕切る薄い布。
function gallery(m,g){
 const {quad,box,beam,rod,sign,sheet,tube,hoop,lathe}=m
 sign([4.54,3.36,29.385],[8.09,3.36,29.385],1.77,trade)
 for(const h of [3.375,5.115]){
   rod([4.43,h,29.375],[8.2,h,29.375],.009,0x5b5650,8,6)
   for(const x of [4.62,5.75,6.9,8.02])box(x,h+(h>4?.022:-.022),29.372,.036,.045,.03,0x272523,26)
 }
 palmBoat(m,6.33,2.94,28.8)
 // 奥の壁の裾を洗う細い光。
 box(6.15,2.985,29.395,4.2,.014,.03,0xfbd7a1,4)
 // 左の窓側の壁に掛かる縦長の幕。紙面を寝かせて収めた図版なので、向きを起こして貼る。
 const wall=(y,d,o)=>[wallAt(-1,y,d)+o,y,d]
 quad(wall(3.3,25.92,.03),wall(3.3,26.53,.03),wall(5.05,26.53,.03),wall(5.05,25.92,.03),0xffffff,6,[460,1020,460,866,0,866,0,1020])
 for(const y of [3.3,5.05])rod(wall(y,25.88,.035),wall(y,26.57,.035),.008,0x5b5650,8,6)
 // 香り。板壁一枚に札二枚と球二つ。会期写真では手前から四枚目だけ札が奥側に付く。
 for(const [j,d0] of [23.505,20.775,18.045,15.315,12.585].entries()){
   const s=j===3?-1:1,D=o=>d0+s*o
   for(const [i,[o,y,O,Y]] of [[0,4.35,0,4.35],[.285,3.93,.19,4.03]].entries()){
     const n=2*j+i,c=4.55-.33*i,d=D(o),X=wallAt(-1,y,d)+.215,p=(a,h,b=0)=>[X+a,y+h,d+b]
     // 札は磨いた金属の薄板。傾いた壁に沿わせる。
     const lo=Math.min(D(-.29)-.14,D(-.29)+.14)
     m.onWall(-1,c-.1175,c+.1175,lo,lo+.28,.014,[640+n%3*128,1024+Math.floor(n/3)*106,127,105])
     // 球と細い首。底に粒、上下の環を縦の帯板でつなぎ、壁の丸座から腕で受ける。
     g.lathe(p(0,0),[0,1,0],[[.012,-.0825],[.046,-.069],[.071,-.043],[.083,0],[.077,.033],[.06,.058],[.038,.076],[.03,.092],[.03,.182],[.0335,.188]],16,0xc3d2d8,15)
     lathe(p(0,-.079),[0,1,0],[[.034,.004],[.026,.013],[.012,.021],[.002,.023]],12,n===0||n===8?0xecc478:n===6?0xe5cf8f:0xf3efe4,25)
     hoop(p(0,-.033),.081,.0035,-2.75,2.75,15,0xc6c2ba,14);hoop(p(0,.084),.035,.0035,-2.75,2.75,9,0xc6c2ba,14)
     tube([p(-.081,-.033),p(-.087,.004),p(-.077,.045),p(-.05,.075),p(-.036,.084)],.0045,5,0xc6c2ba,14)
     const base=[wallAt(-1,Y,D(O)),Y,D(O)]
     rod(add(base,[.004,0,0]),add(base,[.013,0,0]),.036,0x8f908d,14,14)
     for(let k=0;k<4;k++)rod(add(base,[.012,.019*Math.cos(tau*(k+.5)/4),.019*Math.sin(tau*(k+.5)/4)]),add(base,[.016,.019*Math.cos(tau*(k+.5)/4),.019*Math.sin(tau*(k+.5)/4)]),.004,0x55534f,8,6)
     rod(base,p(-.085,.004),.0055,0xb9b4aa,14,7)
   }
 }
 // 薄い布の仕切り。木の横棒から吊り、通り道を空けて寄せてある。
 const veil=(d,a,b,k)=>{
   const n=Math.round((b-a)*(k?12:34)),deep=k?.022:.05
   ;(k?g:m).sheet(n,2,(i,j)=>{const u=a+(b-a)*i/n;return [u+.012*Math.sin(j*2+i),3.02+j*1.15,d+deep*Math.sin(i*(k?.9:1.75))*(1-.22*j)]},k?0x8794a3:(i)=>i%3?0x55667a:0x465668,k?24:23)
   for(let i=0;i<=Math.round((b-a)*7);i++)hoop([a+(b-a)*i/Math.round((b-a)*7),5.335,d],.02,.0025,0,tau,6,0xb58a68,14,0)
 }
 for(const d of [22.14,16.68,11.22]){
   rod([wallAt(-1,5.35,d)+.1,5.35,d],[4.15,5.35,d],.013,0xc98f63,20,8)
   for(const x of [wallAt(-1,5.35,d)+.1,4.14])rod([x-.012,5.35,d],[x+.012,5.35,d],.03,0xb5744c,14,10)
 }
 veil(22.14,2.35,2.66,0);veil(16.68,3.82,4.1,0)
 veil(11.22,2.36,2.62,0);veil(11.22,4.0,4.1,0);veil(11.22,3.68,4.0,1);veil(11.22,3.6,3.69,0)
 // 右の廊の織物。窓側に連ねて吊り、幅の違う淡青・紺・灰緑を継ぐ。
 // 手前の一枚だけ写真の図柄を持つ。ほかの海の生き物の図柄は写さず、地の色と襞にとどめる。
 const cloth=(a,b,kind,col,uv)=>{
   const n=Math.max(4,Math.round((b-a)*9))
   sheet(n,2,(i,j)=>{const d=a+(b-a)*i/n,y=3.0+j*1.19;return [wallAt(1,4.2,d)-.3+.034*Math.sin(d*17+.6*j)+.014*Math.sin(d*41),y,d]},col,kind,uv&&((i,j)=>uv(i/n,j/2)))
 }
 cloth(9.5,12.6,7,0xffffff,(t,v)=>[510*(1-t),781-470*v])
 for(const [a,b,c] of [[12.95,13.5,0x9fb0b2],[13.5,14.08,0x2a2646],[14.08,14.72,0x8c9d96],[14.72,15.26,0x312a4c],[15.26,15.9,0xa7b6b4],[16.3,16.9,0x8c9d96],[16.9,17.5,0x2a2646],[17.5,18.2,0x9fb0b2],[18.2,18.75,0x312a4c],[18.75,19.45,0x8c9d96]])cloth(a,b,23,c)
 tube([[wallAt(1,4.2,9.45)-.3,5.4,9.45],[wallAt(1,4.2,19.5)-.3,5.4,19.5]],.012,6,0x57524c,8)
 // 上の階段の脇にある消火器と赤い受け皿。
 lathe([3.98,2.945,9.86],[0,1,0],[[.02,0],[.14,.004],[.14,.02],[.07,.03],[.07,.36],[.058,.4],[.03,.425],[.026,.45],[.002,.46]],16,0xb4141c,26)
 beam([3.98,3.41,9.8],[3.98,3.43,9.94],.03,.018,0x26241f,26)
 tube([[3.98,3.4,9.86],[4.05,3.38,9.9],[4.06,3.25,9.92],[4.045,3.08,9.91]],.009,6,0x24221f,26)
}
// 3階の奥。壁から離れて部屋の中央に並ぶ三つの硝子ケースと、奥の壁の掲示。
function pearls(m,g){
 const {quad,box,beam,rod,sign,sheet,tube,lathe,hoop}=m
 const line=(a,b,r=.002,col=0xb9b2a6)=>rod(a,b,r,col,14,4,r,false)
 sign([4.54,6.24,29.385],[8.09,6.24,29.385],1.77,pearl)
 for(const h of [6.255,7.995]){
   rod([4.43,h,29.375],[8.2,h,29.375],.009,0x5b5650,8,6)
   for(const x of [4.62,5.75,6.9,8.02])box(x,h+(h>7?.022:-.022),29.372,.036,.045,.03,0x272523,26)
 }
 // 掲示の左にある消火設備の扉。赤い札の字は一部しか写らないため地だけを置く。
 for(const x of [3.86,4.44])box(x,6.58,29.405,.008,1.3,.012,0xaaa297,0)
 for(const y of [5.93,7.23])box(4.15,y,29.405,.58,.008,.012,0xaaa297,0)
 rod([4.27,7.08,29.41],[4.27,7.08,29.37],.052,0xc92022,26,16);rod([4.27,7.08,29.371],[4.27,7.08,29.362],.03,0xff5a50,4,12)
 rod([4.02,7.08,29.41],[4.02,7.08,29.395],.055,0xcfc9bf,26,16)
 box(4.17,6.85,29.402,.26,.085,.012,0xb91d22,26)
 const Z=27.62,T=6.64
 for(let i=0;i<3;i++){
   const x=4.95+1.36*i,H=i===2?7.2:7.92
   box(x,6.212,Z,1.13,.74,.72,0xd9b27f,28)
   box(x,6.609,Z,1.15,.058,.74,pale,2)
   box(x,5.836,Z,1.06,.032,.66,0x4b3a2c,0)
   g.box(x,(H+T)/2,Z,1.14,H-T,.73,0xd3e4e8,5)
   for(const z of [Z-.365,Z+.365])for(const s of [-1,1]){
     box(x+.57*s,(H+T)/2,z,.008,H-T,.008,0x537773,8)
     box(x+.5*s,T+.028,z,.06,.05,.018,0xc4bbaa,14)
   }
   if(i!==2){
     box(x,H+.034,Z,1.18,.068,.77,0xa57d52,2)
     for(const u of [-.36,0,.36])rod([x+u,H-.001,Z-.1],[x+u,H-.004,Z-.1],.034,0xfff2d7,4,10)
   }
   // 手前の斜めの札。天然真珠とタワッシュは題まで、採取道具は字群だけが読める。
   const card=(t,a)=>[x+t,T+.012+.15*a,Z-.325+.075*a],r=[[768,1395,187,52],[768,1342,187,52]][i]
   quad(card(-.29,0),card(.29,0),card(.29,1),card(-.29,1),white,6,r?[r[0],r[1]+r[3],r[0]+r[2],r[1]+r[3],r[0]+r[2],r[1],r[0],r[1]]:[959,790,959,1017,1020,1017,1020,790])
   quad(card(-.29,0),card(.29,0),[x+.29,T,Z-.25],[x-.29,T,Z-.25],0xaeb0ab,26)
 }
 const hash=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
 // 採取道具。細い棒で浮かせた貝四つ、反りの違う小刀三つ、革の指当てを着けた手型と鼻栓。
 {
   const X=4.95
   const shell=(x,y,w,h,kind,tone)=>{
     line([x,T,Z+.17],[x,y-h*.3,Z+.17],.003)
     sheet(30,6,(i,j)=>{
       const a=tau*i/30,q=j/6,c=(Math.cos(a)+1)/2
       const X0=kind===1?.3+.7*Math.pow(c,.55):kind===2?.6+.42*c+.1*Math.sin(a):.9+.1*c
       const rib=kind===0?.007*Math.cos(a*15)*q:.004*Math.sin(q*21+3*c)
       const lean=kind===2?.12*w*(1-c)*q:0
       return [x+w/2*q*X0*Math.sin(a)+lean,y+h/2*q*Math.cos(a)*(kind===0&&c<.12?.9:1),Z+.15-(.055*(1-q*q)+rib)*w/.26]
     },tone,30,(i,j)=>[512+85*j*Math.sin(tau*i/30),768-128*j*Math.cos(tau*i/30)])
   }
   shell(X-.235,T+.5,.27,.28,0,0x9a8a69)
   shell(X+.045,T+.53,.215,.4,1,0x35302c)
   shell(X+.3,T+.49,.3,.31,2,0x24211f)
   shell(X-.07,T+.32,.145,.16,0,0xb98f86)
   for(const [k,[a,b,y,yy]] of [[-.42,-.005,.245,.155],[-.485,-.02,.17,.08],[-.5,-.045,.09,.02]].entries()){
     const z=Z-.02-.08*k,p=t=>[X+a+(b-a)*t,T+.03+y+(yy-y)*t+.02*Math.sin(t*4.2+k)+(t<.18?(.18-t)*.32:0),z]
     sheet(9,1,(i,j)=>{const t=.55*i/9,q=p(t);q[1]+=(j-.5)*.036*Math.min(1,.25+t*3.2);return q},0x5b4a3c,8)
     tube(Array.from({length:7},(_,i)=>p(.52+.48*i/6)),t=>.015+.007*t,8,[0x7a5b41,0x6b4d36,0xa06d3e][k],20)
     for(const t of [.3,.8])line([p(t)[0],T,z],p(t),.0025)
   }
   const hand=[X+.215,T+.2,Z-.09],q=(a,b,c=0)=>[hand[0]+a,hand[1]+b,hand[2]+c]
   for(const c of [-.007,.007])quad(q(-.07,-.03,c),q(.075,-.045,c),q(.085,.07,c),q(-.09,.075,c),0xc9bd98,26)
   for(const c of [-.007,.007])quad(q(-.07,-.03,c),q(.075,-.045,c),q(.02,-.1,c),q(.0,-.1,c),0xc0b48f,26)
   line([hand[0],T,hand[2]],q(0,-.08),.003)
   for(const [a,b,A,B,s,col] of [[-.078,.07,-.118,.145,1,0x5d4b3e],[-.035,.075,-.055,.19,1.05,0x744229],[.018,.075,.02,.19,1.05,0x5a4a40],[.062,.068,.09,.15,1,0x4f3f37],[.078,-.005,.13,.055,1.1,0x3e302a]]){
     beam(q(a,b),q(A,B),.03,.013,0xc9bd98,26)
     const d=unit([A-a,B-b,0]);lathe(q(A-d[0]*.035,B-d[1]*.035),d,[[.021,0],[.025,.012],[.025,.045],[.018,.063],[.004,.07]].map(([r,h])=>[r*s,h*s]),10,(i,j)=>hash(i,j+a*90)>.6?0x8a705c:col,26)
   }
   for(const [a,b] of [[.09,.2],[.33,.16]]){
     line([X+a,T,Z-.17],[X+a,T+b,Z-.17],.0025)
     for(const s of [-1,1])tube([[X+a+s*.004,T+b,Z-.175],[X+a+s*.012,T+b-.035,Z-.178],[X+a+s*.03,T+b-.085,Z-.18]],t=>.008-.004*t,6,0xe4dac0,26)
     tube(Array.from({length:12},(_,i)=>[X+a+.012*Math.sin(i*1.3)+(i>7?(i-7)*.014:0),Math.max(T+.004,T+b-.02-i*.026),Z-.185-.004*i]),.0022,4,0xe9e4d6,26)
   }
 }
 // 商人タワッシュの道具。環状の鋼の台に天秤・分銅・玉、後ろに三つのふるい、左右に真鍮の匙。
 {
   const X=6.31,ring=T+.17
   for(const [r0,r1,y] of [[.155,.3,ring],[.155,.3,ring-.006]])sheet(44,1,(i,j)=>{const a=tau*i/44,r=j?r1:r0;return [X+r*Math.sin(a),y,Z+r*.94*Math.cos(a)]},0xbcbab5,14)
   for(const r of [.155,.3])sheet(44,1,(i,j)=>{const a=tau*i/44;return [X+r*Math.sin(a),ring-.006*j,Z+r*.94*Math.cos(a)]},0xd6d4cf,14)
   for(const a of [.6,2.2,4.1,5.6])rod([X+.27*Math.sin(a),T,Z+.25*Math.cos(a)],[X+.27*Math.sin(a),ring,Z+.25*Math.cos(a)],.005,0xb5b2ab,14,6)
   for(const [k,x] of [-.23,0,.235].entries()){
     const c=[X+x,T+.44,Z+.2],ax=unit([-x*.35,.5,-.86]),u=unit(cross(ax,[0,1,0])),v=cross(ax,u)
     line([X+x,T,Z+.24],add(c,ax,-.05),.003)
     lathe(c,ax,[[.0,-.048],[.05,-.047],[.073,-.033],[.081,0],[.084,.012],[.079,.012],[.07,-.03],[.0,-.043]],22,(i)=>i<4?0x5b3d2c:[0x9a7458,0x7d5a44,0x8a6249][k],8)
     // 底の孔は、目の細かさの違いが分かる大きさだけ。
     if(k)for(let i=0;i<(k===2?37:55);i++){const r=(k===2?.0098:.0079)*Math.sqrt(i),t=i*2.39996,s=k===2?.0042:.0017,o=add(add(add(c,ax,-.0412+.186*r),u,r*Math.cos(t)),v,r*Math.sin(t))
       quad(add(add(o,u,-s),v,-s),add(add(o,u,s),v,-s),add(add(o,u,s),v,s),add(add(o,u,-s),v,s),k===2?0xe9e3d6:0xcab9a2,26)}
   }
   rod([X-.005,T,Z],[X-.005,T+.7,Z],.0045,0xa9a49b,14,7)
   beam([X-.115,T+.585,Z],[X+.11,T+.595,Z],.007,.009,0x5b5751,8)
   for(const [s,y] of [[-1,.335],[1,.315]]){
     const c=[X+s*.095,T+y,Z-.02]
     lathe(c,[0,1,0],[[.002,-.024],[.022,-.02],[.036,-.004],[.038,.003],[.033,-.002],[.018,-.016],[.002,-.019]],16,(i)=>i<4?0x6c4a3a:0xa8443a,8)
     for(let i=0;i<3;i++){const a=tau*i/3;rod([X+s*.112,T+.588,Z],[c[0]+.036*Math.sin(a),c[1]+.003,c[2]+.036*Math.cos(a)],.0013,s<0?0xc6493c:[0xd3b13e,0x4a62a8,0xc6493c][i],26,4,.0013,false)}
   }
   // 多面に削った黒い分銅と、琥珀色・乳白の玉。
   for(const [x,z,r] of [[-.215,-.06,.023],[-.175,-.105,.021],[-.225,.075,.021],[-.18,.125,.019],[-.165,-.17,.018]])lathe([X+x,ring+r*.86,Z+z],unit([.2,1,.15]),[[.35*r,-.85*r],[.93*r,-.36*r],[.93*r,.36*r],[.35*r,.85*r],[0,.86*r]],5,(i,j)=>(i+j)%2?0x4c443a:0x37312a,8)
   for(const [x,z,r,c] of [[.185,-.02,.028,0xd9962f],[.225,-.075,.026,0xe6dc9e],[.175,-.1,.021,0xb87d22],[.15,-.165,.02,0xe9e0b4],[.21,.045,.018,0xe2b65a]])lathe([X+x,ring+r,Z+z],[0,1,0],Array.from({length:8},(_,i)=>[r*Math.sin(Math.PI*i/7),-r*Math.cos(Math.PI*i/7)]),14,c,26)
   // 右奥の蓋付きの木箱と丸い缶。
   box(X+.17,ring+.028,Z+.17,.13,.055,.055,0x4d382b,2);box(X+.17,ring+.075,Z+.195,.13,.05,.008,0x5c4433,2)
   rod([X+.075,ring,Z+.21],[X+.075,ring+.04,Z+.21],.045,0xa59c90,8,16)
   for(const s of [-1,1]){
     // 口に向かって広がる匙。両縁を立て、手前へ傾ける。
     line([X+s*.4,T,Z+.02],[X+s*.4,T+.2,Z+.02],.004)
     sheet(7,6,(i,j)=>{const t=i/7,a=j/3-1,w=.05+.045*t*t;return [X+s*.4+a*w,T+.265-.09*t+.045*Math.pow(Math.abs(a),4)*(1-.35*t),Z+.12-.23*t]},(i,j)=>j===0||j===6?0x6e6440:0x9b8d5b,8)
   }
 }
 // 天然真珠。赤い布の開いた口に種真珠を満たし、大粒を一つ載せる。
 {
   const X=7.67,edge=[[-200,-127],[-30,-240],[95,-150],[230,-187],[250,-80],[165,-30],[357,173],[95,286],[-305,293],[-200,60],[-255,0],[-175,-55]].map(([x,z])=>[Math.atan2(x,-z),Math.hypot(x,z)*.00112]).sort((a,b)=>a[0]-b[0])
   const reach=a=>{
     while(a>Math.PI)a-=tau
     let i=edge.findIndex(e=>e[0]>a);if(i<0)i=0
     const q=edge[i],p=edge[(i+edge.length-1)%edge.length],w=(q[0]-p[0]+tau)%tau,t=((a-p[0]+tau)%tau)/w
     // 角の間は直線の縁。
     const x0=p[1]*Math.sin(p[0]),z0=p[1]*Math.cos(p[0]),x1=q[1]*Math.sin(q[0]),z1=q[1]*Math.cos(q[0]),D=(z1-z0)*Math.sin(a)-(x1-x0)*Math.cos(a)
     return Math.abs(D)<1e-6?p[1]+(q[1]-p[1])*t:(x0*(z1-z0)-z0*(x1-x0))/D
   }
   const at=(i,j)=>{
     const a=tau*i/72,v=j/6,R=Math.max(.15,Math.min(.44,reach(a))),r=.104+(R-.104)*v
     const lift=.052*Math.pow(1-v,1.5)*(.72+.28*Math.sin(5*a+.7))+.021*Math.sin(Math.PI*v)*(.5+.5*Math.sin(7*a+1.6*v))
     return [X+r*Math.sin(a),T+.007+lift,Z+.05+r*Math.cos(a)]
   }
   sheet(72,6,at,(i,j)=>j===6?0xa50f24:(i+j)%2?0xce1730:0xd61c35,23)
   sheet(72,1,(i,j)=>{const p=at(i,0);if(!j)p[1]=T+.012;return p},0x8f0d20,23)
   sheet(24,3,(i,j)=>{const a=tau*i/24,r=.106*j/3;return [X+r*Math.sin(a),T+.036-.011*(j/3)**2,Z+.05+r*Math.cos(a)]},0xf6e3bd,25)
   const pearl=(x,z,r)=>lathe([X+x,T+.034+r*.8,Z+.05+z],[0,1,0],Array.from({length:7},(_,i)=>[r*Math.sin(Math.PI*i/6),-r*Math.cos(Math.PI*i/6)]),12,0xfffaf0,26)
   pearl(.018,-.008,.0115)
   for(let i=0;i<7;i++)pearl(.07*Math.sin(i*2.4)*(.5+.07*i),.07*Math.cos(i*2.4)*(.5+.07*i),.0045+.0008*(i%3))
 }
}
// 縦帆船の模型。長手を廊に沿わせ、奥を舳先とする。外板は曲面、甲板・手摺・帆桁・索だけを形で足す。
function dhow(m,s,base,d0,out,L,{sail,masts=1,flag=1,tone=0}={}){
 const {sheet,tube,rod,box,quad}=m
 const X=h=>wallAt(s,h,d0)-s*out,k=L/1.5
 const top=t=>k*(.235+(t>0?.2*t*t:.085*t*t)),keel=t=>k*(t>.2?.24*Math.pow((t-.2)/.8,1.7):t<-.75?.05*(-t-.75)*4:0)
 const half=t=>k*.155*(t>0?Math.pow(Math.max(0,1-Math.pow(t,2.3)),.75):1-.32*Math.pow(-t,3))
 const at=(t,v,o=1)=>{
   const a=Math.abs(v)
   return [X(base)+Math.sign(v)*o*half(t)*Math.sin(Math.PI/2*Math.pow(a,.72)),base+keel(t)+(top(t)-keel(t))*Math.pow(a,1.75),d0+L/2*t*(t>0?1+.05*a:1)]
 }
 const hull=[[0x5a2816,0x6d331c,0x7a3b20],[0x8a5128,0x9c6233,0xa86c3a]][tone]
 sheet(18,12,(i,j)=>at(i/9-1,j/6-1),(i,j)=>Math.abs(j-6)<4?0xded6c4:hull[Math.abs(j-6)%3],20)
 quad(at(-1,-1),at(-1,1),at(-1,.45),at(-1,-.45),hull[1],20)
 sheet(14,1,(i,j)=>{const t=i/7-.98,p=at(t,j?.86:-.86,.97);p[1]=base+top(t)-.045*k;return p},0xb0793f,2)
 for(const v of [-1,1]){
   tube(Array.from({length:13},(_,i)=>{const p=at(i/6-1,v,1.02);p[1]+=.006;return p}),.008*k,5,0x4a2012,20)
   tube(Array.from({length:9},(_,i)=>{const p=at(-.98+i*.1,v);p[1]+=.05*k;return p}),.0045*k,4,0x6b321b,20)
   for(let i=0;i<9;i++){const p=at(-.98+i*.1,v);rod(p,add(p,[0,.05*k,0]),.003*k,0x6b321b,20,4,.003*k,false)}
 }
 // 舳先の長い水押し、舵、黒い台。
 const bow=at(1,0);tube([at(.9,0),add(bow,[0,.02,.02]),add(bow,[0,.1*k,.12*k])],i=>k*(.014-.004*i),6,0x4a2012,20)
 box(X(base),base-.028,d0-.02*L,.05*k,.03,L*.46,0x2a2523,26)
 const line=(a,b,r=.0022,c=0xe9e1cf)=>rod(a,b,r,c,26,4,r,false)
 const c=X(base),ends=masts>1?[.12,-.42]:[.06]
 for(const [i,t] of ends.entries()){
   const z=d0+t*L/2,h=(sail?.92:i?.52:.74)*k,foot=[c,base+.17*k,z],tip=[c,Math.min(8.2,base+h+.2*k),z+.05*k]
   rod(foot,tip,.012*k,0x7b4a29,20,7,.007*k)
   if(!sail){
     // 帆を巻いた長い帆桁。
     const a=[c+.03,foot[1]+(tip[1]-foot[1])*.42,z-.36*k],b=[c+.03,foot[1]+(tip[1]-foot[1])*.64,z+.4*k]
     tube([a,add(shift(a,b),[0,-.012,0]),b],.0075*k,5,0x7b4a29,20)
     tube(Array.from({length:9},(_,j)=>add(add(a,diff(b,a),.08+.84*j/8),[.004,-.017*k,0])),j=>k*(.017+.006*Math.sin(j*19)),6,0xe9e0ca,23)
   }
   for(const [e,v] of [[-.55,1],[-.55,-1],[-.3,1],[.35,1],[.35,-1],[.78,0]])line(add(tip,[0,-.02,0]),at(Math.max(-.95,Math.min(.95,t+e)),v))
 }
 if(sail){
   // 三角帆。帆桁から下の隅へ張り、風を受けた膨らみと皺を付ける。
   const A=[c+.02,8.17,d0-.56*k],B=[c+.02,base+.36*k,d0+.62*k],D=[c+.05,base+.3*k,d0-.33*k]
   tube([add(A,[0,.03,-.05]),shift(A,B),add(B,[0,-.02,.04])],.009,6,0x6d4025,20)
   sheet(12,8,(i,j)=>{
     const a=add(A,diff(B,A),i/12),t=j/8,p=add(a,diff(D,a),t)
     return add(p,[.17*Math.sin(Math.PI*i/12)*Math.sin(Math.PI*Math.min(1,t*.86+.07))+.007*Math.sin(i*2.1+j*1.7),-.035*Math.sin(Math.PI*i/12)*t,0])
   },(i,j)=>(i+j)%3?0xe8d9b4:0xdfcda3,23)
 }
 if(flag){
   const p=add(at(-1,0),[0,top(-1)-.02,0]),q=add(p,[0,.2*k,-.13*k]);rod(p,q,.004,0x6b321b,20,5)
   const f=(a,b)=>[q[0]+.006*Math.sin(a*7),q[1]-.1*k*b-.02*a,q[2]-.004-.15*k*a]
   quad(f(0,0),f(.35,0),f(.35,1),f(0,1),0xf1efeb,26)
   for(let i=0;i<5;i++)quad(f(.35,i/5),f(.24,(i+.5)/5),f(.24,(i+.5)/5),f(.35,(i+1)/5),0xc4132c,26)
   quad(f(.35,0),f(1,0),f(1,1),f(.35,1),0xc4132c,26)
 }
}
// 3階の両側の廊。左は海と手仕事、右は楽器と写真の幕。窓の中柱と板壁に交互に取り付く。
function exhibits(m,g){
 const {quad,box,beam,rod,sheet,tube,lathe,disc,hoop,onWall}=m
 // 壁からの張り出し o、高さ y、奥行 d で位置を決める。
 const L=(o,y,d)=>[wallAt(-1,y,d)+o,y,d],R=(o,y,d)=>[wallAt(1,y,d)-o,y,d]
 const pin=(f,y,d,o,r=.005)=>{const a=f(.0,y,d);rod(a,f(.012,y,d),.026,0x8f8a82,14,7);rod(a,f(o,y,d),r,0x8f8a82,14,4,r,false)}
 const note=(s,y,d,h=.27,w=.165)=>onWall(s,y,y+h,d-w/2,d+w/2,.016,[640,1130,127,105])
 // ---- 左の廊 ----
 // 丸木の小舟。白い帯二本で窓をまたいで吊り、上に向きの違う櫂を二本。
 {
   const hull=(t,v)=>{
     const a=Math.abs(t),w=.2*Math.pow(1-Math.pow(a,3.4),.6)+.008,b=6.52+.27*Math.pow(a,4),e=6.97+.075*t*t
     return [L(.34,6.8,3.94)[0]+w*Math.sin(v*Math.PI/2),e-(e-b)*Math.pow(Math.cos(v*Math.PI/2),.62),3.94+1.5*t]
   }
   sheet(22,10,(i,j)=>hull(i/11-1,j/5-1),(i,j)=>[0x4d2517,0x5b2d1b,0x673520][(i*2+j)%3],20)
   for(const v of [-1,1])tube(Array.from({length:15},(_,i)=>add(hull(i/7-1,v),[0,.004,0])),.014,5,0x3f2014,20)
   for(const t of [-.45,.42])sheet(10,1,(i,j)=>{const p=hull(t+(j-.5)*.022,i/5-1);return [p[0]+.006*Math.sign(i-5),p[1]-.006,p[2]]},0xe2dccd,26)
   box(L(.34,6.8,3.94)[0]+.09,6.83,2.68,.012,.07,.07,0xd9b583,26)
   for(const [y,s] of [[7.74,1],[7.4,-1]]){
     const p=t=>L(.13,y,3.94+t*s)
     tube([p(-1.22),p(.1),p(.98)],.021,7,0x8a5630,20)
     sheet(6,2,(i,j)=>{const t=.93+.4*i/6,w=.075*(i<1?.45:i>5?.82:1);return add(p(t),[.012*(1-Math.abs(j-1)),(j-1)*w,0])},0x7a4526,20)
     tube(Array.from({length:4},(_,i)=>p(.05+.05*i)),.026,7,0xc09a62,20)
     for(const t of [-.75,.72])pin(L,y-.03,3.94+t*s,.14)
   }
 }
 note(-1,6.72,5.07)
 dhow(m,-1,6.86,6.67,.34,1.5,{sail:1})
 dhow(m,-1,6.02,6.67,.5,1.72,{masts:2,tone:1})
 dhow(m,-1,6.86,9.4,.36,1.4,{masts:2,tone:1})
 for(const [d,y] of [[6.67,6.83],[9.4,6.83]])for(const t of [-.3,.3])rod(L(0,y,d+t),L(.36,y,d+t),.008,0x8f8a82,14,6)
 for(const t of [-.28,.28])rod([L(.5,5.83,6.67+t)[0],5.83,6.67+t],[L(.5,5.83,6.67+t)[0],6.0,6.67+t],.012,0x4a4640,8,7)
 // 板壁。皮を張った丸い袋形の道具三つ、細い工具、下げ振り、木の台。
 for(const [i,y] of [7.6,7.07,6.54].entries()){
   const tilt=[-.12,-.08,.1][i]
   sheet(24,4,(a,b)=>{
     const t=tau*a/24,q=b/4,c=Math.cos(t),r=c<-.72?1+.62*Math.pow((-c-.72)/.28,1.3):1
     const z=.145*q*r*Math.sin(t)*(c<-.72?.55:1),h=.155*q*r*c
     return add(L(.05+.055*(1-q*q),y+h,7.86+z+tilt*h),[0,0,0])
   },(a,b)=>b===4?0x9c7b4c:(a+b)%2?0xc7a878:0xbd9c69,26)
   pin(L,y+.05,7.86,.06)
 }
 for(let i=0;i<6;i++){const d=8.09+i*.043,y=7.62-.012*i;rod(L(.04,y,d),L(.04,y-.1-.03*(i%2),d),.008+.004*(i%3===0),0x4d2f1e,20,6);rod(L(.04,y-.1-.03*(i%2),d),L(.04,y-.21,d),.004,0x3a3531,8,5)}
 for(const [d,y] of [[8.1,7.03],[8.13,6.9]])lathe(L(.05,y,d),[0,1,0],[[.002,-.05],[.022,-.012],[.024,.012],[.01,.026],[.006,.05]],10,0x4a3a30,8)
 note(-1,6.78,8.3)
 box(L(.06,6.42,8.15)[0],6.42,8.15,.07,.3,.12,0x8b6238,2);for(const y of [6.33,6.5])rod(L(.1,y,8.02),L(.1,y,8.28),.014,0x7b5530,20,7)
 // 板壁。太い綱の輪、繊維の束、細い綱、黒い木の浮きを連ねた二本。
 for(let k=0;k<5;k++)tube(Array.from({length:17},(_,i)=>{const a=tau*i/16;return L(.05+.016*k+.01*Math.sin(3*a),7.63+.29*Math.cos(a)-.012*k,10.66+(.075+.012*k)*Math.sin(a)*(1-.25*Math.cos(a)))}),.0125,5,(i)=>i%2?0x8c6b45:0x6f5232,20)
 for(let k=0;k<20;k++){const a=(k/19-.5)*2.3;tube([L(.05,7.3,10.66),L(.09+.02*(k%3),7.31,10.66+.05*a),L(.08+.02*(k%2),7.22,10.66+.12*a),L(.07,7.02-.04*(k%4),10.66+.135*a)],.0085,4,k%3?0x6d4b2c:0x583a21,20)}
 for(let k=0;k<3;k++)tube(Array.from({length:17},(_,i)=>{const a=tau*i/16;return L(.05+.013*k,6.79+.125*Math.cos(a),10.64+.055*Math.sin(a))}),.009,5,0x7a5a38,20)
 for(const [d,n,y] of [[10.62,6,6.56],[10.74,7,6.62]]){
   tube([L(.06,6.75,10.66),L(.08,y+.05,d),L(.08,y-n*.052,d)],.007,5,0x7a5a38,20)
   for(let i=0;i<n;i++)lathe(L(.09,y-i*.054,d),[.05*Math.sin(i),1,.12*Math.sin(i*2)],[[.02,-.024],[.052,-.022],[.057,0],[.052,.022],[.02,.024]],8,i%2?0x35271e:0x43301f,20)
 }
 note(-1,6.85,10.93)
 // 板壁の足元に置いた編みの箱。
 {
   const o=[L(.32,5.95,10.7)[0],6.13,10.7]
   box(...o,.36,.34,.56,0x6d5138,26);box(o[0],o[1]+.185,o[2],.38,.03,.58,0x3f3127,26)
   for(let i=0;i<8;i++){box(o[0]+.183,o[1],o[2]-.245+i*.07,.006,.33,.03,0xcbb997,26);if(i<5){box(o[0]+.187,o[1]-.13+i*.065,o[2],.006,.028,.55,i%2?0xb9a582:0x4a3a2c,26);for(const s of [-1,1])box(o[0]-.14+i*.07,o[1],o[2]+s*.283,.03,.33,.006,0xcbb997,26)}}
   for(const a of [-1,1])for(const b of [-1,1])rod([o[0]+a*.15,5.82,o[2]+b*.24],[o[0]+a*.15,5.97,o[2]+b*.24],.008,0x6e6a63,8,6)
 }
 // 大きな編み盆と、後ろ下に重なる茶の盆。
 {
   const tray=(o,y,d,r,c)=>{const up=unit([-.12,1,0]);disc(L(o,y,d),[0,0,1],up,r,40,c,29);sheet(40,1,(i,j)=>{const a=tau*i/40;return add(add(L(o-.02*j,y,d),[0,0,1],r*(1+.012*j)*Math.cos(a)),up,r*(1+.012*j)*Math.sin(a))},c,26);pin(L,y,d,o)}
   tray(.16,6.42,12.36,.36,0xa58860);tray(.24,7.2,12.05,.49,0xd6c4a0)
 }
 // 板壁。木型と鍛冶の道具、銀の鞘の剣二振り、短刀、房、珈琲の注ぎ器二つ。
 {
   const at=(x,y,o=.05)=>L(o,8.2-(y-10)*.0036,13.495+(x-1780)*.0036),dark=0x3b2a20
   for(const [x,y,l] of [[1677,18,.42],[1701,22,.27]])rod(at(x,y),add(at(x+4,y),[0,-l,0]),.032,0x6a4029,20,9,.017)
   for(const [x,y,s] of [[1742,60,.11],[1788,64,.07],[1833,80,.05],[1862,85,.075]])box(...at(x,y),s*.8,s,s,dark,20)
   for(let i=0;i<6;i++){box(...at(1727+i*7.5,105),.03,.085,.019,i%2?dark:0x553a28,20);const a=at(1700+(i%3)*17,140+Math.floor(i/3)*24);box(...a,.05,.052,.05,0x2f2621,20)}
   for(const x of [1804,1818])rod(at(x,95),at(x,140),.006,0x6f665b,8,6)
   {const c=at(1771,165,.05);lathe(c,[1,0,0],[[.03,-.018],[.062,-.018],[.066,0],[.062,.018],[.03,.018]],14,0x2d2622,8)}
   for(let i=0;i<4;i++){const x=1800+i*9;for(const s of [-1,1])tube([at(x-s*2,150),at(x,166),at(x+s*4,200)],.0045,5,0x34302c,8)}
   beam(at(1838,143),at(1856,143),.035,.035,0x5b3a26,20);for(const x of [1845,1862,1874])rod(at(x,135),at(x,205),.008,x>1850?0x34302c:0x6a4029,20,6)
   // 反りのある鞘と黒い柄。
   for(const [y,c] of [[0,0x85807a],[50,0x7c1f33]]){
     const p=t=>at(1660+240*t,183+y+58*Math.sin(t*1.95)-(t>.86?(t-.86)*40:0),.09)
     tube(Array.from({length:13},(_,i)=>p(.8*i/12)),t=>.0165+.007*t,8,0xd6d2c7,8)
     tube([p(.8),p(.88),p(.96),add(p(1),[0,-.03,.004])],.012,7,0x201c1b,26)
     rod(add(p(.815),[0,.045,0]),add(p(.815),[0,-.045,0]),.008,0xd6d2c7,14,6)
     tube(Array.from({length:7},(_,i)=>add(p(.42+.34*i/6),[.02,.012+.006*Math.sin(i*2),0])),.009,5,c,20)
     for(const t of [.42,.62])lathe(p(t),[1,0,0],[[.026,-.01],[.03,.012],[.002,.024]],10,0xe2ded3,14)
     pin(L,p(.2)[1],p(.2)[2],.08);pin(L,p(.75)[1],p(.75)[2],.08)
   }
   for(const [x,y,s] of [[1718,300,1],[1760,330,.95]]){
     const q=(a,b,o=0)=>add(at(x,y,.075+o),[0,-b*s,a*s])
     tube([q(0,0),q(0,.05),q(.002,.1)],t=>[.026,.013,.022][Math.round(t*2)],9,0xd2cec4,14)
     tube([q(.002,.1),q(.002,.17),q(-.008,.215),q(-.045,.25),q(-.095,.258),q(-.125,.245)],t=>.028-.012*t,9,(i)=>i===2?0x6c6962:0xd8d4ca,14)
     for(const a of [-.035,.03])hoop(q(a,.175,.02),.016,.004,0,tau,10,0xc7c3b8,14,0)
     pin(L,q(0,.06)[1],q(0,.06)[2],.07)
   }
   for(const [x,y,l,c] of [[1779,285,.17,0x23304f],[1789,292,.34,0x6b1428],[1797,300,.33,0x7a1a30]]){
     tube([at(x-4,262),at(x,y)],.004,4,c,23)
     lathe(at(x,y),[0,-1,0],[[.006,0],[.016,.012],[.009,.03],[.017,.05],[.011,.07],[.02,.085],[.03,l]],10,(i,j)=>j%2?c:c&0xfefefe,23)
   }
   note(-1,8.2-(383-10)*.0036,13.765);note(-1,6.0,13.72,.1,.075)
   for(const [x,y,h] of [[1732,600,.6],[1862,580,.8]]){
     const o=at(x,y,.17),s=h/.8,p=(a,b,c=0)=>add(o,[c*s,b*s,a*s]),metal=0x6d5644
     lathe(o,[0,1,0],[[.02,0],[.125,.0],[.132,.02],[.115,.08],[.078,.19],[.06,.3],[.058,.42],[.066,.44],[.068,.46],[.05,.5],[.024,.53],[.016,.57],[.022,.6],[.012,.63],[.02,.66],[.012,.74],[.001,.8]].map(([r,b])=>[r*s,b*s]),14,(i)=>i%4===3?0x8c7258:metal,8)
     for(const b of [.31,.35,.39])hoop(p(0,b),.062*s,.006*s,0,tau,16,0x8c7258,8)
     tube([p(-.055,.45),p(-.12,.47),p(-.165,.4),p(-.15,.27),p(-.09,.17)],.011*s,6,metal,8)
     tube([p(.05,.35),p(.1,.42),p(.16,.45),p(.235,.41)],t=>s*(.036-.026*t),7,metal,8)
     pin(L,p(0,.36)[1],p(0,.36)[2],.12)
   }
 }
 // 黒い鍋。蓋付き、縁のある小鍋、傾けた大鍋。
 for(const [y,d,r,a,o] of [[7.62,14.8,.15,[.9,.1,.2],.24],[7.1,14.9,.17,[.15,1,0],.26],[6.4,14.86,.27,[.86,.5,.1],.36]]){
   lathe(L(o,y,d),a,[[.002,-.36*r/.3*.8],[r*.6,-.3*r/.3*.8],[r*.92,-.14*r/.3],[r,0],[r*1.06,.008],[r*.97,.008],[r*.55,-.2*r/.3]],16,0x2a2a2b,8);pin(L,y,d,o-.05)
   for(const s of [-1,1])hoop(add(L(o,y,d),[0,0,s*r*1.02]),r*.17,.007,0,tau,7,0x252526,8,0)
 }
 // 鋳造の車輪三つ。中柱から短い軸で浮かせる。
 for(const [y,r,n] of [[7.66,.17,5],[7.14,.19,6],[6.46,.25,5]]){
   const o=L(.24,y,17.59),ax=[1,-.06,0]
   lathe(o,ax,[[r*.9,-.1],[r,-.1],[r*.93,-.08],[r*.86,-.02],[r*.9,.07],[r,.085],[r*.99,.095],[r*.86,.085],[r*.8,.0]],20,0xb9b9b6,14)
   for(let i=0;i<n;i++){const a=tau*i/n;beam(add(o,[.06,0,0]),add(o,[.045,r*.88*Math.cos(a),r*.88*Math.sin(a)]),.03,.05,0xa9a9a6,14)}
   rod(L(0,y,17.59),add(o,[.075,0,0]),.032,0x8d8c89,14,12)
 }
 // 軽金属の枠。骨の間が抜けた縦長の鋳物。
 {
   const p=(a,y)=>L(.2,y,20.32+a)
   for(const s of [-1,1])tube([p(s*.2,6.3),p(s*.27,6.62),p(s*.24,7.3),p(s*.16,7.72)],.028,6,0xc6c5c0,26)
   for(const [y,w] of [[6.3,.2],[6.62,.27],[6.98,.25],[7.36,.23],[7.72,.16]])beam(p(-w,y),p(w,y),.045,.04,0xcfcec9,26)
   beam(p(-.24,6.64),p(.22,6.98),.03,.03,0xbab9b4,26);beam(p(.22,7.0),p(-.2,7.36),.03,.03,0xbab9b4,26)
   for(const y of [6.62,7.36])pin(L,y,20.32,.2)
 }
 // 競技用の丸い兜。標章は写真で確かめられないため付けない。
 for(const [y,c] of [[7.32,0xe9e6dd],[6.72,0x2a4f94]]){
   lathe(L(.24,y,23.05),[0,1,0],[[.09,-.11],[.13,-.09],[.142,-.02],[.135,.05],[.105,.11],[.05,.143],[.002,.15]],20,c,26)
   sheet(10,1,(i,j)=>{const a=(i/10-.5)*2.2;return add(L(.24,y,23.05),[.146*Math.cos(a),-.02+.07*j,.146*Math.sin(a)])},0x1d1b22,8)
   rod(L(0,y-.1,23.05),L(.22,y-.1,23.05),.012,0x8f8a82,14,7)
 }
 // ---- 右の廊 ----
 // 板壁ごとの写真の幕と、天井際の白い送風管。
 for(const [i,d] of [21.685,18.955,16.225,13.495,10.765,8.035].entries()){
   onWall(1,6.12,8.05,d-.37,d+.37,.022,photo[(i+1)%2])
   for(const y of [6.12,8.05])for(const s of [-1,1])rod(R(.0,y,d+s*.4),R(.05,y,d+s*.4),.013,0x25221f,26,8)
   for(const y of [6.12,8.05])rod(R(.026,y,d-.41),R(.026,y,d+.41),.007,0x5b5650,8,5)
   if(i<5){const o=R(.3,8.15,d+.1);rod(add(o,[0,0,-.2]),add(o,[0,0,.2]),.085,0xefece5,26,14);lathe(add(o,[-.05,-.02,.0]),[-.85,-.35,0],[[.055,0],[.06,.05],[.1,.13],[.105,.14],[.085,.12],[.04,.06]],16,0xf4f1ea,26)}
 }
 const lace=(o,ax,r,l,n,c,w)=>{
   // 両端の輪の間をジグザグに締める縄。
   const [u,v]=[unit(cross(ax,[0,1,0])),unit(cross(ax,unit(cross(ax,[0,1,0]))))]
   const p=(i,e)=>{const a=tau*i/n;return add(add(add(o,ax,e*l/2),u,r(e)*Math.cos(a)),v,r(e)*Math.sin(a))}
   for(let i=0;i<n;i++)for(const s of [-1,1])tube([p(i,-.96*s),p(i+.25,-.35*s),p(i+.75,.35*s),p(i+1,.96*s)],w,4,c,20)
   for(const e of [-.96,.96])tube(Array.from({length:17},(_,i)=>p(i*n/16,e)),w*1.7,5,c,20)
 }
 const skin=(o,ax,r,c=0xe3d9c2)=>{const n=unit(ax),h=unit(cross([0,1,0],n));disc(o,h,cross(n,h),r,26,c,19)}
 // 一番奥。太い綱で締めた太鼓を、編んだ二本の吊り紐で下げる。
 {
   const o=R(.32,6.72,20.32),ax=unit([-.36,-.1,.93]),n=unit(ax)
   lathe(o,ax,[[.135,-.2],[.15,-.1],[.155,0],[.15,.1],[.135,.2]],20,(i,j)=>j%5?0xa9683a:0x9a5b31,20)
   for(const s of [-1,1]){
     lathe(add(o,n,s*.19),n.map(x=>x*s),[[.143,-.035],[.158,-.02],[.156,.01],[.138,.022]],22,(i,j)=>(i*5+j*7)%9<2?0x2c2622:(i+j)%2?0xe2dccd:0xcfc6b3,26)
     skin(add(o,n,s*.205),n.map(x=>x*s),.139,0xe6d6ac)
   }
   lace(o,n,e=>.158+.004*Math.cos(e*3),.39,7,0xb08f60,.0085)
   for(const s of [-1,1]){
     const p=add(o,n,s*.1),q=[p[0],p[1]+.16,p[2]]
     lathe([q[0],q[1]-.012,q[2]],[0,1,0],[[.04,0],[.036,.008],[.015,.014],[.008,.03]],12,0x8d6d45,8)
     hoop([q[0],q[1]+.045,q[2]],.026,.005,0,tau,12,0x8d6d45,8,0)
     const h=[q[0]+.02,7.93,20.32+s*.075]
     sheet(14,1,(i,j)=>add(add([q[0],q[1]+.07,q[2]],diff(h,[q[0],q[1]+.07,q[2]]),i/14),[0,0,(j-.5)*.024]),(i)=>i%2?0x3b3a3a:0xe6e0d2,23)
   }
   tube([[o[0]+.02,7.93,20.245],[o[0]+.02,7.99,20.27],[o[0]+.02,8.005,20.32],[o[0]+.02,7.99,20.37],[o[0]+.02,7.93,20.395]],.011,6,0x23211f,26);rod(R(0,7.99,20.32),[o[0]+.02,7.99,20.32],.013,0x23211f,26,8)
 }
 // 枠太鼓。薄い木枠に張った皮へ窓の光が透け、中柱の影が縦に落ちる。
 const frame=(y,d,r)=>{
   const o=R(.25,y,d),ax=[-1,.02,0]
   lathe(o,ax,[[r*.985,-.07],[r,-.07],[r*1.004,0],[r*.985,.012],[r*.93,.014]],24,(i)=>i>2?0x9a6a3b:0xc49a68,20)
   skin(add(o,ax,.013),ax,r*.985);pin(R,y-r*.2,d,.2,.008);pin(R,y+r*.2,d,.2,.008)
 }
 for(const y of [7.3,6.47])frame(y,17.59,.225)
 for(const s of [-1,1]){
   const o=R(.3,6.88,17.59+s*.37),ax=unit([-.42,-.34*1,s*.72])
   lathe(o,ax,[[.076,-.11],[.088,-.05],[.09,0],[.088,.05],[.076,.11]],16,(i,j)=>j%4?0x4a2217:0x3b1a12,20)
   for(const e of [-1,1])skin(add(o,ax,e*.114),ax.map(x=>x*e),.08);lace(o,ax,()=>.092,.225,6,0xc6a873,.005)
 }
 beam(R(.1,6.88,17.2),R(.1,6.88,17.98),.03,.012,0x77736c,14);pin(R,6.88,17.59,.11,.012)
 for(const y of [7.32,6.45])frame(y,9.4,.215)
 // 素焼きの壺。口の内側は暗く、底を金属の環で受ける。
 const pot=(y,d,s,o=.3)=>{
   const c=R(o,y,d)
   lathe(c,[0,1,0],[[.03,-.2],[.052,-.2],[.062,-.17],[.1,-.07],[.126,.01],[.12,.05],[.085,.11],[.062,.16],[.06,.205],[.069,.215],[.066,.226],[.05,.222],[.05,.17],[.03,.14]].map(([r,h])=>[r*s,h*s]),16,(i,j)=>i>10?0x7d5a38:(i%4===2)?0xd6ab74:0xdab27d,26)
   hoop([c[0],c[1]-.15*s,c[2]],.078*s,.0045,-2.6,2.6,16,0x9a958c,14);pin(R,y-.15*s,d,o-.07);pin(R,y+.19*s,d,o-.04)
 }
 pot(7.06,14.86,1.12);pot(6.48,15.2,1);pot(6.66,14.5,.88)
 beam(R(.1,6.72,14.44),R(.1,6.66,15.26),.03,.012,0x77736c,14)
 pot(6.42,12.13,1.1)
 // 真鍮の小さな合わせ鉦を三段。
 for(const y of [7.86,7.52,7.18]){
   pin(R,y,12.13,.26)
   for(const s of [-1,1])lathe(R(.27,y+s*.012,12.13+s*.03),[-.35,.25,s*.9],[[.062,-.004],[.064,.0],[.034,.01],[.026,.026],[.002,.032]],12,(i,j)=>j%6===0?0x8f713a:0xb08d4b,8)
   tube([R(.27,y,12.16),R(.3,y-.07,12.13),R(.28,y-.11,12.1)],.004,4,0x3c2b20,26)
 }
}
function cafe(m,g){
 const {box,rod,beam,sign,quad}=m
 // 右廊で売店、奥でのれんを抜けカウンター、左廊は窓沿いの長椅子と円卓。
 // 窓と窓の間の節板。木製の引出し、トレイ、値札の黒い帯と間接光。
 const palette=[0xc6ac45,0x243050,0xede3cf,0x6d3430,0x73bbbb,0x177368,0x403943]
 const boat=(y,d)=>{
   box(9.986,y+.048,d,.13,.045,.36,0x786c60,8)
   for(const s of [-1,1]){
     box(9.996,y+.093,d+.08*s,.023,.071,.016,0x523527)
     for(let i=0;i<7;i++){
       const p=(t,lo)=>[9.99+s*(lo?.018:.063)*Math.sin(t*Math.PI/7),y+(lo?.11:.178)+.032*((t-3.5)/3.5)**2,d+(t-3.5)*(lo?.035:.055)]
       quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),0x664127,2)
       beam(p(i,0),p(i+1,0),.004,.009,0xb59466,2)
     }
   }
   beam([9.993,y+.134,d],[9.993,y+.417,d-.025],.008,.008,oak)
   quad([9.99,y+.206,d-.139],[9.98,y+.206,d+.113],[9.995,y+.415,d-.009],[9.995,y+.415,d-.009],white)
   beam([9.996,y+.434,d-.032],[9.996,y+.193,d+.18],.003,.004,iron,0)
 }
 const cards=(d,y,c,style)=>{
   const h=.211+.022*(style%3)
   box(9.982,y+.049,d,.152,.049,.226,0xa89f8f,0)
   for(let j=0;j<3;j++){
     const x=9.929+.022*j
     beam([x,y+.063,d+.007*j],[x+.037,y+h,d+.007*j],.158,.016,j===0?c:white,0)
   }
   const p=(a,v)=>[9.919+.037*v,y+.063+(h-.063)*v,d+a]
   if(style===1){
     for(let j=0;j<9;j++){
       const z=(j%3-1)*.042,v=.056+.313*Math.floor(j/3)
       quad(p(z-.018,v),p(z+.018,v),p(z+.018,v+.278),p(z-.018,v+.278),j%2?0x807066:0x4a4039)
       const edge=p(z-.016,v+.013),top=p(z-.013+j%3*.01,v+.216),r=p(z+.017,v+.074)
       for(const a of [edge,top,r])a[0]-=.0005
       quad(edge,r,top,top,j%2?0x443530:0xc8b7a1)
     }
   }else{
     if(style===0){
       for(let j=0;j<20;j++){
         const u=.03*(j%5-2),v=.11+.24*Math.floor(j/5)
         quad(p(u-.009,v),p(u,v+.059),p(u+.008,v),p(u,v-.053),j%3?0x5d7358:0x97674e)
       }
     }else quad(p(-.035,.42),p(.035,.42),p(.035,.55),p(-.035,.55),white,6,[190,861,396,861,396,787,190,787])
   }
 }
 const tote=(y,d,c)=>{
   const p=(t,s,h)=>[9.971+s*(.051-.02*h)+.008*Math.sin(7.9*t+h),y+.025+.296*h,d+t*(.112+.015*h)]
   for(const s of [-1,1]){
     for(let j=-4;j<4;j++){
       const a=j/4,b=a+.25,u=765-248*a,v=765-248*b
       quad(p(a,s,0),p(b,s,0),p(b,s,1),p(a,s,1),c,16,[u,687,v,687,v,316,u,316])
     }
     quad(p(s,-1,0),p(s,1,0),p(s,1,1),p(s,-1,1),c)
     for(let j=0;j<6;j++){
       const loop=i=>[9.97+s*.027,y+.314+.115*Math.sin(i*Math.PI/6),d+.053*Math.cos(i*Math.PI/6)]
       beam(loop(j),loop(j+1),.004,.014,c,0)
     }
   }
 }
 for(const [i,d]of bahrainShop.entries()){
   box(10.22,1.27,d,.124,2.39,1.31,0xd8b585)
   box(10.05,.51,d,.45,.86,1.33,wood)
   for(let j=0;j<4;j++){
     box(9.81,.221+j*.198,d,.042,.188,1.278,0xd1b393,2)
     for(const s of [-1,1])rod([9.785,.235+j*.198,d+.386*s],[9.791,.235+j*.198,d+.386*s],.017,0x392f26,0,7)
   }
   for(const y of [.95,1.48,2.05]){
     const ledge=y<1?9.755:9.824
     box((ledge+10.165)/2,y,d,10.165-ledge,.046,1.345,pale,2)
     if(y>1){
       box(ledge+.049,y-.029,d,.02,.012,1.273,0xffe8aa,4)
       box(ledge+.008,y-.013,d,.021,.037,1.338,0xb89161,2)
     }
     for(const w of [-.44,0,.442]){
       box(ledge+.014,y+.025,d+w,.02,.003,.063,0x24221c,0)
       box(ledge+.014,y+.027,d+w,.009,.001,.029,0xb6ae93,0)
     }
     if(y<1&&i===0){
       for(const [o,c] of [[-.335,0xe4ae30],[.013,0x41454c],[.358,0xdca120]]){
         const z=d+o
         const p=(a,t,r)=>[9.957+r*Math.cos(a),1.106+t+.032*Math.sin(a),z+r*Math.sin(a)]
         for(let n=0;n<16;n++){
           const a=n*tau/16,b=(n+1)*tau/16
           quad(p(a,-.035,.151),p(a,.009,.106),p(b,.009,.106),p(b,-.035,.151),c,0)
           quad(p(a,.009,.106),p(a,.126,.083),p(b,.126,.083),p(b,.009,.106),c,0)
           quad(p(a,.126,.083),p(b,.126,.083),[9.957,1.239,z],[9.957,1.239,z],c,0)
         }
         rod([9.957,.973,z],[9.957,1.151,z],.071,pale,0,12,.086)
       }
     }else if(y>2&&[1,3,6].includes(i)){
       // 上段は背板の見える余白と立てた書籍。
       for(const j of [-2,-1,0,1])box(10.063,y+.159,d+j*.058-.217,.173,.267,.052,palette[(i+j+3)%7],0)
       tote(y,d+.323,palette[i])
     }else if(i===1||i===4&&y>1.1&&y<2){
       for(let j=-2;j<=2;j++){
         const z=d+j*.242
         const c=[0x573323,0xf1e6cf,0x9bb9be,0xc27e67,0xe9cf9d][j+2]
         const r=.072+.014*Math.sin(i*3+j)
         rod([9.973,y+.024,z],[9.973,y+.077,z],.052,c,0,10,r,false)
         rod([9.973,y+.076,z],[9.973,y+.088,z],r,c,0,10,r+.005,false)
         rod([9.973,y+.025,z],[9.973,y+.031,z],.053,c,0,10)
         if(j===0){
           rod([9.973,y+.083,z],[9.973,y+.134,z],r,0x82a390,0,10,.033,false)
           rod([9.973,y+.134,z],[9.973,y+.197,z],.033,0xe7d4b6,0,10,.03,false)
         }
       }
     }else if(i===2||i===5||i===6&&y<1){
       for(let j=-2;j<=2;j++){
         const z=d+j*.237,k=Math.abs(j+i+Math.floor(y*2))
         if(i===2&&y<1&&j===-1){
           const c=0xbba142
           const bag=(t,h)=>{
             const a=t*tau/17,w=[.084,.111,.097,.052,.061][h]*(1.+.073*Math.sin(a*7.))
             return [9.989+w*.53*Math.cos(a),y+[.024,.077,.197,.217,.291][h]+.007*Math.sin(a*4.),z+w*Math.sin(a)]
           }
           for(let j=0;j<17;j++)for(let k=0;k<4;k++)quad(bag(j,k),bag(j+1,k),bag(j+1,k+1),bag(j,k+1),j%2?c:0xa0913c,8)
           m.hoop([9.989,y+.215,z],.038,.005,0,tau,12,0x886e31,8)
         }else if(k%4===3){
           for(let n=0;n<5;n++)box(9.966,y+.037+.022*n,z,.195,.02,.168,n%2?white:palette[k%7],0)
         }else cards(z,y,j%2?0xf9f0df:palette[k%7],k%3)
       }
     }else{
       if(i===0||i===3&&y<1)boat(y,d)
       else tote(y,d,palette[(i+2)%7])
       tote(y,d-.435,palette[(2*i+Math.floor(y*2))%7])
       for(let j=0;j<2;j++)cards(d+.312+j*.236,y,palette[(2*i+j+2)%7],i%2)
     }
   }
 }
 box(6.32,1.154,23.46,4.06,2.172,.116,0xe9e2d7,21)
 box(6.31,1.345,26.62,4.14,2.55,.129,0xd8d1c6,21)
 // 注文台の後ろの銀色の板。10月1日訪問（10月7日公開）の写真で三つの言語とも読める。
 sign([4.92,1.7,26.54],[5.76,1.7,26.54],.4,cafeBoard)
 // 6月の写真の木のカウンター、木の目隠し、2台の機器とポット。左端に端末。
 box(6.32,.533,25.87,3.71,.91,1.37,0xc29770)
 box(6.32,.138,25.866,3.722,.109,1.39,0x765337,2)
 box(6.32,1.014,25.86,3.78,.094,1.43,honey,2)
 for(let i=0;i<8;i++){
   box(7.612,1.131+i*.138,25.422,1.066,.119,.058,i%3?wood:pale,2)
   for(const x of [7.158,8.072])rod([x,1.13+i*.138,25.388],[x,1.13+i*.138,25.401],.005,iron,8,5)
 }
 box(7.748,1.235,25.291,.239,.346,.021,white,0)
 sign([7.632,1.068,25.278],[7.866,1.068,25.278],.336,welcome)
 box(6.3,2.477,26.52,3.79,.034,.037,0xffdd9e,4)
 for(const x of [6.324,6.828]){
   for(const k of [-1,1])rod([x+k*.178,1.062,25.47],[x+k*.178,1.14,25.47],.022,0xcacac9,14)
   box(x,1.527,25.689,.484,.794,.607,0x3b393a,0)
   box(x,1.283,25.369,.472,.213,.031,0x35302f,8)
   for(let j=0;j<17;j++)box(x,1.417+j*.0294,25.377,.411,.012,.013,0x151517,0)
 }
 box(6.318,2.036,25.7,.477,.237,.52,0x343332,8)
 box(6.318,2.232,25.704,.468,.156,.518,0x312824,0)
 box(6.318,2.313,25.704,.492,.025,.536,0x18181a,8)
 for(const x of [6.698,6.944]){
   const p=(h,x1=0)=>[x+x1,1.927+h,25.57]
   const rs=[.079,.083,.078,.059,.053,.064,.066,.059,.009]
   for(let j=0;j<8;j++)rod(p(j*.041),p((j+1)*.041),rs[j],0xcfcbc3,14,14,rs[j+1],false)
   rod(p(.235,-.038),p(.289,-.117),.039,0xccc5bd,14,12,.017)
   rod(p(.325),p(.358),.009,0xcacac1,14)
   for(let j=0;j<7;j++){
     const q=t=>p(.178+.083*Math.cos(t*Math.PI/7),.055+.061*Math.sin(t*Math.PI/7))
     rod(q(j),q(j+1),.008,0xdcdcd8,14,6)
   }
 }
 box(4.87,1.077,25.53,.411,.032,.36,iron,8)
 beam([4.87,1.074,25.47],[4.87,1.269,25.608],.122,.041,iron,8)
 beam([4.87,1.203,25.669],[4.87,1.365,25.536],.308,.024,iron,8)
 box(5.54,1.09,25.422,.713,.056,.248,0xe9e3d4,0)
 for(let j=0;j<7;j++){
   const x=5.251+j*.094
   rod([x,1.114,25.461],[x,1.19,25.461],.029,white,0,9,.037)
   for(const s of [-1,1])beam([x,1.153,25.464],[x+s*.024,1.26,25.466],.012,.009,s===1?white:0xdbbda2,0)
 }
 for(const x of [4.25,8.36]){
   box(6.31+Math.sign(x-6.31)*2.107,1.31,21.32,.018,2.56,4.58,0xece5da,21)
   box(x,1.31,25.96,.124,2.56,1.87,0xece5da,21)
   box(x,2.4,24.32,.13,.41,1.42,0xece5da,21)
 }
 box(3.22,1.32,25.55,2.14,2.53,.13,white,0)
 box(8.4315,1.42,23.08,.01,.602,.602,0xb9cad8,26)
 sign([8.4375,1.12,22.78],[8.4375,1.12,23.38],.6,cafeMenu)
 // のれんの手前上に張り出す、折り曲げた金属の袖札。
 quad([8.436,2.09,23.2],[8.436,2.09,23.4],[8.436,2.31,23.4],[8.436,2.31,23.2],0xa4abac,14)
 sign([8.437,2.09,23.4],[8.74,2.09,23.46],.22,cafeTab)
 rod([8.49,2.24,23.56],[8.49,2.24,25.06],.023,oak)
 // のれんは中央を開けた状態。通路部分に当たり判定を残さない。
 for(let j=0;j<16;j++){
   const side=j<8?1:-1
   const point=(i,y)=>[8.487+.026*Math.cos(i*2.7),y,25.026-i*.09+side*(y<2?.384:.236)*(1-Math.abs(i-8)/8)]
   const top=i=>point(i,2.23),bot=i=>point(i,.85)
   const a=1018-j*31.5
   quad(bot(j),bot(j+1),top(j+1),top(j),0xffffff,7,[a,781,a-31.5,781,a-31.5,311,a,311])
 }
 box(2.486,.518,17.32,.395,.083,12.75,wood)
 box(2.287,.664,17.32,.044,.229,12.75,0xd0a375)
 box(2.487,.466,17.32,.337,.022,12.75,0x84593b,2)
 for(const d of bahrainTables){
   box(2.47,.33,d,.26,.31,.084,honey)
   box(2.47,.128,d,.262,.094,.086,white,0)
   box(2.966,.85,d+.135,.193,.012,.028,0xece7dd,0)
   for(const s of [-1,1])box(2.971+.092*s,.852,d+.135,.02,.011,.032,white,0)
   box(2.731,.309,d,.52,.048,.067,iron,8)
   rod([2.98,.3,d],[2.98,.796,d],.038,iron,8)
   rod([2.98,.795,d],[2.98,.842,d],.343,wood,2,22)
   // 丸机の中央にあるメニューの小さなシール。実写にあるコード部分だけを縮小。
   quad([2.949,.844,d+.03],[3.011,.844,d+.03],[3.011,.844,d-.03],[2.949,.844,d-.03],0xffffff,6,[418,838,467,838,467,790,418,790])
   rod([3.367,.51,d],[3.367,.547,d],.179,pale,1,16)
   for(let i=0;i<3;i++){
     const v=Math.cos(i*tau/3),w=Math.sin(i*tau/3)
     rod([3.367+.177*v,.081,d+.177*w],[3.367+.171*v,.179,d+.171*w],.021,white,0,6)
     rod([3.367+.171*v,.179,d+.171*w],[3.367+.145*v,.517,d+.145*w],.023,honey,1,6,.027)
   }
   rod([3.54,.526,d],[3.54,1.09,d],.023,honey)
   for(const y of [.647,.802])rod([3.54,y,d],[3.54,y+.011,d],.026,0x223d66,0)
   rod([3.54,.658,d],[3.54,.802,d],.026,white,18,8,.026,false)
   for(let i=0;i<44;i++){
     const p=j=>[3.545+.012*(j%2),1.09+.163*Math.cos(j*tau/44),d+.163*Math.sin(j*tau/44)]
     quad(p(i),p(i+1),[3.54,1.09,d],[3.54,1.09,d],i%2?white:0xe8dac2,0)
   }
   rod([2.79,2.581,d],[2.79,2.061,d],.005,iron,8,5)
   rod([2.79,2.06,d],[2.79,1.962,d],.033,iron,8)
   rod([2.79,1.96,d],[2.79,1.881,d],.036,white,4,8,.046)
 }
 sign([3.61,2.19,10.36],[3.05,2.19,10.36],.209,exit)
 box(3.33,2.48,10.36,.04,.17,.04)
}
// 8月27日と29日、10月1日訪問の写真で正面右にあるキャスター付きのジュース台。
// 腰板の国名の印は、のれんと同じ組みを木の面に濃い色で刷る。価格や札の文面は補わない。
function cart(m){
 const {box,quad,beam,rod,sign,sheet,lathe}=m
 const color=0xcf9f5f,trim=0xe6c083,black=0x242329,X=9.435,Z=-1.274
 for(const x of [X-.44,X+.44])for(const d of [-1.55,-1.003]){
   rod([x-.024,.06,d],[x+.024,.06,d],.042,black,8,10)
   rod([x,.089,d],[x,.132,d],.023,iron,8)
 }
 box(X,.585,Z,1.08,.9,.692,color,28)
 box(X,.14,Z,1.1,.03,.71,oak,2)
 box(X,1.05,Z,1.14,.034,.76,trim,2)
 for(const x of [X-.541,X+.541])box(x,.585,Z,.012,.9,.7,0xb98748,2)
 // 天板の左右は半円の棚板に続く。
 for(const s of [-1,1])for(const h of [1.034,1.066])sheet(12,1,(i,j)=>{
   const a=Math.PI*(i/12-.5);return [X+s*(.565+j*.265*Math.cos(a)),h,Z+(j?.375:.37)*Math.sin(a)]
 },trim,2)
 for(const s of [-1,1])sheet(12,1,(i,j)=>{const a=Math.PI*(i/12-.5);return [X+s*(.565+.265*Math.cos(a)),1.034+j*.032,Z+.375*Math.sin(a)]},0xc6954f,2)
 // 四本の柱、軒を受ける斜めの控え、間口に平行な棟の切妻屋根。
 for(const x of [X-.5,X+.5]){
   for(const d of [-1.6,-.96])box(x,1.68,d,.036,1.24,.036,trim)
   beam([x,2.29,-1.6],[x,2.545,Z],.03,.05,trim);beam([x,2.29,-.96],[x,2.545,Z],.03,.05,trim)
   for(const [a,b] of [[-1.6,-1.9],[-.96,-.72]])beam([x,1.93,a],[x,2.16,b],.026,.03,trim)
 }
 for(const d of [-1.6,-.96])box(X,2.27,d,1.03,.12,.032,trim,2)
 for(const s of [-1,1]){
   const e=s<0?-1.93:-.7,y=2.56-Math.abs(e-Z)*.44
   quad([X-.63,2.575,Z],[X+.63,2.575,Z],[X+.63,y+.015,e],[X-.63,y+.015,e],0xd8ab6c,2)
   quad([X-.63,2.555,Z],[X+.63,2.555,Z],[X+.63,y-.007,e],[X-.63,y-.007,e],0xc39354,2)
   beam([X-.63,y,e],[X+.63,y,e],.026,.026,trim,2)
   for(const x of [X-.63,X+.63])beam([x,2.565,Z],[x,y,e],.02,.026,trim,2)
 }
 // 赤い飲料を入れた角形の透明槽、鋼の台、左の4本の金属容器。
 box(X+.27,1.2,-1.22,.44,.27,.36,0xb9bcbd,14)
 for(let j=0;j<8;j++)box(X+.27,1.11+j*.022,-1.404,.37,.007,.01,0x4b4c4e,0)
 box(X+.27,1.455,-1.22,.42,.2,.33,0x86172a,26)
 for(const y of [1.345,1.665])box(X+.27,y,-1.22,.45,.016,.36,0xdfe3e4,14)
 for(const s of [-1,1])for(const d of [-1.395,-1.045])box(X+.27+s*.218,1.505,d,.008,.31,.008,0xdfe8ea,14)
 box(X+.27,1.685,-1.22,.43,.03,.34,0xe9eded,26)
 rod([X+.27,1.4,-1.39],[X+.27,1.4,-1.45],.02,black,8);rod([X+.27,1.35,-1.45],[X+.27,1.43,-1.45],.013,black,8)
 box(X-.26,1.08,-1.31,.5,.024,.357,black,0)
 for(let j=0;j<4;j++){
   const x=X-.44+j*.122,h=1.2+j*.062
   beam([x,1.09,-1.42],[x,h+.06,-1.42],.118,.075,black,0)
   lathe([x,h-.08,-1.18],[0,.62,-.72],[[.005,0],[.046,.01],[.046,.03],[.051,.2],[.058,.21],[.058,.25],[.02,.26]],10,(i)=>i>3?0x2a292d:0xd7d5cf,14)
 }
 sign([X-.42,.215,-1.624],[X+.42,.215,-1.624],.69,emblem,color,16)
 // 写真の青い案内板。支柱の土台直下が褐色の舗装の上面。
 rod([8.48,.018,-1.994],[8.48,.045,-1.994],.166,black,0,12,.14)
 rod([8.48,.041,-1.994],[8.48,1.15,-1.994],.021,black,8)
 box(8.48,1.159,-1.994,.217,.321,.029,black,0)
 sign([8.388,1.016,-2.011],[8.572,1.016,-2.011],.286,cartTab)
}
// 06OC95982E・92A の地表色の境と竣工時の横長写真を照合。
// 芝と植え桝は水盤の右だけ。既存の幹と枝葉の場所は変えない。
function lawn(m){
 cart(m)
 const {quad,box,beam}=m
 const turf=(a,b,l,r,L,R)=>{
   quad([l,.042,a],[r,.042,a],[R,.042,b],[L,.042,b],0x809255,10)
 }
 turf(-3.33,3.85,21.16,21.22,19.43,27.86)
 turf(3.85,17.07,19.43,27.86,16.23,27.86)
 turf(17.07,25.74,16.23,27.86,14.13,27.86)
 // 頂点をそろえて端を閉じる。幹群の後ろ、色と高さが再び変わる仮設物手前まで。
 turf(25.74,33.9,14.13,16.86,12.15,16.21)
 turf(25.74,27.38,16.86,27.86,16.729,27.86)
 turf(27.38,28.83,25.12,27.86,25.48,27.86)
 // 三つの四角い明縁と土。幹群の中心の周囲だけに限る。
 for(const [x,d] of [[20.06,22.96],[23.34,21.49],[25.96,23.63]]){
   const a=[.994,.108],b=[-.108,.994]
   const p=(j,k,h)=>[x+j*a[0]+k*b[0],h,d+j*a[1]+k*b[1]]
   quad(p(-1,-1,.058),p(1,-1,.058),p(1,1,.058),p(-1,1,.058),0x886a47,10)
   for(const k of [-1,1]){
     beam(p(-1,k,.061),p(1,k,.061),.089,.068,0xbdb4a2,11)
     beam(p(k,-1,.061),p(k,1,.061),.089,.068,0xbdb4a2,11)
   }
 }
 // 水盤の細い黒縁と外周の低い立上り。実測帯から先の路面は残す。
 for(const [a,b] of [[[10.55,-4.83],[21.04,-3.37]],[[21.04,-3.37],[13.05,29.7]],[[13.05,29.7],[12.1,34.62]],[[10.55,-4.83],[10.55,.53]]]){
   const at=([x,d])=>[x,.067,d]
   beam(at(a),at(b),.165,.148,0x5a554f,11)
 }
 // 玄関前の褐色の舗装。サインの足と既存の路面・誘導線に重ねない。
 quad([2.2,.018,-5.91],[10.49,.018,-4.73],[10.49,.018,.08],[2.2,.018,.08],0xba9d85,11)
 // 既設の旗竿（timber.dat の 207）の頭に、写真の赤白の布だけを掛ける。
 // u=-5.53、d=-3.64。旗竿の高さと、赤い布の反射を 10 cm 点群で照合。
 const flag=(i,j)=>{
   const t=i/18,v=j/6
   return [-5.465+1.966*t-.129*t*v,5.836-1.24*v-.474*t-.093*t*v,-3.64+.147*t+.079*t*Math.sin(10.6*t+.75*v)]
 }
 for(let i=0;i<18;i++)for(let j=0;j<6;j++){
   const a=i*1024/18,b=(i+1)*1024/18,h=j*256,k=(j+1)*256
   quad(flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1),0xffffff,17,[a,h,b,h,b,k,a,k])
 }
 for(const y of [4.592,5.837])m.hoop([-5.53,y,-3.64],.074,.007,0,tau,10,0xcdc9c1,8)
 for(const x of [4.53,8.05]){
   for(let i=0;i<2;i++){
     const d=i?-.82:-2.77
     m.rod([x,0,d],[x,.096,d],.154,iron,8,12,.041)
     m.rod([x,.095,d],[x,.92,d],.032,iron,8)
     m.rod([x,.85,d],[x,.966,d],.052,iron,8)
   }
   box(x,.891,-1.794,.014,.062,1.95,0x272829,0)
 }
}
// 既設P34専用水面の子として追加し、反射描画の除外と水面の描画順を引き継ぐ。
// 同じシェーダー・反射画像の所有者は既設のまま。自前の頂点だけを解放する。
function apron(scene,owner){
 let pool
 scene.traverse(o=>{
   if(o.isMesh&&o.material?.uniforms?.kind?.value===2&&o.material.uniforms.mirrored&&o.geometry.attributes.position.count===284)pool=o
 })
 if(!pool)return
 const vertices=[],uv=[],indices=[]
 const rows=[[-4.83,10.55,10.55],[-3.37,10.55,21.04],[.6,10.55,20.08],[12,10.55,17.33],[24,10.55,14.43],[29.7,10.55,13.05],[34.62,10.55,12.1]]
 for(const [i,[d,a,b]] of rows.entries()){
   for(const u of [a,b]){
     vertices.push(110.2301178+C*u-S*d,.103,178.87380981-S*u-C*d)
     uv.push(d-17.65,u===a?0:1)
   }
   const j=i*2
   if(j)indices.push(j-2,j,j-1,j,j+1,j-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 const extra=new T.Mesh(geo,pool.material)
 extra.name='P34 前庭の反射と右の水際'
 pool.add(extra)
 owner.material.addEventListener('dispose',()=>{extra.removeFromParent();geo.dispose()})
}
// 103 signs は固定部材の転送直後に CPU 配列が解放される。3言語の正面 1210 面分だけ
// 1 mm 単位に詰めた座標を保持。GPUの追加ジオメトリは訪問中にだけ組む。
export function bahrainLetters(ring){
 const signs=ring.find(o=>o.userData.group===103&&o.userData.label==='signs')
 if(!signs?.geometry.index?.array)return
 const {index,attributes:{position:p}}=signs.geometry
 const a=new Int16Array(1210*9)
 let n=0
 for(let j=1180*3;j<7390*3;j+=3){
   const start=n
   for(let k=0;k<3;k++){
     const i=index.getX(j+k),y=p.getY(i)
     if(y<.4||y>2.19){n=start;break}
     const [u,d]=bahrainLocal(p.getX(i),p.getZ(i))
     if(u< -7.1||u>3.1||d< -7.42||d-.147*u> -6.36){n=start;break}
     a[n++]=Math.round(u*1000)
     a[n++]=Math.round(y*1000)
     a[n++]=Math.round(d*1000)-4
   }
 }
 return n===a.length?a:null
}
function lettering(m,a){
 if(!a)return
 const p=i=>[a[i]*.001,a[i+1]*.001,a[i+2]*.001]
 for(let i=0;i<a.length;i+=9)m.letter([p(i),p(i+3),p(i+6)])
}
function assemble(light,letters){
 // 先に建物と前庭、近づいてから展示と店を組む。図版と二つの材質は共有し、離れるとまとめて返す。
 const ink=printing(),mat=finish(light,ink),clear=finish(light,ink,true)
 mat.addEventListener('dispose',()=>ink.dispose())
 const build=(names,...parts)=>{
   const m=make(),g=make()
   for(const part of parts)part(m,g)
   return [m.mesh(mat,names[0]),g.mesh(clear,names[1])]
 }
 return {
   shell:()=>build(['公開階・木組みと前庭','窓と手摺'],hall,enclosure,lawn,m=>lettering(m,letters)),
   rooms:()=>build(['展示・物販とカフェ','展示ケースと硝子の器'],gallery,pearls,exhibits,cafe)
 }
}
// 元番号19560〜22915は閉じた本体、22916以後は外部の架構。
// 入口以外にも壁で塞がれた窓がある。屋根と奥の非公開部と外側の架構はそのまま使う。
export function bahrainVisit(meshes,light,renderer,letters){
 const base=meshes.find(m=>m.userData.label==='3-59-0')
 const parent=meshes.find(m=>m.name==='P34 正面木枠と白い膜')
 if(!base||!parent)return
 const {index,attributes:{position:p,venue}}=base.geometry
 // nordic-screen は正面の文字を末尾に移す。並べ替え後の P34 先頭を館番号から引き直す。
 const src=index.array
 let first=0
 while(first<index.count&&venue.getX(src[first])!==71)first+=3
 const offset=19560-first/3,limit=first+(22916-19560)*3
 if(limit>index.count||venue.getX(src[limit-1])!==71)return
 const sill=src[(20507-offset)*3]
 const [entrance,depth]=bahrainLocal(p.getX(sill),p.getZ(sill))
 if(!(entrance>4&&entrance<8.6&&depth>.24&&depth<.31))return
 // ALG の薄暮・会期の正面。横架材のすぐ上が明るく、膜の中央と木枠は暗い。
 // 専用の正面材だけを対象にし、昼の膜色、斜材の位置と遠景の描画範囲には触れない。
 const frame=parent.material,output='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(frame?.fragmentShader?.includes(output)){
   frame.fragmentShader=frame.fragmentShader.replace(output,`
   if(mapped&&P.y>.02){
     float evening34=max(night,smoothstep(.23,.94,after));
     float depthP34=-dot(P.xz-vec2(110.23012,178.87381),vec2(.667059,.745005));
     float led34=P.y>8.65?P.y-8.65:P.y>5.776?P.y-5.776:P.y>2.922?P.y-2.922:5.;
     float contact34=exp(-1.45*led34)*smoothstep(.016,.105,led34);
     float spillP34=.78+.22*cos(dot(P.xz-vec2(110.23012,178.87381),vec2(.745005,-.667059))*2.62);
     vec3 clothP34=vec3(.347,.304,.299)+vec3(.587,.409,.177)*contact34*spillP34;
     if(P.y<2.922)clothP34*=.63;
     float canvas34=smoothstep(.108,.118,depthP34)*step(.94,col.r);
     vec3 timberP34=result*vec3(.297,.324,.362);
     vec3 front34=mix(timberP34,clothP34,canvas34);
     result=mix(result,front34,.857*evening34*(1.-smoothstep(20.,25.,dist)));
   }
   `+output)
   frame.needsUpdate=true
 }
 // 水盤の水中灯による反射は角材の下面・建物中央下部で強い。
 const wall=Array.isArray(base.material)?base.material[0]:base.material
 wall.fragmentShader=wall.fragmentShader.replace('float power=duration();',`float power=duration();
   if(building==71.){
     vec2 rel=P.xz-vec2(110.23012,178.87381);
     float across=abs(dot(rel,vec2(.745005,-.667059))-6.31);
     float deep=-dot(rel,vec2(.667059,.745005));
     if(across>4.03&&deep>.25&&deep<34.97&&P.y>.015){
       float light34=.15+.11*max(0.,-n.y)+.13*max(0.,n.y);
       // 合わせ材は約120mm角。木口近くの座掘りと金物の小さな明暗。
       vec2 pin34=vec2(mod(deep-.317+.455,.91)-.455,P.y-2.234);
       pin34.y=mod(pin34.y+1.376,2.752)-1.376;
       float bore34=length(pin34);
       float face34=smoothstep(.64,.91,abs(dot(n.xz,vec2(.745005,-.667059))));
       float filter34=1.-smoothstep(.012,.048,fwidth(bore34));
       float join34=(1.-smoothstep(.014,.021,bore34))*filter34*face34;
       float washer34=(1.-smoothstep(.018,.023,bore34))*face34*filter34;
       float pair34=smoothstep(.028,.031,abs(pin34.x))*(1.-smoothstep(.031,.036,abs(pin34.x)))*face34*filter34;
       float fibre=texture2D(grain,vec2(deep*2.3+across*3.3,P.y*.31)).r;
       float pinShade34=1.-.49*washer34-.12*pair34+.168*(fibre-.5);
       vec3 metal34=mix(vec3(.13,.092,.061),vec3(.749,.699,.62),1.-smoothstep(.005,.01,bore34));
       result=mix((result+vec3(1.,.84,.63)*light34*(.4+.7*base))*pinShade34,metal34,join34);
     }
   }`).replace('fixtures=facadeLight(P,n,view,base,sampleGrit);',`fixtures=facadeLight(P,n,view,base,sampleGrit);
   if(building==71.){
     vec2 rel=P.xz-vec2(110.23012,178.87381);
     float across=abs(dot(rel,vec2(.745005,-.667059))-6.31);
     float deep=-dot(rel,vec2(.667059,.745005));
     if(across>4.03&&deep>.25&&deep<34.97){
       float pool34=.49+.71*max(-n.y,0.)+.32*exp(-.16*P.y);
       float bays=.69+.31*cos(3.452*(deep-.34));
       fixtures=mix(fixtures,vec3(1.,.768,.533)*(.197+base)*pool34*bays,.81);
     }
   }`)
 // 実物では腰の高さまで透ける窓。各12面の黒い腰壁の代理形状だけを、
 // 2、3階のガラスと笠木に替える。外の斜材・柱と4階の窓は残す。
 const panes=[23000,23420,23492,23612,23660,23912,23924,23936,23984,24068,24128,24140,24188,24212,24260,24344,24500,24608,24680,24716,24788,25004,25292,25304,25352,25400,25460,25592,25688,25736,25784,25796,25844,25856,25880,26000,26084,26096,26156,26228,26360,26576,26708,26840,26996,35590,35770,35926,35986,36082,36190,36250,36610,36634,36694,36706,36802,36838,36850,37030,37162,37174,37210,37234,37306,37402,37414,37450,37486,37546,37810,38014,38062,38098,38290,38434,38506,47136,47388,47616,47640]
 let savedPanes
 function openPanes(){
   savedPanes=[]
   for(const id of panes){
     const start=3*(id-offset)
     if(start+36>src.length)continue
     let low=50,high=0,min=50,max=0,valid=true
     for(let j=start;j<start+36;j++){
       const v=src[j],y=p.getY(v)
       if(venue.getX(v)!==71){valid=false;break}
       const d=bahrainLocal(p.getX(v),p.getZ(v))[1]
       low=Math.min(y,low);high=Math.max(y,high)
       min=Math.min(min,d);max=Math.max(max,d)
     }
     if(!valid||Math.abs(low-3.06)>.04&&Math.abs(low-5.89)>.04||Math.abs(high-low-1.05)>.012||Math.abs(max-min-.793)>.025)continue
     savedPanes.push([start,src.slice(start,start+36)])
     for(let j=start;j<start+36;j+=3)src[j+1]=src[j+2]=src[j]
   }
 }
 let previous,parts,show=false
 function activate(){
   parts=assemble(light,letters)
   const near=parts.shell()
   apron(base.parent,near[0])
   previous=src.slice(first,limit)
   for(let i=first;i<limit;i+=3){
     let y=20,d=100
     for(let j=i;j<i+3;j++){
       const a=src[j]
       if(venue.getX(a)!==71){d=100;break}
       d=Math.min(d,bahrainLocal(p.getX(a),p.getZ(a))[1])
       y=Math.min(y,p.getY(a))
     }
     // 3階の折返し口に立つ2面だけは、同じ奥行から始まる背面外装と分ける。
     const stairDoor=i/3+offset
     if(y<8.25&&(d<29.38||d<29.41&&(stairDoor===20897||stairDoor===20898)))src[i+1]=src[i+2]=src[i]
   }
   openPanes()
   index.needsUpdate=true
   for(const obj of near)attachDetail(parent,obj)
 }
 function deactivate(){
   releaseChildren(parent,renderer);parts=null
   for(const [start,part] of savedPanes)src.set(part,start)
   savedPanes=null
   src.set(previous,first);previous=null;index.needsUpdate=true
 }
 return pos=>{
   const [u,d]=bahrainLocal(pos.x,pos.z)
   const distance=Math.hypot(Math.max(0,Math.abs(u-6.31)-6.5),Math.max(0,Math.abs(d-17.7)-17.7),Math.max(0,pos.y-13.8))
   if(!show&&distance<35){activate();show=true}
   else if(show&&distance>42){deactivate();show=false}
   // 展示と店は 32 m まで近づいた時に足し、歩いて来た時の一度の負荷を分ける。
   if(parts?.rooms&&distance<32){
     for(const obj of parts.rooms())attachDetail(parent,obj)
     parts.rooms=null
   }
 }
}
