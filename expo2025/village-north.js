// フューチャーライフヴィレッジ北。公式254の木床を囲む148、149、151。
// 入口の両側を独立させ、庇が壁や通行判定に含まれないようにする。
import {along,at,buildPart,inside,length,mix,rad,side,within} from './wind-forms.js'

const store=new WeakMap()
const small=[[1.013,26.436],[-1.467,26.837],[-2.18,25.633],[-1.806,24.224],[-.74,23.588],[.622,23.907],[1.302,25.012]]
// 中央を向く小棟の袖、主室の円弧、正面の柱芯。
const left=[ [2.68,27.19],[3.384,27.163],[4.056,28.205],[4.443,28.697],[3.828,29.059] ]
const right=[ [2.541,32.936],[2.25,33.181],[2.095,33.958],[1.026,34.246],[.418,33.733] ]
const centers=[[9.236,26.342],[6.88,34.992]]
const west=[-2.376,24.36],east=[-2.687,25.77]
const rail=[[3.978,30.016],[4.155,31.989]]
const screen=[[.19,33.61],[-.365,34.87],[-.275,36.08],[.402,37.118]]
const shrubs=[
 [west,east,.43,1.21,0],[east,[-2.06,26.76],.41,1.2,0],
 [[2.395,26.02],[2.362,27.055],.34,1.43,2],
 [[3.745,29.185],[5.373,29.315],.4,1.36,0],
 [[2.483,32.721],[3.541,33.063],.34,1.34,2],
 [screen[0],screen[1],.386,1.25,1],[screen[1],screen[2],.38,1.27,2],
 [screen[2],screen[3],.29,1.24,1]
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

const grey=0x33333d,slate=0x2e303c,shade=0x171821,black=0x121321,wood=0xa76849,end=0x935334,iron=0x262631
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
   const veneer=j%2?0xb37850:0xb77953
   if(j>1){
    polygon([pos(R),pos(P),pos(S)],veneer)
    polygon([pos(S,depth),pos(P,depth),pos(R,depth)],0xc9cbd0)
   }
   if(j<count){
    polygon([pos(S),pos(P),pos(Q)],veneer)
    polygon([pos(Q,depth),pos(P,depth),pos(S,depth)],0xccced1)
   }
   const x=underside(P),h=underside(Q)-x
   polygon([pos(P),pos(Q),pos(Q,depth),pos(P,depth)],0x9c6140)
   bar(P,Q,x+.011,x+depth*.6,.037,0xc1835c,0,h)
   bar(P,Q,x+depth*.71,x+depth+.012,.049,0x6d6670,0,h)
   bar(P,Q,x+depth+.012,x+depth+.044,.061,0xa6a3aa,0,h)
   if(j<count){
    bar(S,Q,underside(S)-.028,underside(S)+.003,.036,0x895036,0,underside(Q)-underside(S))
    bar(S,Q,underside(S)+depth-.002,underside(S)+depth+.013,.022,0xa3a4a9,0,underside(Q)-underside(S))
   }
   P=Q;R=S
  }
 }
 bar(a,b,A[2]-lip,A[2]+.005,.128,end,0,B[2]-A[2])
 bar(a,b,A[2]+depth,A[2]+depth+.035,.087,0x6f727c,0,B[2]-A[2])
 return underside
}

const longEdge=[[.025,.167],[.07,.349],[.128,.494],[.21,.678],[.312,.856],[.44,.988],[.553,1],[.671,.937],[.77,.807],[.867,.616],[.918,.465],[.959,.282],[.989,.129],[1,0]]
const shortEdge=[[.03,.25],[.11,.544],[.2,.752],[.31,.893],[.42,.967],[.55,.994],[.68,.94],[.803,.758],[.89,.554],[.964,.266],[1,0]]

function portals(part){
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
  wall(s(0,.007),s(n,.007),.011,.082,0x77777a)
  if(trim)bar(p,q,top-.018,top+.028,.061,0x4a4b52)
 }
 function plate(p,q,x,y,w,h,c,off=.017,k=0){
  const u=side(p,q)
  wall(u(x-w*.5,off),u(x+w*.5,off),y,y+h,c,k)
 }
 function lamp(p,q,x){
  const u=side(p,q)
  bar(u(x,.0),u(x,.106),1.872,1.942,.083,iron)
  bar(u(x,.029),u(x,.092),1.865,1.873,.052,0xe7e4db,3)
 }
 function emblem(p,q,x,type){
  // 公式Kaze-09・設計者の入口写真。上の人型、二段の銘、平面の順。
  // 下の図は印刷の輪郭。読めない字と凡例は各欄の明暗を取り、部屋の用途や経路には転記しない。
  const f=side(p,q),paper=0xe6e7e5,ink=0x333943,base=0x404a56
  const point=(u,v,y)=>[...f(x+u*.001,v),y*.001]
  function shape(pts,c,z=.026){
   part.polygon(pts.map(([u,y])=>point(u,z,y)),c)
  }
  function box(u,y,w,h,c,z=.026){
   shape([[u-w/2,y-h/2],[u+w/2,y-h/2],[u+w/2,y+h/2],[u-w/2,y+h/2]],c,z)
  }
  function disk(u,y,r,c,z=.028){
   shape(Array.from({length:20},(_,i)=>[u+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]),c,z)
  }
  function stroke(a,b,w,c,z=.028){
   const dx=b[0]-a[0],dy=b[1]-a[1],s=w*.5/Math.hypot(dx,dy)
   const off=(v,t)=>[v[0]+t*dy*s,v[1]-t*dx*s]
   shape([off(a,1),off(b,1),off(b,-1),off(a,-1)],c,z)
  }
  function arc(u,y,r,start,end,w,c,z=.028){
   const pts=Math.ceil(Math.abs(end-start)*r/9)
   const at=i=>[u+r*Math.cos(i),y+r*Math.sin(i)]
   for(let i=0;i<pts;i++)stroke(at(start+(end-start)*i/pts),at(start+(end-start)*(i+1)/pts),w,c,z)
  }
  function person(y,scale){
   disk(0,y+41*scale,6.2*scale,ink,.030)
   const b=(a,h,w,t)=>box(a*scale,y+h*scale,w*scale,t*scale,ink,.030)
   if(type===2){
    arc(-3*scale,y-15*scale,21*scale,1.96,6.33,6*scale,ink,.030)
    b(-3,16,8,34);b(8,0,26,7);b(7,13,21,6)
    stroke([18*scale,y+3*scale],[29*scale,y-25*scale],7*scale,ink,.030)
    b(31,-23,11,6)
   }else{
    b(0,13,21,38);b(0,29,29,8)
    for(const s of [-1,1]){b(s*14,13,5,31);b(s*(type?4:6),-22,8,37)}
    if(type)shape([[-17,-13],[17,-13],[9,26],[-9,26]].map(([u,v])=>[u*scale,y+v*scale]),ink,.030)
   }
  }
  // 上下の銘は左、右、車いすの順。3段階の濃淡の同じ部分をまとめる。
  const legends=[["01211111110011100/01322213212121110/01222222211121210/00111101000000110","0011000/0133220/0122210","111100/332110/100000","000000/223310/222210","122210/232110/221000"],["000000110010010/022232322121111/123232322121220/011111000000110","012111110/023333321/000000000","111001/322110/212000","111100/323320/211110","101100/322110/111000"],["000111111111111100/001111111111110000/011112222211111111/011223333322111111/111223333322222111/011222222222111111","00001111111111111/01111222222222211/01222223333333221/11122333333333321/01112222222222221/01111111111111111"]]
  function marks(row,u,y,w,h,colors=[base,0x818995,0xb5b9bf,paper],z=.027){
   const arr=row.split('/'),dy=h/arr.length
   for(let j=0;j<arr.length;j++){
    const line=arr[j],dx=w/line.length
    for(let i=0,k;i<line.length;i=k){
     k=i+1
     while(line[k]===line[i])k++
     if(line[i]!=='0')box(u-w/2+(k+i)*dx/2,y+h/2-(j+.5)*dy,dx*(k-i),dy,colors[+line[i]],z)
    }
   }
  }
  box(0,1391,234,502,base,.021)
  box(0,1550,108,116,paper,.025);person(1550,1.02)
  marks(legends[type][0],0,1472,102,16)
  marks(legends[type][1],0,1449,[34,49,88][type],10)
  const cy=1327
  if(type===2){
   arc(0,cy,60,-1,4.37,4.6,paper)
   arc(0,cy,39,.14,1.91,7,paper)
   box(1,cy-8,41,42,paper,.027)
   box(-27,cy-9,15,18,paper,.027)
   box(40,cy+33,12,13,paper,.029)
  }else{
   arc(0,cy,77,-1.37,4.12,3.8,paper)
   arc(-36,cy-96,44,2.33,6.98,3.8,paper)
   const lines=type?[.04,.31,.59,.86,1.13,1.42,1.72,2.01,2.29,2.58,2.87,3.16,3.47]:[.52,.81,1.11,1.4,1.69,1.98,2.28,2.58]
   for(const a of lines){
    const point=r=>[r*Math.cos(a),cy+r*Math.sin(a)]
    stroke(point(48),point(75),3.5,paper)
   }
   arc(0,cy,48,type?.02:.49,type?3.5:2.59,2,0xbec5cc)
   stroke([-69,cy-35],[-38,cy-68],4,paper)
   stroke([-10,cy-84],[-10,cy-49],4,paper)
   stroke([-10,cy-84],[8,cy-96],4,paper)
   box(-45,cy-110,19,7,paper)
   box(0,cy,37,43,paper,.027);person(cy,.32)
  }
  for(let i=0;i<3;i++){
   box(55,1219-18*i,11,12,paper)
   if(type!==2)marks(legends[type][2+i],78,1219-18*i,28,7)
  }
  // 254拡大。入口の脇に別の淡い長方形と濃い印字。中央の線の集まりと右下の行。
  if(type===0){
   const drawing=[[0,18,304,130,"000000001211112210110000/000000003321112311110000/000000002332222221111111/011112211222222222222232/111111211222222222222332/111211222332112222212332/122322223333222333112321/233322233332222333112221/233322223322111233211111/123222221110011111000000"],[67,-73,155,21,"122222222111/022111100001"]]
   for(let j=0;j<drawing.length;j++){
    const [u,v,w,h,values]=drawing[j]
    marks(values,-395+u,1222+v,w,h,[0xd4cfc6,0xbfbab3,0xa19c97,0x817c79],.024)
   }
  }
  lamp(p,q,x)
 }
 for(let i=0;i<small.length;i++){
  const p=small[(i+1)%small.length],q=small[i],l=length(p,q),s=side(p,q)
  const ceiling=x=>Math.min(2.32,notch(x)-.035)
  const lo=Math.min(ceiling(p),ceiling(q))
  cladding(p,q,slate,lo,false)
  wall(p,q,lo-.001,ceiling(p)+.005,slate,1,ceiling(q)+.005)
  bar(p,q,ceiling(p)-.035,ceiling(p)+.006,.067,0x51545b,0,ceiling(q)-ceiling(p))
  if(i===0){
   const x=l-.69
   plate(p,q,x,.018,1.147,2.098,0x191e2a,.03)
   plate(p,q,x,.023,1.07,2.038,0xdce0e6,.039)
   for(const n of [-1,1])bar(s(x+n*.544,.038),s(x+n*.544,.065),.02,2.111,.025,0xbdbdc4)
   bar(s(x-.43,.041),s(x-.43,.088),.87,1.212,.026,0x68686c)
   emblem(p,q,.716,2)
   plate(p,q,1.01,.92,.114,.213,0xcfcecd,.031)
  }
  if(i===1)plate(p,q,l*.51,1.325,.772,.126,0xdbddd9,.026)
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
   cladding(p,q,0x39404a,h,false)
   bar(p,q,h-.036,h+.011,.071,0x48464b)
   if(i%3===0){
    const A=mix(center,p,.983),B=mix(center,arc[i+3],.983)
    const top=Math.min(h,dh(A)-.024)
    pole(A,top-.08,dh(A)+.025,.144,0xc58e58,rad(angle-i*7.5))
    if(Math.min(dh(A),dh(B))>top+.176){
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
    bar(p,q,h-.025,h+.009,.035,0x525158)
    if(i%4===0)pole(p,h-.04,tj(p)+.01,.109,0xb78853)
    if(j===1&&i===8){
     plate(p,q,length(p,q)*.5,1.364,.462,.121,0xdeddd8,.034)
     lamp(p,q,length(p,q)*.5)
    }
   }else{
    const backing=j===0?i<2:i>=2
    const color=backing?0x565967:shade
    if(backing)wall(p,q,.002,tj(p)+.014,color,0,tj(q)+.014)
    else{
     const m=x=>mix(x,centers[j],.137)
     wall(m(p),m(q),-.02,2.118,0x0d0e18)
     if(i===0||i===2)wall(p,m(p),.002,tj(p)+.014,0x20212c)
     if(i===1||i===3)wall(m(q),q,.002,tj(q)+.014,0x1b1c27)
     bar(m(p),m(q),.008,.053,.046,black)
    }
   }
  }
  const first=loop[0],last=loop[4],w=length(first,last),u=side(first,last)
  const orient=Math.atan2(last[1]-first[1],last[0]-first[0])
  const base=Math.min(entry(first),entry(last),2.118)-.072
  for(const p of [first,last]){
   pole(p,0,entry(p)+.015,.108,0xbf885e,orient)
   pole(p,-.019,.162,.109,0x9e9a92,orient)
  }
  bar(u(-.054),u(w+.054),base,base+.128,.135,0xb57043)
  for(const t of [0,.25,.5,.75]){
   const p=u(t*w),q=u((t+.25)*w)
   wall(p,q,base+.126,entry(p)+.005,0x925f40,0,entry(q)+.005)
  }
  if(!j){
   emblem(loop[1],loop[2],.825,j)
   plate(loop[1],loop[2],.43,1.087,.34,.27,0xd4cfc6,.021)
  }else emblem(loop[2],loop[3],.52,j)
 }
}

// 入口を囲む複数の植栽桝と木床に残る小さい植穴。茂み全体を通路にはみ出させない。
function greenery(part){
 const {round,bar,polygon}=part
 let seed=37
 const random=()=>((seed=seed*16807%2147483647)-1)/2147483646
 function shoot(p,y,h,w,hue){
  const u=random()*Math.PI,tip=[...at(p,w*.16,u*.7),h]
  const color=[0x455429,0x56692d,0x586f31,0x455b28,0x53742c,0x6ea139,0x7b9339,0x788d3a,0x73362a,0x632823,0x844633,0x632a2a]
  const leaf=color[hue*4+Math.floor(random()*4)]
  const dark=leaf>>1&0x7f7f7f
  const v=Array.from({length:5},(_,i)=>[...at(p,w*(.7+random()*.37),u+1.25664*i),y+(h-y)*(.35+.55*random())])
  for(let j=0;j<5;j++){
   const q=v[(j+1)%5]
   polygon([v[j],tip,q],[leaf,leaf,dark],4)
   polygon([v[j],q,[...p,y]],[leaf,dark,dark],4)
   const [a,b,e]=v[j],s=.14*w
   polygon([[a-s,b-s,e+.011],[a+s,b+s,e-.047],[a+s,b-s,e+.058]],[leaf,dark,leaf],4)
   if(w>.13){
    const u=at(p,.98*w,j*1.25664)
    polygon([[...u,e+.06],[a-s,b-s,e-.028],[a+s,b+s,e-.064]],[leaf,leaf,dark],4)
   }
  }
 }
 for(const [p,q,w,h,j]of shrubs){
  const l=length(p,q),r=side(p,q),n=Math.ceil(l/.139)
  bar(p,q,-.016,.087,w,0x868583)
  bar(p,q,.082,.102,w*.91,0x4d443c)
  for(let i=0;i<n;i++){
   const t=l*(i+.5)/n
   round(r(t),.08,.676,.021,.013,0x614c38,5)
   for(const e of [-1,0,1]){
    const g=r(t+.038*(random()-.5),.21*e*w)
    const m=p===screen[0]||p===screen[2]?2:j===2?1:0
    shoot(g,.112,h*.61,.176,m===2?1:m)
    shoot(g,.437,h*.96,.188,m)
    shoot(g,h*.735,h+.008+random()*.048,.163,m)
   }
  }
 }
 for(const [i,[u,v,w]] of stakes.entries()){
  const p=[u,v]
  round(p,-.027,.021,w,w,0x917c65,14)
  if(i===0||i===2){
   for(let j=0;j<28;j++)shoot(at(p,random()*.92*w,random()*6.28),.02,.102+random()*.12,.117,1)
  }else{
   const h=[0,1.05,0,.93,1.04,.88][i]
   round(p,.02,h,.018,.008,end,6)
   for(let j=0;j<17;j++){
    const q=at(p,.095+random()*.13,j*2.4),y=h*(.29+random()*.56)
    bar(p,q,y,y+.012,.012,end,0,.229)
    shoot(q,y+.158,y+.283,.088,j%2)
   }
  }
 }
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
export function northVillage(meshes,parent,light,mat){
 if(parent.getObjectByName(name))return
 const blank=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===4224)
 if(!blank||parent.geometry.index.count!==10536)return
 if(!store.has(light)){
  const part=buildPart()
  portals(part)
  greenery(part)
  store.set(light,part.mesh(mat,name))
 }
 // 24-4、5、7 のみ置換。他の棟の参照面番号と索引順は保持する。
 for(const [mesh,ranges] of [[parent,[[2117,2291],[2042,2116],[1521,1711]]],[blank,[[827,917],[792,826],[545,641]]]]){
  const index=mesh.geometry.index,I=index.array
  for(const [a,b]of ranges)for(let j=3*a;j<=3*b;j+=3)I[j+1]=I[j+2]=I[j]
  index.needsUpdate=true
 }
 parent.add(store.get(light))
}
