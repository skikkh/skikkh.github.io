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
 return {quad,box,beam,rod,sign,mesh,letter}
}
// 2階の地図と見出し、3階の真珠・海の織物、カフェの両のれん。
// 読めない解説は字群の濃淡のみ。航路や地名、展示番号を推作しない。
const trade=[0,0,660,307],pearl=[664,0,358,307],rug=[0,311,510,470],curtain=[514,311,504,470],exit=[0,788,180,68],caption=[190,787,206,74],cafeMenu=[410,786,176,74],welcome=[643,786,172,235],cartTab=[837,788,140,210],cartPrint=[94,869,244,148]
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
 rect(...trade,ivory)
 rect(24,21,224,266,'#d6c0b6')
 path([[26,48],[94,55],[88,87],[114,119],[104,153],[180,183],[206,153],[233,188],[192,227],[132,230],[84,172]],'#e8e7e3')
 text('تلاقي البحار',457,42,179,26);text('Connecting Seas',457,75,203,29);text('海をつなぐ',457,102,147,21)
 for(const x of [266,515]){rows(x,128,15,121);rows(x,194,12,121);rows(x,245,9,121)}
 rect(398,132,103,101,'#cdaf97')
 path([[401,201],[431,223],[484,216],[499,187],[469,196]],'#60493a')
 path([[437,200],[452,145],[457,200]],'#e1d1b9');rows(411,245,7,78)
 rect(...pearl,'#ecd7b8')
 text('真珠の遺産',848,36,119,18);text('Pearling Legacies',858,57,146,18)
 rows(803,80,12,192);rows(803,138,10,192)
 path([[665,115],[706,130],[738,207],[805,223],[846,249],[930,212],[958,223],[905,265],[814,296],[770,261],[712,219],[665,205]],'#f0e8d9')
 for(let i=0;i<170;i++){const x=r()*170;rect(715+x,205+Math.sin(x/63)*46+r()*23,2,2,'#bc7454')}
 rect(...rug,'#352847')
 for(let i=0;i<9;i++)rect(4+i*57,311,18+r()*17,470,'rgba(146,164,192,.17)')
 for(let i=0;i<13000;i++){
   const x=r()*510,y=310+r()*467
   const a=(x-258)/163,b=(y-511)/127,q=a*a+b*b
   if((q<1&&q>.84&&b<.1)||(q<.86&&b<.1&&b>-.23+.08*Math.sin(x/32))||Math.abs(y-707-17*Math.cos(x/42))<9)rect(x,y,1.5,5,'#ecc78f')
 }
 for(let i=0;i<37;i++){
   const x=21+r()*464,y=339+r()*299
   path([[x,y],[x+10,y-4],[x+16,y],[x+10,y+5],[x,y],[x-4,y-4],[x-4,y+4],[x,y]],'#e6c694',1.7)
 }
 for(let i=0;i<23;i++){
   let x=r()*503,y=743
   for(let j=0;j<12;j++){
     const u=x+r()*10-5,v=y-r()*19
     path([[x,y],[u,v],[u+14*r(),v-13]],'#edd4a1',2);x=u;y=v
   }
 }
 rect(...curtain,'#222039')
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
 rect(...cartTab,'#a1d4e8')
 for(const [x,y,n,w] of [[874,803,2,65],[893,820,2,29],[866,839,3,82],[877,861,1,62],[865,880,4,84],[874,911,3,67],[864,935,2,87]]){
   rows(x,y,n,w)
 }
 for(let i=0;i<4;i++)path([[117,1005-i*7],[137,985-i*9],[213,987-i*11],[314,946-i*8]],ink,4)
 for(let i=0;i<11;i++){
   const x=134+i*15,y=931-i*4+10*Math.sin(i*2.1)
   path([[x,y],[x+8,y-13],[x+10,y+11],[x+4,y+18]],ink,5)
 }
 const map=new T.CanvasTexture(board);map.anisotropy=4
 return map
}
function finish(light,ink,glass=false){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:glass,depthWrite:!glass,
   uniforms:{...light.uniforms,bahrainInk:{value:ink}},
   vertexShader:`
     attribute vec4 finish;
     varying vec3 P,Q;
     varying vec4 shade34;
     varying vec2 panel;
     void main(){
       P=(modelMatrix*vec4(position,1.)).xyz;
       Q=position;panel=uv;shade34=finish;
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
       if(k==1.||k==2.){
         vec2 fiber=face.yx;
         if(k==2.)fiber=face.xy;
         vec3 plank=texture2D(wood,fiber*vec2(.237,.693)).rgb;
         float seam=abs(N.y)>.69?fillet(face.x/.91,.0015)+fillet(face.y/1.82,.0013):0.;
         colour*=vec3(.795)+.43*plank+.113*(grit.r-.5)-.19*seam;
         colour+=vec3(.095,.069,.042)*pool*step(2.21,side);
         colour*=1.-.24*exp(-edge*6.)*exp(-floorDist*4.);
       }else if(k==3.){
         // 織目と投影の明暗。4月の映像54.988秒で見える葉脈の輪郭を静止させる。
         float hem=fillet((Q.z-.29)/1.82,.006);
         vec2 p=vec2((Q.z-13.7)*.137,(Q.y-3.18)*.21);
         float a=atan(p.y+.54,p.x+.94),r=length(p+vec2(.94,.54));
         float veins=smoothstep(.49,.57,abs(cos(a*40.+r*2.4)))*smoothstep(.12,.5,r)*(1.-smoothstep(1.1,1.46,r));
         float weave=fillet(y*153.,.09)+fillet(Q.z*128.,.09);
         float shadeCast34=exp(-abs(side-2.12)*3.)*.09+.12*exp(-floorDist*3.);
         colour=base*(.961+.035*grit.r-.155*hem-.08*weave-shadeCast34);
         // 側廊のガラス越しに見た架構の陰と、袖幕に届く映像の光。
         float plies=fillet((Q.z-.29)/1.82,.034);
         float ribs=fillet((Q.z-.33-y*.47)/3.64,.025);
         float crossbar=fillet((Q.y-.17)/2.835,.027);
         float projected=smoothstep(4.,7.,Q.z)*(1.-smoothstep(19.,24.,Q.z));
         float streak=.96+.04*cos(Q.z*13.3);
         float pattern=veins*streak*projected;
         colour*=1.-.091*projected*min(1.,plies+.67*ribs+.91*crossbar);
         colour+=vec3(.143,.13,.103)*pattern+.1*smoothstep(5.,10.4,y);
         colour*=mix(vec3(1.),vec3(.974,.874,.744),e);
       }else if(k==4.){
         colour=base*vec3(1.6,1.48,1.23);
       }else if(k==5.){
         colour=mix(base*vec3(.807,.889,.926),vec3(1.,.824,.57),gleam);
         opacity=.12+.34*gleam+.04*pool;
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
         colour*=1.-.25*exp(-edge*6.);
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
         colour*=mix(1.,.34,e);
       }else if(k==11.){
         colour=base*(.91+.22*grit.r)*mix(vec3(1.),vec3(.46,.31,.21),e);
       }else if(k==14.){
         vec3 ray34=reflect(-V,normalize(cross(dFdx(P),dFdy(P))));
         float room34=.236+.48*abs(ray34.y)+.17*cos(5.4*ray34.x);
         colour=base*(room34+.32*gleam)+vec3(1.36,1.21,.874)*pow(max(0.,dot(ray34,normalize(vec3(.32,.7,.41)))),19.);
       }else if(k==13.){
         colour=mix(vec3(.795,.801,.794),vec3(2.54,2.27,1.62),e);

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
     if(!across)tread((l+r)/2,y-.039,z-run*.501,r-l-.07,.015,.008,0xf4cf8a,4)
   }
   for(const s of [l,r]){
     const p=at(s,h+.91,a),q=at(s,H+.91,b)
     beam(at(s,h+.33,a),at(s,H+.33,b),.086,1.16,wood)
     rod(p,q,.039,pale)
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
   deck(2.09,4.29,start,25.62,y)
   deck(8.34,10.54,start,25.62,y)
   deck(2.09,10.54,25.62,29.48,y)
   deck(8.34,10.45,29.48,35.25,y)
   deck(3.17,4.76,32.52,35.25,y-(y===2.94?1.429:1.44))
 }
 deck(4.29,8.34,24.85,25.62,2.94)
 deck(4.29,8.34,8.56,10.99,2.94)
 deck(4.29,8.34,1.91,3.91,5.82)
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
   // 公式VRで隣廊から見える膜の縦枠と、中段の細い笠木。
   for(let d=11.02;d<19.17;d+=1.82){
     box(x,1.36,d,.146,2.58,.109,pale)
     box(x,1.36,d-.067,.094,2.58,.037,honey)
   }
   for(let d=11.02;d<25.57;d+=1.82){
     box(x,5.52,d,.103,5.56,.085,pale)
   }
   for(const y of [2.94,5.82,8.48]){
     box(x,y-.18,13.51,.16,.36,24.35,white,0)
   }
 }
 // 桁下、天井膜の間接光と横梁
 for(const [a,b] of [[2,4.23],[8.38,10.6]]){
   for(const y of [2.6,5.46,8.29]){
     const d=y<3&&a<5?4.01:.19
     box((a+b)/2,y,(29.49+d)/2,b-a,.061,29.49-d,white,0)
   }
 }
 for(const y of [5.46,8.26]){
   for(const x of [4.36,6.31,8.24]){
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
         box(x,y-.123,d+.44,.27,.16,.32,0x4a4845,0)
         const s=x<6?1:-1
         rod([x+s*.13,y-.13,d+.44],[x+s*.18,y-.13,d+.44],.047,0xb4e1fa,4)
       }
     }
   }
 }
}
// 葉柄を束ねた漁船と吊り模型。同じ船体の縁を左右の舷側で共有する。
function vessel(m,x,y,d,L,W,H,palm){
 const {quad,rod,beam}=m
 const point=(i,t)=>{
   const k=i/6,flare=1-.9*k*k
   return [x+k*L/2,y+H*(.06+.39*k*k+Math.abs(t)**2*.68),d+t*W*flare*.5]
 }
 const n=palm?10:4
 for(let i=-6;i<6;i++){
   for(let j=-n;j<n;j++){
     const a=point(i,j/n),b=point(i+1,j/n)
     quad(a,b,point(i+1,(j+1)/n),point(i,(j+1)/n),palm?[0xb48447,0xc49657,0x956230,0xd5ac6a][(j+n)%4]:oak,2)
     if(palm&&Math.abs(j)%2===0)beam(a,b,.017,.015,honey,2)
   }
   for(const t of [-1,1])beam(point(i,t),point(i+1,t),palm?.052:.018,palm?.04:.026,palm?oak:0x4b2518,2)
 }
 for(const i of [-5,-3,0,3,5]){
   beam(point(i,-1),point(i,1),L*.019,H*.11,0x67432c)
   if(palm)for(let j=-4;j<4;j++)beam(add(point(i,j/4),[0,-.012,0]),add(point(i,(j+1)/4),[0,-.012,0]),.026,.035,0x68432a)
 }
}
function gallery(m,g){
 const {quad,box,beam,rod,sign}=m
 sign([4.15,3.62,29.39],[8.32,3.62,29.39],1.67,trade)
 vessel(m,6.16,2.969,28.87,3.64,.79,.46,true)
 box(6.3,3.14,29.36,4.2,.031,.04,0xfbd7a1,4)
 // 香りのフラスコ。首を寝かせず丸い胴と細い開口を別にする。
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const x=6.31+side*4.07,d=12.11+3.64*j
     box(x,4.18,d,.087,2.48,.87,pale)
     for(const h of [3.94,4.63]){
       const z=d+(h>4?.14:-.15),X=x-side*.209
       rod([x,h+.118,z],[X,h+.118,z],.012,iron,8)
       rod([x,h+.118,z],[x-side*.064,h+.118,z],.072,0x99968d,8)
       for(let i=-3;i<3;i++){
         const radius=i=>.126*Math.sqrt(Math.max(.008,1-i*i/9))
         g.rod([X,h+i*.041,z],[X,h+(i+1)*.041,z],radius(i),0xc5dcea,5,10,radius(i+1),false)
       }
       g.rod([X,h+.112,z],[X,h+.286,z],.037,0xdbe8f1,5,10,.031,false)
       rod([X,h+.284,z],[X,h+.29,z],.036,0xe2eef4,8,10,.035,false)
       rod([X,h-.098,z],[X,h-.082,z],.061,[0xceb794,0x49627a,0x926739,0x393332][j],8)
       sign([x-side*.05,h,z+.06*side],[x-side*.05,h,z+.275*side],.1,caption)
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
   vessel({quad:(a,b,c,e,...args)=>quad(swap(a),swap(b),swap(c),swap(e),...args),beam:(a,b,...args)=>beam(swap(a),swap(b),...args)},d,y,2.55,1.34,.38,.26,false)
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
         return [2.54+.14*Math.sin(v*Math.PI)*(hem?.3:1),y+(hem?.368+.105*v:.993-.51*v),d-.17+v*(hem?.713:.89)]
       }
       quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),0xf5e3ac,0)
       line(p(i,0),p(i+1,0),.009)
     }
   }
   for(const k of [-1,1]){
     for(let i=0;i<8;i++){
       const a=i*.136-.54
       rod([2.54+k*.134,y+.189,d+a],[2.54+k*.134,y+.241,d+a],.006,oak,1,5)
     }
     line([2.54+k*.134,y+.242,d-.55],[2.54+k*.134,y+.242,d+.47])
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
 // 奥の真珠採取展示。透明ケースとふるい、貝殻、赤い布の中央の一粒。
 sign([4.33,6.64,29.38],[8.28,6.64,29.38],1.56,pearl)
 for(let i=0;i<3;i++){
   const x=5.01+1.26*i
   box(x,6.206,28.94,1.18,.77,.74,pale)
   box(x,6.61,28.94,1.15,.041,.72,white,0)
   g.box(x,6.99,28.94,1.18,.78,.76,0xd3e4e8,5)
   sign([x-.46,6.39,28.56],[x+.46,6.39,28.56],.181,caption)
   if(i===2){
     for(let j=0;j<14;j++){
       const p=t=>[x+.357*Math.sin(t*tau/14),6.68+.053*(t%2),28.94+.305*Math.cos(t*tau/14)]
       quad(p(j),p(j+1),[x,6.73,28.94],[x,6.73,28.94],0xc71c3d,0)
     }
     rod([x,6.73,28.94],[x,6.763,28.94],.042,0xfff3d7,8,12,.02)
   }else for(let j=-1;j<=1;j++){
     const u=x+j*.311
     if(!i){
       rod([u,6.66,29],[u,6.736,29],.103,oak,1,12,.141,false)
       for(let l=-2;l<=2;l++)line([u+l*.04,6.69,28.914],[u+l*.04,6.69,29.086])
     }else{
       const h=6.94+.07*Math.cos(j*3)
       for(let l=-4;l<4;l++){
         const p=t=>[u+.146*Math.sin(t*.305),h+.266*Math.cos(t*.305),29.03-.018*(t%2)]
         quad([u,h,29.04],p(l),p(l+1),[u,h,29.04],l%2?0xa19782:0xeadbc5,8)
       }
       line([u,h,29.04],[u,6.64,29.04])
       const d=28.73+j*.087
       beam([x-.492,6.766,d],[x-.177,6.766,d],.044,.028,0x736554,8)
       beam([x-.492,6.766,d],[x-.556,6.784,d],.038,.024,0x89795d,8)
       line([x-.302,6.628,d],[x-.302,6.766,d],.005,0xa6926e)
       line([x+.162,6.659,d],[x+.38,6.94-.05*j,d],.009,0x8f7958)
       rod([x+.38,6.94-.05*j,d],[x+.42,6.997-.05*j,d],.055,0x4a372a,1,8,.032)
     }
   }
 }
 // 太鼓・壺と窓際の吊り具
 for(const [d,h,r]of [[22.54,7.36,.42],[22.54,6.45,.35],[21.7,6.98,.17],[20.77,6.99,.21]]){
   rod([10.1,h,d],[9.84,h,d],r,oak,1,24)
   rod([9.84,h,d],[9.82,h,d],r*.944,0xded0b6,0,24)
   line([9.98,h+r,d],[9.98,8.28,d])
   for(let i=0;i<12;i++){
     const p=t=>[i%2?10.1:9.84,h+1.04*r*Math.cos(t*tau/12),d+1.04*r*Math.sin(t*tau/12)]
     const end=p(i+1);end[0]=i%2?9.84:10.1
     line(p(i),end,.009,0xe2ce9f)
     for(const x of [9.831,10.102]){
       const rim=t=>[x,h+r*.986*Math.cos(t*tau/12),d+r*.986*Math.sin(t*tau/12)]
       line(rim(i),rim(i+1),.014,0xcfb78d)
     }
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
 for(const [i,d]of bahrainShop.entries()){
   box(10.22,1.27,d,.124,2.39,1.31,wood)
   box(10.05,.51,d,.45,.86,1.33,wood)
   for(let j=0;j<4;j++){
     box(9.81,.21+j*.2,d,.042,.191,1.278,j%2?pale:wood,2)
     rod([9.775,.245+j*.2,d],[9.8,.245+j*.2,d],.018,iron,8)
   }
   for(const y of [.95,1.48,2.05]){
     box(10,y,d,.51,.046,1.37,pale)
     box(9.8,y-.03,d,.028,.014,1.27,0xffc880,4)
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
       continue
     }
     if(i===1&&y<2){
       for(const k of [-1,1]){
         const z=d+k*.307
         const c=k===1?0x494448:0xf1e6cf
         rod([9.961,y+.024,z],[9.961,y+.077,z],.058,c,0,14,.105,false)
         rod([9.961,y+.076,z],[9.961,y+.087,z],.105,c,0,14,.109,false)
         rod([9.961,y+.025,z],[9.961,y+.03,z],.058,c,0,14)
       }
       continue
     }
     if(y<1&&!(i%2)){
       // 卓上の小舟と白い帆
       beam([9.94,1,d-.21],[9.94,1,d+.21],.12,.062,oak)
       quad([9.94,1.05,d-.19],[9.94,1.05,d+.16],[9.94,1.29,d-.054],[9.94,1.29,d-.054],white)
       rod([9.94,1,d-.054],[9.94,1.32,d-.054],.006,oak)
     }
     for(let j=-2;j<=2;j++){
       if(y<1&&!(i%2)&&Math.abs(j)<2)continue
       const k=(i+j+4)%5,z=d+j*.252,c=[0xd1ac39,0x234455,0xe8e2cc,0x2f353b,0x81beb3][k]
       if(k===0||k===4){
         // 袋の口と折り返し・バーレーン王国の印刷飾り
         box(9.96,y+.287,z,.091,.013,.213,k===0?0xb28b2b:0x508a80,0)
         for(const dx of [-.028,.028]){
           rod([9.913,y+.15,z+dx],[9.909,y+.15,z+dx],.026,k===0?0xe5d4a8:0x314252,0,8)
         }
         box(9.96,y+.16,z,.086,.263,.21,c,0)
         for(let s of [-1,1])rod([9.94,y+.27,z+s*.05],[9.94,y+.368,z+s*.05],.006,c,0,5)
         rod([9.94,y+.368,z-.05],[9.94,y+.368,z+.05],.006,c,0,5)
       }else{
         for(let l=0;l<3;l++)box(9.96,y+.052+.054*l,z,.188,.05,.203,l===1?white:c,0)
       }
       sign([9.803,y+.024,z-.041],[9.803,y+.024,z+.041],.049,caption)
     }
   }
 }
 box(6.32,1.154,23.46,4.06,2.172,.116,white,0)
 box(6.31,1.345,26.62,4.14,2.55,.129,white,0)
 // 6月の写真の木のカウンター、木の目隠し、2台の機器とポット。左端に端末。
 box(6.32,.533,25.87,3.71,.91,1.37,wood)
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
   box(x,1.31,21.32,.124,2.56,4.58,white,0)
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
 for(const d of bahrainTables){
   box(2.47,.277,d,.26,.416,.084,honey)
   box(2.731,.309,d,.52,.048,.067,iron,8)
   rod([2.98,.3,d],[2.98,.796,d],.038,iron,8)
   rod([2.98,.795,d],[2.98,.842,d],.343,wood,2,22)
   // 丸机の中央にあるメニューの小さなシール。実写にあるコード部分だけを縮小。
   quad([2.949,.844,d+.03],[3.011,.844,d+.03],[3.011,.844,d-.03],[2.949,.844,d-.03],0xffffff,6,[418,838,467,838,467,790,418,790])
   rod([3.367,.51,d],[3.367,.547,d],.179,pale,1,16)
   for(let i=0;i<3;i++){
     const v=Math.cos(i*tau/3),w=Math.sin(i*tau/3)
     rod([3.367+.177*v,.081,d+.177*w],[3.367+.145*v,.517,d+.145*w],.018,honey)
   }
   rod([3.54,.526,d],[3.54,1.09,d],.023,honey)
   for(const y of [.647,.802])rod([3.54,y,d],[3.54,y+.011,d],.026,0x223d66,0)
   for(let i=0;i<11;i++)rod([3.54,.661+i*.013,d],[3.54,.667+i*.013,d],.028,white,0,6)
   for(let i=0;i<44;i++){
     const p=j=>[3.545+.012*(j%2),1.09+.139*Math.cos(j*tau/44),d+.139*Math.sin(j*tau/44)]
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
   quad([l,.042,a],[r,.042,a],[R,.042,b],[L,.042,b],0x879846,10)
 }
 turf(-3.33,3.85,21.16,21.22,19.43,27.86)
 turf(3.85,17.07,19.43,27.86,16.23,27.86)
 turf(17.07,25.74,16.23,27.86,14.13,27.86)
 turf(25.74,33.9,14.13,16.86,12.15,16.21)
 // 三つの四角い明縁と土。幹群の中心の周囲だけに限る。
 for(const [x,d] of [[20.06,22.96],[23.34,21.49],[25.96,23.63]]){
   const a=[.994,.108],b=[-.108,.994]
   const p=(j,k,h)=>[x+j*a[0]+k*b[0],h,d+j*a[1]+k*b[1]]
   quad(p(-1,-1,.058),p(1,-1,.058),p(1,1,.058),p(-1,1,.058),0x7d5f48,10)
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
       vec3 metal34=mix(vec3(.13,.092,.061),vec3(.749,.699,.62),1.-smoothstep(.005,.01,bore34));
       result=mix(result+vec3(1.,.84,.63)*light34*(.4+.7*base),metal34,join34);
     }
   }`).replace('fixtures=facadeLight(P,n,view,base,sampleGrit);',`fixtures=facadeLight(P,n,view,base,sampleGrit);
   if(building==71.){
     vec2 rel=P.xz-vec2(110.23012,178.87381);
     float across=abs(dot(rel,vec2(.745005,-.667059))-6.31);
     float deep=-dot(rel,vec2(.667059,.745005));
     if(across>4.03&&deep>.25&&deep<34.97){
       float pool34=.49+.71*max(-n.y,0.)+.32*exp(-.16*P.y);
       float bays=.69+.31*cos(3.452*(deep-.34));
       fixtures=mix(fixtures,vec3(1.,.62,.318)*(.21+base)*pool34*bays,.83);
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
