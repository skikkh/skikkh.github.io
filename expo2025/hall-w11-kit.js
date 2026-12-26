// W11 館内の形を一つの頂点列へまとめる道具と、室内専用の材質。座標は plan の (u, 高さ, v)。
import * as T from './lib/three.module.min.js'
import {air} from './light.js'
import {C,S,origin,toWorld,lanes,cross,mid,panel,rear,theatre,screen} from './hall-w11-plan.js'

export const PAINT=0,FLOOR=1,CARPET=2,STEEL=3,DECK=4,GLOW=5,PRINT=6,SCREEN=7,CLOTH=8,GLOSS=9,BAND=10,SHUTTER=11,PANEL=12,SHADE=13
export const SHEET=2048
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const crossed=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]

export function kit(){
  const P=[],N=[],U=[],K=[],I=[],lamps=[]
  // 展示の腕付き灯は、作る時に頂点へ焼き付ける。描画時の灯の数は増えない。
  function wash(p,n){
    let sum=0
    for(const [at,aim,power] of lamps){
      const d=sub(at,p),r=Math.hypot(...d)||.01,l=(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])/r
      if(l<=0)continue
      const cone=-(d[0]*aim[0]+d[1]*aim[1]+d[2]*aim[2])/r
      sum+=power*l*Math.max(0,(cone-.45)/.55)/(.35+r*r)
    }
    return sum
  }
  function vertex(p,n,ink,k,uv){
    const [x,z]=toWorld(p[0],p[2]),w=lamps.length?Math.min(k===PRINT?2.4:1.3,wash(p,n)):0
    P.push(x,p[1],z)
    N.push(S*n[0]+C*n[2],n[1],S*n[2]-C*n[0])
    // 印字は色の代わりに灯の強さを持つ。その他は uv.x に持つ。
    if(k===PRINT||k===SCREEN){U.push(uv[0],uv[1]);const q=Math.round(64*(1+w));K.push(q,q,q,k)}
    else{U.push(w,uv?uv[1]:0);K.push(ink>>16&255,ink>>8&255,ink&255,k)}
    return P.length/3-1
  }
  // 左下・右下・右上・左上。a×b の細かさで分ける。
  function quad(a,b,c,d,ink,k=PAINT,uv,na=1,nb=1){
    let n=crossed(sub(b,a),sub(d,a))
    if(Math.hypot(...n)<1e-9)n=crossed(sub(c,b),sub(d,b))
    n=unit(n)
    const first=P.length/3
    for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){
      const s=i/na,t=j/nb
      vertex(lerp(lerp(a,b,s),lerp(d,c,s),t),n,ink,k,uv&&[uv[0]+(uv[2]-uv[0])*s,uv[1]+(uv[3]-uv[1])*t])
      if(i&&j){const e=first+j*(na+1)+i,q=e-na-1;I.push(q-1,q,e,q-1,e,e-1)}
    }
  }
  function box(u,U2,y,Y,v,V,ink,k=PAINT,skip=''){
    if(!skip.includes('v'))quad([U2,y,v],[u,y,v],[u,Y,v],[U2,Y,v],ink,k)
    if(!skip.includes('V'))quad([u,y,V],[U2,y,V],[U2,Y,V],[u,Y,V],ink,k)
    if(!skip.includes('u'))quad([u,y,v],[u,y,V],[u,Y,V],[u,Y,v],ink,k)
    if(!skip.includes('U'))quad([U2,y,V],[U2,y,v],[U2,Y,v],[U2,Y,V],ink,k)
    if(!skip.includes('t'))quad([u,Y,V],[U2,Y,V],[U2,Y,v],[u,Y,v],ink,k)
    if(skip.includes('+'))quad([u,y,v],[U2,y,v],[U2,y,V],[u,y,V],ink,k)
  }
  // 角材。端は部材の中に納まるので小口を作らない。
  function bar(a,b,w,h,ink,k=STEEL){
    const t=unit(sub(b,a)),x=unit(crossed(Math.abs(t[1])>.97?[0,0,1]:[0,1,0],t)),y=crossed(t,x)
    const at=(p,i,j)=>[p[0]+x[0]*i*w/2+y[0]*j*h/2,p[1]+x[1]*i*w/2+y[1]*j*h/2,p[2]+x[2]*i*w/2+y[2]*j*h/2]
    for(const [i,j,m,n] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])quad(at(a,i,j),at(a,m,n),at(b,m,n),at(b,i,j),ink,k)
  }
  // 滑らかな管。半径は点ごとに変えられる。
  function tube(points,r,ink,k=GLOSS,sides=8,caps=true){
    let prior
    const rings=points.map((p,i)=>{
      const t=unit(sub(points[i+1]||p,points[i-1]||p))
      let x=prior?sub(prior,t.map(q=>q*(prior[0]*t[0]+prior[1]*t[1]+prior[2]*t[2]))):crossed(Math.abs(t[1])>.9?[1,0,0]:[0,1,0],t)
      x=prior=unit(x)
      const y=crossed(t,x),R=Array.isArray(r)?r[i]:r
      return Array.from({length:sides},(_,j)=>{
        const a=j/sides*2*Math.PI,n=[0,1,2].map(q=>x[q]*Math.cos(a)+y[q]*Math.sin(a))
        return vertex([p[0]+n[0]*R,p[1]+n[1]*R,p[2]+n[2]*R],n,ink,k)
      })
    })
    for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){const q=(j+1)%sides,a=rings[i-1],b=rings[i];I.push(a[j],a[q],b[q],a[j],b[q],b[j])}
    if(caps)for(const g of [rings[0],rings.at(-1)])for(let j=1;j<sides-1;j++)I.push(g[0],g[j],g[j+1])
  }
  // 楕円体。頭部、肩、手先に使う。
  function ball([u,y,v],[a,b,c],ink,k=GLOSS,n=10,m=6){
    const first=P.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const t=j/m*Math.PI,f=i/n*2*Math.PI,q=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)]
      vertex([u+a*q[0],y+b*q[1],v+c*q[2]],unit([q[0]/a,q[1]/b,q[2]/c]),ink,k)
      if(i&&j){const e=first+j*(n+1)+i,g=e-n-1;I.push(g-1,g,e,g-1,e,e-1)}
    }
  }
  // 水平の円板・扇。印字の範囲を渡すと、外接する四角へ貼る。
  function disc([u,y,v],r,ink,k=PAINT,from=0,to=2*Math.PI,sides=28,uv){
    const n=[0,1,0],st=(x,z)=>uv&&[uv[0]+(uv[2]-uv[0])*(.5+x/r/2),uv[1]+(uv[3]-uv[1])*(.5-z/r/2)]
    const c=vertex([u,y,v],n,ink,k,st(0,0))
    let last
    for(let i=0;i<=sides;i++){
      const a=from+(to-from)*i/sides,x=r*Math.cos(a),z=r*Math.sin(a),e=vertex([u+x,y,v+z],n,ink,k,st(x,z))
      if(i)I.push(c,e,last)
      last=e
    }
  }
  const area=([x,y,w,h])=>[x/SHEET,1-(y+h)/SHEET,(x+w)/SHEET,1-y/SHEET]
  const print=(a,b,c,d,cell,k=PRINT,na=1,nb=1)=>quad(a,b,c,d,0,k,area(cell),na,nb)
  function mesh(material,name){
    const g=new T.BufferGeometry(),count=P.length/3
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
    g.setAttribute('finish',new T.Uint8BufferAttribute(K,4))
    g.setIndex(count>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1))
    g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.name='W11 '+name
    return m
  }
  return {quad,box,bar,tube,ball,disc,print,area,mesh,lamps,get count(){return I.length/3}}
}

const f=x=>x.toFixed(4)
const vertexShader=`
attribute vec4 finish;
varying vec3 P,N0;
varying vec4 paint;
varying vec2 sheet;
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;N0=mat3(modelMatrix)*normal;sheet=uv;paint=finish;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
export function hallMaterial(light,print){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.uniforms,printW11:{value:print}},vertexShader,fragmentShader:air+`
uniform float captureFloor;
uniform sampler2D grain,printW11;
varying vec3 P,N0;
varying vec4 paint;
varying vec2 sheet;
float sq(float x){return x*x;}
float lane(float a,float b,float x){return abs(x-(a+b)*.5)-(b-a)*.5;}
void main(){
  if(P.y<captureFloor)discard;
  float k=floor(paint.w+.5);
  vec2 d=P.xz-vec2(${f(origin[0])},${f(origin[1])});
  const vec2 axis=vec2(${C.toFixed(8)},${S.toFixed(8)});
  vec3 Q=vec3(axis.y*d.x-axis.x*d.y,P.y,dot(axis,d));
  vec3 V=normalize(cameraPosition-P),N=normalize(N0);
  if(dot(N,V)<0.)N=-N;
  vec3 L=vec3(axis.y*N.x-axis.x*N.z,N.y,axis.x*N.x+axis.y*N.z);
  // 模様の縁と微細な模様は、1画素が覆う長さで均す。微分と画像の読取は分岐の外に置く。
  vec3 foot=fwidth(Q);
  float px=max(foot.x,max(foot.y,foot.z));
  vec2 wall=abs(L.y)>.6?Q.xz:vec2(abs(L.x)>abs(L.z)?Q.z:Q.x,Q.y);
  vec3 grit=texture2D(grain,wall*.43).rgb,fine=texture2D(grain,wall*2.1).rgb;
  vec4 ink=texture2D(printW11,sheet);
  bool printed=k==6.||k==7.;
  vec3 base=paint.rgb/255.;
  float extra=printed?paint.r/64.-1.:sheet.x;
  if(printed)base=ink.rgb;
  float eve=max(night,smoothstep(.1,.85,after));
  float up=max(L.y,0.),side=1.-abs(L.y);
  // 下弦材の灯が床へ落ち、壁と天井へは照り返しだけが届く。
  vec3 lit=vec3(.440,.443,.440)+vec3(.440,.443,.436)*up+vec3(.265)*side;
  vec2 cell=vec2(fract((Q.x-(${f(mid)}))/6.04+.5)-.5,fract((Q.z-(${f(rear)}))/${f(panel)}+.5)-.5)*vec2(6.04,${f(panel)});
  lit+=.10*up*exp(-.42*dot(cell,cell));
  lit*=mix(1.,.70,smoothstep(5.8,8.6,Q.y));
  // 正面の扉からの昼光。奥へ進むと消える。
  float door=min(min(abs(Q.x+69.35),abs(Q.x+45.35)),min(abs(Q.x+27.4),abs(Q.x+3.35)));
  float gate=exp((Q.z+1.2)*.30)*exp(-sq(door/(2.5+max(0.,-8.2-Q.z)*.45)))*(1.-smoothstep(2.6,4.4,Q.y));
  lit+=mix(vec3(1.02,1.04,1.06),vec3(1.02,.74,.52),dusk)*(1.-eve)*gate*(.35+.65*max(0.,L.z*.8+up*.6));
  // 上映区画は灯を落とし、画面の明るさだけが客席の床と幕へ回る。
  float room=(1.-smoothstep(-.5,.1,max(lane(${f(theatre.u0)},${f(theatre.u1)},Q.x),lane(${f(theatre.v0)},${f(theatre.v1)},Q.z))))*(1.-smoothstep(3.1,7.2,Q.y));
  vec3 beam=vec3(${f((screen.u0+screen.u1)/2)},2.8,${f(screen.v)})-Q;
  float reach=dot(beam,beam);
  lit*=mix(1.,.20,room);
  lit+=room*vec3(.60,.61,.65)*max(0.,.25+.75*dot(L,beam)/sqrt(reach))*16./(16.+reach);
  lit+=vec3(1.,.985,.95)*extra;
  float corner=side*exp(-Q.y*4.2);
  lit*=1.-.24*corner;
  float gloss=.03,rough=24.;
  if(k==0.)base*=.972+.05*grit.g;
  else if(k==1.){
    // 乾いた灰色の床、両縁が白い配線ピットの蓋。
    base*=.86+.17*grit.r+.12*fine.g*(1.-smoothstep(.02,.12,px));
    float e=9.,run=lane(-61.6,-8.2,Q.z);
    ${lanes.map(u=>`e=min(e,max(abs(Q.x-(${f(u)})),run));`).join('')}
    float cells=min(lane(${f(lanes[5])},${f(lanes[3])},Q.x),lane(${f(lanes[2])},${f(lanes[0])},Q.x));
    ${cross.map(v=>`e=min(e,max(abs(Q.z-(${f(v)})),cells));`).join('')}
    float w=px*.75+.002;
    float cover=1.-smoothstep(.53-w,.53+w,e),grate=1.-smoothstep(.33-w,.33+w,e);
    vec2 g=abs(fract(Q.xz/.036)-.5);
    float mesh=mix(.62,smoothstep(.17,.33,max(g.x,g.y)),1.-smoothstep(.006,.022,px));
    base=mix(base,vec3(.80,.80,.785)*(.95+.07*grit.g),cover);
    base=mix(base,mix(vec3(.17,.175,.18),vec3(.60,.62,.62),mesh),grate);
    gloss=.05;
  }else if(k==2.){base*=.87+.21*mix(.5,fine.r,1.-smoothstep(.01,.07,px))+.04*grit.g;gloss=0.;}
  else if(k==3.){base*=.93+.1*grit.r;gloss=.10;rough=34.;}
  else if(k==4.){
    // 折板の裏。山の位置は外装の屋根と同じ434mm間隔、溝は水下へ通る。
    float s=fract(Q.x/.434),fade=1.-smoothstep(.07,.24,px);
    float shape=smoothstep(.06,.17,s)*(1.-smoothstep(.45,.56,s)),slope=smoothstep(.0,.11,s)*(1.-smoothstep(.11,.22,s))-smoothstep(.39,.5,s)*(1.-smoothstep(.5,.61,s));
    base*=mix(.86,.70+.32*shape+.13*slope,fade)*(.95+.08*grit.g);
    gloss=.06;
  }else if(k==8.){
    float a=wall.x*5.2,w=1.-smoothstep(.05,.16,px);
    base*=1.+w*(.42*sin(a*2.+sin(a*.7)*1.6)+.16*sin(a*5.3));gloss=.012;
  }else if(k==9.){gloss=.20;rough=60.;}
  else if(k==10.){
    // 白い囲いの前面に並ぶ円い吹出口。
    float s=(fract(wall.x/1.3428+.5)-.5)*1.3428,r=length(vec2(s,Q.y-5.85)),w=px*.75+.002;
    float seam=1.-smoothstep(.004,.008+px,abs(fract(wall.x/2.6856+.25)-.5)*2.6856);
    base*=(.975+.04*grit.g)*(1.-.16*seam*(1.-smoothstep(.02,.08,px)));
    float front=step(abs(L.y),.4),rim=front*(1.-smoothstep(.178-w,.178+w,r)),hole=front*(1.-smoothstep(.132-w,.132+w,r));
    base=mix(base,vec3(.70,.705,.69)*(1.+.25*sign(Q.y-5.85)),rim);
    base=mix(base,vec3(.055,.06,.062)+.10*smoothstep(-.02,.13,5.85-Q.y),hole);
  }else if(k==11.){
    float s=fract(Q.y/.105);base*=mix(.93,.80+.24*smoothstep(.05,.45,s)*(1.-smoothstep(.82,.98,s)),1.-smoothstep(.02,.07,px));gloss=.05;
  }else if(k==12.){
    // 壁と可動間仕切りの目地
    float s=abs(fract(wall.x/${f(5.6/6)})-.5)*${f(5.6/6)};
    base*=(.97+.05*grit.g)*(1.-.22*(1.-smoothstep(.003,.006+px,s))*(1.-smoothstep(.015,.06,px)));
  }
  vec3 result;
  if(k==5.)result=base*1.35;
  else if(k==7.)result=base*1.06;
  else{
    result=base*sqrt(max(lit,vec3(0.)));
    vec3 H=normalize(V+normalize(vec3(.12,1.,.1)));
    float fres=sq(sq(1.-clamp(dot(N,V),0.,1.)));
    result+=gloss*(vec3(.93,.95,.98)*pow(max(0.,dot(N,H)),rough)*1.4+fres*vec3(.30,.32,.35))*sqrt(dot(lit,vec3(.333)));
  }
  gl_FragColor=vec4(haze(result,P),1.);
}`})
}
// 物の足元の柔らかい影だけを描く透過面。uv は -1〜1、uv の外側ほど薄い。
export function shadeMaterial(light){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,uniforms:{...light.uniforms},vertexShader,fragmentShader:`
uniform float captureFloor;
varying vec3 P,N0;
varying vec4 paint;
varying vec2 sheet;
void main(){
  if(P.y<captureFloor)discard;
  vec2 q=smoothstep(vec2(0.),vec2(.34),.5-abs(paint.xy/255.-.5));
  gl_FragColor=vec4(.015,.016,.02,q.x*q.y*paint.z/255.);
}`})
}
// 影の四角。色の代わりに位置と濃さを持たせる。
export function shadow(k,u0,u1,v0,v1,y,power=.5,soft=.28){
  const a=u0-soft,b=u1+soft,c=v0-soft,d=v1+soft,p=Math.round(power*255)
  k.patch([[a,y,d],[b,y,d],[b,y,c],[a,y,c]],[[0,0],[255,0],[255,255],[0,255]].map(([x,z])=>x<<16|z<<8|p))
}
export function shades(){
  const P=[],N=[],U=[],K=[],I=[]
  return {
    patch(points,inks){
      const e=P.length/3
      points.forEach(([u,y,v],i)=>{const [x,z]=toWorld(u,v);P.push(x,y,z);N.push(0,1,0);U.push(0,0);K.push(inks[i]>>16&255,inks[i]>>8&255,inks[i]&255,SHADE)})
      I.push(e,e+1,e+2,e,e+2,e+3)
    },
    mesh(material,name){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('finish',new T.Uint8BufferAttribute(K,4))
      g.setIndex(I);g.computeBoundingSphere()
      const m=new T.Mesh(g,material);m.name='W11 '+name
      return m
    }
  }
}
