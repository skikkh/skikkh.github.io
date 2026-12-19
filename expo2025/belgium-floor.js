import * as T from './lib/three.module.min.js'

// 048 S08。公式360度1032の8.475秒と設計者写真B6。外壁と柵の中心の差は実測に従う。
// 既存の構造床3面から歩行帯だけを切り分ける。中央、外側、床勾配はそのまま。
export function belgiumFloor(meshes,light){
  const name='S08 ハート 敷材'
  if(!meshes.some(m=>m.name==='S08 ハート 吹抜')||meshes.some(m=>m.name===name))return
  const src=meshes.find(m=>m.userData.group===40&&m.userData.label==='')
  const g=src?.geometry,P=g?.attributes.position,I=g?.index?.array
  const face=[[118,122,123,124],[140,148,123,122],[185,120,123,148]]
  if(P?.count!==200||I?.length!==582||face.some(([i,a,b,c])=>I[i*3]!==a||I[i*3+1]!==b||I[i*3+2]!==c))return
  if(Math.abs(P.getX(122)+261.47246)>.002||Math.abs(P.getY(123)-.15683)>.002)return
  const extra=[],keep=[],inside=[]
  const at=id=>({id,p:new T.Vector3().fromBufferAttribute(P,id)})
  function split(poly,x,z,d,exterior){
    for(let i=0;i<6&&poly.length;i++){
      const t=.291+i*Math.PI/3,nx=Math.cos(t),nz=Math.sin(t),a=[],b=[]
      const gap=p=>(p.x-x)*nx+(p.z-z)*nz-d
      for(let j=0;j<poly.length;j++){
        const u=poly[j],v=poly[(j+1)%poly.length],du=gap(u.p),dv=gap(v.p)
        ;(du<=0?a:b).push(u)
        if((du<=0)!==(dv<=0)){
          const f=du/(du-dv),w={id:P.count+extra.length,u,v,f,p:u.p.clone().lerp(v.p,f)}
          extra.push(w);a.push(w);b.push(w)
        }
      }
      for(let j=2;j<b.length;j++)exterior.push(b[0],b[j-1],b[j])
      poly=a
    }
    return poly
  }
  for(const [,a,b,c]of face){
    const room=split([a,b,c].map(at),-257.44,-105.8,4.49,keep)
    const core=split(room,-257.3814,-105.541,2.103,inside)
    for(let j=2;j<core.length;j++)keep.push(core[0],core[j-1],core[j])
  }
  if(!inside.length||!keep.length)return
  const attrs={}
  for(const [key,A]of Object.entries(g.attributes)){
    if(A.count!==P.count||A.isInterleavedBufferAttribute)return
    const m=A.itemSize,B=new A.array.constructor((P.count+extra.length)*m)
    B.set(A.array)
    for(const {u,v,id,p,f}of extra){
      if(key==='position')p.toArray(B,id*3)
      else for(let k=0;k<m;k++)B[id*m+k]=B[u.id*m+k]*(1-f)+B[v.id*m+k]*f
    }
    attrs[key]=new T.BufferAttribute(B,m,A.normalized)
  }
  const index=new I.constructor(I.length+keep.length)
  index.set(I)
  index.set(keep.map(w=>w.id),I.length)
  for(const [i] of face)index[3*i+2]=index[3*i+1]
  const pos=[]
  for(let j=0;j<inside.length;j+=3)for(const k of [0,2,1])pos.push(...inside[j+k].p.toArray())
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.computeBoundingSphere()
  const mat=light.material(5,null,[.711,.629,.587])
  // 近い2区間から目地を測定。20.5周期/m、長手約5周期/m。視距離に応じて隙間の面積で平均。
  const token='base*=.89+tile*.237;'
  if(!mat.fragmentShader.includes(token)){mat.dispose();geo.dispose();return}
  mat.fragmentShader=mat.fragmentShader.replace(token,token+`
    vec2 axis=vec2(cos(.291),sin(.291));
    vec2 rel=P.xz+vec2(257.44,105.8);
    vec2 mm=vec2(dot(rel,vec2(-axis.y,axis.x)),-dot(rel,axis))*1000.;
    vec2 pitch=vec2(200.,49.),aa=max(.5*fwidth(mm),vec2(.14));
    float row=floor(mm.y/pitch.y);
    mm.x+=mod(row,2.)*100.;
    vec2 id=floor(mm/pitch),edgeDist=abs(fract(mm/pitch+.5)-.5)*pitch;
    vec2 line=(clamp((edgeDist+aa+1.55)/(2.*aa),0.,1.)-clamp((edgeDist+aa-1.55)/(2.*aa),0.,1.));
    line=mix(line,3.10/pitch,smoothstep(.21,.44,aa/pitch));
    float fade=1.-smoothstep(6.,22.,aa.y);
    float varied=fract(52.982*fract(dot(id,vec2(.06711056,.00583715))))-.5;
    float join=1.-(1.-line.x)*(1.-line.y);
    base*=(1.+.176*fade*varied)*(1.-.39*join);
    gloss=.038;
  `)
  // 天窓内法4.22m、高さ10.32m。六角開口を見込む立体角で昼の拡散光を近似。
  // 設計者の夜景B6-2を参照。輪の下面と植栽から受ける暖色は共通の点灯時刻に従う。
  const lightKey='if(barCount>0&&dist<89.&&kind!=4&&kind!=6&&kind!=7){'
  mat.fragmentShader=mat.fragmentShader.replace(lightKey,`
    vec2 offsetS08=P.xz+vec2(257.44,105.8);
    float h2S08=(10.32-P.y)*(10.32-P.y);
    float skyS08=19.64*h2S08/pow(h2S08+dot(offsetS08,offsetS08),2.);
    vec2 dripS08=P.xz+vec2(257.3814,105.541);
    float falloffS08=75./(75.+dot(dripS08,dripS08));
    result+=base*skyS08*vec3(2.40,2.38,2.54)*(1.-after)*(1.-.82*dusk)*(1.-.77*direct);
    result+=base*power*falloffS08*vec3(.327,.291,.089);
  `+lightKey)
  const m=new T.Mesh(geo,mat)
  m.name=name;m.userData.group=40
  g.setIndex(new T.BufferAttribute(index,1))
  for(const [key,A]of Object.entries(attrs))g.setAttribute(key,A)
  meshes.push(m)
}
