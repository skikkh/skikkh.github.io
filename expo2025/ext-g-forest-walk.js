// 静けさの森の園路の敷石（区域Gの範囲、Z -100より南）。
// 協会の360度実写 342・345・378・414・417・420・423・426・429 を真上から見た図に起こすと、9地点とも同じ向きの細長い石で、
// 目地の法線は東から南へ約17.5度、ピッチは7.5cm。森の東側（light.js の leaves）と同じ寸法と向きなので、同じ座標で続ける。
// 色は会場共通の walkBlock。石ごとの濃淡は赤・緑・青に同じ倍率で掛け、平均の明るさは変えない。
// 園路の外周（会場座標m）。植え床、築山、砂色の細い道は、元の塗り分け（green、leafCover、footpath）で除く。
const walk=[[-63,-104],[-57.5,-91],[-47,-49.5],[-43.5,-47],[-43.5,-29],[-20.5,-29],[-20.5,-6],[-19.5,12],[-21,30],[1,30],[2,-4],[2.5,-44],[21,-57],[34,-62],[46,-67],[62,-73.5],[65,-71.5],[80,-71.5],[80,-104]]
const tag='      bool music=P.x< -660.&&P.x> -704.&&P.z> -371.&&P.z< -309.;'
const f=v=>v.toFixed(3)
const inside=walk.map(([x,z],i)=>{
 const [a,b]=walk[(i+1)%walk.length]
 return `forestEdge(P.xz,vec2(${f(x)},${f(z)}),vec2(${f(a)},${f(b)}),walkSide,walkFar);`
}).join('\n        ')
// いのちのあかしの庭の砂利の道の外周。空中写真で敷石の灰色と砂色が切り替わる線。植え込みと建物は元の塗り分けで除く。
const garden=[[-41.5,-30],[-36.2,-36.3],[-30.5,-36],[-30.5,-31],[-18.7,-31.2],[-19.8,-27],[-20,-5],[-18.6,8],[-19.6,14.6],[-19.9,17],[-18,20.5],[-20.5,24.5],[-30,27],[-37,27.5],[-38,20],[-38,9],[-44,6],[-46,-4],[-41,-10],[-42,-25]]
const around=garden.map(([x,z],i)=>{
 const [a,b]=garden[(i+1)%garden.length]
 return `forestEdge(P.xz,vec2(${f(x)},${f(z)}),vec2(${f(a)},${f(b)}),pebbleSide,pebbleFar);`
}).join('\n        ')
// 休憩所3の売店の西と南の植え床。空中写真では草と低木が黒い床の縁まで続き、間に灰色の床は無い。黒い床（ext-g-kiosk.js）を上に敷く。
const bank=[[47.6,-46],[52.2,-46],[52.2,-38.5],[53.4,-33.2],[58.3,-29.9],[57,-28],[53.8,-25.6],[51.8,-20],[50.8,-13],[48.4,-12],[46,-20],[46,-34]]
const banked=bank.map(([x,z],i)=>{
 const [a,b]=bank[(i+1)%bank.length]
 return `forestEdge(P.xz,vec2(${f(x)},${f(z)}),vec2(${f(a)},${f(b)}),bankSide,bankFar);`
}).join('\n        ')
const helper=`
void forestEdge(vec2 p,vec2 a,vec2 b,inout float side,inout float far){
  vec2 e=b-a,w=p-a;
  vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
  far=min(far,dot(q,q));
  bvec3 c=bvec3(p.y>=a.y,p.y<b.y,e.x*w.y>e.y*w.x);
  if(all(c)||all(not(c)))side=-side;
}
`
const paving=`    if(abs(P.y)<.08&&P.x> -64.&&P.x<81.&&P.z> -100.&&P.z<31.){
      float walkSide=-1.,walkFar=1e6;
        ${inside}
      // 敷石の端は植え床か建物。何も無い所で切れる北、南、東の端だけ、なだらかに元の床へ戻す。
      float walkIn=walkSide*sqrt(walkFar);
      float walkOn=smoothstep(0.,.6,walkIn)*(1.-smoothstep(27.,30.,P.z))*(1.-smoothstep(75.,79.,P.x))*smoothstep(-100.,-97.,P.z)*(1.-clamp(max(max(mapped?0.:green,leafCover),footpath),0.,1.));
      if(mapped)walkOn*=1.-texture2D(tex,U).b;
      // EARTH TABLE（アース・テーブル）の軒下。敷石は店先のガラスまで同じ向きで続く（4月と7月の来場者の写真2人分を真上の図に起こし、店の並びと約37度の角度で一致）。
      vec2 eaveAt=P.xz-vec2(-61.922,-67.728);
      vec2 eave=vec2(dot(eaveAt,vec2(-.3077,-.95148)),dot(eaveAt,vec2(.95148,-.3077)));
      float eaveOn=step(abs(eave.x),22.4)*step(6.7,eave.y)*step(eave.y,12.);
      walkOn=max(walkOn,eaveOn);
      if(walkOn>.001){
        vec2 stoneAt=P.xz-vec2(151.55,-93.8);
        vec2 stoneAxis=vec2(.9537,.3007);
        vec2 stoneUv=vec2(dot(stoneAt,stoneAxis),dot(stoneAt,vec2(-stoneAxis.y,stoneAxis.x)));
        vec2 stoneUnit=vec2(.07525,.30);
        vec2 stoneQ=stoneUv/stoneUnit;
        stoneQ.y+=.25*mod(floor(stoneQ.x),4.);
        vec2 stoneWide=max(vec2(.0002),.515*fwidth(stoneUv));
        vec2 stoneSeam=abs((fract(stoneQ+.5)-.5)*stoneUnit);
        vec2 stoneMark=(1.-smoothstep(max(vec2(0.),.00145-stoneWide),.00235+stoneWide,stoneSeam))*min(vec2(1.),.00242/stoneWide);
        float stoneNear=1.-smoothstep(.019,.061,stoneWide.x);
        float stoneSeed=woodSeed(floor(stoneQ));
        // 実写の真上図では、淡い石が約2割、中間が約6割、濃い石が約2割。平均は1。濃淡の幅は実写3地点（345・378・423）の比に合わせた。
        // 森専用の地面では、空中写真の緑の判定（木の葉の張り出し）を使わない。
        float stoneTone=stoneSeed<.2?1.096:stoneSeed<.8?1.+.08*(stoneSeed-.5):.904;
        float stoneRipple=texture2D(grain,P.xz*1.36).r-.46555;
        vec3 stoneFace=walkBlock*(1.+(stoneTone-1.)*stoneNear)*(1.+.267*stoneRipple)*(1.-.436*max(stoneMark.x,stoneMark.y));
        // ガラスの約0.5m手前を店の並びに沿って通る、幅約9cmの細い排水の帯。
        float drainWide=max(.002,.6*fwidth(eave.y));
        float drain=eaveOn*(1.-smoothstep(.045-drainWide,.045+drainWide,abs(eave.y-7.3)));
        stoneFace=mix(stoneFace,walkBlock*vec3(.62,.64,.66),drain);
        base=mix(base,stoneFace,walkOn);
      }
      if(P.x>45.&&P.x<59.&&P.z> -46.&&P.z< -11.){
        float bankSide=-1.,bankFar=1e6;
        ${banked}
        float bankOn=smoothstep(-.05,.05,bankSide*sqrt(bankFar)+.10*(noise2(P.xz*5.)-.5));
        vec3 bankDust=texture2D(grain,P.xz*.543).rgb;
        vec3 bankSoil=mix(vec3(.205,.180,.125),vec3(.135,.165,.090),smoothstep(.26,.83,bankDust.b))*(.72+.62*bankDust.g);
        base=mix(base,bankSoil,bankOn*(1.-leafCover));
        leafCover=max(leafCover,bankOn);
      }
      if(P.x> -46.5&&P.x< -17.5&&P.z> -37.&&P.z<28.){
        // 砂利。色は敷石との比で、空中写真と来場者の日なたの写真の2つから決めた。
        float pebbleSide=-1.,pebbleFar=1e6;
        ${around}
        vec2 isleAt=(P.xz-vec2(-35.7,-31.7))/vec2(1.55,1.4);
        float isleOn=1.-smoothstep(.94,1.04,length(isleAt)+.09*noise2(P.xz*5.));
        float pebbleOn=smoothstep(-.10,.10,pebbleSide*sqrt(pebbleFar)+.22*noise2(P.xz*6.))*(1.-clamp(max(mapped?0.:green,leafCover),0.,1.));
        if(pebbleOn>.001){
          float pebblePx=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
          float pebbleNear=1.-smoothstep(.008,.05,pebblePx);
          float pebble=noise2(P.xz*36.)+.6*noise2(P.xz*79.+7.3);
          float wear=texture2D(grain,P.xz*.21).r-.46555;
          vec3 pebbleFace=walkBlock*vec3(1.06,1.01,.945)*(1.+.52*pebble*pebbleNear+.22*wear);
          pebbleFace=mix(pebbleFace,vec3(.150,.175,.085)*(1.+.5*pebble*pebbleNear),isleOn);
          base=mix(base,pebbleFace,pebbleOn);
        }
      }
    }
`
const anchor='    if(!mapped&&abs(P.y)<.08){\n'+tag
// 森専用の地面は、使わない式が起動時に削られて上の目印が無い。直後に残る行へ差し込む。
const forestAnchor='    bool wordEast=P.x>527.&&P.x<554.&&P.z> -139.&&P.z< -110.;'
export function forestWalk(plaza,scene){
 const add=mat=>{
  let s=mat?.fragmentShader
  if(!s||s.includes('forestEdge('))return 0
  const at=[anchor,forestAnchor].find(a=>s.includes(a))
  if(!at)return 0
  s=s.replace(at,()=>paving+at)
  const main=s.lastIndexOf('void main(){')
  mat.fragmentShader=s.slice(0,main)+helper+s.slice(main);mat.needsUpdate=true
  return 1
 }
 let n=add(plaza);const seen=new Set()
 scene?.traverse(m=>{if(m.name==='静けさの森・築山と歩道'&&!seen.has(m.material)){seen.add(m.material);n+=add(m.material)}})
 return n
}
