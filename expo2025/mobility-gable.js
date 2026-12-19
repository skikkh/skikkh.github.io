import {portEdge} from './vertiport-edge.js'
// L04、24-9。切妻両面と両側面の測量済みの窓に合わせる。
import * as T from './lib/three.module.min.js'
import {wallKit,facade} from './glazing.js'
const key='3-24-0'
const pose=[-579.94689,-680.955632,-.83082827,-.55652887]
const openings=[[740,12],[838,6],[889,12],[995,8]]
function create(light,points){
  const {metal,glass,pieces,finish}=wallKit(light,'027',...pose)
  const body=[],trim=0xc1c8c7,pane=0x454f59,wall=pieces(0)
  // u は横軸、d は壁から手前を正とする。側面では横軸を反転。
  function frame(side,a,b,l,h,n,cols,rows,door=false){
    const angle=[-Math.PI/2,0,Math.PI/2,Math.PI][side]
    function draw(add,u,y,d,w,t,depth,k){
      const x=side%2?u:n+(side===0?-d:d),z=side%2?n+(side===1?d:-d):u
      add(x,y,z,w,t,depth,k,angle)
    }
    const width=b-a,height=h-l
    const u=(a+b)/2,y=(l+h)/2
    for(let i=0;i<=cols;i++){
      const x=a+width*i/cols
      draw(metal,x,y,-.008,i===0||i===cols ? .072 : .052,height+.059,.133,trim)
    }
    for(let i=0;i<=rows;i++){
      draw(metal,u,l+height*(door&&i===1 ? .62 : i/rows),-.016,width,.069,.13,trim)
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const metalPanel=door&&i===0
      draw(metalPanel?metal:glass,a+width*(j+.5)/cols,door?(i?l+height*.81:l+height*.31):l+height*(i+.5)/rows,
        -.044,width/cols,door?height*(i ? .38 : .62):height/rows,.035,metalPanel?0x9b9f9e:pane)
    }
  }
  const skip=new Set()
  for(const [s,[start,count]] of openings.entries()){
    for(let i=start;i<start+2*count;i+=2){
      const p=points.slice(i-740,i-738).flat()
      const us=p.map(a=>s%2?a.x:a.z),ys=p.map(a=>a.y)
      const n=p.reduce((v,a)=>v+(s%2?a.z:a.x),0)/6
      const a=Math.min(...us),b=Math.max(...us),l=Math.min(...ys),h=Math.max(...ys)
      frame(s,a,b,l,h,n,Math.round((b-a)/1.05),Math.round((h-l)/1.03))
      skip.add(i);skip.add(i+1)
    }
  }
  // 右側の扉だけは独立した2面がある。他の小窓と反対側の扉は立面画素から。
  skip.add(913);skip.add(914)
  frame(2,-26.04,-25.052,.052,2.192,2.124,1,2,true)
  const lower=[[3,-12.19,-11.21,-.021,2.16,-28.856,1,2,true],
    [0,-17.98,-16.66,1.71,2.47,-23.094,1,1],
    [0,-16.39,-15.07,1.71,2.47,-23.094,1,1]]
  for(const args of lower)frame(...args)
  function fill(poly){
    for(let j=2;j<poly.length;j++)for(const v of [poly[0],poly[j-1],poly[j]])body.push(v.x,v.y,v.z)
  }
  // 窓裏に壁が残らないよう、元の三角形を開口四辺で分割する。
  function carve(poly,side,start){
    const k=lower.findIndex(([s],i)=>s===side&&i>=start)
    if(k<0)return fill(poly)
    const [,a,b,l,h]=lower[k],axis=side===0?'z':'x'
    for(const [field,limit,left] of [[axis,a,true],[axis,b,false],['y',l,true],['y',h,false]]){
      const out=[],inside=[]
      for(let i=0;i<poly.length;i++){
        const v=poly[i],w=poly[(i+1)%poly.length]
        const before=(v[field]<limit)===left
        if(before)out.push(v)
        else inside.push(v)
        if(before!==((w[field]<limit)===left)){
          const cut=v.clone().lerp(w,(limit-v[field])/(w[field]-v[field]))
          out.push(cut);inside.push(cut)
        }
      }
      if(out.length>=3)carve(out,side,k+1)
      if(inside.length<3)return
      poly=inside
    }
  }
  for(let i=740;i<1062;i++){
    if(skip.has(i))continue
    carve(points[i-740],i<838?0:i>=995?3:-1,0)
  }
  // 引き戸の段違いは点群から。開き幅は正面立面の暗部を用い、開閉は行わない。
  const face=(a,b,l,h,d,color)=>wall((a+b)/2,(l+h)/2,d/2-.008,b-a,h-l,d+.016,color)
  for(const [a,b] of [[-19.12,-15.01],[-6.42,-2.21]])face(a,b,-.021,5.016,.402,0xcad1ce)
  for(const [a,b] of [[-16.64,-12.50],[-10.35,-6.19]])wall((a+b)/2,2.497,.461,b-a,5.038,.116,0xd7ddda)
  face(-23.05,2.12,5.016,5.351,.553,0xf0f1ed)
  face(-12.54,-10.31,-.022,5.016,.025,0x444548)
  const root=finish()
  const mat=root.children[1].material
  mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    vec3 ray=reflect(-view,n);
    vec3 sky=atmosphere(ray)*mix(.55,.14,power);
    vec3 env=mix(vec3(.196,.186,.162)*mix(1.,.18,power),sky,smoothstep(-.05,.19,ray.y));
    result=mix(result,env,.19+.63*pow(1.-sat(dot(view,n)),5.));
    if(any(isnan(result))`)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(body,3))
  g.computeVertexNormals()
  root.add(new T.Mesh(g,light.material(0,null,[.845,.86,.85],false,true)))
  return root
}
const original=new WeakMap()
const build=facade(key,light=>create(light,original.get(light)),ix=>{
  if(ix.length!==3512*3)return null
  const list=[]
  for(let i=740*3;i<1062*3;i+=3){
    if(ix[i]===ix[i+1]||ix[i]===ix[i+2])return null
    list.push(i)
  }
  return list
})
export function install(meshes,light){
  if(!original.has(light)){
    const g=meshes.find(m=>m.userData.label===key)?.geometry
    if(g?.index.count!==3512*3)return
    const p=g.attributes.position.array,tri=[]
    for(let i=740;i<1062;i++){
      const row=[]
      for(let j=i*3;j<i*3+3;j++){
        const k=g.index.array[j]*3,x=p[k]-pose[0],z=p[k+2]-pose[1]
        const u=x*pose[3]-z*pose[2],d=x*pose[2]+z*pose[3]
        if(Math.abs(i<838?u+23.09:i<889?d:i<995?u-2.125:d+28.855)>.012)return
        row.push(new T.Vector3(u,p[k+1],d))
      }
      tri.push(row)
    }
    original.set(light,tri)
  }
  build(meshes,light)
  portEdge(meshes,light)
}
