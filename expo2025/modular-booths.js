// W41 トイレ5。平面図の輪郭を会期中の点群に合わせる。
// 符号は出入口が開く向き。四方の個室と共用の大屋根は別の構造。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
const X=76.227977,Z=-371.036441,a=.0538549245,b=.0159691291
const scale=Math.hypot(a,b),t=Math.atan2(b,a)
const world=(x,z)=>[X+a*x-b*z,Z+b*x+a*z]
const rel=p=>world(...p)
const local=(x,z)=>[((x-X)*a+(z-Z)*b)/scale**2,((z-Z)*a-(x-X)*b)/scale**2]
const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
const red=0xca3036,orange=0xd75c30,gold=0xeb9c34,blue=0x145277,navy=0x13416b,ink=0x28262a
const modules=[
 [46,390,73,451,'e',4,red],[78,339,138,366,'s',4,red],[142,390,168,451,'w',4,navy],[73,475,100,536,'e',4,orange],
 [209,402,238,461,'w',3,red],[168,493,216,536,'e',1,gold],[259,339,301,387,'s',1,gold],[301,493,350,536,'w',1,blue],
 [334,322,393,351,'s',3,red],[321,418,350,477,'e',3,orange],[424,354,455,419,'w',3,gold],[424,493,483,522,'n',3,red],
 [513,375,542,435,'e',3,navy],[541,461,570,520,'e',3,orange],[562,345,626,376,'s',3,red],[626,461,689,493,'n',3,blue],
 [663,370,692,430,'e',3,orange]
]
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ5・独立した個室群',90,-342,28,ground)
  const {strip,box,pipe,collide,slab,surface}=kit
  const {urinals}=ceramicFixtures(kit,p=>p.map(v=>v*scale),(x,y,z)=>pt(x/scale,y,z/scale))
  const rectangle=(x1,z1,x2,z2)=>[[x1,z1],[x2,z1],[x2,z2],[x1,z2]]
  // 地表直上の反射色による舗装境界。個室の間の灰色の通路は共通の面。
  const pavement=[0xacb1b5,0xc73c48,0xd96a49,0xeab259,0x358fc3]
  slab(rectangle(23,307,726,581).map(rel),.001,.009,pavement[0])
  for(const [x,z,u,v,k]of [
   [25,332,150,374,4],[150,332,249,376,3],[249,332,324,400,1],
   [324,319,413,377,4],[413,319,497,353,2],[497,319,559,365,1],[559,319,638,399,4],[638,319,724,443,3],
   [25,374,94,461,2],[135,376,249,400,1],[135,400,246,472,1],
   [288,400,362,483,3],[413,353,495,446,2],[495,366,559,447,3],
   [25,461,114,577,1],[145,472,241,577,4],[272,483,371,568,1],[399,478,503,568,3],
   [503,447,577,561,1],[610,443,719,560,2]
  ]){
    const pts=rectangle(x,z,u,v).map(([i,j])=>pt(i,.012,j))
    surface(pts,[0,2,1,0,3,2],pavement[k])
  }
  // 断面で確認できる鉄骨の縁とポリカーボネートの面。
  function frame(from,to,r,color){
    const [x,y,z]=from,[u,h,v]=to
    const w=Math.hypot(x-u,z-v)
    if(Math.abs(y-h)<.002&&w>.001)box((x+u)/2,y,(z+v)/2,w,r,r,Math.atan2(v-z,u-x),color)
    else pipe(from,to,r*.58,color,'普通',4)
  }
  function roof(at,w,d,h0,h1,n,m,color,bottom,r,wide){
    const p=(j,k,y)=>{const [x,z]=at(j*w,k*d);return pt(x,y??h0+(h1-h0)*k,z)}
    const cor=[p(0,0),p(1,0),p(1,1),p(0,1)]
    surface(cor,[0,2,1,0,3,2],0xe9eae6,'透光板')
    for(let j=0;j<=n;j++)frame(p(j/n,0),p(j/n,1),r,color)
    for(let k=0;k<=m;k++)frame(p(0,k/m),p(1,k/m),k===0||k===m?r:r*.53,color)
    for(const [i,j,k,l,div]of [[0,0,1,0,n],[1,0,1,1,m],[1,1,0,1,n],[0,1,0,0,m]]){
      const a=p(i,j,bottom),b=p(k,l,bottom)
      frame(a,b,r,color)
      if(Math.max(h0+(h1-h0)*j,h0+(h1-h0)*l)-bottom>.041){
        surface([a,b,p(k,l),p(i,j)],[0,1,2,0,2,3],0xdfe1df,'透光板')
        for(let q=0;q<div;q++){
          const u=i+(k-i)*q/div,v=j+(l-j)*q/div
          const a=p(u,v,bottom),b=p(u,v)
          if(Math.abs(a[1]-b[1])>.012)frame(a,b,r*.71,color)
        }
      }
    }
    if(wide){
      // 高い方の立上がりは三段。両側の桟は勾配に沿って短くなる。
      const edge=h0>h1?0:1
      for(const k of [1,2]){
        const h=bottom+(Math.max(h0,h1)-bottom)*k/3
        frame(p(0,edge,h),p(1,edge,h),.03,color)
        for(const i of [0,1])frame(p(i,edge,h),p(i,(h-h0)/(h1-h0),h),.03,color)
      }
      // 高さ約3.9mの反射線と各ユニット端を結ぶ。
      const u=color===red?[25/141,66/141,110/141]:color===blue?[24/121,61/121,98/121]:[23/131,66/131,107/131]
      const v=color===red?[25/143,72/143,120/143]:color===blue?[23/120,61/120,98/120]:[23/133,66/133,108/133]
      for(const i of u)frame(p(i,0,bottom),p(i,1,bottom),r*.91,color)
      for(const j of v)frame(p(0,j,bottom),p(1,j,bottom),r*.91,color)
      for(const i of [u[0],u[2]])for(const j of [v[0],v[2]]){
        const [x,z]=at(i*w,j*d)
        const [xx,zz]=world(x,z)
        box(xx,(bottom+3.75)/2,zz,.111,bottom-3.75,.111,t,color)
        frame(p(i,j,bottom),p(u[1],v[1],bottom),.048,color)
      }
    }
  }
  // 平面図の壁からの出。正は入口側、負は背面側。10・14・15は地表まで連続する。
  const overhang=[-20,18,20,19,20,12,10,11,19,-19,-24,-19,-20,19,-24,-24,20]
  const roofPaint=[red,blue,gold,navy,navy,orange,orange,gold,blue,red,gold,orange,orange,red,red,blue,gold]
  const slopes=[]
  function canopy(P,span,depth,div,index,steep){
    const over=overhang[index],paint=roofPaint[index]
    const high=over<0?depth:0,low=over<0?over:depth+over
    const top=3.75,base=2.55,end=steep?.046:base
    const q=(u,v,h=top+(end-top)*v)=>P(u*span,high+(low-high)*v,h)
    const sheet=(a,b,c,d)=>surface([a,b,c,d],[0,1,2,0,2,3],0xe4e3dd,'透光板')
    // 塗装された一枚勾配の面、流れに沿った継ぎ材、天端と軒先。
    surface([q(0,0),q(1,0),q(1,1),q(0,1)],[0,1,2,0,2,3],paint,'縦板')
    for(let i=0;i<=div;i++)frame(q(i/div,0),q(i/div,1),i===0||i===div?.089:.042,paint)
    frame(q(0,0),q(1,0),.083,paint)
    frame(q(0,1),q(1,1),.079,steep?0x474549:paint)
    if(!steep){
      const wall=over>0?depth:0
      frame(P(0,wall,base),P(span,wall,base),.102,paint)
    }
    sheet(q(0,0,base),q(1,0,base),q(1,0),q(0,0))
    for(let i=0;i<=div;i++)frame(q(i/div,0,base),q(i/div,0),.082,paint)
    for(let k=0;k<3;k++){
      const h=base+(top-base)*k/3
      frame(q(0,0,h),q(1,0,h),k?.025:.102,paint)
    }
    for(const u of [0,1]){
      if(steep){
        // 側板の下辺と中桟。背後に直立した箱を残さない。
        surface([q(u,0,.009),q(u,0),q(u,1,.009)],[0,1,2],paint,'縦板')
        for(const k of [1,2]){
          const h=top*k/3
          frame(q(u,0,h),q(u,1-k/3,h),.059,paint)
        }
        frame(q(u,0,end),q(u,1),.069,paint)
      }else{
        surface([q(u,0,base),q(u,0),q(u,1)],[0,1,2],0xe4e3dd,'透光板')
        frame(q(u,0,base),q(u,1),.102,paint)
        frame(q(u,0,(base+top)/2),q(u,.5),.032,paint)
      }
    }
  }
  // 平面図の各ブース。左から4つの開いたユニットは壁掛小便器16台。
  for(const [index,[x0,z0,x1,z1,f,n,color]] of modules.entries()){
    const along=f==='e'||f==='w'
    const span=along?z1-z0:x1-x0,depth=along?x1-x0:z1-z0
    const at=(d,r)=>f==='e'?[x0+r,z0+d]:f==='w'?[x1-r,z1-d]:f==='s'?[x1-d,z0+r]:[x0+d,z1-r]
    const p=(d,r)=>rel(at(d,r)),P=(d,r,y)=>{const [x,z]=at(d,r);return pt(x,y,z)}
    const h=2.5,steep=index===10||index===14||index===15
    const divide=(a,b,w=.072,c=color,kind='普通')=>strip(p(...a),p(...b),.008,h,w,c,kind,true)
    if(steep){
      const lo=overhang[index]
      for(const k of [0,span])collide(p(k,lo),p(k,depth),.08)
      collide(p(0,lo),p(span,lo),.08)
      const [u,v]=at(0,lo),[x,z]=at(span,depth)
      slopes.push([Math.min(u,x),Math.min(v,z),Math.max(u,x),Math.max(v,z)])
      for(let j=0;j<=n;j++){
        const k=j*span/n
        strip(p(k,depth-1),p(k,depth),.008,h,.08,color,'普通',true)
      }
    }else{
      divide([0,0],[span,0],.072,color,'縦板')
      for(let j=0;j<=n;j++)divide([j*span/n,0],[j*span/n,depth],.08,color,j===0||j===n?'縦板':'普通')
    }
    if(index<4){
      // 正面材の白い人物記号。現地に見える縦長の板を独立させる。
      for(let j=1;j<n;j++){
        const m=span*j/n
        strip(p(m-1.108,depth+.41),p(m+1.108,depth+.41),.025,h-.078,.058,color,'普通',true)
        pipe(P(m,depth+.938,1.66),P(m,depth+1.005,1.66),.019,0xf0e9dd)
        for(const e of [-1,1]){
          pipe(P(m+.20*e,depth+.968,1.614),P(m+.23*e,depth+.968,1.482),.0076,0xf0e9dd)
          pipe(P(m+.48*e,depth+.968,1.611),P(m+.48*e,depth+.968,1.538),.0071,0xf0e9dd)
        }
      }
      // 小便器の扉は内開き。開いた映像に合わせ、戸先を各間仕切りの内側に収める。
      for(let j=0;j<n;j++){
        const k=span*j/n+.055/scale
        const width=span/n-2.22
        strip(p(k,depth-.7-width),p(k,depth-.7),.039,2.23,.032,color,'普通',true)
      }
      strip(p(0,.773),p(span,.773),.017,1.11,.018,color)
      urinals(at(span,0),at(0,0),n,.051)
    }else{
      for(let j=0;j<n;j++){
        const a=j*span/n+.83,b=(j+1)*span/n-.83
        const single=n===1,reverse=index===7
        const w=single?1.082/scale:b-a
        const l=single?(reverse?a+.65:b-w-.65):a,m=l+w
        const face=depth-(single?[.16,.14,.13][index-5]/scale:0)
        if(single){
          // 広い扉は片寄せ。袖壁から引き込んだ両側の見込みと上枠を閉じる。
          divide([0,depth],[l,depth],.057,color,'縦板')
          divide([m,depth],[span,depth],.057,color,'縦板')
          for(const k of [l,m])divide([k,face-.7],[k,depth],.054)
          if(!reverse){
            // 入口右の上下二つの取付部。表示の文字や図は加えない。
            const s=l-2.13
            for(const [y,w]of [[1.95,.82],[1.16,.56]]){
              strip(p(s-w,depth+.69),p(s+w,depth+.69),y-.057,y+.057,.025,0xded9cc)
              strip(p(s-w*.58,depth+.94),p(s+w*.58,depth+.94),y-.033,y+.033,.009,0xadaaa3)
            }
          }
          const step=(depth-face)*scale
          strip(p(l,(depth+face)*.5),p(m,(depth+face)*.5),2.244,h,step+.04,color)
        }else strip(p(l,depth),p(m,depth),2.244,h,.056,color)
        strip(p(l,face-.7),p(m,face-.7),.021,2.244,.029,ink,'普通',!single)
        strip(p(l+.2,face),p(m-.2,face),.037,2.225,.03,color,'普通',single)
        const u0=single&&!reverse?m-1.96:l+1.96
        pipe(P(u0,face+.89,.826),P(u0,face+.89,1.168),.012,0xafa79a,'鋼板')
        for(const y of [.826,1.168])pipe(P(u0,face+.25,y),P(u0,face+.89,y),.012,0xafa79a,'鋼板')
      }
    }
    canopy(P,span,depth,n===1?2:n,index,steep)
  }
  roof((j,k)=>[48+k,426+j],141,143,4.035,5.565,4,6,red,3.895,.115,true)
  roof((j,k)=>[326+j,395+k],121,120,4.028,5.54,4,4,blue,3.897,.115,true)
  roof((j,k)=>[519+j,353+k],131,133,5.566,4.017,4,4,gold,3.914,.115,true)
  // 壁面を向いたときの右方向、屋外側。平面の取付位置は点群と会期の映像を照合。
  const taps=[
    [168,440,0,-1,1],
    [73,482,0,1,1],[73,497,0,1,1],[73,512,0,1,1],[87,536,1,0,1],
    [168,502,0,1,1],[168,524,0,1,.71],[350,525,0,-1,1],[350,504,0,-1,.71],
    [435,522,1,0,1],[454,522,1,0,1],[473,522,1,0,1],
    [513,386,0,1,1],[513,405,0,1,1],[513,425,0,1,1]
  ]
  const points=[],faces=[]
  for(const [x,z,u,v,h] of taps){
    const vertex=(a,b,c)=>pt(x+(a*u-b*v)/scale,h+c,z+(a*v+b*u)/scale)
    // 取付座から曲がりまで断面を共有。内部で接する円盤は作らない。
    function tube(rings,n=6){
      const start=points.length
      for(const [i,[a,b,c,r,angle=0]] of rings.entries()){
        const k=start+i*n
        for(let j=0;j<n;j++){
          const t=j*2*Math.PI/n,s=r*Math.sin(t)
          points.push(vertex(a+r*Math.cos(t),b+s*Math.sin(angle),c+s*Math.cos(angle)))
          if(i){
            const m=k+j,next=k+(j+1)%n
            faces.push(m-n,next-n,next,m-n,next,m)
          }
        }
        if(i===0||i===rings.length-1)for(let j=1;j<n-1;j++){
          if(i===0)faces.push(k,k+j+1,k+j)
          else faces.push(k,k+j,k+j+1)
        }
      }
    }
    const down=Math.PI/2
    tube([[0,.033,0,.031],[0,.057,0,.03],[0,.062,0,.011],[0,.212,0,.011],
      [0,.237,-.011,.011,down/2],[0,.247,-.036,.011,down],[0,.247,-.063,.012,down]],10)
    tube([[.119,.033,0,.03],[.119,.064,0,.029],[.119,.09,0,.018]],8)
    tube([[.119,.087,0,.006,down],[.119,.087,-.081,.006,down]])
    tube([[-.147,.033,.04,.014],[-.147,.093,.04,.014]])
    tube([[-.147,.09,.076,.009,down],[-.147,.09,.047,.009,down],
      [-.147,.09,.045,.026,down],[-.147,.09,-.114,.026,down]],8)
  }
  surface(points,faces,0xc8c7bc,'鋼板')
  const item=kit.end()
  const steel=item.group.getObjectByName('鋼板').geometry
  const extra=faces.length,update=item.update
  item.update=p=>{
    update(p)
    const near=(p.x-90)**2+(p.z+342)**2+p.y**2<46*46
    steel.setDrawRange(0,steel.index.count-(near?0:extra))
  }
  // 縦の細い折りは、1画素を下回るときは陰影を平均して遠景のちらつきを抑える。
  for(const m of item.group.children)if(m.name==='縦板'){
    m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;',`
      // 方位を固定し、隣接画素の法線の丸めが波板の位相に入るのを避ける。
      vec2 u=vec2(.95873935,.28428658),v=vec2(-u.y,u.x);
      vec2 along=abs(dot(n.xz,u))>abs(dot(n.xz,v))?v:u;
      float l=dot(P.xz-vec2(90.,-342.),along)/.032;
      float weight=(1.-smoothstep(.087,.275,fwidth(l)))*smoothstep(.09,.26,length(n.xz));
      float ridge=6.2831853*fract(l);
      base*=.914+.124*tile+weight*(.038*cos(ridge)-.018);
      n=normalize(n+vec3(along.x,0.,along.y)*(.054*weight*sin(ridge)));`)
  }
  for(const m of item.group.children)if(m.name==='透光板'){
    const mat=m.material
    mat.transparent=true
    mat.depthWrite=false
    mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
      vec2 board=vec2(P.x+P.z*.81,P.y);
      float flute=cos(board.x*366.)*(1.-smoothstep(.006,.021,fwidth(board.x)));
      base*=.91+.056*flute;
      gloss=.187;`).replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);','gl_FragColor=vec4(clamp(haze(result,P),0.,16.),.57);')
  }
  // 写真集の5・17枚目に写る東側の軒下と高窓。個室の内側と軒先からの
  // 回り込みを区別し、手前の青い急勾配と金具には光を通さない。
  for(const m of item.group.children){
    if(m.name==='鋼板')continue
    const mat=m.material,glass=m.name==='透光板'
    const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),'
    mat.fragmentShader=mat.fragmentShader.replace(end,`
    if(power>.001){
      vec2 rel=P.xz-vec2(76.227977,-371.036441);
      vec2 plan=vec2(dot(rel,vec2(.95873935,.28428658)),dot(rel,vec2(-.28428658,.95873935)))/.0561727;
      float u=plan.x,v=plan.y;
      float upper=smoothstep(3.76,3.89,P.y);
      float yellow=smoothstep(509.,516.,u)*(1.-smoothstep(652.,663.,u));
      float blue=smoothstep(315.,326.,u)*(1.-smoothstep(451.,459.,u));
      float front=(1.-smoothstep(31.,36.,abs(v-490.5)))*smoothstep(535.,540.,u)*(1.-smoothstep(591.,603.,u));
      float side=(1.-smoothstep(31.,34.,abs(u-453.5)))*smoothstep(468.,472.,v)*(1.-smoothstep(523.,533.,v));
      float left=(1.-smoothstep(25.,39.,abs(v-514.)))*smoothstep(279.,288.,u)*(1.-smoothstep(353.,371.,u));
      float back=yellow*(1.-smoothstep(445.,463.,v))+blue*(1.-smoothstep(455.,482.,v));
      float high=smoothstep(2.46,2.6,P.y);
      ${glass?`
      float cell=max(max(front,side),max(.80*left,.77*back));
      float trans=mix(cell,blue*.43+yellow*.70,upper);
      float strength=trans*(1.-.31*abs(n.y))*(.76+.34*(1.-smoothstep(2.6,3.75,P.y)));
      vec3 warm=mix(vec3(1.,.70,.48),vec3(1.,.89,.75),upper*blue);
      result+=power*warm*strength*1.13;`:`
      float line=front*exp(-.018*(u-573.)*(u-573.));
      float openings=front*smoothstep(550.,570.,u)+side*smoothstep(507.,522.,v);
      float roofFace=smoothstep(.12,.58,n.y)*high;
      float hood=front*high*smoothstep(.03,.47,-n.y);
      float cover=(yellow*.48+blue*.25)*upper;
      float wall=mix(.44,1.,smoothstep(.08,2.58,P.y));
      float enclosure=front+side*.68+left*.66+back*.46;
      float shade=mix(enclosure*.23+openings*.44+line*.27+hood*.69,cover,upper);
      float floorLight=(1.-smoothstep(.03,.12,P.y))*(.077+.29*(1.-smoothstep(.0,1.,length((plan-vec2(565.,505.))/vec2(92.,65.))))+.38*(1.-smoothstep(.1,1.,length((plan-vec2(430.,521.))/vec2(83.,60.)))));
      float bounce=shade*mix(wall,.094,roofFace)+floorLight;
      vec3 warm=mix(vec3(1.69,.80,.349),vec3(1.16,1.015,.72),smoothstep(.02,.15,P.y));
      float warmLine=line*exp(-6.*abs(P.y-2.52))*(1.-roofFace);
      float blueSlope=smoothstep(606.,625.,u)*smoothstep(445.,460.,v);
      float skyTint=blueSlope*(.35+.44*max(n.y,0.))*smoothstep(.02,.6,P.y);
      float scatter=blueSlope*max(n.y,0.)*.130*smoothstep(.10,.95,P.y);
      float taps=side*smoothstep(506.,522.,v)*max(0.,-dot(n.xz,vec2(.28428658,-.95873935)));
      float ribs=(.5+.5*cos((v-461.)*.319485))*line;
      result+=power*(base*(warm*(bounce+.12*ribs+.22*taps)+vec3(.89,.72,.61)*skyTint)+vec3(1.,.60,.28)*warmLine*(.86+.97*ribs)+vec3(1.,.92,.85)*scatter);`}
    }
    `+end)
  }
  // 低い屋根の背面も室の内側。周縁には通常の歩行半径を適用。
  const blocked=item.block
  item.block=(x,z)=>{
    if(blocked(x,z))return true
    if(Math.abs(x-96)>15||Math.abs(z+341)>13)return false
    const [u,v]=local(x,z)
    return slopes.some(([l,t,r,b])=>u>=l&&u<=r&&v>=t&&v<=b)
  }
  item.passage=(x,z)=>{
    if(Math.abs(x-90)>23||Math.abs(z+342)>17)return false
    const [u,v]=local(x,z)
    return u>24&&u<725&&v>308&&v<578
  }
  return item
}
export const blocks={groups:[2],build,replaces(x,y,z){return x>69.7&&x<109&&z> -352&&z< -332&&y<6.07}}
