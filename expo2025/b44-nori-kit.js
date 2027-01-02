// のり結びの店内を1枚の不透明面・1枚の硝子・1枚の印刷面にまとめる部品。座標は b44-nori-plan.js の a（右）・y・q（店内方向）。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {X0,Z0,dx,dz,toWorld,leaf as slide,tables,chairs,chairBox,ceiling,wall} from './b44-nori-plan.js'
const {PI,cos,sin,hypot,min,max,abs,round,exp,ceil}=Math
// 面の種類。9＝文字を染めた布。20から先は印刷面で、20＝両面、21＝裏が白い紙、22＝裏へ透ける薄い紙、23＝切り抜き。
export const K={paint:0,metal:1,lamp:2,wood:3,cloth:4,concrete:5,mat:6,shell:7,glow:8,dyed:9,print:20,sheet:21,thin:22,cut:23}
const step=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// 右の壁沿いの埋込灯。西結02で位置を読めた3灯だけを強い明かりとして扱い、ほかは一様な明るさにする。
export const downlights=[[46.73,3.88],[46.77,1.87],[46.72,.75]]
// 会計台の手前と奥の列。6月の写真で読めた 1.63m 間隔。
export const rows=[[40.19,6.51],[41.81,6.51],[43.44,6.51],[45.06,6.51],[40.17,7.27],[41.81,7.27],[43.44,7.27]]
// 戸の上でのれんを照らす3灯。
export const spots=[[41.10,.78],[41.60,.80],[42.12,.82]]
export function lightAt(a,y,q,n){
 let l=.80+.13*max(0,n[1])-.26*max(0,-n[1])
 if(y>ceiling-.05)l=.86-.10*step(1.6,.2,q)
 else{
  l*=.90+.10*step(0,1.2,y)
  for(const [u,d]of downlights){const w=exp(-((q-d)**2)/.30);if(a>wall.r-.12)l+=.13*w*step(3.1,2.5,y)*step(.4,1.9,y);else if(n[1]>.5&&y<1.2)l+=.10*exp(-((a-u)**2+(q-d)**2)/.55)}
 }
 return min(1,l)
}
// 卓と椅子の下の床の暗がり。
export function under(a,q){
 let s=1
 const dim=([l,r,f,b],m,k)=>{const d=hypot(max(l-a,0,a-r),max(f-q,0,q-b));s*=1-k*(1-step(0,m,d))}
 for(const t of tables)dim(t,.22,.42)
 for(const c of chairs)dim(chairBox(c),.12,.16)
 return max(.42,s)
}
export function kit(mobile){
 const P=[],C=[],S=[],L=[],U=[],I=[],marks=[],prints=[],panes=[]
 let ext=0,leaf=0
 const mode=(e,l,fn)=>{const o=[ext,leaf];ext=e;leaf=l;fn();[ext,leaf]=o}
 function put(a,y,q,k,s,n,u=0,v=0,dim=1){
  const [x,z]=toWorld(a,q)
  P.push(x,y,z);U.push(u,v);C.push(k>>16&255,k>>8&255,k&255);S.push(s)
  L.push(round(255*lightAt(a,y,q,n)*dim),round(255*ext*(.86+.14*n[1])),leaf<0?0:leaf>0?255:128)
  return P.length/3-1
 }
 const normal=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;return n.map(e=>e/l)}
 function quad(a,b,c,d,k,s=0,uv=[[0,0],[1,0],[1,1],[0,1]],n=normal(a,b,c)){
  const i=[a,b,c,d].map((p,j)=>put(...p,k,s,n,...uv[j]));I.push(i[0],i[1],i[2],i[0],i[2],i[3]);return i[0]
 }
 // open は省く面。l r b t f k＝左・右・下・上・手前・奥。
 function box(a0,a1,y0,y1,q0,q1,k,s=0,open=''){
  const A=a1-a0,Y=y1-y0,Q=q1-q0,has=c=>!open.includes(c)
  if(has('f'))quad([a0,y0,q0],[a1,y0,q0],[a1,y1,q0],[a0,y1,q0],k,s,[[0,0],[A,0],[A,Y],[0,Y]],[0,0,-1])
  if(has('k'))quad([a1,y0,q1],[a0,y0,q1],[a0,y1,q1],[a1,y1,q1],k,s,[[0,0],[A,0],[A,Y],[0,Y]],[0,0,1])
  if(has('l'))quad([a0,y0,q1],[a0,y0,q0],[a0,y1,q0],[a0,y1,q1],k,s,[[0,0],[Q,0],[Q,Y],[0,Y]],[-1,0,0])
  if(has('r'))quad([a1,y0,q0],[a1,y0,q1],[a1,y1,q1],[a1,y1,q0],k,s,[[0,0],[Q,0],[Q,Y],[0,Y]],[1,0,0])
  if(has('t'))quad([a0,y1,q0],[a1,y1,q0],[a1,y1,q1],[a0,y1,q1],k,s,A>=Q?[[0,0],[A,0],[A,Q],[0,Q]]:[[0,0],[0,A],[Q,A],[Q,0]],[0,1,0])
  if(has('b'))quad([a0,y0,q1],[a1,y0,q1],[a1,y0,q0],[a0,y0,q0],k,s,[[0,0],[A,0],[A,Q],[0,Q]],[0,-1,0])
 }
 // 細かく割った面。at(u,v) が [a,y,q]、tone(a,y,q) が明るさの倍率。
 function sheet(nu,nv,at,k,s,n,tone=null,uv=null){
  const o=P.length/3
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i/nu,j/nv),e=typeof n==='function'?n(i/nu,j/nv):n,t=uv?uv(i/nu,j/nv,p):[i/nu,j/nv];put(...p,k,s,e,t[0],t[1],tone?tone(...p):1)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const m=o+j*(nu+1)+i;I.push(m,m+1,m+nu+2,m,m+nu+2,m+nu+1)}
  return o
 }
 function limb(p,q,r0,r1,k,s=0,seg=3){
  const d=q.map((v,i)=>v-p[i]),l=hypot(...d)||1,n=d.map(v=>v/l),h=abs(n[1])>.9?[1,0,0]:[0,1,0]
  let u=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const m=hypot(...u);u=u.map(v=>v/m)
  const w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],o=P.length/3
  for(const [c,r]of [[p,r0],[q,r1]])for(let i=0;i<=seg;i++){const t=2*PI*i/seg,e=[0,1,2].map(j=>cos(t)*u[j]+sin(t)*w[j]);put(...c.map((x,j)=>x+r*e[j]),k,s,e)}
  for(let i=0;i<seg;i++)I.push(o+i,o+i+1,o+seg+2+i,o+i,o+seg+2+i,o+seg+1+i)
 }
 // 縦軸の回転体。[高さ, 半径]
 function lathe(a,q,profile,k,s=0,seg=12){
  if(mobile)seg=max(6,ceil(seg*.6))
  const n=profile.length-1
  sheet(seg,n,(u,v)=>{const [y,r]=profile[round(v*n)];return [a+r*cos(2*PI*u),y,q+r*sin(2*PI*u)]},k,s,(u,v)=>{const j=round(v*n),b=profile[max(0,j-1)],c=profile[min(n,j+1)],y=c[0]-b[0],r=c[1]-b[1],l=hypot(y,r)||1;return [y/l*cos(2*PI*u),-r/l,y/l*sin(2*PI*u)]})
 }
 function print(w,h,draw,k=1){const r={w,h,draw,k};prints.push(r);return r}
 // sheet の面へ印刷を割り当てる。o＝sheet の戻り値、n＝頂点の数。
 const ink=(o,n,r)=>marks.push([o,n,r])
 // 印刷面。左下、右下、右上、左上の順。side 0＝外（窓側）を向く、1＝店内（奥）を向く。
 function board(a0,a1,y0,y1,q,r,s=K.print,side=0,flip=false){
  const p=side?[[a1,y0,q],[a0,y0,q],[a0,y1,q],[a1,y1,q]]:[[a0,y0,q],[a1,y0,q],[a1,y1,q],[a0,y1,q]]
  const o=quad(...p,0xffffff,s,flip?[[1,0],[0,0],[0,1],[1,1]]:undefined,[0,0,side?1:-1]);marks.push([o,4,r])
 }
 // 左右の壁の印刷面。a=一定。dir 1＝左を向く（右の壁）。
 function mural(a,q0,q1,y0,y1,r,s=K.print,dir=1){
  const p=dir>0?[[a,y0,q1],[a,y0,q0],[a,y1,q0],[a,y1,q1]]:[[a,y0,q0],[a,y0,q1],[a,y1,q1],[a,y1,q0]]
  const o=quad(...p,0xffffff,s,undefined,[-dir,0,0]);marks.push([o,4,r])
 }
 // 硝子。leaf のある板は戸と一緒に動く。
 function pane(a0,a1,y0,y1,q){
  for(const [a,y]of [[a0,y0],[a1,y0],[a1,y1],[a0,y0],[a1,y1],[a0,y1]]){const [x,z]=toWorld(a,q);panes.push(x,y,z,leaf<0?0:leaf>0?255:128)}
 }
 const edge=mobile?1024:2048
 function pack(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=edge
  const c=pen(canvas.getContext('2d'),letters),scale=edge/2048;let line=[{x:0,y:0,w:2048}],used=0
  for(const r of [...prints].sort((a,b)=>b.h*b.k-a.h*a.k||b.w*b.k-a.w*a.k)){
   const w=ceil(r.w*r.k)+6,h=ceil(r.h*r.k)+6;let best=null
   for(let i=0;i<line.length;i++){
    const x=line[i].x;if(x+w>2048)break
    let y=0;for(let j=i,rest=w;rest>0;j++){y=max(y,line[j].y);rest-=line[j].w}
    if(y+h<=2048&&(!best||y<best.y))best={x,y}
   }
   if(!best)throw Error('のり結びの印刷面が1枚に収まりません')
   const {x,y}=best,next=[]
   for(const e of line){const f=e.x+e.w;if(f<=x||e.x>=x+w){next.push(e);continue}if(e.x<x)next.push({x:e.x,y:e.y,w:x-e.x});if(f>x+w)next.push({x:x+w,y:e.y,w:f-x-w})}
   next.push({x,y:y+h,w});line=next.sort((a,b)=>a.x-b.x);used=max(used,y+h)
   c.save();c.scale(scale,scale);c.beginPath();c.rect(x+1,y+1,w-2,h-2);c.clip();c.translate(x+3,y+3);c.scale((w-6)/r.w,(h-6)/r.h);r.draw(c,r.w,r.h);c.restore()
   r.at=[(x+3.8)/2048,(w-7.6)/2048,1-(y+h-3.8)/2048,(h-7.6)/2048]
  }
  const t=new T.CanvasTexture(canvas);t.anisotropy=mobile?4:8
  return {canvas,texture:t,used}
 }
 function finish(light){
  const {canvas,texture,used}=pack()
  for(const [o,n,r]of marks){const [a,b,c,d]=r.at;for(let i=o;i<o+n;i++){U[2*i]=a+b*U[2*i];U[2*i+1]=c+d*U[2*i+1]}}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(C,3,true));g.setAttribute('finishN',new T.Uint8BufferAttribute(S,1))
  g.setAttribute('lampN',new T.Uint8BufferAttribute(L,3,true));g.setIndex(I);g.computeBoundingSphere()
  const own={paperN:{value:texture},slideN:{value:0}}
  const solid=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...own},
   vertexShader:'attribute float finishN;attribute vec3 lampN;varying float finishV;varying vec2 lampV;uniform float slideN;\n'+vert.replace('U=uv;','U=uv;finishV=finishN;lampV=lampN.xy;').replace('vec4 world=vec4(position,1.);','vec4 world=vec4(position,1.);'+turn('lampN.z')),
   fragmentShader:varying+air+surface})
  const h=new T.BufferGeometry(),m=panes.length/4,p=new Float32Array(3*m),e=new Uint8Array(m)
  for(let i=0;i<m;i++){p.set(panes.slice(4*i,4*i+3),3*i);e[i]=panes[4*i+3]}
  h.setAttribute('position',new T.BufferAttribute(p,3));h.setAttribute('leafN',new T.BufferAttribute(e,1,true));h.computeBoundingSphere()
  const clear=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...light.uniforms,slideN:own.slideN},
   vertexShader:'attribute float leafN;uniform float slideN;\n'+vert.replace('vec4 world=vec4(position,1.);','vec4 world=vec4(position,1.);'+turn('leafN')),fragmentShader:varying+air+glazing})
  clear.forceSinglePass=true
  const inner=new T.Mesh(g,solid),glass=new T.Mesh(h,clear)
  inner.name='のり結び 店内と店先の掲示';glass.name='のり結び 硝子';glass.renderOrder=2
  for(const o of [inner,glass])o.userData.group=44
  return {list:[inner,glass],slide:own.slideN,used,triangles:I.length/3+m/3,
   dispose(){for(const o of [inner,glass]){o.geometry.dispose();o.material.dispose()}texture.dispose();canvas.width=canvas.height=0}}
 }
 return {mobile,shadow:under,mode,put,quad,box,sheet,limb,lathe,print,ink,board,mural,pane,finish,step,size:()=>({頂点:P.length/3,三角形:I.length/3,硝子:panes.length/12})}
}
const f5=v=>v.toFixed(5)
// 戸の板を左右へ引く。0＝左の板、1＝右の板、中間は動かない。
const turn=v=>`
 if(abs(${v}-.5)>.3)world.xz+=vec2(${dx.toFixed(8)},${dz.toFixed(8)})*sign(${v}-.5)*slideN*${slide.run.toFixed(3)};`
const where=`
uniform float captureFloor;
const vec2 alongN=vec2(${dx.toFixed(8)},${dz.toFixed(8)});
vec2 inShop(vec3 p){vec2 d=p.xz-vec2(${f5(X0)},${f5(Z0)});return vec2(dot(alongN,d),alongN.y*d.x-alongN.x*d.y);}`
const glazing=where+`
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
 float outer=1.-step(0.,inShop(cameraPosition).y),f=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 float lit=(1.-night)*(1.-.7*after);
 vec3 r=reflect(-v,n);
 // 外からは庇の裏と広場の空を映す。店内からは昼は素通し、夜は外が暗く沈む。
 vec3 scene=mix(vec3(.24,.25,.25)*(1.-.88*night),mix(atmosphere(r),vec3(.030,.030,.034),smoothstep(.10,.30,r.y)),smoothstep(-.04,.08,r.y));
 vec3 tint=mix(mix(vec3(.05,.05,.06),vec3(.62,.64,.63),lit),scene,outer);
 float a=mix(mix(.34,.05,lit)+.25*f,.07+.15*lit+.55*f,outer);
 gl_FragColor=vec4(haze(tint,P),a);
}`
const surface=where+`
uniform sampler2D paperN;varying float finishV;varying vec2 lampV;
float hashN(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float cloudN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hashN(i),hashN(i+vec2(1.,0.)),f.x),mix(hashN(i+vec2(0.,1.)),hashN(i+1.),f.x),f.y);}
void main(){
 if(P.y<captureFloor)discard;
 float s=floor(finishV+.5);
 vec2 e=inShop(cameraPosition),h=inShop(P);
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P),r=reflect(-v,n),base=col;
 float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
 float near=1.-smoothstep(.004,.03,max(length(dFdx(P)),length(dFdy(P))));
 float lit=(1.-night)*(1.-.45*dusk)*(1.-.75*after),open=1.-.72*after;
 // 店内の白い灯り。昼に外から覗くと、外の明るさに目が合うぶん暗く見える。
 vec3 room=vec3(1.045,1.005,.955)*lampV.x*open*mix(1.,mix(.60,.97,smoothstep(-2.6,.9,e.y)),lit);
 room+=vec3(.17,.185,.195)*lit*exp(-max(h.y,0.)*.75)*step(.0,h.y);
 vec3 yard=(vec3(.76,.775,.79)*lit+vec3(.31,.295,.285)*(1.-lit)*(1.-.45*after))*lampV.y;
 vec3 light=lampV.y>.05?yard:room,extra=vec3(0.);
 if(s==2.){gl_FragColor=vec4(haze(base*mix(.55,1.55,open),P),1.);return;}
 if(s==8.){gl_FragColor=vec4(haze(base*mix(.5,mix(1.18,1.04,lit),open)*(.82+.18*abs(dot(n,v))),P),1.);return;}
 if(s==1.){extra=light*(.10+.42*rim)*smoothstep(-.3,.9,r.y);light*=.84;}
 if(s==3.){
  float row=floor(U.y/.16),fibre=cloudN(vec2(U.x*2.1+row*17.,U.y*70.))*.6+cloudN(vec2(U.x*.8+row*9.,U.y*21.))*.4;
  base*=.95+.09*(fibre-.5)*mix(.5,1.,near)+.03*hashN(vec2(row,3.));extra=light*.06*rim;
 }
 if(s==4.||s==9.){
  // 横に節の走る麻のような織り目。表の3か所の灯りは、戸の外と入口から見たときだけ当たって見える。
  base*=.92+.13*(cloudN(vec2(h.x*38.,P.y*230.))-.5)*near+.08*cloudN(vec2(h.x*5.,P.y*1.3));
  float front=step(h.y,1.6)*step(e.y,1.2),glow=0.;
  for(int i=0;i<3;i++){vec2 d=vec2((h.x-41.05-.535*float(i))/.23,(P.y-2.56)/.36);d.x/=1.+.35*max(0.,-d.y);glow+=exp(-pow(dot(d,d),1.6));}
  // 昼は外の明るさに負けて目立たない。
  glow*=front*open*mix(1.,.28,lit);light+=glow*vec3(.62,.60,.60);base+=vec3(.05,.035,.045)*min(1.,glow);
  if(s==9.){vec4 ink=texture2D(paperN,U);base=mix(base,ink.rgb/max(ink.a,.01),ink.a);}
 }
 if(s==5.){
  float a=cloudN(h*1.1)*.5+cloudN(h*3.7+5.)*.3+cloudN(h*14.)*.2;
  base*=.86+.24*a;base*=1.-.05*near*step(.72,cloudN(h*52.));extra=light*.05*rim;
 }
 if(s==6.)base*=.70+.52*hashN(floor(h*190.))*near+.26*(1.-near);
 if(s==7.)extra=light*(.05*rim+.05*pow(max(0.,r.y),8.));
 if(s>=20.){
  vec4 ink=texture2D(paperN,U);
  if(s==23.){
   // 離れて縮小されても細い線が消えないよう、縮小の段数だけ不透明度を持ち上げてから抜く。
   float k=max(dot(dFdx(U),dFdx(U)),dot(dFdy(U),dFdy(U)));
   if(ink.a*(1.+.35*max(0.,.5*log2(k*4194304.+.0001)))<.45)discard;ink.rgb/=max(ink.a,.01);
  }
  float back=step(0.,e.y-h.y);
  if(s==21.||s==22.){
   // 窓に貼った紙の裏は白く、薄い紙だけ、昼の逆光で文字が透ける。外の面は広場の明かりと店内の透過光を受ける。
   vec3 plain=vec3(.83,.79,.72);
   base=mix(ink.rgb,mix(plain,ink.rgb,s==22.?.10+.68*lit:.07),back);
   light=mix(yard+room*mix(.32,.16,lit),room*.92+vec3(.10)*lit,back);
  }else base=ink.rgb;
 }
 gl_FragColor=vec4(haze(max(base*light+extra,vec3(0.)),P),1.);
}`
