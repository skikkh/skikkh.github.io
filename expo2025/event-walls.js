import {tableRow} from './waterside-tables.js'
import {addShinePorch} from './shine-porch.js'
import {coolSeats} from './cool-spot-interior.js'
// 案内用の建物番号と実測した座標の両方で照合する。対象外の壁・後ろの入口・演出は既存のまま。
import * as T from './lib/three.module.min.js'
function build(meshes,light,id,X,Z,dx,dz,make){
  const name='一般施設'+id
  if(meshes.some(m=>m.name===name))return
  const info={},smooth=[],pos=[],cols=[],color=new T.Color()
  if(id==='210'||id==='192'||id==='030'||id==='223'||id==='230'||id==='122'||id==='255'||id==='219')info.count=()=>pos.length/3
  if(id==='075')info.count=()=>pos.length/3
  function local(p,i){
    const x=p.getX(i)-X,z=p.getZ(i)-Z
    return [dx*x+dz*z,p.getY(i),dx*z-dz*x]
  }
  function face(a,b,c,t){
    pos.push(...a,...b,...c)
    color.setHex(t).convertLinearToSRGB()
    for(let j=0;j<3;j++)cols.push(color.r,color.g,color.b)
  }
  function quad(a,b,c,d,t){face(a,b,c,t);face(c,d,a,t)}
  function front(l,r,b,h,z,t){quad([l,b,z],[r,b,z],[r,h,z],[l,h,z],t)}
  function block(l,r,b,h,z,q,t){
    front(l,r,b,h,q,t)
    for(const x of [l,r])quad([x,b,z],[x,b,q],[x,h,q],[x,h,z],t)
    for(const y of [b,h])quad([l,y,z],[r,y,z],[r,y,q],[l,y,q],t)
  }
  if(!make({meshes,local,face,quad,front,block,smooth,info}))return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  g.computeVertexNormals()
  for(const [from,to]of smooth){
    const ns=new Map(),normal=g.attributes.normal
    const id=i=>pos.slice(3*i,3*i+3).join(',')
    for(let i=from;i<to;i++){
      const k=id(i)
      if(!ns.has(k))ns.set(k,new T.Vector3())
      ns.get(k).add(new T.Vector3().fromBufferAttribute(normal,i))
    }
    for(let i=from;i<to;i++)normal.setXYZ(i,...ns.get(id(i)).normalize())
  }
  let material
  const street={'219':50,'138':18,'122':4,'139':19,'135':17,'255':82,'212':46,'192':35,'030':27,'223':52,'230':61,'276':88,'206':44,'207':44,'158':26,'161':26,'195':37,'210':46}
  if(id==='210')material=finishGuest(g,light,info)
  else if(street[id]){
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,street[id])
  }else if(id==='120'||id==='205'||id==='215'||id==='229'||id==='256'){
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,id==='120'?3:id==='215'?46:id==='229'?61:id==='256'?84:44)
  }else if(id==='193')material=finishSushi(g,light,info.venue)
  else if(id==='028'||id==='075'||id==='109'){
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,id==='028'?24:id==='075'?57:1)
  }else if(id==='052'){
    // 既存の外壁照明を同じ建築物IDで使い、なだらかな部分だけ頂点法線を利用する。
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,44)
    if(material.fragmentShader){
      // 躯体には写真の代用となる建具や縦筋を塗らず、実測した面へ既存の配光だけを適用。
      material.fragmentShader=material.fragmentShader.replace('if((kind==9||kind==10||kind==11||kind==12||kind==13||kind==14)&&abs(dot(toolNormal,n))>.62)', 'if(abs(dot(toolNormal,n))>.62)')
      material.fragmentShader=material.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
    }
    domeSurface(g,material,info)
  }else material=light.material(9,null,[1,1,1],true)
  if(id==='075')rayFinish(g,material,info)
  if(id==='030')saunaFold(g,material,info)
  if(id==='223')softenHall(g,material,info)
  if(id==='230')studioFinish(g,material,info)
  if(id==='276')softenWest(g,material)
  if(id==='122')northFolds(g,material,info)
  if(id==='135')waterPrint(g,material,info)
  if(id==='255')coolTimber(g,material,info)
  if(id==='219')forestFrames(g,material,info)
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.rotation.y=Math.atan2(-dz,dx)
  mesh.position.set(X,0,Z)
  if(id==='075'){const pane=rayGlass(info,light);if(pane)attachDetail(mesh,pane)}
  if(id==='075'){const pane=raySeaPane(info,light);if(pane)attachDetail(mesh,pane)}
  if(id==='075'){const floor=rayLoungeFloor(info,light);if(floor)attachDetail(mesh,floor);const ceiling=rayCeiling(info,light);if(ceiling)attachDetail(mesh,ceiling);const curtain=rayGroundCurtain(info,light);if(curtain)attachDetail(mesh,curtain)}
  if(id==='075')rayTheatre(mesh,light,info)
  meshes.push(mesh)
  if(id==='075')rayTerraces(light.rig,X,Z,dx,dz)
  if(id==='219')forestPanes(meshes,light,mesh,info)
  if(id==="120"){
    westRingShopPrint(meshes,light,mesh,info.venue)
    ringMarketGlazing(meshes,light,mesh,info.venue)
  }
}
// 052の東側。西の小扉は別の開口。No.16 図1・8、Kaze-46、48、06OC95764E・95860E。
import {entranceArc,shellFan,inset,domeSurface,rightFittings} from './dome-shell.js'
function camp({meshes,local,face,quad,front,block,smooth,info}){
  const geom=meshes.find(m=>m.userData.label==='3-44-0')?.geometry
  if(!geom?.index)return
  const ix=geom.index.array,p=geom.attributes.position,cut=[],edge=new Map()
  for(let j=0;j<ix.length;j+=3){
    const a=[0,1,2].map(k=>local(p,ix[j+k]))
    if(!a.every(([x,y,z])=>Math.abs(x)<3.46&&z>=-1.3&&z<.05&&y<=2.77))continue
    if(!a.some(q=>q[1]<0)||!a.some(q=>q[1]>.045))continue
    cut.push(j)
    for(const q of a)if(q[1]>.045)edge.set(q.join(','),q)
  }
  if(cut.length!==18||edge.size!==13)return
  const arr=[...edge.values()].sort((a,b)=>a[0]-b[0])
  if(arr[0][0]>-3.4||arr.at(-1)[0]<3.4)return
  info.venue=geom.attributes.venue.getX(ix[cut[0]])
  // GMLの東入口からの相対順で原屋根256面を選択し、既存座標のまま白い躯体に戻す。
  // 殻の頂部にある設備と開口は対象外。三角形の並び・法線・範囲が変われば適用しない。
  info.shell=0
  for(let k=58;k<=313;k++){
    const j=cut[0]+3*k
    if(j+2>=ix.length)return
    const a=[0,1,2].map(i=>local(p,ix[j+i]))
    const n=new T.Triangle(...a.map(q=>new T.Vector3(...q))).getNormal(new T.Vector3())
    if(n.y<.31||!a.every(([x,y,z])=>Math.abs(x+2.09)<11.7&&z<.081&&z> -18.86&&y>.04&&y<5.65))return
    info.shell+=shellFan(a,edge,face)
    cut.push(j)
  }
  smooth.push([0,info.shell])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  geom.index.needsUpdate=true
  // 原形状の開口縁は全点使用。上の殻は切らず、曲がった小口から奥の壁まで連続させる。
  const lip=x=>[x,2.526-.242*x*x,.07-.104*(10.56-x*x)]
  const wall=inset
  const chain=[[-3.437,-.024,-.009],...arr,[3.441,-.024,.017]]
  const cream=0xebe7df,grey=0xdad5ca
  let u,v,r
  for(let j=0;j<chain.length-1;j++){
    const a=chain[j],b=chain[j+1],steps=Math.max(1,Math.ceil((b[0]-a[0])/.13))
    for(let k=0;k<=steps;k++){
      if(j&&k===0)continue
      const f=k/steps,q=entranceArc(a,b,f)
      const x=(j===0?-3.25+.025*f:j===chain.length-2?3.225+.025*f:-3.225+6.45*(q[0]-arr[0][0])/(arr.at(-1)[0]-arr[0][0]))
      const s=lip(x),e=[x,s[1]+.63,wall(x)]
      if(u){
        quad(u,q,s,v,cream)
        quad(v,s,e,r,grey)
        const c=Math.min(s[0],v[0])< -2.56?0x29282a:0xeee8df
        quad([v[0],-.026,r[2]],[s[0],-.026,e[2]],e,r,c)
      }
      if(j===0&&k===0||j===chain.length-2&&k===steps){
        const side=x<0?0x29282a:0xe7e4df
        face(s,e,[x,-.026,e[2]],side)
      }
      u=q;v=s;r=e
    }
  }
  // 入口の奥にある銘板。読めた上段のみ、文字を面内の線分で構成する。
  block(-.64,.60,1.39,1.66,-2.98,-2.892,0xa4a19e)
  const lines=[
    [[1,3,9,3],[3,1,3,6],[7,1,7,5,6,8,4,9]],
    [[2,2,8,2,6,6,2,9],[6,5.5,9,9]],
    [[2,1,8,1],[1,4,9,4],[5.6,4,5.6,6,4.9,8,3,9]],
    [[1,4,9,4],[6,1,6,5,5,7.5,3,9]],
    [[3,1,3,9],[3,4,8,6],[6,1.5,7,3],[8,1,9,2.5]],
    [[1,5,9,5]],[[5,1,1.5,8,8.5,7.3],[6.7,5,9,9]]
  ]
  for(let i=0;i<lines.length;i++)for(const path of lines[i])for(let j=2;j<path.length;j+=2){
    const x=path[j-2],y=path[j-1],a=path[j],b=path[j+1],scale=.68/Math.hypot(a-x,b-y)
    const pt=(u,v,k)=>[-.354+i*.096+.0092*(u+k*(y-b)*scale),1.574-.0098*(v+k*(a-x)*scale),-2.889-j*.00003]
    quad(pt(x,y,-1),pt(a,b,-1),pt(a,b,1),pt(x,y,1),0x292724)
  }
  rightFittings(quad)
  return true
}
// 028 南棟。Kaze-21 の長辺、Kaze-18 の内側。1文字目が上端の高さの10倍、次が色番号。
const longSide='B0H2O0.71e2B0J1O0.z0J2O1.70g1A0O1.80w1E0O1.91F0O2.A0J2O1.O0.71O0.w0O2.f0n1s2O0.m0z2O0.51O0.O0.91O0.s0F2O0.u0F1O0.u0G3O2.g0O1.e0x2O0.51E0J2O1.z0J2O1.a0O1.a1m0C1O0.x0O2.g1s2B1O0.h0A3O0.70c2z1O0.60n1C0J1O0.60f2J1O0.70s1D2I1O0.51i3J1O0.i1u0J2O1.60n2J1O0.70f1y2J1O0.92C0O1.e1A0O2.c0v2O0.72C1O0.a1f2x1O2.a0s3O0.50h1s3A2O0.72c3J1O0.61j2O1.f3O0.f1s0G1O0.52i3O0.i1v0J2O1.60w2J1O0.f1y3O1.93E1O2.i2A1J3O2.c0v2O0.73O0.g2y1J3O2.90s3O1.h1A2O0.c3z1O0.61e2n1D0O1.f2O0.f1s0G2O0.i3O0.g1v0O3.70n2E1O0.f1y3O0.93G1O2.O1.61c0v3O0.73n0y1O0.a2f3y1O3.a1t3A1O0.90i1u4B3O0.c3v0J1O0.61c3n2D0O2.f3O0.g1t0G2O0.i4y0O1.v1O3.70n2O0.f1y2O1.93G0O2.g1B0O2.c0v2O0.74O0.e2y0O2.91t2O0.i1B2O0.c3O0.71n2O1.f3s0H1O0.f1t0G2O0.i3B0J1O0.i2v1O2.70n3C1O0.f2y3O1.93u0G2O3.i2B1O3.c1w2O0.74E0O1.f1y0O2.90t2F0O1.i1B4O1.c4J1O0.71n3E1O2.73f4O0.t1H2O1.i4B0O4.c2w0B3.71q3B0.71f2B3.93B0.w1B0.c0w3B0.72t1B0.f2B0.90t4B0.i0w2B1.c3B0.70q2B0.f3B0.t0B3.i3B0.w0B2.70q2B0.o1u0B1.93B0.i1B0.c0i1o0w1B0.72B0'
const returnSide='O2.O2.t0O1.d1r2O3.e0O1.O0.O0.G0O1.h0F1O2.e0D3O1.f0O1.e0O1.e0k3B2J1O2.O0.d0i3O2.e0j2u1O2.h0r1F2O1.d0k4q2J3O1.c0H2O1.c0A2O1.d0i2u3F1O2.d0O1.f0p1J2O1.c0j2O3.d0O1.f0x1J3O1.f0J2O0.c0h2O1.c0o2G1O2.d0G1O2.c0o1C2I0O1.d0j4A3O2.d0i2x1F2O0.d0q2O1.e0y2O1.c0n2O0.d0n2z3I2O1.d0i1J2O0.h0q2C1H0O1.c0h2w3J2O0.c0m3w2O1.g0o2H1O3.f0z2H0O2.d0o2t0O1.f0m2z4E3O0.c1l2t3O1.f0J1O2.f0m3u1F2O1.b0s1D2O0.e0J1O2.i0n2s3J0O1.j0q1x0O1.f0q2y1D2O1.81k0C2O1.i0t1J0O1.C0O1.i0A1I0O2.O0.d1m2F1O2.h1A0I1O2.C0J1O2.g1t0D1J0O2.61J0O1.91E0J2O5.c1J0O1.80o1O0.g0G1O2.91G0O1.51O0.q0O1.G0O2.d0i1O2.d0j3J2O4.b0n2O1.71c0j1F0O1.80f1C0J2O1.m2J0O2.D0J1O3.71o2C0J1O3.O1.b0I1O2.n0O1.o0J1O2.e0J1O2.h0O1.f0n1H0O2.f0y2E1O0.c1i2E1O0.d0O1.b1k2w1O0.k1O0.h2C1O0.51o2y1O0.w1O0.g1v2A1O0.b1t2B1O0.e0O1.82e1o2O1.e0u1O0.61j0o1A0O1.b2o1F0O1.J0O1.y1O0.d2t0O1.h1J0O2.i1J0O2'
function gallery({meshes,local,quad,front,block,info}){
  const g=meshes.find(m=>m.userData.label==='3-24-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[]
  for(let j=0;j<ix.length;j+=3){
    const t=[0,1,2].map(i=>local(p,ix[j+i]))
    if(t.every(([x,y,z])=>Math.abs(z)<.009&&x>-.02&&x<17.8&&y<6.56)||
       t.every(([x,y,z])=>Math.abs(x+z*.0111)<.011&&z<.01&&z> -14.6&&y<6.59))cut.push(j)
  }
  if(cut.length!==8)return
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const colors=[0x713021,0x823829,0x91422d,0xa54d34,0xb25e42,0xc6744d,0xd08765]
  const scale='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
  function boards(run,width,side){
    const list=run.split('.'),pitch=width/list.length
    const point=(u,y,v)=>side?[u*.0111-v,y,-u]:[u,y,v]
    function surface(l,r,b,h,v,color){
      quad(point(l,b,v),point(r,b,v),point(r,h,v),point(l,h,v),color)
    }
    for(let i=0;i<list.length;i++){
      const x=i*pitch,X=x+pitch,h=side||i<107?5.0:3.66,line=list[i]
      // 深い目地の背面。小口で側端と上端を閉じる。
      const back=-.022,F=.003
      let low=-.025
      for(let j=0;j<line.length;j+=2){
        const y=j===line.length-2?h:scale.indexOf(line[j])*.1
        const c=colors[Number(line[j+1])]
        surface(x+.0015,X-.0015,low,y,F,c)
        low=y
      }
      const shade=0x51251b
      surface(x,X,-.025,h,back,shade)
      for(const u of [x+.0015,X-.0015])quad(point(u,-.025,back),point(u,-.025,F),point(u,h,F),point(u,h,back),shade)
      quad(point(x,h,back),point(X,h,back),point(X,h,F),point(x,h,F),0x692f22)
    }
  }
  boards(longSide,17.783,false)
  boards(returnSide,14.584,true)
  // 両端の柱と上の横架材。231〜236の屋根下面の高さに合わせる。
  for(const [x,y] of [[.09,6.44],[14.67,6.53]]){
    block(x-.077,x+.077,4.989,y,-.19,-.036,0xbdbab2)
  }
  for(const [x,y,X,Y] of [[0,6.44,8.159,6.318],[8.159,6.318,15.265,6.545],[15.265,6.545,17.783,4.829]]){
    quad([x,y,-.04],[X,Y,-.04],[X,Y-.146,-.04],[x,y-.146,-.04],0xb9b8b1)
    quad([x,y-.146,-.04],[X,Y-.146,-.04],[X,Y-.146,-.194],[x,y-.146,-.194],0x97948f)
  }
  block(.145,.298,4.99,6.42,-14.57,-14.42,0xbcbab3)
  return true
}
// 075。会場の詳細モデルは距離で入れ替わる。点灯区間は会場につき一度だけ登録。
const rayHallRigs=new WeakSet()
function rayTerraces(rig,X,Z,c,s){
  if(!rig||rayHallRigs.has(rig))return
  const at=(x,y,z)=>[X+c*x-s*z,y,Z+s*x+c*z]
  function edge(l,h,z,r,H,q){
    const length=Math.hypot(r-l,H-h,q-z)
    rig.line(at(l,h+.035,z+.163),at(r,H+.035,q+.163),
      [length*.364,length*.285,length*.115],.588,.153,.033,[s,.993,-c])
  }
  // RL-out02。階段状の縁と、逆向きに傾くスロープ。分割は軒の折れによる。
  edge(-25.34,3.40,25.83,25.30,6.20,29.15)
  edge(-25.77,8.05,23.29,24.58,6.20,26.42)
  edge(.64,10.30,20.08,45.75,13.02,23.04)
  edge(26.56,16.82,16.73,54.48,18.88,18.61)
  rayHallRigs.add(rig)
}
import {rayFront,rayFinish,rayGlass} from './ray-front.js'
import {attachDetail} from './detail-assets.js'
// 075 レイガーデン。RL-out02・03、06OC95993B/C。ガラス戸の並ぶ部分を実測位置まで下げる。
import {openTheatre,rayTheatre} from './ray-theatre.js'
import {rayStairs,oldPost,opening} from './ray-steps.js'
import {raySeaWindows,raySeaPane,rayGroundCurtain} from './ray-sea-windows.js'
import {rayLoungeFloor,rayLoungeSlab,raySeaFrames,rayCeilingCollect,rayCeiling} from './ray-lounge.js'
function rayHall({meshes,local,quad,face,info,smooth}){
  const g=meshes.find(m=>m.userData.label==='3-57-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[],slope=.06235
  const v=q=>q[2]-slope*q[0]
  const P=(u,y,t)=>[u,y,t+slope*u]
  const glass=0x384149,steel=0x93959a,pale=0xc5c4c0
  const x0=12.58,x1=31.88,z=14.345,H=4.51,B=-.023
  function clip(poly,test){
    const inside=[],outside=[]
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length],aa=test(a),bb=test(b)
      ;(aa>=0?inside:outside).push(a)
      if(aa*bb<0){
        const h=a.map((x,k)=>x+(b[k]-x)*aa/(aa-bb))
        inside.push(h);outside.push(h)
      }
    }
    return [inside,outside]
  }
  function fill(poly,color){
    for(let j=2;j<poly.length;j++)face(poly[0],poly[j-1],poly[j],color)
  }
  const under=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===708*3)?.geometry
  if(!under)return
  const leftPost=oldPost(g),nearPost=oldPost(under)
  if(leftPost.length!==8||nearPost.length!==11)return
  let frontCount=0,sideCount=0,woodCount=0
  for(let j=0;j<ix.length;j+=3){
    const tri=[0,1,2].map(k=>local(p,ix[j+k]))
    const wall=tri.every(q=>Math.abs(v(q)-18.79)<.045)
    if(!tri.some(q=>q[0]>x0)){
      if(wall&&tri.some(q=>q[0]>7)&&tri.some(q=>q[1]>2.6)&&tri.some(q=>q[1]<5.57)){
        opening(tri,clip,fill,0x717478);cut.push(j)
      }
      continue
    }
    const end=tri.every(q=>q[0]>23.42&&q[0]<23.74&&v(q)>14.43&&v(q)<18.86)
    if((wall||end)&&tri.some(q=>q[1]<H)&&tri.some(q=>q[1]>0)){
      if(wall)frontCount++;else sideCount++
      const [lo,hi]=clip(tri,q=>H-q[1])
      const [,left]=clip(lo,q=>q[0]-x0)
      if(wall){opening(hi,clip,fill,0xa7a7a3);opening(left,clip,fill,0x717478)}
      else {fill(hi,0xa7a7a3);fill(left,0x717478)}
      cut.push(j)
      continue
    }
  }
  const roof=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===708*3)?.geometry
  if(!roof)return
  const ri=roof.index.array,top=[]
  const roofStart=info.count()
  for(let j=0;j<ri.length;j+=3){
    const tri=[0,1,2].map(k=>local(roof.attributes.position,ri[j+k]))
    if(!tri.some(q=>q[0]>x0))continue
    // 既存の屋根下面だけ色を採り直す。屋上の植栽と縁はそのまま。
    const a=tri.map(v)
    if(Math.min(...a)<18.9||Math.max(...a)>27.65||!tri.every(q=>q[1]>=2.78&&q[1]<7.51))continue
    const t=new T.Triangle(...tri.map(q=>new T.Vector3(...q)))
    if(t.getNormal(new T.Vector3()).y>-.94||t.getArea()<8.9)continue
    woodCount++
    top.push(j);face(...tri,0xa17856)
  }
  if(frontCount!==31||sideCount!==3||woodCount!==7)return
  info.rayRoof=[roofStart,info.count()]
  cut.push(...leftPost)
  top.push(...nearPost)
  for(const j of top)ri[j+1]=ri[j+2]=ri[j]
  roof.index.needsUpdate=true
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const pane=(u,U,b,h,d,t)=>quad(P(u,b,d),P(U,b,d),P(U,h,d),P(u,h,d),t)
  function bar(u,U,b,h,t,T,c){
    pane(u,U,b,h,T,c)
    for(const a of [u,U])quad(P(a,b,t),P(a,h,t),P(a,h,T),P(a,b,T),c)
    for(const y of [b,h])quad(P(u,y,t),P(U,y,t),P(U,y,T),P(u,y,T),c)
  }
  rayFront({info,quad,bar,pane,P,x0,x1,B,H,z,steel,smooth})
  rayStairs({quad,info,smooth})
  raySeaWindows({meshes,local,info})
  openTheatre(g,under,local,info,clip,fill)
  rayLoungeSlab({meshes,local,face});raySeaFrames({quad,info});rayCeilingCollect({meshes,local,info})
  quad(P(x0,B,z),P(x0,H,z),P(x0,H,18.795),P(x0,B,18.795),0x929394)
  quad(P(x1,B,z),P(x1,H,z),P(x1,H,9.93),P(x1,B,9.93),glass)
  for(const t of [10.01,11.48,12.96])bar(x1-.012,x1+.075,B,H,t-.036,t+.036,steel)
  quad(P(x0,H,z),P(x1,H,z),P(x1,H,18.91),P(x0,H,18.91),pale)
  quad(P(25.36,H,9.93),P(x1,H,9.93),P(x1,H,z),P(25.36,H,z),pale)
  pane(x0,x1,H,5.07,18.95,pale)
  for(const x of [x0,x1])quad(P(x,H,z),P(x,5.07,z),P(x,5.07,18.95),P(x,H,18.95),pale)
  quad(P(x1,H,9.93),P(x1,H,z),P(x1,5.07,z),P(x1,5.07,9.93),pale)
  quad(P(x0,5.07,z),P(x1,5.07,z),P(x1,5.07,18.95),P(x0,5.07,18.95),pale)
  const top75=info.hasRayHall?4.578:5.07
  quad(P(25.36,top75,9.93),P(x1,top75,9.93),P(x1,top75,z),P(25.36,top75,z),pale)
  quad(P(x0,H,18.91),P(x1,H,18.91),P(x1,H,18.95),P(x0,H,18.95),pale)
  // 実測の碁盤状の縦梁。既存の2枚の屋根の勾配は異なる。
  for(const x of [5.61,7.78,9.98,12.12,14.37,16.52,18.68,21.03,23.11,25.36,27.64,29.9]){
    const ceil=x<24.58?6.5654-.03671*x-.0026*19.19+.004:5.6
    const edge=x<24.58?24.89:25.27
    bar(x-.068,x+.068,ceil-.232,ceil,19.19,edge,0xadaea9)
  }
  return true
}
// 109の段差のある店舗列のうち最もリングに張り出す棟。RL-out22、06OC95794・95890。
function eastShop({meshes,local,quad,info}){
  const g=meshes.find(m=>m.userData.label==='3-1-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[]
  for(let j=0;j<ix.length;j+=3){
    const tri=[0,1,2].map(k=>local(p,ix[j+k]))
    if(!tri.every(([x,y,z])=>Math.min(Math.abs(x+68.236),Math.abs(x+30.81))<.014&&Math.abs(z+14.148)<.014&&y<4.79))continue
    if(tri.some(q=>q[1]<0)&&tri.some(q=>q[1]>4.76))cut.push(j)
  }
  if(cut.length!==2)return
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const left=30.81,right=68.236,b=-.023,H=4.769,front=13.69,cap=14.19,lintel=3.19
  const P=(u,y,z)=>[-u,y,-z]
  function plane(l,r,y,h,z,c){quad(P(l,y,z),P(r,y,z),P(r,h,z),P(l,h,z),c)}
  function ends(l,r,y,h,z,Z,c){
    for(const x of [l,r])quad(P(x,y,z),P(x,h,z),P(x,h,Z),P(x,y,Z),c)
    for(const v of [y,h])quad(P(l,v,z),P(r,v,z),P(r,v,Z),P(l,v,Z),c)
  }
  function strip(l,r,y,h,z,Z,c){plane(l,r,y,h,Z,c);ends(l,r,y,h,z,Z,c)}
  const metal=0x3b3c41,lip=0x45464c,black=0x202128,silver=0x9c9b9c,glass=0x37373f
  // 低いコントラストの折板。明暗を交互に塗らず、山と谷を分ける。
  function folds(l,r,y,h,z,c){
    if(h<=y||r<=l)return
    const steps=Math.round((r-l)/.173)
    for(let i=0;i<steps;i++){
      const x=l+(r-l)*i/steps,a=l+(r-l)*(i+.5)/steps,u=l+(r-l)*(i+1)/steps
      quad(P(x,y,z),P(a,y,z+.013),P(a,h,z+.013),P(x,h,z),c)
      quad(P(a,y,z+.013),P(u,y,z),P(u,h,z),P(a,h,z+.013),c)
    }
  }
  folds(left,right,lintel,H,cap,lip)
  ends(left,right,lintel,H,14.146,cap,lip)
  quad(P(left,lintel,front),P(right,lintel,front),P(right,lintel,14.146),P(left,lintel,14.146),black)
  for(const x of [left,right])quad(P(x,b,front),P(x,lintel,front),P(x,lintel,14.148),P(x,b,14.148),metal)
  let cursor=left
  // 3組の2枚窓、扉、連続窓。点群の欠けとVRの両方に合わせた位置。
  for(const [l,r,y,h,panes]of [[35.54,37.5,.82,2.53,2],[40.22,42.14,b,2.33,0],[45.17,47.13,.82,2.53,2],[47.51,49.5,.82,2.53,2],[54.43,67.17,.065,3.115,16]]){
    folds(cursor,l,b,lintel,front,metal)
    folds(l,r,b,y,front,metal)
    folds(l,r,h,lintel,front,metal)
    const finish=panes===16?silver:black
    ends(l,r,y,h,front-.11,front+.035,finish)
    plane(l,r,y,h,front-.11,panes?glass:0x37383d)
    if(panes){
      const bottom=panes===16?.455:.062
      strip(l,r,y,y+bottom,front-.11,front+.035,finish)
      strip(l,r,h-.078,h,front-.11,front+.035,finish)
      for(let i=0;i<=panes;i++){
        const x=l+.038+(r-l-.076)*i/panes
        strip(x-.038,x+.038,y+bottom,h-.078,front-.11,front+.035,finish)
      }
    }else{
      strip((l+r)*.5-.016,(l+r)*.5+.016,b,h,front-.11,front-.096,black)
      for(const x of [l+.2,r-.2])strip(x-.046,x+.046,.97,1.061,front-.11,front-.058,black)
    }
    cursor=r
  }
  folds(cursor,right,b,lintel,front,metal)
  return true
}
// 193の南・東。LwdURHFqjV0 1秒、5秒と06OC95882C。庇と裏側は原形状を残す。
function sushi({meshes,local,quad,info}){
  const geom=meshes.find(m=>m.userData.label==='3-35-0')?.geometry
  if(!geom?.index)return
  const ix=geom.index.array,p=geom.attributes.position,front=[],east=[]
  for(let j=0;j<ix.length;j+=3){
    const t=[0,1,2].map(k=>local(p,ix[j+k]))
    if(t.every(([x,y,z])=>Math.abs(x+13.593)<.011&&Math.abs(z)<7.62&&y<6.1))front.push(j)
    if(t.every(([x,y,z])=>Math.abs(z-7.601)<.011&&x>=-13.61&&x<=14.24&&y<6.1))east.push(j)
  }
  if(front.length!==90||east.length!==196)return
  info.venue=geom.attributes.venue.getX(ix[front[0]])
  for(const j of [...front,...east])ix[j+1]=ix[j+2]=ix[j]
  geom.index.needsUpdate=true
  const mirror=0x7d919d,glass=0x384850,screen=0x8799c6,alloy=0x363c40,seal=0x272c30
  function plane(east){
    const point=(a,y,k=0)=>east?[a,y,7.601+k]:[-13.593-k,y,a]
    function panel(l,r,y,h,k,t){quad(point(l,y,k),point(r,y,k),point(r,h,k),point(l,h,k),t)}
    function rim(l,r,y,h,k,K,t){
      for(const a of [l,r])quad(point(a,y,k),point(a,h,k),point(a,h,K),point(a,y,K),t)
      for(const a of [y,h])quad(point(l,a,k),point(r,a,k),point(r,a,K),point(l,a,K),t)
    }
    function frame(l,r,y,h,k,K,t){panel(l,r,y,h,K,t);rim(l,r,y,h,k,K,t)}
    function lights(x,y,h){
      for(let i=0;i<x.length-1;i++){
        const a=x[i],b=x[i+1]
        panel(a,b,y,h,-.052,glass)
        rim(a,b,y,h,-.052,0,seal)
        if(i)frame(a-.018,a+.018,y,h,0,.012,alloy)
      }
    }
    if(!east){
      panel(-7.601,-1.953,-.023,6.079,0,mirror)
      panel(-1.953,6.016,-.023,.048,0,alloy)
      panel(-1.953,6.016,2.833,3.472,0,alloy)
      panel(-1.953,6.016,4.97,6.079,0,mirror)
      lights([-1.953,-.38,1.237,2.85,4.449,6.016],.048,2.833)
      lights([-1.953,-.385,1.23,2.838,4.451,6.016],3.472,4.97)
      for(const n of [-1.953,-.38,1.237,2.85,4.449,6.016]){
        frame(n-.042,n+.042,.05,2.831,.013,.033,alloy)
        frame(n-.021,n+.021,3.472,4.97,.012,.022,0x8c9294)
      }
      frame(-1.966,6.024,3.45,3.495,0,.038,seal)
    }else{
      panel(-11.447,9.835,-.023,.116,0,alloy)
      panel(-11.447,9.835,5.036,6.079,0,mirror)
      panel(9.835,14.222,-.023,6.079,0,mirror)
      const bays=[-11.447,-9.701,-7.529,-5.755,-4.019,-2.283,-.55,1.192,2.928,4.662,6.4,8.135,9.835]
      lights(bays,.116,3.575)
      lights(bays,3.575,3.909)
      lights(bays,3.909,5.036)
      for(const y of [.116,3.575,3.909,5.036])frame(-11.447,9.835,y-.019,y+.019,-.008,.018,alloy)
      for(const x of bays)frame(x-.035,x+.035,.125,5.033,.018,.046,alloy)
    }
    // 角を回り込む表示器。LEDの下は腰板で、覆わない。
    const l=east?-13.593:6.016,r=east?-11.447:7.601
    panel(l,r,-.023,.547,0,0x94969a)
    panel(l,r,.547,5.702,0,screen)
    panel(l,r,5.702,6.079,0,mirror)
    for(const y of [.06,.547,5.702])frame(l,r,y-.018,y+.018,0,.023,alloy)
    for(const x of [l,r])frame(x-.016,x+.016,.064,6.079,0,.022,alloy)
    // 既存立面と実写で確認できる入口上部の英字と扉脇の縦格子。
    if(!east){
      for(let i=0;i<9;i++)frame(-.513+.158*i,-.459+.158*i,.064,2.829,.037,.111,0x84796a)
      const chalk=0xebeeed
      function pen(x,y,X,Y){
        const h=.056/Math.hypot(Y-y,X-x),m=h*(Y-y),n=h*(x-X)
        const q=(x,y,t,d)=>point(x+t*m,y+t*n,d+.071)
        quad(q(x,y,1,-.012),q(X,Y,1,-.012),q(X,Y,-1,-.012),q(x,y,-1,-.012),chalk)
        for(const t of [-1,1])quad(q(x,y,t,-.043),q(x,y,t,-.012),q(X,Y,t,-.012),q(X,Y,t,-.043),0x898988)
      }
      function path(x,a){for(let i=2;i<a.length;i+=2)pen(x+a[i-2],3.88+a[i-1],x+a[i],3.88+a[i+1])}
      const S=[.4,.47,.29,.54,.12,.54,.02,.47,.02,.36,.1,.3,.33,.25,.4,.18,.4,.08,.3,.004,.1,.004,0,.07]
      path(.657,S);path(1.27,[0,.58,0,.17,.05,.05,.14,0,.31,0,.409,.05,.45,.15,.45,.58])
      path(1.95,S);path(2.56,[0,0,0,.58]);path(2.56,[.43,0,.43,.58]);path(2.56,[0,.3,.43,.3])
      path(3.226,[0,0,0,.58])
      path(3.46,[0,0,0,.54,.29,.54,.39,.47,.39,.34,.3,.265,0,.265])
      path(3.46,[.21,.265,.42,0])
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10,b=(i+1)*Math.PI/10
        pen(4.495+.263*Math.cos(a),4.157+.269*Math.sin(a),4.495+.263*Math.cos(b),4.157+.269*Math.sin(b))
      }
    }
    // 南面の鏡面と東面の窓。後者の店名はガラスの手前の枠の中に収める。
    const cx=east?-8.672:-4.75,cy=east?4.018:3.592
    const letter=(x,y,k)=>point(cx+(x-cx)*(east?.89:1),cy+(y-cy)*(east?.89:1),east?k-.048:k)
    for(const sign of [-1,1]){
      const arc=(i,r,k)=>letter(cx+r*Math.cos(.411+i*(Math.PI-.822)/30),cy+sign*r*Math.sin(.411+i*(Math.PI-.822)/30),k)
      for(let i=0;i<30;i++){
        quad(arc(i,.564,.052),arc(i,.697,.052),arc(i+1,.697,.052),arc(i+1,.564,.052),0xb5232b)
        for(const radius of [.564,.697])quad(arc(i,radius,.002),arc(i,radius,.052),arc(i+1,radius,.052),arc(i+1,radius,.002),0x751923)
      }
    }
    function stroke(a,b,c,d){
      const t=.033/Math.hypot(c-a,d-b),m=(d-b)*t,n=(a-c)*t
      const q=(x,y,s,z)=>letter(cx+x+m*s,cy+y+n*s,z)
      quad(q(a,b,1,.045),q(c,d,1,.045),q(c,d,-1,.045),q(a,b,-1,.045),east?0xe8e6e0:0x1c1e20)
      for(const v of [-1,1])quad(q(a,b,v,.001),q(a,b,v,.045),q(c,d,v,.045),q(c,d,v,.001),0x343738)
    }
    for(const [a,b,c,d]of [
      [-.674,.118,-.425,.118],[-.425,.125,-.52,-.046],[-.52,-.046,-.71,-.153],[-.525,-.018,-.404,-.154],
      [-.286,.129,-.169,.091],[-.308,.027,-.192,-.011],[-.301,-.136,-.127,-.091],[-.127,-.091,-.031,.072],
      [.054,.113,.337,.113],[.08,.137,.054,-.146],[.317,.14,.29,-.137],[.053,-.102,.312,-.102],[.423,.004,.709,.023]
    ])stroke(a+.14*b,b,c+.14*d,d)
  }
  plane(false);plane(true)
  return true
}
function finishSushi(g,light,id){
  const color=g.attributes.color,uv=new Float32Array(color.count*2)
  for(let j=0;j<color.count;j++){
    const c=Math.round(255*color.getX(j))*65536+Math.round(255*color.getY(j))*256+Math.round(255*color.getZ(j))
    uv[2*j]=c===0x7d919d?1:c===0x384850?2:c===0x8799c6?3:0
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(color.count).fill(id),1))
  const mat=light.material(0,null,[1,1,1],true,true,35)
  if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
    if(U.x>2.5){
      // 会期映像冒頭の滝の配色。水の筋は表示器の面内に限る。
      vec2 d=P.xz-vec2(-63.995,-154.497);
      vec2 f=vec2(dot(d,vec2(.08717518,-.996193)),dot(d,vec2(.996193,.08717518)));
      float x=f.x+13.593+f.y-7.601;
      float h=(P.y-.547)/5.155;
      // 東角LEDの落水。映像0.60～3.60秒の縦方向の移動を表示面の距離に換算。
      // 到達時間に沿って斑を落とす。外壁2面の角を同じ展開座標で通す。
      float down=max(0.,5.702-P.y);
      float delay=(sqrt(.52144+1.964*down)-.722)*1.01833;
      float phase=delay-time;
      float u=x+.017*sin(x*5.+phase*7.)+.008*sin(phase*17.-x*11.);
      float dx=fwidth(x),dt=fwidth(delay);
      float broad=1.-smoothstep(.028,.099,max(dx,dt*.73));
      float fine=1.-smoothstep(.009,.036,max(dx,dt*.64));
      float flow=noise2(vec2(u*13.84,phase*9.8));
      float lace=noise2(vec2(u*35.5+10.23,phase*17.75+.72*x));
      float thread=noise2(vec2(x*6.57,4.+phase*.71));
      float stria=.431+broad*(.312*flow+.311*thread)+fine*.461*lace;
      float foam=1.-smoothstep(.14,.305,h-.023*sin(x*8.+time*2.));
      float veil=(1.-.652*smoothstep(1.41,2.04,abs(x-.282)))*stria;
      result=mix(vec3(.175,.197,.422),vec3(.725,.796,1.),clamp(foam*.415+veil,0.,1.))*(1.-.4*night);
    }else if(U.x>.5){
      vec3 ray=reflect(-view,n);
      vec3 floorLight=vec3(.277,.252,.218)*(.98-.92*night);
      vec3 env=mix(floorLight,atmosphere(ray),smoothstep(-.04,.08,ray.y));
      float edge=pow(1.-sat(dot(n,view)),4.);
      result=mix(result,env,U.x<1.5?.75+.17*edge:.14+.41*edge);
    }
    gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`)
  return mat
}
// 205の西ゲート側。West-11〜14、06OC95871C、95872C・Dの点群。庇、両端、裏の壁は維持。
function westShop({meshes,local,quad,face,info}){
  const g=meshes.find(m=>m.userData.label==='3-44-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[]
  for(let j=0;j<ix.length;j+=3){
    const tri=[0,1,2].map(k=>local(p,ix[j+k]))
    if(!tri.every(([x,y,z])=>Math.abs(z+4.661)<.013&&Math.abs(x)<27.4&&y<3.215))continue
    if(tri.some(q=>q[0]<-27)&&tri.some(q=>q[0]>27)&&tri.some(q=>q[1]<0))cut.push(j)
  }
  if(cut.length!==2)return
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  // 手前から見た左右。軒付け根の2隅は元の切り欠きに揃える。
  const P=(u,y,z=0)=>[-u,y,-4.6615-z]
  const metal=0x707073,charcoal=0x292a30,dark=0x36343a
  const low=-.023,cap=x=>3.198-.00011*x
  const layer=(l,r,y,h,z,t)=>quad(P(l,y,z),P(r,y,z),P(r,h,z),P(l,h,z),t)
  function box(l,r,y,h,z,d,t){
    layer(l,r,y,h,d,t)
    for(const x of [l,r])quad(P(x,y,z),P(x,h,z),P(x,h,d),P(x,y,d),t)
    for(const b of [y,h])quad(P(l,b,z),P(r,b,z),P(r,b,d),P(l,b,d),t)
  }
  const axes=[-27.211,-18.22,-9.1,-.005,9.092,18.18,27.258]
  for(let i=0;i<axes.length;i++){
    const x=axes[i],a=i?x-.473:x,b=i===6?x:x+.473
    box(a,b,low,cap(x),0,.163,charcoal)
    for(let j=a+.051;j<b-.01;j+=.096)box(j-.013,j+.013,low,cap(x),.163,.178,0x303138)
    if(!i||i===6)face(P(x,cap(x)),P(i?27.381:-27.381,low),P(x,low),charcoal)
  }
  for(let i=0;i<6;i++){
    const l=axes[i]+.473,r=axes[i+1]-.473,s=(r-l)/8
    const slide=i===2||i===3||i===5
    const left=slide?(i===5?5:3):-5
    for(let j=0;j<8;j++){
      const a=l+s*j,b=a+s,door=j===left||j===left+1
      const silver=door?0xaaa8a6:metal
      const tint=i<3&&!door?0xadb3b4:dark
      layer(a,b,low,2.582,.032,tint)
      layer(a,b,2.582,cap(a),.032,i<3?0x626e73:dark)
      box(a+.026,b-.026,2.542,2.614,.032,.104,metal)
      box(a+.026,b-.026,low,door?.275:.116,.032,door?.132:.096,silver)
      if(door)box(a+.025,b-.025,2.443,2.541,.032,.137,silver)
      if(door&&i===5)box(a+.025,b-.025,2.618,3.008,.032,.137,silver)
    }
    for(let j=0;j<=8;j++){
      const x=l+s*j,door=slide&&j>=left&&j<=left+2
      const a=j===0?x:x-.026,b=j===8?x:x+.026
      box(a,b,low,cap(x),.032,.112,metal)
      if(door)box(a-.017,b+.017,low,2.542,.112,.152,0xa4a1a0)
    }
    box(l,r,low,.06,0,.031,charcoal)
    box(l,r,3.087,cap(r),.112,.153,0x35343b)
    if(i===2||i===4){
      const c=(l+r)*.5
      box(c-.032,c+.032,.05,3.18,.115,.251,0x202127)
    }
  }
  // West-13で読める帯を窓の外面に沿わせる。右の赤い帯の不明な区間は含めない。
  function ribbon(points,col){
    const line=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(-9.097+(x-432)/62.2,(187-y)/59.3,.038)))
    const p=line.getSpacedPoints(32),ends=[]
    for(let i=0;i<p.length;i++){
      const n=p[Math.min(i+1,32)].clone().sub(p[Math.max(i-1,0)]).normalize()
      const pt=p[i]
      ends.push([-1,1].map(t=>P(pt.x+t*.029*n.y,pt.y-t*.029*n.x,.039)))
      if(i)quad(ends[i-1][0],ends[i-1][1],ends[i][1],ends[i][0],col)
    }
  }
  ribbon([[217,145],[237,130],[256,131],[290,142],[306,132],[315,109],[307,93],[297,95],[297,111],[313,130],[332,132],[349,119],[368,82],[385,72],[398,70]],0xd9952a)
  ribbon([[465,103],[492,117],[512,117],[532,101],[550,92],[562,97],[578,129],[591,129],[607,118]],0x22688e)
  // 西側の窓の上部で確認できる2行目のみ。字形の輪郭を三角形に分割する。
  const words=[[257,117,[[[243,77,243,90,257,90,257,77]],[[232,25,221,25,204,77,202,79,182,25,171,25,197,89,195,97,192,103,186,108,177,107,177,116,180,117,192,116,199,109]],[[116,28,111,33,108,44,118,44,119,39,126,33,140,32,148,36,150,39,150,46,144,51,123,54,113,58,106,67,106,79,110,86,121,91,133,91,142,88,150,81,151,86,154,90,157,91,166,90,167,82,162,82,160,79,160,36,158,31,153,26,143,23,129,23,121,25],[150,57,150,70,148,74,141,80,135,82,125,82,118,78,116,74,116,69,122,62,127,60,144,58,148,56]],[[245,0,245,40,246,41,247,64,248,67,252,67,256,29,256,0]],[[82,0,82,90,92,90,92,0]],[[57,4,46,0,0,0,0,90,11,90,11,54,12,53,46,53,57,49,63,43,67,33,67,20,63,10],[11,10,12,9,41,9,49,12,54,17,56,23,56,30,54,36,48,42,42,44,12,44,11,43]]]],[370,120,[[[289,68,289,106,288,108,301,108,302,101,341,101,340,95,341,68],[301,79,302,78,327,78,328,89,327,90,302,90]],[[268,6,269,9,269,41,268,42,267,70,263,91,254,109,265,120,271,109,276,94,281,60,355,60,356,61,356,80,352,104,349,107,327,106,330,113,330,118,332,119,352,119,358,117,362,113,366,103,369,78,370,49,282,49,281,40,282,39,364,39,363,38,363,7,364,6],[281,18,282,17,350,17,351,28,350,29,282,29]],[[113,6,73,6,73,120,86,120,85,114,85,19,86,18,102,18,103,19,90,51,99,61,103,69,106,85,101,90,89,89,91,94,91,102,107,102,113,99,116,95,118,88,117,73,112,61,103,50,119,13]],[[59,1,56,3,42,6,25,8,5,8,4,9,8,19,20,19,21,18,31,19,30,27,3,27,3,38,11,39,11,50,0,51,0,62,11,63,11,75,3,76,3,87,4,88,6,87,30,87,31,88,31,101,30,102,3,104,4,117,50,111,67,107,67,96,48,100,42,99,42,88,43,87,67,87,68,88,68,76,62,75,62,63,70,62,70,51,62,50,62,39,68,38,68,26,67,27,43,27,42,26,43,16,66,12],[43,62,51,63,51,75,50,76,42,75,42,63],[23,62,31,63,31,75,30,76,22,75,22,63],[43,38,51,39,51,50,50,51,42,50,42,39],[23,38,31,39,31,50,30,51,22,50,22,39]],[[150,0,144,22,136,38,126,51,132,65,140,53,141,54,140,120,154,120,153,115,153,30,156,25,162,7,163,8,163,19,168,18,195,18,196,19,195,28,165,28,165,79,166,78,193,78,194,79,189,89,184,87,179,82,169,88,179,98,170,104,158,107,162,116,162,119,175,115,191,105,198,109,214,114,234,117,243,117,247,104,233,104,213,101,201,97,200,94,203,90,205,81,207,78,239,78,240,79,240,28,209,28,208,19,209,18,246,19,246,6,243,7,166,7,163,6,162,4],[208,58,209,57,226,57,227,67,226,68,208,68,207,67],[178,58,179,57,195,57,196,58,195,67,194,68,179,68],[208,39,209,38,226,38,227,46,226,47,209,47],[178,39,179,38,195,38,196,46,195,47,179,47]]]]]
  box(-5.61,-3.64,2.587,3.154,.159,.207,0x862827)
  for(const [i,[w,h,runs]]of words.entries()){
    const x=i?-4.57:-5.45,y=i?2.687:2.624,W=i?.821:.819,H=i?.23:.306
    for(const run of runs){
      const loops=run.map(poly=>{
        const vs=[]
        for(let k=0;k<poly.length;k+=2)vs.push(new T.Vector2(x+poly[k]/w*W,y+H*(1-poly[k+1]/h)))
        return vs
      })
      const pts=loops.flat().map(q=>P(q.x,q.y,.213))
      for(const [a,b,c]of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))face(pts[a],pts[b],pts[c],0xf8ede6)
    }
  }
  return true
}
// 120。公式RL-out29の入口右と、RL-out33の階段横。立体店名と店舗の躯体は既設。
function westRingShopPrint(meshes,light,frame,venue){
  const xyz=[],uv=[]
  function sheet(left,right,bottom,top,z,x,y,w,h){
    for(const i of [0,1,2,2,3,0]){
      const s=i===1||i===2?1:0,t=i>1?1:0,u=s?right:left
      xyz.push(u,t?top:bottom,z(u))
      uv.push((x+1+s*(w-2))/1024,1-(y+1+(1-t)*(h-2))/960)
    }
  }
  // 左から右に局所Xが減る。既存の前面より外に置く。
  const glass=x=>10.846+.00633*x-.043
  const wall=x=>-16.008+.00633*(x-25.112)-.064
  sheet(27.18,22.94,.38,2.39,wall,0,0,1024,480)
  sheet(-69.22,-69.84,1.09,1.91,glass,0,480,152,196)
  sheet(-69.15,-69.97,.73,1.03,glass,0,680,190,68)
  sheet(-69.44,-69.95,.38,.7,glass,0,752,130,80)
  sheet(-70.15,-71.03,.19,1.43,glass,192,480,224,316)
  sheet(-70.31,-70.88,1.53,1.83,glass,192,800,148,76)
  sheet(-71.18,-72.06,.2,2.29,glass,424,480,200,480)
  sheet(-72.26,-73.01,1.26,1.95,glass,632,480,264,240)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(xyz.length/3).fill(venue),1))
  geo.computeVertexNormals()
  const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
  tex.anisotropy=4
  const m=new T.Mesh(geo,mat)
  m.name='リング西店舗・階段横の料理と入口の掲示'
  m.position.copy(frame.position);m.rotation.copy(frame.rotation)
  m.onBeforeRender=(_r,_s,_c,_g,material)=>{
    if(material!==mat||tex.image)return
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=960
    const c=canvas.getContext('2d',{alpha:false})
    function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function oval(x,y,w,h,color,a=0){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
    }
    const brown='#593026',gold='#d58c38',ivory='#fff9df',red='#ad2735'
    box(0,0,1024,960,'#26242a')
    // 褐色枠、白い縦5区画。写真の皿と揚げ物の並びだけを作図する。
    box(6,7,1012,465,'#602820')
    for(let j=0;j<5;j++)box(19+198*j,26,191,432,j===2?'#fbf7ef':'#fffdf4')
    function dish(x,y,color,kind){
      oval(x,y+9,85,49,'#d5c1a9')
      oval(x,y,85,48,ivory)
      oval(x,y,74,40,color)
      for(let j=0;j<8;j++){
        const a=j*2.4+x*.011+y*.03,r=18+j*5,u=x+r*Math.cos(a),v=y+(.35+.09*kind)*r*Math.sin(a)
        oval(u,v,17,11,kind===0?(j%2?'#d2a34c':'#87502a'):kind===1?(j%2?'#edcb78':'#e5a654'):(j%2?'#c38540':'#80442d'),a)
        oval(u-4,v-4,7,3,'#ffdf9f91',a)
      }
      for(let j=0;j<4;j++)oval(x+36+j*5,y-20+j*7,9,4,'#73903a',j)
    }
    dish(114,105,'#bf6735',1);box(34,199,160,104,'#513429')
    for(let j=0;j<7;j++){
      oval(53+20*j,249+6*Math.sin(j),14,37,j%2?'#c9813c':'#9d4a26',.25)
      oval(48+20*j,228,9,6,'#e5bb6a')
    };dish(114,396,'#d4aa66',1)
    for(let j=0;j<3;j++){
      const x=310,y=101+j*139
      oval(x,y+22,74,27,'#ead6b6')
      for(let k=0;k<3;k++){
        const u=x+(k-1)*27,v=y-8+(k%2)*16
        oval(u,v,23,47,j===2?brown:gold,.83)
        oval(u-4,v-6,13,38,j===2?'#986137':'#f6b34e',.83)
      }
    }
    dish(511,276,'#8d4b29',2)
    for(let j=0;j<4;j++){
      box(438+j*39,356,27,78,j%2?'#e7ad5c':'#94a559')
      box(436+j*39,351,31,9,'#ebdebc')
    }
    dish(709,108,'#562c27',2);box(626,199,161,109,'#362024')
    for(let j=0;j<4;j++)oval(649+j*38,251,18,47,'#89502b',.25)
    for(let j=0;j<5;j++)oval(657+23*j,216+14*(j%2),14,6,'#a77238',.42);dish(709,394,'#9e4f24',2)
    dish(906,95,'#aa753c',1);dish(906,240,'#d3bb86',1);dish(906,393,'#8e4926',0)
    // 入口の赤い見出し、白い小掲示、隣の赤と青の大判。本文と人物の細部は判読保留。
    box(0,480,152,196,'#e7e4e0');box(0,480,152,52,red)
    box(0,680,190,68,'#eae9e5');box(95,680,3,68,'#6a6765')
    box(0,752,130,80,'#e3e6e8')
    box(192,480,224,316,'#928988');box(192,603,224,193,'#602b39')
    oval(273,682,75,112,'#ac1835',.51);oval(308,558,52,65,'#572f41',.48)
    box(192,800,148,76,'#e4be62');oval(249,835,30,33,'#a63139')
    box(424,480,200,480,'#303553')
    for(const [y,h,col] of [[492,43,'#897f9c'],[641,65,'#687693'],[757,41,'#aeb7d4'],[872,75,'#d7dee1']])box(430,y,188,h,col)
    for(let i=0;i<6;i++){
      for(let j=0;j<5;j++){
        const x=444+31*j,y=523+i*76+7*Math.sin(j+i)
        oval(x,y,11,16,['#d1a997','#9dbbcc','#675a79','#b98095'][(j+i*2)%4])
        oval(x,y-9,13,8,j%2?'#302438':'#655466')
      }
    }
    for(let i=0;i<5;i++)oval(16+i*28,565+(i%2)*28,13,19,i%2?'#473756':'#b58073')
    box(632,480,264,240,'#edf2fb');box(639,487,250,226,'#155bdd')
    oval(764,560,59,43,'white');oval(764,564,44,30,'#155bdd')
    c.font='bold 54px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('animate',764,677,219)
    tex.image=canvas;tex.needsUpdate=true
  }
  meshes.push(m)
}
// 120号棟のリング側。階段、外の客席、上部の折板は既存のまま。
function ringMarketGlazing(meshes,light,frame,venue){
  const xyz=[],uv=[]
  const fronts=[
    // 左端、右端、左端の壁面Z、窓割、入口の左枠
    [-26.34,-36.55,5.256,10,6],
    [-8.49,-26.22,.001,18,5],
    [9.50,-8.36,-5.326,18,11],
    [18.59,9.64,-10.467,9,6]
  ]
  function strip(row,x0,y0,w,h,point,lo,hi){
    for(const i of [0,1,2,2,3,0]){
      const s=i===1||i===2?1:0,t=i>1?1:0
      const [x,z]=point(s)
      xyz.push(x,t?hi:lo,z)
      uv.push((x0+1+(w-2)*s)/1536,1-(row*384+y0+1+(h-2)*(1-t))/1536)
    }
  }
  function elevation(row,x,w,point){
    strip(row,x,0,w,199,point,.14,3.34)
    strip(row,x,201,w,182,point,5.39,8.36)
  }
  for(const [j,[a,b,z,n]] of fronts.entries()){
    elevation(j,0,n*62,s=>[a+(b-a)*s,z+(b-a)*s*.00633-.041])
  }
  // 698-0 赤い暖簾の下がる折返し。右へ向かって局所Zが増す。
  elevation(0,1152,326,s=>[-26.32-.034*s,-.02+5.23*s])
  // 698-1 階下の右は黒い壁。上階の窓と回廊だけ延ばす。
  strip(1,1152,0,365,180,s=>[-36.55-6.69*s,5.15-.042*s],5.39,8.36)
  // 697-0 印刷と既存の戸枠の後ろに、ガラスの反射と店内の棚。
  strip(3,640,0,890,192,s=>[-64.82-15.69*s,10.824-.00633*(64.82+15.69*s)],.17,3.3)
  strip(3,640,199,890,180,s=>[-53.23-27.28*s,10.824-.00633*(53.23+27.28*s)],5.36,8.71)
  function gallery(a,b,z,end){
    const len=Math.hypot(a-b,end-z),n=Math.round(len/.137),bays=Math.ceil(len/7)
    const at=(u,v)=>[a+(b-a)*u/len+(z-end)*v/len,z+(end-z)*u/len+(b-a)*v/len]
    function post(u,w,h,H,v){
      strip(2,1200,10,44,60,s=>at(u+w*s,v),h,H)
    }
    post(0,len,5.34,5.405,.18)
    post(0,len,6.43,6.49,.18)
    for(let i=1;i<n;i++)post(i*len/n,.019,5.4,6.44,.165)
    for(let i=0;i<=bays;i++){
      const u=(len-.23)*i/bays
      post(u,.23,5.36,8.63,.16)
      strip(2,1260,10,44,60,s=>at(u,.16*s),5.36,8.63)
      strip(2,1260,10,44,60,s=>at(u+.23,.16*(1-s)),5.36,8.63)
    }
  }
  for(const [i,[a,b,z]] of fronts.entries()){
    const end=i?b:-43.24
    gallery(a,end,z-.062,z-.062+(end-a)*.00633)
  }
  gallery(-26.32,-26.354,-.02,5.21)
  strip(1,1152,189,365,189,s=>[-36.55-6.69*s,5.15-.042*s],.14,3.34)
  // 699-0 ガラス端の細い緑帯。折返しの外側。
  strip(2,1320,2,176,190,s=>[-8.41-.01*s,-5.34+.7*s],.14,3.34)
  gallery(-8.41,-8.45,-5.34,-.02)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(xyz.length/3).fill(venue),1))
  geo.computeVertexNormals()
  const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
  tex.anisotropy=4
  const shop=new T.Mesh(geo,mat)
  shop.name='リング側の店舗・うどんからビール醸造所まで'
  shop.rotation.copy(frame.rotation);shop.position.copy(frame.position)
  shop.onBeforeRender=(_renderer,_scene,_camera,_geometry,m)=>{
    if(m!==mat||tex.image)return
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=1536
    const c=sheet.getContext('2d',{alpha:false})
    const cream='#fff4db',steel='#777579',red='#9c2331',navy='#29385c'
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function oval(x,y,w,h,col){
      c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
    }
    function word(s,x,y,h,w){
      c.font='bold '+h+'px sans-serif';c.fillStyle=cream
      c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
    }
    // 料理の輪郭・色のみ。価格や品名は判読保留。
    function menu(x,y,w,h,k){
      c.save();c.translate(x,y);c.scale(w/60,h/90)
      rect(0,0,60,90,['#d7cfc1','#b8ad9c','#dfd3bf','#d6cbb5','#b5a495'][k%5])
      rect(0,0,60,6,k%3===0?red:'#665245')
      if(k<6){
        // 699-0 階段下に並ぶピザ。各面の具と焼き色を変える。
        oval(30,51,29,26,'#7b4934');oval(30,48,28,25,'#d69b52')
        oval(30,48,24,21,['#aa4530','#e3bc79','#c48b47','#d6893c','#c25632','#d7ac71'][k])
        for(let i=0;i<18;i++){
          const a=i*2.39+k,r=4*Math.sqrt(i)
          oval(30+Math.cos(a)*r,48+Math.sin(a)*r,2+i%4,2+k%3,
            ['#993c20','#f3cf88','#627139','#a45e32','#f8d79d'][(i*(k+1)+k)%5])
        }
      }else if(k===6||k===7){
        oval(30,56,27,25,k===6?'#664034':'#322723')
        oval(30,49,27,21,k===6?'#cea85f':'#ffe4a9')
        if(k===6){
          c.strokeStyle='#ffe2a1';c.lineWidth=3
          for(let j=0;j<6;j++){c.beginPath();c.ellipse(28,46+j,17,7,.28*j,0,6);c.stroke()}
          for(let j=0;j<6;j++)oval(30+j*3,33+j%3*4,3,3,'#688035')
        }else for(let j=0;j<5;j++){
          rect(10+j*8,37+j%2*4,7,21,'#964c21');rect(11+j*8,40+j%2*4,5,15,'#db8f32')
        }
      }else if(k===8){
        rect(11,24,30,53,'#cd7926');rect(15,27,5,46,'#ffca63')
        oval(26,24,18,7,cream);oval(44,58,12,17,'#ae5b2a')
      }else{
        for(let j=0;j<3;j++){
          const u=18+24*((j+k)%2),v=20+26*j
          oval(u,v,17,12,'#eee2ce')
          for(let i=0;i<6;i++)oval(u+9*Math.cos(i*k),v+5*Math.sin(i*2),6-i%3,3+i%3,
            ['#76442b','#b65e30','#e2b04f','#596539','#9c693e'][(i+j+k)%5])
        }
      }
      c.restore()
    }
    function interior(n,seed){
      for(let j=0;j<n;j++){
        const x=62*j+5
        rect(x,51,53,131,j%3===0?'#302123':'#1e1d21')
        for(let i=0;i<4;i++){
          const y=80+i*27
          for(let k=0;k<6;k++){
            const h=4+(j*29+k*13+i*7+seed)%17
            rect(x+8*k+2,y-h,4+h%4,h,['#6b4c3c','#483732','#776559','#453a40','#35333b'][h%5])
          }
          rect(x,y,53,3,'#241c1d')
        }
        rect(x,51,53,28,'#12151b99')
        if((j+seed)%3===0)rect(x+10,55,19,3,'#e5aa61')
        rect(x,82,53,14,'#a5c5d424')
        rect(x+4,51,6,127,'#beccda20')
      }
    }
    function glass(n,door){
      const w=n*62
      rect(0,0,w,199,'#282630');rect(0,201,w,182,'#25262b')
      for(const top of [0,201]){
        const h=top?182:199
        const glaze=c.createLinearGradient(0,top,0,top+h)
        glaze.addColorStop(0,'#181922');glaze.addColorStop(.36,'#3d3938')
        glaze.addColorStop(.44,'#25242b');glaze.addColorStop(1,'#463834')
        rect(0,top,w,h,glaze)
        for(let j=0;j<n;j++){
          const x=j*62
          rect(x+3,top+6,55,32,'#22212c')
          rect(x+3,top+43,55,31,'#7695a02d')
          rect(x+4,top+43,5,h-48,'#bcd1df16')
          rect(x,top,4,h,steel)
        }
        rect(w-4,top,4,h,steel)
        for(const y of [top,top+38,top+h-5])rect(0,y,w,5,steel)
      }
      const x=door*62
      rect(x,43,125,151,'#292427')
      for(const u of [x,x+62,x+121])rect(u,42,6,153,'#8f8680')
      for(const u of [x+53,x+73])rect(u,105,3,32,'#cbc1aa')
      rect(x,179,126,15,'#827977')
      rect(x,43,126,9,'#847d76')
    }
    function banner(x,s,col){
      Array.from(s).forEach((t,i)=>{
        if(t===' ')return
        rect(x+i*51,207,46,32,typeof col==='string'?col:col[i%2])
        word(t,x+i*51+23,224,26,40)
      })
    }
    function flag(x,german){
      for(let j=0;j<3;j++)if(german)rect(x,207+j*11,44,11,['#19171b','#ad2631','#d09b33'][j])
      else rect(x+j*15,207,15,33,['#276345',cream,red][j])
    }
    rect(0,0,1536,1536,'#29282b')
    for(const [i,[,,,n,door]]of fronts.entries()){
      c.save();c.translate(0,384*i);glass(n,door)
      interior(n,i)
      const dx=door*62
      rect(dx+6,59,116,117,'#291e23ba')
      rect(dx+59,51,6,127,steel)
      for(const u of [dx+51,dx+72])rect(u,103,3,33,'#a59b90')
      rect(dx+8,85,26,13,'#67889788')
      if(i===0){
        banner(44,'EN冷えて',navy);banner(335,'RAMEN',red)
        for(let j=0;j<3;j++)for(let k=0;k<4;k++){
          const x=130+48*k,y=58+42*j
          rect(x,y,44,39,'#574d47')
          oval(x+23,y+25,17,6,'#aaa39d')
          oval(x+22,y+20,13,6,['#8f4631','#d3b777','#b38f60','#8b7247'][(j+k)%4])
        }
        for(const x of [258,566]){
          const y=x===258?67:115
          rect(x,y,47,72,'#c79b72');oval(x+23,y+43,19,22,'#263859')
          oval(x+22,y+22,10,13,'#d7a787');oval(x+22,y+13,11,6,'#272330')
        }
        rect(320,103,38,25,'#958f85');rect(320,104,38,6,red)
        menu(11,71,41,98,11)
      }else if(i===1){
        flag(132,false);banner(186,'SLICE PIZZA',['#235844','#842236']);flag(755,false)
        for(let j=0;j<6;j++)menu(46+j*62,113,60,73,j)
        menu(789,60,50,123,12);menu(849,80,54,98,8)
      }else if(i===2){
        // 701-2の赤い灯りと699-0右端の明るい戸枠
        for(const x of [86,154,199]){
          rect(x,24,40,10,'#982532');rect(x+7,27,21,3,'#f26d56')
          rect(x,49,40,9,'#83242c')
        }
        for(const j of [6,7,8,9])menu(j*62+5,61+(j%3)*9,50,110-(j%2)*22,9+j)
        rect(618,63,54,119,'#917055');menu(621,71,49,95,13)
        rect(752,55,45,115,'#a3744755')
        menu(815,53,50,91,14);menu(949,48,45,132,18)
        rect(1092,48,23,144,'#808e34')
      }else{
        flag(8,true);banner(48,'世界最古',navy);banner(249,'ビール醸造所',navy)
        menu(316,63,54,66,19);rect(316,62,54,23,red)
        menu(499,55,50,130,21)
      }
      c.restore()
    }
    c.save();c.translate(1152,0);glass(5,3);interior(5,5)
    banner(44,'ITAL',['#255b48','#842236'])
    rect(4,42,55,145,'#e7b747')
    menu(7,52,49,125,10)
    menu(66,115,55,70,6);menu(128,114,56,71,7)
    menu(190,113,55,72,20);menu(251,61,53,122,22)
    for(const [x,s]of [[121,'うどん'],[183,'かつ丼']]){
      rect(x,55,61,36,red);word(s,x+30,73,19,58)
    }
    for(let j=0;j<3;j++)oval(122+j*30,38,10,11,j===1?'#f6be69':'#f8e4c3')
    c.restore()
    // 上階に続くガラス、銀色の支柱と手摺。余白を同じ画像内で使用。
    rect(1152,384,365,180,'#231f26')
    for(let j=0;j<7;j++)rect(1152+j*56,384,4,180,steel)
    rect(1200,778,44,60,'#a8a8a9');rect(1260,778,44,60,'#73747c')
    c.save();c.translate(640,1152);c.scale(890/930,.96);interior(15,4)
    for(const j of [2,10]){
      rect(j*62,51,122,119,'#291f2499')
      rect(j*62+6,79,113,19,'#b0c4d22b')
      for(const x of [53,70])rect(j*62+x,98,3,29,'#ab9883')
    }
    c.restore()
    rect(640,1351,890,180,'#242128')
    for(let j=0;j<37;j++){
      const x=655+j*24
      rect(x,1352,2,23+j%5*6,steel)
      oval(x,1381+j%5*6,6+j%4,8+j%3,['#836049','#915657','#325775','#ceb37b','#947f79'][j%5])
      rect(x-8,1426,17,6,j%3===0?'#ffe2a7':'#504744')
      rect(x-10,1445,21,61,'#ae9e8a23')
    }
    rect(1152,573,365,189,'#25242b')
    for(let j=0;j<54;j++)rect(1152+j*6.7,573,1.5,189,'#33313a')
    rect(1427,592,70,169,'#16151b')
    rect(1431,596,52,163,'#493d38')
    rect(1320,770,176,190,'#80913d')
    for(let j=0;j<3;j++){
      rect(1327+j*56,773,44,181,['#b4af48','#7d9737','#dea446'][j])
      oval(1350+j*56,861+j*13,16,38,j===0?'#ddaf44':'#b96c3d')
    }
    tex.image=sheet;tex.needsUpdate=true
  }
  meshes.push(shop)
}
// 120。RL-out28〜30 実写のAFRICAN FOOD&GOODS。北面のmarketNorth、階段と庇は既設。
// RL-out29〜33。元の斜面の下面を残し、上面と板状の柵を段と縦格子に置き換える。
// 西端の一本は06OC95784C/Dの外縁と中間踊り場から復元。段数・格子の本数は推定。
function ringMarketStairs(g,local,quad){
  const ix=g.index.array,p=g.attributes.position
  if(ix.length!==566*3)return
  const spans=[
    [-64.81,-60.16,-58.58,-53.74,8.14,10.34,.44,2.91,5.54,48],
    [-19.69,-15.14,-13.56,-8.44,-2.64,-.44,.24,2.72,5.34,49],
    [24.87,30.06,31.59,36.87,-18.93,-16.73,.15,2.72,5.35,0]
  ]
  const sides=spans.map(()=>[])
  for(let j=0;j<ix.length;j+=3){
    const q=[0,1,2].map(k=>local(p,ix[j+k]))
    for(let i=0;i<2;i++){
      const [a,,,b,d,e,,,h]=spans[i]
      if(q.every(([x,y,z])=>x>a-.045&&x<b+.045&&y<h+.96&&z-.00633*x>d-.055&&z-.00633*x<e+.055)&&
        q.some(([x])=>x<b-.08))sides[i].push(j)
    }
  }
  if(spans.some((s,i)=>s[9]!==sides[i].length))return
  for(const line of sides)for(const j of line)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const at=(x,y,z)=>[x,y,z+.00633*x]
  for(const [a,b,c,d,i,o,low,mid,high,count]of spans){
    // 防滑材の縁、蹴上、ささら桁とその上の二段の笠木。
    function slope(l,r,y,Y,h,H,w,W,col){
      quad(at(l,y,w),at(r,Y,w),at(r,H,w),at(l,h,w),col)
      if(w===W)return
      quad(at(l,h,w),at(r,H,w),at(r,H,W),at(l,h,W),col+0x0c0c0c)
      quad(at(r,Y,W),at(l,y,W),at(l,h,W),at(r,H,W),col)
    }
    function span(l,r,h,H,n){
      if(!count)quad(at(l,h-.16,i),at(r,H-.16,i),at(r,H-.16,o),at(l,h-.16,o),0x565b62)
      for(let j=0;j<n;j++){
        const u=l+(r-l)*j/n,v=l+(r-l)*(j+1)/n
        const y=h+(H-h)*j/n,Y=h+(H-h)*(j+1)/n
        if(Y!==y)quad(at(u,y,i+.06),at(u,Y,i+.06),at(u,Y,o-.06),at(u,y,o-.06),0x7b8187)
        for(const [x,X,t]of [[u,u+.045,0xc9cbcc],[u+.045,v,0xa2a4a5]])
          quad(at(x,Y,i+.06),at(x,Y,o-.06),at(X,Y,o-.06),at(X,Y,i+.06),t)
      }
      const bars=Math.round((r-l)/.126)
      for(const z of [i+.052,o-.052]){
        slope(l,r,h-.17,H-.17,h+.19,H+.19,z-.058,z+.058,0x838993)
        for(const [offset,breadth] of [[.22,.029],[.737,.032],[1.036,.046]]){
          slope(l,r,h+offset,H+offset,h+offset+breadth,H+offset+breadth,z-.023,z+.023,0xb9c0c4)
        }
        for(let j=0;j<=bars;j++){
          if(j===bars&&r<d)continue
          const x=l+(r-l)*j/bars,y=h+(H-h)*j/bars
          const post=j%9===0||j===bars,w=post?.022:.009
          // 細い縦桟は斜め方向でも消えないよう二面にする。
          slope(x-w,x+w,y+.16,y+.16,y+1.05,y+1.05,z-w,z-w,post?0x8b959f:0x9fa7ae)
          quad(at(x+w,y+.16,z-w),at(x+w,y+.16,z+w),at(x+w,y+1.05,z+w),at(x+w,y+1.05,z-w),0x88919b)
        }
      }
    }
    span(a,b,low,mid,Math.round((b-a)/.299))
    span(b,c,mid,mid,1)
    span(c,d,mid,high,Math.round((d-c)/.299))
    // 最初の蹴上は現地の広場側に取り付ける。
    const n=Math.max(1,Math.round(low/.16))
    for(let j=0;j<n;j++){
      const x=a-(n-j)*.28,y=low*j/n,Y=low*(j+1)/n
      quad(at(x,y,i),at(x,Y,i),at(x,Y,o),at(x,y,o),0x858995)
      quad(at(x,Y,i),at(x,Y,o),at(x+.28,Y,o),at(x+.28,Y,i),0xadb2b5)
      for(const z of [i,o])quad(at(x,0,z),at(x,Y,z),at(x+.28,Y,z),at(x+.28,0,z),0x898f94)
    }
  }
}
function westRingShop({meshes,local,quad,face,info}){
  const g=meshes.find(m=>m.userData.label==='3-3-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[]
  for(let j=0;j<ix.length;j+=3){
    const q=[0,1,2].map(i=>local(p,ix[j+i]))
    if(q.every(([x,y,z])=>x< -53.17&&x> -80.55&&Math.abs(z-.00633*x-10.846)<.018)&&q.some(t=>t[1]>.5))cut.push(j)
  }
  if(cut.length!==10)return
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  ringMarketStairs(g,local,quad)
  const P=(u,y,d=0)=>[-u,y,10.846-.00633*u-d]
  function panel(a,b,h,H,z,col){quad(P(a,h,z),P(b,h,z),P(b,H,z),P(a,H,z),col)}
  function bar(a,b,h,H,z,Z,col){
    panel(a,b,h,H,Z,col)
    for(const x of [a,b])quad(P(x,h,z),P(x,h,Z),P(x,H,Z),P(x,H,z),col)
    for(const y of [h,H])quad(P(a,y,z),P(b,y,z),P(b,y,Z),P(a,y,Z),col)
  }
  const iron=0x404049,trim=0x727276,dark=0x292a2f,silver=0x9a999a
  const l=53.221,r=80.519,stair=64.819
  panel(stair,r,-.02,.16,0,dark)
  for(const [a,b,y,Y]of [[l,stair,-.02,4.625],[stair,r,3.32,4.475],[l,r,4.625,5.35],[l,r,8.72,11.327]]){
    const n=Math.round((b-a)/.172)
    for(let j=0;j<n;j++){
      const x=a+(b-a)*j/n,u=a+(b-a)*(j+.5)/n,v=a+(b-a)*(j+1)/n
      quad(P(x,y),P(u,y,.013),P(u,Y,.013),P(x,Y),iron)
      quad(P(u,y,.013),P(v,y),P(v,Y),P(u,Y,.013),iron)
    }
  }
  function windows(a,b,h,H,N,barY){
    panel(a,b,h,H,0,0x364049)
    for(let j=0;j<=N;j++){
      const x=a+(b-a)*j/N
      bar(Math.max(a,x-.034),Math.min(b,x+.034),h,H,0,.098,trim)
    }
    for(const y of [h+.044,barY,H-.044])bar(a,b,y-.044,y+.044,.098,.122,silver)
  }
  windows(l,r,5.35,8.72,30,7.924)
  windows(stair,r,.16,3.32,15,2.616)
  for(const j of [2,3,4,10,11,12]){
    const x=stair+(r-stair)*j/15
    bar(x-.062,x+.062,.167,2.569,.098,.139,trim)
    if(j===3||j===11){
      const span=(r-stair)/15
      bar(x-span,x+span,.18,.388,.139,.164,silver)
      bar(x-span,x+span,2.36,2.557,.139,.164,trim)
    }
  }
  // 外周の戸当たり、上の表示の前縁。原形状の庇に接する帯の範囲。
  bar(stair,r,3.281,3.412,.122,.174,dark)
  bar(61.15,79.75,5.33,5.407,0,.143,dark)
  const glyphs={"A":[74,91,[[21,0,21,4,0,90,24,90,25,79,27,74,45,74,47,78,48,90,73,90,51,0],[36,18,38,23,43,53,42,57,30,57,29,56,34,24]]],"F":[54,91,[[53,0,0,0,0,90,22,90,22,54,23,53,51,53,51,35,23,35,22,34,22,19,23,18,53,18]]],"R":[65,91,[[0,0,0,90,22,90,22,54,23,53,32,53,37,58,38,86,40,90,64,90,61,86,60,81,60,58,58,52,53,47,46,45,55,41,60,33,61,18,57,8,53,4,42,0],[23,16,34,17,38,22,38,31,31,38,23,38,22,37,22,17]]],"I":[24,91,[[0,0,0,90,23,90,23,0]]],"C":[63,94,[[25,0,13,4,6,11,4,15,0,33,1,69,6,83,12,89,24,93,39,93,49,90,58,81,62,67,62,56,40,56,39,72,37,76,34,78,28,77,26,75,24,69,24,24,25,20,30,15,36,16,39,22,39,34,61,34,61,21,57,10,49,3,39,0]]],"N":[64,91,[[0,0,0,90,21,90,21,36,22,35,38,90,63,90,63,0,42,0,42,54,41,55,37,44,26,1,25,0]]],"O":[65,94,[[25,0,20,1,12,5,7,10,3,18,0,34,1,67,5,80,13,89,25,93,39,93,47,91,54,87,61,76,64,61,63,25,59,13,49,3,39,0],[30,15,34,15,38,18,40,23,40,35,41,36,40,70,38,75,34,78,28,77,26,75,24,69,24,24,26,18]]],"D":[63,91,[[0,0,0,90,40,90,49,87,57,79,60,72,62,61,62,29,60,18,57,11,49,3,40,0],[23,16,33,17,37,21,38,25,38,39,39,40,38,65,37,69,31,74,23,74,22,73,22,17]]],"&":[80,93,[[16,5,10,13,9,25,11,31,17,41,6,50,2,57,0,65,1,75,5,83,9,87,17,91,22,92,35,92,42,90,49,86,54,91,79,91,67,75,74,64,77,54,77,47,59,47,57,55,55,58,44,44,58,30,60,18,57,10,51,4,40,0,28,0],[27,55,31,58,40,71,39,73,34,75,30,75,23,70,22,61],[37,12,41,16,42,19,40,24,33,30,27,21,27,17,30,13]]],"G":[63,94,[[14,4,6,12,1,27,0,62,1,63,1,72,4,82,11,90,20,93,32,93,39,91,46,84,47,85,47,92,62,92,62,43,32,43,32,58,40,58,41,59,39,74,34,78,30,78,27,76,24,68,24,25,27,17,30,15,35,15,39,19,40,30,62,30,62,23,59,13,51,4,40,0,27,0]]],"S":[63,94,[[24,0,16,2,10,5,6,9,1,21,1,33,3,40,11,49,31,58,37,63,38,72,33,78,28,78,22,72,22,65,0,65,0,75,3,83,9,89,13,91,22,93,38,93,49,90,54,87,59,81,62,71,61,56,57,49,52,44,27,32,23,26,23,21,27,16,33,15,38,21,38,27,59,27,59,18,56,10,50,4,38,0]]],"*":[25,30,[[5,1,0,7,0,11,3,14,8,13,10,15,12,26,14,29,16,29,21,21,20,17,24,11,20,8,17,2,12,3,9,0]]]}
  const line='AFRICAN FOOD&GOODS*'
  const widths=Array.from(line,t=>t===' '?.51:t==='I'?.411:t==='&'?.72:t==='*'?1.01:.972)
  const scale=18.23/widths.reduce((a,b)=>a+b)
  let start=61.35
  for(let k=0;k<line.length;k++){
    const t=line[k],step=widths[k]*scale
    if(t!==' '){
      const [W,H,loops]=glyphs[t]
      const height=t==='&'?.656:t==='*'?.884:1.007
      const y=5.407
      const shape=loops.map(loop=>{
        const points=[]
        for(let i=0;i<loop.length;i+=2)points.push(new T.Vector2(start+.065+loop[i]/(W-1)*(step-.13),y+height*(1-loop[i+1]/(H-1))))
        return points
      })
      const facets=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1)),pts=shape.flat()
      const at=(q,z)=>P(q.x,q.y,z)
      for(const [a,b,c]of facets)face(at(pts[a],.208),at(pts[b],.208),at(pts[c],.208),0xf6ca36)
      for(const loop of shape){
        for(let i=0;i<loop.length;i++){
          const a=loop[i],b=loop[(i+1)%loop.length]
          quad(at(a,.108),at(b,.108),at(b,.208),at(a,.208),0x997023)
        }
      }
    }
    start+=step
  }
  return true
}
// East-062・063と46-12。開口部だけを切り、上のロゴや通り抜けの膜は既存を保持。
function gateShop({meshes,local,quad,face,info}){
  const g=meshes.find(m=>m.userData.label==='3-46-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position
  // 軸、向き、奥行、両端位置、上下、サッシ割り
  const plans=[
    [2,1,14.737,7.387,21.433,.053,3.168,14],
    [2,1,25.589,-18.748,-9.142,.029,3.04,9],
    [0,1,-8.988,-25.412,-12.259,.029,3.04,13],
    [0,-1,7.18,-11.63,14.618,.078,3.171,26],
    [0,1,-.96,-7.421,14.035,.045,3.138,21],
    [2,1,7.556,-6.734,-1.204,.051,3.154,5]
  ]
  const cuts=plans.map(()=>[])
  for(let j=0;j<ix.length;j+=3){
    const t=[0,1,2].map(i=>local(p,ix[j+i]))
    for(const [i,[k,s,z,l,r,h,H]]of plans.entries()){
      if(!t.every(q=>Math.abs(q[k]-z)<.014&&Math.abs(Math.abs((k===2?q[0]:-s*q[2])-(l+r)*.5)-(r-l)*.5)<.018))continue
      if(Math.abs(Math.max(...t.map(q=>q[1]))-H)<.014&&Math.abs(Math.min(...t.map(q=>q[1]))-h)<.013)cuts[i].push(j)
    }
  }
  if(cuts.some(a=>a.length!==2))return
  info.venue=g.attributes.venue.getX(ix[cuts[0][0]])
  const base=new Map(cuts.flat().map(j=>[j,[0,1,2].map(q=>local(p,ix[j+q]))]))
  for(const j of cuts.flat())ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const iron=0x313035,black=0x1c1c24,trim=0x5a5450,wood=0x91654a
  const letters=[[625,95,[[[571,4,562,53,578,53,585,47,595,46,600,48,605,53,607,57,608,65,604,75,595,81,588,81,582,78,579,75,577,68,559,68,560,75,564,83,575,92,586,95,598,95,605,93,611,90,619,82,623,75,625,67,625,58,623,50,619,43,613,37,607,34,593,33,581,39,580,34,582,22,584,18,620,18,620,4]],[[445,3,437,5,432,8,426,14,422,21,418,36,418,62,422,77,426,84,432,90,440,94,455,95,463,93,468,90,475,83,479,75,482,63,482,35,479,23,475,15,468,8,460,4],[447,17,453,17,461,23,465,36,464,68,460,76,456,80,453,81,447,81,440,76,435,62,435,36,437,27,439,23]],[[76,3,105,46,74,93,95,93,116,62,136,93,159,93,127,46,156,3,135,3,117,31,114,29,98,3]],[[0,3,0,93,68,93,68,77,20,77,19,76,19,55,20,54,63,54,63,39,20,39,19,38,19,20,20,19,67,19,67,3]],[[504,7,494,19,491,29,491,38,507,38,510,24,516,18,519,17,525,17,530,19,535,25,536,34,532,42,527,47,506,61,494,73,489,85,489,93,553,93,553,78,512,78,511,77,520,68,537,57,547,48,553,35,553,25,551,18,543,8,533,3,517,2]],[[362,7,352,19,349,29,349,38,365,38,368,24,374,18,377,17,383,17,388,19,393,25,394,34,390,42,385,47,364,61,352,73,347,85,347,93,411,93,411,78,370,78,369,77,378,68,395,57,405,48,411,35,411,25,409,18,401,8,391,3,375,2]],[[223,4,215,2,168,2,168,93,187,93,187,61,188,60,220,59,227,56,236,47,240,34,238,19,234,12],[187,18,188,17,209,17,215,19,221,26,220,38,215,43,209,45,188,45,187,44]],[[287,0,271,5,264,10,257,18,250,34,249,56,252,68,256,76,265,86,281,94,300,95,309,93,319,88,329,78,336,63,338,53,338,43,336,32,329,17,320,8,305,1],[288,16,298,16,306,19,315,29,318,38,319,51,316,64,314,68,306,76,298,79,288,79,279,75,272,67,268,54,268,41,272,28,279,20]]]],[578,95,[[[515,3,515,93,578,93,578,77,535,77,534,76,534,3]],[[452,3,417,93,437,93,444,73,478,73,486,93,505,93,472,3],[461,25,463,27,473,56,472,59,450,59,449,58]],[[389,3,389,93,408,93,408,3]],[[256,3,256,93,275,93,275,3]],[[243,3,180,3,180,93,199,93,199,56,200,55,237,55,237,40,200,40,199,39,199,20,200,19,243,19]],[[167,3,104,3,104,93,123,93,123,56,124,55,161,55,161,40,124,40,123,39,123,20,124,19,167,19]],[[328,0,312,5,305,10,298,18,291,34,290,56,293,68,297,76,306,86,322,94,341,95,354,91,365,82,371,72,374,59,355,59,355,62,351,71,346,76,339,79,326,78,320,75,315,70,310,59,309,41,312,30,320,20,329,16,338,16,344,18,352,25,355,32,373,32,373,29,369,18,359,7,346,1]],[[38,0,22,5,15,10,8,18,1,34,0,56,3,68,7,76,16,86,32,94,51,95,60,93,70,88,80,78,87,63,89,53,89,43,87,32,80,17,71,8,56,1],[39,16,49,16,57,19,66,29,69,38,70,51,67,64,65,68,57,76,49,79,39,79,30,75,23,67,19,54,19,41,23,28,30,20]]]],[427,95,[[[359,3,359,93,427,93,427,77,379,77,378,76,378,55,379,54,422,54,422,39,379,39,378,38,378,20,379,19,426,19,426,3]],[[82,3,82,19,108,19,109,20,109,93,128,93,128,20,129,19,156,19,156,3]],[[267,2,267,93,286,93,286,58,287,57,311,57,316,59,320,63,322,68,323,84,325,93,344,93,341,83,341,70,339,61,336,56,328,50,332,48,338,42,341,36,342,23,336,10,331,6,321,2],[286,18,287,17,313,17,318,19,321,22,323,28,322,37,319,41,313,44,287,44,286,43]],[[201,0,185,5,178,10,171,18,164,34,163,56,166,68,170,76,179,86,195,94,214,95,223,93,233,88,243,78,250,63,252,53,252,43,250,32,243,17,234,8,219,1],[202,16,212,16,220,19,229,29,232,38,233,51,230,64,228,68,220,76,212,79,202,79,193,75,186,67,182,54,182,41,186,28,193,20]],[[22,2,13,7,7,13,4,19,3,31,5,38,12,46,19,50,42,56,52,60,57,65,58,69,57,73,51,79,45,81,34,81,26,78,21,73,18,64,0,64,1,74,6,83,10,87,22,93,31,95,46,95,58,92,67,87,74,78,76,71,76,62,73,54,67,47,60,43,39,38,25,33,22,29,22,22,29,16,41,15,49,18,52,21,55,29,73,29,72,20,67,11,56,3,44,0,31,0]]]],[237,111,[[[137,4,137,108,152,108,153,99,221,99,222,108,237,108,236,106,236,4,235,5,138,5],[152,19,153,18,220,18,222,20,222,84,221,85,153,85,152,84]],[[23,0,23,15,25,14,50,14,51,23,46,45,38,62,32,71,18,86,0,99,6,105,9,111,11,111,23,102,42,82,53,63,59,46,61,47,64,58,77,81,95,101,108,111,118,97,101,85,86,69,78,57,72,44,67,27,66,0,64,1,25,1]]]],[119,117,[[[51,0,52,23,50,25,4,24,4,38,8,37,46,37,47,38,43,46,33,60,17,76,1,87,0,90,5,95,8,101,28,85,37,75,51,53,52,54,51,117,66,117,66,65,65,64,65,53,66,52,81,75,95,89,108,99,111,100,114,94,119,88,118,86,103,77,84,59,70,38,71,37,115,38,115,24,67,25,66,24,66,0]]]]]
  for(const [i,[k,s,z,l,r,h,H,N]] of plans.entries()){
    const P=(u,y,a=0)=>k===2?[u,y,z+a]:[z+s*a,y,-s*u]
    function flat(a,b,y,Y,w,c){quad(P(a,y,w),P(b,y,w),P(b,Y,w),P(a,Y,w),c)}
    function bar(a,b,y,Y,w,W,c){
      flat(a,b,y,Y,W,c)
      for(const x of [a,b])quad(P(x,y,w),P(x,Y,w),P(x,Y,W),P(x,y,W),c)
      for(const t of [y,Y])quad(P(a,t,w),P(b,t,w),P(b,t,W),P(a,t,W),c)
    }
    const span=(r-l)/N
    for(const j of cuts[i]){
      const t=base.get(j)
      face(...t,i===0?0x392f2e:i===2?0x64646d:i===1?0x5c5c63:0x48474d)
    }
    for(let j=0;j<=N;j++){
      const x=l+span*j
      bar(Math.max(l,x-.031),Math.min(r,x+.031),h,H,0,.097,iron)
    }
    for(const y of [h+.05,H-.704,H-.05])bar(l,r,y-.049,y+.049,.097,.122,iron)
    if(i===1){
      const x=l+4.5*span
      bar(x-2.6,x+2.6,3.089,3.174,0,1.03,black)
      for(const a of [x-2*span,x+2*span])bar(a-.027,a+.027,h,H-.12,0,.126,black)
      for(const f of [-2,-1,0,1,2]){
        const a=x+span*f
        bar(a-.04,a+.04,h,H-.72,.126,.163,black)
      }
      bar(x-2*span,x+2*span,2.148,2.29,.131,.173,iron)
    }
    if(i===2){
      for(let j=3;j<8;j++){
        const a=l+j*span
        flat(a+.032,a+span-.032,h+.13,2.278,.012,0xa09f9f)
      }
    }
    if(i!==0)continue
    function lettering(key,x,y,a,b,dep,col){
      const [w,H,runs]=letters[key]
      for(const run of runs){
        const loops=run.map(poly=>{
          const v=[]
          for(let j=0;j<poly.length;j+=2)v.push(new T.Vector2(x+a*poly[j]/w,y+b*(1-poly[j+1]/H)))
          return v
        })
        const pts=loops.flat()
        for(const t of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))face(...t.map(u=>P(pts[u].x,pts[u].y,dep)),col)
      }
    }
    function strut(x,y,X,Y,d,front,width,c){
      const L=Math.hypot(X-x,Y-y),u=(Y-y)*width*.5/L,v=(x-X)*width*.5/L
      const path=[[x-u,y-v],[X-u,Y-v],[X+u,Y+v],[x+u,y+v]]
      quad(...path.map(([x,y])=>P(x,y,front)),c)
      for(let i=0;i<4;i++){
        const [a,b]=path[i],[e,f]=path[(i+1)%4]
        quad(P(a,b,d),P(e,f,d),P(e,f,front),P(a,b,front),c)
      }
    }
    // 黒い縦枠と木の筋交いの間の丸い列。読めない意匠は付けない。
    for(const [a,b]of [[7.56,8.87],[10.97,12.11],[17.32,18.58]]){
      strut(a,.22,b,2.9,.13,.197,.128,wood)
      strut(b,.22,a,2.9,.199,.252,.128,wood)
    }
    for(const [a,b]of [[8.94,10.94],[18.63,20.97]]){
      const dx=(b-a)*.25
      for(let j=0;j<=4;j++)bar(a+j*dx-.023,a+j*dx+.023,.39,3.056,.131,.21,iron)
      for(let j=0;j<=5;j++)bar(a,b,.46+.51*j,.51+.51*j,.21,.236,iron)
      for(let row=0;row<5;row++)for(let j=0;j<4;j++){
        const x=a+dx*(j+.5),y=.737+.51*row
        const edge=n=>P(x+.199*Math.sin(n*Math.PI/6),y+.195*Math.cos(n*Math.PI/6),.091)
        for(let n=0;n<12;n++)face(P(x,y,.182),edge(n),edge(n+1),0xd5d1c7)
      }
    }
    // 軒下の白い暖簾。中央の切れ込みを空け、折り目から離れない範囲に紋を付ける。
    bar(11.9,17.51,3.136,3.177,0,.306,trim)
    for(let j=0;j<4;j++){
      const a=11.97+j*1.377
      function curtain(t,upper){
        const x=a+t*1.363+(upper?0:(j%2?1:-1)*.156)
        return P(x,upper?3.156:1.554+.012*Math.cos(t*12),.3+(upper?0:.037*Math.sin(t*Math.PI*4)))
      }
      for(let h=0;h<12;h++)quad(curtain(h/12,0),curtain((h+1)/12,0),curtain((h+1)/12,1),curtain(h/12,1),0xebe8e6)
    }
    for(const x of [12.509,15.484]){
      const path=i=>[x+.319*Math.sin(i*Math.PI/14),2.234+.319*Math.cos(i*Math.PI/14)]
      for(let i=0;i<28;i++)strut(...path(i),...path(i+1),.337,.341,.046,black)
    }
    lettering(4,12.312,2.04,.395,.39,.342,black)
    for(const y of [1,-1])for(const x of [-1,1])strut(15.484,2.234+.203*y,15.484+.239*x,2.234,.337,.341,.033,black)
    // 元の看板の図柄と木目を保持。右側の判読できた文字と下面の4灯、入口の矢印。
    for(const [a,b]of [[7.18,11.78],[18.81,26.386]])bar(a,b,5.565,5.617,0,.048,0x795f52)
    bar(11.78,18.81,4.38,4.435,0,.036,0xb3ada6)
    for(const x of [11.78,18.77])bar(x,x+.039,4.435,6.429,0,.036,0xacaca9)
    bar(11.78,18.81,6.429,6.472,0,.036,0xcec9bf)
    bar(13.96,18.81,4.435,6.429,0,.011,0xc7c8c6)
    lettering(0,14.016,5.424,2.376,.334,.02,0x343243)
    lettering(1,14.016,4.896,2.238,.376,.02,0xbd3040)
    lettering(2,16.41,4.896,1.651,.376,.02,0x1170aa)
    for(const x of [12.38,14.19,16.068,18.022]){
      bar(x-.032,x+.032,4.019,4.103,0,.38,black)
      bar(x-.117,x+.117,4.063,4.203,.293,.452,black)
      flat(x-.098,x+.098,4.086,4.16,.455,trim)
    }
    bar(21.518,23.568,2.693,3.477,0,.014,0xc7c8c6)
    lettering(3,22.69,2.915,.703,.312,.027,black)
    strut(21.751,3.086,22.478,3.086,.016,.027,.043,black)
    for(const y of [-1,1])strut(21.746,3.086,21.988,3.086+.166*y,.016,.027,.042,black)
  }
  return true
}
// 229。Chowa-37〜39、ガラス間の暗い壁。別面のmeasuredBaysは保持。
function watersideEast({meshes,local,quad,face,info}){
  const g=meshes.find(m=>m.userData.label==='3-61-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[]
  for(let j=0;j<ix.length;j+=3){
    const t=[0,1,2].map(i=>local(p,ix[j+i]))
    if(t.every(([x,y,z])=>Math.abs(z)<.012&&(Math.abs(x-9.98)<.015||Math.abs(x-20.881)<.015)&&(Math.abs(y-3.044)<.012||Math.abs(y+.025)<.012)))cut.push(j)
  }
  if(cut.length!==2)return
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const metal=0x282832,dark=0x20202b,tile=0x191b26,white=0xe7e8eb
  const l=9.98,r=20.881,b=-.025,h=3.044
  const sheet=(x,z,u,d,c)=>quad([x,b,z],[u,b,d],[u,h,d],[x,h,z],c)
  for(let i=0;i<30;i++){
    const x=l+(r-l)*i/30,u=l+(r-l)*(i+1)/30
    sheet(x,0,x+.027,.022,metal)
    sheet(x+.027,.022,u-.027,.022,metal)
    sheet(u-.027,.022,u,0,dark)
  }
  function raised(path,z,d,c){
    const vs=path.map(([x,y])=>new T.Vector2(x,y))
    const point=(i,v)=>[path[i][0],path[i][1],v]
    for(const [a,b,c0] of T.ShapeUtils.triangulateShape(vs,[]))face(point(a,d),point(b,d),point(c0,d),c)
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length
      quad(point(i,z),point(j,z),point(j,d),point(i,d),c)
    }
  }
  // 43-1の案内板。輪郭は実写左上を基準に手で採寸。上端の手前を横切る白い日傘は含めない。
  raised([[11.12,1.117],[12.663,1.117],[12.663,2.531],[11.12,2.531]],.018,.065,tile)
  const mark=points=>raised(points.map(([x,y])=>[11.12+(x-17)*.034,2.531-(y-24)*.0316]),.065,.088,white)
  for(const x of [32.35,48.95])mark(Array.from({length:16},(_,j)=>[x+2.17*Math.cos(j*Math.PI/8),32.3+2.29*Math.sin(j*Math.PI/8)]))
  mark([[25.9,48.8],[25.9,40.2],[26.5,38],[28.8,36],[35.9,36],[38.1,37.7],[39,40],[39,48.8],[37.1,48.8],[37.1,41.4],[36.5,41.4],[36.5,62.5],[33.35,62.5],[33.35,49.3],[31.85,49.3],[31.85,62.5],[28.6,62.5],[28.6,41.4],[28,41.4],[28,48.8]])
  mark([[42,46.8],[43.7,39],[45.8,36.5],[51.8,36.5],[53.9,38.5],[56.1,46.7],[54.2,47.4],[52.1,40.8],[52,43.4],[54.8,51.8],[50.7,51.8],[50.7,62.5],[47.3,62.5],[47.3,51.8],[43.2,51.8],[46.1,43.4],[46,40.8],[43.75,47.4]])
  return true
}
// 256。Shinpo-41。元の面の掲示、庇と斜材、別面にある既存の前室は継承。
function watersideWest({meshes,local,quad,face,info}){
  const g=meshes.find(m=>m.userData.label==='3-84-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,doors=[4.215,14.088],found=[[],[]]
  for(let j=0;j<ix.length;j+=3){
    const t=[0,1,2].map(i=>local(p,ix[j+i]))
    for(const [k,x]of doors.entries()){
      if(t.every(([a,b,z])=>Math.abs(z)<.014&&Math.abs(Math.abs(a-x-.915)-.915)<.012&&Math.abs(Math.abs(b-1.1755)-1.2025)<.014))found[k].push(j)
    }
  }
  if(found.some(a=>a.length!==2))return
  info.venue=g.attributes.venue.getX(ix[found[0][0]])
  const iron=0x807d79,rim=0xc6c1bd,frame=0x454349,ink=0x2d3c46
  function rail(a,b,y,Y,z,Z,c){
    quad([a,y,Z],[b,y,Z],[b,Y,Z],[a,Y,Z],c)
    for(const x of [a,b])quad([x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z],c)
    for(const h of [y,Y])quad([a,h,z],[b,h,z],[b,h,Z],[a,h,Z],c)
  }
  // 側枠は元の扉の両端。左右4枚、中8枚、上の欄間と2口の照明ケース。
  for(const [a,b,n]of [[0,4.215,4],[6.044,14.088,8],[15.918,19.944,4]]){
    for(let j=0;j<=n;j++){
      const x=a+(b-a)*j/n
      rail(Math.max(0,x-.029),Math.min(x+.029,19.944),-.018,3.022,-.007,.082,iron)
    }
    rail(a+.029,b-.029,.018,.128,-.004,.061,iron)
  }
  for(const y of [2.378,2.978])rail(0,19.944,y-.039,y+.039,.082,.12,iron)
  for(const x of doors){
    const c=x+.915
    for(const a of [x+.051,c,x+1.779])rail(a-.047,a+.047,.025,2.338,-.009,.116,rim)
    rail(x,x+1.83,.024,.204,.116,.134,rim)
    rail(x,x+1.83,2.203,2.336,.116,.134,rim)
    rail(x,x+1.83,2.337,2.479,.119,.174,rim)
    rail(c-.037,c+.037,2.48,2.955,-.007,.082,iron)
    rail(c-.135,c+.135,2.803,2.97,0,.397,frame)
    rail(c-.113,c+.113,2.819,2.941,.397,.412,0xc4c2b6)
  }
  tableRow(face,quad,rail)
  // 会場写真で読める右側の二段の表示。右隣の献立と価格は読めない。
  rail(15.061,15.854,1.508,2.18,0,.024,0xe1dfdb)
  const glyphs={
    T:[[0,1,1,1],[.5,1,.5,0]],A:[[0,0,.45,1],[.45,1,.55,1],[.55,1,1,0],[.21,.38,.79,.38]],
    K:[[0,0,0,1],[0,.44,1,1],[.35,.65,1,0]],E:[[0,0,0,1],[0,0,1,0],[0,.51,.87,.51],[0,1,1,1]],
    O:[[0,.17,0,.83],[0,.83,.22,1],[.22,1,.78,1],[.78,1,1,.83],[1,.83,1,.17],[1,.17,.78,0],[.78,0,.22,0],[.22,0,0,.17]],
    U:[[0,1,0,.15],[0,.15,.22,0],[.22,0,.78,0],[.78,0,1,.15],[1,.15,1,1]]
  }
  for(const [word,x0,y0]of [['TAKE',15.127,1.931],['OUT',15.22,1.639]]){
    for(const [j,t]of Array.from(word).entries()){
      for(const [a,b,c,d]of glyphs[t]){
        const x=x0+j*.18+a*.118,y=y0+b*.153,X=x0+j*.18+c*.118,Y=y0+d*.153
        const k=.011/Math.hypot(X-x,Y-y),u=(Y-y)*k,v=(x-X)*k
        const points=[[x-u,y-v],[x+u,y+v],[X+u,Y+v],[X-u,Y-v]]
        quad(...points.map(q=>[...q,.029]),ink)
        for(let t=0;t<4;t++){
          const a=points[t],b=points[(t+1)%4]
          quad([...a,.024],[...b,.024],[...b,.029],[...a,.029],ink)
        }
      }
    }
  }
  return true
}
// 各棟の店先から見て右をX、通路をZとした座標。元の壁の頂点・庇・既製の搬入面を保持。
function promenadeParts(ctx,group,z,cap,selector,count){
  const {meshes,local,quad,face,front,block,info}=ctx
  const g=meshes.find(m=>m.userData.label==='3-'+group+'-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,targets=[]
  for(let j=0;j<ix.length;j+=3){
    const tri=[0,1,2].map(k=>local(p,ix[j+k]))
    if(tri.every(q=>Math.abs(q[2]-z)<.017)&&selector(tri))targets.push([j,tri])
  }
  if(targets.length!==count)return
  info.venue=g.attributes.venue.getX(ix[targets[0][0]])
  const dark=0x292a30,metal=0x55545a,glass=0x55575b,silver=0xb9b6b4
  function skin(color=glass){
    for(const [j,q]of targets){
      face(...q,color)
      ix[j+1]=ix[j+2]=ix[j]
    }
    g.index.needsUpdate=true
  }
  function rail(l,r,b,h,d,D,c){block(l,r,b,h,z+d,z+D,c)}
  // 片開きの寸法を仮定せず、採寸した区間ごとにガラス、縦材、上枠と方立を配分する。
  function frames(l,r,n,head,trim=metal,low=.048){
    const step=(r-l)/n
    for(let j=0;j<=n;j++){
      const x=l+step*j
      rail(Math.max(l,x-.029),Math.min(r,x+.029),low,cap,-.006,.098,trim)
    }
    for(const y of [low+.054,head,cap-.046])rail(l,r,y-.044,y+.044,.098,.122,trim)
  }
  function door(x,w,head,c=silver){
    for(const u of [x-w/2,x,x+w/2])rail(u-.047,u+.047,.04,head-.044,.008,.152,c)
    rail(x-w/2-.047,x+w/2+.047,.03,.227,.152,.177,c)
    rail(x-w/2-.047,x+w/2+.047,head-.153,head-.046,.152,.183,c)
  }
  function tie(x,y,Y,D,c=dark){
    const l=x-.022,r=x+.022,t=.026,a=z+.01,b=z+D
    rail(x-.061,x+.061,y-.059,y+.059,0,.063,c)
    const sides=[[a,y-t],[a,y+t],[b,Y+t],[b,Y-t]]
    for(const u of [l,r])quad(...sides.map(([v,h])=>[u,h,v]),c)
    for(let j=0;j<4;j++){
      const [u,h]=sides[j],[v,k]=sides[(j+1)%4]
      quad([l,h,u],[r,h,u],[r,k,v],[l,k,v],c)
    }
  }
  return {skin,frames,door,rail,tie,dark,metal,silver,targets}
}
const concourseWords={"EXPO2025":[491,74,[[[449,3,442,41,454,41,461,35,468,35,471,36,476,41,478,49,475,57,468,62,459,61,455,57,453,52,440,52,441,59,443,63,449,69,460,73,474,72,480,69,487,62,491,52,490,40,488,35,483,29,474,25,465,25,456,30,455,29,457,23,457,18,459,14,487,14,487,3]],[[397,5,392,9,388,15,386,21,386,29,398,29,401,18,407,13,413,13,417,15,420,19,421,27,419,31,412,38,402,44,391,53,385,63,384,72,434,72,434,61,403,61,402,60,411,51,425,42,432,34,434,28,434,19,430,10,424,5,415,2,405,2]],[[285,5,280,9,276,15,274,21,274,29,286,29,289,18,295,13,301,13,305,15,308,19,309,27,307,31,300,38,290,44,279,53,273,63,272,72,322,72,322,61,291,61,290,60,299,51,313,42,320,34,322,28,322,19,318,10,312,5,303,2,293,2]],[[176,4,169,2,132,2,132,72,147,72,147,47,148,46,173,45,181,41,185,36,188,27,187,16,183,9],[147,14,148,13,164,13,169,15,173,19,174,23,173,29,168,34,164,35,148,35,147,34]],[[60,2,82,34,82,36,58,72,74,72,90,48,92,49,106,72,124,72,100,37,100,34,122,2,106,2,91,24,77,2]],[[0,2,0,72,53,72,53,60,16,60,15,59,15,42,16,41,49,41,49,30,16,30,15,29,15,15,16,14,52,14,52,2]],[[348,1,339,5,334,10,331,16,328,29,328,45,331,58,334,64,339,69,348,73,358,73,369,68,376,57,378,49,378,25,376,17,369,6,358,1],[351,12,358,13,362,17,365,25,364,53,362,57,356,62,351,62,346,59,343,54,341,43,342,23,346,15]],[[225,0,211,5,202,14,198,22,196,30,196,45,200,57,204,63,211,69,220,73,236,74,250,69,259,60,263,52,265,44,265,31,260,16,251,6,241,1],[226,12,235,12,240,14,246,20,250,30,250,45,248,51,240,60,235,62,226,62,221,60,214,53,211,45,212,25,214,21,221,14]]]],"OFFICIAL":[451,74,[[[402,2,402,72,451,72,451,60,418,60,417,59,417,2]],[[352,2,326,72,340,72,345,58,347,56,373,56,379,72,394,72,368,2],[360,19,369,44,368,45,351,45,350,43,358,21]],[[303,2,303,72,318,72,318,2]],[[199,2,199,72,214,72,214,2]],[[189,2,140,2,140,72,155,72,155,43,156,42,184,42,184,31,156,31,155,30,155,15,156,14,189,14]],[[130,2,81,2,81,72,96,72,96,43,97,42,125,42,125,31,97,31,96,30,96,15,97,14,130,14]],[[255,0,241,5,232,14,228,22,226,30,226,45,230,57,234,63,241,69,250,73,266,74,279,69,286,62,290,54,291,46,277,46,274,55,269,60,264,62,253,61,244,53,241,45,242,25,244,21,251,14,256,12,264,12,269,14,275,20,276,24,291,24,287,13,282,7,276,3,270,1]],[[29,0,15,5,6,14,2,22,0,30,0,45,4,57,8,63,15,69,24,73,40,74,54,69,63,60,67,52,69,44,69,31,64,16,55,6,45,1],[30,12,39,12,44,14,50,20,54,30,54,45,52,51,44,60,39,62,30,62,25,60,18,53,15,45,16,25,18,21,25,14]]]],"STORE":[334,74,[[[281,2,281,72,334,72,334,60,297,60,296,59,296,42,297,41,330,41,330,30,297,30,296,29,296,15,297,14,333,14,333,2]],[[209,2,209,72,224,72,224,45,225,44,244,44,248,46,252,53,254,71,255,72,269,72,267,67,267,58,265,47,259,40,256,39,264,33,267,27,267,16,265,11,259,5,251,2],[224,14,225,13,248,14,251,17,253,22,251,30,245,34,225,34,224,33]],[[64,2,64,14,85,14,86,15,86,72,100,72,100,15,101,14,122,14,122,2]],[[157,0,143,5,134,14,130,22,128,30,128,45,132,57,136,63,143,69,152,73,168,74,182,69,191,60,195,52,197,44,197,31,192,16,183,6,173,1],[158,12,167,12,172,14,178,20,182,30,182,45,180,51,172,60,167,62,158,62,153,60,146,53,143,45,144,25,146,21,153,14]],[[16,2,11,5,4,13,3,26,5,31,10,36,16,39,40,46,45,51,45,57,39,62,27,63,21,61,16,56,15,50,0,50,1,57,4,63,10,69,16,72,24,74,37,74,45,72,51,69,56,64,59,58,59,45,57,41,49,34,21,26,17,22,17,17,22,12,33,11,38,13,42,17,43,22,57,22,56,14,49,5,40,1,24,0]]]],"入口":[185,86,[[[107,3,107,84,118,84,119,76,172,76,173,84,185,84,184,83,184,3,181,4,110,4],[118,15,119,14,172,14,173,15,173,65,172,66,119,66,118,65]],[[18,0,18,10,39,10,40,16,37,31,29,49,15,66,0,77,6,85,9,86,29,68,38,55,46,35,48,37,50,45,60,63,78,82,85,86,86,83,92,76,82,69,68,55,60,43,53,25,51,14,51,0]]]],"出口":[180,91,[[[102,7,102,88,113,88,114,80,167,80,168,88,180,88,179,87,179,7,176,8,105,8],[113,19,114,18,167,18,168,19,168,69,167,70,114,70,113,69]],[[3,8,4,10,4,42,34,42,35,43,35,75,34,76,11,76,10,75,10,52,11,51,0,51,0,91,10,91,11,86,70,86,71,91,81,91,81,50,71,50,70,51,71,53,71,75,70,76,46,76,45,75,45,43,46,42,78,42,77,36,78,8,67,8,67,31,66,32,46,32,45,31,45,1,46,0,34,0,35,4,35,31,34,32,15,32,14,31,14,8]]]],"KINTETSU":[487,74,[[[428,2,428,54,432,64,437,69,451,74,469,73,479,68,483,64,487,55,487,2,473,2,473,50,471,56,466,61,462,62,453,62,448,60,444,56,442,49,442,2]],[[296,2,296,14,317,14,318,15,318,72,332,72,332,15,333,14,354,14,354,2]],[[237,2,237,72,290,72,290,60,253,60,252,59,252,42,253,41,286,41,286,30,253,30,252,29,252,15,253,14,289,14,289,2]],[[170,2,170,14,191,14,192,15,192,72,206,72,206,15,207,14,228,14,228,2]],[[102,2,102,72,116,72,116,27,117,26,146,72,161,72,161,2,148,2,148,48,147,49,142,43,117,2]],[[72,2,72,72,87,72,87,2]],[[0,2,0,72,15,72,15,49,24,40,46,72,64,72,35,31,35,29,62,2,43,2,16,30,15,29,15,2]],[[374,2,369,5,362,13,361,26,363,31,368,36,374,39,398,46,403,51,403,57,397,62,385,63,379,61,374,56,373,50,358,50,359,57,362,63,368,69,374,72,382,74,395,74,403,72,409,69,414,64,417,58,417,45,415,41,407,34,379,26,375,22,375,17,380,12,391,11,396,13,400,17,401,22,415,22,414,14,407,5,398,1,382,0]]]],"西ゲート店":[489,94,[[[202,42,202,54,287,54,287,42]],[[445,25,445,55,444,56,424,56,424,94,434,94,435,90,471,90,472,94,482,94,482,56,456,56,455,55,455,46,456,45,486,45,486,36,456,36,455,35,455,25],[434,66,435,65,471,65,472,66,472,80,471,81,435,81,434,80]],[[0,7,0,18,1,17,29,17,30,18,30,28,29,29,5,29,5,94,15,94,16,88,73,88,74,94,84,94,84,29,59,29,58,28,58,18,59,17,88,17,89,18,89,7,86,8,3,8],[58,39,59,38,73,38,74,39,74,49,71,50,66,48,66,54,64,56,59,56,58,55],[15,65,16,64,19,66,23,71,32,63,36,56,39,39,48,38,49,39,49,61,52,64,65,65,70,63,73,58,74,59,74,78,73,79,16,79,15,78],[28,38,29,39,28,50,25,56,19,62,16,63,15,62,15,39,16,38],[40,17,49,18,49,28,48,29,39,28,39,18]],[[322,6,322,91,334,91,334,48,335,47,362,60,372,67,379,56,357,44,336,36,334,34,334,6]],[[172,4,168,5,166,7,174,21,173,23,150,23,149,24,132,24,131,20,137,8,125,5,123,13,116,27,109,37,99,47,109,54,116,47,125,34,149,34,150,35,148,49,142,63,131,74,125,78,115,82,121,88,123,92,132,88,142,81,152,70,159,54,162,34,186,34,186,23,175,23,174,22,179,20,180,17]],[[489,11,488,12,453,12,452,11,452,2,441,2,442,5,441,12,407,12,408,17,407,57,405,70,398,86,406,94,411,85,414,76,417,55,417,22,418,21,489,21]],[[179,2,186,16,193,14,189,5,185,0,182,0]]]],"JR西日本グループ":[833,95,[[[642,42,642,54,727,54,727,42]],[[50,9,36,9,37,15,37,68,35,74,29,78,21,78,18,77,14,73,12,68,1,72,0,74,2,78,10,86,19,89,31,89,41,85,46,80,49,72,49,14]],[[597,8,585,8,585,79,584,85,590,91,600,87,612,80,622,70,630,56,630,54,622,45,617,57,612,64,601,73,597,75,596,74]],[[571,9,560,9,559,8,558,9,559,10,559,29,558,30,558,43,555,58,549,71,539,82,548,90,558,80,564,69,567,60,570,38]],[[65,8,66,12,66,83,65,87,79,87,78,83,78,55,79,54,100,55,106,61,112,74,116,87,131,87,118,58,113,52,109,50,119,45,124,37,125,26,124,22,119,14,107,9],[78,21,80,19,105,20,111,25,112,28,111,37,106,42,100,44,80,44,78,42]],[[250,7,250,94,260,94,262,88,307,88,308,94,319,94,319,7],[261,52,262,51,307,51,308,52,308,77,307,78,262,78,261,77],[261,18,262,17,307,17,308,18,308,41,307,42,262,42,261,41]],[[140,7,140,18,141,17,169,17,170,18,170,28,169,29,145,29,145,94,155,94,156,88,213,88,214,94,224,94,224,29,199,29,198,28,198,18,199,17,228,17,229,18,229,7,226,8,143,8],[198,39,199,38,213,38,214,39,214,49,211,50,206,48,206,54,204,56,199,56,198,55],[155,65,156,64,159,66,163,71,172,63,176,56,179,39,188,38,189,39,189,61,192,64,205,65,210,63,213,58,214,59,214,78,213,79,156,79,155,78],[168,38,169,39,168,50,165,56,159,62,156,63,155,62,155,39,156,38],[180,17,189,18,189,28,188,29,179,28,179,18]],[[511,3,505,5,512,17,507,19,481,19,480,17,485,7,472,5,470,13,461,28,447,43,442,46,450,54,452,54,467,39,474,29,497,29,498,28,504,29,500,42,489,59,474,73,468,77,454,83,462,93,473,88,486,79,499,66,506,56,513,42,519,25,517,20,520,18,516,9]],[[378,3,379,8,379,18,378,19,342,19,341,18,341,30,342,29,371,29,372,31,361,48,346,63,338,69,345,78,360,65,361,66,361,76,362,75,378,75,379,76,378,95,389,95,389,76,390,75,406,75,407,76,409,65,425,78,431,68,419,60,405,46,395,31,396,29,427,29,428,30,428,18,427,19,390,19,389,18,389,3],[378,39,379,40,379,64,378,65,362,65,361,63,369,54],[389,38,396,50,408,64,407,65,390,65,389,64,389,43,388,42]],[[827,3,824,2,816,3,812,7,811,12,809,14,748,14,746,13,746,25,805,25,806,26,801,41,792,55,781,66,774,71,754,80,759,85,762,91,779,83,790,75,806,57,813,44,819,25,827,23,832,17,833,13,832,9],[820,6,825,7,829,13,828,16,823,20,820,20,815,16,815,10]],[[519,1,526,16,533,14,529,5,525,0]]]]}
function concourseLabel(face,key,x,y,w,h,z,color){
  const [W,H,parts]=concourseWords[key]
  for(const part of parts){
    const loops=part.map(path=>{
      const points=[]
      for(let i=0;i<path.length;i+=2)points.push(new T.Vector2(x+path[i]/W*w,y+h-h*path[i+1]/H))
      return points
    })
    const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),pts=loops.flat()
    const at=i=>[pts[i].x,pts[i].y,z]
    for(const t of tris){
      const [a,b,c]=t.map(i=>pts[i])
      if(Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))>1.5e-7)face(...t.map(at),color)
    }
  }
}
// 西ゲート K棟。既存の上部看板の前面は約5.23m。下の入口・出口はWest-04〜06に対応。
function gateK(ctx){
  const z=5.018,p=promenadeParts(ctx,44,z,3.277,t=>t.some(q=>q[1]<.09)&&t.every(q=>Math.abs(q[0])<48.15&&q[1]<3.46),4)
  if(!p)return
  const {skin,frames,door,rail,tie,dark,metal}=p
  skin(0x575660)
  frames(-47.95,47.95,92,2.397,0x48464b)
  for(const x of [-44.38,-9.38,-3.13])door(x,2.082,2.397)
  for(let i=0;i<=79;i++)tie(-47.4+i*1.2,4.186,3.442,2.724)
  const red=0xb92b38,blue=0x194865,cream=0xe6e3d6
  const label=(w,x,y,a,b,d,c)=>concourseLabel(ctx.face,w,x,y,a,b,z+d,c)
  const store=(x,y,w,h,d)=>{
    label('OFFICIAL',x,y,w*.561,h,d,red)
    label('STORE',x+w*.593,y,w*.407,h,d,blue)
  }
  for(const x of [-44.39,-2.75]){
    rail(x-2.15,x+2.15,4.704,5.284,.208,.251,cream)
    label('EXPO2025',x-.762,5.02,1.298,.146,.26,dark)
    store(x-.76,4.812,2.215,.155,.26)
  }
  rail(-10.41,-8.36,2.45,3.115,.106,.151,cream)
  store(-10.277,2.833,1.8,.152,.16)
  label('西ゲート店',-10.26,2.581,.777,.124,.16,dark)
  label('KINTETSU',-9.395,2.58,.901,.128,.16,dark)
  for(const x of [-11.047,-7.745]){
    rail(x-.35,x+.35,1.48,1.942,.007,.043,red)
    label('出口',x-.204,1.636,.412,.182,.051,cream)
  }
  rail(-4.162,-2.106,2.448,3.116,.112,.152,cream)
  store(-4.048,2.819,1.826,.149,.16)
  label('西ゲート店',-4.015,2.587,.661,.111,.16,dark)
  label('JR西日本グループ',-3.265,2.587,1.055,.111,.16,dark)
  rail(-2.056,-1.09,2.448,3.116,.112,.152,red)
  label('入口',-1.643,2.737,.425,.195,.16,cream)
  const arrow=[[-1.88,2.66],[-1.79,2.66],[-1.79,2.81],[-1.716,2.76],[-1.68,2.83],[-1.835,2.989],[-1.99,2.83],[-1.952,2.76],[-1.88,2.81]]
  for(const tri of T.ShapeUtils.triangulateShape(arrow.map(q=>new T.Vector2(...q)),[]))ctx.face(...tri.map(i=>[...arrow[i],z+.16]),cream)
  return true
}
// 西ゲート J棟。既設のW35の引戸と切り欠きは奥行・幅ともそのままにする。
// siteShellが切断した西端の手前、局所X=39.71までの3面に限って下地を入れ替える。
function gateJ(ctx){
  const p=promenadeParts(ctx,44,5.055,3.326,t=>{
    const a=Math.min(...t.map(q=>q[0])),b=Math.max(...t.map(q=>q[0]))
    return a< -47.88&&b>39.67&&b<39.75&&t.every(q=>q[1]<3.42)
  },3)
  if(!p)return
  const {skin,frames,door,rail,tie,metal,dark}=p
  skin(0x383943)
  // 店先、ガラス間の袖壁、右端の設備室前を分ける。
  const ends=[-47.93,-34.29,-23.11,-15.51,-6.27,6.38,14.8,21.1,28.83,35.75]
  const counts=[12,10,7,8,12,8,6,7,6]
  for(let i=0;i<counts.length;i++){
    const a=ends[i],b=ends[i+1]
    frames(a+.07,b-.07,counts[i],2.41,i<3?0x48484e:0x8a8886)
    if(i)rail(a-.07,a+.07,.009,3.317,0,.124,dark)
  }
  for(const [a,b]of [[-9.77,-7.507],[8.52,10.59],[16.94,18.99],[31.16,33.42]])door((a+b)*.5,b-a,2.41)
  for(const x of [17.984,32.29]){
    rail(x-1.011,x+1.011,2.485,2.958,.128,.172,0xd2cdc0)
    rail(x-.145,x+.145,3.111,3.33,0,.48,metal)
    rail(x-.121,x+.121,3.131,3.29,.48,.492,0xbbb8a8)
  }
  // 設備後方の庇で人通りから確認できない部分には手を加えない。
  return true
}
// 風の広場 H棟。市松の広告や閉店時の貼り紙は再現せず、開口側だけを置換。
function windH(ctx){
  const p=promenadeParts(ctx,26,8.056,2.923,t=>t.every(q=>q[1]<2.96)&&t.some(q=>q[0]>24.91)&&t.some(q=>q[0]<-16.91),2)
  if(!p)return
  const {skin,frames,door,rail,tie,metal,silver}=p
  skin(0x484851)
  const l=-16.982,r=24.94,w=(r-l)/36
  frames(l,r,36,2.228,0xa49f99)
  for(const j of [2,6,16,25,33]){
    const x=l+w*j
    door(x,w*2,2.228)
    rail(x-.166,x+.166,2.744,2.916,0,.381,metal)
    rail(x-.136,x+.136,2.77,2.879,.381,.394,0xb5b4a9)
  }
  for(const j of [4,9,15,20,24,28,32]){
    const x=l+j*w
    rail(x-.044,x+.044,.026,2.918,.123,.156,0x29272d)
  }
  // Kaze-71、73、74に見える欄間と横長のガラリ。点群に残る縦枠間のみ。
  for(const j of [8,22,30]){
    const x=l+j*w
    rail(x+.039,x+w-.039,2.287,2.81,.005,.029,0x31343b)
    for(let k=0;k<8;k++)rail(x+.042,x+w-.042,2.303+k*.062,2.332+k*.062,.029,.071,silver)
  }
  for(let j=0;j<35;j++)tie(l+.5+1.2*j,3.879,3.078,2.752)
  return true
}
// G棟。Kaze-76〜78で見えるサッシ、上の幕板、軒下の取り付け部。左端の折れはGMLのまま。
function windG(ctx){
  const p=promenadeParts(ctx,26,10.9396,2.996,t=>t.every(q=>q[1]<3.03&&q[0]>-17.8&&q[0]<20.83)&&t.some(q=>q[1]<.03),2)
  if(!p)return
  const {skin,frames,door,rail,tie,silver,metal}=p
  skin(0x4c4c54)
  const l=-17.76,r=20.783,w=(r-l)/32
  frames(l,r,32,2.236,0xaba7a4)
  for(const j of [3,8,16,23,29]){
    const x=l+w*j
    door(x,w*2,2.236)
    rail(x-.16,x+.16,2.817,2.992,.0,.386,metal)
    rail(x-.13,x+.13,2.85,2.975,.386,.397,0xc0bcaf)
  }
  for(const j of [6,12,18,26]){
    const x=l+w*j
    rail(x-.051,x+.051,.025,2.994,.123,.168,0x29272c)
  }
  for(const j of [5,14,25]){
    const x=l+j*w
    rail(x+.03,x+w-.03,2.289,2.885,.007,.03,0x262630)
    for(let k=0;k<9;k++)rail(x+.04,x+w-.04,2.307+k*.063,2.339+k*.063,.03,.072,silver)
  }
  // 既存の庇先端までの約3mを白い吊材で横切らないよう、黒い金物を実写の側に接合。
  for(let j=0;j<32;j++)tie(l+.6+1.2*j,4.054,3.151,2.731)
  return true
}
// EARTH TABLEの来場者側。GMLの6つの両開き戸だけを置換し、earth-serviceの搬入側、外の庇と斜材は触らない。
function earthFront(ctx){
  const z=6.82,ends=[[-19.095,-17.283],[-11.721,-9.91],[-4.467,-2.656],[2.767,4.579],[10.002,11.813],[17.174,18.985]]
  const p=promenadeParts(ctx,37,z,3.048,t=>t.every(q=>q[1]<2.38)&&ends.some(([a,b])=>t.every(q=>Math.abs(q[0]-a)<.014||Math.abs(q[0]-b)<.014)),12)
  if(!p)return
  const {skin,door,rail,frames,metal,dark}=p
  skin(0x3e3b3e)
  let last=-22.103
  for(const [i,[l,r]]of ends.entries()){
    const x=(l+r)*.5
    frames(last,l,i?6:3,2.352,0xa6a4a3)
    door(x,r-l,2.352,0xbcb9b6)
    for(const a of [x-.082,x+.082]){
      for(const y of [.871,1.42])rail(a-.016,a+.016,y,y+.028,0,.214,metal)
      rail(a-.014,a+.014,.846,1.467,.209,.237,0xaaa6a2)
    }
    rail(l,r,2.306,2.393,.099,.136,0xa9a6a4)
    rail(l,r,3.003,3.046,.085,.116,0xa9a6a4)
    rail(x-.146,x+.146,2.967,3.152,.47,.671,0x8e8a87)
    rail(x-.124,x+.124,2.962,2.997,.508,.648,0xd4ceba)
    last=r
  }
  frames(last,22.104,3,2.352,0xa6a4a3)
  // Mori-62とMori-61の欄間。正面文字とその台。ガラス奥の映り込みと小さい下段は転記しない。
  rail(-11.693,-9.94,2.403,2.993,-.002,.057,0x2c282c)
  rail(-4.438,-2.691,2.407,2.997,-.002,.057,0x272631)
  const table={"TERRACE":[472,74,[[[419,2,419,72,472,72,472,60,435,60,434,59,434,42,435,41,468,41,468,30,435,30,434,29,434,15,435,14,471,14,471,2]],[[295,2,269,72,283,72,288,58,290,56,316,56,322,72,337,72,311,2],[303,19,312,44,311,45,294,45,293,43,301,21]],[[204,2,204,72,219,72,219,45,220,44,239,44,243,46,247,53,249,71,250,72,264,72,262,67,262,58,260,47,254,40,251,39,259,33,262,27,262,16,260,11,254,5,246,2],[219,14,220,13,243,14,246,17,248,22,246,30,240,34,220,34,219,33]],[[132,2,132,72,147,72,147,45,148,44,167,44,171,46,175,53,177,71,178,72,192,72,190,67,190,58,188,47,182,40,179,39,187,33,190,27,190,16,188,11,182,5,174,2],[147,14,148,13,171,14,174,17,176,22,174,30,168,34,148,34,147,33]],[[67,2,67,72,120,72,120,60,83,60,82,59,82,42,83,41,116,41,116,30,83,30,82,29,82,15,83,14,119,14,119,2]],[[0,2,0,14,21,14,22,15,22,72,36,72,36,15,37,14,58,14,58,2]],[[371,0,357,5,348,14,344,22,342,30,342,45,346,57,350,63,357,69,366,73,382,74,395,69,402,62,406,54,407,46,393,46,390,55,385,60,380,62,369,61,360,53,357,45,358,25,360,21,367,14,372,12,380,12,385,14,391,20,392,24,407,24,403,13,398,7,392,3,386,1]]]],"NICHIREI":[434,74,[[[419,2,419,72,434,72,434,2]],[[354,2,354,72,407,72,407,60,370,60,369,59,369,42,370,41,403,41,403,30,370,30,369,29,369,15,370,14,406,14,406,2]],[[282,2,282,72,297,72,297,45,298,44,317,44,321,46,325,53,327,71,328,72,342,72,340,67,340,58,338,47,332,40,329,39,337,33,340,27,340,16,338,11,332,5,324,2],[297,14,298,13,321,14,324,17,326,22,324,30,318,34,298,34,297,33]],[[252,2,252,72,267,72,267,2]],[[178,2,178,72,193,72,193,42,194,41,222,41,223,42,223,72,237,72,237,2,223,2,223,28,222,29,194,29,193,28,193,2]],[[74,2,74,72,89,72,89,2]],[[0,2,0,72,14,72,14,27,15,26,44,72,59,72,59,2,46,2,46,48,45,49,40,43,15,2]],[[130,0,116,5,107,14,103,22,101,30,101,45,105,57,109,63,116,69,125,73,141,74,154,69,161,62,165,54,166,46,152,46,149,55,144,60,139,62,128,61,119,53,116,45,117,25,119,21,126,14,131,12,139,12,144,14,150,20,151,24,166,24,162,13,157,7,151,3,145,1]]]],"GF RAMEN LAB":[752,74,[[[693,2,693,72,732,72,740,70,745,67,750,61,752,54,750,42,746,37,739,33,744,30,748,24,748,13,746,9,742,5,732,2],[708,41,709,40,729,40,736,45,737,54,732,60,729,61,709,61,708,60],[708,14,709,13,730,14,734,19,734,24,730,29,727,30,709,30,708,29]],[[643,2,617,72,631,72,636,58,638,56,664,56,670,72,685,72,659,2],[651,19,660,44,659,45,642,45,641,43,649,21]],[[565,2,565,72,614,72,614,60,581,60,580,59,580,2]],[[463,2,463,72,477,72,477,27,478,26,507,72,522,72,522,2,509,2,509,48,508,49,503,43,478,2]],[[398,2,398,72,451,72,451,60,414,60,413,59,413,42,414,41,447,41,447,30,414,30,413,29,413,15,414,14,450,14,450,2]],[[307,2,307,72,321,72,321,25,322,24,339,72,351,72,368,23,369,24,369,72,383,72,383,2,362,2,361,3,347,48,345,50,328,2]],[[257,2,231,72,245,72,250,58,252,56,278,56,284,72,299,72,273,2],[265,19,274,44,273,45,256,45,255,43,263,21]],[[166,2,166,72,181,72,181,45,182,44,201,44,205,46,209,53,211,71,212,72,226,72,224,67,224,58,222,47,216,40,213,39,221,33,224,27,224,16,222,11,216,5,208,2],[181,14,182,13,205,14,208,17,210,22,208,30,202,34,182,34,181,33]],[[128,2,79,2,79,72,94,72,94,43,95,42,123,42,123,31,95,31,94,30,94,15,95,14,128,14]],[[15,5,6,14,2,22,0,30,0,45,3,55,8,63,15,69,29,74,39,74,45,72,54,65,56,72,65,72,65,34,36,34,36,45,51,45,52,46,49,55,44,60,39,62,30,62,25,60,18,53,15,45,16,25,18,21,25,14,30,12,38,12,43,14,48,19,50,24,64,24,63,18,60,12,53,5,40,0,29,0]]]]}
  for(const [key,x,y,w,h,c]of [['TERRACE',-11.338,2.752,1.036,.155,0xd62d35],['NICHIREI',-11.34,2.557,1.04,.154,0xd62d35],['GF RAMEN LAB',-3.978,2.651,1.149,.116,0xdddcd7]]){
    const [W,H,glyphs]=table[key]
    for(const shape of glyphs){
      const loops=shape.map(path=>{
        const vv=[]
        for(let j=0;j<path.length;j+=2)vv.push(new T.Vector2(x+w*path[j]/W,y+h-h*path[j+1]/H))
        return vv
      })
      const tris=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),pts=loops.flat()
      for(const t of tris){
        const [a,b,c0]=t.map(i=>pts[i])
        if(Math.abs((b.x-a.x)*(c0.y-a.y)-(c0.x-a.x)*(b.y-a.y))>1.5e-7)ctx.face(...t.map(i=>[pts[i].x,pts[i].y,z+.073]),c)
      }
    }
  }
  return true
}
// 迎賓館。中庭はレーザーの欠測域。周囲の35面と水平面の形は既存のGML境界から移す。
function guestHouse({meshes,local,quad,face,info}){
  const g=meshes.find(m=>m.userData.label==='3-46-0')?.geometry
  if(!g?.index)return
  const water=[],glass=[]
  for(const mesh of meshes){
  const geo=mesh.geometry
  if(!geo?.index)continue
  const ix=geo.index.array,p=geo.attributes.position
  for(let j=0;j<ix.length;j+=3){
    const t=[0,1,2].map(k=>local(p,ix[j+k]))
    if(!t.every(([x,y,z])=>Math.abs(x)<29&&Math.abs(z)<22&&y>.26&&y<3.365))continue
    if(t.every(q=>Math.abs(q[1]-.29)<.012))water.push([j,t,geo])
    else if(t.some(q=>q[1]<.31)&&t.every(q=>Math.min(Math.abs(q[1]-.29),Math.abs(q[1]-3.34))<.012))glass.push([j,t,geo])
  }
  }
  if(water.length!==32||glass.length!==70)return
  const [idx,,floor]=water[0]
  info.venue=floor.attributes.venue.getX(floor.index.array[idx])
  const ranges=info.ranges=[]
  for(const [j,t,geo]of water){
    const ix=geo.index.array;geo.index.needsUpdate=true
    face(...t,0x353e4a)
    ix[j+1]=ix[j+2]=ix[j]
  }
  ranges.push([info.count(),1])
  for(const [j,t,geo]of glass){
    const ix=geo.index.array;geo.index.needsUpdate=true
    face(...t,0x4a5351)
    ix[j+1]=ix[j+2]=ix[j]
  }
  ranges.push([info.count(),2])
  const silver=0x92938f
  function section(a,b,c,d,tint){quad(a,b,c,d,tint)}
  // ガラスの曲面に沿う下枠、上枠と縦枠。2枚の三角形から下辺を持つ側だけを使う。
  for(const [,t]of glass){
    const low=t.filter(q=>q[1]<1)
    if(low.length!==2)continue
    const [a,b]=low,dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)
    const s=dz*(a[0]+.645)-dx*(a[2]+.852)>0?-1:1
    const place=(r,y,d)=>[a[0]+dx*r+s*dz*d/len,y,a[2]+dz*r-s*dx*d/len]
    function trim(l,r,h,H){
      const L=place(l,h,.057),R=place(r,h,.057),S=place(r,H,.057),T0=place(l,H,.057)
      section(L,R,S,T0,silver)
      for(const f of [l,r])section(place(f,h,0),place(f,H,0),place(f,H,.057),place(f,h,.057),0x64696b)
      for(const y of [h,H])section(place(l,y,0),place(r,y,0),place(r,y,.057),place(l,y,.057),0x888b89)
    }
    trim(0,1,.29,.416);trim(0,1,3.264,3.34)
    const pieces=Math.max(1,Math.round(len/1.51))
    for(let j=0;j<=pieces;j++)trim(Math.max(0,j/pieces-.024/len),Math.min(1,j/pieces+.024/len),.416,3.264)
  }
  ranges.push([info.count(),0])
  // 上空画像の樹冠の中心付近。10月公開写真の幹と葉の垂れを円錐台と先細りの小枝で近似。
  const cx=9.33,cz=2.8,V=(x,y,z)=>new T.Vector3(cx+x,.29+y,cz+z)
  const tree=[]
  function bark(a,b,r,R,n,col){
    const e=b.clone().sub(a).normalize()
    const t=e.clone().cross(Math.abs(e.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const v=e.clone().cross(t)
    function at(base,j,size){
      const phi=2*Math.PI*j/n
      return base.clone().addScaledVector(t,size*Math.cos(phi)).addScaledVector(v,size*Math.sin(phi)).toArray()
    }
    for(let j=0;j<n;j++)tree.push([at(a,j,r),at(a,j+1,r),at(b,j+1,R),at(b,j,R),col])
  }
  bark(V(0,-.011,0),V(0,.091,0),.94,.88,18,0x4f5050)
  for(let j=0;j<18;j++){
    const p=j*Math.PI/9,q=(j+1)*Math.PI/9
    face(V(0,.091,0).toArray(),V(.88*Math.sin(p),.091,.88*Math.cos(p)).toArray(),V(.88*Math.sin(q),.091,.88*Math.cos(q)).toArray(),0x4d504b)
  }
  const stem=[V(0,.06,0),V(-.08,1.23,.015),V(-.01,2.37,-.059),V(.086,3.64,.074),V(-.04,4.62,.156)]
  for(let k=0;k<4;k++)bark(stem[k],stem[k+1],.111-.021*k,.09-.021*k,7,0x584939)
  let seed=210
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const colors=[0x698544,0x81974a,0x637d40,0x849854,0x526d3e,0x9aa85b]
  for(let j=0;j<13;j++){
    const a=j*2.39996,r=.87+rnd()*.93,y=3.0+rnd()*1.59
    const A=V(.53*r*Math.cos(a),y-.41,.53*r*Math.sin(a)),B=V(r*Math.cos(a),y,r*Math.sin(a))
    bark(stem[j%4?2:1],A,.036,.024,4,0x65543d)
    bark(A,B,.024,.012,4,0x665b37)
    for(let k=0;k<9;k++){
      const phi=a+(rnd()-.5)*1.41,dx=Math.cos(phi),dz=Math.sin(phi)
      const len=(.29+.67*rnd())*(y-.17),off=.15+.47*rnd()
      let old
      const c=colors[Math.floor(rnd()*colors.length)]
      for(let i=0;i<=7;i++){
        const u=i/7,sweep=i?off*(1.1-Math.exp(-5*u))+.12*Math.sin(7*u+j+k):.034
        const center=B.clone().add(new T.Vector3(dx*sweep,.27*Math.sin(6*u)*Math.exp(-3*u)-len*u*u,dz*sweep))
        const w=(.019+.046*rnd())*(1-u*.81)
        const edge=[center.clone().add(new T.Vector3(dz*w,0,-dx*w)),center.clone().add(new T.Vector3(-dz*w,0,dx*w))]
        if(old)tree.push([old[0].toArray(),old[1].toArray(),edge[1].toArray(),edge[0].toArray(),c])
        else bark(B,center,.009,.007,3,0x645c39)
        old=edge
      }
    }
  }
  for(const args of tree)quad(...args)
  ranges.push([info.count(),0])
  // 反射は同じ頂点を水面の裏に鏡映し、カメラから水面に当たる点へ投影する。
  for(const args of tree)quad(...args.slice(0,4).map(([x,y,z])=>[x,.58-y,z]),args[4])
  ranges.push([info.count(),3])
  return true
}
function finishGuest(g,light,info){
  const uv=new Float32Array(g.attributes.position.count*2)
  let start=0
  for(const [end,tag]of info.ranges){
    for(let i=start;i<end;i++)uv[2*i]=tag
    start=end
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(start).fill(info.venue),1))
  const mat=light.material(0,null,[1,1,1],true,true,46)
  if(!mat.vertexShader||!mat.fragmentShader)return mat
  mat.vertexShader=mat.vertexShader.replace('  P=world.xyz;',`
  if(U.x>2.5){
    float along=(cameraPosition.y-.296)/max(.001,cameraPosition.y-world.y);
    world.xyz=mix(cameraPosition,world.xyz,clamp(along,0.,1.));
  }
  P=world.xyz;`)
  mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
    if(U.x>.5){
      mat2 gallery=mat2(.95846,-.28522,.28522,.95846);
      vec2 dim=vec2(28.708,17.777);
      vec2 here=gallery*(P.xz-vec2(382.319,268.0385));
      float edge=length(here/dim);
      if(U.x>2.5){
        if(edge>.944||cameraPosition.y<.303)discard;
        result=col*col*vec3(.32,.38,.29)*(.90-.81*night)+vec3(.018,.022,.023)*(1.-after-.88*night);
      }else if(U.x>1.5){
        vec3 r=reflect(-view,n);
        vec3 pane=mix(vec3(.039,.054,.052),atmosphere(r)*.23,smoothstep(.0,.55,r.y));
        result=mix(result*.6,pane,.44+.36*pow(1.-abs(dot(n,view)),3.))*(1.-.55*night);
      }else{
        vec3 r=reflect(-view,vec3(0.,1.,0.));
        vec2 stepR=gallery*r.xz/max(r.y,.002);
        float eave=length((here+stepR*3.05)/dim);
        float top=length((here+stepR*6.38)/dim);
        float spread=max(.0015,fwidth(eave)*.73);
        vec3 under=vec3(.034,.043,.047)*(.97-.89*night);
        vec3 side=vec3(.055,.072,.071)*(.97-.89*night);
        vec3 white=vec3(.77,.79,.79)*(.91-.71*after-.892*night);
        vec3 openSky=atmosphere(r);
        vec3 below=mix(under,side,smoothstep(.99-spread,.99+spread,eave));
        vec3 above=mix(openSky,white,smoothstep(.99-spread,.99+spread,top));
        vec3 mirror=mix(above,below,smoothstep(.794-spread,.794+spread,eave));
        float intensity=.68+.25*pow(1.-max(.0,r.y),4.);
        vec3 ripple=vec3(.018,.029,.034)*(.93-.82*after-.78*night);
        result=mix(mix(ripple,mirror,intensity),vec3(.18,.184,.175)*(1.-.89*night),smoothstep(.944,.946,edge));
      }
    }
    gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`)
  return mat
}
// 立面全体の番号と位置を照合してから該当する面に限り変更。旧面の頂点と照明区分は変更しない。
function facilitySection(ctx,key,pick,count){
  const {meshes,local,info}=ctx
  const g=meshes.find(m=>m.userData.label==='3-'+key+'-0')?.geometry
  if(!g?.index)return
  const p=g.attributes.position,ix=g.index.array,rows=[]
  for(let j=0;j<ix.length;j+=3){
    const tri=[0,1,2].map(i=>local(p,ix[j+i]))
    if(pick(tri))rows.push([j,tri])
  }
  if(rows.length!==count)return
  info.venue=g.attributes.venue.getX(ix[rows[0][0]])
  return {rows,remove(){
    for(const [j] of rows)ix[j+1]=ix[j+2]=ix[j]
    g.index.needsUpdate=true
  }}
}
// 東ゲートのJAPANマルシェ。East-057〜059。既存の8か所の庇を残す。
function japanMarket(ctx){
  const {front,quad,face,block}=ctx
  const section=facilitySection(ctx,46,t=>t.every(([u,y,v])=>Math.abs(u)<37.5&&y<3.54&&v>-3.51&&v<4.1)
    &&(t.every(q=>Math.abs(q[2]-2.301)<.018)||t.some(q=>q[2]>4.06)&&t.every(q=>q[1]<1.45)),308)
  if(!section)return
  // 原モデルの両開き扉・窓の長辺を収集。前面が手すりの上端で切れていたため床まで延長する。
  const bays=[]
  for(const [,t]of section.rows){
    const xx=t.map(q=>q[0]),yy=t.map(q=>q[1])
    const l=Math.min(...xx),r=Math.max(...xx),h=Math.max(...yy)
    if(l+.1>r||r-l<1.52||r-l>2.13||Math.min(...yy)>1.69||h<2.55||h>3.36)continue
    if(!bays.some(b=>Math.abs(b[0]-l)<.026))bays.push([l,r,h])
  }
  if(bays.length!==31||bays.filter(q=>q[2]<2.72).length!==8)return
  section.remove()
  const frame=0x25252c,edge=0x35353b,pane=0x41475c,steel=0x969492
  const a=-37.449,b=37.034,z=2.301,deck=.509
  front(a,b,-.026,3.492,z,frame)
  for(const [x,v]of [[a,-3.471],[b,1.801]])face([x,1.436,z],[x,-.026,v],[x,-.026,z],frame)
  const box=(l,r,y,h,d,D,c)=>block(l,r,y,h,z+d,z+D,c)
  // 黒い扉枠と小庇下の金物。座標の異なる2枚のガラスを1面で覆わない。
  for(const [l,r,h]of bays){
    const x=(l+r)/2,door=h<2.72
    front(l,r,deck,h,z+.014,pane)
    for(const u of [l,r])box(u-.035,u+.035,deck,h,.009,.09,edge)
    for(const y of [deck+.052,h-.042])box(l+.035,r-.035,y-.041,y+.041,.013,.09,edge)
    if(door){
      box(x-.036,x+.036,deck,h,.015,.109,frame)
      box(x-.174,x+.174,2.678,2.739,.094,.333,0xd3cecb)
      for(const u of [x-.102,x+.102]){
        for(const y of [1.41,1.717])box(u-.016,u+.016,y-.012,y+.012,.013,.198,steel)
        box(u-.015,u+.015,1.38,1.74,.192,.222,0xd2cfbf)
      }
    }else{
      // 明るい掲示の外枠だけを点群の明るい列に合わせる。未判読の広告は補筆しない。
      const tone=x< -25?0xb7bfaf:x< -16?0xb89583:x< -7?0xc3c8ca:x<2?0xd8d5cf:x<11.5?0xbc936e:null
      // East-058で見える北端の3面と戸の先の2面。点群撮影時とは掲示状況が違う。
      if(x>23){
        const lower=x<25?0xbcd6b2:x<28?0xd8d8d5:x<30?0xdbd6d0:x<35?0xb8a47a:null
        if(lower!==null)front(l+.048,r-.048,deck+.103,x<30?1.885:1.533,z+.019,lower)
        if(x>35)front(l+.051,r-.05,2.09,2.78,z+.019,0xc4a780)
        if(x<30){
          box(l+.048,r-.048,h-.19,h-.148,.016,.048,0xd5d1ba)
          if(x>28)box(l+.048,r-.048,h-.398,h-.356,.016,.046,0xd4cfbf)
        }
      }
      if(tone!==null)front(l+.048,r-.048,deck+.103,x< -16?1.754:1.987,z+.019,tone)
    }
  }
  // 点群の前庭と通路の高低差約0.5m。
  block(a,b,.378,deck,z,4.073,0x997765)
  front(a,b,.212,.381,4.074,frame)
  for(let j=0;j<=32;j++){
    const x=a+.074+(b-a-.148)*j/32
    block(x-.067,x+.067,-.024,.215,3.724,4.055,frame)
  }
  for(const [u,v]of [[a,-21.38],[-20.07,-14.61],[-12.96,27.38],[28.98,b]]){
    const count=Math.round((v-u)/1.55),pitch=(v-u)/count
    for(let i=0;i<=count;i++){
      const x=u+i*pitch
      block(x-.022,x+.022,deck,1.418,3.978,4.024,frame)
      block(x-.063,x+.063,deck,deck+.038,3.946,4.053,edge)
    }
    for(const y of [.99,1.414])block(u-.021,v+.021,y-.017,y+.022,3.977,4.026,frame)
  }
  // 151-4に写る斜路の側壁。点群で通路に抜ける位置を空ける。共通の地面には接続しない。
  for(const [l,r,up]of [[-13.04,-1.2,true],[14.5,27.56,false]]){
    const y=up?.52:.036,Y=up?.036:.52
    quad([l,-.02,4.377],[r,-.02,4.377],[r,Y,4.377],[l,y,4.377],0xc3c1ba)
    quad([l,y,4.377],[r,Y,4.377],[r,Y,4.073],[l,y,4.073],0xd3d2ca)
    for(const [x,H] of [[l,y],[r,Y]])quad([x,-.02,4.073],[x,-.02,4.377],[x,H,4.377],[x,H,4.073],0xc3c1ba)
  }
  return true
}
// まねき食品。点群の二つの円と中間メッシュのガラス開口4三角形を使う。
// measured-baysの側壁、中央の表示器と庇、階下のメニューには手を加えない。
function manekiLanterns(ctx){
  const {front,block,face,quad,info,smooth}=ctx
  const section=facilitySection(ctx,35,t=>t.every(([x,y,z])=>Math.abs(z-5.518)<.012&&Math.abs(x)<5.4&&y>4.22&&y<6.96),4)
  if(!section)return
  section.remove()
  const ink=[[[[251,112,244,109,239,113,233,115,230,118,229,122,222,132,216,134,215,136,218,136,220,133,230,131,241,125,248,123,252,120]],[[139,114,139,118,142,122,157,130,170,139,172,139,190,149,198,148,208,142,208,140,202,141,187,140,178,134,179,124,173,125,168,128,161,128,159,126,158,119,150,120,147,117,148,113,154,108,159,100,164,96,168,90,165,90,159,94]],[[211,87,209,94,217,102,229,104,234,102,233,98,222,89,216,86]],[[184,79,185,81,188,82,201,82,203,81,203,79,196,74,187,75]]],[[[192,229,191,196,186,200,187,201,187,210,185,216,181,219,174,219,170,217,163,209,160,200,159,201,158,200,158,197,158,200,160,202,160,208,158,210,152,210,154,210,164,217,174,221,189,230]],[[137,187,137,200,145,206,148,206,149,208,151,208,144,202,137,190]],[[240,186,236,189,235,191,236,192,238,191]],[[258,183,255,186,255,189,251,198,242,206,245,206,251,202,257,200]],[[145,183,147,187,156,195,156,193,154,192,152,188,147,183]],[[182,181,190,188,191,191,191,179,188,181]],[[151,162,162,171,163,170]],[[137,161,136,163,137,180,137,177,139,175,144,175,151,181,160,193,166,198,168,198,169,194,153,182,144,173,137,163]],[[240,154,238,154,232,163,227,173,226,179,237,168,240,167]],[[213,147,200,153,197,157,196,162,197,164,197,182,198,183,198,190,197,191,198,192,198,229,202,229,241,208,232,210,227,207,225,213,218,219,214,219,211,216,211,214,206,217,202,217,198,213,198,202,200,200,200,196,205,185,201,184,198,181,198,175,204,166,208,166,210,164,211,160,209,158,209,153]],[[137,140,136,141,136,154,137,155,141,152,144,153,147,158,150,160,139,146]],[[240,133,218,143,224,145,227,150]],[[253,126,252,128,249,128,246,131,251,132,255,136,257,142,256,149,257,169,257,127]],[[137,126,136,131,137,136,140,133,144,133,160,150,166,145,170,145,172,147,174,147,181,154,182,158,179,162,181,164,184,164,190,171,191,170,190,156,187,153,156,136,150,134]]],[[[950,199,947,200,945,204,946,209,948,211,950,211]],[[958,174,959,176,965,175,967,178,967,185,966,186,958,183,958,195,967,207,967,174,965,175]],[[859,168,865,174,866,179,868,180,871,178,871,176,868,172]],[[895,164,889,164,889,172,886,176,877,183,871,183,864,185,853,185,853,189,855,189,857,187,866,187,867,186,869,187,869,190,865,194,861,202,861,208,864,212,870,215,878,213,897,212,899,210,898,208,893,208,892,210,885,212,873,212,869,210,865,205,865,201,868,194,877,185,883,185,889,183,901,183,904,185,904,181,890,183,885,181,886,178,893,171,893,167]],[[917,156,916,158,916,221,932,221,933,222,956,223,960,225,967,225,967,213,965,216,963,216,958,207,958,213,953,218,943,217,938,212,937,209,931,216,928,216,923,212,921,206,921,173,919,171,919,168,921,166,930,166,931,167,931,188,930,189,931,190,930,192,931,205,933,202,937,203,937,199,942,193,950,192,950,182,941,181,937,183,935,181,935,173,937,171,939,171,943,174,950,174,950,171,948,168,956,162,963,162,966,165,967,169,967,161,941,156]],[[928,126,927,130,925,132,925,135,927,138,939,145,945,145,939,145,938,143,932,141,928,135,929,129,935,124,944,124,931,124]],[[925,103,925,106,926,105,942,105,945,108,946,112,944,115,939,115,946,115,948,117,949,124,947,126,952,130,952,124,950,122,950,119,953,116,948,113,948,108,949,107,956,108,957,107,948,106,946,104,944,97,942,97,944,102,942,105,926,105]],[[912,88,882,88,874,90,862,90,857,92,848,92,844,94,845,159,882,153,912,152],[864,95,868,94,875,94,876,95,877,94,889,98,893,102,893,104,889,107,891,109,891,114,883,121,887,122,891,126,892,137,894,141,899,140,899,138,903,134,905,134,908,137,908,142,904,146,894,149,891,148,889,149,885,147,882,143,881,130,875,130,872,132,864,144,865,148,862,151,852,151,850,149,860,134,867,126,868,123,875,116,875,115,872,115,867,117,862,117,860,119,856,120,854,118,854,111,856,109,863,110,883,107,876,103,863,101,861,98]]]]
  for(const [j,l,r,foot,top,x0,z0]of [[0,-5.35,-2.081,4.261,6.934,-3.76,4.46],[1,2.097,5.376,4.25,6.928,3.77,4.48]]){
    const back=3.04,lip=5.519,timber=0xbe9a73
    for(const x of [l,r])quad([x,foot,back],[x,foot,lip],[x,top,lip],[x,top,back],0x697980)
    for(const y of [top,foot])quad([l,y,back],[r,y,back],[r,y,lip],[l,y,lip],0x738181)
    // 奥と小口は別の面。開口正面は空けて提灯を内側へ置く。
    front(l,r,foot,top,back,0x53616a)
    for(const a of [l,r])block(a-.038,a+.038,foot-.023,top+.024,lip-.01,lip+.044,timber)
    for(const y of [foot,top])block(l+.038,r-.038,y-.027,y+.03,lip-.01,lip+.045,timber)
    const steps=[[foot,.59],[4.36,.714],[4.48,.845],[4.63,.902],[6.05,.902],[6.23,.856],[6.37,.761],[6.52,.608],[6.593,.418],[6.624,.285],[6.63,0]]
    const N=36
    const curve=(k,[y,r])=>{
      const theta=2*Math.PI*(k%N)/N
      return [x0+Math.sin(theta)*r,y,z0+Math.cos(theta)*r]
    }
    const base=info.count()
    for(let k=0;k<N;k++)for(let i=0;i<steps.length-1;i++){
      const p=steps[i],q=steps[i+1],tone=i<2?0xb6bab3:0xc7d7d6
      if(q[1])quad(curve(k,p),curve(k+1,p),curve(k+1,q),curve(k,q),tone)
      else face(curve(k,p),curve(k+1,p),curve(k,q),tone)
    }
    smooth.push([base,info.count()])
    // 文字の輪郭を胴の曲面で分ける。長い三角形が本体の裏に潜らないようにする。
    function map([x,y]){
      let R=.902
      for(let k=1;k<steps.length;k++)if(y<=steps[k][0]){
        const [a,r]=steps[k-1],[b,t]=steps[k]
        R=r+(t-r)*(y-a)/(b-a)
        break
      }
      return [x0+x,y,z0+Math.sqrt(Math.max(0,R*R-x*x))+.009]
    }
    function clip(vertices,limit,side){
      const out=[]
      for(let i=0;i<vertices.length;i++){
        const a=vertices[i],b=vertices[(i+1)%vertices.length]
        const first=(a[0]-limit)*side>=0,last=(b[0]-limit)*side>=0
        if(first)out.push(a)
        if(first!==last)out.push([limit,a[1]+(b[1]-a[1])*(limit-a[0])/(b[0]-a[0])])
      }
      return out
    }
    for(const layer of j?[2]:[0,1])for(const shape of ink[layer]){
      const loops=shape.map(arr=>{
        const points=[]
        for(let k=0;k<arr.length;k+=2)points.push(new T.Vector2((arr[k]-(j?906:197))/97,7.102-arr[k+1]/97))
        return points
      })
      const ids=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),points=loops.flat()
      for(const item of ids){
        const tri=item.map(i=>points[i].toArray()),xs=tri.map(p=>p[0])
        for(let k=Math.floor(Math.min(...xs)*14);k<=Math.floor(Math.max(...xs)*14);k++){
          const a=clip(clip(tri,k/14,1),(k+1)/14,-1)
          for(let i=1;i<a.length-1;i++){
            const [u,v,w]=[a[0],a[i],a[i+1]]
            if(Math.abs((v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]))>3e-7)
              face(map(u),map(v),map(w),layer===0?0xa43d46:0x26323b)
          }
        }
      }
    }
  }
  return true
}
// 太陽のつぼみの長棟だけ。別の建物番号の二つの膜、敷地の柵、共通の誘導面はそのまま。
import {westPorch} from './porch-030.js'
function saunaBlock(ctx){
  const {front,face,block,quad,info}=ctx
  const part=facilitySection(ctx,27,t=>t.every(([x,y])=>Math.abs(x)<24.26&&y<5.7)
    &&t.every(q=>Math.abs(q[2]+6.029)<.016),22)
  if(!part)return
  part.remove()
  const charcoal=0x25262d,ink=0x191b23,edge=0x2b2c32,leaf=0x23252c,satin=0x797b7c
  const lo=-24.202,hi=24.202
  function stretch(l,r,h,H,z,Z,color){block(l,r,h,H,z,Z,color)}
  function portico(z,sign,gaps,cap){
    const Z=t=>z+t*sign
    const box=(l,r,h,H,t,T,c)=>stretch(l,r,h,H,Z(t),Z(T),c)
    let left=lo
    for(const [l,r,height]of gaps){
      front(left,l,-.026,cap,z,charcoal)
      front(l,r,height,cap,z,charcoal)
      front(l,r,-.026,height,Z(-.135),ink)
      for(const x of [l,r])box(x-.046,x+.046,-.018,height,-.138,.041,edge)
      box(l-.046,r+.046,height-.043,height+.065,-.139,.042,ink)
      box(l+.044,r-.044,.027,height-.074,-.135,-.074,leaf)
      box(l,r,.013,.052,-.114,.008,satin)
      left=r
    }
    front(left,hi,-.026,cap,z,charcoal)
  }
  // 点群で開くのは上端が約2.6mの範囲。GMLと点群の北端の差0.89mを長辺に沿って戻す。
  // 反対の面は既存の通り抜けと入口枠を維持。
  portico(-5.335,-1,[[15.07,16.63,2.54],[19.21,21.375,2.547]],4.16)
  quad([lo,4.16,-5.335],[hi,4.16,-5.335],[hi,4.16,-6.029],[lo,4.16,-6.029],ink)
  // 原形の小庇3区間の根元を引き込んだ外壁まで延ばす。庇の先端位置は維持。
  for(const [a,b]of [[-23.735,-20.187],[-13.848,-7.552],[12.598,23.2]]){
    quad([a,2.991,-5.335],[b,2.991,-5.335],[b,2.991,-6.03],[a,2.991,-6.03],ink)
    quad([a,3.142,-5.335],[b,3.142,-5.335],[b,3.142,-6.03],[a,3.142,-6.03],edge)
    for(const x of [a,b])quad([x,2.991,-5.335],[x,2.991,-6.03],[x,3.142,-6.03],[x,3.142,-5.335],edge)
  }
  {
    const x=23.581
    // 軒から下る角の縦材。写真で見える端まで。
    stretch(x-.061,x+.061,-.012,4.162,-5.331,-5.47,edge)
  }
  stretch(17.84,18.122,2.867,2.992,-6.02,-6.459,edge)
  stretch(17.873,18.093,2.846,2.872,-6.084,-6.365,0xd5d5cb)
  // 小さな掲示の枠、面と戸脇の金物。読めないピクトと細字は作らない。
  stretch(21.044,21.315,1.967,2.223,-5.405,-5.453,0xd4d3d0)
  stretch(18.488,18.807,1.342,1.637,-5.331,-5.36,0xbdbec5)
  for(const a of [18.052,18.248])stretch(a,a+.059,.945,1.087,-5.335,-5.37,satin)
  // 西の軒鼻。Kaze-43の縦筋を折った断面で作る。投影した間隔が狭い時は段差を減らす。
  westPorch(ctx,facilitySection)
  info.pleats=info.count()
  const n=404,pitch=(hi-lo)/n,z=-6.029
  for(let j=0;j<n;j++){
    const a=lo+j*pitch
    const s=[[0,0],[.19,.014],[.56,.014],[.76,0],[1,0]]
    for(let k=1;k<s.length;k++){
      const [u,t]=s[k-1],[v,T]=s[k],l=a+u*pitch,r=a+v*pitch
      quad([l,4.16,z-t],[r,4.16,z-T],[r,5.643,z-T],[l,5.643,z-t],0x292b33)
    }
  }
  return true
}
function saunaFold(g,material,info){
  const uv=new Float32Array(g.attributes.position.count*2)
  for(let i=info.pleats;i<g.attributes.position.count;i++)uv[2*i]=1
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  if(material.vertexShader)material.vertexShader=material.vertexShader.replace('  P=world.xyz;',`
  if(U.x>.5){
    vec2 axis=vec2(.83117843,.55600577);
    vec2 delta=cameraPosition.xz-vec2(-828.772,-396.1);
    float depth=abs(dot(delta,axis)+6.029);
    vec3 v=world.xyz-cameraPosition;
    float d2=max(1.,dot(v,v));
    float show=smoothstep(.023,.081,depth/d2);
    world.xz+=axis*max(0.,-6.029-position.z)*(1.-show);
  }
  P=world.xyz;`)
}
// ブラジルとオーストリアの間の52-6。正面の既存の支柱と庇、入口前の休憩設備は保持。
function restHall(ctx){
  const {block,quad,info}=ctx
  const part=facilitySection(ctx,52,t=>{
    const xx=t.map(v=>v[0])
    return t.every(([x,y,z])=>Math.abs(x)<15&&Math.abs(Math.abs(z)-5.044)<.013&&y>5.4&&y<6.4)
      &&Math.abs(Math.max(...xx)-Math.min(...xx)-1.57)<.01
  },24)
  if(!part)return
  part.remove()
  const large=[[-14.66,-13.09],[-7.336,-5.766],[-4.885,-3.315],[2.65,4.22],[5.117,6.686],[12.452,14.023]]
  const small=[[-12.04,-11.03],[-9.6,-8.58],[-2.16,-1.13],[.30,1.407],[7.834,8.89],[10.27,11.35]]
  const ribs=[]
  for(const s of [-1,1]){
    const Z=t=>s*(5.044+t)
    const box=(x,X,h,H,p,q,t)=>block(x,X,h,H,Z(p),Z(q),t)
    for(const wide of [true,false]){
      const lo=wide?5.453:5.731,hi=wide?6.346:6.277
      for(const [l,r]of wide?large:small){
        const color=wide?0x41434a:0x55545a
        for(const x of [l,r])box(x-.034,x+.034,lo-.03,hi+.03,-.004,.075,color)
        for(const y of [lo,hi])box(l+.034,r-.034,y-.032,y+.033,-.004,.075,color)
        ribs.push({l:l+.032,r:r-.032,s,lo:lo+.03,hi:hi-.03,n:wide?7:4,color:wide?0x494b52:0x5b5c61})
      }
    }
    // 二本と一本で左右が異なる。下部設備は元の立面に残す。
    for(const x of s>0?[-5.317,4.78]:[-5.312]){
      const circle=(i,y,r)=>[x+r*Math.sin(Math.PI*(i%10)/5),y,Z(.124+r*Math.cos(Math.PI*(i%10)/5))]
      for(let j=0;j<10;j++)quad(circle(j,-.016,.075),circle(j+1,-.016,.075),circle(j+1,6.54,.075),circle(j,6.54,.075),0x64646b)
      for(const y of [2.694,3.972,5.261,6.48])box(x-.092,x+.092,y-.027,y+.028,-.007,.218,0x68686d)
      box(x-.087,x+.087,6.47,6.683,-.008,.208,0x66676d)
    }
  }
  // 短辺。四区画の背面にある水平の折れのみ。元の柱芯、庇、奥の戸は動かさない。
  for(const [l,r]of [[-4.77,-2.39],[-2.39,-.007],[-.007,2.39],[2.39,4.8]]){
    for(let j=0;j<9;j++){
      const y=3.682+j*.3141
      const a=(z,d,h)=>[14.742+d,y+h,z]
      quad(a(l,0,0),a(r,0,0),a(r,.008,.022),a(l,.008,.022),0x46474e)
      quad(a(l,.008,.022),a(r,.008,.022),a(r,.008,.292),a(l,.008,.292),0x46474e)
      quad(a(l,.008,.292),a(r,.008,.292),a(r,0,.3141),a(l,0,.3141),0x46474e)
    }
  }
  // 羽根を連続した折れ面にし、視線が浅い場合や遠くでは法線の差を小さくする。
  info.slats=info.count()
  for(const {l,r,s,lo,hi,n,color}of ribs){
    const p=(x,y,d)=>[x,y,s*(5.066+d)]
    for(let j=0;j<n;j++){
      const y=lo+(hi-lo)*j/n,Y=lo+(hi-lo)*(j+1)/n,m=y+(Y-y)*.23
      quad(p(l,y,0),p(r,y,0),p(r,m,.025),p(l,m,.025),color)
      quad(p(l,m,.025),p(r,m,.025),p(r,Y,0),p(l,Y,0),color)
    }
  }
  return true
}
function softenHall(g,material,info){
  const a=new Float32Array(g.attributes.position.count*2)
  for(let i=info.slats;i<g.attributes.position.count;i++)a[i*2]=1
  g.setAttribute('uv',new T.BufferAttribute(a,2))
  if(material.vertexShader)material.vertexShader=material.vertexShader.replace('  P=world.xyz;',`
  if(U.x>.5){
    vec2 outDir=vec2(-.92898735,-.37011147)*sign(position.z);
    vec3 v=cameraPosition-world.xyz;
    float projected=abs(dot(v.xz,outDir))/max(1.,dot(v,v));
    world.xz-=outDir*max(0.,abs(position.z)-5.066)*(1.-smoothstep(.032,.1,projected));
  }
  P=world.xyz;`)
}
// 時木の積層。既存の幹、稲わらの面、放送局側のガラス・サイン・石を残す。
// 柱頭の光は3.798mの実測断面のすぐ外。空中や地表には描画しない。
function studioEast(ctx){
  const {face,quad,info}=ctx
  const caps=[[3.482,-8.513,.1],[2.993,-5.771,.129],[7.875,-3.143,.192],
    [5.496,-3.28,.215],[1.522,-5.204,.278],[6.317,-6.335,.301],[3.278,-5.482,.115]]
  const sheet=facilitySection(ctx,61,t=>{
    if(!t.every(([x,y,z])=>x>.705&&z<-.754&&x<10.06&&z>-10.06&&y<3.829))return false
    const span=j=>Math.max(...t.map(q=>q[j]))-Math.min(...t.map(q=>q[j]))
    if(t.every(q=>q[1]>3.81))return span(0)+span(2)>1.36
    return span(1)>3.8&&(t.every(q=>Math.abs(q[0]-.719)<.007)&&span(2)>8
      ||t.every(q=>Math.abs(q[2]+.768)<.007)&&span(0)>8)
  },16)
  if(!sheet)return
  const h=3.798
  const trunks=facilitySection(ctx,61,t=>t.every(([x,y,z])=>x>.8&&x<9&&z<-.84&&z>-8.94)
    &&t.some(q=>q[1]>h)&&t.some(q=>q[1]<h),259)
  if(!trunks)return
  const rings=caps.map(()=>[])
  for(const [,t]of trunks.rows){
    const arc=[]
    for(let i=0;i<3;i++){
      const a=t[i],b=t[(i+1)%3]
      if((a[1]-h)*(b[1]-h)>=0)continue
      const f=(h-a[1])/(b[1]-a[1])
      arc.push([a[0]+(b[0]-a[0])*f,a[2]+(b[2]-a[2])*f])
    }
    if(arc.length!==2)continue
    const id=caps.findIndex(([x,z,r])=>arc.every(([u,v])=>Math.hypot(u-x,v-z)<r+.017))
    if(id<0)return
    rings[id].push(arc)
  }
  if(rings.some(v=>v.length<24))return
  sheet.remove()
  for(const [,t] of sheet.rows)face(t[0],t[1],t[2],t.every(q=>q[1]>3.81)?0x888883:0xacaeaa)
  info.glass=info.count()
  info.caps=caps
  rings.forEach((ring,i)=>{
    const [x,z,r]=caps[i]
    const w=1+.024/r
    const P=([u,v],y,scale=w)=>[x+(u-x)*scale,y,z+(v-z)*scale]
    for(const [a,b]of ring){
      quad(P(a,3.779),P(b,3.779),P(b,3.817),P(a,3.817),0x9a8a6e)
      quad(P(a,3.779,.98),P(b,3.779,.98),P(b,3.779),P(a,3.779),0x9a8a6e)
    }
  })
  return true
}
function studioFinish(g,material,info){
  const a=new Float32Array(g.attributes.position.count*2)
  for(let i=info.glass;i<g.attributes.position.count;i++)a[2*i]=1
  g.setAttribute('uv',new T.BufferAttribute(a,2))
  if(!material.fragmentShader)return
  const highlights=info.caps.map(([x,z,r])=>`
    rel=loc-vec2(${x},${z});
    p2=dot(rel,rel);
    d2=max(.0,sqrt(p2)-${r});
    reflected+=.68/(1.+116.*d2*d2)+.09/(1.+3.*p2);`).join('')
  const anchor='  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  material.fragmentShader=material.fragmentShader.replace(anchor,`
  if(U.x>.5)result+=vec3(2.41,1.31,.47)*power;
  else{
    vec2 diff=P.xz-vec2(109.225,218.609);
    vec2 loc=vec2(dot(diff,vec2(.979252,-.20264627)),dot(diff,vec2(.20264627,.979252)));
    vec2 rel;
    float reflected=0.,p2,d2;
    ${highlights}
    float yGap=3.819-P.y;
    result+=vec3(1.,.561,.216)*reflected*power/(1.+1.9*yGap*yGap);
  }
  ${anchor}`)
}
// Shinpo-34とShinpo-41。西の放送棟の両妻。木の壁、丸太、接合金物、円環は残す。
// 2面の白塗り範囲を実写の境と既存の斜材から逆投影し、下見板の重なりに沿わせる。
function studioWest(ctx){
  const {face,quad}=ctx
  const sides=[[1,8.797,-.778,-.23728852,.97143922,4.704,-1.247,3.714,.483],
    [-1,-8.216,-1.434,-.25272668,.96753771,4.677,-1.373,3.954,.484]]
  const part=facilitySection(ctx,88,t=>sides.some(([,x,z,a,b])=>t.every(([X,y,Z])=>Math.abs((X-x)*b-(Z-z)*a)<.008))
    &&Math.max(...t.map(q=>q[2]))-Math.min(...t.map(q=>q[2]))>7
    &&Math.max(...t.map(q=>q[1]))-Math.min(...t.map(q=>q[1]))>2,3)
  if(!part)return
  for(const [s,x,z,a,b,c,h,r,base]of sides){
    const P=(u,y,v)=>[x+u*a+s*v*b,y,z+u*b-s*v*a]
    const edge=(y,sign)=>c+sign*Math.sqrt(Math.max(0,r*r-(y-h)*(y-h)))
    const step=.174,top=h+r,tone=0xdad9d2
    for(let i=0;base+i*step<top;i++){
      const lo=base+i*step,hi=Math.min(top,lo+step)
      const knots=[0,.083,.32,.6,.81,.95,1]
      const section=t=>{
        const y=lo+(hi-lo)*t,d=.012+(t<.083?.011*t/.083:.011*(1-t)/.917)
        return [P(edge(y,-1),y,d),P(edge(y,1),y,d)]
      }
      for(let k=1;k<knots.length;k++){
        const [l,r]=section(knots[k-1]),[L,R]=section(knots[k])
        if(k===knots.length-1&&hi===top)face(l,r,P(c,top,.012),tone)
        else quad(l,r,R,L,tone)
      }
    }
  }
  return true
}
function softenWest(g,material){
  if(!material.vertexShader)return
  material.vertexShader=material.vertexShader.replace('  P=world.xyz;',`
  bool plusSide=position.x>0.;
  vec2 outLocal=plusSide?vec2(.97143922,.23728852):vec2(-.96753771,-.25272668);
  vec2 originLocal=plusSide?vec2(8.797,-.778):vec2(-8.216,-1.434);
  vec2 outDir=mat2(-.79920687,.60105605,-.60105605,-.79920687)*outLocal;
  vec3 v=cameraPosition-world.xyz;
  float pitch=abs(dot(v.xz,outDir))/max(1.,dot(v,v));
  float lap=dot(position.xz-originLocal,outLocal)-.012;
  world.xz-=lap*outDir*(1.-smoothstep(.024,.078,pitch));
  P=world.xyz;`)
}
// 18-1。Mori-50〜51。別群の前面の花壇、まねき食品、既存の上のロゴとテラスの枠は残す。
function farmCafe(ctx){
  const {face,quad,block}=ctx
  const anchor=facilitySection(ctx,18,t=>t.some(q=>q[0]>8.7)&&t.every(([x,y,z])=>x>4.16&&x<8.79&&Math.abs(z-6.387)<.016&&y<5.93),4)
  if(!anchor)return
  // 既存の庇の折れ面と正面の小口だけ。窓の幅・切れ目・開閉状態に手を入れない。
  const tops=facilitySection(ctx,18,t=>t.every(([x,y,z])=>x>=3.92&&x<=4.044&&y>=2.51&&y<=2.80&&z>=-3.37&&z<=4.36)
     &&Math.max(...t.map(q=>q[2]))-Math.min(...t.map(q=>q[2]))>1.66,16)
  if(!tops)return
  tops.remove()
  for(const [,t]of tops.rows)face(...t,t.some(q=>q[1]>2.77)?0xb82f40:0x922636)
  // 黒い壁の縦枠と上下コンテナの継ぎ目、2個の照明器具。
  const frame=0x23232a
  for(const [l,r]of [[4.18,4.302],[6.372,6.564],[8.641,8.76]])block(l,r,.28,5.906,6.376,6.445,frame)
  for(const [h,H]of [[2.965,3.159],[5.777,5.912]])block(4.179,8.765,h,H,6.374,6.471,frame)
  for(const x of [4.891,7.841]){
    block(x-.148,x+.148,2.622,2.893,6.378,6.489,0x16151a)
    const P=(a,h,d)=>[x+a,h,6.39+d]
    const l=P(-.202,2.601,.231),r=P(.202,2.601,.231),L=P(-.181,2.876,.147),R=P(.181,2.876,.147)
    quad(l,r,R,L,0x28272a)
    for(const s of [-1,1])quad(P(.202*s,2.601,.231),P(.181*s,2.876,.147),P(.181*s,2.876,-.009),P(.202*s,2.601,-.009),0x1f1e24)
    quad(L,R,P(.181,2.876,-.009),P(-.181,2.876,-.009),0x29282c)
    quad(l,r,P(.202,2.601,-.009),P(-.202,2.601,-.009),0x9d9387)
  }
  // 白い英字。各行を現地の文字の実幅と行間で三角形に展開する。
  const words={"Sweet Potato":[632,74,[[[64,21,80,72,94,72,103,38,113,72,127,72,143,21,129,21,119,56,110,21,97,21,88,55,86,53,78,21]],[[601,20,592,23,583,32,580,40,580,53,584,63,590,69,601,73,611,73,622,69,628,63,632,53,632,40,628,30,620,23,611,20],[603,30,612,31,617,36,619,41,618,55,612,62,609,63,600,62,595,57,593,51,594,38,600,31]],[[494,25,490,30,489,36,502,36,505,30,513,28,518,29,521,32,522,37,518,41,503,43,492,47,487,55,487,61,490,68,498,73,511,73,521,68,523,72,536,72,534,28,529,23,520,20,506,20],[522,48,521,58,516,64,506,65,501,61,500,57,503,52,520,47]],[[413,20,404,23,395,32,392,40,392,53,396,63,402,69,413,73,423,73,434,69,440,63,444,53,444,40,440,30,432,23,423,20],[415,30,424,31,429,36,431,41,430,55,424,62,421,63,412,62,407,57,405,51,406,38,412,31]],[[225,20,215,24,208,31,204,41,204,52,207,61,214,69,224,73,235,73,245,69,251,63,253,57,242,57,234,63,226,63,219,58,217,51,254,50,254,40,251,32,244,24,235,20],[217,40,219,35,226,30,235,31,241,39,240,42,218,42]],[[168,20,158,24,151,31,147,41,147,52,150,61,157,69,167,73,178,73,188,69,194,63,196,57,185,57,177,63,169,63,162,58,160,51,197,50,197,40,194,32,187,24,178,20],[160,40,162,35,169,30,178,31,184,39,183,42,161,42]],[[550,6,550,20,542,21,542,30,550,31,550,63,552,68,557,71,572,72,574,71,574,62,567,62,563,57,563,31,574,30,574,21,563,20,563,6]],[[458,6,458,20,450,21,450,30,458,31,458,63,460,68,465,71,480,72,482,71,482,62,475,62,471,57,471,31,482,30,482,21,471,20,471,6]],[[267,6,267,20,259,21,259,30,267,31,267,63,269,68,274,71,289,72,291,71,291,62,284,62,280,57,280,31,291,30,291,21,280,20,280,6]],[[372,4,365,2,328,2,328,72,343,72,344,46,369,45,377,41,381,36,384,27,383,16,379,9],[343,14,360,13,365,15,369,19,369,29,364,34,344,35]],[[16,2,4,13,3,26,5,31,16,39,40,46,45,51,45,57,39,62,27,63,21,61,16,56,15,50,0,50,1,57,4,63,16,72,24,74,37,74,51,69,59,58,59,45,57,41,49,34,21,26,17,22,17,17,22,12,33,11,42,17,43,22,57,22,56,14,49,5,40,1,24,0]]]],"& Strawberry":[618,90,[[[291,21,307,72,321,72,330,38,340,72,354,72,370,21,356,21,346,56,337,21,324,21,315,55,313,53,305,21]],[[534,21,533,72,547,72,547,42,553,34,557,32,566,32,567,23,585,70,585,75,582,79,571,80,571,90,585,90,593,86,598,77,618,21,604,22,593,56,581,21,560,20,553,23,547,30,546,21]],[[526,20,521,20,514,23,508,30,507,21,494,22,494,72,508,72,508,42,514,34,518,32,527,32]],[[456,20,446,24,439,31,435,41,435,52,438,61,445,69,455,73,466,73,476,69,482,63,484,57,473,57,465,63,457,63,450,58,448,51,485,50,485,40,482,32,475,24,466,20],[448,40,450,35,457,30,466,31,472,39,471,42,449,42]],[[243,25,239,30,238,36,251,36,254,30,262,28,267,29,270,32,271,37,267,41,252,43,241,47,236,55,236,61,239,68,247,73,260,73,270,68,272,72,285,72,283,28,278,23,269,20,255,20],[271,48,270,58,265,64,255,65,250,61,249,57,252,52,269,47]],[[231,20,226,20,219,23,213,30,212,21,199,22,199,72,213,72,213,42,219,34,223,32,232,32]],[[168,6,168,20,160,21,160,30,168,31,168,63,170,68,175,71,190,72,192,71,192,62,185,62,181,57,181,31,192,30,192,21,181,20,181,6]],[[376,2,376,71,389,71,390,65,394,70,402,73,416,71,422,66,427,55,427,38,424,30,419,24,410,20,399,21,391,27,390,2],[399,30,407,31,412,36,414,41,413,55,405,63,395,61,389,50,390,39,392,35]],[[16,4,12,8,9,16,11,25,16,32,3,42,0,49,0,56,3,64,8,69,18,73,32,72,42,65,49,72,65,72,51,55,55,50,58,38,47,38,46,43,43,46,34,35,39,32,46,23,47,16,44,8,40,4,32,1,23,1],[22,40,36,55,27,62,21,62,13,55,14,47],[26,10,32,11,35,15,35,21,28,28,23,23,21,18,22,14]],[[112,2,100,13,99,26,101,31,112,39,136,46,141,51,141,57,135,62,123,63,117,61,112,56,111,50,96,50,97,57,100,63,112,72,120,74,133,74,147,69,155,58,155,45,153,41,145,34,117,26,113,22,113,17,118,12,129,11,138,17,139,22,153,22,152,14,145,5,136,1,120,0]]]],"& Apple":[364,89,[[[335,19,325,23,318,30,314,40,314,51,317,60,324,68,334,72,345,72,355,68,361,62,363,56,352,56,344,62,336,62,329,57,327,50,364,49,364,39,361,31,354,23,345,19],[327,39,329,34,336,29,345,30,351,38,350,41,328,41]],[[270,22,263,19,254,19,247,22,243,27,242,21,229,21,229,89,243,89,244,65,252,71,263,72,272,68,278,61,281,51,281,40,277,29],[252,29,262,31,268,42,267,53,265,57,258,62,249,61,245,57,242,50,243,37,249,30]],[[209,22,202,19,193,19,186,22,182,27,181,21,168,21,168,89,182,89,183,65,191,71,202,72,211,68,217,61,220,51,220,40,216,29],[191,29,201,31,207,42,206,53,204,57,197,62,188,61,184,57,181,50,182,37,188,30]],[[291,1,291,71,304,71,304,1]],[[120,1,94,71,108,71,115,55,141,55,147,71,162,71,136,1],[128,18,137,43,119,44,118,42]],[[16,3,12,7,9,15,11,24,16,31,3,41,0,48,0,55,3,63,8,68,18,72,32,71,42,64,49,71,65,71,51,54,55,49,58,37,47,37,46,42,43,45,34,34,39,31,46,22,47,15,44,7,40,3,32,0,23,0],[22,39,36,54,27,61,21,61,13,54,14,46],[26,9,32,10,35,14,35,20,28,27,23,22,21,17,22,13]]]],"Lapoppo farm":[655,89,[[[577,20,577,71,590,71,590,38,592,33,598,29,605,30,609,35,609,71,622,71,622,41,625,32,630,29,635,29,641,34,642,71,655,71,655,33,649,22,641,19,633,19,626,22,621,27,613,20,602,19,595,22,590,27,589,20]],[[569,19,564,19,557,22,551,29,550,20,537,21,537,71,551,71,551,41,557,33,561,31,570,31]],[[485,24,481,29,480,35,493,35,496,29,504,27,509,28,512,31,513,36,509,40,494,42,483,46,478,54,478,60,481,67,489,72,502,72,512,67,514,71,527,71,525,27,520,22,511,19,497,19],[513,47,512,57,507,63,497,64,492,60,491,56,494,51,511,46]],[[378,19,369,22,360,31,357,39,357,52,361,62,367,68,378,72,388,72,399,68,405,62,409,52,409,39,405,29,397,22,388,19],[380,29,389,30,394,35,396,40,395,54,389,61,386,62,377,61,372,56,370,50,371,37,377,30]],[[338,22,331,19,322,19,315,22,311,27,310,21,297,21,297,89,311,89,312,65,320,71,331,72,340,68,346,61,349,51,349,40,345,29],[320,29,330,31,336,42,335,53,333,57,326,62,317,61,313,57,310,50,311,37,317,30]],[[277,22,270,19,261,19,254,22,250,27,249,21,236,21,236,89,250,89,251,65,259,71,270,72,279,68,285,61,288,51,288,40,284,29],[259,29,269,31,275,42,274,53,272,57,265,62,256,61,252,57,249,50,250,37,256,30]],[[195,19,186,22,177,31,174,39,174,52,178,62,184,68,195,72,205,72,216,68,222,62,226,52,226,39,222,29,214,22,205,19],[197,29,206,30,211,35,213,40,212,54,206,61,203,62,194,61,189,56,187,50,188,37,194,30]],[[155,22,148,19,139,19,132,22,128,27,127,21,114,21,114,89,128,89,129,65,137,71,148,72,157,68,163,61,166,51,166,40,162,29],[137,29,147,31,153,42,152,53,150,57,143,62,134,61,130,57,127,50,128,37,134,30]],[[62,24,58,29,57,35,70,35,73,29,81,27,86,28,89,31,90,36,86,40,71,42,60,46,55,54,55,60,58,67,66,72,79,72,89,67,91,71,104,71,102,27,97,22,88,19,74,19],[90,47,89,57,84,63,74,64,69,60,68,56,71,51,88,46]],[[0,1,0,71,49,71,49,59,15,58,15,1]],[[474,0,463,0,457,2,451,10,451,19,442,20,442,29,451,30,451,71,464,71,464,30,473,29,473,20,465,20,464,13,467,10,474,10]]]],"to the table":[534,71,[[[505,18,495,22,488,29,484,39,484,50,487,59,494,67,504,71,515,71,525,67,531,61,533,55,522,55,514,61,506,61,499,56,497,49,534,48,534,38,531,30,524,22,515,18],[497,38,499,33,506,28,515,29,521,37,520,40,498,40]],[[347,23,343,28,342,34,355,34,358,28,366,26,371,27,374,30,375,35,371,39,356,41,345,45,340,53,340,59,343,66,351,71,364,71,374,66,376,70,389,70,387,26,382,21,373,18,359,18],[375,46,374,56,369,62,359,63,354,59,353,55,356,50,373,45]],[[241,18,231,22,224,29,220,39,220,50,223,59,230,67,240,71,251,71,261,67,267,61,269,55,258,55,250,61,242,61,235,56,233,49,270,48,270,38,267,30,260,22,251,18],[233,38,235,33,242,28,251,29,257,37,256,40,234,40]],[[59,18,50,21,41,30,38,38,38,51,42,61,48,67,59,71,69,71,80,67,86,61,90,51,90,38,86,28,78,21,69,18],[61,28,70,29,75,34,77,39,76,53,70,60,67,61,58,60,53,55,51,49,52,36,58,29]],[[311,4,311,18,303,19,303,28,311,29,311,61,313,66,318,69,333,70,335,69,335,60,328,60,324,55,324,29,335,28,335,19,324,18,324,4]],[[132,4,132,18,124,19,124,28,132,29,132,61,134,66,139,69,154,70,156,69,156,60,149,60,145,55,145,29,156,28,156,19,145,18,145,4]],[[8,4,8,18,0,19,0,28,8,29,8,61,10,66,15,69,30,70,32,69,32,60,25,60,21,55,21,29,32,28,32,19,21,18,21,4]],[[461,0,461,70,474,70,474,0]],[[399,0,399,69,412,69,413,63,417,68,425,71,439,69,445,64,450,53,450,36,447,28,442,22,433,18,422,19,414,25,413,0],[422,28,430,29,435,34,437,39,436,53,428,61,418,59,412,48,413,37,415,33]],[[163,0,163,70,177,70,177,36,179,32,185,28,191,28,197,34,198,70,211,70,211,33,208,24,198,18,189,18,182,21,178,26,177,0]]]]}
  for(const [word,right,h,H]of [['Sweet Potato',6.012,2.293,2.518],['& Strawberry',5.987,1.991,2.217],['& Apple',5.399,1.714,1.934],['Lapoppo farm',6.063,1.420,1.649],['to the table',5.813,1.181,1.389]]){
    const [w,k,items]=words[word]
    for(const item of items){
      const loops=item.map(coords=>{
        const points=[]
        for(let i=0;i<coords.length;i+=2)points.push(new T.Vector2(4.511+coords[i]/w*(right-4.511),H-coords[i+1]/k*(H-h)))
        return points
      })
      const index=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),pts=loops.flat().map(p=>[p.x,p.y,6.414])
      for(const [i,j,k]of index)face(pts[i],pts[j],pts[k],0xf3efea)
    }
  }
  // 植物の輪。径と奥行きに厚みをもたせ、元の表示を中央に残す。
  const sample=[[737,1045,77],[740,1045,76],[754,1045,69],[768,1045,63],[790,1045,62],[826,1045,70],[813,1045,58],[824,1029,45],[810,1045,77],[814,1045,94],[826,1045,84],[826,1045,62],[826,1045,44],[826,1045,91],[826,1045,72],[826,1045,60],[826,1045,96],[826,1045,96],[792,1045,87],[776,1018,84],[759,1045,63],[761,1045,73],[780,1045,96],[793,1045,87],[740,1045,79],[704,917,64],[691,917,61],[698,917,77],[680,917,83],[680,917,96],[683,917,86],null,null,[680,917,91],[680,917,96],[683,947,92],[685,931,83],[716,939,66],[691,942,68],[680,959,82],[680,957,70],[680,928,53],[680,928,69],[688,957,92],[706,966,79],[680,959,50],[782,955,46],[680,944,88],[680,1005,88],[680,991,96],[680,952,63],[683,955,38],[826,979,31],[686,1045,54],[681,1045,67],[680,1045,69],[681,1022,63],[680,1045,62],[680,1018,64],[680,979,72],[702,1011,64],[725,1014,50],[699,1019,71],[712,1011,71],[720,1036,67],[710,1045,57],[705,1045,57],[719,1045,71],[708,1045,72],[714,1045,76],[724,1045,71],[738,1045,72]]
  const N=sample.length
  // VRの表示に隠れた上左の2区間だけ隣の輪郭から連結する。
  const profile=i=>sample[i%N]||sample[30].map((a,j)=>a+(sample[33][j]-a)*(i-30)/3)
  function wreath(i,j){
    const [inner,outer]=profile(i)
    const t=2*Math.PI*(i%N)/N,a=Math.PI*2*j/6
    const r=(inner+outer+(outer-inner)*Math.cos(a))*.0005
    return [5.345+r*Math.cos(t),4.769+r*Math.sin(t),6.472+.00034*(outer-inner)*Math.sin(a)]
  }
  for(let i=0;i<N;i++){
    const light=profile(i)[2]
    const tone=light<48?0x203d24:light<58?0x2d4c28:light<69?0x32552f:light<80?0x3e622c:0x486c3e
    for(let j=0;j<6;j++)quad(wreath(i,j),wreath(i+1,j),wreath(i+1,j+1),wreath(i,j+1),tone)
  }
  return true
}
// 4-4。Sora-08・11、RL-in25。隣の舞台と臨時テントは対象外。
function northRoom(ctx){
  const {face,quad,info}=ctx
  const nearby=t=>t.every(([x,y,z])=>Math.abs(x)<3.71&&Math.abs(z)<3.01&&y>.04&&y<2.34)
  const windows=facilitySection(ctx,4,t=>nearby(t)&&(
    t.every(q=>q[2]>2.99&&q[0]<-1.58)||
    t.every(q=>q[2]<-2.99)&&(t.every(q=>q[0]>1.83)||t.every(q=>q[0]<-1.70)||t.every(q=>q[0]>-.90&&q[0]<.69))||
    t.every(q=>q[0]>3.69&&q[2]<-.67)
  ),14)
  if(!windows)return
  windows.remove()
  // 裏の中央には枠がない。元の周辺の面にそのまま継ぐ。
  for(const [,t]of windows.rows)if(t.every(q=>q[2]<-2.99&&q[0]>-.90&&q[0]<.69))face(...t,0x25232b)
  const ranges=info.north=[]
  for(const sign of [1,-1,0]){
    const P=(x,y,z)=>sign?[x,y,sign*(3.001+z)]:[3.701+z,y,x]
    const plate=(l,r,b,t,z,c)=>quad(P(l,b,z),P(r,b,z),P(r,t,z),P(l,t,z),c)
    const frame=0x14151b
    function rail(l,r,b,t,z,d,c){
      plate(l,r,b,t,d,c)
      for(const y of [b,t])quad(P(l,y,z),P(r,y,z),P(r,y,d),P(l,y,d),c)
      for(const x of [l,r])quad(P(x,b,z),P(x,b,d),P(x,t,d),P(x,t,z),c)
    }
    // 左右の窓の高さは原データに従う。新規の中央は反対側に入っていた同じ窓の位置。
    const bays=sign===1?[[-3.471,-1.589,1.079,2.296,0xa69f99,0x666465],[-.893,.677,1.022,2.319,0x272630,0x313039]]:
      sign===-1?[[-3.277,-1.708,.07,1.948,0x8e8583,0x7e7677],[1.838,3.408,1.009,2.306,0x9d9799,0x878386]]:
      [[-2.329,-.681,1.013,2.273,0x908f92,0xa09994]]
    for(const [l,r,b,t,left,right]of bays){
      const m=(l+r)*.5,door=b<.1,offset=sign===1&&l> -1?.009:-.059
      const a=l+.067,A=r-.067,c=b+.061,C=t-.072
      for(const [x,X]of [[l,a],[A,r],[m-.034,m+.034]])rail(x,X,c,C,offset-.014,.064,frame)
      for(const [y,Y]of [[b,c],[C,t]])rail(l,r,y,Y,offset-.014,.069,frame)
      rail(l-.029,r+.029,t,t+.045,-.005,.107,0x19181e)
      for(const [x,X,tone]of [[a,m-.034,left],[m+.034,A,right]]){
        // VRの下端と中間の影から、奥のカーテンの折れを緩く起こす。
        const folds=tone<0x400000?[0,0]:[0,.011,-.007,.013,-.009,.009,-.005,.007,0]
        const f=(j,y)=>P(x+(X-x)*j/(folds.length-1),y,offset+folds[j])
        for(let j=1;j<folds.length;j++)quad(f(j-1,c),f(j,c),f(j,C),f(j-1,C),tone)
      }
      if(door)for(const s of [-1,1]){
        const x=m+s*.052
        rail(x-.012,x+.012,.872,1.116,.019,.112,0x716d69)
      }
    }
    const limit=sign?3.701:3.001
    rail(-limit,limit,2.647,2.796,-.003,.066,0x23222b)
    const edges=sign?[-3.701,-1.234,1.234,3.701]:[-3.001,3.001]
    for(const [i,x]of edges.entries()){
      const l=i===0?x:x-(i===edges.length-1?.12:.088)
      const r=i===edges.length-1?x:x+(i===0?.12:.088)
      rail(l,r,.033,2.646,-.003,.053,0x1b1c23)
    }
    // 短辺の右手前以外はテントの死角。元の2窓には板を重ねない。
    const stops=sign?bays:[...bays,[-.522,1.126,1.013,2.273],[1.287,2.934,1.013,2.273]]
    for(let i=0;i<edges.length-1;i++){
      const l=edges[i]+.127,r=edges[i+1]-.127,N=sign?8:21,period=(r-l)/N
      for(let j=0;j<N;j++){
        const x=l+period*(j+.5),cut=stops.find(([a,b])=>x+.1>a&&x-.1<b)
        // 梯形の鋼板の折れだけを作り、黒を縞として印刷しない。
        for(const [h,H]of cut?[[.035,cut[2]],[cut[3]+.045,2.645]]:[[.035,2.645]]){
          if(H-h<.04)continue
          const ix=info.count(),a=x-.061,b=x+.061
          plate(a,b,h,H,.029,0x25252b)
          for(const s of [-1,1])quad(P(x+s*.095,h,-.004),P(x+s*.061,h,.029),P(x+s*.061,H,.029),P(x+s*.095,H,-.004),0x242329)
          for(const t of [h,H])quad(P(x-.095,t,-.004),P(x+.095,t,-.004),P(b,t,.029),P(a,t,.029),0x23222a)
          ranges.push([ix,info.count(),sign])
        }
      }
    }
  }
  return true
}
function northFolds(g,material,info){
  const p=g.attributes.position,marks=new Int8Array(p.count)
  for(const [a,b,s]of info.north)marks.fill(s||2,a,b)
  g.setAttribute('northPanel',new T.Int8BufferAttribute(marks,1))
  if(!material.vertexShader)return
  material.vertexShader='attribute float northPanel;\n'+material.vertexShader.replace('  P=world.xyz;',`
  if(abs(northPanel)>.5){
    bool shortFace=northPanel>1.5;
    vec3 outward=mat3(modelMatrix)*(shortFace?vec3(1.,0.,0.):vec3(0.,0.,northPanel));
    vec3 gaze=cameraPosition-world.xyz;
    float northPitch=abs(dot(gaze,outward))/max(1.,dot(gaze,gaze));
    float fold=shortFace?position.x-3.701:northPanel*position.z-3.001;
    world.xyz-=outward*(fold+.007)*(1.-smoothstep(.024,.080,northPitch));
  }
  P=world.xyz;`)
}
// 19-0 休憩所3に併設の救護所。Mori-112,113,114。隣棟の階段、庇、既設の空調機を残す。
function forestSide(ctx){
  const {face,quad,block}=ctx
  const pair=facilitySection(ctx,19,t=>t.every(([x,y,z])=>x>=-1.32&&x<=6.051&&Math.abs(z+5.303)<.003&&y<2.68),2)
  const upper=facilitySection(ctx,19,t=>t.every(([x,y,z])=>x>=-2.24&&x<=6.051&&Math.abs(z+1.288)<.003&&y>2.65&&y<6.63)
    &&t.some(q=>q[1]>6.61),3)
  if(!pair||!upper)return
  pair.remove();upper.remove()
  // 点群の各標高帯で青の外側の位置を拾い、同じ壁の中を分割する。
  function bands(l,r,z,outline,paint,blue){
    for(let i=1;i<outline.length;i++){
      const [b,a,c]=outline[i-1],[h,A,C]=outline[i]
      function strip(x,X,u,U,tone){
        if(x<X)face([x,b,z],[X,b,z],[U,h,z],tone)
        if(u<U)face([U,h,z],[u,h,z],[x,b,z],tone)
      }
      strip(l,a,l,A,paint)
      strip(a,c,A,C,blue)
      strip(c,r,C,r,paint)
    }
  }
  const l=-1.315,r=6.045
  bands(l,r,-5.3035,[[-.026,l,l],[.17,l,l],[.30,l,-.57],[.45,l,-.08],[.60,l,.12],[.75,l,.31],[.90,l,.44],[1.2,l,.67],[1.5,l,.91],[1.8,l,1.17],[2.1,l,1.29],[2.4,l,1.33],[2.672,l,1.31]],0xdddada,0x2198ce)
  const a=-2.234
  bands(a,r,-1.2876,[[2.672,a,-.68],[3,a,-.38],[3.3,a,.45],[3.6,a,.8],[3.9,a,1.02],[4.05,a,1.07],[4.2,a,1.02],[4.5,a,.81],[4.8,a,.49],[4.95,a,.31],[5.1,a,.06],[5.25,-2.09,-.21],[5.4,-1.89,-.61],[5.50,-1.70,-1.06],[5.56,-1.44,-1.44],[6.62,-1.44,-1.44]],0xb0a4e2,0x61b9ec)
  face([a,2.656,-1.2876],[l,2.672,-1.2876],[a,2.672,-1.2876],0xb0a4e2)
  // 建物に付く小箱と管。黒白の境界は旧外壁と同じ切替え。
  const P=(v,y,o)=>[6.046+o,y,v]
  function tube(p,q,bend,rad,tone){
    const n=10
    const point=(a,j)=>bend(a,rad*Math.cos(2*Math.PI*j/n),rad*Math.sin(2*Math.PI*j/n))
    for(let i=0;i<n;i++){
      quad(point(p,i),point(q,i),point(q,i+1),point(p,i+1),tone)
      face(point(q,i),point(q,i+1),q,tone)
    }
  }
  const pole=([x,y,z],u,v)=>[x+u,y,z+v]
  for(const [v,cut,H]of [[-.095,1.76,1.76],[-2.91,1.33,1.84]]){
    tube(P(v,.013,.064),P(v,cut,.064),pole,.049,0x27252b)
    if(cut<H)tube(P(v,cut,.064),P(v,H,.064),pole,.049,0xb0aeb0)
    for(const h of [.30,H-.058])block(6.036,6.12,h-.024,h+.024,v-.052,v+.052,h<cut?0x222128:0x89898d)
  }
  block(6.04,6.174,2.094,2.445,-4.385,-4.026,0xb3b1b4)
  block(6.04,6.169,2.208,2.366,-4.631,-4.52,0xaeadb0)
  const disk=([x,y,z],u,v)=>[x,y+u,z+v]
  tube(P(-5.036,2.356,-.004),P(-5.036,2.356,.058),disk,.078,0x46444c)
  tube(P(-5.036,2.356,.039),P(-5.036,2.299,.242),disk,.041,0x393843)
  // 低い屋根の端。庇支持材・青い上屋と重ならない位置の突出部2か所。
  const tip=([x,y,z],u,v)=>[x+u,y+v,z]
  for(const x of [5.21,5.58])tube([x,1.982,-5.295],[x,1.982,-5.39],tip,.092,0x797a82)
  return true
}
// 17-1。南の外壁。竣工写真004、006で読める左右の矢印、外部扉の表示と赤い取付部。
function waterArrows(ctx){
  const {info,face,block}=ctx
  const wall=facilitySection(ctx,17,t=>t.every(([x,y,z])=>Math.abs(z-5.619)<.004&&x>=-9.51&&x<=.15)
    &&t.some(p=>p[0]<-9.49)&&t.some(p=>p[0]>.13)&&t.some(p=>p[1]<1.33)&&t.some(p=>p[1]>1.25),2)
  if(!wall)return
  const ink=info.water=[]
  // 矢印の軸と折れを切り合い、各向きの印字に同じ縮尺を使う。壁の木目と板割りは保持。
  const vector=(pts,map,tone,z=5.629)=>{
    for(let i=1;i<pts.length-1;i++){
      const indices=[0,i,i+1]
      face(...indices.map(j=>[...pts[j],z]),tone)
      for(const j of indices)ink.push(...map(...pts[j]))
    }
  }
  const marker=(l,r,y,tone,offset)=>{
    const w=.044,d=.125,span=.544
    const flat=(x,h)=>[(x-l)/.391,offset-(h-y)/(.088*4)+.125]
    vector([[l,y-w],[r-d-w,y-w],[r-d,y],[r-d-w,y+w],[l,y+w]],flat,tone)
    for(const s of [1,-1]){
      const map=(x,h)=>[s*(x-r+s*(y-h))*(.7071/.391),offset+.125-((x-r+d/2)+s*(h-y))*(.7071/.352)]
      vector([[r,y],[r-span,y+span*s],[r-span-d/2,y+(span-d/2)*s],[r-d,y]],map,tone)
    }
  }
  marker(-7.014,-5.344,1.296,0x201f23,0)
  marker(-5.037,-3.371,1.283,0xf6f2ef,.25)
  // 開口の後ろは既存の扉を使用。確認できた左端の小表示のみ。
  vector([[.395,1.489],[.881,1.489],[.881,1.58],[.395,1.58]],(x,h)=>[(x-.395)/.486,.75-(h-1.489)/.364],0xf6f2ef,5.356)
  const red=0x8d4132
  block(-3.129,15.531,2.023,2.099,5.612,5.708,red)
  for(let j=0;j<=16;j++){
    const x=-3.129+j*1.1
    block(x-.021,x+.021,2.47,2.498,5.619,6.585,red)
  }
  block(1.304,1.388,1.466,1.598,5.606,5.687,0x943b33)
  return true
}
// 文字だけのマスク。近接時の読み取り用に、一つの材質、同じ印字解像度に揃える。
function waterPrint(g,material,info){
  const uv=new Float32Array(g.attributes.position.count*2)
  uv.fill(-1);uv.set(info.water)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(!material.vertexShader||typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=384
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.strokeStyle='#fff'
  function type(word,x,y,w,h){
    ctx.save()
    ctx.font='bold '+h+'px sans-serif'
    ctx.translate(x,y);ctx.scale(w/ctx.measureText(word).width,1)
    ctx.fillText(word,0,0);ctx.restore()
  }
  type('WE ARE ALL FISH',22,50,352,46)
  type('IN ONE WATER',36,93,332,46)
  ctx.lineWidth=7
  for(let k=0;k<3;k++){
    const a=2*Math.PI*k/3
    ctx.beginPath();ctx.arc(446,64,33,a,a+1.59);ctx.stroke()
    ctx.beginPath();ctx.arc(446+33*Math.cos(a),64+33*Math.sin(a),7,0,Math.PI*2);ctx.fill()
  }
  function icons(x,y,scale){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
    for(let i=0;i<2;i++){
      const a=18+i*53
      ctx.beginPath();ctx.arc(a,12,9,0,Math.PI*2);ctx.fill()
      ctx.fillRect(a-7,24,14,29)
      ctx.fillRect(a-16,24,32,8)
      if(i)for(let j=0;j<23;j++)ctx.fillRect(a-8-j*.42,32+j,16+j*.84,1.2)
      for(const s of [-1,1])ctx.fillRect(a+5*s-3,52,6,22)
    }
    ctx.lineWidth=6
    ctx.beginPath();ctx.arc(124,51,20,.4,5.56);ctx.stroke()
    ctx.beginPath();ctx.arc(117,11,7,0,Math.PI*2);ctx.fill()
    ctx.beginPath();ctx.moveTo(118,22);ctx.lineTo(123,43);ctx.lineTo(143,43);ctx.lineTo(154,61);ctx.stroke()
    ctx.restore()
  }
  icons(27,154,1.08)
  type('ALL',292,165,74,29);type('GENDER',248,196,170,29);type('TOILET',260,227,155,29)
  icons(25,288,.86);icons(349,288,.86)
  type('ALL',219,293,61,25);type('GENDER',181,320,135,25);type('TOILET',190,347,124,25)
  const mask=new T.CanvasTexture(canvas)
  mask.flipY=false;mask.wrapS=T.RepeatWrapping
  material.uniforms.waterInk={value:mask}
  material.fragmentShader='uniform sampler2D waterInk;\n'+material.fragmentShader.replace('  vec3 base=tint*col;',`
  vec3 base=tint*col;
  if(U.y>=0.){
    float glyph=texture2D(waterInk,vec2(U.x,U.y/.75)).a;
    base=mix(base,vec3(U.y<.25?.927:.147),glyph);
  }`)
}
// 82-0 氷のクールスポット。Shinpo-12,13,16,17。屋根・軒先と既存の開口側板を維持。
function coolSpot(ctx){
  const {info,quad,face}=ctx
  const entrance=facilitySection(ctx,82,t=>t.every(([x,y,z])=>x>2.66&&x<3.71&&z<-.16&&z> -1.70&&y<2.59)
    &&t.some(p=>p[1]>2.57)&&t.some(p=>p[1]<0),2)
  const shell=facilitySection(ctx,82,t=>t.every(([x,y,z])=>Math.hypot(x,z)>4.3&&y>.09)
    &&t.some(q=>q[1]<2.58)&&t.some(q=>q[1]>2.57),28)
  if(!entrance||!shell)return
  entrance.remove()
  // 既存投影の縦線と新規の格子が重なるのを防ぐ。開口両脇と上の傾斜を保持。
  shell.remove()
  const ranges=info.ice=[]
  for(const [,t]of shell.rows){
    const x=t[0][0]+t[1][0]+t[2][0],z=t[0][2]+t[1][2]+t[2][2]
    const a=Math.round(Math.atan2(z,x)*6/Math.PI)*Math.PI/6
    ranges.push([info.count(),info.count()+3,Math.cos(a),Math.sin(a),3])
    face(...t,0xac8262)
  }
  // 12隅の高さは既存の屋根の取合い。内側は点群の帯、外側は既存外周との間に格子の見込みを取る。
  const rim=[3.594,3.514,3.405,3.297,3.218,3.189,3.218,3.296,3.405,3.513,3.594,3.623]
  const edge=Math.tan(Math.PI/12),outer=h=>4.343+.130*h
  for(let k=0;k<12;k++){
    const a=k*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
    const P=(x,h,z)=>[c*z-s*x,h,s*z+c*x]
    const plate=(l,r,b,t,z,Z,tone)=>quad(P(l,b,z),P(r,b,z),P(r,t,Z),P(l,t,Z),tone)
    const half=(h,d=0)=>(outer(h)+d)*edge
    const top=t=>rim[(11+k)%12]*(1-t)+rim[k]*t
    // 桟・束。各面の向きと見込みを渡す。
    function bar(x,b,z,X,t,Z,w,d,tone,thin=0){
      const from=info.count(),u=w/2
      const v=(i,j,h)=>h?P(X+i*u,t,Z+j*d):P(x+i*u,b,z+j*d)
      quad(v(-1,1,0),v(1,1,0),v(1,1,1),v(-1,1,1),tone)
      for(const i of [-1,1])quad(v(i,0,0),v(i,1,0),v(i,1,1),v(i,0,1),tone)
      for(const h of [0,1])quad(v(-1,0,h),v(1,0,h),v(1,1,h),v(-1,1,h),tone)
      if(thin)ranges.push([from,info.count(),c,s,thin])
    }
    const atDoor=k===0||k===11
    const b=atDoor?.115:.36,h=.971
    if(!atDoor){
      const w=half(b),W=half(h),first=info.count()
      if(k===1||k===10){
        // 入口の隣は旧下端が斜め。三角形のまま継ぐ。
        face(P(-w,b,outer(b)),P(w,b,outer(b)),P(k===1?W:-W,h,outer(h)),0xac8262)
      }else plate(-w,w,b,h,outer(b),outer(h),0xac8262)
      ranges.push([first,info.count(),c,s,3])
      quad(P(-w,b,outer(b)),P(w,b,outer(b)),P(4.228*edge,b,4.228),P(-4.228*edge,b,4.228),0x745140)
    }
    // 正面写真で約46周期を読み取れる範囲と全幅の比率。入口を遮らないよう上枠から始める。
    for(let j=0;j<48;j++){
      const t=(j+.5)/48,q=2*t-1,H=top(t)-.019
      const lintel=(k===0&&j<20)||(k===11&&j>=28)
      const y=lintel?2.582:atDoor?b+.245*Math.max(0,(Math.abs(q)-.18)/.82):b
      const x=q*half(y),X=q*half(H)
      bar(x,y,outer(y)-.013,X,H,outer(H)-.013,.024,.045,0xc09978,1)
    }
    // 入口から見える内側。木の柱、控え、格子と横胴縁。入口の二面をよける。
    if(atDoor)continue
    const side=3.472*edge
    const height=top(.5)-.073
    for(const [l,r,col]of [[.457,1.262,0xa98366],[1.262,1.967,0x707271],[1.967,2.534,0xa78062]]){
      plate(-side,side,l,r,3.472,3.472,col)
    }
    for(const y of [.36,1.232,1.942,2.5,2.918]){
      plate(-side,side,y,y+.058,3.43,3.43,0x986a4e)
      quad(P(-side,y,3.43),P(side,y,3.43),P(side,y,3.475),P(-side,y,3.475),0x895c42)
    }
    for(let j=0;j<16;j++){
      const x=side*((j+.5)/8-1)
      bar(x,.24,3.47,x,top((j+.5)/16)-.05,3.47,.036,-.09,0xb48562,2)
    }
    const corners=k===10?[-1,1]:[-1]
    for(const i of corners){
      const x=i*3.29*edge
      const crown=3.405+.0434*(c*3.29-s*x)
      bar(x,0,3.389,x,crown,3.389,.133,-.149,0xa67653)
      // 公式VRの柱頭と同じ方位に取る放射梁。既存屋根の傾きに従う。
      const joist=(d,y,r)=>P(x*r/3.29+d,r*(c-s*x/3.29)*.0434+y,r)
      for(const d of [-.058,.058])quad(joist(d,3.19,3.44),joist(d,3.19,.24),joist(d,3.407,.24),joist(d,3.407,3.44),0x9e714c)
      quad(joist(-.058,3.19,3.44),joist(.058,3.19,3.44),joist(.058,3.19,.24),joist(-.058,3.19,.24),0xb17d57)
      bar(x,height-.78,3.281,x*.753,3.26+.0434*(c*2.438-s*x*.753),2.438,.103,-.108,0xb48b68)
    }
  }
  coolSeats(ctx)
  return true
}
// 桟の影の参照位置を同じ面の面外方向に合わせる。個々の桟は残し、投影間隔で材の明暗だけを抑える。
function coolTimber(g,material,info){
  const p=g.attributes.position,out=new Float32Array(p.count*4)
  for(const [a,b,c,s,kind]of info.ice){
    for(let j=a;j<b;j++){
      const lateral=p.getZ(j)*c-p.getX(j)*s
      const phase=lateral*24/Math.tan(Math.PI/12)
      out.set([c,s,phase,kind===2?-1:kind===3?1:j<a+6?2:3],4*j)
    }
  }
  g.setAttribute('coolBlade',new T.Float32BufferAttribute(out,4))
  if(!material.vertexShader)return
  const pass='varying vec4 coolPlane;\n'
  material.vertexShader=pass+'attribute vec4 coolBlade;\n'+material.vertexShader.replace('  P=world.xyz;',`
  P=world.xyz;
  coolPlane=vec4(0.);
  if(abs(coolBlade.w)>.5){
    vec3 outDir=mat3(modelMatrix)*vec3(coolBlade.x,0.,coolBlade.y);
    coolPlane=vec4(outDir.xz,coolBlade.z,coolBlade.w);
    if(coolBlade.w>0.){
      float depth=dot(position.xz,coolBlade.xy)-4.343-position.y*.13;
      P+=outDir*(.038-depth);
      if(coolBlade.w>1.5){
        // 近くで表れた見込みを離れるにつれ壁内に納める。細い深度段差を接地影が拾うのを防ぐ。
        float range=length(cameraPosition.xz-P.xz);
        world.xyz-=outDir*.058*smoothstep(.52,1.48,range);
      }
    }
  }`)
  if(material.fragmentShader)material.fragmentShader=pass+material.fragmentShader.replace('  vec3 base=tint*col;',`
  vec3 base=tint*col;
  if(abs(coolPlane.w)>.5){
    bool outside=coolPlane.w>0.;
    vec3 panel=normalize(vec3(coolPlane.x,-.13,coolPlane.y));
    if(dot(view,panel)<0.)panel=-panel;
    float coolPitch=abs(dot(view,panel))/max(1.,dist);
    if(outside){
      // 画面上で重なる列では明暗を加算しない。木の奥行きは輪郭と入口に残る。
      float phase=coolPlane.z/(4.343+.13*P.y);
      float cycle=fwidth(phase);
      float signal=(1.-smoothstep(.14,.46,cycle))*smoothstep(.019,.115,coolPitch);
      float surface=coolPlane.w>2.5?-.036:coolPlane.w>1.5?.036:-.030;
      float transition=.5-.5*cos(6.2831853*phase);
      base=vec3(.647,.488,.370)*(1.+signal*(surface+.336*(transition-.5)));
      n=normalize(mix(panel,n,.026*signal));
    }else n=normalize(mix(panel,n,.19));
  }`)
  // 木格子を通る拡散光は建物全体の遮蔽だけでは拾えない。開口近くの採光と室内の木の反射色を補う。
  if(material.fragmentShader)material.fragmentShader=material.fragmentShader.replace('  vec3 result=base*(light*occ+key*direct);',`
  vec3 result=base*(light*occ+key*direct);
  if(coolPlane.w<.5){
    vec2 room=P.xz-vec2(-254.086,56.14);
    float inside=1.-smoothstep(3.68,4.02,length(room));
    float gate=1.-smoothstep(.37,2.48,distance(room,vec2(2.87,-1.06)));
    float openSky=smoothstep(2.28,3.4,P.y);
    vec3 ambient=vec3(.224,.181,.150)+vec3(.153,.139,.116)*gate+vec3(.095,.115,.124)*openSky;
    result+=base*ambient*(.78+.22*abs(n.y))*inside*(1.-after)*(1.-dusk*.63);
  }`)
}
// 50-0 森の集会所。Mori-78、79、80、83。開口に面した西の7区画と入口の表示のみ。
function forestHouse(ctx){
  const {info,front,block}=ctx
  const west=facilitySection(ctx,50,t=>t.every(([x,y,z])=>x> -5.41&&x<7.49&&Math.abs(z+5.017)<.006&&y<7.064),26)
  const name=facilitySection(ctx,50,t=>t.every(([x,y,z])=>x> -8.47&&x< -5.39&&Math.abs(z+.433)<.005&&y<3.56)
    &&t.some(p=>p[1]<0)&&t.some(p=>p[1]>3.55),2)
  const entrance=facilitySection(ctx,50,t=>t.every(([x,y,z])=>Math.abs(x+5.398)<.005&&y<3.562&&z<-.428&&z> -5.03),21)
  if(!west||!name||!entrance)return
  entrance.remove()
  west.remove()
  name.remove()
  const parts=info.house={panes:[],thin:[]}
  // 入口側。435-1の壁の足元と既存の幅から文字の端を求めた。
  front(-8.464,-5.398,-.029,3.556,-.433,0xa5a09a)
  // 足元が残る元データの8本の位置に合わせる。
  const axes=[-5.338,-3.516,-1.695,.127,1.948,3.769,5.591,7.412]
  const post=0x69544c,beam=0x594039,ash=0x978e82,wood=0x7b6359
  function rail(l,r,b,t,v,z,tone){
    block(l,r,b,t,v,z,tone)
    front(l,r,b,t,v,tone)
  }
  function pane(l,r,b,h){
    const z=-4.951
    parts.panes.push(l,b,z,l,h,z,r,h,z,r,h,z,r,b,z,l,b,z)
  }
  // 窓の間の太い柱。ガラスを通して見える後ろ側の面も閉じる。
  for(const x of axes){
    rail(x-.06,x+.06,-.029,7.059,-4.897,-5.017,post)
    for(const [b,t]of [[.062,3.194],[3.774,7.059]]){
      block(x-.033,x+.033,b,t,-5.016,-5.034,0x827970)
    }
  }
  for(let i=0;i<7;i++){
    const l=axes[i]+.06,r=axes[i+1]-.06
    for(const [b,t]of [[3.194,3.314],[3.654,3.774]])rail(l,r,b,t,-4.897,-5.017,beam)
    pane(l,r,3.314,3.654)
    // 上下で桟のない場所が異なる。点群ではこの区画だけ窓の範囲の測点が少ない。
    for(const upper of [false,true]){
      const b=upper?3.774:-.029,t=upper?7.059:3.194
      const framed=i!==1&&i!==6&&!(i===2&&upper)
      if(!framed){pane(l,r,b,t);continue}
      const foot=upper?4.528:.735,mid=upper?5.734:1.853,cap=upper?6.896:2.963
      if(upper)pane(l,r,b,foot-.045)
      else rail(l,r,b,foot-.045,-4.912,-4.986,0x5c655c)
      for(const y of [foot,mid,cap])rail(l,r,y-.045,y+.045,-4.900,-5.030,wood)
      if(cap+.045<t)pane(l,r,cap+.045,t)
      for(const [B,T]of [[foot+.045,mid-.045],[mid+.045,cap-.045]]){
        pane(l,r,B,T)
        const offset=info.count(),bar=(a,c,h,H)=>rail(a,c,h,H,-4.952,-4.989,ash)
        // Mori-78,80,83 の同じ窓で縦枠を含め明部が7本。縦6区画、上下の中桟。
        const L=l+.028,R=r-.028
        for(let j=0;j<=6;j++){
          const x=L+(R-L)*j/6,w=j===0||j===6?.026:.014
          bar(x-w,x+w,B,T)
        }
        const h=.5*(B+T)
        for(let j=0;j<6;j++){
          const a=L+(R-L)*j/6+(j===0?.026:.014),c=L+(R-L)*(j+1)/6-(j===5?.026:.014)
          bar(a,c,h-.011,h+.011)
        }
        parts.thin.push([offset,info.count()])
      }
    }
  }
  // 折れた入口側のガラス。435-0、1、4。左の二枚の上の見切りと足元、中央の2本の木柱。
  function upright(l,r,b,t,x,X,tone){
    rail(x,X,b,t,r,l,tone)
  }
  function sidePane(l,r,b,h){
    const x=-5.347
    parts.panes.push(x,b,l,x,b,r,x,h,r,x,h,r,x,h,l,x,b,l)
  }
  for(const z of [-3.135,-1.321]){
    upright(z-.060,z+.060,-.029,3.556,-5.398,-5.278,post)
    upright(z-.018,z+.018,.019,3.538,-5.409,-5.393,0x837772)
  }
  const steel=0x9b9d9b
  for(const [l,r]of [[-4.897,-3.195],[-3.075,-1.381],[-1.261,-.433]]){
    upright(l,r,.006,.082,-5.390,-5.285,steel)
    if(l< -4){
      upright(l,r,1.856,2.014,-5.416,-5.284,steel)
      sidePane(l,r,2.014,3.556)
      const c=(l+r)/2
      sidePane(l,c-.005,.082,1.856)
      sidePane(c+.005,r,.082,1.856)
      for(const v of [c-.058,c+.058])upright(v-.019,v+.019,.021,.112,-5.399,-5.373,0x75726d)
    }else sidePane(l,r,.082,3.556)
  }
  return true
}
function forestFrames(g,mat,info){
  const marks=new Int8Array(g.attributes.position.count)
  marks.fill(-1,0,6)
  for(const [l,r]of info.house.thin)marks.fill(1,l,r)
  g.setAttribute('houseTrim',new T.Int8BufferAttribute(marks,1))
  if(!mat.vertexShader||typeof document==='undefined')return
  const board=document.createElement('canvas')
  // Mori-79 と公式映像 36.5〜38秒。和英の端をそろえ、端末差があっても実際の字面で合わせる。
  board.width=1024;board.height=256
  const c=board.getContext('2d')
  c.fillStyle='white'
  function line(text,x,y,w,h){
    const m=c.measureText(text)
    const l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight
    const a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent
    c.save()
    c.translate(x,y)
    c.scale(w/(l+r),h/(a+b))
    c.fillText(text,l,a)
    c.restore()
  }
  c.font='600 128px "Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif'
  Array.from('森の集会所').forEach((ch,i)=>line(ch,35+202*i,8,146,111))
  c.font='600 56px Arial,sans-serif'
  line('Meeting House in the Forest',35,193,954,45)
  const ink=new T.CanvasTexture(board)
  mat.uniforms.houseInk={value:ink}
  mat.addEventListener('dispose',()=>ink.dispose())
  const tag='varying vec3 houseDetail;\n'
  mat.vertexShader=tag+'attribute float houseTrim;\n'+mat.vertexShader.replace('  P=world.xyz;',`
  houseDetail=vec3((-position.x-7.193)/1.080,(position.y-1.463)/.276,houseTrim);
  if(houseTrim>.5){
    vec3 outward=mat3(modelMatrix)*vec3(0.,0.,-1.);
    vec3 gaze=cameraPosition-world.xyz;
    float cover=abs(dot(gaze,outward))/max(1.,dot(gaze,gaze));
    float retain=smoothstep(.029,.135,cover);
    world.xyz-=outward*(1.-retain)*(-4.949-position.z);
    col=mix(vec3(.23,.23,.215),col,retain);
  }
  P=world.xyz;`)
  mat.fragmentShader=tag+'uniform sampler2D houseInk;\n'+mat.fragmentShader.replace('  vec3 base=tint*col;',`
  vec3 base=tint*col;
  if(houseDetail.z<-.5){
    float textFace=texture2D(houseInk,houseDetail.xy).a;
    // 公式映像 36.5、37.5、38秒。反射方向による明暗の境を、撮影位置と文字ごとの濃淡から近似。
    vec3 ray=reflect(-view,n);
    float along=dot(ray.xz,vec2(-.20114643,-.97956118));
    float across=dot(ray.xz,vec2(.97956118,-.20114643));
    float edge=along/max(.08,-across);
    float openSide=1.-smoothstep(1.02,1.46,edge);
    vec3 metal=mix(vec3(.415,.385,.359),vec3(.871,.847,.794),openSide);
    base=mix(base,metal,textFace);
  }`)
}
// 透過する部分だけ別の組として登録。呼出元と同じ解放処理を通す。
function forestPanes(meshes,light,frame,info){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(info.house.panes,3))
  geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(info.house.panes.length/3).fill(info.venue),1))
  geo.computeVertexNormals()
  const mat=light.material(0,null,[.235,.303,.302],false,true,50)
  mat.transparent=true
  mat.depthWrite=false
  mat.forceSinglePass=true
  if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
  vec3 ray=reflect(-view,n);
  float edge=pow(1.-abs(dot(view,n)),4.);
  vec3 paneLight=mix(vec3(.132,.175,.166)*(1.-after*.85),atmosphere(ray)*(.54-after*.28),smoothstep(-.08,.27,ray.y));
  result=mix(result,paneLight,.29+.39*edge);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),.42+.44*edge);`)
  const pane=new T.Mesh(geo,mat)
  pane.rotation.copy(frame.rotation)
  pane.position.copy(frame.position)
  pane.name='森の集会所西窓'
  meshes.push(pane)
}
export function eventWalls(key,meshes,light){
  if(key==='50')build(meshes,light,'219',-30.619,-17.906,-0.20114643,-0.97956118,forestHouse)
  if(key==='18')build(meshes,light,'138',-32.331,-156.347,0.08318684,-0.99653397,farmCafe)
  if(key==='4')build(meshes,light,'122',66.342,-283.163,0.25883962,-0.96592031,northRoom)
  if(key==='19')build(meshes,light,'139',79.074,-56.111,0.34277202,-0.93941862,forestSide)
  if(key==='17')build(meshes,light,'135',67.717,-178.692,0.99750938,0.07053395,waterArrows)
  if(key==='82')build(meshes,light,'255',-254.086,56.14,0.99577531,-0.09182335,coolSpot)
  if(key==='46')build(meshes,light,'212',463.044,29.692,-0.20456953,-0.97885204,japanMarket)
  if(key==='35')build(meshes,light,'192',-48.117,-156.751,0.99625432,0.08647161,manekiLanterns)
  if(key==='27')build(meshes,light,'030',-828.772,-396.1,0.55600577,-0.83117843,saunaBlock)
  if(key==='52')build(meshes,light,'223',133.985,83.583,-0.37011147,0.92898735,restHall)
  if(key==='61')build(meshes,light,'230',109.225,218.609,0.979252,-0.20264627,studioEast)
  if(key==='88')build(meshes,light,'276',-215.31,123.013,-0.79920687,0.60105605,studioWest)
  if(key==='44')build(meshes,light,'206',-538.737,-179.418,-.98900646,-.1478723,gateK)
  if(key==='44')build(meshes,light,'207',-630.229,-214.599,-.83168084,-.55525398,gateJ)
  if(key==='26')build(meshes,light,'158',-603.007,-471.699,-.55385924,.83261032,windH)
  if(key==='26')build(meshes,light,'161',-629.746,-500.404,.83284521,.55350597,windG)
  if(key==='37')build(meshes,light,'195',-61.922,-67.728,-.30770168,-.95148288,earthFront)
  if(key==='46')build(meshes,light,'210',382.304,269.107,.78878202,.61467302,guestHouse)
  if(key==='24')build(meshes,light,'028',-640.2176,-581.2844,-.547262,.836955,gallery)
  if(key==='1')build(meshes,light,'109',182.858,-305.846,-.95794036,-.28696737,eastShop)
  if(key==='3')build(meshes,light,'120',-17.092,-355.799,-.95975052,-.28085396,westRingShop)
  if(key==='35')build(meshes,light,'193',-63.995,-154.497,.08717518,-.996193,sushi)
  if(key==='61')build(meshes,light,'229',163.394246,209.195939,-.91183117,.41057495,watersideEast)
  if(key==='84')build(meshes,light,'256',-243.431496,134.889445,.28496595,-.95853374,watersideWest)
  if(key==='57')build(meshes,light,'075',286.008,253.556,-.88448605,.46656664,rayHall)
  if(key==='46')build(meshes,light,'215',581.536,-41.62,-.6340814,.7732663,gateShop)
  if(key==='46')addShinePorch(meshes,light)
  if(key==='44')build(meshes,light,'205',-462.411,-168.344,.98878098,.14937262,westShop)
  if(key==='44')build(meshes,light,'052',-710.8302,-306.0856,0,-1,camp)
}
