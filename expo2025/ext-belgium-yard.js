// ベルギー館の北と西の前庭。協会の360度実写 82-0〜4（Daichi30）、83-0・4、81-3・4、84-0・3 と、大阪市の2025年の空中写真（1画素約0.4m）から。
// 灰色の石の縁に囲まれた黒い水盤、白い砕石、入口への黒い石の通路、輪の側の白い機器3基、車輪と鏡を白く塗って組んだ造形物。
// 砕石の庭と入口の坂は ext-c-belgium-front.js。造形物の部品の並びは写真の印象に合わせた推定で、1個ずつは写していない。水盤の西の縁は列に隠れ、2m前後の誤差がある。
import * as T from './lib/three.module.min.js'
import {part} from './ext-c-one.js'
import {belgiumFront} from './ext-c-belgium-front.js'
import {belgiumWest,belgiumBush,machine,machines as units,planter,colors} from './ext-c-belgium-west.js'
import {workbench} from './facility-kit.js'
import {air,vert,varying} from './light.js'
import {solidText} from './ext-l-more.js'
// 水盤の縁。北東の角から通路沿い、館の壁、南、西、北へ。
// 館側の歩廊の縁と南西の角は、動画（読売テレビ、2025年10月6日10時ごろ、629〜640秒）の画素を、空中写真に写る字と国の形へ重ねて求めた（残差0.15m以内）。
const deck=[[-266.83,-113.61],[-267.27,-113.95],[-267.8,-114.08],[-268.28,-113.94],[-268.84,-113.19],[-269.32,-112.02],[-269.66,-110.85],[-270.92,-107.08],[-271.88,-104.23]]
// 北東の角と通路沿いの縁は、柱2本と壁の目地で立ち位置を解き直した360度実写82から（柱の向きの差は0.1m以内）。
const pool=[[-260.12,-121.05],[-262.5,-113.65],...deck,[-277.2,-104.9],[-276.6,-109.6],[-275.8,-113.6],[-274.3,-119.3],[-278.1,-119.7],[-278.3,-121.65]]
// 水盤に浮かぶ白い国の輪郭、中の境、首都の四角。
const land=[[-271.04,-110.39],[-271.55,-109.46],[-271.41,-108.53],[-271.56,-107.84],[-272.02,-107.61],[-272.41,-106.91],[-273.01,-107.21],[-273.27,-107.05],[-273.33,-106.76],[-273.88,-106.4],[-274.2,-106.42],[-274.47,-106.68],[-274.39,-106.93],[-275.11,-107.38],[-275.53,-107.13],[-275.72,-107.3],[-275.73,-107.98],[-274.92,-108.62],[-274.13,-108.47],[-274.1,-108.69],[-274.39,-108.83],[-274.31,-109.71],[-273.67,-109.55],[-273.41,-110.35],[-273.06,-110.36],[-272.8,-110.9],[-272.29,-110.98],[-272.2,-111.51],[-271.32,-111.86]]
const inner=[[-273.01,-107.21],[-273.08,-107.44],[-273.02,-108.0],[-272.86,-108.28],[-272.71,-108.5],[-272.71,-108.88],[-272.65,-109.69],[-272.43,-109.96],[-272.36,-110.4],[-272.26,-110.48],[-272.26,-110.86],[-272.05,-111.32],[-272.2,-111.51]]
const art=[-258.2,-136.1]
const ringAt=(n,r)=>Array.from({length:n+1},(_,i)=>{const a=2*Math.PI*i/n+.3;return [art[0]+r*Math.sin(a),art[1]+r*Math.cos(a)]})
export const yardBlocks=[
 {points:[...pool,pool[0]],h:.42},{points:ringAt(9,3.55),h:.75},{points:Array.from({length:13},(_,i)=>[planter.c[0]+planter.r*Math.cos(i*Math.PI/6),planter.c[1]+planter.r*Math.sin(i*Math.PI/6)]),h:1.1},
 ...units.map(([x,z])=>({points:[[x-.25,z-.25],[x+.25,z-.25],[x+.25,z+.25],[x-.25,z+.25],[x-.25,z-.25]],h:2.9}))]
// 折れ線に沿う帯。角は継ぎ目なしに曲げる。
function ribbon(kit,q,w,y0,y1,color,closed){
 const n=q.length,P=[],I=[],unit=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 for(let i=0;i<n;i++){
  const a=closed||i?unit(q[(i+n-1)%n],q[i]):unit(q[0],q[1]),b=closed||i<n-1?unit(q[i],q[(i+1)%n]):a
  const m=[-(a[1]+b[1]),a[0]+b[0]],l=Math.hypot(...m),k=w/2/Math.max(.45,(m[0]*-a[1]+m[1]*a[0])/l)/l
  for(const e of[-1,1])for(const y of[y0,y1])P.push([q[i][0]+m[0]*k*e,y,q[i][1]+m[1]*k*e])
 }
 const face=(a,b,c,d)=>{const p=P.length;P.push(...[a,b,c,d].map(k=>P[k]));I.push(p,p+1,p+2,p,p+2,p+3)}
 for(let i=0;i<(closed?n:n-1);i++){const a=i*4,b=(i+1)%n*4;face(a+1,a+3,b+3,b+1);face(a,a+1,b+1,b);face(a+2,b+2,b+3,a+3)}
 if(!closed){face(0,2,3,1);const e=n*4-4;face(e,e+1,e+3,e+2)}
 kit.surface(P,I,color)
}
export function belgiumYard(scene,light,ground){
 const kit=workbench(scene,light,'ベルギー館の前庭',-267,-118,26,ground)
 const stone=0x83878a,dark=0x4a5156,white=0xf4f5f4,gravel=0xecf3fd
 // 砕石の庭、入口の坂、案内の塔。
 belgiumFront(kit,{dark,stone,gravel,white})
 kit.slab([[-278.3,-121.7],[-274.3,-119.2],[-275.8,-113.6],[-276.6,-109.6],[-277.2,-104.9],[-271.88,-104.23],[-268.9,-104],[-270.2,-100.52],[-275.4,-102],[-283.93,-104.5],[-283.17,-106.9],[-282.5,-109],[-279.6,-117]],-.03,.03,colors.mid,'花こう岩')
 belgiumWest(kit)
 // 館と水盤の間の暗い石の歩廊。館の張り出しの下まで入れる。
 kit.slab([...deck,[-268.9,-104],[-265.4,-113.2]],-.03,.12,colors.mid,'花こう岩')
 kit.slab([[-260.25,-121.48],[-278.4,-122.2],[-278.4,-121.75],[-260.25,-121.14]],-.03,.045,gravel,'小石')
 kit.strip([-260.2,-121.53],[-278.4,-122.26],-.03,.05,.09,0x33383c)
 // 縁石。約45cmごとの継ぎ目は、上端の細い溝として入れる。
 for(let i=0;i<pool.length;i++){
  const a=pool[i],b=pool[(i+1)%pool.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),low=i>=1&&i<=14?.16:.42
  kit.strip(a,b,-.03,low,.2,stone,'石')
  if(low>.2)for(let d=.45;d<l;d+=.45){const t=d/l,r=Math.atan2(b[1]-a[1],b[0]-a[0]);kit.box(a[0]+(b[0]-a[0])*t,.205,a[1]+(b[1]-a[1])*t,.014,.432,.206,r,0x4d5154)}
 }
 // 白い機器。柱の上に黒い窓のある箱。
 for(const [x,z]of units){
  machine(kit,x,z)
 }
 // 水盤に寝た白い立体の字4つ。読売テレビの動画 vpPcCDuBP5g の629〜640秒と、大阪市の空中写真から（区域Cの読み取り、誤差0.3m前後）。
 // 「BEL」は日よけに隠れて動画では見えず、空中写真の白い並びの長さから決めた。
 for(const [text,a,b,cap]of [['Brussels',[-268.9,-115.8],[-269.9,-112.5],.5],['Flanders',[-270.1,-111.6],[-271.1,-108.5],.5],['Wallonia',[-271.1,-107.6],[-272,-105],.5],['BELGIUM',[-274,-116.9],[-274.9,-112.7],.75]]){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=[(b[0]-a[0])/l,0,(b[1]-a[1])/l]
  kit.mesh(solidText(text,{org:[a[0],.33,a[1]],right:r,up:[r[2],0,-r[0]],out:[0,1,0],cap,width:l,deep:.14}),'石',white)
 }
 // 造形物。逆さの釣鐘形の殻に、車輪、円板、鏡、箱を散らす。
 const [X,Z]=art;let seed=71
 const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,0,1)
 const put=(g,p,n,color,kind)=>kit.mesh(g.applyMatrix4(M.compose(p,Q.setFromUnitVectors(up,n),new T.Vector3(1,1,1))),kind,color)
 for(let i=0;i<230;i++){
  const v=(i+.5)/230,y=1.15+3.65*v,wide=.75+1.6*Math.pow(Math.min(1,v/.62),.8)-.65*Math.max(0,v-.8)/.2,a=i*2.39996+R()*.35
  const e=wide*(i%4===3?.42+.3*R():.80+.24*R()),p=new T.Vector3(X+e*Math.sin(a),y,Z+e*Math.cos(a))
  const n=new T.Vector3(Math.sin(a)+(R()-.5)*.9,(v-.45)*1.1+(R()-.5)*.7,Math.cos(a)+(R()-.5)*.9).normalize()
  const r=.17+.19*R(),k=i%10
  if(k<6){
   put(new T.TorusGeometry(r,.021,4,14),p,n,white,'普通')
   for(let j=0;j<3;j++){const q=new T.BoxGeometry(r*1.95,.012,.012);q.rotateZ(j*Math.PI/3+a);put(q,p,n,white,'普通')}
  }else if(k<8)put(new T.CylinderGeometry(r*.82,r*.82,.045,14).rotateX(Math.PI/2),p,n,0xe6e8e7,'普通')
  else if(k===8&&v>.15){
   put(new T.TorusGeometry(.29,.026,4,18),p,n,white,'普通')
   put(new T.SphereGeometry(.42,14,4,0,2*Math.PI,0,.74).rotateX(Math.PI/2).translate(0,0,-.31),p,n,0xe9eef2,'鋼板')
  }else put(new T.BoxGeometry(.42,.27,.17),p,n,0xe6e8e7,'普通')
  const s=.35+.5*R();kit.pipe([p.x,p.y,p.z],[X+(p.x-X)*s*.4,y+(R()-.5)*1.1,Z+(p.z-Z)*s*.4],.019,0xdfe2e2,'普通',4)
 }
 for(let i=0;i<4;i++){
  const a=.35+i*Math.PI/2,u=Math.sin(a),v=Math.cos(a)
  kit.pipe([X+1.15*u,.12,Z+1.15*v],[X+.35*u,2.3,Z+.35*v],.045,white,'普通',6)
  kit.strip([X+.3*u,Z+.3*v],[X+2.75*u,Z+2.75*v],.03,.17,.13,white)
  kit.box(X+1.35*Math.sin(a+.7),.24,Z+1.35*Math.cos(a+.7),.62,.44,.4,a,0xe9ebea)
 }
 // 82-1 の手前に並ぶ黒い太陽光の板4枚
 const c=Math.cos(.29),s=Math.sin(.29),at=(u,v)=>[X+u*c-v*s,Z+u*s+v*c]
 for(let i=0;i<4;i++){
  const m=(i-1.5)*1.04,q=[at(m-.5,2.1),at(m+.5,2.1),at(m+.5,3.2),at(m-.5,3.2)],h=[.5,.5,.24,.24]
  const P=q.map(([x,z],j)=>[x,h[j],z]);kit.surface([...P,...P.map(([x,y,z])=>[x,y-.045,z])],[0,2,1,0,3,2,4,5,6,4,6,7,3,7,6,3,6,2,0,1,5,0,5,4,1,2,6,1,6,5,0,4,7,0,7,3],0x15191f)
  for(const e of [-.51,.51]){const [x,z]=at(m+e,2.1),[p,w]=at(m+e,3.2);kit.pipe([x,.51,z],[p,.25,w],.014,white,'普通',4)}
  const [x,z]=at(m,2.65);kit.box(x,.13,z,.8,.2,.3,.29,0xe9ebea)
 }
 const posts=ringAt(9,3.55).slice(0,9)
 posts.forEach(([x,z],i)=>{
  kit.box(x,.025,z,.38,.05,.38,.4,0x24272a)
  kit.mesh(new T.CylinderGeometry(.035,.14,.68,10).translate(x,.39,z),'普通',0xeef0ef)
  const n=posts[(i+1)%9];let l=[x,.62,z]
  for(let j=1;j<=6;j++){const t=j/6,m=[x+(n[0]-x)*t,.62-.9*t*(1-t),z+(n[1]-z)*t];kit.pipe(l,m,.012,0xeceeee,'普通',4);l=m}
 })
 ribbon(kit,land,.13,.3,.47,white,true);ribbon(kit,inner,.1,.3,.46,white,false)
 kit.box(-272.47,.385,-108.98,.3,.17,.3,-.23,white)
 const done=kit.end();for(const m of done.group.children)if(m.name==='小石'||m.name==='素地'||m.name==='花こう岩')part(m.material,m.name)
 // 黒い水面。空、輪の柱列、館の張り出しの映り込みを式で描き、鏡用の描き直しは足さない。
 const g=new T.ShapeGeometry(new T.Shape(pool.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-Math.PI/2).translate(0,.33,0)
 const mat=new T.ShaderMaterial({vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(P-cameraPosition);
  float dist=length(P-cameraPosition),calm=1.-smoothstep(14.,46.,dist);
  vec2 q=P.xz;
  vec2 wave=vec2(sin(q.x*5.1+q.y*2.3+time*1.1)+.6*sin(q.y*9.7-q.x*3.1-time*1.6),sin(q.y*4.7-q.x*2.9+time*.9)+.6*sin(q.x*10.3+q.y*3.7+time*1.4));
  vec3 n=normalize(vec3(wave.x*.0045*calm,1.,wave.y*.0045*calm));
  vec3 ray=reflect(eye,n);ray.y=max(ray.y,.004);
  vec3 seen=atmosphere(ray);
  float low=1.-smoothstep(.0,.9,night);
  // 輪の内側の柱列（半径308m）
  float b=dot(q,ray.xz),a=dot(ray.xz,ray.xz),t=(-b+sqrt(max(0.,b*b-a*(dot(q,q)-94864.))))/max(a,.0001);
  vec3 hit=P+ray*t;
  float turn=atan(hit.z,hit.x)*308./3.6,wide=max(fwidth(turn),.001);
  float post=1.-smoothstep(.12,.12+max(.05,wide),abs(fract(turn)-.5));
  float beam=1.-smoothstep(.09,.17,abs(fract(hit.y/3.4)-.5));
  float wood=step(hit.y,13.4)*(.34+.66*max(post,beam*.8)*(1.-smoothstep(.4,1.1,wide)));
  wood=hit.x<-200.?wood:0.;
  seen=mix(seen,mix(vec3(.36,.215,.125),vec3(.29,.155,.075),dusk)*mix(1.,.16,1.-low),clamp(wood,0.,1.));
  // 館の張り出し。壁の線より内へ向かう映り込みは暗い軒裏と淡い壁。
  vec2 inward=vec2(.955,.296);
  float side=dot(ray.xz,inward),gap=dot(vec2(-266.6,-112.)-q,inward);
  float reach=gap/max(side,.001);
  if(side>.0&&P.z+ray.z*reach>-120.5){float y=P.y+ray.y*max(0.,reach);seen=mix(seen,mix(vec3(.075,.08,.09),vec3(.50,.53,.57)*mix(1.,.15,1.-low),smoothstep(3.,3.3,y)),1.-smoothstep(11.,11.5,y));}
  float f=.035+.965*pow(1.-max(0.,dot(-eye,n)),5.);
  // 浅い水の底の花こう岩。日が高い時は板の目地まで見え、日が低い時や曇りでは暗く沈む（来場者の写真 2025-07-16 と動画 2025-10-06）。
  float noon=smoothstep(.25,.95,sun.y)*low;
  vec2 bed=vec2(dot(q,vec2(-.2865,.9581)),dot(q,vec2(.9581,.2865)))/vec2(.60,.40);bed.x+=.5*mod(floor(bed.y),2.);
  vec2 bedPx=max(fwidth(bed),vec2(.0004)),bedIn=.5-abs(fract(bed)-.5),bedGap=clamp((vec2(.0045,.0068)+.5*bedPx-bedIn)/bedPx,0.,1.);
  float bedFar=1.-smoothstep(.12,.5,max(bedPx.x,bedPx.y));
  vec3 deep=mix(vec3(.066,.080,.090)*mix(.18,1.,low),vec3(.520,.510,.480)*(1.-.25*bedFar*max(bedGap.x,bedGap.y))*(1.+.10*bedFar*(fract(sin(dot(floor(bed),vec2(12.9898,78.233)))*43758.5453)-.5)),noon);
  gl_FragColor=vec4(haze(mix(deep,seen,clamp(f*1.15,0.,.93)),P),1.);
 }`})
 belgiumBush(done.group.parent||scene,light)
 const water=new T.Mesh(g,mat);water.name='ベルギー館の黒い水盤';done.group.add(water)
 water.position.set(267,0,118)
 return done
}
