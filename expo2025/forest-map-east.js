import {localBadges} from './map-badges.js'
// 静けさの森の東側。Mori-07、06OC95883E と 8月13日の来場記録（写真 4624×3472）。
// 数字の出典は森東原寸.jpg。左が南、上が西。この面以外には距離を転用しない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {rangePrint} from './east-plaza-posts.js'
const x=71.519,z=-95.337
export function forestMapBlocked(X,Z){
  if(X<71||X>72||Z< -96.4||Z> -94.3)return false
  const a=Math.max(0,Math.abs(X-x)-.23),b=Math.max(0,Math.abs(Z-z)-.767)
  return a*a+b*b<.19*.19
}
const white='#f9faf9',ink='#3f4147',red='#da071e'
const zones={E:'#ce2332',X:'#bf56b7',S:'#ef682e',P:'#01a98e',L:'#86b832',W:'#006ab4',C:'#009fdd'}
const words=[
 ['現在地','You Are Here'],['案内所','Information'],['トイレ','Toilets'],['休憩所','Rest Area'],
 ['医療救護施設','Medical Assistance Facilities'],['祈祷室','Prayer Room'],
 ['当日登録端末','Registration Terminal'],['パーソナルモビリティ駐車場','Personal Mobility Parking Area'],
 ['レストラン','Restaurant'],['EXPOフードトラック','EXPO Food Truck'],['オフィシャルストア','Official Store'],['AED','AED']
]
export function forestPage(width,side='東'){
  const west=side==='西',south=side==='南',north=side==='北'
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=Math.round(width*5/11)
  const c=canvas.getContext('2d')
  c.scale(width/1100,canvas.height/500)
  function rect(a,b,w,h,k){c.fillStyle=k;c.fillRect(a,b,w,h)}
  function dot(a,b,r,k){c.fillStyle=k;c.beginPath();c.arc(a,b,r,0,2*Math.PI);c.fill()}
  function capsule(a,b,w,h,k){c.beginPath();c.fillStyle=k;c.roundRect(a-w/2,b-h/2,w,h,h/2);c.fill()}
  function path(d,k,w){
    const p=new Path2D(d)
    if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(p)}
    else{c.fillStyle=k;c.fill(p)}
  }
  function txt(a,b,t,s=13,align='left',length=300,k=white,rim=0){
    c.font='bold '+s+'px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans",sans-serif'
    c.textAlign=align;c.textBaseline='middle'
    if(rim){c.lineJoin='round';c.lineWidth=rim;c.strokeStyle=k===ink?white:'#0003';c.strokeText(t,a,b,length)}
    c.fillStyle=k;c.fillText(t,a,b,length)
  }
  function pair(a,b,ja,en,s,align='left',len=210,k=white,rim=0){
    txt(a,b,ja,s,align,len,k,rim)
    txt(a,b+s*1.04,en,s*.71,align,len,k,rim)
  }
  function symbol(i,a,b,r,inverse=false){
    const f=inverse?white:ink,g=inverse?ink:white
    c.save();c.translate(a,b);c.scale(r/10,r/10)
    const fill=d=>path(d,f),stroke=(d,w=1.3)=>path(d,f,w)
    if(i===11){
      rect(-9,-4.7,18,9.4,g);txt(0,.4,'AED',7,'center',16,f)
    }else if(i===0){
      dot(0,0,10,white);dot(0,0,9.3,red);dot(.1,-4.8,4.1,white);dot(0,-6.8,1.97,'#0056a2')
    }else{
      dot(0,0,10,g)
      if(i===1){
        dot(0,-5.7,1.7,f)
        fill('M-3 -2.8H1.5V5.8H3V7H-3V5.8H-1.7V-1.7H-3Z')
      }else if(i===2){
        dot(-3.4,-5.3,1.25,f);dot(3.4,-5.3,1.25,f)
        fill('M-4 -3.6H-2.8Q-1.7 -3.6 -1.4 -2L-.6 1H-1.5L-2.6 -2L-1 3H-2.9V7H-4V3H-5.7L-4.3 -2L-5.4 1H-6.4L-5.3 -2.5Q-5 -3.6 -4 -3.6M.8 1V-2Q.8 -3.6 2.2 -3.6H4.5Q6 -3.6 6 -2V1H5V-2H4.7V7H3.6V1H3.1V7H2V-2H1.8V1Z')
      }else if(i===3){
        dot(-1.55,-4.5,.97,f);dot(1.55,-4.5,.97,f)
        fill('M-2.6 -3.3H-1V.9H-4.4L-6.6 4H-7.9L-5.8 -.8H-3.7L-3.3 -2.1L-5.2 -1.3H-6.5L-4 -3Z M1 -3.3H2.7L3.2 -.8H5.6L7.5 4H6.1L4.3 .9H1Z M-5 1.6H4.6V2.6H-4V5H-5Z')
      }else if(i===4){
        rect(-6,-1.8,12,3.6,f);rect(-1.8,-6,3.6,12,f)
      }else if(i===5){
        dot(-1.9,-5.2,1.37,f)
        fill('M-2.7 -3.6Q-1.3 -4.3 -.6 -2L-.2 0L2 -1L2.5 0L0 1.5L4 3Q5 5 3 5H-3.6V3H.3L-3.7 1Z')
        stroke('M-4 6H3',.85)
      }else if(i===6){
        stroke('M-1 2H-6V-5H3V-2M-6 -3H3M-4 -7V-4M1 -7V-4',.95)
        for(const v of [-2,0])for(const u of [-5,-3,-1])rect(u,v,1.1,.9,f)
        dot(2.6,2,4.2,f);dot(2.6,2,3.24,g);stroke('M2.5 -.1V2L4 3',.88)
      }else if(i===7){
        txt(-3.7,-3,'P',10,'center',7,f);dot(-2,5,1.53,f);dot(5.8,5,1.53,f)
        stroke('M-2 5H6L4.6 -.8H6M1 -2V1H-2L-2.7 -1.7M-.3 1V5',1.1)
      }else if(i===8){
        fill('M-4 -6H-3.2V-2H-2.8V-6H-2V-2H-1.6V-6H-.8V-1.5L-1.8 -.6V6H-3.1V-.6L-4 -1.5ZM2 -.4Q2 -5.3 4 -6V6H2.8V0H2Z')
      }else if(i===9){
        stroke('M-1 4H6V-5H-4V4H-7V1L-6 -2H-4M-2 -3L4 2M4 -3L-2 2',1.07)
        dot(-4.2,4.7,1.45,f);dot(3.8,4.7,1.45,f)
      }else{
        stroke('M-6 5L-4 -1H4L6 5M-2 -1L-1 -5H2L3 -1M-5 2H5')
        for(let j=0;j<8;j++)dot(Math.cos(j*.785)*3.2,Math.sin(j*.785)*2.4-3,1.4,f)
        dot(0,-3,1.55,g)
      }
    }
    c.restore()
  }
  function zone(a,b,r,id){
    dot(a,b,r,white);dot(a,b,r-1.4,zones[id]);txt(a,b+.7,id,r*1.23,'center',r*1.77,white,1.7)
  }
  rect(0,0,1100,500,'#727579')
  for(const [end,flip] of [[31,1],[1069,-1]]){
    c.save();c.translate(end,49);c.scale(flip,1)
    path('M0 0L14 -17H21L9 -3H43V3H9L21 17H14Z',white)
    c.restore()
  }
  if(north){
    // Mori-10。2025年5月13日の来場記録。6行の数字部分は独立に採った濃淡。未確定の数字を他地点から転用しない。
    zone(56,122,27,'P');zone(118,122,27,'X');zone(180,122,27,'E')
    capsule(838,122,109,54,white);capsule(838,122,106,51,zones.C)
    txt(798,124,'C',32,'left',22,white,1.7);txt(821,128,'19-23',20,'left',58,white,1.6)
    zone(925,122,27,'L');zone(987,122,27,'W');zone(1049,122,27,'S')
    for(const i of [0,1]){
      const y=184+i*44
      symbol(3,46,y,15)
      for(const [id,u,v]of [[1,70,-8],[2,87,-8],[i?4:5,70,9],[6,87,9]])symbol(id,u,y+v,7.35)
      pair(102,y-5,...words[3],14)
    }
    zone(46,272,15,'X');pair(65,267,'いのちパーク','Inochi Park',14)
    pair(31,311,'光の広場','Light Plaza',14);txt(96,312,'ひかりのひろば',10)
    pair(31,355,'ウォータープラザ','Water Plaza',14)
    pair(1071,179,'大地の広場','Ground Plaza',14,'right');txt(989,180,'だいちのひろば',10,'right')
    for(const [a,b,rows]of [
      [152.5,183,["0112222111101","0122332222211","0123333333333","0123444433444","0123444444444","0123333333333","0122322222222","0112211111111","0011110000000"]],
      [152.0,227,["000000011111100","001221122223211","012332233333322","012343344333433","001333344433344","001232234433333","001121123333222","000111111222211","000001100001111"]],
      [161.0,271,["0011111111111111100","0122333222222221111","0123334333333332222","0123334443333333333","0134433443334444433","1134433333333333333","0123332322222222222","0011211111111111111","0000000110000000111"]],
      [174.0,315,["0011111111111111000","0112222332222221111","0123333443333332222","0123333444444433333","0123334444334443334","1133333443333333333","1123322333333333222","0122211222222222211","0011110100111111111"]],
      [156.0,359,["0000011111111111000","0011112222222111111","0122222333333222222","0123322333333322333","0123433333333333344","0123333333333333344","0122332233223333333","0112222222222222222","0011111111111111111"]],
      [887.0,183,["001111111111100","002222222211111","002222222222221","003222333333332","003333333333333","003222223333332","002222222222222","001111111111111","001111111111111"]]
    ]){
      for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
        const shade=+rows[j][i]
        if(shade!=='0')rect(a+i*1.2,b-4.8+j*1.2,1.27,1.27,['','#8b9198','#a7adb5','#ccd1d4','#f5f7fa'][shade])
      }
      txt(a+1.2*rows[0].length,b,'m',10)
    }
  }else if(south){
    // 342-0 と 342-1 で両端を確認。4月25日掲載の原寸写真で右4行・左1行。
    zone(56,122,27,'C');zone(118,122,27,'W');zone(180,122,27,'L');zone(1049,122,27,'E')
    for(const [a,id,no]of [[268,'S','01-12'],[960,'P','01-19']]){
      capsule(a,122,109,54,white);capsule(a,122,106,51,zones[id])
      txt(a-40,124,id,32,'left',22,white,1.7);txt(a-17,128,no,20,'left',58,white,1.6)
    }
    pair(31,179,'大地の広場','Ground Plaza',14);txt(109,181,'だいちのひろば',10);txt(194,185,'275m',10)
    for(const [i,dist]of ['75m','115m'].entries()){
      const y=184+i*44
      symbol(3,1057,y,15)
      for(const [id,u,v]of [[2,1014,-8],[1,1031,-8],[6,1014,9],[i===0?4:5,1031,9]])symbol(id,u,y+v,7.35)
      pair(1001,y-5,...words[3],14,'right');txt(941,y,dist,10,'right')
    }
    symbol(2,1057,272,15);pair(1035,267,...words[2],14,'right');txt(977,272,'235m',10,'right')
    pair(1070,311,'光の広場','Light Plaza',14,'right');txt(1004,312,'ひかりのひろば',10,'right');txt(921,315,'305m',10,'right')
  }else if(west){
    // Mori-19、9月15日の撮影。西側の左右は東と異なる。右下の光の広場までを一つの面とする。
    zone(56,122,27,'E');zone(988,122,27,'X');zone(1049,122,27,'P')
    for(const [a,id,no] of [[144,'C','01-18'],[899,'S','13-23']]){
      capsule(a,122,109,54,white);capsule(a,122,106,51,zones[id])
      txt(a-40,124,id,32,'left',22,white,1.7);txt(a-17,128,no,20,'left',58,white,1.6)
    }
    symbol(3,46,184,15);symbol(3,1057,184,15)
    for(const [id,a,b] of [[1,72,176],[2,89,176],[4,72,193],[2,1014,176],[1,1031,176],[6,1014,193],[4,1031,193]])symbol(id,a,b,7.35)
    dot(89,193,7.35,'#4b4d52')
    pair(102,179,...words[3],14);txt(157,184,'150m',10)
    symbol(2,46,228,15);pair(64,223,...words[2],14);txt(116,228,'170m',10)
    pair(31,267,'空の広場','Sky Plaza',14);txt(101,268,'そらのひろば',10);txt(175,271,'220m',10)
    pair(1001,179,...words[3],14,'right');txt(940,184,'155m',10,'right')
    zone(1057,228,14.8,'X');pair(1035,223,'いのちパーク','Inochi Park',14,'right');txt(931,228,'160m',10,'right')
    pair(1070,267,'ウォータープラザ','Water Plaza',14,'right');txt(940,271,'330m',10,'right')
    pair(1070,311,'光の広場','Light Plaza',14,'right');txt(1004,312,'ひかりのひろば',10,'right');txt(921,315,'385m',10,'right')
  }else{
    for(const [u,id] of [[56,'X'],[118,'S'],[925,'L'],[987,'W'],[1049,'C']])zone(u,122,27,id)
    capsule(205,122,109,54,white);capsule(205,122,106,51,zones.P)
    txt(166,124,'P',32,'left',22,white,1.7);txt(189,128,'20-38',20,'left',58,white,1.6)
    symbol(3,46,184,15);symbol(3,1057,184,15)
    for(const [i,u,v] of [[1,72,176],[2,89,176],[4,72,193],[6,89,193],[2,1014,176],[1,1031,176],[6,1014,193],[5,1031,193]])symbol(i,u,v,7.35)
    pair(102,179,...words[3],14);txt(157,184,'30m',10)
    zone(46,228,14.8,'X');pair(64,223,'いのちパーク','Inochi Park',14);txt(166,228,'185m',10)
    pair(31,267,'ウォータープラザ','Water Plaza',14);txt(159,271,'355m',10)
    pair(1001,179,...words[3],14,'right');txt(946,184,'10m',10,'right')
    symbol(2,1057,228,15);pair(1035,223,...words[2],14,'right');txt(979,228,'130m',10,'right')
    pair(1071,267,'空の広場','Sky Plaza',14,'right');txt(1004,268,'そらのひろば',10,'right');txt(928,271,'180m',10,'right')
  }
  for(let i=0;i<12;i++){
    const a=i<6?242:i<10?326:409,b=475-(i<6?5-i:i<10?9-i:11-i)*22.4
    symbol(i,a,b,8.2)
    pair(a+11,b-3,...words[i],8.2,'left',i<10?60:78)
  }
  dot(720,457,14.7,white);dot(720,457,14,'#727579')
  if(north){
    path('M711 445L728 470L716 443Z',white);txt(730,473,'N',9,'center')
  }else if(south){
    path('M717 470L720 443L723 470Z',white);txt(720,437,'N',9,'center')
  }else if(west){
    path('M734 451L704 461L733 455Z',white);txt(696,464,'N',9)
  }else{
    path('M703 455L734 457L706 459Z',white);txt(737,458,'N',9)
  }
  rect(570,477,165,.65,white)
  for(let j=0;j<5;j+=2)rect(570+33*j,475.8,33,2.25,white)
  txt(570,484,'0m',5.9,'center');txt(735,484,'100m',5.9,'center')
  localBadges(c,side)

  // 園路内の円図。下が東ゲートの方向。円の直径を1000単位に正規化。
  c.save();c.translate(554,237);c.scale(.411,.417);c.translate(-500,-500)
  c.beginPath();c.arc(500,500,500,0,Math.PI*2);c.clip()
  rect(0,0,1000,1000,'#e1e2e3')
  if(north){
    c.save();c.translate(505,553);c.rotate(1.0696);c.scale(.97,.97);c.translate(-500,-500)
    rect(-235,-235,1470,1470,'#e0e3db')
  }else if(south){
    c.save();c.translate(526,465);c.rotate(-1.558);c.translate(-500,-500)
  }else if(west){
    c.save();c.translate(481,437);c.rotate(2.853);c.translate(-500,-500)
  }
  const block=(d,k)=>path('M'+d+'Z',k)
  block('0 0H582L565 111L500 107L491 196L277 242L0 188','#f8c796')
  block('676 0H1000V712L862 665L913 519L805 499L846 172L653 146','#67c5ed')
  block('852 730L1000 816V1000H729L743 832','#79caf2')
  block('0 139L292 212L305 253L248 293L272 374L183 383L54 325L0 326','#cea1d0')
  block('0 446L172 466L304 489L320 584L116 690L0 644','#d99ad8')
  block('0 699L142 637L297 760L376 900L402 1000H0','#a6dbc7')
  block('541 874L568 878L579 854L757 855L740 1000H521','#89d5ba')
  for(const d of ['294 234L495 180L517 242L337 291','685 153L852 170L810 407L747 401L684 341','165 674L376 598L407 742L460 781L406 825L285 808','526 835L548 736L596 698L781 712L751 866','816 702L873 737L844 844L791 822'])block(d,'#dfd782')
  // 建物の輪郭と棟の並び
  function house(d,k='#f6efbf',stroke='#a99764',w=2.5){
    const outline='M'+d+'Z'
    path(outline,k);path(outline,stroke,w)
  }
  for(const d of ['70 0L312 24L295 68L107 34','217 78L318 95L294 195L193 181','0 88L213 142L199 177L0 123','438 -14H568L556 92L426 83'])
    house(d,'#fff2d9','#e18b62',3.8)
  for(const d of ['686 0H849L821 140L664 121','873 161L1000 83V181L871 217','857 232L1000 193V290L848 318','849 340L1000 326V399L856 403','895 597L1000 618V703L870 665'])
    house(d,'#d9f5ff','#1aa4d1',5)
  for(const d of ['330 227L494 183L510 241L349 282','706 172L793 182L791 200L806 202L804 221L701 210','697 219L829 232L820 293L688 281','688 281L820 293L813 346L680 332','680 332L813 346L804 405L727 397L678 346','706 729L748 735L734 839L691 832','811 741L832 743L830 755L841 755L843 745L860 749L844 836L794 817','562 733L601 725L619 736L669 766L654 846L562 834','263 698L290 669L312 716L382 705L413 769L387 795L320 778L300 742L276 750L254 731L269 711'])
    house(d)
  for(const d of ['282 899L374 884L386 1000L292 1000','542 871L725 900L710 1000L519 1000'])
    house(d,'#deefe7','#37a684',4)
  // 森の樹冠は決まった種で作る。縮小時は輪郭のみ。
  let seed=20250813
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function plants(d,step=15){
    path(d,'#62973e',step*2.2)
    if(width<384)return
    const pts=d.slice(1).split('L').map(v=>v.split(' ').map(Number))
    for(let j=1;j<pts.length;j++){
      const [a,b]=pts[j-1],[u,v]=pts[j],n=Math.ceil(Math.hypot(u-a,v-b)/(step*.66))
      for(let i=0;i<n;i++){
        const x=a+(u-a)*i/n+step*(rand()-.5),y=b+(v-b)*i/n+step*(rand()-.5)
        for(let j=0;j<3;j++){
          const k=x+(rand()-.5)*step,l=y+(rand()-.5)*step,r=(.27+.52*rand())*step
          dot(k,l,r,'#326a38');dot(k-.6,l-1.3,.76*r,rand()<.55?'#58833c':'#78a44c')
          dot(k-1.3,l-2,.4*r,rand()<.45?'#8ab454':'#658b44')
        }
      }
    }
  }
  for(const d of ['M385 449L379 410L416 352L447 389L524 311L566 307L661 401L695 470L721 621L668 678L610 686L533 729L433 712L416 653L420 563L385 528L410 486L425 439L466 378L542 336L600 375L632 417L657 485L680 623L576 688L462 681L435 582L480 661L618 635L669 557L645 449L575 389L515 400L446 454L421 522L455 606L576 628L636 599L637 522L560 446L486 424L450 506L460 552L525 597L611 578L597 472L518 464L482 529L540 570L567 489L515 507L539 538','M46 471L135 463L182 476L162 502L47 495L30 565L36 622L81 618L66 534L92 517L115 523','M222 460L277 439L332 470L298 498L254 479L346 512L345 482','M238 643L317 626L362 588','M90 416L120 398L171 413L233 391L273 406'])plants(d,23)
  for(const d of ['M504 130L532 137L511 169L514 234','M564 167L544 226','M602 182L638 162L631 189','M658 214L675 347','M630 212L597 241L641 298L659 353','M513 261L450 301L401 288','M323 347L299 377L284 406','M269 306L293 260L304 279','M346 443L339 384L383 355','M267 318L214 316','M683 379L751 414L795 456L762 487','M754 533L780 595','M714 714L746 714L772 751L756 841','M857 514L892 535L862 630L815 608','M411 942L435 864L449 866L433 943','M475 924L458 988','M531 783L516 820','M434 33L399 43'])plants(d,11)
  path('M419 339Q287 389 381 504Q333 445 419 339M451 616Q528 727 608 649Q479 655 451 616M519 401Q628 413 648 489Q634 355 519 401','#79afcc')
  dot(522,527,52,'#95bed6')
  for(const d of ['M389 552Q403 419 530 391C706 366 698 671 519 654C417 646 408 446 456 349','M432 501C500 402 677 516 557 622Q513 656 462 609','M696 424Q718 579 615 685']){
    path(d,'#9c8360',15);path(d,'#d9c2a6',11)
  }
  function grid(d,spacing,k){
    house(d,'#f5d9ed',k,2)
    c.save();c.clip(new Path2D('M'+d+'Z'))
    for(let i=0;i<650;i+=spacing){
      rect(0,i,450,.58,k);rect(i,0,.58,720,k)
    }
    c.restore()
  }
  for(const d of ['57 209L122 231L89 327L28 301','142 244L269 278L259 310L128 278','164 312L260 293L268 360L178 377'])grid(d,5,'#ac6eab')
  for(const d of ['82 139L194 184L178 222L67 178','198 185L247 201L234 251L186 228','245 200L285 216L273 252L236 244'])
    house(d,'#efdeeb','#ab77a3')
  grid('78 527L126 531L144 506L174 530L180 453L202 453L215 508L256 480L286 500L293 540L335 516L352 544L345 583L300 583L254 613L223 603L198 635L144 634L111 612L67 625L82 588L60 548',4.2,'#b176ae')
  for(let i=0;i<42;i++)path('M'+(5+i*4)+' '+(660+i*.83)+'l-35 77','#24895d',1.35)
  function name(a,b,id,title,en,n=150){
    capsule(a,b,51,29,white);capsule(a,b,48,26,zones[id[0]])
    txt(a,b+1,id[0]+' '+id.slice(1),17.8,'center',39,white,1.55)
    pair(a,b+24,title,en,14,'center',n,ink,1.9)
  }
  if(north){
    c.restore()
    // 同じ記事の円図接写。上はウォータープラザ側、左下が東ゲート側。
    name(519,79,'X08','Dialogue Theater','',146)
    txt(519,125,'- いのちのあかし -',14,'center',146,ink,1.6)
    txt(519,140,'Dialogue Theater - sign of life -',10,'center',149,ink,1.6)
    name(271,305,'X01','Better Co-Being','Better Co-Being')
    name(906,294,'S01','コモンズ-C館','Commons-C Pavilion')
    name(943,552,'C23','コモンズ-B館','Commons-B Pavilion',95)
    name(60,605,'P04','ヨルダン館','Jordan Pavilion',75)
    name(217,820,'P03','コモンズ-A館','Commons-A Pavilion',98)
    txt(702,352,'EARTH TABLE',14,'center',142,ink)
    txt(702,368,'～未来食堂～',13.8,'center',132,ink)
    txt(702,383,'EARTH TABLE - Future Diner',10,'center',132,ink)
    pair(348,76,'ウォータープラザ','Water Plaza',14,'center',123,ink,2)
    txt(348,115,'↑',27,'center',32,ink,2)
    for(const [a,b,id,r=14]of [
      [901,363,2],[935,615,2],[703,320,8],[831,666,8],[778,687,8],[727,708,8],
      [600,282,7,21],[872,555,7,21],[650,777,7,21],[160,492,9],[602,877,9],[577,891,10],
      [201,536,3,22],[154,578,1],[187,578,2],[219,578,4],[252,578,6],
      [306,765,3,22],[263,803,1],[293,803,2],[323,803,5],[353,803,6],
      [417,943,2,21],[217,874,2],[591,336,11],[362,528,11],[695,643,11],[432,821,11],[952,404,11]
    ])symbol(id,a,b,r,true)
    for(const [a,b]of [[205,607],[307,834]])pair(a,b,...words[3],14,'center',93,ink)
    pair(502,604,'静けさの森','Forest of Tranquility',29,'center',224,ink,6)
    for(const [a,b,id,title,en,arrow,align]of [[954,463,'W','西ゲート','West Gate','→','right'],[106,751,'E','東ゲート','East Gate','←','left']]){
      dot(a,b,14,white);dot(a,b,12.7,zones[id]);txt(a,b+1,id,16,'center',21)
      pair(a+(id==='E'?16:-16),b-5,title,en,13,align,59,ink,1.9)
      txt(a,b-30,arrow,22,'center',34,ink,2)
    }
    const pointer='M637 805H804V886H637V841L531 842L637 825Z'
    path(pointer,white,4);path(pointer,red)
    txt(720,828,'あなたは',18.5,'center',130);txt(720,850,'ここにいます',18.5,'center',155)
    txt(720,869,'You Are Here',14.5,'center',146)
    symbol(0,503,844,24)
    c.restore()
    return canvas
  }
  if(south){
    c.restore()
    name(56,466,'S01','コモンズ-C館','Commons-C Pavilion')
    name(126,230,'C23','コモンズ-B館','Commons-B Pavilion')
    name(275,820,'X08','Dialogue Theater','',146)
    txt(275,862,'- いのちのあかし -',14,'center',146,ink,1.6)
    txt(275,876,'Dialogue Theater - sign of life -',10,'center',149,ink,1.6)
    name(562,753,'X01','Better Co-Being','Better Co-Being')
    name(640,45,'C09','夜の地球','Earth at Night',129)
    name(927,643,'P04','ヨルダン館','Jordan Pavilion')
    name(919,320,'P03','コモンズ-A館','Commons-A Pavilion')
    txt(225,565,'EARTH TABLE',14,'center',142,ink)
    txt(225,581,'～未来食堂～',13.8,'center',132,ink)
    txt(225,596,'EARTH TABLE - Future Diner',10,'center',132,ink)
    for(const [a,b,id,r=14]of [
      [52,526,2],[130,291,2],[168,314,7,21],[280,684,7,21],[474,211,7,21],
      [263,229,8],[318,229,8],[372,229,8],[224,536,8],
      [773,155,8],[798,155,8],[795,335,3,22],[745,380,1],[777,380,2],[809,380,5],[841,380,6],
      [742,596,3,22],[692,637,1],[725,637,2],[758,637,4],[790,637,6],
      [576,151,10],[606,151,9],[790,879,7,21],[886,442,11],[329,404,11]
    ])symbol(id,a,b,r,true)
    for(const [a,b]of [[801,411],[738,666]])pair(a,b,...words[3],14,'center',93,ink)
    pair(521,439,'静けさの森','Forest of Tranquility',29,'center',224,ink,6)
    for(const [a,id,title,en,arrow]of [[44,'W','西ゲート','West Gate','←'],[963,'E','東ゲート','East Gate','→']]){
      const y=id==='E'?545:378
      dot(a,y,14,white)
      dot(a,y,12.7,zones[id]);txt(a,y+1,id,16,'center',21)
      pair(a+(id==='E'?-16:16),y-3,title,en,13,id==='E'?'right':'left',59,ink,1.9)
      txt(a,y-32,arrow,22,'center',34,ink,2)
    }
    const pointer='M68 610H248V633L402 650L248 654V707H68Z'
    path(pointer,white,4);path(pointer,red)
    txt(158,639,'あなたは',22,'center',130);txt(158,666,'ここにいます',21,'center',155)
    txt(158,690,'You Are Here',15.5,'center',146)
    symbol(0,427,655,27)
    c.restore()
    return canvas
  }
  if(west){
    c.restore()
    // 地区の形だけを回転し、館名・記号と現在地は西から読める向きで個別配置。
    name(270,85,'P03','コモンズ-A館','Commons-A Pavilion')
    name(530,37,'P04','ヨルダン館','Jordan Pavilion')
    name(68,459,'C09','夜の地球','Earth at Night',119)
    name(745,302,'X01','Better Co-Being','Better Co-Being')
    name(873,542,'X08','Dialogue Theater','',146)
    txt(873,584,'- いのちのあかし -',14,'center',146,ink,1.65)
    txt(873,598,'Dialogue Theater - sign of life -',10,'center',149,ink,1.6)
    name(630,893,'S01','コモンズ-C館','Commons-C Pavilion')
    name(366,922,'C23','コモンズ-B館','Commons-B Pavilion')
    txt(651,701,'EARTH TABLE',14,'center',142,ink)
    txt(651,716,'～未来食堂～',13.8,'center',132,ink)
    txt(651,731,'EARTH TABLE - Future Diner',10,'center',132,ink)
    for(const [a,b,id,r=14]of [
      [275,142,2],[293,205,3,21],[241,246,1],[272,246,2],[303,246,5],[334,246,6],
      [533,161,3,21],[486,194,6],[517,194,4],[548,194,2],[579,194,1],[643,185,9],
      [98,303,2,21],[148,482,10],[148,526,9],[237,571,7,21],[733,609,7,21],
      [320,679,8],[320,738,8],[326,798,8],[615,959,2],[373,958,2],
      [371,51,11],[708,797,11],[511,958,11]
    ])symbol(id,a,b,r,true)
    for(const [a,b] of [[291,279],[532,222]])pair(a,b,...words[3],14,'center',93,ink)
    pair(434,459,'静けさの森','Forest of Tranquility',29,'center',224,ink,6)
    const pointer='M647 760H825V856H647V810L547 708L665 775Z'
    path(pointer,white,4);path(pointer,red)
    txt(736,789,'あなたは',22,'center',130);txt(736,816,'ここにいます',21,'center',155)
    txt(736,840,'You Are Here',15.5,'center',146)
    symbol(0,503,677,27)
    c.restore()
    return canvas
  }
  name(488,28,'S01','コモンズ-C館','Commons-C Pavilion')
  name(739,90,'C23','コモンズ-B館','Commons-B Pavilion')
  name(160,274,'X08','Dialogue Theater','',144)
  // X08 は和文と英文がそれぞれ独立した行。
  txt(160,316,'- いのちのあかし -',14,'center',150,ink,1.65)
  txt(160,329,'Dialogue Theater - sign of life -',10,'center',149,ink,1.6)
  name(204,560,'X01','Better Co-Being','Better Co-Being')
  name(929,611,'C09','夜の地球','',95)
  txt(900,652,'Earth at Night',14,'center',106,ink,2)
  txt(902,665,'Earth at Night',10,'center',85,ink,1.85)
  name(331,897,'P04','ヨルダン館','Jordan Pavilion')
  name(640,883,'P03','コモンズ-A館','Commons-A Pavilion')
  txt(412,222,'EARTH TABLE',14,'center',142,ink)
  txt(412,238,'～未来食堂～',13.8,'center',132,ink)
  txt(412,253,'EARTH TABLE - Future Diner',10,'center',129,ink)
  pair(32,399,'ウォータープラザ','Water Plaza',14,'left',114,ink,2)
  txt(37,377,'←',28,'center',32,ink,2)
  for(const [a,b,id,ja,en,arrow]of [[583,72,'W','西ゲート','West Gate','↑'],[431,966,'E','東ゲート','East Gate','↓']]){
    dot(a,b,13.8,white);dot(a,b,12.5,id==='E'?red:zones.W)
    txt(a,b+1,id,15,'center',21)
    pair(a+18,b-5,ja,en,14,'left',58,ink,2);txt(a+29,b+(id==='E'?-30:30),arrow,28,'center',32,ink,2)
  }
  for(const [a,b,i,r=14]of [
    [488,91,2],[736,153,2],[420,192,8],[762,255,8],[757,315,8],[750,372,8],
    [305,284,7,21],[680,179,7,21],[778,481,7,21],
    [367,683,3,22],[280,732,9],[318,722,1],[349,722,2],[380,722,4],[411,722,6],
    [615,750,3,22],[565,793,1],[597,793,2],[631,793,5],[665,793,6],
    [827,795,2,21],[842,566,9],[841,602,10],[640,947,2],
    [581,44,11],[349,313,11],[670,368,11],[396,600,11],[700,707,11]
  ])symbol(i,a,b,r,true)
  for(const [a,b] of [[363,752],[617,821]])pair(a,b,...words[3],14,'center',93,ink)
  pair(545,510,'静けさの森','Forest of Tranquility',29,'center',224,ink,6)
  const pointer='M194 774H373V805L476 763L373 828V872H194Z'
  path(pointer,white,4);path(pointer,red)
  txt(284,802,'あなたは',22,'center',130);txt(284,829,'ここにいます',21,'center',155)
  txt(284,852,'You Are Here',15.5,'center',146)
  symbol(0,503,765,27)
  c.restore()
  return canvas
}

// 06OC95884D。X−9.196、Z−47.776 の台。東面と同じ開口、南側から見る。
export function forestSouthBlocked(X,Z){
  const a=Math.max(0,Math.abs(X+9.196)-.767),b=Math.max(0,Math.abs(Z+47.776)-.23)
  return a*a+b*b<.19*.19
}
export function forestMap(scene,light,nav,mobile,south=false){
  const x=south?-9.196:71.519,z=south?-47.776:-95.337
  const root=new T.Group()
  root.name=south?'静けさの森南・周辺案内図':'静けさの森東・周辺案内図'
  root.rotation.y=south?0:Math.PI/2;root.position.set(x,nav.ground(x,z),z)
  const metal=light.material(5,null,[.24,.25,.29])
  const add=(g,a,b,c)=>{const m=new T.Mesh(g,metal);m.position.set(a,b,c);root.add(m);return m}
  const profile=new T.Shape()
  profile.moveTo(-.23,0);profile.lineTo(.23,0);profile.lineTo(.23,.566);profile.lineTo(-.143,1.21);profile.lineTo(-.23,1.21);profile.closePath()
  const side=new T.ExtrudeGeometry(profile,{depth:.024,bevelEnabled:false}).rotateY(-Math.PI/2)
  for(const u of [-.743,.767])add(side,u,0,0)
  add(new T.BoxGeometry(1.486,.056,.46),0,.028,0)
  const tilt=-Math.atan2(.373,.644)
  const sheet=add(new T.BoxGeometry(1.486,.744,.056),0,.873,.019)
  sheet.rotation.x=tilt
  const tex=new T.Texture()
  tex.anisotropy=mobile?4:8;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
  const panel=new T.Mesh(new T.PlaneGeometry(1.48,.738),light.material(10,tex,[1,1,1]))
  panel.name=south?'森南・左右5距離と12凡例':'森東・左右6距離と12凡例'
  panel.rotation.x=tilt;panel.position.set(0,.8879,.0447)
  panel.visible=false;root.add(panel)
  const shade=contacts(root);shade(0,0,1.53,.46,.51,0,.003,.16);shade.add()
  root.visible=false;scene.add(root)
  const print=rangePrint(tex,panel,ratio=>forestPage((mobile?1936:2816)*ratio,south?'南':'東'),10,14)
  return p=>{
    const d=(p.x-x)**2+(p.z-z)**2+(p.y-root.position.y-.9)**2
    root.visible=d<72*72
    print(d,root.visible&&(south?p.z-z:p.x-x)*.865+(p.y-root.position.y-.9)*.501>.04)
  }
}
