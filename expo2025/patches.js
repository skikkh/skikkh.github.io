import {buildVenueNormals} from './normal-fast.js'
import {galleryHeight,galleryGround} from './gallery-grade.js'
import {womenGround,womenHeight} from './women-ground.js'
import {westHeight,westCourt} from './west-court.js'
import * as T from './lib/three.module.min.js'

// 同じ頂点と対角線を地表メッシュ、靴底、クリックした地点の判定に使う。
export async function heights(unpack){
  const [data,west]=await Promise.all([unpack('siteground'),unpack('west-court')])
  const n=new DataView(data).getUint32(0,true)
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)))
  let offset=n+4
  const tiles=meta.map(([name,x0,z0,sx,sz,h])=>{
    const count=(sx+1)*(sz+1),values=new Int16Array(data,offset,count)
    offset+=2*count
    return {name,x0,z0,sx,sz,h,x1:x0+sx*h,z1:z0+sz*h,values}
  })
  if(offset!==data.byteLength)throw Error('地表の範囲が合いません')
  // S08 棟40。下階の構造床72面の外縁74点だけ。高さの最大差0.057mm。
  const edge40=[-139467,92353,-140072,95991,-139723,99933,-138304,103779,-135863,107082,-132769,109539,-129397,111023,-118839,114183,-124002,131433,-134537,128273,-138188,127651,-142119,128002,-145979,129438,-149282,131864,-151723,134976,-153212,138343,-165933,180917,-166561,184556,-166212,188497,-164770,192343,-162352,195646,-159235,198103,-155863,199588,49585,261008,53213,261614,57167,261279,61004,259843,64307,257418,66772,254306,68260,250939,81051,208093,81679,204471,81330,200529,79889,196683,77470,193364,75888,192119,79563,192470,83493,192391,87517,191832,91517,190779,95424,189215,99145,187141,102564,184635,105634,181731,108262,178540,110448,175125,112145,171566,113401,167992,94819,162103,169240,-86818,169798,-89754,169752,-92978,168938,-96265,167380,-99377,165147,-102041,162426,-104068,159496,-105377,156565,-106015,46306,-118605,42980,-118605,39538,-117823,36306,-116196,33562,-113850,31492,-110994,30213,-107930,13933,-52541,-40325,-39616,-80744,-51711,-84372,-52318,-88326,-51967,-92163,-50531,-95466,-48105,-97931,-45009,-99419,-41626]
  function ground(x,z){
    if(x>=-274.097&&x<=-240.46&&z>=-117.661&&z<=-79.638){
      const a=(x+257.44)*10000,b=(z+105.8)*10000
      let room=false
      for(let i=0,j=edge40.length-2;i<edge40.length;j=i,i+=2){
        const q=edge40[i+1],Q=edge40[j+1]
        if((q>b)!==(Q>b)&&a<edge40[i]+(edge40[j]-edge40[i])*(b-q)/(Q-q))room=!room
      }
      if(room)return .1556314+.000066525*(x+257.44)+.000034506*(z+105.8)
    }
    for(const t of tiles){
      if(x<t.x0||x>=t.x1||z<t.z0||z>=t.z1)continue
      const col=(x-t.x0)/t.h,row=(z-t.z0)/t.h
      const i=Math.floor(col),j=Math.floor(row),u=col-i,v=row-j
      const k=j*(t.sx+1)+i,y=t.values
      const a=y[k],b=y[k+1],c=y[k+t.sx+1],d=y[k+t.sx+2]
      return .001*(u+v<=1?a+(b-a)*u+(c-a)*v:d+(b-d)*(1-v)+(c-d)*(1-u))
    }
    return galleryHeight(x,z)??womenHeight(x,z)??westHeight(x,z)
  }
  function add(scene,light,shape){
    westCourt(scene,light,shape,west)
    womenGround(scene,light,shape)
    galleryGround(scene,light,shape)
    for(const {name,x0,x1,z0,z1,sx,sz,h,values} of tiles){
      const path=new T.Path([[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>new T.Vector2(x,-z)))
      shape.holes.push(path)
      const g=new T.PlaneGeometry(x1-x0,z1-z0,sx,sz)
      const attr=g.attributes.position
      for(let j=0,k=0;j<=sz;j++)for(let i=0;i<=sx;i++,k++)attr.setXYZ(k,x0+i*h,values[k]*.001,z0+j*h)
      buildVenueNormals(g)
      const surface=new T.Mesh(g,light.material(1))
      surface.name=name
      scene.add(surface)
    }
  }
  return {ground,add}
}
