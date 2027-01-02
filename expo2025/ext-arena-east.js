// EXPOアリーナの東の門と、その南側の芝の土手。3Dでは土手と柄入りの塀が抜けて平らな芝と崩れた土の塊になり、門は灰色の箱だった。
// 平面は大阪市の2025年の空中写真（1画素約0.4m）、立面は協会の360度実写 334-2・3、341-1・2、340-1、297-3、298-2・3、299-3、300-3、314-1。
// 土手の高さは、334・341で塀の足元が目の高さとほぼ並ぶことと、北側の土手（arena-back-plan.js の測点）との比較から。誤差は0.2m前後。
// 門の扉は、開場時間の動画（2025年8月末）では二つの通路とも開いている。開いた扉の向きは推定。
import * as T from './lib/three.module.min.js'
import {random} from './measured-canopy.js'
import {local,arenaBackLevel as northLevel} from './arena-back-plan.js'
import {sheetAreas} from './arena-back-print.js'
import {frontArea} from './arena-west-print.js'
import {drape,gateRail,lace,skirt,skirtTop} from './ext-arena-cover.js'
const {hypot,atan2,sin,cos,min,max,abs,PI}=Math
// arena-back-plan.js と互いに読み合うため、軸の長さは値で置く。
const K=hypot(.8328,.5535),kitAt=(x,y,z)=>{const [u,v]=local(x,z);return [u/K,y,v/K]}
// 土手と、その外の線。どれも北から南への折れ線。
const C=[-752.03,-401.9]
const inner=[[-701.6,-418],[-700.7,-412.8],[-699.9,-405.8],[-699.9,-396],[-700.7,-389.7],[-702.35,-382.5],[-704.6,-376.5]]
const crest=[[-684.9,-421],[-685.5,-414.2],[-685.85,-405.1],[-687,-397.4],[-689,-389.7],[-691.45,-384.8],[-693.3,-382.5],[-696.6,-377.5]]
const edge=[[-680.7,-422],[-680.45,-419.4],[-680.4,-414.2],[-680.5,-408.6],[-681,-402.3],[-682,-396.7],[-683.6,-391.1],[-685.8,-385.5],[-688.35,-380.25],[-690.8,-375.6],[-692.5,-372.5]]
export const rail=[[-677.8,-421.5],[-677.7,-414.2],[-677.85,-407.9],[-678.55,-401.6],[-679.7,-396],[-681.5,-390.4],[-683.8,-385.15],[-686.6,-379.9],[-690,-374.8]]
export const verge=[[-676,-422.5],[-675.5,-417],[-675.6,-410],[-676.2,-403],[-677.5,-396.7],[-679.5,-390.4],[-681.7,-385.5],[-684.5,-380.6],[-689.05,-374.2]]
const polar=p=>p.map(([x,z])=>[atan2(z-C[1],x-C[0]),hypot(x-C[0],z-C[1])])
const reach=(q,a)=>{let i=1;while(i<q.length-1&&a>q[i][0])i++;const [b,r]=q[i-1],[c,s]=q[i];return r+(s-r)*(a-b)/(c-b)}
const I=polar(inner),F=polar(crest),O=polar(edge),R=polar(rail),V=polar(verge)
// 門の前の舗装と、南の舗装に接する縁。正が芝の側。
const side=([x,z],[X,Z],s)=>{const l=hypot(X-x,Z-z);return (a,b)=>s*((X-x)*(b-z)-(Z-z)*(a-x))/l}
const north=side([-700.7,-412.8],[-680.65,-419.8],1),south=side([-702.35,-382.5],[-690.9,-375.1],-1)
// f=0 内側の園路、1 塀、2 外側の壁。
const spot=(f,a)=>{const i=reach(I,a),c=reach(F,a),r=f<1?i+(c-i)*f:c+(reach(O,a)-c)*(f-1);return [C[0]+r*cos(a),C[1]+r*sin(a)]}
// 塀の外は、外の縁の3m手前から北側の土手と同じ勾配で裾へ下りる（298-3・299-3）。
const span2=a=>reach(O,a)-reach(F,a),fall=3,knee=a=>2-fall/span2(a)
const rise=(f,a)=>f<1?18.4*f*(.0407+.00266*18.4*f):1.6494+(min(f,knee(a))-1)*.14-max(0,f-knee(a))*span2(a)*.567
const steepN=.46,steepS=.351
const lift=(f,x,z)=>max(0,min(rise(f,atan2(z-C[1],x-C[0])),north(x,z)*steepN,south(x,z)*steepS))
const solve=(fn,a,b)=>{const s=fn(a)>0;for(let i=0;i<34;i++){const m=(a+b)/2;if(fn(m)>0===s)a=m;else b=m}return (a+b)/2}
const A0=-.42,A1=.62,mid=.05
function levelAt(x,z){
  const a=atan2(z-C[1],x-C[0]),r=hypot(x-C[0],z-C[1]);if(a<A0||a>A1)return
  const i=reach(I,a),c=reach(F,a),o=reach(O,a);if(r<i||r>o||north(x,z)<0||south(x,z)<0)return
  return lift(r<c?(r-i)/(c-i):1+(r-c)/(o-c),x,z)
}
export function eastBankLevel(x,z){return x< -704||x> -679||z< -421||z> -374?undefined:levelAt(x,z)}
// 柄入りの幕11枚。北の端から3m間隔。
const panels=[]
{
  const pts=[];for(let a=A0;a<A1;a+=.002)pts.push(spot(1,a))
  let k=pts.findIndex(([x,z])=>north(x,z)>3.58),p=pts[k];panels.push(p)
  for(;k<pts.length&&panels.length<12;k++)if(hypot(pts[k][0]-p[0],pts[k][1]-p[1])>=3)panels.push(p=pts[k])
}
const grass=[.48,.55,.245].reduce((n,v)=>n<<8|Math.round(v*255),0)
const frame=0x25272b,wire=0x17191c,pipe=0x9ea5ad,white=0xe9e9e8,black=0x1f2124,wood=0xa8784f,hollow=0x3a2419,PITCH=.0985,shade=0x7d5638,weight=0x9c2f2b
const span=([x,z],[X,Z])=>{const w=hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w;return {w,at:(s,h,d=0)=>kitAt(x+u*s-v*d,h,z+v*s+u*d)}}
function cloth(kit,at,a,b,low,top,d,area){
  const q=[at(a,low,d),at(b,low,d),at(b,top,d),at(a,top,d)]
  if(!area)return kit.quad('paint',...q,white)
  const [x,z,X,Z]=area;kit.quad('print',...q,0xffffff,[[x,Z],[X,Z],[X,z],[x,z]])
}
function bank(kit,near){
  const fs=[0,.06,.13,.2,.28,.36,.44,.52,.6,.68,.76,.84,.92,1,1.5,2,2.25,2.5,2.75,3],slopeN=[],top=[],slopeS=[]
  // 1〜2は塀から肩、2〜3は肩から裾。
  for(const g of fs){
    const F2=a=>g<=1?g:g<=2?1+(knee(a)-1)*(g-1):knee(a)+(2-knee(a))*(g-2)
    const at=a=>spot(F2(a),a),dn=a=>north(...at(a)),ds=a=>south(...at(a))
    const a0=solve(dn,A0,mid),a1=solve(ds,mid,A1)
    const k0=solve(a=>dn(a)*steepN-rise(F2(a),a),a0,mid),k1=solve(a=>ds(a)*steepS-rise(F2(a),a),mid,a1)
    const run=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const c=a+(b-a)*i/n,[x,z]=at(c);return kitAt(x,lift(F2(c),x,z)+.014,z)})
    slopeN.push(run(a0,k0,6));top.push(run(k0,k1,near?30:18));slopeS.push(run(k1,a1,6))
  }
  for(const s of [slopeN,top,slopeS])kit.sheet('turf',s,grass)
  const rim=[...slopeN.at(-1),...top.at(-1).slice(1),...slopeS.at(-1).slice(1)]
  kit.sheet('turf',[rim,rim.map(([x,,z])=>[x,-.02,z])],grass)
  // 壁の外の明るいコンクリートの帯。
  const a0=R[0][0],a1=R.at(-1)[0],n=30,row=q=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n,r=reach(q,a);return kitAt(C[0]+r*cos(a),.03,C[1]+r*sin(a))})
  kit.sheet('concrete',[row(O),row(R)],0xb2b5b9)
}
function screen(kit,near){
  const foot=p=>levelAt(...p)??1.65,high=2.02
  panels.forEach((p,i)=>{
    const b=foot(p),q=panels[i+1]
    kit.pipe('paint',kitAt(p[0],b-.05,p[1]),kitAt(p[0],b+high+.03,p[1]),.03,frame,near?8:5)
    if(near){
      const l=hypot(p[0]-C[0],p[1]-C[1]),x=p[0]+(p[0]-C[0])/l*1.28,z=p[1]+(p[1]-C[1])/l*1.28
      kit.pipe('paint',kitAt(p[0],b+high-.06,p[1]),kitAt(x,(levelAt(x,z)??1.6)+.02,z),.014,frame,5)
    }
    if(!q)return
    const {at,w}=span(p,q),y=(b+foot(q))/2
    cloth(kit,at,.04,w-.04,y+.055,y+high,.006,sheetAreas.panel);cloth(kit,at,w-.04,.04,y+.055,y+high,-.006,sheetAreas.panel)
    kit.pipe('paint',at(0,y+high+.012),at(w,y+high+.012),.014,frame,5);kit.pipe('paint',at(0,y+.035),at(w,y+.035),.021,frame,5)
    if(near)for(const s of [.05,w-.05])for(let j=0;j<6;j++){const h=y+.2+j*.335,c=at(s,h);kit.box('paint',c[0]-.014,c[0]+.014,h-.012,h+.012,c[2]-.014,c[2]+.014,frame)}
  })
}
function meshRail(kit,near){
  const line=[];let left=0
  for(let i=1;i<rail.length;i++){
    const [a,b]=[rail[i-1],rail[i]],l=hypot(b[0]-a[0],b[1]-a[1])
    for(;left<l;left+=1.985)line.push([a[0]+(b[0]-a[0])*left/l,a[1]+(b[1]-a[1])*left/l]);left-=l
  }
  line.forEach((p,i)=>{
    kit.pipe('paint',kitAt(p[0],-.02,p[1]),kitAt(p[0],1.22,p[1]),.03,wire,near?8:5)
    if(!i)return
    const {at,w}=span(line[i-1],p)
    kit.quad('net',at(0,.05),at(w,.05),at(w,1.19),at(0,1.19),wire,[[0,.05],[w,.05],[w,1.19],[0,1.19]]);kit.pipe('paint',at(0,1.19),at(w,1.19),.012,wire,5)
  })
}
// 門の両脇の白い幕の囲い。広場側だけ柄入り。[広場側の角（南→北）, 奥行き, 枚数]
const covers=[[[-678.55,-417.1],[-678.35,-421.3],2.3,1],[[-678.4,-438.3],[-681.6,-446.2],1.9,2]]
function cover(kit,near,[a,b,deep,n]){
  const {at,w}=span(a,b),low=skirtTop+.02,top=3.24,p=w/n
  skirt(kit,at,w,deep,near)
  for(let i=0;i<n;i++){if(near)lace(kit,at,p*i+.06,p*(i+1)-.06,low,top);cloth(kit,at,p*i+.04,p*(i+1)-.04,low,top,.008,frontArea);cloth(kit,at,p*(i+1)-.04,p*i+.04,low,top,-.008)}
  const back=s=>[at(s,low,-deep),at(s,low,0),at(s,top,0),at(s,top,-deep)]
  for(const s of [0,w]){kit.quad('paint',...back(s),white);kit.pipe('paint',at(s,0,-deep),at(s,top+.03,-deep),.024,pipe,near?8:5);kit.pipe('paint',at(s,top,-deep),at(s,top,0),.02,pipe,5)}
  for(let i=0;i<=n;i++)for(const s of i&&i<n?[-.03,.03]:[0])kit.pipe('paint',at(p*i+s,0),at(p*i+s,top+.03),.024,pipe,near?8:5)
  for(const h of [low,top])kit.pipe('paint',at(0,h),at(w,h),.02,pipe,5)
  if(near)for(const d of [-.35,-deep+.3])for(let s=.55;s<w-.4;s+=.85){
    const l=s-.36,r=s+.36,h=.3,[x,z,X,Z]=[l,d-.13,r,d+.13]
    kit.quad('paint',at(x,h,Z),at(X,h,Z),at(X,h,z),at(x,h,z),weight);kit.quad('paint',at(X,0,z),at(x,0,z),at(x,h,z),at(X,h,z),weight);kit.quad('paint',at(x,0,Z),at(X,0,Z),at(X,h,Z),at(x,h,Z),weight)
  }
}
// 門。黒い鉄骨に波板の屋根、木の細い桟を巻いた二つの通路。uは門の幅、vは広場側。
// 北の門（331-2・330-2）も同じ形と大きさ。
const east={at:[-686.4,-426.8],u:[.3657,.9307],v:[.9307,-.3657],W:7.4,D:3.7},west={at:[-753.85,-471.9],u:[.99974,-.02274],v:[-.02274,-.99974],W:7.4,D:3.7}
const inGate=(gate,x,z)=>{const a=x-gate.at[0],b=z-gate.at[1];return [a*gate.u[0]+b*gate.u[1],a*gate.v[0]+b*gate.v[1]]}
const gatePoint=(gate,u,v)=>[gate.at[0]+u*gate.u[0]+v*gate.v[0],gate.at[1]+u*gate.u[1]+v*gate.v[1]]
function portal(kit,near,gate){
  const {W,D}=gate,at=(u,y,v)=>{const [x,z]=gatePoint(gate,u,v);return kitAt(x,y,z)}
  const box=(l,r,b,t,z,q,k)=>{
    const P=[[l,b,z],[r,b,z],[r,t,z],[l,t,z],[l,b,q],[r,b,q],[r,t,q],[l,t,q]].map(p=>at(...p))
    for(const [a,c,d,e]of [[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3],[0,1,5,4]])kit.quad('paint',P[a],P[c],P[d],P[e],k)
  }
  // 内側が少し高い片流れ。
  const eave=v=>3.24-.02*v
  // 広場側の半分は、奥行きの中ほどにも柱がある（299-3・300-2）。
  for(const u of [-7.15,0,7.15])for(const v of [-3.3,0,1.65,3.3])box(u-.1,u+.1,0,eave(v)-.1,v-.1,v+.1,black)
  for(const v of [-3.3,0,3.3])box(-W+.1,W-.1,eave(v)-.29,eave(v)-.07,v-.07,v+.07,black)
  for(const u of [-7.15,-3.57,0,3.57,7.15])box(u-.06,u+.06,2.93,3.13,-3.3,3.3,black)
  if(near)for(const v of [-2.2,-1.1,1.1,2.2])box(-W+.15,W-.15,eave(v)-.13,eave(v)-.05,v-.04,v+.04,black)
  // 波板。山の間隔は334-2の縁の数から約27cm。
  const n=near?55:1,q=2*W/n
  for(let i=0;i<n;i++){
    const l=-W+i*q,m=l+q/2,r=l+q,h=near?.085:.04,y=v=>eave(v)-.03
    kit.quad('paint',at(l,y(D),D),at(m,y(D)+h,D),at(m,y(-D)+h,-D),at(l,y(-D),-D),0x70757c)
    kit.quad('paint',at(m,y(D)+h,D),at(r,y(D),D),at(r,y(-D),-D),at(m,y(-D)+h,-D),0x646970)
  }
  // 桟は奥行き方向に通り、側面から天井へ角を丸めて続く。側面は内側の半分だけ、天井は全体。
  const top=2.72,round=.45
  for(const [l,r]of [[-7,-.14],[.14,7]]){
    const line=[],flat=r-l-2*round
    for(let y=.07;y<top-round-.03;y+=PITCH){line.push([l,y,1,0,0]);line.push([r,y,-1,0,0])}
    for(let i=0;i<=7;i++){const a=PI/2*i/7;line.push([l+round-round*cos(a),top-round+round*sin(a),cos(a),-sin(a),1],[r-round+round*cos(a),top-round+round*sin(a),-cos(a),-sin(a),1])}
    for(let i=1,k=Math.round(flat/PITCH),s=flat/k;i<k;i++,s=flat/k*i)line.push([l+round+s,top,0,-1,1])
    if(near)for(const [u,y,nu,ny,full]of line){
      // 中が空の丸い筒（紙管らしい）。8角の筒と、両端の輪と暗い穴。
      const z=full?3.55:0,z0=-3.55,R=.029,cu=u+nu*.029,cy=y+ny*.029
      const rim=[...Array(8)].map((_,k)=>[cu+R*cos(PI/4*k+PI/8),cy+R*sin(PI/4*k+PI/8)])
      for(let k=0;k<8;k++){const a=rim[k],b=rim[(k+1)%8];kit.quad('paint',at(...a,z0),at(...a,z),at(...b,z),at(...b,z0),wood)}
      for(const [e,o]of [[z0,-1],[z,1]]){
        const f=q=>rim.map(([a,b])=>at(cu+(a-cu)*q,cy+(b-cy)*q,e+(q<1?.002*o:0)))
        for(const [q,k]of [[1,wood],[.72,hollow]]){const P=f(q),w=o>0?[0,1,2,3]:[3,2,1,0];for(const I of [[0,1,2,3],[0,3,4,5],[0,5,6,7]])kit.quad('paint',...w.map(v=>P[I[v]]),k)}
      }
    }else{
      for(const u of [l,r])kit.quad('paint',at(u,.06,-3.55),at(u,.06,0),at(u,top-.2,0),at(u,top-.2,-3.55),shade)
      kit.quad('paint',at(l+.2,top,-3.55),at(r-.2,top,-3.55),at(r-.2,top,3.55),at(l+.2,top,3.55),wood)
    }
    // 桟を受ける黒い枠。
    if(near)for(const v of [-3.4,-1.7,0,1.75,3.4]){
      box(l-.055,l-.015,v>0?2.2:0,top-round,v-.025,v+.025,black);box(r+.015,r+.055,v>0?2.2:0,top-round,v-.025,v+.025,black);box(l+round,r-round,top+.03,top+.07,v-.025,v+.025,black)
    }
    // 両開きの扉。
    const leaf=(p,o)=>{ // p(s,y,d): 扉の幅方向s
      const w=3.38,bar=(a,b,c,d,k,e=.02)=>{const Q=[[a,c,-e],[b,c,-e],[b,d,-e],[a,d,-e],[a,c,e],[b,c,e],[b,d,e],[a,d,e]].map(g=>p(...g));for(const [i,j,m,n]of near?[[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3]]:[[4,5,6,7]])kit.quad('paint',Q[i],Q[j],Q[m],Q[n],k)}
      if(near)for(let y=.13;y<2.0;y+=PITCH)bar(.03,w-.03,y,y+.05,wood,.025)
      else bar(0,w,.1,2.05,shade,.01)
      for(const s of [0,w/3,2*w/3,w-.05])bar(s,s+.05,.06,2.08,black)
      for(const y of [.06,2.03])bar(0,w,y,y+.05,black)
      if(near)for(const [a,b]of [[.05,w/2],[w-.05,w/2]])kit.pipe('paint',p(a,.12,-.04),p(b,1.35,-.04),.022,black,5)
    }
    {leaf((s,y,d)=>at(l+.12+d,y,-.1-s));leaf((s,y,d)=>at(r-.12-d,y,-.1-s))}
  }
}
// 通信用の塔は共通部品Q（ext-common-q-cell-tower.js）が同じ2か所へ置くので、ここでは作らない。
// 白い案内塔（298-3・299-3）。字は ext-l-west-posts.js。北の面は写っていない。
const pylonAt=[-673.7,-422.6]
function pylon(kit){
  const [X,Z]=pylonAt,box=(l,r,b,t,n,s,k)=>{
    const P=[[l,b,n],[r,b,n],[r,t,n],[l,t,n],[l,b,s],[r,b,s],[r,t,s],[l,t,s]].map(([x,y,z])=>kitAt(X+x,y,Z+z))
    for(const [a,c,d,e]of [[4,5,6,7],[1,0,3,2],[5,1,2,6],[0,4,7,3],[7,6,2,3]])kit.quad('paint',P[a],P[c],P[d],P[e],k)
  }
  box(-.43,.43,0,.26,-.17,.17,0x5b5e62);box(-.475,.475,.26,3.28,-.21,.21,0xeef0f1);for(const s of [-1,1])box(s*.4675-.0075,s*.4675+.0075,.27,3.27,.205,.2115,0x34363a)
}
// 旧い灰色の箱を外す。
function strike(meshes){
  let count=0
  for(const m of meshes){
    if(m.userData.group!==27||!m.geometry?.index||/FOH/.test(m.name))continue
    const p=m.geometry.attributes.position,ix=m.geometry.index.array;let n=0
    for(let i=0;i<ix.length;i+=3){
      if(ix[i]===ix[i+1]||ix[i]===ix[i+2]||ix[i+1]===ix[i+2])continue
      let ok=true
      for(let k=i;k<i+3&&ok;k++){const x=p.getX(ix[k]),z=p.getZ(ix[k]);ok=p.getY(ix[k])<3.5&&[east,west].some(g=>{const [u,v]=inGate(g,x,z);return abs(u)<8.1&&abs(v)<4.3})}
      if(ok){ix[i+1]=ix[i+2]=ix[i];n++}
    }
    if(n)m.geometry.index.needsUpdate=true;count+=n
  }
  return count
}
export function arenaEast(kit,near,meshes){
  strike(meshes)
  bank(kit,near);screen(kit,near);meshRail(kit,near);portal(kit,near,east);portal(kit,near,west)
  pylon(kit)
  gateRail(kit,near,span,v=>gatePoint(east,-7.5,v),railPosts,railLeaves,wire)
  for(const c of covers)cover(kit,near,c)
  drape(kit,kitAt,near,panels[0],gatePoint(east,7.2,1.6),3.66,1.7,(x,z)=>levelAt(x,z)??0)
  drape(kit,kitAt,near,[-690.75,-437.45],gatePoint(east,-7.2,1.6),3.66,1.7,(x,z)=>northLevel(x,z)??0)
}
// 門の北の側面から、設備の通路の口までの柵と二枚の扉（299-3）。
const railPosts=[.08,1.8,3.55,5.35,7.08],railLeaves=[7.16,8.2,9.24]
// 歩いて通れない線。塀、壁、柵、囲い、門の側面と閉じた扉。
const doors=g=>{
  const G=(...q)=>q.map(([u,v])=>gatePoint(g,u,v))
  return [{points:G([-7.1,-3.5],[-7.1,0]),h:2.7},{points:G([0,-3.5],[0,0]),h:2.7},{points:G([7.1,-3.5],[7.1,0]),h:2.7},...[-7.15,0,7.15].map(u=>({points:G([u,3.2],[u,3.4]),h:3})),{points:G([0,-.1],[0,.1]),h:3}]
}
export const eastBlocks=[
  {points:panels,h:3.6},{points:rail,h:1.2},{points:edge.slice(1,-1),h:1.8},
  ...covers.map(([a,b,d])=>{const w=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/w*d,-(b[0]-a[0])/w*d];return {points:[a,b,[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]],a],h:3}}),
  ...doors(east),...doors(west),
  {points:[.08,9.3].map(v=>gatePoint(east,-7.5,v)),h:1.2},{points:[[pylonAt[0]-.4,pylonAt[1]],[pylonAt[0]+.4,pylonAt[1]]],h:3.2}
]
// 植え込みの帯。地面の升を置き直す。東の囲い壁（X-690〜-678、Z-390以南）の植え床には触れない。
export const inVerge=(x,z,e=0)=>{const a=atan2(z-C[1],x-C[0]);if(a<V[0][0]||a>V.at(-1)[0])return false;const r=hypot(x-C[0],z-C[1]);return r>reach(R,a)+.12+e&&r<reach(V,a)-e}
// 門の北の土手の上に残っていた草の塊も外す。
const clearable=(x,z)=>x> -706&&x< -683&&z> -448&&z< -430&&northLevel(x,z)!==undefined||x> -704&&x< -670&&z> -424&&z< -374&&(z< -393||hypot(x-C[0],z-C[1])<reach(V,atan2(z-C[1],x-C[0]))+.6)
// 高さ0.4〜1mの混ぜ植え（297-3・298-3）。ここでは株の位置と丈だけを決め、描くのは seedbed.js の側（ext-common-s-arena-east.js）。
export let eastSeats
export function eastShrubs(scene,light,ground,mobile){
  const root=new T.Group(),r=random(4140),sets=[[],[],[]];root.name='アリーナ東の植え込み';scene.add(root)
  for(let a=V[0][0]+.004;a<V.at(-1)[0]-.004;a+=.0052)for(const t of [.2,.5,.8]){
    const p=r(),q=reach(R,a)+.15,o=reach(V,a),d=q+(o-q)*(t+(r()-.5)*.3),x=C[0]+d*cos(a+(r()-.5)*.004),z=C[1]+d*sin(a+(r()-.5)*.004)
    if(r()>(mobile?.55:.86))continue
    // 外の縁は低い草、内側ほど高い低木。
    const k=t>.7?0:p<.5?1:p<.86?2:0,h=k===0?.26+.3*r():k===1?.5+.45*r():.42+.4*r(),w=k===0?.28+.2*r():.42+.3*r()
    sets[k].push([x,ground(x,z)-.01,z,w,h,r()*6.283])
  }
  eastSeats={root,sets}
  return {update(p){root.visible=hypot(max(-692-p.x,0,p.x+675),max(-423-p.z,0,p.z+374),p.y)<(mobile?50:90)}}
}
export function eastVerge(cells){
  const N=40
  for(const t of cells.values()){
    if(t.shadowOnly||t.x+8< -704||t.x> -670||t.z+8< -448||t.z> -374)continue
    let any=false
    for(let i=0;i<N*N;i++){
      const x=t.x+i%N/5+.1,z=t.z+Math.floor(i/N)/5+.1
      if(!clearable(x,z))continue
      any=true;const bed=inVerge(x,z)
      t.data[4*i+2]=0
      if(bed){t.data[4*i]=4;t.data[4*i+1]=0;t.data[4*i+3]=0;(t.grass??=new Uint8Array(N*N))[i]=2<<5|2;if(t.interior)t.interior[i]=0}
      else{if(t.data[4*i])(t.interior??=new Uint8Array(N*N))[i]=2;t.data[4*i]=0;if(t.grass)t.grass[i]=0}
    }
    if(!any)continue
    const limit=t.bankLimit
    t.bankLimit=rows=>{
      if(limit)rows=limit(rows)
      const keep=[];for(let i=0;i<rows.length;i+=9)if(!clearable(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
      return keep.length===rows.length?rows:new Float32Array(keep)
    }
  }
}
