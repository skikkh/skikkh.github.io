import * as T from './lib/three.module.min.js'
// 角度の違う観覧とシークでも同じ光点が同じ位置から動くよう、時間だけで場面を決める。
const start=594
const mix=(a,b,u)=>a+(b-a)*u
export function encore(raw){
  const v=new DataView(raw)
  let offset=0
  const read=()=>{const a=v.getUint16(offset,true);offset+=2;return a}
  const stable=read(),jets=Array.from({length:read()},read)
  const last=read(),levels=[]
  for(let k=0;k<last;k++){
    const t=631+read()*.001
    levels.push({t,offset})
    offset+=2*jets.length
  }
  function segment(t,list){
    let l=0,r=list.length-1
    while(r-l>1){
      const m=l+r>>1
      if(list[m].t<=t)l=m
      else r=m
    }
    return l
  }
  // 44か所を同時に点火せず、発光が読めた区間でだけ粒と煙を発生させる。
  function source(i,t) {
    const k=segment(t,levels),a=levels[k],b=levels[k+1],f=(t-a.t)/(b.t-a.t)
    const rate=c=>mix(v.getUint8(a.offset+2*i+c),v.getUint8(b.offset+2*i+c),f)/255
    return [rate(0),rate(1)]
  }
  const frames=[]
  while(offset<raw.byteLength){
    const t=start+v.getUint32(offset,true)*.001;offset+=4
    const n=read(),delta=n===stable&&frames.at(-1)?.n===n
    if(n>3000||offset+9*n>raw.byteLength)throw Error('隊形データの点数を確認してください')
    const block={n,offset,t}
    if(delta){
      const prev=frames.at(-1).offset
      for(let i=0;i<n*6;i+=2)v.setInt16(offset+i,v.getInt16(offset+i,true)+v.getInt16(prev+i,true),true)
      for(let i=n*6;i<n*9;i++)v.setUint8(offset+i,v.getUint8(offset+i)+v.getUint8(prev+i))
    }
    frames.push(block)
    offset+=9*n
  }
  if(frames.length<478||jets.some(j=>j>=stable))throw Error('終幕の仕込みデータが不足しています')
  const power=Array.from({length:256},(_,i)=>2*(i/255)**2)
  function tex(f,i,j){
    const o=f.offset+f.n*(j<3?j*2:j+3)
    return j<3?v.getInt16(o+2*i,true)/64:power[v.getUint8(o+i)]
  }
  function sample(f){
    const q=frames[f]
    if(!q)return []
    return Array.from({length:q.n},(_,i)=>[tex(q,i,0),tex(q,i,1),tex(q,i,3),tex(q,i,4),tex(q,i,5),tex(q,i,2)])
  }
  const absolute=(x,y,d)=>[-146-.96*x-.28*d,y,528-.28*x+.96*d]
  function origin(j,t){
    const k=segment(t,frames),a=frames[k],b=frames[k+1]
    return absolute(...[0,1,2].map(i=>mix(tex(a,j,i),tex(b,j,i),(t-a.t)/(b.t-a.t))))
  }
  function clock(t){
    const f=segment(t,frames)
    return f+Math.min(.999999,Math.max(0,(t-frames[f].t)/(frames[f+1].t-frames[f].t)))
  }
  const dust=veil(jets,origin,source)
  const tail=fall(jets,origin,source)
  function animate(t,px){
    const visible=t>=631&&t<679
    for(const child of [tail,dust]){
      child.visible=visible&&(child===dust||t<658.5)
      if(child.visible){
        const u=child.material.uniforms
        u.time.value=t-632
        u.px.value=px
      }
    }
  }
  const interval=i=>frames[i+1].t-frames[i].t
  return {sample,clock,interval,stable,absolute,animate,objects:[tail,dust]}
}
function sequence(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function material(vertexShader,fragmentShader,add){
  return new T.ShaderMaterial({uniforms:{time:{value:0},px:{value:1}},vertexShader,fragmentShader,
    transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})
}
function fall(jets,origin,source){
  const rand=sequence(35861)
  const rows=[]
  // 各束は観測した文字の下端に追従。散り始めた粒は親の回転から離れて落下する。
  for(const [i,j] of jets.entries()){
    for(let t=631.08;t<655.06;t+=.011+.009*rand()){
      const [level,length]=source(i,t)
      if(level<.047||rand()>level*1.34)continue
      const start=origin(j,t)
      const ember=rand()<.049
      const k=Math.min(1,length*1.31)
      rows.push(...start,t-632,(rand()-.5)*1.71,rand(),rand()*level,ember?1.62+rand()*.855:(.71+rand()*.667)*(.474+.736*k))
    }
  }
  const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(rows),8)
  g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
  g.setAttribute('born',new T.InterleavedBufferAttribute(buf,1,3))
  g.setAttribute('drift',new T.InterleavedBufferAttribute(buf,4,4))
  const frag=`
    varying vec3 pigment;
    varying vec2 slope;
    void main(){
      vec2 p=gl_PointCoord-.5;
      p.x-=p.y*slope.x;
      float d=dot(p,p);
      float h=75.*p.x*p.x+slope.y*p.y*p.y;
      float k=.276*exp(-h)+.057*exp(-d*25.)+.019*exp(-d*10.);
      gl_FragColor=vec4(pigment*k,1.);
    }`
  const m=material(`
    attribute vec4 drift;
    attribute float born;
    uniform float time,px;
    varying vec3 pigment;
    varying vec2 slope;
    void main(){
      float t=time-born;
      if(t<0.||t>drift.w){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
      float age=t/drift.w;
      vec3 bend=vec3(-.426+drift.x,0.,(drift.y-.5)*1.94);
      vec3 force=vec3(-.38,-4.23,.1)*t;
      vec3 p=position+t*(bend+force-vec3(0.,3.93+drift.z*1.893,0.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      float embers=step(1.54,drift.w);
      float l=px*projectionMatrix[1][1]/gl_Position.w;
      gl_PointSize=clamp(l*(1.86-embers*.83+drift.z*.58),2.84,31.);
      float k=1.-smoothstep(.43,1.,age);
      float scatter=.53+.47*abs(sin(31.*born+17.*time+6.28*drift.z));
      vec3 hot=mix(vec3(1.,.86,.46),vec3(1.,.33,.054),smoothstep(.516,1.,age));
      pigment=hot*mix(1.38,.88,embers)*k*(.6+1.15*drift.z)*scatter;
      vec3 velocity=mat3(modelViewMatrix)*(bend+force*2.);
      slope=vec2(velocity.x/max(.01,-velocity.y+4.),mix(15.,37.,embers));
    }`,frag,true)
  const v=new T.Points(g,m)
  v.name='感謝の文字から降る光'
  v.frustumCulled=false;v.renderOrder=42
  return v
}
// まとまった煙は発生位置を少し遅れて離れ、風に流されながら、隣り合う渦が重なる。
function veil(jets,origin,source){
  const rand=sequence(20132)
  let pts=[],seeds=[]
  for(const [i,j] of jets.entries()){
    for(let t=631.26;t<655.;t+=.39+.223*rand()){
      const [level,length]=source(i,t)
      if(level<.052||rand()>level*1.3)continue
      let [x,y,z]=origin(j,t)
      pts.push(x,y-2.3-6.79*length,z)
      seeds.push(t-632,rand(),rand(),rand())
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
  const m=material(`
    varying vec4 mist;
    varying vec2 phase;
    uniform float time,px;
    attribute vec4 seed;
    void main(){
      float t=time-seed.x;
      if(t<0.||t>24.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
      vec3 p=position;
      p.y+=-4.9*(1.-exp(-t*.86))+t*(.27+seed.w*.83)+1.61*sin(t*.51+7.*seed.w);
      p.x-=t*(1.25+.83*seed.y)+sin(p.z+seed.z*6.28)*t*.226;
      p.z+=t*(seed.z-.37)+1.896*cos(seed.y*6.28+t*.22);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      float spread=9.67+t*(1.81+1.03*seed.z);
      gl_PointSize=clamp(spread*.5*px*projectionMatrix[1][1]/gl_Position.w,2.,284.);
      float f=.185*smoothstep(0.,.64,t)*(1.-smoothstep(7.,24.,t))/(1.+.178*t);
      float warm=(1.-smoothstep(.15,4.51,t))*(1.-smoothstep(20.,23.,time));
      mist=vec4(mix(vec3(.226,.211,.254),vec3(1.44,1.312,.724),warm),f);
      phase=vec2(seed.z*7.038-time*.037,seed.w*4.918+t*.05);
    }`,`
    varying vec4 mist;
    varying vec2 phase;
    float n(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1019,.0973));q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float f(vec2 p){
      vec2 i=floor(p),u=fract(p);
      u=u*u*(3.-2.*u);
      return mix(mix(n(i),n(i+vec2(1,0)),u.x),mix(n(i+vec2(0,1)),n(i+1.),u.x),u.y);
    }
    void main(){
      vec2 q=gl_PointCoord-.5;
      float d=dot(q,q);
      if(d>.25)discard;
      vec2 uv=q*4.2+phase;
      uv+=vec2(f(uv+.124),f(uv+2.329))*.49;
      float w=f(uv)*.573+f(uv*2.32)*.29+f(uv*5.38)*.137;
      gl_FragColor=vec4(mist.rgb,mist.a*smoothstep(.08,.83,w)*pow(max(0.,1.-4.*d),2.));
    }`,false)
  const mists=new T.Points(g,m)
  mists.frustumCulled=false;mists.renderOrder=41
  mists.name='風下へ散る細かな煙'
  return mists
}
