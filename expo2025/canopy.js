import {surveyedGrove} from './venue-branches.js'
import {JOINTS,LINE,random,crownShape,shootField,genericJoints,ownJoints,savedJoints,standsOf,vertexShaders} from './measured-canopy.js'
import {skeletons,grounds} from './measured-skeletons.js'
import {stockLift} from './venue-stock.js'
import {britishEdge} from './uk-garden.js'
import {overWomenPool,widenWomenPool} from './women-pool-crown.js'
import {avenueNonTree} from './avenue-beds.js'
import {restroomTree} from './restroom-trees.js'
import {pergolaTree} from './stone-pergola.js'
import {wallTree} from './greenwall.js'
import {outerPost} from './outer-posts.js'
import {gardenTree,gardenPaving} from './infinite.js'
import {osakaTree} from './osaka.js'
import {liftRegistration} from './escalators.js'
import {eastPlayTree} from './east-stage.js'
import {inochiTree} from './inochi.js'
import {vendingTreeConflict} from './vending.js'
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'

// 遷移帯は相補的な画素を残し、二重に濃くなるのを避ける。影と本描画で同じ葉間を抜く。
const coverage=`
varying vec3 P,N;
varying vec4 leaf,detail;
varying float overlap;
uniform sampler2D branching,shootMask;
#ifdef INDIVIDUAL
varying float arrived;
#else
const float arrived=1.;
#endif
uniform vec3 viewer;
vec3 coverage(){
 #ifndef GROUND
 if(overlap!=0.||arrived<1.){
   float q=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   if(q>=arrived)discard;
   if(overlap>0.?q<overlap:q>=overlap+1.)discard;
 }
 #endif
 #ifdef INDIVIDUAL
 if(leaf.x>3.5){
   float t=detail.x;
   float width=max(.037,4.2*t*(1.-t)*(1.1-.2*t));
   if(abs(detail.y)>width)discard;
 }
 #endif
 #ifdef SPRAYS
 if(leaf.x>.5&&leaf.x<1.5){
   vec2 uv=vec2(.5+.5*detail.y,detail.x);
   float noise=fract(52.982*fract(dot(gl_FragCoord.yx,vec2(.06711056,.00583715))));
   if(leaf.x<1.125){
     // 同じ葉柄位置から作った9枚。縮小時は二値化の閾値を散らし、透明な隙間を保つ。
     vec4 a=texture2D(shootMask,uv);
     if(a.r<.18+.62*noise)discard;
     return a.gba/max(.01,a.r);
   }
   vec4 a=texture2D(branching,uv);
   // 低いミップで長方形全体が残らないように、縁の被覆をなだらかに落とす。
   float edge=max(abs(detail.y),abs(2.*detail.x-1.));
   float taper=1.-smoothstep(.82,1.,edge);
   float small=smoothstep(12.,100.,distance(viewer,P));
   if(a.r*taper<.35-.25*small+(.36+.31*small)*noise)discard;
   return a.gba/max(.01,a.r);
 }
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
     if(leaf.x>2.5){
       // 夏の広葉。樹冠の奥は青味のある緑、空へ開く面ほど黄緑。葉柄側と葉先の明度を分ける。
       float open=sat((leaf.w-.23)*1.34);
       float fresh=sat(.19*h+.61*open+.46*(warmth-.44)+.15*along);
       base=mix(vec3(.076,.196,.097),vec3(.319,.498,.133),fresh);
       base*=(.63+.43*open+.12*along+.026*rib)*(.95+.67*(leaf.x-(leaf.x>3.5?4.:3.)));
     }else base*=(.859+.164*along+.066*rib)*(.08+.92*leaf.x);
     base+=vec3(.089,.097,.042)*(mid+.48*line)*(1.-smoothstep(1.3,5.,range));
     #else
     if(leaf.x<1.5){
       // 枝の房にも近接時と同じ夏の緑と透過光を使う。葉柄の色を葉身と分ける。
       float exposure=sat((leaf.w+.28*(cluster.x-.5)-.23)*1.34);
       float fresh=sat(.19*h+.61*exposure+.46*(warmth-.44)+.08);
       base=mix(vec3(.076,.196,.097),vec3(.319,.498,.133),fresh);
       base*=(.70+.43*exposure)*(.77+.32*cluster.x);
       if(leaf.x<1.125&&cluster.x<.13)base=vec3(.29,.235,.173);
     }else base*=.634+.625*cluster.x;
     n=normalize(n+vec3(cluster.y-.5,.11,cluster.z-.5)*.88);
     sunlit=dot(n,sun);
     #endif
   }
   ambient=(.58+.42*sky)*(.68+.4*h)*(.7+.38*age);
   diffusion=.162+.71*abs(sunlit)+pow(back,4.)*.59;
   #ifdef INDIVIDUAL
   bool thin=true;
   #else
   bool thin=!low&&leaf.x<1.5;
   #endif
   if(thin){
   // 映像/緑.py の透過成分 .32 を葉面の反対側からの受光に使う。
   float side=dot(n,v)<0.?-sunlit:sunlit;
   float through=max(0.,-side);
   diffusion=.125+1.21*(.68*max(0.,side)+.32*through)+pow(back,4.)*(.26+.57*through);
   ambient*=.78+.35*sat(leaf.w);
   base+=vec3(.096,.083,.009)*through*(.35+.65*back);
   }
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
   if(leaf.x<-.5){
     // 沿幹方向の割れ目と根の谷の遮蔽。粒度が画素を下回る帯では平均へ戻す。
     float groove=12.*t+5.1*mottling.g+2.6*patches+sin(3.*t+above*2.7);
     float furrow=smoothstep(.71,.99,cos(groove))*smoothstep(.32,.69,grainB.g);
     base*=vec3(.96,.992,1.018)*(.55+.86*leaf.w-.22*fine*furrow);
     n=normalize(n+vec3(n.z,0.,-n.x)*(.19*sin(groove)*fine));
   }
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

// 全株が一つの材質を共有する。段の違いは形状と、株ごとの20成分だけ。
function materials(light,field,foliage,slots){
 const uniforms={...light.uniforms,forestFloor:{value:field.texture},...foliage}
 const make=(vertexShader,fragmentShader,defines)=>new T.ShaderMaterial({uniforms,defines:{...defines,SLOTS:slots},allowOverride:false,side:T.DoubleSide,vertexShader,fragmentShader})
 const mask=coverage+'void main(){coverage();gl_FragColor=vec4(1.);}'
 const {crowns,details}=vertexShaders
 // 影のプログラムは light.js が SPRAYS の印で先に準備する。近景の影も最初に揃え、歩き始めてから組み立てない。
 return {crown:{mat:make(crowns,fragment,{SPRAYS:1}),cutout:make(crowns,mask,{SPRAYS:1})},
   detail:{mat:make(details,fragment,{INDIVIDUAL:1}),cutout:make(details,mask,{INDIVIDUAL:1,SPRAYS:1})}}
}
function crownGroup(scene,light,{mat,cutout},shape,capacity,name){
 const stride=20
 const queue=new T.InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride,1)
 queue.setUsage(T.DynamicDrawUsage)
 for(const [i,name]of ['stand','stem','extA','extB','foliageSeed'].entries())
  shape.setAttribute(name,new T.InterleavedBufferAttribute(queue,4,i*4))
 shape.instanceCount=0
 const m=new T.Mesh(shape,mat)
 m.name=name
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
// 遠景に入る株は視点から横に radius 未満。視点の升と周囲8升で必ず足りる。
// 視点の升自体に木がない場合も数え、遅れて登録される空き行をすべて加える。
function distantCapacity(data,radius,total){
 const tiles=new Map(),windows=new Map()
 for(const t of data){
   const key=Math.floor(t.x/radius)+4096*Math.floor(t.z/radius)
   tiles.set(key,(tiles.get(key)??0)+1)
 }
 let most=0
 for(const [key,n]of tiles)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const center=key+i+4096*j,count=(windows.get(center)??0)+n
   windows.set(center,count)
   most=Math.max(most,count)
 }
 return Math.min(total,most+total-data.length)
}
export function canopy(scene,light,park,trees,mobile){
 const rand=random(96418)
 // 一枚ずつの葉、近景の房、中景、遠景の境。最初の境は枝先ごと、残りは株ごとの距離。
 const bands=mobile?[[4.7,6.9],[17,22],[37,46]]:[[6.2,9],[24,31],[46,61]]
 const saved=savedJoints(skeletons),data=[]
 for(const row of trees){
   const [x,z,h,a=0,b=0,d=h*.027]=row
   const radii=row.length>13?row.slice(6,14):Array.from({length:8},()=>h*(.146+.19*rand()))
   widenWomenPool(x,z,radii)
   const radius=radii.reduce((a,b)=>a+b,0)/8
   const warm=row.length>14?.26+.55*row[14]:.36+.39*rand()
   const dry=(row.length>15?.22+.26*Math.max(0,Math.min(1,(row[15]-47)/117)):.41)+.33*rand()
   const form=[x,park.ground(x,z),z,h,a,b,d,radius,...radii,warm,dry,0,rand()*tau]
   let g=Math.floor(6*rand())
   if(row.hallFork||row.hallWest||row.parkFork)continue
   if(row.hallCrown){g=row.hallCrown[0];form[19]=row.hallCrown[1]}
   if((x!==441.12||z!==-43.43)&&!outerPost(x,z)&&!eastPlayTree(x,z)&&!gardenTree(x,z)&&!inochiTree(x,z)&&!restroomTree(x,z)&&!vendingTreeConflict(x,z)&&!pergolaTree(x,z)&&!liftRegistration(x,z)&&!osakaTree(x,z)&&!avenueNonTree(x,z)&&!wallTree(x,z)&&!overWomenPool(x,z)&&!britishEdge(scene,x,z))data.push({x,z,g:g%3,form,stock:row.stockId,slot:-1,hidden:false})
 }
 // 幹と枝の骨格。最初の一枚から全株が自分の枝ぶりで立つ。
 // 個別に測った株と、歩いて近づいてから届く区画の分の行も最初に確保する。
 const own=standsOf(scene),total=data.length+own.rows.length+40
 const lines=Math.ceil(total/LINE),joints=new Uint16Array(4*JOINTS*LINE*lines)
 data.forEach((t,i)=>{
   const {form}=t,own=saved.get(t.stock),at=4*JOINTS*i
   // 番号だけでなく位置も一致する株に限る。原表の更新で別の株の枝を付けない。
   t.survey=!!own&&Math.abs(own.x-t.x)<.05&&Math.abs(own.z-t.z)<.05
   t.y=t.survey&&grounds[t.stock]!=null?grounds[t.stock]+stockLift(t.stock):form[1]
   t.h=t.survey?own.height:form[3]
   const reach=t.survey?own.write(joints,at):genericJoints(t.g,form,joints,at)
   t.values=[t.x,t.y,t.z,t.h,i,-1,0,reach,0,0,0,0,0,0,0,0,form[16],form[17],0,0]
 })
 const skeleton=new T.DataTexture(joints,LINE*JOINTS,lines,T.RGBAIntegerFormat,T.UnsignedShortType)
 skeleton.needsUpdate=true
 function stand(row){
  if(data.length>=total)return null
  const i=data.length,tree=row.tree(),t={x:row.x,y:row.y,z:row.z,slot:-1,hidden:false,survey:false,own:row}
  let top=1
  for(let j=1;j<tree.xyz.length;j+=3)top=Math.max(top,tree.xyz[j])
  t.h=top
  t.values=[t.x,t.y,t.z,t.h,i,-1,0,ownJoints(tree,joints,4*JOINTS*i),0,0,0,0,0,0,0,0,row.warm,row.dry,0,0]
  data.push(t)
  return t
 }
 for(const row of own.rows)stand(row)
 const slots=mobile?42:66
 const foliage={branching:{value:branchField()},shootMask:{value:shootField()},limits:{value:bands.flat()},viewer:{value:V()},skeleton:{value:skeleton},plots:{value:new Float32Array(4*slots)}}
 const kit=materials(light,park,foliage,slots)
 const capacity=distantCapacity(data,bands[2][1]+1,total)
 const groups=[Math.min(1400,total),capacity,total].map((count,i)=>crownGroup(scene,light,kit.crown,crownShape(i),count,'会場の樹木・'+['中景','遠景','遠方'][i]))
 let X=Infinity,Z=Infinity,Y=Infinity
 // 前回の組み直しで中景に入った株。近景の出入りだけの更新では、この範囲だけを詰め直す。
 const middle=[]
 function fillMiddle(){
  groups[0].reset()
  for(const {t,overlap}of middle){
   if(t.hidden)continue
   t.values[5]=t.slot
   groups[0].add(t.values,t.slot<0?overlap:0)
  }
  groups[0].flush()
 }
 const near=surveyedGrove(scene,light,data,mobile,park,{...kit,foliage,slots,band:bands[0],far:bands[2][1]})
 let late=false
 own.add=row=>{
  const t=stand(row)
  if(!t)return
  near.add(t)
  skeleton.needsUpdate=late=true
 }
 return p=>{
  // 毎フレームの割合だけはGPUで追従し、組み直しは50cm移動した時か、近景の株が変わった時だけ。
  const still=foliage.viewer.value.equals(p)
  foliage.viewer.value.copy(p)
  const moved=(p.x-X)**2+(p.z-Z)**2+(p.y-Y)**2>=.25
  const changed=near.update(p,moved,still)
  if(!moved&&!late&&!near.rebuild){
   if(changed)fillMiddle()
   return
  }
  late=false
  X=p.x;Z=p.z;Y=p.y
  middle.length=0
  groups[1].reset();groups[2].reset()
  for(const t of data){
   const d=(t.x-X)**2+(t.z-Z)**2+Math.max(0,Y-t.h-2)**2
   let level=0
   while(level<2&&d>=(bands[level+1][1]+.5)**2)level++
   const mixed=level<2&&d>(bands[level+1][0]-.5)**2
   if(t.summer){
     // 詳細の取得時に、すでに消えた手前の幹を出し直さない。staged(.5,x) の中点で選ぶ。
     if(t.slot<0||t.hidden)t.pendingLevel=0
     else{
       const held=t.pendingLevel||0
       if(!held&&mixed){
         const b=bands[level+1]
         const half=.57*((.5*23.117+.41)%1)+.43*.5
         if(d>=(b[0]+(b[1]-b[0])*half)**2)level++
       }
       level=Math.max(level,held-1)
       t.pendingLevel=level+1
     }
   }
   // 比較株は遠方の骨格から直接、同じ全節と葉へ移る。移行中も幹を二重に描かない。
   if(level&&t.summer&&t.slot>=0){
     if(!t.hidden){
       t.values[5]=t.slot
       groups[level].add(t.values)
     }
     continue
   }
   if(!level||t.slot>=0)middle.push({t,overlap:mixed?2:0})
   if(t.slot>=0)continue
   t.values[5]=-1
   if(level)groups[level].add(t.values,mixed?3:0)
   if(mixed)groups[level+1].add(t.values,-level-2)
  }
  fillMiddle()
  groups[1].flush();groups[2].flush()
 }
}
