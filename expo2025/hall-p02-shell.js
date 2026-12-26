// 既存外殻 3-13-1 の開口。壁の三角形から長方形だけを差し引き、残りは元の属性を線形に引き継ぐ。
import * as T from './lib/three.module.min.js'
import {Y2,Y3,SOIL,CAP,PERCH,outside,aloft,crest,perch,eaves,along,oval,arc,skylight,hatches,PODIUM,BENCH,plaza,brink,deckside,screens} from './hall-p02-plan.js'
// 2階の展示入口がある壁
const upper=[9312,9313]
// 1階前面の黒い代理面と基礎の帯。高さを揃えるため、上の壁の下端も一緒に切る。
const remove=[9314,9315,9316,9317,9318,9236,9237,9306,9307],lower=[9238,9239,9240,9241,9148,9149]
// 屋上を囲む竹の板。空の色まで焼き込んだ不透明な面なので、一本ずつの竹へ置き換える。[最初の面, 面数]。並びは screens と同じ。
const boards=[
 [[544,20],[648,12],[816,72],[1460,20],[1918,20],[2234,36],[2850,12],[8876,28]],[[400,36],[660,20],[700,12],[1372,28],[1938,20],[2394,72],[2898,20],[8720,12]],
 [[508,36],[8684,36],[8904,84]],[[612,36],[1400,36],[1492,84]]
]
// 残っている板だけを消し、区間ごとに竹を立てるかを返す。共通側が先に竹へ替えた区間は面が潰れているので触らない。
function peel(I,local,venue){
 const live=screens.map(s=>s.slice(1).map(()=>0)),drop=[];let kind
 for(const [j,groups] of boards.entries())for(const [from,count] of groups)for(let f=from;f<from+count;f++){
  const ids=[I[f*3],I[f*3+1],I[f*3+2]];if(ids[0]===ids[1]||ids[0]===ids[2]||ids[1]===ids[2])continue
  const q=ids.map(local),c=[0,1,2].map(k=>(q[0][k]+q[1][k]+q[2][k])/3)
  if(j>1&&c[2]<22.7)continue
  let best=9,at=0
  for(let i=0;i<live[j].length;i++){
   const m=screens[j][i],n=screens[j][i+1],a=(m[0]+m[3])/2,b=(m[2]+m[5])/2,x=(n[0]+n[3])/2-a,y=(n[2]+n[5])/2-b,t=Math.max(0,Math.min(1,((c[0]-a)*x+(c[2]-b)*y)/(x*x+y*y))),d=Math.hypot(c[0]-a-t*x,c[2]-b-t*y)
   if(d<best){best=d;at=i}
  }
  if(best>1||c[1]<8.9||c[1]>16)return {live:live.map(l=>l.map(()=>0))}
  live[j][at]++;drop.push(f);kind??=venue.getX(ids[0])
 }
 for(const f of drop)I[f*3+1]=I[f*3+2]=I[f*3]
 return {live,kind,dropped:drop.length}
}
// 多角形を半平面 side*(値-境)>=0 で切る。頂点は元の三角形に対する重み。
function halves(poly,value,limit){
 const inside=[],outside=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],p=value(a)-limit,q=value(b)-limit
  ;(p>=0?inside:outside).push(a)
  if(p>=0!==q>=0){const t=p/(p-q),m=a.map((x,k)=>x+(b[k]-x)*t);inside.push(m);outside.push(m)}
 }
 return [inside.length>2?inside:null,outside.length>2?outside:null]
}
export function openShell(mesh,toLocal,{GLAZING,ENTRY2,Y2}){
 const g=mesh.geometry,p=g.attributes.position,I=g.index.array
 if(I.length!==9323*3)return null
 const local=i=>{const [u,v]=toLocal(p.getX(i),p.getZ(i));return [u,p.getY(i),v]}
 // 面番号が変わっていれば触らない。対象の面が正面の壁にあることを位置で確かめる。
 for(const f of [...upper,...remove,...lower])for(let k=0;k<3;k++){
  const [u,y,v]=local(I[f*3+k])
  if(u<6.4||u>29.2||v<20.6||v>25.95||y<-.4||y>10.8)return null
  if(upper.includes(f)&&(Math.abs(v-22.6)>.08||y<Y2-.05))return null
 }
 const extra=[],append=[]
 const cut=(face,planes)=>{
  const ids=[0,1,2].map(k=>I[face*3+k]),q=ids.map(local),value=axis=>w=>w[0]*q[0][axis]+w[1]*q[1][axis]+w[2]*q[2][axis]
  let rest=[[1,0,0],[0,1,0],[0,0,1]]
  const keep=[]
  for(const [axis,sign,limit] of planes){
   if(!rest)break
   const f=value(axis),[inn,out]=halves(rest,w=>sign*f(w),sign*limit)
   if(out)keep.push(out);rest=inn
  }
  if(!rest)return
  for(const poly of keep){const n=p.count+extra.length;for(const w of poly)extra.push([ids,w]);for(let i=2;i<poly.length;i++)append.push(n,n+i-1,n+i)}
  I[face*3+1]=I[face*3+2]=I[face*3]
 }
 for(const f of upper)cut(f,[[0,1,ENTRY2.from],[0,-1,ENTRY2.to],[1,-1,ENTRY2.top]])
 for(const f of lower)cut(f,[[0,1,GLAZING.a[0]-.02],[0,-1,GLAZING.c[0]+.01],[1,-1,GLAZING.top]])
 for(const f of remove)I[f*3+1]=I[f*3+2]=I[f*3]
 const bare=peel(I,local,g.attributes.venue)
 const count=p.count+extra.length
 for(const [name,a] of Object.entries(g.attributes)){
  const s=a.itemSize,array=new a.array.constructor(count*s);array.set(a.array.subarray(0,p.count*s))
  const whole=!(a.array instanceof Float32Array)&&!a.normalized
  extra.forEach(([ids,w],i)=>{for(let k=0;k<s;k++){
   const j=(p.count+i)*s+k
   if(whole)array[j]=a.array[ids[w.indexOf(Math.max(...w))]*s+k]
   else array[j]=w[0]*a.array[ids[0]*s+k]+w[1]*a.array[ids[1]*s+k]+w[2]*a.array[ids[2]*s+k]
  }})
  const next=new T.BufferAttribute(array,s,a.normalized);g.setAttribute(name,next)
 }
 const all=new (count>65535?Uint32Array:Uint16Array)(I.length+append.length);all.set(I);all.set(append,I.length)
 for(const part of g.groups)if(part.start+part.count===I.length)part.count+=append.length
 g.setIndex(new T.BufferAttribute(all,1))
 return {added:append.length/3,...bare}
}
const steel=0x44484d,pole=0x3a3d42,cane=[0xb99569,0xa88256,0xc6a57b,0x9d784e,0xb28d60],plank=[0xa8937f,0xb5a28e,0x9b826d,0xbcad9b,0xa28b76,0x8f745f,0xb09b87]
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const dice=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)}
// 輪郭を内側(+)・外側(-)へずらす
function inset(poly,d){
 let s=0;poly.forEach(([a,b],i)=>{const [c,e]=poly[(i+1)%poly.length];s+=a*e-c*b});const k=s>0?1:-1,n=poly.length
 return poly.map((p,i)=>{const a=poly[(i+n-1)%n],b=poly[(i+1)%n],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return [p[0]-y/l*d*k,p[1]+x/l*d*k]})
}
const closed=l=>[...l,l[0]]
// 竹の内側の面を、高さ y・位置 p から外向き n に測った距離。
function reach(j,p,n,y){
 let best,top
 for(let i=1;i<screens[j].length;i++){
  const [a,b]=[screens[j][i-1],screens[j][i]].map(m=>{const t=(y-m[1])/(m[4]-m[1]);return [m[0]+(m[3]-m[0])*t,m[2]+(m[5]-m[2])*t]}),x=b[0]-a[0],z=b[1]-a[1],q=x*n[1]-z*n[0];if(Math.abs(q)<1e-6)continue
  const s=((p[0]-a[0])*n[1]-(p[1]-a[1])*n[0])/q,t=Math.abs(n[0])>Math.abs(n[1])?(a[0]+x*s-p[0])/n[0]:(a[1]+z*s-p[1])/n[1]
  if(s>-.02&&s<1.02&&t>0&&t<3&&!(t>best)){best=t;top=screens[j][i-1][4]+(screens[j][i][4]-screens[j][i-1][4])*s}
 }
 return best&&[best,top]
}
// 竹の外装の上2段。一本ずつの竹と、内側を通る暗い横桟。
export function canes(b,live,fine){
 for(const [j,nodes] of screens.entries())for(let i=1;i<nodes.length;i++)if(live[j][i-1]){
  const m=nodes[i-1],n=nodes[i],lo=[m.slice(0,3),n.slice(0,3)],hi=[m.slice(3),n.slice(3)],wide=Math.hypot(n[0]-m[0]+n[3]-m[3],n[2]-m[2]+n[5]-m[5])/2,count=Math.max(1,Math.round(wide/(fine?.19:.27)))
  for(let k=0;k<count;k++){
   const t=(k+.5)/count,id=j*4001+i*97+k,p=mix(...lo,t),q=mix(...hi,t),a=mix(p,q,(dice(id)-.5)*.1),c=mix(p,q,1+(dice(id+.5)-.62)*.13)
   b.rod(a,c,fine?.028:.034,cane[Math.floor(dice(id+.2)*5)],0,fine?6:4,fine?.026:.034,fine)
  }
  // 横桟は板のねじれに沿わせ、竹の内側へ寄せる。
  const mid=[(m[0]+n[0])/2,(m[2]+n[2])/2],x=n[0]-m[0],z=n[2]-m[2],l=Math.hypot(x,z),hub=j<2?[33,14]:[7,20],s=(hub[0]-mid[0])*-z+(hub[1]-mid[1])*x>0?1:-1,d=[-z/l*s*.05,0,x/l*s*.05]
  for(const f of [.2,.5,.8])b.rod(mix(lo[0],hi[0],f).map((v,k)=>v+d[k]),mix(lo[1],hi[1],f).map((v,k)=>v+d[k]),.022,0x2c2e32,0,fine?5:3,.022,false)
 }
}
// 屋上の縁の柱。天板と三段の腕金で、竹を支える傾いた支柱へつなぐ。
export function stanchions(b,fine){
 for(const [line,j] of [[brink,0],[deckside,2]]){
  const run=[0];for(let i=1;i<line.length;i++)run.push(run[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const all=run.at(-1),n=Math.round(all/1.95)
  for(let k=0;k<=n;k++){
   const s=Math.min(all-.05,Math.max(.05,all*k/n));let i=1;while(i<line.length-1&&run[i]<s)i++
   const [a,c]=[line[i-1],line[i]],t=(s-run[i-1])/(run[i]-run[i-1]),l=run[i]-run[i-1],x=(c[0]-a[0])/l,z=(c[1]-a[1])/l,out=line===brink?[-z,x]:[-z,x],p=[a[0]+(c[0]-a[0])*t-out[0]*.14,a[1]+(c[1]-a[1])*t-out[1]*.14]
   const w=[x*.15,0,z*.15],e=[out[0]*.13,0,out[1]*.13]
   b.prism([p[0],Y3+.74,p[1]],w,[0,1.48,0],e,pole);b.prism([p[0],Y3+1.5,p[1]],w.map(v=>v*1.45),[0,.025,0],e.map(v=>v*1.45),steel);b.prism([p[0],Y3+.012,p[1]],w.map(v=>v*1.7),[0,.024,0],e.map(v=>v*1.7),steel)
   const at=(tier,y)=>{const r=reach(tier,p,out,y)?.[0];return r===undefined?undefined:[p[0]+out[0]*(r-.13),y,p[1]+out[1]*(r-.13)]}
   const foot=at(j+1,Y3+.05),knee=at(j+1,Y3+1.42),crownY=reach(j,p,out,Y3+1.9)?.[1],head=crownY&&at(j,Math.min(j?14.4:13.15,crownY-.35));if(!foot||!knee)continue
   b.beam(foot,knee,.1,.12,pole);if(head)b.beam(knee,head,.09,.1,pole)
   for(const h of [.4,.9,1.42]){const q=mix(foot,knee,(h-.05)/1.37);b.beam([p[0],Y3+h,p[1]],q,.07,.09,steel)}
  }
 }
}
// 段に沿う手すり。床の線 line=[u,y,v] から上桟・握り棒・支柱・菱形の金網を立てる。
function balustrade(b,line,fine,net=true,grip=0){
 const up=h=>line.map(([u,y,v])=>[u,y+h,v])
 b.pipe(up(1.1),.024,steel,0,fine?7:4);if(net)b.pipe(up(.09),.014,steel,0,fine?5:3)
 if(grip)b.pipe(line.map((p,i)=>{const a=line[Math.max(0,i-1)],c=line[Math.min(line.length-1,i+1)],x=c[0]-a[0],z=c[2]-a[2],l=Math.hypot(x,z)||1;return [p[0]-z/l*grip,p[1]+.84,p[2]+x/l*grip]}),.019,0x6a7076,0,fine?6:4)
 const run=[0];for(let i=1;i<line.length;i++)run.push(run[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][2]-line[i-1][2]))
 const all=run.at(-1),at=(s,h)=>{let i=1;while(i<line.length-1&&run[i]<s)i++;const t=Math.max(0,Math.min(1,(s-run[i-1])/(run[i]-run[i-1]||1))),p=mix(line[i-1],line[i],t);p[1]+=h;return p}
 const n=Math.max(1,Math.round(all/1.25));for(let k=0;k<=n;k++)b.beam(at(all*k/n,0),at(all*k/n,1.1),.05,.05,steel)
 if(!net||!fine)return
 for(let s=-1;s<all;s+=.17)for(const d of [1,-1]){
  let p=[s,.09],q=[s+1,1.09];if(p[0]<0)p=[0,.09-s];if(q[0]>all)q=[all,1.09-(s+1-all)]
  if(q[0]-p[0]<.05)continue
  const [a,c]=[p,q].map(([x,h])=>at(x,d>0?h:1.18-h)),w=.0045;b.quad([a[0],a[1]-w,a[2]],[c[0],c[1]-w,c[2]],[c[0],c[1]+w,c[2]],[a[0],a[1]+w,a[2]],0x8b9094)
 }
}
export function railings(b,fine){
 const side=(list,k,d,y)=>list.map((r,i)=>[r[0],y(i),r[k]+d])
 const rise=i=>aloft[i][3],fall=i=>i?crest[i-1][3]:Y3
 balustrade(b,side(aloft,1,.07,rise),fine,true,.07)
 const curve=perch.slice(0,10),inner=inset(perch,.1).slice(0,10)
 balustrade(b,[...side(aloft,2,-.07,rise),...inner.slice(1).map(([u,v])=>[u,PERCH,v])],fine,true,-.07)
 balustrade(b,side(crest,2,-.07,fall).slice(1),fine,true,-.07)
 // 二つの階段の間の端。
 b.beam([27.45,PERCH,24.42],[27.45,PERCH+1.12,24.42],.06,.16,steel)
 // 上の階段の北側は竹の手前。金網は張らず、平たい支柱と手すりだけ。
 const lean=[14.3,15.7,16.9,18.1,19.3,20.5,22,23.5,24.7,26,27.41,28.5,29.2,30,30.8,31.5,32]
 const step=u=>{if(u>=27.41)return PERCH;let i=1;while(crest[i][0]<=u)i++;const a=crest[i-1],c=crest[i];return a[3]+(c[3]-a[3])*Math.max(0,(u-a[0])/(c[0]-a[0]))}
 balustrade(b,lean.map(u=>[u,step(u),along(eaves,u)-.17]),fine,false)
 // 1階からの階段の両脇。
 for(const f of [.035,.965])balustrade(b,outside.map(([a,c,d,e,h])=>[a+(d-a)*f,h,c+(e-c)*f]),fine,f>.5,f>.5?.07:0)
 return curve
}
// 床板と、植え枡・天窓・排煙窓・舞台・机。
export function rooftopWorks(b,fine){
 const cuts=[inset(oval,-.02),inset(arc,-.02)],[pu,pv,qu,qv,ph]=PODIUM,wide=fine?.145:.29
 const hits=(poly,u)=>{const r=[];for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,c]=poly[i],[d,e]=poly[j];if((a>u)!==(d>u))r.push(c+(e-c)*(u-a)/(d-a))}return r.sort((x,y)=>x-y)}
 const free=u=>{
  let s=[];const h=hits(plaza,u);for(let i=0;i<h.length;i+=2)s.push([h[i],h[i+1]])
  for(const c of cuts){const q=hits(c,u);for(let i=0;i<q.length;i+=2)s=s.flatMap(([a,z])=>q[i]>=z||q[i+1]<=a?[[a,z]]:[[a,q[i]],[q[i+1],z]].filter(([x,y])=>y-x>.01))}
  return u>pu+wide/2?s.flatMap(([a,z])=>[[a,pv],[qv,z]]):s
 }
 for(let u=.36,n=0;u<39.42;u+=wide,n++){
  const w=Math.min(39.42,u+wide),A=free(u+.004),B=free(w-.004),M=A.length===B.length?null:free((u+w)/2)
  ;(M??A).forEach(([a,z],i)=>{
   const [c,e]=M?[a,z]:B[i],tall=2.9,s0=Math.min(a,c),s1=Math.max(z,e),lim=(v,p,q)=>Math.max(p,Math.min(q,v))
   for(let k=Math.floor(s0/tall)-1;k*tall<s1+tall;k++){
    const v0=k*tall+(n%3)*.97+dice(n%3+k)*.35,v1=(k+1)*tall+(n%3)*.97+dice(n%3+k+1)*.35;if(v1<=s0||v0>=s1)continue
    b.quad([u,Y3,lim(v0,a,z)],[w,Y3,lim(v0,c,e)],[w,Y3,lim(v1,c,e)],[u,Y3,lim(v1,a,z)],plank[Math.floor(dice(n*13+k)*7)])
   }
  })
 }
 // 上り切った所の段鼻と、床板の縁。
 b.quad([14.24,crest[0][3],23.12],[14.24,crest[0][3],28.58],[14.24,Y3,28.58],[14.24,Y3,23.12],0x6f5442);b.quad([14.0,Y3+.002,23.2],[14.24,Y3+.002,23.12],[14.24,Y3+.002,28.2],[14.0,Y3+.002,28.2],0x5d5a56)
 for(const line of [brink,deckside]){const l=line.map(([u,v])=>[u,v]);b.strip(l,Y3-.12,Y3+.012,0,0,0x3a3b3e)}
 // 植え枡。黒い側板と、放射状に板を並べた木の笠木。
 for(const pot of [oval,arc]){
  b.strip(closed(inset(pot,-.025)),Y3-.03,CAP-.03,0,0,0x2b2d30)
  const o=inset(pot,-.05),m=inset(pot,.3),n=pot.length
  for(let i=0;i<n;i++){const k=(i+1)%n,parts=fine?Math.max(1,Math.round(Math.hypot(o[k][0]-o[i][0],o[k][1]-o[i][1])/.32)):1
   for(let q=0;q<parts;q++){const f=q/parts,g=(q+1)/parts,at=(r,t)=>{const p=mix(r[i],r[k],t);return [p[0],CAP,p[1]]};b.quad(at(o,f),at(o,g),at(m,g),at(m,f),plank[Math.floor(dice(i*11+q)*7)])}
   b.quad([o[i][0],CAP-.035,o[i][1]],[o[k][0],CAP-.035,o[k][1]],[o[k][0],CAP,o[k][1]],[o[i][0],CAP,o[i][1]],0x8c7058)}
 }
 // 天窓。南が高い片流れの硝子と細い桟。まわりは縦格子の柵。
 const high=v=>Y3+.6+.3*(v-9.89)/4.85,lid=skylight.map(([u,v])=>[u,high(v),v])
 lid.forEach((p,i)=>{const q=lid[(i+1)%lid.length];b.quad([p[0],Y3,p[2]],[q[0],Y3,q[2]],q,p,0x4c5054);b.beam(p,q,.09,.07,0x73787c)})
 b.poly(skylight,[],0,0x5f7078,0,(u,v)=>[u,high(v)-.01,v])
 for(const u of [26.38,27.52,28.83,30.09,31.3]){const h=hits(skylight,u+.001);b.beam([u,high(h[0]),h[0]],[u,high(h[1]),h[1]],.06,.05,0x8a8f93)}
 b.beam([24.5,high(12.33),12.33],[33.17,high(12.33),12.33],.06,.05,0x8a8f93)
 const fence=closed(inset(skylight,-.38)),bar=fine?.13:.3
 for(const h of [SOIL-Y3+.08,1.45])b.pipe(fence.map(([u,v])=>[u,Y3+h,v]),.02,0x9a9fa2,0,fine?5:3)
 for(let i=1;i<fence.length;i++){const [p,q]=[fence[i-1],fence[i]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/bar));for(let k=0;k<n;k++){const u=p[0]+(q[0]-p[0])*k/n,v=p[1]+(q[1]-p[1])*k/n;b.rod([u,SOIL,v],[u,Y3+1.45,v],k?.0075:.02,0x9a9fa2,0,fine&&!k?6:3,k?.0075:.02,false)}}
 for(const [a,c,d,e] of hatches){b.slab(a+.05,c+.07,d-.06,e-.08,Y3,Y3+1.66,0x8d9296);b.slab(a,c+.02,d,e-.02,Y3+1.66,Y3+1.72,0x6d7276);for(let i=0;i<3;i++){const x=a+.16+i*(d-a-.2)/3;b.quad([x,Y3+.62,e-.075],[x+(d-a)/3-.16,Y3+.62,e-.075],[x+(d-a)/3-.16,Y3+1.52,e-.075],[x,Y3+1.52,e-.075],0x3f4a50)}}
 // 一段高い舞台。
 b.slab(pu,pv,qu,qv,Y3-.02,Y3+ph-.035,0x2b2d30)
 for(let u=pu-.03,n=0;u<qu+.02;u+=wide,n++)for(let k=0;k<4;k++){const w=Math.min(qu+.03,u+wide),l=(qv-pv+.06)/4,v=pv-.03+k*l;b.quad([u,Y3+ph,v],[w,Y3+ph,v],[w,Y3+ph,v+l],[u,Y3+ph,v+l],plank[Math.floor(dice(n*7+k+300)*7)])}
 b.strip([[pu-.03,pv-.03],[qu+.03,pv-.03],[qu+.03,qv+.03],[pu-.03,qv+.03],[pu-.03,pv-.03]],Y3+ph-.035,Y3+ph,0,0,0x8c7058)
 // 長い机
 const [a,c,d,e]=BENCH;b.slab(a,c,d,e,Y3+.7,Y3+.74,0xa88a6c);for(let i=0;i<5;i++){const v=c+.2+i*(e-c-.4)/4;for(const u of [a+.08,d-.08])b.box(u,Y3,v,.05,.7,.05,steel)}
}
