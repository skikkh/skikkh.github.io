// トイレ7。樹脂外壁・既存の4か所の扉は terrace.js 側。
// 出入口と竣工平面図で追えた内部の個室列を扱う。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
import {mirageGround} from './ext-w-mirage.js'
import {surfaces} from './ext-w-metal.js'
import {washFittings} from './ext-w-fabric-wash.js'
import {foil,washSide} from './ext-w-mirage-room.js'
const X=-57.8183046,Z=150.704559,a=.0436851957,b=-.000281530907
const scale=Math.hypot(a,b)
const world=(x,z)=>[X+a*x-b*z,Z+b*x+a*z]
const rel=p=>world(...p)
const inv=(x,z)=>[((x-X)*a+(z-Z)*b)/scale**2,((z-Z)*a-(x-X)*b)/scale**2]
const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
const white=0xcfd2d7,rim=0xb2b5b9,slate=0x8b9095,lit='灯の下'
const gaps=[[[229,436],[246,454]],[[313,488],[324,467]],[[391,348],[379,365]],[[461,445],[486,429]]]
const inside=(p,loop)=>{
  let yes=false
  for(let j=0,k=loop.length-1;j<loop.length;k=j++){
    const [a,b]=loop[j],[u,v]=loop[k]
    if((b>p[1])!==(v>p[1])&&p[0]<a+(u-a)*(p[1]-b)/(v-b))yes=!yes
  }
  return yes
}
const west=[[226,306],[268,287],[305,363],[294,427],[324,465],[313,488],[246,454],[229,436],[191,391],[205,336]]
const east=[[379,365],[393,347],[423,298],[451,323],[479,380],[486,429],[461,445],[406,497],[348,487],[352,473],[380,450],[404,421],[401,376]]
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ7・中庭沿いの通路',-43,167,13,ground)
  const {strip,pipe,collide,slab}=kit
  const {pottery}=ceramicFixtures({...kit,surface:(a,b,col)=>kit.surface(a,b,col,lit)},p=>p.map(n=>n*scale),(x,y,z)=>pt(x/scale,y,z/scale))
  const ware=washFittings({...kit,surface:(a,b,col)=>kit.surface(a,b,col,lit)},(x,z)=>[x,z],q=>q)
  function line(P,Q,width=.048,y=2.151,color=white,block=true){
    strip(rel(P),rel(Q),.004,y,width,color,lit,block)
  }
  for(const [p,q] of gaps)strip(rel(p),rel(q),2.245,2.754,.063,white,lit)
  function edge(loop,col){
    for(let j=1;j<loop.length;j++){
      const p=rel(loop[j-1]),q=rel(loop[j])
      strip(p,q,.003,2.168,.026,col,lit,true)
    }
  }
  edge([[300,361],[290,427],[323,469]],white)
  edge([[399,374],[405,421],[381,452],[352,473]],white)
  // ドアは通路側に沿う。長さが異なる扇状の間仕切りを別々に作る。
  function run(front,back){
    for(let j=0;j<front.length;j++){
      const a=front[j],b=back[j]
      line(a,b,.057)
      if(!j)continue
      const [x,z]=rel(front[j-1]),[u,v]=rel(a),w=Math.hypot(x-u,z-v)
      const p=(d,k)=>[x+(u-x)*d-(v-z)*k/w,z+(v-z)*d+(u-x)*k/w]
      strip(p(0,0),p(1,0),.033,2.056,.036,slate,lit,true)
      strip(p(.049,.024),p(.951,.024),.044,2.048,.024,white,lit)
      strip(p(0,0),p(1,0),2.053,2.154,.059,rim,lit)
      const [a1,b1]=p(.149,.058)
      pipe([a1,.87,b1],[a1,1.057,b1],.012,rim,'鋼板')
    }
  }
  run([[229,436],[227,415],[226,395],[233,376],[241,359],[249,342],[257,326]],[[194,443],[191,419],[187,393],[191,370],[197,345],[208,326],[225,303]])
  run([[289,285],[293,304],[296,323],[298,343],[301,362]],[[325,276],[328,295],[332,315],[335,334],[338,351]])
  run([[245,454],[260,466],[275,478],[290,491],[303,501]],[[212,468],[227,486],[246,506],[267,520],[290,535]])
  run([[407,496],[421,483],[436,470],[449,458],[461,445]],[[426,531],[449,515],[466,499],[484,478],[499,457]])
  line([256,326],[274,288])
  line([274,288],[290,284])
  line([404,328],[421,346])
  line([421,346],[447,325])
  line([407,496],[352,489])
  line([303,501],[314,486])
  // 男性側の弧に沿う独立した小便器。
  const arc=[[449,325],[459,339],[469,356],[475,373],[479,391],[481,408],[483,426]]
  for(let i=1;i<arc.length;i++){
    line(arc[i-1],arc[i],.052,2.176)
    const [x,z]=rel(arc[i-1]),[u,v]=rel(arc[i]),w=Math.hypot(u-x,v-z),e=[(u-x)/w,(v-z)/w]
    const at=(d,y,r)=>[(x+u)/2+e[0]*d-e[1]*(r+.026),y,(z+v)/2+e[1]*d+e[0]*(r+.026)]
    ware.urinal(at,0);if(i===arc.length-1)ware.frame(at,0)
    const l=at(-.173,0,.215),m=at(.173,0,.215);collide([l[0],l[2]],[m[0],m[2]],.41)
  }
  function wash(u,v,theta,bars){
    const p=(x,y,z)=>pt(u+(x*Math.cos(theta)-z*Math.sin(theta))/scale,y,v+(x*Math.sin(theta)+z*Math.cos(theta))/scale)
    const rings=[]
    for(const [r,y]of [[.08,.596],[.183,.678],[.215,.79],[.208,.838],[.187,.838],[.132,.739],[.014,.719]]){
      const pts=[]
      for(let i=0;i<20;i++)pts.push(p(r*Math.cos(i*Math.PI/10),y,r*Math.sin(i*Math.PI/10)))
      rings.push(pts)
    }
    pottery(rings)
    pipe(p(0,.619,0),p(0,.482,0),.02,slate,'鋼板')
    pipe(p(0,.482,0),p(0,.482,.269),.02,slate,'鋼板')
    pipe(p(0,.815,.177),p(0,1,.177),.013,slate,'鋼板')
    pipe(p(0,1,.177),p(0,1,.051),.013,slate,'鋼板')
    washSide(kit,p,bars)
    collide(world(u-.74,v),world(u+.74,v),.364)
  }
  for(const [x,z]of [[293,371],[290,390],[287,409],[284,428]])wash(x,z,-1.39,z===409)
  for(const [x,z]of [[411,378],[412,397],[413,416]])wash(x,z,1.45,z===416)
  for(const [x,z]of [[404,436],[390,454]])wash(x,z,2.27)
  // 入口と出口の外周に切り欠きを残す。枝の向きや樹種を推定しない。
  const beds=[
   [[173,351],[188,323],[202,303],[215,292],[222,299],[191,343],[181,393],[188,445],[190,475],[180,490],[165,458],[157,408],[161,379]],
   [[198,485],[240,509],[287,541],[273,560],[225,537]],
   [[337,548],[375,545],[432,535],[469,510],[505,458],[521,462],[512,496],[490,532],[463,556],[430,567],[395,571],[337,568]],
   [[428,302],[454,260],[460,260],[472,273],[485,287],[494,308],[509,347],[511,385],[508,415],[497,419],[482,370],[462,334]],
   [[326,284],[383,260],[368,356],[346,346]],
   [[312,212],[313,204],[204,230],[208,239]]
  ]
  // 床から天井の明暗が急変する部分の内装面。既存の樹脂面を覆わない。

  const thresholds=[
   [[193,444],[229,436],[274,403],[265,438],[246,454],[212,468],[197,477]],
   [[270,421],[292,427],[324,467],[350,479],[337,542],[339,568],[277,568],[290,535],[313,488],[305,501]],
   [[379,365],[342,349],[383,259],[426,295],[391,348],[411,359],[404,376]],
   [[451,394],[486,429],[507,426],[519,431],[499,457],[461,445],[438,439]],
   // 北の多目的トイレの前の土間。点字ブロックの通る所を切り欠く。動画 aJ1JojANdyI の画素から測った縁。
   [[326,284],[312,222],[314,213],[335,209],[369,212],[403,221],[424.5,238.5],[330.1,256.2],[331.5,263.3],[431.3,244.6],[434,247],[454,260],[428,302],[426,295],[383,259]]
  ]
  mirageGround(kit,{rel,beds,aprons:thresholds})
  // 外壁の端でのみ旧地表マスクを更新。外周の形に沿う当たりはそのまま残す。
  for(const run of [
    [[194,443],[229,436]],[[246,454],[212,468]],[[290,535],[313,488]],
    [[324,467],[350,478],[338,542]],[[343,347],[379,365]],
    [[391,348],[423,299]],[[486,429],[479,380]],
    [[461,445],[499,457],[519,431]],[[226,303],[273,287],[288,284]]
  ])for(let j=1;j<run.length;j++)collide(rel(run[j-1]),rel(run[j]),.048)
  // 中庭の両側。竣工写真で露出している鋼製小梁と、各区間の直管形の照明。
  // 上の屋根面と外周のひだ付きパネルは既存形状を維持。
  for(const [a,b] of [[[300,361],[233,376]],[[295,390],[226,395]],[[290,427],[227,415]],
                       [[399,374],[469,356]],[[402,397],[479,391]],[[405,421],[483,426]]]){
    strip(rel(a),rel(b),2.535,2.70,.086,0x55585b,lit)
    strip(rel(a),rel(b),2.53,2.548,.115,0x63666a,lit)
  }
  for(const [x,z,u,v] of [[265,382,1,-.15],[260,410,1,.05],[436,379,1,-.148],[442,409,1,.014]]){
    const at=k=>world(x+u*k/scale,z+v*k/scale)
    strip(at(-.602),at(.602),2.575,2.66,.122,0xb4b4b0,lit)
    strip(at(-.58),at(.58),2.553,2.577,.069,0xfff6e4,'発光面')
  }
  for(const loop of [
    [[225,303],[208,326],[197,345],[191,370],[187,393],[191,419],[194,443],[212,468],[227,486],[246,506],[267,520],[290,535],[313,488],[324,467],[290,427],[300,361],[338,351],[335,334],[332,315],[328,295],[325,276],[290,284],[274,288]],
    [[379,365],[391,348],[423,299],[449,325],[459,339],[469,356],[475,373],[479,391],[481,408],[483,426],[499,457],[484,478],[466,499],[449,515],[426,531],[407,496],[350,488],[352,473],[381,452],[405,421],[399,374]]])
  {
    slab(loop.map(rel),.001,.019,0xaea594,lit)
    foil(kit,loop.map(rel),2.655,[-43,167])
  }
  const item=kit.end()
  surfaces(item.group,['砂','白石']);surfaces(item.group,[lit],{fill:.16})
  const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  for(const m of item.group.children){
    const shader=m.material.fragmentShader
    if(m.name==='発光面')m.material.fragmentShader=shader.replace(last,`
      float localLamp=(1.-smoothstep(36.,61.,dist));
      result+=localLamp*(.15+power*1.57)*vec3(1.,.864,.7);
      ${last}`)
    if(m.name==='普通')m.material.fragmentShader=shader.replace(last,`
      if(power>.001 && dist<58.){
        vec2 q=P.xz-vec2(-57.8183046,150.704559);
        float u=dot(q,vec2(.99998,-.006445));
        float v=dot(q,vec2(.006445,.99998));
        float spread=1.-smoothstep(.52,2.28,abs(v-17.25));
        float rooms=1.-smoothstep(.72,1.76,min(abs(u-11.5),abs(u-19.18)));
        result+=power*(1.-smoothstep(34.,58.,dist))*base*vec3(.272,.245,.212)*spread*rooms;
      }
      ${last}`)
  }
  item.passage=(x,z)=>{
    if(Math.abs(x+43)>11||Math.abs(z-167)>11)return false
    const p=inv(x,z)
    if(inside(p,west)||inside(p,east)||thresholds.some(loop=>inside(p,loop)))return true
    return gaps.some(([P,Q])=>{
      const [u,v]=P,[a,b]=Q,l=Math.hypot(a-u,b-v)
      const d=((p[0]-u)*(a-u)+(p[1]-v)*(b-v))/l
      return d>4.2&&d<l-4.2&&Math.abs((p[0]-u)*(b-v)-(p[1]-v)*(a-u))/l<15
    })
  }
  return item
}
export const mirage={build,groups:[88,60],
  replaces(x,y,z){
    if(x< -51||x> -34||z<158||z>176)return false
    const [u,v]=inv(x,z)
    return gaps.some(pair=>pair.some(([a,b])=>Math.hypot(a-u,b-v)<1.14))
  }
}
