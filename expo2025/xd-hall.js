// 検品110、大阪ヘルスケアパビリオン XD HALL。
// MLIT 06OC95890C/91C、ヒビノの竣工写真、2025年3月23日の内覧写真。
// 2方向の段境を横の刻みに換算。木目調と反射する板の交互の幅。芯材の推定はしない。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const bands=[
 [-20,127],
 [-20,0,2,5,10,25,30,48,50,60,62,75,80,93,95,108,110,118,120,123,125,127],
 [-20,-18,-16,-14,-12,0,5,8,10,15,20,53,55,60,62,65,67,85,90,93,95,100,103,110,112,115,118,125],
 [-20,5,7,13,15,18,20,30,45,48,50,55,57,60,62,65,70,73,83,88,95,100,105,113,115,127],
 [-14,-11,-9,-6,-4,0,2,5,17,20,22,25,32,38,40,43,45,50,55,58,65,68,70,73,75,78,83,90,95,108,110,113,125,127],
 [-20,-16,-7,-4,0,3,12,15,22,28,30,35,47,50,52,55,57,60,65,68,80,83,85,88,93,95,100,105,113,118],
 [-16,-13,-5,43,65,68,72,75,77,80,82,85,107,110],
 [-13,-10,5,8,29,32,45,48,55,58,74,77,87,90,105,108]
]
const faceName='XD HALL 正面の八段と二つの庇'
export function xdHall(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-1-0')
 if(!base||meshes.some(m=>m.name===faceName))return
 const {attributes:{position,venue},index}=base.geometry
 // 同じ大区画の別棟で後から開口を増設しても、下の26面の検査を維持する。
 if(!index||index.count<807*3||!venue)return
 const cx=321.9848,cz=-248.143,C=.957962,S=.286896
 const I=index.array
 // 同じ棟群には関西館と大阪館の運営施設もある。正面と地面に降りた庇だけを選別。
 for(let j=781*3;j<807*3;j++){
  const i=I[j],x=position.getX(i)-cx,z=position.getZ(i)-cz
  const u=x*C+z*S,d=z*C-x*S
  if(venue.getX(i)!==94||u<-.002||u>16.602||d<-.002||d>(j<791*3?.002:2.167))return
 }
 const P=[],B=[],A=[],J=[]
 function add([x,y,z],rgb,layer=0,k=0){
  P.push(cx+x*C-z*S,y,cz+x*S+z*C)
  A.push(layer,k)
  B.push((rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255)
 }
 function plane(a,b,c,d,col,kind=0,k=0){
  const i=P.length/3
  add(a,col,kind,k);add(b,col,kind,k);add(c,col,kind,k);add(d,col,kind,k)
  J.push(i,i+1,i+2,i,i+2,i+3)
 }
 function panel(a,b,l,h,d,rgb,kind=0,k=0){
  plane([a,l,d],[b,l,d],[b,h,d],[a,h,d],rgb,kind,k)
 }
 function box(a,b,l,h,d,e,rgb,kind=0,k=0){
  panel(a,b,l,h,e,rgb,kind,k)
  panel(b,a,l,h,d,rgb,kind,k)
  plane([a,l,d],[a,l,e],[a,h,e],[a,h,d],rgb,kind,k)
  plane([b,l,e],[b,l,d],[b,h,d],[b,h,e],rgb,kind,k)
  plane([a,l,d],[b,l,d],[b,l,e],[a,l,e],rgb,kind,k)
  plane([a,h,e],[b,h,e],[b,h,d],[a,h,d],rgb,kind,k)
 }
 const silver=0xadb3b9,chrome=0x858a95,black=0x15141a
 function bar(u,v,w,col=silver,kind=3){
  const d=new T.Vector3().subVectors(new T.Vector3(...v),new T.Vector3(...u)).normalize()
  const a=new T.Vector3().crossVectors(d,Math.abs(d.z)<.85?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize()
  const b=new T.Vector3().crossVectors(d,a)
  const ring=u=>[0,1,2,3,4,5].map(i=>new T.Vector3(...u).addScaledVector(a,w*Math.cos(i*Math.PI/3)).addScaledVector(b,w*Math.sin(i*Math.PI/3)).toArray())
  const s=ring(u),t=ring(v)
  for(let i=0;i<6;i++){const j=(i+1)%6;plane(s[i],s[j],t[j],t[i],col,kind)}
 }
 // 正面は下側の左隅が低く、頂部の幅は約16.22m。
 panel(.3742,16.5955,-.022,11.485,-.003,0x27242a)
 panel(.002,.3742,-.022,9.869,-.003,0x383338)
 plane([.002,9.869,-.003],[.3742,9.869,-.003],[.3742,9.898,-.003],[.002,9.870,-.003],0x403c37)
 for(let j=0;j<8;j++){
  const hi=11.474-j*1.127,lo=hi-1.127,q=bands[j],min=j>1?.002:.3742
  const edges=[0,...q.map(v=>2.812+v*.1085),16.5955]
  // 端の明るい板は出隅まで回る。
  if(q[0]===-20)edges[1]=min
  if(q[q.length-1]===127)edges[edges.length-2]=16.5955
  for(let i=1;i<edges.length;i++){
   const a=Math.max(min,edges[i-1]),b=Math.min(16.5955,edges[i])
   if(b-a<.004)continue
   const strip=i%2===0
   const k=((j*317+i*137+13)%101)*.01
   panel(a+.002,b-.002,lo+.002,hi-.002,strip?.009:.004,strip?0xe6b579:0x626376,strip?1:2,k)
  }
 }
 panel(.002,.3742,9.220,9.869,.001,0x85796c,3)
 box(.357,16.615,11.393,11.495,-.041,.053,0x9f7f59,3)
 panel(.361,16.609,11.366,11.407,.023,0x584335)
 // 開閉方向は未確認。撮影時の閉面と目地を壁の実測線に置く。
 panel(.002,16.596,-.021,2.458,.0005,0x242022)
 const s=[.006,.406,1.286,2.185,3.114,4.01,4.938,5.824,6.728,7.651,8.55,9.435,10.258,11.49,12.718,13.921,15.112,16.354,16.592]
 for(let j=1;j<s.length;j++){
  const a=s[j-1],b=s[j]
  panel(a+.006,b-.006,.036,2.449,.012,j<13?0x564f52:0x85776e,4,j*.093)
 }
 box(.003,16.594,.004,.04,.012,.045,0x67636a,3)
 box(.417,10.217,2.315,2.438,-.008,1.412,0x868792,3)
 box(.405,10.219,2.304,2.446,1.39,1.439,0xc4c6cb,3)
 bar([.411,2.434,1.448],[10.201,2.434,1.448],.014)
 for(let j=0;j<6;j++)box(.46+j*1.932,.496+j*1.932,2.279,2.318,-.001,1.395,chrome,3)
 const post=[10.34,11.539,12.744,13.943,15.111,16.376]
 // 銀色の細い柱6本と水平方向に張り出す屋根。
 for(const u of post){
  box(u-.047,u+.047,-.017,2.548,2.098,2.196,silver,3)
  box(u-.068,u+.068,.004,.051,2.077,2.217,chrome,3)
  box(u-.041,u+.041,2.437,2.733,-.032,2.222,0xafb1b7,3)
 }
 box(10.202,16.493,2.4,2.515,2.126,2.224,silver,3)
 panel(10.209,16.467,2.502,2.752,2.144,0x2d3e43,3)
 for(let j=0;j<16;j++){
  const u=10.218+j*.415
  box(u-.009,u+.009,2.515,2.775,2.124,2.185,chrome,3)
 }
 box(10.188,16.532,2.743,2.908,-.018,2.225,0xb4b7bd,3)
 box(10.196,16.514,2.88,2.921,2.191,2.244,0xd2d2d0,3)
 // 展示名は文字のみ。手前のトラスの左右には管と脚の見通しがある。
 for(const x of [10.342,11.363,12.384,13.405]){
  for(const z of [3.46,3.755]){
   bar([x,.006,z],[x,1.711,z],.02)
   box(x-.048,x+.048,.002,.042,z-.055,z+.055,chrome,3)
  }
  for(const y of [.061,.878,1.695])bar([x,y,3.46],[x,y,3.755],.019)
 }
 for(const z of [3.46,3.755]){
  for(const y of [.06,.878,1.695])bar([10.307,y,z],[13.44,y,z],.019)
  for(const x of [10.342,11.363,12.384])for(const y of [.06,.878]){
   bar([x,y,z],[x+1.021,y+.817,z],.013)
   bar([x,y+.817,z+.014],[x+1.021,y,z+.014],.013)
  }
 }
 // 連続柵は点群の帯と正面の写真を照合した位置。端脚は路面に置く。
 for(const x of [.44,2.69,4.94,7.19,9.44,13.71]){
  const r=x+(x<9.4?2.17:x<11?.82:2.18),z=2.786
  for(const h of [.276,.922])bar([x+.071,h,z],[r-.071,h,z],.017,chrome)
  for(const u of [x+.121,r-.121])bar([u,.023,z-.208],[u,.023,z+.208],.022,chrome)
  for(const side of [-1,1]){
   const u=side===-1?x:r,t=u-.071*side
   bar([t,.026,z],[u,.282,z],.015,chrome)
   bar([u,.277,z],[u,.849,z],.017,chrome)
   bar([u,.846,z],[t,.922,z],.017,chrome)
  }
  if(x<9.44||x>11)for(let i=1;i<6;i++){
   const u=x+i*(r-x)/6
   bar([u,.277,z],[u,.922,z],.007,chrome)
  }
 }
 // 館名は正面の2方向から両端を較正し、抜き文字の内側と小口にも面を張る。
 const font={
  X:['0,0 22,0 50,35 77,0 100,0 61,50 99,100 77,100 50,66 24,100 1,100 39,50'],
  D:['0,0 47,0 64,2 79,9 90,20 97,34 99,50 97,66 90,80 79,91 64,98 47,100 0,100','20,16 20,84 45,84 60,82 71,75 78,63 80,50 78,37 71,25 60,18 45,16'],
  H:['0,0 18,0 18,42 82,42 82,0 100,0 100,100 82,100 82,58 18,58 18,100 0,100'],
  A:['0,0 21,0 30,23 71,23 80,0 100,0 60,100 40,100','36,39 50,78 65,39'],
  L:['0,0 100,0 100,16 24,16 24,100 0,100']
 }
 function sign(ch,a,b,low,high){
  const shape=font[ch].map(s=>s.split(' ').map(t=>{
   const [u,y]=t.split(',').map(Number)
   return new T.Vector2(a+(b-a)*u*.01,low+(high-low)*y*.01)
  }))
  const triangles=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1))
  const i=P.length/3
  for(const q of shape.flat())add([q.x,q.y,.091],black)
  for(const t of triangles)J.push(...t.map(v=>v+i))
  for(const ring of shape)for(let k=0;k<ring.length;k++){
   const a=ring[k],b=ring[(k+1)%ring.length]
   plane([a.x,a.y,.008],[b.x,b.y,.008],[b.x,b.y,.091],[a.x,a.y,.091],0x40352f)
  }
 }
 for(const [ch,l,h]of [['X',2.637,3.235],['D',3.357,3.959],['H',4.484,5.082],['A',5.212,5.878],['L',6.01,6.464],['L',6.609,7.089]])sign(ch,l,h,3.767,4.47)
 // 展示名の配置用の細い筆画。ゲームのロゴ、背景画、映像は使わない。
 const strokes={
  M:'0006336660',O:'010516566561501001',N:'00066066',S:'655616050413536261501001',T:'0666 3630',E:'66060060 0353',
  R:'00065665645303 3360',H:'0006 0363 6066',U:'060110506166',B:'00065665645303 5362615000',
  I:'0666 3630 0060',D:'00064664624000',G:'65561605011050616333'
 }
 function label(txt,y,h,w,color){
  let cur=11.87-(txt.length-.2)*w/2
  for(const ch of txt){
   for(const seg of (strokes[ch]||'').split(' ')){
    for(let i=2;i<seg.length;i+=2){
     const p=t=>[cur+w*.13*Number(seg[t]),y+h*Number(seg[t+1])/6,3.819]
     const A=p(i-2),B=p(i),a=B[0]-A[0],b=B[1]-A[1],d=.057*h/Math.hypot(a,b)
     if(!isFinite(d))continue
     plane([A[0]+b*d,A[1]-a*d,A[2]],[B[0]+b*d,B[1]-a*d,B[2]],[B[0]-b*d,B[1]+a*d,B[2]],[A[0]-b*d,A[1]+a*d,A[2]],color)
    }
   }
   cur+=w
  }
 }
 label('MONSTER HUNTER',1.431,.115,.148,0x263343)
 label('BRIDGE',1.021,.298,.329,0x123552)
 const g=new T.BufferGeometry()
 const attr=(key,a,size)=>g.setAttribute(key,new T.Float32BufferAttribute(a,size))
 attr('position',P,3);attr('uv',A,2);attr('color',B,3)
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,finish(light))
 m.name=faceName;m.userData.group=1
 for(let j=781*3;j<807*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 meshes.push(m)
}
function finish(light){
 return new T.ShaderMaterial({
  uniforms:{...light.uniforms},vertexColors:true,side:T.DoubleSide,vertexShader:vert,
  fragmentShader:varying+air+`
  float xdSeam(float p,float thick,float px){
   float d=abs(fract(p+.5)-.5);
   return (1.-smoothstep(thick-px,thick+px,d))*min(1.,thick/px)*sat(1.-px);
  }
  void main(){
   float x=dot(P.xz-vec2(321.9848,-248.143),vec2(.957962,.286896));
   float h=P.y, e=max(night,after), k=U.x;
   vec3 n=normalize(toolNormal),view=normalize(cameraPosition-P);
   if(dot(n,view)<0.)n=-n;
   float rough=.42;
   float dx=max(.0001,fwidth(x)),dh=max(.0001,fwidth(h));
   vec3 base=col;
   float spec=.038;
   float glass=0.;
   if(k>.5 && k<1.5){
    float band=(x-2.812)/.1085;
    float id=floor(band);
    float tone=fract(sin(id*47.315+floor((11.474-h)/1.127)*6.01)*2856.);
    float flow=x+.0013*sin(3.3*h+2.2*id)+.00051*sin(8.33*h+.1*id);
    float fine=.52*sin(flow*607.+tone*5.)+.32*sin(flow*1288.+.27*cos(h*8.))+.16*sin(h*3.+flow*1885.);
    float lines=xdSeam(band,.013,max(.001,dx/.1085));
    base*=.98+.038*U.y+.038*(tone-.5)+.024*fine*(1.-smoothstep(.001,.011,dx))-.16*lines;
    rough=.54;
   }else if(k>1.5){
    // 光沢は上部の反射板、管、下の建具を分ける。近景でのみ微細な歪みを解像。
    float plate=1.-step(2.5,k),pipe=step(2.5,k)*(1.-step(3.5,k));
    glass=step(3.5,k);
    float lane=(x-2.812)/.1085;
    float ripple=.018*sin(x*13.17+h*.51+U.y*23.)+.008*sin(h*24.61+.7*sin(x*12.1));
    vec2 warp=vec2(ripple,.015*sin(3.29*h+x*8.)+.006*sin(21.1*h+U.y));
    n=normalize(n+(1.-pipe)*vec3(warp.x*.957962,warp.y,warp.x*.286896));
    rough=.26*plate+.36*pipe+.39*glass;
    float seam=xdSeam(lane/5.,.004,dx/.5425);
    float joint=xdSeam((11.474-h)/1.127,.002,dh/1.127);
    base*=1.-plate*(.097*seam+.072*joint);
    spec=.53*plate+.46*pipe+.34*glass;
    base*=1.+(U.y-.54)*.091;
   }
   vec3 r=reflect(-view,n);
   float mu=sat(dot(n,view));
   float direct=sat(dot(sun,n));
   float edge=pow(1.-mu,5.);
   float f=spec+(1.-spec)*edge;
   float hole=1.-smoothstep(-.01,.065,h);
   float side=step(10.215,x);
   float shade=mix(1.,.58,(1.-smoothstep(1.8,2.64+side*.22,h))*(1.-smoothstep(4.,4.7,x)*.12));
   if(k>2.5&&k<3.5)shade=mix(.79,1.,sat(n.y));
   float ao=(1.-.39*hole)*shade;
   vec3 diffuse=base*(vec3(.703,.724,.768)+vec3(.379,.341,.268)*direct);
   // 屋根や向かいの壁に隠れる低い角度は建物側の落ち着いた色。
   vec3 env=atmosphere(normalize(vec3(r.x,max(.048,r.y),r.z)));
   float a=smoothstep(.114-rough*.33,.264+rough*.36,r.y);
   vec3 low=mix(vec3(.28,.254,.236),vec3(.153,.146,.161),smoothstep(-.36,.17,r.y));
   low=mix(low,vec3(.031,.034,.05),e);
   env=mix(low,env,a);
   float hot=pow(sat(dot(sun,r)),min(430.,2./pow(rough,4.)));
   vec3 highlight=vec3(1.,.90,.74)*hot*(1.-e)*(.41+spec*.67);
   vec3 ambient=mix(diffuse,base*vec3(.148,.139,.137),e);
   vec3 result=mix(ambient,env,f*(.93-.18*rough)) + highlight*(f+.064);
   // 会期映像の45.05秒。木目の上段は暗く、館名の背後の板が中央で白くなる。
   // 文字の表面、奥の戸、庇の外ではこの照射を足さない。
   if(k>.5&&k<2.5){
    float drop=sat((10.1-h)/5.4);
    float wash=exp(-.48*(h-4.15)*(h-4.15));
    float pool=exp(-dot(vec2((x-5.11)*.395,(h-4.145)*1.51),vec2((x-5.11)*.395,(h-4.145)*1.51)));
    vec3 board=base*vec3(.627,.65,.686)*(.962+.214*drop)+vec3(.04,.053,.071)*drop;
    board+=vec3(.054,.085,.141)*wash+vec3(.328,.465,.681)*pool;
    vec3 returned=vec3(.083,.079,.081)+drop*vec3(.053,.083,.098);
    returned+=env*.495+vec3(.188,.162,.148)*wash+vec3(.09,.121,.18)*pool;
    vec3 lit=k<1.5?board:returned;
    result=mix(result,lit,e);
   }else if(k>2.5){
    result+=e*base*mix(.37,.24,glass)*(.56+.44*sat(view.y+.6));
   }
   result*=ao;
   gl_FragColor=vec4(haze(result,P),1.);
  }`
 })
}
