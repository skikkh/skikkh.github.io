import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {air,shade} from './light.js'
import {turkmenVisit} from './turkmen-visit.js'
import {steppe} from './steppe.js'

// PLATEAU の59番タイルには北欧館とバーレーン館も含まれる。P35の範囲だけ退ける。
function replace(meshes,near){
  const spans=near?[['',342,165,89],['3-59-0',47712,14981,4579]]:[['',49,6,41],['2-2-0',1187,476,507]]
  const edits=[]
  for(const [label,total,start,count] of spans){
    const mesh=meshes.find(m=>m.userData.group===59&&m.userData.label===label)
    if(!mesh||mesh.geometry.index.count!==3*total)return false
    const index=mesh.geometry.index.array
    const out=new index.constructor(index.length-count*3)
    out.set(index.subarray(0,3*start))
    out.set(index.subarray(3*(start+count)),3*start)
    edits.push(()=>mesh.geometry.setIndex(new T.BufferAttribute(out,1)))
  }
  for(const edit of edits)edit()
  return true
}

const vertex=`
varying vec3 P,Q;
varying vec2 U;
flat out int kind;
attribute float finish;
void main(){
 Q=position;
 P=(modelMatrix*vec4(position,1.)).xyz;
 U=uv;
 kind=int(finish+.5);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const frag=air+shade+`
uniform float captureFloor,visit35;
uniform sampler2D grain,display;
uniform vec2 wipe;
varying vec3 P,Q;
varying vec2 U;
flat in int kind;
float square(float a){return a*a;}
float bar(float x,float w){
 float px=max(.0001,fwidth(x));
 return min(1.,w*2./px)*sat(.5+(w-abs(x))/px);
}
float pitch(float x){return abs(fract(x+.5)-.5);}
vec3 loom(vec2 u){
 // 交互に半ピッチずれる八角形の赤紋。上下の縁は紋が消えている間も残る。
 vec2 p=u*vec2(24.9,6.95);
 float border=min(u.y,1.-u.y);
 vec3 white=vec3(1.064,.977,.915);
 vec3 wine=vec3(.571,.027,.059);
 vec3 red=vec3(1.039,.098,.089);
 vec3 coal=vec3(.159,.043,.061);
 float px=max(length(fwidth(p)),.001);
 if(border<.114){
   vec2 s=vec2(p.x*1.94,border*8.79);
   float band=abs(s.y-.51);
   float core=pitch(s.x)+band*1.21;
   vec3 col=band<.31?white:wine;
   if(core<.372)col=red;
   if(core<.176)col=coal;
   if(core<.097)col=white;
   if(band>.361&&band<.46)col=mix(white,coal,step(.19,pitch(s.x*1.49)));
   return mix(col,vec3(.76,.32,.274),smoothstep(.18,.68,px));
 }
 float j=floor(p.y);
 p.x+=.5*mod(j,2.);
 vec2 st=fract(p)-.5;
 float scale=smoothstep(-.065,.055,(floor(p.x)-.5*mod(j,2.))/25.3-wipe.x)+1.-smoothstep(-.065,.055,(floor(p.x)-.5*mod(j,2.))/25.3-wipe.y);
 if(scale<.02)return white;
 vec2 q=abs(st)/scale;
 vec3 green=vec3(.086,.232,.147);
 float a=atan(q.y+.0001,q.x+.0001);
 float ring=max(max(q.x*1.061,q.y*1.24),(q.x+q.y)*.792);
 float spoke=abs(cos(a*6.));
 float bead=pitch(a*2.54648);
 float edge=ring-.021*spoke;
 vec3 dye=mix(wine,red,step(0.,st.x*st.y));
 vec3 pattern=edge<.462?dye:coal;
 if(edge<.407&&edge>.365)pattern=mix(green,white,step(.117,bead));
 if(edge<.336){
   pattern=mix(white,wine,step(.063,min(q.x,q.y)));
   if(abs(q.x-q.y)<.041)pattern=coal;
   if(abs(edge-.252)<.039&&bead<.222)pattern=white;
   if(q.x+q.y<.194)pattern=red;
   if(q.x+q.y<.074)pattern=white;
 }
 if(mod(j,2.)<.5){
   edge=1.124*(q.x+q.y)-.067*spoke;
   pattern=mix(wine,red,step(.027,bead));
   if(edge>.433)pattern=green;
   if(length(q)<.201&&bead<.209)pattern=white;
   if(length(q)<.103)pattern=wine;
 }
 vec3 col=mix(pattern,white,smoothstep(.494-.49*px,.494+.49*px,edge));
 return mix(col,mix(white,vec3(.891,.478,.423),scale),smoothstep(.17,.91,px));
}
vec3 leds(vec3 col,vec2 meter,float power){
 vec2 p=meter*114.;
 float px=max(fwidth(p.x),fwidth(p.y));
 float grid=smoothstep(.27,.492,length(fract(p)-.5))*(1.-smoothstep(.19,.99,px));
 float cabinet=max(bar(pitch(meter.x*2.),.0018),bar(pitch(meter.y*2.),.0018));
 return col*(.834+.135*power)*(1.-.48*grid-.139*cabinet)+vec3(.029,.033,.047)*(1.-power);
}
void main(){
 if(P.y<captureFloor)discard;
 float y=Q.y,u=U.x;
 // P35 の戸と可動部を近景で退避。P34やP36の面はこの材質を使わない。
 if(visit35>.5&&(kind==10||(kind==17&&(y<3.75||y>10.7))||(kind==18&&y>10.7)))discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 float power=max(night,smoothstep(.069,.93,after));
 vec3 col;
 if(kind==14||kind==15){
   vec2 meter=vec2(u/35.2,y);
   if(kind==15)col=loom(vec2((u-1051.)/1073.,(y-7.16)/3.63));
   else col=texture2D(display,vec2((u-1894.)/533.,(y-.066)/5.908)).rgb*1.087;
   // 白馬昼2と土庫2の昼夜。上段の地は日中は暗めの生成り、夜は赤い透過光。
   if(kind==15)col*=mix(vec3(.694,.591,.509),vec3(1.08,.659,.631),power);
   col=leds(col,meter,power);
   // 下段の曲面表示。低い角度からは発光面の間の暗い基材が目立つ。
   if(kind==14){
     float facing=clamp(abs(dot(n,eye)),0.,1.);
     col*=1.-.24*pow(1.-facing,2.);
   }
 }else{
   vec2 uv=kind==0?vec2(Q.x+.35*Q.z,y+.4*Q.z):vec2(u/35.2,y);
   vec3 grainy=texture2D(grain,uv*.273).rgb;
   float gloss=pow(sat(dot(sun,reflect(-eye,n))),31.);
   float vis=power>.99?0.:lightAt(P,n)*max(0.,dot(n,sun));
   vec3 direct=mix(vec3(.966,.921,.834),vec3(1.146,.636,.29),dusk);
   vec3 light=direct*vis+vec3(.557,.652,.768)*(.886+.142*n.y);
   vec3 ivory=vec3(.898,.885,.836);
   vec3 gold=vec3(.933,.731,.378);
   vec3 neon=vec3(1.041,1.369,1.506);
   vec3 warm=vec3(1.05,.729,.238);
   vec3 day=light*ivory+vec3(.145)+gloss*.131;
   vec3 lit=vec3(.164,.151,.152)+.054*n.y;
   float seam=max(bar(pitch((uv.x+.08)/1.24),.002),bar(pitch(y/1.22),.002));
   // 017_Turkmenistan・会期の航空写真。屋根の中央の半球と、生成りに金の交差弧。
   vec2 rear35=vec2(-Q.x-Q.z,Q.x-Q.z)*.70710678;
   vec2 cap35=rear35+vec2(5.456,.091);
   if(kind==0&&y>16.787&&length(cap35)<1.079){
     vec3 sphere=normalize(vec3(Q.x-3.793,y-16.446,Q.z-3.922));
     vec3 ns=vec3(.9545*sphere.x-.29822*sphere.z,sphere.y,.29822*sphere.x+.9545*sphere.z);
     day=vec3(.817,.221,.161)*(.69+.45*max(.0,dot(ns,sun)))+vec3(.45)*pow(sat(dot(reflect(-eye,ns),sun)),23.);
     lit=vec3(.195,.042,.028);
     seam=0.;
   }else if(kind==0&&y>15.94&&y<16.81&&n.y>.948&&n.y<.996){
     // 屋根の81枚の傾斜面は法線Yが.977〜.993で、赤い中心の基部まで0.836 m上る。
     // 高さだけで切ると中央が白く抜けるため、軒と平場とを傾斜で分ける。
     float r=length(cap35);
     float a=atan(cap35.y,cap35.x)*4.774648;
     float b=r*(.164+.042*r);
     float weave35=sat(bar(pitch(a+b),.026)+bar(pitch(a-b),.026));
     vec3 print35=mix(vec3(.982,.876,.712),vec3(.48,.302,.157),weave35*.489);
     print35*=.846+.089*grainy.r+.112*smoothstep(1.12,1.74,r);
     day=print35*(light*.708+.125);
     lit=print35*.153;
     seam*=.186;
   }else if(kind==0&&rear35.y>7.572&&rear35.x> -11.91&&abs(n.y)<.24){
     // 3-59-0の裏壁。点群に残る三角の白い立ち上がりと上の緑地。
     float x=rear35.x;
     float pane=step(7.17,y)*step(y,10.76);
     float green=pane*smoothstep(-8.55,-8.32,x-(10.7-y)*1.061)*(1.-smoothstep(12.93,13.17,x+(10.71-y)*.734));
     float cloth=max(pitch(x*.73+y*1.19),pitch(x*.73-y*1.19));
     vec3 brocade=mix(vec3(.538,.562,.263),vec3(.147,.336,.187),smoothstep(.31,.39,cloth));
     float sweep=5.739-abs(x-.53)*.412-.017*square(x-.53);
     float wood=step(sweep,y)*(1.-step(5.98,y))+step(7.18,y)*step(y,10.75)+step(12.19,y)*step(y,14.766);
     vec3 film=mix(ivory,vec3(.512,.377,.265)+vec3(.39,.4,.427)*bar(pitch(y/.389),.112),wood);
     film=mix(film,brocade,green);
     day=film*(light*.873+.107);lit=film*.149;
   }else if(kind==1||kind==2||kind==19){
     float horses=1.-smoothstep(2125.,2180.,u);
     float bottom=step(1879.,u)*(1.-smoothstep(6.,7.22,y))*smoothstep(5.83,6.04,y);
     float ornament=kind==1?step(1124.,u)*step(u,1688.)*exp(-square((y-11.39)*3.61))+
       step(1896.,u)*exp(-square((y-6.536)*3.56)):step(1660.,u)*exp(-square((y-15.556)*3.54));
     lit+=neon*ornament*min(1.,smoothstep(1122.,1163.,u)*(1.-smoothstep(1647.,1690.,u))+smoothstep(1890.,1921.,u)+smoothstep(15.,15.4,y))*(.161+.179*exp(-square(pitch((u-(y>15.?1670.:y>10.?1134.:1909.))/27.45)*4.)));
     lit+=vec3(.302,.085,.072)*horses*exp(-square((y-10.51)*1.66));
     lit+=vec3(.13,.061,.044)*horses*exp(-square((y-7.21)*2.83));
     lit+=vec3(.19,.201,.209)*bottom;
     if((kind==2&&y<14.917)||kind==19){
       day=light*vec3(.589,.385,.164)+.056;
       lit=vec3(.877,.719,.497)*(.619+.189*cos(19.82*(y-12.07)));
       if(y<10.84&&u>1940.)lit*=.773;
     }
     if(kind==1&&u<1093.){
       float f=step(7.18,y)*step(y,10.69)*smoothstep(122.,351.,u)*(1.-smoothstep(789.,951.,u))+
          step(y,5.93)*smoothstep(833.,976.,u);
       float weave=smoothstep(.316,.378,max(pitch(u/50.7+y/.776),pitch(u/50.7-y/.776)));
       vec3 brocade=mix(vec3(.664,.65,.36),vec3(.167,.364,.176),weave);
       float rails35=bar(pitch(y/.389),.112);
       float low35=step(y,5.979)+step(7.17,y)*step(y,10.76);
       day=mix(mix(day,(vec3(.494,.372,.296)+.362*rails35)*light,low35),brocade*light,f);
       lit=mix(lit*.481,brocade*.335,f);
     }
   }else if(kind==3){
     vec2 p=vec2(u/50.7,y/.776);
     float d=max(pitch(p.x+p.y),pitch(p.x-p.y));
     vec3 tile=mix(gold,vec3(.074,.557,.148),smoothstep(.351,.372,d));
     tile*=1.-.301*bar(d-.386,.011)-.172*bar(d-.479,.011);
     // 馬面と胸元の厚みに沿う影。下側は白い輪郭の照り返し。
     float muzzle=length(vec2((u-1593.)/49.5,(y-4.12)/1.351));
     float rim=exp(-square((muzzle-1.)*4.4));
     float neck=exp(-square((u-1431.+9.*(y-4.52))/29.1));
     tile*=1.-.277*rim-.188*neck;
     day=tile*(light+.195)+.082*gloss;
     lit=tile*(.151+.08*exp(-square((u-1552.)/121.))+.162*rim+.145*neck)+.01;
     seam=0.;
   }else if(kind==4){
     // 白いひだの谷側だけを落とす。縁の別材質5には適用しない。
     day*=1.-.161*smoothstep(.16,.91,-n.y);
     if(y>3.1&&u>1473.&&u<1644.)seam*=.46;
     lit=vec3(.144,.132,.138)+.041*n.y;
     lit+=vec3(.075,.068,.061)*exp(-square((y-2.79)*.716));
   }else if(kind==5||kind==6||kind==16){
     day=(kind==16?gold:ivory)*.974+.105*vis;
     lit=kind==16?warm*1.348:kind==6?neon*1.661:vec3(1.089,1.122,1.047);
     seam=0.;
   }else if(kind==7){
     lit=vec3(.113,.117,.12)+neon*(.059+.217*exp(-square((y-(u<2150.?14.16:13.56))*3.02)));
     seam=0.;
   }else if(kind==8){
     // 白馬昼1、8。浮き文字の前面は金属。背面の細い白色縁の発光とは分ける。
     vec3 ray35=reflect(-eye,n);
     float edge35=pow(1.-sat(dot(eye,n)),3.);
     vec3 reflection35=atmosphere(ray35);
     day=vec3(.273,.206,.121)*light+reflection35*(.16+.32*edge35)+gold*gloss*.38;
     lit=vec3(.067,.072,.079)+vec3(.191,.217,.232)*edge35+reflection35*.081;
   }else if(kind==9){
     lit=vec3(.103,.082,.079)+.025*n.y;
     seam=0.;
   }else if(kind==10||kind==18){
     vec3 r=reflect(-eye,n);
     float band=pow(1.-sat(dot(n,eye)),3.);
     day=vec3(.086,.083,.065)+atmosphere(r)*(.165+band*.36);
     float pane=step(2.76,y);
     float sheen=exp(-square((y-1.36)*1.16));
     lit=vec3(1.06,.803,.218)*(.722+.194*sheen+.045*cos(Q.x*6.75)+.165*grainy.r-.21*pane);
     if(kind==18)lit*=.762;
     lit+=vec3(.22,.164,.074)*bar(y-2.53,.037);
     lit*=1.-.45*bar(pitch(y/1.4),.01);
   }else if(kind==17){
     day=gold*light*.74;
     lit=vec3(.243,.17,.072);
   }else if(kind==11){
     day=(light+gloss*.62)*gold;
     lit=vec3(.391,.272,.119)+warm*(.301+.212*n.y);
   }else if(kind==13){
     day=vec3(.249,.216,.198)*light;
     lit=vec3(.098,.081,.068);
   }else{
     lit*=.547;
   }
   col=mix(day,lit,power)*(1.-.179*seam)*(.94+.123*grainy.g);
 }
 gl_FragColor=vec4(haze(col,P),1.);
}`

// 各組は上段で左から消し始め、消え終わり、描き始め、描き終わりを観測した時刻。
const transitions=[[8.47,10.48,11.14,13.15],[16.52,18.53,19.20,21.23],[35.15,37.30,37.85,39.99],[43.20,45.22,45.96,48.05],[62.04,64.08,64.75,66.76],[70.10,72.15,72.77,74.81],[88.89,90.87,91.57,93.51],[96.93,98.92,99.58,101.60]]
function wipeAt(t,v){
 for(const [a,b,c,d] of transitions)if(t>=a&&t<=d){
   return v.set(-.12+1.24*Math.min(1,(t-a)/(b-a)),-.12+1.24*Math.max(0,(t-c)/(d-c)))
 }
 return v.set(-.12,-.12)
}
export async function steed(renderer,scene,light,low,mobile){
 const inactive={split(){},update(){}}
 let raw
 try{raw=new Int16Array(await unpack('steed'))}
 catch(e){console.warn('P35を元の外観で表示します',e);return inactive}
 if(raw.length%18||!raw.length)return inactive
 const count=raw.length/6
 const position=new Float32Array(count*3),uv=new Float32Array(count*2),finish=new Uint8Array(count)
 for(let i=0;i<count;i++){
   const j=6*i
   position[3*i]=raw[j]*.001;position[3*i+1]=raw[j+1]*.001;position[3*i+2]=raw[j+2]*.001
   uv[i*2]=raw[j+3]*.125;uv[i*2+1]=raw[j+4]*.001
   finish[i]=raw[j+5]
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(position,3))
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 geo.setAttribute('finish',new T.BufferAttribute(finish,1))
 if(!replace(low,false))return inactive
 const show=steppe(renderer,mobile),wipe=new T.Vector2(-.12,-.12)
 const visit35={value:0},turkmen=turkmenVisit(scene,light,mobile,visit35)
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:frag,side:T.DoubleSide,
   uniforms:{...light.uniforms,visit35,wipe:{value:wipe},display:{value:show.texture}}})
 const outer=new T.Mesh(geo,mat)
 outer.name='P35　トルクメニスタン館'
 outer.position.set(89.41,0,174.56)
 outer.rotation.y=Math.atan2(-.29822,.95450)
 outer.updateMatrixWorld()
 scene.add(outer)
 const toWorld=(x,y,z)=>outer.localToWorld(new T.Vector3(x,y,z)).toArray()
 light.rig.line(toWorld(4.1,1.55,14.52),toWorld(8.14,1.55,12.06),[2.39,1.608,.297],6.17,1.1,0,[.251,-.246,.931])
 light.rig.line(toWorld(-3,1.32,20.31),toWorld(1.61,1.32,18.13),[1.182,1.246,1.17],4.83,.778,0,[.119,-.29,.94])
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 const region=new T.Sphere(new T.Vector3(...toWorld(12.6,3.,8.35)),8.99)
 let previous=-1,last=-1
 function update(camera,seconds){
   const t=1.74+((seconds%102.56)+102.56)%102.56
   turkmen(camera,seconds)
   wipeAt(t,wipe)
   const dist=camera.position.distanceTo(region.center)
   if(!outer.visible)return
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(!frustum.intersectsSphere(region))return
   const frame=Math.floor(seconds*(dist>360?3:dist>125?10:mobile?24:30))
   if(frame===previous&&Math.abs(t-last)<.34)return
   previous=frame
   show.draw(t);last=t
 }
 function split(key,meshes){
   if(key==='59')outer.visible=replace(meshes,true)
 }
 return {split,update,outer}
}
