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
 [46,390,73,451,'e',4,red],[78,339,138,366,'s',4,orange],[142,390,168,451,'w',4,navy],[73,475,100,536,'e',4,orange],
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
      // 高さ約3.9mの反射線と各ユニット端を結ぶ。
      const u=color===red?[24/141,66/141,109/141]:color===blue?[24/121,61/121,98/121]:[23/131,66/131,109/131]
      const v=color===red?[24/143,72/143,120/143]:color===blue?[23/120,61/120,98/120]:[23/133,66/133,109/133]
      for(const i of u)frame(p(i,0,bottom),p(i,1,bottom),r*.91,color)
      for(const j of v)frame(p(0,j,bottom),p(1,j,bottom),r*.91,color)
      for(const i of [u[0],u[2]])for(const j of [v[0],v[2]]){
        const [x,z]=at(i*w,j*d)
        const [xx,zz]=world(x,z)
        box(xx,(bottom+2.776)/2,zz,.111,bottom-2.776,.111,t,color)
        frame(p(i,j,bottom),p(u[1],v[1],bottom),.048,color)
      }
    }
  }
  // 平面図の各ブース。左から4つの開いたユニットは壁掛小便器16台。
  for(const [index,[x0,z0,x1,z1,f,n,color]] of modules.entries()){
    const along=f==='e'||f==='w'
    const span=along?z1-z0:x1-x0,depth=along?x1-x0:z1-z0
    const at=(d,r)=>f==='e'?[x0+r,z0+d]:f==='w'?[x1-r,z1-d]:f==='s'?[x1-d,z0+r]:[x0+d,z1-r]
    const p=(d,r)=>rel(at(d,r)),P=(d,r,y)=>{const [x,z]=at(d,r);return pt(x,y,z)}
    const h=n===1?2.74:2.836
    const divide=(a,b,w=.072,c=color,kind='普通')=>strip(p(...a),p(...b),.008,h,w,c,kind,true)
    divide([0,0],[span,0],.072,color,'縦板')
    for(let j=0;j<=n;j++)divide([j*span/n,0],[j*span/n,depth],.08,color,j===0||j===n?'縦板':'普通')
    if(index<4){
      // 正面材の白い人物記号。現地に見える縦長の板を独立させる。
      for(let j=1;j<n;j++){
        const m=span*j/n
        strip(p(m-1.108,depth+.41),p(m+1.108,depth+.41),.025,2.758,.058,color,'普通',true)
        pipe(P(m,depth+.938,1.66),P(m,depth+1.005,1.66),.019,0xf0e9dd)
        for(const e of [-1,1]){
          pipe(P(m+.20*e,depth+.968,1.614),P(m+.23*e,depth+.968,1.482),.0076,0xf0e9dd)
          pipe(P(m+.48*e,depth+.968,1.611),P(m+.48*e,depth+.968,1.538),.0071,0xf0e9dd)
        }
      }
      urinals(at(span,0),at(0,0),n,.051)
    }else{
      for(let j=0;j<n;j++){
        const a=j*span/n+.83,b=(j+1)*span/n-.83
        const w=n===1?1.082/scale:b-a
        const l=(a+b-w)/2,m=l+w
        if(n===1){
          divide([a,depth],[l,depth],.057)
          divide([m,depth],[b,depth],.057)
        }
        strip(p(l,depth-.7),p(m,depth-.7),.021,2.244,.029,ink,'普通',true)
        strip(p(l,depth),p(m,depth),2.244,h,.056,color)
        strip(p(l+.2,depth),p(m-.2,depth),.037,2.225,.03,color)
        const u0=l+1.96
        pipe(P(u0,depth+.89,.826),P(u0,depth+.89,1.168),.012,0xafa79a,'鋼板')
        for(const y of [.826,1.168])pipe(P(u0,depth+.25,y),P(u0,depth+.89,y),.012,0xafa79a,'鋼板')
      }
    }
    // 大屋根の下で重なる小屋根は、測点で高い側が確認できる範囲だけ傾ける。
    const highOut=[0,9,10,12].includes(index)
    const lo=n===1?2.844:3.11,hi=n===1?3.85:3.759
    roof(at,span,depth,highOut?lo:hi,highOut?hi:lo,n===1?3:n,2,color,h,.048,false)
  }
  roof((j,k)=>[48+k,426+j],141,143,4.035,5.565,4,6,red,3.895,.115,true)
  roof((j,k)=>[326+j,395+k],121,120,4.028,5.54,4,4,blue,3.897,.115,true)
  roof((j,k)=>[519+j,353+k],131,133,5.566,4.017,4,4,gold,3.914,.115,true)
  const item=kit.end()
  // 縦の細い折りは、1画素を下回るときは陰影を平均して遠景のちらつきを抑える。
  for(const m of item.group.children)if(m.name==='縦板'){
    m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;',`
      float l=dot(P.xz,vec2(n.z,-n.x))/.095;
      float aa=max(.001,fwidth(l));
      float rib=1.-smoothstep(.035,.115+aa*.4,abs(fract(l)-.5));
      base*=.92+.138*tile-.182*rib*(1.-smoothstep(.19,.58,aa));`)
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
  item.passage=(x,z)=>{
    if(Math.abs(x-90)>23||Math.abs(z+342)>17)return false
    const [u,v]=local(x,z)
    return u>24&&u<725&&v>308&&v<578
  }
  return item
}
export const blocks={groups:[2],build,replaces(x,y,z){return x>69.7&&x<109&&z> -352&&z< -332&&y<6.07}}
