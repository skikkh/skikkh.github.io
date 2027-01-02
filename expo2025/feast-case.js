import * as T from './lib/three.module.min.js'
import {record,follow,outline} from './ext-l-ink.js'
import {fixedPrint} from './static-memory.js'
import {brushed,meshBatch,panes} from './join.js'

// 「宴」の木枠。館内のメニューとは別の、ガラス越しに見るフロア案内と食品見本。
// 入口右の同じケースの斜め、正面と出店者の写真から採った筆画。
const lines={"宴": "M240 115 241 116 241 118 239 120 236 118 239 115ZM237 115 238 114 239 115 238 116ZM215 109 218 107 220 107 221 108 218 110 216 110ZM246 106 247 105 249 105 250 106 249 107 247 107ZM245 104 246 103 249 103 250 104 249 105 246 105ZM239 104 239 107 236 110 234 110 232 112 229 112 228 111 228 108 230 106 234 104 236 104 237 103ZM83 102 84 102 86 104 86 107 87 108 86 110 81 110 80 109 80 106ZM405 94 411 100 411 107 407 112 405 113 400 113 398 111 398 109 396 106 397 99 401 95ZM227 90 228 89 230 89 233 92 233 93 230 96 228 94 228 91ZM467 88 468 87 469 88 468 89ZM453 86 452 87 452 94 451 95 452 96 452 102 454 101 462 101 466 103 469 106 469 110 467 112 463 114 456 114 455 113 451 112 451 118 455 120 462 120 463 121 471 119 476 114 476 112 477 111 477 106 472 101 470 100 468 100 464 98 459 98 458 97 458 95 460 93 467 93 468 94 471 94 472 95 476 95 476 86ZM133 86 133 111 132 112 133 114 132 115 133 119 151 120 154 117 154 114 142 113 140 111 140 108 142 106 152 106 152 101 151 100 142 100 140 98 140 96 144 93 149 93 150 94 153 94 154 93 154 89 152 86ZM115 86 111 88 103 96 100 102 100 108 104 115 105 115 110 120 116 120 117 119 126 119 128 118 128 102 127 101 124 101 123 100 121 100 120 101 120 106 119 107 119 111 118 112 115 112 113 111 109 106 110 102 122 91 122 90 120 88 119 88 117 86ZM79 86 77 88 77 90 75 93 75 95 72 100 71 105 69 108 69 110 66 116 66 119 72 120 77 116 78 116 79 117 87 117 91 120 99 120 100 119 100 117 99 116 99 114 98 113 98 111 97 110 97 108 96 107 94 99 90 91 90 89 87 86ZM45 86 43 90 43 93 48 93 51 96 51 112 50 113 50 117 51 119 60 119 60 94 61 93 66 94 68 92 69 86ZM10 87 10 91 9 92 9 114 10 116 13 118 19 119 20 120 23 119 27 116 28 116 30 118 30 119 38 119 38 117 39 116 39 87 28 87 28 91 29 92 29 108 26 110 21 110 18 107 18 86 17 87 16 86 12 86ZM441 85 437 85 436 84 434 84 433 85 428 85 427 86 422 87 422 96 426 94 428 94 429 93 434 93 437 97 436 101 432 105 431 105 427 109 426 109 421 113 421 117 422 119 425 119 426 120 428 120 429 119 437 119 438 120 440 120 441 119 445 119 445 115 443 114 436 114 433 111 437 107 443 104 448 99 448 93 447 91ZM403 84 402 85 399 85 397 86 390 92 388 96 388 104 389 105 389 108 390 109 390 111 392 115 396 119 398 119 399 120 408 120 413 116 414 116 414 115 416 113 418 109 418 103 419 102 419 98 418 97 418 92 412 85 410 84ZM360 87 360 96 365 93 372 93 375 97 374 100 368 106 367 106 366 108 362 110 359 113 359 117 360 119 383 119 383 115 381 114 375 114 373 113 371 111 371 110 375 107 378 106 379 104 380 104 385 100 386 98 386 93 385 91 380 86 378 85 375 85 374 84 371 84 370 85 365 85 364 86ZM197 79 198 78 199 79 198 80ZM195 76 196 75 197 76 196 77ZM194 75 195 74 196 75 195 76ZM193 74 194 73 195 74 194 75ZM192 73 193 72 194 73 193 74ZM189 71 190 70 191 72 190 73ZM236 62 236 64 233 66 223 66 222 65 226 61 230 59 234 59ZM189 112 191 114 196 114 197 113 199 113 203 111 206 111 207 110 210 110 211 109 215 109 216 110 215 111 217 110 222 110 224 109 225 110 225 117 226 118 226 121 227 122 232 119 235 119 236 118 237 120 243 125 246 122 246 120 245 119 245 112 246 111 250 110 247 110 246 109 248 107 250 107 251 106 252 107 251 106 253 105 257 109 258 113 259 113 258 109 256 108 254 104 249 100 250 99 254 99 256 101 254 99 254 98 259 95 264 90 266 89 268 89 269 88 274 88 275 87 290 87 291 88 293 87 301 87 304 89 312 89 313 88 323 87 326 85 331 85 333 83 338 81 343 77 339 77 335 79 334 79 333 77 329 79 326 78 325 79 322 79 318 81 309 81 308 80 302 81 301 80 291 80 290 79 276 79 275 80 267 80 266 81 259 82 249 87 251 87 252 86 253 87 259 84 261 85 255 90 252 91 249 94 247 94 246 95 244 95 243 94 239 97 235 97 234 96 238 92 236 92 234 90 235 84 234 83 233 84 232 83 230 83 226 81 224 79 229 73 234 73 235 74 237 74 239 76 240 75 241 76 241 78 242 79 241 80 242 81 241 82 241 84 242 84 242 80 244 77 244 72 245 71 245 66 244 65 244 57 246 55 251 55 252 54 245 54 244 56 242 56 236 53 232 53 231 52 229 52 219 57 211 65 211 69 213 72 213 75 215 77 217 82 224 86 224 88 222 92 224 94 224 96 225 97 223 99 217 102 215 102 212 104 207 105 202 108 200 108 196 110 191 109 189 111ZM323 37 324 36 325 37 324 38ZM326 36 327 35 328 36 327 37ZM245 33 246 32 248 33 247 34ZM248 33 251 31 252 31 254 33 253 34 249 34ZM274 32 280 32 281 33 285 33 277 32 276 31ZM309 40 310 39 312 39 317 43 319 42 323 42 324 41 326 41 327 42 327 48 328 47 328 44 330 40 329 39 329 37 330 36 329 35 332 33 322 34 320 32 320 30 318 34 319 35 319 37 316 40 314 40 312 38 312 37 314 35ZM223 25 224 24 226 25 225 26ZM220 24 221 23 222 24 221 25ZM218 23 219 22 221 23 220 24ZM183 71 184 72 184 74 196 84 198 80 200 79 200 76 198 75 198 74 195 71 194 68 197 65 198 65 203 59 204 59 217 47 224 44 226 42 228 42 230 40 232 40 236 38 244 37 245 36 255 36 258 39 259 39 261 41 271 47 274 50 273 52 270 52 269 53 259 53 257 54 257 55 267 55 271 57 275 57 276 58 279 58 280 59 287 59 288 60 293 60 294 61 302 61 303 62 309 62 310 61 315 61 317 60 315 58 315 57 313 56 304 55 298 52 293 51 283 46 278 42 277 40 278 38 277 38 276 36 274 35 270 35 267 32 265 32 261 29 239 29 237 30 234 28 229 27 227 25 217 20 219 22 218 23 216 23 215 22 214 24 212 24 208 26 206 28 205 32 209 37 210 40 202 47 196 50 187 59 184 65Z"}
const ink='#271b17',wine='#9c1421',white='#fffaf1',ivory='#fff4da'
const areas=[[8,8,692,1288],[718,8,1322,271],[720,296,1315,211],[716,522,327,464],[1055,522,980,484],
 [11,1314,1810,478],[1060,1022,965,267],[10,1802,1776,230],[724,1000,313,294],[1832,1314,203,720]]
const tones=['#914d7b','#de7639','#c51924','#2f386d','#b15029','#9aab23','#283761','#ce2857','#4e6831']
function makeCase(q){
 const a=document.createElement('canvas')
 a.width=a.height=2048*q
 const c=record(a)
 c.scale(q,q);c.textAlign='center';c.textBaseline='middle'
 function box(x,y,w,h,k,r=0){
  c.fillStyle=k
  if(!r)c.fillRect(x,y,w,h)
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function dot(x,y,r,k,h=r){
  c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,h,0,0,2*Math.PI);c.fill()
 }
 function path(p,k,b='',v=1.7){
  const l=new Path2D(p)
  if(k){c.fillStyle=k;c.fill(l,'evenodd')}
  if(b){c.lineWidth=v;c.strokeStyle=b;c.stroke(l)}
 }
 function text(s,x,y,h,w,k=ink,b=700,f='Arial,"Hiragino Kaku Gothic ProN",sans-serif',edge=''){
  c.font=b+' '+h+'px '+f
  if(edge){c.strokeStyle=edge;c.lineWidth=4;c.strokeText(s,x,y,w)}
  c.fillStyle=k;c.fillText(s,x,y,w)
 }
 function zone(i,k,draw){
  const [x,y,w,h]=areas[i]
  c.save();c.translate(x,y);box(-4,-4,w+8,h+8,k)
  c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
 }
 function lettering(key,x,y,w,h,k,sw,sh){
  c.save();c.translate(x,y);c.scale(w/sw,h/sh);outline(c,lines[key],k,{even:true});c.restore()
 }
 function block(n,x,y,w=158){
  text('宴',x-w*.42,y-7,30,29,ink,850,'serif',white)
  text(n.toString(),x-21,y,72,52,ink,750,'Arial',white)
  text('丁目',x+35,y+10,34,70,ink,750,'sans-serif',white)
 }
 zone(0,'#deb047',()=>{
  for(let i=0;i<11;i++)for(let j=0;j<22;j++)if((i+j)%2===1)box(i*67,j*67,67,67,'#efd07c')
  for(let i=-1;i<34;i++)for(let j=0;j<59;j++){
   const x=i*22+(j%2)*11,y=j*22
   for(let k=0;k<5;k++)dot(x+5*Math.cos(k*1.257),y+5*Math.sin(k*1.257),2.8,'#f4d78e')
  }
  path('M51 375L430 116H511V64H635L646 1121L88 1198Z','#f6e5be','#866342',3)
  box(347,385,63,683,'#91b5c1')
  for(const [k,v]of Array.from('道頓堀川').entries())text(v,379,636+k*51,34,42,'#396477',500)
  for(const y of [498,942]){
   path('M276 '+(y-38)+'h42q62 -85 122 0h38v76h-38q-62 85 -122 0h-42Z','#fff0c9')
   path('M276 '+(y-38)+'h42q62 -85 122 0h38M276 '+(y+38)+'h42q62 85 122 0h38',null,ink,2)
   text('UTAGE橋',379,y+1,38,178,ink,700)
  }
  box(97,1095,69,70,'#e9d7b4')
  path('M97 1095h69v70H97Z',null,ink,2);text('EV',132,1130,25,56)
  for(let i=0;i<8;i++)box(100+i*20,989,1.6,89,'#533e2c')
  for(let i=0;i<6;i++)box(94,932+i*28,172,1.6,'#533e2c')
  for(let i=1;i<=9;i++){
   const x=i===1?213:i<=4?129:i>=6?573:302
   const y=i===1?957:i<=4?810-(i-2)*171:i>=6?450+(i-6)*171:283
   c.save();c.shadowColor='#8b6b47';c.shadowOffsetX=5*q;c.shadowOffsetY=10*q;c.shadowBlur=19*q
   if(i===5)path('M132 326L274 235H464V305H295L166 383Z',tones[i-1],white,2)
   else box(x-61,y-(i===1?36:84),122,i===1?72:168,tones[i-1])
   c.restore();block(i,x,y)
  }
  path('M322 1211L350 1186L375 1211Z',ink)
  text('Entrance',350,1243,39,215)
 })
 zone(1,'#83121c',()=>{
  path('M0 0H1322V266L668 50L0 259Z','#68131b')
  lettering('宴',228,28,856,224,white,497,129)
 })
 zone(2,wine,()=>{
  for(const [k,s]of Array.from('UTAGE').entries()){
   const x=134+259*k
   for(let j=0;j<15;j++)box(x-128+j*17,2,1+(j%3),206,'#941522')
   if(k)box(x-126,0,4,211,'#76121c')
   text(s,x,111,176,171,white,500,'"Times New Roman",serif')
  }
  box(0,204,1315,4,'#ae2030')
 })
 zone(3,'#faf6ec',()=>{
  box(9,12,309,436,wine)
  box(18,23,291,414,white)
  box(23,122,282,160,wine)
  text('出口',165,201,122,266,white,900)
  text('EXIT',164,335,58,201,wine,900)
 })
 zone(4,'#fffbef',()=>{
  for(let j=0;j<9;j++){
   const x=j%3*327,y=Math.floor(j/3)*162
   box(x+3,y+3,318,155,'#fffbef',14)
   box(x+7,y+7,310,147,tones[j],13)
   box(x+21,y+23,54,52,'#e5ce9e')
   text('宴',x+48,y+49,40,51,ink,750,'serif')
   text(j+1,x+120,y+80,97,73,ink)
   text('丁目',x+228,y+95,52,111,ink,700)
  }
 })
 zone(5,white,()=>{
  const refs=[
   ['ひれかつサンド','¥1,200','#682c23'],['Menu','¥1,300','#b6790a'],['1杯','450円','#253769'],
   ['バニラ1970','¥700','#479142'],['ONIGIRI WOW!','ZOJIRUSHI','#deaa3a'],['LAKANTO','Food',wine]
  ]
  for(let i=0;i<6;i++){
   const x=i*302,l=refs[i][2]
   box(x+5,7,292,465,l)
   box(x+9,12,284,443,'#fff5d7')
   text(refs[i][0],x+151,52,40,253,l,800)
   if(i===0){
    for(let k=0;k<3;k++){
     box(x+41+53*k,173-14*k,104,115,'#ebc99e')
     box(x+47+53*k,214-14*k,94,37,'#743617')
    }
   }else if(i===1){
    text('ソイミートの',x+150,112,22,242)
    text('OKONOMIYAKI風',x+149,144,27,264)
    text('BURGER',x+150,179,34,241)
    for(let j=0;j<4;j++)dot(x+152,331-35*j,112,j===1?'#54280e':j===2?'#8d972d':'#c18238',j===3?46:24)
   }else if(i===2){
    for(let k=0;k<4;k++){
     const left=x+30+130*(k%2),y=94+141*Math.floor(k/2)
     box(left,y,91,122,k%2?'#6c9cb3':'#dad9d2',8)
     text(['','SAPPORO','DRY','KIRIN BEER'][k],left+45,y+59,24,89,l,800)
    }
   }else if(i===3){
    path('M'+(x+67)+' 228h166l-83 145Z','#bf753a')
    for(let j=0;j<6;j++)dot(x+147+j%2*16,228-j*23,76-j*9,'#fbfaf3',28)
   }else if(i===4){
    for(let k=0;k<3;k++){
     box(x+17,86+k*98,269,19,['#ca8225',wine,'#145234'][k])
     for(let j=0;j<4;j++){
      box(x+38+j*65,115+k*98,23,37,ink)
      dot(x+43+j*65,145+k*98,28,'#d6c8ac')
      dot(x+43+j*65,145+k*98,13,k===2?'#96672f':'#944431')
     }
    }
   }else{
    for(let j=0;j<3;j++){
     box(x+18+90*j,106,85,122,'#e9c395');box(x+18+90*j,152,85,26,'#905329')
     box(x+18+90*j,229,85,115,wine)
     text(['¥1,400','¥1,600','¥1,200'][j],x+59+90*j,278,19,80,white)
    }
   }
   text(refs[i][1],x+152,418,42,258,l)
  }
 })
 zone(6,'#fff8e4',()=>{
  c.save();c.scale(1,.54)
  for(let j=0;j<3;j++){
   const x=322*j
   text(['みるく饅頭 月化粧','宴','金のいもくり'][j],x+158,72,35,275)
   text(['990円','¥1,250','¥2,376'][j],x+160,156,62,282)
  }
  c.restore()
  // 月化粧の赤い円、縦書きの木札、宴の包み、菓子と個別の折り箱。
  for(let j=0;j<6;j++){
   const u=161*j
   box(u+1,153,158,113,['#c89730','#c4925d','#b51226','#efe4d3','#9d1c25','#c78935'][j])
   if(!j){
    box(u+6,157,144,107,'#ead37d');dot(u+78,208,62,white,46)
    path('M'+(u+77)+' 162q85 46 -1 94q60 -48 1 -94','#bd1722')
    Array.from('月化粧').forEach((k,l)=>text(k,u+69,181+28*l,31,51,ink,800,'serif'))
   }else if(j===1){
    for(let l=0;l<13;l++)box(u+4+l*12,157,3,105,'#c1834e')
    Array.from('千鳥屋宗家').forEach((k,l)=>text(k,u+79,165+22*l,24,70,ink,800,'serif'))
   }else if(j===2||j===3){
    box(u+5,158,149,105,j===2?'#f4dbbc':'#f2ead8')
    text('宴',u+78,195,71,121,wine,850,'serif')
    text('UTAGE',u+79,229,13,87,wine)
   }else if(j===4){
    box(u+10,222,141,39,'#e4ca86')
    for(let k=0;k<4;k++)dot(u+43+k*19,204-k*11,18,'#da9242',9)
   }else{
    for(let k=0;k<19;k++)dot(u+14+k*41%132,165+k*67%91,9,'#ecba61')
    Array.from('金のいもくり').forEach((k,l)=>text(k,u+87,164+17*l,17,51,'#7b2916',650,'serif'))
   }
  }
 })
 zone(7,'#efe7db',()=>{
  for(let j=0;j<8;j++)for(let k=-1;k<24;k++){
   const x=k*79+(j%2)*39
   box(x,30*j,76,28,['#e3d9cf','#ede5dc','#e9ded2','#f0e6de'][(3*j+k+4)%4],3)
  }
 })
 zone(8,'#fff5e3',()=>{
  text('Furuta',148,72,73,270,'#a21d1b',900)
  for(let j=0;j<3;j++)for(let k=0;k<7;k++)dot(20+43*k,159+42*j,17,['#783519','#db7d17','#796017','#ad3943','#864432'][(k+3*j)%5])
 })
 zone(9,'rgba(0,0,0,0)',()=>{
  c.translate(203,0);c.rotate(Math.PI/2)
  text('ORA外食パビリオン',360,55,78,707,'#413336',850)
  text('「宴～UTAGE～」',352,151,78,621,'#413336',850)
 })
 return a
}
// アトラス各区画に余白を設け、同一印刷の細い金物の裏には文字を通さない。
function casePanels(S){
 const pos=[],uv=[],indices=[]
 function draw(i,x,y,z,w,h,a=0,u=0,v=0,s=1,t=1,triangle=false){
  const [l,top,W,H]=areas[i],base=pos.length/3
  const U=Math.cos(a),V=Math.sin(a)
  for(const [p,r]of (triangle?[[0,1],[1,1],[.5,0]]:[[0,1],[1,1],[1,0],[0,0]])){
   pos.push(x+(p-.5)*w*U,y+(.5-r)*h,z-(p-.5)*w*V)
   if(i===9)uv.push((l+(1-r)*W)/2048,1-(top+p*H)/2048)
   else uv.push((l+(u+p*s)*W)/2048,1-(top+(v+r*t)*H)/2048)
  }
  indices.push(base,base+1,base+2)
  if(!triangle)indices.push(base,base+2,base+3)
 }
 function done(){
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(indices);geom.computeVertexNormals();geom.computeBoundingSphere()
  const tex=new T.Texture(),mobile=innerWidth<800||navigator.maxTouchPoints>1
  tex.anisotropy=mobile?4:8
  const m=follow(S.light.material(10,tex,[1,1,1]),tex)
  m.side=T.FrontSide
  m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
    float litBox=1.-smoothstep(2.15,2.6,abs(dot(P.xz-vec2(-200.99362,-283.66358),vec2(.83107751,-.55615661))-17.805));
    result=mix(result,result*.36+base*vec3(.80,.713,.602),litBox);
    if(any(isnan(result))`)
  const mesh=new T.Mesh(geom,m)
  mesh.name='宴の出口・案内図と見本・軒の文字'
  let detail=0
  const center=S.world(17.8,1.73,3.06)
  mesh.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
   if(material!==m)return
   const e=camera.matrixWorld.elements,d=(e[12]-center[0])**2+(e[13]-center[1])**2+(e[14]-center[2])**2
   const level=d<(detail===2?25**2:18**2)?2:1
   if(level===detail)return
   if(detail)tex.dispose()
   tex.image=makeCase(level===1?.25:mobile?.75:1)
   detail=level;fixedPrint(tex);tex.needsUpdate=true
  }
  S.g.add(mesh)
 }
 return {draw,done}
}
export function feastCase(S,block){
 const {draw,done}=casePanels(S)
 const w=2.006,h=2.097,rise=.34,x0=17.545,z0=2.151,a=-1.295
 const C=Math.cos(a),D=Math.sin(a),floor=.478,wood=0xb77a41,inside=0xf1e3cf,black=0x2c2222
 const paint=meshBatch(S,brushed(S,[1,1,1],
  'base*=.934+.124*sampleGrit.r;gloss=.058;',
  'result=result*.396+base*vec3(.81,.758,.649);',10,true))
 const glass=panes(S,[.173,.178,.192],.061)
 const map=(u,z)=>[x0+C*u+D*z,z0-D*u+C*z]
 function put(u,y,b,W,H,B,k,l=0,fn=paint){
  const [x,z]=map(u,b)
  fn(x,floor+y,z,W,H,B,k,a,0,l)
 }
 function face(i,u,y,b,W,H,U=0,V=0,F=1,G=1,tri=false){
  const [x,z]=map(u,b)
  draw(i,x,y+floor,z,W,H,a,U,V,F,G,tri)
 }
 const rail=map
 for(const z of [-.445,-.045]){
  const [x,y]=rail(.066,z),[u,v]=rail(w-.066,z)
  block(x,y,u,v,.17)
 }
 for(const s of [-1,1]){
  const x=w/2+(w/2-.054)*s
  put(x,h*.5,-.249,.108,h,.494,wood)
  put(x-.055*s,h*.5,-.249,.016,h-.05,.458,inside)
  put(w/2+s*w*.25,h+rise*.5-.039,-.249,Math.hypot(w*.5,rise)+.039,.115,.495,wood,-s*Math.atan2(rise,w*.5))
  put(w/2+s*.121,h+rise+.035,-.136,.211,.082,.135,black)
  put(w/2+s*.121,h+rise+.047,-.061,.187,.037,.011,0x403931)
 }
 put(w/2,h*.49,-.474,w-.186,h-.04,.047,inside)
 put(w/2,h-.12,-.253,w-.19,.043,.46,inside)
 put(w/2,.36,-.241,w-.20,.627,.458,0xe7dace)
 put(w/2,.03,-.27,w-.25,.06,.382,black)
 put(w/2,.706,-.24,w-.21,.051,.461,inside)
 face(7,w*.5,.367,-.006,w-.206,.619)
 face(1,w*.5,h+.065,-.014,w-.184,.337,0,0,1,1,true)
 // 原寸写真の白い中桟と左右の内寸。地図だけを見本より手前の面に印刷。
 put(.823,1.331,-.212,.061,1.219,.401,inside)
 put(.465,1.332,-.113,.631,1.203,.058,inside)
 face(0,.465,1.329,-.073,.605,1.183)
 put(1.366,1.336,-.043,1.023,1.218,.008,0xf1f5f4,0,glass)
 for(const u of [1.113,1.608])put(u,1.949,-.201,.123,.014,.091,0xffefd2,0,S.lens)
 for(let k=0;k<2;k++)put(1.367,1.797-.359*k,-.196,1.02,.006,.057,0xdab363,0,S.lens)
 function tag(n,u,y){
  put(u,y,-.104,.185,.081,.012,0xfff3e6)
  face(4,u,y,-.096,.181,.079,(n-1)%3/3,Math.floor((n-1)/3)/3,1/3,1/3)
 }
 for(let j=0;j<2;j++){
  const y=1.588-j*.36
  put(1.366,y,-.274,1.02,.022,.333,inside)
  for(let k=0;k<4;k++)tag((j?6:1)+k,.988+k*.244,y-.039)
 }
 tag(5,.932,.787)
 const print=(index,u,y,z,W,H)=>{
  put(u,y,z-.005,W,H,.007,0xf7eee0)
  face(5,u,y,z,W,H,index/6,0,1/6,1)
 }
 // 三段の食見本。上段と中段は看板の重なりをずらす。
 for(const [i,u,y,z,W,H]of [[0,.972,1.705,-.358,.207,.182],[1,1.456,1.684,-.232,.172,.151],[2,1.737,1.802,-.391,.208,.249],[3,.981,1.356,-.353,.166,.208],[4,1.485,1.396,-.393,.234,.266],[5,1.704,1.389,-.37,.188,.251]])print(i,u,y,z,W,H)
 for(let j=0;j<5;j++)put(1.062,1.323+j*.023,-.171,.069-j*.009,.027,.066-j*.009,0xfff9e6)
 put(1.063,1.283,-.176,.045,.083,.041,0xc3884e)
 for(let i=0;i<3;i++){
  put(1.249,1.628+i*.014,-.205,.153-i*.018,.031,.109,i===1?0x713620:0xc9913a)
  put(1.232,1.272+i*.012,-.2,.166,.021,.133,i===2?0xc3744a:0x442625)
  put(1.493+(i-1)*.04,1.255,-.2,.036,.058,.082,0xede1c6)
  put(1.496+(i-1)*.04,1.264,-.162,.011,.017,.012,0xd48659)
  put(1.738+(i-1)*.043,1.284,-.194,.038,.071,.116,0xeec893)
  put(1.738+(i-1)*.043,1.285,-.13,.032,.032,.02,0x814223)
 }
 put(1.021,1.028,-.361,.175,.207,.068,0xeee1cb)
 face(8,1.021,1.029,-.319,.163,.191)
 for(const [j,[u,h,k]]of [[1.18,.286,0xb38b40],[1.291,.235,0xb77e3d],[1.391,.336,0xa21328],[1.53,.286,0xf5dfcf],[1.672,.265,0xad2e24],[1.814,.146,0xd4a74d]].entries()){
  const W=[.13,.074,.113,.146,.096,.151][j],Z=j===1?-.209:-.307
  put(u,.733+h*.5,Z,W,h,.101,k)
  face(6,u,.733+h*.5,Z+.053,W-.004,h-.004,j/6+.005,157/267,150/965,104/267)
 }
 for(let j=0;j<3;j++){
  const u=1.164+.277*j
  put(u,.781,-.133,.236,.089,.012,inside)
  face(6,u,.781,-.12,.23,.089,j/3,.003,.33,.52)
 }
 paint.add();glass.add()
 // 出口のアルミスタンドは入口右からの斜め写真に合わせる。
 const X=13.975,z=1.025
 S.metal(X,1.48,z,.501,.739,.055,0xaaa6a3)
 for(const s of [-1,1])S.metal(X+s*.211,.827,z,.024,.697,.022,0x989692)
 S.metal(X,.492,z,.495,.021,.302,0x898682)
 draw(3,X,1.48,z+.031,.471,.699)
 block(X-.218,z,X+.218,z,.183)
 draw(2,10.270,2.54,.819,3.179,.687)
 draw(9,1.263,2.949,.024,1.89,.456)
 done()
}
