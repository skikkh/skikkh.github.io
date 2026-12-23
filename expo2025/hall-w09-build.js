// W09 館内の壁・膜・枝・化石など、複数の部屋で使う形。
import {FLOOR,walls,length,span,ring} from './hall-w09-plan.js'
import {fin,rgb} from './hall-w09-kit.js'
const pi=Math.PI,tau=2*pi
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=(a,b,t)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
export function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
// 展示棟の膜の高さ。表示される外形の曲面を中心から5度ごと、半径6mから0.5mごとに真上から測った値。0.05m単位、36進2桁。
// 中心寄りの2点（20・25度、6m）は面の隙間で測れず、隣の実測から補った。
const K=[-394.6,-112.2]
const heights=['44494e4l4u555s6k737f7p7z878f8k8o8r8w909294969696959493918z8v8l8f8e897z7n796s62523q1w','44494f4n4w5a646u7b7n7x868e8l8q8v8z9296999c9d9e9d9c9a989694918w8q8i887v7f6u5z4s37','444a4g4o4y5i6g757j7u848d8l8t91999e9h9k9l9m9m9m9l9j9h9b9895908x8u8j857o71644r2x','454d4i4p535r6q7c7q818b8j8r8y969e9k9n9q9s9t9t9t9t9r9p9m9e9896958x8i817f6e4z2x','4a4f4k4t5a636z7j7w878g8o8w949a9i9m9q9t9v9x9za0a1a09y9v9s9n9i9c918k7y745m3l','4d4h4n4w5h6e777o808b8k8t91999f9l9q9va0a2a5a6a7a7a7a6a4a19w9p9i958n7x6u4x28','4e4j4q4z5j6n7e7t848e8o8x959d9m9t9za3a6a8aaacacacabaaa7a39y9u9m968m7t6k4g13','4f4l4s525o6r7i7w878h8r919c9m9va1a6a9acaeafagagafaeaca9a6a29x9n978l7p6841','4g4m4t565w6w7m7z8b8m8w979i9ua2a6aaadafahaiajaiaiagaeaba8a39x9k918b6g','4g4m4t5764727p838f8q919d9o9xa4a9adagaiajakalakajahaeaba8a39s9b8p7o','4g4n4t5767797t878j8u959h9sa1a6abaeahajalalalakajahaeaba7a09n948e74','4j4p4x5a6e7e7w8a8n8z9c9n9wa3a8acagaiakalalalakahafadaba69v9g8u7w','4l4r505h6j7k808e8t969i9sa1a6aaaeagajakalalakajahafada9a49r988k79','4m4t525k6l7n858l8y9b9m9xa3a8acaeahaiakakakajaiagaeaba8a09o958e6y','4n4t4z5g6y7s8b8q929e9o9wa2a7aaadafagahaiaiahagaeaba8a39u9i928d6r','4n4r4w5f787y8f8u959d9m9ua0a4a7aaacaeaeaeaeadaba9a7a49y9o9b8w8b7b','4l4o4v5z7i838k8x969e9k9q9xa1a5a7a9abacacacaaa8a5a29z9s9i958o836n','4l4p52647n878o8z979e9l9p9t9xa1a4a5a7a8a8a8a8a6a39z9v9m9c8y8h7s','4l4p546k7r8a8p90989g9m9q9t9v9x9za1a2a3a3a3a19z9y9v9q9h968r8a7l69','4m4o536u7r8a8o8x959c9i9n9q9s9u9v9x9x9z9y9x9w9t9q9o9k9a8y8j806s','4l4m526l7p888l8t90959a9f9k9n9p9q9r9r9s9s9u9t9q9m9j9c928p897m','4j4l5a6t7l848h8p8w92979a9d9f9h9k9k9l9l9k9j9j9j9i9c948t8f7x79','4k4m5m737m828d8l8s8y9396999a9c9d9e9f9f9f9e9c9997948u8h827l6j','4j4p5m737m808a8g8k8o8s8x91939495969696999a98928z8s8i857q74','4j4m5k6z7j7x868b8e8j8n8q8s8u8w8x8y8y8x8w8v8w8v8q8i877t7c6g','4j4l5i6p7a7r80858a8g8j8m8o8q8r8r8r8s8s8r8p8m8m8i897y7j75','4i4k58686o787p7x83888c8f8i8k8l8m8l8l8l8l8k8h8e8b817n7a6z','4j4u5l676m6z7a7f7n7s7v7y8083848686858482807y7y7m796s6g','4r5b5w696n6z797f7k7q7s7u7w7y7z7z7z7y7w7v7u7r7j756q6f','5b5w666e6n6y767d7j7o7q7s7t7t7t7u7v7w7w7t7r7n7d6y6m00004f2y','5q636c6k6q6w73787d7h7k7m7n7n7o7o7n7n7p7q7o7i786v6j5z57482v','5k5z696g6m6r6w6x6y767a7c7e7f7h7h7h7g7d7e7d776z6p6b5r4t3k1w','5b5p60696g6l6q6q6r6s6v70727374747a7972706v6o6g675p4y3x2k','535f5o5x646b6g6j6m6o6p6q6r6r6r6q6p6p6o6k6e68605m50463015','4v555d5j5q5w6265696f6h6h6i6i6m6l6h6d6b66605t5j524d3d21','4o4x53595e5j5p5u606367696969696e6a635z5t5m5d504g3n2k','4j4r4y53585c5h5n5t5x5z616161605y5w5t5n5h594y4h3t2x1l','4f4n4t4z54585c5i5n5s5u5w5w5u5s5o5n5j5d564x4k403826','4e4k4q4v4z54595e5k5n5p5r5r5p5n5k5g5b544w4m453i2m15','4g4l4p4t4x50545a5g5j5l5m5n5m5k5g5b534w4n4a3q2y1r','4c4j4n4r4u4x4z51585d5f5g5h5j5h5a534w4n4c3v','464c4i4n4q4t4v4x50565859595c5a524v4n4e413g26','44474b4f4k4o4s4v4x4z515251504y4t4l4e443n2x1x','4446494d4h4l4o4o4t4v4w4w4v4r4m4f473z','4545484c4f4j4k4k4m4q4r4r4q4g48413v3k2y','454445494e4h4i4j4k4l4l4l4i463y3s3l392q1y','4445474a4e4g4f4g4i4i4h4i4e413v3o','4445484c4g4i4f4b4d4e4d4f4b3z3t3m35','44474b4f4i4l4h4b4a4a4a4b483y3r3i332b','45474b4g4k4m4k4e4b4a4946433w3o','45484c4g4j4m4k4i4g4e4c48403t3l','45474a4f4i4k4j4i4i4i4f4c413q3i332a','45474a4e4h4i4h4h4h4h4f4b3x3p3e2s1r','4546494d4g4g4f4g4g4g4e453w3n382g0u','4545484b4e4e4e4f4f4e4c433u3k3224','4545464a4d4d4e4e4e4d4a423t3j2x1w','4545484c4f4g4f4g4e4c48413s3h2u1q','4546494d4h4k4j4i4g4b47403s3f2r1m','45474a4e4i4m4m4l4j4e47403q3e2p1j','44464a4f4j4m4n4n4l4h483y3q3e2o1g','44454a4e4j4m4m4l4i4e403r3l3b2l1b','4445494d4j4k4i4h4f453r3j3d2y2b','4445474c4i4h4e4e4b3r3j3a352k1z','4545464b4g4d4a4a483y3b34302d1q000000006f6f6g6g6h6h6g6f6f6f6f6f6g6f6f6f6e6d6b686765636261605x5r5k','444546484b4d4948433u39335m5w656h6k6j6h6g6f6f6f6f6f6f6e6e6d6d6d6d6c6b6a6a6967666362605y5w5t5s5k5d58524u4n4h4a4640','454c4i4m4m4l4k4k4k4p5h616c6m6t6y6y6x6w6v6t6s6r6r6r6r6r6r6r6r6r6r6r6q6p6p6o6n6j6c6a6765625x5r5m5j5f5a544u4h483y3m392r1x12','474d4k4n4p4o4o4o4p54616f6p6x737777777674716z6z6z6z6z6z6z6z6y6y6x6w6v6v6u6t6s6r6p6m6g6a65605v5q5j5c544s4d3z3g2t220w','464c4h4l4o4p4p4r535w6e6p6z787e7i7j7j7h7f7c7b7c7d7e7e7e7e7c7b79787672706y6w6u6s6o6i6d6b69625u5l5b4z4j3y382c0u','454a4f4j4m4o4r4z5s6d6q727c7j7p7v808182818180807z7y7y7w7v7u7t7r7p7m7l79716y6u6t6t6r6l6d655v5k534g3n2o14','44484d4h4k4m4t5d676p717c7l7t7y848d8i8k8k8l8k8j8i8h8f8d8b8a88868482807w7o7g7a776z6r6h665r564d3d1y','44484d4i4m4p505q6m6z7a7k7u81868b8k8q8t8u8u8u8t8s8r8p8n8l8k8d8b8986827v7p7m7d746t6g5y59493216','44484e4j4r4w5c676v777i7s81888d8g8n8u8x909191908z8y8w8v8u8s8l8c888382807t7i766s695j4h3512'].map(s=>s.match(/../g).map(v=>parseInt(v,36)*.05))
const sample=(k,r)=>{const a=heights[(k%72+72)%72],q=(r-6)*2;if(q<=0)return a[0];const i=Math.floor(q);return i>=a.length-1?0:mix(a[i],a[i+1],q-i)}
export function roof(x,z){
  const dx=x-K[0],dz=z-K[1],r=Math.hypot(dx,dz),a=((Math.atan2(dz,dx)/pi*36)+72)%72,i=Math.floor(a)
  // 315〜320度の間には外形の裂け目がある。両側をまたいで補間しない。
  const q=i===63?(a-i<.6?0:1):a-i
  return mix(sample(i,r),sample(i+1,r),q)-.33
}
// 中央で床まで絞られる膜の柱から外周まで、一続きの内張り。外形から0.42m内側。
const funnel=[[2.35,0],[2.25,1.5],[2.5,3],[3.1,4.4],[4.1,5.7],[5.4,6.6]]
const lines=heights.map(a=>{
  const raw=[[6.4,Math.min(7.2,a[0]-.4)]]
  for(let i=2;i<a.length;i++)raw.push([6+i*.5,a[i]])
  const last=raw.at(-1);raw.push([last[0]+.12,last[1]*.5],[last[0]+.16,0])
  return [...funnel,...raw.map(([r,y],i)=>{
    if(!i)return [r,y]
    const b=raw[Math.min(raw.length-1,i+1)],c=raw[i-1],l=Math.hypot(b[0]-c[0],b[1]-c[1])||1
    return [r+.42*(b[1]-c[1])/l,Math.max(-.1,y-.42*(b[0]-c[0])/l)]
  })]
})
// rowsは [角度, 測線の番号]。takeで室に属する最初の連続区間だけを取り、隣の測線と同じ割合の位置を結ぶ。
export function vault(M,color,rows,take,{keep,fine=1,each=3}={}){
  const place=(deg,[r,y])=>{const s=clamp((r-2.4)/5),a=deg/180*pi;return [mix(-394.3,K[0],s)+r*Math.cos(a),y,mix(-112.6,K[1],s)+r*Math.sin(a)]}
  const ribs=rows.map(([deg,k])=>{
    const line=[],src=lines[((k%72)+72)%72]
    for(let i=0;i<src.length;i++){
      const [x,,z]=place(deg,src[i]),ok=!take||take(x,z,src[i][0])
      if(ok)line.push(src[i]);else if(line.length)break
    }
    while(line.length<2)line.push(src.at(-1))
    const at=[0];for(let i=1;i<line.length;i++)at.push(at[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
    return v=>{const d=v*at.at(-1);let i=1;while(i<at.length-1&&at[i]<d)i++;const t=(d-at[i-1])/(at[i]-at[i-1]||1);return [mix(line[i-1][0],line[i][0],t),mix(line[i-1][1],line[i][1],t)]}
  })
  const n=(rows.length-1)*Math.max(1,Math.round(each*fine)),nv=Math.round(40*fine)
  M.grid(n,nv,(u,v)=>{
    const a=u*(rows.length-1),i=Math.min(rows.length-2,Math.floor(a)),q=a-i,p=ribs[i](v),b=ribs[i+1](v)
    return place(mix(rows[i][0],rows[i+1][0],q),[mix(p[0],b[0],q),mix(p[1],b[1],q)])
  },color,fin.vault,(u,v,[x,,z])=>[Math.atan2(z-K[1],x-K[0])/tau*60,0],false,keep&&((a,b,c,d)=>[a,b,c,d].some(p=>keep(p[0],p[2],p[1]))))
}
export const sector=(a,b)=>Array.from({length:b-a+1},(_,i)=>[(a+i)*5,a+i])
// 壁の芯線を開口で切り、角を留めで連ねた面にする。Lは進行方向の左、Rは右の部屋。
const along=(p,d,total,round)=>{
  if(round)d=(d%total+total)%total
  for(let i=1;i<p.length;i++){
    const l=span(p[i-1],p[i])
    if(d<=l||i===p.length-1){const t=l?d/l:0;return [mix(p[i-1][0],p[i][0],t),mix(p[i-1][1],p[i][1],t)]}
    d-=l
  }
}
function chains(w){
  const total=length(w.poly)
  let cuts=[[0,total]]
  for(const [c,q]of w.gaps||[])cuts=cuts.flatMap(([a,b])=>[[a,Math.min(b,c-q/2)],[Math.max(a,c+q/2),b]].filter(([s,e])=>e-s>.004))
  return cuts.map(([a,b])=>{
    const stops=[a];let d=0
    for(let i=1;i<w.poly.length;i++){
      const l=span(w.poly[i-1],w.poly[i]),n=Math.max(1,Math.ceil(l/1.25))
      for(let j=1;j<=n;j++){const q=d+l*j/n;if(q>a+.02&&q<b-.02)stops.push(q)}
      d+=l
    }
    stops.push(b)
    return stops.map(q=>[...along(w.poly,q,total),q])
  })
}
function ribbon(M,line,t,lo,hi,k,f,side,smooth,cap){
  const n=line.length,off=line.map((p,i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(n-1,i+1)],e=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return [(v[0]-u[0])/l,(v[1]-u[1])/l]}
    const d=i?e(a,p):e(p,b),g=i<n-1?e(p,b):d,x=-(d[1]+g[1]),z=d[0]+g[0],l=Math.hypot(x,z)||1,c=Math.max(.45,(-x*d[1]+z*d[0])/l)
    return [x/l/c,z/l/c]
  }),q=(i,s)=>[line[i][0]+off[i][0]*t/2*s,line[i][1]+off[i][1]*t/2*s],top=(i,s)=>{const [x,z]=q(i,s);return typeof hi==='function'?Math.max(lo+.05,hi(x,z)):hi}
  if(smooth)M.grid(n-1,1,(u,v)=>{const i=Math.round(u*(n-1)),[x,z]=q(i,side);return [x,v?top(i,side):lo,z]},k,f,(u,v,p)=>[line[Math.round(u*(n-1))][2],p[1]])
  else for(let i=1;i<n;i++){const a=q(i-1,side),b=q(i,side),h=top(i-1,side),g=top(i,side);M.face([[a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],g,b[1]],[a[0],h,a[1]]],k,f,[[line[i-1][2],lo],[line[i][2],lo],[line[i][2],g],[line[i-1][2],h]])}
  if(!cap)return
  for(let i=1;i<n;i++){const a=q(i-1,1),b=q(i,1),c=q(i,-1),d=q(i-1,-1);M.face([[a[0],top(i-1,1),a[1]],[b[0],top(i,1),b[1]],[c[0],top(i,-1),c[1]],[d[0],top(i-1,-1),d[1]]],k,0)}
  for(const i of [0,n-1]){const a=q(i,1),b=q(i,-1),h=top(i,1);M.face([[a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]],k,f,[[0,lo],[t,lo],[t,h],[0,h]])}
}
export const archway=h=>t=>h-.72+.72*Math.sqrt(Math.max(0,1-Math.abs(t)**2.7))
export function raise(name,L,R,{hi=roof,lo=0,crown,edge,part}={}){
  const w=walls[name],smooth=!!w.round||name==='ring',total=length(w.poly)
  for(const line of chains(w)){
    if(L)ribbon(L[0],line,w.t,lo,hi,L[1],L[2]||0,-1,smooth,true)
    if(R){
      if(!part)ribbon(R[0],line,w.t,lo,hi,R[1],R[2]||0,1,smooth,!L)
      else for(const [a,b,[M,k,f]]of part){const q=line.filter(p=>{const d=Math.atan2(p[1]-ring.z,p[0]-ring.x)/pi*180,e=d>20?d-360:d;return e<=a+2.1&&e>=b-2.1});if(q.length>1)ribbon(M,q,w.t,lo,hi,k,f||0,1,smooth,false)}
    }
  }
  for(const [c,q]of w.gaps||[]){
    if(w.round&&c>total-.5)continue
    const a=along(w.poly,c-q/2,total,w.round),b=along(w.poly,c+q/2,total,w.round),up=crown||archway(w.arch)
    for(const [s,g]of [[-1,L],[1,R]])if(g)g[0].lintel(a,b,w.t,up,hi,g[1],g[2]||0,s,s<0||!L?(edge??g[1]):null)
  }
}
// 面取りした額縁。内側の開口から外周へ斜めに広がる。
export function portal(M,p,q,h,w,d,sgn,k,{c=.55,f=0,lip=.12}={}){
  const l=span(p,q),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-u[1]*sgn,u[0]*sgn]
  const loop=(e,o)=>[[-e,0],[-e,h-c+e*.414],[c-e*.414,h+e],[l-c+e*.414,h+e],[l+e,h-c+e*.414],[l+e,0]].map(([s,y])=>[p[0]+u[0]*s+n[0]*o,Math.max(0,y),p[1]+u[1]*s+n[1]*o])
  const a=loop(0,0),b=loop(w,d),g=loop(w+lip,d),r=loop(w+lip,-.05)
  for(let i=1;i<a.length;i++){
    M.face([a[i-1],a[i],b[i],b[i-1]],k,f);M.face([b[i-1],b[i],g[i],g[i-1]],k,f);M.face([g[i-1],g[i],r[i],r[i-1]],k,f)
  }
}
// 殻の断面が大きくなりながら巻く化石。
export function ammonite(M,x,y,z,R,yaw,lean,f=fin.fossil,k=0xb9a27a,turns=2.15,flat=.5,n=72){
  M.at(x,y,z,yaw,0,lean)
  M.grid(n,12,(u,v)=>{
    const a=u*tau*turns,r=R*(.07+.93*u**1.55),w=r*.36,t=v*tau,rib=1+.035*Math.sin(a*17)
    return [(r-w+w*Math.cos(t)*rib)*Math.cos(a),(r-w+w*Math.cos(t)*rib)*Math.sin(a),w*flat*1.6*Math.sin(t)*rib]
  },k,f,(u,v)=>[u*turns*2.6,v*2])
  const e=[];for(let i=0;i<12;i++){const t=i/12*tau,w=R*.36;e.push([(R-w+w*Math.cos(t))*Math.cos(tau*turns),(R-w+w*Math.cos(t))*Math.sin(tau*turns),w*flat*1.6*Math.sin(t)])}
  M.face(e,k,f,e.map(p=>[p[0]*4,p[1]*4]))
  M.world()
}
// 地層の圧力で平たく潰れたアンモライト。輪郭の段と渦の溝を両面に付ける。
export function ammolite(M,x,y,z,R,yaw,lean,thick=.24,n=54){
  M.at(x,y,z,yaw,0,lean)
  const edge=a=>R*(.74+.26*a/tau+.022*Math.sin(a*5)+.014*Math.sin(a*11+1))
  for(const s of [-1,1])M.grid(n,12,(u,v)=>{
    const a=u*tau,p=v,r=edge(a)*p,turn=Math.log(Math.max(.05,p))*3.1+a,groove=.72+.28*Math.abs(Math.sin(turn*.5))
    const h=R*thick*Math.pow(Math.max(0,1-p**3.2),.6)*groove*(1+.07*Math.sin(a*13+p*21)+.05*Math.sin(a*29-p*37))
    return [r*Math.cos(a),r*Math.sin(a),s*h]
  },[.7,.6,.42],fin.fossil,(u,v)=>[u*3.1+v*.6,v*1.25+u*.3])
  M.world()
}
// 枝と根。曲がりと太さを保ちながら先端で分かれる。
export function limb(M,p,d,len,r,depth,rand,{k=0x9c1d17,f=fin.bark,rise=.12,limit,steps=6,seg=8,spread=.62,wander=.42}={}){
  const pts=[[...p]],q=[...p],v=[...d],marks=[]
  for(let i=0;i<steps;i++){
    v[0]+=(rand()-.5)*wander;v[1]+=(rand()-.5)*wander+rise;v[2]+=(rand()-.5)*wander
    const l=Math.hypot(...v);v.forEach((o,j)=>v[j]=o/l)
    for(let j=0;j<3;j++)q[j]+=v[j]*len/steps
    limit?.(q,v);pts.push([...q])
    if(depth&&i>0&&i<steps-1&&rand()>.36)marks.push([[...q],[...v],1-i/steps*.62])
  }
  M.cord(pts,t=>r*(1-.76*t)*(1+.09*Math.sin(t*31+r*90)),k,f,seg,steps*3)
  for(const [a,b,s]of marks){
    const g=rand()*tau,e=[b[0]+Math.cos(g)*spread*1.3,b[1]+(rand()-.32)*spread,b[2]+Math.sin(g)*spread*1.3]
    limb(M,a,e,len*(.42+.24*rand()),r*s*.56,depth-1,rand,{k,f,rise:rise*.6,limit,steps:4,seg:Math.max(5,seg-2),spread,wander})
  }
}
// 楕円断面をつなぐ。人台・ロボット・寝台で使う。sections: [y,rx,rz,x,z]
export const loft=(M,s,k,f=0,seg=16,mapped)=>M.grid(seg,s.length-1,(u,v)=>{const [y,a,b,x=0,z=0]=s[Math.round(v*(s.length-1))],t=u*tau;return [x+a*Math.cos(t),y,z+b*Math.sin(t)]},k,f,mapped,true)
export const spotlight=(M,x,y,z,yaw=0,tilt=.7,k=0x15161a)=>{
  M.at(x,y,z,yaw,0,tilt);M.box(0,.09,0,.05,.18,.05,k,5);M.box(0,-.02,.02,.15,.15,.24,k,5);M.box(0,-.02,.145,.12,.12,.012,0xfff3dc,fin.glow);M.world()
}
export const yawOf=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
export {FLOOR,fin,rgb}
