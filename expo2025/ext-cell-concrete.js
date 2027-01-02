// いのちめぐる冒険（68群、X06）の箱形の外壁。協会の360度実写 Shinpo-09・27・29（862-3、880-2、882-0）では、日陰でも淡い灰色のコンクリート。
// 元の画像は暗く、日陰で紺色に見えていた。中間の灰色だけを持ち上げ、窓と白い枠の色は残す。
const read='if(mapped)base=texture2D(tex,U).rgb;'
const lift=read+`
    if(mapped){
      float cellTone=dot(base,vec3(.3,.5,.2));
      float cellGrey=1.-smoothstep(.10,.22,max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)));
      float cellMid=smoothstep(.13,.24,cellTone)*(1.-smoothstep(.56,.80,cellTone))*cellGrey;
      base=mix(base,vec3(.99,1.,1.)*(.50+.60*cellTone),cellMid*.88);
    }`
export function cellConcrete(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('cellTone'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,68)
   // 北側の積層セルは、投光を足した独自の描き方を引き継ぐ。
   mat.vertexShader=old.vertexShader;mat.fragmentShader=old.fragmentShader.replace(read,lift)
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===68)m.traverse(visit)
}

// 敷地の床は、まわりの灰色の舗装とは別の、赤みのある薄茶色のコンクリート（881-0、882-0・2）。範囲は大阪市の2025年の空中写真（1画素約0.4m）から。
const plot=[[-94.6,61.4],[-60.2,69.6],[-55.7,72.2],[-55.9,102.2],[-96.5,102],[-103,97]]
export function cellPlot(plaza){
 const tag='float lambert=sat(dot(n,sun));',source=plaza.fragmentShader
 if(source.includes('float cellFloor=')||!source.includes(tag)||!source.includes('vec2 soilWidth='))return
 const f=v=>v.toFixed(5)
 const edge=plot.map(([x,z],i)=>{
  const [a,b]=plot[(i+1)%plot.length],l=Math.hypot(a-x,b-z),u=(z-b)/l,v=(a-x)/l
  return `dot(P.xz,vec2(${f(u)},${f(v)}))-(${f(u*x+v*z)})`
 }).reduce((a,b)=>`min(${a},${b})`)
 plaza.fragmentShader=source.replace(tag,`
    if(P.x> -104.&&P.x< -55.&&P.z>61.&&P.z<103.&&abs(P.y)<.03){
      float cellWidth=clamp(.54*length(soilWidth),.018,.21),cellIn=${edge};
      float cellFloor=smoothstep(-cellWidth,cellWidth,cellIn);
      float cellStain=.6*textureLod(grass,P.xz*.043,3.).g+.4*textureLod(grass,P.zx*.17+.21,2.).g-.379;
      vec3 cellClay=vec3(.600,.552,.515)*(1.+.12*(sampleGrit.r-.466)+.30*cellStain);
      // 敷地の縁に沿う細い排水の溝。
      cellClay*=1.-.38*(smoothstep(.0,.03+cellWidth,cellIn-.10)-smoothstep(.0,.03+cellWidth,cellIn-.34));
      base=mix(base,cellClay,cellFloor);
      vitrified*=1.-cellFloor;
    }
    `+tag)
 plaza.needsUpdate=true
}
