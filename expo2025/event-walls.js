// 案内用の建物番号と実測した座標の両方で照合する。対象外の壁・後ろの入口・演出は既存のまま。
import * as T from './lib/three.module.min.js'
function build(meshes,light,id,X,Z,dx,dz,make){
  const name='一般施設'+id
  if(meshes.some(m=>m.name===name))return
  const info={},smooth=[],pos=[],cols=[],color=new T.Color()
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
  if(id==='028'||id==='058'||id==='075'||id==='109'){
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,id==='028'?24:id==='058'?46:id==='075'?57:1)
  }else if(id==='052'){
    // 既存の外壁照明を同じ建築物IDで使い、なだらかな部分だけ頂点法線を利用する。
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,44)
    if(material.fragmentShader){
      // 躯体には写真の代用となる建具や縦筋を塗らず、実測した面へ既存の配光だけを適用。
      material.fragmentShader=material.fragmentShader.replace('if((kind==9||kind==10||kind==11||kind==12||kind==13||kind==14)&&abs(dot(toolNormal,n))>.62)', 'if(abs(dot(toolNormal,n))>.62)')
      material.fragmentShader=material.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
    }
  }else material=light.material(9,null,[1,1,1],true)
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.rotation.y=Math.atan2(-dz,dx)
  mesh.position.set(X,0,Z)
  meshes.push(mesh)
}
// 052の東側。西の小扉は別の開口。No.16 図1・8、Kaze-46、48、06OC95764E・95860E。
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
  for(let k=58;k<=313;k++){
    const j=cut[0]+3*k
    if(j+2>=ix.length)return
    const a=[0,1,2].map(i=>local(p,ix[j+i]))
    const n=new T.Triangle(...a.map(q=>new T.Vector3(...q))).getNormal(new T.Vector3())
    if(n.y<.31||!a.every(([x,y,z])=>Math.abs(x+2.09)<11.7&&z<.081&&z> -18.86&&y>.04&&y<5.65))return
    face(...a,0xf1efeb)
    cut.push(j)
  }
  smooth.push([0,768])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  geom.index.needsUpdate=true
  // 原形状の開口縁は全点使用。上の殻は切らず、曲がった小口から奥の壁まで連続させる。
  const lip=x=>[x,2.526-.242*x*x,.07-.104*(10.56-x*x)]
  const wall=x=>-2.937-.041*(x-.14)**2
  const chain=[[-3.437,-.024,-.009],...arr,[3.441,-.024,.017]]
  const cream=0xebe7df,grey=0xdad5ca
  let u,v,r
  for(let j=0;j<chain.length-1;j++){
    const a=chain[j],b=chain[j+1],steps=Math.max(1,Math.ceil((b[0]-a[0])/.13))
    for(let k=0;k<=steps;k++){
      if(j&&k===0)continue
      const f=k/steps,q=a.map((x,i)=>x+(b[i]-x)*f)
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
// 058の1階。協会VR E11-03、06、点群の円弧と両端の建具。上の投影面は触らない。
function foyer({meshes,local,quad,info}){
  const g=meshes.find(m=>m.userData.label==='3-46-0')?.geometry
  if(!g?.index)return
  const ix=g.index.array,p=g.attributes.position,cut=[],upper=[]
  const angle=([x,y,z])=>Math.atan2(z-.035,x-14.22)*180/Math.PI
  for(let j=0;j<ix.length;j+=3){
    const a=[0,1,2].map(k=>local(p,ix[j+k]))
    if(!a.every(([x,y,z])=>x>35.95&&x<50.2&&z> -6.1&&z<27.49&&y<4.56))continue
    if(!a.some(q=>q[1]<0)||!a.some(q=>q[1]>4.53))continue
    cut.push(j)
    for(const q of a)if(q[1]>4.53&&!upper.some(v=>Math.abs(angle(v)-angle(q))<.02))upper.push(q)
  }
  if(cut.length!==14||upper.length!==8)return
  upper.sort((a,b)=>angle(a)-angle(b))
  if(Math.abs(angle(upper[0])+9.796)>.04||Math.abs(angle(upper.at(-1))-51.478)>.04)return
  info.venue=g.attributes.venue.getX(ix[cut[0]])
  for(const j of cut)ix[j+1]=ix[j+2]=ix[j]
  g.index.needsUpdate=true
  const l=-9.2,r=45.05,H=4.541,B=-.024,wall=0xd8cdc0
  function polar(a,r,y,w=0){
    const k=a*Math.PI/180,c=Math.cos(k),s=Math.sin(k)
    return [14.22+c*r-s*w,y,.035+s*r+c*w]
  }
  const back=y=>31.4-.327*y
  // 切り取った縁に天井をつなぐ。庇の外周は既存のまま。
  for(let j=0;j<upper.length-1;j++){
    const a=upper[j],b=upper[j+1]
    quad(a,b,polar(angle(b),29.73,H),polar(angle(a),29.73,H),0x221e20)
  }
  for(let j=0;j<54;j++){
    const a=l+(r-l)*j/54,b=l+(r-l)*(j+1)/54
    quad(polar(a,back(B),B),polar(a,back(H),H),polar(b,back(H),H),polar(b,back(B),B),wall)
  }
  // 内壁から放射状に伸びる軒裏。点群の周期とE11-06中央の明暗間隔で近似。
  for(let j=0;j<108;j++){
    const a=l+(r-l)*(j+.5)/108
    const inside=back(H-.13),outside=35.31
    const p=(R,d,y)=>polar(a,R,H-y,d)
    for(const s of [-.027,.027])quad(p(inside,s,.13),p(outside,s,.13),p(outside,s,0),p(inside,s,0),0x29262a)
    quad(p(inside,-.027,.13),p(outside,-.027,.13),p(outside,.027,.13),p(inside,.027,.13),0x464345)
    quad(p(outside,-.027,.13),p(outside,.027,.13),p(outside,.027,0),p(outside,-.027,0),0x302d30)
  }
  for(const [a,sign,tip,outer]of [[l,1,36.82,upper[0]],[r,-1,36.25,upper.at(-1)]]){
    const P=(R,y,d=0)=>polar(a,R,y,d*sign)
    const sill=.105,lintel=3.16,first=31.43,last=tip-.34
    function panel(x,X,y,Y,d,t){quad(P(x,y,d),P(x,Y,d),P(X,Y,d),P(X,y,d),t)}
    function frame(x,X,y,Y,d,t){
      panel(x,X,y,Y,d,t)
      for(const u of [x,X])quad(P(u,y),P(u,Y),P(u,Y,d),P(u,y,d),0x332f2b)
      for(const h of [y,Y])quad(P(x,h),P(X,h),P(X,h,d),P(x,h,d),0x332f2b)
    }
    // 両側の戸当たり、方立、足元と欄間。内部の人物や催事ごとの仮設掲示を作らない。
    quad(P(back(B),B),P(back(H),H),P(first,H),P(first,B),0x342e2b)
    panel(first,last,lintel,H,0,0x302b2b)
    panel(first,last,B,sill,0,0x423d3b)
    panel(first,last,sill,lintel,0,0x1e1d20)
    frame(first,last,lintel-.065,lintel+.06,.072,0x554b43)
    frame(first,last,sill,sill+.105,.072,0x665f58)
    for(let k=0;k<=5;k++){
      const x=first+(last-first)*k/5
      frame(x-.039,x+.039,sill+.105,lintel-.065,.072,0x554b43)
    }
    panel(last,tip,B,H,0,0xe3dfd9)
    quad(P(tip,B),P(tip,H),outer,[outer[0],B,outer[2]],0xe5e1dc)
  }
  return true
}
// 075 レイガーデン。RL-out02・03、06OC95993B/C。ガラス戸の並ぶ部分を実測位置まで下げる。
function rayHall({meshes,local,quad,face,info}){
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
  let frontCount=0,sideCount=0,woodCount=0
  for(let j=0;j<ix.length;j+=3){
    const tri=[0,1,2].map(k=>local(p,ix[j+k]))
    if(!tri.some(q=>q[0]>x0))continue
    const wall=tri.every(q=>Math.abs(v(q)-18.79)<.045)
    const end=tri.every(q=>q[0]>23.42&&q[0]<23.74&&v(q)>14.43&&v(q)<18.86)
    if((wall||end)&&tri.some(q=>q[1]<H)&&tri.some(q=>q[1]>0)){
      if(wall)frontCount++;else sideCount++
      const [lo,hi]=clip(tri,q=>H-q[1])
      const [,left]=clip(lo,q=>q[0]-x0)
      fill(hi,0xa7a7a3);fill(left,0x717478)
      cut.push(j)
      continue
    }
  }
  const roof=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===708*3)?.geometry
  if(!roof)return
  const ri=roof.index.array,top=[]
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
  // 方立の間の見通せない部分は暗い反射色のみ。建具背後の内装は作らない。
  const spans=[12.58,13.69,15.2,16.72,18.2,19.7,21.22,22.7,24.2,25.68,27.18,28.68,30.18,31.88]
  pane(x0,x1,B,H,z,glass)
  for(const x of spans)bar(x-.036,x+.036,.12,H,z,z+.117,steel)
  for(const [y,Y]of [[.02,.12],[2.245,2.335],[4.015,4.095]])bar(x0,x1,y,Y,z+.117,z+.149,steel)
  for(const x of [16.72,21.22,25.68,31.68])bar(x-.125,x+.125,B,H,z+.148,z+.407,pale)
  quad(P(x0,B,z),P(x0,H,z),P(x0,H,18.795),P(x0,B,18.795),0x929394)
  quad(P(x1,B,z),P(x1,H,z),P(x1,H,9.93),P(x1,B,9.93),glass)
  for(const t of [10.01,11.48,12.96])bar(x1-.012,x1+.075,B,H,t-.036,t+.036,steel)
  quad(P(x0,H,z),P(x1,H,z),P(x1,H,18.91),P(x0,H,18.91),pale)
  quad(P(25.36,H,9.93),P(x1,H,9.93),P(x1,H,z),P(25.36,H,z),pale)
  pane(x0,x1,H,5.07,18.95,pale)
  for(const x of [x0,x1])quad(P(x,H,z),P(x,5.07,z),P(x,5.07,18.95),P(x,H,18.95),pale)
  quad(P(x1,H,9.93),P(x1,H,z),P(x1,5.07,z),P(x1,5.07,9.93),pale)
  quad(P(x0,5.07,z),P(x1,5.07,z),P(x1,5.07,18.95),P(x0,5.07,18.95),pale)
  quad(P(25.36,5.07,9.93),P(x1,5.07,9.93),P(x1,5.07,z),P(25.36,5.07,z),pale)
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
export function eventWalls(key,meshes,light){
  if(key==='24')build(meshes,light,'028',-640.2176,-581.2844,-.547262,.836955,gallery)
  if(key==='1')build(meshes,light,'109',182.858,-305.846,-.95794036,-.28696737,eastShop)
  if(key==='57')build(meshes,light,'075',286.008,253.556,-.88448605,.46656664,rayHall)
  if(key==='46')build(meshes,light,'058',394.05,165.245,-.9583572,-.28557219,foyer)
  if(key==='44')build(meshes,light,'052',-710.8302,-306.0856,0,-1,camp)
}
