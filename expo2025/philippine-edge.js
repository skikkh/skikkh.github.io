// 台帳020。入口の左右と上部の編み材のみ。印刷・鋼材・既設の脚を透過させない。
import * as T from './lib/three.module.min.js'
export function philippineEdge(meshes,light){
 const name='P09 入口の編み材'
 const original=meshes.find(o=>o.userData.label==='3-14-0')
 if(!original||meshes.some(o=>o.name===name))return
 const base=original.geometry,I=base.index.array,{position:p,uv}=base.attributes
 if(I.length!==161334*3)return
 // 地上側の4枚の別材を含めず、曲面の裏までつながる470組をもとのまま分離。
 const ok=new Uint8Array(p.count)
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i)
  if(u>.679&&u<.704&&v>.227&&v<.253&&
   (p.getX(i)-202.49118)*.977657256-(p.getZ(i)+55.851433)*.210205354>1.06)ok[i]=1
 }
 const print=new I.constructor(56213*3),rest=new I.constructor(I.length-print.length)
 let a=0,b=0
 for(let j=0;j<I.length;j+=3){
  const l=I[j],m=I[j+1],r=I[j+2]
  if(ok[l]&&ok[m]&&ok[r]){
   if(l===m||m===r||l===r)return
   print[a++]=l;print[a++]=m;print[a++]=r
  }else{rest[b++]=l;rest[b++]=m;rest[b++]=r}
 }
 if(a!==print.length||b!==rest.length)return
 const g=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(base.attributes))g.setAttribute(key,attr)
 g.setIndex(new T.BufferAttribute(print,1))
 const mat=light.material(0,original.material.uniforms.tex.value,undefined,false,true,14)
 // 糸を反復する代わりに曲面ごとに透過を平均化。既存の表裏、重なる場所で濃度が変わる。
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
 mat.blending=T.CustomBlending
 mat.blendSrc=T.ConstantAlphaFactor;mat.blendDst=T.OneMinusConstantAlphaFactor
 mat.blendSrcAlpha=T.OneFactor;mat.blendDstAlpha=T.ZeroFactor
 // 斜視では繊維の重なる距離が長くなる。正面透過率は従来の68%。
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(mat.fragmentShader.includes(end)){
  mat.fragmentShader=mat.fragmentShader.replace(end,`
   float path09=1./max(.42,abs(dot(n,view)));
   // 見上げ写真の縦横の束。既存の各曲面のUVをたどり、遠方で平均透過率へ戻す。
   vec2 weave09=(U-vec2(.68047,.22848))*vec2(2780.,3080.);
   vec2 size09=max(vec2(.0001),fwidth(weave09));
   vec2 phase09=abs(fract(weave09)-.5);
   vec2 band09=1.-smoothstep(vec2(.071)-size09*.5,vec2(.071)+size09*.5,phase09);
   vec2 fiber09=(band09-.142)*(1.-smoothstep(vec2(.21),vec2(.78),size09));
   float cross09=fiber09.x+fiber09.y;
   float weight09=1.+cross09*.42;
   vec3 tint09=result*(1.-.086*cross09);
   gl_FragColor=vec4(clamp(haze(tint09,P),0.,16.),1.-pow(.68,path09*weight09));`)
  mat.blendSrc=T.SrcAlphaFactor;mat.blendDst=T.OneMinusSrcAlphaFactor
 }else mat.blendAlpha=.32
 const m=new T.Mesh(g,mat)
 m.name=name;m.userData.group=14;m.position.copy(original.position)
 base.setIndex(new T.BufferAttribute(rest,1))
 meshes.push(m)
}
