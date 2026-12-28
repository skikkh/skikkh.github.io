import {yumeshimaRoad} from './yumeshima-road.js'
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

// 航空写真を参照し、夢洲東の倉庫、ヤード、外周道路を補う
export function port(scene,light,mobile){
  const site=new T.Group()
  scene.add(site)
  const wall=batch(site,light.material(7,null,[1,1,1])),prop=batch(site,light.material(5,null,[1,1,1]))
  let seed=9577
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const x=p=>311.12+2.7661*p,z=p=>-1033.64+2.772*p
  const color=[0x384658,0xa1453a,0x81352f,0x244054,0x56666c,0x988677,0xc1c3b9,0x1f5256]
  const roofs=[0xb1b4b7,0xaaa9a5,0x858f9a,0xbac4ca,0x8b9597]
  const ca=Math.cos,sa=Math.sin
  function yard(u,w,a){
    // 51357381。構内の車道・駐車列・北の待機列を覆う仮棟。付属物も同じ呼出し順で除外する。
    if((u===x(406)&&w===z(243))||(u===x(198)&&w===z(192))||(u===x(281)&&w===z(96)))return ()=>{}
    const c=ca(a),s=sa(a)
    return function(add,dx,dz,y,b,d,h,k){
      add(u+dx*c-dz*s,y,w+dx*s+dz*c,b,h,d,k,-a)
    }
  }
  const buildings=[
    [281,96,201,94,27,.65],[319,93,51,38,22,.63],[198,192,185,173,17,.657],
    [138,216,23,239,14,.678],[336,185,149,31,16,-.88],[393,191,92,24,12,.67],
    [164,365,138,96,35,.66],[117,451,85,57,19,.655],[168,477,53,78,16,.655],
    [162,559,96,61,22,.67],[121,540,115,55,13,.64],[80,510,128,66,12,.64],
    [114,598,133,21,6,.615],[279,256,74,16,12,.63],[406,243,111,18,9,.658],
    [210,255,71,16,6,-.89],[143,181,27,181,8,.644],[224,84,173,19,11,-.912],
    [134,400,66,19,9,.653],[181,73,61,54,12,.662],
  ]
  buildings.forEach(([X,Z,b,d,h,a],i)=>{
    // 南東の管理・供給処理棟と重なる仮の倉庫。後続の乱数は同じ順に消費する。
    const covered=(X===162&&Z===559&&b===96&&d===61)||(X===121&&Z===540&&b===115&&d===55)||(X===80&&Z===510&&b===128&&d===66)
    // 51357381。北の待機場への道、夢洲東交差点の南西など、白線を覆う仮の棟と付属物。
    const onRoad=(X===143&&Z===181&&b===27&&d===181)||(X===224&&Z===84&&b===173&&d===19)||
      (X===210&&Z===255&&b===71&&d===16)
    // 埠頭道路西の白い屋根。正射の四隅から長辺160 m、短辺35.5 m。高さと軒の出は旧値。
    const quayStore=X===336&&Z===185&&b===149&&d===31
    if(quayStore){
      const place=yard(1226.2,-535.9,-.8862)
      place(wall,0,0,h*.5,158.4,33.9,h,roofs[i%5])
      place(prop,0,0,h,160,35.5,.85,roofs[(i+3)%5])
    }
    // 置換後も旧寸法で下のループを通し、後続の棟・コンテナの乱数列を維持する。
    const put=covered||onRoad||quayStore||(X===138&&Z===216&&b===23&&d===239)?()=>{}:yard(x(X),z(Z),a)
    put(wall,0,0,h*.5,b,d,h,roofs[i%5])
    put(prop,0,0,h,b+1.6,d+1.6,.85,roofs[(i+3)%5])
    if(i===6){
      for(let row=-3;row<=3;row++){
        for(let j=-5;j<=5;j++)put(prop,j*11,row*11,h+1,10,9.8,1.08,0x485460)
      }
    }else{
      for(let f=0;f<Math.round(b*d/636);f++){
        const dx=rand()*(b-11)-b*.5+5.5,dz=rand()*(d-7)-d*.5+3.5
        put(prop,dx,dz,h+1.45,5+4*rand(),4.8,2.6,0xc7c7c4)
        put(prop,dx,dz,h+2.94,3.2,3.6,.38,0x666970)
      }
    }
    for(let f=-b*.45;f<b*.44;f+=9){
      put(prop,f,d*.5+.46,2.95,5,1,5.92,0x434751)
      if(rand()>.53)put(prop,f,d*.5+5,2.2,2.73,10,3.82,0xcaccce)
    }
  })
  // コンテナ列。東エントランスの外側にある護岸上に配置
  for(const [X,Z,n,m] of [[364,405,13,8],[302,507,7,3],[289,341,11,7],[393,254,8,5],[405,160,6,5],[237,416,7,4],[117,578,8,5]]){
    // カーボンリサイクルファクトリーとその手前の構内道路・駐車場を覆う仮の列。
    const put=X===117&&Z===578&&n===8&&m===5?()=>{}:yard(x(X),z(Z),-.896)
    for(let row=0;row<m;row++)for(let col=0;col<n;col++){
      if(rand()<(X===364?.12:.36))continue
      const length=(2.2+Math.floor(rand()*3))*2.6
      const dx=(col-(n-1)*.5)*12.7,dz=(row-(m-1)*.5)*11.8
      // 埠頭の橙線間とその右端の明るい帯にかかる3列。上段と色の乱数も消費する。
      const place=X===393&&Z===254&&row>=1&&row<=3?()=>{}:put
      place(prop,dx,dz,length*.5,12.12,8.44,length,color[Math.floor(rand()*8)])
      if(!mobile&&rand()>.36)place(prop,dx,dz-2.99,length+.6,12.12,2.6,1.32,color[Math.floor(rand()*8)])
    }
  }
  yumeshimaRoad(scene,light,mobile)
  portLanes(scene,light,mobile)
  // 第213回の仮道路4本で消費していた乱数。後続の工事区画の配置は変えない。
  for(let i=0;i<(mobile?826:1256);i++)rand()
  // 西の連絡歩道と第2交通ターミナル。51357380では旧仮バス列は
  // 太陽光パネルと団体乗降場をまたぐ。乱数の順序を保ち仮車両だけ除外。
  for(let k=0;k<18*6;k++)rand()
  function atSecond(X,Z,r){
    const x=-.83236*(X+589.42)-.55424*(Z+286.1)
    const q=.55424*(X+589.42)-.83236*(Z+286.1)
    const northRoad=x> -224.5-r&&x< -197.63+r&&q>394-r&&q<811+r
    // 北端の曲線へ向かう取付。仮の資材置場・機材だけを車道の外に残す。
    const approach=q>810-r&&q<930+r&&x> -225-r&&x< -201+r
    return approach||northRoad||(x> -197.63-r&&x< -18+r&&q>430.32-r&&q<819.04+r)
  }
  // 51357380。工事区画を斜めに横切る明るい通路。車両の写る区間だけ仮資材を除く。
  const along=ca(.585),across=sa(.585),cw=ca(.585-.2),sw=sa(.585-.2)
  function onWorkLane(x,z,w,d){
    const u=(x-95)*along+(z+699)*across-6,v=(z+699)*along-(x-95)*across+6
    return Math.abs(u)<74+(cw*w+sw*d)*.5&&Math.abs(v)<9+(sw*w+cw*d)*.5&&
      Math.abs(cw*u-sw*v)<w*.5+74*cw+9*sw&&Math.abs(sw*u+cw*v)<d*.5+74*sw+9*cw
  }
  for(let j=0;j<90;j++){
    const X=365*rand()-142,Z=-878+rand()*235
    const deep=rand()*18+8
    const y=rand()*1.2,w=6+rand()*16,h=2+rand()*4
    if(atSecond(X,Z,Math.hypot(w,deep)*.5)||onWorkLane(X,Z,w,deep))continue
    // 資材の実高は不明。見えていた上端を動かさず、島面より下の部分だけを切る。
    const top=y+h*.5
    prop(X,top*.5,Z,w,top,deep,[0x9a8e78,0xbbb49f,0xb3a893][j%3],-.2)
  }
  for(let j=0;j<21;j++){
    const X=rand()*386-141,Z=-863+rand()*207
    const turn=rand()*6
    if(atSecond(X,Z,3.6))continue
    const put=yard(X,Z,turn)
    put(prop,0,0,1.4,6.2,3,2.8,0xc78532)
    put(prop,.83,0,3.5,2.5,2.46,1.78,0x676966)
    put(prop,-2.6,0,6.4,1.13,.65,12,0xe7b23a)
  }
  wall.add();prop.add()
  return site
}

// PLATEAU 正射 51357381。三つの構内区画を別々の実測方向で切る。
// 線と地色で同じ平面を分割し、島面からの高さと深度補正は yumeshima-road.js に合わせる。
function portLanes(scene,light,mobile){
  const positions=[],colors=[],indices=[],panels=[]
  const asphalt=0x494b4e,white=0xdadacf,orange=0xc68d56
  function plane(x,z,a){
    const c=Math.cos(a),s=Math.sin(a),cuts=new Map()
    // 破線の端と長い舗装の辺に同じ頂点を置く。単精度化後の隙間や二重面を避ける。
    function vertex(u,v,k){
      positions.push(x+c*u-s*v,.018,z+s*u+c*v)
      colors.push(k>>16,k>>8&255,k&255)
      return positions.length/3-1
    }
    return (u0,u1,v0,v1,k)=>{
      for(const v of [v0,v1]){
        if(!cuts.has(v))cuts.set(v,new Set())
        cuts.get(v).add(u0).add(u1)
      }
      panels.push(()=>{
        const edge=v=>[...cuts.get(v)].filter(u=>u>u0+.001&&u<u1-.001).sort((a,b)=>a-b).concat(u1)
        const lo=edge(v0),hi=edge(v1)
        let i=0,j=0,p=vertex(u0,v0,k),q=vertex(u0,v1,k)
        while(i<lo.length||j<hi.length){
          if(j===hi.length||i<lo.length&&lo[i]<=hi[j]){
            const r=vertex(lo[i++],v0,k)
            indices.push(p,q,r);p=r
          }else{
            const r=vertex(hi[j++],v1,k)
            indices.push(p,q,r);q=r
          }
        }
      })
    }
  }

  // コンテナ列の間。橙の実線、白い破線の読める区間、右端の淡色帯。
  const quay=plane(1425.967,-364.26,-.886)
  const band=(a,b,k)=>{
    if(k!==asphalt)return quay(-85.4,62,a,b,k)
    const p=b<=-3.68?61.1:-81.5,top=b<=-3.68?Math.min(b,-4.15):b
    quay(-85.4,p,a,top,k)
    quay(p,p+.30,a,top,white)
    quay(p+.30,62,a,top,k)
    if(top<b)quay(-85.4,62,top,b,k)
  }
  function broken(v0,v1,count){
    let start=-85.4
    for(let i=0;i<count;i++){
      const u=-81.5+i*10
      quay(start,u,v0,v1,asphalt)
      quay(u,u+5,v0,v1,white)
      start=u+5
    }
    if(v1< -3.68){
      quay(start,58.5,v0,v1,asphalt)
      quay(58.5,61.4,v0,v1,white)
      start=61.4
    }
    quay(start,62,v0,v1,asphalt)
  }
  band(-10.88,-10.68,orange)
  band(-10.68,-7.28,asphalt)
  broken(-7.28,-7.12,14)
  band(-7.12,-3.68,asphalt)
  band(-3.68,-3.48,orange)
  band(-3.48,-.08,asphalt)
  broken(-.08,.08,9)
  band(.08,3.37,asphalt)
  broken(3.37,3.53,13)
  band(3.53,6.94,asphalt)
  band(6.94,7.14,orange)
  band(7.14,8.28,0x96978f)
  band(8.28,8.48,orange)

  // 駐車列の間の通路。車両で隠れる列の端や文字は延長せず、判読できる仕切りだけを描く。
  const aisle=plane(806.085,-519.605,.7088)
  aisle(-55.23,53.43,-11.1,8.9,0x747f84)
  for(let i=0;i<=31;i++){
    const u=-55.15+3.5*i
    if(i>=13)aisle(u-.08,u+.08,-37,-11.1,white)
    if(i<=30)aisle(u-.08,u+.08,8.9,47,white)
  }

  // 北の待機場。長辺の端は両側で段違い。南端3列は手前の3.5m間隔を延ばさない。
  const wait=plane(1088.3941,-767.528,.69245)
  const edges=Array.from({length:27},(_,i)=>-51.14+3.5*i).concat(43.15,46.27,49.4)
  let left,right
  for(let i=0;i<edges.length-1;i++){
    const a=i<10?-90.25:i<22?-101.4:-82.9
    const b=i<7?1.8:i<10?20.4:i<15?64.4:82.8
    const v=edges[i],from=v+.08,to=edges[i+1]-.08
    wait(Math.min(a,left??a)-.08,Math.max(b,right??b)+.08,v-.08,from,white)
    wait(a-.08,a+.08,from,to,white)
    wait(a+.08,b-.08,from,to,i<10?0x515459:0x636567)
    wait(b-.08,b+.08,from,to,white)
    left=a;right=b
  }
  const end=edges.at(-1)
  wait(left-.08,right+.08,end-.08,end+.08,white)

  for(const build of panels)build()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mat=light.material(17,null,[1,1,1],true)
  // 正射で連続する待機線を携帯の1画素幅に合わせて積分する。
  if(mobile)mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
  vec3 base=tint*col;
  float yardV=dot(P.xz-vec2(1088.3941,-767.528),vec2(-.638424823,.769684186));
  float yardW=clamp(fwidth(yardV),.001,3.5);
  if(P.z< -640.){
    float y=yardV+51.14;
    float d=abs(y-3.5*clamp(floor(y/3.5+.5),0.,26.));
    d=min(d,min(abs(yardV-43.15),min(abs(yardV-46.27),abs(yardV-49.4))));
    if(col.r<.8||d<.081){
      float ink=clamp((.08+.5*yardW-d)/yardW,0.,min(1.,.16/yardW));
      vec3 bed=yardV< -16.14?vec3(81.,84.,89.):vec3(99.,101.,103.);
      base=tint*mix(bed,vec3(218.,218.,207.),ink)/255.;
    }
  }`)
  mat.polygonOffset=true
  mat.polygonOffsetUnits=-1
  const mesh=new T.Mesh(geo,mat)
  mesh.name='港湾構内の車道と駐車列・北の待機場'
  scene.add(mesh)
}
