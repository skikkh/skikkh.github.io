import {sakurajimaD1} from './sakurajima-sign.js'
import {inspectionNotices} from './gate-notices.js'
import {terminalBays} from './bus-terminal.js'
import {firstPrint} from './panel-print.js'
// gates.js と同じ座標系。+z は広場側、+x は門に向かって右。
// 可動柵は協会団体向け資料75・77頁を基準にした一状態。原図の読めない区間を補わない。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {flagPlazas} from './approach-flags.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'

const V=(x,y,z)=>new T.Vector3(x,y,z),half=Math.PI/2
const silver=0xbcc1c3,grey=0x94989a,iron=0x323437,white=0xe8e8e5
const gateData=[[556.63,-147.41,.77591,.63085],[-589.42,-286.10,.83236,.55424]]

// 細い格子は近景だけに分け、外枠と脚は遠景でも残す。
function queues(S,east){
 const {box,pipe,detail,occlude,stop}=S
 const rows=[]
 // 図を長辺3700pxで描画し左上(105,425)から切出し。軒先と両端を基準にする。
 const horizontal=(x1,x2,z)=>rows.push([x1,z,x2,z])
 const vertical=(x,z1,z2)=>rows.push([x,z1,x,z2])
 if(east){
   for(const x of [604,688,857,1110,1195])vertical(x,1076,1271)
   for(const x of [764,777,1020,1033,1279])vertical(x,664,1271)
   vertical(550,596,1259)
   horizontal(550,1560,596)
   for(const [z,a,b] of [[664,622,764],[734,550,695],[804,622,764],[942,622,764],
     [942,849,1020],[664,1098,1279],[734,1033,1196],[804,1098,1279],[942,1098,1279]])horizontal(a,b,z)
   // 駅に面した列、旗列との間の通路、右奥の折返し
   horizontal(544,1279,526)
   horizontal(751,1632,305)
   vertical(751,305,444);horizontal(751,1065,444)
   horizontal(796,1139,375);vertical(1139,375,526)
   vertical(751,457,526);horizontal(751,1065,457)
   for(const [x,a,b] of [[1208,305,456],[1279,375,526],[1349,305,526],[1419,375,596],
     [1490,305,526],[1560,375,596],[1632,305,982],[1369,596,915],[1457,664,982],[1543,596,915]])vertical(x,a,b)
   horizontal(1369,1632,982)
 }else{
   for(const x of [208,268,401,472,542,612,675,819,881])vertical(x,1146,1296)
   for(const x of [329,341,734,747])vertical(x,955,1296)
   horizontal(218,1273,856)
   horizontal(211,329,907);vertical(329,907,955)
   for(const [a,b,z] of [[210,328,1098],[385,734,955],[385,679,1002],[386,734,1099],[795,926,955],
     [747,876,1002],[795,926,1048],[747,876,1099]])horizontal(a,b,z)
   for(const [x,a,b] of [[926,906,1300],[999,856,1196],[1010,856,1196],[1070,918,1255],
     [1130,856,1196],[1142,856,1196],[1202,918,1255],[1214,918,1255],[1273,856,1196],[1344,856,1255]])vertical(x,a,b)
   horizontal(926,1202,1255);horizontal(1214,1344,1255)
 }
 const [px,py,k]=east?[929,1375,7.07]:[539,1400,6.01]
 for(const [ax,az,bx,bz] of rows){
   const a=(px-ax)/k,b=(py-az)/k,c=(px-bx)/k,d=(py-bz)/k
   const across=az===bz
   const length=Math.hypot(a-c,b-d)-.48,n=Math.max(1,Math.round(length/2)),step=length/n
   const mx=(a+c)*.5,mz=(b+d)*.5
   const w=across?length:.04,h=across?.04:length
   stop(mx,mz,w,h)
   occlude(mx,mz,w,h,.23,0,.005,.32)
   for(let j=0;j<n;j++){
     const t=(j+.5)*step-length/2,x=mx+(across?t:0),z=mz+(across?0:t)
     const pos=(s,y)=>V(x+(across?s:0),y,z+(across?0:s))
     const end=step/2-.026,r=.066
     for(const side of [-1,1]){
       const p=pos(side*end,0)
       pipe(p.x,.53,p.z,.033,1.014,.033,silver)
       box(p.x,.012,p.z,across?.039:.493,.024,across?.493:.039,grey)
       // 弧の中心から90度曲げたコーナー
       let last=pos(side*end,1.037)
       for(let i=1;i<=3;i++){
         const u=half*i/3,next=pos(side*(end-r+r*Math.cos(u)),1.037+r*Math.sin(u))
         pipe.bar(last,next,.033,silver);last=next
       }
     }
     pipe.bar(pos(-end+r,1.103),pos(end-r,1.103),.033,silver)
     pipe.bar(pos(-end,.136),pos(end,.136),.028,silver)
     const bars=Math.round(step/.145)
     for(let i=1;i<bars;i++){
       const p=pos(end*(2*i/bars-1),.618)
       detail(p.x,p.y,p.z,.016,.94,.016,silver)
     }
   }
 }
}

// 印刷面のみを文字と線で作図する。原写真と映像は読み込まない。
function printFace(S,name,x,y,z,w,h,turn,draw){
 function makePrint(){
   const paper=document.createElement('canvas')
   paper.width=768;paper.height=Math.round(768*h/w)
   const ctx=paper.getContext('2d')
   ctx.scale(paper.width/768,paper.height/(768*h/w))
   const text=(str,u,v,size,limit,align='center')=>{
     ctx.font='bold '+size+'px "Hiragino Sans",sans-serif'
     ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,u,v,limit)
   }
   draw(ctx,text)
   return paper
 }
 const tex=new T.CanvasTexture(null)
 tex.anisotropy=4
 const mat=S.light.material(10,tex,[1,1,1])
 firstPrint(mat,tex,makePrint)
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 panel.name=name
 panel.position.set(x,y,z);panel.rotation.y=turn
 S.near.add(panel)
}

function destinations(S,x,z){
 const {box,stop}=S
 const color=0x59585f
 box(x,.035,z,.745,.07,.498,iron)
 box(x,.135,z,.537,.13,.156,grey)
 box(x,1.072,z,.64,1.78,.092,color)
 stop(x,z,.745,.5)
 printFace(S,'夢洲駅・駐車場・駐輪場の案内',x,1.448,z-.048,.629,.925,Math.PI,(c,t)=>{
   c.fillStyle='#59585f';c.fillRect(0,0,768,1200)
   for(const [i,jp,en] of [[0,'夢洲駅','Yumeshima Station'],[1,'夢洲障がい者用駐車場','Yumeshima Accessible Parking'],[2,'夢洲自転車駐車場','Yumeshima Bicycle Parking']]){
     const v=207+i*229
     c.fillStyle='#eeeff3'
     c.fillRect(40,v+115,688,2)
     t(jp,463,v-30,55,421,'right');t(en,463,v+32,36,421,'right')
     c.save();c.translate(674,v);if(!i)c.rotate(-half)
     c.beginPath();c.moveTo(-11,50);c.lineTo(11,50);c.lineTo(11,-20);c.lineTo(46,9);c.lineTo(46,-15);c.lineTo(0,-57);c.lineTo(-46,-15);c.lineTo(-46,9);c.lineTo(-11,-20);c.fill()
     c.restore()
     c.fillRect(487,v-55,112,110);c.fillStyle='#59585f';c.strokeStyle='#59585f';c.lineWidth=4
     if(!i){
       c.beginPath();c.roundRect(508,v-45,70,72,11);c.fill()
       c.fillRect(522,v+19,5,19);c.fillRect(559,v+19,5,19)
       c.fillStyle='#eeeff3';c.fillRect(514,v-28,58,24)
       for(const u of [523,564]){c.beginPath();c.arc(u,v+13,6,0,Math.PI*2);c.fill()}
     }else{
       t('P',507,v-29,42,36)
       if(i===1){
         c.beginPath();c.arc(548,v+17,26,.34,4.63);c.stroke()
         c.beginPath();c.arc(541,v-26,7,0,Math.PI*2);c.fill()
         c.beginPath();c.moveTo(542,v-17);c.lineTo(547,v+12);c.lineTo(572,v+12);c.lineTo(584,v+36);c.stroke()
       }else{
         for(const u of [519,573]){c.beginPath();c.arc(u,v+20,17,0,Math.PI*2);c.stroke()}
         c.beginPath();c.moveTo(519,v+20);c.lineTo(535,v-14);c.lineTo(527,v-14);c.moveTo(526,v+4);c.lineTo(557,v+4);c.lineTo(573,v+20);c.lineTo(546,v+20);c.lineTo(561,v-9);c.stroke()
       }
     }
   }
 })
}

function cone(S,x,z){
 S.box(x,.024,z,.36,.048,.36,0xb73822)
 S.cone(x,.36,z,.275,.63,.275,0xe94a2b)
 S.bands[0](x,.298,z,1,1,1,white)
 S.bands[1](x,.489,z,1,1,1,white)
 S.stop(x,z,.36,.36)
}
function arrow(S,x,z){
 const red=0xb8322f
 for(const side of [-1,1]){
   S.box(x,.22,z+side*.087,.847,.452,.026,red,0,-side*.36)
   const plate=new T.Shape([[-.326,0],[-.14,.151],[-.14,.05],[.32,.05],[.32,-.05],[-.14,-.05],[-.14,-.151]].map(([u,v])=>new T.Vector2(u,v)))
   const glyph=new T.Mesh(new T.ShapeGeometry(plate),S.paint)
   glyph.name='自立矢印板'
   glyph.position.set(x,.224,z+side*.106);glyph.rotation.x=-side*.36;glyph.scale.x=side
   S.group.add(glyph)
 }
 S.box(x,.01,z,.87,.02,.382,iron)
 S.stop(x,z,.87,.382)
}

// 金網を棒材で組む。門扉は左右の壁際に開いた状態。外側の止め柵とは別。
function wire(S,x0,x1,z0,z1,height,frame,green=false){
 const {box,pipe,mesh,stop}=S
 const along=x0!==x1,length=Math.hypot(x1-x0,z1-z0)
 const pos=(t,y)=>V(x0+t*(x1-x0)/length,y,z0+t*(z1-z0)/length)
 const n=Math.max(1,Math.round(length/2))
 for(let i=0;i<=n;i++){
   const p=pos(length*i/n,height*.5)
   pipe(p.x,p.y,p.z,.052,height,.052,frame)
 }
 for(const y of [.12,height-.12,...(green?[]:[height*.51])])box.bar(pos(0,y),pos(length,y),.037,frame)
 const k=Math.ceil(length/(green?.083:.064))
 if(green){
   for(let j=0;j<k+23;j++)for(const a of [1,-1]){
     const s=j*length/k-(height-.24)
     const lo=Math.max(0,s),hi=Math.min(length,s+height-.24)
     if(hi>lo)mesh.bar(pos(lo,height*.5+a*(lo-s-(height-.24)*.5)),pos(hi,height*.5+a*(hi-s-(height-.24)*.5)),.004,frame)
   }
 }else{
   for(let i=1;i<k;i++)mesh.bar(pos(i*length/k,.12),pos(i*length/k,height-.12),.005,frame)
   for(let y=.22;y<height-.15;y+=.105)mesh.bar(pos(0,y),pos(length,y),.005,frame)
 }
 stop((x0+x1)/2,(z0+z1)/2,along?length:.06,along?.06:length)
}

function concrete(S,points,z0,z1,name){
 const section=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(section,{depth:z1-z0,bevelEnabled:false})
 const m=new T.Mesh(g,S.stone)
 m.name=name;m.position.z=z0
 S.group.add(m)
 return m
}
function culvert(S,openWest){
 const {box,pipe,mesh,stop,occlude,led}=S
 const x=-66,z0=167.25,z1=174.7,mid=(z0+z1)*.5,len=z1-z0
 const concreteGrey=0xacaba5,edge=0x7d7d79
 // 2連の函体。内法の隅切りを端から端まで通す。底面には既存地表を使う。
 const outline=[[-4.65,0],[-4.65,3.22],[-4.52,3.35],[4.52,3.35],[4.65,3.22],[4.65,0]]
 for(const c of [2.2,-2.2])outline.push([c+2.02,0],[c+2.02,2.31],[c+1.68,2.65],[c-1.68,2.65],[c-2.02,2.31],[c-2.02,0])
 concrete(S,outline.map(([q,y])=>[q+x,y]),z0,z1,'東エントランス・二連カルバート')
 for(const [t,w] of [[-4.435,.43],[0,.36],[4.435,.43]]){
   stop(x+t,mid,w,len);occlude(x+t,mid,w,len,.53,0,.006,.87)
   for(const face of [z0-.003,z1+.003])for(let y=.37;y<2.3;y+=.77)
     pipe(x+t,y,face,.051,.008,.051,edge,0,half)
 }
 for(const c of [x-2.2,x+2.2]){
   for(const side of [-1,1]){
     const sx=c+side*1.94
     for(const end of [z0+.16,z1-2.12]){
       wire(S,sx,sx,end,end+1.96,2.14,iron)
       for(const zz of [end,end+1.96]){
         pipe.bar(V(sx,2.14,zz),V(sx-side*.217,2.49,zz),.038,iron)
         pipe(sx,.055,zz,.093,.046,.093,iron,half,0,half)
       }
       for(let i=1;i<=3;i++)mesh.bar(V(sx-side*.054*i,2.14+.087*i,end),V(sx-side*.054*i,2.14+.087*i,end+1.96),.005,iron)
     }
     for(let i=1;i<5;i++){
       const zz=z0+i*len/5
       box(c+side*2.019,1.155,zz,.004,2.31,.012,edge)
       box.bar(V(c+side*2.019,2.31,zz),V(c+side*1.68,2.649,zz),.008,edge,.012)
       if(side===1)box(c,2.649,zz,3.36,.004,.012,edge)
     }
   }
   // 内側の隅切り部にある防護枠付き灯具
   const lx=c+1.76
   box(lx,2.47,mid,.12,.281,.364,grey,0,0,Math.PI/4)
   led(lx-.057,2.413,mid,.065,.208,.309,white,0,0,Math.PI/4)
   for(let i=-3;i<=3;i++)mesh(lx-.085,2.385,mid+i*.045,.011,.23,.009,edge,0,0,Math.PI/4)
   pipe(c+1.999,2.21,mid,.026,len-.05,.026,grey,0,half)
 }
 // 前後で擁壁の高さが違うため、測量断面を直線でつないだ側壁と路面を別にする。
 for(const nodes of [
   [[-98,.26],[-91.5,.94],[-82.8,1.83],[-70.65,3.17]],
   [[-61.35,3.17],[-47.82,2.38],[-32.4,1.2],[-18.4,.5]]
 ]){
   const first=nodes[0][0],last=nodes.at(-1)[0]
   concrete(S,[[first,0],...nodes,[last,0]],z0,z1,'カルバート脇の取付道路')
   stop((first+last)/2,mid,last-first,len)
   for(let i=1;i<nodes.length;i++){
     const [a,h]=nodes[i-1],[b,k]=nodes[i]
     for(const z of [z0-.006,z1+.006]){
       const n=Math.round((b-a)/2)
       for(let j=0;j<n;j++){
         const t=(j+.5)/n,m=h+(k-h)*t
         box(a+(b-a)*t,m/2,z,.012,m,.014,edge)
       }
       for(let y=.39;y<Math.max(h,k);y+=.39){
         const f=Math.max(0,Math.min(1,(y-h)/(k-h)))
         const l=h>y?a:a+(b-a)*f,r=k>y?b:a+(b-a)*f
         if(r-l>.02)box((l+r)*.5,y,z,r-l,.012,.013,edge)
       }
     }
   }
 }
 const roadTop=[[-98,.26],[-91.5,.94],[-82.8,1.83],[-70.65,3.17],[-70.5,3.35],[-61.5,3.35],[-61.35,3.17],[-47.82,2.38],[-32.4,1.2],[-18.4,.5]]
 // 舗装は擁壁上面より12mm上で斜面に追従。防護柵の外側には出さない。
 for(let i=1;i<roadTop.length;i++){
   const [a,h]=roadTop[i-1],[b,k]=roadTop[i]
   box((a+b)*.5,(h+k)*.5+.012,mid,Math.hypot(b-a,k-h),.023,len-.56,0x55565a,0,0,Math.atan2(k-h,b-a))
 }
 for(const z of [z0+.19,z1-.19]){
   for(let i=1;i<roadTop.length;i++){
     const [a,h]=roadTop[i-1],[b,k]=roadTop[i]
     const n=Math.max(1,Math.round((b-a)/2.25))
     for(let j=0;j<n;j++)pipe(a+(b-a)*j/n,h+(k-h)*j/n+.424,z,.104,.855,.104,iron)
     for(const y of [.29,.54,.78])pipe.bar(V(a,h+y,z),V(b,k+y,z),.057,iron)
   }
   pipe(-18.4,.924,z,.104,.855,.104,iron)
 }
 for(const z of [z0-.14,z1+.14])for(const [a,b] of [[-98,-70.69],[-61.31,-18.4]]){
   wire(S,a,b,z,z,2.55,iron)
   for(let j=0;j<3;j++){
     const y=2.55+j*.116,q=z+(z<mid?-1:1)*j*.059
     mesh.bar(V(a,y,q),V(b,y,q),.008,iron)
   }
   const n=Math.round((b-a)/2)
   for(let i=0;i<=n;i++){
     const xx=a+(b-a)*i/n
     pipe.bar(V(xx,2.55,z),V(xx,2.8,z+(z<mid?-.13:.13)),.03,iron)
   }
 }
 // 外側の歩行者通路。北側の橋台と緑色の金網。奥行は道路のDEM境界まで。
 const north=[[-85.8,5.12],[-74.9,4.3],[-65.1,3.2],[-48.5,1.9],[-41.4,1.3],[-29.5,1.1],[-19.3,.9],[-13.9,.8]]
 concrete(S,[[-85.8,0],...north,[-13.9,0]],180.68,181.35,'待機通路に面した擁壁')
 stop(-49.85,181.015,71.9,.67)
 for(let j=1;j<north.length;j++){
   const [a,h]=north[j-1],[b,k]=north[j]
   box.bar(V(a,h-.29,180.66),V(b,k-.29,180.66),.042,concreteGrey,.051)
   for(let i=0;i<6;i++){
     const t=i/6,m=h+(k-h)*t
     mesh(a+(b-a)*t,m*.5,180.677,.014,m,.009,edge)
     for(let y=.44;y<m-.4;y+=.81)pipe(a+(b-a)*t+.24,y,180.674,.029,.014,.029,edge,0,half)
   }
 }
 // 夢洲南高架橋の取付部。道路端の折れ点と路面高はPLATEAUのDEM。局所地表を7.9mとした比高。
 const front=[[-110.4,6.56,173.8],[-102.4,6.1,176.8],[-96.9,5.7,178.1],[-85.8,5.12,179.7],...north.slice(1).map(([x,h])=>[x,h,180.68])]
 const rear=[[-110.4,7.2,196.4],[-102.6,6.6,197.2],[-91.5,5.6,197.6],[-77.3,4.5,196.9],[-71.7,4.1,196.7],[-57.4,2.8,196.8],[-39.6,1.8,196.7],[-32.9,1.4,196.6],[-16.8,.5,196.5],[-11,.2,196.4]]
 const sample=(list,x)=>{
   let i=1
   while(i<list.length-1&&list[i][0]<x)i++
   const [a,h,z]=list[i-1],[b,k,q]=list[i],t=(x-a)/(b-a)
   return V(x,h+(k-h)*t,z+(q-z)*t)
 }
 const road=[],curb=[]
 const points=Array.from(new Set([...front,...rear].map(p=>p[0]))).filter(x=>x<=-13.9).sort((a,b)=>a-b)
 const face=(dst,a,b,c,d)=>{for(const p of [a,b,c,c,d,a])dst.push(p.x,p.y,p.z)}
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],p=sample(front,a),q=sample(front,b),r=sample(rear,b),s=sample(rear,a)
   const low=t=>V(t.x,Math.max(0,t.y-(t.x<=-85.8?1.1:.34)),t.z)
   face(road,p,q,r,s);face(curb,low(p),low(s),low(r),low(q))
   for(const [l,h] of [[p,q],[q,r],[r,s],[s,p]]){
     if(l===q&&i!==points.length-1||l===s&&i!==1)continue
     face(curb,l,h,low(h),low(l))
   }
   for(const [l,h] of [[p,q],[s,r]]){
     const top=t=>V(t.x,t.y+.66,t.z)
     box.bar(top(l),top(h),.083,0xb5b2ad,.172)
     const n=Math.max(1,Math.round((b-a)/2.3))
     for(let j=0;j<n;j++){
       const t=l.clone().lerp(h,j/n)
       box(t.x,t.y+.337,t.z,.083,.674,.088,silver)
     }
   }
 }
 // 白線と車列は東広場の表示範囲外にも続く。路面と桁だけを広場と同じ座標で残す。
 const bridge=new T.Group()
 bridge.name='夢洲南高架橋・取付坂と桁'
 bridge.position.copy(S.group.position);bridge.rotation.copy(S.group.rotation)
 S.group.parent.add(bridge)
 for(const [data,color] of [[road,[.29,.293,.307]],[curb,[.68,.59,.552]]]){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals()
   const m=new T.Mesh(g,S.light.material(5,null,color))
   m.name='高架の取付部';bridge.add(m)
 }
 wire(S,-98,-85.8,180.54,180.54,1.92,0x318060,true)
 box(-91.9,.087,180.56,12.2,.174,.186,0xd9dad8)
 box(-49.85,.093,180.52,71.9,.186,.297,0xd4d6d5)
 // 折返しで映る仮柵とコーン。通過する二つの開口には置かない。
 if(!openWest){
   wire(S,-60.6,-60.6,175.02,177.48,1.02,iron)
   wire(S,-60.6,-60.6,177.62,180.34,1.02,iron)
   for(const z of [175.4,176.6,178.22,178.76,179.69])cone(S,-61.03,z)
 }
 for(const t of [-4.01,4.01])cone(S,x+t,166.66)
 destinations(S,x,166.95)
 arrow(S,x-3.08,166.43)
 arrow(S,x+.86,166.43)
 // 広場から向かって右のフェンスの黒矢印。板と矢尻は別体。
 const px=x-5.08
 box(px,.932,167.058,.58,.31,.026,white)
 box(px,.932,167.042,.414,.06,.009,iron)
 for(const side of [-1,1])box.bar(V(px-.204,.932,167.042),V(px-.09,.932+side*.094,167.042),.043,iron,.008)
 for(let j=0;j<18;j++){
   const px=x+(j-8.5)*.51
   box(px,.006,167.09,.501,.012,.286,0xb4b6b2)
 }
}

// 第1交通ターミナルの門に最も近い上屋。協会の実装報告4頁で断面の丸み、
// 側桁、片持ちの腕、赤い整列ベルト、D-2の二方向の番号を照合。
function terminal(S){
 const {box,pipe,led,stop,occlude}=S
 const z=124.1,a=24.25,b=-122.75,step=(a-b)/24
 const y=3.19,edge=1.44
 const curve=t=>y+.405*(1-(t/edge)**2)
 for(let j=0;j<24;j++){
   const u=a-j*step
   const sx=u-step/2
   box(sx,2.827,z,step,.118,.189,grey)
   for(const side of [-1,1]){
     box(sx,y-.038,z+side*edge,step,.086,.089,white)
     box(sx,y-.105,z+side*(edge-.04),step,.055,.083,silver)
   }
   for(let i=0;i<12;i++){
     const q=edge*(i/6-1),r=q+edge/6
     const h=curve(q),k=curve(r)
     const slope=-Math.atan2(k-h,r-q)
     const d=Math.hypot(k-h,r-q)
     box(sx,(h+k)/2,z+(q+r)*.5,step,.036,d,0x454954,0,slope)
     for(let j=0;j<6;j++){
       box(u-(j+.5)*step/6,(h+k)/2+.023,z+(q+r)*.5,step/6-.06,.009,d,0x303847,0,slope)
     }
   }
   for(let i=0;i<6;i++){
     const x=u-i*step/6
     box(x,y-.07,z,.042,.086,edge*2-.14,silver)
   }
   for(let i=0;i<6;i++){
     const x=u-i*step/6
     for(let k=0;k<12;k++){
       const q=edge*(k/6-1),r=q+edge/6
       box.bar(V(x,curve(q)+.024,z+q),V(x,curve(r)+.024,z+r),.038,white,.019)
     }
   }
   box(sx,2.744,z,.487,.049,.162,iron)
   led(sx,2.716,z,.435,.013,.125,white)
   occlude(sx,z,step,2.66,.36,0,.006,.83)
 }
 for(let j=0;j<=24;j++){
   const x=a-j*step
   box(x,1.514,z,.203,3.028,.207,0xd3d3cf)
   box(x,.044,z,.242,.088,.245,grey)
   stop(x,z,.246,.25)
   occlude(x,z,.244,.25,.59,0,.006,.55)
   for(const s of [-1,1]){
     box(x,3.017,z+s*.74,.159,.184,1.27,silver)
     box.bar(V(x,2.78,z+s*.109),V(x,2.918,z+s*.46),.073,silver)
     box(x,2.72,z+s*.112,.139,.074,.021,iron)
   }
 }
 for(let j=0;j<6;j++){
   const x=a-(j*4+2)*step
   const q=z-.78
   if(j===0){S.sakurajima=sakurajimaD1(S,x,q);continue}
   box(x,1.053,q,.68,1.472,.68,0xd45534)
   for(const s of [-1,1])for(const t of [-1,1])pipe(x+.323*s,.159,q+.323*t,.033,.318,.033,silver)
   stop(x,q,.68,.68)
   for(const turn of [Math.PI,half]){
     printFace(S,'桜島駅シャトルバス D-'+(j+1),x+.342*Math.sin(turn),1.51,q+.342*Math.cos(turn),.64,.344,turn,(c,text)=>{
       c.fillStyle='#d45534';c.fillRect(0,0,768,414)
       c.fillStyle='#f9f3e9';text('D-'+(j+1),384,209,246,646)
     })
   }
 }
 // オルソに見える乗降枠の斜辺、乗降縁の白線。車両や矢印の文字は補わない。
 const paint=0xc1c2bd
 for(let j=0;j<6;j++){
   const x=17.14-j*step*4
   const bay=[[x+.49,125.58],[x,128.42],[x-13.16,130.54],[x-13.65,127.7]]
   // 乗り場側の復路は上屋の陰で輪郭が確定しないため、外側の三辺までにする。
   for(let k=0;k<3;k++){
     const [a,b]=bay[k], [c,d]=bay[(k+1)%4]
     const theta=-Math.atan2(d-b,c-a)
     box((a+c)/2,.006,(b+d)/2,Math.hypot(c-a,d-b),.01,.118,paint,theta)
   }
 }
 // 航空写真で点列が連続する範囲のみ。乗降する側に横断するベルトは渡さない。
 const belts=[
   [107.05,14.1,-121.2],[108.4,14.1,-121.2],[112.75,14.1,-121.2],
   [114.12,14,-10.6],[114.12,-15.4,-32.1],
   [116.41,15,-32],[116.41,-36,-80.6],[116.41,-90,-103],[116.41,-106.7,-121.2]
 ]
 for(const q of [119.1,120.6]){
   for(const [a,b] of [[7.5,-10.4],[-16.7,-32.1],[-41.05,-58.3],[-65.6,-81.35]])belts.push([q,a,b])
 }
 for(const [q,start,end] of belts){
     const n=Math.round((start-end)/2),d=(start-end)/n
     for(let i=0;i<=n;i++){
       const x=start-i*d
       pipe(x,.017,q,.338,.034,.338,silver)
       pipe(x,.451,q,.046,.839,.046,silver)
       pipe(x,.874,q,.073,.087,.073,grey)
       if(i<n)box(x-d/2,.863,q,d-.068,.057,.009,0xc22b38)
     }
     stop((start+end)*.5,q,start-end,.09)
     occlude((start+end)*.5,q,start-end,.076,.18,0,.006,.31)
 }
}

function district(scene,light,east,flags,openWest=false){
 const [cx,cz,u,v]=gateData[east?0:1]
 const group=new T.Group(),near=new T.Group(),close=new T.Group()
 const angle=Math.atan2(v,-u),cos=Math.cos(angle),sin=Math.sin(angle)
 group.name=east?'東広場・駅前からカルバート':'西広場・桜島駅シャトルバス側'
 group.position.set(cx,0,cz);group.rotation.y=angle
 scene.add(group);group.add(near,close)
 const blocks=new Map()
 function stop(x,z,w,d){
   const r=[x-w*.5-.20,x+w*.5+.20,z-d*.5-.20,z+d*.5+.20]
   for(let i=Math.floor(r[0]/4);i<=Math.floor(r[1]/4);i++)for(let j=Math.floor(r[2]/4);j<=Math.floor(r[3]/4);j++){
     const id=i+128*j
     if(!blocks.has(id))blocks.set(id,[])
     blocks.get(id).push(r)
   }
 }
 function block(x,z){
   const a=x-cx,b=z-cz
   if(Math.abs(a)>(east?260:446)||Math.abs(b)>(east?260:355))return false
   const t=cos*a-sin*b,q=sin*a+cos*b
   return blocks.get(Math.floor(t/4)+128*Math.floor(q/4))?.some(r=>t>=r[0]&&t<=r[1]&&q>=r[2]&&q<=r[3])||false
 }
 const metal=light.material(10,null,[1,1,1]),stone=light.material(5,null,[.671,.661,.627])
 const parts=[]
 function part(parent,name,geo,mat=metal){
   const put=batch(parent,mat,geo)
   parts.push([put,name]);return put
 }
 const S={light,group,near,stone,paint:light.material(5,null,[.93,.93,.9]),stop,occlude:contacts(near),
   box:part(group,'枠と足元'),pipe:part(group,'鋼管',new T.CylinderGeometry(.5,.5,1,8,1,true)),
   detail:part(near,'可動柵の縦桟'),mesh:east?part(close,'金網と壁の目地'):null,
   led:part(group,'器具',undefined,incandescent(light,[1.,.976,.916],1.29,.89))}
 queues(S,east)
 const notices=inspectionNotices(S,east)
 const playFlags=flags(S,east)
 if(east){
   S.cone=part(near,'コーン',new T.CylinderGeometry(.05,.5,1,14))
   S.bands=[.298,.489].map(y=>{
     const r=.139*(1-(y-.045)*.9/.63)
     return part(near,'反射帯',new T.CylinderGeometry(r-.012,r+.013,.064,14,1,true))
   })
   culvert(S,openWest)
 }else terminal(S)
 const bays=east?null:terminalBays(S)
 for(const [put,name] of parts){const m=put.add();m.name=name}
 S.occlude.add()
 function update(p,seconds){
   const a=p.x-cx,b=p.z-cz,x=cos*a-sin*b,z=sin*a+cos*b
   const range=Math.hypot(Math.max(0,x-104,-143-x),Math.max(0,15-z,z-(east?181:126)),p.y)
   group.visible=range<540
   bays?.(x,z,p.y)
   if(group.visible)playFlags(seconds)
   near.visible=range<96
   if(S.sakurajima)S.sakurajima(x,z,p.y,near.visible)
   if(notices)notices(x,z,p.y)
   close.visible=east&&Math.hypot(Math.max(0,Math.abs(x+58)-41),z-174,p.y)<72
 }
 return {block,update}
}

export function gateApproach(scene,light,openWest=false){
 const flags=flagPlazas(light)
 const east=district(scene,light,true,flags,openWest),west=district(scene,light,false,flags)
 return {block(x,z){return east.block(x,z)||west.block(x,z)},
   update(p,seconds){east.update(p,seconds);west.update(p,seconds)}}
}
