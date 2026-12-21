// 094 S13。球の真下が原点。RAU上下階、ramps-section、sphere-sectionの輪郭を
// 3-81-0の外周39.18mに合わせた。実測できない床高・手摺・什器は近似。
// T は館専用の呼出側から受け取り、Three.js の二重読み込みを避ける。
const ground=.036,deck=4.32,mid=(ground+deck)/2
// x始点、終点、床高さ、奥行の範囲。水平な折返しも床と判定の双方で使う。
const ramps=[
 [5.72,11.06,ground,.35,-6.23,-4.07],
 [11.06,12.89,.35,.35,-8.38,-4.07],
 [-10.27,11.06,1.60,.35,-8.38,-6.23],
 [-12.09,-10.27,1.60,1.60,-8.38,-4.07],
 [-10.27,15.02,1.60,3.04,-6.23,-4.07],
 [15.02,17.96,3.04,3.04,-8.38,-4.07],
 [-9.67,15.02,deck,3.04,-8.38,-6.23],
 [-12.09,-9.67,deck,deck,-8.38,-4.07]
]
const height=([a,b,h,k],x)=>h+(k-h)*(x-a)/(b-a)
const steps=12,step=(deck-ground)/(2*steps),stairX=10.02,stairZ=.46
const rack=[9.644,12.28,4.282,4.844]
const counters=[rack,[9.94,18.92,1.57,2.72],[9.45,11.93,5.829,6.52],[13.15,15.8,5.34,6.52],[17.36,18.44,3.9,6.36],[18.85,19.48,1.57,6.71]]
const westBeds=[[-7.84,-5.38,-23.17],[-5.38,-1.46,-24.28],[1.04,5.45,-24.32],[5.45,7.72,-24.62]]
const pillars=[10.4,13.4,16.37]
const solar=(x,z)=>Math.hypot(x,z)
function stairLevel(i){return ground+step*Math.max(0,Math.min(steps,Math.ceil(i)))}
// 訪問者の眼高で上下に重なる通路を選択。非公開室・転落側は通路を設定しない。
export function netherlandsLevel(x,z,eye){
 if(x< -20.03&&westBeds.some(([a,b,west])=>z>=a-.12&&z<=b+.12&&x>west-.11))return false
 if(x< -20.15||x>20.93||z< -8.77||z>10.01)return
 const ok=y=>Math.abs(eye-1.67-y)<.53?y:false
 const inArea=(a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d
 if(z>=6.82){
   if(x< -3.77&&z<=(x< -12?8.32:8.76)||x>2.50&&x<7.1&&z<9.82||x>9.16&&z<9.82)return false
   if(z<7.49&&x>7.1&&x<9.16&&(x<7.53||x>8.56))return false
   if(z>=9.82||z>8.8&&x< -4)return
   if(x> -3.77&&x<2.5||x>=7.1&&x<=9.16)return ok(ground)
   return
 }
 if(x>19.83||x< -19.83)return
 if(z< -4.06){
   for(const ramp of ramps){
     const [a,b,h,k,lo,hi]=ramp
     if(inArea(a,b,lo,hi)&&ok(height(ramp,x))!==false){
       if(z< -8.11||x< -11.72||x>17.36||z> -4.36&&!(x>4.04&&x<5.48&&eye<2.15||x< -6.55&&x> -8.13&&eye>5.5))return false
       if(Math.abs(z+6.23)<.275&&(hi-lo<3||hi-lo>3&&Math.min(x-a,b-x)<.22))return false
       if(h===.35&&k===.35&&x>12.45)return false
       return height(ramp,x)
     }
   }
   if(inArea(4.04,5.72,-5.94,-4.06)&&(z< -4.41||x<5.48))return ok(ground)
   if(inArea(-9.7,-6.55,-5.93,-4.06)&&(z< -4.41||x> -8.13))return ok(deck)
   return false
 }
 // 二階の踊り場、二方向に折れる階段とアクセス廊下。
 if(inArea(16.99,19.11,-3.61,stairZ))return ok(mid+stairLevel((z+1.94)/.2)-ground)
 if(inArea(13.61,17,-3.62,-1.94)&&!(x>16.38&&z> -2.21))return ok(mid)
 if(inArea(stairX,13.61,-3.62,-1.94))return ok(stairLevel((x-stairX)/.299))
 if(eye>4.3){
   if(inArea(-8.13,-6.55,-4.08,.91))return ok(deck)
   if(inArea(-7.36,7.36,-.92,.92)||solar(x,z)<2.09)return ok(deck)
   if(x>18.48&&z>2.61)return false
   if(inArea(6.61,9.29,-1.08,5.93)||inArea(9,19.09,1.73,5.93)||inArea(16.99,19.11,.45,2.14))return ok(deck)
   return false
 }
 if(inArea(-5.87,5.84,-3.2,6.82)||inArea(4.04,5.48,-4.08,-2.97)){
   if(solar(x,z)<1.46||inArea(-.49,.49,.98,1.64))return false
   if(inArea(5.31,5.9,-1.24,4.7)||inArea(2.15,3.72,-3.23,-1.84))return false
   return ok(ground)
 }
 if(inArea(7.53,8.56,5.81,6.82))return ok(ground)
 if(inArea(6.82,9.27,-3.63,2.47)||inArea(8.76,10.03,-3.62,-1.94)||inArea(6.82,19.11,1.86,6.09)){
   if(inArea(6.8,7.32,-1.43,1.52)||counters.some(([a,b,c,d])=>inArea(a-.24,b+.24,c-.24,d+.24)))return false
   if(z>5.55&&pillars.some(q=>Math.abs(x-q)<.34))return false
   return ok(ground)
 }
 return false
}

// 発光、木、室内の拡散面、球内スクリーン、鏡、文字を一つの描画にまとめる。
const vertex=`
attribute vec4 finish;
varying vec3 q;
varying vec4 paint;
varying vec2 st;
void main(){
 q=position;
 paint=finish;
 st=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragment=`
uniform float night,after;
uniform sampler2D label;
uniform vec3 visitor;
varying vec3 q;
varying vec4 paint;
varying vec2 st;
float hash(vec2 p){return fract(53.593*fract(dot(p,vec2(.06711056,.00583715))));}
float bell(float x){return exp(-x*x);}
void main(){
 vec3 n=normalize(cross(dFdx(q),dFdy(q)));
 vec3 view=normalize(visitor-q);
 float k=paint.a;
 vec3 v=paint.rgb;
 float on=max(night,smoothstep(.04,.91,after));
 float h=q.y;
 float r=length(q.xz);
 // スロープ奥壁と天井は球の外まで。湾曲した内スクリーンに届かないよう切り欠く。
 if(k<.5&&q.z< -3.94&&h>5.61&&length(q-vec3(0.,8.275,0.))<5.29)discard;
 float grain=hash(floor((q.xz+q.y*vec2(.725,.563))*350.));
 float diffuse=.69+.18*n.y+.08*n.x+.05*n.z;
 if(k<.5){
   v*=diffuse*(.908+.128*grain);
   if(q.z< -4.){
     v*=.81+.18*cos(q.x*.89);
     // 傾斜路と中庭の反射の違い。間口からは白い腰壁、内側には青紫の照り返し。
     if(visitor.z> -4.&&q.z> -6.26&&h<4.9&&abs(q.x)<6.29){
       v+=vec3(.175,.156,.221)*(.74+.24*on)*(.67+.32*abs(n.z));
     }else if(visitor.z< -4.&&visitor.y<7.1&&abs(q.x)<17.92){
       float spill=bell((q.x+11.9)*.33)+bell((q.x-12.5)*.42)+bell((q.x-17.7)*.54);
       v+=vec3(.042,.024,.118)*(.177+spill)*(.53+.47*abs(n.z));
     }
   }
   if(q.x>6.2&&h<3.15)v*=vec3(1.136,1.,.845);
   if(q.x>6.25&&q.z<1.45&&q.z> -4.09){
     float landing=bell((q.x-17.89)*.37)*bell((h-3.22)*.51);
     float exitLamp=bell((q.x-8.15)*.45)*bell((h-1.68)*.91);
     v+=vec3(.42,.352,.301)*(.46*landing+.54*exitLamp+.074)*(.79+.21*n.y);
   }
   if(q.x>6.2&&q.z>1.5&&h>=4.25&&h<4.46){
     v+=vec3(.044,.016,.092)*(.32+.68*bell((q.x-15.7)*.56));
   }
   if(h>3.95&&h<4.26&&r>3.1&&abs(q.z)<1.31&&abs(q.x)<6.13)v=vec3(.56,.54,.71);
 }else if(k<1.5){
   float g=sin(192.*(q.z+.172*sin(q.x*.63)) + 300.*h);
   v*=diffuse*(.948+.124*grain+.065*g);
 }else if(k<2.5){
   if(q.x>5.45&&q.x<6.25&&h<2.52&&q.z>-.11&&q.z<3.54){
     v*=q.x>6.?vec3(1.01,1.18,1.21):vec3(1.31,1.29,1.24)*(.72+.32*n.y+.32*abs(dot(view,n)));
   }else v*=1.9;
 }else if(k<3.5){
   // Tellart ドームの星空。動画を壁に貼らず、曲面上の固定の一場面を描く。
   vec3 d=normalize(q-vec3(0.,8.275,0.));
   vec2 p=d.xz/(1.32+d.y);
   float nebula=.54+.24*sin(6.*p.x+sin(5.*p.y))+.09*sin(39.*p.y+sin(11.*p.x));
   v=vec3(.004,.041,.152)+vec3(.005,.132,.436)*nebula*nebula;
   for(int j=1;j<=3;j++){
     vec2 cell=p*float(j)*44.;
     float seed=hash(floor(cell));
     float dotSize=.025+.081*pow(seed,18.);
     float rad=length(fract(cell)-.5);
     v+=vec3(.64,.84,1.)*bell(rad/dotSize)*step(.76,seed)*2.5;
   }
 }else if(k<4.5){
   vec3 ray=reflect(-view,n);
   float band=bell(ray.y*13.)+.42*bell((ray.y+.21)*9.);
   v*=.406+.462*band+.12*grain;
   v+=vec3(.19,.16,.32)*on;
   if(abs(q.x-5.94)<.032&&q.y<2.01&&abs(q.z+1.32)<.53){
     float nearCharge=1.-smoothstep(.72,1.7,length(visitor-vec3(5.94,1.57,-1.32)));
     v+=vec3(.93,.15,.056)*nearCharge*bell(length(q.yz-vec2(1.34,-1.32))*3.1);
   }
 }else if(k<5.5){
   float pattern=sin(123.*q.z+4.*sin(15.*q.x))*cos(89.*q.x+sin(23.*q.z));
   v*=.42+.34*pattern+.31*grain;
   v+=vec3(.245,.21,.51)*(.48+on);
 }else if(k<6.5){
   vec2 grid=fract(vec2(q.x+q.z,q.y)*36.)-.5;
   float dots=1.-smoothstep(.15,.36,length(grid));
   v*=.86+.57*dots;
   v+=vec3(.022,.021,.042)*(.69+.28*dots+.31*cos(q.x*3.09))*bell((h-5.89)*.91);
   v+=vec3(.097,.025,.185)*bell((q.x-14.)*.39)*bell((h-5.72)*1.25);
 }else if(k<7.5){
   // 足下の橙色の間接光とドームからの青い照り返し。
   v*=.63+.32*n.y+.12*grain;
   v+=vec3(.019,.045,.117)*(.45+.55*max(0.,n.y));
   v+=vec3(.44,.044,.003)*bell((r-2.35)*3.1)*bell((h-4.38)*3.)*smoothstep(.9,1.4,abs(q.z));
   if(abs(q.z)>1.17&&abs(q.z)<1.305&&abs(q.x)>2.24&&abs(q.x)<6.41&&h<6.731&&
       (visitor.z*q.z>1.72&&visitor.y<4.1)){
     v=mix(vec3(.67,.68,.75),vec3(.54,.48,.86),on)*(.805+.107*grain);
   }
 }else if(k<8.5){
   v*=mix(vec3(.83,.93,1.04),vec3(.69,.508,.337),on)*(.669+.43*n.y+.218*grain);
 }else if(k<9.5){
   vec4 ink=texture2D(label,st);
   if(ink.a<.42)discard;
   v*=pow(ink.rgb,vec3(2.2));
 }else if(k<10.5){
   v*=.64+.47*max(.0,n.y)+.17*grain;
   v+=.13*vec3(.8,.55,1.)*bell((q.x-3.6)*.58)*bell((q.z-.6)*.31);
 }else if(k<11.5){
   // 折返しの充電位置にオーブを近づけると青い風紋が浮かぶ。
   vec2 d=st-.5;
   d.x+=.1*sin(7.*d.y)+.025*sin(20.*d.y+sin(29.*d.x));
   float l=length(d);
   float lines=smoothstep(.14,.94,sin(l*271.))*(.51+.37*sin(atan(d.y,d.x)*3.+l*65.));
   float nearPad=1.-smoothstep(1.1,4.,distance(visitor,q));
   v+=mix(vec3(.194,.15,.587),vec3(.38,.29,1.55),nearPad)*lines*bell(l*1.57);
 }else{
   float radius=length(st-.5)*2.;
   if(radius>1.03)discard;
   float arcs=.5+.5*cos(46.*radius);
   v=mix(vec3(.088,.008,.21),vec3(1.48,.311,2.4),arcs*smoothstep(.46,1.,radius))+
     vec3(.038,.014,.272)*(.7+.5*cos(8.*st.y+2.*visitor.x));
 }
 gl_FragColor=vec4(v,1.);
}`
const pi=Math.PI,turn=2*pi,cos=Math.cos,sin=Math.sin
const white=0xede9e1,oak=0xc18856,steel=0xb8b9b9,black=0x29272a,amber=0xffc993
function makeBatch(T){
 const position=[],finish=[],indices=[],uv=[],swatches=new Map()
 const point=([x,y,z],color,k,s,t)=>{
   if(!swatches.has(color))swatches.set(color,new T.Color(color))
   const c=swatches.get(color)
   position.push(x,y,z);finish.push(c.r,c.g,c.b,k);uv.push(s,t)
   return uv.length/2-1
 }
 function quad(a,b,c,d,col,k=0,tex=[0,0,1,1]){
   const [u,v,w,h]=tex
   const i=point(a,col,k,u,v)
   point(b,col,k,u+w,v);point(c,col,k,u+w,v+h)
   if(c===d||c[0]===d[0]&&c[1]===d[1]&&c[2]===d[2]){indices.push(i,i+1,i+2);return}
   point(d,col,k,u,v+h)
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function box(x,y,z,w,h,d,col,k=0,slope=0,rotation=0){
   const offset=uv.length/2
   for(let i=0;i<8;i++){
     const u=w*(i&1?.5:-.5),v=d*(i&4?.5:-.5)
     point([x+u*cos(rotation)-v*sin(rotation),y+h*(i&2?.5:-.5)+slope*u,z+u*sin(rotation)+v*cos(rotation)],col,k,0,0)
   }
   for(const i of [0,1,3,0,3,2,4,5,7,4,7,6,0,4,6,0,6,2,1,5,7,1,7,3,0,1,5,0,5,4,2,3,7,2,7,6])indices.push(i+offset)
 }
 function rod(a,b,r,col,k=0,n=8,end=r){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A).normalize()
   const u=dir.clone().cross(Math.abs(dir.y)>.97?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const v=dir.clone().cross(u),base=uv.length/2
   for(let i=0;i<n;i++){
     const normal=u.clone().multiplyScalar(cos(turn*i/n)).addScaledVector(v,sin(turn*i/n))
     point(A.clone().addScaledVector(normal,r).toArray(),col,k,0,0)
     point(B.clone().addScaledVector(normal,end).toArray(),col,k,0,0)
     const j=base+2*i,l=base+2*((i+1)%n)
     indices.push(j,j+1,l,l,l+1,j+1)
     if(i>0&&i<n-1)indices.push(base,j,l,base+1,j+1,l+1)
   }
 }
 function ball(x,y,z,r,col,k=0,n=10,m=6,scale=[1,1,1]){
   const base=uv.length/2
   for(let j=0;j<=m;j++){
     const a=pi*(j/m-.5)
     for(let i=0;i<n;i++){
       const b=turn*i/n
       point([x+r*scale[0]*cos(a)*cos(b),y+r*scale[1]*sin(a),z+r*scale[2]*cos(a)*sin(b)],col,k,0,0)
       const t=base+j*n+i,l=base+j*n+(i+1)%n
       if(j<m)indices.push(t,l,t+n,l,t+n,l+n)
     }
   }
 }
 // 立面の左右軸、上方向。画像・文字面の向きを正面から揃える。
 function sign(x,y,z,w,h,angle,cell,col=0xffffff,k=9){
   const at=(s,t)=>[x+s*w*cos(angle),y+t*h,z+s*w*sin(angle)]
   quad(at(-.5,-.5),at(.5,-.5),at(.5,.5),at(-.5,.5),col,k,
     cell==null?undefined:[(cell%4)*.25+.001,.75-Math.floor(cell/4)*.25+.001,.248,.248])
 }
 function finishGeometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(position,3))
   g.setAttribute('finish',new T.Float32BufferAttribute(finish,4))
   // 読み取り距離の短いメニューと縦幕に下の512行を割り当て、1枚にまとめる。
   for(let j=0;j<uv.length;j+=2){
     if(finish[j*2+3]!==9)continue
     const cell=Math.floor(4*uv[j])+4*(3-Math.floor(4*uv[j+1]))
     if(cell===16){
       // 下へ移したメニューの旧区画に返却の案内を収める。
       uv[j+1]=(2.+2*uv[j+1])/3
     }else if(cell===8||cell===10){
       uv[j]=cell===8?3*uv[j]:uv[j]+.25
       uv[j+1]=(uv[j+1]-.25)*4/3
     }else uv[j+1]=(1.+2*uv[j+1])/3
   }
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices)
   return g
 }
 return {box,quad,rod,ball,sign,finishGeometry}
}

// 4列の表示面。判読できた見出しを組み直す。本文は確認できる行の位置と濃淡まで。
function labels(T){
 const c=document.createElement('canvas')
 c.width=1024;c.height=1536
 const ctx=c.getContext('2d')
 function cell(i,background){
   if(i===16)ctx.setTransform(1,0,0,1,0,512)
   else if(i===8)ctx.setTransform(3,0,0,2,0,1024)
   else if(i===10)ctx.setTransform(1,0,0,2,768,1024)
   else ctx.setTransform(1,0,0,1,256*(i%4),256*Math.floor(i/4))
   if(background){ctx.fillStyle=background;ctx.fillRect(0,0,256,256)}
 }
 function text(str,x,y,size,color='#212126',align='center'){
   ctx.textAlign=align
   ctx.fillStyle=color
   ctx.font='bold '+size+'px Arial, sans-serif'
   ctx.fillText(str,x,y)
 }
 function circle(x,y,r,color){
   ctx.fillStyle=color
   ctx.beginPath();ctx.arc(x,y,r,0,turn);ctx.fill()
 }
 function lines(x,y,w,n,ink='#696875'){
   ctx.fillStyle=ink
   for(let i=0;i<n;i++){
     const width=w*(i===n-1?.6:.96+.04*sin(i))
     for(let m=0;m<width;m+=4)ctx.fillRect(x+m,y+i*5,3+.7*sin(m*i+1),1.82)
   }
 }
 cell(0)
 text('CHARGE',128,51,19,'#ff9962')
 text('チャージする',128,76,14,'#ff9962')
 cell(1)
 circle(124,128,121,'#ce461b')
 for(const [i,word] of ['COMMON','GROUND'].entries()){
   for(let j=0;j<word.length;j++){
     ctx.save()
     ctx.translate(124,125)
     ctx.rotate((1-i*2)*(j-2.5)*.352)
     text(word[j],0,i?107:-86,29,'white')
     ctx.restore()
   }
 }
 text('コモングラウンド',124,131,23,'white')
 text('オランダ',124,157,11,'white')
 circle(224,31,28,'#fff5ea');text('NL',224,39,22,'#ce461b')
 for(const [i,words] of [['Finding','Common','Ground'],['Building','Relationships','Abroad'],['Solving','Global Challenges','Together']].entries()){
   cell(2+i)
   circle(128,128,126,'#fbfbff')
   words.forEach((w,j)=>text(w,105+j*22,49+j*23,22))
   text(['コモングラウンドの形成','国境を超えた交流','地球規模の課題に共に立ち向かう'][i],173,113,i===2?6:8)
   lines(22,98,98,7);lines(22,139,98,9);lines(22,191,90,4)
   lines(134,124,97,6);lines(134,160,92,8)
 }
 cell(5,'#fffdf2')
 text('Resonance',106,63,25);text('of Unity',155,89,24)
 text('共鳴する一体感',178,119,13)
 lines(26,108,92,6);lines(26,154,91,7)
 lines(137,133,95,5);lines(137,168,95,6)
 cell(6)
 text('Now,',47,23,10,'white')
 text('we partner up',47,35,10,'white')
 text('with water',55,47,10,'white')
 text('今、水とパートナーになる。',192,152,7,'white')
 lines(149,161,102,8,'#bab5c6');lines(149,209,102,6,'#bab5c6')
 cell(7)
 text('Eco-Runner',151,51,15);lines(105,60,110,11)
 text('エコ・ランナー',156,144,13);lines(105,156,110,12)
 // 散策映像1227～1231秒の掲載価格。判読できる品目と欄だけ。単位は元の表示どおり。
 cell(8,'#f9f7f6')
 text('Drinks ドリンク',56,16,10)
 text('Food 軽食',181,16,10)
 const item=(x,y,n,price)=>{
   ctx.save()
   ctx.translate(x,y);ctx.scale(.68,1)
   ctx.font='7px Arial, sans-serif'
   ctx.fillStyle='#272531';ctx.textAlign='left'
   ctx.fillText(n,0,0,x<100?120:151)
   ctx.restore()
   text(String(price),x<100?106:242,y,7,'#272531','right')
 }
 text('HOT COFFEE ホットコーヒー',56,31,7)
 item(7,40,'Coffee ホットコーヒー',500)
 item(7,48,'Espresso エスプレッソ',500)
 item(7,56,'Cappuccino カプチーノ',500)
 item(7,64,'ラテ Dairy 牛乳',500)
 lines(7,68,62,2,'#916c67')
 text('HOT TEA ホットティー',56,88,7)
 item(7,98,'Tea - different flavours 各種ティー',300)
 text('ICED DRINKS 冷たいドリンク',56,111,7)
 item(7,120,'Ice Coffee アイスコーヒー',500)
 item(7,129,'Ice Tea アイスティー',300)
 text('SOFT DRINKS-WATERS-JUICES',56,143,6)
 lines(17,147,84,1)
 for(const [j,word] of ['ミネラルウォーター','炭酸水','コカ・コーラ','コカ・コーラ・ゼロ','アクエリアス','オレンジジュース','りんごジュース'].entries())item(7,161+j*8,word,[250,250,400,400,400,350,350][j])
 text('BEER (0.0%) ノンアルコールビール',57,224,6)
 lines(7,231,64,1)
 text('SWEET スイーツ',181,31,8)
 item(117,43,'Stroopwafel ストロープワッフル',450)
 item(117,56,'Vanilla (soft) ice cream with stroopwafel crumble',650)
 lines(117,60,83,1)
 text('FISH 魚',181,81,8)
 item(117,94,'Herring with onions 塩漬けニシンの玉ねぎ添え',900)
 item(117,108,'Herring on a bun with onions 塩漬けニシンの玉ねぎ添えサンドイッチ',750)
 text('Japan    NL',181,122,9);text('♥',187,122,8,'#da0e34')
 item(117,145,'Onigiri Hutspot ニンジン入りヒュッツポットおにぎり',650)
 item(117,161,'Onigiri Bitterbal with vegetarian beef',650)
 lines(117,166,42,1)
 item(117,184,'Dutch Gouda cheese sandwich with mustard',700)
 lines(117,189,66,1)
 text('Allergens',139,222,7);text('食物アレルギー表示',139,230,5.5)
 for(const [j,word] of ['Eggs 卵','Fish 魚','Wheat 小麦','Milk 牛乳','Mustard マスタード'].entries()){
   const row=215+j*8
   circle(170,row-2,2.6,['#f99e5c','#415f9d','#e6ba53','#cbcbcb','#c59130'][j])
   ctx.fillStyle='#292728';ctx.textAlign='left'
   ctx.font='bold 6px Arial, sans-serif'
   ctx.fillText(word,176,row,44)
 }
 // 凡例の右端から5単位空け、同じ円形の印を縮めて使う。
 ctx.drawImage(c,256,0,256,256,225,221,25,25)
 // 会期1102秒。階段の降り口から右手の協賛壁、正面にオーブを戻す案内。
 cell(9)
 text('We thank our partners',84,31,14,'white')
 text('ご支援いただいたパートナーの皆さまに深く感謝申し上げます。',84,43,4.5,'white')
 ctx.drawImage(c,256,0,256,256,169,6,68,68)
 text('Gold Sponsors   ゴールドスポンサー',53,71,5.5,'white')
 for(const [x,w] of [[9,30],[44,32],[81,71]]){
   ctx.fillStyle='#fff';ctx.fillRect(x,76,w,29)
 }
 text('randstad',60,99,6,'#434e97');text('AkzoNobel',116,94,11,'#376494')
 lines(12,82,23,4,'#b78560')
 ctx.fillStyle='#677bb3'
 ctx.fillRect(50,80,20,5);ctx.fillRect(57,84,5,8)
 for(const [y,n] of [[130,5],[157,5],[197,3]]){
   if(y!==157)lines(9,y-7,54,1,'#d5d2cd')
   for(let q=0;q<n;q++){
     ctx.fillStyle='#eeeded';ctx.fillRect(9+46*q,y,42,22)
     lines(13+46*q,y+7,35,2,q%3?'#667873':'#ba716a')
   }
 }
 cell(16)
 text('PLEASE RETURN',129,53,23)
 text('YOUR ORB HERE',129,83,23)
 text('オーブ',60,142,23)
 for(const [x,y,n] of [[97,126,5],[28,159,8]]){
   for(let i=0;i<n;i++)lines(x+i*23,y,19,4,'#343433')
 }
 ctx.fillStyle='#383737'
 ctx.fillRect(36,219,180,4)
 ctx.beginPath();ctx.moveTo(33,223);ctx.lineTo(50,204);ctx.lineTo(54,206);ctx.lineTo(38,223);ctx.fill()
 // 出口前の撮影時の告知（1202～1203秒）。8月30日の会場掲示。
 cell(10)
 for(let k=0;k<64;k++){
   ctx.fillStyle='rgb('+(254-k*.84)+','+(173-k*1.67)+',43)'
   ctx.fillRect(0,k*4,256,4)
 }
 circle(139,19,6,'#b23b35');lines(149,17,77,1)
 lines(15,18,63,1)
 text('THE NETHERLANDS',124,35,12,'#211e38')
 text('COMMON',124,54,22,'#211e38');text('GROUND',124,72,22,'#211e38')
 text('MUSIC FESTIVAL',124,85,13,'#211e38')
 ctx.fillStyle='#24192e';ctx.fillRect(22,91,195,12)
 text('2025.8.30',104,101,15,'#ffaf56')
 lines(42,109,134,1)
 text('MESTO',118,141,34,'#211e38')
 lines(31,151,178,2,'#24192e')
 text('Yuki',106,179,16);text('Yoshiyama',132,191,16)
 lines(68,207,116,1,'#24192e')
 lines(33,237,188,2,'#24192e')
 // 左の円形印刷は散策映像123・148秒を手がかりに海岸線、風車列、橋と水路を描き分ける。
 function illustration(index){
   cell(index)
   ctx.save()
   ctx.beginPath();ctx.arc(128,128,126,0,turn);ctx.clip()
 }
 function area(fill,...pts){
   ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(...pts[0])
   for(const p of pts.slice(1))ctx.lineTo(...p)
   ctx.closePath();ctx.fill()
 }
 function line(stroke,w,...pts){
   ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...pts[0])
   for(const p of pts.slice(1))ctx.lineTo(...p)
   ctx.stroke()
 }
 function sky(top,bottom){
   const grad=ctx.createLinearGradient(0,0,0,250)
   grad.addColorStop(0,top);grad.addColorStop(.56,bottom);grad.addColorStop(1,top)
   ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 }
 illustration(11)
 sky('#67afdf','#ffffef')
 area('#4687a4',[0,83],[256,96],[256,159],[0,147])
 area('#9dba4e',[0,90],[86,94],[256,151],[256,256],[0,256])
 area('#d8c3a1',[0,139],[181,134],[256,161],[0,179])
 for(let i=0;i<10;i++){
   const x=26*i
   area(['#bb3732','#7f6d4a','#dc8b38','#8e442e'][i%4],[x,177-i],[x+26,176-i],[x*1.6+6,256],[x*1.6-34,256])
 }
 for(let j=0;j<6;j++){
   const s=.67**j,x=47+162*s,y=93+54*s
   line('#efeee0',4*s,[x,y],[x-6*s,y-78*s])
   for(let i=0;i<3;i++){
     const a=i*turn/3+j+.3
     line('#444a52',2*s,[x-6*s,y-78*s],[x+(28*cos(a)-6)*s,y+(-78+28*sin(a))*s])
   }
 }
 ctx.restore()
 illustration(12)
 sky('#315965','#0e2628')
 for(const j of [-1,1]){
   ctx.save()
   if(j===1){ctx.translate(256,256);ctx.rotate(pi)}
   area('#596548',[4,0],[167,0],[186,107],[17,104])
   area('#252927',[66,0],[125,0],[145,110],[89,110])
   for(const u of [67,94,125])line('#b6b7a4',2,[u,0],[u+21,108])
   for(let i=0;i<38;i++)circle(20+(53*sin(i)+29)*.69+i*.36,4+92*Math.abs(sin(4.72*i)),4.1,i%2?'#68683b':'#273728')
   line('#c9b89e',4,[16,101],[75,109],[146,107],[190,100])
   ctx.restore()
 }
 ctx.restore()
 illustration(13)
 sky('#645f6a','#d5cfc8')
 for(let j=0;j<6;j++){
   const x=j%2?179:10,y=6+70*Math.floor(j/2)+j%2*25
   area('#35323b',[x,y],[x+61,y+8],[x+74,y+55],[x+5,y+38])
   area('#aba4a1',[x+13,y+11],[x+39,y+12],[x+45,y+32],[x+17,y+28])
   line('#35323b',3,[x+47,y+36],[x+41,y-12],[x+61,y-23],[x+51,y+34])
   for(let m=0;m<4;m++)line('#e9e2d9',1.5,[x+3,y+3*m],[x+55,y+7+3*m])
 }
 for(let j=0;j<90;j++)circle(119+20*sin(5*j)+13*cos(j),j*3,3+3*Math.abs(sin(j)),j%3?'#8e8890':'#adadb4')
 ctx.restore()
 illustration(14)
 sky('#e2baa3','#aec5ba')
 for(let j=0;j<3;j++){
   const x=9+84*j,y=114-12*j
   area('#724d3f',[x-22,y],[x+88,y+6],[x+62,y+42],[x+2,y+38])
   line('#755039',2,[x+21,y],[x+21,y-67])
   area('#f5e7ce',[x+18,y-64],[x+21,y-6],[x-20,y-17])
   for(let i=0;i<6;i++)line('#f7e5c8',2,[x+7*i,y+14],[x+7*i+3,y+13])
 }
 ctx.restore()
 illustration(15)
 sky('#8cb1b9','#ece8d2')
 area('#2d403e',[0,133],[256,92],[256,256],[0,256])
 area('#c5e2db',[4,167],[39,124],[76,138],[153,154],[150,174],[22,179])
 area('#488889',[30,148],[44,132],[58,140],[68,149])
 for(let j=0;j<5;j++)line('#174f58',3,[19+j*12,161],[28+j*12,160])
 ctx.restore()
 const map=new T.CanvasTexture(c)
 map.needsUpdate=true
 return map
}
function atrium({box,rod,ball,quad,sign}){
 // 左壁の円板群。個々のパネルに小口、壁の目地とライティングレール。
 for(const side of [-1,1]){
   for(let i=0;i<6;i++)box(6.165*side,.415+i*.605,1.328,.018,.012,10.72,0xb3afaf)
   box(6.144*side,.171,1.327,.056,.281,10.73,0x969091)
   box(6.075*side,2.73,1.4,.045,.045,9.72,white)
   for(let i=0;i<11;i++){
     const z=-3.04+i*.88
     rod([6.075*side,2.74,z],[5.961*side,2.64,z],.06,white)
     rod([5.961*side,2.64,z],[5.951*side,2.62,z],.053,amber,2)
   }
   for(const z of [4.41,.52,-.35,-3.58]){
     if(side===1&&z<2)continue
     box(side*6.143,1.22,z,.021,2.38,.013,steel)
   }
 }
 for(const [i,z] of [5.55,3.36,1.26,-2.57].entries()){
   const shift=i<3?-.53:.51
   rod([-6.16,1.29,z],[-6.094,1.29,z],.364,white,0,40)
   sign(-6.091,1.29,z,.73,.73,-pi/2,2+Math.min(i,2))
   for(const [j,d] of [[0,.05],[1,shift*1.41],[2,shift*1.21]]){
     const radius=[.258,.335,.212][j],y=[1.912,1.694,1.10][j]
     const colors=[0x686461,0x5a746d,0x617678,0x7d8061]
     rod([-6.17,y,z+d],[-6.10,y,z+d],radius,colors[i],0,32)
     const cell=[[13,13,12],[14,12,14],[12,11,12],[11,12,14]][i][j]
     sign(-6.096,y,z+d,2*radius,2*radius,-pi/2,cell)
   }
 }
 // 実写990aとTellartのオーブ受け。木縁、背面のすりガラスと充電鏡。
 box(6.10,1.43,1.73,.133,1.63,3.42,0xffedc5,2)
 box(5.889,.91,1.73,.51,.076,3.51,oak,1)
 box(5.643,.97,1.73,.033,.122,3.51,oak,1)
 for(const z of [.008,3.45])box(5.89,.97,z,.5,.122,.036,oak,1)
 for(let j=0;j<3;j++)for(let i=0;i<21;i++)ball(5.734+.15*j,1.019,.14+i*.159,.079,0xffedcd,2,10,6)
 rod([6.165,1.39,-1.32],[5.947,1.39,-1.32],.555,oak,1,56)
 rod([5.946,1.39,-1.32],[5.942,1.39,-1.32],.504,steel,4,56)
 sign(5.937,1.39,-1.32,1,1,pi/2,0)
 // 受取棚脇の消毒液のスタンド（上り251秒）。
 rod([5.518,.034,3.764],[5.518,.072,3.764],.156,black,0,20)
 rod([5.518,.06,3.764],[5.518,1.32,3.764],.025,black)
 box(5.51,1.176,3.755,.153,.355,.154,white)
 box(5.424,1.151,3.755,.019,.091,.064,black)
 box(5.449,.853,3.755,.259,.027,.182,black)
 // 深い縁と水面。円台は既設を保持する。
 rod([0,.676,0],[0,.687,0],1.121,0xcdc7be,5,64)
 for(let i=0;i<64;i++){
   const p=(a,h)=>[1.129*cos(a*turn/64),h,1.129*sin(a*turn/64)]
   quad(p(i,.673),p(i+1,.673),p(i+1,.71),p(i,.71),steel,4)
 }
 sign(0,.891,1.341,.394,.266,0,5)
 for(const [x,z] of [[2.5,-2.83],[3.18,-2.78],[3.45,-2.19]]){
   rod([x,.035,z],[x,.05,z],.15,steel,4)
   rod([x,.05,z],[x,.882,z],.019,steel,4)
 }
 box(2.84,.842,-2.797,.694,.061,.017,black)
 box(3.315,.842,-2.485,.66,.061,.017,black,0,0,1.14)
 // VRの赤い自転車。車輪、フレーム、ハンドルとサドル。
 for(const x of [.25,1.41]){
   for(let i=0;i<32;i++){
     const pos=(j,r)=>[x+cos(turn*j/32)*r,.379+sin(turn*j/32)*r,-4.79]
     rod(pos(i,.32),pos(i+1,.32),.024,black,0,5)
     if(i%2===0)rod(pos(i,0),pos(i,.303),.004,steel,0,3)
   }
 }
 const tube=(x,y,a,b,col=0xbf5037)=>rod([x,y,-4.79],[a,b,-4.79],.019,col)
 tube(.25,.38,.398,1.094);tube(.38,.85,.88,.34);tube(.88,.34,1.1,.981)
 tube(.88,.34,1.41,.38);tube(1.41,.38,1.06,.88);tube(.39,1.1,.59,1.15,black)
 ball(1.081,.97,-4.79,.098,black,0,10,5,[1.3,.44,.87])
 for(let j=0;j<3;j++)for(let i=0;i<14;i++)rod([4.155+i*.103,.037,-4.15-j*.112],[4.155+i*.103,.053,-4.15-j*.112],.021,steel,4)
}

function rise({box,rod,sign}){
 const wall=0xddd9da
 box(0,7.64,-6.25,39,.12,4.35,wall)
 box(0,3.8,-8.45,39,7.62,.103,wall)
 box(-12.16,3.81,-6.23,.1,7.62,4.44,wall)
 box(18.04,5.29,-6.23,.12,4.6,4.44,wall)
 box(12.96,1.3,-6.23,.1,2.62,4.44,wall)
 box(1.26,.014,-4.953,8.93,.044,2.25,0x827873)
 box(5.834,.009,-5.059,.91,.052,1.95,0x827873)
 box(5.28,1.077,-6.19,12.0,2.15,.064,wall)
 box(-4.1,.951,-5.12,.076,1.901,2.17,wall)
 box(-5.142,1.35,-4.099,2.03,2.7,.066,wall)
 box(-.89,5.776,-4.042,10.59,3.59,.104,wall)
 box(5.31,5.858,-4.042,1.85,3.49,.104,wall)
 for(const [i,run] of ramps.entries()){
   const [a,b,h,k,lo,hi]=run
   const x=(a+b)*.5,y=(h+k)*.5,z=(lo+hi)*.5,slope=(k-h)/(b-a)
   box(x,y-.09,z,b-a,.18,hi-lo,0x736059,0,slope)
   if([1,3,5,7].includes(i))continue
   for(const dir of [-1,1]){
     const u=dir===1?hi:lo
     if(i===0&&dir===-1||i===4&&dir===-1||dir===1){
       box(x,y+.50,u,b-a,1.22,.084,wall,0,slope)
       box(x,y+1.12,u,b-a,.044,.146,oak,1,slope)
     }
     box(x,y+.803,u-dir*.077,b-a,.079,.081,oak,1,slope)
     box(x,y+.056,u-dir*.066,b-a,.028,.051,amber,2,slope)
     for(let j=a+.36;j<b;j+=1.68)box(j,height(run,j)+.747,u-dir*.051,.021,.091,.08,steel)
   }
 }
 box(-8.06,deck-.09,-5.15,3.22,.18,2.16,0x655458)
 box(-7.315,deck-.09,-1.41,2.33,.18,5.65,0x655458)
 box(-8.475,5.87,-1.442,.12,3.39,5.61,wall)
 box(-10.25,5.87,-4.046,3.67,3.39,.09,wall)
 box(-6.308,5.87,-3.002,.11,3.39,3.162,wall)
 box(-7.34,5.89,1.276,2.26,3.35,.13,wall)
 box(-7.4,7.577,-1.51,2.43,.077,6.38,wall)
 for(const [x,y,d] of [[12.82,.35,1],[-12.02,1.60,-1],[17.88,3.04,1],[-12.02,deck,-1]]){
   const side=d*pi/2
   const tall=y===.35?2.309:y===1.6?2.518:2.965
   sign(x,y+tall/2,-6.251,4.28,tall,side,null,0x272637,11)
   if(y===3.04)sign(x-.012*d,y+1.48,-6.251,4.28,2.965,side,6)
   rod([x,y+1.15,-6.25],[x-d*.118,y+1.15,-6.25],.16,0x302836,0,32)
   rod([x-d*.118,y+1.15,-6.25],[x-d*.123,y+1.15,-6.25],.119,0x8ebcff,2,32)
 }
}
function dome({box,quad,rod}){
 const arch=(a,y,r)=>[r*cos(a),y,r*sin(a)]
 // 回廊から入る幅2.4mの水平な渡り。扉が開いた状態で東西を通す。
 box(0,deck-.109,0,12.63,.218,2.45,0x272745,7)
 for(const d of [-1,1])box(4.63*d,4.056,0,3.14,.288,2.495,0xd2ced9)
 for(const d of [-1,1]){
   box(5.25*d,6.729,0,2.12,.09,2.52,0x222135,7)
   for(const z of [-1.236,1.236]){
     box(4.31*d,5.416,z,4.117,2.674,.084,0x242336,7)
     box(5.46*d,5.355,z*1.035,1.441,2.806,.053,white)
   }
   for(const z of [-1.41,1.41])box(6.167*d,5.669,z,.237,3.834,.358,white)
   box(6.167*d,7.124,0,.237,.93,2.55,white)
   box(6.167*d,3.924,0,.237,.495,2.55,white)
   for(const z of [-1.148,1.148])box(d*4.48,5.502,z,.066,2.363,.036,0x6978f9,2)
 }
 rod([0,deck-.165,0],[0,deck-.003,0],2.92,0x2f3042,7,72)
 // 断面の傾く背板、座クッション、台輪、間接光の四層。両開口側は空ける。
 for(const half of [0,pi]){
   const slots=12
   for(let i=0;i<slots;i++){
     const a=half+.512+(pi-1.024)*i/slots+.004,b=half+.512+(pi-1.024)*(i+1)/slots-.004
     const profile=[[2.35,4.31],[2.35,4.534],[2.16,4.55],[2.16,4.77],[2.68,4.737],[3.218,5.675],[3.42,5.622],[2.94,4.28]]
     for(let j=0;j<profile.length-1;j++){
       const [r,y]=profile[j],[r2,y2]=profile[j+1]
       quad(arch(a,y,r),arch(b,y,r),arch(b,y2,r2),arch(a,y2,r2),j===0?0xff591d:j<4?0x535369:0x46465e,j===0?2:7)
     }
     for(const t of [a,b])for(let j=1;j<profile.length-1;j++){
       const [r,y]=profile[j],[r2,y2]=profile[j+1]
       quad(arch(t,y,r),arch(t,y2,r2),arch(t,4.35,2.8),arch(t,4.35,2.71),black,7)
     }
   }
 }
 for(let i=0;i<72;i++){
   const a=i*turn/72,b=(i+1)*turn/72
   if(Math.abs(sin((a+b)*.5))>.425){
     quad(arch(a,4.21,2.84),arch(b,4.21,2.84),arch(b,6.683,4.44),arch(a,6.683,4.44),0x171736,7)
   }
   for(let j=0;j<5;j++){
     const h=6.665+j*.084,r=4.40+j*.025
     quad(arch(a,h,r),arch(b,h,r),arch(b,h+.045,r),arch(a,h+.045,r),0x777698,7)
     quad(arch(a,h+.045,r),arch(b,h+.045,r),arch(b,h+.085,r+.026),arch(a,h+.085,r+.026),0x252346,7)
   }
   const lat=t=>-.277+(pi/2+.277)*t/24
   const shell=(d,t)=>arch(d,8.275+4.691*sin(lat(t)),4.691*cos(lat(t)))
   for(let j=0;j<24;j++)quad(shell(a,j),shell(b,j),shell(b,j+1),shell(a,j+1),white,3)
 }
}

function gallery({box,rod,quad,sign,ball}){
 const dark=0x4c485b
 box(12.91,3.145,3.971,13.214,.081,5.475,0xffedd5)
 box(8.051,3.149,-1.425,3.411,.087,5.38,dark)
 box(13.139,3.145,-.193,6.733,.081,3.054,white)
 // 球の東側。中央の昇降路を避けて円形の事例パネルから奥の光の井戸へ。
 box(11.158,4.20,2.546,9.996,.24,8.05,dark)
 box(17.846,4.2,3.519,3.383,.24,6.106,dark)
 box(16.454,4.2,-.538,.656,.24,2.005,dark)
 box(12.91,7.557,1.265,13.372,.153,10.83,dark)
 for(const [x,z,w,d] of [[12.87,6.606,13.24,.128],[19.43,1.27,.12,10.73],[11.438,-1.527,10.37,.097],[9.632,-.02,.114,3.067],[11.477,1.388,3.609,.138],[13.265,-.05,.102,2.913],[16.52,-.52,.13,2.103],[6.38,3.99,.14,5.53]]){
   box(x,5.92,z,w,3.26,d,dark,6)
 }
 box(6.384,5.92,-1.348,.145,3.258,.31,dark,6)
 for(const [x,z,side] of [[8.04,-1.456,0],[6.493,2.43,pi/2],[6.493,4.38,pi/2],[8.886,6.51,pi],[11.04,6.51,pi],[13.37,6.51,pi],[12.0,1.49,0]]){
   const axis=(u,h,v)=>[x+u*cos(side)-v*sin(side),deck+h,z+u*sin(side)+v*cos(side)]
   for(const d of [-.46,.46]){
     rod(axis(d,1.45,0),axis(d,1.45,.063),.44,d>0?white:0x514498,d>0?0:6,48)
     if(d<0){
       for(let j=1;j<=6;j++){
         const r=.041*j+.095
         for(let t=0;t<32;t++){
           const p=a=>axis(d+r*cos(a),1.45+r*sin(a),.068)
           quad(p(t*turn/32),p((t+1)*turn/32),axis(d+(r+.007)*cos((t+1)*turn/32),1.45+(r+.007)*sin((t+1)*turn/32),.068),axis(d+(r+.007)*cos(t*turn/32),1.45+(r+.007)*sin(t*turn/32),.068),0x8674ed,2)
         }
       }
       rod(axis(d,1.22,.07),axis(d,1.22,.135),.087,black,0,24)
     }else{
       const p=axis(d,1.45,.071)
       if(x===8.04)sign(...p,.87,.87,side,7)
       const graphic=x===8.04?15:z<4?12:11
       const span=(u,v)=>axis(d+u*.87,1.45+v*.87,.074)
       quad(span(-.5,-.5),span(-.082,-.5),span(-.082,.5),span(-.5,.5),0xffffff,9,[(graphic%4)*.25+.001,.75-Math.floor(graphic/4)*.25+.001,.104,.248])
       if(x!==8.04)for(let j=0;j<14;j++){
         const y=1.69-j*.033,w=.241+.027*sin(j*4.)
         quad(axis(d+.034,y,.075),axis(d+w,y,.075),axis(d+w,y+.012,.075),axis(d+.034,y+.012,.075),0x535056)
       }
     }
   }
 }
 // Tellart Pledge Station。円筒内の同心の発光縁、奥の鏡。
 const at=(r,t,x)=>[x,5.931+r*sin(t),4.171+r*cos(t)]
 for(let i=0;i<72;i++){
   const a=turn*i/72,b=turn*(i+1)/72
   for(let j=0;j<7;j++){
     const r=1.318-.048*j,x=18.76+j*.077
     quad(at(r,a,x),at(r,b,x),at(r-.017,b,x+.018),at(r-.017,a,x+.018),j%2?0xcf6eff:0xb478ff,2)
     quad(at(r-.017,a,x+.018),at(r-.017,b,x+.018),at(r-.048,b,x+.077),at(r-.048,a,x+.077),0x755196,4)
   }
 }
 sign(19.334,5.931,4.171,2,2,pi/2,null,white,12)
 for(let i=0;i<10;i++)box(7.65+1.18*i,7.422,4.7,.156,.084,.14,0xf2e7dd,2)
 // 降り階段。二つの踏面列と中間踊り場、手摺と各段の小灯。
 box(18.04,mid-.093,-2.985,2.736,.186,2.099,dark)
 box(15.064,mid-.093,-2.985,3.251,.186,2.1,dark)
 box(12.933,3.75,-4.006,13.12,7.6,.115,dark)
 box(19.439,2.29,-1.76,.131,4.58,4.484,dark)
 box(16.608,3.479,-.76,.17,6.966,2.49,dark)
 for(let j=0;j<steps;j++){
   const y=stairLevel(j+1),x=stairX+.299*(j+.5),z=-1.94+.2*(j+.5)
   box(x,y-step/2,-2.95,.299,step,2.015,0x66616a)
   box(18.021,y+mid-ground-step/2,z,2.666,step,.2,0x66616a)
   box(x-.124,y+.004,-2.946,.024,.008,2.003,0x999496)
   box(18.021,y+mid-ground+.004,z-.081,2.642,.008,.027,0x999496)
   box(x,y+.012,-3.86,.092,.022,.041,amber,2)
   box(19.305,y+mid-ground+.012,z,.041,.022,.079,amber,2)
 }
 for(const x of [16.827,19.299]){
   rod([x,mid+.857,-1.94],[x,deck+.857,.46],.038,oak,1)
   for(const z of [-1.94,.46])rod([x,z>0?deck:mid,z],[x,(z>0?deck:mid)+.857,z],.023,steel)
 }
 for(const z of [-3.817,-1.837]){
   rod([10,.97,z],[13.61,mid+.857,z],.038,oak,1)
   rod([13.61,mid+.857,z],[16.7,mid+.857,z],.038,oak,1)
   for(const x of [10,13.61,16.7])rod([x,x===10?.04:mid,z],[x,x===10?.97:mid+.857,z],.025,steel)
 }
 for(const [x,z,w,d] of [[6.443,-1.295,.12,5.312],[9.69,-.014,.18,3.24],[12.085,1.354,4.84,.137],[18.785,1.354,1.55,.137],[12.978,-1.633,6.748,.121]]){
   box(x,1.535,z,w,3.071,d,dark)
 }
 // 1102～1103秒。協賛壁は進行方向の右、白地の返却案内は正面。
 box(6.525,1.552,-2.565,.066,3.084,2.804,0xede9da)
 sign(6.562,1.481,-2.237,.813,.74,-pi/2,16)
 box(6.583,1.462,-3.394,.049,.501,.227,0xaaa6a1)
 rod([6.608,1.457,-3.394],[6.625,1.457,-3.394],.077,0xfd2241,2,22)
 rod([6.626,1.457,-3.394],[6.63,1.457,-3.394],.033,0x871e33,0,18)
 box(8.189,1.542,-3.949,3.257,3.063,.069,0x605e60)
 sign(8.19,1.463,-3.909,2.935,2.425,0,9)
 box(6.68,.984,.241,.443,.16,2.17,oak,1)
 box(6.563,1.538,.241,.12,1.089,2.17,0xc6ac9e,2)
 for(let j=0;j<12;j++){
   rod([6.8,1.067,-.663+j*.161],[6.8,1.068,-.663+j*.161],.071,0x785e4a)
   if(j%3!==1)ball(6.76,1.129,-.663+j*.161,.078,0xf9d7eb,2)
 }
}
function shop({box,rod,ball,sign,quad}){
 const timber=0xddb88c
 box(12.962,.026,1.337,13.365,.021,10.72,0x827d78,10)
 // 左手の壁付棚と藍白の器、籠、薄い紙箱。映像上の品種ごとに分ける。
 box(12.294,1.493,1.55,4.559,3.01,.162,0xebd8c1)
 box(12.21,.445,1.986,4.362,.844,.728,0x9b5c37,1)
 for(let j=0;j<5;j++){
   const y=.87+j*.447
   box(12.246,y,1.997,4.434,.064,.717,timber,1)
   box(12.23,y-.045,2.217,4.38,.018,.023,amber,2)
   for(let i=0;i<13;i++){
     const x=10.348+i*.308
     if((i+j)%4===0){
       box(x,y+.16,2.03,.135,.257,.184,white)
       box(x,y+.179,2.131,.13,.116,.017,0x243779)
       for(let v=0;v<3;v++)box(x,y+.149+.029*v,2.142,.078,.007,.006,white)
     }else if(i%3!==1){
       rod([x,y+.034,2.044],[x,y+.161,2.044],.053,white,0,12,.085)
       rod([x,y+.144,2.044],[x,y+.158,2.044],.087,0x25447a,0,12)
       rod([x,y+.162,2.044],[x,y+.164,2.044],.073,0x999293,0,12)
     }else{
       for(let v=0;v<6;v++)box(x,y+.056+v*.027,2.002,.246+v*.008,.021,.279,v%2?0xb07f4f:timber,1)
     }
     if(i%3===0){
       box(x,y+.078,2.291,.117,.091,.012,white)
       sign(x,y+.076,2.299,.068,.068,0,1)
     }
   }
 }
 // カフェ開口、映像で確認したメニュー画面、木の受取台、ワッフルとサンド。
 box(16.23,1.58,.106,3.75,3.1,.14,0xb7a693)
 for(const x of [14.468,18.01])box(x,1.491,.86,.122,2.98,1.582,timber,1)
 box(16.32,2.86,.871,3.574,.124,.076,0xffefd7,2)
 box(16.26,.512,2.174,3.58,.962,.815,timber,1)
 box(16.26,1.012,2.17,3.76,.104,.94,0xe5b680,1)
 box(16.645,2.687,1.74,4.45,.901,.734,timber,1)
 box(18.416,1.439,1.763,.877,2.835,.7,timber,1)
 box(15.148,2.166,2.205,1.315,.785,.077,black)
 sign(15.148,2.166,2.249,1.262,.725,0,8)
 // 1204・1207・1234秒。ステンレスの台、焼き型、コーヒー機器と紙カップ。
 box(16.382,.582,.487,3.059,1.079,.621,steel,4)
 box(16.382,1.123,.49,3.121,.069,.678,0xc7bfad,4)
 for(const x of [15.136,15.927,16.716,17.518]){
   box(x,.599,.797,.688,.862,.012,0x958c82,4)
   box(x-.204,.797,.816,.072,.212,.027,black)
 }
 box(16.029,2.125,.361,2.382,.038,.389,0xffefde)
 for(let j=0;j<7;j++){
   const x=16.308+(j%4)*.144,y=2.147
   const h=.286+(j%3)*.045
   rod([x,y,.309+.123*(j%2)],[x,y+h,.309+.123*(j%2)],.063,0xc79966,1)
 }
 for(const x of [15.256,16.662]){
   box(x,1.225,.483,.422,.134,.516,steel,4)
   box(x,1.324,.461,.389,.057,.426,black)
   box(x,1.388,.423,.377,.066,.341,steel,4)
   rod([x-.176,1.457,.65],[x+.176,1.457,.65],.025,black)
   for(const d of [-.154,.154])rod([x+d,1.379,.513],[x+d,1.457,.65],.015,steel,4)
   rod([x+.138,1.225,.731],[x+.138,1.225,.758],.045,black)
   box(x-.079,1.225,.746,.069,.055,.018,0xea3c1c,2)
 }
 box(17.517,1.524,.46,.649,.737,.499,0x63585b,4)
 box(17.526,1.754,.788,.546,.204,.203,steel,4)
 box(17.526,1.286,.788,.553,.043,.203,steel,4)
 for(let i=0;i<4;i++){
   const x=17.312+i*.132
   rod([x,1.888,.542],[x,2.213+.081*(i%3),.542],.053,white,0,12,.064)
 }
 // 1212秒。紙の舟皿のバンズ、銀肌、刻んだ玉ねぎと手前の木口。
 box(16.276,1.152,2.596,2.115,.181,.093,timber,1)
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   const x=15.623+i*.377,z=2.113+j*.249
   box(x,1.095,z,.339,.063,.213,0xa9673b,1)
   for(const d of [-1,1])ball(x,1.174,z+d*.054,.101,0xf2a344,0,10,5,[1.48,.61,.53])
   ball(x,1.213,z,.096,i%2?0xb79a9e:0xa2a8b7,0,10,5,[1.39,.43,.56])
   for(let k=0;k<8;k++)box(x+.054*sin(k),1.254+.017*sin(k*2),z+.033*cos(k),.024,.019,.021,white)
 }
 box(15.476,1.169,1.924,.231,.21,.166,0xe0dbd0)
 for(let i=0;i<6;i++)rod([17.43,1.071+i*.022,2.33],[17.43,1.092+i*.022,2.33],.118,i%2?0xb47232:0xe5a34f,0,24)
 box(15.043,1.163,2.383,.232,.205,.274,black)
 box(15.043,1.278,2.527,.183,.102,.031,0xaed0fb,2)
 // 1195～1203秒。出口の脇の丸いロゴと縦幕。中央の両面ラックは窓側にも通路を残す。
 box(6.463,1.555,4.019,.087,3.084,5.274,0xe5d9c8)
 sign(6.512,1.733,4.432,1.015,1.015,-pi/2,1)
 rod([6.56,.049,3.347],[6.56,2.591,3.347],.018,black)
 for(let j=0;j<4;j++)box(6.564,.636+.501*j,3.298,.047,.035,.146,white)
 sign(6.568,1.447,3.004,.656,1.994,-pi/2,10)
 const [a,b,c,d]=rack,midZ=(c+d)*.5
 box((a+b)/2,.557,midZ,b-a,1.031,d-c,0x848989,4)
 box((a+b)/2,1.073,midZ,b-a+.022,.043,d-c+.031,steel,4)
 const fabric=[0xf4369f,0x3dcded,0x0cc66d,0x2043aa,0xeefc7e,0xe25371,0x286aca]
 for(const side of [-1,1]){
   const z=midZ+side*.335
   for(let i=0;i<10;i++)for(let j=0;j<2;j++){
     const x=a+.169+.253*i,y=.345+j*.405
     const col=fabric[(j+5+i*2)%7]
     rod([x,y+.194,midZ+side*.28],[x,y+.194,z],.009,steel,4,5)
     // 折った生地、対角線の帯、吊り下げ輪。
     const pos=(u,v,h)=>[x+u*.901-v*.433,y+u*.433+v*.901,z+side*h]
     const face=(u,v,w,k,l,color)=>quad(pos(u,v,l),pos(w,v,l),pos(w,k,l),pos(u,k,l),color)
     face(-.128,-.119,.128,.119,.01,col)
     face(-.128,.031,.128,.081,.012,fabric[(i+j)%7])
     face(-.13,-.119,-.089,.119,.013,col)
     face(.087,-.119,.13,.119,.013,col)
     rod(pos(.042,.117,0),pos(.046,.194,0),.012,col,0,4)
     rod(pos(.046,.194,0),pos(.09,.19,0),.01,col,0,4)
     rod(pos(.09,.19,0),pos(.074,.117,0),.012,col,0,4)
   }
 }
 for(let i=0;i<5;i++){
   const x=a+.335+i*.49,y=1.411+.13*cos(i*4),col=fabric[i]
   rod([x,1.09,midZ],[x,1.742,midZ],.009,steel,4,5)
   ball(x,y,midZ,.166,col,0,9,5,[.949,.876,.44])
   box(x,y+.098,midZ,.263,.196,.125,col)
   for(const t of [-1,1])rod([x+t*.108,y+.184,midZ],[x+t*.052,1.745,midZ],.019,col,0,6)
   rod([x-.052,1.745,midZ],[x+.052,1.745,midZ],.019,col,0,6)
   for(const t of [-1,1])quad([x-.132,y+.019,midZ+t*.067],[x+.132,y+.094,midZ+t*.067],[x+.132,y+.148,midZ+t*.067],[x-.132,y+.073,midZ+t*.067],fabric[(i+4)%7])
 }
 // 窓側の物販台。扉と避難幅に掛けない。
 for(const [a,b,lo,hi] of counters.slice(2)){
   const x=(a+b)/2,z=(lo+hi)/2
   box(x,.45,z,b-a,.846,hi-lo,0x826451,1)
   box(x,.906,z,b-a+.02,.084,hi-lo+.014,timber,1)
   for(let j=0;j<3;j++){
     const y=.997+j*.377
     box(x,y,z,b-a,.057,hi-lo,steel,4)
     for(let i=0;i<Math.floor((b-a)/.267);i++){
       const u=a+.172+i*.251
       const color=[0x163b97,0xfd368d,0xf9cb1d,0x22b385,0xf1652d][(i+2*j)%5]
       box(u,y+.121,z,.214,.183,.453,color)
       box(u,y+.13,z-.23,.14,.041,.018,white)
       rod([u-.059,y+.212,z],[u-.059,y+.271,z],.012,color)
       rod([u+.059,y+.212,z],[u+.059,y+.271,z],.012,color)
       rod([u-.059,y+.271,z],[u+.059,y+.271,z],.012,color)
     }
   }
 }
 // 1195～1198秒。窓側の卓上花は記録時のみの配置。天井ルーバーと奥の可動棚。
 for(let i=0;i<51;i++){
   const x=6.605+i*.252
   if([9.49,12.67,15.81,18.64].every(p=>Math.abs(p-x)>.063))
     box(x,3.047,3.945,.021,.126,5.064,0xe1ddd7)
 }
 box(19.409,1.58,4.092,.091,3.08,5.059,oak,1)
 for(let i=0;i<6;i++){
   const z=1.656+i*.977
   box(19.15,1.507,z,.503,2.988,.049,timber,1)
   box(19.15,.796+i*.426,4.095,.506,.046,4.915,timber,1)
   if(i===5)break
   for(let j=0;j<4;j++){
     const y=1.268+.427*((i+j)%3)
     box(19.066,y+.088,z+.163+j*.217,.251,.28,.177,[0xb67551,0xe4ddce,0x1f375e][(i*j)%3])
   }
 }
 const x0=14.488,z0=5.529
 rod([x0,1.779,z0],[x0,1.97,z0],.091,white,0,12,.104)
 for(let j=0;j<7;j++){
   const a=2.4*j,u=cos(a),v=sin(a)
   const x=x0+.171*u,z=z0+.173*v,y=2.16+.176*cos(j*1.78)
   rod([x0,1.943,z0],[x,y,z],.006,0x4b6e39,0,4)
   const point=(t,w,h)=>[x0+t*u-v*w,h,z0+t*v+u*w]
   const h=1.943+(y-1.943)*.63
   quad(point(.107,0,h),point(.186,-.037,h-.029),point(.247,0,h-.02),point(.185,.042,h+.006),0x506739)
   for(let k=0;k<5;k++){
     const p=turn*k/5
     ball(x+.036*cos(p),y+.036*sin(p),z+.019*cos(p),.028,[0xb1276d,0xd86950,white][j%3],0,6,3)
   }
 }
 for(const x of [7.31,8.78]){
   box(x,1.559,6.194,.083,3.093,.104,timber,1)
   box(x+(x<8?-.343:.343),1.512,6.129,.676,2.967,.068,steel,4)
 }
 box(8.05,3.011,6.193,1.45,.128,.115,timber,1)
}

function eventSpace({box,rod,ball}){
 // RAU Event Space。中庭からは開放しない。二層の吹抜け・建具・家具・提灯。
 box(-13.914,3.797,-1.251,10.994,7.554,.092,0xcdb493,1)
 box(-7.532,2.023,-1.251,2.033,4.025,.092,0xcdb493,1)
 box(-12.939,4.204,.025,13.114,.199,2.557,0xcfb89a,1)
 for(let i=0;i<13;i++)box(-18.83+i*.994,4.93,1.256,.055,1.61,.062,0xe4c598,1)

 for(let j=0;j<6;j++){
   const x=-18.92+j*2.07
   box(x,2.06,1.22,.166,4.06,.226,0xe4c598,1)
 }
 for(const [x,z] of [[-17.99,3.29],[-16.03,5.071],[-14.47,2.83],[-11.97,4.85],[-10.04,2.96],[-8.12,4.38]]){
   rod([x,.03,z],[x,.086,z],.31,black,0,12)
   rod([x,.03,z],[x,.744,z],.052,black)
   rod([x,.726,z],[x,.779,z],.537,0x47403b,0,20)
   for(const dx of [-.787,.787]){
     const red=dx<0?0xbd554f:0xbe8e83
     box(x+dx,.45,z,.423,.049,.427,red)
     box(x+1.24*dx,.676,z,.049,.426,.427,red)
     for(const dz of [-.173,.173])rod([x+dx,.041,z+dz],[x+dx,.45,z+dz],.018,red)
   }
 }
 for(const x of [-15.112,-10.209]){
   rod([x,4.52,4.29],[x,7.506,4.29],.011,black)
   ball(x,4.206,4.29,.519,0xffe8bf,2,18,10,[1,1.29,1])
   for(let j=0;j<17;j++){
     const radius=Math.sqrt(1-((j-8)/9)**2)*.52
     rod([x,3.611+j*.074,4.29],[x,3.619+j*.074,4.29],radius,0xe1be93,0,18)
   }
 }
}
function garden({quad,rod,box}){
 // 4K 1253・1262・1266秒と局所点群。石は既存。基部の下草、分枝、穂を補う。
 let seed=12874
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(const [x,z,h] of [[-19.43,7.59,1.18],[-18.59,7.83,.74],[-16.76,7.73,1.39],[-13.1,7.69,1.53],[-11.63,7.87,1.21],[-8.19,7.95,1.17],[-6.63,7.711,1.65],[-4.53,8,.96],[10.89,8.14,1.37],[12.27,8,1.49],[13.8,8.2,.98],[15.29,7.85,1.83],[17.66,8,1.22],[18.806,8.132,1.312],[20.09,7.972,1.25]]){
   for(let i=0;i<6;i++){
     const a=turn*random(),r=.145+random()*.326,H=h*(.61+.39*random())
     const u=r*cos(a),v=r*sin(a)*.67
     const base=[x+.19*u,.027,z+.19*v],top=[x+u,H,z+v]
     rod(base,top,.012,0x6d5239,8,5,.004)
     for(let j=0;j<8;j++){
       const f=.23+.086*j,b=random()*turn
       const P=[x+u*(.19+.81*f),f*H+.027*(1-f),z+v*(.19+.81*f)]
       const Q=[P[0]+.161*cos(b),P[1]+.197*random(),P[2]+.121*sin(b)]
       rod(P,Q,.0045,0x765740,8,3,.002)
       for(let k=0;k<4;k++){
         const d=b+k*2.2,leaf=[0x638337,0x9da14b,0x738539,0x456132,0x974535][Math.floor(random()*5)]
         const at=(l,t)=>[Q[0]+cos(d)*l-sin(d)*t,Q[1]+l*.58+Math.abs(t)*.52,Q[2]+sin(d)*l+cos(d)*t]
         quad(Q,at(.042,.028),at(.086,0),at(.042,-.025),leaf,8)
       }
     }
   }
 }
 for(const [x,z,h,r,num] of [[4.042,8.227,1.53,.793,420],[5.56,8.916,.372,.19,44],[6.19,7.86,.55,.326,57],[3.13,8.71,.254,.21,31],[11.66,8.94,.48,.24,40],[-14.39,7.722,.366,.253,36],[-9.97,7.95,.42,.214,35]]){
   for(let j=0;j<num;j++){
     const a=turn*random(),u=cos(a),v=sin(a),w=.005+.013*random()
     const radius=r*(.44+.56*random()),high=h*(.48+.67*random())
     const at=(t,d)=>[x+u*radius*(.162+t*.57+t*t*.62)+v*d,.032+high*(2.58*t-1.84*t*t),z+v*radius*(.162+t*.57+t*t*.62)-u*d]
     const col=x===4.042?[0xe0bd77,0xfde1a2,0xd6ac63,0xcda958][j%4]:[0x858a37,0x667330,0x99a442][j%3]
     for(let k=0;k<5;k++){
       const b=k*.2,e=b+.2
       quad(at(b,-w*(1-b)),at(b,w*(1-b)),at(e,w*(1-e)),at(e,-w*(1-e)),col,8)
     }
   }
 }
 // 06OC95970E・06OC95980A の高さ分布と RAU の側面。既存の旗竿の足元から
 // ガラス面の際まで。側面出入口と北隣の通路には石を延ばさない。
 for(const [a,b,west] of westBeds){
   const east=-20.03
   box((west+east)/2,.019,(a+b)/2,east-west,.023,b-a,0xb9a78b,8)
   for(let z=a+.09;z<b-.039;z+=.176)for(let x=west+.094;x<east-.036;x+=.169){
     const u=x+(random()-.5)*.075,v=z+(random()-.5)*.086,r=.07+random()*.073
     const top=[u+.037,.07+random()*.067,v-.022]
     const color=[0x9a795e,0xb49a7c,0xd2bd9b,0x9e9174,0xd9bf95][Math.floor(random()*5)]
     const p=i=>[u+cos(turn*i/5)*r,.029,v+sin(turn*i/5)*r]
     for(let i=0;i<5;i++)quad(p(i),p(i+1),top,top,color,8)
   }
 }
 for(const [x,z,h] of [[-22.8,6.72,.47],[-21.3,6.67,.268],[-20.64,6.3,.45],[-23.72,2.8,.37],[-22.93,1.69,.45],[-22.55,-2.26,.53],[-22.16,-4.35,.614],[-23.7,-5.61,.317]]){
   for(let i=0;i<42;i++){
     const a=random()*turn,r=random()*.36,H=h*(.36+.82*random())
     const at=(t,y,w)=>[x+t*cos(a)-w*sin(a),y,z+t*sin(a)+w*cos(a)]
     const col=i%4?0x73863d:0x988e43
     quad(at(.042,.034,-.01),at(.042,.034,.01),at(r,H,.021),at(r,H,-.021),col,8)
     quad(at(r,H,-.021),at(r,H,.021),at(r+.096,H*.912,0),at(r+.096,H*.912,0),col,8)
   }
 }
 // 1253秒。オランダの「オ」の背後、前傾した案内板と鋼の脚。
 for(const x of [2.833,3.31])rod([x,.041,8.58],[x,1.189,8.58],.017,steel,4)
 quad([2.721,1.058,8.822],[3.441,1.058,8.822],[3.441,1.328,8.339],[2.721,1.328,8.339],white)
 for(let i=1;i<=9;i++){
   const h=i*.025,z=8.822-h*1.789
   quad([2.802,1.061+h,z],[3.378,1.061+h,z],[3.378,1.064+h,z-.00537],[2.802,1.064+h,z-.00537],0x808080)
 }
 for(const [x,z] of [[3.05,9.02],[5.774,8.816],[6.881,8.844],[9.634,8.814],[13.678,8.947],[19.451,8.717]]){
   box(x,.272,z,.103,.517,.117,0x48403a)
   box(x,.531,z,.136,.032,.163,0x494344)
 }
}
export function netherlandsGeometry(T){
 const batch=makeBatch(T)
 for(const build of [atrium,rise,dome,gallery,shop,eventSpace,garden])build(batch)
 return batch.finishGeometry()
}
export function netherlandsVisit(front,light,T){
 const label=labels(T)
 const visitor=new T.Vector3()
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,
   uniforms:{...light.uniforms,label:{value:label},visitor:{value:visitor}}})
 const mesh=new T.Mesh(netherlandsGeometry(T),mat)
 mesh.name='蘭　中庭と展示・カフェ・低木'
 front.add(mesh)
 // 手元のオーブは受取棚を通過後から返却台まで。常にカメラと同じ距離で画角に合わせる。
 const sphere=new T.SphereGeometry(.062,24,14)
 const colors=[]
 for(let i=0;i<sphere.attributes.normal.count;i++){
   const n=sphere.attributes.normal
   const glow=.64+.29*n.getZ(i)+.21*n.getY(i)-.13*n.getX(i)
   colors.push(glow,glow,glow)
 }
 sphere.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const orb=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xffe2c2,vertexColors:true}))
 orb.name='蘭　エネルギーオーブ'
 orb.visible=false
 mesh.add(orb)
 const inverse=front.quaternion.clone().invert()
 let held=false
 function update(camera){
   visitor.copy(camera.position).sub(front.position).applyQuaternion(inverse)
   const {x,y,z}=visitor
   if(x>3.57&&x<5.84&&z>-.08&&z<3.52&&y<2.28)held=true
   if(z>6.8||x>6.16&&z>-.21&&y<2.16||y>7.1)held=false
   orb.visible=held
   if(!held)return
   const v=Math.tan(camera.fov*pi/360)*.44
   orb.position.set(.55*v*Math.min(camera.aspect,1),-.814*v,-.44)
     .applyQuaternion(camera.quaternion).applyQuaternion(inverse).add(visitor)
   orb.quaternion.copy(inverse).multiply(camera.quaternion)
   orb.scale.setScalar(Math.min(1,3.37*v,4.9*v*camera.aspect))
   const charge=y<2.18&&Math.hypot(x-5.94,z+1.32)<1.66
   orb.material.color.setHex(charge?0xff988b:y>5&&x>5.4?0xec91ff:z< -5||y>3.16?0x98caff:0xffe3c5).multiplyScalar(1.49)
 }
 return {update,level:netherlandsLevel,dispose(){
   front.remove(mesh)
   for(const m of [orb,mesh]){m.geometry.dispose();m.material.dispose()}
   label.dispose()
 }}
}
