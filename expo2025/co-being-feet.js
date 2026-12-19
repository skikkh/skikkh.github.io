// X01 森側で地面が見えていた柱脚。築山と既設の台座はそのまま残す。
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
 [31.4002,-38.5567],
 // 断面を確認した分。樹木候補と重なっていた７本も柱の外径で通行を判定する。
 [17.0278,-34.4552],
 [20.9317,-48.0839],
 [20.9715,-42.4833],
 [24.9998,-38.5118],
 [25.028,-34.5111],
 [33.0285,-34.5681],
 [33.057,-30.5675]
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
 const mat=base.material
 const key='vec3 n=normalize(cross(dFdx(P),dFdy(P)));'
 if(!mat?.fragmentShader?.includes(key)||mat.fragmentShader.includes('forestRadius'))return
 // 地際を検算した20本だけ、各実測中心を使う。
 const checks=feet.map(([x,z])=>`if(abs(P.x-${x})<.14&&abs(P.z-(${z}))<.14)forestRadius=P.xz-vec2(${x},${z});`).join('\n')
 mat.fragmentShader=mat.fragmentShader.replace(key,key+`
  if(P.x>4.9&&P.x<33.3&&P.z< -10.2&&P.z> -48.3&&P.y<7.77&&abs(n.y)<.01){
   vec2 forestRadius=vec2(0.);
   ${checks}
   float distanceToAxis=length(forestRadius);
   if(distanceToAxis>.130&&distanceToAxis<.137&&abs(dot(n.xz,forestRadius))>.126){
    n=vec3(forestRadius.x,0.,forestRadius.y)*sign(dot(n.xz,forestRadius))/distanceToAxis;
   }
  }`)
 mat.needsUpdate=true
}

// 歩行時に森の支柱を横切るのを防ぐ。柱の間はそのまま通行可能。
export function coBeingFeetBlocked(x,z){
 if(x<4||x>34||z< -49||z> -9)return false
 for(const [a,b]of feet)if((x-a)**2+(z-b)**2<.375**2)return true
 return false
}
