import * as T from './lib/three.module.min.js'

// 766fT9x1AeI の観測コマ間。背景の地形は関数、動物・演者・樹木・建物は立体で描く。
const cuts=[1.74,3.43,4.79,6.80,8.81,12.14,15.52,19.53,22.19,24.92,29.48,30.93,34.88,36.96,39.64,40.32,42.25,44.32,47.02,49.68,51.69,52.99,69.77,83.18,85.8,88.56,89.88,93.16,95.21,97.26,98.59,101.29,103.26,104.3]
const terrain=`
uniform float seconds,progress;
uniform int cut;
varying vec2 V;
float hash(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.103,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){
 mat2 spin=mat2(1.66,1.27,-1.27,1.66);
 float n=.0;
 for(int i=0;i<6;i++){
   n+=noise(p)*exp2(-float(i)-1.);
   p=spin*p+14.53;
 }
 return n;
}
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
void main(){
 float t=progress;
 float x=V.x,y=V.y;
 vec2 p=vec2(x*2.53,y);
 vec2 q=p+vec2(.189*t,.064*t);
 vec3 sky=mix(vec3(.843,.851,.879),vec3(.173,.467,.708),y);
 vec3 sand=vec3(.833,.535,.307),brown=vec3(.421,.238,.131);
 vec3 hill=vec3(.313,.357,.194);
 vec3 land=vec3(.337,.416,.201);
 float n=fbm(q*4.);
 float g=noise(q*87.);
 float ridgeLight=clamp((dFdx(n)*1.39-dFdy(n)) * (1./max(.001,fwidth(q.x)))*.189,-.37,.41);
 float h=hash(floor(q*512.));
 vec3 rgb=vec3(0.);
 if(cut==5||cut==6){
   float shore=cut==5?.884-.266*t:.69+.032*t;
   float wave=fbm(vec2(q.x*7.,q.y*123.+seconds*2.1));
   vec3 lake=mix(vec3(.167,.273,.311),vec3(.809,.622,.497),clamp(y*1.096,0.,1.));
   lake+=.31*(wave-.419)+.286*smoothstep(.67,.91,wave);
   rgb=mix(lake,vec3(.864,.597,.564)+.15*n,smoothstep(shore,shore+.016,y));
 }else if(cut==2){
   float k=y+n*.17+g*.014-.07*t;
   float ridge=.924-.068*sq(q.x-1.38)+n*.113;
   vec3 strata=mix(vec3(.674,.221,.126),vec3(.978,.556,.366),smoothstep(.25,.7,n));
   strata=mix(strata,vec3(.786,.702,.552),smoothstep(.621,.649,k));
   strata=mix(strata,vec3(.386,.238,.161),smoothstep(.81,.861,k));
   float fold=fbm(q*vec2(31.,4.9)+n*.805);
   float foldLight=sat(.5+(dFdx(fold)-dFdy(fold))*.038/max(.001,fwidth(q.x)));
   strata*=.182+fold*.777+.059*sin(146.*k)+.156*g+.67*foldLight;
   rgb=y>ridge?vec3(.045,.477,.753):strata;
 }else if(cut==1||cut==3||cut==18||cut==19||cut==20){
   float d=fbm((q+vec2(.338*t,.016))*vec2(3.,2.1));
   float ridge=abs(fract(d*4.76)-.49);
   vec3 rock=mix(vec3(.352,.172,.129),vec3(.946,.598,.417),d+.128*g);
   if(cut>=18)rock=mix(vec3(.303,.245,.215),vec3(.921,.79,.724),n);
   float fluting=fbm(q*vec2(12.,3.)+d*1.7);
   float ridgeView=sat(.5+(dFdx(d)-dFdy(d))*.28/max(.001,fwidth(q.x)));
   rgb=rock*(.28+.52*fluting+.35*ridge+.135*h+.49*ridgeView+.32*ridgeLight);
   if(cut==19){
     float creek=abs(q.x-.367-.255*y+.061*n);
     rgb=mix(rgb,vec3(.806,.854,.857),1.-smoothstep(.012,.047,creek));
   }
   if(cut>=19)rgb=mix(rgb,hill,smoothstep(.677,.786,n+.15*g));
 }else if(cut==4||cut==7||cut==23||cut==24||cut==25){
   vec2 hillUV=q*vec2(36.,19.);
   float bushes=noise(hillUV*vec2(1.42,2.93))+.132*h+.216*g;
   rgb=mix(sand,brown,smoothstep(.874,1.1,bushes))*(.537+.63*n+.216*g+.34*ridgeLight);
   float road=abs(y-.513-.203*sin(q.x*1.5-.783)+.297*t-.014*g);
   if(cut==4)rgb=mix(rgb,sand+.12,1.-smoothstep(.021,.029,road));
   if(cut==7)rgb=mix(rgb,sky+.096,smoothstep(.743,.752,y+.16*sq(q.x-1.)-.178*n));
 }else if(cut==15||cut==16||cut==17){
   float horizon=cut==17?.616-.272*t:cut==16?.442-.138*t:.306-.031*t;
   vec2 uv=vec2(x-.51,1.)/max(.051,horizon-y);
   float dune=fbm(uv*vec2(.92,.88)+t*.47);
   vec3 desert=mix(vec3(.476,.241,.155),sand,smoothstep(.117,.615,dune));
   if(cut==16){
     dune=fbm(q*2.1);
     horizon+=.126*sin(4.23*q.x)+.046*dune;
     desert=mix(brown,sand+.08,smoothstep(.331,.534,dune));
   }
   float cloud=smoothstep(.58,.731,fbm(q*vec2(2.1,7.5)));
   rgb=mix(desert*(.924+.165*g),sky+cloud*.358,smoothstep(horizon-.013,horizon,y));
 }else{
   if(cut==11||cut==12||cut==13)land=vec3(.714,.515,.284);
   if(cut==21||cut==22||cut==0)hill=vec3(.492,.426,.397);
   if(cut==32)land=vec3(.512,.592,.265);
   float scroll=cut>=21?seconds*.161:t*.107;
   float a=q.x+scroll;
   float ridge=.531+.166*sin(a*3.675)+.357*fbm(vec2(a*1.86,1.04));
   float field=.351+.069*sin(a*3.511)+n*.11;
   if(cut==21||cut==22)ridge+=.223;
   vec3 ranges=hill*(.314+1.02*n+.51*fbm(q*vec2(6.,2.)+.975*n)+.132*g);
   vec3 pasture=land*(.581+.506*n+.303*g+.115*h);
   ranges*=.913+.79*ridgeLight;
   vec3 horizon=sky+.186;
   for(int i=1;i<=3;i++){
     float f=float(i);
     float extra=.529+f*.049+sin(a*2.9+f*5.39)*.067+fbm(vec2(a*2.64+f*.61,2.74))*.235;
     vec3 slopes=mix(vec3(.355,.359,.389),hill+.181,f*.18)*(1.+.335*ridgeLight);
     horizon=mix(horizon,slopes,1.-smoothstep(extra-.005,extra+.002,y));
   }
   rgb=mix(ranges,horizon,smoothstep(ridge-.003,ridge+.003,y));
   if(cut==11||cut==13||cut==32)field=1.17;
   if(cut==12)field=.237+.71*x+.131*n;
   if(cut==10)field=1.19;
   if(cut==9)field=.663+.132*sin(q.x*1.551-.8)+n*.045;
   if(cut==14)rgb=hill*(.245+n*.99);
   if(cut==0)rgb=mix(vec3(.575,.646,.731)*(.92+.161*g),vec3(.894,.798,.769),smoothstep(ridge-.01,ridge,y));
   if(cut==9||cut==10||cut==11){
     vec3 flower=cut==11?vec3(1.,.925,.42):vec3(.91,.129,.088);
     pasture=mix(pasture,flower,smoothstep(.84,.97,g+.198*h));
   }
   if(cut>=21&&cut<32){
     field=cut==21?.18:cut==22?-.03:.296;
     pasture=mix(vec3(.437,.291,.208),vec3(.981,.743,.561),g*.29+n*.462);
     if(cut==21)pasture=vec3(.766,.585,.549)*(.92+.17*g);
   }
   if(cut==31||cut==26||cut==28||cut==29){
     // 近景の柵の奥。カットが寄ると覆う木陰の割合が増す。
     float leaf=fbm(q*vec2(13.,23.)+vec2(seconds*.73,0.));
     float gap=smoothstep(.527,.753,leaf+.138*g);
     rgb=mix(vec3(.079,.063,.073),vec3(.44,.357,.238),gap)*(.472+.868*n);
     rgb+=vec3(.164,.108,.073)*smoothstep(.685,.861,leaf+.142*g);
     field=cut==31?-.01:cut==26?.178:.475;
     pasture*=.478+.378*step(.552,n)+.28*g;
   }
   if(cut==9)pasture=mix(pasture,vec3(.91,.761,.639),1.-smoothstep(.008,.017,abs(y-field+.049)));
   rgb=mix(rgb,pasture*(1.+ridgeLight*.25),smoothstep(-.003,.003,field-y));
 }
 gl_FragColor=vec4(clamp(rgb,0.,1.),1.);
}`

const V=(...a)=>new T.Vector3(...a)
const sin=Math.sin,cos=Math.cos
const rand=i=>{const v=sin(i*687.14+1.15)*4532.57;return v-Math.floor(v)}
const stone=0xcbb7ae,ink=0x241b1a,white=0xfff9ea,green=0x159547
// 鞍の下から首と頭を連ねる断面。左右方向が奥行き。先端からの視線でも球の継ぎ目を作らない。
function mount(){
 const cross=[
   [-1.073,1.315,-1.073,1.282,.018],
   [-1.025,1.489,-1.017,1.092,.153],
   [-.875,1.625,-.938,1.016,.257],
   [-.561,1.673,-.689,1.031,.318],
   [-.288,1.598,-.307,.969,.272],
   [-.082,1.571,.061,.929,.273],
   [.189,1.614,.35,.951,.301],
   [.423,1.704,.667,.978,.327],
   [.586,1.822,.804,1.129,.282],
   [.711,2.13,.902,1.519,.21],
   [.893,2.321,1.001,1.817,.148],
   [1.044,2.35,1.109,1.927,.146],
   [1.211,2.316,1.233,1.912,.149],
   [1.344,2.207,1.317,1.919,.111],
   [1.469,2.013,1.402,1.798,.105],
   [1.568,1.93,1.478,1.734,.119],
   [1.604,1.844,1.576,1.794,.041]
 ]
 const curve=k=>new T.CatmullRomCurve3(cross.map(v=>V(v[k],v[k+1],v[4])))
 const top=curve(0),bottom=curve(2)
 const geo=new T.BufferGeometry(),xyz=[],ix=[],rings=38,n=15
 for(let i=0;i<=rings;i++){
   const a=top.getPoint(i/rings),b=bottom.getPoint(i/rings)
   for(let j=0;j<n;j++){
     const rad=j*2*Math.PI/n,blend=.5+.5*cos(rad)
     xyz.push(b.x+(a.x-b.x)*blend,b.y+(a.y-b.y)*blend,(a.z+.42*(b.z-a.z))*sin(rad))
     if(i>0){
       const l=i*n+j,r=i*n+(j+1)%n
       ix.push(l-n,r,l,r,l-n,r-n)
     }
   }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(ix)
 geo.computeVertexNormals()
 return geo
}
function cypress(){
 // 不均一に張り出す枝と細かい葉群。外周だけを細分化する。
 const xyz=[],ix=[],n=21
 for(let i=0;i<=38;i++){
   const h=i/38
   for(let j=0;j<n;j++){
     const a=j*2*Math.PI/n+.058*sin(i*7.781+j)
     const r=(.178+.158*sin(3.68*h))*Math.pow(1.-h,.724)*(.718+.446*rand(i*13.571+j*8.311))
     xyz.push(r*cos(a),h+.045*rand(j*85+i)-.016,r*sin(a))
     if(i){
       const l=i*n+j,b=i*n+(j+1)%n
       ix.push(l-n,l,b,b,b-n,l-n)
     }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
function actors(scene){
 const paint=new T.ShaderMaterial({
   vertexShader:`
   varying vec3 dye;
   void main(){
     mat3 m=mat3(instanceMatrix);
     vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
     float lit=dot(n,normalize(vec3(-.47,.77,.38)));
     float rim=pow(1.-min(1.,abs(n.z)),2.);
     dye=instanceColor*(.69+.46*lit+.077*rim)+.123*pow(max(0.,dot(n,normalize(vec3(-.25,.37,.91)))),13.);
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
   varying vec3 dye;
   void main(){
     float rough=fract(sin(dot(floor(gl_FragCoord.xy),vec2(93.7,17.1)))*823.19);
     float cover=1.-smoothstep(.005,.088,dye.g-dye.r);
     float leaf=fract(sin(dot(floor(gl_FragCoord.xy*.381),vec2(34.1,63.71)))*3334.14);
     float light=1.+(1.-cover)*.461*(leaf-.5);
     gl_FragColor=vec4(dye*light*(1.+(.096*cover+.53*(1.-cover))*(rough-.5)),1.);
   }`})
 const obj=new T.Object3D(),c=new T.Color(),yAxis=V(0,1,0)
 function batch(geo,n){
   const b=new T.InstancedMesh(geo,paint,n)
   b.count=0;b.frustumCulled=false
   b.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(b);return b
 }
 const ball=batch(new T.SphereGeometry(1,10,7),1010),stick=batch(new T.CylinderGeometry(1,1,1,7),820)
 const cube=batch(new T.BoxGeometry(1,1,1),280),tree=batch(cypress(),28),equine=batch(mount(),20)
 const all=[ball,stick,cube,tree,equine]
 function add(mesh,color){
   const j=mesh.count++
   obj.updateMatrix()
   mesh.setMatrixAt(j,obj.matrix)
   c.setRGB(((color>>16)&255)/255,((color>>8)&255)/255,(color&255)/255)
   mesh.setColorAt(j,c)
 }
 function ell(x,y,z,w,h,d,color,angle=0,mesh=ball){
   obj.position.set(x,y,z);obj.rotation.set(0,0,angle);obj.scale.set(w,h,d)
   add(mesh,color)
 }
 function box(x,y,z,w,h,d,color,angle=0){ell(x,y,z,w,h,d,color,angle,cube)}
 function rod(a,b,w,color){
   const v=V(...b).sub(V(...a))
   obj.scale.set(w,v.length(),w)
   obj.position.fromArray(a).addScaledVector(v,.5)
   obj.quaternion.setFromUnitVectors(yAxis,v.normalize())
   add(stick,color)
 }
 function pine(x,y,h,z,i){
   rod([x,y,z],[x,y+h*.76,z],h*.021,0x594b34)
   ell(x,y+.087*h,z,h*.84,h*.988,h*.78,[0x1f402e,0x465736,0x234437,0x434f36,0x506345][i%5],.059*sin(8*i),tree)
   for(let j=0;j<18;j++){
     const a=j*2.4+rand(i),b=.13+.46*rand(j+4.5*i)
     ell(x+.122*h*cos(a),y+h*b,z+h*.11*sin(a),.059*h,.137*h,.042*h,j%2?0x334531:0x4b613e,-.45*cos(a))
   }
 }
 function horse(x,y,z,s,coat,phase,dir=1){
   const whiteHorse=coat===white
   const dark=whiteHorse?0x988579:coat===0xe5b080?0x864430:0x2c1b16
   const a=[x,y+.054*s*cos(phase*2),z]
   const angle=.022*sin(phase)
   const pt=(u,v,w=0)=>[a[0]+s*dir*(u*cos(angle)-v*sin(angle)),a[1]+s*(v*cos(angle)+u*sin(angle)),a[2]+w*s]
   const oval=(u,v,w,b,h,d,clr,ang=0)=>ell(...pt(u,v,w),s*b,s*h,s*d,clr,dir*ang)
   const link=(p,q,r,clr)=>rod(pt(...p),pt(...q),s*r,clr)
   obj.position.fromArray(a);obj.rotation.set(0,dir<0?Math.PI:0,angle)
   obj.scale.setScalar(s);add(equine,coat)
   for(let j=0;j<9;j++){
     const f=j/9
     oval(.589+.349*f,1.847+.517*(1.-(1.-f)**1.62),.062,.048,.112-.023*f,.084,dark,-.37-.74*f)
   }
   for(const side of [-1,1]){
     oval(1.044+.052*side,2.389,side*.069,.038,.136,.043,coat,-.228-.153*side)
     oval(1.207,2.188,side*.145,.034,.031,.015,ink)
     oval(1.522,1.863,side*.104,.029,.042,.013,dark,-.58)
     for(let front=0;front<=1;front++){
       const theta=phase+(front?0:2.668)+(side>0?1.172:0)
       const start=front?.533:-.718
       const lift=Math.max(0,sin(theta))
       const hip=[start,1.226,side*.151]
       const knee=[start+.393*cos(theta)+(front?.053:-.147),.612+.216*lift,side*.176]
       const ankle=[start+.806*cos(theta-.351)-.175*lift,.116+.428*lift-.054*cos(phase*2),side*.194]
       const hoof=[ankle[0]+.066,ankle[1]-.068,ankle[2]]
       oval((hip[0]*.733+knee[0]*.267),1.134,side*.149,front?.162:.211,front?.363:.412,.139,coat,Math.atan2(knee[0]-hip[0],hip[1]-knee[1]))
       link(hip,knee,.073,coat)
       oval((hip[0]+knee[0])*.5,(hip[1]+knee[1])*.5,side*.169,.099,.306,.082,coat,Math.atan2(knee[0]-hip[0],hip[1]-knee[1]))
       link(knee,ankle,.039,coat)
       link(ankle,hoof,.052,coat)
       oval(...knee,.069,.079,.063,coat)
       oval(...ankle,.051,.057,.048,coat)
       oval(...hoof,.079,.058,.056,dark,-.213)
     }
   }
   // 遠景の群れは従来の密度。近景のみ鼻梁の反射、鼻先の影、たてがみと流れる尾の細い束。
   if(s>1.2){
     oval(1.503,1.814,.031,.116,.092,.111,whiteHorse?0xb59c8a:0x60392c,-.572)
     oval(1.208,2.188,.151,.032,.029,.011,ink)
     oval(1.222,2.194,.163,.008,.008,.006,white)
     oval(1.476,1.863,.123,.035,.032,.007,dark,-.352)
     oval(1.511,1.805,.106,.051,.006,.008,ink,.261)
     oval(1.116,2.327,.071,.023,.061,.021,dark,-.316)
     for(let j=0;j<13;j++){
       const u=(j+.34)/13
       const h=1.87+.498*(1.-(1.-u)**1.62)
       const k=.589+.373*u
       link([k,h,.056],[k-.069-.063*sin(phase*.622+j),h-.143,.144],.012,dark)
     }
     for(let j=0;j<7;j++){
       const bundle=v=>[-.97-(.931+.146*sin(j*4))*v,1.478-.614*v+.116*sin(phase+4*v+j*.31)-.02*j*v,.043*sin(v*7+j)]
       for(let k=1;k<=7;k++)link(bundle((k-1)/7),bundle(k/7),.024-.0025*k,j%2?dark:0x422922)
     }
   }
   for(let j=0;j<6;j++){
     const A=j/6,B=(j+1)/6
     const tuft=v=>[-.985-.94*v,1.487-.638*v+.096*sin(phase+5*v),.059*sin(v*8)]
     link(tuft(A),tuft(B),.09-.058*A,dark)
     oval(...tuft(A),.137-.038*A,.073-.04*A,.089-.052*A,dark,.492-.252*cos(phase+5*A))
   }
 }
 function bird(x,y,z,s,flying,t,i){
   const pink=i%2?0xf38a80:0xffc1ab
   const p=(u,v)=>[x+u*s,y+v*s,z]
   ell(x,y,z,s*.43,s*.203,s*.197,pink,.18)
   if(flying){
     const dy=sin(t*8+i)*s*.866
     ell(x,y+dy*.5,z+.04,s*.129,s*.613,s*.05,pink,.6*cos(t*8+i))
     rod(p(-.29,0),p(-1.13,-.188),s*.017,ink)
   }else{
     for(let j=0;j<2;j++)rod(p(-.1+.19*j,-.11),p(-.12+.223*j,-.8),s*.025,0xb45542)
   }
   const h=flying?.14:.569+.202*sin(t*.82+i)
   rod(p(.267,.05),p(.521,.27),.043*s,pink)
   rod(p(.521,.27),p(.437,h),.041*s,pink)
   ell(...p(.465,h),s*.096,s*.075,s*.082,pink)
   rod(p(.5,h),p(.626,h-.053),.032*s,ink)
 }

 function performer(x,y,z,s,flag,t,hat){
   const pt=(a,b,c=0)=>[x+a*s,y+b*s,z+c*s]
   const leg=flag?.459:.29
   for(const k of [-1,1]){
     rod(pt(k*leg,.02),pt(k*.135,.749),s*.088,ink)
     ell(...pt(k*leg,.026),s*.143,s*.059,s*.119,ink)
     rod(pt(k*.106,1.188),pt(k*(flag?.785:.286),flag?1.254:1.627),s*.065,white)
     ell(...pt(k*(flag?.785:.286),flag?1.254:1.627),s*.066,s*.067,s*.063,0xb27c57)
   }
   ell(...pt(0,1.),s*.218,s*.334,s*.139,white)
   ell(...pt(0,.795,.068),s*.231,s*.062,s*.137,0xc2923d)
   ell(...pt(0,1.218,.06),s*.271,s*.091,s*.152,0x237043)
   ell(...pt(0,1.424),s*.133,s*.172,s*.131,0xae7c5d)
   ell(...pt(0,1.57,-.026),s*.196,s*.153,s*.174,hat?0xe6d6ae:0x312825)
   for(const k of [-1,1])ell(...pt(.046*k,1.434,.122),s*.012,s*.012,s*.009,ink)
   ell(...pt(0,1.397,.134),s*.016,s*.034,s*.021,0x955532)
   if(hat)for(let j=0;j<32;j++){
     const a=j*.19635
     ell(...pt(.171*sin(a),1.59+.136*cos(a),.059),s*.032,s*.036,s*.042,j%2?0xf7e8cb:0xd8c4a4)
   }
   if(!flag)return
   for(const k of [-1,1]){
     rod(pt(k*.787,.816),pt(k*.787,2.168),s*.013,stone)
     const stripWidth=.036
     for(let j=0;j<28;j++){
       const a=.776+stripWidth*(j+.5),wave=sin(.202*j-6.1*t)
       const dy=wave*.042*j/28
       const pos=pt(a*k,1.85+dy,.052*wave)
       box(...pos,.037*s,.639*s,.018*s,k<0?green:white)
       if(k===1){
         const r=Math.sqrt(Math.max(0,.177**2-(a-1.276)**2))
         if(r>0)box(pos[0],pos[1],pos[2]+s*.016,.037*s,2*r*s,.014*s,0xc91734)
       }else if(j>=2&&j<6)box(pos[0],pos[1],pos[2]+s*.016,.037*s,.636*s,.012*s,0xb7312b)
     }
   }
 }
 function architecture(f){
   const d=.562*f
   for(let i=0;i<7;i++){
     const x=i*1.829-5.49+d
     const h=1.507+rand(i)*.61
     box(x,h*.5,-3,1.704,h,.73,0xe7e2e2)
     for(let j=0;j<9;j++)box(x,h*(.086+j*.095),-2.58,1.51,.079,.054,0x607181)
   }
   const x=.414-.871*f,h=2.22+.144*f
   box(x,1.821,0,3.693,3.642,2.09,0x857777)
   for(let k=0;k<14;k++)box(x,(k+.5)*.247,1.077,3.67,.209,.083,0x4b4b58)
   for(let j=0;j<2;j++){
     for(let i=0;i<4;i++){
       const angle=i*Math.PI*.5+j*Math.PI*.25
       const w=2.87
       const dx=-Math.sin(angle)*w*.5,dy=Math.cos(angle)*w*.5
       box(x+dx,h+dy,1.26,w+.132,.241,.21,0xdbcab7,angle)
       for(let k=-6;k<=6;k++)
         box(x+dx+.226*k*cos(angle),h+dy+.226*k*sin(angle),1.394,.081,.079,.073,0x66514b,angle)
     }
   }
   box(x,.484,1.289,4.88,.956,1.23,0xd4c7bb)
   for(let j=0;j<3;j++)box(x,.12+j*.325,1.935,5.23,.123,.282,0x6c6266)
 }
 function draw(t,id,f){
   for(const m of all)m.count=0
   if(id===0)architecture(f)
   if(id===5||id===6){
     for(let i=0;i<133;i++){
       const y=.276+rand(i*5.29)*2.64
       bird(11*((rand(i+1.1)+.014*t)%1)-5.5,y,-y,(id===5?.127:.068)*(3.72-y),false,t,i)
     }
     if(id===6)for(let i=0;i<9;i++)bird(-6.2+f*12.-i*1.54,3.049+rand(i)*.932,1,.42,true,t,i)
   }
   if(id===9||id===10){
     for(let i=0;i<219;i++){
       const y=rand(i*2.43)*(id===9?1.57:3.7)-.121*f
       const x=10.67*rand(i+28)-5.3
       const s=id===9?.033:.089
       rod([x,y,-y],[x+.016,y+.126,-y],.008,0x324924)
       ell(x,y+.123,-y,s,s*.723,s*.614,0xd52a1e)
     }
   }
   if(id===11||id===13||id===23||id===24||id===25||id===32){
     const close=id===24||id===25
     const s=close?1.741:id===23?.291:.247
     const n=close?3:id===23?17:12
     for(let i=0;i<n;i++){
       const x=close?9.87*f-3.86-i*3.78:5.931*rand(i+11)-2.72+(f-.63)*(id===11?-3.682:1.567)
       const y=close?-.59+.481*i:rand(i*7.24+8.51)*1.53+1.01+x*.19+f*.192
       ell(x,y-.015,-y-.65,1.18*s,.12*s,s*.156,0x623921)
       horse(x,y,-y,s*(1+rand(i)*.31),[0x683a27,0x342927,0xc98a5c,0x522d21,0xe8cfa7][i%5],t*10.126+i*1.31,id===11?-1:1)
     }
   }
   if(id===12||id===13){
     const x=-1.46+f*1.217,y=id===12?1.453:1.798
     rod([x-.36,y,0],[x+.148,y+1.31,0],.067,0x443529)
     for(let i=0;i<28;i++){
       const dx=.967*rand(i+1)-.44,dy=.862*rand(i+9)
       rod([x,y+.82,0],[x+dx*2,y+1.17+dy,0],.019,0x473628)
       for(let j=0;j<8;j++)ell(x+dx*2+.49*rand(i*7+j)-.23,y+1.24+dy+rand(j+7*i)*.235,.187*rand(i*8+j),.214,.129,.158,[0x42472b,0x272e21,0x575732][(i+j)%3],.145,j===0&&i<12?tree:ball)
     }
   }
   if(id===21||id===22||id>=26&&id<=31){
     const moving=id===21||id===22
     const scroll=t*(moving?1.14:id===31?.752:id===30?-1.71:2.9)
     for(let i=0;i<24;i++){
       const x=((i*.716+scroll)%15)-7.5
       if(id===31)pine(x,-.614,2.212+rand(i+7)*2.721,-4+rand(i),i)
       else pine(x,.63,-.13+rand(i+7)*1.96+(moving?2.27:2.029),-4+rand(i),i)
     }
     if(id===27){
       box(1.178-f*2.48,2.82,-2,8.68,4.2,2.5,0xdbc2b7)
       for(let j=0;j<13;j++)box(-3.21+j*.685-f*2.48,2.82,-.678,.074,4.2,.327,0x7a4942)
       box(1.178-f*2.48,3.77,-.71,8.68,.25,.38,0x3d938e)
     }
     if(id===31){
       for(let j=0;j<3;j++)box(0,.28+1.219*j,-1.27,11,.171,.089,0xe9dce4,-.041)
       for(let i=0;i<4;i++)box((i*4.168+scroll)%16.672-8.336,1.545,-1.39,.129,3.251,.089,0xffecf3)
     }else if(id===26||id===28||id===29){
       const y=id===26?.764:1.94
       for(let j=0;j<3;j++)box(0,y+.628*j,-1.21,11,.142,.082,0xe1d8e4,.053)
       for(let i=0;i<6;i++)box((i*2.611+scroll)%15.666-7.833,y+.628,-1.35,.12,2.166,.065,white)
     }else if(id!==22){
       for(let j=0;j<(moving?1:4);j++)box(0,moving?1.052:.786+.396*j,-1.21,11,.072,.081,0xeee7ed)
       for(let i=0;i<9;i++)box((i*1.422+scroll)%12.798-6.399,moving?.794:1.253,-1.32,.065,moving?.584:1.736,.065,white)
     }
     if(moving){
       const x=id===21?-1.38+f*1.34:.28-.412*f
       const s=id===21?.535:1.614-.483*f
       const py=id===21?.201+.029*sin(t*8.36):1.275-1.25*f-4.84*s
       for(const k of [-1,1]){
         if(id===21){
           ell(x+k*.41,.176,-.761,1.31*s,.055,.038,0x885d51)
           horse(x+k*.41,py,k*.241,s,white,t*9.18+k*.637)
           ell(x+k*.41,py+1.568*s,k*.241+.148,s*.586,.098,.231,green)
         }
         performer(x+k*.417,py+s*1.353,k*.251,.917*s,false,t,true)
         performer(x+k*.41,py+s*2.916,k*.185,1.047*s,false,t,false)
       }
       performer(x,py+s*4.594,.15,s,true,t,true)
       for(let i=0;i<47;i++)ell(4.96-.684*rand(i),rand(4.27*i)*4,1,.048+rand(i+4)*.14,.186,.116,i%2?0xb42921:0xde4a2d)
     }else{
       // 766fT9x1AeI 89.56〜102.91 秒。馬の進行方向と柵の移動を分け、
       // 寄りで画面外へ切れるのは蹄側。最後の栗毛の頭を上端で切らない。
       // 表示面の右端は横へ回り込み、平面上の x 3.5 以降は正面からほぼ隠れる。
       // 記録102.27秒で鼻先を x 1.8 付近に保ち、縦画面で耳・目を外さない。
       const s=id===30?1.237+.157*f:id===31?1.713+.163*f:id===26?1.14:1.627
       const x=id===26?-3.89+.324*sin(f*4.32):id===27?3.746+f*1.34:id===28?7.362-4.746*f:
         id===29?2.616-4.883*f:id===30?-1.38+2.416*f:-1.393+.194*f
       const y=id===31?3.674-2.523*s:id===29?-.455:id===30?.342-.351*f:.158
       if(y>-.042)ell(x,y-.016,-.53,1.31*s,.047,.043,0x67483b)
       horse(x,y,0,s,id===26?0x492d24:id===30?0xe4ab7f:id===31?0xbe693a:0xa15d37,t*8.56,id===26||id===28||id===29?-1:1)
     }
   }
   for(const m of all){
     m.visible=!!m.count
     if(m.count){
       m.instanceMatrix.needsUpdate=true
       m.instanceColor.needsUpdate=true
     }
   }
 }
 return draw
}
export function steppe(renderer,mobile){
 const screen=new T.WebGLRenderTarget(mobile?448:828,mobile?176:324)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5.08,5.08,4.,0,.1,40)
 cam.position.set(0,0,12)
 const uniforms={seconds:{value:0},progress:{value:0},cut:{value:0}}
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
   vertexShader:'varying vec2 V;void main(){V=uv;gl_Position=vec4(position.xy,.999,1.);}',
   fragmentShader:terrain,depthWrite:false}))
 bg.frustumCulled=false;bg.renderOrder=-100
 scene.add(bg)
 const draw=actors(scene)
 return {texture:screen.texture,draw(t){
   const id=Math.max(0,cuts.findIndex(a=>a>t)-1)
   const f=(t-cuts[id])/(cuts[id+1]-cuts[id])
   uniforms.seconds.value=t;uniforms.progress.value=f;uniforms.cut.value=id
   draw(t,id,f)
   const save=renderer.getRenderTarget()
   try{
     renderer.setRenderTarget(screen)
     renderer.render(scene,cam)
   }finally{renderer.setRenderTarget(save)}
 }}
}
