// 日なたで木や布の色が黄や橙へ転ぶのを抑える（2026-12-30 本人の指摘）。
// 光の色みを弱めて明るさだけを掛け、強い日なたは白飛びの手前で緩やかに頭打ちにする。つやの照り返しはほぼ消す。
// 素材の色（base）は変えない。日陰と夜の計算もそのまま。夕方は半分だけ効かせる。
// hue は日なたの3色の微調整。画面の明るさの曲線で赤が先に頭打ちになる分を、実写の色の比（床で白を補正）に合わせる。
const lit='vec3 result=base*(light*occ+key*direct);',shine='result+=key*direct*(gloss*pow(nh,36.)+min(1.13,spec*coat));'
export function calm(m,top=1.1,hue=[1,1,1]){
  const n=x=>x.toFixed(3)
  for(const s of [lit,shine])if(m.fragmentShader.split(s).length!==2)throw Error('光の式が見つかりません: '+s)
  m.fragmentShader=m.fragmentShader.replace(lit,`vec3 calmLight=light*occ+key*direct;
  float calmY=dot(calmLight,vec3(.2126,.7152,.0722)),calmKnee=${n(top*.6)};
  float calmCap=calmY<calmKnee?calmY:calmKnee+${n(top*.4)}*(1.-exp((calmKnee-calmY)/${n(top*.4)}));
  calmLight=mix(calmLight,vec3(calmCap)*vec3(${hue.map(n)}),sat(direct*1.5)*(1.-.5*dusk));
  vec3 result=base*calmLight;`).replace(shine,'result+=vec3(.06)*direct*(gloss*pow(nh,36.)+min(1.,spec*coat));')
  return m
}
