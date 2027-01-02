// スペイン館の階段をはさむ二つの壁（東はタイ館、西はサウジアラビア館）の夜。
// 実物の壁に下からの黄色い灯りは無く、暗い壁の、太陽の広場に近い所だけが赤く照らされる。
// HETGALLERY（ヘットギャラリー）の夕夜（1・2・3・6枚目）とTECTURE MAG（テクチャーマガジン）の夕暮れ（4・25番）で共通。
const wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
export function spainNight(meshes){
 for(const root of meshes)root.traverse(o=>{
  const m=o.material;if(!m?.fragmentShader?.includes(wash)||m.fragmentShader.includes('spainWallNight'))return
  m.fragmentShader=m.fragmentShader.replace(wash,wash+`
   { // spainWallNight 階段の中心からの横の距離と、太陽の面からの奥行き
    vec2 qN=P.xz-vec2(-42.77061,-237.97895);
    float uN=dot(qN,vec2(-.9848864,.1732015)),rN=dot(qN,vec2(-.1732015,-.9848864)),wN=abs(uN);
    if(wN>12.5&&wN<25.&&rN>-8.&&rN<50.&&abs(n.y)<.6&&dot(n.xz,vec2(-.9848864,.1732015))*sign(uN)<-.55){
     float glowN=exp(-max(0.,rN)/8.5)*exp(-pow((P.y-8.6)/5.2,2.));
     fixtures=mix(fixtures,base*vec3(.030,.030,.034),smoothstep(-2.,3.,rN))+base*vec3(1.55,.235,.085)*glowN;
    }
   }`)
  m.needsUpdate=true
 })
}
