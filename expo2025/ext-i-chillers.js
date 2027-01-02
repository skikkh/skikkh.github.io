// 設備棟の南の冷却設備2列、その間を渡る管、東の白い板の塀、単管の枠。
// 位置、長さ、高さは会場の測量点群（誤差0.1m前後）。形は協会の360度実写160番（0、1）と159番。
// 北の列の操作箱3つのうち両端は大阪市の空中写真、中央は実写160番の向きと間隔から（誤差0.5m前後）。
const PIPE=[.62,.635,.65],STEEL=[.50,.51,.525],WHITE=[.80,.805,.80],DARK=[.14,.145,.155],LOUVRE=[.53,.55,.57],BASE=[.56,.56,.55]
// [中心X, 中心Z, 向き, 長さ, 送風機の数, 操作箱のある側, 箱の奥行きの始まり, 箱の長手の範囲, 管の奥行き, 管の高さ2つ]
export const chillers=[
 {x:415.56,z:-223.56,turn:16.3,L:18.5,n:9,side:1,box:1.95,boxes:[[-6,-3],[0,3],[5.97,8.97]],pipe:3,pipeY:[.62,1.12]},
 {x:413.25,z:-213.97,turn:16.3,L:24.5,n:12,side:1,box:2.4,boxes:[[-7.65,-4.65],[.9,3.9],[8.75,11.85]],pipe:-2.5,pipeY:[.72,1.35]}
]
export const chillerBody={W:3.5,foot:.5,low:1.15,top:3.85,fan:4.27,motor:4.42}
export const screenWall=[[428.03,-224.2],[426.42,-218.7],3.12]
export const pipeFrame=[[431.95,-222.7],[433.65,-222.2],[433.45,-221.2],[431.65,-221.7]]
export function coolingYard(base){
 const deg=Math.PI/180,{W,foot,low,top,fan,motor}=chillerBody,h=W/2
 for(const t of chillers){
  const g=base(t.x,t.z,t.turn),w=t.L/t.n,H=t.L/2
  // コンクリートの台、鉄骨の脚、下の枠。
  g.box(-H-.15,H+.15,-.03,foot,-h-.15,h+.15,BASE)
  for(let i=0;i<=t.n;i++){const a=-H+i*w;for(const b of [-h+.06,0,h-.06])g.box(a-.05,a+.05,foot,low,b-.05,b+.05,STEEL)}
  for(const b of [-h+.06,h-.06])for(const y of [foot+.05,low-.06])g.box(-H,H,y-.05,y+.05,b-.04,b+.04,STEEL)
  for(const s of [-1,1])for(const e of [-1,1])g.tube([s*(H-.02),foot+.1,e*.1],[s*(H-.02),low-.1,e*(h-.15)],.03,STEEL,6)
  // 胴の中は暗く、外に横の羽根。上と下に枠。
  g.box(-H+.06,H-.06,low,top-.02,-h+.16,h-.16,DARK)
  for(const s of [-1,1]){
   const m=15,d=(top-.18-low)/m
   for(let j=0;j<m;j++){const y=low+.04+j*d,o=s*h,q=s*(h-.13),k=LOUVRE.map(v=>v*(j%2?.50:.58));s>0?g.face([-H,y,o],[H,y,o],[H,y+d*.8,q],[-H,y+d*.8,q],k):g.face([H,y,o],[-H,y,o],[-H,y+d*.8,q],[H,y+d*.8,q],k)}
   g.box(-H-.04,H+.04,top-.16,top,s*h-.07,s*h+.07,LOUVRE)
   for(let i=0;i<=t.n;i++){const a=-H+i*w;g.box(a-.045,a+.045,low,top-.1,s*h-.05,s*h+.05,LOUVRE)}
  }
  g.box(-H,H,top-.06,top,-h,h,LOUVRE)
  // 両端の波板。山と谷を29本ずつ。
  for(const s of [-1,1])for(let j=0;j<29;j++){
   const p=W/29,a=-h+j*p,o=s*(H+.07),q=s*(H+.02),f=(b0,b1,x0,x1,k)=>s>0?g.face([x0,low,b1],[x1,low,b0],[x1,top-.03,b0],[x0,top-.03,b1],k):g.face([x0,low,b0],[x1,low,b1],[x1,top-.03,b1],[x0,top-.03,b0],k)
   const L=LOUVRE,M=LOUVRE.map(v=>v*.86);s>0?(f(a,a+p*.5,o,o,L),f(a+p*.5,a+p*.65,q,o,M),f(a+p*.65,a+p*.85,q,q,M),f(a+p*.85,a+p,o,q,M)):(f(a,a+p*.5,o,o,L),f(a+p*.5,a+p*.65,o,q,M),f(a+p*.65,a+p*.85,q,q,M),f(a+p*.85,a+p,q,o,M))
  }
  // 丸い送風機の筒と、ベルトの覆いと電動機。
  for(let i=0;i<t.n;i++){
   const a=-H+(i+.5)*w,N=18,r=.93,R=.88,on=(j,y,q)=>[a+q*Math.cos(j/N*2*Math.PI),y,q*Math.sin(j/N*2*Math.PI)]
   for(let j=0;j<N;j++){g.face(on(j+1,top,r),on(j,top,r),on(j,fan,R),on(j+1,fan,R),STEEL.map(v=>v*1.12));g.face(on(j,top,R-.03),on(j+1,top,R-.03),on(j+1,fan,R-.03),on(j,fan,R-.03),DARK);g.face(on(j+1,top+.12,R-.03),on(j,top+.12,R-.03),on(j,top+.12,.01),on(j+1,top+.12,.01),[.10,.105,.11])}
   g.box(a-.11,a+.11,fan-.02,fan+.07,-h+.35,.18,STEEL);g.box(a-.2,a+.2,fan-.28,motor,-h+.25,-h+.68,LOUVRE)
  }
  // 白い操作箱。前に扉の合わせ目。
  for(const [a,b] of t.boxes){
   const p=t.box,q=p+.5;g.box(a,b,foot-.1,3.05,p,q,WHITE);g.box(a-.03,b+.03,-.03,foot-.1,p-.03,q+.03,BASE);g.box(a-.78,a-.06,.3,1.4,p+.05,q-.05,WHITE)
   for(let j=0;j<=4;j++)g.box(a+(b-a)*j/4-.008,a+(b-a)*j/4+.008,foot,3,q,q+.012,STEEL)
  }
  // 保温された太い管2本と受けの脚。
  for(const y of t.pipeY){g.tube([-H-.1,y,t.pipe],[H+.4,y,t.pipe],.21,PIPE,12);for(const [e,o] of [[-H-.1,-1],[H+.4,1]])for(let i=0;i<12;i++){const c=j=>[e,y+.21*Math.cos(j*Math.PI/6),t.pipe+.21*Math.sin(j*Math.PI/6)],m=[e,y,t.pipe];o>0?g.face(m,c(i),c(i+1),c(i+1),PIPE):g.face(m,c(i+1),c(i),c(i),PIPE)};for(let i=0;i<t.n;i++){const a=-H+(i+.5)*w,s=Math.sign(t.pipe);if(!t.boxes.some(([p,q])=>s===t.side&&a>p-.9&&a<q+.1))g.tube([a,y,t.pipe],[a,low+.1,s*(h-.1)],.1,PIPE,7)}}
  for(let a=-H+.4;a<H;a+=3)for(const o of [-.27,.27])g.box(a-.04,a+.04,-.03,t.pipeY[1]-.2,t.pipe+o-.04,t.pipe+o+.04,STEEL)
 }
 // 2列の間を渡る管。南の列の管から立ち上がり、北の列の管へ下りる。
 {const g=base(chillers[1].x,chillers[1].z,chillers[1].turn)
  for(const [a,b] of [[10.65,-5.4],[-2.05,-6]]){
   const r=.18,y=2.32,c=.3,bend=(p,q,m)=>{let o=p;for(let i=1;i<=5;i++){const t=i/5,n=p.map((v,j)=>v*(1-t)**2+2*m[j]*t*(1-t)+q[j]*t*t);g.tube(o,n,r,PIPE,12);o=n}}
   g.tube([a,1.35,-2.5],[a,y-c,-2.5],r,PIPE,12);bend([a,y-c,-2.5],[a,y,-2.5-c],[a,y,-2.5]);g.tube([a,y,-2.5-c],[a,y,b+c],r,PIPE,12)
   bend([a,y,b+c],[a,y-c,b],[a,y,b]);g.tube([a,y-c,b],[a,1.12+c,b],r,PIPE,12);bend([a,1.12+c,b],[a,1.12,b-c],[a,1.12,b]);g.tube([a,1.12,b-c],[a,1.12,-6.9],r,PIPE,12)
  }}
 // 白い板の塀。南から3分の2に合わせ目。裏に控えの脚。
 {const [[x,z],[u,v],H]=screenWall,L=Math.hypot(u-x,v-z),g=base(x,z,Math.atan2(v-z,u-x)/deg),m=L/3
  for(const [a,b] of [[0,m-.03],[m+.03,L]])g.box(a,b,.05,H,-.04,.04,WHITE)
  g.box(m-.045,m+.045,-.03,H+.02,-.02,.03,STEEL)
  for(const a of [.05,m,(m+L)/2,L-.05]){g.box(a-.04,a+.04,-.03,H-.05,.04,.12,STEEL);g.tube([a,H*.62,.1],[a,.02,1.0],.03,STEEL,6);g.box(a-.05,a+.05,-.03,.05,.04,1.05,STEEL)}}
 // 管を支える単管の枠。
 {const r=.035,p=pipeFrame,g=base(0,0,0)
  p.forEach(([x,z],i)=>{const [u,v]=p[(i+1)%4];g.tube([x,-.03,z],[x,3.3,z],r,PIPE,7);for(const q of [2.45,3.15])g.tube([x,q,z],[u,q,v],r,PIPE,7)})
  g.tube([p[3][0],.5,p[3][1]],[p[2][0],2.45,p[2][1]],r*.7,PIPE,6);g.tube([p[3][0],2.45,p[3][1]],[p[2][0],.5,p[2][1]],r*.7,PIPE,6)}
 // 白い箱（X439）の前の太い立て管と、箱ぞいの2本。
 {const g=base(439,-224.5,14);g.tube([-4.7,0,2.3],[-4.7,3.25,2.3],.19,PIPE,12);g.tube([-4.7,2.7,2.3],[3.2,2.7,2.3],.17,PIPE,12);g.tube([-4.7,1.85,2.3],[3.2,1.85,2.3],.12,PIPE,10)
  for(const a of [-1.8,.6,3])for(const b of [2.08,2.52])g.box(a-.03,a+.03,-.03,2.52,b-.03,b+.03,STEEL)}
}
