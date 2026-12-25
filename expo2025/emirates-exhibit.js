// P18 館内の展示と什器。位置は会期4K（xo-Qa4gji8Q 25〜60秒）の床際を測点の柱へ合わせて戻したもの。
// 人物像・展示品・商品・映像は作らない。判読できない本文は、行の位置と濃さだけを細い線で表す。
import * as T from './lib/three.module.min.js'
import {emiratesOutline as outline,emiratesDoors as doors,emiratesSide as slant,emiratesCurve as curve,emiratesRoom as room,emiratesLow as low,emiratesPlinths as plinths,emiratesTables as tables,emiratesTerminal as terminal,emiratesDiscs as discs,emiratesShop as shop,emiratesCabinets as cabinets,emiratesScreen as screen,emiratesPosts as posts} from './emirates-interior-data.js'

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
 const c=cv.getContext('2d');return c?{cv,c}:null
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
   c.stroke()
  }
 }
 c.fillStyle='#35352f';c.direction='rtl';c.textAlign='right';c.font='600 47px Arial,sans-serif';c.fillText('من الأرض إلى الأثير',1500,560,330)
 const lines=(y,n,right,left,gap)=>{for(let k=0;k<n;k++){let x=left+(k===n-1?rnd()*90:0);const end=right;c.beginPath();while(x<end){const w=7+rnd()*22;c.moveTo(x,y+k*gap);c.lineTo(Math.min(end,x+w),y+k*gap+(rnd()-.5)*2);x+=w+5+rnd()*6}c.stroke()}}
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
 wood.done()
}

// 敷物・ガラスの円盤・台・円卓・売場の戸棚・レストランの低い壁。
export function emiratesInteriorRooms(root,light){
 rug(root,light);glassDiscs(root,light);stands(root,light);space(root,light)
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
 {const [u,v,yaw]=terminal,s=Math.sin(yaw),c=Math.cos(yaw)
  pale.box(u,.51,v,.30,1.0,.16,0xb9b5ab,yaw);pale.box(u,1.06,v,.44,.045,.34,0xc9c5bb,yaw,.42)
  pale.box(u+s*.012,1.087,v+c*.012,.33,.012,.22,0x15171a,yaw,.42)}
 pale.done()
}

// 麻の敷物。35秒・45秒・60秒に写る縁は実座標、写っていない奥側の縁は柱を避けて結んだ近似。
function rug(root,light){
 const edge=[[.89,-11.44],[.92,-10.78],[.89,-10.22],[.50,-9.89],[.11,-9.86],[-.17,-10.22],[-.44,-10.59],[-1.13,-10.58],[-1.90,-10.76],[-2.36,-11.10],[-2.62,-11.90],[-2.55,-12.80],[-2.72,-14.40],[-2.70,-16.00],[-2.95,-17.60],[-3.90,-19.40],[-4.48,-20.47],[-4.82,-20.85],[-4.96,-21.24],[-4.85,-21.66],[-5.10,-22.05],[-5.12,-22.50],[-4.85,-22.80],[-4.72,-23.80],[-4.80,-25.20],[-4.62,-26.60],[-4.30,-27.70],[-3.60,-27.94],[-2.66,-27.52],[-1.60,-27.20],[-.70,-26.00],[.40,-24.60],[1.50,-22.90],[3.10,-21.10],[4.80,-19.30],[6.30,-17.60],[6.20,-15.60],[4.90,-14.80],[3.40,-14.50],[2.40,-13.50],[1.70,-12.30]]
 const curve2=p=>new T.CatmullRomCurve3(p.map(([u,v])=>new T.Vector3(u,-v,0)),true,'centripetal').getPoints(p.length*4).slice(0,-1).map(q=>new T.Vector2(q.x,q.y))
 const shape=new T.Shape(curve2(edge))
 // 縁の内側に床がのぞく島。
 for(const h of [[[1.09,-15.28],[1.28,-15.67],[1.67,-15.86],[2.05,-15.69],[2.44,-15.72],[2.72,-16.00],[3.11,-16.13],[3.42,-15.86],[3.10,-15.42],[2.40,-15.20],[1.80,-14.92],[1.25,-14.94]],[[-4.18,-26.60],[-4.02,-26.55],[-3.94,-26.74],[-4.04,-26.92],[-4.20,-26.84]]])shape.holes.push(new T.Path(curve2(h)))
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
    for(let a=0;a<Math.PI*2;a+=.028+rnd()*.03){if(rnd()<.2)continue;const r=184+rnd()*4,t=r+5+rnd()*9;c.beginPath();c.moveTo(x+r*Math.cos(a),256+r*Math.sin(a));c.lineTo(x+t*Math.cos(a+.01),256+t*Math.sin(a+.01));c.stroke()}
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
function stands(root,light){
 const S=sheet()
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
function space(root,light){
 const side=sheet(),turn=48
 for(const [u,v,r,h,title] of tables){
  const p=(a,q,y)=>[u+q*Math.cos(a),y,v+q*Math.sin(a)],rows=[[r-.035,.02],[r-.012,.10],[r,.30],[r,h-.05],[r+.004,h-.018],[r-.012,h+.012],[r-.036,h+.018],[r-.056,h+.004],[r-.058,h-.03]]
  // 2つ目は低く、足元が少しすぼまる。
  if(!title){rows[0][0]=r-.12;rows[1][0]=r-.09;rows[2][0]=r-.03}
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
 // 天板。題字は宇宙の円卓だけ。もう一方は画面の隅の無地を使う。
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
   for(let t=-w;t<w;t+=.026){if(rnd()<.18)continue;c.beginPath();c.arc(512,512,q,a*Math.PI/180+t,a*Math.PI/180+t+.018);c.stroke()}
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
 const small=parts(root,new T.CylinderGeometry(1,1,1,20),key,'P18 円卓の釦と誘導柱')
 for(const a of [118.6,86.3,49.8,16.4,-9.3]){const t=a*Math.PI/180,q=.63*r;small.box(u+q*Math.cos(t),h+.004,v+q*Math.sin(t),.048,.010,.048,0xb9beb8);small.box(u+q*Math.cos(t),h+.008,v+q*Math.sin(t),.043,.010,.043,0x35b57c)}
 for(const a of [129.4,98.3,61.8,29.1,-1.2]){const t=a*Math.PI/180,q=.62*r;small.box(u+q*Math.cos(t),h+.009,v+q*Math.sin(t),.041,.018,.041,0xa9a59b)}
 // 入口の右のガラス際の誘導柱（25秒）。丸い部材なので釦と同じ描画にまとめる。
 for(const [x,z] of posts){small.box(x,.022,z,.15,.02,.15,0xa98a55);small.box(x,.50,z,.025,.94,.025,0xb69a63)}
 small.done()
}
