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
 return new T.ShaderMaterial({uniforms:{handLight:{value:new T.Vector4(0,0,0,0)},vacancy:{value:-1},sun,night,after,dusk,rain,captureFloor},vertexColors:true,side:T.DoubleSide,
 vertexShader:head+`
 attribute vec2 style;
 void main(){
   P=position;C=color;S=style;st=uv;
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
     p=instanceMatrix*p;
     if(style.x==0.)P=p.xyz;
   #endif
   vec4 world=modelMatrix*p;
   W=world.xyz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`,
 fragmentShader:head+`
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
     vec2 v=P.z>4.&&k==2.?vec2(P.x,P.z+P.y):st;
     float on=1.-smoothstep(8.,27.,range);
     float root=grainValue(v*vec2(1.3,13.)+S.y*44.);
     float w=v.y+.015*root+.0045*grainValue(v*vec2(4.,32.));
     float ring=k==3.?length((v-(P.z>4.?vec2(.0275):vec2(.026,.044)))*vec2(.85,1.)):w;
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
     if(k==12.&&P.y<.4)light+=vec3(.48,.21,.11);
   }else if(k==8.||k==9.){
     vec2 domain=P.xz+P.y*vec2(.62,.36);
     float mottling=grainValue(domain*1.8);
     float leaves=grainValue(domain*4.)+.25*grainValue(domain*13.);
     float patches=smoothstep(.37,.73,leaves);
     float spill=fall((P-vec3(14.793,-.18,-6.79))*vec3(2.7,2.8,3.1))
                +fall((P-vec3(15.449,-.18,-9.))*vec3(2.7,2.8,3.1))
                +fall((P-vec3(15.53,-.18,-10.834))*vec3(2.7,2.8,3.1));
     float beam=fall((P-vec3(14.,.18,-9.1))*vec3(.5,.53,.47));
     light=vec3(.46,.65,.60)*(.39+.77*mottling)*soft;
     light+=vec3(.57,.45,.37)*beam*(.09+mottling);
     light+=vec3(1.46,.85,.5)*spill;
     light+=vec3(.30,.31,.26)*patches*smoothstep(.56,1.43,P.y);
     paint*=.87+.25*grainValue(domain*12.);
     if(P.y<-.23&&N.y>.8){
       light=vec3(.55,.67,.94)*(.63+.42*patches)+vec3(1.48,1.19,.71)*spill;
       light+=vec3(.91,.6,.33)*patches*(.29+.54*mottling);
       light*=.36;
     }
   }
   if(handLight.w>.5 && (k==7.||k==8.||k==9.)){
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
     light+=vec3(.33,.30,.257)*wash*(.89+.48*sky);
   }
   if(P.z< -27.6&&P.x> -4.4&&P.x<13.&&P.y<3.6){
     float canopy=fall((P-vec3(1.59,1.09,-29.41))*vec3(.44,.53,.72));
     float hall=smoothstep(3.,6.08,P.x)*(1.-smoothstep(1.93,3.2,abs(P.z+32.38)));
     float arc=fall((P-vec3(1.82,1.92,-32.47))*vec3(.19,.46,.39));
     light+=vec3(.89,.79,.59)*canopy+vec3(.49,.44,.38)*arc;
     light=mix(light,vec3(.91,.895,.877)*(.86+soft*.25),hall);
   }
   if(P.x> -4.72&&P.x<.18&&P.z<2.5&&P.z> -33.7&&P.y<5.4){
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
     light+=sky*fade*(vec3(.81,.724,.587)*hot+vec3(.378,.492,.544)*beam*above);
   }
   vec3 rgb=paint*light;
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
       float width=1.+.14*dist;
       spots=(exp(-3.47*r*r/width)+.17*exp(-.67*r*r/width))/width;
     }
     if(floorFace){
       float spill=1.-smoothstep(7.54,9.93,P.x);
       rgb=C*(.244+.027*grainValue(P.xz*72.)+.47*spill)+spots*vec3(.96,.766,.516);
       rgb+=vec3(.11,.053,.021)*smoothstep(13.53,14.59,P.x);
     }else{
       rgb=C*(.195+.042*rim)+spots*vec3(.53,.347,.163);
       if(wallFace&&ray.x>.04&&P.x<14.6){
         vec2 q=P.yz+ray.yz*((14.603-P.x)/ray.x);
         float dy=min(abs(q.x-.919),abs(q.x-1.482));
         float dz=abs(mod(q.y+3.753,.224)-.112);
         float hot=(1.-smoothstep(.9,1.17,abs(q.y+3.641)))*exp(-33.*dy*dy);
         if(vacancy>=0.){
           vec2 gap=q-vec2(vacancy<9.?.919:1.482,-3.641+(mod(vacancy,9.)-4.)*.224);
           hot*=smoothstep(.048,.173,length(gap));
         }
         rgb+=vec3(.66,.244,.072)*hot*(.45+.42*exp(-205.*dz*dz));
       }
       float b=exp(-abs(P.y-1.934)*6.3-abs(P.x-12.41)*.93);
       rgb+=vec3(.016,.136,.28)*b;
     }
   }
   if(k==13.)rgb=C*(.49+.64*sky);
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
     rgb=C*(ambient+daylight)+vec3(1.,.943,.871)*(.226*cove+.116*wash)*C;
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
     // 箱面の葉の抜き。記載内容・展示図版は含めない。
     vec2 p=st/.263-.5;
     float a=length(vec2((p.x+p.y+.37)*1.81,(p.x-p.y)*4.1));
     float b=length(vec2((p.x-p.y-.24)*2.24,(p.x+p.y-.466)*5.6));
     rgb=mix(C,vec3(.988,.968,.939),.76*(1.-smoothstep(.93,1.,min(a,b))))*.972;
   }
   if(k==17.||k==18.){
     vec3 q=vec3(40.57-P.x,P.y+.859,P.z+32.16);
     // 床下灯、ガラスの縁、地図上の壁洗いと窪みの読書灯。照度は未測定。
     float nearest=length(max(abs(q.xz-vec2(3.9275,1.685))-vec2(1.17,.57),vec2(0.)));
     float glow=exp(-5.7*nearest-13.5*abs(q.y-.011));
     float wash=.29*exp(-abs(q.z-4.28)*3.7-abs(q.y-3.72)*1.17)
          *(.51+.49*cos((q.x-.93)*6.83));
     float task=.38*fall((q-vec3(-.31,2.,-.91))*vec3(3.2,1.5,2.58));
     float strength=.771+.144*max(0.,N.y)-.183*smoothstep(3.,3.91,q.y)+wash+task;
     strength+=.086*fall((q-vec3(6.95,.141,0.))*vec3(.6,.98,.5));
     strength-=.154*exp(-abs(q.y-.12)*2.);
     if(q.y<.027){
       strength+=.126-.115*smoothstep(1.85,3.1,abs(q.z));
       strength+=.33*fall((q-vec3(.565,0.,-.21))*vec3(1.65,1.,1.01));
     }
     if(q.z< -2.04&&q.x<1.922){
       strength*=.74+.69*fall((q-vec3(.971,.45,-2.776))*vec3(.91,.47,1.76));
     }
     if(k==18.){
       vec2 uv=vec2(q.x+.67*q.z,q.y);
       float g=grainValue(uv*vec2(68.,2.3))*.68+grainValue(uv*vec2(25.,.81))*.32;
       strength+=(g-.5)*.17;
     }
     strength-=.115*smoothstep(1.56,3.69,abs(q.x-3.85));
     rgb=C*strength*S.y+vec3(.54,.412,.238)*glow;
   }
   if(k==19.||k==20.){
     // 9:38〜45の踊り場、下段の光と手すり。照度値や配光曲線は未特定。
     vec3 q=vec3(40.57-P.x,P.y+.859,-P.z-32.16);
     float foot=fall((q-vec3(.983,.46,3.043))*vec3(.98,.63,.927));
     float spot=fall((q-vec3(.961,1.908,6.102))*vec3(2.05,.36,2.29));
     float stair=fall((q-vec3(.968,2.67,9.136))*vec3(.92,.24,.79));
     float low=fall((q-vec3(.96,4.275,4.18))*vec3(1.51,2.7,1.63));
     float reflectance=.098+.103*stair+.322*low+.21*foot+.081*spot;
     float sheen=pow(abs(N.y),3.)*(.11*stair+.161*foot+.24*spot);
     rgb=vec3(.023,.019,.027)+C*(reflectance+sheen+vec3(1.,.927,.844)*(.71*foot+.798*spot))
         +vec3(.045,.005,.01)*fall((q-vec3(.146,1.123,2.138))*5.9);
     if(k==20.){
       float ray=pow(max(0.,dot(R,normalize(vec3(.365,.83,-.47)))),8.);
       rgb=C*(.094+.09*stair+.141*spot+.385*foot+(.14+.673*foot+.18*stair)*(ray+.57*rim));
     }
   }
   if(k==11.){
     float d=(P.y-.123)*17.6;
     float f=exp(-d*d-.76*pow(abs(st.x/.11-.5),2.));
     rgb=mix(vec3(.75,.068,.007),C*1.64,f);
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
 // 25.56、27.90秒の基礎。角材の下で面が奥へ戻り、地表まで連続する。
 B.quad(pt(0,foot-.14,-.043),pt(len,foot-.14,-.043),pt(len,y0,-.043),pt(0,y0,-.043),0xc9c6be,road)
 B.quad(pt(0,y0,-.043),pt(len,y0,-.043),pt(len,y0,-.111),pt(0,y0,-.111),0xbfb8ad,road)
 const max=Math.max(top(0),top(len))
 for(let row=0,y=y0;y<max;row++){
   const [h,thick]=sizes[courses[row%courses.length]]
   const offset=thick-.098
   // 27.90・30.08秒、斜壁下部に段をまたいで縦に並ぶ継ぎ目。位置と上部は概算。
   const phase=A.x===0&&E.x===6&&y<1.22?0:[0,.34,.62,.12,.77,.45,.18][row%7]
   let a=0
   for(let j=0;a<len;j++){
     let b=Math.min(len,a+(j===0?3.62*(1-phase):3.62))
     if(A.x===0&&A.z===-10.93){
       // スギを棚の後ろへ通さない。点群上で箱の高さは二層刻み。
       const cuts=tiers.filter(([lo,hi,level])=>y+h>level-.14&&y<level+.198)
       if(cuts.length){
         const l=A.z-Math.max(...cuts.map(t=>t[1])),r=A.z-Math.min(...cuts.map(t=>t[0]))
         if(a>=l&&a<r){
           const baseY=y<-.131?-.138:y
           B.quad(pt(l,baseY,.013),pt(r,baseY,.013),pt(r,y+h+.0027,.013),pt(l,y+h+.0027,.013),0xf1d6ac,hinoki,1.03,r-l,h+.0027)
           a=r;continue
         }
         if(a<l)b=Math.min(l,b)
       }
     }
     const l=a+.001,r=b-.001
     if(r<=l)break
     const t=top(l),u=top(r)
     if(t<=y&&u<=y){a=b;continue}
     let left=l,right=r
     if(t<y)left=l+(r-l)*(y-t)/(u-t)
     if(u<y)right=l+(r-l)*(t-y)/(t-u)
     const fade=.93+.154*((row*7+j*11)%17)/16
     // 正面の材の木口を出し、側面の材をその背後までで止める。角で二枚を貫通させない。
     const edge=A.x===frontLine
     const start=edge&&left<.002?(d.x>.9?-.021*phase: .111):left<.002?-.021*phase:left
     const stop=edge&&right>len-.002&&d.z>.9?len-.111:right>len-.002?right+.013*phase:right
     if(stop<=start) {a=b;continue}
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
     const end=Math.max(-28.37,b)
     if(a>end)B.quad(V(.026,h,a),V(.026,sideLevel(end),end),V(.026,.02,end),V(.026,.02,a),0x978c7f,road)
     for(const [za,zb]of [[0,-9.88],[-10.93,-26.67],[-27.72,-28.37]]){
       const hi=Math.min(za,a),lo=Math.max(zb,b)
       if(hi>lo){
         const x=za===-10.93?-.008:-.06
         B.quad(V(x,sideLevel(hi),hi),V(x,sideLevel(lo),lo),V(x,floor+.156,lo),V(x,floor+.156,hi),0xbab6af,road)
       }
     }
   }
   if(!link)B.quad(V(-3.25,h+.01,a),V(-3.25,k+.01,b),V(-3.165,k+.01,b),V(-3.165,h+.01,a),0x45403a,steel)
 }
 for(const [z,x]of [[3.34,-.18]]){
   B.quad(V(-4.687,0,z),V(-3.399,sideLevel(z),z),V(x,sideLevel(z),z),V(x,0,z),grey,road)
 }
 B.quad(V(-.18,0,3.34),V(-.18,floor,3.34),V(-.18,floor,2.75),V(-.18,0,2.75),grey,road)
}
// East-069/070の画面位置を、北東端から南端までの軒の母線へ逆投影。
// 奥側は10月12日の3地点を同時に推定した列。店側手前で軸が変わる。
const eastSpots=[...[-.26,-2.64,-4.95,-7.21].map(z=>[-1.47,z]),
  ...Array.from({length:9},(_,i)=>[-1.53,-.326-(i+4)*2.291]),[-.77,-29.31],[-.77,-31.29]]
function eaveLights(B){
 const left=V(-2.26,5.662,3.61),right=V(-2.19,1.504,-34.77)
 const head=V(0,4.463,0),tail=V(0,1.586,-34.77)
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
 for(const [x,z]of eastSpots){
   const [p,normal]=at(x,z)
   const lens=h=>p.clone().addScaledVector(normal,h)
   // 順に枠・凹んだ反射板・光源。軒天の下向きにそろえ、上面へ突き抜けない。
   B.rod(lens(-.004),lens(.015),.066,0x564738,steel,14,.069)
   B.rod(lens(.015),lens(.02),.06,0xc8c5bb,steel,14,.057)
   B.rod(lens(.02),lens(.022),.044,0xfff7de,13,14)
 }
}

function cladding(B,detail){
 if(detail)eaveLights(B)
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
 if(detail)planterBoards(B)
 eastWall(-27.72,-28.37)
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
 shopShell(B,detail)
 B.quad(V(-.05,1.97,-30.15),V(4.24,1.97,-30.15),V(4.24,5.744,-30.15),V(-.05,3.36,-30.15),0x8d6b50)
 B.box(41.0,.39,-.678,.075,.844,.612,0x835b39)
}
// 店舗の角からギャラリー側へ。実際の地表の沈み込みは点群の下限で打切り。
const shopFloor=sideLevel(-30.17)
// 読売新聞の9月26日撮影に合わせた推定値。店扉 u=5.96 を基準にする。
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
function passage(B){
 const f=shopFloor
 const strip=(a,b,c,d,y,t,k=road,g=1)=>B.quad(V(a,y,c),V(b,y,c),V(b,y,d),V(a,y,d),t,k,g)
 B.quad(V(-4.687,0,-34.82),V(-3.399,f,-34.82),V(-3.399,f,-30.17),V(-4.687,0,-30.17),0x657036,road)
 strip(-3.399,.026,-34.82,-30.17,f,grey)
 strip(.026,5.96,-34.82,-28.37,f,grey)
 for(let i=1;i<passageEdge.length;i++){
   const [x,z]=passageEdge[i-1],[u,v]=passageEdge[i]
   if(x===-4.687){
     B.quad(V(x,0,z),V(-3.399,f,z),V(u,f,v),V(u,0,v),0x8d8278,road)
   }else B.quad(V(x,0,z),V(u,0,v),V(u,f,v),V(x,f,z),0x8d8278,road)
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
   // 模型側の帯は左半分。肩幅を引いた通れる範囲を床の切替より広く取る。
   if(x>roomEnd-.812){
     if(x<roomEnd+.28&&v>1.314)return true
     if(x<roomEnd-.121&&(d>-.298||d< -1.097))return true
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
       if(a>2.473&&a<5.382&&d>.826&&d<2.544)return true
       if(a>6.87&&d>1.667&&d<2.761)return true
     }
     return false
   }
   if(v>3.57||x<6.65&&v>1.79)return true
   if(x<8.91&&v<.297||x>8.47&&x<8.91&&d<.217&&d> -2.17)return true
   if(x>7.69&&x<8.82&&d<.14&&d> -1.04)return true
   if(v>1.86&&v<2.93&&[11.209,22.612].some(a=>Math.abs(x-a)<.56))return true
   if(Math.hypot(x-26.721,d-.887)<.672||Math.hypot(x-16.753,d+.878)<.672)return true
   return false
 }
 if(x< -2.97||z< -34.38)return true
 if(Math.abs(x-.53)<.429&&Math.abs(z+33.12)<.423)return true
 if(x<.29&&x>-.298&&z> -30.53)return true
 if(z> -30.55&&x>.28&&x<1.036)return true
 if(z> -29.01&&x>1.03&&x<2.92)return true
 if(z> -30.548&&x>=2.765&&x<4.45||z> -29.32&&x>.1&&x<5.98)return true
 if(x>4.02&&x<4.53&&z> -30.56||x>4.5&&x<5.92&&z> -29.909)return true
 if(x>4.67&&x<6.26&&[-34.19,-32.244,-32.059,-30.13].some(t=>Math.abs(z-t)<.239))return true
 if(x>5.68&&(z< -34.38||z> -30.15))return true
 return x>5.3&&Math.abs(z-centre)>1.82
}
// 小文字列は右寄せ2段。向かって右は南面で－u、東面で＋v。
function shopName(B,o,right,entrance=false){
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
 if(entrance){
   word('UNKNOWN',-.541,0,.082)
   word('FOREST',.069,0,.082)
   return
 }
 word('UNKNOWN',-.932,.018,.111)
 word('FOREST',-.825,-.132,.111)
 word('SHOP',-.087,-.117,.243)
}
function shopShell(B,detail){
 const f=shopFloor,ink=0x201e20,wood=0xb18359,chalk=0xf3efe9
 const box=(x,y,z,w,h,d,t,k,g)=>B.box(x,f+y,z,w,h,d,t,k,g)
 // 柱、庇の裏面、店内の壁と開口見込み
 box(.53,1.43,-33.12,.445,2.86,.436,0x595452,steel)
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
   for(const z of [-31.638,-33.685])for(const x of [.96,3.21,5.03]){
     const p=ceiling(x,z)
     B.rod(lift(p,-.027),p,.055,ink,steel,12)
     B.rod(lift(p,-.031),lift(p,-.027),.038,0xfffee3,lamp,12)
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

function merchandise(root,mat,mobile){
 const g=new T.Group()
 g.name='住友館　ショップと展示室'
 root.add(g)
 const B=batch(),glass=batch(),f=shopFloor,edge=0x211e1c,wood=0xc79563,milk=0xf6f4ee
 const pt=(x,y,z)=>V(x,f+y,z)
 const box=(x,y,z,w,h,d,t,k,s)=>B.box(x,f+y,z,w,h,d,t,k,s)
 // ガラスの棚、黒枠とロック、上下の冊子、上の立看板。
 const x0=.18,x1=.676,z0=-29.661,z1=-28.595
 for(const x of [x0,x1])for(const z of [z0,z1])box(x,.496,z,.02,.97,.02,edge,steel)
 for(const y of [.158,.985]){
   for(const x of [x0,x1])box(x,y,-29.128,.02,.023,1.08,edge,steel)
   for(const z of [z0,z1])box(.428,y,z,.511,.023,.023,edge,steel)
 }
 for(const y of [.162,.583,.987])glass.quad(pt(x0,y,z0),pt(x1,y,z0),pt(x1,y,z1),pt(x0,y,z1),milk)
 for(const x of [x0,x1])glass.quad(pt(x,.156,z0),pt(x,.98,z0),pt(x,.98,z1),pt(x,.156,z1),milk)
 for(const z of [z0,z1])glass.quad(pt(x0,.156,z),pt(x1,.156,z),pt(x1,.98,z),pt(x0,.98,z),milk)
 box(.428,.089,-29.128,.49,.148,1.051,milk)
 box(.163,.918,-29.13,.028,.057,.076,edge,steel)
 box(.177,.563,-29.13,.005,.761,.006,0x6c746e,steel)
 for(const y of [.18,.599,1.004]){
   box(.44,y,-29.134,.394,.014,.973,0x67983b)
   if(y<1)for(let i=0;i<4;i++){
     const z=-29.485+i*.237
     box(.395,y+.023,z,.26,.029,.177,i%2?milk:0xc9dce4)
   }
 }
 for(const z of [-29.341,-28.925]){
   box(.456,1.044,z,.078,.065,.207,wood,roof)
   B.block(pt(.457,1.181,z),V(.031,-.004,0),V(.056,.286,0),V(0,0,.21),z< -29?0x496f6d:0x5e8b51)
   B.block(pt(.497,1.13,z),V(.024,.007,0),V(-.108,.236,0),V(0,0,.021),wood)
 }
 // 白色の引戸、L字棚、レジ。箱と冊子は写真から読めるまとまりだけを置く。
 box(3.212,.329,-29.35,.44,.586,1.781,milk)
 box(2.522,.329,-28.57,1.348,.586,.369,milk)
 box(1.001,.498,-28.696,.768,.965,.481,milk)
 box(1.002,.997,-28.706,.784,.04,.509,0xbcb6ac)
 box(1.114,1.664,-28.412,.891,1.375,.058,0x272320)
 box(1.763,1.187,-28.461,.318,2.296,.113,0xd1b89b)
 for(let i=0;i<4;i++){
   const z=-30.002+i*.426
   box(2.985,.32,z,.018,.516,.421,milk)
   box(2.967,.421,z-.133,.019,.108,.018,edge,steel)
 }
 for(const [i,h]of [.645,1.085,1.524].entries()){
   box(3.216,h,-29.326,.5,.042,1.827,wood,roof)
   box(2.486,h,-28.64,1.369,.042,.473,wood,roof)
   for(let j=0;j<7;j++){
     const t=i===2?0xcfaf7f:i===1?0x4c6551:0xebdfca
     box(3.144,h+.146,-30.063+j*.243,.147,.249,.186,t)
   }
   for(let j=0;j<6;j++)box(2.013+.183*j,h+.128,-28.69,.142,.213,.128,i===1?0x654438:i?0xbb8a57:0xeee1cb)
 }
 box(3.359,1.995,-29.135,.055,.578,1.021,edge)
 box(3.326,1.995,-29.135,.016,.523,.949,0x314962)
 // 樹状の二股と天蓋の葉。輪郭を折って両面を作る。
 B.rod(pt(3.034,.63,-28.817),pt(3.034,1.716,-28.817),.079,0x8e5634,roof,10,.046)
 for(const [x,z]of [[2.532,-28.817],[3.035,-29.441]])B.rod(pt(3.034,1.656,-28.817),pt(x,2.336,z),.048,0xa66536,roof,9,.036)
 let seed=178
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 const foliage=(p,r,h)=>{
   const a=rand()*twopi,d=V(Math.sin(a),0,Math.cos(a)),l=V(d.z*r*.51,0,-d.x*r*.51)
   const end=p.clone().addScaledVector(d,r).addScaledVector(Y,-h)
   const mid=lift(mix(p,end,.5),r*.24),q=mix(p,end,.42)
   for(const s of [-1,1]){
     const t=q.clone().addScaledVector(l,s)
     B.quad(p,t,end,mid,[0x496f27,0x8db236,0x639927,0x548328,0x9bbc38][Math.floor(rand()*5)])
   }
 }
 for(let i=0;i<(mobile?719:1280);i++){
   const x=.2+rand()*3.072,z=-30.11+rand()*1.604
   foliage(pt(x,2.416-.12*rand(),z),.088+rand()*.102,.037+rand()*.175)
 }
 for(const [x,y,z]of [[.56,2.13,-30.052],[1.56,2.035,-29.954],[2.351,2.14,-30.033],[2.71,2.017,-29.487],[2.245,2.114,-28.91],[1.058,2.07,-28.811],[.496,2.098,-29.213]]){
   const p=pt(x,y,z)
   B.rod(lift(p,.055),lift(p,2.452-y),.011,0xa78549,steel)
   B.rod(lift(p,.05),lift(p,.101),.022,0xd79a50,steel,9)
   for(let i=0;i<6;i++){
     const a=i*pi/6,b=a+pi/6
     B.rod(lift(p,-.063*Math.cos(a)),lift(p,-.063*Math.cos(b)),.063*Math.sin(a),0xffefcf,lamp,10,.063*Math.sin(b),1.13)
   }
 }
 for(const [x,h,z,r]of [[.53,.858,-29.961,.173],[.652,.696,-30.123,.142],[.376,.622,-30.119,.149]]){
   B.rod(pt(x,.005,z),pt(x,h,z),r,wood,roof,18)
   B.rod(pt(x,h,z),pt(x,h+.006,z),r,0xe5c18f,roof,18)
 }
 for(let i=0;i<123;i++){
   const t=rand()*twopi,r=Math.sqrt(rand())*.147
   foliage(pt(.53+r*Math.sin(t),.896,-29.961+r*Math.cos(t)),.046,.023)
 }
 const L=batch()
 lantern(L,mobile)
 const sample=L.finish(g,'住友館　ショップ見本と壁面灯',mat)
 const lamps=new T.InstancedMesh(sample.geometry,mat,3)
 lamps.name=sample.name
 sample.removeFromParent()
 for(const [j,[x,y,z,k,a]]of [[.53,.895,-29.961,.823,.73],[-.168,1.971,-28.22,.618,.788],[-.168,1.971,-27.893,.618,.788]].entries()){
   lamps.setMatrixAt(j,new T.Matrix4().makeRotationY(a).scale(V(k,k,k)).setPosition(pt(x,y,z)))
   if(j)B.rod(pt(-.171,2.206,z),pt(-.017,2.206,z),.008,edge,steel)
 }
 lamps.computeBoundingSphere()
 g.add(lamps)
 B.finish(g,'住友館　商品の陳列',mat)
 glass.finish(g,'住友館　ショーケースのガラス',new T.MeshBasicMaterial({color:0xaecfd0,transparent:true,opacity:.115,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}))
 return g
}
// FOREST GALLERY。写真を面に貼らず、木箱は同寸の無地の側と二方向の展示面を持たせる。
// 記載した寸法と色の境界は9月26日の全天球投影に基づく近似。端数を展示の件数としない。
function forestGallery(root,mat,mobile){
 const group=new T.Group(),f=shopFloor,B=batch(),signs=[]
 group.name='住友館　白い展示室'
 root.add(group)
 const white=0xf8f6f2,lit=0xfff9e9,metal=0xb5b3b1,ink=0x191817,green=0x5a952e
 const box=(x,y,v,w,h,d,t=white,k=14,g=1)=>B.box(x,f+y,centre+v,w,h,d,t,k,g)
 const point=(x,y,v)=>V(x,f+y,centre+v)
 const post=(x,v,y,h,r,t=metal,k=14,seg=10)=>B.rod(point(x,y,v),point(x,y+h,v),r,t,k,seg)
 const label=(x,y,v,w,h,side,content)=>signs.push([x,y,v,w,h,side,content])
 const mid=(roomEnd+6.08)*.5,len=roomEnd-6.08
 box(mid,3.687,0,len,.09,half*2)
 // 店から見た左右に廊下が広がる。折上げと上下の壁洗い、鏡張りの列。
 for(const s of [-1,1]){
   box(mid,1.833,s*4.54,len,3.666,.054)
   box(mid,3.159,s*2.226,len,.975,.039)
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
 }
 box(6.226,3.475,0,.388,.34,4.44)
 box(6.426,3.476,0,.052,.202,.259,0x258672,lamp)
 label(6.455,3.477,0,.245,.186,1,'誘導')
 label(6.17,1.682,-3.349,1.18,.395,1,'ミライのタネ')
 label(6.17,1.427,-3.349,1.217,.195,1,'あつめました！')
 label(6.17,1.218,-3.349,1.427,.156,1,'ワクワクする 未来のアイデア。')
 for(let j=0;j<18;j++){
   const x=6.932+j*1.448
   post(x,0,3.621,.022,.066,0xb6b1ab)
   post(x,0,3.616,.006,.051,lit,lamp)
   if(j%2===0){
     box(x+.71,3.635,0,.639,.012,.139,0x6e6964)
     for(let i=0;i<5;i++)box(x+.71,3.624,-.062+.031*i,.641,.013,.008,0xadaaa4)
   }
 }
 // 展示室から見える明るい枠。裏面は隣室側に薄い仕上げを重ねる。
 for(const s of [-1,1])box(roomEnd-.122,1.2675,3.064*s,.244,2.535,2.972)
 label(roomEnd-.256,1.64,3.265,1.154,.39,-1,'ミライのタネ')
 const crown=(w,h)=>[[0,.38],[.1,.49],[.25,.464],[.318,.35],[.42,.33],[.5,.18],[.489,.02],[.402,-.081],[.372,-.24],[.271,-.321],[.105,-.271],[.02,-.39],[-.105,-.366],[-.22,-.234],[-.391,-.24],[-.49,-.144],[-.49,.05],[-.425,.126],[-.46,.29],[-.36,.412],[-.263,.41],[-.128,.365]].map(([a,b])=>[a*w,b*h])
 function profile(x,y,v,rim,depth,t,axis=false,holes=[],kind=14){
   const loops=[rim,...holes].map(points=>points.map(([a,b])=>new T.Vector2(a,b)))
   const pos=(p,q)=>axis?point(x+p.x,y+p.y,v+q):point(x+q,y+p.y,v+p.x)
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
 block(7.651,1.2675,-1.805,.012,2.535,.454)
 block(3.823,3.937,1.145,7.762,.086,6.42,0x4e4134)
 block(3.823,1.947,4.363,7.762,3.894,.088)
 // 木目の地図、下端から落ちる影、埋込の横画面。発光映像そのものは載せない。
 block(3.8285,1.138,4.301,7.139,.381,.033,0x493829)
 block(3.8285,2.457,4.273,7.125,2.473,.091,0x784e37,18,1.133)
 block(5.997,2.056,4.212,1.521,.872,.042,0x141112)
 block(5.997,2.056,4.186,1.466,.819,.016,0x152735)
 for(let j=0;j<7;j++)glow(.932+.92*j,3.89,3.686)
 for(const a of [1.18,2.79,4.35,5.93,6.785])glow(a,3.89,1.64)
 // 左手のくぼみの上に黒い帯、右寄りにもう一つの画面。
 block(-.355,1.947,-.06,.09,3.894,3.371,0x65584d)
 block(-.295,3.498,-.06,.018,.772,3.371,0x0f0e12)
 block(-.178,3.938,-.06,.362,.09,3.371,nightWall)
 block(-.155,2.821,-.06,.31,.584,3.371)
 block(-.155,1.947,2.97,.31,3.894,2.718)
 block(-.155,1.947,-1.88,.31,3.894,.30)
 block(-.285,1.521,.793,.055,.697,1.238,0x181619)
 block(-.251,1.521,.793,.014,.645,1.182,0x7393ac)
 for(const b of [-1.14,-.06,.96])glow(-.15,2.526,b,.022)
 // 案内台。向かって左、地図と白室の間。
 for(const b of [1.945,2.338]){
   rod([7.115,.004,b],[7.335,1.433,b],.015,nightWall)
   rod([7.55,.004,b],[7.32,1.196,b],.012,nightWall)
 }
 block(7.219,.788,2.14,.143,.026,.573,nightWall)
 B.block(p(7.246,1.109,2.14),V(.03,-.0046,0),V(-.101,.655,0),V(0,0,.492),0x161417,17)
 // 模型の箱の底は床から引き、真下に光を落とす。内部の森と標本はさらに接近して生成。
 block(3.9275,.326,1.685,2.39,.49,1.199,0x4d3325,18)
 block(3.9275,.038,1.685,2.188,.076,.994,0x523523,18)
 block(3.9275,.078,1.685,2.31,.006,1.12,0xffdfa1,lamp)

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
 block(4.795,1.267,-7.032,5.74,2.534,.064,white,14)
 block(7.666,1.267,-4.519,.086,2.534,4.979,white,14)
 block(4.699,1.267,-2.389,.066,2.534,.564,white,14)
 block(4.735,1.1,-2.374,.019,.218,.119,0xded9ce,14)
 block(4.795,2.558,-4.519,5.74,.048,4.979,white,14)
 block(4.794,.004,-2.413,5.72,.008,.769,0xc5beb8,14)
 for(let i=0;i<28;i++)block(4.8,.005,-2.873-i*.15,5.731,.01,.15,[0xe9c696,0xf1cda0,0xedc59a,0xecca9d][i%4],14)
 for(const a of [2.77,4.156,5.476,6.903])for(const b of [-2.876,-4.862,-6.27])glow(a,2.532,b,.045)
 for(const a of [3.42,5.97]){
   block(a,2.53,-4.60,.274,.011,.641,0xd3d2ce,14)
   glow(a,2.531,-5.334,.063)
 }
 // 白室と平行な壁の画面と緑の境界。全周と掲示内容は不明。
 block(1.99,1.267,-4.539,.022,2.534,4.938,white,14)
 block(2.036,1.475,-4.136,.062,1.108,1.962,ink,14)
 block(2.073,1.475,-4.136,.021,1.063,1.915,0xe9f5ff,14)
 // 同じ窓の暗い状態を採用。カットの異なる明るい状態との切替時刻は未確認。
 block(3.39,1.217,-2.139,1.552,1.37,.025,0x49392e)
 profile(rear-3.299,.677,-2.117,[[-.74,0],[-.74,.555],[-.546,.663],[-.39,.681],[-.263,.626],[-.141,.681],[0,.746],[.133,.716],[.269,.592],[.434,.536],[.619,.52],[.674,0]],.01,0x745742,true,[],17)
 profile(rear-3.299,.686,-2.106,[[-.52,0],[-.52,.195],[-.31,.262],[-.192,.353],[-.157,.44],[-.073,.51],[.004,.515],[.139,.397],[.337,.327],[.49,.19],[.49,0]],.008,0x95735a,true,[],17)
 const hills=(list,z)=>[[list[0][0],0],...list,[list.at(-1)[0],0]].map(([a,h])=>[a*z,h])
 const back=[[0,1.08],[.36,1.19],[.44,1.52],[.69,1.73],[1.075,1.806],[1.299,1.721],[1.55,1.484],[1.965,1.452],[2.11,1.545],[2.354,1.531],[2.62,1.37],[3.006,1.362],[3.322,1.262],[3.688,1.30],[4.04,1.163],[4.476,1.04],[5.71,1.147]]
 profile(rear-1.975,.009,-6.965,hills(back,-1),.018,0x498c39,true)
 profile(rear-1.975,.009,-6.935,hills([[0,.76],[.32,.635],[.65,.685],[.929,.551],[1.523,.477],[2.159,.603],[2.45,.821],[2.779,.967],[3.33,1.116],[3.517,1.032],[3.999,.966],[4.346,1.144],[4.701,1.195],[5.71,1.165]],-1),.018,0x91bf3b,true)
 profile(rear-2.014,.01,-6.99,hills([[0,1.18],[.59,1.23],[.98,1.063],[1.72,1.026],[2.259,.778],[2.624,.875],[3.267,1.145],[3.685,1.077],[3.921,1.204],[4.237,1.155],[4.855,.732]],1),.016,0x74b040)
 const flower=curved([[0,.086],[.043,.071],[.055,.037],[.103,.032],[.122,0],[.104,-.026],[.055,-.035],[.045,-.072],[0,-.084],[-.036,-.073],[-.055,-.035],[-.101,-.027],[-.122,0],[-.111,.035],[-.054,.046],[-.039,.077]])
 for(const [a,y]of [[2.37,1.209],[2.991,1.381],[3.253,.925],[3.628,1.161]])profile(rear-a,y,-6.942,flower,.012,lit,true)
 // 境の茶色の帯は撮影ごとに下端の高さが異なる。開閉動作は未確認。
 block(6.191,2.253,-2.797,2.918,.56,.029,0x644f3e,14)
 for(const [a,y]of [[5.63,2.181],[6.046,2.304],[6.52,2.21],[7.141,2.353]])profile(rear-a,y,-2.773,flower,.012,lip,true)
 for(const [a,y]of [[2.93,1.823],[5.879,1.65]])profile(rear-a,y,-6.91,curved([[.065,.21],[.095,.088],[.147,.037],[.109,-.013],[.083,-.142],[.01,-.179],[-.081,-.153],[-.093,.05],[-.074,.193]]),.011,0xf4d334,true)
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
 for(const a of [3.72,6.01])for(const b of [-3.772,-5.989])schoolTable(a,b)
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
   placard(1.916,1.063,2.09,1.475,-4.136,-Math.PI/2,c=>{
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
   placard(1.727,.341,4.712,2.029,-6.917,0,c=>{
     c.font='bold 78px sans-serif';c.fillStyle='#bbb7b4';c.fillText('森のがっこう',15,85,478)
     c.fillStyle='#fffdf9';c.fillText('森のがっこう',11,81,478)
   })
 }
 // 画面脇の緑。下辺の色と起伏を24.5秒に合わせる。
 profile(rear-2.027,.01,-6.998,hills([[0,1.31],[.24,1.35],[.62,1.312],[.79,1.356],[1.051,1.312],[1.32,1.21],[1.76,1.297],[2.04,1.202],[2.56,.823],[3.51,.952],[3.65,1.674],[3.756,1.782],[3.92,1.76],[4.11,1.575],[4.351,1.433],[4.789,1.102]],1),.009,0x63973a)
 profile(rear-2.036,.009,-6.839,hills([[0,.872],[.72,.91],[1.003,.887],[1.44,.93],[1.68,.897],[1.835,.849],[2.177,.885],[2.724,.89],[3.356,.975],[3.673,1.411],[3.843,1.543],[4.107,1.488],[4.38,1.319],[4.601,1.109]],1),.006,0x91b647)
 // 左下から壁際の床へ向かうケーブル
 const cord=[[2.044,.952,-4.879],[2.086,.841,-4.872],[2.081,.621,-4.916],[2.089,.382,-4.994],[2.114,.109,-5.064],[2.137,.021,-5.213],[2.231,.015,-5.831],[2.454,.015,-6.375]]
 for(let j=1;j<cord.length;j++)rod(cord[j-1],cord[j],.006,ink,14)
 for(const [b,y,x]of [[-4.686,.642,1.71],[-3.867,.485,2.42],[-3.213,.758,1.84]])profile(rear-2.048,y,b,flower.map(([u,v])=>[u*x,v*x]),.014,0xa12865)
 for(const x of [3.42,5.97]){
   for(let j=-9;j<=9;j++)block(x,2.523,-4.60+.032*j,.238,.004,.01,0x9b9994,14)
   rod([x,2.529,-5.334],[x,2.521,-5.334],.102,0xbbb9b5,14)
 }
 // 森のがっこうの剥き芯の演台。写真から読める前面を縦材で構成。木口は上。
 block(2.58,.57,-6.56,.54,1.12,.448,0x956337,14)
 for(let i=0;i<12;i++){
   const v=-6.835+i*.05
   const t=[0xc58b53,0xd9a465,0xc99254,0xcb955b][i%4]
   rod([2.866,.01,v],[2.866,1.134,v],.025,t,14)
   rod([2.866,1.134,v],[2.866,1.136,v],.024,0xe9b16d,14)
 }
 block(2.564,1.126,-6.56,.554,.019,.576,0xd9a465,14)
 block(2.578,1.145,-6.55,.219,.016,.337,ink,14)
 block(2.694,1.202,-6.55,.021,.116,.333,ink,14)
 rod([2.731,1.137,-6.343],[2.679,1.393,-6.351],.009,ink,14)
 rod([2.695,1.377,-6.35],[2.604,1.426,-6.351],.021,metal,14)
 block(7.151,.529,-3.387,.813,1.042,.83,0xae794f,14)
 block(7.151,1.059,-3.387,.865,.04,.873,0xe6bf88,14)
 for(let j=0;j<14;j++){
   block(6.774+.058*j,.529,-2.959,.036,1.025,.032,0xc49462,14)
   block(6.733,.529,-3.754+.058*j,.032,1.025,.036,0xc49462,14)
 }
 // 降りる向きに見て左の赤灯。点状の帯を下端と踊り場の両端に。
 const stepWall=0x151418,edge=0xcec5b6,floorTone=0xb6a995
 const slopeWall=(x,h,b,w,y,z,t)=>block(x,h,-b,w,y,z,t,19)
 const pipe=(a,b,r,t=0xb6aea4,n=mobile?7:10,tip=r)=>B.rod(p(...a),p(...b),r,t,t===0xb6aea4?20:19,n,tip)
 for(const a of [-.031,1.95])slopeWall(a,3.121,(stairEnd+2.014)/2,.079,6.242,stairEnd-2.014,stepWall)
 // 黒く切れる範囲の遮蔽。実物の扉や終端位置を示すものではない。
 slopeWall(.961,3.121,stairEnd,1.922,6.242,.04,0x07060b)
 slopeWall(.961,5.06,2.064,1.923,2.33,.068,stepWall)
 // 低い部分から踊り場までの天井、画面で見える一灯と壁際の陰。
 slopeWall(.961,4.315,4.459,1.923,.078,4.86,0x29262a)
 slopeWall(.961,5.26,6.911,1.923,1.965,.048,stepWall)
 slopeWall(.961,6.206,(6.89+stairEnd)/2,1.925,.075,stairEnd-6.89,stepWall)
 pipe([.961,4.278,-4.18],[.961,4.264,-4.18],.061,0x171518)
 glow(.961,4.263,-4.18,.036)
 // 踏板、蹴込み、鼻先、両脇の細い見切りを分ける。
 for(let j=0;j<22;j++){
   const d=j<12?first+j*tread:upper+(j-12)*tread,h=rise*(j+1)
   const len=j===11?upper-landing:j===21?stairEnd-last:tread
   slopeWall(.961,(h-.022)/2,d+len/2,1.922,h-.022,len,0x221d1d)
   slopeWall(.961,h-.011,d+len/2,1.872,.022,len,floorTone)
   slopeWall(.961,h-.006,d+.002,1.872,.015,.023,edge)
   for(const a of [.0125,1.9095])slopeWall(a,h+.016,d+len/2,.025,.076,len,0x877d77)
 }
 for(const [b,h]of [[first-.409,0],[landing+.415,rise*12],[upper-.415,rise*12]]){
   for(let i=0;i<23;i++)for(let j=-2;j<=2;j++){
     const a=.961+.065*i-.715,z=-b+j*.061
     pipe([a,h+.0004,z],[a,h+.005,z],.013,0xe2d9cc,mobile?5:7,.01)
   }
 }
 for(const a of [.084,1.838]){
   const rail=.901,join=rail+12*rise,head=rail+22*rise
   const outer=a<1?0:1.922
   // 下端で短い水平部と下向きの曲がり。奥は踊り場の水平部でつなぐ。
   const path=[[outer,rail-.041,-2.112],[a,rail-.041,-2.112],[a,rail-.041,-2.555],[a,rail-.024,-2.579],[a,rail+rise,-2.579],[a,rail+rise+.021,-2.596],[a,join,-landing],[a,join,-upper+tread],[a,head,-last]]
   for(let i=1;i<path.length;i++)pipe(path[i-1],path[i],.021)
   const fix=(d,y)=>{
     pipe([a,y,-d],[a,y-.069,-d],.0095)
     pipe([a,y-.069,-d],[outer,y-.069,-d],.0095)
     pipe([outer,y-.069,-d],[outer+(a-outer)*.135,y-.069,-d],.033)
   }
   for(const d of [2.6,first+.86,landing-.159,landing+.808,upper-.197,upper+.851,upper+1.699,last-.088]){
     const h=d<landing?rail+rise+.021+(rise*11-.021)*(d-2.596)/(landing-2.596):join+Math.max(0,d-upper+tread)*rise/tread
     fix(d,h)
   }
 }
 slopeWall(.04,1.105,2.138,.08,.308,.292,0x282329)
 pipe([.077,1.123,-2.138],[.1,1.123,-2.138],.085,0x4c4545,16)
 B.rod(p(.101,1.123,-2.138),p(.133,1.123,-2.138),.071,0xfd0526,lamp,16,.061)
 pipe([.134,1.123,-2.138],[.14,1.123,-2.138],.043,0x700514,16)

 profile(6.192,1.4,3.345,crown(1.277,1.142),.034,0x4f94c7)
 for(const [x,v,t]of [[26.721,.887,0xe19c91],[16.753,-.878,green]]){
   const cols=t===green?[green,0xe2b39d,0xffcc80,0xa4bdd6,green]:[0xdfc555,green,0xe8ab9c,0xa8c9d8,0xdba799]
   for(let j=0;j<5;j++){
     const d=.215+j*.279
     B.block(point(x,.136+.272*j,v),V(.267*Math.cos(d),0,.267*Math.sin(d)),V(0,.272,0),V(-.267*Math.sin(d),0,.267*Math.cos(d)),cols[j],14)
   }
   for(const a of [-1,1])box(x+.064,.138,v+a*.296,.266,.276,.261,a<0?0xe9c561:0xe18640)
   box(x,1.44,v,.041,.177,.061,t)
   if(t!==green){
     box(x-.206,.409,v,.205,.27,.237,0xa7b8cb)
     box(x+.014,.945,v,.337,.278,.303,0xf0eee4)
     label(x+.184,.945,v,.263,.071,1,'ミライのタネ')
   }
   profile(x,1.65,v,crown(.664,.42),.035,t)
   if(t===green)label(x+.019,1.661,v,.549,.185,1,'アイデア')
 }
 // 出口側のベルト、二方向の矢印と金物、木箱。店から見て右が退出側。
 for(const [x,v]of [[8.702,-1.948],[8.702,.021],[6.32,.021],[roomEnd-.48,-1.306],[roomEnd-.48,1.306],[roomEnd-.48,0]]){
   post(x,v,0,.031,.146,metal,steel,16)
   post(x,v,.025,.963,.024,metal,steel)
   post(x,v,.881,.117,.037,ink)
 }
 box(8.702,.927,-.963,.016,.062,1.969,ink)
 box(7.511,.927,.021,2.382,.062,.016,ink)
 box(roomEnd-.48,.925,.653,.012,.061,1.306,ink)
 box(8.184,.367,-.416,.847,.687,.675,0xb8824f)
 box(8.184,.716,-.416,.852,.026,.685,0xd1a570)
 box(8.184,.736,-.416,.369,.016,.395,0x356265)
 for(const t of [-1,1]){
   box(8.153,.755,-.415+t*.221,.421,.036,.092,0xeee5d8)
   box(8.153,.868,-.415+t*.221,.022,.194,.072,0xe4d2b9)
 }
 box(8.184,.036,-.416,.787,.072,.618,0x463a30)
 for(const [x,v,i]of [[8.518,-1.293,1],[8.431,.282,1],[roomEnd-.48,0,-1]]){
   post(x,v,.018,1.296,.01,ink)
   post(x,v,0,.027,.137,ink)
   const no=v<=0
   box(x,1.365,v,.031,x>30?.277:.363,x>30?.387:.351,no?ink:white)
   if(x>30)profile(x+.021,1.423,v,[[-.007,-.045],[.007,-.045],[.007,.019],[.026,.002],[.036,.013],[0,.049],[-.036,.013],[-.026,.002],[-.007,.019]],.006,white)
   if(no){
     profile(x+.019*i,1.365,v,disk(.11),.005,white)
     box(x+.028*i,1.365,v,.005,.041,.171,ink)
   }else label(x+.017,1.365,v,.329,.348,i,'出口')
 }

 // 柱の列より壁側に白い細い吊材。技術紹介面は店向き、アイデア面は模型向き。
 const palette=[0xc79b6b,0xe99a44,0xf3c532,0xa6c844,0x77b24c,0xe5a3ac,0x9cbce0,0xb4a084]
 for(const s of [-1,1]){
   const from=s>0?10.77:6.888
   const zones=s>0?[[12.1,0],[13.9,2],[15.4,5],[17.7,6],[20,7],[21.7,6],[23.6,1],[25.9,2],[29.1,4],[31.6,2],[33.1,5],[35,7]]:
     [[7.97,7],[9.53,1],[11.1,2],[13,3],[16.8,4],[18.32,2],[19.8,5],[21.2,6],[23.8,7],[26.1,1],[28.7,2],[31.5,3],[35,7]]
   for(let j=0;from+.222*j<roomEnd-.79;j++){
     const x=from+.222*j
     box(x,1.26,s*4.293,.027,2.52,.031,0xf6f3ea)
     const z=4.097*s
     const u=V(.186,0,s*.186),v=V(.186,0,-s*.186)
     for(let k=0;k<3;k++){
       const n=2*k+j%2,y=.603+.277*n,t=palette[zones.find(q=>x<q[0])[1]]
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
   if(j>3){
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
     if(j===4){
       box(x-.091,y+.005,4.063,.113,.25,.105,0x72291d)
       box(x-.091,y+.018,4.005,.084,.158,.016,0x453432)
       for(const a of [-1,1])post(x-.091+a*.052,4.067,y+.117,.061,.005,ink)
       box(x-.091,y+.18,4.067,.114,.01,.01,ink)
     }
   }
 }
 label(9.257,2.02,4.223,.613,.076,2,'さあ、森へ出かけてみよう')
 label(8.431,1.553,4.223,.337,.072,2,'おすすめの森10選')
 label(7.193,1.773,4.223,.39,.087,2,'四季を通して')
 label(8.317,.837,4.223,.374,.059,2,'UNKNOWN FOREST SHOP')
 B.finish(group,'住友館　ギャラリーの柱・天井・ミライのタネ',mat)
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

// 地図は表示された標点と地形の位置から描き直した略図。原画や映像、写真は含めない。
function forestGuide(mobile,cards){
 if(typeof document==='undefined')return
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 if(!ctx)return
 const w=mobile?1536:2304,h=mobile?640:960
 sheet.width=w;sheet.height=h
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
 for(const [j,x,y,tx,ty,title]of [
 ['A',472,321,85,447,'はじまりの森'],['B',577,264,167,359,'寄り添う谷'],['C',502,219,86,244,'虫たちの小径'],['D',366,230,115,171,'土の回廊'],
 ['E',768,148,1030,115,'朽ちた倒木'],['F',646,190,1109,176,'きのこの丘'],['G',653,245,923,280,'水の洞窟'],['H',722,247,1100,300,'巣穴の記憶'],['I',829,383,1060,358,'彷徨う木立'],['J',791,315,1010,436,'木漏れ日の園']]){
   oval(x,y,10.4,10.4,0,yellow,true)
   text(j,x,y,11,'#725433')
   text(j,tx,ty-14,8.8);text(title,tx,ty,9.2)
 }
 text('UNKNOWN FOREST',1280,93,22)
 for(const [x,y,w]of [[45,492,121],[196,490,236],[495,493,177],[832,491,217],[1140,481,261],[1190,177,207],[1154,382,214]]){
   for(let i=0;i<3;i++)line([[x+i*8,y+i*3],[x+w*.33,y-1+i*3],[x+w*.41,y-8+i*3],[x+w*.59,y-3+i*3],[x+w,y+i*3]],.76)
 }
 // 住友23、9:57、32:34。写真の隠れた図柄と未判読の呼称は省き、線と色の位置を略記。
 ctx.save()
 ctx.translate(1466,14)
 text('THEATER',176,31,9)
 text('STORY OF LIFE',176,53,19)
 for(const k of [0,4]){
   ctx.beginPath()
   ctx.moveTo(30,136+k);ctx.bezierCurveTo(98,83,213,59,221,127+k)
   ctx.bezierCurveTo(222,174,61,182,60,262+k)
   ctx.bezierCurveTo(60,322,233,302,242,267+k)
   ctx.bezierCurveTo(255,217,171,315,184,266+k)
   ctx.bezierCurveTo(194,204,288,193,316,159+k)
   ctx.bezierCurveTo(356,105,301,85,292,91)
   ctx.lineWidth=1.08;ctx.strokeStyle=white;ctx.stroke()
 }
 line([[30,137],[68,145],[92,125],[118,113],[94,109]],.81)
 line([[215,125],[241,130],[249,127]],.77)
 line([[321,234],[303,204],[284,198],[265,211],[248,204]],.79)
 line([[55,274],[62,225],[94,203],[127,201],[161,183]],.8)
 line([[127,283],[164,263],[189,232],[233,198],[299,157]],.8)
 const lantern=(x,y,color,j,e)=>{
   ctx.save()
   ctx.translate(x,y)
   const haze=ctx.createRadialGradient(0,0,4,0,0,23)
   haze.addColorStop(0,color);haze.addColorStop(1,color+'00')
   ctx.fillStyle=haze;ctx.fillRect(-24,-24,48,48)
   oval(0,-23,7,9)
   line([[-11,-9],[0,-16],[11,-9],[11,11],[0,16],[-11,11],[-11,-9],[0,-5],[11,-9]],1)
   line([[-11,10],[0,6],[11,10]],1)
   line([[0,-5],[0,16]])
   for(const i of [-1,1])line([[i*10,-1],[i*4,-6],[0,0],[i*6,6],[i*10,1],[i*4,-5]],1.13)
   if(j){text(j,x===222?22:0,x===222?11:24,7.8,color);text(e,x===222?22:0,x===222?20:33,6.9,color)}
   ctx.restore()
 }
 lantern(222,124,'#44d0fb','誕生','Birth')
 lantern(295,186,'#acdf8c','再生','Rebirth')
 lantern(201,277,'#ff6363','破壊','Destruction')
 lantern(46,295,'#e09fd9')
 for(const k of [5,8,11])oval(27,133,k+4,k,-.17,white,k===5)
 // 球の周囲と葉、根元、倒木の位置の目印。
 for(let j=0;j<15;j++){
   const q=j*twopi/15
   line([[27+11*Math.cos(q),133+9*Math.sin(q)],[27+(18+j%3)*Math.cos(q),133+16*Math.sin(q)]],.7)
 }
 for(const a of [0,.6,1.24,-.82])oval(164+7*Math.sin(a),162-5*Math.cos(a),2.8,9,a)
 for(const x of [248]){
   line([[x,214],[x+3,205],[x-2,197],[x+1,199],[x+3,196],[x+6,205],[x+4,214],[x+9,219],[x,218],[x-9,224],[x-2,214]],.76)
   for(const l of [-1,1])for(let i=1;i<4;i++)line([[x+3,210],[x+l*(5+i),217],[x+l*(4+4*i),222]],.81)
 }
 // 土と木の見出し、花と虫の間。写真にない英語は作らない。
 for(let i=0;i<7;i++)oval(136,105,8+i*.71,7+i*.641,i*.34)
 for(let i=0;i<7;i++)line([[132,95],[126-i,101],[111+i*3,111],[109+i*2.3,120]],.72)
 for(const [x,y]of [[92,216],[101,209],[108,213]])oval(x,y,5.6,6,.03)
 text('土の物語',135,126,7.1)
 text('花と虫の物語',165,181,7.1)
 text('木々の物語',99,230,7.1)
 text('水の物語',100,325,7.1)
 text('はじまりの物語',149,311,7.1)
 ctx.save();ctx.translate(189,98);ctx.rotate(.23);text('春の風',0,0,6.7);ctx.restore()
 ctx.save();ctx.translate(235,203);ctx.rotate(-.54);text('命つなぐ風',0,0,6.7);ctx.restore()
 ctx.save();ctx.translate(226,249);ctx.rotate(-.34);text('強い風',0,0,6.8);ctx.restore()
 text('おわりの物語',259,231,7.7)
 text('Stories of an Ending',259,241,6.4)
 text('つながりの物語',307,114,7.2)
 ctx.restore()
 text('PERFORMING',1561,436,16);text('THEATER',1548,455,16)
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 const verts=[],uv=[],idx=[]
 function plane(x,y,b,u,v,w,h,X,Y,W,H,r=0){
   const j=verts.length/3
   for(const i of [-.5,.5])for(const t of [-.5,.5]){
     verts.push(rear-x+u*w*i+r*t,shopFloor+y+h*t,centre+b+v*w*i)
     uv.push((X+W*(i+.5))/1843.2,1-(Y+H*(.5-t))/768)
   }
   idx.push(j,j+2,j+3,j,j+3,j+1)
 }
 plane(3.8285,2.457,4.224,-1,0,7.125,2.473,0,0,1454,505)
 plane(7.631,2.052,2.98,0,-1,2.161,2.13,1464,12,367,361)
 plane(7.219,1.109,2.14,0,-1,.475,.637,1466,413,189,254,-.101)
 // ケース左側の紙札。画面の右は -u、上は +v。
 for(const [x,z,title,j]of [[-718,-15,'ANIMALS',0],[-794,256,'INSECTS',1]]){
   const tx=158,ty=560+j*53
   text(title,tx,ty,29,'#272327')
   const start=verts.length/3
   for(const i of [-.5,.5])for(const t of [-.5,.5]){
     verts.push(rear-3.9275-(x+3+59*i)*2.391/1844,shopFloor+.771+.0012*(12.16-165),centre+1.685+(8-z+14*t)*1.2/1079)
     uv.push((tx+164*i)/1843.2,1-(ty-39*t)/768)
   }
   idx.push(start,start+2,start+3,start,start+3,start+1)
 }
 // 住友22。別写真との台上の差が20以内で、動物または翅の外形が見える台紙に限定。
 // 下部の筆記と種名は省略。文字や写真の埋め合わせはしない。
 const flat=(x,z,y,width,depth,tx,ty,w,h)=>{
   const start=verts.length/3
   for(const i of [-.5,.5])for(const t of [-.5,.5]){
     verts.push(rear-3.9275-(x+width*i)*2.391/1844,shopFloor+.771+.0012*(y-165),centre+1.685+(8-z+depth*t)*1.2/1079)
     uv.push((tx+w*i)/1843.2,1-(ty-h*t)/768)
   }
   idx.push(start,start+2,start+3,start,start+3,start+1)
 }
 function specimen(no,path,color,fill=false){
   const i=no-1,[x,z,width,depth]=cards[i],w=width*.77
   const tx=293+(no-9)%11*99,ty=no>=20?692:568
   ctx.save()
   ctx.translate(tx,ty)
   const glyph=new Path2D(path)
   ctx.lineWidth=1.88;ctx.strokeStyle=ctx.fillStyle=color
   if(fill)ctx.fill(glyph)
   ctx.stroke(glyph)
   ctx.restore()
   flat(x,z-depth*.099,8.28+(i%7)*.29,w,Math.min(w*.96,depth*.691),tx,ty,93,93)
 }
 specimen(9,'M-20 -8L-26 -15L-30 -15L-28 -19L-22 -21L-23 -29L-20 -36L-18 -30L-14 -35L-17 -25L-9 -28L-13 -22L-8 -12L13 -11Q25 -10 23 1L19 9L21 25L16 25L12 6L-7 5L-10 24L-14 24L-14 5Q-20 2 -20 -8Z','#925e46',true)
 specimen(10,'M-34 -8L-18 -9Q-10 -25 14 -18L29 -13L27 3L21 6L24 20L20 19L12 6L-5 7L-9 18L-11 18L-13 4L-26 -1Z','#534442',true)
 specimen(15,'M-25 -9Q-10 -23 14 -17Q24 -13 23 4L30 10L21 12L8 8L-3 12Q-29 15 -25 -9M12 -7Q18 -14 21 -6M-17 -11L-4 -6L-9 10M-22 8Q-30 22 10 23','#736555')
 specimen(18,'M-28 -6Q-21 -20 11 -18L20 -14L29 -19L25 -9L33 -5L20 1L19 23L15 23L12 4L-4 6L-13 20L-13 23L-21 23L-16 13L-24 4L-32 8Z','#76503e',true)
 const canine='M-34 -11L-28 -17L-26 -27L-21 -19L-15 -25L-11 -16L-6 -12L14 -11L29 -4L37 2L36 10L24 4L20 11L24 21L18 21L11 7L-9 5L-12 22L-17 22L-16 3L-23 -5Z'
 specimen(19,canine,'#605546')
 specimen(20,canine,'#864e3e',true)
 specimen(22,'M-1 -21L1 26M-6 -29L5 -29L3 -19L-4 -19ZM0 -12Q-28 -26 -33 -15Q-37 -9 0 -8Q34 -24 34 -14Q35 -7 1 -9M0 -7Q-26 -7 -32 3Q-34 11 0 -5Q32 8 32 2Q29 -6 0 -7','#483e39')
 specimen(26,'M-1 -8Q-36 -36 -38 -9L-11 3Q-23 20 -9 22L0 8L7 24Q19 25 12 5L36 -10Q36 -29 0 -9M0 -9L-6 -20M0 -9L7 -19','#332e35',true)
 specimen(28,'M-2 -20L4 -20L2 28ZM0 -13C-34 -39 -44 -10 -3 -8C-38 -5 -36 19 0 -5C31 22 42 -5 2 -7C33 -5 43 -35 0 -13M-15 -18L-3 -9L-27 -14M9 -14L31 -14M3 -4L19 7','#615550')
 specimen(30,'M-32 2L-19 -8L0 -4L21 -1L35 4L20 6L-9 4L-26 13L-21 2M-15 -4L-33 -18M-11 1L-1 13L-8 15M0 1L9 -18L24 15L18 16M8 -2L19 -13L26 8','#615546')
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx)
 const o=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
 o.name='住友館　地図と劇場案内の略図'
 return o
}
function buildExitModel(mobile){
// 展15の写真3、展12の右の台紙の近接。座標は模型部品の原点基準。
const cards=[[-820,-417,50,90],[-764,-417,47,90],[-683,-378,89,73],[-608,-373,65,73],[-788,-307,60,79],[-725,-307,51,79],[-667,-288,45,82],[-609,-284,54,64],[-781,-145,60,70],[-723,-153,54,75],[-656,-132,48,78],[-598,-112,53,77],[-841,-108,53,76],[-774,-68,58,66],[-715,-64,50,74],[-650,-45,63,69],[-591,-37,49,65],[-834,8,59,70],[-774,30,56,87],[-709,44,66,79],[-610,62,58,88],[-827,202,65,76],[-767,170,60,107],[-678,173,68,104],[-615,173,55,97],[-608,264,61,93],[-858,290,50,85],[-793,314,59,89],[-739,325,59,82],[-678,316,64,86],[-605,372,58,85],[-850,397,55,91],[-792,394,57,88],[-706,397,59,91],[605,-387,60,86],[652,-446,58,84],[716,-428,65,101],[792,-416,68,94],[648,-326,59,86],[705,-332,62,81],[759,-337,52,87],[817,-326,69,92],[625,-210,68,77],[690,-219,72,82],[756,-219,59,73],[601,-136,60,102],[663,-131,66,93],[722,-123,65,101],[814,-97,71,98],[683,-35,62,80],[745,-27,56,79],[611,41,60,84],[670,52,62,86],[722,63,62,82],[796,41,62,88],[856,77,58,31],[614,173,66,115],[689,194,59,88],[755,209,56,74],[823,197,67,87],[883,200,62,84],[611,319,57,72],[693,296,58,79],[743,306,53,94],[806,277,56,73],[678,373,55,69],[865,385,50,77],[669,428,57,26],[742,424,51,26]]
const styles=["紙","写真","紙","写真","紙","紙","写真","紙","紙","紙","紙","紙","写真","写真","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","写真","紙","写真","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","紙","木","木","木","木","紙","針","写真","葉","紙","木","木","写真","葉","紙","紙","紙","写真","紙","紙","写真","紙","紙","紙","写真","紙","紙","紙"]
const objects=[[-625,-463],[-861,-166],[-865,131],[-773,157],[-712,186],[829,-172],[788,-140],[852,56],[729,394],[590,-43],[610,-239],[799,-67],[723,151],[608,376],[-802,-234]]

// 動画 B0_XNAntPuc 1135.16秒、1185×667表示における相対値。映像は含めない。
// 中央の森の周囲。黒い外壁上端と床が画面上でずれるため、下側の床境界は近似。
const outline=[[122,329],[131,116],[315,116],[329,85],[824,83],[977,99],[996,56],[1027,94],[1004,146],[1081,147],[1180,376],[1137,444],[1156,529],[1040,534],[978,553],[846,522],[775,615],[600,616],[277,433],[210,431],[210,361],[143,361]]
const walls=[
 [[210,431],[82,431],[82,441],[267,441]],[[147,437],[121,493],[23,493],[39,365],[210,361]],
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
// 看板の中心。小札は色を判別できるもののみ分類し、文字は作らない。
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
function diorama(mobile=false,withCase=false){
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
   quad(...edge,t);quad(...foot,t)
 }
 for(let i=0;i<rim.length;i++)if(i!==14)blade(rim[i],rim[(i+1)%rim.length])
 for(const [i,l] of walls.entries())if(i!==2&&i!==3)perimeter(l,44,dark,4)
 blade(B,at(walls[3][1],44))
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
 arch([400,152],[446,153],56,12)
 arch([475,154],[518,154],63,12)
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
 }
 seed=keep
 for(const [x,y] of [[539,531],[550,518],[556,504],[566,487],[571,469],[572,452],[570,433],[567,417],[565,399],[564,384]]){
    const p=at([x,y])
    block(p.clone().setY(1.5),V(34,0,vary()*6-3),V(0,3,0),V(0,0,12),0x7f614e)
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
   // 照合で中央に開口が見えた。元の木を除いても他の樹冠の乱数列は変えない。
   if(x===750&&y===332)[verts.length,colors.length,indices.length]=mark
 }
 for(const p of [[241,143],[359,118],[655,129],[873,135],[908,280],[668,277]]){
   // 暗色の柱状部材。用途は未確認。
   const a=at(p,105)
   box(a.setY(52.5),11,105,11,0x343031)
 }
 for(const p of boards){
   const a=at(p,99)
   post(a.clone().setY(0),a,1.1,0x272326)
   box(a,48,1.2,15,0x958e91)
   box(a.clone().add(V(-19,1,0)),4,.4,6,0x423637)
 }
 const heads=[0xcd402e,0x28326f,0x1d7b53,0xc4992f,0xd3d0bf]
 for(const [j,list] of pins.entries())for(const p of list){
   const a=at(p,91)
   post(a.clone().setY(0),a,.71,0x463934)
   box(a,16,1,7.6,0xe9e6db)
   clump(a.clone().add(V(-5,1.8,0)),2.35,2.2,2.3,heads[j],.03)
 }
 // 模型周囲。Mac Fan掲載写真の上面4頂点と補助写真を照合。
 // 深さ・枠断面と色は推定。台の床より下の脚や収納は写っていない。
 if(withCase){
   trimGround=false
   const wood=0x704733,shell=0x242225
   // 展15の手前の枠を基準に手前側の奥行きを64延長。
   box(V(0,-8.45,8),1800,15.1,1030,0x343032)
   for(const sign of [-1,1]){
     box(V(0,76,8+sign*526),1844,178,27,wood)
     box(V(sign*910,76,8),24,178,1025,wood)
     box(V(0,77,8+sign*508),1794,173,9,shell)
     box(V(sign*891,77,8),11,173,1007,shell)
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
   const plate=[[-471,253],[-346,253],[-346,210],[-256,210],[-22,363],[-22,450],[-471,450]]
   ledge(plate,4,0x676568)
   for(let i=0;i<5;i++){
     const [x,z]=plate[i],[u,v]=plate[i+1]
     post(V(x,4,z),V(u,4,v),2.3,shell)
   }
   const lip=[[8,354],[143,353],[201,270],[210,387],[308,381],[308,410],[452,410],[452,433],[8,433]]
   ledge(lip,64,0x736e74)
   const path=[rim[17],rim[16],A,E,F]
   for(let i=0;i<4;i++){
     const [x,z]=lip[i],[u,v]=lip[i+1]
     quad(path[i],path[i+1],V(u,64,v),V(x,64,z),shell)
   }
   // 方形窓の中は薄茶色の粒状面。粒の形、数、材質までは判別できない。
   ledge([[310,297],[452,297],[452,410],[310,410]],59,0xa38562)
   for(const x of [310,452])box(V(x,32,353.5),4,64,117,shell)
   for(const z of [297,410])box(V(381,32,z),138,64,4,shell)
   let rng=308
   const noise=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296)
   for(let i=0;i<(mobile?350:1150);i++){
     const x=317+128*noise(),z=304+99*noise(),a=noise()*Math.PI,l=(mobile?3:1.7)+noise()*1.8
     const c=Math.cos(a),s=Math.sin(a)
     const tone=[0xd2ab7a,0x936c4e,0xb78e67,0xe2c399][i%4],h=59.6+noise()*.7
     const k=verts.length/3
     for(const [p,q] of [[-l,-.8],[l,-.8],[l,.8],[-l,.8]])point(V(x+p*c-q*s,59,z+p*s+q*c),tone)
     point(V(x,h,z),tone)
     for(let j=0;j<4;j++)indices.push(k+(j+1)%4,k+j,k+4)
   }
   box(V(0,2,-460),980,4,5,0x757377)
   // 左右の標本台。台紙同士が実際に重なって見える。平面の重複を避けて僅かに高さを変える。
   const rects=cards.map(([x,z,w,d])=>[
     Math.sign(x)*Math.max(565+w*.477,Math.min(882-w*.477,Math.abs(x))),
     Math.min(439-d*.46,Math.max(-487+d*.46,z)),w*.935,d*.907
   ])
   for(const [i,[x,z,w,d]]of rects.entries()){
     const h=7.1+(i%7)*.29,paper=styles[i]
     box(V(x,(h+.92+6)/2,z),w,h+.92-6,d,[0xf1e7cd,0xf2f0dc,0xf8f6ed,0xdcc79c,0xf5e7c7][(i*3)%5])
     // 画像の輪郭と植物の形まで。元の印刷画像や読めない本文を模写しない。
     if(paper==='写真')box(V(x,h+1.052,z),w*.826,.194,d*.821,0x413732)
     if(['木','針','葉'].includes(paper)){
       const at=(s,t)=>V(x+s*w,h+1.161,z+t*d)
       const ink=paper==='葉'?0x56683a:0x565049
       post(at(0,.241),at(0,-.295),1.21,ink)
       for(let j=0;j<7;j++)for(const side of [-1,1]){
         const t=-.256+j*.052,a=paper==='針'?.051+j*.031:.049+.21*Math.sin(.54*j)
         post(at(0,t),at(side*a,t-.047),1,ink)
         for(let k=1;k<4;k++){
           const u=side*k*a/4
           post(at(u,t-.012*k),at(u+side*.051,t-.012*k-.053),1.16,ink)
         }
       }
     }
   }

   // 編んだ巣、角、甲虫とシダの位置。種名の推定や説明文の作成はしない。
   const sample=i=>V(clampCoord(objects[i][0],-837,837),8,clampCoord(objects[i][1],-438,392))
   function clampCoord(x,l,h){return Math.max(l,Math.min(h,x))}
   const nest=sample(0)
   for(let j=0;j<5;j++){
     const r=24+4*j
     const ring=i=>nest.clone().add(V(Math.cos(i*pi/9)*r,j*5+vary()*4,Math.sin(i*pi/9)*r*.84))
     let a=ring(0)
     for(let i=1;i<=18;i++){const b=ring(i);post(a,b,4.7,j%2?0x8d6f4c:0x725736);a=b}
   }
   const antler=sample(1)
   const pts=[[0,0],[42,-16],[83,-28],[125,-40],[170,-39],[196,-56]].map(([x,z])=>antler.clone().add(V(x,9,z)))
   for(let i=1;i<pts.length;i++){
     post(pts[i-1],pts[i],13-i*1.8,0xa88a61)
     if(i<5)post(pts[i],pts[i].clone().add(V(17,9,-30)),5,0xc7a97f,3)
   }
   function bug(o,r,t){
     clump(o.clone().add(V(0,r*.58,0)),r,r*.64,r*1.8,t,.035)
     clump(o.clone().add(V(0,r*.45,-r*1.65)),r*.8,r*.62,r*.68,t,.04)
     for(const s of [-1,1])for(let k=-1;k<=1;k++){
       post(o.clone().add(V(s*r*.6,5,k*r*.63)),o.clone().add(V(s*1.54*r,1,k*1.28*r)),1.8,t)
     }
   }
   bug(sample(3),11,0x292125);bug(sample(4),12,0x342329)
   function fern(o,length,side){
     const tip=t=>o.clone().add(V(side*length*t*.34,2+Math.sin(t*pi)*13,-length*t))
     post(tip(0),tip(1),2,0x4c6031)
     for(let j=1;j<15;j++)for(const r of [-1,1]){
       const a=tip(j/16),b=tip((j+.86)/16),d=length*.133*(1-j/20)
       const t=a.clone().add(V(r*d,3,-d*.77))
       quad(a,mixV(a,t,.54).add(V(0,1,-4)),t,b,j%3?0x637d3e:0x455422)
     }
   }
   function mixV(a,b,t){return a.clone().lerp(b,t)}
   fern(sample(8),146,1);fern(sample(7),76,-1);fern(sample(13),77,-1)
   // 右の拡大で判読できる標本。葉の表と裏を折り、房・花茎を台紙より上に置く。
   function blade(a,b,r,t){
     const mid=a.clone().lerp(b,.54),v=V(b.z-a.z,0,a.x-b.x).normalize()
     const lo=mid.clone().addScaledVector(v,-r),hi=mid.clone().addScaledVector(v,r)
     const rib=mid.clone().add(V(0,.28*r,0))
     quad(a,lo,b,rib,t);quad(a,rib,b,hi,t,.86)
   }
   const sprig=sample(5).setY(7)
   post(sprig,sprig.clone().add(V(16,9,-163)),2.21,0x436111)
   for(let j=0;j<3;j++)for(const i of [-1,1]){
     const a=sprig.clone().addScaledVector(V(16,9,-163),(14+j*51)/163)
     blade(a,a.clone().add(V(i<0?-46:33,8,-53)),12,0x235125)
   }
   const bud=sample(7).setY(7)
   for(let j=0;j<9;j++){
     const b=bud.clone().add(V(-19+Math.sin(3.89*j)*26,18+j*2,-51+j*3))
     post(bud,b,1.32,0x616b22)
     clump(b,4,4,5,0xd7d99b)
   }
   // 狭い側に見える小さな器。赤い粒の個数と品種は照合前。
   const dish=sample(9).setY(11)
   for(let j=0;j<24;j++){
     const pos=k=>dish.clone().add(V(Math.cos(k*pi/12)*25,5,Math.sin(k*pi/12)*25))
     post(pos(j),pos(j+1),2.36,0xd8ccac,8.9)
   }
   for(let j=0;j<21;j++){
     const d=Math.sqrt(j)*4.45,a=j*2.3999
     clump(dish.clone().add(V(Math.cos(a)*d,6+(20-j)*.13,Math.sin(a)*d)),4.79,4.6,4.83,j%2?0xa8323c:0x79232b,.07)
   }
   const cone=sample(6)
   for(let j=0;j<27;j++){
     const t=j*2.39996,d=13.6*Math.sin(pi*(j+4)/34)
     clump(cone.clone().add(V(d*Math.cos(t),8+j*1.28,d*Math.sin(t))),7.4,3.6,7.67,j%2?0x78492d:0x9f6138,.121)
   }
   for(const [x,z]of [[-14,0],[4,-18],[10,6]]){
     const n=sample(11).add(V(x,10,z))
     clump(n,10.9,10.4,14,0x664329,.126)
     post(n.clone().add(V(0,5,-13)),n.clone().add(V(0,10,1)),1.7,0x3d291d)
     post(n.clone().add(V(0,10,1)),n.clone().add(V(0,6,12)),1.7,0x3d291d)
   }
   for(let j=0;j<5;j++){
     const n=sample(10).add(V(10*Math.sin(j*1.73),11,j*8-17))
     clump(n,7,7,9,0x905029,.067)
     clump(n.clone().add(V(2,1,-6)),6,6,4,0x482d16)
   }
   clump(sample(12).add(V(0,9,0)),15,7,26,0x9a6843,.123)
   const feather=sample(14).setY(9)
   blade(feather,feather.clone().add(V(-42,13,-127)),13,0x9f8464)
   post(feather,feather.clone().add(V(-42,13,-127)),1.78,0xefddbd)
   // 展145の住友22。前回「丸い実」とした茶色部分は中空の小穴が連なる。
   const hex=(x,z,y,r,j)=>V(x+r*Math.sin(pi*j/3),y,z+r*Math.cos(pi*j/3))
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
     const x=i*6.54+(j%2)*3.27,z=j*5.66
     if(((x-z*.28)/22)**2+(z/21)**2>1)continue
     const y=19+(3*i+j+18)%4
     const pt=(k,h,r)=>hex(-847+x,140+z,h,r,k)
     for(let k=0;k<6;k++){
       quad(pt(k,y,3.77),pt(k+1,y,3.77),pt(k+1,y,2.91),pt(k,y,2.91),0x96846a)
       quad(pt(k,y,2.91),pt(k+1,y,2.91),pt(k+1,9,2.5),pt(k,9,2.5),0x483d36)
       quad(pt(k,9,3.75),pt(k+1,9,3.75),pt(k+1,y,3.77),pt(k,y,3.77),0x705f51)
     }
     box(V(-847+x,9.51,140+z),4.7,.8,4.7,0x332822)
   }
   // 二つの甲虫の前端。種は未同定。
   for(const sign of [-1,1]){
     const t=sample(3).add(V(sign*6,10,-24))
     post(t,t.clone().add(V(sign*6,2,-14)),3.2,0x211d1a,3.8)
     post(t.clone().add(V(sign*6,2,-14)),t.clone().add(V(sign*4,4,-24)),3.7,0x211d1a,1)
   }
   const v=sample(4).add(V(0,12,-27)),tip=v.clone().add(V(0,11,-28))
   post(v,tip,3.34,0x231f1c,2.24)
   for(const side of [-1,1])post(tip,tip.clone().add(V(4*side,2,-6)),1.88,0x231f1c,.64)
   for(const [x,z]of [[-679,-66],[-664,-76],[-647,-74],[-642,-54],[-654,-43]])clump(V(x,15,z),6.7,6,9.6,0x885037)
   for(const [x,z,col]of [[-718,-15,0xba2425],[-794,256,0x356b42]]){
     box(V(x,10.86,z),74,1.44,19,0x838183)
     post(V(x-30,11,z),V(x-30,16,z),.7,0x4e403d)
     clump(V(x-30,17,z),2.26,2.26,2.26,col)
   }
   const rail=new T.MeshBasicMaterial({color:0xffefd0})
   const edge=(x,z,w,d)=>{
     const m=new T.Mesh(new T.BoxGeometry(w,2.4,d),rail)
     m.position.set(x,151,z);m.name='ケースの内周灯';group.add(m)
   }
   for(const r of [-1,1]){
     edge(0,8+r*502,1766,2.6);edge(r*883,8,2.6,1006)
   }
   const pane=new T.Mesh(new T.BoxGeometry(1774,3,1008),new T.MeshBasicMaterial({color:0xb6cada,transparent:true,opacity:.047,depthWrite:false}))
   pane.position.set(0,163,8);pane.name='透明カバー';group.add(pane)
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
 }
 quad(V(150,.13,-11),V(201,.13,-5),V(201,.25,-57),V(150,.25,-57),0x312627)
 // 洞口前の青い形と右寄りの淡い突起。材種・水流の有無は推定しない。
 const splash=[[130,72],[136,73],[139,76],[144,74],[152,71],[157,71],[158,75],[164,77],[161,83],[161,87],[157,87],[154,94],[151,87],[151,82],[147,80],[143,81],[140,79],[135,83],[132,78]]
 base(splash.map(([x,z])=>V(x,0,z)),.72,0x239adb)
 clump(V(154,2,82),2.7,2.4,4.6,0xb49d80,.09)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 // 会場の室内灯は独自シェーダ。模型の樹冠と小物にだけ生成時に陰影をつける。
 const {normal:normals,color:shades}=g.attributes
 for(let i=0;i<normals.count;i++){
   const k=.72+.32*normals.getY(i)+.14*normals.getX(i)+.17*normals.getZ(i)
   for(let j=0;j<3;j++)shades.array[3*i+j]=Math.min(255,Math.round(shades.array[3*i+j]*k))
 }
 // 共通の室内と同じく表示色で出力。会場の中間描画と直接描画で色空間が変わるのを防ぐ。
 g.deleteAttribute('normal')
 const part=new T.Mesh(g,new T.ShaderMaterial({
   vertexColors:true,side:T.DoubleSide,
   vertexShader:`varying vec3 pigment;
     void main(){
       pigment=mix(color*12.92,1.055*pow(color,vec3(.41666667))-.055,step(vec3(.0031308),color));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`varying vec3 pigment;void main(){gl_FragColor=vec4(pigment,1.);}`
 }))
 part.name='森・外周・樹冠・札'
 part.castShadow=part.receiveShadow=true
 group.add(part)
 group.userData={openings:4,waterOpening:1,cellDoor:1,scaleKnown:false,withCase,labels:withCase?cards.length:0,pins:pins.flat().length,boards:boards.length}
 return group
}

 const m=diorama(mobile,true)
 m.scale.set(2.391/1844,.0012,1.2/1079)
 m.rotation.y=Math.PI
 m.position.set(rear-3.9275,shopFloor+.771-.0012*165,centre+1.685+8*m.scale.z)
 const g=forestGuide(mobile,cards)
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
function height(x,z){
 if(inPassage(x,z)){
   if(x>roomEnd&&x<rear-1.998&&z<centre-2.03&&z>=centre-6.998)return shopFloor+(z<centre-2.798?.01:.008)
   if(x>rear-1.922&&x<rear&&z<centre-first)return shopFloor+stairFloor(centre-z)
   return shopFloor*slope(x)
 }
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
 passage(B)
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
// 木材色で抽出した座面・脚の点の中央値。点群の格子は0.1m。
const seatV=[5.29,5.24,5.22,5.22,5.21,5.15,5.13,5.11,5.12,5.12,5.16,5.12,5.18,5.16]
const parasols=[[6.18,5.81],[14.24,5.81],[22.19,5.78],[30.21,5.76],[38.2,5.72],[2.34,8.39],[10.28,8.39],[18.26,8.39],[26.28,8.39],[34.31,8.39]]
// 待機列の配置と接触判定を同じ点列で管理する。
const queuePosts=[
  ...[7.74,11.82,15.12,18.9,24.13,27.01,32.57,36.48].map(x=>[x,4.185]),
  ...[7.73,11,15.6,19.24,23.47,27.05,31.75,36.48].map(x=>[x,7.014]),
  ...[7.5,11.43,18.91,23.01,26.86,30.72,35.29,39.44].map(x=>[x,9.585]),
  [-2.73,4.393],[-.543,4.247]
]
const ramp=h=>floor*(1-clamp((h-frontLine)/10.08,0,1))
// 東側壁面。公式植林記録の写真04。箱と植替え直後のポットを分離。
// v始終点・前板上端は0.10×0.15mの点群格子に基づく近似。負側が南。
const tiers=[
 [-25.79,-21.31,-.422],[-24.83,-13.69,-.122],[-23.91,-11.05,.178],
 [-21.97,-11.05,.478],[-19.12,-11.05,.778],[-14.03,-11.05,1.078]
]
function planterBoards(B){
 for(const [lo,hi,y] of tiers){
   const count=Math.round((hi-lo)/.929),cell=(hi-lo)/count
   for(let i=0;i<count;i++){
     const a=lo+cell*i+.0015,b=lo+cell*(i+1)-.0015
     const z=(a+b)/2,h=.133
     B.box(-.132,y-h/2,z,.016,h,b-a,0xd6b186)
     B.quad(V(-.141,y-h,a),V(-.141,y-h,b),V(-.141,y,b),V(-.141,y,a),0xe2c199,cedar,.96+i%3*.03,cell,h,i*.44)
     B.box(-.069,y-h+.008,z,.11,.016,b-a,0x9e7955)
     for(const t of [a,b]){
       B.box(-.069,y-h/2,t+(t===a?.006:-.006),.11,h,.012,0xc19870)
       for(const h0 of [.021,.102])B.rod(V(-.14,y-h0,t+(t===a?.023:-.023)),V(-.143,y-h0,t+(t===a?.023:-.023)),.0038,0x5d5345,steel,5)
     }
   }
 }
}
function seedlings(root,mat,mobile){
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
 }
 const pots=[],trees=[],stones=[]
 let seed=4081
 function unit(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // 会期総数は累積。名札の色は写真04の黄色に限定。鉢間隔と背丈の個体差は近似。
 for(const [lo,hi,y] of tiers){
   const count=Math.round((hi-lo)/.929),cell=(hi-lo)/count
   for(let i=0;i<count;i++){
     const n=8
     for(let j=0;j<n;j++){
       const z=lo+cell*(i+(j+.5)/n)+(unit()-.5)*.007,x=-.069+(unit()-.5)*.013
       pots.push(new T.Matrix4().makeTranslation(x,y-.117,z))
       const u=.61+.46*unit()
       trees.push(new T.Matrix4().makeRotationY(unit()*twopi).scale(V(u*.87,.56+.45*unit(),u*.87)).setPosition(x,y+.003,z))
     }
   }
 }
 const p=batch()
 p.rod(V(0,0,0),V(0,.126,0),.031,0x735039,0,mobile?6:8,.045)
 p.rod(V(0,.126,0),V(0,.127,0),.041,0x2a1e17,0,mobile?6:8)
 p.box(-.018,.157,.019,.0023,.081,.014,0xf8dc51)
 instantiate('住友館　ジフィーポットと札',p,pots)
 const b=batch()
 const trunk=h=>V(.019*h*h,h*.218,.008*h)
 b.rod(trunk(0),trunk(1),.0026,0x795136,0,4,.0011)
 const n=mobile?9:15
 for(let i=0;i<n;i++){
   const t=.08+i*.885/n,ang=i*2.39996
   const d=V(Math.cos(ang),0,Math.sin(ang)),cross=d.clone().cross(Y)
   const a=trunk(t),m=a.clone().addScaledVector(d,.032*(1-t*.68)).addScaledVector(Y,.022)
   const end=a.clone().addScaledVector(d,.074*(1-t*.67)).addScaledVector(Y,.009)
   const color=[0x558842,0x387444,0x79a34f,0x537c4d][i%4]
   const r=(mobile?.0052:.0036)*(1-t*.49)
   b.quad(a,m.clone().addScaledVector(cross,r),end,m.clone().addScaledVector(cross,-r),color)
   if(!mobile)for(const sign of [-1,1])for(let j=0;j<2;j++){
     const v=mix(m,end,j*.42)
     b.quad(v,v.clone().addScaledVector(cross,.011*sign).addScaledVector(Y,-.004),v.clone().addScaledVector(cross,.016*sign).addScaledVector(Y,-.012),v.clone().addScaledVector(d,.0038),color)
   }
 }
 instantiate('住友館　ヒノキの苗',b,trees)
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
 return {group,dispose(){
   group.removeFromParent()
   for(const m of items){m.dispose();m.geometry.dispose()}
   base.geometry.dispose()
 }}
}

function court(B,mobile){
 // 外03 写真06、07。8本の剥き芯の両端と脚板。溝は列全体の開口で近似。
 for(const [i,x] of desks.entries()){
   const z=seatV[i],n=mobile?8:12
   for(let j=0;j<8;j++){
     const v=z+(j-3.5)*.056
     const p=V(x-.96,.414,v),q=V(x+.96,.414,v)
     B.rod(p,q,.0275,0xeac296,cedar,n)
     for(const r of [-1,1]){
       const center=r===1?q:p
       const cap=center.clone().addScaledVector(X,r*.0013)
       const k=B.vertex(cap,0xc39765,endgrain,1,.0275,.0275)
       for(let t=0;t<=n;t++){
         const a=t*twopi/n,u=Math.cos(a)*.0275,w=Math.sin(a)*.0275
         const b=B.vertex(add(cap,0,u,w),0xc39765,endgrain,1,.0275+u,.0275+w)
         if(t>0)B.idx.push(k,b-1,b)
       }
     }
   }
   for(const r of [-1,1]){
     const band=(bottom,top,offset,depth)=>{
       const a=V(x+r*(.862-bottom*.405),bottom,z+offset),b=V(x+r*(.862-top*.405),top,z+offset)
       B.block(mix(a,b,.5),V(.049,0,0),b.clone().sub(a),V(0,0,depth),0xdcb389,cedar)
     }
     band(0,.3865,0,.544)
     band(.4415,.507,0,.544)
     for(const side of [-1,1])band(.3865,.4415,side*.248,.048)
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
 // ZpUcIeOhzq0 20.94秒。壁寄りの一段手すりは折返しで下に曲がる。
 // 上桟のvは u=7.44〜8.45 と15〜16の点列。支柱間隔・半径は近似。
 const inner=(x,h)=>V(x,ramp(x)+h,.163)
 const low=6.24,high=16.27
 for(let i=0;i<=8;i++){
   const x=low+(high-low)*i/8
   B.rod(inner(x,0),inner(x,.824),.018,ironColor,steel,8)
   B.rod(inner(x,0),inner(x,.017),.05,ironColor,steel,10)
 }
 B.rod(inner(low,.848),inner(high,.848),.022,ironColor,steel,9)
 let bend=inner(low,.848)
 for(let i=1;i<=6;i++){
   const angle=i*pi/12,b=inner(low-.092*Math.sin(angle),.756+.092*Math.cos(angle))
   B.rod(bend,b,.022,ironColor,steel,9)
   bend=b
 }
 B.rod(bend,inner(low-.092,.567),.022,ironColor,steel,9)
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
 for(const [x,z] of queuePosts)post(x,z)
 for(const z of [-3.03,-5.72,-8.08,-9.39])post(-1.6,z,sideLevel(z))
 const start=V(-2.73,.863,4.393),end=V(-.543,.863,4.247)
 B.block(mix(start,end,.5),end.clone().sub(start),V(0,.059,0),V(0,0,.008),0xe4af39)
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
   // 外枠は中央の支柱で交わる。内枠は四面とも残す。
   for(const inset of [0,.024])for(const sign of [-1,1]){
     const h=.123+sign*(.075-inset)
     for(const side of [0,1]){
       const a=at(side,.123-sign*inset),b=at(.5,h)
       const along=b.clone().sub(a),out=at(.5,0,.092).sub(at(.5,0))
       const across=along.clone().cross(out).normalize().multiplyScalar(.0072)
       B.block(mix(a,b,.5),along,across,out,frame,casework)
     }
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
function shelfLamps(root,mat,mobile){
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
   if(!camera||x<7.55||x>15.6||z> -2.5||z< -12.5||camera.position.y>3){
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
     if(v<=-4.34&&v> -11.29&&u>(v< -8.84?14.24:v< -7.2?13.64:13.38)&&u<(v< -8.4?15.15:14.5))break
     stride*=.62
   }
   hand.position.set(u,floor+.666,v)
   hand.rotation.y=Math.atan2(-dz,dx)
   hand.visible=true
   glow.set(u,hand.position.y+.123,v,1)
 }
 return {stock,hand,take,move,dispose(){
   glow.w=0;mat.uniforms.vacancy.value=-1
   stock.removeFromParent();hand.removeFromParent()
   stock.dispose();hand.geometry.dispose()
 }}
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
 B.box(11.196,2.287,-3.668,7.39,.149,2.68,black,21)
 B.box(11.2,.973,-2.451,7.406,2.59,.121,black,21)
 B.box(10.139,.973,-4.891,5.285,2.59,.113,black,21)
 B.box(11.245,floor+.007,-3.64,7.419,.013,2.509,0xaaa197,21)
 B.box(entryEnd,.986,-3.71,.113,2.643,2.654,black,lobby)
 // 床の光の並びから中心を推定。点灯面は器具に接続する。
 for(const x of [9.49,11.616,13.516]){
   B.box(x,2.196,-3.65,.132,.043,.132,0x24252a,21)
   B.rod(V(x,2.175,-3.65),V(x,2.162,-3.65),.049,0x63544b,21,10)
   B.rod(V(x,2.162,-3.65),V(x,2.157,-3.65),.039,0xffecce,lamp,10,.039,1.25)
 }
 // 左手に読める英字のみ。上段の細い印は未同定。
 B.box(9.16,1.287,-4.824,1.278,.386,.028,0x111016,7)
 shopName(B,V(9.16,1.204,-4.801),X,true)
 // 1049a・ZpUcIeOhzq0 60.84、67.23、69.67秒。奥の黒い立上りと天板。
 for(const y of [.761,1.324,1.924])B.box(14.651,y,-3.641,.482,.069,2.151,0x231d1b,casework)
 for(const z of [-4.729,-2.553])B.box(14.693,1.349,z,.458,1.277,.052,0x281f1b,casework)
 B.box(14.687,.244,-3.641,.431,1.06,2.218,0x211d1c,lobby)
 B.box(14.826,1.346,-3.641,.042,1.119,2.143,0x170f10,casework)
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
 const rim=[...passageEdge,[.026,-14.7],[16.27,-14.7],[16.27,2.75],[-.18,2.75],[-.18,3.34],[-4.687,3.34]]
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
 let boards,benches,rack,grove,lights,nursery,shop,exhibition,model
 const receive=(camera,pointer)=>lights?.take(camera,pointer)??false
 const drop=o=>{o.removeFromParent();o.geometry.dispose()}
 function update(pos){
   const x=U(pos.x,pos.z),z=W(pos.x,pos.z)
   const gap=Math.hypot(Math.max(-2.3-x,0,x-41.1),Math.max(0,z-3.7,-45.6-z),Math.max(pos.y-18,0))
   const near=gap<(mobile?43:68)
   const booth=Math.hypot(x-7.52,z+3.65)<(mobile?23:38)&&pos.y<7
   const distance=Math.hypot(x+.12,Math.max(0,z+10.93,-26.67-z),Math.max(pos.y-3,0))
   const toShop=Math.hypot(Math.max(-.5-x,0,x-6),Math.max(-34.8-z,0,z+28),Math.max(pos.y-3,0))
   const toGallery=Math.hypot(Math.max(5.96-x,0,x-rear),Math.max(0,Math.abs(z-centre)-half))
   const visiting=toGallery<(mobile?13:19)&&pos.y<6
   if(visiting&&!exhibition)exhibition=forestGallery(root,mat,mobile)
   if(exhibition){
     exhibition.group.visible=visiting
     if(toGallery>(mobile?18:25)||pos.y>9){
       exhibition.dispose()
       exhibition=undefined
     }
   }
   const toModel=Math.hypot(x-36.6425,z-centre-1.685)
   // 階段から下り始めた時点で正面に木目の地図が見える。距離だけで消さない。
   const onStairs=x>rear-1.922&&x<rear&&z<=centre-first&&z>=centre-stairEnd
   if((onStairs||toModel<(mobile?8:11))&&pos.y<5&&!model){
     model=buildExitModel(mobile)
     root.add(model)
   }
   if(model&&((!onStairs&&toModel>(mobile?12:16))||pos.y>7)){
     model.removeFromParent()
     const materials=new Set()
     model.traverse(q=>{if(q.geometry){q.geometry.dispose();materials.add(q.material)}})
     for(const m of materials){m.map?.dispose();m.dispose()}
     model=undefined
   }
   const browsing=toShop<(mobile?9:15)&&pos.y<6
   if(browsing&&!shop)shop=merchandise(root,mat,mobile)
   if(shop){
     shop.visible=browsing
     if(toShop>(mobile?14:21)||pos.y>9){
       shop.removeFromParent()
       shop.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material!==mat)o.material.dispose()}})
       shop=undefined
     }
   }
   const shelfVisible=x<.2&&pos.y<5&&distance<(mobile?8.5:14)
   if(shelfVisible&&!nursery)nursery=seedlings(root,mat,mobile)
   if(nursery){
     nursery.group.visible=shelfVisible
     if(distance>(mobile?13:20)||x>2.8||pos.y>8){
       nursery.dispose()
       nursery=undefined
     }
   }
   if(near&&!boards){
     boards=make('住友館　スギ角材と木口',b=>cladding(b,true))
     benches=make('住友館　前庭とベンチ',b=>{court(b,mobile);pavingDetail(b,mobile)})
   }
   if(booth&&!rack){
     rack=make('住友館　受渡し口',b=>vestibule(b,mobile))
     lights=shelfLamps(root,mat,mobile)
   }
   const inside=pos.y<4&&x>4.1&&x<24&&z<.3&&z> -16
   if(inside&&!grove)grove=make('住友館　森への入口',b=>forest(b,mobile))
   if(boards)boards.visible=benches.visible=near
   if(rack){
     rack.visible=lights.stock.visible=booth
     lights.move(x,z)
     if(!booth&&(pos.y>10||Math.hypot(x-7.52,z+3.65)>(mobile?29:46))){
       lights.dispose();drop(rack)
       rack=lights=undefined
     }
   }
   if(grove){
     grove.visible=inside
     if(!inside&&(pos.y>7||x<1||x>27||z>4||z< -20)){
       drop(grove);grove=undefined
     }
   }
   if(boards&&gap>(mobile?55:86)){
     drop(boards);drop(benches);boards=benches=undefined
   }
   coarse.visible=!near
 }
 trim(low)
 scene.add(root)
 const level=(x,z)=>height(U(x,z),W(x,z))
 function blocked(px,pz){
   if(px<385||px>451||pz> -6||pz< -75)return false
   const x=U(px,pz),z=W(px,pz)
   if(z>2.75){
     if(z>3.8&&z<9.99&&queuePosts.some(([u,v])=>(x-u)**2+(z-v)**2<.12))return true
     if(x>=-2.73&&x<=-.543&&Math.abs(z-(4.393-(x+2.73)*.146/2.187))<.21)return true
     if(z<3.55&&x> -4.72&&x<.08)return true
     if(z>4.6&&z<5.79&&desks.some((u,i)=>Math.abs(x-u)<1.16&&Math.abs(z-seatV[i])<.478))return true
     if(z<3.89&&z>2.876&&Math.abs(x+3.676)<.547)return true
     return parasols.some(([u,v])=>(x-u)**2+(z-v)**2<.079)
   }
   if(inPassage(x,z)||x<-.216&&x>=-4.687&&z< -30.1&&z> -35.04)return shopBarrier(x,z)
   if(x<-.216){
     if(z< -30.17||x< -4.69)return false
     if(x< -2.97)return z< -10.88||z> -9.89
     if(x>-.557&&z< -10.94&&z> -26.63)return true
     if(Math.abs(x+1.6)<.239&&[-3.03,-5.72,-8.08,-9.39].some(q=>Math.abs(q-z)<.228))return true
     return z>2.73
   }
   if(x>41.24||z< -45.76)return false
   if(z>2.008)return (x>5.925&&x<6.5||x>.849&&x<1.343)&&z<2.705
   if(x<=.247)return true
   if(z> -1.773&&x>=5.934)return z<-.705||z>1.624&&x<16.5||x<16.47&&Math.abs(z-.163)<.226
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
 return {root,level,blocked,update,receive,views:sumitomoViews,route:sumitomoRoute,split:trim}
}
