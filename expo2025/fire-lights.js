// 閉幕の観覧映像で空中に見えた光を、ABCの映像秒と会場モデルの座標で返す。
// 残像を新たに伸ばさない。点の対応が取れた区間だけ位置と色を補間する。
import {unpack} from './data.js'

export async function fireLights(){
  const [points,traces]=await Promise.all([unpack('fire-lights'),unpack('fire-arcs')])
  return decodeFireLights(points,traces)
}

export function decodeFireLights(buffer,traces){
  const view=new DataView(buffer)
  if(view.getUint32(0,false)!==0x464c5331)throw Error('花火の発光データ形式')
  const frames=view.getUint32(4,true),points=view.getUint32(8,true)
  if(frames<2||points<1||buffer.byteLength!==16+8*frames+12*points)
    throw Error('花火の測定数')
  // FLT2。4成分の長軸・散乱光に続け、極大点が重なって分離できない領域を記録する。
  const lengths=new DataView(traces)
  const boundary=8+4*points,origin=boundary+4*(frames+2)
  if(traces.byteLength<origin||lengths.getUint32(0)!==0x464c5432||lengths.getUint32(4,true)!==points||
     lengths.getUint32(boundary)!==0x46524731)throw Error('花火の光跡の測定数')
  const spans=new Int8Array(traces,8,4*points)
  const split=new Uint32Array(traces,boundary+4,frames+1)
  const diffuse=split[frames]
  if(split[0]||origin+diffuse*10!==traces.byteLength)throw Error('散乱光の測定数')
  const ms=new Uint32Array(buffer,12,frames),start=new Uint32Array(buffer,12+frames*4,frames+1)
  let offset=16+frames*8
  const bytes=new Uint8Array(buffer)
  function coordinate(){
    const q=new Int16Array(points)
    let n=0
    for(let i=0;i<points;i++){
      n+=bytes[offset+i]|(bytes[offset+i+points]<<8)
      q[i]=n
    }
    offset+=points*2
    return q
  }
  const x=coordinate(),y=coordinate(),z=coordinate()
  const rgb=new Uint16Array(buffer,offset,points)
  const power=new Uint8Array(buffer,offset+2*points,points)
  const width=new Uint8Array(buffer,offset+3*points,points)
  const next=new Uint16Array(buffer,offset+4*points,points),prev=new Uint16Array(points)
  let capacity=0
  if(start[0]!==0||start[frames]!==points)throw Error('花火の発光区間')
  for(let j=0;j<frames;j++){
    const a=start[j],b=start[j+1],c=start[j+2]??b
    if(b<a||b>points||(j&&ms[j]<=ms[j-1]))throw Error('花火の収録時刻')
    let count=b-a
    for(let i=a;i<b;i++){
      if(!next[i])continue
      const k=i+next[i]
      if(k<b||k>=c||prev[k])throw Error('花火の追跡対応')
      prev[k]=next[i]
    }
    for(let k=b;k<c;k++)if(!prev[k])count++
    if(split[j]>split[j+1])throw Error('散乱光の区間')
    capacity=Math.max(count+split[Math.min(j+2,frames)]-split[j],capacity)
  }
  // 書出順は x,y,z, 半値半径, R,G,B, 相対光度, 直前のx,y,z, 根拠区分。
  // 返す点数だけを描く。dstの末尾は更新しない。同じ時刻へ戻れば同じ結果を得る。
  const stride=12
  function sample(t,dst,arcs){
    const at=Math.round(t*1e6)*.001
    if(!Number.isFinite(at)||at<ms[0]||at>ms[frames-1])return 0
    if(dst.length<capacity*stride)throw Error('花火の出力領域')
    if(arcs&&arcs.length<4*capacity)throw Error('花火の光跡の出力領域')
    let lo=0,hi=frames
    while(lo+1<hi){
      const mid=(lo+hi)>>1
      if(ms[mid]<=at)lo=mid
      else hi=mid
    }
    const a=start[lo],b=start[lo+1],c=start[lo+2]??b
    const f=hi===frames?0:(at-ms[lo])/(ms[hi]-ms[lo])
    let n=0
    function point(i,k,u,gain){
      const d=n++*stride,v=1-u,p=i-prev[i]
      dst[d]=(v*x[i]+u*x[k])*.125
      dst[d+1]=(v*y[i]+u*y[k])*.125
      dst[d+2]=(v*z[i]+u*z[k])*.125
      dst[d+3]=((width[i]&63)*v+(width[k]&63)*u)*.1
      const r=rgb[i],s=rgb[k]
      dst[d+4]=((r>>11)*v+(s>>11)*u)/31
      dst[d+5]=(((r>>5)&63)*v+((s>>5)&63)*u)/63
      dst[d+6]=((r&31)*v+(s&31)*u)/31
      dst[d+7]=(power[i]*v+power[k]*u)*gain/255
      // 前時刻の光点への方向。対応なしの場合は同一点に縮める。
      dst[d+8]=(v*x[p]+u*x[i])*.125
      dst[d+9]=(v*y[p]+u*y[i])*.125
      dst[d+10]=(v*z[p]+u*z[i])*.125
      dst[d+11]=width[u<.5?i:k]>>6
      if(arcs){
        // 長軸は符号を持たないため、隣接する時刻の軸を同じ側にそろえる。
        const a=spans[i],b=spans[i+points],c=spans[i+points*2]
        const e=spans[k],f=spans[k+points],g=spans[k+points*2]
        const w=a*e+b*f+c*g<0?-u:u,offset=(n-1)*4
        arcs[offset]=(a*v+e*w)/3
        arcs[offset+1]=(b*v+f*w)/3
        arcs[offset+2]=(c*v+g*w)/3
        arcs[offset+3]=(spans[i+points*3]**2*v+spans[k+points*3]**2*u)*gain/(127*127)
      }
    }
    for(let i=a;i<b;i++){
      const j=next[i]
      if(j)point(i,i+j,f,1)
      else point(i,i,0,1-f)
    }
    if(f>0)for(let i=b;i<c;i++)if(!prev[i])point(i,i,0,f)
    // 交差した発光は個々の光点として追跡せず、前後の測定強度を混ぜる。
    function region(frame,gain){
      if(gain<=0)return
      for(let k=split[frame];k<split[frame+1];k++){
        const offset=origin+k*10,j=n*stride
        dst[j]=lengths.getInt16(offset,true)*.25
        dst[j+1]=lengths.getInt16(offset+2,true)*.25
        dst[j+2]=lengths.getInt16(offset+4,true)*.25
        dst[j+3]=lengths.getUint8(offset+6)*.125
        dst[j+4]=lengths.getUint8(offset+7)/255
        dst[j+5]=lengths.getUint8(offset+8)/255
        dst[j+6]=lengths.getUint8(offset+9)/255
        dst[j+7]=gain
        dst[j+8]=dst[j];dst[j+9]=dst[j+1];dst[j+10]=dst[j+2];dst[j+11]=-1
        arcs[4*n]=arcs[4*n+1]=arcs[4*n+2]=0
        arcs[4*n+3]=-1
        n++
      }
    }
    if(arcs){region(lo,1-f);if(f>0)region(hi,f)}
    return n
  }
  return {sample,stride,capacity,frames,points,diffuse,ms,start}
}
