// PLATEAU近景の同一面を対象に、立面の測定列と点群の奥行きを使って組み立てる。
import {facade,panel,wallKit} from './glazing.js'
const records=[
{"id":"192","group":"35","label":"3-35-0","pose":[-41.69549937,-161.21050061,0.99625248,0.0864928],"bounds":[-10.5163,4.7769,-0.0256,8.1683],"count":2,"grooves":[0.0833,0.25,0.3889,0.5556,0.6944,0.8611,1.0,1.1667,1.3056,1.4444,1.6111,1.75,1.8889,2.0556,2.1944,2.3611,2.5,2.6667,2.8056,2.9722,3.1111,3.2778,3.4167,3.5833,3.75,3.8889,4.0556,4.1944,4.3611,4.5278,4.6667,4.8333,5.0,5.1389,5.3056,5.4722,5.6111,5.7778,5.9444,6.0833,6.25,6.4167,6.5833,6.75,6.8889,7.0556,7.2222,7.3889,7.5556,7.7222,7.8611]},
{"id":"229","group":"61","label":"3-61-0","pose":[170.81948707,243.45878785,0.55772927,0.83002293],"bounds":[-17.7399,12.9992,-0.026,9.7234],"count":16,"grooves":[-17.5,-17.1389,-16.75,-16.3889,-16.0,-15.6389,-15.25,-14.8889,-14.5278,-14.1667,-13.7778,-13.4167,-13.0556,-12.6944,-12.3056,-11.9444,-11.5833,-11.2222,-10.8333,-10.4722,-10.1111,-9.75,-9.3611,-9.0,-8.6389,-8.2778,-7.9167,-7.5556,-7.1667,-6.8056,-6.4444,-6.0833,-5.75,-5.3889,-5.0,-4.6389,-4.2778,-3.9167,-3.5833,-3.1944,-2.8611,-2.4722,-2.1389,-1.7778,-1.4167,-1.0556,-0.6944,-0.3333,0.0278,0.3889,0.75,1.1111,1.4444,1.8333,2.1667,2.5556,2.9167,3.2778,3.6389,4.0,4.3611,4.7222,5.0833,5.4444,5.7778,6.1667,6.5278,6.8889,7.25,7.6111,7.9722,8.3056,8.6667,9.0278,9.4167,9.7778,10.1389,10.5278,10.8611,11.25,11.6111,11.9722,12.3333,12.6944]},
{"id":"171","group":"27","label":"3-27-0","pose":[-683.02544814,-420.26703688,0.3657327,0.93071993],"bounds":[-4.7206,2.3492,-0.0242,3.0817],"count":2},
{"id":"172","group":"27","label":"3-27-0","pose":[-761.67714819,-470.80138905,-0.99974142,0.02273975],"bounds":[-4.3096,2.7173,-0.026,3.4276],"count":2},
{"id":"258","group":"86","label":"3-86-0","pose":[-377.01983076,32.49979471,0.27886864,-0.96032926],"bounds":[-10.3312,19.7478,-0.0258,5.5176],"count":2,"grooves":[-8.0833,-6.0556,-4.0833,-2.1111,-0.1389,1.9444,3.9444,5.9167,7.8889,9.8889,11.9444,13.9167,15.8889,17.8889]},
{"id":"129","group":"11","label":"3-11-0","pose":[215.11238252,-196.1762953,0.50995136,-0.86020324],"bounds":[-0.8345,2.8323,-0.026,3.7608],"count":2,"strips":[[[50,119],[11,63,79,131]],[[21,89],[11,34,80,102]],[[50,118],[10,78,130]],[[19,88],[10,78]]]},
{"id":"131","group":"11","label":"3-11-0","pose":[204.55486174,-183.30986391,-0.86018326,-0.50998506],"bounds":[-6.2608,2.808,-0.026,2.853],"count":2,"strips":[[[63,121,168,218,264,315],[29,74,88,132,179,218,228,275,325]],[[38,97,146,193,243,288,340],[30,49,88,108,157,204,252,300,350]],[[63,121,167,217,264,315],[28,73,87,131,178,227]]]}
]
function create(light,r){
 const {id,pose,bounds,grooves}=r
 const {finish,glass,metal}=wallKit(light,id,...pose)
 const [l,h,b,t]=bounds
 const box=(a,e,c,f,z,d,color,draw=glass)=>{
   if(e>a&&f>c&&d>z)draw((a+e)/2,(c+f)/2,(z+d)/2,e-a,f-c,d-z,color)
 }
 if(id==='192'){
  // 階段に接する本壁だけ。横材のピッチは高さによって変わる。
  box(l,h,b,t,-.084,-.043,0x70583f)
  const edges=[b,...grooves,t]
  for(let i=1;i<edges.length;i++){
   box(l,h,edges[i-1]+(i>1?.016:0),edges[i]-(i===edges.length-1?0:.016),-.043,.008,0xba9369)
  }
 }else if(id==='229'){
  // 下部の欠き込みを含め、縦材を上下で分割。右端の突き出す細い部分は残す。
  const voidL=4.7796,voidR=11.7745,sill=.9743,head=3.2252
  function run(x,y,u,v){
   box(x,y,u,v,-.114,-.069,0x252d39)
   for(let i=0;i<=grooves.length;i++){
    const a=Math.max(x,i?grooves[i-1]+.024:l)
    const e=Math.min(y,i<grooves.length?grooves[i]-.024:h)
    if(e<=a)continue
    const m=(a+e)/2
    box(a,m-.018,u,v,-.069,.004,0x43495a)
    box(m+.018,e,u,v,-.069,.004,0x404855)
   }
  }
  run(l,voidL,b,8.4122);run(voidL,voidR,b,sill);run(voidL,voidR,head,8.4122)
  run(voidR,h,b,8.4122);box(12.7988,h,8.4122,t,-.114,.012,0x3e4653)
 }else if(id==='171'||id==='172'){
  const west=id==='172',s=west?-.42:-.21
  const centers=(west?[38,89,145,206,259]:[17,74,130,187,249]).map(x=>x/36-5)
  const bar=4-(west?58:68)/36,low=west?.43:.16,top=west?3.04:2.78
  const frame=west?0x484948:0x393f43,wall=west?0xbfc2c2:0x747e87
  const L=centers[0]-.081,H=centers[4]+.081
  box(l,L,b,t,s-.11,0,wall);box(H,h,b,t,s-.11,0,wall)
  box(L,H,b,low,s-.11,0,wall);box(L,H,top,t,s-.11,0,wall)
  for(const x of centers)box(x-.081,x+.081,low,top,s-.11,s,frame,metal)
  for(let i=0;i<4;i++){
   const a=centers[i]+.081,e=centers[i+1]-.081
   box(a,e,bar-.057,bar+.057,s-.11,s,frame,metal)
   box(a,e,low,bar-.057,s-.11,s-.065,west?0xa4a099:0x748087)
   box(a,e,bar+.057,top,s-.11,s-.065,west?0x8f9394:0x707f84)
  }
 }else if(id==='258'){
  box(l,h,b,t,-.069,-.024,0x909c9c)
  const edges=[l,...grooves,h]
  for(let i=1;i<edges.length;i++)box(edges[i-1]+(i>1?.021:0),edges[i]-(i<edges.length-1?.021:0),b,t,-.024,.008,0xb7bfbe)
 }else if(id==='129'||id==='131'){
  const offset=id==='129'?-1:-7
  const lines=(id==='129'?[12,44,76,108,141]:[9,42,74,106]).map(x=>(id==='129'?4:3)-x/36)
  box(l,h,b,t,-.071,-.04,0x8091a3)
  for(const y of lines)box(l,h,Math.max(b,y-.041),Math.min(t,y+.041),-.04,.027,0x384050,metal)
  r.strips.forEach((row,i)=>row.forEach((xs,k)=>{
   for(const u of xs){
    const x=offset+u/36
    box(Math.max(l,x-.031),Math.min(h,x+.031),lines[i+1]+.041,lines[i]-.041,-.04,-.035,k?0x91acc3:0xb09ca7)
   }
  }))
 }
 return finish()
}
const groups=new Map()
for(const r of records){
 const [l,h,b,t]=r.bounds
 if(!groups.has(r.group))groups.set(r.group,[])
 groups.get(r.group).push(facade(r.label,light=>create(light,r),panel(...r.pose,l-.004,h+.004,b-.004,t+.004,r.count,.009)))
}
export function measuredBays(key,meshes,light){
 const list=groups.get(key)
 if(list)for(const install of list)install(meshes,light)
}
