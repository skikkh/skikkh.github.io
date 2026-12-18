// Chowa-09の一列。鉢の中心と上半径・下半径・高さはm。
// 枝は親節、根元からの横位置と床からの高さmm、半径mm、葉の広がりcm。
// 見えている枝分かれと鉢形を採用。葉の一枚ごとの向き・枝の奥行きは描画近似。
const row=[
 [143.7776,119.8582,0.3608,0.3355,0.5472,0xa69e94,[[0,0,501,0,24,0],[0,18,992,-9,19,0],[1,-118,1384,24,14,11],[2,-150,2016,22,11,13],[3,-287,2522,-1,6,12],[4,-275,3088,-1,3,16],[3,-348,2211,28,6,14],[6,-598,2395,84,3,16],[2,-250,1764,-51,8,14],[8,-683,1979,-22,4,16],[9,-857,2300,-19,2,14],[1,-40,1831,-63,10,10],[11,59,2446,-76,7,14],[12,-6,3031,-50,4,14],[13,-69,3563,-14,2,18],[12,315,3170,-41,4,15],[15,467,3519,-40,2,13],[0,147,1215,-18,15,13],[17,250,1551,52,12,14],[18,377,2178,18,6,11],[19,624,2626,67,4,14],[20,617,2861,56,2,14],[18,571,1912,28,5,13],[22,877,2061,89,2,12],[17,720,1115,15,6,15],[24,1000,1506,88,2,11],[0,-239,1087,30,13,10],[26,-366,1293,8,7,13],[27,-514,1415,41,3,20],[28,-760,1333,43,2,21],[26,-481,1223,30,4,13],[30,-578,1005,73,2,10]]],
 [144.1918,120.8429,0.2560,0.2483,0.4301,0x77746c,[]],
 [144.6001,121.2184,0.2554,0.1788,0.4299,0x706f6a,[[0,0,384,0,19,0],[0,69,687,52,13,0],[1,23,1119,48,10,10],[2,8,1409,-8,6,12],[3,-151,1673,-41,3,12],[2,136,1424,21,6,10],[5,150,1671,5,4,11],[6,125,1943,7,2,10],[3,-107,1509,22,3,11],[8,-219,1475,-27,2,10],[5,277,1626,80,2,9],[1,238,877,45,5,9],[11,396,1052,115,3,10]]],
 [145.0697,122.0423,0.2181,0.1963,0.4356,0x535458,[[0,0,390,0,26,0],[0,-1,613,0,21,0],[1,-87,903,-54,16,0],[2,-221,1071,-103,10,12],[3,-297,1373,-189,5,14],[4,-374,1447,-229,2,14],[1,-176,659,-171,10,0],[6,-245,694,-340,4,8],[3,-441,1042,-168,6,14],[8,-566,1303,-262,2,13],[4,-55,1527,-83,4,10],[10,18,1738,-36,2,11],[2,25,1145,-32,7,13],[12,292,1243,60,3,11],[1,90,777,82,5,9],[14,227,841,150,3,11]]],
 [145.6743,122.6403,0.1944,0.1244,0.4308,0xd9d3c9,[[0,0,385,0,21,0],[0,-112,608,-117,17,0],[1,-177,886,-142,13,0],[2,-184,1189,-160,11,8],[3,-234,1501,-232,6,10],[4,-364,1560,-331,3,10],[5,-475,1610,-411,2,8],[3,-156,1485,-88,6,7],[7,-156,1686,-88,3,13],[7,-341,1658,-149,3,8],[2,-54,1138,-123,6,0],[10,-1,1422,-66,3,9],[11,70,1647,8,2,8],[1,-305,900,-245,7,0],[13,-493,1043,-364,5,7],[14,-615,1206,-398,2,10],[13,-348,1172,-238,3,8],[16,-452,1275,-281,2,8],[0,-80,969,-118,6,0],[18,-40,1320,-86,3,7],[1,-338,719,-267,3,8],[20,-475,802,-364,2,8]]],
 [145.9333,123.0470,0.2310,0.1894,0.4452,0x54545a,[[0,0,399,0,18,0],[0,-11,786,-13,15,0],[1,-21,1101,-38,11,27],[2,-33,1367,-95,9,26],[3,-121,1527,-186,4,23],[2,-153,1280,-119,6,19],[3,-30,1668,-19,5,26],[6,-88,1786,-124,2,19],[3,122,1569,50,4,19],[2,140,1306,57,4,18],[1,-47,1008,-82,5,20],[6,161,1722,83,3,14],[6,209,1867,110,1,10]]],
 [146.4189,123.5709,0.2611,0.2272,0.4795,0x8e8778,[[0,0,434,0,31,0],[0,13,612,44,24,0],[1,50,835,70,19,0],[2,37,1203,68,17,8],[3,55,1627,58,14,9],[4,35,1954,22,10,11],[5,27,2266,8,7,10],[6,-14,2498,-25,5,10],[7,-27,2684,-46,2,9],[1,-104,708,-115,8,0],[9,-110,884,-180,6,0],[10,-177,1109,-297,3,0],[9,-86,857,-106,3,0],[3,-14,1306,-83,9,12],[13,-100,1338,-237,5,12],[14,-185,1388,-376,2,13],[3,126,1346,220,9,12],[16,211,1365,387,3,14],[16,279,1511,450,5,14],[18,373,1624,661,3,14],[19,397,1806,706,2,12],[19,435,1467,849,3,14],[4,-133,1726,-106,8,11],[22,-189,1770,-227,4,15],[4,80,1725,172,5,9],[24,171,1758,269,3,12],[5,-122,1947,-162,6,14],[26,-266,2029,-400,3,12],[5,121,1969,142,6,12],[28,183,2063,272,3,13],[6,-157,2263,-179,3,13],[6,37,2252,176,5,11],[31,90,2316,237,2,8],[7,54,2527,77,4,11],[33,119,2683,161,2,7],[7,-61,2574,-122,2,8]]],
 [146.8204,124.1471,0.2004,0.1363,0.3982,0xd9d5cc,[]]
]
export function austriaPotsBlocked(x,z){
 if(x<143.16||x>147.32||z<119.25||z>124.65)return false
 for(const [u,v,r]of row)if((x-u)**2+(z-v)**2<(r+.22)**2)return true
 return false
}
const origin=[145.2,122]
function build(T,matte){
 const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),east=V(1,0,0)
 const tau=2*Math.PI,radial=(a,r,h)=>V(Math.cos(a)*r,h,Math.sin(a)*r)
 // 固定節と固定乱数からの頂点数。枝・葉を変える際は検算で再集計。
 const capacity=40630
 const pos=new Float32Array(capacity*3),clr=new Uint8Array(pos.length)
 const tri=[],mid=[],fine=[]
 let count=0
 let seed=142013
 const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 function pt(a,c,l=1){
  const k=count*3
  pos[k]=a.x;pos[k+1]=a.y;pos[k+2]=a.z
  clr[k]=Math.min(255,(c>>16)*l);clr[k+1]=Math.min(255,(c>>8&255)*l);clr[k+2]=Math.min(255,(c&255)*l)
  return count++
 }
 function pair(t,a,b,c,d){t.push(a,b,c,a,c,d)}
 function stick(a,b,ra,rb,tint,n,t){
  const u=b.clone().sub(a).normalize()
  const v=u.clone().cross(Math.abs(u.y)<.93?up:east).normalize(),w=u.clone().cross(v)
  const start=count
  for(let j=0;j<n;j++){
   const angle=tau*j/n,p=v.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle))
   const i=pt(a.clone().addScaledVector(p,ra),tint,.83+.12*random())
   pt(b.clone().addScaledVector(p,rb),tint,1+.11*random())
   const k=start+2*((j+1)%n)
   pair(t,i,k,k+1,i+1)
  }
 }
 function pot(i,x,z,r,b,h,c){
  const rounded=i===2||i===4||i===7,n=i===0?32:24
  const lip=i===0?.026:i===1?.023:.018
  const shape=[[0,b,.57],[.013,b+.003,.81]]
  if(rounded)shape.push([.066,b+(r-b)*.55,.94],[.172,r-.009,1])
  else shape.push([.044,b+.006,.97])
  shape.push([h-.018,r,1],[h-.002,r-.001,1.06],[h,r-.005,1.13],[h,r-lip,1.03],[h-.045,r-lip-.003,.51])
  let last
  for(const [y,d,f]of shape){
   const start=count
   for(let j=0;j<n;j++){
    const a=tau*j/n,k=(j+1)%n
    const tone=i===1?.83+.29*random():.974+.052*random()
    pt(V(x+d*Math.cos(a),y,z+d*Math.sin(a)),c,tone*f)
    if(last!==undefined)pair(tri,last+j,start+j,start+k,last+k)
   }
   last=start
  }
  const at=pt(V(x,h-.035,z),0x342619),s=at+1
  for(let j=0;j<n;j++){
   const a=tau*j/n,k=(j+1)%n
   const p=r*(.48+.23*random())
   pt(V(x+p*Math.cos(a),h-.042+.009*random(),z+p*Math.sin(a)),0x503e2d,.6+.54*random())
   tri.push(at,s+k,s+j)
   pair(tri,s+j,s+k,last+k,last+j)
  }
 }
 function leaf(t,a,v,side,dip,tone,f){
  const b=a.clone().addScaledVector(v,.47)
  b.y+=dip
  const p=pt(a,tone,f*.68)
  pt(b.clone().add(side),tone,f*.87)
  pt(a.clone().add(v),tone,f*1.13)
  pt(b.clone().sub(side),tone,f)
  t.push(p,p+1,p+2,p,p+2,p+3)
 }
 function sprays(i,o,r,c){
  // 01の疎な小葉、03・04の横枝、05の明るい葉、07の段状の房
  const layered=i===6,n=layered?10:i===4?5:i===0?8:7
  for(let j=0;j<n;j++){
   const t=j<2?tri:j<4?mid:fine,a=tau*random(),d=r*(.31+.56*random())
   const b=o.clone().add(radial(a,d,r*(random()*(layered?.74:1.33)-.41)))
   stick(o,b,.0025,.0011,0x524327,3,t)
   const length=layered?.058:i===0?.077:i===4?.052:.069
   for(let k=0;k<(layered?10:7);k++){
    const root=o.clone().lerp(b,.26+.74*k/(layered?9:6))
    const yaw=a+(k%2?1:-1)*(.33+1.19*random())
    const l=length*(.76+.58*random()),w=l*(i===0?.18:layered?.28:.295)
    leaf(t,root,radial(yaw,l,l*(random()-.31)),radial(yaw+1.57,w,w*(random()-.5)),l*.16,c,.66+.63*random())
   }
  }
 }
 function arch(t,a,yaw,len,high,end,w,c){
  const s=radial(yaw+1.57,w,0),d=radial(yaw,len,0),bend=.038*(random()-.5)
  const f=.71+.51*random()
  let last
  for(let k=0;k<=6;k++){
   const q=k/6
   const p=a.clone().addScaledVector(d,q*(.54+.46*q)).addScaledVector(s,bend*q*q/w)
   p.y+=2*q*(1-q)*high+q*q*end
   const size=.94-q*q*.86
   const ix=pt(p.clone().addScaledVector(s,size),c,f*(.67+q*.46))
   pt(p.clone().addScaledVector(s,-size),c,f*(.83+q*.4))
   if(k)pair(t,last,ix,ix+1,last+1)
   last=ix
  }
 }
 for(let i=0;i<row.length;i++){
  const [u,v,r,b,h,c,nodes]=row[i],x=u-origin[0],z=v-origin[1]
  pot(i,x,z,r,b,h,c)
  // 第二鉢は注意書きで土の上が隠れ、枝の接続先は未確認。
  if(i===1)continue
  if(i===7){
   for(let j=0;j<164;j++){
    const a=j*2.39996,k=random(),radius=.051+.078*k
    const root=V(x,h-.047,z).add(radial(a,radius,0))
    const rise=.68+.36*random()-.062*k
    const reach=.048+.32*k+.083*random(),tip=.731-.971*k*k+.215*(random()-.5)
    // 隣の器に掛かる方向の葉先だけは、隣の鉢縁より高く保つ。
    const cover=Math.hypot(u+(radius+reach)*Math.cos(a)-row[6][0],v+(radius+reach)*Math.sin(a)-row[6][1])<row[6][2]+.05
    arch(j<28?tri:j<59?mid:fine,root,a,reach,rise,Math.max(cover?.18:-.297,tip),.004+.007*random(),j%5?0x598023:0x92a243)
   }
   continue
  }
  const pts=nodes.map(([,a,y,d])=>V(x+a*.001,y*.001,z+d*.001))
  for(let j=1;j<nodes.length;j++){
   const [parent,,,,w,leaves]=nodes[j]
   const tint=i===3||i===4?0x918778:i===6?0x655645:0x675949
   const a=pts[parent],p=pts[j]
   const low=Math.min(nodes[parent][4],w*1.64)*.001
   const start=a.clone()
   if(parent===0&&i===0){
    start.x+=j===1?-.025:j===17?.042:-.061
    start.z+=j===1?.024:j===17?.02:-.034
   }
   const d=start.distanceTo(p),steps=Math.ceil(d/.16)
   const curve=radial(j*3.87,d*.079,d*.033*Math.sin(j*1.7))
   let from=start,r0=low
   for(let k=1;k<=steps;k++){
    const f=k/steps
    const end=start.clone().lerp(p,f).addScaledVector(curve,Math.sin(f*Math.PI))
    const rr=low*(1-f)+w*.001*f
    stick(from,end,r0,rr,tint,w<6?3:w<10?5:7,tri)
    from=end;r0=rr
   }
   if(!leaves)continue
   if(i===5){
    for(let k=0;k<19;k++){
     const t=k<5?tri:k<10?mid:fine,ang=k*2.4+random()
     const b=p.clone().add(radial(ang,leaves*.008*random(),.088*random()))
     stick(p,b,.0021,.0012,0x515028,3,t)
     const down=Math.min(b.y-h-.025,.25+.39*random())
     arch(t,b,ang,.061+.111*random(),.043,-down,.008+.008*random(),k%4?0x285821:0x466d26)
    }
   }else sprays(i,p,leaves*(i===6?.0145:i===0?.012:.0106),[0x517136,0,0x31572d,0x445e27,0x74902e,0,0x365820][i])
  }
 }
 const g=new T.BufferGeometry()
 const ix=new Uint16Array(tri.length+mid.length+fine.length)
 ix.set(tri);ix.set(mid,tri.length);ix.set(fine,tri.length+mid.length)
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('color',new T.BufferAttribute(clr,3,true))
 g.setIndex(new T.BufferAttribute(ix,1))
 g.computeVertexNormals()
 const norm=g.attributes.normal.array,packed=new Int16Array(pos.length),normal=new Int8Array(pos.length)
 for(let i=0;i<pos.length;i++){
  packed[i]=Math.round(pos[i]*8191)
  normal[i]=Math.round(norm[i]*127)
 }
 g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 g.setAttribute('position',new T.BufferAttribute(packed,3,true))
 const m=new T.Mesh(g,matte)
 m.scale.setScalar(32767/8191)
 m.name='鉢縁・土・枝葉'
 return {m,g,full:ix.length,medium:tri.length+mid.length,far:tri.length}
}
export function austriaPots(T,scene,matte,floor=0){
 let parts
 return p=>{
  const d=(p.x-origin[0])**2+(p.z-origin[1])**2+(p.y-1.2)**2
  if(!parts){
   if(d>176*176)return
   parts=build(T,matte)
   parts.m.position.set(origin[0],floor,origin[1])
   scene.add(parts.m)
  }
  const {m,g,full,medium,far}=parts
  m.visible=d<160*160
  if(m.visible)g.setDrawRange(0,d<35*35?full:d<71*71?medium:far)
 }
}
