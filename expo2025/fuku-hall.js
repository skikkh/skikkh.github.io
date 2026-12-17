// W76 休憩所1。大屋根は維持し、その下の閉塞面だけを除く。
import {roomTool} from './bathhouse-kit.js'
import {fukuColumns} from './fuku-columns.js'
const matrix=[-375.38937,29.053462,.085558967,.025453923]
function replaces(x,y,z){
  if(x< -373||x> -339||z<55||z>90)return false
  const [X,Z,a,b]=matrix,r=a*a+b*b,u=((x-X)*a+(z-Z)*b)/r,v=((z-Z)*a-(x-X)*b)/r
  return (u>205||v<409)&&(u<392||u>452||v>276||Math.abs(u-420.5)<.6||Math.abs(u-441.2)<.6)&&
    u>130&&v>222&&v<581&&u<567&&(u>=232||v>321&&v<425)&&(u>215||v>331)&&(u>244||v>300)&&(v>268||u<355)
}
function vertical(p,i,j,k){
  const y=Math.min(p.getY(i),p.getY(j),p.getY(k))
  return y<2.8&&Math.max(p.getY(i),p.getY(j),p.getY(k))-y>.62&&
   Math.abs((p.getX(i)-p.getX(k))*(p.getZ(j)-p.getZ(k))-(p.getZ(i)-p.getZ(k))*(p.getX(j)-p.getX(k)))<.00956
}
export const fukuHall={groups:[86],replaces,vertical,build,finish:`
    // 頭上のテント地の透過光。トイレ3はさらに北側にある。
    vec2 plazaD=P.xz-vec2(-353.75,73.67);
    // W76の布の斜面だけ。リング側から見た裾の赤・上の黄と頂部の陰。
    if(duration()>0.&&P.x> -370.35&&P.x< -339.84&&P.z>55.78&&P.z<89.54&&P.y>.64&&abs(n.y)>.10&&abs(n.y)<.965){
      vec3 drape=P-vec3(-353.706,12.227,73.385);
      float clothLength=length(drape);
      float course=clothLength/.366+.15*(base.g-base.b);
      // 近くで識別できる重ねの端。遠方と斜めは帯の平均に収束。
      float span=fwidth(course);
      float seamNear=1.-smoothstep(.044,.189,span);
      course+=seamNear*(.096*noise2(drape.xz*3.64+drape.yy)+.103*(sampleGrit.g-.5));
      float fade=1.-smoothstep(.134,.308,span);
      float overlap=smoothstep(.021,.328,abs(fract(course)-.5));
      float weave=mix(.891,.269+.955*overlap,fade);
      weave*=1.+seamNear*.54*(sampleGrit.r-.5);
      float clothGlow=duration()*(1.-smoothstep(10.42,11.32,P.y));
      float crest=smoothstep(1.7,6.1,P.y);
      float hue=smoothstep(2.26,7.45,P.y);
      vec3 dye=mix(vec3(2.86,.092,.031),vec3(4.08,2.64,.224),hue);
      float warmth=.74+.31*min(base.r,1.);
      float grainK=.875+.188*smoothstep(.05,.65,base.g);
      base=mix(base,dye*weave*warmth*grainK*(.57+.43*crest),clothGlow);
    }
    vec2 plazaUV=vec2(dot(plazaD,vec2(.95848,.28514)),dot(plazaD,vec2(-.28514,.95848)));
    if(plazaUV.y> -16.2&&plazaUV.y<14.5&&plazaUV.x> -21.5&&plazaUV.x<17.0&&P.y>1.8&&P.y>cameraPosition.y){
      float diffCloth=smoothstep(1.8,3.86,P.y)*smoothstep(0.,1.86,P.y-cameraPosition.y);
      base+=diffCloth*(base*vec3(.69,.61,.56)+vec3(.079,.045,.046));
    }`}

const arc=(x,z,r,s,e,n)=>Array.from({length:n+1},(_,i)=>{
  const a=(s+(e-s)*i/n)*Math.PI/180
  return [x+r*Math.cos(a),z+r*Math.sin(a)]
})
function build(scene,light,ground){
  const kit=roomTool(scene,light,ground,'休憩所1・ころころひろばとトイレ',[359,402],25,matrix)
  const {wall,doors,plank,deck,pt,to,from,pipe,basins}=kit
  const cedar=0xd7ab84,pine=0xebc59e,beige=0xe2be96,bright=0xebdbbc,wood='杉板'
  const screen=P=>wall(P,cedar,2.48,.124,null,true,wood)
  const row=(P,c=pine)=>doors(P,c,cedar,2.48,wood)
  // 壁の内側と広場の床面。建物外周の既存舗装には広げない。
  deck([[160,358],[193,356],[239,357],[272,328],[284,264],[317,262],[357,285],[391,288],[410,300],[462,316],[480,339],[476,365],[484,400],[505,431],[536,461],[546,484],[536,512],[511,530],[475,535],[446,531],[410,521],[400,513],[322,535],[289,550],[268,511],[267,448],[247,411],[222,389],[190,383],[160,378]],0,.016,0xc2ab96,'床')
  // 点群にある低く下がる生地の端。下をくぐれる高さまでの部分は当たりを持たせる。
  kit.collide(to([483,376]),to([487,401]),.106)
  kit.collide(to([487,401]),to([502,427]),.106)
  kit.collide(to([502,427]),to([528,449]),.106)
  // 上側の二列は女性用、下側は男性用。個室の小便器も閉じた扉の内側。
  screen([[193,341],[225,339],[243,332],[255,318],[262,297],[264,264],[286,259]])
  row([[193,360],[205,363],[218,363],[230,361],[243,357],[254,351],[264,344],[273,334],[279,323],[285,310],[288,298],[288,285],[287,272],[286,259]])
  screen([[299,261],[317,253],[337,268],[361,279],[394,281],[402,301]])
  row([[299,261],[308,272],[317,280],[328,287],[339,293],[350,298],[364,301]])
  row([[364,301],[383,303],[402,301]],beige)
  screen([[193,395],[210,399],[230,412],[244,433],[252,465],[256,497],[255,533],[277,536]])
  row([[193,378],[205,378],[217,381],[231,386]],bright)
  row([[231,386],[254,400],[269,420],[277,447]],bright)
  row([[277,447],[278,460],[278,473],[278,486],[278,499],[278,511],[277,523],[277,536]])
  screen([[299,533],[308,551],[334,541],[367,535],[409,535],[409,513]])
  row([[299,533],[310,529],[322,525],[333,521],[344,518],[355,516],[366,514],[377,513],[388,513],[399,513],[409,513]])
  screen([[194,341],[193,360],[177,356],[157,350],[146,354],[141,363],[143,373],[151,380],[165,381],[180,378],[193,378],[193,395]])
  screen([[286,259],[286,250],[290,242],[299,239],[307,241],[317,253]])
  screen([[277,536],[280,546],[286,554],[296,556],[308,551]])
  screen([[393,270],[394,281]])
  // 二つの洗面台と入口横の手洗い。洗面と広場の間に弧状の木壁。
  screen(arc(375,410,94,210,288,15))
  screen(arc(375,410,88,58,144,19))
  basins(arc(375,410,99,246,217,4))
  basins(arc(375,410,94,140,111,4))
  basins([[413,507],[423,510],[434,515],[444,520],[453,527]])
  screen([[409,493],[409,512],[427,517],[445,525],[457,536]])
  // 広場を囲む腰掛け、背もたれ、網床と中央柱。
  deck(arc(375,410,54,0,360,68).slice(0,-1),0,.265,0xe7cd93)
  pipe(pt([375,410],.26),pt([375,410],12.08),.111,0xd6cfbd,'鋼板',16)
  kit.collide(to([374,410]),to([376,410]),.212)
  const rim=arc(375,410,57,35,297,50)
  wall(rim,pine,.45,.71,null,true,wood)
  wall(arc(375,410,61,40,283,50),pine,1.43,.113,.39,true,wood)
  for(const [a,b]of [[213,288],[54,108]])wall(arc(375,410,60,a,b,16),cedar,1.84,.17,1.43,false,wood)
  // 中央の三角形に近いベンチ。図上の脚を避け、外周を角丸にする。
  for(const points of [[[259,365],[267,363],[274,368],[273,374],[267,378],[258,375],[256,371]]]){
    deck(points,.21,.43,pine,wood)
    const m=points.reduce((p,q)=>[p[0]+q[0]/points.length,p[1]+q[1]/points.length],[0,0])
    for(const j of [0,2,4]){
      const a=kit.mix(m,points[j],.62)
      pipe(pt(a,0),pt(a,.225),.058,cedar,wood)
    }
    kit.collide(to([m[0]-2,m[1]]),to([m[0]+2,m[1]]),.853)
  }
  fukuColumns(kit)
  const o=kit.end()
  const mat=o.group.children.find(m=>m.name===wood).material
  mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
    vec2 uvC=vec2(P.x+.26*P.z,P.z-.26*P.x);
    float grainC=texture2D(wood,vec2(dot(uvC,vec2(n.z,-n.x)),P.y*.24)).r;
    float planks=dot(uvC,vec2(n.z,-n.x))/.131;
    float joint=smoothstep(.014,.029,abs(fract(planks)-.5));
    base*=(.767+.552*grainC)*mix(1.,.86+.14*joint,1.-smoothstep(.021,.56,fwidth(planks)));
    gloss=.076;`)
  for(const m of o.group.children){
    if(m.name==='鋼板')continue
    m.material.fragmentShader=m.material.fragmentShader.replace('if(any(isnan(result))',`
      float fukuDiffuse=.278*(1.-after)+.133*night;
      // 内側から照らされた杉板と腰掛け。中央広場の内向きの面で減衰させる。
      vec2 innerArc=vec2(-353.74,73.676)-P.xz;
      float radialMask=1.-smoothstep(8.44,9.2,length(innerArc));
      float innerFace=smoothstep(.06,.58,dot(n.xz,innerArc)/max(.35,length(innerArc)));
      float innerLit=mix(.39,1.,max(innerFace,.69*max(n.y,0.)));
      result+=base*vec3(1.13,.964,.813)*duration()*radialMask*innerLit*(.64+.36*smoothstep(.15,1.76,P.y));
      result+=base*vec3(1.,.818,.735)*fukuDiffuse*(.53+.47*smoothstep(0.,.88,P.y));
      if(any(isnan(result))`)
  }
  o.passage=(x,z)=>{
    if(Math.abs(x+357)>20||Math.abs(z-72)>20)return false
    const [u,v]=from(x,z)
    return (u>280&&u<459&&v>307&&v<488)||(v>357&&v<381&&u>190&&u<314)||
      (v>262&&v<370&&u>288&&u<342)||(v>438&&v<535&&u>278&&u<412)||
      (u>400&&u<487&&v>274&&v<381)||(u>400&&u<485&&v>424&&v<510)
  }
  return o
}
