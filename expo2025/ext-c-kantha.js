// バングラデシュ館〔Bangladesh〕（36-1の西端）の戸口の横の、刺しゅうの大きな布。元はぼやけた写真だった。
// 縁の房、縁に並ぶ丸い刺しゅうの位置と色は、元の写真と協会の360度実写85-0の2点から1つずつ読んだ。
// ここは離れて見る形の布の色。近くの絵柄は ext-c-bangla.js が前に重ねる。
import {register,coat,coated,coatable} from './ext-c-one.js'
// [左からm, 下からm, 半径m, 色]
const big=.095,mid=.10,dots=[
 [.825,2.66,big,.43,.29,.31],[1.372,2.66,big,.62,.27,.28],[1.94,2.66,.085,.80,.54,.36],[2.186,2.66,.105,.68,.20,.22],[2.463,2.66,big,.47,.35,.40],
 [2.707,2.43,big,.67,.33,.24],[2.707,2.186,big,.69,.36,.23],[2.707,1.95,mid,.65,.25,.23],[2.707,1.473,big,.32,.18,.21],[2.707,1.228,mid,.68,.15,.18],[2.68,.707,big,.38,.21,.24],
 [.548,2.43,.09,.40,.45,.40],[.548,2.20,.09,.67,.17,.34],[.548,1.978,.09,.47,.47,.44],[.548,1.49,.09,.43,.53,.43],[.548,1.25,.09,.70,.30,.40],[.548,1.005,.09,.55,.55,.47],
 [.585,.483,big,.68,.16,.15],[1.10,.483,big,.70,.19,.29],[1.362,.483,.08,.79,.46,.31],[1.61,.483,.075,.55,.24,.24],[2.128,.483,.07,.60,.23,.21]]
const small=[[1.66,2.66],[2.128,2.66],[2.707,1.71],[2.707,.99],[.548,1.74],[.548,.74],[.84,.483],[1.862,.483]]
const f=v=>(+v).toFixed(3)
const cloth=`
    if(mapped&&P.y>.02&&P.y<3.09&&abs(n.y)<.3){
      vec2 kanthaFrom=P.xz-vec2(-206.20,-152.90);vec2 kantha=vec2(dot(kanthaFrom,vec2(.99687,.07901)),P.y);
      float kanthaOut=dot(kanthaFrom,vec2(-.07901,.99687));
      if(abs(kanthaOut)<.12&&kantha.x>.03&&kantha.x<3.17){
        float kanthaPx=max(fwidth(kantha.x),fwidth(kantha.y))+.0004,kanthaFine=1.-smoothstep(.0015,.006,kanthaPx);
        vec2 kanthaIn=abs(kantha-vec2(1.63,1.57));
        // 布地。運針の列が細く波打つ。
        float kanthaRun=abs(fract(min(kantha.x,3.2-kantha.x)*42.)-.5)*step(.35,fract(kantha.y*28.));
        vec3 kanthaCloth=vec3(.760,.705,.640)*(.97+.06*texture2D(grain,kantha*3.1).r)*(1.-.10*kanthaFine*kanthaRun);
        base=kanthaCloth;
        // 英文の後ろの淡い藤色の楕円。
        base=mix(base,base*vec3(.96,.985,1.10),1.-smoothstep(.96,1.,length((kantha-vec2(1.63,1.62))/vec2(.52,.40))));
        // 上下の縁の房。細い山形の縫い取り。
        float kanthaBand=min(abs(kantha.y-2.86),abs(kantha.y-.235)),kanthaZig=abs(fract(kantha.x/.052)-.5)*2.;
        base=mix(base,vec3(.640,.330,.300),.80*(1.-smoothstep(.0,.006+kanthaPx,kanthaBand-.058+.040*kanthaZig))*step(.14,kantha.x)*step(kantha.x,3.06));
        base=mix(base,vec3(.560,.285,.270),.75*(1.-smoothstep(.004,.004+kanthaPx,min(abs(kanthaBand-.075),abs(kanthaIn.x-1.34)))));
        float kanthaD;vec3 kanthaC;float kanthaR;
        ${[...dots,...small.map(q=>[...q,.030,.52,.45,.42])].map(([x,y,r,...c])=>`kanthaD=length(kantha-vec2(${f(x)},${f(y)}));if(kanthaD<${f(r+.03)}){kanthaR=${f(r)};kanthaC=vec3(${c.map(f)});base=mix(base,kanthaC*(1.-.16*kanthaFine*smoothstep(.2,.5,abs(fract(kanthaD/.009)-.5))),1.-smoothstep(-.5*kanthaPx,.5*kanthaPx,kanthaD-kanthaR));}`).join('\n        ')}
        // 右下の白い札（文字は担当Lへ）と、布の縁の濃い枠。
        if(kantha.x>2.27&&kantha.x<2.98&&kantha.y>.39&&kantha.y<.585)base=vec3(.83,.80,.75);
        float kanthaEdge=min(min(kantha.x-.03,3.17-kantha.x),min(kantha.y-.02,3.09-kantha.y));
        base=mix(vec3(.30,.27,.25),base,smoothstep(.028,.028+kanthaPx,kanthaEdge));
      }
    }`
register('kantha',cloth)
export function kanthaCloth(meshes){
 for(const root of meshes)root.traverse?.(m=>{
  const mat=m.material
  if(m.userData.group!==36||mat?.uniforms?.kind?.value!==0||!coatable(mat)||coated(mat,'kantha'))return
  coat(mat,'kantha')
 })
}
