// L06の水平部。Kaze-80～83、協会施設図面、納入元の竣工写真、06OC95762D/E・63D/E・64E。
// 舞台051の軸にそろえる。人工芝以外の園路・設備台・外周斜面には出さない。
import {pile} from './ext-arena-lawn.js'
export function arenaTurf(plaza){
  const tag='float lambert=sat(dot(n,sun));'
  if(!plaza.fragmentShader.includes(tag)||!plaza.fragmentShader.includes('vec2 soilWidth=')||plaza.fragmentShader.includes('arenaTurfEdge'))return
  plaza.fragmentShader=plaza.fragmentShader.replace(tag,`
    #ifndef RAISED_BED
    // 奥の横断路に沿う視線では、奥行き方向の画素幅を芝の縁に含めない。微分は位置分岐の前で取る。
    float arenaAcross=fwidth(dot(P.xz,vec2(.55595099,-.83121507)));
    if(P.x< -700.&&P.x> -806.&&P.z< -349.&&P.z> -455.&&abs(P.y)<.004){
      vec2 localStage=P.xz-vec2(-797.72516712,-368.59151510);
      vec2 a=mat2(-.83121507,.55595099,-.55595099,-.83121507)*localStage;
      // 円の手前を水平に切った区画。4本の縦通路、太い横断路と前後2本。
      float edge=min(47.90-length(a-vec2(-19.48,53.06)),a.y-9.55);
      vec4 aisle=abs(a.x-vec4(-53.14,-30.68,-8.14,14.30))-vec4(1.38,1.36,1.38,1.38);
      vec3 crossPath=abs(a.y-vec3(29.28,53.08,76.83))-vec3(1.35,2.54,1.35);
      edge=min(edge,min(min(aisle.x,aisle.y),min(aisle.z,aisle.w)));
      edge=min(edge,min(crossPath.x,crossPath.y));
      // 328-0などで見える機器の台。対称側も協会平面と測量の双方に切欠き。
      float side=abs(a.x+19.42);
      edge=min(edge,max(abs(side-28.19)-4.14,abs(a.y-59.72)-4.1));
      float aa=clamp(.58*length(soilWidth),.018,.37);
      float rearAA=clamp(.58*arenaAcross,.018,aa);
      float arenaTurfEdge=min(smoothstep(-aa,aa,edge),smoothstep(-rearAA,rearAA,crossPath.z));
      // 既存の地表テクスチャから細かな濃淡だけを使用。撮影時の白い四角や影は使わない。
      float strand=texture2D(grass,a*.63).g-.379;
      vec3 turf=vec3(.388,.444,.186)*${pile('a','aa')}*(1.+.35*strand);
      base=mix(base,turf,arenaTurfEdge);
      vitrified*=1.-arenaTurfEdge;
    }
    #endif
    `+tag)
  plaza.needsUpdate=true
}
