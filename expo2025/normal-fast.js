import {BufferAttribute,BufferGeometry} from './lib/three.module.min.js'

// 表面の法線を面の順に加算する。Float32への丸め位置と零長の扱いはThree.jsと同じ。
export function buildVenueNormals(g){
  const p=g.attributes?.position, index=g.index
  let normal=g.attributes?.normal
  const xyz=a=>a?.itemSize===3&&!a.normalized&&!a.isInterleavedBufferAttribute&&a.array instanceof Float32Array
  if(g.computeVertexNormals!==BufferGeometry.prototype.computeVertexNormals||
     g.normalizeNormals!==BufferGeometry.prototype.normalizeNormals||!xyz(p)||p.count<128||
     (normal&&(!xyz(normal)||normal.count!==p.count||p.array.buffer===normal.array.buffer))||
     (index&&(index.itemSize!==1||index.normalized||index.isInterleavedBufferAttribute||
       !(index.array instanceof Uint16Array||index.array instanceof Uint32Array)))||
     (index?index.count:p.count)%3!==0)return g.computeVertexNormals()
  if(!normal){
    normal=new BufferAttribute(new Float32Array(p.array.length),3)
    g.setAttribute('normal',normal)
  }else normal.array.fill(0)
  const pos=p.array, out=normal.array, ids=index?.array
  const end=ids?ids.length:p.count
  for(let i=0;i<end;i+=3){
    const a=3*(ids?ids[i]:i),b=3*(ids?ids[i+1]:i+1),c=3*(ids?ids[i+2]:i+2)
    const x=pos[c]-pos[b], y=pos[c+1]-pos[b+1], z=pos[c+2]-pos[b+2]
    const u=pos[a]-pos[b], v=pos[a+1]-pos[b+1], w=pos[a+2]-pos[b+2]
    const nx=y*w-z*v, ny=z*u-x*w, nz=x*v-y*u
    if(ids){
      const ax=out[a]+nx,ay=out[a+1]+ny,az=out[a+2]+nz
      const bx=out[b]+nx,by=out[b+1]+ny,bz=out[b+2]+nz
      out[c]+=nx;out[c+1]+=ny;out[c+2]+=nz
      out[b]=bx;out[b+1]=by;out[b+2]=bz
      out[a]=ax;out[a+1]=ay;out[a+2]=az
    }else{
      out[a]=out[b]=out[c]=nx
      out[a+1]=out[b+1]=out[c+1]=ny
      out[a+2]=out[b+2]=out[c+2]=nz
    }
  }
  for(let i=0;i<out.length;i+=3){
    const x=out[i],y=out[i+1],z=out[i+2]
    const inv=1/(Math.sqrt(x*x+y*y+z*z)||1)
    out[i]=x*inv;out[i+1]=y*inv;out[i+2]=z*inv
  }
  normal.needsUpdate=true
}
