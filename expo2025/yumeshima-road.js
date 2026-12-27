// 国交省 PLATEAU 2025年日本国際博覧会、オルソ 51357380/81/71・513573 DEM。
// 単位 m、[東,南,島面からの高さ]。既設の車道断面を境界にして、描画面だけを足す。
import * as T from './lib/three.module.min.js'
import {edges} from './outer-line.js'
import {rows as apronRows,columns,apronHeight} from './bus-east-access.js'

const ground=.018,asphalt=0x494b4e,shoulder=0x696b6c,paint=0xe1e0d6,stone=0xaaa9a5
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const mix=(a,b,t,h=0)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+h]
const cut=(a,b,c,d,y=ground)=>[[a,b,y],[c,d,y]]
// 中心 X,Z、幅、比高。曲線上でも左右の縁を次の区間と共有する。
function sections(points){
 return points.map(([x,z,w=15,y=ground],i)=>{
  const a=points[Math.max(0,i-1)],b=points[i],c=points[Math.min(i+1,points.length-1)]
  const l=gap(a,b)||1,r=gap(b,c)||1
  const dx=(b[0]-a[0])/l+(c[0]-b[0])/r,dz=(b[1]-a[1])/l+(c[1]-b[1])/r
  const s=.5*w/Math.hypot(dx,dz)
  return cut(x+dz*s,z-dx*s,x-dz*s,z+dx*s,y)
 })
}
function outer(i){
 const [x,z,a,b]=edges[i],d=(i<=9?15.5:15)/Math.hypot(x-a,z-b)
 return [x+(x-a)*d,z+(z-b)*d,.01]
}

// 西ゲート南停留所付近は車道が広がる。相対幅を取った範囲は角の手前から停留所の先まで。
export function westBusSection(){
 // 西の外周バス専用道。西ゲート北のターミナル脇から空飛ぶクルマの北を回り、
 // 屋外催事場の南を通って停留所②、イベント施設の裏、リングの外縁へ。
 // 51357380/70、51357289 と西側10cm反射図。道路の中央は発色した線の中心、端の連絡路は両縁の中点。
 const westLine=[
  [-531.8,-492.8],[-537.96,-496.9],[-550.45,-505.21],[-590.73,-532.04],[-594.81,-534.22],
  [-598.96,-535.74],[-603.37,-536.34],[-606.8,-536.43],[-614,-536],[-619,-537],
  [-622.4,-538.4],[-624.65,-540.7],[-625.75,-543.6],[-625.25,-546.6],[-623.6,-550],
  [-609,-572.1],[-525.5,-697.2],[-519.5,-706.4],[-516.75,-711.93],[-515.5,-717.4],
  [-516.21,-723.69],[-518.22,-728.98],[-521.29,-733.46],[-524.94,-737.53],[-529.46,-740.65],
  [-577.2,-772.2],[-582.41,-775.42],[-588.5,-777.65],[-594.27,-778.14],[-600.54,-776.45],
  [-605.5,-773.8],[-610.2,-769.55],[-615.35,-762.61],[-671.8,-678.12],[-779.2,-516.5],
  [-828.2,-442.8],[-865.8,-386.5],[-870.48,-378.34],[-872.1,-373.41],[-872.35,-368.98],
  [-871.64,-364.58],[-869.81,-359.63],[-867.18,-355.42],[-863.64,-352.07],[-858.45,-348.55],
  [-816.8,-320.2],[-760,-283.1],[-751,-277.1],[-743,-271.75],[-694,-238.75],
  [-682,-230.85],[-664,-218.85],[-619,-188.95],[-612,-184.25],[-610,-182.85],
  [-605,-180.05],[-600,-177.25],[-595,-174.85],[-590,-173.15],[-585,-171.45],
  [-580,-170.3],[-575,-169.35],[-560,-166.95],[-510,-159.35],[-467,-152.75],
  [-445,-149.55],[-440,-148.85],[-435,-148.05],[-431,-147.35],[-428.9,-147.08],
  [-427,-146.65],[-425.7,-146],[-424.35,-145],[-423.3,-144],[-421.55,-142],
  [-420.45,-140],[-419.7,-138],[-419.25,-136],[-418.95,-134],[-419.2,-132],
  [-419.55,-130],[-420.25,-128],[-421.35,-126],[-422.45,-124],[-431.5,-107.5],
  [-442.5,-87.5],[-453.2,-67.9],[-462.6,-50.87],[-467.2,-43.13],[-479.5,-24.5],
  [-491.2,-7.2],[-502.2,9.2],[-512.5,24.8],[-515.9,30.15],[-517.62,34.42],
  [-518.05,38.79],[-517.55,42.95],[-516.21,46.5],[-513.67,50.26],[-510.5,53.8],
  [-506.77,56],[-503.2,57.5],[-491.2,61.2],[-464.8,69.2],[-401.8,87.8],
  [-359.8,100.2],[-337.3,106.7],[-332.74,107.86],[-329.8,108.35],[-326.66,107.7],
  [-323.41,106.52]]
 // 進行方向右の道路端、左の白線中央までの距離。内側の半径が小さい所だけ撮影位置に合わせる。
 const outer=[3.46,3.58,3.94,4.82,5.9,6.44,6.98,7.21,7.31,7.42,7.47,7.49,7.56,7.45,7.34,7.16,6.99,6.81,6.61,6.31,4.64,3.48]
 const inner=[3.5,3.5,3.6,3.5,3.6,4.13,4.34,5.02,5.79,6.28,6.5,6.6,6.68,6.57,6.41,6.16,6.38,6.78,7.15,7.64,4.08,3.5]
 return sections(westLine.map(([x,z])=>[x,z,2])).map(([a,b],i)=>{
  const rim=outer[i-65]??(i>44&&i<65?3.46:3.52),line=inner[i-65]??3.5
  // 内側の角で隣接する断面が折り返さないように、短い測線だけを半径約14mの弧の方向にそろえる。
  const heading=[12,16,22,28,34,41,52,62,71,80,89,98,106,113,117][i-68]
  if(heading!==undefined){
   const [x,z]=westLine[i],angle=heading*Math.PI/180,u=Math.sin(angle),v=Math.cos(angle)
   a=[x+u,z-v,ground];b=[x-u,z+v,ground]
  }
  const at=(d,h=0)=>mix(a,b,(1+d)*.5,h)
  return {at,rim,line}
 })
}

export function yumeshimaRoad(scene,light,mobile){
 const positions=[],colors=[],indices=[]
 const vertex=(p,k)=>{
  colors.push(k>>16,k>>8&255,k&255)
  positions.push(p[0],p[2],p[1])
  return positions.length/3-1
 }
 // 長手の頂点を共用。白線も路面と同じ断面を分割し、遠景での二重面を避ける。
 function strip(rows,k){
  let prev
  for(const [a,b] of rows){
   const i=vertex(a,k),j=vertex(b,k)
   if(prev!==undefined)indices.push(prev,j,i,prev,prev+1,j)
   prev=i
  }
 }
 function patch(poly,k=asphalt){
  const base=positions.length/3
  const contour=poly.map(p=>new T.Vector2(p[0],-p[1]))
  for(const p of poly)vertex(p,k)
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))indices.push(base+a,base+b,base+c)
 }
 function road(rows,lanes,median=0,bridge=false,opening=-1){
  const cross=rows.map(([a,b])=>{
   const w=gap(a,b)
   return (q,d=0,h=0)=>mix(a,b,q+d/w,h)
  })
  const band=(k,l,r)=>strip(cross.map(at=>[at(...l),at(...r)]),k)
  const border=bridge ? .52 : .38
  const height=bridge ? .68 : .16
  for(const side of [0,1]){
   const sign=side?-1:1,edge=[side],compact=mobile&&!bridge
   const inner=[side,compact?0:sign*border],line=[side,sign*(border+.16)]
   function rim(k,a,b){
    const [l,r]=side?[b,a]:[a,b]
    if(!side||opening<0)return band(k,l,r)
    // 分岐・合流口の一断面間だけ路側帯と外側線を切る。
    const pair=at=>[at(...l),at(...r)]
    strip(cross.slice(0,opening+1).map(pair),k)
    strip(cross.slice(opening,opening+2).map(pair),asphalt)
    strip(cross.slice(opening+1).map(pair),k)
   }
   if(!compact)rim(bridge?stone:shoulder,edge,inner)
   rim(compact?0xa5a6a3:paint,inner,line)
   if(bridge){
    band(0x969698,inner,[...inner,height])
    band(0xc7c7c3,[side,0,height],[...inner,height])
   }
  }
  if(bridge){
   // 桁裏と両側面。盛土部分は地面まで下げる。
   const low=p=>[p[0],p[1],Math.max(0,p[2]-1.16)]
   strip(rows.map(([a,b])=>[low(b),low(a)]),0x78797a)
   for(const side of [0,1])strip(rows.map(r=>[low(r[side]),mix(r[side],r[side],0,height)]),0x9f9f9e)
  }

  const on=[0,border+.16],off=[1,-border-.16]
  let start=on
  for(let j=1;j<lanes;j++){
   const t=j/lanes
   if(t===.5&&median){
    const a=[t,-median/2],b=[t,median/2]
    band(asphalt,start,a)
    band(0x92918e,a,[...a,height]);band(stone,[...a,height],[...b,height]);band(0x92918e,[...b,height],b)
    start=b
   }else if(!mobile||t===.5&&lanes===4){
    const a=[t,-.076],b=[t,.076]
    band(asphalt,start,a)
    // 携帯は外側線・分離帯と、北の長い直線の中央の破線を残す。
    for(let i=1;i<cross.length;i++){
     const p=cross[i-1],q=cross[i],l=gap(p(t),q(t))
     const narrow=Math.min(gap(...rows[i-1]),gap(...rows[i]))<3*lanes
     const n=narrow||(mobile&&l<48)?1:Math.max(1,Math.round(l/10)*2)
     if(n===1){strip([[p(...a),p(...b)],[q(...a),q(...b)]],asphalt);continue}
     const at=m=>[mix(p(...a),q(...a),m/n),mix(p(...b),q(...b),m/n)]
     for(let m=0;m<n;m++)strip([at(m),at(m+1)],m%2?asphalt:paint)
    }
    start=b
   }
  }
  band(asphalt,start,off)
 }
 // 観光外周道路北側。第2北端の既成舗装 W(-197.63..-216,810) から北の曲線へ。
 const north=sections([
  [34,-844,12],[70,-898,14.8],[94,-933,15.4],[106,-948,16],[119,-959,16],
  [133,-967,16],[148,-972,16],[164,-974,16],[181,-973,16],[260,-959,15.5],
  [470,-921,15.5],[539,-908,15.5],[563,-903,15.5],[583,-896,15.5],
  [604,-886,15.5],[624,-874,15.5],[684,-828,15.5],[747,-777,15.5],
  [793,-739.5,16],[862,-681,16],[930,-623,16],[958,-600.5,16.3]
 ])
 // taxi-dawn-path.js の W(-203.63,810) と W(-216,810)。mm単位に丸めると接合部が開く。
 north[0]=cut(29.0078668,-847.4517088,39.30416,-840.59576,.017)
 road(north,4,0,false,18)
 // 北高架橋の東端は幹線中央の2車線ずつに接続。標高は局所の路面との差。
 const deck=sections([
  [958,-600.5,16.3],[982,-580.5,16.4,1.4],[1004,-561,18.5,4.8],[1020,-549,20,7.1],
  [1033,-541,21.5,8.5],[1047,-535.2,22,9.4],[1061,-531.5,22,10.1],
  [1075,-531.5,22,10.7],[1089,-534.6,22,10.8],[1102,-540.6,21,10],
  [1117,-550.5,19.5,8.9],[1137,-567,17.5,7.2],[1161,-591.5,16,5.1],
  [1183,-619,15.6,2.6],[1200,-642,15.5,.85],[1218,-666,15.5]
 ])
 deck[0]=north.at(-1)
 deck[deck.length-1]=cut(1212,-670.9,1224,-661.1)
 road(deck,4,1.1,true)
 // 夢舞大橋の島側取付。bay.js の護岸で止め、海上の橋本体は作らない。
 const approach=sections([
  [1218,-666,30],[1249,-705,26.2,3.8],[1285,-753,25.6,7.8],
  [1314,-796,25.5,11.4],[1340,-841,25.5,14.9],[1369,-894,25.5,18.4]
 ])
 approach[0]=cut(1206,-675.8,1230,-656.2)
 // 島北岸に合わせて斜めに切る。端の高さはDEMの最終標高を維持。
 approach.push(cut(1370.56,-924.01,1396.78,-919.03,18.4))
 road(approach,6,1.25,true)
 const end=approach.at(-1)
 strip([end,end.map(([x,z,y])=>[x,z,y-1.16])],0x8c8c8c)
 // 取付擁壁。高架下の平面交差と港の車道は抜く。
 function bank(rows){
  for(const side of [0,1])strip(rows.map(r=>{
   const [x,z,y]=r[side]
   return [[x,z,0],[x,z,Math.max(.004,y-1.16)]]
  }),0x8d8d88)
 }
 bank(deck.slice(0,3));bank(deck.slice(-5));bank(approach.slice(0,3))

 // 東の外周歩道沿いの車道から北へ。二つの枝の間にある淡色の中央帯。
 const outgoing=sections([[555,-382,8],[567,-399,8],[594,-441,7.6],[704,-576,7.6],
  [783,-673,8],[800,-694,9],[805,-704,10],[805,-713,11]])
 outgoing[0]=[outer(14),outer(13)]
 const returning=sections([[602,-364,7],[603,-373,10],[606,-384,13],[615,-397,15.4],
  [642,-430,15.5],[751,-564,15.5],[823,-652,15.5],[834,-663,14],[844,-668,12],[855,-664.5,11],
  [868,-654,9],[943,-594,8.3],[997,-547,9],[1021,-528,11],[1036,-518,13]])
 returning[0]=[outer(9),outer(8)]
 road(outgoing,2);road(returning,2)
 patch([outgoing[1][1],...outgoing.slice(2,6).map(r=>r[1]),[818,-682,ground],[829,-683,ground],
  [837,-681,ground],...returning.slice(2,8).reverse().map(r=>r[0]),[589,-387,ground],[579,-391,ground]],0xbfb39c)
 patch([north[18][1],north[19][1],returning[9][0],returning[8][0],returning[7][0],
  [837,-681,ground],[829,-683,ground],[818,-682,ground],outgoing[5][1],outgoing[6][1],
  outgoing[7][1],outgoing[7][0]],asphalt)

 // 夢洲東の地上交差点。高架の両側から合流する側道を別の断面でつなぐ。
 const inbound=sections([[1209,-673,7.7],[1187,-650,8.4],[1161,-623,9],[1125,-588,10],
  [1087,-551,11],[1073,-535,12],[1066,-519,12]])
 const outbound=sections([[1227,-659,7.7],[1207,-624,8.2],[1175,-583,8.5],[1151,-561,9],
  [1125,-542,10],[1090,-515,14]])
 inbound[0]=[deck.at(-1)[0],approach[0][0]]
 outbound[0]=[approach[0][1],deck.at(-1)[1]]
 road(inbound,2);road(outbound,2)
 const west=sections([[1037,-496,12],[983,-444,12],[943,-411,12],[922.5,-390,11.5],
  [824.6,-270,11.5],[789,-217,11],[770,-190,11],[739,-155,11],[644,-39,11],[561,63,11],
  [542,86,9],[533.5,103.5,7]])
 // 倉庫・荷さばきの仮モデルと高架の間は、共存する車線まで幅を絞る。
 const east=sections([[1057,-482,12],[1017,-440,12],[846,-230,12],[803,-176,10],
  [780,-150,9],[748.9,-119,4.25],[674.6,-28,4.25],[658,-4,7],[627,37,10],
  [606,65,10],[582,89,10],[560.5,111,7]])
 // 団体区画（51357381）では本線が取付の外側を並走。旧測点4,5は前後の向きと接続断面の算出に使う。
 // bus-east-parts.js の at と同じ局所座標。北は港の倉庫手前で既存断面に戻す。
 const angle=Math.atan2(.63085,.77591),c=Math.cos(angle),s=Math.sin(angle)
 const point=(t,q,h=ground)=>[556.63-c*t+s*q,-147.41-s*t-c*q,h]
 const span=(q,l,r,h)=>[point(l,q,h),point(r,q,h)]
 const from=195.19,to=247.77,finish=.009
 const join=west[3].map((p,i)=>mix(p,west[4][i],.58))
 const main=[join,span(319,-136.7,-127.3),span(314,-137.3,-129.6),
  span(308,-141,-133.8),span(302,-144.8,-138.1),span(298.1,-146,-140),
  span(289,-147.5,-140),span(to,-147.5,-140,finish),span(from,-147.5,-140,finish),west[6]]
 road([...west.slice(0,4),join],3)
 road(main,2,0,false,main.length-3)
 road(west.slice(6),3);road(east,2)
 // bus-east-group.js の south 最終辺を再現。fitFloor は単精度の端点を局所座標に
 // 戻して格子の横線と対角線で分割する。分割点もそろえ、既設の白線を下から支える。
 const localEnd=(t,q)=>{
  const [x,z]=point(t,q).map(Math.fround),a=x-556.63,b=z+147.41
  return [-c*a-s*b,s*a-c*b]
 }
 const [t0,q0]=localEnd(-136.87,from),[t1,q1]=localEnd(-136.88,to)
 const slope=(t1-t0)/(q1-q0),edge=q=>t0+slope*(q-q0)
 const levels=[q0],width=columns[2]-columns[1]
 for(let j=0;apronRows[j]<q1;j++){
  const q=apronRows[j],next=apronRows[j+1],step=next-q
  levels.push(q)
  const split=q+step*(columns[2]-edge(q))/(width+step*slope)
  if(split<q1)levels.push(split)
 }
 const endCut=q0+(columns[1]-t0)/slope
 if(endCut>levels.at(-1)&&endCut<q1)levels.push(endCut)
 levels.push(q1)
 // 北から順に結ぶと取付側の三角形の向きも下地とそろう。
 strip(levels.reverse().map(q=>[point(-140,q===q1?to:q===q0?from:q,finish),
  point(edge(q),q,apronHeight(edge(q),q)+finish)]),0x4b4c52)
 // 南高架橋の路端 s=332～340。曲線を省略せず既存三角形の頂点で接ぐ。
 patch([...west.at(-1),[532.691911,117.371791,ground],[533.48991,115.417598,ground],
  [534.326848,113.47746,ground],[535.203419,111.552148,ground],[536.119729,109.643535,ground]])
 patch([...east.at(-1),[549.574478,116.274502,ground],[548.791422,117.905587,ground],
  [548.040233,119.55554,ground],[547.320838,121.223236,ground],[546.632666,122.908519,ground]])
 const gate=sections([[1088,-484,14],[1114,-464,13],[1141,-442,12],[1165,-422,11]])
 road(gate,2)
 patch([...returning.at(-1).slice().reverse(),...inbound.at(-1).slice().reverse(),
  ...outbound.at(-1).slice().reverse(),...gate[0],...east[0],...west[0]])
 // 南高架橋の取付に続く路面。終端は既存 taxi-dawn-road の s=0 の両端。
 const south=sections([[716,361,15],[750,386,9],[765,398,8],[774,408,8],[778,419,8],
  [778,431,8],[774,441,8],[766,449,8],[755,453,8],[744,454,8],[731,450,8],[719,443,8],[636,375,7.6]])
 south[0]=cut(720.145908,355.277434,711.828169,367.76003,.112)
 road(south,1)

 // コンテナターミナル背後。倉庫側の出入口から北の折返しを経て夢舞大橋の下へ。
 // 荷さばきの仮形状が張り出す部分はその外側に残る舗装に限定する。
 const quay=sections([[1165,-422,11],[1176,-418,10],[1184,-421,10],[1201,-429,9],
  [1220,-449,5],[1243,-477,5],[1316,-567,5],[1327,-594,10],[1368,-647,14],
  [1431,-725,14],[1455,-755,14],[1469,-775,14],[1478,-796,14],[1479,-811,13],
  [1475,-826,13],[1467,-839,13],[1454,-850,13],[1437,-858,13],[1419,-862,13],
  [1400,-863,13],[1384,-861,13],[1364,-855,13],[1338,-846,12],[1318,-835,11],
  [1305,-821,11],[1294,-799,11],[1287,-791,11],[1277,-789,11],[1263,-794,11],
  [1210,-817,11],[1116,-860,11],[1042,-896,11]])
 quay[0]=gate.at(-1)
 road(quay,2)

 const busLane=westBusSection()
 function course(from,to,l,r,k){
  const row=({at,rim,line})=>{
   const pt=d=>at(typeof d==='number'?d:d(rim,line))
   return [pt(l),pt(r)]
  }
  strip(busLane.slice(from,to+1).map(row),k)
 }
 const laneEnd=busLane.length-1
 // 西ゲートのターミナル側の取付と南端の折れる箇所は黄線が切れる。
 const outside=(r,d)=>-d-.44,l0=(r,d)=>-d-.08,l1=(r,d)=>-d+.08
 const drain=r=>r-.48,lip=r=>r-.12
 course(0,laneEnd,outside,l0,shoulder)
 course(0,laneEnd,l0,l1,paint)
 course(0,laneEnd,l1,-.075,asphalt)
 course(0,12,-.075,.075,asphalt)
 course(12,laneEnd-3,-.075,.075,0xe9af54)
 course(laneEnd-3,laneEnd,-.075,.075,asphalt)
 course(0,laneEnd,.075,drain,asphalt)
 course(0,laneEnd,drain,lip,0x94938e)
 course(0,laneEnd,lip,r=>r,0x716f69)

 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setIndex(indices)
 g.computeVertexNormals()
 const normals=g.attributes.normal.array,packed=new Int8Array(normals.length)
 for(let i=0;i<packed.length;i++)packed[i]=Math.round(normals[i]*127)
 g.setAttribute('normal',new T.Int8BufferAttribute(packed,3,true))
 // 護岸内の島面は Y=0。遠方から見たときの深度丸めだけを補う。
 const material=light.material(17,null,[1,1,1],true)
 material.polygonOffset=true
 material.polygonOffsetUnits=-1
 const m=new T.Mesh(g,material)
 m.name='夢洲・北側外周と夢洲東の道路'
 // 港の2組のインスタンスは mega-canvas.js の倉庫置換が参照する。
 scene.add(m)
}
