// 西ゲート施設 東棟2（W55）前の小さな腰掛け。傘と長椅子は共通の形で ext-west-shades.js が置く。
// u は壁の長手、w は壁面から広場への距離。
import {courtStools} from './ext-west-shades.js'
export function shades(kit,pos){
  // d は室内向きが正なので、広場側の距離は符号を反転する。
  const P=(u,w,y)=>{const [x,z]=pos(u,-w);return [x,y,z]}
  const at=(u,w)=>pos(u,-w)
  function stool(u,w,angle){
    const c=Math.cos(angle),s=Math.sin(angle),Q=(a,b)=>[u+a*c-b*s,w+a*s+b*c]
    kit.strip(at(...Q(-.21,0)),at(...Q(.21,0)),.405,.44,.34,0x55483f,'木')
    for(const e of [-.2,.2]){
      for(const f of [-.15,.15])kit.pipe(P(...Q(e,f),.01),P(...Q(e,f),.405),.009,0x6d6a67,'骨',6)
      kit.pipe(P(...Q(e,-.15),.012),P(...Q(e,.15),.012),.009,0x6d6a67,'骨',6)
    }
    kit.collide(at(...Q(-.2,0)),at(...Q(.2,0)),.32)
  }
  for(const v of courtStools)stool(...v)
}
export const shadeFinishes={
  幕:`
    float weave=texture2D(grain,P.xz*1.9).r;
    base*=.985+.03*weave;
    gloss=.03;`,
  // 幕裏は日中に透けた光で明るく、夜は下からの照り返しだけになる。
  幕裏:`
    float through=(1.-max(night,after))*(1.-.6*dusk);
    base*=.93+.05*texture2D(grain,P.xz*1.9).r;
    base*=1.+.34*through;
    gloss=.02;`,
  骨:`
    base*=.93+.1*sampleGrit.r;
    gloss=.2;`,
  木:`
    float fibre=texture2D(grain,vec2(dot(P.xz,vec2(.83,.55))*.35,dot(P.xz,vec2(-.55,.83))*6.1+P.y*4.)).g;
    base*=.83+.34*fibre;
    gloss=.05;`
}
