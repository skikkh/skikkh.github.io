// マレーシア館（13-0）の北（裏）の壁。写真を貼った面を、黒い塗装の板、窓、換気の板、樋、上の横桟の目隠しに作り直す。
// 位置は、元の立体模型の側面（会期前の空撮）を正面から見た形に直して測り、大屋根リングの上の協会の360度実写2地点
// （RU-out18、RU-in23。壁の角5点から立ち位置を解き、残差0.4度以内）と照らした。窓の左右と幅は3つの資料で0.4m以内で一致。
// 元の画像の斜めの明るい帯は、撮影時の日差し。素材には写さない。
import {metalMaterial,finish} from './ext-w-metal.js'
import {shells} from './ext-e-shells.js'
import * as T from './lib/three.module.min.js'
// 東の角が原点。u は西へ、外は北。
const A=[243.95,-141.38],B=[197.3,-145.7],L=Math.hypot(B[0]-A[0],B[1]-A[1]),D=[(B[0]-A[0])/L,(B[1]-A[1])/L],N=[-D[1],D[0]]
const at=(u,y,q)=>[A[0]+D[0]*u+N[0]*q,y,A[1]+D[1]*u+N[1]*q]
const WALL=[.205,.195,.200],DEEP=[.030,.030,.034],SASH=[.040,.041,.045],PIPE=[.165,.160,.165],PANE=[.40,.425,.435],SCREEN=[.085,.095,.115]
// 上の目隠しの2枚と、西の壁の立ち上がり。
const LOW=10.62,TOP=14.92,screens=[[0,24.05],[25.1,31.45]],RISE=32.5
const panes=[[.78,6.53,5.98,7.74,6],[7.34,10,5.98,7.74,2],[18.2,24.97,5.98,8.14,6],[25.8,32.44,5.98,8.14,6],[20.97,24.97,.9,2.5,4],[25.8,30.47,.9,2.5,4]]
const dark=[[.75,4.22,7.8,9.08],[13.9,17.4,2.47,3.77],[18.2,22.56,8.2,9.4],[22.65,24.97,2.56,3.86],[28.2,30.47,2.56,3.86],[33.25,35.47,12.7,13.97]]
// 樋と、壁を斜めに走る管。[太さ, 点…]
const pipes=[[.11,[7.2,0],[7.2,8.2],[7.7,9.06]],[.13,[10.53,0],[10.53,7.5],[7.94,10.2]],[.1,[10.75,7.94],[9.9,9.06]],[.15,[25.6,0],[25.6,9.8],[25.9,10.2]],[.1,[25.6,8.34],[24.8,9.06]],
 [.15,[33.2,0],[33.2,9.6],[37.8,14.6]],[.11,[33.5,4.44],[38,9.28]]]
export function malaysiaRear(meshes,light,scene){
 let cut=0
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==13||!m.material.uniforms?.mapped?.value)continue
  let own=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   if(!t.every(q=>{const x=q[0]-A[0],z=q[2]-A[1],u=x*D[0]+z*D[1];return u>-.45&&u<L+.3&&Math.abs(x*N[0]+z*N[1])<.42}))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k]),nx=e[1]*f[2]-e[2]*f[1],ny=e[2]*f[0]-e[0]*f[2],nz=e[0]*f[1]-e[1]*f[0],l=Math.hypot(nx,ny,nz)
   if(l<1e-6||Math.abs(ny)>.2*l||Math.abs(nx*N[0]+nz*N[1])<.93*l)continue
   I[i+1]=I[i+2]=I[i];own++
  }
  if(own){cut+=own;g.index.needsUpdate=true}
 }
 if(!cut){console.error('E10 マレーシア館の裏の壁が見つからない');return}
 const P=[],C=[],U=[],J=[]
 const quad=(a,b,c,d,rgb,code=finish.paint)=>{const i=P.length/3;for(const q of [a,b,c,d]){P.push(...at(...q));C.push(...rgb);U.push(0,code)}J.push(i,i+1,i+2,i,i+2,i+3)}
 const box=(l,r,b,t,e,rgb,d=.03,code)=>{
  quad([l,b,e],[r,b,e],[r,t,e],[l,t,e],rgb,code)
  quad([l,b,d],[l,b,e],[l,t,e],[l,t,d],rgb,code);quad([r,b,e],[r,b,d],[r,t,d],[r,t,e],rgb,code)
  quad([l,t,e],[r,t,e],[r,t,d],[l,t,d],rgb,code);quad([l,b,d],[r,b,d],[r,b,e],[l,b,e],rgb,code)
 }
 const back=(l,r,b,t)=>quad([r,b,-.05],[l,b,-.05],[l,t,-.05],[r,t,-.05],WALL)
 quad([0,0,.03],[L,0,.03],[L,LOW,.03],[0,LOW,.03],WALL);quad([RISE,LOW,.03],[L,LOW,.03],[L,TOP,.03],[RISE,TOP,.03],WALL)
 back(RISE,L,LOW,TOP)
 // 目隠し。裏に暗い板を置き、手前に細い横桟を並べる。離れて見る形は板だけ。
 for(const [l,r]of screens){
  quad([l,LOW,-.02],[r,LOW,-.02],[r,TOP,-.02],[l,TOP,-.02],SCREEN.map(c=>c*(scene?.8:.45)));back(l,r,LOW,TOP)
  if(scene)continue
  for(let y=LOW+.06;y<TOP-.05;y+=.125){quad([l,y,.03],[r,y,.03],[r,y+.075,.05],[l,y+.075,.05],SCREEN);quad([l,y+.075,.05],[r,y+.075,.05],[r,y+.075,-.02],[l,y+.075,-.02],SCREEN)}
  for(const u of [l,r-.06])box(u,u+.06,LOW,TOP,.07,SCREEN,-.02)
 }
 // 40m離れると軽い形へ切り替わるため、窓、換気の板、樋は両方の形に置く。桟と板の継ぎ目は近景だけ。
 {
  // 窓。白い日よけが下りた硝子と黒い枠。
  for(const [l,r,b,t,k]of panes){
   const w=(r-l)/k,s=.035
   for(const [a,c]of [[b-s,b+s],[t-s,t+s]])box(l-s,r+s,a,c,.075,SASH)
   for(let i=0;i<=k;i++)box(l+i*w-s,l+i*w+s,b+s,t-s,.075,SASH)
   for(let i=0;i<k;i++)quad([l+i*w+s,b+s,.042],[l+(i+1)*w-s,b+s,.042],[l+(i+1)*w-s,t-s,.042],[l+i*w+s,t-s,.042],PANE.map(c=>c*(.93+.12*((i*7+k*3)%5)/4)))
  }
  // 換気の板。
  for(const [l,r,b,t]of dark){quad([l,b,.036],[r,b,.036],[r,t,.036],[l,t,.036],DEEP);if(!scene)for(let y=b+.05;y<t-.04;y+=.1)quad([l,y,.04],[r,y,.04],[r,y+.05,.065],[l,y+.05,.065],[.055,.055,.06])}
  // 板の継ぎ目。
  if(!scene)for(let u=.9;u<L;u+=.91)quad([u,.12,.0325],[u+.008,.12,.0325],[u+.008,u>RISE?TOP:LOW,.0325],[u,u>RISE?TOP:LOW,.0325],WALL.map(c=>c*.72))
  // 扉、西の通用口、白い札、室外機。
  box(18.2,20.3,.1,2.55,.055,[.17,.15,.145]);box(19.24,19.26,.1,2.55,.058,DEEP);box(19.35,19.4,1,1.25,.1,[.55,.55,.55])
  quad([38.78,.1,.036],[40.1,.1,.036],[40.1,2.8,.036],[38.78,2.8,.036],[.022,.022,.025]);for(const [l,r,b,t]of [[38.72,38.78,.1,2.86],[40.1,40.16,.1,2.86],[38.72,40.16,2.8,2.86]])box(l,r,b,t,.06,SASH)
  box(33.7,34.4,.1,2.35,.06,[.60,.63,.65]);box(37.3,39.06,11.5,12.7,.06,[.52,.55,.54]);box(37.8,38.75,13.3,13.95,.5,[.36,.37,.37]);box(38.85,39.8,13.3,13.95,.5,[.36,.37,.37])
  for(const [r,...q]of pipes)for(let i=1;i<q.length;i++){
   const [a,b]=[q[i-1],q[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/l*r,y=-(b[0]-a[0])/l*r
   const c=[[-1,.035],[-.72,.15],[0,.2],[.72,.15],[1,.035]].map(([k,e])=>[k*x,k*y,e])
   for(let k=1;k<5;k++){const f=c[k-1],g=c[k];quad([a[0]+f[0],a[1]+f[1],f[2]],[a[0]+g[0],a[1]+g[1],g[2]],[b[0]+g[0],b[1]+g[1],g[2]],[b[0]+f[0],b[1]+f[1],f[2]],PIPE)}
  }
  box(0,L,0,.12,.05,[.40,.40,.39]);box(0,24.05,LOW-.12,LOW-.04,.06,SASH);box(25.1,31.45,LOW-.12,LOW-.04,.06,SASH);box(RISE,L,TOP,TOP+.05,.06,SASH,-.08);box(RISE-.08,RISE,LOW,TOP,.06,[.50,.49,.46],-.4)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const mat=metalMaterial(light,{eave:[99,0]})
 const m=new T.Mesh(g,mat)
 m.name='マレーシア館 裏の黒い壁';m.userData.group=13
 meshes.push(m)
 if(scene)scene.add(m)
}

// ---- 竹の外装 ----
// 元は竹の写真を貼った帯（7段、約330枚）。帯の形はそのまま使い、1本ずつの竹の棒に置き換える。
// 本数、太さ、不ぞろいな端、段の重なり、黒い横の鋼材と柱は、協会の360度実写 Hikari-11（177番、夕方）と元の画像（昼）で合わせた。
const bamboo=t=>t.every(([u,v])=>u>.245&&u<.385&&v>.008&&v<.708)
// 館の壁の写真（日差しの帯や影が写り込む所）。黒い塗装へ替える。
const plain=t=>[[.018,.505,.722,.815],[.385,.60,.832,.958],[.402,.478,.055,.468]].some(([a,b,c,d])=>t.every(([u,v])=>u>a&&u<b&&v>c&&v<d))
// 館内（P02。hall-p02-shell.js の openShell）が、読み込み時に元の壁へ開ける口。番号と寸法は同じ値。ここに壁を足すと1階の店と2階の入口がふさがる。
const FACES=9323,gone=new Set([9314,9315,9316,9317,9318,9236,9237,9306,9307]),lower=new Set([9238,9239,9240,9241,9148,9149]),high=new Set([9312,9313])
const SHOP=[6.68,28.81,-1,2.75],GATE=[7.73,12.38,-1,7.62],COS=Math.cos(.0892867),SIN=Math.sin(.0892867),OX=197.3225,OZ=-145.7026
const along=q=>(q[0]-OX)*COS+(q[2]-OZ)*SIN
const place=(u,y,v)=>[OX+u*COS-v*SIN,y,OZ+u*SIN+v*COS]
// 三角形から、口の範囲（横 u0〜u1、高さ y0〜y1）を除いた残りを返す。
function around(t,[u0,u1,y0,y1]){
 const keep=[];let rest=t
 for(const [f,k]of [[along,u0],[q=>-along(q),-u1],[q=>q[1],y0],[q=>-q[1],-y1]]){
  const a=[],b=[]
  for(let i=0;i<rest.length;i++){
   const p=rest[i],q=rest[(i+1)%rest.length],d=f(p)-k,e=f(q)-k
   ;(d>=0?a:b).push(p)
   if(d>=0!==e>=0){const m=p.map((x,j)=>x+(q[j]-x)*d/(d-e));a.push(m);b.push(m)}
  }
  if(b.length>2)keep.push(b)
  if(a.length<3)return keep
  rest=a
 }
 return keep
}
const MID=[219.5,-129],PER=14,WIDE=.115,LEFT=.255
const random=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)}
// 離れて見る形（2-sky-2）は画像の並びが違うため、近景の竹の帯と重なる三角形を先に調べて印にした（三角形1つに3ビット。
// 1〜6は竹。横の辺と縦の辺の並び。7は館の壁の写真）。
const FAR='2-sky-2',COUNT=6758,ORDER=[[0,1,2],[1,0,2],[1,2,0],[2,1,0],[2,0,1],[0,2,1]]
const marks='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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='
const nodes=`  // 竹の節。約30cmごとに細い筋が入り、その下がわずかに白い。
  if(U.x>-.5){
    float nodeAt=fract(U.x/.31),nodePix=fwidth(U.x)/.31;
    float ring=(1.-smoothstep(.022,.034+nodePix,nodeAt))*min(1.,.05/max(nodePix,.001));
    base*=1.-.38*ring;
    base*=1.+.10*(1.-smoothstep(.05,.22,nodeAt))*(1.-ring);
    base*=.93+.14*noise2(vec2(U.x*3.1,U.y*2.+floor(U.x/.31)));
  }
  float lambert=sat(dot(n,sun));
  // 南の角の壁は竹のすぐ奥。影の画像の粗さでは竹の細い影が淡い染みににじむため、直射をほぼ遮る。
  if(U.x<-.5&&U.x>-1.5&&P.z>-117.)lambert*=.03;`
// 離れて見る形は、屋上の館名 MALAYSIA（マレーシア）の「I」だけが面の削減で消えている。近景の「I」と同じ位置と寸法の箱を、隣の字と同じ材質で補う。
function letterI(src,meshes,scene){
 const at=src.geometry.attributes,p=at.position,near=[]
 for(let i=0;i<p.count;i++)if(p.getY(i)>16.2&&p.getX(i)>200.4&&p.getX(i)<201.25&&p.getZ(i)>-116.9)near.push(i)
 if(!near.length)return console.error('E10 館名の隣の字が見つからない')
 near.sort((a,b)=>p.getZ(b)-p.getZ(a));const ref=near[0]
 const x0=201.512,x1=201.695,z0=-116.654,z1=-116.638,t=.1,dx=.0087,y0=16.178,y1=16.922
 const A=[x0,z0],B=[x1,z1],C=[x1+dx,z1-t],D=[x0+dx,z0-t],g=new T.BufferGeometry(),P=[],N=[],J=[]
 const face=(q,n)=>{const o=P.length/3;for(const v of q)P.push(...v);for(let k=0;k<4;k++)N.push(...n);J.push(o,o+1,o+2,o,o+2,o+3)}
 for(const [a,b]of [[A,B],[B,C],[C,D],[D,A]]){const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);face([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[-z/l,0,x/l])}
 face([[...A],[...B],[...C],[...D]].map(q=>[q[0],y1,q[1]]),[0,1,0])
 const n=P.length/3
 for(const [k,a]of Object.entries(at)){
  if(k==='position'||k==='normal')continue
  const v=new a.array.constructor(n*a.itemSize);for(let i=0;i<n;i++)for(let j=0;j<a.itemSize;j++)v[i*a.itemSize+j]=a.isInterleavedBufferAttribute?a.data.array[ref*a.data.stride+a.offset+j]:a.array[ref*a.itemSize+j]
  g.setAttribute(k,new T.BufferAttribute(v,a.itemSize,a.normalized))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(J)
 const m=new T.Mesh(g,src.material);m.name='マレーシア館 館名のI（離れて見る形）';m.userData.group=13;meshes.push(m);scene.add(m)
}
// 竹の奥の南の角の壁2面（malaysia-lower.js）に残る写真を、黒い塗装へ替える。竹、横材、夜の明かりの当たり方は変えない。
function cornerWall(meshes){
 const m=meshes.find(o=>o.name==='P02 下段・中段の竹'),sun='float lambert=sat(dot(n,sun));',row='if(mapped||col.r<.001)base=texture2D(tex,U).rgb;'
 if(!m||[row,sun].some(q=>m.material.fragmentShader.split(q).length!==2))return console.error('E10 南の角の壁が見つからない')
 m.material.fragmentShader=m.material.fragmentShader.replace(row,`if(col.r<.001)base=vec3(${WALL.map(c=>c.toFixed(3))});`).replace(sun,sun+'if(col.r<.001)lambert*=.03;')
 m.material.uniforms.tex={value:null};m.material.needsUpdate=true
}
// far は離れて見る形と「外形だけの近景」。館内が付かないため、店の間口を簡単な形で描く。
export function malaysiaBamboo(meshes,light,scene,distant=!!scene){
 // 途中でやめる時に、外した面を元へ戻すための控え。
 const undo=[]
 const segs=[],bars=[],P=[],C=[],U=[],J=[],wp=[],wc=[],wu=[]
 if(!distant)cornerWall(meshes)
 let venue=0
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes?.position,w=g?.attributes?.uv,I=g?.index?.array
  if(!I||!w||m.isInstancedMesh||m.userData.group!==13||!m.material.uniforms?.mapped?.value)continue
  // 3-13-1 の画像だけ。
  if(m.userData.label!==(scene?FAR:'3-13-1'))continue
  if(scene&&I.length!==3*COUNT)continue
  const far=scene?atob(marks):null
  let own=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const id=[I[i],I[i+1],I[i+2]],n0=i/3,code=far?far.charCodeAt(n0>>1)>>(n0&1?3:0)&7:0
   let uv=id.map(k=>[w.getX(k),w.getY(k)])
   if(far){if(!code)continue;if(code<7){const [a,b,c]=ORDER[code-1];uv=[];uv[a]=[LEFT+WIDE,0];uv[b]=[LEFT,0];uv[c]=[LEFT,1]}}
   const is=far?code<7:bamboo(uv)
   if(!is&&!far&&!plain(uv))continue
   // 店の口をふさぐ面は館内が外す。読めなかった時の備えとして元のまま残す。
   if(!is&&!distant&&I.length===3*FACES&&gone.has(n0))continue
   if(g.attributes.venue)venue=g.attributes.venue.getX(id[0])
   const t=id.map(k=>[p.getX(k),p.getY(k),p.getZ(k)])
   if(t.some(q=>q[0]<190||q[0]>247||q[2]>-108||q[2]<-150))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)
   if(l<1e-6)continue
   n=n.map(q=>q/l)
   if(!is){
    const hole=!distant&&I.length===3*FACES&&(lower.has(n0)?SHOP:high.has(n0)?GATE:null)
    for(const o of hole?around(t,hole):[t])for(let k=2;k<o.length;k++)for(const q of [o[0],o[k-1],o[k]]){wp.push(...q);wc.push(...WALL);wu.push(-1,0)}
    undo.push([g,i,I[i+1],I[i+2]]);I[i+1]=I[i+2]=I[i];own++;continue
   }
   undo.push([g,i,I[i+1],I[i+2]]);I[i+1]=I[i+2]=I[i];own++
   const c=t.reduce((a,q)=>[a[0]+q[0]/3,a[1]+q[2]/3],[0,0])
   if(n[0]*(c[0]-MID[0])+n[2]*(c[1]-MID[1])<0)continue
   for(let k=0;k<PER;k++){
    const x=LEFT+(k+.5)/PER*WIDE,hit=[]
    for(const [a,b]of [[0,1],[1,2],[2,0]]){
     const A=uv[a][0]-x,B=uv[b][0]-x
     if(A*B<0){const s=A/(A-B);hit.push([...t[a].map((q,j)=>q+(t[b][j]-q)*s)])}
    }
    if(hit.length===2)segs.push({q:hit[0][1]>hit[1][1]?hit:[hit[1],hit[0]],n})
   }
  }
  if(own)g.index.needsUpdate=true
  if(far)letterI(m,meshes,scene)
 }
 // 帯の1枚は三角形2つ。分かれた線をつなぐ。
 const key=q=>q.map(v=>Math.round(v*50)).join(),low=new Map(),poles=[]
 for(const s of segs)low.set(key(s.q[1]),s)
 for(const s of segs){const up=low.get(key(s.q[0]));if(up&&up!==s){s.up=up;up.taken=1}}
 for(const s of segs)if(!s.up)poles.push(s)
 const tops=new Map(segs.map(s=>[key(s.q[0]),s]))
 let made=0
 const V=(a,b,k)=>a.map((q,j)=>q+b[j]*k)
 for(const s of poles){
  let end=s.q[1];const next=tops.get(key(end));if(next&&next!==s)end=next.q[1]
  let ax=s.q[0].map((q,j)=>q-end[j]);const h=Math.hypot(...ax);if(h<.4)continue
  ax=ax.map(q=>q/h);made++
  const r1=random(made),r2=random(made+.37),r3=random(made+.71),r4=random(made+.13)
  const top=V(V(s.q[0],ax,.04+.34*r1),s.n,.05+.05*r3),bottom=V(V(end,ax,.10-.36*r2),s.n,.05+.05*r3),R=.029+.011*r4
  let side=[ax[1]*s.n[2]-ax[2]*s.n[1],ax[2]*s.n[0]-ax[0]*s.n[2],ax[0]*s.n[1]-ax[1]*s.n[0]];const sl=Math.hypot(...side)||1;side=side.map(q=>q/sl)
  const front=[side[1]*ax[2]-side[2]*ax[1],side[2]*ax[0]-side[0]*ax[2],side[0]*ax[1]-side[1]*ax[0]]
  const long=Math.hypot(...top.map((q,j)=>q-bottom[j])),tone=.86+.26*random(made+.53),warm=random(made+.91)
  const rgb=[.81*tone,(.625+.02*warm)*tone,(.460+.04*warm)*tone],o=P.length/3,start=r3*3
  const sides=scene?3:6
  for(let k=0;k<sides;k++){
   const a=2*Math.PI*k/sides+.5,d=front.map((q,j)=>q*Math.cos(a)*R+side[j]*Math.sin(a)*R)
   P.push(...V(bottom,d,1),...V(top,d,.92));C.push(...rgb,...rgb);U.push(start,k,start+long,k)
   const i=o+2*k,j=o+2*((k+1)%sides);J.push(i,j,i+1,j,j+1,i+1)
  }
  if(!scene){for(let k=1;k<sides-1;k++)J.push(o+1,o+2*k+1,o+2*k+3)}
  // 横の鋼材の通り道。
  bars.push({a:V(V(s.q[0],ax,-.42),s.n,-.02),b:V(V(end,ax,.40),s.n,-.02)})
 }
 if(made<2500){for(const [g,i,a,b]of undo){g.index.array[i+1]=a;g.index.array[i+2]=b;g.index.needsUpdate=true}console.error('E10 竹の帯が見つからない '+made);return}
 const steel=[.13,.125,.13],near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.42
 const beam=(a,b,r)=>{const o=P.length/3
  const x=(b[0]-a[0]),z=(b[2]-a[2]),l=Math.hypot(x,z)||1,nx=-z/l*r,nz=x/l*r
  for(const q of [a,b])P.push(q[0]-nx,q[1]-r,q[2]-nz,q[0]+nx,q[1]-r,q[2]+nz,q[0]+nx,q[1]+r,q[2]+nz,q[0]-nx,q[1]+r,q[2]-nz)
  for(let k=0;k<8;k++){C.push(...steel);U.push(.15,0)}
  for(let k=0;k<4;k++){const j=(k+1)%4;J.push(o+k,o+j,o+4+k,o+j,o+4+j,o+4+k)}
 }
 if(!scene)for(let i=1;i<bars.length;i++)for(const k of ['a','b'])if(near(bars[i-1][k],bars[i][k]))beam(bars[i-1][k],bars[i][k],.024)
 // 外壁の照明（夜に下から当たる暖かい光）を受ける、館の外壁と同じ材質。
 const mat=light.material(0,null,[1,1,1],true,true,13)
 const at0='  float lambert=sat(dot(n,sun));',at1='if(any(isnan(result))'
 if(mat.fragmentShader.split(at0).length!==2||mat.fragmentShader.split(at1).length!==2)console.error('E10 塗りの行が見つからない')
 // U.x が0以上は竹、-1は壁、-2は店の明かり。
 // 竹どうしの照り返し。細い竹は影の画像の粗さで互いの影に沈み、敷石を1とした明るさが実物の約3分の1だった
 // （2025年7月の昼の来場者写真と、協会の360度実写 189番。どちらも竹の平均は敷石の0.3〜0.9倍以上）。夜は足さない。
 mat.fragmentShader=mat.fragmentShader.replace(at0,nodes).replace(at1,()=>'if(U.x<-1.5)result=mix(result,col,.88);\n  if(U.x>-.5)result+=base*vec3(.36,.43,.58)*(1.-after)*(1.-.6*dusk)*(1.-.5*rain);\n  '+at1)
 mat.side=T.DoubleSide
 if(!scene){
  // 西と東の壁の扉と窓。
  const put=(A,B,rows)=>{
   const L=Math.hypot(B[0]-A[0],B[1]-A[1]),D=[(B[0]-A[0])/L,(B[1]-A[1])/L],N=[-D[1],D[0]],o=(u,y,q)=>[A[0]+D[0]*u+N[0]*q,y,A[1]+D[1]*u+N[1]*q]
   const quad=(l,r,b,t,q,rgb)=>{const f=[o(l,b,q),o(r,b,q),o(r,t,q),o(l,t,q)];for(const k of [0,1,2,0,2,3]){wp.push(...f[k]);wc.push(...rgb);wu.push(-1,0)}}
   for(const [l,r,b,t,k]of rows){
    if(!k){quad(l,r,b,t,.05,[.17,.155,.155]);quad(l+.08,l+.12,1,1.25,.06,[.5,.5,.5]);continue}
    quad(l-.04,r+.04,b-.04,t+.04,.045,SASH);const w=(r-l)/k
    for(let i=0;i<k;i++)quad(l+i*w+.035,l+(i+1)*w-.035,b+.035,t-.035,.055,PANE)
   }
  }
  // u は外から見て左から。西は北の角から、東は南の角から。
  put([197.3,-145.7],[195.2,-119.8],[[3.65,4.55,.1,2.3],[6.0,6.95,.1,2.3],[7.65,11.7,.95,2.5,4]])
  put([241.5,-115.9],[243.8,-141.5],[[14.15,15.05,.1,2.2],[15.8,25.1,.2,1.28,15]])
 }
 if(distant)shopFront(wp,wc,wu)
 for(let i=0,o=P.length/3;i<wp.length/3;i++)J.push(o+i)
 for(const [a,b]of [[P,wp],[C,wc],[U,wu]])for(const v of b)a.push(v)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Float32BufferAttribute(new Float32Array(P.length/3).fill(venue),1));g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,mat);m.name='マレーシア館 竹の外装と奥の壁';m.userData.group=13;meshes.push(m);if(scene)scene.add(m)
}
// 離れて見る店の間口。寸法と並びは館内の「売店とカフェ」に合わせた簡略。細かな品物と字は描かない。
function shopFront(wp,wc,wu){
 const line=[[6.7,25.66],[21.35,20.83],[28.8,20.84]]
 const v=u=>{const k=u<line[1][0]?0:1,[a,b]=[line[k],line[k+1]];return b?a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]):a[1]}
 const put=(l,r,b,t,q,rgb,code)=>{for(const [x,y]of l<21.35&&r>21.35?[[l,21.35],[21.35,r]]:[[l,r]]){const f=[place(x,b,v(x+.001)+q),place(y,b,v(y-.001)+q),place(y,t,v(y-.001)+q),place(x,t,v(x+.001)+q)];for(const k of [0,1,2,0,2,3]){wp.push(...f[k]);wc.push(...rgb);wu.push(code,0)}}}
 put(6.7,28.8,.12,2.75,.05,[.165,.098,.088],-2)
 // 棚、卓、人の背の高さの物は、細かく分けて明るさを変える。大きな1枚だと橙色の板に見える。色の平均は前と同じ。
 let k=0
 const cells=(l,r,b,t,n,q,rgb)=>{const w=(r-l)/n;for(let i=0;i<n;i++){const a=Math.sin(++k*12.9898)*43758.5453,h=a-Math.floor(a),c=.35+1.3*h;put(l+i*w+.03,l+(i+1)*w-.03,b,b+(t-b)*(.55+.45*(h*7.3%1)),q,rgb.map(o=>o*c),-2)}}
 cells(11,19.4,1.55,1.8,19,.06,[.36,.26,.16]);cells(11,19.4,1.88,2.12,17,.06,[.36,.25,.15])
 cells(9.8,13.2,.55,.9,7,.065,[.40,.29,.17]);cells(14.2,19.4,.14,.56,9,.065,[.46,.33,.19]);cells(14.2,19.4,.6,1.02,12,.065,[.50,.36,.21])
 cells(20.6,23.6,.3,.95,6,.065,[.40,.29,.18]);cells(20.6,23.6,1.05,1.75,7,.065,[.38,.28,.17]);put(16.4,17.2,1.2,1.5,.07,[.62,.59,.54],-2)
 for(let i=0;i<=16;i++){const u=6.7+22.1*i/16;put(Math.max(6.7,u-.03),Math.min(28.8,u+.03),.1,2.75,.08,SASH,-1)}
 put(6.7,28.8,2.7,2.82,.085,SASH,-1);put(6.7,28.8,.02,.14,.085,SASH,-1)
}
// 150m以上離れて正面に見る「外形だけの近景」（world.js の exteriorOnly）にも同じ壁を出す。
shells.push(['13',(meshes,light)=>{malaysiaRear(meshes,light);malaysiaBamboo(meshes,light,null,true)}])
