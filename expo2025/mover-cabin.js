// e Mover(イー・ムーバー)小型2扉・手動運転便(F8 series4-Mini Bus)の車内。
// 単位 m。+X 前、+Y 上、-Z 乗降側、路面 y=0。扉・外板・ガラス・車輪・運行は車体側が受け持つ。
// 数値は会期中の写真4枚と映像4場面から撮影位置を逆算して求めた値。根拠と誤差、推定箇所は 調査/返却/統合.md。
// 光源に依存しない材質なので、親のシーンの照明の有無で見え方は変わらない。

const FLOOR=.310,STEP=.560,DECK=.740,CAB_STEP=.605,CAB=.890
const HEAD=2.12                       // 乗降口の見える上端
const WALL=.975,REAR_WALL=.92,CEIL=2.50
const SEAT_W=.41
const POLE=.0195,RAIL=.0165
const COLOR={
  orange:0xe2572b,clamp:0xc9cbca,wall:0xcfcdc7,panel:0xc3c0b8,lining:0xd9d8d3,ceiling:0xe6e7e5,
  silver:0xb9bdbf,alu:0xc3c5c4,black:0x1a1b1d,rubber:0x232426,dark:0x47494d,shell:0x8f9094,shellDark:0x7f8084,
  handle:0x4b4c50,pedestal:0x3b3c40,yellow:0xcfa92c,navy:0x1c2338,cream:0xdedbd0,white:0xeeeeea,red:0xc9302c,
  strap:0x7a5843,screen:0x0b0d10,guard:0xe0a92e
}

// ---- 共有資源。同じ T なら何台・何度作っても形状と材質は1組だけ ----
const cache=new WeakMap()

export function buildCabin({T,light,layout}){
  let kit=cache.get(T)
  if(!kit){kit=makeKit(T,layout);cache.set(T,kit)}
  const group=new T.Group()
  group.name='車内'
  for(const {name,geometry,material} of kit.meshes){
    const mesh=new T.Mesh(geometry,material)
    mesh.name='車内/'+name;mesh.matrixAutoUpdate=false
    group.add(mesh)
  }
  const net=new T.LineSegments(kit.net,kit.mats.net)
  net.name='車内/網袋';net.matrixAutoUpdate=false
  group.add(net)
  group.userData.parts=kit.parts
  group.userData.windows=WINDOWS

  let night=nightOf(light)
  kit.setNight(night)
  const state={front:0,middle:0,speed:0,station:null}
  // 扉は車体側の部品なので、車内側は状態を受け取るだけで部品を動かさない。
  // night(0 昼〜1 夜)は任意。渡されたときだけ照明を切り替える。
  function update(next={}){
    for(const key in state)if(next[key]!==undefined)state[key]=next[key]
    const n=next.night===undefined?night:nightOf(next.night)
    if(n!==night){night=n;kit.setNight(n)}
  }
  return {group,update,eye:[...VIEWS.通路.eye],target:[...VIEWS.通路.target],
    views:VIEWS,windows:WINDOWS,state,notice:kit.notice}
}

// light の型は接続仕様に書かれていないため、昼夜と読める値だけを使い、それ以外は昼とみなす。
function nightOf(value){
  if(value===true||value==='night')return 1
  if(typeof value==='number'&&isFinite(value))return Math.min(1,Math.max(0,value))
  if(value&&typeof value==='object'&&!value.isObject3D&&value.night!==undefined)return nightOf(value.night)
  return 0
}

// 車体に固定した比較用の視点。fov は縦方向(度)。photo は実写と同じ画角。
export const VIEWS={
  出入口:{eye:[1.50,1.62,-1.75],target:[1.25,1.05,.55],fov:62},
  中扉から前:{eye:[-.90,1.60,-.62],target:[1.60,1.10,.12],fov:62},
  通路:{eye:[-1.10,1.62,-.13],target:[2.20,1.32,-.04],fov:60},
  着座左1人席:{eye:[.12,1.43,-.70],target:[2.40,1.22,-.10],fov:62},
  着座右2列目窓側:{eye:[-.80,1.43,.72],target:[.90,1.40,.62],fov:62},
  着座右車窓:{eye:[-.05,1.43,.60],target:[.12,1.50,1.60],fov:62},
  後方から前:{eye:[-2.38,1.78,-.02],target:[1.90,1.10,-.02],fov:60},
  前方から後ろ:{eye:[1.35,1.62,-.04],target:[-2.70,1.18,-.02],fov:60},
  車外右の窓越し:{eye:[.10,1.62,3.10],target:[-.05,1.45,0],fov:50},
  車外左の扉越し:{eye:[1.90,1.60,-3.10],target:[1.10,1.20,0],fov:50}
}

// 車内側の窓の見え掛かり。車体側の外板の開口と照合するための一覧。
export const WINDOWS=[
  {name:'右1',side:1,x:[.78,1.90],lower:[1.273,1.884],upper:[1.922,2.262]},
  {name:'右2',side:1,x:[-.461,.623],lower:[1.273,1.884],upper:[1.922,2.262]},
  {name:'右非常口',side:1,x:[-1.245,-.707],lower:[1.275,1.800]},
  {name:'右3',side:1,x:[-2.365,-1.730],lower:[1.380,1.885],upper:[1.930,2.262]},
  {name:'右後端',side:1,x:[-3.170,-2.560],lower:[1.880,2.262]},
  {name:'右運転席',side:1,x:[2.360,3.120],lower:[1.240,2.200],guess:true},
  {name:'左前',side:-1,x:[2.260,3.120],lower:[1.240,2.300]},
  {name:'左中',side:-1,x:[-.300,.815],lower:[1.270,1.770]},
  {name:'左3',side:-1,x:[-2.365,-1.580],lower:[1.410,1.885],upper:[1.930,2.262]},
  {name:'左後端',side:-1,x:[-3.170,-2.560],lower:[1.880,2.262]}
]

function makeKit(T,layout){
  const buckets={},parts=[]
  const tint=new T.Color(),v=new T.Vector3()

  // ---- 部品の登録。材質ごとに1つの形状へまとめ、部品名と範囲を検査用に残す ----
  function put(key,g,color=0xffffff,part='',flat){
    const b=buckets[key]??={pos:[],nor:[],uv:[],col:[],idx:[]}
    const {position,normal,uv}=g.attributes
    const base=b.pos.length/3,start=b.idx.length
    const min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9]
    tint.set(color)
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i)
      b.pos.push(v.x,v.y,v.z)
      for(let k=0;k<3;k++){const c=[v.x,v.y,v.z][k];if(c<min[k])min[k]=c;if(c>max[k])max[k]=c}
      const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i)
      b.nor.push(nx,ny,nz)
      b.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0)
      const s=flat??shade(key,v,nx,ny,nz)
      b.col.push(tint.r*s,tint.g*s,tint.b*s)
    }
    if(g.index)for(let i=0;i<g.index.count;i++)b.idx.push(base+g.index.getX(i))
    else for(let i=0;i<position.count;i++)b.idx.push(base+i)
    parts.push({name:part,mesh:key,start,count:b.idx.length-start,min,max})
    g.dispose()
  }
  // 窓側と天井からの光、床際の暗さを頂点色へ焼き込む。
  function shade(key,p,nx,ny,nz){
    const low=Math.min(1,Math.max(0,(p.y-FLOOR)/1.0)),occl=.66+.34*low*(2-low)
    if(key==='gloss'||key==='satin'||key==='chrome')return .55+.45*occl
    const side=nz*-Math.sign(p.z||1)       // 室内を向く側壁は反対側の窓から光を受ける
    return occl*(.80+(ny>0?.17*ny:.24*ny)+.05*Math.max(0,side)+.04*nx)
  }

  // ---- 形の道具 ----
  function box(key,color,part,x0,x1,y0,y1,z0,z1,flat){
    const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0)
    g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
    // 模様つきの材質は実寸の座標で貼る
    if(key!=='matte'&&key!=='satin'){
      const {position:p,normal:n,uv}=g.attributes
      for(let i=0;i<p.count;i++)Math.abs(n.getY(i))>.5?uv.setXY(i,p.getX(i),p.getZ(i)):
        Math.abs(n.getX(i))>.5?uv.setXY(i,p.getZ(i),p.getY(i)):uv.setXY(i,p.getX(i),p.getY(i))
    }
    put(key,g,color,part,flat)
  }
  function rounded(x0,y0,x1,y1,r){
    const s=new T.Shape();r=Math.min(r,(x1-x0)/2,(y1-y0)/2)
    s.moveTo(x0+r,y0);s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r)
    s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1)
    s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r)
    s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0)
    return s
  }
  function extrude(shape,depth,bevel=0,seg=4){
    return new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,
      bevelOffset:-bevel,bevelSegments:2,curveSegments:seg}).translate(0,0,bevel)
  }
  // 角を丸めた箱。axis の向きに押し出す。
  function rbox(key,color,part,x0,x1,y0,y1,z0,z1,r,axis='z',bevel=.008){
    let g
    if(axis==='z')g=extrude(rounded(x0,y0,x1,y1,r),z1-z0,bevel).translate(0,0,z0)
    else if(axis==='x')g=extrude(rounded(-z1,y0,-z0,y1,r),x1-x0,bevel).rotateY(Math.PI/2).translate(x0,0,0)
    else g=extrude(rounded(x0,-z1,x1,-z0,r),y1-y0,bevel).rotateX(-Math.PI/2).translate(0,y0,0)
    put(key,g,color,part)
  }
  // 水平面。points は [x,z]。
  function floorPoly(key,color,part,y,points,flat){
    const s=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    put(key,new T.ShapeGeometry(s).rotateX(-Math.PI/2).translate(0,y,0),color,part,flat)
  }
  // 4点の板。見える側から反時計回り。
  function quad(key,color,part,a,b,c,d,flat){
    const g=new T.BufferGeometry()
    const p=[a,b,c,d].map(q=>new T.Vector3(...q))
    const n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize()
    const w=p[0].distanceTo(p[1]),h=p[0].distanceTo(p[3])
    g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(q=>[q.x,q.y,q.z]),3))
    g.setAttribute('normal',new T.Float32BufferAttribute([n,n,n,n].flatMap(q=>[q.x,q.y,q.z]),3))
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,w,0,w,h,0,h],2))
    g.setIndex([0,1,2,0,2,3])
    put(key,g,color,part,flat)
  }
  // 曲がり角を丸めた棒。直線部は1区間で済ませ、曲がりだけを分割する。
  function tube(color,part,points,r=POLE,bend=.07,key='gloss',sides=10){
    const P=points.map(q=>new T.Vector3(...q)),path=[]
    P.forEach((p,i)=>{
      if(i===0||i===P.length-1){path.push(p);return}
      const u=P[i-1].clone().sub(p),w=P[i+1].clone().sub(p)
      const m=Math.min(bend,u.length()*.48,w.length()*.48)
      const a=p.clone().addScaledVector(u.normalize(),m),b=p.clone().addScaledVector(w.normalize(),m)
      for(let k=0;k<=5;k++){
        const t=k/5
        path.push(a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(p,2*t*(1-t)).addScaledVector(b,t*t))
      }
    })
    const pos=[],nor=[],uv=[],idx=[],dir=new T.Vector3(),old=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3()
    path.forEach((p,i)=>{
      dir.copy(path[Math.min(i+1,path.length-1)]).sub(path[Math.max(i-1,0)]).normalize()
      if(i===0)n.set(Math.abs(dir.y)>.9?1:0,Math.abs(dir.y)>.9?0:1,0)
      n.addScaledVector(dir,-n.dot(dir)).normalize();b.crossVectors(dir,n)
      for(let k=0;k<=sides;k++){
        const t=k/sides*Math.PI*2,c=Math.cos(t),s=Math.sin(t)
        const x=n.x*c+b.x*s,y=n.y*c+b.y*s,z=n.z*c+b.z*s
        pos.push(p.x+x*r,p.y+y*r,p.z+z*r);nor.push(x,y,z);uv.push(k/sides,i)
        if(i&&k){const q=i*(sides+1)+k,o=q-sides-1;idx.push(o-1,q,q-1,o-1,o,q)}
      }
      old.copy(dir)
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    put(key,g,color,part)
  }
  function disc(key,color,part,center,r,depth,axis,sides=20,flat){
    const g=new T.CylinderGeometry(r,r,depth,sides)
    if(axis==='x')g.rotateZ(Math.PI/2);if(axis==='z')g.rotateX(Math.PI/2)
    put(key,g.translate(...center),color,part,flat)
  }
  const clamp=(part,x,y,z,sx=.055,sy=.05,sz=.055)=>
    rbox('satin',COLOR.clamp,part,x-sx/2,x+sx/2,y-sy/2,y+sy/2,z-sz/2,z+sz/2,.014,'z',.005)

  // ================= 床と段差 =================
  floorPoly('speckle',0xffffff,'低床',FLOOR,[
    [2.030,-WALL],[2.030,WALL],[-1.885,WALL],[-1.885,.030],[-1.370,.030],[-1.370,-.250],[-1.480,-.330],[-1.580,-.330],[-1.580,-WALL]])
  // 乗降口の黄色い床。中扉側は通路まで広がらない。
  const paintY=FLOOR+.0015
  floorPoly('grain',COLOR.yellow,'前扉の黄色い床',paintY,[[.812,-WALL],[.812,-.345],[.812,.135],[2.024,.300],[2.024,-WALL]])
  floorPoly('grain',COLOR.yellow,'中扉の黄色い床',paintY,[[-1.574,-WALL],[-1.574,-.560],[-.400,-.560],[-.400,-WALL]])
  // 前扉のスロープ板を納める枠
  const hy0=FLOOR+.0005,hy1=FLOOR+.004
  box('satin',COLOR.alu,'スロープ板の枠',1.019,2.020,hy0,hy1,-.165,-.118)
  box('satin',COLOR.alu,'スロープ板の枠',1.019,1.066,hy0,hy1,-.940,-.165)
  box('satin',COLOR.alu,'スロープ板の枠',1.973,2.020,hy0,hy1,-.940,-.165)
  // 車いすの床固定金具
  for(const [x,z] of [[1.883,.382],[.633,.135]]){
    box('chrome',0xffffff,'車いす固定金具',x-.045,x+.045,FLOOR,FLOOR+.003,z-.035,z+.035)
    box('matte',COLOR.black,'車いす固定金具',x-.025,x+.025,FLOOR+.003,FLOOR+.0045,z-.016,z+.016)
  }
  // 後部へ上がる1段目(角を落とした踏面)と2段目
  const s1=[[-1.370,.030],[-1.370,-.250],[-1.480,-.330],[-1.676,-.330]]
  floorPoly('speckle',0xffffff,'後部の1段目',STEP,[[-1.676,.030],[-1.370,.030],[-1.370,-.250],[-1.480,-.330],[-1.676,-.330]])
  for(let i=0;i<3;i++){
    const [a,b]=[s1[i+1],s1[i]]
    quad('speckle',0xffffff,'後部の1段目',[a[0],FLOOR,a[1]],[b[0],FLOOR,b[1]],[b[0],STEP,b[1]],[a[0],STEP,a[1]])
  }
  quad('speckle',0xffffff,'後部の1段目',[-1.676,FLOOR,.030],[-1.676,STEP,.030],[-1.370,STEP,.030],[-1.370,FLOOR,.030])
  quad('speckle',0xffffff,'後部の2段目',[-1.676,STEP,-.330],[-1.676,STEP,.030],[-1.676,DECK,.030],[-1.676,DECK,-.330])
  floorPoly('speckle',0xffffff,'後部の床',DECK,[[-2.140,-REAR_WALL],[-2.140,REAR_WALL],[-1.885,REAR_WALL],[-1.885,.030],[-1.676,.030],[-1.676,-.330],[-1.600,-.330],[-1.600,-REAR_WALL]])
  quad('speckle',0xffffff,'右3列目の後ろの段',[-1.885,FLOOR,.030],[-1.885,FLOOR,WALL],[-1.885,DECK,WALL],[-1.885,DECK,.030])
  quad('speckle',0xffffff,'右3列目の後ろの段',[-1.885,FLOOR,.030],[-1.885,DECK,.030],[-1.676,DECK,.030],[-1.676,FLOOR,.030])
  // 滑り止めの縁
  const nose=(part,a,b,y)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l*.045,nz=-dx/l*.045
    quad('matte',COLOR.alu,part,[a[0],y+.002,a[1]],[b[0],y+.002,b[1]],[b[0]-nx,y+.002,b[1]-nz],[a[0]-nx,y+.002,a[1]-nz])
    quad('matte',COLOR.yellow,part,[a[0]-nx*.35,y+.003,a[1]-nz*.35],[b[0]-nx*.35,y+.003,b[1]-nz*.35],[b[0]-nx*.75,y+.003,b[1]-nz*.75],[a[0]-nx*.75,y+.003,a[1]-nz*.75])
    quad('matte',COLOR.alu,part,[a[0]+nx*.02,y-.028,a[1]+nz*.02],[b[0]+nx*.02,y-.028,b[1]+nz*.02],[b[0]+nx*.02,y+.002,b[1]+nz*.02],[a[0]+nx*.02,y+.002,a[1]+nz*.02])
  }
  nose('1段目の縁',[-1.370,-.250],[-1.370,.030],STEP)
  nose('1段目の縁',[-1.480,-.330],[-1.370,-.250],STEP)
  nose('2段目の縁',[-1.676,-.330],[-1.676,.030],DECK)
  // 中扉の後ろの腰壁
  box('speckle',0xffffff,'中扉後ろの腰壁',-1.600,-1.580,FLOOR,DECK,-WALL,-.330)
  box('satin',COLOR.alu,'中扉後ろの腰壁の縁',-1.612,-1.572,DECK,DECK+.014,-WALL,-.322)

  // ================= 前方の床と運転席まわり =================
  floorPoly('speckle',0xffffff,'運転席通路の床',CAB_STEP,[[2.030,-.540],[2.030,.262],[2.110,.290],[2.820,.290],[2.820,-.270],[2.270,-.270],[2.120,-.552]])
  quad('speckle',0xffffff,'運転席通路の蹴込み',[2.030,FLOOR,-.540],[2.030,FLOOR,.262],[2.030,CAB_STEP,.262],[2.030,CAB_STEP,-.540])
  quad('satin',COLOR.alu,'運転席通路の縁',[2.026,CAB_STEP-.030,-.545],[2.026,CAB_STEP-.030,.262],[2.026,CAB_STEP+.003,.262],[2.026,CAB_STEP+.003,-.545])
  quad('satin',COLOR.alu,'運転席通路の縁',[2.026,CAB_STEP+.003,-.545],[2.026,CAB_STEP+.003,.262],[2.062,CAB_STEP+.003,.262],[2.062,CAB_STEP+.003,-.545])
  quad('speckle',0xffffff,'運転席通路の2段目',[2.820,CAB_STEP,-.270],[2.820,CAB_STEP,.290],[2.820,.760,.290],[2.820,.760,-.270])
  floorPoly('speckle',0xffffff,'運転席の足元',.760,[[2.820,-.270],[2.820,WALL],[3.180,WALL],[3.180,-.270]])
  // 左前輪の上の台。通路側は斜めに落とす。
  const L=[[2.130,-WALL],[2.120,-.552],[2.270,-.270],[3.180,-.270],[3.180,-WALL]]
  floorPoly('speckle',0xffffff,'左前の台',CAB,L)
  for(let i=0;i<3;i++){
    const [a,b]=[L[i],L[i+1]]
    quad('speckle',0xffffff,'左前の台',[a[0],FLOOR,a[1]],[b[0],FLOOR,b[1]],[b[0],CAB,b[1]],[a[0],CAB,a[1]])
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),ox=-dz/l*.004,oz=dx/l*.004
    quad('satin',COLOR.alu,'左前の台の縁',[a[0]+ox,CAB-.022,a[1]+oz],[b[0]+ox,CAB-.022,b[1]+oz],[b[0]+ox,CAB+.004,b[1]+oz],[a[0]+ox,CAB+.004,a[1]+oz])
  }
  // 運転席の台。通路側の縁はアルミ見切り。
  box('speckle',0xffffff,'運転席の台',2.045,2.820,FLOOR,CAB,.290,WALL)
  box('satin',COLOR.alu,'運転席の台の縁',2.040,2.820,CAB-.020,CAB+.004,.280,.296)
  // 左前輪上の白灰の箱2個、銘板、赤い押しボタン
  rbox('satin',COLOR.cream,'左前の箱',2.290,2.760,CAB,1.178,-.860,-.420,.045,'y',.02)
  rbox('satin',COLOR.cream,'左前の箱',2.280,2.700,CAB,1.090,-.965,-.700,.045,'y',.02)
  box('matte',COLOR.white,'銘板(文字は未再現)',2.119,2.123,.735,.862,-.850,-.700)
  rbox('satin',COLOR.white,'左前の押しボタン',2.095,2.124,.665,.735,-.935,-.855,.008,'x',.004)
  disc('satin',COLOR.red,'左前の押しボタン',[2.088,.701,-.898],.018,.020,'x')
  // クローム(めっき)の柵柱
  const chrome=(x,z,top)=>{tube(0xffffff,'運転席通路の柱',[[x,CAB_STEP,z],[x,top,z]],.0155,0,'chrome');disc('chrome',0xffffff,'運転席通路の柱',[x,CAB_STEP+.008,z],.034,.016,'y');disc('chrome',0xffffff,'運転席通路の柱',[x,top,z],.021,.05,'y')}
  chrome(2.100,-.250,1.095);chrome(2.090,.190,1.100);chrome(2.130,.160,1.068)
  box('chrome',0xffffff,'運転席通路の柱の金具',2.095,2.150,.800,.870,.200,.288)
  box('chrome',0xffffff,'運転席通路の柱の金具',2.108,2.200,.800,.860,-.300,-.262)

  // ダッシュボード(計器台)
  const dash=new T.Shape([[2.985,.760],[3.200,.760],[3.200,1.385],[3.090,1.385],[3.005,1.345],[2.985,1.300]].map(p=>new T.Vector2(...p)))
  put('satin',extrude(dash,WALL*2-.03,0).translate(0,0,-WALL+.015),COLOR.cream,'ダッシュボード')
  rbox('satin',COLOR.dark,'左の物入れ',2.972,2.990,1.176,1.319,-.815,-.165,.05,'x',.004)
  const con=new T.Shape([[2.735,.760],[3.050,.760],[3.050,1.420],[2.860,1.420],[2.735,1.335]].map(p=>new T.Vector2(...p)))
  put('satin',extrude(con,.295,.012).translate(0,0,-.018),COLOR.cream,'中央の計器台')
  rbox('satin',COLOR.black,'計器台の物入れ',2.725,2.737,.941,1.119,.008,.221,.018,'x',.003)
  box('matte',COLOR.black,'空調の表示器',2.728,2.738,1.188,1.250,.050,.200)
  box('glow',0xff3b2a,'空調の表示器の数字',2.7265,2.728,1.205,1.236,.112,.150,1)
  for(const [z,c] of [[.150,0x3ddc6a],[.180,0x3ddc6a],[.210,0xd8dbd6]])disc('glow',c,'計器台の押しボタン灯',[2.729,1.288,z],.011,.010,'x',12,1)
  const monitor=(part,x,y0,y1,z0,z1,tilt)=>{
    const g=extrude(rounded(-z1,y0-(y0+y1)/2,-z0,y1-(y0+y1)/2,.012),.030,.005).rotateY(Math.PI/2).rotateZ(-tilt).translate(x,(y0+y1)/2,0)
    put('satin',g,COLOR.rubber,part)
    const s=extrude(rounded(-z1+.016,y0-(y0+y1)/2+.016,-z0-.016,y1-(y0+y1)/2-.016,.004),.002).rotateY(Math.PI/2).translate(-.003,0,0).rotateZ(-tilt).translate(x,(y0+y1)/2,0)
    put('matte',s,0x2a343c,part,1)
  }
  monitor('計器台の大画面',2.735,1.328,1.485,-.040,.288,.32)
  monitor('計器台の左画面',2.945,1.489,1.585,-.063,.092,.15)
  monitor('計器台の右画面',2.945,1.506,1.628,.109,.288,.15)
  tube(COLOR.black,'計器台の画面の支え',[[2.985,1.38,.02],[2.965,1.50,.02]],.012,0,'satin')
  tube(COLOR.black,'計器台の画面の支え',[[2.985,1.38,.20],[2.965,1.52,.20]],.012,0,'satin')
  // ハンドルと運転席
  const wheel=new T.TorusGeometry(.205,.0145,8,36).rotateY(Math.PI/2).rotateZ(.62).translate(2.720,1.330,.585)
  put('satin',wheel,COLOR.black,'ハンドル')
  disc('satin',COLOR.black,'ハンドル',[2.745,1.318,.585],.055,.05,'x')
  for(const z of [-.12,.12])tube(COLOR.black,'ハンドル',[[2.735,1.325,.585],[2.72+Math.abs(z)*.1,1.33-.02,.585+z*1.6]],.011,0,'satin')
  tube(COLOR.black,'ハンドル',[[2.750,1.315,.585],[2.640,1.170,.585]],.012,0,'satin')
  tube(COLOR.black,'ハンドルの軸',[[2.750,1.310,.585],[3.000,1.020,.585]],.045,0,'satin')
  rbox('satin',COLOR.rubber,'運転席',2.200,2.440,CAB,1.060,.400,.770,.05,'y',.02)
  rbox('matte',0x2b2d31,'運転席',2.130,2.560,1.060,1.190,.345,.825,.09,'y',.035)
  {
    const s=rounded(-.235,0,.235,.700,.10)
    put('matte',extrude(s,.110,.035).rotateY(Math.PI/2).rotateZ(.17).translate(2.150,1.150,.585),0x2b2d31,'運転席')
    put('matte',extrude(rounded(-.135,0,.135,.190,.06),.085,.028).rotateY(Math.PI/2).rotateZ(.17).translate(2.030,1.850,.585),0x2b2d31,'運転席')
  }

  // ================= 運転席の後ろの仕切り =================
  const px=1.950
  box('speckle',0xffffff,'仕切りの下部',px-.010,px+.030,FLOOR,.945,.290,WALL)
  put('satin',extrude(rounded(-WALL,.945,-.395,1.217,.012),.022,.004).rotateY(Math.PI/2).translate(px-.018,0,0),COLOR.panel,'仕切りのベージュ板')
  // 縦型の大画面
  rbox('satin',COLOR.lining,'縦型画面の枠',1.868,1.935,1.325,2.170,.374,.962,.055,'x',.012)
  rbox('matte',COLOR.screen,'縦型画面',1.8630,1.8690,1.362,2.135,.432,.905,.022,'x',.002)
  tube(COLOR.orange,'仕切りの横棒',[[1.900,2.215,.330],[1.900,2.215,WALL-.01]],RAIL)
  tube(COLOR.orange,'仕切りの横棒',[[1.900,1.244,.330],[1.900,1.244,WALL-.01]],RAIL)
  for(const z of [.530,.840]){
    tube(COLOR.orange,'縦型画面の支え',[[1.900,1.244,z],[1.900,1.330,z]],RAIL)
    tube(COLOR.orange,'縦型画面の支え',[[1.900,2.165,z],[1.900,2.215,z]],RAIL)
  }
  rbox('satin',COLOR.silver,'仕切り上の箱',1.910,2.050,2.300,2.440,.430,.740,.010,'x',.004)
  // 仕切りの柱。下は曲がって腰板の金具に留まり、上は天井へ曲がる。
  tube(COLOR.orange,'仕切りの柱',[[px,.950,.298],[px-.005,1.230,.332],[1.930,2.200,.332],[1.900,2.440,.330]],POLE,.12)
  rbox('satin',COLOR.clamp,'仕切りの柱の金具',px-.028,px+.012,.815,.985,.272,.324,.018,'x',.005)
  tube(COLOR.orange,'仕切りの柱の取っ手',[[px,1.815,.320],[px-.005,1.815,.232],[px-.005,1.250,.232],[px,1.250,.320]],RAIL,.055)
  clamp('仕切りの柱の留め具',px-.005,1.815,.315,.05,.05,.06);clamp('仕切りの柱の留め具',px-.005,1.285,.315,.05,.05,.06)
  clamp('仕切りの柱の留め具',1.930,1.236,.340,.075,.052,.06);clamp('仕切りの柱の留め具',1.920,2.205,.338,.06,.052,.06)
  rbox('satin',COLOR.silver,'非常ブレーキの箱',1.885,1.925,2.015,2.140,.236,.322,.014,'x',.005)
  rbox('satin',COLOR.white,'非常ブレーキの箱',1.885,1.925,1.838,2.015,.236,.322,.014,'x',.005)
  sign('brake',1.8835,1.925,.279,.080,.150,'-x','非常ブレーキの箱')
  // 白い網袋(仕切りの下部)
  const netPos=[]
  for(let i=0;i<=9;i++){
    const z=.330+i*.050,sag=y=>.012*Math.sin(Math.PI*(i/9))
    for(let k=0;k<6;k++){
      const y=.560+k*.047,z2=Math.min(.78,Math.max(.33,z+(k%2?-.025:.025))),z1=Math.min(.78,Math.max(.33,z+(k%2?.025:-.025)))
      netPos.push(1.936-sag(),y,z1,1.936-sag(),y+.047,z2)
      if(i<9)netPos.push(1.936-sag(),y,z1,1.936-sag(),y+.047,Math.min(.78,z1+.050-(z2-z1)*0))
    }
  }

  // ================= 左前の柱(前扉の前) =================
  const fx=2.180,fz=-.876
  tube(COLOR.orange,'前扉前の柱',[[fx,CAB,fz],[fx,2.260,fz]],POLE)
  box('satin',COLOR.orange,'前扉前の柱の台座',fx-.045,fx+.045,CAB+.003,CAB+.009,fz-.045,fz+.045)
  tube(COLOR.orange,'前扉前の低い柵',[[fx,1.099,fz],[fx,1.099,-.612],[fx,CAB,-.612]],RAIL,.09)
  box('satin',COLOR.orange,'前扉前の低い柵の台座',fx-.04,fx+.04,CAB+.003,CAB+.009,-.652,-.572)
  tube(COLOR.orange,'前扉前の柱の取っ手',[[fx,1.656,fz],[fx,1.656,-.765],[fx,2.180,-.765],[fx,2.180,fz]],RAIL,.075)
  tube(COLOR.orange,'前扉前の柱の横枝',[[fx,1.531,fz],[fx,1.531,-WALL]],RAIL)
  clamp('前扉前の柱の留め具',fx,1.656,fz+.022,.05,.05,.075);clamp('前扉前の柱の留め具',fx,1.531,fz-.018,.05,.05,.07);clamp('前扉前の柱の留め具',fx,1.099,fz+.02,.05,.05,.07)

  // ================= 左側:前扉と中扉の間 =================
  // 前扉直後の濃紺の仕切り箱(用途の表示は見つかっていない)
  rbox('matte',COLOR.navy,'濃紺の箱',.800,.945,FLOOR,1.528,-.925,-.545,.035,'x',.018)
  // 中扉前の機器箱
  const bx=-.345
  rbox('satin',COLOR.panel,'中扉前の機器箱',bx,-.115,FLOOR,1.060,-.955,-.507,.022,'x',.010)
  for(const [y0,y1] of [[.690,1.024],[.345,.665]]){
    rbox('satin',COLOR.panel,'機器箱の点検扉',bx-.006,bx+.004,y0,y1,-.792,-.540,.008,'x',.002)
    for(const y of [y1-.075,y0+.085]){
      rbox('chrome',0xffffff,'機器箱の錠',bx-.024,bx-.004,y-.014,y+.014,-.815,-.722,.006,'x',.003)
      rbox('satin',COLOR.rubber,'機器箱の錠',bx-.030,bx-.020,y-.010,y+.010,-.770,-.720,.004,'x',.002)
    }
  }
  disc('satin',COLOR.black,'機器箱の鍵穴',[bx-.004,.985,-.915],.026,.014,'x')
  disc('chrome',0xffffff,'機器箱の鍵穴',[bx-.012,.985,-.915],.010,.006,'x')
  rbox('satin',COLOR.lining,'機器箱の棒受け',bx-.004,bx+.018,1.060,1.112,-.895,-.570,.004,'x',.002)
  const lx=-.365
  tube(COLOR.orange,'機器箱の窓側の柱',[[lx,FLOOR,-.862],[lx,1.690,-.862],[lx,1.690,-WALL+.005]],POLE,.11)
  tube(COLOR.orange,'機器箱の上の棒',[[lx,1.186,-.862],[lx-.012,1.186,-.600],[lx,1.207,-.480]],RAIL,.10)
  tube(COLOR.orange,'機器箱の下の棒',[[lx,1.121,-WALL+.005],[lx,1.121,-.480]],RAIL)
  clamp('機器箱の柱の留め具',lx,1.186,-.838,.05,.05,.085);clamp('機器箱の柱の留め具',lx,1.207,-.486,.05,.05,.06)
  clamp('機器箱の柱の留め具',lx,1.121,-.500,.05,.05,.09);disc('satin',COLOR.clamp,'機器箱の柱の留め具',[lx,1.121,-WALL+.012],.032,.024,'z')
  // 通路側の柱2本と前扉後ろの柱。上は内側へ曲がり、天井の照明列へ留まる。
  const ceilingEnd=(z)=>[2.445,Math.sign(z)*.335]
  tube(COLOR.orange,'機器箱の通路側の柱',[[lx,FLOOR,-.480],[lx,2.010,-.480],[lx+.01,2.200,-.345],[lx+.01,...ceilingEnd(-1)]],POLE,.10)
  tube(COLOR.orange,'左1人席の肩の柱',[[-.080,1.300,-.426],[-.080,1.330,-.440],[-.080,2.010,-.470],[-.075,2.200,-.345],[-.075,...ceilingEnd(-1)]],POLE,.10)
  sleeve('左1人席の肩の柱の受け',-.080,1.304,-.426)
  tube(COLOR.orange,'前扉後ろの柱',[[.770,FLOOR,-.500],[.770,1.980,-.500],[.800,2.150,-.420],[.930,2.440,-.335]],POLE,.12)
  tube(COLOR.orange,'前扉後ろの柱の取っ手',[[.770,1.925,-.495],[.775,1.925,-.420],[.775,1.392,-.420],[.770,1.392,-.495]],RAIL,.055)
  clamp('前扉後ろの柱の留め具',.770,1.392,-.480,.05,.05,.07);clamp('前扉後ろの柱の留め具',.770,1.900,-.480,.05,.05,.07)
  tube(COLOR.orange,'左の天井握り棒',[[lx+.004,2.100,-.416],[.790,2.135,-.430]],RAIL)
  for(const x of [lx+.004,-.078,.790])clamp('左の天井握り棒の留め具',x,2.105+(x+.36)*.028,-.420,.06,.055,.055)

  // ================= 右側の柱と天井握り棒 =================
  tube(COLOR.orange,'右1列目の窓側の柱',[[.465,FLOOR,.505],[.465,2.090,.505],[.465,2.230,.465],[.465,...ceilingEnd(1)]],POLE,.10)
  tube(COLOR.orange,'右1列目の肩の柱',[[-.226,1.262,.114],[-.226,2.050,.114],[-.226,2.170,.180],[-.226,2.445,.335]],POLE,.10)
  sleeve('右1列目の肩の柱の受け',-.226,1.264,.114)
  tube(COLOR.orange,'右1列目前の短い棒',[[.465,1.110,.505],[.465,1.110,WALL-.005]],RAIL)
  clamp('右の柱の留め具',.465,1.110,.520,.05,.05,.07);disc('satin',COLOR.clamp,'右の柱の留め具',[.465,1.110,WALL-.012],.032,.024,'z')
  tube(COLOR.orange,'右の天井握り棒',[[1.900,2.215,.450],[.465,2.205,.470],[.100,2.170,.300],[-.226,2.120,.150],[-1.780,2.170,.150],[-1.950,2.183,.360]],RAIL,.10)
  clamp('右の天井握り棒の留め具',1.895,2.215,.450,.055,.055,.07);clamp('右の天井握り棒の留め具',.465,2.205,.480,.06,.06,.055)
  clamp('右の天井握り棒の留め具',-.226,2.122,.150,.06,.055,.06);clamp('右の天井握り棒の留め具',-1.945,2.183,.366,.055,.055,.05)
  // 右の窓下の横棒(車いす区画)
  tube(COLOR.orange,'車いす区画の窓下の棒',[[1.860,1.090,WALL-.005],[1.860,1.090,.905],[.560,1.090,.905],[.560,1.090,WALL-.005]],RAIL,.05)
  // 右3列目の後ろの柱と横棒
  tube(COLOR.orange,'右3列目の後ろの柱',[[-1.950,DECK,.370],[-1.950,2.120,.370],[-1.940,2.445,.335]],POLE,.10)
  tube(COLOR.orange,'右3列目の後ろの横棒',[[-1.950,1.427,.370],[-1.950,1.427,REAR_WALL-.005]],RAIL)
  clamp('右3列目の後ろの留め具',-1.950,1.427,.385,.05,.05,.07);disc('satin',COLOR.clamp,'右3列目の後ろの留め具',[-1.950,1.427,REAR_WALL-.012],.032,.024,'z')

  // ================= 中扉の後ろの仕切り =================
  const vx=-1.604,vz=-.361
  tube(COLOR.orange,'中扉後ろの柱',[[vx,.800,vz],[vx,2.030,vz],[vx,2.250,-.320],[vx,...ceilingEnd(-1)]],POLE,.12)
  rbox('satin',COLOR.clamp,'中扉後ろの柱の受け',vx-.022,vx+.022,.590,.845,vz-.024,vz+.024,.018,'x',.005)
  tube(COLOR.orange,'中扉後ろの上の横棒',[[vx,1.428,vz],[vx,1.428,-.862]],POLE)
  tube(COLOR.orange,'中扉後ろの下の横棒',[[vx,.826,vz],[vx,.826,-.862]],RAIL)
  tube(COLOR.orange,'中扉後ろの円弧の取っ手',[[vx+.012,1.200,vz],[vx+.020,1.200,-.560],[vx+.020,1.060,-.700],[vx+.012,.826,-.700]],.014,.17)
  for(const y of [1.428,1.200,.826])clamp('中扉後ろの留め具',vx,y,vz-.018,.055,.052,.075)
  for(const y of [1.428,.826])rbox('satin',COLOR.clamp,'中扉後ろの留め具',vx-.035,vx+.035,y-.036,y+.036,-.882,-.850,.02,'z',.005)
  rbox('satin',COLOR.panel,'中扉後ろの仕切り板',vx-.008,vx+.008,.870,1.424,-.862,-.386,.030,'x',.003)
  for(const [y,z] of [[1.400,-.510],[1.400,-.760],[.860,-.500],[.860,-.700]])
    rbox('satin',COLOR.clamp,'中扉後ろの板の留め具',vx-.024,vx+.024,y-.055,y+.045,z-.020,z+.020,.018,'x',.004)
  disc('satin',COLOR.clamp,'丸い鏡',[vx+.070,2.225,-.452],.148,.020,'x',28)
  put('mirror',new T.SphereGeometry(.42,24,6,0,Math.PI*2,0,.348).rotateZ(-Math.PI/2).translate(vx+.090-.395,2.225,-.452),0xffffff,'丸い鏡')
  tube(COLOR.clamp,'丸い鏡の腕',[[vx,2.120,vz+.004],[vx+.055,2.200,-.420]],.010,0,'satin')
  // 扉わきの白い縦柱と扉の機構箱(前扉・中扉とも扉の後ろ側)
  for(const [part,x0,x1] of [['中扉の機構箱',-1.560,-1.402],['前扉の機構箱',.830,.980]]){
    rbox('satin',COLOR.white,part,x0,x1,2.010,2.262,-WALL,-.690,.012,'z',.005)
    rbox('satin',COLOR.guard,part+'の黄色い部品',x1-.050,x1+.018,1.975,2.012,-.800,-.690,.010,'z',.004)
    if(part==='中扉の機構箱')sign('hand',x1+.0015,2.150,-.765,.120,.120,'+x',part)
  }
  rbox('satin',COLOR.white,'中扉の後ろの縦柱',-1.560,-1.425,FLOOR+.03,2.010,-WALL,-.812,.030,'y',.008)
  rbox('satin',COLOR.white,'中扉の後ろの小箱',-1.572,-1.490,FLOOR,.720,-.745,-.672,.008,'y',.004)

  // ================= 座席 =================
  // 通常席:青地に濃紺の織り目と黄のV形。左1人席(優先席)だけ明るい青地で図柄が違う。
  function seat(part,x,z,o={}){
    const {top=1.458,floor=FLOOR,seatY=.700,fabric='fabric',lean=.18,w=SEAT_W}=o
    const hinge=seatY-.045,h=(top-hinge)/Math.cos(lean)-.004,hx=x+Math.sin(lean)*h
    const form=(w,h,low=0)=>{
      const s=new T.Shape(),a=w/2
      s.moveTo(-a+.03,low);s.lineTo(a-.03,low);s.quadraticCurveTo(a,low,a,low+.05);s.lineTo(a-.004,h-.200)
      s.bezierCurveTo(a-.012,h-.070,a-.075,h,0+.045,h);s.lineTo(-.045,h)
      s.bezierCurveTo(-a+.075,h,-a+.012,h-.070,-a+.004,h-.200);s.lineTo(-a,low+.05);s.quadraticCurveTo(-a,low,-a+.03,low)
      return s
    }
    const place=g=>g.rotateY(Math.PI/2).rotateZ(lean).translate(hx,hinge,z)
    put(fabric,place(extrude(form(w,h),.062,.018,7)),0xffffff,part+'の背もたれ')
    if(!o.plain){
      put('satin',place(extrude(form(w-.040,h-.022,-.110),.048,.014,7).translate(0,0,-.036)),COLOR.shell,part+'の背面')
      // 背面上部の半月形の浅い凹み、合わせ目、取っ手
      const moon=new T.Shape();moon.moveTo(-.115,h-.150);moon.bezierCurveTo(-.100,h-.050,.100,h-.050,.115,h-.150);moon.bezierCurveTo(.09,h-.166,-.09,h-.166,-.115,h-.150)
      put('satin',place(new T.ShapeGeometry(moon,8).rotateY(Math.PI).translate(0,0,-.0370)),COLOR.shellDark,part+'の背面')
      put('satin',place(new T.BoxGeometry(w-.052,.005,.004).translate(0,h-.208,-.0365)),COLOR.handle,part+'の背面')
      if(o.grip!==false){
        const c=Math.cos(lean),s=Math.sin(lean),at=(u,y,d)=>[hx-s*y+c*d,hinge+c*y+s*d,z+u]
        tube(COLOR.handle,part+'の背面取っ手',[at(-.075,h-.300,-.034),at(-.068,h-.300,-.072),at(.068,h-.300,-.072),at(.075,h-.300,-.034)],.0115,.03,'satin',8)
      }
    }
    // 座面
    const x0=hx-.020,x1=x+.596,cs=new T.Shape()
    cs.moveTo(x0,seatY-.125);cs.lineTo(x1-.045,seatY-.125);cs.quadraticCurveTo(x1,seatY-.115,x1,seatY-.060)
    cs.quadraticCurveTo(x1-.004,seatY,x1-.070,seatY);cs.lineTo(x0+.03,seatY-.022);cs.lineTo(x0,seatY-.03)
    put(fabric,extrude(cs,w-.010,.014,5).translate(0,0,z-(w-.010)/2),0xffffff,part+'の座面')
    if(!o.plain){
      box('satin',COLOR.shell,part+'の座面の下',x0+.02,x1-.05,seatY-.150,seatY-.122,z-w/2+.025,z+w/2-.025)
      const side=o.lever??-1
      disc('satin',COLOR.shellDark,part+'の背もたれ調整部',[hx+.012,seatY-.045,z+side*(w/2+.006)],.036,.016,'z',18)
      rbox('satin',COLOR.shell,part+'の背もたれ調整部',hx-.060,hx+.045,seatY-.150,seatY+.150,z+side*(w/2+.002)-.009,z+side*(w/2+.002)+.009,.03,'z',.003)
    }
    if(o.legs!==false&&!o.plain)box('matte',COLOR.pedestal,part+'の脚',x0+.10,x0+.32,floor,seatY-.148,z-w/2+.05,z+w/2-.05)
  }
  const zA=.286,zW=.721
  ;[-.238,-.989,-1.751].forEach((x,i)=>{
    seat(`右${i+1}列目の通路側席`,x,zA);seat(`右${i+1}列目の窓側席`,x,zW,{lever:1})
  })
  seat('左1人席',-.050,-.705,{top:1.477,fabric:'priority',lever:1,grip:false})
  // 最後部4席。前縁の下は床まで箱状。
  ;[.700,.238,-.250,-.700].forEach((z,i)=>seat(`最後部${i+1}席目`,-2.672,z,{top:1.803,seatY:1.155,plain:true,lean:.17,w:.40}))
  box('speckle',0xffffff,'最後部席の台',-2.700,-2.140,DECK,1.028,-REAR_WALL,REAR_WALL)
  box('satin',COLOR.alu,'最後部席の台の縁',-2.142,-2.130,1.010,1.032,-REAR_WALL,REAR_WALL)
  // 右の跳ね上げ1人席2つ。背は低く、上端に黒い取っ手、両側に黒いひじ掛け。
  for(const [i,x] of [1.250,.540].entries()){
    const part=`跳ね上げ席${i+1}`,z=.660,top=1.160,seatY=.720
    const s=rounded(-.200,0,.200,.470,.07)
    const put1=(key,g,c)=>put(key,g.rotateY(Math.PI/2).rotateZ(.14).translate(x+.066,.695,z),c,part)
    put1('fabric',extrude(s,.050,.016,6),0xffffff)
    put1('satin',extrude(rounded(-.188,.008,.188,.458,.06),.034,.010,6).translate(0,0,-.028),COLOR.panel)
    tube(COLOR.black,part+'の取っ手',[[x+.006,top-.035,z-.110],[x-.004,top+.045,z-.095],[x-.004,top+.045,z+.095],[x+.006,top-.035,z+.110]],.012,.045,'satin',8)
    const cs=rounded(x+.075,seatY-.075,x+.520,seatY,.035)
    put('fabric',extrude(cs,.400,.014,5).translate(0,0,z-.200),0xffffff,part)
    box('satin',COLOR.rubber,part+'の受け',x+.090,x+.470,seatY-.098,seatY-.074,z-.170,z+.170)
    for(const d of [-1,1])tube(COLOR.black,part+'のひじ掛け',[[x+.040,.965,z+d*.222],[x+.300,.965,z+d*.222]],.017,0,'satin',8)
    for(const d of [-1,1])tube(COLOR.black,part+'のひじ掛け',[[x+.085,.965,z+d*.215],[x+.085,.700,z+d*.205]],.011,0,'satin',6)
    box('matte',COLOR.pedestal,part+'の壁側の支え',x+.080,x+.200,.430,.640,z+.170,WALL)
  }

  // ================= 吊り革 =================
  function strap(x,y,z){
    tube(COLOR.strap,'吊り革',[[x,y+.022,z],[x,y-.130,z]],.0095,0,'gloss',8)
    rbox('gloss',COLOR.strap,'吊り革',x-.014,x+.014,y-.026,y+.026,z-.024,z+.024,.012,'x',.003)
    const t=y-.125,b=y-.240
    tube(COLOR.strap,'吊り革',[[x,t,z],[x,t,z+.018],[x,b,z+.070],[x,b,z-.070],[x,t,z-.018],[x,t,z]],.0105,.024,'gloss',8)
  }
  for(const x of [.170,.505])strap(x,2.112+x*.022,-.422)
  for(const [x,y,z] of [[1.300,2.211,.458],[1.020,2.209,.462],[.740,2.207,.466],[.250,2.185,.372],[-.050,2.148,.232],[-.480,2.128,.150],[-1.070,2.146,.150]])strap(x,y,z)

  // ================= 天井と照明 =================
  const front=2.300,back=-3.170
  quad('matte',COLOR.ceiling,'天井の中央',[back,CEIL,-.335],[front,CEIL,-.335],[front,CEIL,.335],[back,CEIL,.335],.93)
  for(const s of [1,-1]){
    const strip=(part,key,color,y0,z0,y1,z1,x0,x1,flat)=>s>0?
      quad(key,color,part,[x1,y0,z0],[x1,y1,z1],[x0,y1,z1],[x0,y0,z0],flat):
      quad(key,color,part,[x0,y0,-z0],[x0,y1,-z1],[x1,y1,-z1],[x1,y0,-z0],flat)
    strip('天井の照明の溝','matte',COLOR.silver,CEIL,.335,2.462,.340,back,front,.82)
    strip('天井の照明','lamp',0xffffff,2.462,.340,2.452,.385,back+.05,front-.05,1)
    strip('天井の照明の縁','matte',COLOR.silver,2.452,.385,2.438,.405,back,front,.80)
    strip('天井の斜面','matte',COLOR.silver,2.438,.405,2.262,.800,back,front,.74)
    strip('天井の穴あき帯','holes',0xffffff,2.262,.800,2.250,.870,back,front,.80)
    strip('天井の側端','matte',COLOR.lining,2.250,.870,2.262,WALL+.03,back,front,.78)
    // 傾斜した空の広告枠
    for(let x=back+.12;x+.98<front;x+=1.03){
      const at=(t,o)=>[2.438+(2.262-2.438)*t-.010*o,.405+.395*t-.004*o]
      const [ya,za]=at(.06,1),[yb,zb]=at(.94,1),[yc,zc]=at(.13,1.4),[yd,zd]=at(.87,1.4)
      strip('空の広告枠','matte',COLOR.alu,ya,za,yb,zb,x,x+.98,.90)
      strip('空の広告枠','matte',COLOR.silver,yc,zc,yd,zd,x+.03,x+.95,.80)
    }
  }
  // 天井の濃灰の吸込口、角形の灯具、丸形の器具、監視カメラ
  rbox('matte',COLOR.ceiling,'天井の吸込口',-.760,.225,CEIL-.012,CEIL-.001,-.178,.178,.010,'y',.003)
  quad('holesDark',0xffffff,'天井の吸込口',[-.735,CEIL-.013,-.155],[.200,CEIL-.013,-.155],[.200,CEIL-.013,.155],[-.735,CEIL-.013,.155],.95)
  rbox('satin',COLOR.lining,'天井の角形の器具',.610,.710,CEIL-.024,CEIL,-.020,.120,.012,'y',.004)
  for(const [x,z] of [[1.180,-.060],[1.780,.040]]){disc('satin',COLOR.lining,'天井の丸形の器具',[x,CEIL-.012,z],.075,.024,'y',24);disc('satin',COLOR.white,'天井の丸形の器具',[x,CEIL-.032,z],.045,.022,'y',20)}
  disc('satin',COLOR.lining,'監視カメラ',[.944,CEIL-.010,.231],.048,.020,'y',20)
  put('satin',new T.SphereGeometry(.034,14,8).translate(.944,CEIL-.024,.231),COLOR.black,'監視カメラ')

  // ================= 側壁と窓枠 =================
  sideWalls()
  // 左中央の窓の上の機器板
  box('matte',COLOR.panel,'左中央の窓上の板',-.330,.830,1.782,2.255,-WALL,-.950)
  rbox('satin',COLOR.lining,'左中央の窓上の点検板',.020,.420,1.860,2.150,-.952,-.930,.020,'z',.004)
  for(const x of [-.700,-.180,.120])rbox('satin',COLOR.lining,'左の天井側端の器具',x-.095,x+.095,2.236,2.252,-.860,-.770,.020,'y',.004)
  // 乗降口の上の見切り
  for(const p of layout.portals){
    box('matte',COLOR.rubber,p.key==='front'?'前扉の上の見切り':'中扉の上の見切り',p.xmin,p.xmax,HEAD,2.262,-WALL-.015,-.945)
  }
  // 濃灰のフェルト状の板と枠(右1窓の前半)
  rbox('satin',COLOR.panel,'右前の濃灰の板の枠',.945,1.845,1.185,1.968,.915,.935,.015,'z',.003)
  box('matte',0x55575b,'右前の濃灰の板',.975,1.815,1.215,1.938,.911,.916)
  rbox('satin',COLOR.rubber,'右前の濃灰の板の錠',.930,.960,1.560,1.640,.905,.920,.006,'z',.002)
  // 右の非常口
  exitDoor()

  // ================= 前面と後面 =================
  {
    const s=rounded(-WALL,.760,WALL,2.420,.02);s.holes.push(rounded(-.905,1.385,.905,2.214,.09))
    put('matte',new T.ShapeGeometry(s,6).rotateY(-Math.PI/2).translate(3.200,0,0),COLOR.lining,'前面の内張り')
    const r=rounded(-.925,1.365,.925,2.234,.10);r.holes.push(rounded(-.885,1.405,.885,2.196,.08))
    put('matte',extrude(r,.050,0,6).rotateY(-Math.PI/2).translate(3.235,0,0),COLOR.black,'前面窓の枠')
    // 前面窓の上から天井までの幕板
    quad('matte',COLOR.lining,'前面の幕板',[3.195,2.262,-WALL],[3.195,2.262,WALL],[2.300,CEIL,WALL],[2.300,CEIL,-WALL],.88)
    for(const z of [1,-1]){
      const a=[2.300,2.250,z*WALL],b=[3.195,2.250,z*WALL],c=[2.300,CEIL,z*WALL]
      z>0?quad('matte',COLOR.lining,'前面の幕板の脇',b,a,c,c,.80):quad('matte',COLOR.lining,'前面の幕板の脇',a,b,c,c,.80)
    }
    for(const z of [1,-1]){       // 天井断面の前端をふさぐ板
      const s=new T.Shape([[.335,CEIL],[.405,2.438],[.800,2.262],[WALL,2.250],[WALL,CEIL]].map(p=>new T.Vector2(...p)))
      const g=new T.ShapeGeometry(s).rotateY(-Math.PI/2);if(z<0)flipZ(g)
      put('matte',g.translate(2.300,0,0),COLOR.lining,'天井の前端',.82)
    }
  }
  {
    const s=new T.Shape([[-REAR_WALL,1.780],[REAR_WALL,1.780],[REAR_WALL,2.255],[.800,2.262],[.405,2.438],[.335,CEIL],[-.335,CEIL],[-.405,2.438],[-.800,2.262],[-REAR_WALL,2.255]].map(p=>new T.Vector2(...p)))
    s.holes.push(rounded(-.690,1.878,.690,2.178,.05))
    put('matte',new T.ShapeGeometry(s,5).rotateY(Math.PI/2).translate(-3.170,0,0),COLOR.lining,'後面の内張り')
    const w=rounded(-.700,1.868,.700,2.188,.055);w.holes.push(rounded(-.676,1.890,.676,2.166,.045))
    put('satin',extrude(w,.030,0,5).rotateY(Math.PI/2).translate(-3.180,0,0),COLOR.white,'後面窓の枠')
    const k=rounded(-.680,1.886,.680,2.170,.05);k.holes.push(rounded(-.655,1.905,.655,2.150,.04))
    put('matte',extrude(k,.040,0,5).rotateY(Math.PI/2).translate(-3.215,0,0),COLOR.black,'後面窓の枠')
    // 最後部席の背から後面までの濃灰の棚
    quad('speckle',0xffffff,'最後部席の後ろの棚',[-3.170,1.785,-REAR_WALL],[-3.170,1.785,REAR_WALL],[-2.690,1.785,REAR_WALL],[-2.690,1.785,-REAR_WALL])
    quad('speckle',0xffffff,'最後部席の後ろの棚',[-2.690,1.020,-REAR_WALL],[-2.690,1.785,-REAR_WALL].map((c,i)=>c),[-2.690,1.785,REAR_WALL],[-2.690,1.020,REAR_WALL])
    sign('phone',-3.1685,2.290,-.402,.110,.110,'+x','後面の禁止表示')
    sign('ring',-3.1685,2.290,.402,.110,.110,'+x','後面の禁止表示')
  }

  // ================= 前方上部の表示器と鏡 =================
  rbox('satin',COLOR.black,'次停留所の表示器',2.500,2.545,2.112,2.462,-.300,.262,.008,'x',.003)
  put('notice',new T.PlaneGeometry(.530,.310).rotateY(-Math.PI/2).translate(2.4985,2.290,-.019),0xffffff,'次停留所の表示器の画面',1)
  disc('satin',COLOR.clamp,'室内の丸い鏡',[2.720,2.290,-.690],.072,.016,'x',24)
  put('mirror',new T.SphereGeometry(.16,18,6,0,Math.PI*2,0,.43).rotateZ(Math.PI/2).translate(2.712+.145,2.290,-.690),0xffffff,'室内の丸い鏡')
  const mirror=(part,x,y0,y1,z0,z1,r)=>{rbox('satin',COLOR.lining,part,x,x+.030,y0,y1,z0,z1,r,'x',.008);put('mirror',new T.ShapeGeometry(rounded(z0+.012,y0+.012,z1-.012,y1-.012,r),4).rotateY(-Math.PI/2).translate(x-.0012,0,0),0xffffff,part)}
  mirror('室内の角形の鏡',2.735,2.120,2.340,-.560,-.400,.040)
  mirror('室内後写鏡',2.990,1.930,2.080,-.095,.140,.035)
  mirror('室内の長円の鏡',2.990,2.060,2.150,-.340,-.200,.044)
  tube(COLOR.clamp,'室内後写鏡の腕',[[3.010,2.070,.022],[3.060,2.240,.022]],.011,0,'satin')
  tube(COLOR.clamp,'室内の鏡の腕',[[2.745,2.330,-.480],[2.740,2.420,-.480]],.009,0,'satin')
  tube(COLOR.clamp,'室内の鏡の腕',[[2.735,2.350,-.690],[2.740,2.420,-.690]],.009,0,'satin')
  rbox('satin',COLOR.rubber,'左前の縦長の画面',3.020,3.050,1.673,1.999,-.812,-.715,.010,'x',.004)
  box('matte',0x2a343c,'左前の縦長の画面',3.0185,3.0205,1.690,1.982,-.800,-.727,1)

  // ================= 判読できる表示だけ =================
  sign('fixed',.560,1.395,WALL-.0025,.110,.150,'-z','固定場所の表示')
  sign('vent',-.300,2.225,WALL-.0025,.110,.036,'-z','換気用の表示')
  sign('step',-1.3685,.430,-.110,.150,.135,'+x','段差注意の表示')
  sign('closed',-1.690,1.965,-REAR_WALL+.0025,.120,.040,'+z','開放禁止の表示')

  // ---------- ここから下は部品の組み立て関数 ----------
  function sleeve(part,x,y,z){rbox('satin',COLOR.shellDark,part,x-.030,x+.030,y-.040,y+.045,z-.028,z+.028,.022,'y',.006)}
  function flipZ(g){       // 左右を反転し、面の向きを保つ
    const {position:p,normal:n}=g.attributes
    for(let i=0;i<p.count;i++){p.setZ(i,-p.getZ(i));n.setZ(i,-n.getZ(i))}
    const q=g.index;for(let i=0;i<q.count;i+=3){const a=q.getX(i+1);q.setX(i+1,q.getX(i+2));q.setX(i+2,a)}
    return g
  }
  function inward(shape,side,z){      // x-y の形を側壁として室内向きに置く
    const g=new T.ShapeGeometry(shape,5)
    return (side>0?flipZ(g):g).translate(0,0,side*z)
  }
  function sideWalls(){
    const open=w=>[w.x[0]-.020,w.lower[0]-.020,w.x[1]+.020,(w.upper??w.lower)[1]+.020]
    for(const side of [1,-1])for(const rear of [false,true]){
      const z=rear?REAR_WALL:WALL,joint=side>0?-1.660:-1.575
      const x0=rear?-3.170:joint,x1=rear?joint:3.200
      let shape
      if(side<0&&!rear){
        // 乗降口は床から上端まで抜く
        const [f,m]=layout.portals
        shape=new T.Shape([[x0,FLOOR],[m.xmin,FLOOR],[m.xmin,HEAD],[m.xmax,HEAD],[m.xmax,FLOOR],[f.xmin,FLOOR],[f.xmin,HEAD],[f.xmax,HEAD],[f.xmax,FLOOR],[x1,FLOOR],[x1,2.262],[x0,2.262]].map(p=>new T.Vector2(...p)))
      }else shape=new T.Shape([[x0,FLOOR],[x1,FLOOR],[x1,2.262],[x0,2.262]].map(p=>new T.Vector2(...p)))
      for(const w of WINDOWS){
        if(w.side!==side||w.name==='右非常口')continue
        const c=(w.x[0]+w.x[1])/2;if(c<x0||c>x1)continue
        const [a,b,c1,d]=open(w);shape.holes.push(rounded(a,b,c1,Math.min(d,2.258),.045))
        windowFrame(w,z)
      }
      if(side>0&&!rear)shape.holes.push(rounded(-1.655,.860,-.594,1.915,.08))
      put('matte',inward(shape,side,z),COLOR.wall,(side>0?'右':'左')+(rear?'後部の側壁':'側壁'))
    }
    // 側壁と後部のせばまりの段差
    quad('matte',COLOR.wall,'右側壁の段差',[-1.660,FLOOR,REAR_WALL],[-1.660,FLOOR,WALL],[-1.660,2.262,WALL],[-1.660,2.262,REAR_WALL])
    // 窓下の見切り
    box('satin',COLOR.lining,'右2窓の下の見切り',-.560,.700,1.205,1.240,.942,WALL)
    box('satin',COLOR.lining,'右1窓の下の見切り',.700,1.940,1.205,1.240,.942,WALL)
    box('satin',COLOR.lining,'左3窓の下の見切り',-2.560,-1.600,1.330,1.372,-REAR_WALL,-REAR_WALL+.035)
    // 窓間の柱
    box('satin',COLOR.lining,'右窓間の柱',.656,.744,1.240,2.262,.940,WALL)
    // 床からの立ち上がり
    for(const [side,x0,x1] of [[1,-1.660,1.950],[-1,-.395,.985]])
      box('speckle',0xffffff,'側壁の立ち上がり',x0,x1,FLOOR,.600,side>0?WALL-.012:-WALL,side>0?WALL:-WALL+.012)
  }
  function windowFrame(w,z){
    const out=1.034,[a0,a1]=w.x,top=(w.upper??w.lower)[1]
    const s=rounded(a0-.024,w.lower[0]-.024,a1+.024,Math.min(top+.024,2.262),.050)
    s.holes.push(rounded(a0,w.lower[0],a1,w.lower[1],.045))
    if(w.upper)s.holes.push(rounded(a0+.075,w.upper[0],a1-.055,w.upper[1],.018))
    const g=extrude(s,out-z+.006,0,5)
    put('matte',g.translate(0,0,w.side>0?z-.006:-out),COLOR.black,w.name+'窓の枠')
    if(w.upper){
      // 引き違いの上窓。中央の縦かまちと前後の取っ手
      const c=(a0+a1)/2+.02,zs=w.side*(z+.012)
      box('matte',COLOR.black,w.name+'窓の枠',c-.011,c+.011,w.upper[0],w.upper[1],Math.min(zs,zs+w.side*.03),Math.max(zs,zs+w.side*.03))
      for(const x of [a0+.095,a1-.075])box('satin',COLOR.black,w.name+'窓の取っ手',x-.018,x+.018,2.055,2.115,w.side>0?z-.030:-z,w.side>0?z:-z+.030)
    }
  }
  function exitDoor(){
    // 右の非常口。室内側はベージュの扉状の板、太い黒い縁、角丸窓、黄色い取っ手。
    const o=[-1.632,.880,-.617,1.892],w=WINDOWS[2]
    const seal=rounded(o[0]-.012,o[1]-.012,o[2]+.012,o[3]+.012,.085);seal.holes.push(rounded(o[0]+.014,o[1]+.014,o[2]-.014,o[3]-.014,.07))
    put('satin',extrude(seal,.022,0,6).translate(0,0,WALL-.014),COLOR.rubber,'非常口の縁')
    const door=rounded(o[0]+.012,o[1]+.012,o[2]-.012,o[3]-.012,.07);door.holes.push(rounded(w.x[0]-.028,w.lower[0]-.028,w.x[1]+.028,w.lower[1]+.022,.03))
    put('matte',inward(door,1,WALL+.004),COLOR.panel,'非常口の内張り')
    const f=rounded(w.x[0]-.036,w.lower[0]-.036,w.x[1]+.036,w.lower[1]+.030,.034);f.holes.push(rounded(w.x[0],w.lower[0],w.x[1],w.lower[1],.045))
    put('matte',extrude(f,.052,0,5).translate(0,0,WALL-.006),COLOR.black,'非常口の窓枠')
    rbox('satin',COLOR.guard,'非常口の取っ手の覆い',-1.440,-1.375,1.610,1.800,WALL-.036,WALL+.004,.016,'z',.006)
    box('satin',COLOR.panel,'非常口の取っ手の下の板',-1.445,-1.370,1.390,1.585,WALL-.010,WALL+.004)
    tube(COLOR.black,'非常口の引き手',[[-1.215,1.225,WALL],[-1.200,1.225,WALL-.045],[-1.000,1.225,WALL-.045],[-.985,1.225,WALL]],.012,.02,'satin',8)
    // 縁の外側の細い見切り
    box('satin',COLOR.lining,'非常口の外側の見切り',-1.650,-.540,1.925,1.937,WALL-.008,WALL)
    box('satin',COLOR.lining,'非常口の外側の見切り',-.548,-.536,.700,1.937,WALL-.008,WALL)
    sign('exit',w.x[1]-.085,1.725,WALL-.0085,.150,.140,'-z','非常口の表示')
  }

  // 表示。cell は下の atlas の区画名。
  function sign(cell,a,y,b,w,h,face,part){
    const [u0,v0,u1,v1]=ATLAS[cell],g=new T.PlaneGeometry(w,h)
    if(face==='-x')g.rotateY(-Math.PI/2).translate(a,y,b)
    else if(face==='+x')g.rotateY(Math.PI/2).translate(a,y,b)
    else if(face==='-z')g.rotateY(Math.PI).translate(a,y,b)
    else g.translate(a,y,b)
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,u0+(u1-u0)*uv.getX(i),1-(v1+(v0-v1)*uv.getY(i)))
    put('signs',g,0xffffff,part,.95)
  }

  // ---- 材質 ----
  const mats=makeMaterials(T)
  const meshes=Object.entries(buckets).map(([name,b])=>{
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(b.nor,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(b.col,3))
    geometry.setIndex(b.idx)
    geometry.computeBoundingSphere()
    return {name,geometry,material:mats[name]}
  })
  const net=new T.BufferGeometry()
  net.setAttribute('position',new T.Float32BufferAttribute(netPos,3))
  net.computeBoundingSphere()
  return {meshes,net,parts,mats,setNight:mats.setNight,notice:mats.setNotice}
}

// 表示の区画 [左,上,右,下](0〜1)
const ATLAS={exit:[0,0,.25,.5],fixed:[.25,0,.5,.5],step:[.5,0,.75,.5],hand:[.75,0,1,.5],phone:[0,.5,.25,1],ring:[.25,.5,.5,1],closed:[.5,.5,1,.66],vent:[.5,.67,1,.83],brake:[.5,.84,.6,1]}

function makeMaterials(T){
  const data=(size,paint,srgb=true)=>{
    const px=new Uint8Array(size*size*4)
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const c=paint(x,y),i=(y*size+x)*4
      px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=255
    }
    const t=new T.DataTexture(px,size,size,T.RGBAFormat,T.UnsignedByteType)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=true;t.anisotropy=4
    if(srgb)t.colorSpace=T.SRGBColorSpace
    t.needsUpdate=true
    return t
  }
  const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
  const meters=(t,m)=>{t.repeat.set(1/m,1/m);return t}

  // 床:濃灰に明るい斑点
  const speckle=meters(data(256,(x,y)=>{
    const n=hash(x,y),g=74+(hash(x>>1,y>>1)-.5)*10
    return n>.9965?[176,178,178]:n>.988?[118,120,122]:[g,g+2,g+6]
  }),.5)
  const grain=meters(data(128,(x,y)=>{const g=236+hash(x,y)*19;return [g,g,g]}),.18)

  // 一般席:濃紺の「く」の字の織り目と、黄のV形
  const S=256,gulls=[[36,34],[100,58],[164,34],[228,58],[68,106],[132,130],[196,106],[4,130],[36,178],[100,202],[164,178],[228,202],[68,250],[196,250],[132,18],[4,18]]
  const wrap=d=>((d%S)+S*1.5)%S-S/2
  const fabric=meters(data(S,(x,y)=>{
    for(const [gx,gy] of gulls){const dx=Math.abs(wrap(x-gx)),dy=wrap(y-gy)-dx*.62;if(dx<15&&Math.abs(dy+4)<3.4)return [203,166,52]}
    const k=(x+Math.abs(((y+S)%32)-16)*.9)%16,n=hash(x>>1,y>>1)*14
    return k<6&&(y%16)>2?[24+n*.4,48+n*.6,112+n]:[42+n*.5,92+n,184+n]
  }),.34)
  // 優先席:明るい青地に濃紺と黄の角形の輪郭
  const marks=[]
  for(let i=0;i<30;i++)marks.push([hash(i,1)*S,hash(i,2)*S,Math.floor(hash(i,3)*4),i%5<2,9+hash(i,4)*7])
  const priority=meters(data(S,(x,y)=>{
    for(const [mx,my,r,gold,l] of marks){
      let dx=wrap(x-mx),dy=wrap(y-my);if(r&1)[dx,dy]=[dy,-dx];if(r&2){dx=-dx;dy=-dy}
      const a=dx>-3&&dx<l&&Math.abs(dy)<3,b=dy>-3&&dy<l&&Math.abs(dx)<3
      if(a||b)return gold?[208,170,58]:[26,44,104]
    }
    const n=hash(x,y)*12
    return [66+n,122+n,204+n]
  }),.32)
  // 穴あき板。左右の帯は白地、天井の吸込口は濃灰
  const perforated=(ground,hole,r)=>data(64,(x,y)=>{
    const a=Math.hypot((x%32)-16,(y%32)-16);return a<r?hole:ground
  })
  const holes=meters(perforated([214,216,214],[70,72,74],5.5),.060)
  const holesDark=meters(perforated([96,98,102],[30,31,34],11.5),.022)

  // 光源に頼らず棒や樹脂の丸みと艶を出す球面の色見本
  const ball=(ambient,diffuse,spec,power,floor)=>{
    const t=data(64,(x,y)=>{
      const nx=(x-31.5)/31.5,ny=(y-31.5)/31.5,q=Math.min(1,nx*nx+ny*ny),nz=Math.sqrt(1-q)
      const d=Math.max(0,.22*nx+.80*ny+.56*nz),s=Math.pow(Math.max(0,.18*nx+.72*ny+.67*nz),power)
      const c=Math.min(255,255*Math.max(floor,ambient+diffuse*d+spec*s-.10*Math.max(0,-ny)))
      return [c,c,c]
    })
    t.wrapS=t.wrapT=T.ClampToEdgeWrapping
    return t
  }
  const chromeBall=data(64,(x,y)=>{
    const ny=(y-31.5)/31.5,nx=(x-31.5)/31.5,b=.5+.5*Math.sin(ny*5.2+.5)*Math.cos(nx*2.2)
    const c=70+178*Math.pow(b,1.3);return [c*.97,c*.98,c]
  })
  chromeBall.wrapS=chromeBall.wrapT=T.ClampToEdgeWrapping
  const mirrorBall=data(64,(x,y)=>{
    const ny=(y-31.5)/31.5,c=120+90*Math.max(-1,Math.min(1,ny*1.2));return [c*.93,c*.97,c]
  })
  mirrorBall.wrapS=mirrorBall.wrapT=T.ClampToEdgeWrapping

  const basic=(name,o={})=>Object.assign(new T.MeshBasicMaterial({vertexColors:true,...o}),{name:'車内/'+name})
  const cap=(name,matcap)=>Object.assign(new T.MeshMatcapMaterial({vertexColors:true,matcap}),{name:'車内/'+name})
  const m={
    matte:basic('内張り'),speckle:basic('床',{map:speckle}),grain:basic('黄色い床',{map:grain}),
    fabric:basic('一般席の生地',{map:fabric}),priority:basic('優先席の生地',{map:priority}),
    holes:basic('穴あき帯',{map:holes}),holesDark:basic('吸込口',{map:holesDark}),
    gloss:cap('握り棒',ball(.34,.66,.55,26,.24)),satin:cap('樹脂',ball(.48,.52,.14,9,.36)),
    chrome:cap('めっき',chromeBall),mirror:cap('鏡',mirrorBall),
    lamp:basic('照明'),glow:basic('表示灯'),
    signs:basic('表示'),notice:basic('次停留所の表示器'),
    net:new T.LineBasicMaterial({color:0xe9e9e4,name:'車内/網袋'})
  }
  m.signs.map=signTexture(T)
  const screen=noticeTexture(T)
  m.notice.map=screen.texture

  const lit=['matte','speckle','grain','fabric','priority','holes','holesDark','gloss','satin','chrome','mirror','signs','net']
  const dayTint=new T.Color(1,1,1),nightTint=new T.Color(.80,.82,.86),mix=new T.Color()
  const netColor=new T.Color(0xe9e9e4)
  let current=-1
  // 夜は天井の照明だけの明るさへ寄せる。照明列は夜に白く、昼は消灯時の灰白色。
  function setNight(n){
    if(n===current)return
    current=n
    mix.copy(dayTint).lerp(nightTint,n)
    for(const k of lit)m[k].color.copy(mix)
    m.net.color.copy(netColor).multiply(mix)
    m.lamp.color.setRGB(.70+.30*n,.71+.29*n,.72+.28*n)
  }
  return Object.assign(m,{setNight,setNotice:screen.write})
}

const canvasOf=(w,h)=>{
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  return c.getContext('2d')?c:null
}
function plain(T,rgb){
  const t=new T.DataTexture(new Uint8Array([...rgb,255]),1,1,T.RGBAFormat,T.UnsignedByteType)
  t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true
  return t
}

// 次停留所の表示器。文字は車体側が停留所名を渡したときだけ出す(初期状態は消灯)。
function noticeTexture(T){
  const c=canvasOf(512,300)
  if(!c)return {texture:plain(T,[12,14,17]),write(){}}
  const g=c.getContext('2d'),texture=new T.CanvasTexture(c)
  texture.colorSpace=T.SRGBColorSpace
  function write(top='',middle='',bottom=''){
    g.fillStyle='#0c0e11';g.fillRect(0,0,512,300)
    g.fillStyle='#e9ece9';g.textBaseline='middle'
    g.font='600 34px "Hiragino Sans","Noto Sans JP",sans-serif'
    g.textAlign='left';g.fillText(top,34,66)
    g.textAlign='center';g.fillText(middle,256,146,452)
    g.textAlign='right';g.fillText(bottom,470,222)
    texture.needsUpdate=true
  }
  write()
  return {texture,write}
}

// 実写で意味まで読める表示だけを描く。説明文や広告など読み取れないものは描かない。
function signTexture(T){
  const c=canvasOf(1024,512)
  if(!c)return plain(T,[210,210,204])
  const g=c.getContext('2d')
  const font=(s)=>{g.font=`700 ${s}px "Hiragino Sans","Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='middle'}
  g.fillStyle='#d6d6d0';g.fillRect(0,0,1024,512)
  // 非常口
  g.fillStyle='#0b6b50';g.fillRect(0,0,256,256)
  g.fillStyle='#f4f6f2';g.fillRect(74,20,128,214)
  g.fillStyle='#0b6b50';g.beginPath();g.arc(128,56,17,0,7);g.fill()
  g.strokeStyle='#0b6b50';g.lineCap='round';g.lineJoin='round'
  g.lineWidth=26;g.beginPath();g.moveTo(122,88);g.lineTo(140,140);g.stroke()
  g.lineWidth=13;g.beginPath();g.moveTo(122,86);g.lineTo(90,106);g.lineTo(82,130);g.moveTo(130,90);g.lineTo(162,112);g.lineTo(186,102);g.stroke()
  g.lineWidth=16;g.beginPath();g.moveTo(134,144);g.lineTo(110,176);g.lineTo(94,214);g.moveTo(142,144);g.lineTo(170,170);g.lineTo(200,176);g.stroke()
  // 固定場所(車いす)
  g.fillStyle='#1f3f97';g.beginPath();g.moveTo(256,0);g.lineTo(512,0);g.lineTo(512,176);g.lineTo(436,206);g.lineTo(384,256);g.lineTo(332,206);g.lineTo(256,176);g.fill()
  g.fillStyle='#fff';font(46);g.fillText('固定',310,56);g.fillText('場所',458,56)
  g.beginPath();g.arc(384,56,30,0,7);g.fill()
  g.strokeStyle='#1f3f97';g.lineWidth=6;g.beginPath();g.arc(382,66,13,.2,5);g.moveTo(380,40);g.lineTo(382,58);g.lineTo(396,58);g.lineTo(402,74);g.stroke()
  g.fillStyle='#1f3f97';g.beginPath();g.arc(380,34,5,0,7);g.fill()
  // 段差注意(歩く人の三角)
  g.fillStyle='#1b1b1b';g.beginPath();g.moveTo(640,10);g.lineTo(766,246);g.lineTo(514,246);g.fill()
  g.fillStyle='#e0b21f';g.beginPath();g.moveTo(640,44);g.lineTo(736,228);g.lineTo(544,228);g.fill()
  g.fillStyle='#1b1b1b';g.strokeStyle='#1b1b1b';g.beginPath();g.arc(642,104,10,0,7);g.fill()
  g.lineWidth=11;g.beginPath();g.moveTo(642,122);g.lineTo(640,158);g.lineTo(622,198);g.moveTo(640,158);g.lineTo(660,186);g.moveTo(642,126);g.lineTo(620,148);g.moveTo(642,126);g.lineTo(664,146);g.stroke()
  g.fillRect(596,200,40,8);g.fillRect(636,190,52,8)
  // 扉の機構箱「手を出さない」
  const ring=(x,y,r)=>{g.strokeStyle='#c22b2b';g.lineWidth=20;g.beginPath();g.arc(x,y,r,0,7);g.moveTo(x-r*.7,y-r*.7);g.lineTo(x+r*.7,y+r*.7);g.stroke()}
  g.fillStyle='#eeeeea';g.fillRect(768,0,256,256)
  g.strokeStyle='#1b1b1b';g.lineWidth=20;g.beginPath()
  for(const [x,t] of [[868,74],[890,60],[912,64],[934,82]]){g.moveTo(x,t);g.lineTo(x,150)}
  g.moveTo(836,120);g.lineTo(866,160);g.stroke()
  g.fillStyle='#1b1b1b';g.fillRect(858,140,86,56)
  ring(896,128,104)
  // 後面の携帯電話の禁止表示と、図柄が読めない側(輪と斜線だけ)
  g.fillStyle='#eeeeea';g.fillRect(0,256,512,256)
  g.fillStyle='#1b1b1b';g.fillRect(98,320,60,126);g.fillStyle='#eeeeea';g.fillRect(108,336,40,38)
  ring(128,384,104);ring(384,384,104)
  // 開放禁止、換気用
  g.fillStyle='#d9ae1f';g.fillRect(512,256,512,82);g.fillStyle='#1b1b1b';font(62);g.fillText('開放禁止',768,299,470)
  g.fillStyle='#e3a51f';g.fillRect(512,343,512,82);g.fillStyle='#4a2a10';font(62);g.fillText('換気用',768,386,470)
  // 非常ブレーキの箱(赤い面と黒いつまみ)
  g.fillStyle='#b82d2b';g.fillRect(512,430,103,82);g.fillStyle='#eeeeea';g.fillRect(526,466,74,32);g.fillStyle='#8d1f1e';g.fillRect(546,470,34,24)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}
