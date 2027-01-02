import * as T from './lib/three.module.min.js'

// 大屋根リングの下、柱の間をふさぐ木の縦格子。協会の360度実写 529-1、531-2、533-0、573-0、663-2、519-2・3で、
// 柱間1つに37本（芯々およそ86mm）、二列を半分ずらして重ね、裏に横の鋼材、足元に細い淡色の受けが通る。
// [最初の柱の方位, 柱間の数, 上端の高さ]。方位は北から時計回りの度。柱の間隔は0.619度（約3.6m）。
const step=.6191
const pens=[[268.41,3,3.53],[227.40,4,3.37],[327.19,4,3.07],[352.90,3,2.72],[168.61,4,3.37],[128.80,1,3.37],[119.07,4,3.47],[49.88,3,3.20]]
// 最後の1か所（50番と51番の柱の外側）は元の3Dに無かった。会場の測量点群と、実写689、625、627、621。外側の面の51番寄りに隠し扉。
const added=pens.slice(7),rows=[329.79,333.36,336.95]
// 警備用の小部屋。539-1、541-4（20番柱の内側）、570と568（7番柱の内側）、533-3、522、544-3（73番柱の内側）。
// 3か所とも同じ造り。柱2間ぶんの箱で、表の壁は柱の列より奥、扉のある側の妻に黒い枠の窓がある。
// at は扉のある側の柱、中の柱、反対側の柱の方位。door は最初の柱から扉の合わせ目まで、lit は奥の明かりが付く部屋、top は上端。
const rooms=[
  {front:311.74,back:308.13,at:[317.46,316.79,316.13],door:1.81,top:3.38},
  {front:311.74,back:308.13,at:[277.65,276.98,276.32],door:1.62,lit:1,top:3.60},
  {front:311.74,back:308.13,at:[123.98,123.32,122.66],door:2.30,lit:1,cabinet:1,top:3.53},
  // 50番の柱の内側。625と628。
  {front:311.74,back:308.13,at:[49.83,50.50,51.16],door:1.40,lit:1,top:3.26}
]
// 68番、70番、71番の柱の外側の柱間にある、設備の箱。協会の360度実写（585、589、71番は577、584、566）と会場の測量点群から寸法を出した。wide は幅、door は柱から隠し扉の両端まで。
// 歩く側の面に隠し扉、上に黒い覆い。side は柱から箱が延びる向き。外側（芝の側）の面は写真が無く、同じ格子と推定。
const cases=[{at:112.96,side:-1,wide:3.0,door:[.63,1.44]},{at:109.28,side:1,wide:2.75,door:[.63,1.44]},{at:117.86,side:-1,wide:3.05,door:[1.25,2.0],lamps:1}],caseIn=333.36,caseOut=336.95,caseTop=2.95
const post=.235
const spot=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)]
// 通行の判定。小部屋の外周だけ。柱間の格子は既存の判定のまま。
export const roomWalls=rooms.map(q=>{
  const a=q.at[0],b=q.at[2],p=[[q.front,a],[q.front,b],[q.back+.25,b],[q.back+.25,a],[q.front,a]].map(v=>spot(...v))
  return {points:p,h:3.3}
}).concat(cases.map(({at,side,wide})=>{
  const b=at+side*wide/caseIn*180/Math.PI
  return {points:[[caseIn,at],[caseIn,b],[caseOut,b],[caseOut,at],[caseIn,at]].map(v=>spot(...v)),h:caseTop}
})).concat(added.map(([a,n,h])=>{
  const p=[];for(const r of [rows[0],rows[2]])for(let i=0;i<=n;i++)p.push([r,a+(r===rows[0]?i:n-i)*step])
  return {points:[...p,p[0]].map(v=>spot(...v)),h}
}))
// 頂点は共有し、面の一覧だけを分けた形。球は使う頂点から求め、画面の外なら描かない。
export function piece(g,index){
  const p=g.attributes.position,box=new T.Box3(),v=new T.Vector3(),h=new T.BufferGeometry()
  for(const k in g.attributes)h.setAttribute(k,g.attributes[k])
  for(const i of index)box.expandByPoint(v.fromBufferAttribute(p,i))
  h.setIndex(index);h.boundingBox=box;h.boundingSphere=box.getBoundingSphere(new T.Sphere())
  return h
}
export function ringSlats(scene,light,ring){
  const net=ring.find(m=>m.userData.group===200)
  const wood=ring.find(m=>m.userData.group===100).material
  clearOld(net.geometry)
  const P=[],U=[],I=[],Q=[],C=[],J=[],K=[],units=[]
  const mark=()=>units.push([I.length,J.length,K.length])
  let n=0,seed=7
  const rand=()=>(seed=(seed*48271)%2147483647)/2147483647
  // 向きのある箱。o は中心の足元、u は長手、w は手前。
  function box(pos,index,o,u,w,a0,a1,y0,y1,d0,d1,each){
    const c=(a,y,d)=>[o[0]+u[0]*a+w[0]*d,y,o[1]+u[1]*a+w[1]*d]
    const faces=[
      [[a0,y0,d1],[a1,y0,d1],[a1,y1,d1],[a0,y1,d1]],[[a1,y0,d0],[a0,y0,d0],[a0,y1,d0],[a1,y1,d0]],
      [[a0,y0,d0],[a0,y0,d1],[a0,y1,d1],[a0,y1,d0]],[[a1,y0,d1],[a1,y0,d0],[a1,y1,d0],[a1,y1,d1]],
      [[a0,y1,d1],[a1,y1,d1],[a1,y1,d0],[a0,y1,d0]]
    ]
    faces.forEach((f,k)=>{
      const s=pos.length/3
      for(const v of f){pos.push(...c(...v));each(v,k)}
      index.push(s,s+1,s+2,s,s+2,s+3)
      // 遠い形は表と裏の面だけ。
      if(index===J&&k<2)K.push(s,s+1,s+2,s,s+2,s+3)
    })
  }
  // 1本の角材。集成材の接着線が入らないよう、木目の画像の1枚の中に収める。
  // 木目は、板1枚（画像の上で .269/33.3333）の中から、節や濃い筋の少ない段だけを使う。横の値が8以上だと柱と同じ色になる。
  const lanes=[40,101,22,35,61,81,88,109,87,42,14,83,96,36,62,121,60,2,50,27,6,117,73,32,91,82,63,41]
  function slat(o,u,w,a,half,y0,y1,d0,d1){
    const lane=lanes[Math.floor(rand()*lanes.length)],shift=8.1+rand()*4.9
    const s=P.length/3
    for(const [x,y]of [[a-half,y0],[a+half,y0],[a+half,y1],[a-half,y1]]){
      P.push(o[0]+u[0]*x+w[0]*d1,y,o[1]+u[1]*x+w[1]*d1)
      U.push(shift+y*.203,(lane+.12+.76*(x-a+half)/(2*half))*.269/33.3333)
    }
    I.push(s,s+1,s+2,s,s+2,s+3)
    // 側面はすき間の奥ほど暗い。すき間は柱の面の0.4〜0.6倍の明るさ（360度実写6か所、リング下を一周した動画の444秒と1015秒）。
    const tone=.92+.16*rand()
    for(const q of [-1,1]){
      const n=Q.length/3,x=a+q*half
      for(const [y,d]of [[y0,d0],[y0,d1],[y1,d1],[y1,d0]]){
        Q.push(o[0]+u[0]*x+w[0]*d,y,o[1]+u[1]*x+w[1]*d)
        C.push(...(d===d1?[.86,.55,.355]:shade).map(v=>v*tone))
      }
      q<0?J.push(n,n+1,n+2,n,n+2,n+3):J.push(n,n+2,n+1,n,n+3,n+2)
    }
    solid(o,u,w,a-half,a+half,y1-.002,y1,d0,d1-.001,[.86,.55,.355])
    n++
  }
  function solid(o,u,w,a0,a1,y0,y1,d0,d1,color){
    box(Q,J,o,u,w,a0,a1,y0,y1,d0,d1,()=>C.push(...color))
  }
  const steel=[.115,.112,.115],base=[.74,.74,.72],shade=[.66,.40,.265],rail=[.34,.26,.22]
  function span(p,q,out,inset=0){
    const L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/L,(q[1]-p[1])/L]
    let w=[-u[1],u[0]]
    if(w[0]*out[0]+w[1]*out[1]<0)w=[-w[0],-w[1]]
    return {o:[p[0]-w[0]*inset,p[1]-w[1]*inset],u,w,a:post,b:L-post}
  }
  // 細かい縦格子。
  function dense(s,y0,y1,from=s.a,to=s.b,door){
    const {o,u,w}=s,L=to-from-.10,m=Math.max(1,Math.round(L/.0862)),g=L/m,a0=from+.05
    for(let i=0;i<m;i++){
      const x=a0+(i+.5)*g
      // 隠し扉は、上端の細い切れ目と小さな取っ手だけが見える。
      if(door&&x>door[0]&&x<door[1]){slat(o,u,w,x,.0225,y0+.055,2.14,.035,.075);slat(o,u,w,x,.0225,2.175,y1,.035,.075)}
      else slat(o,u,w,x,.0225,y0+.055,y1,.035,.075)
    }
    if(door)solid(o,u,w,door[2]-.012,door[2]+.012,1.11,1.28,.075,.095,steel)
    // 裏の列は表のすき間に来る。実写ではすき間が赤茶に見える。
    for(let i=0;i<=m;i++){const x=a0+Math.min(L-.02,Math.max(.02,i*g));solid(o,u,w,x-.0235,x+.0235,y0+.055,y1-.012,-.072,-.035,shade)}
    const h=y1-y0
    for(const t of h>1.5?[.075,.33,.60,.90]:[.2,.8])solid(o,u,w,from+.01,to-.01,y0+h*t-.03,y0+h*t+.03,-.034,.034,rail)
    for(const a of [from+.012,to-.052])solid(o,u,w,a,a+.04,y0+.02,y1-.05,-.032,.032,steel)
    if(y0<.1)solid(o,u,w,from,to,0,.05,-.085,.085,base)
  }
  // 小部屋の縦格子。幅40mm、奥行き約60mmの角材が157mmおきに並び、斜めから見ると側面がすき間を埋める。
  function sparse(s,y0,y1,from,to,face,backing){
    const {o,u,w}=s,m=Math.max(1,Math.round((to-from)/.157)),g=(to-from)/m
    // 正面は柱と同じ明るさ、側面はその6割ほど。表の壁は梁の影に入るので暗い。リング下は木の照り返しが加わらない材質なので、色を明るめに置く。
    for(let i=0;i<m;i++){
      const x=from+(i+.5)*g,tone=.93+.14*rand(),lit=face<0?.8:1.15,dim=face<0?.8:.72
      box(Q,J,o,u,w,x-.02,x+.02,y0,y1,face-.06,face,([,,d],k)=>C.push(...(k===0?[1.425,1.02,.675]:d===face?[1.35,.9,.57]:[1.087,.698,.42]).map(v=>v*tone*(k===0?lit:dim))))
    }
    if(backing)solid(o,u,w,from,to,y0,y1,face-.09,face-.07,face<0?[.562,.345,.203]:[.6,.383,.232])
    else for(const y of [.10,.45,1.45,2.35,2.95])if(y>y0&&y<y1)box(P,I,o,u,w,from,to,y-.02,y+.02,face-.10,face-.06,([x,,d],k)=>U.push(2.3+x*.203,(4.2+.6*(k&1)+.1*d)*.030*.269+.1))
  }
  // 表の壁。格子の面は柱の列の0.26m奥、扉と板はさらに奥。
  function face(s,q){
    const {o,u,w,b}=s,end=b+post,mid=q.door,half=.86,face=-.26,leafAt=-.47,wide=.90,top=2.34
    const frame=[.34,.35,.365],leaf=q.lit?[.24,.245,.27]:[.52,.53,.56],lit=[1.05,1.05,.95]
    sparse(s,top,q.top,mid-wide,mid+wide,face,true)
    sparse(s,.05,q.top,.04,mid-wide,face);sparse(s,.05,q.top,mid+wide,end-.04,face)
    // 格子の奥の板。下は濃い灰色、上は枠つきの面。
    for(const [x0,x1]of [[.0,mid-wide],[mid+wide,end]]){
      const m=Math.max(1,Math.round((x1-x0)/.95)),g=(x1-x0)/m
      solid(o,u,w,x0,x1,0,1.17,leafAt-.05,leafAt,q.lit?[.24,.245,.27]:[.36,.36,.37])
      solid(o,u,w,x0,x1,2.28,q.top,leafAt-.05,leafAt,[.10,.09,.09])
      for(let i=0;i<m;i++)solid(o,u,w,x0+i*g+.03,x0+(i+1)*g-.03,1.17,2.28,leafAt-.04,leafAt-.01,q.lit?[1.25,1.2,1.0]:[.52,.53,.56])
      for(let i=0;i<=m;i++){const x=Math.min(x1-.03,Math.max(x0+.03,x0+i*g));solid(o,u,w,x-.03,x+.03,0,q.top,leafAt-.01,leafAt+.05,steel)}
    }
    // 引き戸2枚。上半分が明るい面。
    for(const k of [-1,1]){
      solid(o,u,w,mid+k*(half+.03)-.035,mid+k*(half+.03)+.035,0,top,leafAt-.06,leafAt+.10,frame)
      const x0=k<0?mid-half:mid+.006,x1=k<0?mid-.006:mid+half,z=leafAt+(k<0?0:-.03)
      solid(o,u,w,x0,x1,.012,2.24,z-.04,z,leaf)
      solid(o,u,w,x0+.03,x1-.03,1.17,2.19,z,z+.006,q.lit?lit:[.84,.85,.88])
      const h=mid+k*.075
      solid(o,u,w,h-.010,h+.010,.93,1.13,z+.02,z+.04,[.63,.64,.65])
    }
    solid(o,u,w,mid-half,mid+half,2.24,top+.02,leafAt-.06,leafAt+.10,frame)
    solid(o,u,w,mid-half-.04,mid+half+.04,0,.014,leafAt-.06,face,[.30,.30,.31])
    solid(o,u,w,0,mid-half-.04,0,.05,leafAt,face,[.20,.20,.205]);solid(o,u,w,mid+half+.04,end,0,.05,leafAt,face,[.20,.20,.205])
  }
  // 扉の側の妻。柱の外の面の近くに格子があり、黒い枠の窓が1つ。
  function pane(s,q){
    const {o,u,w,b}=s,y1=q.top+.28,x0=.57,x1=2.34,y=.90,t=2.42,f=.20,black=[.21,.215,.23]
    sparse(s,.05,y1,s.a-.02,x0,f,true);sparse(s,.05,y1,x1,b+.02,f,true)
    sparse(s,.05,y,x0,x1,f,true);sparse(s,t,y1,x0,x1,f,true)
    // 枠は格子の面より少し引く。
    for(const [a0,a1,h0,h1]of [[x0,x0+.05,y,t],[x1-.05,x1,y,t],[x0,x1,y,y+.05],[x0,x1,t-.05,t]])solid(o,u,w,a0,a1,h0,h1,-.02,f-.02,black)
    solid(o,u,w,x0+.05,x1-.05,y+.05,t-.05,-.02,.0,[.24,.28,.31])
    solid(o,u,w,x0+.10,x0+.92,y+.10,t-.16,.0,.012,q.lit?[1.05,1.05,.95]:[.84,.85,.88])
    for(const [x,z]of [[x0+.95,.05],[x0+1.36,.035]])solid(o,u,w,x-.03,x+.03,y+.05,t-.05,0,z,black)
    solid(o,u,w,s.a-.02,b+.02,0,.05,0,f-.02,[.30,.30,.31])
  }
  // 灰色の鋼の盤。白い基礎と、脇の立ち上がり管（531-2、544-3）。
  function cabinet(s,x,pipe=1){
    const {o,u,w}=s,d=.13,grey=[.80,.79,.81]
    solid(o,u,w,x-.46,x+.50,0,.17,d,d+.78,[1.0,.98,.93])
    solid(o,u,w,x-.36,x+.36,.17,1.86,d+.09,d+.66,grey)
    solid(o,u,w,x-.385,x+.385,1.86,1.90,d+.06,d+.70,[.84,.83,.85])
    for(const [y0,y1]of [[.22,1.50],[1.53,1.83]])solid(o,u,w,x-.335,x+.335,y0,y1,d+.66,d+.672,[.82,.81,.83])
    solid(o,u,w,x-.003,x+.003,.24,1.48,d+.672,d+.674,[.09,.095,.10])
    solid(o,u,w,x-.30,x-.27,.80,.96,d+.672,d+.695,[.12,.12,.13])
    for(const y of [.36,.40,.44])for(const q of [-.21,.09])solid(o,u,w,x+q,x+q+.12,y,y+.012,d+.672,d+.678,[.11,.115,.12])
    solid(o,u,w,x-.045,x+.045,1.63,1.72,d+.672,d+.675,[.70,.07,.09])
    solid(o,u,w,x-.13,x+.12,1.16,1.19,d+.672,d+.674,[.62,.10,.10])
    const e=x+.43*pipe
    solid(o,u,w,e-.03,e+.03,.17,1.02,d+.30,d+.36,[.86,.86,.86]);solid(o,u,w,e-.03-(pipe>0?.06:0),e+.03+(pipe<0?.06:0),1.0,1.06,d+.30,d+.36,[.86,.86,.86])
  }
  const line=(r0,a0,r1,a1,out)=>span(spot(r0,a0),spot(r1,a1),out)
  pens.forEach(([a,count,top],k)=>{
    mark()
    const c=spot(1,a+step*count/2),inside=[-c[0],-c[1]],end=a+step*count
    for(let i=0;i<count;i++){
      dense(line(rows[0],a+i*step,rows[0],a+(i+1)*step,inside),0,top)
      const f=line(rows[2],a+i*step,rows[2],a+(i+1)*step,c),L=f.b+post
      dense(f,0,top,f.a,f.b,k===7&&i===2?[L-2.03,L-.81,L-1.33]:null)
    }
    const side=spot(1,a-90),other=spot(1,end+90)
    for(let j=0;j<2;j++){
      const s=line(rows[j],a,rows[j+1],a,side)
      dense(s,0,top);dense(line(rows[j],end,rows[j+1],end,other),0,top)
      if(k===2&&!j)cabinet(s,(s.a+s.b)/2-.1,-1)
    }
  })
  for(const q of rooms){
    mark()
    const [a,m,b]=q.at,c=spot(1,m),dir=Math.sign(b-a),y1=q.top+.28
    const s=line(q.front,a,q.front,b,c),near=line(q.front,a,q.back,a,spot(1,a-90*dir)),far=line(q.front,b,q.back,b,spot(1,b+90*dir))
    face(s,q);pane(near,q);sparse(far,.05,y1,far.a-.02,far.b+.02,.07,true)
    solid(far.o,far.u,far.w,far.a-.02,far.b+.02,0,.05,-.05,.05,[.30,.30,.31])
    // 裏は写真が無い。位置は会場の測量点群（4か所とも柱の列の約0.35m奥）、造りは反対側の妻と同じと推定。
    for(let i=0;i<2;i++){const k=line(q.back,q.at[i],q.back,q.at[i+1],[-c[0],-c[1]]);sparse(k,.05,y1,k.a-post+.02,k.b+post-.02,-.28,true);solid(k.o,k.u,k.w,k.a-post+.02,k.b+post-.02,0,.05,-.40,-.30,[.30,.30,.31])}
    if(q.cabinet)cabinet(far,far.a+.66)
    // 上のふた。横から見て中が抜けないようにする。
    const w=q.front-q.back
    solid(s.o,s.u,s.w,.05,s.b+post-.05,q.top-.05,q.top-.02,-w,-.36,[.17,.17,.175])
  }
  for(const {at,side,wide,door,lamps} of cases){
    mark()
    const far=at+side*wide/caseIn*180/Math.PI,[p,q,e,f]=[[caseIn,at],[caseIn,far],[caseOut,at],[caseOut,far]].map(v=>spot(...v))
    const inner=[-p[0],-p[1]],aside=[p[0]-q[0],p[1]-q[1]],back=aside.map(v=>-v),out=inner.map(v=>-v)
    const front=span(p,e,aside),walk=span(p,q,inner),end=span(q,f,back),lawn=span(e,f,out)
    for(const s of [front,walk,end,lawn])s.a=.13
    front.b+=post-.13;lawn.b+=post-.13;walk.b+=post;end.b+=post-.13;end.a=0;lawn.a=.13
    // 端から端まで同じ割りの格子。隠し扉は、上端の細い切れ目と小さな金具だけが見える。
    const [x0,x1]=door,top=1.86
    for(const s of [front,walk,end,lawn]){
      const {o,u,w,a,b}=s,m=Math.round((b-a)/.0862),g=(b-a)/m
      for(let i=0;i<m;i++){
        const x=a+(i+.5)*g
        if(s===walk&&x>x0&&x<x1){slat(o,u,w,x,.0225,.06,top,.035,.075);slat(o,u,w,x,.0225,top+.035,caseTop,.035,.075)}
        else slat(o,u,w,x,.0225,.06,caseTop,.035,.075)
      }
      solid(o,u,w,a,b,.06,caseTop-.02,-.02,.012,[.50,.30,.195])
      solid(o,u,w,a,b,0,.05,-.085,.06,base)
    }
    solid(walk.o,walk.u,walk.w,x0+.05,x0+.085,1.12,1.18,.075,.105,[.60,.61,.62])
    // 上の黒い覆い。格子の内側に少し引いて載る。
    solid(front.o,front.u,front.w,.42,front.b-.15,caseTop-.06,caseTop+.40,-wide+.35,-.34,[.17,.168,.172])
    // 71番だけ、覆いの外側の端に黒い器具が2つ載る（577、585。用途は未確認）。
    if(lamps)for(const d of [-2.25,-1.80]){solid(front.o,front.u,front.w,2.92,2.97,caseTop+.40,caseTop+.52,d-.025,d+.025,[.05,.05,.056]);solid(front.o,front.u,front.w,2.80,3.08,caseTop+.50,caseTop+.74,d-.15,d+.15,[.045,.045,.05])}
    // 外側の柱の前の灰色の盤。
    const {o,u,w,b:L}=front,grey=[.42,.43,.445]
    solid(o,u,w,L-.12,L+.40,0,.05,.16,.60,[.12,.12,.125]);solid(o,u,w,L-.12,L+.40,.05,.95,.16,.60,grey)
    solid(o,u,w,L-.15,L+.43,.95,.975,.13,.63,[.48,.49,.50])
    solid(o,u,w,L-.09,L+.37,.09,.92,.60,.606,[.44,.45,.465]);solid(o,u,w,L-.05,L-.03,.52,.64,.606,.625,[.62,.63,.64])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(I);g.computeVertexNormals()
  const h=new T.BufferGeometry()
  h.setAttribute('position',new T.Float32BufferAttribute(Q,3));h.setAttribute('color',new T.Float32BufferAttribute(C,3))
  h.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(Q.length/3*2),2))
  h.setIndex(J);h.computeVertexNormals()
  const paint=light.material(5,null,[1,1,1],true)
  mark()
  // 1か所ずつ別々に描く。60mより遠い所は、すき間の側面（画面で1画素に満たない）を省く。
  for(let i=1;i<units.length;i++){
    const cut=(list,k)=>list.slice(units[i-1][k],units[i][k]),front=piece(g,cut(I,0)),lod=new T.LOD()
    const c=front.boundingSphere.center
    for(const [list,k,far]of [[J,1,0],[K,2,60]]){
      const slats=new T.Mesh(front,wood),metal=new T.Mesh(piece(h,cut(list,k)),paint),set=new T.Group()
      slats.name='リング下の木の縦格子';metal.name='縦格子の下地と扉と盤'
      set.add(slats,metal);set.position.copy(c).negate();lod.addLevel(set,far,.04)
    }
    lod.position.copy(c);scene.add(lod)
  }
  return n
}
// 網の部材に入っていた灰色の縦格子（高さ約3m、柱間7か所）だけを描画から外す。階段の網は残す。
function clearOld(geometry){
  const p=geometry.attributes.position,index=geometry.index.array,keep=new index.constructor(index.length)
  let m=0
  const areas=pens.map(([a,n])=>[a-.12,a+n*step+.12])
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2],y0=Math.min(p.getY(a),p.getY(b),p.getY(c)),y1=Math.max(p.getY(a),p.getY(b),p.getY(c))
    let drop=false
    if(y1<3.75&&y1-y0<3.05){
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3,r=Math.hypot(x,z)
      if(r>329.4&&r<337.2){const q=(Math.atan2(x,-z)*180/Math.PI+360)%360;drop=areas.some(v=>q>v[0]&&q<v[1])}
    }
    if(!drop){keep[m++]=a;keep[m++]=b;keep[m++]=c}
  }
  geometry.setIndex(new T.BufferAttribute(keep.slice(0,m),1))
}
