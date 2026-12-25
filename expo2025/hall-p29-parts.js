// P29 国際機関館の館内専用。u=広場から見て右（西）、d=外壁の外面から奥、y=高さ。単位m。
// 原点と向きは model/sills.json のP29と同じ。隣の国連館・赤十字館と共通の躯体には触れない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const O=[86.77092,122.83518],N=[.2831188,-.9590849]
export const toWorld=(u,d)=>[O[0]+N[1]*u-N[0]*d,O[1]-N[0]*u-N[1]*d]
export const toLocal=(x,z)=>{const a=x-O[0],b=z-O[1];return [a*N[1]-b*N[0],-(a*N[0]+b*N[1])]}
const turn=([u,y,d])=>[N[1]*u-N[0]*d,y,-N[0]*u-N[1]*d]
// 仕上げの番号。uv.x に入れ、一つの材質で館内全体を描く。
export const K={paint:0,metal:1,floor:2,wood:3,deck:4,glow:5,sun:6,blue:7,band:8,west:9,cloth:10,solar:11,screen:12}
export const hex=v=>[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}

export function layer(){
 const pos=[],nor=[],col=[],uv=[],ix=[]
 function face(c,pts,kind=0,param=0,normals){
  if(typeof c==='number')c=hex(c)
  const at=pos.length/3
  let n
  if(!normals){
   // 五角形以上でも向きを一つに決める。退化した先頭の三角形は飛ばす。
   for(let i=2;i<pts.length;i++){
    n=cross(minus(pts[i-1],pts[0]),minus(pts[i],pts[0]))
    if(Math.hypot(...n)>1e-9)break
   }
   n=turn(unit(n))
  }
  for(let i=0;i<pts.length;i++){
   const [u,y,d]=pts[i],[x,z]=toWorld(u,d)
   pos.push(x,y,z);nor.push(...(normals?turn(normals[i]):n));col.push(...c)
   uv.push(kind,Array.isArray(param)?param[i]:param)
   if(i>1)ix.push(at,at+i-1,at+i)
  }
 }
 // 中心で指定する直方体。turnYは上から見た回転。
 function box(c,u,y,d,w,h,l,kind=0,param=0,turnY=0){
  const s=Math.sin(turnY),k=Math.cos(turnY)
  const p=(a,b,e)=>[u+k*a*w/2+s*e*l/2,y+b*h/2,d-s*a*w/2+k*e*l/2]
  face(c,[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],kind,param)
  face(c,[p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)],kind,param)
  face(c,[p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1)],kind,param)
  face(c,[p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1)],kind,param)
  face(c,[p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],kind,param)
  if(y-h/2>.03)face(c,[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],kind,param)
 }
 // 2点を結ぶ厚みのある壁。中心線を a→b で指定する。
 function wall(c,a,b,y0,y1,th,kind=0,param=0){
  const du=b[0]-a[0],dd=b[1]-a[1],L=Math.hypot(du,dd)
  box(c,(a[0]+b[0])/2,(y0+y1)/2,(a[1]+b[1])/2,L,y1-y0,th,kind,param,-Math.atan2(dd,du))
 }
 function rod(c,a,b,r,sides=8,kind=1,r2=r,param=0){
  const w=unit(minus(b,a)),s=unit(cross(w,Math.abs(w[1])>.9?[1,0,0]:[0,1,0])),t=cross(w,s)
  const ring=(p,r,i)=>{const q=i*2*Math.PI/sides,x=Math.cos(q),y=Math.sin(q);return [[0,1,2].map(j=>p[j]+r*(s[j]*x+t[j]*y)),[0,1,2].map(j=>s[j]*x+t[j]*y)]}
  for(let i=0;i<sides;i++){
   const [p,n]=ring(a,r,i),[q,m]=ring(a,r,i+1),[v]=ring(b,r2,i+1),[z]=ring(b,r2,i)
   face(c,[p,q,v,z],kind,param,[n,m,m,n])
  }
  if(r>.012)for(const [p,r0] of [[a,r],[b,r2]])if(r0>.012)face(c,Array.from({length:sides},(_,i)=>ring(p,r0,i)[0]),kind,param)
 }
 // 鉛直軸まわりの回転体。輪郭は [半径,高さ] の列。
 function lathe(c,[u,y,d],profile,from=0,to=2*Math.PI,steps=24,kind=0,param=0){
  for(let i=0;i<steps;i++)for(let j=1;j<profile.length;j++){
   const [r,h]=profile[j-1],[R,H]=profile[j]
   if(r<1e-5&&R<1e-5)continue
   const nn=unit([H-h,r-R]),A=from+(to-from)*i/steps,B=from+(to-from)*(i+1)/steps
   const p=(q,r,h)=>[u+r*Math.cos(q),y+h,d+r*Math.sin(q)],n=q=>[nn[0]*Math.cos(q),nn[1],nn[0]*Math.sin(q)]
   face(c,[p(A,r,h),p(B,r,h),p(B,R,H),p(A,R,H)],kind,param,[n(A),n(B),n(B),n(A)])
  }
 }
 // 平面図の多角形を水平面にする。
 function plate(c,points,y,kind=2,param=0){
  const flat=points.map(([u,d])=>new T.Vector2(u,d))
  for(const t of T.ShapeUtils.triangulateShape(flat,[]))face(c,t.map(i=>[points[i][0],y,points[i][1]]),kind,param,[[0,1,0],[0,1,0],[0,1,0]])
 }
 function quad(rect,pts,gain,x0=0,x1=1){
  // 左下、右下、右上、左上の順。rect は図版の [左,上,右,下]。
  const at=pos.length/3,[l,t,r,m]=rect,a=l+(r-l)*x0,b=l+(r-l)*x1
  const n=turn(unit(cross(minus(pts[1],pts[0]),minus(pts[3],pts[0]))))
  for(const [i,[s,v]] of [[a,m],[b,m],[b,t],[a,t]].entries()){
   const [x,z]=toWorld(pts[i][0],pts[i][2])
   pos.push(x,pts[i][1],z);nor.push(...n);col.push(...gain);uv.push(s,v)
  }
  ix.push(at,at+1,at+2,at,at+2,at+3)
 }
 // 印刷・映像の一枚。a は正面から見て左、b は右。cut は図版の横方向の使用範囲。
 const sheet=(rect,a,b,y0,y1,gain=[1,1,1],cut=[0,1])=>quad(rect,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],gain,...cut)
 const lay=(rect,pts,gain=[1,1,1])=>quad(rect,pts,gain)
 // 図版の内接円だけを使う円板。right は正面から見た右向き。
 function disc(rect,[u,y,d],right,r,gain=[1,1,1],steps=32){
  const at=pos.length/3,[l,t,m,b]=rect,n=turn([right[1],0,-right[0]]),put=(x,v)=>{
   const [X,Z]=toWorld(u+right[0]*x*r,d+right[1]*x*r)
   pos.push(X,y+v*r,Z);nor.push(...n);col.push(...gain);uv.push(l+(m-l)*(.5+x*.49),b+(t-b)*(.5+v*.49))
  }
  put(0,0)
  for(let i=0;i<=steps;i++){const q=i*2*Math.PI/steps;put(Math.cos(q),Math.sin(q));if(i)ix.push(at,at+i,at+i+1)}
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
  g.computeBoundingSphere()
  return g
 }
 return {face,box,wall,rod,lathe,plate,sheet,lay,disc,geometry,get count(){return ix.length/3}}
}

// 天井の灯具から決めた床面の明るさ。背の高い仕切りが遮る分を含む平面図を一度だけ計算する。
export const PLAN={u:35,d:0,size:26,cells:64,range:2.4}
export function planLight(lamps,walls){
 const {u:U,d:D,size,cells,range}=PLAN,data=new Uint8Array(cells*cells*4)
 const side=(p,q,u,d)=>(q[0]-p[0])*(d-p[1])-(q[1]-p[1])*(u-p[0])
 const crosses=(a,b,w)=>side(a,b,w[0],w[1])*side(a,b,w[2],w[3])<0&&side([w[0],w[1]],[w[2],w[3]],a[0],a[1])*side([w[0],w[1]],[w[2],w[3]],b[0],b[1])<0
 for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
  const p=[U+(i+.5)*size/cells,D+(j+.5)*size/cells],sum=[0,0,0]
  for(const [u,d,h,rgb] of lamps){
   const r2=(u-p[0])**2+(d-p[1])**2
   if(r2>64)continue
   let f=(h*h/(h*h+r2))**1.6
   if(f<.012)continue
   for(const w of walls)if(crosses(p,[u,d],w)){f*=.36;break}
   for(let k=0;k<3;k++)sum[k]+=rgb[k]*f
  }
  for(let k=0;k<3;k++)data[4*(j*cells+i)+k]=Math.min(255,255*Math.sqrt(Math.min(range,sum[k])/range))
  data[4*(j*cells+i)+3]=255
 }
 const t=new T.DataTexture(data,cells,cells,T.RGBAFormat)
 t.magFilter=t.minFilter=T.LinearFilter
 t.needsUpdate=true
 return t
}

const common=varying+air+`
uniform sampler2D plan;
uniform float captureFloor;
vec2 hallPoint(vec3 p){
 vec2 r=p.xz-vec2(86.77092,122.83518);
 return vec2(dot(r,vec2(-.9590849,-.2831188)),dot(r,vec2(-.2831188,.9590849)));
}
vec2 hallSide(vec3 n){return vec2(dot(n.xz,vec2(-.9590849,-.2831188)),dot(n.xz,vec2(-.2831188,.9590849)));}
float bay(float x,float a,float b){return smoothstep(a-1.4,a+.5,x)*(1.-smoothstep(b-.5,b+1.4,x));}
float grit(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float cloudy(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grit(i),grit(i+vec2(1.,0.)),f.x),mix(grit(i+vec2(0.,1.)),grit(i+vec2(1.,1.)),f.x),f.y);
}
// 灯具による平面の照度、面の向き、屋根近くの暗がり、開いた戸口からの外光。
vec3 roomLight(vec2 q,vec3 n,float on){
 vec3 e=texture2D(plan,(q+hallSide(n)*.32-vec2(${PLAN.u}.,${PLAN.d}.))/${PLAN.size}.).rgb;
 e*=e*${PLAN.range};
 float side=n.y>0.?mix(1.14,.84,n.y):mix(1.14,.5,-n.y);
 vec3 sum=(vec3(.098,.101,.108)+e*side)*mix(1.,.6,smoothstep(2.9,6.1,P.y));
 float door=max(bay(q.x,39.45,45.13),bay(q.x,51.46,57.14));
 sum+=vec3(.74,.82,.9)*(1.-on)*door*exp(-.41*max(0.,q.y-1.75))*(.34+.66*sat(n.y))*(1.-smoothstep(2.6,4.4,P.y));
 return sum;
}
`
export function bodyMaterial(light,plan){
 return new T.ShaderMaterial({uniforms:{...light.uniforms,plan:{value:plan}},vertexShader:vert,vertexColors:true,side:T.DoubleSide,fragmentShader:common+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,after);
  vec2 q=hallPoint(P);
  int kind=int(U.x+.5);
  float param=U.y;
  vec3 lamp=roomLight(q,n,on);
  vec3 c=col;
  float foot=max(fwidth(q.x)+fwidth(q.y),fwidth(P.y));
  float rim=pow(1.-sat(dot(n,eye)),4.);
  if(kind==5){gl_FragColor=vec4(haze(c,P),1.);return;}
  if(kind==6){
   // 太陽の球面照明。粒状の濃淡と、実写で白く飛ぶ左上・右下の活動域。
   vec3 o=(vec3(q.x,P.y,q.y)-vec3(36.73,1.7,12.95))/.75;
   float a=cloudy(o.zy*6.+o.x*3.),b=cloudy(o.zy*17.+a*2.),g=cloudy(o.xy*41.+o.z*23.);
   float hot=smoothstep(.55,.86,a*.72+b*.34);
   vec3 s=mix(vec3(.87,.27,.06),vec3(1.05,.55,.15),b*.7+g*.3);
   s=mix(s,vec3(1.27,1.03,.55),hot)*(.8+.26*sat(dot(n,eye)));
   gl_FragColor=vec4(haze(s,P),1.);return;
  }
  if(kind==7){
   float h=sat((P.y-.78)/2.1);
   vec3 s=mix(vec3(.36,.68,.97),vec3(.79,.95,1.05),smoothstep(.15,1.,h));
   gl_FragColor=vec4(haze(s,P),1.);return;
  }
  if(kind==8){
   // 横長画面。北半分は炉の部材の銀色、太陽の手前は地球の縁と青い光。
   float x=q.y,y=(P.y-1.5)/.82;
   float arc=.80-.021*(x-13.)*(x-13.)-.02*x;
   float line=exp(-abs(y-arc)*34.),halo=exp(-max(0.,y-arc)*8.)*step(arc,y);
   vec3 space=vec3(.012,.02,.045)+vec3(.05,.27,.72)*(line*1.25+halo*.52);
   space+=vec3(.08,.19,.35)*step(y,arc)*smoothstep(.55,.8,cloudy(vec2(x*7.,y*9.)));
   space+=vec3(.8)*step(.9965,grit(floor(vec2(x*46.,y*37.))))*step(arc+.06,y);
   float bend=x*1.25-y*1.1;
   float panel=abs(fract(bend)-.5);
   vec3 steel=mix(vec3(.32,.38,.42),vec3(.86,.9,.92),smoothstep(.08,.45,panel+.12*y));
   steel*=.62+.45*smoothstep(.012,.04,abs(panel-.47));
   steel*=.8+.28*smoothstep(.2,.8,cloudy(vec2(bend*3.,y*2.)));
   // 円筒の部材と、溶接光のような白い照り返し。
   vec2 hub=vec2(x-7.7,(y-.3)*.82);
   float r=length(hub),rib=abs(fract(r*7.5)-.5);
   steel=mix(steel,vec3(.17,.2,.24)+vec3(.62,.66,.68)*smoothstep(.12,.34,rib)*(.6+.4*sin(atan(hub.y,hub.x)*18.)),1.-smoothstep(.62,.66,r));
   steel+=vec3(.9,.96,1.)*(exp(-dot(hub+vec2(1.15,.02),hub+vec2(1.15,.02))*34.)+exp(-r*r*60.));
   gl_FragColor=vec4(haze(mix(steel*.92,space,smoothstep(9.2,10.4,x+.7*y)),P),1.);return;
  }
  if(kind==1){
   vec3 r=reflect(-eye,n);
   float bar=smoothstep(.55,.98,abs(r.y))*.34+.22*pow(sat(1.-abs(r.y)),6.);
   lamp=lamp*(.82+bar)+rim*.16*lamp;
  }else if(kind==2){
   float wide=1.-smoothstep(.02,.2,foot);
   c*=1.+param*(cloudy(q*1.7)+.6*cloudy(q*5.3)-.8)*wide+.03*(grit(floor(q*90.))-.5)*(1.-smoothstep(.004,.012,foot));
   lamp+=lamp*rim*.55;
  }else if(kind==3){
   vec2 w=vec2(q.x*3.+q.y*2.1,P.y*21.+q.x*7.);
   c*=.82+.3*cloudy(w)+.12*(cloudy(w*vec2(2.,6.))-.5)*(1.-smoothstep(.01,.05,foot));
  }else if(kind==4){
   // 折板の山と谷。小さく写る距離では平均の明るさへ寄せる。
   float wave=sin(q.x*20.944);
   c*=mix(1.,.72+.42*smoothstep(-.4,.5,wave),1.-smoothstep(.05,.17,foot));
   lamp*=1.7;
  }else if(kind==9){
   // 西と正面の褐色の壁。縦の割付と、胴縁の上下を照らす灯具の輪。
   float along=param;
   float joint=smoothstep(.004,.004+foot,abs(fract(along/1.2+.5)-.5)*1.2);
   c*=mix(1.,.86+.14*joint,1.-smoothstep(.02,.08,foot));
   float s=(fract(along/2.86)-.5)*2.86;
   float up=P.y-3.2;
   float cone=exp(-pow(abs(s)/(.52+.26*max(0.,4.6-P.y)),2.))*(1.-smoothstep(4.5,5.1,P.y))*smoothstep(1.,3.4,P.y);
   lamp+=vec3(.87,.63,.47)*(.95*cone+.1*exp(-up*up*.4));
  }else if(kind==10){
   c*=.86+.22*cloudy(vec2(q.x+q.y,P.y)*vec2(31.,5.));
  }else if(kind==11){
   vec2 g=vec2(q.y,P.y-.3)/.158,a=abs(fract(g)-.5);
   float cell=smoothstep(.47,.5,max(a.x,a.y)),wire=smoothstep(.46,.5,abs(fract(g.x*4.)-.5));
   c=mix(vec3(.022,.026,.043),vec3(.7,.72,.74),cell*(1.-smoothstep(.02,.07,foot)));
   c+=vec3(.05)*wire*(1.-smoothstep(.006,.02,foot));
   lamp+=rim*.7;
  }else if(kind==12){
   lamp=lamp*.6+rim*vec3(.62,.67,.72);
  }
  gl_FragColor=vec4(haze(c*lamp,P),1.);
 }`})
}
export function printMaterial(light,plan,sheet,lit){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms,plan:{value:plan},sheet:{value:sheet}},vertexShader:vert,vertexColors:true,side:T.DoubleSide,fragmentShader:common+`
 uniform sampler2D sheet;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 c=texture2D(sheet,U).rgb*col;
  ${lit?`vec3 n=normalize(toolNormal);
  if(dot(n,cameraPosition-P)<0.)n=-n;
  c*=roomLight(hallPoint(P),n,max(night,after))*1.05;`:''}
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
 m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2
 return m
}
// ITERの透ける映写幕。暗い画素は向こうが見え、明るい画素だけが浮く。col=[明るさ,幕の濃さ,-]
export function veilMaterial(light,sheet){
 return new T.ShaderMaterial({uniforms:{...light.uniforms,sheet:{value:sheet}},vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,fragmentShader:varying+air+`
 uniform sampler2D sheet;
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 c=texture2D(sheet,U).rgb*col.r;
  float v=max(c.r,max(c.g,c.b));
  gl_FragColor=vec4(haze(c+vec3(.018,.02,.026),P),clamp(col.g+.8*v,0.,.97));
 }`})
}
