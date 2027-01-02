import {pen2d} from './ext-l-ink.js'
import {firstPrint} from './panel-print.js'
// 公式186-4と187-0・1・4。モザンビーク館左端を原点に、+xを正面右、+zを通り側とする。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {mobileShop} from './coastal-cart.js'
const V=(...p)=>new T.Vector3(...p)
const tau=Math.PI*2
const dark=0x272931,frameBlack=0x181923,iron=0x676b76
const cream='#ffeac0',line='#381d23',red='#ba262e',lime='#65a64c',ocean='#147d88',ochre='#e59338'
// 布、木目、海岸、展示写真の輪郭を一枚の版にまとめる。撮影画像やVRの案内UIは含めない。
function pictures(S){
 const pages=[]
 let c
 const parts={},p=[],uv=[],index=[]
 let seed=613
 const r=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 function pen(fill,stroke,width=1){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function dot(x,y,r,col,stroke,w=1){
   c.beginPath();c.arc(x,y,r,0,tau);pen(col,stroke,w)
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function path(fill,stroke,w,...xy){
   c.beginPath();c.moveTo(xy[0],xy[1])
   for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
   pen(fill,stroke,w)
 }
 function grad(x,y,u,v,...cols){
   const a=c.createLinearGradient(x,y,u,v)
   cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v))
   return a
 }
 function label(text,x,y,w,h,ink='#fff',style='bold',font='sans-serif'){
   c.save();c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
   c.font=style+' '+h+'px '+font;c.translate(x,y)
   c.scale(w/Math.max(1,c.measureText(text).width),1);c.fillText(text,0,0);c.restore()
 }
 function plate(name,l,t,w,h,paint){
   parts[name]=[l+1,t+1,w-2,h-2]
   pages.push(()=>{
     c.save();c.translate(l,t);c.beginPath();c.rect(0,0,w,h);c.clip()
     paint(w,h);c.restore()
   })
 }
 function face(name,x,y,z,w,h,angle=0,roll=0){
   const [l,t,u,v]=parts[name],id=p.length/3
   for(const [s,b]of [[0,0],[0,1],[1,1],[1,0]]){
     const j=(s-.5)*w,k=(.5-b)*h,a=j*Math.cos(roll)-k*Math.sin(roll)
     p.push(x+Math.cos(angle)*a,y+k*Math.cos(roll)+j*Math.sin(roll),z-Math.sin(angle)*a)
     uv.push((l+u*s)/1536,(t+v*b)/1280)
   }
   index.push(id,id+1,id+2,id+2,id+3,id)
 }
 function print(){
   const tex=new T.CanvasTexture(null);tex.flipY=false;tex.anisotropy=4
   const mat=S.light.material(11,tex,[1,1,1])
   firstPrint(mat,tex,()=>{
     const canvas=document.createElement('canvas')
     canvas.width=1536;canvas.height=1280
     c=pen2d(canvas)
     for(const next of pages)next()
     c=null
     return canvas
   })
   // 庇下の電球色と、上の看板を照らす白色灯を別に扱う。車体や机は印刷面を発光させない。
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
     float on=max(night,smoothstep(.44,1.,after));
     if(U.y<.289){
       float source=.834+.172*cos(U.x*20.872-3.83)+.2*U.y;
       float hot=.572+.3*cos(21.17*U.x-4.09)+.132*cos(7.66*U.y-1.03);
       result=result*vec3(.78,1.064,1.16)+base*vec3(.322,.547,.89)*source*on;
       result+=on*hot*vec3(.538,.363,.142)*smoothstep(.32,.71,base.b);
     }else if(U.y<.605&&U.x<.611){
       float foot=1.-smoothstep(.1,.65,U.y);
       result=result*mix(vec3(.957,.977,.889),vec3(.866,.517,.335),on);
       result+=on*base*vec3(.276,.206,.057)*(.477+1.147*foot);
     }else if(U.y>.606)result*=1.-.776*on;
     if(any(isnan(result))`)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index);g.computeVertexNormals()
   const mesh=new T.Mesh(g,mat);mesh.name='モザンビーク館のカプラナと隣の展示'
   S.g.add(mesh)
 }
 function flower(x,y,r,col,side=false){
   c.save();c.translate(x,y);c.scale(r/100,r/100)
   for(const [size,color,edge] of [[1.1,cream,line],[1,col,line]]){
     c.beginPath();const n=side?9:11
     for(let a=0;a<n;a++){
       const rad=(a-.5)*tau/n;c.lineTo(78*size*Math.cos(rad),78*size*Math.sin(rad))
       const v=(a+.5)*tau/n
       c.quadraticCurveTo(122*size*Math.cos(tau*a/n),122*size*Math.sin(tau*a/n),78*size*Math.cos(v),78*size*Math.sin(v))
     }
     c.closePath();pen(color,edge,3)
   }
   dot(0,0,62,cream,line,3);dot(0,0,46,'#201e1e')
   for(let j=0;j<24;j++)dot(54*Math.cos(j*tau/24),54*Math.sin(j*tau/24),3.4,line)
   c.restore()
 }
 function paisley(x,y,sz,a,fill,shade){
   c.save();c.translate(x,y);c.rotate(a);c.scale(sz/80,sz/80)
   for(const [d,col,ed] of [[1,cream,line],[.89,fill,line],[.72,shade,cream],[.55,fill,line]]){
     c.save();c.scale(d,d);c.beginPath();c.moveTo(47,25)
     c.bezierCurveTo(91,-82,-12,-134,-111,-104)
     c.bezierCurveTo(-35,-87,-58,-47,-56,-5)
     c.bezierCurveTo(-53,66,26,69,47,25);pen(col,ed,3);c.restore()
   }
   dot(-1,-2,25,shade,cream,3)
   for(let j=0;j<12;j++)dot(38*Math.cos(tau*j/12),38*Math.sin(tau*j/12)-4,2.3,cream)
   dot(-1,-2,14,fill,line,2);dot(-1,-2,5,cream)
   c.restore()
 }
 function leaf(x,y,a,sz){
   c.save();c.translate(x,y);c.rotate(a);c.scale(sz/80,sz/80)
   for(const [s,l] of [[1,red],[.78,line],[.58,lime]]){
     c.beginPath();c.moveTo(0,0)
     c.bezierCurveTo(19*s,-51*s,95*s,-54*s,126*s,0)
     c.bezierCurveTo(82*s,24*s,15*s,32*s,0,0)
     pen(l,line,4)
   }
   c.restore()
 }
 function grain(w,h){
   rect(0,0,w,h,grad(0,0,0,h,'#935d2f','#bc7447','#652520','#8e4926','#502922'))
   for(let j=0;j<390;j++){
     let t=r()*h,q=r()*4,f=1.3+r()
     c.beginPath()
     for(let k=-2;k<w+8;k+=5){
       const x=k/w,u=Math.sin(14*x+q)*3
       const wave=Math.exp(-Math.pow((t/h-.34)*8,2))*Math.exp(-Math.pow((x-.61)*5,2))
       c.lineTo(k,t+u+Math.sin(23*x*f)*1.6+wave*(Math.cos(26*x)+.42*Math.sin(t*.084))*14)
     }
     pen(null,r()>.51?'rgba(255,213,135,.22)':'rgba(41,6,16,.24)',.38+r()*2.4)
   }
 }
 plate('shore',0,0,1536,369,(w,h)=>{
   rect(0,0,w,h,grad(0,0,0,305,'#1654ae','#146ac9','#0085d4'))
   rect(0,273,w,96,grad(0,272,0,369,'#153968','#125391','#3497bd'))
   path('#725c4e',null,0,914,276,1089,269,1160,266,1233,253,1277,256,1403,217,1436,220,1518,178,1536,184,1536,369,1390,369)
   path('#af8c6d',null,0,1090,276,1249,259,1228,273,1536,212,1536,369,1386,369)
   path('#e7c79c',null,0,996,292,1292,273,1491,285,1227,286,1309,309,1536,327,1536,369,1194,369)
   for(let j=0;j<531;j++){
     const y=275+r()*94,x=1000+(y-275)*1.98-410*r()*r()
     rect(x,y,3+18*r(),.45+r()*2,'rgba(223,245,241,.49)')
   }
   c.save();c.beginPath()
   c.rect(0,0,73,h);c.rect(0,0,692,79);c.rect(1287,0,249,42);c.rect(1489,0,47,296)
   c.clip()
   rect(0,0,w,h,'#e8d183')
   for(let x=12;x<1600;x+=93)for(let y=-11;y<418;y+=88)dot(x+18*r(),y+15*r(),12+r()*8,lime,line,3)
   for(const [x,y,s,a,b,d] of [[33,48,93,1.62,ocean,red],[38,319,138,-.4,red,lime],[110,-10,96,-.75,lime,'#243953'],[277,-55,155,1.1,'#2b4d63',red],[562,26,120,.37,red,lime],[740,-21,114,-1.1,ocean,lime],[1371,-28,113,1.35,lime,red],[1516,-3,75,-.67,ocean,'#31375b'],[1552,219,103,-.43,red,ocean]])paisley(x,y,s,a,b,d)
   c.restore()
 })
 for(const [key,l,w] of [['left',0,402],['right',405,531]])plate(key,l,372,w,402,(w,h)=>{
   grain(w,h)
   if(key==='left'){
     label('どこまでも広がる',145,69,245,30)
     label('水平線をその目で',145,106,245,31)
     label('EXPANDING HORIZONS',145,142,237,17)
     paisley(-17,293,178,-.24,red,lime)
     leaf(239,375,-.75,84);leaf(239,375,-2.06,52)
     flower(29,274,104,red);flower(144,282,74,red);flower(231,308,48,ochre)
     flower(378,401,64,red);flower(335,388,32,lime)
   }else{
     c.save();c.translate(w*.665,90);c.rotate(-.014)
     for(const sign of [-1,1]){
       for(let j=0;j<8;j++){
         const x0=(8+j*10)*sign
         path(null,cream,1.32,x0,33-j*6,(25+j*7)*sign,-22-j*6)
         path(null,cream,1.32,0,-20+j*3,(87-j*6)*sign,-46+j*11)
       }
     }
     c.restore()
     label('MOÇAMBIQUE',283,137,240,30,cream,'500')
     label('EXPO 2025 OSAKA',290,174,268,27,cream,'500')
     label('EXPANDING HORIZONS',280,202,230,13,cream)
     leaf(512,322,-2.48,116);leaf(482,362,-.65,99)
     flower(364,344,107,red);flower(239,340,68,ochre)
     flower(140,367,44,red);flower(91,339,48,lime);leaf(181,389,2.97,42)
   }
 })
 function aircraft(x,y,s,heading,variant){
   c.save();c.translate(x,y);c.rotate(heading);c.scale(s,s)
   if(variant===3){
     for(let i=0;i<9;i++){
       c.beginPath();c.ellipse(0,4-i,70-i*1.5,24-i,0,0,tau)
       pen(i===8?'#252839':'#141c2d',i===8?'#96989b':'#3d4251')
     }
     c.beginPath();c.ellipse(0,-6,32,8,0,0,tau);pen('#32bdf1','#96f6ff',2)
   }else{
     const c1=variant===1?'#435159':variant===4?'#e2e3dc':'#848889'
     const arm=variant===4?1.21:variant===2?.71:1
     for(let a of [-1,1]){
       path(null,'#31353a',3,5*a,0,28*a,22,35*a,21)
       path(null,'#303843',4,0,-3,a*58*arm,1)
       path(null,c1,4,a*54*arm,3,a*47*arm,-18)
       if(variant===4)path('#d1d1d3','#4f5355',2,-23,1,-72,-2,-81,-24,-62,-6,-24,-8)
       for(let j=0;j<(variant===1?4:2);j++){
         const u=arm*(51-j*22)*a,v=-14-7*(j%2)
         path(null,'#2d373f',3,arm*48*a,-9,u,v,u,v-9)
         c.beginPath();c.ellipse(u,v-8,23,3.5,0,0,tau)
         pen('rgba(39,48,60,.19)','#414243')
         path(null,'#1d1c20',2,u-19,v-10,u+19,v-6)
       }
     }
     c.beginPath();c.moveTo(-34,-12);c.quadraticCurveTo(18,-33,36,4)
     c.quadraticCurveTo(37,13,11,13);c.lineTo(-27,9);c.closePath()
     pen(grad(0,-15,2,11,c1,'#333946','#bac3c5'),'#282d31',1)
     path('#213243','#92a9b0',1,-4,-17,14,-15,30,-4,1,-3,-4,-17)
     path(null,'#272a2c',2,-18,12,-16,22,23,22,35,17)
   }
   c.restore()
 }
 function sky(w,h){
   rect(0,0,w,h,grad(0,0,w,h,'#005bd5','#1a95e6','#689aec','#416dd4'))
   for(let j=0;j<135;j++){
     const x=w*r(),y=h*r(),s=14+r()*100,col=y>h*.72?'25,63,113':x>w*.5?'254,214,202':'159,243,244'
     const g=c.createRadialGradient(x,y,0,x,y,s)
     g.addColorStop(0,'rgba('+col+',.27)');g.addColorStop(1,'rgba('+col+',0)');dot(x,y,s,g)
   }
 }
 plate('wings',940,372,400,402,(w,h)=>{
   sky(w,h)
   aircraft(109,97,.98,-.09,0);aircraft(284,87,1.02,.035,1)
   aircraft(121,288,1.14,-.07,2);aircraft(280,278,1.08,.04,3)
   label('Advanced Air Mobility Station',202,182,280,16)
   label('空飛ぶクルマステーション',205,201,215,15)
 })
 plate('arrival',1343,372,192,402,(w,h)=>{
   sky(w,h);aircraft(132,83,.864,-.05,1);aircraft(122,226,.775,-.21,4)
   rect(0,0,60,h,'#f6f7ee');dot(30,47,19,'#138861');label('P07',30,48,29,14)
   Array.from('空飛ぶクルマステーション').forEach((k,i)=>{if(k==='ー'){c.save();c.translate(30,80+17*i);c.rotate(Math.PI/2);label(k,0,0,15,15,'#122437');c.restore()}else label(k,30,80+17*i,15,15,'#122437')})
 })
 plate('welcome',0,778,420,496,(w,h)=>{
   rect(0,0,w,h,'#ece1c5');flower(9,447,146,red);flower(147,462,81,ochre)
   flower(279,439,64,lime);leaf(344,483,-1.4,73)
   label('モザンビークへようこそ',w*.5,159,358,33,line)
   label('WELCOME TO MOZAMBIQUE',w*.5,211,349,19,line)
   label('BEM-VINDO A MOÇAMBIQUE',w*.5,249,349,19,line)
 })
 plate('counter',424,778,370,189,(w,h)=>{
   rect(0,0,w,h,'#efdec0');paisley(57,69,66,1.43,ocean,red);paisley(243,54,90,2.05,lime,'#2b4c6d')
   flower(118,184,47,ochre);leaf(341,120,-1.47,41)
 })
 plate('canopy',424,972,179,68,(w,h)=>{
   rect(0,0,w,h,'#e1e0da')
   label('A',57,36,38,56,'#bd3640','italic 900')
   label('BC',108,36,66,56,'#243148','italic 900')
 })
 for(const [name,x,w,col]of [['exit',424,175,'#293249'],['enter',604,175,'#9b3331']]){
   plate(name,x,1046,w,142,(w,h)=>{
     rect(0,0,w,h,'#fffef5')
     label(name==='exit'?'出口':'入口',w/2,41,102,48,col)
     label(name==='exit'?'EXIT':'ENTRANCE',w/2,107,130,28,col)
   })
 }
 plate('cover',798,778,305,496,(w,h)=>{
   rect(0,0,w,h,'#efd895')
   for(let j=-1;j<=6;j++)for(let i=-1;i<=4;i++){
     const b=(j+i+8)%3
     paisley(i*85+18+39*(j%2),j*84+25,38,1.34+j*2.95,[red,ocean,lime][b],['#42583d',ochre,'#4a425b'][b])
   }
 })
 plate('drop',1106,778,105,129,(w,h)=>{
   paisley(51,76,58,.69,'#a14553','#6e5268')
 })
 plate('fan',1214,778,314,314,(w,h)=>{
   dot(157,157,151,'#252d3a','#111722',4)
   for(let i=0;i<3;i++){
     c.save();c.translate(157,157);c.rotate(tau*i/3);c.beginPath()
     c.moveTo(0,0);c.bezierCurveTo(34,-112,82,-117,96,-57)
     c.quadraticCurveTo(105,-28,0,10);pen('#496589');c.restore()
   }
   for(let i=19;i<152;i+=8)dot(157,157,i,null,'#858892',1.6)
   for(let j=0;j<28;j++)path(null,'#797e87',1.3,157,157,157+148*Math.cos(j*tau/28),157+148*Math.sin(j*tau/28))
   dot(157,157,26,'#48494e');dot(157,157,14,'#c5cac9')
 })
 plate('caution',1110,1103,406,39,(w,h)=>{
   rect(0,0,w,h,'#d9ac1a')
   for(let j=0;j<4;j++)label('CAUTION',j*101.5+50,21,86,21,'#28282a')
 })
 return {face,print}
}
export function coastThreshold(S,x,d,w,h,style){
 const {box,metal,beam,unit}=S
 const exit=style==='beira',end=d-2.93,a=exit?-1:1
 box(x,.011,d-1.5,w-.09,.021,3.055,exit?0x254c53:0x305a73)
 box(x,1.463,end-.035,w,2.941,.065,0x2d2425)
 box(x,h-.094,d-1.462,w,.064,2.94,0x897960)
 for(const j of [-1,1]){
   const edge=x+j*(w*.5-.044)
   box(edge,1.458,d-1.486,.065,2.96,2.966,j<0?0xf1d498:0xc8af86)
   // 開いた建具と小窓。側壁とのすき間を保つ。
   metal(edge-j*.102,1.461,d-.565,.061,2.877,1.064,0x4c4c54)
   box(edge-j*.138,1.53,d-.867,.012,1.284,.145,0x191c2c)
   metal(edge-j*.152,1.107,d-.967,.035,.098,.031,iron)
   const r=x+.551*j
   unit(r,2.843,d-1.36,.124,.026,.124,0xffcd90)
   unit(r,2.843,d-2.61,.098,.026,.098,0xffd398)
   box(x+j*.524,1.438,end+.063,.943,1.65,.116,exit?0x1d3453:0x272431)
   for(let col=0;col<4;col++)box(x+j*.525+(col-1.5)*.209,1.872,end+.129,.138,.532,.018,[0x244f62,0x56515e,0x274a5b,0x31464d][col])
 }
 if(!exit){
   box(x+.728,.512,d-1.957,.527,.978,1.884,0xcda76a)
   box(x+.728,1.015,d-1.957,.619,.053,1.923,0xfbe0ae)
   for(let j=0;j<4;j++)box(x+.595,1.047,d-1.229-.387*j,.218,.017,.26,j&1?0x7b493a:0x4c6563,.07*j)
 }
 beam(x+.22*a,2.78,d-1.714,1.561,[3.93,2.76,1.64],3.165,.723,[0,-.898,-.226],.593)
 beam(x,2.67,d-2.542,1.623,[1.9,1.3,.72],2.678,.59,[0,-.921,.13],.428)
}
// 両側で支柱を分け、内側の交差金具と外側の裾を独立した面にする。
function shelters(S,block,face,shade){
 const {box,metal,pipe,disk}=S,p=[],cols=[]
 function tri(a,b,d,k){
   p.push(...a,...b,...d)
   const rgb=[k,k*.997,k*.986];cols.push(...rgb,...rgb,...rgb)
 }
 function quad(a,b,d,e,k){tri(a,b,d,k);tri(a,d,e,k)}
 const join=(a,b,t,h)=>[a[0]+(b[0]-a[0])*t,h,a[1]+(b[1]-a[1])*t]
 for(const [i,x0,x1,z0,z1,h]of [[0,2.572,5.58,1.605,6.074,2.126],[1,5.651,9.087,2.503,6.131,2.118],[2,9.157,12.238,1.819,6.288,2.121]]){
   const u=(x0+x1)/2,v=(z0+z1)/2,edges=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]
   const top=h+(i===1?.883:.829),rim=top-.114
   shade(u,v,x1-x0-.226,z1-z0-.31,.134,0,.003,1.36)
   for(let j=0;j<4;j++){
     const begin=edges[j],end=edges[(j+1)%4],length=j%2?z1-z0:x1-x0
     const [x,z]=begin
     box(x,.948,z,.044,1.894,.044,0x34343d)
     metal(x,.53,z,.031,1.034,.033,iron)
     for(const y of [.123,1.128,1.698,1.969])box(x,y,z,.066,.043,.065,frameBlack)
     const d=(j===0||j===3?-1:1),e=(j<2?1:-1)
     box(x,.018,z,.119,.036,.129,frameBlack)
     // 黒いおもし。隣接する2脚は内側にまとめ、通り側の端が少しせり出す。
     const dx=-.099*d,dz=e*.174
     const tilt=Math.atan2(dx,dz)
     const cx=x+dx*.83,cz=z+dz*.67
     pipe(cx,.119,cz,.217,.577,.221,0x1b1a21,tilt,1.523)
     pipe(cx+dx,.14,cz+dz,.208,.037,.213,0x25252c,tilt,1.224)
     metal.bar(V(x,.067,z),V(cx,.243,cz),.014,frameBlack)
     block(x-dx*.36,z-dz*.47,x+dx*1.96,z+dz*1.96,.181)
     shade(cx,cz,.204,.559,.53,tilt,.005,.202)
     const b=t=>join(begin,end,t,h)
     const apex=t=>{const [a,,s]=b(t);return [u+(a-u)*.088,rim,v+(s-v)*.088]}
     const R=(t,y)=>{const [a,,s]=b(t);return [a+(a-u)*.011,y,s+(s-v)*.011]}
     const I=(t,y)=>{const [a,,s]=b(t);return [a+(u-a)*.018,y,s+(v-s)*.018]}
     const cap=t=>{const [a,,s]=b(t);return [u+(a-u)*.117,top-.033,v+(s-v)*.117]}
     const A=apex(0),C=cap(0)
     quad(A,apex(1),[apex(1)[0],rim-.043,apex(1)[2]],[A[0],rim-.043,A[2]],.87)
     tri(C,cap(1),[u,top,v],.93)
     metal.bar(V(...I(0,h-.103)),V(...A).add(V(0,-.08,0)),.024,0x7c8084)
     metal.bar(V(...I(.5,h-.153)),V(...apex(.5)).add(V(0,-.081,0)),.025,0x636970)
     metal.bar(V(...A),V(...C).add(V(0,-.041,0)),.015,iron)
     const cuts=[0,.009,.024,.048,.077,.13,.23,.385,.5,.615,.77,.87,.923,.952,.976,.991,1]
     function low(t){
       const a=Math.min(t,1-t)*length
       return h-.284-.849*Math.pow(Math.max(0,1-a/.391),2.48)-.015*Math.sin(t*Math.PI)
     }
     function mid(t){const a=R(t,h);return [(a[0]+u)*.5,(rim+h)*.5-.014-.038*Math.sin(Math.PI*t),.5*(a[2]+v)]}
     for(let k=1;k<cuts.length;k++){
       const a=cuts[k-1],s=cuts[k],pt=R(a,h),qt=R(s,h)
       const b1=R(a,low(a)),b2=R(s,low(s))
       quad(pt,qt,b2,b1,.936)
       quad(b1,b2,I(s,low(s)+.023),I(a,low(a)+.023),.79)
       quad(pt,qt,mid(s),mid(a),k%2?.966:.946)
       quad(mid(a),mid(s),apex(s),apex(a),.968)
     }
     const count=length>4?6:5
     for(let k=0;k<count;k++){
       for(let s of [0,1]){
         const P=V(...I(k/count,h-(s?.079:.226))),Q=V(...I((k+1)/count,h-(s?.226:.079)))
         metal.bar(P,Q,.019,0x47464c,.012)
       }
       const A=I((k+.5)/count,h-.156)
       box(...A,.034,.042,.036,frameBlack)
     }
   }
   face('canopy',x1-.278,h-.142,z1+(z1-z0)*.0055+.004,.186,.067)
   face('canopy',x1+(x1-x0)*.0055+.004,h-.144,z0+.235,.174,.064,Math.PI*.5)
   pipe(u,h+.275,v,.041,.883,.041,0xa1a1a2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.computeVertexNormals()
 const cloth=S.light.material(5,null,[.94,.957,.993],true)
 cloth.fragmentShader=cloth.fragmentShader.replace('if(any(isnan(result))',`
   // 白い布の反射と、夜に庇から上がる光。天幕上の投光はない。
   float on=max(night,smoothstep(.27,1.,after));
   float w=sat(abs(n.y));
   float rear=1.-smoothstep(1.36,6.64,dot(P.xz-vec2(160.82603,-79.11242),vec2(-.211898,-.9772918)));
   result=mix(result,.096*base+vec3(.411,.422,.457)*(.82+abs(n.y)*.32),.39*(1.-on));
   result+=on*base*(vec3(.067,.076,.132)+vec3(.54,.318,.121)*(.195+.805*rear)*(1.-.484*w));
   if(any(isnan(result))`)
 cloth.side=T.DoubleSide
 const mesh=new T.Mesh(g,cloth)
 mesh.name='モザンビーク前の仮設三張り';S.g.add(mesh)
 // 出口脇と受付側のキャスター付き送風機。
 for(const [x,z,a]of [[3.015,2.201,-.216],[8.492,2.01,.144]]){
   pipe(x,.641,z,.056,.955,.056,iron)
   box(x,.225,z,.448,.312,.376,0x464753)
   metal(x,.383,z,.494,.025,.408,0x777988)
   for(const d of [-1,1])for(const k of [-1,1])pipe(x+d*.196,.043,z+.175*k,.084,.046,.084,frameBlack,0,0,Math.PI*.5)
   disk(x,1.258,z,.625,.224,.625,dark,a,Math.PI*.5)
   pipe(x-.15*Math.sin(a),1.258,z-.15*Math.cos(a),.178,.123,.178,iron,a,Math.PI*.5)
   face('fan',x+.115*Math.sin(a),1.258,z+.115*Math.cos(a),.633,.633,a)
   shade(x,z,.451,.392,.46);block(x-.051,z,x+.051,z,.304)
 }
 box(8.724,.24,5.546,.443,.299,.772,0xc6c6c0)
 metal(8.724,.088,5.546,.547,.046,.859,dark)
 for(const s of [-1,1])for(const j of [-1,1]){
   pipe(8.724+s*.221,.053,5.546+j*.39,.102,.05,.102,frameBlack,0,0,Math.PI*.5)
   metal(8.724+s*.221,.229,5.546+j*.39,.022,.312,.02,dark)
 }
 shade(8.724,5.546,.493,.811,.42);block(8.724,5.241,8.724,5.965,.306)
}
function thresholdSign(S,shade,block,face,x,z,key,a){
 S.metal(x,.564,z,.026,1.083,.027,iron)
 S.disk(x,.018,z,.283,.036,.283,0x373840)
 S.box(x,1.164,z,.273,.218,.022,0xe7e4dc,a)
 face(key,x+.013*Math.sin(a),1.164,z+.013*Math.cos(a),.267,.216,a)
 block(x,z,x,z,.178);shade(x,z,.18,.18,.329)
}
// 06OC95893Aで庇の上下を分け、計30灯を測定。最初の組だけ上下1灯ずつ。
// 上側を青い看板に向け、下側を入口と通り側に向ける。発光面と壁・舗装の反射は別。
const luminaireRows=[
 [[.489,3.719,1.712],[.522,3.07,.469]],
 [[1.871,3.718,1.709,2.322,3.715,1.705],[1.971,3.072,.464,2.344,3.069,.468]],
 [[5.512,3.721,1.71,5.953,3.721,1.707],[5.590,3.074,.449,5.984,3.075,.453]],
 [[9.168,3.724,1.699,9.586,3.721,1.692],[9.118,3.074,.456,9.491,3.074,.456]],
 [[11.887,3.730,1.711,12.317,3.716,1.702],[11.835,3.073,.463,12.215,3.077,.463]],
 [[15.398,3.721,1.695,15.820,3.721,1.693],[15.470,3.070,.459,15.846,3.073,.465]],
 [[19.021,3.732,1.708,19.450,3.729,1.705],[18.983,3.075,.464,19.367,3.075,.458]],
 [[22.661,3.732,1.699,23.073,3.729,1.692],[22.621,3.078,.461,22.996,3.079,.458]]
]
function coastFixtures(S){
 const {box,metal,beam,lens}=S
 const frame=0x282933
 for(const [i,pair] of luminaireRows.entries()){
   const mozi=i<5
   for(const [d,row] of pair.entries()){
     const x=(row[0]+(row[3]??row[0]))*.5,h=row[1],v=row[2]
     const w=i===0?.251:.637
     metal(x,d?3.189:3.597,v,w,.036,.057,frame)
     if(d)metal(x,3.219,v,.056,.073,.059,frame)
     else metal(x,3.55,v,.122,.094,.139,0x45444b)
     for(let j=0;j<row.length;j+=3){
       const u=row[j],y=row[j+1],z=row[j+2]
       const a=row.length===3?0:j?.133:-.133,k=d?1.244:1.024
       // 取付金物・筐体・拡散板。光る面は筐体の外側。
       metal(u,d?3.148:3.639,z,.042,.092,.054,0x505259)
       box(u,y,z,.277,.216,.078,frame,a,k)
       const sign=d?1:-1
       const h=sign*.046*Math.cos(k)
       lens(u+h*Math.sin(a),y-sign*.046*Math.sin(k),z+h*Math.cos(a),.234,.173,.011,d&&mozi?0xffc675:0xfff7e0,a,k)
       for(let p=-2;p<=2;p++){
         const m=p*.043
         metal(u+m*Math.cos(a)-h*Math.sin(a),y+sign*.044*Math.sin(k),z-h*Math.cos(a)-m*Math.sin(a),.016,.182,.02,0x40434a,a,k)
       }
     }
     if(d)beam(x,h-.063,v+.018,w,mozi?[40.54,20.624,5.992]:[8.314,5.685,2.71],6.539,1.23,[0,-.958,.355])
     else beam(x,h+.011,v-.047,w,mozi?[2.267,2.97,3.44]:[4.792,3.16,1.774],4.947,1.28,[0,.836,-.762])
   }
 }
}
export function coast(S,block,queue,folded){
 const {box,metal,beam}=S,shade=contacts(S.g)
 const {face,print}=pictures(S)
 // 入り込んだ左右の壁、手前の折板と取り合う。開口の間に面は張らない。
 for(const x of [4.419,7.029]){
   for(const j of [-1,1])box(x+j*1.189,1.514,-1.035,.012,2.97,2.065,0x686568)
   box(x,2.986,-1.035,2.383,.012,2.065,0x74706a)
 }
 box(5.725,1.524,.007,.21,2.922,.011,0x827975)
 for(const mat of [S.solid,S.machined]){
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
     vec2 dp04=P.xz-vec2(160.82603,-79.11242);
     float u04=dot(dp04,vec2(-.977292,.211899));
     float v04=dot(dp04,vec2(-.211899,-.977292));
     float lit04=max(night,smoothstep(.4,1.,after));
     if(lit04>.0001&&u04>-.062&&u04<23.99){
       float lip04=smoothstep(2.976,3.207,P.y)*(1.-smoothstep(3.24,3.341,P.y));
       lip04*=smoothstep(.02,.48,v04)*(1.-smoothstep(1.32,1.668,v04));
       float recess04=smoothstep(3.113,3.239,u04)*(1.-smoothstep(8.21,8.297,u04));
       recess04*=smoothstep(-3.71,-1.283,v04)*(1.-smoothstep(.021,.17,v04))*(1.-smoothstep(2.982,3.09,P.y));
       float edge04=.403+.43*smoothstep(-1.756,-.064,v04);
       edge04*=1.+.573*(1.-smoothstep(4.62,5.55,u04));
       float between04=.8+.23*cos(1.748*(u04-2.166));
       result+=lit04*base*(lip04*vec3(2.21,1.569,.676)*between04+recess04*vec3(2.139,1.153,.335)*edge04);
     }
     if(any(isnan(result))`)
 }
 coastFixtures(S)
 face('shore',6.063,5.053,.49,12.114,2.961)
 face('left',1.62,1.641,.103,3.196,3.219)
 face('right',10.532,1.689,.123,4.58,3.119)
 face('wings',14.701,1.663,.314,3.626,3.171)
 face('arrival',23.008,1.649,.299,2.134,3.2)
 face('welcome',5.915,1.472,-4.101,1.727,2.808,Math.PI*.5)
 face('counter',7.486,.511,-4.041,1.857,.963,-Math.PI*.5)
 for(const [x,z,w,y]of [[1.615,.097,3.205,.011],[10.534,.117,4.593,.122],[14.7,.306,3.656,.077],[23.01,.295,2.135,.04]]){
   box(x,y+.039,z+.019,w,.076,.019,0x30313a)
   metal(x,3.241,z+.018,w,.028,.017,0x45454a)
   for(const a of [-1,1])metal(x+w*.5*a,(3.24+y)*.5,z+.019,.023,3.24-y,.02,0x46444a)
 }
 for(const x of [2.104,9.262])beam(x,2.771,1.275,2.607,[2.04,1.042,.41],4.33,1.217,[0,-.477,-.839],.046)
 for(const x of [4.42,7.024]){
   beam(x,2.76,-.866,2.036,[4.577,2.46,1.147],4.423,1.49,[0,-.696,-.753],.137)
   beam(x,1.593,.778,2.43,[3.726,1.823,.593],3.13,.879,[0,-.926,.357])
   box(x,.015,-1.013,2.389,.027,2.141,0x3c3b40)
 }
 shelters(S,block,face,shade)
 mobileShop(S,block,face,shade)
 thresholdSign(S,shade,block,face,3.304,.468,'exit',-.119)
 thresholdSign(S,shade,block,face,5.834,.322,'enter',.056)
 queue(S,block,[[5.791,5.704],[5.763,3.718],[5.751,1.138]],0xb5242e,true)
 queue(S,block,[[9.348,6.128],[12.01,6.214,2]],0xbf1635,true)
 queue(S,block,[[12.049,5.98],[12.057,2.165,2]],0xdaa638)
 for(const x of [15.095,17.55,19.815])folded(S,block,x,1.995)
 queue(S,block,[[21.655,1.166],[21.645,2.876],[26.181,2.93,3],[26.184,4.211],[17.19,4.193,5],[17.155,5.254],[26.81,5.247,5]],0xc31f38)
 for(const z of [4.194,5.247]){
   const w=z>5?9.643:9.012,x=17.174+w*.5
   box(x,.61,z,w,.055,.007,0xe5b82d)
   for(let i=0;i<6;i++)face('caution',x-w*.5+(i+.5)*w/6,.61,z+.005,w/6,.053)
 }
 shade.add();print()
}
