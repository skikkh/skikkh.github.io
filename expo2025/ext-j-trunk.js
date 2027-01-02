// 夢洲幹線道路の、東の倉庫街の脇を曲がる約410m。赤い車線、しま模様、破線、山形の線、中央帯と白い柵。
// 位置は大阪市の2025年の空中写真 51357371（来場者が写る）。赤い舗装、破線2列、しま、白い柵は会期中のシャトルバスの動画 f4DPr90uA54 の12〜39秒でも確かめた。
// 高架の橋（taxi-dawn-path.js）は乗り物の通り道なので動かさない。柵が立つ区間では、橋の幅の中に描かない。
// 路面の字と矢印は文字の担当。動画で分かる擁壁と、敷地との高低差は、3Dの地面が平らなため作っていない。
import * as T from './lib/three.module.min.js'

// 道路の中央の線（X,Z）。s は線に沿う長さ、d は進む向き（南東）に対する横のずれで、マイナスが貨物場の側。
const spine=[[600,42],[585,61],[571,79],[560.5,97],[553,113],[545.5,129],[538,146],[532,160],[528.8,175],[528.2,190],[530,205],[533.5,219],[538.5,232],[547.5,248],[560,263],[575,280.5],[590,296],[610,315.5],[632,336],[650,352],[669,367],[688,382],[700,391.5],[712,401]]
const fine=[]
{
 const P=[spine[0].map((v,i)=>2*v-spine[1][i]),...spine,spine.at(-1).map((v,i)=>2*v-spine.at(-2)[i])]
 for(let i=1;i<P.length-2;i++)for(let j=0;j<20;j++){
  const t=j/20,[a,b,c,d]=[P[i-1],P[i],P[i+1],P[i+2]]
  fine.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)))
 }
 fine.push(spine.at(-1))
}
const run=[0];for(let i=1;i<fine.length;i++)run.push(run[i-1]+Math.hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]))
const mid=s=>{let i=1;while(i<run.length-1&&run[i]<s)i++;const k=(s-run[i-1])/(run[i]-run[i-1]);return [0,1].map(j=>fine[i-1][j]+(fine[i][j]-fine[i-1][j])*k)}
export const at=(s,d)=>{const [x,z]=mid(s),a=mid(s-1),b=mid(s+1),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [x-(b[1]-a[1])/l*d,z+(b[0]-a[0])/l*d]}
const by=L=>s=>{if(s<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(s<=L[i][0]){const [a,b]=L[i-1],[c,d]=L[i];return b+(d-b)*(s-a)/(c-a)}return L.at(-1)[1]}
// 高架の橋の幅。s183より手前は柵と勾配があるので、その内側を避ける。
const bridge={right:[[6,-10.4],[12,-10.3],[18,-10.1],[24,-9.8],[31,-9.5],[37,-9.1],[43,-8.3],[50,-7.1],[56,-5.6],[61,-4.0],[67,-2.4],[73,-1.0],[78,0.3],[83,1.2],[88,1.7],[93,1.7],[99,1.4],[105,0.9],[110,0.1],[116,-0.9],[121,-2.1],[126,-3.6],[132,-5.4],[138,-6.8],[144,-7.9],[150,-8.8],[157,-9.6],[163,-10.2],[169,-10.8],[175,-11.3],[181,-11.9],[187,-12.7]],
 left:[[5,4.6],[12,4.7],[18,4.9],[24,5.1],[29,5.4],[35,5.9],[41,6.6],[46,7.6],[52,8.9],[58,10.4],[63,12.0],[69,13.6],[75,15.0],[81,16.1],[88,16.6],[94,16.7],[100,16.4],[106,15.8],[112,14.9],[118,13.8],[125,12.4],[131,10.7],[136,9.1],[141,7.9],[147,6.9],[152,6.0],[158,5.3],[164,4.7],[170,4.1],[177,3.6],[183,3.0],[189,2.2]]}
export const rails=183
const deck={right:by(bridge.right),left:by(bridge.left)}
const hidden=(s,d)=>s<rails&&d>deck.right(s)-.12&&d<deck.left(s)+.12
export const ends=[26,430]
// 横の位置。東＝貨物場の側（南行き）、西＝会場の側（北行き）
export const east={
 kerb:by([[26,-18.2],[31,-22.3],[40,-23],[50,-22.7],[60,-21.6],[70,-20.2],[80,-18.5],[100,-14.4],[110,-12.8],[120,-11.5],[130,-11.3],[140,-12.1],[160,-12.5],[190,-12.5],[210,-13.2],[230,-13.8],[250,-14.5],[300,-14.6],[330,-13.3],[350,-13.8],[370,-14.2],[430,-14.2]]),
 edge:by([[49,-22.2],[60,-19.8],[70,-17.7],[84,-13.6],[100,-9.2],[110,-8.3],[120,-7.8],[130,-8.3],[140,-9.3],[160,-10],[180,-10],[190,-9.6],[210,-10.7],[225,-11.7],[235,-12.2],[252,-13.9]]),
 outer:by([[26,-17.9],[40,-17.9],[50,-17.1],[60,-16],[70,-14.6],[80,-13.1],[90,-11.2],[97,-9.6],[100,-9.2],[110,-8.3],[120,-7.8],[130,-8.3],[140,-9.3],[160,-10],[180,-10],[190,-9.6],[210,-10.7],[225,-11.7],[260,-12.2],[300,-12.5],[330,-12.8],[350,-13.2],[370,-13.7],[430,-13.7]]),
 lane:by([[26,-14.6],[40,-14.5],[50,-14],[60,-12.8],[70,-11.4],[80,-9.8],[100,-6.4],[120,-4.8],[130,-5.2],[140,-5.8],[160,-6.2],[180,-6],[190,-6.5],[210,-7.2],[230,-8],[260,-8.2],[300,-9],[330,-9.3],[350,-9.8],[370,-10.6],[430,-10.4]]),
 inner:by([[26,-11.4],[40,-11.4],[50,-10.7],[60,-9.4],[70,-8],[80,-6.2],[90,-4.8],[100,-3.1],[110,-2],[120,-1.3],[130,-1.7],[140,-2.3],[160,-2.5],[180,-2.4],[190,-2.7],[210,-3.3],[220,-3.7],[240,-4.7],[260,-4.8],[300,-5.7],[320,-6],[330,-6.2],[350,-6.8],[370,-7.7],[430,-7.5]])
}
export const west={
 inner:by([[26,2.6],[80,2.6],[100,3.4],[118,4.2],[127,3.4],[136,2.75],[160,2.6],[180,2.4],[190,2.1],[210,1.7],[230,1],[240,.5],[260,0],[300,-.7],[330,-1.8],[350,-1.8],[370,-2.5],[390,-2.5],[420,-1.4],[430,-1.3]]),
 lane:by([[26,8.2],[45,6.6],[60,6.2],[100,7],[120,7.6],[130,6.7],[140,6.1],[160,5.8],[180,5.5],[190,5.5],[210,4.7],[230,4],[260,3],[280,2.7],[300,2.6],[330,1.7],[350,1.2],[370,.7],[390,.8],[430,1.7]]),
 outer:by([[26,11.2],[34,10.2],[46,9.2],[70,9.2],[90,10],[110,10.5],[122,10.4],[130,9.8],[140,9.2],[160,8.8],[180,8.8],[190,8.5],[210,8.5],[230,7.3],[260,6.3],[300,6],[330,5.1],[350,4.2],[370,4],[390,4.2],[430,4.9]]),
 kerb:by([[26,13.6],[46,13.6],[48,11.4],[70,11.9],[90,12.6],[110,13],[125,12.9],[140,11.9],[160,11.5],[180,11.5],[200,11.6],[215,12.3],[222,11.8],[240,10.4],[260,10],[300,9],[320,8.5],[330,7.4],[340,6.5],[350,5.2],[370,4.4],[390,4.6],[430,5.3]])
}
const hatchTop=by([[214,1.3],[220,-.4],[230,-1.7],[240,-2.3],[260,-3],[300,-3.7],[320,-3.8],[330,-3.3],[340,-2.8],[350,-2.4]])
const upper=by([[26,-8.5],[40,-9],[50,-9.3],[60,-8.7],[70,-7.5],[80,-6],[90,-4.5],[100,-3],[112,-1.8]]),lower=by([[26,-5],[40,-5.7],[50,-5.6],[60,-5.2],[70,-4.2],[80,-3.5],[100,-1.6],[112,-1.2]])
export const median={right:s=>east.inner(s)+.35,left:s=>s<214?west.inner(s)-.3:s<350?Math.min(hatchTop(s),west.inner(s))-.3:west.inner(s)-.35}
export const red={east:[26,259.5],west:[69,260]}

const quads=[] // {ring,k,層}
const tar=[.278,.286,.294],brick=[.4,.28,.267],paint=[.78,.79,.77],gravel=[.422,.435,.435]
// 区域の北の境（Z60）より北は隣の担当なので描かない。
const add=(ring,k,layer)=>{if(ring.every(p=>p[1]>=60))quads.push({ring,k,layer})}
// 帯。橋の柵の内側に入る分は切り取る。
const band=(s0,s1,lo,hi,k,layer,step=2)=>{
 const n=Math.ceil((s1-s0)/step-1e-6)
 for(let i=0;i<n;i++){
  const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n
  const put=(p,q,r,t)=>{if(q-p>.02&&t-r>.02)add([at(a,p),at(b,r),at(b,t),at(a,q)],k,layer)}
  if(a>=rails-.01)put(lo(a),hi(a),lo(b),hi(b))
  else{
   put(lo(a),Math.min(hi(a),deck.right(a)-.12),lo(b),Math.min(hi(b),deck.right(b)-.12))
   put(Math.max(lo(a),deck.left(a)+.12),hi(a),Math.max(lo(b),deck.left(b)+.12),hi(b))
  }
 }
}
const mark=(P,k=paint)=>{if(!P.some(([s,d])=>hidden(s,d)))add(P.map(p=>at(...p)),k,2)}
const stripe=(a,b,w)=>{ // 斜めの線。wは道路に沿う幅
 mark([[a[0]-w/2,a[1]],[a[0]+w/2,a[1]],[b[0]+w/2,b[1]],[b[0]-w/2,b[1]]])
}
const solid=(s0,s1,f,w=.15)=>band(s0,s1,s=>f(s)-w/2,s=>f(s)+w/2,paint,2)
const dots=(s0,s1,f,pitch,l,w)=>{for(let s=s0+l/2;s<s1-l/2+.01;s+=pitch)mark([[s-l/2,f(s-l/2)-w/2],[s+l/2,f(s+l/2)-w/2],[s+l/2,f(s+l/2)+w/2],[s-l/2,f(s-l/2)+w/2]])}
const pair=(s0,s1,f)=>{for(const o of [-.36,.36])dots(s0,s1,s=>f(s)+o,2,1.15,.3)}
const bars=(s0,s1,lo,hi,lean,pitch=2,w=.62)=>{for(let s=s0;s<=s1;s+=pitch){const h=hi(s)-lo(s);if(h>.35)stripe([s,lo(s)],[s+lean*h,hi(s+lean*h)],w)}}

const [S0,S1]=ends,shift=(f,o)=>s=>f(s)+o
// 舗装
band(S0,S1,east.kerb,median.right,tar,0);band(rails,S1,median.left,west.kerb,tar,0);band(S0,rails,median.left,west.kerb,tar,0)
band(S0,112,median.right,lower,tar,0);band(112,S1,median.right,median.left,gravel,0);band(S0,112,lower,median.left,gravel,0)
// 赤い舗装。破線2列の間は黒いまま残る。
for(const [f,g]of [[shift(east.outer,.2),shift(east.lane,-.55)],[shift(east.lane,.55),shift(east.inner,-.2)]])band(...red.east,f,g,brick,1)
for(const [f,g]of [[shift(west.inner,.32),shift(west.lane,-.55)],[shift(west.lane,.55),shift(west.outer,-.12)]])band(...red.west,f,g,brick,1)
// 東側の線
solid(49,252,east.edge);dots(26,96,east.outer,5,2.6,.3);dots(226,430,east.outer,3.09,2.1,.3);pair(26,430,east.lane)
solid(136,430,shift(east.inner,.12),.13);dots(26,430,shift(east.inner,-.18),2,1.15,.3)
bars(50,250,shift(east.kerb,.25),east.edge,1);bars(26,112,upper,lower,-1)
// 西側の線
solid(136,341,west.inner);dots(136,214,shift(west.inner,.35),2,1.15,.3);pair(47,290,west.lane);solid(26,430,west.outer)
bars(48,338,west.outer,shift(west.kerb,-.25),1);bars(216,346,hatchTop,west.inner,-1);solid(222,350,hatchTop,.13)
for(let s=26;s<=46;s+=2){const a=west.outer(s),b=west.kerb(s)-.2,m=(a+b)/2;stripe([s-(m-a),a],[s,m],.62);stripe([s,m],[s-(b-m),b],.62)}
// 山形の線。1車線に1つずつ、間に細い実線。
export const chevrons=[297,302,...Array.from({length:16},(_,i)=>341.5+5*i)]
for(const s of chevrons){
 for(const [a,b]of [[west.inner,west.lane],[west.lane,west.outer]]){
  const p=a(s)+.15,q=b(s)-.15,m=(p+q)/2
  stripe([s+1.5,p],[s,m],.5);stripe([s,m],[s+1.5,q],.5)
 }
 if(s>340&&s<414)solid(s+1.6,s+4.6,west.lane,.14)
}
export {quads}

export function trunkRoad(scene,light){
 const group=new T.Group();group.name='夢洲幹線道路の赤い車線'
 const build=(name,list,order,look)=>{
  const pos=[],col=[],ix=[]
  for(const {ring,k}of list){
   const n=pos.length/3,[p,q,r]=ring,up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
   for(const [x,z]of ring){pos.push(x,.028+order*.0012,z);col.push(...k)}
   for(let i=2;i<ring.length;i++)ix.push(n,up?n+i-1:n+i,up?n+i:n+i-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',look)
  m.polygonOffset=true;m.polygonOffsetFactor=-7-order;m.polygonOffsetUnits=-12*(7+order)
  const o=new T.Mesh(g,m);o.name='幹線道路・'+name;group.add(o)
 }
 // 次の式は ext-j-freight.js と1字も違えない。同じ文字なら塗りの式を準備し直さずに済む。
 const turned='vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;float near=1.-smoothstep(3.,20.,length(cameraPosition-P));'
 const ground=(broad,middle)=>`${turned}
  vec3 base=tint*col*(1.+${broad}*(texture2D(grain,turned*.0127).g-.47)+${middle}*(texture2D(grain,turned.yx*.067).r-.47)+near*.24*(texture2D(grain,turned*.71).g-.47));`
 build('舗装',quads.filter(q=>q.layer<1),0,ground('.12','.10'))
 build('赤い舗装',quads.filter(q=>q.layer===1),1,ground('.12','.10'))
 build('白線',quads.filter(q=>q.layer===2),2,'vec3 base=tint*col;')
 // 中央帯の白い柵。柱は2mおき、横の管は3本。動画の17秒と空中写真の細い線から。高さは推定。
 {
  const pos=[],col=[],ix=[],face=(...P)=>{const n=pos.length/3;for(const p of P){pos.push(...p);col.push(...paint)}ix.push(n,n+1,n+2,n,n+2,n+3)}
  const beam=(a,b,y0,y1,w)=>{ // a→bの細い箱。端は柱に隠れるので張らない
   const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/l*w/2,v=(b[0]-a[0])/l*w/2,c=(p,e,y)=>[p[0]+e*u,y,p[1]+e*v]
   face(c(a,1,y0),c(b,1,y0),c(b,1,y1),c(a,1,y1));face(c(b,-1,y0),c(a,-1,y0),c(a,-1,y1),c(b,-1,y1));face(c(a,1,y1),c(b,1,y1),c(b,-1,y1),c(a,-1,y1))
  }
  for(let i=0;i<=fence.length-1;i++){
   const p=fence[i],q=fence[i+1]??p.map((v,j)=>2*v-fence[i-1][j]),l=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[.03*(q[0]-p[0])/l,.03*(q[1]-p[1])/l],a=[p[0]-e[0],p[1]-e[1]],b=[p[0]+e[0],p[1]+e[1]]
   beam(a,b,.02,1.02,.06);beam([p[0]+e[1],p[1]-e[0]],[p[0]-e[1],p[1]+e[0]],.02,1.019,.06)
   if(i<fence.length-1)for(const y of [.36,.64,.92])beam(p,q,y,y+.05,.05)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
  const o=new T.Mesh(g,light.material(17,null,[1,1,1],true));o.name='幹線道路・中央帯の柵';group.add(o)
 }
 scene.add(group)
 return group
}
export const fence=Array.from({length:86},(_,i)=>{const s=258+2*i;return at(s,(median.right(s)+median.left(s))/2)})
