// 店舗棟（46番の棟）の北の端の壁に付く物。銀色の太い管、設備の箱、受け渡し窓、換気の覆い、階段。区域I。
// 壁の面は u=37.034。左右の位置は公式VR 157番と152番で読んだ値の平均（食い違いは約0.6mで、棟の角 v=2.30 が両方の真ん中に出る）。
// 高さは、棟の既知の高さ（縁台0.509、窓の上3.19、屋根3.49）に合わせて直した。
const DARK=0x25252c,EDGE=0x35353b,METAL=0xb7bcc1,SEAM=0x8d9297,CAB=0x4a4b50,STONE=0xb9b7b0
export const wallU=37.034
export const duct={v:1.47,half:.285,path:[[wallU-.05,2.62],[wallU+.10,2.60],[wallU+.27,2.68],[wallU+.345,2.86],[wallU+.345,3.62],[wallU+.29,3.80],[wallU+.13,3.93],[wallU-.10,3.98],[wallU-.95,3.98]],r:.25}
export const cabinet=[0,1.08,1.64],pane=[-1.37,.22,1.55,2.90],steps={v:[2.35,3.65],n:3,depth:.24}
// 元の粗い形では、銀色の管が床から屋根の上まで続く黒い塊になっている。その三角形だけを消す（近い形と遠い形の両方）。
export function clearNorthMass(meshes){
  let n=0
  for(const m of meshes){
    const g=m.geometry;if(m.userData?.label!=='3-46-0'||!g?.index)continue
    const p=g.attributes.position,ix=g.index.array,at=i=>{const x=p.getX(i)-463.044,z=p.getZ(i)-29.692;return [-.20456953*x-.97885204*z,p.getY(i),.97885204*x-.20456953*z]}
    for(let j=0;j<ix.length;j+=3){
      if(ix[j]===ix[j+1])continue
      const t=[at(ix[j]),at(ix[j+1]),at(ix[j+2])]
      if(t.every(q=>q[0]>35.9&&q[0]<37.6&&q[2]>.8&&q[2]<2.29&&q[1]>-.2&&q[1]<4.3)&&t.some(q=>q[0]>37.06||q[1]>3.52)){ix[j+1]=ix[j+2]=ix[j];n++}
    }
    if(n)g.index.needsUpdate=true
  }
  return n
}
export function shopNorth({block,quad,meshes=[],info={}}){
  const U=wallU
  info.northMass=clearNorthMass(meshes)
  // 塊を消した跡の壁と屋根をふさぐ。
  const FILL=0x26262d;block(U-.02,U+.006,-.02,3.488,.85,2.29,FILL);block(U-1.1,U-.02,3.44,3.496,.85,2.25,FILL)
  // 管: 中心線に直角な八角形の断面をつなぐ。節ごとに継ぎ目の輪。
  const P=duct.path,ring=(i,g=0)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L
    return [[-1,-.55],[-.6,-1],[.6,-1],[1,-.55],[1,.55],[.6,1],[-.6,1],[-1,.55]].map(([p,q])=>[P[i][0]+nx*q*(duct.r+g),P[i][1]+ny*q*(duct.r+g),duct.v+p*(duct.half+g)])}
  for(let i=1;i<P.length;i++){const A=ring(i-1),B=ring(i);for(let k=0;k<8;k++){const j=(k+1)%8;quad(A[k],B[k],B[j],A[j],METAL)}}
  for(let i=1;i<P.length-1;i++){const g=ring(i,.008),h=ring(i,.008),a=P[i-1],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L*.012,(b[1]-a[1])/L*.012]
    for(let k=0;k<8;k++){const j=(k+1)%8,m=(q,s)=>[q[0]+s*d[0],q[1]+s*d[1],q[2]];quad(m(g[k],-1),m(h[k],1),m(h[j],1),m(g[j],-1),SEAM)}}
  // 設備の箱と、床から立つ曲がった管
  const [c,C,t]=cabinet;block(U+.02,U+.42,.10,t,c,C,CAB);block(U+.04,U+.40,.02,.10,c+.03,C-.03,DARK);block(U,U+.45,t,t+.03,c-.02,C+.02,CAB)
  block(U+.42,U+.424,.16,t-.05,c+.035,C-.035,0x55565b);block(U+.424,U+.44,.85,.97,c+.09,c+.12,DARK)
  block(U+.17,U+.24,.02,.98,C+.10,C+.17,METAL);block(U+.17,U+.24,.92,.99,C,C+.17,METAL);block(U+.15,U+.26,.02,.09,C+.08,C+.19,SEAM)
  // 受け渡し窓: 黒い枠の中に、開いた口（明るい板）と、引き違いの硝子
  const [v,V,y,Y]=pane;block(U,U+.05,y-.05,y,v-.05,V+.05,EDGE);block(U,U+.05,Y,Y+.05,v-.05,V+.05,EDGE)
  for(const q of [v-.05,V,-.55])block(U,U+.05,y,Y,q,q+.05,EDGE)
  block(U,U+.012,y,Y,-.50,V,0xc7a878);block(U,U+.012,y,Y,v,-.55,0x41475c)
  // 小さい照明と、換気の覆い
  block(U,U+.13,3.02,3.18,.41,.55,0x8b8c8f)
  quad([U,3.16,-3.45],[U,3.16,-2.55],[U+.12,3.16,-2.55],[U+.12,3.16,-3.45],CAB);quad([U+.12,3.16,-3.45],[U+.12,3.16,-2.55],[U+.42,2.66,-2.55],[U+.42,2.66,-3.45],CAB)
  quad([U+.42,2.66,-3.45],[U+.42,2.66,-2.55],[U+.42,2.60,-2.55],[U+.42,2.60,-3.45],CAB)
  for(const q of [-3.45,-2.55]){quad([U,2.60,q],[U+.42,2.60,q],[U+.42,2.66,q],[U+.12,3.16,q],CAB);quad([U,2.60,q],[U+.12,3.16,q],[U,3.16,q],[U,2.60,q],CAB)}
  // 壁の下端の見切りと、足元のコンクリート
  block(U,U+.02,.10,.16,-3.45,2.28,EDGE);block(U+.0,U+.30,-.01,.05,-3.5,2.25,STONE);block(U+.78,U+1.35,-.01,.035,2.15,3.85,STONE)
  // 階段3段と、両側の細い手すり
  const [a,b]=steps.v,n=steps.n,d=steps.depth
  for(let i=0;i<n;i++){const h=.509*(n-i)/(n+1);block(U+i*d+.01,U+(i+1)*d+.02,h-.03,h,a,b,DARK);block(U+i*d+.01,U+i*d+.025,h,h+.509/(n+1)-.03,a+.02,b-.02,EDGE)}
  for(const q of [a+.02,b-.05]){
    quad([U,.10,q],[U+n*d+.02,-.0,q],[U+n*d+.02,.12,q],[U,.50,q],DARK);quad([U+n*d+.02,0,q+.03],[U,.10,q+.03],[U,.50,q+.03],[U+n*d+.02,.12,q+.03],DARK);quad([U,.50,q],[U+n*d+.02,.12,q],[U+n*d+.02,.12,q+.03],[U,.50,q+.03],DARK)
    for(const [u,y0]of [[U+.02,.5],[U+n*d-.02,.12]])block(u-.012,u+.012,y0-.05,y0+.86,q,q+.03,DARK)
    for(const h of [.28,.56,.84])quad([U+.02,.5+h,q+.02],[U+n*d-.02,.12+h,q+.02],[U+n*d-.02,.135+h,q+.02],[U+.02,.515+h,q+.02],DARK)
  }
}
