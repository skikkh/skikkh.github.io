// C13 スペイン館の館内と出入口。hall-visits.js の installHall 契約で近景と一緒に読込・解放する。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {A,B,X0,Z0,TOP,toLocal,level,line,rampA,globe,dineFrom,windowOpen} from './hall-c13-plan.js'
import {builder,plaza,ocean,greetings,market,dining,glazing} from './hall-c13-build.js'
import {printSheet} from './hall-c13-print.js'
const shellName='スペイン館・段床と切文字',frontName='スペイン館・黒潮',sunName='太陽の広場・発光面'
// 外殻(kuroshio.js)に残る仮の壁。[範囲の点列(u,v), 下端, 上端]。点列は反時計・時計を問わない凸形。
const wallAt=v=>11.7+(v+4)*.0816
const slab=(a,b,w)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y),p=x/l*w,q=y/l*w;return [[a[0]-p*.4-q,a[1]-q*.4+p],[b[0]+p*.4-q,b[1]+q*.4+p],[b[0]+p*.4+q,b[1]+q*.4-p],[a[0]-p*.4+q,a[1]-q*.4-p]]}
export const openings=[
 {name:'仮の発光面を載せた箱',ring:[[-2.64,-4.02],[2.64,-4.02],[2.64,.08],[-2.64,.08]],low:TOP+.03,high:12.56},
 {name:'広場奥の仮の前壁',ring:[[-11.72,-4.34],[11.72,-4.34],[11.72,-4.02],[-11.72,-4.02]],low:TOP+.03,high:15.25},
 {name:'広場右の仮の側壁',ring:[[wallAt(-9.9)-.3,-9.9],[wallAt(-4)-.3,-4.02],[wallAt(-4)+.03,-4.02],[wallAt(-9.9)+.03,-9.9]],low:TOP+.03,high:16.2},
 {name:'広場左の仮の側壁',ring:[[-wallAt(-9.9)+.3,-9.9],[-wallAt(-4)+.3,-4.02],[-wallAt(-4)-.03,-4.02],[-wallAt(-9.9)-.03,-9.9]],low:TOP+.03,high:16.2},
 {name:'外階段右下の通り抜け',ring:slab([5.36,18.26],[8.44,16.24],.2),low:.03,high:3.19},
 {name:'通り抜けの奥の口',ring:slab([-6.5,-.31],[-2.56,-2.75],.2),low:.03,high:3.19},
 {name:'売場の左の口',ring:slab([-2.55,-2.85],[-6.74,-9.84],.2),low:.03,high:3.19},
 {name:'売場の右の口・側面',ring:slab([7.95,-9.84],[7.95,-8.25],.2),low:.03,high:3.19},
 {name:'売場の右の口・正面',ring:slab([8.0,-8.17],[9.5,-7.43],.2),low:.03,high:3.19},
 {name:'レストランの外側の口',ring:slab([9.83,18.32],[13.13,16.31],.2),low:.03,high:5.09},
 ...(windowOpen?[{name:'レストランの窓',ring:slab([11.28,-8.05],[13.22,15.98],.12),low:.1,high:6.5}]:[])
]
function planes(o){
 const n=o.ring.length,cx=o.ring.reduce((a,p)=>a+p[0],0)/n,cz=o.ring.reduce((a,p)=>a+p[1],0)/n
 const list=[[0,-1,0,o.low],[0,1,0,-o.high]]
 for(let i=0;i<n;i++){
  const a=o.ring[i],b=o.ring[(i+1)%n];let x=b[1]-a[1],z=a[0]-b[0];const l=Math.hypot(x,z);x/=l;z/=l
  let d=-(x*a[0]+z*a[1]);if(x*cx+z*cz+d>0){x=-x;z=-z;d=-d}
  list.push([x,0,z,d])
 }
 return list
}
// 三角形を開口の外側だけに切り分ける。面の向き・uv・棟番号は線形に保つ。
export function openShell(geometry){
 const p=geometry.attributes.position,q=geometry.attributes.uv,index=geometry.index.array
 const cut=openings.map(o=>({planes:planes(o),low:o.low,high:o.high,u0:Math.min(...o.ring.map(r=>r[0])),u1:Math.max(...o.ring.map(r=>r[0])),v0:Math.min(...o.ring.map(r=>r[1])),v1:Math.max(...o.ring.map(r=>r[1])),count:0}))
 const extra=[],keep=[];let next=p.count
 const vertex=i=>{const [u,v]=toLocal(p.getX(i),p.getZ(i));return [u,p.getY(i),v,q.getX(i),q.getY(i),i]}
 const add=v=>{if(v[5]>=0)return v[5];extra.push(v);v[5]=next;return next++}
 const split=(poly,n)=>{
  const out=[],inn=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],s=a[0]*n[0]+a[1]*n[1]+a[2]*n[2]+n[3],t=b[0]*n[0]+b[1]*n[1]+b[2]*n[2]+n[3]
   ;(s>0?out:inn).push(a)
   if(s>0!==t>0){const k=s/(s-t),m=[0,1,2,3,4].map(j=>a[j]+(b[j]-a[j])*k);m.push(-1);out.push(m);inn.push(m)}
  }
  return [out,inn]
 }
 const area=f=>{let s=0;for(let i=2;i<f.length;i++){const a=[0,1,2].map(j=>f[i-1][j]-f[0][j]),b=[0,1,2].map(j=>f[i][j]-f[0][j]);s+=Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])/2}return s}
 for(let j=0;j<index.length;j+=3){
  let list=[[vertex(index[j]),vertex(index[j+1]),vertex(index[j+2])]],changed=false
  for(const c of cut){
   const rest=[]
   for(const f of list){
    const y=f.map(a=>a[1]),u=f.map(a=>a[0]),v=f.map(a=>a[2])
    if(Math.min(...y)>=c.high||Math.max(...y)<=c.low||Math.min(...u)>c.u1||Math.max(...u)<c.u0||Math.min(...v)>c.v1||Math.max(...v)<c.v0){rest.push(f);continue}
    let part=f;const pieces=[]
    for(const n of c.planes){const [o,i]=split(part,n);if(o.length>2)pieces.push(o);part=i;if(part.length<3)break}
    if(part.length<3||area(part)<1e-6){rest.push(f);continue}
    c.count+=area(part);changed=true;rest.push(...pieces)
   }
   list=rest
  }
  if(!changed){keep.push(index[j],index[j+1],index[j+2]);continue}
  for(const f of list)for(let i=2;i<f.length;i++)keep.push(add(f[0]),add(f[i-1]),add(f[i]))
 }
 const n=next,xyz=new Float32Array(3*n),uv=new Float32Array(2*n)
 xyz.set(p.array);uv.set(q.array)
 for(const v of extra){const i=v[5];xyz[3*i]=X0+A*v[0]+B*v[2];xyz[3*i+1]=v[1];xyz[3*i+2]=Z0-B*v[0]+A*v[2];uv[2*i]=v[3];uv[2*i+1]=v[4]}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('venue',new T.BufferAttribute(new Uint8Array(n).fill(12),1))
 g.setIndex(n>65535?new T.Uint32BufferAttribute(keep,1):new T.Uint16BufferAttribute(keep,1));g.computeBoundingSphere()
 g.userData.removed=openings.map((o,i)=>[o.name,cut[i].count])
 return g
}
const vertexShader=`
attribute vec4 finish;
varying vec3 P,Q,N;
varying vec4 tone;
varying vec2 panel;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 Q=position;N=normal;panel=uv;tone=finish;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragmentShader=air+`
uniform float captureFloor;
uniform sampler2D grain,wood,printC13;
uniform vec4 landC13;
varying vec3 P,Q,N;
varying vec4 tone;
varying vec2 panel;
float rule(float x,float w){float d=max(fwidth(x),.0001);return (1.-smoothstep(w-d*.5,w+d*.5,abs(fract(x+.5)-.5)))*min(1.,2.*w/d);}
float swirl(vec2 p){
 float a=0.,s=.54;
 for(int i=0;i<4;i++){p=mat2(.8,.6,-.6,.8)*p*1.83+vec2(1.7,.6);p+=.52*sin(p.yx*1.27+float(i)*1.9);a+=s*sin(p.x+sin(p.y*1.3));s*=.53;}
 return a;
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-P),n=normalize(N+vec3(.00001));
 n=normalize(vec3(n.x*(${A.toFixed(7)})+n.z*(${B.toFixed(7)}),n.y,-n.x*(${B.toFixed(7)})+n.z*(${A.toFixed(7)})));
 if(dot(n,V)<0.)n=-n;
 float e=max(night,smoothstep(.12,.89,after)),k=floor(tone.w+.5),facing=abs(dot(n,V));
 vec3 base=tone.rgb/255.,rough=texture2D(grain,Q.xz*.71+Q.y*.43).rgb,c;
 float lam=.74+.22*abs(n.y)+.07*n.x,opacity=1.;
 vec2 face=abs(N.y)>.7?Q.xz:abs(N.x)>.7?Q.zy:Q.xy;
 if(k<.5){c=base*lam*(.93+.14*rough.r);}
 else if(k<1.5){
  vec3 g=texture2D(wood,face.yx*vec2(.19,.61)).rgb;
  float seam=rule(face.x/.19,.012);
  c=base*(.52+.72*g)*(1.-.42*seam)*lam*(Q.y>6.5?mix(1.02,.34,e):.94);
  if(Q.y>6.5)c+=vec3(.21,.062,.012)*exp(-abs(Q.z+8.)*.24)*mix(.35,1.,e);
 }
 else if(k<2.5){c=base*1.38;}
 else if(k<4.5||(k>5.5&&k<6.5)){
  vec4 t=texture2D(printC13,panel);
  if(t.a<.42)discard;
  c=t.rgb*base/max(t.a,.42);
  if(k<3.5)c*=1.12;
  else if(k<4.5)c*=Q.y<2.9&&Q.z>-9.9?vec3(1.02,.97,.88):vec3(1.04,.79,.55);
  else c*=1.62;
 }
 else if(k<5.5||(k>15.5&&k<16.5)){
  // 海流の投影。色域と粒立ちは写真、移動速度は静止画からは確定できず緩い流れに留める。
  vec2 q=vec2(panel.x-time*.045,panel.y);
  float f=swirl(q*vec2(.92,1.9)),h=swirl(q*vec2(2.7,6.2)+4.);
  float spark=smoothstep(.77,1.,h*.62+f*.46)*step(.42,fract(sin(dot(floor(q*vec2(27.,36.)),vec2(12.9898,78.233)))*43758.5453));
  c=base*(.62+.24*f+.09*h)*(k<6.?1.08:.72+.055*panel.y);
  c+=vec3(.55,.66,1.12)*spark*(k<6.?.55:.05)+vec3(.02,.05,.22);
  if(k>6.)c+=vec3(.06,.16,.42)*pow(max(0.,.5+.5*sin(panel.x*3.1+panel.y*.23+f)),3.)*smoothstep(1.,6.,panel.y)*.6;
  c*=.72+.28*facing;
 }
 else if(k<7.5){
  // 1本目のスロープ(u=7,v=-21)から見て東経170度が正面。日本が左上、豪州が左下に来る(145610)。
  float lon=fract(1.0853-panel.x),lat=panel.y;
  // 陸の継ぎ目と流れの継ぎ目が正面に出ないよう、陸は段を固定し、流れは経緯度でなく球面の座標で作る。
  float ground=textureLod(printC13,landC13.xy+vec2(lon,1.-lat)*landC13.zw,1.).r;
  vec3 m=normalize(Q-vec3(GLOBE));vec2 q=vec2(m.x*4.3+m.z*3.5,m.y*12.5+m.x*1.6-m.z*1.3);
  float w=swirl(q+.42*swirl(q*1.9)+vec2(time*.012,0.)),v=swirl(q*3.1+w*1.9);
  float veins=pow(1.-abs(sin(w*5.4+v*1.6)),4.),phase=w*17.+v*6.,thread=pow(.5+.5*sin(phase),3.)*(1.-smoothstep(.7,2.4,fwidth(phase)));
  c=mix(vec3(.045,.08,.40),vec3(.17,.33,.92),.5+.42*w)+vec3(.36,.52,.86)*veins*.62+vec3(.28,.34,.55)*thread*.55;
  c*=ground*(.55+.52*abs(dot(V,normalize(vec3(m.x*(${A.toFixed(7)})+m.z*(${B.toFixed(7)}),m.y,-m.x*(${B.toFixed(7)})+m.z*(${A.toFixed(7)}))))));c+=vec3(.012,.012,.03);
 }
 else if(k<8.5){
  vec2 q=vec2((panel.x-.5)*2.36,panel.y-.6);
  float glow=1.-smoothstep(.08,1.24,length(q));
  c=mix(vec3(1.18,.16,.022),vec3(1.62,.62,.13),glow)*mix(.92,1.28,e);
 }
 else if(k<9.5){
  float up=max(0.,n.y),gloss=pow(1.-facing,3.);
  float sheen=.82+.13*abs(n.x)+.2*up+.06*(rough.r-.5);
  c=base*sheen*1.1+vec3(.24,.105,.025)*gloss;
 }
 else if(k<10.5){c=vec3(1.62,.93,.42)*(.93+.07*sin(Q.x*1.4));}
 else if(k<11.5){
  vec3 r=reflect(-V,n);float s=.36+.42*abs(r.y)+.22*pow(max(0.,dot(r,normalize(vec3(.3,.8,.35)))),14.)*3.;
  c=base*s*(Q.y>TOPLINE&&Q.z>-9.9?mix(1.1,.42,e):1.02);
 }
 else if(k<12.5){
  float bubble=smoothstep(.84,.97,texture2D(grain,vec2(Q.z*6.1+Q.x*4.,Q.y*3.7-time*.03)).r);
  c=base*(.52+.5*facing)*(1.05+.18*sin(Q.y*9.))+bubble*vec3(.42,.38,.2);
 }
 else if(k<13.5){
  float f=pow(1.-facing,3.);c=mix(base*.42,vec3(.72,.82,1.)*.55,f);opacity=.05+.36*f;
 }
 else if(k<14.5){
  float row=floor(Q.z/.3),joint=max(rule(Q.z/.3,.012),rule((Q.x+mod(row,2.)*.45)/.9,.004));
  c=base*(.84+.2*rough.g)*(1.-.25*joint)*(1.-.09*rule(Q.z/.02,.24));
  c*=mix(1.05,.33,e);c+=vec3(.35,.085,.012)*exp(-max(0.,Q.z+8.)*.15)*mix(.2,1.,e);
 }
 else if(k<16.5){c=base*lam*(.93+.12*rough.r)*vec3(1.03,.96,.85);}
 else if(k<17.5){
  // 客席の卓と梁。板の継ぎ目のない木目。
  vec3 g=texture2D(wood,face.yx*vec2(.31,.83)).rgb;c=base*(.66+.52*g)*lam*1.04;
 }
 else{
  // 殻を残した窓。昼は外の明るさだけ、夜は室内を映す暗いガラス。
  float f=pow(1.-facing,3.);c=mix(base*(.86+.1*facing),vec3(.062,.052,.043)+vec3(.30,.21,.11)*f,e);
 }
 gl_FragColor=vec4(haze(c,P),opacity);
}`.replace('TOPLINE','6.5').replace('GLOBE',[globe[0],line(globe[1],rampA)+.82+1.13,globe[1]].map(v=>v.toFixed(4)).join())
export function installHall({meshes,light,renderer,mobile}){
 const sheet=printSheet(4096,mobile?.5:1)
 const print=new T.CanvasTexture(sheet.canvas);print.premultiplyAlpha=true // 式が不透明度で割るので、掛けて渡す
 print.anisotropy=Math.min(mobile?4:8,renderer?.capabilities?.getMaxAnisotropy?.()||4)
 print.generateMipmaps=true;print.minFilter=T.LinearMipmapLinearFilter
 // 固定の印刷面。GPUへ転送した後のCPU側画素は残さない。
 print.onUpdate=t=>{t.onUpdate=null;if(t.image?.getContext)t.image.width=t.image.height=1}
 const [lx,ly,lw,lh]=sheet.map.landmask
 const uniforms={...light.uniforms,printC13:{value:print},landC13:{value:new T.Vector4(lx,1-ly,lw,-lh)}}
 const shader=(glass=false)=>{const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide,transparent:glass,depthWrite:!glass});if(glass)m.forceSinglePass=true;return m}
 // 毎回同じ位置に葉書と品物を置く。初回の並びを維持し、他の入場者や前回の状態を引き継がない。
 let seed=29
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const zones={}
 for(const [key,name,make,glass] of [['plaza','太陽の広場の奥',plaza],['ocean','海流の展示室',ocean],['greetings','Greetings from Spain',greetings],['market','地上の売場と通り抜け',market],['dining','レストランとテラスカフェ',dining],['glazing','ガラスと展示球',glazing,true]]){
  const b=builder(T,sheet.map);make(b,mobile,rnd)
  const m=b.mesh(shader(glass),name)
  m.matrix.set(A,0,B,X0, 0,1,0,0, -B,0,A,Z0, 0,0,0,1);m.matrixAutoUpdate=false;m.updateMatrixWorld(true)
  m.userData.spain=key;if(glass)m.renderOrder=3
  zones[key]=m;meshes.push(m)
 }
 let shell,original,opened,hidden=[]
 // 外殻は kuroshio.js の常設メッシュ。近景がある間だけ開口後の形に差し替える。
 function connect(){
  const scene=zones.plaza.parent
  if(shell||!scene)return
  const part=scene.children.find(m=>m.name===shellName)
  if(!part?.geometry?.attributes?.position?.array)return
  shell=part;original=part.geometry;opened=openShell(original);part.geometry=opened
  const front=scene.children.find(m=>m.name===frontName)
  for(const m of front?.children||[]){
   const p=m.geometry?.parameters
   if(m.visible&&(m.name===sunName||(m.isMesh&&!m.isInstancedMesh&&p?.width===14.4&&p?.height===4.98))){m.visible=false;hidden.push(m)}
  }
 }
 function update(camera){
  connect()
  const p=camera.position,[u,v]=toLocal(p.x,p.z),y=p.y
  const near=v>-54&&v<20&&Math.abs(u)<13
  // 1本目の床下にいるか。橙色の通路はすべてこの下に入る。
  const under=u>.95&&y<line(v,rampA)-.3
  // 壁で見えない階は描かない。扉口と、下段へ抜ける開口の両側では隣も残す。
  zones.ocean.visible=near&&(v<-9.7?y>4.2&&(!under||v>-22):v<4&&y>8.2)
  zones.greetings.visible=v<-9.7&&near?under||(y<7.4&&v>-26):y<6&&v<22&&v>-60&&Math.abs(u)<42
  zones.market.visible=y<7&&(v>-16.8||!near)&&Math.hypot(u,v+2)<90
  zones.plaza.visible=!(near&&v<-13.6)
  // 客席は地上階で見る。床より上の広場と、奥の斜路からは描かない。外側の口の正面だけは、高い所と遠くからも中が見える。
  const [a,b]=dineFrom(u,v),front=a>21.5||(windowOpen&&u>13.3)
  zones.dining.visible=(y<6.6||(front&&!near))&&(v>-15.7||!near)&&Math.hypot(a-10,b-4)<(front?90:52)
  // 客席の内側からは、仕切りと幕の向こうの橙色の通路は見えない。
  if(y<6.6&&a>0&&a<21.5&&b>3.5&&u<13.3)zones.greetings.visible=false
  zones.glazing.visible=zones.ocean.visible||zones.market.visible||zones.dining.visible
 }
 function dispose(){
  if(shell){if(shell.geometry===opened)shell.geometry=original;opened.dispose()}
  for(const m of hidden)m.visible=true
  hidden=[];shell=original=opened=null
  print.onUpdate=null;print.dispose()
  if(print.image?.getContext)print.image.width=print.image.height=1
 }
 return {floor:level,update,dispose}
}
