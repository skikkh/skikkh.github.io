// 飯田グループ×大阪公立大学共同出展館（W04）の西陣織の外皮。
// 元は波打つ丸い塊だった。大阪市の2025年の空中写真を館の楕円に沿って展開すると、12本の鋭い稜線が
// 外の裾から内側の楕円の縁へ、時計回りに約28度ずつ回り込むのが読める。稜線の角度と半径はその実測値。
// 稜線と輪郭の形は、リングの下の360度実写6地点（525〜530）から読んだ線に最小二乗で合わせた（C37）。北と西の稜線は、同じ断面を空中写真の角度に置いた推定。
import {part,registerPart} from './ext-c-one.js'
const RAD=Math.PI/180,C=[-169.4709,-334.2085],L=31.2905,S=17.7617,A=[.52903,-.848603],B=[.848603,.52903]
// 半径1.0を通る所の角度と、内側へ回り込む量の倍率
const ridge=[[51.4,.9],[75.93,.9],[103.19,.9],[130.95,1],[158.68,1],[190.84,1],[222,1.2],[255,1.05],[286,.95],[314,1.25],[347,1.3],[378.91,1.15]]
const Q=[0,.14,.29,.44,.59,.74,.88,1],turn=[-22.646,-16.813,-9.109,.574,10.67,16.255,26.06,33.592],far=[1.014,1.06,1.077,1.033,.903,.794,.618,0],high=[.98,3.57,6.951,10.346,12.377,12.409,10.158,10.05]
const deep=[1.25,1.52,1.72,2.009,1.973,1.652,.692,0],swell=[.101,.141,.057,0,0,.303,.215,.054]
// 稜線ごとの高さの増し分（割合）。リングの下の6地点から見える0〜5番と11番だけを測った。
const lift=[.024,.036,.014,.018,.001,-.016,0,0,0,0,0,-.053]
const outer=[[0,1.02],[20,1.05],[40,1.08],[60,1.12],[120,1.12],[140,1.08],[165,1.04],[285,1.035],[300,1.02],[345,1.005],[360,1.02]]
const inner=[[0,.365],[32,.40],[64,.45],[93,.47],[118,.45],[147,.42],[176,.39],[210,.37],[252,.36],[291,.35],[332,.34],[360,.365]]
const line=(t,x)=>{for(let i=1;i<t.length;i++)if(x<=t[i][0]){const [a,b]=t[i-1],[c,d]=t[i];return b+(d-b)*(x-a)/(c-a)}return t.at(-1)[1]}
// 等間隔でない節を通る、行き過ぎない3次補間
function through(v){
 const h=Q.map((q,i)=>i?q-Q[i-1]:0),d=v.map((y,i)=>i?(y-v[i-1])/h[i]:0),m=v.map((y,i)=>i===0?d[1]:i===v.length-1?d[i]:d[i]*d[i+1]<=0?0:2*d[i]*d[i+1]/(d[i]+d[i+1]))
 return q=>{let i=1;while(i<Q.length-1&&q>Q[i])i++;const t=(q-Q[i-1])/h[i],a=t*t*t,b=t*t;return (2*a-3*b+1)*v[i-1]+(a-2*b+t)*h[i]*m[i-1]+(3*b-2*a)*v[i]+(a-b)*h[i]*m[i]}
}
const fTurn=through(turn),fFar=through(far.map((v,i)=>i===7?.42:v)),fHigh=through(high),fDeep=through(deep),fSwell=through(swell)
const at=(t,r)=>[C[0]+r*(L*Math.cos(t*RAD)*A[0]+S*Math.sin(t*RAD)*B[0]),C[1]+r*(L*Math.cos(t*RAD)*A[1]+S*Math.sin(t*RAD)*B[1])]
// 館の軸に沿う座標へ。brocade.js の S と同じ原点と向き。
export const local=(x,z)=>[.8735437*(x+162.26)-.4867457*(z+333.41),.4867457*(x+162.26)+.8735437*(z+333.41)]
const world=(u,v)=>[-162.26+.8735437*u+.4867457*v,-333.41-.4867457*u+.8735437*v]
// 入口の前室は既存の位置と奥行きのまま使う。幅10.6m、高さ4.2mの開口の回り約2mだけ、外皮を前室の口の面へ寄せる（広く寄せると、入口の脇の稜線が消える）。
function gate(pos,uv){
 const len=Math.hypot(9.42,7.45),c=9.42/len,s=7.45/len,ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 for(let i=0;i<pos.length;i+=3){
  const [u,v]=local(pos[i],pos[i+2]),y=pos[i+1],dx=u-9.32,dz=v-8.62,x=c*dx-s*dz-.45*len,z=-s*dx-c*dz
  if(Math.abs(x)>14||y>8||Math.abs(z)>9)continue
  // 入口の両脇では、布の裾は1mの基壇の上でなく床まで届く（360度実写527）。一番下の点だけを床まで下ろし、柄も同じだけ延ばす。
  if(y<1.2){const down=.85*(1-ease(9,13,Math.abs(x)));pos[i+1]-=down;uv[i/3*2+1]-=down}
  if(Math.abs(x)>9)continue
  const k=(1-ease(5.5,7,Math.abs(x)))*(1-ease(4.4,5.4,y)),m=(.3-z)*k,[X,Z]=world(u-s*m,v-c*m);pos[i]=X;pos[i+2]=Z
 }
}
// 館内（hall-w04.js）の壁と天井板を必ず包むための、6度ごとの半径。館内の平面図から決まる外周で、天井は高さ8.8m。
const room=[0.824,0.832,0.844,0.861,0.881,0.904,0.928,0.947,0.96,0.96,0.943,0.933,0.938,0.95,0.95,0.95,0.95,0.95,0.938,0.917,0.901,0.902,0.927,0.96,0.96,0.952,0.94,0.924,0.907,0.893,0.884,0.881,0.88,0.88,0.874,0.866,0.856,0.849,0.848,0.85,0.85,0.846,0.843,0.846,0.85,0.854,0.86,0.866,0.87,0.873,0.877,0.88,0.88,0.88,0.866,0.848,0.83,0.821,0.82,0.821]
const ring=(a,t)=>{const u=((t%360)+360)%360/6,i=Math.floor(u)%60;return a[i]+(a[(i+1)%60]-a[i])*(u-Math.floor(u))}
function clear(pos){
 const ease=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 for(let i=0;i<pos.length;i+=3){
  const y=pos[i+1],dx=pos[i]-C[0],dz=pos[i+2]-C[1],a=(dx*A[0]+dz*A[1])/L,b=(dx*B[0]+dz*B[1])/S,r=Math.hypot(a,b);if(r<.52)continue
  const t=Math.atan2(b,a)/RAD,need=(ring(room,t)+.02)*(1-.5*ease(8.6,11.7,y))
  // 折れ目を作らない滑らかな最大値
  const d=r-need,k=.04,m=d>k?r:d<-k?need:need+(d+k)*(d+k)/(4*k)
  if(m>r){const g=(m/r-1)*ease(.54,.74,r);pos[i]+=dx*g;pos[i+2]+=dz*g}
 }
}
export function iidaCloth(rows=44,cols=22){
 const pos=[],uv=[],index=[],ends=ridge.map(v=>v[0])
 for(let k=0;k<12;k++){
  const [t0,g0]=ridge[k],[t1,g1]=k<11?ridge[k+1]:[ridge[0][0]+360,ridge[0][1]],first=pos.length/3
  for(let j=0;j<=rows;j++){
   const q=j/rows,turned=fTurn(q),a=t0+turned*(turned>0?g0:1),b=t1+turned*(turned>0?g1:1),lean=Math.min(1,q/.68),face=90*lean*lean*(3-2*lean)
   for(let i=0;i<=cols;i++){
    // 稜線のすぐ外側ほど細かく刻む
    const w=Math.pow(i/cols,1.25),t=a+(b-a)*w,mod=((t%360)+360)%360,near=q<.45?1:Math.max(0,1-(q-.45)/.55)
    const reach=1+(line(outer,mod)/1.06-1)*near,fade=Math.max(0,(q-.74)/.26),rim=line(inner,mod)
    let r=fFar(q)*reach;r+=(rim-.42)*fade*fade*(3-2*fade)
    const push=-fDeep(q)*5.1*w*Math.pow(1-w,1.45)+fSwell(q)*6.75*w*w*(1-w),c=Math.cos(face*RAD),s=Math.sin(face*RAD)
    const e=.02,p0=at(t-e,r),p1=at(t+e,r),l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),n=[-(p1[1]-p0[1])/l,(p1[0]-p0[0])/l],p=at(t,r)
    const o=(n[0]*(p[0]-C[0])+n[1]*(p[1]-C[1])>0)?1:-1
    pos.push(p[0]+o*n[0]*push*c,fHigh(q)*(1+(lift[k]*(1-w)+lift[(k+1)%12]*w)*Math.min(1,q/.5))+push*s,p[1]+o*n[1]*push*c)
   }
  }
  // 柄は帯ごとに、面の上の実際の長さ(m)で貼る。横は横の線に沿う長さ、縦は横の線に直角に測った長さ。
  // 稜線は斜めに上がるので、上へ1段進む間の横ずれも数える。数えないと花が斜めにつぶれる。
  const at3=(j,i)=>{const o=(first+j*(cols+1)+i)*3;return [pos[o],pos[o+1],pos[o+2]]},less=(p,q)=>p.map((v,n)=>v-q[n]),long=p=>Math.hypot(...p),rise=new Array(cols+1).fill(0)
  let slide=0
  for(let j=0;j<=rows;j++){
   const side=[0];for(let i=1;i<=cols;i++)side.push(side[i-1]+long(less(at3(j,i),at3(j,i-1))))
   if(j){let sum=0;for(let i=0;i<=cols;i++){
    const row=less(at3(j,Math.min(cols,i+1)),at3(j,Math.max(0,i-1))),l=long(row)||1,up=less(at3(j,i),at3(j-1,i)),along=(up[0]*row[0]+up[1]*row[1]+up[2]*row[2])/l
    sum+=along;rise[i]+=Math.sqrt(Math.max(0,long(up)**2-along**2))
   }slide+=sum/(cols+1)}
   const mean=rise.reduce((a,b)=>a+b)/(cols+1)
   for(let i=0;i<=cols;i++)uv.push(side[cols]/2-side[i]-slide-k*7.3,.35*rise[i]+.65*mean+k*2.9)
  }
  const W=cols+1;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const v=first+j*W+i;index.push(v,v+W,v+1,v+1,v+W,v+W+1)}
 }
 clear(pos);gate(pos,uv)
 return {pos,uv,index}
}
// 近景の外皮。稜線は12枚の帯の境で、法線をならさない。
export function iidaSurface(T,S,mat,attach){
 const d=iidaCloth(),g=new T.BufferGeometry(),p=[]
 for(let i=0;i<d.pos.length;i+=3){const [u,v]=local(d.pos[i],d.pos[i+2]);p.push(u,d.pos[i+1],v)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.setIndex(d.index)
 return attach(S,'西陣織　12本の稜線の外皮',g,mat)
}
registerPart('織物',`
      // 花柄は立体の升ごとに一輪置く。色は model/brocade.webp の花と地、平均の色に、画面で近くの布と同じ色に見えるよう緑と青を足した値。遠くで画素より小さくなったら平均の色へ寄せる。
      vec3 bloomAt=P/1.15,bloomId=floor(bloomAt),bloomIn=fract(bloomAt);
      vec3 bloomRnd=fract(sin(vec3(dot(bloomId,vec3(127.1,311.7,74.7)),dot(bloomId,vec3(269.5,183.3,246.1)),dot(bloomId,vec3(113.5,271.9,124.6))))*43758.5453);
      float bloomFar=length(bloomIn-.34-.32*bloomRnd),bloomPixel=max(fwidth(P.x)+fwidth(P.z),.01),bloomSoft=.05+.5*bloomPixel;
      float bloomSpot=1.-smoothstep(.40-bloomSoft,.40+bloomSoft,bloomFar);
      vec3 bloomTone=bloomRnd.z>.84?vec3(.36,.180,.260):bloomRnd.z>.64?vec3(.68,.240,.150):mix(vec3(.69,.290,.345),vec3(.80,.470,.545),bloomRnd.y*bloomRnd.y);
      base=mix(mix(vec3(.640,.165,.210),bloomTone,bloomSpot),vec3(.665,.230,.285),smoothstep(.45,1.2,bloomPixel));gloss=.12;`)
// 入口の両脇に残る元の塊の正面。新しい布の約15cm手前に立ち、床から黒いくさび形に見えていた。前室の口（幅10.6m）と庇の柱は残す。
const flank=(u,y,v)=>{const len=Math.hypot(9.42,7.45),c=9.42/len,s=7.45/len,dx=u-9.32,dz=v-8.62,x=c*dx-s*dz-.45*len,z=-s*dx-c*dz;return x>-10.9&&Math.abs(x)>5.3&&x<21&&z>-.97&&z<(x<0?3.2:14)&&y<5.6}
// 離れて見る軽い形。元の塊の面を外し、同じ曲面を粗く刻んで置く。
export function iidaFar(T,meshes,light){
 if(!meshes.length||meshes.some(m=>m.userData.iidaFar))return
 const gone=(x,y,z)=>{const dx=x-C[0],dz=z-C[1],r=Math.hypot((dx*A[0]+dz*A[1])/L,(dx*B[0]+dz*B[1])/S);return y>.2&&r<1.2&&(r>.52||y<9.4)&&!(r>.9&&y<4.6&&dx>9&&dz>-8)}
 // 元の丸い塊の天辺。白い楕円の屋根の縁から外へ盛り上がり、新しい布の上に桃色と白の破片で出ていた。屋根の板（高さ10.1mまで）と屋上の箱（半径の.46より内側）は残す。
 const lump=(a,b,c)=>{const v=[a,b,c].map(([x,y,z])=>{const dx=x-C[0],dz=z-C[1];return [Math.hypot((dx*A[0]+dz*A[1])/L,(dx*B[0]+dz*B[1])/S),y]});return v.every(([r,y])=>r<.72&&y>9.4)&&v.some(([r,y])=>r>.46&&y>10.2)}
 // 白い屋根の板は、布の内側の縁より外へ最大2mはみ出し、布の上に白い破片で出ていた。はみ出した縁だけを0.5m下げ、布の下へ入れる。
 const under=(x,y,z)=>{const dx=x-C[0],dz=z-C[1],a=(dx*A[0]+dz*A[1])/L,b=(dx*B[0]+dz*B[1])/S,r=Math.hypot(a,b);return Math.abs(y-10.05)<.09&&r<.6&&r>line(inner,(Math.atan2(b,a)/RAD+360)%360)+.02}
 // 写真面の担当が先に重ねた無地の面（名前が U02 で始まる）も、元の塊の形を写しているので同じに扱う。
 const over=[];for(const m of meshes)m.traverse(o=>{if(o!==m&&/^U02 /.test(o.name)&&o.geometry?.index)over.push([o,m.position])})
 for(const [m,o]of meshes.map(m=>[m,m.position]).concat(over)){
  const at=m.geometry.attributes.position,hit=[]
  for(let i=0;i<at.count;i++)if(under(at.getX(i)+o.x,at.getY(i)+o.y,at.getZ(i)+o.z))hit.push(i)
  if(hit.length){const g=m.geometry.clone();for(const i of hit)g.attributes.position.setY(i,at.getY(i)-.5);m.geometry=g}
  const p=m.geometry.attributes.position,ix=m.geometry.index;if(!ix)continue
  const keep=[],where=i=>[p.getX(i)+o.x,p.getY(i)+o.y,p.getZ(i)+o.z],ok=i=>gone(...where(i)),beside=i=>{const [x,y,z]=where(i),[u,v]=local(x,z);return flank(u,y,v)};let n=0
  for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);if(ok(a)&&ok(b)&&ok(c)||beside(a)&&beside(b)&&beside(c)||lump(where(a),where(b),where(c)))n++;else keep.push(a,b,c)}
  if(!n)continue
  const g=m.geometry.clone();g.setIndex(keep);m.geometry=g
 }
 const d=iidaCloth(20,10),g=new T.BufferGeometry(),host=meshes[0];g.setAttribute('position',new T.Float32BufferAttribute(d.pos,3));g.setIndex(d.index);g.computeVertexNormals()
 const mat=part(light.material(5,null,[.67,.19,.19]),'織物')
 const m=new T.Mesh(g,mat);m.name='飯田グループ館の外皮（遠景）';m.position.copy(host.position).negate();host.add(m)
 // 布の下の淡い帯。無いと、離れたとき布が地面から浮いて見える。
 const low=skirt(iidaCloth(1,10),11,(x,z)=>[x,z]),h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(low.p,3));h.setAttribute('normal',new T.Float32BufferAttribute(low.n,3));h.setIndex(low.index)
 const band=new T.Mesh(h,light.material(5,null,[.600,.590,.565]));band.name='飯田グループ館の裾（遠景）';band.position.copy(m.position);host.add(band);host.userData.iidaFar=true
}
// 布の裾から地面までの帯。at は会場の座標から描く側の座標への変換。
function skirt(d,W,at){
 const p=[],n=[],index=[],mid=at(...C)
 // 外皮の一番下の線をそのまま下へ延ばす
 for(let k=0;k<12;k++)for(let i=0;i<W;i++){
  const v=(k*2*W+i)*3,u=(k*2*W+Math.min(W-1,i+1))*3,w=(k*2*W+Math.max(0,i-1))*3,[x,z]=at(d.pos[v],d.pos[v+2]),[a,b]=at(d.pos[u],d.pos[u+2]),[e,f]=at(d.pos[w],d.pos[w+2]),l=Math.hypot(a-e,b-f)||1,o=p.length/3,side=(b-f)*(x-mid[0])-(a-e)*(z-mid[1])>0?1:-1
  for(const y of [-.05,1.03]){p.push(x,y,z);n.push(side*(b-f)/l,0,-side*(a-e)/l)}
  const t=(Math.atan2(((d.pos[v]-C[0])*B[0]+(d.pos[v+2]-C[1])*B[1])/S,((d.pos[v]-C[0])*A[0]+(d.pos[v+2]-C[1])*A[1])/L)/RAD+360)%360
  if(i&&!(t>60&&t<77))index.push(...(side>0?[o-2,o-1,o,o,o-1,o+1]:[o-2,o,o-1,o,o+1,o-1]))
 }
 return {p,n,index}
}
// 元の庇の柱（館の軸の座標）。実物に無い列なので、面を外して ext-c-iida-front.js の位置に立て直す。
const oldPosts=[[6.225,15.445],[10.10,18.209],[14.345,20.195],[18.878,21.368]]
// 裾の低い基壇。元の基壇は丸い塊の裾に合わせてあり、新しい裾とずれるので外す。
export function iidaBase(T,S,attach,mat){
 const [mm,ix]=S.surfaces.shell,keep=[]
 const far=k=>{const u=mm[k*3]*.001,v=mm[k*3+2]*.001,[x,z]=world(u,v),dx=x-C[0],dz=z-C[1],a=(dx*A[0]+dz*A[1])/L,b=(dx*B[0]+dz*B[1])/S;return [(Math.atan2(b,a)/RAD+360)%360,Math.hypot(a,b),mm[k*3+1]*.001]}
 function drop(k){const [t,r,y]=far(k);return r>.8&&r<1.2&&y<5.5&&(t<60||t>77)&&!(t>290&&t<308)}
 const beside=k=>flank(mm[k*3]*.001,mm[k*3+1]*.001,mm[k*3+2]*.001)
 const post=k=>oldPosts.some(([u,v])=>Math.hypot(mm[k*3]*.001-u,mm[k*3+2]*.001-v)<.42)
 for(let i=0;i<ix.length;i+=3)if(!(post(ix[i])&&post(ix[i+1])&&post(ix[i+2]))&&!(drop(ix[i])&&drop(ix[i+1])&&drop(ix[i+2]))&&!(beside(ix[i])&&beside(ix[i+1])&&beside(ix[i+2])))keep.push(ix[i],ix[i+1],ix[i+2])
 S.surfaces={...S.surfaces,shell:[mm,keep]}
 const {p,n,index}=skirt(iidaCloth(1,22),23,local)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(index)
 attach(S,'外皮の裾の見切り',g,mat)
}
