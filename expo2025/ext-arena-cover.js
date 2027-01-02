// 円形の広場の門のまわりの、白い幕の囲いの裾と結び紐、門の柱へ寄せた黒い幕、東の門の北の柵、土手の白い器具。
// 協会の360度実写 298-3、299-3、300-2、308-1、312-1・2・3、314-1 から。立ち位置は299を門の柱、塔、塀の柱の7点で解いた（残り0.4度以下）。
const {sin,PI,max,hypot,round}=Math
const white=0xe9e9e8,tie=0x17191c,cloth=0x24262a
export const skirtTop=.29
// 幕の下に回る白い裾。at(s,y,d) の d は幕の表が正。幕より11cm出る。
export function skirt(kit,at,w,deep,near){
  const o=.11,h=skirtTop,face=(a,b)=>{
    kit.quad('paint',at(a[0],0,a[1]),at(b[0],0,b[1]),at(b[0],h,b[1]),at(a[0],h,a[1]),white)
  }
  const A=[-o,o],B=[w+o,o],D=[w+o,-deep-o],E=[-o,-deep-o]
  face(A,B);face(B,D);face(D,E);face(E,A)
  kit.quad('paint',at(-o,h,o),at(w+o,h,o),at(w+o,h,-.02),at(-o,h,-.02),white)
  if(near)for(const [l,r]of [[-o,.02],[w-.02,w+o]])kit.quad('paint',at(l,h,-.02),at(r,h,-.02),at(r,h,-deep-o),at(l,h,-deep-o),white)
}
// 幕の四辺を骨組みへ結ぶ黒い紐。間隔は約24cm。
export function lace(kit,at,l,r,low,top,d=.03){
  const nx=round((r-l)/.24),ny=round((top-low)/.24),q=(x,y,a,b)=>kit.quad('paint',at(x-a,y-b,d),at(x+a,y-b,d),at(x+a,y+b,d),at(x-a,y+b,d),tie)
  for(let i=0;i<nx;i++){const x=l+(r-l)*(i+.5)/nx;q(x,low,.007,.03);q(x,top,.007,.03)}
  for(let i=0;i<ny;i++){const y=low+(top-low)*(i+.5)/ny;q(l-.02,y,.035,.007);q(r+.02,y,.035,.007)}
}
// 塀の端の柱から門の柱へ寄せた黒い幕。ひだは塀の柱の上から門の側へ扇に開く。
export function drape(kit,at,near,[x,z],[X,Z],y,Y,under){
  const w=hypot(X-x,Z-z),nx=-(Z-z)/w,nz=(X-x)/w,n=near?20:8,m=near?22:4,rows=[]
  for(let j=0;j<=m;j++){
    const v=j/m,row=[]
    for(let i=0;i<=n;i++){
      const t=i/n,a=x+(X-x)*t,b=z+(Z-z)*t,f=under(a,b),h=max(f+.12,y+(Y-y)*t-.62*sin(PI*t)*(1-.35*t))
      const e=near?(.02+.075*sin(PI*t)**.6)*sin(v*24+t*2.2+1.3*sin(v*7))*(.35+.65*sin(PI*v)):0
      row.push(at(a+nx*e,h+(f+.02-h)*v,b+nz*e))
    }
    rows.push(row)
  }
  kit.sheet('paint',rows,cloth)
}
// 高さ1.2mの網の柵と、二枚の扉。p(v) は柵に沿う位置。
export function gateRail(kit,near,span,p,posts,leaves,wire){
  const pole=(q,r=.03)=>kit.pipe('paint',q(-.02),q(1.22),r,wire,near?8:5)
  posts.forEach((v,i)=>{
    const {at,w}=span(p(v),p(posts[i+1]??v+1));pole(h=>at(0,h))
    if(i===posts.length-1)return
    kit.quad('net',at(0,.05),at(w,.05),at(w,1.19),at(0,1.19),wire,[[0,.05],[w,.05],[w,1.19],[0,1.19]]);kit.pipe('paint',at(0,1.19),at(w,1.19),.012,wire,5)
  })
  for(let i=1;i<leaves.length;i++){
    const {at,w}=span(p(leaves[i-1]),p(leaves[i]))
    for(const s of [.05,w-.05])pole(h=>at(s,max(h,.05)),.025)
    for(const h of [.1,.63,1.16])kit.pipe('paint',at(.05,h),at(w-.05,h),.018,wire,near?6:5)
  }
  const {at}=span(p(leaves.at(-1)),p(leaves.at(-1)+1));pole(h=>at(.03,h),.035)
}
// 土手の斜面に付く白い横長の器具（308-1・312-3で同じ位置。用途は未確認）。
export function slopeBox(kit,[u,v],y,[du,dv]){
  const P=(s,h,d)=>[u+dv*s+du*d,y+h,v-du*s+dv*d],w=.36,f=(...q)=>kit.quad('paint',...q.map(k=>P(...k)),0xc9cbcc)
  f([-w,0,.2],[w,0,.2],[w,.16,.24],[-w,.16,.24]);f([-w,.16,.24],[w,.16,.24],[w,.24,-.12],[-w,.24,-.12])
  f([w,0,.2],[w,-.05,-.12],[w,.24,-.12],[w,.16,.24]);f([-w,-.05,-.12],[-w,0,.2],[-w,.16,.24],[-w,.24,-.12])
}
