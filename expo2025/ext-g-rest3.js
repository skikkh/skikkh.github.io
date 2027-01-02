// 休憩所3（19-1）の展望台の下。布の日よけ、布を張る柱、木の卓と二人掛け、白い置き座、床の白い印。区域G。
// 位置は ext-g-rest3-plan.js。布は1枚の網にまとめ、描画は布と柱と座と印で1回、卓1回、腰掛け1回。
import * as T from './lib/three.module.min.js'
import {tableParts} from './ext-common-p-table.js'
import {posts,desks,stools,rocks} from './ext-g-rest3-plan.js'

const steel=[.63,.64,.65],red=[.60,.17,.09],cream=[.74,.725,.69],amber=[.80,.47,.17],stone=[.87,.87,.875],white=[.80,.81,.80],frame=[.76,.77,.78],pane=[.33,.55,.745]
// 展望台の柱に付く布の角 [X,Z]。A 薄紫の西、B 銀、C 黒、E 薄紫の東
const A=[70.35,-71.98],B=[77.01,-68.66],C=[72.58,-66.04],E=[82.52,-70.87]
const at=(p,y)=>[p[0],y,p[1]],tip=i=>at(posts[i],posts[i][3]-.08)
// 角の順。[角の列, 色]。橙はEとCが高く、手前の柱が低いねじれた四角
const sails=[
 [[tip(0),at(E,4.38),at(B,4.44)],cream],
 [[tip(4),at(E,4.36),tip(0)],cream],
 [[at(E,4.30),tip(1),tip(2),at(C,4.62)],amber],
 [[at(C,4.32),tip(2),at(A,4.50)],cream]]

export function restCourt(scene,light){
 const P=[],N=[],K=[],J=[]
 const put=(p,n,c)=>{P.push(...p);N.push(...n);K.push(...c);return P.length/3-1}
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],unit=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)}
 const poly=(ps,c)=>{const n=unit(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0]))),k=ps.map(p=>put(p,n,c));for(let i=2;i<k.length;i++)J.push(k[0],k[i-1],k[i])}
 // 丸い柱か綱。a→b
 const rod=(a,b,r,c,n=12,cap=false)=>{
   const d=unit(sub(b,a)),u=unit(Math.abs(d[1])>.9?cross(d,[1,0,0]):cross(d,[0,1,0])),v=cross(d,u),rows=[a,b].map(p=>Array.from({length:n+1},(_,i)=>{
     const t=i/n*2*Math.PI,q=u.map((e,j)=>e*Math.cos(t)+v[j]*Math.sin(t));return put(p.map((e,j)=>e+q[j]*r),q,c)}))
   for(let i=0;i<n;i++)J.push(rows[0][i],rows[0][i+1],rows[1][i+1],rows[0][i],rows[1][i+1],rows[1][i])
   if(cap)poly(Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI;return b.map((e,j)=>e+(u[j]*Math.cos(t)+v[j]*Math.sin(t))*r)}),c)
 }
 for(const [x,z,r,h,k]of posts){
   rod([x,.01,z],[x,h,z],r,k?red:steel,20,true)
   rod([x,.012,z],[x,.03,z],r+.05,k?red:steel,20,true)
   // 柱の先の丸環
   for(const s of [-1,1])rod([x+s*.05,h,z],[x+s*.05,h+.07,z],.009,steel,6)
   rod([x-.05,h+.07,z],[x+.05,h+.07,z],.009,steel,6)
 }
 // 布。日が透けるので、下から見える面は少し明るい。縁は内へ弧を描き、角から金具と綱で柱へ張る
 const sheet=(corner,colour)=>{
   const n=corner.length,mid=[0,1,2].map(i=>corner.reduce((s,p)=>s+p[i],0)/n)
   const horn=corner.map(p=>{const d=sub(mid,p),l=Math.hypot(...d);return mix(p,mid,Math.min(.6/l,.2))})
   corner.forEach((p,i)=>rod(p,horn[i],.011,steel,6))
   const edge=(i,t)=>{const a=horn[i],b=horn[(i+1)%n],p=mix(a,b,t),l=Math.hypot(b[0]-a[0],b[2]-a[2]),d=[mid[0]-(a[0]+b[0])/2,0,mid[2]-(a[2]+b[2])/2],m=Math.hypot(...d)||1,g=Math.min(.10*l,.45*m)*4*t*(1-t);return p.map((v,j)=>v+d[j]/m*g)}
   const M=14,rows=[]
   if(n===4){ // 向かい合う縁の間を補間した、ねじれた面
     for(let j=0;j<=M;j++){const v=j/M,row=[];for(let i=0;i<=M;i++){
       const u=i/M,a=edge(0,u),b=edge(2,1-u),c=edge(3,1-v),d=edge(1,v),f=[0,1,2].map(k=>(1-v)*a[k]+v*b[k]+(1-u)*c[k]+u*d[k]-((1-u)*(1-v)*horn[0][k]+u*(1-v)*horn[1][k]+u*v*horn[2][k]+(1-u)*v*horn[3][k]));row.push(f)}rows.push(row)}
   }else for(let j=0;j<=M;j++){const v=j/M,row=[] // 三角。頂点2から向かいの縁へ
     for(let i=0;i<=M;i++){const u=i/M,a=edge(0,u),l=edge(2,1-v),r=edge(1,v),base=mix(horn[0],horn[1],u),w=1-v
       const straight=mix(mix(horn[0],horn[2],v),mix(horn[1],horn[2],v),u),side=[0,1,2].map(k=>(1-u)*(l[k]-mix(horn[0],horn[2],v)[k])+u*(r[k]-mix(horn[1],horn[2],v)[k]))
       row.push(straight.map((s,k)=>s+side[k]+(a[k]-base[k])*w))}
     rows.push(row)}
   const w=M+1,norm=(j,i)=>{const p=rows[Math.min(M,j+1)][i],q=rows[Math.max(0,j-1)][i],r=rows[j][Math.min(M,i+1)],s=rows[j][Math.max(0,i-1)];let k=cross(sub(p,q),sub(r,s));if(Math.hypot(...k)<1e-9)k=[0,1,0];k=unit(k);return k[1]<0?k.map(e=>-e):k}
   for(const side of [1,-1]){const o=P.length/3
     for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){const k=norm(j,i),rim=i===0||i===M||j===0||j===M&&n===4;put(rows[j][i].map((e,q)=>e+k[q]*.004*side),k.map(e=>e*side),colour.map(e=>e*(rim?.92:1)*(side<0?1.42:1)))}
     const up=cross(sub(rows[1][0],rows[0][0]),sub(rows[0][1],rows[0][0]))[1]>0
     for(let j=0;j<M;j++)for(let i=0;i<M;i++){const a=o+j*w+i,b=a+1,c=a+w,d=c+1;(up===side>0)?J.push(a,c,b,b,c,d):J.push(a,b,c,b,d,c)}
   }
 }
 for(const [corner,colour]of sails)sheet(corner,colour)
 // 白い置き座。角を落とした不ぞろいな塊
 for(const [i,[x,z,a,l]]of rocks.entries()){
   const c=Math.cos(a),s=Math.sin(a),r=k=>{const v=Math.sin((i+1)*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
   const ring=(q,y,o)=>[[-1,-.55],[-.62,-1],[.55,-1],[1,-.45],[1,.5],[.6,1],[-.5,1],[-1,.45]].map(([u,v],k)=>{const p=u*l*.5*q*(.94+.12*r(k)),t=v*.28*q*(.92+.16*r(k+9));return [x+p*c-t*s,y+o*(r(k+20)-.5),z+p*s+t*c]})
   const R=[ring(.93,.012,0),ring(1,.17,.09),ring(.86,.40,.05)]
   for(let j=0;j<2;j++)for(let k=0;k<8;k++){const m=(k+1)%8;poly([R[j][k],R[j+1][k],R[j+1][m]],stone);poly([R[j][k],R[j+1][m],R[j][m]],stone)}
   const top=[x,.42,z];for(let k=0;k<8;k++)poly([R[2][k],top,R[2][(k+1)%8]],stone)
 }
 marks((ps,y,ink)=>{const q=ps.map(([x,z])=>[x,y,z]);const n=cross(sub(q[1],q[0]),sub(q[2],q[0]));poly(n[1]<0?q.reverse():q,ink)})
 awning(poly,rod)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(J)
 const m=new T.Mesh(g,light.material(17,null,[1,1,1],true));m.name='休憩所3の布と柱と床の印';scene.add(m);let left=!oldSlab(scene)
 // 測量の板が後から読まれた時は、最初に描く時に外す
 m.onBeforeRender=()=>{if(left)left=!oldSlab(scene)}
 tableParts(scene,light,'desk',desks.map(([x,z,a])=>[x,.011,z,a]),'休憩所3・木の卓')
 tableParts(scene,light,'stool',stools.map(([x,z,a])=>[x,.011,z,a]),'休憩所3・合板の二人掛け')
}

// 救護所の西の半円の庇。青い透ける波板、白い丸い骨組み。外形と柱は測量の板（組210）のまま
const rim=[[73.67,-56.79],[73.14,-57.21],[72.70,-57.71],[72.35,-58.28],[72.11,-58.91],[71.99,-59.56],[71.98,-60.24],[72.09,-60.89],[72.32,-61.52],[72.66,-62.10],[73.10,-62.61],[73.62,-63.03],[74.21,-63.36],[74.84,-63.57],[75.50,-63.66],[76.17,-63.64]]
function awning(poly,rod){
 const first=rim[0],last=rim.at(-1),L=Math.hypot(last[0]-first[0],last[1]-first[1]),d=[(last[0]-first[0])/L,(last[1]-first[1])/L],w=[d[1],-d[0]]
 const local=rim.map(([x,z])=>[(x-first[0])*d[0]+(z-first[1])*d[1],(x-first[0])*w[0]+(z-first[1])*w[1]])
 const sign=local[7][1]<0?-1:1,wide=s=>{let i=1;while(i<local.length-1&&local[i][0]<s)i++;const [a,b]=[local[i-1],local[i]],t=Math.min(1,Math.max(0,(s-a[0])/(b[0]-a[0]||1)));return Math.max(0,(a[1]+(b[1]-a[1])*t)*sign)}
 // 曲線の両端は直線の端より外へふくらむので、範囲は輪郭の最小と最大から取る
 const lo=Math.min(...local.map(p=>p[0])),hi=Math.max(...local.map(p=>p[0])),at=(s,t,y)=>[first[0]+d[0]*s+w[0]*t*sign,y,first[1]+d[1]*s+w[1]*t*sign]
 const n=Math.round((hi-lo)/.16)*2,pitch=(hi-lo)/n
 for(let i=0;i<n;i++){const a=lo+i*pitch,b=a+pitch,ya=3.165+(i%2?.02:0),yb=3.165+(i%2?0:.02),ta=wide(a)+.06,tb=wide(b)+.06
  const q=[at(a,-.03,ya),at(b,-.03,yb),at(b,tb,yb),at(a,ta,ya)],up=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0])<0
  poly(up?q:[...q].reverse(),pane);poly((up?[...q].reverse():q).map(p=>[p[0],p[1]-.004,p[2]]),pane.map(v=>v*1.12))}
 const ring=[...rim,first];for(let i=1;i<ring.length;i++)rod([ring[i-1][0],3.10,ring[i-1][1]],[ring[i][0],3.10,ring[i][1]],.05,frame,8)
 for(let k=1;k<8;k++){const s=lo+(hi-lo)*k/8;rod(at(s,0,3.12),at(s,wide(s),3.12),.028,frame,6)}
 for(const t of [1.15,2.3]){const on=Array.from({length:60},(_,i)=>lo+(hi-lo)*i/59).filter(s=>wide(s)>=t);rod(at(on[0],t,3.075),at(on.at(-1),t,3.075),.028,frame,6)}
}
// 測量の時の厚い板を外す。離れて見る形（組19）にも同じ板がある
function oldSlab(scene){
 let n=0;scene.traverse(m=>{const k=m.userData.group,I=m.geometry?.index
  if(!m.isMesh||!I||k!==210&&!(k===19&&m.userData.label==='2-0-0'))return
  const p=m.geometry.attributes.position,on=i=>p.getX(i)>71.9&&p.getX(i)<76.4&&p.getZ(i)>-63.85&&p.getZ(i)<-56.7&&p.getY(i)>2.88&&p.getY(i)<3.17
  for(let i=0;i<I.count;i+=3)if(on(I.getX(i))&&on(I.getX(i+1))&&on(I.getX(i+2))&&I.getX(i)!==I.getX(i+1)){I.setX(i+1,I.getX(i));I.setX(i+2,I.getX(i));n++}
  I.needsUpdate=true})
 return n
}

// 床の白い印。FOREST と AVENUE は1つの円弧（中心と半径は平面図の6点から、残差12cm以内）、FIRST-AID は枝分かれの曲線
const centre=[77.3,-82.44],radius=10.77,tall=.90,pen=.105,lift=.019
// 字は縦横の線。u は字幅の-.5〜.5、v は上が-.5
const font={
 F:[[[-.5,.5],[-.5,-.5],[.5,-.5]],[[-.5,-.02],[.38,-.02]]],E:[[[.5,-.5],[-.5,-.5],[-.5,.5],[.5,.5]],[[-.5,-.02],[.38,-.02]]],
 O:[[[-.5,-.3],[-.28,-.5],[.28,-.5],[.5,-.3],[.5,.3],[.28,.5],[-.28,.5],[-.5,.3],[-.5,-.3]]],
 R:[[[-.5,.5],[-.5,-.5],[.25,-.5],[.5,-.36],[.5,-.12],[.25,.02],[-.5,.02]],[[.05,.02],[.5,.5]]],
 S:[[[.5,-.28],[.28,-.5],[-.28,-.5],[-.5,-.34],[-.5,-.16],[-.3,-.02],[.3,.03],[.5,.17],[.5,.35],[.28,.5],[-.28,.5],[-.5,.28]]],
 T:[[[-.5,-.5],[.5,-.5]],[[0,-.5],[0,.5]]],A:[[[-.5,.5],[0,-.5],[.5,.5]],[[-.33,.17],[.33,.17]]],V:[[[-.5,-.5],[0,.5],[.5,-.5]]],
 N:[[[-.5,.5],[-.5,-.5],[.5,.5],[.5,-.5]]],U:[[[-.5,-.5],[-.5,.3],[-.28,.5],[.28,.5],[.5,.3],[.5,-.5]]],I:[[[0,-.5],[0,.5]]],
 D:[[[-.5,.5],[-.5,-.5],[.2,-.5],[.5,-.25],[.5,.25],[.2,.5],[-.5,.5]]],'-':[[[-.5,0],[.5,0]]]}
function marks(tile){
 let ink=white
 const flat=ps=>tile(ps,lift,ink)
 // 読む向き(tx,tz)、字の上は左手側(tz,-tx)
 const glyph=(ch,[x,z],[tx,tz],w)=>{
   const W=w-pen,H=tall-pen,q=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v]
   for(const path of font[ch])for(let i=1;i<path.length;i++){
     const [a,b]=[path[i-1],path[i]].map(([u,v])=>[u*W,v*H]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l*pen/2,(b[1]-a[1])/l*pen/2]
     const A=[a[0]-e[0],a[1]-e[1]],B=[b[0]+e[0],b[1]+e[1]]
     flat([q(A[0]-e[1],A[1]+e[0]),q(A[0]+e[1],A[1]-e[0]),q(B[0]+e[1],B[1]-e[0]),q(B[0]-e[1],B[1]+e[0])])
   }
 }
 // 円弧の上。角度は南から東へ
 const arc=(deg,r=radius)=>{const t=deg*Math.PI/180;return [centre[0]+r*Math.sin(t),centre[1]+r*Math.cos(t)]},along=deg=>{const t=deg*Math.PI/180;return [Math.cos(t),-Math.sin(t)]}
 ;[...'FOREST'].forEach((c,i)=>glyph(c,arc(-29.8+3.22*i),along(-29.8+3.22*i),.46))
 ;[...'AVENUE'].forEach((c,i)=>glyph(c,arc(23.4+3.42*i),along(23.4+3.42*i),.48))
 // 二本の帯。幅35cm、すき間20cm（同じ床の青緑の帯の寸法）
 const bands=(at,from,to,n)=>{for(let i=0;i<n;i++){const p=from+(to-from)*i/n,q=from+(to-from)*(i+1)/n;for(const [a,b]of [[-.452,-.098],[.098,.452]])flat([at(p,a),at(p,b),at(q,b),at(q,a)])}}
 const ring=(d,o)=>arc(d,radius+o)
 bands(ring,-10.6,20.6,14);bands(ring,-35.6,-32.2,2);bands(ring,43,50.4,4)
 const head=(base,[tx,tz],l=.84,w=.73)=>{const n=[-tz,tx];flat([[base[0]+n[0]*w,base[1]+n[1]*w],[base[0]-n[0]*w,base[1]-n[1]*w],[base[0]+tx*l,base[1]+tz*l]])}
 head(arc(-35.6),along(-35.6).map(v=>-v));head(arc(50.4),along(50.4))
 // FIRST-AID の筋。平面図の点を滑らかにつなぐ
 const trail=spine=>{
  const cum=[0];for(let i=1;i<spine.length;i++)cum.push(cum[i-1]+Math.hypot(spine[i][0]-spine[i-1][0],spine[i][1]-spine[i-1][1]))
  const on=s=>{let i=1;while(i<spine.length-1&&cum[i]<s)i++;const t=(s-cum[i-1])/(cum[i]-cum[i-1]),g=k=>{const a=spine[Math.max(0,k-1)],b=spine[Math.min(spine.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]},u=g(i-1),v=g(i),d=[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t],l=Math.hypot(...d);return [[0,1].map(k=>spine[i-1][k]+(spine[i][k]-spine[i-1][k])*t),[d[0]/l,d[1]/l]]}
  return {on,end:cum.at(-1),by:(s,o)=>{const [p,t]=on(s);return [p[0]-t[1]*o,p[1]+t[0]*o]}}
 }
 const {on,by,end}=trail([[78.05,-71.45],[78.65,-70.82],[79.3,-70.2],[79.9,-69.55],[80.5,-68.72],[81.02,-67.9],[81.42,-67.1],[81.76,-66.3],[82.0,-65.5],[82.1,-64.7],[82.12,-63.85]])
 bands(by,.55,1.85,4)
 const start=2.32,step=.575;[...'FIRST-AID'].forEach((c,i)=>{const [p,t]=on(start+step*i);glyph(c,p,t,c==='-'?.34:.44)})
 bands(by,7.2,end,4);const [p,t]=on(end);head(p,t,.76,.71)
 // REST ROOMS の終わりから FOOD の頭へ続く赤い帯。色は既存の REST ROOMS と同じ 0xb4624b
 const red=trail([[74.72,-70.78],[75.3,-70.8],[75.85,-70.68],[76.38,-70.44],[76.82,-70.1],[77.2,-69.68],[77.48,-69.2],[77.68,-68.6]])
 ink=[.706,.384,.294];bands(red.by,.08,red.end,10)
}
