import {stepLines,exhibitionGate} from './france-walk.js'
import {dividers} from './france-floors.js'
import {readModel} from './resources.js'
// P12　ピンク色の金属板と光のカーテン。PLATEAUの段と側面を独立に再照明する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {channel,incandescent} from './fixtures.js'
import {batch} from './scenery.js'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const origin=V(212.86933,0,-12.182596)
const angle=Math.atan2(.8733853,-.4870299)
function hall(u,y,v){
  return V(u,y,v).applyAxisAngle(V(0,1,0),angle).add(origin)
}
const metal=`
uniform float captureFloor;
uniform highp samplerCube hallView;
uniform vec3 centre;
const vec2 U0=vec2(-.4870299,-.8733853),V0=vec2(.8733853,-.4870299);
const vec2 base=vec2(212.86933,-12.182596);
vec3 coord(vec3 p){
 return vec3(dot(p.xz-base,U0),p.y,dot(p.xz-base,V0));
}
float stroke(float x,float halfSize){
 float dx=max(.0001,fwidth(x));
 float phase=abs(fract(x+.5)-.5);
 return clamp((halfSize-phase)/dx+.5,0.,1.)*min(1.,2.*halfSize/dx)*(1.-smoothstep(.22,.6,dx));
}
vec3 colors(vec3 p){
  // 左の青、右の赤の壁灯に加えて吊り材を上下に走る光
  vec3 blue=vec3(.108,.255,1.14),white=vec3(.885,.93,1.),red=vec3(1.27,.122,.161);
  float x=p.x+.62*sin(p.y*.42-time*.58);
  float phase=.5+.5*cos(.284*time-1.14);
  float breathe=pow(smoothstep(.22,.935,phase),2.);
  vec3 tint=mix(blue,white,smoothstep(-7.7,-2.,x));
  tint=mix(tint,red,smoothstep(2.,7.85,x));
  tint=mix(tint,mix(vec3(.132,.44,1.17),vec3(1.2,.105,.79),smoothstep(-8.,3.3,x)),breathe*(1.-smoothstep(5.,9.,abs(x))));
  float wave=pow(max(0.,cos(.452*x+.23*p.y-time*.87)),4.);
  return mix(tint,vec3(1.32,.095,.112),.78*pow(sat(cos(.198*time+1.2)),5.))*(.8+.245*wave);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 p=coord(P);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 float on=max(night,smoothstep(.05,.82,after));
 float fres=pow(1.-sat(dot(n,eye)),4.);
 vec3 color;
 float alpha=1.;
 #if LAYER == 1 || LAYER == 8 || LAYER == 7
 float h=abs(n.y);
 float x=dot(n.xz,V0),z=dot(n.xz,U0);
 float s=dot(p.xz,normalize(vec2(x+.0001,-z)));
 float u=(abs(z)>.68?p.z:p.x);
 float pitch=1.108;
 if(p.z>6.18&&abs(z)>.11&&h<.42){
   vec2 arc=p.xz-vec2(-.81,2.338);
   u=atan(arc.x,arc.y)*7.95;
 }
 float seam=stroke(u/pitch,.0026);
 float plates=stroke(p.y/.89,.0014);
 if(h>.64)plates=stroke(p.z/.905,.0034);
 vec3 side=normalize(cross(n,vec3(.00002,1.,.00004)));
 float bend=sin(u*5.67+.21*p.y)*.00235+.00091*cos(p.y*12.13+u)+.00037*cos(s*29.);
 n=normalize(n+side*bend);
 vec3 r=reflect(-eye,n);
 vec3 offset=P-centre;
 vec3 box=mix(vec3(-24.,-5.2,-39.),vec3(49.,21.,39.),step(vec3(0.),r));
 vec3 line=(box-offset)/mix(min(r,vec3(-.0001)),max(r,vec3(.0001)),step(vec3(0.),r));
 float walk=max(.12,min(line.x,min(line.y,line.z)));
 vec3 ray=normalize(offset+walk*r);
 vec3 bounce=textureLod(hallView,ray,.66+.67*fres+.51*h).rgb;
 bounce/=1.+.48*max(max(bounce.r,bounce.g),bounce.b);
 bounce=mix(bounce,vec3(dot(bounce,vec3(.26,.53,.21))),.26);
 float glancing=1.-smoothstep(.08,.44,abs(r.y));
 bounce+=vec3(.079,.086,.097)*(1.-on)*(.44+.56*glancing);
 vec3 copper=vec3(1.,.687,.649);
 vec3 alloy=mix(copper,vec3(1.,.87,.754),.51*fres);
 vec3 basecoat=mix(vec3(.265,.204,.193),vec3(.087,.029,.022),on);
 color=bounce*alloy*(1.03+.062*fres)+basecoat;
 color+=max(0.,dot(n,sun))*.123*copper*(1.-on);
 color+=pow(sat(dot(r,sun)),1238.)*vec3(3.2,2.3,1.97)*(1.-on);
 color+=colors(p)*on*(.062+.107*pow(sat(abs(r.y)),10.));
 // 入口の向かい合う金属板に両側の線灯が映る。上階・奥には回さない。
 float ends=smoothstep(-.6,.6,p.z)*(1.-smoothstep(10.62,11.42,p.z));
 float spill=on*ends*smoothstep(6.1,9.21,abs(p.x))*abs(z)*(1.-h);
 vec3 wallLight=mix(vec3(.009,.073,1.04),vec3(.86,.011,.057),smoothstep(-6.,6.,p.x));
 color+=wallLight*spill*(.52+.39*glancing+.36*exp(-p.y*.29));
 // 暗い天井の反射と、折返しに映り込む赤と青を区別する。
 float rail=smoothstep(.1,.8,p.z)*(1.-smoothstep(6.1,6.84,p.y));
 vec3 reflection=mix(vec3(.017,.034,.915),vec3(1.04,.016,.061),smoothstep(-5.,4.,p.x));
 color=mix(color,color*.48+reflection*(.083+.36*pow(sat(.5+.5*r.y),2.)),on*rail*(1.-h));
 color*=1.-(.56*seam+.16*plates);
 #if LAYER == 7
 color=mix(color,vec3(dot(color,vec3(.33,.46,.21)))*vec3(.93,.97,1.06),.83)*.87;
 #elif LAYER == 8
 color*=.81;
 #endif
 #elif LAYER == 2
 float seam=stroke(p.x/.75,.0035)+stroke(p.z/.75,.0035);
 color=mix(vec3(.479,.452,.432),vec3(.202,.138,.113),on)*(1.-seam*.39);
 color+=vec3(.073,.071,.059)*fres;
 // 暗い蹴込みと左右の膜から色を受ける踏面。二連目の上端は青に戻る。
 float beam=smoothstep(-6.23,.89,p.x+1.78*(1.-smoothstep(3.,6.,p.z)));
 vec3 hue=mix(vec3(.063,.056,.73),vec3(1.16,.016,.108),beam);
 color=mix(color,color*.289+hue*(.61+.191*fres),on*(1.-smoothstep(5.82,6.37,p.y)));
 #elif LAYER == 3
 color=mix(vec3(.162,.132,.12),vec3(.031,.014,.029),on);
 #elif LAYER == 4
 vec3 tint=colors(p);
 float beat=pow(sat(sin(1.86*p.y+.714*p.x+1.674*p.z+time*2.68)),14.);
 // 吊り材の左右に既設の壁灯を映す。時系列は既存のまま。
 float axial=pow(sat(dot(n,eye)),6.);
 vec3 sideRay=reflect(-eye,n);
 float sideView=dot(sideRay.xz,U0);
 vec3 wallTint=mix(vec3(.108,.255,1.14),vec3(1.27,.122,.161),smoothstep(-.45,.45,sideView));
 float sideGloss=pow(abs(clamp(sideView,-1.,1.)),4.)*(1.-smoothstep(9.21,18.42,abs(sign(sideView)*9.21-p.x)));
 float sparkle=pow(sat(sin(.84*p.x+2.43*p.z-time*.548)),8.);
 float joints=stroke((p.y-.19)/.86,.006);
 // 昼、吊り材の反射に上下方向を反映。分節の小口では反射を抑える。
 vec3 glass=(.374+.169*axial+.514*fres)*vec3(.89,.889,.91);
 glass+=mix(vec3(.067,.05,.041),vec3(.097,.129,.17),smoothstep(-.42,.42,sideRay.y))*(.31+.69*fres)*(1.-joints);
 sideGloss*=1.-.88*joints;
 float rim=pow(1.-sat(dot(n,eye)),1.22);
 color=mix(glass,tint*(.146+.181*axial+beat*(.38+.753*sparkle))+.024+.12*fres+.49*wallTint*sideGloss,on)*(1.-joints*.58);
 color+=rim*mix(vec3(.33,.372,.444),tint*.641,on);
 alpha=min(.98,.223+.64*rim+.45*joints+on*(.134+.224*beat));
 #elif LAYER == 5 || LAYER == 9 || LAYER == 10
 // FRANCE とフランスのチャンネル文字。支持材・小口は反射光のみ。
 // 旧版の面分類がキャッシュされていても吊り材に白色を流さない。
 float face=abs(dot(n.xz,V0));
 vec3 bounce=colors(p);
 float edge=pow(sat(1.-abs(dot(n,eye))),3.);
 float rod=sat(dot(n,normalize(vec3(.562,.169,-.695))));
 vec3 steel=vec3(.193,.201,.204)+vec3(.194,.207,.234)*rod+.117*edge;
 vec3 bleed=mix(vec3(.046,.042,.052),bounce*.331,.294+.217*rod)+edge*.043;
 color=mix(steel,bleed,on);
 if(LAYER==10||(LAYER==5&&p.z>9.98)){
   vec3 side=mix(vec3(.358,.361,.366),vec3(.634,.629,.682),rod);
   color=mix(side,.163*side+.099*bounce+vec3(.036,.031,.029),on);
 }
 if(LAYER==5&&p.z>10.114&&face>.994){
   vec3 enamel=vec3(.958,.95,.919)*(.738+.18*sat(dot(n,sun))+.083*edge);
   color=mix(enamel,vec3(1.324,1.278,1.206)*(.91+.09*sat(dot(n,eye))),on);
 }
 #elif LAYER == 6
 float seam=stroke(p.y*1.32,.0019);
 float weave=stroke(p.z*157.,.12);
 float hem=1.-smoothstep(.023,.048,abs(p.y-.165));
 float edge=.43+.55*sat(dot(n,normalize(vec3(.75,.5,.364))));
 float lobe=.57+.432*dot(n,eye)*dot(n,eye);
 vec3 cloth=vec3(.892,.91,.93)*(.255+.467*edge+.114*lobe+.093*sat(p.y/13.));
 vec3 wash=colors(p)*(.405+.426*lobe+.337*pow(sat(p.y/16.),4.)+.653*exp(-p.y*.54));
 float fringe=.5+.5*cos(.581*p.z+1.4);
 // ピンク一色になるのを避け、布のひだと裾の照り返しを残す。
 float foot=pow(sat(cos(4.15*p.z+.8)),3.)*exp(-.27*max(0.,p.y-.36));
 vec3 source=mix(vec3(.006,.134,1.13),vec3(1.064,.005,.079),step(0.,p.x));
 float scallop=.5+.5*dot(n,normalize(vec3(.32,.07,-.941)));
 float flood=.36+.357*scallop+.368*exp(-.31*max(0.,p.y));
 wash=mix(wash,source*flood,.825);
 wash+=vec3(.132,.015,.153)*smoothstep(3.7,15.,p.y);
 wash*=.593+.451*scallop+.146*lobe;
 wash+=foot*mix(vec3(.025,1.21,1.14),vec3(1.36,.727,.016),step(0.,p.x));
 wash*=.596+.495*fringe+.12*pow(sat(abs(n.y)),7.);
 wash+=vec3(.016,.005,.032)*lobe;
 color=mix(cloth,wash*(.72+.28*edge),on)*(1.-.25*hem-.106*weave-.11*seam);
 #elif LAYER == 11
 // 踊り場の連窓。昼は外部の反射が勝ち、点灯時には室内が透ける。
 vec3 ray=reflect(-eye,n);
 vec3 fromHall=textureLod(hallView,ray,.815).rgb;
 color=fromHall/(1.+fromHall)*mix(vec3(.437,.456,.515),vec3(.511,.428,.412),on);
 vec3 flare=mix(vec3(.013,.052,.528),vec3(.711,.041,.108),smoothstep(-.6,.4,dot(ray.xz,U0)));
 color+=colors(p)*.026+flare*on*.58;
 alpha=mix(.844,.305,on)+fres*.13;
 #endif
 gl_FragColor=vec4(haze(max(color,vec3(.001)),P),alpha);
}
`
function ribbons(light,group,data,letters){
 const root=new T.Group()
 root.position.copy(origin);root.rotation.y=angle;group.add(root)
 const steel=light.material(10,null,[1,1,1])
 const round=batch(root,steel,new T.CylinderGeometry(.5,.5,1,12))
 const led=batch(root,incandescent(light,[1.,.71,.51],.67,.83),new T.CylinderGeometry(.5,.5,1,7))
 const tile=batch(root,steel)
 for(const [a,b] of data.noses){
   const start=V(...a),end=V(...b),mid=start.clone().lerp(end,.5),diff=end.clone().sub(start)
   const yaw=Math.atan2(-diff.z,diff.x)
   tile(mid.x,mid.y+.003,mid.z,diff.length(),.008,.038,0x282939,yaw)
   tile(mid.x,mid.y+.008,mid.z,diff.length(),.002,.009,0xb4aeab,yaw)
 }
 // 竣工写真と会期の映像に見える左右列の仕切り。通行判定と同じ折れ線。
 stepLines(data)
 for(const line of dividers){
   let last
   for(const [i,[x,y,z]] of line.entries()){
     const p=V(x,y+.89,z)
     if(last)round.bar(last,p,.043,0x302b31)
     if(i%3===0||i===line.length-1){
       round.bar(V(x,y,z),p,.038,0x302b31)
       round(x,y+.01,z,.092,.018,.092,0x443a38)
     }
     last=p
   }
 }
 let residual=0
 for(const [x,y,z,X,Y,Z,u,dy,v] of data.rails){
   const A=V(x,y,z),B=V(X,Y,Z)
   const size=A.distanceTo(B)
   // 2本の手すり、ブラケットと根元の丸座
   for(const [h,w] of [[.315,.043],[.537,.036]]){
     const s=V(u*.085,-h,v*.085)
     const a=A.clone().add(s),b=B.clone().add(s)
     round.bar(a,b,w,0x3e3330)
     for(let t=.21+residual;t<size;t+=1.03){
       const q=a.clone().lerp(b,t/size).add(V(0,-.024,0))
       const j=q.clone().add(V(-u*.085,0,-v*.085))
       round.bar(j,q,.017,0x5d4d48)
       round.bar(j,j.clone().add(V(u*.011,0,v*.011)),.066,0x443332)
     }
   }
   residual=(residual+1.03-size%1.03)%1.03
 }
 for(const [x,y,z] of data.sticks){
   round(x,y+.022,z,.104,.046,.104,0x605e64)
   led(x,y-.004,z,.092,.009,.092,0xfbecff)
 }
 // 階段正面の販売窓。PLATEAUの窓幅7.25mと奥行き(.48/.69)、
 // CRÉÉ 414 p.196 と会期映像39.06〜43.74秒。大きな頭文字と小さい大文字。
 const outlines={}
 for(const word of ['BISTRO','BLUE OCEAN DOME','GALLERY EAST']){
   const curves=letters[word][2].slice().sort((a,b)=>left(a)-left(b))
   function left(q){return Math.min(...q[0].filter((_,i)=>!(i%2)))}
   word.replaceAll(' ','').split('').forEach((c,i)=>{outlines[c]=curves[i]})
 }
 let advance=0
 const glyphs=[...'BOULANGERIE'].map((c,i)=>{
   const shape=outlines[c],x=shape[0].filter((_,j)=>!(j%2)),min=Math.min(...x),scale=i?1:1.51
   const data=shape.map(a=>a.map((v,j)=>j%2?v*scale:advance+(v-min)*scale))
   advance+=(Math.max(...x)-min)*scale+13
   return data
 })
 const word=channel(root,{BOULANGERIE:[advance,162,glyphs]},light)
 word('BOULANGERIE',V(-1.055,2.44,.033),V(0,0,1),2.72,.452,.051)
 tile(1.155,2.191,-.456,7.25,.287,.043,0x252637)
 tile(1.155,.446,-.361,7.23,.765,.549,0x242129)
 tile(1.155,.854,-.331,7.25,.052,.627,0x725e58)
 for(let j=0;j<4;j++){
   const x=-2.47+(j+.5)*7.25/4
   tile(x,1.423,-.665,1.79,1.14,.04,0x876f55)
   for(const sign of [-1,1]){
     tile(x+sign*.884,1.43,-.144,.031,1.12,.031,0x262630)
     tile(x+sign*.858,1.14,-.075,.028,.513,.023,0x24232b)
   }
   for(const y of [.91,1.14,1.395]){
     tile(x,y,-.277,1.73,.032,.39,0x353031)
     tile(x,y+.017,-.275,1.683,.014,.357,0xffe6b7)
   }
   tile(x,2.012,-.385,1.79,.037,.56,0xffefda)
 }
 // 会期の39.06、43.74秒。対面販売のケース内を棚板ごとに照らす。
 const lit=incandescent(light,[1.12,.938,.772],1.98,.945)
 const strip=batch(root,lit)
 const ball=batch(root,lit,new T.SphereGeometry(.5,12,8))
 for(let j=0;j<4;j++){
   const x=-2.47+(j+.5)*7.25/4
   strip(x,1.962,-.276,1.698,.04,.44,0xfef3e2)
   strip(x,1.845,-.639,1.719,.31,.021,0xd6c5b1)
   for(const y of [.91,1.14,1.395]){
     strip(x,y+.02,-.277,1.703,.008,.377,0xe8d4bb)
     strip(x,y+.067,-.49,1.674,.103,.013,0x968476)
     strip(x,y+.011,-.083,1.675,.015,.013,0xc6bfb7)
     for(let k=-3;k<=3;k++){
       const u=x+k*.226
       ball(u,y+.074,-.214,.19,.103,.121,k%2?0x985026:0xb5773c)
       ball(u,y+.074,-.373,.19,.103,.121,k%2?0xab612e:0x945124)
     }
   }
 }
 // 3-47-0 の連窓2面。会期映像73.65〜78.13秒に写る方立、球灯、輪状照明。
 // 窓越しに見える範囲を作る。展示室の右壁（u=-3.866）を越えない。
 const mid=-.012,w=7.713
 for(let i=0;i<=6;i++)tile(mid+w*(i/6-.5),7.063,.035,.047,2.803,.071,0x262529)
 for(const y of [5.703,8.421])tile(mid,y,.035,w,.079,.071,0x272629)
 strip(mid,7.052,-3.866,7.65,2.81,.05,0x623e2a)
 for(let i=0;i<32;i++)strip(-3.686+i*.237,7.04,-3.827,.02,2.78,.03,0x432a1d)
 for(const x of [-3.79,3.824])strip(x,7.052,-1.925,.053,2.81,3.877,0x63422e)
 strip(mid,8.477,-1.93,w,.052,3.899,0x776659)
 tile(mid,5.617,-1.93,w,.086,3.899,0x423731)
 for(const x of [-2.61,-1.18,.19]){
   for(const t of [0,2.09,4.19]){
     const u=x+.174*Math.cos(t),v=-1.48+.147*Math.sin(t),y=7.883-.157*Math.cos(t*.786)
     round(u,(8.42+y)*.5,v,.018,8.42-y,.018,0x2f2826)
     ball(u,y,v,.213,.213,.213,0xfff6e3)
   }
 }
 const arc=t=>V(1.921+1.075*Math.sin(t),7.781+.163*Math.sin(2*t),-1.485+.551*Math.sin(2*t))
 for(let j=0;j<64;j++)strip.bar(arc(j*pi/32),arc((j+1)*pi/32),.057,0xfff4c9)
 for(const s of [-1,1]){
   const x=9.157*s
   round(x,7.811,.355,.061,14.637,.061,0x2b2a2f)
   for(let j=0;j<26;j++){
     const y=.74+j*.558
     tile(x,y,.461,.187,.138,.231,0x1c1c1e,0,-.19)
     led.bar(V(x,y+.021,.574),V(x,y+.023,.59),.087,s<0?0x2348ff:0xff0f1b)
   }
 }
 strip.add();ball.add()
 tile.add();round.add();led.add()
}

// 入口の標識。布は2cm幅の波を縫い合わせた形状で、支柱と別に揺れる。
export const gateSigns=[[31454,31749],[30350,30645],[39402,39697],[46582,46863]]
function directions(group,light,letters){
 const dark=0x36373b,ink=0x26272f
 const frame=light.material(10,null,[1,1,1])
 const white=incandescent(light,[.892,.887,.872],.862,1.27)
 const flag=new T.ShaderMaterial({
  uniforms:light.uniforms,side:T.DoubleSide,
  vertexShader:vert.replace('world=modelMatrix*world;',`
    world.z+=sin(position.x*42.+position.y*2.3)*.014+.012*cos(position.x*32.-time*1.8)*pow(1.-uv.y,2.);
    world=modelMatrix*world;`).replace('void main(){','uniform float time;\nvoid main(){'),
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    float sky=.698+.23*dot(n,normalize(vec3(.73,.23,-.561)));
    float panel=fract(U.x*3.);
    float seam=abs(fract(panel*5.)-.5);
    if(abs(panel-.5)>.492-.047*pow(1.-U.y,1.81))discard;
    float line=smoothstep(.43,.496,seam);
    float slit=1.-smoothstep(.001,.126,U.y);
    if(seam>.461&&U.y<.788&&U.y>.141&&abs(panel-.5)<.452)discard;
    float value=sky*(1.-.273*line+.031*slit-.18*pow(U.y,6.));
    vec3 cloth=mix(vec3(.893,.909,.933)*value,vec3(.381,.356,.477)*value,night);
    gl_FragColor=vec4(haze(cloth,P),1.);
  }`})
 const glyphs=[
  ['展示室','EXHIBITION','EXPOSITION'],
  ['レストラン','RESTAURANT','BISTRO'],
  ['ファストパス','FRANCE FAST PASS']
 ]
 for(const [i,x,z] of [[0,...exhibitionGate],[1,232.4934,-19.8078],[2,233.2549,-18.4219],[3,219.1284,-26.9202]]){
   const root=new T.Group()
   root.position.set(x,0,z)
   root.rotation.y=i===3?Math.atan2(.90342,-.42876):Math.atan2(.8768,-.48086)
   group.add(root)
   const box=batch(root,frame)
   const round=batch(root,frame,new T.CylinderGeometry(.5,.5,1,12))
   const glyph=batch(root,white,new T.CylinderGeometry(.5,.5,1,8))
   const text=channel(root,letters,light)
   const flagpole=i===3
   const h=flagpole?3.747:3.654,w=flagpole?.827:1.479
   const tube=.071
   const leg=(x,y)=>V(x,y,0)
   for(const sign of flagpole?[1]:[-1,1]){
     const px=w*.5*sign
     round(px,(h-.086)*.5,0,tube,h-.086,tube,dark)
     round(px,.036,0,.114,.072,.114,0x565657)
     round(px,.006,0,.162,.012,.162,ink)
     for(let j=0;j<8;j++){
       const arc=k=>leg(sign*(w*.5-.086+.086*Math.cos(k*pi/16)),h-.086+.086*Math.sin(k*pi/16))
       round.bar(arc(j),arc(j+1),tube,dark)
     }
   }
   round.bar(leg(-w*.5+(flagpole?0:.086),h),leg(w*.5-.086,h),tube,dark)
   const size=flagpole?1.591:.861
   if(flagpole){
     const cloth=new T.Mesh(new T.PlaneGeometry(.674,size,68,22),incandescent(light,[.74,.77,.81],.421,1.073))
     cloth.position.set(-.023,2.882,0);root.add(cloth)
     for(const sign of [-1,1]){
       const pos=(a,b)=>V(a-.023,b,.006*sign)
       const section=t=>pos(.21*Math.cos(t)-.101*Math.sin(t),.078*Math.cos(t)+.48*Math.sin(t)+2.888)
       for(let j=0;j<48;j++)round.bar(section(2*pi*j/48),section(2*pi*(j+1)/48),.009,dark)
       for(let j=0;j<4;j++)round.bar(pos(-.093-j*.035+(j===0?.081:.088),2.527+j*.202),pos(.153-j*.035,2.66+j*.202),.008,dark)
       for(const y of [2.302,3.47])for(const s of [-1,1]){
         round.bar(pos(-.163,y+.087*s),pos(.163,y+.018*s),.009,dark)
         round.bar(pos(.163,y+.018*s),pos(.09,y+.084*s),.009,dark)
       }
     }
   }else{
     const W=1.398
     const panel=new T.Mesh(new T.PlaneGeometry(W,size,144,16),flag)
     panel.position.y=3.071-size*.5;root.add(panel)
     box(0,3.346,0,1.414,.541,.049,ink)
     round.bar(leg(-.69,3.068),leg(.69,3.068),.032,0x737579)
     for(const face of [1,-1]){
       const f=V(0,0,face),p=(x,y,z=.031)=>V(x*face,y,z*face)
       function stroke(a,b){glyph.bar(p(...a),p(...b),.0085,0xf6f8fa)}
       glyphs[i].forEach((label,row)=>{
         const wi= [[.422,.534,.562],[.555,.574,.321],[.636,.738]][i][row]
         text(label,p(wi*.5-.542,(i===2?3.341:3.384)-row*.117,.025),f,wi,row?.068:.096,.0019,white)
       })
       if(i===2){
         for(let s of [-1,1]){
           stroke([s*.132+.415,3.393],[s*.132+.415,3.239])
           stroke([s*.132+.415,3.393],[.415,3.31])
           const y=s*.077+3.316
           stroke([.283,y],[.547,y])
         }
         for(let t=0;t<16;t++){
           const pt=k=>[.415+.033*Math.sin(k*pi/8),3.319+.033*Math.cos(k*pi/8)]
           stroke(pt(t),pt(t+1))
         }
       }else{
         for(let j=0;j<3;j++){
           const cx=.327+j*.087
           if(i===0){
             for(const s of [-1,1])stroke([cx+s*.016,3.394],[cx+s*.016,3.196])
             stroke([cx-.016,3.196],[cx+.016,3.196])
           }else{
             stroke([cx-.013,3.352],[cx,3.189])
             stroke([cx+.013,3.352],[cx,3.189])
             if(!j)for(let k=-1;k<=1;k++)stroke([cx+.026*k,3.478],[cx+.026*k,3.355])
             else for(let k=0;k<16;k++){
               const pt=t=>[cx+.032*Math.cos(t*pi/8),3.408+.062*Math.sin(t*pi/8)]
               stroke(pt(k),pt(k+1))
             }
           }
         }
         if(!i)stroke([.289,3.467],[.551,3.467])
       }
     }
   }
   if(!flagpole){box.add();glyph.add()}
   round.add()
 }
}
export async function france(renderer,scene,light,mobile,film){
 const [data,letters]=await Promise.all(['escalier','letters'].map(s=>readModel('model/'+s+'.json')))
 const group=new T.Group()
 scene.add(group)
 group.name='フランス館　銅板と光のカーテン'
 directions(group,light,letters)
 const details=new T.Group();group.add(details)
 ribbons(light,details,data,letters)
 const anchor=hall(-.15,5.2,11.45)
 const cube=new T.WebGLCubeRenderTarget(mobile?256:film?1024:512,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const camera=new T.CubeCamera(.12,3200,cube)
 camera.position.copy(anchor)
 const uniforms={...light.uniforms,hallView:wrap(cube.texture),centre:wrap(anchor)}
 const panels=Array.from({length:11},(_,i)=>new T.ShaderMaterial({
   defines:{LAYER:i+1},uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+metal
 }))
 for(const i of [3,10]){
   panels[i].transparent=true
   panels[i].depthWrite=false
   panels[i].forceSinglePass=true
 }
 for(const sign of [-1,1]){
   const color=sign<0?[.48,1.13,7.13]:[6.18,.24,.51]
   for(const [a,b] of [[.28,4.94],[5.03,10.62]]){
     light.rig.line(hall(sign*9.21,.219,a).toArray(),hall(sign*9.21,.219,b).toArray(),color,5.47,.592)
   }
 }
 const cel=new Uint8Array(data.n)
 data.ranges.forEach(([l,r,c])=>cel.fill(c,l,r+1))
 // 3-47-0 の連窓。上階入口11910〜11911とは別。
 cel.fill(11,12361,12363)
 // 同じ区画に東ゲート側の建物も含まれる。金属面が視野の外にある間は
 // 6方向への反射の更新を保留し、画面に入ったフレームの描画前に反映する。
 const extent=new T.Box3(),frustum=new T.Frustum(),clip=new T.Matrix4(),vertex=V()
 let last=''
 function split(hi){
   const obj=hi.find(m=>m.userData.label==='3-47-0')
   const mesh=obj.geometry,idx=mesh.index.array
   if(idx.length!==data.n*3)throw Error('フランス館の部材索引を再作成してください')
   const groups=Array.from({length:panels.length+1},()=>[])
   for(let j=0;j<data.n;j++)groups[cel[j]].push(idx[j*3],idx[j*3+1],idx[j*3+2])
   extent.makeEmpty()
   for(const tag of [1,7,8])for(const i of groups[tag]){
     extent.expandByPoint(vertex.fromBufferAttribute(mesh.attributes.position,i))
   }
   extent.expandByScalar(2)
   // 見上げ・見下ろしでも水面に映る側は準備する。上下に反転した像を含める。
   extent.min.y=Math.min(extent.min.y,-extent.max.y-12)
   extent.max.y=Math.max(extent.max.y,25-extent.min.y)
   mesh.clearGroups()
   let k=0
   groups.forEach((list,i)=>{mesh.addGroup(k,list.length,i);k+=list.length})
   mesh.setIndex(groups.flat())
   obj.material=[obj.material,...panels]
   last=''
 }
 function update(view,enabled){
   const near=view.position.distanceTo(anchor)
   group.visible=near<107;details.visible=enabled&&near<86
   if(!enabled)return
   const u=light.uniforms
   const key=[u.night.value,u.rain.value,u.dream.value,Math.round(u.after.value*8),Math.round(u.dusk.value*7),Math.round(u.sun.value.x*6)].join('/')
   if(key===last)return
   if(!film&&!extent.isEmpty()){
     view.updateMatrixWorld()
     // 水面の反射と視野際に余裕を持たせる。撮影モードは全方向を常に扱う。
     clip.copy(view.projectionMatrix)
     clip.elements[0]*=.78
     clip.elements[5]*=.78
     if(!frustum.setFromProjectionMatrix(clip.multiply(view.matrixWorldInverse)).intersectsBox(extent))return
   }
   const old=u.wetMirror.value,level=u.wetLevel.value
   u.wetMirror.value=null;u.wetLevel.value=-100
   for(const i of [0,6,7,10])panels[i].visible=false
   try{camera.update(renderer,scene);last=key}
   finally{for(const i of [0,6,7,10])panels[i].visible=true;u.wetMirror.value=old;u.wetLevel.value=level}
 }
 return {split,update}
}
