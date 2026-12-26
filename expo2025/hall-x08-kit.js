// X08 の内装部品。材の種類は uv.x、向きや個体差は uv.y に入れ、館ごとに1材質で描く。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

// 材の番号
export const K={plaster:0,floor:1,concrete:2,siding:3,timber:4,ply:5,stage:6,curtain:7,veneer:8,velvet:9,steel:10,lamp:11,rib:12,black:13,panel:14,boards:15,cedar:16,slab:17,frost:18,sash:19,aged:20,cove:21,red:22,gravel:23,shade:24,deck:25}

// (u,y,d) で面を貯め、世界座標の形状にする。
export function builder(place){
 const pos=[],col=[],uv=[],ix=[]
 function face(k,c,points,m=0){
  const j=pos.length/3
  for(const [u,y,d] of points){pos.push(...place(u,y,d));col.push(...c);uv.push(k,m)}
  for(let i=2;i<points.length;i++)ix.push(j,j+i-1,j+i)
 }
 // skip には作らない面を u/U・y/Y・d/D（小文字は小さい側）で渡す。
 function box(k,c,a,b,y,t,e,f,m=0,skip=''){
  if(b<=a||t<=y||f<=e)return
  const has=s=>!skip.includes(s)
  if(has('u'))face(k,c,[[a,y,e],[a,y,f],[a,t,f],[a,t,e]],m)
  if(has('U'))face(k,c,[[b,y,e],[b,y,f],[b,t,f],[b,t,e]],m)
  if(has('d'))face(k,c,[[a,y,e],[b,y,e],[b,t,e],[a,t,e]],m)
  if(has('D'))face(k,c,[[a,y,f],[b,y,f],[b,t,f],[a,t,f]],m)
  if(has('y'))face(k,c,[[a,y,e],[b,y,e],[b,y,f],[a,y,f]],m)
  if(has('Y'))face(k,c,[[a,t,e],[b,t,e],[b,t,f],[a,t,f]],m)
 }
 // 斜めの角材。w は水平の幅、h は軸に直交する丈。
 function beam(k,c,p,q,w,h,m=0){
  const v=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
  const s=(Math.abs(v.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).cross(v).normalize().multiplyScalar(w/2)
  const t=v.clone().cross(s).normalize().multiplyScalar(h/2)
  const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*s.x+b*t.x,a*s.y+b*t.y,a*s.z+b*t.z])
  const at=(o,a)=>[o[0]+a[0],o[1]+a[1],o[2]+a[2]]
  for(let i=0;i<4;i++){const j=(i+1)%4;face(k,c,[at(p,r[i]),at(p,r[j]),at(q,r[j]),at(q,r[i])],m)}
  face(k,c,r.map(a=>at(p,a)),m);face(k,c,r.map(a=>at(q,a)),m)
 }
 function tube(k,c,p,q,r,n=8,s=r,m=0,cap=true){
  const v=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
  const a=(Math.abs(v.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).cross(v).normalize(),b=v.clone().cross(a)
  const ring=(o,l)=>Array.from({length:n},(_,i)=>{const f=2*Math.PI*i/n,x=Math.cos(f)*l,y=Math.sin(f)*l;return [o[0]+a.x*x+b.x*y,o[1]+a.y*x+b.y*y,o[2]+a.z*x+b.z*y]})
  const A=ring(p,r),B=ring(q,s)
  for(let i=0;i<n;i++){const j=(i+1)%n;face(k,c,[A[i],A[j],B[j],B[i]],m)}
  if(cap){if(r>.001)face(k,c,A,m);if(s>.001)face(k,c,B,m)}
 }
 // 開口のある壁。axis 0 は u 一定、1 は d 一定。holes は [左,右,下,上]。
 function wall(k,c,axis,v,a,b,y,t,holes=[],m=0){
  const at=(h,z)=>axis?[h,z,v]:[v,z,h]
  const X=[...new Set([a,b,...holes.flatMap(h=>[h[0],h[1]])])].filter(x=>x>=a&&x<=b).sort((p,q)=>p-q)
  for(let i=0;i<X.length-1;i++){
   const mid=(X[i]+X[i+1])/2
   const cuts=holes.filter(h=>mid>h[0]&&mid<h[1]).map(h=>[h[2],h[3]]).sort((p,q)=>p[0]-q[0])
   let from=y
   for(const [l,h] of [...cuts,[t,t]]){
    if(l>from)face(k,c,[at(X[i],from),at(X[i+1],from),at(X[i+1],l),at(X[i],l)],m)
    from=Math.max(from,h)
   }
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {face,box,beam,tube,wall,geometry,get faces(){return ix.length/3}}
}

// 展示面用。uv は図版の正規化座標、色は [種類,明るさ,ゆがみ止め]。
export function plates(place){
 const pos=[],col=[],uv=[],ix=[]
 return {
  // p0 左下、p1 右下、p2 右上、p3 左上。r=[x,y,w,h] は図版上の画素。
  add(kind,points,[x,y,w,h],size=2048){
   const j=pos.length/3
   const t=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]]
   points.forEach((p,i)=>{pos.push(...place(...p));col.push(kind,1,1);uv.push(t[i][0]/size,t[i][1]/size)})
   ix.push(j,j+1,j+2,j,j+2,j+3)
  },
  geometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
   return g
  }
 }
}

// 本館の座標と、部屋ごとの光。show = 客席灯, LEDの明るさ, スポット, 場面。
export const room=`
uniform float captureFloor;
uniform vec4 show;
uniform vec3 screenTint;
float hash(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float value(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float cloudy(vec2 p){return .5*value(p)+.3*value(p*2.17+7.3)+.2*value(p*4.9+2.1);}
vec3 toHall(vec3 p){vec2 q=p.xz-vec2(-44.06928635,23.44045448);return vec3(.250731897*q.x-.968056566*q.y,p.y,.968056566*q.x+.250731897*q.y);}
vec3 dirHall(vec3 n){return vec3(.250731897*n.x-.968056566*n.z,n.y,.968056566*n.x+.250731897*n.z);}
float bright(){return max(night,after);}
bool inTheatre(vec3 q){return q.x>15.98&&q.x<41.7&&q.z<-9.1&&q.z>-19.2&&q.y>.2;}
// 屋外に面した部材。庭の順光と夜の会場灯。
vec3 outdoors(vec3 n){
 float d=bright();
 vec3 day=mix(vec3(.74,.77,.80)*(.62+.24*n.y)+vec3(1.,.95,.86)*.72*sat(dot(n,sun)),vec3(.44,.31,.27)*(.8+.2*n.y),dusk);
 return mix(day,vec3(.085,.078,.07),d);
}
// 独立した森の集会所。三方の硝子から回る空の光と、夜は梁下の線状灯。
bool inForest(vec3 q){return q.x>34.&&q.z>-8.||q.x>30.&&dot(q.xz,vec2(-0.89783,0.44035))<-25.811&&dot(q.xz,vec2(-0.44035,-0.89783))<-15.133;}
// 集会所の軸。x は南、z は西向き。本館とは約26度ずれる。
vec3 toForest(vec3 p){return vec3(.20116688*p.x+.97955699*p.z,p.y,.20116688*p.z-.97955699*p.x);}
vec3 forest(vec3 n){
 vec3 day=mix(vec3(.60,.66,.70)*(.56+.16*n.y+.10*abs(n.z))+vec3(.13,.115,.09),vec3(.38,.27,.22)*(.75+.2*n.y),dusk);
 return mix(day,vec3(1.,.84,.60)*(.20+.07*n.y),bright());
}
vec3 interior(vec3 q,vec3 n){
 float d=bright();
 if(inForest(q))return forest(n);
 if(inTheatre(q)){
  // 天井の線状灯三本と、左右の幕の上端を舐める間接光。
  vec3 warm=vec3(1.,.80,.56),E=vec3(.011,.011,.013);
  float bars=0.;
  for(int i=0;i<3;i++){
   vec3 v=vec3(22.5+4.1*float(i),7.86,clamp(q.z,-17.1,-10.9))-q;float r=dot(v,v)+.35;
   bars+=(.30+.70*sat(dot(n,v/sqrt(r))))*2.3/(r+2.2);
  }
  float side=min(q.z+19.,-9.25-q.z);
  float wash=exp(-max(0.,8.12-q.y)*1.05)*exp(-side*1.5);
  E+=show.x*warm*(.17+.05*n.y+bars*1.35+1.5*wash);
  vec3 v=vec3(41.,4.69,-14.)-q;float r=dot(v,v)+5.;v/=sqrt(r);
  float facing=.22+.78*sat(dot(n,v));
  E+=screenTint*show.y*facing*(14./r)*sat(v.x*1.4+.12);
  vec2 s=q.xz-vec2(36.95,-14.);
  E+=vec3(1.,.95,.86)*show.z*exp(-pow(length(s)/1.12,4.))*(.24+.76*sat(n.y+.25))*sat((4.2-q.y)*.5);
  // 通路の段鼻を照らす足元灯
  float rowLight=exp(-14.*abs(fract((q.x-20.91)/1.024+.5)-.5)*1.024);
  float end=exp(-5.*abs(q.z+17.75))+exp(-5.*abs(q.z+10.58));
  E+=vec3(1.,.93,.80)*.16*rowLight*end*step(20.4,q.x)*step(q.x,33.6)*step(abs(n.x)+.0,.98);
  return E;
 }
 // 縁側は吊り灯だけの落ち着いた明るさ。
 if(q.x<3.42&&q.y>4.2){
  float z=(fract((q.z+1.6)/1.82+.5)-.5)*1.82;
  vec3 v=vec3(1.95-q.x,7.2-q.y,-z);float r=dot(v,v)+.12;
  vec3 E=vec3(1.,.79,.52)*(.16+.55*sat(dot(n,v/sqrt(r)))+.12)/(1.+r*.62)*1.55+vec3(.10,.095,.09);
  float win=exp(-abs(q.z)*.32)+.5*exp(-max(0.,q.x-.6)*.9);
  return E+mix(vec3(.62,.70,.78),vec3(.012,.014,.022),d)*win*(.36+.18*abs(n.z));
 }
 float hi=step(8.4,q.y);
 vec3 E=vec3(1.,.955,.88)*(.50+.055*n.y);
 // 線状灯の列。天井の直下と壁の上端が明るい。
 float top=mix(7.94,12.05,hi);
 E+=vec3(1.,.93,.82)*.16*exp(-max(0.,top-q.y)*.85)*(1.-abs(n.y));
 if(q.y<4.3)E*=.42;
 float north=exp(-max(0.,13.1-q.x)*.33)*smoothstep(-13.,-9.,q.z);
 E+=mix(mix(vec3(.60,.68,.74),vec3(.62,.38,.24),dusk),vec3(.01,.012,.02),d)*north*(.42+.2*n.y);
 // 入隅の陰り
 float base=mix(mix(4.39,.05,step(q.y,4.2)),8.54,hi);
 E*=1.-.30*exp(-abs(q.y-base)*7.)*(1.-abs(n.y));
 E*=1.-.20*exp(-abs(top-q.y)*6.)*(1.-abs(n.y));
 return E;
}
`

const surface=`
// 長さ方向 p.y、幅方向 p.x の板張り。継手を千鳥にし、遠くでは目地だけ静かに消す。
vec4 plank(vec2 p,float w,float l,float seed){
 float i=floor(p.x/w),o=hash(vec2(i,seed))*l,s=floor((p.y+o)/l);
 float a=abs(fract(p.x/w)-.5)*w,b=abs(fract((p.y+o)/l)-.5)*l;
 float fw=fwidth(p.x)+fwidth(p.y)*.25+.0005;
 float joint=smoothstep(w*.5-.0025-fw,w*.5-.0008,a)+smoothstep(l*.5-.0025-fw,l*.5-.0008,b);
 float fade=1.-smoothstep(.012,.05,fw);
 return vec4(hash(vec2(i+3.,s+seed)),sat(joint)*fade,hash(vec2(s*7.+seed,i)),fade);
}
float grain(vec2 p,float seed,float fade){
 float g=value(vec2(p.x*85.+seed*31.,p.y*2.3))*.6+value(vec2(p.x*210.,p.y*5.+seed*9.))*.4;
 float ring=.5+.5*sin((p.x*9.+.9*value(vec2(p.y*.7,seed*13.+p.x*1.5)))*17.);
 return mix(.5,.62*g+.38*ring,fade);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 vec3 q=toHall(P),m=dirHall(n),c=col;
 int k=int(U.x+.5);
 float g=0.,rough=8.,fade=1.;
 vec3 glow=vec3(0.);
 vec3 lie=inForest(q)?toForest(P):q;
 vec2 along=abs(m.x)>.7?vec2(q.z,q.y):abs(m.z)>.7?vec2(q.x,q.y):vec2(q.x,q.z);
 if(k==0){c*=.965+.05*cloudy(along*1.7);}
 else if(k==1){
  // 廃校の床板を張り直した、褐色から灰色まで混じる床。
  vec4 b=plank(vec2(q.x,q.z),.105,1.9,2.);
  float v=grain(vec2(q.x,q.z),b.x,b.w);
  c=mix(vec3(.165,.112,.075),vec3(.285,.245,.205),smoothstep(.45,1.,b.x));
  c=mix(c,vec3(.36,.245,.14),step(.93,b.z));c=mix(c,vec3(.075,.05,.036),step(b.z,.12));
  c*=(.64+.62*v)*(1.-.72*b.y);
  c*=.86+.28*cloudy(vec2(q.x*5.,q.z*1.3));g=.16;rough=22.;
 }else if(k==2){
  // 打放し。900×1800の型枠目地、セパ穴、上から流れた白い跡。
  vec2 w=vec2(along.x,along.y-.39),cell=vec2(.9,1.8),f=(fract(w/cell)-.5)*cell;
  float fw=max(fwidth(w.x),fwidth(w.y))+.0008;
  float seam=smoothstep(.45-.004-fw,.45-.001,abs(f.x))+smoothstep(.9-.004-fw,.9-.001,abs(f.y));
  vec2 h=abs(abs(f)-vec2(.225,.45));float hole=1.-smoothstep(.011,.011+fw,length(h));
  c*=.80+.30*cloudy(w*vec2(1.25,.75))+.13*(value(w*vec2(3.7,.32)+4.)-.5)+.05*value(w*31.);
  c*=1.-.17*sat(seam)*(1.-smoothstep(.02,.08,fw))-.42*hole*(1.-smoothstep(.01,.04,fw));
 }else if(k==3){
  // 風雨にさらされた下見板。下端の影と、板ごとの色抜け。
  float w=.182,y=q.y/w,i=floor(y),f=fract(y);
  float o=hash(vec2(i,3.))*3.6,s=floor((along.x+o)/3.6);
  float v=grain(vec2(q.y,along.x),hash(vec2(i,s)),1.-smoothstep(.01,.05,fwidth(q.y)));
  c*=(.60+.75*v)*(.66+.62*hash(vec2(i,s+5.)));
  c*=(1.-.62*smoothstep(.10,.0,f))*(.86+.14*f);
 }else if(k==4||k==15||k==14||k==16){
  // 角材・腰壁・杉の一枚板。uv.y の整数部が木目の向き（0:u,1:高さ,2:d）、小数が個体。
  float dir=floor(U.y+.001),seed=fract(U.y)*9.7;
  vec2 p=dir<.5?vec2(abs(m.y)>.7?lie.z:lie.y,lie.x):dir<1.5?vec2(abs(m.x)>.7?lie.z:lie.x,lie.y):vec2(abs(m.y)>.7?lie.x:lie.y,lie.z);
  fade=1.-smoothstep(.008,.05,fwidth(p.x));
  float v=grain(p,seed,fade);
  if(k==15||k==14){
   vec4 b=plank(p,k==15?.118:.105,2.7,seed);
   v=grain(p,b.x+seed,b.w);c*=(.62+.70*b.x)*(1.-.62*b.y);
  }
  if(k==16){
   // 杢目。中央が板目、両端が柾目になる。
   float x=(value(vec2(p.y*.55,seed*7.))-.5)*.30;
   float arch=abs(fract(p.x-4.7+.5)-.5+x);
   float ring=.5+.5*sin(46.*sqrt(arch*arch*6.+.004+pow(abs(value(vec2(p.y*1.1,seed*3.))-.5),2.)*.35)+3.*value(p*vec2(9.,1.2)+seed));
   v=mix(.5,.25+.55*ring+.2*value(vec2(p.x*240.,p.y*3.)),fade);
   c*=.80+.42*cloudy(vec2(p.x*2.6,p.y*.8)+seed*5.);
  }
  c*=.66+.66*v;g=.07;rough=14.;
 }else if(k==5){
  vec2 p=abs(m.y)>.98?vec2(q.x,q.z):vec2(q.x,q.z),f=abs(fract(p/vec2(.91,1.82))-.5)*vec2(.91,1.82);
  float fw=fwidth(p.x)+fwidth(p.y);
  float seam=smoothstep(.455-.004-fw,.455-.001,f.x)+smoothstep(.91-.004-fw,.91-.001,f.y);
  c*=(.72+.52*grain(p.yx*vec2(1.,.8),hash(floor(p/vec2(.91,1.82))),1.-smoothstep(.02,.08,fw)))*(1.-.45*sat(seam));
 }else if(k==6){
  vec4 b=plank(vec2(q.x,q.z),.12,3.6,6.);
  c*=(.62+.55*b.x)*(.72+.52*grain(vec2(q.x,q.z),b.z,b.w))*(1.-.70*b.y);g=.20;rough=18.;
 }else if(k==7){
  // ひだの深い臙脂の幕。面の起伏は形状、細い陰りはここで補う。
  float s=sin(q.x*31.+1.6*sin(q.x*3.1)+.35*sin(q.y*1.3+q.x));
  c*=.62+.38*s*s*sign(s)+.14*value(vec2(q.x*9.,q.y*.7));
  c+=vec3(.05,.006,.012)*pow(1.-abs(dot(n,eye)),3.);
 }else if(k==8){c*=.76+.44*grain(vec2(q.z,q.y),hash(floor(q.xz*1.9)),1.);g=.14;rough=26.;}
 else if(k==9){c*=.74+.30*value(P.xz*140.)+.9*pow(1.-abs(dot(n,eye)),2.6);}
 else if(k==10){
  // 溶融亜鉛めっきの結晶模様
  vec2 p=along*17.;float s=value(p)+.55*value(p*2.3+9.);
  c*=.70+.36*s;g=.30;rough=20.;
 }else if(k==11){glow=c;}
 else if(k==12){
  float f=fract(q.z/.036),fw=fwidth(q.z)/.036;
  c*=1.-.46*smoothstep(.55,.72,f)*(1.-smoothstep(.22,.75,fw))-.13*smoothstep(.22,.75,fw);
 }else if(k==13){g=.10;rough=30.;}
 else if(k==17){
  c*=.80+.30*cloudy(q.xz*1.4)+.06*value(q.xz*40.);g=.12;rough=26.;
 }else if(k==18){
  vec3 day=mix(vec3(1.02,1.08,1.12),vec3(1.05,.66,.42),dusk);
  glow=c*mix(day,vec3(.075,.072,.07),bright())*(.86+.16*cloudy(along*5.));
 }else if(k==20){
  // 塗膜がはがれた古い天井板
  float w=.112,i=floor(q.x/w),f=fract(q.x/w);
  float peel=smoothstep(.46,.60,cloudy(vec2(q.x*9.,q.z*2.1)+i*.37)+.12*(hash(vec2(i,1.))-.5));
  c=mix(vec3(.20,.155,.105),c,peel)*(1.-.60*smoothstep(.06,.0,min(f,1.-f)));
  c*=.80+.36*grain(vec2(q.x,q.z),hash(vec2(i,4.)),1.);
 }else if(k==21){glow=c*show.x;}
 else if(k==22){c*=.82+.30*cloudy(along*6.);g=.10;}
 else if(k==23){c*=.72+.42*value(q.xz*46.)+.14*cloudy(q.xz*2.);}
 else if(k==25){
  // 集会所2階の床。新しい板を棟の長手に張り、目地をあける。
  vec4 b=plank(vec2(lie.z,lie.x),.122,3.64,9.);
  c*=(.84+.30*b.x)*(.80+.40*grain(vec2(lie.z,lie.x),b.z,b.w))*(1.-.80*b.y);g=.05;rough=16.;
 }
 else if(k==24){glow=c*(.55+.45*pow(abs(dot(n,eye)),.6));}
 vec3 E=k==23||U.y<-.5?outdoors(n):interior(q,m);
 vec3 tint=c*E;
 if(g>0.){
  vec3 r=reflect(-eye,n);vec3 l=normalize(vec3(.18,1.,.12));
  tint+=E*g*(pow(sat(dot(r,l)),rough)+.35*pow(1.-sat(dot(n,eye)),4.));
 }
 if(k==11||k==18||k==21||k==24)tint=glow+(k==24?c*E*.3:vec3(0.));
 gl_FragColor=vec4(haze(tint,P),1.);
}`

export function materials(light,uniforms){
 const make=(fragment,extra={})=>new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+fragment,...extra})
 return {
  solid:make(surface),
  // 透明板硝子。室内外とも向こうが見え、斜めほど空を映す。
  glass:make(`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 float f=.045+.80*pow(1.-sat(dot(n,eye)),4.2);
 vec3 r=reflect(-eye,n);
 vec3 mirror=atmosphere(r)*mix(.92,.5,bright())*smoothstep(-.35,.25,r.y)+vec3(.045,.058,.043)*(1.-smoothstep(-.35,.25,r.y));
 // 室内から見るとき、室内側の明るさは弱く重なるだけになる。
 vec3 q=toHall(cameraPosition);
 bool within=q.y>4.&&q.x>.5&&q.x<13.3&&q.z<5.7;
 if(within){mirror=mix(vec3(.10,.095,.085),vec3(.075,.062,.045),bright());f*=mix(.45,1.,bright());}
 gl_FragColor=vec4(haze(mirror*col,P),clamp(f+.035,.0,.88));
}`,{transparent:true,depthWrite:false})
 }
}

// 図版と映像。col.r の番号で、黒板・印刷・各映像面を描き分ける。
export function displayMaterial(light,uniforms){
 return new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},fragmentShader:varying+air+room+`
uniform sampler2D plate;
uniform vec4 reel;
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
 if(dot(n,eye)<0.)n=-n;
 vec3 q=toHall(P),m=dirHall(n),c=vec3(0.);
 int k=int(col.r+.5);
 if(k==0){
  // 黒板。消し跡の濃淡に、白墨の線だけを図版から重ねる。
  vec2 p=vec2(q.x,q.y);
  float smear=cloudy(p*vec2(1.3,2.6))+.30*(value(p*vec2(5.,1.4)+3.)-.5)+.16*value(p*vec2(17.,3.));
  c=mix(vec3(.018,.050,.036),vec3(.066,.118,.090),smear);
  c+=.018*step(.985,hash(floor(p*190.)));
  float chalk=texture2D(plate,U).r;
  c=mix(c,vec3(.62,.66,.61),chalk*(.62+.34*value(p*160.)));
  c*=interior(q,m)*1.12;
 }else if(k==1){c=texture2D(plate,U).rgb*interior(q,m);}
 else if(k==2){
  // 330インチ級の自発光LED。場面ごとに題字、対話、青もみじを切り替える。
  // 図版の題字は (0,490)-(1280,1210)、青もみじは (0,1220)-(1280,1940)。
  vec2 s=(U*2048.-vec2(0.,490.))/vec2(1280.,720.);
  vec3 title=texture2D(plate,(vec2(0.,490.)+s*vec2(1280.,720.))/2048.).rgb;
  vec2 drift=s*.94+.03+vec2(.014*sin(time*.21),.010*sin(time*.27+1.));
  vec3 leaves=texture2D(plate,(vec2(0.,1220.)+drift*vec2(1280.,720.))/2048.).rgb*1.12;
  // 対話の場面は紺の背景と人の輪郭まで。顔や実際の映像は写さない。
  vec2 h=(s-vec2(.5,.47))*vec2(1.7778,1.);
  float head=length(h*vec2(1.22,.94)-vec2(0.,-.045))-.155;
  float neck=max(abs(h.x)-.062,abs(h.y-.13)-.10);
  float body=length(vec2(h.x*.78,(h.y-.60)*1.0))-.345;
  float figure=min(min(head,neck),body);
  vec3 blue=mix(vec3(.020,.021,.10),vec3(.052,.050,.235),exp(-dot(h,h)*1.7));
  vec3 talk=mix(vec3(.010,.010,.030),blue,smoothstep(-.012,.020,figure));
  c=title*reel.x+talk*reel.y+leaves*reel.z;
  float px=fwidth(U.x)*2048./1280.*3840.;
  vec2 cell=abs(fract(s*vec2(14.,14.))-.5);
  c*=1.-.05*step(.4985,max(cell.x,cell.y))*(1.-smoothstep(6.,18.,px));
  c=c*show.y*1.55+vec3(.004);
 }else if(k==4){c=texture2D(plate,U).rgb*outdoors(n);}
 else if(k==3){
  c=texture2D(plate,U).rgb;
  c=mix(c,texture2D(plate,U+vec2(0.,420./2048.)).rgb,reel.w)*1.1;
  c+=vec3(.004);
 }
 gl_FragColor=vec4(haze(c,P),1.);
}`})
}

// 既存の外壁から長方形を切り抜く。元の写真面の uv と区分をそのまま内挿し、他棟の面には触れない。
export function cutOpenings(meshes,rects,toLocal,accept){
 let removed=0
 for(const mesh of meshes){
  const geo=mesh.geometry
  const only=geo?.index&&geo.attributes.position?accept(mesh):false
  if(only===false||only===undefined)continue
  const p=geo.attributes.position,I=geo.index.array,names=Object.keys(geo.attributes)
  const venue=geo.attributes.venue
  const extra=[],index=[]
  let touched=false
  const read=i=>({at:toLocal(p.getX(i),p.getY(i),p.getZ(i)),v:names.map(n=>{const a=geo.attributes[n];return Array.from({length:a.itemSize},(_,j)=>a.array[i*a.itemSize+j])}),i})
  const mix=(a,b,t)=>({at:a.at.map((x,j)=>x+(b.at[j]-x)*t),v:a.v.map((x,j)=>names[j]==='venue'?x:x.map((y,l)=>y+(b.v[j][l]-y)*t)),i:-1})
  const half=(poly,axis,v,sign)=>{
   const out=[]
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],x=(a.at[axis]-v)*sign,y=(b.at[axis]-v)*sign
    if(x>=0)out.push(a)
    if((x>0&&y<0)||(x<0&&y>0))out.push(mix(a,b,x/(x-y)))
   }
   return out
  }
  for(let j=0;j<I.length;j+=3){
   if(I[j]===I[j+1]||I[j]===I[j+2]){index.push(I[j],I[j+1],I[j+2]);continue}
   if(venue&&typeof only==='number'&&venue.getX(I[j])!==only){index.push(I[j],I[j+1],I[j+2]);continue}
   let polys=[[0,1,2].map(k=>read(I[j+k]))],changed=false
   for(const {axis,at,a,b,tol=.05} of rects){
    const [h,w]=axis===0?[1,2]:axis===2?[0,1]:[0,2],next=[]
    for(const poly of polys){
     if(poly.some(q=>Math.abs(q.at[axis]-at)>tol)||
        Math.max(...poly.map(q=>q.at[h]))<=a[0]+1e-4||Math.min(...poly.map(q=>q.at[h]))>=a[1]-1e-4||
        Math.max(...poly.map(q=>q.at[w]))<=b[0]+1e-4||Math.min(...poly.map(q=>q.at[w]))>=b[1]-1e-4){next.push(poly);continue}
     changed=true
     let rest=poly
     for(const [ax,v,sign] of [[h,a[0],1],[h,a[1],-1],[w,b[0],1],[w,b[1],-1]]){
      const outside=half(rest,ax,v,-sign)
      if(outside.length>2)next.push(outside)
      rest=half(rest,ax,v,sign)
      if(rest.length<3)break
     }
    }
    polys=next
   }
   if(!changed){index.push(I[j],I[j+1],I[j+2]);continue}
   touched=true;removed++
   for(const poly of polys){
    const ids=poly.map(q=>{if(q.i>=0)return q.i;extra.push(q);return p.count+extra.length-1})
    for(let k=2;k<ids.length;k++)index.push(ids[0],ids[k-1],ids[k])
   }
  }
  if(!touched)continue
  names.forEach((name,k)=>{
   const old=geo.attributes[name],array=new old.array.constructor(old.array.length+extra.length*old.itemSize)
   array.set(old.array)
   extra.forEach((q,i)=>array.set(q.v[k],old.array.length+i*old.itemSize))
   geo.setAttribute(name,new T.BufferAttribute(array,old.itemSize,old.normalized))
  })
  const total=p.count+extra.length
  geo.setIndex(new T.BufferAttribute(total>65535?new Uint32Array(index):new Uint16Array(index),1))
 }
 return removed
}
