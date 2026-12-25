// S06 バルト館（ラトビア・リトアニア）の館内。寸法と通行は hall-s06-plan.js に集約する。
// 立体・押し葉は頂点色、文字は hall-s06-prints.js の濃淡だけを使う。写真や映像の画像は貼らない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {choose,specimen} from './hall-s06-plants.js'
import {atlas,labels,openPrint} from './hall-s06-prints.js'
import {axisD,axisX,canopy,counter,cube,doors,floor,glass,head,join,ledge,level,local,niche,pilasters,post,relief,room,steps,sweep,tile,world} from './hall-s06-plan.js'
const half=Math.PI/2
const white=[.84,.841,.834],pale=[.79,.79,.78],fin=[.835,.834,.822],joint=[.47,.48,.48],line=[.6,.61,.605],dark=[.045,.05,.058],black=[.018,.02,.024]
const lamp=[1.075,1.045,.98],edge=[.715,.718,.71],crease=[.4,.4,.385],green=[.075,.34,.215],ink=[.13,.17,.15],grey=[.47,.48,.47],steel=[.5,.51,.52]
// 面の種類: 0 室内の塗装、1 自ら光る面、2 床、3 逆光の押し葉
const PAINT=0,LIT=1,FLOOR=2,LEAF=3

function builder(){
 const P=[],N=[],C=[],U=[],I=[]
 const [ox,oz]=world(0,0)
 function face(points,color,kind=PAINT,uv){
  const base=P.length/3,[a,b,c]=points
  const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  let nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nd=e[0]*f[1]-e[1]*f[0]
  const l=Math.hypot(nx,ny,nd)||1;nx/=l;ny/=l;nd/=l
  const wx=nx*axisX[0]+nd*axisD[0],wz=nx*axisX[1]+nd*axisD[1]
  const shaded=Array.isArray(color[0])
  for(let i=0;i<points.length;i++){
   const [x,y,d]=points[i]
   P.push(ox+x*axisX[0]+d*axisD[0],y+level,oz+x*axisX[1]+d*axisD[1]);N.push(wx,ny,wz)
   C.push(...(shaded?color[i]:color));U.push(...(uv?uv[i]:[kind,0]))
   if(i>1)I.push(base,base+i-1,base+i)
  }
 }
 // 六面体。隠れる面は skip の文字で省く: l r b t f k（左 右 下 上 手前 奥）
 function box(l,r,b,t,f,k,color,kind=PAINT,skip=''){
  const v=(x,y,d)=>[x,y,d]
  if(!skip.includes('l'))face([v(l,b,f),v(l,b,k),v(l,t,k),v(l,t,f)],color,kind)
  if(!skip.includes('r'))face([v(r,b,f),v(r,b,k),v(r,t,k),v(r,t,f)],color,kind)
  if(!skip.includes('b'))face([v(l,b,f),v(r,b,f),v(r,b,k),v(l,b,k)],color,kind)
  if(!skip.includes('t'))face([v(l,t,f),v(r,t,f),v(r,t,k),v(l,t,k)],color,kind)
  if(!skip.includes('f'))face([v(l,b,f),v(r,b,f),v(r,t,f),v(l,t,f)],color,kind)
  if(!skip.includes('k'))face([v(l,b,k),v(r,b,k),v(r,t,k),v(l,t,k)],color,kind)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
  g.computeBoundingSphere()
  return g
 }
 return {face,box,geometry,get triangles(){return I.length/3}}
}
// 壁の向きごとの座標。来場者が壁へ向いたとき s が右、y が上、o が手前。
const walls={
 E:x=>(s,y,o=0)=>[x-o,y,-s],W:x=>(s,y,o=0)=>[x+o,y,s],
 N:d=>(s,y,o=0)=>[s,y,d-o],S:d=>(s,y,o=0)=>[-s,y,d+o]
}
function shader(light,body,extra={}){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...extra},
  fragmentShader:varying+air+`
  uniform float captureFloor;
  float speck(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
  // 館の中心を原点にした [X,D]
  vec2 place(vec3 p){
   vec2 q=p.xz-vec2(${world(0,0).map(v=>v.toFixed(5)).join(',')});
   return vec2(dot(q,vec2(${axisX.map(v=>v.toFixed(7)).join(',')})),dot(q,vec2(${axisD.map(v=>v.toFixed(7)).join(',')})));
  }
  // 天井灯・標本の背面照明・絆の壁の上の間接光を合わせた室内の明るさ
  float ambience(vec3 p,vec3 n,vec2 q){
   vec2 out2=abs(q-vec2(0.,${(cube.depth/2).toFixed(3)}))-vec2(${(cube.depth/2).toFixed(3)});
   float away=length(max(out2,0.));
   float shelf=exp(-.72*away)*step(.001,away)*(q.y<${cube.depth.toFixed(2)}?1.:.3);
   float r=length(q-vec2(0.,${room.arc.toFixed(2)}));
   float cove=smoothstep(3.6,5.7,r)*smoothstep(10.2,13.4,q.y)*smoothstep(1.7,4.,p.y)*(1.-.95*smoothstep(4.,5.,p.y))*step(-.5,n.y);
   float below=1.-smoothstep(3.4,3.9,p.y);
   float l=.935+.03*n.y+.035*abs(dot(n.xz,vec2(${axisX.map(v=>v.toFixed(5)).join(',')})));
   l+=below*(.15*shelf+.05*(1.-step(.001,away)))+.2*cove;
   l*=.9+.1*smoothstep(0.,.45,p.y);
   return l;
  }
  void main(){
   vec2 spread=fwidth(U);
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
   if(dot(n,eye)<0.)n=-n;
   vec2 q=place(P);
   vec3 tint=col;
   float alpha=1.;
  `+body+`
   tint*=mix(1.,.93,max(night,after));
   gl_FragColor=vec4(haze(tint,P),alpha);
  }`})
}
function structure(b){
 const {face,box}=b,{half:H,front:F,arc,radius,shell,high,bright}=room
 // 床。中央と受付前に設備溝の蓋が通る。
 const floorFace=(l,r,f,k,color=[.825,.83,.83])=>face([[l,0,f],[r,0,f],[r,0,k],[l,0,k]],color,FLOOR)
 floorFace(-H,H,F,join)
 const N=36
 for(let i=0;i<N;i++){
  const a=-sweep+2*sweep*i/N,z=-sweep+2*sweep*(i+1)/N
  const p=(t,r=radius)=>[r*Math.sin(t),arc+r*Math.cos(t)]
  const [u,v]=[p(a),p(z)]
  face([[0,0,join],[u[0],0,u[1]],[v[0],0,v[1]]],[.825,.83,.83],FLOOR);face([[0,shell,join],[u[0],shell,u[1]],[v[0],shell,v[1]]],black)
  face([[u[0],0,u[1]],[v[0],0,v[1]],[v[0],bright,v[1]],[u[0],bright,u[1]]],white)
  face([[u[0],bright,u[1]],[v[0],bright,v[1]],[v[0],shell,v[1]],[u[0],shell,u[1]]],dark)
  // 円弧の天井の縁。壁との広い隙間に照明を納め、その奥は暗い。
  const g=t=>[canopy.half*Math.sin(t),canopy.arc+canopy.half*Math.cos(t)],[s,t]=[g(-half+Math.PI*i/N),g(-half+Math.PI*(i+1)/N)]
  face([[0,high+.2,canopy.arc],[s[0],high+.2,s[1]],[t[0],high+.2,t[1]]],black)
  face([[s[0],high,s[1]],[t[0],high,t[1]],[t[0],high+.05,t[1]],[s[0],high+.05,s[1]]],white)
  face([[s[0],high+.05,s[1]],[t[0],high+.05,t[1]],[t[0],shell,t[1]],[s[0],shell,s[1]]],black)
 }
 for(const l of [-.35,.35])box(l-.006,l+.006,.001,.003,.45,cube.depth-.45,dark,FLOOR,'b')
 for(const l of [-.35,.35])box(l-.004,l+.004,.001,.003,cube.depth,arc+radius-.2,[.5,.51,.515],FLOOR,'b')
 // 設備溝の蓋は床より濃い灰褐色の鋼板。中央、受付の前、左の壁沿いに L 字で続く。
 const cover=[.772,.757,.732],ridge=[.725,.71,.685],crack=[.6,.585,.56],lids=(l,r,f,k,along)=>{face([[l,.0015,f],[r,.0015,f],[r,.0015,k],[l,.0015,k]],cover,FLOOR);const n=Math.round((along==='x'?r-l:k-f)/.63);for(let i=1;i<n;i++){const t=i/n;along==='x'?box(l+t*(r-l)-.0025,l+t*(r-l)+.0025,.001,.0028,f,k,crack,FLOOR,'b'):box(l,r,.001,.0028,f+t*(k-f)-.0025,f+t*(k-f)+.0025,crack,FLOOR,'b')}}
 lids(-.35,.35,.45,cube.depth-.45,'d');lids(-.35,.35,cube.depth+.9,arc+radius-.2,'d');lids(-5.59,5.53,-2.045,-1.365,'x');lids(-5.43,-4.78,F+.01,-2.045,'d')
 for(const [l,r,f,k]of [[-5.59,5.53,-2.045,-2.045],[-5.59,5.53,-1.365,-1.365],[-5.59,-5.59,-2.045,-1.365],[5.53,5.53,-2.045,-1.365],[-5.43,-5.43,F,-2.045],[-4.78,-4.78,F,-2.045]])box(l-.005,r+.005,.001,.003,f-.005,k+.005,dark,FLOOR,'b')
 // 蓋の細かい滑り止め
 for(let i=0;i<44;i++)for(let j=0;j<4;j++){
  const d=7.05+i*.198+(j%2)*.09,x=-.255+j*.17
  if(d<arc+radius-.35)box(x-.045,x+.045,.001,.0035,d-.007,d+.007,ridge,FLOOR,'b')
 }
 for(let i=0;i<55;i++)for(let j=0;j<4;j++){const x=-5.45+i*.198+(j%2)*.09,d=-1.965+j*.17;box(x-.045,x+.045,.001,.0035,d-.007,d+.007,ridge,FLOOR,'b')}
 // 側壁と柱型。柱型の上段は切り替えの目地から上。
 for(const e of [-1,1]){
  const X=e*H
  face([[X,0,F],[X,0,join],[X,bright,join],[X,bright,F]],white);face([[X,bright,F],[X,bright,join],[X,shell,join],[X,shell,F]],dark)
  for(const [f,k]of pilasters){
   const x=X-e*relief
   box(Math.min(X,x),Math.max(X,x),0,bright,f,k,[.85,.852,.84],PAINT,e>0?'rb':'lb')
   box(Math.min(X,x)-(e>0?.002:0),Math.max(X,x)+(e<0?.002:0),2.594,2.6,f,k,joint,PAINT,'')
  }
  // 展示板の裏の縦目地
  for(const d of [-1.7,1.87,4.6,7.92])box(X-.0015,X+.0015,0,bright,d-.004,d+.004,[.7,.705,.7],PAINT,'bt')
  box(Math.min(X,X-e*.012),Math.max(X,X-e*.012),0,.07,F,join,pale,PAINT,'b')
 }
 // 正面側の壁。扉の上端は床から2.93m、3.38mから上は左右の白い袖の間が暗い灰色の凹みになる。
 const [[a,b1],[c,d1]]=doors,h=head,top=ledge,W=3.8
 const wall=(l,r,y,t)=>face([[l,y,F],[r,y,F],[r,t,F],[l,t,F]],white)
 wall(-H,a,0,top);wall(b1,c,0,top);wall(d1,H,0,top);wall(a,b1,h,top);wall(c,d1,h,top);wall(-H,-W,top,bright);wall(W,H,top,bright);face([[-H,bright,F],[H,bright,F],[H,shell,F],[-H,shell,F]],dark)
 box(-W,W,top,bright,F-.6,F,[.34,.335,.32],PAINT,'k')
 for(const x of [-W,W])box(x-.003,x+.003,0,bright,F,F+.0015,line,PAINT,'b');for(const x of [-5.66,5.66])box(x-.002,x+.002,0,bright,F,F+.0015,line,PAINT,'b')
 for(const [l,r]of [[-H,-W],[W,H]])box(l,r,2.547,2.553,F,F+.0015,joint,PAINT,'lr')
 // 入口の内側だけに敷かれた緑の敷物
 box(.2,2.5,.001,.012,F-.12,-2.72,[.035,.4,.29],FLOOR,'b');box(1.345,1.353,.012,.0125,F-.12,-2.72,[.02,.3,.21],FLOOR,'b')
 for(const [l,r]of doors){
  // 白い建具枠と、通路側へ90度開いた白い戸。上の見込みから外は低い暗い天井になる。
  for(const x of [l,r])box(Math.min(x,x+(x===l?.07:-.07)),Math.max(x,x+(x===l?.07:-.07)),0,h,F-.45,F+.004,[.84,.842,.838],PAINT,'b')
  box(l,r,h-.05,h,F-.45,F+.004,[.84,.842,.838],PAINT,'t')
  for(const e of [-1,1]){
   const x=e<0?l+.105:r-.105,s=x-e*.0228
   box(x-.022,x+.022,.02,h-.03,F-1.78,F-.53,[.83,.835,.835])
   // 外側の濃い塗装は壁側へ回る。戸先に寄った縦長の覗き窓、上の戸当たり、三つの蝶番。
   box(x+e*.0225-.001,x+e*.0225+.001,.02,h-.03,F-1.78,F-.53,[.24,.26,.29]);box(x-.034,x+.034,0,h-.02,F-.53,F-.45,[.07,.075,.085],PAINT,'t')
   box(Math.min(s,s-e*.002),Math.max(s,s-e*.002),1.14,1.76,F-1.595,F-1.425,[.2,.23,.25]);box(Math.min(s,s-e*.045),Math.max(s,s-e*.045),h-.12,h-.065,F-1.06,F-.64,[.62,.63,.65]);box(Math.min(s,s-e*.003),Math.max(s,s-e*.003),1.08,1.105,F-1.66,F-1.635,black)
   for(const y of [.25,1.5,2.6])box(x-.036,x+.036,y,y+.12,F-.535,F-.5,[.45,.46,.47])
  }
  box(l,r,-.003,.001,F-2.02,F,[.6,.605,.61],FLOOR,'');box(l,r,.001,.0016,F-.56,F-.02,[.69,.71,.74],FLOOR,'b');for(let i=1;i<4;i++)box(l,r,.0016,.0022,F-.02-i*.135,F-.012-i*.135,[.5,.52,.55],FLOOR,'b')
  // 開口の足元に続く灰色の帯舗装と手前の点字状の鋲
  for(let i=4;i<9;i++)box(l,r,.001,.002,F-2.02+(i-3)*.225,F-2.02+(i-3)*.225+.004,[.52,.525,.53],FLOOR,'b')
  for(let i=0;i<14;i++)box(l+.35+i*.137,l+.37+i*.137,.001,.006,F-1.79,F-1.73,[.79,.65,.31],FLOOR,'b')
 }
 // 正面の上は天井板が切れ、暗い屋根裏の母屋が見える。
 for(let i=0;i<12;i++){const x=-5.62+i*1.022;box(x-.03,x+.03,4.98,5.22,F,canopy.front+.7,[.05,.05,.052],PAINT,'t')}
 // 天井板。立方体の上は正方形の照明溝で切り離す。板の間は幅4cmの隙間で、板の小口の奥は暗い屋根裏。
 const lid=canopy,[I,O]=lid.slot,m=lid.middle,flat=(l,r,f,k,color=white,y=high,kind=PAINT)=>face([[l,y,f],[r,y,f],[r,y,k],[l,y,k]],color,kind)
 {
  const outline=[[-lid.half,lid.front],[lid.half,lid.front],...Array.from({length:N+1},(_,i)=>{const t=half-Math.PI*i/N;return [lid.half*Math.sin(t),lid.arc+lid.half*Math.cos(t)]})]
  const cut=(q,axis,at,keep)=>{const out=[];for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length],u=(a[axis]-at)*keep,v=(c[axis]-at)*keep;if(u>=0)out.push(a);if(u*v<0){const t=u/(u-v);out.push([a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])])}}return out}
  // 板一枚。小口は厚さ5cmぶん見える。外周の小口は別に張るので省く。
  const plate=(l,r,f,k)=>{let q=outline;for(const [axis,at,keep]of [[0,l,1],[0,r,-1],[1,f,1],[1,k,-1]])q=cut(q,axis,at,keep);if(q.length<3)return
   face(q.map(([x,d])=>[x,high,d]),white)
   for(let i=0;i<q.length;i++){const [a,c]=[q[i],q[(i+1)%q.length]],on=(axis,at)=>Math.abs(a[axis]-at)<1e-6&&Math.abs(c[axis]-at)<1e-6;if(on(0,l)||on(0,r)||on(1,f)||on(1,k))face([[a[0],high,a[1]],[c[0],high,c[1]],[c[0],high+.05,c[1]],[a[0],high+.05,a[1]]],[.6,.6,.59])}}
  const g=lid.gap/2,xs=[-9,-O,0,O,9],ds=[-9,...lid.seams,99]
  for(let i=1;i<xs.length;i++)for(let j=1;j<ds.length;j++){const inside=Math.abs(xs[i-1]+xs[i])<2*O+.1&&ds[j-1]>m-O-.02&&ds[j]<m+O+.02;if(!inside)plate(xs[i-1]+g,xs[i]-g,ds[j-1]+g,ds[j]-g)}
  // 溝の内側に浮く正方形も、中央の線と二本の行で六枚に分かれる。
  for(const [l,r]of [[-I,-g],[g,I]])for(const [f,k]of [[m-I,lid.seams[2]-g],[lid.seams[2]+g,lid.seams[3]-g],[lid.seams[3]+g,m+I]])plate(l,r,f,k)
 }
 flat(-lid.half,lid.half,lid.front,lid.arc,black,high+.2)
 for(const e of [-1,1]){
  const X=e*lid.half
  face([[X,high,lid.front],[X,high,lid.arc],[X,high+.05,lid.arc],[X,high+.05,lid.front]],white);face([[X,high+.05,lid.front],[X,high+.05,lid.arc],[X,shell,lid.arc],[X,shell,lid.front]],black)
  // 溝の中の小さな灯。一辺に四つ。
  const c=(I+O)/2;for(const t of [-2,-.65,.65,2])for(const [x,d]of [[e*c,m+t],[t,m+e*c]]){box(x-.034,x+.034,high+.075,high+.2,d-.034,d+.034,[.16,.16,.165],PAINT,'t');box(x-.028,x+.028,high+.073,high+.075,d-.028,d+.028,[2,1.95,1.82],LIT,'t')}
 }
 face([[-lid.half,high,lid.front],[lid.half,high,lid.front],[lid.half,high+.05,lid.front],[-lid.half,high+.05,lid.front]],white);face([[-lid.half,high+.05,lid.front],[lid.half,high+.05,lid.front],[lid.half,shell,lid.front],[-lid.half,shell,lid.front]],black);flat(-H,H,F,join,black,shell)
 // 左右の通路の角形の灯。公式VRの天井面の図で読んだ1.757m間隔の7灯と、正面側の4灯。
 const lampBox=(x,d)=>{box(x-.06,x+.06,high-.13,high,d-.06,d+.06,white,PAINT,'t');box(x-.048,x+.048,high-.134,high-.13,d-.048,d+.048,[1.7,1.66,1.55],LIT,'t')}
 for(const e of [-1,1]){for(let i=0;i<7;i++)lampBox(e*3.86,-1.88+i*1.757);for(const x of [.42,2.15])lampBox(e*x,-1.88)}
 // 絆の壁へ向く角形の灯具。天井の円弧の中心から3.96m、17.7度ずつの八灯。
 for(let i=-3.5;i<4;i++){
  const t=i*17.7,x=3.955*Math.sin(t*Math.PI/180),d=lid.arc+3.955*Math.cos(t*Math.PI/180)
  box(x-.075,x+.075,high-.14,high,d-.075,d+.075,[.9,.9,.89],PAINT,'t');box(x-.062,x+.062,high-.145,high-.14,d-.062,d+.062,[1.8,1.8,1.75],LIT,'t')
 }
 // 感知器と、黒い半球の監視機器
 const puck=(x,d,r,k,color,low=r)=>{const M=12,p=(i,q,y)=>[x+q*Math.cos(i*2*Math.PI/M),y,d+q*Math.sin(i*2*Math.PI/M)];for(let i=0;i<M;i++)face([p(i,r,high),p(i+1,r,high),p(i+1,low,high-k),p(i,low,high-k)],color);face(Array.from({length:M},(_,i)=>p(i,low,high-k)),color.map(v=>v*.93))}
 puck(0,3.38,.07,.03,[.6,.6,.58],.06);for(const [x,d]of [[-2.77,7.41],[-.04,7.41],[2.49,7.41],[3.88,7.41],[-2.58,.05],[2.58,.05]])puck(x,d,.05,.03,[.82,.79,.7],.042)
 for(const [x,d]of [[-2,6.36],[-3.2,2.07],[5.17,.68],[0,-.33]])puck(x,d,.055,.06,[.05,.05,.055],.028)
 // 壁との暗い隙間に納まる、三本の白い筋の吹出し口
 for(const e of [-1,1])for(const d of [-.59,4.74,9.94]){const x=e*5.55;box(x-.11,x+.11,4.76,4.84,d-.48,d+.48,black);for(let i=-1;i<2;i++)box(x+i*.062-.012,x+i*.062+.012,4.752,4.76,d-.45,d+.45,[.8,.81,.82],PAINT,'t')}
 // 円弧の壁の縦目地と、係員用の低い扉
 const ring=(t,y,r=radius-.004)=>[r*Math.sin(t*Math.PI/180),y,arc+r*Math.cos(t*Math.PI/180)],mark=[.72,.72,.71]
 for(const [t,y,k]of [[-70.4,0,bright],[70.4,0,bright],[-59.1,0,bright],[59.1,0,2.6],...[-47.6,-34,-20.4,-6.8,6.8,20.4,34,47.6].map(t=>[t,glass.high,bright])]){const w=.045;face([ring(t-w,y),ring(t+w,y),ring(t+w,k),ring(t-w,k)],mark)}
 for(const e of [-1,1])for(const y of [2.6,3.5])for(let i=0;i<10;i++){const a=e*(47.6+i*3.2),z=a+e*3.2;face([ring(a,y-.0025),ring(z,y-.0025),ring(z,y+.0025),ring(a,y+.0025)],mark)}
 for(let i=0;i<42;i++){const s=47.6/21,a=-47.6+i*s,z=a+s,r=glass.radius-.003;face([ring(a,0,r),ring(z,0,r),ring(z,glass.low,r),ring(a,glass.low,r)],black)}
 // 床の細い継ぎ目
 for(const e of [-1,1]){box(e*3.95-.002,e*3.95+.002,.0005,.001,-1.36,9.8,[.7,.7,.69],FLOOR,'b');box(e*2.13-.002,e*2.13+.002,.0005,.001,8.1,14.6,[.7,.7,.69],FLOOR,'b')}
}
// 0.45m角の板。目地と、その両側の細い縁は面の座標から描く。番号16以上は二重の縁、64以上は一本の目地。
const TILED=16,PLAIN=64
function tiled(b,at,l,r,bottom,top,offset=0,style=TILED,color=white){
 const c=(s,y)=>[style+(s-l)/tile,(y-bottom)/tile]
 b.face([at(l,bottom,offset),at(r,bottom,offset),at(r,top,offset),at(l,top,offset)],color,PAINT,[c(l,bottom),c(r,bottom),c(r,top),c(l,top)])
}
function pharmacy(b,print){
 const c=cube,H=c.half,deep=.075,out=.17,back=-.13
 const sides={
  // [壁の座標, 左端のs]
  front:[walls.N(0),-H],right:[walls.W(H),0],left:[walls.E(-H),-c.depth]
 }
 const blocked=(side,i,j)=>side==='left'&&c.depth-(i+2)*tile>=c.door[0]-.01&&c.depth-(i+1)*tile<=c.door[1]+.01&&j*tile<c.lintel-.01
 for(const [side,[at,start]]of Object.entries(sides)){
  const q=(s0,s1,y0,y1,o0,o1,color,kind)=>b.face([at(s0,y0,o0),at(s1,y0,o1),at(s1,y1,o1),at(s0,y1,o0)],color,kind)
  // 両端の柱
  for(const s of [start,start+14*tile])tiled(b,at,s,s+tile,0,c.high)
  for(let i=0;i<13;i++)for(let j=0;j<8;j++){
   if(blocked(side,i,j))continue
   const s0=start+(i+1)*tile,y0=j*tile,mid=s0+tile/2,M=6
   const curve=t=>-deep*(1-(2*t-1)**2)
   const l=s0+.016,r=s0+tile-.016,B=y0+.021,U=y0+tile-.021,near=[.99,.983,.965],far=[.86,.865,.868]
   // 発光面は平らで、湾曲した受けの奥13cmに沈む。側面と受けの上下面はその光を受ける。
   q(l,r,B,U,back,back,lamp,LIT)
   b.face([at(l,B,.018),at(l,B,back),at(l,U,back),at(l,U,.018)],[far,near,near,far],LIT)
   b.face([at(r,B,back),at(r,B,.018),at(r,U,.018),at(r,U,back)],[near,far,far,near],LIT)
   for(let k=0;k<M;k++){
    const [t,v]=[k/M,(k+1)/M],[u,w]=[l+t*(r-l),l+v*(r-l)],[g,h]=[curve(t)+.018,curve(v)+.018]
    b.face([at(u,B,g),at(w,B,h),at(w,B,back),at(u,B,back)],[far,far,near,near],LIT)
    b.face([at(u,U,back),at(w,U,back),at(w,U,h),at(u,U,g)],[near,near,far,far],LIT)
    q(u,w,y0+.001,B,g,h,edge);q(u,w,U,y0+tile-.001,g,h,edge);q(u,w,y0-.0018,y0+.0018,g+.001,h+.001,crease)
   }
   const code=choose(side,i,7-j),seed=(side==='front'?1000:side==='right'?2000:3000)+i*8+j,scale=.178
   specimen(code,seed,(points,color)=>b.face(points.map(([u,v])=>{const [x,y]=[u,v].map(q=>Math.max(-1.12,Math.min(1.12,q))),s=mid+x*scale;return at(s,y0+tile/2+y*scale,back+.006)}),color,LEAF))
   // 札は左の羽根の右面が英語、右の羽根の左面が日本語。
   const label=labels[`${side}-${i}-${7-j}`]||{}
   for(const [lang,s,dir]of [['en',s0+.0168,-1],['jp',s0+tile-.0168,1]]){
    // 文字は外の縁から19mm内側。本文は下端をそろえる。
    const plane=(p,y)=>at(s,y,dir<0?out-.019-p:out-.137+p)
    const y1=y0+tile-.04,name=label[lang],text=label[lang+'Body']||lang+'-body'+(i*3+j*5)%3,foot=y0+.041+print.size(text)[1]
    print.quad(name||lang+'-title',(p,y)=>plane(p,y1-y),name?[.12,.25,.185]:[.3,.38,.34])
    print.quad(text,(p,y)=>plane(p,foot-y),[.27,.32,.3])
   }
  }
  // 横へ張り出す羽根。段ごとの切れ目から光が漏れる。
  for(let i=0;i<=13;i++)for(let j=0;j<8;j++){
   const opened=(i===0||blocked(side,i-1,j))&&(i===13||blocked(side,i,j))
   if(opened&&side==='left')continue
   const s=start+(i+1)*tile,y=j*tile+.017,z=(j+1)*tile-.017,w=.016,gap=.002,v=.015
   // 14mmの板を2枚、4mmの黒い隙間をあけて合わせる。外の角だけ丸い。
   const bend=[[0,0],[.29,.045],[.62,.25],[.87,.57],[1,1]],ring=[...bend.map(([a,c])=>[z-v+v*a,out-v*c]),...bend.map(([a,c])=>[y+v-v*a,out-v*c]).reverse()]
   // 羽根の切れ目の奥に見える、受けの継ぎ目。
   b.face([at(s-.017,j*tile,.012),at(s+.017,j*tile,.012),at(s+.017,(j+1)*tile,.012),at(s-.017,(j+1)*tile,.012)],[.98,.965,.93],LIT)
   for(const e of [-1,1])b.face([[z,-.02],[y,-.02],...ring.slice().reverse()].map(([h,o])=>at(s+e*w,h,o)).reverse(),fin)
   const rim=[[y,-.02],...ring.slice(5),...ring.slice(0,5),[z,-.02]]
   for(let k=1;k<rim.length;k++){
    const [A,B]=[rim[k-1],rim[k]],strip=(l,r,color,sink=0)=>{const m=(a,x)=>at(x,a[0]+Math.sign(y+tile/2-a[0])*sink,a[1]-sink);b.face([m(A,l),m(A,r),m(B,r),m(B,l)],color)}
    strip(s-w,s-gap,edge);strip(s+gap,s+w,edge);strip(s-gap,s+gap,crease,.003)
   }
  }
 }
}
function chamber(b,print){
 const c=cube,H=c.half,I=c.inner,{face,box}=b
 // 絆の壁に向く背面15目と上端の見込み
 tiled(b,walls.S(c.depth),-H,H,0,c.high)
 for(const [l,r,f,k]of [[-H,H,-.02,.45],[-H,H,c.depth-.45,c.depth],[-H,-I,.45,c.depth-.45],[I,H,.45,c.depth-.45]])face([[l,c.high,f],[r,c.high,f],[r,c.high,k],[l,c.high,k]],pale)
 // 中室の内面13目。西側だけに開口。
 tiled(b,walls.S(.45),-I,I,0,c.high);tiled(b,walls.N(c.depth-.45),-I,I,0,c.high)
 tiled(b,walls.E(I),-c.depth+.45,-.45,0,c.high)
 const west=walls.W(-I);tiled(b,west,.45,c.door[0],0,c.high);tiled(b,west,c.door[1],c.depth-.45,0,c.high);tiled(b,west,c.door[0],c.door[1],c.lintel,c.high)
 // 開口の見込みと、壁に沿って納まる引戸。上の箱形のレールは開口の幅いっぱいに通る。
 tiled(b,walls.S(c.door[0]),I,H,0,c.lintel);tiled(b,walls.N(c.door[1]),-H,-I,0,c.lintel)
 face([[-H,c.lintel,c.door[0]],[-I,c.lintel,c.door[0]],[-I,c.lintel,c.door[1]],[-H,c.lintel,c.door[1]]],white)
 box(-I+.012,-I+.055,.01,2.234,1.4,2.77,[.84,.843,.835]);box(-I,-I+.07,2.234,2.316,1.28,4.13,[.8,.803,.8]);box(-I+.055,-I+.0565,.955,1.005,2.665,2.715,grey)
 // 換気口。来場写真と竣工写真の双方に写る、柱の最上段。
 for(const [at,s]of [[walls.N(0),H-.225],[walls.S(c.depth),-H+.225],[walls.S(c.depth),H-.225]]){
  const q=(r,o,color)=>face([at(s-r,3.375-r,o),at(s+r,3.375-r,o),at(s+r,3.375+r,o),at(s-r,3.375+r,o)],color)
  q(.172,.006,[.66,.665,.665]);q(.15,.008,[.49,.5,.51])
  for(let i=-6;i<=6;i++)face([at(s-.15,3.375+i*.022,.0095),at(s+.15,3.375+i*.022,.0095),at(s+.15,3.379+i*.022,.0095),at(s-.15,3.379+i*.022,.0095)],[.38,.385,.39])
 }
 // 85型の映像、12cm張り出す白い枠、音響機器と細いアンテナ、右の館名
 const south=walls.S(.45),plate=(l,r,y,t,o,color,kind=PAINT)=>face([south(l,y,o),south(r,y,o),south(r,t,o),south(l,t,o)],color,kind)
 box(-1.137,1.137,.888,2.247,.45,.57,[.88,.882,.87],PAINT,'f')
 plate(-.96,.96,1.03,2.109,.1205,black);film((s,y,o)=>south(s*.94,1.5695+y*.5245,o),face,.1215)
 plate(-.47,.47,1.09,1.24,.1232,black);print.quad('subtitle',(s,y)=>south(s-print.size('subtitle')[0]/2,1.233-y,.125),[1.25,1.25,1.25],1)
 box(-.466,.466,2.25,2.35,.45,.57,black);box(-.114,-.106,2.35,2.5,.5,.508,black)
 for(let i=0;i<12;i++)box(-.44+i*.075,-.39+i*.075,2.268,2.332,.57,.5705,[.07,.075,.08],PAINT,'k')
 plate(1.127,2.473,1.352,2.248,.003,[.845,.848,.838]);print.quad('logo-stack',(s,y)=>south(1.284+s,2.121-y,.005),[.11,.27,.19])
 loves(b,print);straw(b)
}
// 竣工写真に写る場面。白い部屋の緑の壁へ向かう人々を、影の形だけで残す。
function film(at,face,o){
 const q=(l,r,y,t,c,d=0)=>face([at(l,y,o+d),at(r,y,o+d),at(r,t,o+d),at(l,t,o+d)],c,LIT)
 q(-1,1,.62,1,[.95,.97,.97]);q(-1,1,-1,-.6,[[.93,.95,.96],[.93,.95,.96],[.8,.85,.86],[.8,.85,.86]])
 for(let i=0;i<8;i++)q(-1+i*.25,-.75+i*.25-.004,-.6,.62,[[.05,.26,.17],[.05,.26,.17],[.12,.55,.36],[.12,.55,.36]])
 const oval=(x,y,rx,ry,c)=>face(Array.from({length:12},(_,i)=>at(x+rx*Math.cos(i*Math.PI/6),y+ry*Math.sin(i*Math.PI/6),o+.0008)),c,LIT)
 for(const [x,y,h,c,arm]of [[-.78,-.62,.78,[.36,.4,.38],0],[-.33,-.6,.8,[.24,.27,.26],0],[.14,-.62,.95,[.5,.55,.54],1],[.38,-.72,.55,[.16,.18,.18],0],[.6,-.7,.9,[.3,.33,.33],1],[.7,-.7,.82,[.2,.22,.22],0],[.76,-.95,.62,[.1,.11,.12],1]]){
  const w=h*.075;oval(x,y+h*.92,w*.62,h*.085,c);oval(x,y+h*.62,w,h*.24,c)
  for(const e of [-1,1])face([[-.3,.46],[.32,.46],[.24,0],[-.18,0]].map(([u,v])=>at(x+e*w*.45+u*w,y+v*h,o+.0008)),c.map(v=>v*.8),LIT)
  if(arm)face([[w*.4,h*.74],[w*.9,h*.66],[w*2.1,h*1.12],[w*1.7,h*1.14]].map(([u,v])=>at(x+u,y+v,o+.0008)),c,LIT)
 }
}
// 天井の中心線から下がる麦わら細工4基。公式VRの87秒を X=0 の面へ、89秒を各基の奥行きの面へ投影して
// 位置・高さ・幅を読んだ。手前から、鳥の付いた冠、星と立体格子の房、菱形の格子、房飾り。
function straw(b){
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},near=(a,s)=>a+(rnd()-.5)*2*s
 const gold=[.79,.55,.22],pale2=[.86,.67,.34],amber=[.68,.42,.15],string=[.72,.69,.6]
 // 三角柱の細い一本。両端の口はふさがない。
 const rod=(p,q,r,color)=>{
  const d=q.map((v,i)=>v-p[i]),l=Math.hypot(...d)||1,u=d.map(v=>v/l),a=Math.abs(u[1])<.8?[0,1,0]:[1,0,0]
  let e=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]];const m=Math.hypot(...e);e=e.map(v=>v/m)
  const f=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]],at=(o,t)=>o.map((v,i)=>v+r*(Math.cos(t)*e[i]+Math.sin(t)*f[i]))
  for(let i=0;i<3;i++){const s=i*2.0944,t=s+2.0944;b.face([at(p,s),at(p,t),at(q,t),at(q,s)],color)}
 }
 const ring=(x,y,d,r,n,o=0)=>Array.from({length:n},(_,i)=>[x+r*Math.cos((i+o)*2*Math.PI/n),y,d+r*Math.sin((i+o)*2*Math.PI/n)])
 const loop=(p,r,c)=>p.forEach((v,i)=>rod(v,p[(i+1)%p.length],r,c))
 const star=(x,y,d,R,n,color)=>{for(let i=0;i<n;i++){const a=i*2.39996,h=1-2*(i+.5)/n,g=Math.sqrt(1-h*h);rod([x,y,d],[x+R*g*Math.cos(a),y+R*h,d+R*g*Math.sin(a)],.0016,color)}}
 const octa=(x,y,d,R,color,turn=0,tall=1.25)=>{const m=ring(x,y,d,R,4,turn),t=[x,y+R*tall,d],u=[x,y-R*tall,d];loop(m,.0013,color);for(const v of m){rod(v,t,.0013,color);rod(v,u,.0013,color)}}
 // 小鳥は胴と、扇に開いた尾と翼。
 const bird=(x,y,d,k,turn,color)=>{
  const c=Math.cos(turn),s=Math.sin(turn),p=(u,v,w)=>[x+k*(u*c-w*s),y+k*v,d+k*(u*s+w*c)]
  b.face([p(.5,.12,0),p(.05,.1,.1),p(-.35,0,0),p(.05,.1,-.1)],color);b.face([p(.5,.12,0),p(.05,-.13,.05),p(-.35,0,0)],color);b.face([p(.5,.12,0),p(.05,-.13,-.05),p(-.35,0,0)],color);b.face([p(.44,.17,0),p(.56,.21,0),p(.68,.14,0),p(.5,.06,0)],color)
  for(let i=0;i<5;i++){const t=(i-2)*.24;b.face([p(-.28,.02,0),p(-.92,.34+.1*Math.cos(t*2),t-.04),p(-.92,.34+.1*Math.cos(t*2),t+.04)],color)}
  for(const e of [-1,1])for(let i=0;i<4;i++){const t=-.18+i*.15;b.face([p(.06,.08,e*.07),p(t-.03,.5-.05*i,e*(.42+.03*i)),p(t+.05,.5-.05*i,e*(.42+.03*i))],color)}
 }
 const tassel=(x,y,d,l,w,n,color)=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n,g=i%3?1:.45;rod([x,y,d],[x+w*g*Math.cos(a),y-l*(.86+.14*rnd()),d+w*g*Math.sin(a)],.0014,color)}}
 const hang=(x,y,d,to=canopyHigh)=>rod([x,y,d],[x,to,d],.0007,string),canopyHigh=room.high
 for(const [d,y]of [[2.49,2.81],[3.077,2.66],[3.593,2.71],[4.168,2.95]])hang(0,y,d)
 {// 1 鳥の冠
  const d=2.49,N=12,a=ring(0,2.53,d,.145,N),c=ring(0,2.448,d,.236,N,.5),e=ring(0,2.36,d,.27,N),top=[0,2.727,d],hub=[0,2.385,d]
  star(0,2.813,d,.056,22,gold);loop(a,.0018,amber);loop(c,.0018,amber)
  for(let i=0;i<N;i++){
   rod(top,a[i],.0016,amber);rod(a[i],c[i],.0016,amber);rod(a[(i+1)%N],c[i],.0016,amber);rod(hub,c[i],.0016,amber);if(i%2)rod(hub,a[i],.0014,amber)
   rod(c[i],e[i],.0014,amber);rod(c[(i+N-1)%N],e[i],.0014,amber)
   const [x,,z]=e[i],t=i*2*Math.PI/N
   if(i%2)octa(x,2.315,z,.024,amber,.5);else{hang(x,2.335,z,2.36);bird(x,2.295,z,.062,t+1.2,amber)}
   if(i%3===0){rod([x*.8,2.4,d+(z-d)*.8],[x*.8,2.29,d+(z-d)*.8],.0007,string);tassel(x*.8,2.29,d+(z-d)*.8,.035,.006,5,dark)}
  }
  const p=ring(0,2.185,d,.115,8),q=ring(0,2.15,d,.158,8,.5),low=[0,2.105,d];loop(p,.0015,amber);loop(q,.0015,amber)
  for(let i=0;i<8;i++){rod(hub,p[i],.0011,amber);rod(p[i],q[i],.0014,amber);rod(p[(i+1)%8],q[i],.0014,amber);rod(low,q[i],.0014,amber);if(i%2){hang(q[i][0],2.1,q[i][2],2.15);bird(q[i][0],2.075,q[i][2],.036,i*.785,amber)}}
  rod(low,[0,2.045,d],.0008,string);octa(0,1.992,d,.055,amber,.5,.95);star(0,1.992,d,.018,9,gold)
 }
 {// 2 星と立体格子の房
  const d=3.077;for(let i=0;i<17;i++){const t=i*2.39996,g=.045+.135*Math.sqrt((i%9)/9),x=g*Math.cos(t),z=d+g*Math.sin(t)*.9,y=2.6-.47*(i/16)+near(0,.02);octa(x,y,z,.034+.03*rnd(),i%3?pale2:gold,rnd());if(i%2)star(-x*.9,y-.03,d-(z-d)*.9,.045+.02*rnd(),14,pale2);rod([x,y+.05,z],[x*.4,2.64,d+(z-d)*.4],.0007,string)}
  const m=ring(0,2.42,d,.15,4,.5),t=[0,2.65,d],u=[0,2.3,d];loop(m,.0016,gold);for(const v of m){rod(v,t,.0016,gold);rod(v,u,.0016,gold)}star(0,2.12,d,.055,20,pale2);tassel(0,2.1,d,.06,.02,8,pale2)
 }
 {// 3 八面体を積んだ菱形の格子
  const d=3.593,n=5,k=.0372,cy=2.522,c=Math.cos(.62),s=Math.sin(.62),at=(x,y,z)=>[k*(x*c-z*s),cy+k*y,d+k*(x*s+z*c)]
  for(const m of [n,n-2])for(let x=-m;x<=m;x++)for(let y=-m;y<=m;y++)for(let z=-m;z<=m;z++){
   if(Math.abs(x)+Math.abs(y)+Math.abs(z)!==m)continue
   for(const [u,v,w]of [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]])if(Math.abs(x+u)+Math.abs(y+v)+Math.abs(z+w)===m)rod(at(x,y,z),at(x+u,y+v,z+w),.0015,m===n?amber:gold)
  }
  for(let i=0;i<4;i++){const [x,,z]=at(i===0?n:i===1?-n:0,0,i===2?n:i===3?-n:0);rod([x,cy,z],[x,2.44,z],.0007,string);bird(x,2.41,z,.05,i*1.7,amber)}
  rod([0,2.336,d],[0,2.22,d],.0007,string);star(0,2.262,d,.03,16,amber);bird(0,2.2,d,.062,.4,amber)
 }
 {// 4 房飾り
  const d=4.168;for(let i=0;i<7;i++)rod([near(0,.006),2.95,near(d,.006)],[near(0,.02),2.78,near(d,.02)],.001,gold)
  for(let i=0;i<64;i++){const t=i*2.39996,h=.96-1.5*(i+.5)/64,g=Math.sqrt(1-h*h);rod([.02*g*Math.cos(t),2.66,d+.02*g*Math.sin(t)],[.162*g*Math.cos(t),2.63+.15*h,d+.162*g*Math.sin(t)],.0014,i%4?pale2:gold)}
  const out=ring(0,2.6,d,.15,10);loop(out,.0015,gold);for(const [i,[x,,z]]of out.entries()){star(x*1.08,2.61,d+(z-d)*1.08,.032,10,pale2);const y=2.34-.03*(i%3);rod([x,2.6,z],[x,y,z],.0007,string);tassel(x,y,z,.09,.024,11,gold);for(let j=0;j<2;j++)star(x*1.22,2.5-.09*j-.02*(i%2),d+(z-d)*1.22,.009,6,amber)}
  for(const [i,[x,,z]]of ring(0,2.5,d,.075,6).entries()){const y=2.27-.035*(i%2);rod([x,2.55,z],[x,y,z],.0007,string);star(x,y+.012,z,.03,12,gold);tassel(x,y,z,.105,.026,12,gold)}
  rod([0,2.5,d],[0,2.055,d],.0007,string);tassel(0,2.055,d,.1,.02,12,gold)
 }
}
// 木製の展示箱。壁の割付け一目をそのまま白い箱にする。位置は来場写真(2025-07-23)と公式VRの双方で同じ升に載る。
function loves(b,print){
 const c=cube,I=c.inner,wood=[.67,.48,.27],cream=[.83,.75,.6],brown=[.42,.31,.22]
 const niches=[
  // 東面は北から。[面,s左,段,背景,小物,札]
  ['E',-5.4,3,[.45,.34,.24],'row','song'],['E',-4.95,2,[.1,.4,.54],'fence','peace'],['E',-4.5,3,[.38,.28,.19],'sun','symbolism'],['E',-4.05,1,[.6,.52,.4],'horn','startups'],
  ['E',-3.6,3,[.38,.33,.21],'straw','straw'],['E',-2.7,4,[.62,.58,.47],'drone','drones'],['E',-2.7,2,[.55,.47,.36],'leaf','spa'],['E',-2.25,3,[.33,.25,.18],'camera','riga'],['E',-1.35,3,[.1,.35,.42],'bear','flow'],
  ['N',.225,3,[.5,.56,.16],'hood','life'],['N',-.675,2,[.6,.12,.2],'flower','north'],['W',4.5,3,[.7,.14,.13],'wreath','soup'],['W',4.95,2,[.42,.32,.2],'hammock','basket'],['W',5.4,3,[.62,.74,.12],'circuit','west']
 ]
 for(const [side,s,row,back,kind,card]of niches){
  const at=walls[side](side==='E'?I:side==='W'?-I:c.depth-.45),y=row*tile,e=niche,w=.011
  const q=(p,color,kind2)=>b.face(p.map(([u,v,o])=>at(s+u,y+v,o)),color,kind2)
  // 札は一目左。上端に英語、中ほどに日本語。
  q([[.012-tile,.012,.005],[-.012,.012,.005],[-.012,tile-.012,.005],[.012-tile,tile-.012,.005]],[.82,.822,.81]);print.quad(card,(u,v)=>at(s-tile+.045+u,y+tile-.05-v,.007),ink)
  const slab=(l,r,bt,t,f,k,color,kind2)=>{for(const o of [f,k])q([[l,bt,o],[r,bt,o],[r,t,o],[l,t,o]],color,kind2);for(const u of [l,r])q([[u,bt,f],[u,bt,k],[u,t,k],[u,t,f]],color,kind2);for(const v of [bt,t])q([[l,v,f],[r,v,f],[r,v,k],[l,v,k]],color,kind2)}
  // 箱の内側は上の灯で白く光る。
  slab(0,w,0,tile,0,e,white);slab(tile-w,tile,0,tile,0,e,white);slab(0,tile,0,w,0,e,white);slab(0,tile,tile-w,tile,0,e,white)
  const hot=[1.05,1.025,.97],soft=[.97,.945,.89],d=.0006
  q([[w,w,.006],[tile-w,w,.006],[tile-w,tile-w,.006],[w,tile-w,.006]],[soft,soft,hot,hot],LIT)
  for(const u of [w+d,tile-w-d])q([[u,w,.006],[u,w,e-.004],[u,tile-w,e-.004],[u,tile-w,.006]],[soft,soft,hot,hot],LIT)
  q([[w,w+d,.006],[tile-w,w+d,.006],[tile-w,w+d,e-.004],[w,w+d,e-.004]],hot,LIT)
  slab(.03,tile-.03,tile-w-.008,tile-w-.002,e-.03,e-.012,[1.7,1.55,1.26],LIT)
  // 内寸0.29m角の木枠。角の丸い開口を面取りで組む。
  const L=.075,R=.365,B=w,Y=.302,f=.05,k=.135,r=.045,mid=(L+R)/2,cy=(B+Y)/2
  q([[L,B,f],[R,B,f],[R,Y,f],[L,Y,f]],back)
  for(const [l,z,bt,t]of [[L,R,B,B+.032],[L,R,Y-.032,Y],[L,L+.03,B,Y],[R-.03,R,B,Y]])slab(l,z,bt,t,f,k,wood)
  // 開口は、下の角が丸く、上の角は木の側が丸く張り出す。
  for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const x=u<0?L+.03:R-.03,z=v<0?B+.032:Y-.032,K=6,arcs=Array.from({length:K+1},(_,i)=>{const t=i*half/K;return v>0?[x-u*r*Math.cos(t),z-v*r*Math.sin(t)]:[x-u*r*(1-Math.sin(t)),z-v*r*(1-Math.cos(t))]})
   for(let i=0;i<K;i++){const [a,c]=[arcs[i],arcs[i+1]];q([[x,z,k],[...a,k],[...c,k]],wood.map(v=>v*.97));q([[...a,k],[...c,k],[...c,f],[...a,f]],wood.map(v=>v*.68))}
  }
  const cut=(pts,color,o)=>q(pts.map(([u,v])=>[mid+u,cy+v,o]),color),round=(x,z,rx,ry,color,o,N=16)=>cut(Array.from({length:N},(_,i)=>[x+rx*Math.cos(i*2*Math.PI/N),z+ry*Math.sin(i*2*Math.PI/N)]),color,o)
  const figure=(x,z,k2,o)=>{round(x,z-.012*k2,.034*k2,.047*k2,cream,o);round(x-.034*k2,z-.02*k2,.011*k2,.024*k2,cream,o+.001);round(x+.034*k2,z-.02*k2,.011*k2,.024*k2,cream,o+.001)
   cut(Array.from({length:11},(_,i)=>[x-.058*k2*Math.cos(i*Math.PI/10),z+.026*k2+.05*k2*Math.sin(i*Math.PI/10)]),brown,o+.002);for(const h of [-1,1])round(x+h*.011*k2,z+.012*k2,.0024*k2,.0036*k2,black,o+.003,6)}
  if(kind==='row'){for(let i=0;i<5;i++)figure(-.085+i*.042,.045,.5,.07);for(let i=0;i<4;i++)figure(-.075+i*.05,-.045,.68,.095)}
  else if(kind==='fence'){figure(.01,.012,1,.075);for(let i=0;i<15;i++)cut([[-.115+i*.0165,-.12],[-.103+i*.0165,-.12],[-.103+i*.0165,-.055],[-.109+i*.0165,-.044],[-.115+i*.0165,-.055]],cream,.1)}
  else figure(kind==='bear'||kind==='straw'?(kind==='bear'?-.055:.05):kind==='drone'?.05:.02,kind==='drone'||kind==='flower'?-.05:-.02,kind==='horn'||kind==='circuit'?1.35:1.05,.085)
  if(kind==='sun'){round(-.075,.055,.045,.045,brown,.075);for(let i=0;i<8;i++)round(-.075+.055*Math.cos(i*.785),.055+.055*Math.sin(i*.785),.008,.008,wood,.08,6);round(.075,-.06,.04,.035,brown,.1)}
  if(kind==='straw')for(const [x,z,d]of [[-.06,.085,.034],[-.06,.02,.028],[-.025,.055,.016],[-.095,.055,.016],[-.06,-.035,.02]])for(let i=0;i<4;i++){const t=i*half,v=t+half;cut([[x+d*Math.cos(t),z+d*Math.sin(t)],[x+d*Math.cos(v),z+d*Math.sin(v)],[x+d*.82*Math.cos(v),z+d*.82*Math.sin(v)],[x+d*.82*Math.cos(t),z+d*.82*Math.sin(t)]],cream,.105)}
  if(kind==='drone'){for(const [x,z]of [[-.085,.09],[-.045,.1],[-.075,.055],[-.035,.065]])round(x,z,.021,.011,[.24,.4,.44],.09);cut([[-.058,.07],[-.054,.07],[.032,-.03],[.028,-.03]],brown,.088)}
  if(kind==='leaf'){for(let i=0;i<7;i++)round(.075+.022*Math.cos(i*.9),-.005+.022*Math.sin(i*.9),.014,.009,[.24,.62,.24],.105,7);for(const u of [-1,1])cut([[u*.115,.03],[u*.115,.115],[0,.115]],wood,.134)}
  if(kind==='horn')cut([[-.09,-.03],[-.02,.01],[-.055,.045]],[.22,.5,.2],.11)
  if(kind==='camera'){cut([[-.02,-.045],[.045,-.045],[.045,-.012],[-.02,-.012]],black,.11);round(.012,-.028,.011,.011,[.25,.5,.42],.112);for(let i=0;i<6;i++)cut([[-.11+i*.04,.03],[-.085+i*.04,.03],[-.085+i*.04,.075+.02*(i%3)],[-.0975+i*.04,.1+.02*(i%3)],[-.11+i*.04,.075+.02*(i%3)]],brown.map(v=>v*.8),.06)}
  if(kind==='bear'){round(.055,.01,.045,.07,brown.map(v=>v*.62),.08);round(.055,.085,.03,.027,brown.map(v=>v*.62),.081);for(const u of [-1,1])round(.055+u*.024,.108,.01,.01,brown.map(v=>v*.62),.081,8)}
  if(kind==='hood')for(let i=0;i<10;i++){const t=i*Math.PI/10,v=t+Math.PI/10,p=(a,r2)=>[.02+r2*Math.cos(a),-.045+1.25*r2*Math.sin(a)];cut([p(t,.1),p(v,.1),p(v,.075),p(t,.075)],[.77,.1,.13],.1)}
  if(kind==='flower')for(const [x,z]of [[-.07,.085],[-.035,.06],[-.08,.04],[.035,.075]])for(let i=0;i<5;i++)round(x+.011*Math.cos(i*1.257),z+.011*Math.sin(i*1.257),.008,.008,cream,.1,6)
  if(kind==='wreath')for(let i=0;i<18;i++){const t=i*2*Math.PI/18;round(.02+.088*Math.cos(t),-.015+.088*Math.sin(t),.019,.013,i%3?[.75,.12,.1]:[.88,.75,.3],.07,7)}
  if(kind==='hammock')for(let i=0;i<8;i++){const x=-.12+i*.03,g=u=>-.045+5.4*(u-.0)*(u-.0);cut([[x,g(x)],[x+.03,g(x+.03)],[x+.03,g(x+.03)-.012],[x,g(x)-.012]],brown.map(v=>v*.7),.1)}
  if(kind==='circuit')for(const u of [-1,1])for(let i=0;i<4;i++){const z=.075-i*.042;cut([[u*.05,z],[u*.095,z+.012],[u*.095,z+.018],[u*.05,z+.006]],[.25,.23,.06],.1);round(.0+u*.1,z+.015,.007,.007,[.25,.23,.06],.101,8)}
  // 平和の箱の手前に丸めて置かれた、左が黄、右が青の布。
  if(kind==='fence')for(const [i,color]of [[.95,.75,.13],[.05,.2,.66]].entries()){
   const [l,z]=i?[.245,.15]:[.04,.21],M=9,top=(j,e)=>[l+z*j/M,w+.002+(.05+.022*Math.sin(j*2.3+e*1.9+i))*Math.sin(Math.PI*(j+.3)/(M+.6))*(e===1||e===2?1:.1),.15+.03*e]
   for(let j=0;j<M;j++)for(let e=0;e<3;e++)q([top(j,e),top(j+1,e),top(j+1,e+1),top(j,e+1)],color.map(v=>v*(.78+.22*((j*7+e*3+i)%4)/3)))
  }
 }
 const east=walls.E(I),north=walls.N(c.depth-.45)
 const board=(at,l,r,y,t)=>b.face([at(l+.002,y+.002,.007),at(r-.002,y+.002,.007),at(r-.002,t-.002,.007),at(l+.002,t-.002,.007)],[.85,.852,.84])
 board(east,-5.4,-4.05,4*tile,6*tile);board(east,-4.05,-1.8,5*tile,6*tile)
 print.quad('loves-en',(s,y)=>east(-5.269+s,2.53-y,.009),ink);print.quad('loves-jp',(s,y)=>east(-3.775+s,2.61-y,.009),ink)
 // 北壁の情報端末は左右同じ待受の画面。壁から6cm出る白い枠に収まる。
 for(const e of [-1,1]){
  const s=e*1.6,l=e>0?1.125:-2.07,r=l+.945;b.box(l,r,.43,1.81,c.depth-.51,c.depth-.45,[.87,.872,.86],PAINT,'k')
  terminal(b,print,north,s,'info',{base:.06,w:.345,y0:.51,y1:1.73})
  board(north,e>0?1.125:-2.025,e>0?2.025:-1.125,4*tile,5*tile);print.quad('discover-head',(u,y)=>north(s-print.size('discover-head')[0]/2+u,2.243-y,.009),ink)
 }
}
// 画面の一枚絵。映っていた写真は貼らず、題材の色と影の形だけを簡単な面で残す。at は左右・上下とも -1〜1。
function picture(at,face,kind){
 const q=(l,r,y,t,c)=>face([at(l,y),at(r,y),at(r,t),at(l,t)],c,LIT),g=(y,t,a,c)=>q(-1,1,y,t,[a,a,c,c])
 let level=0;const poly=(p,c)=>{level+=.00012;face(p.map(([u,v])=>at(Math.max(-1,Math.min(1,u)),Math.max(-1,Math.min(1,v)),level)),c,LIT)}
 const oval=(x,y,rx,ry,c,turn=0,n=10)=>poly(Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n,u=rx*Math.cos(t),v=ry*Math.sin(t);return [x+u*Math.cos(turn)-v*Math.sin(turn),y+u*Math.sin(turn)+v*Math.cos(turn)]}),c)
 const hill=(f,low,c,n=12)=>{level+=.00012;for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n;face([at(a,low,level),at(b,low,level),at(b,f(b),level),at(a,f(a),level)],c,LIT)}}
 const wave=(m,a,k,p)=>x=>m+a*Math.sin(x*k+p)+a*.45*Math.sin(x*k*2.7+p*3)
 if(kind==='夏'){g(-1,1,[.55,.42,.5],[.62,.62,.86]);hill(wave(.15,.12,5,1),-.6,[.1,.13,.1]);hill(wave(-.35,.03,3,2),-1,[.23,.24,.13]);oval(.05,-.25,.09,.32,[.5,.33,.32]);oval(.05,.12,.07,.07,[.45,.3,.24]);oval(-.5,-.85,.14,.09,[.75,.68,.6])}
 else if(kind==='秋'){g(-1,1,[.55,.27,.08],[.85,.42,.12]);for(let i=0;i<4;i++)poly([[-.75+i*.45,-.45],[-.66+i*.45,-.45],[-.68+i*.45,1],[-.73+i*.45,1]],[.2,.12,.07]);for(let i=0;i<20;i++)oval(-.95+((i*37)%20)/10,.02+((i*13)%11)/11,.15,.1,[[.95,.5,.1],[.85,.24,.06],[.98,.68,.2]][i%3],i);hill(wave(-.5,.04,4,1),-1,[.75,.35,.08]);oval(.3,-.72,.5,.13,[.3,.34,.42])}
 else if(kind==='冬'){g(-1,1,[.05,.06,.14],[.1,.11,.26]);for(let i=0;i<14;i++){const t=.3+i*.42,r=.6+.35*((i*7)%5)/4;poly([[.0,-.05],[r*Math.cos(t-.09),-.05+r*1.05*Math.sin(t-.09)],[r*Math.cos(t+.09),-.05+r*1.05*Math.sin(t+.09)]],[[.95,.5,.2],[.35,.35,.6],[.85,.72,.62]][i%3])}oval(.1,-.55,.12,.4,[.08,.06,.09])}
 else if(kind==='春'){g(-.1,1,[.75,.83,.82],[.45,.6,.72]);hill(wave(.12,.07,4,0),-1,[.17,.32,.13]);poly([[-.5,.0],[.3,.0],[1,-.55],[1,-1],[-1,-1],[-1,-.6]],[.2,.4,.42]);oval(.0,-.5,.24,.06,[.55,.12,.08]);oval(0,-.36,.06,.13,[.7,.2,.1])}
 else if(kind==='art'){g(-1,1,[.8,.55,.05],[.93,.7,.1]);for(let i=0;i<13;i++)oval(-.8+((i*31)%13)/8,-.9+((i*17)%13)/7,.3,.15,[[.8,.12,.06],[.95,.78,.15],[.86,.4,.05],[.35,.5,.1]][i%4],i*1.3);oval(.0,.42,.36,.42,[.93,.76,.2]);oval(-.13,.45,.05,.03,[.4,.22,.05]);oval(.13,.45,.05,.03,[.4,.22,.05])}
 else if(kind==='coal'){g(-1,1,[.18,.2,.28],[.35,.4,.55]);for(let i=0;i<9;i++){const h=.75-.5*((i*5)%7)/7;poly([[-1+i*.24,-.35],[-.8+i*.24,-.35],[-.82+i*.24,h],[-.97+i*.24,h-.12]],i%2?[.13,.15,.23]:[.25,.3,.44])}hill(wave(-.4,.06,7,1),-1,[.12,.11,.13]);poly([[-1,-.42],[1,-.3],[1,-.38],[-1,-.5]],[.62,.4,.38])}
 else if(kind==='value'){g(-1,1,[.6,.61,.63],[.8,.81,.83]);poly([[-.3,-.6],[-.22,.35],[.12,.42],[.32,-.7]],[.05,.05,.06]);oval(-.05,.55,.1,.14,[.09,.08,.08]);oval(-.05,.66,.3,.05,[.04,.04,.05]);poly([[-.17,.66],[.07,.66],[.04,.86],[-.14,.86]],[.04,.04,.05]);hill(wave(-.45,.09,8,2),-1,[.2,.2,.2])}
 else if(kind==='food'){g(-1,1,[.25,.12,.05],[.3,.14,.06]);const hue=[[.85,.8,.7],[.15,.35,.55],[.85,.3,.08],[.3,.5,.15],[.9,.7,.15],[.6,.08,.08]];for(let i=0;i<62;i++){const t=i*.42,r=.1+i*.0145,v=r+.085,p=(a,k)=>[k*Math.cos(a),k*1.15*Math.sin(a)];poly([p(t,r),p(t+.42,r+.006),p(t+.42,v+.006),p(t,v)],hue[(i*5)%6])}}
 else if(kind==='tower'){// リガの旧市街の尖塔と、星を掲げる像
  g(-1,1,[.7,.62,.62],[.28,.5,.84]);poly([[.28,-1],[.95,-1],[.95,-.5],[.86,-.42],[.86,-.05],[.38,-.05],[.38,-.42],[.28,-.5]],[.33,.13,.1]);poly([[.42,-.05],[.84,-.05],[.78,.25],[.7,.3],[.72,.42],[.65,.6],[.64,.86],[.62,.86],[.6,.6],[.53,.42],[.56,.3],[.48,.25]],[.05,.05,.07]);poly([[-.45,-1],[.28,-1],[.2,-.2],[-.02,-.02],[-.24,-.2]],[.2,.47,.4]);for(const e of [-1,1])poly([[-.02+e*.2,-.3],[-.02+e*.32,-.25],[-.02+e*.2,.28],[-.02+e*.1,.26]],[.25,.55,.46]);oval(-.02,.02,.09,.11,[.2,.44,.38])
  for(const [x,y]of [[-.12,.47],[.1,.47],[-.01,.24]])for(let i=0;i<5;i++){const t=i*1.2566+1.5708;poly([[x+.13*Math.cos(t),y+.09*Math.sin(t)],[x+.05*Math.cos(t+.63),y+.035*Math.sin(t+.63)],[x,y],[x+.05*Math.cos(t-.63),y+.035*Math.sin(t-.63)]],[.85,.5,.27])}
 }
 else if(kind==='grove'){for(let i=0;i<13;i++){const x=-.96+i*.155,h=.03+.02*((i*7)%4);poly([[x-h,-.55-.03*((i*5)%7)],[x+h,-.55-.03*((i*5)%7)],[x+h*.6,1],[x-h*.6,1]],i%3?[.02,.13,.04]:[.05,.24,.08])}hill(wave(-.62,.05,5,1),-1,[.03,.19,.05]);hill(wave(-.8,.04,3,2),-1,[.02,.1,.03])}
 else if(kind==='field'){hill(wave(.2,.1,2.4,.6),-1,[.09,.2,.13]);hill(wave(-.12,.09,3.1,2),-1,[.07,.17,.1]);hill(wave(-.5,.07,2.2,4),-1,[.05,.12,.07])}
 else{// ラトビアの六つの話題。氷・琥珀・木・赤い布・苔・夕空の色。
  const tone={ice:[[.35,.5,.7],[.75,.86,.95]],amber:[[.45,.2,.04],[.85,.5,.12]],wood:[[.6,.42,.36],[.76,.6,.52]],wine:[[.25,.03,.06],[.55,.06,.12]],moss:[[.08,.2,.04],[.25,.5,.12]],dusk:[[.08,.03,.1],[.55,.25,.7]]}[kind];g(-1,1,...tone)
  for(let i=0;i<9;i++){const x=-.9+((i*29)%9)*.22,c=tone[i%2].map(v=>Math.min(1,v*(i%2?1.18:.72)));if(kind==='wood')poly([[-1,-.95+i*.22],[1,-.9+i*.22],[1,-.87+i*.22],[-1,-.92+i*.22]],c);else if(kind==='moss')poly([[x-.05,-1],[x+.05,-1],[x+.12*Math.sin(i),-.2+.09*i]],c);else if(kind==='dusk')hill(wave(-.1-.1*i,.12,3+i*.3,i),-1.0,[.1+.04*(i%3),.03,.12]);else oval(x,-.7+((i*17)%9)*.18,.26,.13,c,i)}
 }
}
// 55型縦置きの端末。公式VRに写る画面。文は読めた文字だけを載せる。
function terminal(b,print,at,s,kind,{base=0,w=.343,y0=.7,y1=1.92}={}){
 const o=base,q=(l,r,y,t,d,color,k=PAINT)=>b.face([at(s+l,y,o+d),at(s+r,y,o+d),at(s+r,t,o+d),at(s+l,t,o+d)],color,k)
 q(-w-.01,w+.01,y0-.01,y1+.01,.003,black)
 const lit=[1.18,1.2,1.2],text=[.1,.14,.17],show=(name,x,y,color=lit)=>print.quad(name,(u,v)=>at(s+x+u,y-v,o+.0085),color,1),middle=(name,y,color)=>show(name,-print.size(name)[0]/2,y,color)
 const grade=(l,r,y,t,d,a,c)=>q(l,r,y,t,d,[a,a,c,c],LIT),pic=(l,r,y,t,name)=>picture((u,v,d=0)=>at(s+(l+r)/2+u*(r-l)/2,(y+t)/2+v*(t-y)/2,o+.0055+d),b.face,name)
 const play=(x,y)=>{for(let j=0;j<16;j++){const t=j*Math.PI/8,v=t+Math.PI/8,p=(a,r)=>at(s+x+r*Math.cos(a),y+r*Math.sin(a),o+.0082);b.face([p(t,.027),p(v,.027),p(v,.024),p(t,.024)],lit,LIT)}b.face([at(s+x-.008,y-.013,o+.0082),at(s+x+.014,y,o+.0082),at(s+x-.008,y+.013,o+.0082)],lit,LIT)}
 const language=()=>{q(w-.046,w,1.34,1.475,.0052,[.1,.27,.13],LIT);print.quad('english',(u,v)=>at(s+w-.04+v,1.473-.135+u,o+.0085),lit,1)}
 // 上下の山形と、その間の点
 const arrows=(y,gap,k,color=lit)=>{for(const e of [-1,1])for(const h of [-1,1]){const z=y+e*gap;b.face([at(s,z+e*k*.62,o+.0085),at(s,z+e*k*.1,o+.0085),at(s+h*k,z-e*k*.62,o+.0085),at(s+h*k,z-e*k*.1,o+.0085)],color,LIT)}}
 if(kind==='nature'||kind==='people'){
  grade(-w,w,y0,y1,.004,[.17,.22,.33],[.66,.75,.86]);grade(-w,w,1.637,y1,.0045,[.13,.4,.13],[.07,.25,.09]);for(let i=1;i<6;i++)q(-w+i*.115,-w+i*.115+.004,1.637,y1,.0047,[.1,.33,.11],LIT)
  if(kind==='nature'){
   middle('nature-head',1.862)
   for(const [i,n]of ['夏','秋','冬','春'].entries()){const l=i%2?.008:-.25,r=l+.242,[y,t]=i<2?[1.342,1.74]:[.862,1.266];pic(l,r,y,t,n);play((l+r)/2,(y+t)/2);show('cap-'+n,(l+r)/2-.12,y-.012)}
  }else{
   middle('people-head',1.862);pic(-.255,.255,.844,1.739,'tower');show('people-note',-.232,1.06);middle('cap-visit',.832)
   for(const e of [-1,1])for(const h of [-1,1])b.face([at(s+e*.3,1.265,o+.008),at(s+e*.292,1.265,o+.008),at(s+e*.279,1.265+h*.022,o+.008),at(s+e*.287,1.265+h*.022,o+.008)],text,LIT)
  }
  language()
 }else if(kind==='lithuania'||kind==='latvia'){
  grade(-w,w,y0,y1,.004,[.36,.46,.7],[.74,.84,.96]);grade(-w,w,1.818,y1,.0045,[.13,.38,.13],[.08,.26,.1]);show(kind+'-bar',-.255,1.898);show(kind+'-logo',.17,1.898);show(kind+'-head',-.255,1.782,text)
  const names=kind==='lithuania'?['art','coal','value','food']:['ice','amber','wood','wine','moss','dusk']
  for(const [i,n]of names.entries()){const l=i%2?.008:-.252,r=l+.243,j=i>>1,[y,t]=kind==='lithuania'?[[1.291,1.67],[.832,1.213]][j]:[[1.456,1.676],[1.142,1.362],[.845,1.067]][j];pic(l,r,y,t,n);play((l+r)/2,(y+t)/2);print.quad('cap-'+(kind==='lithuania'?n:'blank'),(u,v)=>at(s+l+u,y-.012-v,o+.0085),text,1)}
  language()
 }else{
  // 触れる前の待受。右奥の柱は木を植える案内、ほかは共通の案内。
  const plant=kind==='plant',info=kind==='info'
  grade(-w,w,y0,y1,.004,plant?[.015,.1,.03]:[.05,.14,.08],plant?[.06,.33,.1]:[.12,.22,.18])
  picture((u,v,d=0)=>at(s+u*w,(y0+y1)/2+v*(y1-y0)/2,o+.0045+d),b.face,plant?'grove':'field')
  const f=t=>y1-(y1-y0)*t
  if(info){middle('info-head',f(.12));arrows(f(.5),.075,.034);middle('info-foot',f(.665))}
  else{middle(plant?'plant-wait':'tap-head',f(.307)+.056);arrows(f(.505),.115,.052);if(!plant)q(-.004,.004,f(.505)-.004,f(.505)+.004,.0085,lit,LIT);middle(plant?'plant-foot':'tap-foot',f(.715)+.055)}
 }
}
function corridors(b,print){
 const {face,box}=b,X=room.half,E=walls.E(X-relief),W=walls.W(-X+relief),flat={E:walls.E(X),W:walls.W(-X)}
 const mid=pilasters.map(([a,z])=>(a+z)/2)
 // 光る見出し。二行の柱と四行の柱で上端の高さが違う。
 const sign=(at,s,name)=>{const [w,h]=print.size(name),top=h<.5?3.097:3.503;print.quad(name,(u,y)=>at(s-w/2+u,top-y,.004),[1.62,1.6,1.52],1)}
 for(const [i,kind]of ['nature','people','plant'].entries()){terminal(b,print,E,-mid[i],kind);sign(E,-mid[i],['sign-nature','sign-people','sign-connect'][i])}
 for(const [i,kind]of ['lithuania','latvia','tap'].entries()){terminal(b,print,W,mid[i],kind);sign(W,mid[i],['sign-lithuania','sign-latvia','sign-connect'][i])}
 // 掲示板は壁から20mm浮く。題の下端は床から1.59m、本文はその72mm下から始まる。
 function board(side,l,r,y=.69,t=1.93){
  const at=flat[side],o=.02
  face([at(l,y,o),at(r,y,o),at(r,t,o),at(l,t,o)],[.86,.862,.85])
  for(const [a,z,c,d]of [[l,y,r,y],[l,t,r,t],[l,y,l,t],[r,y,r,t]])face([at(a,z,0),at(c,d,0),at(c,d,o),at(a,z,o)],[.63,.635,.63])
  return (name,s,h,color=ink)=>print.quad(name,(u,v)=>at(s+u,h-v,o+.002),color)
 }
 const [p,q2,r]=pilasters,head=1.62,arrow=[.66,.65,.63]
 const hello=board('E',-p[0]+.02,3.05);hello('hello-en',.2415,1.608);hello('hello-jp',.869,1.608);hello('baltic-sea',1.63,1.262);hello('baltics',2.065,1.815);hello('to-japan',2.6,1.815)
 {
  // 上へ張り出す挨拶の板と、北欧から見た両国の位置。海岸線と国境は経緯度から粗く起こす。
  const at=flat.E,o=.045,ground=.0212,[L,R,B,U]=[.16,1.98,1.678,2.23]
  face([at(L,B,o),at(R,B,o),at(R,U,o),at(L,U,o)],[.875,.877,.865]);face([at(L,B,.02),at(R,B,.02),at(R,B,o),at(L,B,o)],[.5,.51,.51])
  for(const s of [L,R])face([at(s,B,.02),at(s,U,.02),at(s,U,o),at(s,B,o)],[.6,.61,.6])
  print.quad('hello',(u,v)=>at(.329+u,2.128-v,o+.002),[.1,.17,.14])
  // 半径0.44mの円の中に欧州北部を置く。中心は両国より少し左上。
  const c0=[2.03,1.3],R0=.44,clip=([x,y])=>{const u=x-c0[0],v=y-c0[1],l=Math.hypot(u,v),k=l>R0?R0/l:1;return [c0[0]+u*k,Math.max(.7,Math.min(1.66,c0[1]+v*k))]}
  const spot=([lon,lat])=>[2.06+(lon-24.6)*.0148,1.19+(lat-56)*.0262]
  const shape=(pts,color,h)=>{const q=pts.map(p=>clip(spot(p))),flatten=q.map(([x,y])=>new T.Vector2(x,y));for(const t of T.ShapeUtils.triangulateShape(flatten,[]))face(t.map(i=>at(q[i][0],q[i][1],h)),color)}
  face(Array.from({length:40},(_,i)=>{const t=i*Math.PI/20;return at(c0[0]+R0*Math.cos(t),Math.min(1.677,c0[1]+R0*Math.sin(t)),.0207)}),[.815,.82,.812])
  const land=[.77,.776,.768]
  shape([[5,59],[5,62],[10,64],[14,68],[20,70],[28,71],[31,70],[29,69],[24,66],[22,65.5],[17,62],[18.5,60],[16.5,57],[14,55.5],[12.5,56],[11,59],[8,58]],land,ground)
  shape([[21,55.5],[21,56.8],[21.7,57.6],[24,57.1],[24.4,58.4],[23.5,59.2],[28,59.5],[30,60],[23,60],[21.5,61],[21.5,63],[25,65],[24,66],[29,69],[31,70],[41,67],[40,64],[46,68],[46,46],[38,47],[30,46],[28,44],[29,41],[26,41],[23,38],[19,42],[14,45],[12,44],[8,44],[3,43],[-1,44],[-2,48.5],[2,51],[5,53],[8.5,54],[8,57],[10,57.5],[10,55],[11,54],[14,54],[19,54.4]],land,ground)
  shape([[-5,50],[1,51],[0,53.5],[-2,56],[-4,58],[-6,56],[-3,54],[-5,52]],land,ground)
  shape([[21,56.1],[21.05,56.8],[21.7,57.55],[22.6,57.75],[23.3,57.05],[24.1,57.05],[24.4,57.4],[24.35,57.87],[25.3,58.07],[26.5,57.52],[27.4,57.53],[27.75,57.3],[28.2,56.3],[27.6,55.8],[26.6,55.68],[25.6,56.15],[24.9,56.42],[22.1,56.4]],[.05,.25,.15],.0222)
  shape([[21,56.03],[22.1,56.33],[24.9,56.35],[25.6,56.08],[26.6,55.62],[25.7,54.9],[25.5,54.3],[24.4,53.9],[23.5,53.95],[22.8,54.4],[22.6,55.05],[21.3,55.25]],[.04,.2,.12],.0222)
  for(const [n,u,v]of [['norway',-.265,.153],['sweden',-.16,.115],['finland',0,.217],['estonia',.018,.086],['denmark',-.268,0],['poland',-.085,-.1],['germany',-.238,-.123]])hello('map-'+n,2.06+u-.04,1.19+v+.017,grey)
  const rule=(l,r,y)=>face([at(l,y,.0225),at(r,y,.0225),at(r,y+.0022,.0225),at(l,y+.0022,.0225)],grey),post=(s,y,t)=>face([at(s,y,.0225),at(s+.0022,y,.0225),at(s+.0022,t,.0225),at(s,t,.0225)],grey)
  rule(1.842,2.0,1.236);rule(2.115,2.262,1.208);rule(2.09,2.262,1.163);rule(2.285,2.58,1.769);post(2.26,1.208,1.61);post(2.26,.79,1.163)
  const flag=(y,bands)=>bands.forEach(([a,z,c])=>face([at(2.29,y+a*.085,.0225),at(2.445,y+a*.085,.0225),at(2.445,y+z*.085,.0225),at(2.29,y+z*.085,.0225)],c))
  flag(1.528,[[0,.4,[.48,.1,.17]],[.4,.6,[.9,.9,.89]],[.6,1,[.48,.1,.17]]]);flag(1.077,[[0,.333,[.7,.14,.16]],[.333,.667,[.08,.34,.22]],[.667,1,[.9,.68,.16]]])
  hello('latvia',2.29,1.51);hello('lithuania',2.29,1.059)
 }
 const inspired=board('E',-q2[0]+.02,-p[1]-.02);inspired('arrow-right',-1.197,1.822,arrow);inspired('inspired-en',-2.34,head);inspired('inspired-jp',-1.70,head)
 inspired('meet-en',-2.4,1.123);inspired('meet-jp',-1.70,1.123);mascot(b,(x,y)=>flat.E(-1.825+x*1.13,1.116+y*1.13,.0225))
 const spirit=board('E',-r[0]+.02,-q2[1]-.02);spirit('arrow-right',-3.995,1.822,arrow);spirit('spirit-en',-5.17,head);spirit('spirit-jp',-4.5,head)
 const kizunaBoard=board('E',-9.27,-r[1]-.02);kizunaBoard('arrow-left',-8.69,1.822,arrow);kizunaBoard('arrow-right',-6.72,1.822,arrow);kizunaBoard('connect-right',-6.63-print.size('connect-right')[0],head+.012);kizunaBoard('kizuna-en',-8.69,head);kizunaBoard('kizuna-jp',-8.06,head)
 {
  // 指で一筆の線を引く絵
  const at=flat.E;let last;for(let i=0;i<=26;i++){const t=i/26,s=-9.065+.265*t,y=1.327+.012*Math.min(1,t*5)+.125*(1/(1+Math.exp(-13*(t-.66)))),p2=[s,y];if(last)face([at(last[0],last[1]-.003,.0222),at(s,y-.003,.0222),at(s,y+.003,.0222),at(last[0],last[1]+.003,.0222)],ink);last=p2}
  print.quad('hand',(u,v)=>at(-9.15+u,1.338-v,.0222),ink)
 }
 const share=board('W',r[1]+.02,9.285);share('arrow-left',6.7,1.85,arrow);share('connect-left',6.7,head+.014);share('one-en',7.441,head);share('one-jp',7.441,1.301);share('share-head',8.359,head+.004);share('share-tags',8.529,1.459);share('share-hand',8.36,1.445)
 const latvia=board('W',q2[1]+.02,r[0]-.02);latvia('arrow-left',3.93,1.85,arrow);latvia('innovation-en',3.93,head);latvia('innovation-jp',4.73,head)
 const define=board('W',p[1]+.02,q2[0]+.02);define('arrow-left',1.19,1.86,arrow);define('define-en',1.19,head+.02);define('define-jp',2.01,head+.02)
 // 柱の「天然の薬局」。前後の角の四つの側面に同じ掲示がある。
 for(const [at,s]of [[walls.W(cube.half),0],[walls.W(cube.half),cube.depth-tile],[walls.E(-cube.half),-tile],[walls.E(-cube.half),-cube.depth]]){print.quad('pharmacy-en',(u,v)=>at(s+.085+u,1.727-v,.006),ink);print.quad('pharmacy-jp',(u,v)=>at(s+.085+u,1.277-v,.006),ink)}
 vending(b,print);fittings(b,print,flat)
}
// 壁の設備。非常口の灯、火災報知の箱、消火器、係員の扉、出口の見送りの文、右の通路の黒い角柱。
function fittings(b,print,flat){
 const {face,box}=b,F=room.front,front=walls.S(F),q=(at,l,r,y,t,o,color,kind=PAINT)=>face([at(l,y,o),at(r,y,o),at(r,t,o),at(l,t,o)],color,kind)
 const [pl,pr,pf,pk]=post;box(pl,pr,0,room.shell,pf,pk,[.055,.057,.06],PAINT,'bt');box(pl-.02,pr+.02,0,.012,pf-.02,pk+.02,[.09,.092,.095],PAINT,'b')
 // 扉の上の誘導灯。白い箱の片側だけが緑に光る。
 for(const [s,e]of [[1.5,-1],[-1.6,1]]){
  const l=s-.2,r=s+.2;for(const [a,c]of [[l,l],[r,r]])face([front(a,3.05,0),front(c,3.05,.055),front(c,3.32,.055),front(a,3.32,0)],[.7,.705,.7])
  face([front(l,3.05,0),front(r,3.05,0),front(r,3.05,.055),front(l,3.05,.055)],[.6,.605,.6]);q(front,l,r,3.05,3.32,.055,[.86,.862,.85])
  const x=e<0?-.02:-.09,k=s+x;q(front,k-.105,k+.105,3.075,3.295,.056,[.12,.95,.52],LIT);print.quad('exit-man',(u,v)=>front(k-.105+u*.955,3.29-v*.955,.0575),[1.25,1.3,1.25],1);q(front,(e<0?s-.17:s+.09),(e<0?s-.1:s+.16),3.13,3.22,.0562,[.55,.555,.55])
 }
 // 絆の壁の手前、左右の壁の高い位置にある矢印の灯
 for(const [side,s,flip]of [['W',9.13,1],['E',-9.13,-1]]){const at=flat[side];for(const e of [-.12,.12])face([at(s+e,4.33,0),at(s+e,4.33,.1),at(s+e,4.57,.1),at(s+e,4.57,0)],[.75,.755,.75]);face([at(s-.12,4.33,0),at(s+.12,4.33,0),at(s+.12,4.33,.1),at(s-.12,4.33,.1)],[.8,.805,.8]);q(at,s-.12,s+.12,4.33,4.57,.1,[1.12,1.18,1.15],LIT);print.quad('exit-arrow',(u,v)=>at(s+flip*(u-.1)*.95,4.5-v*.95,.1015),[.05,.62,.34],1)}
 {// 左の通路の火災報知設備
  const at=flat.W,[l,r]=[-1.68,-1.41],o=.06;for(const s of [l,r])face([at(s,1.01,0),at(s,1.01,o),at(s,1.48,o),at(s,1.48,0)],[.5,.485,.47]);for(const y of [1.01,1.48])face([at(l,y,0),at(r,y,0),at(r,y,o),at(l,y,o)],[.55,.535,.52]);q(at,l,r,1.01,1.48,o,[.62,.6,.58])
  const c=[-1.565,1.185],disc=(R,color,k,kind)=>face(Array.from({length:18},(_,i)=>at(c[0]+R*Math.cos(i*Math.PI/9),c[1]+R*Math.sin(i*Math.PI/9),o+k)),color,kind);disc(.078,[.5,.05,.07],.004);disc(.068,[1.25,.12,.16],.012,LIT);disc(.035,[.55,.04,.07],.014,LIT);disc(.014,[.95,.2,.2],.0145,LIT)
  for(let i=0;i<9;i++)q(at,-1.62,-1.5,1.3+i*.012,1.305+i*.012,o+.001,[.4,.39,.37])
 }
 // 右の通路側の係員の扉。左の販売機と対になる位置。
 for(const [l,r,y,t]of [[-5.262,-5.257,0,1.92],[-4.403,-4.398,0,1.92],[-5.26,-4.4,1.917,1.922]])q(front,l,r,y,t,.002,joint)
 q(front,-4.437,-4.423,.953,.967,.003,dark)
 {// 消火器と標識
  const x=5.74,d=F+.13,M=12,turn=(r0,r1,y0,y1,color)=>{for(let i=0;i<M;i++){const p=(j,r,y)=>[x+r*Math.cos(j*2*Math.PI/M),y,d+r*Math.sin(j*2*Math.PI/M)];face([p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1)],color)}}
  turn(.055,.055,.02,.35,[.62,.045,.05]);turn(.055,.02,.35,.4,[.55,.04,.045]);turn(.02,.02,.4,.44,[.1,.1,.1]);box(x-.012,x+.05,.43,.45,d-.01,d+.01,[.12,.12,.12]);box(x-.01,x+.055,.455,.47,d-.008,d+.008,[.75,.62,.2]);turn(.07,.07,0,.02,[.35,.05,.05])
  q(front,-5.845,-5.62,.525,.735,.006,[.88,.88,.87]);q(front,-5.845,-5.62,.635,.735,.007,[.55,.06,.12]);print.quad('extinguisher',(u,v)=>front(-5.835+u*.93,.732-v*.93,.0085),[1.1,1.1,1.1]);for(let i=0;i<3;i++)q(front,-5.835+i*.072,-5.777+i*.072,.545,.62,.0072,[.72,.3,.34])
 }
 // 開いた戸の内側の貼り紙。拡大しても字は読めず、NOの二字と図の位置、色の濃淡だけを残す。
 {const leaf=(x,l,r,y0,y1,color,o=.002)=>face([[x-o,y0,l],[x-o,y0,r],[x-o,y1,r],[x-o,y1,l]],color),X=doors[1][1]-.1285,Z=doors[0][1]-.1285
  leaf(X,-4.4,-3.98,1.39,1.69,[.66,.76,.9]);for(const [l,r,y0,y1]of [[-4.08,-4.02,1.62,1.65],[-4.16,-4.12,1.63,1.655],[-4.26,-4.2,1.63,1.655],[-4.09,-4.02,1.49,1.585],[-4.18,-4.11,1.51,1.59],[-4.27,-4.21,1.55,1.59],[-4.36,-4.29,1.56,1.6],[-4.27,-4.21,1.42,1.47],[-4.36,-4.29,1.42,1.47],[-4.09,-4.02,1.42,1.44]])leaf(X,l,r,y0,y1,[.52,.61,.75],.003)
  leaf(X,-4.33,-4.045,1.15,1.315,[.9,.87,.92]);for(const d of [-4.1,-4.18,-4.255])leaf(X,d-.025,d+.025,1.245,1.29,[.62,.42,.55],.003);leaf(X,-4.28,-4.185,1.175,1.215,[.72,.62,.72],.003);print.quad('door-no',(u,v)=>[X-.004,1.222-v,-4.075-u],[.5,.16,.33])
  leaf(Z,-4.435,-4.13,1.405,1.62,[.89,.9,.94]);for(const [d,y,c]of [[-4.19,1.572,[.42,.36,.42]],[-4.285,1.555,[.62,.2,.3]],[-4.385,1.555,[.42,.36,.42]],[-4.262,1.505,[.42,.36,.42]]])leaf(Z,d-.017,d+.017,y-.012,y+.012,c,.003);leaf(Z,-4.33,-4.31,1.46,1.47,[.6,.6,.68],.003)
 }
 // 出口を出る人への一言と、壁の足元のバラビちゃん
 print.quad('see-you',(u,v)=>front(2.91+u,1.612-v,.003),ink);q(front,2.91,2.9125,.27,1.12,.002,grey);mascot(b,(x,y)=>front(2.99+x*1.6,.167+y*1.6,.003))
}
function mascot(b,at){
 const oval=(x,y,rx,ry,c,o=0)=>{const N=18;for(let i=0;i<N;i++){const p=t=>[x+rx*Math.cos(t),y+ry*Math.sin(t)],[u,v]=[p(i*2*Math.PI/N),p((i+1)*2*Math.PI/N)];const f=(q)=>{const r=at(...q);return r};b.face([f([x,y]),f(u),f(v)],c)}}
 oval(0,-.02,.034,.05,[.9,.8,.66]);oval(-.038,-.005,.018,.013,[.9,.8,.66]);oval(.036,-.03,.012,.024,[.9,.8,.66]);oval(-.014,-.075,.014,.01,[.55,.6,.2]);oval(.016,-.075,.014,.01,[.55,.6,.2])
 const cap=(rx,h,y,c)=>b.face(Array.from({length:13},(_,i)=>at(rx*Math.cos(i*Math.PI/12),y+h*Math.sin(i*Math.PI/12))),c)
 cap(.05,.04,.03,[.55,.11,.1]);for(const e of [-1,1])oval(e*.012,.018,.0045,.0055,black);oval(.004,-.028,.013,.014,[.42,.62,.18])
}
function vending(b,print){
 // 出口の左、正面側の壁へ埋め込まれた販売機。位置は公式VRの141・179秒、棚割りは7月の来場写真。
 const wall=walls.S(room.front),flat=(l,r,y,t,o,color,k=PAINT)=>b.face([wall(l,y,o),wall(r,y,o),wall(r,t,o),wall(l,t,o)],color,k)
 for(const [l,r,y,t]of [[4.348,4.353,.03,1.93],[5.198,5.203,.03,1.93],[4.35,5.2,1.927,1.932]])flat(l,r,y,t,.002,joint)
 flat(4.38,4.394,.965,.98,.003,dark);flat(4.04,4.33,.935,1.145,.003,[.78,.785,.78]);print.quad('vending-note',(u,v)=>wall(4.05+u*.94,1.135-v,.005),[.3,.32,.31])
 // 棚割りの原図の座標から、実寸 0.46×0.79m のガラスへ縮める。
 const kx=.708,ky=.745,at=(x,y,o)=>wall(4.68+x*kx,.94+(y-.87)*ky,o*.8),q=(l,r,y,t,o,color,k=PAINT)=>b.face([at(l,y,o),at(r,y,o),at(r,t,o),at(l,t,o)],color,k)
 q(-.345,.345,.85,1.95,.008,[.7,.705,.7]);q(-.325,.325,.87,1.93,.012,[.62,.625,.62]);q(-.3,.3,.9,1.905,.014,[.96,.98,1.04],LIT)
 for(const e of [-1,1])for(let i=0;i<16;i++)q(e*.283-.008,e*.283+.008,.93+i*.06,.955+i*.06,.03,[1.7,1.8,2],LIT);for(let i=0;i<6;i++)q(-.22+i*.085,-.205+i*.085,1.888,1.898,.03,[1.7,1.8,2],LIT)
 const can=(x,y,w,h,color,label,round=true)=>{
  const N=round?10:4;for(let i=0;i<N;i++){const a=i*2*Math.PI/N+(round?0:Math.PI/4),v=a+2*Math.PI/N,k=round?1:1.35,p=(t,z)=>at(x+w*k*Math.cos(t),z,.075+w*k*Math.sin(t));b.face([p(a,y),p(v,y),p(v,y+h),p(a,y+h)],color,PAINT)}
  b.face(Array.from({length:N},(_,i)=>at(x+w*(round?1:1.35)*Math.cos(i*2*Math.PI/N+(round?0:Math.PI/4)),y+h,.075+w*(round?1:1.35)*Math.sin(i*2*Math.PI/N+(round?0:Math.PI/4)))),color.map(v=>v*.8));if(label)q(x-w*.6,x+w*.6,y+h*.3,y+h*.72,.077+w,label)
 }
 const rows=[1.655,1.425,1.2,.975]
 for(const [i,y]of rows.entries()){
  q(-.262,.262,y-.012,y+.002,.105,[.72,.77,.84]);b.face([at(-.262,y,.02),at(.262,y,.02),at(.262,y,.105),at(-.262,y,.105)],[.8,.84,.9])
  for(const e of [-1,1]){
   const x=e<0?-.255:.14,flag=[[1,1],[1,1],[0,0],[0,0]][i][0]
   q(x,x+.115,y+.055,y+.17,.06,[.16,.29,.17]);q(x,x+.115,y+.012,y+.055,.06,[.88,.88,.86]);print.quad('item-'+(i*2+(e<0?0:1)),(u,v)=>at(x+.0105+u,y+.168-v,.062),[.93,.93,.9]);print.quad('price-'+(i*2+(e<0?0:1)),(u,v)=>at(x+.04+u,y+.0515-v,.0625),ink)
   const strip=flag?[[.76,.62,.15],[.12,.35,.2],[.65,.12,.13]]:[[.5,.12,.18],[.9,.9,.88],[.5,.12,.18]];strip.forEach((c,k)=>q(x+.083,x+.104,y+.034-k*.0045,y+.0385-k*.0045,.0615,c))
  }
 }
 can(-.095,1.655,.027,.155,[.87,.88,.84],[.9,.78,.12]);can(-.035,1.655,.027,.155,[.87,.88,.84],[.9,.78,.12]);can(.055,1.655,.036,.115,[.9,.88,.8],[.12,.16,.38]);can(.055,1.77,.014,.075,[.88,.86,.79],[.6,.1,.12])
 can(-.065,1.425,.056,.15,[.86,.68,.1],[.92,.86,.5],false);can(.06,1.425,.032,.075,[.83,.58,.12],[.88,.87,.72]);can(-.065,1.2,.05,.06,[.67,.8,.76],null,false);q(-.12,-.01,1.262,1.37,.045,[.17,.42,.67]);can(.06,1.2,.043,.075,[.5,.1,.14],[.86,.85,.8],false)
 can(-.06,.975,.032,.155,[.2,.17,.13],[.85,.45,.12]);can(.06,.975,.04,.15,[.06,.07,.08],[.42,.6,.52],false)
 // 下段の決済端末、番号の釦、取出口
 flat(4.455,4.575,.755,.915,.014,black);flat(4.475,4.555,.84,.895,.016,[.22,.42,.7],LIT);flat(4.485,4.545,.775,.825,.016,[.6,.61,.62])
 flat(4.74,4.885,.7,.9,.012,[.55,.555,.55]);for(let i=0;i<12;i++)flat(4.755+(i%3)*.041,4.787+(i%3)*.041,.852-Math.floor(i/3)*.043,.884-Math.floor(i/3)*.043,.014,black)
 flat(4.515,5.045,.365,.575,.012,[.62,.625,.62]);flat(4.53,5.03,.38,.56,.014,[.06,.062,.065]);flat(4.65,4.9,.45,.49,.015,[.3,.305,.31])
}
function reception(b,print){
 const {face,box}=b,{half:H,front:F,back:K,high:Y}=counter,at=walls.N(F)
 tiled(b,at,-H,H,0,Y)
 // 右端の三目は館名の一枚板。上段の縦目地を白い面で覆う。
 face([at(H-3*tile,.452,.004),at(H,.452,.004),at(H,Y-.006,.004),at(H-3*tile,Y-.006,.004)],white)
 print.quad('logo-wide',(s,y)=>at(H-1.28+s,.818-y,.007),[1.7,1.58,1.2],1)
 tiled(b,walls.E(-H),-K,-F,0,Y,0,PLAIN);tiled(b,walls.W(H),F,K,0,Y,0,PLAIN)
 // 係員側。左の通路寄りは0.45m幅の扉が十枚、上端から10cm下に丸い錠。残る三目は棚板のある開いた棚。
 const open=H-3*tile,rear=walls.S(K);face([rear(H,0),rear(-open,0),rear(-open,Y),rear(H,Y)],[.845,.84,.82])
 for(let i=1;i<=10;i++){const x=-H+i*tile;if(i<10)box(x-.006,x+.006,.02,Y-.012,K,K+.001,[.6,.595,.58],PAINT,'b');const c=[x-.04,.806];face(Array.from({length:10},(_,j)=>[c[0]+.009*Math.cos(j*Math.PI/5),c[1]+.009*Math.sin(j*Math.PI/5),K+.002]),[.3,.29,.27])}
 box(-H,open,0,.02,K,K+.0015,[.7,.695,.68],PAINT,'b')
 {const D=F+.03,shade=[.74,.735,.715],in2=[.8,.795,.775];face([[open,0,D],[H,0,D],[H,Y,D],[open,Y,D]],shade);face([[open,.03,D],[H,.03,D],[H,.03,K],[open,.03,K]],in2);face([[open,0,D],[open,0,K],[open,Y,K],[open,Y,D]],in2);face([[H-.002,0,D],[H-.002,0,K],[H-.002,Y,K],[H-.002,Y,D]],in2)
  box(open,H,.44,.458,D,K,[.85,.845,.825]);box(open,H,0,.03,K-.002,K,[.85,.845,.825]);box(open,H,Y-.018,Y,D,K,[.85,.845,.825]);for(const x of [open,open+tile,open+2*tile,H])box(x-(x>open?.009:0),x+(x<H?.009:0),0,x===open||x===H?Y:.44,D,K,[.85,.845,.825])}
 box(-H-.012,H+.012,Y,Y+.022,F-.012,K+.012,[.875,.873,.86])
 for(let i=1;i<13;i++)box(-H+i*tile-.0015,-H+i*tile+.0015,Y+.022,Y+.0225,F-.012,K+.012,joint)
 // バラビちゃんの立体。7月と5月の来場写真で共通する姿。
 const x=1.78,d=-1.25,y=Y+.022,ball=(cx,cy,cd,rx,ry,rd,color,lo=-half,hi=half)=>{
  const M=8,N=14,p=(i,j)=>{const a=lo+(hi-lo)*i/M,t=j*2*Math.PI/N;return [cx+rx*Math.cos(a)*Math.cos(t),cy+ry*Math.sin(a),cd+rd*Math.cos(a)*Math.sin(t)]}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++)face([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],color.map(v=>v*(.86+.16*(i+.5)/M)))
 }
 ball(x,y+.012,d,.105,.012,.085,[.18,.45,.12]);ball(x,y+.115,d,.066,.095,.06,[.9,.85,.62]);ball(x-.03,y+.03,d-.01,.032,.028,.036,[.66,.75,.18]);ball(x+.03,y+.03,d-.01,.032,.028,.036,[.66,.75,.18])
 ball(x,y+.225,d,.098,.07,.092,[.44,.13,.1],-.25,half);ball(x,y+.213,d,.092,.022,.086,[.38,.12,.27]);ball(x+.008,y+.105,d-.055,.029,.034,.014,[.34,.6,.12]);ball(x-.074,y+.135,d-.01,.025,.032,.024,[.88,.77,.32]);ball(x+.072,y+.105,d-.01,.02,.036,.02,[.86,.82,.52])
 for(const e of [-1,1]){ball(x+e*.02,y+.178,d-.055,.0075,.009,.005,black);box(x+e*.02-.013,x+e*.02+.013,y+.194,y+.2,d-.066,d-.058,[.2,.12,.3])}
 // 出口側の公式スタンプ。会場共通の人物意匠、催事の記号、二次元コードは再現しない。
 const top=Y+.0225,mat=(l,r,f,k,t,color)=>box(l,r,top,top+t,f,k,color,PAINT,'b')
 mat(-2.36,-2.055,-1.225,-1.108,.006,black);mat(-2.44,-2.07,-1.465,-1.235,.004,[.03,.32,.55])
 const card=(ox2,od,ux,ud,lean=0)=>(u,v,o=0)=>[ox2+u*ux-o*ud,top+v,od+u*ud+o*ux+v*lean]
 const plate=(p,l,r,y0,y1,o,color)=>face([p(l,y0,o),p(r,y0,o),p(r,y1,o),p(l,y1,o)],color)
 // 台紙。来場者側へ向き、上に手帳の案内の小さな札が重なる。
 const p1=card(-2.32,-1.165,1,0,.06);plate(p1,0,.215,.005,.305,0,[.9,.905,.9]);plate(p1,0,.022,.005,.305,-.001,[.1,.24,.58]);plate(p1,.17,.215,.27,.305,-.001,[.72,.07,.13]);plate(p1,.018,.197,.196,.216,-.0015,[.82,.3,.12])
 print.quad('stamp',(u,v)=>p1(.0075+u,.254-v,-.0025),ink)
 for(let i=0;i<24;i++){const q=(t,r)=>p1(.107+r*Math.cos(t),.092+r*Math.sin(t),-.0015),a=i*Math.PI/12,z=a+Math.PI/12;face([q(a,.056),q(z,.056),q(z,.0535),q(a,.0535)],[.72,.1,.13])}
 plate(p1,.005,.12,.312,.405,-.002,[.9,.9,.89]);plate(p1,.012,.112,.386,.396,-.003,[.2,.27,.5]);plate(p1,.012,.112,.372,.382,-.003,[.66,.16,.2])
 for(const x of [-2.27,-2.125]){box(x-.021,x+.021,top+.006,top+.034,-1.216,-1.174,[.76,.06,.08]);box(x-.01,x+.01,top+.034,top+.075,-1.205,-1.185,[.76,.06,.08],PAINT,'b');ball(x,top+.086,-1.195,.018,.015,.018,[.84,.84,.83])}
 // 左の通路へ向いた、携帯用の案内の立て札。透明な板に、黄と灰の八角の札が重ねてある。
 const base2=card(-2.637,-1.196,-.957,-.29),p2=(u,v,o=0)=>base2(u,v,-o);for(const o of [0,-.004])plate(p2,0,.23,0,.302,o,[.93,.93,.92]);plate(p2,0,.23,.079,.302,.002,[.36,.33,.45]);plate(p2,.006,.224,.082,.297,.003,[.86,.83,.8]);plate(p2,0,.23,.005,.08,.002,[.17,.24,.5])
 plate(p2,.022,.208,.092,.288,.0035,[.5,.485,.47])
 print.quad('stamp-phone',(u,v)=>p2(.075+u*.79,.078-v*.79,.004),[.95,.95,.93])
 for(const [u,v,color,inkc]of [[.137,.453,[.78,.84,.05],[.3,.32,.06]],[.125,.357,[.4,.38,.4],[.6,.58,.6]]]){const oct=(r,o,c)=>face(Array.from({length:8},(_,i)=>p2(u+r*Math.cos((i+.5)*Math.PI/4),v+r*Math.sin((i+.5)*Math.PI/4),o)),c);oct(.058,.001,[.22,.24,.08]);oct(.054,.002,color);for(let i=0;i<4;i++)plate(p2,u-.026+(i%2)*.005,u+.026-(i%2)*.005,v-.034+i*.0145,v-.0275+i*.0145,.003,inkc.map((k,j)=>k*.5+color[j]*.5))}
}
function furniture(b){
 const tone=[.832,.842,.85],block=(l,r,y0,y,f,k,skip='')=>{
  if(!skip.includes('k'))tiled(b,walls.S(k),-r,-l,y0,y,0,PLAIN,tone)
  if(!skip.includes('f'))tiled(b,walls.N(f),l,r,y0,y,0,PLAIN,tone)
  if(!skip.includes('r'))tiled(b,walls.W(r),f,k,y0,y,0,PLAIN,tone)
  if(!skip.includes('l'))tiled(b,walls.E(l),-k,-f,y0,y,0,PLAIN,tone)
  tiled(b,(s,v)=>[s,y,v],l,r,f,k,0,PLAIN,tone)
 }
 for(const [l,r,f,k,y]of steps)block(l,r,0,y,f,k,f<cube.depth+.01?'fk':'k'),tiled(b,walls.S(k),-r,-l,y>1?.9:0,y,0,TILED,tone)
 // 上の段の両端の角に貼られた注意書き。公式VRの画素では読めず、二行の濃淡だけを残す。
 for(const e of [-1,1])for(let i=0;i<2;i++)for(let j=0;j<5;j++)b.box(e*2.43-e*.036*j-.012,e*2.43-e*.036*j+.012,.9,.9006,7.585-i*.045-.008-(j%2)*.004,7.585-i*.045+.008,[.42,.42,.4],PAINT,'b')
}
function entrance(print){
 // 二つの扉の間の縦書き。来場写真と動画0:10で同じ順に読める。
 const at=(s,y)=>[s,y,-5.37]
 const [w]=print.size('pillar');print.quad('pillar',(u,v)=>at(-.02-w/2+u,2.72-v),[.93,.93,.92],0)
}
function kizuna(light){
 const P=[],N=[],C=[],U=[],I=[],per=8,count=glass.panes*per,{radius:R,spread,low,high}=glass
 for(let i=0;i<=count;i++){
  const t=-spread+2*spread*i/count,[x,z]=world(R*Math.sin(t),room.arc+R*Math.cos(t)),n=[-Math.sin(t),-Math.cos(t)]
  for(const y of [low,high]){P.push(x,y+level,z);N.push(n[0]*axisX[0]+n[1]*axisD[0],0,n[0]*axisX[1]+n[1]*axisD[1]);C.push(1,1,1);U.push(i/per,y)}
  if(i<count){const j=i*2;I.push(j,j+2,j+3,j,j+3,j+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere()
 // 冷えたガラスの細かな結露、上から落ちる水の筋、指でなぞって暗く抜けた線。線は数分かけて薄れて戻る。
 return new T.Mesh(g,shader(light,`
  float pane=floor(U.x),u=fract(U.x),y=U.y;
  vec2 m=vec2(U.x*1.446,y);
  float near=1.-smoothstep(2.,9.,distance(P,cameraPosition));
  float lit=.08+.74*smoothstep(.9,3.5,y)+.2*exp(-pow((U.x-3.5)*.62,2.));
  tint=mix(vec3(.045,.26,.135),vec3(.15,.49,.29),lit);
  float cloud=speck(floor(m*vec2(7.,4.)))*.4+speck(floor(m*vec2(19.,11.)))*.3+speck(floor(m*61.))*.3;
  tint*=.93+.11*cloud;
  tint*=1.+.2*(speck(vec2(floor(m.x*38.),7.))-.5)*smoothstep(1.5,3.1,y);
  float lane=floor(m.x*31.),wander=.23*sin(y*5.+lane)+.14*sin(y*13.+lane*2.1);
  float drip=step(.6,speck(vec2(lane,3.)))*smoothstep(.17,.0,abs(fract(m.x*31.)-.5+wander*.5));
  float end=speck(vec2(lane,17.))*2.9;
  drip*=smoothstep(end,end+.1,y)*smoothstep(3.4,2.8,y);
  tint*=1.-.27*drip;
  float bead=smoothstep(.72,.99,speck(floor(m*142.)))*near;
  tint+=vec3(.035,.1,.07)*bead;
  // 弧・笑顔・針葉樹・漢字の木。竣工写真に写る来館者の線の配置。
  float draw=1.;
  #define ARC(c,r,w) draw=min(draw,abs(length(m-c)-r)/w);
  vec2 a=m-vec2(8.3,1.62);if(a.y<.35)draw=min(draw,abs(length(a*vec2(1.,1.12))-.66)/.07);
  a=m-vec2(6.02,1.5);if(a.x>-.3)draw=min(draw,abs(length(a*vec2(1.12,1.))-.4)/.05);
  ARC(vec2(3.62,1.5),.2,.022)
  if(m.y<1.49)ARC(vec2(3.62,1.51),.1,.016)
  draw=min(draw,length((m-vec2(3.55,1.57))*vec2(1.6,1.))/.026);draw=min(draw,length((m-vec2(3.69,1.57))*vec2(1.6,1.))/.026);
  for(int i=0;i<3;i++){float k=float(i),h=1.98-.37*k;vec2 t=m-vec2(2.05,h);t.x=abs(t.x);float w=.2+.13*k;if(t.x<w)draw=min(draw,abs(t.y+t.x*t.x*(1.35/w))/.04);}
  if(abs(m.x-2.05)<.05&&m.y>.72&&m.y<2.)draw=min(draw,abs(m.x-2.05)/.032);
  vec2 k=m-vec2(4.72,1.62);
  if(abs(k.x)<.19)draw=min(draw,abs(k.y-.1)/.021);
  if(k.y>-.28&&k.y<.24)draw=min(draw,abs(k.x)/.021);
  if(k.y<.1&&k.y>-.2)draw=min(draw,abs(abs(k.x)+(k.y-.08)*.75)/.024);
  float finger=(1.-smoothstep(.45,1.3,draw))*(.62+.22*sin(floor(m.x*.8)*2.4+time*.021)+.16*cloud);
  tint*=1.-.36*finger;
  float seamEdge=min(u,1.-u)*1.446;
  tint*=.3+.7*smoothstep(.002,.011,seamEdge);
  tint*=.85+.15*smoothstep(.03,.12,y);
  // 天井の灯具と床の白が、視点に応じて淡く映る。
  vec3 ref=reflect(-eye,n);
  float ceiling=(4.4-P.y)/max(.02,ref.y);
  vec2 at=place(P+ref*ceiling);
  float ring=length(at-vec2(0.,9.56)),az=atan(at.x,at.y-9.56)+.1545;
  float lampRow=exp(-34.*pow(ring-3.955,2.))*pow(.5+.5*cos(az*20.339),22.)*step(abs(az-.1545),1.16)*step(.02,ref.y)*step(ceiling,14.);
  tint+=vec3(.5,.62,.56)*lampRow*.55;
  tint+=vec3(.05,.07,.06)*pow(1.-abs(dot(n,eye)),4.);
 `))
}
// 文字の濃淡画像。面ごとの色と発光は頂点色、別の画像は持たない。
function printer(){
 const P=[],N=[],C=[],U=[],I=[],[ox,oz]=world(0,0)
 return {
  size:name=>{const [,,,,w,h]=atlas.items[name]||[];if(!w)throw Error('S06の文字がありません '+name);return [w,h]},
  // place(右,下) が文字面の左上からの位置を返す。
  quad(name,place,color,emissive=0){
   const item=atlas.items[name];if(!item)throw Error('S06の文字がありません '+name)
   const [x,y,w,h,mw,mh]=item,base=P.length/3,corners=[place(0,0),place(mw,0),place(mw,mh),place(0,mh)]
   const [a,b,,d]=corners,e=b.map((v,i)=>v-a[i]),f=a.map((v,i)=>v-d[i])
   let nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nd=e[0]*f[1]-e[1]*f[0];const l=Math.hypot(nx,ny,nd)||1
   corners.forEach(([u,v,q],i)=>{
    P.push(ox+u*axisX[0]+q*axisD[0],v+level,oz+u*axisX[1]+q*axisD[1]);N.push((nx*axisX[0]+nd*axisD[0])/l,ny/l,(nx*axisX[1]+nd*axisD[1])/l)
    // 発光する文字は色に4を足して区別する。
    C.push(...color.map(c=>c+emissive*4));U.push((x+(i===1||i===2?w:0))/atlas.width,(y+(i>1?h:0))/atlas.height)
   })
   I.push(base,base+1,base+2,base,base+2,base+3)
  },
  mesh(light,texture){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere()
   const m=new T.Mesh(g,shader(light,`
    alpha=texture2D(ink,U).r;
    if(alpha<.012)discard;
    if(tint.r>3.)tint-=4.;
    else tint*=ambience(P,n,q)*1.1;
   `,{ink:{value:texture}}))
   m.material.fragmentShader='uniform sampler2D ink;\n'+m.material.fragmentShader
   m.material.transparent=true;m.material.depthWrite=false;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-1;m.material.polygonOffsetUnits=-2;m.material.forceSinglePass=true;m.renderOrder=3
   return m
  }
 }
}
// 既設の外殻から、S06の二つの開口に残る敷居と高い床だけを外す。他館の範囲は切り分けて同じ面を保つ。
export function openThreshold(meshes){
 const mesh=meshes.find(m=>m.userData.group===38&&m.userData.label==='3-38-0')
 if(!mesh)return 0
 const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,venue=g.attributes.venue,src=g.index.array
 const span=[doors[0][0]-.001,doors[1][1]+.001],keep=[],added=[];let changed=0
 for(let i=0;i<src.length;i+=3){
  const id=[src[i],src[i+1],src[i+2]],v=id.map(k=>{const [x,d]=local(p.getX(k),p.getZ(k));return [x,p.getY(k),d]})
  const lo=[0,1,2].map(k=>Math.min(...v.map(q=>q[k]))),hi=[0,1,2].map(k=>Math.max(...v.map(q=>q[k])))
  const low=hi[1]<.2&&hi[1]>.05&&hi[0]>span[0]+.004&&lo[0]<span[1]-.004&&hi[2]>street2-.02&&hi[2]<room.front
  if(!low||hi[1]-lo[1]<1e-6&&lo[2]<street2-.05){keep.push(...id);continue}
  changed++
  // 開口の左右に残る部分だけを、元の面の上で補間する。
  for(const [edge,side]of [[span[0],-1],[span[1],1]]){
   const poly=[]
   for(let j=0;j<3;j++){
    const a=v[j],b=v[(j+1)%3],ia=id[j],ib=id[(j+1)%3],sa=side*(a[0]-edge),sb=side*(b[0]-edge)
    if(sa>=0)poly.push(ia)
    if(sa*sb<0){const t=sa/(sa-sb);added.push([ia,ib,t]);poly.push(p.count+added.length-1)}
   }
   for(let j=2;j<poly.length;j++)keep.push(poly[0],poly[j-1],poly[j])
  }
 }
 if(!changed)return 0
 const total=p.count+added.length
 const extend=(attribute,round)=>{
  const s=attribute.itemSize,array=new attribute.array.constructor(total*s);array.set(attribute.array)
  added.forEach(([a,b,t],i)=>{for(let k=0;k<s;k++){const x=attribute.array[a*s+k],y=attribute.array[b*s+k];array[(p.count+i)*s+k]=round?(t<.5?x:y):x+(y-x)*t}})
  return new T.BufferAttribute(array,s,attribute.normalized)
 }
 const next={}
 for(const [name,attribute]of Object.entries(g.attributes))next[name]=extend(attribute,name==='venue'||!(attribute.array instanceof Float32Array))
 for(const [name,attribute]of Object.entries(next))g.setAttribute(name,attribute)
 g.setIndex(total>65535?new T.Uint32BufferAttribute(keep,1):new T.Uint16BufferAttribute(keep,1));g.computeBoundingSphere()
 return changed
}
const street2=-5.35
// 扉の内側に仮置きされた背面・床・灯具の個体だけを縮め、館を離れるときに元へ戻す。
function thresholdKit(scene){
 const kit=scene.children.find(o=>o.name==='庇と入口　S02');if(!kit)return null
 const saved=[],M=new T.Matrix4(),V=new T.Vector3();kit.updateMatrixWorld(true)
 for(const mesh of kit.children){
  if(!mesh.isInstancedMesh)continue
  const array=mesh.instanceMatrix.array
  for(let i=0;i<mesh.count;i++){
   V.setFromMatrixPosition(M.fromArray(array,i*16)).applyMatrix4(kit.matrixWorld)
   const [x,d]=local(V.x,V.z)
   if(x<doors[0][0]-.12||x>doors[1][1]+.12||d<room.front-.05||d>.2)continue
   saved.push([mesh,i,array.slice(i*16,i*16+16)]);array.fill(0,i*16,i*16+15)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 return ()=>{for(const [mesh,i,values]of saved){if(!mesh.instanceMatrix?.array)continue;mesh.instanceMatrix.array.set(values,i*16);mesh.instanceMatrix.needsUpdate=true}}
}
export function installHall({meshes,light,renderer,mobile}){
 openThreshold(meshes)
 const body=builder(),print=printer(),texture=openPrint(T,mobile,renderer)
 structure(body);pharmacy(body,print);chamber(body,print);corridors(body,print);reception(body,print);furniture(body);entrance(print);body.box(doors[0][1]-.002,doors[1][0]+.002,-.05,.2,street2-.0005,street2+.18,[.2,.215,.235],PAINT,'bt')
 const solid=new T.Mesh(body.geometry(),shader(light,`
  float kind=floor(U.x+.5);
  if(kind<.5)tint*=ambience(P,n,q);
  else if(kind>7.5){
   // 板の目地。画素より細くなる距離では濃さへ置き換え、ちらつきを抑える。
   tint*=ambience(P,n,q);
   vec2 wide=max(spread*.45,vec2(.0004)),off=abs(fract(U+.5)-.5)*.45;
   vec2 seam=clamp((.0022-off)/wide+.5,0.,1.)*min(vec2(1.),.0044/wide);
   vec2 rim=clamp((.0016-abs(off-.021))/wide+.5,0.,1.)*min(vec2(1.),.0032/wide);
   tint*=1.-.42*max(seam.x,seam.y);
   if(kind<60.)tint*=1.-.17*max(rim.x,rim.y);
  }
  else if(kind<1.5){
   // 発光面。標本の乳白板は中央がわずかに明るい。
   tint*=.985+.03*speck(floor(P.xy*380.+P.z*170.));
  }else if(kind<2.5){
   float grain=speck(floor(q*210.));
   tint*=.95+.018*grain;
   vec2 gap=abs(q-vec2(0.,3.375))-vec2(3.375);
   float away=length(max(gap,0.));
   float fres=pow(1.-abs(dot(n,eye)),3.);
   // 磨いた白い床。標本の光、緑の壁、天井灯を視線の反射先から拾う。
   vec3 ref=reflect(-eye,n);
   vec2 dir=normalize(ref.xz+vec2(.00001));
   if(away>.001&&q.y>-3.3)tint+=(q.y>6.75?.35:1.)*vec3(.2,.183,.15)*exp(-.95*away)*(.5+.9*fres);
   // 反射先が円弧の壁に当たる高さと向きを解き、緑のガラスか、その上の明るい壁を映す。
   vec2 o2=q-vec2(0.,${room.arc.toFixed(2)}),d2=vec2(dot(ref.xz,vec2(${axisX.map(v=>v.toFixed(7)).join(',')})),dot(ref.xz,vec2(${axisD.map(v=>v.toFixed(7)).join(',')})));
   float a2=max(dot(d2,d2),1e-5),b2=dot(o2,d2),reach=(-b2+sqrt(max(0.,b2*b2-a2*(dot(o2,o2)-${(glass.radius**2).toFixed(3)}))))/a2;
   vec2 at2=o2+d2*reach;
   float tall=P.y+ref.y*reach,faces=(1.-smoothstep(.55,1.1,abs(atan(at2.x,at2.y))))*step(0.,at2.y)*(q.y>6.76?1.:step(3.4,abs(q.x))*step(0.,at2.x*q.x)*smoothstep(1.,4.5,q.y));
   float wet=faces*(.04+.24*fres);
   tint=mix(tint,mix(vec3(.38,.5,.42),vec3(1.),smoothstep(2.2,4.2,tall)),wet*(1.-smoothstep(4.,5.2,tall)));
   // 壁の上の灯が床際に落とす明るい帯
   tint+=vec3(.125,.115,.115)*smoothstep(4.1,5.5,length(o2))*smoothstep(10.2,12.6,q.y);
   tint+=vec3(.05)*fres;
   if(q.y<-3.2)tint*=mix(.9,.55,max(night,after));
  }else tint*=1.;
 `))
 solid.name='S06 バルト館の館内と標本'
 const wall=kizuna(light);wall.name='S06 絆の壁'
 const words=print.mesh(light,texture);words.name='S06 館内の文字'
 const parts=[solid,wall,words];for(const m of parts){m.userData.group=38;m.frustumCulled=true}
 meshes.push(...parts)
 let restore,settled=false,open=true
 return {
  floor,
  // 敷居の内側と館内だけで詳細を描く。離れた視点では開口越しに見える分を残す。
  update(camera){
   if(!open)return
   if(!settled&&solid.parent){settled=true;restore=thresholdKit(solid.parent)}
   const [x,d]=local(camera.position.x,camera.position.z),away=Math.hypot(Math.max(0,Math.abs(x)-6),Math.max(0,-5.4-d,d-16))
   const show=away<70;solid.visible=show;wall.visible=away<14;words.visible=away<26
  },
  dispose(){open=false;restore?.();restore=null;texture.dispose()},
  get statistics(){return {triangles:body.triangles,parts:parts.length}}
 }
}
