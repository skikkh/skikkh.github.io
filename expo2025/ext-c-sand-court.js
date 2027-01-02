// オーストラリア館（31-4）の舞台の前の、砂色のなめらかな舗装。元は道と同じ灰色だった。
// 砂色: 協会の360度実写526・528（日陰、手前の灰色の道との比 1.04:1:.93）と、大阪市の2025年の空中写真（晴れ、同じく 1.10:1:.90）の両方で確かめた。
// リング側の境: 実写526の4点と528の5点から逆算すると、会場の中心から303.2〜304.0m。リングの褐色の床との間に、幅約4mの灰色の道が残る。
// 東西の境は空中写真から（誤差約1m）。建物に掛かる南の端は、館の壁に隠れる。
const f=v=>v.toFixed(4)
export const EDGE=303.6,tint=[1.05,1,.90]
// 角の並び。リング側の角は EDGE より外に置き、円で切る。
export const corners=[[-149.4,-266.6],[-108.6,-287],[-97.6,-247],[-131.5,-243.5],[-137.9,-251.6],[-141,-258.2],[-144.3,-264.6]]
// 凸でない所は1か所だけなので、西の折れ線と、東・南・北の直線に分けて測る。
const side=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return `dot(p-vec2(${f(a[0])},${f(a[1])}),vec2(${f(-(b[1]-a[1])/l)},${f((b[0]-a[0])/l)}))`}
export const inner=[side(corners[0],corners[1]),side(corners[1],corners[2]),side(corners[2],corners[3]),side(corners[3],corners[4]),side(corners[4],corners[5]),side(corners[5],corners[6]),side(corners[6],corners[0])]
export const sandCourt=`
      if(!mapped&&P.x> -151.&&P.x< -96.&&P.z> -289.&&P.z< -243.&&abs(P.y)<.09){
        vec2 p=P.xz;
        float sand=min(${EDGE}-length(p),min(${inner[1]},${inner[2]}));
        sand=min(sand,p.y> -251.6?${inner[3]}:p.y> -258.2?${inner[4]}:p.y> -264.6?${inner[5]}:${inner[6]});
        float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
        float lay=smoothstep(-px,px,sand)*(1.-smoothstep(.028,.269,max(leafCover,green)));
        base*=mix(vec3(1.),vec3(${tint.map(f)}),lay);
      }
`
