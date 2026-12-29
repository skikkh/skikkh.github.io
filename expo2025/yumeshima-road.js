// 国交省 PLATEAU 2025年日本国際博覧会、オルソ 51357380/81/71・513573 DEM。
// 単位 m、[東,南,島面からの高さ]。既設の車道断面を境界にして、描画面だけを足す。
import * as T from './lib/three.module.min.js'
import {edges,islandKita229,islandMai229} from './outer-line.js'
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
 // 直線と曲線で同じ測点を使う。白線・減速標示・伸縮継手は舗装の置換で重ね描きしない。
 function road(rows,lanes,median=0,bridge=false,opening=-1,centerPaint=0,turn=false){
  const kita=bridge==='kita',mai=bridge==='mai'
  const cross=rows.map(([a,b])=>{
   const w=gap(a,b)
   return (q,d=0,h=0)=>mix(a,b,q+d/w,h)
  })
  const dist=[0]
  for(let i=1;i<rows.length;i++)dist.push(dist[i-1]+gap(cross[i-1](.5),cross[i](.5)))
  const band=(k,l,r,begin=0,end=rows.length-1)=>strip(cross.slice(begin,end+1).map(at=>[at(...l),at(...r)]),k)
  const border=bridge ? .52:.38,height=bridge ? .83:.16
  const on=[0,border+.16],off=[1,-border-.16]
  // 外側線は携帯でも実幅。出口は路肩と一緒に切り、橋取付の合流口へ壁を横断させない。
  for(const side of [0,1]){
   const sign=side?-1:1,edge=[side],inner=[side,sign*border],line=[side,sign*(border+.16)]
   function rim(k,a,b){
    const [l,r]=side?[b,a]:[a,b]
    if(!side||opening<0)return band(k,l,r)
    band(k,l,r,0,opening)
    band(asphalt,l,r,opening,opening+1)
    band(k,l,r,opening+1)
   }
   rim(bridge?stone:shoulder,edge,inner)
   rim(paint,inner,line)
   if(bridge){
    const taper=i=>kita&&(i===0||i===cross.length-1) ? .13:height
    const face=(i,d,h)=>cross[i](side,sign*d,h)
    const raised=(k,a,b)=>strip(cross.map((_,i)=>{
     const p=face(i,a,taper(i)),q=face(i,b,b===border?0:taper(i))
     return side?[q,p]:[p,q]
    }),k)
    raised(0xb8b8b5,.36,border)
    raised(0xd7d6ce,0,.36)
   }
  }
  // 断面を越えて破線の位相を継ぐ。区間の端にごく短い三角形を残さない。
  const joints=kita?[3,39]:mai?[5,11]:[]
  function lane(a,b,mark=0,wide=false){
   let start=0
   const pair=at=>[at(...a),at(...b)]
   for(let i=1;i<cross.length;i++){
    const guide=kita&&i>3&&i<=39
    const dash=mark===1&&Math.min(gap(...rows[i-1]),gap(...rows[i]))>=3*lanes
    const seam=joints.includes(i)
    if(!seam&&!dash&&!(guide&&mark===2))continue
    if(start<i-1)band(asphalt,a,b,start,i-1)
    const sample=wide&&guide?at=>[at(a[0],-.446),at(a[0],.446)]:pair
    const p=sample(cross[i-1]),q=sample(cross[i])
    const l=dist[i-1],r=dist[i],cut=seam?r-.31:r
    const at=u=>p.map((v,j)=>mix(v,q[j],(u-l)/(r-l)))
    let prev=p
    if(dash||guide&&mark===2){
     const step=guide?1:5
     let n=Math.floor((l+.03)/step)
     while((n+1)*step<cut-.03){
      const next=at((n+1)*step)
      strip([prev,next],n%2?asphalt:paint)
      prev=next;n++
     }
     const end=seam?at(cut):q
     strip([prev,end],n%2?asphalt:paint)
     prev=end
    }else{
     const end=seam?at(cut):q
     strip([p,end],asphalt)
     prev=end
    }
    if(seam)strip([prev,q],0x9e9f9c)
    start=i
   }
   if(start<cross.length-1)band(asphalt,a,b,start)
  }
  if(turn){
   // 51357371 南側折返し。山形が連続するカーブの区間だけを切り分ける。
   const left=[0,1.19],right=[1,-1.19]
   band(asphalt,on,left);band(asphalt,right,off)
   const at=(s,edge)=>{
    const i=dist.findIndex((d,j)=>j&&d>=s)
    return mix(cross[i-1](...edge),cross[i](...edge),(s-dist[i-1])/(dist[i]-dist[i-1]))
   }
   for(const side of [0,1]){
    const edge=side?right:left,mid=[.5]
    let a=0,b=0
    // 内側の曲がりを削らないよう両側の元断面でも分割する。
    const emit=(u,v,k)=>{
     const breaks=[0,1]
     for(const d of dist){
      if(d>a&&d<u)breaks.push((d-a)/(u-a))
      if(d>b&&d<v)breaks.push((d-b)/(v-b))
     }
     strip([...new Set(breaks)].sort((p,q)=>p-q).map(t=>{
      const p=at(a+(u-a)*t,edge),q=at(b+(v-b)*t,mid)
      return side?[q,p]:[p,q]
     }),k)
     a=u;b=v
    }
    for(let i=0;i<29;i++){
     const s=45+i*4.72
     emit(s,s+1.75,asphalt);emit(s+.48,s+2.23,paint)
    }
    emit(dist.at(-1),dist.at(-1),asphalt)
   }
   return
  }
  let start=on
  for(let j=1;j<=lanes;j++){
   const t=j/lanes
   const central=t===.5&&(centerPaint||median)
   const edge=central?central*.5:.076,a=j===lanes?off:[t,-edge],b=[t,edge]
   if(kita){
    // 隣り合う車線で位相がそろう減速標示は中央の破線を挟む3本を一本化。
    const l=[start[0],start[1]+.37],r=[a[0],a[1]-.37]
    lane(l,r)
    if(j%2)lane(start,l,2)
    else lane(r,a,2)
   }else lane(start,a)
   if(j===lanes)break
   if(central&&median){
    const h=bridge ? .47:height
    band(0x92918e,a,[...a,h]);band(stone,[...a,h],[...b,h]);band(0x92918e,[...b,h],b)
   }else if(central)band(paint,a,b)
   else if(kita){
    const l=[t,-.446],r=[t,.446]
    const narrow=(i,j)=>{
     band(asphalt,l,a,i,j);band(asphalt,b,r,i,j)
    }
    narrow(0,3);narrow(39,cross.length-1)
    lane(a,b,1,true)
   }else lane(a,b,1)
   start=b
  }
 }
 // 観光外周道路北側。第2北端の既成舗装 W(-197.63..-216,810) から北の曲線へ。
 const north=sections([
  [34,-844,12],[70,-898,14.8],[94,-933,15.4],[106,-948,16],[119,-959,16],
  [133,-967,16],[148,-972,16],[164,-974,16],[181,-973,16],[260,-959,15.5],
  [470,-921,15.5],[539,-908,15.5],[563,-903,15.5],[583,-896,15.5],
  [604,-886,15.5],[624,-874,15.5],[684,-828,15.5],[747,-777,15.5],
  [793,-739.5,16],[862,-681,16],[930,-623,16]
 ])
 // taxi-dawn-path.js の W(-203.63,810) と W(-216,810)。mm単位に丸めると接合部が開く。
 north[0]=cut(29.0078668,-847.4517088,39.30416,-840.59576,.017)
 road(north,4,0,false,18)
 // 北高架。3～39 が伸縮継手、4・12・29・38 が A1 / P1 / P2 / A2。
 const deck=sections(islandKita229)
 deck[0]=north.at(-1)
 deck[deck.length-1]=cut(1212,-670.9,1224,-661.1)
 deck.forEach(([l,r],i)=>{
  const dh=islandKita229[i][4]*.5
  l[2]-=dh;r[2]+=dh
 })
 road(deck,4,1.1,'kita')
 // 夢舞大橋。主径間に接続する直交断面まで。既存の歩行範囲を保つ。
 const approach=sections(islandMai229)
 approach[0]=cut(1206,-675.8,1230,-656.2)
 road(approach,6,1.25,'mai')
 // 支点横断面の直交座標系。横桁や支承は横断勾配と同じ高さで合わせる。
 function islandFrame229([a,b]){
  const w=gap(a,b),dx=(b[0]-a[0])/w,dz=(b[1]-a[1])/w
  return (u,h,t=0)=>{
   const p=mix(a,b,.5+u/w,h)
   p[0]+=t*dz;p[1]-=t*dx
   return p
  }
 }
 const islandUp229=([x,z,y],d)=>[x,z,y+d]
 const islandFloor229=([x,z])=>[x,z,0]
 function islandBox229(at,l,r,d,e,b,t,k,floor=false){
  const ring=(h,low)=>[[l,b],[r,b],[r,t],[l,t],[l,b]].map(([u,s])=>{
   const q=at(u,h,s)
   return low?islandFloor229(q):q
  })
  const a=ring(d,floor),c=ring(e,false)
  strip(a.map((p,i)=>[p,c[i]]),k)
  strip([[c[0],c[1]],[c[3],c[2]]],k)
  if(!floor)strip([[a[1],a[0]],[a[2],a[3]]],k)
 }
 // 高欄の上の細い水平材と開口。支柱間隔は写真からの近似、網の不透明板は作らない。
 function islandRail229(points,h,pitch){
  const lifted=(p,d)=>islandUp229(p,d)
  strip(points.map(p=>[lifted(p,h-.074),lifted(p,h)]),0xc0c5c5)
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],n=Math.max(1,Math.round(gap(a,b)/pitch))
   const s=.066/gap(a,b)
   for(let j=0;j<n+(i===points.length-1?1:0);j++){
    const p=mix(a,b,Math.min(1-s,j/n)),q=mix(a,b,Math.min(1,j/n+s))
    strip([[p,q],[lifted(p,h-.074),lifted(q,h-.074)]],0xb2babc)
   }
  }
 }
 // 支持構造と地表が接する区間だけ擁壁。橋下の交差点・埠頭道路へ壁を延ばさない。
 function islandBase229(rows,lo,hi,mai){
  const span=rows.slice(lo,hi+1)
  const depth=mai?1.82:.62
  const low=p=>islandUp229(p,-depth)
  for(const side of [0,1]){
   const wall=(a,b)=>side?[b,a]:[a,b]
   for(const part of [rows.slice(0,lo+1),rows.slice(hi)]){
    if(part.length<2)continue
    strip(part.map(r=>wall(islandFloor229(r[side]),r[side])),0x929390)
   }
   strip(span.map(r=>wall(low(r[side]),r[side])),mai?0x78a796:0x8fc7db)
   strip(rows.map((r,i)=>wall(r[side],islandUp229(r[side],!mai&&(i===0||i===rows.length-1) ? .13:.83))),0xd5d4cd)
   if(!mai)islandRail229(span.map(r=>islandUp229(r[side],.83)),.69,2.0)
  }
  for(const i of [lo,hi])if(i<rows.length-1){
   const [a,b]=rows[i]
   strip([i===lo?[islandFloor229(a),a]:[a,islandFloor229(a)],i===lo?[islandFloor229(b),b]:[b,islandFloor229(b)]],0xa6a39c)
  }
  if(mai){
   const [a,b]=rows.at(-1)
   strip([[a,low(a)],[b,low(b)]],0x788789)
   strip(span.map(([a,b])=>[low(b),low(a)]),0x617677)
   return
  }
  // 22.65m 基準断面。両外端から2.6m内側に幅3.6mの箱桁、中央の開き10.25m。
  const across=(side,d,h)=>span.map(r=>mix(r[side],r[1-side],d/gap(...r),-h))
  const beam=(a,b,k)=>strip(a.map((p,i)=>[p,b[i]]),k)
  for(const side of [0,1]){
   const at=(d,h)=>across(side,d,h)
   const line=(a,b,k)=>side?beam(b,a,k):beam(a,b,k)
   line(at(2.6,depth),at(0,depth),0x7099a7)
   line(at(2.6,2.6),at(2.6,depth),0x76b5ce)
   line(at(6.2,depth),at(6.2,2.6),0x47788b)
   line(at(2.49,2.6),at(2.6,2.6),0x71a1b6)
   line(at(6.2,2.6),at(6.31,2.6),0x71a1b6)
   line(at(2.49,2.74),at(2.49,2.6),0x95c7d5)
   line(at(6.31,2.6),at(6.31,2.74),0x739aab)
   line(at(6.31,2.74),at(2.49,2.74),0x628a9b)
   // 張出しの下の補剛材。横断方向のみ。遠望時も厚い無地の箱で塞がない。
   const outer=at(.05,depth),inner=at(2.6,depth)
   for(let i=1;i<span.length;i++){
    const n=Math.round(gap(outer[i-1],outer[i])/1.8)
    for(let j=0;j<n;j++){
     const a=mix(outer[i-1],outer[i],j/n),b=mix(inner[i-1],inner[i],j/n)
     strip([[a,islandUp229(a,-.085)],[b,islandUp229(b,-.48)]],0x7daebf)
    }
   }
  }
  beam(across(1,6.2,depth),across(0,6.2,depth),0x587e8c)
 }
 islandBase229(deck,3,39,false)
 islandBase229(approach,5,approach.length-1,true)
 function islandSeat229(rows,i,type){
  const row=rows[i],at=islandFrame229(row),w=gap(...row)*.5,mai=rows===approach
  const depth=mai?1.82:2.74,cap=-depth-.48
  const outer=mai?w-.12:w-2.1
  const block=(l,r,d,e,b,t,k,floor=false)=>islandBox229(at,l,r,d,e,b,t,k,floor)
  const pier=0xb1afa9,head=0xbebbb5
  const support=mai?7.5:w-4.4
  if(type===0){
   // 橋台は背面の土留めに接し、支承台が桁の内側へ出る。
   const b=i===38?-2.42:mai?0:-1.75,t=i===38?1.75:2.42
   block(-w+.12,w-.12,0,cap,b,t,pier,true)
  }else if(mai){
   // 側道から見える横梁と脚の開口。陸側の取付橋は54・56・54m。
   block(-outer,outer,cap-1.56,cap,-1.3,1.3,head)
   for(const sign of [-1,1]){
    const u=sign*support
    block(u-1.52,u+1.52,0,cap-1.56,-1.18,1.18,pier,true)
   }
  }else{
   // 森組竣工写真02の二脚と03の一体壁。隅を落とした張出しに合わせる。
   const knee=cap-1.69,heel=cap-3.19,inner=type===1?2.75:0,end=outer-2.26
   block(-outer,outer,knee,cap,-1.23,1.23,head)
   const haunch=(u,v)=>{
    const a=t=>[at(u,knee,t),at(v,knee,t),at(u,heel,t)]
    const p=a(-1.23),q=a(1.23)
    for(const face of [p,q]){
     const base=vertex(face[0],head)
     vertex(face[1],head);vertex(face[2],head);indices.push(base,base+1,base+2)
    }
    strip([[p[1],q[1]],[p[2],q[2]]],0x9d9d99)
   }
   if(type===1){
    for(const sign of [-1,1]){
     block(...(sign<0?[-end,-inner]:[inner,end]),0,knee,-1.23,1.23,pier,true)
     haunch(sign*inner,sign*(inner-1.48))
    }
   }else block(-end,end,0,knee,-1.23,1.23,pier,true)
   for(const sign of [-1,1])haunch(sign*end,sign*outer)
   block(-w+6.2,w-6.2,-2.43,-.62,-.23,.23,0x6597a8)
  }
  for(const sign of [-1,1]){
   const u=sign*support
   block(u-1.08,u+1.08,cap,cap+.18,-.8,.8,0xc6c1b8)
   block(u-.78,u+.78,cap+.18,-depth,-.57,.57,0x444a4c)
  }
 }
 for(const [i,t] of [[4,0],[12,1],[29,2],[38,0]])islandSeat229(deck,i,t)
 for(const [i,t] of [[5,0],[7,1],[9,1]])islandSeat229(approach,i,t)
 // 正射にある二つの折れと、既設歩道橋の横断面。歩ける領域はそのまま。
 function islandWalk229(side,turn){
  const sign=side?1:-1
  const ramp=sections(turn).map(r=>side?r:r.slice().reverse())
  const branch=ramp.length
  for(const r of approach.slice(4)){
   const a=r[side],b=r[1-side]
   ramp.push([a,mix(a,b,-3.24/gap(a,b))])
  }
  for(const row of ramp)for(let j=0;j<2;j++)row[j]=islandUp229(row[j],.14)
  const floor=p=>islandUp229(p,-Math.min(.82,p[2]))
  const track=r=>mix(...r,.5)
  strip(ramp.map(r=>side?r:r.slice().reverse()),0x697f74)
  strip(ramp.slice(2).map(r=>side?[floor(r[1]),floor(r[0])]:[floor(r[0]),floor(r[1])]),0x788079)
  for(const edge of [0,1]){
   const part=edge?ramp:ramp.slice(0,branch+1)
   strip(part.slice(2).map(r=>[floor(r[edge]),r[edge]]),0xc2c5c0)
   const points=part.map(r=>r[edge])
   islandRail229(points,1.1,2.05)
   strip(points.map(p=>[islandUp229(p,.37),islandUp229(p,.44)]),0xb1b9b7)
  }
  const end=ramp.at(-1)
  strip(end.map(p=>[p,floor(p)]),0x9caaa6)
  const wall=p=>[islandFloor229(p),p]
  for(const j of [0,1])strip(ramp.slice(0,3).map(r=>wall(r[j])),0x989991)
  strip(ramp[2].map(p=>wall(floor(p))),0xb9b9b2)
  // 側道を越す折点の丸柱と横梁。地際は島面、天端は床下に合わせる。
  for(const j of [3,4]){
   const r=ramp[j],p=track(r)
   islandBox229(islandFrame229(r),-1.85,1.85,-1.41,-.82,-.48,.48,0xb5b8b0)
   const n=mobile?6:10
   strip(Array.from({length:n+1},(_,k)=>{
    const a=sign*k*2*Math.PI/n,v=[p[0]+.53*Math.cos(a),p[1]+.53*Math.sin(a),p[2]-1.41]
    return [islandFloor229(v),v]
   }),0xbfc0b7)
  }
 }
 islandWalk229(0,[[1202,-685,3.5,-.122],[1225,-714,3.6,2.31],[1237,-728,3.6,3.57],
  [1256,-751.3,3.6,5.62]])
 islandWalk229(1,[[1242,-654.8,3.5,-.122],[1261.5,-679.5,3.6,2.1],[1274,-695,3.6,3.55],
  [1297.8,-724,3.6,5.93]])

 // 東の外周歩道沿いの車道から北へ。二つの枝の間にある淡色の中央帯。
 const outgoing=sections([[555,-382,8],[567,-399,8],[594,-441,7.6],[704,-576,7.6],
  [783,-673,8],[800,-694,9],[805,-704,10],[805,-713,11]])
 outgoing[0]=[outer(14),outer(13)]
 const returning=sections([[602,-364,7],[603,-373,10],[606,-384,13],[615,-397,15.4],
  [642,-430,15.5],[751,-564,15.5],[823,-652,15.5],[834,-663,14],[844,-668,12],[855,-664.5,11],
  [868,-654,9],[943,-594,8.3],[997,-547,9],[1021,-528,11],[1036,-522,16]])
 returning[0]=[outer(9),outer(8)]
 returning[returning.length-1]=cut(1038,-526.85,1028.6,-516.5)
 road(outgoing,2);road(returning,2)
 patch([outgoing[1][1],...outgoing.slice(2,6).map(r=>r[1]),[818,-682,ground],[829,-683,ground],
  [837,-681,ground],...returning.slice(2,8).reverse().map(r=>r[0]),[589,-387,ground],[579,-391,ground]],0xbfb39c)
 islandPaint229([north[18][1],north[19][1],returning[9][0],returning[8][0],returning[7][0],
  [837,-681,ground],[829,-683,ground],[818,-682,ground],outgoing[5][1],outgoing[6][1],
  outgoing[7][1],outgoing[7][0]],[
  ...islandBars229([811.6,-691.7],[820.1,-704.4],[834.3,-693.28],[821.4,-704.36],7,.34)
 ])

 // 夢洲東の地上交差点。高架の両側から合流する側道を別の断面でつなぐ。
 const inbound=sections([[1209,-673,7.7],[1187,-650,8.4],[1161,-623,9],[1125,-588,10],
  [1087,-551,11],[1073,-535,12],[1066,-519,12]])
 const outbound=sections([[1227,-659,7.7],[1207,-624,8.2],[1175,-583,8.5],[1151,-561,9],
  [1125,-542,10],[1090,-515,14]])
 inbound[0]=[deck.at(-1)[0],approach[0][0]]
 outbound[0]=[approach[0][1],deck.at(-1)[1]]
 inbound[inbound.length-1]=cut(1072,-520,1060,-520)
 outbound[outbound.length-1]=cut(1099,-510.6,1081.9,-526.2)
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
 east[0]=cut(1055,-475,1046.1,-482.8)
 west[0]=cut(1044.9,-483.7,1029.6,-497.9)
 const westLanes=[west[0],cut(1029.08,-474.41,1018.78,-482.75),cut(1012.88,-455.36,1001.46,-464.61),
  cut(992.45,-434.59,981.49,-443.46),cut(970.48,-411.2,959.64,-419.98),cut(953.74,-392.59,942.63,-401.59),
  cut(927.43,-362.42,916.24,-371.49),cut(907.9,-339.64,896.92,-348.53),cut(895.11,-324.26,884.23,-333.07),
  cut(875.59,-302.75,865.86,-310.63),cut(865.03,-290.72,855.79,-298.2),main[0]]
 road(westLanes,4)
 road(main,2,0,false,main.length-3)
 road(west.slice(6),3);road(east,2)
 // 東幹線の二つの車道の間。両縁を断面で合わせ、白い帯の上端はDEMの相対高を補間する。
 // 西の車線に沿う赤い細帯と暗い舗装は、乗降場の既設地形に入る前で切る。
 function islandVerge229(){
  const path=westLanes.slice(0,-1).map(([a,b],i)=>{
   const at=(d,h)=>mix(b,a,-d/gap(a,b),h)
   return [b,at(1.04,0),at(1.04,.135),at(1.32,.135),at(2.66,.112),at(4.19,.112),
    at(i===0?6.2:i<7?9.63:8.61,.112),at(i===0?6.2:i<7?9.63:8.61,-ground)]
  })
  const interval=(rows,colors)=>colors.forEach((k,i)=>strip(rows.map(r=>[r[i],r[i+1]]),k))
  interval(path,[0x666866,0x969490,0xb8b5ad,0x535354,0x92564f,0x4c4c50,0x848580])
  const end=path.at(-1)
  strip(end.slice(2,-1).map(v=>[islandFloor229(v),v]),0x858681)
  // 西角の歩道は交差点の折点と横断歩道の取付へすり付ける。
  const corner=[path[0].at(-2),[1016.2,-503.5,.122],[1022,-511.6,.122],[1021.4,-517.9,.122],returning.at(-1)[1]]
  patch([...corner,[1034.6,-514.6,ground],[1036.7,-509.6,ground],[1036.1,-504,ground],
   path[0][0],...path[0].slice(2,-2)],0x4c4c50)
  strip(corner.map(v=>[islandFloor229(v),v]),0x858681)
  const medianRows=[]
  for(const [i,[a,b]] of [...westLanes,...main.slice(1)].entries()){
   const eastSide=i<=2?0:i<=13?1:i<=14?2:3
   const [p,q]=[east[eastSide][1],east[eastSide+1][1]]
   const dx=a[0]-b[0],dz=a[1]-b[1]
   const f=v=>dx*(v[1]-a[1])-dz*(v[0]-a[0])
   const u=i===0?east[0][1]:i===13?east[2][1]:mix(p,q,f(p)/(f(p)-f(q)))
   if(i===3)medianRows.push([mix(westLanes[2][0],a,.326),east[1][1],3])
   if(i===15)medianRows.push([mix(main[3][0],a,.628),east[3][1],14])
   medianRows.push([a,u,i])
  }
  const rows=medianRows.map(([a,b,i])=>{
   const w=gap(a,b)
   const d=Math.min(.32*w,[.4,2.23,2.05,2.5,2.58,2.56,2.39,2.25,1.18,.84,.65,.6,.57,.5,.46,.52][i])
   const e=Math.min(.32*w,i<10?1.95:1.58)
   const h=[.085,.75,.91,.98,.92,.86,.84,.81,.88,.96,.97,1.02,1.02,1.05,1.08,1.03][i]
   return [b,mix(b,a,e/w),mix(b,a,(e+.11)/w,h),mix(a,b,(d+.11)/w,h),mix(a,b,d/w),a]
  })
  interval(rows,[0x696a6b,0xafada8,0xd8d8d4,0xb1b0ad,0x686969])
  for(const row of [rows[0],rows.at(-1)])strip([[row[1],row[2]],[row[4],row[3]]],0xb7b6b0)
 }
 islandVerge229()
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
 gate[0]=cut(1095,-494.6,1078.3,-478.3)
 road(gate,2)
 // 交差点の実写と51357381。横断歩道を車道に重ねず同一の穴輪郭を共用する。
 function islandPaint229(outline,groups){
  const vector=p=>new T.Vector2(Math.fround(p[0]),-Math.fround(p[1]))
  const contours=groups.map(([k,coords])=>{
   const points=coords.map(([x,z])=>[x,z,ground])
   patch(points,k)
   return points
  })
  const base=positions.length/3
  for(const poly of [outline,...contours])for(const p of poly)vertex(p,asphalt)
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline.map(vector),contours.map(poly=>poly.map(vector)))){
   indices.push(base+a,base+b,base+c)
  }
 }
 function islandBars229(a,b,c,d,n,fill=.5){
  const lerp=(u,v,t)=>u.map((p,i)=>p+(v[i]-p)*t)
  return Array.from({length:n},(_,i)=>{
   const s=i/n,t=(i+fill)/n
   return [paint,[lerp(a,b,s),lerp(a,b,t),lerp(c,d,t),lerp(c,d,s)]]
  })
 }
 const junction229=[...returning.at(-1).slice().reverse(),
  [1053,-523,ground],...inbound.at(-1).slice().reverse(),[1076,-525],
  ...outbound.at(-1).slice().reverse(),[1093.6,-504],[1093,-499],[1094.5,-495],
  ...gate[0],[1077.9,-480.7],[1072.2,-482.4],[1066.6,-482.1],[1061.6,-480.7],
  ...east[0],...west[0],[1036.1,-504],[1036.7,-509.6],[1034.6,-514.6]].map(([x,z,h=ground])=>[x,z,h])
 islandPaint229(junction229,[
  ...islandBars229([1031.4,-518.5],[1036.1,-524.1],[1034.1,-516.2],[1038.8,-521.8],8),
  ...islandBars229([1083.1,-523.2],[1096.58,-509.48],[1080.9,-521],[1094.38,-507.28],21),
  ...islandBars229([1077.3,-484.4],[1090.8,-497.8],[1079.8,-481.9],[1093.3,-495.3],20),
  ...islandBars229([1031.7,-497.6],[1045.3,-484.9],[1034.1,-500.2],[1047.7,-487.5],21),
  ...islandBars229([1046.8,-483.7],[1054.9,-476.9],[1049.2,-486.6],[1057.3,-479.8],12),
  // 高架から見える赤い帯と斜線。塗色が隠れている文字・記号は作らない。
  [0x925b50,[[1061.55,-509.7],[1062.6,-519.3],[1065.1,-519.2],[1063.98,-509.47]]],
  ...islandBars229([1069.5,-512.3],[1079.1,-519.1],[1069.8,-517.4],[1078.9,-522.2],7,.36)
 ])
 // 南高架橋の取付に続く路面。終端は既存 taxi-dawn-road の s=0 の両端。
 const south=sections([[716,361,15],[733,382,9],[749,394,7.6],[762.5,404.1,7.5],[771.4,411.6,7.5],
  [776.2,418.7,7.5],[778,427,7.4],[777.2,435.5,7.4],[773.3,444,7.5],[766.8,450.5,7.5],
  [758.9,454.3,7.5],[750.4,455.5,7.5],[741.6,454.3,7.5],[733.6,450.4,7.5],
  [717.5,437.7,7.5],[706,428,7.2],[686,409,6.9],[669,395.7,6.4],[636,370.6,6.4]])
 south[0]=cut(720.145908,355.277434,711.828169,367.76003,.112)
 road(south,1,0,false,-1,0,true)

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
  [1400,-863,13],[1384,-861,13],[1364,-851.1,12.2],[1338,-845.8,12],[1318,-835,11],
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
 yumemaiFloating229(scene,material,mobile,approach)
 northLamp(scene,light)
}

// 夢舞大橋。島側の取付終点から北東へ s、舞洲向き右へ u、島面からの高さ y。
// 正射で浮函の中心は s≒59.25 / 339.25。手前70mの緩衝桁は既設取付の末端と重なる。
function yumemaiFloating229(scene,material,mobile,join){
 const A=12.906/Math.hypot(12.906,23.716),B=23.716/Math.hypot(12.906,23.716)
 const centre=199.25,end=489.25,sea=-1.15,top=sea+3.2
 const steel=0xe1e2de,side=0xc9cfcd,shade=0x9aa4a5,deep=0x656e72,edge=0x82ad9f
 const alloy=0xbac1bf,rubber=0x363a3e,base=0xb4b6b3
 const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
 const clamp=t=>Math.max(0,Math.min(t,1))
 const spread=s=>clamp((Math.min(s,2*centre-s)-24)/10)
 const ramp=s=>clamp(Math.min(s,2*centre-s)/30)
 const kerb=s=>12.75-1.15*ramp(s),outer=s=>15.99+3.41*spread(s)
 const offset=s=>-.8*clamp(s/24)
 // 5% の緩勾配から中央の縦曲線へ。既設の橋面 Y18.4 は保持する。
 const grade=s=>{
  if(s<0){
   const i=s< -27?3:2
   const t=(s+27*(i-1))/27
   return join.at(-i)[0][2]*(1-t)+join.at(1-i)[0][2]*t
  }
  const a=Math.abs(s-centre)
  return a>=69.25?18.4+.05*(centre-a):24.9+.025*(69.25-a*a/69.25)
 }
 const deck=(s,u,h=0)=>[s,u,grade(s)+h]
 const marks=[0,6,24,30,34,48,60,107,130,...range(130,268.5,18).slice(1),291.5,338.5,364.5,368.5,374.5,398.5,404.25,433,439,447,456,474.25,end]
 const section=(a,b)=>[a,...marks.filter(s=>s>a+.001&&s<b-.001),b]
 function district(name,draw){
  const positions=[],colors=[],levels=[[],[],[],[]],coarse=[]
  let tier=0,step=0
  function part(code,t,make){tier=t;make()}
  function vertex([s,u,h],k){
   const i=positions.length/3
   u+=offset(s)
   positions.push(1379.2+s*A+u*B,h,-911.9-s*B+u*A)
   colors.push(k>>16,k>>8&255,k&255)
   return i
  }
  function sheet(rows,k){
   let prev=-1
   const out=levels[tier],start=positions.length/3
   for(const [a,b] of rows){
    const i=vertex(a,k);vertex(b,k)
    if(prev>=0)out.push(prev,prev+1,i,i,prev+1,i+1)
    prev=i
   }
   // 同じアーチの断面頂点を間引いて遠景専用の索引を作る。二つを同時には描かない。
   if(step){
    for(let k=0;k<rows.length-1;k+=step){
     const i=start+2*k,n=start+2*Math.min(k+step,rows.length-1)
     coarse.push(i,i+1,n,n,i+1,n+1)
    }
   }
  }
  function face(a,b,c,d,k){sheet([[a,b],[d,c]],k)}
  // 断面ごとに角を分け、長手は頂点を共有する。
  function shell(rings,k,lids=false){
   const n=rings[0].length,r0=rings[0],rn=rings.at(-1)
   // 局所 (s,u,y) は左手系。取り回しの向きによらず断面の外へ法線を向ける。
   const x=r0[0],d=r0[1],e=r0[2],v=rn[0]
   const a=d[0]-x[0],b=d[1]-x[1],c=d[2]-x[2],f=e[0]-x[0],g=e[1]-x[1],h=e[2]-x[2]
   const flip=(b*h-c*g)*(v[0]-x[0])+(c*f-a*h)*(v[1]-x[1])+(a*g-b*f)*(v[2]-x[2])>0
   for(let i=0;i<n;i++)sheet(rings.map(r=>flip?[r[(i+1)%n],r[i]]:[r[i],r[(i+1)%n]]),typeof k==='number'?k:k[i])
   if(lids)for(const [r,rev] of [[rings[0],true],[rings.at(-1),false]]){
    if(lids===1&&!rev||lids===2&&rev)continue
    const start=positions.length/3
    for(const p of rev!==flip?r.slice().reverse():r)vertex(p,typeof k==='number'?k:k[0])
    for(let j=2;j<n;j++)levels[tier].push(start,start+j-1,start+j)
   }
  }
  function box(s,u,y,l,w,h,k,lids=true){
   shell([y,y+h].map(v=>[[s-l/2,u-w/2,v],[s-l/2,u+w/2,v],[s+l/2,u+w/2,v],[s+l/2,u-w/2,v]]),k,lids)
  }
  function bar(p,q,w,d,k,lids=false){
   const a=new T.Vector3(...p),b=new T.Vector3(...q)
   const axis=b.clone().sub(a).normalize()
   const r=new T.Vector3().crossVectors(axis,Math.abs(axis.z)>.98?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize()
   const v=new T.Vector3().crossVectors(axis,r)
   shell([a,b].map(t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>t.clone().addScaledVector(r,i*w/2).addScaledVector(v,j*d/2).toArray())),k,lids)
  }
  function along(rows,offsets,k,lids=false){
   shell(rows.map(s=>offsets(s).map(([u,h])=>deck(s,u,h))),k,lids)
  }
  function string(rows,u,h,w,d,k){
   along(rows,s=>[[u(s)-w/2,h],[u(s)+w/2,h],[u(s)+w/2,h+d],[u(s)-w/2,h+d]],k)
  }
  function barrel(s,u,h,profile,axis,k,n=mobile?8:12){
   shell(profile.map(([v,r])=>Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n,x=r*Math.cos(a),z=r*Math.sin(a)
    return axis?[s+x,u+v,h+z]:[s+x,u+z,h+v]
   })),k,true)
  }
  function ribShell(rings){
   step=mobile?2:3
   shell(rings,[steel,steel,steel,side,side,side,steel,steel],true)
   step=0
  }
  draw({part,sheet,face,shell,box,bar,along,string,barrel,ribShell})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  const skip=coarse.length
  g.setIndex(coarse.concat(...levels))
  g.computeVertexNormals()
  const normal=g.attributes.normal.array,packed=new Int8Array(normal.length)
  for(let i=0;i<normal.length;i++)packed[i]=Math.round(normal[i]*127)
  g.setAttribute('normal',new T.BufferAttribute(packed,3,true))
  g.computeBoundingBox()
  const mesh=new T.Mesh(g,material),eye=new T.Vector3(),bounds=g.boundingBox
  const sizes=levels.map(a=>a.length)
  for(let i=1;i<sizes.length;i++)sizes[i]+=sizes[i-1]
  g.setDrawRange(skip,sizes[3])
  mesh.name='夢舞大橋229・'+name
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
   eye.setFromMatrixPosition(camera.matrixWorld)
   const d=bounds.distanceToPoint(eye)/camera.zoom
   const level=d<(mobile?32:49)?3:d<(mobile?111:185)?2:d<(mobile?397:685)?1:0
   if(level)g.setDrawRange(skip,sizes[level])
   else g.setDrawRange(0,skip+sizes[0])
  }
  scene.add(mesh)
  for(const a of levels)a.length=0
  positions.length=colors.length=coarse.length=0
 }
 district('橋面と補剛桁',({part,sheet,face,along,string,bar,box})=>{
  const seams=[404.25,474.25]
  const split=[0,404.08,404.42,474.08,474.42,end]
  // 既設の取付と同じ断面。車道内の標示は面を分け、舗装を二重にしない。
  function lane(left,right,k,dash=false){
   const breaks=split.slice(),short=dash===2
   // 51357381 で夢洲向きの3本に共通した明部。読めない文字や矢印は入れない。
   if(short)for(const a of [.50,2.50,4.50,6.50,8.50,10.50,12.50,14.50,16.50,18.50,20.50,22.50,25,26.50,29,30.50,33,35,37,39,41,43,45,47,49]){
    breaks.push(a-.43,a+.43)
   }
   else if(dash)for(let s=4;s<end-.1;s+=5)if(seams.every(x=>Math.abs(s-x)>.32))breaks.push(s)
   breaks.sort((a,b)=>a-b)
   for(let i=1;i<breaks.length;i++){
    const a=breaks[i-1],b=breaks[i],c=(a+b)*.5
    const col=seams.some(x=>Math.abs(c-x)<.17)?0x808582:short?(!(i%2)&&c<50?k:asphalt):dash&&Math.floor((c+1)/5)%2?asphalt:k
    sheet(section(a,b).map(s=>[deck(s,left(s)),deck(s,right(s))]),col)
   }
  }
  part('道',0,()=>{
   for(const sign of [-1,1]){
    const pos=(t,a=0)=>s=>sign*(t*kerb(s)+a)
    const half=(l,r,k,dash)=>sign>0?lane(l,r,k,dash):lane(r,l,k,dash)
    if(sign>0){
     half(pos(0,.625),pos(0,1.13),paint,2)
     half(pos(0,1.13),pos(1/3,-.364),asphalt)
     half(pos(1/3,-.364),pos(1/3,-.076),paint,2)
    }else half(pos(0,.625),pos(1/3,-.076),asphalt)
    half(pos(1/3,-.076),pos(1/3,.076),paint,true)
    if(sign>0){
     half(pos(1/3,.076),pos(1/3,.364),paint,2)
     half(pos(1/3,.364),pos(2/3,-.364),asphalt)
     half(pos(2/3,-.364),pos(2/3,-.076),paint,2)
    }else half(pos(1/3,.076),pos(2/3,-.076),asphalt)
    half(pos(2/3,-.076),pos(2/3,.076),paint,true)
    if(sign>0){
     half(pos(2/3,.076),pos(2/3,.364),paint,2)
     half(pos(2/3,.364),pos(1,-.68),asphalt)
    }else half(pos(2/3,.076),pos(1,-.68),asphalt)
    half(pos(1,-.68),pos(1,-.52),paint)
    half(pos(1,-.52),pos(1),stone)
    const h=s=>.27+.56*(1-clamp(s/6))
    along(marks,s=>[[pos(1,-.52)(s),0],[pos(1,-.36)(s),h(s)],[pos(1)(s),h(s)],[pos(1)(s),.14]],[0xb8b8b5,0xd7d6ce,0xb8b8b5,shade])
    sheet(marks.map(s=>{
     const a=deck(s,sign*kerb(s),.14),b=deck(s,sign*outer(s),.14)
     return sign<0?[b,a]:[a,b]
    }),0x697f74)
   }
   along(marks,()=>[[-.625,0],[-.625,.47],[.625,.47],[.625,0]],[0x92918e,stone,0x92918e,shade])
  })
  part('主構帯',0,()=>{
   // 支柱と歩道の間の淡い帯。底面を緑の舗装と重ねない。
   for(const j of [-1,1]){
    const rows=section(36.5,362)
    const pts=s=>[deck(s,11.62*j,.138),deck(s,11.68*j,.282),deck(s,14.85*j,.282),deck(s,14.97*j,.138)]
    for(let i=0;i<3;i++)sheet(rows.map(s=>{
     const p=pts(s)
     return j>0?[p[i],p[i+1]]:[p[i+1],p[i]]
    }),i===1?side:shade)
    for(const s of [36.5,362])face(...pts(s),side)
   }
  })
  part('桁',0,()=>{
   const under=s=>s<24?1.82+.305*s/24:s<374.5?2.125:2.125+.39*clamp((s-374.5)/30)
   for(const j of [-1,1]){
    // 歩道下の張出しと、補剛桁の傾いた縁。
    const skin=(rows,k)=>sheet(j<0?rows.map(([a,b])=>[b,a]):rows,k)
    const edgeRows=marks.map(s=>[deck(s,j*outer(s),.14),deck(s,j*outer(s),-.39)])
    skin(edgeRows,edge)
    skin(marks.map(s=>[deck(s,j*outer(s),-.39),deck(s,j*(outer(s)-.59),-.68)]),0x87a399)
    skin(marks.map(s=>[deck(s,j*(outer(s)-.59),-.68),deck(s,j*(kerb(s)-.15),-.68)]),shade)
    skin(marks.map(s=>[deck(s,j*(kerb(s)-.15),-.68),deck(s,j*(kerb(s)-.8),-under(s))]),0x99a5a2)
   }
   sheet(marks.map(s=>[deck(s,kerb(s)-.8,-under(s)),deck(s,.8-kerb(s),-under(s))]),0x858f91)
   const y=grade(end)
   face([end,-12.75,y],[end,12.75,y],[end,11.95,y-2.515],[end,-11.95,y-2.515],shade)
   for(const j of [-1,1])face(deck(end,kerb(end)*j,.14),deck(end,outer(end)*j,.14),deck(end,(outer(end)-.59)*j,-.68),deck(end,(kerb(end)-.15)*j,-.68),shade)
  })
  part('下面',1,()=>{
   for(const j of [-1,1]){
    for(const u of [2.75,8.25]){
     string([-52,-27,0],()=>j*u,-2.15,.48,.13,deep)
     string([-52,-27,0],()=>j*u,-2.03,.19,.48,shade)
     string([404.25,474.25,end],()=>j*u,-2.83,.72,.15,side)
     string([404.25,474.25,end],()=>j*u,-2.71,.22,.42,shade)
    }
    for(const s of range(36,362.5,36)){
     const h=grade(s)
     bar([s,j*(kerb(s)-.52),h-1.97],[s,j*(outer(s)-.72),h-.68],.29,.32,side)
    }
   }
   for(const s of [404.25,421.5,439,456,474.25])box(s,0,grade(s)-2.85,.43,21.7,.36,shade)
  })
 })
 district('二重アーチと上横構',({part,bar,box,shell,ribShell})=>{
  // 建設時の一般図のライズと、会期中の舞洲側の写真を照合。主構間隔26.4m。
  const crown=top+54
  const upper=t=>crown-37.6*(t/162)**2
  const lower=t=>{
   const a=clamp((t-26)/26)
   return upper(t)+(crown-52.6*(t/140)**2-upper(t))*a*a*(3-2*a)
  }
  const flank=t=>top+1.9+12.28*(1-(1-(t-140)/51)**1.52)
  const width=13.2
  for(const j of [-1,1]){
   const u=width*j
   function rib(list,height,w,h){
    const rings=list.map(t=>{
     const s=centre+t,y=height(Math.abs(t)),a=w/2,b=h/2,r=.22
     return [[-a+r,b],[a-r,b],[a,b-r],[a,-b+r],[a-r,-b],[-a+r,-b],[-a,-b+r],[-a,b-r]].map(([x,z])=>[s,u+x,y+z])
    })
    ribShell(rings)
   }
   part('外弧',1,()=>rib(range(-162,162,mobile?48:72),upper,2.9,3.04))
   for(const e of [-1,1]){
    part('内弧',1,()=>{
     rib(range(26,140,mobile?20:30).map(t=>e*t),lower,2.82,2.90)
     rib(range(140,191,mobile?10:15).map(t=>e*t),flank,2.74,2.87)
    })
    part('脚元',0,()=>{
     const foot=centre+140*e
     box(foot,u,top,8.2,4.64,1.2,side)
     box(foot,u,top+1.2,6.68,3.74,1.02,steel)
    })
    // 23.5m前後の垂直材。二つのリブの間だけに残る区間も開ける。
    part('縦材',0,()=>{
     for(const t of e<0?[0,23.5,47,70.5,94,117.5,140,161]:[23.5,47,70.5,94,117.5,140,161]){
      const s=centre+e*t,y=grade(s),w=t>=140?3.6:1.65
      const bottom=t===161?flank(t+.001):t>=117?lower(t):y-.74
      const high=t===161?y-.12:upper(t)
      box(s,u,bottom,w,t>=140?2.7:1.84,high-bottom,steel,false)
     }
    })
    part('脚',0,()=>{
     // 浮函の内外の短柱。主構から見下ろした各柱の下に幅広い足元を残す。
     for(const t of [117.5,161]){
      const s=centre+e*t,h=t>140?flank(t):lower(t)
      box(s,u,top,4.35,4.38,1.08,side)
      box(s,u,top+1.08,2.68,2.7,h-top-1.08,steel,false)
     }
    })
    part('節',1,()=>{
     for(const t of e<0?[0,23.5,47,70.5,94,117.5]:[23.5,47,70.5,94,117.5]){
      const s=centre+e*t,y=grade(s)
      box(s,u,y-.6,2.6,2.49,1.21,side)
      for(const sign of [-1,1]){
       bar([s+sign*.69,u,upper(t)-2.5],[s+sign*2.08,u,upper(t+sign*e*2.08)-.82],1.81,.71,steel)
      }
     }
    })
   }
  }
  const node=i=>centre+i*11.75
  const chord=(i,u)=>[node(i),u,upper(i*11.75)-.57]
  part('上横梁',0,()=>{
   for(let i=-10;i<=10;i++){
    const y=chord(i,0)[2]
    const m=i%2===0?1.1:.72
    const ring=(u,d)=>[[node(i)-m/2,u,y+d],[node(i)+m/2,u,y+d],[node(i)+m/2,u,y-.4],[node(i)-m/2,u,y-.4]]
    shell([ring(-12.2,1.01),ring(-8.48,.43),ring(8.48,.43),ring(12.2,1.01)],steel)
   }
  })
  part('上斜材',0,()=>{
   for(let i=-10;i<=10;i++)if(i){
    const next=i-Math.sign(i)
    for(const j of [-1,1])bar(chord(i,j*12.13),chord(next,0),.59,.76,side)
   }
  })
  part('連結板',2,()=>{
   for(let i=-10;i<=10;i++){
    const [s,,y]=chord(i,0)
    for(const u of [-11.62,11.62])box(s,u,y-.46,1.62,.56,1.35,side)
    if(Math.abs(i)<10)box(s,0,y-.45,1.33,1.38,.91,side)
   }
  })
 })
 for(const e of [-1,1]){
  const p=centre+e*140,r=centre+e*191
  district(e<0?'夢洲側の浮函と係留部':'舞洲側の浮函と係留部',({part,bar,barrel,shell,box,face})=>{
   // 58×58×8m、平均喫水4.8m。上下の濃淡を分けた隅丸の鋼製浮函。
   const corner=(h,half,c)=>Array.from({length:4},(_,i)=>range(i*Math.PI/2,(i+1)*Math.PI/2,mobile?4:6).map(a=>
    [p+([1,-1,-1,1][i])*(half-c)+Math.cos(a)*c,([1,1,-1,-1][i])*(half-c)+Math.sin(a)*c,h])).flat()
   part('浮函',0,()=>{
    shell([corner(top-8,28.47,10),corner(sea+.18,29,10.53)],0x424849,1)
    shell([corner(sea+.18,29,10.53),corner(top-.19,29,10.53),corner(top,28.82,10.35)],0xd5d7d2,2)
   })
   part('浮函縁',1,()=>{
    // 外周写真にある縦の継ぎと黒い縁。防舷材は端部の反力壁側に別途設ける。
    for(const j of [-1,1]){
     for(const q of [-15,-10,-5,0,5,10,15]){
      box(p+q,j*29,sea+.32,.15,.19,2.61,shade,false)
      box(p+j*29,q,sea+.32,.19,.15,2.61,shade,false)
     }
    }
   })
   part('受梁',0,()=>{
    const wide=e>0
    box(r,0,-6.5,wide?12.6:10.8,wide?28.5:25.1,8.55,0x929595)
    box(r,0,top,wide?16.9:13.55,wide?51.7:46.05,3.68,base)
    box(r,0,top+3.68,wide?13.1:11.46,34.2,2.69,side)
    box(r,0,grade(r)-7.87,10.45,33.2,5.61,side)
    box(r,0,grade(r)-2.26,11.1,31.6,.52,shade)
   })
   for(const j of [-1,1]){
    const w=j>0?6.4:4,foot=top+3.68
    part('反力壁',0,()=>{
     const inU=19.1*j,outU=(19.1+w)*j
     const ring=(h,du)=>[[r-5.43,inU,h],[r-5.43,outU-du*j,h],[r+5.43,outU-du*j,h],[r+5.43,inU,h]]
     shell([ring(foot,0),ring(foot+8.2,0),ring(foot+17.25,w*.35)],side,true)
     // 倒伏用の横軸と両端の耳
     for(const a of [-1,1]){
      box(r+a*5.4,j*20.6,foot,1.61,4,3.46,steel)
      bar([r+a*4.94,j*20.6,foot+2.19],[r+a*6.37,j*20.6,foot+2.19],1.27,1.27,shade,true)
     }
    })
    part('防舷',1,()=>{
     // SUC2500H。片面6基。先端の受圧板と基部を別断面にする。
     for(const t of [-3.26,0,3.26])for(const dy of [-5.96,-2.86]){
      const h=grade(r)+dy
      barrel(r+t,16.6*j,h,[[0,1.475],[.23*j,1.475],[.5*j,1.01],[1.93*j,1.01],[2.23*j,1.475],[2.5*j,1.475]],true,rubber)
     }
     box(r,16.54*j,grade(r)-7.68,10.34,.18,7.28,shade)
    })
    part('係留金物',2,()=>{
     for(const a of [-1,1]){
      const s=r+a*5.91
      bar([s,17.05*j,foot+.2],[s,19.8*j,foot+6.42],.46,.46,alloy)
      bar([s,17.05*j,foot+.2],[s,18.71*j,foot+4],.78,.78,deep)
     }
     for(const h of [.49,1.02])bar([r-5.71,j*17.69,foot+h],[r+5.71,j*17.69,foot+h],.073,.074,alloy)
     for(const s of range(r-5.71,r+5.71,6))box(s,j*17.69,foot,.084,.084,1.02,alloy,false)
    })
   }
   if(e>0)part('旋回側',1,()=>{
    // 橋脚中心の受台。通常時は支持面の上に隙間を残す。
    barrel(r,0,top+6.37,[[0,3.3],[.56,3.3],[.56,2.65],[1.19,2.65]],false,shade)
    barrel(r,0,grade(r)-9,[[0,1.92],[1.26,1.92]],false,deep)
   })
  })
 }
 district('緩衝桁の支持と舞洲の取付',({part,box,bar,barrel,along,string})=>{
  // 海上の反力壁に載せず、岸側にあるジャッキ架構と取付橋側の支承を分ける。
  for(const s of [-22,422]){
   const y=grade(s),level=y-(s<0?2.15:2.83)
   part('昇降架構',0,()=>{
    for(const j of [-1,1]){
     const u=5.5*j
     box(s,u,-2.38,5.83,7.2,6.34,base)
     box(s,u,3.96,4.59,6.75,1.84,side)
     box(s,u,5.8,5.44,7.5,.79,side)
     box(s,u,level-1.08,3.53,7.45,.73,shade)
     box(s,u,level-.35,2.57,6.84,.35,deep)
     for(const d of [-1,1]){
      const v=u+2.22*d
      barrel(s,v,6.59,[[0,.71],[1.16,.71],[1.16,.52],[level-7.67,.52]],false,side,8)
     }
    }
   })
   part('昇降細部',2,()=>{
    for(const j of [-1,1])for(const h of [4.07,5.36,6.65]){
     box(s,j*5.5,h,5.61,7.83,.115,alloy,false)
    }
   })
  }
  const s=473.55,h=grade(s)-2.83
  part('支承',0,()=>{
   for(const u of [-7.54,7.54]){
    box(s,u,-1.9,2.52,3.62,h-.36,base)
    box(s,u,h-.61,1.9,2.4,.24,side)
    box(s,u,h-.37,1.58,1.77,.37,deep)
   }
   box(s,0,h-2.26,2.86,25.04,1.65,side)
   box(s,0,h,2.12,21.41,.36,shade)
  })
  // 舞洲の分岐は実測 s≒489m から先。最初の陸側支点を越え、歩道が分かれる直前で止める。
 })
 for(let i=0;i<4;i++){
  const l=[0,130,255,374.5][i],r=[130,255,374.5,end][i]
  district('高欄と灯具'+(i+1),({part,sheet,box,bar,string,barrel})=>{
   const rows=section(l,r)
   for(const j of [-1,1]){
    const path=s=>j*(outer(s)-.09)
    const roadEdge=s=>j*(kerb(s)-.22)
    part('笠木',1,()=>{
     string(rows,path,1.16,.125,.114,alloy)
     string(rows,roadEdge,.92,.175,.131,shade)
    })
    part('横桟',2,()=>{
     string(rows,path,.51,.074,.071,alloy)
     string(rows,path,.29,.065,.067,side)
     string(rows,roadEdge,.548,.125,.114,shade)
    })
    const list=range(l,r,Math.round((r-l)/2.05))
    for(const tier of [1,2])part('主柱',tier,()=>{
     for(let i=1;i<list.length;i++){
      if((i%4===0||i===list.length-1)!==(tier===1))continue
      const s=list[i]
      const h=grade(s)
      box(s,path(s),h+.14,.096,.091,1.024,alloy,false)
      box(s,roadEdge(s),h+.27,.127,.126,.661,shade,false)
     }
    })
    part('足',3,()=>{
     for(const s of list.slice(1)){
      box(s,path(s),grade(s)+.14,.214,.178,.074,shade)
      box(s,roadEdge(s),grade(s)+.27,.247,.214,.091,deep)
     }
    })
    part('縦桟',3,()=>{
     for(let k=1;k<list.length;k++){
      const a=list[k-1],b=list[k]
      for(let q=1;q<12;q++){
       const s=a+(b-a)*q/12
       sheet([s-.014,s+.014].map(t=>[deck(t,path(t),.35),deck(t,path(t),1.164)]),alloy)
      }
     }
    })
    // 柱付きの灯具と、アーチ外の独立した道路灯。夜間の光源は増やさない。
    const head=(s,u,y)=>{
     bar([s,u,y],[s,u-j*1.14,y+.25],.135,.13,shade)
     box(s,u-j*1.23,y+.16,.46,.95,.15,alloy)
     box(s,u-j*1.23,y+.135,.354,.76,.025,0xebe9dd,1)
    }
    part('柱付灯',1,()=>{
     for(let a=-5;a<=5;a++){
      const s=centre+a*23.5
      if(s>=l&&s<r)head(s,j*12.39,grade(s)+8.58)
     }
    })
    part('道路灯',1,()=>{
     for(const s of [23,57,341.5,375.5,409.5,443.5,477.5])if(s>=l&&s<r){
      const u=roadEdge(s),y=grade(s)
      barrel(s,u,y,[[.28,.18],[.98,.18],[1.13,.118],[9.21,.081]],false,alloy,6)
      head(s,u,y+9.16)
     }
    })
   }
  })
 }
}
