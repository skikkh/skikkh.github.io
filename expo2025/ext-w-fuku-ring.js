// 休憩所1「ころころひろば」の円い囲い。縁は斜めの平面で切れ、奥が高く手前が低い。
// 寸法は、夕方の実写580番と、昼の動画の静止画を同時に解いた値（中心は会場座標、角度0は東、90は南）。
const CX=-353.74,CZ=73.68,RO=6.15,RI=5.07,SHIFT=-.14,SIDES=22,TURN=-3.7
const rad=Math.PI/180
// 外も内も22角。内の角は .14m 北へずれる。縁の板の幅は約1.1m。
const outer=a=>[RO*Math.cos(a),RO*Math.sin(a)]
const inner=a=>[RI*Math.cos(a),SHIFT+RI*Math.sin(a)]
export const rimHeight=(x,z)=>1.6-.2*x+.042*z
// 離れて見る形。外の板、縁の板、内の板だけを、同じ寸法の22角で返す（色, 四隅）。
const lin=h=>[16,8,0].map(k=>{const v=(h>>k&255)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})
export function farRing(){
  const out=[],wood=[.62,.47,.39],rim=lin(0xc49e7c),up=(p,y)=>[CX+p[0],y,CZ+p[1]]
  for(let i=0;i<SIDES;i++){
    const [a,b]=[i,i+1].map(k=>(TURN+k*360/SIDES)*rad),p=outer(a),q=outer(b),r=inner(a),s=inner(b),y=rimHeight
    out.push([wood,[up(p,0),up(q,0),up(q,y(...q)),up(p,y(...p))]],[wood,[up(r,0),up(s,0),up(s,y(...s)),up(r,y(...r))]],[rim,[up(p,y(...p)),up(q,y(...q)),up(s,y(...s)),up(r,y(...r))]])
  }
  return out
}
const netEdge=(x,z)=>Math.min(.8-.105*x,rimHeight(x,z)-.05)
const put=(x,y,z)=>[CX+x,y,CZ+z]
function sheet(kit,rows,color,kind,flip=false){
  const w=rows[0].length,P=rows.flat(),F=[]
  for(let i=1;i<rows.length;i++)for(let j=1;j<w;j++){
    const a=(i-1)*w+j-1,b=a+1,c=a+w,d=c+1
    if(flip)F.push(a,b,c,b,d,c);else F.push(a,c,b,b,c,d)
  }
  kit.surface(P,F,color,kind)
}
// 黒い板の字は、細い線で縁取った角ばった字形（5×7のます目）。
const glyph={
  E:[[[0,0],[5,0],[5,1.2],[1.3,1.2],[1.3,2.9],[4.4,2.9],[4.4,4.1],[1.3,4.1],[1.3,5.8],[5,5.8],[5,7],[0,7]]],
  X:[[[0,0],[1.5,0],[2.5,2.3],[3.5,0],[5,0],[3.3,3.5],[5,7],[3.5,7],[2.5,4.7],[1.5,7],[0,7],[1.7,3.5]]],
  P:[[[0,0],[1.3,0],[1.3,2.6],[5,2.6],[5,7],[0,7]],[[1.3,3.8],[3.7,3.8],[3.7,5.8],[1.3,5.8]]],
  O:[[[0,0],[5,0],[5,7],[0,7]],[[1.3,1.2],[3.7,1.2],[3.7,5.8],[1.3,5.8]]],
  2:[[[0,0],[5,0],[5,1.2],[1.3,1.2],[1.3,2.9],[5,2.9],[5,7],[0,7],[0,5.8],[3.7,5.8],[3.7,4.1],[0,4.1]]],
  5:[[[0,0],[5,0],[5,4.1],[1.3,4.1],[1.3,5.8],[5,5.8],[5,7],[0,7],[0,2.9],[3.7,2.9],[3.7,1.2],[0,1.2]]]
}
glyph[0]=glyph.O
export const boards=[['EXPO',152.8,168.8,1.43,2.21],['2025',180.7,200.6,1.47,2.32]]
// 長い腰掛け。list は外側の脚の位置（進む向きの左手が奥）、depth は始まりと終わりの奥行き。
// 天板は幅約9.5cmの横張りの板。1枚ごとに濃さが少し違う。脚は淡い丸棒が前後二本。
export const eastBench=[[-346.2,77.6],[-345.95,76.6],[-345.72,75.6],[-345.54,74.7],[-345.28,73.95],[-344.98,73.2],[-344.67,72.45],[-344.33,71.8],[-343.94,71.2]]
export const southBench=[[-338.6,89.6],[-339.35,89.3],[-340.1,88.85],[-340.75,88.25],[-341.3,87.6],[-341.7,86.95],[-342,86.3],[-342.25,85.6],[-342.45,84.9],[-342.6,84.1],[-342.65,83.4],[-342.8,82.85],[-343.1,82.28],[-343.65,81.7],[-344.45,81.18],[-345.4,80.91],[-346.57,80.98],[-347.56,81.6],[-348.13,82.5],[-348.38,83.68],[-348.32,84.47],[-348.3,85.2]]
const TOP=.33
function bench(kit,list,depth,wood,leg){
  const len=[0];for(let i=1;i<list.length;i++)len.push(len[i-1]+Math.hypot(list[i][0]-list[i-1][0],list[i][1]-list[i-1][1]))
  const L=len.at(-1)
  const spot=s=>{
    let i=1;while(i<list.length-1&&len[i]<s)i++
    const k=(s-len[i-1])/(len[i]-len[i-1]);return [0,1].map(n=>list[i-1][n]+(list[i][n]-list[i-1][n])*k)
  }
  const turn=s=>{const a=spot(Math.max(0,s-.35)),b=spot(Math.min(L,s+.35)),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}
  const at=(s,v)=>{const p=spot(s),n=turn(s);return [p[0]+n[0]*v,p[1]+n[1]*v]}
  const deep=s=>depth[0]+(depth[1]-depth[0])*s/L
  const n=Math.round(L/.095),tone=(c,k)=>[16,8,0].reduce((o,h)=>o|Math.min(255,Math.round((c>>h&255)*k))<<h,0)
  for(let i=0;i<n;i++){
    const a=i*L/n+.002,b=(i+1)*L/n-.002,r=Math.sin(i*78.233+L)*43758.5453,k=.95+.09*(r-Math.floor(r))
    kit.slab([at(a,-.03),at(b,-.03),at(b,deep(b)),at(a,deep(a))],TOP-.03,TOP,tone(wood,k),'普通')
  }
  // 天板のすぐ下の、長さ方向の細い桟
  for(let i=1,k=Math.round(L/.5);i<=k;i++)for(const v of [.0,1])kit.strip(at((i-1)*L/k,v?deep((i-1)*L/k)-.05:.02),at(i*L/k,v?deep(i*L/k)-.05:.02),TOP-.075,TOP-.03,.03,leg,'普通')
  const m=Math.round(L/.62)
  for(let i=0;i<=m;i++){
    const s=.05+(L-.1)*i/m,p=at(s,.03),q=at(s,deep(s)-.05)
    for(const t of [p,q])kit.pipe([t[0],-.02,t[1]],[t[0],TOP-.03,t[1]],.026,leg,'普通',8)
    kit.strip(p,q,TOP-.085,TOP-.03,.045,leg,'普通')
    if(i)kit.collide(at(.05+(L-.1)*(i-1)/m,.33),at(s,.33),.6)
  }
}
export function fukuRing(kit,{cedar,pale,wood='杉板'}){
  const rim=0xc49e7c,seat=0xcda785,net=0xddd5c6,cord=0xf4eee2,base=0xd6d2c8
  const n=SIDES,A=Array.from({length:n+1},(_,i)=>(TURN+i*360/n)*rad)
  const top=p=>rimHeight(...p),deg=a=>((a/rad+180)%360+360)%360-180
  // 外側の板。東から南の手前は床から17cm浮き、角ごとの短い柱と奥の白い土台が見える。ほかは床まで。
  for(let i=0;i<n;i++){
    const a=A[i],b=A[i+1],m=deg((a+b)/2),open=m>-52&&m<78,low=open?.17:-.03
    const p=outer(a),q=outer(b)
    sheet(kit,[[put(p[0],low,p[1]),put(q[0],low,q[1])],[put(p[0],top(p),p[1]),put(q[0],top(q),q[1])]],cedar,wood)
    if(!open)continue
    const s=(v,k)=>[v[0]*k,v[1]*k],f=[s(p,.93),s(q,.93)]
    // 板の裏の下面と、奥の土台
    sheet(kit,[[put(p[0],low,p[1]),put(q[0],low,q[1])],[put(f[0][0],low,f[0][1]),put(f[1][0],low,f[1][1])]],0x8d7768,'普通',true)
    sheet(kit,[[put(f[0][0],-.03,f[0][1]),put(f[1][0],-.03,f[1][1])],[put(f[0][0],low,f[0][1]),put(f[1][0],low,f[1][1])]],base,'普通')
  }
  for(let i=0;i<n;i++){
    const m=deg(A[i]);if(m< -53||m>78)continue
    const p=[CX+RO*.994*Math.cos(A[i]),CZ+RO*.994*Math.sin(A[i])],q=[CX+RO*.94*Math.cos(A[i]),CZ+RO*.94*Math.sin(A[i])]
    kit.strip(p,q,-.03,.18,.12,cedar,'普通')
  }
  const fine=(f,m=4)=>A.slice(0,-1).flatMap((a,i)=>Array.from({length:m},(_,k)=>{const p=f(a),q=f(A[i+1]);return [p[0]+(q[0]-p[0])*k/m,p[1]+(q[1]-p[1])*k/m]})).concat([f(A[0])])
  const I=fine(inner),O=fine(outer)
  sheet(kit,[I.map(p=>put(p[0],.1,p[1])),I.map(p=>put(p[0],top(p),p[1]))],cedar,wood,true)
  // 縁の板敷き。外と内へ2cmずつ出て、厚みが見える。
  const grow=(p,c,k)=>{const l=Math.hypot(p[0],p[1]-c);return [p[0]*(1+k/l),c+(p[1]-c)*(1+k/l)]}
  const o1=O.map(p=>grow(p,0,.02)),i1=I.map(p=>grow(p,SHIFT,-.02)),up=(L,d)=>L.map(p=>put(p[0],top(p)+d,p[1]))
  sheet(kit,[up(o1,.03),up(i1,.03)],rim,wood)
  sheet(kit,[up(o1,-.005),up(o1,.03)],rim,'普通');sheet(kit,[up(i1,-.005),up(i1,.03)],rim,'普通',true)
  sheet(kit,[up(o1,-.005),up(O,-.005)],rim,'普通',true)
  // 網。縁の白い帯、同心の線3本、放射の線12本。中央の台へ向かってたるむ。
  const depthOf=k=>k>=1?1:Math.pow(Math.max(0,(k-.18)/.82),1.55)
  const spotNet=(a,k,d=0)=>{const x=(RI-.01)*Math.cos(a)*k,z=(SHIFT*k)+(RI-.01)*Math.sin(a)*k,e=[RI*Math.cos(a),RI*Math.sin(a)],h=netEdge(e[0],e[1]);return put(x,.14+(h-.14)*depthOf(k)+d,z)}
  const round=Array.from({length:89},(_,i)=>i*2*Math.PI/88+TURN*rad),ring=(k,d)=>round.map(a=>spotNet(a,k,d))
  sheet(kit,[1,.93,.84,.72,.6,.48,.36,.26,.18].map(k=>ring(k)),net,'網')
  sheet(kit,[ring(1,.022),ring(.965,.022)],cord,'普通')
  for(const k of [.4,.62,.84])sheet(kit,[ring(k+.005,.022),ring(k-.005,.022)],cord,'普通')
  for(let i=0;i<12;i++){
    const a=(TURN+15+i*30)*rad,K=[.97,.84,.72,.6,.48,.36,.26,.19]
    sheet(kit,[0,1].map(v=>K.map(k=>{const w=.022/(RI*k);return spotNet(a+(v?-w:w),k,.021)})),cord,'普通',true)
  }
  // 中央の円い木の台。三角の区画ごとに板の向きが変わる。
  const P=Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/6),SHIFT*.18+Math.sin(i*Math.PI/6)])
  sheet(kit,[P.map(p=>put(p[0],.08,p[1])),P.map(p=>put(p[0],.2,p[1]))],cedar,'普通')
  sheet(kit,[P.map(p=>put(p[0],.194,p[1])),P.map(()=>put(0,.194,SHIFT*.18))],0x9c8674,'普通',true);sheet(kit,[P.map(p=>put(p[0],.194,p[1])),P.map(()=>put(0,.194,SHIFT*.18))],0x9c8674,'普通')
  for(let i=0;i<12;i++){
    const p=P[i],q=P[i+1],c=[0,SHIFT*.18],N=9
    for(let k=0;k<N;k++){
      const f=(v,u)=>put(c[0]+(v[0]-c[0])*u,.2,c[1]+(v[1]-c[1])*u),u=k/N+.004,w=(k+1)/N-.004,r=.94+.1*((i*5+k*7)%6)/5
      const t=[16,8,0].reduce((o,h)=>o|Math.min(255,Math.round((seat>>h&255)*r))<<h,0)
      kit.surface([f(p,u),f(q,u),f(q,w),f(p,w)],[0,1,2,0,2,3],t,'普通');kit.surface([f(p,u),f(q,u),f(q,w),f(p,w)],[0,2,1,0,3,2],t,'普通')
    }
  }
  for(let i=1;i<=n;i++){
    const p=outer(A[i-1]),q=outer(A[i]),k=.91
    kit.collide([CX+p[0]*k,CZ+p[1]*k],[CX+q[0]*k,CZ+q[1]*k],1.06)
  }
  // 奥の内壁の黒い板2枚。壁の丸みに沿う。
  const at=(d,y,off)=>{
    // 中心から見た角度を、内の22角の辺の上の点へ直す
    const t=d*rad,c=Math.cos(t),s=Math.sin(t);let best=1e9
    for(let i=0;i<n;i++){const p=inner(A[i]),q=inner(A[i+1]),ex=q[0]-p[0],ez=q[1]-p[1],D=c*ez-s*ex,r=(p[0]*ez-p[1]*ex)/D,u=(p[0]*s-p[1]*c)/D;if(r>0&&u>-1e-6&&u<1.000001)best=Math.min(best,r)}
    return put((best-off)*c,y,(best-off)*s)
  }
  for(const [word,a,b,y0,y1] of boards){
    const m=12,D=Array.from({length:m+1},(_,i)=>a+(b-a)*i/m),e=(b-a)*.004
    sheet(kit,[D.map(d=>at(d,y0,.035)),D.map(d=>at(d,y1,.035))],0x17171a,'普通',true)
    for(const y of [y0,y1])sheet(kit,[D.map(d=>at(d,y,.036)),D.map(d=>at(d,y,-.01))],0x17171a,'普通',y===y1)
    for(const d of [a,b])sheet(kit,[[at(d,y0,-.01),at(d,y0,.036)],[at(d,y1,-.01),at(d,y1,.036)]],0x17171a,'普通',d===a)
    const cell=(b-a)*.92/word.length,h=(y1-y0)*.72
    ;[...word].forEach((c,i)=>{
      const g=glyph[c],u0=a+(b-a)*.04+cell*(i+.11),W=cell*.78
      const P=([x,y])=>at(u0+W*x/5,y0+(y1-y0)*.14+h*y/7,.041)
      for(const loop of g)loop.forEach((p,k)=>{
        const q=loop[(k+1)%loop.length]
        kit.pipe(P(p),P(q),.006,0xc9c7c3,'普通',4)
      })
    })
  }
  // 右の縁に載る横長の札。字は読めないので地だけ（未確認）。
  const lay=(d,r)=>{const x=r*Math.cos(d*rad),z=r*Math.sin(d*rad);return put(x,rimHeight(x,z)+.05,z)}
  sheet(kit,[[-128,-122,-116].map(d=>lay(d,6)),[-128,-122,-116].map(d=>lay(d,5.35))],0xd9cbb8,'普通')
  bench(kit,eastBench,[.5,.7],0xddb893,0xe2cfb4)
  bench(kit,southBench,[.62,.66],0xddb893,0xe2cfb4)
  for(const [x,z,u,v] of [[-348.05,67.25,.94,.34],[-351.55,81.75,.8,.6]])fountain(kit,x,z,u,v)
  signs(kit);cones(kit);stakes(kit)
}
// 芝の際に立つ、白い円い台と細い棒の、小さな円い札2つ。札の絵は読めない（未確認）。580番と昼の動画3本に写る。
const STAKES=[[-341.6,72.8],[-342.35,78.75]]
function stakes(kit){
  const disc=(x,y,z,r,u,v)=>{const R=Array.from({length:20},(_,i)=>{const a=i*Math.PI/10;return u===null?[x+r*Math.cos(a),y,z+r*Math.sin(a)]:[x-v*r*Math.cos(a),y+r*Math.sin(a),z+u*r*Math.cos(a)]}),F=[];for(let i=1;i<19;i++)F.push(0,i,i+1);return [R,F]}
  for(const [x,z] of STAKES){
    kit.slab(Array.from({length:20},(_,i)=>[x+.17*Math.cos(i*Math.PI/10),z+.17*Math.sin(i*Math.PI/10)]),.0,.045,0xe9e7e1,'普通');kit.pipe([x,.03,z],[x,.42,z],.008,0x55524d,'普通',6)
    for(const d of [-.004,.004]){const [R,F]=disc(x+d,.5,z,.11,1,0);kit.surface(R,F,0xcbbfae,'普通');kit.surface(R,F.map((_,k)=>F[k-k%3+[0,2,1][k%3]]),0xcbbfae,'普通')}
  }
}
// 囲いの手前の縁に並ぶ赤いコーン5本と、間に渡した黄と黒の棒。夕方の580番と、晴れた昼の別の動画（Jpl8EsuNpAQ）の両方に写る。
function cones(kit){
  const H=.7,spot=[31.2,17.4,3.3,-14.5,-34].map(d=>{const x=5.68*Math.cos(d*rad),z=5.68*Math.sin(d*rad);return [CX+x,rimHeight(x,z)+.03,CZ+z]})
  const ring=(c,r,y,n=16)=>Array.from({length:n+1},(_,i)=>[c[0]+r*Math.cos(i*2*Math.PI/n),c[1]+y,c[2]+r*Math.sin(i*2*Math.PI/n)])
  const skin=(R,color)=>{sheet(kit,R,color,'普通');sheet(kit,R,color,'普通',true)}
  for(const c of spot){
    kit.slab([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[c[0]+a*.18,c[2]+b*.18]),c[1]-.02,c[1]+.035,0xa82a22,'普通')
    skin([ring(c,.135,.03),ring(c,.03,H),ring(c,.004,H+.005)],0xc8322a)
  }
  for(let i=1;i<spot.length;i++){
    const a=spot[i-1],b=spot[i],n=13,at=k=>a.map((v,j)=>v+(b[j]-v)*k+(j===1?.58:0))
    for(let k=0;k<n;k++)kit.pipe(at(k/n),at((k+1)/n),.017,k%2?0x1d1d1f:0xe3b62c,'普通',8)
  }
}
// 海側の「→F」の案内板と、芝の際の縦長の立て札。実写582番と昼の動画（Jpl8EsuNpAQ）から。小さな字は読めないので地だけ（未確認）。
function signs(kit){
  const plate=(x,z,u,v,w,y0,y1,color,d=.02)=>{
    const P=(a,b,y)=>[x-v*a+u*b,y,z+u*a+v*b],Q=[[-w,-d],[w,-d],[w,d],[-w,d]]
    for(let i=0;i<4;i++){const [a,b]=Q[i],[c,e]=Q[(i+1)%4],R=[P(a,b,y0),P(c,e,y0),P(c,e,y1),P(a,b,y1)];kit.surface(R,[0,1,2,0,2,3],color,'普通');kit.surface(R,[0,2,1,0,3,2],color,'普通')}
    const R=Q.map(q=>P(...q,y1));kit.surface(R,[0,1,2,0,2,3],color,'普通');kit.surface(R,[0,2,1,0,3,2],color,'普通')
    return P
  }
  {
    const P=plate(-347.95,88.06,.98,-.2,.23,.32,1.65,0x4b5560)
    for(const a of [-.19,.19])kit.pipe(P(a,0,-.02),P(a,0,.34),.016,0x4b5560,'普通',8)
    plate(-347.95,88.06,.98,-.2,.25,-.01,.03,0x4b5560,.16)
    const mark=(quads)=>{for(const q of quads){const R=q.map(([a,y])=>P(-a,.022,y));kit.surface(R,[0,1,2,0,2,3],0xeef0f0,'普通');kit.surface(R,[0,2,1,0,3,2],0xeef0f0,'普通')}}
    // 右向きの矢印と、F
    mark([[[-.12,1.478],[.1,1.478],[.1,1.502],[-.12,1.502]],[[.03,1.565],[.115,1.49],[.115,1.49],[.062,1.565]],[[.03,1.415],[.062,1.415],[.115,1.49],[.085,1.49]],[[.03,1.565],[.062,1.565],[.115,1.49],[.085,1.49]],
      [[-.09,1.09],[-.045,1.09],[-.045,1.35],[-.09,1.35]],[[-.09,1.305],[.1,1.305],[.1,1.35],[-.09,1.35]],[[-.09,1.2],[.075,1.2],[.075,1.243],[-.09,1.243]]])
    kit.collide(P(-.23,0,0).filter((_,i)=>i!==1),P(.23,0,0).filter((_,i)=>i!==1),.1)
  }
  {
    const P=plate(-342.25,80.62,.97,.25,.1,.52,.53,0x26272a,.012)
    // 白い札4枚と、黄色い三角の注意の印。2枚目と4枚目は中の「!」まで読める。ほかの2枚の中の絵は未確認。
    for(let i=0;i<4;i++){
      const y=1.245-i*.237,Q=plate(-342.25,80.62,.97,.25,.1,y,y+.225,0xecece8,.012)
      const tri=(w,b,h,d,c)=>{const R=[Q(-w,d,b),Q(w,d,b),Q(0,d,h)];kit.surface(R,[0,1,2],c,'普通');kit.surface(R,[0,2,1],c,'普通')}
      tri(.062,y+.085,y+.2,.0135,0x2a2a26);tri(.05,y+.092,y+.187,.0145,0xe6d12e)
      if(i%2){const bar=(a,b,w)=>{const R=[Q(-w,.0155,a),Q(w,.0155,a),Q(w,.0155,b),Q(-w,.0155,b)];kit.surface(R,[0,1,2,0,2,3],0x2a2a26,'普通');kit.surface(R,[0,2,1,0,3,2],0x2a2a26,'普通')};bar(y+.115,y+.158,.006);bar(y+.1,y+.109,.006)}
    }
    plate(-342.25,80.62,.97,.25,.095,-.01,.52,0x26272a,.02);plate(-342.25,80.62,.97,.25,.2,-.01,.03,0x26272a,.17)
    kit.collide(P(-.15,0,0).filter((_,i)=>i!==1),P(.15,0,0).filter((_,i)=>i!==1),.1)
  }
}
// 濃い灰色の水飲み機。下は台形の胴、途中に受け皿のくぼみ、上は後ろへ寄って斜めに切れる。(u,v) は正面の向き。
function fountain(kit,x,z,u,v){
  const dark=0x4a4a4d,P=(a,b,y)=>[x-v*a+u*b,y,z+u*a+v*b]
  // 横から見た形（前後, 高さ）を幅で押し出す
  const side=[[-.17,-.02],[.15,-.02],[.2,.62],[.2,.74],[.04,.8],[.07,.98],[.17,1.05],[.1,1.2],[-.17,1.14]]
  for(const s of [-1,1]){
    const Q=side.map(([b,y])=>P(s*.2,b,y)),c=P(s*.2,-.06,.6),F=[]
    Q.forEach((_,i)=>{const j=(i+1)%Q.length;F.push(...(s>0?[Q.length,i,j]:[Q.length,j,i]))})
    kit.surface([...Q,c],F,dark,'普通');kit.surface([...Q,c],F.map((_,i)=>F[i-i%3+[0,2,1][i%3]]),dark,'普通')
  }
  side.forEach((p,i)=>{
    const q=side[(i+1)%side.length],R=[P(-.2,...p),P(.2,...p),P(.2,...q),P(-.2,...q)],c=i===3?0x2c2c2e:dark
    kit.surface(R,[0,1,2,0,2,3],c,'普通');kit.surface(R,[0,2,1,0,3,2],c,'普通')
  })
  kit.pipe(P(0,.03,.98),P(0,.12,.94),.012,0xb9bbbd,'普通',8)
  kit.surface([P(-.06,.151,.2),P(.06,.151,.2),P(.06,.19,.42),P(-.06,.19,.42)],[0,1,2,0,2,3],0x3a3a3c,'普通')
  kit.collide([x-v*.2,z+u*.2],[x+v*.2,z-u*.2],.36)
}
// 広場の外側の洗面台。左へ斜めに下がる木の壁、木の箱、白い鉢、黒い蛇口。実写582-1から。
export function fukuBasin(kit,{cedar,wood='杉板'}){
  const {to,pt,mix,shift,wall}=kit
  // 斜めの上端を持つ壁
  const sloped=(A,B,h0,h1,w=.124)=>{
    const a=shift(A,B,w/2),b=shift(B,A,-w/2),c=shift(B,A,w/2),d=shift(A,B,-w/2)
    const P=[pt(a,-.02),pt(b,-.02),pt(b,h1),pt(a,h0),pt(d,-.02),pt(c,-.02),pt(c,h1),pt(d,h0)]
    const F=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7]]
    for(const f of F){const q=f.map(i=>P[i]);kit.surface(q,[0,1,2,0,2,3],cedar,wood);kit.surface(q,[0,2,1,0,3,2],cedar,wood)}
    kit.collide(to(A),to(B),w)
  }
  wall([[409,493],[409,512],[421,515.3]],cedar,2.48,.124,null,true,wood)
  sloped([421,515.3],[427,517],2.48,2.33);sloped([427,517],[445,525],2.33,1.74);sloped([445,525],[457,536],1.74,1.32)
  // 広場の中心から遠い側（壁の側）の符号
  const away=(P,Q)=>{const d=v=>{const a=to(shift(P,Q,v));return Math.hypot(a[0]-CX,a[1]-CZ)};return d(.08)>d(-.08)?1:-1}
  const dish=(rings,color)=>sheet(kit,rings.map(r=>[...r,r[0]]),color,'普通',true)
  const A=[444.5,522.2],list=[A,[434,515],[423,510],[413,507]]
  for(let i=1;i<list.length;i++){
    const p=list[i-1],q=list[i]
    // 左側の下部は奥へ引っ込む。右端は床までの箱。
    if(i<3)kit.plank(p,q,cedar,.5,.86,.7,true,wood),kit.plank(shift(p,q,.1*away(p,q)),shift(q,p,-.1*away(p,q)),cedar,.24,.7,-.02,true,wood)
    else kit.plank(p,q,cedar,.5,.9,-.02,true,wood)
    const c=mix(p,q,.5),Y=i<3?.86:.9,[X,Z]=to(c)
    const loop=(r,y)=>Array.from({length:24},(_,n)=>[X+r*Math.cos(n*Math.PI/12),y,Z+r*Math.sin(n*Math.PI/12)])
    dish([loop(.15,Y),loop(.185,Y+.03),loop(.19,Y+.055),loop(.178,Y+.055),loop(.15,Y+.02),loop(.02,Y+.008)],0xf0ece4)
    const side=away(p,q)
    const back=shift(c,q,side*.215),tip=shift(c,q,side*.07)
    kit.pipe(pt(back,Y),pt(back,Y+.19),.014,0x1c1c1d,'普通',8)
    kit.pipe(pt(back,Y+.18),pt(tip,Y+.18),.012,0x1c1c1d,'普通',8)
  }
  // 壁の下の淡い板
  const U=[446.5,526.4],V=[453,532.3],d=-.08*away(U,V)
  kit.plank(shift(U,V,d),shift(V,U,-d),0xd9c6a8,.035,.8,.08,false)
}
