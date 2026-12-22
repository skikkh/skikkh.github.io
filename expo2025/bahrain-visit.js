// P34 正面の左上投影を原点とし、右・高さ・奥行の順で組む。
// 会期写真・断面との対応は第162回 バーレーン館/調査を参照。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {attachDetail,releaseChildren} from './detail-assets.js'
import {bahrainLocal,bahrainRuns,bahrainTables,bahrainShop} from './bahrain-route.js'
const C=.74500527,S=.66705858,tau=2*Math.PI
const wood=0xd5ab7b,honey=0xb98450,pale=0xe2c8a4,oak=0x91623c,white=0xede6d9,iron=0x46413c,brass=0xc49757
const add=(a,b,t=1)=>a.map((x,i)=>x+t*b[i])
const diff=(a,b)=>add(a,b,-1)
const unit=a=>a.map(x=>x/Math.hypot(...a))
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const shift=(a,b)=>add(a,diff(b,a),.5)
// 枠材・家具・展示を一括。見付けのテキストは別の描画呼び出しにせず同じアトラスに置く。
function make(){
 const P=[],U=[],V=[],I=[]
 function point(v,col,k,u=0,w=1024){
   P.push(v[0],v[1],v[2])
   V.push(col>>16,(col>>8)&255,col&255,k)
   U.push(u/1024,1-w/1024)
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
 return {quad,box,beam,rod,sign,mesh,letter,strip,hoop}
}
// 2階の地図と見出し、3階の真珠・海の織物、カフェの両のれん。
// 読めない解説は字群の濃淡のみ。航路や地名、展示番号を推作しない。
const trade=[0,0,660,307],pearl=[664,0,358,307],rug=[0,311,510,470],curtain=[514,311,504,470],exit=[0,788,180,68],caption=[190,787,206,74],cafeMenu=[410,786,176,74],welcome=[643,786,172,235],cartTab=[837,788,117,210],cartPrint=[94,869,244,148]
function printing(){
 const board=document.createElement('canvas')
 board.width=board.height=1024
 const c=board.getContext('2d')
 let seed=417
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
 const ink='#373131',ivory='#f5f2eb'
 function text(t,x,y,w,size,colour=ink){
   c.font='bold '+size+'px "Times New Roman",serif';c.fillStyle=colour;c.textAlign='center';c.fillText(t,x,y,w)
 }
 function rows(x,y,n,w){
   for(let i=0;i<n;i++)for(let j=0;j<w-(i===n-1?w*.37:2);j+=3)rect(x+j,y+i*3.6,1+r()*2,1.6,'rgba(53,45,38,'+(.18+r()*.59)+')')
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
 rect(...pearl,'#e5dccb')
 text('真珠の遺産',838,38,123,19);text('Pearling Legacies',855,59,154,18)
 rows(784,73,2,76);rows(783,96,11,211);rows(783,147,10,211)
 path([[665,115],[706,130],[738,207],[805,223],[846,249],[930,212],[958,223],[905,265],[814,296],[770,261],[712,219],[665,205]],'#f0e8d9')
 for(let i=0;i<300;i++){const x=r()*200;rect(693+x,202+Math.sin(x/63)*45+r()*26,1.8,1.8,'#bc7454')}
 // 3階右廊の織物。淡青の両端と中央の濃紺、魚と珊瑚の糸。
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
 const perfume=[['陶器','Pottery'],['ラピスラズリ','Lapis Lazuli'],['アルミニウム','Aluminium'],['真珠','Pearls']]
 for(const [i,[jp,en]] of perfume.entries()){
   const x=i%2*46,y=864+Math.floor(i/2)*78
   rect(x,y,45,75,'#c7c6bf')
   for(let j=0;j<36;j++)rect(x,y+2*j,45,.86,'rgba(255,255,255,'+r()*.19+')')
   text(jp,x+15,y+12,22,5);text(en,x+15,y+18,22,5)
   rows(x+4,y+23,4,37);rows(x+4,y+43,5,37)
 }
 rect(...curtain,'#121b3a')
 for(let i=0;i<494;i++)rect(518+i,313,.58,466,'rgba(110,137,192,'+r()*.17+')')
 text('KINGDOM',766,386,217,40,ivory);text('مملكة',766,461,243,69,ivory)
 text('OF',766,510,67,24,ivory);text('البحرين',766,578,308,89,ivory)
 text('BAHRAIN',766,648,213,41,ivory)
 for(const x of [574,951]){
   for(const dy of [-1,1])for(let j=0;j<4;j++){
     const side=x<765?1:-1,y=500+dy*(114+j*9)
     c.strokeStyle=ivory;c.lineWidth=2.3;c.beginPath()
     c.moveTo(x-16*side,y)
     c.quadraticCurveTo(x+22*side,y+dy*71,x+92*side,y+dy*64)
     c.stroke()
   }
   c.strokeStyle=ivory;c.lineWidth=3;c.beginPath();c.roundRect(x-22,420,44,161,21);c.stroke()
   Array.from('バーレーン王国').forEach((a,i)=>text(a,x,444+i*20,23,18,ivory))
 }
 text('Café',644,740,133,51,ivory);text('カフェ',894,738,131,40,ivory)
 rect(...exit,'#008467');rect(104,793,50,58,ivory)
 path([[15,821],[46,796],[46,813],[88,813],[88,827],[46,827],[46,845]],ivory)
 path([[115,838],[126,818],[140,840],[126,832]],'#018365',5)
 rect(...caption,'#ccc3b4');rows(201,800,5,184);rows(201,826,6,165)
 rect(...cafeMenu,'#eeeae2')
 // メニューのコードは写真で読み取れた3つの隅と印刷の濃淡に限定。リンク化しない。
 for(const [x,y] of [[426,797],[451,797],[426,822]]){
   rect(x,y,9,9,ink);rect(x+2,y+2,5,5,ivory);rect(x+3,y+3,3,3,ink)
 }
 rows(437,801,7,12);rows(450,811,6,13);rows(426,809,3,10)
 text('カフェメニュー',522,816,98,13);text('CAFÉ MENU',522,837,99,16)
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
 // 屋台の小札の行と腰板の黒い刷り。断片から本文や完全な図案は起こさない。
 // 「天然真珠」の札を回転して右端に収める。未読の本文は字群として扱う。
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
 for(let i=0;i<4;i++)path([[117,1005-i*7],[137,985-i*9],[213,987-i*11],[314,946-i*8]],ink,4)
 for(let i=0;i<11;i++){
   const x=134+i*15,y=931-i*4+10*Math.sin(i*2.1)
   path([[x,y],[x+8,y-13],[x+10,y+11],[x+4,y+18]],ink,5)
 }
 // 吹抜けの映像の一場面。既存の印刷用アトラスの余白を投影用輝度に使う。
 c.save();c.beginPath();c.rect(345,865,292,155);c.clip()
 rect(345,865,292,155,'#101010')
 for(const [x,y,dx,dy,bend] of [[352,1017,59,-158,14],[414,1028,-59,-137,-3],[435,1026,48,-165,18],[501,1021,-42,-164,6],[509,1032,67,-138,10],[588,1026,-32,-177,-8],[592,1023,60,-159,14]]){
   const stem=t=>[x+dx*t+bend*Math.sin(3.14*t),y+dy*t]
   path(Array.from({length:20},(_,i)=>stem(i/19)),'#999',2)
   for(let j=0;j<22;j++)for(const side of [-1,1]){
     const t=j*.038+.092+.013*side,[a,b]=stem(t)
     const len=(.57+.43*Math.sin(t*3.14))*(.8+r()*.32)
     const l=(side*31+dx*.23)*len,h=-(28-side*dx*.19)*len
     const rib=u=>[a+l*u,b+h*u-5*Math.sin(u*3.14)]
     const v=Array.from({length:6},(_,i)=>rib(i/5))
     for(let i=4;i>=0;i--){const [X,Y]=rib(i/5);v.push([X,Y+len*(3.7+r()*2)])}
     path(v,'rgba(255,255,255,'+(.48+r()*.43)+')')
     path([stem(t),rib(.37),rib(.71)],'#999',.47)
   }
 }
 c.restore()
 const map=new T.CanvasTexture(board);map.anisotropy=4
 return map
}
function finish(light,ink,glass=false){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
   uniforms:{...light.uniforms,bahrainInk:{value:ink}},
   vertexShader:`
     attribute vec4 finish;
     uniform float time;
     varying vec3 P,Q;
     varying vec4 shade34;
     varying vec2 panel;
     void main(){
       Q=position;panel=uv;shade34=finish;
       if(finish.w==17.){
         float t=uv.x;
         Q.z+=t*(.144*sin(9.2*t-1.72*time+uv.y)+.063*cos(t*17.3-3.1*time));
         Q.y+=t*.057*sin(10.1*t-1.61*time+uv.y);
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
       if(k==1.||k==2.){
         bool plane34=abs(N.y)>.71;
         bool boards=plane34&&floorDist<.013&&y>.05;
         vec2 fiber=k==2.?face.xy:face.yx;
         if(boards)fiber=side<2.09&&y<1.?face.xy:face.yx;
         float width=boards?.194:.173;
         float rank=floor(fiber.y/width);
         float rand=fract(sin(rank*7.23+1.59)*932.61);
         vec2 plankUv=vec2(fiber.x+rand*3.14,fiber.y);
         vec3 plank=texture2D(wood,plankUv*vec2(.341,1.42)).rgb;
         float grain34=texture2D(grain,plankUv*vec2(.53,6.7)).g;
         float seam=fillet(fiber.y/width,.004)+fillet(plankUv.x/2.89,.00046);
         vec2 uv34=vec2(fract(plankUv.x*.916)-.5,fract(fiber.y/width)-.5);
         uv34.y+=.221*sin(4.29*floor(plankUv.x*.916)+rank);
         float knots=fract(sin(35.619*rank+71.41*floor(plankUv.x*.916))*78.999);
         uv34.x+=.24*(knots-.5);
         float radius=length(uv34*vec2(36.,7.6))*(.88+.65*knots);
         float clarity=1.-smoothstep(.36,1.69,fwidth(radius));
         float knot=(1.-smoothstep(.39,.94,radius)+.25*(1.-smoothstep(.64,1.82,radius))*(1.+sin(17.*radius)))*clarity;
         colour*=vec3(.697)+.513*plank+.167*(grain34-.5)+.13*(grit.r-.5)+.108*(rand-.5)-.29*seam-.416*knot*(.17+.83*smoothstep(.28,.56,knots));
         colour*=lit*(1.-.37*atWall*exp(-floorDist*3.9));
         if(abs(N.x)>.8&&y>3.08&&y<4.8&&abs(side-4.027)<.03&&Q.z>11.59&&Q.z<23.56){
           float z34=sign(Q.x-6.31)*(mod(Q.z-12.11+1.82,3.64)-1.82);
           vec2 a34=vec2((z34+.024)/.16,(y-4.216)/.221);
           vec2 b34=vec2((z34+.244)/.16,(y-3.638)/.221);
           float r34=min(length(a34),length(b34));
           float s34=1.-smoothstep(.845,1.23,r34);
           colour*=1.-s34*(.088+.097*pow(abs(cos(7.3*r34)),2.)+.13*r34);
           colour+=vec3(.076,.056,.03)*exp(-47.*abs(r34-.68));
         }
         if(boards){
           float stair=step(18.52,Q.z)*step(Q.z,19.02)*exp(-5.2*abs(19.02-Q.z));
           float behind=step(2.6,y)*step(y,3.1)*display;
           vec2 sh=vec2((Q.x-6.16)/1.82,(Q.z-28.79)/.448);
           float case34=step(5.78,y)*step(4.4,Q.x)*step(Q.x,8.16)*smoothstep(28.23,28.61,Q.z)*display;
           colour*=1.-.371*behind*(1.-smoothstep(.68,1.18,dot(sh,sh)))-.52*case34-.32*stair*(1.-aisle);
           colour+=vec3(.63,.39,.156)*behind*exp(-abs(29.39-Q.z)*5.8);
           colour+=vec3(.115,.074,.04)*aisle*lamp;
         }else if(!plane34){
           float floorGlow=exp(-abs(y-3.14)*5.1)*display;
           colour+=vec3(.27,.16,.07)*floorGlow;
         }
       }else if(k==3.){
         // 54.988 秒の投影に合わせ、幹と葉脈を幕の継ぎ目をまたぐ一枚の像として扱う。
         float bay=(Q.z-.29)/1.82;
         float hem=fillet(bay,.0041);
         float plies=fillet(bay,.019),bar=fillet((y-.09)/2.86,.048);
         float veil=smoothstep(2.,5.,Q.z)*(1.-smoothstep(22.,25.6,Q.z));
         vec2 st=clamp(vec2((Q.z-3.)*.046,y*.128),.0,1.);
         if(Q.x<6.)st.x=1.-st.x;
         float leaves=texture2D(bahrainInk,(vec2(349.,8.)+vec2(284.,146.)*st)/1024.).r;
         float stem=1.-.5*min(1.,bar+plies);
         float projection=veil*stem*smoothstep(.125,.791,leaves)*(1.-smoothstep(6.4,7.8,y));
         float transmission=.856+.049*grit.r-.067*hem-.048*plies-.084*bar;
         colour=base*transmission+.181*projection*vec3(.996,1.003,1.182)+.093*smoothstep(4.9,10.4,y);
         colour*=1.-.19*exp(-floorDist*5.3)-.128*veil;
         colour*=mix(vec3(1.),vec3(.963,.881,.791),e);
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
         colour=mix(base*vec3(.807,.889,.926),vec3(1.,.824,.57),gleam);
         opacity=.12+.34*gleam+.04*pool;
       }else if(k==19.){
         // 3階の窓から革を通る光。縁の押さえと胴の影を丸い膜の外周に回す。
         vec3 loc=Q.z>22.06?(y>6.898?vec3(22.54,7.36,.42):vec3(22.54,6.45,.35)):
                     Q.z>21.22?vec3(21.7,6.98,.17):vec3(20.77,6.99,.21);
         vec2 rel=(Q.zy-loc.xy)/loc.z;
         float shadow=exp(-14.*rel.x*rel.x)+.86*smoothstep(.64,1.,length(rel));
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

       }
       if(Q.z<0.&&k<10.&&k!=4.)colour*=mix(vec3(.892,.911,.954),vec3(.537,.452,.378),e);
       if(k==0.){
         float foot=exp(-floorDist*5.2);
         colour*=lit*(1.-.169*foot-.137*atWall+.052*(grit.g-.5));
         colour+=display*vec3(.37,.231,.12)*exp(-abs(y-3.14)*3.9);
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
 const {box,beam,rod,quad,sign}=m
 const step=([across,a,b,l,r,h,H,n])=>{
   const at=(x,y,t)=>across?[t,y,x]:[x,y,t]
   const tread=(x,y,d,w,j,k,col,t)=>across?box(d,y,x,k,j,w,col,t):box(x,y,d,w,j,k,col,t)
   const rise=(H-h)/n,run=(b-a)/n
   for(let i=0;i<n;i++){
     const y=h+(i+1)*rise,z=a+(i+.5)*run
     tread((l+r)/2,y-rise*.5-.055,z,r-l,rise+.11,Math.abs(run),i%2?wood:pale,2)
     tread((l+r)/2,y+.003,z-run*.396,r-l,.006,.022,iron,0)
     if(!across){
       tread((l+r)/2,y+.003,z-run*.29,r-l,.005,.014,0x654839,0)
       tread((l+r)/2,y-.022,z-run*.501,r-l,.013,.008,0x815538,2)
     }
   }
   for(const s of [l,r]){
     const p=at(s,h+.91,a),q=at(s,H+.91,b)
     beam(at(s,h+.33,a),at(s,H+.33,b),.086,1.16,wood)
     rod(p,q,.042,0xbb8c57)
     if(!across){
       const X=s===l?s+.055:s-.055
       beam(at(X,h+.793,a),at(X,H+.793,b),.033,.071,honey)
       beam(at(X,h+.826,a),at(X,H+.826,b),.047,.015,0xffdc99,4)
       for(const z of [a,b])tread(s,z===a?h+.444:H+.444,z,.127,.888,.123,0xb58859,1)
     }
     if(!across)beam(at(s,h+.84,a),at(s,H+.84,b),.089,.021,0xffdb9a,4)
   }
 }
 for(const stair of bahrainRuns)step(stair)
 // 平面上の踊り場と床抜き。奥の階段は2階の床を共用する折返し。
 const deck=(a,b,d,D,y,w=.21,c=wood,k=1)=>box((a+b)/2,y-w/2,(d+D)/2,b-a,w,D-d,c,k)
 quad([6.38,.019,-.26],[8.25,.019,-.26],[8.25,.082,.36],[6.38,.082,.36],0xaf9474,9)
 deck(2.22,10.4,.36,19.02,.082,.084,0xb39e88,9)
 deck(4.27,8.35,1.95,19.02,.086,.08)
 quad([4.28,.001,-.25],[8.33,.001,-.25],[8.33,.083,.36],[4.28,.083,.36],pale,1)
 deck(2.21,4.31,19.02,25.94,.082,.09,0xb39e88,9)
 deck(4.31,8.4,22.12,26.64,.082,.09,0xb39e88,9)
 deck(8.4,10.4,19.02,35.25,.082,.09,0xb39e88,9)
 for(const y of [2.94,5.82]){
   const start=y<3?8.56:1.91
   deck(2.09,4.215,start,25.62,y)
   deck(8.405,10.54,start,25.62,y)
   deck(2.09,10.54,25.62,29.48,y)
   deck(8.34,10.45,29.48,35.25,y)
   deck(3.17,4.76,32.52,35.25,y-(y===2.94?1.429:1.44))
 }
 deck(4.215,8.405,24.85,25.62,2.94)
 deck(4.215,8.405,8.56,10.99,2.94)
 deck(4.215,8.405,1.91,3.91,5.82)
 // 奥の階段の外壁と手すり、バックヤード・昇降路
 box(5.19,4.23,29.48,6.24,8.36,.12,white,0)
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
   box(9.37,y+2.39,29.48,2,.44,.12,white,0)
   for(const x of [8.72,10.09])box(x,y+1.12,29.48,.51,2.24,.06,white,0)
   sign([9.1,y+2.22,29.4],[9.71,y+2.22,29.4],.22,exit)
   box(9.37,y+2.55,32.35,2.05,.1,5.75,white,0)
   for(const d of [30.21,32.9,34.53])rod([9.39,y+2.48,d],[9.39,y+2.53,d],.092,0xffecd9,4)
 }
 // 吹き抜け側面の膜と開口。向こうの展示を見通せる手摺ガラス。
 for(const x of [4.22,8.4]){
   const panel=(a,b,y,h)=>quad([x,y,a],[x,y,b],[x,h,b],[x,h,a],0xeadcc6,3)
   panel(.23,25.62,2.76,2.94)
   panel(.23,8.55,2.93,5.82)
   panel(3.91,8.55,5.82,10.62)
   panel(.23,3.91,8.29,10.62)
   panel(10.99,25.62,2.93,10.62)
   panel(8.55,10.99,5.36,10.62)
   if(x<6){panel(.19,1.46,.08,2.76);panel(3.98,19.18,.08,2.76)}
   else {panel(1.41,7.96,.08,2.76);panel(9.65,19.18,.08,2.76)}
   panel(19.17,23.61,.08,5.56)
   panel(23.61,24.88,2.56,5.56)
   panel(24.88,25.62,2.94,5.56)
   for(const [y,a,b]of [[2.94,11,25.6],[5.82,4,25.6]]){
     const X=x+(x<6?-.09:.09)
     g.box(X,y+.53,(a+b)/2,.022,1.06,b-a,0xa0a69d,5)
     for(const h of [.11,.79,1.04])box(X,y+h,(a+b)/2,.04,.039,b-a,pale)
   }
   // 幕の室内側は細い押縁だけ。太い柱と梁は隣廊へ退かせて布を貫かない。
   const side=x<6?-1:1
   for(let d=11.02;d<25.57;d+=1.82){
     const lo=d<19.18?.086:2.94
     box(x+.058*side,(8.36+lo)/2,d,.108,8.36-lo,.081,pale)
     box(x-.005*side,(8.36+lo)/2,d,.014,8.36-lo,.016,0xd3c4ab,3)
   }
   box(x-.006*side,.143,14.38,.023,.116,9.26,0xd0b78c,2)
   for(const y of [2.94,5.82,8.48]){
     box(x+.088*side,y-.18,13.51,.157,.36,24.35,white,0)
   }
 }
 // 桁下、天井膜の間接光と横梁
 for(const [a,b] of [[2,4.205],[8.415,10.6]]){
   for(const y of [2.6,5.46,8.29]){
     const d=y<3&&a<5?4.01:.19
     box((a+b)/2,y,(29.49+d)/2,b-a,.061,29.49-d,white,0)
   }
 }
 for(const y of [5.46,8.26]){
   for(const x of [4.71,6.31,7.91]){
     const z=28.46
     rod([x,y-.055,z],[x,y-.048,z],.161,0x917f69,8,16)
     for(const r of [.149,.113,.078,.04])
       rod([x,y-.066+r*.048,z],[x,y-.051,z],r,white,0,16,r*.83,false)
     rod([x,y-.131,27.37],[x,y-.02,27.37],.091,0xffebc5,4)
     for(const d of [25.86,27.75,29.05])box(x,y-.065,d,1.93,.02,.018,0xb0a090,0)
   }
 }
 box(6.3,8.26,27.43,4.26,.09,4.12,white,0)
 box(6.3,5.46,27.43,4.26,.09,4.12,white,0)
 box(6.31,9.426,25.61,4.2,2.37,.136,white,0)
 box(6.31,9.426,3.81,4.2,2.37,.136,white,0)
 box(6.31,5.589,25.51,4.22,.283,.18,white,0)
 box(6.31,2.224,24.326,4.16,.108,1.642,white,0)
 box(6.3,10.58,15,4.24,.15,23,0xffe2ae,4)
 for(let d=4.04;d<25.64;d+=1.82)box(6.31,10.29,d,4.32,.34,.139,wood,2)
 for(const [d,y] of [[25.55,5.81],[1.95,5.82],[10.96,2.94]]){
   box(6.31,y+.48,d,4.14,.95,.12,pale,2)
   box(6.31,y+.91,d,4.16,.035,.143,0xffdfa8,4)
   rod([4.2,y+1,d],[8.42,y+1,d],.046,pale)
 }
 for(const x of [4.66,7.96])box(x,3.37,25.24,.069,.89,.78)
 // 2階から3階へ上がる前の展示台と誘導灯。
 box(5.27,3.407,10.704,1.18,.931,.291,wood)
 box(5.27,3.89,10.704,1.227,.031,.322,pale)
 for(const x of [4.97,5.59])sign([x-.081,3.903,10.59],[x+.081,3.903,10.59],.126,caption)
 sign([8.23,5.06,9.13],[8.23,5.06,9.69],.21,exit)
 // 玄関の三方枠。実際の正面から左右に回り込む溜まりを確保。
 for(const x of [4.31,8.32])box(x,1.48,.16,.117,2.97,.286,honey)
 box(6.31,2.93,.19,4.08,.232,.29,honey)
 box(6.3,2.73,.88,4.22,.17,1.31,white,0)
 box(5.38,1.42,.24,1.97,2.69,.052,0xf2ead8,3)
 beam([4.413,2.76,.177],[6.363,.104,.177],.079,.111,honey)
 for(const x of [4.369,6.369])box(x,1.44,.18,.061,2.76,.09)
 // 入口の引戸は片側に寄せた状態。幕裏の階段室前面は位置を絞る。
 box(5.82,.541,1.36,1.33,.906,.56,honey)
 box(5.82,1.015,1.36,1.39,.046,.601,pale)
 box(6.34,1.111,1.183,.159,.159,.035,white,0)
 box(9.31,1.34,1.46,1.99,2.61,.1,white,0)
 box(9.36,1.34,7.86,2.07,2.61,.13,white,0)
}
function enclosure(m,g){
 const {box,beam,quad,rod}=m
 // 外側の斜材と同じ 910 mm の通り芯。見付けの柱・頭つなぎ・合わせのボルト。
 for(const side of [-1,1]){
   const u=(h,d)=>6.31+side*(4.067+h*.151*Math.max(.05,1-d/30))
   for(let j=0;j<32;j++){
     const d=.3+j*.91,D=d+.91
     for(const [a,b] of [[.08,2.65],[2.94,5.47],[5.82,8.32]]){
       const p=[u(a,d),a,d],q=[u(b,d),b,d],t=[u(a,D),a,D],r=[u(b,D),b,D]
       beam(p,q,.094,.119,pale)
       const solid=d>24&&side<0&&a<1||d<8&&side>0&&a<1||j%4===2
       if(solid)quad(p,q,r,t,pale,1)
       else g.quad(p,q,r,t,0xd0e2e2,5)
       beam(q,r,.12,.14,honey)
       if(!solid)beam(add(p,[0,.98,0]),add(t,[0,.98,0]),.048,.073,pale)
       if(j%2===0){
         for(const h of [.16,b-a-.18]){
           const v=add(p,diff(q,p),h/(b-a))
           rod(add(v,[-.071,0,0]),add(v,[.071,0,0]),.017,iron,8,6)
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
// 葉柄の舟。内底を厚く束ね、両舷を反り上げる。金具は桟のさらに外側に巻く。
function palmBoat(m,x,y,z){
 const {strip,beam,rod}=m
 const point=(t,s,h=0)=>{
   const b=Math.pow(Math.abs(t),2.6)
   return [x+1.825*t,y+.039+.24*b+.036*Math.abs(s)+h*(1.-.12*b),z+s*(.373-.327*b)]
 }
 const tones=[0xc6a26b,0xedce96,0xdbad6e,0xeac896,0xfbdeb0,0xab7a47,0xd3a76b]
 // 苫の細い茎を山形の二面に分ける。長い辺で頂点を共用する。
 const stem=(j,lo,hi,get,col,w)=>{
   const samples=Array.from({length:13},(_,i)=>{
     const t=(hi-lo)*i/12+lo
     const a=get(t,j)
     a[1]+=.0041*Math.sin(8.2*j+i*2.47)
     a[2]+=.0033*Math.sin(i+4.1*j)
     return a
   })
   for(const s of [-1,1]){
     const dark=s===1?col:Math.floor((col&0xfefefe)/2)+Math.floor((col&0xfcfcfc)/4)
     strip(samples.map(a=>[add(a,[0,w*.74,0]),add(a,[0,-w*.42,s*w])]),dark,20)
   }
 }
 for(let j=-12;j<=12;j++)stem(j,-.934,.934,(t,i)=>point(t,i*.073,.106+.023*(i/12)**2),tones[(j+32)%7],.0149)
 for(const s of [-1,1]){
   for(let j=0;j<14;j++){
     const end=.994-.008*Math.sin(j*3.48)
     const edge=(t,i)=>point(t,s*(.86+.147*Math.sin(i*.206)-.047*Math.cos(i*.78)),.017+i*.0213)
     stem(j,-end,end,edge,tones[(j+3)%7],.018)
     strip(Array.from({length:13},(_,i)=>[edge(i/6-1,j),edge(i/6-1,j+1)]),[0x835b37,0x634127,0x98582e][j%3],2)
   }
   for(let j=0;j<4;j++)stem(j,-.993,.993,(t,i)=>point(t,s*(.884-.064*i),.289+.016*Math.sin(i*1.13)),tones[j+1],.018)
 }
 for(const t of [-.516,.005,.516]){
   rod(point(t,-.987,.195),point(t,.987,.195),.059,0x70452d,2,10)
   for(const s of [-1,1]){
     for(let k=0;k<4;k++){
       const p=point(t,s*(.68+k*.033),.195)
       rod(p,add(p,[0,0,s*.01]),.061,k%2?0xb99056:0x805334,2,9,.061,false)
     }
     const points=[[.771,.188],[.786,.317],[.906,.346],[1.01,.332],[1.061,.302],[1.089,.168],[1.049,.071],[1.003,.031],[.925,-.012],[.853,-.031],[0,-.031]]
     const band=points.map(([u,h])=>point(t,s*u,h))
     for(let j=1;j<band.length;j++)beam(band[j-1],band[j],.037,.011,0xbdb3a1,14)
   }
   rod(point(t,0,-.039),point(t,0,.099),.066,0x312924,0,8)
 }
 for(const side of [-1,1]){
   for(let n=0;n<5;n++){
     const t=side*(.87+n*.0086)
     const curve=i=>{
       const a=i*Math.PI/7
       return point(t,1.18*Math.cos(a),.155+.209*Math.sin(a))
     }
     for(let j=0;j<14;j++)beam(curve(j),curve(j+1),.015,.016,n%2?0x775033:0x946238,2)
   }
   for(const s of [-1,1]){
     beam(point(.873*side,s,.309),point(.996*side,-s,.241),.014,.014,0x684330)
     beam(point(.869*side,s,.289),point(.981*side,s,.101),.013,.013,0x684330)
   }
   const end=point(.889*side,-.871,.041)
   rod(end,add(end,[-.028,-.136,.019]),.006,0x6f462b,1,5)
 }
}
// 吊り模型。薄い小口を残して外板を重ね、舳先に向かって船底を絞る。
function vessel(m,x,y,d,L,W,H){
 const {quad,beam}=m
 const point=(i,t)=>{
   const k=i/8,flare=1-.96*Math.pow(Math.abs(k),2.2)
   return [x+k*L/2,y+H*(.06+.54*Math.pow(Math.abs(k),3)+Math.abs(t)**2*.89),d+t*W*flare*.5]
 }
 for(let i=-8;i<8;i++){
   for(let j=-5;j<5;j++){
     const a=point(i,j/5),b=point(i+1,j/5)
     quad(a,b,point(i+1,(j+1)/5),point(i,(j+1)/5),[0x482311,0x5c2a16,0x72391d,0x582515,0x8d482d][j<0?-j-1:j],2)
   }
   for(const t of [-1,1]){
     beam(point(i,t),point(i+1,t),.019,.021,0x492113,2)
     beam(point(i,t*.96),point(i+1,t*.96),.021,.007,0xbc9053,2)
   }
 }
 for(const i of [-6,-3,0,3,6])beam(point(i,-.91),point(i,.91),.068,.014,0x90461c,2)
}
function gallery(m,g){
 const {quad,box,beam,rod,sign}=m
 sign([4.15,3.62,29.39],[8.32,3.62,29.39],1.67,trade)
 palmBoat(m,6.16,2.94,28.87)
 for(const h of [3.618,5.291]){
   rod([4.13,h,29.381],[8.344,h,29.381],.009,white,0,5)
   for(const x of [4.154,5.15,6.218,7.304,8.311])box(x,h,29.38,.031,.035,.023,iron,8)
 }
 box(6.28,3.111,29.362,4.214,.029,.043,honey,2)
 box(6.3,3.14,29.36,4.2,.031,.04,0xfbd7a1,4)
 // 香りのフラスコ。円板から張り出すアームと、首と下端を支える開いた環。
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const x=6.31+side*4.07,d=12.11+3.64*j
     box(x,4.18,d,.087,2.48,.87,0xdeb987,1)
     for(const h of [3.967,4.548]){
       const z=d+side*(h>4?-.024:-.244),X=x-side*.301
       const holder=(u,v,w=0)=>[X+side*u,h+v,z+side*w]
       rod(holder(.122,.037),holder(.287,.037),.006,0xc0b9ae,14,5,.006,false)
       rod(holder(.247,.037),holder(.261,.037),.064,0xb7b0a0,14,12)
       for(let k=0;k<4;k++){
         const a=holder(.246,.037+.044*Math.cos(tau*k/4),.044*Math.sin(tau*k/4))
         quad(add(a,[0,-.005,-.005]),add(a,[0,.005,-.005]),add(a,[0,.005,.005]),add(a,[0,-.005,.005]),0x6f706e,8)
       }
       for(const [v,r] of [[.114,.044],[-.068,.119]]){
         const a=side>0?0:Math.PI
         m.hoop(holder(0,v),r,.0041,a-2.89,a+2.89,12,0xc3b9b0,14)
         beam(holder(.13,.038),holder(r,v),.017,.006,0xc4b4a0,14)
       }
       for(let i=-4;i<4;i++){
         const radius=i=>.127*Math.sqrt(Math.max(.008,1-i*i/16))
         g.rod(holder(0,i*.03125),holder(0,(i+1)*.03125),radius(i),0xb7c6ce,15,12,radius(i+1),false)
       }
       g.rod(holder(0,.113),holder(0,.263),.037,0xdbe8f1,15,12,.033,false)
       rod(holder(0,.261),holder(0,.265),.033,0xe2eef4,14,12,.034,false)
       rod(holder(0,-.124),holder(0,-.103),.021,j%2?0xeee1b9:0xe3cb95,0,9,.049)
       for(let n=0;n<4;n++)box(X+.021*Math.sin(5*n),h-.101+.003*Math.sin(n),z+.033*Math.cos(n),.009,.004,.009,n%2?white:0xceb286,8)
       const i=j===0?(h>4?0:1):j===1&&h>4?2:j===3&&h>4?3:-1
       const panel=i<0?caption:[i%2*46+1,865+Math.floor(i/2)*78,43,73]
       const Y=h+.15
       box(x-side*.051,Y,d+.238*side,.011,.285,.277,0xbdbab3,14)
       sign([x-side*.058,Y-.141,d+.374*side],[x-side*.058,Y-.141,d+.102*side],.281,panel)
     }
   }
 }
 // 展示廊の縦長幕。紫と薄青の海中織りは戻り側の壁際。
 for(const [x,d] of [[4,14.4],[8.66,19.7],[8.66,23.22]]){
   for(let j=0;j<8;j++){
     const p=i=>[x+.043*Math.sin(i*2.25),2.99,d+i*.128]
     quad(p(j),p(j+1),add(p(j+1),[0,2.42,0]),add(p(j),[0,2.42,0]),j%2?0x62717d:0x515c6a,0)
   }
 }
 // 3階はトルクメニスタン館に面して舟・航海具・金工・工業製品。
 for(const d of [8.98,12.63,16.27,19.91,23.55])box(2.28,7.04,d,.11,2.47,.86,pale)
 const line=(a,b,r=.006,col=0x65462c)=>rod(a,b,r,col,0,5,r,false)
 for(const [d,y,sail] of [[10.58,6.12,false],[10.58,7.21,true],[14.6,6.57,false]]){
   // 模型の長軸は窓と平行。
   const swap=([u,h,z])=>[z,h,u]
   vessel({quad:(a,b,c,e,...args)=>quad(swap(a),swap(b),swap(c),swap(e),...args),beam:(a,b,...args)=>beam(swap(a),swap(b),...args)},d,y,2.55,1.34,.38,.25)
   const top=[2.54,y+.98,d-.08]
   rod([2.54,y+.12,d-.08],top,.017,oak)
   for(const k of [-1,1]){
     line(top,[2.54,y+.26,d+k*.6])
     line([2.54,y+.25,d+.43*k],[2.54,8.29,d+.43*k],.003)
   }
   if(sail){
     for(let i=0;i<10;i++){
       const p=(j,hem)=>{
         const v=j/10
         return [2.54+.14*Math.sin(v*Math.PI)*(hem?.3:1),y+(hem?.306+.11*v-.088*Math.sin(3.14*v):1.046-.555*v),d-.294+v*(hem?.82:.945)]
       }
       quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%2?0xffedbc:0xf9e6b8,0)
       line(p(i,1),p(i+1,1),.004,0xf1cd8f)
       if(!(i%2))line(p(i,0),p(i,1),.0017,0xc6ac78)
       line(p(i,0),p(i+1,0),.009)
     }
   }
   for(const k of [-1,1]){
     const rail=i=>{
       const t=i/5-1
       return [2.54+k*.172*(1.-.838*t*t),y+.318+.106*t*t,d+.586*t]
     }
     for(let i=0;i<=10;i++){
       const a=rail(i)
       if(i)line(rail(i-1),a,.007,0x622c16)
       line(add(a,[0,-.103,0]),a,.005)
     }
     if(!sail)continue
     for(const a of [-.23,-.204,-.18,.366,.389]){
       line([2.54+k*.15,y+.287,d+a],[2.54,y+.992,d-.084],.0025,0x4a2f1f)
     }
   }

 }
 // 木彫りのカヌーと上下反対向きの櫂。
 for(let i=0;i<12;i++){
   const p=(j,s)=>[2.53+s*.143*Math.sin(j*Math.PI/12),6.94+.13*((j-6)/6)**2,4.51+j*.242]
   const bottom=j=>[2.53,6.67+.383*((j-6)/6)**4,4.51+j*.242]
   for(const side of [-1,1]){
     quad(p(i,side),p(i+1,side),bottom(i+1),bottom(i),0x713f2a,2)
     beam(p(i,side),p(i+1,side),.029,.031,0x412920,2)
   }
 }
 for(const [h,s] of [[7.36,1],[7.71,-1]]){
   const p=t=>[2.53,h,5.99+t*s]
   rod(p(-1.34),p(1.33),.025,oak)
   beam(p(.92),p(1.38),.058,.135,oak)
   for(const z of [5.24,6.85])line([2.53,6.72,z],[2.53,8.28,z])
 }
 // 短刀、剣先、金属のポット。胴のくびれと注ぎ口を別々に作る。
 for(const d of [15.76,16.14]){
   const p=t=>[2.53,6.76-.068*t,d+.016*t*t]
   for(let j=0;j<5;j++)beam(p(j),p(j+1),.056,.081,0xc7bba5,8)
   line([2.3,6.858,d],[2.53,6.858,d],.014,iron)
   line([2.3,6.53,d+.2],[2.53,6.53,d+.2],.009,iron)
   rod(p(0),[2.53,6.93,d],.042,brass,8)
   rod([2.53,6.9,d-.07],[2.53,6.9,d+.07],.019,0xe3dac4,8)
 }
 box(2.28,7.04,17.19,.11,2.47,.989,pale)
 sign([2.345,6.64,15.92],[2.345,6.64,15.55],.54,caption)
 for(const [d,s] of [[16.91,.92],[17.53,.63]]){
   const radii=[.144,.142,.09,.093,.118,.053,.038,.003],p=(j,t=0)=>[2.51,6.01+j*.089*s,d+t*s]
   line([2.286,6.01+.268*s,d],p(3),.011,iron)
   for(let j=0;j<4;j++)rod(p(2.20+j*.25),p(2.25+j*.25),s*.099,0xa98a59,8,14,s*.099,false)
   for(let i=0;i<7;i++)rod(p(i),p(i+1),radii[i]*s,0x89633f,8,12,radii[i+1]*s,false)
   rod(p(3.4,.09),p(4.4,.21),.047*s,0x775237,8,9,.034*s)
   rod(p(4.4,.21),p(4.1,.36),.034*s,0x775237,8,9,.009*s)
   for(let i=0;i<6;i++){
     const handle=j=>p(2.59+1.6*Math.cos(Math.PI*j/6),-.1-.136*Math.sin(Math.PI*j/6))
     line(handle(i),handle(i+1),.012,brass)
   }
 }
 // 吊り下げられた工業製品。丸い外殻と前面の暗いシールド。
 const shell=[.126,.175,.191,.179,.126,.043]
 for(let i=0;i<5;i++)rod([2.53,7.14+i*.066,20.37],[2.53,7.206+i*.066,20.37],shell[i],i%2?0x1a499c:0xede4cd,8,18,shell[i+1])
 for(let i=0;i<10;i++){
   const p=(j,y)=>[2.53+.194*Math.cos((j-5)*.22),y,20.37+.194*Math.sin((j-5)*.22)]
   quad(p(i,7.24),p(i+1,7.24),p(i+1,7.35),p(i,7.35),0x242034,8)
 }
 line([2.53,7.47,20.37],[2.53,8.28,20.37])
 for(let i=0;i<2;i++){
   const h=7.25+.275*i
   for(let j=0;j<8;j++){
     const p=t=>[2.51,h+.14*(t/4-1)**2,15.48+t*.205]
     beam(p(j),p(j+1),.042,.045,i%2?0xbeb9a5:brass,8)
   }
   for(const i of [2,6]){
     const d=15.48+i*.205
     line([2.24,h+.033,d],[2.51,h+.033,d],.014,iron)
   }
   rod([2.51,h+.135,17.12],[2.51,h+.217,17.39],.039,iron,8)
 }
 for(const [h,d] of [[6.47,18.58],[7.43,18.58],[6.71,20.67],[7.37,22.31]]){
   rod([2.49,h,d],[2.57,h,d],.34,0xbba687,8,18,.32,false)
   for(let i=0;i<6;i++)beam([2.52,h,d],[2.52,h+.32*Math.cos(i*tau/6),d+.32*Math.sin(i*tau/6)],.047,.045,0xbab8ad,8)
   rod([2.48,h,d],[2.59,h,d],.069,iron,8,10)
   line([2.49,h+.32,d],[2.49,8.29,d])
 }
 // 3階奥。前板の縁に木蓋を掛ける背の高いガラスケースと、低い真珠のケース。
 sign([4.33,6.55,29.38],[8.28,6.55,29.38],1.66,pearl)
 for(let i=0;i<3;i++){
   const x=5.01+1.26*i,H=i===2?7.201:7.919
   box(x,6.202,28.94,1.151,.758,.736,0xdab580)
   box(x,6.606,28.94,1.18,.058,.749,pale,2)
   box(x,5.887,28.94,1.074,.129,.693,0x845a38)
   g.box(x,(H+6.63)*.5,28.94,1.18,H-6.63,.76,0xd3e4e8,5)
   for(const z of [28.56,29.32])for(const s of [-1,1]){
     box(x+.586*s,(H+6.63)*.5,z,.009,H-6.63,.009,0x537773,8)
     box(x+.518*s,6.655,z,.047,.055,.017,0xc4bbaa,14)
   }
   if(i!==2){
     box(x,H,28.94,1.208,.062,.784,0xa57d52,2)
     for(const u of [-.38,.0,.38])rod([x+u,H-.033,28.75],[x+u,H-.037,28.75],.037,0xfff2d7,4,8)
   }
   const card=(t,a)=>[x+t,6.639+.157*a,28.596+.061*a]
   quad(card(-.289,0),card(.289,0),card(.289,1),card(-.289,1),white,6,i===2?[959,790,959,1017,1020,1017,1020,790]:[190,861,396,861,396,787,190,787])
   if(i===2){
     // 紅布のひだと折り返し、中央の白い粒。
     const cloth=(t,v)=>{
       const a=t*tau/45,dx=Math.sin(a),dz=Math.cos(a)
       const reach=Math.pow(Math.abs(dx/.389)**6+Math.abs(dz/.272)**6,-1/6)
       const r=.106+v*(reach-.106-.139*Math.pow(Math.abs(dx),14)+.023*Math.sin(4*a+.61))
       const ripple=.5+.5*Math.sin(5*a+.75*v)
       const y=6.712+.014*Math.sin(7*a)-.056*v+.075*(1.-.54*v)*ripple**4
       return [x+r*dx,y,28.981+r*dz]
     }
     for(let j=0;j<45;j++){
       for(let k=0;k<4;k++)quad(cloth(j,k/4),cloth(j+1,k/4),cloth(j+1,(k+1)/4),cloth(j,(k+1)/4),[0xcc102e,0xec1433,0xf91f37,0xdc1336,0xbc0d29][j%5],0)
       const foot=t=>{const p=cloth(t,1);p[1]=6.636;return p}
       quad(foot(j),cloth(j,1),cloth(j+1,1),foot(j+1),0x9c0d22,0)
     }
     rod([x,6.636,28.97],[x,6.708,28.97],.109,0xf7dead,0,18,.128)
     for(let j=0;j<33;j++){
       const r=.0132*Math.sqrt(j),u=x+r*Math.sin(j*2.4),v=28.97+r*Math.cos(j*2.4)
       box(u,6.708,v,.012,.009,.011,j%2?0xffe4b7:0xfff7e2,0)
     }
     for(let j=-3;j<3;j++){
       const R=l=>.024*Math.sqrt(Math.max(.006,1-l*l/9))
       rod([x,6.733+j*.008,28.97],[x,6.741+j*.008,28.97],R(j),0xfffce7,8,12,R(j+1),false)
     }
   }else if(i===1){
     for(const [u,h,w,l] of [[-.362,7.197,.151,.247],[-.054,7.23,.118,.312],[.241,7.198,.158,.257],[-.237,7.121,.071,.106]]){
       const p=(j,r)=>{
         const a=j*tau/23
         return [x+u+w*r*Math.sin(a)*(.82+.3*Math.cos(a))-.022*r*Math.cos(a),h+r*l*(.5+.51*Math.cos(a)),29.027-.053*(1.-r*r)+.011*(j%2)]
       }
       for(let k=0;k<23;k++)for(let a=0;a<3;a++){
         const q=.36+.32*a
         const shade=[0x483828,0x786953,0x392f27,0xcac0a8,0x9c866b,0x57534b][(k*7+a*3+Math.round(3+u*5))%6]
         quad(p(k,q),p(k+1,q),p(k+1,a?.04+.32*a:0),p(k,a?.04+.32*a:0),shade,8)
       }
       line([x+u,h,29.024],[x+u,6.634,29.024],.004,0xc2bab0)
     }
     for(let j=-1;j<=1;j++){
       const z=28.811,h=6.933+.097*j
       rod([x-.259,h,z],[x-.082,h,z],.019,oak,2,7,.025)
       for(let i=0;i<6;i++){
         const p=t=>[x-.258-.037*t,h+.054*(t/6)**4,z]
         beam(p(i),p(i+1),.013,.031,0xbcb0a2,14)
       }
       line([x-.302,6.633,z],[x-.302,h,z],.003,0xaea394)
     }
     for(let j=-2;j<=2;j++){
       const a=[x+.238,6.877,28.85],b=[x+.238+j*.068,7.15-.029*j*j,28.85]
       beam(a,b,.027,.037,0xba935d,1)
       rod(add(b,diff(a,b),.29),b,.027,0x44311d,1,7,.023)
     }
     box(x+.24,6.891,28.85,.186,.149,.023,0xc19c6a)
     line([x+.24,6.638,28.85],[x+.24,6.883,28.85],.005,0xc1b6ab)
   }else{
     for(let j=-1;j<=1;j++){
       const u=x+j*.312,h=6.865+.151*Math.abs(j)
       rod([u,h,29],[u,h+.067,29],.079,oak,1,12,.123,false)
       line([u,6.634,29],[u,h,29],.005,iron)
       for(let l=-2;l<=2;l++)line([u+l*.024,h,28.937],[u+l*.024,h,29.063],.004)
     }
   }
 }
 // 太鼓・壺と窓際の吊り具
 for(const [d,h,r]of [[22.54,7.36,.42],[22.54,6.45,.35],[21.7,6.98,.17],[20.77,6.99,.21]]){
   rod([10.1,h,d],[9.84,h,d],r,oak,1,24)
   rod([9.84,h,d],[9.82,h,d],r*.944,0xe7d8c6,19,24)
   line([9.98,h+r,d],[9.98,8.28,d])
   for(let i=0;i<12;i++){
     const p=t=>[i%2?10.1:9.84,h+1.04*r*Math.cos(t*tau/12),d+1.04*r*Math.sin(t*tau/12)]
     const end=p(i+1);end[0]=i%2?9.84:10.1
     line(p(i),end,.009,0xe2ce9f)
     if(!i)for(const x of [9.831,10.102])m.hoop([x,h,d],r*.985,.018,0,tau,18,0xcfb78d,1,0)
   }
 }
 for(const d of [17.2,18,18.8]){
   const h=6.59+.32*Math.cos(4*d),rs=[.08,.167,.206,.114,.083,.108]
   for(let i=1;i<rs.length;i++)rod([10,h+i*.109,d],[10,h+(i+1)*.109,d],rs[i-1],0xd7ae7b,0,12,rs[i],false)
   line([10,h+.65,d],[10,8.29,d])
 }
 for(let i=0;i<16;i++){
   const p=t=>[10.11+.036*Math.cos(t*2.6),5.869,4.41+t*.207]
   sign(p(i+1),p(i),2.38,[(15-i)*31.875,311,31.875,470],0xffffff,7)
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
 box(6.32,1.154,23.46,4.06,2.172,.116,white,0)
 box(6.31,1.345,26.62,4.14,2.55,.129,white,0)
 // 6月の写真の木のカウンター、木の目隠し、2台の機器とポット。左端に端末。
 box(6.32,.533,25.87,3.71,.91,1.37,0xc29770)
 box(6.32,.138,25.866,3.722,.109,1.39,0x765337,2)
 for(let j=0;j<8;j++){
   const x=4.621+.473*j
   box(x,.566,25.181,.006,.783,.011,0x8d693f,1)
 }
 for(const x of [4.92,5.87,6.82,7.77])box(x,1.274,26.549,.006,2.422,.007,0x9f907b,0)
 box(6.33,1.946,26.549,4.018,.005,.007,0x9f907b,0)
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
   box(x,1.31,21.32,.124,2.56,4.58,white,3)
   box(x,1.31,25.96,.124,2.56,1.87,white,0)
   box(x,2.4,24.32,.13,.41,1.42,white,0)
 }
 box(3.22,1.32,25.55,2.14,2.53,.13,white,0)
 sign([8.437,1.24,23.13],[8.437,1.24,23.57],.26,cafeMenu)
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
   box(2.47,.277,d,.26,.416,.084,honey)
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
// 8月27日と29日の正面右、幕と待機ベルトの間にあるキャスター付きのジュース台。
// 4月の写真と時期を分ける。写真で読めない価格や札の文面は補わない。
function cart(m){
 const {box,quad,beam,rod,sign}=m
 const color=0xc7985d,trim=0xe6c083,black=0x242329
 for(const x of [8.73,10.144])for(const d of [-1.55,-1.003]){
   rod([x-.024,.06,d],[x+.024,.06,d],.042,black,8)
   rod([x,.089,d],[x,.132,d],.023,iron,8)
 }
 box(9.435,.575,-1.274,1.617,.92,.692,color)
 box(9.435,.125,-1.274,1.64,.025,.705,oak,2)
 box(9.435,1.048,-1.274,1.7,.039,.764,trim,2)
 // 戸側だけ円弧に張り出した小口。
 for(let j=0;j<12;j++){
   const edge=(i,h)=>[8.586-.245*Math.sin(i*Math.PI/12),h,-1.274-.381*Math.cos(i*Math.PI/12)]
   for(const h of [1.029,1.067])quad([8.586,h,-1.274],edge(j,h),edge(j+1,h),[8.586,h,-1.274],trim,2)
   quad(edge(j,1.029),edge(j,1.067),edge(j+1,1.067),edge(j+1,1.029),color)
 }
 for(const x of [8.668,10.203]){
   box(x,1.541,-1.604,.037,1.632,.038,trim)
   beam([x,1.5,-1.594],[x,2.249,-.727],.044,.034,trim)
   for(const s of [-1,1])beam([x,2.495,-1.33],[x,2.298,-1.33+s*.636],.033,.047,trim)
 }
 box(9.436,2.361,-1.604,1.57,.14,.044,trim,2)
 for(const s of [-1,1]){
   beam([9.436,2.501,-1.33],[9.436,2.302,-1.33+s*.643],1.596,.032,color,2)
 }
 // 深紅の飲料を入れた透明槽と黒い基台、左側の4本の金属容器。
 box(9.927,1.229,-1.298,.489,.328,.443,iron,8)
 for(let j=0;j<9;j++)box(9.927,1.14+j*.024,-1.524,.407,.009,.012,black,0)
 rod([9.932,1.395,-1.298],[9.932,1.725,-1.298],.207,0xcebca4,14,16)
 rod([9.932,1.414,-1.298],[9.932,1.641,-1.298],.211,0x772335,0,16)
 rod([9.932,1.726,-1.298],[9.932,1.749,-1.298],.218,0xc8c4bf,14,16)
 rod([9.932,1.475,-1.499],[9.932,1.475,-1.58],.027,black,8)
 rod([9.932,1.413,-1.58],[9.932,1.515,-1.58],.017,black,8)
 box(9.113,1.083,-1.312,.735,.024,.357,black,0)
 for(let j=0;j<4;j++){
   const x=8.883+j*.151,h=1.226+j*.075
   beam([x,1.096,-1.443],[x,h+.063,-1.443],.147,.089,black,0)
   rod([x,h-.107,-1.197],[x,h+.07,-1.369],.057,0xd7d5cf,14,10,.064)
   rod([x,h+.07,-1.368],[x,h+.102,-1.4],.069,black,8,10)
 }
 sign([8.827,.225,-1.623],[10.055,.225,-1.623],.663,cartPrint)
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
   const a=i*1024/18,b=(i+1)*1024/18,h=j*1024/6,k=(j+1)*1024/6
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

 const m=make(),g=make()
 hall(m,g);enclosure(m,g);gallery(m,g);cafe(m,g);lawn(m);lettering(m,letters)
 const ink=printing(),mat=finish(light,ink)
 mat.addEventListener('dispose',()=>ink.dispose())
 return [m.mesh(mat,'公開階・物販とカフェ・木組み'),g.mesh(finish(light,ink,true),'展示ケースと窓・手摺')]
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
 let previous,show=false
 function activate(){
   const near=assemble(light,letters)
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
   releaseChildren(parent,renderer)
   for(const [start,part] of savedPanes)src.set(part,start)
   savedPanes=null
   src.set(previous,first);previous=null;index.needsUpdate=true
 }
 return pos=>{
   const [u,d]=bahrainLocal(pos.x,pos.z)
   const distance=Math.hypot(Math.max(0,Math.abs(u-6.31)-6.5),Math.max(0,Math.abs(d-17.7)-17.7),Math.max(0,pos.y-13.8))
   if(!show&&distance<35){activate();show=true}
   else if(show&&distance>42){deactivate();show=false}
 }
}
