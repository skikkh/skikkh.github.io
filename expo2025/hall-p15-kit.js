// P15 館内の部材をまとめる。三角形は材質ごとに一つの形状へ統合し、館内照明を頂点へ焼く。
import * as T from './lib/three.module.min.js'
import {world,clearance} from './hall-p15-plan.js'
const V=(...p)=>new T.Vector3(...p)
export const rgb=k=>Array.isArray(k)?k:[(k>>16&255)/255,(k>>8&255)/255,(k&255)/255]
// [u,y,d,届く距離,赤,緑,青]。灯具の位置は写真の軒天ダウンライト、投光器、展示棚の帯に合わせた。
const lamps=[
  [4.6,3.3,3.5,2.5,.62,.58,.52],[7.6,3.3,4,2.6,.6,.57,.52],[10.2,2.6,3.2,2.4,.66,.68,.8],
  [4.6,3.5,9,2.7,.56,.53,.52],[7.4,3.5,8.6,2.5,.52,.5,.52],[3.9,2.9,10.9,1.8,.52,.46,.38],[5.6,2.6,11.8,1.9,.36,.42,.56],
  [7.7,1.25,10.4,1.2,.04,.34,.16],[8.6,3.2,11.2,1.7,.46,.3,.33],[9.9,2,11.7,1.5,.36,.2,.23],
  [11.4,3,8.5,2.3,.5,.44,.36],[10.6,3.2,14.6,2.4,.58,.55,.48],[10.5,3,17.6,2.4,.6,.53,.3],[9.9,3,20.6,2.4,.58,.52,.34],
  [6.4,3.2,16.6,2.3,.62,.62,.6],[8.7,3.2,15.2,1.9,.45,.42,.36],
  [7.4,3.2,21.4,2.4,.58,.57,.55],[4.4,3.1,20.9,2.1,.5,.5,.5],[2.8,2.5,23.4,1.8,.78,.6,.34],
  [1.9,3.2,19.4,2.2,.48,.49,.52],[1.8,3.2,16.4,2.1,.44,.44,.44],[1.4,3.1,13,2.1,.56,.5,.42],[1.3,3.1,9.6,2.1,.4,.35,.31],
  [1.3,3,6.6,2,.44,.36,.31],[1.8,2.7,3.7,1.9,.66,.5,.39],[1.8,2.2,1.2,1.6,.62,.56,.46]
]
export function lightAt(u,y,d,nx,ny,nz,both=false){
  let r=.43+.07*ny,g=.425+.07*ny,b=.43+.07*ny
  for(const [a,h,c,range,R,G,B] of lamps){
    const x=a-u,v=h-y,z=c-d,q=x*x+v*v+z*z
    if(q>range*range*9)continue
    let dot=(x*nx+v*ny+z*nz)/Math.sqrt(q+.0001)
    if(both)dot=Math.abs(dot)
    const e=(.24+.76*Math.max(0,dot))/(1+q/(range*range))*(1-q/(range*range*9))
    r+=R*e;g+=G*e;b+=B*e
  }
  return [r,g,b]
}
export function kit(regions,mobile){
  // 積み重ねる座標系は右手系の (u,y,-d)。
  const base=new T.Matrix4(),stack=[new T.Matrix4()]
  const [ox,,oz]=world(0,0,0),[ax,,az]=world(1,0,0),[cx,,cz]=world(0,0,-1)
  base.set(ax-ox,0,cx-ox,ox,0,1,0,0,az-oz,0,cz-oz,oz,0,0,0,1)
  const at=()=>stack[stack.length-1]
  const batches={}
  let into=null
  function store(name){
    if(into&&name==='solid')name=into
    return batches[name]??={pos:[],nor:[],col:[],uv:[],ix:[]}
  }
  const p=V(),n=V(),m3=new T.Matrix3(),m=new T.Matrix4()
  function vertex(b,point,norm,uv,color,lit,both,gain){
    const [r,g,bl]=lit?lightAt(point.x,point.y,-point.z,norm.x,norm.y,-norm.z,both):[1,1,1]
    b.col.push(color[0]*r*gain,color[1]*g*gain,color[2]*bl*gain)
    p.copy(point).applyMatrix4(base);b.pos.push(p.x,p.y,p.z)
    n.copy(norm).transformDirection(base);b.nor.push(n.x,n.y,n.z)
    b.uv.push(uv[0],uv[1])
  }
  // geo を現在の座標系へ置く。art を渡すと印刷面のその範囲へUVを写す。
  function add(geo,matrix,k,{to='solid',art,lit=to!=='glow',both=false,gain=1,shade}={}){
    const b=store(to),start=b.pos.length/3,color=rgb(k)
    m.multiplyMatrices(at(),matrix??new T.Matrix4());m3.getNormalMatrix(m)
    const P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,q=V(),w=V()
    const rect=art&&regions[art]
    if(art&&!rect)throw Error('印刷面がありません '+art)
    for(let i=0;i<P.count;i++){
      q.fromBufferAttribute(P,i);const f=shade?gain*shade(q.x,q.y,q.z):gain
      q.applyMatrix4(m);w.fromBufferAttribute(N,i).applyMatrix3(m3).normalize()
      const uv=rect?[rect[0]+U.getX(i)*rect[2],rect[1]+(1-U.getY(i))*rect[3]]:[-1,-1]
      vertex(b,q,w,uv,color,lit,both,f)
    }
    if(geo.index)for(let i=0;i<geo.index.count;i++)b.ix.push(start+geo.index.getX(i))
    else for(let i=0;i<P.count;i++)b.ix.push(start+i)
  }
  const cache=new Map()
  const shared=(key,make)=>{if(!cache.has(key))cache.set(key,make());return cache.get(key)}
  const euler=new T.Euler(),quat=new T.Quaternion(),one=V(1,1,1)
  const pose=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(V(x,y,z),quat.setFromEuler(euler.set(rx,ry,rz,'YXZ')).clone(),V(sx,sy,sz))
  const box=(x,y,z,w,h,l,k,o={})=>add(shared('box',()=>new T.BoxGeometry(1,1,1)),pose(x,y,z,o.rx,o.ry,o.rz,w,h,l),k,o)
  const tube=(x,y,z,r,h,k,o={})=>{
    const seg=o.seg??(mobile?10:14),top=o.top??1,open=!!o.open
    add(shared(`tube ${seg} ${top} ${open}`,()=>new T.CylinderGeometry(top,1,1,seg,1,open)),pose(x,y,z,o.rx,o.ry,o.rz,r,h,o.rz2??r),k,o)
  }
  const ball=(x,y,z,rx,ry,rz,k,o={})=>{
    const seg=o.seg??(mobile?10:16)
    add(shared('ball '+seg,()=>new T.SphereGeometry(1,seg,Math.max(3,Math.round(seg*.6)))),pose(x,y,z,o.rx,o.ry,o.rz,rx,ry,rz),k,o)
  }
  const up=V(0,1,0)
  // 二点を結ぶ棒。脚、弦、吊り線、配管に使う。
  function rod(a,b,r,k,o={}){
    const A=V(...a),B=V(...b),dir=B.clone().sub(A),h=dir.length()
    const matrix=new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(up,dir.normalize()),V(r,h,r))
    const seg=o.seg??(r<.012?4:6),open=r<.03
    add(shared(`tube ${seg} ${o.top??1} ${open}`,()=>new T.CylinderGeometry(o.top??1,1,1,seg,1,open)),matrix,k,o)
  }
  // 瓦と煉瓦は枚数が多いので、見える面だけを持つ軽い形を使う。
  const tile=(x,y,z,rx,ry,rz,k,o={})=>add(shared('tile',()=>new T.ConeGeometry(1,1,mobile?5:7,1,true)),pose(x,y,z,o.rx,o.ry,o.rz,rx,ry,rz),k,o)
  const brick=(x,y,z,w,h,l,k,o={})=>add(shared('brick',()=>{const g=new T.BoxGeometry(1,1,1);g.setIndex([...g.index.array].filter((_,i)=>{const f=i/6|0;return f===2||f===4||(!mobile&&f<2)}));return g}),pose(x,y,z,o.rx,o.ry,o.rz,w,h,l),k,o)
  // 断面 [[半径,高さ],...] の回転体。
  const lathe=(points,x,y,z,k,o={})=>add(new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(Math.max(.0004,r),h)),o.seg??(mobile?14:22)),pose(x,y,z,o.rx,o.ry,o.rz,o.sx??1,1,o.sz??1),k,o)
  const plane=(x,y,z,w,h,k,o={})=>add(shared(`plane ${o.nx??1} ${o.ny??1}`,()=>new T.PlaneGeometry(1,1,o.nx??1,o.ny??1)),pose(x,y,z,o.rx,o.ry,o.rz,w,h,1),k,{both:true,...o})
  function plate(outline,depth,x,y,z,k,o={}){
    const s=new T.Shape(outline.map(([a,b])=>new T.Vector2(a,b)))
    for(const h of o.holes??[])s.holes.push(new T.Path(h.map(([a,b])=>new T.Vector2(a,b))))
    const g=depth?new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:8}):new T.ShapeGeometry(s)
    if(o.art){
      const [a,b,w,h]=o.frame,P=g.attributes.position,U=g.attributes.uv
      for(let i=0;i<P.count;i++)U.setXY(i,(P.getX(i)-a)/w,(P.getY(i)-b)/h)
    }
    add(g,pose(x,y,z,o.rx,o.ry,o.rz,o.sx??1,o.sy??1,1),k,o)
  }
  // 平面の折れ線に沿う壁。side は進行方向の右手を正とした面の向き。
  function wall(points,y0,y1,k,o={}){
    const {off=0,side=1,to='solid',art,from=0,until=1,rows=mobile?3:5,fade}=o
    const line=points.map((q,i)=>{
      const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)
      return {u:q[0]+z/l*off,d:q[1]-x/l*off,nx:side*z/l,nd:-side*x/l}
    })
    const len=[0]
    for(let i=1;i<line.length;i++)len.push(len[i-1]+Math.hypot(line[i].u-line[i-1].u,line[i].d-line[i-1].d))
    const total=len.at(-1),fine=[]
    // 照明の濃淡が段にならないよう長い辺を細分する。
    const stops=new Set([from*total,until*total])
    for(let i=0;i<len.length;i++){
      if(len[i]>from*total&&len[i]<until*total)stops.add(len[i])
      if(i){const cut=Math.ceil((len[i]-len[i-1])/(mobile?.7:.45));for(let j=1;j<cut;j++){const v=len[i-1]+(len[i]-len[i-1])*j/cut;if(v>from*total&&v<until*total)stops.add(v)}}
    }
    for(const s of [...stops].sort((a,b)=>a-b)){
      let i=1;while(i<len.length-1&&s>len[i])i++
      const t=(s-len[i-1])/(len[i]-len[i-1]),a=line[i-1],b=line[i],mix=q=>a[q]+(b[q]-a[q])*t
      fine.push({u:mix('u'),d:mix('d'),nx:mix('nx'),nd:mix('nd'),s:(s-from*total)/((until-from)*total)})
    }
    const b=store(to),start=b.pos.length/3,color=rgb(k),rect=art&&regions[art]
    if(art&&!rect)throw Error('印刷面がありません '+art)
    const lit=o.lit??to!=='glow'
    // 面の右端が印刷の右になる向き。side=1 では正面から見て進行方向が左になる。
    for(let j=0;j<=rows;j++)for(const f of fine){
      const v=j/rows,y=y0+(y1-y0)*v,s=(o.flip??side<0)?1-f.s:f.s
      const uv=rect?[rect[0]+s*rect[2],rect[1]+(1-v)*rect[3]]:[-1,-1]
      const ground=(o.gain??1)*(y<.25?.84+.64*y:1)*(fade?fade(f.s,v):1)
      vertex(b,V(f.u,y,-f.d),V(f.nx,0,-f.nd).normalize(),uv,color,lit,false,ground)
    }
    const w=fine.length
    for(let j=0;j<rows;j++)for(let i=0;i<w-1;i++){const a=start+j*w+i;b.ix.push(a,a+1,a+w+1,a,a+w+1,a+w)}
    return total
  }
  // 壁に沿い、上端の高さが変わる帯。list は [始端からの長さ,下端,上端] の並び。
  function skirt(points,off,list,k){
    const len=[0],b=store('solid'),start=b.pos.length/3,color=rgb(k)
    for(let i=1;i<points.length;i++)len.push(len[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
    for(const [s,y0,y1]of list){
      let i=1;while(i<len.length-1&&s>len[i])i++
      const t=(s-len[i-1])/(len[i]-len[i-1]),p=points[i-1],q=points[i],x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z)
      for(const y of [y0,y1])vertex(b,V(p[0]+x*t+z/l*off,y,-(p[1]+z*t-x/l*off)),V(z/l,0,x/l),[-1,-1],color,true,false,1)
    }
    for(let i=0;i<list.length-1;i++){const a=start+i*2;b.ix.push(a,a+2,a+3,a,a+3,a+1)}
  }
  // 両面と小口、上端を持つ間仕切り。
  function partition(points,y0,y1,thick,front,back=front,o={}){
    wall(points,y0,y1,front,{off:thick*.5,side:1,...o})
    wall(points,y0,y1,back,{off:-thick*.5,side:-1,...o})
    for(const end of [0,1]){
      const q=end?points.at(-1):points[0],r=end?points.at(-2):points[1],x=q[0]-r[0],z=q[1]-r[1],l=Math.hypot(x,z)
      const a=[q[0]+z/l*thick*.5,q[1]-x/l*thick*.5],b=[q[0]-z/l*thick*.5,q[1]+x/l*thick*.5]
      wall(end?[a,b]:[b,a],y0,y1,front,{side:-1})
    }
    band(points,-thick*.5,thick*.5,y1,front)
  }
  // 壁に沿う水平の帯。軒天、棚板、幅木の天端に使う。
  function band(points,inner,outer,y,k,o={}){
    const b=store(o.to??'solid'),start=b.pos.length/3,color=rgb(k),ny=o.down?-1:1
    points.forEach((q,i)=>{
      const a=points[Math.max(0,i-1)],c=points[Math.min(points.length-1,i+1)],x=c[0]-a[0],z=c[1]-a[1],l=Math.hypot(x,z)
      for(const off of [inner,outer])vertex(b,V(q[0]+z/l*off,y,-(q[1]-x/l*off)),V(0,ny,0),[-1,-1],color,(o.to??'solid')!=='glow',false,o.gain??1)
    })
    for(let i=0;i<points.length-1;i++){const a=start+i*2;b.ix.push(a,a+1,a+3,a,a+3,a+2)}
  }
  // 帯に厚みを付けた板。
  function slab(points,inner,outer,y0,y1,k,o={}){
    band(points,inner,outer,y1,k,o);band(points,inner,outer,y0,k,{...o,down:true})
    wall(points,y0,y1,k,{off:outer,side:1,rows:1,...o,art:undefined});wall(points,y0,y1,k,{off:inner,side:-1,rows:1,...o,art:undefined})
  }
  // 床。壁際の接地影は歩行判定と同じ形から計算する。
  function floor(){
    const step=mobile?.36:.22,U=Math.ceil(12.19/step),D=Math.ceil(25.85/step),b=store('carpet')
    const start=b.pos.length/3
    for(let j=0;j<=D;j++)for(let i=0;i<=U;i++){
      const u=.02+12.15*i/U,d=.02+25.84*j/D
      const near=Math.max(0,Math.min(1,clearance(u,d,.6)/.55))
      vertex(b,V(u,.012,-d),V(0,1,0),[u,d],[1,1,1],true,false,.66+.34*near*(2-near))
    }
    for(let j=0;j<D;j++)for(let i=0;i<U;i++){
      const u=12.15*(i+.5)/U,d=25.84*(j+.5)/D
      if(d<1.95&&u>3.5&&u<8.7)continue
      const a=start+j*(U+1)+i;b.ix.push(a,a+U+2,a+1,a,a+U+1,a+U+2)
    }
  }
  function group(u,y,d,yaw,fn,scale=1){
    stack.push(new T.Matrix4().multiplyMatrices(at(),pose(u,y,-d,0,yaw,0,scale,scale,scale)))
    fn();stack.pop()
  }
  function local(x,y,z,rx,ry,rz,fn,scale=1){
    const [a,b,c]=Array.isArray(scale)?scale:[scale,scale,scale]
    stack.push(new T.Matrix4().multiplyMatrices(at(),pose(x,y,z,rx,ry,rz,a,b,c)))
    fn();stack.pop()
  }
  function geometry(name){
    const b=batches[name],g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
    // 法線と色は整数へ詰める。色は発光面の余裕を残すため半分の値で持ち、描画時に戻す。
    const count=b.pos.length/3,nor=new Int8Array(count*4),col=new Uint16Array(count*4)
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      nor[i*4+j]=Math.round(b.nor[i*3+j]*127);col[i*4+j]=Math.min(65535,Math.round(b.col[i*3+j]*32767))
    }
    g.setAttribute('normal',new T.BufferAttribute(nor,4,true))
    g.setAttribute('color',new T.BufferAttribute(col,4,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    g.setIndex(new T.BufferAttribute(b.pos.length/3>65535?new Uint32Array(b.ix):new Uint16Array(b.ix),1))
    g.computeBoundingSphere()
    return g
  }
  // fn の中で作る不透明の部材を別の束へ入れる。動く人形に使う。
  function apart(name,fn){into=name;fn();into=null}
  function release(){for(const g of cache.values())g.dispose();cache.clear()}
  return {add,box,tube,ball,rod,tile,brick,lathe,plane,plate,wall,skirt,partition,band,slab,floor,group,local,pose,geometry,apart,release,batches}
}
