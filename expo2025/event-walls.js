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
  if(id==='120'||id==='205'||id==='215'||id==='229'||id==='256'){
    g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(info.venue),1))
    material=light.material(0,null,[1,1,1],true,true,id==='120'?3:id==='215'?46:id==='229'?61:id==='256'?84:44)
  }else if(id==='193')material=finishSushi(g,light,info.venue)
  else if(id==='028'||id==='058'||id==='075'||id==='109'){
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
      float u=x+.027*sin(P.y*3.+time*2.1+x*5.)+.012*sin(8.*P.y+time*3.);
      float fall=P.y+time*2.6;
      float thin=1.-smoothstep(.006,.031,fwidth(x));
      float stria=.428+.113*sin(21.*u+fall)*sin(14.*x-fall)+.072*sin(44.*u+fall*3.);
      stria+=thin*(.072*sin(157.*u+fall*2.3)+.052*sin(81.*u-fall*5.));
      float foam=1.-smoothstep(.085,.35,h-.027*sin(u*9.+time));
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
// 120。RL-out28〜30 実写のAFRICAN FOOD&GOODS。北面のmarketNorth、階段と庇は既設。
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
export function eventWalls(key,meshes,light){
  if(key==='24')build(meshes,light,'028',-640.2176,-581.2844,-.547262,.836955,gallery)
  if(key==='1')build(meshes,light,'109',182.858,-305.846,-.95794036,-.28696737,eastShop)
  if(key==='3')build(meshes,light,'120',-17.092,-355.799,-.95975052,-.28085396,westRingShop)
  if(key==='35')build(meshes,light,'193',-63.995,-154.497,.08717518,-.996193,sushi)
  if(key==='61')build(meshes,light,'229',163.394246,209.195939,-.91183117,.41057495,watersideEast)
  if(key==='84')build(meshes,light,'256',-243.431496,134.889445,.28496595,-.95853374,watersideWest)
  if(key==='57')build(meshes,light,'075',286.008,253.556,-.88448605,.46656664,rayHall)
  if(key==='46')build(meshes,light,'215',581.536,-41.62,-.6340814,.7732663,gateShop)
  if(key==='46')build(meshes,light,'058',394.05,165.245,-.9583572,-.28557219,foyer)
  if(key==='44')build(meshes,light,'205',-462.411,-168.344,.98878098,.14937262,westShop)
  if(key==='44')build(meshes,light,'052',-710.8302,-306.0856,0,-1,camp)
}
