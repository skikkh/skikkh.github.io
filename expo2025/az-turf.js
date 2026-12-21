// 06OC95881E の退場側と隣棟の間の芝。水盤の赤い像や向こうの街路樹とは別。
export const grassColors=`
 if(part>28.5){
  vec2 q=U;
  float noise=.51+.184*sin(3.7*q.x+sin(q.y*7.))+.133*cos(q.y*4.3+.59*sin(q.x*1.3));
  float grain=fract(sin(dot(floor(q*194.),vec2(127.1,311.7)))*43758.545);
  float local=mix(grain,.5,smoothstep(.004,.023,length(fwidth(q))));
  if(part<29.5)c=mix(vec3(.368,.313,.22),vec3(.563,.52,.267),noise);
  else if(part<30.5)c=mix(vec3(.195,.204,.121),vec3(.411,.473,.201),noise);
  else if(part<31.5)c=vec3(.677,.649,.609);
  else if(part<32.5)c=vec3(.111,.106,.114);
  else c=vec3(.52,.497,.447);
  c*=.878+.29*local;
  c*=mix(.91,.249,power);
 }else`
export function lawn(g,xyz,ground){
 const at=(u,v,h)=>{
  const [x,,z]=xyz([u,0,v]),a=ground?.(x,z)||0
  return [u,h+Math.min(.069,Math.max(-.022,a)),v]
 }
 const tile=(k,a,b,c,d,h)=>{
  const pts=[[a,c],[b,c],[b,d],[a,d]]
  g.face(k,pts.map(([x,z])=>at(x,z,h)),pts)
 }
 let seed=95881
 const random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 function turf(k,a,b,c,d){
  const n=Math.ceil(b-a),m=Math.ceil(d-c)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const l=a+i*(b-a)/n,r=l+(b-a)/n,p=c+j*(d-c)/m,q=p+(d-c)/m
   tile(k,l,r,p,q,.018)
   for(let t=0;t<(r-l)*(q-p)*67;t++){
    const x=l+.014+random()*(r-l-.028),z=p+.014+random()*(q-p-.028)
    const ang=random()*Math.PI*2,u=.016*Math.cos(ang),v=.016*Math.sin(ang)
    const h=.024+.039*random()
    for(const s of [-1,1]){
     const pts=[[x-s*u,z-v],[x+s*u,z+v],[x+v*.6,z-u*.4]]
     g.face(k,pts.map(([x,z],i)=>at(x,z,i===2?h:.013)),pts)
    }
   }
  }
 }
 // 東。幅約1mで点検蓋が5枚見える。手前は白い帯の奥から始まる。
 turf(30,-3.034,17.78,-15.248,-14.276)
 turf(30,17.78,20.163,-15.248,-14.328)
 turf(30,20.163,34.424,-15.248,-14.294)
 tile(31,-3.04,34.424,-14.279,-14.181,.027)
 for(const x of [.141,2.309,7.327,12.85,16.209]){
  const p=at(x,-14.96,.029)
  for(let i=0;i<16;i++){
   const at=j=>[x+.133*Math.sin(j*Math.PI/8),p[1],p[2]+.133*Math.cos(j*Math.PI/8)]
   g.face(33,[p,at(i),at(i+1)])
  }
 }
 // 南。草地の境界は街区に合わせて斜行。サービス扉前の白い取り合いを空ける。
 const edge=v=>41.478+.039*v
 for(let i=0;i<39;i++){
  const a=-13.88+i*.427,b=a+.427
  const k=a< -5.58&&b> -7.88
  if(!k)turf(29,a>0?37.827:37.422,edge(a),a,b)
  else tile(31,37.422,edge(a),a,b,.021)
  const x=edge(a)
  tile(31,x,x+.11,a,b,.038)
  tile(33,x+.11,x+.552,a,b,.024)
 }
 // 街路側の柵。点群上端は周りの舗装より約1.2m上。
 const fence=(u,v,x,z)=>{
  const l=Math.hypot(u-x,v-z),n=Math.ceil(l/1.64),a=Math.ceil(l/.066)
  const p=(t,h)=>at(u+(x-u)*t,v+(z-v)*t,h)
  for(let j=0;j<=n;j++)g.beam(32,p(j/n,.002),p(j/n,1.249),.046)
  for(let j=0;j<=a;j++)g.beam(32,p(j/a,.105),p(j/a,1.206),.009)
  for(const y of [.122,.43,.762,1.196])g.beam(32,p(0,y),p(1,y),.017)
 }
 fence(42.19,2.607,42.257,-2.289)
 fence(42.19,2.607,42.9,2.585)
}
