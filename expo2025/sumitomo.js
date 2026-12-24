// E07 住友館　外壁・HP面・前庭と、公開映像で確認できた入場部。
// 基点はスギ外壁の北東角。u は北面に沿って西、v は屋外の北側へ。単位 m。
import * as T from './lib/three.module.min.js'
import {outskirts,serviceScreen,serviceBarrier} from './sumitomo-rear.js'
import {vertices,indices,titles} from './sumitomo-parts.js'
import {groveWay} from './sumitomo-way.js'
import {workshop,finishNow,normals,meshStore} from './sumitomo-work.js'
import {asphalt,ground,lane,lower,rampY,rampEnd,edge,bank,descent,rim,service,turfLevel,surfaces,walls,rails,equipment,studs,kerb,signpost,board,obstructed,wallRail} from './sumitomo-front.js'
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
const canvas=39,roofBoard=40
const porchBoard=30,hinoki=1,cedar=2,endgrain=3,steel=4,lamp=5,road=6,lobby=7,rock=8,leaf=9,roof=10,ember=11,casework=12
// 近景の小部材も部屋単位で一つの索引バッファへ格納する。
function batch(store){
 const pos=[],col=[],style=[],uv=[],idx=store?.idx??[]
 // 傾いた前庭に置く家具だけ、平面で組んだ形を床の高さへ上げる。
 let rise=0
 const raise=h=>{rise=h}
 function vertex(p,t,k=0,f=1,u=0,v=0){
   if(store)return store.vertex(p.x,p.y+rise,p.z,t,k,f,u,v)
   col.push((t>>>16)&255,(t>>>8)&255,t&255)
   style.push(k,f)
   uv.push(u,v)
   return pos.push(p.x,p.y+rise,p.z)/3-1
 }
 function face(a,b,c,d){idx.push(a,b,c,a,c,d)}
 function quad(a,b,c,d,t,k,f,w=a.distanceTo(b),h=b.distanceTo(c),off=0){
   face(vertex(a,t,k,f,off,0),vertex(b,t,k,f,off+w,0),vertex(c,t,k,f,off+w,h),vertex(d,t,k,f,off,h))
 }
 // vertex は座標値だけを記録する。棒と箱の各頂点で新しいベクトルを残さない。
 const sample=V(),axis=V(),side=V(),across=V(),spoke=V()
 function block(o,u,y,z,t,k,f){
   const first=store?.count??pos.length/3
   for(let j=0;j<8;j++)vertex(sample.copy(o).addScaledVector(u,j&1?.5:-.5).addScaledVector(y,j&2?.5:-.5).addScaledVector(z,j&4?.5:-.5),t,k,f)
   for(const [a,b,c,d]of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])face(first+a,first+b,first+c,first+d)
 }
 function box(x,y,z,w,h,d,t,k,f){block(V(x,y,z),V(w,0,0),V(0,h,0),V(0,0,d),t,k,f)}
 function rod(a,b,r,t,k,n=7,top=r,f=1){
   const w=axis.copy(b).sub(a).normalize(),u=side.copy(w).cross(Math.abs(w.y)<.89?Y:X).normalize(),v=across.copy(w).cross(u)
   const first=store?.count??pos.length/3
   for(let i=0;i<n;i++){
     const q=twopi*i/n,d=spoke.copy(u).multiplyScalar(Math.cos(q)).addScaledVector(v,Math.sin(q))
     vertex(sample.copy(a).addScaledVector(d,r),t,k,f)
     vertex(sample.copy(b).addScaledVector(d,top),t,k,f)
     const h=first+i*2,j=first+(i+1)%n*2
     face(h,j,j+1,h+1)
     if(i>0&&i<n-1)idx.push(first,j,h,first+1,h+1,j+1)
   }
 }
 // 大きな形は属性ごとに区切って確定する。
 function* geometry(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
   yield
   geo.setAttribute('style',new T.Float32BufferAttribute(style,2))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   yield
   geo.setIndex(idx)
   yield
   geo.computeBoundingSphere()
   return geo
 }
 function* pack(parent,name,material){
   const geo=yield* (store?store.geometry():geometry())
   const m=new T.Mesh(geo,material)
   m.name=name;parent.add(m)
   return m
 }
 const finish=(parent,name,material)=>finishNow(pack(parent,name,material))
 return {vertex,quad,face,block,rod,box,finish,pack,raise,idx,get pos(){return store?store.pos:pos},col,style,uv}
}
function material(light){
 const {sun,night,after,dusk,rain,captureFloor,shadowTransform,nearTransform,shadow,closeShadow,coarse}=light.uniforms
 const head=`
 varying vec3 P,C,W;
 varying vec2 S,st;
 uniform vec4 entrySwing;
 `
 return new T.ShaderMaterial({uniforms:{entrySwing:{value:new T.Vector4(1,0,1,0)},forestTime:{value:0},forestLamp:{value:new T.Vector2()},handLight:{value:new T.Vector4(0,0,0,0)},vacancy:{value:-1},sun,night,after,dusk,rain,captureFloor,shadowTransform,nearTransform,shadow,closeShadow,coarse},vertexColors:true,side:T.DoubleSide,
 vertexShader:head+`
 attribute vec2 style;
 void main(){
   P=position;C=color;S=style;st=uv;
   vec4 p=vec4(position,1.);
   if(style.x>=94.&&style.x<=98.){
     bool left=position.z< -4.552;
     float side=left?1.:-1.;
     vec2 axis=vec2(7.54,left?-5.35:-3.754),dir=left?entrySwing.xy:entrySwing.zw;
     mat2 turn=mat2(dir.x,-dir.y,dir.y,dir.x);
     if(style.x==94.||style.x==97.){
       p.xz=turn*(p.xz-axis)+axis;
       S.x-=90.;
     }else{
       vec2 a=turn*vec2(-.236,side*.112);
       vec2 b=vec2(.104,side*.314);
       float d=length(b-a);
       vec2 u=(b-a)/d;
       float m=(.229*.229-.197*.197+d*d)/max(2.*d,.001);
       vec2 elbow=a+u*m+side*vec2(u.y,-u.x)*sqrt(max(0.,.229*.229-m*m));
       if(style.x==98.)p.xz+=elbow;
       else{
         vec2 start=style.x==95.?a:b,along=normalize(elbow-start);
         p.xz=axis+start+mat2(along.x,along.y,-along.y,along.x)*(p.xz-axis);
       }
       S.x=4.;
     }
     P=p.xyz;
   }
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     if(style.x==0.)P=p.xyz;
     // 苗の名札。10月の接写P1211125と12日夜29.16秒は桃色が大半で、黄色が混じる。
     if(color.r>.99&&color.g>.92&&color.b<.33&&fract(sin(instanceMatrix[3].z*417.3)*43.7)<.84)C=vec3(1.,.47,.71);
   #endif
   vec4 world=modelMatrix*p;
   W=world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:head+`
 uniform float forestTime;
 uniform vec2 forestLamp;
 uniform vec4 handLight;
 uniform float vacancy;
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
 uniform mat4 shadowTransform,nearTransform;
 uniform sampler2D shadow,closeShadow;
 uniform float coarse;
 // 会場と同じ影の深度を読む。日傘、樹木、軒が前庭と外壁へ落とす影を街路の影とつなぐ。
 float sunlit(vec3 w,vec3 n){
   vec3 q=(nearTransform*vec4(w+n*.016,1.)).xyz*.5+.5;
   if(max(abs(q.x-.5),abs(q.y-.5))>.497||q.z>1.||q.z<0.){
     q=(shadowTransform*vec4(w+n*coarse,1.)).xyz*.5+.5;
     if(max(abs(q.x-.5),abs(q.y-.5))>.498)return 1.;
     return smoothstep(-.00022,.0001,texture2D(shadow,q.xy).r-q.z);
   }
   vec2 at=q.xy*vec2(textureSize(closeShadow,0))-.5,t=fract(at);
   ivec2 a=ivec2(floor(at));
   vec4 d=vec4(texelFetch(closeShadow,a,0).r,texelFetch(closeShadow,a+ivec2(1,0),0).r,
               texelFetch(closeShadow,a+ivec2(0,1),0).r,texelFetch(closeShadow,a+ivec2(1,1),0).r);
   vec4 v=smoothstep(-.000083,.000039,d-q.z);
   return mix(mix(v.x,v.y,t.x),mix(v.z,v.w,t.x),t.y);
 }
 vec3 site(vec3 w){
   vec2 d=w.xz-vec2(434.418,-59.655);
   return vec3(${c}*d.x-(${s})*d.y,w.y,(${s})*d.x+${c}*d.y);
 }
 // 北と東の軒の縁（点群の母線）を見上げる角の余弦。1は軒の奥、0以下は空が真上まで開く。
 float eaveCos(vec3 q){
   vec2 north=vec2(3.61-.0862*(q.x+2.26)-q.z,max(.02,5.66-.1125*(q.x+2.26)-q.y));
   vec2 east=vec2(q.x+2.24,max(.02,5.66+.1083*(q.z-3.61)-q.y));
   return min(north.x/length(north),east.x/length(east));
 }
 void main(){
   if(W.y<captureFloor)discard;
   vec3 N=normalize(cross(dFdx(W),dFdy(W))),V=normalize(cameraPosition-W);
   vec3 R=reflect(-V,N);
   float k=floor(S.x+.5);
   bool cloth=k==39.,roofing=k==40.||k==36.;
   if(cloth)k=0.;
   if(k==40.)k=1.;
   float l=max(0.,dot(sun,N)),rim=pow(clamp(1.-abs(dot(N,V)),0.,1.),3.);
   float sky=clamp(max(night,after),0.,1.);
   float soft=.55+.24*max(0.,N.y)+.1*abs(N.x+.43*N.z);
   vec3 day=mix(vec3(.98,1.,1.05),vec3(1.16,.83,.68),dusk)*(.46*l+soft);
   vec3 evening=vec3(.135,.155,.23)*(.75+soft*.32);
   float wall=clamp((1.6-P.z)*.34,0.,1.)*clamp((1.7+P.x)*.32,0.,1.);
   float yard=1.-smoothstep(2.,5.6,P.y);
   float shade=1.-wall*yard*.36;
   float wet=clamp(rain,0.,1.);
   // 屋外の面。昼は、日向の直射・軒の縁までの見通し角で決まる天空光・地面の照り返しに分ける。
   // 軒裏と銘板の壁は街路の露出で暗く、軒下へ入ると目が慣れて明るい。協会137・162、入場映像11.53・20.94・23.14秒の色を基準にした。
   vec3 Q=site(W);
   float outside=roofing||Q.z>-1.12||Q.x<.06||(Q.x<7.56&&Q.z>-5.6)?1.:0.;
   if(outside>.5&&sky<1.){
     float rise=roofing?-1.:eaveCos(Q);
     float side=rise>0.?sqrt(1.-rise*rise):1.;
     float recess=Q.x>.06&&Q.x<7.56?smoothstep(-.9,-3.,Q.z):0.;
     float open=.5-.5*rise,vertical=1.-N.y*N.y;
     float ambient=N.y>0.?.24+.3*open:.5,accustomed=N.y>0.?.98+.17*open:1.05;
     ambient=mix(ambient,(.16+.61*side)*(1.-.28*recess),vertical);
     accustomed=mix(accustomed,.93+.27*side,vertical);
     float direct=l>0.?l*sunlit(W,N):0.;
     if(cloth){ambient=accustomed=.8;direct=.25*max(direct,step(N.y,0.));}
     vec3 eye=site(cameraPosition);
     float away=length(max(vec2(eye.z-3.61+.0862*(eye.x+2.26),-2.3-eye.x),0.));
     float beyond=max(Q.z-3.61+.0862*(Q.x+2.26),-2.3-Q.x);
     float adapted=(1.-smoothstep(.5,7.,away))*(1.-smoothstep(.5,6.,beyond));
     if(k==4.)adapted*=.4;
     if(roofing){ambient=accustomed=.79;direct*=.3;}
     day=mix(vec3(.98,1.,1.04),vec3(1.16,.83,.68),dusk)*(mix(ambient,accustomed,adapted)+.6*direct*(1.-.85*wet));
     // 入場映像20.94・27.90秒。軒下の床と基礎は無彩色で、街路側の舗装だけが青い。
     if(k==6.||k==37.)day*=mix(vec3(1.),vec3(1.065,.995,.945),smoothstep(-.1,.55,rise));
     if(k==38.)day*=mix(vec3(1.),vec3(.85,.845,.85),smoothstep(-.1,.55,rise));
     shade=1.;
   }
   float indoorDay=(1.-sky)*(1.-outside);
   vec3 light=mix(day*shade,evening,sky),paint=C;
   float range=length(cameraPosition-W);
   if(k==1.||k==10.||k==30.||k==36.){
     vec2 a=k!=10.&&k!=36.?st:vec2(P.y+P.z*(abs(N.y)>.68?1.:0.),abs(N.x)>.75?P.z:P.x);
     float streak=grainValue(vec2(a.x*1.07,a.y*19.));
     float grain=.073*streak+.038*grainValue(vec2(a.x*4.,a.y*92.));
     paint*=S.y*(.898+grain);
     // 日建設計の合板面。入口で木口を立体化したところ以外も溝の細い影を保つ。
     if(k==36.){
       // 西の面と高い棟の東の面は角から割り付ける。1枚1.82mの合板を隣の列と半枚ずらす（wood.jpの会期の写真）。
       if(abs(N.x)>.75)a.y+=P.x>40.?.42:P.z<-34.9?45.54:0.;
       float column=floor(a.y/.91+.0001),tier=a.x/1.82+.5*mod(column,2.);
       float channel=seam(a.y/.91,.011/.91);
       float band=hash(vec2(column,floor(tier)));
       paint*=.93+.07*band;
       paint=mix(paint,vec3(.86,.8,.74)*S.y,.42*step(.92,band));
       paint*=1.-.2*seam(tier,.004/1.82);
       paint=mix(paint,vec3(.174,.125,.096),channel*.8);
       light+=sky*channel*vec3(.013,.011,.008);
     }else if(k==10.)paint*=1.-.37*seam(a.y/.91,.006);
     if(k!=30.&&range<31.){
       vec2 seed=vec2(a.x*.93,a.y*3.3)+vec2(.07,.16);
       vec2 cell=floor(seed);
       vec2 delta=fract(seed)-.16-.68*vec2(hash(cell+4.),hash(cell+9.));
       float grainKnot=length(delta*vec2(1.,.48));
       float m=1.-smoothstep(.005,.027,grainKnot);
       float ring=1.-smoothstep(.001,.004,abs(grainKnot-.039));
       paint*=1.-(.49*m+.13*ring)*smoothstep(.23,.75,hash(cell+.19))*(1.-smoothstep(11.,30.,range));
     }
     light+=vec3(1.,.65,.36)*sky*(.045+.12*max(0.,N.y));
     // 入口の合板下面。P1211127と写真25の天井から斜壁へ落ちる明暗と細かな色むら。
     if(k==30.){
       float bay=(1.-smoothstep(8.3,14.,P.x))*smoothstep(-7.,-4.5,P.z);
       vec2 knots=vec2(P.x+P.z*.33,P.z+P.y*.48)*4.;
       vec2 id=floor(knots);
       vec2 offset=vec2(hash(id),hash(id+8.07));
       float d=length((fract(knots)-.17-.66*offset)*vec2(.75,1.));
       // 節は枚ごとに片寄り、大きさもそろわない（16.16秒）。
       if(outside>.5)d=d/(.45+.95*hash(id+2.7))+step(hash(id+5.3),.35+.4*grainValue(id*.31))*9.;
       paint*=1.-mix(.47*bay,.58,outside)*(1.-smoothstep(.014+.02*outside,.039+.038*outside,d))*(1.-smoothstep(.015+.03*outside,.07+.12*outside,fwidth(d)));
       // 合板は0.91×1.82m。隣の列と半枚ずらした継ぎ目が横に通る。
       if(outside>.5)paint*=1.-.62*seam(st.x/1.82+.5*mod(floor((S.y-.951)/.036+.5),2.),.0035/1.82);
       light+=vec3(.426,.416,.346)*bay*indoorDay*(.65+.35*smoothstep(-4.7,-1.27,P.z));
     }
     // 東の軒裏は店の角まで一様なクリーム色に見える（10月12日夜29.16〜36.15秒）。
     if(k==30.&&sky>0.)light+=sky*vec3(.4,.385,.31)*(1.-smoothstep(-1.2,.4,P.x))*(1.-smoothstep(-5.,-1.,P.z));
     // 北東角の軒裏だけ。万博散歩 10.40 / 13.50秒。白い点と、壁際の広い反射は別。
     if(k==30.&&sky>0.){
       float area=smoothstep(-5.46,-2.6,P.z)*(1.-smoothstep(8.,16.,P.x));
       float edge=fall((P-vec3(3.13,4.05,-.19))*vec3(.335,.59,.66));
       float side=fall((P-vec3(-1.12,4.64,-1.05))*vec3(.52,.42,.49));
       float face=fall((P-vec3(8.45,3.89,1.35))*vec3(.37,.63,.62));
       float led=fall((P-vec3(.497,5.077,2.174))*vec3(4.5,4.,4.5));
       light+=sky*(vec3(.427,.478,.495)*area+vec3(.352,.43,.55)*edge
                    +vec3(.253,.317,.368)*side+vec3(.372,.403,.445)*face+vec3(.68,.91,1.27)*led);
     }
   }else if(k==22.){
     // 日新の352秒、建14・44。5層は等厚で仮置き。遠方は平均色に戻す。
     float layer=st.y*5.;
     float aa=1.-smoothstep(.25,1.02,fwidth(layer));
     float band=mod(floor(layer),2.);
     float vein=grainValue(st*vec2(49.,19.));
     paint*=S.y*(.92+aa*(.12-.28*band+.081*(vein-.5)));
   }else if(k==2.||k==3.||k==34.||k==35.){
     bool entry=k>=34.;
     if(entry)k-=32.;
     float transition=entry?smoothstep(10.35,15.9,P.x):0.;
     if(entry)paint*=mix(vec3(1.),vec3(.97,.955,.94),transition);
     vec2 v=P.z>4.&&k==2.?vec2(P.x,P.z+P.y):st;
     float on=1.-smoothstep(8.,27.,range);
     float root=grainValue(v*vec2(1.3,13.)+S.y*44.);
     float w=v.y+.015*root+.0045*grainValue(v*vec2(4.,32.));
     float ring=k==3.?length((v-(P.z>4.?vec2(.0275):vec2(.026,.044)))*vec2(.85,1.)):w;
     float stria=sin(1120.*ring+root*2.)*(1.-smoothstep(.002,.006,fwidth(ring)));
     float grain=(.048*stria+.063*grainValue(vec2(v.x*11.,w*145.))-.03)*on;
     paint*=S.y*(.915+.17*root+grain);
     if(k==3.&&!entry)paint*=.76;
     // 25、P1211125、P1211127。節の位置は固定の疑似乱数。木口は材ごとに年輪の中心をずらす。
     if(entry){
       float seed=floor((P.y-v.y)*250.+.517);
       float cell=floor(v.x*3.4);
       vec2 r=vec2(hash(vec2(cell,seed)),hash(vec2(seed+13.,cell)));
       float dx=v.x-(cell+.165+.67*r.x)/3.4;
       vec2 p=vec2(dx,v.y-(.008+.064*r.y));
       float width=max(fwidth(v.x),fwidth(v.y));
       float detail=1.-smoothstep(.005,.023,width);
       if(k==3.){
         vec2 delta=v-(vec2(.011,.009)+r*vec2(.059,.056));
         float radius=length(delta*vec2(.83+.24*r.y,1.))+.0014*root;
         float a=sin(1310.*radius+2.3*root);
         float bevel=min(min(v.x,v.y),.006);
         paint*=vec3(.989,1.013,1.058)*(.981+.046*a*(1.-smoothstep(.0015,.005,fwidth(radius)))+.042*smoothstep(.0,.002,bevel));
       }else{
         float d=length(p*vec2(.76,1.)) / (.004+.009*r.x);
         float knot=1.-smoothstep(.49,1.22,d);
         float pore=exp(-d*.65)*sin(12.*d)*(1.-smoothstep(.27,1.,fwidth(d)));
         paint*=1.-detail*(vec3(.36,.47,.5)*knot+.06*pore);
       }
       // 植林写真04。箱の奥の板に回る昼の光。前板・夜間の灯具を除外。
       if(P.x>-.128&&P.x<.08&&P.z< -11.05&&P.z> -26.65&&P.y<1.92){
         float bounce=smoothstep(-.128,-.034,P.x);
         light+=(1.-sky)*bounce*vec3(.1,.093,.086);
       }
       float edgeLight=pow(max(0.,dot(R,normalize(vec3(.21,.64,-.75)))),11.);
       light+=vec3(.063,.056,.052)*edgeLight*(.67+.47*root);
       float bayLight=1.-smoothstep(5.83,10.47,max(P.x,-P.z));
       light+=indoorDay*vec3(.197,.208,.237)*(.49+.51*bayLight)*(1.-transition);
       // 10月12日の8.88〜14.08秒。開口の袖だけに明るい縦の返り。器具と時刻は決めない。
       float reveal=(1.-smoothstep(.11,.31,abs(P.x-6.19)))*smoothstep(-2.02,-1.797,P.z)*(1.-smoothstep(-.937,-.807,P.z));
       float slope=1.-smoothstep(.25,.65,abs(P.z+.91*P.x));
       float front=smoothstep(6.265,6.6,P.x)*smoothstep(-1.41,-1.098,P.z)*(1.-transition);
       float alcove=smoothstep(-5.36,-.57,P.z);
       light+=indoorDay*(vec3(.192,.21,.246)*front+vec3(.095,.097,.123)*slope*alcove);
       light*=mix(vec3(1.),vec3(.795,.699,.672),indoorDay*reveal);
       light+=vec3(.317,.274,.234)*reveal*sky;
     }
     if(k==2.)paint*=.75+.25*smoothstep(0.,.006,v.y);
     if(outside>.5&&k==2.&&abs(N.y)<.5){
       float panel=floor(v.x/.91+.0001),row=floor((P.y-v.y)*250.+.517);
       vec2 r=vec2(hash(vec2(panel,row)),hash(vec2(row+5.,panel*3.1+.7)));
       paint*=mix(vec3(1.),vec3(.95,.87,.79),smoothstep(.87,.95,r.x)*(.35+.65*r.y));
       paint*=(.93+.11*r.y)*(1.-.75*seam(v.x/.91,.0035/.91));
     }
     light+=vec3(.146,.123,.095)*indoorDay+mix(vec3(.29,.161,.083),vec3(.3,.3,.265),outside)*sky;
     light+=vec3(.33,.245,.16)*(.12+.88*sky)*fall((P-vec3(2.28,2.154,-2.03))*vec3(.64,2.,.64));
     // 出隅から奥の扉へ、夜に軒裏から回り込む光。東壁の別の列には広げない。
     if(sky>0.&&P.x>-.3&&P.x<16.&&P.z> -6.&&P.z<.32){
       float bay=(1.-smoothstep(7.58,16.,P.x))*smoothstep(-6.,-5.42,P.z);
       float corner=fall((P-vec3(.02,2.56,-2.65))*vec3(1.2,.6,.68));
       float base=fall((P-vec3(6.5,.53,-5.23))*vec3(.84,1.3,1.56));
       light+=sky*(bay*vec3(.03,.03,.03)+corner*vec3(.4,.38,.33)+base*vec3(.3,.29,.26));
     }
   }else if(k==4.){
     light+=vec3(.51,.56,.61)*(.29*rim+.56*pow(max(0.,1.-abs(R.y-.38)),9.))*(1.-sky*.57);
   }else if(k==29.){
     // 東側の芝。通路に沿う法面と店両側で同じ粒度を使う。
     vec2 grass=P.xz*vec2(1.28,1.);
     float lawn=grainValue(grass*3.7);
     float tuft=grainValue(grass*vec2(41.,28.));
     float tips=grainValue(grass*vec2(113.,221.));
     float on=1.-smoothstep(3.,13.,range);
     float edge=P.z> -27.43?.83:1.;
     if(P.z> -27.43)paint=mix(C,vec3(.49,.522,.243),edge);
     paint*=mix(1.,.81+.35*lawn+on*(.37*(tuft-.5)+.45*(tips-.5)),edge);
     float railShade=.71+.29*smoothstep(0.,.18,abs(abs(P.z+30.79)-1.14));
     paint*=railShade;
     if(P.z< -34.82){
       // 4、5月の点群水平10cm集約。外周は芝、作業側は踏みあとと乾いた地面。
       float sparse=grainValue(P.xz*1.12)*.61+lawn*.39;
       float bare=smoothstep(-3.35,-2.,P.x+sparse-.5)*smoothstep(.26,.66,sparse+.17);
       paint=mix(paint,vec3(.65,.553,.452)*(.65+.23*lawn+.31*tips+.2*tuft),bare);
       for(int i=0;i<3;i++){
         float z=i==0?-36.95:(i==1?-40.3:-43.3);
         vec2 q=P.xz-vec2(-2.9,z);
         paint*=1.-.46*fall(vec3(q.x,0.,q.y)*1.81);
         paint*=1.-.43*fall(vec3(q.x-1.974,0.,q.y)*1.94);
         paint*=1.-(.24-.18*sky)*(1.-smoothstep(1.11,1.41,max(abs(q.x-1.624),abs(q.y))));
       }
     }
   }else if(k==6.||k==37.||k==38.){
     vec2 lay=abs(N.y)<.7?vec2(P.x+P.z,P.y):P.xz;
     float fleck=grainValue(lay*262.)-.5;
     paint*=1.+fleck*(k==38.?.05:.17)*(1.-smoothstep(2.,10.,range));
     // 前庭の粗い舗装。協会の実写では青みの灰色に、白い骨材の粒と緩い色むらがある。
     if(k==37.){
       float chip=grainValue(P.xz*171.),stain=grainValue(P.xz*31.);
       float near=1.-smoothstep(4.,19.,range);
       paint*=.985+near*(.1*(chip-.5)+.04*(stain-.5))+.055*(grainValue(P.xz*.71)-.5);
       paint+=near*.035*smoothstep(.71,.93,chip);
       // 透水性の粒と粒のすき間。4Kの足元で5〜7mm。
       // 入場映像20.94秒の床。約1cmの粒のまわりに黒い隙間がまだらに残る。
       paint*=1.-.34*(1.-smoothstep(1.2,5.,range))*(1.-smoothstep(.14,.44,grainValue(P.xz*158.)+.16*(grainValue(P.xz*21.)-.5)));
     }
     // 打放しの腰壁と縁石。型枠の薄い色むらと小さい気泡。
     if(k==38.){
       vec2 face=vec2(P.x+P.z,abs(N.y)>.7?P.z-P.x:P.y);
       paint*=.955+.075*grainValue(face*vec2(2.7,5.9))-.035*step(.965,hash(floor(face*83.)))*(1.-smoothstep(2.,8.,range));
     }
     light+=vec3(.25,.24,.22)*sky*(.4+smoothstep(-2.,2.,P.z));
     light+=wet*rim*vec3(.26,.27,.36);
     // 扉前の舗装にだけ当たる光。黒い前室の反射・ランタンとは独立。
     if(sky>0.&&P.x>3.&&P.x<7.54&&P.z<0.&&P.z> -5.46&&N.y>.8){
       float entry=fall((P-vec3(6.78,-.29,-3.91))*vec3(.83,2.,.69));
       light+=sky*vec3(.962,.975,.945)*entry;
     }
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
     // 入場映像26.87・27.90秒。外から見える扉と枠は黒でなく焦げ茶（42,32,30）。前室の側は暗いまま。
     if(k==7.&&P.x<7.53&&P.z<-1.7&&P.z> -5.6)light+=(1.-sky)*vec3(1.2,.87,.66)*(1.-.45*smoothstep(3.,14.,range));
     if(k==12.)light+=vec3(.81,.33,.13)*rim;
     if(k==12.&&P.y<.4)light+=vec3(.48,.21,.11);
   }
   if(handLight.w>.5 && k==7.){
     vec3 delta=handLight.xyz-P;
     float dd=dot(delta,delta);
     float incidence=max(.0,dot(N,vec3(${c}*delta.x+${s}*delta.z,delta.y,-(${s})*delta.x+${c}*delta.z))*inversesqrt(.0001+dd));
     light+=vec3(1.,.373,.084)*(.18+.82*incidence)*.35/(.24+dd)*(1.-smoothstep(.36,4.,dd));
   }
   // 10月12日夜、東壁と店に向かう軒下の点灯域。照度の実測は未取得。
   if(P.z< -4.&&P.z> -31.&&P.x> -3.6&&P.x<.24){
     float wash=smoothstep(-31.,-27.,P.z)*(1.-smoothstep(-10.5,-4.,P.z));
     wash*=smoothstep(-3.6,-1.5,P.x)*(1.-smoothstep(.1,.24,P.x));
     wash*=1.-smoothstep(1.22,3.27,P.y);
     light+=vec3(.33,.30,.257)*wash*1.37*sky;
   }
   if(P.z< -27.6&&P.x> -4.4&&P.x<13.&&P.y<3.6){
     float canopy=fall((P-vec3(1.59,1.09,-29.41))*vec3(.44,.53,.72));
     float hall=smoothstep(3.,6.08,P.x)*(1.-smoothstep(1.93,3.2,abs(P.z+32.38)));
     float arc=fall((P-vec3(1.82,1.92,-32.47))*vec3(.19,.46,.39));
     light+=vec3(.89,.79,.59)*canopy+vec3(.49,.44,.38)*arc;
     light=mix(light,vec3(.91,.895,.877)*(.86+soft*.25),hall);
   }
   if(P.x> -4.72&&P.x<1.26&&P.z<2.5&&P.z> -33.7&&P.y<5.4){
     float i=clamp(floor((-.326-P.z)/2.291+.5),0.,12.);
     float along=-.326-i*2.291;
     float towards=step(P.z,-28.56);
     along=mix(along,P.z< -30.3?-31.29:-29.31,towards);
     vec3 led=vec3(mix(-1.51,-.77,towards),5.006+.0995*along,along);
     vec3 rel=P-led;
     float plane=dot(rel,vec3(.324+.0098*along,.95+.0015*(-along),-.093));
     float hot=fall(rel*vec3(3.7,3.,3.7));
     float q=max(-plane,0.);
     float above=1.-smoothstep(-.4,-.015,plane);
     float beam=exp(-dot(rel.xz,rel.xz)/(.27+.23*q*q));
     float fade=(1.-smoothstep(1.5,2.37,abs(P.z+15.775)-15.515));
     fade*=1.-smoothstep(.02,mix(.18,1.26,towards),P.x);
     light+=sky*fade*(vec3(.81,.724,.587)*hot+vec3(.378,.492,.544)*beam*above);
   }
   if((k==0.||k==4.)&&sky>0.&&P.z>-.65&&P.z<4.7&&P.x> -4.4&&P.x<.01&&P.y<1.93){
     // 待機列の黄色い帯と支柱。自発光にせず足元側の反射を弱く残す。
     float returnLight=fall((P-vec3(-1.84,.78,1.74))*vec3(.53,.79,.49));
     light+=sky*vec3(.31,.296,.225)*returnLight*smoothstep(-.65,.05,P.z);
   }
   vec3 rgb=paint*light;
   // 東の壁と苗棚の板、その上の軒裏。昼は軒の陰の灰みの木（会期写真P1199926の178,151,127）、
   // 夜は床より暗い灰色の木（10月12日32.16秒の83,78,72、軒裏112,104,87）に合わせる。
   if(P.x> -8.&&P.x<.3&&P.z< -2.5&&P.z> -28.&&(k==1.||k==2.||k==3.||k==30.||k==34.||k==35.)){
     float east=(1.-smoothstep(-6.,-2.5,P.z))*smoothstep(-28.,-26.,P.z),under=smoothstep(.3,.5,-N.y);
     east*=max(under,step(-1.2,P.x));
     float grey=dot(rgb,vec3(.3,.59,.11));
     vec3 dayWood=mix(vec3(grey),rgb,mix(.7,1.,under))*mix(.79+.09*smoothstep(.6,2.2,P.y),.9,under);
     vec3 nightWood=mix(vec3(grey),rgb,.36)*mix(vec3(.5,.49,.475),vec3(.98),under);
     rgb=mix(rgb,mix(dayWood,nightWood,sky),east);
   }
   // 9/26の360度取材、34.67〜45.72秒。黒い両側壁の床の映り込みは視点の移動に追従。
   if(k==21.){
     vec3 ray=vec3(${c}*R.x-(${s})*R.z,R.y,(${s})*R.x+${c}*R.z);
     bool floorFace=N.y>.8;
     bool wallFace=abs(N.y)<.3;
     float dist=floorFace?0.:(P.y+.2755)/max(-ray.y,.002);
     vec2 foot=P.xz+ray.xz*dist;
     float spots=0.;
     if(floorFace||(wallFace&&ray.y<-.015&&dist<11.)){
       float d=min(abs(foot.x-9.49),min(abs(foot.x-11.616),abs(foot.x-13.516)));
       float r=length(vec2(d,foot.y+3.65));
       float width=1.+.156*dist;
       spots=(exp(-3.47*r*r/width)+.17*exp(-.67*r*r/width))/width;
     }
     if(floorFace){
       float spill=(1.-smoothstep(7.54,10.37,P.x))*(.024+.488*(entrySwing.x+entrySwing.z));
       rgb=C*(.15+.032*grainValue(P.xz*72.)+.548*spill)+spots*vec3(1.15,.818,.586);
       rgb+=vec3(.11,.053,.021)*smoothstep(13.53,14.59,P.x);
     }else{
       rgb=C*(.195+.042*rim)+spots*vec3(.575,.375,.24);
       if(wallFace&&ray.x>.04&&P.x<14.6){
         vec2 q=P.yz+ray.yz*((14.603-P.x)/ray.x);
         float dy=min(abs(q.x-.919),abs(q.x-1.482));
         float dz=abs(mod(q.y+3.753,.224)-.112);
         // 受取棚の窪みを横から見た拡散。距離が開くほど縁がぼけ、2列の隙間に薄く光が回る。
         float blur=1.+.057*pow(14.603-P.x,2.);
         float hot=(1.-smoothstep(.711,1.21,abs(q.y+3.641)))*exp(-24.*dy*dy/blur)/blur;
         if(vacancy>=0.){
           vec2 gap=q-vec2(vacancy<9.?.919:1.482,-3.641+(mod(vacancy,9.)-4.)*.224);
           hot*=smoothstep(.048,.173,length(gap));
         }
         rgb+=vec3(.162,.048,.015)*hot*(.45+.57*rim+.079*exp(-148.*dz*dz));
       }
       // 奥の誘導灯の青い照り返し。壁画のある斜め面には奥の灯りは直接入らない。
       float b=exp(-abs(P.y-1.934)*6.3-abs(P.x-12.41)*.93);
       if(P.z< -4.837){
         rgb*=vec3(.71,.76,.81);
         float oblique=exp(-.84*abs(P.x-9.51)-.77*abs(P.y-.49));
         rgb+=vec3(.018,.013,.009)*oblique;
         b=0.;
       }
       rgb+=vec3(.024,.101,.168)*b;
     }
   }
   // 会期の受取棚。上の青い反射と、ランタン二列が棚の内側と立上がりへ落とす光。
   if(P.x>13.21&&P.x<15.2&&P.z> -4.88&&P.z< -2.44&&P.y<2.27&&(k==7.||k==12.||k==21.)){
     float z=abs(P.z+3.641),x=abs(P.x-14.637);
     float dz=abs(mod(P.z+3.753,.224)-.112);
     float y=min(abs(P.y-.919),abs(P.y-1.482));
     float cool=fall((P-vec3(14.41,2.31,-4.0))*vec3(1.55,1.9,1.35));
     float spill=(1.-smoothstep(.88,1.24,z))*exp(-4.5*x*x);
     // 灯の光はくぼみの中だけを照らし、壁の正面は青灰のまま残る。
     float bay=k==12.?smoothstep(14.413,14.43,P.x):0.;
     float hot=(1.-smoothstep(.9,1.2,z))*exp(-13.*y*y)*(.68+.3*exp(-114.*dz*dz));
     if(vacancy>=0.){
       vec2 gap=P.yz-vec2(vacancy<9.?.919:1.482,-3.641+(mod(vacancy,9.)-4.)*.224);
       hot*=smoothstep(.032,.216,length(gap));
     }
     if(k==12.)rgb=C*mix(.25+.16*smoothstep(.75,-.2,P.y),.13,bay);
     rgb+=vec3(.015,.09,.17)*cool*(1.-bay)+C*vec3(1.08,.62,.33)*hot*(.5+.8*exp(-9.*(P.y<1.3?P.y-.7955:P.y-1.3585)))*bay+vec3(.2,.075,.018)*hot*(1.-bay)*.22;
     rgb+=vec3(.17,.145,.12)*spill*exp(-2.6*max(P.y+.289,0.))*(1.-bay);
   }
   if(k==13.)rgb=C*(.49+.64*sky);
   #ifdef USE_INSTANCING
   if(k==12.)rgb*=mix(1.,.34,smoothstep(.2,.226,P.y));
   #endif
   // 模型室の帯の支柱は屋内。実写の丸い脚にある筋と筒の暗い側。光量は近似。
   if(k==23.){
     float stripe=pow(abs(dot(R.xz,vec2(.89,-.456))),8.);
     float key=.47+.21*(1.-abs(R.y))+.32*stripe+.145*rim;
     if(N.y>.98){
       vec2 foot=P.xz-vec2(32.481,-32.193);
       foot.y-=1.432*clamp(floor(foot.y/1.432+.5),-1.,1.);
       float band=abs(dot(foot,vec2(.88,.475)))/max(.016,length(foot));
       key+=.27*pow(band,12.)+.18*smoothstep(.131,.146,length(foot));
     }
     rgb=C*key;
   }
   if(k==14.){
     // 室内は外部の夕刻の色と雨を直接受けない。間接光と入口側の外光。
     float side=abs(P.z+32.16);
     float h=P.y+.859;
     float cove=exp(-abs(side-2.11)*2.45-abs(h-2.77)*2.7);
     float wash=(exp(-abs(h-.21)*2.8)+exp(-abs(h-2.33)*4.2))*smoothstep(3.75,4.5,side);
     float ambient=.931+.043*max(N.y,0.)-.039*abs(N.x);
     ambient-=.128*smoothstep(2.38,3.75,side);
     ambient-=.07*exp(-abs(h-1.05)*1.91);
     ambient-=.081*exp(-abs(h-.19)*2.7);
     ambient-=.063*exp(-abs(side-2.4)*3.8);
     if(h<.025)ambient-=.081*smoothstep(3.3,4.25,side);
     float daylight=(1.-sky)*.062*exp(-abs(P.x-6.)*.48);
     rgb=C*(ambient+daylight)+vec3(1.,.943,.871)*(.291*cove+.23*wash)*C;
     // 608.28秒の案内板の影。横からと611.97秒の逆方向でも中央の丸脚と四角い台が分かれる。
     if(abs(h)<.002&&P.x>31.67&&P.x<32.89&&side<.615){
       vec2 pos=P.xz-vec2(32.28,-32.124);
       vec2 d=abs(vec2(pos.x-.036*pos.y,pos.y))-vec2(.124,.318);
       float board=1.-smoothstep(-.018,.057,max(d.x,d.y));
       vec2 bar=P.xz-vec2(32.117,-32.177);
       float wire=1.-smoothstep(.004,.018,abs(abs(bar.y+.164*bar.x)-.035));
       rgb*=1.-.264*board-.311*wire*(1.-smoothstep(.099,.142,abs(bar.x)));
     }
     // 折上げの両端から白い反射。中央の格子面の明暗は下地とは別。
     if(h>2.5&&side<2.32&&P.x>6.08&&P.x<32.91){
       float hi=smoothstep(2.86,4.14,h);
       float edge=smoothstep(.63,2.18,side);
       rgb*=mix(vec3(1.),vec3(.613,.64,.681)+edge*.13,hi);
       // 632.46秒の格子両側と643.48秒の扉側。列の両端で範囲を打ち切る。
       float rimTop=length(vec2(side-2.207,h-4.148));
       rgb+=vec3(.76,.933,1.17)*(.39*cove+.183*edge*hi+.58*exp(-rimTop*9.6));
       if(h>4.115&&side<.7){
         float dx=P.x-7.49;
         float r=length(vec2(dx-2.648*clamp(floor(dx/2.648+.5),0.,9.),side));
         rgb+=vec3(1.,.957,.892)*(.24*exp(-16.4*r)+.078*exp(-88.*r*r));
       }
     }
     rgb*=S.y;
   }
   if(k==5.)rgb=C*S.y;
   if(k==15.){
     // 柱の反射方向で側壁・床・天井・奥を求める。展示面は鏡上では枠と吊材まで。
     vec3 d=vec3(-(${c})*V.x+(${s})*V.z,-V.y,-(${s})*V.x-(${c})*V.z);
     if(abs(${c}*N.x-(${s})*N.z)>.5)d.x=-d.x;
     else d.z=-d.z;
     vec3 eye=P+vec3(0.,.859,32.16);
     vec3 hit=(vec3(d.x<0.?6.16:32.68,d.y<0.?0.:2.53,d.z<0.?-4.08:4.08)-eye)/(sign(d+1.e-7)*max(vec3(.00001),abs(d)));
     float dist=min(hit.x,min(hit.y,hit.z));
     vec3 q=eye+d*dist;
     vec3 mirror=vec3(.924,.902,.864);
     if(dist==hit.z){
       float start=d.z>0.?10.77:6.888;
       if(q.x>start-.1&&q.x<32.19){
         float j=floor((q.x-start)/.222+.5);
         vec2 p=vec2((q.x-start)/.222-j,(q.y-.603-.277*mod(j,2.))/.554);
         mirror-=.147*(1.-smoothstep(.038,.086,abs(p.x)));
         if(p.y>-.234&&p.y<2.236&&abs(fract(p.y+.5)-.5)<.231){
           float mixColor=1.-smoothstep(.3,.38,abs(p.x));
           mirror=mix(vec3(.866,.736,.531),d.x<0.?vec3(.912,.893,.842):vec3(.878,.691,.398),mixColor);
         }
       }
     }else if(dist==hit.y&&d.y<0.&&abs(q.z)<1.925)mirror=vec3(.48,.471,.456);
     else if(dist==hit.x&&d.x>0.&&abs(q.z)<1.578)mirror=vec3(.096,.091,.086);
     rgb=mirror*.902;
   }
   if(k==16.){
     // くり抜いた葉の地色。接近時の印刷は遅延読込の面に分ける。
     vec2 p=st/.263-.5;
     float a=length(vec2((p.x+p.y+.37)*1.81,(p.x-p.y)*4.1));
     float b=length(vec2((p.x-p.y-.24)*2.24,(p.x+p.y-.466)*5.6));
     float edge=smoothstep(.427,.503,max(abs(p.x),abs(p.y)));
     rgb=mix(C*vec3(.88,.91,.89),vec3(.992,.968,.941),.53*(1.-smoothstep(.93,1.,min(a,b))))*(.92-.12*edge);
   }
   if(k==17.||k==18.){
     vec3 q=vec3(40.57-P.x,P.y+.859,P.z+32.16);
     // 床下灯、ガラスの縁、地図上の壁洗いと窪みの読書灯。照度は未測定。
     // 台の蹴込みは周囲より一段暗く、灯りは下端と床だけに落ちる。
     vec2 edge=abs(q.xz-vec2(3.93,1.6915))-vec2(1.197,.6005);
     float nearest=length(max(edge,vec2(0.)))+min(max(edge.x,edge.y),0.);
     float glow=0.;
     if(q.y<.066){
       float offset=nearest+.054;
       glow=.79*exp(-abs(offset)*16.)+.23*exp(-abs(offset)*5.9);
       glow*=smoothstep(-.107,-.059,nearest);
     }
     float wash=.29*exp(-abs(q.z-4.28)*3.7-abs(q.y-3.72)*1.17)
          *(.51+.49*cos((q.x-1.215)*6.66));
     if(q.z>4.21&&q.y>3.12&&q.x>.17&&q.x<7.46){
       float top=exp(-pow(abs(3.782-q.y)*3.72,2.));
       wash+=.414*top*(.42+.58*pow(.5+.5*cos((q.x-1.215)*6.66),2.))*(1.-smoothstep(5.96,6.65,q.x));
     }
     float task=.387*fall((q-vec3(-.31,1.817,-.748))*vec3(3.2,2.48,3.26));
     float strength=.771+.144*max(0.,N.y)-.183*smoothstep(3.,3.91,q.y)+wash+task;
     if(q.y>3.879&&q.x>0.&&q.x<7.65&&q.z> -2.015&&abs(N.y)>.95){
       strength+=.398+.242*fall((q-vec3(3.32,3.894,.647))*vec3(.368,4.,.741));
     }
     // 案内の上辺中央が明るい。形は静止画に合わせ、色温度・照度は未計測。
     if(q.x>7.62&&q.x<7.67&&q.z>1.56)
       strength+=.73*fall((q-vec3(7.64,2.89,3.04))*vec3(13.,1.31,1.43));
     strength+=.086*fall((q-vec3(6.95,.141,0.))*vec3(.6,.98,.5));
     strength-=.154*exp(-abs(q.y-.12)*2.);
     if(q.y<.027){
       strength+=.126-.115*smoothstep(1.85,3.1,abs(q.z));
       strength-=.17+.115*exp(-abs(nearest)*2.8);
       strength+=.397*fall((q-vec3(.84,0.,.082))*vec3(1.58,1.,1.04));
     }
     if(q.z< -2.04&&q.x<1.922){
       strength*=.74+.69*fall((q-vec3(.971,.45,-2.776))*vec3(.91,.47,1.76));
     }
     if(k==18.){
       vec2 uv=vec2(q.x+.67*q.z,q.y);
       float g=grainValue(uv*vec2(68.,2.3))*.68+grainValue(uv*vec2(25.,.81))*.32;
       strength+=(g-.5)*.17;
     }
     // 映像の左にある年輪。読売の3視点を画面四隅で照合した相対位置。輪の細部は模式。
     if(abs(q.x+.310)<.001&&abs(q.z+.745)<.81&&abs(q.y-1.518)<.81){
       vec2 d=q.zy-vec2(-.745,1.518);
       float r=length(d);
       vec2 u=d/max(.001,r);
       float t=r*(1.+.027*sin(5.*u.y-3.*u.x)+.024*cos(4.*u.x)+.043*(grainValue(5.*d)-.5));
       float a=t*52.+.34*sin(24.*t)+.25*grainValue(d*28.);
       float lines=seam(a,.106)+.39*seam(a*.25,.053);
       float edge=1.-smoothstep(.63,.667,t);
       strength+=edge*(.047+.156*lines+.029*cos(t*67.));
       strength+=.134*exp(-pow(abs((t-.651)*92.),2.));
     }
     strength-=.115*smoothstep(1.56,3.69,abs(q.x-3.85));
     rgb=C*strength*S.y+vec3(.746,.544,.324)*glow;
     // 横画面右の袖壁に映る縦の青白い光。年輪面の上と床には天井からの光が届く。
     if(q.x<2.38&&q.z> -1.73&&q.z<2.72&&q.y<2.529){
       if(abs(q.x+.310)<.001&&q.z<1.611){
         float down=2.53-q.y;
         float dx=(q.z+.749)/(.068+.213*down);
         rgb+=vec3(.107,.083,.063)*exp(-dx*dx-abs(down-.422)*3.84);
         // 年輪の上に見える白い反射の位置は視点で移動する。光源の種類は未特定。
         vec2 slope=vec2(dot(V,vec3(-.144492,0.,-.989506))-.006,V.y+.033);
         vec2 glint=slope*vec2(9.12,10.42);
         float width=1.-smoothstep(1.421,1.655,abs(q.z+.06));
         rgb+=vec3(.126,.167,.211)*exp(-dot(glint,glint))*width*smoothstep(1.13,1.51,q.y);
         rgb+=vec3(.056,.061,.075)*fall((q-vec3(-.31,1.829,-.815))*vec3(1.,3.46,1.367));
         rgb+=vec3(.137,.112,.094)*fall((q-vec3(-.31,.627,-.154))*vec3(1.,1.19,.996));
         vec2 gap=abs(q.zy-vec2(.778,1.497))-vec2(.585,.347);
         rgb*=1.-.41*exp(-length(max(gap,vec2(0.)))*57.);
       }
       if(abs(q.z-1.611)<.001&&q.x<0.){
         float side=fall((q-vec3(-.159,1.513,1.611))*vec3(7.07,2.87,1.));
         rgb=rgb*.66+vec3(.036,.056,.084)*side;
       }
       if(q.y<.002&&q.z<2.715&&q.x>-.31){
         float pool=fall((q-vec3(.532,0.,.381))*vec3(.694,1.,.599));
         pool*=(1.-smoothstep(1.41,2.36,q.x))*(1.-smoothstep(1.46,2.10,abs(q.z-.38)));
         rgb+=vec3(.435,.447,.486)*pool;
         rgb*=.786+.214*smoothstep(0.,.24,q.x+.31);
       }
     }
     if(q.z>4.21&&q.y>2.01&&q.x>.18&&q.x<7.45){
       float haze=exp(-pow(abs(q.y-3.765)*4.11,2.))*(.45+.55*cos((q.x-1.215)*6.66));
       rgb+=vec3(.101,.102,.097)*max(haze,0.)*(1.-smoothstep(5.94,6.63,q.x));
     }
     // 階段上の小灯。天井と直交する壁への反射。映像の青いにじみ自体は写さない。
     if(q.y>3.12&&q.x<1.92&&q.z<-.56){
       float above=fall((q-vec3(.433,3.894,-1.604))*vec3(3.84,13.,5.3));
       float side=fall((q-vec3(.615,3.708,-2.03))*vec3(3.29,6.43,14.));
       rgb+=vec3(.115,.394,.578)*(above+side);
     }
   }
   if(k==19.||k==20.){
     // 9:38〜45の踊り場、下段の光と手すり。照度値や配光曲線は未特定。
     vec3 q=vec3(40.57-P.x,P.y+.859,-P.z-32.16);
     float foot=fall((q-vec3(.983,.46,3.043))*vec3(.98,.63,.927));
     float spot=fall((q-vec3(.961,1.908,6.102))*vec3(2.05,.36,2.29));
     float stair=fall((q-vec3(.968,2.67,9.136))*vec3(.92,.24,.79));
     float low=fall((q-vec3(.95,5.109,6.087))*vec3(1.51,2.7,1.63));
     float reflectance=.098+.103*stair+.322*low+.21*foot+.081*spot;
     float sheen=pow(abs(N.y),3.)*(.22*stair+.161*foot+.335*spot);
     float edgeStrip=exp(-pow(abs(q.x-.967)*1.85,2.))*smoothstep(8.,9.8,q.z);
     sheen+=.196*edgeStrip*max(0.,N.y);
     if(q.z>7.718&&q.y>1.95)reflectance+=.13*stair+.116*edgeStrip;
     if(q.z>5.68&&q.z<7.62&&q.y>1.907&&q.y<1.922)sheen+=.084;
     rgb=vec3(.023,.019,.027)+C*(reflectance+sheen+vec3(1.,.927,.844)*(.71*foot+.798*spot))
         +vec3(.045,.005,.01)*fall((q-vec3(.038,1.106,2.21))*5.9);
     if(q.z>5.88&&q.z<7.55&&q.y>1.9083&&q.y<1.9131&&q.x>.21&&q.x<1.71)
       rgb+=vec3(.159,.143,.116)*(.256+.744*abs(N.y));
     // 奥の横帯は輪郭と明暗のみ。梁か照明器具かの同定は保留。
     if(abs(q.z-10.888)<.0005&&q.y>4.86&&q.y<5.42){
       float band=(1.-smoothstep(.225,.25,abs(q.y-5.14)))*exp(-pow(abs(q.x-1.075)*1.48,2.));
       rgb+=vec3(.232,.207,.174)*band;
     }
     if(abs(q.x-.0085)<.0005){
       float edgeLight=fall((q-vec3(.01,2.244,5.955))*vec3(8.,7.,9.))+fall((q-vec3(.01,3.827,10.738))*vec3(8.,7.,9.));
       rgb+=vec3(.143,.114,.083)*edgeLight;
     }
     if(k==20.){
       float ray=pow(max(0.,dot(R,normalize(vec3(.365,.83,-.47)))),8.);
       vec3 L=vec3(q.x-.95,5.092-q.y,q.z-6.087);
       vec3 toLamp=normalize(vec3(-.989506*L.x-.144492*L.z,L.y,.144492*L.x-.989506*L.z));
       float sparkle=pow(max(0.,dot(R,toLamp)),15.);
       float reflected=exp(-pow(abs((q.z-9.78)*.864),2.));
       rgb=C*(.123+.135*stair+.141*spot+.49*foot+.188*reflected+(.16+.715*foot+.563*reflected)*(ray+.61*rim));
       rgb+=vec3(.71,.63,.505)*sparkle;
     }
     // 直上の灯、踊り場と上段からの反射。下の壁や売店の床の明るさは変えない。
     if(q.z>2.01&&q.x>-.08&&q.x<2.01&&q.z<10.914){
       float upper=fall((q-vec3(.962,3.13,9.351))*vec3(1.05,.56,.661));
       float crossLight=fall((q-vec3(.964,3.962,9.56))*vec3(.36,.74,.792));
       float stairSide=fall((q-vec3(.956,2.671,6.19))*vec3(.27,.76,.82));
       float strip=1.-smoothstep(.003,.034,abs(q.y-3.878));
       vec3 hue=vec3(1.,.904,.749);
       if(k==19.){
         float slope=.046+.041*stairSide+.061*crossLight+.084*low;
         rgb+=hue*(slope+.021*smoothstep(3.45,3.93,q.y));
         if(q.y<3.54&&abs(N.y)>.94){
           float tread=max(0.,N.y);
           float pool=.417*upper+.221*foot-.067*spot+.074*stairSide;
           rgb+=hue*C*(.182+pool+(.14+.195*upper)*tread);
           }else if(abs(N.x)>.93){
           // 上り口から見た左右壁上の光。最後の踏板の高さで壁を切らない。
           float wallBack=fall((q-vec3(.96,4.82,9.70))*vec3(.34,.66,.905));
           float diffuse=fall((q-vec3(1.76,2.216,4.71))*vec3(.973,.56,.592));
           rgb+=hue*(.136*wallBack+.089*diffuse+.039*stairSide);
         }else if(q.y<3.53){
           rgb+=hue*C*(.143+.13*upper+.152*foot);
         }
         if(q.y>5.07)rgb+=hue*(.096+.122*low)*abs(N.y);
         // 巾木の細い天端と返し。踊り場と上段の光を受ける。発光体にはしない。
         if(S.y>1.5)rgb+=hue*C*(.21+.24*stair+.28*crossLight+.21*foot+.13*stairSide);
       }else{
         float glint=pow(abs(dot(N,normalize(vec3(.986,.156,-.051)))),7.);
         rgb+=hue*(.093+.148*stairSide+.197*crossLight+.128*upper+.144*foot);
         rgb+=hue*(.28*crossLight+.24*stairSide+.167*upper)*glint;
         rgb+=hue*(.072+.148*crossLight)*rim;
         if(q.z>10.79)rgb+=hue*.073*strip;
       }
     }
   }
   #ifndef USE_INSTANCING
   // ランタンの金属枠のみ。棚の外側や他の什器を照明の影響に入れない。
   if(k==12. && forestTime>878. && handLight.w>.5 && abs(P.x)<.103 && abs(P.z)<.103 && P.y<.405 && P.y>=-.005){
     float edge=forestLamp.x*(.23+.77*forestLamp.y)*exp(-pow(abs((P.y-.119)*9.1),2.));
     rgb=rgb*vec3(.138,.172,.236)+vec3(.013,.011,.042)*(1.+2.*edge)*(.41+.84*rim);
   }
   #endif
   if(k==11.){
     float d=(P.y-.123)*17.6;
     float f=exp(-d*d-.76*pow(abs(st.x/.11-.5),2.));
     rgb=mix(vec3(.75,.068,.007),C*1.64,f);
     #ifdef USE_INSTANCING
       rgb=mix(vec3(.86,.3,.06),vec3(1.2,.84,.47),f);
     #endif
     #ifndef USE_INSTANCING
       if(handLight.w>.5 && forestTime>823.48 && forestTime<830.46){
         float v=smoothstep(823.48,825.47,forestTime)*(1.-smoothstep(829.46,830.46,forestTime));
         float dim=smoothstep(827.48,828.48,forestTime);
         vec3 violet=mix(vec3(.46,.123,.991),vec3(.931,.878,1.),f)*(1.-.64*dim);
         rgb=mix(rgb,violet,v*smoothstep(.039,.094,P.y));
       }
       // 参照映像で手元の一灯が画面に入る間だけ。棚の灯体には適用しない。
       if(handLight.w>.5 && forestTime>878. && forestLamp.x>.0){
         float strip=smoothstep(.047,.078,P.y);
         float hot=exp(-pow(abs((P.y-.108)*17.),2.)-.58*pow(abs(st.x/.11-.5),2.));
         vec3 rim=mix(vec3(.98,.16,.601),vec3(.293,.129,.908),strip);
         vec3 pane=mix(rim,vec3(1.29,1.12,1.91),hot);
         pane*=.31+forestLamp.y*.853;
         rgb=mix(rgb,pane,forestLamp.x);
       }
     #endif
   }
   gl_FragColor=vec4(rgb,1.);
 }`})
}

// PLATEAU の奥側と、北・東に開く二枚の双曲放物線面。
// 分割は軒先の直線と棟の直線を結ぶ母線方向。正面の室には別の天井が入る。
function shell(B){
 const p=vertices.map(q=>V(...q).multiplyScalar(.001))
 for(let i=0;i<indices.length;i+=3){
   // 裏の鉄骨と踊り場の塊は sumitomo-rear.js の実形に置き換えた。
   const t=i/3
   if(t<108||t>=108+213+245)continue
   for(let j=0;j<3;j++){
     const a=p[indices[i+j]]
     B.idx.push(B.vertex(a,pale,36,1))
   }
 }
 const A=V(-2.26,5.83,3.61),B1=V(41.02,.92,-.12),C=V(-2.19,1.63,-34.77)
 const D=V(7.51,5.86,-5.17),E=V(41.02,10.72,-.42),F=V(-.50,11.49,-34.79)
 for(const [b,e,n] of [[B1,E,48],[C,F,42]]){
   const pt=(i,v)=>mix(mix(A,b,i/n),mix(D,e,i/n),v)
   const edge=(i,v,offset=0)=>lift(pt(i,v),offset)
   // 表の構造用合板9mm。溝は設計図（建44）の50mmに対し、会期の4K（11.53・16.16秒）では板幅の約3%＝25mmに見える。
   // 母線に直交する方向に幅を取り、HP面の傾きに応じて押し出しの向きを変える。
   const section=(j,v,side)=>{
     const o=pt(j,v),along=pt(j,1).sub(pt(j,0)).normalize()
     const span=pt(n,v).sub(pt(0,v)).multiplyScalar(1/n)
     const normal=span.clone().cross(along).normalize().multiplyScalar(n===48?1:-1)
     const width=span.clone().cross(along).length()
     const a=o.clone().addScaledVector(span,j===0||j===n?0:side*.0125/width)
     return {a,b:a.clone().addScaledVector(normal,-.009),c:o.clone().addScaledVector(normal,-.009)}
   }
   for(let i=0;i<n;i++){
     const color=.952+.056*((i*13)%31)/31
     const h=pt(i,0).distanceTo(pt(i,1)),steps=Math.ceil(h/1.84)
     const dh=t=>.168-.042*t/n
     const lower=t=>edge(t,0,-dh(t))
     let L=section(i,0,1),R=section(i+1,0,-1)
     // 軒先。溝の手前に幅約0.45mの溝のない板が通り、明るい木の鼻先65mmの下で濃い帯が奥へ下がる（16.16・17.5・18.6秒）。
     const nosing=(u1,u2)=>{
       const a=pt(i,0),b=pt(i+1,0),along=pt(n,0).sub(pt(0,0)).normalize(),t=.45/pt(i,1).sub(a).cross(along).length()
       const over=V(0,.0035,0),c=pt(i,t).add(over),d=pt(i+1,t).add(over),out=n===48?Z:V(-1,0,0)
       const front=q=>q.clone().addScaledVector(out,.004),inside=q=>q.clone().addScaledVector(out,-.028)
       const l0=lift(a,.0035),r0=lift(b,.0035),l1=lift(a,-.065),r1=lift(b,-.065),run=a.distanceTo(b)
       B.quad(front(l0),c,d,front(r0),0xedd9c2,roofBoard,.985,.42,run)
       B.quad(front(l0),front(r0),front(r1),front(l1),0xdcc0a0,roofBoard,.97,run,.065)
       B.quad(front(l1),front(r1),inside(r1),inside(l1),0x8f745c)
       B.quad(inside(l1),inside(r1),inside(u2),inside(u1),0x3a2a22)
       B.quad(inside(u1),inside(u2),u2,u1,0x3a2a22)
     }
     const finishEdge=(l,r,v,u1,u2)=>{
       if(!v)return nosing(u1,u2)
       B.quad(l.a,r.a,r.b,l.b,0xaf9372,22,1,l.a.distanceTo(r.a),1)
       const cut=(a,b,c,d)=>B.quad(a,b,c,d,0x8c786a)
       const d=pt(i,v).distanceTo(pt(i+1,v))
       const left=mix(u1,u2,l.b.distanceTo(l.c)/d)
       const right=mix(u2,u1,r.b.distanceTo(r.c)/d)
       cut(l.b,r.b,right,left)
       if(i){cut(l.c,l.b,left,u1);B.quad(l.c,l.b,l.a,pt(i,v),0x251e1b)}
       if(i+1<n){cut(r.b,r.c,u2,right);B.quad(r.b,r.c,pt(i+1,v),r.a,0x251e1b)}
     }
     finishEdge(L,R,0,lower(i),lower(i+1))
     // 断面線ごとに頂点を共有。表皮と木口は異なる色と座標を使う。
     const edgeRow=(l,r,j)=>{
       const x=j*h/steps
       const p=(a,y)=>B.vertex(a,0xedd9c2,roofBoard,color,x,y)
       const e=(a,k,y)=>B.vertex(a,0xb5916a,22,k,x,y)
       const d=a=>B.vertex(a,0x43352b)
       return [p(l.a,0),p(r.a,.897),e(l.a,.92,0),e(l.b,.92,1),e(r.a,.88,0),e(r.b,.88,1),
         i?d(l.c):0,i?d(l.b):0,i+1<n?d(r.b):0,i+1<n?d(r.c):0]
     }
     let prev=edgeRow(L,R,0)
     for(let j=0;j<steps;j++){
       const u=(j+1)/steps,M=section(i,u,1),N=section(i+1,u,-1)
       const next=edgeRow(M,N,j+1)
       for(let k=0;k<10;k+=2){
         if((k===6&&!i)||(k===8&&i+1===n))continue
         B.face(prev[k],next[k],next[k+1],prev[k+1])
       }
       prev=next
       L=M;R=N
     }
     finishEdge(L,R,1,edge(i,1,-.127),edge(i+1,1,-.127))
     if(i===n-1)B.quad(lower(n),pt(n,0),pt(n,1),edge(n,1,-.126),0x785b44)
   }
 }
}
const frontTop=x=>3.61-(x-6.19)*(3.61-.789)/(41.02-6.19)
// 出隅の壁の上端。協会137・162の別々の画面から4.24mと4.29m。東壁の3.7m・6.5m奥の上端も同じ直線に乗る。
const cornerTop=4.27
const sideTop=z=>cornerTop+z*(cornerTop-1.586)/34.77
// 入口の天井は前方の傾きから奥の浅い傾きへ移る。点群の折れ位置を既存の出隅に揃える。
const returnU=.947*6/5.46
const innerTop=x=>4.04-.0615*x
const returnH=x=>x<returnU?cornerTop+(innerTop(returnU)-cornerTop)*x/returnU:innerTop(x)
function soffit(B){
 const A=V(-2.26,5.662,3.61),B1=V(41.02,.794,-.12),C=V(-2.19,1.504,-34.77)
 const corner=V(0,cornerTop,0),rear=V(6,returnH(6),-5.46),tip=V(6.19,3.61,-.947)
 // 下端は点群の下面高から、東側の長辺と正面に分けて割り付ける。
 function strip(a,b,u,v,n,porch=-1){
   for(let i=0;i<n;i++){
     const l=i/n,r=(i+1)/n,d=.003/n
     const p=t=>mix(a,b,t),q=t=>mix(u,v,t)
     if(porch>=0){
       // 入口前の軒先と壁際を固定し、その間に点群から求めた下面の高さをとる。
       const mid=t=>{
         const m=mix(p(t),q(t),.57)
         const j=porch+t*n,w=clamp(Math.min(j,11-j),0,1)
         m.y+=w*(4.405-.078*m.x+.325*m.z-m.y)
         return m
       }
       const h=q(l).distanceTo(q(r-d)),span=p(l).distanceTo(q(l)),gain=.951+.036*(i%4)
       B.quad(p(l),mid(l),mid(r-d),p(r-d),0xd4ac85,porchBoard,gain,.57*span,h)
       B.quad(mid(l),q(l),q(r-d),mid(r-d),0xd4ac85,porchBoard,gain,.43*span,h,.57*span)
       B.quad(p(r-d),mid(r-d),mid(r),p(r),0x58402f)
       B.quad(mid(r-d),q(r-d),q(r),mid(r),0x58402f)
       continue
     }
     B.quad(p(l),q(l),q(r-d),p(r-d),0xd4ac85,porchBoard,.951+.036*(i%4))
     if(b===v&&i===n-1)B.idx.push(B.vertex(p(r-d),0x58402f),B.vertex(q(r-d),0x58402f),B.vertex(b,0x58402f))
     else B.quad(p(r-d),q(r-d),q(r),p(r),0x58402f)
   }
 }
 const knee=mix(A,B1,9/48),shift=mix(A,B1,11/48)
 strip(A,knee,corner,tip,9,0)
 strip(A,C,corner,V(0,1.586,-34.77),42)
 // 斜壁の上端と折れ線の交点から、前室側の出隅まで連続させる。
 const nose=V(returnU,returnH(returnU),-.947)
 const left=V(7.58,returnH(7.58),-5.47),front=V(7.58,frontTop(7.58),-.947)
 strip(knee,shift,tip,front,2,9)
 strip(corner,tip,nose,tip,8)
 const inter=mix(rear,left,(tip.x-nose.x)/(front.x-nose.x))
 strip(nose,tip,rear,inter,4)
 strip(tip,front,inter,left,1)
 const finish=V(41.02,.789,-.947)
 strip(shift,B1,front,finish,37)
 // つなぎ面を壁の内側へ落とす。
 for(const [a,b] of [[corner,nose],[nose,rear],[rear,left],[left,front],[tip,finish],[corner,V(0,1.586,-34.77)]]){
   // 下がりの端を下地の裏へ。板の谷より手前へ出すと軒際に帯状の影が残る。
   if(a===tip||b===nose||b===rear||a===rear){
     const back=a===tip||a===rear?V(0,0,-.114):V(-.07677,0,-.08428)
     // 下がりの端まで下地に隠す。P1211127 の左端と折れ位置に暗線を出さない。
     const l=a.clone().add(back),r=b.clone().add(back)
     B.quad(a,b,r,l,0xd4ac85,porchBoard)
     if(a===tip)l.lerp(r,.112/(finish.x-tip.x))
     // 出隅では材の端が引っ込むので、下地の下がりも同じだけ奥から始める。
     if(a===corner)l.lerp(r,.3/a.distanceTo(b))
     B.quad(l,r,lift(r,-.33),lift(l,-.33),0x70472e)
   }else if(a===left){
     const inner=mix(b,a,.114/(front.z-left.z))
     B.quad(a,inner,lift(inner,-.33),lift(a,-.33),0x70472e)
   }else if(a===corner){
     // 東壁の谷より奥へ下げる。
     const l=a.clone().add(V(.106,0,0)),r=b.clone().add(V(.106,0,0))
     B.quad(a,b,r,l,0xd4ac85,porchBoard)
     l.lerp(r,.3/a.distanceTo(b))
     B.quad(l,r,lift(r,-.33),lift(l,-.33),0x70472e)
   }else B.quad(a,b,lift(b,-.33),lift(a,-.33),0x70472e)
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
     const d=w<.2?.016:h<.6?.135:.174
     B.rod(anchor.clone().addScaledVector(n,-d),anchor.clone().addScaledVector(n,.001),Math.min(.04,h*.032),0x493c35,steel,5)
   }
 }
}
// 井桁（輪郭2）と文字を同じ押し出しで作る。輪郭は設計資料を板の継ぎ0.91mで正対化して測った。
function signs(B){
 const u=V(.739,0,-.6737).normalize(),n=V(-u.z,0,u.x)
 // 協会137と設計資料10の継ぎ目の両方から取付位置を決めた。英字は大文字の高さ0.235m。
 const p=t=>V(0,2.07,0).addScaledVector(u,t).addScaledVector(n,.016)
 lettering(B,2,p(1.304),u,n,.505,.401,.077,0xdffffa,lamp,1.42)
 lettering(B,1,p(3.133),u,n,2.912,.243,.071,0xe6fff7,lamp,1.25)
 // 点群の z=-34.36 より手前に現れる字形は、北側の高い立上りにある。
 lettering(B,2,V(8.12,16.69,-34.345),X,Z,2.158,1.713,.117,0xf2f3f7,steel)
 lettering(B,0,V(11.76,16.69,-34.345),X,Z,4.462,1.68,.112,0xf6f7fa,steel)
}

const frontLine=6.19
// E07 黒扉の右。P1211127の上からの見付。0は谷、1は45角、2は平、3は105角、4は縦。
// 谷は角材のない合板の面で、角材はそこから45・90・105mm張り出す（入場映像4Kの20.94秒と、10月の接写P1211125）。
// 20.94秒で下から読める 平・谷・45・谷・105・谷・45・谷・縦・谷・45・谷・縦 は、この並びの下端と一致する。
// 東壁（P1199926）と長い壁（16.16秒）も一段おきに張り出すので、同じ並びを繰り返す。上端の軒で隠れる範囲は未確認。
const endStack='4010401301020130010401301020103010301301020104010401030102'
const revealSections=[[.045,0,.044],[.045,.045,-.034],[.045,.090,-.069],[.105,.105,-.092],[.090,.045,-.034]]
function revealCourse(i){
 const j=endStack.length+1-i
 if(j<0||j>=endStack.length)return i===0?[.090,.045,.044]:revealSections[0]
 return revealSections[+endStack[j]]
}
const course=i=>i?revealSections[+endStack[endStack.length-1-(i+endStack.length-2)%endStack.length]]:[.090,.045,.044]
// 写真25の左端。上半分は軒に隠れるため、先端が読める所だけを外へ出す。
// P1211127の右側に現れた一連の切り口が、ここでは薄い材一段分下がる。
const upperEnds=[0,1,0,0,2,0,1,0,3,0,1,0,3]
function slopingCourse(row){
 const j=row-endStack.length-1
 const [h,w,p]=j>=0?revealSections[upperEnds[j]??[0,1,0,2][j%4]]:row?revealCourse(row+1):[.090,.045,.044]
 return [h,w,p>0?.249:w===.045?.124:w===.090?.031:.001]
}
// 斜壁は出隅側の一枚だけ短く、残り八枚が約0.915m。設計資料10と協会137の縦の継ぎから。
const panel=(j,len)=>.79+j*(len-.79)/8
// スロープ沿いの長い壁は、床との間に白い基礎を見せながら段ごとに下端が上がる。協会137の逆投影で17mまで。以西は同じ浮きの延長。
const sills=[[7.35,-.04],[10.1,.055],[12.1,.15],[14.4,.25],[16.8,.35],[19.3,.42],[24,.48],[29,.54],[35,.62]]
const sill=x=>{let h=-9;for(const [u,y]of sills)if(x>=u)h=y;return h}
function wall(B,A,E,dir,top,foot,detail,band=0,above=-9){
 const d=E.clone().sub(A),len=d.length()
 d.normalize()
 const pt=(x,y,depth)=>A.clone().addScaledVector(d,x).addScaledVector(dir,depth).addScaledVector(Y,y)
 // band 1 は道に面する4枚、2は黒扉側の短い面、3はその裏、4は残る長辺。
 const reveal=band>0&&band<4,side=band===2
 const acute=detail&&A.x===0&&A.z===0
 // 奥の二枚は同じ交点に止める。斜壁を先に通し、東壁の材を背面より内側に止める。
 // 東側の倍率は、斜壁の長手 (6,-5.46) と外向き (.6737,.739) から得た交点。
 const retreat=acute?(E.x===0?2.26207194:(1+dir.x)/d.x):0
 const shellD=reveal?-.098:detail?-.109:-.006
 const shellStart=acute?.109*retreat:band===4?3.6:!reveal?0:.098,shellEnd=side?len-.098:len
 for(let j=0;j<16;j++){
   const a=shellStart+(shellEnd-shellStart)*j/16,b=shellStart+(shellEnd-shellStart)*(j+1)/16
   const low=Math.max(foot-.14,above)
   B.quad(pt(a,low,shellD),pt(b,low,shellD),pt(b,top(b),shellD),pt(a,top(a),shellD),detail?0x57311e:0xe6b88c,detail?0:cedar,1)
 }
 if(!detail)return
 const y0=foot+.157
 // 25.56、27.90秒の基礎。角材の下で面が奥へ戻り、地表まで連続する。
 const baseL=acute?.043*retreat:band===4?3.6:reveal?.043:0,baseR=side?len-.043:len
 if(above<0)B.quad(pt(baseL,foot-.14,-.043),pt(baseR,foot-.14,-.043),pt(baseR,y0,-.043),pt(baseL,y0,-.043),0xc0bbb2,38)
 if(above<0)B.quad(pt(baseL,y0,-.043),pt(baseR,y0,-.043),pt(shellEnd,y0,reveal?shellD:-.111),pt(shellStart,y0,reveal||acute?shellD:-.111),0xb3aca2,38)
 if(band===4||band===1)for(let i=0;i<sills.length;i++){
   const a=Math.max(baseL,sills[i][0]-A.x),b=Math.min(baseR,(sills[i+1]?.[0]??99)-A.x),y=sills[i][1]
   if(b<=a)continue
   B.quad(pt(a,y0-.02,-.043),pt(b,y0-.02,-.043),pt(b,y,-.043),pt(a,y,-.043),0xc0bbb2,38)
   B.quad(pt(a,y,-.043),pt(b,y,-.043),pt(b,y,-.111),pt(a,y,-.111),0xb3aca2,38)
   B.quad(pt(a,y0,-.043),pt(a,y,-.043),pt(a,y,-.111),pt(a,y0,-.111),0xb3aca2,38)
 }
 // 英字看板の斜壁は奥の隅まで縦の継ぎが8本。90cm角のパネルと写真の割付を照合。
 const entrance=A.x===0&&A.z===0&&E.x===6&&E.z===-5.46
 // 切り終わりの縦辺が一点に縮む所だけ、実面積のある三角形で閉じる。
 const face=(a,b,c,d,col,k,f,w,h,off)=>{
   const l=a.distanceToSquared(d)<1e-12,r=b.distanceToSquared(c)<1e-12
   if(l||r){
     if(l&&r)return
     B.idx.push(B.vertex(a,col,k,f,off,0),B.vertex(b,col,k,f,off+w,0),B.vertex(l?c:d,col,k,f,l?off+w:off,h))
   }else B.quad(a,b,c,d,col,k,f,w,h,off)
 }
 const max=Math.max(top(0),top(len))
 // 縦の継ぎ目は全段で約0.91mごとにそろう（入場映像4Kの13.84・17.5・20.94秒、wood.jp P1199926・P1211127）。
 const grid=x=>entrance?(x-.79)*7.28/(len-.79)+.91:band===1?x*3.64/len:band===4?x+.04:x
 for(let row=0,y=y0;y<max;row++){
   const [h,thick,projection]=entrance?slopingCourse(row):reveal?revealCourse(row):course(row)
   const offset=thick-.098
   // 上の段の出。張り出した材の下に落ちる影の帯の幅に使う。
   const over=(entrance?slopingCourse(row+1):reveal?revealCourse(row+1):course(row+1))[1]-thick
   if(y<above-.03){y+=h+.0027;continue}
   let a=0
   for(let j=0;a<len;j++){
     let b=band===1?len*(j+1)/4:reveal?len:entrance?(j===8?len:panel(j,len)):Math.min(len,band===4?3.6+3.64*j:3.64*(j+1))
     if(A.x===0&&A.z===-10.93){
       // スギを棚の後ろへ通さない。点群上で箱の高さは二層刻み。
       const cuts=tiers.filter(([lo,hi,level])=>y+h>level-.14&&y<level+.198)
       if(cuts.length){
         const l=A.z-Math.max(...cuts.map(t=>t[1])),r=A.z-Math.min(...cuts.map(t=>t[0]))
         if(a>=l&&a<r){
           const baseY=y<-.131?-.138:y
           B.quad(pt(l,baseY,.013),pt(r,baseY,.013),pt(r,y+h+.0027,.013),pt(l,y+h+.0027,.013),0xf1d5b1,34,.975,r-l,h+.0027)
           a=r;continue
         }
         if(a<l)b=Math.min(l,b)
       }
     }
     if(band===4||band===1){
       const end=sills.find(([,q])=>q>y+.04)?.[0]-A.x
       if(end<=a)break
       if(end<b)b=end
     }
     const turn=returnU*len/6
     const bend=entrance&&a<turn&&b>turn&&y+h>top(b)
     if(bend)b=turn
     const l=acute&&a===0?(entrance?projection:.252):entrance&&a===turn?a:a+.001,r=bend?b:b-.001
     if(r<=l)break
     if(band===4&&r<=3.625){a=b;continue}
     const t=top(l),u=top(r)
     if(t<=y&&u<=y){a=b;if(bend)j--;continue}
     let left=l,right=r
     if(t<y)left=l+(r-l)*(y-t)/(u-t)
     if(u<y)right=l+(r-l)*(t-y)/(t-u)
     const nurseryWall=A.x===0&&A.z===-10.93
     const paleWood=nurseryWall||entrance||reveal||band===4&&left<9.71||A.x===6&&A.z===-5.46
     const colour=nurseryWall?0xe4ba8b:side&&thick>.1?0xd8b08a:paleWood?0xdfba96:0xe2b98f
     const grain=paleWood?34:cedar,cap=paleWood?35:endgrain
     const fade=nurseryWall?.95+.083*((row*7+j*11+row*j*3)%23)/22:paleWood?.92+.13*((row*7+j*11+row*j*3)%23)/22:.94+.11*((row*7+j*11)%17)/16
     // 奥まる薄い材は、上下の厚い材の陰で沈む。
     const valley=!thick,depth=valley?.93:thick<.06?.97:thick<.1?1:1.03
     // 入口右の角は短い面の材を通し、正面の長い材をその木口の横までで止める。
     const start=acute?left:band===4&&left<3.625?3.601:left>=.002?left:side?projection:reveal?.102:0
     const stop=right<=len-.002?right:side?len+offset:right
     if(stop<=start) {a=b;if(bend)j--;continue}
     if(valley){
       // 上下の角材の裏まで通し、細い隙間を作らない。
       const low=y-.004,rise=y+h+.004,cap=x=>Math.max(low,Math.min(top(x),rise)),t0=cap(left),t1=cap(right),plane=offset+.006
       // 奥の入隅では谷どうしの間に隙間ができるので、互いの裏へ延ばす。
       const start0=A.x===6&&A.z===-5.46&&left<.01?-.12:start,stop0=entrance&&right>len-.01?len+.12:stop
       const off=reveal&&band!==1?j*.51:grid(start),wide=reveal&&band!==1?stop-start:grid(stop)-off
       face(pt(start0,low,plane),pt(stop0,low,plane),pt(stop0,t1,plane),pt(start0,t0,plane),0xe3bd98,grain,fade*depth,wide,h+.008,off)
       if(over>.012&&t0>rise-.001&&t1>rise-.001){
         const drop=Math.min(.017,over*.3)+.004,z=plane+.0008
         B.quad(pt(start,rise-drop,z),pt(stop,rise-drop,z),pt(stop,rise,z),pt(start,rise,z),0xa9835f,cedar,fade)
       }
       a=b;if(bend)j--
       continue
     }
     const A0=pt(start,y,offset),D0=pt(stop,y,offset)
     const A1=pt(start,Math.min(top(left),y+h-.0016),offset),D1=pt(stop,Math.min(top(right),y+h-.0016),offset)
     const back=p=>p.clone().addScaledVector(dir,reveal?-thick:-thick-.012)
     // 軒に達する最後の材だけを勾配に沿って切る。長い角材を長さ方向に潰さない。
     const limit=y+h-.0016,cut=t===u?-1:l+(r-l)*(limit-t)/(u-t)
     const off=reveal&&band!==1?j*.51:grid(start),wide=reveal&&band!==1?stop-start:grid(stop)-off
     if(cut>left&&cut<right){
       const m=pt(cut,y,offset),n=pt(cut,limit,offset)
       face(A0,m,n,A1,colour,grain,fade*depth,wide*(cut-start)/(stop-start),h,off)
       face(m,D0,D1,n,colour,grain,fade*depth,wide*(stop-cut)/(stop-start),h,off+wide*(cut-start)/(stop-start))
       B.quad(A1,n,back(n),back(A1),0xc99f78,cedar,fade)
       B.quad(n,D1,back(D1),back(n),0xc99f78,cedar,fade)
     }else{
       face(A0,D0,D1,A1,colour,grain,fade*depth,wide,paleWood?h-.0016:h,off)
       B.quad(A1,D1,back(D1),back(A1),0xc99f78,cedar,fade)
     }
     if(over>.012&&A1.y>limit-.001&&D1.y>limit-.001){
       const drop=Math.min(h*.34,over*.4),m=pt(start,limit-drop,offset+.0008),n=pt(stop,limit-drop,offset+.0008)
       B.quad(m,n,pt(stop,limit,offset+.0008),pt(start,limit,offset+.0008),0x9a7657,cedar,fade)
     }
     B.quad(back(A0),back(D0),D0,A0,0xb08a66,cedar,fade)
     if(entrance&&a===0&&start<.249){
       const x=Math.min(stop,.249)
       const low=pt(x,y,-.11),high=pt(x,Math.min(top(x),limit),-.11)
       B.quad(back(A0),low,high,back(A1),0xcfa67e,cedar,fade)
     }
     if(side){
       // 袖の背面は出た範囲だけ閉じる。芯側の面と重ならないよう内側は既存の下地を使う。
       const rear=back(A0),front=back(D0)
       B.quad(rear,back(A1),pt(.098,A1.y,-.098),pt(.098,y,-.098),0xbb9470,cedar,fade)
       B.quad(pt(len-.098,y,-.098),pt(len-.098,D1.y,-.098),back(D1),front,0xbb9470,cedar,fade)
     }
     if(!(entrance&&a===turn)&&A1.y>y+1e-7)B.quad(back(A0),A0,A1,back(A1),paleWood?0xd5ad86:0xcf9f74,cap,fade)
     if(!bend&&D1.y>y+1e-7)B.quad(D0,back(D0),back(D1),D1,paleWood?0xd6b089:0xcf9f74,cap,fade)
     a=b
     if(bend)j--
   }
   y+=h+.0027
 }
}
const floor=lower
// 周辺の平坦な島面を基準にした、東側の通路と街路の相対差。
// 各所の入口と東通路の高低差。木段のある中央と、売店側の5段を挟んでつながる。
// 下の道は西端寄りで最大数cmの横勾配がある。共通の平場からの高さで近似。
// 東通路から外の石張りへ。06OC95894D/Eの標高差、P1045091の上端、丸太と端部。
// 売店から出る五段とは別。外側の四つの段鼻を越えた平場が0。
const sideRisers=[-3.316,-3.606,-3.906,-4.222]
const sideTreads=[-.527,-.373,-.241,-.112,0]
function sideStep(x){
 for(let i=0;i<4;i++)if(x>sideRisers[i])return sideTreads[i]
 return 0
}
const sideLow=-11.217,sideHigh=-9.717
function eastWoodenSteps(B){
 const a=sideLow,b=sideHigh,m=(a+b)*.5
 const wood=0xb68b6d,stainless=0xbab9b4
 const run=(x,u,y,h,t,k=road)=>B.quad(V(x,y,a),V(x,y,b),V(u,h,b),V(u,h,a),t,k)
 const floor=sideTreads[0]
 run(-3.22,sideRisers[0],floor,floor,0x969293)
 // 連続する幅の細い踏み縁。丸太端のすぐ手前は小さな木杭二本で押さえる。
 B.rod(V(-3.263,floor+.015,a),V(-3.263,floor+.015,b),.018,0x9d765a,road,7)
 for(let i=0;i<4;i++){
   const x=sideRisers[i],u=i===3?edge(a):sideRisers[i+1]
   const h=sideTreads[i+1],y=sideTreads[i]
   run(x,x,y,h,0x563d31)
   run(x,u,h,h,i%2?0xc7b8aa:0xc4b4a5)
   B.box(x+.002,h-.004,m,.023,.009,1.479,0xd4c7bd,road)
   for(let j=0;j<3;j++){
     const g=y+(h-y)*(j+.5)/3
     B.rod(V(x,g,a+.012),V(x,g,b-.012),.157*(h-y),[0x966c52,0xb9845e,0xc3936e][j],road,7)
   }
   for(const s of [-1,1]){
     const z=m+s*(.533-.006*i),p=V(x+.041,y,z),q=V(x+.041,h+.003,z)
     B.rod(p,q,.023,wood,road,9)
     B.rod(q,lift(q,.002),.023,0xdec29b,road,9)
   }
 }
 // 写真で手前の4列は各15か所。上端で消えた奥の端はピッチから延長。
 for(let i=0;i<15;i++)for(let j=0;j<5;j++){
   const p=V(-4.311-.06*j,0,m+.06*(i-7))
   B.rod(p,lift(p,.005),.0115,0x766b62,steel,7,.008)
 }
 for(const s of [-1,1]){
   const z=s<0?a:b
   const face=(x,h)=>V(x,h,z-.012*s)
   const cap=(x,h)=>V(x,h,z+.014*s)
   const bottom=x=>sideLevel(z)*sideBank(x,z)
   // 型枠は小口に沿って段と法面の高い方まで張り上げる。下部では芝にのみ接する。
   const ends=[edge(z),-4.53,-4.222,-3.906,-3.606,-3.399,-3.316,-3.22]
   for(let j=1;j<ends.length;j++){
     const l=ends[j-1],r=ends[j],e=x=>Math.max(.014-.43*Math.max(0,x+4.222),bottom(x)+.009)
     const q=sideStep((l+r)/2),lo=x=>Math.min(bottom(x),q)-.032
     B.quad(face(l,lo(l)),face(r,lo(r)),face(r,e(r)),face(l,e(l)),0xa18163,road)
     B.quad(cap(l,lo(l)),cap(l,e(l)),cap(r,e(r)),cap(r,lo(r)),0x997759,road)
     B.quad(face(l,e(l)),face(r,e(r)),cap(r,e(r)),cap(l,e(l)),0xc5ad91,road)
   }
   // 北の手すりは約5度、南は約2度通路側へ寄る。写真の上段端は円い止まり。
   const railZ=x=>s<0?-11.218-.032*(x+4.43):-9.706-.069*(x+4.43)
   const high=s<0?.796:.823,h=x=>high-Math.max(0,x+(s<0?3.968:4.057))*(s<0?.604:.566)
   const path=[V(-4.606,high-.131,railZ(-4.606))]
   for(let i=0;i<6;i++){
     const t=pi*.1*i,x=-4.511-.095*Math.cos(t)
     path.push(V(x,high-.095+.095*Math.sin(t),railZ(x)))
   }
   for(const x of [-4.436,s<0?-3.968:-4.057,-3.807,-3.49,-3.298,-3.235,-3.2]){
     path.push(V(x,h(x),railZ(x)))
   }
   const join=V(-3.2,floor+.68,z)
   const start=path.at(-1),bend=V(-3.16,join.y+.012,start.z)
   for(let i=1;i<=5;i++){
     const t=i/5,p=mix(start,bend,t),q=mix(bend,join,t)
     path.push(mix(p,q,t))
   }
   for(let i=1;i<path.length;i++)B.rod(path[i-1],path[i],.019,stainless,steel,8)
   for(const x of [-4.436,-3.807,-3.49]){
     const k=railZ(x),l=sideStep(x),g=bottom(x),p=V(x,(s>0?l:g)-.013,k)
     B.rod(p,V(x,h(x),k),.0145,0xb1b0ac,steel,8)
     B.rod(p,lift(p,.024),.024,0x999894,steel,8)
   }
 }
}
const section=[[0,floor],[-4,-.388],[-8,-.484],[sideHigh,-.527],[sideLow,-.527],[-16,-.653],[-20,-.775],[-23,-.858],[-30.17,-.859]]
function sideLevel(z){
 if(z>0)return lane(-2,z)
 for(let i=1;i<section.length;i++){
   const [a,h]=section[i-1],[b,k]=section[i]
   if(z>=b)return h+(k-h)*clamp((a-z)/(a-b),0,1)
 }
 return section.at(-1)[1]
}
const slope=x=>clamp((x+4.687)/1.288,0,1)
// 店側の広場より北では縁石が斜めに寄る。
const sideBank=(x,z)=>z>-27.43?bank(x,z):slope(x)
function sideLane(B){
 // 縁石が斜めなので、その折れ目でも分ける。
 const marks=section
 for(let i=1;i<marks.length;i++){
   const [a,h]=marks[i-1],[b,k]=marks[i]
   const pt=(x,z)=>V(x,sideLevel(z)*sideBank(x,z),z)
   const link=a===sideHigh
   const cols=[[null,-3.399,0x657036],[-3.399,-3.22,0x92918c],[-3.22,.026,0x959a9e]]
   for(const [x,u,t]of cols){
     if(link&&x!==-3.22)continue
     const end=b===-30.17&&x!==-3.22?(x===null?-27.43:exitZ+exitHalf):b
     const l=x===null?[edge(a)+.1,edge(end)+.1]:[x,x]
     B.quad(pt(l[0],a),pt(l[1],end),pt(u,end),pt(u,a),t,t===0x657036?29:t===0x959a9e?asphalt:road)
   }
   const end=Math.max(-28.37,b)
   if(a>end)B.quad(V(.026,h,a),V(.026,sideLevel(end),end),V(.026,.02,end),V(.026,.02,a),0x978c7f,road)
   for(const [za,zb]of [[0,-9.88],[-10.93,-26.67],[-27.72,-28.37]]){
     const hi=Math.min(za,a),lo=Math.max(zb,b)
     if(hi>lo){
       const x=za===-10.93?-.008:-.06
       B.quad(V(x,sideLevel(hi),hi),V(x,sideLevel(lo),lo),V(x,floor+.156,lo),V(x,floor+.156,hi),0xbab6af,road)
     }
   }
   const to=b===-30.17?exitZ+exitHalf:b
   if(!link)B.quad(V(-3.25,h+.01,a),V(-3.25,k+.01,to),V(-3.165,k+.01,to),V(-3.165,h+.01,a),0x45403a,steel)
 }
 eastWoodenSteps(B)
 kerb(B,sideLow,sideHigh)
}
// East-069/070の画面位置を、北東端から南端までの軒の母線へ逆投影。
// 奥側は10月12日の3地点を同時に推定した列。店側手前で軸が変わる。
const eastSpots=[...[-.26,-2.64,-4.95,-7.21].map(z=>[-1.47,z]),
  ...Array.from({length:9},(_,i)=>[-1.53,-.326-(i+4)*2.291]),[-.77,-29.31],[-.77,-31.29]]
function eaveSpot(B,p,normal){
 const lens=h=>p.clone().addScaledVector(normal,h)
 // 順に枠・凹んだ反射板・光源。軒天の下向きにそろえ、上面へ突き抜けない。
 B.rod(lens(-.004),lens(.015),.066,0x564738,steel,14,.069)
 B.rod(lens(.015),lens(.02),.06,0xc8c5bb,steel,14,.057)
 B.rod(lens(.02),lens(.022),.044,0xfff7de,13,14)
}
function eaveLights(B){
 const left=V(-2.26,5.662,3.61),right=V(-2.19,1.504,-34.77)
 const head=V(0,cornerTop,0),tail=V(0,1.586,-34.77)
 const at=(u,v)=>{
   let t=(3.61-v)/38.38
   for(let i=0;i<4;i++){
     const s=u/(-2.26+.07*t)
     t=(s*3.61-v)/(34.77+s*3.61)
   }
   // 取付軸は描画側と同じ42枚の軒板を2三角形ずつに割って決める。
   const i=Math.floor(42*t),l=i/42,r=(i+.997)/42
   const a=mix(left,right,l),b=mix(head,tail,l),c=mix(head,tail,r),d=mix(left,right,r)
   const point=V(u,0,v)
   const area=(p,q)=>(p.x-u)*(q.z-v)-(p.z-v)*(q.x-u)
   const plane=area(c,a)*area(a,b)>=0?new T.Plane().setFromCoplanarPoints(a,b,c):new T.Plane().setFromCoplanarPoints(a,c,d)
   if(plane.normal.y>0)plane.negate()
   point.y=-plane.distanceToPoint(point)/plane.normal.y
   return [point,plane.normal]
 }
 for(const [x,z]of eastSpots)eaveSpot(B,...at(x,z))
 // 正面の軒。協会137・162の三角測量で一直線に約2.6mごと。13.5mまで実見、以西は同じ間隔の延長。
 const S=batch();soffit(S)
 const v=i=>V(S.pos[3*i],S.pos[3*i+1],S.pos[3*i+2])
 for(let i=0;i<14;i++){
   const x=.5+2.61*i,z=2.04-.0549*(x-.5)
   for(let j=0;j<S.idx.length;j+=3){
     const [a,b,c]=[v(S.idx[j]),v(S.idx[j+1]),v(S.idx[j+2])]
     const area=(p,q)=>(p.x-x)*(q.z-z)-(p.z-z)*(q.x-x),d=[area(a,b),area(b,c),area(c,a)]
     if(!(d.every(q=>q>=0)||d.every(q=>q<=0)))continue
     const plane=new T.Plane().setFromCoplanarPoints(a,b,c)
     if(plane.normal.y>0)plane.negate()
     if(plane.normal.y>-.5)continue
     eaveSpot(B,V(x,-plane.distanceToPoint(V(x,0,z))/plane.normal.y,z),plane.normal)
     break
   }
 }
 // 出隅の近くに下がる白い半球の監視カメラ。二枚の写真の交点で約0.37m外。
 const dome=V(.37,4.5,.37)
 B.rod(dome,add(dome,0,-.05,0),.062,0xe4e2de,steel,14)
 for(let i=0;i<4;i++){const a=i*pi/8,b=(i+1)*pi/8;B.rod(add(dome,0,-.05-.045*Math.sin(a),0),add(dome,0,-.05-.045*Math.sin(b),0),.052*Math.cos(a),i>1?0x3c3a3c:0xd9d7d3,steel,14,.052*Math.cos(b)+.001)}
}

function cladding(B,detail){
 if(detail)eaveLights(B)
 const a=V(),e=V(6,0,-5.46)
 const n=V(.6737,0,.739).normalize(),w=e.length()
 wall(B,a,e,n,t=>returnH(6*t/w),floor,detail)
 B.box(5.988,1.714,-5.63,.182,4.01,.098,0x593421)
 wall(B,e,V(7.58,0,-5.47),Z,t=>returnH(6+t*1.58/Math.hypot(1.58,.01)),floor,detail)
 const joint=frontLine+3.6
 if(detail){
   wall(B,V(frontLine,0,-.947),V(joint,0,-.947),Z,t=>frontTop(t+frontLine),floor,true,1)
   wall(B,V(frontLine,0,-.947),V(41.02,0,-.947),Z,t=>frontTop(t+frontLine),floor,true,4)
 }else wall(B,V(frontLine,0,-.947),V(41.02,0,-.947),Z,t=>frontTop(t+frontLine),floor,false)
 wall(B,V(frontLine,0,-1.766),V(frontLine,0,-.947),V(-1,0,0),()=>3.61,floor,detail,detail?2:0)
 wall(B,V(frontLine,0,-1.766),V(7.58,0,-1.766),V(0,0,-1),()=>3.61,floor,detail,detail?3:0)
 // 東の長辺にはPLATEAUの開口2か所（幅約1.05m）。
 const eastWall=(a,b)=>wall(B,V(0,0,a),V(0,0,b),V(-1,0,0),t=>sideTop(a-t),floor,detail)
 eastWall(0,-9.88)
 eastWall(-10.93,-26.67)
 if(detail)planterBoards(B)
 eastWall(-27.72,-28.37)
 for(const z of [-10.405,-27.195]){
   const y0=sideLevel(z)
   B.box(.032,1.12+y0,z,.087,2.294,1.065,0x37302d,steel)
   const a=z+.53,b=z-.53
   if(detail)wall(B,V(0,0,a+.005),V(0,0,b-.005),V(-1,0,0),t=>sideTop(a-t),floor,true,0,y0+2.24)
   else B.quad(V(0,y0+2.21,a),V(0,y0+2.21,b),V(0,sideTop(b),b),V(0,sideTop(a),a),0xe6b88c,cedar)
   // 北の扉の上に並ぶ三本の換気の隙間（P1199926、7月の来場写真）。寸法は扉高2.2mとの比。
   if(detail&&z>-20)for(let i=0;i<3;i++)B.box(-.012,y0+3.2+.115*i,z,.04,.05,.42,0x17120f)
   if(detail){
     B.box(-.051,y0+2.204,z,.17,.052,1.098,ironColor,steel)
     for(const r of [-1,1])B.box(-.034,y0+1.092,z+r*.523,.121,2.23,.033,ironColor,steel)
     B.rod(V(-.037,y0+.99,z+.38),V(-.037,y0+.99,z+.236),.017,silver,steel)
   }
 }
 shopShell(B,detail)
 B.quad(V(-.05,1.97,-30.15),V(4.24,1.97,-30.15),V(4.24,5.744,-30.15),V(-.05,3.36,-30.15),0x8d6b50)
 B.box(41.0,.39,-.678,.075,.844,.612,0x835b39)
}
// 店舗の角からギャラリー側へ。店内は平場にそろえ、出口までの横断勾配は省く。
const shopFloor=sideLevel(-30.17)
// 読売新聞の9月26日撮影に合わせた推定値。店扉 u=5.96 を基準にする。
// 読売9/26の模型設置位置。白室から振り返った3点を含む再投影。単位m、実測寸法は未入手。
const caseA=3.93,caseB=1.6915,caseTop=.764,caseU=2.394/1844,caseV=1.201/1079
const centre=-32.16,roomEnd=32.913,half=4.55,rear=40.57
// 9月26日 9:38〜45の段鼻を再投影。上側は映像から読める十本の先で切る。
const first=2.334,rise=.159,tread=.303,landing=first+11*tread,upper=landing+2.053
const last=upper+9*tread,stairEnd=last+.461
function stairFloor(d){
 if(d<first)return 0
 if(d<upper)return rise*Math.min(12,1+Math.floor((d-first)/tread))
 return rise*Math.min(22,13+Math.floor((d-upper)/tread))
}
const passageEdge=[[-4.687,-34.82],[6.08,-34.82],[6.08,centre-half],[roomEnd,centre-half],[roomEnd,-39.31],[38.53,-39.31],[38.53,centre-stairEnd],[40.94,centre-stairEnd],[40.94,centre+half],[6.08,centre+half],[6.08,-29.55],[5.96,-29.55],[5.96,-28.37],[.026,-28.37]]
function inPassage(x,z){
 return x>=6.08&&x<=roomEnd&&Math.abs(z-centre)<=half||
   x>=roomEnd&&x<=40.94&&z>=(x>=38.53?centre-stairEnd:-39.31)&&z<=centre+half||
   z>=-34.82&&z<=-28.37&&x>=-4.687&&x<=(z> -29.55?5.96:6.08)
}
// 002-E05。9月26日658〜664秒、06OC95894D/Eの段鼻は約30cmおき。東通路の中央から18m以上南にある別の5段。
const exitZ=-30.79,exitHalf=1.14,exitStart=-3.368,exitPitch=.3
function exitStep(x){
 return Math.min(5,Math.max(0,1+Math.floor((exitStart-x)/exitPitch)))
}
function exitLevel(i){return shopFloor*(5-i)/5}
function exitFront(i){return exitStart-exitPitch*i}
// 4〜5月の点群で境界の灰色はu−5.7〜−5.5、−5.4から黄緑。両側で約6セル下がる。
const turfSection=[[-5.74,0],[-5.54,0],[-5.17,0],[-4.88,-.083],[-4.687,-.145],[-4.41,-.32],[-4.01,-.57],[-3.71,-.742],[-3.399,shopFloor]]
function turfY(x,z){
 const change=clamp(Math.min(z+34.82,-27.43-z)/.46,0,1)
 for(let i=1;i<turfSection.length;i++){
   const [u,h]=turfSection[i]
   if(x>u)continue
   const [v,k]=turfSection[i-1]
   const t=(x-v)/(u-v),a=shopFloor*slope(v),b=shopFloor*slope(u)
   const diagonal=z<exitZ?Math.min(t,change):Math.max(0,t+change-1)
   return a+(b-a)*t+(k-a)*change+((h-b)-(k-a))*diagonal
 }
 return shopFloor
}
// 店の南と裏階段。06OC95894D・E、元測量の地表反射。売店前の段上を0としてmmで保持。
// 街路の外周は他の館と同じ地面に取り合わせる。柱の基部は同じ三角形を補間。
const plotEdge=[-5.74, -5.55, -5.19, -4.687, -4.24, -3.9, -3.399, -2.5, -1.5, -0.5, 0.026, 0.83, 1.13, 2.93, 3.65, 4.35, 5.51, 6.08],plotDepth=[34.82, 35.5, 36.55, 37.72, 38.85, 39.53, 40.11, 40.96, 41.7, 42.84, 43.95, 45.26, 46.28, 47.3, 47.92, 48.52]
const gradeMM=[
 [0,0,0,0,-298,-525,-859,-859,-859,-859,-859,-859,-859,-859,-859,-859,-859,-859],
 [0,0,0,-113,-385,-585,-844,-867,-873,-885,-891,-853,-857,-830,-814,-794,-764,-756],
 [0,0,-10,-167,-436,-615,-804,-821,-836,-845,-854,-790,-792,-761,-746,-729,-712,-707],
 [0,0,-33,-245,-481,-648,-721,-752,-786,-799,-793,-722,-724,-694,-685,-667,-641,-642],
 [0,0,-78,-353,-555,-650,-665,-692,-723,-739,-743,-652,-656,-630,-621,-610,-588,-581],
 [0,0,-78,-421,-601,-634,-645,-662,-684,-713,-724,-615,-619,-590,-579,-570,-560,-555],
 [0,0,-78,-458,-604,-620,-618,-643,-649,-687,-691,-580,-584,-556,-552,-539,-529,-523],
 [0,0,-78,-535,-584,-586,-590,-618,-633,-640,-637,-523,-525,-505,-500,-492,-478,-475],
 [0,0,-78,-554,-564,-573,-572,-598,-605,-607,-609,-477,-478,-458,-449,-442,-438,-440],
 [0,0,-78,-518,-528,-532,-535,-552,-557,-570,-575,-412,-411,-386,-378,-378,-368,-374],
 [0,0,-78,-499,-503,-509,-520,-536,-540,-548,-544,-342,-341,-325,-319,-316,-313,-316],
 [0,0,-78,-478,-483,-488,-490,-494,-473,-487,-479,-259,-262,-249,-246,-244,-242,-240],
 [0,0,-78,-331,-359,-391,-413,-389,-309,-259,-247,-226,-220,-202,-200,-202,-210,-214],
 [0,0,-78,-322,-349,-366,-380,-384,-308,-247,-227,-189,-178,-136,-131,-129,-142,-146],
 [0,0,-78,-317,-341,-359,-375,-380,-308,-247,-220,-178,-162,-89,-85,-82,-89,-92],
 [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
]

const plotPosts=[[-2.94,-36.95,2.65],[-2.9,-40.30,2.66],[-2.90,-43.30,2.58]]
function plotLevel(x,z){
 const locate=(t,a)=>{let j=0;while(j<a.length-2&&a[j+1]<t)j++;return j}
 const i=locate(x,plotEdge),j=locate(-z,plotDepth)
 const v=clamp((x-plotEdge[i])/(plotEdge[i+1]-plotEdge[i]),0,1)
 const u=clamp((-z-plotDepth[j])/(plotDepth[j+1]-plotDepth[j]),0,1)
 const a=gradeMM[j],b=gradeMM[j+1]
 return .001*(v<=u?(1-u)*a[i]+(u-v)*b[i]+v*b[i+1]:(1-v)*a[i]+(v-u)*a[i+1]+u*b[i+1])
}
function plot(B){
 const v=(i,j)=>V(plotEdge[i],gradeMM[j][i]*.001,-plotDepth[j])
 for(let j=1;j<plotDepth.length;j++)for(let i=1;i<plotEdge.length;i++){
   const a=v(i-1,j-1),b=v(i-1,j),c=v(i,j),d=v(i,j-1)
   const plane=plotEdge[i-1]>=.83,lip=plotEdge[i-1]===.026
   const t=plane?0x999493:lip?0x878378:i===1?0xb7b5a9:i<=5?0x81863e:0x8a874b
   B.quad(a,b,c,d,t,plane?asphalt:lip||i===1?road:29)
   if(i===plotEdge.length-1){
     // 奧の建物の基礎から見える足元は地盤の切下げに追従。通路の壁と離さない。
     const f=d.clone().setY(-.875),g=c.clone().setY(-.875)
     const k=c.clone().setY(.015),l=d.clone().setY(.015)
     B.quad(f,g,k,l,0x847565,road)
   }
 }
}
function exitTurf(B){
 const a=exitZ-exitHalf,b=exitZ+exitHalf
 for(const edges of [[-34.82,-34.36,a],[b,-27.89,-27.43]]){
   const soil=(x,z)=>V(x,turfY(x,z),z)
   for(let j=1;j<edges.length;j++){
     const lo=edges[j-1],hi=edges[j]
     for(let i=2;i<turfSection.length;i++){
       const x=turfSection[i-1][0],u=turfSection[i][0]
       B.quad(soil(x,lo),soil(x,hi),soil(u,hi),soil(u,lo),i===2?0x959350:0x7d853e,29)
     }
   }
   // 境界縁石。型番・実際の一本ごとの長さは不明。
   const start=edges[0],end=edges[2]
   B.box(-5.64,.026,(start+end)*.5,.2,.052,end-start,0xaaa99f,road)
   B.box(-5.544,.038,(start+end)*.5,.012,.028,end-start,0x827e74,road)
 }
 for(const z of [a,b]){
   // 天端の平場がのり面の上に出る部分の見付け。
   B.quad(V(-5.17,0,z),V(-4.687,0,z),V(-4.687,-.156,z),V(-5.17,-.156,z),0xa08068,road)
 }
}
function exitPaving(B){
 const a=exitZ-exitHalf,b=exitZ+exitHalf,f=shopFloor
 const panel=(x,u,y,h,t)=>B.quad(V(x,y,a),V(x,y,b),V(u,h,b),V(u,h,a),t,road)
 // 既存の切欠きに収める。芝の面と重ねず両脇と段裏の取り合いも閉じる。
 panel(-3.22,exitStart,f,f,grey)
 for(let i=0;i<5;i++){
   const x=exitFront(i),u=i===4?-4.687:exitFront(i+1)
   const h=exitLevel(i+1),y=exitLevel(i)
   panel(x,x,y,h,0x4e382c)
   panel(x,u,h,h,0xc3b2a4)
   for(const z of [a,b]){
     const o=V(x,h,z),p=V(u,h,z),q=V(u,f,z),r=V(x,f,z)
     B.quad(o,p,q,r,0x84675b,road)
   }
 }
 // 上端の淡色の踊り場。園路側の境界縁石に当たるところまで。
 panel(-4.687,-5.74,0,0,0xb9b7b4)
 exitTurf(B)
}
function passage(B){
 const f=shopFloor
 const strip=(a,b,c,d,y,t,k=road,g=1)=>B.quad(V(a,y,c),V(b,y,c),V(b,y,d),V(a,y,d),t,k,g)
 exitPaving(B)
 const edge=exitZ-exitHalf
 strip(-3.399,-3.22,-34.82,edge,f,grey)
 strip(-3.22,.026,-34.82,-30.17,f,grey)
 strip(.026,5.96,-34.82,-28.37,f,grey)
 for(let i=1;i<passageEdge.length;i++){
   const [x,z]=passageEdge[i-1],[u,v]=passageEdge[i]
   if(x===-4.687){
     B.quad(V(.026,0,z),V(.026,f,z),V(u,f,v),V(u,0,v),0x8d8278,road)
   }else if(i!==2)B.quad(V(x,0,z),V(u,0,v),V(u,f,v),V(x,f,z),0x8d8278,road)
 }
 // 白い側帯と灰色の通路。ショップから見て奥が＋u。
 strip(5.96,6.08,-34.82,-29.55,f,0x898786,14)
 for(const [a,b,t]of [[-half,-1.925,0xf6f2ed],[-1.925,1.925,0x827f7d],[1.925,half,0xf6f2ed]])strip(6.08,roomEnd,centre+a,centre+b,f,t,14)
 strip(roomEnd,40.94,-39.31,centre+half,f,0xb9a89a,17)
 strip(38.53,40.94,centre-stairEnd,-39.31,f,0x17151a,19)
 for(const x of [6.28,6.576,6.872])for(const sign of [-1,1]){
   const p=(u,z)=>V(x+u,f+.004,centre-1.04+sign*z)
   const back=(u,z)=>V(x-u,f+.004,centre+.98+sign*z)
   B.quad(back(0,0),back(-.166,.298),back(-.044,.298),back(.122,0),0xf7f6f5,road)
   B.quad(p(0,0),p(-.166,.298),p(-.044,.298),p(.122,0),0xf7f6f5,road)
 }
 for(let i=0;i<14;i++){
   const z=-30.293+i*.138
   strip(.047,3.505,z,z+.137,f+.009,0xc5915e,hinoki,.91+(i*11%17)*.01)
 }
}
function shopBarrier(x,z){
 if(x>=6.28){
   const d=z-centre,v=Math.abs(d)
   // 案内板と四角い台座。中央のベルト支柱より白い室側。両面の前と脇は通行可。
   if(x>31.56&&x<32.389&&v<.57){
     const u=Math.max(0,Math.abs(x-31.996)-.029),b=Math.max(0,Math.abs(d+.024)-.258)
     if(u*u+b*b<.24*.24||Math.abs(x-31.96)<.354&&Math.abs(d+.017)<.36)return true
   }
   // 模型側の帯は左半分。肩幅を引いた通れる範囲を床の切替より広く取る。
   if(x>roomEnd-.812){
     if(x<roomEnd+.28&&v>1.314)return true
     if(x<roomEnd-.121&&(d>-.362||d< -1.097))return true
     if(x>roomEnd){
       const a=rear-x
       if(d< -1.768){
         if(a>1.922){
           // 教室入口の袖壁、台の前、対面の机の間だけを試歩できる。一般公開の可否は未確定。
           if(d> -2.921)return a<4.982||a>7.333||a>6.46&&d< -2.697||a>5.249&&d< -2.661
           if(d> -3.083&&a>4.982&&a<5.249)return false
           return a<4.606||a>5.125||d< -6.634
         }
         return a<.33||a>1.592||d< -stairEnd+.28
       }
       if(a<.244||d>4.023)return true
       if(Math.abs(a-caseA)<1.456&&Math.abs(d-caseB)<.8595)return true
       if(a>6.87&&d>1.667&&d<2.761)return true
     }
     return false
   }
   if(v>3.57||x<6.65&&v>1.79)return true
   if(x<8.91&&v<.297||x>8.47&&x<8.91&&d<.217&&d> -2.17)return true
   if(x>7.69&&x<8.82&&d<.14&&d> -1.04)return true
   // 「出口」の札。板は胸から頭の高さで、台座より南北へ広い。
   if(Math.hypot(x-8.431,Math.max(0,Math.abs(d-.282)-.175))<.19)return true
   if(v>1.86&&v<2.93&&[11.209,22.612].some(a=>Math.abs(x-a)<.56))return true
   if(Math.hypot(x-26.721,d-.887)<.672||Math.hypot(x-16.753,d+.878)<.672)return true
   return false
 }
 if(x< -1.25&&z< -33.98||x< -2.94&&z< -32.21||z< -34.53&&x>-.75)return true
 if(x< -2.97)return Math.abs(z-exitZ)>exitHalf-.248
 if(z< -34.38)return x< -1.25||x>-.75
 if(Math.hypot(Math.max(Math.abs(x-.53)-.36,0),Math.max(Math.abs(z+33.12)-.35,0))<.215)return true
 if(x<.29&&x>-.298&&z> -30.53)return true
 if(z> -30.55&&x>.28&&x<1.036)return true
 if(z> -29.01&&x>1.03&&x<2.92)return true
 if(z> -30.548&&x>=2.765&&x<4.45||z> -29.32&&x>.1&&x<5.98)return true
 if(x>2.827&&x<4.49&&z> -31.018)return true
 if(x>4.02&&x<4.53&&z> -30.56||x>4.5&&x<5.92&&z> -29.909)return true
 if(x>4.67&&x<6.28&&[-34.19,-32.244,-32.059,-30.13].some(t=>Math.abs(z-t)<.239))return true
 if(x>5.68&&(z< -34.38||z> -30.15))return true
 return x>5.3&&Math.abs(z-centre)>1.82
}
// 小文字列は右寄せ2段。向かって右は南面で－u、東面で＋v。
function shopName(B,o,right){
 const glyph={
   U:'090212506269',N:'00096069',K:'0009 690360',O:'190702105062675919',
   W:'0910355069',F:'000969 0454',R:'00095967655404 2460',E:'69090060 0454',
   S:'69190706156463615000',T:'0969 3930',H:'0009 6069 0464',P:'00095967655404'
 }
 function word(text,d,y,h){
   const a=h/9
   for(const g of text){
     for(const stroke of glyph[g].split(' ')){
       const at=i=>lift(o,y+a*Number(stroke[i+1])).addScaledVector(right,d+a*Number(stroke[i]))
       for(let i=2;i<stroke.length;i+=2){
         const p=at(i-2),q=at(i)
         B.rod(p,q,.083*h,0xfffaff,lamp,6)
       }
     }
     d+=a*8.65
   }
 }
 word('UNKNOWN',-.932,.018,.111)
 word('FOREST',-.825,-.132,.111)
 word('SHOP',-.087,-.117,.243)
}
function shopShell(B,detail){
 const f=shopFloor,ink=0x201e20,wood=0xb18359,chalk=0xf3efe9
 const box=(x,y,z,w,h,d,t,k,g)=>B.box(x,f+y,z,w,h,d,t,k,g)
 // 柱、庇の裏面、店内の壁と開口見込み
 box(.53,1.43,-33.12,.445,2.86,.436,0x3e3836,steel)
 // 読売658.43秒とWorld Wood Day 56.90秒の黒い柱の下の淡色の台と濃い見付け。
 box(.53,.038,-33.12,.718,.076,.698,0xbc916f,hinoki)
 box(.53,.08,-33.12,.721,.014,.701,0xe4c49d,hinoki)
 box(.53,.09,-33.12,.493,.008,.482,0x645445,steel)
 const ceiling=(x,z)=>V(x,sideTop(z)+x*.163,z)
 for(let j=0;j<7;j++){
   const a=5.96*j/7,b=a+5.96/7
   B.quad(ceiling(a,-34.82),ceiling(b,-34.82),ceiling(b,-29.55),ceiling(a,-29.55),0xe9c8a0,hinoki,1-.018*(j%4))
 }
 box(1.78,1.36,-28.343,3.57,2.72,.104,0x3b3028)
 box(3.511,1.375,-29.31,.119,2.75,1.952,0x2b2321)
 box(1.773,2.473,-29.281,3.56,.103,1.934,0x24482a)
 box(1.627,2.674,-30.397,3.91,.518,.473,ink)
 box(-.084,2.674,-29.299,.488, .518,1.724,ink)
 box(.038,1.206,-30.249,.18,2.412,.157,ink)
 for(const u of [.146,3.374])box(u,1.206,-30.208,.106,2.412,.143,chalk)
 box(1.761,2.367,-30.245,3.183,.094,.116,chalk)
 box(.046,2.368,-29.266,.118,.094,1.84,chalk)
 box(.053,1.206,-28.421,.121,2.41,.096,chalk)
 box(3.916,1.604,-30.225,.747,3.208,.136,wood,roof)
 box(4.236,1.661,-29.957,.106,3.322,.646,wood,roof)
 box(5.11,1.694,-29.578,1.74,3.388,.095,wood,roof)
 box(4.76,1.052,-29.646,.921,2.106,.075,ink,steel)
 box(2.776,.406,-34.803,6.539,.812,.041,0x68615a)
 if(detail){
   shopName(B,V(.967,f+2.676,-30.642),V(-1,0,0))
   shopName(B,V(-.34,f+2.676,-29.457),Z)
   for(let i=0;i<25;i++){
     const y=.218+i*.121
     box(3.914,y,-30.302,.714,.118,.032+(i%5)*.023,i%3===0?0xb37a50:0xd29e68,roof)
   }
   // 657.88秒と658.52秒。見上げたときの柱の手前の灯。輪を軒天の法線に沿わせる。
   const down=V(.163,-1,(4.463-1.586)/34.77).normalize()
   for(const v of [-31.638,-33.685])for(const u of [.96,3.21,5.03]){
     const p=v===-31.638&&u===.96?ceiling(.515,-31.563):ceiling(u,v)
     const at=d=>p.clone().addScaledVector(down,d)
     B.rod(at(-.003),at(.021),.061,0x453b36,steel,12,.058)
     B.rod(at(.021),at(.026),.051,0xbaa999,steel,12,.048)
     B.rod(at(.026),at(.029),.037,0xfffee3,lamp,12)
   }
   // 658.50秒。写った三本の目地と、節に見える暗い点の範囲のみ。
   const under=(x,z)=>lift(ceiling(x,z),-.003)
   for(const [z,end]of [[-31.24,1.92],[-31.96,1.86],[-32.8,1.8]]){
     B.quad(under(.02,z),under(end,z),under(end,z+.006),under(.02,z+.006),0x997455,hinoki)
   }
   for(const [u,v,r] of [
     [1.798,-31.275,0.019],[1.850,-31.552,0.018],[1.787,-31.476,0.011],[1.690,-31.469,0.008],[1.739,-31.738,0.019],
     [1.785,-31.840,0.007],[1.732,-31.946,0.011],[1.631,-31.934,0.008],[1.693,-32.072,0.015],[1.629,-32.300,0.008],
     [1.681,-32.409,0.018],[1.614,-32.636,0.015],[1.515,-32.828,0.011],[1.547,-32.964,0.011],[1.544,-33.232,0.015],
     [1.400,-33.435,0.015],[1.534,-31.400,0.009],[1.503,-31.354,0.018],[1.406,-31.497,0.013],[1.428,-31.587,0.013],
     [1.482,-31.634,0.017],[1.385,-31.700,0.013],[1.442,-31.801,0.017],[1.474,-31.848,0.009],[1.343,-31.944,0.013],
     [1.483,-32.054,0.013],[1.477,-32.284,0.016],[1.391,-32.385,0.021],[1.288,-32.439,0.017],[1.413,-32.598,0.012],
     [1.222,-31.296,0.010],[1.174,-31.712,0.015],[1.190,-31.829,0.009],[1.094,-31.744,0.015],[0.988,-31.146,0.016],
     [1.063,-32.168,0.010],[1.076,-32.258,0.019],[0.955,-32.343,0.020],[0.853,-32.207,0.010],[0.613,-32.588,0.011],
     [1.011,-33.161,0.018],[0.281,-32.492,0.012],[0.306,-32.602,0.012],[0.355,-32.788,0.012],[0.237,-32.828,0.018]
   ]){
     const o=B.vertex(under(u,v),0x694225,hinoki)
     for(let i=0;i<9;i++){
       const a=i*pi/4
       const b=B.vertex(under(u+1.42*r*Math.cos(a),v+r*Math.sin(a)),0xb28861,hinoki)
       if(i)B.idx.push(o,b-1,b)
     }
   }
 }
 gallery(B,detail,box)
}
// 展示室はショップからの観測範囲。開いた建具の状態は10月12日。
function gallery(B,detail,box){
 const edge=0x171719,metal=0xa3a3a6
 const upper=3.31,head=2.24
 box(5.96,upper+.09,-32.22,.15,.18,5.18,0xab875f,roof)
 for(const z of [-34.225,-32.16,-30.095])box(5.956,1.098,z,.131,2.196,.146,edge,steel)
 for(const z of [-34.531,-29.797])box(5.96,1.628,z,.153,3.31,.495,0x84684c,roof)
 box(5.95,head,-32.16,.15,.142,4.25,edge)
 box(5.95,upper,-32.16,.15,.123,4.25,edge)
 for(let i=0;i<=4;i++){
   const z=-34.225+i*1.0325
   box(5.96,2.73,z,.159,1.02,.122,edge,steel)
   if(i<4)box(5.971,2.73,z+.51625,.021,1.02,.911,0xe6e9e8,lamp,.91)
 }
 for(const z of [-34.19,-32.244,-32.06,-30.13]){
   for(const u of [4.925,5.904])box(u,1.051,z,.104,2.102,.068,edge)
   for(const y of [.095,2.034])box(5.415,y,z,.878,y<1?.19:.136,.068,edge)
   box(5.415,1.078,z,.881,1.777,.025,0xc6c7c2,steel)
   box(5.717,2.099,z,.296,.065,.079,metal,steel)
 }
 // 白い内側の見付け。外側の黒い枠・金物を残す。
 for(let i=-2;i<=2;i++)box(6.049,2.778,centre+i*1.0325,.032,1.075,.145,0xe9e6e4,14)
 for(const t of [2.24,3.31])box(6.049,t,centre,.032,.148,4.28,0xe9e6e4,14)
 for(const z of [-34.225,-32.16,-30.095])box(6.049,1.09,z,.032,2.18,.15,0xe9e6e4,14)
}

// FOREST GALLERY。写真を面に貼らず、木箱は同寸の無地の側と二方向の展示面を持たせる。
// 記載した寸法と色の境界は9月26日の全天球投影に基づく近似。端数を展示の件数としない。
function* forestGallery(mat,mobile){
 const group=new T.Group(),f=shopFloor,B=batch(),signs=[]
 group.name='住友館　白い展示室'
 const white=0xf8f6f2,lit=0xfff9e9,metal=0xb5b3b1,ink=0x191817,green=0x5a952e
 const box=(x,y,v,w,h,d,t=white,k=14,g=1)=>B.box(x,f+y,centre+v,w,h,d,t,k,g)
 const point=(x,y,v)=>V(x,f+y,centre+v)
 const post=(x,v,y,h,r,t=metal,k=14,seg=10)=>B.rod(point(x,y,v),point(x,y+h,v),r,t,k,seg)
 const label=(x,y,v,w,h,side,content)=>signs.push([x,y,v,w,h,side,content])
 const mid=(roomEnd+6.08)*.5,len=roomEnd-6.08
 // 劇場下の白室。中央部の高さは断面と扉、格子の映り方を照合した値。
 const high=4.148
 box(mid,high+.045,0,len,.09,4.452)
 box(6.226,(high+3.645)/2,0,.388,high-3.645,4.44)
 box(roomEnd-.122,(high+3.903)/2,0,.244,high-3.903,4.44)
 // 店から見た左右に廊下が広がる。折上げと上下の壁洗い、鏡張りの列。
 for(const s of [-1,1]){
   box(mid,1.833,s*4.54,len,3.666,.054)
   box(mid,3.687,s*3.388,len,.09,2.324)
   // 白い室の縦壁を隔壁の内側で止め、裏の掲示面に細線が出ないようにする。
   box(mid-.111,(high+2.6715)/2,s*2.226,len-.222,high-2.6715,.039)
   box(mid,2.594,s*3.33,len,.142,2.44,0xe4dfd6)
   box(mid,2.652,s*2.18,len,.032,.094,lit,lamp,1.08)
   box(mid,2.707,s*2.121,len,.118,.026)
   for(const y of [.196,2.342]){
     box(mid,y,s*4.46,len,.035,.09,lit,lamp,1.06)
     box(mid,y<1?.09:2.435,s*4.437,len,.18,.142)
   }
   for(const x of [11.209,22.612]){
     box(x,1.26,2.423*s,.606,2.52,.602,0xdcdad6)
     for(const a of [-1,1]){
       box(x+a*.307,1.263,2.423*s,.01,2.5,.594,0xc4c2b9,15)
       box(x+a*.311,.043,2.423*s,.012,.086,.6,0xc6c2b9)
     }
     // 朝夕にかかわらず柱の縦の見切りは残る。
     box(x,1.263,2.728*s,.599,2.5,.009,0xc4c2b9,15)
     box(x,1.253,2.119*s,.6,2.5,.009,0xe2e0da)
   }
   box(6.122,1.259,3.34*s,.084,2.52,2.46)
   box(6.101,3.082,3.34*s,.042,1.132,2.46)
   box(6.083,1.126,2.096*s,.055,2.252,.074)
   box(6.251,.004,s*1.025,.362,.007,1.187,0x454444)
   for(let j=0;j<20;j++){
     const x=6.77+j*1.331
     post(x,3.397*s,2.505,.025,.037,ink)
     post(x,3.397*s,2.501,.006,.023,lit,lamp)
   }
   yield
 }
 box(6.226,3.475,0,.388,.34,4.44)
 box(6.426,3.476,0,.052,.202,.259,0x258672,lamp)
 label(6.455,3.477,0,.245,.186,1,'誘導')
 label(6.17,1.682,-3.349,1.18,.395,1,'ミライのタネ')
 label(6.17,1.427,-3.349,1.217,.195,1,'あつめました！')
 label(6.17,1.218,-3.349,1.427,.156,1,'ワクワクする 未来のアイデア。')
 // 9月26日 607.97〜647.48秒の見上げ。格子4か所と扉側の短い格子、円と方形を区別。
 // 幅と割付は同じ向きの別時点を突き合わせた推定。暗い円や格子の用途は未特定。
 const lineX=j=>7.490+.662*j
 for(const j of [0,4,8,12,16,20,24,28,32,36]){
   const x=lineX(j)
   post(x,0,high-.013,.013,.061,0xd5c9b5,14,12)
   B.rod(point(x,high-.015,0),point(x,high-.013,0),.047,lit,lamp,12,.047,1.23)
 }
 for(const j of [1,5,6,7,14,15,22,29,30,31]){
   const x=lineX(j)
   post(x,0,high-.007,.007,.049,0xb5a693,14,10)
   post(x,0,high-.011,.004,.033,0x71665e,14,10)
 }
 for(const j of [13,23]){
   const x=lineX(j)
   for(const a of [-.215,.215]){
     box(x+a,high-.0016,0,.005,.0032,.435,0xb4a89e)
     box(x,high-.0016,a,.425,.0032,.005,0xb4a89e)
   }
 }
 for(const j of [2,10,18,26,34]){
   const x=lineX(j),n=j===2?11:48,w=.244,l=j===2?w:1.039
   box(x,high-.004,0,l,.008,w,0x4b433f)
   for(const a of [-1,1]){
     box(x+a*(l/2-.004),high-.013,0,.008,.01,w,0xb4a698)
     box(x,high-.013,a*(w/2-.004),l-.016,.01,.008,0xb4a698)
   }
   // 二方向で高さを変えて交差させる。幅は632.47秒を見上げた時の見付けから。
   for(let a=1;a<n;a++)box(x+(l-.016)*(a/n-.5),high-.0113,0,.0034,.0066,w-.016,0xa39990)
   for(let a=1;a<11;a++)box(x,high-.0163,(w-.016)*(a/11-.5),l-.016,.0034,.0034,0x978c80)
   yield
 }
 // 展示室から見える明るい枠。裏面は隣室側に薄い仕上げを重ねる。
 for(const s of [-1,1])box(roomEnd-.122,1.2675,3.064*s,.244,2.535,2.972)
 label(roomEnd-.256,1.64,3.265,1.154,.39,-1,'ミライのタネ')
 const crown=(w,h)=>[[0,.38],[.1,.49],[.25,.464],[.318,.35],[.42,.33],[.5,.18],[.489,.02],[.402,-.081],[.372,-.24],[.271,-.321],[.105,-.271],[.02,-.39],[-.105,-.366],[-.22,-.234],[-.391,-.24],[-.49,-.144],[-.49,.05],[-.425,.126],[-.46,.29],[-.36,.412],[-.263,.41],[-.128,.365]].map(([a,b])=>[a*w,b*h])
 function profile(x,y,v,rim,depth,t,axis=false,holes=[],kind=14,turn=0){
   const loops=[rim,...holes].map(points=>points.map(([a,b])=>new T.Vector2(a,b)))
   const pos=(p,q)=>axis?point(x+p.x,y+p.y,v+q):turn?
     point(x+q*Math.cos(turn)+p.x*Math.sin(turn),y+p.y,v+p.x*Math.cos(turn)-q*Math.sin(turn)):point(x+q,y+p.y,v+p.x)
   const faces=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),pts=loops.flat()
   for(const d of [-depth/2,depth/2]){
     const table=pts.map(p=>B.vertex(pos(p,d),t,kind,d>0||axis?1:.985))
     for(const tri of faces)B.idx.push(...tri.map(i=>table[i]))
   }
   for(const loop of loops)for(let i=0;i<loop.length;i++){
     const a=loop[i],b=loop[(i+1)%loop.length]
     B.quad(pos(a,-depth/2),pos(b,-depth/2),pos(b,depth/2),pos(a,depth/2),t,kind,.867)
   }
 }
 const disk=(r,x=0,y=0)=>Array.from({length:18},(_,i)=>[x+r*Math.cos(twopi*i/18),y+r*Math.sin(twopi*i/18)])
 // 9月26日、劇場側からの出口。a は背面から白室、b は階段から地図、y は床上。
 const p=(a,y,b)=>point(rear-a,y,b)
 const paint=0x665646,nightWall=0x19161a,shadow=0x352b25,lip=0xe9e2d5
 const block=(a,y,b,w,h,d,t=paint,k=17,l=1)=>box(rear-a,y,b,w,h,d,t,k,l)
 const rod=(a,b,r,t,k=17)=>B.rod(p(...a),p(...b),r,t,k,9)
 const glow=(a,y,b,r=.034)=>rod([a,y,b],[a,y-.005,b],r,lit,lamp)
 const curved=outline=>new T.CatmullRomCurve3(outline.map(([u,v])=>V(u,v,0)),true).getPoints(80).slice(0,-1).map(q=>[q.x,q.y])
 const mainHole=[curved(crown(1.364,.88)),disk(.067,0,-.463)]
 profile(roomEnd-.122,3.319,0,[[-4.55,-.784],[4.55,-.784],[4.55,.584],[-4.55,.584]],.244,white,false,mainHole)
 profile(roomEnd+.006,3.319,0,[[-2.032,-.784],[4.35,-.784],[4.35,.584],[-2.032,.584]],.012,paint,false,mainHole,17)
 block(7.651,1.267,2.963,.013,2.536,2.77)
 // 住友23と10月の正面。幅は従来値を維持し、板と暗い下端を木目の地図の右に張り出す。
 block(7.64,2.052,2.98,.009,1.558,2.161,0x655e5a)
 block(7.64,1.269,2.98,.009,.008,2.161,0x271c19)
 block(7.651,1.2675,-1.805,.012,2.535,.454)
 // 階段から見る黒い長方形。開口の縁までを天井と分離。用途、奥行と天井裏は未判明。
 const ceiling=(a,c,b,d)=>block((a+c)*.5,3.937,(b+d)*.5,c-a,.086,d-b,0x5d4e40)
 ceiling(-.058,7.704,-2.065,1.069)
 ceiling(-.058,7.704,1.292,4.355)
 ceiling(-.058,3.173,1.069,1.292)
 ceiling(4.04,7.704,1.069,1.292)
 block(3.6065,3.948,1.1805,.867,.064,.223,0x0c090c)
 for(const a of [3.179,4.034])block(a,3.903,1.1805,.012,.026,.223,0x241d1b)
 for(const b of [1.075,1.286])block(3.6065,3.903,b,.843,.026,.012,0x241d1b)
 block(3.823,1.947,4.363,7.762,3.894,.088)
 yield
 // 木目の地図、下端から落ちる影、埋込の横画面。発光映像そのものは載せない。
 block(3.8285,1.138,4.301,7.139,.381,.033,0x493829)
 block(3.8285,2.457,4.273,7.125,2.473,.091,0x784e37,18,1.133)
 block(5.997,2.056,4.212,1.521,.872,.042,0x141112)
 block(5.997,2.056,4.186,1.466,.819,.016,0x152735)
 // 読売 582.04・583.98・585.48秒と6月公開の退場カット。発光面と外縁を別にする。
 const inset=(a,b,r=.036)=>{
   rod([a,3.895,b],[a,3.886,b],r+.005,0x756959)
   glow(a,3.886,b,r)
 }
 for(const a of [1.215,2.102,3.097,4.038,4.987,5.934])inset(a,2.567)
 for(const [a,b] of [[1.69,2.187],[5.461,2.257],[2.577,1.77],[4.553,1.811],[1.706,.654],[3.602,.683],[5.519,.727],[1.71,-.81],[3.595,-.78]])inset(a,b)
 // 暗い小円、細い輪と奥列の小点。役割や配線は未特定。
 for(const [a,b,h] of [[2.61,.672,.029],[4.595,.697,.009],[5.533,2.644,.029]]){
   rod([a,3.895,b],[a,3.894-h,b],.037,0x231d1b)
   if(a>3)rod([a,3.894-h,b],[a,3.89-h,b],.021,a>5?0xbaab96:0x867463)
 }
 // 左手のくぼみの上に黒い帯、右寄りにもう一つの画面。
 block(-.355,1.947,-.06,.09,3.894,3.371,0x65584d)
 block(-.295,3.498,-.06,.018,.772,3.371,0x0f0e12)
 block(-.178,3.938,-.06,.362,.09,3.371,nightWall)
 block(-.155,2.821,-.06,.31,.584,3.371)
 block(-.155,1.947,2.97,.31,3.894,2.718)
 block(-.155,1.947,-1.88,.31,3.894,.30)
 // 階段を降りた左。9月26日582.05〜585.48秒の額縁と3灯。発光面は縁より奥。
 // 8月公開1886.82〜1890.57秒も参照。9月の明るい場面の光だけで映像・音は収録しない。
 const height=1.517,midZ=.778
 block(-.289,height,midZ,.042,.694,1.170,0x19171b)
 for(const i of [-1,1]){
   block(-.2595,height+i*.3265,midZ,.017,.041,1.170,0x222029)
   block(-.2595,height,midZ+i*.5645,.017,.612,.041,0x1c1a23)
 }
 B.quad(p(-.256,height-.306,.234),p(-.256,height-.306,1.322),
   p(-.256,height+.306,1.322),p(-.256,height+.306,.234),0x8fc1ef,lamp,1)
 for(const b of [-.749,-.016,.718]){
   rod([-.042,2.529,b],[-.042,2.526,b],.022,0x8e8072)
   glow(-.042,2.526,b,.014)
 }
 // 10月13日の来場記の右側。横木の留め具と上の押さえ。脚の裏の開きは仮。
 const easel=0x83522f
 for(const b of [1.945,2.338]){
   rod([7.094,0,b],[7.319,1.433,b],.015,easel)
   rod([7.55,0,b],[7.292,1.196,b],.012,easel)
   rod([7.149,.785,b],[7.126,.785,b],.016,0xc4965c)
 }
 block(7.219,.785,2.14,.143,.026,.573,easel)
 block(7.293,1.433,2.14,.043,.018,.038,0x3c312d)
 B.block(p(7.246,1.109,2.14),V(.03,-.0046,0),V(-.101,.655,0),V(0,0,.492),0x161417,17)
 // 模型の箱の底は床から引き、真下に光を落とす。内部の森と標本はさらに接近して生成。
 const bed=caseTop-.0012*181
 block(caseA,(bed+.066)/2,caseB,2.394,bed-.066,1.201,0x4d3325,18)
 block(caseA,.03,caseB,2.192,.06,1.001,0x453122,18)
 block(caseA,.063,caseB,2.31,.006,1.12,0xffdfa1,lamp)

 yield
 // 階段ともう一つの開口の間に雲形と小円。白縁と奥面には段差。
 // UNZU制作実績の写真5856。丸い下端から測った白縁の輪郭。遠近の差は残る。
 const opening=curved([[146,258],[163,211],[221,177],[256,173],[303,184],[338,148],[389,135],[430,156],[469,207],[524,210],[564,234],[577,267],[569,300],[591,341],[596,378],[581,419],[527,439],[473,407],[428,413],[405,446],[381,413],[351,414],[309,436],[254,418],[237,368],[203,347],[166,317]].map(([x,y])=>[(x-403)*.002935,(490-y)*.002935-.552]))
 const cloud=[opening,disk(.074,0,-.552)]
 const rim=[[-1.435,-1.32],[1.377,-1.32],[1.377,1.218],[-1.435,1.218]]
 profile(rear-3.299,1.32,-2.064,rim,.072,0xece1cc,true,cloud)
 profile(rear-3.299,1.32,-2.024,rim,.01,paint,true,cloud,17)
 block(3.328,3.218,-2.067,2.81,1.362,.081)
 block(6.195,3.216,-2.067,2.924,1.362,.081)
 // 9月26日609秒、別の来場記2134.50秒。雲形の奥の緑と机が見える範囲。
 block(4.795,1.267,-7.032,5.74,2.534,.064,0xf8dfb6,14)
 block(7.666,1.267,-4.519,.086,2.534,4.979,white,14)
 block(4.699,1.267,-2.389,.066,2.534,.564,white,14)
 block(4.735,1.1,-2.374,.019,.218,.119,0xded9ce,14)
 block(4.795,2.558,-4.519,5.74,.048,4.979,0xf8dfb6,14)
 block(4.794,.004,-2.413,5.72,.008,.769,0xc5beb8,14)
 for(let i=0;i<28;i++)block(4.8,.005,-2.873-i*.15,5.731,.01,.15,[0xe9c696,0xf1cda0,0xedc59a,0xecca9d][i%4],14)
 for(const a of [2.77,4.156,5.476,6.903])for(const b of [-2.876,-4.862,-6.27]){
   if(a===2.77&&b===-6.27)B.rod(p(2.674,2.534,-6.448),p(2.674,2.529,-6.448),.059,lit,lamp,9,.059,1.52)
   else glow(a,2.532,b,.045)
 }
 for(const a of [3.42,5.97]){
   block(a,2.53,-4.60,.274,.011,.641,0xd3d2ce,14)
   glow(a,2.531,-5.334,.063)
 }
 // 白室と平行な壁の画面と緑の境界。全周と掲示内容は不明。
 block(1.99,1.267,-4.539,.022,2.534,4.938,0xf8dfb6,14)
 // 002-P01。教室の左奥と黒枠の四隅。壁の長さは従来のまま、取付位置を調整。
 const schoolScreen=-4.757
 block(2.036,1.475,schoolScreen,.062,1.108,1.962,ink,14)
 block(2.073,1.475,schoolScreen,.021,1.063,1.915,0xe9f5ff,14)
 // 同じ窓の暗い状態を採用。カットの異なる明るい状態との切替時刻は未確認。
 block(3.39,1.217,-2.139,1.552,1.37,.025,0x49392e)
 profile(rear-3.299,.677,-2.117,[[-.74,0],[-.74,.555],[-.546,.663],[-.39,.681],[-.263,.626],[-.141,.681],[0,.746],[.133,.716],[.269,.592],[.434,.536],[.619,.52],[.674,0]],.01,0x745742,true,[],17)
 profile(rear-3.299,.686,-2.106,[[-.52,0],[-.52,.195],[-.31,.262],[-.192,.353],[-.157,.44],[-.073,.51],[.004,.515],[.139,.397],[.337,.327],[.49,.19],[.49,0]],.008,0x95735a,true,[],17)
 const hills=(list,z)=>[[list[0][0],0],...list,[list.at(-1)[0],0]].map(([a,h])=>[a*z,h])
 const back=[[0,1.08],[.19,1.34],[.31,1.487],[.36,1.499],[.411,1.498],[.46,1.521],[.533,1.617],[.613,1.686],[.72,1.748],[.829,1.783],[.929,1.801],[1.057,1.806],[1.196,1.788],[1.32,1.744],[1.41,1.684],[1.481,1.596],[1.531,1.503],[1.563,1.455],[1.60,1.435],[1.643,1.434],[1.811,1.464],[1.965,1.452],[2.11,1.545],[2.354,1.531],[2.62,1.37],[3.006,1.362],[3.322,1.262],[3.688,1.30],[4.04,1.163],[4.476,1.04],[5.71,1.147]]
 profile(rear-1.975,.009,-6.965,hills(back,-1),.018,0x498c39,true)
 profile(rear-1.975,.009,-6.935,hills([[0,.76],[.32,.635],[.65,.685],[.929,.551],[1.523,.477],[2.159,.603],[2.45,.821],[2.779,.967],[3.33,1.116],[3.517,1.032],[3.999,.966],[4.346,1.144],[4.701,1.195],[5.71,1.165]],-1),.018,0x91bf3b,true)
 profile(rear-2.014,.01,-6.99,hills([[0,1.18],[.59,1.23],[.98,1.063],[1.72,1.026],[2.259,.778],[2.624,.875],[3.267,1.145],[3.685,1.077],[3.921,1.204],[4.237,1.155],[4.855,.732]],1),.016,0x74b040)
 const flower=curved([[0,.086],[.043,.071],[.055,.037],[.103,.032],[.122,0],[.104,-.026],[.055,-.035],[.045,-.072],[0,-.084],[-.036,-.073],[-.055,-.035],[-.101,-.027],[-.122,0],[-.111,.035],[-.054,.046],[-.039,.077]])
 for(const [a,y]of [[2.37,1.209],[2.991,1.381],[3.253,.925],[3.628,1.161]])profile(rear-a,y,-6.942,flower,.012,lit,true)
 // 境の茶色の帯は撮影ごとに下端の高さが異なる。開閉動作は未確認。
 block(6.191,2.253,-2.797,2.918,.56,.029,0x644f3e,14)
 for(const [a,y]of [[5.63,2.181],[6.046,2.304],[6.52,2.21],[7.141,2.353]])profile(rear-a,y,-2.773,flower,.012,lip,true)
 for(const [a,y]of [[2.952,1.858],[5.879,1.65]]){
   const shape=a<3?[[.003,.235],[.076,.207],[.097,.112],[.144,.044],[.156,-.04],[.104,-.099],[.084,-.197],[.021,-.233],[-.077,-.214],[-.103,-.085],[-.09,.073],[-.083,.199]]:[[.065,.21],[.095,.088],[.147,.037],[.109,-.013],[.083,-.142],[.01,-.179],[-.081,-.153],[-.093,.05],[-.074,.193]]
   profile(rear-a,y,-6.91,curved(shape),.011,0xf4d334,true)
 }
 const maple=0xeac898
 // World Wood Day 24.50、25.50、43.50、53.51秒。向かい合わせの白脚の机と座面の背。
 function schoolTable(a,b){
   for(const side of [-1,1]){
     const z=b+side*.265
     block(a,.689,z,1.271,.035,.522,0xf1c99a,14)
     block(a,.664,z,1.269,.015,.519,0xc39371,14)
     block(a,.635,z,1.219,.041,.48,white,14)
     for(const i of [-1,1])for(const j of [-1,1])block(a+.594*i,.318,z+j*.221,.032,.616,.032,white,14)
     for(const i of [-1,1]){
       const x=a+i*.313,v=b+side*.689
       block(x,.713,z+.028*side,.233,.013,.178,0x26282b,14)
       block(x,.721,z+.028*side,.211,.004,.154,0x24322f,14)
       block(x,.401,v,.36,.032,.345,maple,14)
       for(const u of [-1,1]){
         block(x+.154*u,.198,v-side*.139,.032,.377,.031,maple,14)
         block(x+.154*u,.333,v+side*.149,.032,.649,.032,maple,14)
       }
       block(x,.632,v+side*.149,.353,.102,.036,maple,14)
     }
   }
 }
 for(const a of [3.72,6.01])for(const b of [-3.772,-5.989]){schoolTable(a,b);yield}
 // 森のがっこうの開講時の静止表示。教材映像を転用せず判読できた表題のみ。
 if(typeof document!=='undefined'){
   function placard(w,h,x,y,z,rotation,draw){
     const c=document.createElement('canvas')
     c.width=mobile?384:512;c.height=Math.round(c.width*h/w)
     const ctx=c.getContext('2d')
     if(!ctx)return
     ctx.scale(c.width/512,c.width/512)
     draw(ctx)
     const map=new T.CanvasTexture(c)
     map.colorSpace=T.SRGBColorSpace
     const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false}))
     obj.position.copy(p(x,y,z));obj.rotation.y=rotation
     group.add(obj)
   }
   placard(1.916,1.063,2.09,1.475,schoolScreen,-Math.PI/2,c=>{
     c.fillStyle='#d2eafa';c.fillRect(0,0,512,285)
     c.fillStyle='#28b756'
     for(const x of [0,512]){c.beginPath();c.arc(x,0,62,0,twopi);c.fill()}
     c.fillStyle='#8bce4a';c.beginPath();c.moveTo(211,269);c.quadraticCurveTo(333,196,432,235);c.quadraticCurveTo(473,209,512,215);c.lineTo(512,284);c.lineTo(211,284);c.fill()
     c.fillStyle='#36b85a';c.beginPath();c.moveTo(0,226)
     for(const [x,y,w,z]of [[30,217,65,236],[123,208,197,241],[229,235,252,250],[302,224,367,244],[444,206,512,231]])c.quadraticCurveTo(x,y,w,z)
     c.lineTo(512,285);c.lineTo(0,285);c.fill()
     c.textAlign='center'
     c.font='bold 29px sans-serif';c.fillStyle='#7992aa';c.fillText('森のがっこう',249,91)
     c.font='bold 45px sans-serif';c.fillStyle='#2fac5e';c.fillText('植林体験イベント',256,154,412)
     c.font='bold 16px sans-serif';c.fillStyle='#8498ae';c.fillText('MORI NO GAKKO',183,190)
     c.fillStyle='#459e68';c.fillText('PLANT A TREE',329,190)
   })
   yield
   placard(1.727,.341,4.712,2.029,-6.917,0,c=>{
     c.font='bold 78px sans-serif';c.fillStyle='#bbb7b4';c.fillText('森のがっこう',15,85,478)
     c.fillStyle='#fffdf9';c.fillText('森のがっこう',11,81,478)
   })
 }
 yield
 // 画面脇の緑。下辺の色と起伏を24.5秒に合わせる。
 profile(rear-2.027,.01,-6.998,hills([[0,1.31],[.24,1.35],[.62,1.312],[.82,1.364],[1.003,1.34],[1.078,1.369],[1.125,1.509],[1.204,1.646],[1.52,1.676],[2.56,1.991],[2.65,2.046],[2.76,2.036],[2.828,2.024],[3.51,.952],[3.65,1.674],[3.756,1.782],[3.92,1.76],[4.11,1.575],[4.351,1.433],[4.789,1.102]],1),.009,0x63973a)
 profile(rear-2.036,.009,-6.839,hills([[0,.872],[.72,.91],[1.003,.887],[1.44,.93],[1.68,.897],[1.835,.849],[2.177,.885],[2.724,.89],[3.356,.975],[3.673,1.411],[3.843,1.543],[4.107,1.488],[4.38,1.319],[4.601,1.109]],1),.006,0x91b647)
 // 左下から壁際の床へ向かうケーブル
 // 主催者写真01の短いたるみと、共同通信の画面下端からの黒線。端子・奥の機材は未同定。
 const cord=[[2.063,.928,-5.391],[2.065,.854,-5.395],[2.07,.752,-5.411],[2.074,.621,-5.438],[2.085,.382,-5.489],[2.114,.109,-5.552],[2.137,.021,-5.658],[2.231,.015,-5.96],[2.454,.015,-6.375]]
 let lead=cord[0]
 for(let i=1;i<=8;i++){
   const t=i/8,pt=[2.063,.928-.046*4*t*(1-t),-5.391+t*.126]
   rod(lead,pt,.004,ink,14)
   lead=pt
 }
 for(let j=1;j<cord.length;j++)rod(cord[j-1],cord[j],.006,ink,14)
 for(const [b,y,x]of [[-4.85,.55,1.71],[-3.867,.485,2.42],[-3.213,.758,1.84]])profile(rear-2.048,y,b,flower.map(([u,v])=>[u*x,v*x]),.014,0xa12865)
 for(const x of [3.42,5.97]){
   for(let j=-9;j<=9;j++)block(x,2.523,-4.60+.032*j,.238,.004,.01,0x9b9994,14)
   rod([x,2.529,-5.334],[x,2.521,-5.334],.102,0xbbb9b5,14)
 }
 // 森のがっこうの剥き芯の演台。写真から読める前面を縦材で構成。木口は上。
 // 教01。正面で読める縦目と右の短い面。裏の機材は不明。
 const lc=Math.cos(.46),ls=Math.sin(.46)
 const stand=(d,h,v)=>p(2.866-lc*d-ls*v,h,-6.173-ls*d+lc*v)
 const panel=(d,h,v,w,y,z,t)=>B.block(stand(d,h,v),V(lc*w,0,-ls*w),V(0,y,0),V(ls*z,0,lc*z),t,14,1)
 panel(.202,.538,0,.316,1.056,.592,0x956337)
 panel(.202,1.075,0,.316,.018,.622,0xd9a465)
 for(let i=0;i<13;i++){
   const v=(i-6)*.048
   const t=[0xc58b53,0xd9a465,0xc99254,0xcb955b][i%4]
   B.rod(stand(.024,.01,v),stand(.024,1.082,v),.0239,t,14,9)
   B.rod(stand(.024,1.082,v),stand(.024,1.084,v),.0236,0xe9b16d,14,9)
 }
 panel(.203,1.091,-.121,.212,.014,.332,ink)
 panel(.108,1.136,-.121,.018,.096,.33,ink)
 B.rod(stand(.114,1.084,.16),stand(.182,1.29,.145),.0085,ink,14,9)
 B.rod(stand(.173,1.284,.146),stand(.272,1.329,.125),.021,metal,14,9)
 block(7.151,.529,-3.387,.813,1.042,.83,0xae794f,14)
 block(7.151,1.059,-3.387,.865,.04,.873,0xe6bf88,14)
 for(let j=0;j<14;j++){
   block(6.774+.058*j,.529,-2.959,.036,1.025,.032,0xc49462,14)
   block(6.733,.529,-3.754+.058*j,.032,1.025,.036,0xc49462,14)
 }
 yield
 // 降りる向きに見て左の赤灯。点状の帯を下端と踊り場の両端に。
 const stepWall=0x151418,edge=0xcec5b6,floorTone=0xb6a995
 const slopeWall=(x,h,b,w,y,z,t)=>block(x,h,-b,w,y,z,t,19)
 const pipe=(a,b,r,t=0xb6aea4,n=mobile?7:10,tip=r)=>B.rod(p(...a),p(...b),r,t,t===0xb6aea4?20:19,n,tip)
 for(const a of [-.031,1.95])slopeWall(a,3.121,(stairEnd+2.014)/2,.079,6.242,stairEnd-2.014,0x938d80)
 // 22段の端部。背後は上階の折返しへ開き、踏面下の見付けだけを残す。
 slopeWall(.961,1.74,stairEnd,1.922,3.48,.04,0x07060b)
 slopeWall(.961,5.06,2.064,1.923,2.33,.068,stepWall)
 // 9/26の582、591、602、605、606秒。上端を模型室の床から約3mに合わせる。
 block(.961,3.45,-2.064,1.922,.89,.068,0x453a30)
 // 見上げた角の青緑の灯面と縁。図記号、矢印、字は読み取れない。
 block(.258,3.811,-1.604,.046,.166,.198,0x342e2c)
 block(.284,3.811,-1.604,.006,.164,.192,0xacaeaf)
 for(const b of [-1.697,-1.511])block(.289,3.811,b,.004,.164,.006,0xc9cfd2)
 for(const h of [3.732,3.89])block(.289,h,-1.604,.004,.006,.18,0xc9cfd2)
 block(.2885,3.811,-1.604,.003,.152,.18,0xbaf8f4,lamp,1.135)
 // 9月26日の3地点と10月13日の記録。光源は点鋲の帯の上。天井の奥端は写真からの推定。
 const lipD=6.58,lid=5.109
 slopeWall(.961,lid+.039,(lipD+2.029)/2,1.923,.078,lipD-2.029,0x29262a)
 slopeWall(.961,(lid+6.242)/2,lipD+.024,1.923,6.242-lid,.048,stepWall)
 slopeWall(.961,6.206,(lipD+stairEnd)/2,1.925,.075,stairEnd-lipD,stepWall)
 pipe([.95,lid,-6.087],[.95,5.094,-6.087],.063,0x171518)
 glow(.95,5.094,-6.087,.046)
 // 10月来場記の写真の縦430px、握り高840mmとした再投影。踊り場の奥壁で支える。
 const endRail=12.9731
 pipe([.0582,4.338,-endRail],[2.0204,4.338,-endRail],.015)
 for(const a of [.248,1.11,1.951]){
   pipe([a,4.338,-endRail],[a,4.263,-endRail],.009)
   pipe([a,4.263,-endRail],[a,4.263,-13.051],.009)
 }
 // 下から見て右壁に見える二点。点滅や色の切替は未確認。
 for(const [h,d] of [[2.244,5.955],[3.827,10.738]]){
   pipe([.008,h,-d],[.014,h,-d],.036,0x393332)
   B.rod(p(.014,h,-d),p(.019,h,-d),.024,0xffecd2,lamp,10)
 }
 // 踏板、蹴込み、鼻先、両脇の細い見切りを分ける。
 for(let j=0;j<22;j++){
   const d=j<12?first+j*tread:upper+(j-12)*tread,h=rise*(j+1)
   const len=j===11?upper-landing:j===21?stairEnd-last:tread
   slopeWall(.961,(h-.022)/2,d+len/2,1.922,h-.022,len,j<12?0x5c564b:0x83786a)
   // 踏板の前縁は歩行判定と同じ d。次段の手前までを踏板で埋める。
   slopeWall(.961,h-.011,d+(len+.023)/2,1.872,.022,len-.023,floorTone)
   // 上段で光を返す段鼻。斜めの見切りと同じ反射を使う。発光体にはしない。
   if(j<12){
     slopeWall(.961,h-.01025,d+.0115,1.872,.0235,.023,edge)
     continue
   }
   // 下から見て右端ほど弱い反射。断面と面順は下段の段鼻と共通。
   let n
   for(let i=0;i<8;i++){
     const v=B.vertex(p(i&1?.025:1.897,i&2?h+.0015:h-.022,i&4?-d:-d-.023),i&1?0xaba397:0xdcd3c3,19,2)
     if(!i)n=v
   }
   for(const [a,b,c,e]of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])B.face(n+a,n+b,n+c,n+e)
 }
 // 002-M04。9月の振返りと10月の見上げ。左右の見切りは段ごとに水平にせず、
 // 段鼻を結ぶ勾配で上げて踊り場で水平にする。出と高さは元の踏板端を継承。
 for(const [wall,inner] of [[.0085,.025],[1.9105,1.897]]){
   const pt=(a,y,d)=>p(a,y,-d)
   const strip=(d,e,y,h)=>{
     B.quad(pt(wall,y,d),pt(inner,y,d),pt(inner,h,e),pt(wall,h,e),0xdec7a1,19,2)
     B.quad(pt(inner,y,d),pt(inner,y-.009,d),pt(inner,h-.009,e),pt(inner,h,e),0xc4af8c,19,2)
   }
   const heel=first-tread,bend=upper-tread,lip=.054
   strip(heel,landing,lip,12*rise+lip)
   strip(landing,bend,12*rise+lip,12*rise+lip)
   strip(bend,last,12*rise+lip,22*rise+lip)
   strip(last,stairEnd,22*rise+lip,22*rise+lip)
   B.quad(pt(wall,0,heel),pt(inner,0,heel),pt(inner,lip,heel),pt(wall,lip,heel),0x6b594a,19)
   // 側面の下端は各踏板に接続。上端の細い返しには重ねない。
   for(let j=0;j<=22;j++){
     const d=j===0?heel:j<=12?first+(j-1)*tread:upper+(j-13)*tread
     const h=j*rise,top=h+lip-.009
     const side=(x,z,k)=>B.quad(pt(inner,h,x),pt(inner,h,z),pt(inner,k,z),pt(inner,top,x),0x76685c,19)
     if(j===12)side(d,bend,top)
     const x=j===12?bend:d
     side(x,j===22?stairEnd:x+tread,j===22?top:top+rise)
   }
 }
 for(const [b,h]of [[first-.409,0],[landing+.415,rise*12],[upper-.415,rise*12]]){
   for(let i=0;i<23;i++)for(let j=-2;j<=2;j++){
     const a=.961+.065*i-.715,z=-b+j*.061
     pipe([a,h,z],[a,h+.005,z],.013,0xe2d9cc,mobile?5:7,.01)
   }
   yield
 }
 for(const a of [.084,1.838]){
   // 上の握りは折れの正面と読売の7点。下の折り返しは9月と別の下り映像の値を維持。
   const rail=.901,join=.84+12*rise,head=.84+22*rise
   const outer=a<1?0:1.922
   // 下端で短い水平部と下向きの曲がり。奥は踊り場の水平部でつなぐ。
   const path=[[outer,rail-.041,-2.112],[a,rail-.041,-2.112],[a,rail-.041,-2.555],[a,rail-.024,-2.579],[a,rail+rise,-2.579],[a,rail+rise+.021,-2.596],[a,join,-landing],[a,join,-upper+tread],[a,head,-last]]
   // 各円筒の蓋を突き合わせると折れ点の外側が開く。軸の二等分面で継ぐ。
   const pts=path.map(v=>p(...v)),n=mobile?7:10
   const dirs=pts.slice(1).map((q,i)=>q.clone().sub(pts[i]).normalize())
   let axis=Y.clone(),prev
   for(let i=0;i<pts.length;i++){
     const u=dirs[i-1]||dirs[0],v=dirs[i]||u,cut=u.clone().add(v).normalize()
     const side=u.clone().cross(axis),shift=cut.dot(u),ring=[]
     for(let j=0;j<n;j++){
       const r=twopi*j/n,off=axis.clone().multiplyScalar(.021*Math.cos(r)).addScaledVector(side,.021*Math.sin(r))
       off.addScaledVector(u,-cut.dot(off)/shift)
       ring.push(B.vertex(pts[i].clone().add(off),0xb6aea4,20,1))
     }
     if(prev)for(let j=0;j<n;j++){
       const k=(j+1)%n
       B.idx.push(prev[j],prev[k],ring[k],prev[j],ring[k],ring[j])
     }
     if(!i||i===pts.length-1)for(let j=2;j<n;j++){
       B.idx.push(ring[0],ring[i?j-1:j],ring[i?j:j-1])
     }
     axis.applyQuaternion(new T.Quaternion().setFromUnitVectors(u,v))
     prev=ring
   }
   const fix=(d,y)=>{
     pipe([a,y,-d],[a,y-.069,-d],.0095)
     pipe([a,y-.069,-d],[outer,y-.069,-d],.0095)
     // 下02の左右の丸板。下段の近い4組は丸板の側面が見える。厚みは見付けからの近似。
     const back=a<1?.0085:1.9105,lip=d<5.5?.007:.003
     pipe([outer,y-.069,-d],[back+(a<1?lip:-lip),y-.069,-d],.033)
   }
   for(const d of [2.7,3.455,4.18,4.92,landing-.159,landing+.808,upper-.197,upper+.851,upper+1.699,last-.088]){
     const h=d<landing?rail+rise+.021+(join-rail-rise-.021)*(d-2.596)/(landing-2.596):join+Math.max(0,d-upper+tread)*rise/tread
     fix(d,h)
   }
 }
 yield
 // 下りて左の赤い輪は薄い板の上。Expo Pavilions 1101.82〜1103.76秒。
 slopeWall(.015,1.094,2.21,.014,.368,.235,0x393338)
 pipe([.022,1.106,-2.21],[.032,1.106,-2.21],.073,0x4c4545,16)
 B.rod(p(.032,1.106,-2.21),p(.037,1.106,-2.21),.061,0xfd0526,lamp,16,.057)
 pipe([.037,1.106,-2.21],[.042,1.106,-2.21],.042,0x520614,16)
 // 左の黒い縦筒と右壁の小片。映像時点では通路を横切る帯は見えない。
 slopeWall(.023,1.073,2.067,.03,.136,.079,0x111014)
 pipe([.068,.997,-2.069],[.068,1.149,-2.069],.045,0x171619,12)
 slopeWall(.118,1.073,2.069,.016,.077,.04,0x2d2928)
 slopeWall(1.902,1.073,2.069,.018,.081,.033,0x121115)

 profile(6.192,1.4,3.345,crown(1.277,1.142),.034,0x4f94c7)
 // 積んだ木箱。6月10日と10月掲載の写真に写る組み方。模型側から見て左奥が黄、手前が黄緑、右が橙。
 // turn は左へ向く面の角度。面の種類は 0=木地、1=葉の抜き、2=二次元コード四枚、3=同一枚。コードの内容は写さず濃淡だけにする。
 const ply=0xead1ad
 const crate=(x,y,v,turn,color,left,right,size=.27)=>{
   const c=point(x,y,v),h=size/2
   B.block(c,V(size*Math.cos(turn),0,size*Math.sin(turn)),V(0,size,0),V(-size*Math.sin(turn),0,size*Math.cos(turn)),ply,14)
   for(const [angle,kind]of [[turn,left],[turn-pi/2,right]]){
     if(!kind)continue
     const n=V(Math.cos(angle),0,Math.sin(angle)),u=V(n.z,0,-n.x)
     const at=(a,b,d)=>c.clone().addScaledVector(n,h+d).addScaledVector(u,a*size).addScaledVector(Y,b*size)
     const plate=(a,b,w,q,d,t,k=14)=>B.quad(at(a-w/2,b-q/2,d),at(a+w/2,b-q/2,d),at(a+w/2,b+q/2,d),at(a-w/2,b+q/2,d),t,k,1,.263*w,.263*q)
     plate(0,0,1,1,.0008,color,kind===1?16:14)
     if(kind<2)continue
     const m=kind===2?2:1,g=(.9-.03*(m-1))/m
     for(let i=0;i<m;i++)for(let j=0;j<m;j++){
       const a=(i-(m-1)/2)*(g+.03),e=(j-(m-1)/2)*(g+.03)
       plate(a,e,g,g,.0016,0xf1efe8)
       for(let k=0;k<(mobile?10:26);k++){
         const l=(k*37+i*11+j*23)%49,r=l%7,q=(l-r)/7
         plate(a+(r-3)*g/7.6,e+(q-3)*g/7.6,g/8.4,g/8.4,.0024,color)
       }
     }
   }
 }
 {
   const x=26.721,v=.887,pink=0xd9a19e
   crate(x-.16,.135,v+.2,.6,0xedd02c,1,0)
   crate(x+.12,.135,v+.03,.95,0xc4d82e,1,0)
   crate(x-.02,.135,v-.26,.78,0xdf9a5e,1,1)
   crate(x-.06,.405,v+.16,.8,0xb9c7e3,2,0)
   crate(x+.04,.405,v-.12,.56,0x7fbf4f,2,2)
   crate(x+.02,.675,v+.01,1.2,0xdf9a5e,0,2)
   crate(x,.945,v+.03,.36,0xe9ecee,0,0)
   B.block(point(x,.945,v+.03).addScaledVector(V(Math.cos(.36),0,Math.sin(.36)),.1355),V(.268*Math.sin(.36),0,-.268*Math.cos(.36)),V(0,.268,0),V(.0015*Math.cos(.36),0,.0015*Math.sin(.36)),0xeef1f2,14)
   label(x+.182,.945,v+.065,.205,.052,1,'ミライのタネ')
   crate(x,1.215,v+.03,.74,pink,3,1)
   box(x,1.42,v+.03,.041,.15,.061,pink)
   box(x+.02,1.375,v+.03,.07,.05,.075,0x3f9a35)
   profile(x,1.65,v+.03,crown(.664,.42),.035,pink)
   // 緑の箱に立つ木の形の札。細かい白い字は読めないため入れない。
   box(x+.05,.575,v-.19,.022,.07,.05,0x2ea22c)
   profile(x+.05,.71,v-.19,crown(.235,.235),.02,0x2ea22c)
 }
 {
   const x=16.753,v=-.878,fresh=0x6fb93e
   const cols=[fresh,0xe2b39d,0xf0c26a,0xb9c7e3,fresh]
   for(let j=0;j<5;j++)crate(x,.136+.272*j,v,.215+j*.279,cols[j],j%2?2:1,j%2?0:2,.268)
   for(const a of [-1,1])crate(x+.064,.138,v+a*.296,.5,a<0?0xedd02c:0xdf9a5e,1,1,.266)
   box(x,1.44,v,.041,.177,.061,fresh)
   profile(x,1.65,v,crown(.664,.42),.035,fresh)
   label(x+.019,1.661,v,.549,.185,1,'アイデア')
 }
 yield
 // 出口側のベルト、二方向の矢印と金物、木箱。店から見て右が退出側。
 for(const [x,v]of [[8.702,-1.948],[8.702,.021],[6.32,.021],[32.481,-1.465],[32.481,1.399],[32.481,-.033]]){
   const finish=x>30?23:steel
   post(x,v,0,.031,.146,metal,finish,16)
   post(x,v,.025,.963,.024,metal,finish)
   post(x,v,.881,.117,.037,ink)
   if(x>30){
     post(x,v,.871,.018,.038,ink)
     post(x,v,.897,.052,.0375,metal,finish,14)
     post(x,v,.983,.016,.039,ink,14)
     post(x,v,.999,.004,.029,metal,finish,14)
   }
 }
 box(8.702,.927,-.963,.016,.062,1.969,ink)
 box(7.511,.927,.021,2.382,.062,.016,ink)
 box(32.481,.925,.683,.012,.046,1.432,ink)
 // 読売 608.28〜610.49秒は模型側の上向き、611.42〜612.81秒は白室側の横棒。
 // 二枚の丸い角の板と細い支柱。足元はベルトの丸い台と別。細字は未判読。
 {
   const angle=-.042,cs=Math.cos(angle),sn=Math.sin(angle)
   const pt=(q,y,b)=>point(31.996+q*cs+b*sn,y,-.024+b*cs-q*sn)
   const shape=(q,y,rim,d,color)=>{
     const pos=pt(q,y,0)
     profile(pos.x,y,pos.z-centre,rim,d,color,false,[],14,angle)
   }
   const rim=[]
   for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
     const phi=(i+j*.25)*pi*.5
     rim.push([(i===1||i===2?-.2295:.2295)+.028*Math.cos(phi),(i>=2?-.1535:.1535)+.028*Math.sin(phi)])
   }
   for(const q of [-.013,.013])shape(q,1.282,rim,.008,0x292528)
   B.block(point(31.96,.005,-.017),V(.258*cs,0,-.258*sn),V(0,.01,0),V(.27*sn,0,.27*cs),0x242123,14)
   for(const z of [-.0345,.0345])B.rod(pt(0,.01,z),pt(0,1.377,z),.006,ink,14,8)
   B.rod(pt(0,1.027,-.0345),pt(0,1.027,.0345),.0035,ink,14,6)
   for(const y of [1.135,1.375])B.rod(pt(0,y,-.047),pt(0,y,.047),.0095,ink,14,8)
   shape(.018,1.353,[[-.008,-.051],[.008,-.051],[.008,.021],[.029,0],[.039,.011],[0,.054],[-.039,.011],[-.029,0],[-.008,.021]],.002,white)
   shape(-.018,1.299,disk(.108),.002,white)
   shape(-.01975,1.299,[[-.078,-.012],[.078,-.012],[.078,.012],[-.078,.012]],.0015,ink)
 }
 box(8.184,.367,-.416,.847,.687,.675,0xb8824f)
 box(8.184,.716,-.416,.852,.026,.685,0xd1a570)
 box(8.184,.736,-.416,.369,.016,.395,0x356265)
 for(const t of [-1,1]){
   box(8.153,.755,-.415+t*.221,.421,.036,.092,0xeee5d8)
   box(8.153,.868,-.415+t*.221,.022,.194,.072,0xe4d2b9)
 }
 box(8.184,.036,-.416,.787,.072,.618,0x463a30)
 for(const [x,v,i]of [[8.518,-1.293,1],[8.431,.282,1]]){
   post(x,v,.018,1.296,.01,ink)
   post(x,v,0,.027,.137,ink)
   const no=v<=0
   box(x,1.365,v,.031,.363,.351,no?ink:white)
   if(no){
     profile(x+.019*i,1.365,v,disk(.11),.005,white)
     box(x+.028*i,1.365,v,.005,.041,.171,ink)
   }else label(x+.017,1.365,v,.329,.348,i,'出口')
 }

 // 柱の列より壁側に白い細い吊材。技術紹介面は店向き、アイデア面は模型向き。
 // 色は会期の写真3枚で白い面との比から測った（黄185,165,31、緑117,157,74、桃183,145,151に対して白210,202,197）。
 const palette=[0xc79b6b,0xe89a55,0xead02b,0xbfd33c,0x8fc653,0xe8b1ba,0x9cbce0,0xb9a68c]
 for(const s of [-1,1]){
   const from=s>0?10.77:6.888
   const zones=s>0?[[12.1,0],[13.9,2],[15.4,5],[17.7,6],[20,7],[21.7,6],[23.6,1],[25.9,3],[29.1,4],[31.6,2],[33.1,5],[35,7]]:
     [[7.97,7],[9.53,1],[11.1,2],[13,3],[16.8,4],[18.32,2],[19.8,5],[21.2,6],[23.8,7],[26.1,1],[28.7,2],[31.5,3],[35,7]]
   for(let j=0;from+.222*j<roomEnd-.79;j++){
     const x=from+.222*j
     box(x,1.26,s*4.293,.027,2.52,.031,0xf6f3ea)
     const z=4.097*s
     const u=V(.186,0,s*.186),v=V(.186,0,-s*.186)
     for(let k=0;k<3;k++){
       const n=2*k+j%2,y=.603+.277*n,t=palette[zones.find(q=>x-.9*(1-n/5)+.45*Math.sin(j*2.7+n*5.3)<q[0])[1]]
       const base=point(x,y,z)
       box(x,y,s*4.276,.036,.039,.051,0xd6cdbf)
       // 10月12日 83、92、97秒。入口側から4列目の黒い額とその斜め下の緑の部品。
       // 木口の奥に額を引き込み、発光は後板のみ。QR、広告写真、表の本文は未収録。
       const blackCase=s<0&&j===3&&n===3,device=s<0&&j===6&&n===2
       if(blackCase||device){
         const m=V(-Math.SQRT1_2,0,Math.SQRT1_2),right=V(Math.SQRT1_2,0,Math.SQRT1_2)
         const pt=(l,h,d)=>base.clone().addScaledVector(right,l).addScaledVector(Y,h).addScaledVector(m,d)
         const part=(l,h,d,w,r,depth,c,k=14)=>B.block(pt(l,h,d),right.clone().multiplyScalar(w),V(0,r,0),m.clone().multiplyScalar(depth),c,k)
         part(0,0,-.024,.263,.262,.215,0xe0cbb2)
         for(const a of [-1,1]){
           part(a*.124,0,.108,.015,.262,.048,0xdac4a9)
           part(0,a*.124,.108,.234,.015,.048,0xead5bd)
         }
         part(0,0,.085,.233,.233,.002,blackCase?0x11121a:0xfffcee,blackCase?14:lamp)
         const title=(l,y,h,w,msg)=>{
           const p=pt(l,y,.087)
           label(p.x,p.y-f,p.z-centre,w,h,3,msg)
         }
         if(blackCase){
           for(let j=-3;j<=3;j++)part(j*.031,-.007,.105,.001,.129,.001,0x9e9f9d)
           for(let j=-2;j<=2;j++)part(0,-.004+j*.031,.105,.209,.001,.001,0xa9a9ab)
           for(const a of [-1,1]){
             part(.043*a,-.027,.094,.079,.018,.011,0xd1cccc)
             part(.043*a,-.019,.1,.079,.007,.007,0x30446c)
           }
           title(0,.094,.013,.179,'超低反射コーティングが')
           title(0,.08,.013,.169,'未来のバーチャル空間を実現')
           title(0,-.094,.013,.051,'NSG')
         }else{
           part(-.011,0,.09,.077,.105,.009,0xb2aaa1)
           part(-.022,.015,.097,.043,.066,.009,0x1a9e74)
           part(-.006,-.023,.101,.091,.021,.016,0xebd6a3)
           part(-.006,-.039,.099,.078,.011,.014,0x333436)
           for(const a of [-1,1])part(-.022+a*.013,.036,.103,.005,.005,.003,0x584e42)
           title(0,-.099,.013,.049,'NEC')
         }
       }else{
         B.block(base,u,V(0,.262,0),v,0xf0dfc8,14)
       }
       const face=(color,inset,off,r)=>{
         const dx=color?.186:-.186,w=color?u:v,Q=base.clone().add(V(dx*off,0,-s*.186*off))
         const p=(a,b)=>Q.clone().addScaledVector(w,a*inset).addScaledVector(Y,b*.26*inset)
         B.quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),r,color?16:14,1)
       }
       face(true,1,.508,t)
       if(!blackCase&&!device){face(false,1,.508,t);face(false,.909,.516,0xfffefb)}
       if(k===2||n===2){
         const head=lift(base,.221)
         B.quad(add(head,-.005,-.091,0),add(head,.005,-.091,0),add(head,.005,.012,0),add(head,-.005,.012,0),t,14)
         for(const a of [-1,1]){
           const p=add(head,a*.027,.003,0),d=V(.029*a,.013,0),e=V(-.01*a,.024,0)
           const rim=[[-1,0],[-.5,.83],[.47,.948],[1,0],[.63,-.815],[-.31,-.98]].map(([b,c])=>B.vertex(p.clone().addScaledVector(d,b).addScaledVector(e,c),t,14))
           for(let i=1;i<5;i++)B.idx.push(rim[0],rim[i],rim[i+1])
         }
       }
       if(n===1&&j%8===3){
         const Q=point(x,.323,z)
         B.block(Q,u,V(0,.263,0),v,t,14)
         for(const a of [-1,1]){
           const p=(m,b)=>Q.clone().add(V(a*.094,0,-s*.094)).addScaledVector(a>0?u:v,.5*m).addScaledVector(Y,b*.132)
           B.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),t,16)
         }
       }
     }
     yield
   }
 }
 // 売店へ向かい左の壁。UNZU DESIGN BASEの正面写真（7面）と647秒を照合。
 const wood=0xe3c292
 // 写真の板と支柱の間の短い枝と葉。葉の裏側の彫込は未確認。
 for(const [x,y,a]of [[9.46,1.208,.39],[9.371,1.131,.93],[8.303,1.125,2.46],[8.014,1.026,.41],[7.72,1.16,.34],[7.367,1.286,-.79],[7.165,1.162,-.47],[7.028,.617,-.52],[8.87,.491,.427],[8.554,.374,-.642],[8.432,.313,.457],[7.801,.371,-.4]]){
   const rim=disk(1).map(([u,v])=>[.081*u*Math.cos(a)-.038*v*Math.sin(a),.081*u*Math.sin(a)+.038*v*Math.cos(a)])
   profile(x,y,4.271,rim,.023,wood,true)
   const q=panelsAttach(x)
   B.rod(point(x,y,4.283),point(q,y-.056,4.31),.008,wood,14)
 }
 function panelsAttach(x){
   return [6.82,7.158,7.57,8.135,8.293,8.924,9.187,9.567,9.982,10.326].reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a)
 }
 for(const x of [6.82,7.158,7.57,8.135,8.293,8.924,9.187,9.567,9.982,10.326])box(x,1.261,4.31,.037,2.522,.035)
 const panels=[[9.963,1.047,1.003,.922],[9.24,1.774,1.068,1.025],[8.223,1.613,1.032,.995],[7.258,1.754,.836,.882],[8.96,.864,.627,.603],[8.314,.687,.546,.569],[7.624,.784,.767,.747]]
 for(let j=0;j<panels.length;j++){
   const [x,y,w,h]=panels[j],rim=[]
   for(let i=0;i<44;i++){
     const a=i*twopi/44,r=.489+.026*Math.cos(4*a+j)+.014*Math.sin(7*a)
     rim.push([Math.cos(a)*w*r,Math.sin(a)*h*r])
   }
   profile(x,y,4.259,rim,.062,wood,true)
   for(const a of [-1,1]){
     const xp=x+.172*a
     box(xp,y,4.295,.023,h*.56,.089,0xd9d2c1)
     const q=panelsAttach(xp)
     box(.5*(xp+q),y,4.302,Math.abs(q-xp)+.024,.031,.024,wood)
   }
   if(j>4){
     box(x,y-.133,4.094,w*.71,.026,.282,wood)
     if(j===5){
       box(x+.107,y+.021,4.147,.169,.281,.025,0xbcd6d3)
       box(x-.096,y-.064,4.129,.187,.111,.145,wood)
       box(x-.096,y-.005,4.129,.192,.012,.15,0x749b5b)
     }
     if(j===6){
       box(x,y+.162,4.121,.478,.02,.21,wood)
       post(x+.135,4.095,y-.12,.199,.073,0xebe5db,14,19)
       post(x+.135,4.095,y+.079,.001,.062,0x796358,14,19)
       for(const h of [0,.089])box(x+.047,y-.061+h,4.095,.049,.015,.023)
       box(x+.022,y-.017,4.095,.013,.096,.022)
     }

   }
   yield
 }
 label(9.257,2.02,4.223,.613,.076,2,'さあ、森へ出かけてみよう')
 label(8.431,1.553,4.223,.337,.072,2,'おすすめの森10選')
 label(7.193,1.773,4.223,.39,.087,2,'四季を通して')
 label(8.317,.837,4.223,.374,.059,2,'UNKNOWN FOREST SHOP')
 yield
 yield* B.pack(group,'住友館　ギャラリーの柱・天井・ミライのタネ',mat)
 yield
 const labels=galleryType(signs)
 if(labels)group.add(labels)
 return {group,dispose(){
   group.removeFromParent()
   for(const obj of group.children){
     obj.geometry.dispose()
     if(obj.material!==mat){
       obj.material.map?.dispose()
       obj.material.dispose()
     }
   }
 }}
}
// 判読できた見出しと案内のみ。展示写真・QRコード・本文を転用しない。
function galleryType(signs){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas'),W=512,H=1024,ctx=canvas.getContext('2d')
 if(!ctx)return
 canvas.width=W;canvas.height=H
 const geo=new T.BufferGeometry(),verts=[],indices=[],uv=[]
 let row=0
 for(const [x,y,v,w,h,side,title]of signs){
   const px=Math.round(Math.min(504,58*w/h)),py=Math.round(px*h/w)
   ctx.save()
   ctx.translate(256,row+py*.5)
   ctx.fillStyle=side===3?(title==='NEC'?'#1f4487':'#fff'):['出口','四季を通して','おすすめの森10選','UNKNOWN FOREST SHOP','さあ、森へ出かけてみよう'].includes(title)?'#342515':title==='アイデア'||title==='誘導'?'white':'#316131'
   const line=(txt,dy,k=1)=>{
     ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.font='bold '+Math.floor(py*k*.884)+'px sans-serif'
     ctx.fillText(txt,0,dy*py,px)
   }
   if(title==='出口'){
     line('出口',-.33,.218);line('Exit',-.12,.182);line('↑',.225,.546)
   }else if(title==='アイデア'){
     line('アイデア',-.21,.383);line('つくろう！',.236,.447)
   }else if(title==='誘導'){
     ctx.fillRect(-.37*px,-.442*py,.074*px,.871*py)
     ctx.fillRect(-.37*px,-.442*py,.436*px,.068*py)
     ctx.beginPath();ctx.arc(.108*px,-.215*py,.093*py,0,twopi);ctx.fill()
     ctx.lineWidth=.084*py;ctx.strokeStyle='#fff'
     ctx.beginPath()
     for(const p of [[-.24,.35],[-.04,.14],[.044,-.09],[.21,.043],[.32,-.018]])ctx.lineTo(p[0]*px,p[1]*py)
     ctx.moveTo(-.02*px,.113*py);ctx.lineTo(.182*px,.255*py);ctx.lineTo(.14*px,.415*py);ctx.stroke()
   }else line(title,0)
   ctx.restore()
   if(row+py>H)throw new Error('展示室の見出しの高さ超過')
   const i=verts.length/3
   for(const a of [-.5,.5])for(const b of [-.5,.5]){
     verts.push(x+(side===3?.70710678*a*w:side===2?-a*w:0),shopFloor+y+b*h,centre+v+(side===3?.70710678*a*w:side===2?0:-side*w*a))
     uv.push(.5+a*px/W,1-(row+py*(.5-b))/H)
   }
   indices.push(i,i+2,i+3,i,i+3,i+1)
   row+=py+6
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false}))
 o.name='住友館　展示室で確認した見出し'
 return o
}

// 模型上の4隅を同じ順序で補間。紙・小札・文字に同じ基準を使う。
function scrapXY(q,u,v){
 const at=j=>(q[j]*(1-u)+q[2+j]*u)*(1-v)+(q[6+j]*(1-u)+q[4+j]*u)*v
 return [at(0),at(1)]
}
// 地図は表示された標点と地形の位置から描き直した略図。原画や映像、写真は含めない。
// 建築5とMac Fanの模型全景。樹木の下の小札3枚、草花の小札4枚。
// x、z、幅、奥行、紙面の高さ、番号、英字、和名、印刷の中心、判読した留めの相対位置。
const plantNotes=[
 [630.4,-30.7,52.5,21.9,10.84,9,"Nandina","ナンテン",1249.5,620,20.7,-9.1],
 [822.6,-128.5,55.4,22.8,10.84,4,"Castanopsis","シイ",1264.5,661,-20.2,-9.6],
 [854.6,78.7,55.3,22,10.84,16,"Japanese rowan","ナナカマド",1064.5,674,25.8,-6.9],
 [612.1,256,67.8,21,10.84,1,"Balloon flower","キキョウ",482.5,679,-31.9,-5.2],
 [659,433.9,59.3,15.1,10.84,10,"Climbing banyan","ツル性ガジュマル",1264.5,702,23.2,-2.6],
 [787.2,417,62.7,22,10.84,13,"Crown wood-fern","オシダ",482.5,720,25.3,-5.5],
 [731.3,429.1,63.8,20.6,11.44,12,"Upside-down fern","リョウメンシダ",859.5,734]
]
function forestGuide(mobile,cards,plants,plantTop,names){
 if(typeof document==='undefined')return
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 if(!ctx)return
 const w=mobile?1536:2304,h=mobile?640:960
 sheet.width=w;sheet.height=h*17/16
 ctx.scale(w/1843.2,h/768)
 ctx.lineCap='round';ctx.lineJoin='round'
 const white='#e3dfd5',yellow='#dcc368'
 const line=(points,weight=.86,c=white)=>{
   ctx.beginPath()
   for(const [x,y]of points)ctx.lineTo(x,y)
   ctx.lineWidth=weight;ctx.strokeStyle=c;ctx.stroke()
 }
 const oval=(x,y,a,b,k=0,c=white,fill=false)=>{
   ctx.beginPath();ctx.ellipse(x,y,a,b,k,0,twopi);ctx.lineWidth=.69
   if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.stroke()}
 }
 const text=(s,x,y,px,c=white)=>{
   ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+px+'px sans-serif'
   ctx.fillText(s,x,y)
 }
 // 手前の林、地形の途中の狭い谷と奥の大木の分岐。葉の本数や岩の形は模式表示。
 function tree(x,y,h,w,conifer=false){
   line([[x-w*.28,y],[x,y-h*.12],[x,y-h*.96]],1.18)
   line([[x+w*.23,y],[x+.02*w,y-h*.1],[x+.05*w,y-h*.72]])
   for(let i=1;i<=7;i++)for(const s of [-1,1]){
     const a=(.9-i*.083)*h,b=(conifer?.095*i:.52+.18*Math.sin(i*.79))*w
     const u=x+b*s,v=y-a
     line([[x,v+h*.075],[x+.32*b*s,v],[u,v-h*.062],[u+s*w*.047,v-h*.089]])
     for(let j=1;j<5;j++){
       const l=x+b*s*j*.256,t=v-h*(.024*j-.027)
       if(conifer)line([[l,t],[l+w*.064*s,t-h*.063],[l+w*.046*s,t+h*.043]],.61)
       else oval(l,t,w*.116,h*.052,.37*s)
     }
   }
 }
 const crag=(points,z)=>{
   line(points,1.5)
   const low=points.map(([x,y],i)=>[x+Math.sin(i)*3.7,y+z*(.83+.17*Math.cos(3*i))])
   line(low)
   for(let i=1;i<points.length;i++)for(let j=0;j<5;j++){
     const d=j/5,a=points[i-1],b=points[i],x=a[0]+d*(b[0]-a[0]),y=a[1]+d*(b[1]-a[1])
     const f=Math.cos(2*x)
     line([[x,y],[x+f*4,y+z*.31],[x+6*f-2,y+z*.53],[x+f,y+z*(.75+.12*f)]],.69)
   }
 }
 const arch=(x,y,w,h)=>{
   for(let i=0;i<4;i++){
     const a=w*(.97-i*.093),b=h*(.94-i*.088)
     const pt=t=>[x+a*Math.cos(t),y-b*Math.sin(t)]
     line(Array.from({length:31},(_,j)=>pt(j*Math.PI/30)))
     for(let j=0;j<26;j++){
       const [u,v]=pt(j*Math.PI/25)
       line([[u,v],[u-.116*w*Math.cos(j*Math.PI/25),v+h*.114*Math.sin(j*Math.PI/25)]],.6)
     }
   }
 }
 crag([[272,290],[326,246],[383,257],[430,228],[477,218],[519,211],[543,170],[620,145],[681,154],[710,190],[775,182],[840,198]],34)
 crag([[281,397],[311,353],[363,344],[373,289],[422,269],[474,234],[521,228]],49)
 crag([[390,307],[427,287],[467,305],[492,322],[539,315],[570,327],[601,302],[624,291],[661,307],[646,337],[589,376],[557,388],[515,361],[435,340],[390,307]],58)
 crag([[557,227],[586,203],[631,202],[667,234],[723,226],[744,221],[782,254],[746,290],[705,279],[645,257]],38)
 crag([[708,453],[749,419],[790,385],[851,367],[881,386],[929,433]],45)
 for(const row of [
 [270,229,47],[291,226,55],[318,224,39],[346,227,47],[396,217,62],[422,198,49],[447,189,51],[466,188,64],
 [257,326,117],[284,332,78],[300,336,71],[341,258,56],[392,268,55],[439,328,65],[481,289,64],[524,307,69],[574,352,85],[591,318,68],[613,320,52],[645,228,54],[777,186,75],[802,255,83],[837,310,99],[800,323,92],[868,307,120],[880,347,89],
 [283,450,73],[316,444,101],[339,457,72],[365,469,83],[385,448,112],[414,433,95],[456,438,85],[488,464,76],[546,457,52],[591,453,54],[611,465,85],[654,459,67],[701,427,101],[729,416,66],[758,359,90],[783,352,97],[805,354,102],[831,351,88],[861,359,89]
 ]){
   const [x,y,h]=row
   tree(x,y,h,.334*h,x>738&&y>244||x===257||x===611||x===488)
 }
 arch(839,440,72,81)
 for(let i=0;i<13;i++){
   const x=533+i*3
   line([[x-74+14*i,184-12*Math.sin(i*.91)],[x+5*Math.cos(i),138],[x-4*Math.sin(i),102],[x+(i-6)*14,66+18*Math.sin(i*4)],[x+(i-6)*26,44+16*Math.sin(i)]],1.73)
   const q=x+(i-6)*26
   for(let j=0;j<3;j++)line([[q-27,35+j*10],[q-12,41+j*8],[q,32+j*8],[q+22,37+j*8]],.91)
 }
 for(const [x,y,r]of [[138,119,17],[172,113,25],[163,157,19],[149,230,33],[110,353,38],[186,439,44],[955,132,38],[1043,181,31],[957,239,27],[1033,291,24],[978,363,37],[1089,418,35]]){
   if(x===957||x===1033)arch(x,y,r,r*1.2)
   else if(x===163||y<124)oval(x,y,r,.83*r)
   else if(y===353||y===230)crag([[x-r,y-r],[x-.3*r,y-1.13*r],[x,y-r],[x+r,y-r]],r*1.43)
   else for(const s of [-1,0,1])tree(x+s*r*.62,y+.23*r*Math.abs(s),r*1.37,r*.5,x===955)
 }
 const districts=[
 ['A',472,321,85,447,'はじまりの森'],['B',577,264,167,359,'寄り添う谷'],['C',502,219,86,244,'虫たちの小径'],['D',366,230,115,171,'土の回廊'],
 ['E',768,148,1030,115,'朽ちた倒木'],['F',646,190,1109,176,'きのこの丘'],['G',653,245,923,280,'水の洞窟'],['H',722,247,1100,300,'巣穴の記憶'],['I',829,383,1060,358,'彷徨う木立'],['J',791,315,1010,436,'木漏れ日の園']]
 for(const [j,x,y,tx,ty,title]of districts){
   oval(x,y,10.4,10.4,0,yellow,true)
   text(j,x,y,11,'#725433')
   text(j,tx,ty-14,8.8);text(title,tx,ty,9.2)
 }
 text('UNKNOWN FOREST',1280,93,22)
 for(const [x,y,w]of [[45,492,121],[196,490,236],[495,493,177],[832,491,217],[1140,481,261],[1190,177,207],[1154,382,214]]){
   for(let i=0;i<3;i++)line([[x+i*8,y+i*3],[x+w*.33,y-1+i*3],[x+w*.41,y-8+i*3],[x+w*.59,y-3+i*3],[x+w,y+i*3]],.76)
 }
 // 住友23と10月来場記で位置を取った出口の壁図。印刷の色で、劇中の点灯順は示さない。
 ctx.save()
 ctx.translate(1466,14)
 ctx.beginPath();ctx.rect(-2,-2,367,361);ctx.clip()
 // 既存の図と同じ領域に納める。座標は掲載写真から測った見出しと灯りの中心。
 const label=(s,x,y,px,c=white,r=0,italic=false)=>{
   ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(1,1.382)
   ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font=(italic?'italic ':'600 ')+px+'px '+(italic?'serif':'sans-serif')
   ctx.fillText(s,0,0);ctx.restore()
 }
 label('THEATER',182,14,7.2)
 label('STORY OF LIFE',182,32,13.5)
 const path=(x,y,...segs)=>{
   ctx.beginPath();ctx.moveTo(x,y)
   for(const seg of segs)ctx.bezierCurveTo(...seg)
   ctx.lineWidth=.83;ctx.strokeStyle=white;ctx.stroke()
 }
 path(36,110,[87,56,131,56,119,83])
 path(41,104,[109,46,214,27,231,96],[244,122,234,142,194,171],[150,200,53,234,53,280])
 path(51,105,[95,67,193,36,238,86],[251,98,258,103,270,92])
 path(196,80,[227,81,234,92,230,127],[223,171,176,170,106,222],[64,253,72,278,83,289])
 path(95,239,[24,297,119,339,208,280],[248,255,283,244,259,282],[253,291,242,297,232,296])
 path(114,295,[208,328,268,155,324,159],[379,129,356,81,320,81])
 path(222,246,[268,185,309,177,343,200])
 path(182,283,[215,243,257,183,315,158],[340,152,370,120,349,95])
 const lantern=(x,y,c,j,e,dx,dy)=>{
   ctx.save();ctx.translate(x,y);ctx.scale(1,1.382)
   const haze=ctx.createRadialGradient(0,0,6,0,0,15)
   haze.addColorStop(0,c);haze.addColorStop(1,c+'00')
   ctx.fillStyle=haze;ctx.fillRect(-16,-16,32,32)
   line([[-4,-17],[-5,-22],[-3,-24],[2,-24],[5,-22],[4,-17],[2,-16],[3,-13],[9,-9],[9,10],[11,14],[0,17],[-11,14],[-9,10],[-9,-9],[-3,-13],[-2,-16],[-4,-17]],.93)
   line([[-9,-9],[0,-11],[9,-9],[0,-7],[-9,-9]])
   line([[-9,10],[0,12],[9,10]])
   line([[0,-7],[0,16]])
   for(const s of [-1,1])for(const y0 of [-5,2])line([[s*8,y0],[s*5,y0-3],[0,y0+1],[s*5,y0+6],[s*8,y0]],.75)
   ctx.restore()
   label(j,x+dx,y+dy,5.05,c);label(e,x+dx,y+dy+8,5.08,c,0,true)
 }
 lantern(240,115,'#44d0fb','誕生','Birth',17,14)
 lantern(319,188,'#acdf8c','再生','Rebirth',0,26)
 lantern(222,287,'#ff7274','破壊','Destruction',0,27)
 lantern(55,308,'#efb6e5','成熟','Maturity',-17,12)
 // 光、花、土と木を示す簡略記号。隠れた挿画の描き込みは保留。
 for(const k of [5,8,11,14])oval(39,104,k*1.52,k*1.18,-.17,white,k===5)
 for(let j=0;j<20;j++){
   const q=j*twopi/20
   line([[39+17*Math.cos(q),104+17*Math.sin(q)],[39+(23+j%4)*Math.cos(q),104+25*Math.sin(q)]],.62)
   line([[320+6*Math.cos(q),81+8*Math.sin(q)],[320+(9+j%4)*Math.cos(q),81+16*Math.sin(q)]],.59)
 }
 for(const t of [0,.6,1.24,-.82])oval(195+7*Math.sin(t),161-5*Math.cos(t),2.8,9,t)
 for(let i=0;i<5;i++)oval(167,79,4+i,4+i*.97,i*.34)
 for(let i=0;i<6;i++)line([[156,67],[155-i,75],[148+i*2.8,81],[145+i*2.3,92]],.67)
 for(const [x,y]of [[139,210],[144,202],[151,208],[145,215]])oval(x,y,5.1,6,.07)
 for(const s of [-1,1])for(let i=1;i<=4;i++){
   line([[277+s*i*2,191-i*1.4],[277+s*(i-1),198],[277+s*(i+3),212],[277+s*(4*i),218]],.78)
 }
 for(const [s,x,y]of [['土の物語',162,98],['花と虫の物語',200,178],['木々の物語',132,228],['動物たちの物語',59,203],['水の物語',108,329],['はじまりの物語',174,304],['おわりの物語',281,233],['つながりの物語',335,115]])label(s,x,y,5.25)
 label('Stories of an Ending',281,242,5.36,white,0,true)
 label('春の風',202,77,5.33,white,.26)
 label('命つなぐ風',273,173,5.33,white,-.56)
 label('強い風',246,255,5.33,white,-.28)
 ctx.restore()
 // 小椋夏己氏の10月13日来場記に写る当日の組合せ。人物写真や映像は使わない。
 ctx.save()
 ctx.translate(1466,413)
 ctx.beginPath();ctx.rect(0,0,189,254);ctx.clip()
 ctx.textAlign='left';ctx.textBaseline='middle'
 ctx.fillStyle='#fff9ef';ctx.font='bold 16px sans-serif'
 ctx.fillText('PERFORMING',11,19,111);ctx.fillText('THEATER',11,38,83)
 text('本日のダンサー',95,119,8.25,'#fff9ef')
 text("Today’s dancer",95,128,4.6,'#fff9ef')
 for(const [x,y,r] of [[1,10,2.4],[20,8,1.3],[51,27,2.5],[65,35,2.3],[105,4,1.5],[115,7,1.4],[143,6,1.6],[181,14,4.2],[26,51,1.3],[146,61,2.7],[27,102,1.25],[37,110,1.6],[175,103,1.4]]){
   oval(x,y,r,r*.95,.2,'#b98392')
   oval(x-r*.32,y-r*.26,r*.31,r*.21,-.6,'#f5dcd6',true)
 }
 const namesToday=[['AYAKA','NAKATSU'],['RIMU','KIRITOSHI'],['MAIKO','SUZUKI'],['YUJI','TANIMORI']]
 for(const [i,[given,family]]of namesToday.entries()){
   const j=i%2,b=i>>1,x=j?99:12,y=146+57*b,first=1+j*2+b*16
   const numbers=Array.from({length:8},(_,k)=>first+(k>>1)*4+k%2)
   ctx.strokeStyle='#b5afa6';ctx.lineWidth=.42;ctx.strokeRect(x,y,76,45)
   ctx.fillStyle='#fffaf1';ctx.textAlign='left';ctx.font='bold 4px sans-serif'
   ctx.fillText('公演回  '+numbers.join('・')+' 回',x,y-4,75)
   ctx.font='bold 5.6px sans-serif';ctx.textAlign=b?'left':'right'
   ctx.fillText(given,x+(b?3:73),y+34,64)
   ctx.fillText(family,x+(b?3:73),y+40,64)
 }
 ctx.restore()
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 const verts=[],uv=[],idx=[]
 function plane(x,y,b,u,v,w,h,X,Y,W,H,r=0){
   const j=verts.length/3
   for(const i of [-.5,.5])for(const t of [-.5,.5]){
     verts.push(rear-x+u*w*i+r*t,shopFloor+y+h*t,centre+b+v*w*i)
     uv.push((X+W*(i+.5))/1843.2,1-(Y+H*(.5-t))/816)
   }
   idx.push(j,j+2,j+3,j,j+3,j+1)
 }
 plane(3.8285,2.457,4.224,-1,0,7.125,2.473,0,0,1454,505)
 plane(7.631,2.052,2.98,0,-1,2.161,1.558,1464,12,367,361)
 plane(7.219,1.109,2.14,0,-1,.475,.637,1466,413,189,254,-.101)
 // 左の標本台。印刷を紙と同じ向きで置く。文字面は台紙上端より僅かに高くする。
 function cardPrint(no,u,v,w,d,tx,ty,sw,sh){
   const q=cards[no-1],start=verts.length/3
   for(const i of [-.5,.5])for(const t of [-.5,.5]){
     const [x,z]=scrapXY(q,u+w*i,v-d*t)
     verts.push(rear-caseA-x*caseU,shopFloor+caseTop+.0012*(q[8]+.158-165),centre+caseB+(8-z)*caseV)
     uv.push((tx+sw*i)/1843.2,1-(ty-sh*t)/816)
   }
   idx.push(start,start+2,start+3,start,start+3,start+1)
 }
 for(const [i,title,no]of [[0,'ANIMALS',39],[1,'INSECTS',40],[2,'BIRDS',38]]){
   const tx=158,ty=560+i*53
   text(title,tx,ty,29,'#272327')
   cardPrint(no,.553,.51,.733,.689,tx,ty,164,39)
 }
 const flat=(x,z,y,width,depth,tx,ty,w,h)=>{
   const start=verts.length/3
   for(const i of [-.5,.5])for(const t of [-.5,.5]){
     verts.push(rear-caseA-(x+width*i)*caseU,shopFloor+caseTop+.0012*(y-165),centre+caseB+(8-z+depth*t)*caseV)
     uv.push((tx+w*i)/1843.2,1-(ty-h*t)/816)
   }
   idx.push(start,start+2,start+3,start,start+3,start+1)
 }
 // 既存の案内図用キャンバスの空きだけを使う。ほかの札の長文、英字の小字は未判読。
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 const cache=new Map()
 for(const [x,z,y,k]of names){
   // 出口模型の札。6月の8160×4590と9月掲載の4032×3024、壁図の和名が対応。
   // 文字面の下48px分のみを接写用に追加。判読できない英文には印字幅だけ残す。
   if(typeof k==='string'){
     const n=k.charCodeAt(0)-65,tx=92.16+184.32*n,ty=792
     ctx.fillStyle='#f6f3ed'
     ctx.font='italic 600 25px serif';ctx.fillText(k,tx-66,ty-6,22)
     ctx.font='600 18px sans-serif'
     ctx.fillText(districts[n][5],tx+10,ty-6,118)
     ctx.fillStyle='#dedad6'
     const half=[53,51,39,55,42,47,38,48,46,56][n]
     for(let i=-half;i<half;i+=2.7){
       const wave=Math.sin(2.3*i+n)
       if(wave<-.79)continue
       ctx.fillRect(tx+10+i,ty+9+wave,2,2+2*Math.abs(wave))
     }
     flat(x,z,y,32.7,11.1,tx,ty,178,44)
     continue
   }
   if(!cache.has(k)){
     const j=cache.size,u=1689+(j%4)*38,v=409+Math.floor(j/4)*27.5
     ctx.fillStyle='#514644';ctx.font='italic 23px serif'
     if(k)ctx.fillText(String(k),u,v,26)
     else{ctx.globalAlpha=.42;ctx.fillRect(u-3,v-5,4,4);ctx.fillRect(u-1,v,5,5);ctx.globalAlpha=1}
     cache.set(k,[u,v])
   }
   const [u,v]=cache.get(k)
   flat(x,z,y,6.3,5.0,u,v,31,25)
 }
 ctx.restore()
 // 住友22の実物写真で英字が読める小札だけ。紙面は模型の透明カバーの下。
 for(const [name,no,tx,ty,width,px]of [
   ['Frog',41,1379,552,86,27],
   ['Lizard',42,1379,601,92,23],
   ['Tortoise',43,1379,648,98,20],
   ['Stag beetle',44,1747,558,166,20],
   ['Scarab beetle',45,1747,610,166,19],
   ['Japanese rhinoceros beetle',46,1658,711,313,18]
 ]){
   ctx.save()
   ctx.fillStyle='#493932'
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='600 '+px+'px monospace'
   ctx.fillText(name,tx,ty,width-5)
   ctx.restore()
   cardPrint(no,no===44?.679:no===46?.581:.485,no>=44?.603:.515,no===46?.78:no===44?.50:.572,.48,tx,ty,width,37)
 }
 // 展182の全景と1117秒で確認できる手前の見出し。脇の日英の本文は未収録。
 ctx.save()
 ctx.font='700 22px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fffdf8'
 ctx.fillText('UNKNOWN FOREST',308,754,212)
 ctx.restore()
 flat(-416,336,4.48,110,12.2,308,754,218,23)
 // 共同通信の植物の接写、6月3日の組写真と全景。紙面の位置に合わせて略記。
 // 既存の文字面の余白を使用し、画像や未判読の学名・説明は挿入しない。
 for(const [label,x,z,tx]of [['TREES',660,-82,548],['PLANTS',832,144,737]]){
   ctx.save()
   ctx.font='600 24px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#3a3337'
   ctx.fillText(label,tx,536,123)
   ctx.restore()
   flat(x+3,z,12.54,51,13.9,tx,536,143,38)
 }
 const notes=[[22,'2','Lily of the valley',610],[23,'3','Hosta',737],[24,'4','',1000]]
 for(const [no,num,name,tx]of notes){
   const [x,z,w,d]=plants[no-1],ty=no===24?566:674
   ctx.save()
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#8a755b'
   ctx.font='italic 22px serif';ctx.fillText(num,tx-51,ty-6)
   if(name){ctx.font='italic 13px serif';ctx.fillText(name,tx-43,ty+7,98)}
   ctx.restore()
   flat(x+(no===24?w*.28:0),z+d*(no===23?.405:no===24?.194:.301),plantTop(no-1)+.56,w*(no===24?.31:.8),d*(no===23?.134:.17),tx,ty,108,35)
 }
 // 紙に見える樹形・根・細葉の位置。典型的な分岐から描く照合用の略図。
 const cardsToDraw=[8,10,11,12,13,15,16,17,18,20,22,24,25,27,28,29]
 for(const [slot,no] of cardsToDraw.entries()){
   const [x,z,w,d]=plants[no-1]
   const tx=slot<7?467+slot*53:slot<11?531+(slot-7)*68:563+(slot-11)*54
   const ty=slot<7?581:slot<11?632:719
   const col=no===10||no===15?'#526737':no===12?'#486331':'#5e5146'
   ctx.save()
   ctx.translate(tx,ty);ctx.globalAlpha=no===8||no===10?.68:no===13?.81:.56
   ctx.beginPath();ctx.rect(-24,-24,48,48);ctx.clip()
   const ink=(pts,r=1.2,c=col)=>line(pts,r,c)
   if([8,10,11,17,18].includes(no)){
     const broad=no===8?1.23:no===17?.67:.95
     if(no===18)for(let j=-4;j<=4;j++){
       ink([[-20,5*j],[20,5*j]],.42,'#cab9a3')
       ink([[5*j,-20],[5*j,20]],.42,'#cab9a3')
     }
     ink([[0,no===18?22:16],[.6,6],[0,-10]],1.68)
     for(let j=0;j<13;j++){
       const y=6-j*1.32,r=broad*(no===17?17-1.1*j:5+12*Math.sin(j/13*Math.PI)),s=j%2?-1:1
       ink([[0,y+2.3],[s*r*.41,y],[s*r,y-5]],1.1)
       for(const a of [.59,.84,1])oval(s*r*a,y-5+(1-a)*7,2.81,2.74,a,col,no===10||no===8||no===17)
     }
   }else if(no===13){
     ink([[0,20],[0,-21]],2.28)
     for(let j=0;j<10;j++)for(const s of [-1,1]){
       const y=-18+3.1*j
       ink([[0,y],[s*(2+j*.77),y+2],[s*(4+j*1.42),y+6]],1.4)
       ink([[0,y],[s*(4+j*.86),y+4]],1)
     }
   }else if(no===16){
     ink([[-20,-6],[-2,-9],[4,-8],[21,-6]],1.75)
     for(let j=-5;j<6;j++)ink([[j*3,-7],[j*4,-2],[j*3.3,6],[j*4,10+3*Math.sin(j)]],.9)
   }else if(no===24){
     for(let j=-4;j<=4;j++)ink([[-22,j*5],[22,j*5]],.39,'#c9af94')
     for(let s=-5;s<=5;s++){
       ink([[0,19],[s*1.62,3],[s*2.2,-9],[s*3,-17+Math.abs(s)*1.4]],1)
       if(Math.abs(s)%2===0)oval(s*3,-17+Math.abs(s)*1.4,.57,2,s*.09,col)
     }
   }else if(no===29||no===20){
     for(let j=-2;j<=2;j++){
       const r=18-Math.abs(j)*2.27
       ink([[0,-14],[5*j,-4],[r*j*.57,18-Math.abs(j)*3.7]],.84)
       for(let k=0;k<7;k++)for(const s of [-1,1]){
         const x=j*k*1.49,y=-10+k*(3.9-Math.abs(j)*.64)
         ink([[x,y],[x+s*(3-k*.2),y+4]],.86)
       }
     }
   }else if(no===27||no===28){
     if(no===28)for(let j=-5;j<6;j++){
       ink([[j*4.3,-22],[j*4.3,22]],.47,'#af9678')
       ink([[-22,j*4.3],[22,j*4.3]],.47,'#af9678')
     }
     ink([[3,20],[-3,1],[1,-20]],.83)
     for(let j=0;j<6;j++){
       const s=(j%2?1:-1)
       oval(-2+s*(2+j*.78),-18+j*5.7,1.7,4.7,.64*s,col)
     }
   }else if(no===22){
     ink([[0,19],[2,-5],[8,-12],[17,-12]],1.14)
     oval(-4,2,3.1,15,-.32,col,true)
     oval(5,9,2.4,10,.4,col,true)
     for(let j=0;j<4;j++)oval(5+3.44*j,-1-2.22*j,1.64,2.3,-.04,col)
   }else{
     ink([[1,20],[-1,0],[1,-18]],1.4)
     for(let j=0;j<7;j++){
       const s=j%2?-1:1,r=6+10*Math.sin((j+1)*.4),y=13-j*4.1
       ink([[0,y],[s*r,y-6]],1)
       oval(s*r*.78,y-6,3.14,6.12,s*.91,col,no===15||no===12)
     }
     if(no===12)for(const u of [3,10,14])oval(u,-8+u*.71,3.3,4.35,.4,'#78503f',true)
   }
   ctx.restore()
   flat(x,z-d*.108,plantTop(no-1)+.26,w*.719,d*.602,tx,ty,49,49)
 }
 // 台の奥の輪郭。判読できない分類名は空けておく。
 for(const [no,u,v] of [[1,469,632],[2,1088,563],[3,984,692],[4,1184,692],[5,1360,719],[6,1413,719],[7,966,616],[9,1020,616]]){
   const [x,z,w,d]=plants[no-1],col=no===1?'#3f4836':'#665342'
   ctx.save()
   ctx.translate(u,v);ctx.globalAlpha=no===9||no===5?.34:.69
   if(no===1||no===6){
     for(let i=0;i<23;i++){
       const a=i*5.6/22+1.82
       oval(12*Math.cos(a),13*Math.sin(a),2.64,2.86,a,col,true)
     }
     if(no===6)oval(-1,1,12,9,.1,col)
   }else if(no===2||no===7){
     const cap=(x,y,s)=>{
       ctx.save();ctx.translate(x,y);ctx.scale(s,s)
       oval(0,5,3.36,8,.14,col)
       oval(0,-5,12.36,5.77,-.08,no===2?'#8c6565':'#a34931',true)
       line([[-11,-4],[2,-6],[10,-6]],1,'#ddc09a')
       line([[-8,14],[0,12],[9,14]],1.27,col)
       ctx.restore()
     }
     if(no===2)cap(0,-1,1.3)
     else{cap(-5,-4,1);cap(9,5,.68)}
   }else if(no===3){
     for(let i=1;i<=4;i++)oval(0,12-5*i,13-1.75*i,7-i,-.12,col)
   }else{
     for(let i=-2;i<=2;i++){
       line([[3,17],[i*5,6],[i*6,-13]],1.2,col)
       for(let k=0;k<5;k++)line([[i*5,4-4*k],[i*5+3*Math.sin(k+4*i),-2-4*k]],1,col)
     }
   }
   ctx.restore()
   flat(x,z-d*.077,plantTop(no-1)+.24,w*.72,d*.64,u,v,49,49)
 }
 // 見出し・右の植物・中央の番号と重複しない場所に収める。
 let artIndex=0
 function specimen(no,path,color,fill=false,detail='',accent='#6d5745'){
   const j=artIndex++
   const tx=j<5?35:j<21?268+(j-5)%4*46:845+(j-21)%2*57
   const ty=j<5?537+48*j:j<21?538+53*Math.floor((j-5)/4):538+51*Math.floor((j-21)/2)
   ctx.save()
   ctx.translate(tx,ty)
   ctx.beginPath();ctx.rect(-20,-20,40,40);ctx.clip()
   ctx.scale(.49,.49)
   const glyph=new Path2D(path)
   ctx.lineWidth=2.13;ctx.strokeStyle=ctx.fillStyle=color
   if(fill)ctx.fill(glyph)
   ctx.stroke(glyph)
   if(detail){
     ctx.strokeStyle=accent;ctx.lineWidth=1.63
     ctx.stroke(new Path2D(detail))
   }
   ctx.restore()
   cardPrint(no,.497,no===34?.596:no>=22&&no<=31||no===36?.339:.397,.755,no>=22?.50:.614,tx,ty,41,41)
 }
 specimen(9,'M-20 -8L-26 -15L-30 -15L-28 -19L-22 -21L-23 -29L-20 -36L-18 -30L-14 -35L-17 -25L-9 -28L-13 -22L-8 -12L13 -11Q25 -10 23 1L19 9L21 25L16 25L12 6L-7 5L-10 24L-14 24L-14 5Q-20 2 -20 -8Z','#925e46',true)
 specimen(10,'M-34 -8L-18 -9Q-10 -25 14 -18L29 -13L27 3L21 6L24 20L20 19L12 6L-5 7L-9 18L-11 18L-13 4L-26 -1Z','#534442',true)
 specimen(15,'M-25 -9Q-10 -23 14 -17Q24 -13 23 4L30 10L21 12L8 8L-3 12Q-29 15 -25 -9M12 -7Q18 -14 21 -6M-17 -11L-4 -6L-9 10M-22 8Q-30 22 10 23','#736555')
 specimen(18,'M-28 -6Q-21 -20 11 -18L20 -14L29 -19L25 -9L33 -5L20 1L19 23L15 23L12 4L-4 6L-13 20L-13 23L-21 23L-16 13L-24 4L-32 8Z','#76503e',true)
 const canine='M-34 -11L-28 -17L-26 -27L-21 -19L-15 -25L-11 -16L-6 -12L14 -11L29 -4L37 2L36 10L24 4L20 11L24 21L18 21L11 7L-9 5L-12 22L-17 22L-16 3L-23 -5Z'
 specimen(19,canine,'#605546')
 specimen(20,canine,'#864e3e',true)
 specimen(22,'M-3-21L3-21L5-15L2-11L4-8L2 1Q8 12 0 28Q-6 17-2 0L-5-10Z M-2-9C-15-21-33-30-32-16Q-23-7-4-6Q-21-4-22-1L-2-3M3-10Q33-33 31-17Q27-10 4-6L22 0L4-2','#4c4242',false,'M-2-19L-9-32M3-21L10-30M-1-4L-8 5L-19 25M-2-2L-11 3L-14 12M3-4L10 8L17 26M3-7L13 3L15 11M-1 5L4 5M-3 10L4 10M-3 15L3 15M-2 20L3 20M-24-19L-5-7M21-15L6-8','#635247')
 specimen(26,'M-1-8Q-34-35-38-8L-16-3L-9 11L-11 22L-7 27L-3 18L0 8L7 21L14 25L10 14L17-1L36-7Q33-34 1-9M0-8L-7-22M0-8L10-21','#302a30',true,'M-27-15L-12-6M-20-18L-8-7M-12-17L-6-9M24-15L11-6M18-18L7-8M12-16L5-9M-4 4L-4 10M4 6L5 10','#915044')
 specimen(28,'M-3-18L2-20L5-14L2-11L4-6L1 1C11 3 10 24 1 28Q-11 15-2 0L-6-6Z M-1-9Q-31-30-36-14Q-35-7-5-5L-26 0L-1-2M4-9Q34-29 36-15Q33-9 6-6L25 0L3-2','#514947',false,'M-2-19L-10-23M2-18L12-22M-2 0L-14 8L-13 16M-3-3L-15 2L-19 8M3-3L14 8L15 18M1-1L10-2L19 6M-4 5H5M-6 10H7M-5 15H6M-5 20H6M-24-15L-5-6M29-16L8-8','#5e554e')
 specimen(30,'M-32 2L-19 -8L0 -4L21 -1L35 4L20 6L-9 4L-26 13L-21 2M-15 -4L-33 -18M-11 1L-1 13L-8 15M0 1L9 -18L24 15L18 16M8 -2L19 -13L26 8','#615546')
 // 返却07・展178。台紙で読める輪郭の略図。小字や写真の中は補わない。
 const quail='M-29 20L-11 4Q-7-24 8-20L13-24Q22-25 25-18L33-15L22-14Q20 2 2 8L-20 19ZM-7 5L-5 14L-11 18M3 5L5 14L12 15'
 specimen(1,quail+'M-27-29L18 19','#302c29',true,'M-12 6Q-3-12 13-12L1 0L-12 6M15-19L18-20','#ccb59a')
 specimen(3,'M4-33L10-18L16-20L12 16L10 36M-1-27Q-17-25-15-11L-21-10L-14-4L-9 6L-3 24L-2 1L8-6L8-19Z','#4f4541',false,'M-10 1L-3 6L-4 18L-8 13L-10 1M-9 6L-5 15M-9 4L-7 14M-7 7L-5 11','#ad4529')
 specimen(5,'M-13 24L-11 8Q-30-31-5-34L10-31L17-22L22-4L28 21L18 16L19 22L7 14L-5 14L-3 24ZM-23 26L23 24','#78605b',true,'M-16-25Q-13-14-3-20Q2-15 10-22M-4-9Q17-13 14 3M-10-4L2 4M-10 3L5 11','#cfbc97')
 specimen(6,'M-29-23L-18-23Q-12-32-5-22Q14-22 20 3L29 24L16 17Q-5 14-15-8L-18-17ZM-3 6L-11 17M-22 17L6 19','#625347',true,'M-13-11L15 8L-3-13L12-7M-13-21L-8-21','#cfbea3')
 specimen(8,quail+'M-36 16H34','#786957',false,'M-16 9L7-6L-2-4M-25 28L12 16M11-16L20-14')
 specimen(11,'M-30-11L-34-14L-26-19L-20-16L-17-22L-11-19Q10-22 23-16L29-8L33 4L25 16L20 20H12L17 7L-6 3L-9 17H-16L-19-1L-29-6Z','#654e48',true,'M-27-12L-24-13M-12-15Q-25-2-10-2M16-10L20 6L14 17','#cdb898')
 specimen(12,'M-30 4L-37-8L-32 0L-28-10L-31 4Q-10 2-11-9Q-4-25 15-16Q31-11 23 8L33 11L20 13L0 15L-18 12L-32 9Z','#756151',false,'M11 1Q7 7 4 4Q-4-8 10-9Q27-7 18 5Q6 18-6 4Q-11-5-5-10M-25 7L-7 8')
 specimen(16,'M-27 18L-8 17Q-13 6-5-4L-16-10L-5-16L-8-28L3-18Q13-21 8-11Q21 12 9 21L13 26H-10L-8 18M7 21Q34 14 21-13Q12-34-12-33Q-34-28-27-11Q-22-5-15-10','#695953',false,'M13-14Q32 8 13 16M17-24L26-11M23-22L29-6M0-2L-11 5L-7 8')
 specimen(17,'M-27-1L-31-3L-25-13Q-13-23 11-12Q22-9 20 4L33 13L9 9Q-18 20-27-1Z','#875339',true,'M-18-13Q-8-9-12 4M-4-8L3 6L15 2M8-10L15-2M-24-7L-18-7','#dec793')
 specimen(21,'M-18-29Q-4-38 5-29Q17-27 13-5L4 2L9 22L5 34L-4 22L-4 1L-15-14L-19-28L-23-32ZM-28-2L24 5','#64534a',false,'M-14-23L-1-16L-7-5L4-8M-4-17L4-20L9-12L0-1M-13-28L-8-29M0 8L3 24')
 specimen(24,'M-21-22L-2-12L26-16L16-9L26 2L29 23L17 10L8 7L-4-4L-21-3L-30-11L-34-6L-37-14L-31-18L-21-15Z','#788147',true,'M-12-17L4 1M-15-8L-24 6L-31 13M-19-14L-16-25M-19-7L-30-10M4-13L18-24','#a1492e')
 specimen(25,'M-30-16L-22-24L-18-17L-23-8L-30 9L-18 16Q11 14 22 18L24 7L-13 6L-21 12L-13-14L-19-18M-17 3L-9-11L6-19L-7-7L-13 7M-15 12L-6 26M17 12L29-4L36 9M10 8L25 19L17 25','#504c45')
 specimen(31,'M-32 18L-18-7Q-10-18 11-12L24-17L29-12L22-3L8 2L-19 19L-32 18M11-8L25 6L27 26M19-8L31 3L36 18M6-1L15 11L10 28M-23 8L4-6M-16 13L-14 4L-8 11L0 0L-4-5L8-2L5-12L13-6Z','#5d4248')
 specimen(32,'M-27-11L-19-9L-12-18Q14-21 23-3L17 12L-1 8L-22 4L-30 12L-27 0L-34-2Z','#4c4439',true,'M-15-11L-9-21M-7 2L-6 22M7 3L5 26M-17-5L-25-16M-11-4Q9-18 17-6','#74604b')
 specimen(33,'M-12-20Q0-33 12-21Q22-17 22 4Q20 26 0 26Q-18 24-19 4Q-18-15-12-20Z','#ac3a30',true,'M-13-18H13M1-15L2 24M-10-8L-7-8M11-4L14-4M-12 7L-8 9M10 11L15 11M-8-22L-17-31M10-22L13-34M-17-12L-26-23M-18 1L-29-1L-34 13M-15 14L-23 19L-25 28M17-11L26-24M19 0L33 7L36 16M14 13L23 21L25 30','#2e252d')
 specimen(34,'M0 2C-23-10-17-38-5-28L3-15Q16-37 23-22Q29-4 6 8L2 20L-5 12L0-2M-2 0L-16 14L-32 6L-23 17L-12 17L-4 7M5 8L22-5L25 28M-1 5L-9 21L-5 28M4 10L18 25M0-4L-7-18L-2-7L14-24L8-13L21-18L8 1Z','#554744')
 specimen(35,'M-26-25L-10-24Q-1-31 5-20L12-5L21 30L10 18L8 30L1 16L-6 9L-8-8L-11-19Z','#675643',true,'M-9-18L-3-18M-7-9L6-1L11 13M0 6L6 15M0 12L-6 20M8 15L17 17','#cdac81')
 specimen(36,'M0-8Q-16-28-36-25L-24-2L-17 5L-21 14L-16 20L-12 18L-15 30L-6 20L0 10L5 22L16 29L13 18L19 19L22 11L15 3L26-5L35-26Q13-24 0-8Z','#634e44',false,'M0-7L0 10M-26-16L-3 5L-18-19M-23-3L-6 12L-10 19M28-17L4 5L16-18M24-6L6 14L11 19M-6-23L0-9L8-23')
 // 2025年7月16日の鳥の台紙。番号の位置は実写を各台紙に投影。
 const birdIndex=[[1,.75,.564],[2,.182,.801],[3,.782,.608],[35,.813,.651],[4,.209,.847],[5,.159,.674],[6,.202,.651],[7,.174,.861],[8,.691,.555]]
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(const [i,[no,u,v]] of birdIndex.entries()){
   const x=1482.5+i*22
   ctx.save();ctx.translate(x,393.5);ctx.rotate(-.19)
   ctx.fillStyle='#70533e';ctx.font='italic 15px serif'
   ctx.fillText(String(i+1),0,-1,12)
   line([[-5,7],[5,4]],.76,'#796044')
   ctx.restore()
   cardPrint(no,u,v,.128,.141,x,393.5,19,21)
 }
 // 建築5。4・9・16は樹木の段、1・10・13・12は草花の段の小札。
 // 番号の中心、英字の中心と幅、和名の中心。9は器の右、13は葉の下にある。
 const labels=[
   [31,-6,11,1,33,5,10],[-30,-10,4,0,54,-16,9],[-34,-10,8,1,68,-12,10],
   [-36,-10,-3,1,56,18,11],[-30,-9,6,2,65,-10,12],
   [-24,-6,9,4,67,33,13],[-28,-9,12,2,67,29,12]
 ]
 for(const [i,[x,z,w,d,top,no,en,jp,tx,ty]]of plantNotes.entries()){
   const [nx,ny,ex,ey,ew,jx,jy]=labels[i]
   ctx.save();ctx.translate(tx,ty)
   ctx.beginPath();ctx.rect(-51,-18,102,36);ctx.clip()
   ctx.fillStyle='#604934';ctx.font='italic 12px serif'
   ctx.fillText(String(no),nx,ny,15)
   line([[nx-5,ny+6],[nx+7,ny+2]],.72,'#69523a')
   ctx.fillStyle='#382e26';ctx.font='500 10px monospace'
   ctx.fillText(en,ex,ey,ew)
   ctx.fillStyle='#604934';ctx.font='600 7px sans-serif'
   ctx.fillText(jp,jx,jy,50)
   ctx.restore()
   flat(x,z,top+.196,w*.968,d*.939,tx,ty,105,38)
 }
 ctx.restore()
 const handNumbers=[
 [22,0.876,0.705],
 [44,0.443,0.215],
 [46,0.12,0.227],
 [24,0.511,0.595],
 [25,0.772,0.696],
 [27,0.27,0.831],
 [28,0.696,0.699],
 [45,0.212,0.278],
 [36,0.213,0.584],
 [26,0.774,0.548],
 [32,0.795,0.632],
 [33,0.771,0.719],
 [29,0.426,0.826],
 [34,0.741,0.25],
 [30,0.684,0.529],
 [31,0.805,0.581]
 ]
 // 画面左下、中央の印刷余白。2・3・8は立体の甲虫の小札。
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 for(const [i,[k,u,v]]of handNumbers.entries()){
   const x=(i<8?1074:86)+i%4*35,y=(i<8?613:702)+Math.floor(i%8/4)*27
   ctx.save();ctx.translate(x,y);ctx.rotate(-.16)
   ctx.fillStyle='#7e6953';ctx.font='italic 17px serif'
   ctx.fillText(String(i+1),0,-1,19)
   line([[-6,8],[6,4]],.83,'#856e53')
   ctx.restore()
   const tag=k>=44&&k<=46
   cardPrint(k,u,v,tag?.114:i<9?.155:.20,tag?.43:.14,x,y,30,23)
 }
 // 文字列の読めるものだけ。書体と手書きの傾きは近似。
 for(const [k,name,x,y,u,v,w]of [
   [25,'Praying mantis',1005,524,.392,.675,.605],
   [28,'Hornet',1136,524,.409,.693,.435],
   [30,'Grasshopper',1088,744,.414,.569,.57],
   [33,'Ladybug',1220,744,.472,.70,.49],
   [34,'Bell cricket',1548,749,.354,.246,.538],
   [26,'Black swallowtail',1694,749,.508,.673,.756],
   [36,'Swallowtail butterfly',1741,654,.527,.694,.83]
 ]){
   ctx.save();ctx.translate(x,y);ctx.rotate(-.074);ctx.font='italic 14px serif'
   ctx.fillStyle='#816a54';ctx.fillText(name,0,0,111)
   ctx.restore()
   cardPrint(k,u,v,w,.137,x,y,120,26)
 }
 ctx.restore()
 // ガラス下の標本が台紙や札に落とす近接影。紙の各面と黒い下地で影を切る。
 const shade=ctx.createRadialGradient(1250,566,1,1250,566,31)
 shade.addColorStop(0,'rgba(35,23,17,.48)')
 shade.addColorStop(.62,'rgba(35,23,17,.26)')
 shade.addColorStop(1,'rgba(35,23,17,0)')
 ctx.fillStyle=shade;ctx.fillRect(1218,534,64,64)
 const supports=[[-883,-490,-563,-490,-563,442,-883,442,6],...cards]
 for(const [x,z,rx,rz] of [[-761,166,24,40],[-700,193,22,36],[-698,266,9,16],[-840,144,32,37],[-609,-439,49,48],[-668,68,8,19],[-799,79,17,13],[-610,-158,18,18],[-849,-300,13,40],[-814,-256,11,39],[-855,-153,23,13],[-816,-173,26,12],[-780,-201,32,12],[-733,-214,43,10],[-663,-40,21,17],[-617,-22,14,31]]){
   for(const q of supports){
     const pts=[]
     for(let j=0;j<8;j+=2)pts.push([q[j],q[j+1]])
     if(pts.every(p=>p[0]<x-rx)||pts.every(p=>p[0]>x+rx)||pts.every(p=>p[1]<z-rz)||pts.every(p=>p[1]>z+rz))continue
     let poly=pts
     for(const [j,s,f]of [[0,1,x-rx],[0,-1,x+rx],[1,1,z-rz],[1,-1,z+rz]]){
       const next=[]
       for(let i=0;i<poly.length;i++){
         const a=poly[i],b=poly[(i+1)%poly.length],da=s*(a[j]-f),db=s*(b[j]-f)
         if(da>=0)next.push(a)
         if((da>=0)!==(db>=0))next.push(a.map((u,t)=>u+(b[t]-u)*da/(da-db)))
       }
       poly=next
     }
     if(poly.length<3)continue
     const index=verts.length/3
     for(const [px,pz]of poly){
       verts.push(rear-caseA-px*caseU,shopFloor+caseTop+.0012*(q[8]+.19-165),centre+caseB+(8-pz)*caseV)
       uv.push((1250+(px-x)/rx*31)/1843.2,1-(566+(pz-z)/rz*31)/816)
     }
     for(let j=1;j<poly.length-1;j++)idx.push(index,index+j+1,index+j)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx)
 const o=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
 o.name='住友館　地図と劇場案内の略図'
 return o
}
function* buildExitModel(mobile){
// 展15の写真3、展12の右の台紙の近接。座標は模型部品の原点基準。
const plantTop=i=>6.7+i*.09
const plants=[[606.9,-372.5,70.7,93.6,0.067,"虫状"],[671.1,-427.1,61.7,90.7,0.0,"傘状"],[734.2,-417.4,66.5,82.9,0.037,"黄紙"],[803.9,-387.6,64.6,99.0,-0.037,"細い枝"],[707.3,-335.7,128.4,92.3,0.0,"線画"],[826.1,-324.0,79.6,99.9,-0.029,"輪"],[643.2,-301.0,60.9,76.3,-0.072,"赤い小形"],[652.2,-203.9,62.1,81.1,0.0,"墨の樹冠"],[710.3,-214.7,59.9,83.9,0.0,"薄い線"],[769.7,-207.8,64.3,79.4,-0.031,"緑の樹冠"],[607.1,-139.9,63.0,95.8,0.0,"広い樹冠"],[673.5,-130.5,59.8,77.0,0.0,"葉と実"],[738.2,-119.5,72.7,99.0,-0.051,"針葉"],[830.6,-75.2,62.4,89.4,-0.057,"写真"],[688.1,-31.1,65.9,75.9,0.025,"小枝"],[750.1,-24.9,61.0,81.7,-0.027,"根"],[613.2,35.4,64.2,80.7,0.0,"小木"],[664.3,54.9,63.7,95.3,0.0,"格子の木"],[722.2,66.3,62.9,101.1,-0.024,"写真"],[789.6,50.9,76.3,80.8,0.0,"複葉"],[609.255,175.995,78.19,138.49,0,"キキョウの額"],[681.8,196.0,64.5,89.0,0.02,"縦の枝"],[738.6,211.2,62.3,90.0,0.0,"写真"],[804.5,196.0,62.8,85.2,0.0,"細い葉"],[853.2,214.2,57.3,92.1,0.022,"丸い葉"],[613.2,326.0,55.0,90.7,0.0,"写真"],[688.9,304.6,59.9,101.9,0.0,"背の高い草"],[744.5,306.4,60.8,96.2,0.0,"花茎"],[795.0,275.2,47.5,81.3,0.0,"枝葉"],[670.8,378.1,55.4,89.0,-0.019,"写真"],[857.1,383.4,43.7,91.1,-0.047,"手前の葉"]]
// 8月掲載の図16.126に合わせた台紙37枚、区分3枚、小札8枚。反時計回りの見え方は視点による。
// 各行は左奥、右奥、右手前、左手前のx,z、紙の上面、確認できたものだけ留めx,z。
const cards=[
 [-862.5,-460.8,-805.4,-459.4,-805.6,-369.3,-861.3,-369.1,6.68,-834.3,-450.4],
 [-805.6,-465.2,-752.3,-467.6,-750.3,-371.1,-805.7,-371.0,6.34,-781.9,-464.3],
 [-749.9,-424.4,-693.8,-430.3,-695.0,-335.7,-751.3,-342.4,6.68,-722.4,-425.2],
 [-631.3,-394.3,-579.7,-394.5,-579.4,-306.2,-631.6,-306.3,6.34,-604.6,-392.2],
 [-812.3,-345.7,-756.2,-350.7,-753.4,-258.8,-809.5,-254.7,6.34,-783.9,-345.1],
 [-750.5,-332.5,-694.4,-330.8,-693.1,-249.5,-750.3,-252.8,6.34,-721.3,-329.9],
 [-692.5,-317.7,-641.6,-324.2,-641.5,-231.5,-691.9,-226.1,7.36,-666.3,-318.5],
 [-637.6,-301.5,-589.1,-299.8,-588.1,-229.6,-639.6,-227.1,6.34,-615.6,-299.2],
 [-810.9,-184.1,-753.7,-194.3,-745.9,-91.8,-799.5,-88.1,6.68,-781.7,-184.2],
 [-751.5,-192.9,-696.9,-199.2,-695.8,-110.3,-748.6,-107.5,6.34,-723.3,-192.2],
 [-683.0,-150.6,-624.9,-145.9,-624.8,-60.2,-682.3,-62.5,7.02,-653.5,-145.0],
 [-623.8,-142.0,-569.6,-146.4,-567.2,-60.1,-622.8,-52.1,6.34,-600.1,-141.4],
 [-856.0,-140.3,-802.5,-144.6,-803.1,-49.2,-855.9,-49.3,7.02,-830.0,-140.1],
 [-798.4,-96.4,-747.3,-97.8,-744.3,-6.8,-797.2,-6.0,7.02,-773.4,-94.7],
 [-741.0,-101.3,-688.3,-105.3,-684.6,-11.7,-738.4,-11.9,6.34,-712.3,-101.8],
 [-673.4,-62.3,-610.6,-69.2,-612.7,20.4,-668.7,23.0,6.68,-638.9,-63.1],
 [-611.4,-49.6,-563.5,-50.8,-563.5,18.7,-609.5,20.5,6.34,-586.2,-41.9],
 [-852.7,-41.5,-794.2,-40.2,-793.2,50.0,-851.4,49.2,6.34,-825.1,-37.2],
 [-789.5,-3.7,-733.3,-4.4,-733.5,88.0,-790.5,87.1,6.34,-761.8,-0.6],
 [-731.0,9.1,-682.2,12.5,-682.0,97.8,-737.9,96.8,6.68,-708.8,15.5],
 [-622.7,28.3,-571.5,24.6,-571.0,118.3,-625.8,116.4,6.34,-598.9,28.6],
 [-846.5,155.2,-787.3,149.4,-787.7,246.2,-845.8,246.3,6.34,-815.8,156.7],
 [-783.2,123.9,-687.7,120.4,-691.1,234.6,-781.2,236.2,6.34],
 [-690.4,116.9,-632.4,116.2,-634.3,209.5,-684.5,208.9,6.68,-660.1,118.7],
 [-633.6,137.6,-577.1,133.7,-578.8,224.3,-631.4,226.4,6.34,-607.0,138.9],
 [-626.9,225.2,-567.7,224.0,-567.1,316.2,-624.9,317.0,6.68,-596.9,227.0],
 [-868.9,249.3,-814.4,249.7,-816.0,345.5,-871.4,344.9,6.68,-841.0,255.7],
 [-809.2,272.2,-755.6,272.1,-756.6,356.8,-810.7,357.2,6.68,-784.4,277.0],
 [-755.8,294.9,-701.6,292.4,-701.4,388.3,-754.1,388.5,6.68,-728.4,297.2],
 [-688.4,278.4,-626.6,280.6,-632.6,364.9,-691.3,363.5,6.34,-659.3,281.4],
 [-634.0,320.8,-577.6,320.6,-576.2,410.3,-629.8,409.9,6.68,-601.9,327.0],
 [-859.0,345.5,-801.6,345.2,-801.1,436.9,-859.7,434.8,6.34,-832.0,350.5],
 [-797.4,356.3,-740.8,359.3,-742.5,439.0,-797.6,438.5,6.34,-768.7,360.8],
 [-709.8,351.0,-651.1,351.8,-653.5,439.1,-710.7,438.1,7.02,-678.4,356.5],
 [-696.4,-408.3,-640.7,-406.8,-641.3,-317.6,-696.5,-319.4,7.02,-664.8,-405.5],
 [-690.0,192.3,-626.0,191.7,-626.8,281.9,-684.0,280.6,7.36,-649.9,198.6],
 [-746.5,239.8,-685.7,240.4,-686.3,298.2,-746.4,297.8,7.02],
 [-837.8,-362.2,-768.3,-362.4,-768.3,-343.9,-836.9,-342.2,7.42,-821.6,-357.4],
 [-738.4,-8.7,-669.2,-8.1,-670.7,11.7,-738.7,10.0,7.76,-724.9,-4.4],
 [-814.2,245.4,-743.4,245.8,-743.8,267.1,-814.1,267.8,8.1,-800.2,255.0],
 [-842.7,64.4,-789.0,67.0,-789.1,88.8,-841.7,88.1,7.42,-836.8,66.9],
 [-679.5,38.6,-626.6,37.1,-627.9,60.5,-679.8,61.8,7.08,-674.5,40.1],
 [-662.2,-168.7,-594.1,-167.9,-594.2,-148.0,-662.2,-147.6,8.1,-657.1,-167.1],
 [-771.4,130.9,-702.5,130.0,-704.1,151.5,-770.7,152.2,7.42,-716.8,131.7],
 [-755.0,271.1,-699.9,270.4,-701.8,293.9,-755.2,293.2,8.1,-750.1,281.9],
 [-781.4,210.5,-696.3,211.1,-696.7,236.1,-782.1,233.8,7.42,-777.2,217.7],
 [-727.9,-450.5,-633.4,-449.5,-635.1,-426.9,-728.3,-430.0,7.76,-722.6,-447.7],
 [-861.8,-191.2,-805.8,-190.6,-801.4,-163.9,-858.7,-165.9,7.76]
]

// 動画 B0_XNAntPuc 1135.16秒、1185×667表示における相対値。映像は含めない。
// 中央の森の周囲。黒い外壁上端と床が画面上でずれるため、下側の床境界は近似。
const outline=[[122,329],[131,116],[315,116],[329,85],[824,83],[977,99],[996,56],[1027,94],[1004,146],[1081,147],[1180,376],[1137,444],[1156,529],[1040,534],[978,553],[846,522],[775,615],[600,616],[277,433],[210,431],[210,361],[143,361]]
const walls=[
 [[846,522],[882,647],[1007,647],[978,553]],[[978,553],[1167,552]],
 [[170,186],[264,194],[328,155]],[[997,56],[947,141],[981,191]],
 [[214,257],[265,275],[343,295],[383,323]]
]
// 森の塊を分けて読んだ点。中心x、床側y、見かけ幅、奥行、高さの順。枝葉の一本ずつは未確定。
const rockGroups=[
 [[213,268,58,54,51],[261,251,64,58,47],[303,233,53,65,61],[335,198,53,73,63]],
 [[384,185,53,65,73],[425,169,63,65,77],[474,153,55,58,72],[520,154,67,63,66],[581,157,66,54,73],[629,151,47,60,67],[682,151,70,62,65],[724,152,56,62,60]],
 [[764,148,61,47,48],[823,149,67,40,52],[872,164,80,40,54],[908,179,63,39,57],[942,192,44,39,49]],
 [[382,235,41,76,55],[388,280,41,65,74],[439,317,53,54,68],[486,332,58,62,76],[503,376,60,80,74],[515,414,65,61,58],[492,465,65,75,65],[467,488,72,46,52]],
 [[489,218,46,63,68],[510,253,35,58,52],[501,295,37,52,57]],
 [[556,311,43,42,34],[607,340,78,65,72],[656,333,55,76,60],[705,327,65,67,47]],
 [[681,236,45,50,41],[732,210,40,54,40],[771,202,39,34,38],[813,225,42,40,39],[820,268,54,62,55],[785,291,73,47,58],[733,279,52,39,52],[706,254,46,48,44]],
 [[609,398,30,59,48],[608,454,32,69,47],[590,508,29,62,53],[628,498,59,56,59],[681,467,60,53,50],[715,430,44,58,47],[729,383,39,55,37]],
 [[292,362,55,65,56],[342,378,71,48,46],[382,396,58,62,58]],
 [[879,363,64,96,57],[912,304,61,65,41],[969,299,81,79,56],[1019,345,75,73,56],[1055,389,80,72,54]]
]
const canopies=[
 [163,252,24,47],[205,245,23,58],[260,236,25,53],[324,193,25,68],[194,331,24,67],[245,322,27,51],[306,301,33,62],[344,284,39,58],
 [382,176,33,70],[449,141,35,61],[573,147,32,67],[670,139,28,64],[725,151,37,56],[821,142,24,50],
 [412,384,42,95],[437,428,48,92],[458,467,43,52],[447,320,21,59],[353,363,30,64],[488,236,21,59],
 [603,326,37,75],[649,359,46,98],[679,350,32,78],[682,282,21,42],[750,332,33,66],
 [996,251,40,69],[1033,247,28,72],[966,318,37,71],[1020,331,41,79],[946,363,44,75],[887,345,42,71],[860,395,47,86],[892,428,44,79],
 [923,466,45,66],[961,425,34,77],[1012,388,40,76],[1081,393,48,87],[1104,461,53,85],[1015,479,37,88],[1086,501,26,86],[851,458,34,74],
 [844,513,32,59],[801,558,39,54],[754,583,29,63],[754,465,41,67],[731,504,41,57],[718,440,22,56]
]
// 看板の中心。小札は色の区分ごと。会期の接写で番号を確認できた分だけ印字。
const boards=[[207,209],[292,348],[468,205],[585,299],[684,182],[799,184],[893,220],[1033,445],[1103,527],[856,84]]
const pins=[
 [[170,199],[211,187],[317,224],[205,322],[238,335],[510,270],[593,233],[633,174],[668,138],[690,144],[698,168],[719,162],[778,149],[816,163],[854,273],[800,358],[732,375],[719,417],[846,452],[1089,346],[969,442],[591,504],[676,569]],
 [[162,270],[181,292],[324,334],[381,412],[481,478],[673,217],[663,268],[794,271],[859,303],[698,337],[952,128],[824,97],[982,165],[1041,485],[1131,451]],
 [[367,372],[588,247],[651,122],[652,99],[997,180],[960,201],[974,247],[1041,267],[1019,297],[932,339],[748,338],[843,414],[954,420],[994,426],[1074,445],[795,479]],
 [[321,181],[1014,328],[1058,342],[835,389],[949,404],[977,409],[906,470],[1108,465]],
 [[395,115],[485,130],[565,103],[675,95],[777,98],[539,169],[530,198],[585,216],[543,268],[537,313],[548,334],[647,235],[687,263],[707,284],[755,318],[1041,274],[356,328],[298,331],[491,465],[517,463],[612,493],[625,570],[703,541],[699,442]]
]

// 前縁から見た単体模型。室内の向きと長さは360度映像で別途推定。
// 幅1185×高さ667の画面で読み取った標本を逆投影。y は試写の相対高さで実寸ではない。



const V=(...a)=>new T.Vector3(...a),up=V(0,1,0)
const projection={f:1190,sin:.735,cx:592.5,cy:333.5}
const {f,sin:s,cx,cy}=projection,c=Math.sqrt(1-s*s)
function at([x,y],h=0){
 const z=((y-cy)*(1-h*s/f)+c*h)/(s+(y-cy)*c/f)
 return V((x-cx)*(1-(z*c+h*s)/f),h,z)
}
function* diorama(mobile=false,withCase=false){
 const group=new T.Group(),verts=[],colors=[],indices=[]
 group.name='住友館　森の種明かし　相対寸法'
 const pi=Math.PI
 let trimGround=true,seed=113516
 function vary(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const col=new T.Color()
 function point(p,color,gain=1){
   col.setHex(color).multiplyScalar(gain)
   colors.push(...[col.r,col.g,col.b].map(q=>Math.min(255,Math.round(q*255))))
   return verts.push(p.x,trimGround?Math.max(0,p.y):p.y,p.z)/3-1
 }
 function quad(a,b,c,d,t,g=1){
   const i=point(a,t,g);point(b,t,g);point(c,t,g);point(d,t,g)
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function block(o,x,y,z,t){
   const k=verts.length/3
   for(let j=0;j<8;j++)point(o.clone().addScaledVector(x,j&1?.5:-.5).addScaledVector(y,j&2?.5:-.5).addScaledVector(z,j&4?.5:-.5),t)
   for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])indices.push(k+a,k+b,k+c,k+a,k+c,k+d)
 }
 function box(o,w,h,d,t){block(o,V(w,0,0),V(0,h,0),V(0,0,d),t)}
 function post(a,b,w,t,d=w){
   const axis=b.clone().sub(a),x=axis.clone().cross(Math.abs(axis.y)<axis.length()*.84?up:V(0,0,1)).normalize(),y=x.clone().cross(axis).normalize()
   block(a.clone().lerp(b,.5),x.multiplyScalar(w),axis,y.multiplyScalar(d),t)
 }
 function perimeter(line,h,t,w){
   const p=line.map(a=>at(a,h))
   for(let i=1;i<p.length;i++){
     const a=p[i-1],b=p[i],v=b.clone().sub(a)
     block(a.clone().lerp(b,.5).setY(h/2),v,V(0,h,0),v.clone().cross(up).normalize().multiplyScalar(w),t)
   }
 }
 function base(line,h,t,edge=h){
   const pts=line.map(p=>(p.isVector3?p.clone():at(p,edge)).setY(h)),k=verts.length/3
   for(const p of pts)point(p,t)
   if(h>0)for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length]
     quad(a,b,b.clone().setY(0),a.clone().setY(0),0x51493f)
   }
   for(const [i,j,l] of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p.x,p.z)),[]))indices.push(k+i,k+l,k+j)
 }
 // 地形・樹冠の輪郭を一つのバッファに集める。個々の粒は模型用樹木の表面の近似。
 const ico=new T.IcosahedronGeometry(1,0).getAttribute('position')
 // 二十面体の重複頂点を共有する。面の法線は平面シェーディングに任せる。
 const v=V(),corners=[],faces=[],lookup=new Map()
 for(let i=0;i<ico.count;i++){
   const p=V().fromBufferAttribute(ico,i),key=p.toArray().join(',')
   if(!lookup.has(key))lookup.set(key,corners.push(p)-1)
   faces.push(lookup.get(key))
 }
 function clump(o,w,h,d,t,rough=.19){
   const k=verts.length/3
   for(const p of corners){
     v.copy(p)
     const amp=1+rough*Math.sin(v.x*39+v.y*12+v.z*27+o.x)
     v.set(v.x*w,v.y*h,v.z*d).multiplyScalar(amp).add(o)
     point(v,t,.74+vary()*.49)
   }
   for(const i of faces)indices.push(k+i)
 }
 const dark=0x282529,stone=[0x86765f,0x75664f,0x887861,0x696051],green=[0x415127,0x4c5f29,0x738342,0x334624,0x60733b]
 const pick=a=>a[Math.floor(vary()*a.length)]
 function shrub(pos,r,n){
   const shade=pick(green)
   clump(pos,r*.9,r*.79,r*.93,shade)
   for(let i=0;i<n;i++){
     const t=i*2.39996,dy=2*(i+.5)/n-1,dr=Math.sqrt(1-dy*dy),sz=r*(.28+.22*vary())
     clump(V(dr*Math.cos(t),dy,dr*Math.sin(t)).multiplyScalar(.72*r).add(pos),sz,sz*.94,sz,pick(green),.26)
   }
 }
 // 黒い外壁の内側。カバーの反射と外側の標本台は含めない。
 // 木漏れ日の園へ向かう小室。壁の芯を基準にする。厚み、床際、蓋の厚みは近似。
 const A=V(204.545,68.136,270.578),B=V(305.754,68.136,299.706),C=V(257.451,68.136,285.804)
 const D=V(243.312,68.136,377.226),E=V(211.895,68.136,385.437),F=V(307.412,68.136,378.509)
 const rim=outline.map(p=>at(p,44))
 rim[14]=B;rim[15]=A
 // 展214・215の小札から正面の両角を逆算。上端は小室と同高と仮定。展216で確認。
 rim[16]=V(140,A.y,363);rim[17]=V(11,A.y,363)
 // The Look Clubの上方からの写真、Mac Fanの3枚目。森の左端の壁を小室の上端に合わせる。
 rim[18]=V(-287,44,176);rim[19]=V(-343,44,176)
 rim[20]=V(-354,44,99);rim[21].z=99
 base(rim,0,0x796455)
 base([A,B,F,D,E],0,0x705341)
 // 台の上面と同一平面に二重に載せない。模型床の側面を台へつなぐ。
 if(withCase){
   trimGround=false
   const edge=[...rim.slice(0,15),F,D,E,...rim.slice(15)]
   for(let j=0;j<edge.length;j++){
     const a=edge[j].clone().setY(0),b=edge[(j+1)%edge.length].clone().setY(0)
     quad(a,b,b.clone().setY(-.9),a.clone().setY(-.9),0x463c33)
   }
   trimGround=true
 }
 function blade(a,b,t=dark,w=4){
   const x=b.clone().sub(a).setY(0).normalize(),z=x.clone().cross(up)
   const l=a.clone().addScaledVector(x,-.65),r=b.clone().addScaledVector(x,.65)
   const edge=[l.clone().addScaledVector(z,-w/2),r.clone().addScaledVector(z,-w/2),r.clone().addScaledVector(z,w/2),l.clone().addScaledVector(z,w/2)]
   const foot=edge.map(p=>p.clone().setY(0))
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(foot[i],foot[j],edge[j],edge[i],t)}
   // 左の小室から前縁の上面は側面より明るく見える。透明カバーの反射は付けない。
   const lit=(a.y===44&&b.y===44&&a.z>=96&&b.z>=96&&Math.min(a.x,b.x)<0)||a===rim[17]||a===rim[16]||a===A&&b===rim[16]
   quad(...edge,lit?0x898480:t);quad(...foot,t)
 }
 for(let i=0;i<rim.length;i++)if(i!==14)blade(rim[i],rim[(i+1)%rim.length])
 // 左室前面の横材の間は黒い隙間。床側の仕切りの深さは未確認。
 const leftTop=(x,z)=>V(x,44,z)
 const outer=leftTop(-520,99),corner=leftTop(-520,251),inset=leftTop(-389,251)
 const divider=leftTop(-389,187),lowEnd=leftTop(-453,187),highEnd=leftTop(-453,176)
 const join=leftTop(-267.362,187)
 for(const [p,q]of [[rim[21],outer],[outer,corner],[corner,inset],[inset,divider],[lowEnd,join],[highEnd,lowEnd],[highEnd,rim[19]],[leftTop(-389,176),divider],[rim[19],leftTop(-343,187)]])blade(p,q)
 for(const l of walls.slice(2))perimeter(l,44,dark,4)
 blade(B,at(walls[1][1],44))
 for(const [l,r]of [[A,E],[E,D],[D,F],[F,B],[C,D]])blade(l,r)
 const axis=B.clone().sub(A).normalize(),normal=axis.clone().cross(up),H=A.y
 const edgeAt=(x,h,z=0)=>A.clone().addScaledVector(axis,x).addScaledVector(normal,z).setY(h)
 const arc=[[12,0],[12,19],[14,30],[18,39],[23,45],[29,48],[37,48],[42,46],[45,41],[46,32],[46,0]]
 blade(A,edgeAt(12,H));blade(edgeAt(46,H),B)
 for(let i=1;i<arc.length;i++){
   const [x,y]=arc[i-1],[u,v]=arc[i]
   if(x===u)continue
   for(const t of [-2,2])quad(edgeAt(x,y,t),edgeAt(u,v,t),edgeAt(u,H,t),edgeAt(x,H,t),dark)
   quad(edgeAt(x,y,-2),edgeAt(x,y,2),edgeAt(u,v,2),edgeAt(u,v,-2),0x171419)
   quad(edgeAt(x,H,-2),edgeAt(x,H,2),edgeAt(u,H,2),edgeAt(u,H,-2),dark)
 }
 // 右側だけに見える灰色の上面。下部は未確認。
 const lid=[C,B,F,D].map(p=>p.clone().setY(H-3))
 const under=lid.map(p=>p.clone().setY(H-5))
 quad(...lid,0x665f64);quad(...under,0x393338)
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(lid[i],lid[j],under[j],under[i],dark)}
 for(const row of rockGroups){
   for(const [x,y,w,d,h] of row){
     const beforeRock=[verts.length,colors.length,indices.length]
     const p=at([x,y])
     // 2124.16秒で根の向こうに見える四つの暗部。もとの連続した岩を洞口の間へ移す。
     const support=row===rockGroups[1]?({425:-233,474:-154,520:-76,581:-6,629:76})[x]:undefined
     if(support!==undefined)p.set(support,0,-314)
     let width=support===undefined?w:24
     if(row===rockGroups[6]){
       const support=({733:[138,-40,42],785:[211,-34,42],820:[233,-78,44]})[x]
       if(support){p.set(support[0],0,support[1]);width=support[2]}
     }
     if(row===rockGroups[7]&&x===729){p.x=115;width=32}
     clump(p.clone().setY(h*.39),width*.56,h*.72,d*.62,pick(stone),.16)
     for(let i=0;i<(mobile?3:6);i++){
       const r=.25+vary()*.24,a=2.39996*i
       const q=p.clone().add(V(width*.36*Math.cos(a),h*(.43+.32*vary()),d*.39*Math.sin(a)))
       clump(q,width*r*.68,h*.36,d*r*.75,pick(stone),.17)
     }
     shrub(p.clone().setY(.97*h),Math.min(w,d)*.27,mobile?3:7)
     if(row===rockGroups[0]&&x!==335)[verts.length,colors.length,indices.length]=beforeRock
     yield
   }
 }
 // 奥の洞口、左の大きなアーチ、中央手前の不規則な踏面。
 function arch(left,right,height,w){
   const a=at(left),b=at(right)
   let prev=a
   for(let i=1;i<=12;i++){
     const angle=Math.PI*i/12
     const p=a.clone().lerp(b,.5-.5*Math.cos(angle)).setY(height*Math.sin(angle))
     post(prev,p,w,0x66533e,w*1.5)
     clump(p,w*.66,w*.67,w*.88,pick(stone))
     if(i%2===0)shrub(p.clone().addScaledVector(up,w*.5),w*.52,4)
     prev=p
   }
 }
 arch([366,230],[488,231],83,19)
 yield
 arch([400,152],[446,153],56,12)
 arch([475,154],[518,154],63,12)
 yield
 const keep=seed
 arch([531,146],[574,146],59,11)
 arch([597,151],[645,151],64,13)
 for(const [x,z,h]of [[-196.7,-283.06,45],[-110.61,-282.85,51],[-47.21,-297.89,48],[33.1,-289.95,52]]){
   // 内部は奥行きの判明した範囲まで。輪郭の奥は映像の暗がりで伏せる。
   const edge=[]
   for(let i=0;i<=14;i++){
     const a=Math.PI*i/14
     edge.push(V(x-19*Math.cos(a),h*Math.pow(Math.sin(a),.79),z))
   }
   for(let i=1;i<edge.length;i++){
     const a=edge[i-1],b=edge[i],u=a.clone().add(V(0,0,-20)),v=b.clone().add(V(0,0,-20))
     quad(a,b,v,u,0x312a27)
     quad(u,v,v.clone().setY(0),u.clone().setY(0),0x19151a)
   }
   quad(edge[0],edge.at(-1),V(x+19,.3,z-20),V(x-19,.3,z-20),0x262222)
   for(const side of [1,-1]){
     const p=(dx,y,dz)=>V(x+dx*side,y,z+dz)
     const main=[p(12,h+18,0),p(22,h*.78,5),p(21,h*.37,10),p(26,4,15),p(32,0,19)]
     const branch=[main[1],p(28,27,4),p(29,10,7),p(38,0,9)]
     function rootlet(chain,w){
       for(let i=1;i<chain.length;i++){
         const r=w*(1-i/(chain.length+1))
         post(chain[i-1],chain[i],r,0x766045,r)
         clump(chain[i],.64*r,.73*r,.65*r,0x735c49)
       }
     }
     rootlet(main,9)
     rootlet(branch,6.5)
   }
   for(let i=-2;i<=2;i++)shrub(V(x+i*12,h+18+vary()*5,z-6),12+vary()*5,mobile?4:9)
   yield
 }
 seed=keep
 // Maidoとハピエルの中央の谷。十の縁を折れ線で計測。段差を測れないので従来の天端高を保つ。
 const cuts=[[-51.79,228.33,-44.44,237.26,-24.22,238.43],[-45.14,214.47,-38.03,220.81,-17.61,223.33],[-44.4,199.79,-36.66,204.51,-12.0,206.8],[-42.61,186.94,-30.46,190.05,-10.4,187.62],[-36.35,171.59,-28.47,174.65,-7.9,170.7],[-32.35,150.94,-21.42,154.12,-5.68,153.29],[-29.11,133.69,-19.87,137.65,-6.98,137.5],[-30.7,118.42,-21.65,120.5,-9.51,118.76],[-35.12,102.53,-21.4,104.32,-7.58,100.97],[-29.17,84.81,-16.88,89.41,-6.35,87.14]]
 const rows=cuts.map(r=>[0,2,4].map(i=>V(r[i],3,r[i+1])))
 for(let i=0;i<rows.length;i++){
   const edge=rows[i],back=rows[i+1]??edge.map(p=>p.clone().add(V(0,0,-10)))
   const inner=edge.map((p,k)=>p.clone().lerp(back[k],.071).setY(2.51))
   const tone=[0x765946,0x785c47,0x73543e][i%3]
   for(let j=0;j<2;j++){
     const a=edge[j],b=edge[j+1],c=inner[j],d=inner[j+1]
     quad(a,b,d,c,0x483629)
     quad(c,d,back[j+1],back[j],tone)
   }
   for(let k of [0,2]){
     const a=edge[k],b=back[k]
     quad(a,b,b.clone().setY(0),a.clone().setY(0),0x4e392a)
   }
   if(!i||i===rows.length-1){
     const e=i?back:edge
     for(let j=0;j<2;j++)quad(e[j],e[j+1],e[j+1].clone().setY(0),e[j].clone().setY(0),0x4e392a)
   }
   vary()
 }
 base([[623,366],[679,345],[705,368],[681,430],[633,453],[614,426]],8,0x56555b)
 base([[729,224],[754,192],[815,218],[796,256],[749,253]],22,0x57545a)
 for(const [x,y,rr,hh] of canopies){
   const p=at([x,y])
   // 6月と8月に見える青い面と小室の角に被らないよう、仮の樹冠を低くし縁へ戻す。
   const [r,h,dx]=x===754&&y===465?[21,37,-35]:x===801?[19,37,-16]:x===844?[23,45,-26]:x===860?[35,61,8]:[rr,hh,0]
   p.x+=dx
   const mark=[verts.length,colors.length,indices.length]
   const crown=p.clone().setY(h)
   post(p,crown,4.4,0x55412d)
   for(let k=0;k<3;k++){
     const t=k*2.38+x
     const q=crown.clone().add(V(r*.52*Math.sin(t),-r*.34,r*.52*Math.cos(t)))
     post(p.clone().setY(h*.48),q,2,0x5b452f)
     shrub(q,r*.56,mobile?3:8)
   }
   shrub(crown,r*.78,mobile?7:18)
   // 水の洞窟の接写で番号札の下に見える枝。高さの絶対値は未確定。
   // 幹・枝・葉の接続と地面を保ちながら、札の近くの8群だけを抑える。
   if([649,679,851,887,892,923,966,1015].includes(x)){
     let top=0
     for(let k=mark[0]+1;k<verts.length;k+=3)top=Math.max(top,verts[k])
     if(top>86)for(let k=mark[0]+1;k<verts.length;k+=3)verts[k]*=86/top
   }
   // 照合で中央に開口が見えた。元の木を除いても他の樹冠の乱数列は変えない。
   if(x===750&&y===332||[[163,252],[205,245],[260,236],[194,331],[245,322]].some(([a,b])=>a===x&&b===y))[verts.length,colors.length,indices.length]=mark
   yield
 }
 // 展222、215、214。左端の小札の下の暗い開口と、手前に戻る足元。
 // 平面位置は小札からの再投影、奥行と高さは暫定。館内の通行判定には用いない。
 function* earthPassage(){
   const old=seed
   seed=222215
   // 開口の手前、内側、草の下の肩、奥の縁。手前側を正のzとする。
   const arc=[[-447,0,-96],[-445,19,-102],[-441,32,-106],[-432,40,-113],[-419,43,-112],[-407,44,-113],[-397,43,-112],[-387,42,-111],[-378,41,-113],[-370,38,-112],[-368,32,-109],[-371,19,-108],[-371,0,-106]]
   const ridge=[[-471,0,-97],[-471,32,-106],[-467,51,-112],[-459,55,-112],[-432,62,-119],[-409,60,-118],[-396,57,-118],[-375,54,-116],[-357,54,-118],[-343,53,-114],[-327,46,-112],[-322,26,-108],[-318,0,-99]]
   const back=[[-473,0,-164],[-469,27,-165],[-467,54,-156],[-449,58,-157],[-424,61,-152],[-406,59,-151],[-394,56,-151],[-374,54,-143],[-355,52,-142],[-343,54,-132],[-329,51,-138],[-313,43,-143],[-310,0,-153]]
   const ring=arc.map((p,i)=>{
     const a=V(...p),b=V(...ridge[i]),c=V(...back[i])
     const rear=a.clone().setZ(-151+(a.x+410)*.10)
     const inner=a.clone().lerp(rear,.45).add(V(1.1*Math.sin(i),-1.3*Math.sin(i*pi/12),0))
     const shoulder=a.clone().lerp(b,.4).add(V(1.8*Math.sin(i*2),0,2.6))
     const crown=b.clone().lerp(c,.64).addScaledVector(up,3.2*Math.sin(i*pi/12))
     return [rear,inner,a,shoulder,b,crown,c,c.clone().setY(0)]
   })
   for(let k=0;k<ring.length-1;k++){
     for(let j=0;j<7;j++){
       const a=ring[k][j],b=ring[k+1][j],c=ring[k+1][j+1],d=ring[k][j+1]
       if(j===6&&(k===0||k===ring.length-2))continue
       const color=[0x2c201a,0x493327,0x513a29,0x5d432f,0x73563d,0x705337,0x49382b][j]
       quad(a,b,c,d,color,.82+.28*vary())
     }
     const [a,b]=[ring[k][0],ring[k+1][0]]
     quad(a,b,b.clone().setY(0),a.clone().setY(0),0x211914)
   }
   for(const k of [0,ring.length-1]){
     const a=ring[k],b=ring[k===0?1:k-1]
     quad(a[0],a[2],a[4],a[6],0x39291f)
     const f=b[6].clone().setY(0)
     const i=point(a[6],0x58422d);point(b[6],0x58422d);point(f,0x58422d);indices.push(i,i+1,i+2)
   }
   yield
   // 平らな展示台の上に見える暗い路面。奥と両脇ほど暗い。影の強さは近似。
   const shelf=[[-447,-151,-365,-147],[-447,-114,-364,-112],[-445,-96,-366,-97],[-443,-79,-367,-73],[-438,-65,-377,-58],[-432,-48,-367,-33],[-427,-32,-357,-16],[-419,1,-362,5]]
   const tones=[0x201916,0x211a17,0x2c221e,0x42372d,0x604e3f,0x796454,0x796455,0x796455]
   const bands=shelf.map(([x,z,u,v],i)=>Array.from({length:9},(_,j)=>{
     const a=j/8,dy=Math.sin(pi*a)*vary()
     return point(V(x+a*(u-x),.055+.18*dy,z+a*(v-z)),tones[i],(.69+.36*Math.sin(a*pi)+.12*vary())*(i>5?1.14:1))
   }))
   for(let i=1;i<bands.length;i++)for(let j=0;j<8;j++){
     const a=bands[i-1][j],b=bands[i][j]
     indices.push(a,b,b+1,b+1,a+1,a)
   }
   // 外周を床面まで下ろし、地形の縁のすき間を塞ぐ。
   const edge=(j,k)=>{
     const a=V(...verts.slice(j*3,j*3+3)),b=V(...verts.slice(k*3,k*3+3))
     quad(a,b,b.clone().setY(0),a.clone().setY(0),0x47382a)
   }
   for(let i=1;i<bands.length;i++)for(const j of [0,8])edge(bands[i-1][j],bands[i][j])
   for(const row of [bands[0],bands.at(-1)])for(let j=1;j<row.length;j++)edge(row[j-1],row[j])
   // 暗い開口の前の灰色の小さい人形。足元は展222と215、展214で照合。
   // 色、輪郭とも模型の試算。顔、服装、向き、持ち物を特定できない。
   const gray=0x9d9d92,shade=0x79766e
   const atFoot=(x,h,z)=>V(-412+x,h,-84+z)
   clump(atFoot(0,38.6,0),3.31,3.9,3.3,gray,.06)
   clump(atFoot(0,28,0),4.9,8.4,3.6,gray,.07)
   clump(atFoot(0,21,0),4.2,3.6,3.2,shade,.04)
   for(const d of [-1,1]){
     const foot=atFoot(3*d,1.3,.3*d),knee=atFoot(2.8*d,11,0),hip=atFoot(2*d,20,0)
     post(foot,knee,2.8,shade);post(knee,hip,3.3,gray)
     clump(foot,1.9,1.85,2.3,shade,.04)
     const elbow=atFoot(5.6*d,26,0)
     post(atFoot(3.5*d,32,0),elbow,2.1,gray)
     post(elbow,atFoot(5.8*d,20,0),1.86,shade)
   }
   // 苔の連なりは個々の種や個数を示さない。反射した点光は含めない。
   const moss=(p,w)=>{
     clump(p,w,w*.48,w*.83,pick(green),.36)
     for(let i=0;i<(mobile?2:5);i++){
       const t=2.39*i
       clump(p.clone().add(V(.65*w*Math.sin(t),.31*w,.57*w*Math.cos(t))),w*.44,w*.28,w*.43,pick(green),.31)
     }
   }
   for(let k=2;k<10;k++){
     const a=ring[k],b=ring[k+1]
     for(let j=0;j<3;j++)moss(a[5].clone().lerp(b[5],j/3),7+vary()*4)
     moss(a[4],6+vary()*3)
     for(let j=1;j<(mobile?3:5);j++){
       const face=p=>j<3?p[2].clone().lerp(p[3],j/3):p[3].clone().lerp(p[4],j/3-1)
       const c=face(a),d=face(b)
       const e=c.clone().lerp(d,.51)
       e.z+=1.3
       post(c,e,1.1,0x593b28,1.3)
       post(e,d,.96,0x5c412a,1.15)
     }
     yield
   }
   // 左右の立ち上がり。岩と地面は連結。足元の札との交点を検査する。
   const verge=[[-456,-91,19,45],[-451,-69,17,38],[-446,-49,14,30],[-441,-30,14,23],[-435,-10,12,24],[-430,8,11,20],[-423,27,11,22],[-411,46,11,18],[-399,65,11,17],[-393,81,11,20],[-353,-98,19,42],[-333,-101,22,46],[-317,-126,21,50],[-309,-157,19,54],[-363,-67,19,34],[-356,-51,19,42],[-349,-33,19,46],[-328,-27,20,51],[-311,-41,22,43],[-309,-14,21,41],[-310,9,17,33],[-362,-2,15,29]]
   for(const [x,z,w,h] of verge){
     clump(V(x,.42*h,z),w,.65*h,16,0x6a4f36,.2)
     moss(V(x,.98*h,z),w*.82)
     moss(V(x-.26*w,.85*h,z-7),w*.55)
     yield
   }
   // 展215と222で段状に見える部分。断面を測れないため段高は付けない。
   const edges=[[-417,-9,-389,-18],[-411,5,-382,-3],[-406,22,-375,11],[-398,37,-367,26],[-387,53,-358,41],[-378,70,-349,58],[-364,86,-338,75],[-353,99,-329,88],[-340,115,-319,101],[-327,129,-307,115]]
   for(let k=1;k<edges.length;k++){
     const [a,b,c,d]=edges[k-1],[e,f,g,h]=edges[k]
     base([V(a,0,b),V(c,0,d),V(g-.7,0,h-1.65),V(e-.8,0,f-1.6)],.71,[0x8e785f,0x8d7052,0x9a8266][k%3])
   }
   seed=old
 }
 yield* earthPassage()
 // 会期の写真3方向で同定した4本。写真間で高さの推定が不安定なためケース天端より2下げている。
 // 左端はMaidoと横からの実写で開いた部分を横切っていた仮の1本を撤去。隣は従来の上端の投影を維持。
 for(const p of [at([359,118],163),...[[62.84,163.0,-114.38],[267.39,163.0,-108.48],[273.19,163.0,85.79],[69.24,163.0,84.65]].map(q=>V(...q))]){
   const half=p.y*.5
   box(p.setY(half),10,half*2,10,0x343031)
 }
 const signalSeed=seed
 for(const [j,p] of boards.entries()){
   const a=at(p,99)
   // 横長の札と小札は、左の球の下を細い支柱が通る。Hは洞窟の右上にある案内。
   const peg=a.clone().add(V(-18.2,0,0))
   post(peg.clone().setY(0),peg,1.1,0x272326)
   box(a,46,1.2,15,0x958e91)
   clump(peg.clone().add(V(0,2.39,0)),2.3,2.4,2.35,0x484247,.015)
   names.push([a.x+4.1,a.z,99.72,'DACBFGHIJE'[j]])
 }
 seed=signalSeed
 const heads=[0xcd402e,0x28326f,0x1d7b53,0xc4992f,0xd3d0bf]
 // 実写で読めた番号だけを既存の文字面に配置する。番号は生物名と同一視しない。
 // 0は葉や反射、写真間の相違で保留。赤い5本は濃色。41の球は2方向とも白。
 const digits=[11,12,5,13,9,16,15,4,5,3,1,2,7,1,10,9,14,4,0,0,8,2,0,11,9,14,4,8,12,13,6,2,7,1,5,15,10,16,2,0,10,10,8,0,2,7,11,16,13,4,5,15,6,9,6,4,0,3,2,5,1,9,8,0,6,0,1,4,9,12,8,9,13,5,13,8,2,11,10,6,9,3,14,4,1,7,6]
 function flag(a,color,number,id){
   const peg=a.clone().add(V(-4.85,0,0))
   post(peg.clone().setY(0),peg,.66,0x413938)
   box(a,16,.76,7.15,0xe9e6db)
   clump(peg.clone().add(V(0,2.08,0)),2.35,2.28,2.3,id===41?heads[4]:id>=7&&id<=11?0x96343a:heads[color],.03)
   names.push([a.x+2.51,a.z,91.55,number])
 }
 let index=0
 for(const [j,list] of pins.entries()){
   for(const p of list)flag(at(p,91),j,digits[index],index++)
   yield
 }
 // 黄3と緑4の間。後続の樹冠と標本を動かさない。
 const keepAfterPins=seed
 flag(V(198.40,91,162.36),0,digits[86],86)
 seed=keepAfterPins
 // 模型周囲。Mac Fan掲載写真の上面4頂点と補助写真を照合。
 // 深さ・枠断面と色は推定。台の床より下の脚や収納は写っていない。
 if(withCase){
   trimGround=false
   const wood=0x452f21,shell=0x242225
   // 展15の手前の枠を基準に手前側の奥行きを64延長。
   box(V(0,-8.45,8),1796,15.1,1025,0x343032)
   for(const sign of [-1,1]){
     box(V(0,74.5,8+sign*526),1844,181,27,wood)
     box(V(sign*910,74.5,8),24,181,1025,wood)
     box(V(0,81.3,8+sign*508),1796,164.4,9,shell)
     box(V(sign*891.75,81.3,8),12.5,164.4,1007,shell)
     box(V(sign*723,3,-24),320,6,932,0x373337)
     box(V(sign*544,1.5,-24),38,3,932,0x100e12)
   }
   // 展15・展106。左の折れた解説板、前面の縁と右の方形窓。板面の判読不能な文字は省く。
   // 部分ごとの高さは仮値。外周の床と灰色面を同じ形で平行にせず、小室の手前を回す。
   function ledge(coords,top,t){
     const line=coords.map(([x,z])=>V(x,top,z))
     const start=verts.length/3
     for(const p of line)point(p,t)
     for(const [i,j,k] of T.ShapeUtils.triangulateShape(line.map(p=>new T.Vector2(p.x,p.z)),[]))indices.push(start+i,start+k,start+j)
     for(let i=0;i<line.length;i++){
       const a=line[i],b=line[(i+1)%line.length]
       quad(a,b,b.clone().setY(-.9),a.clone().setY(-.9),shell)
     }
   }
   // 左室と折れた角の淡い底面。上方から見えた範囲だけを囲う。
   ledge([[-518,101],[-356,101],[-345,174],[-455,174],[-455,189],[-391,189],[-391,249],[-518,249]],0,0x937d65)
   const plate=[[-477,290],[-350,290],[-350,224],[-258,224],[-14,388],[-14,492],[-477,492]]
   // 斜辺の外に細い黒い線と、それを囲む灰色の見付けがある。
   ledge([[-486,281],[-360,281],[-360,214],[-255,214],[-5,382],[-5,492],[-486,492]],2.4,0x4b4949)
   ledge(plate,4,0x89837b)
   for(let i=0;i<5;i++){
     const [x,z]=plate[i],[u,v]=plate[i+1]
     post(V(x,4,z),V(u,4,v),2.3,shell)
   }
   // 灰色の天板は黒い壁の中心線まで延ばす。EからFの間の折れと左奥の鋭角を残す。
   const lip=[rim[17],rim[16],A,E,D,F].map(p=>[p.x,p.z])
   ledge([...lip,[308,410],[452,410],[452,433],[lip[0][0],433]],64,0x736e74)
   // 展216・六月15の濃淡と、再展示の288.72、290.68秒。右の窓の中で粒が二つの楕円を囲む。
   // 曲線と粒数・窓からの深さと材質は近似。写真に反射した黄色い丸は加えない。
   ledge([[310,297],[452,297],[452,410],[310,410]],59,0x675143)
   for(const x of [310,452])box(V(x,32,353.5),4,64,117,shell)
   for(const z of [297,410])box(V(381,32,z),138,64,4,shell)
   function* rings(){
     let rng=308
     const noise=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296)
     const left=[345.28,373.94,10,15.9,.14],right=[410.95,346.12,14,21.8,-.14]
     const pearls=[0xfff2d6,0xfffbf2,0xe5d1bf,0xfdf0da,0xfef9ec]
     // 細い稜と接する底、稜の上に見える明るい小粒。
     function pearl(x,z){
       const k=verts.length/3
       const r=(mobile?.73:.48)+noise()*.37,h=.85+.9*noise(),tone=pearls[Math.floor(noise()*5)]
       for(const [a,b]of [[-r,0],[0,r],[r,0],[0,-r]])point(V(x+a,59,z+b),tone,.86)
       point(V(x,59+h,z),tone,1.2)
       for(let i=0;i<4;i++)indices.push(k+i,k+(i+1)%4,k+4)
     }
     function open(x,z,[u,v,a,b,phi]){
       const c=Math.cos(phi),s=Math.sin(phi)
       return ((c*(x-u)+s*(z-v))/a)**2+((c*(z-v)-s*(x-u))/b)**2<1
     }
     for(const ring of [left,right]){
       const [cx,cz,rx,rz,yaw]=ring,c=Math.cos(yaw),s=Math.sin(yaw)
       const count=mobile?24:45,steps=mobile?16:24
       for(let i=0;i<count;i++){
         const start=2.39996*i,turn=(ring===left?1:-1)*(.78+.39*noise())*pi
         const near=1+19*noise()**1.7,spread=19+noise()*27
         const w=(mobile?.39:.25)+noise()*.11
         const tone=[0xe5c496,0xf1d4af,0xbe966f,0xfde7b9][i%4]
         let prev=null
         for(let j=0;j<=steps;j++){
           const f=j/steps,t=start+turn*f,r=near+spread*f*f
           const a=(rx+r)*Math.cos(t),b=(rz+r)*Math.sin(t)
           const x=cx+c*a-s*b,z=cz+c*b+s*a
           if(x<313||x>449||z<300||z>407||open(x,z,left)||open(x,z,right)){prev=null;continue}
           const vx=w*Math.cos(t+yaw),vz=w*Math.sin(t+yaw)
           const k=point(V(x+vx,59,z+vz),tone,.72)
           point(V(x,59.28+.21*noise(),z),tone,1.18)
           point(V(x-vx,59,z-vz),tone,.97)
           if(prev!==null)for(let side=0;side<2;side++){
             const a=prev+side,b=k+side
             indices.push(a,b,b+1,a,b+1,a+1)
           }
           if(noise()<(mobile?.78:.68))pearl(x,z)
           prev=k
         }
         yield
       }
     }
   }
   yield* rings()
   // 展214〜216と展222。奥の淡い横材。右側は途中から三段。材種、断面、固定法は未特定。
   const rearTopColor=0xaaa59f,rearJointColor=0x938e87
   box(V(43,159,-374),922,3.8,5,rearTopColor)
   box(V(-161.5,156,-360),485,3.6,6,rearTopColor)
   for(const [x,z]of [[81,132],[140,278],[286,372],[380,488]])box(V((x+z)/2,156,-360),z-x,3.6,3.6,rearTopColor)
   box(V(290,145,-349),392,4,5,rearTopColor)
   // 横の短い継ぎ。手前の端に向かって二度折れる。
   for(const x of [-415,-297,-153,-11,136,282,376,492])post(V(x,159,-373),V(x,156,-360),11.6,rearJointColor,3.2)
   post(V(-415,156,-360),V(-403,156,-360),3.6,rearTopColor,4)
   post(V(81,156,-360),V(86,152,-355),7.8,rearJointColor,4)
   post(V(86,152,-355),V(94,145,-349),8.6,rearJointColor,4)
   // 右端の黒い仕切りの上面。標本台と森の間で見える折れまで。
   box(V(506,78.55,-262),4,158.9,226,shell)
   box(V(506,159,-262),4.5,3.8,226,rearTopColor)
   box(V(499,159,-150),10,3.8,4,rearTopColor)
   // 展178と返却07。写真の左奥が最初。台紙と札を区別し、手前側の3枚の重なりを残す。
   // 画像本体、種名・説明の小字は貼らない。
   const beforeBirds=seed
   function groundPaper(color,outline){
     const outline2=outline.map(([x,z])=>new T.Vector2(x,z))
     const first=verts.length/3
     for(const [x,z]of outline)point(V(x,6.11,z),color)
     for(const [a,b,c]of T.ShapeUtils.triangulateShape(outline2,[]))indices.push(first+a,first+c,first+b)
     for(let j=0;j<outline.length;j++){
       const [x,z]=outline[j],[u,v]=outline[(j+1)%outline.length]
       quad(V(x,6,z),V(x,6.11,z),V(u,6.11,v),V(u,6,v),0x9b7961)
     }
   }
   // 下から見える紙の露出部分。展178と返却07の範囲のみ。
   groundPaper(0xd0a465,[[-866.7,-131.6],[-850.2,-136.3],[-808.9,-122.0],[-805.8,-50.3],[-812.6,-37.2],[-839.1,-41.1],[-857.8,-38.2],[-859.5,-35.0],[-865.6,-37.3],[-866.7,-51.6],[-864.8,-61.6]])
   groundPaper(0xe6e0d1,[[-857.2,-21.0],[-818.7,-25.5],[-808.7,17.3],[-807.8,56.3],[-816.4,56.0],[-819.9,57.8],[-828.5,56.6],[-850.5,55.0],[-852.4,53.1],[-859.1,52.9],[-860.2,47.2],[-856.6,37.7],[-856.7,28.9],[-854.9,11.1]])
   groundPaper(0xe8cb97,[[-800.3,-66.0],[-767.9,-63.0],[-741.2,-41.1],[-744.0,-28.0],[-761.8,5.4],[-806.9,31.3],[-812.3,-12.6]])
   groundPaper(0xd5a864,[[-715.1,-144.5],[-687.6,-159.7],[-682.9,-165.0],[-646.6,-156.5],[-660.3,-52.8],[-690.4,-38.8],[-722.7,-81.8]])
   groundPaper(0xdab574,[[-678.2,-29.7],[-631.3,-27.6],[-634.6,19.0],[-661.1,25.4],[-668.4,28.2],[-671.9,24.1],[-671.2,4.6]])
   groundPaper(0xd0a465,[[-796.5,165.1],[-767.3,178.7],[-717.8,207.7],[-716.4,238.5],[-721.5,261.4],[-749.6,273.2],[-766.3,280.1],[-799.2,286.2],[-801.4,226.5]])
   groundPaper(0xe2b574,[[-645.5,128.0],[-632.4,128.5],[-624.2,129.6],[-609.1,128.4],[-600.2,128.7],[-602.5,141.4],[-629.2,152.1],[-620.6,236.3],[-618.4,260.0],[-622.8,295.1],[-629.2,319.5],[-652.1,314.7],[-658.5,226.2]])
   groundPaper(0xd6ac6f,[[-875.9,303.8],[-840.2,274.2],[-815.7,282.9],[-809.8,293.1],[-808.1,308.9],[-795.2,343.5],[-778.6,353.7],[-794.1,375.2],[-825.9,358.8],[-863.9,388.7],[-865.7,384.1],[-864.8,365.2],[-866.0,345.4],[-864.5,338.3],[-867.7,322.3]])
   groundPaper(0xd4a661,[[-733.7,308.9],[-702.9,314.7],[-690.5,314.7],[-669.4,328.8],[-644.5,354.6],[-632.2,359.7],[-632.6,369.0],[-637.8,369.2],[-641.9,371.2],[-660.4,367.5],[-698.7,384.0],[-721.2,402.6],[-722.7,396.5],[-724.7,390.3]])

   const paper=(no,u,v,y=0)=>{
     const p=scrapXY(cards[no-1],u,v)
     return V(p[0],cards[no-1][8]+y,p[1])
   }
   for(const [i,q]of cards.entries()){
     const n=i+1,photo=[2,4,7,13,14,27,29].includes(n)
     const c=n>=38&&n<=40?0xa6a3a5:n>37?0xe8d8bb:photo?0xe9ddcf:[5,16,23,25,37,3].includes(n)?0xf3f1e6:[1,11,15,22,24,32,33,34,36].includes(n)?0xe9d7b2:0xf2e7cd
     const ring=[[0,0],[1,0],[1,1],[0,1]].map(p=>paper(n,...p))
     const bottom=ring.map(p=>p.clone().setY(6))
     quad(...[ring[0],ring[3],ring[2],ring[1]],c)
     for(let j=0;j<4;j++){
       const k=(j+1)%4
       quad(ring[j],ring[k],bottom[k],bottom[j],0xb59a7e)
     }
     if(photo)quad(paper(n,.07,.056,.08),paper(n,.07,.76,.08),paper(n,.93,.76,.08),paper(n,.93,.056,.08),0x40383a)
     if([3,16,23,25,37].includes(n)){
       for(let j=1;j<=(mobile?6:12);j++){
         const s=j/(mobile?7:13)
         post(paper(n,s,.01,.055),paper(n,s,.99,.055),.22,0xd7ccad,.09)
         post(paper(n,.01,s,.059),paper(n,.99,s,.059),.22,0xd7ccad,.09)
       }
     }
     if(q.length===11){
       const x=q[9],z=q[10],y=q[8],large=n>=38&&n<=40
       const color=n===38||n===47||n===35||n<=8?0xe0b737:n===39||n===41||n===42||n===43||n<=21?0xb83c26:0x356842
       post(V(x,y,z),V(x,y+(large?6:3.1),z),large?.72:.48,0x4c403c)
       const r=large?2.48:1.19
       const prior=seed
       clump(V(x,y+(large?6:3.1),z),r,r,r,color,.025)
       if(n===1)seed=prior
     }
     yield
   }
   // 連続する断面。端の中心と側面は別色で描く。
   function tube(data,t,n=mobile?6:9){
     let a,u
     const pts=data.map(([x,y,z])=>V(x,y,z))
     const caps=[0xa18e72,0xdaba8e]
     for(let j=0;j<data.length;j++){
       const o=pts[j],r=data[j][3],s=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(j-1,0)]).normalize()
       u=u?u.clone().addScaledVector(s,-s.dot(u)).normalize():s.clone().cross(Math.abs(s.y)<.8?up:V(1,0,0)).normalize()
       const v=s.clone().cross(u).normalize(),b=[]
       for(let k=0;k<n;k++){
         const d=k*twopi/n
         b.push(point(o.clone().addScaledVector(u,r*Math.cos(d)).addScaledVector(v,r*Math.sin(d)),t,.96+.04*Math.sin(d*3)))
       }
       if(a)for(let k=0;k<n;k++){
         const l=(k+1)%n
         indices.push(a[k],a[l],b[l],a[k],b[l],b[k])
       }
       if(!j||j===data.length-1){
         const m=point(o,t===0xc9ab82?caps[j?1:0]:t)
         for(let k=0;k<n;k++)indices.push(m,b[k],b[(k+1)%n])
       }
       a=b
     }
   }
   // 切り口の太い角、手前に延びる先端の短い分岐と奥に向く2本。
   const settle=(start,offset)=>{
     for(let i=start+1;i<verts.length;i+=3)verts[i]-=offset
   }
   const hornStart=verts.length,horn=0xc9ab82
   tube([[-873,17,-149,10],[-865,17,-150,10.2],[-849,16.5,-155,9.1],[-818,16,-174,7.8],[-787,16,-199,7.2],[-763,16,-215,8.4],[-736,16,-217,6.9],[-702,15,-211,6.3],[-677,15,-207,6.5],[-670,15,-201,1.4]],horn)
   tube([[-855,17,-154,7.4],[-854,18,-167,6.1],[-852,19,-182,4.2],[-846,22,-194,1.2]],horn)
   tube([[-769,17,-211,6.3],[-755,18,-230,5.7],[-745,21,-239,3.6],[-734,22,-242,1.3]],horn)
   tube([[-683,15,-208,4.8],[-675,18,-213,4.2],[-668,19,-218,1.1]],horn)
   for(const dz of [-3,0,3])tube([[-869,26,-151+dz,.45],[-848,25,-155+dz,.53],[-817,23,-175+dz,.43],[-789,23,-199+dz,.31],[-764,24,-213+dz,.26]],0xa68965,4)
   settle(hornStart,mobile?1.10639:.22560)
   yield
   const featherStart=verts.length
   // 羽軸の片側だけ暗い斜めの縞。根元は軸が露出する。
   const quill=[[-870,-359,1],[-863,-351,7],[-857,-339,10],[-851,-327,11],[-845,-314,11],[-839,-300,10.5],[-833,-288,9.6],[-826,-274,8.5],[-820,-260,7.6],[-815,-249,5.7],[-810,-236,2.3],[-800,-209,0]]
   const feather=(i,k=0)=>{
     const [x,z,w]=quill[i],r=k*w*(k<0?.83:1.15)
     return V(x+r,8.03+(10-i)*.35+Math.abs(k)*(1+.47*Math.sin(i*2)),z-r*.62-3*Math.abs(k))
   }
   for(let j=0;j<11;j++){
     post(feather(j),feather(j+1),j<5?.9:1.4,0xe9dfc9)
     if(j<10)for(const k of [-1,1]){
       const a=feather(j),b=feather(j,k),x=feather(j+1),y=feather(j+1,k)
       const c=b.clone().lerp(y,.62),d=a.clone().lerp(x,.78)
       quad(a,b,c,d,k<0?0xd8be95:0x725236)
       quad(d,c,y,x,j%2?0xdbceae:0x4d3c30)
     }
   }
   settle(featherStart,.98005)
   // 鳥の巣。周囲の繊維と暗いくぼみ。底は黒い台へ。
   const nest=V(-614,6,-444)
   const rimPt=(theta,r,y)=>nest.clone().add(V(Math.cos(theta)*r,y,Math.sin(theta)*r*.92))
   for(let j=0;j<22;j++){
     const a=twopi*j/22,b=twopi*(j+1)/22
     quad(rimPt(a,18,.02),rimPt(b,18,.02),rimPt(b,34,20),rimPt(a,34,20),0x806141)
     quad(rimPt(a,26,18),rimPt(b,26,18),rimPt(b,10,5),rimPt(a,10,5),0x503e27)
     indices.push(point(nest,0x3b3025),point(rimPt(a,10,5),0x3b3025),point(rimPt(b,10,5),0x3b3025))
   }
   for(let j=0;j<(mobile?7:12);j++){
     const r=23+12*Math.sin(j*1.82)**2
     for(let k=0;k<17;k++){
       const t=twopi*(k+j*.36)/17,h=15+4*Math.sin(j*4+k*.7)
       post(rimPt(t,r-4,h-4),rimPt(t+.57,r+3,h+5),1.19,j%2?0xc1a37d:0x92704c,.72)
     }
     yield
   }
   // 甲虫の体、左右の上翅、関節で折れる6脚。正面は奥を向く。
   function beetle(x,z,y,r,v,left=false,red=false){
     const at=(a,b,c)=>V(x+r*(a*Math.cos(v)-c*Math.sin(v)),y+r*b,z+r*(a*Math.sin(v)+c*Math.cos(v)))
     const ink=red?0x6c3219:0x1c1c21
     clump(at(0,.57,.08),r*.93,r*.63,r*1.4,ink,.036)
     clump(at(0,.58,-1.35),r*1.02,r*.68,r*.76,red?0x85341b:0x242329,.03)
     clump(at(0,.55,-2.08),r*.78,r*.51,r*.64,ink,.03)
     for(const s of [-1,1]){
       clump(at(s*.44,.9,.06),r*.47,r*.45,r*1.21,red?0xa24d2b:left?0x242631:0x1d2028,.015)
       const limb=(a,b,c,w)=>post(at(...a),at(...b),r*w,c,r*w*.83)
       for(const k of [-1,0,1]){
         const a=[s*.64,.48,k*.83-.9],b=[s*1.2,.52,k*1.33-.74],c=[s*1.48,.1,k*1.9-.68]
         limb(a,b,ink,.182);limb(b,c,ink,.14);limb(c,[s*1.32,.052,c[2]+k*.39],ink,.083)
       }
       if(left){
         limb([.51*s,.61,-2.28],[.79*s,.74,-2.91],ink,.34)
         limb([.79*s,.74,-2.91],[.66*s,.93,-3.4],ink,.21)
         limb([.66*s,.93,-3.4],[.43*s,1.03,-3.57],ink,.15)
         limb([.79*s,.74,-2.91],[.54*s,.75,-2.87],ink,.137)
       }else if(!red){
         limb([0,1.73,-3.41],[s*.32,1.9,-3.76],ink,.136)
         limb([s*.32,1.9,-3.76],[s*.32,1.96,-3.96],ink,.083)
       }
     }
     if(!left&&!red){
       post(at(0,.65,-2.14),at(0,1.55,-3.03),r*.28,ink)
       post(at(0,1.55,-3.03),at(0,1.75,-3.52),r*.175,ink)
     }
   }
   beetle(-764,170,7.33173,13,.005,true)
   beetle(-702,193,7.18358,13.3,.086)
   beetle(-701,266,7.99868,5.7,-.08,false,true)
   yield
   // 既存の樹冠・右側の植物に使う乱数の順番を変えない。
   seed=beforeBirds
   for(let k=0;k<5*19+4*corners.length;k++)vary()
   function mixV(a,b,t){return a.clone().lerp(b,t)}
   function blade(a,b,r,t){
     const mid=a.clone().lerp(b,.54),v=V(b.z-a.z,0,a.x-b.x).normalize()
     const lo=mid.clone().addScaledVector(v,-r),hi=mid.clone().addScaledVector(v,r)
     const rib=mid.clone().add(V(0,.28*r,0))
     quad(a,lo,b,rib,t);quad(a,rib,b,hi,t,.86)
   }
   // 右台は展135・136。本文は判読できた見出しだけを案内用の文字面へ置く。
   // 台紙の順は遮蔽による相対位置。実寸と厚みは不明。
   for(const [i,[x,z,w,d,a,kind]] of plants.entries()){
     const t=plantTop(i),cs=Math.cos(a),sn=Math.sin(a)
     const paper=i===20?0x625a50:kind==='写真'?0xf3e9d8:[0xf2e7cb,0xe3d0aa,0xf3e7cd,0xfaf3d9,0xe8dab7][i%5]
     const card=(y,width,h,depth,c,ux=0,vz=0)=>block(V(x+cs*ux-sn*vz,y,z+sn*ux+cs*vz),V(cs*width,0,sn*width),V(0,h,0),V(-sn*depth,0,cs*depth),c)
     card((t+6)/2,w,t-6,d,paper)
     if([1,2,3,4,6,9,13,15,17,22,24,25,28,30].includes(i+1)){
       card(6.13,w*.929,.26,d*.973,0xc8a77c,x>835?-w*.053:w*.082,-d*.053)
     }
     if(kind==='写真'){
       card(t+.22,w*.844,.43,d*.747,0x453834,0,-d*.069)
       // 暗い写真の縁だけを示し、未取得の写真本体を描かない。
       card(t+.47,w*.837,.07,d*.027,0x735e4d,0,d*.294)
     }
   }
   // 次の樹冠や左の標本の色が変わらないように、右側の疑似乱数を分離。
   const beforePlants=seed
   function* plants3D(){
     const pale=0xe7d5ae,green=0x395c25,twig=0x684725,ink=0x303554
     const node=(o,dx,dy,dz)=>o.clone().add(V(dx,dy,dz))
     const dot=(a,b,w,c)=>post(a,b,w,c,w*.91)
     function pin(x,z,base,col=ink,size=1.24){
       post(V(x,base,z),V(x,base+2.83,z),.67,0x6e655d)
       clump(V(x,base+3.1,z),size,size*1.04,size,col,.045)
     }
     for(const [x,z,w,pinColor]of [[601,-436,70,0x83252a],[660,-82,74,0x202b74],[832,144,68,0xece9de]]){
       box(V(x,8.945,z),w,5.89,19.5,x===832?0xc5c4c0:0x9e9898)
       pin(x-w*.32,z-2.8,11.89,pinColor,2.13)
     }
     // 2枚のシダの小札は角が重なる。手前に見える下方の札を上へ置く。
     for(const [x,z,w,d,top]of plantNotes)box(V(x,(6+top)*.5,z),w,top-6,d,pale)
     const beforePins=seed
     for(const [x,z,w,d,top,no,en,jp,tx,ty,dx,dz]of plantNotes){
       if(dx!==undefined)pin(x+dx,z+dz,top,[4,9,16].includes(no)?ink:0xe6dec9)
     }
     seed=beforePins
     // 既存2本は上の厚い小札へ移す。右の写真の留めは残す。
     for(const [x,z]of [[673,-169],[744,-71],[744,7],[781,7],[651,-38],[610,-3],[661,11],[725,24],[878,76],[720,-78],[832,-115]]){
       if(x===651||x===878){for(let k=0;k<corners.length;k++)vary()}
       else pin(x,z,7.18)
     }
     // 双方の写真で輪郭が見える浅い器。内側の面、外周、縁をつなぐ。
     const bowl=(x,z,size,h)=>{
       const count=mobile?16:28,rim=0xd6be9b
       const rings=[[0,-.2],[.70,-.2],[.81,.1],[.93,.38],[1,.94],[.99,1],[.92,1],[.86,.53],[.75,.35],[0,.33]]
       let prev
       for(const [j,[radius,y]] of rings.entries()){
         const start=verts.length/3
         for(let k=0;k<count;k++){
           const a=twopi*k/count
           point(V(x+radius*size*Math.cos(a),(j<2?6:10.06+y*h),z+radius*size*Math.sin(a)),j<4?0xb19273:j<7?rim:0xb08c66)
         }
         if(j)for(let k=0;k<count;k++){
           const n=(k+1)%count
           if(radius)indices.push(prev+k,start+k,start+n)
           if(j>1)indices.push(prev+k,start+n,prev+n)
         }
         prev=start
       }
     }
     bowl(595,-34,29,12)
     for(const [j,[d,n]]of [[0,1],[7.6,6],[14.7,12],[21.9,17]].entries())for(let i=0;i<n;i++){
       const a=twopi*i/n+1.622*j
       const c=[0x9b1c34,0x792030,0x9c3743,0x862537,0x601826][(i*3+j)%5]
       clump(V(595+d*Math.cos(a),22.1-.91*j+Math.sin(i)*.54,-34+d*Math.sin(a)),4.01,3.93,4.1,c,.037)
     }
     yield
     bowl(717,159,30.3,9.5)
     for(let j=0;j<32;j++){
       const a=j*2.39996,d=4.27*Math.sqrt(j)
       const o=V(717+d*Math.cos(a),16.5+Math.abs(Math.cos(j)),159+d*Math.sin(a))
       const head=node(o,3.8*Math.cos(j),1.2,4.1*Math.sin(j))
       dot(o,head,1.29,[0xb8996d,0x93704c,0xe3c9a1,0x765337][j%4])
       clump(head,2.78,2.2,2.67,[0xd9c39c,0xb8996d,0xd9cdb2,0xb39c87][j%4],.18)
       if(j%3!==1)clump(node(head,0,1.94,0),1.05,.42,1.03,0x694d42,.06)
     }
     yield
     // 松かさ状の標本。芯の周囲に鱗片を立て、上端ほど小さくする。
     const cone=V(783,7,-128)
     post(cone,node(cone,-3,36,-2),9.2,0x543124,10.4)
     for(let j=0;j<36;j++){
       const a=j*2.39996,t=j/35,d=7+14*Math.sin(pi*(t+.11)*.865)
       const root=node(cone,-3*t,3+33*t,-2*t)
       const petal=(f,k,h)=>node(root,d*f*Math.cos(a)-k*Math.sin(a),h,d*f*Math.sin(a)+k*Math.cos(a))
       const top=petal(1,0,7.3),u=petal(.78,-5.7,3.6),v=petal(.78,5.7,3.6),mid=petal(.7,0,7)
       quad(root,u,top,mid,j%2?0xad7145:0x83512f)
       quad(root,mid,top,v,j%2?0xc38c54:0x98603c)
       quad(root,v,top,u,0x704623)
     }
     for(const [x,z,turn]of [[774,-53,-.6],[787,-69,1.19],[802,-48,-.33]]){
       const n=V(x,17.9,z)
       clump(n,11.9,11.6,14.5,0x755031,.062)
       for(let j=0;j<5;j++){
         const u=(j-2)*3.93
         const pts=[-1,-.57,0,.53,1].map((f,k)=>node(n,u*Math.cos(turn)-f*13*Math.sin(turn),1+10.14*Math.sqrt(Math.max(0,1-f*f-u*u/144)),u*Math.sin(turn)+f*13*Math.cos(turn)))
         for(let i=1;i<pts.length;i++)dot(pts[i-1],pts[i],j===2?1.72:.87,j===2?0x352216:0x936f4e)
       }
     }
     for(const [x,z,dx,dz]of [[599,-223,4,-13],[611,-236,11,-4],[625,-233,8,-7],[618,-216,-11,-5]]){
       const n=V(x,12.9,z)
       clump(n,7.66,7.1,9.3,0xa05c36,.036)
       clump(node(n,dx*.46,.8,dz*.54),7.17,6.3,6.5,0x482a19,.086)
       dot(node(n,dx*.46,1,dz*.54),node(n,dx,4,dz),1.9,twig)
     }
     yield
     // 折れた葉面、葉柄、主脈。先端と根元を一つの頂点にして両面を描画。
     const foil=(a,b,w,color,bend=0,vein=false)=>{
       const axis=node(b,-a.x,-a.y,-a.z),v=V(axis.z,0,-axis.x).normalize()
       let prev=point(a,color)
       const count=mobile?4:6
       let last=a
       for(let j=1;j<count;j++){
         const f=j/count,t=Math.sin(pi*f),m=mixV(a,b,f).addScaledVector(v,bend*t)
         const r=t*(1.15-.32*f)*w
         const crown=node(m,0,w*.37*t,0)
         const k=point(m.clone().addScaledVector(v,-r),color,.84)
         point(crown,color,1.18)
         point(m.clone().addScaledVector(v,r),color,.92)
         if(j===1)indices.push(prev,k,k+1,prev,k+1,k+2)
         else for(let s=0;s<2;s++)indices.push(prev+s,k+s,k+s+1,prev+s,k+s+1,prev+s+1)
         if(vein)dot(last,crown,.74,0x94a15b)
         last=crown;prev=k
       }
       const end=point(b,color)
       indices.push(prev,end,prev+1,prev+1,end,prev+2)
       if(vein)dot(last,b,.63,0x94a15b)
     }
     const branch=(path,color,r)=>{
       for(let i=1;i<path.length;i++)dot(path[i-1],path[i],r*(1-i*.52/path.length),color)
     }
     // 右上の緑の枝。軸は写真の見かけの端より内に置く。
     const twigTop=[V(858,7.16,-141),V(849,17,-170),V(843,24,-211),V(838,25,-257)]
     branch(twigTop,0x5b6328,3.05)
     for(const [i,x,y,z,w,c]of [[1,798,28,-207,13,0x25522d],[1,875,25,-206,12,0x204129],[2,810,30,-243,14,0x48703d],[2,865,32,-251,13,0x315b31],[3,811,30,-281,11,0x557f38],[3,847,31,-290,10,0x3f703b]]){
       foil(twigTop[i],V(x,y,z),w,c,i*1.4,true)
     }
     yield
     // 右中央の複葉と淡い花房。左右を別の軸に載せる。
     const base=V(814,7.3,89)
     const a=V(818,16,66),fork=V(828,27,36),tip=V(846,33,10)
     branch([base,a,fork,tip],0x66552d,3.2)
     const sideLeaf=(root,end,r,width,n,c)=>{
       const tangent=end.clone().sub(root),s=V(-tangent.z,0,tangent.x).normalize()
       dot(root,end,r,c)
       for(let j=0;j<n;j++)for(const side of [-1,1]){
         const t=(j+.25)/(n+1),f=Math.sin((.28+t*.69)*pi)
         const x=mixV(root,end,t)
         const y=mixV(root,end,Math.min(t+.31,1)).addScaledVector(s,side*width*f)
         y.y+=2.4+1.6*f
         foil(x,y,3.03+f*1.6,c,1.6*side)
       }
       foil(mixV(root,end,.81),end,3.06,c)
     }
     sideLeaf(a,V(863,25,39),1.8,21,6,0x335a23)
     sideLeaf(fork,V(783,30,16),1.47,20,5,0x345223)
     for(const [j,[x,y,z]]of [[810,46,6],[824,51,-2],[837,56,3],[855,56,3],[869,49,6],[832,39,23]].entries()){
       const b=V(x,y,z)
       dot(j===5?fork:tip,b,1.71,0x778240)
       for(let i=0;i<(mobile?4:7);i++){
         const p=node(b,7*Math.sin(i*2.4+j),4+i*.35,6*Math.cos(i*2.4+j))
         dot(b,p,.92,0x788341)
         clump(p,2.33,2.53,2.25,i%3?0xe4e4ad:0xcacc80,.16)
       }
     }
     yield
     // 左手前の細い枝。
     const foot=V(607,6.81,438),upper=V(578,17,299)
     dot(foot,upper,1.75,twig)
     for(let i=0;i<9;i++){
       const p=mixV(foot,upper,(i+.35)/10),k=i%2?1:-1
       foil(p,node(p,k*14.6,7,-16),5.62,0x365031,k*.64)
     }
     // 建築5の手前。1本の左右対称な葉に見えていた部分は、札12・13の二種類。
     const leafSurface=(a,b,width,c,count,teeth,rise)=>{
       const axis=b.clone().sub(a),normal=V(axis.z,0,-axis.x).normalize()
       let last=point(a,c)
       for(let j=1;j<count;j++){
         const t=j/count,arc=Math.sin(pi*t)
         const w=width*Math.pow(arc,.58)*(1.11-.22*t)
         const p=mixV(a,b,t)
         p.y+=arc*rise
         const k=point(p.clone().addScaledVector(normal,-w*(j%2?1:1-teeth)),c,j%2?1:.81)
         point(node(p,0,width*.11*arc,0),c,1.23)
         point(p.clone().addScaledVector(normal,w*(j%2?1-teeth:1)),c,j%2?.78:.96)
         if(j===1)indices.push(last,k,k+1,last,k+1,k+2)
         else for(let h=0;h<2;h++)indices.push(last+h,k+h,k+h+1,last+h,k+h+1,last+h+1)
         last=k
       }
       const end=point(b,c)
       indices.push(last,end,last+1,last+1,end,last+2)
     }
     const rachis=(line,t)=>{
       const u=Math.min(1,t)*(line.length-1),j=Math.min(line.length-2,Math.floor(u))
       return mixV(line[j],line[j+1],u-j)
     }
     const rootToFloor=(start,floor=6)=>{
       let bottom=Infinity
       for(let j=start+1;j<verts.length;j+=3)bottom=Math.min(bottom,verts[j])
       settle(start,bottom-floor)
     }
     // 13 オシダ。右端の見切れた葉先は写真に入る範囲まで。
     const crownStart=verts.length
     const fronds=[[749.2,409.8],[767.5,397.6],[786.0,377.4],[803.9,359.1],[824.8,339.2],[845.3,319.8],[861.9,293.1],[876.6,273.7]]
     const ends=[[[763.9,353.5],[770.5,344.9],[778.5,353.5],[784.7,326.6],[788.9,327.2],[798.4,313.3],[808.5,316.7],[818.5,313.0],[830.2,294.2],[836.4,286.5],[843.8,286.5],[853.4,271.3],[861.3,262.9],[869.5,256.7]],[[785.5,407.0],[806.1,409.3],[822.6,396.3],[833.4,387.2],[839.3,364.6],[853.8,348.3],[861.5,339.1],[870.1,337.2],[871.3,327.7],[871.0,320.2],[872.2,311.1],[873.1,301.0],[873.2,296.7],[873.4,289.4]]]
     const central=fronds.map(([x,z],i)=>V(x,[6,17,17,18,18,19,19,18][i],z))
     central.splice(1,0,V(752.2,13.25,407.8))
     const rachisTip=central.slice(1)
     branch(central,0x45381f,2.16)
     for(const [j,side]of ends.entries())for(const [k,[x,z]]of side.entries()){
       const a=rachis(rachisTip,.126+k*.056+j*.015),b=V(x,18.5+k%3,z)
       const w=3.15+1.37*Math.sin(k*.277+.27)
       leafSurface(a,b,w,[0x486923,0x577a30,0x6b8b37,0x638330][(j+k)%4],mobile?11:19,.32,1.39)
       if(!mobile)dot(a,b,.36,0x83924c)
       yield
     }
     rootToFloor(crownStart)
     // 12 リョウメンシダ。根元から右へと奥へ伸びる二方向を別に作る。
     const laceStart=verts.length
     const lace=[[[706.2,412.7],[721.3,408.3],[741.3,403.1],[757.0,397.1],[774.2,385.3]],[[721.3,408.3],[722.2,395.3],[732.6,381.4],[742.3,365.4],[753.3,347.2],[760.2,336.2]]]
     for(const [idx,stem]of lace.entries()){
       const line=stem.map(([x,z],i)=>V(x,idx?18+Math.min(i,2):i?18+Math.min(i-1,2):6,z))
       branch(line,0x59662a,1.74)
       for(let j=1;j<=8;j++)for(const s of [1,-1]){
         const t=.096*j+.08,root=rachis(line,t)
         const along=rachis(line,t+.055).sub(root).normalize()
         const n=V(-along.z,0,along.x).normalize()
         const r=(idx?16:21)*Math.sin((t*.79+.18)*pi)
         const end=rachis(line,Math.min(.993,t+.128)).addScaledVector(n,s*r)
         // 建築5の細葉の手前端は12の文字のすぐ上で終わる。
         end.z=Math.min(420.9,end.z)
         end.y=19.8+(j%3)
         dot(root,end,.68,0x657132)
         const count=mobile?5:8
         for(let h=0;h<count;h++)for(const dir of [1,-1]){
           const u=h/count
           const p=mixV(root,end,u)
           const q=mixV(root,end,Math.min(1,u+.23)).addScaledVector(along,dir*(1-u*.75)*4.68)
           q.y+=.37
           const c=(j+h)%3?0x485425:0x778538
           const mid=mixV(p,q,.47),v=V(q.z-p.z,0,p.x-q.x).normalize().multiplyScalar(.68)
           quad(p,mid.clone().add(v),q,mid.clone().sub(v),c,dir===1?1:.78)
         }
         yield
       }
     }
     rootToFloor(laceStart)
     // キキョウの額。四隅が白く見える留め、厚い縁、内側の淡い紙と茎、複数の紫の花弁。
     const tray=plants[20],top=plantTop(20),[tx,tz,tw,td]=tray
     const inside=[[577.7,124.1],[642.1,124.7],[640.2,232.5],[579.5,231.6]].map(([x,z])=>V(x,top+.18,z))
     quad(...inside,0xe8d8b2)
     for(let j=0;j<4;j++){
       const a=inside[j],b=inside[(j+1)%4]
       quad(a,b,node(b,0,-.18,0),node(a,0,-.18,0),0xb6996e)
     }
     for(const s of [-1,1]){
       box(V(tx+(tw-2)*.5*s,top+1.91,tz),2,3.82,td,0x7c7365)
       box(V(tx,top+1.91,tz+(td-2)*.5*s),tw-4,3.82,2,0x958778)
     }
     const mounts=[[575.8,115.4],[642.1,115.3],[642.8,236.4],[577.1,236.5]]
     for(const [x,z]of mounts){
       post(V(x,top,z),V(x,top+2.7,z),3.38,0x756b59)
       clump(V(x,top+2.7,z),2.58,1.34,2.58,0xd5bc97,.012)
     }
     const stalks=[[[599.7,232.5],[605.6,203.8],[612.4,176.0],[616.8,153.1],[618.9,145.3]],[[602.5,235.3],[606.5,221.2],[613.6,197.3],[623.4,173.5],[624.6,169.9]],[[622.3,235.8],[616.7,210.7],[608.3,193.2],[597.0,173.2],[594.3,168.7]],[[624.3,237.4],[619.3,208.5],[615.5,185.9],[608.4,168.4]],[[613.2,228.2],[609.5,200.4],[602.9,177.7],[595.1,153.5],[591.9,146.0]],[[625.9,225.5],[622.5,202.6],[614.2,174.4],[605.4,161.6],[596.2,143.3]]]
     for(const [j,s]of stalks.entries()){
       const start=verts.length
       const line=s.map(([x,z],k)=>V(x,top+.4+.032*j+.08*Math.abs(k-1),z))
       branch(line,j%2?0x886b39:0xbf9c61,.84)
       rootToFloor(start,top+.18)
     }
     const sepals=[[606.0,221.2,601.1,200.4,2.9],[605.6,203.8,586.7,182.8,4.7],[605.6,203.8,599.6,180.5,3.5],[605.1,204.2,632.2,189.7,4.1],[606.3,221.8,636.4,209.4,3.8],[619.1,215.9,617.1,178.0,4.1],[622.6,210.4,631.8,185.9,2.9],[623.5,212.5,643.2,186.8,3.5],[615.4,205.7,624.4,178.6,2.6],[612.5,185.6,607.6,157.0,2.3],[606.8,184.3,590.6,165.1,2.0]]
     for(const [i,[x,z,u,v,w]]of sepals.entries()){
       const start=verts.length
       const a=V(x,top+.53+.022*i,z),b=V(u,top+.74+.02*i,v)
       leafSurface(a,b,w,[0x888145,0x72713c,0xa29156,0x706f38,0x837e50][i%5],mobile?6:10,.074,.3)
       dot(a,node(b,0,.25,0),.42,0xaf995d)
       rootToFloor(start,top+.18)
     }
     const petals=[[591.7,146.6,578.9,140.4,5.3],[592.0,146.3,584.0,132.4,5.0],[596.5,143.6,591.4,116.4,6.1],[615.6,146.9,608.1,128.1,5.3],[615.8,145.3,610.7,116.7,7.0],[618.9,145.9,625.2,130.7,6.1],[594.0,169.0,583.3,153.2,5.5],[594.6,168.7,593.7,147.3,4.4],[608.2,168.4,605.0,147.6,7.3],[624.6,170.3,626.4,148.2,5.5],[624.4,170.6,634.0,158.3,4.7]]
     for(const [i,[x,z,u,v,w]]of petals.entries()){
       const start=verts.length
       const a=V(x,top+1.58+i%3*.29,z),b=V(u,top+2.12+i%3*.27,v)
       const side=V(v-z,0,x-u).normalize(),color=[0x575384,0x67639b,0x9b9bb5,0x595782,0x706da0,0x716c89,0xb0a495,0xaea9a3,0x625c80,0xb0a69a,0xc7bdaa][i]
       leafSurface(a,b,w,color,mobile?7:10,.065,.49)
       for(const sign of (mobile?[0]:[-1,0,1])){
         const mid=mixV(a,b,.58).addScaledVector(side,sign*w*.56)
         mid.y+=.62
         const ink=i>5&&i!==8?0x877768:0x4b466c
         branch([a,mid,b],ink,.38)
       }
       leafSurface(node(a,0,.21,2.8),mixV(a,b,.24),1.31,0x908448,4,0,.36)
       rootToFloor(start,top+.18)
       yield
     }
   }
   yield* plants3D()
   seed=beforePlants
   // 旧実装は右側の粒を71個生成。その後にある左側の色と森を同じ乱数順で保持。
   for(let j=0;j<71*corners.length;j++)vary()
   // 巣の手前と奥で輪郭が変わる。列の本数、厚さは相似の仮値。
   const combStart=verts.length
   const hex=(x,z,y,r,j)=>V(x+r*Math.sin(pi*j/3),y,z+r*Math.cos(pi*j/3))
   for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++){
     const x=i*6.54+(j%2)*3.27,z=j*5.66
     if(((x+z*.32)/21.5)**2+(z/29)**2>1)continue
     const y=21+(3*i+j+23)%4+z*.08
     const pt=(k,h,r)=>hex(-842+x,142+z,h,r,k)
     for(let k=0;k<6;k++){
       quad(pt(k,y,3.77),pt(k+1,y,3.77),pt(k+1,y,2.91),pt(k,y,2.91),0xa18c76)
       quad(pt(k,y,2.91),pt(k+1,y,2.91),pt(k+1,8.04,2.5),pt(k,8.04,2.5),0x483d36)
       if(((x+z*.32)/21.5)**2+(z/29)**2>.46)quad(pt(k,y,3.77),pt(k+1,y,3.77),pt(k+1,6,3.77),pt(k,6,3.77),0x705f51)
     }
     box(V(-842+x,7.25,142+z),5.17,2.5,5.17,0x32261f)
   }
   settle(combStart,-.34)
   yield
   const acornSeed=seed
   for(const [x,z,y]of [[-667,-32,14.93192],[-656,-49,16.28783],[-622,-37,15.79644],[-616,-23,15.43838],[-624,-1,16.12517]])clump(V(x,y,z),6.7,9.5,9.6,0x885037)
   seed=acornSeed
   for(let j=0;j<7*corners.length;j++)vary()
   const savedSeed=seed
   const link=(a,b,w,t,d=w)=>post(V(...a),V(...b),w,t,d)
   function seat(start,dx,dz,height){
     let low=Infinity
     for(let i=start;i<verts.length;i+=3)low=Math.min(low,verts[i+1])
     for(let i=start;i<verts.length;i+=3){
       verts[i]+=dx;verts[i+1]+=height-low;verts[i+2]+=dz
     }
   }
   const shellStart=verts.length
   const shellPt=(angle,k)=>V(-630+13*k*Math.cos(angle),13+13*Math.sqrt(1-k*k),-181+17*k*Math.sin(angle))
   for(let j=0;j<12;j++){
     const a=j*pi/6,d=a+pi/6
     for(const [r1,r2]of [[0,.57],[.57,.88],[.88,1]]){
       const p=shellPt(a,r2),q=shellPt(d,r2)
       quad(shellPt(a,r1),shellPt(d,r1),q,p,r2===1?0x716039:0x3c3528)
       if(r2!==1)post(p,q,.62,0xb9a869)
       if(j%2===0&&r1>0)post(shellPt(a,r1),p,.68,0xb6a55d)
     }
   }
   clump(V(-641,15,-169),5.42,3.67,5.47,0x877640,.05)
   for(const [x,z,u,v]of [[-638,-178,-646,-173],[-633,-170,-637,-161],[-621,-187,-618,-194],[-626,-172,-620,-168]]){
     link([x,15,z],[u,12.7,v],3.37,0x665335)
   }
   seat(shellStart,22,21,8.0962)
   yield
   const frogStart=verts.length
   // カエルの頭は左奥。短い前肢と折れた後肢を台紙に接する高さにする。
   clump(V(-806,17,58),9,6.1,7.7,0x628735,.04)
   clump(V(-814,17,53),5.5,4.2,6.8,0x7b9a39,.04)
   for(const s of [-1,1]){
     clump(V(-813+s*2,20.1,53-s*3),1.45,1.68,1.47,0x23251b,.08)
     const p=V(-805+s*3,15,58-s*5),k=V(-798+s*2,14.2,65-s*5)
     post(p,k,3.7,0x587531,4.8)
     post(k,k.clone().add(V(-5,0,s*2)),2.88,0x799246,2.32)
     post(V(-812+s*3,16,54-s*4),V(-815+s*3,12,59-s*8),2.15,0x687f3a)
   }
   seat(frogStart,4,19,7.42)
   const lizardStart=verts.length
   // 先端がS字に返る細い尾。曲がり方を測点に合わせて、断面を次第に細める。
   const spine=[[-691,15,74,2.6],[-681,17,76,4.9],[-672,17,72,5.2],[-667,16,65,4.5],[-661,15,45,3.8],[-657,14,18,2.65],[-651,14,7,2.3],[-643,13,8,2.05],[-633,13,15,1.59],[-627,13,14,1.45],[-624,13,8,1.14],[-625,13,2,.44]]
   for(let j=0;j<spine.length;j++){
     const [x,y,z,r]=spine[j]
     const pigment=j<5?0x556730:0x764537
     if(j<5)clump(V(x,y,z),r,r*.82,r,pigment,.045)
     if(j){
       const [a,b,c,s]=spine[j-1],from=V(a,b,c),to=V(x,y,z)
       const across=to.clone().sub(from).cross(up).normalize()
       const at=(p,w,k)=>p.clone().addScaledVector(across,w*Math.cos(k*pi/3)).addScaledVector(up,w*.77*Math.sin(k*pi/3))
       for(let k=0;k<6;k++)quad(at(from,s,k),at(to,r,k),at(to,r,k+1),at(from,s,k+1),k===1&&j<6?0x98a854:pigment)
     }
   }
   for(const [ax,az,bx,bz,cx,cz] of [[-681,76,-676,83,-678,88],[-678,75,-682,68,-678,65],[-663,51,-670,46,-674,48],[-663,50,-654,56,-650,53]]){
     link([ax,16,az],[bx,14,bz],2.33,0x72503a)
     link([bx,14,bz],[cx,11.5,cz],1.61,0x885337)
     for(let s=-1;s<=1;s++)link([cx,11.5,cz],[cx+Math.sign(cx-bx)*2.33,11.1,cz+s*2.36],.64,0x865439)
   }
   seat(lizardStart,12,21,6)
   seed=savedSeed
   // 内側の4本は内張りの面に直接発光を与える。薄い透明面の裏は模型の最高点より上。
   const pane=new T.Mesh(new T.BoxGeometry(1770.8,1.5,1006.8),new T.ShaderMaterial({
     transparent:true,depthWrite:false,
     vertexShader:`varying vec3 eyeRay;
       void main(){
         vec4 w=modelMatrix*vec4(position,1.);
         eyeRay=w.xyz-cameraPosition;
         gl_Position=projectionMatrix*viewMatrix*w;
       }`,
     fragmentShader:`varying vec3 eyeRay;
       void main(){
         float grazing=1.-min(1.,abs(normalize(eyeRay).y));
         gl_FragColor=vec4(.57,.59,.61,.027+.294*pow(grazing,3.8));
       }`
   }))
   pane.position.set(0,164.2,8);pane.name='透明カバー';group.add(pane)
 }
 // 水の洞窟。写真と実写の双方で読める中央口の縁だけ。奥行きは近似。
 const brow=[[150,0,-11],[154,12,-9],[157,25,-13],[161,35,-15],[170,38,-16],[184,37,-16],[191,33,-16],[193,20,-14],[195,8,-8],[201,0,-5]].map(a=>V(...a))
 const top=[[124,36,-18],[137,45,-18],[145,51,-17],[156,56,-23],[168,55,-24],[186,56,-22],[198,59,-21],[211,55,-22],[226,48,-17],[229,27,-14]].map(a=>V(...a))
 for(let i=1;i<brow.length;i++){
   const a=brow[i-1],b=brow[i],l=top[i-1],r=top[i],back=p=>p.clone().add(V(0,0,-38))
   const u=back(a),v=back(b)
   quad(a,b,v,u,0x312723)
   quad(u,v,v.clone().setY(0),u.clone().setY(0),0x151416)
   quad(a,b,r,l,pick(stone))
   quad(l,r,back(r),back(l),0x73684e)
   quad(u,v,back(r),back(l),0x483d2f)
   const p=a.clone().lerp(l,.64)
   clump(p,11,8,6,pick(stone),.26)
   clump(l,10,5.7,9,pick(stone),.19)
   for(let j=0;j<(mobile?3:8);j++){
     const m=p.clone().lerp(l,vary()).add(V(vary()*10-5,vary()*6-3,5+vary()*2))
     clump(m,2.8,2.3,3.2,pick(green),.24)
   }
   yield
 }
 quad(V(150,.13,-11),V(201,.13,-5),V(201,.25,-57),V(150,.25,-57),0x312627)
 // 洞口前の青い形と右寄りの淡い突起。材種・水流の有無は推定しない。
 const splash=[[130,72],[136,73],[139,76],[144,74],[152,71],[157,71],[158,75],[164,77],[161,83],[161,87],[157,87],[154,94],[151,87],[151,82],[147,80],[143,81],[140,79],[135,83],[132,78]]
 base(splash.map(([x,z])=>V(x,0,z)),.72,0x239adb)
 clump(V(154,2,82),2.7,2.4,4.6,0xb49d80,.09)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 yield
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 yield
 g.setIndex(indices)
 yield
 yield* normals(g)
 g.computeBoundingSphere()
 yield
 // 会場の室内灯は独自シェーダ。模型の樹冠と小物にだけ生成時に陰影をつける。
 const {normal:facing,color:shades}=g.attributes
 for(let i=0;i<facing.count;i++){
   if(i%30000===29999)yield
   const k=.72+.32*facing.getY(i)+.14*facing.getX(i)+.17*facing.getZ(i)
   for(let j=0;j<3;j++)shades.array[3*i+j]=Math.min(255,Math.round(shades.array[3*i+j]*k))
 }
 // 共通の室内と同じく表示色で出力。会場の中間描画と直接描画で色空間が変わるのを防ぐ。
 g.deleteAttribute('normal')
 const part=new T.Mesh(g,new T.ShaderMaterial({
   vertexColors:true,side:T.DoubleSide,
   vertexShader:`varying vec3 pigment,localPoint;
     void main(){
       localPoint=position;
       pigment=mix(color*12.92,1.055*pow(color,vec3(.41666667))-.055,step(vec3(.0031308),color));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`varying vec3 pigment,localPoint;
     void main(){
       vec3 c=pigment;
       vec2 e=abs(localPoint.xz-vec2(0.,8.))-vec2(885.5,503.5);
       // 白帯の明るさを画素内で平均し、斜めから見たときの途切れを抑える。
       float h=localPoint.y-151.,pix=max(.1,fwidth(localPoint.y));
       if(abs(max(e.x,e.y))<.14){
         float band=clamp((min(5.6,h+.5*pix)-max(-5.6,h-.5*pix))/pix,0.,1.);
         c+=vec3(1.,.984,.958)*(1.74*band+.37*exp(-abs(h)*.037));
       }
       // 枠の上面と外側に連続する木。台の腰と同じ落ち着いた色。
       if(max(e.x-12.5,e.y-9.)>-.1&&localPoint.y>164.95)
         c+=vec3(.137,.092,.052);
       gl_FragColor=vec4(c,1.);
     }`
 }))
 part.name='森・外周・樹冠・札'
 part.castShadow=part.receiveShadow=true
 group.add(part)
 group.userData={openings:4,waterOpening:1,cellDoor:1,scaleKnown:false,withCase,labels:withCase?37+plants.length:0,pins:pins.flat().length+1,boards:boards.length,printed:names.length}
 return group
}

 const names=[]
 const m=yield* diorama(mobile,true)
 yield
 m.scale.set(caseU,.0012,caseV)
 m.rotation.y=Math.PI
 m.position.set(rear-caseA,shopFloor+caseTop-.0012*165,centre+caseB+8*m.scale.z)
 const g=forestGuide(mobile,cards,plants,plantTop,names)
 if(g){
   const extra=new T.Group()
   extra.name='住友館　模型台と壁図'
   extra.add(m,g)
   return extra
 }
 return m
}

const ironColor=0x49413d
// 点群の段差は0.15m格子で2段。北外周舗装を0mとする。
// 9月26日の分岐。10本の縁を読める範囲のみ。眼高と既存の根を基準にした仮寸法。
const stairC=Math.cos(.166),stairS=Math.sin(.166),groveRun=.363,groveRise=.097
const groveD=(x,z)=>(13.91-x)*stairC+(z+14.065)*stairS
const groveW=(x,z)=>(13.91-x)*stairS-(z+14.065)*stairC
const fork=(d,w,y)=>V(13.91-d*stairC-w*stairS,y,-14.065+d*stairS-w*stairC)
// 会期の受取→説明→暗い出口→森の順。森全体をずらさず、見通せない折れだけを平面上でつなぐ。
// 黒い壁の裏の長さは計測値ではない。x は西、d は南。床・通行・手元の灯りでこの境界を共用する。
function beforeForest(x,d){
 if(x<12.48||x>28.55||d<1.64||d>12.57)return false
 return d>=4.53&&d<6.179&&x>13.067&&x<14.164 ||
   d>5.205&&d<6.181&&x>=14.16&&x<18.23 ||
   x>=18.22&&x<=25.785&&d>=2.422&&d<9.78 ||
   x>=25.78&&x<=27.936&&d>8.38&&d<9.78 ||
   x>=26.472&&x<=27.936&&d>=9.775&&d<12.125 ||
   x>=16.32&&x<=27.936&&d>=10.688&&d<12.125 ||
   x>=(d>=8.06&&d<9.42?16.87:16.32)&&x<17.74&&d>6.98&&d<10.689 ||
   x>13.135&&x<16.33&&d>7.205&&d<7.795
}

function height(x,z){
 // 暗い折返しから森へ入る口は、二つの範囲の継ぎ目（x16.27〜16.32）でも床を切らさない。
 if(beforeForest(x,-z)||x>16.2&&x<16.62&&groveWay(x,-z))return floor
 if(x>=edge(z)&&x<=-3.22&&z>=sideLow&&z<=sideHigh)return sideStep(x)
 if(z< -34.82&&z>=-48.52&&x>=-5.74&&x<6.08)return plotLevel(x,z)
 if(x< -3.22&&x>=-5.74&&Math.abs(z-exitZ)<=exitHalf)return exitLevel(exitStep(x))
 if(x< -3.399&&x>=-5.74&&z< -27.43&&z>=-34.82)return turfY(x,z)
 if(inPassage(x,z)){
   if(x>roomEnd&&x<rear-1.998&&z<centre-2.03&&z>=centre-6.998)return shopFloor+(z<centre-2.798?.01:.008)
   if(x>rear-1.922&&x<rear&&z<centre-first)return shopFloor+stairFloor(centre-z)
   return shopFloor*slope(x)
 }
 if(z>=0||x>=41.02&&z>=service||x>=16.27&&z>=-1.1||x>=frontLine&&z>=-.947)return ground(x,z)
 if(z< -30.17||x>16.27||x<(z>-27.43?edge(z):-4.687))return
 if(x<.026)return sideLevel(z)*sideBank(x,z)
 if(z< -20.27||z< -14.7&&x<9.94)return
 if(z< -12.36&&z> -15&&x>10&&x<14.1){
   const d=groveD(x,z)
   if(d>=0&&d<10*groveRun&&Math.abs(groveW(x,z))<=.76)return floor+(1+Math.floor(d/groveRun))*groveRise
 }
 return floor
}
function paving(B){
 plot(B)
 sideLane(B)
 passage(B)
 const slab=(x0,x1,z0,z1,y0,k=road)=>{
   B.quad(V(x0,y0,z0),V(x1,y0,z0),V(x1,y0,z1),V(x0,y0,z1),k===asphalt?0x959a9e:grey,k)
 }
 // 粗い舗装は黒い扉の手前まで続く。入場映像25.56〜37.42秒に継ぎ目はない。
 slab(.026,6.19,-5.5,0,floor,asphalt)
 slab(6.19,7.46,-5.5,-1,floor,asphalt)
 slab(.026,6.19,-14.7,-5.5,floor)
 slab(6.19,16.27,-14.7,-5.5,floor)
 slab(7.46,16.27,-5.5,-1,floor)
 slab(16.27,28.54,-12.606,-1.74,floor)
 slab(9.94,16.27,-20.27,-14.7,floor)
 surfaces(B)
 walls(B)
 signpost(B,(at,u,n)=>{
   lettering(B,2,at(-.055,1.470,.006),u,n,.044,.039,.004,0xffffff,steel,1)
   lettering(B,0,at(.024,1.470,.006),u,n,.105,.044,.004,0xffffff,steel,1)
 })
 for(const [a,b]of [[1.1,4.833],[12.606,14.7]])B.box(16.27,-.159,-(a+b)/2,.028,.32,b-a,grey,road)
 B.box(4.98,-.159,-14.697,9.92,.32,.03,grey,road)
 // 洞窟から霧の先へ下る床を突き抜けないよう、床が0mより低くなる手前（x=11.3）で止める。
 B.box(10.62,-.159,-20.27,1.36,.32,.03,grey,road)
 for(const x of [9.94,16.27])B.box(x,-.159,-17.485,.028,.32,5.59,grey,road)
}
function pavingDetail(B,mobile){
 studs(B,mobile)
 const stud=(x,z)=>{
   B.rod(V(x,floor,z),V(x,floor+.005,z),.012,0x514e49,steel,mobile?4:7,.009)
 }
 // 9月2日の朝の写真と斜め上からの動画に対応。扉前の既設列は別のまま。
 for(let j=0;j<5;j++)for(let i=0;i<29;i++)stud(5.625+.06*j,-.286+.06*i)
 // 27.90秒の壁際と9月の360度。点字鋲は両開き戸ごとに5行。方立直下は5個分空ける。
 // 39.62秒と39.88秒で測った最奥の鋲の中心は見切りの5.78・5.66ピッチ前。
 for(let i=0;i<55;i++){
   if(i>=25&&i<=29)continue
   for(let j=0;j<5;j++){
     const p=V(7.123-.06*j,floor,-3.651+(i-27)*.06)
     B.rod(p,lift(p,.005),.012,0x605b52,steel,mobile?6:8,.0088)
   }
 }
}

const desks=[9.055,11.315,13.456,15.45,17.75,19.95,22.14,24.25,26.36,28.64,31.01,33.48,35.55,37.56]
// 木材色で抽出した座面・脚の点の中央値。点群の格子は0.1m。
const seatV=[5.29,5.24,5.22,5.22,5.21,5.15,5.13,5.11,5.12,5.12,5.16,5.12,5.18,5.16]
const parasols=[[6.18,5.81],[14.24,5.81],[22.19,5.78],[30.21,5.76],[38.2,5.72],[2.34,8.39],[10.28,8.39],[18.26,8.39],[26.28,8.39],[34.31,8.39]]
// 待機列の配置と接触判定を同じ点列で管理する。
const queuePosts=[
  ...[7.74,11.82,15.12,18.9,24.13,27.01,32.57,36.48].map(x=>[x,4.185]),
  ...[7.73,11,15.6,19.24,23.47,27.05,31.75,36.48].map(x=>[x,7.014]),
  ...[7.5,11.43,18.91,23.01,26.86,30.72,35.29,39.44].map(x=>[x,9.585]),
  [-3.043,3.997],[-.543,4.247]
]
// 東069・044で手前二本の間は空き。黄色帯は東通路側へ折れる。会期中の運用は可変。
const beltLine=[queuePosts.at(-2),[-.411,1.821],[-.262,.073]]
// スロープの中ほどを上下に分ける帯。入場映像20.94・23.14秒の姿勢を解くと下端の柱は u6.23 v0.43、
// 帯は壁と平行。柱の間隔は映像の切れ目より長いことだけが分かり、2.75mは仮の割付。
const rampBelt=Array.from({length:5},(_,i)=>[6.23+2.75*i,.43])
// 会期の待機列。協会の柱の三列と、入場映像9.21・11.53秒の北列・中列の帯の高さが一致する。
const rows=[queuePosts.slice(0,8),queuePosts.slice(8,16),queuePosts.slice(16,24)]
// 協会139-2とP104507の西角にある黄色帯。柱脚からの逆投影による概算。
const serviceTape=[[41.32,.411],[44.49,-.794]]
const westPosts=[...serviceTape,[44.86,6.08],[44.88,9.63],[41.22,3.41],[41.24,6.04]]
const belts=[beltLine,rampBelt,...rows,serviceTape]
// 入口へ向かう幅1.4mを残す。映像の列・傘・木のベンチの並びから復元した夏の配置。
// 運用で変わる立て札などを建築の恒久部材と分離。後ろ二つは歩行時の外形半幅・奥行き。
const summerPositions={
 受付:[4.979,9.539,.079,.275,.127],抽選:[7.259,9.362,-.251,.301,.13],
 当選者:[17.372,9.705,.006,.304,.122],待ち時間:[19.273,9.715,-.123,.355,.134],
 次回:[8.124,7.187,-.09,.174,.123],予約:[8.006,2.533,-.099,.173,.128],
 乳母車:[23.638,-.464,.127,.177,.125],案内中:[3.741,9.761,-.065,.228,.13],
 演台:[3.449,9.015,.036,.375,.24],送風東:[1.747,4.061,1.22,.379,.37],
 送風西:[7.103,2.708,-1.71,.385,.355],傘立て:[7.66,6.206,-.16,.46,.192]
}
// 追加の二つは、台の脇に置いた高さ24cm・半径13cmの水色の容器と、体の入らない送風機と予約札の間（約28cm）。
const summerFootprints=[...Object.values(summerPositions),[1.562,2.785,0,.093,.093],[7.65,2.6,0,.03,.12]]
function inDesk(x,z){
 if(x<1||x>24.2||z>10.16||z<-.83)return false
 for(const [u,v,a,w,l]of summerFootprints){
   if(Math.abs(u-x)>.88||Math.abs(v-z)>.85)continue
   const c=Math.cos(a),s=Math.sin(a)
   const h=Math.abs(c*(x-u)-s*(z-v))-w,k=Math.abs(s*(x-u)+c*(z-v))-l
   if(Math.max(0,h)**2+Math.max(0,k)**2<.163**2)return true
 }
 return false
}
function nearBelt(x,z){
 for(const line of belts)for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[u,v]=line[i],du=u-a,dv=v-b
   const t=clamp(((x-a)*du+(z-b)*dv)/(du*du+dv*dv),0,1)
   if((x-a-du*t)**2+(z-b-dv*t)**2<.19**2)return true
 }
 return false
}
// 東側壁面。公式植林記録の写真04。箱と植替え直後のポットを分離。
// v始終点・前板上端は0.10×0.15mの点群格子に基づく近似。負側が南。
const tiers=[
 // 写真04で同じ縦線に並ぶ南側の4段。点群格子に合わせた継ぎの基準は v=-22.101。
 [-25.729,-21.194,-.422],[-24.822,-13.69,-.122],[-23.915,-11.05,.178],
 [-22.101,-11.05,.478],[-19.12,-11.05,.778],[-14.03,-11.05,1.078]
]
// 写真で見える南端からの箱だけを0.907mで割り、奥は既存の点群の端に合わせる。
function trayEdge(lo,hi,i,count){
 const observed=lo<=-22.101?Math.round((-21.194-lo)/.907):0
 return i<=observed?lo+i*.907:hi-(count-i)*(hi-lo-observed*.907)/(count-observed)
}
function planterBoards(B){
 // 写真04の黒扉の手前。灰色の立上りの前で木の端が4段に分かれる。
 // 撮影時の奥行きは未確定。既存の鉢箱の後ろと歩行空間の間に収める。
 const head=-25.733,tail=-26.654
 B.quad(V(-.0136,-.75,tail),V(-.0136,-.75,-24.825),V(-.0136,-.558,-24.825),V(-.0136,-.558,tail),0xecd0a2,34,.94)
 B.quad(V(-.0136,-.558,tail),V(-.0136,-.558,head),V(-.0136,-.133,head),V(-.0136,-.133,tail),0xe6c39b,34,.95)
 for(const [y,h,d] of [[-.706,.045,.045],[-.581,.105,.105],[-.411,.045,.045],[-.269,.105,.105]]){
   const back=-.0136,x=back-d,v=(tail+head)/2
   B.box(back-d/2,y,v,d,h,head-tail,0xc5905e)
   B.quad(V(x-.0005,y-h/2,tail),V(x-.0005,y-h/2,head),V(x-.0005,y+h/2,head),V(x-.0005,y+h/2,tail),0xf4d7b1,34,.99,head-tail,h)
   B.quad(V(x,y-h/2,head+.0005),V(back,y-h/2,head+.0005),V(back,y+h/2,head+.0005),V(x,y+h/2,head+.0005),0xd5a473,35,.97)
 }

 for(const [lo,hi,y] of tiers){
   const count=Math.round((hi-lo)/.929)
   for(let i=0;i<count;i++){
     const a=trayEdge(lo,hi,i,count)+.0015,b=trayEdge(lo,hi,i+1,count)-.0015,cell=b-a
     const z=(a+b)/2,h=.133
     B.box(-.132,y-h/2,z,.016,h,b-a,0xd6b186)
     B.quad(V(-.141,y-h,a),V(-.141,y-h,b),V(-.141,y,b),V(-.141,y,a),0xfae2bf,34,1.045+i%3*.018,cell,h,i*.44)
     B.box(-.069,y-h+.008,z,.11,.016,b-a,0x9e7955)
     // 下2段の背面に見える木の板と板の継ぎ。壁の灰色の立上りはその下へ残す。
     if(y<.1){
       const bottom=y<-.3?y-h:-.422,top=y<-.3?y:-.131
       B.quad(V(-.0136,bottom,a),V(-.0136,bottom,b),V(-.0136,top,b),V(-.0136,top,a),0xe8cfae,34,.93,cell,top-bottom,i*.41)
     }
     for(const t of [a,b]){
       B.box(-.069,y-h/2,t+(t===a?.006:-.006),.11,h,.012,0xc19870)
       for(const h0 of [.021,.102])B.rod(V(-.14,y-h0,t+(t===a?.023:-.023)),V(-.143,y-h0,t+(t===a?.023:-.023)),.0038,0x5d5345,steel,5)
     }
   }
 }
}
function seedlings(root,mat,mobile,planted){
 const group=new T.Group(),items=[]
 group.name='住友館　植林体験の壁面'
 root.add(group)
 const instantiate=(name,b,poses)=>{
   const source=b.finish(group,name,mat)
   source.removeFromParent()
   const mesh=new T.InstancedMesh(source.geometry,mat,poses.length)
   mesh.name=name
   for(let i=0;i<poses.length;i++)mesh.setMatrixAt(i,poses[i])
   mesh.computeBoundingSphere()
   group.add(mesh)
   items.push(mesh)
   return mesh
 }
 const pots=[],trees=[],stones=[]
 let nextPot,nextTree
 let seed=4081
 function unit(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // 会期総数は累積。名札は黄色を原色とし、頂点側で大半を桃色に替える。鉢間隔と背丈の個体差は近似。
 for(const [lo,hi,y] of tiers){
   const count=Math.round((hi-lo)/.929)
   for(let i=0;i<count;i++){
     const n=8,loV=trayEdge(lo,hi,i,count),hiV=trayEdge(lo,hi,i+1,count)
     for(let j=0;j<n;j++){
       const z=loV+.063+(hiV-loV-.126)*j/(n-1)+(unit()-.5)*.004,x=-.069+(unit()-.5)*.009
       const pot=new T.Matrix4().makeTranslation(x,y-.117,z)
       const u=.61+.33*unit(),rotation=unit()*twopi
       const covered=tiers.some(([a,b,t])=>t>y&&t-y<.31&&z>a-.12&&z<b+.12)
       // 写真04。上棚との空きは167mm。隠れる段は土面から最大153mmに留める。
       const height=covered?.35+.345*unit():.54+.624*unit()
       // 芯が箱を離れないよう鉢ごとに傾きと横の張りだけを変える。
       const tree=new T.Matrix4().makeRotationY(rotation).scale(V(u,height,1.14*u)).setPosition(x,y+.009,z)
       // 背板までの距離を越えうる枝だけ、背板の法線方向を短くする。
       const depth=Math.min(1,(-.015-x)/(.114*u))
       tree.elements[0]*=depth
       tree.elements[8]*=depth
       tree.elements[4]=-.056*height
       tree.elements[6]=.228*height*Math.sin(rotation*4.19)
       // 外05 写真04。南側の最下段、継ぎの北に2鉢、続いて空きが見える。
       if(y<-.3&&i===count-1&&j>=2){
         if(j===2){nextPot=pot;nextTree=tree}
         continue
       }
       pots.push(pot);trees.push(tree)
     }
   }
 }
 pots.push(nextPot);trees.push(nextTree)
 const p=batch()
 p.rod(V(0,0,0),V(0,.126,0),.031,0x4d3830,0,mobile?6:8,.045)
 // 鉢の上縁の内側まで土。札の筆跡を仮の文字に置き換えない。
 p.rod(V(0,.126,0),V(0,.128,0),.041,0x30241b,0,mobile?6:8)
 for(let k=0,n=mobile?6:8;k<n;k++){
   const rim=(i,h,r)=>V(r*Math.sin(i*twopi/n),h,r*Math.cos(i*twopi/n))
   p.quad(rim(k,.121,.044),rim(k+1,.121,.044),rim(k+1,.134,.046),rim(k,.134,.046),0x563f37)
   p.quad(rim(k,.134,.046),rim(k+1,.134,.046),rim(k+1,.128,.041),rim(k,.128,.041),0x846458)
 }
 p.box(-.025,.149,.007,.0023,.077,.014,0xffed50)
 // 写真04にある縦書きの濃淡のみ。小札の手書きの名前は判読できない。
 for(let i=0;i<7;i++){
   const y=.182-i*.0069,r=i%3===0?.0034:.0021
   const q=(a,b)=>V(-.02618,y+a,.007+b)
   p.quad(q(.0006,-r),q(-.0008,-r*.72),q(-.0016,r*.55),q(.0011,r),0x766027)
 }
 const stock=instantiate('住友館　ジフィーポットと札',p,pots)
 const b=batch()
 const trunk=h=>V(.014*h*h,.218*h,.013*Math.sin(4.4*h)*h)
 for(let i=0;i<3;i++)b.rod(trunk(i/3),trunk((i+1)/3),.0024-.0006*i,0x735635,0,4,.0018-.0006*i)
 // 平たい鱗片葉の枝先を数組に分け、立ち上がりと下垂を分ける。枝張りは写真04の鉢径比。
 const n=mobile?9:16
 for(let i=0;i<n;i++){
   const t=.081+i*.896/n,ang=2.39996*i
   const d=V(Math.cos(ang),0,Math.sin(ang)),side=d.clone().cross(Y)
   const base=trunk(t),reach=.099*(1-t*.748)
   const tip=q=>base.clone().addScaledVector(d,reach*q).addScaledVector(Y,reach*q*(1.01+.38*t-1.12*q))
   const color=[0x4c7a58,0x375d3f,0x688a54,0x36633a,0x5d8859][i%5]
   const r=mobile?.0049:.0038
   const offset=q=>tip(q).addScaledVector(Y,r*(1.11-.39*q))
   // 生長点から上がって外縁で垂れる主枝。小枝を同一平面に寝かせない。
   for(let j=0;j<3;j++)b.quad(tip(j/3),offset(j/3),offset((j+1)/3),tip((j+1)/3),color)
   for(let j=0;j<(mobile?3:5);j++){
     const u=.124+(mobile?.213:.144)*j,v=tip(u)
     const end=tip(u+.246).addScaledVector(side,(j%2?-1:1)*(.23-.081*u)*reach)
     end.y-=reach*(.194+.043*Math.sin(i*7+j))
     const mid=mix(v,end,.46).addScaledVector(Y,r)
     b.quad(v,mid.clone().addScaledVector(d,r*1.2),end,mid.addScaledVector(d,-r*.73).addScaledVector(Y,-r*.74),color)
   }
 }
 const shoots=instantiate('住友館　ヒノキの苗',b,trees)
 if(!planted){stock.count--;shoots.count--}
 // 壁の手前から空いている木箱の正面か上辺に触れる。写真03の設置前後のみ。
 function plant(camera,pointer){
   if(!group.visible||stock.count===stock.instanceMatrix.count)return false
   const origin=root.worldToLocal(camera.position.clone())
   if(origin.x>-.55||origin.x< -2.37||Math.abs(origin.z+21.53)>1.6||origin.y<.22||origin.y>1.76)return false
   const ray=root.worldToLocal(V(pointer.x,pointer.y,.5).unproject(camera)).sub(origin)
   if(ray.x<=0)return false
   const m=origin.addScaledVector(ray,(-.141-origin.x)/ray.x)
   if(!(m.z> -21.87&&m.z< -21.205&&m.y>-.555&&m.y<-.337))return false
   stock.count++;shoots.count++
   return true
 }
 // 外05 写真04。見切りは歩行面に沿う。白石の個数・並びは表面の粗さの近似。
 const edge=batch()
 const start=-26.55,end=-11.03
 for(let z=start;z<end;z+=.45){
   const next=Math.min(end,z+.45)
   const p=V(-.359,sideLevel(z)+.008,z),q=V(-.359,sideLevel(next)+.008,next)
   edge.block(mix(p,q,.5),V(.032,0,0),V(0,.016,0),q.clone().sub(p),0xc1946c)
   edge.quad(p,q,add(q,.31,0,0),add(p,.31,0,0),0xb7a99e)
 }
 const base=edge.finish(group,'住友館　白石の見切り',mat)
 for(let i=0;i<(mobile?4:6);i++){
   const n=mobile?272:359
   for(let j=0;j<n;j++){
     const z=start+(j+.5+.58*(unit()-.5))*(end-start)/n
     const x=Math.min(-.095,Math.max(-.31,-.336+(i+.5+.5*(unit()-.5))*.265/(mobile?4:6)))
     const r=.021+unit()*.012
     stones.push(new T.Matrix4().makeRotationY(unit()*pi).scale(V(r,r*(.46+unit()*.33),r*(.85+unit()*.54))).setPosition(x,sideLevel(z)+.016,z))
   }
 }
 const peb=batch()
 const a=V(0,-.75,0),c=V(0,1,0)
 for(let i=0;i<5;i++){
   const point=j=>V(Math.cos(j*twopi/5),.11*Math.cos(j*twopi*2/5),Math.sin(j*twopi/5))
   peb.quad(point(i),c,point(i+1),a,[0xcdc2b7,0xe0d6cb,0xf1e3d1,0xb9b2aa,0xd4cec8][i])
 }
 instantiate('住友館　白石',peb,stones)
 return {group,plant,dispose(){
   group.removeFromParent()
   for(const m of items){m.dispose();m.geometry.dispose()}
   base.geometry.dispose()
 }}
}

function court(B,mobile){
 // 同じ接近条件の前庭に含め、背を向けた時にスギ外壁の描画範囲を広げない。
 // 会場の写真06・07と伊丹での正面・斜めを照合。位置と全長は既存の点群準拠。
 for(const [i,x] of desks.entries()){
   const z=seatV[i],edge=mobile?12:16
   B.raise(ground(x,z))
   const h=.463,pitch=.051,radius=.025
   for(let j=0;j<8;j++){
     const v=z+(j-3.5)*pitch,n=j===7?edge:(mobile?8:12)
     const p=V(x-.96,h,v),q=V(x+.96,h,v)
     B.rod(p,q,radius,0xeac296,cedar,n)
     for(const r of [-1,1]){
       const center=r===1?q:p
       const cap=center.clone().addScaledVector(X,r*.0013)
       const k=B.vertex(cap,0xc39765,endgrain,1,.0275,.0275)
       for(let t=0;t<=n;t++){
         const a=t*twopi/n,u=Math.cos(a)*radius,w=Math.sin(a)*radius
         const b=B.vertex(add(cap,0,u,w),0xc39765,endgrain,1,.0275+u,.0275+w)
         if(t>0)B.idx.push(k,b-1,b)
       }
     }
   }
   // 外側の棒に見える暗い円。円柱の断面に沿わせ、裏や接合の機構は補わない。
   for(const dx of [-.864,-.288,.288,.864]){
     const p=V(x+dx,h,z+3.5*pitch+radius)
     const k=B.vertex(add(p,0,0,.0018),0x957352)
     const n=mobile?10:12
     for(let j=0;j<=n;j++){
       const a=j*twopi/n,dy=.013*Math.sin(a)
       const step=twopi/edge
       const f=Math.floor(Math.asin(Math.abs(dy)/radius)/step)*step
       const dz=radius*(1-Math.cos(f))+(Math.abs(dy)-radius*Math.sin(f))*Math.tan(f+step/2)
       const v=B.vertex(add(p,.013*Math.cos(a),dy,.0012-dz),0x392016)
       if(j>0)B.idx.push(k,v-1,v)
     }
   }
   for(const r of [-1,1]){
     const point=(height,offset)=>V(x+r*(.93-height*.575),height,z+offset)
     const band=(bottom,top,offset,depth)=>{
       const a=point(bottom,offset),b=point(top,offset)
       B.block(mix(a,b,.5),V(.049,0,0),b.clone().sub(a),V(0,0,depth),0xdcb389,cedar)
     }
     band(0,h-.027,0,.446)
     band(h+.027,.531,0,.446)
     for(const side of [-1,1]){
       const pt=(t,f,e)=>add(point(h+.027*Math.sin(t),side*(e?.223:3.5*pitch+.027*Math.cos(t))),f*.0245,0,0)
       const count=mobile?4:6
       // 同じ断面の端点を表裏と切り欠きで共有する。
       let lower
       for(let j=0;j<=count;j++){
         const t=pi*(j/count-.5)
         const u=B.vertex(pt(t,-1,0),0xd6ac80,cedar)
         B.vertex(pt(t,-1,1),0xdcb389,cedar)
         B.vertex(pt(t,1,0),0xd6ac80,cedar)
         B.vertex(pt(t,1,1),0xdcb389,cedar)
         if(!j){lower=u;continue}
         B.face(u-4,u-3,u+1,u)
         B.face(u-2,u-1,u+3,u+2)
         B.face(u-4,u,u+2,u-2)
         if(j===count)B.face(lower+1,lower+3,u+3,u+1)
       }
     }
   }
 }
 // 原寸映像14.71s。二層の通風口、木軸の根元の金属筒、押し開いた八本の骨と結び目。
 for(const [x,z]of parasols){
   B.raise(ground(x,z))
   const p=(y,r=0,t=0)=>V(x+r*Math.cos(t),y,z+r*Math.sin(t))
   B.rod(p(0),p(.013),.119,0x484649,steel,12,.115)
   B.rod(p(.01),p(.398),.031,0x917451,steel,10,.03)
   B.rod(p(.39),p(.468),.033,0xe8c38a,steel,10)
   B.rod(p(.459),p(2.938),.023,0x874427,steel,9)
   const hub=p(2.806)
   const v=(i,r,h)=>p(h,r,pi*i/4+.142)
   const rib=i=>v(i,1.533,2.279),w=i=>v(i,.367,2.707)
   for(let i=0;i<8;i++){
     const a=rib(i),b=rib(i+1),m=add(mix(a,b,.5),0,-.017,0)
     const inner=w(i),other=w(i+1),a1=add(mix(inner,other,.5),0,-.008,0)
     B.quad(inner,a,m,a1,i%2?0xf2e7d4:0xf0e5ce,canvas)
     B.quad(a1,m,b,other,i%2?0xefe4ce:0xece1c8,canvas)
     const wing=v(i,.449,2.741),next=v(i+1,.449,2.741)
     B.quad(hub,wing,add(mix(wing,next,.5),0,-.014,0),next,0xf0eadd,canvas)
     B.rod(p(2.793),add(a,0,-.018,0),.018,0x692e17,steel,5,.011)
     B.rod(p(2.102),add(mix(hub,a,.537),0,-.018,0),.0146,0x652d18,steel,5)
     B.rod(a,b,.005,0xcdbaa3,0,4)
     B.rod(add(a,0,-.031,0),a,.014,0xe1d8c2,0,5)
   }
   B.rod(p(2.064),p(2.149),.044,0x703a25,steel,9)
   B.rod(p(2.774),p(2.816),.13,0xece3d2,0,8,.037)
   B.rod(p(2.816),p(2.87),.036,0x8e4c30,steel,9,.032)
   B.rod(p(2.861),p(2.925),.052,0xb78562,steel,9,.022)
 }
 B.raise(0)
 // 手すり・柵。芝の柵は荷捌きの脇で東の扉前へ折れて切れる。
 const levelAt=(x,z)=>z>0?lane(x,z):sideLevel(z)*sideBank(x,z)
 rails(B,mobile,levelAt,(u,north)=>[
   [V(u,0,north),V(u,0,sideHigh),true],[V(u,0,sideLow),V(u,0,-27.43)]
 ])
 equipment(B,mobile,levelAt)
 // 壁の白い掲示二枚と、その東の投光器。協会138の正面寄りの画面から。図柄は判読できない。
 for(const x of [23.57,25.34]){
   B.box(x,1.5,-.825,.41,.3,.018,0xdedcd8)
   B.box(x+.02,1.49,-.814,.13,.075,.004,0x77736e)
 }
 B.box(22.43,1.72,-.8,.16,.18,.07,0x2b2320,steel)
 B.rod(V(22.38,1.65,-.74),V(22.48,1.8,-.71),.026,0xdedcd8,steel,mobile?6:9)
 B.rod(V(22.43,ground(22.43,-.75),-.75),V(22.43,1.64,-.77),.006,0x201d1c)
 // ベルトの有無は会期中に変わる。パノラマで台座が確認できる列だけを残す。
 const post=(x,z,y=0)=>{
   const p=V(x,y,z)
   if(z>0&&z<.159&&x<0){
     // 出隅の一脚だけは、平場と緩い下りの境界をまたぐ。底の扇を境界上で割る。
     const a=Math.acos(z/.159),angles=[a,twopi-a,...Array.from({length:10},(_,i)=>twopi*i/10)].sort((a,b)=>a-b)
     const start=B.vertex(V(x,floor,0),black,steel)
     B.vertex(lift(p,.057),black,steel)
     for(const [i,t]of angles.entries()){
       const v=z-.159*Math.cos(t)
       B.vertex(V(x+.159*Math.sin(t),sideLevel(v),v),black,steel)
       B.vertex(add(p,.082*Math.sin(t),.057,-.082*Math.cos(t)),black,steel)
       const j=start+2+i*2,k=start+2+(i+1)%angles.length*2
       B.face(j,k,k+1,j+1)
       B.idx.push(start,k,j,start+1,j+1,k+1)
     }
   }else B.rod(p,lift(p,.057),.159,black,steel,10,.082)
   B.rod(lift(p,.057),lift(p,.858),.023,silver,steel)
   B.rod(lift(p,.806),lift(p,.918),.052,black,steel,9)
   B.rod(lift(p,.918),lift(p,.936),.053,0x363639,steel,9,.026)
   B.rod(lift(p,.792),lift(p,.808),.035,0x29282b,steel,8)
   B.rod(lift(p,.045),lift(p,.083),.039,0x353439,steel,8,.027)
 }
 for(const [x,z]of westPosts)post(x,z,ground(x,z))
 for(const [x,z] of queuePosts)post(x,z,ground(x,z))
 for(const z of [-3.03,-5.72,-8.08,-9.39])post(-1.6,z,sideLevel(z))
 const tip=([x,z])=>V(x,(x<0?levelAt(x,z):ground(x,z))+.863,z)
 for(const [x,z]of beltLine.slice(1))post(x,z,levelAt(x,z))
 for(const [x,z]of rampBelt)post(x,z,ground(x,z))
 // 段の右の袖の足元に、帯を外した柱が一本置かれている。
 post(6.42,1.42,ground(6.42,1.42))
 for(const line of belts)for(let i=1;i<line.length;i++){
   const start=tip(line[i-1]),end=tip(line[i]),d=end.clone().sub(start)
   B.block(mix(start,end,.5),d,V(0,.05,0),V(-d.z,0,d.x).setLength(.004),0xf2ae1a)
 }
}
// 2025/3/27発表 p.3 と会期中の棚（69.67秒）。四角錐台の裾、菱の二重枠、山形の吊り手。
// 中心を原点とした一灯の形状だけを棚・手持ちで共有する。寸法は映像比による近似。
function lantern(B,mobile){
 const copper=0xd75a2d,lip=0x97381b,frame=0x762814,handle=0x4a3a31
 const pt=(i,r,y)=>V(r*Math.cos(i*pi/2+pi*.25),y,r*Math.sin(i*pi/2+pi*.25))
 const band=(y,h,r,t,col,k=casework)=>{
   for(let i=0;i<4;i++)B.quad(pt(i,r,y),pt(i+1,r,y),pt(i+1,t,h),pt(i,t,h),col,k)
 }
 const cap=(r,y,col)=>B.quad(pt(0,r,y),pt(1,r,y),pt(2,r,y),pt(3,r,y),col,casework)
 cap(.091,0,lip)
 band(0,.005,.091,.092,lip)
 band(.005,.048,.092,.084,copper)
 cap(.084,.048,lip)
 band(.048,.198,.078,.078,0xffbd70,ember)
 band(.198,.206,.095,.095,lip)
 cap(.095,.198,lip)
 band(.206,.22,.095,.082,copper)
 band(.22,.233,.082,.061,0xc6572e)
 band(.233,.246,.061,.054,0xba4c27)
 band(.246,.253,.054,.047,copper)
 band(.253,.28,.047,.047,lip)
 band(.28,.294,.047,.009,0xc55a34)
 cap(.009,.294,lip)
 // 手元に向く面に並ぶスリット。365.48秒と枝に掛けた実機の近景。
 for(let i=-2;i<=2;i++){
   const z=i*.006
   B.box(-.03332,.2665,z,.0012,.024,.0029,0x100909,casework)
   const len=.0095-.0025*Math.abs(i)
   B.rod(V(-.0334,.255,z),V(-.034-len*.61,.255-len,z),.00143,0x130a08,casework,4)
 }
 // 実機は裾の一面に黒い窓。商品見本にはセンサーの動作を持たせない。
 const a=V(.061,.025,0),n=V(.99,.133,0)
 B.rod(a,a.clone().addScaledVector(n,.003),.0072,0x502819,casework,9)
 B.rod(a.clone().addScaledVector(n,.003),a.clone().addScaledVector(n,.0039),.0054,0x08090c,casework,9)
 for(let i=0;i<4;i++){
   const at=(u,h,r=.084)=>mix(pt(i,r,h),pt(i+1,r,h),u)
   B.rod(at(0,.047),at(0,.2),.0064,frame,casework,4)
   // 上下の外桟は柱の中点を挟む。内桟が中点で合流し、頂点で縦桟につながる。
   const out=at(.5,0,.092).sub(at(.5,0))
   const span=at(1,0).sub(at(0,0))
   const end=.005/span.length()
   for(const sign of [-1,1]){
     for(const inset of [0,.024]){
       const h=.123+sign*(.0715-inset)
       for(const side of [end,1-end]){
         const a=at(side,.123+sign*(.024-inset)),b=at(.5,h)
         const along=b.clone().sub(a)
         const across=along.clone().cross(out).normalize().multiplyScalar(.0072)
         B.block(mix(a,b,.5),along,across,out,frame,casework)
       }
     }
     B.block(at(.5,.123+sign*.06125),span.clone().setLength(.0066),V(0,.0285,0),out.clone().multiplyScalar(1.1),frame,casework)
   }
 }
 // 支軸は上部の対向二面、弧の中央は枝を掛けるため高い。写真による近似形状。
 const path=[[.041,.266],[.042,.28],[.062,.302],[.071,.324],[.072,.352],[.068,.364],[.059,.372],[.039,.375],[.019,.375],[.009,.384],[0,.385]]
 for(const side of [-1,1]){
   const p=([r,y])=>V(0,y,side*r)
   for(let i=1;i<path.length;i++){
     const a=p(path[i-1]),b=p(path[i])
     const t=b.clone().sub(a).normalize()
     B.rod(a.addScaledVector(t,-.00132),b.addScaledVector(t,.00132),.0076,handle,casework,mobile?5:8)
   }
   B.rod(V(0,.266,side*.032),V(0,.266,side*.043),.0096,handle,casework,9)
   B.rod(V(0,.266,side*.043),V(0,.266,side*.0445),.0052,0x5b483e,casework,7)
 }
}
const lampCount=9,lampSpacing=.224
function shelfLamps(root,mat,mobile,interior){
 const b=batch()
 lantern(b,mobile)
 const hand=b.finish(root,'住友館　手持ちランタン',mat)
 hand.visible=false
 const stock=new T.InstancedMesh(hand.geometry,mat,2*lampCount)
 stock.name='住友館　棚のランタン'
 const put=(i,x,y,z)=>stock.setMatrixAt(i,new T.Matrix4().makeRotationY(pi*.25).setPosition(x,y,z))
 for(let i=0;i<stock.count;i++)put(i,14.603,i<lampCount?.796:1.359,-3.641+(i%lampCount-4)*lampSpacing)
 stock.computeBoundingSphere()
 root.add(stock)
 const glow=mat.uniforms.handLight.value
 const locator=new T.Raycaster(),direction=V()
 let taken=-1,view
 function take(camera,pointer){
   if(taken>=0||!stock.visible)return false
   // 棚の正面、受け渡し範囲内だけ。奥の岩や横壁を通した選択を許さない。
   const x=U(camera.position.x,camera.position.z),z=W(camera.position.x,camera.position.z)
   if(x<11.32||x>14.21||z< -4.56||z> -2.747||camera.position.y>2.1)return false
   locator.setFromCamera(pointer,camera)
   const hit=locator.intersectObject(stock,false)[0]
   if(!hit)return false
   view=camera
   taken=hit.instanceId
   mat.uniforms.vacancy.value=taken
   const last=--stock.count
   if(taken!==last){
     const m=new T.Matrix4()
     stock.getMatrixAt(last,m)
     stock.setMatrixAt(taken,m)
     stock.instanceMatrix.needsUpdate=true
   }
   return true
 }
 function move(x,z){
   const camera=view
   if(taken<0)return
   const path=interior()
   // 棚へ戻すのは館の外や退場側へ出た時だけ。歩ける縁の際で視点が揺れても手元の灯りを失わない。
   const deep=!!camera&&!!path?.within(x,-z,camera.position.y)
   if(deep&&path.deposited()){hand.visible=false;glow.w=0;return}
   if(!camera||!deep&&!beforeForest(x,-z)&&(x<7.55||x>16.8||z> -2.5||z< -20.3||camera.position.y>3)){
     put(taken,14.603,taken<lampCount?.796:1.359,-3.641+(taken%lampCount-4)*lampSpacing)
     stock.count=2*lampCount
     stock.instanceMatrix.needsUpdate=true
     hand.visible=false
     view=undefined; taken=-1;mat.uniforms.vacancy.value=-1
     glow.w=0
     return
   }
   camera.getWorldDirection(direction)
   const norm=Math.max(.01,Math.hypot(direction.x,direction.z))
   const dx=(c*direction.x-s*direction.z)/norm,dz=(s*direction.x+c*direction.z)/norm
   // 取っ手は手元の高さに固定。壁・岩・棚の内側へ入り込まない範囲で手前へ寄せる。
   let stride=1,u=x,v=z
   for(let i=0;i<6;i++){
     u=x+(.42*dx-.21*dz)*stride
     v=z+(.42*dz+.21*dx)*stride
     if(v> -4.61&&v< -2.71&&u<14.24&&u>7.65)break
     if(v<=-4.34&&v> -20.3&&inGrove(u,v))break
     if(deep&&path.walk(u,-v,camera.position.y)!==undefined)break
     stride*=.62
   }
   if(!deep&&z< -10.38&&!inGrove(u,v)){u=x;v=z}
   // 段では目の高さがなめらかに上下する。足元の踏面との差が歩調の揺れを超える分だけ手元も合わせる。
   const base=path?.floor(x,-z,camera.position.y)??height(x,z)??floor,rise=camera.position.y-1.67-base
   hand.position.set(u,base+rise-clamp(rise,-.03,.03)+.666,v)
   hand.rotation.y=Math.atan2(-dz,dx)
   hand.visible=true
   glow.set(u,hand.position.y+.123,v,1)
 }
 return {stock,hand,take,move,held:()=>taken>=0,giveBack(){view=undefined;move(0,0)},dispose(){
   glow.w=0;mat.uniforms.vacancy.value=-1
   stock.removeFromParent();hand.removeFromParent()
   stock.dispose();hand.geometry.dispose()
 }}
}
const entryEnd=14.91
// 歩道からは二枚が開いた会期の入場時。入場後の閉まり方を読売新聞9月26日撮影の31〜35秒から近似。
// 開閉係は描かない。逆向きでも扉の掃く範囲へ来る前に空ける。
function entryMovement(uniform){
 let last=-1,state=0,lastZ=0,lastX=-1
 return (x,y,z,now)=>{
   const dt=last<0?0:clamp((now-last)/1000,0,.12)
   const inner=y<4&&x>8.35&&z< -1.9&&z> -11.5
   if(last<0||Math.hypot(x-lastX,z-lastZ)>3.5)state=inner&&x>9.8?1:0
   else if(inner&&x>8.65)state=Math.min(1,state+dt/2.14)
   else if(!inner)state=Math.max(0,state-dt/1.45)
   state=Math.min(state,clamp((x-8.12)/1.96,0,1))
   if(y>5||z>-.25||z< -14)state=0
   last=now;lastX=x;lastZ=z
   const turn=p=>{const t=clamp(p,0,1);return t*(2-t)*pi*.5}
   const a=turn((state-.082)/.918),b=turn(state/.921)
   uniform.set(Math.cos(a),Math.sin(a),Math.cos(b),-Math.sin(b))
 }
}
function entryDoor(B){
 // 読売9月26日 29.56〜35.17秒、B0_XNAntPuc 8.14〜9.91秒、06OC95894Eの入口の反射。
 // 把手4本、中央2本の丁番と戸当たりを別々に計測。扉の外面は床から約2.95mまで。
 const plane=7.54,head=2.721
 for(const [a,b]of [[-5.482,-5.362],[-3.742,-3.56],[-1.94,-1.722]]){
   B.box(7.595,1.213,(a+b)*.5,.154,3.012,b-a,0x262329,lobby)
 }
 B.box(7.587,head-.026,-3.651,.146,.052,3.456,0x1b191b,lobby)
 for(const z of [-4.552,-2.75]){
   B.box(7.573,2.673,z,.092,.028,1.606,0x4b4140,steel)
   B.box(7.531,2.663,z,.014,.019,1.584,0x262324,lobby)
   B.box(7.581,2.649,z,.18,.024,.039,0x383536,steel)
   B.box(7.469,2.632,z,.212,.013,.018,0x322a2a,steel)
   B.rod(V(7.368,2.62,z),V(7.368,2.678,z),.012,0x352824,steel,6)
 }
 // 9月2日の写真と点群の高さ番号27〜28の境。黒い扉上の横材は天井勾配で止める。
 const z0=-5.46,z1=-1.776,back=plane
 const cap=(x,z)=>frontTop(x)+(innerTop(7.58)-frontTop(7.58))*(-z-.947)/(5.47-.947)
 B.quad(V(back,head,z0),V(back,head,z1),V(back,cap(back,z1),z1),V(back,cap(back,z0),z0),0x57311e)
 let y=head
 for(const h of [.045,.105,.105,.105,.105,.105,.045,.105,.105]){
   const width=h===.045?.09:.105,x=back-width
   const high=(u,z)=>Math.min(y+h,cap(u,z))
   const l=V(x,y,z0),r=V(x,y,z1),p=V(x,high(x,z0),z0),q=V(x,high(x,z1),z1)
   const inner=a=>V(back,a===l||a===r?y:high(back,a.z),a.z)
   B.quad(l,r,q,p,0xe2b788,34,1,z1-z0,h)
   B.quad(p,q,inner(q),inner(p),0xb87548,cedar)
   B.quad(inner(l),inner(r),r,l,0xb08a66,cedar)
   B.quad(inner(l),l,p,inner(p),0xc78a5a,endgrain)
   B.quad(r,inner(r),inner(q),q,0xc6895a,endgrain)
   y+=h+.0027
 }
 // 位置を短辺の左から右へ並べる。左の一対を開いた入場時、右側も目地と左右の引手を個々に付ける。
 for(const [i,mid] of [-5.35,-3.754,-3.548,-1.952].entries()){
   const open=i<2,dir=(i&1)?-1:1
   const part=(u,y,v,du,h,dv,t,k=steel)=>{
     // 回転の軸は扉の厚みの中心より手前。閉じたときの外面は7.565m。
     v+=.048
     if(open)B.box(plane-u,y,mid+dir*v,du,h,dv,t,90+k)
     else B.box(plane+v,y,mid+dir*u,dv,h,du,t,k)
   }
   const fixed=mid-.025*dir
   B.box(7.592,1.188,fixed,.152,2.94,.036,0x39312f,steel)
   for(const y of [-.078,1.179,2.441]){
     const at=V(plane,y,mid)
     B.rod(lift(at,-.071),lift(at,.071),.014,0xb9b9b8,steel,8)
     for(const j of [-1,1])B.rod(lift(at,.069*j),lift(at,.076*j),.0145,0xa6a9ad,steel,8)
     B.box(7.517,y,fixed-dir*.003,.005,.144,.036,0x625f5f,steel)
   }
   part(.398,1.198,0,.787,2.925,.046,0x272427,lobby)
   part(.7927,1.198,0,.0024,2.925,.046,0x141414,lobby)
   // 右戸の裏面にも持ち手が重なる。31秒と39.13秒を別々の側から確認。
   for(const side of [-1,1]){
     part(.73,.726,side*.079,.022,.463,.024,0x363638)
     for(const y of [.507,.945]){
       part(.73,y,side*.049,.023,.023,.059,0x323237)
       part(.73,y,side*.025,.041,.038,.006,0x292627)
     }
   }
   // ドアの緑色の小さな印と錠のプレート。錠の下と上に留めねじ。
   part(.732,.318,-.0239,.061,.094,.0034,0x96999a)
   part(.732,.408,-.024,.046,.054,.0038,0x169979,lobby)
   part(.732,.408,-.0261,.033,.006,.001,0xa4e5d4,lobby)
   part(.732,.318,-.035,.033,.033,.021,0x636267)
   part(.732,.318,-.047,.004,.018,.003,0x202023,lobby)
   for(const h of [.282,.354])part(.732,h,-.026,.006,.006,.002,0x393634)
   part(.794,.318,0,.0014,.119,.028,0x989a9a)
   if(!open)continue
   // 銀灰色のドアクローザ。腕は開き角につれて実長を保ったまま折り畳む。
   part(.242,2.537,.048,.225,.066,.051,0x929698)
   part(.242,2.502,.048,.213,.007,.049,0x75797c)
   part(.236,2.55,.064,.029,.132,.029,0x77797d)
   for(const u of [.149,.334])part(u,2.541,.074,.009,.009,.003,0x393b3c)
   B.box(7.644,2.629,mid+dir*.314,.093,.022,.049,0x989899,steel)
   B.box(7.644,2.617,mid+dir*.314,.023,.056,.026,0x818486,steel)
   // 中間ヒンジと二本のアーム。スキン側で姿勢を決めるので箱のローカルxは軸からの距離。
   for(const [k,length,y]of [[95,.229,2.592],[96,.197,2.605]]){
     B.box(plane+length/2,y,mid,length,.011,.016,0x8f9090,k)
   }
   B.rod(V(plane,2.578,mid),V(plane,2.62,mid),.012,0xb4b1a8,98,7)
 }
 // ZpUcIeOhzq0 39.62・39.88・40.58秒。先端の光る細い縁から内側まで約2.2ピッチ。
 for(const z of [-4.552,-2.75]){
   B.box(7.537,floor+.008,z,.142,.016,1.623,0x9e978c,steel)
   B.box(7.468,floor+.0162,z,.0041,.0026,1.622,0xcfc3a9,steel)
   B.box(7.6055,floor+.0161,z,.004,.0012,1.622,0x716c62,steel)
   B.rod(V(7.523,floor+.016,z),V(7.523,floor+.0169,z),.015,0xafa999,steel,10)
   B.rod(V(7.523,floor+.0169,z),V(7.523,floor+.0171,z),.009,0x46413b,lobby,9)
 }
 // 前室が描画距離外でも奥は見通せない。
 B.box(15.195,1.331,-3.488,.05,3.27,2.663,black,lobby)
}
// 正面と斜めの2枚の館内写真、9月26日の360度を下に向けた壁際の計測。角は2つ目の光の約0.6m手前。
const muralAxis=V(.83487043,0,.55044651),muralOut=V(-.55044651,0,.83487043)
const wallTurn=V(11.006,floor+.0135,-4.8345)
const wallHeel=wallTurn.clone().addScaledVector(muralAxis,-3.016)
function muralBoundary(x){
 if(x<wallHeel.x)return -5.39+(wallHeel.z+5.39)*clamp((x-7.57)/(wallHeel.x-7.57),0,1)
 return wallTurn.z+Math.min(x-wallTurn.x,0)*muralAxis.z/muralAxis.x
}
function vestibule(B,mobile){
 const e=V(7.57,wallTurn.y,-5.39),b=wallHeel,p=wallTurn,c=V(12.7815,wallTurn.y,p.z)
 const other=-2.5115,top=2.213
 // 動線の左だけが膨らみ、壁画の先で折れ直す。裏側に重複した旧い直線壁を残さない。
 const surf=(a,b)=>{
   const high=o=>o.clone().setY(top+.007)
   B.quad(a,b,high(b),high(a),black,21,1)
   const q=b.clone().sub(a),inward=q.clone().cross(Y).normalize()
   const o=mix(a,b,.5).addScaledVector(inward,.0048);o.y+=.026
   B.block(o,q,V(0,.052,0),inward.multiplyScalar(.0098),0x111013,lobby,1)
 }
 surf(e,b);surf(b,p);surf(p,c)
 // 敷居から棚まで連続する床。壁の折れに合わせて張り出し、中央の長方形と同一平面に重ねない。
 B.box(11.245,floor+.007,-3.60925,7.419,.013,2.4475,0xaaa197,21)
 const left=(x,z)=>V(x,wallTurn.y,z)
 const cut=z=>left(p.x+(z-p.z)*muralAxis.x/muralAxis.z,z)
 const start=left(7.5355,-4.833),end=left(p.x,-4.833)
 B.quad(start,end,b,e,0xaaa197,21,1)
 // 見上げの戸先にはクローザーの上の空間が残る。最初の灯りの前で天井を落とす。
 const step=8.132,edge=V(step,2.2125,muralBoundary(step))
 const ledge=a=>a.clone().setY(2.675),face=a=>a.clone().setY(2.2125)
 const edgeR=V(step,2.2125,other),cornerR=V(7.553,2.2125,other)
 B.quad(face(e),edge,ledge(edge),ledge(e),black,21,1)
 B.quad(ledge(e),ledge(edge),ledge(edgeR),ledge(cornerR),black,21,1)
 B.quad(edge,edgeR,ledge(edgeR),ledge(edge),black,21,1)
 B.quad(cornerR,edgeR,ledge(edgeR),ledge(cornerR),black,21,1)
 B.box(7.764,1.186,-2.193,.011,3.027,.669,black,lobby)
 B.box(7.686,1.183,-1.992,.179,3.022,.122,black,lobby)
 B.box(7.68,2.668,-2.223,.18,.092,.61,black,lobby)
 B.box(11.5115,2.287,-3.668,6.759,.149,2.68,black,21)
 const ceiling=cut(-5.008).setY(2.2125)
 B.quad(V(step,2.2125,-5.008),edge,highEdge(b),ceiling,black,21,1)
 function highEdge(a){return a.clone().setY(2.2125)}
 B.box(11.2,.973,-2.451,7.406,2.59,.121,black,21)
 // 低位置の矩形。43.32秒の右壁と、9月の同じ面の表示位置から。機能・型番は特定しない。
 B.box(11.21,wallTurn.y+.026,other-.005,7.272,.052,.01,0x111013,lobby)
 for(const x of [9.762,13.670]){
   B.box(x,.018,other-.002,.201,.092,.004,0x100f10,lobby)
   B.box(x,.019,other-.005,.177,.074,.003,0x282426,lobby)
   B.box(x,.049,other-.007,.167,.006,.002,0x171617,lobby)
 }
 B.box(entryEnd,.986,-3.608,.113,2.643,2.45,black,lobby)
 // 床の光の並びから中心を推定。点灯面は器具に接続する。
 for(const x of [9.49,11.616,13.516]){
   B.box(x,2.196,-3.65,.132,.043,.132,0x24252a,21)
   B.rod(V(x,2.175,-3.65),V(x,2.162,-3.65),.049,0x63544b,21,10)
   B.rod(V(x,2.162,-3.65),V(x,2.157,-3.65),.039,0xffecce,lamp,10,.039,1.25)
 }
 // 1049a・ZpUcIeOhzq0 60.84、67.23、69.67秒。奥の黒い立上りと天板。
 // 4Kの63.10・67.23・69.67秒。青灰の壁に、奥へくぼんだ口が上下に二つ並ぶ。口の上縁だけに明るい木の見付が付き、間は同じ壁の色の帯になる。
 // 上下の口の間隔は灯体の高さ0.294mとの比から0.14m、口の高さは0.42m。
 {
   const x=14.41,rear=14.8,l=-4.695,r=-2.587,face=0x474a50
   const wall=(y,h,a,b)=>B.quad(V(x,y,a),V(x,y,b),V(x,h,b),V(x,h,a),face,casework)
   const bays=[[.7955,1.2185],[1.3585,1.7815]]
   wall(floor,bays[0][0],-4.89,-2.4);wall(bays[0][1],bays[1][0],-4.89,-2.4);wall(bays[1][1],2.24,-4.89,-2.4)
   for(const [y,h] of bays){
     wall(y,h,-4.89,l);wall(y,h,r,-2.4)
     B.quad(V(rear,y,l),V(rear,y,r),V(rear,h,r),V(rear,h,l),0x5a4a42,casework)
     B.quad(V(x,y,l),V(x,y,r),V(rear,y,r),V(rear,y,l),0x7a5a48,casework)
     B.quad(V(x,h,l),V(x,h,r),V(rear,h,r),V(rear,h,l),0x4c3f39,casework)
     for(const z of [l,r])B.quad(V(x,y,z),V(rear,y,z),V(rear,h,z),V(x,h,z),0x6b5145,casework)
     B.box(x-.004,h+.008,-3.641,.014,.022,r-l+.03,0xa98465,casework)
     B.box(x-.003,y-.006,-3.641,.01,.013,r-l+.02,0x6a4738,casework)
   }
 }
}

// 森の材質は入室時のみ作り、館内を離れると形状と一緒に破棄する。
// 実写の時点を指定して比較する。映像・写真・音源の読み込みや自動ループはしない。
function groveMaterial(shared,shift,ridge){
 const head=`
 varying vec3 q,pig,turned;
 varying vec2 data,tc;
 `
 return new T.ShaderMaterial({
   side:T.DoubleSide,vertexColors:true,
   uniforms:{captureFloor:shared.captureFloor,hand:shared.handLight,approach:{value:0},phase:shared.forestTime,lampCue:shared.forestLamp,shift:{value:shift},eye:{value:new T.Vector3()},ridge:{value:ridge}},
   vertexShader:head+`
   attribute vec2 style;
   void main(){
     q=position;tc=uv;pig=color;data=style;turned=normal;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:head+`
   uniform vec4 hand;
   uniform float approach,phase,shift,captureFloor;
   uniform vec2 lampCue;
   uniform vec3 eye;
   uniform vec3 ridge[10];
   float square(float a){return a*a;}
   float peak(vec3 d){return exp(-dot(d,d));}
   float hash(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
   }
   float g(vec2 p){
     vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   // 光軸と視線の最短距離。前景の岩や葉で視線を打ち切る。
   float plume(vec3 view,float depth,vec3 origin,vec3 dir){
     vec3 w=origin-eye;
     float b=dot(dir,view),e=dot(dir,w),a=dot(view,w);
     float h=clamp((b*a-e)/max(.001,1.-b*b),0.,4.26);
     float t=clamp(a+b*h,0.,depth);
     h=clamp(b*t-e,0.,4.26);
     vec3 delta=w+dir*h-view*t;
     float r=.064+h*.112;
     return peak(delta/r)*smoothstep(.0,.54,t)*smoothstep(.0,.56,depth-t+.057)*(1.-smoothstep(3.32,4.26,h));
   }
   // 白い光点と落ちる円の見え方のみ。大きな円を実物の水粒と混同しない。
   float field(vec2 uv,float t,float speed,float width,float rate){
     vec2 c=uv+vec2(0.,t*speed);
     vec2 i=floor(c),o=fract(c)-.5;
     float h=hash(i+2.31);
     o+=vec2(h-.5,hash(i+7.16)-.5)*.49;
     float d=length(o),r=width*(.53+.42*h);
     float aa=clamp(max(length(dFdx(uv)),length(dFdy(uv)))*.53,.001,.36);
     return (1.-smoothstep(r-aa,r+aa,d))*step(hash(i+12.3),rate)*min(1.,r/aa);
   }
   void main(){
     if(q.y<captureFloor)discard;
     float k=floor(data.x+.5);
     vec3 n=normalize(cross(dFdx(q),dFdy(q))),ray=q-eye;
     // 岩と根と幹は頂点で均した向きへ寄せ、面の折れ目を陰影に出さない。輪郭と当たりの形は変わらない。
     float roundness=.86*smoothstep(.2,.7,dot(turned,turned))*(1.-smoothstep(.9,.96,abs(n.y)));
     if(roundness>0.)n=normalize(mix(n,normalize(turned)*(dot(turned,n)<0.?-1.:1.),roundness));
     float depth=max(.0001,length(ray));
     ray/=depth;
     float t=approach>0.?0.:max(phase,0.);
     float lift=step(878.,t),show=step(.01,t)-lift,white=smoothstep(786.,792.,t),green=smoothstep(795.,800.,t)*(1.-smoothstep(812.,817.,t));
     float blue=smoothstep(812.,819.,t),drip=smoothstep(830.,832.,t);
     float clear=smoothstep(878.15,879.16,t);
     float arrival=1.-show-lift*(1.-clear);
     if(lift>.5){green=0.;blue=0.;}
     vec2 uv=q.xz+q.y*vec2(.55,.32);
     float cloud=g(uv*2.8),pore=g(uv*25.);
     float near=peak((q-vec3(12.95,.939,-9.25))*vec3(1.39,.97,1.13));
     float far=peak((q-vec3(14.13,.941,-10.784))*vec3(1.79,.726,1.447));
     float bank=peak((q-vec3(11.06,.557,-8.37))*vec3(.91,.911,1.17));
     float leaflight=peak((q-vec3(14.584,1.28,-6.904))*vec3(1.677,1.071,1.32));
     float edge=peak((q-vec3(14.909,-.208,-9.087))*vec3(3.,3.98,4.8))+peak((q-vec3(15.377,-.208,-12.18))*vec3(3.,3.98,4.8));
     float angle=.43+.26*max(.0,n.y)+.31*max(.0,dot(n,vec3(.51,.786,.34)));
     vec3 lamps=vec3(1.,.795,.483)*(near+far*1.65)*(.97+.216*pore)+vec3(.776,.946,.99)*bank+vec3(.631,.738,.445)*leaflight;
     float w=clamp((.33+.68*cloud)*angle,.11,1.);
     vec3 l=vec3(.173,.22,.19)*angle+lamps*w;
     l+=vec3(1.62,.955,.488)*edge;
     vec3 col=pig*data.y*(.89+.23*pore);
     if(k==8.){
       float veins=g(uv*vec2(5.5,8.)+q.y*3.71);
       col*=.868+.232*veins+.086*g(uv*112.);
       l+=vec3(.236,.264,.227)*angle*(1.-smoothstep(.96,1.89,q.y));
     }else if(k==9.){
       l*=.96+.47*angle;
       l+=vec3(.18,.298,.111)*(.21+max(.0,n.y))+.301*leaflight;
     }else if(k==26.){
       vec2 grain=vec2(tc.x*28.+1.49*sin(tc.y*3.+tc.x*13.),tc.y*1.91);
       float r=g(grain)+.36*g(grain*4.1);
       col*=.768+.422*r+.14*pore;
       l+=vec3(.128,.144,.119)*smoothstep(.39,.763,r);
       l*=1.-.54*smoothstep(1.06,1.78,q.y)*(1.-far);
     }else if(k==27.){
       float side=smoothstep(14.83,15.13,q.x);
       vec3 ref=reflect(ray,n);
       // 1049c。右壁に照り返す路肩の二灯。視線を床面へ反射し、縦にぼかす。
       if(side>0.&&ref.y<-.001&&q.y>-.278&&q.z< -7.){
         vec2 h=q.xz+ref.xz*((q.y+.2775)/-ref.y);
         vec2 a=h-vec2(14.909,-9.087),b=h-vec2(15.377,-12.18);
         float warm=exp(-square(a.x*1.73)-square(a.y*2.319))+.937*exp(-square(b.x*.963)-square(b.y*1.402));
         float spread=exp(-square(a.x*1.26)-square(a.y*.61))+.786*exp(-square(b.x*1.03)-square(b.y*.61));
         float fade=(1.-smoothstep(.243,.921,q.y))*smoothstep(.06,.245,-ref.y);
         // 002 右壁の二灯。1049cの斜めの反射は残し、見下ろす方向では
         // 足元の光を拡散。器具本体、床、影、手持ちの光には掛けない。
         float cosine=abs(dot(n,ray));
         float front=smoothstep(.45,.71,cosine);
         float oblique=(1.-smoothstep(.212,.59,cosine))*(1.-smoothstep(.448,.795,-ref.y));
         float band=smoothstep(9.62,10.73,-q.z);
         float fall=(.19+.77*band)*(1.-.86*front)*(1.-smoothstep(.29,.84,q.y)*(.38+.50*front));
         float matte=arrival*(1.-oblique);
         float curb=exp(-square((q.z+10.69)*.98)-square((q.y-.27)*1.715));
         float wrap=smoothstep(.022,.168,-ref.y)*(1.-smoothstep(.78,1.21,q.y))*smoothstep(7.8,8.8,-q.z);
         vec3 tint=mix(vec3(1.,.783,.706),vec3(.777,.846,.873)*fall,matte);
         // 手前の小灯が壁に映る時、像の上下が弱く広がる。床と発光面には加算しない。
         float lobe=exp(-square((q.y-.30)*4.48)-square((q.z+9.02)*1.22));
         float soft=arrival*side*oblique*smoothstep(.049,.198,-ref.y);
         l+=soft*lobe*vec3(.797,.861,.432)*(1.-.862*smoothstep(.067,.62,warm))*(.87+.216*cloud);
         fade*=1.-.058*soft;
         l+=side*(.86+.214*cloud)*(fade*tint*(2.73*warm+1.429*spread)
             +matte*wrap*vec3(.923,1.,1.038)*(.13+curb*(1.15-.27*front)));
       }
       l+=vec3(.415,.396,.246)*leaflight;
     }else if(k==28.){
       vec2 p=q.xz+.117*vec2(g(uv*2.),g(uv*3.53));
       float mask=g(p*5.81)+.29*g(p*11.07)+.143*g(p*16.4);
       float fleck=smoothstep(.574,.877,mask);
       float lit=peak((q-vec3(13.86,-.273,-8.315))*vec3(.856,2.,1.697))+peak((q-vec3(14.628,-.271,-10.486))*vec3(1.31,2.,1.806));
       float cold=peak((q-vec3(11.889,-.271,-7.679))*vec3(.815,2.,1.269));
       l=vec3(.45,.403,.413)*(.92+.087*cloud)+vec3(.887,.703,.576)*lit*fleck;
       l+=vec3(.38,.548,.893)*cold+vec3(1.441,.85,.495)*edge;
       col*=.986+.038*g(q.xz*196.);
     }else if(k==29.){
       l=vec3(.426,.483,.448)*(.719+.241*cloud)*(1.-.813*smoothstep(1.34,2.84,q.y));
     }else if(k==31.||k==33.)l=vec3(.222);
     if((k==29.||k==31.)&&q.x<12.14&&q.z< -6.4){
       // 岩上の散乱光が暗幕と背面の境で途切れないよう両面の明度をそろえる。
       float spill=peak((q-vec3(10.142,1.542,-8.955))*vec3(1.124,1.617,.873));
       l+=vec3(.647,.742,.771)*spill*(1.-smoothstep(11.86,12.14,q.x));
     }
     if(q.x<12.803&&q.z< -6.14&&q.z> -9.76&&(k==8.||k==9.)){
       // 1049c 左奥の青白い光は、路面から葉と岩の縁にも回る。
       float bankLight=peak((q-vec3(11.367,.421,-7.833))*vec3(1.139,1.737,1.131));
       float rimLight=peak((q-vec3(11.278,-.133,-7.59))*vec3(1.99,4.39,1.763));
       l+=vec3(.641,.764,1.029)*(bankLight+1.27*rimLight)*(.48+.794*cloud+.11*pore);
     }
     if(q.z> -7.83&&q.z< -4.77&&(k==8.||k==9.||k==27.)){
       float mouth=peak((q-vec3(14.69,1.13,-5.398))*vec3(1.6,.873,1.592));
       float lintel=peak((q-vec3(13.88,2.069,-5.674))*vec3(.973,3.14,2.467));
       float face=(1.-smoothstep(7.416,7.83,-q.z))*peak((q-vec3(14.658,.835,-7.07))*vec3(2.44,.778,1.521));
       float grain=.798+.183*cloud+.139*pore;
       l+=grain*(vec3(.795,.583,.483)*mouth+vec3(.779,.677,.472)*lintel);
       l+=grain*vec3(.38,.371,.306)*peak((q-vec3(12.977,1.427,-5.304))*vec3(3.,1.57,2.16));
       if(k==8.)l+=vec3(.684,.762,1.108)*face*(.91+.23*abs(n.x))*(.88+.236*cloud);
     }
     if(q.z< -12.4){
       float bush=peak((q-vec3(13.89,.91,-15.11))*vec3(1.03,.637,1.366));
       float crest=peak((q-vec3(13.97,1.58,-18.452))*vec3(1.37,1.117,.685));
       float crosslight=peak((q-vec3(14.88,-.28,-14.763))*vec3(1.,3.,.68));
       float pattern=smoothstep(.333,.645,g(q.xz*3.62+q.yy*3.38)+.227*cloud);
       vec3 spill=vec3(1.,.484,.235)*(
          peak((q-vec3(14.347,-.232,-18.73))*vec3(2.64,9.,11.))+
          peak((q-vec3(10.521,.723,-14.069))*vec3(3.577,6.,3.)) );
       if(k==32.){
         float h=clamp((14.11-q.x)*.292,0.,1.);
         // 読売新聞121.29〜123.85秒。上から二本目が暗く、中ほどの明部は右へ寄る。
         float along=.98625*(13.91-q.x)+.16524*(q.z+14.065);
         float across=.16524*(13.91-q.x)-.98625*(q.z+14.065);
         float d=across-.12*smoothstep(.72,2.46,along);
         float band=.224+1.176*exp(-square((along-2.247)*1.58));
         l=vec3(.157,.146,.129)+vec3(1.156,.697,.512)*exp(-d*d*5.81)*h*band*abs(n.y)*(.228+.054*pore+.881*step(.99,data.y));
         // 灯の左下に見える暖色の帯。踏板と蹴上げで明るさを分ける。
         float top=peak((q-vec3(10.493,.682,-13.82))*vec3(8.13,13.,4.57));
         l+=vec3(2.038,1.182,.828)*top*(.17+.83*abs(n.y));
         l+=vec3(.67,.652,.501)*bush+vec3(.18,.177,.138)*(1.-h)*smoothstep(13.4,14.,q.x);
       }else if(k==28.){
         l*=1.-.628*smoothstep(12.4,13.7,-q.z);
         l+=vec3(1.35,1.12,.957)*crosslight*pattern;
         l+=vec3(.863,.769,.578)*pattern*peak((q-vec3(14.611,-.28,-16.82))*vec3(1.714,2.,.799));
       }else if(k==8.||k==9.||k==26.){
         l*=1.-.59*smoothstep(12.6,13.1,-q.z);
         l+=vec3(1.024,1.288,.751)*(bush+crest*1.15)*(.443+.973*pattern);
         if(k==8.){
           float grain=g(uv*7.2)+.31*g(uv*18.);
           float seam=abs(q.y-2.02+.16*(q.x-13.7)+.076*grain);
           float slant=abs((q.x-13.414)-.53*(q.y-2.115)-.088*grain);
           float line=max(exp(-seam*52.),exp(-slant*49.)*smoothstep(1.74,2.261,q.y));
           col*=.834+.165*grain+.079*pore-.638*line;
           l*=1.-.66*smoothstep(1.32,2.49,q.y);
         }
         if(k==9.)l*=.64;
         if(q.z> -15.1&&q.x<14.5){
           // 左側の暗い緑、岩の肩から続く上段右の側面。時系列の異なる霧は加えない。
           float left=peak((q-vec3(13.623,1.09,-13.251))*vec3(1.014,.913,2.491));
           float turn=peak((q-vec3(13.362,.416,-14.716))*vec3(1.858,.911,2.717));
           l+=vec3(.236,.315,.189)*left*(.73+.384*cloud);
           l+=vec3(.242,.286,.192)*turn*(.63+.583*pattern);
           if(k==9.&&q.y>3.21){
             float tip=peak((q-vec3(10.376,3.725,-14.022))*vec3(6.166,6.811,6.44));
             l+=vec3(.19,.16,.11)+vec3(3.115,2.919,1.919)*tip*(.32+.91*abs(n.y))*(.32+.952*pattern);
           }
         }
         if(q.z< -17.241&&q.x<13.796){
           float litEdge=peak((q-vec3(13.493,1.492,-17.907))*vec3(3.7,2.331,2.47));
           float mottling=g(q.yz*11.7+q.xx*13.54);
           if(k==8.){
             float edgeGrain=g(q.yz*43.7+q.xx*39.66);
             col*=.657+.431*mottling+.347*edgeGrain;
             l*=.581+.229*pore;
           }
           if(k==9.)l+=vec3(2.43,2.637,2.35)*litEdge*(.172+smoothstep(.42,.759,mottling))*(.056+.944*abs(n.y));
         }
         if((k==9.||k==26.)&&q.z< -18.23){
           float rear=peak((q-vec3(13.361,1.719,-19.611))*vec3(.997,1.117,1.317));
           float side=peak((q-vec3(13.687,.817,-19.927))*vec3(2.41,1.77,1.16));
           float flecks=smoothstep(.34,.673,g(uv*9.31)+.234*cloud);
           if(k==26.)l*=1.-.787*rear;
           else l+=vec3(1.31,1.297,1.261)*(.191+1.751*flecks)*(rear+side)*(.127+.841*abs(n.y));
         }
         l+=vec3(.819,.89,.673)*peak((q-vec3(14.15,.056,-19.652))*vec3(1.713,1.553,1.255));
         l+=vec3(.257,.425,.212)*peak((q-vec3(14.633,-.026,-18.591))*vec3(1.95,1.867,1.172));
       }
       l+=spill*(k==28.?2.3:.634);
     }
     if(q.x<9.611&&q.y>1.86&&q.z< -11.671&&(k==9.||k==26.)){
       // 同じ緑でも、上は黄緑、低い細枝は白寄り。霧の出入りや点滅は決めない。
       float high=peak((q-vec3(8.114,3.41,-12.349))*vec3(3.61,5.437,4.471));
       float low=peak((q-vec3(8.709,2.54,-12.974))*vec3(3.44,4.142,3.508));
       float stem=peak((q-vec3(8.5,2.79,-12.987))*vec3(3.,2.638,8.));
       l=vec3(.023)+(.474+.686*abs(n.y)+.291*pore)*(vec3(1.211,1.232,.883)*high+vec3(1.534,1.481,1.441)*low);
       if(k==26.)l=.34*l+vec3(.743,.748,.702)*stem;
     }
     // 読売の見下ろし。岩をかすめて奥へ伸びる光と、左側だけに回る木漏れ日。
     if(q.x>12.68&&q.x<15.38&&q.z< -9.12&&q.z> -16.18&&q.y<1.54){
       float side=smoothstep(12.68,13.61,q.x)*(1.-smoothstep(14.64,15.38,q.x));
       float fade=side*smoothstep(9.12,9.87,-q.z)*(1.-smoothstep(15.26,16.18,-q.z));
       float down=1.-smoothstep(.63,1.54,q.y);
       float dapple=peak((q-vec3(14.523,.01,-12.391))*vec3(2.37,1.21,1.269));
       if(k==28.){
         float z=-13.237-q.z;
         float a=(q.x-14.235-.112*z)/(.066+.457*clamp(z,0.,.67));
         float fan=exp(-a*a-2.43*max(z-.22,0.))*smoothstep(.016,.176,z);
         // 木漏れ日で橙の光が白くならないよう、岩際の地色と光の筋を分ける。
         float rim=fade*(1.-smoothstep(14.44,14.94,q.x));
         float s=g(q.xz*4.27)+.326*g(q.xz*9.4);
         float leaf=smoothstep(.366,.772,s);
         l=mix(l,vec3(.958,1.025,1.012)*mix(l,vec3(dot(l,vec3(.213,.715,.072))),.46),rim);
         l+=rim*vec3(.852,.804,.603)*dapple*(.091+leaf)*smoothstep(-13.32,-12.43,q.z);
         float shade=peak((q-vec3(14.752,-.277,-9.682))*vec3(2.14,9.,1.751));
         l*=1.-.279*fade*shade;
         l=mix(l,vec3(1.298,.668,.298),rim*fan);
       }else if(k==8.||k==9.||k==26.){
         float leftEdge=peak((q-vec3(14.49,.43,-12.218))*vec3(2.31,2.81,1.453));
         float tip=peak((q-vec3(13.901,.096,-14.91))*vec3(2.07,1.487,1.833));
         l*=mix(vec3(1.),vec3(.807,1.012,1.066),down*fade);
         l+=fade*down*(vec3(.259,.482,.237)*leftEdge+vec3(.463,.526,.57)*tip)*(.482+.934*cloud);
       }else if(k==32.)l+=vec3(.391,.424,.418)*smoothstep(13.61,13.98,-q.z)*fade*peak((q-vec3(13.857,-.177,-14.08))*vec3(1.91,4.19,1.31));
     }
     vec3 color=col*l*(.158+.842*arrival);
     if(k==30.)color=pig*(.14+arrival*.86);
     // 116.45〜119.83秒だけで周期は定めない。見下ろした岩の手前で光が拡散し、暗い下端では弱まる。
     if(t==0.&&q.x<15.04&&q.x>12.89&&q.z< -9.21&&q.z> -14.74&&q.y<1.1&&k!=30.){
       float border=smoothstep(12.89,13.53,q.x)*(1.-smoothstep(14.448,14.966,q.x));
       float leftBank=peak((q-vec3(14.231,.27,-11.568))*vec3(1.341,1.646,.536));
       float leftFoot=peak((q-vec3(14.326,-.196,-13.469))*vec3(2.511,2.883,1.539));
       float f=border*smoothstep(9.21,9.95,-q.z)*(1.-smoothstep(13.99,14.74,-q.z))*(1.-smoothstep(.64,1.1,q.y));
       color=mix(color,vec3(.609,.647,.583),f*(.238*leftBank+.133*leftFoot)*(.751+.399*cloud));
     }
     // 上段右の発光面に向く視線だけ。岩や段が手前にあればそこで遮る。
     if(eye.z< -11.6&&eye.z> -16.3&&eye.x>10.61&&q.x<10.64){
       vec3 delta=vec3(10.5282,.76554,-14.0807)-eye;
       float span=dot(ray,delta);
       if(span>.01&&span<depth+.048){
         vec3 off=ray*span-delta;
         float bleed=exp(-dot(off,off)*135.3)+1.29*exp(-dot(off,off)*603.);
         color+=vec3(.633,.338,.205)*bleed*(k==30.?.032:1.)*smoothstep(.24,1.38,span)*smoothstep(-.047,.006,depth-span)*arrival;
       }
     }
     float violet=smoothstep(823.48,825.47,t)*(1.-smoothstep(829.46,830.46,t));
     if(lift>.5||approach>0.)violet=lampCue.x;
     if(hand.w>.5){
       vec3 d=hand.xyz+vec3(0.,0.,shift)-q;
       float dd=dot(d,d);
       vec3 tint=mix(vec3(1.,.364,.079),vec3(.431,.267,1.),violet);
       if(lift>.5||approach>0.)tint*=1.+violet*(lampCue.y*1.62-.6);
       color+=pig*tint*(.21+.79*max(.0,dot(n,d)*inversesqrt(.001+dd)))*.27/(.19+dd)*(1.-smoothstep(.36,3.4,dd));
     }
     if(show>.5&&k==29.){
       vec2 p=vec2(tc.x,q.y);
       float y=.934+.181*g(vec2(tc.x*3.41,.4+t*.047));
       float band=exp(-square((p.y-y)*3.65));
       float sky=smoothstep(.47,1.07,p.y);
       float a=field(p*11.86,t-787.,.189,.061,.21+.63*band);
       float b=field(p*26.1,t-787.,.223,.097,.25+.58*band);
       float rain=field(p*1.43,t-832.48,.188,.143,.437);
       float core=field(p*1.43,t-832.48,.188,.119,.437);
       float veil=g(p*vec2(1.36,2.58)+vec2(.091*t,.114*t));
       vec3 tint=mix(vec3(.219,.401,.616),vec3(.107,.645,.443),green);
       vec3 shade=mix(tint,vec3(.13,.196,.891),blue);
       color+=sky*white*(shade*veil*(.17+band*.85)+vec3(.794,.874,1.)*(a+.762*b)*(.65+.61*band)*(1.-.62*drip));
       color+=drip*vec3(.945,.954,.996)*(rain-.48*core)*sky;
       color+=vec3(.737,.894,.812)*band*white*smoothstep(802.,807.,t)*(.18+.225*veil)*(1.-.69*drip);
     }
     float ray1=plume(ray,depth,vec3(12.696,4.408,-10.396),normalize(vec3(.154,-3.428,.859)));
     float ray2=plume(ray,depth,vec3(13.791,4.408,-10.128),normalize(vec3(.359,-3.797,-.723)));
     float glow1=peak((q-vec3(14.924,-.216,-9.097))*vec3(5.1,6.73,8.31));
     float glow2=peak((q-vec3(15.383,-.211,-12.189))*vec3(5.38,6.91,8.31));
     color+=vec3(.99,.669,.47)*(.12+.88*arrival)*(glow1+glow2);
     float fog=(ray1+.782*ray2)*(.087+.061*cloud);
     vec3 tint=mix(vec3(.726,.837,.88),vec3(.327,.884,.672),green);
     tint=mix(tint,vec3(.257,.454,.949),blue);
     color+=tint*(.51+.49*arrival+.49*green+.38*blue)*(fog+.027*smoothstep(1.29,5.71,depth));
     // 分岐の岩の向こうに見える霧。濃度・輪郭のみで発生時刻は設定しない。
     if(min(eye.z,q.z)< -14.5){
       // 壁や床の色を映さず、分岐の先だけ視線の終点を霧の内部へ延ばす。
       // 近くの岩、照らされた枝葉、小灯と手元の奥行きは変えない。
       bool closure=k==33.;
       float tail=closure?smoothstep(17.41,18.975,-q.z):(k==28.?smoothstep(18.624,19.365,-q.z):0.);
       tail*=smoothstep(16.35,17.541,-eye.z);
       float reach=mix(depth,5.26,tail);
       if(tail>0.){
         float low=1.-smoothstep(-.26,.07,ray.y);
         color=mix(color,vec3(.021,.026,.028)*(.51+.3*ray.y+.26*low),tail);
       }
       float haze=0.;
       // 分岐の白い霧は視線方向に積算。奥の仮境界に模様や影を描かない。
       float nearMask=smoothstep(16.45,17.975,-eye.z);
       float density=0.;
       for(int i=0;i<6;i++){
         vec3 p=eye+ray*((float(i)+.5)*reach/6.);
         float loose=peak((p-vec3(14.398,.64,-16.803))*vec3(1.74,1.11,.976));
         float texture1=g(p.xz*2.4+p.yy*2.51);
         haze+=loose*(.128+1.12*texture1+.34*g(p.xz*5.9+p.yy*8.1));
         float core=peak((p-vec3(12.793,.402,-19.381))*vec3(.981,.772,.769));
         float spill=peak((p-vec3(13.634,.956,-18.739))*vec3(1.68,.923,1.25));
         float halo=peak((p-vec3(13.63,1.623,-17.961))*vec3(1.848,1.429,2.338));
         float wisp=g(p.xz*4.725+p.yy*2.629);
         density+=(core+.459*spill+halo*1.279)*(.326+.517*texture1+.836*wisp);
         if(tail>0.){
           float pocket=peak((p-vec3(12.781,1.682,-20.817))*vec3(.889,.687,.82));
           float wisps=g(vec2(.743*p.x+.59*p.z,p.y)*2.58+.586*texture1);
           density+=tail*pocket*(.22+.85*wisps+.52*wisp);
         }
       }
       float fogTip=plume(ray,reach,vec3(13.051,3.142,-19.636),normalize(vec3(.054,-1.,.061)));
       float curtain=1.-exp(-haze*reach*.116-density*reach*.163-.094*fogTip);
       vec3 scatter=mix(vec3(.391,.424,.404),vec3(.571,.599,.60),smoothstep(.31,1.46,ray.y+.5*nearMask+.28));
       float shaft=plume(ray,reach,vec3(12.481,4.419,-18.496),normalize(vec3(1.608,-3.56,3.382)));
       color=mix(color,scatter,curtain)+vec3(.712,.791,.816)*shaft*curtain*.312;
       if(tail>0.){
         // 128.63〜130.11秒の下方の散乱。右の枝より奥は暗く、奥の床の先へ広がる。
         vec3 farSide=eye+ray*2.21;
         float foot=peak((farSide-vec3(12.393,.521,-19.246))*vec3(.898,1.179,1.072));
         float lower=1.-smoothstep(-.431,.309,ray.y);
         float rightShadow=1.-.93*smoothstep(12.546,14.162,farSide.x);
         float shaftWidth=peak((farSide-vec3(12.699,.831,-19.526))*vec3(3.58,1.59,1.06));
         float layers=g(farSide.xz*3.43+farSide.yy*1.56)+.41*g(farSide.xz*7.2+farSide.yy*8.934);
         float soft=(.391+.27*lower+.294*foot+.198*shaftWidth)*rightShadow*(.79+.272*layers);
         vec3 fogShade=mix(vec3(.541,.573,.535),vec3(.614,.663,.714),foot);
         color=mix(color,vec3(.031,.041,.027)+fogShade*soft*(.332+.584*curtain),tail);
       }
       // 右の灯を過ぎるとき、左の石と葉の手前を通る白い層。遮蔽物までに限る。
       if(eye.z< -16.403&&eye.z> -18.684){
         vec3 w=vec3(13.682,1.013,-17.987)-eye;
         vec3 scale=vec3(2.856,1.42,3.023);
         vec3 dir=ray*scale;
         float d=dot(w*scale,dir)/dot(dir,dir);
         float span=smoothstep(-.249,.251,d)*smoothstep(-.23,.319,depth-d);
         float packet=peak((w-ray*d)*scale)*span*smoothstep(16.403,17.46,-eye.z)*(1.-smoothstep(18.29,18.684,-eye.z));
         vec3 place=eye+ray*max(d,.001);
         float fleck=g(place.xy*6.27+place.zz*4.6)+.49*g(place.xy*13.61+place.zz*2.98);
         float neck=(1.-smoothstep(13.67,14.101,place.x))*(1.-smoothstep(-.545,-.214,ray.x));
         color=mix(color,vec3(.566,.613,.578),1.-exp(-packet*neck*(1.233+.512*fleck)));
         // 右の道から見た石の稜と霧。上で霧の奥が、下で石の面が暗く急に切り替わる。
         // 実際に組み立てた石の稜の上下端から散乱光の範囲を求める。葉、足元、他の演出は除く。
         if((closure||k==8.)&&t==0.&&ray.x<-.28&&ray.z<-.13&&eye.x>13.24&&eye.z> -18.21){
           vec3 root=ridge[0],end=ridge[9];
           float u=(root.x-eye.x)/ray.x;
           float h=(eye.y+ray.y*u-root.y)/(end.y-root.y);
           if(h>-.09&&h<1.09){
             float j=clamp(h*9.,0.,9.);
             int k0=min(int(j),8);
             vec3 a=ridge[k0],b=ridge[k0+1];
             vec3 ab=b-a;
             float v=(eye.y-a.y+ray.y*(a.x-eye.x)/ray.x)/(ab.y-ray.y*ab.x/ray.x);
             vec3 p=a+ab*clamp(v,0.,1.);
             vec3 off=p-eye;
             float weight=smoothstep(-.09,.06,h)*(1.-smoothstep(.96,1.09,h));
             weight*=smoothstep(.54,.99,u)*(1.-smoothstep(1.42,1.96,u));
             weight*=smoothstep(.28,.5,-ray.x)*smoothstep(.13,.32,-ray.z);
             weight*=smoothstep(13.24,13.66,eye.x)*smoothstep(-18.21,-17.98,eye.z)*(1.-smoothstep(-17.14,-16.403,eye.z));
             if(closure||distance(q,p)<.28){
               if(!closure)weight*=1.-smoothstep(.17,.28,distance(q,p));
               vec3 d=off-ray*dot(ray,off);
               float above=smoothstep(.08,.51,ray.y);
               float below=smoothstep(.048,.244,-ray.y);
               float wide=peak(d*22.);
               float edge=peak(d*152.);
               float mist=closure?(.069*above*wide+.026*edge):.084*below*wide;
               color+=vec3(.91,1.,.946)*mist*weight;
             }
           }
         }
       }
     }
     // 入場時の白い照射と腰下を横切る霧。ZpUcIeOhzq0 732.65〜746.47 秒、
     // 9月の読売360度、会期来場写真21-9。実時間の機器制御は未特定。
     if(approach>0.&&eye.z< -6.64&&eye.z> -11.96&&k!=30.){
       float strength=(1.-smoothstep(9.82,11.42,-eye.z))*(1.-smoothstep(16.65,17.78,eye.x));
       float ray3=plume(ray,depth,vec3(14.587,4.426,-8.813),normalize(vec3(-1.99,-3.09,.113)));
       float left=peak((q-vec3(12.621,1.134,-9.087))*vec3(1.67,1.39,1.51));
       float upper=peak((q-vec3(14.076,1.491,-10.791))*vec3(1.48,1.14,1.18));
       float fern=peak((q-vec3(15.65,1.116,-8.432))*vec3(1.92,1.26,2.1));
       float dapple=.31+.69*smoothstep(.299,.728,.6*g(uv*6.04)+.4*cloud);
       float patchLight=1.88*left+1.52*upper+.81*fern+.35*bank;
       vec3 baseGlow=color*(k==29.?.27:k==32.?.57:.72);
       if(k==8.||k==9.||k==26.)baseGlow+=col*vec3(.757,.998,.611)*dapple*patchLight*(.48+angle);
       // 路肩の照明を消さず、霧が葉や岩の裏から透けないよう視線の手前で止める。
       float riseT=approach*.135;
       float reach=min(6.1,depth),fleck=0.;
       for(int i=0;i<4;i++){
         vec3 pt=eye+ray*(reach*(float(i)+.53)*.25);
         vec2 flux=vec2(.96*pt.x-.39*pt.z,.63*pt.y-.19*pt.x+.48*pt.z);
         float baseVeil=g(flux*1.61+vec2(.81*riseT,-riseT));
         float fine=g(flux*4.48+vec2(1.71*riseT,-1.93*riseT+baseVeil));
         float fogHeight=.14+1.53*(.74*baseVeil+.26*fine);
         float lowveil=1.-smoothstep(fogHeight-.395,fogHeight+.538,pt.y);
         float rimWeight=smoothstep(6.821,8.868,-pt.z)*(1.-smoothstep(14.94,16.368,pt.x));
         fleck+=rimWeight*(lowveil*(.32+.5*baseVeil)+.069*fine);
       }
       float lit=.49*ray1+.62*ray2+.94*ray3;
       float coverage=1.-exp(-fleck*reach*.128);
       vec3 mistColor=vec3(.587,.634,.716)*(.731+.77*lit);
       baseGlow=mix(baseGlow,mistColor,coverage);
       // 灯具近くほど細く見える光の柱。
       float sparkle=g(vec2(ray.x+.56*ray.y,ray.z)*83.+riseT*.037);
       baseGlow+=vec3(.791,.832,.998)*lit*(.138+.217*sparkle+.233*cloud);
       color=mix(color,baseGlow,strength);
     }
     // 白い光線と霧。既存の二方向の光と左の葉から奥の岩へ落ちる筋。
     // 投影された雲と動物は含めず、視界にある物の手前だけを積分する。
     if(lift>.5){
       float left=plume(ray,depth,vec3(11.112,2.199,-9.947),normalize(vec3(.65,-2.24,.92)));
       float mid=plume(ray,depth,vec3(11.79,3.17,-10.216),normalize(vec3(.681,-3.94,.918)));
       color*=vec3(.334,.392,.417);
       float lit=left+.61*mid+ray1*.626+ray2*.37;
       float foggy=0.;
       for(int i=0;i<5;i++){
         vec3 pt=eye+ray*(depth*(float(i)+.5)*.2);
         float t0=t-878.15;
         vec2 w=vec2(.78*pt.x+.55*pt.z,pt.y);
         float v=g(w*1.29+vec2(.17*t0,-.32*t0));
         float wisp=g(w*4.13+vec2(.46*t0+v,-.856*t0));
         float veil=smoothstep(.284,.842,.75*v+.32*wisp);
         float low=1.-smoothstep(.32,2.92,pt.y-.79*veil);
         float bank=smoothstep(7.25,9.14,-pt.z)*(1.-smoothstep(14.21,15.16,pt.x));
         foggy+=low*bank*(.11+.94*veil);
       }
       float root=near+1.36*far+.66*bank;
       float spot=clear*clamp(root*.57+.48*leaflight,0.,1.);
       if(k==26.||k==8.||k==9.)color+=col*vec3(.573,1.048,.49)*spot*(.27+angle);
       float scatter=clear*(1.-exp(-foggy*depth*.125));
       color=mix(color,vec3(.64,.714,.755)*(.51+.38*lit),scatter);
       float beamgrain=g(vec2(ray.x+.45*ray.y,ray.z)*47.+(t-878.)*.013);
       color+=vec3(.654,.821,.982)*lit*(.048+.227*cloud+.105*beamgrain)*smoothstep(878.15,878.77,t);
     }
     if(show>.5){
       // 納入事例の3〜5秒。岩の上の白い帯とは別に足元を通る霧。
       // 視点と手前の物の間でだけ散乱させる。噴霧口位置や流速の計測ではない。
       float scattering=0.;
       for(int i=0;i<4;i++){
         vec3 pt=eye+ray*(depth*(float(i)+.5)*.25);
         vec2 flow=pt.xz*1.34+vec2((t-787.)*.146,0.);
         float m=g(flow)+.3*g(flow*2.41);
         float height=-.18+.414*m;
         float envelope=exp(-3.43*max(.0,pt.y-height));
         scattering+=envelope*(.32+.68*m)*smoothstep(7.37,9.13,-pt.z)*smoothstep(12.02,13.86,pt.x);
       }
       vec3 mist=mix(vec3(.415,.532,.61),vec3(.641,.652,.731),drip);
       color=mix(color,mist,white*(1.-exp(-scattering*depth*.103)));
     }
     gl_FragColor=vec4(color,1.);
   }`
 })
}

// 入口の縦長の印、右の葉、左の根、路肩の光は協会VR 1049b/c。
// 幹・岩の中心は単眼での当てはめ。施工図のない左背面と奥の閉じ方は暫定。
// 歩ける縁は形から求めた sumitomo-way.js。段は両側の岩壁から体の余白を引いた幅。
function inGrove(x,z){
 const d=-z
 return beforeForest(x,d)||groveWay(x,d)||Math.abs(groveW(x,z))<.56&&groveD(x,z)>-.6&&groveD(x,z)<3.64
}
function* forest(B,mobile,ridge){
 const bark=26,wall=27,ground=28,screen=29,lens=30,blackout=31
 const {box,rod,quad,face,vertex}=B
 const green=[0x53772a,0x648d33,0x426c37,0x90ad43,0x315227]
 let seed=4198
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const point=([x,z],y)=>V(x,y,z)
 // ランタンの受取後に説明空間を経由。説明室から暗い折返しを抜け、最初の二灯と岩を見通す。
 box(13.054,4.544,-13.333,5.988,.13,13.73,0x111114,blackout)
 box(13.054,floor+.006,-13.333,5.988,.011,13.73,0xb9b1ae,ground)
 // 森の手前の岩と縦の小札を、室内の折れの先へ一組で回す。根や枝の中心は従前どおり。
 let trail=B.pos.length
 function corner(){
   const pos=B.pos
   for(let i=trail;i<pos.length;i+=3){
     const x=pos[i],z=pos[i+2]
     pos[i]=19.608+.605*z
     const d=x-6.16
     // 岩の裏を説明室側へ突き出さない。シダを立ち上げる部分は根元を維持して先を上げる。
     pos[i+2]=d<6.57?-(6.57-.086*Math.tanh((6.57-d)/.086)):d>7.5&&d<8.342?-(8.342-.372*Math.tanh((8.342-d)/.372)):-d
   }
 }
 box(13.831,3.361,-5.604,2.271,2.299,1.54,0x282422,blackout)
 for(const x of [12.72,14.948]){
   box(x,1.027,-5.271,.112,2.636,.887,0x3d3937,rock)
 }

 // 1049b。暗い天井から岩へ下がる見付け。棚・通路の芯と壁の背面は維持。
 let sillTop
 for(const [z,left,right,low]of [[-4.851,12.761,14.914,2.213],[-5.117,12.786,14.861,2.182],[-5.464,12.89,14.748,2.112],[-5.728,12.996,14.603,2.066]]){
   const row=[V(left,low-.087,z),V(left+.201,low-.012,z),V(13.758,low+.019,z),V(right-.241,low,z),V(right,low-.071,z)]
   const top=p=>V(p.x,2.242,p.z)
   for(let i=1;i<row.length;i++){
     const a=row[i-1],b=row[i]
     if(sillTop)quad(sillTop[i-1],sillTop[i],b,a,0x524d3e,rock,.85)
     if(!sillTop||z===-5.728)quad(a,b,top(b),top(a),0x403a30,rock)
   }
   if(sillTop)for(const i of [0,4])quad(sillTop[i],row[i],top(row[i]),top(sillTop[i]),0x413d34,rock)
   sillTop=row
 }
 corner()
 box(13.17,2.067,-6.517,6.212,4.748,.098,0x222126,blackout)
 box(15.557,2.08,-8.872,.947,4.78,.063,0x484341,wall)
 // 門の先から曲がり角へ。横の仕切りの面を森側の内壁に重ねない。

 // 内側の壁は一つの連続面。出口側の長さと材種は不明。
 const strip=(a,b,k,color,u=0)=>{
   quad(point(a,floor),point(b,floor),point(b,4.493),point(a,4.493),color,k,1,undefined,undefined,u)
   return u+Math.hypot(a[0]-b[0],a[1]-b[1])
 }
 const right=[[14.903,-5.698],[15.055,-7.73],[15.257,-9.077],[15.544,-10.481],[15.764,-11.66],[15.799,-12.836]]
 for(let i=2;i<right.length;i++)strip(i===2?[15.218,-8.867]:right[i-1],right[i],wall,0x4d4643)
 const back=[[10.076,-5.87],[10.076,-8.67],[10.54,-9.55],[11.785,-10.752],[13.07,-11.791],[14.16,-12.382]]
 let u=0
 for(let i=1;i<back.length;i++)u=strip(back[i-1],back[i],i>1?screen:blackout,0x434143,u)

 // 不定形な石の稜線。上下の輪をずらし、断面同士を重ねる。
 const relief=[]
 function surface(origin,dir,limit){
   const ray=new T.Ray(origin,dir),target=V(),p=V()
   let touched=false
   for(const tri of relief)if(ray.intersectTriangle(...tri,false,p)){
     const gap=p.distanceTo(origin)
     if(gap<limit){limit=gap;target.copy(p);touched=true}
   }
   return touched?target:null
 }
 function stone(x,z,w,d,y,rot,t=0xbbaa91,foot=floor-.012,taper=0,seam=()=>1){
   const rows=[],rings=[],n=10
   const cc=Math.cos(rot),ss=Math.sin(rot)
   const keys=Array.from({length:n},()=>.88+rand()*.22)
   for(const [v,r]of [[0,.85],[.18,1],[.661,1],[.889,.91],[1,.55],[.97,.046]]){
     const row=[],points=[]
     for(let j=0;j<n;j++){
       const a=twopi*j/n+.1*v,sc=r*keys[j]*(.907+.144*rand()),l=w*sc*Math.cos(a),h=d*sc*Math.sin(a)
       const p=V(x+l*cc-h*ss+.063*(v-.46),foot+(y-foot)*(v+(v?.113*(rand()-.5):0)),z+l*ss+h*cc)
       if(taper&&v>.6)p.z+=taper*Math.max(0,-Math.sin(a))
       points.push(p)
       row.push(vertex(p,t,rock,(.76+.29*rand())*(.69+.31*v)*seam(p)))
     }
     const join=next=>{
       if(!rings.length)return
       const prev=rings.at(-1)
       for(let j=0;j<n;j++){
         const k=(j+1)%n
         relief.push([prev[j],prev[k],next[k]],[prev[j],next[k],next[j]])
       }
     }
     if(taper&&v===.661){
       // 近景で左の稜線が縦一直線になるのを避ける。新しい枝は追加しない。
       const low=rings.at(-1)
       for(let h=1;h<9;h++){
         const u=h/9
         const ring=points.map((pt,j)=>{
           const q=mix(low[j],pt,u)
           const amount=Math.max(0,-Math.sin(twopi*j/n))
           q.z+=amount*Math.sin(u*pi)*(.031+.033*Math.sin(14*u+.71*j)+.012*Math.sin(25*u))
           return q
         })
         join(ring);rings.push(ring);rows.push(ring.map(q=>vertex(q,t,rock,.783)))
       }
     }
     join(points)
     rings.push(points);rows.push(row)
     if(taper&&v===.661)for(const ring of rings.slice(1))ridge.push(ring[8])
   }
   for(let j=0;j<n;j++){
     const l=(j+1)%n
     for(let i=1;i<rows.length;i++)face(rows[i-1][j],rows[i-1][l],rows[i][l],rows[i][j])
     if(j>0&&j<n-1)B.idx.push(rows.at(-1)[0],rows.at(-1)[j],rows.at(-1)[l])
   }
 }
 trail=B.pos.length
 stone(12.64,-5.523,.379,.575,2.268,.26,0x5c5546)
 stone(14.902,-5.602,.313,.617,2.23,-.15,0x766f60)
 yield
 stone(14.977,-6.179,.342,.837,2.4,.11,0xa19a86)
 stone(14.971,-6.797,.371,.817,1.961,.004,0xa59a80)
 stone(14.968,-6.931,.356,.76,.877,.21,0xb9af99)
 // 右手前の岩に縦に走る稜。裏端を既設の岩へ戻し、付け根の葉も同じ面から生やす。
 yield
 let lastRib
 for(const [y,z,d]of [[.213,-6.895,0],[.587,-6.922,.043],[.749,-7.02,.057],[.871,-7.028,.041],[.996,-6.954,.072],[1.24,-7.001,.046],[1.401,-7.036,.031],[1.632,-6.956,0]]){
   const row=[[-.12,-.012],[-.047,.31],[-.012,.93],[.001,.04],[.032,1.08],[.103,.223],[.17,-.01]].map(([dz,r])=>{
     const p=surface(V(14.19,y,z+dz),X,1.01)
     return p.addScaledVector(X,d*r>0?-d*r:.007)
   })
   if(lastRib)for(let i=1;i<row.length;i++){
     const a=lastRib[i-1],b=lastRib[i],c=row[i],h=row[i-1]
     const shade=[0,.749,.641,.312,.703,.741,.737][i]
     quad(a,b,c,h,0xa59a80,rock,shade)
     relief.push([a,b,c],[a,c,h])
   }
   lastRib=row
 }
 // 左右に見える暗枠と淡色の面。岩の断面に埋め込む。用途と印字は未同定。
 for(const [sign,z,slope]of [[-1,-5.18,.594],[1,-5.487,.341]]){
   const o=surface(V(13.81,1.584,z),V(sign,0,0),1.41)
   if(!o)continue
   const n=V(-sign*Math.sqrt(1-slope*slope),0,slope),t=V(n.z,0,-n.x)
   const plate=(w,h,d,off,color,f)=>B.block(o.clone().addScaledVector(n,off),t.clone().multiplyScalar(w),V(0,h,0),n.clone().multiplyScalar(d),color,wall,f)
   plate(.143,.282,.099,.001,0x281f1b,.91)
   plate(.107,.198,.007,.053,0x867c73,.83)
 }
 corner()
 // 協会の館内360°（冒頭約13秒）の同じ場所では、玉石が一つずつ丸く張り出し、石どうしの間が縦に暗く落ちる。
 // 形と並びは変えず、隣の石へ入り込む頂点ほど暗くする。
 const boulders=[[10.538,-7.078,.68,.583,.784,.01],[11.025,-8.041,.765,.562,.86,-.676],[11.766,-8.874,.794,.479,.853,-.7],[12.59,-9.68,.876,.548,.866,-.323],[13.257,-10.205,.776,.592,.787,-.899],[13.755,-10.776,.588,.527,.42,-.42],[14.01,-11.08,.432,.704,.836,-.159],[14.123,-11.827,.49,.633,.663,.192]]
 const between=self=>p=>{
   let k=1
   for(const other of boulders)if(other!==self&&p.y<other[4]){
     const [x,z,w,d,,rot]=other,u=p.x-x,v=p.z-z,cs=Math.cos(rot),sn=Math.sin(rot)
     k=Math.min(k,clamp((Math.hypot((u*cs+v*sn)/w,(v*cs-u*sn)/d)-.8)/.35,0,1))
   }
   return .4+.6*k
 }
 for(const p of boulders)stone(...p,undefined,undefined,undefined,between(p))
 stone(13.662,-10.89,.592,.531,.81,-.22,0x9d9372,.24)
 stone(12.991,-9.957,.461,.57,.621,.01,0x807558)
 yield
 // 岩、樹間、路肩の暗い下地。上から覗いたときの床の抜けをなくす。
 quad(V(10.08,.613,-8.37),V(10.54,.61,-9.55),V(13.074,.606,-11.807),V(14.37,.52,-12.474),0x24271c,rock,.7)
 quad(V(10.08,.613,-8.37),V(11.04,.524,-7.82),V(14.302,.475,-10.932),V(14.37,.52,-12.474),0x222617,rock,.78)

 // 断面を接線に沿って平行移動。木の根を幹と岩の内部に差し込む。
 function limb(list,n,t=0x785734){
   const pts=list.map(a=>V(a[0],a[1],a[2]))
   const ribs=Array.from({length:n},(_,i)=>.891+rand()*.118+.078*Math.sin(i*2.83))
   const rows=[]
   let u=Z.clone(),v=0
   pts.forEach((p,i)=>{
     const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=b.clone().sub(a).normalize()
     if(Math.abs(d.dot(u))>.99)u=Math.abs(d.y)<.9?Y.clone():X.clone()
     u.addScaledVector(d,-u.dot(d)).normalize()
     const w=d.clone().cross(u),row=[],r=list[i][3]
     if(i)v+=p.distanceTo(a)
     for(let j=0;j<=n;j++){
       const k=j%n,ang=k*twopi/n+.082*Math.sin(2.3*v),rad=r*(ribs[k]+.04*Math.cos(7*v+j*twopi/n))
       const q=p.clone().addScaledVector(u,Math.cos(ang)*rad).addScaledVector(w,Math.sin(ang)*rad)
       row.push(vertex(q,t,bark,.71+.32*ribs[k],j/n,v))
     }
     if(i)for(let j=0;j<n;j++)face(rows[i-1][j],rows[i-1][j+1],row[j+1],row[j])
     rows.push(row)
   })
   for(let j=1;j<n-1;j++)B.idx.push(rows[0][0],rows[0][j+1],rows[0][j],rows.at(-1)[0],rows.at(-1)[j],rows.at(-1)[j+1])
 }
 const trees=[[12.604,1.032,-9.389,.188],[14.103,.918,-10.953,.109]]
 for(const [i,[x,y,z,r]]of trees.entries()){
   yield
   const local=(dx,dy,dz,w)=>[x+dx,y+dy,z+dz,r*w]
   const sign=i?1:-1
   limb([local(-.079,-.47,-.109,2.19),local(.031,-.11,.017,1.7),local(0,0,0,1.38),local(.013,.212,-.018,1.13),local(.013,.486,.024,1),local(.009*sign,.946,.063,.92),local(.098*sign,1.322,.074,.879),local(.091*sign,1.65,.059,.81),local(.18*sign,2.252,.005,.645),local(.162*sign,2.82,-.039,.59),local(.038,3.586,-.14,.478)],mobile?12:18,i?0x977147:0x62492f)
   for(let j=0;j<7;j++){
     const a=(i?-.86:-.57)+j*.465,q=Math.cos(a),s=Math.sin(a)
     const off=(l,h,w,side=0)=>local(l*q-side*s,h,l*s+side*q,w)
     const f=i?.267:.411,L=.913+rand()*.197,b=.091*(j%3-1)
     const list=[off(r*.39,.522+.181*rand(),.427),off(r*.87,.247,.49,b),off(r*1.25,.061,.58,b*.4),
      off(f*.83,-.038,.511,-b),off(L*f*1.17,-.176,.355,b*.8),off(L*f*1.46,-.373,.307,.039),
      off(L*f*1.49,-.554,.215,b),off(L*f*1.36,-.73,.157,b*1.4),off(L*f*1.027,-.885,.047)]
     // 根の末端を実際の石の三角形に沿わせる。中空に止めない。
     for(let k=4;k<list.length;k++){
       const w=list[k][3],h=list[k][1],angle=a+.166*Math.sin(k*1.53+j)
       const axis=V(Math.cos(angle),0,Math.sin(angle))
       const base=V(x,h,z),limit=i?.519:.835
       const hit=surface(base.clone().addScaledVector(axis,limit),axis.clone().negate(),limit)
       if(hit){
         const pt=hit.addScaledVector(axis,w*(k===8?-1.2:.233))
         list[k]=[pt.x,h,pt.z,w]
       }else if(k===8){
         list[k]=off(.18,-.88,.04)
       }
     }
     const path=new T.CatmullRomCurve3(list.map(p=>V(...p.slice(0,3))))
     const fine=mobile?list:path.getPoints(16).map((p,k)=>[p.x,p.y,p.z,.5*(list[k>>1][3]+list[(k+1)>>1][3])])
     limb(fine,mobile?5:7,j%3?0x937554:0x6e5535)
     if(j%2)limb([list[4],off(f*1.19,-.277,.184,-.083),off(f*1.244,-.424,.117,-.143),off(f*.71,-.681,.014,-.131)],5)
   }
   for(let j=0;j<7;j++){
     const t=2.39*j+1,h=(i?.536:1.278)+j*.266
     const arm=(l,y,w)=>local(Math.cos(t)*l*(i&&j<2?.63:1),h+y,Math.sin(t)*l,w)
     const list=[arm(0,0,.406),arm(.231,.221,.365),arm(.448,.27,.222),arm(.623,.465,.142),arm(.699,.764,.027)]
     limb(list,mobile?4:6)
     for(let k=2;k<5;k++)sprig(V(...list[k].slice(0,3)),t+k*.46,k===4?.31:.45,1)
   }
 }

 // 葉の稜を折って根元、表裏、葉先の傾きを変える。
 function blade(a,b,w,t,e,h,fold=true,joint){
   const c=lift(mix(a,b,.45),h),l=c.clone().addScaledVector(e,-w),r=c.clone().addScaledVector(e,w)
   if(joint!==undefined){
     face(joint,vertex(l,t,leaf,.905),vertex(b,t,leaf,.905),vertex(r,t,leaf,.905))
     return
   }
   if(!fold){quad(a,l,b,r,t,leaf,.905);return}
   const d=lift(c,w*.49),A=vertex(a,t,leaf,.52),L=vertex(l,t,leaf,.73),R=vertex(r,t,leaf,.947),H=vertex(d,t,leaf,1.09),E=vertex(b,t,leaf,.914)
   face(A,L,E,H);face(A,H,E,R)
 }
 function sprig(p,t,length,rise){
   const dir=V(Math.sin(t),0,Math.cos(t)),n=mobile?5:7
   const at=v=>lift(p,length*(.317*v*rise+.147*Math.sin(4.1*v))).addScaledVector(dir,length*v)
   for(let j=0;j<n;j++){
     const a=at(j/n),b=at((j+1)/n)
     rod(a,b,.006,0x655730,leaf,3,.003)
     const l=t+j*2.399,d=V(Math.cos(l),0,Math.sin(l)),e=V(-d.z,0,d.x)
     blade(b,lift(b,-.048+.036*rise).addScaledVector(d,.129+.057*rand()),.038,green[j%5],e,.028,!mobile)
   }
 }
 function palm(x,y,z,size,lobes=false){
   const p=V(x,y,z),start=twopi*rand(),n=mobile?5:8
   for(let j=0;j<n;j++){
     const t=start+2.399*j,dir=V(Math.cos(t),0,Math.sin(t)),e=V(-dir.z,0,dir.x)
     const w=size*(.671+rand()*.417),h=w*(.471+.535*rand()),c=w*(.572+.39*rand())
     const at=v=>lift(p,h*(v-1.11*v*v+.099*Math.sin(v*pi))+(lobes?.208:.123)*v).addScaledVector(dir,c*v)
     const color=green[(j+Math.round(2*rand()))%5]
     // 右の岩の葉を稜の内側へ貫通させず、通路側へ広げる。
     if(lobes&&x>14.49&&z< -5.233&&z> -7.58&&dir.x>-.34)continue
     // 右の岩に垂れる株。岩の奥へ伸びると葉の先端だけが表へ出るため、軸を外側に限る。
     if(lobes&&z< -14.88&&z> -15.25&&y>.62&&y<.67&&dir.z<.04)continue
     if(!lobes){
       const r=size*.077
       let last
       for(let k=0;k<=4;k++){
         const f=k/4,q=at(f),z=r*(.083+Math.sin(f*pi)),row=[-1,0,1].map(side=>vertex(lift(q,side===0?z*.466:0).addScaledVector(e,side*z),color,leaf,(.61+.44*f)*(side===0?1.18:1)))
         if(k)for(let i=0;i<2;i++)face(last[i],last[i+1],row[i+1],row[i])
         last=row
       }
     }else{
       const parts=mobile?7:11
       // 中軸の始終点と左右の小葉の付け根を共用。種類9にはUVを使わない。
       let a=at(0),start=vertex(a,0x6e8a37,leaf,.847)
       for(let i=1;i<=parts;i++){
         const f=i/parts,b=at(f)
         const u=vertex(a.clone().addScaledVector(e,.006),0x6e8a37,leaf,.847)
         const v=vertex(b.clone().addScaledVector(e,.004),0x6e8a37,leaf,.847)
         const stop=vertex(b,0x6e8a37,leaf,.847)
         face(start,u,v,stop)
         if(i>1){
           const joint=vertex(a,color,leaf,.905)
           for(const side of [-1,1]){
             const L=w*(.2-.129*f)*Math.sin(pi*(f*.82+.12)),end=lift(at(f+.019),.021).addScaledVector(e,L*side)
             blade(a,end,size*.027,color,dir,.014,false,joint)
           }
         }
         start=stop;a=b
       }
     }
   }
 }
 // 岩から垂れる大きな葉と路肩の小さな葉を別々に配置。
 for(const [x,y,z]of [[11.064,.786,-8.01],[11.824,.806,-8.81],[12.444,.778,-9.481],[13.204,.75,-10.27],[13.535,.716,-10.717],[14.096,.721,-11.197],[14.098,.609,-11.762]]){
   yield
   const top=surface(V(x,1.43,z),V(0,-1,0),1.3)
   if(!top)continue
   palm(x,top.y-.018,z,z< -11.5?.578:.84,true)
   palm(x+.019,top.y-.028,z+.022,z< -11.5?.498:.719)
   for(let j=0;j<3;j++){
     const a=.155+j*.561+.13*Math.sin(z*8.3+j),r=V(Math.sin(a),0,Math.cos(a))
     let last=top
     for(let k=0;k<=4+Math.floor(5.1*Math.abs(Math.sin(z*56+j*7)));k++){
       const h=top.y+.035-k*.069
       const bound=i=>V(x+r.x*i,h,z+r.z*i)
       const hit=surface(bound(.847),r.clone().negate(),.847)
       if(!hit&&k>1)break
       const v=hit?hit.addScaledVector(r,.019):bound(.254)
       rod(last,v,.007,0x495126,leaf,3,.005)
       if(k%2||!mobile)for(const side of [-1,1]){
         const e=V(r.z,0,-r.x)
         const target=lift(v,-.148).addScaledVector(e,.078*side).addScaledVector(r,.066)
         blade(v,target,.029,green[(k+j)%5],e,.013,false)
       }
       last=v
     }
   }
 }
 yield
 trail=B.pos.length
 for(const [y,z,s] of [[.83,-5.527,.52],[1.16,-6.875,.443],[1.712,-7.177,.54],[1.394,-7.177,.477],[.811,-6.94,.378],[.348,-6.615,.39],[-.082,-5.691,.381]]){
   const p=surface(V(14.19,y,z),X,1.01)
   if(p)palm(p.x+.013,y,z,s*.839,true)
 }
 // 右の岩の縁に沿う葉。後続の木立に同じ乱数列を渡す。
 const beforeRim=seed
 for(const [y,z,a,l]of [[.06,-5.304,-1.19,.14],[.398,-5.267,-1.52,.149],[.666,-5.356,-1.803,.174],[.933,-5.247,-1.44,.179],[1.107,-5.313,-1.611,.203],[.737,-7.156,-.941,.157]]){
   const p=surface(V(14.19,y,z),X,1.01)
   if(p)sprig(p.addScaledVector(X,.015),a,l,1)
 }
 seed=beforeRim
 // 002-F01　1049c の二灯に重なる岩のシダ。既存の岩の面から伸ばす。
 // 上から長い羽状葉、すぐ下の短い葉、下へ垂れる葉。乱数列と通行判定は変更しない。
 function rimFern(y,z,tip,drop,width,count,tone){
   const p=surface(V(14.19,y,z),X,1.01)
   if(!p)return
   const root=p.addScaledVector(X,.006),n=mobile?Math.ceil(count*.8):count
   const at=t=>{
     const q=mix(root,tip,t)
     q.y+=drop*Math.sin(pi*t)
     q.z-=.021*Math.sin(pi*t)
     return q
   }
   for(let j=0;j<n;j++){
     const f=j/n,a=at(f),b=at((j+1)/n)
     rod(a,b,.0031-.0017*f,0x739141,leaf,3,.0027-.0017*f)
     if(!j)continue
     for(const dir of [-1,1]){
       const h=width*(.52+.48*Math.sin(pi*f))*(1.-.21*f)*(dir>0?.87:1.06)
       const t=at(f+.31/n),s=dir>0?t:a
       const edge=V(-.19*h,dir*h,.13*h)
       if(count===6)edge.set(.78*h*dir,-.26*h,.19*h)
       const end=at(Math.min(1,f+1.02/n)).add(edge)
       const along=end.clone().sub(s).normalize()
       const across=V(-along.y,along.x,0).normalize().multiplyScalar((mobile?.017:.014)*(.65+.35*Math.sin(pi*f))*(count===6?.83:1))
       const mid=mix(s,end,.518),ridge=mid.clone().addScaledVector(Z,.0065)
       const color=dir<0?tone:0x98c957
       const A=vertex(s,color,leaf,.63),B=vertex(mid.clone().sub(across),color,leaf,.841)
       const C=vertex(end,color,leaf,1.01),D=vertex(mid.clone().add(across),color,leaf,1.04)
       const E=vertex(ridge,color,leaf,1.27)
       face(A,B,C,E);face(A,E,C,D)
     }
   }
 }
 yield
 rimFern(1.16,-7.23,V(14.489,1.014,-7.31),.017,.059,10,0x90be42)
 rimFern(1.09,-7.22,V(14.527,.968,-7.29),.005,.037,8,0x7caa37)
 rimFern(.921,-7.204,V(14.559,.747,-7.28),-.012,.049,6,0x729331)
 corner()
 const edge=[[10.713,-7.574],[11.614,-8.312],[12.157,-8.957],[13.118,-9.602],[13.65,-10.184],[14.227,-10.59],[14.354,-11.618]]
 for(let i=0;i<edge.length;i++){
   if(i%2===0)yield
   const [x,z]=edge[i],dir=V(-.681,0,-.732)
   const p=surface(V(x+.327,floor+.046,z+.351),dir,1.238)
   if(p)palm(p.x+.048,floor+.002,p.z+.041,(z< -11?.226:.32)+.093*rand(),i%3===0)
 }
 for(let i=0;i<right.length-1;i++){
   yield
   if(i===0)trail=B.pos.length
   const a=point(right[i],floor+.003),b=point(right[i+1],floor+.003)
   const n=Math.ceil(a.distanceTo(b)/.309)
   for(let j=0;j<n;j++){
     const p=i===1?V(15.22,floor+.003,-8.907-j*.038):mix(a,b,j/n)
     if(i===0&&j<3)continue
     if(i===1&&j>0)continue
     palm(p.x-.066,p.y,p.z,.218+.164*rand(),j%3===1)
   }
   if(i===0)corner()
 }
 // 右の暖色の光は通路側に向く。口径は推定。
 // 1049c では二灯とも右の植込みの縁にあり、道は岩際まで空く。二つ目は通路の中央から同じ縁へ寄せた。
 // 床の光・壁の照り返し・灯のにじみは groveMaterial の同じ位置を使う。
 for(const [x,z]of [[15.01,-9.067],[15.47,-12.16]]){
   const a=V(x,floor+.093,z),b=add(a,-.087,-.029,-.028)
   rod(V(x,floor,z),a,.033,0x37342a,wall,7)
   rod(a,b,.038,0x312d28,wall,9,.031)
   palm(x+.076,floor+.003,z-.071,z< -11?.26:.359,true)
   rod(b,add(b,-.004,-.001,-.001),.032,0xffdeb6,lens,9)
 }
 // 左の階段と右に抜ける道。読売新聞の全天球映像119〜128秒。
 // 奥行きや踊り場を推定して別室へ直結しない。
 const endWall=[[15.799,-12.836],[15.901,-14.86],[15.667,-16.12],[15.093,-17.73],[14.89,-18.781],[14.561,-20.164],[10.073,-20.164],[10.073,-12.355],[14.16,-12.382]]
 for(let i=1;i<endWall.length;i++){
   const p=endWall[i-1],q=endWall[i]
   if(i<3||i>7)strip(p,q,blackout,0x171a18)
   if(i>5)continue
   const count=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.273)
   for(let j=0;j<count;j++){
     const pt=mix(point(p,floor),point(q,floor),j/count)
     palm(pt.x-.073,floor+.006,pt.z,.29+.14*rand(),j%3===2)
   }
 }
 // 読売新聞128.63〜130.11秒の霧。区間外へ続く床の幅だけ仮の遮光境界を開ける。
 // 未確定部を閉じる描画用の境界。展示の実物形状でも通行の判定面でもない。
 // 直角に継ぐと深度の接地影に架空の縦線と床際が出るため、霧の範囲だけ接線をつなぐ。
 const rimDepth=33
 yield
 let priorBand
 function section(x,z,dx,dz){
   const len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len
   const weight=T.MathUtils.smoothstep(-z,17.44,19.454)
   const radius=.002+weight*(.021+.756*(1-T.MathUtils.smoothstep(x,12.54,13.89)))
   const crown=.002+weight*(.306+.384*(1-T.MathUtils.smoothstep(x,12.54,13.89)))
   const row=[]
   const node=(offset,y)=>row.push(vertex(V(x+nx*offset,y,z+nz*offset),0x171a18,rimDepth))
   // 足元は接地影を横縞に見せないよう細かく、上は軽くする。
   const lower=mobile?19:30,upper=mobile?6:9
   for(let j=0;j<=lower;j++){
     const a=j*pi/(2*lower)
     node(radius*(1-Math.sin(a)),floor+.0111+radius*(1-Math.cos(a)))
   }
   for(let j=upper;j>=0;j--){
     const a=j*pi/(2*upper)
     node(crown*(1-Math.sin(a)),4.4793-crown*(1-Math.cos(a)))
   }
   if(priorBand)for(let i=1;i<row.length;i++)face(priorBand[i-1],priorBand[i],row[i],row[i-1])
   priorBand=row
 }
 function bend(a,b,d,n){
   for(let i=0;i<=n;i++){
     const t=i/n,s=1-t
     const pos=k=>s*s*a[k]+2*t*s*b[k]+t*t*d[k]
     const slope=k=>(b[k]-a[k])*s+(d[k]-b[k])*t
     section(pos(0),pos(1),slope(0),slope(1))
   }
 }
 const cap=endWall[5],rear=endWall[6]
 // 右奥の株の背面は通路の外で囲う。
 bend(endWall[2],[15.532,-17.42],[15.532,-18.76],4)
 const count=mobile?8:10
 for(let i=1;i<=count;i++){
   const t=i/count,s=1-t
   const a=15.532,b=14.733
   section(a+(b-a)*t*t,-18.76+(cap[1]+18.76)*(2*t-t*t),(b-a)*t,(cap[1]+18.76)*s)
 }
 section(14.64,cap[1],-1,0)
 priorBand=undefined
 section(12.11,cap[1],-1,0)
 bend([11.816,cap[1]],rear,[rear[0],-18.421],mobile?12:16)
 for(const z of [-18.151,-17.782,-17.33,-15.048])section(rear[0],z,0,1)
 // 段の上の谷を組み立てる前だけ、見上げた先を閉じる仮の面。谷の中では芝の小径と水の洞窟を横切るため、
 // 描画順の末尾へまとめ、谷が現れたら描かない。
 const lid=B.idx.length
 section(6.936,-15.048,0,1)
 priorBand=undefined
 section(6.936,-11.674,0,1)
 section(rear[0],-11.674,0,1)
 section(rear[0],-12.355,0,1)
 // 囲いの上。木立の奥から見返した時に、低い天井の先で館の屋根が抜けないようにする。
 quad(V(6.936,4.479,-15.06),V(10.08,4.479,-15.06),V(10.08,4.479,-11.66),V(6.936,4.479,-11.66),0x111114,blackout)
 const cover=B.idx.splice(lid)
 yield
 const step=(d,w,h)=>fork(d,w,floor+h)
 for(let i=0;i<10;i++){
   const d=i*groveRun,y=groveRise*(i+1)
   quad(step(d,-.76,y-groveRise),step(d,.76,y-groveRise),step(d,.76,y),step(d,-.76,y),0x494237,32)
   quad(step(d,-.76,y),step(d,.76,y),step(d+groveRun,.76,y),step(d+groveRun,-.76,y),0x877866,32,.82)
   quad(step(d,-.76,y+.0004),step(d,.76,y+.0004),step(d+.023,.76,y+.0004),step(d+.023,-.76,y+.0004),0xc1a581,32,1.06)
 }
 // 124.80秒で下の光が隠れても、右上の葉はまだ見える。足元と側面下部の内法は変えない。
 const shoulder=(d,y)=>fork(d,.758+.239*T.MathUtils.smoothstep(y,1.48,2.15)*(1-T.MathUtils.smoothstep(d,.78,2.886)),y)
 for(const side of [-1,1]){
   const w=.758*side
   const a=step(side>0?.544:-.01,w,0),b=step(3.65,w,0)
   if(side<0)quad(a,b,lift(b,4.79),lift(a,4.79),0x433f32,rock)
   else{
     const cuts=[.544,.813,1.41,2.076,2.886,3.65]
     let prev
     for(const y of [floor,1.48,1.775,2.15,2.993,floor+4.79]){
       const row=cuts.map(d=>shoulder(d,y))
       if(prev)for(let i=1;i<cuts.length;i++)quad(prev[i-1],prev[i],row[i],row[i-1],0x433f32,rock)
       prev=row
     }
   }
   const e=step(3.65,w*1.73,0)
   quad(b,e,lift(e,4.79),lift(b,4.79),0x20201a,blackout)
 }
 // 9月26日 121.75〜125.17秒。10本目の先を模型で確認した谷側へ接続。
 // 両側の岩は縁と接続。左の曲面は投影面の終端に突き付ける。
 yield
 stone(13.818,-12.765,.473,.537,2.667,.31,0x655c49)
 stone(13.865,-13.063,.399,.314,1.639,.29,0x756851)
 stone(13.39,-12.902,.454,.309,2.541,.122,0x574934)
 stone(13.154,-15.355,.725,.517,2.216,-.17,0x686348)
 yield
 stone(12.835,-16.02,.839,.711,3.351,.13,0x5d513a)
 stone(12.475,-17.453,.869,1.003,3.16,.224,0x524b37,floor-.012,.099)
 // 裾の目地、葉が乗る張出し、頭部の割れ。階段に面する鋭い角は保つ。
 const bank=[[13.12,-14.628],[13.63,-14.772],[13.956,-14.91],[14.109,-14.993],[14.166,-15.382],[14.108,-15.698],[13.89,-15.99],[13.196,-16.414],[12.698,-16.195],[12.667,-15.041]]
 const rim=(i,m,y)=>{let [x,z]=bank[i];return V(13.5+(x-13.5)*m,y,-15.562+(z+15.562)*m)}
 const tiers=[[floor-.003,.93],[.128,.985],[.144,.953],[.157,.989],[.662,1.012],[.682,.796],[1.181,.814],[1.622,.764],[1.735,.799],[2.021,.693],[2.25,.689],[2.494,.549],[2.508,.096]]
 let low
 for(const [j,[y,m]] of tiers.entries()){
   const row=bank.map((_,i)=>{
     const a=rim(i,m+.034*(rand()-.5),y+(j>5?.095:j>3?.034:.005)*(rand()-.5))
     if(i===2&&j>7)a.z-=j===9?.052:.022
     if(i<2&&j>6&&j<12)a.z-=(i?.068:.092)*T.MathUtils.smoothstep(a.y,1.536,1.955)
     if(j>6&&i<4)a.y+=.061*Math.sin(j*3.5+i*.82)
     return a
   })
   // 左へ向くと右肩の岩が折れて段の側面へ続く。上方に開いていた細い隙間を同じ稜で閉じる。
   if(low&&j<=11){
     const edge=p=>shoulder(.544,p.y)
     quad(low[0],edge(low[0]),edge(row[0]),row[0],0x706951,rock,.821)
     if(j>=5){
       const inner=p=>add(edge(p),0,0,-.013)
       quad(edge(low[0]),inner(low[0]),inner(row[0]),edge(row[0]),0x665c4a,rock,.713)
     }
   }
   if(low)for(let i=0;i<row.length;i++){
     const k=(i+1)%row.length
     quad(low[i],low[k],row[k],row[i],j===2?0x675639:0xb5a887,8,.841+.142*rand())
   }
   low=row
 }
 for(let i=1;i<low.length-1;i++)B.idx.push(...[low[0],low[i],low[i+1]].map(p=>vertex(p,0x756e5c,8)))
 yield
 palm(13.68,.646,-14.922,.458)
 palm(13.643,.654,-14.904,.445,true)
 for(let j=0;j<18;j++){
   const a=.11+j*.168,l=.331+.125*rand(),w=.029+.016*rand(),p=V(13.702,.637,-14.938)
   const dir=V(Math.cos(a),0,Math.sin(a)),e=V(-dir.z,0,dir.x)
   let prev=p
   for(let i=1;i<=5;i++){
     const t=i/5,pt=lift(p,(.84-1.17*t)*l*t).addScaledVector(dir,l*t*.845)
     const dx=w*(1-t*.927)
     quad(prev.clone().addScaledVector(e,-dx),prev.clone().addScaledVector(e,dx),pt.clone().addScaledVector(e,dx*.78),pt.clone().addScaledVector(e,-dx*.78),green[j%5],leaf,.71+.3*t)
     prev=pt
   }
 }
 yield
 palm(13.534,.651,-14.962,.41,true)
 palm(14.044,.639,-15.211,.32,true)
 palm(14.019,.658,-15.145,.202)
 palm(13.528,.64,-14.936,.461)
 palm(14.158,floor+.005,-14.987,.229)
 palm(14.098,floor+.005,-15.229,.216,true)
 palm(14.087,1.44,-12.971,.545,true)
 // 蔓の弧を枝の断面と節ごとの葉で組む。位置は輪郭合わせ。右端は離れた植込み。
 // 灯の先で地面に入る右の枝。読売新聞128.27、128.87、129.47、129.98秒。
 // 読売新聞 128.63〜130.11秒で見える枝。手前側の付け根と奥の下がる葉は区別。
 const vine=[[13.441,2.375,-15.307,.029],[13.476,2.234,-16.12,.025],[13.487,2.017,-16.795,.023],[13.501,1.834,-17.68,.019],[13.888,1.848,-18.253,.021],[13.504,2.072,-18.806,.021],[13.086,2.126,-19.481,.018],[13.525,1.91,-19.826,.023],[13.803,1.508,-19.892,.024],[13.957,1.092,-19.934,.024],[13.795,.469,-19.972,.029],[13.964,floor,-19.978,.053]]
 const twig=[[13.44,1.837,-16.021,.026],[13.347,1.631,-16.716,.021],[13.309,1.592,-17.339,.018],[13.541,1.705,-17.922,.016],vine[4]]
 const forked=[vine[10],[13.528,.799,-19.925,.015],[13.282,.954,-19.881,.008]]
 const hanging=[vine[6],[12.944,2.04,-19.39,.012],[12.868,1.84,-19.356,.009],[12.665,1.607,-19.383,.0048]]
 const shortArm=[vine[9],[14.115,1.471,-20.025,.012],[14.225,1.661,-20.048,.006]]
 // 局所乱数を枝ごとに分け、変更範囲外の株をずらさない。
 const originalSeed=seed
 function shoot(p,a,length,falloff){
   const c=Math.cos(a),s=Math.sin(a)
   const node=t=>add(p,length*(t*c+.073*s*Math.sin(t*3.13)),length*t*(falloff-.43*t),length*(s*t-.082*c*Math.sin(t*3.13)))
   const middle=node(.54)
   rod(p,middle,.0048,0x574629,leaf,3,.0031)
   rod(middle,node(1),.0032,0x686226,leaf,3,.0012)
   for(let i=0;i<(mobile?6:9);i++){
     const t=.19+.81*i/(mobile?5:8),alpha=a+(i%2?1:-1)*(1.46-.801*t+.573*rand())
     const w=.028+.023*rand(),l=w*(2.17+1.26*rand()),b=node(t),rise=.532-rand()*1.18
     const e=V(Math.cos(alpha),rise,Math.sin(alpha)).normalize()
     const n=V(-Math.sin(alpha),rand()-.46,Math.cos(alpha)).normalize()
     const tip=b.clone().addScaledVector(e,l),m=lift(mix(b,tip,.372),.009)
     const shade=[0x578037,0x4d773b,0x74a14d,0x698c42,0x405b32][i%5]
     const cross=(q,w)=>q.clone().addScaledVector(n,w)
     if(mobile)quad(b,cross(m,w),tip,cross(m,-w),shade,leaf,.97)
     else{
       const f=lift(mix(b,tip,.713),.007)
       const A=vertex(b,shade,leaf,.464),L=vertex(cross(m,w),shade,leaf,.794),R=vertex(cross(m,-w),shade,leaf,.645)
       const farL=vertex(cross(f,w*.773),shade,leaf,.943),r=vertex(cross(f,-w*.753),shade,leaf,.718)
       const H=vertex(lift(m,.013),shade,leaf,1.16),E=vertex(tip,shade,leaf,.84)
       face(A,L,farL,H);face(A,H,r,R);face(H,farL,E,r)
     }
   }
 }
 for(const [idx,branch] of [vine,twig,forked,hanging,shortArm].entries()){
   yield
   seed=idx<2?originalSeed:5831+31*idx
   if(idx===1)for(let i=0;i<6+8*(mobile?3:5)*(3+(mobile?5:7));i++)rand()
   limb(branch,6,0x695631)
   for(let j=1;j<branch.length;j++){
     const a=V(...branch[j-1]),b=V(...branch[j])
     const n=j<=4&&idx<2?(mobile?3:5):Math.ceil(a.distanceTo(b)*(mobile?7:10))
     for(let k=0;k<n;k++){
       const p=mix(a,b,j<=4&&idx<2?rand():(k+.81)/n)
       if(j<=4&&idx<2)sprig(p,rand()*twopi,.087+.117*rand(),-.4)
       else shoot(p,k*2.4+rand()+j,.114+.165*rand(),.54-.89*rand())
     }
   }
 }
 blade(V(...hanging.at(-1)),V(12.601,1.517,-19.344),.038,0x92ba56,V(.85,-.44,.28),.008,true)
 // 左へ向けた128.15秒と128.79秒。枝の先から逆に石の側面と交わる位置を求める。
 seed=574
 const leftShoot=[
   [[13.465,1.111,-17.809],[13.473,1.258,-17.862],[13.512,1.466,-17.943]],
   [[13.442,1.349,-17.898],[13.48,1.391,-17.826],[13.512,1.419,-17.666]],
   [[13.443,1.218,-17.989],[13.44,1.307,-18.036],[13.434,1.352,-18.135]],
   [[13.338,1.107,-18.163],[13.337,1.191,-18.232],[13.346,1.234,-18.273]]
 ]
 for(const [i,[a,b,c]] of leftShoot.entries()){
   yield
   const anchor=surface(V(13.787,a[1],a[2]),V(-1,0,0),1.14)
   if(!anchor)continue
   const root=add(anchor,-.023,-.064,.03)
   const segments=[[root.x,root.y,root.z,.014],[...a,.011],[...b,.007],[...c,.005]]
   limb(segments,5,0x665232)
   for(let j=1;j<=3;j++){
     const e=V(...segments[j]),p=V(...segments[j-1])
     for(let k=0;k<(mobile?1:2);k++){
       shoot(mix(p,e,.39+.48*k),1.9+1.35*rand()+.315*i,.112+.027*rand(),.238+.552*rand())
     }
   }
   const end=V(...c)
   blade(mix(V(...b),end,.47),end,.033,0x98bf55,V(.049,.05,.99),.011,true)
 }
 // 路肩の存続部分では従前と同じ擬似乱数列を使う。
 seed=originalSeed
 for(let i=0;i<3*6+14*(mobile?3:5)*(3+(mobile?5:7));i++)rand()
 yield
 palm(14.702,floor+.006,-18.529,.65)
 palm(14.741,floor+.006,-18.808,.56,true)
 palm(13.975,floor+.008,-19.897,.496,true)
 palm(14.124,floor+.004,-19.873,.382)
 palm(14.389,floor+.004,-19.791,.249,true)
 yield
 const clump=V(14.398,floor+.005,-19.737)
 for(const [dx,h,dz] of [[-.166,.436,-.116],[.08,.585,-.264],[.308,.408,-.102]]){
   blade(clump,add(clump,dx,h,dz),.085,0x71933a,V(1,0,dx).normalize(),.092)
 }
 // 青紫の小さなまとまり。花種や花弁の数は決めず、見える明暗に分ける。
 for(let j=0;j<9;j++){
   const p=add(clump,.069*Math.sin(j*2.4),.071+.052*Math.sin(j*1.31)**2,.128+.047*Math.cos(j*2.4))
   rod(clump,p,.0041,0x42672c,leaf,4,.0022)
   blade(p,add(p,.032*Math.sin(j*3.6),.029,.022),.019,j%2?0x6153cf:0x8a89e5,X,.009)
 }
 // 左の足元灯。9月26日の見下ろし116.44〜119.83秒、7方向の発光面の投影を合わせる。
 for(const [a,dir] of [[V(14.223,floor+.005,-13.1275),V(.012,-.028,-.107)],[V(14.712,floor+.005,-18.762),V(-.111,-.026,.007)],[step(3.388,.61,groveRise*10),V(.058,-.011,.025)]]){
   const p=lift(a,.096),b=p.clone().add(dir)
   rod(a,p,.02,0x45382a,wall,6)
   rod(p,b,.031,0x42382c,wall,7,.028)
   rod(b,b.clone().addScaledVector(dir,.042),.026,0xffdb96,lens,8)
 }
 // 9月26日、頭上121.26〜124.80秒。位置を絞れた右上の一群だけを既設側面から出す。
 // 左奥の二つの白点や低い葉は、推定位置が現在の検証範囲外。
 const baseLeaf=fork(3.557,.782,3.806),leafNode=fork(3.493,.542,3.733)
 rod(baseLeaf,leafNode,.012,0x463b29,leaf,5,.007)
 for(const [i,dir]of [[-.164,-.178,-.042],[.055,-.152,.051],[-.079,.015,-.229],[.059,-.114,-.164],[-.131,.064,.087],[-.079,.038,-.147],[-.127,-.071,-.144]].entries()){
   const a=V(...dir),ort=V(-a.z,0,a.x).normalize()
   const at=t=>lift(leafNode.clone().addScaledVector(a,t),.054*Math.sin(t*pi))
   let start=leafNode
   for(let j=1;j<=4;j++){
     const end=at(j*.25)
     rod(start,end,.0041,0x697141,leaf,4,.0029)
     const tip=lift(end,-.028-.011*j).addScaledVector(ort,(j%2?1:-1)*(.053+.013*Math.cos(i+j)))
     blade(end,tip,.024+.003*Math.sin(i+j),green[(j+2*i)%5],a.clone().normalize(),.014,!mobile)
     start=end
   }
 }
 // 読売360度の二つの画角に共通する奥の小葉。支点は暗部内の推定。葉先は左上と右下に分かれる。
 {
   const upper=fork(6.,-.735,3.41),lower=fork(5.31,-.217,2.54)
   const joint=fork(5.573,-.187,3.196),elbow=fork(5.454,-.162,2.841)
   const limb=(a,b,r,t)=>rod(a,b,r,0x453d2e,bark,5,t)
   limb(fork(6.708,-.37,3.573),joint,.032,.021)
   limb(joint,elbow,.021,.015)
   limb(elbow,lower,.015,.009)
   limb(joint,upper,.019,.012)
   for(const [p,i]of [[upper,0],[lower,1]]){
     // 122.61〜124.37秒に下のまとまりは斜め右下、左上のまとまりは左へ散る。
     const tail=fork(i?5.113:6.041,i?.051:-.972,i?2.288:3.564)
     limb(p,tail,.009,.003)
     for(let n=0;n<8;n++){
       const a=mix(p,tail,(n+1)/8),j=n%2?1:-1
       const tip=add(a,.076*Math.cos(n),.082*j-.044,-.08*j)
       blade(a,tip,.027,i?0x92b276:0x729742,Z,.021,!mobile)
     }
     for(let j=0;j<(mobile?7:9);j++){
       const a=j*2.398+i*.864,dir=V(Math.cos(a),0,Math.sin(a)),side=V(-dir.z,0,dir.x)
       const reach=.131+.097*Math.cos(a*.519)**2
       const end=lift(p,.139*Math.sin(a)-.032*i).addScaledVector(dir,reach)
       limb(p,end,.005,.0022)
       for(let k=0;k<4;k++){
         const t=.185+k*.242,start=mix(p,end,t)
         const tip=lift(start,-.051+.119*Math.cos(k*1.57+a)).addScaledVector(dir,.081).addScaledVector(side,(k%2?1:-1)*.093)
         const tone=(i?[0x679448,0x97b964,0xa6b087]:[0x75a139,0xb4ca64,0x648d33])[(k+j)%3]
         blade(start,tip,.038,tone,dir,.021,!mobile)
       }
     }
   }
 }
 // 小さい白点は天井への仮の接続。器具の形状は未確定。
 yield
 const spot=V(12.481,4.419,-18.496),axis=V(1.608,-3.56,3.382).normalize()
 rod(lift(spot,.083),spot,.032,0x161614,blackout,6)
 const farEnd=spot.clone().addScaledVector(axis,.123)
 rod(spot,farEnd,.069,0x20211f,blackout,8,.046)
 rod(farEnd,farEnd.clone().addScaledVector(axis,.006),.033,0xfffdf0,lens,9)
 // 2方向の上方光。吊り点は未特定のため天井に接続する。
 for(const [x,z,tx,ty,tz] of [[12.696,-10.396,12.85,.98,-9.537],[13.791,-10.128,14.15,.611,-10.851]]){
   const a=V(x,4.408,z),d=V(tx,ty,tz).sub(a).normalize(),b=a.clone().addScaledVector(d,.23)
   rod(lift(a,.102),a,.031,0x252525,blackout,6)
   rod(a,b,.087,0x1e1f23,blackout,9,.074)
   rod(b,b.clone().addScaledVector(d,.008),.053,0xfff8df,lens,9)
 }
 ridge.open=B.idx.length
 for(const i of cover)B.idx.push(i)
}

// 開口と地形は同じローカル座標を参照。前庭の舗装の範囲を含む。施工図のない室内の接続距離は案内用。
export function sumitomoOpening(shape){
 const edgeOut=[...passageEdge.slice(2),[.026,-14.7],[9.94,-14.7],[9.94,-20.27],[9.54,-20.27],[9.54,-23.62],[16.27,-23.62],[16.27,-12.606],[28.54,-12.606],[28.54,-1.74],[16.27,-1.74],...rim,[edge(-9),-27.43],[-5.74,-27.43],[-5.74,-48.52],[6.08,-48.52]]
 shape.holes.push(new T.Path(edgeOut.map(([x,z])=>{const p=east(x,0,z);return new T.Vector2(p.x,-p.z)})))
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
 ['ランタンの説明',[21.82,1.381,-4.835],[21.93,2.739,-10.228],69],
 ['森への入口',[17.281,1.334,-7.444],[13.74,1.128,-7.575],69],
 ['木の根',[13.9,1.294,-8.146],[13.431,.895,-10.414],68],
 ['ベンチ',[14.84,1.69,8.13],[20.23,1.29,.33],64],
 ['東側',[-5.51,1.61,-7.74],[.4,1.74,-12.3],69]
]
export const sumitomoViews=localViews.map(([name,a,b,fov])=>({name,p:east(...a).toArray(),t:east(...b).toArray(),fov}))
// 入場映像の順。街路から前庭の東を通って腰壁の北を西へ進み、スロープの上端で折り返して東へ下り、
// 段の下の角を右へ曲がって黒い扉へ入る。前庭から段を直接下りることもできる。
const path=[[4.4,10.6],[4.4,8.2],[4.9,5.1],[6.95,3.95],[7.8,3.2],[12.4,3.1],[18.4,3.1],[20.5,2.7],[21,1.4],[20.1,1.07],[18.3,1.07],[14,1.07],[8.3,1.07],[6.7,1.02],[5.4,0.55],[4.75,-0.9],[4.95,-2.3],[5.82,-3.69],[6.345,-4.479],[7.51,-4.552],[8.113,-4.371],[9.371,-3.845],[10.6,-3.62],[12.83,-3.62],[13.68,-4.19],[13.68,-5.61],[15.83,-5.61],[18.35,-5.6],[19.72,-5.21],[21.82,-4.835],[22.67,-5.232],[23.98,-6.33],[24.94,-7.41],[25.592,-8.994],[27.15,-8.994],[27.15,-11.46],[23.32,-11.46],[19.4,-11.46],[17.271,-11.46],[17.271,-9.06],[17.271,-7.438],[15.246,-7.503],[14.092,-7.748],[13.866,-8.24],[14.141,-8.889],[14.474,-9.581],[14.665,-9.975],[14.976,-10.744],[15.153,-11.81],[15.015,-12.353],[14.933,-13.282],[14.78,-14.07],[14.921,-14.778],[14.909,-15.306],[14.646,-16.293],[14.208,-17.403],[14.157,-17.873],[13.935,-18.505],[13.732,-18.808]]
export const sumitomoRoute=path.map(([x,z])=>east(x,height(x,z)??0,z).toArray())
export function sumitomo(scene,light,low,mobile){
 const root=new T.Group()
 root.position.copy(base);root.rotation.y=angle
 root.name='住友館'
 const mat=material(light)
 function make(name,fn,store){
   const b=batch(store)
   fn(b)
   return b.finish(root,name,mat)
 }
 make('住友館　HP屋根と折れ棟',b=>{shell(b);soffit(b);signs(b)})
 make('住友館　裏の踊り場と換気口',b=>outskirts(b,V,steel,mobile,plotLevel))
 const coarse=make('住友館　遠景の外壁',b=>cladding(b,false))
 make('住友館　入口の段差',b=>{paving(b);entryDoor(b)})
 let boards,benches,rack,grove,ridge,lights,nursery,shop,exhibition,model,grass
 let planted=false,visit,ready,intro
 const work=workshop()
 // 接近時だけ森の続きと劇場を取得。離れた後で読込が終わってもメッシュは生成しない。
 const touch=(camera,pointer)=>{
   if(intro){
     const p=root.worldToLocal(camera.position.clone())
     if(p.x>17.98&&p.x<26.04&&p.y<5.34&&p.z< -2.116&&p.z> -10.22){
       const ray=new T.Raycaster()
       ray.setFromCamera(pointer,camera)
       const hit=intro.hit(ray)
       if(hit)return hit
     }
   }
   if(firstFog!=null&&grove?.visible){
     const ray=new T.Raycaster()
     ray.setFromCamera(pointer,camera)
     const hit=ray.intersectObject(grove,false)[0]
     if(hit&&grove.geometry.attributes.style.getX(hit.face.a)===29){
       inspection=false
       projected=projected==null?performance.now()*.001:undefined
       return projected==null?'白い光が差す森に戻しました。':'森の奥の光が変わります。'
     }
   }
   return visit?.touch(camera,pointer,lights)
 }
 const plant=(camera,pointer)=>{
   if(planted||!nursery?.plant(camera,pointer))return false
   planted=true
   return true
 }
 const receive=(camera,pointer)=>lights?.take(camera,pointer)??false
 const swing=entryMovement(mat.uniforms.entrySwing.value)
 let mural,outdoorInk,summer
 const drop=o=>{o.removeFromParent();o.geometry.dispose()}
 function update(pos){
   const x=U(pos.x,pos.z),z=W(pos.x,pos.z)
   const gap=Math.hypot(Math.max(-2.3-x,0,x-41.1),Math.max(0,z-3.7,-45.6-z),Math.max(pos.y-18,0))
   const near=gap<(mobile?43:68)
   const foyer=pos.y<4.2&&x>11.2&&x<28.54&&z< -1.1&&z> -13.4
   const inside=foyer||pos.y<4&&x>4.1&&x<24&&z<.3&&z> -20.164
   const outer=x<9&&pos.y<19&&z> -51&&z<11&&x> -21
   const viewLine=near&&pos.y<8&&x> -15&&x<44&&z> -3&&z<30
   if(!ready&&near&&(viewLine||outer||pos.y<10&&x> -3.3&&x<41.2&&z<3.9&&z> -45.43)){
     ready=import('./sumitomo-visit.js').then(module=>{
       visit=module.visit(root,mat,mobile,batch,lantern,{shopFloor,turf:(x,z)=>z>0?turfLevel(x,z):sideLevel(z)*sideBank(x,z),turfEdge:edge,plotLevel,plotPosts,exitZ,exitHalf,exitFront,exitLevel,exitStart,slope,floor,road,steel,roof,lamp,hinoki,work})
     }).catch(error=>{ready=undefined;console.warn('住友館の上階を取得できませんでした',error)})
   }
   // 触知図は館内のランタン操作や庭の描画とは別に出し入れする。
   if(visit&&near&&pos.y<9&&z> -12&&z<22&&x<16&&x> -24){
     const radius=(x-board.x)**2+(z-board.z)**2
     if(!outdoorInk&&radius<15**2)outdoorInk=visit.entranceGuide(board,ground)
     if(outdoorInk&&radius>18**2){outdoorInk.dispose();outdoorInk=undefined}
     else outdoorInk?.update()
   }else if(outdoorInk){outdoorInk.dispose();outdoorInk=undefined}
   swing(x,pos.y,z,performance.now())
   work.frame()
   if(visit&&viewLine&&!summer)summer=visit.summer(ground,summerPositions)
   if(summer){
     if(!near||pos.y>12||z< -8||z>36||x< -22||x>51){summer.dispose();summer=undefined}
     else summer.update(viewLine)
   }
   if(near)visit?.update(x,pos.y,-z,lights)
   else visit?.release()
   const crossing=!!visit?.within(x,-z,pos.y)
   // 段の上の谷と水の洞窟。壁の向こうの説明室は描かない。
   const valley=crossing&&pos.y<4.2&&x<10.7&&z> -27.39
   const atHall=near&&!valley&&pos.y<6&&x>6.65&&x<29.25&&z< -1&&z> -14.88
   // 前庭から扉を通る間に、最初の森と説明室を少しずつ組んでおく。
   const soon=near&&!!visit&&pos.y<5&&(x> -4&&x<14&&z>=.3&&z<9||x>4.1&&x<9&&z<.3&&z> -6)
   if((atHall||soon)&&visit&&!intro)intro=work.advance('説明室',visit.intro,atHall)
   if(!atHall&&!soon)work.cancel('説明室')
   if(intro){
     intro.show(atHall)
     if(!near||!soon&&!crossing&&(x<3||x>32||z>2||z< -20.3)||pos.y>7){intro.dispose();intro=undefined}
   }
   const carrying=crossing&&z> -27.39&&lights?.held()
   // 受渡しと森からは退場側の室内が見えない。白室・店舗からも棚を展開しない。
   const leaving=z< -27.5&&!crossing&&inPassage(x,z)
   const toBooth=leaving?Infinity:Math.hypot(x-7.52,z+3.65)
   // 森へ直行した最初の読込中だけ、見えない受渡し口と灯りを先に組み立てない。
   const booth=foyer||carrying||!crossing&&(visit||z> -18.97)&&toBooth<(mobile?23:38)&&pos.y<7
   const distance=Math.hypot(x+.12,Math.max(0,z+10.93,-26.67-z),Math.max(pos.y-3,0))
   const toShop=inside||crossing?Infinity:Math.hypot(Math.max(-.5-x,0,x-6),Math.max(-34.8-z,0,z+28),Math.max(pos.y-3,0))
   const toGallery=inside||crossing&&(x<35||z> -40)?Infinity:Math.hypot(Math.max(5.96-x,0,x-rear),Math.max(0,Math.abs(z-centre)-half))
   const visiting=toGallery<(mobile?13:19)&&pos.y<6
   // 客席を出て退場階段へ向かう上階の通路。下の展示室と模型は壁と床で見えないので、この間に少しずつ組む。
   const overpass=crossing&&z< -28&&x>(exhibition||model?31:34.6)
   if((visiting||overpass||toGallery<(mobile?16.5:23)&&pos.y<6)&&!exhibition){
     exhibition=work.advance('白い展示室',function*(){
       const made=yield* forestGallery(mat,mobile)
       yield
       if(visit){visit.galleryDetail(made.group);made.art=true}
       return made
     },visiting)
     if(exhibition)root.add(exhibition.group)
   }
   const leaveGallery=!overpass&&(toGallery>(mobile?18:25)||pos.y>9)
   if(leaveGallery)work.cancel('白い展示室')
   if(exhibition){
     if(visiting&&visit&&!exhibition.art){visit.galleryDetail(exhibition.group);exhibition.art=true}
     exhibition.group.visible=visiting
     if(leaveGallery){
       exhibition.dispose()
       exhibition=undefined
     }
   }
   const toModel=leaving?Math.hypot(x-rear+caseA,z-centre-caseB):Infinity
   // 階段から下り始めた時点で正面に木目の地図が見える。距離だけで消さない。
   const onStairs=x>rear-1.922&&x<rear&&z<=centre-first&&z>=centre-stairEnd
   // 白い室の手前の端からも見える。携帯でも同じ距離で用意し、近づいてから現れないようにする。
   const atModel=(onStairs||toModel<11)&&pos.y<5
   if((atModel||overpass||toModel<15&&pos.y<5)&&!model){
     model=work.advance('出口の模型',function*(){
       const made=yield* buildExitModel(mobile)
       yield
       if(visit){visit.guideInk(made,mobile);made.userData.ink=true}
       return made
     },atModel)
     if(model)root.add(model)
   }
   if(model&&visit&&!model.userData.ink){
     visit.guideInk(model,mobile);model.userData.ink=true
   }
   if(model)model.visible=onStairs||!crossing
   const leaveModel=!overpass&&(!onStairs&&toModel>16||pos.y>7)
   if(leaveModel)work.cancel('出口の模型')
   if(model&&leaveModel){
     model.removeFromParent()
     const materials=new Set()
     model.traverse(q=>{if(q.geometry){q.geometry.dispose();materials.add(q.material)}})
     for(const m of materials){m.map?.dispose();m.dispose()}
     model=undefined
   }
   const browsing=toShop<(mobile?9:15)&&pos.y<6
   if(browsing&&visit&&!shop)shop=visit.store()
   if(shop){
     shop.visible=browsing
     if(toShop>(mobile?14:21)||pos.y>9){
       shop.removeFromParent()
       shop.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material!==mat){o.material.map?.dispose();o.material.dispose()}}})
       shop=undefined
     }
   }
   if(outer&&!crossing&&visit&&!grass)grass=make('住友館　芝生と境界ブロック',b=>visit.verge(b,mobile),mobile?meshStore(20800,17500):meshStore(30600,22800))
   if(grass&&(!outer||crossing)){drop(grass);grass=undefined}
   const shelfVisible=x<.2&&pos.y<5&&distance<(mobile?8.5:14)
   if(shelfVisible&&!nursery)nursery=seedlings(root,mat,mobile,planted)
   if(nursery){
     nursery.group.visible=shelfVisible
     if(distance>(mobile?13:20)||x>2.8||pos.y>8){
       nursery.dispose()
       nursery=undefined
     }
   }
   if(near&&!boards){
     boards=make('住友館　スギ角材と木口',b=>cladding(b,true),meshStore(38200,31000))
     benches=make('住友館　前庭とベンチ',b=>{court(b,mobile);pavingDetail(b,mobile);serviceScreen(b,V,steel,mobile)},mobile?meshStore(34000,41200):meshStore(53200,72600))
   }
   if(booth&&!rack){
     rack=make('住友館　受渡し口',b=>vestibule(b,mobile))
     lights=shelfLamps(root,mat,mobile,()=>visit)
   }
   // 斜めの壁と棚を同時に通過する範囲で生成し、館内の奥や他館へ移ったら解放する。壁の向こうの暗い折返しと森では作らない。
   if(booth&&visit&&toBooth<16&&!(z< -6.4&&(x<18.2||z< -9.8))&&!mural)mural=visit.entryMural(wallTurn,muralAxis,muralOut)
   if(mural){
     mural.plane.visible=booth&&toBooth<17
     if(toBooth>19||pos.y>7||!near){mural.dispose();mural=undefined}
   }
   // 段の開口は谷のどこからも、霧の先の開口は小室の奥（d=25.6）まで見える。
   const through=valley||inside||x>=8&&x<22&&z<=-20.16&&z> -25.6&&pos.y<4
   if((through||soon)&&!grove){
     const made=work.advance('森への入口',function*(){
       const b=batch(meshStore(mobile?29800:60500,mobile?27700:53900,{round:k=>k===rock||k===26})),line=[]
       yield* forest(b,mobile,line)
       yield
       const o=yield* b.pack(root,'住友館　森への入口',groveMaterial(mat.uniforms,0,line))
       // 右端の株は葉先を曲げ、霧の計算範囲の後ろに切れていた部分を内側へ戻す。
       const {position,style}=o.geometry.attributes
       for(let i=0;i<position.count;i++){
         if(style.getX(i)!==leaf)continue
         const z=position.getZ(i)
         if(z> -17.63)continue
         if(z< -20.074)position.setZ(i,-20.074-.055*Math.tanh((-z-20.074)/.055))
         const y=position.getY(i)
         // 床の面（floor+.0115）より3mm上に伏せ、葉と床が同じ面で競らないようにする。
         if(y<floor+.0145)position.setY(i,floor+.0145)
       }
       return [o,line]
     },through)
     if(made)[grove,ridge]=made
   }
   if(!grove&&!through&&!soon)work.cancel('森への入口')
   if(boards)boards.visible=benches.visible=near
   if(rack){
     rack.visible=lights.stock.visible=booth
     lights.move(x,z)
     if(!booth&&(pos.y>10||toBooth>(mobile?29:46))){
       lights.dispose();drop(rack)
       rack=lights=undefined
     }
   }
   if(grove){
     grove.visible=through
     grove.geometry.setDrawRange(0,visit?.valley?ridge.open:Infinity)
     grove.material.uniforms.eye.value.set(x,pos.y,z-grove.position.z)
     if(!inside||z>grove.position.z-4.8||z<=grove.position.z-11.18){
       mat.uniforms.forestTime.value=0
       mat.uniforms.forestLamp.value.set(0,0)
     }
     // 谷・洞窟・木立を回って戻る間は持ち続け、返却の前室の先や館の外へ出たら解放する。
     if(!through&&!soon&&(pos.y>7||z< -27.4||z>14||x>27||x<(z>.3?-9:1))){
       grove.material.dispose();drop(grove);grove=undefined
     }
   }
   if(boards&&gap>(mobile?55:86)){
     drop(boards);drop(benches);boards=benches=undefined
   }
   forestEntrance(x,pos.y,z)
   coarse.visible=!near
 }
 trim(low)
 scene.add(root)
 const level=(px,pz,eye)=>{
   const x=U(px,pz),z=W(px,pz)
   return visit?.floor(x,-z,eye??1.67)??height(x,z)
 }
 function blocked(px,pz,eye){
   if(px<385||px>451||pz> -6||pz< -75)return false
   const x=U(px,pz),z=W(px,pz)
   if(beforeForest(x,-z)&&(eye??1.67)<4.2)return false
   if(visit?.walk(x,-z,eye??1.67)!==undefined)return false
   if(eye>3.48&&z< -27.37&&x>8&&x<38.65&&z> -45.42)return true
   if(x>40.98&&x<45.22){
     if(serviceBarrier(x,z))return true
     if(z> -1.1&&westPosts.some(([u,v])=>(x-u)**2+(z-v)**2<.085))return true
   }
   if((z>-.18&&x> -3.4||z> -1.1&&x>40.98)&&nearBelt(x,z))return true
   if(inDesk(x,z))return true
   if(z>2.75){
     if(z>3.8&&z<9.99&&queuePosts.some(([u,v])=>(x-u)**2+(z-v)**2<.12))return true
   if(z>4.6&&z<5.79&&desks.some((u,i)=>Math.abs(x-u)<1.16&&Math.abs(z-seatV[i])<.478))return true
   if(z<4.2&&obstructed(x,z))return true
   return parasols.some(([u,v])=>(x-u)**2+(z-v)**2<.079)
   }
   if(z< -34.82&&z> -48.52&&x>=-5.74&&x<6.08){
     if(x< -5.53)return false
     // 傘の重しと苗の台の間は約0.94m。土に置いた育苗箱（二つ目の傘の脇）の所だけ狭まる。
     if(x<(Math.abs(z+40.262)<.3?-2.01:-2.26)||x>-.32||z< -44.92)return true
     return z> -35.06&&x> -.84||plotPosts.some(([u,v])=>Math.abs(z-v)<.72&&(Math.abs(x-u)<.72||x> -1.706))
   }
   if(x< -4.687&&x> -5.985){
     if(Math.abs(x+5.329)<.622&&Math.abs(z+32.214+.19*(x+5.329))<.326)return true
     if(x> -5.74&&z> -34.82&&z< -27.43&&Math.abs(z-exitZ)>exitHalf-.248)return true
     if(Math.hypot(x+4.96,z+31.756)<.302)return true
     // 東の通路の幅制限が売店五段の北側出口へ食い込まないようにする。
     if(Math.abs(z-exitZ)<exitHalf-.248)return false
   }
   if(inPassage(x,z)||x<-.216&&x>=-4.687&&z< -30.1&&z> -35.04)return shopBarrier(x,z)
   if(x<-.216){
     if(z< -30.17||x<edge(z)-.18)return false
     if(x< -2.97)return z<sideLow+.228||z>sideHigh-.286
     if(x>-.557&&z< -10.94&&z> -26.63)return true
     if(Math.abs(x+1.6)<.239&&[-3.03,-5.72,-8.08,-9.39].some(q=>Math.abs(q-z)<.228))return true
     return z>0&&obstructed(x,z)
   }
   if(x>41.24||z< -45.76)return false
   // 段の右の袖に一本だけ置いた柱（6.42, 1.42）も、列の柱と同じ余白でよける。
   if(z>=0)return obstructed(x,z)||x<.026&&z<.1||(x-6.42)**2+(z-1.42)**2<.085
   if(x<=.247)return true
   if(z> -1.773&&x>=5.934)return z<-.705||obstructed(x,z)
   if(z>= -5.215&&x<=7.706){
     if(x<.3||x+z*1.096<.46)return true
     if(x>=5.946&&z> -1.98&&z<-.69)return true
     if(x>=6.54&&(z< -5.046||z> -4.058))return true
     return false
   }
   if(x>=7.706&&x<14.184&&z< -2.747){
     if(x<=7.844)return z< -5.046||z> -4.058
     if(z> -4.56)return false
     // 折れた壁際でも肩と角を離す。左端は閉じた扉の枠から前室まで。
     if(x<wallTurn.x&&z>Math.max(muralBoundary(x)+.315,-5.39+(wallHeel.z+5.39)*(x-7.57)/(wallHeel.x-7.57)+.416))return false
   }
   if(z< -4.31&&z> -20.3){
     return !inGrove(x,z)
   }
   return true
 }
 // 縁へ斜めに当たったら、進む向きを横へ少しずつ回し、最初に歩ける向きへその成分だけ進む。
 // 館は会場の軸から8.3度傾くため、東西か南北の片方だけへ進む共通の滑りは、縁へ8.3度より深く向くと止まる。
 // 通れるかは呼び出し側の判定 free だけで決め、歩ける範囲は広げない。
 // 戻り値は次の位置。館の床の外では undefined、進めないときは null。左右へ振れ続ける奥まった所では止める。
 const bends=[15,30,45,60,75].map(a=>[Math.cos(a*pi/180)**2,Math.cos(a*pi/180)*Math.sin(a*pi/180)])
 let hand=1,swings=0,last
 function slide(a,b,x,z,eye,free){
   if(level(a,b,eye)===undefined)return
   if(!last||Math.hypot(last[0]-a,last[1]-b)>.001)swings=0
   const dx=x-a,dz=z-b
   for(const [u,v]of bends)for(const s of [hand,-hand]){
     const p=a+dx*u-dz*v*s,q=b+dz*u+dx*v*s
     if(!free(p,q))continue
     if(s!==hand){
       if(++swings>3)break
       hand=s
     }
     return last=[p,q]
   }
   last=undefined
   return null
 }
 // いつき（斎）ZpUcIeOhzq0、秒。手元の一灯の上窓と周囲の照り返しの相対値。
 // 画面に入る前後は試写上の短い遷移。機器の発光周期・他の灯体との関係は未確定。
 const pulse=[[884.50,0,.9],[884.87,1,.96],[885.17,1,1],[885.57,1,.28],[886.07,1,.21],[886.67,1,.95],[887.17,1,.18],[887.66,1,.92],[888.28,1,.87],[888.73,1,.32],[889.16,1,1],[889.81,1,.41],[890.45,1,.21],[890.89,1,.94],[891.17,1,.96],[891.64,0,.96]]
 // 実写比較用に時点を手動指定。ほかの部屋や棚の灯体には継続させない。
 const setForest=sec=>{
   const active=grove?.visible&&grove.material.uniforms.eye.value.z< -4.8&&grove.material.uniforms.eye.value.z> -11.18
   const end=sec>=878.15&&sec<=893.54
   mat.uniforms.forestTime.value=active&&Number.isFinite(sec)&&(end||sec>=787.47&&sec<=838.46)?sec:0
   const lamp=mat.uniforms.forestLamp.value
   lamp.set(0,0)
   if(mat.uniforms.forestTime.value&&end&&sec>=pulse[0][0]&&sec<=pulse[pulse.length-1][0]){
     let j=1
     while(pulse[j][0]<sec)j++
     const a=pulse[j-1],b=pulse[j],f=(sec-a[0])/(b[0]-a[0]),u=f*f*(3-2*f)
     lamp.set(a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2]))
   }
   return mat.uniforms.forestTime.value
 }
 // 順路で最初の森に入ると白い光と手元の点灯を開始する。奥の壁のタップで観測した別の場面へ移る。
 // 映像の空白は補間しない。時点指定の比較では自動制御より手動の指定を優先する。
 let firstFog,projected,inspection=false
 const calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 function forestEntrance(x,y,z){
   if(!grove?.visible||y>=3.5||x<11.83||x>17.77||z> -6.69||z< -11.84){
     if(firstFog!=null||projected!=null||inspection){
       firstFog=projected=undefined;inspection=false
       if(grove)grove.material.uniforms.approach.value=0
       setForest(0)
     }
     return
   }
   if(inspection)return
   const now=performance.now()*.001
   if(firstFog==null)firstFog=now
   if(projected!=null){
     const t=now-projected
     if(t<=838.46-787.47){
       grove.material.uniforms.approach.value=0
       setForest(787.47+t)
       return
     }
     projected=undefined;firstFog=now
   }
   setForest(0)
   const elapsed=calm?0:now-firstFog
   grove.material.uniforms.approach.value=1+elapsed
   // 白い光に応じて手元が紫に変わる箇所だけを取り出す。実機の信号の再現ではない。
   if(elapsed<14.19&&lights?.held()){
     const sec=879.35+elapsed
     if(sec>=pulse[0][0]&&sec<=pulse[pulse.length-1][0]){
       setForest(sec)
     }
   }
 }
 function forestFrame(sec){
   inspection=Number.isFinite(sec)&&sec!==0
   if(grove)grove.material.uniforms.approach.value=0
   return setForest(sec)
 }
 const forestPlaying=()=>(mat.uniforms.forestTime.value>0||firstFog!=null)&&!!grove?.visible
 // 屋外につながる二組の門を一部でも見通せるときは会場全体を通常どおり描く。
 // 庇の下は四隅の視線がすべて戸枠の内側へ入る場合だけ。振り返り、見下ろし、移動中も毎回判定する。
 const gate=new T.Box3(V(7.16,-.56,-5.61),V(7.92,3.27,-1.59))
 const sight=new T.Frustum(),viewClip=new T.Matrix4(),eyeToHall=new T.Matrix4(),rayPoint=V(),paused=[]
 function enclosure(camera,renderer,target){
   if(!visit||!rack?.visible||!boards?.visible||!grove?.visible||!mural?.plane.visible||camera.isArrayCamera)return false
   const eye=camera.position,y=eye.y,x=U(eye.x,eye.z),z=W(eye.x,eye.z)
   if(x<=5.56||x>=14.1||z>=-2.67||z<=-6.32||y<.23||y>2.04)return false
   if(z<=muralBoundary(x)+.18)return false
   camera.updateMatrixWorld()
   if(x>=7.97){
     viewClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld)
     sight.setFromProjectionMatrix(viewClip)
     if(sight.intersectsBox(gate))return false
   }else{
     if(z>=-2.757||z<=-5.19)return false
     eyeToHall.copy(root.matrixWorld).invert().multiply(camera.matrixWorld)
     viewClip.copy(camera.projectionMatrix).invert()
     for(let i=0;i<4;i++){
       rayPoint.set(i&1?1.013:-1.013,i&2?1.013:-1.013,.5).applyMatrix4(viewClip).applyMatrix4(eyeToHall)
       const dx=rayPoint.x-x
       if(dx<=.00001)return false
       const length=(8.04-x)/dx,u=y+length*(rayPoint.y-y),v=z+length*(rayPoint.z-z)
       if(u<-.18||u>2.53||v< -5.248||v> -2.64)return false
     }
   }
   // ここからは前室の外に水面も空も見えない。背景、露出、ポスト処理は共通のまま。
   try{
     for(const node of scene.children)if(node.visible&&node!==root&&!node.isLight&&!node.isCamera){
       paused.push(node)
       node.visible=false
     }
     renderer.setRenderTarget(target)
     renderer.render(scene,camera)
   }finally{
     for(const node of paused)node.visible=true
     paused.length=0
   }
   return true
 }
 return {root,level,blocked,slide,update,receive,plant,touch,enclosure,get ready(){return ready},get interiorReady(){return !!visit},forestFrame,forestPlaying,views:sumitomoViews,route:sumitomoRoute,split:trim}
}
