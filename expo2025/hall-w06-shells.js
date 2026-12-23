// W06 三つのドームの骨組みと膜の内側。高さは会場の基準面からの値で持つ。
// 竹は3方向×2層の籠目、中央は炭素繊維管の大円2組と鋼管の三角格子、紙管は内外2層の立体トラス。
import * as T from './lib/three.module.min.js'
import {A,B,C,place} from './hall-w06-plan.js'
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
  for(const [i,j,k,m,h]of [[-1,-1,1,-1,w],[1,-1,1,1,t],[1,1,-1,1,w],[-1,1,-1,-1,t]]){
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
export function bamboo(mobile){
  const G=batch(A,0),M=batch(A,0),o=V(0,A.y,0),R=A.radius,ok=limits(A),done=new Set(),nodes=new Map()
  const tris=geodesic(3),axes=new Map()
  for(const {p,face}of tris){
    if(Math.max(...p.map(v=>v.y*R+A.y))<.1)continue
    // 正二十面体の面ごとに三方向を決め、同じ方向の材を同じ層へ置く
    if(!axes.has(face))axes.set(face,[0,1,2].map(k=>p[(k+1)%3].clone().sub(p[k]).normalize()))
    const base=axes.get(face),mid=p.map((v,k)=>v.clone().add(p[(k+1)%3]).normalize())
    for(let k=0;k<3;k++){
      const a=mid[k],b=mid[(k+1)%3],ka=key(a),kb=key(b),id=ka<kb?ka+kb:kb+ka
      if(done.has(id))continue
      done.add(id)
      const d=b.clone().sub(a).normalize()
      const way=base.map(v=>abs(v.dot(d))).reduce((m,v,i,s)=>v>s[m]?i:m,0),start=(done.size*.7391)%1*2
      const c=[.635,.49,.332].map(v=>v*(.95+.1*((done.size*.618)%1)))
      for(const layer of [0,1]){
        const r=R-.17-.05*way-.15*layer,steps=mobile||layer===0?1:2
        for(let i=0;i<steps;i++){
          const e=t=>lift(o.clone().add(a.clone().lerp(b,t)),o,r)
          const cut=trim(e(i/steps),e((i+1)/steps),ok)
          if(cut)plank(G,c,...cut,o,.185,.048,start+i*.64)
        }
      }
      const m=lift(o.clone().add(a.clone().lerp(b,.5)),o,R-.245-.05*way)
      if(ok(m,.1))plank(G,c.map(v=>v*.88),m.clone().addScaledVector(d,-.13),m.clone().addScaledVector(d,.13),o,.178,.1,start)
      for(const [v,name]of [[a,ka],[b,kb]])if(!nodes.has(name))nodes.set(name,v)
    }
  }
  let i=0
  for(const v of nodes.values()){
    const p=lift(o.clone().add(v),o,R-.452);i++
    if(!ok(p,.12))continue
    M.tube([.115,.105,.09],list(p),list(lift(p,o,R-.462)),.017,6,.014,true)
    // 交点に点在する白い円筒灯
    if(i%7===2&&p.y>2.9){
      const q=p.clone().add(V(0,-.05,0)),e=q.clone().add(V(-p.x*.012,-.17,-p.z*.012))
      M.tube([.82,.82,.79],list(q),list(e),.048,mobile?8:12,.048,true)
      M.tube([1.6,1.52,1.32],list(e),list(e.clone().add(V(0,-.004,0))),.036,8,.036,true)
    }
  }
  return {wood:G,metal:M}
}
export function paperTubes(mobile){
  const G=batch(C,0),o=V(0,C.y,0),R=C.radius,clip=limits(C),done=new Set(),nodes=new Map(),links=new Map()
  // 木の柱と横架材の上だけが見える。
  const ok=p=>clip(p,.0,2.77)
  const n=mobile?5:8,joint=(v,r,big)=>{const k=key(v);if(!nodes.has(k))nodes.set(k,[v,r,big]);return k}
  const rod=(a,b,r,color)=>{
    const cut=trim(a,b,ok)
    if(cut&&cut[0].distanceTo(cut[1])>.42*a.distanceTo(b))G.tube(color,list(cut[0]),list(cut[1]),r,n)
  }
  for(const {p}of geodesic(4,.31)){
    if(Math.max(...p.map(v=>v.y*R+C.y))<2.2)continue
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
  for(const [v,r]of nodes.values()){
    i++
    if(!ok(v)||v.y<2.86)continue
    const tone=.94+.12*((i*.618)%1)
    G.ball([.60*tone,.445*tone,.295*tone],v.x,v.y,v.z,r,mobile?7:10,mobile?4:7)
  }
  return {wood:G}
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
export function skin(D,mobile,depth=.045,low=.2){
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
    // 紙管は螺旋の継ぎ目、木球は集成材の層
    float spiral=abs(fract(U.x*3.3+U.y)-.5);
    tint*=1.+near*(.05*field(vec2(U.x*24.,U.y*9.))-.07*(1.-smoothstep(.0,.03,spiral)));
  }
  float bounce=.74+.20*up*up+.11*max(-up,0.)+.10*sat(dot(n,normalize(vec3(-.4,.5,.6))));
  float edge=pow(1.-sat(dot(n,eye)),3.);
  vec3 day=tint*bounce+vec3(.055,.058,.05)*edge;
  float low=exp(-max(P.y-1.2,0.)*.27);
  vec3 eve=kind<.5?tint*vec3(1.08,.91,.66)*(.36+.62*low)*(.82+.25*max(-up,0.)):tint*vec3(1.0,.895,.755)*(.50+.42*low)*(.86+.18*max(-up,0.));
  tint=mix(day,eve,on);`,{uniforms:{kind:{value:kind}},head:'uniform float kind;'})
}
