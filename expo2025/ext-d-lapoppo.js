// らぽっぽファーム（18-1）の前の横幕と、横幕を張った花壇の箱。ぼやけた写真を貼っていた12面を、木目の布、輪郭の字、線で描いた野菜と鳥で作り直す。
// 字と絵の位置は、来場者の写真3枚（撮影者3人。2025年4月19日、5月4日、秋）を正面へ直して測った。横幕の全長と位置は元の形による。
import * as T from './lib/three.module.min.js'
import {record,plate,outline,glyphLoops} from './ext-l-ink.js'
// a=西の下の角、b=東の下の角（通り側の面）。D=奥行き
export const BANNER={a:[-38.114,-148.143],b:[-29.726,-147.427],W:8.418,D:.879,top:.735,foot:.045,H:.74}
// 線の絵。1目盛りは約1.05mm。[横幕の左端からの位置m, 幅m]
export const ART=[[.45,1.25],[2.2,.85],[3.55,.75],[7.55,.60]],PX=1280,UNIT=.00104959
export function drawArt(c){
 let s=11;const rnd=()=>{s=s*16807%2147483647;return s/2147483647}
 let bold=1.25
 const line=(d,w=3.2,a=1)=>{c.globalAlpha=a;c.lineWidth=w*bold;c.stroke(new Path2D(d))},dash=(x,y,X,Y,w=2,a=.8)=>{c.globalAlpha=a;c.lineWidth=w*1.3;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 const mix=(a,b,t)=>a+(b-a)*t,at=(q,t)=>{const n=q.length-1,i=Math.min(n-1,Math.floor(t*n)),f=t*n-i;return [mix(q[i][0],q[i+1][0],f),mix(q[i][1],q[i+1][1],f)]}
 // 2本の縁 A と B の間を、縁に沿う短い線で埋める。f は A から B へ t の所の濃さ
 const hatch=(A,B,n,m,f,w=2)=>{for(let i=0;i<n;i++){const t=(i+rnd()*.8)/n;for(let j=0;j<m;j++){const u=(j+rnd()*.5)/m,d=f(t,u);if(rnd()>d)continue;const p=at(A,u),q=at(B,u),r=at(A,Math.min(1,u+.75/m)),z=at(B,Math.min(1,u+.75/m));dash(mix(p[0],q[0],t),mix(p[1],q[1],t),mix(r[0],z[0],t),mix(r[1],z[1],t),w,.45+.5*rnd())}}}
 const piece=(i,work)=>{c.save();c.setTransform(1,0,0,1,0,0);const x=ART.slice(0,i).reduce((a,q)=>a+q[1],0)*PX;c.beginPath();c.rect(x,0,ART[i][1]*PX,.5*PX);c.clip();c.translate(x,0);c.scale(UNIT*PX,UNIT*PX);work();c.restore()}
 c.strokeStyle='#fff';c.fillStyle='#fff';c.lineCap=c.lineJoin='round'
 piece(0,()=>{ // さつまいも。端を切った1本と、輪切り2枚
  const top=[[55,175],[130,150],[220,115],[330,85],[450,70],[560,62]],low=[[55,175],[100,215],[160,290],[250,375],[350,430],[470,450],[620,436]]
  line('M55 175C130 150 220 110 330 85C420 68 510 62 590 62');line('M55 175C90 200 120 250 160 290C230 365 330 445 470 450C560 452 680 440 745 405')
  line('M450 235C445 150 510 62 590 62C630 64 655 78 672 95',4);line('M450 235C452 290 500 360 560 405C600 432 660 435 745 405',4)
  // 皮の筋と、輪になった節
  hatch(top,low,46,13,(t,u)=>.22+1.5*Math.abs(t-.40)**1.1)
  for(const u of[.16,.30,.44,.56,.68]){const p=at(top,u),q=at(low,u);for(let k=0;k<14;k++){const t=k/14;if(rnd()<.35)continue;const b=t=>p[0]+(q[0]-p[0])*t+22*Math.sin(Math.PI*t);dash(b(t),mix(p[1],q[1],t),b(t+.05),mix(p[1],q[1],t+.05),3,.7)}}
  // 切り口の縁の内側
  for(let k=0;k<70;k++){const a=rnd()*6.283,r=.80+.14*rnd(),x=585+130*r*Math.cos(a)+(Math.sin(a)>0?35*Math.sin(a):0),y=245+180*r*Math.sin(a);if(x<625)dash(x,y,x+6*Math.cos(a),y+9*Math.sin(a),2,.55)}
  line('M640 190C635 130 690 78 745 78C830 82 890 140 912 185',4);line('M672 95C630 120 600 170 598 225C600 290 670 370 740 405C790 432 830 430 895 385',4);line('M640 190C650 250 730 370 850 375C865 375 878 372 885 365')
  hatch([[620,150],[598,225],[640,320],[740,405],[820,428],[895,385]],[[640,170],[640,195],[680,285],[770,360],[830,374],[885,368]],7,40,()=>.86,2.6)
  for(let k=0;k<80;k++){const a=rnd()*6.283,r=.72+.2*rnd(),x=768+128*r*Math.cos(a)+40*Math.sin(a),y=226+146*r*Math.sin(a);dash(x,y,x+7*Math.cos(a),y+8*Math.sin(a),2,.5)}
  line('M865 250C880 205 930 182 985 182C1060 185 1130 235 1138 300C1135 350 1080 378 1010 378C950 375 890 330 865 290Z',4);line('M862 255C858 340 900 400 960 425C1010 438 1070 432 1110 395C1130 375 1140 340 1138 300',4)
  hatch([[863,290],[885,370],[960,425],[1030,432],[1100,402],[1137,330]],[[870,300],[905,345],[975,374],[1030,378],[1090,362],[1132,325]],6,34,()=>.88,2.6)
  for(let k=0;k<60;k++){const a=rnd()*6.283,r=.74+.18*rnd(),x=1002+130*r*Math.cos(a),y=280+94*r*Math.sin(a);dash(x,y,x+7*Math.cos(a),y+7*Math.sin(a),2,.5)}
 })
 piece(1,()=>{c.translate(-1190,0) // いちご。1粒と、半分に切った1粒
  const left=new Path2D('M1400 85C1340 85 1310 115 1295 170C1275 240 1235 300 1232 370C1232 420 1270 450 1310 452C1400 452 1520 452 1600 440C1650 430 1675 395 1672 365C1665 345 1630 325 1600 305C1560 270 1535 220 1535 140C1500 95 1440 82 1400 85Z')
  c.save();c.clip(left);for(let r=0;r<15;r++)for(let k=0;k<18;k++){const x=1238+k*27+(r%2)*13+3*rnd(),y=106+r*25+3*rnd();c.globalAlpha=.8;c.beginPath();c.ellipse(x,y,6.5,3.2,-.35,0,6.3);c.fill();if(y>330)dash(x+8,y+9,x+17,y+8,2,.6)}c.restore();c.globalAlpha=1
  line('M1520 125C1480 95 1440 82 1400 85C1340 85 1310 115 1295 170C1275 240 1235 300 1232 370C1232 420 1270 450 1310 452C1400 452 1520 452 1600 440C1650 430 1675 395 1672 365')
  line('M1535 140C1530 200 1545 260 1590 300C1650 345 1720 380 1780 430C1820 460 1860 462 1895 440C1930 410 1932 380 1925 330C1915 270 1912 200 1895 130C1880 90 1830 75 1775 72C1740 75 1700 95 1670 110',4)
  line('M1650 130C1640 195 1690 250 1685 275C1685 310 1650 322 1620 315C1590 300 1565 255 1558 215',2.6);line('M1662 130C1660 200 1700 275 1750 330C1790 370 1800 385 1812 402C1832 432 1872 430 1890 400C1900 370 1880 300 1860 240C1850 200 1830 150 1790 120',2.6)
  for(let k=0;k<46;k++){const t=rnd(),x=1690+130*t+60*rnd(),y=130+250*t+30*rnd();dash(x,y,x+8+8*rnd(),y+14+10*rnd(),2.4,.75)}
  for(let k=0;k<26;k++){const t=rnd();dash(1868+34*t+8*rnd(),130+260*t,1890+26*t,122+262*t,2.2,.7)}
  for(const [x,y,a,b]of[[1508,72,1580,95],[1560,88,1600,80],[1605,70,1640,85],[1700,48,1670,80],[1750,40,1700,75],[1530,138,1580,120],[1592,152,1615,120],[1640,160,1650,125],[1715,130,1690,105]])line(`M1660 108Q${a} ${b} ${x} ${y}Q${a+14} ${b+16} 1655 118`,2.6)
  line('M1752 16C1766 28 1772 45 1775 66M1766 12C1780 28 1786 46 1789 68M1752 16L1766 12M1700 62C1725 48 1750 46 1772 50',2.8)
 })
 piece(2,()=>{ // りんご。半分に切った1個と、葉の付いた1個
  line('M250 140C220 110 170 115 135 150C90 200 65 270 65 330C70 380 110 420 160 440C210 455 280 455 330 430C350 420 365 405 375 395',4)
  line('M225 150C215 210 190 240 175 262M160 312C142 345 140 380 162 425M330 345C300 380 260 410 228 437M225 150C240 158 255 150 272 142C285 140 295 140 305 142');line('M246 140C252 110 254 85 248 62M258 138C264 110 266 85 260 58M248 62L260 58',2.6)
  c.globalAlpha=.95;for(const [x,y,r]of[[158,284,.2],[202,286,-.15]]){c.beginPath();c.ellipse(x,y,17,29,r,0,6.3);c.fill()}
  hatch([[228,437],[262,412],[300,378],[330,345]],[[262,446],[300,440],[340,424],[372,396]],7,9,()=>.7)
  line('M455 115C420 100 370 100 330 125C290 160 282 220 300 280C315 330 340 360 365 390C385 420 410 440 440 438C490 435 530 442 570 440C610 420 630 380 640 340C660 280 655 220 635 170C610 120 540 95 490 102C470 105 460 112 455 118',4)
  hatch([[505,112],[552,160],[572,240],[560,340],[520,425]],[[545,110],[622,170],[648,250],[632,350],[575,436]],13,15,(t)=>.25+.6*t)
  hatch([[330,130],[380,108],[440,118],[500,112],[560,120]],[[345,150],[390,130],[445,142],[500,136],[545,140]],5,12,()=>.6);hatch([[430,434],[490,430],[560,436]],[[450,405],[500,400],[570,400]],6,9,t=>.8-.6*t)
  for(let k=0;k<16;k++){const x=345+150*rnd(),y=190+170*rnd();dash(x,y,x+2,y+9,2,.5)}
  line('M450 128C450 100 456 70 459 47M463 126C464 100 470 70 472 44M459 47L472 44',2.8);line('M290 60C320 20 370 5 420 15C440 25 455 40 462 50C430 75 380 90 340 80C320 75 305 70 290 60M290 60C340 42 400 40 462 50',2.8)
  for(const x of[320,345,370,395,420])line(`M${x} 50L${x+18} 22M${x} 50L${x+20} 76`,2)
 })
 piece(3,()=>{bold=.95 // 羽を広げた鳥
  const feather=(x,y,X,Y,w,l=2.2)=>{const a=Math.atan2(Y-y,X-x),n=[-Math.sin(a)*w,Math.cos(a)*w],m=t=>[mix(x,X,t),mix(y,Y,t)];const p=m(.72);line(`M${x} ${y}Q${p[0]+n[0]*1.2} ${p[1]+n[1]*1.2} ${X} ${Y}Q${p[0]-n[0]*1.2} ${p[1]-n[1]*1.2} ${x} ${y}`,l,.95)}
  const L=[[118,28],[137,40],[112,70],[116,95],[118,120],[122,145],[130,168],[143,188],[160,206],[184,214]],R=[[524,28],[542,34],[545,60],[543,86],[538,112],[528,138],[512,162],[496,186],[474,207],[450,228],[420,247],[392,264]]
  L.forEach(([x,y],i)=>{const t=i/9;feather(mix(176,262,t),mix(128,212,t),x,y,8)});R.forEach(([x,y],i)=>{const t=i/11;feather(mix(430,348,t),mix(118,222,t),x,y,9)})
  line('M118 28C128 75 150 110 176 128C205 140 235 150 262 190M524 28C495 70 465 105 430 118C400 135 375 175 335 192',3)
  for(const [ax,ay,bx,by,w]of[[205,148,262,262,40],[395,150,348,268,42]])for(let k=0;k<62;k++){const t=rnd(),x=mix(ax,bx,t)+(rnd()-.5)*w*1.3,y=mix(ay,by,t)+(rnd()-.5)*w;dash(x,y,x+4,y+6,2.4,.8)}
  line('M206 262C230 268 250 276 268 282M266 192C270 225 264 255 268 284M340 192C345 225 340 255 344 288M268 192C280 188 282 172 296 170C312 170 316 182 324 190L340 192')
  line('M268 284Q306 296 344 288M285 276L300 292M322 276L312 294',2.4)
  const F=[[186,352],[196,382],[216,392],[238,418],[262,434],[300,442],[332,430],[356,420],[378,424],[398,388],[422,372],[420,345]]
  F.forEach(([x,y],i)=>{const t=i/11;feather(mix(272,342,t),mix(292,292,t)+12*Math.sin(Math.PI*t),x,y,11,2.4)})
  for(let k=0;k<70;k++){const a=.35+2.45*rnd(),r=14+72*rnd();dash(306+r*1.1*Math.cos(a),288+r*Math.sin(a),306+(r+7)*1.1*Math.cos(a),288+(r+7)*Math.sin(a),2.4,.75)}
 })
}
// 実物の書体は小文字が低い細身の書体なので、表の明朝の輪郭を、小文字の高さと上へ伸びる線の高さで2段に合わせる。長さは実測の幅に合わせる。
export function garamond(text,weight,x0,x1,base,low,high,put){
 const g=[...text].map(ch=>ch===' '?null:glyphLoops(ch,weight,'serif')),X=475,A=712,adv=g.map(q=>q?q.adv:.24),sum=adv.reduce((a,b)=>a+b,0),kx=(x1-x0)/sum
 const Y=(v,t)=>t?(v<=535?-v*low/X:-535*low/X-(v-535)*.5*low/X):v<=X?-v*low/X:-low-(v-X)*(high-low)/(A-X);let x=x0 // t の頭は、小文字より少しだけ高い
 g.forEach((q,i)=>{if(q){const y=v=>Y(v,text[i]==='t');let d='';for(const l of q.loops){l.forEach((c,j)=>{if(!j)d+=`M${c[0].toFixed(1)} ${(y(c[1])*1e4).toFixed(1)}`;d+=`Q${c[2].toFixed(1)} ${(y(c[3])*1e4).toFixed(1)} ${c[4].toFixed(1)} ${(y(c[5])*1e4).toFixed(1)}`});d+='Z'};put(d,x,base,kx/1e3)}x+=adv[i]*kx})
}
export const WORDS=[['Sweet Potato',400,.575,1.64,.647,.093,.140],['Strawberry',400,2.24,3.105,.655,.090,.133],['Apple',400,3.765,4.215,.645,.088,.130],
 ['farm',700,4.41,5.415,.455,.236,.385],['t',700,5.525,5.725,.455,.236,.385],['o',700,5.725,5.940,.455,.236,.385],['t',700,6.02,6.215,.455,.236,.385],['he',700,6.20,6.72,.455,.236,.385],['table',700,6.80,7.765,.455,.236,.385],
 ['Sweet potato and strawberry restaurant with mobile farm and mobile kitchen.',400,4.45,7.765,.605,.047,.076],['&',400,1.815,2.015,.446,.100,.155],['&',400,3.235,3.435,.458,.100,.155]]
export const RINGS=[[1.915,.366,.172],[3.335,.378,.172]],JP=['おいもとイチゴとりんごを育てて食べる',4.71,6.135,.148]
const strip=`{ // lapoppoCloth 木目を刷った布。横へ流れる濃淡の筋と、布のしわ
   vec2 q=U;float f=max(fwidth(q.y),1e-4),far=smoothstep(.004,.03,f);
   float row=floor(q.y/.052+.6*nz(vec2(q.x*.7,q.y*9.)));
   float a=nz(vec2(q.x*2.1+row*7.1,q.y*62.)),b=nz(vec2(q.x*5.7+row*3.3,q.y*170.)),d=nz(vec2(q.x*.55,q.y*15.+row*5.));
   float dark=smoothstep(.47,.60,a)*.62+smoothstep(.49,.62,b)*.40*(1.-far);
   vec3 wood=mix(CLOTH_A,CLOTH_B,smoothstep(.25,.75,d))*(1.20-.86*dark*(1.-.35*far));
   float fold=nz(vec2(q.x*1.7+q.y*1.1,q.y*2.3))-.5+(nz(vec2(q.x*5.+q.y*4.,q.y*3.))-.5)*.5;
   wood*=1.+.24*fold;
   for(int i=0;i<2;i++){float l=abs(q.x-(i==0?4.38:7.45));wood*=1.+(i==0?-.35:.5)*(1.-smoothstep(.0015,.0025+f,l))*min(1.,.003/f);}
   float o=0.,s=-1.;
   if(q.y<.5){if(q.x>.45&&q.x<1.70)s=q.x-.45;else if(q.x>2.2&&q.x<3.05)s=q.x-.95;else if(q.x>3.55&&q.x<4.30)s=q.x-1.45;else if(q.x>7.55&&q.x<8.15)s=q.x-4.70;}
   if(s>=0.)o=textureLod(farmArt,vec2(s/3.45,1.-q.y/.5),log2(max(1.,f*1280.))).r;
   base=mix(wood,vec3(.80,.815,.79)*(1.+.2*fold),smoothstep(0.,.62,o));gloss=.02;
  }
  float lambert=sat(dot(n,sun));`
export function lapoppoBanner(scene,light,meshes=scene.children){
 const {a,b,W,D,top,foot,H}=BANNER,r=[(b[0]-a[0])/W,(b[1]-a[1])/W],n=[-r[1],r[0]],P=(u,y,o)=>[a[0]+r[0]*u+n[0]*o,y,a[1]+r[1]*u+n[1]*o]
 // 元の箱の12面を畳む
 const old=meshes.find(m=>m.userData.group===103&&m.userData.label==='signs'),p=old?.geometry?.attributes.position,I=old?.geometry?.index?.array,list=[]
 if(I){const inside=i=>{const x=p.getX(i)-a[0],z=p.getZ(i)-a[1],u=x*r[0]+z*r[1],o=x*n[0]+z*n[1],y=p.getY(i);return u>-.03&&u<W+.03&&o>-D-.03&&o<.03&&y>-.03&&y<.76};for(let t=0;t<I.length;t+=3)if(inside(I[t])&&inside(I[t+1])&&inside(I[t+2]))list.push(t)}
 if(list.length!==12){console.error('らぽっぽの横幕: 元の面の数が違います',list.length);return null}
 for(const t of list)I[t+1]=I[t+2]=I[t];old.geometry.index.needsUpdate=true
 const root=new T.Group();root.name='らぽっぽファーム・花壇の横幕';root.userData.folded=list
 const make=(quads,mat,name)=>{const pos=[],uv=[],col=[],ix=[];for(const [q,t,c]of quads){const k=pos.length/3;q.forEach((v,i)=>{pos.push(...v);uv.push(...(t?.[i]||[0,0]));col.push(...(c||[1,1,1]))});ix.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mat);o.name=name;o.castShadow=true;root.add(o);return o}
 // 布。左右の端は、箱の角を回って奥へ少し折れる
 const cloth=light.material(9,null,[1,1,1]);cloth.side=T.DoubleSide
 const canvas=document.createElement('canvas');canvas.width=4416;canvas.height=640;const c=canvas.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,4416,640);drawArt(c)
 const art=new T.CanvasTexture(canvas);art.generateMipmaps=true;art.minFilter=T.LinearMipmapLinearFilter;art.colorSpace=T.NoColorSpace
 cloth.uniforms.farmArt={value:art}
 const hook='float lambert=sat(dot(n,sun));';if(!cloth.fragmentShader.includes(hook))throw Error('横幕の式を確認')
 cloth.fragmentShader='uniform sampler2D farmArt;\n'+cloth.fragmentShader.replace('void main(','float nz(vec2 p){return noise2(p)+.5;}\nvoid main(').replace(hook,strip.replace('CLOTH_A','vec3(.235,.185,.160)').replace('CLOTH_B','vec3(.345,.275,.240)'))
 const Q=[[[P(0,foot,.004),P(W,foot,.004),P(W,top,.004),P(0,top,.004)],[[0,H],[W,H],[W,0],[0,0]]]]
 for(const [u,s]of[[-.004,-1],[W+.004,1]])Q.push([s<0?[P(u,foot,-.30),P(u,foot,.004),P(u,top,.004),P(u,top,-.30)]:[P(u,foot,.004),P(u,foot,-.30),P(u,top,-.30),P(u,top,.004)],[[u-.3*s*0+(s<0?-.3:0),H],[u+(s<0?0:.3),H],[u+(s<0?0:.3),0],[u+(s<0?-.3:0),0]]])
 make(Q,cloth,'らぽっぽファーム・木目の横幕')
 // 花壇の箱（黒い防草布と土）、上の縁の明るい灰色の管、脚、西の端の丁番の柱
 const K=[],black=[.030,.030,.032],soil=[.045,.040,.036],steel=[.50,.51,.50]
 const box=(u0,u1,y0,y1,o0,o1,t)=>{const q=(...v)=>K.push([v.map(e=>P(...e)),null,t]);q([u0,y0,o1],[u1,y0,o1],[u1,y1,o1],[u0,y1,o1]);q([u1,y0,o0],[u0,y0,o0],[u0,y1,o0],[u1,y1,o0]);q([u0,y0,o0],[u0,y0,o1],[u0,y1,o1],[u0,y1,o0]);q([u1,y0,o1],[u1,y0,o0],[u1,y1,o0],[u1,y1,o1]);q([u0,y1,o1],[u1,y1,o1],[u1,y1,o0],[u0,y1,o0])}
 box(.02,W-.02,.10,top-.035,-D+.02,-.012,black);K.push([[P(.03,top-.03,-.02),P(W-.03,top-.03,-.02),P(W-.03,top-.03,-D+.03),P(.03,top-.03,-D+.03)],null,soil])
 box(0,W,top-.012,top+.012,-.022,.008,steel);box(0,W,top-.012,top+.012,-D,-D+.03,steel)
 for(let i=0;i<=9;i++){const u=.03+(W-.10)*i/9;box(u,u+.045,-.02,.12,-.075,-.03,steel);box(u,u+.045,-.02,.12,-D+.03,-D+.075,steel)}
 box(-.055,-.012,-.02,top+.02,-.03,.012,steel);for(const y of[.10,.36,.62])box(-.066,-.004,y,y+.075,-.036,.018,[.42,.43,.43])
 make(K,light.material(9,null,[1,1,1],true),'らぽっぽファーム・花壇の箱')
 // 字と丸
 const s=1000,cv=document.createElement('canvas');cv.width=Math.round(W*s);cv.height=Math.round(H*s);const g=record(cv),ink='#d6d9d4'
 for(const w of WORDS)garamond(...w,(d,x,y,k)=>{g.save();g.translate(x*s,y*s);g.scale(k*s,s/1e4);outline(g,d,ink);g.restore()})
 for(const [x,y,R]of RINGS){const e=R-.0135;outline(g,`M${x-R} ${y}A${R} ${R} 0 1 1 ${x+R} ${y}A${R} ${R} 0 1 1 ${x-R} ${y}Z`,ink,{holes:`M${x-e} ${y}A${e} ${e} 0 1 1 ${x+e} ${y}A${e} ${e} 0 1 1 ${x-e} ${y}Z`,map:(p,q)=>[p*s,q*s]})}
 {const [t,l,m,y]=JP;g.fillStyle=ink;g.textBaseline='alphabetic';g.textAlign='left';const em=(m-l)/t.length;g.font=`400 ${em*s}px serif`;[...t].forEach((h,i)=>g.fillText(h,(l+i*em)*s,(y-.006)*s))}
 scene.add(root)
 plate(root,cv,light,{at:P(0,top,.007),right:[r[0]*W,0,r[1]*W],down:[0,foot-top,0],name:'らぽっぽファーム・横幕の字'})
 return root
}
