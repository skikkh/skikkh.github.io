// X01 森側で地面が見えていた柱脚。築山、既設の台座、重なる樹木には手を加えない。
const feet=[
 [5.1685,-14.3691],
 [9.0838,-26.3979],
 [9.1969,-10.3975],
 [13.0275,-34.4266],
 [13.1122,-22.4258],
 [13.1691,-14.4255],
 [17.0843,-26.4544],
 [17.1409,-18.4542],
 [25.0564,-30.5115],
 [25.0849,-26.5109],
 [25.1411,-18.5107],
 [29.0564,-30.539],
 [31.4002,-38.5567]
]
export function coBeingFeet(meshes){
 const base=meshes.find(m=>m.userData.label==='3-49-0')
 const pos=base?.geometry.attributes.position
 if(!pos||pos.count!==818243)return
 // 元の十六角形と下面を保ち、地面の少し下まで延ばす。各断面はUV境界込みで36頂点。
 const points=feet.map(()=>[]),p=pos.array
 for(let j=1;j<p.length;j+=3){
  if(p[j]<.074||p[j]>.0765)continue
  for(let i=0;i<feet.length;i++){
   const a=p[j-1]-feet[i][0],b=p[j+1]-feet[i][1],r=a*a+b*b
   if(r>.133*.133&&r<.137*.137){points[i].push(j);break}
  }
 }
 if(points.some(v=>v.length!==36))return
 for(const ids of points)for(const j of ids)p[j]=-.009-base.position.y
 pos.needsUpdate=true
}

// 歩行時に森の支柱を横切るのを防ぐ。柱の間はそのまま通行可能。
export function coBeingFeetBlocked(x,z){
 if(x<4||x>34||z< -49||z> -9)return false
 for(const [a,b]of feet)if((x-a)**2+(z-b)**2<.375**2)return true
 return false
}
