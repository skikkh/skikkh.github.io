// 会場の木の長椅子（共通部品P）。リング下と道や広場に置かれた、杉の角材と黒い平鋼の脚の二つの型。
// K: 角材4本、脚は下の角が丸いU字。製造元コトブキの納入写真（会期前、日中）で形と木肌を照合。
// C: 角材3本、脚は角の立った枠で、座面のすぐ下に細い横棒が通る。協会の360度実写 564-3、649-3、666-3。
// 全長1.78、幅.40、高さ.44、角材の厚み.09、脚の間隔は会場点群。平鋼の厚み、ねじ、角の丸みは写真からの近似。
import * as T from './lib/three.module.min.js'
import {calm} from './ext-common-p-calm.js'
export const benchSize={long:1.78,wide:.4,high:.44,deep:.09}
const long=.89,half=.2,top=.44,low=.35,legAt=.81,span=.179,bar=.023
export function partBuilder(){
  const pos=[],nor=[],uv=[],idx=[]
  // 面を1枚ずつ張る。p は反時計回り、n は面の向き。tag は 角材の本数（鉄は0）。
  const face=(p,n,tag)=>{
    const at=pos.length/3
    for(const q of p){pos.push(...q);nor.push(...n);uv.push(tag,0)}
    for(let i=2;i<p.length;i++)idx.push(at,at+i-1,at+i)
  }
  const unit=(a,b,c)=>{
    const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i])
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1
    return n.map(v=>v/l)
  }
  const skin=(p,mid,tag)=>{
    let n=unit(p[0],p[1],p[2])
    if(n.reduce((s,v,i)=>s+v*(p[0][i]-mid[i]),0)<0){p=[...p].reverse();n=n.map(v=>-v)}
    face(p,n,tag)
  }
  // 角を落とした直方体。e が0なら6面だけ。skip は張らない面で、[1,-1]=下の面、[0,1]=前後のほか全部。
  const block=(x,y,z,a,b,c,e,tag,skip)=>{
    const h=[a,b,c],m=[x,y,z],S=[-1,1]
    const at=(k,s,cut)=>m.map((v,i)=>v+s[i]*(h[i]-(i===k||!e?0:e)))
    for(let k=0;k<3;k++)for(const s of S){
      if(skip&&(skip[1]<0?k===1&&s<0:k<2))continue
      const i=(k+1)%3,j=(k+2)%3,q=(u,v)=>{const t=[0,0,0];t[k]=s;t[i]=u;t[j]=v;return at(k,t)}
      skin([q(-1,-1),q(1,-1),q(1,1),q(-1,1)],m,tag)
    }
    if(!e)return
    for(let k=0;k<3;k++)for(const u of S)for(const v of S){
      const i=(k+1)%3,j=(k+2)%3,q=(face,w)=>{const t=[0,0,0];t[k]=w;t[i]=u;t[j]=v;return at(face,t)}
      skin([q(i,-1),q(i,1),q(j,1),q(j,-1)],m,tag)
    }
    for(const u of S)for(const v of S)for(const w of S){const t=[u,v,w];skin([at(0,t),at(1,t),at(2,t)],m,tag)}
  }
  // 平鋼。path は断面の外側の線 [z,y,外向きz,外向きy]。幅は長手方向。
  const strap=(x,path,thick)=>{
    for(let i=1;i<path.length;i++){
      const [a,b,na,nb]=path[i-1],[c,d,nc,nd]=path[i]
      const o0=[a,b],o1=[c,d],i0=[a-na*thick,b-nb*thick],i1=[c-nc*thick,d-nd*thick]
      const mid=[x,(b+d+i0[1]+i1[1])/4,(a+c+i0[0]+i1[0])/4]
      const p=(s,q)=>[x+s*bar,q[1],q[0]]
      skin([p(-1,o0),p(1,o0),p(1,o1),p(-1,o1)],mid,0)
      skin([p(-1,i0),p(1,i0),p(1,i1),p(-1,i1)],mid,0)
      for(const s of [-1,1])skin([p(s,o0),p(s,o1),p(s,i1),p(s,i0)],mid,0)
    }
  }
  const stud=(x,y,z,r,h,n)=>{
    const ring=k=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*Math.PI*2;return [x+r*Math.cos(a),k,z+r*Math.sin(a)]})
    const a=ring(y),b=ring(y+h),mid=[x,y+h*.5,z]
    for(let i=0;i<n;i++)skin([a[i],a[(i+1)%n],b[(i+1)%n],b[i]],mid,0)
    skin(b,mid,0)
  }
  const done=()=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    return g
  }
  return {block,strap,stud,done}
}
const shapes=new Map()
export function benchShape(type='K',near=true){
  const name=type+near
  if(shapes.has(name))return shapes.get(name)
  const b=partBuilder(),count=type==='K'?4:3
  // 'L' = 太い角材1本の腰掛け。長さ1.56m、高さ33.5cm、奥行き32cm（白いドームの小道の口、74-1）。脚は無く、床に直に載る。
  if(type==='L'){
    b.block(0,.1675,0,.78,.1675,.16,near===true?.006:0,1)
    const g=b.done();shapes.set(name,g);return g
  }
  // 150mより遠い時。座面の5面と、脚の前後の面だけ。1mが4画素より小さく、底の平鋼や厚みは1画素に届かない。
  if(near==='afar'){
    b.block(0,(top+low)/2,0,long,.045,half,0,count,[1,-1])
    const x=type==='W'?.66:legAt,w=type==='W'?.05:bar
    for(const s of [-1,1])for(const k of [-1,1])b.block(s*x,low/2,k*(span-.004),w,low/2,.004,0,0,[0,1])
    const g=b.done();shapes.set(name,g);return g
  }
  if(near){
    const gap=.003,w=(.4-gap*(count-1))/count
    for(let i=0;i<count;i++)b.block(0,(top+low)/2,-half+w/2+i*(w+gap),long,.045,w/2,.002,count)
  }else b.block(0,(top+low)/2,0,long,.045,half,0,count)
  // 'W' = 西ゲートと東ゲートのサービス施設の壁ぎわにある、角材3本と幅10cmの太い脚の型。
  if(type==='W'){
    for(const x of [-.66,.66]){for(const k of [-1,1])b.block(x,low/2,k*.19,.05,low/2,.015,0,0);b.block(x,.0175,0,.05,.0175,.21,0,0);b.block(x,low-.0175,0,.05,.0175,.175,0,0)}
    const g=b.done();shapes.set(name,g);return g
  }
  const thick=type==='K'?.007:.009,curve=type==='K'?.034:0
  for(const s of [-1,1]){
    const x=s*legAt,path=[[-span,low,-1,0]]
    if(curve){
      const n=near?5:1
      for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;path.push([-span+curve*(1-Math.cos(a)),curve*(1-Math.sin(a)),-Math.cos(a),-Math.sin(a)])}
      for(let i=n;i>=0;i--){const a=i/n*Math.PI/2;path.push([span-curve*(1-Math.cos(a)),curve*(1-Math.sin(a)),Math.cos(a),-Math.sin(a)])}
      path.push([span,low,1,0])
      b.strap(x,path,thick)
    }else{
      const y=(low)/2
      for(const k of [-1,1])b.block(x,y,k*(span-thick/2),bar,y,thick/2,0,0)
      b.block(x,thick/2,0,bar,thick/2,span-thick,0,0)
      b.block(x,.302,0,.0065,.0045,span-thick,0,0)
    }
    if(near||type==='K')b.block(x,low-.0035,0,bar,.0035,span-thick,0,0)
    if(near&&type==='K')for(const k of [-1,1]){
      const z=k*(span-.052)
      b.stud(x,thick,z,.0125,.002,12)
      b.stud(x,thick+.002,z,.0085,.008,6)
      b.stud(x,thick+.01,z,.0045,.007,8)
    }
  }
  // 4本を下でつなぐ中央の平鋼。納入写真で座面の下に端が見える。
  if(near&&type==='K')b.block(0,low-.003,0,bar,.003,half-.022,0,0)
  const g=b.done()
  shapes.set(name,g)
  return g
}
// 杉の芯持ち角材。年輪の筒と節の枝を立体で決め、どの面にも続いた木目を出す。板の画像は使わない。
export const cedarGrain=`
float pHash(float n){return fract(sin(n*12.9898+4.1414)*4375.5453);}
float pSoft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=i.x+i.y*57.;
  return mix(mix(pHash(a),pHash(a+1.),f.x),mix(pHash(a+57.),pHash(a+58.),f.x),f.y);}
vec3 cedar(vec3 q,float seed,vec3 face,float px){
  float h1=pHash(seed+1.3),h2=pHash(seed+2.7),h3=pHash(seed+5.1),h4=pHash(seed+8.9);
  vec2 pith=vec2(h1-.5,h2-.5)*vec2(.042,.052);
  pith+=vec2(sin(q.x*(1.7+h3)+h4*6.),cos(q.x*(1.3+h4)+h3*6.))*.0075;
  vec2 d=q.yz-pith;
  float rho=length(d),turn=atan(d.y,d.x);
  rho+=.0018*sin(3.*turn+h1*6.)+.0011*sin(5.*turn+h2*6.+q.x*2.)+.0035*(pSoft(vec2(q.x*4.+h1*90.,turn*1.1+4.))-.5);
  float knot=0.,halo=0.,cell=.235+.09*h3,at=q.x/cell+h4*7.,id=floor(at)+seed*3.;
  if(pHash(id+.7)<.86){
    float a=pHash(id+3.1)*6.2832;
    vec2 dir=vec2(cos(a),sin(a));
    float out1=dot(d,dir);
    float dx=(fract(at)-.25-.5*pHash(id+6.4))*cell-.12*out1;
    float dk=length(vec2(dx*.82,dot(d,vec2(-dir.y,dir.x))));
    float rk=.0035+.0075*pHash(id+9.2)*pHash(id+4.4);
    float on=smoothstep(.002,.012,out1);
    rho+=on*.0105*exp(-dk*dk/(rk*rk*7.));
    float soft=max(px*.7,.0008);
    knot=on*(1.-smoothstep(rk-soft,rk+soft,dk))*min(1.,rk*1.6/max(px,.0001));
    halo=on*exp(-dk*dk/(rk*rk*5.));
  }
  float width=.0047+.0031*h2;
  float phase=rho/width+.6*pSoft(vec2(rho*260.,seed));
  float aa=min(3.,fwidth(phase)),f=fract(phase);
  float late=pow(smoothstep(.30,.93,f),1.9)*(1.-smoothstep(.95,1.,f));
  late=mix(late,.27,smoothstep(.16,.62,aa));
  float ending=smoothstep(.6,.9,abs(face.x));
  float heart=(1.-smoothstep(.026,.050,rho+.004*h1))*(.35+.65*h3);
  vec3 early=mix(vec3(1.,.81,.675),vec3(.975,.725,.56),heart);
  vec3 dark=mix(vec3(.70,.445,.295),vec3(.635,.37,.235),heart);
  vec3 c=mix(early,dark,late*(.86-.10*ending));
  // 上の面は日に焼けて淡く、筋も浅い。
  if(face.y>.6)c=mix(c,vec3(1.02,.875,.83),.6);
  float side=abs(face.y)>.6?q.z:q.y;
  float fibre=pSoft(vec2(q.x*11.+h1*50.,side*620.))-.5;
  c*=1.+.15*fibre*(1.-ending)*(1.-smoothstep(.0009,.0032,px));
  c*=1.+.09*(pSoft(vec2(q.x*1.9+h2*40.,side*24.+h3*9.))-.5);
  c=mix(c,vec3(.70,.46,.27),halo*.42);
  c=mix(c,vec3(.33,.20,.125),knot*.87);
  // 木口の乾燥割れ。芯から外へ一筋。
  if(ending>.5){
    c*=.96;
    if(h4>.38&&px<.004){
      float a=h1*6.2832;vec2 dir=vec2(cos(a),sin(a));
      float go=dot(d,dir),off=abs(dot(d,vec2(-dir.y,dir.x))+.0015*sin(go*330.));
      float w=.0017*(1.-smoothstep(.012,.036,go));
      c*=1.-.72*(1.-smoothstep(.0012,.004,px))*step(-.004,go)*(1.-smoothstep(w,w+max(.0007,px),off))*step(.0002,w);
    }
  }
  return c*(.955+.09*h2);
}
`
const looks=new WeakMap()
export const ringSky='.19,.245,.315'
// extra: 影の中だけ散乱光を足すなど、場所ごとの光の差し替え。無ければ会場全体で1つの材質を共有する。
// open: 空の下に置く長椅子。日に焼けて灰みを帯び、天面の明るさは日なたの床とほぼ同じになる。
export function benchLook(light,extra=null,open=false){
  let known=looks.get(light)
  if(!known)looks.set(light,known=new Map())
  const key=(open?'屋外':'')+(extra??'')
  if(known.has(key))return known.get(key)
  const m=light.material(5,null,[1,1,1])
  m.vertexShader=m.vertexShader.replace('void main(){',`varying vec3 benchAt;flat varying vec2 benchSeed;
void main(){`).replace('  U=uv;',`  U=uv;
  benchAt=position;
  #ifdef USE_INSTANCING
    benchSeed=(modelMatrix*instanceMatrix[3]).xz;
  #else
    benchSeed=modelMatrix[3].xz;
  #endif`)
  m.fragmentShader=m.fragmentShader.replace('void main(){',`varying vec3 benchAt;flat varying vec2 benchSeed;
${cedarGrain}void main(){`).replace('if(U.x>8.){',`
    vec3 benchN=abs(normalize(cross(dFdx(benchAt),dFdy(benchAt))));
    float benchPx=max(length(dFdx(benchAt)),length(dFdy(benchAt)));
    if(U.x>.5){
      float count=floor(U.x+.5),pitch=.4/count;
      float row=clamp(floor((benchAt.z+.2)/pitch),0.,count-1.);
      float inside=benchAt.z+.2-(row+.5)*pitch;
      float seed=dot(floor(fract(benchSeed*.173)*211.),vec2(1.,1.71))+row*17.3;
      base=cedar(vec3(benchAt.x,benchAt.y-.395,inside),seed,benchN,benchPx)*col;
      // 材の間の溝。離れると細い線になり、画素より細い分だけ薄くなる。
      float seam=pitch*.5-abs(inside);
      float inner=step(abs(benchAt.z),.2-pitch*.5);
      float reach=.0034+benchPx*.4,groove=1.-smoothstep(.0028,reach,seam);
      base*=mix(vec3(1.),vec3(.68,.60,.53),groove*inner*min(1.,.0056/(.0028+reach))*(1.-smoothstep(.3,.7,benchN.z)));
      // 溝の中の側面。1画素が溝より広い所では、写真と同じ淡い線に見えるよう材の色へ戻す。
      if(benchN.z>.7&&abs(benchAt.z)<.19)base*=mix(mix(vec3(.22,.17,.13),vec3(.52,.40,.30),smoothstep(.425,.44,benchAt.y)),vec3(.70,.62,.56),smoothstep(.0012,.0055,benchPx));
      ${open?`if(benchN.x>.7){
        // 屋外の木口は灰色にやけ、黒ずんだ角材が混じる（862-4、168-3、884-0）。
        float grey=dot(base,vec3(.3,.6,.1)),stain=pSoft(benchAt.zy*19.+seed),black=pHash(seed+4.);
        // 黒ずみは斑でなく、角材1本の全体に柔らかく広がる。溝は木口では黒く見える。
        base=mix(base,grey*vec3(1.03,.97,1.02),.8)*(.94-.44*smoothstep(.5,.95,black)*smoothstep(-.1,.8,stain)-.10*stain);
        base*=1.-.62*groove*inner*min(1.,.0056/(.0028+reach));
      }`:''}
      occ*=count>1.5?mix(.62,1.,smoothstep(.349,.375,benchAt.y)):mix(.72,1.,smoothstep(0.,.10,benchAt.y));
      gloss=.03;
    }else{
      base=vec3(.128,.130,.146)*(.93+.14*tile.r)*(1.+.05*(pSoft(benchAt.zy*900.)-.5)*(1.-smoothstep(.0008,.003,benchPx)));
      occ*=mix(1.,.55,smoothstep(.25,.35,benchAt.y));
      gloss=.11;
    }
    if(U.x>8.){`)
  if(extra)m.fragmentShader=m.fragmentShader.replace('vec3 result=base*(light*occ+key*direct);',extra)
  // 実写307-4の座面は床で補正して 赤/緑1.02、緑/青1.12。
  // 屋外は 862-0・862-4・879-0 の床との比（日なた 赤/緑1.15〜1.26、緑/青1.03〜1.11、明るさ1.0。日陰 赤/緑1.39〜1.45、緑/青1.27〜1.31）。
  calm(m,1.1,open?[1.038,1.14,1.132]:extra?[1,1.14,1.05]:[1.02,1.12,1.11])
  if(!extra&&!open){
    // 大屋根リングの下。横から入る空の光が座面に当たり、日陰でも床より淡い白木に見える。夜は足さない。
    // 日陰の座面÷床: 協会の実写 649-3・666-3・607-2・564-3 は明るさ1.3〜1.8、色み .82〜.93:1:1.05〜1.16。
    // 来場者の写真 EXPO2025-oyane（2025-09-30の朝）は1.33、.87:1:1.07。動画 tZYTiXJGEng（曇り）の97秒・177秒は1.2〜1.6、.94〜.99:1:1.02。
    const sum='vec3 calmLight=light*occ+key*direct;'
    if(m.fragmentShader.split(sum).length!==2)throw Error('長椅子の光の式が見つかりません')
    m.fragmentShader=m.fragmentShader.replace(sum,`light+=vec3(${ringSky})*(1.-direct)*(1.-after)*(1.-.5*dusk)*(.45+.55*max(n.y,0.));
  ${sum}`)
  }
  known.set(key,m)
  return m
}
const turn=new T.Object3D()
const eye=new T.Vector3(),mid=new T.Vector3()
// 視点から並びの端までの距離で形を選ぶ。
export const afarFrom=150
const reach=(m,camera)=>eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(mid.copy(m.boundingSphere.center).applyMatrix4(m.matrixWorld))-m.boundingSphere.radius
/* 長椅子の並びを parent に置く。rows は [X,Z,長手の角度(rad),型('K'|'C'|'W'),色の倍率?,床の高さ?]。座標は parent の内側。
   戻り値に渡す near が真の間だけ角の丸みやねじまで描き、離れると同じ見え方の軽い形に替える。描画は型ごとに1回。 */
export function benchRows(parent,light,rows,{extra=null,name='木の長椅子',auto=false,open=false}={}){
  const look=benchLook(light,extra,open),pairs=[]
  for(const type of ['K','C','W','L']){
    const list=rows.filter(r=>r[3]===type)
    if(!list.length)continue
    const fine=new T.InstancedMesh(benchShape(type,true),look,list.length)
    const plain=new T.InstancedMesh(benchShape(type,false),look,list.length)
    const tinted=list.some(r=>r[4])
    list.forEach(([x,z,a,,tone,y=0],i)=>{
      turn.position.set(x,y,z);turn.rotation.y=-a;turn.updateMatrix()
      fine.setMatrixAt(i,turn.matrix)
      if(tinted)fine.setColorAt(i,new T.Color(...(tone??[1,1,1])))
    })
    plain.instanceMatrix=fine.instanceMatrix
    if(tinted)plain.instanceColor=fine.instanceColor
    fine.computeBoundingSphere();plain.boundingSphere=fine.boundingSphere.clone()
    if(auto){
      // 毎フレームの呼び出しがない場所用。次の一枚から形を替える。
      fine.name=name+type;parent.add(fine)
      fine.geometry=benchShape(type,false)
      fine.onBeforeRender=(_r,_s,camera)=>{
        if(!camera.isPerspectiveCamera)return
        const d=reach(fine,camera)
        fine.geometry=benchShape(type,d<16||(d>afarFrom?'afar':false))
      }
      continue
    }
    fine.name=name+type;plain.name=name+type+'・遠景'
    fine.visible=false
    plain.onBeforeRender=(_r,_s,camera)=>{if(camera.isPerspectiveCamera)plain.geometry=benchShape(type,reach(plain,camera)>afarFrom?'afar':false)}
    parent.add(fine,plain)
    pairs.push([fine,plain])
  }
  let was=false
  return near=>{
    if(near===was)return
    was=near
    for(const [f,p] of pairs){f.visible=near;p.visible=!near}
  }
}
// 屋外に散らばる長椅子のひとまとまり。rows は会場座標の [X,Z,長手の角度(rad),型]。戻り値を毎フレーム呼ぶ。
// 屋外の杉の色の倍率。benchRows の open と組で使う。
export const sunned=[.77,.79,.87]
export function benchField(scene,light,name,rows,ground){
  const xs=rows.map(r=>r[0]),zs=rows.map(r=>r[1])
  const X=(Math.min(...xs)+Math.max(...xs))/2,Z=(Math.min(...zs)+Math.max(...zs))/2
  const reach=Math.max(...rows.map(([x,z])=>Math.hypot(x-X,z-Z)))
  const g=new T.Group();g.name=name;g.position.set(X,0,Z);scene.add(g)
  const near=benchRows(g,light,rows.map(([x,z,a,type])=>[x-X,z-Z,a,type,sunned,ground(x,z)]),{name,open:true})
  return p=>{
    const d=Math.hypot(p.x-X,p.z-Z,p.y)
    g.visible=d<150+reach
    if(g.visible)near(d<18+reach)
  }
}
// 接地の影。contacts() の戻り値へ1台分を足す。
export function benchShade(shade,x,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  for(const d of [-legAt,legAt])shade(x+c*d,z+s*d,.046,.358,.5,-a,.002,.075)
  shade(x,z,1.68,.40,.19,-a,.001,.32)
}
