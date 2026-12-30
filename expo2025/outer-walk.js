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
function addFence(S,start,end,offset,last){
 const {bar,post,wire,stop}=S
 const point=(s,y,dx=0)=>at(s)(offset(s)+dx,y,true)
 const seq=along(start,end)
 for(let i=1;i<seq.length;i++){
   const a=seq[i-1],b=seq[i],p=point(a,0),q=point(b,0)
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
 const offset=d=>d<291?0:d<391?.61*(d-291)/100:d<870?.61:d<933?.61*(933-d)/63:d<1100?0:.74
 for(const [lo,hi] of [[m.内側金網,m.分岐],[m.西の金網,1213.08]]){
   const seq=span(lo,hi,76)
   for(let j=1;j<seq.length;j++)grille('場内道路の金網',S=>{
     addFence(S,seq[j-1],seq[j],offset,j===seq.length-1)
   })
 }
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
