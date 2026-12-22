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
   const m=c.measureText(s),z=h*.9/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
   c.scale(w/Math.max(.1,m.width),z)
   const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
   if(outline){c.strokeStyle=outline;c.lineWidth=edge||h*.044;c.strokeText(s,0,dy)}
   c.fillStyle=col;c.fillText(s,0,dy)
   if(bold>=900){
     c.strokeStyle=col;c.lineWidth=h*.024;c.strokeText(s,0,dy)
   }
   c.restore()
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
 return {box,oval,shape,line,grad,text,tile,bowl,sweets}
}

// 1枚に写る値段と、方立をまたぐ2枚分を区別。単価と税込表示を混ぜない。
function prices(scale){
 const a=document.createElement('canvas')
 a.width=a.height=2048*scale
 const c=a.getContext('2d',{alpha:false});c.scale(scale,scale)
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
       text('Takoyaki',233,131,105,23)
     }else label(23,ja,en,ja.length===3?370:309,132)
     if(n===0)shape('#624427','M411,104 405,103 400,105 392,105 394,108 390,112 394,114 403,114 404,115 402,118 404,120 407,118 406,116 410,111 408,108ZM391,117 382,116 385,114 383,109 385,106 381,103 376,106 377,108 374,112 377,114 375,115 376,116 371,118 363,116 367,113 363,109 365,106 348,106 350,111 347,114 352,117 360,117 361,120 389,120ZM418,117 422,120 425,118 434,117 439,110 443,113 442,116 448,119 456,115 454,114 460,108 446,106 439,109 424,108 423,103 421,102 422,105 419,106 421,107ZM386,85 387,82 392,83 389,87ZM370,82 373,84 371,88 367,85ZM417,80 418,84 416,86 423,94 424,92 438,94 442,92 441,90 434,88 435,85 432,79ZM347,82 349,84 347,89 353,93 360,89 387,89 388,96 395,93 391,90 396,87 401,90 399,91 399,94 408,94 411,86 411,80 407,79 399,80 399,85 397,87 392,84 396,81 393,80 388,81 379,79 368,81 354,79Z')
     if(n===1||n===4)shape('#624427','M372,157 392,157 384,154 374,155ZM355,154 355,156 365,156 364,154ZM433,152 440,152 447,157 456,157 451,153 448,154 445,152ZM355,148 367,150 369,152 375,150 388,150 396,154 413,151 427,155 430,152 414,150 399,152 394,149ZM431,142 434,146 442,145 447,147 452,145 455,147 474,147 474,144 472,145 469,143 452,144 449,142ZM369,139 370,142 417,145 414,142 381,141 373,138Z')
     if(n===2)shape('#624427','M396,116 398,121 409,123 411,122 408,118 400,118ZM394,109 402,112 413,112 411,109 408,111 405,109ZM336,93 336,98 341,97 343,99 351,100 358,98 361,100 360,102 362,102 364,99 366,100 366,106 363,109 357,107 349,108 344,105 347,108 342,110 342,107 339,107 336,104 336,114 378,114 374,109 376,107 374,104 376,102 375,99 380,96 378,93ZM453,77 451,79 453,83 456,84 456,87 462,90 461,92 458,91 455,94 453,111 456,114 455,116 460,119 459,120 467,120 468,121 466,123 468,124 469,122 472,122 472,116 467,116 457,112 460,110 459,105 461,98 472,99 472,87 465,87 459,82 455,83 454,79 456,77 458,80 472,77ZM445,77 435,77 436,81 434,102 437,115 435,117 419,115 421,125 429,125 431,122 440,120 440,115 443,109 446,107 447,108 442,105 441,96 443,92 441,85 445,81 446,82Z')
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
   shape('#fff5bf','M105,49 109,47 110,48 108,49 113,53 109,54ZM108,28 110,32 115,34 117,37 115,43 105,42 103,40 103,32ZM135,24 136,31 141,38 142,47 140,53 149,54 151,50 146,47 147,39 144,31 148,29 145,28 142,24ZM136,52 128,47 132,43 129,36 128,40 125,42 124,47 115,46 116,48 114,50 112,48 114,44 122,44 118,43 117,41 121,41 123,34 130,31 117,23 113,23 111,28 106,25 70,24 66,26 64,25 53,27 53,29 60,32 58,36 53,36 57,38 59,37 63,40 63,49 68,51 69,54 67,55 51,50 51,56 56,57 60,55 64,56 66,59 70,59 76,55 99,57 100,55 96,55 94,53 93,47 90,49 82,49 78,46 76,47 77,49 75,51 72,49 70,50 70,48 66,45 66,35 62,32 64,30 71,29 72,31 73,29 77,31 85,30 87,35 85,38 82,36 83,38 84,37 88,39 89,30 92,26 95,27 100,34 100,39 98,42 102,42 106,45 103,49 105,53 102,56 105,59 115,59 117,56 118,48 130,56 134,56ZM51,13 51,17 57,15 144,15 147,18 152,19 153,23 164,33 167,32 171,34 167,45 168,53 165,56 160,56 159,59 153,58 144,62 140,62 167,62 163,61 169,56 170,46 174,40 172,37 179,34 181,35 177,31 175,32 175,28 173,28 170,24 169,27 163,23 161,19 159,20 158,17 153,14 154,13Z')
     shape('#183b59','M163,244 164,247 196,247 201,245 201,243 192,244 182,242ZM115,240 111,240 111,238 108,236 106,238 101,237 101,241 97,244 96,242 93,244 37,243 31,244 29,247 100,247 106,243 115,243ZM154,235 156,234 157,236 155,237ZM29,231 29,235 40,237 54,236 57,234 62,236 70,235 73,237 94,237 96,235 86,233 79,235 73,231 57,231 48,233 36,233ZM204,232 197,230 173,230 154,233 155,237 152,239 151,238 140,243 131,242 129,239 128,241 130,242 125,244 125,246 150,246 156,243 161,238 162,234 185,233 203,235ZM111,235 120,233 143,234 147,233 148,231 131,229 123,230 121,228 116,228 111,233ZM82,227 84,229 90,229 93,227 108,227ZM226,223 219,222 207,225 200,223 186,224 224,226ZM156,221 161,224 176,223 161,223ZM29,219 128,219 131,217 29,217Z')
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
   shape('#234d6b','M460,419 462,421 489,421 473,418ZM460,412 460,414 491,414 486,412 479,412 477,414 473,411 466,410ZM462,404 463,406 471,405ZM486,401 484,405 489,405ZM481,398 479,403 474,405 482,406 480,401ZM444,392 444,397 448,397 450,399 452,416 444,421 444,424 449,424 454,420 454,399ZM470,391 489,391 485,389 475,389ZM461,384 454,382 457,379 455,377 448,380 444,386 458,389 461,387ZM468,377 468,381 474,380 472,376ZM467,370 471,373 477,372 479,370 490,371 491,376 489,378 489,383 491,382 491,370Z')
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
 const tex=new T.Texture(),m=light.material(10,tex,[1,1,1])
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
