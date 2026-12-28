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
    const plant=q>263-r&&q<971+r&&x> -195-r&&x<166+r&&q<883-.58*x+1.16*r
    return plant||approach||northRoad||(x> -197.63-r&&x< -18+r&&q>430.32-r&&q<819.04+r)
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
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(positions.length/3*2),2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mat=light.material(17,null,[1,1,1],true)
  // 正射で連続する待機線を携帯の1画素幅に合わせて積分する。
  if(mobile)mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
  vec3 base=tint*col;
  float yardV=dot(P.xz-vec2(1088.3941,-767.528),vec2(-.638424823,.769684186));
  float yardW=clamp(fwidth(yardV),.001,3.5);
  if(P.x>300.&&P.z< -640.){
    float y=yardV+51.14;
    float d=abs(y-3.5*clamp(floor(y/3.5+.5),0.,26.));
    d=min(d,min(abs(yardV-43.15),min(abs(yardV-46.27),abs(yardV-49.4))));
    if(col.r<.8||d<.081){
      float ink=clamp((.08+.5*yardW-d)/yardW,0.,min(1.,.16/yardW));
      vec3 bed=yardV< -16.14?vec3(81.,84.,89.):vec3(99.,101.,103.);
      base=tint*mix(bed,vec3(218.,218.,207.),ink)/255.;
    }
  }`)
  // 太陽光の列は架台ごとに一枚の面。画素より細い目地を遠くで繰り返さない。
  mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
  vec3 base=tint*col;
  vec2 solarWidth=max(fwidth(U),vec2(.0001));
  if(U.y>.9){
    vec2 edge=abs(fract(U+.5)-.5);
    vec2 cover=clamp((vec2(.022,.013)+.5*solarWidth-edge)/solarWidth,vec2(0.),min(vec2(1.),vec2(.044,.026)/solarWidth));
    cover=mix(cover,vec2(.044,.026),smoothstep(vec2(.27),vec2(.88),solarWidth));
    float frame=cover.x+cover.y-cover.x*cover.y;
    if(U.y>4.){
      base=mix(vec3(.31,.346,.346),vec3(.85,.877,.884),frame);
    }else{
      float fresnel=pow(1.-clamp(dot(n,view),0.,1.),3.);
      base=mix(base,vec3(.43,.565,.673),.52*fresnel);
      base=mix(base,vec3(.713,.745,.781),frame);
      gloss=.08+.08*fresnel;
    }
  }`)
  mat.polygonOffset=true
  mat.polygonOffsetUnits=-1
  const mesh=new T.Mesh(geo,mat)
  mesh.name='港湾構内の車道と駐車列・北の待機場'
  scene.add(mesh)
  solarPlant(scene,mat)
}

// 大阪ひかりの森プロジェクト。正射51357380の撮影時点の列端、抜けと作業帯。
// xは画像の左端、yは中心行の2倍、nは約4mピッチの区間数。製品枚数を表さない。
// 高さと傾斜、支持点、個々のモジュールの目地は推定。配列は端末間で共通とする。
function solarPlant(scene,mat){
  const rows=[
    1337,42,6,1325,70,24,1601,70,6,1314,100,24,1590,99,24,1901,98,6,1302,128,24,1579,128,24,1886,128,33,
    1290,157,24,1567,157,24,1891,156,39,1880,186,39,1278,186,24,1555,186,24,1267,215,24,1543,214,24,1901,215,36,
    1288,244,21,1532,244,24,1923,244,33,1244,272,24,1520,272,15,1728,272,6,1911,272,33,1833,302,39,1232,302,24,
    1508,302,3,1596,302,9,1735,302,3,1221,330,21,1499,330,24,1855,330,36,1209,360,18,1910,360,30,1516,369,18,
    1907,388,9,2064,388,15,1194,398,24,1475,398,24,2052,417,15,1951,418,6,1182,426,24,1463,426,24,1974,446,21,
    1170,456,24,1452,456,24,1995,475,18,1158,484,24,1440,484,24,2017,504,15,1428,514,24,1147,514,24,2038,532,12,
    1168,542,21,1417,542,24,2093,562,6,1177,572,18,1406,572,24,2115,590,3,1149,600,21,1392,600,24,1132,630,21,
    1384,630,15,1088,658,15,1325,658,3,1409,658,12,1077,688,18,1309,688,3,1361,688,3,1437,687,12,1065,716,24,
    1358,716,18,1054,746,24,1335,746,24,1042,774,24,1323,774,24,1030,802,24,1312,803,24,1019,832,24,1300,832,24,
    1007,860,24,1288,860,24,996,890,24,1277,890,24,984,918,24,1265,918,24,972,948,24,1249,948,6,1381,948,12,
    987,988,18,1201,988,12,1344,988,12,1014,1017,6,1135,1016,6,1220,1018,24,929,1054,24,1204,1054,3,1292,1054,15,
    916,1086,24,1193,1086,18,905,1115,24,1181,1115,21,893,1144,24,1170,1144,3,1214,1144,20,882,1173,24,1169,1173,11,
    1301,1173,11,870,1202,24,1157,1202,11,1290,1202,11,858,1230,24,1134,1230,3,1179,1231,11,847,1260,24,1123,1260,9,
    1256,1260,6,835,1288,24,1112,1288,17,1122,1318,22,823,1318,24,811,1346,24,1088,1346,11,1221,1346,11,832,1376,21,
    1075,1376,11,1208,1376,11,788,1404,12,986,1404,6,1161,1404,11,1137,1434,9,776,1434,24,765,1462,24,1052,1462,17,
    753,1492,24,1030,1491,17,742,1520,24,1029,1520,11,1162,1520,11,730,1549,24,1017,1549,11,1150,1549,11,718,1578,3,
    762,1578,20,995,1578,9,1139,1578,11,714,1616,11,846,1616,11,980,1616,11,1112,1616,3,702,1644,11,835,1644,11,
    968,1645,11,1101,1644,9,704,1674,22,981,1674,17,712,1702,6,789,1702,11,944,1702,22,656,1732,11,789,1732,11,
    944,1732,17,677,1760,11,848,1760,6,945,1760,11,643,1790,11,914,1789,3,1002,1790,6,870,1790,3,621,1818,24,
    999,1818,6,610,1848,24,886,1847,6,964,1847,11,598,1876,24,875,1876,11,1007,1876,9,1136,1890,6,586,1906,24,
    863,1905,11,996,1905,6,1124,1918,11,574,1934,24,852,1934,11,984,1934,6,1110,1948,11,1243,1948,3,563,1962,24,
    840,1963,6,917,1963,14,1096,1976,17,551,1992,24,828,1992,11,961,1992,6,1094,2005,17,539,2020,24,817,2021,6,
    894,2020,11,1106,2034,11,1238,2034,11,528,2050,24,805,2050,11,937,2050,6,1106,2063,22,1360,2062,3,527,2078,23,
    554,2108,22,850,2106,11,983,2106,3,1102,2106,11,1235,2106,11,1368,2106,6,529,2136,9,694,2136,6,817,2136,6,
    895,2136,11,1099,2136,11,1232,2135,11,1365,2134,9,523,2165,11,676,2165,6,852,2165,6,930,2164,11,1062,2164,28,
    1383,2164,9,983,2194,17,1260,2193,22,539,2194,11,672,2194,3,841,2194,6,1285,2222,22,576,2224,11,820,2222,11,
    985,2222,6,1141,2222,11,592,2252,9,835,2252,11,968,2250,9,1138,2250,9,1304,2250,11,1437,2250,11,618,2282,6,
    862,2280,11,994,2280,6,1071,2280,14,1292,2280,9,1443,2280,11,888,2309,11,1054,2308,14,1219,2308,11,1353,2308,3,
    1446,2308,9,644,2310,3,1246,2338,27,914,2338,17,1124,2338,9,951,2366,22,1206,2366,11,1339,2366,18,978,2396,11,
    1110,2396,35,993,2425,11,1126,2424,14,1292,2424,18,1141,2453,11,1284,2453,18,1019,2454,9,1045,2482,11,1178,2482,27,
    1082,2511,35,1109,2540,32,1124,2569,11,1257,2568,18,1150,2598,11,1283,2598,12,1177,2626,11,1309,2626,9,1292,2656,12,
    1292,2684,9,1256,2714,12,1282,2742,9,1308,2772,6
  ]
  const racks=[
    1202,1144,12,1146,1173,23,1290,1173,11,1279,1202,11,1167,1230,12,1222,1260,34,1196,1376,12,1151,1520,11,1139,1549,11,
    751,1578,11,1094,1578,45,835,1616,11,1101,1616,11,823,1644,12,1089,1645,12,778,1702,11,778,1732,11,952,1847,12,
    984,1905,12,973,1934,11,1231,1948,12,906,1963,11,949,1992,12,1227,2034,11,926,2050,11,1349,2063,11,972,2106,11,
    1223,2106,12,1356,2106,12,883,2136,12,1220,2136,12,1353,2135,12,918,2165,12,1051,2164,11,1372,2164,11,1171,2194,89,
    660,2194,12,1263,2222,22,956,2252,12,1426,2250,11,983,2280,11,1060,2280,11,1009,2309,45,1208,2308,11,1341,2308,12,
    1102,2338,22,1223,2338,23,1195,2366,11,1327,2366,12,1114,2425,12,1280,2424,12,1262,2453,22,1118,2454,23,1166,2482,12,
    1246,2569,11
  ]
  const buildings=[
    1852,116,29,8,1841,130,42,8,1595,324,29,8,1583,336,42,9,1352,625,31,9,
    1341,636,42,10,1108,889,29,10,1096,901,42,9,1045,1047,30,11,1034,1061,41,8
  ]
  const boundary=[
    80,216,154,216,164,229,164,786,-153,970,-161,965,-161,841,-153,832,-24,827,-12,825,
    -11,818,-11,427,-17,424,-183,424,-193,414,-193,281,-181,265,59,265,73,256,75,224
  ]
  const positions=[],colors=[],uv=[],indices=[],supports=[]
  function point(x,h,z,k,u=0,v=0){
    positions.push(x,h,z)
    colors.push(k>>16,k>>8&255,k&255)
    uv.push(u,v)
  }
  function face(a,b,c,d,k,w=0,h=0,bias=0){
    const i=positions.length/3
    point(...a,k,0,bias);point(...b,k,0,bias+h)
    point(...c,k,w,bias+h);point(...d,k,w,bias)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function side(a,b,c,d,top,bottom,k){
    face([a,top,b],[a,bottom,b],[c,bottom,d],[c,top,d],k)
  }
  function tile(a,b,c,d,y,k){
    face([a,y,b],[a,y,d],[c,y,d],[c,y,b],k)
  }
  const rim=[]
  for(let i=0;i<boundary.length;i+=2){
    const u=boundary[i],v=boundary[i+1]
    const x=-589.42-.83236*u+.55424*v,z=-286.1-.55424*u-.83236*v
    rim.push(new T.Vector2(x,z))
    point(x,.012,z,0x65695f)
  }
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(rim,[]))indices.push(i,k,j)
  const px=.365889121286,pz=.442749325976,X=x=>-777.653428+x*px,Z=y=>-1033.411339+y*pz
  const north=1.38,south=.56,bands=[]
  function string(x,z,w,count,frame){
    const a=x+w,b=z-4.35*pz,d=z+4.35*pz
    bands.push(x,b,a,d)
    const ink=frame?0xacb2b4:0x375375
    tile(x+.056,b+.1,a-.056,d-.16,.025,frame?0x535650:0x353c40)
    face([x,north,b],[x,south,d],[a,south,d],[a,north,b],ink,count,2,frame?5:1)
    side(x,b,a,b,north,north-.073,0x738189)
    side(x,d,a,d,south,south-.073,0x9ba7af)
    for(const u of [x,a])face([u,north,b],[u,north-.073,b],[u,south-.073,d],[u,south,d],0x8d999f)
    // 列端と中間の架台だけを立体化。支持脚の下端は地面に合わせる。
    const legs=Math.max(1,Math.ceil((w-1.06)/8.08))
    for(let j=0;j<=legs;j++)supports.push(x+.53+j*(w-1.06)/legs,z)
  }
  for(let i=0;i<rows.length;i+=3){
    const count=rows[i+2]
    string(X(rows[i]),Z(rows[i+1]*.5),count*11.04*px,4*count,false)
  }
  for(let i=0;i<racks.length;i+=3){
    const w=racks[i+2]
    string(X(racks[i])+.6,Z(racks[i+1]*.5),w*px-1.2,4*Math.round(w/11.04),true)
  }
  for(let i=0;i<buildings.length;i+=4){
    const x=X(buildings[i]),z=Z(buildings[i+1]),a=x+buildings[i+2]*px,b=z+buildings[i+3]*pz
    const h=2.68
    tile(x,z,a,b,h,0xdaddda)
    for(const s of [z,b])side(x,s,a,s,h,.012,0xb7bdbe)
    for(const s of [x,a])side(s,z,s,b,h,.012,0x9aa5aa)
  }
  function geometry(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
  }
  const mesh=new T.Mesh(geometry(),mat)
  mesh.name='大阪ひかりの森・発電設備と保守区画'
  scene.add(mesh)
  // 車窓の17分35秒。列を横切る発電設備の低いコンクリート台、V字の支持材と上の鋼材を一組ずつ共用する。
  // 配置は正射画像の列から。架台の高さ、台座の断面、金物の幅は映像からの推定。
  positions.length=colors.length=uv.length=indices.length=0
  const half=4.35*pz
  const height=v=>north+(south-north)*(v+half)/(2*half)-.056
  const edge=half-.21,w=.186,deck=.191
  const arms=[]
  for(const s of [-1,1]){
    const v=s*half*.52
    for(const u of [-.684,.684]){
      const t=v+u
      arms.push([v,t])
      face([-.04,.278,v],[.04,.278,v],[.04,height(t),t],[-.04,height(t),t],0xafb9bc)
    }
  }
  const far=indices.length
  tile(-w,-edge,w,edge,deck,0xb7b6af)
  for(const s of [-1,1])side(s*w,-edge,s*w,edge,deck,.012,s<0?0x8b8e8d:0x9c9e98)
  face([0,height(-half)+.056,-half],[0,height(-half)-.043,-half],[0,height(half)-.043,half],[0,height(half)+.056,half],0x9eabae)
  const mid=indices.length
  for(const s of [-1,1]){
    side(-w,s*edge,w,s*edge,deck,.012,0x979892)
    const v=s*half*.52
    side(-.056,v,.056,v,.335,deck,0x748182)
    side(0,v-.049,0,v+.049,.335,deck,0x617376)
  }
  for(const [v,t] of arms){
    // 腹材は斜めから見ても幅が残るよう、フランジを断面と直角に立てる。
    face([0,.278,v-.042],[0,.278,v+.042],[0,height(t+.042),t+.042],[0,height(t-.042),t-.042],0x858f91)
  }
  const legs=new T.InstancedMesh(geometry(),mat,supports.length/2)
  const pose=new T.Matrix4()
  for(let i=0;i<supports.length;i+=2)legs.setMatrixAt(i/2,pose.makeTranslation(supports[i],0,supports[i+1]))
  legs.name='大阪ひかりの森・架台の支持脚'
  legs.computeBoundingSphere()
  // 会場側から見て角材が画素に収まらなくなる距離では、裏面と台座を順に省く。
  // 初期表示と反射の描画で別の配列を作らず、遠景の面数は従来の一組8面まで。
  const eye=new T.Vector3(),near=indices.length
  legs.onBeforeRender=(renderer,root,camera)=>{
    eye.setFromMatrixPosition(camera.matrixWorld)
    // 全体を囲う矩形には西ゲートも入るため、各帯までの実距離を使う。
    const high=(91*camera.zoom)**2,low=(206*camera.zoom)**2
    const h=Math.max(0,eye.y-north)
    let end=far
    for(let i=0;i<bands.length;i+=4){
      const dx=Math.max(0,bands[i]-eye.x,eye.x-bands[i+2])
      const dz=Math.max(0,bands[i+1]-eye.z,eye.z-bands[i+3])
      const d2=dx*dx+dz*dz+h*h
      if(d2<high){end=near;break}
      if(d2<low)end=mid
    }
    legs.geometry.setDrawRange(0,end)
  }
  scene.add(legs)
}
