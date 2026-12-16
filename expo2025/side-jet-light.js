// 客席両側の操向噴水。水面上の4本だけ、粒子と測光の移動に同じ軸を渡す。
// 光源の追加や、水量による灯具の点滅は行わない。
export function sideJetLight(spray,water,lanes){
  // 水鏡の縮小バッファに本画面の粒径を使わない。
  const height={value:1}
  spray.material.uniforms.sprayHeight=height
  spray.onBeforeRender=renderer=>{
    height.value=renderer.getRenderTarget()?.height||renderer.domElement.height
  }
  // 門上は専用の照射と投影があるので従来の参照を残す。
  return water.slice(0,4).concat(lanes.slice(4,8))
}

// 断面幅は既に標準偏差。中心に粒を集め直すと、観測した半値幅が狭まる。
// 他の噴水が消えて描画行が詰まっても、同じ支点の粒は同じ位相で流す。
export const sideJetCode=`
uniform float sprayHeight;
// 水面との境界は吐出角にかかわらず実際の水面高で切る。上側は最終2区間で減衰。
float sideWaterEdge(float y,float radius,float t){
  return smoothstep(0.,max(.001,radius),y)*(1.-smoothstep(17./19.,1.,t));
}
vec3 sideGrain(float root){
  uint id=uint(gl_VertexID%COUNT)+uint(round((root+40.)*100.))*uint(COUNT);
  uvec3 v=id*uvec3(747796405u,2891336453u,277803737u)+uvec3(17u,37u,53u);
  v=(v^(v>>16u))*2246822519u;
  v=(v^(v>>13u))*3266489917u;
  vec3 u=vec3((v^(v>>16u))>>8u)*(1./16777216.);
  float r=sqrt(-2.*log(max(.004,1.-u.y)));
  float a=6.2831853*u.z;
  return vec3((float(gl_VertexID%COUNT)+u.x)/float(COUNT),r*cos(a),r*sin(a));
}
`

// 正面とリング上で観測した水筋と両脇の局所差から求めた散乱光の表示係数。
// jet-spray.dat の水面4本に限る。カラーの比と観測時刻は元の記録を使う。
const stamps=[701907,702115,702328,702516,702717,702936,703135,703344,703523,703744,703945,704139,704363,704539,704747,704960,705161,705375,705583,705777,705989,706182,706396,706589,706793,706998,707205,707406,707610,707816,708020,708214,708427,708662,708837,709040,709253,709448]
// 固定灯と門も重ねて正面・リング側の断面を再検算。初期、上昇、落ち際で
// 両視点に重なる散乱分を減らす。値は相対露光×100、消灯指令ではない。
const levels=[
  [12,11,11,9,9,7,8,9,7,5,5,5,6,5,3,1,2,3,3,2,2,2,3,3,4,4,3,2,1,1,1,1],
  [55,55,55,55,55,40,40,40,40,36,21,11,11,11,11,3,3,3,3,3,4,5,4,3,3,3,4,5,6,8,7,7,7,7,6,6,5,4],
  [21,21,21,21,20,9,6,6,6,6,6,8,12,14,14,5,4,2,2,2,3,5,5,4,3,4,5,6,6,5,5,3,3,3,5,5,5,3],
  [24,23,26,24,24,10,12,13,14,9,5,5,5,5,6,20,23,26,24]
]
export function sideExposure(id,track){
  const row=levels[id]
  if(row.length!==track.times.length||track.times.some((t,i)=>Math.round(t*1000)!==stamps[i]))
    throw Error('可動噴水と散乱光の標本時刻')
  for(let i=0;i<row.length;i++){
    const gain=row[i]*.01
    for(let k=i*track.stride;k<(i+1)*track.stride;k+=8){
      for(let c=4;c<=6;c++)track.values[k+c]*=gain
    }
  }
}
