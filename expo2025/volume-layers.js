import * as T from './lib/three.module.min.js'

// 幅の大きな3Dテクスチャを確保できない端末では元データのZ面を配列の各層に置く。
// XY の線形補間と角度のリピートはサンプラー、Z の端の固定と補間はシェーダーが担当。
const dimensions={beamVolume:2048,skyVolume:832,bounce:456,cloud:640}
let limit=2048
export function volumeLimit(value){limit=value}
export function volumeTexture(data,w,h,d){
  return Math.max(w,h,d)>limit?new T.DataArrayTexture(data,w,h,d):new T.Data3DTexture(data,w,h,d)
}
const interpolate=`
vec4 readVolumeLayer(highp sampler2DArray volume,vec3 at){
  float last=float(textureSize(volume,0).z)-1.;
  float z=clamp(at.z*(last+1.)-.5,0.,last);
  float k=floor(z);
  return mix(textureLod(volume,vec3(at.xy,k),0.),
             textureLod(volume,vec3(at.xy,min(k+1.,last)),0.),z-k);
}
`
export function layered(source){
  if(limit>=2048||!source.includes('sampler3D'))return source
  let used=false
  const changed=source.replace(/uniform highp sampler3D ([\w,]+);/g,(all,names)=>{
    if(!names.split(',').some(n=>dimensions[n]>limit))return all
    used=true
    return names.split(',').map(n=>'uniform highp '+(dimensions[n]>limit?'sampler2DArray ':'sampler3D ')+n+';').join('\n')
  })
  if(!used)return source
  return interpolate+changed.replace(/texture\((beamVolume|skyVolume|bounce),/g,(all,n)=>
    dimensions[n]>limit?'readVolumeLayer('+n+',':all)
    .replace('textureLod(cloud,coord,0.)',limit<640?'readVolumeLayer(cloud,coord)':'textureLod(cloud,coord,0.)')
}
export function adaptVolumes(scene){
  if(limit>=456)return
  const seen=new Set()
  scene.traverse(obj=>{
    const mat=obj.material
    if(!mat?.isShaderMaterial||seen.has(mat))return
    seen.add(mat)
    mat.fragmentShader=layered(mat.fragmentShader)
  })
}
