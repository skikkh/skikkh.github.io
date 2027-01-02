import {record,follow,outline} from './ext-l-ink.js'
import {windMenuFrames} from './wind-food-menus.js'
// 風の広場、好きやねん大阪フードコート WEST SIDE。価格の赤帯は公式VR Kaze-73〜75に合わせる。
// 5月の写真は色と書式、細字、同じ料理の形に限り、改定前の価格を取り込まない。
import * as T from './lib/three.module.min.js'

const red='#b6281c',black='#252522',gold='#ffe23d',blue='#1c365e',white='#fffdef'
export function artist(c){
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,color,rot=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,rot,0,2*Math.PI);c.fill()
 }
 function shape(col,s){c.fillStyle=col;c.fill(new Path2D(s),'evenodd')}
 // 手で起こした題字や商標の字。画像でなく輪郭のまま塗る。
 function mark(col,s){if(!outline(c,s,col,{even:true}))shape(col,s)}
 function line(col,w,s){c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(s))}
 function grad(x,y,w,h,...colors){
   const g=c.createLinearGradient(x,y,x+w,y+h)
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
   return g
 }
 function text(s,x,y,w,h,col=black,bold=800,outline='',edge=0){
   c.save();c.translate(x+w*.5,y+h*.51)
   c.font=bold+' '+h+'px "Arial","Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
   // 1字だけの時は全角の枠に合わせる。外形に合わせると「ー」「一」「、」「I」が太い四角になる。
   const m=c.measureText([...s].length>1?s:s==='I'?'N':/[ぁ-んァ-ヶー一・、。「」『』〜]/.test(s)?'国':s),z=h*.9/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
   c.scale(w/Math.max(.1,m.width),z)
   const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
   if(outline){c.strokeStyle=outline;c.lineWidth=edge||h*.044;c.strokeText(s,0,dy)}
   c.fillStyle=col;c.fillText(s,0,dy)
   if(bold>=900){
     c.strokeStyle=col;c.lineWidth=h*.024;c.strokeText(s,0,dy)
   }
   c.restore()
 }
 // 縦組みの1字。長音とかっこは横に寝かせ、句読点と小さい仮名は右上へ寄せる。
 function upright(s,x,y,w,h,...more){
   if(/[ー〜「」『』（）]/.test(s)){
     c.save();c.translate(x+w/2,y+h/2);c.rotate(Math.PI/2);text(s,-h/2,-w/2,h,w,...more);c.restore()
   }else if(/[、。]/.test(s))text(s,x+w*.58,y-h*.58,w,h,...more)
   else if(/[ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/.test(s))text(s,x+w*.09,y-h*.08,w,h,...more)
   else text(s,x,y,w,h,...more)
 }
 function tile(x,y,w,h,draw){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw();c.restore()
 }
 function plate(wide=false){
   for(const [w,h,col]of [[263,154,'#76512a'],[259,155,white],[241,139,'#483d3c'],[232,135,'#dddec8'],[229,131,'#fef6e6']]){
     oval(0,0,wide?w*1.2:w,h,col)
   }
 }
 function fleck(x,y,w,h,count,col,size=1){
   for(let j=0;j<count;j++){
     const a=j*2.39996,r=Math.sqrt((j+.5)/count)
     oval(x+Math.sin(a)*r*w,y+Math.cos(a)*r*h,(2+j%3)*size,(.9+j%2)*size,col[j%col.length],a*1.7)
   }
 }
 function bowl(id){
   if(id==='tako'){
     shape('#402622','M-280,-42L208,-136L283,70L-191,171Z')
     shape('#dbad77','M-276,-40L197,-123L267,64L-194,165Z')
     for(let j=0;j<8;j++){
       const x=(j%4-1.5)*111+(j>=4?24:-20),y=j<4?-32:44
       oval(x,y,62,51,grad(x-20,y-49,4,88,'#f9c375','#b04417','#771e0a'))
       oval(x,y-12,58,32,grad(x,y-32,5,52,'#632012','#953214','#9a4019'))
       for(let n=0;n<6;n++)line('#fff1d3',4,'M'+(x-55+n*15)+','+(y-33+n%2*8)+'l32,60')
       fleck(x,y-12,48,25,30,['#463d18','#d8b18c','#c58051'])
     }
     return
   }
   if(id==='beer'){
     for(let i=0;i<2;i++){
       c.save();c.translate(i?31:-92,40);c.rotate(i?.29:-.45)
       box(41,-35,50,114,'#e8e4c9');box(44,-24,28,89,'#a37d37')
       box(-55,-147,111,245,grad(-53,0,95,0,'#fcdf84','#d48e07','#fac748','#d69a26'))
       for(let j=0;j<4;j++)box(-49+j*29,-81,6,161,'#fff5ab88')
       box(-57,-159,116,61,white)
       for(let j=0;j<4;j++)oval(-43+j*29,-157,18,10+j%3,white)
       box(-58,85,117,25,'#f4eed8');c.restore()
     }
     return
   }
   if(id==='udon'){
     oval(0,0,248,157,'#312520');oval(0,-5,237,144,'#e9dda1')
     for(let j=0;j<14;j++)line(j%2?'#ffffe6':'#edce85',8,'M'+(-184+j*21)+',-76q-50,65 4,148')
     fleck(-112,-66,86,44,154,['#5d7c2a','#70873b','#cfc04a','#435314'],1.87)
     for(let i=0;i<2;i++){
       c.save();c.translate(-28+i*94,20);c.rotate(.51)
       oval(0,5,47,137,'#eaa846')
       fleck(0,11,45,135,227,['#f5bc59','#cc882a','#fff3ad','#fad480'],2.3)
       shape('#c4531b','M-19,-111L-14,-151L1,-134L17,-154L16,-110Z')
       c.restore()
     }
     return
   }
   if(id==='bowl'){
     oval(0,2,241,157,'#282327');oval(0,-1,232,149,white)
     fleck(0,0,203,119,548,['#fdeccf','#e7ca9a','#fffae6'],1.47)
     for(let i=0;i<59;i++){
       const a=i*2.4,r=Math.sqrt(i/60),x=156*r*Math.cos(a),y=91*r*Math.sin(a)
       c.save();c.translate(x,y);c.rotate(a*.8)
       oval(0,0,46,22,grad(0,-20,0,39,'#8c4625','#d89555','#683722'))
       line('#efc184',3,'M-39,3Q-22,-14 0,0T34,2');c.restore()
     }
     fleck(2,-31,47,22,88,['#452b24','#44392b'],1.75)
     return
   }
   if(id==='western'){
     plate(true)
     oval(-114,6,92,82,'#f1eacb')
     oval(67,17,146,114,grad(0,-32,0,147,'#6e2719','#461917','#331710'))
     oval(70,0,130,86,'#4e2113')
     fleck(69,-17,123,73,432,['#893b14','#a04520','#541f13','#381813'],1.8)
     line('#c96a37',7,'M-43,-7Q-1,-73 64,-69')
     oval(163,-62,33,22,'#ca4221');oval(118,-79,28,17,'#487034')
     return
   }
   plate()
   if(id==='sea'){
     oval(0,0,212,125,'#331c1c')
     for(let i=0;i<14;i++){
       c.save();c.rotate(.45*i);c.scale(1,i%2?.62:.8)
       oval(105,0,77,31,['#c83628','#d0754b','#fff0c9','#c74138'][i%4])
       for(let k=0;k<4;k++)box(61+k*28,-23,4,37,'#edd2ba')
       c.restore()
     }
     fleck(0,1,56,36,56,['#ed5f21','#d84409','#f7b53c'],2.9)
   }
 }
 function sweets(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   shape('#d3a472','M-146,-32L-17,225L64,-47Z')
   oval(-42,-41,111,84,'#ca8838')
   for(let j=0;j<9;j++){
     const x=-89+j*12,y=-53+38*Math.sin(j*4)
     oval(x,y,34,32,white);oval(x+8,y,12,18,j%2?'#bf1e18':'#f4ab2a',.12*j)
   }
   shape('#c88638','M53,82L111,230L169,81Z')
   for(let i=0;i<7;i++){
     oval(108,68-i*24,65-i*7,23,i%2?'#d73853':'#fff7e6',-.29)
   }
   c.restore()
 }
 return {box,oval,shape,mark,line,grad,text,tile,upright,bowl,sweets}
}

// 1枚に写る値段と、方立をまたぐ2枚分を区別。単価と税込表示を混ぜない。
function prices(scale){
 const a=document.createElement('canvas')
 a.width=a.height=2048*scale
 const c=record(a,a.getContext('2d',{alpha:false}));c.scale(scale,scale)
 const {box,text,line,grad,tile,bowl,sweets,oval,shape}=artist(c)
 box(0,0,2048,2048,'#292732')
 const one=(i,draw)=>tile((i%4)*512+4,Math.floor(i/4)*512+4,504,504,draw)
 const two=(i,draw)=>tile((i%4)*512+4,Math.floor(i/4)*512+4,1016,504,draw)
 function ground(w){
   box(0,0,w,504,grad(10,3,w*.4,410,'#ffea48','#ffdd2c','#efb30f'))
 }
 function bottom(x,n){
   box(x,427,504,77,'#bf1c1a')
   if(n){
     text('フードコート総席数',x+6,439,309,49,white,900)
     text('430',x+320,434,137,61,gold,900)
     text('席',x+458,440,38,27,white,900);text('以上',x+458,469,39,21,white)
   }else{
     text('テイクアウト',x+21,436,340,58,white,900);text('OK',x+366,433,114,63,gold,900)
   }
 }
 function label(x,title,en,w,h){
   text(title[0],x,7,w/title.length,h,red,900)
   text(title.slice(1),x+w/title.length,7,w-w/title.length,h,black,900)
   const name=en.split(' ')
   if(name.length>1&&name[0]!=='Beef'){
     text(name[0],x+w+5,27,478-w-x,22,black,700)
     text(name.slice(1).join(' '),x+w+5,50,478-w-x,20,black,700)
   }else if(en)text(en,x+w+5,40,478-w-x,29,black,700)
 }
 function number(x,y,price,w,h,from=true){
   text(price,x,y,w,h,red,900,white,8)
   text(from?'円〜':'円',x+w+5,y+h*.38,from?87:47,h*.46,black,900)
 }
 function art(id,x,y,sx=1,sy=sx){
   c.save();c.translate(x,y);c.scale(sx,sy);bowl(id);c.restore()
 }
 for(const [n,id,ja,en,p,t]of [
   [0,'bowl','牛丼','Beef bowl','1,000',0],[1,'tako','たこ焼き','Takoyaki','400',1],
   [2,'western','洋食','Western food','1,200',0],[3,'udon','うどん','Udon','1,200',1],
   [4,'tako','たこ焼き','Takoyaki','500',0],[5,'sea','海鮮丼','Seafood rice bowl','1,200',1]
 ]){
   one(n,()=>{
     ground(504)
     art(id,252,350,.91,.9)
     if(id==='tako'){
       text('た',14,9,119,125,red,900)
       text('こ焼き',132,9,355,125,black,900)
       text('Takoyaki',233,131,103,22)
     }else label(23,ja,en,ja.length===3?370:309,132)
     if(n===0){text('牛肉盖饭',345,76,77,21,black,600);text('쇠고기 덮밥',345,102,96,22,black,600)}
     if(n===1||n===4){text('章鱼小丸子',346,131,79,22,black,600);text('타코야끼',434,131,58,22,black,600);for(const x of [341,429])line(black,1.6,'M'+x+' 149l5 -14')}
     if(n===2){text('西餐',336,86,46,24,black,600);text('양식',415,86,46,24,black,600);line(black,1.6,'M395 106l7 -17')}
     const broad=p.length===5
     if(n===4){
       oval(234,218,118,60,'#f9c0a2')
       oval(237,214,106,52,white)
       text('500',150,168,155,84,red,900)
       text('円',302,199,34,43,black,800)
       text('円〜',358,182,103,64,black,900)
     }else number(broad?30:109,id==='tako'?162:146,p,broad?351:264,111)
     bottom(0,t)
   })
 }
 one(6,()=>{
   ground(504);art('beer',402,239,1.2,1.75)
   text('生',16,56,135,154,blue,900,white,5)
   text('ビール',145,56,333,154,blue,900,white,5)
   oval(150,41,115,38,'#db441f',-.11)
   text('600',13,273,345,175,red,900,white,11)
   text('円〜',368,346,119,75,black,900)
 })
 one(7,()=>{
   box(0,0,504,504,grad(0,0,0,504,'#f2fcfd','#eaffff','#74c9ed'))
   for(let k=0;k<3;k++){
     oval(87+k*164,346,79,71,['#f17364','#9ed0c4','#d2d9ed'][k])
     oval(87+k*164,370,81,34,'#faffff')
   }
   text('かき氷',16,34,472,98,red,900,white,5)
   for(let k=0;k<3;k++){
     const x=91+k*154,y=273-[0,44,15][k]
     box(x-51,y,104,86,'#28455f')
     box(x-63,y,126,13,white)
     oval(x,y-30,58,42,['#b1d898','#fb8192','#f4ffff'][k])
     oval(x,y-46,51,30,'#ffffff8c')
   }
   text('500',159,382,256,110,red,900,white,5)
   text('円',420,434,56,51,black,900)
 })
 for(const [n,id,title,en,price] of [
   [8,'bowl','牛丼','Beef bowl','1,000'],[10,'sea','海鮮丼','Seafood rice bowl','1,200'],
   [12,'udon','うどん','Udon','1,200']
 ]){
   two(n,()=>{
     ground(1016)
     art(id,258,217,1.26,1.6)
     text(title[0],523,25,400/title.length,166,red,900)
     text(title.slice(1),523+400/title.length,25,400-400/title.length,166,black,900)
     if(id==='sea'){
       text('Seafood',928,61,74,23,black,700)
       text('rice bowl',928,85,74,21,black,700)
     }else if(en)text(en,931,60,72,36,black,700)
     number(535,252,price,353,140)
     bottom(0,0);bottom(512,1)
   })
 }
 two(14,()=>{
   ground(1016)
   sweets(174,173,1.09)
   for(const [i,name,val]of [[0,'クレープ','850'],[1,'ソフトクリーム','950']]){
     const y=18+i*215
     text(name[0],353,y,564/name.length,127,red,900)
     text(name.slice(1),353+564/name.length,y,357-564/name.length,127,black,900)
     text(val,715,y+3,218,128,red,900)
     text('円',941,y+57,61,68,black,900)
   }
   line('#94631e',2,'M353,207H1009')
   bottom(0,0);bottom(512,1)
 })
 return a
}

// Kaze-75側を左端とする。点群で追った方立の中心。H棟の壁の位置は既設を維持。
export const windFoodPanes=[-16.95,-15.84,-14.75,-13.71,-12.65,-11.59,-10.5,-9.46,-8.4,-7.35,-6.3,-5.25,-4.2,-3.15,-2.1,-1.05,0.04,1.01,2.02,3.03,4.03,5.01,6.02,7.03,8.04,9.06,10.08,11.11,12.28,13.39,14.56,15.74,16.57,17.81,18.86,20.03,21.22,22.17,23.13,24.12,24.94]

export function windFoodSheet(meshes,light,frame,venue,name,width,height,draw,sheets,perPane=false,plane=8.056){
 const xyz=[],uv=[]
 for(const [left,right,bottom,top,x,y,w,h,depth=.051,round=false]of sheets){
   if(round){
     const rim=(s,t)=>{
       xyz.push(left+(right-left)*s,bottom+(top-bottom)*t,plane+depth)
       uv.push((x+1+s*(w-2))/width,1-(y+1+(1-t)*(h-2))/height)
     }
     for(let j=0;j<64;j++){
       rim(.5,.5)
       for(const a of [j,j+1])rim(.5+.5*Math.cos(a*Math.PI/32),.5+.5*Math.sin(a*Math.PI/32))
     }
     continue
   }
   for(const i of [0,1,2,2,3,0]){
     const s=+(i===1||i===2),t=+(i>1)
     xyz.push(s?right:left,t?top:bottom,plane+depth)
     uv.push((x+1+s*(w-2))/width,1-(y+1+(1-t)*(h-2))/height)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(xyz.length/3).fill(venue),1))
 g.computeVertexNormals();g.computeBoundingSphere()
 const tex=new T.Texture(),m=follow(light.material(10,tex,[1,1,1]),tex)
 m.addEventListener('dispose',()=>tex.dispose())
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
   result=.42*result+base*vec3(.61,.578,.532)*(.97+.03*power);
   if(any(isnan(result))`)
 const face=new T.Mesh(g,m)
 face.name=name
 face.position.copy(frame.position);face.rotation.copy(frame.rotation)
 const compact=innerWidth<800||navigator.maxTouchPoints>1
 g.computeBoundingBox()
 const bounds=g.boundingBox
 const point=new T.Vector3(),q=face.quaternion.clone().invert()
 let state=0
 face.onBeforeRender=(_r,_s,camera,_g,active)=>{
   if(active!==m)return
   point.setFromMatrixPosition(camera.matrixWorld).sub(face.position).applyQuaternion(q)
   let d=bounds.distanceToPoint(point)
   if(perPane){
     if(d<4.35){
       d=Infinity
       for(const [l,r,lo,hi] of sheets){
         const x=Math.max(l-point.x,0,point.x-r)
         const y=Math.max(lo-point.y,0,point.y-hi)
         d=Math.min(d,Math.hypot(x,y,point.z-plane-.079))
       }
     }
   }
   const level=d<(perPane?(state===2?3.5:2.65):(state===2?15:10))?2:1
   if(level===state)return
   if(state)tex.dispose()
   tex.image=draw(level===1?.25:compact?.75:1)
   tex.anisotropy=compact?4:8
   tex.needsUpdate=true;state=level
 }
 meshes.push(face)
}

export function windFoodPrices(meshes,light,frame,venue){
 windMenuFrames(meshes,light,frame,venue)
 const rows=[],p=windFoodPanes
 // ガラス越し。端の壁、扉、外から見えるポスター枠を跨がない。
 for(const [j,k]of [[0,0],[3,1],[4,2],[7,3],[8,8],[9,9],[10,10],[11,11],[12,12],[13,13],[14,14],[15,15],
    [27,7],[30,6],[32,4],[35,5]]){
   rows.push([p[j]+.063,p[j+1]-.063,.17,k===6?1.185:1.092,(k%4)*512+4,Math.floor(k/4)*512+4,504,504])
 }
 windFoodSheet(meshes,light,frame,venue,'風の広場・食堂の価格と座席の十六面',2048,2048,prices,rows)
}
