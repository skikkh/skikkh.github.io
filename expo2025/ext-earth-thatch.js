// EARTH MART（66群、X07）の茅の屋根と、奥の棟の壁。協会の360度実写 Shinpo-27・29（880-1、882-2）では、
// 茅は灰色がかった茶色、奥の棟の壁は暗い灰茶色。大阪市の2025年の空中写真でも、茅は舗装と同じほどの明るさの灰茶色。
// 元の画像は茅が明るいクリーム色、壁が薄茶色だった。隣のDialogue Theaterには触れない。
const read='if(mapped)base=texture2D(tex,U).rgb;'
const tone=read+`
    if(mapped&&P.x> -92.&&(P.z>26.||P.x< -60.-.22*(P.z+15.))){
      float thatchTone=dot(base,vec3(.3,.5,.2)),thatchWarm=base.r-base.b;
      float thatch=smoothstep(.70,.76,thatchTone)*smoothstep(.06,.11,thatchWarm);
      float boards=smoothstep(.40,.48,thatchTone)*(1.-smoothstep(.70,.76,thatchTone))*smoothstep(.03,.06,thatchWarm);
      base=mix(base,vec3(.37,.392,.438)*(.36+.76*thatchTone)*(.80+.43*sampleGrit.r),thatch);
      base=mix(base,base*vec3(.40,.38,.37),boards);
    }`
export function earthThatch(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('thatchTone'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,66)
   mat.vertexShader=old.vertexShader;mat.fragmentShader=old.fragmentShader.replace(read,tone)
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===66)m.traverse(visit)
}
