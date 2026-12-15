import {gardenTree,gardenPaving} from './infinite.js'
import {osakaTree} from './osaka.js'
import {liftRegistration} from './escalators.js'
import {eastPlayTree} from './east-stage.js'
import {inochiTree} from './inochi.js'
import {vendingTreeConflict} from './vending.js'
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'

const vertex=`
attribute vec3 limb,facing;
attribute vec4 seedData,ending;
uniform vec2 limits[3];
uniform vec3 viewer;
attribute vec4 stand,stem,extA,extB,foliageSeed;
uniform float time;
varying vec3 P,N;
varying vec4 leaf,detail;
varying float overlap;
float radiusAt(int j){
 int slot=j%8;
 if(slot<4)return extA[slot];
 return extB[slot-4];
}
vec3 center(vec3 p,mat2 turned){
 vec2 radial=turned*p.xz;
 float index=fract(atan(radial.y,radial.x+.000001)*.1591549431+1.)*8.;
 int id=int(floor(index));
 float crown=mix(radiusAt(id),radiusAt(id+1),fract(index));
 vec2 spine=radial*crown+stem.xy*smoothstep(.05,.68,p.y);
 return vec3(spine.x,p.y*stand.w,spine.y);
}
void main(){
 float h=position.y;
 float kind=seedData.x;
 float angle=foliageSeed.w;
 mat2 turned=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 vec3 axis;
 #ifndef GROUND
 {
   axis=center(position,turned);
   #ifdef INDIVIDUAL
   if(kind>.5&&kind<1.5){
     // 極端に偏った樹冠でも葉柄が浮かないよう、両端を変換した後で補間する。
     axis=mix(axis,center(ending.xyz,turned),ending.w);
     h=mix(h,ending.y,ending.w);
   }
   #endif
   // 骨格は8方向の実測値、幹断面は胸高直径、葉身は枝とは独立した実寸。
   float scale=kind<.5?stem.z:clamp(.54+.306*stem.w+.019*stand.w,.82,1.38);
   if(kind<.5&&seedData.w>0.){
     // 地上1.3mを基準に、根張りを除いた主幹の先細りを樹高別に補正。
     float chest=1.3/stand.w;
     float taper=clamp((h-chest)/max(.12,.82-chest),0.,1.);
     scale*=(.5-.43*taper*taper)/seedData.w;
   }
   axis.xz+=turned*limb.xz*scale;
   axis.y+=limb.y*scale;
 }
 #else
 {
   axis=position*vec3(stem.x,stand.w,stem.y);
   axis.xz=turned*axis.xz;
 }
 #endif
 vec3 at=stand.xyz+axis;
 float breeze=.42*sin(1.18*time+at.z*.221+at.x*.168)+.38*cos(.87*time+at.z*.136);
 float ripple=sin(time*2.7+at.x*1.81+at.z*1.024);
 at.xz+=vec2(1.,.355)*(breeze*(.079+.024*foliageSeed.y)+ripple*.013)*h*h;
 if(kind>.5)at.y+=seedData.z*(kind<1.5?.009:.017)*ripple;
 P=at;
 N=vec3(0.,facing.y,0.);
 N.xz=turned*facing.xz;
 float tint=seedData.y;
 #ifdef INDIVIDUAL
 if(kind>.5&&kind<1.5)tint+=.24*(fract(ending.w*15.)-.5);
 #endif
 leaf=vec4(kind,foliageSeed.x,foliageSeed.y,tint);
 detail=vec4(seedData.zw,h,axis.y);
 overlap=foliageSeed.z;
 // 一度に樹冠全体が網状にならないように、枝ごとに移行をずらす。
 #ifndef GROUND
 if(overlap!=0.){
   vec2 band=limits[int(abs(overlap))-1];
   float dist=length(vec3(stand.xz-viewer.xz,max(0.,viewer.y-stand.w-2.)));
   float threshold=.57*fract(seedData.y*23.117+.41);
   float f=smoothstep(threshold,threshold+.43,(dist-band.x)/(band.y-band.x));
   overlap=overlap>0.?f:f-1.;
   if(abs(overlap)>=1.){gl_Position=vec4(2.,0.,0.,1.);return;}
 }
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
}`

// 遷移帯は相補的な画素を残し、二重に濃くなるのを避ける。影と本描画で同じ葉間を抜く。
const coverage=`
varying vec3 P,N;
varying vec4 leaf,detail;
varying float overlap;
uniform sampler2D branching;
uniform vec3 viewer;
vec3 coverage(){
 #ifndef GROUND
 if(overlap!=0.){
   float q=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(overlap>0.?q<overlap:q>=overlap+1.)discard;
 }
 #endif
 #ifdef SPRAYS
 if(leaf.x>1.5&&leaf.x<2.5){
   vec2 uv=vec2(.5+.5*detail.y,detail.x);
   vec4 s=texture2D(branching,uv);
   float noise=fract(52.982*fract(dot(gl_FragCoord.yx,vec2(.06711056,.00583715))));
   float distant=smoothstep(8.,112.,distance(viewer,P));
   if(s.r<.514+.172*noise-distant*.317)discard;
   return s.gba/max(.01,s.r);
 }
 #endif
 return vec3(.5);
}`
const fragment=air+shade+coverage+`
uniform float captureFloor;
uniform sampler2D grain,forestFloor;
uniform highp sampler3D bounce;
// 薄い葉の受光を局所4点で平均。接地した幹には地形用の詳細な陰影を使う。
float leafLight(vec3 p,vec3 n){
 vec3 v=(nearTransform*vec4(p+n*.013,1.)).xyz*.5+.5;
 if(max(abs(v.x-.5),abs(v.y-.5))<.498&&v.z<1.&&v.z>0.){
   vec2 q=v.xy*vec2(textureSize(closeShadow,0))-.5;
   ivec2 at=ivec2(floor(q));
   vec2 f=fract(q);
   vec4 taps=vec4(texelFetch(closeShadow,at,0).r,texelFetch(closeShadow,at+ivec2(1,0),0).r,
                  texelFetch(closeShadow,at+ivec2(0,1),0).r,texelFetch(closeShadow,at+ivec2(1,1),0).r);
   vec4 a=smoothstep(-.000106,.00003,taps-v.z);
   return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
 }
 v=(shadowTransform*vec4(p+n*coarse,1.)).xyz*.5+.5;
 if(max(abs(v.x-.5),abs(v.y-.5))>.498)return 1.;
 return smoothstep(-.00026,.000109,texture2D(shadow,v.xy).r-v.z);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 cluster=coverage();
 vec3 n=normalize(N);
 vec3 v=normalize(cameraPosition-P);
 float range=distance(P,cameraPosition);
 #ifdef GROUND
 const bool low=true;
 const bool foliage=true;
 #else
 const bool low=false;
 bool foliage=leaf.x>.5;
 #endif
 float h=detail.z,above=detail.w;
 float brightness=leaf.z;
 float warmth=leaf.y;
 float sunlit=dot(n,sun);
 float sky=abs(n.y);
 vec3 base;
 float diffusion,ambient;
 vec3 key=mix(vec3(1.08,.972,.747),vec3(1.14,.641,.302),dusk);
 float back=sat(dot(-v,sun));
 float glint=0.;
 if(foliage){
   // 葉柄側を深緑にし、葉の裏を通った光を表面の反射と分ける。
   float hue=clamp(-.176+1.01*warmth+.434*brightness+.28*(leaf.w-.5),0.,1.);
   vec3 shadeGreen=mix(vec3(.089,.191,.119),vec3(.226,.327,.133),hue);
   vec3 tips=mix(vec3(.202,.345,.169),vec3(.459,.518,.201),hue);
   float age=clamp(.235+.693*leaf.w+.246*h-.21+.15*brightness,0.,1.);
   base=mix(shadeGreen,tips,age)*(.768+.394*leaf.w);
   if(low){
     base=mix(base,vec3(.298,.361,.177),.236)*(.39+.69*h);
   }else{
     #ifdef INDIVIDUAL
     float rib=abs(detail.y),along=detail.x;
     float aa=max(.012,fwidth(rib));
     float mid=1.-smoothstep(.012,.036+aa,rib);
     float vein=abs(fract(along*7.2-rib*(.81+.19*along))-.5);
     float line=1.-smoothstep(.012,.054+aa,vein);
     base*=.839+.2*along+.052*rib;
     base+=vec3(.089,.097,.042)*(mid+.48*line)*(1.-smoothstep(1.3,5.,range));
     #else
     base*=.634+.625*cluster.x;
     n=normalize(n+vec3(cluster.y-.5,.11,cluster.z-.5)*.88);
     sunlit=dot(n,sun);
     #endif
   }
   ambient=(.58+.42*sky)*(.68+.4*h)*(.7+.38*age);
   diffusion=.162+.71*abs(sunlit)+pow(back,4.)*.59;
   float reflected=sat(dot(reflect(-v,n),sun));
   glint=pow(reflected,mix(23.,46.,rain))*(.056+.165*rain);
 }else{
   #ifdef SPRAYS
   // 細い枝が1画素前後になる距離では樹皮を平均色と一層の濃淡に集約。
   vec3 bark=mix(vec3(.354,.294,.239),vec3(.528,.496,.448),brightness);
   base=bark*(.738+.439*texture2D(grain,vec2(detail.x,above*.41+leaf.w)).g);
   #else
   // 周方向に閉じる溝と、縦横で尺度を変えた地衣・細かな樹皮。
   vec2 uv=vec2(detail.x,above*.41);
   vec3 mottling=texture2D(grain,uv+vec2(.0,leaf.w)).rgb;
   vec3 grainB=texture2D(grain,uv*vec2(3.,1.8)+.19*mottling.gb).rgb;
   float patches=texture2D(grain,uv*vec2(1.,1.7)+vec2(.24,leaf.w)).g;
   float scars=texture2D(grain,uv*vec2(4.,3.44)).g;
   float t=uv.x*6.2831853;
   float path=21.*t+14.51*mottling.g+8.13*grainB.r+5.74*patches+sin(t*4.+above*4.8)+1.24*cos(t*5.+above*5.7);
   float fine=1.-smoothstep(.3,3.6,fwidth(path));
   float split=smoothstep(.45,.99,cos(path))*smoothstep(.27,.72,grainB.g*.611+scars*.389);
   float flake=smoothstep(.48,.73,grainB.g*.59+mottling.r*.41);
   vec3 bark=mix(vec3(.373,.291,.241),vec3(.551,.498,.457),brightness);
   float transverse=smoothstep(.68,.815,texture2D(grain,vec2(uv.x,uv.y*8.)+.14*grainB.r).g);
   base=bark*(.451+.65*mottling.r+.33*grainB.b-.213*split*fine+.19*flake-.13*transverse+.206*(scars-.55));
   base=mix(base,vec3(.576,.551,.471),.77*smoothstep(.58,.717,patches*.61+grainB.r*.17+scars*.22));
   base=mix(base,vec3(.139,.155,.084),.45*(1.-smoothstep(.0,.53,above))*(1.-flake));
   n=normalize(n+vec3(n.z,0.,-n.x)*(.121*sin(path)+.23*(grainB.r-.5))*fine);
   #endif
   diffusion=.09+sat(dot(n,sun));
   ambient=.64+.16*h+.19*n.y;
 }
 vec3 receiver=foliage?normalize(mix(vec3(0.,1.,0.),sunlit<0.?-n:n,.52)):n;
 #ifdef INDIVIDUAL
 float shadow=night>.999?0.:(foliage?leafLight(P,receiver):lightAt(P,receiver));
 #else
 float shadow=night>.999?0.:leafLight(P,receiver);
 #endif
 vec3 skyLight=mix(vec3(.772,.906,1.046),vec3(.55,.61,.82),dusk);
 vec3 c=base*(ambient*skyLight+key*diffusion*shadow+vec3(.082,.067,.045));
 c+=key*shadow*glint;
 if(foliage)c+=vec3(.104,.142,.038)*pow(back,4.)*(.22+.78*shadow)*sat(.23-sunlit);
 float dark=max(night,smoothstep(.17,1.,after));
 if(dark>.001){
   vec2 coord=((P.xz+vec2(66.,166.))*10.+.5)/vec2(1521.,1321.);
   float glow=0.;
   if(all(greaterThan(coord,vec2(.0)))&&all(lessThan(coord,vec2(1.)))){
     glow=max(.0,texture2D(forestFloor,coord).a-.011);
     if(!low)glow=max(glow,.54*textureLod(forestFloor,coord,4.).a);
   }
   vec3 uvw=vec3((P.xz+n.xz*.874+vec2(684.,456.))/vec2(1368.,864.),clamp((P.y+n.y*.57-.47)/3.55+.5,.5,7.5)/24.+2./3.);
   vec4 e=texture(bounce,uvw);
   vec3 reflected=e.rgb*.46+vec3(.86,.636,.38)*e.a;
   vec3 lamp=vec3(1.,.663,.296)*glow*pow(max(0.,1.-above*.15),2.);
   float rim=pow(sat(1.-abs(dot(n,v))),3.);
   vec3 nightColor=base*(vec3(.211,.259,.334)*(.624+.47*ambient)+reflected+lamp*2.15);
   nightColor+=lamp*.18+vec3(.032,.047,.071)*rim*(.53+.47*h);
   nightColor+=dream*night*base*mix(vec3(.078,.548,.644),vec3(.293,.488,1.05),.5+.5*sin(.116*P.x+.36*P.z+time*.154))*(.371+.71*h);
   c=mix(c,nightColor,dark);
 }
 c*=.47+.53*smoothstep(-.045,.175,above);
 gl_FragColor=vec4(haze(c,P),1.);
}`
const tau=2*Math.PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function random(i){return ()=>((i=(Math.imul(i,1664525)+1013904223)>>>0)/4294967296)}

// 中遠景で折り畳んだ枝の房に沿って使う被覆率と葉面の傾き。
// 写真を使わず、小枝・葉軸・先端を絞った葉身を数式から一度だけ集計する。
function branchField(){
 const size=256,buf=new Uint8Array(size*size*4),rand=random(418)
 function paint(x,y,l,a,w,tint,twig=false){
   const c=Math.cos(a),s=Math.sin(a),u=x+c*l,v=y+s*l
   const x0=Math.max(0,Math.floor(Math.min(x,u)-w)),x1=Math.min(size-1,Math.ceil(Math.max(x,u)+w))
   const y0=Math.max(0,Math.floor(Math.min(y,v)-w)),y1=Math.min(size-1,Math.ceil(Math.max(y,v)+w))
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
     const t=((i-x)*c+(j-y)*s)/l
     if(t<0||t>1)continue
     const across=((j-y)*c-(i-x)*s)/w
     const half=twig?1-.69*t:Math.pow(4*t*(1-t),.79)*(1.12-.31*t)
     if(Math.abs(across)>half)continue
     const k=(j*size+i)*4
     buf[k]=255
     buf[k+1]=255*tint*(.81+.18*t)
     buf[k+2]=128+Math.round(113*c)
     buf[k+3]=128+Math.round(110*s)
   }
 }
 for(let j=0;j<10;j++){
   const y=9+j*21,x=128+7*Math.sin(j*.32)
   const d=(j%2?1:-1)*(1.06-.063*j+.36*rand())
   const a=Math.PI*.5+d
   const len=64+rand()*46-2.78*j
   paint(x,y,len,a,2.2,.33,true)
   for(let k=0;k<10;k++){
     const q=(k+.3)/10
     const side=(k%2?1:-1)*(.68+rand()*.58)
     const r=15+rand()*22
     paint(x+Math.cos(a)*len*q,y+Math.sin(a)*len*q,r,a+side,r*(.172+rand()*.133),.27+.73*rand())
   }
 }
 paint(128,0,232,Math.PI*.5,3.5,.29,true)
 const tex=new T.DataTexture(buf,size,size)
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=true
 return tex
}

function treeShape(level,seed,grass=false){
 const rand=random(seed)
 const coords=[],limbs=[],normals=[],vdata=[],indices=[],ends=[]
 function put(p,d,n,k,m,u,v=0,end,t){
   const extent=k<2.5?Math.max(1,Math.hypot(p.x,p.z)):1
   coords.push(p.x/extent,k<2.5?Math.min(1,p.y):p.y,p.z/extent)
   limbs.push(d.x,d.y,d.z)
   if(k===1){
     const bound=Math.max(1,Math.hypot(end.x,end.z))
     ends.push(end.x/bound,end.y,end.z/bound,t)
   }else if(!grass&&level===0)ends.push(0,0,0,0)
   normals.push(n.x,n.y,n.z)
   vdata.push(k,m,u,v)
   return coords.length/3-1
 }
 const radial=(a,k=1,h=0)=>V(k*Math.cos(a),h,k*Math.sin(a))
 // 曲がり角を共有する断面列。横断面を隣の節へ運び、継ぎ目を閉じる。
 function wood(points,radii,sides,variation,root=false){
   let side=V(0,0,1)
   for(let i=0;i<points.length;i++){
     const p=points[i]
     const tangent=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)])
     tangent.y*=4.4;tangent.normalize()
     if(Math.abs(tangent.dot(side))>.993)side=V(1,0,0)
     const u=tangent.clone().cross(side).normalize()
     side=u.clone().cross(tangent).normalize()
     for(let j=0;j<=sides;j++){
       const phi=tau*j/sides
       const n=u.clone().multiplyScalar(Math.cos(phi)).addScaledVector(side,Math.sin(phi))
       const flare=root?Math.max(0,1-p.y*9):0
       const r=radii[i]*(1+.064*Math.sin(3*phi+variation*7+i*.38)+flare*(.123*Math.cos(5*phi+variation)+.055*Math.sin(2*phi+variation*6)))
       const k=put(p,n.clone().multiplyScalar(r),n,0,variation,j/sides,root&&p.y>.05?radii[i]:0)
       if(i&&j){
         const a=k-sides-1
         indices.push(a-1,k-1,a,a,k-1,k)
       }
     }
   }
 }
 // 一枚の葉を基部・左右の肩・主脈・しなる先端で表す。
 function leaf(p,end,t,a,r,tilt,g){
   const along=radial(a,Math.cos(tilt),Math.sin(tilt))
   const side=radial(a+Math.PI/2)
   const axis=side.clone().cross(along).normalize()
   side.applyAxisAngle(along,(rand()-.5)*1.47)
   const n=side.clone().cross(along).normalize()
   const w=r*(.213+.119*rand()),bend=.086+.119*rand()
   const k=put(p,V(),n,1,g,0,0,end,t)
   for(const sign of [-1,1]){
     const normal=n.clone().addScaledVector(side,sign*.33).normalize()
     for(const u of [.29,.659]){
       const edge=along.clone().multiplyScalar(r*u).addScaledVector(side,sign*w*(u<.5?.87:.81))
       edge.addScaledVector(n,r*(.022-bend*u*u))
       put(p,edge,normal,1,g,u,sign,end,t)
     }
   }
   put(p,along.clone().multiplyScalar(r).addScaledVector(axis,-r*bend),n.clone().addScaledVector(along,.28).normalize(),1,g,1,0,end,t)
   put(p,along.clone().multiplyScalar(r*.49).addScaledVector(n,r*.071),n,1,g,.49,0,end,t)
   indices.push(k,k+1,k+6,k+1,k+2,k+6,k+2,k+5,k+6,k,k+6,k+3,k+3,k+6,k+4,k+4,k+6,k+5)
 }
 // 枝先を軸としてねじれた四面を張る。位置・法線は視線から独立。
 function spray(p,a,len,lift,width,tone,twist){
   const forward=radial(a,len,lift)
   const spine=radial(a,len,lift*4.4).normalize()
   const side=radial(a+Math.PI/2).applyAxisAngle(spine,twist)
   const n=side.clone().cross(spine).normalize()
   const breadth=V(side.x,side.y/4.4,side.z).multiplyScalar(width)
   const k=coords.length/3
   for(const [along,across] of [[0,-1],[0,1],[1,1],[1,-1],[.47,0]]){
     const at=p.clone().addScaledVector(forward,along).addScaledVector(breadth,across)
     at.y+=width*(across===0?.128:.047*across*(1.-2.*along))
     const normal=n.clone().addScaledVector(side,.43*across).addScaledVector(spine,(along-.38)*.65).normalize()
     put(at,V(),normal,2,tone,along,across)
   }
   indices.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4)
 }
 if(grass){
   let n=level===0?22:10
   for(let i=0;i<n;i++){
     const angle=rand()*tau
     const spread=rand()*.35
     const start=radial(angle,spread,-.07)
     const tilt=.12+rand()*.76
     const side=radial(angle+1.57,(level?.068:.026)*(.42+.93*rand()))
     const norm=radial(angle,.68,.641)
     const stem=radial(angle,spread+.09,.482+rand()*.225)
     const tip=radial(angle,spread+tilt,.59+rand()*.44-.181*tilt)
     let g=rand()
     const k=put(start.clone().sub(side),V(),norm,3,g,0)
     put(start.clone().add(side),V(),norm,3,g,0)
     put(stem.clone().add(side),V(),norm,3,g,.51)
     put(stem.clone().sub(side),V(),norm,3,g,.51)
     put(tip,V(),norm,3,g,1)
     indices.push(k,k+1,k+2,k,k+2,k+3,k+3,k+2,k+4)
   }
 }else{
   // 各距離とも同じ乱数列で幹と主枝を作る。小枝や葉の個数では変化させない。
   const axisRand=random(seed+22015)
   const phase=tau*axisRand(),curve=.227-.164*axisRand()
   const trunk=[V(0,-.018,0),V(),V(0,.039,0)],radii=[.823,.753,.565]
   const detail=level===0
   const n=14,first=.043+.263*axisRand()
   const branches=[]
   for(let i=0;i<n;i++){
     const t=i/(n-1)
     const y=first+(.82-first)*(t+.042*axisRand())
     const base=radial(phase+.76*Math.sin(8*y),curve*Math.sin(6*y)*Math.min(1,y*5.4),y)
     const r=.5-.427*Math.pow(t,1.33)
     trunk.push(base);radii.push(r)
     const a=phase+2.39996*i+.78*(axisRand()-.5)
     const high=.937+.034*axisRand()
     const reach=(.69+.21*axisRand())*Math.sqrt(1-.77*t**4)
     const lift=Math.min(high-y,(i===0?.252:.089)+.173*axisRand())
     const elbow=radial(a+.54*(axisRand()-.5),.418*reach,y+.503*lift)
     const knee=radial(a+.29*(axisRand()-.5),.672*reach,y+.811*lift)
     const tip=radial(a,reach,y+lift)
     const thick=r*(i===0?.767:.29+.257*axisRand())
     const forks=[]
     for(let j=0;j<5;j++){
       const angle=a+(j%2?1:-1)*(.531+.788*axisRand())
       const start=[elbow,elbow,knee,knee,tip][j]
       const split=start.clone().add(radial(angle,.108+.112*axisRand(),.019+.041*axisRand()))
       split.y=Math.min(split.y,.965)
       forks.push({angle,start,split,tone:.22+axisRand()*.66,twist:(axisRand()-.5)*2.11})
     }
     branches.push({base,elbow,knee,tip,thick,a,forks})
   }
   const tone=axisRand()
   if(level<2)wood(trunk,radii,detail?16:6,tone,true)
   else{
     const ids=level===2?[0,4,8,12,16]:[0,8,16]
     wood(ids.map(i=>trunk[i]),ids.map(i=>radii[i]),3,tone)
   }
   for(const {base,elbow,knee,tip,thick,a,forks} of branches){
     if(level<2){
       wood([base,elbow,knee,tip],[thick,.61*thick,.353*thick,.018],detail?6:3,tone)
       for(const {angle,start,split,tone:g,twist} of forks){
         if(detail){
           wood([start,split],[.036,.011],4,tone)
           for(let j=0;j<3;j++){
             const at=j===0?start:split
             const d=angle+(j===0?-.63:j===1?.75:-.24)+.58*(rand()-.5)
             const end=at.clone().add(radial(d,.142+.173*rand(),.016+.043*rand()))
             end.y=Math.min(.988,end.y)
             wood([at,end],[.014,.004],3,tone)
             const lift=rand()*.72
             for(let k=0;k<10;k++){
               const azimuth=d+(k%2?1:-1)*(.64+.665*rand())
               leaf(at,end,(k+.76)/10,azimuth,.094+.078*rand(),lift-.91*rand(),g)
             }
           }
         }else{
           spray(start,angle,.464,.089,.213,g,twist)
           if(start!==elbow||g<.46){
             wood([start,split],[.036,.007],3,tone)
             spray(split,angle-.8,.294,.058,.147,g,twist+.84)
           }
         }
       }
     }else{
       if(level===2)wood([base,elbow,tip],[thick,.58*thick,.014],3,tone)
       const p=level===2?base.clone().lerp(elbow,.55):base
       const end=tip.clone().sub(p)
       const dir=Math.atan2(end.z,end.x),len=Math.hypot(end.x,end.z)
       spray(p,dir,len+.21,end.y+.061,.482,forks[0].tone,forks[0].twist)
       if(level===2){
         spray(elbow,a+.75,.547,.127,.326,forks[1].tone,forks[1].twist)
         if(forks[2].tone>.41)spray(elbow,a-.75,.547,.127,.326,forks[2].tone,forks[2].twist)
       }else if(forks[1].tone>.378){
         spray(elbow,dir+.49,len*.68,end.y*.58+.031,.439,forks[1].tone,forks[0].twist+1.42)
       }
     }
   }
 }
 const shape=new T.InstancedBufferGeometry()
 for(const [name,array,size] of [['position',coords,3],['limb',limbs,3],['facing',normals,3],['seedData',vdata,4]])
   shape.setAttribute(name,new T.Float32BufferAttribute(array,size))
 if(ends.length)shape.setAttribute('ending',new T.Float32BufferAttribute(ends,4))
 shape.setIndex(indices)
 return shape
}
function groupFor(scene,light,field,shape,capacity,foliage){
 const uniforms={...light.uniforms,forestFloor:{value:field.texture},...foliage}
 const defines=shape.hasAttribute('ending')?{INDIVIDUAL:1}:
    shape.getAttribute('seedData').getX(0)===3?{GROUND:1}:{SPRAYS:1}
 const mat=new T.ShaderMaterial({uniforms,defines,allowOverride:false,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment})
 const cutout=new T.ShaderMaterial({uniforms,defines,allowOverride:false,side:T.DoubleSide,vertexShader:vertex,fragmentShader:coverage+'void main(){coverage();gl_FragColor=vec4(1.);}'})
 const stride=20
 const queue=new T.InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride,1)
 queue.setUsage(T.DynamicDrawUsage)
 for(const [i,name] of ['stand','stem','extA','extB','foliageSeed'].entries())
  shape.setAttribute(name,new T.InterleavedBufferAttribute(queue,4,i*4))
 shape.instanceCount=0
 const m=new T.Mesh(shape,mat)
 m.frustumCulled=false
 scene.add(m)
 light.cutouts.push({m,mat,cutout})
 return {
  reset(){shape.instanceCount=0},
  add(data,overlap=0){
   if(shape.instanceCount===capacity)return
   const offset=shape.instanceCount++*stride
   queue.array.set(data,offset)
   queue.array[offset+18]=overlap
  },
  flush(){
   m.visible=shape.instanceCount>0
   if(m.visible){
    queue.clearUpdateRanges()
    queue.addUpdateRange(0,shape.instanceCount*stride)
    queue.needsUpdate=true
   }
  }
 }
}
export function canopy(scene,light,park,trees,mobile){
 const rand=random(96418)
 const bands=mobile?[[4.7,6.9],[13,17],[37,46]]:[[6.8,9.8],[18,24],[46,61]]
 const foliage={branching:{value:branchField()},limits:{value:bands.flat()},viewer:{value:V()}}
 const capacity=[185,1152,trees.length,trees.length]
 const groups=capacity.map((count,lvl)=>Array.from({length:3},(_,i)=>
   groupFor(scene,light,park,treeShape(lvl,77115+830911*i),count,foliage)))
 const grass=[0,1].map(lvl=>groupFor(scene,light,park,treeShape(lvl,629021,true),lvl===0?6900:14484,foliage))
 const data=[]
 for(const row of trees){
   const [x,z,h,a=0,b=0,d=h*.027]=row
   const radii=row.length>13?row.slice(6,14):Array.from({length:8},()=>h*(.146+.19*rand()))
   const radius=radii.reduce((a,b)=>a+b,0)/8
   const warm=row.length>14?.26+.55*row[14]:.36+.39*rand()
   const dry=(row.length>15?.22+.26*Math.max(0,Math.min(1,(row[15]-47)/117)):.41)+.33*rand()
   const values=[x,park.ground(x,z),z,h,a,b,d,radius,...radii,warm,dry,0,rand()*tau]
   const g=Math.floor(6*rand())
   if(!eastPlayTree(x,z)&&!gardenTree(x,z)&&!inochiTree(x,z)&&!vendingTreeConflict(x,z)&&!liftRegistration(x,z)&&!osakaTree(x,z))data.push({x,z,g,values})
 }
 // 下草の占有帯は点群の植え込み境界から得る。一本ごとの形は近似。
 const sprouts=[]
 for(let i=0;i<201000;i++){
   const x=park.plan.origin[0]+rand()*park.plan.span[0],z=park.plan.origin[1]+rand()*park.plan.span[1]
   const q=park.planted(x,z)
   if(q<.29||park.block(x,z)||park.path(x,z)||rand()>.38+.58*q)continue
   const clump=.51+.29*Math.sin(.73*x+.18*z)*Math.cos(.44*z)+.19*Math.cos(x-z*.514)
   const h=(.216+.291*rand()+clump*.429)*(.21+.913*q)*(.47+.531*rand())
   const w=.278+.34*rand()
   const type=rand()
   const sprout={x,z,values:[x,park.ground(x,z),z,h,w,w,0,0,0,0,0,0,0,0,0,0,.34+.35*clump,type,.65,rand()*tau]}
   if(!gardenPaving(x,z))sprouts.push(sprout)
 }
 let X=Infinity,Z=Infinity,Y=Infinity
 const all=[...groups.flat(),...grass]
 return p=>{
  // 毎フレームの割合だけはGPUで追従し、組み直しは50cm移動した時だけ。
  foliage.viewer.value.copy(p)
  if((p.x-X)**2+(p.z-Z)**2+(p.y-Y)**2<.25)return
  X=p.x;Z=p.z;Y=p.y
  for(const group of all)group.reset()
  for(const t of data){
   const d=(t.x-X)**2+(t.z-Z)**2+Math.max(0,Y-t.values[3]-2)**2
   let level=0
   while(level<bands.length&&d>=(bands[level][1]+.5)**2)level++
   const group=t.g%3
   if(level===3||d<=(bands[level][0]-.5)**2)groups[level][group].add(t.values)
   else{
     groups[level][group].add(t.values,level+1)
     groups[level+1][group].add(t.values,-level-1)
   }
  }
  if(Y<48&&Math.abs(X-10)<142&&Math.abs(Z+100)<134)for(const t of sprouts){
   const d=(t.x-X)**2+(t.z-Z)**2+Math.max(0,Y-3)**2
   if(d<(mobile?8:13)**2)grass[0].add(t.values)
   else if(d<(mobile?18:31)**2)grass[1].add(t.values)
  }
  for(const group of all)group.flush()
 }
}
