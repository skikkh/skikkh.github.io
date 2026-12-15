// 点群の奥行きと対応する測量立面だけを使い、確認できない壁部分は残す。
import * as T from './lib/three.module.min.js'
import {arenaWings,arenaFaces,arenaBody} from './arena-wings.js'
import {gateRear} from './gate-rear.js'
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
function outside(g,ids,pose,holes,roof=null){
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
  // 屋根はXZ、左右の小口はZYで切り、切り取った分だけUVを補間し直す。
  const side=roof&&offset!==roof[0]
  if(roof)for(const q of polys[0]){
   const k=side?0:1
   const swap=q[k]
   q[k]=q[2];q[2]=swap
  }
  for(const [a,b,l,h] of side?[[-.438,.01,-.1,3.069]]:holes){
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
    positions.push(q[side?2:0],q[roof&&!side?2:1],q[side?0:roof?1:2]);uvs.push(q[3],q[4]);if(v)zones.push(v.getX(index[offset]))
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
 // 点群の前面に輪郭が残る部分。直径と中心を測れない機器には追加しない。
 function ports(rows){
  const face=pieces(10,new T.CylinderGeometry(.471,.471,.027,20))
  const lip=pieces(10,new T.LatheGeometry([[.464,.018],[.464,.04],[.489,.048],[.512,.034],[.512,-.03]].reverse().map(p=>new T.Vector2(...p)),20))
  for(const [x,z,d,ys,angle=0]of rows){
   for(const y of ys){
    face(x,y,z+.004,d,d,d,z<-.5?0x454748:0x68696a,angle,Math.PI/2)
    lip(x,y,z,d,d,d,z<-.5?0x737472:0x8a8986,angle,Math.PI/2)
   }
  }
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
  // 前端で暗く読める矩形と上下の縁を奥行きのある箱に分離。
  for(const [c,f,d]of [[.30,1.50,.754],[3.10,4.15,.682]]){
   const e=2.35,F=3.25
   for(const a of [e,F-.149])box(a,a+.149,c,f,-.006,d,0x969995,metal)
   box(e+.149,F-.149,c,c+.136,-.006,d,0x929895,metal)
   box(e+.149,F-.149,f-.106,f,-.006,d,0x929895,metal)
   box(e+.149,F-.149,c+.136,f-.106,-.006,d-.092,0x282e35)
  }
  // 点群反射色の縦の谷。端部の折れ線より低い範囲に限定。
  rebuild(l,h,b,5.8,0x5f666e)
  for(const u of [-7.3,-5.5,-3.7,-1.9,-.1,1.8,3.6,5.5,7.2])box(u-.026,u+.026,b,5.8,-.002,.037,0x3b3d40,metal)
  box(4.24,4.68,1.38,1.77,-.005,.018,0xaba59a,metal)
 }else if(id==='111'){
  for(const [a,e,y] of [[-12.03,-10.63],[-10.33,-8.73],[-8.43,-6.93],[-4.93,-3.43],[-3.13,-1.53],[-1.33,.27],[2.37,3.77],[4.17,5.57],[5.87,7.47],[9.47,10.97],[11.27,12.87,6.22]]){
   bay(a,e,5.18,y||6.82,.074,-.17,0x586370,0x9e998e)
  }
  for(const [a,e]of [[-13.83,-12.43],[-12.03,-10.53]])bay(a,e,1.12,2.92,.074,-.17,0x586370,0x9e998e)
  rebuild(l+.001,h-.001,4.78,7.11,0x96836f)
  // 409・410、417・418面は開口をふさいでいた。側面4枚ずつと上部の折返しは残す。
  for(const [x,X,H,posts]of [[-10.681,-6.664,2.395,[-8.65]],[-5.252,-3.028,2.485,[]]]){
   const cut=[x,...posts,X],w=.123
   for(const a of [x,...posts.map(k=>k-w/2),X-w])box(a,a+w,b,2.1,-.324,-.132,0x796853,metal)
   for(let i=1;i<cut.length;i++){
    const a=cut[i-1]+(i===1?w:w/2),e=cut[i]-(i===cut.length-1?w:w/2)
    box(a,e,b+.067,2.032,-.337,-.304,0x28282b)
    for(const y of [b,2.032])box(a,e,y,y+.068,-.337,-.132,0x746758,metal)
   }
   box(x,X,2.10,H-.012,-.328,.472,0x95836c)
   box(x,X,H-.012,H+.04,.472,.62,0xc8bba6,metal)
  }
  box(-6.66,-5.26,b,2.395,-.007,.737,0xb5a690,metal)
  rebuild(-10.681,-6.664,2.395,4.78,0x96836f)
  rebuild(-6.664,-5.252,2.395,4.78,0x96836f)
  rebuild(-5.252,-3.028,2.485,4.78,0x96836f)
  rebuild(-3.028,h,b,4.78,0x96836f)
  rebuild(l,-10.681,b,4.78,0x96836f)
  for(const [x,X,y]of [[-2.98,.76,1.35],[6.22,7.2,1.05],[12.05,13.1,1.35]])box(x,X,b,y,.83,1.34,0x838381,metal)
 }else if(id==='158'){
  for(const [a,e,y]of [[-31.56,-30.86],[-29.06,-27.66],[-26.36,-25.36],[-23.66,-22.66,2.47],[-17.96,-17.36],[-15.26,-14.76],[-10.06,-9.16],[-7.36,-6.46,2.47],[-1.76,-1.16],[1.04,1.74],[3.14,4.04,2.47],[4.64,5.54,2.47],[7.04,7.74],[12.84,13.84]]){
   bay(a,e,y||2.62,3.08,.061,-.116,0x394659,0x767b81)
  }
  rebuild(l-.003,h+.003,1.97,t+.003,0x455260)
  const inset=pieces(10,new T.CylinderGeometry(.5,.5,1,24))
  const edge=pieces(10,new T.TorusGeometry(.5,.022,6,24))
  // 反射色で二段の円形が読めるものだけ。ファンの羽根、細かい網や回転は推定しない。
  for(const [a,e,y,z,depth,levels]of [
   [-32.08,-30.86,1.2,1.25,.55,[]],[-30.67,-29.45,1.2,1.22,.45,[]],
   [-16.88,-15.83,1.35,1.45,.47,[.72]],[-15.61,-14.58,1.95,1.44,.37,[.58,1.30]],
   [-14.30,-13.25,1.95,1.45,.39,[.58,1.30]],[-13.03,-12,1.95,1.45,.41,[.58,1.30]],
   [-8.48,-7.48,1.95,1.27,.41,[.58,1.30]],[-7.2,-6.18,1.95,1.90,.44,[.58,1.30]],
   [-4.53,-3.49,1.95,1.94,.44,[.60,1.32]],[-3.29,-2.27,1.95,1.40,.46,[.58,1.30]],
   [2.64,3.67,1.95,1.21,.35,[.62,1.36]],[3.82,4.86,.91,1.18,.39,[.54]],[5.2,6.20,.91,1.2,.38,[.54]]]){
   box(a,e,b,y,z-depth,z,0xa69f90,metal)
   for(const k of levels){
    inset(a+.424,k,z+.006,.604,.014,.604,0x645f54,0,Math.PI/2)
    edge(a+.424,k,z+.017,.62,.62,.62,0x8a8175)
   }
  }
  rebuild(-17,-11.63,b,1.97,0x455260)
  rebuild(-8.8,-6.07,b,1.97,0x455260)
  rebuild(-4.61,-2.10,b,1.97,0x455260)
  rebuild(2.46,3.74,b,1.97,0x455260)
  rebuild(3.74,6.27,b,.91,0x455260)
 }else if(id==='194'){
  for(const [a,e]of [[-18.782,-16.978],[-16.918,-15.114],[-13.382,-11.578],[-11.518,-9.714]]){
   for(const y of [1.289,5.158]){
    if(y<2&&a>-11.6)continue
    bay(a,e,y,y+1.354,.063,-.159,0x727f92,0x4a4d55,[(a+e)/2])
   }
  }
  // 既存の段と庇の間。元の壁の四隅と測量立面の左右のガラス、中央桟。
  bay(-11.448,-9.668,.444,2.472,.088,-.096,0x464b50,0x787b7b,[-10.558])
  for(const a of [-11.36,-10.514]){
   box(a,a+.802,.532,1.408,-.096,.004,0x676e71,metal)
   box(a,a+.802,1.408,1.478,-.096,.013,0x85898a,metal)
  }
  // 壁面に重複した窓の印刷を外す。窓の穴と扉は維持。
  rebuild(l,h,b,t,0x787c80)
  for(const x of [-18.68,-13.30,-7.9,-2.48,2.9]){
   const y=x< -18?.62:b
   box(x-.056,x+.056,y,t,-.006,.225,0x464a4c,metal)
  }
  for(const v of [10,19,29,40,51,60,71,81,91,101,112,123,139,155,215,251,262,276]){
   const y=8-v/36
   const sections=(y>5.15&&y<6.54)?[[l,-18.79],[-15.10,-13.39],[-9.7,h]]:
    (y>1.28&&y<2.66)?[[l,-18.79],[-15.10,-13.39],[-9.65,h]]:
    y<2.48?[[l,-11.46],[-9.65,h]]:[[l,h]]
   for(const [a,e]of sections)box(a,e,y-.011,y+.011,-.003,.018,0x555a60,metal)
  }
  for(const [a,e,d]of [[-18.68,-17.7,.54],[-17.42,-16.5,.48],[-16.22,-15.29,.46]])box(a,e,b,.62,-.006,d,0x9c9a97,metal)
  const vent=pieces(10,new T.CylinderGeometry(.5,.5,1,20))
  for(const [x,z]of [[-18.10,.54],[-16.96,.48],[-15.84,.46]])vent(x,.324,z+.006,.472,.014,.472,0x575754,0,Math.PI/2)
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
  // 06OC95880A。後壁と左端の折れ、前面別の戸と機器。壁への一枚の写り込みは切り取る。
  holes.push([-2.09,4.58,b,2.704])
  // 全体の周辺標高ではなく、手前の地面と各上端の差で高さをとる。
  const matte=pieces(9)
  box(-2.09,-1.80,b,2.704,-.54,-.505,0x6d5142,matte)
  box(-1.82,-1.80,b,2.704,-.505,-.378,0x88614b,matte)
  box(-1.80,4.58,b,2.704,-.416,-.378,0x926b50,matte)
  for(const x of [-2.09,4.546])box(x,x+.034,b,2.704,x<0?-.505:-.378,.002,0xa18a77,matte)
  box(-1.48,-1.225,2.225,2.473,-.378,-.287,0x989491,metal)
  // 左側の3面は高さと見込みが異なる。右下は上の面より9mm奥。
  box(-1.695,-.098,b,1.479,-.378,-.224,0x80796f,matte)
  box(-1.695,-.696,b,1.479,-.224,-.186,0x827b6f,metal)
  for(const [x,X,z,a,y] of [[-1.691,-1.188,-.171,-1.611,.797],[-1.18,-.697,-.169,-1.113,.79],[-.686,-.101,-.209,-.623,1.05]]){
   const high=x>-.69
   box(x,X,high?.679:b+.004,1.474,high?-.224:-.186,z,0xbab5a6,metal)
   box(a-.017,a+.017,y-.048,y+.048,z,z+.003,0x9e988d,metal)
  }
  box(-.686,-.101,b+.004,.67,-.224,-.218,0x78716b,metal)
  // 前面の円周は反射強度の変曲点を採用。羽根や銘板の文字は未確認。
  const disk=pieces(10,new T.CylinderGeometry(.5,.5,1,32))
  const rim=pieces(10,new T.LatheGeometry([[.221,-.010],[.221,.006],[.229,.011],[.238,.006],[.238,-.010]].reverse().map(p=>new T.Vector2(...p)),32))
  for(const [a,e,h,z,u,y] of [[.188,1.069,.693,.10,.54,.408],[1.685,2.571,.706,.098,2.04,.42]]){
   box(a,e,b,h,-.204,z-.012,0x928d85,matte)
   box(a+.006,a+.811,b,h-.031,z-.012,z,0x948f84,metal)
   box(a+.006,a+.811,h-.031,h,z-.012,z+.004,0xa7a196,metal)
   disk(u,y,z+.002,.442,.004,.442,0x736f68,0,Math.PI/2)
   rim(u,y,z,1,1,1,0x918a7f,0,Math.PI/2)
  }
  // 右側は別の扉2枚。上部2か所の矩形と中央の縦長の金具のみ。
  // 壁際の測点に残る段。扉の前端を越え、約0.29mまで張り出す。
  box(2.809,4.546,b,.188,-.378,.292,0x827769,matte)
  box(3.098,4.31,.188,2.414,-.291,.019,0x343130,matte)
  for(const [a,e,x]of [[3.11,3.697,3.633],[3.708,4.303,3.774]]){
   box(a,e,.195,2.4,.019,.05,0x453f3d,metal)
   box(x-.027,x+.027,1.198,1.378,.05,.056,0x605b58,metal)
  }
  for(const x of [3.324,3.516])box(x-.065,x+.065,2.051,2.266,.05,.056,0x302c2c,matte)
 }else if(id==='051'){
  arenaWings(box,metal,pieces)
 }else if(id==='107'){
  // 実測された白い張り出し。正面から上方へ奥に引いていく輪郭。
  rebuild(-1.57,1.29,b,2.88,0x646a70)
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
  const shape=new T.ExtrudeGeometry(outline,{depth:2.41,bevelEnabled:false,curveSegments:3})
  shape.rotateY(Math.PI/2)
  // 白い面の中央と右端は高さ1.5で約0.16mずれる。
  const vertices=shape.attributes.position
  for(let i=0;i<vertices.count;i++){
   const u=vertices.getX(i)-1.24,v=vertices.getZ(i)
   if(v>0)vertices.setZ(i,v*Math.min(.98,.953-.193*Math.max(0,u-.3)))
  }
  shape.computeVertexNormals()
  // 上端と左右の小口は平面を保ち、曲面のみ断面位置を共有する頂点の法線を揃える。
  const normals=shape.attributes.normal,rows=new Map()
  for(let i=0;i<vertices.count;i++){
   if(normals.getZ(i)<.12)continue
   const y=vertices.getY(i)
   if(!rows.has(y))rows.set(y,[])
   rows.get(y).push(i)
  }
  for(const row of rows.values()){
   const n=new T.Vector3()
   for(const i of row)n.add(new T.Vector3().fromBufferAttribute(normals,i))
   n.normalize()
   for(const i of row)normals.setXYZ(i,n.x,n.y,n.z)
  }
  shape.translate(-1.24,0,0)
  pieces(0,shape)(0,0,0,1,1,1,0xb5bdc4)
 }else if(id==='120'){
  for(const [a,e,c,f]of [[-29.91,-29.11,.52,2.32],[2.49,3.29,.37,2.32],[24.09,24.89,.52,2.32],[29.39,30.19,.37,1.88]]){
   bay(a,e,c,f,.068,-.192,0x4a5053,0x878481)
  }
  // 暗い設備の前面と壁面は測点列が別。明確な継ぎ目のある区画は分割する。
  const inlet=pieces(10,new T.CylinderGeometry(.5,.5,1,20))
  for(const [a,e,d,y] of [[-43.3,-39.2,1.15,1.95],[-34.9,-30.7,1.18,1.95],[-19.4,-15.4,1.2,1.95],[-12.1,-10.1,1.2,1.95],[-4.9,.43,.8,2.1],[6.08,7.3,.56,1.80]]){
   box(a,e,b,y,d-.52,d,0x535356,metal)
  }
  for(const a of [-25,-23.59]){
   box(a,a+1.22,b,1.95,-.01,.455,0x9d9b96,metal)
   box(a+.13,a+1.19,1.95,3.37,-.01,.366,0xaba79c,metal)
   for(const y of [.73,1.51,2.28,2.98])inlet(a+.61,y,y<1.95?.461:.372,.601,.014,.601,0x646160,0,Math.PI/2)
  }
  for(const a of [-3.56,-2.28,-.94])box(a-.036,a+.036,b,1.76,.8,.855,0xaca89f,metal)
  box(-4.9,.43,1.76,2.09,.8,.842,0xa8a59f,metal)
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
  bay(24.774,25.975,b,2.124,.062,-.135,0x3c3d40,0x777576)
  box(24.35,26.22,2.18,2.29,-.006,.97,0x999b9b,metal)
  for(const [a,e,d,y] of [[-2.13,-.92,.90,2.25],[5.05,6.26,.91,2.25],[14.72,15.94,.93,2.25],[22.08,23.37,1.01,2.25],[27.9,29.2,.56,1.65],[29.4,30.48,.56,1.65]]){
   box(a,e,b,y,-.006,d,0x918a80,metal)
  }
  for(const [a,e,z]of [[.63,1.46,.36],[7.34,8.23,.14]])box(a,e,b,1.46,-.005,z,0x96938e,metal)
  for(const [a,e]of [[-4.45,-2.82],[2.73,4.36],[9.95,11.62],[17.16,18.94]]){
   // 小庇の直下とその上の帯は、反射の中央値が約0.1m異なる。
   holes.push([a,e,b,2.18])
   box(a,e,b,2.18,-.207,-.152,0x555358)
   for(const x of [a,e-.04])box(x,x+.04,b,2.18,-.152,0,0x686668)
  }
  rebuild(-4.46,11.97,b,3.54,0x646565)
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
   [-72.4,-71.4,1.6,-.65],[-71,-69.5,1.6,-.7],[-69,-67.959,1.6,-.65],[-67.94,-66.9,1.6,-.65],[-66.3,-64.5,1.8,-.6],[-54.4,-53.4,1.8,-.3],[-51.4,-50.1,1.8,-.3],[-36.2,-35.2,1.8,-.2],[-32.8,-31.8,1.8,-.2],[-31.3,-29.8,1.8,-.2],[-20.5,-19.7,.8,-.7],[-11.8,-10.6,1.8,-.6],[-10.3,-9.2,1.4,-.6],[-5.2,-4.3,1.4,-.6],[-4,-3.1,.9,-.6],[-2.8,-1.2,1.4,-.5],[3,4.6,1.8,-.6],[4.9,6.2,1.4,-.5],[6.7,9.2,1.4,-.5],[13.4,14.3,1.2,-.5],[14.6,15.6,1.4,-.5],[15.9,16.8,1.4,-.5]
  ]
  box(l,h,b,2.42,z-.134,z,0x656264)
  for(const [a,e,y,f] of boxes)box(a,e,b,y,z,f,0x85878a)
  ports(east?[
   [4.21,-.8,.52,[.54]],[5.42,-.8,.54,[.54]],[6.56,-.8,.56,[.78]],
   [8.10,-.8,.54,[.58]],[10.46,-.8,.56,[.59]],
   [13.77,-.8,.59,[.74]],[15.24,-.8,.59,[.78]],[16.83,-.8,.59,[.74]],
   [22.44,-.7,.57,[.61,1.26]]
  ]:[
   [-71.90,-.65,.54,[.57,1.18]],[-68.56,-.65,.54,[.61,1.18]],[-67.52,-.65,.54,[.53,1.18]]
  ])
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
  // 下段三条の間も点群ではっきり暗くなる。
  rebuild(-6.08,2.31,b,1.86,0x888b8c)
  for(const y of [.15,.45])box(-6.08,2.31,y-.043,y+.043,-.005,.182,0x44454a,metal)
  for(const x of [-5.2,-3.45,-1.71,.06,1.8])box(x-.039,x+.039,.502,1.86,-.005,.15,0x4f5359,metal)
  box(-8.68,-7.72,b,1.95,-.007,.78,0x73797f,metal)
  box(-7.4,-6.2,b,1.05,-.007,.78,0x7c8182,metal)
  box(2.42,3.29,b,1.86,-.007,.55,0x838789,metal)
 }else if(id==='273'){
  box(-12,-11,b,1.55,-.006,.80,0x888a87)
  box(-8.30,-5,b,1.64,-.006,1.0,0x5a5955)
  // 現地写真の小窓は手前左の機器と別の二枚の戸にある。
  for(const x of [-.02,.81])box(x-.143,x+.143,1.48,1.76,-.008,.031,0x171b22)
  // 屋上手摺の実際の空隙を抜く。縦材は測量立面の線の中心だけ。
  holes.push([-14.59,-.48,3.886,4.84])
  for(const y of [3.886,4.53,4.773])box(-14.59,-.48,y,y+.052,-.041,.041,0x8a8d8d,metal)
  for(const px of [18,28,39,49,59,68,78,88,97,107,118,128,147,155,166,174,184,195,203,214,222,232,243,252,271,291,320,326,335,345,354,364,372,383,391,401,410,419,429,437,447,456,466,475,483,493,502,510]){
   const x=px/36-15
   for(const [a,e]of [[3.938,4.53],[4.582,4.773]])box(x-.022,x+.022,a,e,-.025,.025,0x717476,metal)
  }
  bay(-13.56,-12.008,.171,2.325,.061,-.134,0x47474a,0x666769)
  bay(-10.442,-9.617,.171,2.325,.061,-.135,0x46474a,0x606266)
  const pipe=pieces(10,new T.CylinderGeometry(.5,.5,1,8))
  for(const [px,y,Y]of [[142,1.55,3.88],[154,1.55,3.88],[165,1.55,3.88],[378,1.65,3.88],[399,1.65,3.88],[416,1.65,3.45]]){
   const u=px/36-15
   pipe(u,(y+Y)/2,.034,.084,Y-y,.084,0x898c8d)
  }
 }else if(id==='104'){
  gateRear({l,h,b,t,holes,box,metal,ports})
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
  if(!west)box(-1.21,1.21,2.491,2.609,-.016,.932,0x484142,metal)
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
   profile.moveTo(.018,1.925);profile.lineTo(-z,1.925);profile.lineTo(-z,top-z)
   profile.quadraticCurveTo(-z,top,.018,top)
   profile.closePath()
   extrude(profile,X-x,g=>{g.rotateY(Math.PI/2);g.translate(x,0,0)})
  }
  const pipe=new T.Shape()
  pipe.moveTo(6.47,1.925);pipe.lineTo(6.47,3.07)
  pipe.bezierCurveTo(6.47,3.62,6.81,3.98,7.33,3.98)
  pipe.lineTo(12.24,3.98);pipe.lineTo(12.56,4.24);pipe.lineTo(12.56,6.3)
  pipe.lineTo(13.14,6.3);pipe.lineTo(13.14,4.24)
  pipe.bezierCurveTo(13.14,3.72,12.79,3.39,12.24,3.39)
  pipe.lineTo(7.33,3.39);pipe.lineTo(7.06,3.07);pipe.lineTo(7.06,1.925);pipe.closePath()
  extrude(pipe,.6,g=>g.translate(0,0,-.008))
  // 縦管の下、壁から離れた上下2本の横材。支柱は高さ1.05・1.20の両方に出る6列。
  const member=new T.Shape()
  member.moveTo(-3.48,.19);member.lineTo(7.48,.19);member.lineTo(9.14,.91)
  member.lineTo(9.14,1.49);member.lineTo(7.45,.83);member.lineTo(-3.48,.83);member.closePath()
  extrude(member,.66,g=>g.translate(0,0,1.26))
  for(const [x,X]of [[-3.94,-3.25],[2.97,3.89]])box(Math.max(-3.48,x),X,.83,1.48,-.006,1.37,0x797c80,metal)
  box(-6.07,-5.52,1.562,1.94,-.01,.65,0x818287,metal)
  box(-5.52,9.15,1.47,1.991,.62,1.989,0x87898d,metal)
  box(-5.52,7.08,1.553,1.935,-.012,.62,0x85878d,metal)
  for(const x of [-4.8,-2.25,-.4,2.95,5.61,7.39]){
   box(x-.051,x+.051,b,1.983,1.984,2.158,0x5e6062,metal)
  }
  // 壁との接合部5か所。立面36px/mで位置と幅を採寸。
  for(const x of [180,262,511,594,840])box(x/36-11,(x+39)/36-11,5.98,6.56,-.007,.092,0x929395,metal)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  pieces(10,geo)(0,0,0,1,1,1,0x8a8b91)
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
  pieces(10,g)(0,0,0,1,1,1,0x959699)
  ports([[-3.80,-.364,.515,[.70],-.672],[-2.70,.121,.454,[.41],-.381],[-1.50,.465,.59,[.74],-.136],[-.18,.534,.63,[.78],.061]])
 }else if(id==='139'){
  // 外壁前の2台。手前の樹幹と干渉しない範囲。
  box(-3.34,-2.39,b,1.65,-.009,.62,0x97958d,metal)
  box(-2.07,-1.1,b,1.65,-.009,.62,0x969591,metal)
  ports([[-2.95,.62,.552,[.59,1.19]],[-1.62,.62,.556,[.59,1.19]]])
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
  // 0-8の屋根前端のみ。既存の屋根がはしごを横断する箇所を切り欠く。
  let roof
  if(r.id==='104'){
   const p=g.attributes.position.array,[x,z,nx,nz]=r.pose
   const [l,h]=r.bounds
   roof=[]
   for(let i=0;i<index.length;i+=3){
    if(index[i]===index[i+1]||index[i]===index[i+2])continue
    let front=false,ok=true
    for(let k=i;k<i+3;k++){
     const j=index[k]*3,dx=p[j]-x,dz=p[j+2]-z,u=dx*nz-dz*nx,v=dx*nx+dz*nz
     if(Math.abs(p[j+1]-4.203)>.008||Math.min(Math.abs(u-l),Math.abs(u-h))>.012||Math.min(Math.abs(v),Math.abs(v+23.07))>.012){ok=false;break}
     if(Math.abs(v)<.01&&Math.abs(u-h)<.01)front=true
    }
    if(ok&&front)roof.push(i)
   }
   if(roof.length!==1)return
   for(let i=0;i<index.length;i+=3){
    if(index[i]===index[i+1]||index[i]===index[i+2])continue
    let left=true,right=true,edge=false,low=false
    for(let k=i;k<i+3;k++){
     const j=index[k]*3,dx=p[j]-x,dz=p[j+2]-z,u=dx*nz-dz*nx,v=dx*nx+dz*nz
     if(Math.abs(u-l)>.012)left=false
     if(Math.abs(u-h)>.012)right=false
     if(Math.abs(v)<.008)edge=true
     if(p[j+1]<3.069)low=true
    }
    if(edge&&low&&(left||right))roof.push(i)
   }
   if(roof.length!==27)return
  }
  // 関西館の別棟で、入口前の投影面2枚だけを外す。4三角形の対応が崩れた版は無変更で返す。
  if(r.id==='111'){
   const p=g.attributes.position.array,[x,z,nx,nz]=r.pose
   const covers=[]
   for(let i=0;i<index.length;i+=3){
    if(index[i]===index[i+1]||index[i+1]===index[i+2])continue
    let good=true
    for(let k=i;k<i+3;k++){
     const j=index[k]*3,dx=p[j]-x,dz=p[j+2]-z,u=dx*nz-dz*nx,v=dx*nx+dz*nz
     if(v<.466||v>.505||p[j+1]>2.49||u<-10.69||u>-3.02){good=false;break}
    }
    if(good)covers.push(i)
   }
   if(covers.length!==4)return
   for(const i of covers)index[i+1]=index[i+2]=index[i]
  }
  // Matsuriの既存2画面。表示面と下の掲示を測点に合わせて分離。
  let screens,panels
  if(r.id==='051'){
   const p=g.attributes.position.array,[x,z,nx,nz]=r.pose
   screens=[];panels=arenaBody(g,r.pose)
   if(!panels)return
   // 近景の分割後は元の番号が変わるため四隅と深さで選ぶ。
   for(const [a,e,Y,D,B]of [[-42.471,-30.97,10.58,.312,.064],[-7.796,3.682,10.629,.335,.087]]){
    const start=panels.length,front=screens.length
    for(let i=0;i<index.length;i+=3){
     if(index[i]===index[i+1]||index[i]===index[i+2]||index[i+1]===index[i+2])continue
     let valid=true,face=true
     for(let k=i;k<i+3;k++){
      const j=index[k]*3,dx=p[j]-x,dz=p[j+2]-z,u=dx*nz-dz*nx,v=dx*nx+dz*nz
      if(!(Math.min(Math.abs(u-a),Math.abs(u-e))<.006&&Math.min(Math.abs(v-D),Math.abs(v-B))<.005&&
       Math.min(Math.abs(p[j+1]-2.01),Math.abs(p[j+1]-Y))<.012)){valid=false;break}
      if(Math.abs(v-D)>.005)face=false
     }
     if(valid){
      panels.push(i)
      if(face)screens.push(i)
     }
    }
    if(panels.length-start!==10||screens.length-front!==2)return
   }
  }
  let state=cache.get(light)
  if(!state){
   const {root,holes}=assemble(light,r)
   if(g.attributes.venue)for(const child of root.children){
    if(!child.material.defines.FACADES)continue
    const id=g.attributes.venue.getX(index[ids[0]])
    child.geometry.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(child.geometry.attributes.position.count).fill(id),1))
   }
   const shape=roof?outside(g,roof,r.pose,[[10.14,11.24,-.64,.04]],roof):holes.length?outside(g,ids,r.pose,holes):null
   if(roof&&!shape)return
   let inset=null
   if(screens){
    const face=outside(g,screens,r.pose,[])
    if(!face||face.attributes.position.count!==12)return
    inset=new T.Mesh(arenaFaces(face),m.material);root.add(inset)
   }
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
  if(screens){
   for(const i of panels)index[i+1]=index[i+2]=index[i]
   g.index.needsUpdate=true
  }
  if(roof)for(const i of roof)index[i+1]=index[i+2]=index[i]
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
