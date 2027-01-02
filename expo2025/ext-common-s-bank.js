// 盛り上げた植え床の草。離れると20cm格子の表を読まなくなり、茶色い土だけの面になっていた。
// 被覆を頂点に持たせ、平らな植え床の遠景と同じく、密度の平均で草と土を分ける。
import {lush} from './venue-grass.js'

const N=40
export function bankLeaf(geometry,cells,key){
  const p=geometry.attributes.position.array,out=new Uint8Array(p.length/3),memo=new Map()
  // 60cm四方の平均。土のない升は数えない。
  const mean=(u,v)=>{
    let sum=0,n=0
    for(let b=v-1;b<=v+1;b++)for(let a=u-1;a<=u+1;a++){
      const i=Math.floor(a/N),j=Math.floor(b/N),t=cells.get(key(i,j))
      if(!t||t.shadowOnly)continue
      const k=a-i*N+(b-j*N)*N
      if(!t.data[4*k]||t.interior?.[k]===2)continue
      sum+=lush(t,k);n++
    }
    return n?Math.round(sum/n):0
  }
  for(let i=0;i<out.length;i++){
    const u=Math.round(p[3*i]*5),v=Math.round(p[3*i+2]*5),id=(v+8192)*16384+u+8192
    let c=memo.get(id)
    if(c===undefined)memo.set(id,c=mean(u,v))
    out[i]=c
  }
  return out
}

export function bankFar(mat){
  const near="float cover=smoothstep(.2,.72,soil.r)*(raisedBed?strength:1.);"
  if(!mat.fragmentShader.includes(near))throw Error('盛り上げた植え床の被覆を確認してください')
  mat.vertexShader='#ifdef RAISED_BED\nattribute float bankLeaf; varying float bankCover;\n#endif\n'+mat.vertexShader.replace('void main(){','void main(){\n#ifdef RAISED_BED\nbankCover=bankLeaf;\n#endif\n')
  mat.fragmentShader='#ifdef RAISED_BED\nvarying float bankCover;\n#endif\n'+mat.fragmentShader.replace(near,`
        #ifdef RAISED_BED
        float cover=smoothstep(.2,.72,mix(bankCover,soil.r,strength));
        #else
        float cover=smoothstep(.2,.72,soil.r);
        #endif`)
}
