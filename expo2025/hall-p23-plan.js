// P23 オーストリア館 1階展示の平面と歩行範囲。u は正面に沿って右、v は館内から前庭へ向かう向き、単位はm。
// austria-walk.js の localPoint と同じ軸。壁の線は公式の展示平面図を外壁5点の射影変換で戻した値。
export const FLOOR=.02,EYE=1.67
const S=1.000397
export const world=(u,y,v)=>[157.799+(.674*u-.739*v)/S,y,107.229+(.739*u+.674*v)/S]
export const local=(x,z)=>{x-=157.799;z-=107.229;return [.674*x+.739*z,-.739*x+.674*z]}
// 入口はPLATEAUで独立した2枚扉の面。出口は平面図の前室と外観写真の照合による推定（±0.8m）。
export const entry={a:[.482,6.862],m:[1.331,6.733],b:[2.181,6.528],h:2.35}
export const exit={left:-6.4,right:-4.75,v:4.735,h:2.35}

export const red1=[[-2.36,4.56],[-2.47,4.02],[-2.25,3.56],[-1.95,3.06],[-1.68,2.82],[-1.26,2.56],[-.65,2.2],[-.09,1.74],[.45,1.25],[.87,.7],[1.26,.14],[1.57,-.47],[1.79,-1.12],[1.94,-1.81],[1.96,-2.56],[1.88,-3.2],[1.82,-3.9],[1.89,-4.66],[2.08,-5.39],[2.4,-5.92],[2.93,-6.44],[3.46,-6.86]]
export const red2=[[3.46,-6.86],[2.78,-6.71],[2.2,-6.55],[1.47,-6.65],[.8,-6.9],[.4,-7.17],[-.16,-7.71],[-.73,-8.26],[-1.33,-8.71],[-1.97,-9.06],[-2.66,-9.26],[-3.39,-9.37],[-4.14,-9.37],[-4.91,-9.33],[-5.73,-9.09],[-6.57,-8.75],[-7.4,-8.42],[-8.26,-7.95],[-8.47,-7.71]]
export const white1=[[-4.46,-11.69],[-3.91,-12.06],[-3.37,-12.27],[-2.44,-12.36],[-1.28,-12.2],[.12,-11.82],[1.45,-11.25],[2.44,-10.6],[3.15,-10.05],[4,-9.11],[4.75,-7.95],[5.16,-7.05],[5.12,-6.5],[4.74,-6.05],[4.46,-5.62]]
export const white2=[[-9.24,.81],[-10.36,-.27],[-11.09,-1.32],[-11.74,-2.78],[-12.03,-4.25],[-11.97,-5.61],[-11.71,-6.66],[-11.34,-7.69],[-10.89,-8.6],[-10.3,-9.42],[-9.66,-10.12],[-8.97,-10.81],[-8.05,-11.44],[-7.05,-11.92],[-6.06,-12.29],[-5.05,-12.47]]
export const blue1=[[4.46,-5.62],[4.6,-4.95],[4.95,-4.2],[5.39,-3.9],[5.8,-3.49],[6.14,-2.93],[6.37,-2.17],[6.46,-1.12],[6.42,-.31],[6.09,.6],[5.67,1.58],[5.2,2.45],[4.7,3.3],[4.15,3.88],[3.6,4.2],[2.95,4.42],[2.2,4.53],[1.3,4.56],[.42,4.56]]
// 第3室の円。中央柱は円の中心、操作卓と長椅子は赤い床の円に沿う。
export const ring={u:-4.45,v:-2.5,r:5.1,from:-134.3,to:124.2}
export const deskRing={u:-6.9,v:-1.5,red:2.5,desk:[2.36,3.0],bench:[3.06,3.6],from:-93,to:50,benchFrom:-74,benchTo:37}
const rad=Math.PI/180
export const polar=(c,r,a)=>[c.u+r*Math.cos(a*rad),c.v+r*Math.sin(a*rad)]
export const arc=(c,r,a,b,step=6)=>{
 const n=Math.max(2,Math.ceil(Math.abs(b-a)/step))
 return Array.from({length:n+1},(_,i)=>polar(c,r,a+(b-a)*i/n))
}
export const stage={u:2.72,v:2.6,r:1.75,h:.27}
// 音符の柱。頭の円盤は柱の南側に付き、入口側に分野名、裏側に円形画面。
export const notes=[
 {pole:[2.69,-9.62],head:[2.6,-9.1],key:'人工知能'},
 {pole:[.95,-8.2],head:[.8,-7.7],key:'緑'},
 {pole:[-.52,-10.86],head:[-.6,-10.34],key:'健康'},
 {pole:[-2.41,-10.42],head:[-2.47,-9.9],key:'移動'},
 {pole:[-5.18,-10.62],head:[-5.12,-10.1],key:'創造'}
]
// 似顔絵の円形端末。W2に沿う弧長の割合。
export const portraits=[.585,.645,.71,.775]

// 塞がった什器を除く前の歩行可能な多角形。扉の辺だけは壁の余白をとらない。
export const exitSide=[[-4.6,4.57],[-4.66,3.95],[-5.02,3.3],[-5.75,2.86],[-6.6,2.62]]
const loop=[
 [2.12,6.4],[2.93,6.05],[3.28,4.86],[3.2,4.72],[.42,4.72],
 ...blue1.slice().reverse(),...white1.slice(0,-1).reverse(),
 [-4.52,-12.5],...white2.slice().reverse(),
 [-10.24,2.22],[-9.17,4.57],[exit.left,4.57],[exit.left,exit.v],[exit.right,exit.v],[exit.right,4.57],
 ...exitSide,...arc(ring,ring.r,ring.to,ring.from),
 ...red2.slice().reverse(),...red1.slice(0,-1).reverse(),
 [-2.42,4.8],[-1.88,5.42],[-1.28,5.92],[-.36,6.5],entry.a,entry.m,entry.b
]
export const route=loop
const gates=new Set()
for(const [i,p] of loop.entries()){
 const q=loop[(i+1)%loop.length]
 if(p===entry.a&&q===entry.m||p===entry.m&&q===entry.b||p[0]===exit.left&&p[1]===exit.v)gates.add(i)
}
const edges=loop.map((p,i)=>[...p,...loop[(i+1)%loop.length]]).filter((_,i)=>!gates.has(i))
const far=(u,v,[a,b,c,d])=>{
 const x=c-a,z=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*z)/(x*x+z*z||1)))
 return (u-a-t*x)**2+(v-b-t*z)**2
}
export function within(u,v,poly){
 let k=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))k=!k
 }
 return k
}
const body=[[-13.05,-14.36],[13.05,-14.36],[13.05,4.74],[3.46,4.74],[3.05,6.2],[2.19,6.54],[1.33,6.74],[.48,6.87],[-.47,6.83],[-1.55,6.12],[-2.24,5.54],[-2.92,4.74],[-9.22,4.74],[-13.05,-3.17]]
// 扉の外側だけ前庭の高さを返す。その先は既設の会場の判定へ渡す。
const porch=[[entry.a,[.3,8.15],[2.75,7.75],entry.b],[[exit.left,exit.v],[-6.75,6.3],[-4.4,6.3],[exit.right,exit.v]]]
const facade=[[-9.22,4.74,exit.left,4.74],[exit.right,4.74,-2.92,4.74],[-.47,6.83,.482,6.862],[2.181,6.528,3.05,6.2]]
// 開いた扉板。蝶番から先端まで。
export const leaves=[
 [entry.a,[.2,7.66]],[entry.b,[2.72,7.18]],
 [[exit.left,4.74],[-6.56,5.54]],[[exit.right,4.74],[-4.59,5.54]]
]
const gap=.25,g2=gap*gap
export const consoles=[]
function blocked(u,v){
 // 円環の投影面は黒幕より最大0.26m手前に重なる。
 {const x=u-ring.u,z=v-ring.v,a=Math.atan2(z,x)/rad;if(x*x+z*z>4.55**2&&x*x+z*z<5.2**2&&a>ring.from+1&&a<ring.to-1)return true}
 if((u-stage.u)**2+(v-stage.v)**2<(stage.r+gap)**2)return true
 const du=u-deskRing.u,dv=v-deskRing.v,r=Math.hypot(du,dv)
 if(r>deskRing.desk[0]-gap&&r<deskRing.bench[1]+gap){
  const a=Math.atan2(dv,du)/rad,m=gap/r/rad
  const outer=r>deskRing.desk[1]+gap
  if(outer?a>deskRing.benchFrom-m&&a<deskRing.benchTo+m:a>deskRing.from-m&&a<deskRing.to+m)return true
 }
 for(const {pole:[a,b],head:[c,d]} of notes)if(far(u,v,[a,b,2*c-a+(a-c)*.3,2*d-b+(b-d)*.3])<(.13+gap)**2)return true
 for(const [a,b] of consoles)if((u-a)**2+(v-b)**2<(.4+gap)**2)return true
 return false
}
// 返却値は床の高さ、false は壁と什器、undefined は館の担当範囲外。
export function level(x,z,eye){
 if(x<143||x>178||z<87||z>120||!(eye<2.95||Math.abs(eye-EYE-CAFE)<1.15))return
 const [u,v]=local(x,z)
 if(eye>2.95)return upstairs(u,v)
 for(const [a,b] of leaves)if(far(u,v,[...a,...b])<.23*.23)return within(u,v,body)?false:v<8.4?false:undefined
 for(const yard of porch)if(within(u,v,yard)){
  for(const wall of facade)if(far(u,v,wall)<g2)return false
  return 0
 }
 if(!within(u,v,body))return
 if(!within(u,v,loop))return false
 for(const wall of edges)if(far(u,v,wall)<g2)return false
 return blocked(u,v)?false:FLOOR
}
// 曲線を等間隔に近い点へ。面の正面から見て左から右へ進む向きにそろえる。
export function curve(points,step=.3,front){
 let list=points
 if(front){
  const i=points.length>>1,[a,b]=points[i-1],[c,d]=points[i]
  if(-(d-b)*(front[0]-(a+c)/2)+(c-a)*(front[1]-(b+d)/2)<0)list=points.slice().reverse()
 }
 const fine=[]
 for(let i=0;i<list.length-1;i++){
  const p=list[Math.max(0,i-1)],q=list[i],r=list[i+1],s=list[Math.min(list.length-1,i+2)]
  for(let j=0;j<12;j++){
   const t=j/12,f=[0,1].map(k=>.5*(2*q[k]+(r[k]-p[k])*t+(2*p[k]-5*q[k]+4*r[k]-s[k])*t*t+(3*q[k]-p[k]-3*r[k]+s[k])*t*t*t))
   fine.push(f)
  }
 }
 fine.push(list.at(-1))
 const run=[0]
 for(let i=1;i<fine.length;i++)run.push(run[i-1]+Math.hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]))
 const length=run.at(-1)
 function at(s,off=0){
  s=Math.max(0,Math.min(length,s))
  let i=1
  while(i<run.length-1&&run[i]<s)i++
  const t=(s-run[i-1])/(run[i]-run[i-1]||1),a=fine[i-1],b=fine[i]
  const c=fine[Math.max(0,i-2)],d=fine[Math.min(fine.length-1,i+1)]
  let x=d[0]-c[0],z=d[1]-c[1];const l=Math.hypot(x,z);x/=l;z/=l
  return {u:a[0]+(b[0]-a[0])*t-z*off,v:a[1]+(b[1]-a[1])*t+x*off,n:[-z,0,x],s}
 }
 const count=Math.max(1,Math.ceil(length/step))
 return {length,at,points:Array.from({length:count+1},(_,i)=>at(length*i/count))}
}
const west=curve(white2,.3,[-7,-3])
for(const f of portraits){const p=west.at(west.length*f,.22);consoles.push([p.u,p.v])}

// 3階のカフェ。床と入口の凹部、側面の窓は外壁の面、屏風の曲面壁・酒台・卓は会期写真2枚を屏風1枚の実寸
// （幅0.607m、高さ1.82m）で同じ平面へ合わせた位置（±0.4m）。前庭側の壁の線は写真に入らず推定。
export const CAFE=5.5927
export const bow={u:-5.75,v:-3.96,r:9.65,first:19.4,panel:.607,count:8,low:.555,h:1.82}
export const cafeDoor={left:10.82,right:12.5,outer:2.02,inner:1.9,h:2.05}
export const recess={left:9.41,right:12.55,front:4.73,open:10.411,h:2.448}
export const bar={left:2.76,right:6.2,front:-8.7,back:-11.5,h:2.06}
export const panes=[[-1.21,1.58],[-5.22,-1.6],[-8.41,-5.62]].map(([from,to])=>({from,to,low:.587,high:2.881}))
export const cafeRoom=[...arc(bow,bow.r,-29.4,26,2.77),[2.5,1.05],[2.5,2.35],[3.74,4.5],[9.3,4.5],[9.3,cafeDoor.inner],[12.9,cafeDoor.inner],[12.9,bar.front]]
// 丸卓は左右または前後、角卓は左右に椅子が向き合う。
const across=[[-.42,0],[.42,0]],along=[[0,-.35],[0,.35]]
export const tables=[
 ...[[5.1,-1],[5.3,-2.35],[5.3,-3.65],[5.25,-5.05],[5.35,-6.4]].map(p=>({p,round:.3,seats:across})),
 ...[[7.4,-.8],[7.4,-2.1],[7.36,-3.35],[7.25,-4.7],[7.1,-6]].map(p=>({p,half:[.4,.3],seats:across})),
 ...[[9.4,-.85],[9.25,-2.6],[9.05,-4.45],[8.95,-6]].map(p=>({p,round:.3,seats:along})),
 {p:[11.38,-2.07],half:[.43,.3],seats:[[-.55,0]]}
]
export const sofas=[{v:-.62,face:1,from:11.35,to:12.82},{v:-1.32,face:-1,from:11.35,to:12.82},{v:-2.92,face:1,from:11.35,to:12.82}]
export const stool={p:[11.7,.4],r:.31}
export const sake={table:[3.05,1.2],large:[3.02,1.78],small:[3.12,.66]}
export const pot=[12.5,.62]
export const queue={posts:[[10.6,3.75],[10.6,2.75]],board:[9.98,2.62]}
const cafeEdges=cafeRoom.map((p,i)=>[...p,...cafeRoom[(i+1)%cafeRoom.length]]).flatMap(w=>w[1]===cafeDoor.inner&&w[3]===cafeDoor.inner?[[w[0],w[1],cafeDoor.left,w[1]],[cafeDoor.right,w[1],w[2],w[3]]]:[w])
const rounds=[[...stool.p,stool.r+.2],[...sake.table,.5],[...sake.large,.5],[...sake.small,.42],[...pot,.42],...queue.posts.map(p=>[...p,.24]),[...queue.board,.44],[...polar(bow,bow.r+.05,21.7),.42]]
// 奥と左の幕のひだ、列の柱を結ぶ帯、ソファーの奥、鉢の脇は入れない。
const boxes=[[7.1,12.9,-8.7,-8.24],[2.5,2.98,1.9,2.7],[10.4,10.8,2.6,3.9],[11.15,13,-2.45,-1.7],[12.3,13,-.15,.3],[12.3,13,.9,1.05]]
for(const {p,round,half,seats} of tables){
 if(round)rounds.push([...p,round+.2])
 else boxes.push([p[0]-half[0]-.2,p[0]+half[0]+.2,p[1]-half[1]-.2,p[1]+half[1]+.2])
 for(const [x,z] of seats)rounds.push([p[0]+x*1.05,p[1]+z*1.05,.42])
}
for(const {v,from,to} of sofas)boxes.push([from-.2,to+.2,v-.35-.18,v+.35+.18])
function upstairs(u,v){
 if(!within(u,v,body)&&v<recess.front)return
 const {left,right,inner,outer}=cafeDoor
 // 踊り場との重なりは外階段側の判定と0.05mだけ重ねる。
 if(v>5.06)return
 if(v>4.45){
  if(u>recess.open+.23&&u<recess.right-.23)return CAFE
  return v>recess.front?undefined:false
 }
 if(v>inner+.02&&u>9.35){
  if(v<outer+.24?u<left+.2||u>right-.2:u<recess.left+.25||u>recess.right-.25)return false
 }else{
  if(!within(u,v,cafeRoom)&&!(v>inner-.3&&u>left&&u<right))return false
  for(const wall of cafeEdges)if(far(u,v,wall)<g2)return false
 }
 for(const [a,b,r] of rounds)if((u-a)**2+(v-b)**2<r*r)return false
 for(const [a,b,c,d] of boxes)if(u>a&&u<b&&v>c&&v<d)return false
 return CAFE
}
