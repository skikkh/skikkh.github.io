// 超時空シアター「499秒 わたしの合体」のゴーグル内。公式の静止画で形と色を確かめられた
// 三場面（海の群れ、いのちの鎖、光る大樹を囲む30人）だけを、線と粒の立体で組み立て直す。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {common,veiled} from './hall-x06-light.js'
import {world,theatre,benches} from './hall-x06-plan.js'
const pi=Math.PI,[cx,,cz]=world(theatre.c[0],0,theatre.c[1]),ground=theatre.y
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const random=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}

// 画面を向く帯と丸い粒。座標は客席の円の中心から。
function strands(){
 const pos=[],other=[],look=[],col=[],idx=[]
 const put=(p,q,side,w,phase,end,c)=>{pos.push(cx+p[0],p[1],cz+p[2]);other.push(cx+q[0],q[1],cz+q[2]);look.push(side,w,phase,end);col.push(...c)}
 const quad=()=>{const n=pos.length/3-4;idx.push(n,n+1,n+2,n,n+2,n+3)}
 return {
  line(a,b,wa,wb,ca,cb=ca,phase=0){put(a,b,-1,wa,phase,0,ca);put(a,b,1,wa,phase,0,ca);put(b,a,-1,wb,phase,0,cb);put(b,a,1,wb,phase,0,cb);quad()},
  dot(p,r,c,phase=0){put(p,p,-1,r,phase,-1,c);put(p,p,1,r,phase,-1,c);put(p,p,1,r,phase,1,c);put(p,p,-1,r,phase,1,c);quad()},
  path(list,w,c,phase=0){for(let i=1;i<list.length;i++)this.line(list[i-1],list[i],w,w,c,c,phase)},
  geometry(){
   const g=new T.BufferGeometry()
   for(const [k,v,n] of [['position',pos,3],['other',other,3],['look',look,4],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
   g.setIndex(idx);g.computeBoundingSphere();return g
  }
 }
}
function sea(mobile){
 const s=strands(),r=random(97),fish=[]
 for(let i=0;i<(mobile?420:900);i++){const t=r()*2*pi,R=1.5+7.5*Math.sqrt(r());fish.push([R,t,-.9+7*r(),r(),r()])}
 fish.sort((a,b)=>b[0]-a[0])
 for(const [R,t,y,phase,q] of fish){
  const l=.24+.2*q,d=unit([-Math.sin(t),.34*(q-.5),Math.cos(t)]),p=[R*Math.cos(t),y,R*Math.sin(t)],back=mix([.008,.045,.085],[.02,.1,.17],q),belly=mix([.05,.22,.34],[.2,.42,.55],q*q)
  const at=k=>add(p,d,l*k)
  s.line(at(.5),at(.24),.004,.1*l,back,back,phase);s.line(at(.24),at(-.18),.1*l,.075*l,back,back,phase);s.line(at(-.18),at(-.4),.075*l,.016*l,back,back,phase);s.line(at(-.4),at(-.54),.016*l,.1*l,back,back,phase)
  s.line(add(at(.36),[0,-.045*l,0]),add(at(-.3),[0,-.035*l,0]),.02*l,.012*l,belly,belly,phase)
 }
 for(let i=0;i<(mobile?260:620);i++){const t=r()*2*pi,R=.9*Math.sqrt(r());s.dot([R*Math.cos(t),.6+5.6*r(),R*Math.sin(t)],.008+.03*r()*r(),mix([.05,.5,.62],[.3,.95,1],r()),r())}
 return s.geometry()
}
function helix(mobile){
 const s=strands(),r=random(53),bright=[[.2,.75,.95],[.85,.2,.75],[.7,.86,.95],[.95,.8,.35],[.25,.45,.95],[.4,.9,.8]],teal=[[.03,.34,.33],[.05,.42,.38]],blue=[[.12,.22,.62],[.2,.34,.8]]
 for(const [a,b,R,c,k] of [
  [[-2.7,6,-1.2],[-1.0,-1.3,1.7],.27,bright,1],[[.4,5.2,0],[-1.3,-1.2,.7],.5,bright,1.5],[[.4,5.2,0],[1.4,-1.4,1.5],.33,bright,1.1],[[.4,5.1,0],[3.7,-1.2,-1.3],.31,bright,1],
  [[-.6,6.5,-2.9],[1.8,-1.8,-3.4],.17,blue,.7],[[-1.6,6,3],[-3.2,-1.5,3.2],.24,bright,.9],[[-8,.7,-5],[7,2.3,-5.6],.38,teal,1],[[1.8,3.2,-5],[7.5,6.4,-4],.4,teal,1.2],[[-7.5,-.8,5.2],[7,4.4,5.6],.4,teal,1.1],[[6,-1,-4],[6.4,6,3.4],.36,teal,1]]){
  const D=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...D),d=unit(D),u=unit([d[1],-d[0],.31*d[0]+.02]),w=unit([d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]]),v=[w[1]*d[2]-w[2]*d[1],w[2]*d[0]-w[0]*d[2],w[0]*d[1]-w[1]*d[0]]
  const turns=L/(R*7.2),n=Math.round(turns*(mobile?14:24)),p=(i,o)=>{const t=i/n*turns*2*pi+o;return add(add(add(a,D,i/n),v,R*Math.cos(t)),w,R*Math.sin(t))}
  for(let i=0;i<n;i++){
   for(const o of [0,2.45]){const tone=pick(c,r);s.line(p(i,o),p(i+1,o),.006*k,.006*k,tone.map(q=>q*.55));s.dot(p(i+.5*r(),o),(.018+.012*r())*k,tone)}
   if(i%2===0){const f=p(i,0),g=p(i,2.45);for(let j=1;j<6;j++)s.dot(mix(f,g,j/6),(.014+.008*r())*k,pick(c,r));s.line(f,g,.004*k,.004*k,c[0].map(q=>q*.4))}
  }
 }
 // 漂う粒と細い波線
 for(let i=0;i<(mobile?500:1500);i++){const t=r()*2*pi,R=2+8*r();s.dot([R*Math.cos(t),-1.2+7.5*r(),R*Math.sin(t)],.004+.007*r(),mix([.1,.34,.4],[.62,.7,.8],r()),r())}
 for(let j=0;j<4;j++){const l=[];for(let i=0;i<=44;i++){const t=i/44;l.push([-6+12*t,.5+j*1.1+1.6*t+.32*Math.sin(t*15+j),-3.6+j*2.2+.3*Math.cos(t*13+j)])}s.path(l,.004,[.16,.36,.36])}
 return s.geometry()
}
const pick=(list,r)=>list[Math.floor(r()*list.length)]
function grove(mobile){
 const s=strands(),r=random(29),rough=k=>[(r()-.5)*k,(r()-.5)*k,(r()-.5)*k]
 const branch=(p,d,len,w,depth,near,far)=>{
  const c=mix(far,near,Math.min(1,w/.016))
  for(let k=0;k<3;k++){d=unit(add(add(d,rough(.5)),[0,.05,0]));const q=add(p,d,len/3);s.line(p,q,w*(1-.12*k),w*(.88-.12*k),c);p=q}
  if(depth)for(let i=0,n=2+(r()<.42);i<n;i++)branch(p,unit(add(d,rough(1.5))),len*(.66+.18*r()),w*.63,depth-1,near,far)
 }
 // 中央の大樹。幹は寄り合う線の束で、中ほどに赤い筋が通る。
 for(let i=0;i<34;i++){
  const t=i*2.4+r()*.3,f=q=>[Math.cos(t+q*.5)*q,Math.sin(t+q*.5)*q],[a,b]=f(.62+.16*r()),[c,d]=f(.3),[e,g]=f(.2),[h,k]=f(.17+.05*r()),y=1.75+.9*r()
  const color=i%5===0?[.62,.07,.04]:i%3?[.46,.62,.26]:[.62,.56,.2]
  s.path([[a,ground+.02,b],[c,.42,d],[e,1.05,g],[h,y,k]],.008,color)
  if(i<(mobile?10:17))branch([h,y,k],unit([Math.cos(t)*(i%3?.95:.3),.6+.7*r(),Math.sin(t)*(i%3?.95:.3)]),1.25+.35*r(),.021,mobile?4:5,[.5,.66,.3],[.13,.5,.4])
 }
 // まわりの森
 for(let i=0;i<22;i++){const t=(i+.3*r())*2*pi/22,R=8.4+4.4*r(),x=R*Math.cos(t),z=R*Math.sin(t),y=1.6+.8*r(),red=i%4===0
  for(let j=0;j<3;j++)s.path([[x+rough(.3)[0],0,z+rough(.3)[1]],[x+.05*j,y*.5,z],[x,y,z]],.012,red?[.4,.05,.035]:[.05,.25,.2])
  for(let j=0;j<4;j++)branch([x,y,z],unit([rough(2)[0],1.1,rough(2)[1]]),1.25,.02,mobile?2:3,red?[.22,.2,.09]:[.07,.34,.27],[.025,.25,.25])}
 // 床を這う根と淡い茸
 for(let i=0;i<(mobile?50:96);i++){let t=r()*2*pi,R=.45;const l=[],c=[[.55,.06,.035],[.5,.27,.08],[.36,.42,.36],[.12,.36,.27]][i%4];const n=9+Math.floor(6*r());for(let k=0;k<n;k++){l.push([R*Math.cos(t),ground+.03+.025*r(),R*Math.sin(t)]);R+=.36;t+=(r()-.5)*.42/Math.max(.6,R*.5)}s.path(l,.004+.005*r(),c)}
 for(let i=0;i<56;i++){const t=r()*2*pi,R=1.4+3.3*Math.sqrt(r()),x=R*Math.cos(t),z=R*Math.sin(t),h=.07+.07*r();s.line([x,ground,z],[x,ground+h,z],.006,.004,[.4,.34,.3]);for(let k=0;k<5;k++)s.dot([x+rough(.05)[0],ground+h+.012*k,z+rough(.05)[1]],.026-.004*k,[.62,.5,.44])}
 // 30席に座る人の輪郭
 for(const [from,to,count] of benches)for(let i=0;i<count;i++){
  const a=(from+(to-from)*(i+.5)/count)*pi/180,[qx,,qz]=world(theatre.c[0]+5.36*Math.cos(a),0,theatre.c[1]+5.36*Math.sin(a)),bx=qx-cx,bz=qz-cz,m=Math.hypot(bx,bz),n=[-bx/m,-bz/m],t=[n[1],-n[0]]
  const P=(x,y,z)=>[bx+t[0]*x+n[0]*z,ground+y,bz+t[1]*x+n[1]*z],pale=[.5,.62,.58],lean=.04+.05*r()
  const loop=(k,f,w=.0055)=>s.path(Array.from({length:k+1},(_,j)=>P(...f(j/k*2*pi))),w,pale)
  loop(12,q=>[.082*Math.sin(q),1.2+.115*Math.cos(q),lean+.02]);loop(12,q=>[0,1.2+.115*Math.cos(q),lean+.02+.1*Math.sin(q)])
  loop(14,q=>[Math.sin(q)*(.17+.035*Math.cos(q)),.74+.29*Math.cos(q),lean*(.5+.5*Math.cos(q))]);loop(12,q=>[0,.74+.29*Math.cos(q),lean*(.5+.5*Math.cos(q))+.1*Math.sin(q)])
  for(const h of [.6,.78,.94])loop(10,q=>[.17*Math.sin(q),h,lean*.6+.095*Math.cos(q)],.003)
  for(const x of [-1,1]){
   for(const o of [-.028,.028])s.path([P(x*(.2+o),.98,lean),P(x*(.245+o),.73,.05),P(x*(.13+o*.6),.56,.32)],.005,pale)
   for(const o of [-.05,.05])s.path([P(x*(.1+o*.8),.5+o,.02),P(x*(.105+o*.7),.47+o,.42),P(x*.105,.44,.46+o),P(x*.105,.08,.4+o*.7),P(x*.11,.02,.56)],.005,pale)
  }
 }
 return s.geometry()
}
const strandVertex=`
attribute vec3 other;attribute vec4 look;
uniform float time,spin,sway;uniform vec2 centre;
varying vec3 C;varying vec2 Q;varying float E;
vec3 drift(vec3 p,float phase){float a=spin*time*(.55+.9*phase),s=sin(a),c=cos(a);vec2 q=p.xz-centre;p.xz=centre+vec2(c*q.x-s*q.y,s*q.x+c*q.y);p.y+=sway*sin(time*.6+phase*41.);return p;}
void main(){
 vec3 here=drift(position,look.z);
 vec4 a=projectionMatrix*viewMatrix*vec4(here,1.),b=projectionMatrix*viewMatrix*vec4(drift(other,look.z),1.);
 float px=projectionMatrix[0][0],py=projectionMatrix[1][1],w=max(look.y*py,.0012*a.w),d=distance(here,cameraPosition);
 C=color*min(1.,.25+look.y*py/(.0012*max(a.w,.01)));Q=vec2(look.x,look.w);E=smoothstep(.45,1.15,d)*exp(-max(0.,d-4.)*.075);
 if(min(a.w,b.w)<.1){gl_Position=vec4(3.,3.,3.,1.);return;}
 if(abs(look.w)>.5)a.xy+=vec2(look.x*px/py,look.w)*w;
 else{vec2 v=(b.xy/b.w-a.xy/a.w)*vec2(py/px,1.);v=length(v)<1e-6?vec2(1.,0.):normalize(v);a.xy+=vec2(-v.y*px/py,v.x)*look.x*w;}
 gl_Position=a;
}`
function strandMaterial(light,centre,{glow,spin=0,sway=0}){
 return new T.ShaderMaterial({uniforms:{...light.uniforms,centre:{value:centre},spin:{value:spin},sway:{value:sway},fade:{value:0}},vertexColors:true,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:glow?T.OneFactor:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,vertexShader:strandVertex,
 fragmentShader:`uniform float captureFloor,fade;varying vec3 C;varying vec2 Q;varying float E;
void main(){
 // 水面などの写し込みには出さない。
 if(captureFloor> -19.)discard;
 float a=abs(Q.y)>.001?1.-smoothstep(.45,1.,dot(Q,Q)):1.;
 gl_FragColor=vec4(C${glow?'*1.5':''},a*E*fade);
}`})
}
function domeMaterial(light,centre){
 return new T.ShaderMaterial({uniforms:{...light.uniforms,centre:{value:centre},scenes:{value:new T.Vector3()},fade:{value:0}},transparent:true,depthFunc:T.AlwaysDepth,depthWrite:false,side:T.DoubleSide,...veiled,vertexShader:`varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 P;uniform vec2 centre;uniform vec3 scenes;uniform float fade;`+air+common+`
void main(){
 if(captureFloor> -19.)discard;
 vec3 d=normalize(P-cameraPosition),c=vec3(0.);
 if(scenes.x>.001){
  float u=d.y*.5+.5;vec3 water=mix(vec3(.004,.05,.17),vec3(.008,.17,.46),smoothstep(.1,.6,u));water=mix(water,vec3(.02,.5,.82),smoothstep(.6,.98,u));
  vec2 s=d.xz/max(d.y,.14);water+=vec3(.12,.4,.5)*pow(1.-abs(sin(s.x*2.6+time*.4+noise(s*1.7+time*.2)*4.)),4.)*smoothstep(.7,.95,u);
  vec2 to=normalize(centre-cameraPosition.xz+vec2(1e-4)),side=vec2(-to.y,to.x);float ahead=dot(to,d.xz),x=dot(side,d.xz)/max(ahead,.05);
  water+=vec3(.03,.42,.55)*exp(-x*x*22.)*step(.02,ahead)*smoothstep(-.12,.5,d.y)*(.45+.55*noise(vec2(x*60.,d.y*50.-time*1.6)));
  water+=vec3(.01,.06,.08)*cloudy(d.xz/max(-d.y,.15)*1.3)*(1.-smoothstep(.25,.45,u));
  c+=water*scenes.x;
 }
 if(scenes.y>.001)c+=(vec3(.0015,.002,.007)+vec3(.006,.009,.035)*pow(cloudy(d.xy*3.+d.z*2.),2.))*scenes.y;
 if(scenes.z>.001){
  vec3 wood=vec3(.0015,.006,.011)+vec3(.0,.028,.032)*exp(-abs(d.y-.06)*7.);
  if(d.y>.03){vec2 g=vec2(atan(d.z,d.x)*30.,d.y*44.);float h=hash(floor(g));wood+=vec3(.5,.62,.6)*step(.9,h)*(1.-smoothstep(.04,.05+.13*fract(h*37.),length(fract(g)-.5)))*(.6+.4*sin(time*1.3+h*80.));}
  else if(d.y< -.03){
   float t=(${ground.toFixed(3)}-cameraPosition.y)/d.y;vec2 p=cameraPosition.xz+d.xz*t-centre;float r=length(p);
   for(int k=0;k<2;k++){vec2 g=p*(k==0?13.:23.)+float(k)*5.3,i=floor(g);float h=hash(i),q=fract(h*17.);vec3 tone=q>.9?vec3(.7,.05,.03):mix(vec3(.06,.55,.03),vec3(.36,.74,.07),q);
    wood+=tone*(1.-smoothstep(.1,.34,length(fract(g)-.5-.22*(vec2(h,q)-.5))))*(.2+.8*fract(h*7.))*(1.-smoothstep(2.4,4.9,r))/(1.+t*t*.012);}
   wood+=vec3(.008,.045,.004)*(1.-smoothstep(1.,4.6,r));
  }
  c+=wood*scenes.z;
 }
 gl_FragColor=vec4(c,fade);
}`})
}
// 席の前で静止した時間から場面を選ぶ。順番は推定、時間は約12分の本編を縮めた値。
export const visionAt=u=>{const e=(l,h)=>Math.max(0,Math.min(1,(u-l)/(h-l)));return {on:u>11.5&&u<113,scenes:[1-e(43,46),e(43,46)*(1-e(74,77)),e(74,77)]}}
export function goggles(light,mobile){
 const centre=new T.Vector2(cx,cz),empty=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));g.setIndex([0,1,2]);g.computeBoundingSphere();return g}
 const dome=new T.Mesh(new T.SphereGeometry(3,48,32),domeMaterial(light,centre))
 const layers=[[sea,{glow:false,spin:.11,sway:.05}],[helix,{glow:true,sway:.03}],[grove,{glow:true}]].map(([make,o],i)=>{const m=new T.Mesh(empty(),strandMaterial(light,centre,o));m.userData.make=make;m.renderOrder=22+i;return m})
 const parts=[dome,...layers];dome.renderOrder=21
 parts.forEach((m,i)=>{m.name='X06 ゴーグル内の'+['背景','海の群れ','いのちの鎖','大樹と30人'][i];m.userData.group=68;m.visible=false;m.frustumCulled=false})
 let shown=0
 return {parts,
  // u は静止してからの秒。形は最初に見る時だけ、一コマに一場面ずつ作る。
  update(camera,u,dt,here=true){
   const {on,scenes}=visionAt(u)
   if(u>2){const next=layers.find(m=>m.userData.make);if(next){const g=next.userData.make(mobile);next.geometry.dispose();next.geometry=g;next.userData.make=null}}
   shown=here?Math.max(0,Math.min(1,shown+(on?dt/2.4:-dt/.9))):0
   dome.visible=shown>.002;dome.position.copy(camera.position);dome.material.uniforms.fade.value=shown*shown*(3-2*shown)
   // 後処理の陰影が客席の輪郭を拾わないよう、覆った後は背景の奥行きに置き換える。
   dome.material.depthWrite=shown>.6
   if(on)dome.material.uniforms.scenes.value.fromArray(scenes)
   const w=dome.material.uniforms.scenes.value
   layers.forEach((m,i)=>{const f=w.getComponent(i)*dome.material.uniforms.fade.value;m.material.uniforms.fade.value=f;m.visible=f>.003})
   return shown
  }}
}
