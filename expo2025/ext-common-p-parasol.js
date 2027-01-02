// 会場の白い角傘（共通部品P）。
// 'leaf' = 支柱から腕で吊る3m角の布1枚、'post' = その黒い支柱と重し、'edge' = 支柱が辺の中央の外に立つ2.8m角、'mast' = 中央の黒い柱に5.3m角、'white' = 中央の白い柱に4.9m角と敷板の台、'oct' = 中央の細い黒い柱に八角の布。
// 形は協会の360度実写 921-4・922-2・317-3・885-1（leafとpost）、78-3・84-2（mast）、691-0・692-1・694-0（white）。
// 布の縁は骨の先の間で内へ反る。leafの下の輪は軒より低く、太い腕が布を貫いてそこへ下りる。
import * as T from './lib/three.module.min.js'
const BLACK=0,CLOTH=1,PLASTIC=2,DISC=3,WHITE=4,SLAB=5,STEEL=6,WOOD=10,ROSE=11,SLATE=12,TEAK=13,LILAC=14,GRAPHITE=8
const add3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add3(a,b,-1)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function builder(){
  const pos=[],nor=[],uv=[],idx=[]
  const put=(p,n,tag,e=0)=>{pos.push(...p);nor.push(...n);uv.push(tag,e);return pos.length/3-1}
  const flat=(P,tag,e=0)=>{const n=unit(cross(sub(P[1],P[0]),sub(P[2],P[0]))),id=P.map(p=>put(p,n,tag,e));for(let i=2;i<id.length;i++)idx.push(id[0],id[i-1],id[i])}
  // 角棒。wは横、hは縦の幅。
  const bar=(a,b,w,h,tag,ends=false)=>{
    const d=unit(sub(b,a)),s=unit(Math.abs(d[1])>.99?[1,0,0]:cross([0,1,0],d)),t=cross(d,s)
    const ring=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>add3(add3(p,s,i*w/2),t,j*h/2)),A=ring(a),B=ring(b)
    for(let i=0;i<4;i++){const j=(i+1)%4;flat([A[i],A[j],B[j],B[i]],tag)}
    if(ends){flat(B,tag);flat([...A].reverse(),tag)}
  }
  const box=(x,y,z,w,h,d,tag)=>bar([x,y-h/2,z],[x,y+h/2,z],w,d,tag,true)
  // 多角形の柱。Pは[x,z]の反時計回り（上から見て）。
  const prism=(P,y0,y1,tag,top=true,inside=false)=>{
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],q=[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]];flat(inside?q.reverse():q,tag)}
    if(top)flat(P.map(([x,z])=>[x,y1,z]),tag)
  }
  const done=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
  return {put,flat,bar,box,prism,done,idx}
}
// 上から見て反時計回り（法線が上）になる八方の骨。
const ways=[[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1],[1,1]]
const octagon=ways.map(([x,z])=>{const l=Math.hypot(x,z);return [x/l,z/l]})
// 布。c=中央の高さ、m=辺の中ほど、k=隅の高さ、cut=縁の反り、sag=骨の間のたるみ。
function sheet(b,{r,c,m,k,cut,sag,tight=false,W=ways,steps=0,cloth=CLOTH},near){
  const E=near==='afar'?[0,1]:steps&&near?[0,.5,1]:near?[0,.25,.5,.75,.92,1]:[0,.55,1],N=near==='afar'?1:near?steps||5:2,rib=(w,e)=>{const y=w[0]&&w[1]?k:m;return [w[0]*r*e,c+(y-c)*(e+.10*e*(1-e)),w[1]*r*e]}
  const at=(i,s,e)=>{
    const p=lerp(rib(W[i],e),rib(W[(i+1)%8],e),s),w=4*s*(1-s),q=1-cut*w*e*e
    return [p[0]*q,p[1]-sag*w*(tight?4*e*(1-e):e),p[2]*q]
  }
  for(let i=0;i<8;i++)for(const back of [false,true]){
    const id=E.map(e=>Array.from({length:N+1},(_,j)=>{
      const s=j/N,h=.02,u=sub(at(i,Math.min(1,s+h),Math.max(e,.05)),at(i,Math.max(0,s-h),Math.max(e,.05))),v=sub(at(i,s,Math.max(e,.05)+h),at(i,s,Math.max(e,.05)-h))
      let n=unit(cross(v,u));if(n[1]<0)n=n.map(x=>-x);if(back)n=n.map(x=>-x)
      const p=at(i,s,e);return b.put(back?[p[0],p[1]-.006,p[2]]:p,n,cloth,e)
    }))
    for(let a=0;a<E.length-1;a++)for(let j=0;j<N;j++){
      const [p,q,x,y]=[id[a][j],id[a+1][j],id[a+1][j+1],id[a][j+1]],T3=a?[[p,q,x],[p,x,y]]:[[p,q,x]]
      for(const [f,g,h]of T3)b.idx.push(...(back?[f,h,g]:[f,g,h]))
    }
  }
}
function ribs(b,{r,c,m,k,W=ways},{low,mid,wide,thin,tag,out=1.008,brace=tag},near){
  for(const w of W){
    const y=w[0]&&w[1]?k:m,tip=e=>[w[0]*r*e,c+(y-c)*(e+.10*e*(1-e))-.026,w[1]*r*e]
    b.bar(tip(.03),tip(mid+.08),thin*1.45,thin*1.7,tag);b.bar(tip(mid+.08),tip(out),thin,thin*1.25,tag,near)
    if(near)b.bar([w[0]*.05,low,w[1]*.05],add3(tip(mid),[0,-.012,0]),wide,wide*1.25,brace)
  }
}
// 黒い樹脂の重し4つ。外の二つの角を落とした受け皿に、溝のある円い重り。
function weights(b,near,on=[0,1,2,3]){
  if(!near){if(on.length<4)b.box(.295,.115,0,.53,.23,1.12,PLASTIC);else b.box(0,.115,0,1.12,.23,1.12,PLASTIC);return}
  const o=[[.03,-.03],[.03,-.56],[.43,-.56],[.56,-.43],[.56,-.03]],inner=[[.075,-.075],[.075,-.515],[.41,-.515],[.515,-.41],[.515,-.075]]
  for(const q of on){
    const c=[1,0,-1,0][q],s=[0,-1,0,1][q],R=([x,z])=>[x*c-z*s,x*s+z*c],O=o.map(R).reverse(),I=inner.map(R).reverse()
    b.prism(O,0,.235,PLASTIC,false);b.prism(I,.10,.235,PLASTIC,false,true)
    for(let i=0;i<5;i++){const j=(i+1)%5;b.flat([[O[i][0],.235,O[i][1]],[O[j][0],.235,O[j][1]],[I[j][0],.235,I[j][1]],[I[i][0],.235,I[i][1]]],PLASTIC)}
    b.flat(I.map(([x,z])=>[x,.10,z]),PLASTIC,1)
    const [x,z]=R([.295,-.295]),n=14,ring=Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [x+.165*Math.cos(a),z+.165*Math.sin(a)]})
    b.prism(ring,.10,.165,DISC)
    for(const e of [-.055,.055]){const p=R([.295+e,-.375]),t=R([.295+e,-.215]);b.bar([p[0],.166,p[1]],[t[0],.166,t[1]],.028,.004,BLACK)}
    const [hx,hz]=R([.24,-.565]),[ux,uz]=R([1,0]);
    for(const e of [-1,1])b.bar([hx+ux*e*.036,.085,hz+uz*e*.036],[hx+ux*e*.036,.165,hz+uz*e*.036],.010,.010,STEEL)
    b.bar([hx-ux*.036,.085,hz-uz*.036],[hx+ux*.036,.085,hz+uz*.036],.010,.010,STEEL)
  }
}
const PINK={r:1.40,c:2.60,m:2.08,k:2.08,cut:.012,sag:.012,W:octagon,steps:2,cloth:ROSE},EDGE={r:1.41,c:2.53,m:2.215,k:2.22,cut:.006,sag:.012,tight:true},LEAF={r:1.38,c:2.78,m:2.40,k:2.37,cut:.028,sag:.03},MAST={r:2.64,c:3.2,m:2.62,k:2.5,cut:.03,sag:.045},MID={r:2.33,c:3.44,m:2.82,k:2.69,cut:.03,sag:.04},GREY={r:1.42,c:2.72,m:2.14,k:2.14,cut:.012,sag:.012,W:octagon,steps:2},SMALL={r:1.09,c:2.655,m:2.21,k:2.21,cut:.01,sag:.01,W:octagon,steps:2},OCT={r:1.39,c:2.503,m:2.078,k:2.078,cut:.012,sag:.012,W:octagon,steps:2},PALE={r:2.45,c:3.47,m:2.50,k:2.40,cut:.04,sag:.05}
// leafの支柱までの距離（一方の軸あたり）。支柱は布の隅の外に立つ。
export const leafReach=1.50,swingReach=1.75
const SWING={r:1.49,c:2.74,m:2.18,k:2.16,cut:.02,sag:.02,cloth:SLATE}
// 弓形の柱の傘（サウジアラビア館の前庭）。柱は八角の布の辺の外に立つので、骨の向きを22.5度ずらす。
export const bowReach=1.32
const eighth=Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [Math.cos(a),Math.sin(a)]})
const BOW={r:1.41,c:2.74,m:2.19,k:2.19,cut:.012,sag:.014,W:eighth,steps:2,cloth:LILAC}
// edgeの支柱から布の中心まで。
export const edgeReach=1.62
const make={
  // 輪の下面2.07m、支柱の頂2.56m、布2.76m角は、884-0・317-3・317-4 の3本を足元の重しと一緒に解いた値。支柱から外周まで2.88mは、大阪市の2025年の空中写真（風の広場16本の中央値2.90m）と合う。
  leaf(b,near){
    sheet(b,LEAF,near);ribs(b,LEAF,{low:2.12,mid:.55,wide:.024,thin:.02,tag:BLACK},near)
    // 頂部の風抜きの小さな覆い
    if(near)sheet(b,{r:.42,c:2.87,m:2.775,k:2.79,cut:.03,sag:.03},false)
    const p=-leafReach
    b.bar([p,2.46,p],[-.60,2.52,-.60],.055,.075,BLACK,near);b.bar([-.60,2.53,-.60],[0,2.12,0],.06,.08,BLACK,near)
    b.box(0,2.105,0,.13,.07,.13,BLACK)
  },
  post(b,near){
    weights(b,near);b.box(0,1.325,0,.095,2.47,.095,BLACK)
    if(near){b.box(0,.30,0,.125,.16,.125,BLACK);b.box(.055,1.25,0,.03,.12,.05,BLACK);b.box(0,2.17,0,.125,.12,.125,BLACK)
      // 布ごとの弓形の取っ手（884-0・317-4）。
      const bow=[[.045,2.11],[.105,2.08],[.13,1.98],[.105,1.88],[.045,1.85]]
      for(const [u,w] of [[1,1],[-1,1],[-1,-1],[1,-1]])for(let i=1;i<bow.length;i++){const [p,q]=[bow[i-1],bow[i]],k=Math.SQRT1_2;b.bar([p[0]*u*k,p[1],p[0]*w*k],[q[0]*u*k,q[1],q[0]*w*k],.018,.022,BLACK)}
    }
  },
  // 'edge' = 支柱が布の辺の中央の外（-x側、edgeReach）に立つ、2.8m角の布。腕は支柱の上端から布を貫いて輪へ下り、下の支えが軒の下を通る。
  // 360度実写 27-0・28-0・28-2・29-1・29-2 の4張を一度に解いた寸法。
  edge(b,near){
    // 布は半幅1.41m、縁は隅も辺の中ほどもほぼ同じ高さで、まっすぐ張る（862-4と862-0の骨の先15点）。
    const E=EDGE,p=-edgeReach
    sheet(b,E,near);ribs(b,E,{low:2.04,mid:.55,wide:.022,thin:.018,tag:BLACK},near)
    if(near)sheet(b,{r:.45,c:2.575,m:2.452,k:2.455,cut:.03,sag:.012},false)
    // 支柱の頂から輪へ下りる太い腕と、支柱の中ほどから布の頂へ上がる腕が、軒の内側で交わる（862-4、27-0）。
    b.bar([p,2.60,0],[-.62,2.28,0],.055,.075,BLACK,near);b.bar([-.62,2.29,0],[0,2.04,0],.06,.08,BLACK,near)
    b.bar([p,2.155,0],[-1.15,2.215,0],.04,.055,BLACK,near);b.bar([-1.15,2.215,0],[-.06,2.455,0],.04,.055,BLACK,near)
    b.box(0,2.03,0,.13,.07,.13,BLACK)
  },
  // 重しなしの支柱と、重しだけ。1つの重しに支柱が2本立つ所で使う。
  pole(b,near){
    // 高さ2.65m。862-4・880-1・28-0・28-1・28-2 の頂の画素から。
    b.box(0,1.37,0,.095,2.56,.095,BLACK)
    if(near){
      b.box(0,.30,0,.125,.16,.125,BLACK);b.box(.02,2.17,0,.135,.12,.075,BLACK);b.box(.055,1.25,0,.03,.12,.05,BLACK)
      // 腕の側に付く弓形の取っ手と、その下のつまみ。
      const bow=[[.045,2.11],[.105,2.08],[.13,1.98],[.105,1.88],[.045,1.85]]
      for(let i=1;i<bow.length;i++)b.bar([bow[i-1][0],bow[i-1][1],0],[bow[i][0],bow[i][1],0],.018,.022,BLACK)
      b.box(.065,1.74,0,.04,.035,.035,BLACK)
    }
  },
  load(b,near){weights(b,near)},
  // サウジアラビア館の前庭。黒い丸い柱が布の縁のすぐ外を上がり、弓形に曲がって布の上を越え、頂から布を吊る。寸法は会期中の写真2枚の3張から（頂2.74m、縁2.19m、角まで1.41m、柱まで1.32m）。
  bow(b,near){
    sheet(b,BOW,near);ribs(b,BOW,{low:2.08,mid:.5,wide:.018,thin:.016,tag:BLACK},near)
    const p=-bowReach,path=near?[[p,.16],[p,2.22],[p+.02,2.34],[p+.08,2.49],[p+.19,2.64],[p+.35,2.77],[p+.56,2.87],[p+.82,2.93],[p+1.08,2.95],[0,2.935]]:[[p,.16],[p,2.24],[p+.19,2.64],[p+.56,2.87],[0,2.935]]
    tube(b,path,.026,near?8:4,BLACK);tube(b,[[0,2.96],[0,2.70]],.036,near?8:4,BLACK)
    // 頂の波形の小さい覆い。
    const n=near?24:8,w=Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI,u=near?Math.cos(8*a):0;return [(.215+.02*u)*Math.cos(a),2.725+.024*u,(.215+.02*u)*Math.sin(a)]})
    for(let i=0;i<n;i++){const j=(i+1)%n;b.flat([[0,2.80,0],w[i],w[j]],LILAC,.5);if(near)b.flat([[0,2.79,0],w[j],w[i]],LILAC,.5)}
    // 足元の八角の重し。上の面は柱を挟む2枚に分かれる。
    const base=Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [p+.43*Math.cos(a),.40*Math.sin(a)]})
    b.prism(base,0,near?.15:.20,PLASTIC)
    if(near){
      const x=.43*Math.cos(Math.PI/8),X=.43*Math.sin(Math.PI/8),z=.40*Math.sin(Math.PI/8),Z=.40*Math.cos(Math.PI/8)
      b.prism([[p+.055,-Z],[p+.055,Z],[p+X,Z],[p+x,z],[p+x,-z],[p+X,-Z]],.15,.20,PLASTIC);b.prism([[p-.055,Z],[p-.055,-Z],[p-X,-Z],[p-x,-z],[p-x,z],[p-X,Z]],.15,.20,PLASTIC)
      // 布と反対の側の、開け閉めの把手。
      const q=[[p-.02,2.08],[p-.075,2.0],[p-.085,1.86],[p-.02,1.74]];tube(b,q,.012,5,BLACK);b.box(p-.04,1.90,0,.06,.10,.055,BLACK);b.bar([p-.05,1.87,.03],[p-.05,1.87,.10],.018,.018,BLACK,true);b.bar([p-.05,1.87,.10],[p-.05,1.77,.12],.016,.016,BLACK,true)
    }
  },
  // 英国館の前庭の灰色の傘。布の中心が原点、-x側へ swingReach の所に支柱。支柱は布の外に立ち、頂から斜めの棒が布の頂へ、中ほどの金具から太い腕が布の下へ入る。
  // 形と寸法は来場者の写真4枚（2025年6〜8月、撮影者4人）と、大阪市の空中写真の布の一辺から。
  swing(b,near){swung(b,near,SWING,SLATE,BLACK,STEEL)},
  // スペイン館の同じ形の傘。柱、骨、上の棒は赤茶の木、布は白。来場者の写真3枚（2025年、撮影者3人）から。
  teak(b,near){swung(b,near,{...SWING,cloth:CLOTH},CLOTH,TEAK,TEAK)},
  // その足元。布の側（+x）に置いた黒い金属の箱と、中の黒い重し。幅と奥行は写真1枚から（誤差は約0.1m）。
  tray(b,near){
    if(!near){b.box(.44,.11,0,1.16,.22,.60,PLASTIC);return}
    b.box(.44,.012,0,1.16,.024,.70,BLACK);b.box(0,.10,0,.15,.16,.15,BLACK)
    for(const z of [-.30,.30])b.box(.49,.125,z,.94,.20,.02,BLACK);for(const x of [.03,.95])b.box(x,.125,0,.02,.20,.58,BLACK);b.box(.49,.125,0,.02,.18,.58,BLACK)
    for(const x of [.26,.72])for(const z of [-.145,.145]){b.box(x,.095,z,.40,.14,.25,PLASTIC);b.box(x,.18,z,.30,.03,.17,PLASTIC)}
  },
  // オマーン館の前の白い片持ちの傘。頂に一回り小さい二枚目の布が重なり、その隙間へ支柱の頂からの棒が入る。支柱は灰色の角柱、縁に短い垂れ。支柱の灰色は、7月の晴れと10月の雨の2台のカメラで、布に対する明るさの比を合わせた。
  // 寸法は来場者の写真3枚（2025年7月16日、9月2日、10月5日、撮影者3人）を一度に解いた値（支柱の頂2.73m、布の頂2.81m、縁2.2m）。布の一辺は2.98mと3.5mの間で決めきれず、英国館の型と同じにした。
  vent(b,near){
    const p=-swingReach,S={...SWING,cloth:CLOTH,c:2.70}
    sheet(b,S,near);ribs(b,S,{low:2.33,mid:.5,wide:.03,thin:.02,tag:STEEL,brace:BLACK},near)
    sheet(b,{r:.52,c:2.79,m:2.615,k:2.61,cut:.03,sag:.02,cloth:CLOTH},near?false:'afar')
    b.box(p,1.43,0,.085,2.58,.085,GRAPHITE);b.bar([p,2.685,0],[-.12,2.60,0],.035,.05,GRAPHITE,near)
    b.bar([p,2.05,0],[-.95,2.27,0],.06,.08,BLACK,near);b.bar([-.95,2.27,0],[-.04,2.36,0],.05,.065,BLACK,near);b.box(0,2.325,0,.14,.07,.14,BLACK)
    if(near){
      b.box(0,2.80,0,.12,.02,.12,BLACK);b.box(p,2.725,0,.10,.02,.10,BLACK)
      // 金具の箱と、弓形の把手。
      b.box(p+.01,2.03,0,.13,.20,.115,BLACK)
      const q=[[p-.05,2.11],[p-.115,2.04],[p-.12,1.93],[p-.06,1.84]];tube(b,q,.014,5,BLACK)
      // 縁の垂れ。角から角へ、表と裏。
      const at=([x,z])=>[x*S.r,S.k+.01,z*S.r]
      for(let i=0;i<8;i++){const A=at(ways[i]),B=at(ways[(i+1)%8]),C=[B[0],B[1]-.11,B[2]],D=[A[0],A[1]-.11,A[2]];b.flat([A,B,C,D],CLOTH,.6);b.flat([D,C,B,A],CLOTH,.6)}
    }
  },
  // その足元。差し渡し1.14mの黒い平たい八角の重し。上の面は少し内へ入り、8枚に分かれて見える。
  octo(b,near){
    const ring=r=>Array.from({length:8},(_,i)=>{const a=-(i+.5)*Math.PI/4;return [r*Math.cos(a),r*Math.sin(a)]})
    b.prism(ring(.617),0,.125,PLASTIC)
    if(near){
      b.prism(ring(.575),.125,.145,PLASTIC)
      for(const [x,z]of ring(.57))b.bar([x*.25,.146,z*.25],[x,.146,z],.012,.004,BLACK)
      b.box(0,.155,0,.26,.02,.26,BLACK);b.box(0,.20,0,.13,.08,.13,BLACK)
    }
  },
  // その足元の重し。4つの塊が横（x）に並び、上の縁を斜めに落とす。全体で幅1.24m、奥行0.90m、高さ0.22m。
  loaf(b,near){
    const row=(x0,x1,y,z)=>[[x1,y,-z],[x0,y,-z],[x0,y,z],[x1,y,z]],wall=(A,B)=>{for(let i=0;i<4;i++){const j=(i+1)%4;b.flat([A[i],A[j],B[j],B[i]],PLASTIC)}}
    for(const [x0,x1]of near?[[-.62,-.316],[-.306,-.005],[.005,.306],[.316,.62]]:[[-.62,.62]]){
      const A=row(x0,x1,0,.45),B=row(x0,x1,.125,.45),C=row(x0<-.5?x0+.13:x0+.006,x1>.5?x1-.13:x1-.006,.22,.34)
      wall(A,B);wall(B,C);b.flat(C,PLASTIC)
      if(near)b.box((x0+x1)/2,.012,.4505,.13,.024,.003,BLACK)
    }
  },
  // 布の側だけに2個並ぶ重し（862-4・880-1）。
  half(b,near){weights(b,near,[0,3])},
  mast(b,near){centred(b,near,MAST,0)},
  // 西ゲートの店の前の2張。一辺4.66m、布の頂3.44m。918-4・926-3 の布の端、骨の付け根、重しの下端から。
  // 支柱は7cm角。東ゲートの公式ストアの北西の3張を、156-0・156-4の5か所で測った太さ。
  mid(b,near){centred(b,near,MID,.17,.07)},
  // midの重しなし。重しと布の向きが違う所で、loadと組にして使う（ベルギー館の東、78-3・79-4・84-3）。
  midtop(b,near){centred(b,near,MID,.17,.07,false)},
  // 同じ場所の閉じた1張。頂4.69m（918-4 と 926-3 で3cm差）、裾1.05m。ひだは18本。
  shut(b,near){
    const n=near?36:18,levels=[[1.05,.17,.16],[1.36,.30,.22],[1.72,.29,.10],[1.88,.27,.05],[2.05,.40,.12],[2.6,.365,.12],[3.5,.27,.12],[4.42,.145,.08],[4.52,.125,.02],[4.6,.10,0]]
    const ring=levels.map(([y,r,f],l)=>Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI,q=r*(1+(i%2?-f:f)*(near?1:.7));return [q*Math.cos(a),y+(l===0?.10*Math.sin(i*2.3):0),q*Math.sin(a)]}))
    for(let l=1;l<ring.length;l++)for(let i=0;i<n;i++){const j=(i+1)%n;b.flat([ring[l-1][i],ring[l-1][j],ring[l][j],ring[l][i]],CLOTH,.6)}
    if(near)for(let l=0;l<4;l++)for(let i=0;i<n;i++){const j=(i+1)%n,k=v=>[v[0]*.97,v[1],v[2]*.97];if(l)b.flat([k(ring[l][i]),k(ring[l][j]),k(ring[l-1][j]),k(ring[l-1][i])],CLOTH,.2)}
    b.flat(ring[ring.length-1],CLOTH,.6);b.box(0,4.645,0,.17,.09,.17,WHITE);b.box(0,2.35,0,.105,4.4,.105,BLACK);weights(b,near)
  },
  // 片持ちの傘を畳んだ姿。+xが布の側。支柱の頂2.65m、布は頂2.63mから裾0.78m、支柱から0.25m（62-3の1枚から）。ひだの数は近似。
  fold(b,near){
    const n=near?28:12,levels=[[.80,.17,.18],[.95,.19,.20],[1.48,.145,.12],[1.55,.125,.05],[1.62,.14,.12],[2.27,.17,.12],[2.44,.12,.10],[2.60,.055,.05]]
    const ring=levels.map(([y,r,f],l)=>Array.from({length:n},(_,i)=>{const t=-i/n*2*Math.PI,q=r*(1+(i%2?-f:f)*(near?1:.7));return [.25+q*Math.cos(t),y+(l?0:.05*Math.sin(i*2.3)),q*Math.sin(t)]}))
    for(let l=1;l<ring.length;l++)for(let i=0;i<n;i++){const j=(i+1)%n;b.flat([ring[l-1][i],ring[l-1][j],ring[l][j],ring[l][i]],CLOTH,.6)}
    b.flat(ring[ring.length-1],CLOTH,.6);b.flat([...ring[0]].reverse(),CLOTH,.6)
    b.box(0,1.37,0,.095,2.56,.095,BLACK);b.bar([0,2.56,0],[.25,2.61,0],.055,.075,BLACK,near);b.bar([0,1.20,0],[.13,1.20,0],.05,.06,BLACK,near);weights(b,near,[0,3])
  },
  // オーストラリア館の前の八角の傘。角まで1.39m、縁2.08m、頂2.5mは、隣にある店の前の4本と空中写真の13張の大きさから。
  // 頂の波打つ二重の覆いと黒い玉、円い黒い台は、来場者の写真（2025年6月18日と9月30日）から。
  oct(b,near){
    sheet(b,OCT,near);ribs(b,OCT,{low:2.0,mid:.45,wide:.014,thin:.012,tag:BLACK},near)
    const n=near?16:6,disc=(r,y0,y1)=>b.prism(Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [r*Math.cos(a),r*Math.sin(a)]}),y0,y1,BLACK)
    disc(.27,0,near?.035:.05);disc(.022,.04,2.52)
    if(near){
      sheet(b,{r:.215,c:2.545,m:2.468,k:2.488,cut:-.34,sag:-.022,W:octagon,steps:4},true);sheet(b,{r:.13,c:2.562,m:2.528,k:2.516,cut:-.38,sag:-.016,W:octagon,steps:4},true)
      disc(.24,.035,.055);disc(.038,.055,.36);disc(.05,1.94,2.03);disc(.026,2.55,2.595);disc(.034,2.565,2.585)
    }
  },
  // ドイツ館の前の八角の日傘。灰色の細い柱と四角い鉄の台。角まで1.42m、縁2.14m、頂2.72mは、同じ館のレストランの前にある4本から。
  grey(b,near){
    sheet(b,GREY,near);ribs(b,GREY,{low:2.06,mid:.45,wide:.014,thin:.012,tag:STEEL},near)
    const n=near?12:5;b.prism(Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [.024*Math.cos(a),.024*Math.sin(a)]}),.05,2.78,STEEL)
    b.box(0,.035,0,.52,.07,.52,STEEL)
  },
  // 茅葺き屋根の館の軒先の小さい日傘。細い鉄の柱、白い四角い敷板、頂に小さい覆い。差し渡し約2.1mは空中写真、頂2.73mは864-4から。
  small(b,near){
    sheet(b,SMALL,near);ribs(b,SMALL,{low:2.1,mid:.45,wide:.013,thin:.011,tag:STEEL},near)
    const n=near?12:5;b.prism(Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [.021*Math.cos(a),.021*Math.sin(a)]}),.05,2.73,STEEL)
    b.box(0,.04,0,.55,.08,.55,WHITE)
    if(near)sheet(b,{r:.2,c:2.70,m:2.62,k:2.62,cut:.008,sag:.008,W:octagon,steps:1},true)
  },
  // ウーマンズ館の西の日傘。赤みのある細い木の柱、黒い円い重しと四角い敷板。角まで1.40m、縁2.08m、頂2.60m（599-2と空中写真）。
  rose(b,near){
    sheet(b,PINK,near);ribs(b,PINK,{low:1.9,mid:.45,wide:.016,thin:.014,tag:WOOD},near);woodPost(b,near,2.62)
  },
  // 同じ傘を閉じた姿。ひだは12本で、上に短い覆いが重なる（形は館の部品にあった物）。
  roseshut(b,near){
    for(const [y0,y1,r0,r1]of near?[[1.121,2.486,.316,.07],[2.327,2.592,.128,.031]]:[[1.121,2.55,.316,.05]]){
      const P=[0,1].map(l=>Array.from({length:12},(_,i)=>{const a=-i/12*2*Math.PI,r=(l?r1:r0)*(1-(i%2)*(l?.19:.287));return [r*Math.cos(a),(l?y1:y0+.035*(i%2)),r*Math.sin(a)]}))
      for(let i=0;i<12;i++){const j=(i+1)%12;b.flat([P[0][i],P[0][j],P[1][j],P[1][i]],ROSE,.5);if(near)b.flat([P[1][i],P[1][j],P[0][j],P[0][i]],ROSE,.5)}
    }
    woodPost(b,near,2.62)
  },
  // 白いドームの小道の口の、黒い帯で束ねた日傘。頂2.30m、上の覆いの裾1.90m、帯1.42m、布の裾1.10m、円い台の径0.49m（74-0・74-1）。
  tied(b,near){
    const n=near?28:10,e=near?1:.6,loop=(y,r,f,k,w=0)=>Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI,q=r*(1+(i%2?-f:f)*e+.10*w*Math.cos(2*a+k)+.06*w*Math.cos(3*a-k));return [q*Math.cos(a),y+w*.022*Math.cos(3*a+k),q*Math.sin(a)]})
    const skin=(L,tag)=>{for(let l=1;l<L.length;l++)for(let i=0;i<n;i++){const j=(i+1)%n;b.flat([L[l-1][i],L[l-1][j],L[l][j],L[l][i]],tag,.5)}}
    const drop=[[1.10,.15,.17,1],[1.20,.135,.17,.6],[1.36,.085,.12,.2],[1.415,.070,.05,0],[1.47,.090,.10,.2],[1.60,.122,.13,.7],[1.78,.126,.12,.6],[1.94,.100,.08,0]].map(([y,r,f,w])=>loop(y,r,f,1,w)),cape=[[1.90,.158,.15,1],[1.98,.128,.13,.6],[2.08,.092,.09,.2],[2.15,.060,.04,0],[2.18,.034,0,0]].map(([y,r,f,w])=>loop(y,r,f,2.4,w))
    skin(drop,ROSE);skin(cape,ROSE);b.flat(cape[4],ROSE,.5);for(const [L,y]of [[drop[0],1.16],[cape[0],1.96]])for(let i=0;i<n;i++)b.flat([L[(i+1)%n],L[i],[0,y,0]],ROSE,.5)
    const m=near?12:5,disc=(r,y0,y1,tag)=>b.prism(Array.from({length:m},(_,i)=>{const a=-i/m*2*Math.PI;return [r*Math.cos(a),r*Math.sin(a)]}),y0,y1,tag)
    disc(.080,1.40,1.43,BLACK);disc(.023,.30,1.20,WOOD);disc(.029,.05,.34,BLACK);disc(.245,0,near?.045:.06,BLACK)
    if(near){disc(.205,.045,.058,BLACK);disc(.10,.058,.072,BLACK);disc(.036,2.18,2.20,DISC);disc(.027,2.20,2.225,DISC);disc(.040,2.225,2.245,DISC);disc(.016,2.245,2.275,DISC);disc(.010,2.275,2.30,DISC)}else disc(.03,2.18,2.30,DISC)
  },
  // 頂3.44m、隅2.34m、一辺4.68m（倍率.955）は、412・413・414の3地点で自販機と一緒に解いた値。静けさの森の北（370-0・4）でも、頂と隅の差は約1.07m。
  white(b,near){
    sheet(b,PALE,near);ribs(b,PALE,{low:2.36,mid:.46,wide:.03,thin:.024,tag:WHITE},near)
    const n=12,ring=r=>Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [r*Math.cos(a),r*Math.sin(a)]})
    if(near){
      b.prism(ring(.044),.12,3.45,WHITE,false);b.prism(ring(.052),.12,.42,WHITE);b.prism(ring(.072),2.30,2.41,WHITE);b.prism(ring(.075),3.36,3.45,WHITE);b.prism(ring(.03),3.45,3.53,WHITE)
      // 敷板。2段で、上の段は4枚。
      b.box(0,.035,0,1.03,.07,1.03,SLAB);for(const x of [-1,1])for(const z of [-1,1])b.box(x*.2585,.105,z*.2585,.509,.06,.509,SLAB)
    }else{b.box(0,1.78,0,.08,3.32,.08,WHITE);b.box(0,.065,0,1.03,.13,1.03,SLAB)}
  }
}
// 片持ちの傘の形。S=布の寸法、top=布の色、post=柱と上の棒、rib=骨。
function swung(b,near,S,top,post,rib){
    const p=-swingReach
    sheet(b,S,near);ribs(b,S,{low:2.33,mid:.5,wide:.03,thin:.02,tag:rib,brace:BLACK},near)
    b.box(p,1.58,0,.09,2.74,.09,post)
    b.bar([p,2.90,0],[-.10,2.71,0],post===TEAK?.06:.035,post===TEAK?.065:.045,post,near);b.bar([p,1.93,0],[-.95,2.27,0],.065,.085,BLACK,near);b.bar([-.95,2.27,0],[-.04,2.36,0],.05,.065,BLACK,near)
    b.box(0,2.325,0,.15,.07,.15,BLACK)
    if(near){
      // 頂の小さい覆いと摘み、布の下の灯、支柱の頂の金具、腕の付け根の箱と取っ手、足元の輪。
      sheet(b,{r:.36,c:2.79,m:2.675,k:2.68,cut:.05,sag:.02,cloth:top},false);b.box(0,2.80,0,.05,.05,.05,BLACK);b.box(0,2.83,0,.13,.022,.13,BLACK)
      b.box(0,2.275,0,.12,.035,.12,STEEL)
      b.box(p+.02,2.925,0,.15,.05,.115,BLACK);b.box(p+.02,1.90,0,.17,.24,.14,BLACK);b.box(p+.13,1.93,0,.10,.13,.10,BLACK);b.bar([p+.14,1.86,0],[p+.36,1.83,0],.018,.022,BLACK,true)
      b.box(p,.245,0,.14,.05,.14,BLACK)
    }
  }
// xyの面の中で曲がる丸い管。Lは[x,y]の並び。
function tube(b,L,r,n,tag){
  const R=L.map(([x,y],i)=>{const a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)],d=unit([c[0]-a[0],c[1]-a[1],0]);return Array.from({length:n},(_,k)=>{const t=(k+.5)/n*2*Math.PI,m=[-d[1]*Math.cos(t),d[0]*Math.cos(t),Math.sin(t)];return b.put(add3([x,y,0],m,r),m,tag)})})
  for(let i=1;i<L.length;i++)for(let k=0;k<n;k++){const j=(k+1)%n;b.idx.push(R[i-1][k],R[i-1][j],R[i][j],R[i-1][k],R[i][j],R[i][k])}
}
// 木の細い柱と、黒い円い重し、四角い敷板。
function woodPost(b,near,top){
  const n=near?10:5,disc=(r,y0,y1,tag)=>b.prism(Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [r*Math.cos(a),r*Math.sin(a)]}),y0,y1,tag)
  disc(.024,.06,top,WOOD);b.box(0,.015,0,.58,.03,.58,BLACK);disc(.18,.03,.09,BLACK);if(near)disc(.034,.09,.32,BLACK)
}
// 布の中央に黒い柱が立つ傘。up は柱の金物の上げ幅。
function centred(b,near,S,up,w=.105,feet=true){
  sheet(b,S,near);ribs(b,S,{low:2.32+up,mid:.5,wide:.028,thin:.026,tag:BLACK},near);if(feet)weights(b,near)
  const tall=S.c-.2;b.box(0,.18+tall/2,0,w,tall,w,BLACK)
  if(near){b.box(0,2.32+up,0,.17,.12,.17,BLACK);b.box(0,S.c-.1,0,.17,.1,.17,BLACK);b.box(0,.30,0,w+.025,.14,w+.025,BLACK)}
}
const made=new Map()
const shape=(kind,near)=>{const k=kind+near;if(!made.has(k)){const b=builder();make[kind](b,near);made.set(k,b.done())}return made.get(k)}
const looks=new WeakMap()
export function parasolLook(light){
  if(looks.has(light))return looks.get(light)
  const m=light.material(5,null,[1,1,1])
  m.vertexShader=m.vertexShader.replace('void main(){','varying vec3 shadeAt;varying vec2 shadeTag;\nvoid main(){').replace('  U=uv;','  U=vec2(0.);\n  shadeAt=position;shadeTag=uv;')
  m.fragmentShader=m.fragmentShader.replace('void main(){',`varying vec3 shadeAt;varying vec2 shadeTag;
float shadeHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.5453);}
void main(){`).replace('if(U.x>8.){',`
    float part=floor(shadeTag.x+.5);
    vec3 shadeN=normalize(cross(dFdx(shadeAt),dFdy(shadeAt)));
    float shadePx=max(length(dFdx(shadeAt)),length(dFdy(shadeAt)));
    if(part<.5){base=vec3(.112,.113,.120)*col;gloss=.22;}
    else if(part<1.5){
      // 布。縁の折り返しと、骨の真上の縫い目。
      float e=shadeTag.y,fine=1.-smoothstep(.004,.012,shadePx);
      vec2 q=abs(shadeAt.xz);float seam=min(min(q.x,q.y),abs(q.x-q.y)*.7071);
      base=vec3(.965,.950,.918)*col;
      base*=1.-.06*fine*(1.-smoothstep(.006,.014,abs(seam-.022)));
      base*=1.-.10*fine*smoothstep(.980,.984,e)*(1.-smoothstep(.986,.990,e));
      gloss=.04;
    }else if(part<2.5){base=vec3(.118,.119,.124)*(.94+.12*shadeHash(floor(shadeAt.xz*180.)))*(shadeTag.y>.5?.6:1.)*col;gloss=.10;}
    else if(part<3.5){base=vec3(.46,.46,.455)*(.92+.16*shadeHash(floor(shadeAt.xz*140.)))*col;gloss=.05;}
    else if(part<4.5){base=vec3(.84,.838,.83)*col;gloss=.2;}
    else if(part<5.5){base=vec3(.66,.655,.635)*(.95+.10*shadeHash(floor(shadeAt.xz*110.)))*col;gloss=.04;}
    else if(part<6.5){base=vec3(.55,.56,.57)*col;gloss=.5;}
    else if(part>13.5){base=vec3(.875,.838,.872)*(1.-.08*(1.-smoothstep(.004,.012,shadePx))*smoothstep(.985,.99,shadeTag.y))*col;gloss=.03;}
    else if(part>12.5){base=vec3(.42,.275,.22)*(.96+.08*shadeHash(floor(shadeAt.xz*90.)))*col;gloss=.08;}
    else if(part>11.5){base=vec3(.461,.478,.507)*(1.-.09*(1.-smoothstep(.004,.012,shadePx))*smoothstep(.985,.99,shadeTag.y))*col;gloss=.03;}
    else if(part>10.5){base=vec3(.850,.805,.790)*(1.-.08*(1.-smoothstep(.004,.012,shadePx))*smoothstep(.985,.99,shadeTag.y))*col;gloss=.04;}
    else if(part>9.5){base=vec3(.34,.114,.081)*col;gloss=.12;}
    else if(part>7.5){base=vec3(.30,.30,.31)*col;gloss=.35;}
    else{base=vec3(.945,.95,.955)*(1.-.09*(1.-smoothstep(.004,.012,shadePx))*smoothstep(.985,.99,shadeTag.y))*col;gloss=.08;}
    if(U.x>8.){`)
  looks.set(light,m)
  return m
}
const o=new T.Object3D()
// items は [x,y,z,角rad,横の倍率?,縦の倍率?]（グループ内の座標、角は stockMesh と同じ向き）。
export function parasols(group,light,kind,items,name){
  const m=instanced(group,light,near=>shape(kind,near),items,name)
  if(m&&afar[kind]){if(!crowds.has(light))crowds.set(light,[]);crowds.get(light).push({m,kind,items,n:items.length})}
  return m
}
// 遠い傘は会場で1つの束にまとめて描く（視点から150mまでは元の部品、400mより先は布だけ）。
// [布の寸法, 黒い角材 [x,y,z,幅,高さ,奥行], 白い角材, 黒い腕 [始点,終点,幅,高さ]]
const load4=[0,.115,0,1.12,.23,1.12]
const afar={
  bow:[{...BOW,r:BOW.r*.84},[[-1.32,1.2,0,.052,2.1,.052],[-1.32,.10,0,.79,.20,.74]],null,[[[-1.32,2.24,0],[-.85,2.85,0],.05,.05],[[-.85,2.85,0],[0,2.94,0],.05,.05]]],
  teak:[{...SWING,cloth:CLOTH},null,null,[[[-1.75,.22,0],[-1.75,2.94,.001],.09,.09]]],tray:[null,[[.44,.11,0,1.16,.22,.60]]],
  vent:[{...SWING,cloth:CLOTH},null,null,[[[-1.75,.15,0],[-1.75,2.73,.001],.085,.085]]],octo:[null,[[0,.065,0,1.05,.13,1.05]]],
  leaf:[LEAF,null,null,[[[-1.5,2.46,-1.5],[-.6,2.52,-.6],.055,.075],[[-.6,2.53,-.6],[0,2.12,0],.06,.08]]],edge:[EDGE,null,null,[[[-1.62,2.60,0],[-.62,2.28,0],.055,.075]]],post:[null,[[0,1.325,0,.095,2.47,.095],load4]],pole:[null,[[0,1.37,0,.095,2.56,.095]]],load:[null,[load4]],half:[null,[[.295,.115,0,.53,.23,1.12]]],
  mast:[MAST,[[0,1.68,0,.105,3,.105],load4]],mid:[MID,[[0,1.8,0,.07,3.24,.07],load4]],midtop:[MID,[[0,1.8,0,.07,3.24,.07]]],fold:[null,[[0,1.37,0,.095,2.56,.095],[.295,.115,0,.53,.23,1.12]],[[.25,1.70,0,.27,1.80,.27]]],grey:[{...GREY,r:GREY.r*.84},null,[[0,1.41,0,.048,2.74,.048],[0,.035,0,.52,.07,.52]]],small:[{...SMALL,r:SMALL.r*.84},null,[[0,1.4,0,.042,2.66,.042],[0,.04,0,.55,.08,.55]]],oct:[{...OCT,r:OCT.r*.84},[[0,1.28,0,.044,2.48,.044],[0,.025,0,.48,.05,.48]]],white:[PALE,null,[[0,1.78,0,.08,3.32,.08],[0,.065,0,1.03,.13,1.03]]]
}
const crowds=new WeakMap()
// 'tall' = ウォータープラザの市場の前の、頂の高い白い柱の傘。一辺4.9m（空中写真では隣との隙間が約0.35mで、縁はほぼまっすぐ）、頂3.42m、辺の中央2.44m、角2.17m（360度実写41-0の頂と角は3.5mと2.2m）。
const TALL={r:2.45,c:3.42,m:2.44,k:2.17,cut:.02,sag:.12}
make.tall=(b,near)=>{
  sheet(b,TALL,near);ribs(b,TALL,{low:2.64,mid:.5,wide:.03,thin:.024,tag:WHITE},near)
  const n=12,ring=r=>Array.from({length:n},(_,i)=>{const a=-i/n*2*Math.PI;return [r*Math.cos(a),r*Math.sin(a)]})
  if(near){
    b.prism(ring(.044),.12,3.4,WHITE,false);b.prism(ring(.055),.12,.42,WHITE);b.prism(ring(.072),2.58,2.69,WHITE);b.prism(ring(.09),3.38,3.48,WHITE)
    b.box(0,.035,0,1.03,.07,1.03,SLAB);for(const x of [-1,1])for(const z of [-1,1])b.box(x*.2585,.105,z*.2585,.509,.06,.509,SLAB)
  }else{b.box(0,1.75,0,.08,3.26,.08,WHITE);b.box(0,.065,0,1.03,.13,1.03,SLAB)}
}
afar.tall=[TALL,null,[[0,1.75,0,.08,3.26,.08],[0,.065,0,1.03,.13,1.03]]]
export const farFrom=150,clothFrom=400
export function parasolCrowd(scene,light){
  const list=crowds.get(light)||[];crowds.set(light,list)
  const form=f=>{const b=builder();f(b);return b.done()},look=parasolLook(light)
  const kits=[form(b=>sheet(b,{r:1,c:1,m:0,k:0,cut:.03,sag:.06},'afar')),form(b=>b.box(0,0,0,1,1,1,BLACK)),form(b=>b.box(0,0,0,1,1,1,WHITE))]
  const sets=['布','黒い支柱と重し','白い支柱と台'].map((name,i)=>{
    const m=new T.InstancedMesh(kits[i],look,1);m.name='遠くの傘・'+name;m.frustumCulled=false;m.visible=false;m.count=0;scene.add(m);return m
  })
  const eye=new T.Vector3(),mid=new T.Vector3(),one=new T.Matrix4(),part=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Quaternion()
  // 部品ごとに、会場の座標での行列を一度だけ作る。
  const bake=e=>{
    const [S,black,white,arms]=afar[e.kind],boxes=[black,white],out=[[],[],[]]
    e.m.updateWorldMatrix(true,false)
    for(let i=0;i<e.n;i++){
      e.m.getMatrixAt(i,one);one.premultiply(e.m.matrixWorld)
      if(S){const rim=(S.m+S.k)/2;part.compose(new T.Vector3(0,rim,0),q,new T.Vector3(S.r,S.c-rim,S.r)).premultiply(one);out[0].push(...part.elements)}
      boxes.forEach((L,k)=>{for(const [x,y,z,w,h,d]of L||[]){part.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)).premultiply(one);out[k+1].push(...part.elements)}})
      // 腕はx軸に沿う角材を、始点から終点の向きへ倒す。
      for(const [a,b,w,h]of arms||[]){
        const [dx,dy,dz]=sub(b,a),l=Math.hypot(dx,dy,dz);turn.setFromEuler(new T.Euler(0,Math.atan2(-dz,dx),Math.asin(dy/l),'YZX'))
        part.compose(new T.Vector3(...lerp(a,b,.5)),turn,new T.Vector3(l,h,w)).premultiply(one);out[1].push(...part.elements)
      }
    }
    return out
  }
  const shown=m=>{for(let p=m;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true}return false}
  let last=''
  const before=scene.onBeforeRender
  scene.onBeforeRender=function(renderer,root,camera,target){
    before.call(this,renderer,root,camera,target)
    const wide=camera.isPerspectiveCamera;let key=''
    if(wide)eye.setFromMatrixPosition(camera.matrixWorld)
    for(const e of list){
      let far=0
      if(wide&&shown(e.m)){
        const d=eye.distanceTo(mid.copy(e.m.boundingSphere.center).applyMatrix4(e.m.matrixWorld))-e.m.boundingSphere.radius
        far=d>clothFrom?2:d>farFrom?1:0
      }
      e.m.count=far?0:e.n;e.far=far;key+=far
    }
    if(!wide){for(const m of sets)m.visible=false;return}
    if(key!==last){
      last=key
      sets.forEach((m,k)=>{
        const all=[];for(const e of list)if(e.far===1||e.far===2&&!k){e.baked??=bake(e);for(const v of e.baked[k])all.push(v)}
        const n=all.length/16
        if(n>m.instanceMatrix.count){m.dispose();m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(all.length),16)}
        m.instanceMatrix.array.set(all);m.instanceMatrix.needsUpdate=true;m.count=n
      })
    }
    for(const m of sets)m.visible=m.count>0
  }
  return sets
}
// form(近いか) が返す形を並べ、視点との距離で替える。
export function instanced(group,light,form,items,name){
  if(!items.length)return
  const m=new T.InstancedMesh(form(false),parasolLook(light),items.length)
  items.forEach(([x,y,z,a,s=1,h=1],i)=>{o.position.set(x,y,z);o.rotation.y=-a;o.scale.set(s,h,s);o.updateMatrix();m.setMatrixAt(i,o.matrix)})
  m.computeBoundingSphere();m.name=name
  const eye=new T.Vector3(),centre=new T.Vector3()
  m.onBeforeRender=(_r,_s,camera)=>{
    if(!camera.isPerspectiveCamera)return
    const d=eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(centre.copy(m.boundingSphere.center).applyMatrix4(m.matrixWorld))
    m.geometry=form(d<m.boundingSphere.radius+16)
  }
  group.add(m)
  return m
}
// 辺の中央で吊る傘。list は [支柱x,y,支柱z,支柱から布の中心への角rad,1,高さの倍率?]、loads は重し [x,y,z,角]。
export function edgeParasols(group,light,list,loads,name,load='load'){
  parasols(group,light,'edge',list.map(([x,y,z,a,,h=1])=>[x+edgeReach*Math.cos(a),y,z+edgeReach*Math.sin(a),a,1,h]),name+'・布と骨')
  parasols(group,light,'pole',list,name+'・支柱');parasols(group,light,load,loads,name+'・重し')
}
// 支柱が布の外に立つ灰色の傘。list は [支柱のx,y,z,布の向きrad]、turns は重しの向き。数が少ないので、遠くでもこの形のまま描く（遠い束の布は白だけ）。
// 布の中心 [x,y,z,柱の向きrad,縦の倍率] で並べる弓形の傘。
export const bowParasols=(group,light,list,name)=>parasols(group,light,'bow',list.map(([x,y,z,a,tall=1])=>[x,y,z,a+Math.PI,1,tall]),name)
export function swingParasols(group,light,list,turns,name,top='swing',foot='loaf'){
  parasols(group,light,top,list.map(([x,y,z,a])=>[x+swingReach*Math.cos(a),y,z+swingReach*Math.sin(a),a]),name);parasols(group,light,foot,list.map(([x,y,z],i)=>[x,y,z,turns[i]]),name+'・重し')
}
// 支柱1本に布1〜4枚。list は [x,y,z,角rad,[立つ隅 0〜3],布の倍率?]。隅は順に(-,-)(+,-)(+,+)(-,+)。
export function sideParasols(group,light,list,name){
  const leaves=[],posts=[]
  for(const [x,y,z,a,on=[0,1,2,3],k=1]of list){
    posts.push([x,y,z,a])
    for(const i of on){
      const [s,t]=[[-1,-1],[1,-1],[1,1],[-1,1]][i],c=Math.cos(a),n=Math.sin(a),u=s*leafReach*k,v=t*leafReach*k
      // 布の(-,-)の隅が支柱の側を向くように回す。
      leaves.push([x+u*c-v*n,y,z+u*n+v*c,a+[Math.PI,-Math.PI/2,0,Math.PI/2][i],k])
    }
  }
  parasols(group,light,'leaf',leaves,name+'・布と骨');parasols(group,light,'post',posts,name+'・支柱と重し')
}
