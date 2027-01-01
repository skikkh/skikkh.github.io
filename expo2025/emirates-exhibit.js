// P18 館内の展示と什器。位置は会期4K（xo-Qa4gji8Q 25〜60秒）と会期中の館内写真の床際を、測点の柱へ合わせて戻したもの。
// 人物像・展示品・商品・映像は作らない。判読できない本文は、行の位置と濃さだけを細い線で表す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {emiratesOutline as outline,emiratesDoors as doors,emiratesSide as slant,emiratesCurve as curve,emiratesRoom as room,emiratesLow as low,emiratesPlinths as plinths,emiratesTables as tables,emiratesBoards as boards,emiratesRocket as rocketAt,emiratesConsoles as consoles,emiratesSolar as solar,emiratesLoom as loom,emiratesLoomAt as loomAt,emiratesScreens as screens,emiratesHalls as halls,emiratesHallDoors as hallDoors,emiratesReception as reception,emiratesStands as stands18,emiratesDiscs as discs,emiratesShop as shop,emiratesCabinets as cabinets,emiratesScreen as screen,emiratesPosts as posts} from './emirates-interior-data.js'

const dirt='if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);'
// 館内の明るさ。昼は散乱光、夜は暖色の天井灯を受けた色へ寄せる。
function indoor(mat,day,night,mix=.55){
 mat.fragmentShader=mat.fragmentShader.replace(dirt,'').replace('if(any(isnan(result))',`result=mix(result,base*mix(vec3(${day}),vec3(${night}),night),${mix.toFixed(2)});if(any(isnan(result))`)
 return mat
}
// 太い麻縄を平たく編んだ目。q は目の数。遠くでは平均の色へ戻す。
const jute=`
vec3 jute18(vec2 q){
 float w18=max(fwidth(q.x),fwidth(q.y)),near18=1.-smoothstep(.22,.85,w18),line18=floor(q.y);
 q.x+=.5*mod(line18,2.);
 vec2 cell18=floor(q),f18=fract(q)-.5;
 float h18=fract(sin(dot(cell18,vec2(127.1,311.7)))*43758.5453);
 float tuft18=1.-smoothstep(.08,.56,length(f18*vec2(.86,1.06)));
 float twist18=sin((f18.x+1.5*f18.y)*19.+h18*6.)*(1.-smoothstep(.03,.14,w18));
 float drift18=fract(sin(dot(floor(q/vec2(7.,3.)),vec2(41.3,289.1)))*24634.6345);
 return mix(vec3(.66,.545,.40),vec3(.80,.70,.545),.62*h18*near18+.38*drift18)*mix(.86,.50+.56*tuft18+.05*twist18,near18);
}
void main(){`
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
// 三角形をためて一つの部材にする。
function sheet(){
 const p=[],uv=[],c=[]
 const quad=(a,b,d,e,ua=[0,0],ub=[1,0],ud=[1,1],ue=[0,1],k)=>{
  for(const q of [a,b,d,d,e,a])p.push(...q)
  for(const q of [ua,ub,ud,ud,ue,ua])uv.push(...q)
  if(k)for(let i=0;i<6;i++)c.push(...k)
 }
 const done=(root,mat,name)=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(c.length)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  const m=new T.Mesh(g,mat);m.name=name;root.add(m);return m
 }
 return {quad,done,p,uv,c}
}
function canvas(w,h){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 const c=pen(cv.getContext('2d'),letters);return c?{cv,c}:null
}
function printed(light,cv,anisotropy=4){
 const tex=new T.CanvasTexture(cv);tex.anisotropy=anisotropy
 const mat=light.material(0,tex,[1,1,1]);mat.addEventListener('dispose',()=>tex.dispose())
 return mat
}
// インスタンスの棒と箱。色は個別に持つ。
function parts(root,geometry,mat,name){
 const list=[],o=new T.Object3D(),up=new T.Vector3(0,1,0),d=new T.Vector3()
 const box=(x,y,z,w,h,t,k,yaw=0,pitch=0)=>{o.position.set(x,y,z);o.rotation.set(pitch,yaw,0,'YXZ');o.scale.set(w,h,t);o.updateMatrix();list.push([o.matrix.clone(),k])}
 const bar=(a,b,w,t,k)=>{o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);o.scale.set(w,d.length(),t);o.quaternion.setFromUnitVectors(up,d.normalize());o.updateMatrix();list.push([o.matrix.clone(),k])}
 const done=()=>{
  const m=new T.InstancedMesh(geometry,mat,list.length),tone=new T.Color()
  list.forEach(([q,k],i)=>{m.setMatrixAt(i,q);m.setColorAt(i,tone.set(k).convertLinearToSRGB())})
  m.name=name;m.computeBoundingSphere();root.add(m);return m
 }
 return {box,bar,done}
}

// 40秒・45秒の曲面の案内板。題と図の表記は読めるとおり。本文は行の配置と濃さのみ。協賛者の標章は置かない。
export function emiratesInteriorInfo(root,light){
 const s=canvas(1329,1134);if(!s)return
 const {cv,c}=s,rnd=random(17);c.scale(.75,.75)
 c.fillStyle='#e9e8e1';c.fillRect(0,0,1772,1512);c.fillStyle='#35352f'
 c.textAlign='center';c.font='500 50px sans-serif';[...'大地から天空へ'].forEach((t,i)=>c.fillText(t,1016,268+i*61))
 // 日本語の本文は縦の14行。
 c.strokeStyle='rgba(66,66,60,.72)';c.lineWidth=2
 for(let n=0;n<14;n++){
  const x=926-n*53,rows=[34,51,51,50,51,18,51,51,38,51,51,51,51,48][n]
  for(let j=0;j<rows;j++){
   const y=232+j*17.2
   if(rnd()<.05)continue
   c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y)
   if(rnd()>.3){c.moveTo(x-5,y+6);c.lineTo(x+6,y+6)}
   if(rnd()>.3){c.moveTo(x-1,y-3);c.lineTo(x-2,y+9)}
   /* 読めない行。文字に見せかけないため描かない（未確認） */
  }
 }
 c.fillStyle='#35352f';c.direction='rtl';c.textAlign='right';c.font='600 47px Arial,sans-serif';c.fillText('من الأرض إلى الأثير',1500,560,330)
 const lines=(y,n,right,left,gap)=>{for(let k=0;k<n;k++){let x=left+(k===n-1?rnd()*90:0);const end=right;c.beginPath();while(x<end){const w=7+rnd()*22;c.moveTo(x,y+k*gap);c.lineTo(Math.min(end,x+w),y+k*gap+(rnd()-.5)*2);x+=w+5+rnd()*6}/* 読めない行。文字に見せかけないため描かない（未確認） */}}
 c.strokeStyle='rgba(66,66,60,.62)';c.lineWidth=2.2
 lines(640,1,1500,1210,20);lines(688,4,1500,1120,24);lines(806,3,1500,1130,24);lines(900,4,1500,1110,24)
 lines(1030,1,1500,1110,24);lines(1070,5,1500,1110,24);lines(1212,5,1500,1110,24)
 c.direction='ltr';c.textAlign='left';c.fillStyle='#35352f';c.font='500 42px Arial,sans-serif';c.fillText('Earth to Ether',1190,1432,300)
 // 板の継ぎ目。
 c.fillStyle='rgba(60,60,56,.55)';c.fillRect(1540,0,3,1512)
 plan(c)
 const mat=indoor(printed(light,cv),'.92,.91,.87','.62,.55,.44')
 // 板は角度1.45ラジアン、幅1.77m。案内図は左下にある。
 const center=[.314,-12.486],radius=1.22,a0=2.70,a1=1.25,S=sheet()
 const at=(t,y)=>[center[0]+radius*Math.cos(a0+(a1-a0)*t),y,center[1]+radius*Math.sin(a0+(a1-a0)*t)]
 for(let i=0;i<36;i++){const t=i/36,q=(i+1)/36;S.quad(at(t,.42),at(q,.42),at(q,1.93),at(t,1.93),[t,0],[q,0],[q,1],[t,1])}
 S.done(root,mat,'P18 館内の案内板')
}
// 館内図。外形・扉・低い壁は、画像と同じ向き（正面のガラスを左）に実寸の座標から描く。
function plan(c){
 const k=8.6,X=u=>300+(u+8.4)*k,Y=v=>1082+(v+41.03)*k
 const path=(p,close)=>{c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(X(u),Y(v)):c.moveTo(X(u),Y(v)));if(close)c.closePath()}
 path(outline,true);c.fillStyle='#e6ebec';c.fill();c.strokeStyle='#9da19e';c.lineWidth=5;c.stroke();c.strokeStyle='#e9ecec';c.lineWidth=2;c.stroke()
 // 出口・入口と、両側壁の切れ目。
 c.strokeStyle='#e6ebec';c.lineWidth=9
 for(const p of [[[-8.4,doors[0][0]],[-8.4,doors[2][1]]],[[-8.4,doors[3][0]],[-8.4,doors[5][1]]],[[1.2,slant(1.2)],[3.4,slant(3.4)]],[[36.5,0],[38.6,0]]]){path(p);c.stroke()}
 c.strokeStyle='#a9adab';c.lineWidth=3
 path(curve);c.stroke();for(const p of room){path(p);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;for(const [u,v] of discs){c.beginPath();c.arc(X(u),Y(v),7,0,Math.PI*2);c.stroke()}
 c.fillStyle='#4b4d49';c.textAlign='center'
 const label=(u,v,ar,ja,en,size=12)=>{
  const x=X(u),y=Y(v);c.direction='rtl';c.font=`500 ${size}px Arial,sans-serif`;c.fillText(ar,x,y-size*1.25)
  c.direction='ltr';c.font=`500 ${size}px sans-serif`;c.fillText(ja,x,y);c.font=`500 ${size}px Arial,sans-serif`;c.fillText(en,x,y+size*1.2)
 }
 label(-3.6,-34.4,'الدكان','ショップ','Shop');label(17,-29.6,'المطعم','レストラン','Restaurant')
 label(2.6,-20.4,'مستكشفو الفضاء','宇宙探検家たち','Explorers of Space');label(16.6,-14.4,'محفزو الرعاية الصحية','医療・健康分野の貢献者たち','Catalysts of Healthcare')
 label(34.5,-16.6,'إرث منسوج','伝統が紡ぐ未来','Woven Legacies');label(23.6,-6.2,'أمناء الاستدامة','サステナビリティ分野の先駆者たち','Stewards of Sustainability')
 label(4,-4.2,'جذور وطن','国家のルーツ','Roots of a Nation');label(-4.4,-10.6,'أنت هنا','現在位置','You are here',10)
 c.beginPath();c.arc(X(.1),Y(-11),6,0,Math.PI*2);c.fill()
 label(-16.4,-31.2,'مخرج','出口','Exit');label(-16.4,-9.2,'مدخل','入口','Entrance')
 c.strokeStyle='#33352f';c.lineWidth=3
 for(const [v,d] of [[-31.4,-1],[-9.3,1]]){const x=X(-10.6),y=Y(v)-3;c.beginPath();c.moveTo(x-15,y);c.lineTo(x+15,y);c.moveTo(x+d*5,y-9);c.lineTo(x+d*15,y);c.lineTo(x+d*5,y+9);c.stroke()}
}

// 45秒の編み物。太い麻の目に、茶色の糸を厚く縫い付けた3言語の題。
export function emiratesInteriorMat(root,light){
 const s=canvas(1024,1024);if(!s)return
 const {cv,c}=s
 c.fillStyle='#fff';c.fillRect(0,0,1024,1024);c.fillStyle=c.strokeStyle='#000';c.lineJoin=c.lineCap='round'
 const sew=(t,x,y,w,font,line)=>{c.font=font;c.lineWidth=line;c.strokeText(t,x,y,w);c.fillText(t,x,y,w)}
 c.textAlign='center';c.direction='rtl';sew('من الأرض إلى الأثير',520,470,800,'500 132px Arial,sans-serif',7)
 c.direction='ltr';sew('大地から天空へ',520,645,830,'400 132px sans-serif',6)
 sew('E A R T H   T O   E T H E R',500,775,740,'500 76px Arial,sans-serif',5)
 const mat=indoor(printed(light,cv),'1.05,1.02,.94','.62,.50,.37')
 mat.fragmentShader=mat.fragmentShader.replace('void main(){',jute).replace('if(mapped)base=texture2D(tex,U).rgb;',`if(mapped){
  float thread18=1.-texture2D(tex,U).r;
  float above18=1.-texture2D(tex,U+vec2(.0022,.0022)).r,below18=1.-texture2D(tex,U-vec2(.0022,.0022)).r;
  vec3 cloth18=jute18(vec2(U.x*2.55,U.y*2.45)*vec2(38.,34.));
  float stitch18=.5+.5*sin((U.x+U.y)*760.);stitch18=mix(.5,stitch18,1.-smoothstep(.4,2.6,fwidth((U.x+U.y)*760.)));
  base=mix(cloth18,vec3(.34,.245,.19)*(.86+.28*stitch18),smoothstep(.35,.65,thread18));
  base*=1.+.34*(below18-above18);
 }`)
 mat.side=T.DoubleSide
 const x=.314,z=-12.486,a0=2.70,a1=4.62,S=sheet()
 // 柱の高さ約2.5mから垂れ、裾で外へ広がって床の敷物へつながる。上の縁は緩く波打つ。
 const pos=(u,v)=>{
  const a=a0+(a1-a0)*u+(1-v)*(u-.5)*.34,top=2.44+.09*Math.sin(u*7)-.22*Math.pow(Math.abs(u-.5)*2,6),y=.022+(top-.022)*v
  const r=1.20+.52*Math.pow(1-v,2.6)+.03*Math.sin(u*12+v*3)+.045*Math.pow(1-v,1.5)*Math.sin(u*17)
  return [x+r*Math.cos(a),y,z+r*Math.sin(a)]
 }
 for(let j=0;j<12;j++)for(let i=0;i<36;i++){
  const u=i/36,U=(i+1)/36,v=j/12,V=(j+1)/12
  S.quad(pos(u,v),pos(U,v),pos(U,V),pos(u,V),[1-u,v],[1-U,v],[1-U,V],[1-u,V])
 }
 S.done(root,mat,'P18 館内の編み物')
}

// 案内板を支える格子、売場の柱を囲む格子、衝立。割った材を縄で結ぶ。
export function emiratesInteriorLattice(root,light){
 const mat=indoor(light.material(5,null,[1,.92,.80]),'.96,.84,.66','.66,.45,.27',.62)
 const wood=parts(root,new T.BoxGeometry(1,1,1),mat,'P18 館内の格子'),tie=[0x5a4030,0x4e382b],tones=[0xd9b98a,0xc9a473,0xe3c79a,0xbd9868]
 const pole=(u,v,yaw,h,k,base=.02)=>wood.box(u,base+h/2,v,.041,h,.038,tones[k%4],yaw)
 {
  const x=.314,z=-12.486,r=1.10,a0=1.35,a1=4.95,steps=34,rows=[.12,.43,.74,1.05,1.36,1.68,1.99,2.30]
  const at=(a,q)=>[x+q*Math.cos(a),z+q*Math.sin(a)]
  for(let i=0;i<steps;i++){const a=a0+(a1-a0)*i/(steps-1),p=at(a,r);pole(p[0],p[1],-a,2.42+.09*((i*37%11)/10),i)}
  for(const [j,y] of rows.entries())for(let i=0;i<steps-1;i++){
   const a=a0+(a1-a0)*i/(steps-1),b=a0+(a1-a0)*(i+1)/(steps-1),m=(a+b)/2,p=at(m,r-.036),q=at(a,r)
   wood.box(p[0],y,p[1],2*r*Math.sin((b-a)/2)+.004,.036,.034,tones[(i+j)%4],Math.PI/2-m)
   // 縄の結びは縦材の3本に1本。45秒の近景では黒みのある細い縄を十字に巻く。
   if((i+j)%3===0)wood.box(q[0],y,q[1],.052,.050,.056,tie[i%2],-a)
  }
 }
 for(const [n,[u,v,r]] of shop.entries()){
  const steps=30,rows=[.10,.33,.56,.79,1.02,1.25,1.48,1.71,1.94]
  for(let i=0;i<steps;i++){
   const a=i*Math.PI*2/steps,c=Math.cos(a),s=Math.sin(a);pole(u+r*c,v+r*s,-a,2.08+.06*((i*29+n)%7)/6,i+n)
   for(const [j,y] of rows.entries()){
    const m=a+Math.PI/steps,q=r-.036
    wood.box(u+q*Math.cos(m),y,v+q*Math.sin(m),2*r*Math.sin(Math.PI/steps)+.004,.034,.034,tones[(i+j)%4],Math.PI/2-m)
    if((i+j)%4===0)wood.box(u+r*c,y,v+r*s,.05,.046,.054,tie[i%2],-a)
   }
  }
 }
 {
  const [a,b,h]=screen,len=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),steps=9
  for(let i=0;i<=steps;i++){const t=i/steps;pole(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,yaw,h,i)}
  for(let y=.12,j=0;y<h;y+=.185,j++)wood.box((a[0]+b[0])/2-.02,y,(a[1]+b[1])/2+.02,len+.14,.034,.034,tones[j%4],yaw)
 }
 loomFrame(wood);latticeStands(wood)
 wood.done()
}

// 敷物・ガラスの円盤・台・円卓・売場の戸棚・レストランの低い壁。
export function emiratesInteriorRooms(root,light){
 rug(root,light);floorTitles(root,light);glassDiscs(root,light)
 // 同じ材質の部品は区画をまたいで一つの形にまとめ、描画の回数を増やさない。
 const plain=sheet(),rope=sheet(),round=[],glow=sheet(),print=sheet(),card=sheet()
 rocket(root,light,plain,glow);sun(plain,rope,card,round);tilted(rope,card);loomCloth(print,card,round);legacies(plain,glow,print)
 stands(root,light,plain);space(root,light,rope,round)
 glowing(root,light,glow);printing(root,light,print);cards(root,light,card)
 // 淡い無地の什器と低い壁。仕上げは写真で見える範囲の色だけを使う。
 const pale=parts(root,new T.BoxGeometry(1,1,1),indoor(light.material(0,null,[1,1,1]),'.90,.885,.85','.62,.52,.40'),'P18 淡色の壁と什器')
 const wall=(p,h,t,k)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],n=Math.hypot(c-a,d-b);pale.box((a+c)/2,h/2+.006,(b+d)/2,n+t*.55,h,t,k,-Math.atan2(d-b,c-a))}}
 wall(curve,low,.11,0xe3dfd5);for(const p of room)wall(p,low,.11,0xe3dfd5)
 for(const [a,b,t,h] of cabinets){wall([a,b],h,t,0xddd5c4);const y=-Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.hypot(b[0]-a[0],b[1]-a[1]);pale.box((a[0]+b[0])/2,.03,(a[1]+b[1])/2,n+.02,.05,t+.01,0x8f897d,y);pale.box((a[0]+b[0])/2,h+.016,(a[1]+b[1])/2,n+.06,.024,t+.05,0xe8e2d6,y)}
 {// 売場の戸棚の上の棚板。60秒の奥、床から約1.35m。
  const [a,b,t]=cabinets[0],y=-Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.hypot(b[0]-a[0],b[1]-a[1])
  pale.box((a[0]+b[0])/2,1.34,(a[1]+b[1])/2,n,.035,t*.8,0xc8a878,y)
  for(const q of [a,b])pale.box(q[0],1.13,q[1],.035,.45,.035,0xc8a878,y)
 }
 fittings(pale)
 pale.done()
}

// 麻の敷物。写真と映像に写る縁は実座標、写っていない縁は柱を避けて結んだ近似。
// 宇宙の説明台の右では、白い床が湾のように入り込む（会期写真2枚で0.15m以内に一致）。
const weave=[
 // 入口の案内から宇宙まで。
 [[.89,-11.44],[.92,-10.78],[.89,-10.22],[.50,-9.89],[.11,-9.86],[-.17,-10.22],[-.44,-10.59],[-1.13,-10.58],[-1.90,-10.76],[-2.36,-11.10],[-2.62,-11.90],[-2.55,-12.80],[-2.72,-14.40],[-2.70,-16.00],[-2.95,-17.60],[-3.90,-19.40],[-4.48,-20.47],[-4.82,-20.85],[-4.96,-21.24],[-4.85,-21.66],[-5.10,-22.05],[-5.12,-22.50],[-4.85,-22.80],[-4.72,-23.80],[-4.80,-25.20],[-4.62,-26.60],[-4.30,-27.70],[-3.60,-27.94],[-2.66,-27.52],[-1.60,-27.20],[-.70,-26.00],[.40,-24.60],[1.60,-23.40],[3.20,-22.95],[4.60,-23.30],[5.90,-24.60],[7.50,-23.90],[8.60,-22.70],[9.30,-21.60],[9.55,-20.20],[9.45,-18.60],[9.31,-17.96],[8.79,-17.66],[8.94,-17.37],[9.95,-17.37],[10.30,-16.70],[10.35,-16.14],[9.70,-15.00],[8.94,-14.39],[8.50,-13.80],[7.50,-14.02],[6.95,-13.25],[6.33,-14.15],[5.50,-13.76],[5.05,-14.35],[4.30,-14.60],[3.90,-15.35],[3.50,-15.45],[3.10,-15.10],[2.80,-15.15],[2.50,-15.55],[2.20,-15.80],[1.95,-15.75],[1.60,-15.50],[1.30,-15.35],[1.02,-15.05],[.98,-14.40],[1.25,-13.40],[1.38,-12.40]],
 // 医療とサステナビリティ。
 [[11.49,-16.11],[11.60,-16.80],[11.41,-17.41],[10.80,-18.00],[10.64,-18.54],[11.10,-19.60],[12.60,-20.55],[14.60,-20.95],[16.60,-21.60],[18.60,-21.85],[20.90,-21.90],[22.90,-22.60],[24.31,-23.57],[25.30,-22.60],[25.44,-20.68],[25.19,-20.30],[25.56,-18.93],[25.55,-17.60],[25.80,-16.18],[25.56,-15.38],[24.92,-14.58],[24.93,-12.96],[25.22,-11.43],[25.86,-10.93],[26.02,-9.85],[26.40,-8.66],[27.60,-7.20],[28.60,-5.40],[28.50,-3.20],[27.20,-1.50],[24.60,-1.00],[21.40,-1.05],[19.20,-1.40],[17.90,-2.60],[17.10,-3.60],[16.75,-4.35],[16.35,-4.90],[15.85,-5.05],[15.45,-5.35],[15.20,-7.40],[15.70,-9.10],[15.15,-11.10],[14.10,-12.20],[13.40,-13.40],[12.20,-14.70]],
 // 伝統。円形の画面と部屋の手前までの広い一枚。
 [[28.84,-12.23],[28.66,-12.67],[28.14,-12.35],[27.86,-12.49],[27.59,-13.08],[26.82,-13.00],[26.39,-13.29],[26.60,-14.20],[27.07,-14.89],[27.04,-15.45],[26.70,-16.34],[27.07,-16.65],[27.56,-17.17],[27.59,-17.60],[26.86,-18.62],[27.39,-19.06],[27.47,-19.48],[28.03,-19.85],[27.98,-20.39],[27.40,-21.20],[26.44,-22.53],[27.01,-23.09],[27.99,-22.81],[28.60,-23.30],[29.77,-25.10],[31.40,-25.90],[33.20,-26.00],[34.64,-25.80],[35.37,-24.70],[36.40,-23.20],[38.30,-22.25],[40.45,-21.75],[42.20,-21.30],[42.85,-20.20],[42.22,-18.40],[41.80,-16.60],[41.70,-14.81],[41.60,-13.20],[41.00,-11.90],[39.50,-11.05],[37.90,-10.75],[36.35,-10.25],[35.10,-9.75],[34.21,-9.00],[33.32,-8.10],[32.20,-8.60],[31.28,-10.19],[31.48,-10.86],[31.68,-11.17],[30.96,-11.18],[30.00,-11.40],[29.33,-12.10]]
]
// 縁の内側に床がのぞく島 [どの敷物か,縁]。
const isles=[[0,[[-4.18,-26.60],[-4.02,-26.55],[-3.94,-26.74],[-4.04,-26.92],[-4.20,-26.84]]],[1,[[17.10,-14.55],[17.82,-14.66],[18.01,-14.26],[18.01,-13.89],[17.40,-13.62],[16.95,-14.00]]],[1,[[17.10,-20.05],[18.00,-20.42],[18.78,-20.72],[18.60,-20.32],[17.90,-19.95]]],[2,[[28.75,-13.04],[29.18,-12.62],[29.02,-13.10],[28.80,-13.34]]]]
function rug(root,light){
 const curve2=p=>new T.CatmullRomCurve3(p.map(([u,v])=>new T.Vector3(u,-v,0)),true,'centripetal').getPoints(p.length*4).slice(0,-1).map(q=>new T.Vector2(q.x,q.y))
 const shape=weave.map(p=>new T.Shape(curve2(p)))
 for(const [i,h] of isles)shape[i].holes.push(new T.Path(curve2(h)))
 const g=new T.ShapeGeometry(shape),q=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<q.count;i++){q.setXYZ(i,q.getX(i),.0165,-q.getY(i));n.setXYZ(i,0,1,0)}
 const mat=indoor(light.material(0,null,[1,1,1]),'.98,.95,.90','.58,.46,.33')
 mat.side=T.DoubleSide
 // 60秒では、細い畝が正面のガラスに沿って走る。
 mat.fragmentShader=mat.fragmentShader.replace('void main(){',jute).replace('vec3 base=tint*col;',`vec3 base=tint*col;
  vec2 rug18=P.xz-vec2(269.231127,88.590045);
  rug18=vec2(.4340454*rug18.x-.900891*rug18.y,-.900891*rug18.x-.4340454*rug18.y);
  base=jute18(rug18*vec2(46.,74.))*.98;`)
 const m=new T.Mesh(g,mat);m.name='P18 館内の敷物';root.add(m)
}

// 柱の足元の緑のガラス。四方に白い継ぎ目、縁に沿って金色の文字が巻く（35秒・45秒）。
// 読めた断片は1本目の柱だけ。ほかは字の濃淡だけを置く。
function glassDiscs(root,light){
 const s=canvas(1024,512);let mat
 if(s){
  const {cv,c}=s;c.fillStyle='#000';c.fillRect(0,0,1024,512)
  // 赤=文字。緑=継ぎ目。左半分が1本目。
  const rnd=random(406)
  for(const [i,x] of [256,768].entries()){
   c.strokeStyle='#0f0';c.lineWidth=3;c.beginPath();for(const a of [0,1,2,3]){c.moveTo(x+110*Math.cos(a*Math.PI/2),256+110*Math.sin(a*Math.PI/2));c.lineTo(x+252*Math.cos(a*Math.PI/2),256+252*Math.sin(a*Math.PI/2))}c.stroke()
   if(!i){
    c.fillStyle='#f00';c.textAlign='center'
    // 館の外を向いて読む。-u 側にアラビア語、-v 側の奥に英語。
    c.font='500 25px Arial,sans-serif';c.direction='rtl'
    for(const [t,a] of [['تاريخنا،',158],['دأب',176],['شعبنا',190]]){c.save();c.translate(x,256);c.rotate(a*Math.PI/180-Math.PI/2);c.fillText(t,0,196);c.restore()}
    c.direction='ltr';c.font='500 22px Arial,sans-serif'
    for(const [k,t] of [...'our history'].entries()){c.save();c.translate(x,256);c.rotate((292-k*3.6)*Math.PI/180-Math.PI/2);c.fillText(t,0,196);c.restore()}
   }else{
    c.strokeStyle='rgba(255,0,0,.62)';c.lineWidth=3
    for(let a=0;a<Math.PI*2;a+=.028+rnd()*.03){if(rnd()<.2)continue;const r=184+rnd()*4,t=r+5+rnd()*9;c.beginPath();c.moveTo(x+r*Math.cos(a),256+r*Math.sin(a));c.lineTo(x+t*Math.cos(a+.01),256+t*Math.sin(a+.01));/* 読めない行。文字に見せかけないため描かない（未確認） */}
   }
  }
  mat=printed(light,cv)
 }else mat=light.material(0,null,[1,1,1])
 mat=indoor(mat,'.86,.90,.88','.52,.50,.42',.45);mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;',`if(mapped){
  vec3 mark18=texture2D(tex,U).rgb;
  base=mix(vec3(.105,.275,.225),vec3(.80,.82,.79),mark18.g);
  base=mix(base,vec3(.80,.60,.25),smoothstep(.25,.75,mark18.r));
 }`).replace('float gloss=.025;','float gloss=.30;')
 const S=sheet()
 for(const [i,[u,v,r,R]] of discs.entries()){
  const x=i?.75:.25,at=(a,q)=>[u+q*Math.cos(a),.0195,v+q*Math.sin(a)],map=(a,q)=>[x+q/R*.246*Math.cos(a),.5-q/R*.492*Math.sin(a)]
  for(let k=0;k<48;k++){const a=k*Math.PI/24,b=(k+1)*Math.PI/24;S.quad(at(a,r),at(b,r),at(b,R),at(a,R),map(a,r),map(b,r),map(b,R),map(a,R))}
 }
 S.done(root,mat,'P18 柱の足元のガラス円盤')
}

// 縦割り材を巻いた円筒の台。天板は白く、床際は暗い台座が奥まる。
function stands(root,light,S){
 const ring=(u,v,r,y0,y1,k,turns)=>{for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16,p=(t,y)=>[u+r*Math.cos(t),y,v+r*Math.sin(t)];S.quad(p(b,y0),p(a,y0),p(a,y1),p(b,y1),[(i+1)/32*turns,y0],[i/32*turns,y0],[i/32*turns,y1],[(i+1)/32*turns,y1],k)}}
 const cap=(u,v,r,y,k)=>{for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;S.quad([u,y,v],[u+r*Math.cos(b),y,v+r*Math.sin(b)],[u+r*Math.cos(a),y,v+r*Math.sin(a)],[u,y,v],[0,9],[0,9],[0,9],[0,9],k)}}
 plinths.forEach(([u,v,r,h],i)=>{
  // 4つ目は30秒の右奥。下の約0.27mが暗い段になる。
  const foot=i===3?.27:.035
  ring(u,v,i===3?r+.015:r-.03,.013,foot,[.13,.115,.10],0);if(i===3)cap(u,v,r+.015,foot,[.13,.115,.10])
  ring(u,v,r,foot,h,[.80,.66,.46],Math.round(r*2*Math.PI/.034));cap(u,v,r-.006,h-.004,[.80,.79,.76]);ring(u,v,r-.006,h-.03,h-.004,[.80,.79,.76],0)
 })
 const mat=indoor(light.material(0,null,[1,1,1],true),'.98,.94,.88','.66,.50,.34');mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  float strip18=U.x,stripPixel18=max(.001,fwidth(strip18)),stripNear18=(1.-smoothstep(.25,.9,stripPixel18))*step(.001,U.x)*step(U.y,8.);
  float stripId18=fract(sin(floor(strip18)*78.233+floor(P.x*.7)*3.1)*43758.5453),gap18=smoothstep(.36,.5,abs(fract(strip18)-.5));
  base*=mix(1.,(.84+.30*stripId18)*(1.-.62*gap18)*(1.+.05*sin(P.y*41.+stripId18*30.)),stripNear18);`)
 S.done(root,mat,'P18 縦材を巻いた台')
}

// 宇宙の展示の円卓。編んだ縄の側面と縁、白い環の天板、中央の暗い鏡、緑の釦。
function space(root,light,side,round){
 const turn=48
 for(const [u,v,r,h,title] of tables){
  const p=(a,q,y)=>[u+q*Math.cos(a),y,v+q*Math.sin(a)],rows=[[r-.035,.02],[r-.012,.10],[r,.30],[r,h-.05],[r+.004,h-.018],[r-.012,h+.012],[r-.036,h+.018],[r-.056,h+.004],[r-.058,h-.03]]
  let run=0
  for(let j=1;j<rows.length;j++){
   const [q0,y0]=rows[j-1],[q1,y1]=rows[j],d=Math.hypot(q1-q0,y1-y0)
   for(let i=0;i<turn;i++){const a=i*Math.PI*2/turn,b=(i+1)*Math.PI*2/turn,s=r*Math.PI*2/turn;side.quad(p(b,q0,y0),p(a,q0,y0),p(a,q1,y1),p(b,q1,y1),[(i+1)*s,run],[i*s,run],[i*s,run+d],[(i+1)*s,run+d])}
   run+=d
  }
 }
 const rope=indoor(light.material(0,null,[1,1,1]),'.98,.94,.87','.60,.47,.33');rope.side=T.DoubleSide
 rope.fragmentShader=rope.fragmentShader.replace('void main(){',jute).replace('vec3 base=tint*col;','vec3 base=tint*col;\n  base=jute18(U*vec2(37.,33.));')
 side.done(root,rope,'P18 円卓の編み縄')
 const S=canvas(1024,1024);let mat
 if(S){
  const {cv,c}=S;c.fillStyle='#d6d4ce';c.fillRect(0,0,1024,1024)
  const k=512/.86,arc=(t,q,a0,font)=>{// 中心へ足を向けて時計回りに並べる
   c.font=font;let a=a0
   for(const w of t){const n=c.measureText(w).width;a+=n/2/(q*k);c.save();c.translate(512,512);c.rotate(a+Math.PI/2);c.fillText(w,0,-q*k);c.restore();a+=n/2/(q*k)}
  }
  c.textAlign='center';c.fillStyle='#33332f'
  arc('Dreamers Who Do: Space Exploration',.475,176*Math.PI/180,'500 32px Arial,sans-serif')
  arc('夢を実現する人々：宇宙探査',.570,191*Math.PI/180,'500 29px sans-serif')
  // アラビア語は語ごとに形を保ち、右端から左へ並べる。3語目以降は写真で途中が隠れる。
  c.direction='rtl';arc(['الفضاء ','استكشاف ','المنجزون: ','الحالمون'],.660,184*Math.PI/180,'600 38px Arial,sans-serif')
  c.direction='ltr'
  // 人名と肩書の小さい行は判読できない。
  c.strokeStyle='rgba(70,70,64,.55)';c.lineWidth=2;const rnd=random(60)
  for(const a of [124,93,56,23,-5])for(let j=0;j<4;j++){
   const q=(.665+j*.032)*k,w=[.20,.19,.17,.09][j]
   for(let t=-w;t<w;t+=.026){if(rnd()<.18)continue;c.beginPath();c.arc(512,512,q,a*Math.PI/180+t,a*Math.PI/180+t+.018);/* 読めない行。文字に見せかけないため描かない（未確認） */}
  }
  c.strokeStyle='rgba(150,148,140,.9)';c.lineWidth=2;for(const [a,q] of [[149,.655],[-40,.66]]){c.beginPath();c.arc(512+q*k*Math.cos(a*Math.PI/180),512+q*k*Math.sin(a*Math.PI/180),38,0,Math.PI*2);c.stroke()}
  mat=printed(light,cv,8)
 }else mat=light.material(0,null,[.84,.83,.80])
 mat=indoor(mat,'.90,.89,.86','.62,.55,.45');mat.side=T.DoubleSide
 const top=sheet(),mirror=sheet()
 for(const [u,v,r,h,title] of tables){
  const R=r-.055,m=.434/.885*r
  const p=(a,q,y)=>[u+q*Math.cos(a),y,v+q*Math.sin(a)],map=(a,q)=>title?[.5+q/.86*.5*Math.cos(a),.5-q/.86*.5*Math.sin(a)]:[.01,.01]
  for(let i=0;i<turn;i++){
   const a=i*Math.PI*2/turn,b=(i+1)*Math.PI*2/turn
   top.quad(p(a,m,h),p(b,m,h),p(b,R,h),p(a,R,h),map(a,m),map(b,m),map(b,R),map(a,R))
   mirror.quad(p(b,m,h-.04),p(a,m,h-.04),p(a,m,h),p(b,m,h));mirror.quad([u,h-.04,v],p(b,m,h-.04),p(a,m,h-.04),[u,h-.04,v])
  }
 }
 top.done(root,mat,'P18 円卓の天板')
 const dark=light.material(10,null,[.07,.065,.06]);dark.side=T.DoubleSide;mirror.done(root,dark,'P18 円卓の鏡')
 // 釦と、像の足元の小さな台。像そのものは置かない。
 const [u,v,r,h]=tables[0],key=indoor(light.material(0,null,[1,1,1]),'1.0,1.0,1.0','.90,.86,.78')
 const small=parts(root,new T.CylinderGeometry(1,1,1,20),key,'P18 釦・横棒・細い脚')
 for(const a of [118.6,86.3,49.8,16.4,-9.3]){const t=a*Math.PI/180,q=.63*r;small.box(u+q*Math.cos(t),h+.004,v+q*Math.sin(t),.048,.010,.048,0xb9beb8);small.box(u+q*Math.cos(t),h+.008,v+q*Math.sin(t),.043,.010,.043,0x35b57c)}
 for(const a of [129.4,98.3,61.8,29.1,-1.2]){const t=a*Math.PI/180,q=.62*r;small.box(u+q*Math.cos(t),h+.009,v+q*Math.sin(t),.041,.018,.041,0xa9a59b)}
 // 入口の右のガラス際の誘導柱（25秒）。丸い部材なので釦と同じ描画にまとめる。
 for(const [x,z] of posts){small.box(x,.022,z,.15,.02,.15,0xa98a55);small.box(x,.50,z,.025,.94,.025,0xb69a63)}
 for(const [a,b,r,k] of round)small.bar(a,b,r,r,k)
 small.done()
}

// ここから第212回。宇宙・医療・サステナビリティ・伝統の四つの区画。
const TAU=Math.PI*2
// 回転体。rows は [半径,高さ]。uv は展開した長さ(m)。flat は模様を付けない面。
function lathe(S,u,v,rows,turn,k,flat){
 const p=(a,q,y)=>[u+q*Math.cos(a),y,v+q*Math.sin(a)],ref=Math.max(...rows.map(q=>q[0]));let run=0
 for(let j=1;j<rows.length;j++){
  const [q0,y0]=rows[j-1],[q1,y1]=rows[j],d=Math.hypot(q1-q0,y1-y0),tone=typeof k==='function'?k(d):k
  for(let i=0;i<turn;i++){
   const a=i*TAU/turn,b=(i+1)*TAU/turn,s=ref*TAU/turn,m=flat?[[0,9],[0,9],[0,9],[0,9]]:[[(i+1)*s,run],[i*s,run],[i*s,run+d],[(i+1)*s,run+d]]
   S.quad(p(b,q0,y0),p(a,q0,y0),p(a,q1,y1),p(b,q1,y1),...m,tone)
  }
  run+=d
 }
}
// 傾いた板の上の点。向き yaw、手前へ下げる角 p。a は見る人の右、b は手前、n は面から上。
function desk(x,y,z,yaw,p){
 const c=Math.cos(yaw),s=Math.sin(yaw),C=Math.cos(p),S=Math.sin(p)
 return (a,b,n)=>[x+c*a+s*C*b+s*S*n,y-S*b+C*n,z-s*a+c*C*b+c*S*n]
}
// 操作卓。淡い金色の細い柱と、手前へ傾いた箱。柱は幅より奥行が大きい（会期写真の正面と横）。
const lean=.58,headY=.965
const consoleAt=([u,v,face])=>{const yaw=-Math.PI/2-face;return [yaw,desk(u,headY,v,yaw,lean)]}

// ヤシの葉を編んだロケット。先端7.1m、4本の補助は先端3.27m。段の継ぎ目は写真の画素から。
function rocket(root,light,plain,glow){
 const {u,v,turn,arm}=rocketAt,S=sheet(),cream=[.79,.71,.565],seam=[.50,.43,.32],tone=d=>d<.032?seam:cream,straw=[.52,.37,.22]
 lathe(S,u,v,[[.400,.20],[.426,.32],[.441,.335],[.435,1.20],[.435,2.45],[.443,2.465],[.435,3.56],[.444,3.575],[.431,4.17],[.439,4.185],[.428,4.43],[.344,4.73],[.351,4.745],[.312,5.08],[.320,5.095],[.303,5.27],[.311,5.285],[.299,5.94],[.307,5.955],[.301,6.45],[.317,6.465],[.012,7.10]],32,tone)
 lathe(plain,u,v,[[.35,.014],[.36,.25]],16,[.055,.048,.042],true)
 for(let k=0;k<8;k++){const a=turn+(k+.5)*TAU/8;lathe(plain,u+.36*Math.cos(a),v+.36*Math.sin(a),[[.085,.014],[.044,.15],[.036,.25]],7,straw,true)}
 for(let k=0;k<4;k++){
  const a=turn+k*TAU/4,x=u+arm*Math.cos(a),z=v+arm*Math.sin(a)
  lathe(S,x,z,[[.158,.10],[.200,.18],[.235,.24],[.235,.36],[.199,.44],[.196,1.10],[.204,1.115],[.196,2.06],[.204,2.075],[.196,2.98],[.212,2.995],[.008,3.27]],20,tone)
  lathe(plain,x,z,[[.172,.014],[.150,.12]],14,straw,true)
  // 補助と補助の間の縦長の画面。内容は写真を写さず、暗い地に青い弧だけを置く。
  const b=a+TAU/8,x1=u+.678*Math.cos(b),z1=v+.678*Math.sin(b),at=(p,q)=>[x1+Math.sin(b)*p,1.92+q,z1-Math.cos(b)*p]
  glow.quad(at(-.272,-.487),at(.272,-.487),at(.272,.487),at(-.272,.487),[0,0],[1,0],[1,1],[0,1],[.25,0,0])
 }
 const mat=indoor(light.material(0,null,[1,1,1],true),'1.0,.965,.90','.74,.59,.42')
 mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
  // 幅約5.5cmの帯を縦に編む。帯の中で葉が左右から斜めに交わる。
  vec2 braid18=vec2(U.x/.055,U.y/.021);float braidPixel18=max(fwidth(braid18.x),fwidth(braid18.y));
  float braidNear18=1.-smoothstep(.28,.95,braidPixel18),band18=abs(fract(braid18.x)-.5);
  float leaf18=fract(braid18.y+band18*2.6),leafId18=fract(sin(dot(floor(vec2(braid18.x,braid18.y+band18*2.6)),vec2(127.1,311.7)))*43758.5453);
  base*=mix(1.,(.80+.30*smoothstep(0.,.35,leaf18)*(1.-.45*smoothstep(.72,1.,leaf18)))*(.93+.14*leafId18)*(1.-.24*smoothstep(.40,.5,band18)),braidNear18);
  base*=.96+.07*fract(sin(floor(U.x/.22)*41.3+floor(U.y/.4)*17.7)*24634.63);`)
 S.done(root,mat,'P18 編んだヤシの葉のロケット')
}

// 太陽光の円形の台。側面は麻縄、上面は濃い紺灰。黒い板6段×4枚が2本ずつの脚で立つ。
const solarUp=-.471
const panelAt=(i,j)=>{
 const [u,v,,h]=solar,c=Math.cos(solarUp),s=Math.sin(solarUp),f=(2.5-i)*.345,g=(j-1.5)*.51
 // 会期写真では手前右の3枚だけが起き、銀色の面を見せている。
 const up=i===5&&j>1||i===4&&j===3
 return {x:u+c*f-s*g,z:v+s*f+c*g,y:h+.235,yaw:-Math.PI/2-solarUp,tilt:up?.30:.05+.018*((i*7+j*3)%4),up}
}
function sun(plain,rope,card,round){
 const [u,v,r,h]=solar
 lathe(rope,u,v,[[r-.012,.016],[r,.06],[r,h-.03],[r-.008,h+.004],[r-.034,h+.012],[r-.052,h-.004]],72)
 lathe(plain,u,v,[[r-.05,h-.004],[.001,h-.004]],72,[.060,.074,.098],true)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const {x,y,z,yaw,tilt,up}=panelAt(i,j),at=desk(x,y,z,yaw,tilt),n=.0115
  const m=up?[[.955,.44],[.965,.44],[.965,.45],[.955,.45]]:[[j/8,.5-(i+1)/12],[(j+1)/8,.5-(i+1)/12],[(j+1)/8,.5-i/12],[j/8,.5-i/12]]
  card.quad(at(-.243,.157,n),at(.243,.157,n),at(.243,-.157,n),at(-.243,-.157,n),...m)
  for(const d of [-.055,.055]){const a=at(d,0,-.01);round.push([[a[0],h-.004,a[2]],a,.0155,0x131416])}
 }
}

// 上面が傾いた麻縄巻きの説明台。
function tilted(rope,card){
 const turn=40
 for(const [n,[u,v,r0,r1,h,up,slope]] of boards.entries()){
  const top=(a,q)=>h+slope*q*Math.cos(a-up)
  const p=(a,t)=>{// t: 0=裾、1=縁、1より先は縁の内側
   const q=t<=1?r0+(r1-r0)*t:r1-(t-1)*.05,y=t<=1?.016+(top(a,r1)-.016)*t:top(a,q)+[.014,.010,-.006][Math.round((t-1)*2)]
   return [u+q*Math.cos(a),y,v+q*Math.sin(a)]
  }
  const T=[0,.12,.35,.6,.85,1,1.5,2];let run=0
  for(let j=1;j<T.length;j++){
   const d=T[j]<=1?(T[j]-T[j-1])*h:.03
   for(let i=0;i<turn;i++){const a=i*TAU/turn,b=(i+1)*TAU/turn,s=r1*TAU/turn;rope.quad(p(b,T[j-1]),p(a,T[j-1]),p(a,T[j]),p(b,T[j]),[(i+1)*s,run],[i*s,run],[i*s,run+d],[(i+1)*s,run+d])}
   run+=d
  }
  const R=r1-.046,c=n===2?[.25,.75]:[.75,.75],e=(a,q)=>[u+q*Math.cos(a),top(a,q)-.001,v+q*Math.sin(a)],m=(a,q)=>[c[0]-q/R*.243*Math.sin(up-a),c[1]+q/R*.243*Math.cos(up-a)]
  for(let i=0;i<turn;i++){const a=i*TAU/turn,b=(i+1)*TAU/turn;card.quad(e(a,0),e(b,0),e(b,R),e(a,R),m(a,0),m(b,0),m(b,R),m(a,R))}
 }
}

// 医療の織機形の長い卓。杉の枠に横棒を渡し、織物と画面の箱が交互に並ぶ。
// 横棒は画面の幅.39mと織物の幅.46mの繰り返し。角材の突起と脚は1.70mごと。
const pitch=1.70,legs=[0,1,2,3].map(k=>.45+pitch*k),rods=[.28,...legs.flatMap(s=>[s+.29,s+.68,s+1.14,s+1.53]).filter(s=>s<5.9)]
// 画面の箱 [始めの横棒の位置,左右どちらへ寄るか]。04_013 の並び。最初の1台の側は写真で確かめられない。
const devices=[[.74,-1],[1.59,1],[2.44,-1],[3.29,-1],[4.14,-1],[4.99,1]].map(([s,w])=>[s+.195,w*.125,w])
function loomFrame(wood){
 const yaw=-loom.yaw,ce=[0xd8b28a,0xcfa67c,0xdfbd98,0xd3ac84],half=loom.width/2
 const put=(s,w,y,a,b,c,k)=>{const [u,v]=loomAt(s,w);wood.box(u,y,v,a,b,c,ce[k%4],yaw)}
 for(const m of [-1,1]){
  put(loom.length/2,m*(half-.075),.535,loom.length,.135,.062,m+1);put(loom.length/2,m*(half-.165),.500,loom.length-.1,.085,.045,2)
  for(const [k,s] of legs.entries()){put(s,m*(half-.075),.2425,.10,.455,.085,k);put(s,m*(half-.075),.690,.135,.175,.095,k+1)}
  for(const [k,s] of rods.entries())put(s,m*(half-.095),.665,.062,.150,.075,k)
 }
 for(const s of [.10,loom.length-.10])put(s,0,.500,.06,.085,loom.width-.2,3)
 // 端に立つ枠。上の軸から織物を垂らし、下の軸で巻き取る。
 for(const m of [-1,1])put(-.03,m*(half-.03),.875,.085,1.72,.075,m+2)
 put(-.03,0,.47,.05,.06,loom.width-.1,1)
}
function loomCloth(print,card,round){
 const k=[6/16,0,0],at=(s,w,y)=>{const [u,v]=loomAt(s,w);return [u,y,v]},w=.325
 const stops=[[.12,.56]];for(const [i,s] of rods.entries()){stops.push([s,.642]);const q=rods[i+1];if(q)stops.push([(s+q)/2,.588])}stops.push([loom.length-.12,.56])
 for(let i=1;i<stops.length;i++){const [a,y]=stops[i-1],[b,z]=stops[i];print.quad(at(a,-w,y),at(b,-w,z),at(b,w,z),at(a,w,y),[a,0],[b,0],[b,.65],[a,.65],k)}
 print.quad(at(-.03,-.40,.27),at(-.03,.40,.27),at(-.03,.40,1.64),at(-.03,-.40,1.64),[7.3,0],[7.3,.65],[8.7,.65],[8.7,0],k)
 for(const s of rods)round.push([at(s,-.475,.678),at(s,.475,.678),.0205,0xdcb893])
 for(const y of [1.655,.265])round.push([at(-.03,-.46,y),at(-.03,.46,y),y<1?.05:.024,y<1?0xe9e6dc:0xdcb893])
 // 枠に立てかけた板。読めるのは題の「AI-powered」だけ。
 const b=boardFace(.018);card.quad(b(-.385,.515),b(.385,.515),b(.385,-.515),b(-.385,-.515),[.5,0],[.5+.373,0],[.5+.373,.5],[.5,.5])
}
// 立てかけた板。a は見る人の右、b は下。
const boardTilt=.17,boardYaw=-Math.PI/2-loom.yaw
const boardFace=n=>{const [u,v]=loomAt(-.235,0),at=desk(u,1.045,v,boardYaw,Math.PI/2-boardTilt);return (a,b)=>at(a,b,n)}

// 伝統の区画：円形の画面、写真の柄を巻いた部屋、受付台。部屋の中は作らず、壁だけを置く。
function legacies(plain,glow,print){
 const black=[.026,.028,.031],turn=56
 for(const [i18,[u,v,k]] of screens.entries()){
  const at18=i18*.4+.1,n=[Math.cos(k),Math.sin(k)],p=(a,q,d)=>[u+n[0]*d+Math.sin(k)*q*Math.cos(a),2.05+q*Math.sin(a),v+n[1]*d-Math.cos(k)*q*Math.cos(a)],o=[0,9]
  for(let i=0;i<turn;i++){
   const a=i*TAU/turn,b=(i+1)*TAU/turn,m=(t,q)=>[.5+.5*q*Math.cos(t),.5+.5*q*Math.sin(t)]
   glow.quad(p(a,0,.078),p(b,0,.078),p(b,1.665,.078),p(a,1.665,.078),m(a,0),m(b,0),m(b,1),m(a,1),[0,at18,0])
   for(const [q0,d0,q1,d1] of [[1.66,.084,1.75,.084],[1.75,.084,1.75,-.075],[1.75,-.075,.001,-.075]])plain.quad(p(a,q0,d0),p(b,q0,d0),p(b,q1,d1),p(a,q1,d1),o,o,o,o,black)
  }
 }
 const panel=(a,b,y0,y1,code,s0=0,s1=Math.hypot(b[0]-a[0],b[1]-a[1]))=>print.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[s0,y0],[s1,y0],[s1,y1],[s0,y1],[code/16,0,0])
 for(const h of halls){
  let s=0
  for(let i=1;i<h.wall.length;i++){
   const a=h.wall[i-1],b=h.wall[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);let low=.013
   if(h.kind===2){
    const t=(Math.atan2((a[1]+b[1])/2+15.70,(a[0]+b[0])/2-47.20)+TAU)%TAU,door=hallDoors.find(q=>t>q[0]&&t<q[1])
    if(door){// 戸口。奥へ0.45m引いた面と、上の見込み。
     low=2.30;const f=.45/4.70,A=[a[0]+(47.20-a[0])*f,a[1]+(-15.70-a[1])*f],B=[b[0]+(47.20-b[0])*f,b[1]+(-15.70-b[1])*f]
     if(door[2])glow.quad([A[0],.013,A[1]],[B[0],.013,B[1]],[B[0],2.3,B[1]],[A[0],2.3,A[1]],[0,0],[1,0],[1,1],[0,1],[.75,0,0]);else panel(A,B,.013,2.30,5)
     print.quad([a[0],2.3,a[1]],[b[0],2.3,b[1]],[B[0],2.3,B[1]],[A[0],2.3,A[1]],[0,0],[1,0],[1,1],[0,1],[5/16,0,0])
     for(const [p,P] of [[a,A],[b,B]]){const e=(Math.atan2(p[1]+15.70,p[0]-47.20)+TAU)%TAU;if(Math.min(Math.abs(e-door[0]),Math.abs(e-door[1]))<.004)panel(p,P,.013,2.30,5)}
    }
   }
   panel(a,b,low,h.print,h.kind,s,s+d);if(h.top>h.print)panel(a,b,h.print,h.top,h.kind===2?7:5,s,s+d);s+=d
  }
  for(const p of [h.side,h.back])if(p)for(let i=1;i<p.length;i++)panel(p[i-1],p[i],.013,h.top,5)
 }
}
// 割った材を格子に組んだ細い立て札。箱形の足と斜めの控え。
function latticeStands(wood){
 for(const [n,[u,v,yaw]] of stands18.entries()){
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(a,b)=>[u+a*c+b*s,v-a*s+b*c],put=(a,b,y,w,h,t,k,p=0)=>{const [x,z]=at(a,b);wood.box(x,y,z,w,h,t,k,yaw,p)}
  for(const [i,a] of [-.17,0,.17].entries())put(a,.08,1.10,.034,1.98,.030,[0xc9a473,0xbd9868,0xd9b98a][(i+n)%3])
  for(let j=0;j<11;j++)put(0,.052,.30+j*.165,.44,.028,.028,j%2?0xc9a473:0xd9b98a)
  put(0,-.06,.115,.47,.20,.40,0xa98a62);put(0,-.09,.60,.034,.98,.028,0xbd9868,.33)
 }
}
// 淡い金色と白の箱物。操作卓、画面の枠、織機の画面、太陽光の板、円形の画面の足、受付台。
function fittings(pale){
 const gold=0xcdb88f,shade=0xbda77e
 for(const q of consoles){
  const [yaw,at]=consoleAt(q),back=at(0,-.03,0)
  pale.box(back[0],.47,back[2],.105,.915,.19,shade,yaw)
  pale.box(q[0],headY,q[1],.46,.085,.37,gold,yaw,lean)
 }
 const {u,v,turn}=rocketAt
 for(let k=0;k<4;k++){const b=turn+TAU/8+k*TAU/4;pale.box(u+.65*Math.cos(b),1.92,v+.65*Math.sin(b),.575,1.005,.05,0x0d0e10,Math.PI/2-b)}
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){const {x,y,z,yaw,tilt}=panelAt(i,j);pale.box(x,y,z,.49,.020,.318,0x1b1c1e,yaw,tilt)}
 for(const [s,w] of devices){const [x,z]=loomAt(s,w);pale.box(x,.672,z,.335,.075,.50,gold,-loom.yaw)}
 {const [x,y,z]=boardFace(0)(0,0);pale.box(x,y,z,.86,.028,1.12,0xd6c39d,boardYaw,Math.PI/2-boardTilt)}
 for(const [a,b,k] of screens)pale.box(a,.17,b,1.40,.315,.34,0xb7a68d,Math.PI/2-k)
 {const [a,b]=reception,n=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  pale.box(x,.53,z,n,1.03,.52,0xe9e6df,yaw);pale.box(x,1.06,z,n+.04,.035,.56,0xf4f2ec,yaw)}
 for(const [n,[a,b,yaw]] of stands18.entries())if(n!==1)pale.box(a+.105*Math.sin(yaw),1.62,b+.105*Math.cos(yaw),.15,.62,.012,0xd9ddda,yaw)
}
// 光る面。写真の映像は写さず、色の流れだけを置く。
function glowing(root,light,S){
 for(const q of consoles){const at=consoleAt(q)[1],n=.0445;S.quad(at(-.185,.085,n),at(.185,.085,n),at(.185,-.145,n),at(-.185,-.145,n),[0,0],[1,0],[1,1],[0,1],[.5,0,0])}
 for(const [s,w,m] of devices){// 画面は卓の中央寄り。見る人は寄せた側の長辺に立つ。
  const [x,z]=loomAt(s,w-m*.075),at=desk(x,.7105,z,m>0?-loom.yaw:Math.PI-loom.yaw,0);S.quad(at(-.125,.145,0),at(.125,.145,0),at(.125,-.145,0),at(-.125,-.145,0),[0,0],[1,0],[1,1],[0,1],[.5,0,0])}
 const mat=light.material(0,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace(dirt,'').replace('void main(){',`
 vec3 picture18(vec2 q,float code,vec2 place){
  if(code>.62)return vec3(1.30,.50,.085)*(.72+.42*q.y);
  if(code>.37){// 操作卓：暗い地に斜めの細い筋と、淡い点の並び
   float line18=(q.x*1.6+q.y)*26.,width18=fwidth(line18),stripe18=.5+.5*sin(line18*6.2832)*(1.-smoothstep(.2,.6,width18));
   vec2 grid18=abs(fract(q*vec2(7.,4.))-.5);float dot18=(1.-smoothstep(.05,.11,length(grid18*vec2(1.,1.2))))*(1.-smoothstep(.3,.8,fwidth(q.x)*7.));
   return vec3(.018,.040,.050)+vec3(.020,.045,.052)*stripe18+vec3(.10,.22,.24)*dot18*step(.18,q.x)*step(q.x,.86);
  }
  if(code>.12){// 縦長の画面：暗い空と青い弧
   float edge18=length((q-vec2(1.42,.12))*vec2(.62,1.))-.72,rim18=exp(-abs(edge18)*26.);
   return mix(vec3(.006,.010,.022),vec3(.010,.075,.30),1.-smoothstep(-.10,.02,edge18))+vec3(.10,.42,1.05)*rim18;
  }
  vec2 w18=q*vec2(4.2,3.6)+place;w18+=.55*vec2(sin(w18.y*1.7+place.x),cos(w18.x*1.3-place.y));
  float flow18=.5+.25*sin(w18.x*1.9+w18.y)+.25*sin(w18.y*2.7-w18.x*.8+1.4),warm18=smoothstep(.45,.95,.5+.5*sin(w18.x*.9-w18.y*1.2+place.y));
  return mix(mix(vec3(.010,.055,.085),vec3(.055,.42,.56),flow18*flow18),vec3(.44,.27,.20)*(.45+.75*flow18),.62*warm18);
 }
 void main(){`).replace('if(any(isnan(result))',`
  {// 昼の館内では画面の明るさを抑え、夜は周りより少し明るい程度にする。
   vec3 glow18=picture18(U,col.r,col.g*vec2(9.,5.));
   result=glow18*mix(1.15,.90,night)+result*.05;
  }
  if(any(isnan(result))`)
 S.done(root,mat,'P18 館内の画面')
}
// 部屋に巻いた写真の柄と、織機の織物。元の写真や織物の図は写さず、繊維の向きと縞の並びを式で描く。
function printing(root,light,S){
 const mat=indoor(light.material(0,null,[1,1,1],true),'1.0,.985,.95','.74,.62,.48')
 mat.fragmentShader=mat.fragmentShader.replace('void main(){',`
 float hash18(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
 float soft18(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash18(i),hash18(i+vec2(1.,0.)),f.x),mix(hash18(i+vec2(0.,1.)),hash18(i+vec2(1.,1.)),f.x),f.y);}
 // 細い葉の筋。向き a、幅 w。遠くでは平均へ戻す。
 float leaves18(vec2 q,float a,float w){vec2 d=vec2(cos(a),sin(a));vec2 t=vec2(dot(q,vec2(-d.y,d.x))/w,dot(q,d)*1.3);t.x+=.8*soft18(vec2(t.y*1.4,floor(t.x)*.37));
  return mix(.5,soft18(vec2(t.x,t.y+7.*hash18(vec2(floor(t.x),3.)))),1.-smoothstep(.35,1.4,length(fwidth(q))/w));}
 float bar18(float x,float c,float h,float e){return smoothstep(c-h-e,c-h+e,x)-smoothstep(c+h-e,c+h+e,x);}
 vec3 pattern18(vec2 q,int code){
  float e=max(.004,.7*length(fwidth(q)));
  if(code==0){// 淡い地に、刷毛で描いたような黒い太い格子
   vec2 g=q/vec2(.46,.52);g+=.035*vec2(soft18(q*vec2(5.,2.)),soft18(q*vec2(2.,5.)));vec2 f=fract(g);
   float ink=max(bar18(f.x,.5,.105,.02+e),bar18(f.y,.5,.085,.02+e));ink*=.80+.20*soft18(q*vec2(9.,31.));
   return mix(vec3(.64,.565,.50)*(.94+.10*soft18(q*3.)),vec3(.050,.046,.048),ink);
  }
  if(code==1){// 束ねた葉。淡い灰青
   float s=leaves18(q,1.5708+.05*sin(q.x*2.),.055),tie=bar18(fract(q.y/1.15),.5,.05,.02+e);
   return mix(vec3(.30,.335,.37),vec3(.70,.72,.74),s)*mix(1.,.72,tie);
  }
  if(code==2){// 編んだヤシの葉。向きの違う束が斜めに交わる
   vec2 c=q/vec2(1.30,1.12);float m=mod(floor(c.x)+floor(c.y),2.),a=mix(.62,2.42,m)+.35*(hash18(floor(c))-.5);
   float s=leaves18(q,a,.045),k=abs(fract(c.x)-fract(c.y)),j=abs(fract(c.x)+fract(c.y)-1.);
   float strap=(1.-smoothstep(.045,.045+.03+e,min(k,j)))*step(.62,hash18(floor(c)+4.));
   return mix(mix(vec3(.105,.120,.150),vec3(.44,.47,.52),s),vec3(.62,.64,.67)*(.85+.2*s),strap*.8);
  }
  if(code==3){// 黒い毛織物。上は横の毛並み、中ほどに淡い帯、下は縦横の縞
   float top=smoothstep(2.72,2.80,q.y),low=1.-smoothstep(2.12,2.20,q.y);
   vec3 wool=mix(vec3(.030,.034,.040),vec3(.13,.145,.165),leaves18(q,.02,.05)),pale=vec3(.50,.51,.52)*(.93+.1*soft18(q*4.));
   vec2 f=fract(q/vec2(.155,.46));float s=bar18(f.x,.5,.13,.03+e*4.)*(.55+.45*soft18(q*vec2(30.,6.)));
   vec3 net=mix(vec3(.028,.032,.036),vec3(.40,.425,.44),s*(1.-bar18(f.y,.5,.13,.03+e*2.)));
   return top>.0?mix(pale,wool,top):mix(pale,net,low);
  }
  if(code==4){// 上は斜めの葉、下は縦に束ねた葉軸
   float low=1.-smoothstep(1.78,1.90,q.y),s=mix(leaves18(q,.95+.5*sin(q.x*.9),.05),leaves18(q,1.5708,.060),low);
   return mix(vec3(.085,.098,.122),vec3(.43,.46,.51),s)*mix(1.,.80,bar18(q.y,1.86,.10,.02+e));
  }
  if(code==6){// 白と黒の織物。x が糸の長さ方向、y が幅0.65m
   float y=q.y/.65,edge=1.-smoothstep(.055,.055+e*2.,min(y,1.-y)),part=fract(q.x/.85),woven=smoothstep(.40,.44,part)*(1.-smoothstep(.94,.98,part));
   float lane=floor(y*9.),f=fract(y*9.),bars=smoothstep(.30,.36,abs(fract(q.x/.030)-.5)*2.)*(1.-smoothstep(.35,.9,fwidth(q.x)/.030))+.5*smoothstep(.35,.9,fwidth(q.x)/.030);
   float rung=step(.5,mod(lane,2.))*bars*smoothstep(.10,.16,f)*(1.-smoothstep(.84,.90,f));
   float loose=mod(floor(y*9.+.35*soft18(vec2(q.x*2.2,y*5.))),2.)*.92+.05*soft18(vec2(q.x*3.,y*160.));
   float ink=max(mix(loose,rung,woven),edge);
   return mix(vec3(.80,.77,.69)*(.92+.10*soft18(vec2(q.x*8.,y*120.))),vec3(.028,.026,.028),clamp(ink,0.,1.));
  }
  vec3 white=vec3(.80,.785,.745);
  if(code==7){// 中央の部屋の上端。通気の細い溝
   float slot=bar18(q.y,4.90,.045,.006+e)*step(.30,fract(q.x/1.25))*step(fract(q.x/1.25),.82);white*=1.-.78*slot;
  }
  return white;
 }
 void main(){`).replace('vec3 base=tint*col;',`vec3 base=pattern18(U,int(floor(col.r*16.+.5)));`)
 S.done(root,mat,'P18 部屋の壁と織物')
}
// 説明台の天板、太陽光の板の文字、織機の端の板。題のほかの本文は、行の並びと濃さだけを線で表す。
function cards(root,light,S){
 const s=canvas(1024,1024);if(!s)return
 const {cv,c}=s,rnd=random(212)
 c.fillStyle='#d3d1cc';c.fillRect(0,0,1024,512)
 const lines=(x,y,n,w,gap)=>{c.beginPath();for(let k=0;k<n;k++){const end=x+(k%5===4?w*.55:w*(.86+.14*rnd()));for(let a=x;a<end;){const b=Math.min(end,a+5+rnd()*13);c.moveTo(a,y+k*gap);c.lineTo(b,y+k*gap);a=b+3.4}}/* 読めない行。文字に見せかけないため描かない（未確認） */}
 for(const x of [0,512]){
  c.save();c.translate(x,0);c.strokeStyle='rgba(54,56,58,.62)';c.lineWidth=2.1
  lines(278,122,11,152,10.2);lines(270,240,15,172,9.6)
  // 日本語の本文は縦に11行。
  for(let k=0;k<11;k++){c.beginPath();for(let y=84;y<84+(k===5?112:k===10?150:216);y+=5.4)if(rnd()>.06){c.moveTo(243-k*11.6,y);c.lineTo(248-k*11.6,y+2)}/* 読めない行。文字に見せかけないため描かない（未確認） */}
  // 館内図のある淡い四角。外形だけを描く。
  c.beginPath();c.moveTo(126,326);c.lineTo(228,329);c.lineTo(226,420);c.lineTo(92,374);c.closePath();c.fillStyle='#e4eaee';c.fill();c.strokeStyle='rgba(70,74,78,.8)';c.lineWidth=1.4;c.stroke()
  c.restore()
 }
 {// 題は上の縁に沿って左から英語・日本語・アラビア語。サステナビリティの台だけ読める。
  c.fillStyle='#2f3032';c.textAlign='center'
  const along=(t,from,font)=>{c.font=font;let a=from;for(const w of t){const n=c.measureText(w).width/212;a+=n/2;c.save();c.translate(256,256);c.rotate(a);c.fillText(w,0,-212);c.restore();a+=n/2}return a}
  let a=along('Stewards of Sustainability',-.545,'500 15px Arial,sans-serif');a=along('サステナビリティ分野の先駆者たち',a+.03,'500 11.5px sans-serif')
  c.save();c.direction='rtl';c.font='500 15px Arial,sans-serif';c.translate(256,256);c.rotate(a+.03+c.measureText('أمناء الاستدامة').width/424);c.fillText('أمناء الاستدامة',0,-212);c.restore()
 }
 // 太陽光の板。16字の升目に1字ずつ置くと、写真の区切りと同じ並びになる。
 c.fillStyle='#232426';c.fillRect(0,512,512,512);c.fillStyle='#d9dad8';c.textAlign='center';c.direction='ltr';c.font='600 38px Arial,sans-serif'
 for(const [i,t] of ['COP28 SET A GOAL','TO TRIPLE GLOBAL','RENEWABLE ENERGY','& DOUBLE ENERGY','EFFICIENCY','BY 2030'].entries())for(const [j,w] of [...t].entries())c.fillText(w,(j+.5)*32,512+i*85.33+57)
 // 立てかけた板。白地に黒い線が膨らみ、中央の淡い菱形に題。
 c.save();c.beginPath();c.rect(512,512,382,512);c.clip();c.fillStyle='#eef0f1';c.fillRect(512,512,382,512)
 const lens=(w,fill,line)=>{c.beginPath();c.moveTo(703,512);c.quadraticCurveTo(703-w*.35,640,703-w,768);c.quadraticCurveTo(703-w*.35,896,703,1024);c.quadraticCurveTo(703+w*.35,896,703+w,768);c.quadraticCurveTo(703+w*.35,640,703,512);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle='#17181a';c.lineWidth=line;c.stroke()}}
 lens(176,null,13);lens(140,'#eef0f1',5);lens(112,'#aebfd4',7)
 c.fillStyle='#17181a';c.fillRect(522,512,9,512);c.fillRect(875,512,9,512)
 c.fillStyle='#22262c';c.font='600 27px Arial,sans-serif';c.fillText('AI-powered',703,764)
 c.strokeStyle='rgba(40,46,54,.6)';c.lineWidth=2;lines(640,790,4,126,11);c.restore()
 c.fillStyle='#b4bbc1';c.fillRect(900,512,124,512)
 const mat=indoor(printed(light,cv,8),'1.0,.995,.97','.70,.62,.52')
 S.done(root,mat,'P18 説明台と太陽光の板')
}
// 敷物に縫い付けた区画の題。3枚の写真で位置と向きを合わせた。伝統の題は円弧に沿う。
function floorTitles(root,light){
 const s=canvas(1024,768);if(!s)return
 const {cv,c}=s;c.fillStyle='#fff';c.fillRect(0,0,1024,768);c.fillStyle=c.strokeStyle='#000';c.textAlign='center';c.lineJoin='round'
 const sew=(t,x,y,w,size,rtl)=>{c.direction=rtl?'rtl':'ltr';c.font=`600 ${size}px Arial,sans-serif`;c.lineWidth=2.5;const k=w/c.measureText(t).width;c.save();c.translate(x,y);c.scale(k,1);c.strokeText(t,0,0);c.fillText(t,0,0);c.restore()}
 sew('مستكشفو الفضاء',540,66,690,62,1);sew('宇宙探検家たち',556,148,640,58);sew('Explorers of Space',500,226,880,66)
 sew('أمناء الاستدامة',470,322,420,62,1);sew('サステナビリティ分野の先駆者たち',500,404,970,56);sew('Stewards of Sustainability',480,482,760,64)
 sew('إرث منسوج',497,578,375,62,1);sew('伝統が紡ぐ未来',690,660,561,58);sew('Woven Legacies',475,738,811,66)
 const S=sheet(),y=.0208
 // [中心,上の方位,幅,奥行]
 for(const [k,[u,v,up,w,h]] of [[5.42,-16.24,-1.719,1.78,.80],[19.25,-10.62,1.316,2.62,.86]].entries()){
  const a=[Math.cos(up),Math.sin(up)],b=[-a[1],a[0]],p=(x,q)=>[u+b[0]*x*w+a[0]*q*h,y,v+b[1]*x*w+a[1]*q*h],V=1-k/3
  S.quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),[0,V-1/3],[1,V-1/3],[1,V],[0,V])
 }
 const o=[26.96,-14.80],n=20,at=(t,r)=>{const a=(-55+63*t)*Math.PI/180;return [o[0]+r*Math.cos(a),y,o[1]+r*Math.sin(a)]}
 for(let i=0;i<n;i++)S.quad(at(i/n,1.40),at((i+1)/n,1.40),at((i+1)/n,2.16),at(i/n,2.16),[i/n,0],[(i+1)/n,0],[(i+1)/n,1/3],[i/n,1/3])
 const mat=indoor(printed(light,cv,8),'.98,.95,.90','.58,.46,.33')
 mat.fragmentShader=mat.fragmentShader.replace('void main(){',jute).replace('if(mapped)base=texture2D(tex,U).rgb;',`if(mapped){
  vec2 rug18=P.xz-vec2(269.231127,88.590045);
  rug18=vec2(.4340454*rug18.x-.900891*rug18.y,-.900891*rug18.x-.4340454*rug18.y);
  float thread18=1.-texture2D(tex,U).r,stitch18=(rug18.x+rug18.y)*420.;
  stitch18=mix(.5,.5+.5*sin(stitch18),1.-smoothstep(.4,2.6,fwidth(stitch18)));
  base=mix(jute18(rug18*vec2(46.,74.))*.98,vec3(.235,.165,.125)*(.86+.28*stitch18),smoothstep(.35,.65,thread18));
 }`)
 S.done(root,mat,'P18 敷物の題')
}
