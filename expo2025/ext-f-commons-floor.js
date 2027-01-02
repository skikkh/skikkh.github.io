// コモンズEの入口の前の明るい前庭と、通りとの境に並ぶ10cm角の濃い石。黄色い誘導ブロックは tactile.js の列。
// 根拠: 協会の360度実写 861・862（地上）と、大阪市の2025年の空中写真。前庭は通りより明るい（地上1.27・1.16・1.06倍、空中1.50・1.39・1.32倍。その平均）。
// dは館の正面に沿った座標、sは正面から通りへ向かう座標。正面の壁は s=40.69、通りとの境は s=52.47。
// 床は通りと同じ粒の舗装なので、面を重ねず地面の式の中で塗る。
// 濃い石の列: 実写では舗装の約0.56倍の明るさ（856の列は薄く約0.75倍）。色味は付けない。1個は約10cm、継ぎ目は細く明るい。
// オランダ館とコモンズDの間の通りの口にも同じ石の列がある（実写856）。
export const edgeStones=(inner,outer,along,dark='.56',seam='.80')=>`{
        float stoneIn=min(${inner},${outer}),stoneW=clamp(.54*length(soilWidth),.004,.21),run=${along},runW=max(fwidth(run),.002);
        float stoneRow=smoothstep(-stoneW,stoneW,stoneIn),joint=(1.-smoothstep(.004,.004+runW,abs(fract(run*10.)-.5)*.1))*(1.-smoothstep(.012,.04,runW));
        base=mix(base,base*mix(${dark},${seam},joint),stoneRow);
      }`
export function forecourtPaint(plaza){
 const tag='float lambert=sat(dot(n,sun));',source=plaza.fragmentShader
 if(source.includes('float forecourt=')||!source.includes(tag)||!source.includes('vec2 soilWidth='))return
 plaza.fragmentShader=source.replace(tag,`
    if(P.x> -136.&&P.x< -112.&&P.z>21.&&P.z<40.&&abs(P.y)<.16){
      vec2 yard=vec2(dot(P.xz,vec2(.9908,.1352)),dot(P.xz,vec2(-.1352,.9908)));
      float yardW=clamp(.54*length(soilWidth),.004,.21);
      float side=min(yard.x+129.,-108.3-yard.x);
      float forecourt=smoothstep(-yardW,yardW,min(side,min(yard.y-40.75,52.42-yard.y)));
      // 下地は場所で塗りが違うので、通りの値（.429,.424,.469）に上の倍率 1.38・1.27・1.19 を掛けた値へ置き換える。
      float yardGrit=.09*(sampleGrit.g-.548)+.34*noise2(P.xz*53.)*(1.-smoothstep(.018,.050,yardW));
      base=mix(base,vec3(.579,.564,.581)*(1.+yardGrit),forecourt);
      ${edgeStones('side','min(yard.y-52.37,52.47-yard.y)','yard.x')}
    }
    // オランダ館とコモンズDの間。根拠: 協会の360度実写856（立ち位置は高窓と三つの目から解き直した）と、大阪市の2025年の空中写真。
    if(P.x> -249.&&P.x< -231.&&P.z>8.&&P.z<41.&&abs(P.y)<.16){
      float gapW=clamp(.54*length(soilWidth),.004,.21);
      // 車路の東の縁から続く、格子の蓋の間の淡いコンクリートの板。幅は格子と同じ約34cm。
      float slab=smoothstep(-gapW,gapW,min(.17-abs(P.x+247.93),min(P.z-22.,39.62-P.z)));
      base=mix(base,vec3(.472,.462,.480)*(1.+.12*(sampleGrit.r-.466)),slab);
      ${edgeStones('min(P.x+247.76,-233.95-P.x)','.05-abs(P.z-39.24+.0648*(P.x+241.))','P.x','.75','.95')}
      // コモンズDの西の壁の足元。淡い縁の細い塊と、その内側の濃い灰色の砕石。
      float wallX=-232.77+.0345*P.z,rim=P.x-(-234.08+.0095*P.z);
      float bedIn=min(min(rim,wallX+.12-P.x),min(37.45-P.z,P.z-8.5)),bed=smoothstep(-gapW,gapW,bedIn);
      if(bed>0.){
        vec2 cell=P.xz/.045;float near1=9.,near2=9.,tone=0.;
        for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 k=floor(cell)+vec2(a,b),w=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5);float q=length(k+w-cell);if(q<near1){near2=near1;near1=q;tone=w.x;}else near2=min(near2,q);}
        float close=1.-smoothstep(.012,.05,gapW);
        vec3 rubble=vec3(.215,.217,.232)*(1.+close*(.75*(tone-.5)-.55*(1.-smoothstep(.03,.22,near2-near1))));
        base=mix(base,mix(rubble,vec3(.40,.395,.41)*(1.+.1*(sampleGrit.r-.466)),1.-smoothstep(.10-gapW,.10+gapW,rim)),bed);
      }
    }
    `+tag)
 plaza.needsUpdate=true
}
