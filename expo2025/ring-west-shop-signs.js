import {record,follow,outline} from './ext-l-ink.js'
// リング西、階段下の入口とアニメイトの間。2025年8月2日の正面、5月掲載の記事の接写、公式RL-out29を参照。
// 印刷は区画ごとに作図。顔のある写真の小区画は色、衣装の位置と人数の外形だけを扱う。
import * as T from './lib/three.module.min.js'

function print(scale){
 const cv=document.createElement('canvas')
 cv.width=2048*scale;cv.height=1280*scale
 const c=record(cv,cv.getContext('2d',{alpha:false}))
 c.scale(scale,scale);c.lineJoin='round';c.lineCap='round'
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function shape(color,d){c.fillStyle=color;c.fill(new Path2D(d),'evenodd')}
 function line(color,w,d){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
 function oval(x,y,w,h,color,rot=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,rot,0,2*Math.PI);c.fill()}
 function tile(x,y,w,h,draw){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw();c.restore()
 }
 function grad(w,h,...colors){
   const g=c.createLinearGradient(0,0,w,h)
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
   return g
 }
 function capsule(x,y,w,h,color,l){
   c.strokeStyle=color;c.lineWidth=l
   c.beginPath();c.roundRect(x,y,w,h,h/2);c.stroke()
 }
 box(0,0,2048,1280,'#23222b')
 // 5月掲載・9月更新の現地写真と8月の窓。文字管の中心線と、その周りの光は分ける。
 tile(1544,586,496,244,()=>{
   box(0,0,496,244,grad(-12,244,'#242436','#190f1c','#201e28'))
   box(8,233,480,4,'#42343d')
   for(const x of [38,423]){
     box(x,0,3,42,'#585363');oval(x+1,40,4,4,'#b2a5a6')
   }
   // 管の芯は輪郭の字で塗る。周りのにじむ光だけを画像に残す。
   function stroke(w,d){if(w>4||!d.match(/M[^M]*/g).every(q=>outline(c,q,c.strokeStyle,{wide:w})))line(c.strokeStyle,w,d)}
   const k={'K':'M1,0V36M29,0L2,17 31,36','-':'M2,19H17','P':'M2,36V1H18C35,1 35,19 18,19H2',
     O:'M18,0A18,18 0 1,1 17.99,0Z',S:'M29,5C18,-6 1,1 2,9C3,20 31,15 31,26C31,37 13,40 1,31',
     H:'M1,0V36M31,0V36M1,18H31',T:'M1,1H31M16,1V36',A:'M1,36L17,1 33,36M7,24H27',
     R:'M2,36V1H17C36,1 36,19 17,19H2M15,19L31,36',W:'M1,0L8,35 20,1 31,35 39,0',
     L:'M1,0V35H28',D:'M1,1V35H14C39,35 39,1 14,1Z'}
   function word(s,x,y){
     c.save();c.translate(x,y)
     for(const ch of s){
       if(k[ch])stroke(c.lineWidth,k[ch])
       c.translate(({' ':18,'-':25,W:46,O:43,L:33})[ch]||38,0)
     }
     c.restore()
   }
   function tube(col,inside,draw){
     c.save()
     for(const [w,blur,strength]of [[8,13,.34],[4,6,.94],[1.75,1,1]]){
       c.shadowColor=col;c.shadowBlur=blur*scale
       c.globalAlpha=strength;c.lineWidth=w;c.strokeStyle=w>2?col:inside
       draw()
     }
     c.restore()
   }
   tube('#fc39df','#ffbee4',()=>{
     word('K-POP SHOP',78,21)
     word('STAR WORLD',111,86)
     // 韓流
     stroke(c.lineWidth,'M8,90H27M18,85V96M10,96H26V111H10ZM11,103H25M8,117H27M18,111V125M29,92H49M34,85L29,103M48,85V125M31,98H41V108H31ZM29,113H48M36,113V120M28,120H48M57,86L64,91M56,98L63,102M64,110L56,123M68,91H98M81,85L84,90M79,92L72,102L94,100L90,95M75,107Q76,121 68,125M83,107V123M91,106V121Q91,126 99,122')
   })
   function cursive(x,col,glyphs){
     tube(col,'#fff6ff',()=>{
       capsule(x,142,215,75,c.strokeStyle,c.lineWidth)
       c.save();c.translate(x+22,151);c.transform(1,0,-.26,1,0,0)
       stroke(c.lineWidth,'M7,27C-4,19 19,2 31,8L15,49M22,33C36,23 52,-2 55,8C57,16 37,28 23,30C42,53 43,43 51,40M49,29H61')
       stroke(c.lineWidth,glyphs);c.restore()
     })
   }
   cursive(17,'#ff689f','M58,20C60,5 96,1 97,13Q97,22 78,26C106,24 88,48 65,43L78,9M92,41Q101,43 109,33C115,20 92,30 98,42Q101,47 116,37M134,29C130,20 111,35 116,42Q119,46 134,30L129,42Q130,47 142,30Q135,52 153,30L150,42Q153,47 173,14M158,25H178M171,18Q151,60 178,29Q169,51 190,27C187,42 177,64 170,54Q166,49 190,42')
   cursive(251,'#00cdf2','M61,25C57,15 79,4 96,7Q126,14 85,32L77,40M92,10L71,47Q77,52 105,33C112,21 132,27 115,41Q94,54 105,33Q113,41 133,26M127,25C130,7 178,1 177,16C176,34 148,33 142,32M163,9L138,47Q142,53 179,37')
 })
 // 入口横の青い店名板。アニメイトタイムズの正面寄りの写真で割り付けた白抜き。
 tile(1544,10,496,498,()=>{
   box(0,0,496,498,'#d6dae1');box(9,9,478,480,grad(462,502,'#1244b5','#0d57cb','#144da9'))
   shape('#f9fcff','M248,49Q295,66 307,113Q320,102 324,85Q346,121 333,166L354,161Q347,184 331,199L343,220Q316,206 302,204Q323,222 319,253Q303,226 287,222Q280,253 263,265L265,232L237,252L244,216L184,225L167,216L176,200Q158,196 144,164L165,169Q153,130 175,88Q180,105 195,115Q209,69 248,49Z')
   shape('#1052ba','M183,177Q212,148 248,139Q289,152 315,177L308,190Q269,174 248,172Q217,175 192,191ZM176,211Q216,183 248,180Q286,184 322,208L320,215Q280,206 248,205L180,220Z')
   oval(217,237,12,15,'#f9fcff',.52)
   const a='M3,20Q3,0 31,0Q56,0 56,22V72H36L35,66Q26,75 14,72Q-2,69 0,49Q2,32 35,31V23Q35,9 25,14L22,20ZM35,44Q15,42 21,57Q26,65 35,54Z'
   const n='M1,1H21V8C33,-6 57,-4 57,18V72H36V25Q36,7 22,20V72H1Z'
   const letters=[a,n,'M0,1H21V72H0ZM0,-28H21V-7H0Z','M0,1H20V9Q39,-9 52,9Q80,-12 84,20V72H64V26Q65,7 53,20V72H32V25Q32,7 21,20V72H0Z',a,'M9,-14H30V1H43V16H30V49Q28,60 43,56V72Q9,77 9,57V16H0V1H9Z','M58,42H21Q22,66 37,54L38,51H57Q55,71 31,73Q0,74 0,39Q0,0 31,0Q59,-1 58,42ZM21,29H38Q39,14 30,14Q21,14 21,29Z']
   c.save();c.translate(31,335);c.scale(1.048,1.17)
   letters.forEach((d,i)=>{if(!outline(c,d,'#fff',{even:true}))shape('#fff',d);c.translate([62,64,28,91,61,48,0][i],0)})
   c.restore()
 })
 // 縦長の集合写真は反射の少ない8月2日で割付を確認。各区画は一枚ごとに異なる色の濃淡。
 function group(x,y,w,h,back,colors,heads){
   tile(x,y,w,h,()=>{
     c.scale(w/130,h/100)
     box(0,0,130,100,grad(48,118,...back))
     for(let i=0;i<7;i++){
       const pos=(i*37+x+y)%125
       line('#ffffff22',1+i%3,'M'+pos+',0l-22,80')
     }
     for(const [i,[a,b,r]]of heads.entries()){
       const col=colors[i%colors.length]
       c.save();c.translate(a,b);c.scale(r,r);c.rotate(.069*(i%5-2))
       const hair=['#241f29','#574046','#181823','#29232b','#3f343d'][i%5]
       oval(0,2,6,8,hair)
       shape(col,'M-5,8L-15,13L-20,34L-15,36L-11,23L-8,52L-11,92L-2,92L0,58L5,92L13,93L9,52L12,17L18,38L22,34L15,12L4,8Z')
       oval(0,2,4.7,6.4,i%4===1?'#a98e86':'#d6bbab')
       shape(hair,'M-5,6Q-10,-10 1,-7Q10,-6 6,5L2,-2L0,1L-4,-1Z')
       line('#ffffff33',1.32,'M-6,12L0,22L6,11M-10,16L-12,30')
       c.restore()
     }
   })
 }
 tile(1100,12,410,1100,()=>{
   const lt='#cfdae2',night='#191925',gr='#60546b',wine='#642336',ash='#9d9a9a',blue='#286083'
   const six=[[16,23,1.05],[45,17,1.1],[72,20,1],[110,21,1],[39,54,1.25],[88,55,1.17]]
   const four=[[16,21,1.24],[47,27,1.3],[77,23,1.38],[110,19,1.25]]
   const five=[[18,21,1],[60,17,1.2],[101,19,1],[39,49,1.3],[85,53,1.18]]
   const row=[[11,23,.9],[32,21,.78],[58,29,.9],[77,18,.87],[95,25,.88],[117,20,.92]]
   group(2,0,199,183,[ash,gr,night],[lt,ash,night],row)
   group(203,0,206,183,[lt,ash,gr],[night,gr,night],six)
   group(2,185,199,186,[night,gr,'#3d4c6b'],[night,blue,night],five)
   group(203,185,206,186,[night,'#42384b',night],[gr,night,'#7b8794'],four)
   group(2,374,199,178,[lt,'#9a8190',lt],[lt,'#6b434e',ash],six)
   group(203,374,206,178,['#dad2d4',ash,gr],[night,'#e2ccd1','#524673'],five)
   group(2,555,199,186,[blue,'#5b8bb2',lt],[lt,'#84bbc7',ash],four)
   group(203,555,206,186,[night,blue,night],[gr,'#507c8e',lt],[[22,48,1.8],[99,15,1.8],[65,28,2.7]])
   group(2,743,199,170,[night,wine,'#242438'],['#b14d63','#76424b',night],six)
   group(203,743,206,170,['#423859',night,gr],['#b04459','#60677e','#777171'],five)
   group(2,916,199,181,[lt,ash,'#bbc5c8'],[lt,night,'#dddfe6'],row)
   group(203,916,206,181,['#28313b','#384240',ash],[lt,ash,'#cccfd1'],[[22,63,1],[53,55,.97],[79,67,1],[109,58,1]])
   box(0,0,410,1100,grad(4,700,'#ffffff30','#ffffff01','#1a284121'))
 })
 // 赤と緑のポスター。紙面の大きな色面と輪郭のみ。人物そのものや顔、未確認の背番号の描き足しはしない。
 tile(556,482,518,596,()=>{
   box(0,0,518,596,grad(-5,564,'#adb5c4','#d6bac5','#677791'))
   for(let j=0;j<9;j++){
     const x=j*63+7,y=[206,189,201,228,227,231,192,161,197][j]
     oval(x,y,26,34,'#29343a')
     oval(x,y+100,57,74,['#174440','#235458','#294e4e'][j%3])
     box(x-45,y+94,90,331,'#1b3e3d')
     line('#92a7a1',3,'M'+(x-21)+','+(y+35)+'l-16,17 -8,63')
   }
   shape(grad(367,561,'#88263e','#a33349','#532234'),'M128,245Q119,160 144,99Q159,51 237,46Q320,40 333,123L301,250L354,275L448,486L434,540L110,591L0,532L0,359L69,280Z')
   shape('#313039','M186,149Q204,69 278,71Q360,91 319,198Q293,275 229,250Q183,233 186,149Z')
   shape('#672436','M136,151L211,69L181,192L211,255L168,216Z')
   shape('#351e2c','M97,288L119,270L232,518L208,539ZM294,260L318,263L319,511L301,511Z')
   shape('#282736','M106,428L372,444L447,483L324,488L153,473Z')
   box(0,0,518,596,grad(96,590,'#cbe3fe2a','#1612281c','#13162049'))
 })
 // 左の赤い見出し、四つの列と小札。読めない印刷は置かない。
 tile(12,10,363,572,()=>{
   box(0,0,363,572,'#eeedeb')
   box(0,0,363,120,grad(68,124,'#b65754','#9e2d32','#781920'))
   box(0,506,363,66,'#192846')
   for(let i=0;i<4;i++)box(0,121+i*76,363,5,'#836966')
   for(let i=0;i<8;i++){
     const x=26+44*i
     box(x-18,354,37,47,['#9d838d','#c9bba4','#755355'][i%3])
     oval(x,371,11,14,'#382a36')
     oval(x,375,8,9,'#d8b3a4')
     oval(x,396,16,6,i%3?'#262531':'#70484e')
   }
 })
 tile(12,604,512,266,()=>{
   // 五枚の小札。上に三枚、下は右寄せに二枚。
   for(const [x,y,t,wide]of [[0,0,'HAT',58],[171,0,'PARASOL',104],[342,0,'UMBRELLA',122],[171,135,'ACCESSORIES',124],[342,135,'BAG',82]]){
     box(x+3,y+2,164,129,'#e5e4dd')
     c.save();c.font='900 40px Impact,"Arial Narrow","Arial Black",Arial,sans-serif';c.fillStyle='#473337';c.textAlign='center'
     const m=c.measureText(t);c.translate(x+85,y+72);c.scale(wide/m.width,.86);c.fillText(t,0,0);c.restore()
   }
 })
 return cv
}

// 不透明なガラス面の手前、既存の方立より奥。窓内に見える位置を優先する。
export function westShopWindow(meshes,light,frame,venue){
 const xyz=[],uv=[]
 function sheet(l,r,lo,hi,d,x,y,w,h){
   for(const i of [0,1,2,2,3,0]){
     const s=+(i===1||i===2),t=+(i>1),u=s?r:l
     xyz.push(-u,t?hi:lo,10.846-.00633*u-d)
     uv.push((x+2+s*(w-4))/2048,1-(y+2+(1-t)*(h-4))/1280)
   }
 }
 sheet(69.322,69.90,1.141,2.076,.046,12,10,363,572)
 sheet(69.136,70.005,.66,1.112,.05,12,604,512,266)
 sheet(70.12,71.068,.283,1.537,.038,556,482,518,596)
 sheet(70.139,70.925,1.664,2.092,.029,1544,586,496,244)
 sheet(71.219,72.015,.235,2.326,.036,1100,12,410,1100)
 sheet(72.255,72.896,1.331,2.065,.049,1544,10,496,498)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(xyz.length/3).fill(venue),1))
 g.computeVertexNormals();g.computeBoundingSphere()
 const tex=new T.Texture(),mat=follow(light.material(10,tex,[1,1,1]),tex)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   if(U.x>.746){
     if(U.y<.586){
       result=base*vec3(1.16,1.13,1.18)+.09*result;
     }else{
       result=.13*result+base*vec3(.879,.924,1.05);
     }
   }else{
     result=.56*result+base*vec3(.39,.393,.41)*(.91+.09*power);
   }
   if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name='リング西店舗・韓流とアニメイトの窓'
 m.position.copy(frame.position);m.rotation.copy(frame.rotation)
 const center=g.boundingSphere.center.clone().applyQuaternion(m.quaternion).add(m.position)
 const compact=innerWidth<800||navigator.maxTouchPoints>1
 let level=0
 m.onBeforeRender=(_r,_s,camera,_g,active)=>{
   if(active!==mat)return
   const p=camera.matrixWorld.elements
   const d2=(p[12]-center.x)**2+(p[13]-center.y)**2+(p[14]-center.z)**2
   const next=d2<(level===2?18*18:13*13)?2:1
   if(level===next)return
   if(level)tex.dispose()
   tex.image=print(next===1?.25:compact?.75:1)
   tex.anisotropy=compact?4:8
   tex.needsUpdate=true;level=next
 }
 meshes.push(m)
}
