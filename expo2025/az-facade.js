// C07。u は北の角から展示棟へ、v は西側の街路へ向かう。単位 m。
import * as T from './lib/three.module.min.js'
import {attachDetail,releaseChildren} from './detail-assets.js'
import {court,sculpture} from './az-court.js'
import {texture,releaseTexture} from './data.js'
import {cafe} from './az-cafe.js'
import {hall,glazing,lathe} from './az-hall.js'
import {air,vert,varying} from './light.js'
const X=69.757835,Z=-234.61142,s=-.98690190,b=-.16132155
const xyz=([u,y,v])=>[X+b*u+s*v,y,Z-s*u+b*v]
const local=([x,y,z])=>[(x-X)*b-(z-Z)*s,y,(x-X)*s+(z-Z)*b]
const screenOrigin=`
 vec2 point=P.xz-vec2(69.757835,-234.61142);
 float u=dot(point,vec2(-.16132155,.98690190)),v=dot(point,vec2(-.98690190,-.16132155));
`
const header=varying+air+`
 uniform float captureFloor;
 varying float part;
`
const vertexShader='attribute float kind; varying float part;\n'+vert.replace('U=uv;','U=uv;part=kind;')
class Parts{
 constructor(){this.p=[];this.uv=[];this.k=[];this.i=[]}
 face(k,pts,uvs){
  const a=this.p.length/3
  for(let i=0;i<pts.length;i++){
   this.p.push(...xyz(pts[i]));this.uv.push(...(uvs?.[i]||[0,0]));this.k.push(k)
  }
  this.i.push(a,a+1,a+2)
  if(pts.length===4)this.i.push(a,a+2,a+3)
 }
 box(k,x,y,z,w,h,d){
  const l=x-w/2,r=x+w/2,a=z-d/2,c=z+d/2,H=y+h
  const A=[l,y,a],B=[r,y,a],C=[r,y,c],D=[l,y,c],E=[l,H,a],F=[r,H,a],G=[r,H,c],H1=[l,H,c]
  for(const q of [[A,B,F,E],[B,C,G,F],[C,D,H1,G],[D,A,E,H1],[E,F,G,H1],[D,C,B,A]])this.face(k,q)
 }
 // 三角形データにない開口の見切縁や方立。部材の軸は局所座標のまま。
 beam(k,a,c,w,h=w){
  const x=new T.Vector3(...a),y=new T.Vector3(...c),f=y.clone().sub(x).normalize()
  const r=new T.Vector3(0,1,0)
  if(Math.abs(f.y)>.98)r.set(1,0,0)
  r.cross(f).normalize()
  const t=f.clone().cross(r)
  const ring=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>o.clone().addScaledVector(r,w*.5*i).addScaledVector(t,h*.5*j).toArray())
  const p=ring(x),q=ring(y)
  for(let i=0;i<4;i++){let j=(i+1)%4;this.face(k,[p[i],p[j],q[j],q[i]])}
  this.face(k,p);this.face(k,q)
 }
 mesh(name,mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setAttribute('kind',new T.Float32BufferAttribute(this.k,1))
  g.setIndex(this.i)
  const m=new T.Mesh(g,mat)
  m.name='C07 '+name;m.userData.group=4
  return m
 }
}
const material=(light,frag,more={})=>new T.ShaderMaterial({vertexShader,side:T.DoubleSide,uniforms:{...light.uniforms},fragmentShader:header+frag,...more})
// 実写の直交格子と45度格子を独立に刻む。厚さ方向に光線が横切る
// 各帯の幅を求める。反対側の格子は別の実座標にあり、穴越しに見える。
const weave=`
vec4 strips(vec2 p){return vec4(p,(p.x+p.y)*.70710678,(p.x-p.y)*.70710678);}
vec4 band(vec4 q,vec4 halfSpan,vec4 blur){
 vec4 d=abs(fract(q+.5)-.5);
 vec4 coverage=clamp(.5+(halfSpan-d)/blur,0.,1.);
 return mix(coverage,min(vec4(1.),halfSpan*2.),smoothstep(vec4(.26),vec4(.84),blur));
}
float unionBars(vec4 mask){
 vec4 gap=1.-mask;
 return 1.-gap.x*gap.y*gap.z*gap.w;
}
float coverage(vec3 V,vec3 n,out float edge,out float joint){
 // 正面点群を左右2枚で重ねたときの線の中心。単位は m。
 // 隣り合う板と中央の横線を境に、斜交材の位置が異なる。
 vec2 f=mod(U,vec2(4.,8.))*vec2(.22625,.225);
 float alt=mod(floor(U.x*.25),2.);
 f.x=mix(f.x,.905-f.x,alt);
 vec2 lines=(f-vec2(.243,-.004))/vec2(.235,.229);
 float x=f.x+step(.912,f.y)*.074;
 vec4 q=vec4(lines,vec2(x+f.y-mix(.187,.043,alt),x-f.y+mix(.073,.080,alt))/.325);
 vec2 distToEdge=min(f,vec2(.905,1.8)-f)/.229;
 vec2 gradient=vec2(1.-alt*2.,1.);
 vec4 blur=max(fwidth(strips(U))* .74,vec4(.0002));
 vec2 ux=dFdx(U)*gradient,uy=dFdy(U)*gradient;
 blur.zw=max((abs(strips(ux).zw)+abs(strips(uy).zw))*.74,vec2(.0002));
 vec3 dx=dFdx(P),dy=dFdy(P);
 vec3 along=cross(dy,n),up=cross(n,dx);
 vec2 slope=(ux*dot(V,along)+uy*dot(V,up))/max(1.e-10,dot(dx,along));
 // 正面からの約3cmの帯幅。裁断面は同じ板の表裏を結ぶ。
 vec4 halfSpan=vec4(.073,.073,.071,.071);
 vec4 depth=min(vec4(.4),abs(strips(slope))*(.0026/max(.014,abs(dot(n,V)))));
 vec4 m=band(q,halfSpan+depth,blur);
 float a=unionBars(m);
 edge=clamp(a-unionBars(band(q,halfSpan-depth,blur)),0.,1.);
 vec2 seam=distToEdge;
 float flange=1.-smoothstep(.079,.096,min(seam.x,seam.y));
 a=max(a,flange*(1.-smoothstep(.035,.32,max(blur.x,blur.y))));
 edge*=1.-flange;
 joint=(1.-smoothstep(.009,.021,min(seam.x,seam.y)))*(1.-smoothstep(.02,.086,max(blur.x,blur.y)));
 return a;
}
`
const lattice=weave+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 float edge,joint,a=coverage(eye,n,edge,joint);
 if(part>1.5){gl_FragColor=vec4(haze(mix(vec3(.29,.36,.43),vec3(.018,.023,.032),night),P),.32);return;}
 if(a<.007)discard;
 `+screenOrigin+`
 float side=abs(dot(n.xz,vec2(-.16132155,.98690190)));
 float shade=mix(1.,.835,smoothstep(.3,2.7,min(-v,13.79+v))*smoothstep(.04,1.,u)*(1.-smoothstep(18.,20.,u)));
 float bounce=.885+.115*smoothstep(0.,7.,P.y);
 // 日陰の格子は、日なたの舗装の約4割の明るさ。日なたでは白く光る。
 // 撮影者の違う昼の写真5枚（HETGALLERY 1・4枚目、Wikimedia Commons 2025-06-20 12:57、2025-08-31 12:51、2025-09-01）の比から決めた。
 vec3 day=vec3(.540,.547,.556)*shade*bounce+vec3(.86,.83,.76)*sat(dot(sun,n))*shade;
 // 撮影者5人の昼の写真で、格子の板は明るく、穴の奥は暗い（板と穴の明るさの比は約2〜5倍）
 // azInner 骨組の箱の裏側を見ている面。中は光が回らず、格子の穴から暗く見える
 float ribN=floor((u+.7)/2.8),ribM=ribN<.5?.55:.65+2.8*ribN,eyeU=dot(eye.xz,vec2(-.16132155,.98690190)),eyeV=dot(eye.xz,vec2(-.98690190,-.16132155));
 float azOut=u>19.?(u>28.?1.:-1.):sign(u-ribM),azAcross=step(.7,abs(dot(n.xz,vec2(-.16132155,.98690190)))),azInner=0.;
 if(part<.5)azInner=abs(n.y)>.7?step(eye.y,0.)*step(9.,P.y):mix(step(eyeV*(v>-6.9?1.:-1.),0.),step(eyeU*azOut,0.),azAcross);
 day*=mix(1.36,.42,azInner);
 day*=mix(1.,.90,smoothstep(1.4,3.,u)*(1.-smoothstep(18.5,19.4,u))*(part<.5?azAcross:.5)*smoothstep(.3,1.2,min(-v,13.79+v))); // 弧の奥の面は空から遠く、正面の約半分の明るさ
 // 夜景の照り返し。弧の天端と脚元で色が変わる。
 float glow=exp(-.42*abs(P.y-.7))+.31*exp(-.64*abs(P.y-10.2));
 float index=clamp(floor((u+1.)/2.8),0.,6.);
 vec3 tint=index<.5?vec3(.85,.73,.99):index<1.5?vec3(.8,.98,.46):index<2.5?vec3(.73,.73,1.):index<3.5?vec3(.35,.63,1.):index<4.5?vec3(1.,.66,.51):index<5.5?vec3(.84,.49,.92):vec3(.83,.87,.54);
 vec3 opposite=index<.5?vec3(.57,.85,.94):index<1.5?vec3(.94,.71,.98):index<2.5?vec3(.61,.83,.96):index<3.5?vec3(1.,.67,.65):index<4.5?vec3(.92,.69,.93):index<5.5?vec3(.88,.89,.64):vec3(.81,.85,.96);
 float spillA=exp(-.28*pow(abs(v+2.17),2.)-.26*pow(abs(P.y-6.32),2.));
 float spillB=exp(-.19*pow(abs(v+10.63),2.)-.097*pow(abs(P.y-3.84),2.));
 float high=exp(-.13*pow(abs(v+4.42),2.)-.23*pow(abs(P.y-9.37),2.));
 vec3 lamps=vec3(.151,.139,.164)+vec3(.98,.72,.41)*(.094+.94*glow);
 float arch=(1.-smoothstep(18.,20.,u))*smoothstep(.64,2.8,min(-v,13.79+v));
 float weight=smoothstep(.75,2.58,min(-v,13.79+v));
 vec3 spots=vec3(.169,.15,.162)+(.19+.34*glow+.15*side)*tint;
 spots+=vec3(.47,.51,.087)*(spillA+.53*spillB)+vec3(.457,.27,.122)*high;
 vec3 evening=mix(lamps,spots,arch);
 if(part>.5)evening=mix(lamps,mix(tint,opposite,smoothstep(-8.,-4.,v))*(.89+.167*glow+.25*spillA+.18*high)+.124,weight);
 // 夜、外側の格子そのものは照らされず灰色に沈む。暖かい灯りは柱の列と正面の両端だけ（HETGALLERY 25・28枚目、Wikimedia Commons 2025-06-18 19:35）。
 float dimFront=(1.-smoothstep(.30,.60,u))*smoothstep(1.0,1.7,min(-v,13.79+v)),dimShop=smoothstep(19.75,20.15,u);
 if(part<.5)evening=mix(evening,vec3(.118,.114,.113)+vec3(.10,.072,.040)*exp(-.55*max(P.y,0.)),max(dimFront,dimShop));
 vec3 color=mix(day,evening,max(after,night));
 float rim=pow(1.-abs(dot(n,eye)),4.);
 color=(color+.07*rim)*(1.-.25*joint-.27*edge);
 gl_FragColor=vec4(haze(color,P),a);
}`
const cast=weave+`
void main(){
 float edge,joint;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 float a=coverage(sun,n,edge,joint);
 if(part>1.5||a<.5)discard;
 gl_FragColor=vec4(1.);
}`
// 近影でも同じ穴を使う。4区画が外れた時に影の参照も外す。
function screens(light,meshes,panels){
 const mat=material(light,lattice,{transparent:true,depthWrite:false,forceSinglePass:true})
 const cutout=material(light,cast,{allowOverride:false})
 const shadow=[]
 for(const [key,g] of panels){
  const m=g.mesh('透かし '+key,mat)
  meshes.push(m)
  const item={m,mat,cutout}
  light.cutouts.push(item);shadow.push(item)
 }
 mat.addEventListener('dispose',function cleanup(){
  mat.removeEventListener('dispose',cleanup)
  for(const item of shadow){
   const i=light.cutouts.indexOf(item)
   if(i!==-1)light.cutouts.splice(i,1)
  }
  cutout.dispose()
 })
}
const frameShader=`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),V=normalize(cameraPosition-P);
 float power=max(after,night),spec=pow(sat(dot(reflect(-V,n),sun)),32.);
 vec3 day=vec3(.575,.594,.622)*(.62+.88*sat(dot(sun,n)));
 vec3 dark=vec3(.23,.174,.125);
 if(part<.5){day*=.8;dark*=.5;}
 else if(part<1.5){day*=1.18;dark=vec3(.59,.547,.565);if(P.y>10.5&&dot(P.xz-vec2(69.757835,-234.61142),vec2(-.16132155,.9869019))>19.9)dark=vec3(.155,.150,.150);} // 店の側の窓の上の帯も、格子と一緒に夜は沈む
 else if(part<2.5){day=vec3(.105,.113,.128);dark=vec3(.061,.058,.054);}
 else if(part<3.5){day=vec3(.262,.283,.321);dark=vec3(.053,.066,.093);}
 else if(part<4.5){day=vec3(1.,1.01,1.02)+.1*sat(dot(sun,n));dark=vec3(1.44,1.54,1.76);}
 else if(part<5.5){day=vec3(.89,.86,.76);dark=vec3(2.,1.57,.87);}
 else if(part<6.5){day=vec3(.345,.36,.39);dark=vec3(.125,.109,.099);}
 else if(part<7.5){day=vec3(.2,.244,.295);dark=vec3(.027,.042,.068);}
 else {day=vec3(.76,.052,.054);dark=vec3(.38,.018,.009);}
 gl_FragColor=vec4(haze(mix(day,dark,power)+(.14*spec+.064*pow(1.-sat(dot(V,n)),4.))*(1.-.6*power),P),1.);
}`
const left=[0,3.1,5.9,8.7,11.5,14.3,17.1,19.733,37.413]
const right=[1.1,3.8,6.6,9.4,12.2,15,17.8,20.183,37.834]
function structure(frame){
 for(let i=0;i<7;i++){
  const l=left[i],r=right[i],cx=(r+l)/2,x=i?cx:.75
  // 脚は3-4-1の座標を踏襲。柱芯から外板まで空間を残す。
  for(const z of [-.725,-12.995]){
   const center=i||z> -2?x:.81
   frame.box(1,center,.39,z,.273,10.98,.273)
   frame.box(2,center,.112,z,.39,.038,.39)
   frame.box(1,center,.369,z,.372,.026,.372)
   for(const a of [l+.043,r-.043])for(const b of [z-.13,z+.13])frame.box(0,a,.393,b,.043,11.64,.041)
  }
  for(const z of [-.028,-13.762])for(const a of [l+.024,r-.024])frame.box(1,a,.39,z,.039,11.66,.039)
  for(const y of [10.9,11.89])frame.box(1,cx,y,-6.895,.107,.095,13.58)
  const end=left[i+1],mid=(end+r)*.5,w=end-r
  for(let j=0;j<=11;j++)frame.box(1,mid,11.277,-3.6-6.59*j/11,w,.05,.043)
  for(const z of [-2.12,-11.67]){
   frame.box(2,mid,10.536,z,.184,.015,.184)
   frame.box(5,mid,10.528,z,.121,.011,.121)
  }
  for(const z of [-.66,-13.13]){
   for(const h of [6.896,7.19])frame.box(1,mid,h,z,w,.035,.189)
   for(const a of [r+.17,end-.17])frame.box(1,a,6.935,z,.043,.252,.203)
  }
  for(const dir of [-1,1])frame.beam(0,[mid-dir*w*.49,11.26,-3.6],[mid+dir*w*.49,11.26,-10.19],.012)
 }
}

// 館名の字を手前へ厚くし、輪郭の縁から黒い側面を作る。
function deepLetters(frame,letters,depth=.10){
 const name=p=>p.map(x=>Math.round(x*1000)).join(),edges=new Map(),out=(p,w)=>[p[0]+w[0]*depth,p[1],p[2]+w[1]*depth]
 for(const [a,w] of letters){
  frame.face(4,a.map(p=>out(p,w)))
  for(let i=0;i<3;i++){
   const p=a[i],q=a[(i+1)%3],k=[name(p),name(q)].sort().join('|')
   edges.set(k,edges.has(k)?null:[p,q,w])
  }
 }
 for(const e of edges.values())if(e)frame.face(2,[e[0],e[1],out(e[1],e[2]),out(e[0],e[2])])
}
// 3-4-1 の三角形から曲線を拾い、見込みは鉛直投影せず弧長で展開する。
function splitShell(base,panels,frame,pools,curve){
 const g=base.geometry,idx=g.index.array,p=g.attributes.position
 if(idx.length!==8680*3||p.count!==10608)return
 const pts=Array.from({length:p.count},(_,j)=>local([p.getX(j),p.getY(j),p.getZ(j)]))
 const letters=[],keep=[],runs=Array.from({length:10},()=>[])
 function panel(k){
  if(!panels.has(k))panels.set(k,new Parts())
  return panels.get(k)
 }
 for(let j=0;j<idx.length;j+=3){
  const t=j/3,tri=[idx[j],idx[j+1],idx[j+2]],a=tri.map(k=>pts[k])
  // 低い二つの水盤、建屋、館名の立体文字はスクリーンから区別。
  if(t<134||t>=4694&&t<4724){
   if(![0,1,4,5,6,7,8,9,12,13,14,15,68,69,124,125,126,127,130,131,132,133].includes(t))keep.push(...tri)
   continue
  }
  if(t<294||t>=4530&&t<4694){pools.push(a);continue}
  const [x,y,z]=[0,1,2].map(i=>Math.min(a[0][i],a[1][i],a[2][i]))
  const [r,h,v]=[0,1,2].map(i=>Math.max(a[0][i],a[1][i],a[2][i]))
  if(y>9.8&&(x<-.01||v>.01||r>37.84)){
   const way=x<-.046&&r<-.046?[-1,0]:z>.046?[0,1]:x>37.877?[1,0]:null
   if(way)letters.push([a,way]);else frame.face(2,a)
   continue
  }
  const dx=r-x,dy=h-y,dz=v-z
  if(h<.4){
   if(y>.385)panel('脚の底').face(0,a,a.map(([U,,V])=>[U/.22,-V/.22]))
   else frame.face(1,a)
   continue
  }
  const end=left.findIndex((u,i)=>dx>.006&&x>=u-.004&&r<=right[i]+.004)
  const across=x>25&&Math.abs(z+.419)<.003&&Math.abs(v)<.003
  if(dy>.001&&((end>=0&&dz>.001&&h<9.9)||(across&&dx>.001&&h<7.1))){
   runs[across?9:end].push(a);continue
  }
  // 建屋の外装下地と、幕板内の横架材を格子と混同しない。
  if((dx<.003&&x<19.74)||(dx<.003&&x>37.82)||(dz<.003&&(z< -13.78||z>-.01))||
      (dy<.003&&(y>12||Math.abs(y-10.106)<.004))||x>37.84){
   if(dx<.003){
    panel('横断'+(Math.round(x*10)/10)).face(0,a,a.map(([,H,V])=>[(-V-.078)*4/.905,(11.93-H)*8/1.8]))
   }else if(dz<.003){
    const l=left.findIndex((u,i)=>x>=u-.004&&r<=right[i]+.004&&i<7)
    const baseU=l<0?20.25:l===0?.13:left[l]-.094
    panel(z< -1?'東':'西').face(0,a,a.map(([U,H])=>[(U-baseU)*4/.905,(11.964-H)*8/1.8]))
   }else panel('水平').face(0,a,a.map(([U,,V])=>[U/.22,-V/.22]))
   continue
  }
  // 二重になっていた外壁面は建屋の輪郭だけを使用する。
  if((Math.abs(x-20.183)<.003&&dx<.003||Math.abs(x-37.413)<.003&&dx<.003||
      (Math.abs(z+.42)<.003||Math.abs(z+13.37)<.003)&&dz<.003))continue
  if(dy<.003&&y>11.32&&y<11.38&&z> -10.31&&v< -3.47){
   if(y>11.35)panel('天窓').face(2,a)
   continue
  }
  frame.face(y>6.4&&h<7.52?1:6,a)
 }
 for(let k=0;k<runs.length;k++){
  const line=runs[k],axis=k===9?0:2
  const seq=line.flat().map(p=>[p[axis],p[1]]).sort((a,b)=>a[0]-b[0])
  const path=[]
  for(const [a,y] of seq){
   const last=path.at(-1),delta=last?Math.hypot(a-last[0],y-last[1]):0
   if(last&&delta<.003)continue
   path.push([a,y,(last?.[2]||0)+delta])
  }
  if(k===9)curve.push(...path)
  const L=k===9?-.419:left[k],R=k===9?0:right[k]
  const at=(d,y,a)=>k===9?[d,y,a]:[a,y,d]
  const cols=Math.round((R-L)/.221)
  for(let j=1;j<path.length;j++){
   const [a,h,t]=path[j-1],[c,g,f]=path[j]
   const P=[at(a,h,L),at(c,g,L),at(c,g,R),at(a,h,R)]
   panel('弧'+k).face(1,P,[[0,t/.22],[0,f/.22],[cols,f/.22],[cols,t/.22]])
   for(const pos of [L+.012,R-.012])frame.beam(1,at(a,h,pos),at(c,g,pos),.036,.044)
   const nx=(h-g)/(f-t),ny=(c-a)/(f-t)
   for(const pos of [L+.095,R-.095]){
    frame.beam(0,at(a+nx*.115,h+ny*.115,pos),at(c+nx*.115,g+ny*.115,pos),.061,.073)
   }
  }
 }
 deepLetters(frame,letters)
 g.setIndex(keep)
 return runs.map(line=>line.length)
}
export function azFacade(meshes,light,ring,renderer,ground){
 const base=meshes.find(m=>m.userData.label==='3-4-1')
 if(!base||meshes.some(m=>m.name==='C07 骨組・館名'))return
 const frame=new Parts(),panels=new Map()
 const pools=[],curve=[],arcs=splitShell(base,panels,frame,pools,curve)
 if(!arcs)return
 structure(frame)
 // 上階の窓と同じ面に屋根まで延びていた旧外板は、窓上の帯だけを残す。
 for(const x of [20.183,37.413])frame.box(1,x,11.07,-6.896,.023,.994,12.96)
 for(const z of [-.42,-13.37])frame.box(1,28.798,11.07,z,17.23,.994,.023)
 const context={Parts,material,light,xyz,local,ring,curve,ground}
 const glass=glazing(context,frame)
 const m=frame.mesh('骨組・館名',material(light,frameShader))
 m.userData.arcs=arcs
 const yard=court(context,pools)
 meshes.push(m,yard,glass)
 screens(light,meshes,panels)
 const faces=meshes.filter(m=>/^C07 透かし (東|西)$/.test(m.name))
 let prev,request,reflection,interior,upper,teaJob,tea,figures,figureJob
 // 七像は正面の広場やリングの上からも見える。館内とは別に、遠くから読み込む。
 function dropFigures(){
  if(!figures)return
  figures.abort();figures=null;reflection=null;figureJob=undefined;meshes.azFine=undefined
  releaseChildren(yard,renderer)
 }
 function dropTea(){
  if(!tea)return
  tea.abort();tea=null
  releaseTexture('az-tea',teaJob)
  interior.material.uniforms.teaPrint.value=null
  teaJob=meshes.azTea=undefined
 }
 function dropUpper(){
  if(!upper)return
  releaseChildren(interior,renderer)
  upper=null
 }
 function drop(){
  if(!request)return
  request.abort();request=null
  dropUpper();dropTea();interior=null
  releaseChildren(m,renderer)
  meshes.azReady=figureJob
 }
 m.geometry.addEventListener('dispose',()=>{drop();dropFigures()})
 meshes.azView=(pos,seconds=0)=>{
  const v=(pos.x-X)*s+(pos.z-Z)*b
  const u=(pos.x-X)*b-(pos.z-Z)*s
  const d=Math.hypot(Math.max(-u,u-37.83,0),Math.max(0,v,-13.79-v),Math.max(0,pos.y-12))
  if(!figures&&d<95){
   figures=new AbortController()
   const signal=figures.signal
   meshes.azReady=figureJob=sculpture({...context,signal}).then(part=>{
    if(!part)return
    if(signal.aborted){part.geometry.dispose();part.material.dispose();return}
    reflection=part
    attachDetail(yard,part)
    light.refresh()
    return meshes.azFine=part.azView(pos,seconds,d<13&&pos.y<8&&u<29)
   }).catch(e=>{if(!signal.aborted)console.warn('C07 七像',e)})
  }else if(figures&&d>105)dropFigures()
  if(!request&&d<32){
   request=new AbortController()
   const signal=request.signal
   const inside=hall({...context,signal})
   interior=inside.mesh
   attachDetail(m,interior)
   meshes.azReady=Promise.all([figureJob,inside.ready])
  }else if(request&&d>40)drop()
  if(request){
   const range=Math.hypot(Math.max(25.55-u,u-37.42,0),Math.max(v+.42,-7.79-v,0),Math.max(7.23-pos.y,pos.y-10.16,0))
   const canSee=pos.y>5.25||v>-.36||u>37.2
   const menu=Math.hypot(u-31.245,v+1.364,pos.y-1.11)
   if(range<12&&canSee&&!upper){
    upper=cafe(context,lathe,interior.material.uniforms.teaPrint)
    attachDetail(interior,upper)
   }
   if(range>18||!canSee)dropUpper()
   if(!tea&&(upper||menu<7.1)){
    const token=(tea=new AbortController()).signal
    teaJob=texture('az-tea',false,token)
    meshes.azTea=teaJob.then(t=>{
     if(!token.aborted)interior.material.uniforms.teaPrint.value=t
    }).catch(e=>{if(!token.aborted)console.warn('C07 喫茶の文字',e)})
   }
   if(!upper&&menu>10.1)dropTea()
  }
  if(reflection)meshes.azFine=reflection.azView(pos,seconds,d<13&&pos.y<8&&u<29)
  const side=v>0?1:v< -13.79?-1:0
  if(side!==prev){
   for(const m of faces)m.renderOrder=m.name.endsWith('西')?side:-side
   prev=side
  }
 }
}
