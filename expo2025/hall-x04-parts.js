import * as T from './lib/three.module.min.js'
import {ROOM,DOOR,STAGE,STAIR} from './hall-x04-plan.js'

// 材の種類。色は頂点色、寸法はUV（m）で受け渡し、1回の描画にまとめる。
export const KIND={paint:0,carpet:1,steel:2,nose:3,lens:4,louver:5,plaster:6,cloth:7,door:8}
// 0：吹抜けの回廊、1：西の回廊、2：南の退出通路。届く光だけを足す。
const navy=[.020,.040,.064],black=[.010,.013,.018],steel=[.030,.033,.042],taupe=[.155,.144,.142]

export function builder(){
  const pos=[],nor=[],rgb=[],spec=[],uv=[],ix=[]
  function point(p,n,o,a,b){
    pos.push(...p);nor.push(...n);rgb.push(...o.c);spec.push(o.k||0,o.z||0,o.w||0,o.e||0);uv.push(a,b)
    return pos.length/3-1
  }
  // 表から見て反時計回り。UVは長さと高さのm単位。
  function quad(a,b,c,d,o,at=[0,0]){
    const e=b.map((x,i)=>x-a[i]),f=d.map((x,i)=>x-a[i]),g=c.map((x,i)=>x-a[i])
    const m=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]]
    const l=Math.hypot(...m)||1,n=m.map(x=>x/l),w=Math.hypot(...e)||1,x=e.map(q=>q/w)
    const along=q=>q[0]*x[0]+q[1]*x[1]+q[2]*x[2]
    const y=[n[1]*x[2]-n[2]*x[1],n[2]*x[0]-n[0]*x[2],n[0]*x[1]-n[1]*x[0]]
    const rise=q=>q[0]*y[0]+q[1]*y[1]+q[2]*y[2]
    const k=point(a,n,o,at[0],at[1])
    point(b,n,o,at[0]+w,at[1]);point(c,n,o,at[0]+along(g),at[1]+rise(g));point(d,n,o,at[0]+along(f),at[1]+rise(f))
    ix.push(k,k+1,k+2,k,k+2,k+3)
  }
  function tri(a,b,c,o){
    const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize().toArray()
    ix.push(point(a,n,o,0,0),point(b,n,o,1,0),point(c,n,o,0,1))
  }
  // 面の指定は n・s（南北）、e・w（東西）、t・b（上下）。見えない面は作らない。
  function box(u0,u1,y0,y1,v0,v1,o,faces='nsewtb'){
    const f=x=>faces.includes(x)
    if(f('s'))quad([u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],o,[-v1,y0])
    if(f('n'))quad([u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0],o,[v0,y0])
    if(f('w'))quad([u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1],o,[u0,y0])
    if(f('e'))quad([u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],o,[-u1,y0])
    if(f('t'))quad([u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0],o,[u0,-v1])
    if(f('b'))quad([u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1],o,[u0,v0])
  }
  // 二点を結ぶ角材。w は水平の幅、h は成。
  function bar(a,b,w,h,o){
    const d=b.map((x,i)=>x-a[i]),l=Math.hypot(...d),x=d.map(q=>q/l)
    let s=Math.abs(x[1])>.98?[1,0,0]:[x[2],0,-x[0]]
    const m=Math.hypot(...s);s=s.map(q=>q/m)
    const t=[s[1]*x[2]-s[2]*x[1],s[2]*x[0]-s[0]*x[2],s[0]*x[1]-s[1]*x[0]].map(q=>-q)
    const at=(p,i,j)=>p.map((q,k)=>q+s[k]*w*.5*i+t[k]*h*.5*j)
    const A=[at(a,-1,-1),at(a,1,-1),at(a,1,1),at(a,-1,1)],B=[at(b,-1,-1),at(b,1,-1),at(b,1,1),at(b,-1,1)]
    const flip=(x[1]*s[2]-x[2]*s[1])*t[0]+(x[2]*s[0]-x[0]*s[2])*t[1]+(x[0]*s[1]-x[1]*s[0])*t[2]>0
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      if(flip)quad(A[i],A[j],B[j],B[i],o);else quad(A[j],A[i],B[i],B[j],o)
    }
    if(flip){quad(A[3],A[2],A[1],A[0],o);quad(B[0],B[1],B[2],B[3],o)}
    else{quad(A[0],A[1],A[2],A[3],o);quad(B[3],B[2],B[1],B[0],o)}
  }
  // 折れ線に沿う丸い管。ケーブルと配管。
  function tube(path,r,sides,o,cap=true){
    const V=q=>new T.Vector3(...q),pts=path.map(V)
    let ref=new T.Vector3(0,1,0),last
    pts.forEach((p,i)=>{
      const d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
      if(!i&&Math.abs(d.y)>.9)ref.set(1,0,0)
      const a=ref.clone().addScaledVector(d,-ref.dot(d)).normalize(),b=d.clone().cross(a)
      ref=a.clone()
      const R=Array.isArray(r)?r[i]:r,row=[]
      for(let j=0;j<sides;j++){
        const t=j/sides*Math.PI*2,m=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t))
        row.push(point(p.clone().addScaledVector(m,R).toArray(),m.toArray(),o,j/sides,i))
      }
      if(last)for(let j=0;j<sides;j++){const k=(j+1)%sides;ix.push(last[j],last[k],row[j],last[k],row[k],row[j])}
      if(cap&&(i===0||i===pts.length-1)){
        const n=d.clone().multiplyScalar(i?1:-1).toArray(),c=point(p.toArray(),n,o,.5,.5)
        const rim=row.map((_,j)=>point(pos.slice(row[j]*3,row[j]*3+3),n,o,0,0))
        for(let j=0;j<sides;j++){const k=(j+1)%sides;i?ix.push(c,rim[j],rim[k]):ix.push(c,rim[k],rim[j])}
      }
      last=row
    })
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setAttribute('spec',new T.Float32BufferAttribute(spec,4))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1))
    g.computeBoundingSphere()
    return g
  }
  return {quad,tri,box,bar,tube,geometry,get size(){return ix.length/3}}
}

// 西の回廊から吹抜けへ出る開口の上端。
const RIM=2.46
const west=-2.99,south=-1.92,deck=STAGE.high,sky=6.35
const arc=(t,r=STAGE.arc[2])=>[STAGE.arc[0]-r*Math.cos(t),STAGE.arc[1]-r*Math.sin(t)]
// 観覧ステージの縁。北の階段の上から円弧を回り、東の階段の上まで。
export function edgeLine(offset=0,step=.24){
  const out=[],r=STAGE.arc[2]+offset,n0=STAGE.north[1]-offset,e0=STAGE.east[1]-offset
  const v0=STAIR.north-STAIR.tread*STAIR.steps,u0=STAIR.east-STAIR.tread*STAIR.steps
  for(let v=v0;v>STAGE.arc[1]+.01;v-=step)out.push([n0,v])
  const m=Math.ceil(r*Math.PI/2/step)
  for(let i=0;i<=m;i++)out.push(arc(i/m*Math.PI/2,r))
  const n=Math.ceil((u0-STAGE.arc[0])/step)
  for(let i=1;i<=n;i++)out.push([STAGE.arc[0]+(u0-STAGE.arc[0])*i/n,e0])
  return out
}

export function aisles(){
  const b=builder(),{box,quad,bar,tube}=b
  const paint={c:navy},dark={c:black,k:KIND.cloth},frame={c:steel,k:KIND.steel},rug={c:[.060,.088,.105],k:KIND.carpet}
  const lens=(z=0,e=1)=>({c:[1,.93,.82],k:KIND.lens,z,e})
  const [nu,nf]=STAGE.north,[ev,ef]=STAGE.east

  // ---- 北と東の回廊。壁はLED面の上下まで一続きの濃紺。
  quad([nu,0,west],[nu,0,ev],[nu,sky,ev],[nu,sky,west],paint,[-west,0])
  quad([nu,0,ev],[south,0,ev],[south,sky,ev],[nu,sky,ev],paint,[nu,0])
  quad([-13.09,0,west],[nu,0,west],[nu,sky,west],[-13.09,sky,west],paint,[13.09,0])
  // 西の回廊の低い天井は v=-2.45 で切れ、その上は吹抜けの壁になる。
  const brow=-2.45
  quad([-10.81,RIM,brow],[-13.09,RIM,brow],[-13.09,sky,brow],[-10.81,sky,brow],paint,[10.81,RIM])
  quad([-13.09,RIM,brow],[-13.09,RIM,west],[-13.09,sky,west],[-13.09,sky,brow],paint,[-brow,RIM])
  quad([-10.81,RIM,west],[-10.81,RIM,brow],[-10.81,sky,brow],[-10.81,sky,west],paint,[west,RIM])
  quad([-10.73,0,west],[-10.81,0,west],[-10.81,sky,west],[-10.73,sky,west],paint,[10.73,0])
  quad([-13.09,sky,west],[-10.81,sky,west],[-10.81,sky,brow],[-13.09,sky,brow],dark,[0,0])
  quad([south,0,ev],[south,0,-14.09],[south,sky,-14.09],[south,sky,ev],paint,[ev,0])
  quad([south,2.78,-14.09],[south,2.78,-11.8],[south,sky,-11.8],[south,sky,-14.09],paint,[-14.09,2.78])
  // 天井は設備を暗く塗り込んだ面。
  quad([nu,sky,ev],[-10.73,sky,ev],[-10.73,sky,west],[nu,sky,west],dark,[0,0])
  quad([-10.73,sky,ev],[south,sky,ev],[south,sky,-11.8],[-10.73,sky,-11.8],dark,[0,0])
  // 床は50cm角のタイルカーペット。
  quad([nu,0,west],[-10.735,0,west],[-10.735,0,ev],[nu,0,ev],rug,[nu,-west])
  quad([-10.735,0,-11.805],[south,0,-11.805],[south,0,ev],[-10.735,0,ev],rug,[-10.735,11.805])

  // ---- 観覧ステージ。前壁、縁の鋼材、床。
  const rim=edgeLine(),lip=edgeLine(-.035)
  let run=0
  for(let i=1;i<rim.length;i++){
    const [a,c]=rim[i-1],[d,e]=rim[i],l=Math.hypot(d-a,e-c)
    quad([a,0,c],[d,0,e],[d,1.68,e],[a,1.68,c],paint,[run,0])
    const [f,g]=lip[i-1],[h,k]=lip[i]
    quad([f,1.66,g],[h,1.66,k],[h,2,k],[f,2,g],frame,[run,1.66])
    quad([f,2,g],[h,2,k],[d,2,e],[a,2,c],frame,[run,0])
    quad([a,1.66,c],[d,1.66,e],[h,1.66,k],[f,1.66,g],frame,[run,0])
    quad([d,deck,e],[a,deck,c],[a,2,c],[d,2,e],frame,[run,0])
    // 床は外側の壁へ向かって帯状に張る。角は両方の壁へ分かれる。
    const north=i<=rim.findIndex(p=>p[1]<=STAGE.arc[1]),o={...rug,w:deck}
    const outer=([x,y])=>{
      if(y>STAGE.arc[1])return [nu,y]
      if(x>STAGE.arc[0])return [x,ev]
      const p=x-STAGE.arc[0],q=y-STAGE.arc[1],s=Math.min((nu-STAGE.arc[0])/Math.min(p,-1e-6),(ev-STAGE.arc[1])/Math.min(q,-1e-6))
      return [STAGE.arc[0]+p*s,STAGE.arc[1]+q*s]
    }
    const A=outer([a,c]),B=outer([d,e])
    const flat=(p,q,r,s)=>{
      const k=[p,q,r,s].map(([x,y])=>[x,deck,y])
      quad(k[0],k[1],k[2],k[3],o,[0,0])
    }
    if(Math.abs(A[0]-nu)<1e-4&&Math.abs(B[1]-ev)<1e-4&&Math.abs(B[0]-nu)>1e-4){flat([a,c],[d,e],B,[nu,ev]);flat([a,c],[nu,ev],A,A)}
    else flat([a,c],[d,e],B,A)
    run+=l
  }
  // 縁の鋼材に約950mm間隔で付く補剛板。
  run=0
  for(let i=1,next=.3;i<lip.length;i++){
    const [a,c]=lip[i-1],[d,e]=lip[i],l=Math.hypot(d-a,e-c)
    while(next<=run+l){
      const t=(next-run)/l,x=a+(d-a)*t,y=c+(e-c)*t,m=[-(e-c)/l,(d-a)/l]
      bar([x,1.67,y],[x,1.98,y],.012,.07,frame)
      next+=.95
    }
    run+=l
  }

  // ---- 階段。蹴上160mm・踏面301mm。段鼻だけが光を返す。
  const flight=(start,put)=>{
    for(let k=1;k<=STAIR.steps+1;k++){
      const s=start-STAIR.tread*(k-1),y=STAIR.rise*k
      put(s,y,k<=STAIR.steps)
    }
  }
  const nose={c:[.46,.50,.53],k:KIND.nose}
  flight(STAIR.north,(v,y,tread)=>{
    quad([nu,y-STAIR.rise,v],[nf,y-STAIR.rise,v],[nf,y-.03,v],[nu,y-.03,v],{...paint,w:y-STAIR.rise},[0,0])
    box(nu,nf-.03,y-.03,y,v-.045,v+.012,{...nose,w:y-STAIR.rise},'wtb')
    if(tread)quad([nu,y,v-.045],[nf-.03,y,v-.045],[nf-.03,y,v-STAIR.tread],[nu,y,v-STAIR.tread],{...rug,w:y},[0,0])
  })
  flight(STAIR.east,(u,y,tread)=>{
    quad([u,y-STAIR.rise,ef],[u,y-STAIR.rise,ev],[u,y-.03,ev],[u,y-.03,ef],{...paint,w:y-STAIR.rise},[0,0])
    box(u-.045,u+.012,y-.03,y,ev,ef-.03,{...nose,w:y-STAIR.rise},'stb')
    if(tread)quad([u-STAIR.tread,y,ef-.03],[u-.045,y,ef-.03],[u-.045,y,ev],[u-STAIR.tread,y,ev],{...rug,w:y},[0,0])
  })
  // 階段の側面は、踏面に沿って立ち上がる濃紺の塞ぎ板。
  const top=STAIR.tread*STAIR.steps,slope=STAIR.rise/STAIR.tread
  {
    const a=STAIR.north,z=a-top
    quad([nf+.02,0,a],[nf+.02,0,z],[nf+.02,deck,z],[nf+.02,.24,a],paint,[0,0])
    quad([nf-.03,0,z],[nf-.03,0,a],[nf-.03,.24,a],[nf-.03,deck+.08,z],paint,[0,0])
    quad([nf+.02,.24,a],[nf+.02,deck,z],[nf-.03,deck,z],[nf-.03,.24,a],frame,[0,0])
    quad([nf-.03,0,a],[nf+.02,0,a],[nf+.02,.24,a],[nf-.03,.24,a],paint,[0,0])
    const b=STAIR.east,y=b-top
    quad([y,0,ef+.02],[b,0,ef+.02],[b,.24,ef+.02],[y,deck,ef+.02],paint,[0,0])
    quad([b,0,ef-.03],[y,0,ef-.03],[y,deck+.08,ef-.03],[b,.24,ef-.03],paint,[0,0])
    quad([y,deck,ef+.02],[b,.24,ef+.02],[b,.24,ef-.03],[y,deck,ef-.03],frame,[0,0])
    quad([b,0,ef+.02],[b,0,ef-.03],[b,.24,ef-.03],[b,.24,ef+.02],paint,[0,0])
  }

  // ---- 手すり。平らな笠木と細い縦桟。階段は濃い茶、ステージは黒い鋼。
  const rail={c:[.020,.021,.024],k:KIND.steel},wood={c:[.075,.042,.026],k:KIND.steel}
  const crest=edgeLine(.02,.1)
  for(let i=1;i<crest.length;i++){
    const [a,c]=crest[i-1],[d,e]=crest[i]
    bar([a,2.72,c],[d,2.72,e],.05,.012,rail)
    if(i%4===1)bar([a,2.03,c],[d,2.03,e],.03,.01,rail)
  }
  crest.forEach(([a,c],i)=>{
    // 約1.2mごとの支柱は桟より太い。
    const post=i%12===0||i===crest.length-1
    bar([a,1.96,c],[a,2.715,c],post?.032:.009,post?.032:.009,rail)
  })
  const climb=(start,at)=>{
    const low=at(start-.02),high=at(start-top)
    bar([low[0],.16+.8,low[1]],[high[0],deck+.8,high[1]],.055,.018,wood)
    for(let i=0;i<=33;i++){
      const s=start-.02-(top-.02)*i/33,[x,y]=at(s),h=.16+slope*(start-s),post=i%11===0
      bar([x,h+.06,y],[x,h+.79,y],post?.03:.009,post?.03:.009,rail)
    }
  }
  climb(STAIR.north,s=>[nf+.0,s]);climb(STAIR.east,s=>[s,ef])

  // ---- 鉄骨。ステージの縁の線に立つ柱と梁、V字の筋交い。
  const h=(a,c,w,d,o)=>{
    // H形鋼：二枚のフランジとウェブ。
    const up=Math.abs(c[1]-a[1])>.2&&Math.hypot(c[0]-a[0],c[2]-a[2])<.01
    if(up){
      const side=o.side||'u',f=.014
      const [x,,y]=a,e=(p,q,r,s)=>box(x+p,x+q,a[1],c[1],y+r,y+s,o,'nsew')
      if(side==='u'){e(-w/2,w/2,-d/2,-d/2+f);e(-w/2,w/2,d/2-f,d/2);e(-.006,.006,-d/2,d/2)}
      else{e(-d/2,-d/2+f,-w/2,w/2);e(d/2-f,d/2,-w/2,w/2);e(-d/2,d/2,-.006,.006)}
      return
    }
    const lift=(p,k)=>[p[0],p[1]+k,p[2]]
    bar(lift(a,d/2),lift(c,d/2),w,.016,o);bar(lift(a,-d/2),lift(c,-d/2),w,.016,o);bar(a,c,.012,d,o)
  }
  const line=nf-.06
  h([line,4.35,west],[line,4.35,ef-.06],.2,.4,frame)
  h([line,4.35,ef-.06],[south,4.35,ef-.06],.2,.4,frame)
  for(const [v,x] of [[-8.1,'u'],[-10.9,'u']])h([line,deck,v],[line,sky,v],.2,.2,{...frame,side:x})
  for(const u of [-7.13,-9.83])h([u,deck,ef-.06],[u,sky,ef-.06],.2,.2,{...frame,side:'v'})
  h([line,deck,ef-.06],[line,sky,ef-.06],.2,.2,{...frame,side:'u'})
  for(const v of [-8.1,-10.9])h([line,2.08,-9.45],[line,4.15,v+(v>-9?-.12:.12)],.12,.13,frame)
  for(const u of [-7.13,-9.83])h([-8.43,2.08,ef-.06],[u+(u>-8?-.12:.12),4.15,ef-.06],.12,.13,frame)
  box(line-.17,line+.17,2,2.16,-9.62,-9.28,frame);box(-8.6,-8.26,2,2.16,ef-.23,ef+.11,frame)
  // ガラスの上に載る段付きの下がり壁。
  box(-11.09,-10.735,6.06,sky,-11.8,west,dark,'nb');box(-10.9,-10.735,5.99,6.06,-11.8,west,frame,'nb')
  box(-11.09,south,6.06,sky,-12.16,-11.805,dark,'enb');box(-10.9,south,5.99,6.06,-11.97,-11.805,frame,'enb')
  // ガラスの足元の溝形鋼。
  box(-10.84,-10.735,0,.075,-11.9,west,frame,'nt');box(-10.84,south,0,.075,-11.91,-11.805,frame,'et')

  // ---- ステージ下の換気口、天井の換気口・配管・音響。
  for(const v of [-8.3,-9.5,-11.2])quad([nf+.004,.13,v+.3],[nf+.004,.13,v-.3],[nf+.004,.65,v-.3],[nf+.004,.65,v+.3],{c:[.03,.033,.04],k:KIND.louver},[0,0])
  quad([-12.62,sky-.006,-8.95],[-12.02,sky-.006,-8.95],[-12.02,sky-.006,-8.25],[-12.62,sky-.006,-8.25],{c:[.05,.054,.062],k:KIND.louver},[0,0])
  const pipe={c:[.05,.053,.06],k:KIND.steel}
  tube([[-11.8,6,west],[-11.8,6,-12.9]],.024,8,pipe);tube([[-11.8,6,-12.9],[south,6,-12.9]],.024,8,pipe)
  for(const v of [-4.4,-7.2,-10,-12.4])tube([[-11.8,6,v],[-11.8,sky,v]],.009,5,pipe,false)
  for(const u of [-9.6,-7,-4.4])tube([[u,6,-12.9],[u,sky,-12.9]],.009,5,pipe,false)
  const speaker=(u,v,a)=>{
    // 首を振った小型の箱型スピーカー。
    const c=Math.cos(a),s=Math.sin(a),at=(x,y,z)=>[u+c*x-s*z,y,v+s*x+c*z],o={c:[.045,.047,.052],k:KIND.steel}
    bar(at(0,5.98,0),at(0,5.84,0),.03,.03,o)
    bar(at(0,5.76,-.13),at(0,5.70,.15),.2,.17,o)
    bar(at(0,5.704,.146),at(0,5.7,.156),.16,.13,{c:[.10,.105,.115],k:KIND.steel})
  }
  speaker(-11.8,-8.85,.2);speaker(-11.8,-11.6,.2);speaker(-8.4,-12.9,1.4);speaker(-5.2,-12.9,1.4)
  const spot=(u,v,y,z,e,r=.045)=>{
    const o=lens(z,e),n=12
    for(let i=0;i<n;i++){
      const p=i/n*Math.PI*2,q=(i+1)/n*Math.PI*2,a=x=>[u+r*Math.cos(x),y-.004,v+r*Math.sin(x)],c=x=>[u+(r+.017)*Math.cos(x),y-.003,v+(r+.017)*Math.sin(x)]
      quad([u,y-.004,v],a(p),a(q),a(q),o);quad(a(p),c(p),c(q),a(q),{c:[.16,.16,.17],k:KIND.steel,z})
    }
  }
  for(const v of [-6.3,-9.35,-10.5])spot(-12.5,v,sky,0,.55)
  for(const u of [-8.9,-6.2,-3.4])spot(u,-13.6,sky,0,.55)
  return {b,spot}
}

// 西の回廊、展示室への開口、南の退出通路、二つの外扉。
// 入口の協賛の壁の南端と北端。
export const LOGO=[-8.81,-11.23]
export const WASH=[-9.07,-9.79,-10.53,-11.24]
export function lobbies({b,spot}){
  const {box,quad,bar}=b
  const wall={c:taupe,k:KIND.plaster,z:1},lid={c:[.62,.60,.585],k:KIND.plaster,z:1},rug={c:[.12,.115,.115],k:KIND.carpet,z:1}
  const dark={c:[.018,.018,.021],z:1},top=2.78,out=-.53,inn=-2.545,brow=-2.45,rim=RIM
  const [da,db]=[DOOR.west-DOOR.width/2,DOOR.west+DOOR.width/2]
  // 外側の長い壁は扉の開口で分かれる。
  // 北側には協賛の壁（LOGO の範囲）が同じ面で入る。
  const soot={...wall,c:[.105,.102,.104]},[la,lb]=LOGO
  quad([da,0,out],[la,0,out],[la,top,out],[da,top,out],soot,[-da,0]);quad([lb,0,out],[-13.09,0,out],[-13.09,top,out],[lb,top,out],soot,[-lb,0])
  quad([south,0,out],[db,0,out],[db,top,out],[south,top,out],wall,[-south,0])
  quad([db,2,out],[da,2,out],[da,top,out],[db,top,out],wall,[0,2])
  // 扉までの厚み。黒い防音扉の枠。
  const jamb={c:[.022,.022,.025],k:KIND.door,z:1}
  quad([da,0,-.02],[da,0,out],[da,2,out],[da,2,-.02],jamb,[0,0]);quad([db,0,out],[db,0,-.02],[db,2,-.02],[db,2,out],jamb,[0,0])
  quad([da,2,out],[db,2,out],[db,2,-.02],[da,2,-.02],jamb,[0,0])
  quad([da,0,-.02],[db,0,-.02],[db,0,out],[da,0,out],rug,[da,0])
  // 前面の舗装へなだらかに下りる敷居。
  quad([da,-.034,.24],[db,-.034,.24],[db,0,-.02],[da,0,-.02],{c:[.05,.05,.053],k:KIND.nose,z:1},[0,0])
  // 展示室側の間仕切り。
  quad([-10.81,0,inn],[-7.06,0,inn],[-7.06,top,inn],[-10.81,top,inn],wall,[-10.81,0])
  quad([-5.05,0,inn],[south,0,inn],[south,top,inn],[-5.05,top,inn],wall,[-5.05,0])
  quad([-10.81,0,west],[-10.81,0,inn],[-10.81,rim,inn],[-10.81,rim,west],wall,[0,0])
  // 端の壁。北の壁にスタッフの一覧を掲げる。
  quad([-13.09,0,out],[-13.09,0,brow],[-13.09,top,brow],[-13.09,top,out],wall,[-out,0]);quad([-13.09,0,brow],[-13.09,0,west],[-13.09,rim,west],[-13.09,rim,brow],wall,[-brow,0])
  // 吹抜けへ出る所の垂れ壁の、通路の側。
  quad([-10.81,rim,brow+.004],[-10.81,rim,inn],[-10.81,top,inn],[-10.81,top,brow+.004],wall,[0,rim])
  quad([-13.09,rim,brow+.004],[-10.81,rim,brow+.004],[-10.81,top,brow+.004],[-13.09,top,brow+.004],wall,[-13.09,rim])
  quad([south,0,inn],[south,0,out],[south,top,out],[south,top,inn],wall,[inn,0])
  // 天井と床。北の回廊へは天井が途切れて吹抜けへ出る。
  quad([-10.81,top,inn],[south,top,inn],[south,top,out],[-10.81,top,out],lid,[-10.81,inn])
  quad([-13.09,top,brow],[-10.81,top,brow],[-10.81,top,out],[-13.09,top,out],lid,[-13.09,brow])
  quad([-13.09,0,out],[south,0,out],[south,0,inn],[-13.09,0,inn],rug,[-13.09,-out])
  quad([-13.09,0,inn],[-10.81,0,inn],[-10.81,0,west],[-13.09,0,west],rug,[-13.09,-inn])
  // 展示室の手前の奥行き。上部は黒い垂れ壁。
  const a=-7.06,c=-5.05,p=DOOR.room-DOOR.roomWidth/2,q=DOOR.room+DOOR.roomWidth/2,back=-2.93,hi=DOOR.roomTop
  quad([a,0,inn],[a,0,back],[a,top,back],[a,top,inn],dark,[0,0]);quad([c,0,back],[c,0,inn],[c,top,inn],[c,top,back],dark,[0,0])
  quad([a,top,back],[c,top,back],[c,top,inn],[a,top,inn],dark,[0,0])
  quad([a,0,back],[p,0,back],[p,top,back],[a,top,back],dark,[0,0]);quad([q,0,back],[c,0,back],[c,top,back],[q,top,back],dark,[0,0])
  quad([a,0,inn],[c,0,inn],[c,0,west],[a,0,west],rug,[a,-inn])
  const casing={c:[.02,.021,.024],k:KIND.steel,z:1}
  quad([p,0,back],[p,0,west],[p,hi,west],[p,hi,back],casing,[0,0]);quad([q,0,west],[q,0,back],[q,hi,back],[q,hi,west],casing,[0,0])
  quad([q,top,west+.03],[p,top,west+.03],[p,hi,west+.03],[q,hi,west+.03],dark,[0,0])
  // 天井の丸い灯。
  for(const u of [-12.1,-10.2,-8.2,-6.05,-4.07,-2.7])spot(u,-1.55,top,1,.9,.05)
  // 協賛の壁へ向けた筒形の灯。会期中の4K映像の1コマで位置を解いた。
  for(const u of WASH){bar([u,top,-.98],[u,top-.13,-.94],.075,.075,dark);spot(u,-.94,top-.135,1,1.2,.032)}

  // ---- 南の退出通路。
  const lid2=2.78,E=-14.09,W=-12.12,end=.5,[sa,sb]=[DOOR.south-DOOR.width/2,DOOR.south+DOOR.width/2]
  const slate={c:[.105,.102,.104],k:KIND.plaster,z:2},ink={c:[.020,.022,.040],k:KIND.cloth,z:2},mat={c:[.235,.22,.205],k:KIND.carpet,z:2},night={c:[.016,.016,.019],z:2}
  quad([south,0,E],[end,0,E],[end,lid2,E],[south,lid2,E],slate,[south,0])
  quad([end,0,W],[south,0,W],[south,lid2,W],[end,lid2,W],{...night,k:KIND.plaster},[-end,0])
  quad([south,lid2,E],[end,lid2,E],[end,lid2,W],[south,lid2,W],night,[south,E])
  quad([south,0,W],[end,0,W],[end,0,E],[south,0,E],mat,[south,-W])
  quad([end,0,sb],[end,0,W],[end,lid2,W],[end,lid2,sb],night,[0,0]);quad([end,0,E],[end,0,sa],[end,lid2,sa],[end,lid2,E],night,[0,0])
  quad([end,2,sa],[end,2,sb],[end,lid2,sb],[end,lid2,sa],night,[0,2])
  const gate={c:[.022,.022,.025],k:KIND.door,z:2}
  quad([end,0,sa],[.96,0,sa],[.96,2,sa],[end,2,sa],gate,[0,0]);quad([.96,0,sb],[end,0,sb],[end,2,sb],[.96,2,sb],gate,[0,0])
  quad([end,2,sa],[.96,2,sa],[.96,2,sb],[end,2,sb],gate,[0,0])
  quad([end,0,sb],[.96,0,sb],[.96,0,sa],[end,0,sa],mat,[end,-sb])
  quad([.96,0,sb],[1.2,-.012,sb],[1.2,-.012,sa],[.96,0,sa],{c:[.05,.05,.053],k:KIND.nose,z:2},[0,0])
  // 回廊との境の遮光の仕切り。布張りの濃紺で、掲示を留める。
  box(-2.0,south,0,sky,-12.79,-11.8,{...ink,z:0},'ne')
  quad([-1.92,0,-11.8],[-1.92,0,-12.79],[-1.92,lid2,-12.79],[-1.92,lid2,-11.8],ink,[0,0])
  // 展示の光が掛からない、ロゴ壁の上の灯具。
  for(const u of [-1.35,-.25])spot(u,-12.55,lid2,2,1.2,.05)

  // ---- 外扉。厚い黒の防音扉を外へ開いた姿。
  // 西は隣の出隅と待機列の帯の柱を避けて113度、南は100度まで開く。開き角は推定。
  leaf(b,[db+.03,0,.03],[db+.42,0,.95],1,1)
  leaf(b,[1.01,0,sa-.03],[1.995,0,sa-.204],-1,2)
}
// 西の回廊の備品。会期中の4K映像に写る消毒の台、白い板の台二つ、機材室の扉の握り。
// 寸法は一覧の行の間隔と回廊の幅から測った。数cmから10cm程度の幅がある。
export const ROOMKEY={u:-1.926,v:[-2.25,-1.4],high:2.1},CARE={u:-4.78,v:-2.33,y:1.1,size:[.21,.297]}
export function fittings({b}){
  const {box,quad,bar,tube}=b,z=1
  const ink={c:[.016,.016,.018],k:KIND.door,z},metal={c:[.10,.10,.105],k:KIND.nose,z},white={c:[.80,.79,.76],k:KIND.plaster,z},lit={c:[.90,.88,.84],k:KIND.plaster,z,e:.32}
  // 機材室の扉の棒の握りと錠。
  const h=ROOMKEY.v[1]-.045,f=ROOMKEY.u
  bar([f,.93,h],[f-.055,.93,h],.018,.018,metal);bar([f-.05,.93,h+.01],[f-.05,.93,h-.16],.018,.018,metal)
  box(f-.014,f,1.005,1.045,h-.02,h+.02,metal,'nsewtb')
  // 消毒の台。案内の板、受け皿、白い容器。容器の札は読めないので描かない。
  const {u,v,y,size:[w,t]}=CARE
  box(u-w/2-.006,u+w/2+.006,y-.006,y+t+.006,v-.012,v-.002,ink)
  box(u-.02,u+.02,.02,y,v-.045,v-.012,ink);box(u-.15,u+.15,0,.02,v-.15,v+.17,ink)
  box(u-.12,u+.12,.875,.89,v-.012,v+.17,ink)
  const m=v+.075
  tube([[u,.89,m],[u,1.0,m]],.037,12,white);tube([[u,1.0,m],[u,1.025,m]],.02,10,white);tube([[u,1.025,m],[u,1.065,m]],.008,8,white)
  bar([u-.03,1.072,m],[u+.03,1.072,m],.02,.016,white)
  // 白い板の台。板には字の跡が見えない。手元灯の黒い頭と支柱が前に出る。
  for(const [p,q,a,c] of [[-4.4,-2.28,0,1],[-12.8,-1.08,1,0]]){
    // a・c は板の正面の向き（南・西）。
    const at=(s,k,e)=>[p+a*k+c*s,e,q+c*k-a*s],tilt=40*Math.PI/180,S=Math.sin(tilt),C=Math.cos(tilt),on=(s,l,k=0)=>at(s,-l*S+k*C,1.2+l*C+k*S)
    quad(on(-.15,-.18,.006),on(.15,-.18,.006),on(.15,.18,.006),on(-.15,.18,.006),lit)
    quad(on(.155,-.27),on(-.155,-.27),on(-.155,.185),on(.155,.185),ink);quad(on(-.155,-.27),on(.155,-.27),on(.155,.185),on(-.155,.185),ink)
    bar(at(0,-.02,.02),at(0,-.02,1.18),.035,.035,ink)
    bar(on(0,-.27,.03),on(0,.0,.05),.022,.022,ink);bar(on(-.038,.012,.055),on(.038,.012,.055),.045,.03,ink)
    const arc=[];for(let i=0;i<=10;i++){const r=Math.PI*i/10;arc.push(at(.17*Math.cos(r),.17*Math.sin(r)-.02,.014))}
    tube(arc,.013,6,ink);bar(at(-.17,-.02,.014),at(.17,-.02,.014),.026,.026,ink)
  }
}
// 扉1枚。蝶番、握り棒、周囲の気密材。a が蝶番、c が戸先。
function leaf(b,a,c,side,z){
  const {bar,quad}=b,d=[c[0]-a[0],0,c[2]-a[2]],l=Math.hypot(...d),x=d.map(q=>q/l),n=[x[2]*side,0,-x[0]*side]
  const at=(s,y,k)=>[a[0]+x[0]*s+n[0]*k,y,a[2]+x[2]*s+n[2]*k]
  const o={c:[.028,.028,.031],k:KIND.door,z},seal={c:[.008,.008,.009],z},metal={c:[.30,.30,.31],k:KIND.nose,z}
  bar(at(0,1.0,0),at(l,1.0,0),.075,1.96,o)
  for(const k of [-.04,.04]){
    bar(at(.03,1.0,k),at(.055,1.0,k),.008,1.9,seal);bar(at(l-.055,1.0,k),at(l-.03,1.0,k),.008,1.9,seal)
    bar(at(l-.1,.88,k*2),at(l-.1,1.18,k*2),.022,.022,metal)
    for(const y of [.9,1.16])bar(at(l-.1,y,k),at(l-.1,y,k*2),.016,.016,metal)
  }
  for(const y of [.24,1.0,1.76])bar(at(-.012,y-.06,.03),at(-.012,y+.06,.03),.03,.03,metal)
}

// 展示室へ90度開いた二枚の扉。閉じると鏡の壁になる面を室外側に見せる。
export function roomLeaves(b){
  const {box}=b,{room,roomWidth,roomTop,leaf:w}=DOOR
  for(const s of [-1,1]){
    const u=room+s*(roomWidth/2+.03)
    // 回廊側だった面は明るい塗装。端は気密材と閉鎖器で黒い。
    const pale={c:[.56,.53,.52],k:KIND.plaster,z:3},edge={c:[.012,.012,.014],k:KIND.door,z:3}
    box(u-.03,u+.03,.012,roomTop-.012,west-w,west+.0,edge,'ewtb')
    const inner=s<0?'s':'n',o=u-s*.031
    if(inner==='s')b.quad([o,.012,west],[o,.012,west-w],[o,roomTop-.012,west-w],[o,roomTop-.012,west],pale,[0,0])
    else b.quad([o,.012,west-w],[o,.012,west],[o,roomTop-.012,west],[o,roomTop-.012,west-w],pale,[0,0])
    for(const y of [.35,1.25,2.12])box(u-s*.05-.012,u-s*.05+.012,y-.07,y+.07,west-w+.03,west-w+.08,{c:[.22,.22,.23],k:KIND.nose,z:3})
  }
}
