import {record,outline,within} from './ext-l-ink.js'
// S16 正面スクリーンの角の2本。元の柱脚と柱頭に合わせて鉄骨と表裏の木材を納める。
import * as T from './lib/three.module.min.js'
import {buildAuditorium,auditoriumFloor} from './hungary-auditorium.js'
import {fixedPrint} from './static-memory.js'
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
 // 既設の19区画の表裏から線材の四隅を取得。写真が印刷されていた両面を外す。
 const screens=lamellae(point,drop,base.position.y,light)
 if(!screens)return
 const backing=behind(point,drop,base.position.y,light)

 const work=parts()
 hungaryHills(point,drop,base.position.y,work)
 hungaryPorch(work)
 smallRoofs(point,drop,base.position.y,work)
 const grounds=work.finish(courtPaint(light),'S16 杉の木リングと緑の傾斜面')
 grounds.userData.group=67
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
 meshes.push(obj,screens,grounds,hungaryPanels(light),...backing)
 buildAuditorium(meshes,base,light,parts)
}

// ハンガリー館。会期写真と短冊の施工時の写真では、表示の外は透けている。
// 文字とロゴはそれぞれの板の座標で描く。反対向きから同じ字を読めるよう裏は逆順。
function lettering(){
 const paper=document.createElement('canvas')
 paper.width=640;paper.height=1280
 const c=record(paper,paper.getContext('2d',{alpha:false}))
 c.fillStyle='#fffdf5';c.fillRect(0,0,640,1280)
 c.fillStyle='#192d81'
 // 縦書き五文字を施工写真での字幅に合わせる。端末の縦組用代替字形に依存しない。
 const kana=[
 'M32 9L52 16Q43 57 17 89L1 74Q24 49 32 9 M59 16L77 9Q94 42 100 80L80 87Q74 47 59 16',
 'M7 18L20 3 54 25 40 42Z M8 69Q64 67 86 19L99 36Q81 81 15 91Z',
 'M4 24H37L38 7H58L56 24H85Q84 81 76 88Q71 94 49 92L45 73Q61 76 62 72Q65 64 65 42H54Q49 75 15 96L1 82Q30 66 34 42H4Z M63 7L72 3 81 18 72 22Z M80 4L89 0 98 14 89 19Z',
 'M13 8H34V58H13Z M66 5H87V40Q87 86 37 98L23 81Q66 72 66 41Z',
 'M40 0H60V100H40Z']
 for(let k=0;k<5;k++){
  c.setTransform(1.78,0,0,1.83,71,157+k*189);outline(c,kana[k],'#192d81')
 }
 c.setTransform(0,-1,.93,-.09,487,804)
 c.font='italic 1000 117px Arial,sans-serif'
 c.textAlign='left';c.textBaseline='middle';c.lineWidth=6
 c.strokeStyle=c.fillStyle
 c.fillText('HUNGARY',0,0,704);c.strokeText('HUNGARY',0,0,704)
 c.setTransform(1.7,0,0,1.7,386,862)
 c.fillStyle='#00b8ab'
 c.fill(new Path2D('M97 80Q78 74 76 47C74 6 37 0 22 18C6 35 28 59 49 69Q73 81 97 80'))
 c.fillStyle='#e72144'
 c.fill(new Path2D('M10 43C-1 58 0 74 14 86C11 113 41 134 63 108Q70 100 72 88Q29 80 10 43'))
 const map=new T.CanvasTexture(paper)
 map.anisotropy=8
 fixedPrint(map)
 return map
}

// 橋本組の施工担当者取材。テント生地4色、7通りの長さ。色値と寸法比・順序は施工写真に基づく推定。
const ash=[[.86,.835,.795],[.733,.588,.468],[.505,.351,.289],[.283,.189,.164]]
const bladeLength=[.39,.52,.64,.76,.90,1.05,1.23]
const iron=[.037,.044,.05],oak=[.78,.59,.45]
function rng(n){
 let seed=n
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function parts(){
 const v=[],u=[],col=[],idx=[]
 function quad(a,b,c,d,color,code=-1,other=color){
  const k=v.length/3
  v.push(...a,...b,...c,...d);col.push(...color,...color,...other,...other)
  if(Array.isArray(code))u.push(...code)
  else u.push(code,0,code,0,code,1,code,1)
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function box(map,l,r,h0,h1,t0,t1,color,code=-1){
  const corners=t=>[map(l,h0,t),map(r,h0,t),map(r,h1,t),map(l,h1,t)]
  const a=corners(t0),b=corners(t1)
  for(let k=0;k<4;k++){const j=(k+1)%4;quad(a[k],a[j],b[j],b[k],color,code)}
  quad(...b,color,code);quad(...a.reverse(),color,code)
 }
 function finish(mat,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx)
  g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,mat)
  mesh.name=name
  return mesh
 }
 function relief(outline,faces,color,code){
    const k=v.length/3
    for(const p of outline){v.push(...p);col.push(...color);u.push(code,0)}
    for(const f of faces)idx.push(k+f[0],k+f[1],k+f[2])
 }
 return {quad,box,finish,relief}
}

// 面44244〜44325の全体が一つの独立した標識。木口、裏板、写真に写り込んだ旧短冊ごと差し替える。
export function hungarySign(ring,light){
 const m=ring.find(o=>o.userData.group===103&&o.userData.label==='signs')
 const name='S16 二面の館名と透ける短冊'
 if(!m||m.geometry.index.count!==168627||ring.some(o=>o.name===name))return
 const {index,attributes:{position:p}}=m.geometry,I=index.array
 for(let j=44244*3;j<44326*3;j++){
  const i=I[j],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x< -152.02||x> -150.04||y<-.02||y>8.16||z<26.74||z>27.52)return
 }
 const {quad,box,finish}=parts(),rnd=rng(116),fabric=parts(),lens=[]
 const at=(u,h,w=0)=>[-151.952+.9563*u+.292*w,h,27.503-.292*u+.9563*w]
 const side=(u,h,w)=>at(u+1.478+.03946*h,h,w)
 const d=(l,r,h0,h1,c=iron)=>box(at,l,r,h0,h1,-.172,-.008,c)
 d(0,.18,-.007,8.152)
 box(side,0,.18,-.007,8.152,-.18,0,iron)
 for(const map of [at,side])for(const off of [-.188,-.006]){
  for(const [a,b]of [[0,3.09],[3.1,5.52],[5.53,8.137]])box(map,.013,.167,a,b,off,off+.015,oak,-2)
 }
 d(.18,1.794,8.102,8.152)
 d(.18,1.602,3.096,3.146)
 d(.95,1.034,3.146,8.102)
 d(.18,.95,5.293,5.423)
 d(1.034,1.705,5.716,5.785)
 const white=[1,1,1]
 function label(l,r0,r1,a,b,u0){
  for(const front of [true,false]){
   const w=front?-.014:-.166
   const left=u0+(front?.01:.49),right=u0+(front?.49:.01)
   quad(at(l,a,w),at(r0,a,w),at(r1,b,w),at(l,b,w),white,[left,.005,right,.005,right,.995,left,.995])
  }
 }
 label(.18,.95,.95,5.423,8.102,0)
 label(1.034,1.602,1.704,3.146,5.716,.5)
 for(const [l,r0,r1,b,t,rows,cols]of [[.18,.95,.95,3.146,5.293,8,8],[1.034,1.707,1.797,5.785,8.102,9,8]]){
  for(let i=0;i<rows;i++){
   const right=r1+(r0-r1)*i/rows,h=t-(t-b)*i/rows-.022
   fabric.quad(at(l,h,-.09),at(right,h,-.09),at(right,h+.007,-.09),at(l,h+.007,-.09),iron)
   lens.push(right-l,.007)
   for(let j=0;j<cols;j++){
    const w=(right-l)/cols,x=l+w*(j+.5),half=w*(.27+rnd()*.17)
    const y=h-((t-b)/rows)*bladeLength[Math.floor(rnd()*bladeLength.length)],z=-.083+.046*(rnd()-.5),dx=(rnd()-.5)*.04
    const color=ash[Math.floor(rnd()*ash.length)]
    lens.push(half*2,h-y)
    fabric.quad(at(x-half+dx,y,z+.011),at(x+half+dx,y,z-.01),at(x+half,h,-.09),at(x-half,h,-.09),color,((i*8+j)*.618034)%1)
   }
  }
 }
 const words=lettering(),mat=light.material(0,words,white,true)
 mat.fragmentShader=mat.fragmentShader.replace('if(length(base)<.058)','if(U.x<0.&&length(base)<.058)').replace('if(mapped)base=texture2D(tex,U).rgb;',`
    if(U.x>=0.)base=pow(texture2D(tex,U).rgb,vec3(1.95));
    else if(U.x== -2.)base*=.72+.52*texture2D(wood,vec2(dot(P.xz,vec2(.9563,-.292))*2.8,P.y*.16)).r;
 `).replace('if(any(isnan(result))',`
    if(U.x>=0.){
     float lit=max(night,smoothstep(.16,.84,after));
     result=mix(result*.81+base*.33,base*vec3(1.26,1.26,1.22)+vec3(.006,.008,.011),lit);
    }else if(U.x< -1.5)result+=base*vec3(.35,.25,.18)*(.54+.46*power);
    if(any(isnan(result))`)
 within(mat,'tex',words.image)
 const sign=finish(mat,name)
 for(let j=44244*3;j<44326*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 // 館名板の二つの開口も、横線材から下げた同色の短冊。文字の面にはかけない。
 const fabricSign=fabric.finish(clothSurface(light),'S16 館名の隣の短冊')
 const g=fabricSign.geometry,ends=new Int16Array(lens.length*4)
 for(let k=0;k<lens.length;k+=2)for(let j=0;j<4;j++){
  const a=2*k+j
  ends[2*a]=(j===0||j===3?-1:1)*Math.round(lens[k]*2048)
  ends[2*a+1]=(j<2?-1:1)*Math.round(lens[k+1]*2048)
  g.attributes.normal.setXYZ(a,-.292,0,-.9563)
 }
 g.setAttribute('clothEnd',new T.BufferAttribute(ends,2))
 fabricSign.renderOrder=4
 ring.push(sign,fabricSign)
}

// UENOA・丸八テントの取付写真。横ワイヤーに異なる長さのテント片を掛ける。
// 総数は出展者の公表値。区画ごとの割付・色順は写真の列間隔からの推定。
function lamellae(point,drop,lift,light){
 const spans=[5591,5595,5641,5671,5697,5721,5773,5797,5833,5855,5977,5993,8175,8206,8280,8294,8308,8399,8435]
 const cells=[]
 let area=0,sum=0,frontCount=0
 for(const id of spans){
  const row=[]
  for(let f=id;f<id+2;f++)for(let j=0;j<3;j++){
   const v=point(f,j)
   if(!row.some(p=>v.equals(p)))row.push(v)
  }
  if(row.length!==4)return
  row.sort((a,b)=>a.y-b.y)
  let [a,b,c,d]=row
  if(a.x< -146||a.x> -132||a.z< -14||a.z>24||a.y<3.49||c.y-b.y<4.7)return
  if(a.distanceToSquared(c)+b.distanceToSquared(d)>a.distanceToSquared(d)+b.distanceToSquared(c))[c,d]=[d,c]
  const width=(Math.hypot(a.x-b.x,a.z-b.z)+Math.hypot(c.x-d.x,c.z-d.z))*.5
  const h=(c.y+d.y-b.y-a.y)*.5,rows=Math.round(h/.345)
  // 2cUHe1rqIiI 32.966秒の正面を補正。1列の周期数は上部で約92、下部で約85。
  const front=id===5797
  if(front)for(let j=0;j<rows;j++)frontCount+=Math.round(92-7*j/(rows-1))
  else area+=width*h
  cells.push({a,b,c,d,width,h,rows,front})
  sum+=rows
  const back=id===5591?5877:id===5773?5763:id===5641?5644:id+2
  for(const k of [id,id+1,back,id===5641?5646:back+1])drop.push(3*k)
 }
 const total=35500,N=total+sum,xyz=new Float32Array(12*N),uv=new Float32Array(8*N),colors=new Uint8Array(12*N),ix=new Uint32Array(6*N)
 const rand=rng(8702)
 const axis=new Int8Array(12*N),ends=new Int16Array(8*N)
 let nx=0,nz=0
 let count=0,spent=0,taken=0
 function make(r,s,t,u,color,factor,kind){
  const k=count*4
  const hw=Math.abs((t.x-u.x)*nz-(t.z-u.z)*nx)/254
  for(let j=0;j<4;j++){
   const p=j===0?r:j===1?s:j===2?t:u,id=k+j
   xyz[id*3]=p.x;xyz[id*3+1]=p.y+lift;xyz[id*3+2]=p.z
   ends[id*2]=(j===0||j===3?-1:1)*Math.min(32760,Math.round(hw*4096))
   ends[id*2+1]=(j<2?-1:1)*Math.round(Math.abs(u.y-r.y)*2048)
   axis[id*3]=nx;axis[id*3+2]=nz
   uv[id*2]=kind;uv[id*2+1]=j>1?1:0
   const brightness=kind<0?1:factor*(j<2?1:.88)
   for(let a=0;a<3;a++)colors[3*id+a]=Math.min(255,Math.round(color[a]*brightness*255))
  }
  const m=count++*6
  ix[m]=k;ix[m+1]=ix[m+3]=k+1;ix[m+2]=ix[m+5]=k+3;ix[m+4]=k+2
 }
 // 不規則な長さと折れ癖を個々の四角形に持たせる。上下の列を板で閉じない。
 const r=new T.Vector3(),s=r.clone(),t=r.clone(),u=r.clone()
 for(const {a,b,c,d,width,h,rows,front}of cells){
  const rowArea=width*h/rows,normal=new T.Vector3(d.z-c.z,0,c.x-d.x).normalize()
  nx=Math.round(normal.x*127);nz=Math.round(normal.z*127)
  const L=a.clone(),R=b.clone(),L2=a.clone(),R2=b.clone()
  for(let j=0;j<rows;j++){
   const top=(j+.11)/rows
   L.lerpVectors(c,a,top);R.lerpVectors(d,b,top)
   L2.lerpVectors(c,a,top+1/rows);R2.lerpVectors(d,b,top+1/rows)
   r.copy(L);s.copy(R);r.y+=.006;s.y+=.006
   make(L,R,s,r,iron,1,-1)
   const num=front?Math.round(92-7*j/(rows-1)):Math.round((spent+=rowArea)*(total-frontCount)/area)-taken
   if(!front)taken+=num
   for(let i=0;i<num;i++){
    const mid=(i+.43+rand()*.14)/num,half=(.316+.066*rand())/num,slip=(rand()-.5)*.285/num
    const lean=.076*(rand()-.5),tip=.038*(rand()-.5),length=bladeLength[Math.floor(rand()*bladeLength.length)]
    t.lerpVectors(L,R,mid+half);u.lerpVectors(L,R,mid-half)
    r.lerpVectors(L2,R2,mid-half+slip).lerp(u,1-length).addScaledVector(normal,lean+tip)
    s.lerpVectors(L2,R2,mid+half+slip).lerp(t,1-length).addScaledVector(normal,lean-tip)
    make(r,s,t,u,ash[Math.floor(rand()*4)],.89+.16*rand(),rand())
   }
  }
 }
 if(count!==N)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('color',new T.BufferAttribute(colors,3,true));g.setIndex(new T.BufferAttribute(ix,1))
 g.setAttribute('normal',new T.BufferAttribute(axis,3,true))
 g.setAttribute('clothEnd',new T.BufferAttribute(ends,2))
 g.computeBoundingSphere();g.boundingSphere.radius+=.16
 const m=new T.Mesh(g,clothSurface(light))
 m.renderOrder=4
 m.name='S16 西・正面・東・中庭の短冊とワイヤー';m.userData.group=67
 return m
}

function clothSurface(light){
 const mat=light.material(0,null,[1,1,1],true)
 // ワイヤーと上辺は固定。幕の先を列に沿った弱い風でたわませる。
 // 各辺を画面で約1.7画素広げ、その画素内で生地が覆う面積だけを合成。
 // 真横から細く見える時にも、奥の窓や空を隠さない。
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
 mat.uniforms.clothPixels={value:new T.Vector2(1,1)}
 const frame=new T.Vector4()
 mat.onBeforeRender=renderer=>{
  renderer.getCurrentViewport(frame)
  mat.uniforms.clothPixels.value.set(frame.z*.5,frame.w*.5)
 }
 mat.vertexShader='uniform float time;uniform vec2 clothPixels;attribute vec2 clothEnd;varying vec4 coverageBox;\n'+mat.vertexShader.replace('  P=world.xyz;',`
  if(uv.y<.5&&uv.x>=0.){
    float phase=dot(world.xz,vec2(.84,-.97))+world.y*.88;
    float gust=.6*sin(phase-time*1.87)+.34*sin(8.2*uv.x+phase*1.5+time*(3.61+uv.x));
    float bend=gust*(.0038+.025*pow(uv.x,3.));
    world.xz+=normal.xz*bend;
    world.y+=bend*bend*2.6;
  }
  P=world.xyz;`).replace('gl_Position=projectionMatrix*viewMatrix*world;',`
  mat4 viewClip=projectionMatrix*viewMatrix;
  vec4 clip=viewClip*world;
  vec4 ds=viewClip*vec4(-toolNormal.z,0.,toolNormal.x,0.);
  vec4 dt=viewClip[1];
  vec2 ndc=clip.xy/max(.018,clip.w);
  vec2 hs=(ds.xy-ndc*ds.w)*clothPixels;
  vec2 ht=(dt.xy-ndc*dt.w)*clothPixels;
  float jac=abs(hs.x*ht.y-hs.y*ht.x);
  vec2 dim=max(vec2(.0001),vec2(length(hs),length(ht)));
  vec2 extent=abs(clothEnd)*(jac/(4096.*max(.018,clip.w)))/dim.yx;
  vec2 side=sign(clothEnd);
  float sq=jac/(dim.x*dim.y);
  float spread=1.66/max(.33,sq);
  vec2 delta=(hs*(side.x/dim.x)+ht*(side.y/dim.y))*spread;
  gl_Position=vec4(clip.xy+clip.w*delta/clothPixels,clip.zw);
  coverageBox=vec4(side*(extent+spread*sq),extent);`)
 mat.fragmentShader='varying vec4 coverageBox;\n'+mat.fragmentShader.replace('if(any(isnan(result))',`
   if(U.x>=0.){
    float seam=1.-smoothstep(.028,.045+min(.15,fwidth(U.y)),abs(U.y-.945));
    float side=abs(dot(n,view)),back=abs(dot(n,sun));
    float west=smoothstep(12.6,15.,P.z)*(1.-smoothstep(-138.5,-136.2,P.x));
    float floorLamp=exp(-abs(P.y-5.)*.52);
    float tables=smoothstep(7.1,7.6,P.y)*(1.-smoothstep(14.3,14.96,P.y));
    vec3 inner=vec3(.15,.16,.22)+vec3(1.,.61,.316)*(.102*west*floorLamp+.14*tables*west);
    vec3 leaf=.51*result+col*(.748+.325*back+.147*(1.-side));
    float litRoom=smoothstep(5.92,6.14,P.y)*(1.-smoothstep(14.92,15.13,P.y))*smoothstep(20.87,21.5,P.z);
    inner+=litRoom*vec3(.269,.177,.076);
    float footing=exp(-.43*max(.0,P.y-4.9));
    inner+=vec3(.54,.379,.157)*footing*west;
    result=mix(leaf,col*inner*(.64+.52*U.x)+result*.57,power);
    result*=.904+.096*side-.13*seam;
   }
   if(any(isnan(result))`).replace(/gl_FragColor=vec4\(clamp\(haze\(result,P\),0\.,16\.\),1\.\);/,`\n   vec2 tip=coverageBox.zw,at=abs(coverageBox.xy);\n   vec2 windowPx=mix(vec2(1.65),vec2(.99),smoothstep(vec2(1.45),vec2(4.1),tip));
   vec2 area=smoothstep(-windowPx,windowPx,tip-at)-smoothstep(-windowPx,windowPx,-tip-at);\n   gl_FragColor=vec4(clamp(haze(result,P),0.,16.),area.x*area.y);`)
 return mat
}

// スクリーンの裏の二層。前面と西面を一つの室に開き、窓の奥に光源を置く。
// 開口の範囲は建築形状から取得。器具の列は会期の夕景に基づく。内部の奥行は仮定を含む。
function behind(point,drop,lift,light){
 const work=parts(),pane=parts()
 const {quad,box}=work
 const glass=[.23,.272,.32],warm=[.61,.355,.205],beam=[.19,.135,.088]
 for(const [id,x,z,fixed,inside=1.38]of [[231,.057,1,4],[471,.057,1,4],[285,-1,.057,5],[623,-1,.057,5],[406,-1,-.074,5],[538,-1,-.074,5],[166,-1,.05,4],[246,-.95,-.31,4],
  // 西の引っ込んだ面、段になった所の南北の面、北の面。元の写真のまま残っていた11枚も同じ窓にする。最後の数は奥行き。
  [586,-.98,-.21,8],[6,-.98,-.21,8],[377,-1,-.01,3],[213,-.19,.98,3,.9],[57,-.19,.98,3,.9],[558,-.07,-1,2,.9],[437,-.07,-1,2,.9],[468,-.06,-1,1,.9],[651,-.06,-1,1,.9],[649,-.07,1,1,.9],[560,.07,-1,4]]){
  const vertices=[]
  for(let j=id;j<id+2;j++)for(let k=0;k<3;k++){
   const p=point(j,k)
   if(!vertices.some(a=>a.equals(p)))vertices.push(p)
  }
  if(vertices.length!==4)continue
  vertices.sort((a,b)=>a.y-b.y)
  let [a,b,c]=vertices
  if(a.x*z-a.z*x>b.x*z-b.z*x)[a,b]=[b,a]
  const width=Math.hypot(a.x-b.x,a.z-b.z),y0=a.y,y1=c.y
  if(width<1||y1-y0<2.8||Math.abs(y0-7.285)>.05&&Math.abs(y0-11.021)>.05)continue
  const map=(u,h,w)=>[a.x+(b.x-a.x)*u/width+w*x,h+lift,a.z+(b.z-a.z)*u/width+w*z]
  drop.push(3*id,3*id+3)
  const face=id===231||id===471,side=id===285||id===623
  for(let j=0;j<fixed;j++){
   const lo=width*j/fixed,hi=width*(j+1)/fixed
   pane.quad(map(lo,y0,.022),map(hi,y0,.022),map(hi,y1,.022),map(lo,y1,.022),glass)
  }
  for(const y of [y0,y1])box(map,0,width,y-.038,y+.038,-.088,.058,iron)
  for(let j=0;j<=fixed;j++){
   const u=width*j/fixed
   box(map,u-.026,u+.026,y0,y1,-.035,.064,iron)
  }
  if(side)continue
  const deep=face?7.07:inside
  for(const y of [y0,y1])quad(map(0,y,0),map(width,y,0),map(width,y,-deep),map(0,y,-deep),y===y0?beam:warm,y===y0?2:3)
  for(const u of face?[width]:[0,width])quad(map(u,y0,0),map(u,y0,-deep),map(u,y1,-deep),map(u,y1,0),warm,2)
  quad(map(0,y0,-deep),map(width,y0,-deep),map(width,y1,-deep),map(0,y1,-deep),warm,2)
  const rows=face?(id===231?3:7):2
  for(let j=0;j<rows;j++){
   const w=-deep*(j+.52)/rows
   const h=y1-(id===231?.34:.125)
   box(map,0,width,h+.04,h+.13,w-.085,w+.085,beam)
   for(let i=0;i<2;i++)box(map,width*(i*.5+.041),width*(i*.5+.459),h-.031,h+.018,w-.041,w+.041,warm,4)
  }
 }
 // 40.5秒と43.33秒。坂を上がった先で開く二面。西側に映るのは隣棟の赤い外壁。
 // 開口の柱間は建築データの隅、奥行と横架材は写真からの近似。
 for(const i of [398,399,400,401,565,566,280,281,435,436])drop.push(3*i)
 const start=[-145.05,5.77],corner=[-141.415,10.718],end=[-139.278,10.947]
 const lintel=4.434,sill=1.185
 const frame=[.026,.03,.04],trim=[.14,.117,.102]
 function groundGlass(p,q,n,h,side){
    const dx=q[0]-p[0],dz=q[1]-p[1],length=Math.hypot(dx,dz),c=dx/length,s=dz/length
    const map=(u,y,d)=>[p[0]+u*c-d*s,y+lift,p[1]+u*s+d*c]
    // 協会の館内映像冒頭と2.5秒の折返し。正面から向かって右の片扉のみ外へ開く。
    const frames=side?[0,length*.5,length]:[0,.982,1.972,3.001,4.03,5.081,length]
    const top=3.526
    function leaf(at,a,b,y0,y1,n){
      pane.quad(at(a,y0,.009),at(b,y0,.009),at(b,y1,.009),at(a,y1,.009),glass,12+n*.03)
    }
    for(let j=0;j<n;j++){
      const l=frames[j],r=frames[j+1],upper=side?j===1:j<2
      leaf(map,l,r,upper?top:sill,h,j)
      if(!upper)box(map,l,r,sill,sill+.087,-.114,.036,frame)
    }
    box(map,0,length,h-.102,h,-.114,.036,frame)
    for(let j=0;j<=n;j++){
      const u=frames[j],t=j===0||j===n?.053:.027
      box(map,u-t,u+t,!side&&j===1?top:sill,h,-.139,.044,iron)
    }
    const whiteExit=[1.62,1.8,1.68],lit=[.078,1.163,.586]
    function exitLamp(shift,down){
      const at=(u,y,d)=>map(u+shift,y-down,d)
      box(at,.816,1.148,3.693,3.999,-.219,-.127,frame)
      box(at,.842,1.122,3.718,3.983,-.224,-.22,lit,8)
      box(at,.886,1.013,3.746,3.96,-.225,-.224,whiteExit,8)
      const escape=(a,b,w,c=whiteExit,y=-.228)=>{
        const dx=b[0]-a[0],dy=b[1]-a[1],k=w/Math.hypot(dx,dy)
        const p=(v,s)=>at(v[0]+dy*k*s,v[1]-dx*k*s,y)
        quad(p(a,-1),p(a,1),p(b,1),p(b,-1),c,8)
      }
      for(const [a,b]of [[[.981,3.91],[1.022,3.842]],[[1.022,3.842],[1.058,3.787]],[[1.058,3.787],[1.091,3.786]],[[1.019,3.845],[.974,3.84]],[[.974,3.84],[.963,3.782]],[[.98,3.893],[.934,3.866]],[[.934,3.866],[.929,3.835]],[[.989,3.896],[1.022,3.912]],[[1.022,3.912],[1.056,3.888]]]){
         escape(a,b,.016,lit,-.227)
         escape(a,b,.008,a[0]>=1.012?whiteExit:lit,-.229)
      }
      escape([.951,3.932],[.962,3.906],.017,lit,-.229)
    }
    if(!side){
      box(map,.011,1.971,top-.054,top+.054,-.139,.056,iron)
      const swing=(a,y,b)=>map(1.928-.072*a+.9974*b,y,.024+.9974*a+.072*b)
      const steel=[.21,.213,.211]
      for(const [at,l,r]of [[map,.052,.978],[swing,0,.914]]){
        leaf(at,l,r,sill+.062,top-.055,1)
        for(const k of [l,r-.061])box(at,k,k+.061,sill+.02,top-.053,-.046,.054,iron)
        for(const k of [sill+.032,top-.14])box(at,l,r,k,k+.082,-.046,.054,frame)
        // 召合せの両面の把手、錠前、ドアクローザと丁番
        for(const side of [-1,1]){
          const dm=side*.13
          box(at,r-.115,r-.086,2.017,2.685,dm-.015,dm+.015,trim)
          for(const y of [2.039,2.626])box(at,r-.111,r-.028,y,y+.026,Math.min(dm,0),Math.max(dm,0),trim)
        }
        box(at,r-.052,r-.020,2.26,2.298,.056,.064,steel)
        box(at,l+.056,l+.291,top-.135,top-.073,-.099,-.052,iron)
        for(const y of [sill+.157,2.428,3.208])box(at,l-.009,l+.018,y,y+.089,.034,.071,steel)
      }
      box(map,.004,1.974,sill,sill+.008,-.132,.11,steel)
      // ガラスの両側で向きの変わる誘導灯。枠、白い人物と出入口を別面で表現。
      exitLamp(0,0)
    }
    if(side){
      box(map,0,length,3.476,3.576,-.125,.035,iron)
      exitLamp(.09,-.02)
      box(map,length*.5-.109,length*.5-.086,2.014,2.586,.037,.089,trim)
      // 205.2秒では二枚とも閉じている。退場口として通れるよう、壁側の一枚を外へ開いた状態にする。
      const open=(a,y,b)=>map(length-.056-.087*a-.996*b,y,.045+.996*a-.087*b),steel=[.21,.213,.211]
      const wide=length*.5-.09
      leaf(open,.05,wide-.05,sill+.062,3.47,1)
      for(const k of [0,wide-.061])box(open,k,k+.061,sill+.02,3.474,-.046,.054,iron)
      for(const k of [sill+.032,3.39])box(open,0,wide,k,k+.082,-.046,.054,frame)
      for(const b of [-.13,.13]){
        box(open,wide-.115,wide-.092,2.014,2.586,b-.013,b+.013,trim)
        for(const y of [2.036,2.54])box(open,wide-.112,wide-.03,y,y+.024,Math.min(b,0),Math.max(b,0),trim)
      }
      for(const y of [sill+.157,2.428,3.3])box(open,-.014,.012,y,y+.089,.034,.071,steel)
      return
    }
    box(map,-.107,length+.12,h-.034,h+.05,-.23,.438,frame)
    box(map,-.105,length+.127,h+.05,h+.117,.383,.486,frame)
    for(let j=0;j<4;j++){
      const f=j*1.22+.34
      box(map,0,length+.03,4.34,4.412,-f-.147,-f-.08,frame)
      box(map,.143,length-.264,4.315,4.352,-f-.147,-f-.08,warm,4)
    }

 }
 groundGlass(start,corner,6,lintel,false);groundGlass(corner,end,2,4.395,true)
 // 前室と売場の平面は歩行と同じ roomPlan。壁は室内の仕上げと一緒に hungaryPanels で立てる。
 const vy=(p,y)=>[p[0],y+lift,p[1]]
 const faces=T.ShapeUtils.triangulateShape(roomPlan.map(p=>new T.Vector2(...p)),[])
 for(const [i,j,k]of faces)for(const y of [sill,4.415]){
   const a=vy(roomPlan[i],y),b=vy(roomPlan[j],y),d=vy(roomPlan[k],y)
   quad(a,b,d,a,y<2?[.073,.065,.062]:beam,y<2?7:6)
 }
 // 丘の土に埋まっている外形の面。屋外からは見えず、前室と手洗いへの通路を横切るため外す。
 for(const i of [439,440,589,3782,3783,3961])drop.push(i*3)
 // 1階の壁は縦羽目。左側の折れと扉のくぼみを保って天井の板方向は替える。
 for(const i of [139,140,180,181,182,183,206,210,217,218,219,220,221,222,223,224,225,226,227,
  228,229,230,252,257,364,367,368,369,379,380,381,382,383,384,385,387,448,449,
  452,453,454,455,456,457,458,459,512,513,541,543,544,545,546,547,572,573,621,622,629,630,631,632]){
   const a=point(i,0),b=point(i,1),c=point(i,2)
   const normal=new T.Triangle(a,b,c).getNormal(new T.Vector3())
   if(Math.abs(normal.y)>.64&&normal.y>0)continue
   for(const p of [a,b,c])p.y+=lift
   const A=a.toArray()
   quad(A,b.toArray(),c.toArray(),A,warm,Math.abs(normal.y)>.74?6:5)
   drop.push(i*3)
 }
 // 東側の折れの奥の黒い建具。上の羽目板と開口は別々の面。
 const shop=(a,h,w)=>[-139.351+a*.9974+w*.072,h+lift,12.803+a*.073-w*.997]
 box(shop,.005,1.452,1.181,3.556,-.056,.003,frame,7)
 for(const u of [.014,.735,1.45])box(shop,u-.022,u+.025,1.182,3.548,-.078,-.048,trim)
 for(const u of [.702,.778])box(shop,u-.013,u+.013,2.033,2.548,-.133,-.078,trim)
 const mat=light.material(0,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   if(U.x>=2.){
    float lamp=pow(max(0.,sin(3.141593*U.y)),2.);
    vec3 tint=vec3(1.,.538,.187);
    result=mix(col*.22+result*.31,tint*(.20+.162*U.y+.21*lamp),power);
    if(U.x>2.5)result+=tint*(.153+.27*power);
    if(U.x>3.5&&U.x<4.5)result=tint*((P.y<5.?1.57:.47)+(P.y>10.7?5.45:3.86)*power);
    else if(U.x>4.5&&U.x<6.5){
      float wall=1.-step(5.5,U.x);
      vec3 axis=normalize(toolNormal);
      vec2 e=vec2(axis.z,-axis.x);
      vec2 w=wall>.5?vec2(dot(P.xz,e),P.y):vec2(dot(P.xz,vec2(.995,-.058)),P.z);
      float u=w.x*9.125;
      float extent=fwidth(u);
      float same=noise2(vec2(floor(u),1.33));
      float fiber=noise2(w*vec2(72.,2.56)+2.97*same);
      float vein=texture2D(wood,w*vec2(2.83,.368)+.31*same).r;
      float grain=(.286*vein+.175*same+.142*fiber+.375);
      float joint=(1.-smoothstep(.002,.033+min(extent*.38,.23),abs(fract(u)-.5)))*(1.-smoothstep(.27,.87,extent));
      grain=mix(grain,.71,smoothstep(.56,1.69,extent))*(1.-.44*joint);
      float base=(1.-smoothstep(.89,1.26,P.y))*.63;
      float shelter=1.-smoothstep(2.17,6.62,P.y);
      float pool=pow(max(.0,cos(2.7*P.z-.71*P.x+1.32)),5.);
      vec3 tone=vec3(.776,.629,.486)*(.91+.26*shelter);
      vec3 glow=tint*(.194+shelter*.416+pool*.346+.206*(1.-wall));
      result=(1.-base)*grain*(mix(.369*result+tone*(.44+.28*wall),.183*result+glow,power));
    }
    else if(U.x>7.5)result=col*1.24;
    else if(U.x>6.5){
      vec2 field=P.xz-vec2(-142.92,7.09);
      float spots=.57+.35*exp(-.178*dot(field,field));
      float lights=pow(max(0.,cos(dot(field,vec2(4.146,-3.042)))),6.);
      vec3 rear=col*(.91+.34*power)+vec3(.174,.104,.061)*spots*(1.+.53*power+.41*lights);
      result=abs(n.y)>.6?rear:col*(.65+.23*power);
    }

   }
   if(any(isnan(result))`)
 const mirror=light.material(0,null,[1,1,1],true)
 mirror.transparent=true;mirror.depthWrite=false;mirror.forceSinglePass=true
 mirror.fragmentShader=mirror.fragmentShader.replace('if(any(isnan(result))',`
   vec3 ray=reflect(-view,n);
   vec3 horizon=mix(vec3(.15,.146,.139),atmosphere(ray),smoothstep(-.16,.17,ray.y));
   result=horizon*(.66-.36*power)+vec3(.009,.021,.033);
   float closePane=step(11.,U.x);
   if(closePane>.5&&dot(vec3(-.80594,0.,.592),view)>.015&&P.x< -141.438){
     // 以西の赤い壁面と、窓から通りに開けた側を視線で分ける。
     float xp=ray.x+.014*ray.z;
     float r=(155.654+P.x+.014*P.z)/max(.018,-xp);
     vec3 opposite=P+ray*r;
     float reach=1.-smoothstep(-.177,-.014,xp);
     float roof=6.227+opposite.z*.013;
     float hit=reach*(1.-smoothstep(roof-.027,roof+.036,opposite.y))*(1.-smoothstep(26.1,26.21,opposite.z))*smoothstep(-39.1,-38.91,opposite.z);
     float rib=1.-smoothstep(.06,.119,abs(fract(opposite.z*.12+.208)-.5));
     float gap=1.-smoothstep(.14,.32,abs(opposite.y-5.33));
     vec3 wall=vec3(.487,.048,.054)*(.78+.12*opposite.y/6.-.81*rib*gap);
     float field=1.-smoothstep(.01,.69,opposite.y);
     wall=mix(wall,vec3(.118,.131,.069),.924*field);
     float lens=pow(1.-abs(dot(view,n)),3.);
     float fence=1.-smoothstep(-.054,.05,ray.y);
     vec3 garden=mix(vec3(.116,.152,.069),vec3(.224,.194,.157),smoothstep(-.138,-.089,ray.y));
     vec3 dawn=mix(horizon*.686,garden,fence);
     result=mix(dawn,wall,hit)*(.79+.31*lens)*(1.-.77*power);
     result+=vec3(.013,.023,.035)*(.86+.14*U.x);
   }

   if(any(isnan(result))`).replace('haze(result,P),0.,16.),1.)','haze(result,P),0.,16.),mix(.177,.47-.317*power,closePane*step(.0,dot(view,vec3(-.80594,0.,.592))))+(.66-.446*closePane)*pow(1.-abs(dot(view,n)),4.))')
 const items=[work.finish(mat,'S16 短冊裏の窓枠・奥行と天井照明'),pane.finish(mirror,'S16 両階の隅窓')]
 for(const m of items)m.userData.group=67
 return items
}
// 設計時の図1と図2、竣工時の設計・施工写真と国交省モデルの十二角形を照合。
// 屋根とスロープ上の地被は目地のある床材から切り離す。面の頂点と躯体は残す。
function hungaryHills(point,drop,lift,work){
 const {quad}=work,random=rng(592)
 const turf=[.232,.299,.073],roof=[.31,.316,.288],shade=[.065,.054,.045]
 function cover(i,c,tag){
  const a=point(i,0),b=point(i,1),d=point(i,2)
  a.y+=lift;b.y+=lift;d.y+=lift
  const area=new T.Triangle(a,b,d).getArea()
  if(!(area>.0001))return
  quad(a.toArray(),b.toArray(),d.toArray(),a.toArray(),c,tag)
  drop.push(3*i)
 }
 for(let i=595;i<=611;i++)cover(i,turf,7)
 for(let i=3774;i<=3811;i++){
  const a=point(i,0),b=point(i,1),c=point(i,2)
  if(new T.Triangle(a,b,c).getNormal(new T.Vector3()).y>.43)cover(i,turf,7)
 }
 // 元のドームの面を杉の外皮と遮音壁に分ける。上端は12頂点に実際の楕円が残っている。
 const layers=[[9.03,10.22,6.18],[8.84,9.88,9.23],[8.12,8.83,12.23],[5.31,6.37,16.9]]
 function ring(j,h,push=0){
  const a=j*Math.PI/6+.014+(h-6.18)*.523599/10.72
  const k=h<=9.23?0:h<=12.23?1:2
  const [w,l,m]=layers[k],[v,b,t]=layers[k+1],f=(h-m)/(t-m)
  const y=Math.max(h,6.903-.076*Math.sin(a)*9.634)
  return [-143.937+(w+(v-w)*f+push)*Math.cos(a),y+lift,-25.524+(l+(b-l)*f+push)*Math.sin(a)]
 }
 for(let i=0;i<680;i++){
  const a=point(i,0),b=point(i,1),c=point(i,2)
  const lo=Math.min(a.y,b.y,c.y),hi=Math.max(a.y,b.y,c.y)
  if(lo<5.96||Math.max(a.z,b.z,c.z)>-13.4||Math.min(a.z,b.z,c.z)<-36.4||a.x< -153||a.x> -134)continue
  if(hi>16.86&&lo>16.86){cover(i,roof,9);continue}
  if(hi>7.14&&hi-lo>.58)drop.push(i*3)
 }
 // 会期写真では木口が一段ごとに交互に出る。段数・出寸法・目地は図面と写真からの近似。
 const plies=48,pitch=(16.9-6.14)/plies
 const mul=(u,v,r)=>[u[0]+(v[0]-u[0])*r,u[1]+(v[1]-u[1])*r,u[2]+(v[2]-u[2])*r]
 for(let k=0;k<plies;k++){
  const level=6.14+k*pitch
  for(let j=0;j<12;j++){
   // 横架材の長手を一段ずつ回す。頂部の開口を残し、端面まで実体を持たせる。
   const a=ring(j,level,-.106),b=ring(j+1,level,-.106)
   const bottom=Math.min(6.90-(a[2]+25.52)*.076,6.90-(b[2]+25.52)*.076)
   if(level+pitch<bottom-.16&&k%6)continue
   const top=k===plies-1?.195:.145
   if(k%6===0){
    const h=Math.min(16.9,level+6*pitch+.01)
    quad(a,b,ring(j+1,h,-.106),ring(j,h,-.106),shade,11)
   }
   if(level<bottom-.09)continue
   const near=ring(j,level,.058),far=ring(j+1,level,.058)
   const dn=ring(j,level,-.079),df=ring(j+1,level,-.079)
   const extra=(k+j)%2===0?.083:.025
   const bar=[mul(near,far,-extra),mul(near,far,1+extra),mul(dn,df,1+extra),mul(dn,df,-extra)]
   const row=bar.map(([x,y,z])=>[x,y+top,z])
   const s=.81+.24*random()
   const cedar=[.83*s,.566*s,.389*s]
   for(let i=0;i<4;i++){
    const n=(i+1)%4
    quad(bar[i],bar[n],row[n],row[i],cedar,i%2?6:5)
   }
   quad(...row,cedar,5);quad(...bar.reverse(),cedar,5)
  }
 }
 for(let j=0;j<12;j++){
  const a=ring(j,16.9,.084),b=ring(j+1,16.9,.084)
  const c=ring(j+1,16.9,-.33),d=ring(j,16.9,-.33)
  for(const p of [a,b,c,d])p[1]+=.022
  quad(a,b,c,d,roof,9)
 }
}
function courtPaint(light){
 const mat=light.material(0,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  if(U.x>4.5){
    float toward=abs(dot(view,n));
    float broad=clamp(length(fwidth(P))*.55,.001,.9);
    if(U.x<6.5){
      vec2 cut=vec2((P.x+P.z)*.25,P.y*2.);
      float timber=mix(.64+.66*texture2D(wood,cut).r,1.,smoothstep(.09,.38,broad));
      float seam=pow(abs(cos(atan((P.z+25.524)*.887,P.x+143.937)*6.-.302*(P.y-6.18))),10.);
      float h=P.y-6.78+(P.z+25.52)*.076;
      float low=exp(-.225*max(0.,h));
      vec3 lightUp=vec3(1.,1.055,.904)*(.073+.884*low+.394*seam*(.24+low))*(1.-.48*n.y);
      vec3 tone=mix(col,vec3(.478,.407,.338),.23);
      result=timber*(.46*result+tone*(.42+.20*toward+.21*n.y))*(1.-power)+power*(result*.18+tone*lightUp*timber);
    }else if(U.x<7.5){
      vec2 u=P.xz+P.yy*vec2(.135,-.328);
      float fine=texture2D(grass,mat2(.693,-.39,.39,.693)*u).g;
      float leaf=texture2D(grass,mat2(.327,.176,-.176,.327)*u).r;
      float tone=.13+.83*fine+.66*leaf+.158*noise2(u*1.433)+.12*noise2(u*.46);
      vec3 sward=mix(vec3(.168,.198,.061),vec3(.446,.452,.153),smoothstep(.42,1.23,tone));
      if(U.x>7.17)sward=mix(sward,col,.68);
      result=mix((.20*result+.89*sward)*tone*(.86+.16*n.y),.32*result+sward*vec3(.092,.096,.072),power);
    }else if(U.x<8.5){
      float grit=texture2D(grain,P.xz*1.37).g-.48;
      float cut=smoothstep(.43,.51,abs(fract(P.z*2.483+P.x*6.76)-.5));
      float speck=mix(grit*.41+cut*.004,.0,smoothstep(.01,.073,broad));
      float back=smoothstep(20.,30.,P.z);
      float edge=exp(-.56*abs(P.x+142.));
      vec3 pools=vec3(1.,.578,.211)*(.05+.28*edge+.45*(1.-back));
      result=(1.+speck)*mix(.55*result+col*.44,.76*result+col*pools,power);
    }else if(U.x<9.5){
      result=.76*result+col*.25*(1.-power);
    }else if(U.x<10.5){
      result=vec3(1.,.789,.494)*(.11+2.01*power);
    }else if(U.x<11.5){
      result*=.86;
    }else if(U.x<12.5){
      float woodTone=.67+.61*texture2D(wood,P.z>31.95?vec2((P.z+P.y)*1.45,(P.x+150.69)*.033-.537):vec2((P.x+P.z)*1.45,P.y*.17)).r;
      vec3 porch=vec3(1.,.6,.245)*exp(-.52*max(.0,P.y-1.42));
      result=woodTone*(.77*result+col*mix(vec3(.33),(.097+porch)*step(P.z,31.95),power));
    }else if(U.x<13.5){
      float glow=1.-smoothstep(2.,4.,P.y);
      result=.55*result+col*(.36+.49*power*glow);
    }else if(U.x<16.5){
      float seam=abs(fract((P.x+P.z*.0733)*.916)-.5);
      float width=min(.23,.84*broad);
      float cut=(1.-smoothstep(.009,.014+width,seam))*(1.-smoothstep(.041,.32,broad));
      float hue=noise2(P.xz*3.24)-.5;
      float joint=abs(fract(P.y*12.)-.5);
      float vent=1.-smoothstep(.134,.201,joint);
      float slot=U.x>15.5?.33*mix(vent,.365,smoothstep(.005,.059,broad)):0.;
      float sheet=U.x<14.5?(.975+.045*hue-.167*cut):1.;
      result=(.658*result+col*mix(.401,.057,power))*sheet*(1.-slot);
    }
  }
  if(any(isnan(result))`)
 return mat
}
// 06OC95980Bの園路の端、建築モデルの既設縁、UENOAの正面写真。
// 左右の縁を同じ順で結び、段のない勾配を歩行にも使う。高さの中間は15cm層からの補間。
export const westRise=[
 [-147.98,29.85,-144.73,28.56,.014],
 [-148.86,27.61,-145.61,26.65,.104],
 [-149.806,25.398,-146.79,24.455,.22],
 [-152.245,17.914,-149.12,17.916,.519],
 [-152.309,17.498,-149.06,17.75,.536],
 [-152.237,17.083,-148.98,17.652,.551],
 [-152.035,16.713,-148.897,17.588,.565],
 [-151.725,16.426,-148.707,17.471,.578],
 [-148.638,14.387,-145.86,15.539,.706],
 [-148.291,14.049,-145.31,15.094,.73],
 [-148.091,13.609,-144.98,14.468,.752],
 [-148.067,13.125,-144.935,13.84,.772],
 [-148.221,12.665,-145.078,13.268,.792],
 [-149.657,10.107,-146.612,10.43,.925],
 [-149.808,9.663,-146.682,10.07,.943],
 [-149.792,9.193,-146.639,9.722,.96],
 [-149.61,8.76,-146.452,9.398,.975],
 [-149.287,8.419,-146.123,9.146,.99],
 [-145.13259,5.68797,-143.23227,8.27504,1.185]
]
export const eastRise=[
 [-141.984,28.43,-137.11,28.99,.01],
 [-141.675,26.62,-136.48,26.43,.197],
 [-141.9,25.96,-136.26,25.42,.31],
 [-142.52,25.04,-136.36,24.67,.409],
 [-143.15,24.05,-136.66,23.89,.483],
 [-143.48,23.45,-137.29,23.05,.532],
 [-143.58,22.79,-138.42,22.04,.59],
 [-143.54,21.02,-139.58,21.04,.667],
 [-143.29,20.23,-140.03,20.26,.727],
 [-143.16,19.64,-140.05,19.8,.776],
 [-143.02,18.474,-139.84,19.1,.85],
 [-142.98,17.54,-139.55,18.65,.915],
 [-142.89,15.85,-139.03,17.35,1.02],
 [-142.702,14.22,-138.47,15.04,1.163],
 [-141.415,10.718,-139.28,10.95,1.174]
]
// 坂道の手前の手すり [X,Z,床の高さ]。協会の860と861では、西の植え床は前の角から奥の縁へ回り、中央は先端を一周し、東は前の角まで続く。
// 西の植え床の奥は小道の口で、手すりが切れる。
export const frontRails=[
 [[-147.67,31.1,0],[-147.99,30.02,.01],[-148.31,29.14,.03],[-148.45,28.95,.04],[-148.7,28.83,.04],[-149.25,29.13,.03],[-150.4,30.01,0],[-151.46,30.59,0]],
 [[-144.73,28.56,.014],[-144.42,29.3,0],[-144.24,29.54,0],[-143.98,29.65,0],[-143.69,29.59,0],[-142.89,29.16,0],[-142.45,28.78,0],[-141.984,28.43,.01]],
 [[-137.11,28.99,.01],[-137.31,30.13,0],[-137.5,31.1,0],[-137.52,31.4,0],[-137.42,31.74,0]]]
const hillFaces=[],fences=[]
// 協会の360度映像 0・3.5・7.5・205.2・206.5秒の柱、壁、床との接点を同時に解いた前室と売場。
// 会場座標で±0.15m程度。0-1は入口のガラス、1-2は退場扉、11-12は退場通路、17-18は展示口。
// 手洗い側の曲がりの先（25-27）は映像で隠れており、丘の下に収まる範囲で閉じた。
export const roomPlan=[
 [-145.05,5.77],[-141.415,10.718],[-139.278,10.947],[-139.02,6.83],[-139.01,5.97],[-136.75,5.97],
 [-136.4,2.5],[-136.25,-.35],[-138.45,-.35],[-138.45,.08],[-138.74,.08],[-138.74,.079],[-140.85,-.16],
 [-140.8,.83],[-141.63,1.12],[-141.56,-.26],[-141.56,-1.69],[-141.56,-1.94],[-144.04,-1.94],[-144.47,-1.94],
 [-144.47,-5.11],[-146.44,-5.11],[-146.85,-1.99],[-147,-.62],[-146,-.56],[-145.25,-.42],[-144.72,-.03],
 [-144.53,.29],[-144.42,.56],[-144.33,.92],[-144.31,1.35],[-144.93,5.73]
]
// 前室の中に立つもの。柱A・B・E・D、柱の間の腰掛け、受付、会計台、棚の下台。描画と歩行に共用する。
const pillarA=[[-141.45,3.67],[-141.54,4.31],[-141.45,4.58],[-141.09,4.56],[-141.14,4.15]]
const pillarB=[[-141.35,1.79],[-141.59,2.72],[-140.76,2.26],[-140.84,1.71]]
const pillarE=[[-141.02,5.47],[-141.1,5.8],[-140.91,6.3],[-140.46,6],[-140.57,5.5],[-140.85,5.45]]
const pillarD=[[-138.78,1.17],[-138.84,2.06],[-138.2,2],[-138.16,1.36]]
const benchB=[[-141.63,1.12],[-141.73,2.03],[-141.35,1.79],[-140.84,1.71],[-140.8,.83]]
const benchA=[[-141.59,2.72],[-141.56,3],[-141.45,3.67],[-141.14,4.15],[-141.12,4.3],[-140.76,4.3],[-140.86,3.5],[-140.76,2.26]]
const benchD=[[-138.44,.1],[-138.3,.98],[-138.16,1.34],[-137.82,1.16],[-137.95,.1]]
const reception=[[-141.9,6.06],[-142.64,6.45],[-143.72,7.62],[-141.75,10.28],[-141.42,9.5],[-141.8,6.7]]
const cashier=[[-138.88,4.55],[-138.98,5.09],[-137.95,5.22],[-137.85,4.52]]
const lowShelf=[[-136.82,-.33],[-136.99,2.45],[-137.1,2.69],[-137.22,3.78],[-137.24,4.12],[-136.56,4.12],[-136.4,2.5],[-136.25,-.33]]
// 退場扉の外で坂へ張り出す外壁。建物の測量面の頂点をそのまま使う。
const outerWall=[[-139.278,10.947],[-139.35,11.87],[-140.43,14.51],[-140.08,15.16],[-139.93,14.8],[-138.55,15.22],[-139.06,17.35],[-138.42,18.51],[-136,18.51],[-136,10.95]]
const standing=[pillarA,pillarB,pillarE,pillarD,benchA,benchB,benchD,reception,cashier,lowShelf]
// 内側なら辺までの最短距離の二乗、外側なら負にして返す。skip は通り抜ける辺。
function depthIn(path,x,z,skip=[]){
 let inside=false,near=Infinity
 for(let i=0,n=path.length;i<n;i++){
  const [a,b]=path[i],[c,d]=path[(i+1)%n],u=c-a,v=d-b
  if((b>z)!==(d>z)&&x<a+(z-b)*u/v)inside=!inside
  if(skip.includes(i))continue
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  near=Math.min(near,(x-a-u*t)**2+(z-b-v*t)**2)
 }
 return inside?near:-near
}
for(const row of [westRise,eastRise]){
 for(let i=1;i<row.length;i++){
  const [a,b,c,d,e]=row[i-1],[f,g,h,j,k]=row[i]
  hillFaces.push([[a,e,b],[c,e,d],[f,k,g]],[[c,e,d],[h,k,j],[f,k,g]])
  // 柵の裏をすり抜けない。開口側には折り返さない。
  if(row===westRise?i>1:i<row.length-1)fences.push([a,b,f,g])
  if(row===westRise||i<row.length-2)fences.push([c,d,h,j])
 }
}
for(const p of frontRails)for(let i=1;i<p.length;i++)fences.push([p[i-1][0],p[i-1][1],p[i][0],p[i][1]])
function alongRamp(x,z){
 for(const [a,b,c]of hillFaces){
  const ax=x-a[0],az=z-a[2],u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],s=c[2]-a[2]
  const area=u*s-r*v
  if(Math.abs(area)<.000001)continue
  const j=(ax*s-az*r)/area,k=(az*u-ax*v)/area
  if(j>=-.0001&&k>=-.0001&&j+k<=1.0001)return a[1]*(1.-j-k)+b[1]*j+c[1]*k
 }
}
import {frontBlocked} from './shinpo-rest.js'
export function hungaryWay(x,z){
 if(z>=18.5&&frontBlocked(x,z))return false
 if(x< -154||x> -131.56||z< -33.9||z>32.37)return
 if(z<6.76){
   const floor=auditoriumFloor(x,z)
   if(floor!==undefined)return floor
 }
 if(z<-5.2)return
 if(x>=-152.21&&x<=-148.39&&z>=31.34&&z<32.29)return false
 if(z>30.31)return
 for(const [a,b,c,d]of fences){
  const u=c-a,v=d-b,r=x-a,s=z-b
  const along=Math.max(0,Math.min(1,(r*u+s*v)/(u*u+v*v)))
  if((r-u*along)**2+(s-v*along)**2<.0484)return false
 }
 // 来場者用開口。壁芯に平行な横座標と東側への奥行を建具と共用する。
 const xx=x+145.05,zz=z-5.77
 const u=xx*.592+zz*.80594,d=xx*.80594-zz*.592
 if(u>-.36&&u<6.38&&d> -1.44&&d<.338){
   // 左は閉、右は外開き。枠の厚い召合せと扉の開放時の把手をよける。
   if(d>-.224&&(u<1.209||u>1.696))return false
   if(d> -1.193&&d<.218&&Math.abs(u-(1.928+.072*(d+.024)))<(d<-.614?.323:.231))return false
   if(d>=-.025)return 1.185
 }
 // 退場扉。召合せから西は閉、東は壁に沿って外へ開いた扉。その間を通る。
 const s=(x+141.415)*.9943+(z-10.718)*.1066,e=(z-10.718)*.9943-(x+141.415)*.1066
 if(s>-.12&&s<2.4&&e>-.24&&e<1.24){
   if(e<.25&&s<1.29||s>1.83)return false
   if(e<.02)return 1.185
 }
 const inner=depthIn(roomPlan,x,z,[11,17])
 if(inner>=0){
   if(inner<.0484)return false
   for(const path of standing)if(depthIn(path,x,z)>-.0484)return false
   // 傘立て、黒い箱、案内台、買物かご
   for(const [a,b,r]of [[-144.39,3.79,.44],[-144,1.1,.44],[-144.68,5.24,.4],[-144.35,3.15,.36],[-141.74,-1.76,.34],[-138.62,.88,.38]])
     if((x-a)**2+(z-b)**2<r*r)return false
   return 1.185
 }
 const h=alongRamp(x,z)
 if(h===undefined)return
 // 坂道の日傘の柱（ext-f-hungary-hill.js の hillParasols と同じ位置）
 for(const [a,b]of [[-149.1,10.2],[-150.7,17.4],[-149.3,25.3]])if((x-a)**2+(z-b)**2<.09)return false
 if(z<5.85||depthIn(outerWall,x,z)>-.0484)return false
 if((x> -139.08&&z<17.36&&x> -139.35+.24*(17.36-z))||(x< -143.82&&x> -144.76&&z>21.16&&z<21.995))return false
 return h
}
function hungaryPorch(work){
 const {quad,box}=work,asphalt=[.624,.545,.493],grit=[.714,.635,.598],metal=[.044,.05,.061],lip=[.084,.092,.102]
 const V=a=>new T.Vector3(...a)
 // 道路と同じ三角形で足元が上がる。両側の見切りと手すりはこの上辺から測る。
 for(const [a,b,c]of hillFaces)quad(a,b,c,a,grit,8)
 function tube(a,b,radius,c=metal,kind=-1){
  const t=V(b).sub(V(a)).normalize()
  if(t.lengthSq()<.001)return
  const nx=new T.Vector3().crossVectors(t,new T.Vector3(0,1,0))
  if(nx.lengthSq()<.001)nx.set(1,0,0)
  nx.normalize()
  const nz=new T.Vector3().crossVectors(t,nx)
  let p,q
  for(let i=0;i<=6;i++){
   const u=Math.PI*i/3
   const r=nx.clone().multiplyScalar(radius*Math.cos(u)).addScaledVector(nz,radius*Math.sin(u))
   const x=V(a).add(r).toArray(),y=V(b).add(r).toArray()
   if(i)quad(p,q,y,x,c,kind)
   p=x;q=y
  }
 }
 for(const row of [westRise,eastRise]){
  for(const side of [0,2]){
   let left=0
   for(let i=1;i<row.length;i++){
    const [a,b]=row[i-1].slice(side,side+2),[c,d]=row[i].slice(side,side+2)
    const y=row[i-1][4],h=row[i][4]
    const rail=row===westRise?side||i>1:i<row.length-(side?2:1)
    const u=c-a,v=d-b,l=Math.hypot(u,v)
    const offs=(side?1:-1)*.078/l,dx=v*offs,dz=-u*offs
    const y1=y+(rail?.138:0),y2=h+(rail?.138:0)
    quad([a,-.013,b],[c,-.013,d],[c,h,d],[a,y,b],lip)
    if(!rail)continue
    quad([a,y,b],[c,h,d],[c,y2,d],[a,y1,b],metal)
    quad([a,y1,b],[c,y2,d],[c+dx,y2,d+dz],[a+dx,y1,b+dz],lip)
    tube([a,y+.91,b],[c,h+.91,d],.028)
    tube([a,y+.89,b],[c,h+.89,d],.011,asphalt,10)
    for(;left<=l;left+=1.34){
     const q=left/l,x=a+q*u,z=b+q*v,t=y+(h-y)*q
     tube([x,t+.133,z],[x,t+.896,z],.021)
    }
    left-=l
    if(i===row.length-1||row===eastRise&&i===row.length-(side?3:2))tube([c,h+.13,d],[c,h+.9,d],.021)
   }
  }
  // 入口の茶色の滑り止め。排水側は帯の縁に黒いスリットが入る。
  const [a,b,c,d,h]=row[0],[e,f,g,j,k]=row[1]
  const t=row===westRise?.36:.27
  quad([a,h+.004,b],[c,h+.004,d],[c+t*(g-c),h+(k-h)*t+.006,d+t*(j-d)],[a+t*(e-a),h+(k-h)*t+.006,b+t*(f-b)],asphalt,8)
 }
 for(const path of frontRails){
  let left=0
  for(let i=1;i<path.length;i++){
   const [a,b,y]=path[i-1],[c,d,h]=path[i],l=Math.hypot(c-a,d-b)
   tube([a,y+.91,b],[c,h+.91,d],.028)
   tube([a,y+.89,b],[c,h+.89,d],.011,asphalt,10)
   for(;left<=l;left+=1.34){const q=left/l,t=y+(h-y)*q;tube([a+(c-a)*q,t,b+(d-b)*q],[a+(c-a)*q,t+.896,b+(d-b)*q],.021)}
   left-=l
  }
  const [x,z,y]=path.at(-1);tube([x,y,z],[x,y+.9,z],.021)
 }
 // 二つの入口の間の植栽帯。法面に合わせて地表をつなぐ。草丈は実測した前庭の高さを維持。
 const rnd=rng(289)
 function plant(a,b,c){
  const leaves=[.194,.24,.058],twigs=[.35,.32,.117]
  quad(a,b,c,a,leaves,7)
  const n=Math.round(new T.Triangle(V(a),V(b),V(c)).getArea()*19),v=V(a)
  for(let i=0;i<n;i++){
   let j=rnd(),k=rnd()
   if(j+k>1){j=1-j;k=1-k}
   v.copy(V(a)).multiplyScalar(1.-j-k).addScaledVector(V(b),j).addScaledVector(V(c),k)
   const {x,y,z}=v,w=.021+.043*rnd(),h=.091+.382*rnd(),dx=.14*(rnd()-.5),u=rnd()
   quad([x-w,y-.12,z],[x+w,y-.083,z+.029],[x+dx,y+h,z+.02],[x+dx,y+h,z+.02],leaves,7.15,u<.34?twigs:leaves)
  }
 }
 const w=westRise.map(([a,b,c,d,h])=>[c,h+.088,d]),e=eastRise.map(([a,b,c,d,h])=>[a,h+.087,b])
 const mid=[...w.slice(2,18),...e.slice(5).reverse()]
 // 凹角のある輪郭を扇形にせず三角化する。
 const triangles=T.ShapeUtils.triangulateShape(mid.map(p=>new T.Vector2(p[0],p[2])),[])
 for(const [i,j,k] of triangles)plant(mid[i],mid[j],mid[k])
 const f=[-153.57,.127,28.07],g=[-148.86,.102,27.61],a=[-153.415,.765,26.578],b=[-149.806,.536,25.398]
 plant(a,b,g);plant(g,f,a)
 plant([-153.618,.765,26.576],f,a)
 // 36.48秒の角枠と39秒の線状排水。実際の右端で横帯を通過させる。
 const slab=(x,z,c,s)=>(a,y,b)=>[x+a*c-b*s,y,z+c*b+a*s]
 const grate=slab(-144.59,29.64,.91,-.415)
 box(grate,-.264,.264,.0,.014,-.26,.26,[.334,.338,.327])
 box(grate,-.216,.216,.014,.016,-.214,.214,asphalt,8)
 for(let i=1;i<westRise.length;i++){
  const [,,x,z,y]=westRise[i-1],[,,X,Z,Y]=westRise[i]
  const dx=X-x,dz=Z-z,s=Math.hypot(dx,dz)
  const map=(u,h,w)=>[x+u*dx+w*dz/s,y+u*(Y-y)+h,z+u*dz-w*dx/s]
  for(const [l,r,c] of [[.11,.126,[.37,.39,.41]],[.126,.181,metal],[.181,.2,[.39,.42,.43]]]){
   quad(map(0,.01,l),map(0,.01,r),map(1,.01,r),map(1,.01,l),c)
  }
  const n=Math.round(s/.047)
  for(let j=0;j<n;j++){
   const t=j/n,h=(j+.39)/n
   quad(map(t,.013,.126),map(t,.013,.181),map(h,.013,.181),map(h,.013,.126),[.273,.284,.295])
  }
 }
 // 案内柱の横の木の長椅子1台。茶色の太い角材4本と、両端の黒い箱形の脚。長さ2.03m、高さ0.40m。
 // 2025年7月20日と9月30日の来場者の写真、閉場後の360度実写860で同じ姿。5月17日は白い曲げ板の2連だったので、会期後半の姿を採る。位置は床の点字ブロックと案内柱から。
 hungaryBench(box)
}
// 座面の角材4本と脚2つ。検査（tools/partcheck.mjs）も同じ関数を読む。
export function hungaryBench(box){
 const seat=(s,h,z)=>[-150.69+s,h,32.00+z]
 for(let j=0;j<4;j++)box(seat,0,2.03,.284,.40,.107*j,.107*j+.098,[.355,.30,.263],12)
 for(const x of [.10,1.82])box(seat,x,x+.11,.004,.284,.02,.40,[.040,.038,.036])
}
// 2cUHe1rqIiI 31.0・35.5・36.48秒。正面は展示、斜めの面は飲食と物販。
// 黒い表示器は会期の各地点の一場面を近似。未確認の告知文や順序は作らない。
function hungaryPanels(light){
 const paper=document.createElement('canvas')
 paper.width=1152;paper.height=2048
 const c=record(paper,paper.getContext('2d',{alpha:false}))
 c.fillStyle='#f5f4ee';c.fillRect(0,0,1152,1152)
 const type=(text,x,y,size=28,max=341)=>{
  c.font='500 '+size+'px "Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
  c.fillText(text,x,y,max)
 }
 for(const i of [0,1]){
  c.setTransform(1,0,0,1,i*384,0)
  c.fillStyle='#232f6f';c.beginPath();const cx=i?312:72
  c.arc(cx,104,44,0,6.2831853);c.fill()
  c.save();c.translate(cx,104);c.rotate(i?Math.PI/4:-Math.PI/4)
  c.fillStyle='#fff'
  c.fill(new Path2D('M-27 1L0 -29L27 1L21 7H9V26H-9V7H-21Z'));c.restore()
  c.fillStyle='#191c26'
  if(i===0){
   type('Exhibition Area',28,228,31)
   type('展示エリア',28,264,27)
   type('Immersive Experience:',28,347,31)
   type('One World, One Soul.',28,384,31)
   type('没入型体験',28,422,27)
   type('「ひとつの世界 ひとつの心」',24,459,27)
  }else{
   type('Miska Kitchen & Bar',28,228,31)
   type('ミシュカ キッチン＆バー',28,264,27)
   type('Souvenir Shop',28,347,31)
   type('ショップ',28,383,27)
   type('Community Center',28,466,31)
   type('コミュニティセンター',28,502,27)
  }
 }
 c.setTransform(1,0,0,1,768,0)
 c.fillStyle='#e7ede2';c.fillRect(0,0,384,1152)
 const accents=['#ac1527','#c83326','#cfbe39','#07865c','#0a8960']
 for(const flip of [0,1]){
  c.save();if(flip){c.translate(384,740);c.rotate(Math.PI)}
  for(let k=0;k<5;k++){
   c.save();c.translate(72+71*k,-14);c.rotate((k-2)*.27)
   c.fillStyle=accents[k];c.beginPath();c.ellipse(0,47,28,61+(k%3)*22,0,0,6.29);c.fill();c.restore()
  }
  c.restore()
 }
 c.translate(44,362);c.scale(.46,.46)
 c.fillStyle='#00a587';c.fill(new Path2D('M97 80Q78 74 76 47C74 6 37 0 22 18C6 35 28 59 49 69Q73 81 97 80'))
 c.fillStyle='#cd1935';c.fill(new Path2D('M10 43C-1 58 0 74 14 86C11 113 41 134 63 108Q70 100 72 88Q29 80 10 43'))
 c.font='italic 900 106px Arial,sans-serif';c.fillStyle='#142153';c.fillText('HUNGARY',126,95,541)
 // 坂の映像は同じ画面を複製しない。40.4〜40.68秒の発話者は階調と輪郭で示す。
 // 入口で上映された映像や人物の原画は使わない。
 for(const a of [0,1]){
   c.setTransform(1,0,0,1,a*384,540)
   c.fillStyle='#0b1019';c.fillRect(0,0,384,612)
   if(a){
     c.save();c.translate(125,368);c.scale(.228,.228)
     c.fillStyle='#d8dfdf';c.fill(new Path2D('M97 80Q78 74 76 47C74 6 37 0 22 18C6 35 28 59 49 69Q73 81 97 80M10 43C-1 58 0 74 14 86C11 113 41 134 63 108Q70 100 72 88Q29 80 10 43'))
     c.font='italic 900 96px Arial';c.fillText('HUNGARY',126,91,481);c.restore()
   }else{
     const circle=(x,y,a,b,h)=>{c.fillStyle=h;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
     const spot=c.createRadialGradient(156,112,10,157,122,187)
     spot.addColorStop(0,'#777d80');spot.addColorStop(1,'#0c1015')
     c.fillStyle=spot;c.fillRect(0,2,384,344)
     circle(183,338,141,52,'#080b11');circle(185,157,81,94,'#0e1115')
     c.fillStyle='#424749'
     c.fill(new Path2D('M117 174Q101 169 113 205L123 221Q130 286 186 290Q225 290 257 211L267 188L250 151L244 133Q198 136 154 119L126 143Z'))
     c.fillStyle='#767b79';c.fill(new Path2D('M119 153Q156 118 188 140L202 199L195 227L176 225L168 186L150 204L127 200ZM131 205Q154 208 171 235L161 261Q144 257 131 205'))
     circle(153,184,22,6,'#282c30');circle(220,183,19,6,'#262a2c')
     c.fillStyle='#171a20';c.fill(new Path2D('M162 245L181 240L219 238L209 247L185 253Z'))
     c.fillStyle='#0b1019';c.fillRect(0,351,384,261)
     c.fillStyle='#b6bbbf';for(const y of [353,552])c.fillRect(11,y,363,1.5)
     c.textAlign='center';type('ラジオ以外でも',192,424,25)
     type("I'm also in charge of narrating",192,463,21)
     type('of various projects and programs.',192,487,21)
     c.textAlign='start'
   }
 }
 // 店舗への入口脇の左向き矢印と食事の記号。43.33秒。細字は判読不可。
 c.setTransform(1,0,0,1,998,757)
 c.fillStyle='#ebe1d1';c.fillRect(-10,-7,152,397)
 c.fillStyle='#5c2527';c.beginPath();c.arc(66,59,45,0,6.29);c.fill()
 c.fillStyle='#f2ebe1';c.fill(new Path2D('M34 59L65 28L65 46L94 46L94 72L65 72L65 90Z'))
 c.fillStyle='#473c31'
 for(const d of [35,46,57])c.fillRect(d,204,5,37)
 c.fillRect(36,233,24,16);c.fillRect(44,247,8,45)
 c.fill(new Path2D('M82 206Q69 214 74 253L85 253L85 292H93V206Z'))
 for(const j of [47,84]){c.beginPath();c.arc(j,135,8,0,6.29);c.fill();c.fillRect(j-6,148,12,35)}
 // ベンチ先端の白い縦案内。36.48〜36.8秒の左右の配置のみ。小さな項目名は読めない。
 c.setTransform(1,0,0,1,783,757)
 c.fillStyle='#eeeee8';c.fillRect(-5,-6,202,397)
 c.strokeStyle='#888f8d';c.lineWidth=1.5
 c.stroke(new Path2D('M110 31L171 28L171 339L126 331L125 256L111 188L127 145L110 31M137 129L167 205L157 261L167 287M139 319L151 299L145 204L122 197M159 178L125 114'))
 // 項目名は読めないため描かない（未確認）。
 // 協会の360度映像0〜10.5秒。窓から見える受付と、列から読める二つの吊り案内。
 c.setTransform(1,0,0,1,0,1152)
 c.fillStyle='#e7c39a';c.fillRect(0,0,1152,384)
 c.fillStyle='#311d1b';type('Information  インフォメーション',25,66,52,741)
 c.fillStyle='#34221f';type('Exhibition Area',421,154,39,248);type('展示エリア',524,185,26,145)
 for(const [x,ang] of [[67,-Math.PI/2],[724,0]]){
   c.save();c.translate(x,155);c.rotate(ang);c.fillStyle='#432422';c.beginPath();c.arc(0,0,36,0,6.29);c.fill()
   c.fillStyle='#f7e8d6';c.fill(new Path2D('M-22 3L0 -20L22 3L19 9H7V22H-7V9H-20Z'));c.restore()
 }
 c.fillStyle='#432422'
 for(const x of [153,193,229]){
   c.beginPath();c.arc(x,134,5.7,0,6.29);c.fill()
   c.fillRect(x-5,141,10,22)
   if(x===153){
    c.fillRect(x-2,153,17,5);c.fillRect(x+11,154,4,16)
    c.lineWidth=4;c.strokeStyle='#432422';c.beginPath();c.arc(147,164,11,.3,5.52);c.stroke()
   }else{
    c.fillRect(x-6,161,4,16);c.fillRect(x+2,161,4,16)
    if(x===229)c.fill(new Path2D('M224 142L218 165H240L234 142Z'))
    else c.fillRect(x-10,143,20,10)
   }
 }
 // 正式会期360度映像 3.54秒。切り替わる映像は読める案内時点を手で再構成。
 c.fillStyle='#242434';c.fillRect(0,208,774,176)
 c.fillStyle='#e4ffff';c.fillRect(782,0,219,384)
 c.save();c.translate(786,4)
 const disc=(x,y,r,a)=>{c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,6.29);c.fill()}
 disc(105,125,75,'#3d2ab0')
 c.fillStyle='#ecffff'
 c.fill(new Path2D('M65 113H92V99Q93 81 108 91L142 116Q153 125 142 133L108 159Q92 170 92 152V137H65A12 12 0 0 1 65 113'))
 c.fillStyle='#182d42'
 c.font='bold 9px sans-serif';c.fillText('公演は10:00時より、15分ごとに開催！',17,238,183)
 type('Live shows start every 15 minutes from 10:00.',18,253,8.45,177)
 type('次の公演開始まで、しばらくお待ちください。',31,296,6.2,151)
 c.lineWidth=1.6;c.strokeStyle='#ac0042';c.beginPath();c.ellipse(72,347,3,5,.35,0,6.29);c.stroke()
 type('EXPO 2025',78,348,4.6,19);type('HUNGARY',112,348,6.3,33)
 c.restore()
 c.fillStyle='#d9fbff';c.fillRect(2,206,303,176)
 c.fillStyle='#319ba7';c.fillRect(18,218,270,151)
 c.fillStyle='#fff'
 type('自然の音を',29,258,13,70);type('メロディーに、',28,274,12,76)
 type('耳を澄ませ',214,257,12,67);type('ましょう。',218,273,12,67)
 c.fillStyle='#095d7c';c.beginPath();c.ellipse(153,333,111,18,0,0,6.29);c.fill()
 c.fillStyle='#81d5cb';c.fill(new Path2D('M111 347L130 282H178L193 347Z'))
 for(const j of [0,1]){
   c.save();c.translate(152,303);c.scale(j?-1:1,1)
   c.fillStyle='#a1e9dd';c.fill(new Path2D('M-26 -17L-73 31Q-48 44 -12 15Z'))
   c.fillStyle='#c6137f';c.fill(new Path2D('M-77 -3V22H-82V-12Z'))
   disc(-85,21,6,'#c6137f')
   c.restore()
 }
 disc(152,306,7,'#dce254');disc(153,271,30,'#dfebe9')
 c.fillStyle='#19294d';c.fill(new Path2D('M122 270Q118 234 160 236Q190 239 184 271Q143 248 122 270'))
 disc(141,276,1.6,'#203550');disc(167,276,1.6,'#203550')
 c.fillStyle='#16284a';c.fillRect(312,205,306,179)
 const dim=c.createLinearGradient(318,208,607,368)
 dim.addColorStop(0,'#314a80');dim.addColorStop(1,'#06091c')
 c.fillStyle=dim;c.fillRect(316,209,298,166)
 for(let j=0;j<15;j++){
    const x=322+19*j
    c.fillStyle=j%2?'#161e3c':'#172040';c.fillRect(x,238+(j%3)*9,7,135)
 }
 for(let i=0;i<4;i++){
   c.fillStyle='#6c9cbb';c.fillRect(320+i%2*21,261+28*(i>>1),17,24)
 }
 for(let i=0;i<5;i++){
   c.fillStyle='#94bade';c.fillRect(335+i*17,213+(i%2)*5,10,4)
 }
 disc(437,309,6,'#091124');c.fillStyle='#091124';c.fillRect(431,314,11,44)
 // 2cUHe1rqIiI 45.88〜46.81秒、館内360度10.5秒、会期の正対写真IMG_1927。
 // 和英は段落の構成も異なる。墨だけを描き、余白には羽目板の仕上げを透かす。
 c.setTransform(1,0,0,1,0,1536)
 c.fillStyle='#fff';c.fillRect(0,0,1152,512)
 c.fillStyle='#121212';c.textAlign='left';c.textBaseline='alphabetic'
 const inscribe=(lines,x,y,max,sz,step,bold)=>{
   c.font=(bold?'650 ':'500 ')+sz+'px "Helvetica Neue",Arial,"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
   for(const t of lines){
     if(t===''){y+=.54*step;continue}
     c.fillText(t,x,y,max)
     y+=step
   }
 }
 inscribe(['ハンガリーでは、','「一緒に歌うことは天国への玄関口である」','と言われています。'],12,42,545,28.3,35.5,true)
 inscribe(['我々ハンガリー人は、未来が伝統に根ざしていること、',
 'そして先人たちから受け継がれたものを大事にし、',
 '子供たちに伝え、友人たちと分かち合えることの大切さを強く信じています。','',
 'おとぎ話の森に入り、その曲がりくねった道を歩くと、',
 '心が自らの旅に出ることができる静寂な空間にたどり着きます。','',
 'パビリオンを歩き、我々の最愛の歌と一緒に、','我々の心の一部も分かち合いましょう。','',
 'そこで我々の心の中に常に響いている、','最も美しい歌の一つを教えてあげましょう。'],13,177,544,16.15,19.44,true)
 inscribe(['In our country, they say:','“Singing together is the','doorway to heaven”'],591,42,542,29,35,false)
 inscribe(['Come and enter our fairytale forest, wander its beckoning',
 'paths and arrive at the silence, where the soul can set out on','its own journey.','',
 'In the meantime, we’ll teach you one of our most beautiful','songs, which always makes our soul stir.','',
 'We Hungarians believe that the future is rooted in tradition,',
 'that we must take care of what we have inherited from those',
 'who came before us, so that we can pass it on to our children','and share it with our friends.','',
 'When you walk through the pavilion, we will share a little',
 'piece of our soul with you: we will gift you our favourite song.'],592,165,538,17.14,19.38,false)
 // 展示方向からの「出口」は左斜め、トイレの案内は右方向。
 c.fillStyle='#222'
 for(const [x,y,a] of [[54,449,-.78539816],[717,449,1.57079633]]){
   c.save();c.translate(x,y);c.rotate(a)
   c.beginPath();c.arc(0,0,35,0,6.29);c.fill()
   c.fillStyle='#fff';c.fill(new Path2D('M-22 3L0 -20L22 3L19 9H7V22H-7V9H-20Z'));c.restore()
 }
 type('Exit',114,448,36,111);type('出口',115,478,24,74)
 c.drawImage(paper,128,1277,124,63,542,417,124,63)
 // 206.5秒の左壁の銘板。
 c.fillStyle='#fff';c.fillRect(942,417,208,65)
 c.fillStyle='#121212';type('Medical Room',948,459,30,196)
 // 360度の9.6秒。右の傾斜板は上2段の痕跡まで。コードの密度と人物を分け、仮のリンクを入れない。
 c.fillStyle='#edece1';c.fillRect(787,418,146,93)
 c.fillStyle='#746656'
 for(const [offset,len] of [[431,112],[440,95]]){
    for(let x=862-len*.5;x<862+len*.5;x+=5) c.fillRect(x,offset-1-Math.sin(x)*.8,2.6+Math.cos(x*8),1.66+Math.cos(x*3)*.6)
 }
 const dots=rng(10583)
 for(let i=0;i<20;i++)for(let j=0;j<20;j++)if(dots()<.454)c.fillRect(846+i*1.57,452+j*1.57,1.55,1.54)
 for(let i=0;i<5;i++){
    c.save();c.translate(795+i*6,501);c.rotate(-.61+i*.18);c.fillStyle=accents[i];c.beginPath()
    c.ellipse(0,0,3,7+(i%2)*6,0,0,6.29);c.fill();c.restore()
 }
 c.fillStyle='#d4a579';c.beginPath();c.arc(904,487,12,0,6.29);c.fill()
 c.fillStyle='#bc3755';c.beginPath();c.ellipse(902,479,14,7,-.31,0,6.29);c.fill()
 c.fillStyle='#5e4235';c.fillRect(898,486,2,3);c.fillRect(906,486,2,2)
 const texture=new T.CanvasTexture(paper)
 texture.anisotropy=8;fixedPrint(texture)
 const {quad:ink,box,finish,relief}=parts(),white=[1,1,1],green=[.017,.033,.027]
 const plane=([x,z],[X,Z])=>(f,y,t)=>[x+(X-x)*f+(z-Z)*t,y,z+(Z-z)*f+(X-x)*t]
 const quad=(a,b,d,e,color,uv)=>ink(a,b,d,e,color,uv.map((x,i)=>i%2?.25+.75*x:x))
 function print(map,l,r,h,t,id,d){
  const a=id/3+.001,b=(id+1)/3-.001
  const low=id===2?.358:.544
  if(id!==2){
   const y=t-(t-h)*.455
   quad(map(l,h,d),map(r,h,d),map(r,y,d),map(l,y,d),white,[a,.539,b,.539,b,.544,a,.544])
   h=y
  }
  quad(map(l,h,d),map(r,h,d),map(r,t,d),map(l,t,d),white,[a,low,b,low,b,.999,a,.999])
 }
 // 同じ柱に取り付ける二面は傾きが異なる。接地点は既設のまま。
 const faces=[[-143.988,29.376],[-143.347,29.296],[-142.995,28.757]]
 for(let k=0;k<2;k++){
  const map=plane(faces[k],faces[k+1])
  box(map,.071,.929,.483,2.017,.008,.022,green)
  print(map,.085,.915,.497,2.004,k,.026)
 }
 for(const [x,z,X,Z,b]of [[-148.396,31.35,-148.17,30.88,0],[-150.36,25.35,-150.14,24.87,.27],[-148.67,19.39,-148.15,19.42,.45]]){
  const map=plane([x,z],[X,Z])
  box(map,-.01,1.01,b+.002,1.736+b,-.235,.034,[.012,.014,.016])
  if(!b)print(map,.093,.907,.799+b,1.671+b,2,.037)
  else{
    const a=b<.35?.006:.339
    quad(map(.093,.799+b,.037),map(.907,.799+b,.037),map(.907,1.671+b,.037),map(.093,1.671+b,.037),white,[a,.008,a+.321,.008,a+.321,.527,a,.527])
  }
 }
 const narrow=plane([-148.588,31.971],[-148.321,31.963])
 const whiteFace=[.819,.798,.732],baseEdge=[.362,.384,.416]
 box(narrow,-.028,1.028,.009,1.402,-.297,.096,green)
 box(narrow,.035,.965,.054,1.375,.096,.11,whiteFace)
 box(narrow,.01,.99,.002,.059,-.316,.124,baseEdge)
 quad(narrow(.043,.874,.119),narrow(.957,.874,.119),narrow(.957,1.316,.119),narrow(.043,1.316,.119),white,[.68,.014,.846,.014,.846,.342,.68,.342])
 for(const t of [.079,.921])for(const y of [.897,1.292])
    box(narrow,t-.015,t+.015,y-.005,y+.005,.119,.132,baseEdge)
 const plaque=plane([-139.438,13.227],[-139.566,13.534])
 box(plaque,.01,.99,1.973,3.015,-.032,.043,baseEdge)
 quad(plaque(.025,1.98,.05),plaque(.975,1.98,.05),plaque(.975,3.01,.05),plaque(.025,3.01,.05),white,[.867,.014,.981,.014,.981,.342,.867,.342])
 // 前室と売場。平面は roomPlan、柱・腰掛け・机は歩行と同じ多角形で、高さは床からの値にする。
 const G=1.185,HI=2.48,HIGH=3.23
 const interior=(u,y,d)=>[-145.05+.592*u+.80594*d,y,5.77+.80594*u-.592*d]
 const trimCarpet=[.414,.393,.376],veneered=[.771,.439,.251],beige=[.898,.708,.546],smoke=[.038,.034,.031]
 const storeTimber=[.713,.389,.172],cushion=[.186,.252,.139],darkOak=[.459,.241,.102],stone=[.076,.074,.086]
 const coral=[.658,.021,.048],bone=[.891,.747,.546],carpet=[.075,.074,.07]
 const oak=[.728,.398,.162],frameWood=[.736,.431,.219],coal=[.026,.021,.022]
 const tag=(at,a,b,l,h,d,box)=>{
   const [x,y,X,Y]=box,s=x/1152,t=X/1152,u=(384-Y)/1536,v=(384-y)/1536
   ink(at(a,l,d),at(b,l,d),at(b,h,d),at(a,h,d),white,[s,u,t,u,t,v,s,v])
 }
 // 平面の二点を結ぶ面の座標。a は始点からの長さ、b は室内側への出。
 const along=([x,z],[X,Z],side=1)=>{
   const l=Math.hypot(X-x,Z-z),c=(X-x)/l,s=(Z-z)/l
   return (a,h,b)=>[x+a*c-b*s*side,G+h,z+a*s+b*c*side]
 }
 const spot=([x,z],h)=>[x,G+h,z],room=(x,h,z)=>[x,G+h,z]
 // 羽目板の割付は壁沿いの長さで送る。曲がった壁でも板幅が変わらない。
 let run=0
 function face(p,q,h0,h1,color,code){
   const end=run+Math.hypot(q[0]-p[0],q[1]-p[1])
   ink(spot(p,h0),spot(q,h0),spot(q,h1),spot(p,h1),color,[code,run,code,end,code,end,code,run])
   run=end
 }
 function cap(path,h,color,code){
   for(const [i,j,k]of T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[]))ink(spot(path[i],h),spot(path[j],h),spot(path[k],h),spot(path[i],h),color,code)
 }
 function solid(path,h0,h1,color,code,lid){
   for(let i=0;i<path.length;i++)face(path[i],path[(i+1)%path.length],h0,h1,color,code)
   if(lid)cap(path,h1,lid,-8)
 }
 // 0秒と3.5秒、東の壁際から段状に折れて窓に平行になる板天井。そこから外側は一段高い。
 const board=[
   ...roomPlan.slice(4,11),[-138.74,-1.3],[-140.85,-1.3],...roomPlan.slice(12,31),
   [-144.89,5.46],[-144.66,5.458],[-142.25,8.74],[-141.25,8.45],[-140.6,7.3],[-139.85,6.55]
 ]
 cap(board,HI,[.507,.32,.196],-7)
 for(let i=board.length-6;i<board.length;i++)face(board[i],board[(i+1)%board.length],HI,HIGH,darkOak,-3)
 cap(roomPlan,.004,carpet,-14)
 // 壁。入口脇と東の壁、手洗い側は縦羽目、柱Cと売場の奥は突板、退場通路の口と展示口は暗い色。
 for(let i=2;i<roomPlan.length;i++){
   if(i===10||i===11||i===17)continue
   const p=roomPlan[i],q=roomPlan[(i+1)%roomPlan.length]
   const tall=i===2||i===3||i>29?HIGH:HI+.01
   const [color,code]=i===5||i===6||i>=12&&i<=16?[storeTimber,-3]:i>=7&&i<=9?[stone,-8]:i===18||i===19?[smoke,-9]:[oak,-2]
   ink(spot(p,0),spot(q,0),spot(q,.034),spot(p,.034),smoke,-9)
   face(p,q,.034,tall,color,code)
 }
 // 柱。二枚の突板の間に黒い隙間がある。
 for(const path of [pillarA,pillarB,pillarE,pillarD]){
   solid(path,0,.03,smoke,-9);solid(path,.03,HI,storeTimber,-3)
 }
 function slit(p,q,l0,r0,h0,l1=l0,r1=r0,h1=HI,side=1){
   const d=Math.hypot(q[0]-p[0],q[1]-p[1]),m=along(p,q,side)
   ink(m(l0*d,h0,.004),m(r0*d,h0,.004),m(r1*d,h1,.004),m(l1*d,h1,.004),smoke,-9)
 }
 slit(pillarA[1],pillarA[2],0,.17,.03)
 slit(pillarE[1],pillarE[2],.52,.76,.03)
 slit(pillarB[0],pillarB[1],.68,.87,.03)
 slit(pillarD[0],pillarD[1],.47,.5,1.53,.38,.52)
 slit(pillarD[0],pillarD[1],0,1,1.523,0,1,1.531)
 slit(roomPlan[15],roomPlan[16],0,.11,.034,0,.11,HI,-1)
 for(const path of [benchA,benchB,benchD]){
   solid(path,0,.36,veneered,-3);solid(path,.36,.44,cushion,-8,cushion)
 }
 // 受付は四本の机が囲む。0秒の足元と3.5秒の天板の角から配置した。
 const top=[.82,.52,.3]
 for(const [h,path]of [
   [.9,[[-141.95,6.1],[-142.55,6.48],[-142.2,7],[-141.8,6.75]]],
   [1.12,[[-142.6,6.47],[-143.55,7.55],[-143.3,7.7],[-142.3,6.87]]],
   [1.09,[[-143.55,7.55],[-141.6,10.2],[-141.42,9.55],[-143.3,7.7]]],
   [1.05,[[-141.85,6.72],[-141.45,9.5],[-141.82,9.25],[-142.2,6.98]]],
   [.93,cashier]
 ]){solid(path,0,h,veneered,-3);solid(path,h,h+.045,top,-8,top)}
 // 花瓶、案内の立て札、出口側の二段の画面。小物の旗と縫いぐるみは作らない。
 for(const [x,z]of [[-142.13,6.33],[-142.3,6.65]]){
   for(const [r,l,h]of [[.05,.945,.985],[.064,.985,1.06],[.034,1.06,1.13]])box(room,x-r,x+r,l,h,z-r,z+r,smoke,-10)
   for(const i of [-1,0,1])box(room,x+i*.05-.035,x+i*.05+.03,1.135+.012*i,1.19+.016*i,z-.045,z+.04,whiteFace,-8)
 }
 for(const [x,z]of [[-141.98,7.02],[-141.86,7.5]]){
   const card=along([x-.05,z+.08],[x+.05,z-.08])
   box(card,0,.18,1.095,1.105,-.05,.05,smoke,-8);box(card,.01,.17,1.105,1.35,-.006,.006,whiteFace,-8)
 }
 const show=(m,l,r,b,h,d,a,c)=>{
   box(m,l-.02,r+.02,b-.02,h+.02,d-.045,d,smoke,-10)
   ink(m(l,b,d+.003),m(r,b,d+.003),m(r,h,d+.003),m(l,h,d+.003),a,-8,c)
 }
 const pair=along([-141.5,9.36],[-141.9,9.04])
 box(pair,.22,.28,1.13,2.1,-.09,-.05,smoke,-10)
 for(const h of [1.17,1.66])show(pair,0,.51,h,h+.42,0,[.05,.16,.3],[.11,.32,.6])
 box(room,-138.62,-138.36,.976,1.15,4.76,4.96,smoke,-10)
 const till=along(cashier[0],cashier[3],-1)
 box(till,.3,.47,.42,.7,.002,.006,whiteFace,-8)
 // 会計台の後ろの壁の画面。映像は流れているが、風景の内容は写さず明るさだけを示す。
 show(along(roomPlan[4],roomPlan[5],-1),.42,1.42,1.8,2.36,.075,[.34,.26,.38],[.3,.48,.72])
 // 東の壁の棚。低い台、四段の棚板、壁に掛けた紅白の手提げ。商品の図柄は省いた。
 solid(lowShelf,0,.55,storeTimber,-3);solid(lowShelf,.55,.58,top,-8,top)
 for(const [m,l,r,n]of [[along(roomPlan[7],roomPlan[6],-1),.1,2.82,9],[along(roomPlan[6],roomPlan[5]),.02,1.6,5]]){
   for(const [k,y]of [.84,1.23,1.6,2.02].entries()){
     box(m,l,r,y-.025,y,.004,.3,beige,-8)
     for(let j=0;j<n;j++){
       const w=(r-l)/n,a=l+w*(j+.14),b=a+w*(.5+.1*((j+k)%3)),h=y+.12+.05*((j*2+k)%3)
       box(m,a,b,y,h,.08,.22,[coral,bone,[.34,.098,.088],[.876,.737,.471],[.12,.1,.09]][(j*3+k)%5],-8)
     }
   }
 }
 const hooks=along(roomPlan[6],roomPlan[5])
 for(const [a,col]of [[1.86,coral],[2.26,bone],[2.66,coral],[3.06,bone]]){
   box(hooks,a-.16,a+.16,.98,1.36,.03,.075,col,-8)
   for(const k of [-.07,.06])box(hooks,a+k,a+k+.014,1.36,1.53,.045,.06,col,-8)
   box(hooks,a-.07,a+.074,1.525,1.54,.045,.06,col,-8)
 }
 // 柱Dの脇に重ねた黒い買物かご。206.5秒。
 for(let k=0;k<5;k++){
   box(room,-138.8,-138.44,.02+.075*k,.085+.075*k,.74,1.02,smoke,-10)
   box(room,-138.815,-138.795,.05+.075*k,.066+.075*k,.79,.97,bone,-8)
 }
 // 線状灯は東西に並ぶ。前室四灯、入口二灯、退場通路から出口への五灯、売場二灯、手洗い側一灯。
 for(const [l,r,z,h]of [
   [-142.95,-141.75,3.78],[-143.78,-142.58,2.28],[-143.7,-142.46,.5],[-143.7,-142.45,-1.02],
   [-144.05,-142.95,5.85],[-143.15,-142.05,6.75],[-141.75,-140.45,6.84],[-140.6,-139.35,9.5,HIGH],
   [-140.4,-138.95,-.42],[-140.4,-138.95,1.1],[-140.45,-139,3.2],[-140.6,-139.2,4.9],
   [-138.5,-137.3,1],[-138.3,-137.1,4.1],[-145.77,-144.86,-2.9]]){
   const y=h??HI
   box(room,l,r,y-.03,y,z-.045,z+.045,smoke,-9)
   box(room,l+.012,r-.012,y-.035,y-.029,z-.032,z+.032,beige,-13)
 }
 for(const [l,r,z]of [[-143.67,-142.36,-.17],[-143.89,-142.62,2.95],[-140.54,-138.85,.23],[-143.3,-142,6.3]])box(room,l,r,HI-.006,HI,z-.025,z+.025,smoke,-9)
 // 吊り案内。文字を読めた面にだけ印字し、読めない面は板のままにする。
 const letters=(map,u,a,y,h,d,l,b,r,t)=>{
   ink(map(u,y,d),map(a,y,d),map(a,h,d),map(u,h,d),white,[2+l/1152,(512-t)/2048,2+r/1152,(512-t)/2048,2+r/1152,(512-b)/2048,2+l/1152,(512-b)/2048])
 }
 function hang(p,q,l,h,roof){
   const m=along(p,q),d=Math.hypot(q[0]-p[0],q[1]-p[1])
   box(m,0,d,l,h,-.015,.015,beige)
   for(const a of [.17,d-.17])box(m,a-.004,a+.004,h,roof,-.004,.004,trimCarpet,-8)
   return [m,d]
 }
 {
   const [m,d]=hang([-141.75,6.43],[-143.02,7.26],2.12,2.34,HI)
   tag(m,.003,d-.003,2.124,2.336,.018,[9,3,776,94])
 }
 {
   const [m,d]=hang([-143.55,-.45],[-142.1,-.45],2.21,2.42,HI)
   tag(m,.003,d-.003,2.214,2.416,.018,[8,112,775,203])
   letters(along([-142.1,-.45],[-143.55,-.45]),.003,d-.003,2.214,2.416,.018,2,401,770,500)
 }
 {
   const [m,d]=hang([-139.18,4.3],[-140.5,4.3],2.13,2.34,HI)
   letters(m,.003,d-.003,2.134,2.336,.018,2,401,770,500)
 }
 {
   const [m,d]=hang([-139.55,7.48],[-140.93,7.48],2.14,2.35,HIGH)
   tag(m,d-.215,d-.02,2.15,2.34,.018,[685,116,763,194])
 }
 // 入口の泥落としマットと受け枠。扉が開いた時に外から見えるのは親扉の脇と黒い框の上部。
 box(interior,.066,1.927,1.191,1.196,-.113,.669,[.203,.192,.178],-15)
 for(const u of [.056,1.926])box(interior,u,u+.014,1.196,1.2,-.113,.669,trimCarpet,-8)
 // 入口脇の表示壁。3.5秒と7.5秒で別々に求めた画面の枠は、横も高さも約5cm以内でそろう。
 const wall=(a,h,b)=>[-144.93+.14016*a+.99013*b,G+h,5.73-.99013*a+.14016*b]
 const wallPlate=(a,b,lo,hi,x,z,col,code)=>box(wall,a,b,lo,hi,x,z,col,code)
 const letter=routedType(ink,wall,relief)
 letter('Respect the past',.41,2.29,1.65,.2)
 letter('to understand the present',.413,2.108,2.61,.2)
 letter('and work on the future.',.414,1.926,2.335,.2)
 const red=[.69,.061,.083],mint=[.038,.462,.193]
 letter('❞',.285,2.272,.181,.185,false,mint)
 letter('❞',.19,2.285,.181,.198,false,red)
 letter('❞',2.86,1.972,.095,.089,true,red,-1)
 letter('❞',2.905,1.935,.096,.089,true,mint,-1)
 letter('「過去を尊重することで',3.17,1.855,.747,.076,true)
 letter('現在を理解し、',3.212,1.762,.486,.076,true)
 letter('未来に取り組むことができる」',3.213,1.67,.978,.076,true)
 // 銘板の細字は読めないため、板だけにする（未確認）。
 for(const [x,y,w,h]of [[2.93,2.01,.48,.155],[3.975,1.49,.335,.094]]){
   wallPlate(x,x+w,y,y+h,0,.014,frameWood,-3)
 }
 function rim(l,r,b,h,t=.059){wallPlate(l,r,b,h,.006,t,frameWood,-3)}
 function lcd(l,r,b,h,uv){
    wallPlate(l-.049,r+.049,b-.045,h+.047,.002,.022,coal,-9)
    wallPlate(l-.009,r+.009,b-.01,h+.01,.023,.028,smoke,-10)
    tag(wall,l,r,b,h,.03,uv)
 }
 lcd(.77,1.57,.5,1.92,[786,5,997,379])
 rim(.665,1.675,1.967,2.022);rim(.665,1.675,.4,.455)
 rim(.665,.721,.455,1.967);rim(1.619,1.675,.455,1.967)
 lcd(2.32,3.02,1.36,1.79,[4,207,304,380])
 lcd(3.13,3.86,1.03,1.47,[315,208,614,377])
 rim(2.215,3.125,1.837,1.892);rim(2.215,2.271,1.26,1.837)
 rim(2.215,3.025,1.26,1.315);rim(3.025,3.081,.93,1.315)
 rim(3.025,3.965,.93,.985);rim(3.909,3.965,.985,1.572)
 rim(3.069,3.965,1.517,1.572);rim(3.069,3.125,1.572,1.837)
 // 表示板の脇と曲がり角に二本の黒い外套掛け。頭の二面フックと下の輪。
 function rod(p,q,w,color=coal,k=-10){
   const a=new T.Vector3(...p),b=new T.Vector3(...q),dir=b.clone().sub(a).normalize()
   const n=dir.clone().cross(new T.Vector3(Math.abs(dir.y)>.7?0:1,Math.abs(dir.y)>.7?1:0,1)).normalize()
   const s=dir.clone().cross(n)
   function pt(o,i){const t=Math.PI*i/2+.7854
    return o.clone().addScaledVector(n,w*.5*Math.cos(t)).addScaledVector(s,w*.5*Math.sin(t)).toArray()}
   for(let i=0;i<4;i++)ink(pt(a,i),pt(a,i+1),pt(b,i+1),pt(b,i),color,k)
 }
 function coat(d,f){
   const pt=(i,w,h)=>wall(d+Math.cos(i)*w,h,f+Math.sin(i)*w)
   rod(pt(0,0,.013),pt(0,0,1.57),.033)
   for(let j=0;j<4;j++){
     const a=1.5708*j+.22
     rod(pt(a,0,.058),pt(a,.228,.022),.028)
     rod(pt(a,.175,.037),pt(a,.175,.364),.01)
     for(const arm of [[[0,1.434],[.036,1.545],[.076,1.596],[.125,1.619],[.19,1.618]],[[0,1.464],[.055,1.414],[.085,1.413],[.105,1.434],[.104,1.459]],[[0,1.177],[.04,1.134],[.073,1.157]]]){
       for(let i=1;i<arm.length;i++)rod(pt(a,...arm[i-1]),pt(a,...arm[i]),.013)
     }
   }
   for(let j=0;j<18;j++)rod(pt(.349066*j,.175,.364),pt(.349066*(j+1),.175,.364),.011)
 }
 coat(2,.26);coat(4.72,.27)
 wallPlate(.32,.64,.008,1.08,.029,.29,[.039,.038,.045],-10)
 wallPlate(.319,.641,.68,1.03,.291,.294,smoke,-9)
 for(const a of [.127,2.64]){
   rod(wall(a,.023,.192),wall(a,.963,.192),.014)
   rod(wall(a,.963,.192),wall(a-.035,1.021,.216),.015)
   rod(wall(a-.035,1.021,.216),wall(a-.035,1.021,.307),.015)
   wallPlate(a-.07,a+.043,.1,.979,.235,.252,[.763,.691,.629],-8)
 }
 // 手洗いの扉は閉。7.5秒で読める車椅子・男女の記号だけを付け、貼り紙の文面は作らない。
 const lav=along(roomPlan[21],roomPlan[22],-1)
 box(lav,.24,1.2,0,2.17,.002,.012,smoke,-9)
 box(lav,.262,1.178,.012,2.15,.012,.024,frameWood,-3)
 box(lav,.33,.36,.95,1.08,.026,.06,trimCarpet,-10)
 box(lav,.5,1.1,2.09,2.13,.026,.07,smoke,-10)
 tag(lav,1.1,.74,1.72,1.96,.026,[135,116,245,196])
 box(lav,1.5,1.73,1.2,1.5,.002,.005,whiteFace,-8)
 // 東の壁の白い紙と赤い円。0秒。記号の細部は読めない。
 const notice=along(roomPlan[3],roomPlan[4],-1)
 box(notice,.32,.57,.98,1.44,.002,.007,whiteFace,-8)
 for(let i=0;i<14;i++){
   const v=k=>notice(.445+.066*Math.cos(k*Math.PI/7),1.2+.066*Math.sin(k*Math.PI/7),.009),o=notice(.445,1.2,.009)
   ink(o,v(i),v(i+1),o,[.6,.03,.035],-8)
 }
 // 展示口の脇の案内台と、柱Cの前室側の日英解説。
 const stand=(a,h,d)=>[-141.74+.96*a+.28*d,G+h,-1.76+.28*a-.96*d]
 box(stand,-.156,.156,.006,.033,-.111,.111,smoke,-10)
 box(stand,-.015,.015,.021,1.093,-.022,.022,trimCarpet,-10)
 const tilted=(a,h,d)=>stand(a,1.137+.812*h-.584*d,.584*h+.812*d)
 box(tilted,-.239,.239,-.153,.152,-.012,.009,beige,-8)
 letters(tilted,-.229,.229,-.144,.144,-.013,789,420,931,508)
 const message=(u,h,d)=>[-141.562-d,G+h,-1.76+u]
 letters(message,.05,.68,1.34,1.78,.003,3,7,569,397)
 letters(message,.74,1.37,1.34,1.78,.003,580,7,1149,409)
 // 206.5秒の医務室の銘板。下段の和文は三字らしいが判読できないため入れない。
 const medical=along([-138.74,-1.23],[-138.74,-1.48],-1)
 box(medical,0,.25,1.18,1.52,.002,.022,frameWood,-3)
 letters(medical,.02,.23,1.4,1.475,.024,944,418,1148,480)
 const mat=light.material(0,texture,white,true)
 mat.addEventListener('dispose',()=>texture.dispose())
 mat.fragmentShader=mat.fragmentShader.replace('if(length(base)<.058)','if(U.x<0.&&length(base)<.058)').replace('if(mapped)base=texture2D(tex,U).rgb;',`
   if(U.x>=0.&&U.x<1.1)base=pow(texture2D(tex,vec2(U.x,.25+U.y*.75)).rgb,vec3(2.14));
 `).replace('if(any(isnan(result))',`
   if(U.x< -1.5){
    vec2 dw=P.xz-vec2(-145.05,5.77);
    float z=dot(dw,vec2(.80594,-.592)),x=dot(dw,vec2(.592,.80594));
    float y=P.y-1.185;
    vec3 viewer=reflect(-view,n);
    vec2 projected=vec2(z,y);
    // 天井の線状灯までの平面距離。
    vec2 to;float lamps=0.;
    to=P.xz-vec2(-142.35,3.78);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-143.18,2.28);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-143.08,0.5);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-143.08,-1.02);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-143.5,5.85);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-142.6,6.75);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-141.1,6.84);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-140.,9.5);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-139.7,-0.42);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-139.7,1.1);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-139.7,3.2);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-139.9,4.9);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-137.9,1.);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-137.7,4.1);lamps+=exp(-.62*dot(to,to));
    to=P.xz-vec2(-145.3,-2.9);lamps+=exp(-.62*dot(to,to));
    lamps=min(1.,lamps);
    float shade=(1.102+.875*lamps+.301*power)*(.792+.208*smoothstep(.0,.67,y))*(1.-.62*smoothstep(1.55+.6*lamps,2.62,y));
    if(U.x> -3.5||(U.x> -7.5&&U.x< -6.5)){
      float edge=1.-step(-6.5,U.x);
      vec2 pos=U.x> -2.5?vec2(U.y,y):vec2(z+x,y+x);
      if(edge>.5)pos=vec2(P.z,P.x);
      float board=pos.x*(edge>.5?19.:10.62)+.341;
      float fw=fwidth(board);
      float s=floor(board),r=fract(board)-.5;
      float phase=noise2(vec2(s,8.83));
      float knotY=pos.y*(.71+phase*.5)+phase*5.727;
      vec2 rel=vec2((r-.29*cos(s*63.553))*.105,fract(knotY)-.5);
      float rad=length(rel*vec2(1.314,1.));
      float knots=smoothstep(.18,.59,noise2(vec2(s,floor(knotY))))*(1.-smoothstep(.08,.45,fw));
      float warp=exp(-23.*rad)*knots;
      vec2 flow=vec2(pos.x+.341*phase+.014*sign(rel.x)*warp+.003*sin(4.39*pos.y+s),pos.y);
      float fibers=texture2D(wood,flow*vec2(3.112,.239)+phase*.104).r;
      float speck=noise2(flow*vec2(61.,2.55));
      float vein=sin(253.*rad)*warp;
      float grain=.919+.221*(phase-.5)+.456*(fibers-.5)+.14*(speck-.5)+.242*vein;
      grain*=1.-.57*knots*(1.-smoothstep(.006,.023,rad));
      float gap=(1.-smoothstep(.008,.032+min(fw*.5,.145),.5-abs(r)))*(1.-smoothstep(.28,.94,fw));
      grain=mix(grain,.895,smoothstep(.39,1.15,fw))*(1.-.525*gap);
      if(U.x< -2.5&&U.x> -3.5)grain=.935+.217*(fibers-.5);
      vec3 tint=vec3(.529,.346,.219)*vec3(.926+.08*phase,.96+.08*phase,1.);
      result=tint*grain*shade*(.968+.14*power);
      if(U.x< -2.5&&U.x> -3.5)result=tint*grain*(.774+.598*shade)*(.78+.311*abs(n.y)+.123*abs(n.x));
      if(edge>.5)result=tint*grain*(.355+.21*lamps);
    }else if(U.x> -5.5){
      float along=abs(dot(viewer,vec3(.592,0.,.80594)));
      float shine=pow(max(0.,dot(viewer,normalize(vec3(.45,.56,.7)))),6.);
      float rim=pow(1.-abs(dot(view,n)),2.);
      float polished=(.073+.36*lamps)*(.092+.231*along*along+.524*shine)+.056*rim;
      result=(U.x> -4.5?1.:.52)*((.399+.244*lamps)*col+vec3(.95,.856,.737)*polished);
    }else if(U.x> -6.5)result=vec3(.116,.071,.043)*(.761+.728*shade);
    else if(U.x> -8.5)result=col*vec3(.78,.687,.632)*(.72+.35*shade);
    else if(U.x> -9.5)result=col*.32;
    else if(U.x> -12.5)result=col*(.45+.619*abs(n.y)) + vec3(.85,.719,.597)*(.013+.084*pow(max(0.,viewer.y),5.));
    else if(U.x> -13.5)result=vec3(3.33,2.655,2.093);
    else {
      float dy=length(vec2((x-1.24)*.82,z-.12));
      float spill=(1.-power)*exp(-.772*dy)*.217+.023*(.41+.59*lamps);
      float nap=.92+.23*noise2(P.xz*517.);
      float faceLine=1.-smoothstep(.046,.322,fwidth(x)*12.);
      float stripe=cos(739.*z);
      result=nap*(.69*col+spill*vec3(.957,.856,.78));
      if(U.x< -14.5)result*=.82+.145*stripe*faceLine;
    }
   }else if(U.x<0.&&P.z<11.4&&P.x< -134.){
    result=.262*result+col*vec3(.586,.518,.422)*(.78+.34*power);
   }else if(U.x>=0.){
    if(U.x>1.51){
       float letters=texture2D(tex,vec2(U.x-2.,U.y)).r;
       vec2 delta=P.xz-vec2(-145.05,5.77);
       float plank=dot(delta,vec2(.80594,-.592));
       float oakTone=.9+noise2(vec2(plank*288.,P.y*.715))*.165;
       if(U.y>.053||U.x>2.815){
          if(letters>.79)discard;
          result=vec3(.014,.01,.009)+vec3(.123,.076,.033)*pow(letters,2.1);
       }else if(U.x>2.676){
          result=pow(texture2D(tex,vec2(U.x-2.,U.y)).rgb,vec3(2.14))*.94;
       }else result=mix(vec3(.018,.013,.012),vec3(.817,.623,.42)*oakTone,pow(letters,1.44));
     }else if(U.y<.25){
     if(U.x>.676||U.y<.117)result=base*vec3(.724,1.012,1.04)*(.936+.18*power);
     else result=.288*result+base*vec3(1.,.90,.81)*(.68+.43*power);
    }else if((U.x<.667&&U.y>.649)||(U.x>.667&&U.y<.5125))result=.60*result+base*(vec3(.441,.442,.424)+vec3(1.11,.885,.596)*power);
    else{
     vec3 ray=reflect(-view,n);
     float rim=pow(1.-abs(dot(view,n)),4.);
     vec3 ref=atmosphere(ray)*(.043+.44*rim);
     result=base*vec3(.795,.903,.855)*(.716+.425*power)+.042*result+ref;
    }
   }
   if(any(isnan(result))`)
 within(mat,'tex',paper)
 const mesh=finish(mat,'S16 二方向の日英案内と黒い縦表示')
 mesh.userData.group=67
 return mesh
}

// 壁と離れた切文字。端末の字形を一度だけ輪郭にし、穴と小口をもつ三角面にする。
// 画像の四角が板に残るのを避け、斜めから見える厚さと裏面の落ち影も別の距離に置く。
function routedType(ink,map,relief){
 const c=document.createElement('canvas')
 c.width=156;c.height=144
 const ctx=c.getContext('2d',{willReadFrequently:true}),cache=new Map(),size=96,w=c.width
 function trim(r,ja){
   const p=r[0],q=r[r.length-1],dx=q.x-p.x,dy=q.y-p.y
   let high=(ja?.987:1.042)*Math.max(1,Math.hypot(dx,dy)),split=0
   for(let i=1;i<r.length-1;i++){
     const e=Math.abs((r[i].x-p.x)*dy-(r[i].y-p.y)*dx)
     if(e>high){high=e;split=i}
   }
   return split===0?[p]:[...trim(r.slice(0,split+1),ja),...trim(r.slice(split),ja)]
 }
 function sample(letter,ja){
   const token=(ja?'j':'e')+letter
   if(cache.has(token))return cache.get(token)
   ctx.font=(ja?"600 ":"bold ")+size+'px Arial, "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
   ctx.clearRect(0,0,w,c.height)
   ctx.fillStyle='white'
   if(letter==='❞'){
     ctx.beginPath();ctx.moveTo(14,94);ctx.bezierCurveTo(9,77,20,49,41,16)
     ctx.bezierCurveTo(39,52,78,79,74,99);ctx.bezierCurveTo(68,128,20,119,14,94);ctx.fill()
   }else ctx.fillText(letter,10,107)
   const adv=letter==='❞'?96:ctx.measureText(letter).width
   const a=ctx.getImageData(0,0,w,c.height).data,edges=new Map()
   function edge(l,r){const y=edges.get(l);if(y)y.push(r);else edges.set(l,[r])}
   for(let i=w+1;i<w*(c.height-1);i++){
     if(a[4*i+3]<124)continue
     if(a[4*(i-w)+3]<124)edge(i,i+1)
     if(a[4*(i+1)+3]<124)edge(i+1,i+1+w)
     if(a[4*(i+w)+3]<124)edge(i+1+w,i+w)
     if(a[4*(i-1)+3]<124)edge(i+w,i)
   }
   const groups=[],voids=[]
   for(const start of edges.keys()){
     const loop=[];let i=start,far=0,index=0
     do{
       const v=new T.Vector2((i%w)-10,Math.floor(i/w)-107)
       loop.push(v)
       const d=loop[0].distanceToSquared(v)
       if(d>far){far=d;index=loop.length-1}
       const choices=edges.get(i)
       if(!choices)break
       const next=choices.pop();if(!choices.length)edges.delete(i)
       i=next
     }while(i!==start)
     if(index===0)continue
     const seq=trim(loop.slice(0,index+1),ja).concat(trim([...loop.slice(index),loop[0]],ja))
     if(seq.length<3)continue
     if(T.ShapeUtils.area(seq)>0)groups.push({edge:seq,holes:[]});else voids.push(seq)
   }
   for(const v of voids){
     for(const g of groups){
       let inside=false
       const p=v[0],r=g.edge
       for(let i=0,j=r.length-1;i<r.length;j=i++){
          const a=r[j],b=r[i]
          if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside
       }
       if(inside){g.holes.push(v);break}
     }
   }
   for(const g of groups){
     g.faces=T.ShapeUtils.triangulateShape(g.edge,g.holes)
     g.points=[g.edge,...g.holes].flat()
   }
   const out={groups,adv};cache.set(token,out);return out
 }
 return (txt,x,y,W,h,ja=false,face=[.083,.063,.048],turn=1)=>{
   const glyphs=[...txt].map(l=>sample(l,ja)),sizeX=W/glyphs.reduce((s,v)=>s+v.adv,0),sizeY=h/size
   let pos=0
   const depth=ja?.0045:.009
   for(const g of glyphs){
     const at=(p,d,u=0,v=0)=>map(x+pos+turn*p.x*sizeX+u,y-turn*p.y*sizeY+v,d)
     for(const part of g.groups){
       const base=part.points.map(p=>at(p,depth+.004)),shade=part.points.map(p=>at(p,.002,depth*.33,-depth*.6))
       relief(base,part.faces,face,-4)
       relief(shade,part.faces,[.086,.043,.017],-6)
       for(const loop of [part.edge,...part.holes])for(let k=0;k<loop.length;k++){
          const a=loop[k],b=loop[(k+1)%loop.length]
          ink(at(a,.001),at(b,.001),at(b,depth+.004),at(a,depth+.004),face,-5)
       }
     }
     pos+=sizeX*g.adv
   }
 }
}

// 5枚の屋上面から外周の辺だけを選び、笠木をその高さで連続させる。
// 平面は航空写真でも共通する外縁・機器を採用。室外機の細部と高さは推定。
function smallRoofs(point,drop,lift,{quad,box}){
 const toe=[.087,.098,.108],cap=[.182,.199,.206],mottled=[.532,.546,.528]
 const bank=[.296,.319,.332],top=[.713,.744,.749]
 for(const [start,stop] of [[158,164],[372,376],[388,393],[548,550],[574,583]]){
   const edges=new Map(),gray=start===388?[.361,.406,.427]:mottled
   for(let i=start;i<=stop;i++){
    const face=[0,1,2].map(j=>point(i,j))
    for(const p of face)p.y+=lift
    const [a,b,d]=face.map(p=>p.toArray())
    quad(a,b,d,a,gray,14)
    drop.push(i*3)
    for(let k=0;k<3;k++){
     const p=face[k],q=face[(k+1)%3]
     const key=[p,q].map(t=>[t.x.toFixed(3),t.z.toFixed(3)].join()).sort().join('/')
     if(edges.has(key))edges.delete(key)
     else edges.set(key,[p,q])
    }
   }
   for(const [p,q] of edges.values()){
     const length=p.distanceTo(q)
     if(length<.132)continue
     const c=(q.x-p.x)/length,s=(q.z-p.z)/length
     const m=(a,h,b)=>[p.x+a*c-b*s,p.y+h,p.z+a*s+b*c]
     box(m,-.037,length+.037,-.043,.134,-.071,.074,toe,15)
     box(m,-.041,length+.041,.134,.169,-.105,.107,cap,15)
   }
 }
 function mount(x,y,z,w,d,h,side,cover){
   const map=(a,b,f)=>[x+.99731*a-.07326*f,y+b+lift,z+.07326*a+.99731*f]
   box(map,-w*.56,w*.56,0,.087,-d*.55,d*.55,toe,15)
   box(map,-w*.5,w*.5,.087,h,-d*.5,d*.5,side,16)
   box(map,-w*.53,w*.53,h,h+.054,-d*.513,d*.513,cover,15)
 }
 for(const [x,z] of [[-137.61,8.61],[-136.31,8.72]])mount(x,14.862,z,.66,.503,.521,mottled,top)
 mount(-136.09,11.021,-3.62,1.26,1.589,.19,cap,bank)
 const pale=[.573,.481,.37]
 for(let i=0;i<3;i++)mount(-136.273-i*.045,11.021,-8.58+i*.671,1.237,.59,.874,bank,pale)
 for(const [x,z] of [[-136.33,-.942],[-135.68,-.903],[-136.31,-.348]])mount(x,11.021,z,.505,.451,.577,bank,pale)
 for(const x of [-141.13,-139.12])mount(x,11.021,-2.016,.391,.348,.334,cap,mottled)
}
