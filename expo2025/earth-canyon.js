// トイレ4「土の峡谷」。位置は竣工図と点群の壁面で求めた。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
const X=-241.128207,Z=-282.416934,a=.026356506,b=.017168276
const scale=Math.hypot(a,b),t=Math.atan2(b,a)
const world=(x,z)=>[X+a*x-b*z,Z+b*x+a*z]
const rel=([x,z])=>world(x,z)
const inv=(x,z)=>[((x-X)*a+(z-Z)*b)/(scale*scale),((z-Z)*a-(x-X)*b)/(scale*scale)]
const point=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
const earth=0xb77d61,rose=0xc69176,soil=0xa3674d,cedar=0x965a3d,ash=0x332d2b
const arc=(u,v,r,m,n,N)=>Array.from({length:N+1},(_,j)=>{
 const w=m+(n-m)*j/N
 return [u+r*Math.cos(w),v+r*Math.sin(w)]
})
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ4・土の峡谷',-238,-266,17,ground)
  const {strip,slab,box,pipe}=kit
  const {urinals,pottery}=ceramicFixtures(kit,p=>p.map(k=>k*scale),(x,y,z)=>point(x/scale,y,z/scale))
  function panels(ps,top,thickness=.1,color=earth,kind='普通'){
    for(let i=1;i<ps.length;i++)strip(rel(ps[i-1]),rel(ps[i]),null,top,thickness,color,kind,true)
  }
  function wall(ps,h=2.19,w=.49){
    panels(ps,h,w,soil,'積層')
    for(let i=1;i<ps.length;i++)strip(rel(ps[i-1]),rel(ps[i]),h-.014,h+.003,w-.11,0x59473a)
  }
  function field(x,z,x2,z2,y,width,depth,height,color,kind='普通'){
    const [u,v]=world(x,z)
    box(u,y,v,width,height,depth,t+Math.atan2(z2-z,x2-x),color,kind)
  }
  function bank(x0,x1,z,z2,n,h){
    const w=(x1-x0)/n
    for(let j=0;j<=n;j++){
      const l=x0+w*j
      panels([[l,z],[l,z2]],h,.101,rose)
      if(j===n)break
      const p=l+.047/scale,q=l+w-.047/scale
      strip(world(p,z),world(q,z),null,2.135,.036,ash,'普通',true)
      strip(world(p,z),world(q,z),2.135,h,.078,rose)
      const d=Math.sign(z-z2)
      strip(world(p+.37,z+d*.8),world(q-.37,z+d*.8),.027,2.122,.021,cedar)
      pipe(point(q-2.49,.93,z+d*1.25),point(q-2.49,1.045,z+d*1.25),.013,0x554035,'鋼板')
    }
  }
  function slope(ps,ys,col,depth=.112){
    const low=ps.map(([u,v],i)=>point(u,ys[i]-depth,v)),high=ps.map(([u,v],i)=>point(u,ys[i],v))
    const tri=[0,1,2,0,2,3,4,6,5,4,7,6]
    for(let i=0;i<4;i++){const j=(i+1)%4;tri.push(i,i+4,j,j,i+4,j+4)}
    kit.surface([...low,...high],tri,col)
  }
  const floor=[[29,220],[552,220],[551,252],...arc(551,339,85,-1.57,2.69,29),[466,370],[469,441],[552,471],[551,612],[175,612],[175,532],[100,532],[29,433]].map(rel)
  slab(floor,.001,.013,0xc6957d)
  const west=[[29,220],[29,433],[100,532],[175,532]]
  panels(west,2.079,.107,earth)
  panels([[29,230],[521,230]],2.46,.512,soil,'積層')
  wall([[29,369],[171,369],[184,372]],2.144,.47)
  wall([[133,449],[151,454],[243,454],[319,405],[393,454],[421,454],[435,461]],2.137,.58)
  wall([[409,369],[463,369]],2.088,.481)
  wall([[313,387],[313,336],[318,307]],2.156,.379)
  panels([[319,236],[319,304]],2.49,.135)
  panels([[175,532],[175,612],[551,612],[551,532]],2.734,.393,soil,'積層')
  wall([[558,613],[581,604],[612,566]],1.23,.485)
  bank(30,261,296,240,8,2.52)
  bank(377,521,296,240,5,2.52)
  bank(175,319,532,603,5,2.767)
  bank(319,493,532,603,2,2.767)
  bank(493,551,532,603,1,2.767)
  slope([[28,219],[526,219],[526,314],[28,314]],[2.54,2.54,3.163,3.163],rose)
  slope([[172,506],[564,506],[564,616],[172,616]],[3.67,3.67,2.897,2.897],rose)
  for(const [x0,x1,z,h]of [[30,261,296,2.52],[377,521,296,2.52],[175,551,532,2.767]]){
    strip(world(x0,z),world(x1,z),h-.064,z===532?3.403:2.947,.097,earth)
  }
  // 中央柱の上で開く多角形の屋根。各稜線を曲面化せずに残す。
  const inner=arc(319,406,18,Math.PI/12,Math.PI/12+2*Math.PI,12)
  const canopy=arc(330,399,114,Math.PI/12,Math.PI/12+2*Math.PI,12)
  const shaft=inner.map(rel)
  slab(shaft,0,2.376,earth)
  panels(inner,2.37,.036,earth)
  for(let i=0;i<12;i++)slope([inner[i],inner[i+1],canopy[i+1],canopy[i]],[2.461,2.461,3.568,3.568],rose,.135)
  // 円弧壁、上部の丸い天窓、内側の器具列を独立させる。
  const innerArc=arc(551,339,86,-1.571,2.69,43)
  const outerArc=arc(551,339,114,-1.571,2.69,43)
  const cap=arc(565,335,33,-1.571,2.69,43)
  const eave=arc(561,335,124,-1.571,2.69,43)
  for(let i=0;i<43;i++){
    const p=[innerArc[i],innerArc[i+1],outerArc[i+1],outerArc[i]]
    slab(p.map(rel),0,2.592,i%2===0?soil:0x9a6049,'積層')
    strip(rel(innerArc[i]),rel(innerArc[i+1]),.011,1.119,.021,0xcfcac0)
    kit.collide(rel(innerArc[i]),rel(innerArc[i+1]),.042)
    kit.collide(rel(outerArc[i]),rel(outerArc[i+1]),.04)
    slope([cap[i],cap[i+1],eave[i+1],eave[i]],[3.462,3.462,2.61,2.61],earth,.118)
  }
  const end=arc(565,335,33,2.69,Math.PI*1.5,20)
  const endR=arc(565,335,72,2.69,Math.PI*1.5,20)
  for(let i=0;i<20;i++)slope([end[i],end[i+1],endR[i+1],endR[i]],[3.462,3.462,3.034,3.034],earth)
  panels([[521,241],[551,241]],2.596,.748,earth)
  const us=arc(551,339,86,-1.068,2.393,9)
  for(let i=0;i<9;i++){
    urinals(us[i],us[i+1],1,.016)
    const th=-1.068+(i+.5)*3.461/9
    const pos=r=>point(551+Math.cos(th)*r,1.83,339+Math.sin(th)*r)
    pipe(pos(86.2),pos(84.4),.084,0x603721)
    pipe(pos(84.4),pos(83.2),.059,0xffb35a,'発光面')
  }
  // 手洗いの丸い基台。背面の立ち上がりは現地の黒い水栓。
  for(const [x,z,angle]of [[291,351,0],[291,376,0],[333,351,Math.PI],[333,376,Math.PI],[289,448,-2.13],[352,450,-1.03],[369,461,-1.03]]){
    const p=(r,y)=>point(x+r*Math.cos(angle)/scale,y,z+r*Math.sin(angle)/scale)
    pipe(p(0,.019),p(0,.142),.222,rose,'普通',18)
    pipe(p(0,.124),p(0,.793),.275,soil,'積層',24)
    pipe(p(0,.788),p(0,.824),.276,rose,'普通',24)
    pipe(p(0,.824),p(0,.826),.17,ash,'普通',24)
    const rings=[]
    for(const [r,y]of [[.174,.816],[.171,.847],[.148,.848],[.091,.775],[.012,.762]])rings.push(arc(x,z,r/scale,0,Math.PI*2,18).slice(0,-1).map(([u,v])=>point(u,y,v)))
    pottery(rings,ash)
    pipe(p(.221,.824),p(.221,1.019),.012,ash)
    pipe(p(.221,1.019),p(.084,1.019),.012,ash)
    kit.collide(world(x-1,z),world(x+1,z),.522)
  }
  // 円弧壁の前から見た棟端。壁と案内板に接する片持ちの下向き灯具を分離。
  const face=551+.1965/scale
  const xPlate=face+.011/scale
  strip(world(xPlate,541.5),world(xPlate,560.5),1.208,1.745,.024,0xe9bf97)
  const fixture=(d,y)=>point(face+d/scale,y,551)
  pipe(fixture(-.004,2.36),fixture(.028,2.36),.067,ash)
  pipe(fixture(.022,2.36),fixture(.159,2.36),.018,0x696264,'鋼板')
  pipe(fixture(.159,2.39),fixture(.132,2.234),.052,0x827869,'鋼板')
  pipe(fixture(.132,2.234),fixture(.131,2.227),.04,0xffda94,'発光面')
  // 中庭の対面洗面。小さな琥珀色の壁灯は個室の扉や円弧壁から離す。
  for(const z of [351,376])for(const sign of [-1,1]){
    const p=(r,y)=>point(313+sign*r/scale,y,z)
    pipe(p(.18,1.821),p(.245,1.821),.082,0x693d25)
    pipe(p(.244,1.821),p(.296,1.821),.069,0xffb960,'発光面')
  }
  const item=kit.end()
  const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  for(const m of item.group.children){
    const shader=m.material.fragmentShader
    if(m.name==='発光面')m.material.fragmentShader=shader.replace(last,`
      float localLamp=(1.-smoothstep(36.,61.,dist));
      result+=localLamp*(.15+power*1.57)*vec3(1.23,.635,.189);
      ${last}`)
    if(m.name==='普通'||m.name==='積層')m.material.fragmentShader=shader.replace(last,`
      if(power>.001 && dist<58.){
        vec2 dv=P.xz-vec2(-241.128207,-282.416934);
        vec2 q=vec2(dot(dv,vec2(.026356506,.017168276)),dot(dv,vec2(-.017168276,.026356506)))/.0009894151;
        float reach=1.-smoothstep(35.,58.,dist);
        float cone=max(.15,(2.36-P.y)*.78+.12);
        float signLight=(1.-smoothstep(.035,.39,abs(q.x-557.25)*.03145))
          *(1.-smoothstep(2.21,2.35,P.y))*(1.-smoothstep(.09,cone+.09,abs(q.y-551.)*.03145));
        float eave=(1.-smoothstep(4.,58.,abs(q.y-532.)))*smoothstep(315.,515.,q.x)*(1.-smoothstep(551.,555.,q.x));
        float sink=(1.-smoothstep(5.,26.,abs(q.x-313.)))*(1.-smoothstep(3.,22.,abs(abs(q.y-363.5)-12.5)))*(1.-smoothstep(.08,1.55,abs(P.y-1.82)));
        float canopy=(1.-smoothstep(84.,118.,length(q-vec2(324.,402.))))*smoothstep(2.23,2.6,P.y)*max(0.,-n.y);
        result+=reach*power*(.047+.94*base)*vec3(1.,.79,.31)*(.93*signLight+.36*eave+.39*sink+.38*canopy);
      }
      ${last}`)
  }
  for(const m of item.group.children)if(m.name==='積層'){
    m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;',`
      float layer=(P.y+.003*(sampleGrit.g-.5))/.022;
      float weight=1.-smoothstep(.21,.72,fwidth(layer));
      float bead=cos(layer*6.283185);
      float clayGrain=texture2D(grain,vec2(P.x*.81+P.z*.75,P.y*.69)).r;
      base*=.71+.54*clayGrain-.154*weight*bead;
      gloss=.038;`)
  }
  item.passage=(x,z)=>{
    if(Math.abs(x+238)>14||Math.abs(z+266)>14)return false
    const [u,v]=inv(x,z)
    return u>29&&u<550&&v>239&&v<531&&(v<433||u>100)||Math.hypot(u-551,v-339)<86
  }
  return item
}
export const clay={build,groups:[32],
  replaces(x,y,z){return x> -248.48&&x< -228.17&&z> -276.48&&z< -256.41&&y<4.08}
}
