// 水幕の静止した面の間で、同じ可動噴水上で両時刻に確認できた光だけを移流する。
// 座標は舞台基準。正面カメラから測光面に戻した座標で比較する。
const width=132,pixels=width*76
function segment(lane,t){
  let lo=0,hi=lane.length
  while(lo<hi){
    const k=(lo+hi)>>1
    if(lane[k].times[0]<=t)lo=k+1
    else hi=k
  }
  return lo?lane[lo-1]:null
}
function sample(s,t,out){
  const times=s.times,values=s.values
  let i=0
  while(i<times.length-2&&times[i+1]<t)i++
  const p=i*s.stride,x=(t-times[i])/(times[i+1]-times[i])
  for(let k=0;k<s.stride;k++)out[k]=values[p+k]+x*(values[p+k+s.stride]-values[p+k])
}
function onSheet(q,k,side){
  const upper=side===2,d=upper?0:-4
  const scale=(d+45.3710143)/(q[k+2]+45.3710143)
  const x=1.60765468+scale*(q[k]-1.60765468)-(upper?.05:side?37.5:-37.5)
  const y=3.328598-(upper?17.88:.06)+scale*(q[k+1]-3.328598)
  const cx=(upper?44:27)+x*(upper?88/78:54/46)-.5
  const cy=y*(upper?40/32:27/23)-.5
  if(cx<3||cx>(upper?84:50)||cy<3||cy>(upper?36:23))return null
  return [cx+(upper?22:side?78:0),cy+(upper?36:0)]
}
function peak(q,k,data,side){
  const pos=onSheet(q,k,side)
  if(!pos)return null
  const [x,y]=pos
  const idx=Math.round(y)*width+Math.round(x),p=4*idx
  const r=data[p],g=data[p+1],b=data[p+2]
  // 近い色の光がある時だけ。投影の白や霧による全体の発光は動かさない。
  const R=q[k+4],G=q[k+5],B=q[k+6]
  const dot=r*R+g*G+b*B
  if(Math.max(r,g,b)<24||Math.max(R,G,B)<.025||
     dot*dot<.90*(r*r+g*g+b*b)*(R*R+G*G+B*B))return null
  const strength=Math.max(r,g,b)
  let floor=strength
  for(const offset of [2,2*width,2+2*width,2-2*width]){
    const a=p+offset*4,z=p-offset*4
    floor=Math.min(floor,Math.max(data[a],data[a+1],data[a+2],data[z],data[z+1],data[z+2]))
  }
  if(strength-floor<12)return null
  return [idx,x,y,1-floor/strength]
}
export function jetLightLink(raster){
  const images=[raster(width,76),raster(width,76)]
  const q0=new Float32Array(160),q1=new Float32Array(160),qt=new Float32Array(160)
  const diff=new Float32Array(3*pixels),used=new Uint8Array(pixels)
  const motion=[],counts=new Uint16Array(3)
  let frame=-1
  function prepare(lanes,i,left,right){
    motion.length=0
    counts.fill(0)
    const t=i/5,z=(i+1)/5
    if(t>=1344)return
    used.fill(0)
    for(let j=0;j<8;j++){
      const side=Math.min(2,j>>1)
      if(side===2&&z>=1125&&t<1221.2)continue
      const s=segment(lanes[j],t)
      if(!s||s.end<z)continue
      sample(s,t,q0);sample(s,z,q1)
      for(let k=8;k<160;k+=8){
        const a=peak(q0,k,left,side),b=peak(q1,k,right,side)
        if(!a||!b||used[a[0]]&1||used[b[0]]&2)continue
        const distance=Math.hypot(a[1]-b[1],a[2]-b[2])
        if(distance<.5)continue
        // 同じ領域が両時刻とも明るければ静止成分として残す。
        const p=a[0]*4,r=b[0]*4
        const start=Math.max(left[p],left[p+1],left[p+2])
        const end=Math.max(right[r],right[r+1],right[r+2])
        const f=Math.min(a[3],1-Math.max(right[p],right[p+1],right[p+2])/start)
        const g=Math.min(b[3],1-Math.max(left[r],left[r+1],left[r+2])/end)
        if(f<=0||g<=0)continue
        used[a[0]]|=1;used[b[0]]|=2
        motion.push({s,k,side,a,b,f,g})
        counts[side]++
      }
    }
  }
  function advect(src,dst,t,which){
    dst.set(src);diff.fill(0)
    let prev
    for(const m of motion){
      if(prev!==m.s){sample(m.s,t,qt);prev=m.s}
      const pos=onSheet(qt,m.k,m.side)
      if(!pos)continue
      const [index,a,b]=which?m.b:m.a,ratio=which?m.g:m.f
      const x=index%width+pos[0]-a,y=Math.floor(index/width)+pos[1]-b
      const u=Math.floor(x),v=Math.floor(y),fx=x-u,fy=y-v
      const p=v*width+u
      for(let c=0;c<3;c++){
        const light=src[index*4+c]*ratio
        diff[index*3+c]-=light
        diff[p*3+c]+=light*(1-fx)*(1-fy)
        diff[(p+1)*3+c]+=light*fx*(1-fy)
        diff[(p+width)*3+c]+=light*(1-fx)*fy
        diff[(p+width+1)*3+c]+=light*fx*fy
      }
    }
    for(let i=0;i<pixels;i++){
      const offset=3*i
      if(!diff[offset]&&!diff[offset+1]&&!diff[offset+2])continue
      for(let c=0;c<3;c++)dst[4*i+c]=Math.max(0,Math.min(255,src[4*i+c]+diff[offset+c]+.5))
    }
  }
  function update(lanes,i,u,surface){
    if(!lanes||u<1e-8||u>1-1e-8)return
    const a=surface.a.value.image.data,b=surface.b.value.image.data
    if(i!==frame){prepare(lanes,i,a,b);frame=i}
    if(!motion.length)return
    const t=(i+u)/5
    advect(a,images[0].image.data,t,false)
    advect(b,images[1].image.data,t,true)
    for(const x of images)x.needsUpdate=true
    surface.a.value=images[0];surface.b.value=images[1]
  }
  return {update,counts}
}
