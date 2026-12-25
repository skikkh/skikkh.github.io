// ペルーと日本の文様を並べた格子板。切り抜きの桟を一本ずつ立体にする（座標は一枚を0〜1とした比）。
const tau=2*Math.PI
const arc=(x,y,r,p,q,n)=>Array.from({length:n+1},(_,i)=>{const t=p+(q-p)*i/n;return [x+r*Math.cos(t),y+r*Math.sin(t)]})
export function motif(name){
 const s=[],put=(p,w=.045)=>s.push([p,w])
 if(name==='spiral'){
  const p=[];for(let i=0;i<=64;i++){const t=tau*(.15+3.35*i/64),r=.045+.4*i/64;p.push([.5+r*Math.cos(t),.5+r*Math.sin(t)])}put(p,.058)
 }else if(name==='flower'){
  for(let i=0;i<6;i++){const t=tau*i/6+tau/12,u=Math.cos(t),v=Math.sin(t)
   for(const d of [-1,1])put(Array.from({length:9},(_,j)=>{const r=.46*j/8,o=d*.095*Math.sin(Math.PI*j/8);return [.5+r*u-o*v,.5+r*v+o*u]}),.034)
   const n=t+tau/6;put([[.5+.46*u,.5+.46*v],[.5+.46*Math.cos(n),.5+.46*Math.sin(n)]],.034)}
  for(const [x,y] of [[0,0],[1,0],[0,1],[1,1]]){const t=Math.atan2(y-.5,x-.5);put([[.5+.42*Math.cos(t),.5+.42*Math.sin(t)],[x,y]],.034)}
 }else if(name==='waves'){
  for(let j=0;j<3;j++){put([[0,.045+j*.33],[1,.045+j*.33]],.05);for(let i=0;i<3;i++){const x=.17+i*.33,y=.2+j*.33;put([[x-.16,y-.14],[x-.13,y-.02],...arc(x,y,.105,Math.PI*.95,-Math.PI*.62,10),...arc(x+.015,y-.005,.05,-Math.PI*.7,Math.PI*.35,4)],.045)}}
 }else if(name==='ripples'){
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=.12+i*.25,y=.1+j*.25;put([[x-.12,y-.07],[x-.04,y-.05],[x-.02,y+.05],...arc(x+.05,y+.04,.06,Math.PI*.8,-Math.PI*.2,5)],.05)}
 }else if(name==='scales'){
  for(let j=0;j<4;j++)for(let i=0;i<=3;i++){const x=i/3+(j&1?-1/6:0),y=j*.25-.02;for(const r of[.165,.112,.058]){const a=arc(x,y,r,.08,Math.PI-.08,9).filter(([u,v])=>u>=0&&u<=1&&v>=0&&v<=1);if(a.length>1)put(a,.03)}}
 }else if(name==='lattice'){
  // 紗綾形。鉤の折れ返しを上下左右に反転して連ねる。
  const L=[[[0,.9],[.2,.9],[.2,.7],[.1,.7]],[[.1,.98],[.1,.8],[0,.8]],[[.3,1],[.3,.6],[0,.6]],[[.2,.6],[.2,.5]],[[.4,.9],[.4,.7],[.5,.7]],[[.3,.8],[.5,.8]],[[.5,1],[.5,.5]],[[.1,.5],[.5,.5]],[[.4,.6],[.4,.5]],[[.4,.6],[.5,.6]]]
  for(const p of L)for(const x of[0,1])for(const y of[0,1])put(p.map(([u,v])=>[x?1-u:u,y?1-v:v]),.052)
 }else if(name==='sun'){
  put(arc(.5,.5,.315,0,tau,30),.085);for(let i=0;i<16;i++){const t=tau*i/16,at=r=>[.5+r*Math.cos(t),.5+r*Math.sin(t)];put([at(.35),at(.375)],.075);put([at(.38),at(.41)],.046);put([at(.41),at(.455)],.02)}
 }
 return s
}
// 板の側を残し、四角い窓だけを抜く二種。[左,右,下,上]
const windows={
 squares:[[.22,.78,.8,.96],[.05,.27,.54,.74],[.4,.62,.42,.62],[.74,.95,.32,.52],[.4,.62,.05,.25]],
 pyramid:[...[0,1,2,3].map(i=>[.06+i*.11,.94-i*.11,.04+i*.105,.145+i*.105]),...[0,1,2,3].map(i=>[.06+i*.11,.94-i*.11,.855-i*.105,.96-i*.105])]
}
function plate(holes,put){
 const ys=[...new Set([0,1,...holes.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b)
 for(let i=1;i<ys.length;i++){
  const y=(ys[i-1]+ys[i])/2;let x=0
  for(const [a,b] of holes.filter(h=>h[2]<y&&h[3]>y).sort((p,q)=>p[0]-q[0])){if(a>x+1e-6)put(x,a,ys[i-1],ys[i]);x=Math.max(x,b)}
  if(x<1-1e-6)put(x,1,ys[i-1],ys[i])
 }
}
export function board(face,k,u0,y0,w,h,names,backing,rib,o0,o1,edge=.028){
 // names は上段から、各段は左から。
 const rows=names.length,cols=names[0].length,tw=w/cols,th=h/rows
 face.panel(k,u0,u0+w,y0,y0+h,o0,backing)
 names.forEach((row,j)=>row.forEach((name,i)=>{
  const x=u0+i*tw,y=y0+(rows-1-j)*th,q=Math.min(tw,th),ox=x+(tw-q)/2,oy=y+(th-q)/2
  const wide=name==='lattice'||name==='waves'||name==='scales'||name==='ripples'
  if(windows[name]){plate(windows[name],(a,b,c,d)=>face.slab(k,x+a*tw,x+b*tw,y+c*th,y+d*th,o0,o1,rib));return}
  for(const [p,t] of motif(name))face.stroke(k,p.map(([u,v])=>wide?[x+u*tw,y+v*th]:[ox+u*q,oy+v*q]),t*q,o0,o1,rib)
 }))
 for(let i=0;i<=cols;i++)face.slab(k,u0+i*tw-edge/2,u0+i*tw+edge/2,y0,y0+h,o0,o1,rib)
 for(let j=0;j<=rows;j++)face.slab(k,u0,u0+w,y0+j*th-edge/2,y0+j*th+edge/2,o0,o1,rib)
}
