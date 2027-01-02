// アイルランド館の前庭。砂利の続き、自然石、砂利の中の低い草。
// 根拠: 協会の360度実写 190・191（足元の画素から位置と高さを出した）、2025年の空中写真（砂利の範囲）。
// 舗装の縁と、館の壁の足元。間を砂利で埋める。会場座標 X, Z。
const edge=[[245.9,-107.52],[247.5,-107.59],[248.87,-107.64],[250.98,-107.77],[252.64,-107.83],[254.43,-107.98],[255.78,-108.06],[256.91,-108.15],[257.64,-108.28],[258.82,-108.56],[261.1,-108.9],[262.91,-109.41],[265.56,-110.17],[267.7,-111.3],[269.9,-112.55],[272.04,-114.85],[273.15,-116.85],[273.72,-119.6],[273.3,-125.6]]
const foot=[[245.9,-113.6],[247,-112.6],[248,-111.2],[250.2,-109.95],[252.3,-109.62],[253.9,-109.65],[255.1,-109.9],[256.2,-110.4],[257.45,-111.35],[258.6,-112.9],[259.7,-115.4],[260.6,-116.2],[261.4,-116.2],[262.6,-116.5],[264,-116.95],[265.6,-118.2],[266.7,-120.3],[267.3,-122.8],[267.6,-125.6]]
// X, Z, 幅, 奥行, 高さ, 向き, 青み
const rocks=[[257.55,-108.8,1.15,.8,.53,.2,0],[259.75,-110.1,.75,.6,.46,1.1,0],[260.28,-110.95,.55,.45,.29,2.3,0],[259.4,-112.3,1.15,.8,.39,.7,0],[260.4,-114.85,.85,.6,.5,1.9,1],[262.6,-114.85,1.05,.7,.38,.1,0],[264.2,-116.55,.7,.6,.42,.9,0]]
// X, Z, 丈
const clumps=[[256.3,-108.2,.26],[256.85,-108.7,.23],[257.97,-108.6,.23],[259.06,-108.6,.35],[259.9,-108.7,.43],[260.3,-117.3,.41],[265.9,-113.1,.3],[271.03,-117.1,.17],[269.4,-123.3,.34],[270.4,-124.2,.46],[252.93,-107.98,.22],[252.41,-108.1,.14],[253.65,-108.3,.3],[253.76,-108.67,.42],[255.02,-108.25,.18],[255.81,-108.47,.14],[256.32,-109.04,.28],[256.86,-108.94,.14],[257.64,-108.53,.17]]
const dice=seed=>{let s=seed>>>0;return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}

const rim=x=>{let i=1;while(i<edge.length-1&&edge[i][0]<x)i++;const [a,b]=edge[i-1],[c,d]=edge[i];return b+(d-b)*(x-a)/(c-a)}
// 前庭にある草だけを外し、測った位置の低い株へ置き換える。土の高さは変えない。
export function courtPlants(cells,key,ground){
 for(const [a,b] of [[30,-14],[31,-14],[32,-14]]){
  const t=cells.get(key(a,b));if(!t||t.shadowOnly)continue
  for(let i=0;i<1600;i++){const x=t.x+(i%40+.5)/5,z=t.z+(Math.floor(i/40)+.5)/5;if(!(x>245.2&&x<263&&z< -107&&z> -114.5))continue
   if(t.grass)t.grass[i]=0
   // 土の緑をやめて砂利の下地にする。舗装へ出た升は土から外す。
   if(t.data[4*i])t.data[4*i]=z>rim(x)-.1?0:4
   if(!t.data[4*i])t.data[4*i+1]=t.data[4*i+2]=t.data[4*i+3]=0}
 }
 const rand=dice(261230)
 function plant(x,z,h){
  const t=cells.get(key(Math.floor(x/8),Math.floor(z/8)));if(!t||t.shadowOnly)return
  const turn=6.283*rand(),w=h*(.8+.3*rand())
  ;(t.bank??=[]).push(x,ground(x,z)-.009,z,w,h+.009,turn,.98+.09*Math.cos(turn),.99+.05*Math.sin(turn),0)
 }
 for(const [x,z,h] of clumps)plant(x,z,h)
 // 壁ぎわの帯。舗装側の余白は、180度の向きに写る株の根元の位置から。
 for(let k=0;k<10;k++){
  const [ax,az]=foot[k],[bx,bz]=foot[k+1],l=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l,deep=k<3?Math.max(1.6,ax<248?4.6-.9*k:2.1):k<8?.8:.45
  for(let s=0;s<l;s+=.17)for(let d=.3;d<deep+.15;d+=.19){
   // 帯の外側は、株ごとに出入りを付ける。
   if(rand()<(d>deep-.3?.45:.08))continue
   if(k<3&&az+(bz-az)*s/l+nz*d>-108)continue
   const u=s+.16*(rand()-.5),v=d+.16*(rand()-.5),x=ax+(bx-ax)*u/l+nx*v,z=az+(bz-az)*u/l+nz*v
   plant(x,z,(.4+.34*rand())*(v>deep-.25?.6:1))
  }
 }
}

// 既にある砂利の面の頂点へ書き足す。同じ材質なので、塗りの式は増えない。
// inner(x,z): 元の砂利の内側へ入った長さ。
export function courtGravel(pos,color,uv,ix,ground,inner){
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],line=[]
 for(let i=0;i+1<edge.length;i++){
  const n=Math.ceil(Math.hypot(edge[i+1][0]-edge[i][0],edge[i+1][1]-edge[i][1])/.3)
  // 舗装の下地の細い縁を残さないよう、外へ0.13m広げる。
  const l=Math.hypot(edge[i+1][0]-edge[i][0],edge[i+1][1]-edge[i][1]),ox=-(edge[i+1][1]-edge[i][1])/l*.13,oz=(edge[i+1][0]-edge[i][0])/l*.13
  for(let j=0;j<n;j++){const p=mix(edge[i],edge[i+1],j/n);line.push([[p[0]+ox,p[1]+oz],mix(foot[i],foot[i+1],j/n)])}
 }
 line.push([edge.at(-1),foot.at(-1)])
 const m=26,k0=pos.length/3,hide=[]
 for(const [a,b] of line)for(let j=0;j<=m;j++){
  const [x,z]=mix(a,b,(j/m)**1.25),gap=Math.hypot(x-a[0],z-a[1]),g=ground(x,z),deep=inner(x,z)
  pos.push(x,Math.max(0,g)+.002+.007*Math.min(1,gap*4.5)*(deep>0?0:1),z);uv.push(gap,z)
  color.push(.652,.597,.538);hide.push(deep>.4&&g<.012)
 }
 for(let i=1;i<line.length;i++)for(let j=1;j<=m;j++){
  const a=(i-1)*(m+1)+j-1,b=a+1,c=a+m+1,d=c+1
  for(const t of [[a,b,d],[a,d,c]])if(!t.every(q=>hide[q])){
   // 面の表を上へそろえる。
   const [p,q,r]=t.map(v=>3*(v+k0)),up=(pos[q+2]-pos[p+2])*(pos[r]-pos[p])-(pos[q]-pos[p])*(pos[r+2]-pos[p+2])
   ix.push(t[0]+k0,...(up>0?[t[1]+k0,t[2]+k0]:[t[2]+k0,t[1]+k0]))
  }
 }
}

// 自然石。輪を7段に分け、角と割れ目を乱して描く。outline は中心からの [x,z]。
export function rock(pos,color,uv,ix,x,z,outline,height,base,seed,blue=0){
 const rand=dice(seed),n=26,k=pos.length/3,wave=[1,2,3,5].map(f=>[f,rand()*6.283,.1/f**.6])
 const levels=[[1.03,-.09],[1.02,.1],[.93,.36],[.8,.62],[.62,.84],[.4,.95],[.17,1]]
 const lean=.13*(rand()-.5),dir=rand()*6.283
 const reach=a=>{
  const c=Math.cos(a),s=Math.sin(a);let best=.1
  for(let i=0;i<outline.length;i++){
   const [ax,az]=outline[i],[bx,bz]=outline[(i+1)%outline.length],e=bx-ax,f=bz-az,q=c*f-s*e;if(Math.abs(q)<1e-9)continue
   const t=(ax*f-az*e)/q,u=(ax*s-az*c)/q;if(t>0&&u>=0&&u<=1)best=Math.max(best,t)
  }
  return best
 }
 const put=(px,py,pz,shade,stain)=>{
  pos.push(px,py,pz);uv.push(-1,pz)
  const c=blue?[.50,.53,.55]:[.70-.13*stain,.655-.19*stain,.62-.25*stain]
  for(const v of c)color.push(v*shade)
 }
 levels.forEach(([r,h],l)=>{for(let i=0;i<n;i++){
  const a=6.2832*(i+.35*(l%2))/n;let w=1
  for(const [f,p,v] of wave)w+=v*Math.sin(f*a+p+l*.55)*(l?1:.6)
  w+=.11*(rand()-.5)
  const R=reach(a)*r*w,y=Math.max(-.06,height*(h+(l>2?lean*Math.cos(a-dir)*2:0)+(l>0?.09*(rand()-.5):0)))
  put(x+R*Math.cos(a),base+y,z+R*Math.sin(a),l===0?.6:l===1?.82:.95+.08*rand(),l>2?.55*Math.max(0,Math.sin(2*a+wave[1][1]))*rand():.12*rand())
 }})
 put(x,base+height*(1+lean*.5),z,1,.2)
 const L=levels.length
 for(let l=0;l+1<L;l++)for(let i=0;i<n;i++){const a=k+l*n+i,b=k+l*n+(i+1)%n;ix.push(a,b+n,b,a,a+n,b+n)}
 for(let i=0;i<n;i++)ix.push(k+(L-1)*n+i,k+L*n,k+(L-1)*n+(i+1)%n)
}
export function courtRocks(pos,color,uv,ix,ground){
 rocks.forEach(([x,z,w,d,h,turn,blue],i)=>{
  const c=Math.cos(turn),s=Math.sin(turn),o=[[-.5,-.2],[-.28,-.48],[.12,-.5],[.45,-.3],[.5,.12],[.3,.46],[-.1,.5],[-.42,.32]].map(([a,b])=>[a*w*c-b*d*s,a*w*s+b*d*c])
  rock(pos,color,uv,ix,x,z,o,h,Math.max(0,ground(x,z)),7717+i*331,blue)
 })
}
