import {firstPrint} from './panel-print.js'
import * as T from './lib/three.module.min.js'
import {ornament} from './ornament.js'
import {parts,axis,V,forward,attach,brushed,panes,sheet,meshBatch,studs,guiding} from './join.js'
const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin
const iron=0x393538,silver=0xb3b4b4,snow=0xf1efee,skin=0xfff3dd
const floor=.472
// 立面の局所計測座標から、既存の両側壁と敷居の座標へ平行移動。
const dx=-.34,dy=.174,dz=-.403
function adjust(mesh){mesh.position.set(dx,dy,dz);return mesh}
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)))
function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*Math.min(1,Math.max(0,t)))}
function fish(O){
  const {bead,cord,fin,grid,color}=O
  const ink=0x162039
  function eye(x,y,z,r,gold=false){
    bead(x,y,z,r,r,.071,ink,0,19)
    bead(x-.004,y,z+.038,.779*r,.792*r,.059,gold?0xc78029:0xdce5df,0,18)
    bead(x-.009,y+.004,z+.081,.529*r,.548*r,.039,0x0f1119,0,17)
    bead(x-.029,y+.039,z+.119,r*.171,r*.168,.013,snow)
  }
  // マグロは上下の顎の間が開き、奥に向かって背びれと尾が壁に近づく。
  const dorsal=color(0x17478c),belly=color(0xdccfd0),glint=color(0x77bbd2)
  const top=(t,k)=>{
    const theta=t*tau,v=sin(theta)
    const r=.574*Math.max(.001,Math.pow(Math.sin(Math.PI*(k*.797+.091)),.516))
    return [12.886+2.027*k+.104*(1-v*v)*Math.pow(1-k,3),8.546+.18*cos(k*pi-.988)+r*v*(1.128+.254*k),.539-.107*k+r*.863*cos(theta)]
  }
  grid(36,36,top,(u,t)=>{
    const a=sin(tau*u)+.128*sin(t*pi*2.4)
    return a<0?mix(belly,glint,ramp(a,-.074,.086)):mix(glint,dorsal,ramp(a,-.071,.52))
  },true)
  fin([[13.777,9.227],[14.054,9.673],[14.564,10.09],[14.388,9.622],[14.624,9.115]],.604,.192,0x22417c,.171)
  fin([[14.014,8.187],[14.744,8.213],[15.972,8.171],[15.811,8.339],[14.834,8.771]],.617,.201,0x152e69,.062)
  fin([[14.619,8.773],[14.764,9.048],[15.516,9.288],[15.136,9.12],[14.807,8.61]],.514,.099,0x364b7c,.045)
  fin([[13.142,8.368],[13.878,8.351],[14.342,8.248],[13.786,7.97],[13.159,8.043],[12.933,8.224]],.772,.331,0xd9d2ca,.077)
  fin([[12.811,8.568],[13.13,8.614],[13.575,8.458],[13.058,8.244],[12.911,8.281]],.83,.246566,0x711d29,.082)
  cord([[12.866,8.553,.849],[13.224,8.508,.962],[13.526,8.459,1.047]],.031,0xead2b2)
  cord([[12.98,8.25,.807],[13.361,8.314,.921],[13.554,8.429,1.026]],.026,0xbca297)
  for(let t=0;t<2;t++)cord([[13.747+t*.104,9.155,.899],[13.953+t*.105,8.88,1.027],[14.024+t*.105,8.427,1.019],[13.89+t*.109,8.117,.833]],.014,0x273760)
  for(let j=0;j<4;j++)cord([[14.112,8.341+j*.035,.884],[14.82,8.342+j*.041,.782],[15.75-j*.118,8.303+j*.052,.644]],.011,0x607aa5)
  eye(13.524,8.862,.993,.124,true)
  // 丸みの強いふぐ
  bead(5.117,8.562,.518,.654,.554,.354,(t,l)=>mix(color(0xf6e7ca),color(0x787870),ramp(l,.57,.757)),.176,28)
  fin([[4.613,8.319],[4.335,8.404],[4.408,8.717],[4.699,8.561]],.571,.144,0x957852,.074)
  fin([[5.536,8.356],[5.847,8.417],[5.993,8.764],[5.562,8.601]],.49,.113,0x72594c,.146)
  for(let i=0;i<10;i++){
    const x=4.78+.632*((i*.618)%1),y=8.881+.067*sin(i*7)
    bead(x,y,.761,.026,.027,.015,0x463736,0,7)
  }
  eye(4.845,8.703,.802,.079)
  eye(5.358,8.762,.806,.079)
  bead(5.071,8.593,.861,.086,.064,.045,0x9f6756)
  bead(5.071,8.593,.906,.044,.033,.022,0x321e21)
}
function cargo(S,O){
  const {bead,grid,cord,fin,color}=O
  // 帆の両端が落ちる。中央は風を受けた凸面。
  const sail=(u,v)=>{
    const l=8.07+.294*(1-v),r=10.92+1.087*v*v+.215*sin(v*2.911)
    return [l+(r-l)*u,8.402+(2.095+.229*sin(pi*u)-.263*u*u)*v+.117*cos(pi*u),.513+.413*sin(pi*(.809*u+.082))*sin(pi*(v*.658+.081))]
  }
  grid(44,24,sail,(u,v)=>[.974-.181*u,.962-.15*u,.951-.11*u])
  cord([[8.118,10.646,.565],[9.731,10.814,.817],[12.019,10.258,.583]],.056,0x977142)
  // 帆の文字は表面の曲がりに追従。板から離さずに陰影を受ける。
  const mark=S.print('宴',V(0,0,0),forward,1,1,.011,S.light.material(5,null,[.631,.041,.124]))
  const attr=mark.geometry.attributes.position
  const molded=mark.geometry.clone()
  const target=molded.attributes.position
  for(let i=0;i<attr.count;i++){
    const [x,y,z]=sail(.511+attr.getX(i)*.689,.373+attr.getY(i)*.56)
    target.setXYZ(i,x+dx,y+dy,z+attr.getZ(i)*.62+.011+dz)
  }
  molded.computeVertexNormals();molded.computeBoundingSphere();mark.geometry=molded
  const oak=color(0x79462c)
  // 大漁船の舷側。板ごとに反りと木口をずらす。
  const hull=(u,v)=>{
    const b=Math.pow(Math.max(.0001,sin(pi*u)),.54)
    return [6.21+5.354*u,8.092-1.34*u-(.753+1.13*v)*b-.082*sin(2*pi*u),.527+(.378+.136*cos(pi*u)-.154*v*v)*b+.614*(1-u)**3]
  }
  grid(46,26,hull,(u,v)=>mix(oak,[.823,.533,.313],.338+.137*sin(pi*9*v)+.084*sin(u*26+v*76)))
  for(let j=0;j<8;j++)cord(Array.from({length:13},(_,i)=>hull(i/12,j/7)),j===0?.112:.021,j===0?0xb48862:0x4b281c,27,6)
  fin([[6.209,8.432],[6.608,8.622],[7.832,6.496],[8.981,5.601],[8.416,5.288],[7.082,6.531]],.918,.425,0x4a2c21,.066)
  for(let i=0;i<3;i++)cord([[6.1+.079*i,8.652,1.157],[6.544+.071*i,7.354,1.089],[7.561+.058*i,5.712,.971],[8.856+.063*i,5.112,.744]],.051,i===1?0xab8d63:0x5c463b,25,8)
  const rope=0xcda264
  for(let j=0;j<3;j++){
    const x=6.104+j*.224
    cord([[x,7.846,1.245],[x+.041,7.005,1.371],[x-.316+j*.07,6.291,1.363],[x-.862+j*.247,5.936-.141*j,1.157]],v=>v>.79?.091+.044*(v-.79)/.21:.086,rope,52,9,.842,.088)
    cord([[5.98,7.83-.153*j,1.187],[6.286,7.961-.153*j,1.415],[6.903,8.184-.147*j,1.284]],.107,j%2===0?rope:0x98714b,41,9,1,.116)
  }
  // 竹籠、葉、根菜、柑橘
  bead(8.779,8.028,.876,.881,.912,.292,0xdfbc6b,-.03,22)
  for(let k=-4;k<=4;k++){
    const h=Math.sqrt(1-(k*.2)**2)*.78
    cord([[8.779-h,8.02+k*.155,.953],[8.779,8.064+k*.158,1.183-.006*k*k],[8.779+h,8.088+k*.157,.951]],.024,0xb98236,14,5)
    cord([[8.787+k*.159,8.028-h,.946],[8.835+k*.157,8.014,1.185-.006*k*k],[8.853+k*.153,8.029+h,.947]],.018,0xebc96c,14,5)
  }
  for(let [x,y,z,h,a]of [[7.75,8.482,.827,.615,-.25],[8.067,8.52,.902,.592,.521],[9.86,8.091,.829,.977,.185],[10.373,7.906,.808,1.111,-.459],[10.76,7.732,.847,.927,-.808],[11.134,7.467,.749,.643,-1.042]]){
    const b=(d,q)=>[x-sin(a)*d+cos(a)*q,y+cos(a)*d+sin(a)*q]
    fin([b(-.31,0),b(.056,.15),b(h*.712,.201),b(h,0),b(.34,-.213)],z,.083,a>0?0x406a3c:0x689343,.091)
    cord([[x,y,z+.092],[...b(h*.451,.02),z+.112],[...b(h,.008),z+.012]],t=>.023-.017*t,0x9ebe56,8,5)
  }
  for(const [x,y,z,r,k]of [[7.056,7.888,1.088,.255,0xc52720],[7.455,7.764,.969,.336,0x8aa844],[9.536,7.576,1.032,.397,0x689843],[10.078,7.739,1.028,.313,0xf3ab27],[10.531,7.549,.93,.37,0xe1ce90],[10.514,7.004,.873,.319,0xbb5433],[11.084,7.376,.816,.253,0xe8d57f],[9.891,7.081,.981,.216,0xb12520],[10.162,6.667,.784,.351,0x5c923f]]){
    bead(x,y,z,r,.936*r,r*.482,k,-.059,16)
    bead(x-.023,y+r*.884,z+.084,.051,.077,.039,0x355e2e,.243,8)
  }
  const shell=0xd44522,coral=0xe05728
  for(let side of [-1,1])for(let i=0;i<4;i++){
    const x=9.201+.31*side,y=6.706-i*.094+.281*(1-side)*.424
    cord([[x,y,1.204],[x+side*(.644+.012*i),y+.023-.077*i,1.169],[x+side*(1.068-.031*i),y-.272-.074*i,1.036]],u=>.074-.058*u,coral,9)
  }
  for(let x of [8.214,9.956]){
    const a=x<9?1:-1
    bead(x,7.052,1.218,.329,.151,.106,shell,-.639*a,15)
    for(let j=0;j<2;j++)cord([[x,7.084,1.257],[x-.28*a,7.318+.113*j,1.243],[x-.427*a+.216*a*j,7.562,1.197]],t=>.089-.077*t,shell,13)
  }
  bead(9.116,6.791,1.228,.533,.396,.179,coral,-.352,22)
  for(let i=-3;i<=3;i++)bead(9.107+i*.115,6.965-i*.04,1.373,.037,.029,.029,0xffac67,0,8)
}
function waves(O){
  const {bead,cord,color}=O
  const deep=color(0x163667),blue=color(0x457abb),foam=color(0xe2fcff)
  const line=(p,r,c,flip=false)=>{
    const fiber=(t,h)=>mix(c,foam,.161+.759*(.5+.5*cos(tau*t))*(.33+.67*(flip?h:1-h)))
    cord(p,t=>r*Math.pow(Math.max(.011,sin(pi*t)),.397),fiber,38,12,1.08)
    bead(...p[0],r*.38,r*.378,r*.312,foam)
  }
  line([[5.522,5.186,.534],[5.31,5.423,.577],[5.498,5.681,.646],[6.144,5.572,.73],[7.711,5.107,.811],[9.01,5.03,.62]],.194,deep)
  line([[6.078,5.769,.874],[6.116,6.037,.901],[6.747,6.038,.993],[7.808,5.345,.921],[8.659,5.014,.83]],.158,blue)
  line([[9.071,5.428,1.101],[8.891,5.551,1.12],[8.644,5.393,1.096],[8.767,5.031,1.075],[9.596,4.99,1.042],[10.164,5.215,.841],[11.382,5.67,.783],[11.467,5.273,.712],[11.205,5.336,.704]],.218,blue)
  line([[11.101,5.883,.991],[11.019,6.084,1.086],[10.518,6.031,1.118],[9.558,5.063,1.039],[9.147,4.984,1.105]],.207,blue)
  line([[12.238,5.811,.696],[12.495,6.063,.681],[12.13,6.103,.667],[11.133,5.75,.594],[10.498,5.67,.54]],.159,blue,true)
  for(let [x,y,z,r]of [[2.37,7.397,.581,.122],[3.92,7.169,.593,.103],[4.531,9.444,.605,.089],[5.983,9.371,.673,.114],[12.219,6.427,.566,.114],[13.356,6.531,.621,.098],[14.187,8.037,.589,.11],[15.04,6.871,.585,.117],[15.578,9.013,.561,.079],[16.419,8.474,.555,.087],[11.603,6.296,.69,.061],[4.815,5.75,.578,.075]]){
    bead(x,y,z,r,r,r,foam)
    bead(x-.02,y+.048,z+.065,r*.337,r*.336,r*.312,snow,0,8)
  }
}
function mural(S){
  // 壁面印刷部分の色だけをパスで描く。魚・船・波・帆はこの面に含めない。
  function makePrint(){
    const canvas=document.createElement('canvas')
    canvas.width=2048;canvas.height=720
    const ctx=canvas.getContext('2d')
    ctx.scale(2048/1900,720/665)
    const grad=(y0,y1,...colors)=>{
      const g=ctx.createLinearGradient(0,y0,0,y1)
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
    }
    const paint=(color,d)=>{ctx.fillStyle=color;ctx.fill(new Path2D(d))}
    ctx.fillStyle=grad(0,656,'#086ea1','#85dfed','#e9f9fb','#4fbad0','#83cfcf','#f1de9c')
    ctx.fillRect(0,0,1900,666)
    paint(grad(0,493,'#d3371d','#af1127','#801234'),'M0 0H418 Q230 160 215 329 L364 111L493 0 H755Q530 83 427 395L278 422L0 352Z M1121 0 L1900 0V326L1583 405Q1452 324 1340 196L1442 293L1346 57 L1564 293L1398 0Z')
    ctx.save()
    ctx.clip(new Path2D('M0 0H418 Q230 160 215 329L455 0H755L432 410H0Z M1121 0H1900V320L1573 400L1376 211Z'))
    ctx.strokeStyle='rgba(250,202,109,.37)'
    ctx.lineWidth=1.76
    for(let j=0;j<6;j++)for(let i=0;i<22;i++){
      const x=(i+j%2*.5)*93.53,y=80.99*j
      ctx.beginPath()
      for(let k=0;k<6;k++){
        const f=pi*(k/3+1/6)
        const a=x+54*cos(f),b=y+54*sin(f)
        ctx.moveTo(x,y);ctx.lineTo(a,b)
        ctx.lineTo(x+54*cos(f+pi/3),y+54*sin(f+pi/3));ctx.lineTo(x,y)
        ctx.lineTo(x+26.9*cos(f+.5236),y+26.9*sin(f+.5236));ctx.lineTo(a,b)
      }
      ctx.stroke()
    }
    ctx.restore()
    paint('#bae8ea','M0 308 Q170 328 223 367Q183 299 350 372 T734 366 L1324 370 Q1437 281 1571 318 Q1608 383 1714 369 L1900 317 V502H0Z')
    paint('#388cc0','M0 356Q137 441 309 388T810 413Q1086 298 1449 419 Q1627 411 1900 335 L1900 383 Q1660 500 1422 427Q1216 412 1107 509L501 500Q222 387 86 424L0 403Z')
    paint('#154279','M0 406Q220 483 453 447L730 512 L948 477Q1165 387 1345 424T1702 450Q1592 511 1331 478Q1202 506 1043 481L838 551Q608 533 453 472Q149 564 0 449Z')
    paint('#92dff0','M0 475 Q286 540 361 488Q474 428 581 530L839 574 Q672 539 425 516Q246 563 0 491Z')
    for(const [x,y,r,s]of [[70,411,.91,1],[296,439,.56,-1],[1388,469,1.22,1],[1603,458,.81,1],[1787,405,.466,-1],[704,488,.86,1]]){
      ctx.save();ctx.translate(x,y);ctx.scale(r*s,r)
      paint(grad(-112,85,'#f4ffff','#58b4df','#123970'),'M-118 47 Q45 96 52 -25 C59 -121 -41 -109 -24 -44 Q-18 -24 7 -37 Q-15 -41 -3 -56 Q22 -73 27 -37 Q47 67 -118 47Z')
      ctx.restore()
    }
    for(let i=0;i<84;i++){
      const x=i*789.424%1890,y=534+i*45.333%109
      ctx.fillStyle=i%2?'#eee0b3':'#f5fff6'
      ctx.fillRect(x,y,3.2,3.2)
    }
    return canvas
  }
  const tex=new T.CanvasTexture(null)
  tex.anisotropy=8
  const mat=S.light.material(10,tex,[1,1,1])
  firstPrint(mat,tex,makePrint)
  const m=attach(S,'大漁旗・布地の地紋',new T.PlaneGeometry(18.956,6.683),mat)
  m.position.set(9.478,7.2795,.018)
  const o=ornament(S,'大漁船・立体造形',brushed(S,[1,1,1],'gloss=.423;','result+=base*vec3(.245,.193,.166)*power;',10,true))
  cargo(S,o)
  waves(o)
  fish(o)
  adjust(o.end())
  // 壁から出る取付金物、板の天端、平場のフラッドライト
  const {box,metal,lens,beam}=S
  metal(9.478,10.643,-.055,18.978,.049,.219,silver)
  box(9.478,10.442,-.111,18.966,.33,.191,0xbdb3a6)
  for(const x of [2.35,4.041,7.772,12.363,15.945,17.18]){
    metal(x,10.718,.298,.028,.027,.853,iron)
    metal(x,10.708,.696,.319,.097,.072,iron,0,.319)
    lens(x,10.649,.673,.287,.021,.078,snow,0,.319)
    beam(x,10.244,.986,.192,[2.132,1.874,1.796],7.82,1.073,[0,-.823,-.238])
  }
}
// 実測では中央から右半分に4段、左は階段に平行な勾配路。
export function feastGround(x,z){
  if(x< -203||x> -179||z< -296||z> -277)return
  const u=.8310775*(x+200.99362)-.5561566*(z+283.66358)
  const v=.5561566*(x+200.99362)+.8310775*(z+283.66358)
  if(u< -1.045||u>19.503||v<.003||v>6.574)return
  if(u<8.214&&v>4.852)return u<.028?floor:ramp(u,7.14,.028)*(floor-.003)+.003
  if(u<8.214)return floor
  return floor*(1-ramp(v,4.951+.025*(u-8.214),6.444+.009*(u-8.214)))
}
function dais(S,block){
  const {metal,box,pipe}=S
  const x0=8.214,x1=19.482
  const stone=S.light.material(5,null,[.772,.739,.691])
  sheet(S,[[-1.05,floor,-.013],[x1,floor,-.013],[x1,floor,5.233],[x0,floor,4.951],[x0,floor,4.854],[-1.05,floor,4.854]],stone,floor+.008,'正面の床')
  sheet(S,[[-1.05,floor,4.854],[.028,floor,4.854],[.028,floor,6.574],[-1.05,floor,6.574]],stone,floor+.008)
  sheet(S,[[.028,floor,4.856],[7.14,.003,4.856],[7.14,.003,6.574],[.028,floor,6.574]],stone,.082,'横断スロープ')
  for(let j=0;j<4;j++){
    const h=floor*(4-j)/4
    const a=4.951+.37325*j,b=5.233+.328*j
    sheet(S,[[x0,h,a],[x1,h,b],[x1,h,b+.328],[x0,h,a+.3732]],stone,h+.006)
    const line=axis(S,x0,a+.371,x1,b+.326)
    line.metal(line.len/2,h-.042,0,line.len,.078,.013,0x85888c)
    for(let l of [.041,.063,.084])line.metal(line.len/2,h+.002,-l,line.len,.004,.011,0x444348)
  }
  for(let j=0;j<10;j++)metal(8.235+1.113*j,floor+.001,2.426,.006,.004,4.856,0x888484)
  for(let j=1;j<5;j++)metal(9.337,floor+.001,j*1.038,19.414,.004,.006,0x96948f)
  function railing(u,v,w,k,y,r,detail=false){
    const len=Math.hypot(w-u,k-v)
    const frames=Math.ceil(len/1.573)
    const at=t=>V(u+(w-u)*t,y+(r-y)*t,v+(k-v)*t)
    for(const h of [0,.236])pipe.bar(at(0).add(V(0,.812-h,0)),at(1).add(V(0,.812-h,0)),.041,silver)
    for(let j=0;j<=frames;j++){
      const p=at(j/frames)
      metal(p.x,p.y+.409,p.z,.042,.82,.04,detail?0xa7a4a0:silver)
      pipe(p.x,p.y+.016,p.z,.091,.034,.091,silver)
    }
    block(u,v,w,k,.165)
  }
  for(let x of [8.203,11.826,15.456,19.397])railing(x,4.824,x,6.7,floor,0)
  railing(.011,4.782,8.06,4.782,floor,floor,true)
  railing(-.968,6.491,.011,6.491,floor,floor)
  railing(.025,6.491,7.197,6.491,floor,0)
  block(7.201,4.779,8.088,4.779,.183)
  for(let x of [9.993,13.609,17.385]){
    studs(S,x,4.496,floor,9,1,-.02,silver)
    studs(S,x,6.898,0,9,1,-.013,silver)
  }
  guiding(S,3.693,4.093,floor,21,pi*.5)
  guiding(S,6.735,2.112,floor,12)
  studs(S,6.731,4.103,floor,2,2,0,0xe9ae34)
  studs(S,.556,4.096,floor,2,2,0,0xe9ae34)
  block(-1.059,.05,-1.059,6.476,.178)
  block(19.491,.6,19.491,5.267,.217)
}
function awnings(S,block){
  const {box,metal,pipe}=S
  const tarp=ornament(S,'仮設天幕・庇のたわみ',S.light.material(14,null,[1,1,1],true))
  for(let x of [6.589,14.802]){
    for(let sign of [-1,1])for(let dir of [-1,1]){
      const px=x+1.928*sign,pz=2.465+1.123*dir
      block(px,pz,px,pz,.197)
      metal(px,floor+1.202,pz,.038,2.392,.039,0xeae8df)
      metal(px,floor+.631,pz,.046,1.241,.046,zinc)
      for(let k=0;k<2;k++)pipe(px,floor+.056+.103*k,pz,.32,.104,.32,0xbbb8b0)
      metal(px-.032*sign,2.663,pz,.056,.173,.059,iron)
      metal.bar(V(px,2.526,pz),V(px-.584*sign,2.856,pz),.021,silver)
      metal.bar(V(px,2.527,pz),V(px,2.85,pz-.396*dir),.021,silver)
    }
    for(let dir of [-1,1]){
      metal(x,2.848,2.465+1.123*dir,3.887,.067,.034,0xc0c0bc)
      box(x,2.901,2.465+1.21*dir,4.028,.207,.019,0xfaf9fb)
      box(x+2*dir,2.901,2.465,.017,.207,2.417,0xfaf9fb)
      tarp.grid(26,6,(t,b)=>[x+(2*t-1)*(2.02-b*.914),3+.544*b-.04*sin(pi*b)*sin(pi*t),2.465+1.209*(1-b)*dir],0xfcfcff)
      tarp.grid(15,6,(t,b)=>[x+(2.02-b*.914)*dir,3+.544*b-.042*sin(pi*b)*sin(pi*t),2.465+(2*t-1)*1.209*(1-b)],0xf4f5f6)
    }
    metal(x,3.464,2.465,2.282,.047,.054,silver)
  }
  tarp.end()
  const chain=ornament(S,'待機列の白い鎖')
  for(let x of [4.217,8.957,12.425,17.153]){
    for(let i=0;i<3;i++){
      const z=.658+1.739*i
      pipe(x,.499,z,.323,.026,.323,0xd8d8d6)
      pipe(x,.945,z,.041,.878,.041,snow)
      if(i)chain.cord([[x,1.36,z-1.739],[x,1.124,z-.871],[x,1.36,z]],.011,0xe9e9ea,22,6,.912,.189)
    }
    block(x,.681,x,4.128,.155)
  }
  chain.end()
}
const zinc=0x969599
// 風除室のガラス越しに見える土間、立ち席と提灯。奥の店の間隔は館内写真に基づく補間。
function room(S){
  const {metal,box,lens,pipe,beam}=S
  const palette=brushed(S,[1,1,1],`
    float jointsF=max(0.,(1.-smoothstep(.002,.011+fwidth(localP.x),abs(fract(localP.x)-.5))));
    base*=.96+.083*sampleGrit.r-.11*jointsF;
    gloss=.042;
  `,`
    float crossF=.82+.18*cos(localP.x*1.037);
    float lineF=.85+.15*sin(localP.z*1.733);
    result=result*.451+base*vec3(.922,.796,.616)*crossF*lineF*(.55+.465*power);
  `,10,true)
  const paint=meshBatch(S,palette)
  const tube=meshBatch(S,palette,new T.CylinderGeometry(.5,.5,1,18))
  paint(10.624,.451,-6.205,17.606,.046,12.451,0xf9ecda)
  paint(10.618,4.912,-6.281,17.794,.124,12.43,0xafaba2)
  paint(10.591,2.619,-12.408,17.764,4.49,.14,0x8b633f)
  // 軽天と吊りボルト。天井を発光板にはしない。
  for(let i=0;i<8;i++){
    const z=-.83-1.51*i
    paint(10.53,4.61,z,17.311,.166,.104,0xc5c5c6)
    pipe(10.529,4.319,z-.286,.138,17.289,.138,0x8f877a,0,0,pi/2)
    lens(10.581,4.523,z,16.369,.037,.067,0xffedca)
    for(let j=0;j<8;j++)metal(2.63+2.15*j,4.728,z,.016,.347,.016,iron)
  }
  for(let i=0;i<3;i++){
    const x=4.909+i*5.733
    paint(x,1.012,-11.503,5.706,1.06,1.116,0xaa784f)
    paint(x,1.553,-11.408,5.723,.101,1.289,0xe5c598)
    paint(x,3.911,-11.897,5.714,1.805,.82,[0x774733,0x784531,0x314652][i])
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*1.311
      paint(u,3.34,-11.19,1.225,.752,.132,0x22252a)
      // 奥のメニュー表示は発光色だけを残す。
      lens(u,3.34,-11.116,1.147,.648,.032,[0x96defd,0xffdb95,0xff936f,0x6b9fe7,0xfac690][(i*4+j)%5])
      for(let n=0;n<3;n++)paint(u+.227,3.481-.131*n,-11.09,.44,.041,.012,0xfdfbe0)
      S.unit(u-.204,3.352,-11.081,.508,.017,.508,menuTint(i,j),0,pi*.5)
      paint(u,2.941,-11.82,.024,2.23,.356,0x54534d)
      lens(u,2.946,-11.527,1.241,.031,.18,0xffebb2)
      for(let n=0;n<5;n++)paint(u+.168*(n-2),1.669,-11.531,.14,.173,.272,[0xad2922,0x916d43,0xcbaf67,0xe2ddd6][n%4])
    }
  }
  function menuTint(i,j){return [0xff824f,0xffb353,0xace0ac][(i+j)%3]}
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const x=3.784+i*1.899,z=-3.317-j*2.374
    if(Math.abs(x-9.46)<.63||Math.abs(x-13.41)<.59)continue
    tube(x,.504,z,.453,.059,.453,0x171616)
    tube(x,1.013,z,.103,1.028,.103,0x232228)
    tube(x,1.588,z,.849,.068,.849,0xe5ad6a)
    tube(x,1.544,z,.711,.026,.711,0x93644b)
  }
  const lantern=ornament(S,'吊り提灯の和紙',brushed(S,[.943,.885,.739],`
      float hoopF=abs(fract(localP.y*28.)-.5);
      base*=.959+.098*sampleGrit.b-.151*(1.-smoothstep(.012,.074+fwidth(localP.y*28.),hoopF));
    `,'result=result*.284+base*vec3(1.52,1.367,1.127)*(.659+.341*sat(dot(n,view)));',10))
  for(let [cx,cz]of [[5.227,-3.717],[10.492,-4.66],[15.172,-3.12]]){
    for(let i=0;i<20;i++){
      const a=i*tau/20
      const x=cx+1.617*cos(a),z=cz+1.138*sin(a),y=3.388+(i%2)*.407
      pipe(x,(4.712+y)*.5,z,.016,4.712-y,.016,iron)
      for(let s of [-1,1])tube(x,y+.31*s,z,.217,.071,.217,0x272327)
      lantern.grid(11,7,(u,v)=>{
        const r=.101+.068*Math.pow(sin(v*pi),.342)
        return [x+r*cos(tau*u),y-.286+.572*v,z+r*sin(tau*u)]
      },snow,true)
    }
  }
  lantern.end()
  paint.add();tube.add()
  for(let i=0;i<6;i++){
    let x=4.246+2.337*i
    beam(x,2.358,-.446,1.386,[2.747,2.202,1.557],5.417,.682,[0,-.781,.674],.262)
    beam(x,3.386,-3.524,1.168,[3.947,3.117,2.22],5.113,.44,[0,-.85,.27],.741)
  }
}
function hall(S,block,panels){
  const {box,metal,lens,beam,print,pipe}=S
  const wall=0xd8d2c6,red=0xae111f
  const glass=panes(S,[.192,.219,.25],.142)
  box(9.476,3.992,-.088,18.961,.188,.174,wall)
  box(9.476,2.989,-.088,18.961,.264,.174,wall)
  box(9.475,.216,-.135,18.96,.457,.211,wall)
  const first=4.468,pitch=2.074,opening=1.63
  for(let j=0;j<6;j++){
    const x=first+j*pitch
    for(const s of [-1,1])metal(x+opening*.5+s*.821,3.497,-.067,.06,.791,.099,iron)
    for(const h of [3.113,3.868])metal(x+opening*.5,h,-.069,1.685,.061,.099,iron)
    glass(x+.815,3.483,-.077,1.603,.722,.032,snow)
    if(j)box(x-(pitch-opening)*.5,3.51,-.137,pitch-opening,.796,.271,wall)
  }
  for(const [a,b]of [[0,first],[first+pitch*5+opening,18.955]])box((a+b)*.5,3.493,-.13,b-a,.794,.258,wall)
  for(const [a,b]of [[0,3.38],[4.677,6.137],[6.248,6.406],[12.501,12.738],[16.652,18.962]])box((a+b)*.5,1.606,-.14,b-a,2.487,.28,wall)
  for(const [a,b,n]of [[3.371,4.696,1],[6.119,12.516,6],[12.724,16.651,4]]){
    for(let j=0;j<n;j++){
      const w=(b-a)/n,x=a+(j+.5)*w
      for(const side of [-1,1]){
        const c=x+(w-.057)*side*.5
        metal(c,1.659,-.096,.058,2.344,.077,0xb1b0ac)
      }
      glass(x,1.634,-.111,w-.115,2.088,.016,snow)
      metal(x,.531,-.098,w,.124,.099,alloy)
      metal(x,2.728,-.095,w,.218,.108,alloy)
      const px=x+(j%2===1?-1:1)*(w*.5-.162)
      pipe(px,1.48,.027,.029,.631,.029,0x9a9692)
      for(let h of [1.195,1.752])metal(px,h,-.019,.022,.035,.103,alloy)
    }
  }
  glass.add()
  // 庇、天井、奥行きのある陳列棚、提灯の列
  metal(10.127,2.951,.387,13.718,.087,1.137,0x858082)
  for(let j=0;j<13;j++)metal(3.544+1.105*j,2.894,.382,.029,.032,1.093,iron)
  room(S)
  block(0,.055,18.956,.055,.231)
  for(let x of [2.644,17.841]){
    box(x,1.668,.208,1.32,2.017,.035,red)
    for(let y of [.709,2.619])pipe(x,y,.211,.041,1.438,.041,silver,0,0,pi/2)
    print('宴',V(x,1.572,.232),forward,.86,.616,.008,panels)
    print('U T A G E',V(x,1.34,.238),forward,.83,.103,.008,panels)
    block(x-.62,.219,x+.62,.219)
  }
  const redFin=ornament(S,'軒先の紅い暖簾',S.light.material(5,null,[1,1,1],true))
  for(let j=0;j<26;j++){
    const x=3.281+.524*j
    redFin.grid(8,5,(t,b)=>[x+.513*t,2.903-.574*b+.023*sin(t*6+j)*b,.793+(.025+.025*b)*sin(9*t+5*j)],(t,b)=>[.747+.051*cos(9*t+5*j),.062,.104])
  }
  redFin.end()
  print('U T A G E',V(10.256,2.411,.862),forward,3.275,.372,.015,panels)
  print('ORA 外食パビリオン',V(1.051,3.052,.021),forward,1.846,.154,.038,S.light.material(5,null,[.151,.132,.137]))
  for(const x of [4.828,8.142,11.762,15.421]){
    lens(x,2.881,.29,1.788,.028,.074,0xffe8ba)
    beam(x,2.754,.444,1.286,[1.878,1.541,1.122],4.198,.697,[0,-.831,.261],.077)
    beam(x,3.411,2.164,1.224,[7.213,6.333,5.535],9.416,1.531,[0,.942,-.325])
    beam(x,2.39,2.677,1.231,[2.617,2.145,1.816],5.531,.916,[0,.043,-.913],.045)
    beam(x,2.804,.117,1.549,[2.73,2.235,1.946],5.17,.847,[0,-.321,.881],.11)
  }
}
const alloy=0x9e9e9c
export function feast(S,block){
  mural(S)
  dais(S,block)
  hall(S,block,S.light.material(5,null,[.971,.958,.931]))
  awnings(S,block)
}
