// 国交省 PLATEAU 2025年日本国際博覧会、オルソ 51357380/81/71・513573 DEM。
// 単位 m、[東,南,島面からの高さ]。既設の車道断面を境界にして、描画面だけを足す。
import * as T from './lib/three.module.min.js'
import {edges} from './outer-line.js'
import {rows as apronRows,columns,apronHeight} from './bus-east-access.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'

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

// 06OC95872D。西ゲート南②の植栽の脇は黒い低柵の下まで暗い舗装。outer-walk.js と折点を共有。
export function westStopApron(){
 return [[-428.18,-152.45],[-415.82,-150.17],[-416.99,-147.30]]
}
// 西ゲート南停留所付近は車道が広がる。相対幅を取った範囲は角の手前から停留所の先まで。
export function westBusSection(){
 // 西の外周バス専用道。西ゲート北のターミナル脇から空飛ぶクルマの北を回り、
 // 屋外催事場の南を通って停留所②、イベント施設の裏、リングの外縁へ。
 // 51357380/70、51357289 と西側10cm反射図。黄線がある区間は黄線中心を基準にする。
 const westLine=[
  [-531.8,-492.8],[-544.785,-501.446],[-568.424,-517.187],[-590.73,-532.04],[-594.81,-534.22],
  [-598.96,-535.74],[-603.37,-536.34],[-606.8,-536.43],[-614,-536],[-619,-537],
  [-622.4,-538.4],[-624.65,-540.7],[-625.75,-543.6],[-625.25,-546.6],[-623.6,-550],
  [-608.567,-571.811],[-525.088,-696.925],[-519.5,-706.4],[-516.75,-711.93],[-515.5,-717.4],
  [-516.21,-723.69],[-518.22,-728.98],[-521.29,-733.46],[-524.94,-737.53],[-529.46,-740.65],
  [-577.2,-772.2],[-582.41,-775.42],[-588.5,-777.65],[-594.27,-778.14],[-600.54,-776.45],
  [-605.5,-773.8],[-610.2,-769.55],[-615.138,-762.468],[-671.534,-677.942],[-779.2,-516.5],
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
 // 85～91は06OC95873C・874C・970Cの金網反射列。既設と同じく側溝端は柱の約22cm手前。
 const outer=[3.46,3.58,3.94,4.82,5.9,6.44,6.98,7.21,7.31,7.42,7.47,7.49,7.56,7.45,7.34,7.16,6.99,6.81,6.61,6.31,
  5.13,4.45,3.76,3.64,3.76,3.65,3.61]
 const inner=[3.5,3.5,3.6,3.5,3.6,4.13,4.34,5.02,5.79,6.28,6.5,6.6,6.68,6.57,6.41,6.16,6.38,6.78,7.15,7.64,4.08,3.5]
 // 左の白線中心まで、右端まで、左の白線中心から外縁まで。照明柱は台座を含めて外側に残す。
 const northWidth={
  // 06OC95771B。黄線のない取付部。柱88の脇で白線間が約5m、北西へ約4mに絞る。
  0:[1.63,3.62,.16],1:[1.17,4.04,.14],2:[1.62,2.66,.16],3:[2.94,2.15,.17],
  // 06OC95674B・673A。柱83・84の黄線、反対の上屋沿いの柱82と黄線から推定。
  15:[3.09,3.59,.17],16:[3.09,3.59,.17],32:[3.09,3.55,.17],33:[3.09,3.55,.17]
 }
 // 柱102と乗場側の低柵に沿う部分だけ、白線を動かさず左の余白を絞る。
 const edge={66:.32,78:.4,79:.32,80:.2,81:.14,82:.22,83:.32}
 return sections(westLine.map(([x,z])=>[x,z,2])).map(([a,b],i)=>{
  const [line,rim,margin]=northWidth[i]??[inner[i-65]??3.5,outer[i-65]??(i>44&&i<65?3.46:3.52),edge[i]??.44]
  // 内側の角で隣接する断面が折り返さないように、短い測線だけを半径約14mの弧の方向にそろえる。
  const heading=[12,16,22,28,34,41,52,62,71,80,89,98,106,113,117][i-68]
  if(heading!==undefined){
   const [x,z]=westLine[i],angle=heading*Math.PI/180,u=Math.sin(angle),v=Math.cos(angle)
   a=[x+u,z-v,ground];b=[x-u,z+v,ground]
  }
  const at=(d,h=0)=>mix(a,b,(1+d)*.5,h)
  return {at,rim,line,margin}
 })
}

// 中間/灯器分類.json #157、06OC95771B-1。四隅のうち fixtures.path に無い上屋側の一本。
// 柱心・向き・全高は点群、器具の寸法と光量は隣の3本と同じ fixtures.js の道路灯（種別4）。
function northLamp(scene,light){
 const x=-606.3348,z=-518.5903,h=10.35,a=2.1583,dx=Math.cos(a),dz=Math.sin(a)
 const group=new T.Group(),body=light.material(5,null,[1,1,1])
 group.name='北ターミナル①・転回場の照明柱157'
 const pole=batch(group,body,new T.CylinderGeometry(.5,.5,1,8))
 const arm=batch(group,body),lamp=batch(group,incandescent(light))
 const d=.209,shade=0x343534,dark=0x232628,top=ground+h
 pole(x,ground+(h-.11)*.5,z,d,h-.11,d,shade)
 pole(x,ground+.102,z,d*1.34,.201,d*1.34,dark)
 pole(x,ground+.031,z,d*1.94,.061,d*1.94,shade)
 for(let i=0;i<4;i++){
  const angle=a+Math.PI*(.25+.5*i)
  pole(x+.815*d*Math.cos(angle),ground+.076,z+.815*d*Math.sin(angle),.029,.033,.029,0x85817a)
 }
 arm(x-.479*d*dx,ground+.635,z-.479*d*dz,.018,.42,d*.56,dark,-a)
 arm(x-.513*d*dx,ground+.635,z-.513*d*dz,.011,.396,d*.492,shade,-a)
 for(const y of [.464,.806])arm(x-.559*d*dx,ground+y,z-.559*d*dz,.008,.009,.009,0x85817a,-a)
 pole(x,top-.111,z,d*1.09,.093,d*1.09,dark)
 const len=.499,q=.585-len*.5,u=x+dx*q,v=z+dz*q
 arm(x,top-.097,z,d+.021,.159,d+.014,dark,-a)
 arm(x+dx*q*.5,top-.062,z+dz*q*.5,q,.112,d*.795,shade,-a)
 arm(u,top-.053,v,len,.105,.316,shade,-a)
 arm(u,top-.108,v,len*.96,.017,.316*.944,dark,-a)
 lamp(u,top-.119,v,len*.832,.014,.316*.789,0xfff7e8,-a)
 const power=h*h*.637,r=len*.401,y=top-.133
 light.rig?.line([u-dx*r,y,v-dz*r],[u+dx*r,y,v+dz*r],
  [power,.791*power,.551*power],h*2.103,.833,.978,[.192*dx,-1,.192*dz])
 pole.add();arm.add();lamp.add()
 scene.add(group)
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
 function road(rows,lanes,median=0,bridge=false,opening=-1,centerPaint=0){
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
   if(t===.5&&centerPaint){
    // 埠頭の直線の白い中央線は縁石にせず路面と同じ高さで分割する。
    const a=[t,-centerPaint/2],b=[t,centerPaint/2]
    band(asphalt,start,a);band(paint,a,b)
    start=b
   }else if(t===.5&&median){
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
 // 取付擁壁の側面と桁下の妻面。高架下の平面交差と港の車道は抜く。
 function bank(rows,setback=0){
  const wall=([x,z,y])=>[[x,z,0],[x,z,Math.max(.004,y-1.16)]]
  let end=rows.at(-1)
  if(setback){
   // 北高架東端だけ側道の路肩を避ける。桁裏の対角線（前の右端→次の左端）も同じ比で切る。
   const [a,b]=rows
   rows[0]=a.map((p,i)=>mix(p,b[i],setback))
   end=[rows[0][0],mix(a[1],b[0],setback),rows[0][1]]
  }
  for(const side of [0,1])strip(rows.map(r=>wall(r[side])),0x8d8d88)
  strip(end.map(wall),0x8d8d88)
 }
 bank(deck.slice(0,3));bank(deck.slice(-5),.1);bank(approach.slice(0,3))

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
 // 東側の車道。南端の既存高架への合流断面は維持する。
 const east=sections([[1057,-482,12],[1017,-440,12],[846,-230,12],[803,-176,10],
  [780,-150,9],[748.9,-119,4.25],[674.6,-28,4.25],[658,-4,7],[627,37,10],
  [606,65,10],[582,89,10],[560.5,111,7]])
 // 団体区画は bus-east-parts.js の at と同じ局所座標。乗降場の北角 (q=298.1) で
 // 西側の縁を t=-140 に合わせ、接続部まで乗降場の地形の外を通す。
 const angle=Math.atan2(.63085,.77591),c=Math.cos(angle),s=Math.sin(angle)
 const point=(t,q,h=ground)=>[556.63-c*t+s*q,-147.41-s*t-c*q,h]
 const span=(q,l,r,h)=>[point(l,q,h),point(r,q,h)]
 const from=195.19,to=247.77,finish=.009
 const main=[span(298.1,-148.5,-140),span(289,-147.5,-140),span(to,-147.5,-140,finish),span(from,-147.5,-140,finish),west[6]]
 // 51357381。交差点から南西へ、淡い中央構造物の西の白線列。乗降場の取付の手前で既設幅に戻す。
 const westLanes=[west[0],cut(1029.08,-474.41,1018.78,-482.75),cut(1012.88,-455.36,1001.46,-464.61),
  cut(992.45,-434.59,981.49,-443.46),cut(970.48,-411.2,959.64,-419.98),cut(953.74,-392.59,942.63,-401.59),
  cut(927.43,-362.42,916.24,-371.49),cut(907.9,-339.64,896.92,-348.53),cut(895.11,-324.26,884.23,-333.07),
  cut(875.59,-302.75,865.86,-310.63),cut(865.03,-290.72,855.79,-298.2),main[0]]
 road(westLanes,4)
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

 // 埠頭の白い倉庫前。正射の外側線間は約21 m、中央の連続した明部を挟んで両側に3車線。
 const freight=[cut(1181.59,-437.96,1198.97,-423.87),cut(1199.90,-460.45,1217.27,-446.37),
  cut(1225.14,-491.49,1242.53,-477.38),cut(1297.81,-580.61,1315.24,-566.48),
  cut(1325.02,-613.91,1342.41,-599.8),cut(1358.2,-653.95,1375.13,-640.22),
  cut(1390.48,-692.16,1406.59,-679.08),cut(1422.75,-730.36,1437.89,-718.07)]
 patch([...gate.at(-1),[1162.77,-414.6,ground],[1169.91,-407.53,ground],[1181.12,-402.3,ground],
  freight[0][1],freight[0][0],[1177.89,-433.24,ground],[1172.71,-428.43,ground]])
 road(freight,6,0,false,-1,.96)
 // 北の折返しを経て夢舞大橋の下へ。高架下の車道は同じ断面を残す。
 const quay=sections([[1431,-725,14],[1455,-755,14],[1469,-775,14],[1478,-796,14],[1479,-811,13],
  [1475,-826,13],[1467,-839,13],[1454,-850,13],[1437,-858,13],[1419,-862,13],
  [1400,-863,13],[1384,-861,13],[1364,-855,13],[1338,-846,12],[1318,-835,11],
  [1305,-821,11],[1294,-799,11],[1287,-791,11],[1277,-789,11],[1263,-794,11],
  [1210,-817,11],[1118.5,-865.2,12.8],[1043.8,-899.7,17]])
 quay[0]=freight.at(-1)
 quay[1]=cut(1449.27,-760.35,1462.31,-749.77)
 road(quay,2)
 // 北の待機場前。北外周の既設外側線までを舗装し、反対側は待機場の角で埠頭道路と連結。
 const northEdge=t=>mix(north[18][0],north[19][0],t)
 const waiting=[[northEdge(.791),northEdge(.929)],cut(860.88,-709.43,870.29,-702.14),
  cut(879.88,-732.66,889.6,-725.13),cut(895.82,-751.94,905.62,-744.35),cut(933.57,-798.59,943.54,-790.87),
  cut(974.47,-849.13,984.59,-841.29),cut(987.25,-865.8,997.05,-858.2),cut(995.78,-879.43,1006.06,-871.47),
  cut(1001.92,-891.11,1014.17,-881.63)]
 road(waiting,2)
 patch([...waiting.at(-1),[1019,-887,ground],[1025,-890,ground],[1031,-891,ground],
  ...quay.at(-1),[1023,-918,ground],[1004,-925,ground],[995,-908,ground],[1001,-900,ground]])

 const busLane=westBusSection()
 function course(from,to,l,r,k){
  const row=(section,i)=>{
   const pt=d=>section.at(typeof d==='number'?d:d(section,from+i))
   return [pt(l),pt(r)]
  }
  strip(busLane.slice(from,to+1).map(row),k)
 }
 const laneEnd=busLane.length-1
 // 西ゲートのターミナル側の取付と南端の折れる箇所は黄線が切れる。
 const outside=({line,margin})=>-line-margin,l0=({line})=>-line-.08,l1=({line})=>-line+.08
 const entry=3,drain=({rim},i)=>rim-(i<=entry?.37:.48),lip=({rim},i)=>rim-(i<=entry?.21:.12)
 for(const [from,to] of [[0,1],[15,84],[86,laneEnd]]){
  course(from,to,outside,l0,shoulder)
  course(from,to,l0,l1,paint)
  course(from,to,l1,-.075,asphalt)
 }
 course(0,1,-.075,.075,asphalt)
 course(15,laneEnd-3,-.075,.075,0xe9af54)
 course(laneEnd-3,laneEnd,-.075,.075,asphalt)
 for(const [from,to] of [[0,1],[15,laneEnd]]){
  course(from,to,.075,drain,asphalt)
  course(from,to,drain,lip,from===0?paint:0x94938e)
  course(from,to,lip,({rim})=>rim,0x716f69)
 }

 // 屋外催事場の西端。外側の縁石は車道の円弧から離れて直角に折れる。
 // 51357289 の路肩を周囲の断面と辺を共有させて縫う。斜面に舗装をせり出させない。
 const rimAt=(i,offset=0)=>busLane[i].at(busLane[i].rim+offset)
 const elbow=[[-875.08,-379.93],[-883.9,-366.27],[-883.73,-363.82],
   [-882.88,-361.48],[-873.21,-355.18]].map(([x,z])=>[x,z,ground])
 patch([...Array.from({length:7},(_,i)=>rimAt(i+37)),...elbow.slice().reverse()])
 patch([rimAt(35),rimAt(36),rimAt(37),...elbow,rimAt(43),rimAt(43,.35),
   [-887.93,-363.735,ground],[-889.015,-363.284,ground],
   [-886.52,-366.87,ground],[-875.86,-382.22,ground],rimAt(36,1.09),rimAt(35,.85)],0xb7b4a9)
 course(43,46,({rim})=>rim,({rim})=>rim+.35,0xa4a298)

 // 北ターミナル①。06OC95771A/B の路面反射列・オルソと大和ハウス写真05、07。
 // 既設上屋と同じ基準で、東の断面1と西の断面15の全ての分割点を共有する。
 function northTurn(){
  const c=Math.cos(.588),s=Math.sin(.588)
  const at=([u,v])=>[-600.133+c*u-s*v,-501.829+s*u+c*v,ground]
  const boundary=i=>{
   const lane=busLane[i]
   return [outside(lane),l0(lane),l1(lane),-.075,.075,drain(lane,i),lip(lane,i),lane.rim].map(d=>lane.at(d))
  }
  const east=boundary(1),west=boundary(15)
  // 線・矢印・灰色区画を抜いた残りだけにアスファルトを張る。
  // 三角形分割も転送後と同じ精度で行い、細い破線の間で頂点の並びが逆転するのを防ぐ。
  function pave(ring,holes=[],k=asphalt){
   const base=positions.length/3
   const contour=points=>points.map(p=>{
    vertex(p,k)
    return new T.Vector2(Math.fround(p[0]),-Math.fround(p[1]))
   })
   const faces=T.ShapeUtils.triangulateShape(contour(ring),holes.map(contour))
   for(const [a,b,c] of faces)indices.push(base+a,base+b,base+c)
  }
  const bands=(path,width=.16)=>sections(path.map(([u,v])=>[...at([u,v]).slice(0,2),width]))
  const side=(rows,i)=>rows.map(row=>row[i])
  const outline=rows=>[...side(rows,0),...side(rows,1).reverse()]
  const holes=[]
  function mark(path,width=.16){
   const rows=bands(path,width)
   strip(rows,paint)
   holes.push(outline(rows))
  }
  // 北側の外縁。東の取付と側溝を残し、西の分岐まで白線を回す。
  const back=[east.slice(5),boundary(2).slice(5),boundary(3).slice(5)]
  const curve=bands([[-16,-32.04],[-18,-31.92],[-20,-31.56],[-22,-30.79],[-26,-28.55],
   [-28,-27.15],[-32,-25.13],[-33,-24.67],[-35,-24.36],[-36,-24.43],[-37,-24.67],
   [-38,-25.13],[-39,-25.72],[-40,-26.49],[-41,-28.12],[-41.52,-29],[-41.76,-30],
   [-42.1,-31.75],[-42.4,-34],[-42.55,-38],[-42.55,-43]])
  for(const [a,b] of curve)back.push([a,b,mix(a,b,1+.21/.16)])
  strip(back,paint)
  const drainStart=back.at(-1)
  back.push(west.slice(5))
  strip([drainStart,west.slice(5)],0x94938e)
  strip(back.map(([,a,b])=>[a,b]),0x716f69)
  const entryLine=[east.slice(1,3),...bands([[42,-29.1],[40,-28.99],[36,-28.8],[34,-28.69],
   [33,-28.34],[32,-27.75],[31.08,-26.97],[32.02,-25.25],[32.68,-23.75],[33.22,-21.5],
   [33.46,-20],[33.46,-18.5],[33.45,-17.5],[34.1,-15],[35.32,-13],[36.44,-11],
   [37.46,-9],[38.26,-7],[38.82,-5],[39.21,-3],[39.32,-1.4]])]
  strip(entryLine,paint)
  const exitLine=[[west[2],west[1]],...bands([[-48.93,-31],[-48.92,-21],[-48.68,-19],
   [-48.2,-18],[-47.55,-17],[-46.55,-16],[-45,-14.94],[-44,-14.45],[-40,-12.35],
   [-35,-10.04],[-31,-7.97],[-26,-5.63],[-24,-4.89],[-23,-4.4],[-21,-2.93],[-18,-1.46]])]
  strip(exitLine,paint)
  const divider=[[west[4],west[3]],...bands([[-45.82,-40],[-45.8,-28],[-45.7,-26],[-45.5,-25],
   [-44.33,-21],[-43.75,-20],[-43,-19.14],[-42,-18.23],[-41,-17.46],[-40,-16.9],
   [-39,-16.41],[-38,-16.06]],.15)]
  strip(divider,0xe9af54)
  // 西分岐の三角の導流帯。黄線端から白枠の二辺へつなぐ。
  const fork=[divider.at(-1),...bands([[-37.46,-15.81],[-37,-15.58],[-34,-14.07],[-31,-12.54],
   [-29,-11.59],[-28.05,-11.13],[-27.72,-10.95]],.15)]
  strip(fork.slice(0,-2),0xe9af54)
  strip(fork.slice(-3),paint)
  const island=bands([[-36,-15.78],[-35,-15.71],[-34,-15.82],[-33,-15.89],[-32,-16.1],
   [-31,-16.45],[-29.53,-16.84],[-29.35,-15.5],[-29,-14],[-28.55,-13],[-28.14,-12]])
  const baseLine=side(fork,0),tip=baseLine.at(-1)
  const border=[baseLine[1],...side(island,0),tip]
  const inside=[baseLine.at(-2),...side(island,1).reverse(),baseLine[2]]
  pave([...border,...inside],[],paint)
  pave([...inside,...baseLine.slice(3,-2)])
  const middle=[...side(divider,0),...border,...side(fork,1).reverse(),...side(divider,1).reverse().slice(1)]
  // 環状の白線と中央の明るい長方形。カーブの継ぎ目は始終の接線も共用する。
  const oval=[[-15,-25.89],[-10,-26.97],[-5,-28.06],[-3,-28.17],[0,-28.31],[10,-28.59],
   [15,-28.78],[17,-28.72],[18,-28.57],[20,-27.92],[21,-27.39],[22,-26.8],[23,-26.03],
   [24.15,-24.5],[24.9,-23],[25.24,-21.5],[25.45,-19.7],[25.32,-18.5],[25.04,-17],
   [24.46,-15.5],[23.44,-14],[22,-12.42],[21,-11.75],[20,-11.19],[19,-10.84],[17,-10.35],
   [14,-9.76],[10,-8.85],[8,-8.46],[6,-8.36],[0,-8.35],[-10,-8.32],[-13,-8.36],[-15,-8.67],
   [-16,-8.99],[-17,-9.44],[-18,-10.09],[-19,-10.96],[-19.94,-12.18],[-20.76,-13.5],[-21.27,-14.7],
   [-21.6,-16],[-21.74,-18],[-21.57,-19],[-21.32,-20],[-20.68,-21.5],[-20,-22.67],
   [-19,-23.9],[-18,-24.74],[-17,-25.3],[-16,-25.68]]
  // 反射列の曲がりの両側を四分点で結ぶ。長い直線はそのまま残す。
  const loop=oval.flatMap(([u,v],i)=>{
   if(u>=-13&&u<=15)return [[u,v]]
   return [oval.at(i-1),oval[(i+1)%oval.length]].map(([x,z])=>{
    const f=Math.min(.25,.45/Math.hypot(x-u,z-v))
    return [u+(x-u)*f,v+(z-v)*f]
   })
  })
  const ring=bands([loop.at(-1),...loop,loop[0]],.15).slice(1,-1)
  holes.push(side(ring,0))
  strip([...ring,ring[0]],paint)
  const rect=d=>[[-15.1-d,-23.8-d],[13.2+d,-23.8-d],[13.2+d,-12+d],[-15.1-d,-12+d]].map(at)
  const outer=rect(.07),inner=rect(-.07)
  pave(side(ring,1),[outer])
  pave(outer,[inner],paint)
  pave(inner,[],0x838587)
  // 停留所前の実線・両端の横線・約1mおきに1mずつの破線。縁石は bus-stops.js。
  const stop=[[-15.85,-1.28],[-15.85,-3.72],[-15.69,-3.72],[-15.69,-1.44],[-3.25,-1.45],
   [-3.25,-3.8],[-3.09,-3.8],[-3.09,-1.45],[4,-1.44],[10,-2.91],[12,-3.03],[30.8,-2.96],
   [31.46,-2.72],[32.22,-2.1],[32.79,-1.18],[32.65,-1.1],[32.1,-1.99],[31.38,-2.58],
   [30.77,-2.8],[12,-2.87],[10,-2.75],[4,-1.28]].map(at)
  holes.push(stop)
  pave(stop,[],paint)
  const dashes=[-4.33,-4.33,-4.37,-4.35,-4.4,-4.43,-4.4,-4.36,-4.35]
  dashes.forEach((v,i)=>mark([[-13.08+2*i,v],[-12.08+2*i,v]]))
  // 写真07の二つの輪。横線と破線で写真を平面に戻し、中心と線幅を推定。
  for(const [u,v] of [[-14.41,-2.99],[-13.54,-3.37]]){
   const circle=r=>Array.from({length:24},(_,i)=>at([u+r*Math.cos(i*Math.PI/12),v+r*Math.sin(i*Math.PI/12)]))
   const rim=circle(.42),inside=circle(.32)
   holes.push(rim)
   pave(rim,[inside],paint)
   pave(inside)
  }
  // 分岐の破線は反射のある区間だけ。
  for(const [u,v,x,z] of [
   [27.14,-31.83,27.93,-31.18],[28.58,-30.49,29.29,-29.77],[29.89,-28.87,30.5,-28.07],
   [33.32,-15.42,33.18,-14.43],[32.84,-13.43,32.6,-12.46],[32.26,-11.47,31.88,-10.55],
   [31.57,-9.54,31.06,-8.68],[30.56,-7.97,29.94,-7.18],[29.03,-6.37,28.31,-5.68],
   [27.66,-5.18,26.86,-4.57],[25.72,-3.77,24.86,-3.28],
   [-25.57,-28.57,-25.92,-28.17],[-26.35,-27.48,-26.95,-26.68],[-27.56,-25.79,-28.07,-24.93],
   [-28.47,-24.12,-28.85,-23.2],[-29.13,-22.17,-29.38,-21.2],[-29.55,-20.16,-29.63,-19.16],
   [-29.69,-18.25,-29.61,-17.26]
  ])mark([[u,v],[x,z]])
  // 五方向の矢印。軸は曲線に沿い、先端を車両の進行側に置く。
  function arrow(tail,mid,neck,tip){
   const [u,v]=neck,x=tip[0]-u,z=tip[1]-v,k=.285/Math.hypot(x,z)
   const [a,b]=bands([tail,mid,neck],.19)
   const points=[a[0],b[0],at([u+z*k/3,v-x*k/3]),at([u+z*k,v-x*k]),at(tip),
    at([u-z*k,v+x*k]),at([u-z*k/3,v+x*k/3]),b[1],a[1]]
   holes.push(points)
   pave(points,[],paint)
  }
  arrow([-4.26,-6.39],[-5.55,-6.37],[-6.85,-6.36],[-9.04,-6.34])
  arrow([-1.8,-30.09],[-.55,-30.13],[.71,-30.17],[2.91,-30.26])
  arrow([23.35,-29.87],[24.32,-29.1],[25.29,-28.22],[26.78,-26.5])
  arrow([28.45,-13.5],[27.86,-12.48],[27.21,-11.48],[25.72,-9.52])
  arrow([-24.65,-19.76],[-24.36,-20.89],[-23.93,-22],[-22.95,-24.02])
  // 西端の3台分の駐車枠。
  const parking=[[-42.67,-7.54],[-33.49,-7.41],[-33.49,-1.32],[-42.67,-1.36]].map(at)
  const bays=Array.from({length:3},(_,i)=>{
   const u=-42.5+3*i
   return [[u,-7.37+.04*i],[u+2.84,-7.33+.04*i],[u+2.84,-1.51],[u,-1.51]].map(at)
  })
  holes.push(parking)
  pave(parking,bays,paint)
  for(const bay of bays)pave(bay)
  // 外縁は縁石、建物際と照明柱88の台座を避ける。写真で見切れる余幅は推定。
  const curb=-.93-.161/2
  const front=[[-49.1,-21],[-49.1,-13],[-48.02,-11],[-48.02,-1.04],[-16.55,curb],
   [3.92,curb],[10,-1.7],[25,-1.7],[32,-1.04],[40.06,-1.04],[40.06,-15.6],
   [35,-16.3],[34.45,-24.9],[41,-26.1],[42,-28.79],[44,-28.95]].map(at)
  pave([east[0],...outline(entryLine),east[3],east[4],...side(back,0),
   ...middle,...outline(exitLine),west[0],...front],holes)
 }
 northTurn()

 const apron=busLane.slice(69,74).map(({at,line,margin})=>at(-line-margin))
 patch([...apron,...westStopApron().reverse().map(([x,z])=>[x,z,ground])],0x484444)

 // 西ゲート南②の先で8番踏切の車路が合流。東端は crossing.js の回転と
 // service-lanes.js の最終断面（半径411.86m、左右と中点、床上5mm）に合わせる。
 function westJunction(){
  const angle=Math.atan2(-.1535392,-.9881426),c=Math.cos(angle),s=Math.sin(angle)
  const point=(r,u,y=ground)=>[r*c-u*s,r*s+u*c,y]
  const end=[7.94,11.645,15.35].map(u=>point(411.86,u,.005))
  const next=[8.2,11.905,15.61].map(u=>point(413.86,u))
  for(let i=0;i<2;i++)strip([[end[i],end[i+1]],[next[i],next[i+1]]],0x474c53)
  // 06OC95873C/D と正射。白線は口を横切らず両隅へ回す。南の折れは柱104を残す。
  function bend(i,curve){
   const {at,line,margin}=busLane[i]
   const cross=[at(-line-margin),at(-line-.08),at(-line+.08)]
   const bands=sections(curve.map(([r,u])=>{
    const [x,z]=point(r,u)
    return [x,z,.16]
   })).map(([a,b])=>[mix(a,b,-2.25),a,b])
   if(i===84)bands.unshift(cross)
   else bands.push(cross)
   strip(bands.map(([a,b])=>[a,b]),shoulder)
   strip(bands.map(([,b,c])=>[b,c]),paint)
   return bands.map(([,,p])=>p)
  }
  const north=bend(84,[[437.32,36.89],[439.38,34.55],[440.67,32.24],[442.23,27.92],
   [443.17,25.26],[443.42,23.64],[443.12,21.72],[442.04,20.07],[440.65,19.08],[438.34,18.42]])
  const south=bend(86,[[444.16,11.25],[444.55,12.35],[445.19,13.8],[445.78,14.12],
   [446.4,14.18],[447.02,13.78],[447.83,12.49],[449.1,9.8],[451.1,5.34]])
  const main=[86,85,84].map(i=>busLane[i].at(-.075))
  // 停止線と中央の短い白帯は地表を切り分ける。矢印や文字は判別できないので加えない。
  const a=point(442.86,14.32),b=point(443.16,14.32),d=point(443.16,17.16),e=point(442.86,17.16)
  const f=point(436.76,14.46),g=point(441.43,15.07),h=point(441.43,15.48),j=point(436.76,14.87)
  patch([a,b,d,e],paint)
  patch([f,g,h,j],paint)
  patch([...north,d,b,...south,...main])
  patch([north.at(-1),d,e,h,j,next[2]])
  patch([south[0],b,a,g,f,next[0]])
  patch([a,e,h,g])
  // 同一直線上の3点だけを結ぶ極細の面ができないよう、中点から白帯へ割る。
  patch([next[0],next[1],f])
  patch([next[1],next[2],j,f])
 }
 westJunction()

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
 northLamp(scene,light)
}
