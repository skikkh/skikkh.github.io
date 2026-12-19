// S16 正面スクリーンの角の2本。元の柱脚と柱頭に合わせて鉄骨と表裏の木材を納める。
import * as T from './lib/three.module.min.js'
export function hungaryPosts(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-67-0')
 const name='S16 正面のシェード支柱'
 if(!base||meshes.some(o=>o.name===name))return
 const g=base.geometry,I=g.index.array,A=g.attributes.position
 if(I.length<5933*3)return
 const P=[],C=[],J=[],drop=[]
 const point=(i,k)=>new T.Vector3().fromBufferAttribute(A,I[i*3+k])
 const material=[.037,.044,.05],timber=[.494,.248,.123]
 // 各断面は後ろ左・後ろ右・前右・前左の順。四隅を実測モデルの頂点から直接取る。
 const pairs=[
  [[5924,5923,5923,5924],[1,2,0,0],[5931,5931,5932,5931],[0,2,1,1],-144.198,21.396],
  [[5922,5922,5921,5921],[0,1,2,0],[5929,5929,5929,5930],[2,1,0,2],-138.075,21.158]
 ]
 for(const [b,bi,t,ti,x,z]of pairs){
  const low=b.map((j,k)=>point(j,bi[k])),high=t.map((j,k)=>point(j,ti[k]))
  if(Math.hypot(low[0].x-x,low[0].z-z)>.003)return
  for(const corners of [low,high])for(let k=0;k<4;k++){
   const v=corners[k]
   if(Math.abs(v.y-(corners===low?-.024:16.577))>.003||Math.abs(v.distanceTo(corners[(k+1)%4])-.2)>.003)return
  }
  function at(row,u,v){
   const [a,b,c,d]=row
   return a.clone().lerp(b,u/200).lerp(d.clone().lerp(c,u/200),v/200)
  }
  function quad(rgb,...points){
   const k=P.length/3
   for(const v of points){P.push(v.x,v.y+base.position.y,v.z);C.push(...rgb)}
   J.push(k,k+1,k+2,k,k+2,k+3)
  }
  function bar(l,r,b,h,color){
   const [a,e]=[low,high].map(row=>[at(row,l,b),at(row,r,b),at(row,r,h),at(row,l,h)])
   for(let j=0;j<4;j++){
    const k=(j+1)%4
    // 受け板とクッションの同じ幅の接触面。木側の面は部分接触なので残す。
    if((j===2&&(b===35||b===158))||(j===0&&(b===37||b===163)))continue
    quad(color,a[j],e[j],e[k],a[k])
   }
   quad(color,...a);quad(color,...e.reverse())
  }
  // GBRC 201号 p.52 図1。外幅200を基準に断面図を採寸。木部30、受け板5は図中指定。
  bar(0,12,0,200,material)
  bar(188,200,0,200,material)
  bar(12,188,96,104,material)
  for(const y of [5,165])bar(14,186,y,y+30,timber)
  // 集成材の裏には左右別々の受けとクッション層。中央の空きを塞がない。
  for(const l of [12,138]){
   for(const y of [37,158])bar(l,l+50,y,y+5,material)
   for(const y of [35,163])bar(l,l+50,y,y+2,material)
  }
 }
 for(const [a,b]of [[5775,5796],[5801,5812],[5917,5924],[5929,5932]]){
  for(let i=a;i<=b;i++){
   const j=i*3
   if(I[j]===I[j+1]||I[j]===I[j+2])return
   const left=i<5797||i===5923||i===5924||i>=5931
   for(let k=0;k<3;k++){
    const p=point(i,k)
    if(Math.abs(p.x-(left?-144.32:-137.64))>.5||Math.abs(p.z-(left?22.14:21.49))>.81)return
   }
   drop.push(j)
  }
 }
 // 5797〜5800は正面の両面。S16資料0・1・4、建築No-022 図1。
 // 台形の四隅と表裏のUVを保持。テンションワイヤーの下に短冊の隙間を開ける。
 const org=g.attributes.uv
 if(!org||!base.material?.uniforms?.tex)return
 const coords=[],maps=[],ids=[]
 // 実物は一枚のテント材。元面の前側から四隅を採り、表裏は同じ短冊で描く。
 const row=[0,1,2,4].map(t=>{
  const i=I[5797*3+t]
  return [A.getX(i),A.getY(i),A.getZ(i),org.getX(i),org.getY(i)]
 })
 if(row.some(([x,y,z],i)=>x< -144.46||x> -137.42||z<21.3||z>22.86||Math.abs(y-(i===0||i===3?16.53:4.91))>.025))return
 // 写真の段数と見付け幅からの近似。背後の窓・開口は既設。風の動きは加えない。
 const rows=18,cols=29
 {
  const [tl,bl,br,tr]=row
  function at(x,y,pull){
   for(let k=0;k<5;k++){
    const low=bl[k]+(br[k]-bl[k])*x,high=tl[k]+(tr[k]-tl[k])*x
    const v=low+(high-low)*y
    if(k<3)coords.push(k===1?v+base.position.y:k===2?v+pull:v)
    else maps.push(v)
   }
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const u=(i+.115)/cols,v=(i+.885)/cols,y=(j+.054)/rows,t=(j+.989)/rows
   const b=coords.length/3
   at(u,y,.025);at(v,y,.025);at(v,t,0);at(u,t,0)
   ids.push(b,b+1,b+2,b,b+2,b+3)
  }
 }
 // 資料0・実写1。背面にある上下二つの窓。既存の窓面に沿わせ、短冊の隙間からだけ見せる。
 for(const f of [231,232,471,472])for(let j=0;j<3;j++){
  const i=I[f*3+j],x=A.getX(i),y=A.getY(i),z=A.getZ(i)
  if(x< -144||x> -138.84||z<21.26||z>21.58||y<7.27||y>14.7)return
  ids.push(coords.length/3)
  coords.push(x,y+base.position.y,z+.012)
  maps.push(-1,y)
 }
 const ribbons=new T.BufferGeometry()
 ribbons.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 ribbons.setAttribute('uv',new T.Float32BufferAttribute(maps,2))
 ribbons.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(coords.length/3).fill(g.attributes.venue.getX(I[5797*3])),1))
 ribbons.setIndex(ids);ribbons.computeVertexNormals()
 const curtain=new T.Mesh(ribbons,light.material(0,base.material.uniforms.tex.value,undefined,false,true,67))
 curtain.material.side=T.DoubleSide
 curtain.material.fragmentShader=curtain.material.fragmentShader.replace('if(any(isnan(result))',`
   if(U.x<-.5){
    float h=U.y>10.7?U.y-11.021:U.y-7.285;
    float viewAngle=abs(dot(view,n));
    vec3 back=vec3(1.82,1.175,.47)*(.54+.46*smoothstep(.2,2.15,h));
    result=mix(vec3(.086,.098,.106),back,power*(.53+.47*viewAngle));
   }
   if(any(isnan(result))`)
 curtain.name='S16 正面短冊の表裏';curtain.userData.group=67
 for(let i=5797;i<=5800;i++)drop.push(i*3)
 // 支柱と同じ描画にワイヤーをまとめる。
 for(let j=1;j<=rows;j++){
  const [a,b,c,d]=row
  const t=j/rows
  const ends=[[b,a],[c,d]].map(([l,h])=>[0,1,2].map(k=>l[k]+(h[k]-l[k])*t))
  const id=P.length/3
  for(const [i,r]of [[0,-1],[1,-1],[1,1],[0,1]]){
   const [x,y,z]=ends[i]
   P.push(x,y+base.position.y+r*.005,z+.003);C.push(...material)
  }
  J.push(id,id+1,id+2,id,id+2,id+3)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(C,3))
 const venue=g.attributes.venue.getX(I[drop[0]])
 geom.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1))
 geom.setIndex(J);geom.computeVertexNormals()
 const obj=new T.Mesh(geom,light.material(0,null,[1,1,1],true,true,67))
 obj.name=name;obj.userData.group=67
 for(const j of drop)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(obj,curtain)
}

// S16 実写0。通路側だけを元の表記・UVのまま発光。裏面と支柱には適用しない。
export function hungarySign(ring,light){
 const m=ring.find(o=>o.userData.group===103)
 if(!m||m.geometry.index.count!==168627||ring.some(o=>o.name==='S16 通路側の二面'))return
 const {index,attributes:{position:p,uv}}=m.geometry,I=index.array
 const P=[],U=[],faces=[44316,44319,44320]
 for(const f of faces)for(let j=3*f;j<3*f+3;j++){
  const i=I[j],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x< -151.97||x> -150.05||y<3.09||y>8.16||z<26.91||z>27.52)return
  P.push(x,y,z);U.push(uv.getX(i),uv.getY(i))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.computeVertexNormals()
 const mat=light.material(0,m.material.uniforms.tex.value)
 const hook='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(hook))return
 mat.fragmentShader=mat.fragmentShader.replace(hook,`
  float u=dot(P.xz-vec2(-151.952,27.503),vec2(.9563,-.292));
  bool jp=u>.203&&u<.935&&P.y>5.42&&P.y<8.047;
  bool en=u>1.054&&u<1.456+.039*(P.y-3.2)&&P.y>3.20&&P.y<5.57;
  if(jp||en){
  vec3 face=texture2D(tex,U).rgb;
  // 既存の原図の字の細線と下端の色を保持。白黒への二値化を避ける。
  float lum=dot(face,vec3(.2126,.7152,.0722));
  float paper=smoothstep(.385,.889,lum);
  vec3 ink=clamp(vec3(paper)+.82*(face-lum),0.,1.);
  vec3 backlit=vec3(.023,.026,.033)+ink*vec3(1.06,1.04,.987);
  result=mix(result,backlit,max(night,smoothstep(.15,.8,after)));
  }
  ${hook}`)
 const sign=new T.Mesh(g,mat)
 sign.name='S16 通路側の二面'
 for(const f of faces)I[3*f+2]=I[3*f+1]=I[3*f]
 index.needsUpdate=true;ring.push(sign)
}
