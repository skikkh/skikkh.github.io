// P19。来場者が持つ端末。受付から返却台まで視界の右下に付き、画面の内側だけに拡張表示が現れる。
// 写真で確認した表示のうち、鮭、オーロラ、塔、列車、星を独自の簡略形で作る。人物と音声は再現しない。
import * as T from './lib/three.module.min.js'
import {wrap} from './light.js'
import {Kit,C,S,world,rand} from './hall-p19-kit.js'
const half=[.1235,.0890]
// 端末の筐体。原点は画面中央、-z が奥。
function casing(){
 const p=[],n=[],c=[],x=[]
 const put=(q,e,t)=>{p.push(...q);n.push(...e);c.push(t,t,t);return p.length/3-1}
 const face=(q,e,t)=>{const o=q.map(a=>put(a,e,t));x.push(o[0],o[1],o[2],o[0],o[2],o[3])}
 // 角丸の外枠と画面側の縁
 const loop=(w,h,r,z)=>{const o=[];for(const [a,b,t] of [[w-r,h-r,0],[-w+r,h-r,1],[-w+r,-h+r,2],[w-r,-h+r,3]])for(let j=0;j<=5;j++){const g=(t+j/5)*Math.PI/2;o.push([a+r*Math.cos(g),b+r*Math.sin(g),z,Math.cos(g),Math.sin(g)])}return o}
 const outer=loop(.150,.1165,.022,.006),front=loop(.146,.1125,.02,.012),inner=loop(half[0]+.004,half[1]+.004,.005,.0115),deep=loop(half[0],half[1],.003,.004),back=loop(.146,.1125,.02,-.012)
 const band=(a,b,t,bezel)=>{for(let j=0;j<a.length;j++){const q=(j+1)%a.length,e=[a[j][3]*.8,a[j][4]*.8,.5];const o=[[...a[j].slice(0,3)],[...a[q].slice(0,3)],[...b[q].slice(0,3)],[...b[j].slice(0,3)]].map(v=>put(v,bezel?[0,0,1]:e,t));x.push(o[0],o[1],o[2],o[0],o[2],o[3])}}
 band(outer,front,.70);band(front,inner,.66,true);band(inner,deep,.03);band(back,outer,.5)
 // 上辺の細い通風口と、下から手前へ折れる丸い持ち手
 face([[-.128,.1055,.0125],[-.106,.1055,.0125],[-.106,.1035,.0125],[-.128,.1035,.0125]],[0,0,1],.05)
 const pipe=[[0,-.1,-.004],[0,-.135,-.002],[0,-.2,.022],[0,-.29,.058]]
 for(let j=1;j<pipe.length;j++){const a=pipe[j-1],b=pipe[j],o=[];for(const q of [a,b])for(let i=0;i<10;i++){const t=i/10*Math.PI*2;o.push(put([q[0]+.0165*Math.cos(t),q[1]-.004*Math.sin(t),q[2]+.0165*Math.sin(t)],[Math.cos(t),0,Math.sin(t)],.66))}for(let i=0;i<10;i++){const l=(i+1)%10;x.push(o[i],o[l],o[l+10],o[i],o[l+10],o[i+10])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('tone',new T.Float32BufferAttribute(c,3));g.setIndex(x)
 return g
}
// 画面越しに見える立体。info=(動き,位相,半径,高さ)、scene は表示する部屋。
function scenes(mobile){
 const p=[],n=[],c=[],i=[],o=[],x=[]
 const vert=(q,e,t,a,z)=>{p.push(...q);n.push(...e);c.push(...t);i.push(...a);o.push(z);return p.length/3-1}
 const add=(k,z,a=[0,0,0,0])=>{const b=p.length/3;for(let j=0;j<k.size;j++)vert(k.p.slice(j*3,j*3+3),k.n.slice(j*3,j*3+3),k.c.slice(j*3,j*3+3),a,z);for(const v of k.x)x.push(b+v)}
 // 鮭。紡錘形の胴、二つに割れた尾、背びれと胸びれ。
 const fish=(a,size,tint)=>{
  const row=[],L=[[0,.006],[.05,.055],[.16,.10],[.34,.128],[.52,.118],[.7,.08],[.84,.042],[.9,.036]]
  for(const [t,r] of L){const q=[];for(let j=0;j<10;j++){const g=j/10*Math.PI*2,y=Math.cos(g)*r,u=Math.sin(g)*r*.56,b=Math.cos(g);q.push(vert([(.5-t)*size,y*size,u*size],[.15,Math.cos(g),Math.sin(g)],b>.35?[.16,.23,.20]:b>-.35?tint:[.78,.77,.72],a,2))}row.push(q)}
  for(let j=1;j<row.length;j++)for(let g=0;g<10;g++){const h=(g+1)%10;x.push(row[j-1][g],row[j-1][h],row[j][h],row[j-1][g],row[j][h],row[j][g])}
  const fin=(l,t)=>{const q=l.map(v=>vert(v.map(b=>b*size),[0,0,1],t,a,2));for(let j=2;j<q.length;j++)x.push(q[0],q[j-1],q[j])}
  fin([[-.39,.0,0],[-.52,.13,0],[-.47,0,0],[-.52,-.13,0]],[.24,.27,.24]);fin([[.06,.12,0],[-.04,.2,0],[-.12,.115,0]],[.2,.25,.22]);fin([[-.2,.08,0],[-.26,.13,0],[-.28,.06,0]],[.24,.27,.24]);fin([[.22,-.07,.05],[.1,-.13,.13],[.12,-.07,.06]],[.5,.42,.38]);fin([[.22,-.07,-.05],[.1,-.13,-.13],[.12,-.07,-.06]],[.5,.42,.38]);fin([[-.06,-.11,0],[-.16,-.17,0],[-.16,-.1,0]],[.4,.36,.32])
 }
 const r=rand(909);for(let j=0;j<(mobile?12:20);j++)fish([1,r()*6.283,.45+.55*r(),1.15+1.6*r()],.72+.36*r(),j%3?[.50,.55,.54]:[.66,.36,.30])
 // 高柱に重なる塔。上へ細る軸、展望部、上の小さな球、尖塔。足元に高層の建物。
 {const k=new Kit(),a=[243.9,55.02],z=3,g=[.62,.52,.46];const prof=[[.52,1.0],[.34,1.9],[.24,3.2],[.19,4.75],[.18,5.0]]
  k.lathe(a,prof,g,0,0,6);for(let j=0;j<3;j++){const t=j/3*Math.PI*2+.3;for(let l=1;l<4;l++){const [u,y]=prof[l-1],[w,h]=prof[l];k.rod([a[0]+u*1.12*Math.cos(t),y,a[1]+u*1.12*Math.sin(t)],[a[0]+w*1.12*Math.cos(t),h,a[1]+w*1.12*Math.sin(t)],.05,[.72,.61,.53],0,0,4)}}
  k.lathe(a,[[.18,4.98],[.36,5.06],[.52,5.18],[.54,5.28],[.44,5.34],[.44,5.44],[.36,5.52],[.2,5.6],[.13,5.66]],[.80,.70,.62],0,0,28);k.lathe(a,[[.545,5.2],[.555,5.24]],[1.2,.35,.22],0,0,28);k.lathe(a,[[.13,5.66],[.11,6.2],[.17,6.24],[.17,6.34],[.08,6.4],[.05,6.9],[.02,7.5]],[.75,.64,.57],0,0,12)
  for(const [s,v,w,d,h,q] of [[243.05,55.5,.26,.26,2.3,0],[243.3,55.95,.22,.24,1.7,1],[242.8,54.95,.24,.24,1.95,1],[244.75,55.75,.3,.24,2.05,0],[245.1,55.25,.26,.26,2.5,1],[242.75,55.75,.2,.2,1.45,0],[243.75,56.05,.24,.2,1.55,0],[244.35,56.05,.2,.2,1.85,1]]){k.box([s,h/2+.35,v],[w,h-.7,d],q?[.34,.42,.56]:[.60,.42,.34],0,0);for(let y=.8;y<h-.06;y+=.085)k.box([s,y,v],[w+.006,.024,d+.006],q?[.56,.64,.78]:[.86,.66,.46],0,0)}
  add(k,3)}
 // 斜面の氷を回る列車と針葉樹
 {const cs=249.35,cv=59.75,k=new Kit(),q=rand(31);const at=(g,rr)=>[cs+rr*Math.cos(g),cv+rr*1.08*Math.sin(g)]
  for(let j=0;j<40;j++){const g=2.05+j/40*2.2,h=2.05+(j+1)/40*2.2,a=at(g,1.42),b=at(h,1.42),e=at(g,1.72),d=at(h,1.72);k.poly([[a[0],1.32,a[1]],[b[0],1.32,b[1]],[d[0],1.32,d[1]],[e[0],1.32,e[1]]],[.86,.88,.94],0,0);if(j%2)k.box([(a[0]+e[0])/2,1.335,(a[1]+e[1])/2],[.2,.02,.04],[.2,.13,.09],0,0,g)}
  for(let j=0;j<26;j++){const g=2.0+q()*2.3,[s,v]=at(g,1.16+.2*q()),h=.3+.34*q(),b=1.3+.25*q();for(let l=0;l<3;l++)k.lathe([s,v],[[h*(.27-.07*l),b+h*.27*l],[.0,b+h*(.45+.27*l)]],[.05,.15+.03*q(),.07],0,0,6);k.rod([s,b-.1,v],[s,b+.06,v],.012,[.2,.13,.08],0,0,4)}
  add(k,3)
  for(let j=0;j<7;j++){const t=j===0?[.62,.07,.06]:j%2?[.10,.10,.11]:[.19,.13,.10];for(const [d,y,h,q] of [[.115,.05,.02,[.05,.05,.05]],[.105,.12,.12,t]]){const f=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,e])=>[a*d,e*.045]);for(let l=0;l<4;l++){const a=f[l],e=f[(l+1)%4],m=[a[1]===e[1]?0:1,0,a[0]===e[0]?0:1],o=[[a[0],y-h/2,a[1]],[e[0],y-h/2,e[1]],[e[0],y+h/2,e[1]],[a[0],y+h/2,a[1]]].map(v=>vert(v,m,q,[2,j*.062,1.57,1.33],3));x.push(o[0],o[1],o[2],o[0],o[2],o[3])}const o=f.map(a=>vert([a[0],y+h/2,a[1]],[0,1,0],q.map(v=>v*1.3),[2,j*.062,1.57,1.33],3));x.push(o[0],o[1],o[2],o[0],o[2],o[3])}}
 }
 const g=new T.BufferGeometry();for(const [name,a,s] of [['position',p,3],['normal',n,3],['tone',c,3],['info',i,4],['scene',o,1]])g.setAttribute(name,new T.Float32BufferAttribute(a,s));g.setIndex(x)
 return g
}
// 光だけの表示。オーロラの幕三枚と宇宙の星。
function glows(){
 const p=[],a=[],o=[],x=[]
 for(let l=0;l<3;l++){const n=64,b=p.length/3;for(let j=0;j<=n;j++)for(const h of [0,1]){const t=j/n,s=234.4+17.4*t,v=55.4+4.1*l+1.2*Math.sin(t*7+l*2)+.5*Math.sin(t*17+l),q=world(s,v);p.push(q[0],4.0+l*.3+h*3.9,q[1]);a.push(t,h,l);o.push(3)}for(let j=0;j<n;j++){const q=b+j*2;x.push(q,q+2,q+3,q,q+3,q+1)}}
 const r=rand(515);for(let j=0;j<230;j++){const g=r()*6.283,u=2.4+r()*2,y=.6+4.2*r(),q=world(255.7+u*Math.cos(g)*.72,60.8+u*1.4*Math.sin(g)),w=.012+.022*r()*r(),b=p.length/3;for(const [e,f] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(q[0]+e*w*Math.sin(g),y+f*w,q[1]+e*w*Math.cos(g));a.push(e,f,9);o.push(4)}x.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('info',new T.Float32BufferAttribute(a,3));g.setAttribute('scene',new T.Float32BufferAttribute(o,1));g.setIndex(x)
 return g
}
export function tablet(light,mobile){
 const pane={center:wrap(new T.Vector3(0,-50,0)),right:wrap(new T.Vector3(1,0,0)),up:wrap(new T.Vector3(0,1,0)),facing:wrap(new T.Vector3(0,0,1)),place:wrap(0),glow:wrap(.3)}
 const uniforms={...light.uniforms,...pane}
 // 視線が画面の矩形を通る場合だけ残す
 const window=`
uniform vec3 center,right,up,facing;
bool outside(vec3 p){
  vec3 d=p-cameraPosition;float t=dot(center-cameraPosition,facing)/min(-.0001,dot(d,facing));
  vec3 h=cameraPosition+d*t-center;
  return t<0.||abs(dot(h,right))>${half[0].toFixed(4)}||abs(dot(h,up))>${half[1].toFixed(4)};
}`
 const body=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
attribute vec3 tone;varying vec3 N,H,P;
void main(){N=mat3(modelMatrix)*normal;H=tone;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,fragmentShader:`
uniform float glow,place;varying vec3 N,H,P;
void main(){
  vec3 n=normalize(N),e=normalize(cameraPosition-P);if(dot(n,e)<0.)n=-n;
  // 周囲の光で筐体の色が変わる。水面の部屋では緑、氷では冷たい白。
  vec3 tint=place<1.5?vec3(.95,.82,.68):place<2.5?vec3(.36,.72,.62):place<3.5?vec3(.62,.68,.74):vec3(.62,.60,.60);
  gl_FragColor=vec4(H*tint*(.20+.42*max(0.,n.y*.7+n.z*.2+.3)+.22*pow(max(0.,dot(n,e)),2.)),1.);
}`})
 const scene=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
attribute vec3 tone;attribute vec4 info;attribute float scene;
uniform float time,place;varying vec3 P,N,H;
const vec2 along=vec2(${C},${S}),across=vec2(${S},${-C});
void main(){
  vec3 p=position,n=normal;H=tone;
  if(info.x>.5&&info.x<1.5){
    // 川の部屋をゆっくり巡る群れ。尾ほど左右に振れる。
    float a=info.y+time*(.10+.05*info.z),r=info.z;vec2 c=vec2(241.15+5.2*r*cos(a),49.5+2.5*r*sin(a)),d=normalize(vec2(-5.2*sin(a),2.5*cos(a)));
    float bend=.10*sin(time*4.+info.y*5.+p.x*7.)*(1.-smoothstep(-.45,.12,p.x));
    vec2 side=vec2(-d.y,d.x),q=c+d*p.x+side*(p.z+bend);
    p=vec3(dot(q,vec2(along.x,across.x)),info.w+p.y+.12*sin(time*.4+info.y*3.),dot(q,vec2(along.y,across.y)));
    vec2 m=d*n.x+side*n.z;n=vec3(dot(m,vec2(along.x,across.x)),n.y,dot(m,vec2(along.y,across.y)));
  }else if(info.x>1.5){
    float t=fract(time*.018-info.y+1.),a=mix(2.05,4.25,t),k=smoothstep(0.,.03,t)*(1.-smoothstep(.97,1.,t));
    vec2 c=vec2(249.35+info.z*cos(a),59.75+info.z*1.08*sin(a)),d=normalize(vec2(-sin(a),1.08*cos(a))),q=c+(d*p.x+vec2(-d.y,d.x)*p.z)*k;
    p=vec3(dot(q,vec2(along.x,across.x)),info.w+p.y*k,dot(q,vec2(along.y,across.y)));
  }
  if(abs(scene-place)>.5)p=cameraPosition;
  P=p;N=n;
  // 投影位置を保ったまま視点へ寄せ、実物の氷より手前に重ねる。
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+(p-cameraPosition)*.09,1.);
}`,fragmentShader:`
varying vec3 P,N,H;uniform float time;`+window+`
void main(){
  if(outside(P))discard;
  vec3 n=normalize(N),e=normalize(cameraPosition-P);if(dot(n,e)<0.)n=-n;
  gl_FragColor=vec4(H*(.46+.42*max(0.,n.y)+.26*max(0.,dot(n,normalize(vec3(.4,.3,.6))))),1.);
}`})
 const glow=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
attribute vec3 info;attribute float scene;uniform float time,place;varying vec3 P,Q;
void main(){
  P=position;Q=info;if(info.z<5.)P+=vec3(.5*sin(info.x*11.+time*.21+info.z),0.,.5*sin(info.x*9.-time*.17));
  if(abs(scene-place)>.5)P=cameraPosition;
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+(P-cameraPosition)*.09,1.);
}`,fragmentShader:`
varying vec3 P,Q;uniform float time;`+window+`
void main(){
  if(outside(P))discard;
  if(Q.z>5.){float r=length(Q.xy);gl_FragColor=vec4(vec3(.75,.82,1.)*pow(max(0.,1.-r),2.)*1.3,1.);return;}
  float rays=.5+.5*sin(Q.x*46.+4.*sin(Q.x*7.+time*.18)+Q.z*2.);rays*=.55+.45*sin(Q.x*13.-time*.12);
  float h=smoothstep(0.,.10,Q.y)*pow(max(0.,1.-Q.y),1.5),k=smoothstep(0.,.08,Q.x)*(1.-smoothstep(.92,1.,Q.x));
  vec3 c=mix(vec3(.10,.92,.20),vec3(.05,.55,.62),smoothstep(.25,.9,Q.y+.25*sin(Q.x*5.+Q.z)));
  gl_FragColor=vec4(c*(.25+.75*rays)*h*k*.85,1.);
}`})
 // 画面のガラス。わずかに明るく、待機中は赤いカエデの光を出す。
 const glass=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
varying vec2 Q;void main(){Q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec2 Q;uniform float place,time;
void main(){
  vec2 p=Q/vec2(${half[0]},${half[1]});
  if(place<1.5){
    // 待機画面。灰地に赤い光、上の白い帯、三つの釦。文字は写真で読めないため入れない。
    vec2 q=vec2(p.x,(p.y+1.05)*.82);float a=atan(q.x,q.y),r=length(q)*(1.+.16*cos(a*7.));
    vec3 c=mix(vec3(.95,.10,.05),vec3(.55,.54,.54),smoothstep(.42,.86,r));
    vec2 b=abs(p-vec2(0.,.78))-vec2(.27,.022);if(max(b.x,b.y)<0.)c=vec3(.95);
    for(int i=0;i<3;i++){vec2 d=abs(p-vec2(-.36+.36*float(i),-.62))-vec2(.145,.042);float m=max(d.x,d.y);if(m<0.&&(i==0||m>-.014))c=vec3(.95);}
    c+=vec3(.5,.28,.12)*exp(-420.*dot(p-vec2(0.,.12),p-vec2(0.,.12)));
    gl_FragColor=vec4(c,.97);return;
  }
  // 撮影中の画面。実際の景色が透け、縁だけが少し明るい。
  float edge=smoothstep(.93,1.,max(abs(p.x),abs(p.y)));vec2 b=abs(p-vec2(0.,.90))-vec2(.16,.012);
  // 川の部屋では、画面の中だけが深い青の水中になる。
  bool river=place<2.5;
  gl_FragColor=vec4(mix(river?mix(vec3(.02,.09,.32),vec3(.05,.42,.66),smoothstep(-.6,1.,p.y)):vec3(.16,.20,.24),vec3(.55,.62,.68),edge),mix(river?.58:.07,river?.62:.35,edge));
  if(max(b.x,b.y)<0.)gl_FragColor=vec4(.9,.9,.9,.75);
}`})
 const parts=[[casing(),body,'筐体'],[scenes(mobile),scene,'立体'],[glows(),glow,'光'],[new T.PlaneGeometry(half[0]*2,half[1]*2),glass,'画面']]
 const meshes=parts.map(([g,m,name],j)=>{const o=new T.Mesh(g,m);o.name='P19 端末 '+name;o.frustumCulled=false;o.visible=false;o.userData.group=56;o.renderOrder=[0,1,3,2][j];return o})
 const shift=new T.Vector3(),turn=new T.Quaternion(),tilt=new T.Quaternion().setFromEuler(new T.Euler(-.10,-.20,-.045))
 // 受付で受け取り、返却台の先で手を離す。
 const where=(s,v)=>s>247.9||s<233.6?0:v<45.7?s<246.8?1:0:v<53.4?2:s<252.35?3:0
 const later=(s,v)=>s>=252.35&&s<258.5&&v>54.4&&v<66.7&&!(s>257&&v<59)?4:0
 return {
  meshes,
  update(camera,seconds,s,v,y){
   const place=y>1.1&&y<2.4&&camera.isPerspectiveCamera?where(s,v)||later(s,v):0
   for(const m of meshes)m.visible=place>0
   if(!place)return
   const f=Math.tan(camera.fov*Math.PI/360),w=f*camera.aspect,d=.50
   // 画面の幅の約三分の一。縦長でも画面の外へ切れない。
   const k=Math.min(1,w*d*.40/.15),x=Math.max(0,w*d-.165*k),h=-f*d+.150*k
   shift.set(Math.min(x,.24),h,-d);turn.copy(camera.quaternion);shift.applyQuaternion(turn).add(camera.position);turn.multiply(tilt)
   for(const j of [0,3]){const m=meshes[j];m.position.copy(shift);m.quaternion.copy(turn);m.scale.setScalar(k);m.updateMatrixWorld()}
   pane.center.value.copy(shift);pane.right.value.set(1/k,0,0).applyQuaternion(turn);pane.up.value.set(0,1/k,0).applyQuaternion(turn);pane.facing.value.set(0,0,1).applyQuaternion(turn);pane.place.value=place
   meshes[1].visible=place===2||place===3;meshes[2].visible=place===3||place===4
  },
  dispose(){}
 }
}
