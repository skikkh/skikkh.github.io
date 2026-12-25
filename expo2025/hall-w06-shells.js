// W06 三つのドームの骨組みと膜の内側。高さは会場の基準面からの値で持つ。
// 竹は3方向×2層の籠目、中央は炭素繊維管の大円2組と鋼管の三角格子、紙管は内外2層の立体トラス。
import * as T from './lib/three.module.min.js'
import {A,B,C,baseC,beamAt,beamDepth,angleOf,place} from './hall-w06-plan.js'
import {batch,finish} from './hall-w06-kit.js'
const {sin,cos,abs,PI}=Math,tau=PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const crown=(D,u)=>.217+(D.top-.217)*Math.max(0,1-.552*abs(u/D.w)-.448*(u/D.w)**2)
const list=p=>[p.x,p.y,p.z]
export const spheres=[A,B,C].map(D=>{const p=place(D,0,D.y,0);return {x:p.x,y:p.y,z:p.z,r:D.radius}})
// 入口のアーチと中央ドームに食い込む部分を除く。p は棟中心を原点にした平面座標。
function limits(D){
  const bx=D.x-B.x,by=D.z-B.z,c=cos(D.a),s=sin(D.a)
  const sg=D.x>B.x?1:-1
  return (p,m=0,low=.2)=>{
    if(p.y<low+m)return false
    // 棟をつなぐ扉の箱を骨組みが横切らない
    if(sg*p.x>6.9&&abs(p.z-by)<1.32+m&&p.y<3.0+m)return false
    const u=-p.x*c-p.z*s,v=-p.x*s+p.z*c
    if(v>4.9&&abs(u)<D.w+.1&&p.y<crown(D,u)+.074+m)return false
    return Math.hypot(p.x-bx,p.z-by,p.y-B.y)>B.radius+.02+m
  }
}
function trim(a,b,ok){
  const s=ok(a),e=ok(b)
  if(s&&e)return [a,b]
  if(!s&&!e)return
  let lo=0,hi=1
  for(let i=0;i<8;i++){const f=(lo+hi)/2;if(ok(a.clone().lerp(b,f))===s)lo=f;else hi=f}
  const m=a.clone().lerp(b,s?lo:hi)
  return s?[a,m]:[m,b]
}
// 球面に沿う板材。幅は面に沿い、厚みは半径方向。
function plank(G,color,a,b,o,w,t,start){
  const d=b.clone().sub(a),l=d.length()
  if(l<.03)return
  d.divideScalar(l)
  const n=a.clone().add(b).multiplyScalar(.5).sub(o).normalize(),q=V().crossVectors(d,n).normalize()
  const at=(p,i,j)=>list(p.clone().addScaledVector(q,i*w/2).addScaledVector(n,j*t/2))
  // 膜に向く面は室内から見えないので作らない
  for(const [i,j,k,m,h]of [[-1,-1,1,-1,w],[1,-1,1,1,t],[-1,1,-1,-1,t]]){
    const f=h===t?3:0
    G.face(color,[at(a,i,j),at(b,i,j),at(b,k,m),at(a,k,m)],[[start,f],[start+l,f],[start+l,f+h],[start,f+h]])
  }
}
const lift=(p,o,r)=>p.clone().sub(o).setLength(r).add(o)
const key=v=>Math.round(v.x*1e3)+'/'+Math.round(v.y*1e3)+'/'+Math.round(v.z*1e3)
function geodesic(detail,turn=0){
  const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,size=(detail+1)**2,out=[]
  const at=j=>{const v=V().fromBufferAttribute(p,j).applyAxisAngle(V(1,0,0),.55357);return V(-v.x,v.y,-v.z).applyAxisAngle(V(0,1,0),turn)}
  for(let j=0;j<p.count/3;j++)out.push({p:[0,1,2].map(k=>at(j*3+k)),face:Math.floor(j/size)})
  g.dispose()
  return out
}
// 竹の籠目。平面の籠目を、球の中心から半径の0.9倍だけ下の点から球へ写した3組の弧。
// 会期写真3枚の木の部分と重ねて、間隔・起点・半目のずれ・入口の軸に対する向きを決めた。
const weave={gap:.12,below:.9,count:11}
export function bamboo(mobile){
  const G=batch(A,0),M=batch(A,0),o=V(0,A.y,0),R=A.radius,ok=limits(A),r0=R-.27,low=weave.below*r0
  const side=[0,1,2].map(k=>V(cos(k*tau/3),0,sin(k*tau/3))),normal=(k,i)=>V(side[k].x,-(i+.5)*weave.gap,side[k].z).normalize()
  // 2枚の面の交わりが球に当たる上側の点。全ての面は同じ点を通る。
  const cross=(k,i,l,j)=>{const d=V().crossVectors(normal(k,i),normal(l,j)).normalize();if(d.y<0)d.negate();const b=-low*d.y,t=-b+Math.sqrt(Math.max(0,b*b-low*low+r0*r0));return V(0,-low,0).addScaledVector(d,t).add(o)}
  const nodes=new Map(),own=(k,i,l,j)=>(k+1)%3===l?k+'/'+i+'/'+j:l+'/'+j+'/'+i,N=weave.count;let done=0
  for(let k=0;k<3;k++)for(let i=-N;i<N;i++){
    const n=normal(k,i),c=n.clone().multiplyScalar(-low*n.y),L=Math.sqrt(Math.max(0,r0*r0-c.lengthSq())),e=V(-side[k].z,0,side[k].x),f=V().crossVectors(n,e);if(f.y<0)f.negate()
    const at=(t,r)=>lift(o.clone().add(c).addScaledVector(e,L*sin(t)).addScaledVector(f,L*cos(t)),o,r),base=(.1-A.y-c.y)/(L*f.y);if(!(base<1))continue
    const end=Math.acos(Math.max(-1,base)),T=[-end,end]
    for(const l of [(k+1)%3,(k+2)%3])for(let j=-N;j<N;j++){const p=cross(k,i,l,j);if(p.y<.1)continue;const q=p.clone().sub(o).sub(c);T.push(Math.atan2(q.dot(e),q.dot(f)));nodes.set(own(k,i,l,j),p)}
    T.sort((a,b)=>a-b)
    for(let m=1;m<T.length;m++){
      const a=T[m-1],b=T[m];if((b-a)*L<.05)continue
      done++;const start=(done*.7391)%1*2,tone=[.635,.49,.332].map(v=>v*(.95+.1*((done*.618)%1)))
      for(const layer of [0,1]){
        const r=R-.17-.05*k-.15*layer,steps=mobile||layer===0?1:2
        for(let u=0;u<steps;u++){const cut=trim(at(a+(b-a)*u/steps,r),at(a+(b-a)*(u+1)/steps,r),ok);if(cut)plank(G,tone,...cut,o,.185,.048,start+u*.64)}
      }
      const g=(a+b)/2,h=.13/L,q=R-.245-.05*k;if(ok(at(g,q),.1))plank(G,tone.map(v=>v*.88),at(g-h,q),at(g+h,q),o,.178,.1,start)
    }
  }
  for(const v of nodes.values()){const p=lift(v,o,R-.452);if(!ok(p,.12))continue
    const n=p.clone().sub(o).normalize(),a=V(-n.z,0,n.x).normalize(),b=V().crossVectors(n,a);M.face([.115,.105,.09],Array.from({length:6},(_,i)=>list(p.clone().addScaledVector(a,cos(i*tau/6)*.017).addScaledVector(b,sin(i*tau/6)*.017))),null,[-n.x,-n.y,-n.z])}
  // 高さ約5.5mの輪に並ぶ白い円筒灯9台。写真で8台の位置を確かめ、残る1台は120度ごとの繰り返しに合わせた。
  for(const id of ['-1/2','2/-1','-3/1'])for(let k=0;k<3;k++){
    const p=lift(nodes.get(k+'/'+id),o,R-.452),q=p.clone().add(V(0,-.05,0)),e=q.clone().add(V(-p.x*.012,-.17,-p.z*.012))
    M.tube([.82,.82,.79],list(q),list(e),.055,mobile?8:14,.062,true);M.tube([1.6,1.52,1.32],list(e),list(e.clone().add(V(0,-.004,0))),.046,mobile?8:12,.046,true)
  }
  return {wood:G,metal:M}
}
export function paperTubes(mobile){
  const G=batch(C,0),o=V(0,C.y,0),R=C.radius,clip=limits(C),done=new Set(),nodes=new Map(),links=new Map()
  // 木の柱と横架材の上だけが見える。
  // 映像の壁の裏は壁の上端で隠れる。横架材より外の管は材の裏へ少し下げて端を隠す。
  const low=p=>{const a=angleOf(p.x,p.z);return a>157&&a<251?2.77:baseC+beamAt(p.x,p.z)+beamDepth-(Math.hypot(p.x,p.z)>7.7?.10:0)}
  const ok=p=>clip(p,.0,low(p))
  const n=mobile?5:8,joint=(v,r,big)=>{const k=key(v);if(!nodes.has(k))nodes.set(k,[v,r,big]);return k}
  const rod=(a,b,r,color)=>{
    const cut=trim(a,b,ok)
    if(!cut||cut[0].distanceTo(cut[1])<=.42*a.distanceTo(b))return
    // 木球に差し込む端にだけ黒い輪が付く。横架材で切れた端は5mずらして外す。
    const x0=cut[0]===a?0:5,x1=cut[1]===b?0:5
    G.tube(color,list(cut[0]),list(cut[1]),r,n,r,false,[x0,Math.round((x0+cut[0].distanceTo(cut[1])+x1)*1000)])
  }
  for(const {p}of geodesic(4,.31)){
    if(Math.max(...p.map(v=>v.y*R+C.y))<1.7)continue
    const mid=p.map((v,k)=>lift(o.clone().add(v.clone().add(p[(k+1)%3]).normalize()),o,R-.30))
    const core=lift(o.clone().add(p[0].clone().add(p[1]).add(p[2]).normalize()),o,R-1.30)
    joint(core,.15,1)
    for(let k=0;k<3;k++){
      const a=mid[k],b=mid[(k+1)%3],ka=joint(a,.15,0),kb=joint(b,.15,0),id=ka<kb?ka+kb:kb+ka
      const s=.96+.08*((done.size*.618)%1)
      if(!done.has(id)){done.add(id);rod(a,b,.0689,[.665*s,.535*s,.375*s])}
      rod(a,core,.0689,[.655*s,.525*s,.365*s])
      if(links.has(ka)){rod(links.get(ka),core,.0572,[.68*s,.55*s,.39*s])}else links.set(ka,core)
    }
  }
  let i=0
  for(const [v,r,core]of nodes.values()){
    i++
    if(!ok(v)||v.y<low(v)+.10)continue
    const tone=.94+.12*((i*.618)%1)
    // 集成材の層は球ごとに少し傾く
    const a=i*2.39996,lean=.12+.5*((i*.755)%1),ax=[cos(a)*sin(lean),cos(lean),sin(a)*sin(lean)]
    G.ball([.60*tone,.445*tone,.295*tone],v.x,v.y,v.z,r,mobile?7:10,mobile?4:7,r,(x,y,z)=>[(x*ax[0]+y*ax[1]+z*ax[2])*r+i,-10+(x*ax[1]-y*ax[0])*r])
    // 外側の節から膜へ延びる留め具の棒
    if(!core){const u=v.clone().sub(o).normalize(),p=lift(v,o,R-.17),q=lift(v,o,R-.066);if(u.y>0||q.y>low(q))G.tube([.50,.515,.52],list(p),list(q),.009,mobile?3:4)}
  }
  return {wood:G,studs:[...nodes.values()].filter(([v,,core])=>!core&&ok(v)&&v.y>low(v)+.10).map(([v])=>v)}
}
export function carbonGrid(mobile){
  const G=batch(B,0),o=V(0,B.y,0),n=mobile?5:7,step=mobile?14:26
  const ok=p=>p.y>2.7
  // 断面図の管の位置から、天頂を通る大円を7.0度ずつ回した二組。水平軸は棟の並びに±45度。
  for(const side of [1,-1])for(let j=-9;j<=9;j++){
    const axis=V(cos(PI/4),0,side*sin(PI/4)),flat=V(-axis.z,0,axis.x),t=j*7*tau/360
    const up=V(0,cos(t),0).addScaledVector(flat,sin(t)),r=B.radius-(side>0?.31:.42)
    const at=a=>o.clone().addScaledVector(up,r*cos(a)).addScaledVector(axis,r*sin(a))
    const reach=Math.acos(Math.min(1,(2.7-B.y)/(r*cos(t))))
    if(!(reach>.03))continue
    for(let i=0;i<step;i++)G.tube([.135,.138,.133],list(at(reach*(2*i/step-1))),list(at(reach*(2*(i+1)/step-1))),.05,n)
  }
  // 膜を留める鋼管。天頂から等距離に広げた一辺2.92mの三角格子
  const L=2.92,node=(i,j)=>{
    const X=(i+.5*j)*L*0+j*L*.866,Y=(i+.5*(((j%2)+2)%2))*L,d=Math.hypot(X,Y),a=d/B.radius,r=B.radius-.16
    if(a>1.28)return
    return d?V(X/d*sin(a)*r,cos(a)*r+B.y,Y/d*sin(a)*r):V(0,r+B.y,0)
  }
  for(let j=-10;j<=10;j++)for(let i=-11;i<=11;i++){
    const p=node(i,j),odd=((j%2)+2)%2
    if(!p||p.y<1)continue
    for(const [u,v]of [[i+1,j],[i+odd,j+1],[i+odd-1,j+1]]){
      const q=node(u,v),cut=q&&trim(p,q,ok)
      if(!cut)continue
      const m=lift(cut[0].clone().lerp(cut[1],.5),o,B.radius-.16)
      G.tube([.75,.765,.73],list(cut[0]),list(m),.049,mobile?4:5);G.tube([.75,.765,.73],list(m),list(cut[1]),.049,mobile?4:5)
    }
    if(ok(p))G.ball([.72,.73,.70],p.x,p.y,p.z,.085,mobile?6:8,4)
  }
  return {pipes:G}
}
// 膜の室内側。入口の弧までの開きは外装と同じ式。
export function skin(D,mobile,depth=.045,low=.2,studs=[]){
  const G=batch(D,0),r=D.radius-depth,wide=D.w&&true
  const edge=phi=>{
    if(!wide||cos(phi)<0||abs(sin(phi)*D.r)>D.w)return low
    let h=low
    for(let i=0;i<7;i++)h=crown(D,sin(phi)*Math.sqrt(Math.max(.01,r*r-(h-D.y)**2)))
    return Math.max(low,h)
  }
  G.grid(wide?(mobile?72:124):(mobile?64:112),wide?18:26,(s,t)=>{
    const phi=tau*s-PI,e0=Math.asin((edge(phi)-D.y)/r),e=e0+(PI/2-e0)*t,a=phi+D.a
    return [-sin(a)*cos(e)*r,D.y+sin(e)*r,cos(a)*cos(e)*r]
  },[.93,.935,.915],(s,t)=>[(s-.5)*tau*D.r,t*D.r*1.3])
  // 節ごとの留め具。透明な円盤の中央に灰色の金具が付く。四角い板を材質で丸く抜く。
  const p=V(),e1=V(),e2=V(),o=V(0,D.y,0),h=.125
  for(const v of studs){
    p.copy(v).sub(o).normalize();e1.set(-p.z,0,p.x).normalize();e2.crossVectors(p,e1);const c=lift(v,o,D.radius-.062)
    G.face([.93,.935,.915],[[-h,-h],[h,-h],[h,h],[-h,h]].map(([a,b])=>list(c.clone().addScaledVector(e1,a).addScaledVector(e2,b))),[[-h,200-h],[h,200-h],[h,200+h],[-h,200+h]],[-p.x,-p.y,-p.z])
  }
  return G
}
// 小ドームの中へ張り出した中央ドームの膜。扉の幅だけを空ける。
export function bulge(D,mobile){
  const G=batch(D,0),bx=D.x-B.x,by=D.z-B.z,sg=Math.sign(D.x-B.x)<0?1:-1,r=B.radius+.045
  // sg は小ドームから見た中央ドームの向き。中央側へ張り出す面の外側だけを作る。
  for(const [y0,y1]of [[-7.2,by-1.04],[by+1.04,7.2]])G.grid(mobile?14:26,mobile?14:26,(s,t)=>{
    const Y=y0+(y1-y0)*s,h=.2+7*t
    return [bx+sg*Math.sqrt(Math.max(.01,r*r-(h-B.y)**2-(Y-by)**2)),h,Y]
  },[.94,.94,.92],(s,t)=>[y0+(y1-y0)*s,t*7])
  G.grid(6,mobile?12:20,(s,t)=>{
    const Y=by-1.04+2.08*s,h=2.66+4.54*t
    return [bx+sg*Math.sqrt(Math.max(.01,r*r-(h-B.y)**2-(Y-by)**2)),h,Y]
  },[.94,.94,.92],(s,t)=>[-1.04+2.08*s,2.66+4.54*t])
  return G
}
// gate は中央棟から小ドームへ向かう単位方向。扉の箱の中では膜を描かない。
export function membraneSkin(light,stage,ball,kind,gate=new T.Vector2()){
  return finish(light,`
  if(ball.w>0.?distance(P,ball.xyz)<ball.w:ball.w<0.&&distance(P,ball.xyz)>-ball.w)discard;
  if(ball.w>0.&&P.y<2.75){vec2 way=P.xz-ball.xz;if(abs(way.x*gate.y-way.y*gate.x)<1.15&&dot(way,gate)<21.)discard;}
  float seam,web,shade,near=smoothstep(26.,5.,dist);
  if(kind<.9){
    // 両脇の膜。縫い目と押さえのワイヤーは細く、外光で明るい。
    vec2 q=vec2(P.x*.957+P.z*.29,P.z*.957-P.x*.29);
    seam=abs(fract(q.x/1.62)-.5)*1.62;web=abs(fract(q.y/3.1+.13)-.5)*3.1;
    float w=max(.004,dist*.0011);
    shade=(1.-smoothstep(w,w*2.3,seam))*.10+(1.-smoothstep(w,w*2.3,web))*.06;
    shade+=.035*field(P.xz*.9)+.05*(1.-abs(dot(n,eye)));
    float h=P.y;
    vec3 day=vec3(.955,.962,.935)*(.905+.075*smoothstep(1.,8.,h))-shade;
    vec3 eve=mix(vec3(.93,.70,.355),vec3(.31,.225,.125),smoothstep(.6,6.6,h+.9*field(P.xz*.55)))*(1.-shade*1.7);
    if(kind>.1)eve=mix(vec3(.80,.715,.60),vec3(.47,.41,.345),smoothstep(1.5,8.4,h+.7*field(P.xz*.5)))*(1.-shade*1.7);
    tint=mix(day,eve,on);
    tint*=mix(1.,.93,rain*.5);
    // 紙管の節を膜に留める円盤と金具
    if(U.y>99.){float rho=length(U-vec2(0.,200.)),e=max(.0015,fwidth(rho));if(rho>.121)discard;
      tint*=mix(vec3(.945,.935,.895),vec3(.985,.98,.955),smoothstep(.112,.112-e,rho));
      tint=mix(tint,mix(vec3(.40,.42,.42),vec3(.20,.19,.17),on)*(.85+.3*smoothstep(.02,.034,rho)),smoothstep(.049+e,.049,rho));}
  }else{
    // 中央の膜。間接照明の面に、外の押さえ帯がゆるい波形の影を落とす。
    vec2 q=vec2(P.x*.501+P.z*.865,P.z*.501-P.x*.865);
    float wave=.34*sin(P.y*1.35+q.x*.41)+.16*sin(P.y*2.9-q.x*.9);
    float band=abs(fract((q.y+wave)/2.406)-.5)*2.406,cross=abs(fract((q.x+.5*wave)/4.81)-.5)*4.81;
    seam=(1.-smoothstep(.05,.36,band))*.21+(1.-smoothstep(.02,.22,cross))*.10;
    float low=smoothstep(3.,8.,P.y);
    vec3 house=vec3(.79,.812,.765)*(.80+.22*low-.16*smoothstep(8.,15.,P.y))*(1.-seam)+.035*field(P.xz*.7);
    vec3 dim=glow*(.13+.25*sat(1.-distance(P.xz,led.xz)/24.))*(1.-seam*1.9)+vec3(.052,.046,.036)*(1.-.45*low)*(1.-seam);
    tint=mix(house,dim,show);
  }`,{uniforms:{ball:{value:ball},gate:{value:gate},kind:{value:kind},...stage},head:'uniform vec4 ball;uniform vec2 gate;uniform float kind,show;uniform vec3 glow,led;'})
}
export function pipeSkin(light,stage){
  return finish(light,`
  float upper=.5+.5*n.y,rim=pow(1.-sat(dot(n,eye)),2.);
  vec3 house=tint*(.62+.52*upper)+vec3(.055,.058,.054)*rim;
  vec3 dim=tint*glow*(.08+.62*sat(dot(n,normalize(led-P))))*(1.-.55*sat(distance(P,led)/26.))+tint*vec3(.026,.023,.018);
  tint=mix(house,dim,show);`,{uniforms:stage,head:'uniform float show;uniform vec3 glow,led;'})
}
// 竹・紙管・木部。U は材の長さと幅。球は U.y が負、板の側面は3以上。
export function timberSkin(light,kind){
  return finish(light,`
  float near=smoothstep(11.,2.2,dist),up=n.y;
  if(kind<.5){
    float side=step(2.5,U.y),v=side>.5?U.y-3.:U.y;
    float lam=abs(fract(v/(side>.5?.008:.0231))-.5),fw=fwidth(v/(side>.5?.008:.0231));
    float line=(1.-smoothstep(.02,.12+fw,.5-lam))*min(1.,.3/max(fw,.001));
    float node=step(.93,fract(sin(dot(floor(vec2(U.x/.083,v/.0231)),vec2(12.99,78.23)))*4375.5));
    float grainy=field(vec2(U.x*3.1,v*170.));
    tint*=1.+near*(.10*grainy-.10*line-.13*node*(1.-side));
    float joint=abs(fract(U.x/2.)-.5)*2.;
    tint*=1.-.26*(1.-smoothstep(.002,.004+dist*.0007,joint))*(1.-side);
  }else{
    // 木球は集成材の層、紙管は螺旋の継ぎ目と、木球に接する端の黒い輪
    float fw=fwidth(U.x);
    if(U.y<-5.){
      float k=U.x/.043,lay=floor(k),tone=fract(sin(lay*12.9898)*4375.5),seamy=min(fract(k),1.-fract(k))*.043,ringy=field(vec2(U.x*52.,(U.y+10.)*11.+lay*3.7));
      tint*=1.+(.17*tone-.12)*smoothstep(24.,9.,dist)+near*(.16*ringy-.09-.13*(1.-smoothstep(.0008,.0022+fw,seamy)));
    }else{
      float v=fract(U.y),spiral=abs(fract(U.x*3.3+v)-.5),whole=floor(U.y)*.001,end=min(U.x,whole-U.x);
      tint*=1.+near*(.05*field(vec2(U.x*24.,v*9.))-.07*(1.-smoothstep(.0,.03,spiral)));
      if(whole>0.)tint*=1.-.90*smoothstep(.1525+fw,.1515,end)*min(1.,.02/max(fw,.001));
    }
  }
  float bounce=.74+.20*up*up+.11*max(-up,0.)+.10*sat(dot(n,normalize(vec3(-.4,.5,.6))));
  float edge=pow(1.-sat(dot(n,eye)),3.);
  vec3 day=tint*bounce+vec3(.055,.058,.05)*edge;
  float low=exp(-max(P.y-1.2,0.)*.27);
  vec3 eve=kind<.5?tint*vec3(1.08,.91,.66)*(.36+.62*low)*(.82+.25*max(-up,0.)):tint*vec3(1.0,.895,.755)*(.50+.42*low)*(.86+.18*max(-up,0.));
  tint=mix(day,eve,on);`,{uniforms:{kind:{value:kind}},head:'uniform float kind;'})
}
