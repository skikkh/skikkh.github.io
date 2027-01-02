// 円形の広場の北の門の前に立つ鏡面の立体。金氏徹平「Hard Boiled Daydream (Sculpture/Spook/Osaka)」。
// 協会の360度実写 310-0・4、311-0・1 から輪郭と寸法を測り、置き場所は大阪市の2025年の空中写真で決めた。寸法の誤差は0.1〜0.2m。
// 裏側の形、厚み、映り込みに出る人は写真で確かめられない。裏は平らに閉じ、厚みは推定。説明台の文字は読めないので入れない。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
const {hypot,sin,cos,PI,max,min,round}=Math
// 台の中心。s は正面に向かって右、d は手前。
const C=[-755.88,-494.5],U=[.831,.5563],V=[-.5563,.831]
const world=(s,y,d)=>[C[0]+U[0]*s+V[0]*d,y,C[1]+U[1]*s+V[1]*d]
const outline=[[0.59,3.76],[0.79,3.7],[0.96,3.57],[1.08,3.39],[1.13,3.19],[1.12,3.0],[1.07,2.81],[0.99,2.63],[0.92,2.5],[0.95,2.44],[1.04,2.43],[1.16,2.42],[1.27,2.35],[1.33,2.23],[1.31,2.11],[1.21,2.05],[1.06,2.03],[0.85,2.02],[0.75,2.0],[0.71,1.92],[0.7,1.62],[0.69,1.32],[0.66,1.17],[0.59,1.05],[0.48,0.97],[0.37,0.96],[0.25,1.0],[0.13,1.1],[-0.0,1.16],[-0.13,1.16],[-0.31,1.11],[-0.49,1.07],[-0.61,1.09],[-0.7,1.18],[-0.72,1.34],[-0.73,1.71],[-0.74,2.0],[-0.85,2.05],[-0.96,2.11],[-1.06,2.23],[-1.13,2.38],[-1.15,2.46],[-1.11,2.55],[-1.0,2.63],[-0.89,2.69],[-0.77,2.77],[-0.66,2.9],[-0.55,3.09],[-0.43,3.29],[-0.29,3.48],[-0.11,3.64],[0.1,3.75],[0.34,3.78]]
const hook=[[-0.79,2.12],[-0.58,2.09],[-0.31,2.1],[-0.18,2.14],[-0.13,2.25],[-0.18,2.36],[-0.27,2.42],[-0.45,2.42],[-0.66,2.42]]
const eyes=[[[0.47,3.3],[0.35,2.74]],[[0.73,3.29],[0.61,2.77]]]
const front=.12,panel=-.30,back=-.44
// 折れ点を通る滑らかな線。
function smooth(p,n,closed=true){
  const o=[],m=p.length,at=i=>closed?p[(i+m)%m]:p[max(0,min(m-1,i))]
  for(let i=0;i<(closed?m:m-1);i++)for(let k=0;k<n;k++){
    const t=k/n,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
    o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
  }
  if(!closed)o.push(p[m-1])
  return o
}
// 幅のある線を、丸い端の輪郭にする。時計回り。
function strip(p,r,n){
  const L=[],R=[],m=p.length,dir=i=>{const a=p[max(0,i-1)],b=p[min(m-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
  p.forEach(([x,y],i)=>{const [a,b]=dir(i);L.push([x-b*r,y+a*r]);R.push([x+b*r,y-a*r])})
  const cap=(q,[a,b])=>Array.from({length:n-1},(_,i)=>{const t=PI/2-PI*(i+1)/n;return [q[0]+(a*cos(t)-b*sin(t))*r,q[1]+(b*cos(t)+a*sin(t))*r]})
  const e=dir(0);return [...L,...cap(p[m-1],dir(m-1)),...R.reverse(),...cap(p[0],[-e[0],-e[1]])]
}
function builder(){
  const P=[],K=[],I=[]
  const point=(s,y,d,k)=>{P.push(...world(s,y,d));K.push(...k);return P.length/3-1}
  // 輪郭に沿って断面を回す。断面は [内側への寄り, 奥行き]。時計回りの輪郭で右手が内側。
  function sweep(line,section,k){
    const m=line.length,ids=line.map((p,i)=>{
      const a=line[(i+m-1)%m],b=line[(i+1)%m],l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
      return section.map(([o,d])=>point(p[0]+n[0]*o,p[1]+n[1]*o,d,k))
    })
    for(let i=0;i<m;i++){const a=ids[i],b=ids[(i+1)%m];for(let j=1;j<section.length;j++)I.push(a[j-1],b[j-1],b[j],a[j-1],b[j],a[j])}
    return ids.map(q=>q.at(-1))
  }
  function fill(line,d,k,flip=false){
    const ids=line.map(([s,y])=>point(s,y,d,k))
    for(const [a,b,c]of T.ShapeUtils.triangulateShape(line.map(p=>new T.Vector2(...p)),[]))flip?I.push(ids[a],ids[b],ids[c]):I.push(ids[a],ids[c],ids[b])
  }
  function box(l,r,b,t,q,f,k){
    const c=(s,y,d)=>point(s,y,d,k),face=(...v)=>{const o=v.map(p=>c(...p));I.push(o[0],o[1],o[2],o[0],o[2],o[3])}
    face([l,b,f],[r,b,f],[r,t,f],[l,t,f]);face([r,b,q],[l,b,q],[l,t,q],[r,t,q]);face([r,b,f],[r,b,q],[r,t,q],[r,t,f]);face([l,b,q],[l,b,f],[l,t,f],[l,t,q]);face([l,t,f],[r,t,f],[r,t,q],[l,t,q])
  }
  function quad(v,k){const o=v.map(p=>point(...p,k));I.push(o[0],o[1],o[2],o[0],o[2],o[3])}
  function mesh(material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
    g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;return m
  }
  return {sweep,fill,box,quad,mesh}
}
// 鏡。空は会場共通の式、地面・トイレ棟の壁・芝の土手・柄入りの塀は、反射した向きの先にある面の色で返す。
function chrome(light){
  return new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,vertexColors:true,side:T.DoubleSide,fragmentShader:varying+air+`
  uniform float captureFloor;
  float spookHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
    if(P.y<captureFloor)discard;
    vec3 view=normalize(P-cameraPosition),n=normalize(toolNormal);
    if(dot(n,view)>0.)n=-n;
    vec3 r=reflect(view,n);
    float dark=(1.-.86*night)*(1.-.35*after*(1.-night));
    vec3 c=atmosphere(normalize(vec3(r.x,max(r.y,.004),r.z)));
    vec2 q=P.xz-vec2(${C[0]},${C[1].toFixed(1)});
    vec3 o=vec3(dot(q,vec2(${U})),P.y,dot(q,vec2(${V})));
    vec3 d=vec3(dot(r.xz,vec2(${U})),r.y,dot(r.xz,vec2(${V})));
    if(d.z>.02){
      float t=(17.-o.z)/d.z,h=o.y+d.y*t,s=o.x+d.x*t,w=.02+.004*t;
      vec3 wall=mix(vec3(.80,.77,.80),mix(vec3(.74,.30,.34),vec3(.32,.42,.66),step(.5,spookHash(floor(vec2(s,h)*7.3)))),.42*step(.46,spookHash(floor(vec2(s,h)*7.3)+7.)));
      vec3 bank=mix(vec3(.13,.19,.055),vec3(.30,.40,.10),smoothstep(.9,1.1,h));
      vec3 far=mix(bank,wall,smoothstep(2.-w,2.+w,h));
      c=mix(c,far*dark,(1.-smoothstep(4.2-w,4.2+w,h))*step(0.,h));
    }else if(d.z<-.02){
      float t=(-3.35-o.z)/d.z,h=o.y+d.y*t,s=o.x+d.x*t;
      c=mix(c,vec3(.085,.083,.095)*dark,step(0.,h)*(1.-smoothstep(4.25,4.31,h))*smoothstep(-6.2,-6.1,s)*(1.-smoothstep(7.4,7.5,s)));
    }
    if(d.y<-.0005){
      float t=-o.y/d.y;vec2 g=o.xz+d.xz*t;
      float px=max(fwidth(g.x),fwidth(g.y));
      vec3 floorTone=vec3(.60,.60,.635)*(.90+.22*spookHash(floor(g*190.))*(1.-smoothstep(.004,.018,px)));
      vec2 row=vec2(g.x/.075,g.y/.30);row.y+=.5*mod(floor(row.x),2.);
      float tone=spookHash(floor(row)),keep=1.-smoothstep(.03,.12,px);
      vec3 stoneTone=vec3(.45,.45,.46)*mix(.93,tone<.25?1.16:tone<.7?1.:.87,keep);
      float pavers=smoothstep(1.95-px,1.95+px,g.y);
      vec3 land=mix(floorTone,stoneTone,pavers);
      vec2 mat=vec2(1.5,1.32)-abs(g);
      land=mix(land,vec3(.035,.04,.05),smoothstep(-px,px,min(mat.x,mat.y)));
      float reach=d.z>.02?(17.-o.z)/d.z:d.z<-.02?(-3.35-o.z)/d.z:999.;
      if(t<reach)c=mix(land*dark,c,smoothstep(40.,130.,t));
    }
    // 台の天板には足元の影と像が映る。
    if(n.y>.9&&P.y<1.)c=mix(c,vec3(.05,.052,.058)*dark,.35);
    float edge=pow(1.-sat(abs(dot(view,n))),5.);
    c*=mix(vec3(.80,.80,.815),vec3(.96),edge);
    c+=vec3(1.,.95,.86)*pow(sat(dot(r,sun)),900.)*(1.-night)*(1.-.8*after)*2.2;
    gl_FragColor=vec4(haze(c,P),1.);
  }`})
}
export function northArtwork(scene,light,mobile){
  const root=new T.Group();root.name='北の門の前の鏡面の立体';scene.add(root)
  const b=builder(),n=mobile?2:4,w=[1,1,1],body=smooth(outline,n)
  // 縁は幅0.16m、角を丸めた帯。中は0.42m奥まった一枚の面。
  b.sweep(body,[[0,back],[0,front-.05],[.007,front-.022],[.022,front-.005],[.045,front],[.08,front+.002],[.115,front],[.138,front-.005],[.153,front-.022],[.16,front-.05],[.16,panel]],w)
  b.fill(body,panel,w);b.fill(body,back,w,true)
  for(const [p,r]of [[smooth(hook,n,false),.075],...eyes.map(p=>[p,.098])]){
    const line=strip(p,r,mobile?6:12),cut=[[0,panel],[0,front-.05],[.012,front-.018],[.035,front]]
    b.sweep(line,cut,w)
    const m=line.length;b.fill(line.map((p,i)=>{const a=line[(i+m-1)%m],c=line[(i+1)%m],l=hypot(c[0]-a[0],c[1]-a[1]);return [p[0]+(c[1]-a[1])/l*.035,p[1]-(c[0]-a[0])/l*.035]}),front,w)
  }
  b.box(-1,1,.215,.95,-.82,.82,w)
  // 台の天端に回る細い明るい縁。
  for(const [l,r,z,Z]of [[-1.004,1.004,.81,.824],[-1.004,1.004,-.824,-.81],[-1.004,-.99,-.81,.81],[.99,1.004,-.81,.81]])b.box(l,r,.938,.954,z,Z,w)
  root.add(b.mesh(chrome(light),'鏡面の像と台'))
  // 黒い下台、敷板、段差板、黒い柱、説明台。
  const k=builder(),ink=[.030,.034,.042],mat=[.040,.046,.056],rubber=[.022,.023,.026],amber=[.72,.40,.03],post=[.052,.054,.062],grey=[.60,.61,.64],paper=[.78,.79,.81]
  k.box(-1.005,1.005,.03,.215,-.825,.825,ink);k.box(-1.5,1.5,0,.032,-1.32,1.32,mat)
  for(const [l,r,z,Z]of [[1.52,1.95,-1.3,.95],[2.1,2.62,-1.3,.95]]){
    const inner=l<2,h=x=>.055*(1-Math.abs(x-2.02)/.62)
    k.quad([[l,max(.004,h(l)),Z],[r,max(.004,h(r)),Z],[r,max(.004,h(r)),z],[l,max(.004,h(l)),z]],rubber)
    if(!mobile)for(let x=l+.05;x<r-.02;x+=.075)for(let d=z+.06;d<Z;d+=.15)k.box(x-.012,x+.012,max(.004,h(x))-.002,max(.004,h(x))+.004,d-.03,d+.03,rubber.map(v=>v*1.8))
  }
  k.box(1.95,2.1,.004,.062,-1.3,.95,amber)
  k.box(2.02,2.14,0,.62,1.0,1.12,post)
  const A=-2.2
  for(const x of [-.25,.25])k.box(A+x-.013,A+x+.013,.02,.91,.607,.633,grey)
  for(const x of [-.25,.25])k.box(A+x-.013,A+x+.013,0,.026,.42,.82,grey)
  k.quad([[A-.29,.84,.84],[A+.29,.84,.84],[A+.29,1.01,.42],[A-.29,1.01,.42]],paper);k.quad([[A-.29,1.0,.42],[A+.29,1.0,.42],[A+.29,.83,.84],[A-.29,.83,.84]],grey)
  root.add(k.mesh(light.material(5,null,[1,1,1],true),'台の足元と説明台'))
  return {update(p){root.visible=hypot(p.x-C[0],p.z-C[1],p.y)<(mobile?90:220)}}
}
const loop=(l,r,q,f)=>[[l,q],[r,q],[r,f],[l,f],[l,q]].map(([s,d])=>{const p=world(s,0,d);return [p[0],p[2]]})
export const artworkBlocks=[{points:loop(-1,1,-.82,.82),h:3.7},{points:loop(-2.49,-1.91,.42,.84),h:1},{points:loop(2.02,2.14,1,1.12),h:.62}]
