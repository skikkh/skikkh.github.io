// 045 西壁。Daichi19、20の会期中の配置。commons-corners.js の W 座標系で南へu、西へd。
// 座面の両端、直交する端部、重りと機器。目視と当たり判定は同じ中心・寸法を使う。
const seats=[[6.575,1.02,1.77,false],[8.55,1.02,1.77,false],[10.07,2.15,1.79,true]]
const center=[8.78,3.31],unit=[12.79,.48],turn=-.18
const cs=Math.cos(turn),sn=Math.sin(turn)
function rotate(x,z){return [center[0]+cs*x-sn*z,center[1]+sn*x+cs*z]}
export function commonsCRestBlocked(x,z){
  if(x< -164||x> -157||z< -101||z> -91)return false
  const a=x+157.363,b=z+105.13,u=-a*.08285+b*.99656,d=-a*.99656-b*.08285
  const near=(s,t,w,l)=>Math.abs(s)<w/2+.16&&Math.abs(t)<l/2+.16
  if(near(u-unit[0],d-unit[1],.83,.38))return true
  const s=u-center[0],t=d-center[1]
  if(near(cs*s+sn*t,cs*t-sn*s,1.07,1.07))return true
  for(const [i,j,l,across] of seats){
    if(across?near(d-j,u-i,l,.44):near(u-i,d-j,l,.44))return true
  }
  return false
}
export function commonsCRest(face){
  const charcoal=0x292930,frame=0x38363c,rib=0x393942,base=0x2b2930
  const W=(u,y,d)=>[u,y,d]
  // 長方形の端部と側面を分けて面を閉じる。
  function box(place,x,y,z,w,h,d,c,top=c){
    const ring=y=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>place(x+i*w/2,y,z+j*d/2))
    const a=ring(y-h/2),b=ring(y+h/2)
    face(b,top)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face([a[i],a[j],b[j],b[i]],c)
    }
    face(a.reverse(),c)
  }
  for(const [u,d,l,across] of seats){
    const bench=(x,y,z)=>across?W(u-z,y,d+x):W(u+x,y,d+z)
    box(bench,0,.406,0,l,.074,.44,0x8b7562,0xb39b86)
    for(const side of [-1,1]){
      box(bench,0,.348,side*.155,l-.09,.042,.031,frame)
      const x=side*(l/2-.093)
      box(bench,x,.015,0,.037,.03,.39,frame)
      for(const s of [-1,1])box(bench,x,.1785,s*.18,.033,.297,.03,charcoal)
    }
  }
  function pole(x,y,z){
    const [u,d]=rotate(x,z)
    return [u,y,d]
  }
  box(pole,0,.132,0,1.07,.264,1.07,base,0x423f47)
  function stem(r,y,t,h,n){
    const ring=(q,a)=>Array.from({length:n},(_,i)=>pole(q*Math.cos(i*2*Math.PI/n),a,q*Math.sin(i*2*Math.PI/n)))
    const l=ring(r,y),s=ring(t,h)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      face([l[j],l[i],s[i],s[j]],charcoal)
    }
  }
  stem(.073,.264,.061,3.351,12)
  stem(.102,.264,.075,.406,12)
  stem(.079,2.287,.079,2.381,12)
  // 遠近で同じ輪郭の方形幕。縁と八方向の骨、中央の受けから骨までの斜材。
  const w=2.43,tip=3.36,edge=2.70
  const corners=[[-w,-w],[0,-w],[w,-w],[w,0],[w,w],[0,w],[-w,w],[-w,0]]
  const crown=pole(0,tip,0)
  for(let i=0;i<8;i++){
    const [x,z]=corners[i],[s,t]=corners[(i+1)%8]
    const A=pole(x,edge,z),B=pole(s,edge,t)
    face([crown,B,A],i%2?0xdde0ea:0xd5dae6)
    face([B,pole(s,edge-.029,t),pole(x,edge-.029,z),A],0xc1c7d1)
    const span=Math.hypot(x,z)
    function arm(start,end,from,to,thick){
      const endFace=(f,h)=>[[-1,0],[1,0],[1,1],[-1,1]].map(([a,b])=>
        pole(x*f-a*z*thick/span,h-b*thick*2,z*f+a*x*thick/span))
      const m=endFace(start,from),n=endFace(end,to)
      for(let j=0;j<4;j++){
        const k=(j+1)%4
        face([m[j],m[k],n[k],n[j]],rib)
      }
    }
    arm(.05/span,.998,tip-.031,edge-.001,.016)
    arm(.05/span,.55,2.33,tip-(tip-edge)*.55-.035,.013)
  }
  // 白い箱の正面と円形の網。背後の黒い覆い、柵、注意札は含めない。
  const cooler=(u,y,d)=>W(unit[0]+u,y,unit[1]+d)
  for(const x of [-.29,.29])box(cooler,x,.042,0,.09,.084,.36,0x575558)
  box(cooler,0,.415,0,.83,.662,.38,0xaca9a6,0xc7c3be)
  const point=(r,a,d)=>cooler(-.071+r*Math.cos(a),.414+r*Math.sin(a),d)
  const hub=point(0,0,.193)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12
    const p=point(.241,a,.193),q=point(.241,b,.193)
    face([hub,p,q],0x454651)
    face([p,point(.268,a,.211),point(.268,b,.211),q],0xa5a6a4)
    face([point(.268,a,.211),point(.268,a,.19),point(.268,b,.19),point(.268,b,.211)],0x949497)
  }
  for(let i=-4;i<=4;i++){
    const y=i*.048,w=Math.sqrt(.25*.25-y*y)
    face([cooler(-.071-w,.408+y,.203),cooler(-.071+w,.408+y,.203),cooler(-.071+w,.42+y,.203),cooler(-.071-w,.42+y,.203)],0x959596)
  }
}
