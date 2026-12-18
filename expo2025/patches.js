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
  function ground(x,z){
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
      g.computeVertexNormals()
      const surface=new T.Mesh(g,light.material(1))
      surface.name=name
      scene.add(surface)
    }
  }
  return {ground,add}
}
