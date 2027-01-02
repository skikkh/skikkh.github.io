// L08 熱室と内気浴ラウンジの内側。外の膜は既設の形を使い、熱室は内張りより中へ入り込む面だけを外す。
import {rad,place,local} from './hall-l08-kit.js'
import {DECK,BLOOM,heat,lounge,beds,apothem,portalAt} from './hall-l08-plan.js'

const TAN=Math.tan(18*rad)
// 内壁と内張りの、中心から各辺までの距離。
const WALL_TOP=2.9,CROWN=5.86
const wallAt=y=>3.0-(y-DECK)*.2
const coneAt=y=>2.62+(.33-2.62)*(y-WALL_TOP)/(CROWN-WALL_TOP)
const frame=i=>{const t=(heat.door+36*i)*rad;return [Math.cos(t),Math.sin(t)]}
const on=(i,a,x,y)=>{const [c,s]=frame(i);return [heat.u+c*a-s*x,y,heat.v+s*a+c*x]}

export function steamRoom(b){
  const bench=0xe4e4df,shade=0xcfd0cb,white=0xeeefeb
  // 樹脂の床。中心から十本の細い光。
  b.face(Array.from({length:10},(_,i)=>on(i,3.0,3.0*TAN,DECK+.004)),0xb9ad98)
  for(let i=0;i<10;i++){
    const t=(heat.door+36*i+18)*rad,c=Math.cos(t),s=Math.sin(t),p=(r,w)=>[heat.u+c*r-s*w,DECK+.008,heat.v+s*r+c*w]
    b.face([p(.74,-.016),p(1.56,-.016),p(1.56,.016),p(.74,.016)],[1.9,2.1,2.4])
  }
  for(let i=0;i<10;i++){
    const door=i===0,panel=(x0,x1,y0,y1)=>b.face([on(i,wallAt(y0),x0*wallAt(y0)*TAN,y0),on(i,wallAt(y0),x1*wallAt(y0)*TAN,y0),on(i,wallAt(y1),x1*wallAt(y1)*TAN,y1),on(i,wallAt(y1),x0*wallAt(y1)*TAN,y1)],white,[[20,0],[20,0],[20,1],[20,1]])
    if(door){const w=.5/(wallAt(1.9)*TAN);panel(-1,-w,DECK,WALL_TOP);panel(w,1,DECK,WALL_TOP);panel(-w,w,2.83,WALL_TOP)}
    else panel(-1,1,DECK,WALL_TOP)
    // 辺の境の細い柱、壁の上端の横桟、内張りの縁。
    b.bar(on(i,wallAt(DECK)-.03,wallAt(DECK)*TAN,DECK),on(i,wallAt(WALL_TOP)-.03,wallAt(WALL_TOP)*TAN,WALL_TOP),.05,.05,shade)
    b.bar(on(i,wallAt(2.86)-.02,-wallAt(2.86)*TAN,2.86),on(i,wallAt(2.86)-.02,wallAt(2.86)*TAN,2.86),.022,.03,shade)
    // 内張り。白い斜面の内側に、裾が弧を描く布を六段重ねる。各段は上端で留まり、裾が内へ離れて下の段へかぶさる。
    // 壁と白い斜面は U=20、布は U=横位置・V=30〜31（裾から上端）。回転体の U,V（角度と高さ）と重ならない値にする。弧の深さは竣工写真15・30と来場写真の比で決めた。
    const skin=(x,t,inset)=>{const y=WALL_TOP+(CROWN-WALL_TOP)*t,a=coneAt(y)+.15*(1-x*x)*Math.pow(Math.sin(Math.PI*Math.min(1,t+.06)),.7)*(1-.55*t)-inset;return on(i,a,x*coneAt(y)*TAN,y)}
    b.grid((s,t)=>[...skin(s*2-1,t*.5,0),20,1],10,5,white)
    const hem=(k,x)=>{const h=1-Math.sqrt(1-.97*x*x);return (1-.63*Math.pow(.73,k)-.42*h)/(1-.21*h)}
    for(let k=0;k<6;k++)b.grid((s,r)=>{
      const x=s*2-1,low=Math.max(.004,hem(k,x)),high=k<5?Math.min(1,hem(k+1,x)+.03):1
      return [...skin(x,low+(high-low)*r,.012+.055*(1-r)*(1-r)*(1-.6*low)),x,30+r]
    },12,4,0xeceee2)
    b.bar(on(i,coneAt(WALL_TOP)-.015,coneAt(WALL_TOP)*TAN,WALL_TOP),on(i,.36,.36*TAN,CROWN-.03),.022,.03,0xd6d8cc)
  }
  // 頂部の換気口。
  b.lathe(heat.u,heat.v,[[.37,5.72],[.31,5.74],[.29,5.80],[.29,5.94]],0x4b4d4b,24)
  b.disc(heat.u,heat.v,5.93,.3,0x232525,24)
  for(let i=0;i<5;i++){const t=i*72*rad;b.bar([heat.u,5.84,heat.v],[heat.u+Math.cos(t)*.29,5.84,heat.v+Math.sin(t)*.29],.05,.014,0x6b6e6c)}
  // 二段の座席。踏面と前面に隙間のある白い細板。扉の辺は通路を空ける。
  const tier=(a0,a1,y0,y1)=>{
    for(let i=0;i<10;i++){
      const cut=i===0?.52:0
      const run=(a,y,w,h,vertical)=>{
        const x=a*TAN
        for(const [p,q] of cut?[[-x,-cut],[cut,x]]:[[-x,x]])if(q-p>.05)b.bar(on(i,a,p,y),on(i,a,q,y),vertical?.02:w,vertical?w:h,bench)
      }
      const n=Math.floor((a1-a0)/.078)
      for(let k=0;k<n;k++)run(a0+.036+k*.078,y1-.012,.062,.024,false)
      const m=Math.floor((y1-y0-.05)/.078)
      for(let k=0;k<m;k++)run(a0+.012,y0+.045+k*.078,.062,.02,true)
      for(const [p,q] of cut?[[-a0*TAN,-cut],[cut,a0*TAN]]:[[-a0*TAN,a0*TAN]])b.face([on(i,a0+.045,p,y0),on(i,a0+.045,q,y0),on(i,a0+.045,q,y1-.03),on(i,a0+.045,p,y1-.03)],0x9c9d98)
      // 通路の両脇の小口。
      if(cut)for(const x of [-cut,cut])b.face([on(i,a0+.02,x,y0),on(i,a1,x,y0),on(i,a1,x,y1-.024),on(i,a0+.02,x,y1-.024)],bench)
    }
  }
  tier(1.62,2.20,DECK,DECK+.45);tier(2.20,2.80,DECK+.02,DECK+.90)
  // 扉箱。既存の面の幅1.18m・天端2.90m。内側へ開いた扉と長い取っ手。
  const box=(a0,a1,x0,x1,y0,y1,color)=>{
    const k=[[a0,x0],[a1,x0],[a1,x1],[a0,x1]].map(([a,x])=>[on(0,a,x,y0),on(0,a,x,y1)])
    b.face(k.map(p=>p[1]),color);b.face(k.map(p=>p[0]).reverse(),color)
    for(let i=0;i<4;i++){const j=(i+1)%4;b.face([k[i][0],k[j][0],k[j][1],k[i][1]],color)}
  }
  box(2.56,4.05,-.59,-.51,DECK-.02,2.90,0xe9e8e2);box(2.56,4.05,.51,.59,DECK-.02,2.90,0xe9e8e2);box(2.56,4.05,-.59,.59,2.83,2.90,0xe9e8e2)
  box(4.03,4.075,-.60,-.50,DECK,2.905,0xf3f2ed);box(4.03,4.075,.50,.60,DECK,2.905,0xf3f2ed);box(4.03,4.075,-.60,.60,2.80,2.905,0xf3f2ed)
  box(2.3,4.05,-.51,.51,DECK-.02,DECK+.006,0xc9cac8)
  box(3.02,3.94,-.495,-.45,DECK+.02,2.80,0xe2e1dc);box(3.78,3.82,-.45,-.42,DECK+.78,DECK+.82,0x85898c);box(3.78,3.82,-.45,-.42,DECK+1.2,DECK+1.24,0x85898c)
  b.bar(on(0,3.80,-.415,DECK+.74),on(0,3.80,-.415,DECK+1.28),.022,.022,0x9da1a4)
  // ストーブ。暗い石を縦の細棒と輪で囲む。外側に白い柵、足元に玉石。
  const {u,v}=heat
  b.lathe(u,v,Array.from({length:19},(_,i)=>[.165+.012*(i%2),DECK+.09+i*.063,i%3?0x4a4541:0x37322f]),0x47423e,26,(a,r,y)=>r+.012*Math.sin(a*9+y*31)*Math.cos(a*5-y*17))
  b.disc(u,v,DECK+1.22,.17,0x57504a,20)
  for(let i=0;i<30;i++){const t=i*12*rad;b.bar([u+Math.cos(t)*.194,DECK+.06,v+Math.sin(t)*.194],[u+Math.cos(t)*.194,DECK+1.25,v+Math.sin(t)*.194],.006,.006,0x23211f)}
  for(let k=0;k<9;k++)b.ring(u,v,DECK+.1+k*.137,.196,.005,0x2a2725,24)
  b.lathe(u,v,[[.2,DECK+1.19],[.207,DECK+1.20],[.207,DECK+1.28],[.196,DECK+1.29]],0x6f6d69,30)
  b.ring(u,v,DECK+1.32,.43,.034,0xeeece4,40);b.ring(u,v,DECK+.05,.43,.022,0xe6e4dc,40)
  for(let i=0;i<14;i++){const t=i*360/14*rad;b.tube([[u+Math.cos(t)*.43,DECK+.03,v+Math.sin(t)*.43],[u+Math.cos(t)*.43,DECK+1.31,v+Math.sin(t)*.43]],.013,0xeeece4,7)}
  let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  const stone=(x,y,z,s,c)=>{const t=rnd()*3,loop=Array.from({length:5},(_,k)=>{const q=t+k*1.2566;return [x+Math.cos(q)*s*1.2,y,z+Math.sin(q)*s]});for(let k=0;k<5;k++)b.face([loop[k],loop[(k+1)%5],[x,y+s*.9,z]],c)}
  for(let i=0;i<190;i++){const t=rnd()*6.283,r=.215+.255*Math.sqrt(rnd()),k=.74+.2*rnd();stone(u+Math.cos(t)*r,DECK+.008+.02*rnd(),v+Math.sin(t)*r,.016+.012*rnd(),[k,k*.97,k*.91])}
  for(let i=0;i<34;i++){const t=rnd()*6.283,r=.155*Math.sqrt(rnd()),k=.2+.15*rnd();stone(u+Math.cos(t)*r,DECK+1.22,v+Math.sin(t)*r,.028+.02*rnd(),[k,k*.94,k*.88])}
}

export function loungeRoom(b,glow,skin,pool){
  const {u,v}=lounge,Y=BLOOM,chip=0xc3bbab
  const at=(r,a,w=0)=>[u+Math.cos(a*rad)*r-Math.sin(a*rad)*w,v+Math.sin(a*rad)*r+Math.cos(a*rad)*w]
  const ring=(r,n)=>Array.from({length:n},(_,i)=>at(r,i*360/n))
  b.deck(ring(3.32,60),Y-.02,Y,chip,chip,[ring(.6,30).reverse()])
  // 放射状の寝床。頭は中央、足は外。半透明の硬い樹脂綿に、別体の枕。
  for(const a of beds){
    const loop=[at(1.30,a,-.24),at(1.30,a,.24),at(1.9,a,.31),at(2.65,a,.36)]
    for(let k=0;k<=8;k++){const t=(90-22.5*k)*rad;loop.push(at(2.74+.36*Math.cos(t),a,.36*Math.sin(t)))}
    loop.push(at(2.65,a,-.36),at(1.9,a,-.31))
    b.deck(loop,Y,Y+.055,0xe8eae8,0xd3d7d6)
    const [p,q]=at(1.58,a);b.box(p,q,Y+.055,Y+.15,.27,.44,a,0xeef0ee)
    const [m,n]=at(2.02,a);b.box(m,n,Y+.0555,Y+.057,.012,.62,a,0xcfd3d2)
  }
  // 中央の黒い縁の皿、白い玉石、層状の器と、のこぎり状の縁をもつ渦巻きの羽。
  b.lathe(u,v,[[.60,Y-.13],[.60,Y+.004],[.635,Y+.022],[.66,Y+.012],[.66,Y]],0x2c2f31,48)
  b.disc(u,v,Y-.12,.6,0x8d8f8e,36)
  let seed=33;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  for(let i=0;i<330;i++){
    const t=rnd()*6.283,r=.26+.33*Math.sqrt(rnd()),s=.016+.012*rnd(),x=u+Math.cos(t)*r,z=v+Math.sin(t)*r,y=Y-.115+.02*rnd(),k=.78+.18*rnd(),f=rnd()*3
    const loop=Array.from({length:5},(_,j)=>{const q=f+j*1.2566;return [x+Math.cos(q)*s*1.25,y,z+Math.sin(q)*s]})
    for(let j=0;j<5;j++)b.face([loop[j],loop[(j+1)%5],[x,y+s*.9,z]],[k,k,k*.97])
  }
  const layers=[];for(let i=0;i<=28;i++)layers.push([.255+.075*i/28+.004*(i%2),Y-.12+.8*i/28,i%2?0x55585a:0x484b4d])
  b.lathe(u,v,[...layers,[.325,Y+.692],[.292,Y+.692],[.288,Y+.62]],0x4f5254,40)
  pool.disc(u,v,Y+.655,.29,0x2d3538,36)
  const fin=(s,t)=>{
    const a=(205-310*s)*rad,r=.325+.235*Math.pow(s,.8),h=.70*(1-s)+.10+.012*Math.sign(Math.sin(s*220))*(t>.99?1:0)
    const q=r-.055*(1-t);return [u+Math.cos(a)*q,Y-.12+(h+.12)*t,v+Math.sin(a)*q,0,0,Math.round(t*14)%2?0x55585a:0x484b4d]
  }
  b.grid(fin,96,14,0x4f5254);b.grid((s,t)=>{const p=fin(s,t),c=[p[0]-u,p[2]-v],l=Math.hypot(...c);p[0]+=c[0]/l*.022;p[2]+=c[1]/l*.022;return p},96,14,0x4f5254)
  // 九本の骨は膜の中心線。中ほどの輪は布巻き、下面が光る。小さな音響箱と斜めの索。
  const poles=[115,73,25,-26,-59,-92,-123,-157,161],R=y=>3.3-2.35*(y-Y)/(5.87-Y)
  poles.forEach((a,i)=>{
    const [p,q]=at(R(Y),a),[m,n]=at(R(5.87),a)
    for(const w of [-.035,.035]){const s=[-Math.sin(a*rad)*w,Math.cos(a*rad)*w];b.bar([p+s[0],Y,q+s[1]],[m+s[0],5.87,n+s[1]],.05,.07,0x9fa3a6)}
    if(i%2===0){const [x,z]=at(R(3.42)-.13,a);b.box(x,z,3.33,3.51,.15,.2,a,0xa6a9aa);b.box(at(R(3.42)-.21,a)[0],at(R(3.42)-.21,a)[1],3.345,3.495,.012,.175,a,0x55595c)}
    const next=poles[(i+1)%9],[x0,z0]=at(R(3.75),a),[x1,z1]=at(R(5.8),next),[x2,z2]=at(R(3.75),next),[x3,z3]=at(R(5.8),a)
    b.tube([[x0,3.75,z0],[x1,5.8,z1]],.0035,0x7b7f82,4);b.tube([[x2,3.75,z2],[x3,5.8,z3]],.0035,0x7b7f82,4)
    skin.face([[x0,3.78,z0],[x2,3.78,z2],[x1,5.8,z1],[x3,5.8,z3]],[.86,.9,.94])
  })
  b.ring(u,v,3.75,2.03,.045,0xb3b4b2,72);glow.ring(u,v,3.70,2.03,.02,[.8,.95,1.35],72)
  // 大きい音響箱が一つ、輪の内側に付く。
  const [x,z]=at(1.86,-150);b.box(x,z,3.72,4.1,.2,.3,-150,0xa9abab)
}

// 内張りと扉箱が占める範囲。u,y,v。
export function interior(u,y,v){
  const [a,x]=portalAt(u,v)
  if(a>2.2&&a<4.2&&Math.abs(x)<.62&&y<2.93)return true
  if(y>5.80)return false
  const q=apothem(u,v)
  // 切り口の細片（最大約13cm）が室内へ出ないだけの余裕を足す。
  return q<(y<DECK?3.02:y<WALL_TOP?wallAt(y)+.10:coneAt(y)+.10+.16*Math.sin(Math.PI*Math.min(1,(y-WALL_TOP)/(CROWN-WALL_TOP)+.06)))
}
// 既設の膜のうち、室内へ入る部分だけを細分して外した形を返す。元の法線・色を補間して受け継ぐ。
export function trimFilm(T,mesh,offset){
  const g=mesh.geometry,ix=g.index.array,names=Object.keys(g.attributes),src=names.map(n=>g.attributes[n]),out=names.map(()=>[])
  const read=i=>src.map(a=>Array.from({length:a.itemSize},(_,k)=>a.array[i*a.itemSize+k]))
  const pi=names.indexOf('position'),mid=(a,b)=>a.map((w,k)=>w.map((q,j)=>(q+b[k][j])/2))
  const test=p=>{const q=p[pi],[u,v]=local(q[0]+offset.x,q[2]+offset.z);return interior(u,q[1]+offset.y,v)}
  const emit=t=>t.forEach(p=>p.forEach((w,k)=>out[k].push(...w)))
  const size=t=>Math.max(...[0,1,2].map(i=>{const a=t[i][pi],b=t[(i+1)%3][pi];return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}))
  const walk=(t,depth)=>{
    const len=size(t),m=[mid(t[0],t[1]),mid(t[1],t[2]),mid(t[2],t[0])]
    if(len<.045||depth>9){const c=t[0].map((w,k)=>w.map((q,j)=>(q+t[1][k][j]+t[2][k][j])/3));if(!test(c))emit(t);return}
    if(len<1.2){const hits=[...t,...m].filter(test).length;if(hits===0){emit(t);return}if(hits===6)return}
    // 最長辺だけを割り、細長い面で枚数が増え過ぎないようにする。
    const e=[0,1,2].map(i=>{const a=t[i][pi],b=t[(i+1)%3][pi];return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}),i=e.indexOf(Math.max(...e))
    walk([t[i],m[i],t[(i+2)%3]],depth+.5);walk([m[i],t[(i+1)%3],t[(i+2)%3]],depth+.5)
  }
  let changed=false
  for(let j=0;j<ix.length;j+=3){
    if(ix[j]===ix[j+1]||ix[j+1]===ix[j+2]||ix[j]===ix[j+2])continue
    const t=[read(ix[j]),read(ix[j+1]),read(ix[j+2])],before=out[0].length
    // 室内に触れない面は元の三角形のまま残す。
    const probe=[];for(let a=0;a<=8;a++)for(let c=0;c<=8-a;c++)probe.push(t[0].map((w,k)=>w.map((q,l)=>(q*a+t[1][k][l]*c+t[2][k][l]*(8-a-c))/8)))
    if(!probe.some(test)){emit(t);continue}
    changed=true;walk(t,0)
    if(out[0].length<before)throw Error('L08 の膜の切り取り')
  }
  if(!changed)return null
  const next=new T.BufferGeometry()
  names.forEach((n,k)=>next.setAttribute(n,new T.BufferAttribute(new Float32Array(out[k]),src[k].itemSize)))
  next.computeBoundingSphere()
  return next
}
