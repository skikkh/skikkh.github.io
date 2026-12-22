// C04 韓国館の館内。待機列→録音ブース→前室→第1室→第2室→第3室→軒下→飲食→売場→正面左。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {Mold,subtract,origin,nx,nz,toLocal,toWorld,dice} from './hall-c04-parts.js'
import {signSheet,projection,cinema,plates,sheetHeight} from './hall-c04-prints.js'
import {canopy,vestibule,weaving,lamps,loom,lanes,islands,poster} from './hall-c04-rooms.js'
import {ruins,theatre,west,glazing,stage,seats,tables,terrace,curve} from './hall-c04-journey.js'

const V=(...a)=>new T.Vector3(...a),wrap=value=>({value})
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}

const surfaceVertex=`
attribute vec3 ink,finish;
varying vec3 P,L,N,K,F;
varying vec2 W;
void main(){
  L=position;N=normal;K=ink;F=finish;W=uv;
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const common=`
varying vec3 P,L,N,K,F;
varying vec2 W;
uniform float captureFloor;
uniform vec4 show;
uniform vec3 flood,glow;
vec3 toHall(vec3 d){return vec3(${nz}*d.x-(${nx})*d.z,d.y,${nx}*d.x+(${nz})*d.z);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float cloudy(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float seam(float p,float size){
  float w=max(.00001,fwidth(p));
  return (1.-smoothstep(size-w*.53,size+w*.53,abs(fract(p+.5)-.5)))*(1.-smoothstep(.23,.9,w));
}
float near2(vec2 a,vec2 b){vec2 d=a-b;return dot(d,d);}
// 区画ごとの照明。館内は外の昼夜から切り離し、軒下・ガラスの内側だけ外光を受ける。
vec3 lit(vec3 p,vec3 n,float zone){
  float wake=max(after,night),up=.5+.5*n.y,flat_=step(.5,n.y);
  float foot=.72+.28*smoothstep(0.,.5,p.y);
  if(zone<.5)return mix(vec3(.80,.81,.80)*(.52+.34*up),vec3(.84,.74,.58)*(.42+.30*up),wake)*foot;
  if(zone<1.5){
    float a=1./(1.+.36*near2(p.xz,vec2(24.1,-15.9)))+1./(1.+.36*near2(p.xz,vec2(21.95,-15.8)));
    float door=smoothstep(-17.2,-14.3,p.z)*smoothstep(22.2,23.8,p.x);
    return (vec3(.80,.86,.92)*(.15+.30*a*(.6+.4*up))+vec3(.62,.66,.68)*door*.34*(1.-.7*wake))*foot;
  }
  if(zone<2.5){
    vec2 q=abs(p.xz-vec2(${loom.x},${loom.z}));
    float pool=smoothstep(6.4,4.2,q.x)*smoothstep(9.0,6.4,q.y);
    vec3 house=vec3(1.18,.96,.80)*show.x*mix(.05+.09*smoothstep(4.5,7.4,p.y),.10+.90*pool,flat_);
    return house+flood*mix(.20+.06*up,.45+.55*pool,flat_)+vec3(.045,.052,.056)*(1.-.6*flat_);
  }
  if(zone<3.5){
    float east=smoothstep(.15,.9,-n.x)*step(13.,p.x);
    float brush=smoothstep(6.9,4.6,p.y)*(.93+.07*cos((p.z+35.2)*2.31));
    vec3 bright=vec3(1.,.968,.925)*(.60+.16*up+east*.30*brush-.10*smoothstep(3.,6.4,p.y)*(1.-east))*mix(1.,1.32,flat_);
    vec3 dim=vec3(.55,.60,.59)*(.62+.38*up)*(.72+.28*smoothstep(0.,3.,p.y));
    for(int i=0;i<3;i++){
      vec2 c=i==0?vec2(9.25,-44.9):i==1?vec2(13.85,-39.05):vec2(14.,-51.1);
      dim+=vec3(.66,.76,.95)*exp(-.36*near2(p.xz,c))*(.24+.52*up)*show.w;
    }
    vec3 exitGlow=vec3(.05,.24,.15)*(exp(-.55*near2(p.xz,vec2(9.9,-33.5))-.5*(p.y-2.4)*(p.y-2.4))+exp(-.55*near2(p.xz,vec2(10.2,-55.9))-.5*(p.y-2.4)*(p.y-2.4)));
    return (mix(dim,bright,show.y)+exitGlow*(1.-.5*show.y))*foot;
  }
  if(zone<4.5){
    float pool=smoothstep(-65.1,-63.8,p.z)*smoothstep(2.9,4.5,p.x)*smoothstep(18.3,16.6,p.x);
    float arc;
    arc=smoothstep(0.,1.1,4.9-.36*(p.x-16.1)*(p.x-16.1)-p.y)+smoothstep(0.,1.1,4.9-.36*(p.x-6.7)*(p.x-6.7)-p.y);
    arc*=smoothstep(-57.4,-56.5,p.z);
    vec3 house=vec3(1.,.94,.87)*show.z*(mix(.84-.42*smoothstep(1.2,7.4,p.y),.30+.66*pool,flat_)+arc*.62);
    float front=exp(-.075*(p.z+80.7)),sides=exp(-.16*min(p.x-1.35,19.5-p.x))*smoothstep(-60.,-66.,p.z);
    return house+glow*(.03+.11*(front+.5*sides)*(.4+.6*up))+vec3(.012,.013,.015);
  }
  if(p.z<-32.9){
    float line=.62+.20*up+.12*smoothstep(1.2,5.,p.y);
    return mix(vec3(.88,.91,.92),vec3(.80,.86,.91),wake)*line*mix(1.06,.86,wake)*foot;
  }
  float window=exp(-.42*(p.x-1.2))*step(p.x,7.1);
  vec3 room=vec3(1.,.95,.87)*(.52+.26*up);
  // 棚と梁の隙間から床へ落ちる細長い光
  float ray=smoothstep(.42,.8,cloudy(vec2(p.x*.55+p.z*.35,p.z*.22-p.x*.6)));
  return (room+vec3(.72,.79,.83)*window*.36*(1.-wake)+vec3(.30,.29,.26)*ray*flat_)*foot;
}`
const surface=varying.replace(/varying[^;]+;/g,'')+air+common+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(toHall(cameraPosition-P)),n=normalize(N),k=K;
  float kind=floor(F.x+.5),gain=F.y,shine=0.,relief=1.;
  if(dot(n,v)<0.)n=-n;
  if(kind==7.){gl_FragColor=vec4(haze(K*gain,P),1.);return;}
  if(kind==1.){
    // 1.6m角の市松。撮影点直下の濃色を基準に偶奇を合わせる。
    vec2 q=(L.xz-vec2(${loom.x},${loom.z}))/${loom.pitch}+.5,c=floor(q);
    float dark=1.-mod(c.x+c.y,2.);
    vec2 w=max(vec2(.00001),fwidth(q)),e=smoothstep(vec2(0.),w,.5-abs(fract(q)-.5));
    float fleck=cloudy(L.xz*190.)*.6+cloudy(L.xz*77.)*.4,fade=1.-smoothstep(.004,.03,fwidth(L.x)+fwidth(L.z));
    k=mix(vec3(.80,.775,.74),vec3(.33,.335,.335)*(1.+.7*fade*(fleck-.5)),mix(.5,dark,min(e.x,e.y)*.999+.001));
    k*=.95+.09*cloudy(L.xz*2.3);shine=.05;
  }else if(kind==2.){
    k*=.87+.17*cloudy(L.xz*.62)+.10*cloudy(L.xz*2.7+9.)+.05*cloudy(L.xz*13.);shine=.20;
  }else if(kind==3.){
    vec2 q=vec2(L.x/.9,L.z/.6);
    float joint=max(seam(q.x,.0022),seam(q.y,.0033)),id=hash(floor(q));
    float vein=cloudy(vec2(L.x*1.4+id*31.,L.z*9.))*.6+cloudy(vec2(L.x*4.+id*7.,L.z*27.))*.4;
    k*=(.90+.05*id+.12*vein)*(1.-.42*joint);shine=.12;
  }else if(kind==4.){
    float s=seam(W.x/.031,.10);
    k*=(.82+.20*cloudy(vec2(floor(W.x/.031)*3.7,W.y*1.7))+.08*cloudy(vec2(W.x*160.,W.y*7.)))*(1.-.62*s);
  }else if(kind==5.){
    n=normalize(cross(dFdx(L),dFdy(L)));if(dot(n,v)<0.)n=-n;
    float g=cloudy(L.xy*21.+L.zz*13.)*.55+cloudy(L.zy*57.+L.xx*31.)*.45;
    k*=.66+.50*g;relief=.36+.92*clamp(dot(n,normalize(vec3(-.42,.80,.30))),0.,1.);
    if(abs(F.z-3.)<.5)relief*=mix(.62,1.,show.y);
  }else if(kind==13.){
    // 灰をかぶせた浮彫り。頂点の法線に細かな凹凸を足し、上からの光で陰を付ける。
    vec2 q=vec2(L.z,L.y)*8.7+L.x*3.;
    float fade=1.-smoothstep(.02,.12,fwidth(L.z)+fwidth(L.y));
    vec2 bump=vec2(cloudy(q+vec2(.3,0.))-cloudy(q-vec2(.3,0.)),cloudy(q+vec2(0.,.3))-cloudy(q-vec2(0.,.3)))+.5*vec2(cloudy(q*3.1+vec2(.4,0.))-cloudy(q*3.1-vec2(.4,0.)),cloudy(q*3.1+vec2(0.,.4))-cloudy(q*3.1-vec2(0.,.4)));
    n=normalize(n-vec3(0.,bump.y,bump.x)*.42*fade);
    k*=.68+.18*cloudy(L.zy*2.6)+.16*cloudy(L.zy*23.);
    relief=(.30+.72*clamp(dot(n,normalize(vec3(-.55,.78,.34))),0.,1.))*mix(.60,1.,show.y);
  }else if(kind==6.){shine=.24;}
  else if(kind==8.){k*=.86+.28*cloudy(L.xz*150.+L.yy*90.);}
  else if(kind==9.){
    float r=length(W),a=atan(W.y,W.x);
    if(r>.985)discard;
    float slots=smoothstep(.28,.34,r)*(1.-smoothstep(.86,.92,r))*smoothstep(.20,.32,abs(fract(a*4.7746483)-.5));
    k=mix(vec3(.60,.62,.62),vec3(.05),slots);shine=.12;
  }else if(kind==10.){
    k*=.76+.30*cloudy(vec2(W.x*2.1+W.y*37.,W.y*3.))+.16*cloudy(vec2(W.x*9.,W.y*160.));shine=.07;
  }else if(kind==11.){relief=.62+.55*abs(n.y);k*=.8+.4*cloudy(L.xz*39.);}
  else if(kind==12.){
    // 磨いた灰色板。線状照明の揺れた映り込みを視線の反射方向から求める。
    vec3 r=reflect(-v,n);
    float up2=max(.04,r.y),t=(9.06-L.y)/up2,x=L.x+r.x*t+.09*sin(L.y*2.3+L.z*.9)+.05*sin(L.z*3.7);
    float s=fract((x-1.75)/.92+.5)-.5,line=exp(-s*s*150.)*step(1.2,x)*step(x,7.)*step(.05,r.y)*step(t,34.);
    float sheet=seam(L.z/1.5,.004)+seam(L.y/3.02,.003);
    k=k*(.62+.13*cloudy(vec2(L.z*.4,L.y*.3)))*(1.-.5*min(1.,sheet))+vec3(.78,.84,.90)*line*(.24+.5*pow(1.-abs(dot(n,v)),2.));
  }
  vec3 light=lit(L,n,F.z)*relief;
  vec3 c=k*light;
  if(shine>0.){
    vec3 h=normalize(v+vec3(.12,1.,.08));
    float f=pow(1.-clamp(dot(n,v),0.,1.),4.);
    c+=light*(shine*(pow(clamp(dot(n,h),0.,1.),38.)*.62+f*.55));
  }
  gl_FragColor=vec4(haze(c,P),1.);
}`
const printed=varying.replace(/varying[^;]+;/g,'')+air+common+`
uniform sampler2D map;
uniform vec4 slot;
void main(){
  if(P.y<captureFloor)discard;
  vec2 q=F.x>.5?slot.xy+W*slot.zw:W;
  vec4 t=texture2D(map,q);
  if(t.a<.36)discard;
  vec3 v=normalize(toHall(cameraPosition-P)),n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  vec3 c=F.y>.01?t.rgb*F.y*(.86+.14*abs(dot(n,v))):t.rgb*lit(L,n,F.z)*1.04;
  gl_FragColor=vec4(haze(c,P),1.);
}`
const cast=varying.replace(/varying[^;]+;/g,'')+air+common+`
uniform sampler2D map;
uniform float level,alive;
void main(){
  if(P.y<captureFloor)discard;
  vec3 c=texture2D(map,W).rgb*level;
  // 街の窓明かりだけが小さく瞬く
  c*=1.+alive*.13*sin(time*3.1+hash(floor(W*vec2(96.,150.)))*40.)*smoothstep(.62,.8,max(c.g,c.b))*step(.3,c.g-c.r);
  gl_FragColor=vec4(c,1.);
}`
const glassy=varying.replace(/varying[^;]+;/g,'')+air+common+`
void main(){
  if(P.y<captureFloor)discard;
  vec3 v=normalize(toHall(cameraPosition-P)),n=normalize(N);
  float f=pow(1.-abs(dot(n,v)),3.),wake=max(after,night);
  vec3 c=mix(vec3(.60,.67,.68),vec3(.13,.13,.12),wake)*(.5+.5*f);
  gl_FragColor=vec4(haze(c,P),.075+.42*f);
}`
const ray=varying+air+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  // 筒の軸を面の微分から求め、断面方向だけで縁を柔らげる。
  vec3 v=normalize(cameraPosition-P),axis=dFdx(P)*dFdy(U.x)-dFdy(P)*dFdx(U.x);
  axis/=max(.0000001,length(axis));
  vec3 across=v-axis*dot(v,axis);
  float bend=max(.02,length(across)),f=abs(dot(normalize(toolNormal),across/bend));
  // 薄い霧の中の光束。こちらへ向く光ほど霧を長く通り、明るく見える。
  float a=f*f*(.18+.82*f)*clamp(.34/bend,.34,1.)*mix(1.,.55,smoothstep(0.,1.,U.y))+.9*exp(-U.y*70.);
  gl_FragColor=vec4(min(vec3(1.),col*a)*.62,1.);
}`
const pool=varying+air+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  float r=length(U-.5)*2.;
  gl_FragColor=vec4(col*(1.25*smoothstep(.42,.30,r)+.42*exp(-r*r*5.)*smoothstep(1.,.7,r)),1.);
}`
const soap=varying+air+`
uniform float captureFloor;
void main(){
  if(P.y<captureFloor)discard;
  float f=1.-abs(dot(normalize(toolNormal),normalize(cameraPosition-P)));
  gl_FragColor=vec4(mix(vec3(.62,.68,.74),vec3(1.,1.03,1.08),f)*col,.42+.5*f*f);
}`

// 第1室。公式VRの抜粋（10〜86秒）で読んだ光の組・向き・色。記録のない場面は作らず、この抜粋を繰り返す。
// 壁灯は対面の壁へまっすぐ渡り、54〜60秒は上向きに振れる。|k|=3.5 の12灯は48秒の深紅だけ。
const sky=[.42,.62,.90],pearl=[.66,.71,.73],ice=[.40,.55,.66],jade=[.30,.90,.84],crimson=[.78,.20,.40],gold=[.90,.84,.18],violet=[.55,.12,.82],blue=[.36,.26,1.3],magenta=[.86,.17,.95],deep=[.14,.10,.95]
const tint=(k,s)=>[k[0]*s,k[1]*s,k[2]*s]
const many=[[.86,.86,.18],[.20,.48,.92],[.62,.12,.70],[.16,.80,.34],[.78,.42,.12],[.24,.16,.86],[.74,.10,.14]],warm=[[.46,.66,.92],[.88,.56,.16],[.24,.18,.88],[.70,.80,.20]]
// 市松の明るい面から逆算した、床に届く光。[始まる秒, 赤, 緑, 青]
const wash=[[10,.03,.05,.08],[20,.10,.12,.13],[28,.19,.22,.23],[32,.38,.45,.46],[36.6,.73,.81,.82],[39.5,.54,.53,.53],[44.4,.12,.38,.29],[48,.22,.40,.45],[52,.93,.88,.32],[55.6,.09,.05,.13],[57,.10,.06,.40],[59,.10,.10,.15],[60.6,.90,.97,1.],[72,.10,.08,.50],[80,.35,.42,.48],[84.4,.02,.02,.02]]
export function weave(t){
  // t は映像の秒。返値: 客席灯、床の光、天井灯の色と傾き、壁灯の色と上向きの勾配。
  const beat=Math.floor(t*2)
  const house=t<19.4?.86*(1-ease(18.8,19.4,t)*.12)*(t<19.8?1:0):t<20.4?.75*(1-ease(19.8,20.4,t)):t>84.2?.86*ease(84.2,85.2,t):0
  let i=wash.length-1
  while(i&&wash[i][0]>t)i--
  const q=i?ease(0,.45,t-wash[i][0]):1,from=wash[Math.max(0,i-1)],ground=[1,2,3].map(j=>from[j]+(wash[i][j]-from[j])*q)
  const top=(i,j)=>{
    if(t<20){
      const n=[[.5,.5,10],[.5,1.5,12.4],[-.5,1.5,13.2],[2.5,.5,16],[-.5,-1.5,17],[-2.5,2.5,18]].some(([a,b,s])=>a===i&&b===j&&t>=s&&t<s+5.4)
      return n?[sky]:null
    }
    const x=Math.abs(i),z=Math.abs(j)
    if(t>=28&&t<32)return x<2.6&&j===-2.5?[pearl]:null
    if(t>=32&&t<36.6)return Math.max(x,z)===2.5?[tint(pearl,ease(32,32.7,t))]:null
    if(t>=36.6&&t<39.5)return [tint(pearl,.55)]
    if(t>=39.5&&t<44.4)return Math.abs(i*7+j*13+beat*5)%4<2?[tint(pearl,.6)]:null
    if(t>=60.6&&t<72){
      const a=ease(60.6,63,t),p=t*.62+j*.55+i*.32
      return [tint(pearl,.86),a*.48*Math.sin(p),a*.44*Math.cos(p*.83+i)]
    }
    if(t>=72&&t<80){const on=(Math.abs(Math.round(i*3+j*5))+Math.floor(t*.8))%3===0;return on?[deep,.42*Math.sin(t*.7+j),.4*Math.cos(t*.61+i)]:null}
    if(t>=80&&t<84.4)return [tint(pearl,.30)]
    return null
  }
  const side=(row,k,wall,s)=>{
    const d=Math.abs(k),n=Math.round(k*3+row*5+(wall==='x'?11:0)+s*2)
    if(d>3)return t>=48&&t<52&&row<2?[tint(crimson,2.5),.23]:null
    if(t>=20&&t<28)return (t<24)===(wall==='x')&&d<1.6?[tint(ice,.62)]:null
    if(t>=36.6&&t<39.5)return (n*7&15)<12||d<1?[ice]:null
    if(t>=39.5&&t<44.4)return ((n*5+beat)&7)<3?[ice]:null
    if(t>=44.4&&t<52)return [jade]
    if(t>=52&&t<55.6)return d<1?[gold,.05]:d<2?[violet,.33]:[gold,.36]
    if(t>=55.6&&t<57)return [warm[(n&255)%4],.45]
    if(t>=57&&t<59)return d<2?[blue,.47]:[magenta,.47]
    if(t>=59&&t<60.6)return [many[(n&255)%7],.47]
    if(t>=80&&t<84.4)return [tint(sky,1.05)]
    return null
  }
  return {house,ground,top,side}
}

export function installHall({meshes,light,renderer,mobile}){
  const uniforms={show:wrap(new T.Vector4(1,1,1,0)),flood:wrap(V()),glow:wrap(V())}
  const own=[],textures=[]
  let live=true
  function material(fragment,options={},extra={}){
    return new T.ShaderMaterial({vertexShader:surfaceVertex,fragmentShader:fragment,uniforms:{...light.uniforms,...uniforms,...extra},side:T.DoubleSide,...options})
  }
  function place(mesh,name){
    mesh.name='C04 '+name
    mesh.userData={group:4}
    mesh.position.set(origin[0],0,origin[1]);mesh.rotation.y=Math.atan2(nx,nz)
    mesh.updateMatrixWorld(true)
    meshes.push(mesh);own.push(mesh)
    return mesh
  }
  const molds=[],form=(zone,draw)=>{const m=new Mold(zone),s=new Mold(zone);draw(m,s);molds.push(m);return [m,s]}
  const parts={front:form(0,canopy),lobby:form(1,vestibule),first:form(2,weaving),second:form(3,ruins),third:form(4,theatre),west:form(5,west)}
  const clear=new Mold(5);glazing(parts.west[0],clear)
  const atlas=signSheet(mobile);textures.push(atlas)
  const slot=wrap(new T.Vector4()),scenery={},sheets={}
  for(const [key,[m,s]] of Object.entries(parts)){
    scenery[key]=place(new T.Mesh(m.geometry(),material(surface)),{front:'待機場所と録音ブース',lobby:'前室',first:'第1室 織物',second:'第2室 命の再生',third:'第3室 同じ時間の中の旋律',west:'軒下・飲食・売場'}[key])
    if(s.p.length)sheets[key]=place(new T.Mesh(s.geometry(),material(printed,{},{map:wrap(atlas),slot})),{front:'待機場所の表示',second:'第2室の表示',west:'店と売場の表示'}[key]||key)
  }
  const windows=place(new T.Mesh(clear.geometry(),material(glassy,{transparent:true,depthWrite:false})),'ガラス')
  windows.renderOrder=3

  // 光束・床の光・泡は同形の実体をまとめて動かす。
  const {top,side}=lamps(),upward=V(0,1,0),glare={blending:T.AdditiveBlending,transparent:true,depthWrite:false}
  function crowd(geometry,count,fragment,name,options=glare){
    const mesh=new T.InstancedMesh(geometry,new T.ShaderMaterial({vertexShader:vert,fragmentShader:fragment,uniforms:{...light.uniforms},side:T.DoubleSide,...options}),count)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=4
    return place(mesh,name)
  }
  const tube=new T.CylinderGeometry(1,.62,1,mobile?9:14,1,true).translate(0,.5,0)
  const beams=crowd(tube,top.length+side.length,ray,'第1室の光束')
  const marks=crowd(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),top.length,pool,'第1室の床の光')
  const bubbles=crowd(new T.IcosahedronGeometry(1,mobile?1:2),mobile?42:84,soap,'第2室の泡',{transparent:true,depthWrite:false})
  const matrix=new T.Matrix4(),spin=new T.Quaternion(),scale=V(),aim=V(),hit=V(),tone=new T.Color()
  function perform(seconds){
    const t=10+((seconds%76)+76)%76,{house,ground,top:high,side:edge}=weave(t)
    let n=0,f=0
    // 縦の光と深紅は常に横から見えるので、霧での見え方の分だけ強める。
    const add=(p,dir,length,k,r)=>{
      spin.setFromUnitVectors(upward,dir);matrix.compose(p,spin,scale.set(r,length,r))
      beams.setMatrixAt(n,matrix);beams.setColorAt(n++,tone.setRGB(...k))
    }
    for(const {i,j,p} of top){
      const on=high(i,j);if(!on)continue
      const [k,a=0,b=0]=on
      aim.set(a,-1,b).normalize()
      const length=(p.y-.03)/-aim.y
      add(p,aim,length,tint(k,2.7),.128)
      hit.copy(p).addScaledVector(aim,length)
      if(Math.abs(hit.x-loom.x)>6.6||Math.abs(hit.z-loom.z)>9.2)continue
      spin.identity();matrix.compose(hit.setY(.034),spin,scale.set(.82,1,.82+.4*Math.hypot(a,b)))
      marks.setMatrixAt(f,matrix);marks.setColorAt(f++,tone.setRGB(...(t<20||t>=72&&t<80?k:[.92,.98,1])))
    }
    for(const {row,wall,s,k:slotAt,p} of side){
      const on=edge(row,slotAt,wall,s);if(!on)continue
      const [k,rise=0]=on,span=2*(wall==='x'?lanes.side:lanes.end)
      // 対面の灯体まで。上へ振った光は天井で止める。
      const run=rise?Math.min(span,(7.36-p.y)/rise):span
      wall==='x'?aim.set(-s,rise,0):aim.set(0,rise,-s)
      const l=aim.length();add(p,aim.divideScalar(l),run*l,k,.105)
    }
    beams.count=n;marks.count=f
    beams.instanceMatrix.needsUpdate=beams.instanceColor.needsUpdate=marks.instanceMatrix.needsUpdate=marks.instanceColor.needsUpdate=true
    uniforms.show.value.x=house
    uniforms.flood.value.set(...ground)
  }
  const seeds=dice(404),drops=Array.from({length:mobile?42:84},(_,i)=>({island:i%3,angle:seeds()*6.283,reach:.55+.62*seeds(),phase:seeds(),size:.035+.075*seeds()**1.7,sway:seeds()*6.283}))
  let wall,screens
  function breathe(seconds){
    // 98〜126秒の抜粋。明るい時間、装置が灯って泡が落ちる時間、再び明るい時間。
    const t=((seconds%30)+30)%30,dark=ease(6.4,8,t)*(1-ease(26,27.6,t)),glowing=ease(7.6,9.4,t)*(1-ease(25,26.6,t))
    uniforms.show.value.y=1-dark;uniforms.show.value.w=glowing
    let n=0
    if(glowing>.02)for(const d of drops){
      const age=((t-8)/9.5+d.phase)%1,y=5.6-5.45*(age+.10*Math.sin(age*3.1)),[x,z]=islands[d.island]
      if(y<.12||t<8+d.phase*3)continue
      const drift=.12*Math.sin(seconds*.9+d.sway)+.35*age*Math.sin(d.sway*1.7)
      const s=d.size*(1+.05*Math.sin(seconds*5+d.sway))*glowing
      spin.identity();matrix.compose(hit.set(x+Math.cos(d.angle)*(d.reach+drift),y,z+Math.sin(d.angle)*(d.reach+drift)),spin,scale.set(s,s*(1+.04*Math.cos(seconds*4+d.sway)),s))
      bubbles.setMatrixAt(n,matrix);bubbles.setColorAt(n++,tone.setRGB(.95,.97,1))
    }
    bubbles.count=n;bubbles.instanceMatrix.needsUpdate=bubbles.instanceColor.needsUpdate=true
    if(wall){
      const phase=dark>.5?1:0
      if(wall.phase!==phase){wall.phase=phase;wall.image.draw(!!phase)}
      wall.level.value=.34+.62*dark
    }
  }
  function openWall(){
    const image=projection(mobile),level=wrap(.4),m=new Mold(3)
    m.at(7.312,2.60,-37.54,Math.PI/2,m=>m.quad([-2.54,-1.6,0],[2.54,-1.6,0],[2.54,1.6,0],[-2.54,1.6,0],0xffffff,0,1))
    textures.push(image.texture)
    wall={image,level,phase:-1,mesh:place(new T.Mesh(m.geometry(),material(cast,glare,{map:wrap(image.texture),level,alive:wrap(0)})),'第2室の解説映像')}
    wall.mesh.renderOrder=2
    return wall.mesh
  }
  function openScreens(){
    const image=cinema(mobile),level=wrap(0),alive=wrap(0),m=new Mold(4),{x0,x1,z0}=stage,z1=-63.3,low=.42,high=7.22,w=(x1-x0)
    const face=(a,b,row)=>m.quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],high,b[1]],[a[0],high,a[1]],0xffffff,0,1,[.001,1-(row+1)/3+.001,.999,1-(row+1)/3+.001,.999,1-row/3-.001,.001,1-row/3-.001])
    face([x0+.03,z1],[x0+.03,z0+.03],0);face([x0+.03,z0+.03],[x1-.03,z0+.03],1);face([x1-.03,z0+.03],[x1-.03,z1],2)
    textures.push(image.texture)
    screens={image,level,alive,mesh:place(new T.Mesh(m.geometry(),material(cast,glare,{map:wrap(image.texture),level,alive})),'第3室の三面映像')}
    screens.mesh.renderOrder=2
    return screens.mesh
  }
  function project(seconds){
    const t=((seconds%84)+84)%84
    const i=t<14?0:t<54?1:t<67?2:3,start=[0,14,54,67][i],end=[14,54,67,84][i]
    if(screens.image.show(i)||true){
      const fade=ease(start,start+.9,t)*(1-ease(end-.7,end,t))
      screens.level.value=fade*[.9,1,1,1][i];screens.alive.value=i===1?1:0
      uniforms.glow.value.set(...[[.10,.11,.12],[.34,.44,.86],[.95,.62,.22],[.62,.52,.78]][i]).multiplyScalar(fade)
      uniforms.show.value.z=i===0?1-ease(12.6,14,t):ease(82.6,84,t)
    }
  }

  // 正面の外殻は常設物。入れる開口と透ける窓だけを読込中に抜き、離れるときに戻す。
  let opened=null
  function openShell(){
    let root=own[0].parent
    while(root&&root.parent)root=root.parent
    const house=root?.getObjectByName?.('韓国館'),shell=house?.children.find(m=>m.name==='架構・内壁・屋上')
    if(!shell?.geometry?.index?.array||!shell.geometry.attributes.position.array)return
    const g=shell.geometry,index=g.index.array,boxes=[
      [[23.29,-.02,-14.3],[25.43,2.42,-13.95]],
      [[3.4,-.02,-56.35],[5.3,2.36,-55.9]],
      [[1.24,-.02,-33.05],[7.1,3.2,-32.7]],
      [[3.6,.02,-14.0],[11.4,2.72,-1.9]],
      [[1.0,.02,-32.75],[1.34,3.0,-8.25]],
      [[1.3,.02,-8.45],[4.0,2.74,-8.15]],
      [[1.24,2.99,-32.75],[11.14,3.24,-2.4]]
    ]
    const {hidden,left}=subtract(g.attributes.position.array,index,boxes)
    const saved=hidden.map(i=>[i,index[i],index[i+1],index[i+2]])
    for(const i of hidden)index[i+1]=index[i+2]=index[i]
    g.index.needsUpdate=true
    let patch=null
    if(left.length){
      const p=new T.BufferGeometry()
      p.setAttribute('position',new T.BufferAttribute(left,3));p.setAttribute('uv',new T.BufferAttribute(new Float32Array(left.length/3*2),2));p.computeVertexNormals();p.computeBoundingSphere()
      patch=new T.Mesh(p,shell.material);patch.name='C04 開口まわりの外殻';house.add(patch);patch.updateMatrixWorld(true)
    }
    // 入口を横切る既存の腰桟と方立。同じ太さの枠を館内側で組み直している。
    const bars=[],position=V()
    for(const m of house.children){
      if(!m.isInstancedMesh)continue
      for(let i=0;i<m.count;i++){
        m.getMatrixAt(i,matrix);position.setFromMatrixPosition(matrix)
        const bar=Math.abs(position.y-.518)<.004&&Math.abs(position.x-23.38)<.01&&Math.abs(position.z+14.088)<.01
        const post=Math.abs(position.y-1.62)<.004&&Math.abs(position.z+14.072)<.01&&position.x>23&&position.x<25
        if(!bar&&!post)continue
        bars.push([m,i,matrix.clone()]);m.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));m.instanceMatrix.needsUpdate=true
      }
    }
    opened={g,index,saved,patch,bars}
  }
  function closeShell(){
    if(!opened)return
    const {g,index,saved,patch,bars}=opened
    for(const [i,a,b,c] of saved){index[i]=a;index[i+1]=b;index[i+2]=c}
    g.index.needsUpdate=true
    if(patch){patch.removeFromParent();patch.geometry.dispose()}
    for(const [m,i,value] of bars){m.setMatrixAt(i,value);m.instanceMatrix.needsUpdate=true}
    opened=null
  }

  let last=-1,tries=0,scope=''
  function update(camera,seconds){
    if(!live)return
    if(!opened&&own[0].parent&&tries<40){tries++;openShell()}
    const [x,z]=toLocal(camera.position.x,camera.position.z),y=camera.position.y
    const inside=x>-3&&x<30&&z<4&&z>-84&&y<9.4
    const within=(a,b,c,d)=>inside&&x>a&&x<b&&z>c&&z<d
    const hall1=within(7.2,20.85,-33.25,-14.3),hall2=within(7.2,17.2,-56.2,-33.25),hall3=within(1.2,19.6,-80.9,-56.2),lobbyIn=within(20.7,25.7,-17.1,-14.05)
    const passage=x<7.2&&!hall3,view=camera.matrixWorld.elements
    // 扉の向こうは、扉へ顔を向けている間だけ描く。
    const facing=(u,v)=>{
      const a=u-x,b=v-z,[c,d]=toLocal(origin[0]-view[8],origin[1]-view[10]),l=Math.hypot(a,b)
      return l<2.6||(a*c+b*d)/(l*Math.max(.05,Math.hypot(c,d)))>.12
    }
    const back=facing(8.62,-33.2),far=facing(9,-56.1),leave=facing(4.35,-56.1),entry=facing(20.9,-15.84)
    scenery.lobby.visible=lobbyIn||(hall1&&entry)||(!hall1&&!hall2&&!hall3&&z>-15.5&&x>12&&y<9)
    scenery.first.visible=hall1||(lobbyIn&&entry)||(hall2&&back)||(!hall2&&!hall3&&z>-14.6&&x>21&&entry)
    scenery.second.visible=hall2||(hall1&&back)||(hall3&&far)
    scenery.third.visible=hall3||(hall2&&far)||(passage&&inside&&z<-34&&leave)
    if(sheets.second)sheets.second.visible=scenery.second.visible
    beams.visible=marks.visible=scenery.first.visible
    bubbles.visible=scenery.second.visible
    const indoors=hall1||hall2||(hall3&&!leave)||lobbyIn
    scenery.west.visible=sheets.west.visible=windows.visible=!indoors
    scenery.front.visible=sheets.front.visible=!hall1&&!hall2&&!hall3&&(!lobbyIn||facing(24.4,-14.1))
    const now=Number.isFinite(seconds)?seconds:0,step=mobile?1/20:1/30
    const page=plates.pages[Math.floor((((now%50)+50)%50)/10)]
    slot.value.set((page[0]+.7)/2048,1-(page[1]+page[3]-.7)/sheetHeight,(page[2]-1.4)/2048,(page[3]-1.4)/sheetHeight)
    if(scenery.second.visible&&!wall){const mesh=openWall();own[0].parent?.add(mesh)}
    if(scenery.third.visible&&!screens){const mesh=openScreens();own[0].parent?.add(mesh)}
    if(wall)wall.mesh.visible=scenery.second.visible
    if(screens)screens.mesh.visible=scenery.third.visible
    // 同じ秒のまま別の室へ移っても、その室の光を必ず一度は組み直す。
    const seen=[scenery.first,scenery.second,scenery.third].map(m=>+m.visible).join('')
    if(scope===seen&&Math.abs(now-last)<step)return
    last=now;scope=seen
    if(scenery.first.visible)perform(now)
    if(scenery.second.visible)breathe(now)
    if(scenery.third.visible&&screens)project(now)
  }
  function dispose(){
    if(!live)return
    live=false;closeShell()
    // 実体ごとの行列と色は形状の解放だけでは残るため、先に手放す。
    for(const m of [beams,marks,bubbles])m.dispose()
    for(const t of textures)t.dispose()
    own.length=0
  }
  return {floor,update,dispose}
}

// 通行面。壁芯ではなく仕上げ面から人の半幅を引いた範囲と、置かれた物の足元。
const rooms=[
  // 側面の織地の下に通れる場所がある。歩道と庇下の間に幅2cmの通行不可帯を残さない。
  [0,27.05,-13.86,-.32,.017],[23.48,25.24,-14.95,-13.8,.02],[21.14,25.3,-16.86,-14.74,.022],[20.4,21.3,-16.6,-15.08,.022],
  [7.52,20.53,-32.88,-14.62,.02],[7.95,9.3,-33.8,-32.7,.02],[7.52,16.88,-55.78,-33.6,.02],[8.45,9.55,-56.75,-55.6,.02],
  [1.57,19.28,-80.42,-56.55,.02],[3.66,5.04,-56.7,-55.9,.02],[.05,6.9,-55.9,-33.1,.02],[3.42,4.98,-33.3,-32.6,.02],
  [1.42,6.85,-32.7,-8.55,.03],[4.05,10.9,-13.85,-5.4,.032],[3.55,4.3,-7.05,-5.92,.025]
]
const boxes=[]
const circles=[]
const block=(x,z,w,d,m=.2)=>boxes.push([x-w/2-m,x+w/2+m,z-d/2-m,z+d/2+m])
const post=(x,z,r)=>circles.push([x,z,(r+.17)**2])
const fence=(points,m=.13)=>{for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i];if(Math.hypot(c-a,d-b)<3.4)segments.push([a,b,c-a,d-b,m*m])};points.forEach(p=>post(...p,.05))}
const segments=[]
// 正面の盤と内側の横長画面、柱、録音ブース、自立物
block(18.02,-2.75,15.3,.6);for(const x of [1.48,4.5])post(x,-2.45,.12);for(const x of [1.48,4.5,7.5,10.5,13.5,16.5,19.5,22.5,25.5])post(x,-1.05,.1)
for(const z of [-5.45,-8.47,-11.5]){post(25.42,z,.12);if(z<-8)post(1.5,z,.12)}
for(const x of [12.30,14.285,16.27,18.25,20.24]){block(x,-13.95,1.34,.42,.12);for(const s of [-1,1])block(x+s*.63,-13.5,.09,1.2,.1)}
block(11.98,-7.9,.72,1.96);block(22.05,-13.68,.92,.3);post(21.42,-13.35,.14);block(23.05,-4.87,1.1,.9)
fence([[12.5,-10.55],[14.3,-10.52],[16.1,-10.53],[17.9,-10.5],[19.7,-10.51],[21.47,-10.52],[21.57,-11.53],[21.8,-12.55]]);fence([[13.4,-7.15],[15.3,-7.12],[17.2,-7.14],[19.0,-7.12],[20.8,-7.13]]);fence([[17,-11.86],[18.7,-11.8]])
block(23.31,-13.53,.04,1.06,.12);block(25.4,-13.53,.04,1.06,.12)
// 第1室
for(const z of [-16.73,-14.95])block(20.28,z,.9,.05,.13)
fence([-5,-3,-1,1,3.1].map(z=>[loom.x-4.96,loom.z+z]));fence([-5.7,-3.6,-1.6,.4,2.5,4.6].map(z=>[loom.x+4.96,loom.z+z]));fence([-2.8,-.55,1.75].map(x=>[loom.x+x,loom.z+7]));fence([-2.8,-.25,2.3].map(x=>[loom.x+x,loom.z-7]))
block(loom.x+5.85,loom.z,.7,1.63);block(loom.x-6.45,loom.z,.55,14,.1);block(loom.x+6.45,loom.z-.6,.55,13,.1);block(loom.x,loom.z+9,9,.55,.1);block(loom.x+.9,loom.z-9,9.4,.55,.1)
// 第2室・第3室
for(const [x,z] of [[7.76,-33.85],[9.49,-33.85],[8.26,-55.6],[9.74,-55.6],[8.26,-56.8],[9.74,-56.8],[3.46,-56.9],[5.24,-56.9]])block(x,z,.05,.86,.1)
for(let i=0;i<9;i++)block(12.75+i*.76,-56.8,.44,.55,.12);for(let i=0;i<3;i++)block(6+i*.62,-56.78,.44,.55,.1);block(2.55,-56.8,.44,.55,.1);block(4.75,-76.05,1.55,.62)
// 軒下、飲食、売場
for(let z=-35.5;z>-55;z-=3.02)post(1.55,z,.12)
for(const [x,z] of terrace){post(x,z,.55);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;post(x+.78*Math.sin(a),z+.78*Math.cos(a),.24)}}
block(6.3,-51.6,.76,1.36);post(6.35,-31.05,.86);post(7.05,-27.9,1.2);block(6.62,-22.6,.88,4.3);block(6.62,-17.6,.88,2.8);block(3.0,-31.35,.92,.18)
for(const [x,z] of tables)block(x,z,1.12,1.5,.13)
block(7.4,-10.95,1.05,3.7,.12);block(8.05,-6.55,1.95,1.05,.14);block(8.95,-12.1,.62,1.15,.15);block(5.35,-8.75,1.7,.82,.15);block(3.99,-8.62,.1,2.04,.15);post(4.6,-7.45,.1);post(4.62,-5.55,.1);block(10.85,-9.8,.6,8.4,.08)
// 売場の弧の外形。外側は軒下、内側は棚の前まで。
const oval=(x,z,a,b)=>z>-5.4&&((x-7.53)/a)**2+((z+5.4)/b)**2<1
export function floor(x,z,eye){
  if(!(eye>-.4&&eye<4.6))return
  const [u,v]=toLocal(x,z)
  if(u<0||u>27.05||v>-.02||v<-82.05)return
  let level=false
  if(oval(u,v,2.72,2.3))level=.032
  else for(const [a,b,c,d,h] of rooms)if(u>=a&&u<=b&&v>=c&&v<=d){
    // 正面の広い軒下から、売場・前室・飲食棟の外壁に食い込む分を除く。
    if(h===.017&&(oval(u,v,3.86,3.36)||u<11.38&&u>3.68&&v<-5.3||u<3.95&&v<-8.12||u>.98&&u<1.5&&v<-5.3))continue
    level=h;break
  }
  if(level===false)return false
  // 側面の織地は、裾が頭上にある弧の区間だけくぐれる。
  if(u<.36&&!(v>-9.55&&v<-2.95||v>-39.6&&v<-31.4))return false
  if(u>26.68&&!(v>-9.5&&v<-2.95))return false
  for(const [a,b,c,d] of boxes)if(u>a&&u<b&&v>c&&v<d)return false
  for(const [a,b,r] of circles)if((u-a)**2+(v-b)**2<r)return false
  for(const [a,b,w,d,r] of segments){const t=clamp(((u-a)*w+(v-b)*d)/(w*w+d*d));if((u-a-t*w)**2+(v-b-t*d)**2<r)return false}
  for(const [a,b,rx,rz,turn] of islands){
    const s=u-a,t=v-b,c=Math.cos(turn),q=Math.sin(turn),p=(s*c-t*q)/(rx+.22),w=(s*q+t*c)/(rz+.22)
    if(p*p+w*w<1)return false
  }
  return level
}
// 親の館内案内に渡す地点。位置と注視点は館の座標から同じ式で求める。
export const visitPoints=[
  ['待機場所・録音ブース',[23.6,-8.6],[17.2,-13.6],1.35,48],['館の入口・前室',[24.4,-12.4],[23.4,-17],1.45,50],
  ['第1室　織物',[14.0,-29.2],[14.2,-15],2.6,60],['第1室から第2室へ',[11.6,-29.6],[8.4,-35.4],1.5,50],
  ['第2室　荒廃した都市から、命の再生へ',[9.3,-35.4],[14.6,-49],1.9,56],['第2室　吐息の装置',[11.9,-40.6],[8.8,-45.2],.9,48],
  ['第3室　同じ時間の中の旋律',[10.4,-62.0],[10.4,-80],2.9,58],['第3室の退館口',[7.0,-61.4],[4.2,-56.2],1.4,50],
  ['軒下の客席と店先',[3.1,-45.8],[4.2,-33],1.6,48],['Kレストラン',[4.6,-31.7],[3.6,-20],1.4,50],['ギフトショップ',[9.4,-4.9],[8.6,-14],1.35,52],['退館口・正面左',[2.6,-4.6],[4.6,-7.4],1.5,50]
].map(([name,p,t,h,fov])=>{const [a,b]=toWorld(...p),[c,d]=toWorld(...t),r=v=>+v.toFixed(3);return {name,p:[r(a),r((floor(a,b,1.67)||.02)+1.67),r(b)],t:[r(c),h,r(d)],fov}})
