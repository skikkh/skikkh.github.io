import {windVertex,clothAir} from './pavilion-wind.js'
// 検品064。会期の8-1〜9-3の同じ並びを優先。立入判定も脚とロープの座標を共有する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const posts=[
 [[35.9,77.771],[36.89,78.01],[37.93,78.262],[39.13,78.552],[40.16,78.802],[41.2,79.053],[42.38,79.339],[43.54,79.62],[44.67,79.893],[46.03,80.222],[47.07,80.474],[48.08,80.718],[49.56,81.077],[50.97,81.418],[52.04,81.677],[53.12,81.938],[54.58,82.291],[55.72,82.567],[56.81,82.831],[57.88,83.09],[58.86,83.327],[59.97,83.596],[61.02,83.85],[62.14,84.121],[63.25,84.389],[64.3,84.644]],
 [[35.9,77.771],[35.878,77.192],[36.156,76.266],[37.21,76.85],[38.27,77.08],[39.29,77.35],[40.31,77.63]],
 [[36.156,76.266],[36.469,75.223],[36.871,73.886],[37.183,72.849],[37.52,71.727],[37.891,70.491]],
 [[62.133,78.944],[62.098,80.283],[62.047,81.169],[61.995,82.086],[61.958,83.12],[62.14,84.121]],
 [[63.347,79.818],[63.391,80.776],[63.242,81.642],[63.129,82.543],[62.998,83.512],[63.25,84.389]],
 [[65.114,84.226],[65.212,82.729],[65.692,82.515],[66.085,81.285],[65.986,80.361],[66.642,79.539]]
]
const queues=[
 [[54.659,66.314],[55.679,67.033],[56.742,67.615],[57.903,68.116],[59.289,68.522],[60.335,68.898],[61.868,69.392],[63.085,69.59]],
 [[53.622,67.77],[54.747,68.326],[55.62,68.798],[57.07,69.455],[58.458,70.027],[59.921,70.444],[61.355,70.83]],
 [[54.158,69.856],[55.397,70.421],[56.781,70.985],[58.264,71.554],[59.57,71.904],[61.14,72.328],[62.423,72.593]],
 [[52.206,70.449],[52.751,70.672],[53.7,71.042],[54.775,71.552],[57.124,72.5],[58.588,73.08],[60.108,73.41],[61.255,73.784]],
 [[52.919,72.443],[54.535,73.099],[56.226,73.791],[57.794,74.359],[59.481,74.774],[60.829,75.014],[61.948,75.356]],
 [[50.809,72.801],[52.222,73.751],[53.642,74.476],[55.513,75.274],[57.363,75.922],[59.13,76.393],[60.384,76.666]],
 [[51.462,75.306],[52.916,75.975],[54.583,76.656],[56.263,77.253],[58.159,77.882],[60.075,78.199],[61.327,78.254]],
 [[46.765,66.836],[47.77,66.149],[48.938,65.51],[49.91,64.87],[51.229,63.968],[52.134,63.472],[53.703,62.024]],
 [[48.705,80.269],[49.421,78.912],[50.256,77.121],[50.851,75.684],[51.419,74.071]],
 [[50.256,77.121],[51.49,77.4],[52.886,77.993],[54.299,78.497],[55.654,79.055],[57.139,79.467],[58.616,80.033],[60.065,80.528]],
 [[60.065,80.528],[60.329,81.704],[60.114,82.905]]
]
const parasols=[[53.844,74.867],[54.974,71.935],[56.748,65.53],[58.51,62.28],[57.597,69.317],[57.14,72.067],[60.796,63.813],[57.149,75.546],[59.605,70.74],[60.795,69.33],[59.514,73.57],[61.56,72.13],[60.32,76.2],[46.101,65.201]]
const maps=[[42.106,78.252,1.295],[62.493,83.735,-0.326]]
const poles=[[52.010,79.370,12.031],[66.633,81.878,8.164],[67.227,80.115,8.164],[67.833,78.368,8.164]]
const routes=[]
function blockLine([x,z],[s,t],r){
 const dx=s-x,dz=t-z
 routes.push([Math.min(x,s)-r,Math.max(x,s)+r,Math.min(z,t)-r,Math.max(z,t)+r,x,z,dx,dz,1/(dx*dx+dz*dz||1),r*r])
}
for(const row of [...posts,...queues]){
 for(let i=1;i<row.length;i++)blockLine(row[i-1],row[i],.239)
 for(const q of row)blockLine(q,q,.342)
}
for(const q of parasols)blockLine(q,q,.435)
for(const q of poles)blockLine(q,q,.314)
for(const [x,z,a] of maps){
 const dx=.36*Math.cos(a),dz=-.36*Math.sin(a)
 blockLine([x-dx,z-dz],[x+dx,z+dz],.351)
}
export function courtBlocked(x,z){
 if(x<35||x>68.3||z<61.45||z>85.1)return false
 for(let i=0;i<routes.length;i++){
  const v=routes[i]
  if(x<v[0]||x>v[1]||z<v[2]||z>v[3])continue
  const u=x-v[4],w=z-v[5],s=Math.max(0,Math.min(1,(u*v[6]+w*v[7])*v[8]))
  if((u-s*v[6])**2+(w-s*v[7])**2<v[9])return true
 }
 return false
}

// 既存の英字と篆書は赤い文字面だけ。別の館と共用の図集の他の面は残す。
function transfer(source,slots,p,c,uv,idx,t,rgb){
 const index=source.geometry.index,I=index.array,pos=source.geometry.attributes.position
 const ids=new Map()
 for(const j of slots){
  for(let k=j;k<j+3;k++){
   const i=I[k]
   if(!ids.has(i)){
    ids.set(i,p.length/3)
    p.push(pos.getX(i),pos.getY(i),pos.getZ(i))
    uv.push(t,0);c.push(...rgb)
   }
   idx.push(ids.get(i))
  }
  I[j+1]=I[j+2]=I[j]
 }
 index.needsUpdate=true
}
// 7-0〜2。南の4個は共通の近景に元から存在する。点群から得た中心と角度別の半径で置き換える。
const southPebbles=[[45869,45998,[24.077,0.308,70.974,0.572,0.481,0.478],"eYKAfXt4dXJwbm1tbW5wcnV4e32AgYOEhISEhISEg46KhX94cmxmYV5dXV9jaG51fYWLjpCRkJCPkJGRkJaQh392bmVcUktHR0lNVF5se4qVnJ6enJqampucmpGIfnVvaWFURDYuLC8zO0hddouao6anpqShoJ+dmYF1a2VkZWBSPCUYFhoeJjZScoyaoaSoq6uopJ6WjG5iWlZaYWNXPB8NCg4TGy9RdY6Ymp6mrrGvp5yNfWNXUU5TXmZfRSQOCAwRGjFXfZOYl5uns7i1rJ2JdGBWUE1RXGlnUTEXDg4THzhegpeamqGvur67sqKLc2RaVFFTXmttXD4kFhQZJ0Bjg5adoqy4wcK+taaQd2tgWlhbY25wYkgvIB0jMkllf5CbpbC7wL+8taiUfnVqZGNla3FwY086LSoxP1FmeIaRnKiwtba0sKiYhYB3cW9wcnJtYlJEOzpASldkb3iBipOboaWnp6OZjYeAfHh2dHBpYFVMR0ZKUFddY2hudHuDipCVmJiUjoN/fHh0cGtlXlhTT05PUVNWWVxfZGlvdXuBhYeHhnNycG5raGVhXltYVlVUVFRVV1lbXWBkZ2tucHJzdGA="],[49871,50024,[28.351,0.261,74.176,0.53,0.347,0.497],"Qzc6PT9CREZISkxPUVJTU1NRT0tIQz86NjMxMDAxNDE5P0JERUZITFFWXGBjZWRiXlhSSkI4LiUeGxwhKDM/RklIR0dKT1dfZ21yc3NwbGdhWU9BMiEUDQ4XJD5LUVFPTU5SWmNsc3h7fHt5d3VxbGNUQSsZDxAbLU9XWlhWVllganN6fn9/fn19fn+AfXVmUj0rIyYyQWFhX1xbXmNsd4CGhoN/fHp8gIaKiH9wXk1CQEZRW2xlX11dX2RseIKJiYV+eXZ4f4mPjoR0ZFlXXGVtcG9lX1xaWVlfaXeBhYN8dnFyeoeQkol6bGVocHl8eG1kXlpUTEZHUWBueHp3cWxsc4GNk4+Fe3Z4foF/d2xkXlZLPDAtNERVY2psaWZmbHiHkZSSjYqKioeAdm9mXE8+KxwWGyk6S1deYWBhZnB+i5Sam5uZlY6EeXBjVUQxHQ4HChUlNkVRV1teYmp1go6XnaCfmpKHfGpbSzooFwsFBw8cKjlFTlVaX2ZueIKLkpaWkouCd1xQQzUoHRUREhcfKDM9Rk1TWV9lbHJ4fX+AfXhxaE5HQDkzLispKSotMjc8QUZLT1RYW15hYmNjYV5ZVEU="],[34319,34460,[32.088,0.26,72.913,0.448,0.347,0.554],"cnNzc3JycXBwb25ubm5ub29wcXJycnNzc3JycnJyc3Fyc3NycG5raWhmZmZnaWtucHJ0dHRzc3JycXBwcG5ydXVzb2tnZGBdXFxdYWZrcXV4eHZ1c3NycG1ra2tzeHh0b2tmX1hST09SWF9ocXl9fXp3dHRzb2llZWl0e3t3cm5mW05DP0BGTlhkcHqBg396dXNxbGVfYGp2fHx6eHRpVUAxLC84RFJgbnqChoV/d3BrZl9cYG52ent/gn5rTjEgHCEsOkxebniBiIyIfXFmX1xdZHJ1d3yGjYZsRycWFBkjMkheb3mAipOUiXdnX19kbHZ1d4COlYpqQyQXFRkfLkZgc3uBi5edloNxZmdudHh3eoWRlIVkQCccHB0hL0ZhdX2CipafnI59c3J2eXp5fISLiHZZPCkhISInNEpidH2Bh5CYmZGGfXt7fHp5en18dGNMNyolJSgvPE5hcHl9gYeMjoyGgX59fHh2dHFrYlRFNy4rLDE5RFJga3N4e3+Cg4OCf318enJva2ZgWE9HPzs5Oz9FTVZfZm1xdXd5ent7enl3dWtoZWFeWlZSUE5OT1FUV1tfY2dqbG5wcXFxcXBvbWI="],[31880,32001,[16.278,0.261,69.548,0.418,0.356,0.554],"WmJjY2RkZGNiYF5bWVZUUlFRUVFSVFVXWFpbXV5fYWdpamxub3BvbGdgWVNNSUdGRkhLTlJWWVtdX2FjZWhpa25ydnp8eXJoW09GQD08PD5CR09WXF9gYWNlZ2VjY2ZsdH2CgnpsW0o/OTY2Njc7Qk5aZGhoZmZmZl1YVllganV+gXlpVEI3MzQ4Ozw+RVJkcXZzbmpoZFdOS05VXmlzeHFfSjgwLzVAS1BRU11vgIaCeHFrYldMSUxQVl9qb2dVQDAqLDdLYG1va258jZSQhHpwZF1ST1BSVl5obGRRPC4nKTdScomOhYCHlp+ckYR4a2ZdWFZWWmJtcGdUPzAoKTdWfJqjnJKTnqemnI+BdG9mYFxbX2hxc2pXRDQrLDlWfZ2sqaGfpqyso5aIe3VsZmFgZGtxcWdXRjgwMT5YeZeorKmoqq2ro5iLgHdwa2dlZ2praF9SRTs2OUVac4ucpKanp6eknZOJgHdybmtpZ2ZkX1dORkA/Q01bbX6LlJmbm5mWkYqDfXRxbmtoZmJfWlVQTEpLTlRdZ3F6gIWIiIiGg397eG5samhmZGFfXVpZWFdYWl1gZGhscHJ0dXZ1dHNycGY="]]
// 228-2・229-0の西側と北側。区画205のうち閉じた8個だけを同じ水盤の石の組に移す。
// 観測頂点を動かさず各稜線を二分。端の接平面への投影を使い、中点のふくらみを12mm以内にする。
function westernStones(I,v,vertices,rgb,uv,tri){
 const groups=[[1143,1272],[1997,2094],[33137,33272],[41577,41716],[28116,28223],[43441,43582],[46407,46620],[48373,48606]]
 const faces=[],pos=[],normal=[],ids=new Map()
 function id(i){
  if(!ids.has(i)){
   ids.set(i,pos.length)
   pos.push(new T.Vector3().fromBufferAttribute(v,i))
   normal.push(new T.Vector3())
  }
  return ids.get(i)
 }
 const ab=new T.Vector3(),ac=new T.Vector3()
 for(const [lo,hi] of groups){
  for(let k=3*lo;k<3*hi+3;k+=3){
   const a=id(I[k]),b=id(I[k+1]),c=id(I[k+2])
   const n=ab.subVectors(pos[b],pos[a]).cross(ac.subVectors(pos[c],pos[a]))
   normal[a].add(n);normal[b].add(n);normal[c].add(n)
   faces.push(a,b,c)
  }
 }
 if(pos.length!==617||pos.some(p=>p.x<-.76||p.x>8.49||p.y<-.094||p.y>.709||p.z<39.25||p.z>69.55))return
 const begin=vertices.length/3,edges=new Map()
 function vertex(p){
  const i=vertices.length/3
  vertices.push(p.x,p.y,p.z);rgb.push(.03,.033,.046);uv.push(17,1)
  return i
 }
 pos.forEach((p,i)=>{normal[i].normalize();vertex(p)})
 const edge=new T.Vector3(),center=new T.Vector3(),shift=new T.Vector3()
 function mid(a,b){
  const key=Math.min(a,b)*pos.length+Math.max(a,b)
  if(!edges.has(key)){
   edge.subVectors(pos[b],pos[a])
   center.lerpVectors(pos[a],pos[b],.5)
   shift.copy(normal[b]).multiplyScalar(edge.dot(normal[b])*.125)
    .addScaledVector(normal[a],-edge.dot(normal[a])*.125)
    .clampLength(0,Math.min(.012,edge.length()*.085))
   edges.set(key,vertex(center.add(shift)))
  }
  return edges.get(key)
 }
 for(let i=0;i<faces.length;i+=3){
  if(i>=(1272-1143+1)*3&&i<(1272-1143+1+2094-1997+1)*3)continue
  const a=faces[i],b=faces[i+1],c=faces[i+2],d=mid(a,b),e=mid(b,c),f=mid(c,a)
  tri.push(begin+a,d,f,d,begin+b,e,f,e,begin+c,d,e,f)
 }
 // HORIBA 納入事例と公式6-0、会期南側の斜め写真。水盤内の一基に特有の窪み。
 // 元の外接範囲と脚の位置を保ち、二方向で見える窪みを回転断面で近似する。
 const rings=18,pieces=36
 const top=vertices.length/3
 for(let i=0;i<=rings;i++){
  const f=i*Math.PI/rings,k=Math.cos(f),r=Math.sin(f)
  const rise=k*(.095+.3125*r*r*(1.-.4066*(r*r-.53)))-.1429*Math.min(k,0)**2
  for(let j=0;j<(i&&i<rings?pieces:1);j++){
   const t=j*Math.PI*2/pieces,u=r*Math.cos(t)*.5437,w=r*Math.sin(t)*.4986
   const side=.9504*u-.311*rise
   vertices.push(7.9513+.8417*side+.5399*w,.2799+.311*u+.9504*rise,69.0367-.5399*side+.8417*w)
   rgb.push(.026,.029,.043)
   uv.push(17,2)
  }
 }
 for(let k=0;k<pieces;k++){
  const a=top+1+k,b=top+1+(k+1)%pieces,end=(rings-2)*pieces
  tri.push(top,b,a,top+1+(rings-1)*pieces,a+end,b+end)
  for(let j=0;j<end;j+=pieces)tri.push(a+j,b+j,a+j+pieces,a+j+pieces,b+j,b+j+pieces)
 }
 for(const [lo,hi] of groups)
  for(let j=3*lo;j<3*hi+3;j+=3)I[j+1]=I[j+2]=I[j]
}
function wetStones(signs,vertices,rgb,uv,tri){
 const rock=signs.find(m=>m.userData.group===205&&m.geometry.index?.count===304467)
 if(!rock)return
 const {index,attributes:{position:v}}=rock.geometry,I=index.array
 westernStones(I,v,vertices,rgb,uv,tri)
 for(const [first,last,axis,bytes]of southPebbles){
  const [x,y,z,a,b,d]=axis,str=atob(bytes)
  if(str.length!==452)throw Error('いのちの未来の石の断面')
  for(let j=3*first;j<3*last+3;j++){
   if(Math.abs(v.getX(I[j])-x)>.72||Math.abs(v.getZ(I[j])-z)>.72)throw Error('南の石の置換範囲')
  }
  const origin=vertices.length/3
  const seg=30
  for(let i=0;i<=16;i++){
   const r=i*Math.PI/16,h=-Math.cos(r),w=Math.sin(r)
   for(let k=0;k<((i===0||i===16)?1:seg);k++){
    const phi=k*Math.PI/15
    const radius=.42+str.charCodeAt(vertices.length/3-origin)/211
    vertices.push(x+w*a*radius*Math.cos(phi),y+h*b*radius,z+w*d*radius*Math.sin(phi))
    uv.push(17,0);rgb.push(.031,.033,.049)
   }
  }
  for(let i=0;i<seg;i++){
   const a=origin+1+i,b=origin+1+(i+1)%seg
   tri.push(origin,a,b,origin+451,b+420,a+420)
   for(let j=0;j<420;j+=seg)tri.push(a+j,a+j+seg,b+j,a+j+seg,b+j+seg,b+j)
  }
  for(let j=3*first;j<3*last+3;j+=3)I[j+2]=I[j+1]=I[j]
 }
 index.needsUpdate=true
}
export function bambooSigns(signs,light){
 const tri=[],vertices=[],uv=[],rgb=[]
 function take(src,size,choose,t,color){
  if(!src)return
  const {index,attributes:{position:p}}=src.geometry,I=index.array
  const face=i=>choose(p.getX(i),p.getY(i),p.getZ(i))
  const list=[]
  for(let j=0;j<I.length;j+=3)if(face(I[j])&&face(I[j+1])&&face(I[j+2]))list.push(j)
  if(list.length===size)transfer(src,list,vertices,rgb,uv,tri,t,color)
 }
 take(signs.find(m=>m.userData.group===103&&m.userData.label==='signs'),607,
  (x,y,z)=>x>52.99&&x<56.65&&y>.043&&y<1.95&&z>79.49&&z<80.82&&z-.334*x>61.845,7,[.715,.049,.052])
 // 公式9-3。文字の正面を囲む明色の縁。接点は位置で統合し、内側の抜きも同じ扱い。
 if(tri.length===607*3){
  const ids=new Map(),edges=new Map(),points=[],offsets=[]
  const join=i=>{
   const q=vertices.slice(i*3,i*3+3),key=q.join(',')
   if(!ids.has(key)){
    ids.set(key,points.length)
    points.push(new T.Vector3(...q));offsets.push([])
   }
   return ids.get(key)
  }
  for(let i=0;i<tri.length;i+=3){
   const t=tri.slice(i,i+3).map(join)
   for(let j=0;j<3;j++){
    const a=t[j],b=t[(j+1)%3],c=t[(j+2)%3]
    const key=Math.min(a,b)+","+Math.max(a,b)
    if(edges.has(key))edges.delete(key)
    else edges.set(key,[a,b,c])
   }
  }
  const up=new T.Vector3(-.334,0,1).normalize()
  for(const [a,b,c] of edges.values()){
   const normal=points[b].clone().sub(points[a]).cross(up).normalize()
   if(normal.dot(points[c].clone().sub(points[a]))<0)normal.negate()
   offsets[a].push(normal);offsets[b].push(normal)
  }
  if(edges.size===597&&offsets.every(o=>!o.length||o.length===2)){
   const pair=offsets.map((o,i)=>{
    if(!o.length)return
    const dir=o[0].clone().add(o[1]).multiplyScalar(1/Math.max(.76,1+o[0].dot(o[1])))
    const start=vertices.length/3
    for(const [w,h] of [[0,.0002],[.008,.0028]]){
     vertices.push(...points[i].clone().addScaledVector(dir,w).addScaledVector(up,h).toArray())
     rgb.push(.726,.703,.711);uv.push(18,0)
    }
    return start
   })
   for(const [a,b] of edges.values()){
    const l=pair[a],r=pair[b]
    tri.push(l,r,r+1,l,r+1,l+1)
   }
  }
 }
 take(signs.find(m=>m.userData.group===207&&m.geometry.index?.count===15078),240,
  (x,y,z)=>x>51.83&&x<68.05&&y<12.05&&z>78.18&&z<82.05,2,[.83,.851,.89])
 // 公式9-2、9-3。英字直下の湾曲した台の上面と側面だけ。下面はそのまま。
 const plinth=signs.find(m=>m.userData.group===103&&m.userData.label==='signs')
 if(plinth){
  const {attributes:{position:p},index:{array:I}}=plinth.geometry
  const deck=[],skirt=[]
  for(let j=9502*3;j<9586*3;j+=3){
   let upper=0,lower=0
   for(let k=j;k<j+3;k++){
    const i=I[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(x>52.7&&x<56.9&&z>79.2&&z<81){
     if(Math.abs(y-.04769)<.0002)upper++
     if(Math.abs(y+.00695)<.0002)lower++
    }
   }
   if(upper===3)deck.push(j)
   if(upper&&lower&&upper+lower===3)skirt.push(j)
  }
  if(deck.length===40&&skirt.length===44){
   transfer(plinth,deck,vertices,rgb,uv,tri,19,[.319,.221,.173])
   transfer(plinth,skirt,vertices,rgb,uv,tri,19,[.112,.094,.093])
  }
 }
 wetStones(signs,vertices,rgb,uv,tri)
 if(tri.length)signs.push(finish('中国館・英字と篆書の赤い文字面と旗竿・南東の黒石',light,vertices,rgb,uv,tri))
}
// 3-48-0 は表裏で形の違う屋根。下向きの面だけを細い横架材とその間の明るい帯に分離。
// 下面の実測.py で抽出した範囲の両端を含む。呼出側で版と面数を確認済み。
const bands=[3231,3242,3864,3864,3866,3867,3869,3875,3900,3912,3937,3950,3952,3952,3961,3978,3987,4039,4050,4065,4896,4935,5274,5280,5465,5468,5476,5478,5482,5485,5490,5492,5496,5499,5504,5506,5512,5514,5520,5522,5956,5959,6206,6207,6215,6224,6243,6244,6259,6259,6266,6266,6269,6269,6289,6289,6291,6292,6297,6298,6301,6302,6305,6306,6311,6312,6317,6318,6323,6323,6328,6333,6358,6360,6366,6368,6374,6376,6380,6382,6388,6390,6395,6397,6402,6404,6410,6412,6417,6419,6428,6430,6445,6448,6450,6451,6454,6455]
const rails=[3587,3593,3608,3611,3613,3613,3615,3615,3617,3618,3621,3623,3625,3625,3628,3631,3633,3633,3636,3638,3640,3641,3644,3664,3865,3865,3868,3868,3877,3881,3913,3936,3951,3951,3953,3960,3979,3986,4044,4049,4076,4081,5390,5391,5400,5401,5409,5409,5418,5418,5427,5427,5436,5436,5449,5449,5460,5460,5507,5507,5530,5531,5534,5535,5538,5541,5546,5547,6238,6238,6253,6253,6256,6256,6277,6280,6285,6286,6293,6293]
// 左の階段。既設の笠木・踏み面・蹴上げ・側板は別の反射にする。
const cap=[1925,1936,1957,1966,1984,1995,2014,2027,2032,2035]
const treads=[2078,2081,2086,2091,2098,2101,2104,2114,2278,2279,2282,2285,2288,2289,2292,2295,2298,2299,2302,2304,2307,2309,2312,2313,2316,2319,2322,2323,2326,2331,2334,2341,2344,2347,2350,2351,2354,2357,2360,2361,2364,2365,2368,2371,2374,2375,2378,2381,2384,2385,2388,2391,2394,2395,2398,2399,2402,2405,2408,2409,2412,2415,2418,2425,2428,2430,2433,2435,2438,2440,2443,2445,2448,2450,2453,2455,2458,2460,2463,2465,2468,2470,2473,2479,2484,2487,2492,2493,2496,2499]
const rises=[1760,1763,2280,2281,2286,2287,2290,2291,2296,2297,2300,2301,2305,2306,2310,2311,2314,2315,2320,2321,2324,2325,2332,2333,2342,2343,2348,2349,2352,2353,2358,2359,2362,2363,2366,2367,2372,2373,2376,2377,2382,2383,2386,2387,2392,2393,2396,2397,2400,2401,2406,2407,2410,2411,2416,2417,2426,2427,2431,2432,2436,2437,2441,2442,2446,2447,2451,2452,2456,2457,2461,2462,2466,2467,2471,2472,2480,2483,2488,2491,2494,2495]
const railSides=[1784,1786,1799,1801,1812,1814,1828,1829,1842,1847,1854,1855,1876,1877,1890,1893,1895,1895,1897,1901,1903,1909,1911,1913,1915,1918,1921,1923,1937,1939,1941,1944,1947,1950,1953,1955,1967,1969,1971,1974,1977,1979,1981,1982,1996,2000,2002,2004,2006,2008,2010,2012,2028,2030,2036,2039,2041,2041,2044,2044,2046,2046,2048,2048,2050,2052,2054,2055,2057,2057,2059,2059,2061,2061,2063,2063,2065,2066,2068,2068,2071,2071,2073,2073,2075,2075,2077,2077,2082,2082,2085,2085,2094,2094,2097,2097,2102,2102,2115,2116,2137,2138,2141,2144,2147,2150,2155,2156,2159,2160,2165,2166,2169,2170,2175,2176,2179,2180,2183,2184,2193,2196,2199,2199,2205,2206,2209,2212,2276,2277]
function moveRoof(src,p,c,uv,idx){
 for(const [ranges,kind]of [[bands,8],[rails,9],[cap,12],[treads,13],[rises,14],[railSides,15]]){
  const slots=[]
  for(let i=0;i<ranges.length;i+=2)for(let j=ranges[i];j<=ranges[i+1];j++)slots.push(3*j)
  transfer(src,slots,p,c,uv,idx,kind,[1,1,1])
 }
}
function finish(name,light,p,c,uv,idx){
 const geo=new T.BufferGeometry()
 for(const [k,a,s] of [['position',p,3],['color',c,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,s))
 geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
 const part=new T.Mesh(geo,courtMaterial(light))
 part.name=name
 return part
}

// 前庭は近景の一組で着脱。可動列の脚・縄・傘の骨には材質ごとの描画を増やさない。
export function bambooCourt(light,src){
 const p=[],c=[],uv=[],idx=[],tone=new T.Color()
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const two=Math.PI*2,steel=0xa4abb3,brass=0xba9051
 function emit(x,y,z,tint,t=0,u=0){
  if(last!==tint){tone.setHex(tint).convertLinearToSRGB();last=tint}
  p.push(x,y,z);c.push(tone.r,tone.g,tone.b);uv.push(t,u)
  return p.length/3-1
 }
 let last
 function rect(a,b,d,e){idx.push(a,b,d,a,d,e)}
 function quad(a,b,d,e,col,t){
  const i=p.length/3
  for(const v of [a,b,d,e])emit(v.x,v.y,v.z,col,t)
  rect(i,i+1,i+2,i+3)
 }
 function box(x,y,z,w,h,d,ang,color,t=0){
  const a=Math.cos(ang),b=Math.sin(ang)
  const point=(u,v,f)=>V(x+w*u*a+d*f*b,y+v*h,z-w*u*b+d*f*a)
  const corner=i=>point((i&1)-.5,((i&2)>>1)-.5,((i&4)>>2)-.5)
  const q=Array.from({length:8},(_,i)=>corner(i))
  for(const [i,j,k,l]of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])quad(q[i],q[j],q[k],q[l],color,t)
 }
 function lathe(x,z,profile,n,t){
  let i=0
  for(const [h,r,col] of profile){
   for(let j=0;j<n;j++){
    const a=j*two/n
    const k=emit(x+r*Math.cos(a),h,z+r*Math.sin(a),col,t)
    if(i>0){
     const q=j===0?k+n-1:k-1
     rect(q-n,q,k,k-n)
    }
   }
   i++
  }
  const v=p.length/3-n
  for(let j=1;j<n-1;j++)idx.push(v,v+j+1,v+j)
 }
 function cord(a,b,r,sag,color,t,sections=8,n=5){
  const d=V().subVectors(b,a).normalize(),v=V(d.z,0,-d.x).normalize()
  for(let i=0;i<=sections;i++){
   const s=i/sections,at=a.clone().lerp(b,s)
   at.y-=4*s*(1-s)*sag
   const up=V().subVectors(b,a);up.y+=4*sag*(2*s-1)
   up.cross(v).normalize()
   for(let j=0;j<n;j++){
    const A=two*j/n,du=Math.cos(A)*r,dv=Math.sin(A)*r
    const k=emit(at.x+du*v.x+dv*up.x,at.y+dv*up.y,at.z+du*v.z+dv*up.z,color,t,s)
    if(i){
     const q=j===0?k+n-1:k-1
     rect(q-n,q,k,k-n)
    }
   }
  }
 }
 moveRoof(src,p,c,uv,idx)
 // 天井の既存割付と同じ中心線を下面の各三角形で切り、勾配に追従させる。
 const end=idx.length
 for(let i=0;i<end;i+=3){
  if(uv[2*idx[i]]!==8)continue
  const q=idx.slice(i,i+3).map(k=>V(...p.slice(k*3,k*3+3)))
  const u=q.map(({x,z})=>(x-68.39)*(.9526+.012*.3043)+(z-67.02)*(.3043-.012*.9526)+26.54)
  for(let j=Math.ceil(Math.min(...u)/2.396);j*2.396<=Math.max(...u);j++){
   const r=[]
   for(let k=0;k<3;k++){
    const l=(k+1)%3,t=j*2.396
    if((u[k]<t)!==(u[l]<t))r.push(q[k].clone().lerp(q[l],(t-u[k])/(u[l]-u[k])))
   }
   if(r.length!==2||r[0].distanceToSquared(r[1])<1e-8)continue
   const [a,b]=r
   const pt=(v,s,h)=>V(v.x+s*.0277,v.y-h,v.z+s*.0085)
   for(const s of [-1,1])quad(pt(a,s,0),pt(b,s,0),pt(b,s,.058),pt(a,s,.058),0x604635,9)
   quad(pt(a,-1,.058),pt(b,-1,.058),pt(b,1,.058),pt(a,1,.058),0x604635,9)
  }
 }
 // 西側の梁端。8-1と西側の正面夜景で二つ並ぶ光点を確認。奥の個数と取付高さは梁割りで補間。
 const nodes=[[-26.619,16.339,-1.071],[-26.63,15.969,-2.26],[-26.64,15.603,-3.467],[-26.67,15.283,-4.685],[-26.681,14.903,-5.872],[-26.696,14.569,-7.072],[-26.711,14.244,-8.273],[-26.726,13.929,-9.473],[-26.738,13.628,-10.662],[-26.72,13.341,-11.845],[-26.736,13.046,-13.087],[-26.752,12.762,-14.329],[-26.766,12.505,-15.488],[-26.782,12.24,-16.73],[-26.798,11.99,-17.952],[-26.813,11.757,-19.131],[-26.829,11.529,-20.331],[-26.843,11.307,-21.553],[-26.859,11.098,-22.753],[-26.874,10.899,-23.953],[-26.889,10.724,-25.05],[-26.904,10.542,-26.25]]
 for(const [a,b,d]of nodes){
  const az=-Math.atan2(.3043,.9526)
  for(const dx of [.228,.384]){
   const x=68.39+.9526*(a+dx)-.3043*d,z=67.02+.3043*(a+dx)+.9526*d
   box(x,b-.048,z,.118,.141,.13,az,0x725a44,1)
   box(x,b-.104,z,.111,.086,.134,az,0xeac68a,16)
  }
 }
 const done=new Set()
 for(const rows of [posts,queues]){
  const wood=rows===posts
  for(const row of rows){
   for(let i=0;i<row.length;i++){
    const [x,z]=row[i],point=row[i+1]||row[i-1]
    const heading=-Math.atan2(point[1]-z,point[0]-x)
    const key=x+','+z
    if(!done.has(key)){
     done.add(key)
     if(wood){
      box(x,.012,z,.294,.024,.286,heading,0x5b3727,1)
      box(x,.031,z,.295,.018,.29,heading,0xb77343,1)
      box(x,.448,z,.064,.829,.064,heading,0xa06239,1)
      box(x,.869,z,.094,.042,.094,heading,0xba7749,1)
      box(x,.91,z,.061,.046,.061,heading,0x9c532c,1)
      box(x,.945,z,.075,.029,.075,heading,0xb36c3d,1)
     }else{
      lathe(x,z,[[0,.139,0x434348],[.016,.139,steel],[.03,.116,steel],[.036,.027,0x687078],[.83,.0215,steel],[.838,.035,0x727783],[.919,.035,steel]],12,2)
     }
    }
    if(i===0)continue
    const [ox,oz]=row[i-1]
    if(wood){
     const a=V(ox,.832,oz),b=V(x,.832,z),d=a.distanceTo(b)
     const s=Math.min(.197,d*.163)
     cord(a,b,.0118,s,0x9c8a77,3)
     for(const [v,u]of [[a,b],[b,a]]){
      const m=v.clone().lerp(u,.032/d),l=v.clone().lerp(u,.133/d)
      m.y-=4*s*.032/d*(1-.032/d);l.y-=4*s*.133/d*(1-.133/d)
      cord(m,l,.0148,0,brass,2,1,6)
     }
    }else{
     const dx=.004*(z-oz)/Math.hypot(x-ox,z-oz),dz=-.004*(x-ox)/Math.hypot(x-ox,z-oz)
     for(const side of [-1,1]){
      const a=ox+side*dx,b=oz+side*dz,d=x+side*dx,e=z+side*dz
      quad(V(a,.84,b),V(a,.894,b),V(d,.894,e),V(d,.84,e),0xc82039,4)
     }
    }
   }
  }
 }
 for(let i=0;i<parasols.length;i++){
  const [x,z]=parasols[i]
  lathe(x,z,[[0,.247,0x171819],[.033,.247,0x18191c],[.057,.061,0x313233],[.334,.04,0x26272b],[.337,.021,0x948c83],[2.431,.021,0xaaa69a]],12,0)
  const layers=[[1.108,.206],[1.27,.183],[1.639,.098],[1.695,.089],[1.762,.116],[2.31,.079],[2.393,.043],[2.427,.015]]
  const n=28
  for(let h=0;h<layers.length;h++){
   const [y,r]=layers[h]
   for(let j=0;j<n;j++){
    const a=two*j/n+i*.22+.19*(y-2)
    const radius=r*(j%2===0?.81:1)*(.982+.079*Math.cos(3*a+i))
    const wave=h===0?.046*Math.cos(3*a+i)+.023*Math.sin(7*a+i):0
    const k=emit(x+Math.cos(a)*radius,y+wave,z+Math.sin(a)*radius,j%2?0xeceaf0:0xbcbcc5,5)
    if(h>0){
     const q=j===0?k+n-1:k-1
     rect(q-n,q,k,k-n)
    }
   }
  }
  lathe(x,z,[[1.65,.101,0x887d75],[1.704,.101,0xa49c92]],12,0)
  lathe(x,z,[[2.416,.027,0xc4bfb9],[2.448,.022,0xdddad0]],8,0)
 }
 // 8-2・9-2の中央開口。両視点で読める外周と下部の淡色面に限る。
 {
  const x=55.26,z=62.059,a=.901
  const place=(u,h,f,w,y,t,color,kind=4)=>box(x+u*Math.cos(a)+f*Math.sin(a),h,z-u*Math.sin(a)+f*Math.cos(a),w,y,t,a,color,kind)
  for(const u of [-.243,.243]){
   place(u,.037,0,.129,.074,.322,0x8a8989,2)
   place(u,.114,0,.046,.08,.057,0x686562,2)
  }
  place(0,1.028,0,.674,1.748,.069,0x57544f,2)
  place(0,1.166,.036,.646,1.435,.005,0xf2efed)
  place(0,.309,.036,.646,.279,.005,0xc1d6cb)
 }
 // 西の立て札は8-1と9-2。東の同形は9-3の支柱と列の向きからの推定。
 for(const [x,z,a]of maps){
  const X=(u,h,f)=>V(x+u*Math.cos(a)+f*Math.sin(a),h,z-u*Math.sin(a)+f*Math.cos(a))
  // 正面の地図と虫眼鏡、説明の段組。読み取れない字・二次元コードの内容は生成しない。
  const w=x<50?.68:.639,scale=w/.68
  for(const d of [-.243,.243]){
   const u=X(d,0,0)
   box(u.x,.037,u.z,.129,.074,.322,a,0xb3b1ae)
   box(u.x,.15,u.z,.046,.233,.057,a,0x87898e,2)
  }
  box(x,1.025,z,w,1.735,.068,a,0xbec0c4)
  const first=p.length/3
  for(const [u,h]of [[-.336,.16],[.336,.16],[.336,1.89],[-.336,1.89]]){
   const v=X(u*scale,h,.035)
   emit(v.x,v.y,v.z,0xf4f2f1,6,u)
  }
  rect(first,first+1,first+2,first+3)
  const mark=(u,h,ww,hh,angle,tint,f=.036)=>{
   const node=(x,y)=>X(scale*(u+x*ww*Math.cos(angle)-y*hh*Math.sin(angle)),h+x*ww*Math.sin(angle)+y*hh*Math.cos(angle),f)
   quad(node(-.5,-.5),node(.5,-.5),node(.5,.5),node(-.5,.5),tint,5)
  }
  const edge=0x574343,ink=0x39323b,brown=0xa56549
  const ring=(u,h,r,b,tint)=>{
   for(let i=0;i<20;i++){
    const t=i*two/20
    const at=(n,d)=>X((u+d*Math.cos(n))*scale,h+d*Math.sin(n),.039)
    quad(at(t,r-b),at(t,r),at(t+two/20,r),at(t+two/20,r-b),tint,5)
   }
  }
  ring(-.128,1.29,.113,.013,edge)
  mark(.031,1.168,.154,.024,-.637,ink,.041)
  mark(-.135,1.293,.142,.143,-.246,0xc6bdb5)
  for(let j=-2;j<=2;j++){
   mark(-.133+j*.021,1.291-j*.005,.0065,.125,-.246,edge,.037)
   mark(-.133+j*.005,1.291+j*.021,.12,.0085,-.246,0x857166,.038)
  }
  mark(-.184,.864,.158,.176,.212,0xd3c7c4)
  ring(-.209,.927,.051,.009,edge)
  mark(-.122,.789,.059,.084,.4,brown,.039)
  ring(.151,.738,.035,.023,brown)
  for(const u of [-.177,.169]){
   for(const [h,N]of [[1.411,4],[1.012,6],[.597,3]]){
    if(u<0&&h>.7)continue
    mark(u,h,.105,.011,0,brown)
    for(let j=0;j<N;j++)mark(u,h-.025*(j+1),.191-.038*((j*5+N)%3),.007,0,edge)
   }
  }
  mark(-.256,1.846,.079,.014,0,brown)
  mark(-.221,1.818,.148,.008,0,edge)

 }
 for(const [x,z,y] of poles){
  const near=x<60
  lathe(x,z,[[0,.145,steel],[.023,.145,steel],[.038,.102,steel],[.08,.081,steel]],12,2)
  lathe(x,z,[[y-.041,.088,0x716652],[y+.026,.087,0xb69e75],[y+.07,.024,0xdcc796]],10,2)
  const n=near?24:16,m=near?12:8
  for(let j=0;j<=n;j++){
   const u=j/n,fall=u*(near?2.15:1.392)
   for(let k=0;k<=m;k++){
    const v=k/m,h=y-.156-v*(near?1.51:1.031)-fall*.912
    const fold=Math.sin(19*u+3.4*v+x)*(.046+.127*u)
    const i=emit(x+.087+.35*fall+fold*.37,h+.094*u*Math.sin(10*u+v),z-.24*fall+fold,0xf4ebe5,10+u,v)
    if(j&&k)rect(i-2-m,i-1,i,i-1-m)
   }
  }
 }
 // 既存文字に残る下地と脚。台の角付近の金属のみを締める。
 for(const [x,z] of [[55.98,80.496],[56.47,80.63]])box(x,.084,z,.055,.168,.055,-.274,0x29262a)
 return finish('中国館・前庭の可動列と隣館の三旗',light,p,c,uv,idx)
}
function courtMaterial(light){
 const vertexShader=windVertex+'uniform float time;\n'+vert.replace('world=modelMatrix*world;',`
   if(uv.x>9.5&&uv.x<11.5){
    float u=uv.x-10.,v=uv.y;
    bool china=position.x<60.;
    float span=u*(china?2.15:1.392);
    float pole=china?0.:1.+floor(.5+(81.878-position.z-.24*span)/1.755);
    float x=china?52.010:(pole<1.5?66.633:pole<2.5?67.227:67.833);
    float z=china?79.370:(pole<1.5?81.878:pole<2.5?80.115:78.368);
    float h=(china?12.031:8.164)-.156-v*(china?1.51:1.031);
    float wave=sin(3.4*v+x)*.046;
    vec3 pin=vec3(x+.087+.37*wave,h,z+wave);
    world.xyz+=flyPanel(position-pin,u,1.-v,10.1+pole,time,china?1.51:1.031);
   }
   world=modelMatrix*world;
  `)
 return new T.ShaderMaterial({uniforms:{...light.uniforms,clothVelocity:clothAir(light)},vertexColors:true,side:T.DoubleSide,vertexShader,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  float five(vec2 point,vec2 at,float radius,float theta,float width){
   vec2 d=point-at;
   float angle=atan(d.y,d.x+.0000001)-theta;
   float T=1.25663706;
   float a=mod(angle+.62831853,T)-.62831853;
   float t=length(d)*cos(1.25663706-abs(a))-.30901699*radius;
   return 1.-smoothstep(-width,width,t);
  }
  float printOval(vec2 a,vec2 c,vec2 r,float width){
   float t=length((a-c)/r);
   float s=min(.95,width/min(r.x,r.y));
   return 1.-smoothstep(1.-s,1.+s,t);
  }
  void main(){
   vec2 F=vec2((U.x-10.)*1.5,U.y);
   float u=P.x*.752-P.z*.659;
   float th=max(.0001,length(fwidth(F))*.39);
   float pixel=max(.00001,length(fwidth(P)));
   float risePos=fract((P.y-.0036)/.155-.001);
   float riseWidth=clamp(fwidth(P.y)/.155,.002,.54);
   float grainWidth=fwidth(u*.125+P.y*24.);
   if(P.y<captureFloor)discard;
   vec3 view=normalize(cameraPosition-P);
   vec3 n=normalize(toolNormal);
   if(dot(n,view)<0.)n=-n;
   float e=max(night,after),lit=.53+.25*n.y+.35*max(0.,dot(n,sun));
   float d=(P.z-63.)*.95-(P.x-56.)*.304;
   vec3 lamp=vec3(.84,.49,.27);
   vec3 sky=vec3(.145,.184,.27);
   vec3 base=col;
   vec3 day=base*lit,evening=base*(vec3(.068,.077,.117)+lamp*(.291-.20*smoothstep(1.,15.,d)));
   if(U.x>18.5){
    day=base*(.79+.25*lit);
    // 台座の下端は暗く、上面には英字近くの赤がわずかに戻る。
    float top28=abs(n.y);
    evening=base*vec3(.29,.211,.208)+vec3(.057,.004,.007)*top28;
   }else if(U.x>17.5){
    float edge28=pow(1.-sat(abs(dot(n,view))),2.);
    day=base*(.74+.22*lit)+.124*edge28;
    evening=vec3(.124,.041,.045)+.039*edge28;
   }else if(U.x>16.5){
    // 黒い石の上向きの面にだけ空が返る。カメラの移動で反射の位置も変わる。
    vec3 ray=reflect(-view,n);
    float sheen=pow(1.-sat(dot(view,n)),3.6);
    float skyView=smoothstep(.06,.7,ray.y);
    float sunSpot=pow(sat(dot(ray,sun)),45.);
    vec3 sceneSky=atmosphere(normalize(vec3(ray.x,max(.045,ray.y),ray.z)));
    vec3 stone=base*(.83+.143*n.y);
    float glint=pow(sat(dot(ray,normalize(vec3(.16,.61,-.71)))),11.)*.34;
    day=stone+sceneSky*(.219+.53*sheen)*skyView+vec3(.459,.468,.503)*(sunSpot+glint)+vec3(.048,.058,.089)*sheen;
    evening=stone*.574+sceneSky*(.056+.233*sheen)*skyView+sky*.153*sheen;
    // 水盤のヘモグロビン形状の表面。薄い空の反射と雲・直射による短いハイライト。
    if(U.y>1.5){
     float sheenCloud=pow(sat(dot(ray,sun)),121.);
     vec3 film=vec3(.836,.884,.966)*(.058+.114*smoothstep(.132,.536,ray.y)+.067*sheen);
     float dome=pow(sat(dot(ray,normalize(vec3(-.352,.686,.642)))),5.);
     float roll=smoothstep(-.28,.06,ray.y);
     day=stone+sceneSky*(.231+.436*sheen)*skyView+film*roll*(.327+.84*dome);
     day+=vec3(.988,.977,.968)*(.679*sheenCloud+.428*sunSpot+.521*glint)+vec3(.097,.119,.153)*sheen;
     day*=.77+.23*smoothstep(.038,.156,P.y);
     evening+=vec3(.74,.714,.864)*(.13*sheen+.217*glint)*smoothstep(.212,.668,ray.y);
    }
   }else if(U.x>15.5){
    day=vec3(1.46,1.28,.956);
    evening=vec3(1.98,1.603,1.32);
   }else if(U.x>14.5){
    day=vec3(.394,.23,.144)*(.719+.57*lit);
    evening=vec3(.582,.342,.151)*(.65+.216*n.y+.148*cos(P.y*6.));
   }else if(U.x>13.5){
    float lip=(1.-smoothstep(.48,1.1,riseWidth))*smoothstep(.826-riseWidth,.892+riseWidth,risePos);
    day=mix(vec3(.131,.135,.171),vec3(.577,.564,.559),lip);
    evening=mix(vec3(.047,.042,.05),vec3(.411,.338,.243),lip);
   }else if(U.x>12.5){
    day=vec3(.315,.328,.357)*(.81+.28*lit);
    evening=vec3(.287,.246,.203);
   }else if(U.x>11.5){
    day=vec3(.69,.467,.292);
    evening=vec3(1.23,.842,.488);
   }else if(U.x>9.5){
    if(P.x<60.){
     float star=five(F,vec2(.25,.25),.15,-1.570796,th)+five(F,vec2(.50,.10),.05,2.601173,th)
        +five(F,vec2(.6,.2),.05,2.999696,th)+five(F,vec2(.6,.35),.05,3.419893,th)+five(F,vec2(.50,.45),.05,3.816334,th);
     base=mix(vec3(.797,.016,.016),vec3(1.,.75,.014),sat(star));
    }else{
     // 右奥の三旗はクウェート館。同じ緑・白・赤の三段と黒い台形が夜の別方向でも読める。
     base=mix(vec3(.013,.208,.087),vec3(.877),smoothstep(.333-th,.333+th,F.y));
     base=mix(base,vec3(.625,.007,.02),smoothstep(.667-th,.667+th,F.y));
     float black=min(.375,min(F.y,1.-F.y)*1.125)-F.x;
     base=mix(base,vec3(.008),smoothstep(-th,th,black));
    }
    day=base*(.63+.46*abs(dot(n,sun)))+.038;
    evening=base*(P.x<60.?.18:.355);
   }else if(U.x>7.5){
    float span=(P.x-68.39)*.9526+(P.z-67.02)*.3043;
    float depth=(P.x-68.39)*.3043-(P.z-67.02)*.9526;
    float seam=abs(fract((span+26.54+.012*depth)/2.396+.5)-.5)*2.396;
    float edge=abs(fract((depth-.008)/1.2-.3975+.5)-.5)*1.2;
    float sub=abs(fract((span+.011*depth)/.083+.5)-.5);
    float w=clamp(pixel*.39,.001,.35);
    float thin=1.-smoothstep(.021-w,.036+w,seam);
    float fade=(1.-smoothstep(.02,.095,pixel))*(1.-smoothstep(.025,.083+2.*w,sub));
    float shade28=.983-.188*smoothstep(.31,.495,edge)-.052*fade;
    vec3 timber28=vec3(.374,.274,.209)*(1.+.082*sin(span*.96));
    if(U.x>8.5){
     // 西端の梁に沿って夜景で読める小さな点光。器具数は見えた区間からの近似。
     float lateral=span+26.368+.0119*depth;
     float axial=mod(depth-.487,1.2)-.6;
     float spot=1.-smoothstep(.052-w,.16+w,length(vec2(lateral,axial)));
     float g=1./(1.+lateral*lateral*6.);
     day=timber28*.817+vec3(.22,.141,.08)*spot;
     evening=timber28*vec3(.976,.777,.647)+vec3(.44,.302,.174)*g+vec3(.486,.344,.22)*spot;
    }else{
     vec3 cover28=mix(vec3(.885,.889,.927),vec3(.584,.587,.63),smoothstep(12.,27.,depth))*shade28;
     float through=1.-.61*smoothstep(4.,14.,depth);
     float joint=thin*(1.-smoothstep(.127,.375,w));
     day=mix(cover28,timber28,joint);
     evening=mix(vec3(.914,.819,.714)*shade28*through,timber28*.878,joint);
    }
   }else if(U.x>6.5){
    day=base*vec3(.98,1.,1.);
    // expocn-b18。英字の赤と篆書の橙寄りの光。縁と厚みは発光させない。
    float seal28=smoothstep(55.72,55.93,P.x);
    float warmth28=seal28*(.67+.33*smoothstep(.37,1.66,P.y));
    float facing28=.89+.11*sat(dot(n,view));
    evening=mix(vec3(1.46,.164,.184),vec3(1.56,.382,.259),warmth28)*facing28;
   }else if(U.x>5.5){
    vec2 q=vec2(abs(U.y),P.y);
    vec2 eye=q-vec2(.157,1.667);
    eye.x+=eye.y*.246;
    float spot=printOval(eye,vec2(.0),vec2(.102,.14),pixel*.45);
    spot*=1.-printOval(eye,vec2(.0,-.047),vec2(.055,.069),pixel*.42);
    spot+=printOval(eye,vec2(.005,-.1),vec2(.085,.042),pixel*.48);
    spot+=printOval(q,vec2(.001,1.555),vec2(.034,.023),pixel*.44);
    base=mix(base,vec3(.025,.018,.029),sat(spot));
    day=base*(.77+.16*lit);
    evening=base*.215;
   }else if(U.x>4.5){
    day=base*(vec3(.548,.571,.634)+.287*lit);
    evening=base*(lamp*.131+sky*.288);
   }else if(U.x>3.5){
    day=base*(.718+.258*lit);
    evening=base*.213;
   }else if(U.x>2.5){
    float strand=1.+.187*sin(U.y*167.+2.5*n.z)*(1.-smoothstep(.004,.021,pixel));
    day=base*strand*(lit+.155);
   }else if(U.x>1.5){
    vec3 ray=reflect(-view,n);
    float glint=pow(max(0.,dot(ray,sun)),41.);
    float reflection=smoothstep(-.14,.74,ray.y);
    day=base*(.474+.619*reflection+.128*pow(max(0.,1.-abs(ray.y)),6.))+vec3(.54)*glint;
    evening=base*(.073+.041*reflection)+lamp*(.32*pow(max(0.,dot(ray,normalize(vec3(.19,.44,-1.)))),14.));
   }else if(U.x>.5){
    float grain=1.+.068*sin(146.*u+.31*sin(19.*P.y))*(1.-smoothstep(.11,.7,grainWidth));
    day=base*grain*(lit+.186);
   }
   gl_FragColor=vec4(haze(mix(day,evening,e),P),1.);
  }`})
}
