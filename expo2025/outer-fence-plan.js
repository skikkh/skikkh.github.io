// 東→西の9月の通行時。距離は二連カルバートから、右縁から内側を＋、左縁から内側を−（m）。
// 両端に既設のコーンを含む。写真で見える列と測線の折点で範囲を限定。点ごとの間隔は近似。
// 交差点、植穴、車両の乗降・歩行者横断部の未確認箇所へ延ばさない。
const dual=(name,ds,right,left)=>[right,left].map((qs,i)=>[name+(i?'左':'右'),ds.map((d,j)=>[d,qs[j]])])
export const extensions=[
 // 9月3日写真16、9月映像456・463・487秒。擁壁の終わりで左は白線から離れる。
 ...dual('東擁壁',[24,26,28,30,32,34,36,38,40,42,44,46,48,49.5,51],
  [.94,.94,.94,.94,.94,.94,.94,.94,.95,.95,.95,.96,.96,.96,.96],
  [-.69,-.69,-.69,-.69,-.69,-.73,-.81,-.91,-1.04,-1.14,-1.23,-1.32,-1.38,-1.4,-1.41]),
 // 487〜535秒。6月625秒の白線横とは区別。
 ...dual('構内バス道路',[71,73,75,77,79,81,83,85,87,89,91],
  [.96,.96,.96,.96,.96,.96,.96,.96,.96,.96,.96],
  [-1.41,-1.41,-1.41,-1.41,-1.41,-1.41,-1.41,-1.41,-1.41,-1.41,-1.41]),
 // 写真17の交差点手前。先の植栽の外側へはつながない。
 ...dual('駅裏交差点手前',[149,151,153,155,157,159,161,163,165],
  [1.05,1.05,1.05,1.05,1.05,1.05,1.05,1.05,1.05],
  [-.62,-.62,-.62,-.62,-.62,-.62,-.62,-.62,-.62]),
 // 写真18、623〜656秒。左は構内の自転車置場が背後に来る側。
 ...dual('矩形舗装の曲線',[233,235,237,239,241,243,245,247,249,251],
  [2.22,2.22,2.22,2.22,2.22,2.22,2.22,2.22,2.22,2.22],
  [-.71,-.75,-.79,-.84,-.90,-.94,-.99,-1.02,-1.05,-1.08]),
 // 1230・1250・1286秒。黒い舗装への切替。右側は三段柵が道路に寄った後から。
 ['北舗装端左',[[902,-.36],[904,-.36],[906,-.36],[908,-.37],[910,-.38],[912,-.39],
  [914,-.40],[916,-.41],[918,-.42],[920,-.43],[922,-.44],[924,-.45],[926,-.46],
  [928,-.46],[930,-.47],[932,-.47],[934,-.48],[936,-.48]]],
 ['北舗装端右',[[926,1.76],[928,1.52],[930,1.28],[932,1.04],[934,.91],[936,.91]]],
 ...dual('暗色の歩道',[956,958,960,962,964,966,968,970,972,974],
  [.91,.91,.91,.91,.91,.91,.91,.91,.91,.91],
  [-.48,-.48,-.48,-.48,-.48,-.48,-.48,-.48,-.48,-.48]),
 // 1430・1440・1470秒。黄色い柵の末尾と黒い網。taxi-access.js の列より手前で止める。
 ['西の金網始端左',[[1132,-.48],[1134,-.48],[1136,-.48],[1138,-.46],[1140,-.22]]],
 ['西の金網終端左',[[1158,-.22],[1160,-.22],[1162,-.22],[1164,-.22],[1166,-.22],[1168,-.22]]]
]
// コーンの総数を増やすのは中間と新たな端だけ。既設の端は同じ配列に一度だけ入れる。
// 二つの列がつながる場合は後ろの同じ側だけを取り出し、反対側は元の区画に残す。
export function openChains(groups){
 const rows=groups.map(([name,ds,offsets])=>[name,offsets.map(q=>ds.map(d=>[d,q]))])
 const chains=rows.flatMap(([,list])=>list)
 const same=([d,q],[D,Q])=>d===D&&q===Q
 for(const [,line]of extensions){
   const before=chains.find(q=>q.length&&same(q.at(-1),line[0]))
   const after=chains.find(q=>q.length&&same(q[0],line.at(-1)))
   if(before){
     before.push(...line.slice(1))
     if(after){before.push(...after.slice(1));after.length=0}
   }else if(after)after.unshift(...line.slice(0,-1))
 }
 return rows.map(([name,list])=>[name,list.filter(row=>row.length)]).filter(row=>row[1].length)
}

// 赤白の規制列だけを対象にする。遠方では上端を含む白三帯を残し、スリットと丸断面を簡略化。
// 各区画で同じ遠景形状を共有し、配置行列、点列、見える範囲と停止位置は替えない。
export function outerDetail(T,box,compact=false){
 const positions=[],colors=[],sides=8
 function push(i,h,white){
   const a=2*Math.PI*i/sides,r=.159-.207*h
   positions.push(r*Math.cos(a),h,r*Math.sin(a))
   colors.push(...(white?[1,1,1]:[1,.269,.122]))
 }
 for(const [lo,hi,white] of [[.037,.326,0],[.326,.424,1],[.424,.504,0],[.504,.597,1],[.597,.67,0],[.67,.703,1]])
  for(let i=0;i<sides;i++){
   push(i,lo,white);push(i,hi,white);push(i+1,hi,white)
   push(i,lo,white);push(i+1,hi,white);push(i+1,lo,white)
  }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.computeVertexNormals()
 const range=compact?34:52
 return plot=>{
   const caps=plot.children.find(m=>m.name==='反射コーン')
   const links=plot.children.find(m=>m.name==='鋼管・手摺')
   if(!caps||!links)return
   const cones=caps.geometry,pipes=links.geometry
   let high=true
   plot.userData.fenceDetail=r=>{
     const now=r<range+(high?6:0)
     if(now===high)return
     high=now
     caps.geometry=now?cones:shape
     links.geometry=now?pipes:box
   }
 }
}
