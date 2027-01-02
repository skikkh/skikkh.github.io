import {thinParts} from './thin-parts.js'
import {eastRoad,roadwayLimits} from './bus-east-road.js'
import {eastShuttle} from './bus-east.js'
import {eastGroups} from './bus-east-group.js'
import {busStops} from './bus-stops.js'
import {avenueFittings} from './avenue-fittings.js'
import {taxiStand} from './taxi-stand.js'
import {taxiAccess} from './taxi-access.js'
import {edging} from './yume-coast.js'
import {westBusSection,westStopApron} from './yumeshima-road.js'
import {wirePanel} from './vertiport-edge.js'
import {measuredRails} from './outer-detail.js'
import {streetPosts,pavementOpenings} from './outer-posts.js'
import {northOffset,northCuts,northGate} from './ext-i-north-gate.js'
// 9月の東→西外周歩道。実測座標、会期中の記録との対応は統合.mdを参照。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {contacts} from './contacts.js'
import {route} from './path.js'
import {openChains,outerDetail} from './outer-fence-plan.js'
import {edges,marks as m,foot,fromStation,toWest,openings} from './outer-line.js'

const V=(x,y,z)=>new T.Vector3(x,y,z)
const floor=.016,iron=0x302f30,bronze=0x28282a,white=0xf1ede3,red=0xf24120,silver=0xb3b7ba
const east=(x,z,y=0)=>V(556.63-.77591*x+.63085*z,y,-147.41-.63085*x-.77591*z)
const stations=[]
let s=0
for(const [x,z,u,v] of edges){
 const a=V(x,0,z),b=V(u,0,v),c=a.clone().lerp(b,.5)
 if(stations.length)s+=c.distanceTo(stations.at(-1).c)
 stations.push({a,b,c,s})
}
function at(d){
 const i=Math.max(1,stations.findLastIndex(t=>t.s<d)+1)
 const h=stations[Math.min(i,stations.length-1)],l=stations[Math.min(i-1,stations.length-2)]
 const t=T.MathUtils.clamp((d-l.s)/(h.s-l.s),0,1)
 const a=l.a.clone().lerp(h.a,t),b=l.b.clone().lerp(h.b,t),n=b.clone().sub(a).normalize()
 return (q,y=0,left=false)=>(left?b:a).clone().addScaledVector(n,q).setY(y)
}
function along(a,b){
 return [a,...stations.map(t=>t.s).filter(d=>d>a+.005&&d<b-.005),b]
}
function span(a,b,step){
 const count=Math.max(1,Math.round((b-a)/step))
 return Array.from({length:count+1},(_,j)=>a+(b-a)*j/count)
}
// 駅から西へだけ案内する。通れない折点を飛ばして車道に出ることはしない。
export function westbound(allowed,gate=false){
 const points=[...fromStation,...foot,...(gate?toWest:[])]
 const result=[]
 let here={x:points[0][0],z:points[0][1]}
 if(!allowed(here.x,here.z))return []
 for(const [x,z] of points.slice(1)){
   const start=here,k=Math.ceil(Math.hypot(start.x-x,start.z-z)/12)
   for(let j=1;j<=k;j++){
     const next={x:start.x+(x-start.x)*j/k,z:start.z+(z-start.z)*j/k}
     const trail=route(here,next,allowed)
     if(!trail.length||Math.hypot(next.x-trail.at(-1).x,next.z-trail.at(-1).z)>.06)return []
     result.push(...trail)
     here=trail.at(-1)
   }
 }
 return result
}
function barriers(){
 const cells=new Map()
 const key=(x,z)=>Math.floor(x/8)+Math.floor(z/8)*512
 function stop(a,b,r,active){
   const p=b.x-a.x,q=b.z-a.z,len=p*p+q*q,margin=r+.245
   const test=(x,z)=>{
     if(active&&!active())return false
     x-=a.x;z-=a.z
     const t=len?T.MathUtils.clamp((x*p+z*q)/len,0,1):0
     return (x-t*p)**2+(z-t*q)**2<margin**2
   }
   for(let i=Math.floor((Math.min(a.x,b.x)-margin)/8);i<=Math.floor((Math.max(a.x,b.x)+margin)/8);i++)
   for(let j=Math.floor((Math.min(a.z,b.z)-margin)/8);j<=Math.floor((Math.max(a.z,b.z)+margin)/8);j++){
     const k=i+j*512
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(test)
   }
 }
 return {stop,block(x,z){return cells.get(key(x,z))?.some(test=>test(x,z))||false}}
}
// 金網線は実体の鋼線、舗装目地は実寸座標で微分幅を取る。
function rail(d){
 // 北側には車道と歩道の間にもう一本アスファルト帯がある。樹幹と同列の防護柵。
 const k=Math.min(1,Math.max(0,(d-316)/78),Math.max(0,(933-d)/29))
 return .325+k*(3.71-.25*Math.max(0,(d-805)/100))
}
function paving(group,light){
 const pos=[],tex=[],index=[]
 function strip(a,b,r,l,kind,y=floor){
   const seq=along(a,b)
   for(let j=0;j<seq.length;j++){
     const d=seq[j],p=at(d),lo=r(p,d),hi=l(p,d),k=pos.length/3
     pos.push(lo.x,y,lo.z,hi.x,y,hi.z)
     // U.yの整数百位を材種とし、横距離は各帯の実幅
     tex.push(d,kind*100,d,kind*100+lo.distanceTo(hi))
     if(j)index.push(k-2,k,k-1,k-1,k,k+1)
   }
 }
 const outer=p=>p(0),inner=p=>p(0,0,true)
 strip(0,m.舗装開始,outer,inner,0)
 const partition=(p,d)=>p(Math.max(.01,rail(d)-.31))
 strip(m.舗装開始,m.西の舗装端,outer,partition,0)
 strip(m.舗装開始,m.西の舗装端,partition,inner,1)
 strip(m.西の舗装端,m.西広場,outer,inner,0)
 // 駅裏の黄線と乗車側の路肩は bus-east-road.js で引く。歩道外側の幹線は維持。
 const [first,last]=roadwayLimits
 const bus=(a,b,w)=>strip(a,b,inner,p=>p(w,0,true),2,.011)
 bus(m.内側金網,stations[first].s,7.45)
 bus(stations[last].s,m.分岐,8.3)
 // 外周道路の標準断面は車道15m、両脇は各7.5m（歩道と自転車道の合計）。
 strip(m.外壁端,1171.31,outer,(p,d)=>p(d<180?-15.5:d<m.分岐?-15:-8),3,.01)
 strip(m.西通路,1294.65,outer,p=>p(1.42),6,.023)
 strip(m.横断部-6.9,m.西広場,p=>p(-10),outer,5,.011)
 // 本体の広場舗装はX=-421以西で有効になるので、その境界まで連結する。
 const west=(x,z)=>V(-589.42-.83236*x+.55424*z,0,-286.1-.55424*x-.83236*z)
 const k=pos.length/3
 for(const x of [-137,-122.75])for(const z of [121.63,99.83]){
   const p=west(x,z);pos.push(p.x,.014,p.z);tex.push(x,121.63-z)
 }
 index.push(k,k+2,k+1,k+1,k+2,k+3)
 strip(m.車列脇,m.環道,inner,p=>p(6.5,0,true),5,.01)
 strip(m.環道,1213.08,inner,p=>p(.85,0,true),0)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 geometry.setIndex(index)
 geometry.computeVertexNormals()
 const material=light.material(17,null,[1,1,1])
 material.fragmentShader=material.fragmentShader.replace('vec3 base=tint*col;',`
  float band=floor(U.y*.01);
  float across=mod(U.y,100.);
  vec2 st=vec2(U.x,across);
  vec2 pix=max(fwidth(st),vec2(.00001));
  float grit=texture2D(grain,P.xz*.81).g;
  vec3 base=vec3(.292,.294,.309)*(.888+.221*grit);
  if(band==1.){
    vec2 tile=st/vec2(.2,.1);
    vec2 id=floor(tile);
    vec2 rim=min(fract(tile),1.-fract(tile))*vec2(.2,.1);
    float seed=fract(52.982*fract(dot(id,vec2(.06711056,.00583715))));
    float rock=seed<.18?.553:(seed<.49?.593:.618);
    rock=mix(rock,.598,smoothstep(.036,.20,max(pix.x,pix.y)));
    float joint=min(smoothstep(.002-pix.x*.44,.002+pix.x*.44,rim.x),smoothstep(.002-pix.y*.44,.002+pix.y*.44,rim.y));
    base=mix(vec3(.34),vec3(rock*.931,rock*.942,rock*.975),mix(joint,.96,smoothstep(.006,.05,max(pix.x,pix.y))))*(.87+.237*grit);
  }else if(band==6.){
    base=vec3(.742,.281,.221)*(.884+.22*grit);
  }else if(band>1.){
    float line=100.;
    if(band==2.)line=min(abs(across-.17),abs(across-7.02));
    if(band==3.){
      line=abs(across-.49);
      if(st.x<999.)line=min(line,abs(across-7.51));
      if(mod(st.x,10.)<5.)line=min(line,min(abs(across-3.99),abs(across-11.02)));
      if(st.x>133.&&st.x<186.&&across>5.8&&across<7.75){
        float t=abs(fract((st.x+across)*.405)-.5);
        line=min(line,.52*t);
      }
    }
    if(band==4.)line=min(abs(across-7.56),abs(across-.4));
    vec3 ink=vec3(.925,.908,.857);
    if(band==2.&&abs(across-3.74)<.17&&st.x<1199.){
      line=abs(across-3.74); ink=vec3(.954,.609,.271);
    }
    if(band==4.&&abs(across-4.)<.26){
      line=abs(across-4.)*.41; ink=vec3(.191,.612,.535);
    }
    base=mix(base,ink,1.-smoothstep(.07-pix.y*.6,.07+pix.y*.6,line));
  }
 `)
 const mesh=new T.Mesh(geometry,material)
 mesh.name='外周の歩道と車道'
 group.add(mesh)
}
// 西ゲート南のバスの通路。VR West-18 の曲がり角と10cm測量の連続面。
// 直線の中心から金網まで3.65～3.7m、上端は約2.85m。支柱間は反射周期から約2m。
function southStopFence(section,light){
 // 06OC95860D で柱を確認し、そこから西端までは会期の正射の路肩をたどる。
 // 車窓15分10秒、金網は車道のカーブに沿わず控えのある護岸へ下りる。斜面の落差は arenaBank に合わせる。
 const row=westBusSection().map(({rim,at})=>(h,d)=>{
   const [x,z]=at(rim+.217+d)
   return new T.Vector3(x,h,z)
 })
 const corner=[[-897.8,-359.7,-.486,-.38,.925],[-889.015,-363.284,0,-.38,.925],[-887.93,-363.735,0,-.554,.832]]
 const slope=corner.map(([x,z,y,nx,nz])=>(h,d)=>new T.Vector3(x+d*nx,h+y,z+d*nz))
 // 遠景では網目を画素面積に合わせて消し、支柱と横桟は残す。区画の端の柱は次区画が持つ。
 const runs=[slope.concat(row.slice(43,47)),row.slice(46,53),row.slice(52,64),row.slice(63,71),row.slice(70,92)]
 for(const run of runs)section('西ゲート南の外周バスと草地の境',S=>{
  const xyz=[],attr=[]
  const pt=(i,h=0,d=0)=>run[i](h,d)
  let span=0
  for(let i=0;i+1<run.length;i++){
   const a=pt(i),b=pt(i+1),length=a.distanceTo(b)
   S.stop(a,b,.052)
   for(const h of [.116,1.252,2.418])S.bar.bar(pt(i,h),pt(i+1,h),.031,iron)
   for(const [low,high,bottom,top,arm] of [[.116,2.418,0,0,0],[2.418,2.84,0,.213,1]]){
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     const h=t?high:low,p=pt(i+s,h,t?top:bottom)
     xyz.push(p.x,p.y,p.z)
     attr.push(span+s*length,arm?1.997+t*.444:h,arm)
    }
   }
   const count=Math.max(1,Math.round(length/2))
   if(run===runs[0]){
     for(const h of [1.196,1.303,2.362])S.wire.bar(pt(i,h),pt(i+1,h),.013,iron)
   }
   const finalPost=run===runs.at(-1)&&i===run.length-2
   for(let j=0;j<count+Number(finalPost);j++){
    const u=j/count,c=a.clone().lerp(b,u)
    S.post(c.x,c.y+1.22,c.z,.065,2.44,.065,iron)
    S.post.bar(pt(i,2.41).lerp(pt(i+1,2.41),u),pt(i,2.85,.221).lerp(pt(i+1,2.85,.221),u),.046,iron)
    S.bar(c.x,c.y+(c.y<0?.048:.057),c.z,.167,c.y<0?.124:.111,.165,0x92918b,-Math.atan2(b.z-a.z,b.x-a.x))
   }
   span+=length
  }
  S.near.add(wirePanel(light,xyz,attr,'外周バスの金網と上端の三線'))
 })
}
// 西ゲート南②。06OC95872D の低柵。中央は West-17～19 の会期中の開いた状態を採用。
function southStopGates(section,light){
 section('西ゲート南②の黒い低柵と開いた扉',S=>{
  const xyz=[],attr=[],ink=0x252428
  function run(corners,door){
   const path=corners.map(([x,z])=>V(x,0,z))
   let span=0
   for(let i=0;i<path.length-1;i++){
    const a=path[i],b=path[i+1],length=a.distanceTo(b),yaw=-Math.atan2(b.z-a.z,b.x-a.x)
    const gate=i===door,low=gate?.109:.074,high=1.16
    S.stop(a,b,gate?.048:.035)
    const c=a.clone().lerp(b,.5)
    for(const h of gate?[low,.68,high]:[low,high]){
     S.bar(c.x,h,c.z,length,gate?.061:.026,gate?.045:.023,ink,yaw)
    }
    // 門柱は扉と固定柵で共用。扉は中桟と中央の縦枠を持つ。
    const count=gate?1:Math.max(1,Math.round(length/2))
    for(let j=0;j<count+(i===path.length-2?1:0);j++){
     const p=a.clone().lerp(b,j/count),jamb=gate||(i===door+1&&j===0)
     const w=jamb?.085:.039
     S.bar(p.x,.601,p.z,w,1.202,w,ink,yaw)
    }
    if(gate)S.bar(c.x,(low+high)/2,c.z,.046,high-low,.041,ink,yaw)
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     const p=s?b:a,h=t?high:low
     xyz.push(p.x,h,p.z)
     attr.push(span+s*length,h,0)
    }
    span+=length
   }
  }
  // 植栽側の扉の向きは実写から推定。両扉の間には網も衝突判定も張らない。
  run([...westStopApron(),[-419.10,-148.90]],2)
  run([[-413.13,-142.27],[-412.41,-139.98],[-411.90,-138.19],[-411.68,-136.34],
   [-411.67,-134.75],[-411.87,-133.07],[-412.28,-131.19],[-412.92,-129.11],
   [-413.72,-126.87],[-414.37,-124.84],[-414.94,-122.90],[-415.47,-120.98],[-416.49,-117.50]],0)
  S.near.add(wirePanel(light,xyz,attr,'西ゲート南②の低柵の金網'))
 })
}
function addFence(S,start,end,offset,last,cuts={bends:[],gate:[]}){
 const {bar,post,wire,stop}=S
 const point=(s,y,dx=0)=>at(s)(offset(s)+dx,y,true)
 // 北の門の幅（ext-i-north-gate.js）は網を張らない。折れの位置で区切る。
 const [g0=1,g1=0]=cuts.gate,inGate=d=>d>g0&&d<g1
 const seq=[...along(start,end),...cuts.bends,...cuts.gate].filter(d=>d>=start&&d<=end).sort((a,b)=>a-b).filter((d,i,q)=>!i||d-q[i-1]>.004)
 for(let i=1;i<seq.length;i++){
   const a=seq[i-1],b=seq[i],p=point(a,0),q=point(b,0)
   if(inGate((a+b)/2))continue
   stop(p,q,.058)
   for(const y of [.11,1.25,2.435])bar.bar(point(a,y),point(b,y),.033,iron)
   for(const y of [2.554,2.683,2.812])wire.bar(point(a,y,(2.44-y)*.52),point(b,y,(2.44-y)*.52),.008,iron)
   // 点群の金網面は北の路面基準から7.7～8.1m。上部の線材は歩道側へ曲げる。
   const n=Math.ceil(p.distanceTo(q)/.057)
   for(let j=0;j<n;j++){
     const d=a+(b-a)*j/n
     wire.bar(point(d,.11),point(d,2.435),.0044,iron)
   }
   for(let j=1;j<23;j++){
     const y=.11+j*2.325/23
     wire.bar(point(a,y),point(b,y),.0044,iron)
   }
 }
 const pins=span(start,end,2)
 for(const d of last?pins:pins.slice(0,-1)){
   if(inGate(d))continue
   const a=point(d,0)
   post(a.x,1.231,a.z,.065,2.462,.065,iron)
   post.bar(point(d,2.439),point(d,2.89,-.233),.049,iron)
   const b=point(d+.02,0)
   bar(a.x,.032,a.z,.175,.064,.162,0xe5e3dd,-Math.atan2(b.z-a.z,b.x-a.x))
 }
}
// 実測区間の内側だけ旧来の等間隔列を除く。外の区間は最端の実測柱で接続。
function outsideSurvey(runs){
 for(const line of measuredRails){
   const a=line[0][0],b=line.at(-1)[0]
   runs=runs.flatMap(([p,q])=>q<=a||p>=b?[[p,q]]:
     [[p,Math.min(a,q)],[Math.max(b,p),q]].filter(([x,z])=>z-x>.5))
 }
 return runs
}
function roadsidePin(S,a,yaw){
 const {bar,post}=S
 post(a.x,.44,a.z,.081,.88,.081,bronze)
 post(a.x,.806,a.z,.091,.029,.091,0x936c3a)
 post(a.x,.854,a.z,.095,.025,.095,0xb18c52)
 S.top(a.x,.897,a.z,.093,.086,.093,0x987338)
 bar(a.x,.037,a.z,.172,.074,.159,0xbabbb7,yaw)
}
const railEnds=measuredRails.flatMap(line=>[line[0],line.at(-1)])
const railBars=[[.25,.092],[.50,.089],[.75,.085]]
function surveyed(S,line){
 // 点群の横桟は柱列より車道側。柱と横桟の間は実写に沿った短い接続部。
 const p=(i,h=0)=>V(line[i][1],h,line[i][2])
 for(let i=0;i<line.length;i++){
   const a=p(i),b=p(i===line.length-1?i-1:i+1)
   const tangent=b.clone().sub(a).normalize()
   if(i===line.length-1)tangent.negate()
   const normal=V(-tangent.z,0,tangent.x)
   roadsidePin(S,a,-Math.atan2(tangent.z,tangent.x))
   S.stop(a,a,.061)
   S.contact(a.x,a.z,.172,.159,.43,-Math.atan2(tangent.z,tangent.x),floor+.005,.134)
   for(const [h,q] of railBars){
     const start=p(i,h+floor).addScaledVector(normal,q)
     S.post.bar(p(i,h+floor),start,.039,bronze)
     if(i+1===line.length||line[i][3])continue
     const end=p(i+1,h+floor).addScaledVector(normal,q)
     S.post.bar(start,end,.039,bronze)
     if(h===.50)S.stop(start,end,.042)
   }
 }
}
function roadside(S,start,end,last){
 const {post,stop}=S
 const joint=d=>railEnds.find(([s])=>Math.abs(d-s)<.001)
 const p=(d,h)=>{
   const edge=joint(d)
   if(!edge)return at(d)(rail(d),h)
   const [y,q]=h===0?[0,0]:railBars[h===.234?0:h===.491?1:2]
   return V(edge[1]+q*.286,h===0?0:y+floor,edge[2]-q*.958)
 }
 const seq=along(start,end)
 for(let j=1;j<seq.length;j++){
   const a=seq[j-1],b=seq[j]
   for(const h of [.234,.491,.747])post.bar(p(a,h),p(b,h),.039,bronze)
   stop(p(a,0),p(b,0),.061)
 }
 const pins=span(start,end,2)
 for(const d of last?pins:pins.slice(0,-1)){
   if(joint(d))continue
   const a=p(d,0),b=p(d+.04,0)
   roadsidePin(S,a,-Math.atan2(b.z-a.z,b.x-a.x))
 }
}
function yellow(S,start,end,left=true){
 const q=(d,h)=>at(d)(left?-.125:.254,h,left)
 const seq=span(start,end,2)
 for(let i=1;i<seq.length;i++){
   const a=seq[i-1]+.049,b=seq[i]-.049,r=.109
   const run=[q(a,.02),q(a,.633)]
   for(let j=1;j<=5;j++){
     const t=Math.PI*.1*j
     run.push(q(a+r*(1-Math.cos(t)),.633+r*Math.sin(t)))
   }
   for(let j=0;j<=5;j++){
     const t=Math.PI*.1*j
     run.push(q(b-r*(1-Math.sin(t)),.633+r*Math.cos(t)))
   }
   run.push(q(b,.02))
   for(let j=1;j<run.length;j++)S.post.bar(run[j-1],run[j],.043,0xf0a626)
   S.post.bar(q(a,.254),q(b,.254),.03,0xe69d21)
   S.stop(run[0],run.at(-1),.05)
 }
}

// 透かしのあるコーン。下部を抜いたスリット、反射帯と最上部の白い環を個別に組む。
function coneBody(){
 const pos=[],cols=[]
 function v(i,y,white){
   const a=i*Math.PI/24,r=.159-.207*y
   pos.push(r*Math.cos(a),y,r*Math.sin(a))
   cols.push(...(white?[1,1,1]:[1,.269,.122]))
 }
 for(const [a,b,k] of [[.037,.075,0],[.075,.176,2],[.176,.208,0],[.208,.302,2],[.302,.326,0],[.326,.424,1],[.424,.504,0],[.504,.597,1],[.597,.67,0],[.67,.703,1]]){
   for(let i=0;i<48;i++){
     if(k===2&&i%6<3)continue
     for(const [n,h] of [[i,a],[i,b],[i+1,b],[i,a],[i+1,b],[i+1,a]])v(n,h,k===1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.computeVertexNormals()
 return g
}
function cones(S,points,blue=false,base=floor){
 const {bar,stop,post,contact}=S
 const cone=blue?S.blue:S.cone
 for(let i=0;i<points.length;i++){
   const a=points[i],b=points[i+1]||points[i-1],yaw=-Math.atan2(b.z-a.z,b.x-a.x)
   bar(a.x,base+.021,a.z,.366,.042,.366,blue?0x167696:red,yaw)
   cone(a.x,base,a.z,1,1,1,0xffffff,yaw)
   contact(a.x,a.z,.364,.364,.49,yaw,base+.005,.212)
   stop(a,a,.18)
   const link=a.clone().setY(.608+base)
   post(a.x,link.y,a.z,.102,.027,.102,0x64544a)
   if(!i)continue
   const from=points[i-1].clone().setY(link.y)
   const n=2*Math.round(from.distanceTo(link)/.28)
   for(let j=0;j<n;j++)post.bar(from.clone().lerp(link,j/n),from.clone().lerp(link,(j+1)/n),.034,j%2?white:0xc93725)
   stop(from,link,.04)
 }
}
function portable(S,a,b){
 const dir=b.clone().sub(a).normalize(),length=a.distanceTo(b),yaw=-Math.atan2(dir.z,dir.x)
 const p=(d,y)=>a.clone().addScaledVector(dir,d).setY(y)
 const seq=span(0,length,2)
 for(let i=1;i<seq.length;i++){
   const x=seq[i-1]+.05,z=seq[i]-.05
   for(const u of [x,z]){
     const f=p(u,.5)
     S.post(f.x,.535,f.z,.036,1.07,.036,silver)
     S.bar(f.x,.024,f.z,.076,.048,.532,silver,yaw)
   }
   for(const y of [.146,1.067])S.post.bar(p(x,y),p(z,y),.034,silver)
   for(const u of span(x,z,.141).slice(1,-1)){
     const f=p(u,0)
     S.wire(f.x,.602,f.z,.017,.912,.017,silver)
   }
   S.stop(p(x,0),p(z,0),.047)
 }
}
// 第1・第2の連絡歩道。座標は terminal-edges の西門軸。外周歩道の既設三段柵はさらに車線を隔てた反対側。
// 黒い丸管を歩道端に、別の銀網を発電所の敷地に置く。テント前、進入車線側と発電所側は別線。
// 4月末の両方向と9月3日の横断方向。柱割・高さは写真と正射からの推定。乗降列へは延ばさない。
const westLinks230=[
 ['西連絡・第1北端',[[66.6,254.54],[-196.72,254.54],[-200.02,256.76],[-202.52,260.1]],3],
 ['西連絡・太陽光側',[[-202.52,260.1],[-202.52,430.32]],3],
 ['西連絡・テント前',[[-202.52,430.32],[-197.63,430.32],[-23.8,430.32]],3],
 ['西連絡・進入車線側',[[-208.96,255.62],[-208.96,430.32]],2]
]
const westField230=[
 ['西連絡・発電所南の網',[[59,265],[-181,265],[-193,281]]],
 ['西連絡・発電所東の網',[[-193,281],[-193,414],[-183,424]]],
 ['西連絡・発電所北の網',[[-183,424],[-24,424]]]
]
function westLinkFittings230(section,light){
 const unit=.83236**2+.55424**2
 const point=(u,v,h)=>V(-589.42+(-.83236*u+.55424*v)/unit,h,-286.1+(-.55424*u-.83236*v)/unit)
 const at=(a,b,t,h)=>point(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,h)
 function line(name,path,spacing,mesh,start){
   section(name,S=>{
     const xyz=[],attr=[]
     for(let i=1;i<path.length;i++){
       const a=path[i-1],b=path[i],p=(t,y)=>at(a,b,t,y)
       const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(len/spacing))
       const yaw=-Math.atan2(p(1,0).z-p(0,0).z,p(1,0).x-p(0,0).x)
       // 170〜260mの1本の管は、遠くから見ると奥行きの計算が乱れ、手前の壁に点線で出る。約12mずつに分けて同じ線に並べる。
       const cuts=Math.max(1,Math.ceil(len/12)),run=(put,h,w,c)=>{for(let k=0;k<cuts;k++)put.bar(p(k/cuts,h),p((k+1)/cuts,h),w,c)}
       for(let j=i===1&&start?0:1;j<=n;j++){
         const {x,z}=p(j/n,0)
         if(mesh){
           S.post(x,.934,z,.049,1.836,.049,silver)
           S.post(x,1.849,z,.053,.018,.053,greyCap)
         }else{
           S.post(x,.534,z,.067,.934,.067,bronze)
           S.post(x,.989,z,.084,.035,.084,bronze)
           S.bar(x,.113,z,.175,.045,.167,0x858681,yaw)
           S.contact(x,z,.193,.191,.33,yaw,.016,.134)
         }
       }
       if(mesh){
         // 上部に露出した支柱と細い三線。既存の金網材に斜めの実長を渡し、菱形を保つ。
         for(const h of [.111,1.521])run(S.post,h,.031,silver)
         for(const h of [1.617,1.72,1.823])run(S.wire,h,.005,silver)
         for(const [t,y]of [[0,.111],[1,.111],[1,1.521],[0,.111],[1,1.521],[0,1.521]]){
           const q=p(t,y),d=t*len,r=Math.SQRT1_2
           xyz.push(q.x,y,q.z)
           attr.push((d+y)*r,.164+(d-y)*r*(20/6.69),0)
         }
       }else{
         // 低い縁の上の三段。長辺は通し材とし、柱だけを区分ごとに配置。
         run(S.bar,.059,.11,0xbdbdb5)
         for(const [h,w]of [[.322,.036],[.613,.036],[.968,.054]])run(S.post,h,w,bronze)
       }
       S.stop(p(0,0),p(1,0),mesh?.025:.055)
     }
     if(mesh)S.near.add(wirePanel(light,xyz,attr,name+'・菱網'))
   })
 }
 const greyCap=0xb0b2b5
 for(const [i,[name,path,step]]of westLinks230.entries())line(name,path,step,false,i===0||i===3)
 for(const [i,[name,path]]of westField230.entries())line(name,path,2,true,i===0)
}
// 風の広場。曲壁の先から南西へ、06OC95770A・Bと06OC95674Bの地表から1.2mの反射列。
// 屋外軸 a,b。b=89〜94 の支柱裏への折れを直線で短絡しない。端部の開口は延ばさない。
const windEdge230=[
 [31.658,87.63],[31.662,88.72],[31.084,90.57],[31.105,92.91],[31.69,94.11],
 [31.764,136.11],[31.898,137.43]
]
function lowFence230(S,light,points,label){
   const xyz=[],attr=[],ink=0x29272a
   const low=.077,high=1.157
   let span=0
   for(let i=1;i<points.length;i++){
     const p=points[i-1],q=points[i]
     const length=p.distanceTo(q),yaw=-Math.atan2(q.z-p.z,q.x-p.x)
     const m=p.clone().lerp(q,.5)
     for(const y of [low,high])S.bar(m.x,y,m.z,length,.026,.024,ink,yaw)
     const n=Math.max(1,Math.round(length/2))
     for(let j=0;j<n+(i===points.length-1?1:0);j++){
       const a=p.clone().lerp(q,j/n)
       S.bar(a.x,.6,a.z,.048,1.2,.044,ink,yaw)
       S.bar(a.x,.038,a.z,.119,.076,.12,0x8f908c,yaw)
       S.contact(a.x,a.z,.176,.176,.37,yaw,.017,.112)
     }
     for(const [s,t]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
       const a=s?q:p,h=t?high:low
       xyz.push(a.x,h,a.z);attr.push(span+s*length,h,0)
     }
     S.stop(p,q,.035)
     span+=length
   }
   // vbI2PSUJ34s 48秒、353秒。上の縁を両側に折った黒い縦長の溶接網。端で通路を横断しない。
   S.near.add(wirePanel(light,xyz,attr,label))
   for(let i=1;i<points.length;i++){
     const [p,q]=points.slice(i-1,i+1)
     const len=p.distanceTo(q),yaw=-Math.atan2(q.z-p.z,q.x-p.x),c=p.clone().lerp(q,.5)
     for(const d of [-.029,.029])S.wire(c.x+d*Math.sin(yaw),1.172,c.z+d*Math.cos(yaw),len,.007,.007,ink,yaw)
   }
}
// 西ゲート南のH駐車場境。06OC95872D・95873D。停留所の上屋、乗降口、待機列から独立。
function parkingH230(section,light){
 const c=Math.cos(2.1),s=Math.sin(2.1)
 const locate=([u,v])=>V(-420+c*u-s*v,0,-110+s*u+c*v)
 const line=[[-12.12,-1.547],[7.5086,-6.3332],[7.545,.435]]
 section('西のH駐車場境・折れた低柵',S=>{
   lowFence230(S,light,line.map(locate),'西のH駐車場境・溶接網')
 })
}
function windRoad230(section,light,metal){
 section('風の広場・車路の低柵',S=>{
   const ink=0x29272a
   const point=([a,b])=>V(-579.94689+.83082827*a-.55652887*b,0,-680.955632+.55652887*a+.83082827*b)
   lowFence230(S,light,windEdge230.map(point),'風の広場・低柵の細線')
   // 38、39、45、48秒。灰色棟に近い二本は独立した黒い柱。単独の青コーンには横棒・白い帯がない。
   const yaw=-Math.atan2(.55652887,.83082827)
   for(const [a,b,h]of [[30.656,137.07,1.018],[32.031,138.945,.985]]){
     const p=point([a,b])
     S.post(p.x,(h-.094)/2,p.z,.177,h-.094,.177,ink)
     S.post(p.x,h-.087,p.z,.213,.136,.213,0x302f32)
     S.post(p.x,h-.013,p.z,.201,.026,.201,0x49494d)
     const r=point([a+.087,b])
     S.bar(r.x,h-.279,r.z,.043,.142,.126,0x242326,yaw)
     S.contact(p.x,p.z,.285,.285,.48,yaw,.016,.152)
     S.stop(p,p,.109)
   }
   const p=point([32.404,137.244]),blue=0x1552af
   S.bar(p.x,.022,p.z,.358,.044,.358,0x1b4586,yaw)
   const cone=batch(S.plot,metal,new T.CylinderGeometry(.014,.151,.644,16))
   cone(p.x,.366,p.z,1,1,1,blue)
   cone.add().name='ギャラリーWEST裏・青コーン'
   S.contact(p.x,p.z,.384,.384,.42,yaw,.012,.207)
   S.stop(p,p,.179)
 })
}

// 北東側の地下通路の切れ目から駐車場へ。地上写真と施工俯瞰、既存の白線の交点。
// 道路全幅や車室を解放しない。地盤と点字の形式は団体乗降側と共用。
import {kit as eastKit230,tactile as eastBlocks230,pavement as eastFloor230,at as eastPoint230} from './bus-east-parts.js'
import {fitFloor as eastGrade230} from './bus-east-grade.js'
import {approachHeight as eastHeight230} from './bus-east-access.js'
// 平坦部の長い水平材はそのまま。傾斜を跨ぐ台座・横桟を短く区切り、路面と同じ高さでつなぐ。
function eastBridgeKit230(S,light){
 const F=eastKit230(S,light),draw=F.along
 F.along=(a,b,...args)=>{
  if(Math.max(a[1],b[1])<199)return draw(a,b,...args)
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/.30)
  const p=j=>[a[0]+dx*j/n,a[1]+dz*j/n]
  for(let i=0;i<n;i++)draw(p(i),p(i+1),...args)
 }
 return F
}

function underBridge230(section,light){
 section('東高架下・二連函の外の折れ',S=>{
  const F=eastBridgeKit230(S,light)
  S.fitFloor=eastGrade230
  const ground=eastFloor230(S,light,'交通路・東高架下の歩道')
  ground.area([[-97.985,174.84],[-111.64,174.84],[-124.48,191.98],[-131.62,191.98],[-132.96,195.01],[-130.78,197.64],[-129.16,199],[-111.54,199],[-111.54,198.14],[-102.66,180.54],[-97.985,180.54]],0x565759,.011)
  ground.add()
  // 上の桁の投影は地上の通行止めに使わない。網の曲がりは平面の線分ごとに判定。
  function panels(points,green,pier=false){
   const xyz=[],attr=[],tone=green?0x318060:pier?0xbdc1c2:0x2c2c2e
   const low=green?.147:.105,high=green?1.80:pier?1.84:2.43
   let offset=0
   for(let k=1;k<points.length;k++){
    const a=points[k-1],b=points[k],du=b[0]-a[0],dv=b[1]-a[1],len=Math.hypot(du,dv)
    const mix=t=>[a[0]+du*t,a[1]+dv*t]
    const count=Math.max(1,Math.round(len/2))
    // 第1支柱は既設の終端と共有する。
    for(let j=pier&&k===1?0:1;j<=count;j++)F.pole(...mix(j/count),(high+.12)/2,.052,high+.12,tone)
    for(const m of green?[low,high]:[low,1.30,high])F.along(a,b,m,.036,.036,tone)
    if(!green&&!pier)for(let j=1;j<=3;j++)F.along([a[0],a[1]+.059*j],[b[0],b[1]+.059*j],2.55+.116*j,.008,.008,tone,true)
    if(!green&&!pier)for(let j=1;j<=count;j++){
     const [x,v]=mix(j/count)
     S.wire.bar(eastPoint230(x,v,2.55),eastPoint230(x,v+.177,2.9),.028,tone)
    }
    const blocks=Math.round(len/.60)
    if(!pier)for(let j=0;j<blocks;j++)F.along(mix(j/blocks),mix((j+.991)/blocks),green?.087:.048,green?.186:.135,green?.174:.096,green?0xd9dad8:0xd6d6d5)
    F.stop(a,b,green?.093:pier?.032:.0675)
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     const h=j?high:low,d=offset+i*len,p=eastPoint230(...(i?b:a),h)
     xyz.push(p.x,p.y+eastHeight230(p.x,p.z),p.z)
     if(green)attr.push((d+h)*.605,.164+(d-h)*.605*(20/6.69),0)
     else attr.push(d*(.05/.064),.164+(h-low)/(.105*6.69),0)
    }
    offset+=len
   }
   const panel=wirePanel(light,xyz,attr,green?'東高架下・緑のひし形網':pier?'東高架下・橋脚脇の銀網':'東高架下・黒い縦網')
   if(green)panel.material.fragmentShader=panel.material.fragmentShader.replace('vec3(.408,.423,.455)','vec3(.139,.371,.296)')
   if(pier)panel.material.fragmentShader=panel.material.fragmentShader.replace('vec3(.408,.423,.455)','vec3(.65,.68,.70)')
   S.near.add(panel)
  }
  panels([[-98,180.54],[-102.66,180.54],[-111.54,198.14],[-111.54,199.01],[-111.54,204.27]],true)
  panels([[-98,174.84],[-111.64,174.84]],false)
  // 桁の下で折れる銀網。横断口側から見た脚の前面と曲がりの奥。
  panels([[-111.64,174.84],[-124.48,191.98],[-131.62,191.98]],false,true)
  // 既設の警告面は重ねず、その外から続ける。黄線の主な折れ2か所は施工写真で合わせた。
  const walk=[[-97.984,175.648],[-104.54,175.648],[-118.41,196.14],[-125.33,196.14],[-125.33,202.87]]
  for(let j=1;j<walk.length;j++){
   const a=walk[j-1],b=walk[j],len=Math.hypot(b[0]-a[0],b[1]-a[1])
   eastBlocks230(F,a,b,[len-.14])
  }
 })
 section('東高架下・横断口と団体乗降側の手すり',S=>{
  const F=eastBridgeKit230(S,light)
  S.fitFloor=eastGrade230
  // 車路の既設白線を横断用として残す。施工時の横断を塞いだコーンや未明の規制列を固定しない。
  // 白帯に接する低い縁石。高架から横断面までの区間に限る。
  for(const [a,b]of [[[-123.54,202.36],[-122.82,202.74]],[[-122.82,202.74],[-117.24,204.04]],[[-117.24,204.04],[-111.54,204.27]]]){
   F.along(a,b,.072,.17,.126,0xd4d5cc)
   F.stop(a,b,.085)
  }
  for(const line of [
    [[-123.54,216.33],[-116.86,215.17],[-108.82,214.98]],
    [[-127.08,216.37],[-127.64,217.66],[-130.7,221.32],[-131.9,224.54],[-132.76,226.55],[-133.52,231.36],[-133.56,238.7]],
    [[-132.96,195.01],[-130.78,197.64],[-128.17,199.83],[-127.08,200.43]]
  ])for(let k=1;k<line.length;k++){
   const a=line[k-1],b=line[k],dx=b[0]-a[0],dz=b[1]-a[1]
   const n=Math.max(1,Math.round(Math.hypot(dx,dz)/2.06))
   const P=j=>[a[0]+dx*j/n,a[1]+dz*j/n]
   for(let j=k>1?1:0;j<=n;j++){
    const p=P(j)
    F.pole(...p,.477,.066,.931,0x242323)
    F.pole(...p,.956,.092,.072,0xb89244)
    F.box(...p,.043,.147,.148,.067,0x4d4c47)
    F.shade(...p,.194,.194)
   }
   for(let j=0;j<n;j++)for(const h of [.332,.687])F.along(P(j),P(j+1),h,.048,.049,0x262426)
   F.stop(a,b,.042)
  }
  // 左上屋の外。連絡屋根の既設の網の始点まで。外の歩道と屋根を横切らない。
  // 施工俯瞰の隅と基礎に合わせ、路面の標高差を支柱・網下の両方に反映。
  const green=0x277a64
  const a=[-125.58,238.7],b=[-125.58,236.67],c=[-121.31,233.66],d=[-119.70,232.18]
  const pt=(p,q,u)=>[p[0]+u*(q[0]-p[0]),p[1]+u*(q[1]-p[1])]
  const xyz=[],attr=[]
  let distance=0
  for(const [p,q,n] of [[a,b,1],[b,c,3]]){
   const l=Math.hypot(q[0]-p[0],q[1]-p[1])
   for(let j=1;j<=n;j++){
    const t=pt(p,q,j/n)
    F.pole(...t,1.008,.066,2.016,green)
    F.box(...t,.116,.219,.208,.226,0x979788)
    F.shade(...t,.271,.211)
   }
   for(const h of [.218,.982,1.947])F.along(p,q,h,.03,.04,green)
   const cuts=Math.ceil(l/.28)
   for(let j=0;j<cuts;j++)for(const [f,k] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const u=(j+f)/cuts,r=pt(p,q,u),h=k?1.947:.218
    const m=eastPoint230(...r,h),level=eastHeight230(m.x,m.z)
    xyz.push(m.x,m.y+level,m.z)
    const s=distance+l*u
    attr.push((s+h)*.605,.164+(s-h)*.605*(20/6.69),0)
   }
   distance+=l
   F.stop(p,q,.065)
  }
  const fence=wirePanel(light,xyz,attr,'東高架下・既設の緑網の折れ')
  fence.material.fragmentShader=fence.material.fragmentShader.replace('vec3(.408,.423,.455)','vec3(.122,.355,.271)')
  S.near.add(fence)
  // 伸縮する銀の格子は管理側の開口の短い範囲。横断歩道や団体乗降の開口には出さない。
  const steel=0xc9cbcb
  for(let j=0;j<6;j++){
   const p=pt(c,d,j/6),q=pt(c,d,(j+1)/6)
   for(const [h,k]of [[.16,1.66],[1.66,.16]])S.wire.bar(eastPoint230(...p,h),eastPoint230(...q,k),.024,steel)
   F.fine(...pt(p,q,.5),.91,.046,.045,.045,0x777d7f)
  }
  F.pole(...d,.90,.052,1.8,steel)
  F.stop(c,d,.041)
  // 乗降の白枠と既設柱を残して路肩の白い縁を可視化。パッドの乗降面に線や柵を延ばさない。
  for(const [p,q] of [[[-113.19,238.08],[-107.89,232.61]],[[-107.89,232.61],[-103.69,229.51]]]){
   F.along(p,q,.068,.16,.126,0xd3d3cf)
   F.stop(p,q,.08)
  }
  eastBlocks230(F,[-125.33,216.56],[-125.33,219.26],[.15,2.56])
  eastBlocks230(F,[-125.33,219.26],[-116.95,221.94],[8.64])
  eastBlocks230(F,[-116.95,221.94],[-109.82,221.94],[6.99])
  eastBlocks230(F,[-109.82,221.94],[-106.6,228.66],[7.31])
 })
}

// 夢洲の駐輪場へ続く公道の歩道。赤い帯と黒い三段の桟は車道側。
// 既設の斜面側は q=290.94 まで網・判定とも既設。その先は既設の柱と横桟の間だけ。
function bikeSidewalk230(section,light){
 const xb=-133.56,inside=-125.58
 const limits=[238.7,264.80,290.94,331.44,374.6]
 for(let i=0;i<limits.length-1;i++)section('東高架下・駐輪場沿いの外歩道'+(i+1),S=>{
  const F=eastKit230(S,light)
  S.fitFloor=eastGrade230
  const a=limits[i],b=limits[i+1],n=Math.round((b-a)/2.06)
  const P=j=>a+(b-a)*j/n
  // 写真で赤い帯を追える範囲から。上屋脇の曲がりまで一律には引かない。
  if(i>0){
   const m=eastFloor230(S,light,'交通路・駐輪場沿いの赤い帯',true)
   m.area([[xb+.19,a],[xb+2.18,a],[xb+2.18,b],[xb+.19,b]],0xad5552,.012)
   m.add()
  }
  for(let j=1;j<=n;j++){
   const v=P(j),prev=P(j-1)
   F.pole(xb,v,.467,.067,.934,0x232224)
   F.pole(xb,v,.965,.088,.072,0xb9954d)
   F.box(xb,v,.042,.145,.142,.067,0x46464b)
   F.shade(xb,v,.196,.211)
   for(const h of [.218,.509,.795])F.along([xb,prev],[xb,v],h,.043,.044,0x262526)
   F.along([xb-.085,prev],[xb-.085,v],.066,.215,.132,0xb6b7b7)
  }
  F.stop([xb,a],[xb,b],.067)
  if(i<2)return
  const xyz=[],attr=[]
  // 法面の高さが変わる境目を跨がず、網の斜線を前の区間から連続させる。
  const pieces=[a,...[292.84,312.8,359.6].filter(v=>a<v&&v<b),b]
  for(let k=1;k<pieces.length;k++)for(const [s,j]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const v=pieces[k+s-1],h=j?1.947:.22,p=eastPoint230(inside,v,h),l=v-290.94
   xyz.push(p.x,p.y+eastHeight230(p.x,p.z),p.z)
   attr.push((l+h)*.605,.164+(l-h)*.605*(20/6.69),0)
  }
  const mesh=wirePanel(light,xyz,attr,'東高架下・既設の柱の間の緑網')
  mesh.material.fragmentShader=mesh.material.fragmentShader.replace('vec3(.408,.423,.455)','vec3(.122,.355,.271)')
  S.near.add(mesh)
  F.stop([inside,a],[inside,b],.065)
 })
}

export function outerWalk(scene,light){
 const group=new T.Group()
 group.name='夢洲駅から西広場への外周歩道'
 scene.add(group)
 const metal=light.material(10,null,[1,1,1])
 // 写真では金色の頭部に暗部と空の小さな反射が並ぶ。既存の金属反射を頭部にも通す。
 const brass=light.material(10,null,[1,1,1])
 brass.fragmentShader=brass.fragmentShader.replace(')*metal*(kind==10?',')*(kind==10?')
    .replace('gloss=kind==10?.153:.077;','gloss=.62;')
 const paint=light.material(5,null,[1,1,1],true)
 const blue=coneBody(),tint=blue.getAttribute('color')
 for(let i=0;i<tint.count;i++)if(tint.getY(i)<.8)tint.setXYZ(i,.053,.493,.683)
 const wireMetal=thinParts(light.material(10,null,[1,1,1]))
 const {stop,block}=barriers(),plots=[]
 const box=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,9)
 const shape=coneBody(),cap=new T.SphereGeometry(.5,8,6)
 // 約2万本の場内道路の金網だけは、4標本の画面で追加の広がりを重ねない。
 // 斜め遠方の多重合成を避ける。単標本へ戻る時は同じ材質で被覆率を復帰。
 const prepareGrid=wireMetal.onBeforeRender
 wireMetal.onBeforeRender=(renderer,scene,camera)=>{
   const native=renderer.getRenderTarget()?.samples>1
   wireMetal.depthWrite=native
   wireMetal.blending=native?T.NoBlending:T.NormalBlending
   if(native)wireMetal.uniforms.partScale.value.set(0,0,1,1)
   else prepareGrid(renderer,scene,camera)
 }
 // 同じ部材名を使うバス停の小物や灯具は除外し、線材だけの区画から指定する。
 // 独立した縦棒と補強材には履歴の位置合わせ用の深度を残す。
 // 4.4mmの線が密集する区画は半透明部分が奥の線を塞ぐので書き込まない。
 const bars=thinParts(light.material(10,null,[1,1,1]),'bars')
 bars.depthWrite=true
 const fence=(label,build)=>section(label,build,bars)
 const grille=(label,build)=>section(label,build,wireMetal)
 function section(label,build,lines){
   const plot=new T.Group(),near=new T.Group()
   plot.name=label
   group.add(plot);plot.add(near)
   const bar=batch(plot,metal,box),post=batch(plot,metal,pipe),wire=batch(near,lines===wireMetal||lines===bars?lines:metal,box)
   const top=batch(plot,brass,cap),cone=batch(plot,paint,shape),cyan=batch(plot,paint,blue),contact=contacts(near)
   const parts={bar,post,wire,top,cone,blue:cyan,contact,stop,near,plot}
   build(parts)
   for(const [put,tag] of [[top,'金色の頭部'],[bar,'横桟・基礎'],[post,'鋼管・手摺'],[wire,'網線'],[cone,'反射コーン'],[cyan,'青コーン']]){
     const g=put.add();g.name=tag
     if(!g.count)g.removeFromParent()
   }
   const shade=contact.add()
   if(!shade.count)shade.removeFromParent()
   parts.fitFloor?.(plot)
   const bounds=new T.Box3().setFromObject(plot)
   plots.push({plot,near,bounds})
 }
 paving(group,light)
 taxiAccess(group,light,section,at,cones)
 taxiStand(section,light,cones)
 westLinkFittings230(section,light)
 windRoad230(section,light,metal)
 parkingH230(section,light)
 underBridge230(section,light)
 bikeSidewalk230(section,light)
 pavementOpenings(group,light,T,batch)
 section('外周・道路照明柱',streetPosts)
 avenueFittings(section,light)
 busStops(section,light)
 southStopFence(fence,light)
 southStopGates(section,light)
 eastRoad(section,light)
 eastShuttle(section,light,cones)
 eastGroups(section,light)
 fence('東広場臨時動線',S=>{
   portable(S,east(71.7,86),east(71.7,155.4))
   portable(S,east(71.7,155.4),east(-64.9,155.4))
   cones(S,[-41,-43,-45,-47,-49,-51,-53,-55,-57,-59].map(x=>east(x,158.15)),true,0)
 })
 // 北側の点群で路肩折点から金網までの離隔は約8m。西の狭い部分では約3.6m。
 const plain=d=>d<291?0:d<391?.61*(d-291)/100:d<870?.61:d<933?.61*(933-d)/63:d<1100?0:.74
 const offset=d=>{const b=at(d)(0,0,true),n=at(d)(1,0,true).sub(b);return northOffset(b,n)??plain(d)}
 const cuts=northCuts(d=>at(d)(offset(d),0,true),312,400)
 for(const [lo,hi] of [[m.内側金網,m.分岐],[m.西の金網,1213.08]]){
   const seq=span(lo,hi,76)
   for(let j=1;j<seq.length;j++)grille('場内道路の金網',S=>{
     addFence(S,seq[j-1],seq[j],offset,j===seq.length-1,cuts)
   })
 }
 section('北の外周道路の黒い門',S=>northGate(S,V,iron))
 // 東ゲートの北側。既設の国旗側と駅側の金網の端どうしを、携帯4社の車の背後でつなぐ。上の三線は駅側の端と同じく車道側へ倒す。
 section('東ゲート北側・車載基地局の背後の金網',S=>{
   const a=[-18.4,167.11],b=[78.5,165.67],n=48,xyz=[],attr=[]
   const p=(i,y,d=0)=>east(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n+d,y),len=p(0,0).distanceTo(p(n,0)),yaw=-Math.atan2(p(n,0).z-p(0,0).z,p(n,0).x-p(0,0).x)
   for(let i=0;i<n;i++){
     for(const y of [.116,1.252,2.418])S.bar.bar(p(i,y),p(i+1,y),.031,iron)
     for(const [low,high,bottom,top,arm] of [[.116,2.418,0,0,0],[2.418,2.84,0,.213,1]])for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
       const q=p(i+s,t?high:low,t?top:bottom);xyz.push(q.x,q.y,q.z);attr.push((i+s)*len/n,arm?1.997+t*.444:t?high:low,arm)
     }
     // 両端の柱は既設を使う。
     if(!i)continue
     const c=p(i,0);S.post(c.x,1.22,c.z,.065,2.44,.065,iron);S.post.bar(p(i,2.41),p(i,2.85,.221),.046,iron);S.bar(c.x,.057,c.z,.167,.111,.165,0x92918b,yaw)
   }
   S.stop(p(0,0),p(n,0),.052)
   S.near.add(wirePanel(light,xyz,attr,'東ゲート北側の金網と上端の三線'))
 })
 section('歩道縁石',S=>{
   const lines=[]
   for(const [a,b,w,h,left] of [[m.外壁端,1171.31,.255,.17,false],[m.分岐,m.西の金網,.212,.099,true]]){
     const seq=along(a,b).map(d=>at(d)(0,0,left))
     // 衝突判定は測線のまま。南高架橋の擁壁足元（gate-approach.js）の端面から車道側へ折り返す。
     for(let i=1;i<seq.length;i++)S.stop(seq[i-1],seq[i],w/2)
     if(!left)seq.unshift(east(-13.9,180.52+.297/2-.01))
     lines.push({points:seq.map(p=>[p.x,p.z]),width:w,top:h})
   }
   const curb=new T.Mesh(edging(lines),light.material(5,null,[.827,.82,.788]))
   curb.name='外周歩道の連続縁石'
   S.plot.add(curb)
 })
 const runs=outsideSurvey([[m.舗装開始,openings[0]-.82],...openings.map((d,i)=>[d+.82,i===openings.length-1?1171.31:openings[i+1]-.82]).filter(([a,b])=>b-a>.5),[1294.65,m.横断部-6.9]])
 const chunks=new Map()
 for(const [a,b] of runs){
   const seq=span(a,b,88)
   for(let j=1;j<seq.length;j++){
     const k=Math.floor(seq[j-1]/88)
     if(!chunks.has(k))chunks.set(k,[])
     chunks.get(k).push([seq[j-1],seq[j],j===seq.length-1])
   }
 }
 for(const list of chunks.values())section('車道側の三段柵',S=>{
   for(const args of list)roadside(S,...args)
 })
 for(const line of measuredRails)section('北側の三段柵・実測支柱',S=>surveyed(S,line))
 section('乗場前ベルト',S=>{
   const seq=span(m.西通路,m.横断部-7.1,2.1)
   for(let j=0;j<seq.length;j++){
     const a=at(seq[j])(1.53,0)
     S.post(a.x,.037,a.z,.342,.043,.342,silver)
     S.post(a.x,.479,a.z,.056,.878,.056,silver)
     if(j){
       const b=at(seq[j-1])(1.53,0)
       const p=a.clone().lerp(b,.5)
       S.bar(p.x,.864,p.z,a.distanceTo(b),.055,.013,0x8b242c,-Math.atan2(a.z-b.z,a.x-b.x))
       S.stop(a,b,.073)
     }
   }
 })
 section('駐車場境界',S=>{
   yellow(S,m.車列脇,m.西の金網)
 })
 // 実写で手前から本数を追える範囲。未確認の間隔を埋める自動散布はしない。
 const groups=[
   ['擁壁沿い',[2,4,6,8,10,12,14,16,18,20,22,24],[.94,-.69]],
   ['構内バス側',[51,53,55,57,59,61,63,65,67,69,71],[.96,-1.41]],
   ['交差部',[165,167,169,171,173,175,177,179,181,183,185,187],[1.05,-.62]],
   ['駅裏曲線',[211,213,215,217,219,221,223,225,227,229,231,233],[2.22,-.71]],
   ['北側の直線終端',[878,880,882,884,886,888,890,892,894,896,898,900,902],[-.36]],
   ['舗装端',[936,938,940,942,944,946,948,950,952,954,956],[.91,-.48]],
   ['西の金網沿い',[1140,1142,1144,1146,1148,1150,1152,1154,1156,1158],[-.22]]
 ]
 const fenceDetail=outerDetail(T,box,(globalThis.innerWidth??1280)<800)
 for(const [name,lines] of openChains(groups))section(name,S=>{
   S.fitFloor=fenceDetail
   for(const line of lines)cones(S,line.map(([d,q])=>at(d)(q,0,q<0)))
 })
 return {block,update(p){
   for(const {plot,near,bounds} of plots){
     const r=bounds.distanceToPoint(p)
     plot.visible=r<440&&(plot.userData.taxiVisible?.()??true)
     near.visible=r<75
     plot.userData.fenceDetail?.(r)
     near.userData.westGuideFocus?.update(p,near.visible)
   }
 }}
}
