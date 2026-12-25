import * as T from './lib/three.module.min.js'
import {K,TAU} from './hall-s07-parts.js'
import {world,within,onFloor,beds,nook,planter,pots,q} from './hall-s07-plan.js'

export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}}
// 一枚の葉。長さ1、幅1、先が垂れて中央が折れる。二種類の葉形だけを共有し、大小は個体の行列で変える。
function blade(split){
 const pos=[],nor=[],uv=[],ix=[]
 const rows=split?[[0,.1],[.12,.62],[.32,.98],[.55,.94],[.78,.6],[1,.02]]:[[0,.12],[.22,.78],[.52,1],[.8,.62],[1,.02]]
 const at=(t,s)=>[s*.5,-.32*t*t+.07*Math.abs(s),t]
 const put=(t,s,u)=>{pos.push(...at(t,s));nor.push(-s*.25,1,.55*t);uv.push(u,t);return pos.length/3-1}
 for(let i=1;i<rows.length;i++){
  const [a,w]=rows[i-1],[b,v]=rows[i]
  for(const e of [-1,1]){
   // 切れ込みのある葉は主脈から外側へ指状に分ける。
   const c=split?b-(b-a)*.36:b,vv=split?v*.98:v
   const n=[put(a,0,.5),put(b,0,.5),put(c,e*vv,.5+e*.5),put(a+(split?(b-a)*.04:0),e*w,.5+e*.5)]
   ix.push(...(e>0?[n[0],n[1],n[2],n[0],n[2],n[3]]:[n[0],n[2],n[1],n[0],n[3],n[2]]))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 return g
}
function field(){
 const list=[],colors=[],m=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),up=new T.Vector3(0,1,0)
 return {
  // p は館内 [u,y,d]、dir は葉先の向き。roll は主脈まわりの傾き。
  add(p,dir,length,width,color,roll=0){
   const o=world(p[0],p[2],p[1]),t=world(p[0]+dir[0],p[2]+dir[2],p[1]+dir[1])
   Z.set(t[0]-o[0],t[1]-o[1],t[2]-o[2]).normalize()
   X.copy(up).cross(Z);if(X.lengthSq()<1e-5)X.set(1,0,0);X.normalize()
   if(roll)X.applyAxisAngle(Z,roll)
   Y.copy(Z).cross(X)
   m.makeBasis(X.multiplyScalar(width),Y.multiplyScalar(length),Z.multiplyScalar(length)).setPosition(...o)
   for(const v of m.elements)list.push(v)
   colors.push(...color)
  },
  mesh(geo,material,name){
   const n=list.length/16,o=new T.InstancedMesh(geo,material,n)
   o.instanceMatrix.array.set(list);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
   o.name=name;o.computeBoundingSphere();return o
  },
  get count(){return list.length/16}
 }
}
export function planting(B,mobile){
 const R=random(7307),long=field(),broad=field(),share=mobile?.56:1
 const tone=(a,b)=>{const t=R();return a.map((v,i)=>v+t*(b[i]-v))}
 const palmA=[.13,.3,.085],palmB=[.39,.53,.13],deepA=[.06,.19,.075],deepB=[.17,.37,.12],fernA=[.12,.29,.07],fernB=[.31,.49,.13],barkA=[.36,.29,.2]
 const trunk=(a,b,r,s,color=barkA)=>B.tube(K.plain,color,a,b,r,6,s)
 function frond(c,y,a,length,lift,leaflets){
  // 羽状葉。中軸に沿って左右の小葉を付け、先を垂らす。
  const at=t=>[c[0]+Math.cos(a)*length*t*.9,y+length*(lift*t-.78*t*t),c[1]+Math.sin(a)*length*t*.9]
  for(let i=0;i<4;i++)B.tube(K.plain,[.42,.5,.17],at(i/4),at((i+1)/4),.008*(1-i*.2),3,.006*(1-i*.2))
  const n=Math.max(6,Math.round(leaflets*share))
  for(let i=0;i<n;i++)for(const e of [-1,1]){
   const t=.16+.84*(i+.5)/n,p=at(t),side=a+e*(1.12-.55*t)
   const l=length*(.3-.17*Math.abs(t-.45))*(.88+.24*R())
   long.add(p,[Math.cos(side),.1-.42*t+.13*R(),Math.sin(side)],l,share<1?.055:.036,tone(palmA,palmB),e*.55)
  }
 }
 function areca(c,h,stems,fronds,spread=1){
  for(let i=0;i<stems;i++){
   const a=R()*TAU,r=.05+.13*R(),b=[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)],top=h*(.42+.26*R())
   const lean=.16*R();trunk([b[0],.1,b[1]],[b[0]+lean*Math.cos(a),top,b[1]+lean*Math.sin(a)],.022,.014,[.5,.52,.2])
   for(let j=0;j<Math.ceil(fronds/stems);j++)frond([b[0]+lean*Math.cos(a),b[1]+lean*Math.sin(a)],top,a+(R()-.5)*3.6,h*.38*spread*(.8+.35*R()),.92+.6*R(),15)
  }
 }
 function conifer(c,h){
  // ナンヨウスギの輪生枝。写真 0002_1 と 0007_8 の、水平に開いて先が少し上がる枝。
  trunk([c[0],.1,c[1]],[c[0],h,c[1]],.03,.008,[.33,.25,.18])
  const tiers=Math.round(h*3.6)
  for(let i=1;i<tiers;i++){
   const y=.42+(h-.45)*i/tiers,l=(.92-.76*i/tiers)*h*.36,n=6
   for(let j=0;j<n;j++){
    const a=j*TAU/n+i*.5+R()*.2,end=[c[0]+l*Math.cos(a),y+.08*l,c[1]+l*Math.sin(a)]
    B.tube(K.plain,[.26,.33,.14],[c[0],y,c[1]],end,.007,3,.004)
    const m=Math.max(4,Math.round(9*share))
    for(let s=0;s<m;s++)for(const e of [-1,1]){
     const t=(s+.7)/m,b=a+e*(.95-.3*t)
     long.add([c[0]+(end[0]-c[0])*t,y+.08*l*t,c[1]+(end[2]-c[1])*t],[Math.cos(b),.2,Math.sin(b)],l*(.42-.24*t),.052,tone([.085,.24,.095],[.23,.42,.16]),e*.3)
    }
   }
  }
 }
 function monstera(c,h,n){
  for(let i=0;i<n;i++){
   const a=i*2.4+R()*.7,r=h*(.24+.34*R()),y=h*(.38+.58*R()),p=[c[0]+r*Math.cos(a),y,c[1]+r*Math.sin(a)]
   B.tube(K.plain,[.22,.42,.12],[c[0],.12,c[1]],p,.009,4,.006)
   const s=.3+.17*R();broad.add(p,[Math.cos(a),-.18-.4*R(),Math.sin(a)],s,s*.92,tone(deepA,deepB),(R()-.5)*.5)
  }
 }
 function whorls(c,h,n,lean=.3,leaf=.19,color=[deepA,deepB]){
  // シェフレラやゴムの木。曲がった幹から枝が分かれ、枝先に葉が輪に付く。
  const b=R()*TAU,mid=[c[0]+lean*.5*Math.cos(b),h*.45,c[1]+lean*.5*Math.sin(b)],crown=[c[0]+lean*Math.cos(b+.6),h*.7,c[1]+lean*Math.sin(b+.6)]
  trunk([c[0],.1,c[1]],mid,.034,.026);trunk(mid,crown,.026,.017)
  for(let i=0;i<n;i++){
   const a=i*2.4+R(),t=R(),o=mid.map((v,j)=>v+(crown[j]-v)*t),r=h*(.13+.17*R())
   const e=[o[0]+r*Math.cos(a),o[1]+h*(.08+.25*R()),o[2]+r*Math.sin(a)];trunk(o,e,.012,.006)
   const k=7
   for(let j=0;j<k;j++){const f=j*TAU/k+a;long.add(e,[Math.cos(f),-.22+.3*R(),Math.sin(f)],leaf*(.85+.35*R()),leaf*.38,tone(...color),(R()-.5)*.4)}
  }
 }
 function fern(c,s){
  const n=Math.max(6,Math.round(11*share))
  for(let i=0;i<n;i++){const a=i*TAU/n+R();long.add([c[0],.14,c[1]],[Math.cos(a),.95+.6*R(),Math.sin(a)],s*(.75+.5*R()),s*.17,tone(fernA,fernB),(R()-.5)*.5)}
 }
 const pot=([u,d],r=.17,h=.36,color=[.43,.45,.47])=>{
  B.ring(K.plain,color,[u,d],r*.84,r,.03,h,{n:20,top:K.plain,topColor:color,bottom:null});B.ring(K.moss,[1,1,1],[u,d],0,r*.84,.03,h-.03,{n:16,bottom:null})
 }
 // 円の中央の黒い大鉢と、輪の穴まで届くヤシ。動画 41〜50秒。
 pot(planter.c,planter.r,.52,[.06,.06,.065]);areca(planter.c,3.9,mobile?6:9,mobile?14:22,1.02)
 pots.forEach((p,i)=>{pot(p);i===0||i===4?monstera(p,1.45,6):whorls(p,1.35+.12*(i%3),9,.12,.15)})
 // 受付の奥のヤシの茂み。写真 0007_1。
 areca([61.5,5.35],3.05,5,mobile?10:15);areca([62.05,5.42],2.7,4,mobile?8:12)
 areca([61.0,10.1],2.5,4,9);whorls(q(110,470),2.25,mobile?9:15,.35)
 // 区画の間の木。出典の画角で写る種類と前後関係を優先し、株の位置は植え床の中に収める。
 whorls(q(402,928),2.1,mobile?12:20,.36,.2);monstera(q(400,870),1.15,9);monstera(q(478,838),1.25,9);whorls(q(524,846),1.75,mobile?8:13,.24,.17)
 conifer(q(452,395),mobile?2.7:3.1);monstera(q(372,350),1.35,10);areca(q(560,600),2.5,4,mobile?8:12);monstera(q(420,560),1.1,8);whorls(q(300,372),2.1,mobile?8:14,.3)
 conifer(q(455,140),2.9);whorls(q(420,100),2.5,mobile?8:14,.35,.21);monstera(q(420,190),1.2,9);monstera(q(500,180),1.05,7);areca(q(560,90),2.6,4,mobile?8:12)
 areca(q(880,520),2.9,4,mobile?9:13);conifer(q(815,565),2.75);monstera(q(935,590),1.1,8);monstera(q(845,545),.85,6)
 areca(q(935,905),2.75,5,mobile?9:14);monstera(q(890,962),1.0,7)
 whorls(q(640,1012),2.0,mobile?10:16,.36,.2);monstera(q(712,1016),1.25,8);monstera(q(660,1000),.8,5)
 whorls(q(125,740),1.7,8,.2)
 // 足元のシダは植え床の内側だけに散らし、見切りから12cm離す。
 const all=[...beds,nook]
 for(const bed of all){
  const us=bed.map(p=>p[0]),ds=bed.map(p=>p[1]),a=Math.min(...us),b=Math.max(...us),c=Math.min(...ds),e=Math.max(...ds)
  const n=Math.round((b-a)*(e-c)*(mobile?3.2:5.6))
  for(let i=0;i<n;i++){
   const p=[a+(b-a)*R(),c+(e-c)*R()]
   if(!within(bed,...p)||[[.12,0],[-.12,0],[0,.12],[0,-.12]].some(([x,y])=>!within(bed,p[0]+x,p[1]+y)||onFloor(p[0]+x,p[1]+y)))continue
   const s=.2+.24*R();fern(p,s)
   if(R()<.42)mound(p,.2+.34*R(),.07+.13*R())
  }
 }
 function mound([u,d],r,h){
  const n=10,rows=3,at=(i,j)=>{const t=j/rows,a=TAU*i/n,s=r*t*(1+.13*Math.sin(3*a+u*7));return [u+s*Math.cos(a),.14+h*Math.cos(t*Math.PI/2),d+s*Math.sin(a)]}
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++)B.face(K.moss,[1,1,1],j?[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]:[at(i,0),at(i+1,1),at(i,1)])
 }
 return {long,broad,geometry:{long:blade(false),broad:blade(true)}}
}
