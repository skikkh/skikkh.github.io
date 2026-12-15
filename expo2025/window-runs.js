// 点群の奥行きと対応する測量立面だけを使い、確認できない壁部分は残す。
import * as T from './lib/three.module.min.js'
import {panel,wallKit} from './glazing.js'
const records=[
{"id":"008","group":"1","label":"3-1-0","pose":[285.24122643,-205.53857521,-0.7278481,0.6857384],"bounds":[-14.8273,7.3418,-0.024,5.4405],"count":2},
{"id":"052","group":"44","label":"3-44-0","pose":[-725.94548599,-307.31372892,-0.96594116,-0.25876182],"bounds":[-2.1798,0.4072,-0.0258,2.9975],"count":3},
{"id":"102","group":"0","label":"3-0-0","pose":[406.57647548,-241.84640953,-0.95735371,-0.28891844],"bounds":[-9.6023,9.4626,-0.0253,5.9963],"count":6},
{"id":"111","group":"1","label":"3-1-0","pose":[299.93868819,-249.33805233,-0.28629345,0.95814198],"bounds":[-14.2752,18.6338,-0.0248,7.6748],"count":10},
{"id":"135","group":"17","label":"3-17-0","pose":[73.22901291,-184.89493781,0.07056161,-0.99750742],"bounds":[-13.5766,16.1955,-0.026,9.1708],"count":7,"edges":[-13.4722,-13.2222,-13.0,-12.7222,-12.5,-12.2222,-11.9722,-11.6944,-11.4444,-11.1667,-10.9444,-10.6667,-10.4444,-10.2222,-9.9444,-9.6944,-9.4444,-9.1667,-8.9167,-8.6944,-8.4444,-8.1944,-7.9444,-7.6944,-7.4167,-7.1667,-6.8889,-6.6389,-6.3889,-6.1389,-5.8889,-5.6667,-5.4167,-5.1389,-4.8611,-4.6111,-4.3611,-4.1111,-3.8889,-3.6111,-3.3889,-3.1111,-2.8611,-2.5833,-2.3333,-2.0833,-1.8333,-1.5833,-1.3611,-1.0833,-0.8611,-0.5833,-0.3333,-0.0556,0.1944,0.4444,0.6667,0.9444,1.1667,1.4167,1.6944,1.9722,2.2222,2.5,2.7222,3.0,3.2222,3.4444,3.7222,3.9722,4.25,4.5,4.75,5.0,5.25,5.4722,5.75,5.9722,6.25,6.5278,6.7778,7.0278,7.2778,7.5278,7.7778,8.0,8.25,8.5278,8.8056,9.0556,9.3333,9.5556,9.7778,10.0556,10.2778,10.5556,10.8056,11.0833,11.3333,11.6111,11.8333,12.1111,12.3333,12.5833,12.8333,13.1111,13.3333,13.6111,13.8611,14.1111,14.3333,14.5833,14.8056,15.0833,15.3056,15.5556,15.8056,16.0556]},
{"id":"158","group":"26","label":"3-26-0","pose":[-589.29172883,-472.45450506,0.83262075,0.55384355],"bounds":[-33.2126,17.1669,-0.0232,3.6822],"count":2},
{"id":"184","group":"32","label":"3-32-0","pose":[-239.7396288,-283.58030448,-0.73537852,0.67765658],"bounds":[-2.2549,4.7408,-0.026,3.1918],"count":6},
{"id":"194","group":"35","label":"3-35-0","pose":[-85.31023439,-146.41923346,-0.99669067,-0.08128783],"bounds":[-19.6512,4.7667,-0.0258,7.9069],"count":70},
{"id":"051","group":"44","label":"3-44-0","pose":[-797.72516712,-368.5915151,0.55595099,-0.83121507],"bounds":[-44.6894,5.9217,2.0074,11.2906],"count":4},
{"id":"107","group":"0","label":"3-0-0","pose":[497.69880442,-229.06752579,-0.77514074,-0.63178859],"bounds":[-23.9742,49.3625,-0.0257,5.1222],"count":10},
{"id":"120","group":"3","label":"3-3-0","pose":[-14.19245382,-379.60102827,0.28555904,-0.95836112],"bounds":[-84.0631,78.2911,-0.026,11.319],"count":12},
{"id":"146","group":"24","label":"3-24-0","pose":[-578.82424057,-661.56129174,-0.55623141,0.83102745],"bounds":[-4.8089,2.8673,-0.025,2.9662],"count":3},
{"id":"162","group":"26","label":"3-26-0","pose":[-578.96606465,-457.51266608,-0.83241141,-0.55415815],"bounds":[-18.7639,38.5192,-0.026,3.8918],"count":2},
{"id":"195","group":"37","label":"3-37-0","pose":[-72.91958548,-74.16127922,-0.95148729,0.30768806],"bounds":[-12.6072,31.6179,-0.026,4.9468],"count":18},
{"id":"206","group":"44","label":"3-44-0","pose":[-512.86973469,-167.51601103,-0.14784522,0.98901051],"bounds":[-75.4482,20.7609,-0.0255,5.2566],"count":18},
{"id":"207","group":"44","label":"3-44-0","pose":[-647.70892149,-216.67642024,-0.5552426,0.83168844],"bounds":[-32.4278,63.8082,-0.026,5.3187],"count":2},
{"id":"250","group":"67","label":"3-67-1","pose":[-237.84523837,-4.63391346,0.99938076,-0.03518656],"bounds":[-9.7926,5.6373,-0.0254,3.7332],"count":2},
{"id":"273","group":"88","label":"3-88-0","pose":[-100.26557753,108.40458686,-0.00679619,-0.99997691],"bounds":[-14.7923,4.108,-0.026,6.7135],"count":38},
{"id":"104","group":"0","label":"3-0-0","pose":[650.7397257,-99.89174575,-0.63227131,0.77474705],"bounds":[-42.9904,12.3269,-0.0242,4.2051],"count":10},
{"id":"130","group":"11","label":"3-11-0","pose":[241.25242478,-173.16700418,0.80844175,-0.5885762],"bounds":[-7.7502,13.5865,-0.026,6.0107],"count":254},
{"id":"015","group":"7","label":"3-7-0","pose":[-6.60412896,-231.06270652,0.99996562,0.00829216],"bounds":[-22.5571,31.8653,-0.024,3.5022],"count":30},
{"id":"186","group":"34","label":"3-34-0","pose":[-422.70884706,-265.49426291,0.55374414,-0.83268687],"bounds":[-45.2924,10.2219,-0.026,4.3943],"count":92,"windows":[[-24.6243,1.8136,-22.9844,3.5297],[-22.8371,1.8136,-21.1971,3.5295],[-21.0526,1.8134,-19.4107,3.5292],[-42.5064,1.8816,-40.8665,3.5965],[-40.7192,1.8814,-39.0793,3.5965],[-38.932,1.8811,-37.2893,3.5963],[-37.1448,1.8811,-35.5021,3.5961],[-35.3576,1.8809,-33.7149,3.5958],[-33.5676,1.8807,-31.9276,3.5956],[-31.7803,1.8804,-30.1404,3.5954],[-29.9931,1.8802,-28.3532,3.5954]]},
{"id":"225","group":"55","label":"3-55-0","pose":[323.63554208,185.30033931,0.28472881,-0.95860811],"bounds":[-26.3691,25.9917,-0.026,8.2618],"count":78,"windows":[[-10.9369,4.7103,-8.9906,5.6633],[-8.7374,4.7104,-6.7905,5.6634],[-6.5373,4.7104,-4.5902,5.6634],[-4.3379,4.7104,-2.3909,5.6636],[-2.1378,4.7105,-0.1906,5.6636],[0.0617,4.7105,2.0086,5.6636],[2.2618,4.7107,4.209,5.6637],[4.4612,4.7107,6.4082,5.6637],[6.6614,4.7108,8.6086,5.6638]]},
{"id":"220","group":"52","label":"3-52-0","pose":[129.37737878,48.05337195,0.95388089,0.30018535],"bounds":[-10.7743,18.7145,-0.0257,7.9486],"count":5},
{"id":"012","group":"5","label":"3-5-0","pose":[36.10701325,-270.03440443,0.82694114,-0.56228849],"bounds":[-1.4596,-0.0458,-0.0258,5.1669],"count":6},
{"id":"025","group":"24","label":"3-24-0","pose":[-580.50908339,-626.92480854,0.99829771,0.05832398],"bounds":[-1.3907,0.0177,-0.0233,7.5228],"count":2},
{"id":"139","group":"19","label":"3-19-0","pose":[85.48809991,-58.21835563,0.93938644,0.34286019],"bounds":[-6.4123,1.8671,-0.0258,6.6201],"count":10},
{"id":"157","group":"26","label":"3-26-0","pose":[-552.32996575,-475.30617575,0.83273915,0.55366552],"bounds":[-9.3049,20.057,-0.0243,4.1325],"count":2},
{"id":"240","group":"64","label":"3-64-0","pose":[609.85218522,502.73510509,0.77722069,0.62922809],"bounds":[-9.4718,4.2562,-0.026,5.3655],"count":2}
]
// 確認した矩形の内側だけを切り抜く。外側のUV・照明区画は旧三角形から補間。
function outside(g,ids,pose,holes){
 const [x,z,nx,nz]=pose,p=g.attributes.position,uv=g.attributes.uv,v=g.attributes.venue
 const positions=[],uvs=[],zones=[],index=g.index.array
 function vertex(i){
  const a=p.getX(i)-x,b=p.getZ(i)-z
  return [a*nz-b*nx,p.getY(i),a*nx+b*nz,uv.getX(i),uv.getY(i)]
 }
 function split(poly,k,edge,sign){
  const inside=[],out=[]
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=sign*(a[k]-edge),w=sign*(b[k]-edge)
   if(u>=0)inside.push(a)
   if(u<=0)out.push(a)
   if(u*w<0){
    const q=a.map((n,j)=>n+(b[j]-n)*u/(u-w))
    inside.push(q);out.push(q)
   }
  }
  return [inside,out]
 }
 for(const offset of ids){
  let polys=[[vertex(index[offset]),vertex(index[offset+1]),vertex(index[offset+2])]]
  for(const [a,b,l,h] of holes){
   const next=[]
   for(let poly of polys){
    if(poly.every(q=>q[0]<=a)||poly.every(q=>q[0]>=b)||poly.every(q=>q[1]<=l)||poly.every(q=>q[1]>=h)){next.push(poly);continue}
    for(const [k,d,s]of [[0,a,1],[0,b,-1],[1,l,1],[1,h,-1]]){
     const [inset,remain]=split(poly,k,d,s)
     if(remain.length>2)next.push(remain)
     poly=inset
     if(poly.length<3)break
    }
   }
   polys=next
  }
  for(const poly of polys)for(let i=2;i<poly.length;i++){
   const a=poly[0],b=poly[i-1],c=poly[i]
   if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-8)continue
   for(const q of [a,b,c]){
    positions.push(q[0],q[1],q[2]);uvs.push(q[3],q[4]);if(v)zones.push(v.getX(index[offset]))
   }
  }
 }
 if(!positions.length)return null
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 if(v)geo.setAttribute('venue',new T.Uint8BufferAttribute(zones,1))
 geo.computeVertexNormals()
 return geo
}
function assemble(light,r){
 const {id,pose,bounds}=r,[l,h,b,t]=bounds
 const {glass,metal,pieces,finish}=wallKit(light,id,...pose)
 const holes=[]
 const box=(a,e,c,f,z,d,color,draw=glass)=>{
  if(e>a&&f>c&&d>z)draw((a+e)/2,(c+f)/2,(z+d)/2,e-a,f-c,d-z,color)
 }
 function bay(a,e,c,f,w,s,color,edge,posts=[]){
  holes.push([a,e,c,f])
  for(const u of [a,e-w,...posts.map(x=>x-w/2)])box(u,u+w,c,f,s-.032,.009,edge,metal)
  const cuts=[a+w/2,...posts,e-w/2]
  for(let i=1;i<cuts.length;i++){
   const x=cuts[i-1]+w/2,y=cuts[i]-w/2
   for(const v of [c,f-w])box(x,y,v,v+w,s-.032,.009,edge,metal)
   box(x,y,c+w,f-w,s-.032,s,color)
  }
 }
 function rebuild(a,e,c,f,color){
  let parts=[[a,e,c,f]]
  for(const [x,X,y,Y] of holes){
   const next=[]
   for(const [u,v,m,n]of parts){
    if(v<=x||u>=X||m>=Y||n<=y){next.push([u,v,m,n]);continue}
    if(u<x)next.push([u,x,m,n])
    if(v>X)next.push([X,v,m,n])
    if(m<y)next.push([Math.max(u,x),Math.min(v,X),m,y])
    if(n>Y)next.push([Math.max(u,x),Math.min(v,X),Y,n])
   }
   parts=next
  }
  holes.push([a,e,c,f])
  for(const q of parts)box(...q,-.164,0,color)
 }
 if(id==='008'){
  bay(-5.52,-1.89,b,2.77,.128,-.13,0x343234,0x968171,[-4.57,-3.67,-2.76])
  rebuild(l-.003,h+.003,b-.003,t+.002,0xc4c2be)
  box(-6.08,-1.30,2.77,2.99,-.014,1.05,0xd9d9d6)
 }else if(id==='052'){
  bay(-1.58,-.60,.08,2.11,.091,-.34,0x2c3034,0x8a8c89)
  rebuild(l+.001,h-.001,b,2.43,0x9e9f9c)
 }else if(id==='102'){
  // 同じ位置で2段とも壁より前に約0.7m出ている箱状部。
  for(const [c,f] of [[.30,1.50],[3.10,4.15]]){
   box(2.35,3.25,c,f,-.008,.69,0x8a9494)
   box(2.52,3.08,c+.14,f-.09,.69,.714,0x323b3c)
  }
 }else if(id==='111'){
  for(const [a,e,y] of [[-12.03,-10.63],[-10.33,-8.73],[-8.43,-6.93],[-4.93,-3.43],[-3.13,-1.53],[-1.33,.27],[2.37,3.77],[4.17,5.57],[5.87,7.47],[9.47,10.97],[11.27,12.87,6.22]]){
   bay(a,e,5.18,y||6.82,.074,-.17,0x586370,0x9e998e)
  }
  for(const [a,e]of [[-13.83,-12.43],[-12.03,-10.53]])bay(a,e,1.12,2.92,.074,-.17,0x586370,0x9e998e)
  rebuild(l+.001,h-.001,4.78,7.11,0x96836f)
 }else if(id==='158'){
  for(const [a,e,y]of [[-31.56,-30.86],[-29.06,-27.66],[-26.36,-25.36],[-23.66,-22.66,2.47],[-17.96,-17.36],[-15.26,-14.76],[-10.06,-9.16],[-7.36,-6.46,2.47],[-1.76,-1.16],[1.04,1.74],[3.14,4.04,2.47],[4.64,5.54,2.47],[7.04,7.74],[12.84,13.84]]){
   bay(a,e,y||2.62,3.08,.061,-.116,0x394659,0x767b81)
  }
  rebuild(l-.003,h+.003,1.97,t+.003,0x455260)
 }else if(id==='194'){
  for(const [a,e]of [[-18.782,-16.978],[-16.918,-15.114],[-13.382,-11.578],[-11.518,-9.714]]){
   for(const y of [1.289,5.158]){
    if(y<2&&a>-11.6)continue
    bay(a,e,y,y+1.354,.063,-.159,0x727f92,0x4a4d55,[(a+e)/2])
   }
  }
 }else if(id==='135'){
  // 立面の分割材の高さは元の折れ線上で止める。
  const border=[[l,9.1708],[-.32,5.24],[1.57,5.24],[14.56,1.37],[15.38,1.13],[h,1.13]]
  for(const x of r.edges){
   const j=border.findIndex(p=>p[0]>=x)
   if(j<1)continue
   const [u,y]=border[j-1],[v,z]=border[j]
   const high=y+(z-y)*(x-u)/(v-u)
   box(x-.016,x+.016,b,high-.015,-.004,.025,0x927a61)
  }
 }else if(id==='184'){
  holes.push([-2.09,4.58,b,2.704])
  box(-2.09,4.58,b,2.704,-.41,-.35,0x986b51)
  for(const x of [-2.09,4.48])box(x,x+.10,b,2.704,-.35,.002,0xcdb6a2)
  box(-1.99,4.48,2.60,2.704,-.35,.002,0xcdb6a2)
  box(-1.94,-.41,b,1.57,-.35,-.11,0xd8d0bb)
  box(.01,1.07,b,.68,-.35,.126,0xbab2a4)
  box(1.62,2.57,b,.68,-.35,.126,0xbab2a4)
  box(2.87,4.22,b,2.34,-.35,.12,0x48484b)
 }else if(id==='051'){
  // 二画面の枠。既存の表示面と上端を残し、点群で両側が確認できる範囲のみ。
  for(const [a,e]of [[-42.47,-30.97],[-7.8,3.68]]){
   box(a-.095,a,2.03,9.74,-.008,1.21,0x323641,metal)
   box(e,e+.095,2.03,9.74,-.008,1.21,0x323641,metal)
   box(a-.095,e+.095,9.74,9.84,-.008,1.21,0x383d48,metal)
  }
 }else if(id==='107'){
  // 実測された白い張り出し。正面から上方へ奥に引いていく輪郭。
  rebuild(-1.12,.88,b,2.7,0x666969)
  const outline=new T.Shape()
  const profile=[[-.012,b],[.84,b],[.78,1.5],[.72,1.8],[.65,1.95],[.60,2.10],[.50,2.25],[.4,2.4],[.12,2.66],[-.012,2.66]]
  outline.moveTo(-profile[0][0],profile[0][1])
  outline.lineTo(-profile[1][0],profile[1][1])
  for(let i=2;i<profile.length-2;i++){
   const [z,y]=profile[i],[next,top]=profile[i+1]
   outline.quadraticCurveTo(-z,y,-(z+next)/2,(y+top)/2)
  }
  for(const [z,y] of profile.slice(-2))outline.lineTo(-z,y)
  outline.closePath()
  const shape=new T.ExtrudeGeometry(outline,{depth:1.92,bevelEnabled:false,curveSegments:3})
  shape.rotateY(Math.PI/2);shape.translate(-1.07,0,0)
  pieces(0,shape)(0,0,0,1,1,1,0xdadcd9)
 }else if(id==='120'){
  for(const [a,e,c,f]of [[-29.91,-29.11,.52,2.32],[2.49,3.29,.37,2.32],[24.09,24.89,.52,2.32],[29.39,30.19,.37,1.88]]){
   bay(a,e,c,f,.068,-.192,0x4a5053,0x878481)
  }
 }else if(id==='146'){
  // 前後二列の境界を点群から復元。開口の見えない部分に窓を作らない。
  holes.push([l-.005,h+.005,b-.005,t+.005])
  box(l,h,b,2.89,-.976,-.90,0x52565b)
  box(l,h,2.89,t,-.976,.001,0x858988)
  for(const x of [l,h-.07])box(x,x+.07,b,2.89,-.9,0,0x5c6369)
  box(l+.07,h-.07,b,2.02,-.26,-.16,0x62696c)
  box(l+.07,h-.07,2.02,2.24,-.26,.041,0x747978)
 }else if(id==='162'){
  const openings=[[-4.01,-3.11],[-1.81,-.91],[-.01,.89]]
  holes.push([l-.003,h+.003,b-.003,t+.003])
  let start=l
  for(const [a,e] of openings){
   box(start,a,b,2.17,-1.03,-.91,0x726968)
   box(a,e,b,2.17,-1.03,-.99,0x323034)
   start=e
  }
  box(start,h,b,2.17,-1.03,-.91,0x726968)
  box(l,h,2.17,3.64,-1.03,-.91,0x726968)
  box(l,h,3.64,t,-1.03,.002,0x595658)
  for(const x of [l,h-.096])box(x,x+.096,b,3.64,-.91,.001,0x625f62)
  for(const x of [19.8,21.4])box(x,x+.9,b,.76,-.91,-.44,0x6c6c69)
 }else if(id==='195'){
  for(const a of [-7.1,-4.4,2.8,10.0,17.2]){
   box(a,a+1.50,2.18,2.29,-.006,.92,0x98999a,metal)
  }
  for(const a of [12,19.4]){
   box(a,a+2.6,b,2.26,-.006,.90,0x797573)
   box(a,a+2.6,2.26,2.73,-.006,.60,0x696869)
  }
 }else if(id==='206'||id==='207'){
  const east=id==='207'
  // 下面と上の帯との差は断面上でおよそ0.75m。窓は立面と点群の両方で空く箇所。
  const z=east?-1.44:-1.14,hood=east?-.69:-.41
  const slots=east?[
   [-18.88,-18.58,2.78],[-12.88,-12.58,2.78],[-3.78,-3.48,2.78],[2.02,2.52,2.78],[5.92,6.22,2.78],[8.72,9.22],[10.32,10.92],[12.12,12.42,2.78],[14.12,14.42,2.92],[16.22,16.82],[17.82,18.42],[20.12,20.42,2.78],[22.22,22.52,2.78],[23.92,24.42,2.78],[26.52,27.02],[34.52,36.12,2.62,3.37],[40.42,41.42,2.92,3.37],[43.62,44.02,2.92],[50.12,50.52,2.92],[53.52,54.42,2.92,3.37],[58.22,59.82,2.62,3.37]
  ]:[[-73.7,-73.1,2.92,3.37],[-68.5,-67.4],[-63.7,-63.4,2.92],[-52.7,-52.3,2.78],[-34.7,-34.3,2.78],[-7.7,-7.3,2.92],[10.3,10.7,2.92]]
  // 0.35〜2.20mの点群で、壁より24cm以上手前に連続する断面の外形。
  const boxes=east?[
   [-26.7,-25.9,1.6,-.4],[-24.9,-21.7,1.6,-.4],[-16.9,-16,1.4,-.8],[-15.6,-14.7,1.4,-.8],[-14,-8.3,1.6,-.4],[-7.7,-3,1.6,-.8],[-.3,2,1.5,-.6],[3.9,4.8,.9,-.8],[5.1,5.9,.9,-.8],[6.2,7.2,1.2,-.8],[7.8,8.7,.9,-.8],[10.1,11.2,.9,-.8],[13.3,14.4,1.2,-.8],[14.8,15.8,1.2,-.8],[16.3,17.4,1.2,-.8],[22,23.2,1.6,-.7],[25.2,26.3,1.4,-.7],[33.9,35,1.4,-.8],[45.6,46.6,1.4,-.9],[49.3,54.1,1.6,-.8],[55.9,58,2.1,-.2],[58.3,60.7,1.8,-.7]
  ]:[
   [-72.4,-71.4,1.6,-.6],[-71,-69.5,1.6,-.7],[-69,-66.9,1.6,-.6],[-66.3,-64.5,1.8,-.6],[-54.4,-53.4,1.8,-.3],[-51.4,-50.1,1.8,-.3],[-36.2,-35.2,1.8,-.2],[-32.8,-31.8,1.8,-.2],[-31.3,-29.8,1.8,-.2],[-20.5,-19.7,.8,-.7],[-11.8,-10.6,1.8,-.6],[-10.3,-9.2,1.4,-.6],[-5.2,-4.3,1.4,-.6],[-4,-3.1,.9,-.6],[-2.8,-1.2,1.4,-.5],[3,4.6,1.8,-.6],[4.9,6.2,1.4,-.5],[6.7,9.2,1.4,-.5],[13.4,14.3,1.2,-.5],[14.6,15.6,1.4,-.5],[15.9,16.8,1.4,-.5]
  ]
  box(l,h,b,2.42,z-.134,z,0x656264)
  for(const [a,e,y,f] of boxes)box(a,e,b,y,z,f,0x85878a)
  if(!east)box(-22.9,-22.2,b,2.17,z,z+.02,0x393a40)

  holes.push([l-.006,h+.006,b-.003,5.19])
  let start=l
  for(const [a,e,y=2.62,Y=3.22] of slots){
   box(start,a,2.42,3.73,z-.134,z,0x656264)
   box(a,e,2.42,y,z-.134,z,0x656264)
   box(a,e,Y,3.73,z-.134,z,0x656264)
   box(a,e,y,Y,z-.134,z-.089,0x292a31)
   start=e
  }
  box(start,h,2.42,3.73,z-.134,z,0x656264)
  box(l,h,3.73,5.19,z-.134,hood,0x67656a)
  box(l,h,5.19-0.012,5.19,hood,0,0x535356)

  for(const x of [l,h-.078]){
   box(x,x+.078,b,3.73,z,0,0x635f5d)
   box(x,x+.078,3.73,5.178,hood,0,0x635f5d)
  }
 }else if(id==='250'){
  for(const x of [109,171,235,298,361,422,486]){
   const u=x/36-10
   box(u-.037,u+.037,1.86,3.64,-.006,.135,0x4b5155,metal)
  }
  for(const v of [13,29,41,52,77]){
   const y=4-v/36
   box(l,h,y-.046,y+.046,-.006,.173,0x8e969e,metal)
  }
 }else if(id==='273'){
  box(-12,-11,b,1.55,-.006,.80,0x888a87)
  box(-8.30,-5,b,1.64,-.006,1.0,0x5a5955)
  // 現地写真の小窓は手前左の機器と別の二枚の戸にある。
  for(const x of [-.02,.81])box(x-.143,x+.143,1.48,1.76,-.008,.031,0x171b22)

 }else if(id==='104'){
  // 開口境界は元の四隅。周囲の白い矩形は用途・奥行きが不明なので残す。
  bay(-25.993,-24.635,.005,2.578,.058,-.084,0x525459,0x696c72)
 }else if(id==='015'){
  // 元の頂点で確定する三つの矩形。間の横桟の高さのみ測量立面を併用。
  const xs=[-22.557,-21.39,-20.496,-19.412,-18.522,-17.451,-16.56,-15.461]
  holes.push([xs[0],xs[7],b,t])
  for(let i=0;i<7;i++){
   const x=xs[i],u=xs[i+1],left=x+.027,right=u-.027
   const cuts=i%2?[b,.698,2.497,t]:[b,1.22,t]
   for(let j=0;j<cuts.length-1;j++){
    const y=cuts[j],v=cuts[j+1],edge=i%2&&j===1?0xaba99b:0x626463
    box(x,left,y,v,-.184,.012,edge,metal)
    box(right,u,y,v,-.184,.012,edge,metal)
    box(left,right,y+.026,v-.026,-.184,-.128,0x303539)
    box(left,right,y,y+.026,-.184,.012,edge,metal)
    box(left,right,v-.026,v,-.184,.012,edge,metal)
   }
  }
 }else if(id==='130'){
  // 左側の元の出枠は保存。右は写真の縦材と水平帯。
  bay(8.33,11.862,.112,2.497,.097,-.117,0x323638,0x473b35,[9.39,10.03,10.91])
  box(8.43,11.762,.23,.307,-.117,-.023,0x4f4239,metal)
  box(8.43,11.762,2.216,2.29,-.117,-.023,0x4f4239,metal)
  for(const [a,e]of [[-2.57,-1.78],[-1.48,-.43],[-.13,.66]]){
   holes.push([a,e,.14,2.105])
   box(a,e,.14,2.105,-.165,-.104,0x352f2c)
   for(const x of [a,e-.035])box(x,x+.035,.14,2.105,-.104,.012,0x4d3e32,metal)
   for(const y of [.14,2.07])box(a+.035,e-.035,y,y+.035,-.104,.012,0x4d3e32,metal)
  }
 }else if(id==='186'||id==='225'){
  const west=id==='186'
  for(const [a,c,e,f]of r.windows){
   bay(a,e,c,f,west?.071:.086,west?-.071:-.244,west?0x606a71:0x39434b,west?0x646769:0x555c61)
  }
 }else if(id==='220'){
  // 写真上の立上がりの外形。点群で奥行きと上端の曲がりを確認。
  const geo=new T.BufferGeometry(),pos=[],norm=[]
  function extrude(outline,width,transform){
   const g=new T.ExtrudeGeometry(outline,{depth:width,bevelEnabled:false,curveSegments:7})
   transform(g)
   pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array)
   g.dispose()
  }
  for(const [x,X,top,z] of [[-6.06,-5.5,6.28,.45],[-3.94,-3.25,6.44,.63],[-2.33,-1.72,5.39,.54],[1.75,2.25,5.40,.56],[2.97,3.89,6.48,.76],[5.61,6.14,6.36,.58]]){
   const profile=new T.Shape()
   profile.moveTo(.018,2.11);profile.lineTo(-z,2.11);profile.lineTo(-z,top-z)
   profile.quadraticCurveTo(-z,top,.018,top)
   profile.closePath()
   extrude(profile,X-x,g=>{g.rotateY(Math.PI/2);g.translate(x,0,0)})
  }
  const pipe=new T.Shape()
  pipe.moveTo(6.47,2.11);pipe.lineTo(6.47,3.07)
  pipe.bezierCurveTo(6.47,3.62,6.81,3.98,7.33,3.98)
  pipe.lineTo(12.24,3.98);pipe.lineTo(12.56,4.24);pipe.lineTo(12.56,6.3)
  pipe.lineTo(13.14,6.3);pipe.lineTo(13.14,4.24)
  pipe.bezierCurveTo(13.14,3.72,12.79,3.39,12.24,3.39)
  pipe.lineTo(7.33,3.39);pipe.lineTo(7.06,3.07);pipe.lineTo(7.06,2.11);pipe.closePath()
  extrude(pipe,.6,g=>g.translate(0,0,-.008))
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  pieces(10,geo)(0,0,0,1,1,1,0x9a9ba1)
  box(-6.78,8.84,1.59,2.11,-.006,.674,0x808389,metal)
 }else if(id==='012'){
  // 円筒正面の下端。隣接パネルの円弧状の意匠は覆わない。
  bay(l,-.963,b,2.27,.046,-.145,0x394146,0x888888)
  box(-1.044,-.957,b,2.721,-.012,.197,0x797d7d,metal)
  box(-.131,h,b,2.721,-.008,.158,0x6e7474,metal)
  box(l,-1.044,2.262,2.322,-.011,.097,0x848887,metal)
 }else if(id==='025'){
  // 低い機器の上端と前縁。背面は元の多角形の壁に沿う。
  // 立ち上がりの写真との重なりを避ける。連続する壁面の下部だけ元の稜線上に張り直す。
  holes.push([-4.71,.02,b-.01,2.50])
  const wall=new T.BufferGeometry()
  const faces=[],edge=[[-4.698,-1.983],[-3.684,-1.081],[-2.666,-.503],[-1.391,0],[.018,0]]
  for(let i=1;i<edge.length;i++){
   const [x,z]=edge[i-1],[X,Z]=edge[i]
   faces.push(x,b,z,X,b,Z,X,2.50,Z,x,b,z,X,2.50,Z,x,2.50,z)
  }
  wall.setAttribute('position',new T.Float32BufferAttribute(faces,3));wall.computeVertexNormals()
  pieces(0,wall)(0,0,0,1,1,1,0x495968)
  const position=[],normal=[]
  for(const [points,top] of [
   [[[-4.18,-1.58],[-3.08,-.738],[-3.33,-.17],[-3.58,-.19],[-4.02,-.54],[-4.28,-.95]],1.35],
   [[[-3.06,-.728],[-2.08,-.312],[-2.25,.26],[-2.6,.16],[-3.0,0],[-3.29,-.16]],.75],
   [[[-2.07,-.308],[-1.39,-.025],[-.86,-.024],[-.92,.485],[-1.29,.492],[-1.78,.425],[-2.14,.32]],1.35],
   [[[-.795,-.024],[.018,-.024],[.277,-.134],[.34,.497],[-.21,.533],[-.72,.552]],1.35]
  ]){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
   const g=new T.ExtrudeGeometry(shape,{depth:top-b,bevelEnabled:false})
   g.rotateX(-Math.PI/2);g.translate(0,b,0)
   position.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array);g.dispose()
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  pieces(10,g)(0,0,0,1,1,1,0x79797a)
 }else if(id==='139'){
  // 外壁前の2台。手前の樹幹と干渉しない範囲。
  box(-3.34,-2.39,b,1.65,-.009,.62,0x84817b,metal)
  box(-2.07,-1.1,b,1.65,-.009,.62,0x83837e,metal)
 }else if(id==='157'){
  // 左右の点群で共通する約42cm奥の面。中央に明瞭な面の測点はない。
  holes.push([-1.93,6.37,b-.006,2.62])

  for(const x of [-1.93,6.3])box(x,x+.07,b,2.62,-.42,.002,0x686e73)
  box(-1.86,6.3,2.53,2.62,-.42,.003,0x515860)
 }else if(id==='240'){
  // 上部の水平2本、柱と桟。左端の既存の折返しまでが約0.1m。
  const u=x=>x/36-10,y=p=>6-p/36
  box(u(221),u(237),b,t,-.008,.1,0xa2a5a5,metal)
  box(u(237),h,y(75),y(69),-.008,.081,0x82888b,metal)
  box(u(237),h,y(124),y(104),-.008,.1,0x878d94,metal)
  for(const x of [329,417])box(u(x-2),u(x+2),y(104),y(75),-.008,.071,0x686d71,metal)
 }
 return {root:finish(),holes}
}
function openRun(r){
 const [l,h,b,t]=r.bounds
 const pick=panel(...r.pose,l-.004,h+.004,b-.004,t+.004,r.count,.009)
 const choose=r.id==='025'?(index,p)=>{
  if(!pick(index,p))return null
  const offsets=[]
  const [x,z,nx,nz]=r.pose
  const inside=k=>{
   const u=(p[k]-x)*nz-(p[k+2]-z)*nx,v=(p[k]-x)*nx+(p[k+2]-z)*nz
   return u>=-4.705&&u<=.024&&v<=.006&&v>=-1.99&&p[k+1]<=7.53
  }
  for(let i=0;i<index.length;i+=3){
   const a=index[i],b=index[i+1],c=index[i+2]
   if(Math.min(p[3*a+1],p[3*b+1],p[3*c+1])<.01&&a!==b&&b!==c&&a!==c&&inside(3*a)&&inside(3*b)&&inside(3*c))offsets.push(i)
  }
  return offsets.length===8?offsets:null
 }:pick
 const cache=new WeakMap()
 return (meshes,light)=>{
  const m=meshes.find(o=>o.userData.label===r.label)
  if(!m||Array.isArray(m.material))return
  const g=m.geometry,index=g.index.array,ids=choose(index,g.attributes.position.array)
  if(!ids)return
  let state=cache.get(light)
  if(!state){
   const {root,holes}=assemble(light,r)
   if(g.attributes.venue)for(const child of root.children){
    if(!child.material.defines.FACADES)continue
    const id=g.attributes.venue.getX(index[ids[0]])
    child.geometry.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(child.geometry.attributes.position.count).fill(id),1))
   }
   const shape=holes.length?outside(g,ids,r.pose,holes):null
   let inset=null
   if(r.id==='157'){
    // 左右の実測点に合わせたセットバックのみ。中央の像の意味は未確認なので既存の面を保持。
    const [x,X,y,Y]=holes[0]
    const center=outside(g,ids,r.pose,[[-12,x,-1,6],[X,21,-1,6],[x,X,Y,6]])
    if(!center)return
    center.translate(0,0,-.42)
    inset=new T.Mesh(center,m.material);root.add(inset)
   }
   const rest=shape?new T.Mesh(shape,m.material):null
   if(rest)root.add(rest)
   state={root,rest,inset,replace:holes.length>0}
   cache.set(light,state)
  }
  if(state.rest)state.rest.material=m.material
  if(state.inset)state.inset.material=m.material
  if(state.replace){
   for(const i of ids)index[i+1]=index[i+2]=index[i]
   g.index.needsUpdate=true
  }
  m.add(state.root)
 }
}
const groups=new Map()
for(const r of records){
 if(!groups.has(r.group))groups.set(r.group,[])
 groups.get(r.group).push(openRun(r))
}
export function windowRuns(key,meshes,light){
 const list=groups.get(key)
 if(list)for(const install of list)install(meshes,light)
}
