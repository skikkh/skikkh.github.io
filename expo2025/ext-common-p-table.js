// 会場の食事場所の木の卓と、二つの座面がつながった合板の腰掛け（共通部品P）。
// 形は協会の360度実写 692-1、694-0、316-3、317-3、318-2。卓の高さ.74と腰掛けの高さ.43を基準に画面上の比から寸法を読んだ。
// 卓: 幅.88・長さ1.26、薄い天板、角の対角線に向く先細りの板の脚。幕板は写真に見えない。腰掛け: 長さ1.09、弧を切り抜いた合板2枚に卵形の座面2つ。
import * as T from './lib/three.module.min.js'
import {calm} from './ext-common-p-calm.js'
function builder(){
  const pos=[],nor=[],uv=[],idx=[]
  const add=(p,n,tag,shade=0)=>{pos.push(...p);nor.push(...n);uv.push(tag,shade);return pos.length/3-1}
  const flat=(P,tag,shade=0)=>{
    const [a,b,c]=P,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i])
    let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l)
    const id=P.map(p=>add(p,n,tag,shade));for(let i=2;i<id.length;i++)idx.push(id[0],id[i-1],id[i])
  }
  // 上下の四角 [中心x,中心z,半幅x,半幅z] をつなぐ角柱
  const post=(y0,a,y1,b,tag,caps=3)=>{
    const c=[[-1,-1],[-1,1],[1,1],[1,-1]],P=(q,y,[s,t])=>[q[0]+s*q[2],y,q[1]+t*q[3]]
    for(let i=0;i<4;i++){const s=c[i],t=c[(i+1)%4];flat([P(a,y0,s),P(a,y0,t),P(b,y1,t),P(b,y1,s)],tag)}
    if(caps&1)flat([...c].reverse().map(s=>P(a,y0,s)),tag)
    if(caps&2)flat(c.map(s=>P(b,y1,s)),tag)
  }
  const done=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
  return {add,flat,post,done,idx}
}
const made=new Map(),keep=(k,f)=>{if(!made.has(k))made.set(k,f());return made.get(k)}
const deskShape=near=>keep('d'+near,()=>{
  const b=builder(),X=.44,Z=.63,H=.74,t=.024,e=near?.003:0
  if(near){
    b.post(H-t,[0,0,X,Z],H-e,[0,0,X,Z],1,1);b.post(H-e,[0,0,X,Z],H,[0,0,X-e,Z-e],1,2)
  }else b.post(H-t,[0,0,X,Z],H,[0,0,X,Z],1)
  // 脚は角の対角線に沿って立つ厚さ2.4cmの板。外の縁はほぼ垂直で、内の縁だけが下へ細る。
  for(const s of [-1,1])for(const u of [-1,1]){
    const d=[-s*Math.SQRT1_2,-u*Math.SQRT1_2],at=(l,w)=>[s*(X-.036)+d[0]*l-d[1]*w,u*(Z-.036)+d[1]*l+d[0]*w]
    const ring=(y,l)=>[[0,-.012],[0,.012],[l,.012],[l,-.012]].map(([a,w])=>{const [x,z]=at(a,w);return [x,y,z]})
    const low=ring(0,.047),up=ring(H-t,.098)
    for(let i=0;i<4;i++){const k=(i+1)%4;b.flat([low[i],low[k],up[k],up[i]],2)}
    if(near)b.flat([...low].reverse(),2)
  }
  return b.done()
})
// 合板の輪郭。上の線と下の線の組。左半分。
const side=[[-.545,0,-.519,0],[-.543,.12,-.512,.10],[-.53,.225,-.49,.195],[-.50,.315,-.45,.265],[-.45,.375,-.395,.305],[-.38,.402,-.32,.32],[-.28,.405,-.24,.305],[-.19,.398,-.165,.255],[-.11,.385,-.105,.17],[-.05,.37,-.055,.075],[0,.362,-.02,0]]
const stoolShape=near=>keep('s'+near,()=>{
  const b=builder()
  // 120mより先は、座面の箱だけ。
  if(near==='afar'){b.post(.25,[0,0,.47,.15],.43,[0,0,.47,.19],5);return b.done()}
  const L=near?side:[0,2,3,5,7,10].map(i=>side[i])
  const all=[...L,...L.slice(0,-1).reverse().map(([a,h,c,g])=>[-a,h,-c,g])],mid=L.length-1
  const depth=(y,o)=>.156-.05*y+o
  for(const s of [-1,1]){
    const p=(x,y,o)=>[x,y,s*depth(y,o)],face=(P,tag,shade)=>b.flat(s>0?P:[...P].reverse(),tag,shade)
    for(let i=0;i<all.length-1;i++){
      const [a,h,c,g]=all[i],[A,H,C,G]=all[i+1],c0=i===mid?-c:c
      face([p(c0,g,.012),p(C,G,.012),p(A,H,.012),p(a,h,.012)],3)
      face([p(a,h,-.012),p(A,H,-.012),p(C,G,-.012),p(c0,g,-.012)],3)
      face([p(a,h,.012),p(A,H,.012),p(A,H,-.012),p(a,h,-.012)],4)
      face([p(c0,g,-.012),p(C,G,-.012),p(C,G,.012),p(c0,g,.012)],4)
    }
    const [a,h,c]=all[mid]
    face([p(c,0,.012),p(-c,0,.012),p(a,h,.012)],3);face([p(a,h,-.012),p(-c,0,-.012),p(c,0,-.012)],3)
  }
  // 卵形の座面。中ほどがわずかにくぼみ、縁は丸い。
  const n=near?24:10
  for(const s of [-1,1]){
    const at=(i,r,y)=>{const t=-i/n*2*Math.PI,c=Math.cos(t),q=Math.sin(t);return [s*.243+.236*r*c,y,.2*r*q*(1+.10*c*s)]}
    const slope=(i,up)=>{const t=-i/n*2*Math.PI,k=Math.sqrt(1-up*up);return [k*Math.cos(t),up,k*Math.sin(t)]}
    const rows=near?[[.95,.406,-.5,4],[1,.413,0,4],[1,.425,.25,4],[.975,.4305,.85,5],[.55,.4265,.998,5]]:[[1,.406,0,4],[1,.43,.5,5]]
    const ring=rows.map(([r,y,up,tag])=>Array.from({length:n},(_,i)=>b.add(at(i,r,y),slope(i,up),tag)))
    for(let k=1;k<ring.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n;b.idx.push(ring[k-1][i],ring[k-1][j],ring[k][j],ring[k-1][i],ring[k][j],ring[k][i])}
    const top=b.add([s*.243,near?.4255:.427,0],[0,1,0],5),low=b.add([s*.243,.406,0],[0,-1,0],3)
    const last=ring.at(-1);for(let i=0;i<n;i++){const j=(i+1)%n;b.idx.push(top,last[i],last[j]);if(near)b.idx.push(low,ring[0][j],ring[0][i])}
  }
  if(near)for(const x of [-.35,.35])b.post(.365,[x,0,.012,.125],.406,[x,0,.012,.125],3,1)
  return b.done()
})
const wood=`
float qHash(float n){return fract(sin(n*12.9898+4.1414)*4375.5453);}
float qSoft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=i.x+i.y*57.;return mix(mix(qHash(a),qHash(a+1.),f.x),mix(qHash(a+57.),qHash(a+58.),f.x),f.y);}
// 幅約9cmの松の集成材。along が木目の向き。
vec3 pine(float across,float along,float seed,float px){
  float lane=floor(across/.092),in1=fract(across/.092),r=qHash(lane+seed*7.),r2=qHash(lane*3.+seed);
  float bend=qSoft(vec2(along*2.6+r*40.,lane+seed))+.35*qSoft(vec2(along*8.+r*70.,in1*3.+seed));
  float g=in1*.092*(.55+.7*r)+.026*bend,knot=0.,halo=0.;
  float cell=.20+.12*r2,at=along/cell+r*9.,id=floor(at)+lane*13.+seed;
  if(qHash(id)<.62){
    vec2 d=vec2((fract(at)-.2-.6*qHash(id+2.))*cell,(in1-.2-.6*qHash(id+5.))*.092);
    float k=.0020+.0085*qHash(id+7.)*qHash(id+8.),e=length(d*vec2(.42,1.));
    knot=(1.-smoothstep(k-max(px*.6,.0008),k+max(px*.6,.0008),e))*min(1.,k*1.6/max(px,.0001));
    halo=exp(-e*e/(k*k*7.));g+=halo*.006*sign(d.y);
  }
  float ph=g/(.0052+.006*r)+r*5.,aa=min(3.,fwidth(ph)),f=fract(ph);
  float late=mix(pow(smoothstep(.2,.92,f),2.)*(1.-smoothstep(.95,1.,f)),.26,smoothstep(.16,.62,aa));
  vec3 c=mix(vec3(.99,.695,.545),vec3(.835,.495,.32),late*.32)*(.965+.06*r2);
  c*=1.+.13*(qSoft(vec2(across*16.+seed,along*5.))-.5);
  c*=1.+.05*(qSoft(vec2(across*420.,along*9.))-.5)*(1.-smoothstep(.0009,.003,px));
  c=mix(c,vec3(.88,.52,.32),halo*.5);
  return mix(c,vec3(.42,.215,.11),knot*.66);
}
`
const looks=new WeakMap()
export function tableLook(light){
  if(looks.has(light))return looks.get(light)
  const m=light.material(5,null,[1,1,1])
  m.vertexShader=m.vertexShader.replace('void main(){',`varying vec3 tableAt;flat varying float tableSeed;
void main(){`).replace('  U=uv;',`  U=vec2(uv.x,0.);
  tableAt=position;
  #ifdef USE_INSTANCING
    tableSeed=floor(fract(dot(instanceMatrix[3].xz,vec2(.317,.571)))*211.);
  #else
    tableSeed=1.;
  #endif`)
  m.fragmentShader=m.fragmentShader.replace('void main(){',`varying vec3 tableAt;flat varying float tableSeed;vec3 tableTint=vec3(1.,1.08,1.17);
${wood}void main(){`).replace('if(U.x>8.){',`
    float tablePx=max(length(dFdx(tableAt)),length(dFdy(tableAt)));
    vec3 tableN=abs(normalize(cross(dFdx(tableAt),dFdy(tableAt))));
    float part=floor(U.x+.5);
    vec3 pineTint=vec3(1.);if(part<2.5){pineTint=tableTint;tableTint=vec3(1.);}
    if(part<1.5){
      base=pine(tableAt.x+.44,tableAt.z,tableSeed,tablePx)*pineTint*col;
      if(tableN.y<.5)base*=.80;
      if(tableAt.y<.72&&tableN.y>.5)occ*=.55;
      gloss=.10;
    }else if(part<2.5){
      vec3 tableF=normalize(cross(dFdx(tableAt),dFdy(tableAt)));float across=dot(tableAt.xz,vec2(-tableF.z,tableF.x));
      base=pine(across+.5,tableAt.y,tableSeed+31.,tablePx)*vec3(.93,.84,.74)*pineTint*col;
      occ*=mix(1.,.62,smoothstep(.5,.71,tableAt.y));
      gloss=.08;
    }else{
      float along=part>4.5?tableAt.x:tableAt.x+tableAt.y*.25,lines=part>4.5?tableAt.z:tableAt.y;
      float g=.6*qSoft(vec2(along*95.+tableSeed,lines*300.))+.4*qSoft(vec2(along*30.,lines*170.+tableSeed))-.5,wear=qSoft(vec2(along*9.+tableSeed*3.,lines*13.))-.5;
      float fine=1.-smoothstep(.002,.009,tablePx);
      base=vec3(.71,.545,.48)*(1.+(part>4.5?.75:.42)*g*fine+.10*wear)*(.93+.14*qHash(tableSeed+2.));
      // 座面は磨れて少し淡く、合板の切り口は濃い層が並ぶ。
      if(part>4.5){
        // 縁は磨れて細く明るい。
        float rim=length(vec2((abs(tableAt.x)-.243)/.236,tableAt.z/.2));
        base*=vec3(1.07,1.05,1.04)*(1.+.16*smoothstep(.93,.98,rim)*fine);
      }
      else if(part>3.5)base*=.80;
      else occ*=mix(1.,.6,smoothstep(.25,.4,tableAt.y));
      base*=col;gloss=part>4.5?.10:.06;
    }
    if(U.x>8.){`)
  // 実写316-3・317-3の天板は床で補正して 赤/緑1.21〜1.24、緑/青1.21。
  calm(m,1.1,[1,1.08,1.17])
  // 木の卓は、この比を素材の色へ入れ、日陰でも同じ木の色に見せる（日なたの見え方は変わらない）。日陰だけ橙に寄っていた。
  // 協会の360度実写316-3・317-3と、別の人の動画 m1eemoXK1sg の398秒・402秒（赤/緑1.13〜1.25、緑/青1.18〜1.25）。
  const tint='vec3(1.000,1.080,1.170)';if(m.fragmentShader.split(tint).length!==2)throw Error('日なたの色の行が見つかりません')
  m.fragmentShader=m.fragmentShader.replace(tint,'tableTint');looks.set(light,m)
  return m
}
const o=new T.Object3D()
// kind は 'desk'（長手はz）か 'stool'（長手はx）。items は [x,y,z,角度,x倍,y倍,z倍]。角度は stockMesh と同じ向き。
// 視点が離れると、次の一枚から軽い形に替える。
export function tableParts(group,light,kind,items,name){
  const shape=kind==='desk'?deskShape:stoolShape
  const m=new T.InstancedMesh(shape(false),tableLook(light),items.length)
  items.forEach(([x,y,z,a,sx=1,sy=1,sz=1],i)=>{o.position.set(x,y,z);o.rotation.y=-a;o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix)})
  m.computeBoundingSphere();m.name=name
  const eye=new T.Vector3(),centre=new T.Vector3()
  m.onBeforeRender=(_r,_s,camera)=>{
    if(!camera.isPerspectiveCamera)return
    const d=eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(centre.copy(m.boundingSphere.center).applyMatrix4(m.matrixWorld))
    m.geometry=shape(kind==='stool'&&d>m.boundingSphere.radius+120?'afar':d<m.boundingSphere.radius+13)
  }
  group.add(m)
  return m
}
