// W76 休憩所1。大屋根は維持し、その下の閉塞面だけを除く。
import {roomTool} from './bathhouse-kit.js'
import {fukuColumns} from './fuku-columns.js'
import {fukuRing,fukuBasin} from './ext-w-fuku-ring.js'
import {hangRestMap} from './ext-w-fuku-map.js'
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
  const cedar=0xa88466,pine=0xdacfbd,beige=0xdfcbb6,bright=0xebdbbc,wood='杉板'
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
  screen([[299,261],[317,253],[337,268],[361,279],[394,281],[402,297]])
  row([[299,261],[308,272],[317,280],[328,287],[339,293],[350,298],[364,301]])
  // 円い囲いの北東の入口。奥まった淡い色の扉と、手前へ突き出す杉の壁。実写580番と昼の動画で位置が一致。
  screen([[364,301],[385.6,318.6]]);screen([[402,297],[405.4,303]])
  // 無地の引き戸の面。継ぎ目は右寄りに1本、足元に小さな箱。
  wall([[385.6,318.3],[405.4,303]],beige,2.36,.1)
  plank([387.6,317.6],[399,308.8],beige,.05,2.12,.03)
  screen([[410.1,322.1],[385.4,319.2]])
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
  screen(arc(375,410,94,210,275.5,13))
  screen(arc(375,410,88,58,144,19))
  basins(arc(375,410,99,246,217,4))
  basins(arc(375,410,94,140,111,4))
  fukuBasin(kit,{cedar,wood})
  // 円い囲い、網の床、黒い板、長い腰掛け。
  fukuRing(kit,{cedar,pale:pine,wood})
  pipe(pt([375,410],.26),pt([375,410],12.08),.13,0xd6cfbd,'普通',16)
  kit.collide(to([374,410]),to([376,410]),.212)
  // 個室側の中庭の、台形に近い木の手洗い台。昼の動画（別のカメラ）で、腰掛けではなく鉢2つの台と分かった。
  {
    const top=[[259,365],[267,363],[274,368],[273,374],[267,378],[258,375],[256,371]],tone=0xcbb39f
    deck(top,.8,.84,tone,'普通')
    const m=top.reduce((p,q)=>[p[0]+q[0]/top.length,p[1]+q[1]/top.length],[0,0]),inn=top.map(p=>kit.mix(p,m,.05))
    for(const [a,b] of [[0,1],[1,2],[3,4],[4,5],[6,0]])plank(inn[a],inn[b],tone,.035,.8,null,false)
    plank(inn[2],inn[3],tone,.035,.8,.62,false);plank(inn[5],inn[6],tone,.035,.8,.62,false)
    for(const c of [[262.5,369],[269.5,370]]){
      const [X,Z]=to(c),loop=(r,y)=>Array.from({length:21},(_,n)=>[X+r*1.25*Math.cos(n*Math.PI/10),y,Z+r*Math.sin(n*Math.PI/10)])
      const R=[loop(.15,.841),loop(.145,.855),loop(.12,.848),loop(.01,.842)],w=21
      for(let i=1;i<R.length;i++){const F=[];for(let n=0;n<20;n++)F.push(n,n+w,n+1,n+1,n+w,n+w+1);kit.surface([...R[i-1],...R[i]],F,0xf0ece4,'普通');kit.surface([...R[i-1],...R[i]],F.map((_,k)=>F[k-k%3+[0,2,1][k%3]]),0xf0ece4,'普通')}
      const d=kit.mix(c,m,.55),h=kit.mix(c,m,.1)
      pipe(pt(d,.84),pt(d,.97),.013,0x1c1c1d,'普通');pipe(pt(d,.965),pt(h,.955),.011,0x1c1c1d,'普通')
    }
    kit.collide(to([m[0]-3,m[1]]),to([m[0]+3,m[1]]),1.0)
  }
  fukuColumns(kit)
  // 弧の壁の西の端の、まるい案内板。図の「現在地」の印がこの壁の西寄りを指す。
  const hub=to([375,410]),west=to(arc(375,410,94,214.5,215,1)[0]);let o
  const hang=hangRestMap(kit,light,()=>o.group,hub,Math.hypot(west[0]-hub[0],west[1]-hub[1]),Math.atan2(west[1]-hub[1],west[0]-hub[0])*180/Math.PI)
  o=kit.end();hang()
  const mat=o.group.children.find(m=>m.name===wood).material
  mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
    // 縦張りの板。円い囲いは中心からの角度、まっすぐな壁は壁の向きに沿って測る。
    vec2 qC=P.xz-vec2(-353.74,73.68);
    float farC=length(qC);
    float bent=step(4.8,farC)*step(farC,8.7)*step(.93,abs(dot(normalize(n.xz+1e-5),qC/max(farC,.01))));
    float lying=step(.6,abs(n.y));
    float rimC=lying*step(4.85,farC)*step(farC,6.35)*step(.2,P.y);
    bent=max(bent,rimC);
    float along=mix(dot(qC,normalize(vec2(n.z,-n.x)+1e-5)),atan(qC.y,-qC.x)*6.2,bent);
    vec2 grainAt=mix(vec2(P.y*.31,along*.9),mix(vec2(along*.2,farC*1.1),vec2(farC*.31,along*.9),rimC),lying);
    float board=along/.115;
    // 縦板は幅がまちまち。継ぎ目の位置を3枚ごとにずらす。
    board+=(1.-rimC)*.32*sin(board*2.0944)*.6;
    float tone=noise2(vec2(floor(board)*1.7,3.1));
    float grainC=texture2D(wood,grainAt+vec2(floor(board)*.37*(1.-lying),0.)).r;
    float joint=smoothstep(.0,.05,.5-abs(fract(board)-.5));
    // 節。板1枚ごと、約0.8mに1つ。
    vec2 knotC=vec2(floor(board),floor((lying>.5?farC:P.y)/.8+noise2(vec2(floor(board),7.7))));
    float has=step(.45,noise2(knotC*3.17+1.3));
    vec2 dK=vec2((fract(board)-.3-.4*noise2(knotC+5.1))*.115,(fract((lying>.5?farC:P.y)/.8+noise2(vec2(floor(board),7.7)))-.5)*.8);
    float knot=has*(1.-smoothstep(.008,.021,length(dK*vec2(1.,.62))));
    float plainC=step(.9,col.g/max(col.r,.01));// 扉は無地の合板
    float fineC=(1.-smoothstep(.06,.32,fwidth(board)))*(1.-plainC);
    base*=mix(.80+.42*grainC,1.,plainC)*mix(1.,.88+.24*tone,fineC*max(1.-lying,rimC))*mix(1.,mix(.84,.7,rimC)+mix(.16,.3,rimC)*joint,fineC*max(1.-lying,rimC))*(1.-.45*knot*fineC*max(1.-lying,rimC));
    gloss=.076;`)
  const woven=o.group.children.find(m=>m.name==='網').material
  woven.fragmentShader=woven.fragmentShader.replace('base*=.89+tile*.237;',`
    // 目の細かい布の網。近くでだけ織り目としわが見える。
    float yarn=1.-smoothstep(.004,.02,fwidth(P.x)+fwidth(P.z));
    base*=.96+.05*noise2(P.xz*2.3)+yarn*.05*(sin(P.x*420.)*sin(P.z*420.));
    gloss=.05;`)
  // 布を透けた昼の光。網には黄み、柱と白い扉の下半分には床の側の桃色が届く。昼の動画2本（別のカメラ）で床との比をそろえた。
  // 囲いの縁（上向きの板）は、壁の板と同じ強さにすると動画の約2倍明るくなるので弱める。夜は変えない。
  const glow={
    網:'result*=mix(vec3(1.),vec3(1.,.94,.8),1.-after);',
    普通:'result+=base*vec3(.095,.05,.052)*(1.-after)*(1.-smoothstep(1.3,2.7,P.y))*(1.-abs(n.y));'
  }
  for(const m of o.group.children){
    if(m.name==='鋼板')continue
    m.material.fragmentShader=m.material.fragmentShader.replace('if(any(isnan(result))',`
      float fukuDiffuse=.278*(1.-after)+.133*night;
      // 内側から照らされた杉板と腰掛け。中央広場の内向きの面で減衰させる。
      vec2 innerArc=vec2(-353.74,73.676)-P.xz;
      float radialMask=1.-smoothstep(8.44,9.2,length(innerArc));
      float innerFace=smoothstep(.06,.58,dot(n.xz,innerArc)/max(.35,length(innerArc)));
      float innerLit=mix(.39,1.,max(innerFace,.69*max(n.y,0.)));
      result+=base*vec3(.29,.255,.22)*duration()*radialMask*innerLit*(.64+.36*smoothstep(.15,1.76,P.y));
      // 布の下の杉板は、昼の動画2本（別のカメラ）で床の0.8〜2倍の明るさ。屋根の外の壁は変えない。
      // 黄と橙の布が真上にある囲いのまわりは、透けた光も黄橙に寄る。床との比を昼の動画3本（別のカメラ）でそろえた。
      vec3 clothTone=mix(vec3(1.03,.86,.74),vec3(1.06,.74,.44),1.-smoothstep(5.5,9.5,length(innerArc)));
      result+=base*mix(vec3(1.,.818,.735),clothTone,1.-after)*fukuDiffuse*mix(.92,1.16,sat(n.y))${m.name===wood?'*(1.+mix(1.2,.1,smoothstep(.5,.9,n.y))*(1.-smoothstep(9.,12.,length(innerArc))))':''}*(.78+.22*smoothstep(0.,.88,P.y));
      ${glow[m.name]??''}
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
