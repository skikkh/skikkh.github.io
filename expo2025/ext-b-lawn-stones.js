// 西ゲートの芝の広場（B007）に無かった物: 横筋の入った石形の腰掛け2つ（白と橙）、面取りした生成りの石形、床の点検口の蓋。
// 協会の360度実写 962-2・3。立ち位置は空中写真で見分けられる物5つへの向きから逆算し（-377,-211.25）、足元の画素から位置と大きさを求めた（誤差0.4m前後）。
// 962の立ち位置は、銀の塔、灯の柱、黄色い機器箱、青い弓形の台の向きから解き直した（-376.8,-211.3、残り0.3度以内）。
// X, Z, 横の半径, 奥行きの比, 高さの半分, 右の向き（度）, 右上がりの度合い, 色
const seats=[[-385.76,-207.68,.52,.84,.34,248,.12,0xd9dddf],[-385.87,-208.80,.557,.76,.39,254.6,.30,0xe69b1c]]
export function lawnStones(w,ground){
 for(const [x,z,r,deep,h,deg,tilt,color]of seats){
  const y=ground(x,z),c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180),n=32,bands=15,P=[],F=[]
  // 横に積んだ帯。帯ごとに中央がふくらみ、間に溝が入る。橙の方は右が高く、左へ低くなる。
  for(let j=0;j<=bands*3;j++){
   const t=j/(bands*3),lift=Math.min(1,.62+t*2.4),shape=Math.pow(Math.max(0,1-Math.pow(Math.abs(2*t-.86)/1.14,2.6)),.5)*lift,groove=j%3?1:.955
   for(let i=0;i<n;i++){
    const a=i/n*2*Math.PI,k=shape*groove+.002,u=r*k*Math.cos(a)+r*tilt*(t-.4),v=r*deep*k*Math.sin(a)
    P.push([x+u*c-v*s,y+2*h*t*(1-tilt+tilt*u/r),z+u*s+v*c])
   }
  }
  for(let j=0;j<bands*3;j++)for(let i=0;i<n;i++){const A=j*n+i,B=j*n+(i+1)%n;F.push(A,A+n,B+n,A,B+n,B)}
  w.surface(P,F,color)
  w.collide([x-r*.3*c,z-r*.3*s],[x+r*.3*c,z+r*.3*s],r*1.3)
 }
 {
  // 面取りした石形。下すぼまりの腰と、手前へ傾いた広い面。962-3の輪郭と稜線から。
  const x=-381.15,z=-219.71,y=ground(x,z),a=-27.4*Math.PI/180,r=.574,H=.67,P=[],F=[]
  const loops=[[0,[-.7,-.5],[.3,-.55],[.7,-.05],[.55,.5],[-.1,.65],[-.65,.4]],[.17,[-.93,-.6],[.3,-.72],[.85,-.1],[.7,.6],[-.1,.8],[-.85,.5]],[.36,[-1,-.5],[.3,-.72],[1,-.1],[.8,.62],[-.1,.85],[-.92,.55]],[.75,[-.8,-.2],[.45,-.35],[.85,-.02],[.65,.4],[0,.6],[-.7,.4]],[1,[-.3,0],[.4,-.05],[.55,.08],[.4,.25],[0,.35],[-.3,.25]]]
  const g=loops.map(([h,...q])=>q.map(([u,v])=>[x+r*(u*Math.cos(a)-v*Math.sin(a)),y+H*h,z+r*(u*Math.sin(a)+v*Math.cos(a))]))
  const tri=(...q)=>{for(const p of q){F.push(P.length);P.push(p)}}
  for(let j=1;j<g.length;j++)for(let i=0;i<6;i++){const k=(i+1)%6;tri(g[j-1][i],g[j][i],g[j][k]);tri(g[j-1][i],g[j][k],g[j-1][k])}
  for(let i=1;i<5;i++)tri(g[4][0],g[4][i+1],g[4][i])
  w.surface(P,F,0xddd5bd);w.collide([x-.15,z],[x+.15,z],.8)
 }
 {const x=-390.4,z=-211.5,y=ground(x,z);w.box(x,y+.008,z,.78,.02,.78,.541,0x8e928f);w.box(x,y+.012,z,.72,.02,.72,.541,0xb9bdba)}
 // 芝と石床の境に置いた青い弓形の柔らかい台。2つ続きで長さ約4.1m、中央が高い。962-4、960-2、空中写真。
 {
  const A=[-361.5,-218.5],B=[-359.9,-214.75],l=Math.hypot(B[0]-A[0],B[1]-A[1]),e=[(B[0]-A[0])/l,(B[1]-A[1])/l],o=[-e[1],e[0]]
  for(const [s0,s1]of [[0,l/2-.012],[l/2+.012,l]]){
   const P=[],F=[],n=14,rim=[[-.42,0],[-.42,.8],[-.33,1],[.33,1],[.42,.8],[.42,0]]
   for(let i=0;i<=n;i++){
    const s=s0+(s1-s0)*i/n,h=.17+.40*Math.sin(Math.PI*s/l)
    for(const [d,k]of rim){const x=A[0]+e[0]*s+o[0]*d,z=A[1]+e[1]*s+o[1]*d;P.push([x,ground(x,z)+h*k,z])}
   }
   for(let i=0;i<n;i++)for(let j=0;j<5;j++){const a=i*6+j,b=a+6;F.push(a,a+1,b+1,a,b+1,b)}
   for(const [i,r]of [[0,0],[n,1]])for(let j=1;j<5;j++){const a=i*6;F.push(...(r?[a,a+j,a+j+1]:[a,a+j+1,a+j]))}
   w.surface(P,F,0x2f8fd2)
  }
  w.collide(A,B,.84)
 }
}
