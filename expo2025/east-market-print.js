import {record} from './ext-l-ink.js'
// 東のJAPANマルシェ。大阪産(もん)名品の会。窓と戸の採寸順に取り付ける。
import {artist,windFoodSheet} from './wind-food-print.js'
const red='#ab0b32',ink='#241e1e',paper='#fffefa',black='#191819'
function stamp(f,x,y,w){
 const {c,shape,mark}=f
 c.save();c.translate(x,y);c.scale(w/680,w/680)
 shape(red,'M133,314 140,311 156,316 193,321 209,327 224,347 225,360 222,366 213,374 194,382 172,387 160,387 152,384 143,370 141,347 135,332ZM399,309 431,292 454,288 468,289 490,305 507,323 518,341 518,355 513,365 493,384 477,391 438,392 425,386 416,385 394,363 386,348 387,328ZM115,248 107,262 109,286 96,309 87,313 83,310 81,299 76,303 70,330 68,357 71,376 95,412 120,434 144,445 175,450 226,447 262,437 287,417 304,390 309,365 308,342 298,317 272,284 247,267 229,259 203,252 166,251 143,243 131,243ZM352,263 340,276 331,292 323,322 323,340 332,372 347,398 366,417 393,436 418,447 455,455 479,455 506,451 548,431 573,408 581,397 593,371 592,348 583,319 566,294 530,262 496,248 462,247 432,238 398,241 375,249ZM190,116 192,120 190,134 186,138 189,143 189,172 185,175 182,152 183,122 186,117ZM246,110 264,93 281,84 290,83 306,89 339,114 356,132 359,156 353,173 342,181 316,189 279,193 253,186 240,170 234,143 237,126 243,119ZM185,97 176,117 174,134 170,143 176,180 183,192 201,207 240,225 292,235 351,237 397,216 409,203 419,183 422,172 424,136 419,122 400,93 373,70 348,53 312,36 299,33 270,34 252,59 227,64 204,76Z')
   mark(ink,'M613,606 618,601 624,602 626,605 624,613 635,615 643,624 648,623 649,615 654,611 661,619 660,632 648,640 638,638 630,630 621,635 616,634 608,623ZM602,601 597,611 597,625 606,639 616,646 644,649 658,643 667,633 668,607 660,597 650,591 619,587ZM244,582 247,608 255,632 256,601 251,587ZM131,581 127,593 142,610 172,627 195,633 206,632 205,628 214,614 209,609 147,577 138,577ZM465,621 465,626 477,636 495,643 517,647 548,643 571,635 580,627 575,625 554,630 536,631 534,627 538,618 550,610 541,602 541,599 553,590 541,588 527,577 516,577 510,585 501,585 499,582 502,579 502,574 497,572 487,575 473,599 482,600 496,587 504,590 508,594 508,601 496,602 492,606 510,616 510,628 505,631 476,619ZM340,558 352,559 361,564 368,572 369,588 365,597 360,596 333,575ZM596,526 605,524 611,514 617,514 623,526 635,527 638,530 636,534 621,537 621,539 631,540 634,543 633,546 628,547 627,551 634,552 640,546 643,534 649,538 651,548 647,559 635,568 620,565 599,544 604,535ZM599,513 589,530 589,550 606,569 625,573 644,571 659,560 663,552 663,535 649,516 637,510 611,508ZM313,500 312,508 317,512 310,564 311,593 315,599 324,604 326,592 332,585 336,592 356,610 355,615 331,645 352,636 373,618 396,622 417,622 420,619 403,615 383,606 391,589 391,579 383,562 362,546 343,540 343,527 347,522 382,527 386,522 383,511 369,504 355,501ZM51,630 64,631 78,623 90,611 106,589 120,557 136,557 160,549 179,533 183,521 128,519 123,513 123,495 120,491 114,494 112,512 108,516 72,508 43,491 33,492 28,499 28,510 41,527 77,548 95,551 101,555 96,571 85,590ZM563,558 547,552 524,548 521,545 527,534 525,529 540,524 541,521 519,520 503,501 483,490 475,489 466,496 466,499 486,520 444,522 452,527 484,529 488,544 445,542 441,545 452,561 440,582 435,605 440,607 450,598 472,563 542,568 553,566ZM223,488 220,493 225,504 248,515 244,520 241,532 244,548 254,559 274,571 278,576 267,600 276,601 284,598 300,584 301,570 293,559 275,548 269,539 289,528 289,517 276,502 262,493 237,485Z')
 f.text('Osaka-mon Meihin',48,683,591,60,ink,800)
 c.restore()
}
export function marketPanel(meshes,light,frame,venue,title,width,height,sheets,paint,near=true){
 windFoodSheet(meshes,light,frame,venue,'JAPANマルシェ・'+title,width,height,k=>{
   const a=document.createElement('canvas')
   a.width=width*k;a.height=height*k
   const c=record(a,a.getContext('2d',{alpha:false}))
   c.scale(k,k)
   const f={...artist(c),c}
   f.box(0,0,width,height,ink)
   paint(f)
   return a
 },sheets,near,2.301)
}

function OsakaBoard(f){
 const {c,oval,shape,box,text,line,tile,grad,upright}=f
 function vertical(s,x,y,w,h,col=ink){
   for(const [j,k]of [...s].entries())upright(k,x,y+j*h,w,h*.935,col,800)
 }
 function snack(type,n,x,y){
   if(type==='mark'){stamp(f,x-41,y-41,82);return}
   c.save();c.translate(x,y)
   c.beginPath();c.arc(0,0,69,0,Math.PI*2);c.clip()
   const tones=['#6d3232','#ad7138','#ab3715','#776122','#c38352','#7b452f']
   const color=tones[n%6]
   box(-70,-70,140,140,grad(-51,-52,91,104,paper,'#e1cfb2',color))
   if(type==='box'||type==='tube'){
     c.rotate(-.13+(n%3)*.19)
     box(-57,-56,113,124,ink)
     box(-53,-55,108,121,['#7d1720','#9a6323','#47a080','#dcd1a9','#9a4229'][n%5])
     for(let j=0;j<4;j++){
       const p=-47+24*j
       box(p,-49,23,111,[paper,'#493629','#e4ad5c','#313027'][j])
       box(p+2,-39,18,16,'#a3312b')
       line(j?paper:ink,3,'M'+(p+6)+' -13l8 33m0 -14l-8 27')
     }
   }else if(type==='roll'){
     for(let j=0;j<4;j++){
       const u=-32+(j%2)*62,v=-29+(j>>1)*61
       oval(u,v,35,33,'#754022')
       oval(u-2,v-3,29,30,'#c88d3d')
       oval(u-4,v-2,20,19,'#efbb64')
       oval(u-3,v-3,11,9,'#936232')
     }
   }else if(type==='package'){
     const base=['#f8f0d9','#fcdb7b','#ebf4df','#e2b198'][n%4]
     c.rotate(.11*(n%7)-.3)
     box(-53,-69,108,140,base);box(-53,34,108,22,color)
     oval(1,-19,43,44,paper)
     for(let j=0;j<4;j++)box(-22+13*j,-39,6,34+(n+j)%3*7,'#675047')
   }else if(type==='grill'){
     box(-70,-70,140,140,'#33241c')
     for(let k=0;k<3;k++){
       c.save();c.translate(-37+k*32,12);c.rotate(-.4)
       box(-2,-71,4,152,paper)
       for(let m=0;m<4;m++){
         const y=-58+28*m
         oval(0,y,16,20,'#743018')
         oval(1,y,14,17,'#c46b27')
         oval(-4,y-8,4,5,'#ffd482')
       }
       c.restore()
     }
   }else if(type==='dumpling'){
     box(-70,-70,140,140,'#3e231b')
     for(let j=0;j<9;j++){
       const u=-43+44*(j%3),v=-43+44*Math.floor(j/3)
       oval(u,v,22,23,'#dc792b')
       oval(u-2,v-4,18,17,'#ed9b33')
       oval(u-6,v-7,7,6,'#f8c670')
     }
   }else if(type==='sweet'){
     for(let j=0;j<3;j++){
       oval(35*Math.cos(j*2.1),36*Math.sin(j*2.1),34,33,[ink,'#503122',paper][j],j)
       oval(35*Math.cos(j*2.1)-3,36*Math.sin(j*2.1)-7,25,21,[color,'#c89a66','#f4f0df'][j],j)
     }
   }else{
     oval(0,0,72,73,'#4d261e')
     oval(0,-1,68,67,'#c18236')
     for(let j=1;j<=48;j++){
       const u=8.25*Math.sqrt(j),a=j*2.399
       oval(Math.cos(a)*u,Math.sin(a)*u,10,11,[color,'#fff0a9','#c8a952','#7e2119','#30482a'][(n+j*7)%5],a)
     }
   }
   c.restore()
 }
 const foods=[
  ['box','package','tube','sweet','sweet','box','roll','sweet','rice','grill','mark','dumpling','package','sweet','tube','sweet','rice','dumpling','roll','sweet','package','rice','box','dumpling','rice','mark','grill','box','rice','package'],
  ['tube','rice','mark','grill','sweet','box','package','roll','sweet','rice','package','rice','box','rice','box','package','sweet','dumpling','mark','sweet','tube','grill','mark','box','tube','sweet','roll','dumpling','sweet','rice']
 ]
 function portrait(j){
   box(0,0,960,1192,grad(20,18,896,975,paper,'#f1efeb','#d8d7d4'))
   if(j===0){
     text('愛され続けるもん「名品」',122,24,673,45,black,750)
     stamp(f,179,135,639)
     vertical('お土産・お弁当',40,305,74,94,black)
     text('SOUVENIR・BENTO',133,1069,778,85,red,750)
     return
   }
   const a=j===1?80:32
   if(j===1)text('お土産・お弁当',207,51,543,56,black)
   else{
     text('おいしい老舗のたからばこ',153,34,654,48,black)
     text('〜大阪産（もん）名品〜',270,99,415,37,black)
   }
   const y0=243
   for(let i=0;i<5;i++)for(let k=0;k<6;k++){
     const x=115+k*146,y=y0+i*146
     const row=i*6+k
     const border=j===1?[0,7,8,14,16,17,22,23,28,29]:[0,7,8,14,16,17,19,20,24,25,26,27,28]
     if(border.includes(row)){
       oval(x,y,73,73,red)
       if([7,8,16,17].includes(row))box(x-73,y,146,143,red)
     }
   }
   for(const [k,tag]of foods[j-1].entries())snack(tag,k+j*7,115+(k%6)*146,y0+Math.floor(k/6)*146)
   if(j===1)text('SOUVENIR・BENTO',122,1041,716,66,ink)
   else{
     text('Treasure Box, filled with Food Culture of',39,1032,882,47,ink)
     text('Well Established Shops in Osaka',82,1093,793,48,ink)
   }
 }
 for(let j=0;j<3;j++)tile(j*976+8,8,960,1192,()=>portrait(j))
}
function osakaWindows(meshes,light,frame,venue,bays){
 const panels=[]
 for(let j=0;j<3;j++){
   for(const i of [13+j,17+j]){
     const [x,y]=bays[i],w=y-x-.103
     const wide=j===0,s0=wide?.051:j===1?.18:.257
     const left=x+s0,right=wide?y-.052:left+(j===1?w*.72:w*.787)
     panels.push([left,right,.626,wide?2.408:2.235,j*976+8,8,960,1192,.039])
   }
 }
 marketPanel(meshes,light,frame,venue,'大阪産の名品とお弁当',2928,1208,panels,OsakaBoard)
}
export function eastMarketPrint(meshes,light,frame,venue,bays){
 if(!bays?.length)return
 osakaWindows(meshes,light,frame,venue,bays)
 osakaDoors(meshes,light,frame,venue,bays)
}
function osakaDoors(meshes,light,frame,venue,bays){
 // East-057の左の戸は右側に白い三枚。右の戸は左側に「氷」「お弁当」「お土産」。
 const slots=[],pos=(j,off,b,w,h,x,y,u,v,depth=.044)=>{
   const mid=(bays[j][0]+bays[j][1])/2+off
   slots.push([mid-w/2,mid+w/2,b,b+h,x,y,u,v,depth])
 }
 pos(16,-.466,2.002,.321,.409,9,9,300,370)
 pos(16,-.445,1.677,.367,.291,328,9,422,327)
 pos(16,-.422,1.156,.279,.423,768,9,246,369)
 pos(16, .276,1.61,.211,.174,14,413,232,180)
 pos(16, .859,1.738,.154,.202,287,413,137,180,.112)
 pos(12, .361,1.687,.307,.249,463,413,263,188)
 pos(12, .356,1.367,.534,.286,11,636,481,257)
 pos(12, .297,.911,.354,.451,682,503,325,415)
 marketPanel(meshes,light,frame,venue,'大阪産の二組の戸',1024,944,slots,f=>{
   const {c,box,shape,line,text,tile,grad,oval}=f
   tile(9,9,300,370,()=>{
     box(0,0,300,370,paper)
     box(17,17,266,309,grad(14,18,255,300,'#1d3e67','#3c7fab','#376285'))
     for(let i=0;i<6;i++){
       for(let j=0;j<14;j++){
         const x=j*23-13+i%2*11,y=24+i*47
         line('#bbdae6',3,'M'+x+' '+y+'q12 -7 23 0')
       }
     }
     text('氷',43,39,214,238,'#c82339',900,paper,11)
     for(let i=0;i<5;i++){
       const x=18+i*54
       shape('#f9ffff','M'+x+' 325q18 -33 36 -27l-10 4q24 1 28 23Z')
       line('#367599',7,'M'+(x-10)+' 342q29 -24 54 0')
     }
   })
   tile(328,9,422,327,()=>{
     box(0,0,422,327,paper);box(7,7,408,157,'#a52539')
     text('お弁当',24,25,335,118,paper,900)
     text('お土産',24,188,335,116,'#a4273b',900)
   })
   tile(768,9,246,369,()=>{
     box(0,0,246,369,'#23569a')
     box(7,7,231,153,grad(15,12,186,112,'#2483bb','#7ec2de'))
     text('オリジナル',14,44,194,42,paper,800);text('サンドイッチ',12,96,220,42,paper,800)
     box(3,167,239,200,grad(0,193,220,140,'#402735','#74212b','#361624'))
     // 切り口を見せて並べたサンドイッチ。写真は小さく、具の種類は断定しない。
     for(const [x,y,a,g]of [[62,292,-.24,'#7d9a4a'],[176,286,.18,'#b8402f'],[120,346,.05,'#d8b04c']]){
       c.save();c.translate(x,y);c.rotate(a)
       box(-46,-34,92,68,'#f3e7d2');box(-46,-34,92,7,'#b98a56');box(-46,27,92,7,'#b98a56');box(-46,-9,92,18,g);box(-46,-13,92,4,'#fbf6ea')
       c.restore()
     }
   })
   tile(14,413,232,180,()=>{
     box(0,0,232,180,paper)
   })
   tile(287,413,137,180,()=>{
     box(0,0,137,180,'#c31a32');box(0,148,137,32,paper)
   })
   tile(463,413,263,188,()=>{
     box(0,0,263,188,paper)
   })
   tile(11,636,481,257,()=>{
     box(0,0,481,257,'#dcd7d3')
   })
   tile(682,503,325,415,()=>{
     box(0,0,325,415,paper)
   })
 },true)
}
