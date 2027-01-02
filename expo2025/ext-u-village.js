// フューチャーライフヴィレッジ（24-1、設計 KOMPAS）の壁と屋根。写真を貼っていた面を実物の素材へ置き換える（担当U、U01）。
// 根拠: 協会の360度実写 254〜259、設計者の竣工写真（真上、通り側、中庭側）。円い壁は黒い石を詰めた蛇籠、
// 高い切妻と中庭の小さな3棟は白い膜、その下にのぞく低い屋根は灰色の立てはぜ葺き。
import {reskin,skin,skinMaterial} from './ext-common-u-skin.js'
const white=[.70,.70,.685],zinc=[.262,.275,.292],clear=[.15,.162,.168],dark=[.092,.095,.106],rim=[.40,.41,.42]
// [最初の面, 最後の面, 膜か, 棟線の向き(度), 面の傾き2つ(法線)と通る点]
const roofs=[
 [354,423,1,17.9],[424,520,1,91.9],[564,672,0,127.4],[673,717,0,100],[1071,1140,1,124.7],[1201,1238,0,41],
 [1278,1388,0,160.4],[1444,1520,1,149.2],[1712,1825,1,96.4],[1828,1896,0,81.1],[1972,2041,1,77.3],
 [2346,2401,0,21.3],[2403,2474,1,46.1],[2578,2628,1,58.1],[2781,2850,1,176.2],[2967,3001,0,162.1],
 [3005,3073,1,150.9],[3151,3229,1,172.2],[3283,3323,0,60]
]
// 円い壁の中心と半径。面の番号ごとに、実測の折れ線へ合わせた値。
const rounds=[
 [496,520,-607.8,-638.1,5.6],[718,739,-602.94,-643,4.48],[1071,1118,-613.8,-614.6,5.2],[1141,1199,-614.3,-613.7,4.2],
 [1239,1266,-620.63,-609.81,3.74],[1267,1277,-618.78,-613.07,2],[1278,1353,-622.62,-618.15,4.03],[1354,1377,-626.53,-615.48,7.44],[1389,1411,-624.74,-614.07,5.56],[1412,1423,-626.51,-613.96,6.08],[1424,1443,-625.93,-612.32,5.07],
 [1902,1948,-603.83,-602.67,4.86],[2546,2577,-603.78,-615.8,3.23],[2851,2855,-602.71,-619.5,8.78],[2856,2889,-599.85,-624.15,3.71],[2890,2901,-598.6,-624.12,2.61],[2902,2913,-599.68,-622.8,4.43],[2914,2966,-593.68,-629.26,4.82],
 [3044,3051,-589.11,-636.47,7.32],[3077,3150,-588.46,-635.94,6.35],[3238,3282,-586.32,-625.28,6.03],[3326,3345,-581.14,-632.27,4.41]
]
const row=(t,i)=>t.find(r=>i>=r[0]&&i<=r[1])
const across=(P,n,f=1)=>{const l=Math.hypot(n[0],n[2])||1;return P.map(p=>[p[1],f*(n[0]*p[2]-n[2]*p[0])/l])}
// 格納庫の脇の低い棟（253番、254番）。黒い横格子の壁、平らな屋根、手前は明るいコンクリートの段。
function annex(P,n){
 const hi=Math.max(...P.map(p=>p[1]))
 if(hi<.9)return {kind:skin.concrete,color:[.40,.40,.39],a:1.8,b:.9,frame:{type:Math.abs(n[1])>.45?'plan':'wall',angle:.59}}
 if(Math.abs(n[1])>.45)return {kind:skin.seam,color:[.13,.135,.145],a:.45,frame:{type:'plan',angle:.59}}
 return {kind:skin.slat,color:[.040,.038,.040],a:.105,b:.80,c:.03,uv:across(P,n)}
}
// 四角い2階建て。254番で見える上端は濃い灰色の帯、その下は白っぽい板。それより下は写真に写らず、上と同じ板とした推定。
function office(i,P,n){
 const frame={type:Math.abs(n[1])>.45?'plan':'wall',angle:.59}
 if(i>3483)return Math.abs(n[1])>.45?{kind:skin.paint,color:[.20,.205,.215],frame}:{kind:skin.slat,color:[.23,.235,.24],a:.11,b:.32,c:.05,frame}
 if(Math.abs(n[1])>.45)return {kind:skin.seam,color:[.30,.31,.32],a:.45,frame}
 return {kind:skin.panel,color:[.43,.44,.45],a:.9,b:2.75,c:.008,frame,cut:[5.75,{kind:skin.panel,color:[.085,.09,.10],a:1.8,b:9,c:.006}]}
}
// 中庭の通り抜けの棟は、既存の部品にある夜の照明（KOMPASの竣工夕景に合わせた値）を引き継ぐ。
const passageGlow=`
  vec2 passage=P.xz-vec2(-615.29812,-626.68567);
  float outside=dot(passage,vec2(-.945444,-.325918)),sideways=dot(passage,vec2(-.325918,.945444));
  float radial=length(vec2(sideways,outside*.91)),inner=1.-smoothstep(2.94,3.25,radial);
  float spot=exp(-1.34*(outside-2.03)*(outside-2.03))+exp(-1.42*(outside+.35)*(outside+.35));
  result+=power*vec3(.447,.276,.112)*(.164*exp(-.26*(outside-2.6)*(outside-2.6))+inner*(.25+.94*spot)*(.45+.55*smoothstep(0.,2.85,P.y)));`
// 通り抜けの棟の軒裏と屋根の縁に届く夜の明かり。元の材質（village-passage.js）と同じ式。
const eaveGlow=`
  if(P.y>3.37&&P.y<5.61&&abs(P.x+615.29812)<4.5&&abs(P.z+626.68567)<4.5){
   vec2 edge=P.xz-vec2(-615.29812,-626.68567);
   float aim=dot(edge,vec2(-.945444,-.325918)),arc=length(vec2(dot(edge,vec2(-.325918,.945444)),.86*aim));
   result+=power*(1.-smoothstep(.035,.57,n.y))*vec3(.46,.29,.114)*(1.-smoothstep(3.16,4.08,arc))*(.26+.66*smoothstep(1.,3.8,aim));
  }`
const within=(c,x,z,a,b)=>{const X=c[0]-x,Z=c[2]-z;return Math.abs(X*.8308+Z*.5565)<a&&Math.abs(-X*.5565+Z*.8308)<b}
// 格納庫: 白い膜の屋根、灰白の板、高さ3.8〜5mの窓の列。近景の壁は village-eaves などの部品が作るので、ここでは作らない。
const hangar=up=>{
 if(up)return {kind:skin.membrane,color:white,a:5,frame:{type:'plan',angle:33.8*Math.PI/180}}
 const board={kind:skin.panel,color:[.62,.63,.63],a:5,b:9,c:.02}
 return {...board,frame:{type:'wall'},cut:[3.8,{kind:skin.glass,color:[.62,.63,.63],a:2.4,b:3.4,c:.55,cut:[5,board]}]}
}
// ギャラリーWEST（ウエスト）。近景は専用の部品が作るので、離れた時の2つの形だけに使う。
const gallery=up=>up?{kind:skin.slat,color:[.42,.37,.31],a:.42,b:.62,c:.1,frame:{type:'plan',angle:33.8*Math.PI/180}}:{kind:skin.slat,color:[.24,.085,.05],a:.12,b:.97,c:.01,frame:{type:'wall'}}
// 通り抜けの棟。近景では village-passage.js が壁と屋根を作る。外形だけの時は塞がった元の形に張る。
const passageShell=(P,n)=>Math.abs(n[1])>.45?{kind:skin.membrane,color:white,a:2.5,frame:{type:'plan',angle:17.9*Math.PI/180}}
 :Math.min(...P.map(v=>v[1]))>2.9?{kind:skin.paint,color:white,frame:{type:'wall'}}
 :{kind:skin.gabion,color:[.5,.5,.5],a:.135,b:.1,c:.5,frame:{type:'cyl',x:-615.298,z:-626.686,r:3.3,normal:true}}
// 近景は2通りある。歩いて近づいた時の組み立てと、150〜242mで外形だけを読む時（meshes.exteriorOnly。館内と部品が付かない）。
// 後者は壁の開口も抜けていないので、張る面を別に持つ。
export function villageSkin(meshes,light){
 const src=meshes.find(o=>o.userData.label==='3-24-0')
 if(!src||src.geometry.index.count!==10536)return
 // 屋根の縁の帯は、屋根の面からの下がりで上下を決める。
 const p=src.geometry.attributes.position,I=src.geometry.index.array
 const planes=new Map()
 for(const r of roofs){
  const list=[]
  for(let i=r[0];i<=r[1];i++){
   const q=[0,1,2].map(k=>I[3*i+k]);if(q[1]===q[2])continue
   const [A,B,C]=q.map(j=>[p.getX(j),p.getY(j),p.getZ(j)])
   const e=B.map((v,k)=>v-A[k]),f=C.map((v,k)=>v-A[k])
   const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   if(l>.6&&Math.abs(n[1]/l)>.8)list.push([A,n])
  }
  planes.set(r,list)
 }
 const drop=(r,v)=>{let m=9;for(const [A,n] of planes.get(r)){const y=A[1]-(n[0]*(v[0]-A[0])+n[2]*(v[2]-A[2]))/n[1];if(Math.abs(y-v[1])<Math.abs(m))m=y-v[1]}return m}
 reskin(src,light,'U01 円い棟の壁と屋根'+(meshes.exteriorOnly?'（外形だけ）':''),({i,P,n,c})=>{
  if(meshes.exteriorOnly&&within(c,-562,-681.5,15.5,13.7))return hangar(Math.abs(n[1])>.3)
  if(meshes.exteriorOnly&&i<306)return gallery(Math.abs(n[1])>.45)
  if(meshes.exteriorOnly&&i<354)return passageShell(P,n)
  if(i>2628&&i<2779)return annex(P,n)
  if(i>3361&&i<3512)return office(i,P,n)
  if(i>3345&&i<3362)return {kind:skin.paint,color:[.23,.235,.24],frame:{type:'wall'}} // 外階段の細い柱2本
  if(i>1061&&i<1066)return {kind:skin.membrane,color:white,a:5,frame:{type:'plan',angle:.59}}
  if(i<354||i>3345)return null
  const r=row(roofs,i),lo=Math.min(...P.map(v=>v[1])),hi=Math.max(...P.map(v=>v[1]))
  if(Math.abs(n[1])>.45){
   const k=r||roofs[1],frame={type:'plan',angle:k[3]*Math.PI/180}
   return k[2]?{kind:skin.membrane,color:white,a:2.5,frame}:{kind:skin.seam,color:zinc,a:.45,frame}
  }
  if(r&&lo>2.6){
   const d=P.map(v=>drop(r,v))
   if(Math.max(...d.map(Math.abs))<.62){
    const h=.32,t=Math.hypot(n[0],n[2])||1
    const uv=P.map((v,k)=>[(-n[2]*v[0]+n[0]*v[2])/t,Math.max(0,h-Math.abs(d[k]))])
    return r[2]?{kind:skin.lace,color:white,a:.24,b:h,uv}:{kind:skin.paint,color:rim,uv}
   }
  }
  const w=row(rounds,i),frame=w?{type:'cyl',x:w[2],z:w[3],r:w[4],normal:true}:{type:'wall'}
  if(lo>2.9)return {kind:skin.wave,color:clear,a:.076,b:.35,c:1.3,frame}
  // 254番: 北端の低い棟は石を詰めず、縦の細い筋のある黒い平らな壁。
  if(!w||i>=718&&i<=739)return {kind:skin.panel,color:dark,a:.45,b:6,c:.004,frame}
  return {kind:skin.gabion,color:[.5,.5,.5],a:.135,b:.1,c:.5,frame}
 },skinMaterial(light,eaveGlow))
 // 歩道側の2棟の正面（既存の部品）も同じ蛇籠にそろえる。
 const court=src.getObjectByName('風の広場から中庭へ・歩道の二つの蛇籠とガラス扉')
 reskin(court,light,'U01 歩道側の蛇籠',({uv})=>uv[0][0]<0||uv[1][0]<0||uv[2][0]<0?null:{kind:skin.gabion,color:[.5,.5,.5],a:.135,b:.1,c:.5,uv})
 const gate=src.getObjectByName('第17便153 中庭入口の二つの開口と蛇籠')
 reskin(gate,light,'U01 通り抜けの蛇籠',({uv})=>uv.some(a=>a[0]<0)?null:{kind:skin.gabion,color:[.5,.5,.5],a:.135,b:.1,c:.5,uv},skinMaterial(light,passageGlow))
}

// 離れて見る軽い形（2-…）。面の番号が近景と違うので、場所と高さで見分けて同じ素材を張る。
// [中心X, 中心Z, 広がり, 最低, 最高, 膜か, 棟線の向き(度)]
const crowns=[[-615.3,-626.7,4.7,3.8,5.7,1,17.9],[-607.4,-637.5,7,4.4,7.1,1,91.9],[-600.5,-639.9,8.5,3,5,0,127.4],[-602.7,-644.9,5.1,3,3.7,0,100],[-613.8,-615.2,6.2,4.8,7.2,1,124.7],[-620.3,-608.6,6.3,3,4.1,0,41],[-622.4,-619.4,5.5,3.4,5.3,0,160.4],[-625.2,-613.1,6.7,5.3,7.7,1,149.2],[-611.5,-604.3,6.5,4.6,7.2,1,96.4],[-605.5,-609.8,5.3,3,4.9,0,81.1],[-603.4,-601,7,6.2,8.9,1,77.3],[-592.8,-617.6,6.3,3.2,5.3,0,21.3],[-596.1,-610.8,6.1,5.2,7.7,1,46.1],[-603.7,-615.8,4,3.6,5.2,1,58.1],[-599.8,-623.9,4.3,4.4,6.2,1,176.2],[-594.9,-628.9,5.3,2.7,4.8,0,162.1],[-588.2,-635.4,7,6.2,8.9,1,150.9],[-586.4,-625.9,6.5,5.2,7.8,1,172.2],[-579.9,-632.4,5.1,3.8,4.5,0,60]]
export function villageFar(lo,light){
 lo.forEach((mesh,k)=>{
  if(!/^2-/.test(mesh.userData.label||''))return
  reskin(mesh,light,'U01 遠景の素材 '+k,({P,n,c,venue})=>{
   if(venue!==106&&(c[0]< -646||c[0]> -540||c[2]< -702||c[2]> -590))return null
   const ys=P.map(p=>p[1]),low=Math.min(...ys),high=Math.max(...ys),up=Math.abs(n[1])>.45
   const plan=a=>({type:'plan',angle:a*Math.PI/180})
   if(venue===109){
    return hangar(up)
   }
   if(venue===106)return gallery(up)
   if(venue!==107&&venue!==108&&venue!==0)return null
   if(up&&high<.3)return {kind:skin.concrete,color:[.40,.40,.39],a:1.8,b:1.8,frame:plan(33.8)}
   if(within(c,-578,-647,9,7.2))return office(3400,P,n)
   if(c[2]< -657)return annex(P,n)
   if(c[0]> -598&&c[2]< -641)return up?{kind:skin.seam,color:[.50,.505,.51],a:.45,frame:plan(33.8)}:{kind:skin.panel,color:dark,a:.45,b:6,c:.004,frame:{type:'wall'}}
   let best=null,d=9
   for(const r of crowns){
    const q=Math.hypot(c[0]-r[0],c[2]-r[1])/r[2]
    if(q<d&&(up?low>r[3]-.35&&high<r[4]+.35&&q<1.1:q<1.15&&high<r[4]+.3)){d=q;best=r}
   }
   if(up)return best&&!best[5]?{kind:skin.seam,color:zinc,a:.45,frame:plan(best[6])}:{kind:skin.membrane,color:white,a:2.5,frame:plan(best?best[6]:90)}
   if(low>2.6&&high-low<.75)return {kind:skin.paint,color:white,frame:{type:'wall'}}
   if(low>3)return {kind:skin.wave,color:clear,a:.076,b:.35,c:1.3,frame:{type:'wall'}}
   if(!best)return {kind:skin.panel,color:dark,a:.45,b:6,c:.004,frame:{type:'wall'}}
   return {kind:skin.gabion,color:[.5,.5,.5],a:.135,b:.1,c:.5,frame:{type:'cyl',x:best[0],z:best[1],r:best[2]*.8}}
  })
 })
}
