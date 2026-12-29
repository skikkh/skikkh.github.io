// 一周期の中央からの距離。折り返す前の座標で画素幅を求める。
// 1画素が両側を含む場合も線の総量を保ち、解像できない軸だけを周期平均に近づける。
export const finePattern=`
  float strandWidth(float x){
    return max(.0002,length(vec2(dFdx(x),dFdy(x))));
  }
  float strand(float x,float h,float w){
    float d=abs(fract(x+.5)-.5);
    float covered=clamp(min(2.*h/w,.5+(h-d)/w),0.,1.);
    return mix(covered,2.*h,smoothstep(.38,.83,w));
  }
`
// 透明な地に印刷した文字・図柄だけ。縮小時のミップに入った被覆率を二値化しない。
// 不透明な地図、看板、動画、ガラスには適用しない。
export function printCoverage(mat,stamp=false){
  const cut='if(printLayer.a<.46)discard;',tone='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  if(!mat.fragmentShader.includes(cut)||!mat.fragmentShader.includes(tone))return mat
  mat.fragmentShader='float inkArea=1.;\n'+mat.fragmentShader
    .replace(cut,stamp?`
      // 筐体下端の細い印字。原画1～2画素の縁のみ濃度を補い、縮小時は平均へ連続的に戻す。
      vec2 footprint=fwidth(U)*vec2(248.,216.);
      float edgeGain=1.25-.25*smoothstep(1.6,2.2,max(footprint.x,footprint.y));
      inkArea=min(1.,printLayer.a*edgeGain);
      if(inkArea<.002)discard;`:`inkArea=printLayer.a;
      if(inkArea<.002)discard;
      // 透明画素の黒が混じった縮小色を、照明を求める前に戻す。
      printLayer.rgb=min(vec3(1.),printLayer.rgb/max(inkArea,.01));
      // 白い路面印字の縁を線形輝度で合成すると特に昼間に太る。濃い芯と透明端は固定。
      inkArea=mix(inkArea,inkArea*inkArea,.75-.25*night);`)
    .replace(tone,tone+'\n  gl_FragColor.a=inkArea;')
  mat.uniforms.tex.value.premultiplyAlpha=true
  mat.transparent=true
  mat.forceSinglePass=true
  mat.depthWrite=false
  return mat
}
