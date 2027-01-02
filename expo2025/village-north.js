// フューチャーライフヴィレッジ北。公式254の木床を囲む148、149、151。
// 入口の両側を独立させ、庇が壁や通行判定に含まれないようにする。
import {along,at,buildPart,inside,length,mix,rad,side,within} from './wind-forms.js'
import {hedge,island,maker,villageSigns} from './ext-w-village-toilets.js'

const store=new WeakMap()
const small=[[1.013,26.436],[-1.467,26.837],[-2.18,25.633],[-1.806,24.224],[-.74,23.588],[.622,23.907],[1.302,25.012]]
// 中央を向く小棟の袖、主室の円弧、正面の柱芯。
const left=[ [2.68,27.19],[3.384,27.163],[4.056,28.205],[4.443,28.697],[3.828,29.059] ]
const right=[ [2.541,32.936],[2.25,33.181],[2.095,33.958],[1.026,34.246],[.418,33.733] ]
const centers=[[9.236,26.342],[6.88,34.992]]
const west=[-2.47,24.5],east=[-2.65,25.92]
const rail=[[3.978,30.016],[4.155,31.989]]
const screen=[[.19,33.61],[-.365,34.87],[-.275,36.08],[.402,37.118]]
export const shrubs=[
 [west,east,.43,1.21,[1,0,1,1]],[east,[-1.74,27.03],.41,1.2,[1,3,3,1]],
 [[2.41,25.45],[2.362,27.055],.34,1.43,[0,4,4,4,1,0]],
 [[3.745,29.185],[5.373,29.315],.4,1.36,[4,0,4,4,0,4]],
 [[2.483,32.721],[3.541,33.063],.34,1.34,[0,4,0,4]],
 [screen[0],screen[1],.386,1.25,[2,1,1,2]],[screen[1],screen[2],.38,1.27,[1,4,2,4]],
 [screen[2],screen[3],.29,1.24,[0,1,0,2]]
]
const stakes=[[-.838,29.84,.52],[-.647,30.996,.275],[.293,29.173,.32],[.67,30.56,.268],[1.029,29.767,.26],[.708,31.473,.263]]
const sweep=(p,r,lo,hi,n=32)=>Array.from({length:n+1},(_,i)=>at(p,r,rad(lo+(hi-lo)*i/n)))
const leftLoop=[...left,...sweep([4.866,27.034],2.224,117.8,-184,35).slice(1,-1)]
const rightLoop=[...right,...sweep([2.052,35.301],2.347,-136,-437,30).slice(1,-1)]
const wallTests=[small,leftLoop,rightLoop]
export function northCourt(x,z){
 if(x< -606||x> -579||z< -668||z> -640)return
 const [a,b]=along(x,z)
 if(a< -3.95||a>13.2||b<22.25||b>38.96)return
 if(centers.some(c=>(a-c[0])**2+(b-c[1])**2<3.764**2)||wallTests.some(v=>inside(a,b,v)))return false
 if(within(a,b,rail[0],rail[1],.195)||shrubs.some(([p,q,w])=>within(a,b,p,q,w/2+.09)))return false
 if(stakes.some(([u,v,w])=>(a-u)**2+(b-v)**2<(w+.077)**2))return false
 // 舗装上に残る旧外壁のセルだけを開ける。奥の通りの別棟は従来の判定を通す。
 if(a> -3.38&&a<5.45&&b>23.13&&b<38.45||a<=10.07&&a>=5.45&&b>28.06&&b<32.98)return true
}

const grey=0x38383a,slate=0x38383a,shade=0x1b1b1d,black=0x151517,end=0x8a6952,iron=0x232325
// 離れて見る形では、細い金具と桟を省く。
let simple=false
function foldedRoof(part,A,B,w,grade,depth,points,lip){
 const {bar,polygon}=part
 const a=A.slice(0,2),b=B.slice(0,2)
 const dist=length(a,b),u=side(a,b)
 function underside([x,z]){
  const d=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(dist*dist)
  const v=((z-a[1])*(b[0]-a[0])-(x-a[0])*(b[1]-a[1]))/dist
  return A[2]+d*(B[2]-A[2])-grade*Math.abs(v)
 }
 const pos=(p,y=0)=>[...p,underside(p)+y]
 const ridge=i=>u(i*dist)
 for(const sign of [1,-1]){
  // 各断面の左右の広がりを軒の実測線から補間する。
  const profile=points[sign===1?0:1]
  const count=profile.length
  let P=a,R=a
  for(let j=1;j<=count;j++){
   const [f,s]=profile[j-1]
   const Q=u(dist*f,w*s*sign),S=ridge(f)
   const veneer=j%2?0x6c5545:0x6f5847
   if(j>1){
    polygon([pos(R),pos(P),pos(S)],veneer)
    polygon([pos(S,depth),pos(P,depth),pos(R,depth)],0x7f8286)
   }
   if(j<count){
    polygon([pos(S),pos(P),pos(Q)],veneer)
    polygon([pos(Q,depth),pos(P,depth),pos(S,depth)],0x82858a)
   }
   const x=underside(P),h=underside(Q)-x
   polygon([pos(P),pos(Q),pos(Q,depth),pos(P,depth)],0x9c785e)
   bar(P,Q,x+.011,x+depth*.6,.037,0xa88268,0,h)
   if(!simple)bar(P,Q,x+depth*.71,x+depth+.012,.049,0x626468,0,h)
   if(!simple)bar(P,Q,x+depth+.012,x+depth+.044,.061,0x85888c,0,h)
   if(j<count&&!simple){
    bar(S,Q,underside(S)-.028,underside(S)+.003,.036,0x82634e,0,underside(Q)-underside(S))
    bar(S,Q,underside(S)+depth-.002,underside(S)+depth+.013,.022,0x6f7276,0,underside(Q)-underside(S))
   }
   P=Q;R=S
  }
 }
 bar(a,b,A[2]-lip,A[2]+.005,.128,end,0,B[2]-A[2])
 bar(a,b,A[2]+depth,A[2]+depth+.035,.087,0x64676b,0,B[2]-A[2])
 return underside
}

const longEdge=[[.025,.167],[.07,.349],[.128,.494],[.21,.678],[.312,.856],[.44,.988],[.553,1],[.671,.937],[.77,.807],[.867,.616],[.918,.465],[.959,.282],[.989,.129],[1,0]]
const shortEdge=[[.03,.25],[.11,.544],[.2,.752],[.31,.893],[.42,.967],[.55,.994],[.68,.94],[.803,.758],[.89,.554],[.964,.266],[1,0]]

export function portals(part,far=false){
 simple=far
 const {pole,round,bar,wall}=part
 // 小屋根の外側は濃灰色の縦リブ。内側は平板。
 const notch=foldedRoof(part,[-.77,23.11,3.335],[-.11,27.56,2.755],2.05,.286,.175,[shortEdge,shortEdge],.056)
 const backs=[
  foldedRoof(part,[13.97,24.30,5.23],[4.40,28.20,3.94],4.215,.30,.19,[longEdge,longEdge],.095),
  foldedRoof(part,[11.08,38.05,5.235],[2.85,31.70,3.94],4.215,.30,.19,[longEdge,longEdge],.095)
 ]
 const fronts=[
  foldedRoof(part,[5.37,24.23,2.79],[2.35,28.76,2.135],2.64,-.11,.145,[shortEdge,shortEdge],.06),
  foldedRoof(part,[.97,37.89,2.85],[1.11,32.34,2.12],2.64,-.11,.145,[shortEdge,shortEdge],.055)
 ]
 function cladding(p,q,base,top,trim=true){
  const s=side(p,q),n=length(p,q)
  wall(p,q,.007,top,base,1)
  if(simple)return
  wall(s(0,.007),s(n,.007),.011,.082,0x77777a)
  if(trim)bar(p,q,top-.018,top+.028,.061,0x444547)
 }
 function plate(p,q,x,y,w,h,c,off=.017,k=0){
  const u=side(p,q)
  wall(u(x-w*.5,off),u(x+w*.5,off),y,y+h,c,k)
 }
 function lamp(p,q,x){
  if(simple)return
  const u=side(p,q)
  bar(u(x,.0),u(x,.106),1.765,1.835,.083,iron)
  bar(u(x,.029),u(x,.092),1.758,1.766,.052,0xe7e4db,3)
 }
 // 案内板。板の厚みだけを形で作り、文字と図は ext-w-village-toilets.js が描く。
 const signs=[]
 function emblem(p,q,x,type){
  const f=side(p,q);bar(f(x-.117,.011),f(x+.117,.011),1.14,1.642,.02,0x3b454b)
  signs.push([f,x,1.14,type,.037]);lamp(p,q,x)
 }
 function nameplate(p,q,x,y){
  const f=side(p,q);bar(f(x-.386,.022),f(x+.386,.022),y,y+.154,.008,0xd9dbdd);signs.push([f,x,y,3,.042])
 }
 for(let i=0;i<small.length;i++){
  const p=small[(i+1)%small.length],q=small[i],l=length(p,q),s=side(p,q)
  const ceiling=x=>Math.min(2.32,notch(x)-.035)
  const lo=Math.min(ceiling(p),ceiling(q))
  if(i)cladding(p,q,slate,lo,false)
  else{
   // 奥まった白い引き戸。左から扉、右端に鍵と縦長の取っ手、右の見込みも白い。
   const a=l-.69-.535,b=l-.69+.535,top=2.06,deep=.19,white=0xb9bbbe
   cladding(p,s(a),slate,lo,false);cladding(s(b),q,slate,lo,false);wall(s(a),s(b),top,lo,slate,1)
   const back=v=>s(v,-deep)
   wall(back(a),back(b),.015,top,white);wall(back(b),s(b),.015,top,white);wall(s(a),back(a),.015,top,white)
   part.polygon([[...s(a),top],[...s(b),top],[...back(b),top],[...back(a),top]],white)
   part.polygon([[...back(a),.015],[...back(b),.015],[...s(b),.015],[...s(a),.015]],0x77777a)
   for(const [v,w]of [[a,-.012],[b,.012]])bar(s(v+w,-.004),s(v+w,.012),.015,top+.02,.024,0x55575a)
   bar(back(b-.012),back(b-.004),.02,top-.01,.01,0x6d6f72)
   if(!simple){
   const h=(v,e)=>s(v,e-deep),g=b-.045
   bar(h(g,.055),h(g+.018,.055),.70,1.24,.018,0x8d8f92)
   for(const y of [.70,1.222])bar(h(g+.009,0),h(g+.009,.062),y,y+.018,.018,0x8d8f92)
   for(const y of [1.275,1.315])part.round(h(g-.012,.008),y,y+.018,.011,.011,0x3a3b3d,10)
   bar(s(l-.075,.008),s(l-.035,.008),1.70,1.835,.016,0x232325);bar(s(l-.073,.018),s(l-.037,.018),1.725,1.81,.004,0xd9dadb)
   }
  }
  wall(p,q,lo-.001,ceiling(p)+.005,slate,1,ceiling(q)+.005)
  bar(p,q,ceiling(p)-.035,ceiling(p)+.006,.067,0x4a4b4d,0,ceiling(q)-ceiling(p))
  if(i===0)emblem(p,q,.716,2)
  if(i===1)nameplate(p,q,l*.51,1.31)
 }
 for(const j of [0,1]){
  const center=centers[j],vault=backs[j],entry=fronts[j],loop=j?rightLoop:leftLoop
  const crown=j?3.092:3.086
  // 柱芯の標本は左が133・156・178度、右が173・195・217度付近。
  const angle=j?217.5:156.5
  const arc=sweep(center,3.645,angle+360,angle,48)
  for(let i=0;i<48;i++){
   const p=arc[i],q=arc[i+1]
   const dh=p=>vault(p)-.014
   const h=Math.min(dh(p)-.037,dh(q)-.037,crown)
   cladding(p,q,0x3a3b3d,h,false)
   bar(p,q,h-.036,h+.011,.071,0x444547)
   if(i%3===0){
    const A=mix(center,p,.983),B=mix(center,arc[i+3],.983)
    const top=Math.min(h,dh(A)-.024)
    pole(A,top-.08,dh(A)+.025,.144,0xa88267,rad(angle-i*7.5))
    if(!simple&&Math.min(dh(A),dh(B))>top+.176){
     const y=top+.034
     bar(A,B,y,y+.011,.012,0xb8b7bb,0,dh(B)-y-.088)
     bar(B,A,y,y+.011,.012,0x9a9490,0,dh(A)-y-.088)
    }
   }
  }
  // 上部は外の見える開放部。庇下の目隠しは入口の片側に限る。
  for(let i=0;i<loop.length;i++){
   const p=loop[i],q=loop[(i+1)%loop.length]
   const tj=x=>entry(x)-.014
   if(i>=4){
    const h=Math.min(tj(p)-.05,tj(q)-.05,2.174)
    cladding(p,q,grey,h,false)
    bar(p,q,h-.025,h+.009,.035,0x4a4b4d)
    if(i%4===0)pole(p,h-.04,tj(p)+.01,.109,0xa57f64)
    if(j===1&&i===8){
     nameplate(p,q,length(p,q)*.5,1.335)
     lamp(p,q,length(p,q)*.5)
    }
   }else{
    const backing=j===0?i<2:i>=2
    const color=backing?0x4a4c50:shade
    if(backing)wall(p,q,.002,tj(p)+.014,color,0,tj(q)+.014)
    else{
     const m=x=>mix(x,centers[j],.137)
     wall(m(p),m(q),-.02,2.118,0x101012)
     if(i===0||i===2)wall(p,m(p),.002,tj(p)+.014,0x222224)
     if(i===1||i===3)wall(m(q),q,.002,tj(q)+.014,0x1e1e20)
     bar(m(p),m(q),.008,.053,.046,black)
    }
   }
  }
  const first=loop[0],last=loop[4],w=length(first,last),u=side(first,last)
  const orient=Math.atan2(last[1]-first[1],last[0]-first[0])
  const base=Math.min(entry(first),entry(last),2.118)-.072
  for(const p of [first,last]){
   pole(p,0,entry(p)+.015,.108,0xa88268,orient)
   pole(p,-.019,.162,.109,0x9e9a92,orient)
  }
  bar(u(-.054),u(w+.054),base,base+.128,.135,0x9e795e)
  for(const t of [0,.25,.5,.75]){
   const p=u(t*w),q=u((t+.25)*w)
   wall(p,q,base+.126,entry(p)+.005,0x86664f,0,entry(q)+.005)
  }
  if(!j){
   emblem(loop[1],loop[2],.825,j)
   plate(loop[1],loop[2],.43,1.087,.34,.27,0xd4cfc6,.021)
  }else emblem(loop[2],loop[3],.40,j)
 }
 return signs
}

// 入口を囲む複数の植栽桝と木床に残る小さい植穴。茂み全体を通路にはみ出させない。
function greenery(part){
 const {round,bar}=part,random=maker()
 for(const row of shrubs)hedge(part,random,row)
 island(part,random,stakes)
 // 公式254-0の白点6か所。鋲の金属縁と明るい中心。暗くなった時の強さは未確認。
 for(const p of [[3.126,29.359],[2.024,27.615],[2.153,32.292],[.872,27.025],[-.096,33.134],[-1.574,27.434]]){
  round(p,-.008,.008,.059,.057,0xbfc1c8)
  round(p,.006,.012,.039,.035,0xf7f9ff)
 }
 for(const p of rail){
  round(p,.018,.682,.158,.029,0xab262a,8)
  round(p,.362,.431,.095,.079,0xd4c8b8,8)
  round(p,-.006,.042,.189,.185,0x493b3e,8)
 }
 bar(...rail,.572,.616,.045,0x443737)
 const v=side(...rail),d=length(...rail)
 for(let i=0;i<6;i++)bar(v((i+.03)*d/6),v((i+.53)*d/6),.57,.618,.046,0xcdc8c0)
}

const name='フューチャーライフヴィレッジ北・木床に面した三つの入口'
export function northParts(light,mat){
 const part=buildPart(),signs=portals(part)
 greenery(part)
 const mesh=part.mesh(mat,name);mesh.add(villageSigns(light,signs))
 return mesh
}
export function northVillage(meshes,parent,light,mat){
 if(parent.getObjectByName(name))return
 const blank=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===4224)
 if(!blank||parent.geometry.index.count!==10536)return
 if(!store.has(light))store.set(light,northParts(light,mat))
 // 24-4、5、7 のみ置換。他の棟の参照面番号と索引順は保持する。
 for(const [mesh,ranges] of [[parent,[[2117,2291],[2042,2116],[1521,1711]]],[blank,[[827,917],[792,826],[545,641]]]]){
  const index=mesh.geometry.index,I=index.array
  for(const [a,b]of ranges)for(let j=3*a;j<=3*b;j+=3)I[j+1]=I[j+2]=I[j]
  index.needsUpdate=true
 }
 parent.add(store.get(light))
}
