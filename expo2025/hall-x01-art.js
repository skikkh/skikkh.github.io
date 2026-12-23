// X01 の光る展示・水晶・ガラス・霧。すべて共通の時刻と太陽を参照し、毎フレームのCPU更新はしない。
// position は0に縮め、実座標は別属性に置く。影の深度だけを描く共通処理に、原点の残像を出さないため。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
const shared=light=>({...light.uniforms})
const sway=`
 vec3 swayAt(vec3 at){
  float low=clamp((7.7-at.y)/7.6,0.,1.);
  return vec3(sin(time*.83+at.x*1.7+at.z*.6),0.,cos(time*.71+at.z*1.9))*.011*low;
 }`
const lamps=`
 // 砂利の投光器と、共鳴の空を照らす紫の灯。夜だけ。
 vec3 stageLight(vec3 p,vec3 n){
  vec3 a=vec3(17.6,.3,-21.3)-p,b=vec3(24.7,5.4,-30.2)-p,c=vec3(17.6,5.4,-26.7)-p;
  return vec3(1.45,1.42,1.36)*(.45+.55*abs(dot(normalize(a),n)))/(1.+.012*dot(a,a))
   +vec3(.56,.34,.98)*(.3+.7*abs(dot(normalize(b),n)))/(1.+.03*dot(b,b))
   +vec3(.72,.73,.86)*(.3+.7*abs(dot(normalize(c),n)))/(1.+.03*dot(c,c));
 }`
function hollow(count){return new T.BufferAttribute(new Float32Array(count*3),3)}
function ball(g,x,y,z,r){g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),r);g.boundingBox=new T.Box3(new T.Vector3(x-r,y-r,z-r),new T.Vector3(x+r,y+r,z+r))}

// 水晶。頂点の輪を個体ごとに伸縮し、雫・双角錐・平たい楕円・小玉を一回で描く。
export function gems(light,list,mobile){
 const n=mobile?5:7,rings=mobile?[[1,.0],[.12,1],[-1,.0]]:[[1,.0],[.14,.80],[-.48,.88],[-1,.0]],V=[],J=[]
 for(const [y,r] of rings)for(let i=0;i<n;i++){const t=i*Math.PI*2/n;V.push(r*Math.cos(t),y,r*Math.sin(t))}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n
  if(rings[j][1]>0)J.push(a,b,c)
  if(rings[j+1][1]>0)J.push(b,d,c)
 }
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',hollow(V.length/3));g.setAttribute('corner',new T.Float32BufferAttribute(V,3));g.setIndex(J)
 const where=new Float32Array(list.length*4),form=new Float32Array(list.length*4),tint=new Float32Array(list.length*4)
 list.forEach((q,i)=>{where.set([q.x,q.y,q.z,q.spin],i*4);form.set([q.r,q.up,q.down,q.flat],i*4);tint.set([...q.tint,q.coat],i*4)})
 for(const [k,a] of [['where',where],['form',form],['tint',tint]])g.setAttribute(k,new T.InstancedBufferAttribute(a,4))
 g.instanceCount=list.length
 ball(g,19.8,3.9,-26.8,12.5)
 const m=new T.ShaderMaterial({uniforms:shared(light),transparent:true,depthWrite:false,side:T.FrontSide,
  vertexShader:`
  attribute vec3 corner;attribute vec4 where,form,tint;
  varying vec3 P;varying vec4 coat;varying float cover;varying float key;varying vec3 hole;
  uniform float time;
  ${sway}
  void main(){
   vec3 at=where.xyz+swayAt(where.xyz);
   float d=distance(at,cameraPosition);
   float pixel=d*2./(max(.4,projectionMatrix[1][1])*900.);
   float grow=max(1.,.8*pixel/form.x);
   cover=pow(grow,-.95)*smoothstep(.16,.42,d);
   vec3 q=vec3(corner.x*form.x,corner.y*(corner.y>0.?form.y:form.z),corner.z*form.x*abs(form.w))*grow;
   hole=vec3(corner.xy,step(form.w,0.));
   float a=where.w+.35*sin(time*.6+where.w*3.);
   q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
   P=at+q;coat=tint;key=where.w;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:`
  varying vec3 P;varying vec4 coat;varying float cover;varying float key;varying vec3 hole;
  ${air}
  ${lamps}
  void main(){
   // 輪の形の水晶。中心を抜く。
   if(hole.z>.5&&length(hole.xy)<.47)discard;
   vec3 view=normalize(cameraPosition-P);
   vec3 n=normalize(cross(dFdx(P),dFdy(P)));
   n*=dot(n,view)<0.?-1.:1.;
   float facing=clamp(dot(n,view),0.,1.);
   float fres=.05+.95*pow(1.-facing,4.);
   vec3 up=reflect(-view,n),through=refract(-view,n,.66);
   vec3 ground=mix(vec3(.30,.33,.24),vec3(.19,.15,.14),dusk)*(1.-after);
   vec3 above=min(atmosphere(vec3(up.x,abs(up.y),up.z)),vec3(1.6));
   vec3 behind=mix(ground,min(atmosphere(vec3(through.x,abs(through.y)+.08,through.z)),vec3(1.5)),smoothstep(-.62,.12,through.y));
   // 面ごとに変わる膜の色。会期写真の橙・桃・青緑・紫の分かれ方に合わせる。
   vec3 film=.5+.5*cos(6.2832*(vec3(.02,.36,.68)+facing*1.35+key*.7+n.y*.42));
   // 透明な個体は空を集めて白く光り、縁だけが暗く締まる。
   vec3 gathered=min(atmosphere(vec3(view.x,.55,view.z)),vec3(1.5))*(1.-after);
   gathered=mix(gathered,vec3(dot(gathered,vec3(.3,.5,.2))),.55);
   vec3 day=mix(behind*(.58+.42*facing)+gathered*.30*smoothstep(.25,.9,facing),above,fres);
   day=mix(day,day*coat.rgb*1.15+film*.34,coat.a);
   day+=film*.035;
   float flash=pow(max(dot(up,sun),0.),70.)*(1.-after)+pow(max(dot(through,sun),0.),40.)*.35*(1.-after);
   day+=vec3(1.,.95,.86)*flash*3.2*(1.-rain*.8);
   vec3 lamp=stageLight(P,n);
   float glint=pow(max(0.,dot(up,normalize(vec3(17.6,.3,-21.3)-P))),16.);
   vec3 late=lamp*(.95+.9*fres+3.*glint)*mix(vec3(1.),coat.rgb*.7+film*.7,coat.a*.8)+vec3(.012,.014,.02);
   vec3 c=mix(day,late,max(night,after));
   gl_FragColor=vec4(clamp(haze(c,P),0.,9.),cover*mix(.83,.96,max(fres,coat.a)));
  }`})
 const mesh=new T.Mesh(g,m);mesh.name='X01 吊り水晶';mesh.renderOrder=4
 return mesh
}

// ガラス・透明な文字・吊り線・糸を留める赤い網。kind: 0 ガラス、1 透明樹脂、2 吊り線、3 赤い網、4 赤い毛糸。
export class Clear{
 constructor(){this.at=[];this.info=[];this.tint=[];this.J=[]}
 face(pts,kind,col,extra=[0,0]){
  const k=this.at.length/3
  pts.forEach((p,i)=>{const e=Array.isArray(extra[0])?extra[i]:extra;this.at.push(...p);this.info.push(kind,e[0],e[1]);this.tint.push(...col)})
  for(let i=2;i<pts.length;i++)this.J.push(k,k+i-1,k+i)
 }
 wire(x,z,lo,hi,r,col=[.33,.34,.35]){this.face([[x,lo,z],[x,lo,z],[x,hi,z],[x,hi,z]],2,col,[[-1,r],[1,r],[1,r],[-1,r]])}
 yarn(x,z,lo,hi,r,col){this.face([[x,lo,z],[x,lo,z],[x,hi,z],[x,hi,z]],4,col,[[-1,r],[1,r],[1,r],[-1,r]])}
 kit(kit,kind){
  const k=this.at.length/3
  for(let i=0;i<kit.P.length/3;i++){this.at.push(kit.P[i*3],kit.P[i*3+1],kit.P[i*3+2]);this.tint.push(kit.C[i*3],kit.C[i*3+1],kit.C[i*3+2]);this.info.push(kind,0,0)}
  for(const j of kit.J)this.J.push(j+k)
 }
 mesh(light){
  const g=new T.BufferGeometry(),n=this.at.length/3
  g.setAttribute('position',hollow(n))
  g.setAttribute('where',new T.Float32BufferAttribute(this.at,3));g.setAttribute('info',new T.Float32BufferAttribute(this.info,3));g.setAttribute('tint',new T.Float32BufferAttribute(this.tint,3))
  g.setIndex(n>65535?new T.Uint32BufferAttribute(this.J,1):new T.Uint16BufferAttribute(this.J,1))
  ball(g,25,4,-19,36)
  const m=new T.ShaderMaterial({uniforms:shared(light),transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
   attribute vec3 where,info,tint;
   varying vec3 P,ink;varying vec3 kind;varying float cover;
   uniform float time;
   ${sway}
   void main(){
    P=where;ink=tint;kind=info;cover=1.;
    if(info.x>1.5&&(info.x<2.5||info.x>3.5)){
     P+=swayAt(where);
     float d=distance(P,cameraPosition);
     float pixel=d*2./(max(.4,projectionMatrix[1][1])*900.);
     float half_=max(info.z,.52*pixel);
     cover=clamp(info.z/half_,.13,1.);
     P+=normalize(cross(vec3(0.,1.,0.),cameraPosition-P)+vec3(1e-6))*info.y*half_;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:`
   varying vec3 P,ink;varying vec3 kind;varying float cover;
   ${air}
   ${lamps}
   void main(){
    vec3 view=normalize(cameraPosition-P);
    vec3 n=normalize(cross(dFdx(P),dFdy(P))+vec3(1e-9));
    n*=dot(n,view)<0.?-1.:1.;
    float hour=max(night,after),fres=.04+.96*pow(1.-clamp(dot(n,view),0.,1.),5.);
    vec3 r=reflect(-view,n),c;float a;
    if(kind.x<.5){
     c=min(atmosphere(vec3(r.x,abs(r.y)+.02,r.z)),vec3(1.4));
     c=mix(c*vec3(.93,1.,.97),vec3(.10,.11,.115)+c*.5,hour);
     a=clamp(.055+fres*.72,0.,.8);
    }else if(kind.x<1.5){
     // 赤い糸の間に浮く透明な文字。白く縁が立ち、背後の赤を透かす。
     vec3 lit=mix(vec3(.93,.90,.91),vec3(.96,.78,.68),dusk);
     float spark=pow(max(dot(r,sun),0.),28.)*(1.-after);
     c=mix(lit*(.72+.24*abs(n.y))+spark*1.4,mix(vec3(.66,.21,.19),vec3(.34,.35,.35),kind.y)+vec3(.3,.22,.2)*fres,hour);
     a=clamp(.40+fres*.45+spark*.4,0.,.93);
    }else if(kind.x<2.5){
     c=mix(ink*mix(vec3(1.),vec3(.95,.8,.7),dusk)*1.15,stageLight(P,view)*.62,hour);
     a=cover*.9;
    }else if(kind.x>3.5){
     // 日を透かす毛糸。逆光で明るく、夜は足元の灯で下ほど赤く光る。
     float through=pow(clamp(dot(-view,sun),0.,1.),3.);
     vec3 light_=mix(vec3(.74,.74,.72),vec3(.84,.60,.50),dusk)+vec3(.75,.55,.45)*through;
     vec2 from=P.xz-vec2(31.7,6.2);
     vec3 glow=vec3(1.75,1.5,1.2)*(.40+.60*(1.-smoothstep(3.6,8.2,P.y)))/(1.+.05*dot(from,from));
     c=ink*mix(light_,glow,hour);
     a=cover*.94;
    }else{
     // 六角の網目。会期写真では約6〜7cm、糸で天蓋へ結ばれている。
     vec2 p=P.xz/.066,s=vec2(1.,1.7320508);
     vec2 u=mod(p,s)-s*.5,v=mod(p-s*.5,s)-s*.5;
     vec2 h=abs(dot(u,u)<dot(v,v)?u:v);
     float edge=.5-max(dot(h,normalize(s)),h.x);
     float w=fwidth(edge)+.0001;
     a=(1.-smoothstep(.028,.028+w*1.4,edge));
     a=mix(a,.13,smoothstep(.12,.42,w))*.92;
     c=mix(vec3(.60,.028,.052),vec3(.33,.018,.022),hour);
     if(a<.01)discard;
    }
    gl_FragColor=vec4(clamp(haze(c,P),0.,8.),a);
   }`})
  const mesh=new T.Mesh(g,m);mesh.name='X01 硝子と文字と吊り線';mesh.renderOrder=3
  return mesh
 }
}

// 共鳴の空の人工雨。天蓋の下から砂利へ流れ落ち、太陽の反対側42度に虹が出る。
// 噴霧と休止の周期は資料で確認できず、80秒のうち約50秒とした推定。
export function mist(light,puffs){
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',hollow(4))
 g.setAttribute('corner',new T.Float32BufferAttribute([-1,-1,1,-1,1,1,-1,1],2));g.setIndex([0,1,2,0,2,3])
 const a=new Float32Array(puffs.length*4),b=new Float32Array(puffs.length*3)
 puffs.forEach((p,i)=>{a.set([p.x,p.y,p.z,p.size],i*4);b.set([p.seed,p.fall,p.gain],i*3)})
 g.setAttribute('where',new T.InstancedBufferAttribute(a,4));g.setAttribute('move',new T.InstancedBufferAttribute(b,3))
 g.instanceCount=puffs.length
 ball(g,23,3.4,-29,14)
 const m=new T.ShaderMaterial({uniforms:shared(light),transparent:true,depthWrite:false,
  vertexShader:`
  attribute vec2 corner;attribute vec4 where;attribute vec3 move;
  varying vec3 P;varying vec2 q;varying float power,key;
  uniform float time;
  void main(){
   float t=fract(time*move.y+move.x);
   float cycle=mod(time+6.,80.);
   float on=smoothstep(0.,9.,cycle)*(1.-smoothstep(46.,62.,cycle));
   vec3 at=where.xyz;
   float falling=step(.02,move.y);
   at.y=mix(at.y,mix(7.1,.35,pow(t,.8)),falling);
   at.xz+=vec2(sin(move.x*40.+t*2.1),cos(move.x*27.+t*1.7))*(.25+.9*t);
   float size=where.w*mix(1.,.55+.75*t,falling);
   power=move.z*mix(.55+.45*sin(time*.13+move.x*9.),smoothstep(0.,.12,t)*(1.-smoothstep(.72,1.,t))*on,falling);
   vec3 to=normalize(cameraPosition-at);
   vec3 right=normalize(cross(vec3(0.,1.,0.),to)),up=cross(to,right);
   P=at+(right*corner.x+up*corner.y*mix(.42,1.25,falling))*size;
   power*=smoothstep(.7,2.6,distance(at,cameraPosition));
   q=corner;key=move.x;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:`
  varying vec3 P;varying vec2 q;varying float power,key;
  ${air}
  ${lamps}
  float cell(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+vec2(1.,1.)),f.x),f.y);}
  void main(){
   float r=dot(q,q);
   if(r>1.||power<.002)discard;
   vec2 p=q*1.6+vec2(key*31.,key*17.+time*.12);
   float body=.45*cloud(p*1.7)+.35*cloud(p*3.6)+.2*cloud(p*7.9);
   float a=power*pow(1.-r,1.5)*smoothstep(.22,.78,body)*smoothstep(.02,.35,P.y);
   float hour=max(night,after);
   vec3 ray=normalize(P-cameraPosition);
   float toward=pow(clamp(dot(ray,sun),0.,1.),3.);
   vec3 c=mix(mix(vec3(.80,.86,.90),vec3(.86,.70,.62),dusk)+vec3(.5,.46,.38)*toward,stageLight(P,ray)*.6+vec3(.02,.022,.03),hour);
   // 水滴の一次の虹。赤が外側42.4度、紫が内側40.4度。太陽が42度より低い時だけ地上から見える。
   float angle=degrees(acos(clamp(dot(ray,-sun),-1.,1.)));
   float w=(angle-40.2)/2.5;
   vec3 bow=clamp(vec3(1.5-abs(4.*w-3.6),1.5-abs(4.*w-2.2),1.5-abs(4.*w-.7)),0.,1.);
   float shown=smoothstep(-.08,.0,w)*(1.-smoothstep(1.,1.1,w))*(1.-hour)*(1.-rain*.9)*smoothstep(.02,.12,sun.y);
   c=mix(c,c*.62+bow*.78,shown*.55);
   a*=1.+shown*.7;
   gl_FragColor=vec4(clamp(haze(c,P),0.,6.),clamp(a,0.,.6));
  }`})
 const mesh=new T.Mesh(g,m);mesh.name='X01 人工雨と虹';mesh.renderOrder=6
 return mesh
}

// 共通の不透明材に、仕上げの番号ごとの発色を差し込む。
// 5 LED球、6 エコーブ、7 砂利、8 真砂土、9 草、10 灯具の発光面、12 点状の警告板、13 磨いた金属。
const finish=`
 if(U.x>4.5){
  float late=max(night,after);
  vec3 dayFill=mix(vec3(.46,.52,.55),vec3(.34,.30,.36),dusk)*(1.-after)+mix(vec3(.62,.57,.48),vec3(.62,.40,.22),dusk)*vis*(1.-after);
  vec3 lampA=vec3(17.6,.3,-21.3)-P,lampB=vec3(24.7,5.4,-30.2)-P,lampC=vec3(29.05,1.58,-35.54)-P;
  vec3 lateFill=vec3(.018,.021,.03)+vec3(.76,.745,.715)/(1.+.013*dot(lampA,lampA))+vec3(.21,.12,.40)/(1.+.05*dot(lampB,lampB))+vec3(.34,.13,.44)/(1.+.9*max(0.,dot(lampC,lampC)-1.));
  vec2 shopAt=P.xz-vec2(21.2,-45.2),deskAt=P.xz-vec2(9.,-12.);
  lateFill+=vec3(.76,.73,.66)*(1.-smoothstep(4.,9.,length(shopAt)*1.6+max(0.,P.y-2.4)*3.))+vec3(.42,.41,.39)/(1.+.05*dot(deskAt,deskAt));
  vec3 fill=mix(dayFill,lateFill,late);
  if(U.x<5.5){
   // 直径2mのLED球。会期写真の三つの状態（混色・山形の縞・灰色に浮く個人の色）を順に出す。
   vec3 q=normalize(P-vec3(29.05,1.58,-35.54));
   float turn=time*.16,cycle=mod(time,96.);
   float a=dot(q,normalize(vec3(sin(turn),.55*sin(turn*.7)+.35,cos(turn))));
   float b=dot(q,normalize(vec3(cos(turn*.8+1.3),-.7,sin(turn*.8+1.3))));
   float d=dot(q,normalize(vec3(sin(turn*.5+4.),.25,-cos(turn*.6))));
   vec3 hue=mix(vec3(.10,.16,.94),vec3(.72,.07,.86),smoothstep(-.42,.46,a));
   hue=mix(hue,vec3(.02,.60,.86),smoothstep(.02,.72,b));
   hue=mix(hue,vec3(.90,.09,.42),smoothstep(.38,.95,d)*.86);
   hue=mix(hue,vec3(.05,.66,.38),smoothstep(.62,1.,b)*.55);
   float lon=atan(q.z,q.x),lat=asin(clamp(q.y,-1.,1.));
   float fold=abs(mod(lon+time*.05,1.5708)-.7854);
   float line=(lat*2.9+fold*1.5)*5.4-time*.55;
   float lw=fwidth(line);
   float stripe=mix(smoothstep(.5-lw,.5+lw,abs(fract(line)-.5)*2.),.5,smoothstep(.35,.9,lw));
   vec3 chevron=mix(vec3(.13,.36,.38),vec3(.80,.22,.45),smoothstep(-.7,.5,-q.y))*mix(.06,1.,stripe);
   vec3 quiet=vec3(.075,.07,.085)+vec3(.36,.25,.85)*pow(max(0.,b),14.)+vec3(.62,.12,.2)*pow(max(0.,d),7.)*.6+vec3(.5,.2,.5)*pow(max(0.,a),16.)*.5;
   float toStripe=smoothstep(54.,58.,cycle)*(1.-smoothstep(74.,78.,cycle));
   float toQuiet=smoothstep(74.,78.,cycle)*(1.-smoothstep(92.,96.,cycle));
   hue=mix(hue,vec3(.96,.50,.20),smoothstep(.50,.96,dot(q,normalize(vec3(cos(turn*1.1+2.4),.5*sin(turn*.9),sin(turn*1.1+2.4)))))*.8);
   hue=mix(hue,vec3(.92,.80,.96),.20+.22*smoothstep(-.1,.9,dot(q,view)));
   vec3 screen=mix(mix(hue,chevron,toStripe),quiet,toQuiet);
   // 画素の間隔は公開されていない。写真の見え方から約16mmとした。
   vec2 dots=vec2(lon*max(.12,cos(lat)),lat)/.016;
   float dw=max(fwidth(dots.y),length(vec2(dFdx(dots.y),dFdy(dots.y))));
   vec2 cellAt=abs(fract(vec2(lon*(6.2832/.016)/6.2832*max(.1,floor(cos(lat)*24.+.5)/24.),lat/.016))-.5);
   float led=mix(1.-smoothstep(.24,.36,length(cellAt)),.36,smoothstep(.22,.75,dw));
   float seam=min(abs(fract(lon*2.5465)-.5)*.3927*cos(lat),min(abs(abs(lat)-.62),abs(lat)));
   float joint=1.-smoothstep(.0015,.0045+fwidth(seam),seam);
   vec3 shell=vec3(.115,.118,.125)*fill+vec3(.16)*pow(1.-max(0.,dot(n,view)),4.)*(1.-late);
   result=shell*(1.-.30*joint)+screen*(led*2.0+.14)*mix(.92,1.34,late)*(1.-.30*joint);
  }else if(U.x<6.5){
   vec3 ray=reflect(-view,n);
   vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+dot(n,view)*1.8));
   result=(vec3(.47,.49,.50)+.18*film+.42*pow(max(0.,ray.y),2.))*fill*1.25;
  }else if(U.x<7.5){
   // 白い玉砂利。20mm前後の粒を最も近い点で分け、黒い粒を混ぜる。
   vec2 p=P.xz/.021,i=floor(p);float near=9.,next=9.;vec2 id=vec2(0.);
   for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){
    vec2 c=i+vec2(float(x),float(y));
    vec2 o=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);
    float d=length(c+.5+.42*(o-.5)*2.-p);
    if(d<near){next=near;near=d;id=o;}else next=min(next,d);
   }
   float w=max(fwidth(p.x),fwidth(p.y)),fine=1.-smoothstep(.8,2.6,w);
   float patchy=texture2D(grain,P.xz*.21).r+.35*texture2D(grain,P.xz*.83).g;
   float dark=step(1.-.09-.19*smoothstep(.62,1.05,patchy),id.x);
   if(U.y<.42&&id.y*.40>U.y+.03)discard;
   vec3 stone=base*(.84+.22*id.y);
   vec3 shade_=mix(base*.66,vec3(.10,.105,.115),step(.5,base.g));
   stone=mix(stone,shade_,dark);
   float gap=smoothstep(.02,.28,next-near);
   vec3 close_=stone*(.42+.58*gap);
   float share=.09+.19*smoothstep(.62,1.05,patchy);
   vec3 far=mix(base*.92,shade_,share)*.86;
   result=mix(far,close_,fine)*fill*1.42;
   // 水晶を通った光の斑点。昼の直射時だけ。
   vec2 s=P.xz*1.3;vec2 si=floor(s);float hs=fract(sin(dot(si,vec2(41.3,289.1)))*9137.7);
   float spot=(1.-smoothstep(.02,.055,length(fract(s)-.2-.6*vec2(hs,fract(hs*7.3)))))*step(.62,hs)*vis*(1.-after)*fine*step(.5,base.g);
   result+=spot*.32*(.5+.5*cos(6.2832*(vec3(0.,.33,.67)+length(fract(s)-.5)*9.)));
  }else if(U.x<8.5){
   float grit=texture2D(grain,P.xz*.93).g,broad=texture2D(grain,P.xz*.17).r;
   if(U.y<.16*grit)discard;
   result=base*(.70+.34*grit+.16*broad)*fill*1.12;
  }else if(U.x<9.5){
   float back=pow(max(0.,dot(-view,sun)),2.)*vis*(1.-after);
   result=base*(.45+.75*U.y)*(fill*1.08+vec3(.34,.38,.12)*back);
  }else if(U.x<10.5){
   result=mix(base*.62*fill+vec3(.05),base*mix(1.,2.3,late),mix(.18,1.,late));
  }else if(U.x<12.5){
   vec2 d=abs(fract(P.xz/.055)-.5);
   float raised=1.-smoothstep(.17,.24,length(d));
   result=base*fill*(1.02+.16*raised*(1.-smoothstep(.2,.7,fwidth(P.x/.055))));
  }else{
   vec3 ray=reflect(-view,n);
   result=base*fill*(.72+.38*max(0.,ray.y))+vec3(.32)*pow(max(0.,dot(ray,sun)),24.)*vis*(1.-after);
  }
 }else if(max(night,after)>.01){
  // 返却所の天井灯と、赤い糸の足元の灯。どちらも夜だけ周囲へ回る。
  float late=max(night,after);
  vec2 room=P.xz-vec2(21.2,-45.2);
  float shop=(1.-smoothstep(4.,9.,length(room)*1.6+max(0.,P.y-2.4)*3.));
  vec2 words=P.xz-vec2(31.7,6.2);
  float redLamp=1./(1.+.10*dot(words,words));
  vec2 slopeLamp=P.xz-vec2(29.,-7.);
  vec3 local=vec3(.05,.052,.06)+vec3(.76,.73,.66)*shop*(.75+.25*abs(n.y))+vec3(.42,.05,.035)*redLamp+vec3(.10,.09,.075)/(1.+.02*dot(slopeLamp,slopeLamp));
  vec2 white=P.xz-vec2(18.5,-23.);
  local+=vec3(.42,.41,.41)/(1.+.03*dot(white,white));
  vec2 desk=P.xz-vec2(9.,-12.);
  local+=vec3(.42,.41,.39)/(1.+.05*dot(desk,desk));
  result=mix(result,base*local,late);
 }
`
export function solid(light,geometry){
 const m=light.material(0,null,[1,1,1],true)
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!m.fragmentShader.includes(end))throw Error('X01 共通材の差込位置を確認できません')
 m.fragmentShader=m.fragmentShader.replace(end,finish+end)
 const mesh=new T.Mesh(geometry,m);mesh.name='X01 展示と什器'
 return mesh
}
