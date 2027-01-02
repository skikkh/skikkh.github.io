// 静けさの森の北東、鉄筋の網がかかった休憩所4の丘。床の吹き付けの仕上げと縁、網のくぼみの木、曲がった長椅子、壁のタイル絵。
// 床の輪郭と木の位置は大阪市の2025年の空中写真（1画素約0.4m）。形と色は協会の360度実写 408、409、410、411、349（Mori-52・53・54・55・08）から。
// タイル絵は410-1と411-3を壁の正面へ直して線をなぞった。タイル1枚ごとの並びは近似。長椅子の位置は410・408の見え方からの計算で、誤差は0.5m前後。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'
import {accessMaterials} from './service-lanes.js'
import {plant,random} from './measured-canopy.js'
import {vault} from './hill-survey.js'
import {hillTiles} from './ext-d-hill-tiles.js'
import {LEVEL} from './ext-d-hill-level.js'
const M=[71.2760415,-112.202827,.00451563765,-.0505671531]
const to=(u,v)=>[M[0]+M[2]*u-M[3]*v,M[1]+M[3]*u+M[2]*v]
// 休憩所の床。北と東は植え込みと柵まで、南西は園路の敷石と曲線で接する。
export const hillYard=[[57.6,-141.2],[60.5,-140.5],[63.5,-140.1],[66.4,-140.6],[68,-141.6],[69.5,-143],[71,-143.8],[72.5,-144],[74,-143.5],[75.1,-142.3],[76.2,-141.3],[77.6,-141],[79.2,-141.3],[80.7,-141.8],[82.1,-141.7],[83.6,-141.1],[85,-140],[86.4,-138.9],[88.2,-138.2],[90.5,-138],[94.8,-138],[94.6,-131],[94.3,-125.4],[93.6,-118],[93.1,-111.5],[92.1,-108.3],[91.5,-105.9],[84.6,-105.4],[83.4,-106.4],[82.2,-107.9],[81.2,-109.7],[79.2,-110.9],[76,-110.9],[73.18,-109.6],[70.29,-110.15],[69.08,-111.06],[67.43,-112.13],[65.74,-113.13],[63.9,-114.25],[62.19,-115.54],[60.98,-117.02],[60.95,-119.02],[61.48,-120.76],[63.04,-121.61],[63.9,-122.82],[64.25,-124.43],[64.09,-125.81],[63.11,-127.35],[62.6,-130],[62,-132.4],[61.1,-134.5],[61,-136.6],[61.5,-138.3],[59.6,-139.4]]
// 床を地形の0.4mの升に合わせて切り、斜面でも浮かせない。
// lift は元の地面からの高さ。round は、元の地面の0.4mごとの折れ目をならす幅。
// 折れ目が残ると、画面の仕上げの陰影が谷の折れ目を拾い、暗い点の列に見える。
export function floorShape(ring,ground,step,lift=.012,round=0){
 const height=round?(x,z)=>(4*ground(x,z)+2*(ground(x-round,z)+ground(x+round,z)+ground(x,z-round)+ground(x,z+round))+ground(x-round,z-round)+ground(x+round,z-round)+ground(x-round,z+round)+ground(x+round,z+round))/16:ground
 const P=[],N=[],U=[],I=[],key=new Map()
 const put=(x,z)=>{
  const k=Math.round(x*2000)+'/'+Math.round(z*2000);let i=key.get(k)
  if(i===undefined){
   key.set(k,i=P.length/3);P.push(x,height(x,z)+lift,z);U.push(11+x*.001,z)
   const e=.3,a=ground(x-e,z)-ground(x+e,z),b=ground(x,z-e)-ground(x,z+e),l=Math.hypot(a,2*e,b);N.push(a/l,2*e/l,b/l)
  }
  return i
 }
 const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
 const cut=(poly,k,v,s)=>{
  const out=[]
  poly.forEach((p,i)=>{
   const q=poly[(i+1)%poly.length],a=(p[k]-v)*s,b=(q[k]-v)*s
   if(a>=0)out.push(p)
   if(a>0&&b<0||a<0&&b>0){const t=a/(a-b);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}
  })
  return out
 }
 const x0=-66+step*Math.floor((Math.min(...xs)+66)/step),z0=-166+step*Math.floor((Math.min(...zs)+166)/step)
 for(let x=x0;x<Math.max(...xs);x+=step){
  const strip=cut(cut(ring,0,x,1),0,x+step,-1)
  if(strip.length<3)continue
  for(let z=z0;z<Math.max(...zs);z+=step){
   const c=cut(cut(strip,1,z,1),1,z+step,-1)
   if(c.length<3)continue
   // 地形と同じ対角線で二つに分けてから三角にする。
   for(const s of [1,-1]){
    const half=[];c.forEach((p,i)=>{
     const q=c[(i+1)%c.length],a=s*(x+z+step-p[0]-p[1]),b=s*(x+z+step-q[0]-q[1])
     if(a>=-1e-9)half.push(p)
     if(a>1e-9&&b<-1e-9||a<-1e-9&&b>1e-9){const t=a/(a-b);half.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}
    })
    const list=half.filter((p,i)=>{const q=half[(i+1)%half.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-5})
    if(list.length<3)continue
    for(const [a,b,d]of T.ShapeUtils.triangulateShape(list.map(p=>new T.Vector2(...p)),[])){
     const p=list[a],q=list[b],r=list[d],f=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
     if(Math.abs(f)<1e-8)continue
     I.push(put(...p),...(f>0?[put(...q),put(...r)]:[put(...r),put(...q)]))
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(P.length).fill(1),3));g.setIndex(I);g.computeBoundingSphere()
 return g
}
function yard(scene,light,ground){
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    // こてでならした吹き付け。広いむら、向きのそろわない筋、近くだけに見える細かな穴とひび。
    float yardFar=length(cameraPosition-P);
    vec2 q1=mat2(.829,.559,-.559,.829)*P.xz,q2=mat2(.391,-.920,.920,.391)*P.xz;
    float cloud=texture2D(grain,q1*.0193).g*.6+texture2D(grain,q2*.0617).g*.4;
    float swirl=texture2D(grain,vec2(q1.x*.21,q1.y*.83)+.09*texture2D(grain,q2*.043).rg).g;
    float nearYard=1.-smoothstep(7.,22.,yardFar),closeYard=1.-smoothstep(2.5,8.,yardFar);
    float pits=smoothstep(.70,.86,texture2D(grain,q2*1.71).g)*smoothstep(.45,.62,texture2D(grain,q1*.37).r);
    vec2 bent=P.xz+.55*(texture2D(grain,q1*.071).rg-.5)+.12*(texture2D(grain,q2*.43).rg-.5);
    float veinA=abs(texture2D(grain,bent*.0331).r-.5),veinB=abs(texture2D(grain,(mat2(.6,.8,-.8,.6)*bent)*.0287).b-.5);
    float vein=max(1.-smoothstep(.0006,.0032,veinA),1.-smoothstep(.0005,.0028,veinB));
    base=vec3(.504,.490,.494)*(1.+.17*(cloud-.5)+nearYard*.13*(swirl-.5)+closeYard*(.10*(grit-.548)-.10*pits)-nearYard*.20*vein);`)
 // 頭上の格子（縦横13mmを20cmごと、斜め6mmを28cmごと）の影。太陽の向きへたどって網の高さと交わる所の線を引き、離れるほど縁をぼかす。
 // HETGALLERY（ヘットギャラリー）の休憩所4の10〜13・25〜33枚目（昼）。影の線は間隔の約1/10に写るので、重なる鉄筋の分だけ太くする。
 const top=new Uint8Array(154*154);for(let i=0;i<top.length;i++)top[i]=vault.charCodeAt(i)
 const net=new T.DataTexture(top,154,154,T.RedFormat);net.unpackAlignment=1;net.magFilter=net.minFilter=T.LinearFilter;net.needsUpdate=true
 m.uniforms={...m.uniforms,netTop:{value:net}}
 m.fragmentShader=m.fragmentShader.replace('void main(){',`uniform sampler2D netTop;
  float netLine(float x,float gap,float w,float soft){
   float d=abs(fract(x/gap)-.5)*gap,s=soft+fwidth(x)*.7+.0005;
   return mix(clamp((w*.5+s-d)/(2.*s),0.,1.)*min(1.,w/(2.*s)),w/gap,smoothstep(gap*.22,gap*.5,s));
  }
  void main(){`).replace('float vis=lightAt(P,n);',`float vis=lightAt(P+n*.12,n); // 斜面が自分の影で点々になるのを防ぐ
  if(sun.y>.04){ // netShade
   float reach=2.,hN=0.;vec2 qN=vec2(0.);
   for(int i=0;i<5;i++){vec2 dN=P.xz+sun.xz*reach-vec2(78.,-125.);qN=vec2(.99603655*dN.x+.08894586*dN.y,.99603655*dN.y-.08894586*dN.x);
    hN=texture2D(netTop,((qN+vec2(15.,16.))*5.+.5)/154.).r;reach=mix(reach,clamp((hN*5.1+.9-P.y)/sun.y,.0,40.),.75);}
   if(hN>.004){float soft=reach*.0047;
    float dark=1.-(1.-netLine(qN.x+.1,.2,.020,soft))*(1.-netLine(qN.y+.1,.2,.020,soft))*(1.-netLine((qN.x+qN.y)*.70710678,.2828427,.010,soft))*(1.-netLine((qN.x-qN.y)*.70710678,.2828427,.010,soft));
    vis*=1.-dark;}
  }`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const o=new T.Mesh(floorShape(hillYard,ground,.2,.040,.2),m);o.name='休憩所4・丘の吹き付けの床';scene.add(o)
 return o
}
// 網のくぼみに植わる株。中心X, Z, 差し渡し, 若木の高さ
const bowls=[[70,-137.4,3.5,2.3],[80,-134.6,3.1,1.7],[66.4,-128,2.9,2],[76.4,-124.1,3,2.4],[65.1,-118.7,3,1.9],[73.1,-114.6,3.3,2.2]]
const netAt=(x,z)=>{
 const A=.0890635764,c=Math.cos(A),s=Math.sin(A),u=(x-78)*c+(z+125)*s,v=(z+125)*c-(x-78)*s
 return vault.charCodeAt(Math.round((u+15)*5)+154*Math.round((v+16)*5))*.02+.9
}
function shrub(seed,top,wide){
 const r=random(seed),parent=[],xyz=[],girth=[],light=[]
 const put=(p,x,y,z,w,l=0)=>{parent.push(p);xyz.push(x,y,z);girth.push(w);light.push(l);return parent.length-1}
 const n=5+Math.floor(r()*3),turn=r()*6.283
 for(let i=0;i<n;i++){
  const a=turn+i*6.283/n+(r()-.5)*.6,h=top*(.62+.38*r()),out=wide*(.26+.22*r()),w=.017+.009*r()
  let last=put(-1,.12*Math.cos(a),0,.12*Math.sin(a),w*1.2),spin=r()*6.283
  for(let k=1;k<=7;k++){
   const t=k/7,x=Math.cos(a)*(.12+out*t**.8)+.05*Math.sin(5*t+i),z=Math.sin(a)*(.12+out*t**.8)+.05*Math.cos(4*t+i),y=h*t
   last=put(last,x,y,z,Math.max(.005,w*(1-.8*t)),k===7?.6:0)
   for(let j=0;j<4;j++){
    spin+=2.39996;const l=(.66-.28*t)*(.6+.6*r()),u=Math.cos(spin),v=Math.sin(spin)
    const b=put(last,x+u*l*.5,y+l*.2,z+v*l*.5,.007),q=put(b,x+u*l,y+l*(.2+.3*r()),z+v*l,.004,.44)
    put(q,x+u*l*1.3,y+l*.5,z+v*l*1.3,.003,.36)
   }
  }
 }
 return {n:parent.length,parent:Int16Array.from(parent),xyz:Float32Array.from(xyz),r:Float32Array.from(girth),light:Float32Array.from(light),id:seed,low:.25}
}
// くぼみを低い茂みが埋め、間から細い若木が立つ（408-0、408-4、409-1、410-3）。
function planting(scene,ground){
 bowls.forEach(([x,z,wide,top],i)=>{
  const r=random(7741+i*97),put=(dx,dz,h,w,k)=>{
   const seed=891100+i*10+k,X=x+dx,Z=z+dz;let tree
   plant(scene,{x:X,y:Math.max(netAt(X,Z)-.12,ground(X,Z)+.05),z:Z,name:'休憩所4 網の上の木 '+(i+1)+'-'+(k+1),seed,tree:()=>tree??=shrub(seed,h,w),trim:null,dry:.2,warm:.14})
  }
  put(0,0,top,wide*.52,0)
  const turn=r()*6.283
  for(let k=1;k<6;k++){const a=turn+k*1.2566,q=wide*(.24+.07*r());put(q*Math.cos(a),q*Math.sin(a),.62+.36*r(),wide*(.40+.08*r()),k)}
 })
}
// 壁のタイル絵。もとの座標は壁を正面へ直した画像の画素（1m=260）。
const arms=[
 [[29,304,1],[45,309,8],[60,312,10],[80,313,10],[100,310,11],[130,305,13],[150,305,13],[165,312,13],[178,324,13],[196,342,22]],
 [[87,325,2],[88,333,7],[97,344,9],[110,354,10],[125,356,12],[145,353,14],[165,343,20],[190,339,22],[215,348,28]],
 [[88,406,1],[100,411,9],[115,416,13],[130,414,16],[143,402,18],[148,385,18],[148,366,17],[165,354,12],[200,354,28]],
 [[150,379,16],[170,376,15],[192,370,20],[215,366,38]],
 [[155,426,2],[165,427,5],[174,421,7],[180,409,9],[175,397,9],[165,388,12],[158,378,14]],
 [[162,494,2],[175,497,6],[186,487,9],[196,470,11],[206,455,12],[222,450,13],[245,453,14],[262,447,16],[268,430,19],[268,398,22]],
 [[300,533,2],[290,527,6],[281,515,7],[277,500,8],[280,485,9],[292,472,11],[310,467,11],[328,455,12],[335,437,12],[330,420,12],[318,408,14],[300,396,17]],
 [[335,533,2],[334,522,7],[325,505,9],[312,494,9],[300,478,10],[293,455,12],[291,430,14],[294,400,19]],
 [[366,472,2],[357,463,8],[352,448,9],[355,432,10],[368,423,12],[382,412,14],[382,400,16],[370,388,15],[350,384,14],[325,386,14],[300,386,20]]
]
const headPath='M233 342C222 322 208 303 207 283C206 244 232 214 276 214C320 213 345 250 345 285C345 316 325 337 298 361C293 366 293 371 299 377L309 388L300 402L262 403C250 404 245 411 232 415C216 416 205 400 196 384L184 362L198 331C212 332 224 340 233 342Z'
const jarLeft=[[441,446],[420,455],[400,463],[385,476],[370,492],[360,510],[356,530],[357,550],[362,570],[372,592],[385,615],[398,638],[409,655],[415,665],[430,670]]
function sheet(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024
 const c=record(canvas);if(!c)return null
 const r=random(41177),K=1.75
 c.lineCap=c.lineJoin='round'
 // 絵の範囲だけに小片を敷く
 const tiles=(path,x,y,w,h,tones,size,count)=>{
  c.save();c.clip(path)
  for(let i=0;i<count;i++){
   c.save();c.translate(x+w*r(),y+h*r());c.rotate(r()*3.1416);c.globalAlpha=.35+.5*r();c.fillStyle=tones[Math.floor(r()*tones.length)]
   const a=size*(.6+.9*r());c.fillRect(-a/2,-a*.24,a,a*.48);c.restore()
  }
  c.restore()
 }
 const arm=p=>{
  const L=[],R=[],path=new Path2D()
  p.forEach(([x,y,w],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[1]-a[1])/l*w/2,v=-(b[0]-a[0])/l*w/2;L.push([x+u,y+v]);R.unshift([x-u,y-v])})
  const o=[...L,...R],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  path.moveTo(...mid(o[o.length-1],o[0]));o.forEach((q,i)=>path.quadraticCurveTo(...q,...mid(q,o[(i+1)%o.length])));path.closePath();return path
 }
 function octopus(tones,ink,eyes=true){
  const whole=new Path2D(headPath),list=arms.map(arm);list.forEach(p=>whole.addPath(p))
  c.lineWidth=2.2;c.strokeStyle='#83969b'
  for(const p of [new Path2D(headPath),...list])c.stroke(p)
  c.fillStyle=tones[0];c.fill(whole)
  tiles(whole,25,210,365,328,tones,8,2600)
  // 足の先の黒いタイルと、足と胴の斑点
  arms.forEach((p,k)=>{
   if(k===3)return
   c.save();c.clip(list[k])
   for(let i=0;i<4;i++){const [x,y,w]=p[i];for(let j=0;j<10-2*i;j++){c.globalAlpha=.9-.16*i;c.fillStyle=ink[j%ink.length];c.beginPath();c.arc(x+(r()-.5)*(6+w),y+(r()-.5)*(6+w),2.6+2*r(),0,7);c.fill()}}
   c.restore()
   for(let i=4;i<p.length;i++){c.globalAlpha=.62;c.fillStyle='#5c6484';c.beginPath();c.arc(p[i][0]+(r()-.5)*4,p[i][1]+(r()-.5)*4,2.1,0,7);c.fill()}
  })
  for(const [x,y]of [[207,355],[230,379],[240,364],[247,380],[273,392],[278,375],[215,372],[188,360],[223,395],[262,405],[290,366]]){c.globalAlpha=.7;c.fillStyle='#525b7a';c.beginPath();c.arc(x,y,2.3,0,7);c.fill()}
  c.globalAlpha=1
  if(eyes)for(const [x,y,s]of [[252,349,8.5],[280,352,7.4]]){
   for(const [f,q]of [['#e3b9b6',1],['#b3504c',.62],['#c59a55',.42],['#2b1714',.25]]){c.fillStyle=f;c.beginPath();c.arc(x,y,s*q,0,7);c.fill()}
  }
 }
 const seaTone=['#6f95a4','#7ba3b1','#648a9b','#86abb7','#5b8292','#9dbcc4','#7896a5'],inkTone=['#1f2f38','#2c3d4a','#3b3f57','#15242a']
 function flower(x,y,s){
  c.fillStyle='#dfe3cf';for(let i=0;i<8;i++){c.beginPath();c.ellipse(x+Math.cos(i*.7854)*s*.68,y+Math.sin(i*.7854)*s*.68,s*.36,s*.22,i*.7854,0,7);c.fill()}
  c.fillStyle='#7a2430';c.beginPath();c.arc(x,y,s*.42,0,7);c.fill();c.fillStyle='#d58f7c';c.beginPath();c.arc(x,y,s*.17,0,7);c.fill()
 }
 function leaf(x,y,a,l,w,f,rib){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.fill();if(rib){c.strokeStyle=rib;c.lineWidth=.9;c.beginPath();c.moveTo(0,0);c.lineTo(l*.92,0);for(let i=1;i<5;i++){c.moveTo(l*i*.18,0);c.lineTo(l*(i*.18+.12),-w*.42);c.moveTo(l*i*.18,0);c.lineTo(l*(i*.18+.12),w*.42)}c.stroke()}c.restore()}
 const green=['#5f9563','#6ba66f','#4f8658','#7cb17c','#5e9a78','#88b98c','#4b7f4f']
 function jar(){
  const p=new Path2D(),R=jarLeft.map(([x,y])=>[926-x,y]).reverse(),o=[...jarLeft,[463,673],...R]
  o.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath()
  c.fillStyle='#a5c7ae';c.fillRect(440,436,48,9);c.fillStyle='#7fb0ae';c.fillRect(441,438.5,46,3);c.fillStyle='#a5c7ae';c.fill(p);c.lineWidth=3;c.strokeStyle='#a5c7ae';c.stroke(p)
  c.save();c.clip(p);c.translate(463,556);c.scale(.955,.965);c.translate(-463,-556);c.clip(p)
  c.fillStyle=green[0];c.fillRect(350,430,226,250);tiles(p,350,440,226,235,green,9,2300)
  // 下の暗い地面、菊、葉
  c.fillStyle='#3e4a36';c.beginPath();c.moveTo(385,630);c.quadraticCurveTo(425,634,450,640);c.lineTo(498,644);c.lineTo(545,624);c.lineTo(540,662);c.lineTo(390,662);c.fill()
  tiles(p,395,632,140,28,['#26301f','#4d5238','#5d6244','#35452f'],10,170)
  for(let i=0;i<90;i++){const a=r()*6.283,q=r();c.globalAlpha=.85;c.fillStyle=['#b48f97','#c4a5a6','#7fae9f','#8fb7ab'][Math.floor(r()*4)];c.save();c.translate(465+Math.cos(a)*34*q,607+Math.sin(a)*22*q);c.rotate(a);c.fillRect(-4,-1.2,8,2.4);c.restore()}
  c.globalAlpha=1
  for(const [x,y,a,l]of [[428,560,-2.55,34],[424,574,-2.2,40],[402,596,.1,26],[420,628,-1.5,40],[384,602,-.55,38]])leaf(x,y,a,l,8.5,'#2c6b3c','#8fc59a')
  for(const [x,y,a,l]of [[440,520,-2.3,34],[428,536,-2.75,32],[505,540,-.5,40],[503,552,.06,36],[497,524,-1,32],[470,655,-1.0,38],[466,652,-.35,36],[505,618,.5,30]])leaf(x,y,a,l,9,'#8fb9a0','#5c8f78')
  c.strokeStyle='#b3a068';c.lineWidth=2
  c.stroke(new Path2D('M408 482q14 12 24 7t20 8M396 498q4 18 -6 24q-12 5 -18 -8M500 498q14 2 16 13t22 -5M448 634q8 14 14 21'))
  // 帯
  const band=(y,s,f)=>{c.strokeStyle=f;c.lineWidth=s;c.beginPath();c.moveTo(340,y-6);c.quadraticCurveTo(463,y+7,586,y-6);c.stroke()}
  band(466,11,'#a9c3d2');band(477,4.6,'#5a1d2b')
  for(let x=398;x<530;x+=9){c.fillStyle=(x%2?'#4c93bd':'#7fb2c9');c.fillRect(x,464,4,4)}
  for(const [a,b]of [[350,430],[498,580]]){c.strokeStyle='#a4c9bb';c.lineWidth=8.5;c.beginPath();c.moveTo(a,a<400?568:578);c.lineTo(b,a<400?577:563);c.stroke()
   for(let x=a+10;x<b;x+=10.5){const t=(x-a)/(b-a);c.fillStyle='#35736f';c.fillRect(x,(a<400?568+9*t:578-15*t)-2,3.6,4.6)}}
  c.fillStyle='#a5c7ae';c.fillRect(400,656,130,20);c.strokeStyle='#3f78a4';c.lineWidth=4.6;c.beginPath();c.moveTo(412,661);c.quadraticCurveTo(463,671,516,660);c.stroke()
  c.restore()
  c.fillStyle='#5a1d2b';c.fillRect(449,444.6,29,3.8)
  for(const [x,y,s]of [[471,493,11],[506,489,10],[457,513,10],[480,511,11],[383,538,11.5],[548,532,11]])flower(x,y,s)
  // 円の中の「寿」の図案
  c.fillStyle='#bdc8e6';c.beginPath();c.ellipse(465,556.5,37.5,41,0,0,7);c.fill();c.strokeStyle='#3a5f9f';c.lineWidth=2.6;c.stroke()
  c.strokeStyle='#1d2a58';c.lineWidth=4.2
  c.stroke(new Path2D('M465 522V564M451 530H479M451 537.5H479M451 553.5H479M451 560.5H479M439 569H491'))
  c.stroke(new Path2D('M441 551q-4 5 -8 -1q-2 -8 6 -9q4 0 7 4H484q3 -4 7 -4q8 1 6 9q-4 6 -8 1'))
  c.stroke(new Path2D('M463 583q0 7 -7 7q-10 -3 -9 -10q1 -4 5 -4H479q4 0 5 4q1 7 -9 10q-7 0 -7 -7'))
 }
 const place=(ox,oy,x,y,k,f)=>{c.save();c.translate(ox,oy);c.scale(k,k);c.translate(-x,-y);f();c.restore();c.globalAlpha=1}
 place(4,4,24,208,K,()=>octopus(seaTone,inkTone))                       // 0..652 × 0..584
 place(660,4,350,430,1.6,jar)                                            // 660..1022 × 4..400
 // 右上の小さな紫のタコ
 place(664,412,1124,106,2.2,()=>{
  c.strokeStyle='#97839c';const legs=['M1196 150q-20 -8 -30 3q-12 6 -30 2','M1194 156q-22 4 -28 14q-4 10 -15 8','M1197 160q-14 14 -8 30q4 14 -4 20','M1206 163q-4 18 6 30q4 10 3 22','M1214 160q12 10 12 24q4 16 22 22','M1216 154q14 8 24 -2q10 6 24 4']
  legs.forEach((d,i)=>{c.lineWidth=6.5;c.stroke(new Path2D(d))})
  c.fillStyle='#a08ca5';c.beginPath();c.ellipse(1203,136,22,24,0,0,7);c.fill();c.fillRect(1192,148,24,14)
  for(let i=0;i<260;i++){c.globalAlpha=.4;c.fillStyle=['#8b7690','#b19db5','#9a86a0'][i%3];const a=r()*6.283,q=Math.sqrt(r());c.fillRect(1203+Math.cos(a)*20*q,136+Math.sin(a)*22*q,4,2)}
  c.globalAlpha=1;c.fillStyle='#3a2c3f';c.beginPath();c.ellipse(1203,142,5,2.6,.5,0,7);c.ellipse(1212,144,4,2.4,.5,0,7);c.fill()
 })
 // レモンの枝
 place(664,680,0,0,1,()=>{
  c.strokeStyle='#5b3b2e';c.lineWidth=5;c.stroke(new Path2D('M96 60q-6 34 -28 52q-8 10 -10 30M92 88l-26 24'))
  const g=['#2f7a4c','#3c8c58','#256a40'];for(const [x,y,a,l]of [[48,24,-.35,48],[60,22,-2.9,50],[70,78,-2.2,44],[62,104,-2.8,46],[40,146,-.6,46],[92,150,-2.4,40]])leaf(x,y,a,l,13,g[Math.floor(r()*3)],'#cfe0c8')
  c.fillStyle='#d9ab2c';c.beginPath();c.ellipse(66,176,31,38,0,0,7);c.fill();c.beginPath();c.moveTo(50,206);c.lineTo(66,226);c.lineTo(82,206);c.fill()
  const q=new Path2D();q.ellipse(66,176,31,38,0,0,7);tiles(q,34,136,64,80,['#e4ba3c','#c99a22','#eac95a'],10,240)
 })
 // 南の壁の、鉢に入ったタコ
 place(4,592,24,208,1.22,()=>{
  octopus(seaTone,inkTone)
  const p=new Path2D('M42 366C60 352 200 352 222 366C230 412 196 470 170 482C140 490 116 490 96 482C64 466 36 414 42 366Z')
  c.fillStyle='#4a6b4e';c.fill(p);tiles(p,38,352,190,138,['#3b5a44','#5f8260','#2f4c3a','#76976f','#8fae95'],9,1300)
  c.save();c.clip(p)
  for(let i=0;i<26;i++)leaf(50+r()*165,475-r()*92,-1.57+(r()-.5)*1.2,26+r()*18,4,['#7fa58a','#31533d','#a3bda0'][i%3])
  for(let i=0;i<20;i++){c.fillStyle=['#b9635c','#d8d6c8','#c98c86'][i%3];c.beginPath();c.arc(56+r()*152,388+r()*78,2.6+r()*2.4,0,7);c.fill()}
  c.restore();c.strokeStyle='#a5c7ae';c.lineWidth=4;c.stroke(p);c.lineWidth=3;c.strokeStyle='#2f4c3a';c.stroke(new Path2D('M46 372C66 360 198 360 218 372'))
 })
 c.fillStyle='#f1f2f1';c.fillRect(800,690,200,90);c.fillStyle='#1d5f9c'
 c.beginPath();c.arc(832,712,9,0,7);c.fill();c.fillRect(821,723,22,28);c.fillRect(823,750,8,22);c.fillRect(833,750,8,22)
 c.font='bold 22px "Hiragino Sans","Noto Sans CJK JP",sans-serif';c.fillText('男性用トイレ',858,734,132);c.font='15px sans-serif';c.fillText('Men’s toilet',858,758,120)
 const t=new T.CanvasTexture(canvas);t.anisotropy=8;return t
}
function murals(scene,light){
 const tex=sheet();if(!tex)return
 const P=[],U=[],I=[]
 // 面: 中心の図上座標(u,v)、外向き(dx,dz)、幅、下端、上端、絵の範囲（画素）
 const put=(u,v,out,wide,low,high,[a,b,c,d])=>{
  const [x,z]=to(u,v),l=Math.hypot(...out),nx=out[0]/l,nz=out[1]/l,n=P.length/3,X=x+nx*.079,Z=z+nz*.079
  // 外から見て左から右
  for(const [s,y]of [[-.5,low],[.5,low],[.5,high],[-.5,high]]){P.push(X+nz*wide*s,y,Z-nx*wide*s);U.push((s<0?a:c)/1024,1-(y===low?d:b)/1024)}
  I.push(n,n+1,n+2,n,n+2,n+3)
 }
 const west=[M[3],-M[2]],south=[M[2]*-1,-M[3]],k=Math.hypot(M[2],M[3]),wall=s=>145-s/k,px=v=>2.68-v/260
 const oct=[4,4,650,590],pot=[662,4,1022,402]
 put(wall(.79),266,west,649/1.75/260*1,px(208+586/1.75),px(208),oct)
 for(const [s,top]of [[.50,464],[1.79,430],[5.52,470]])put(wall(s),266,west,360/1.6/260,px(top+398/1.6),px(top),pot)
 put(wall(4.62),266,west,350/2.2/260,px(106+262/2.2),px(106),[664,412,1014,674])
 put(24,278.5,south,1.18,.30,1.26,[4,592,456,1000])
 put(189,250.5,south,.38,1.13,1.83,[672,686,784,908])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
 const m=follow(light.material(10,tex,[1,1,1]),tex);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4
 const o=new T.Mesh(g,m);o.name='休憩所4・壁のタイル絵';o.position.y=LEVEL;scene.add(o);return o
}
// 盛り上がりの裾を回る、背のない曲がった長椅子。円の中心X, Z, 半径, 始まりと終わりの角（度、X軸から南回り）, 脚の数
const seats=[[73.6,-114.5,2.7,334,186,11],[66.2,-127.9,2.7,54,-101,11],[69.8,-137.4,2.65,48,140,6],[80.02,-117.28,2.28,-76,4,7],[79.2,-117.2,2.7,15,75,5]]
function benches(scene,light,ground){
 const P=[],I=[]
 const quad=(a,b,c,d)=>{const n=P.length/3;P.push(...a,...b,...c,...d);I.push(n,n+1,n+2,n,n+2,n+3)}
 for(const [cx,cz,R,a0,a1,legs]of seats){
  const n=Math.ceil(R*Math.abs(a1-a0)*Math.PI/180/.12),half=.18,plate=.009,sign=a1>a0?1:-1
  const raw=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;raw.push(ground(cx+R*Math.cos(a),cz+R*Math.sin(a)))}
  // 座面は地面の細かな凹凸を拾わず、なだらかに続く。
  const top=raw.map((_,i)=>{let s=0,w=0;for(let j=-10;j<=10;j++){const k=i+j;if(k<0||k>n)continue;const q=11-Math.abs(j);s+=raw[k]*q;w+=q}return .43+s/w})
  const at=(i,r,y)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return [cx+(R+r)*Math.cos(a),y,cz+(R+r)*Math.sin(a)]}
  const face=(a,b,c,d)=>sign>0?quad(a,b,c,d):quad(d,c,b,a)
  for(let i=0;i<n;i++){
   const j=i+1,y=top[i],z=top[j]
   face(at(i,-half,y),at(j,-half,z),at(j,half,z),at(i,half,y))
   face(at(i,half,y-plate),at(j,half,z-plate),at(j,-half,z-plate),at(i,-half,y-plate))
   face(at(i,half,y),at(j,half,z),at(j,half,z-plate),at(i,half,y-plate))
   face(at(i,-half,y-plate),at(j,-half,z-plate),at(j,-half,z),at(i,-half,y))
   // 座の外側の縁の下を通る受けの平鋼
   face(at(i,.115,y-plate),at(j,.115,z-plate),at(j,.115,z-.034),at(i,.115,y-.034))
   face(at(i,.105,y-.034),at(j,.105,z-.034),at(j,.105,z-plate),at(i,.105,y-plate))
  }
  for(const [i,q]of [[0,-1],[n,1]]){const y=top[i],a=[at(i,-half,y),at(i,half,y),at(i,half,y-plate),at(i,-half,y-plate)];if(q*sign>0)a.reverse();quad(...a)}
  for(let l=0;l<legs;l++){
   const t=(l+.22)/(legs-.56)*n,i=Math.round(t),y=top[i]-plate,w=.011/(R*Math.PI/180*Math.abs(a1-a0)/n)
   const foot=Math.min(...[-.05,.11].map(r=>{const p=at(t,r,0);return ground(p[0],p[2])}))-.03
   const c=[[t-w,-.03],[t+w,-.03],[t+w,.10],[t-w,.10]]
   c.forEach((p,k)=>{const q=c[(k+1)%4];face(at(...p,foot),at(...q,foot),at(...q,y),at(...p,y))})
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
 const m=light.material(9,null,[.600,.625,.640]);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='休憩所4・曲がった長椅子';o.castShadow=true;scene.add(o);return o
}
// 網の外周を巡る太い鋼管。網の測量（154×154の升）の外側の縁をなぞり、升目の段差はならす。
function rim(scene,light,ground){
 const N=154,full=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&vault.charCodeAt(i+j*N)>0
 let i=0,j=0;while(!full(i,j)){if(++i===N){i=0;if(++j===N)return}}
 const ring=[],D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],si=i,sj=j;let d=0
 do{
  ring.push([i,j]);let k=0
  for(;k<8;k++){const q=D[(d+5+k)%8];if(full(i+q[0],j+q[1])){d=(d+5+k)%8;i+=q[0];j+=q[1];break}}
  if(k===8)return
 }while((i!==si||j!==sj)&&ring.length<4000)
 const n=ring.length,A=.0890635764,c=Math.cos(A),s=Math.sin(A)
 const line=ring.map((_,m)=>{
  let x=0,y=0,z=0,w=0
  for(let k=-4;k<=4;k++){const [a,b]=ring[(m+k+n)%n],q=5-Math.abs(k),u=a*.2-15,v=b*.2-16;x+=q*(78+c*u-s*v);z+=q*(-125+s*u+c*v);y+=q*(vault.charCodeAt(a+b*N)*.02+.9);w+=q}
  return [x/w,y/w,z/w,ring[m][0]<150]
 }).filter((_,m)=>m%2===0)
 const P=[],Q=[],I=[],R=.048,K=7,L=line.length
 line.forEach((p,m)=>{
  const a=line[(m-1+L)%L],b=line[(m+1)%L],t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),h=new T.Vector3(-t.z,0,t.x).normalize(),v=new T.Vector3().crossVectors(h,t)
  for(let k=0;k<K;k++){const e=k*2*Math.PI/K,x=h.x*Math.cos(e)+v.x*Math.sin(e),y=v.y*Math.sin(e),z=h.z*Math.cos(e)+v.z*Math.sin(e);P.push(p[0]+R*x,Math.max(p[1],ground(p[0],p[2])+.05)+R*y,p[2]+R*z);Q.push(x,y,z)}
  if(p[3]&&b[3])for(let k=0;k<K;k++){const u=m*K+k,w=m*K+(k+1)%K,o=((m+1)%L)*K-m*K;I.push(u,w,u+o,w,w+o,u+o)}
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));g.setIndex(I)
 const m=light.material(9,null,[.235,.255,.265]);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='休憩所4・網の縁の鋼管';o.castShadow=true;scene.add(o);return o
}
// 出入口まわり。戸口の上の張り出し、丸い灯、器具の形の金物、点字の札、祈祷室の暗い口（410-4、411-2、411-3）。
function doorways(scene,light){
 const P=[],C=[],I=[],south=[-M[2],-M[3]],k=Math.hypot(...south),n=[south[0]/k,south[1]/k],e=[M[3]*-1/k,M[2]/k]
 // u,vは壁の上の点、横は東が正、手前が正
 const at=(u,v,a,y,b)=>{const [x,z]=to(u,v);return [x+e[0]*a+n[0]*(b+.073),y,z+e[1]*a+n[1]*(b+.073)]}
 const box=(u,v,a,b,y0,y1,d0,d1,t)=>{
  const q=(...L)=>{const o=P.length/3;for(const p of L){P.push(...at(u,v,...p));C.push(...t)}I.push(o,o+1,o+2,o,o+2,o+3)}
  q([a,y0,d1],[b,y0,d1],[b,y1,d1],[a,y1,d1]);q([a,y1,d1],[b,y1,d1],[b,y1,d0],[a,y1,d0]);q([a,y0,d0],[b,y0,d0],[b,y0,d1],[a,y0,d1])
  q([a,y0,d0],[a,y0,d1],[a,y1,d1],[a,y1,d0]);q([b,y0,d1],[b,y0,d0],[b,y1,d0],[b,y1,d1])
 }
 const ball=(u,v,a,y,r,t)=>{const o=P.length/3,m=12;for(let i=0;i<=6;i++)for(let j=0;j<m;j++){const h=i*Math.PI/12,g=j*2*Math.PI/m;P.push(...at(u,v,a+r*Math.cos(h)*Math.cos(g),y+r*Math.cos(h)*Math.sin(g),r*Math.sin(h)));C.push(...t)}for(let i=0;i<6;i++)for(let j=0;j<m;j++){const p=o+i*m+j,q=o+i*m+(j+1)%m;I.push(p,q,p+m,q,q+m,p+m)}}
 const earth=[.392,.342,.303],metal=[.16,.135,.12],pale=[.55,.52,.50],lamp=[.86,.85,.82]
 // 男性用トイレ。引き戸の幅より右へ長い張り出し。
 box(24,315,-.62,.78,2.117,2.150,0,.045,earth)
 ball(24,330,0,2.03,.042,lamp)
 box(24,330,-.014,.014,1.83,1.93,0,.012,metal);box(24,330,-.032,.032,1.80,1.835,0,.014,metal);box(24,330,-.022,.022,1.70,1.74,0,.014,metal);box(24,330,-.030,.030,1.665,1.690,0,.014,metal)
 box(24,330,-.065,.065,1.36,1.42,0,.006,pale)
 // 祈祷室の図記号。前室は hill-rooms.js、札は ext-d-hill-columns.js。
 for(const [a,b,c,d]of [[-.03,.03,1.86,1.875],[.02,.035,1.875,1.95],[-.005,.03,1.95,1.965]])box(189,221.4,a,b,c,d,0,.012,metal)
 // 換気口の丸い蓋3つと、その下の細い水だれ（410-4、411-3）。柱の右の壁の上寄り。
 const w=[-e[0],-e[1]]
 for(const u of [221,214.5,208]){
  const [x,z]=to(u,302),R=.108,q=(h,r,d)=>[x+w[0]*(.07+d)+n[0]*r*Math.cos(h),2.33+r*Math.sin(h),z+w[1]*(.07+d)+n[1]*r*Math.cos(h)],o=P.length/3
  for(let i=0;i<=20;i++){const h=i*Math.PI/10;for(const [k,d,t]of [[R,0,.55],[R,.062,.9],[R*.94,.070,1],[0,.070,1]]){P.push(...q(h,k,d));C.push(...earth.map(v=>v*t))}}
  for(let i=0;i<20;i++)for(let k=0;k<3;k++){const a=o+i*4+k;I.push(a,a+1,a+5,a,a+5,a+4)}
  for(let j=0;j<5;j++){const a=P.length/3,h=(j-2)*.028,l=.10+.07*((j*7)%3);for(const [c,y,t]of [[h-.007,-R*.9,.62],[h+.007,-R*.9,.62],[h+.004,-R-l,.97],[h-.004,-R-l,.97]]){P.push(x+w[0]*.0725+n[0]*c,2.33+y,z+w[1]*.0725+n[1]*c);C.push(...earth.map(v=>v*t))}I.push(a,a+1,a+2,a,a+2,a+3)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4
 const o=new T.Mesh(g,m);o.name='休憩所4・出入口の細部';o.position.y=LEVEL;o.castShadow=true;scene.add(o)
}
export function hillRest(scene,light,ground){
 yard(scene,light,ground);planting(scene,ground);murals(scene,light);hillTiles(scene,light);benches(scene,light,ground);rim(scene,light,ground);doorways(scene,light)
}

// 網を支える三枚羽根の柱。塗っていない鋼板で、端に留め具の列がある（410-4、411-3）。元の画像は土の色に寄っていた。
// 柱は204群にある。19群の同じ高さの面は壁の上端の見付で、実物は土壁のまま（410-1）なので壁の色にする。
export function hillSteel(meshes,edge=false){
 for(const o of meshes){
  const m=o.material,key='float lambert=sat(dot(n,sun));'
  if(!m?.fragmentShader?.includes(key)||m.fragmentShader.includes('hillSteel'))continue
  m.fragmentShader=m.fragmentShader.replace(key,`
   // hillSteel
   if(P.x>62.&&P.x<92.5&&P.z>-141.&&P.z<-109.&&P.y>.02&&P.y<${edge?'3.4':'6.'}&&abs(n.y)<.8){
    float sheet=texture2D(grain,vec2(dot(P.xz,vec2(n.z,-n.x))*.55,P.y*.21)).g,cloud=texture2D(grain,vec2(dot(P.xz,vec2(n.z,-n.x)),P.y)*.083).b;
    base=${edge?'vec3(.427,.378,.341)*(.86+.16*sheet+.12*cloud);gloss=.047':'vec3(.517,.515,.512)*(.86+.16*sheet+.16*cloud);gloss=.12'};
   }
   `+key)
  m.needsUpdate=true
 }
}
