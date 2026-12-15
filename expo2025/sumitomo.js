// E07 住友館　外壁・HP面・前庭と、公開映像で確認できた入場部。
// 基点はスギ外壁の北東角。u は北面に沿って西、v は屋外の北側へ。単位 m。
import * as T from './lib/three.module.min.js'
import {vertices,indices,titles} from './sumitomo-parts.js'
const pi=Math.PI,twopi=pi*2,angle=pi+.145
const V=(...p)=>new T.Vector3(...p),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const base=V(434.418,0,-59.655),c=Math.cos(angle),s=Math.sin(angle)
const east=(x,y,z)=>V(x,y,z).applyAxisAngle(Y,angle).add(base)
const U=(x,z)=>c*(x-base.x)-s*(z-base.z),W=(x,z)=>s*(x-base.x)+c*(z-base.z)
const clamp=T.MathUtils.clamp
const add=(p,x,y,z)=>p.clone().add(V(x,y,z))
const lift=(p,h)=>p.clone().addScaledVector(Y,h)
const mix=(a,b,t)=>a.clone().lerp(b,t)
const pale=0xe7c9ac,dark=0x322625,silver=0xc2bdba,grey=0xa5a3a0,black=0x191719
const hinoki=1,cedar=2,endgrain=3,steel=4,lamp=5,road=6,lobby=7,rock=8,leaf=9,roof=10,ember=11,casework=12
// 近景の小部材も部屋単位で一つの索引バッファへ格納する。
function batch(){
 const pos=[],col=[],style=[],uv=[],idx=[]
 function vertex(p,t,k=0,f=1,u=0,v=0){
   col.push((t>>>16)&255,(t>>>8)&255,t&255)
   style.push(k,f)
   uv.push(u,v)
   return pos.push(p.x,p.y,p.z)/3-1
 }
 function face(a,b,c,d){idx.push(a,b,c,a,c,d)}
 function quad(a,b,c,d,t,k,f,w=a.distanceTo(b),h=b.distanceTo(c),off=0){
   face(vertex(a,t,k,f,off,0),vertex(b,t,k,f,off+w,0),vertex(c,t,k,f,off+w,h),vertex(d,t,k,f,off,h))
 }
 function block(o,u,y,z,t,k,f){
   const first=pos.length/3
   for(let j=0;j<8;j++)vertex(o.clone().addScaledVector(u,j&1?.5:-.5).addScaledVector(y,j&2?.5:-.5).addScaledVector(z,j&4?.5:-.5),t,k,f)
   for(const [a,b,c,d]of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])face(first+a,first+b,first+c,first+d)
 }
 function box(x,y,z,w,h,d,t,k,f){block(V(x,y,z),V(w,0,0),V(0,h,0),V(0,0,d),t,k,f)}
 function rod(a,b,r,t,k,n=7,top=r,f=1){
   const w=b.clone().sub(a).normalize(),u=w.clone().cross(Math.abs(w.y)<.89?Y:X).normalize(),v=w.clone().cross(u)
   const first=pos.length/3
   for(let i=0;i<n;i++){
     const q=twopi*i/n,d=u.clone().multiplyScalar(Math.cos(q)).addScaledVector(v,Math.sin(q))
     vertex(a.clone().addScaledVector(d,r),t,k,f)
     vertex(b.clone().addScaledVector(d,top),t,k,f)
     const h=first+i*2,j=first+(i+1)%n*2
     face(h,j,j+1,h+1)
     if(i>0&&i<n-1)idx.push(first,j,h,first+1,h+1,j+1)
   }
 }
 function finish(parent,name,material){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
   geo.setAttribute('style',new T.Float32BufferAttribute(style,2))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx);geo.computeBoundingSphere()
   const m=new T.Mesh(geo,material)
   m.name=name;parent.add(m)
   return m
 }
 return {vertex,quad,face,block,rod,box,finish,idx}
}
function material(light){
 const {sun,night,after,dusk,rain,captureFloor}=light.uniforms
 const head=`
 varying vec3 P,C,W;
 varying vec2 S,st;
 `
 return new T.ShaderMaterial({uniforms:{sun,night,after,dusk,rain,captureFloor},vertexColors:true,side:T.DoubleSide,
 vertexShader:head+`
 attribute vec2 style;
 void main(){
   P=position;C=color;S=style;st=uv;
   vec4 world=modelMatrix*vec4(position,1.);
   W=world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:head+`
 uniform vec3 sun;
 uniform float night,after,dusk,rain,captureFloor;
 float hash(vec2 a){vec3 q=fract(a.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float grainValue(vec2 p){
   vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 float seam(float x,float w){
   float d=max(.0001,fwidth(x));
   return min(1.,2.*w/d)*clamp((w-abs(fract(x+.5)-.5))/d+.5,0.,1.);
 }
 float fall(vec3 d){return exp(-dot(d,d));}
 void main(){
   if(W.y<captureFloor)discard;
   vec3 N=normalize(cross(dFdx(W),dFdy(W))),V=normalize(cameraPosition-W);
   vec3 R=reflect(-V,N);
   float k=floor(S.x+.5);
   float l=max(0.,dot(sun,N)),rim=pow(clamp(1.-abs(dot(N,V)),0.,1.),3.);
   float sky=clamp(max(night,after),0.,1.);
   float soft=.55+.24*max(0.,N.y)+.1*abs(N.x+.43*N.z);
   vec3 day=mix(vec3(.98,1.,1.05),vec3(1.16,.83,.68),dusk)*(.46*l+soft);
   vec3 evening=vec3(.135,.155,.23)*(.75+soft*.32);
   float wall=clamp((1.6-P.z)*.34,0.,1.)*clamp((1.7+P.x)*.32,0.,1.);
   float yard=1.-smoothstep(2.,5.6,P.y);
   float shade=1.-wall*yard*.36;
   float wet=clamp(rain,0.,1.);
   vec3 light=mix(day*shade,evening,sky),paint=C;
   float range=length(cameraPosition-W);
   if(k==1.||k==10.){
     vec2 a=k==1.?st:vec2(P.y+P.z*(abs(N.y)>.68?1.:0.),abs(N.x)>.75?P.z:P.x);
     float streak=grainValue(vec2(a.x*1.07,a.y*19.));
     float grain=.073*streak+.038*grainValue(vec2(a.x*4.,a.y*92.));
     paint*=S.y*(.898+grain);
     if(k==10.)paint*=1.-.37*seam(a.y/.91,.006);
     light+=vec3(1.,.65,.36)*sky*(.045+.12*max(0.,N.y));
   }else if(k==2.||k==3.){
     vec2 v=P.z>4.?vec2(P.x,P.z+P.y):st;
     float on=1.-smoothstep(8.,27.,range);
     float root=grainValue(v*vec2(1.3,13.)+S.y*44.);
     float w=v.y+.015*root+.0045*grainValue(v*vec2(4.,32.));
     float ring=k==3.?length((v-vec2(.026,.044))*vec2(.85,1.)):w;
     float stria=sin(1120.*ring+root*2.)*(1.-smoothstep(.002,.006,fwidth(ring)));
     float grain=(.048*stria+.063*grainValue(vec2(v.x*11.,w*145.))-.03)*on;
     paint*=S.y*(.915+.17*root+grain);
     if(k==3.)paint*=.76;
     if(k==2.)paint*=.75+.25*smoothstep(0.,.006,v.y);
     light+=vec3(.146,.123,.095)*(1.-sky)+vec3(.29,.161,.083)*sky;
     light+=vec3(.33,.245,.16)*fall((P-vec3(2.28,2.154,-2.03))*vec3(.64,2.,.64));
   }else if(k==4.){
     light+=vec3(.51,.56,.61)*(.29*rim+.56*pow(max(0.,1.-abs(R.y-.38)),9.))*(1.-sky*.57);
   }else if(k==6.){
     float fleck=grainValue(P.xz*262.)-.5;
     paint*=1.+fleck*.17*(1.-smoothstep(2.,10.,range));
     light+=vec3(.25,.24,.22)*sky*(.4+smoothstep(-2.,2.,P.z));
     light+=wet*rim*vec3(.26,.27,.36);
   }else if(k==7.||k==12.){
     float spot=fall((P-vec3(10.76,-.24,-3.72))*vec3(.96,.63,1.46));
     float glow=fall((P-vec3(14.53,1.1,-3.54))*vec3(1.02,1.12,.51));
     light=vec3(.41,.44,.5)*(.59+soft*.36);
     if(k==7.){
       float spread=fall(vec3((P.x-13.98)*.78,(P.y-1.085)*1.132,0.));
       float beam=fall(vec3((P.x-12.1)*.67,(P.y-1.982)*5.8,0.));
       light+=vec3(.32,.3,.27)*spread;
       if(P.x>7.59&&P.y<-.21)light+=vec3(.21,.17,.12);
       if(P.x>7.59&&P.z> -4.96)light+=vec3(.07,1.18,2.12)*beam;
       if(P.z> -2.67){
         float hot=exp(-pow(abs((P.x-13.44)*1.25),2.));
         float line=exp(-pow(abs((P.y-1.46)*5.7),2.))+exp(-pow(abs((P.y-.902)*5.7),2.));
         light+=vec3(3.1,1.55,.79)*hot*line;
       }
     }
     light+=vec3(1.14,.72,.34)*spot+vec3(1.,.49,.15)*glow;
     if(k==12.)light+=vec3(.81,.33,.13)*rim;
   }else if(k==8.||k==9.){
     vec2 domain=P.xz+P.y*vec2(.62,.36);
     float mottling=grainValue(domain*1.8);
     float leaves=grainValue(domain*4.)+.25*grainValue(domain*13.);
     float patches=smoothstep(.37,.73,leaves);
     float spill=fall((P-vec3(14.793,-.18,-6.79))*vec3(2.7,2.8,3.1))
                +fall((P-vec3(15.449,-.18,-9.))*vec3(2.7,2.8,3.1))
                +fall((P-vec3(15.53,-.18,-10.834))*vec3(2.7,2.8,3.1));
     float beam=fall((P-vec3(14.,.18,-9.1))*vec3(.5,.53,.47));
     light=vec3(.59,.8,.71)*(.49+.87*mottling)*soft;
     light+=vec3(.57,.45,.37)*beam*(.09+mottling);
     light+=vec3(1.46,.85,.5)*spill;
     light+=vec3(.48,.49,.41)*patches*smoothstep(.56,1.43,P.y);
     paint*=.87+.25*grainValue(domain*12.);
     if(P.y<-.23&&N.y>.8){
       light=vec3(.55,.67,.94)*(.63+.42*patches)+vec3(1.48,1.19,.71)*spill;
       light+=vec3(.91,.6,.33)*patches*(.29+.54*mottling);
     }
   }
   vec3 rgb=paint*light;
   if(k==5.)rgb=C*S.y;
   if(k==11.){
     float d=min(abs(P.y-.903),abs(P.y-1.466));
     float f=exp(-d*d*468.);
     rgb=mix(vec3(.84,.167,.031),C*S.y,f);
   }
   gl_FragColor=vec4(rgb,1.);
 }`})
}

// PLATEAU の奥側と、北・東に開く二枚の双曲放物線面。
// 分割は軒先の直線と棟の直線を結ぶ母線方向。正面の室には別の天井が入る。
function shell(B){
 const p=vertices.map(q=>V(...q).multiplyScalar(.001))
 for(let i=0;i<indices.length;i+=3){
   const t=i/3,back=t<108||t>=108+213+245
   const k=back?steel:roof
   for(let j=0;j<3;j++){
     const a=p[indices[i+j]]
     B.idx.push(B.vertex(a,back?0x72655a:pale,k,1))
   }
 }
 const A=V(-2.26,5.83,3.61),B1=V(41.02,.92,-.12),C=V(-2.19,1.63,-34.77)
 const D=V(7.51,5.86,-5.17),E=V(41.02,10.72,-.42),F=V(-.50,11.49,-34.79)
 for(const [b,e,n] of [[B1,E,48],[C,F,42]]){
   const pt=(i,v)=>mix(mix(A,b,i/n),mix(D,e,i/n),v)
   const edge=(i,v,offset=0)=>lift(pt(i,v),offset)
   for(let i=0;i<n;i++){
     const l=i+.006,r=i+.994,color=.952+.056*((i*13)%31)/31
     const h=pt(l,0).distanceTo(pt(l,1)),steps=Math.ceil(h/1.84)
     // 板目の方向をそろえ、奥まった縦目地・小口と軒の薄い見付を別の面にする。
     for(let j=0;j<steps;j++){
       const t=j/steps,u=(j+1)/steps
       B.quad(pt(l,t),pt(l,u),pt(r,u),pt(r,t),0xedd9c2,hinoki,color,h/steps,.897,j*h/steps)
       B.quad(pt(i,t),pt(i,u),pt(l,u),pt(l,t),0x725843)
       B.quad(pt(r,t),pt(r,u),pt(i+1,u),pt(i+1,t),0x725843)
     }
     B.quad(pt(i,1),pt(i+1,1),edge(i+1,1,-.127),edge(i,1,-.127),0x8c786a)
     const dh=t=>.168-.042*t/n
     const lower=t=>edge(t,0,-dh(t))
     B.quad(edge(i,0,-.009),edge(i+1,0,-.009),lower(i+1),lower(i),0x715240,steel)
     B.quad(pt(i,0),pt(i+1,0),edge(i+1,0,-.009),edge(i,0,-.009),pale,hinoki)
     if(i===n-1)B.quad(lower(n),pt(n,0),pt(n,1),edge(n,1,-.126),0x785b44)
   }
 }
}
const frontTop=x=>3.61-(x-6.19)*(3.61-.789)/(41.02-6.19)
const sideTop=z=>4.463+z*(4.463-1.586)/34.77
function soffit(B){
 const A=V(-2.26,5.662,3.61),B1=V(41.02,.794,-.12),C=V(-2.19,1.504,-34.77)
 const corner=V(0,4.463,0),rear=V(6,3.721,-5.46),tip=V(6.19,3.61,-.947)
 // 下端は点群の下面高から、東側の長辺と正面に分けて割り付ける。
 function strip(a,b,u,v,n){
   for(let i=0;i<n;i++){
     const l=i/n,r=(i+1)/n,d=.003/n
     const p=t=>mix(a,b,t),q=t=>mix(u,v,t)
     B.quad(p(l),q(l),q(r-d),p(r-d),0xd4ac85,hinoki,.951+.036*(i%4))
     B.quad(p(r-d),q(r-d),q(r),p(r),0x58402f)
   }
 }
 const knee=mix(A,B1,9/48),shift=mix(A,B1,11/48)
 strip(A,knee,corner,tip,9)
 strip(A,C,corner,V(0,1.586,-34.77),42)
 // 入口の折返しと天井。前室側の辺は水平。
 const nose=V(2.95,3.714,-2.69)
 const left=V(7.58,3.724,-5.47),front=V(7.58,frontTop(7.58),-.947)
 strip(knee,shift,tip,front,2)
 strip(corner,tip,nose,front,8)
 strip(nose,front,rear,left,5)
 const finish=V(41.02,.789,-.947)
 strip(shift,B1,front,finish,37)
 // つなぎ面を壁の内側へ落とす。
 for(const [a,b] of [[corner,nose],[nose,rear],[rear,left],[left,front],[tip,finish],[corner,V(0,1.586,-34.77)]]){
   B.quad(a,b,lift(b,-.33),lift(a,-.33),0x70472e)
 }
}
function lettering(B,id,o,u,n,w,h,depth,col,k,f){
 const [width,height,polys]=titles[id]
 for(const poly of polys){
   const loops=poly.map(l=>l.map(([x,y])=>new T.Vector2(x,y)))
   const triangles=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
   const front=[],back=[]
   for(const line of loops){
     const i=front.length
     for(const p of line){
       const v=lift(o,(.5-p.y/height)*h).addScaledVector(u,(p.x/width-.5)*w)
       back.push(B.vertex(v,0x564e44,steel))
       front.push(B.vertex(v.clone().addScaledVector(n,depth),col,k,f))
     }
     for(let j=0;j<line.length;j++){
       const a=i+j,b=i+(j+1)%line.length
       B.face(back[a],back[b],front[b],front[a])
     }
   }
   // 背面を閉じ、各輪郭の面積が最大の三角形の内部から壁へ接続する。
   const flat=loops.flat()
   let largest=-1,anchor
   for(const [a,b,c]of triangles){
     B.idx.push(front[a],front[b],front[c],back[a],back[c],back[b])
     const A=flat[a],B1=flat[b],C=flat[c]
     const area=Math.abs((B1.x-A.x)*(C.y-A.y)-(B1.y-A.y)*(C.x-A.x))
     if(area>largest){
       largest=area
       anchor=lift(o,(.5-(A.y+B1.y+C.y)/(3*height))*h).addScaledVector(u,((A.x+B1.x+C.x)/(3*width)-.5)*w)
     }
   }
   if(anchor){
     const d=id?.135:w>2?.174:.016
     B.rod(anchor.clone().addScaledVector(n,-d),anchor.clone().addScaledVector(n,.001),h*.032,0x493c35,steel,5)
   }
 }
}
// 井桁は4本の角棒。断面の重なりを避けるため交差部を揃える。
function igeta(B,o,u,n,width,depth,col,k,gain){
 const p=1/Math.sqrt(2)
 for(const i of [-1,1]){
   const x=u.clone().multiplyScalar(p).addScaledVector(Y,p*i)
   const y=u.clone().multiplyScalar(-p*i).addScaledVector(Y,p)
   for(const j of [-1,1]){
     const center=o.clone().addScaledVector(n,depth*.5).addScaledVector(y,width*.156*j)
     if(i===1)B.block(center,x.clone().multiplyScalar(width*.74),y.clone().multiplyScalar(width*.137),n.clone().multiplyScalar(depth),col,k,gain)
     else for(const [a,b]of [[-.37,-.2245],[-.0875,.0875],[.2245,.37]]){
       B.block(center.clone().addScaledVector(x,width*(a+b)*.5),x.clone().multiplyScalar(width*(b-a)),y.clone().multiplyScalar(width*.137),n.clone().multiplyScalar(depth),col,k,gain)
     }
   }
 }
}
function signs(B){
 const u=V(.739,0,-.6737).normalize(),n=V(-u.z,0,u.x)
 const a=V(0,2.167,0),p=t=>a.clone().addScaledVector(u,t).addScaledVector(n,.016)
 for(const t of [1.227,1.445])B.block(p(t).addScaledVector(n,-.062),u.clone().multiplyScalar(.029),V(0,.032,0),n.clone().multiplyScalar(.127),0x583826)
 igeta(B,p(1.336),u,n,.501,.077,0xdffffa,lamp,1.42)
 lettering(B,1,p(3.165),u,n,2.846,.235,.071,0xe6fff7,lamp,1.25)
 // 点群の z=-34.36 より手前に現れる字形は、北側の高い立上りにある。
 const mount=(x,w)=>B.box(x,16.69,-34.393,w,.048,.219,0x6d655e,steel)
 for(const x of [7.62,8.62])mount(x,.047)
 igeta(B,V(8.12,16.69,-34.345),X,Z,2.26,.117,0xf2f3f7,steel)
 lettering(B,0,V(11.88,16.69,-34.345),X,Z,4.48,1.397,.112,0xf6f7fa,steel)
}

// 3種類の角材の断面。個々の張付順を示す施工図はなく、角の実景から読める厚薄を反復。
const sizes=[[.045,.045],[.045,.090],[.105,.105]]
const courses=[2,2,1,0,2,1,2,2,0,1,2,0,2,2,2,0,1,0,2,1,2,2,0,2,1,0,2,2,1,2,0,1,2,2,2]
const frontLine=6.19
function wall(B,A,E,dir,top,foot,detail){
 const d=E.clone().sub(A),len=d.length()
 d.normalize()
 const pt=(x,y,depth)=>A.clone().addScaledVector(d,x).addScaledVector(dir,depth).addScaledVector(Y,y)
 const shellD=detail?-.109:-.006
 for(let j=0;j<16;j++){
   const a=j*len/16,b=(j+1)*len/16
   B.quad(pt(a,foot-.14,shellD),pt(b,foot-.14,shellD),pt(b,top(b),shellD),pt(a,top(a),shellD),detail?0x57311e:0xba7951,detail?0:cedar,1)
 }
 if(!detail)return
 const y0=foot+.157
 B.quad(pt(0,foot-.14,-.043),pt(len,foot-.14,-.043),pt(len,y0,-.043),pt(0,y0,-.043),grey,road)
 const max=Math.max(top(0),top(len))
 for(let row=0,y=y0;y<max;row++){
   const [h,thick]=sizes[courses[row%courses.length]]
   const offset=thick-.098
   const phase=[0,.34,.62,.12,.77,.45,.18][row%7]
   let a=0
   for(let j=0;a<len;j++){
     const b=Math.min(len,a+(j===0?3.62*(1-phase):3.62))
     const l=a+.001,r=b-.001
     if(r<=l)break
     const t=top(l),u=top(r)
     if(t<=y&&u<=y){a=b;continue}
     let left=l,right=r
     if(t<y)left=l+(r-l)*(y-t)/(u-t)
     if(u<y)right=l+(r-l)*(t-y)/(t-u)
     const fade=.93+.154*((row*7+j*11)%17)/16
     const start=left<.002?-.021*phase:left,stop=right>len-.002?right+.013*phase:right
     const A0=pt(start,y,offset),D0=pt(stop,y,offset)
     const A1=pt(start,Math.min(top(left),y+h-.0016),offset),D1=pt(stop,Math.min(top(right),y+h-.0016),offset)
     const back=p=>p.clone().addScaledVector(dir,-thick-.012)
     // 軒に達する最後の材だけを勾配に沿って切る。長い角材を長さ方向に潰さない。
     const limit=y+h-.0016,cut=t===u?-1:l+(r-l)*(limit-t)/(u-t)
     if(cut>left&&cut<right){
       const m=pt(cut,y,offset),n=pt(cut,limit,offset)
       B.quad(A0,m,n,A1,0xcf9063,cedar,fade,cut-start,h,j*.51)
       B.quad(m,D0,D1,n,0xcf9063,cedar,fade,stop-cut,h,j*.51+cut-start)
       B.quad(A1,n,back(n),back(A1),0xb87548,cedar,fade)
       B.quad(n,D1,back(D1),back(n),0xb87548,cedar,fade)
     }else{
       B.quad(A0,D0,D1,A1,0xcf9063,cedar,fade,right-left,h,j*.51)
       B.quad(A1,D1,back(D1),back(A1),0xb87548,cedar,fade)
     }
     B.quad(back(A0),back(D0),D0,A0,0x99603e,cedar,fade)
     B.quad(back(A0),A0,A1,back(A1),0xc78a5a,endgrain,fade)
     B.quad(D0,back(D0),back(D1),D1,0xc6895a,endgrain,fade)
     a=b
   }
   y+=h+.0027
 }
}
const floor=-.289
// 周辺の平坦な島面を基準にした、東側の通路と街路の相対差。
// 点群の下限に達する奥側は最終断面を保持する。
const section=[[3.34,floor],[0,floor],[-4,-.354],[-9.65,-.434],[-11.15,-.45],[-16,-.648],[-23,-.859],[-30.17,-.859]]
function sideLevel(z){
 for(let i=1;i<section.length;i++){
   const [a,h]=section[i-1],[b,k]=section[i]
   if(z>=b)return h+(k-h)*clamp((a-z)/(a-b),0,1)
 }
 return section.at(-1)[1]
}
const slope=x=>clamp((x+4.687)/1.288,0,1)
function sideLane(B){
 for(let i=1;i<section.length;i++){
   const [a,h]=section[i-1],[b,k]=section[i]
   const pt=(x,z)=>V(x,sideLevel(z)*slope(x),z)
   const limit=a>0?-.18:.026
   const link=a===-9.65
   for(const [x,u,t]of [[-4.687,-3.399,link?grey:0x657036],[-3.399,-3.22,link?grey:0x92918c],[-3.22,limit,grey]]){
     B.quad(pt(x,a),pt(x,b),pt(u,b),pt(u,a),t,road)
   }
   if(a<=0){
     B.quad(V(.026,h,a),V(.026,k,b),V(.026,.02,b),V(.026,.02,a),0x978c7f,road)
     for(const [za,zb]of [[0,-9.88],[-10.93,-26.67],[-27.72,-30.12]]){
       const hi=Math.min(za,a),lo=Math.max(zb,b)
       if(hi>lo)B.quad(V(-.06,sideLevel(hi),hi),V(-.06,sideLevel(lo),lo),V(-.06,floor+.156,lo),V(-.06,floor+.156,hi),0xbab6af,road)
     }
   }
   if(!link)B.quad(V(-3.25,h+.01,a),V(-3.25,k+.01,b),V(-3.165,k+.01,b),V(-3.165,h+.01,a),0x45403a,steel)
 }
 for(const [z,x]of [[3.34,-.18],[-30.17,.026]]){
   B.quad(V(-4.687,0,z),V(-3.399,sideLevel(z),z),V(x,sideLevel(z),z),V(x,0,z),grey,road)
 }
 B.quad(V(-.18,0,3.34),V(-.18,floor,3.34),V(-.18,floor,2.75),V(-.18,0,2.75),grey,road)
}
function cladding(B,detail){
 const a=V(),e=V(6,0,-5.46)
 const n=V(.6737,0,.739).normalize(),w=e.length()
 wall(B,a,e,n,t=>t<3.99?4.463-.749*t/3.99:3.721,floor,detail)
 B.box(5.988,1.714,-5.579,.182,4.01,.098,0x593421)
 wall(B,e,V(7.58,0,-5.47),Z,()=>3.728,floor,detail)
 wall(B,V(frontLine,0,-.947),V(41.02,0,-.947),Z,t=>frontTop(t+frontLine),floor,detail)
 wall(B,V(frontLine,0,-1.766),V(frontLine,0,-.947),V(-1,0,0),()=>3.61,floor,detail)
 wall(B,V(frontLine,0,-1.766),V(7.58,0,-1.766),V(0,0,-1),()=>3.61,floor,detail)
 // 東の長辺にはPLATEAUの開口2か所（幅約1.05m）。
 const eastWall=(a,b)=>wall(B,V(0,0,a),V(0,0,b),V(-1,0,0),t=>sideTop(a-t),floor,detail)
 eastWall(0,-9.88)
 eastWall(-10.93,-26.67)
 eastWall(-27.72,-30.12)
 for(const z of [-10.405,-27.195]){
   const y0=sideLevel(z)
   B.box(.032,1.12+y0,z,.087,2.294,1.065,0x37302d,steel)
   const a=z+.53,b=z-.53
   B.quad(V(0,y0+2.21,a),V(0,y0+2.21,b),V(0,sideTop(b),b),V(0,sideTop(a),a),0xb6794e,cedar)
   if(detail){
     B.box(-.051,y0+2.204,z,.17,.052,1.098,ironColor,steel)
     for(const r of [-1,1])B.box(-.034,y0+1.092,z+r*.523,.121,2.23,.033,ironColor,steel)
     B.rod(V(-.037,y0+.99,z+.38),V(-.037,y0+.99,z+.236),.017,silver,steel)
   }
 }
 B.box(2.947,1.068,-30.16,6.0,2.464,.11,0x815339)
 B.box(5.964,1.443,-32.48,.1,3.12,4.79,0x665145)
 B.quad(V(-.05,1.97,-30.15),V(6,1.97,-30.15),V(6,6.57,-30.15),V(-.05,3.36,-30.15),0x8d6b50)
 B.box(41.0,.39,-.678,.075,.844,.612,0x835b39)
}
const ironColor=0x49413d
// 点群の段差は0.15m格子で2段。北外周舗装を0mとする。
function height(x,z){
 if(x< -4.687||x>16.27||z< -30.17||z>3.34)return
 if(x<-.18||x<.026&&z<0)return sideLevel(z)*slope(x)
 if(z< -14.7||z>2.75)return
 if(z>=2.05){
   if(x>=1.13&&x<=6.19)return z<2.4?-.144:0
   return 0
 }
 if(x<6.19)return floor
 if(z< -1.766)return floor
 return floor*(1-clamp((x-6.19)/10.08,0,1))
}
function paving(B){
 sideLane(B)
 const slab=(x0,x1,z0,z1,y0,y1=y0)=>{
   B.quad(V(x0,y0,z0),V(x1,y1,z0),V(x1,y1,z1),V(x0,y0,z1),grey,road)
 }
 slab(-.18,6.19,0,2.05,floor)
 slab(.026,6.19,-14.7,0,floor)
 slab(6.19,16.27,-14.7,-1.766,floor)
 slab(6.19,16.27,-1.766,2.05,floor,0)
 slab(-.18,1.13,2.05,2.75,0)
 slab(6.19,16.27,2.05,2.75,0)
 for(const [z,y]of [[2.05,-.144],[2.4,0]]){
   slab(1.13,6.19,z,z+.35,y)
   B.quad(V(1.13,y,z),V(6.19,y,z),V(6.19,y-.149,z),V(1.13,y-.149,z),0xd9d3c9,road)
   B.box(3.66,y+.003,z+.042,5.054,.006,.045,0xcac4b9,steel)
   B.box(3.66,y+.003,z+.089,5.054,.006,.013,ironColor,steel)
 }
 B.box(-.18,-.159,2.4,.028,.32,.7,grey,road)
 for(const x of [1.13,6.19,16.27])B.box(x,-.159,x===1.13||x===6.19?2.398:-6.325,.028,.32,x===1.13||x===6.19?.70:16.754,grey,road)
 B.box(8.145,-.159,-14.697,16.25,.32,.03,grey,road)
 B.box(11.235,-.159,-1.765,10.09,.32,.02,grey,road)
 B.box(.482,-.162,2.044,1.316,.34,.075,0xc6beb3,road)
 B.box(11.235,-.15,2.045,10.09,.329,.094,0xc6beb3,road)
}
function pavingDetail(B,mobile){
 // 排水グレーチング、段鼻と点状の注意喚起。
 B.box(3.66,floor+.004,1.871,5.04,.009,.15,ironColor,steel)
 for(let x=1.15;x<6.171;x+=.041)B.box(x,floor+.011,1.871,.016,.013,.162,silver,steel)
 for(const [x,z,w,d]of [[1.29,1.409,4.76,.321],[6.78,-5.083,.301,3.146]]){
   for(let u=0;u<w;u+=.062)for(let v=0;v<d;v+=.062){
     const p=V(x+u,floor+.001,z+v)
     if(mobile){
       const dx=V(.015,0,0),dz=V(0,0,.015),center=lift(p,.005)
       B.quad(center.clone().add(dx),center.clone().add(dz),center.clone().sub(dx),center.clone().sub(dz),0x656460,steel)
     }else B.rod(p,lift(p,.006),.014,0x656460,steel,5,.011)
   }
 }
}

const desks=[9.055,11.315,13.456,15.45,17.75,19.95,22.14,24.25,26.36,28.64,31.01,33.48,35.55,37.56]
const parasols=[[6.18,5.81],[14.24,5.81],[22.19,5.78],[30.21,5.76],[38.2,5.72],[2.34,8.39],[10.28,8.39],[18.26,8.39],[26.28,8.39],[34.31,8.39]]
const ramp=h=>floor*(1-clamp((h-frontLine)/10.08,0,1))
function court(B,mobile){
 // ベンチの曲げた木の脚と丸芯。屋外点群に現れる着座面の区切りに合わせる。
 for(const x of desks){
   const z=5.252
   for(let j=0;j<6;j++)B.box(x,.419,z+(j-2.5)*.077,1.923,.059,.071,0xbf875d,cedar,.99)
   for(const r of [-1,1]){
     const a=V(x+r*.525,.018,z),b=V(x+r*.788,.385,z)
     B.block(mix(a,b,.5),V(.057,-r*.041,0),b.clone().sub(a),V(0,0,.401),0xc68e64,cedar,.961)
     for(const dz of [-.156,.156]){
       B.rod(add(a,0,0,dz),add(b,0,0,dz),.027,0xa96f45,cedar,6)
     }
   }
 }
 // 傘は公式VRの撮影時の閉じた状態。時刻による開閉は指定しない。
 for(const [x,z]of parasols){
   const p=(y,r=0,t=0)=>V(x+r*Math.cos(t),y,z+r*Math.sin(t))
   B.rod(p(0),p(.066),.124,black,steel,10,.095)
   B.rod(p(.031),p(2.928),.022,0x925b3d,steel,9)
   const cuts=[[.95,.113],[1.08,.151],[1.21,.077],[2.48,.128],[2.58,.167],[2.818,.052]]
   for(let i=0;i<16;i++){
     const q=(j,id)=>p(cuts[id][0],cuts[id][1]*(j%2?.74:1),j*pi/8)
     for(let j=1;j<cuts.length;j++)B.quad(q(i,j-1),q(i+1,j-1),q(i+1,j),q(i,j),0xe7e3de)
   }
   B.rod(p(1.195),p(1.25),.081,0xbfb5ae,0,8)
   B.rod(p(2.818),p(2.895),.033,0xa05a35,steel,8,.022)
 }
 // 低い仕切りの笠木と手すり。入口正面は塞がない。
 const rail=(p,q,level)=>{
   const n=Math.ceil(p.distanceTo(q)/1.59)
   const point=(t,y)=>{const o=mix(p,q,t);o.y=y+level(o.x,o.z);return o}
   for(let j=0;j<=n;j++){
     const t=j/n
     B.rod(point(t,0),point(t,.855),.021,0xb3aa9e,steel,7)
     B.rod(point(t,0),point(t,.036),.057,ironColor,steel)
     if(!j)continue
     for(const h of [.657,.854])B.rod(point((j-1)/n,h),point(t,h),.024,0x938a83,steel,7)
   }
 }
 rail(V(6.28,0,1.833),V(16.25,0,1.833),ramp)
 rail(V(6.268,0,1.833),V(6.268,0,2.92),(_,z)=>clamp((z-1.833)/.83,0,1)*-floor+floor)
 rail(V(1.037,0,1.833),V(1.037,0,3.17),(_,z)=>z<2.05?floor:0)
 rail(V(.05,0,.13),V(.05,0,1.864),()=>floor)
 rail(V(-3.163,0,3.287),V(-3.163,0,-9.65),(_,z)=>sideLevel(z))
 rail(V(-3.17,0,-11.15),V(-3.17,0,-27.43),(_,z)=>sideLevel(z))
 for(const z of [-9.65,-11.15])rail(V(-3.16,0,z),V(-4.667,0,z),x=>sideLevel(z)*slope(x))
 for(const z of [-2.33,-5.96,-9.09]){
   const x=-4.217,p=V(x,slope(x)*sideLevel(z),z)
   const q=lift(p,.195),t=add(q,.163,.173,0)
   B.rod(p,q,.035,silver,steel)
   B.rod(q,t,.094,silver,steel,9)
   B.rod(t,add(t,.009,.009,0),.086,grey,steel,9)
 }
 // 写真で見える独立式の案内板と壁の小型掲示枠。判読不能な本文・絵を生成しない。
 const a=-3.676,z=3.53
 B.box(a,.02,z,.673,.04,.34,0x5b524f,steel)
 B.box(a,.899,z,.648,1.753,.096,0xb69e86,steel)
 B.box(a,1.02,z+.05,.608,1.46,.016,0x2d2930)
 B.box(a,1.074,z+.067,.394,.486,.017,0x555559,steel)
 igeta(B,V(a-.162,1.604,z+.057),X,Z,.081,.018,0xffffff,steel,1)
 lettering(B,0,V(a+.048,1.604,z+.066),X,Z,.288,.096,.009,0xffffff,steel,1)
 for(const x of [21.42,24.14]){
   B.box(x,1.105,-.911,.649,.382,.06,0x625448,steel)
   B.box(x,1.105,-.875,.617,.354,.015,0xe5ded9)
 }
 for(const x of [-3.04,-1.966,-.916]){
   const p=V(x,floor+.032,3.293),q=V(x,floor+.242,3.16)
   B.rod(V(x,floor,3.327),p,.105,ironColor,steel)
   B.rod(p,q,.083,0xb9b6ac,steel,9)
   B.rod(q,add(q,0,.014,-.009),.074,grey,steel,9)
 }
 // ベルトの有無は会期中に変わる。パノラマで台座が確認できる列だけを残す。
 const post=(x,z,y=0)=>{
   const p=V(x,y,z)
   B.rod(p,lift(p,.057),.159,black,steel,10,.082)
   B.rod(lift(p,.057),lift(p,.858),.023,silver,steel)
   B.rod(lift(p,.806),lift(p,.92),.052,black,steel,8)
 }
 for(const x of [7.74,11.82,15.12,18.9,24.13,27.01,32.57,36.48])post(x,4.185)
 for(const x of [7.73,11,15.6,19.24,23.47,27.05,31.75,36.48])post(x,7.014)
 for(const x of [7.5,11.43,18.91,23.01,26.86,30.72,35.29,39.44])post(x,9.585)
 for(const z of [-3.03,-5.72,-8.08,-9.39])post(-1.6,z,sideLevel(z))
 post(-2.73,4.393);post(-.543,4.247)
 const start=V(-2.73,.863,4.393),end=V(-.543,.863,4.247)
 B.block(mix(start,end,.5),end.clone().sub(start),V(0,.059,0),V(0,0,.008),0xe4af39)
}
function lantern(B,x,y,z,simple){
 const p=(a,h,r=.081)=>V(x+r*Math.cos(a),y+h,z+r*Math.sin(a))
 const core=h=>V(x,y+h,z)
 const brass=0x4f2d1e
 B.rod(core(0),core(.024),.09,brass,casework,6)
 B.rod(core(.024),core(.189),.076,0xffab5e,ember,6,.076,1.61)
 B.rod(core(.189),core(.224),.092,brass,casework,6,.053)
 B.rod(core(.224),core(.243),.048,brass,casework,6)
 for(let i=0;i<6;i++){
   const a=twopi*i/6,b=twopi*(i+1)/6
   B.rod(p(a,.02),p(a,.19),.006,brass,casework,4)
   if(!simple||i===2||i===3){
     for(const h of [.02,.19]){
       B.rod(p(a,.105),p(b,h),.0038,brass,casework,3)
       B.rod(p(a,h),p(b,.105),.0038,brass,casework,3)
     }
   }
 }
 const hook=t=>V(x,y+.234+.092*Math.sin(t),z+.035*Math.cos(t))
 for(let j=0;j<8;j++)B.rod(hook(j*pi/8),hook((j+1)*pi/8),.005,brass,casework,4)
}
const entryEnd=14.91
function entryDoor(B){
 // 入り口を右に曲がる黒い扉。左側の扉は通路に沿って開いている。
 const plane=7.54
 for(const [a,b]of [[-5.48,-4.717],[-2.611,-1.722]])B.box(plane,1.633,(a+b)*.5,.15,3.864,b-a,black,lobby)
 B.box(plane,2.827,-3.668,.164,1.49,2.146,black,lobby)
 for(const z of [-4.745,-2.587]){
   B.box(plane,1.013,z,.25,2.62,.063,0x312c2c,steel)
   B.box(7.056,.944,z,.986,2.441,.056,0x211e21,lobby)
   B.rod(V(6.723,.626,z+.07),V(6.723,1.074,z+.07),.013,ironColor,steel)
   for(const y of [.626,1.074])B.rod(V(6.723,y,z+.07),V(6.723,y,z),.012,ironColor,steel)
 }
 B.box(plane,floor+.009,-3.666,.336,.017,2.146,silver,steel)
 // 前室が描画距離外でも奥は見通せない。
 B.box(15.195,1.331,-3.643,.05,3.27,2.973,black,lobby)
}
function vestibule(B,mobile){
 B.box(11.196,2.287,-3.668,7.39,.149,2.68,black,lobby)
 B.box(11.2,.973,-2.451,7.406,2.59,.121,black,lobby)
 B.box(10.139,.973,-4.891,5.285,2.59,.113,black,lobby)
 B.box(11.245,floor+.007,-3.64,7.419,.013,2.509,0x8d8782,lobby)
 B.box(entryEnd,.986,-3.71,.113,2.643,2.654,black,lobby)
 B.box(10.76,2.185,-3.72,.114,.052,.114,0x514544,lobby)
 B.rod(V(10.76,2.158,-3.72),V(10.76,2.147,-3.72),.041,0xffd597,lamp,8,.041,1.59)
 // 1049a・ZpUcIeOhzq0 67.23秒で視認できる二列のランタン。
 for(const y of [.761,1.324,1.924])B.box(14.651,y,-3.641,.482,.069,2.151,0x231d1b,casework)
 for(const z of [-4.729,-2.553])B.box(14.693,1.349,z,.458,1.277,.052,0x281f1b,casework)
 for(const y of [.796,1.359])for(let j=0;j<11;j++)lantern(B,14.603,y,-4.602+j*.192,mobile)
}

// 公式VRの最初の曲がり角。左の根と岩、右の暗い壁、シダの葉と路肩照明。
// 以降は展示作品と個別体験を含むため、この区間で止める。
function forest(B,mobile){
 const neutral=0x413f39
 B.box(14.399,2.586,-8.919,3.457,.161,8.26,black,lobby)
 B.box(13.854,2.338,-4.906,2.39,.374,.334,neutral,rock)
 B.box(12.682,1.08,-8.628,.159,2.96,7.555,neutral,rock)
 B.box(14.981,1.082,-6.12,.154,2.989,2.638,0x242926,rock)
 B.box(13.86,1.077,-12.52,2.57,2.961,.28,0x282a28,lobby)
 B.box(15.024,1.04,-7.74,.16,3.068,1.148,0x222322,rock)
 B.box(15.594,1.04,-9.062,.166,3.068,2.21,0x232728,rock)
 B.box(15.317,1.04,-8.149,.57,3.068,.127,0x232728,rock)
 B.box(15.66,1.04,-10.818,.162,3.068,2.192,0x232728,rock)
 B.box(15.268,1.04,-12.189,1.236,3.068,1.11,0x232728,rock)
 B.box(14.115,floor+.006,-8.707,3.137,.011,7.761,0xc4bab2,rock)
 B.box(13.885,2.037,-5.62,2.331,.74,1.49,neutral,rock)
 const trunk=0x785334
 const stone=(x,z,w,h,d)=>{
   const q=(i,j)=>{
     i%=8
     const a=i*twopi/8,scale=[.94,1.035,.84,.5][j]*(1+.118*Math.sin(i*7+j*3))
     return V(x+w*scale*Math.cos(a),floor+h*([0,.37,.83,1][j]+.031*Math.sin(2*i+j)),z+d*scale*Math.sin(a))
   }
   for(let i=0;i<8;i++){
     for(let j=0;j<3;j++)B.quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),0xbcb08e,rock)
     B.quad(q(i,3),q(i+1,3),V(x,floor+h,z),V(x,floor+h,z),0xaa9d7c,rock)
   }
 }
 for(const [x,z,w,h,d]of [[12.82,-5.74,.231,2.32,.603],[14.84,-5.64,.183,2.31,.71],[12.86,-6.98,.28,1.42,.71],[12.91,-8.23,.43,1.155,.87],[13.365,-9.41,.605,1.11,.86],[13.439,-10.77,.712,1.43,.913],[13.9,-11.987,.708,1.27,.873]])stone(x,z,w,h,d)
 for(const [x,z]of [[12.94,-8.14],[13.48,-10.74]]){
   const p=V(x,.714,z),crook=add(p,.063,.562,-.091),high=add(p,.035,1.21,.084)
   B.rod(p,crook,.227,trunk,rock,11,.164)
   B.rod(crook,high,.168,0x60432a,rock,10,.131)
   B.rod(high,add(p,.074,2.21,-.17),.136,trunk,rock,9,.115)
   for(let k=0;k<8;k++){
     const a=k*pi/4,r=(P,s)=>add(P,s*Math.cos(a),0,s*Math.sin(a))
     B.rod(r(p,.215),r(crook,.154),.021,0x644029,rock,5,.021)
     B.rod(r(crook,.154),r(high,.123),.022,0x4d341d,rock,5,.018)
   }
   for(let i=0;i<7;i++){
     const a=-1.58+i*.524
     const q=add(p,.27*Math.cos(a),.149,.29*Math.sin(a)),r=add(p,.416*Math.cos(a),-.236,.43*Math.sin(a))
     B.rod(lift(p,.539),q,.121,trunk,rock,7,.076)
     B.rod(q,r,.078,trunk,rock,7,.048)
     const v=add(r,.172,-.247,.066)
     B.rod(r,v,.05,trunk,rock,6,.03)
     B.rod(v,add(v,-.096,-.294,-.059),.032,trunk,rock,6,.008)
   }
 }
 // 1049c 上部の樹冠と、幹から岩へ下がる葉。
 const sprig=(p,dir,n)=>{
   const next=t=>add(p,.057*Math.sin(t*3)+dir.x*t,dir.y*t+.08*Math.sin(t*3.12),dir.z*t)
   for(let j=0;j<n;j++){
     const a=next(j/n),b=next((j+1)/n)
     B.rod(a,b,.009,0x474a20,leaf,3,.006)
     const t=j*2.39+dir.z,axis=V(Math.sin(t),.11,Math.cos(t))
     const end=lift(b.clone().addScaledVector(axis,.156),-.071)
     const mid=lift(mix(a,end,.55),.021),c=V(axis.z,0,-axis.x)
     for(const s of [-1,1]){
       B.quad(a,mid, end,mid.clone().addScaledVector(c,s*.047),j%2?0x44642b:0x6c9245,leaf)
     }
   }
 }
 for(const [x,z]of [[12.94,-8.14],[13.48,-10.74]]){
   for(let i=0;i<(mobile?6:11);i++){
     const t=i*2.399
     sprig(V(x+.054,2.218+.196*Math.sin(t),z),V(.64*Math.cos(t),.13*Math.sin(3*t),.85*Math.sin(t)),8)
   }
   for(let i=0;i<4;i++)sprig(V(x+.17,.945,z+.29*i-.47),V(.316,-.529,.208*Math.cos(i)),9)
 }
 const fern=(x,y,z,i)=>{
   const root=V(x,y,z)
   B.rod(V(x,floor,z),root,.013,0x485722,leaf,4,.007)
   for(let j=0;j<(mobile?4:6);j++){
     const a=i*2.123+j*2.43
     const axis=V(Math.cos(a),0,Math.sin(a)),cross=V(-axis.z,0,axis.x)
     const point=t=>lift(root,.41*t-.29*t*t).addScaledVector(axis,(.315+j*.022)*t)
     B.rod(point(0),point(.6),.005,0x516932,leaf,3,.004)
     B.rod(point(.6),point(1),.004,0x637c38,leaf,3,.002)
     for(let h=1;h<=6;h++)for(const sign of [-1,1]){
       const t=h/7,r=point(t)
       const tip=point(t+.14).addScaledVector(cross,sign*(.119-.064*t))
       const m=lift(mix(r,tip,.5),.018)
       B.quad(r,m.clone().addScaledVector(axis,-.024),tip,m.clone().addScaledVector(axis,.024),j%2?0x85aa48:0x5a8939,leaf)
     }
   }
 }
 for(let i=0;i<13;i++){
   const z=-6.52-i*.418
   fern(z< -9?13.61:12.996,z< -9?1.05:.815,z,i)
   fern(z< -8.2?15.42:14.788,-.262,z,i+13)
 }
 for(const [x,z]of [[14.793,-6.79],[15.449,-9],[15.53,-10.834]]){
   const a=V(x,floor+.005,z)
   B.rod(a,lift(a,.067),.093,ironColor,steel)
   B.rod(lift(a,.067),lift(a,.08),.077,0xffc080,lamp,9,.065,1.51)
 }
}
// 開口と地形は同じローカル座標を参照。施工図のない室内の接続距離は案内用。
export function sumitomoOpening(shape){
 const rim=[[-4.687,-30.17],[.026,-30.17],[.026,-14.7],[16.27,-14.7],[16.27,2.75],[-.18,2.75],[-.18,3.34],[-4.687,3.34]]
 shape.holes.push(new T.Path(rim.map(([x,z])=>{const p=east(x,0,z);return new T.Vector2(p.x,-p.z)})))
}
function trim(list){
 for(const o of list){
   if(o.userData.group!==46)continue
   const g=o.geometry,venue=g.getAttribute('venue')
   if(!venue)continue
   const data=g.index.array,idx=[]
   for(let i=0;i<data.length;i+=3){
     if(venue.getX(data[i])===99&&venue.getX(data[i+1])===99&&venue.getX(data[i+2])===99)continue
     idx.push(data[i],data[i+1],data[i+2])
   }
   if(idx.length!==data.length)g.setIndex(idx)
 }
}
const localViews=[
 ['北面', [7.07,1.69,15.1],[12.7,3.78,-1.4],59],
 ['北東角',[-8.37,1.68,9.11],[1.55,3.38,-2.18],66],
 ['入口',[3.936,1.609,4.75],[2.39,1.834,-2.14],60],
 ['木口',[4.656,1.293,.55],[6.319,1.27,-1.104],64],
 ['扉',[5.74,1.291,-2.352],[7.59,1.318,-3.896],69],
 ['ランタン棚',[12.327,1.305,-3.69],[14.63,1.281,-3.65],55],
 ['森への入口',[13.718,1.298,-5.86],[14.173,1.028,-9.88],69],
 ['木の根',[14.34,1.294,-8.146],[13.431,.895,-10.414],68],
 ['ベンチ',[14.84,1.69,8.13],[20.23,1.29,.33],64],
 ['東側',[-5.51,1.61,-7.74],[.4,1.74,-12.3],69]
]
export const sumitomoViews=localViews.map(([name,a,b,fov])=>({name,p:east(...a).toArray(),t:east(...b).toArray(),fov}))
const path=[[3.62,10.11],[3.62,6.68],[3.62,3.64],[3.62,1.45],[3.71,-.47],[4.57,-1.76],[5.94,-3.65],[7.44,-3.65],[10.6,-3.62],[12.83,-3.62],[13.74,-3.85],[13.862,-5.89],[13.994,-7.61],[14.525,-9.541],[14.736,-10.75]]
export const sumitomoRoute=path.map(([x,z])=>east(x,height(x,z)??0,z).toArray())
export function sumitomo(scene,light,low,mobile){
 const root=new T.Group()
 root.position.copy(base);root.rotation.y=angle
 root.name='住友館'
 const mat=material(light)
 function make(name,fn){
   const b=batch()
   fn(b)
   return b.finish(root,name,mat)
 }
 make('住友館　HP屋根と折れ棟',b=>{shell(b);soffit(b);signs(b)})
 const coarse=make('住友館　遠景の外壁',b=>cladding(b,false))
 make('住友館　入口の段差',b=>{paving(b);entryDoor(b)})
 let boards,benches,rack,grove
 function update(pos){
   const x=U(pos.x,pos.z),z=W(pos.x,pos.z)
   const gap=Math.hypot(Math.max(-2.3-x,0,x-41.1),Math.max(0,z-3.7,-45.6-z),Math.max(pos.y-18,0))
   const near=gap<(mobile?43:68)
   const booth=Math.hypot(x-7.52,z+3.65)<(mobile?23:38)&&pos.y<7
   if(near&&!boards){
     boards=make('住友館　スギ角材と木口',b=>cladding(b,true))
     benches=make('住友館　前庭とベンチ',b=>{court(b,mobile);pavingDetail(b,mobile)})
   }
   if(booth&&!rack)rack=make('住友館　受渡し口',b=>vestibule(b,mobile))
   const inside=pos.y<4&&x>4.1&&x<24&&z<.3&&z> -16
   if(inside&&!grove)grove=make('住友館　森への入口',b=>forest(b,mobile))
   if(boards)boards.visible=benches.visible=near
   if(rack)rack.visible=booth
   if(grove)grove.visible=inside
   coarse.visible=!near
 }
 trim(low)
 scene.add(root)
 const level=(x,z)=>height(U(x,z),W(x,z))
 function blocked(px,pz){
   if(px<385||px>451||pz> -6||pz< -75)return false
   const x=U(px,pz),z=W(px,pz)
   if(z>2.75){
     if(z<3.55&&x> -4.72&&x<.08)return true
     if(z>4.7&&z<5.73&&x>7.84&&x<38.82)return true
     if(z<3.89&&z>2.876&&Math.abs(x+3.676)<.547)return true
     return parasols.some(([u,v])=>(x-u)**2+(z-v)**2<.079)
   }
   if(x<-.216){
     if(z< -30.17||x< -4.69)return false
     if(x< -2.97)return z< -10.88||z> -9.89
     if(Math.abs(x+1.6)<.239&&[-3.03,-5.72,-8.08,-9.39].some(q=>Math.abs(q-z)<.228))return true
     return z< -29.96||z>2.73
   }
   if(x>41.24||z< -45.76)return false
   if(z>2.008)return (x>5.925&&x<6.5||x>.849&&x<1.343)&&z<2.705
   if(x<=.247)return true
   if(z> -1.773&&x>=5.934)return z<-.705||z>1.624&&x<16.5
   if(z>= -5.215&&x<=7.706){
     if(x<.3||x+z*1.096<.46)return true
     if(x>=5.946&&z> -1.98&&z<-.69)return true
     if(x>=6.353&&(z< -4.494||z> -2.824))return true
     return false
   }
   if(x>=7.706&&x<14.184&&z> -4.56&&z< -2.747)return false
   if(z< -4.31&&z> -11.179){
     const l=z< -8.84?14.218:z< -7.2?13.618:13.375
     const r=z< -8.404?15.123:14.471
     return x<l||x>r
   }
   return true
 }
 return {root,level,blocked,update,views:sumitomoViews,route:sumitomoRoute,split:trim}
}
