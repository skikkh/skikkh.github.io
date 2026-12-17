import {overhead} from './overhead-pins.js'
// 噴流・水幕とは独立した水中灯の直射。時刻補正の適用済み配列を再度ずらさない。
export function ledCore(buffer,source,n,jets,raster){
  const sample=overhead(jets)
  const view=new DataView(buffer)
  const count=view.getUint16(6,true),steady=view.getUint32(8,true),first=view.getUint32(12,true)
  const base=16+count*2+7*(steady+first)
  if(view.getUint32(0)!==0x4c454434||view.getUint16(4,true)!==jets||
     count<3||buffer.byteLength<base+2*n)throw Error('水中灯の測光データ')
  const times=new Uint16Array(buffer,16,count)
  for(let i=0;i<count;i++){
    if(times[i]<40000||times[i]>45000||(i&&times[i]<=times[i-1]))throw Error('点列の時刻')
  }
  const stride=4*jets,texture=raster(jets,1),dst=texture.image.data
  const changes=new Array(n),opening=new Array(count)
  let p=16+2*count
  for(const [rows,size,absolute] of [[changes,steady,false],[opening,first,true]]){
    let prior=-1
    for(let m=0;m<size;m++){
      const index=view.getUint32(p,true),i=Math.floor(index/jets),k=4*(index%jets)
      if(index<=prior||i<=0||i>=rows.length-1||!absolute&&i<=225)throw Error('水中灯の対象標本')
      const row=rows[i]??=(absolute?new Uint8Array(stride):new Int16Array(stride))
      for(let c=0;c<3;c++)row[k+c]=view.getUint8(p+4+c)-(absolute?0:source[index*4+c])
      row[k+3]=1
      prior=index;p+=7
    }
  }
  // 対岸で再検出した灯だけを標本ごとに索引化する。噴射高や照り返しは変えない。
  const changesAt=new Uint32Array(n+1),delta=new Uint8Array(buffer,base+2*n)
  for(let frame=0;frame<n;frame++){
    const count=view.getUint16(base+2*frame,true)
    const start=changesAt[frame],end=changesAt[frame+1]=start+4*count
    if(count>jets||end>delta.length)throw Error('水中灯の補正数')
    let prev=-1
    for(let q=start;q<end;q+=4){
      const id=delta[q]+((delta[q+1]&1)<<8)
      if(id>=jets||id<=prev)throw Error('水中灯の補正位置')
      prev=id
    }
  }
  const pulseEnd=changesAt[n]+n*(jets/2)
  if((jets&1)||pulseEnd>=delta.length)throw Error('水中灯の補正サイズ')
  const beats=delta.subarray(changesAt[n],pulseEnd)
  // 二時刻の正負の差を合算してから一度だけ丸める。片側ずつ飽和させない。
  const scratch=new Float32Array(stride)
  function recover(frame,weight){
    if(!weight)return
    weight*=2 // 符号付き差分は半分の値で格納する。
    for(let q=changesAt[frame],end=changesAt[frame+1];q<end;q+=4){
      const j=4*(delta[q]+((delta[q+1]&1)<<8))
      scratch[j]+=((delta[q+1]&254)-128)*weight
      scratch[j+1]+=(delta[q+2]-128)*weight
      scratch[j+2]+=(delta[q+3]-128)*weight
    }
  }
  function update(t,i,u,out){
    // 炎の照り返しが加わる前。専用の赤い点灯と30 Hzの点列はこの段階で既に有効。
    dst.set(out)
    const ms=t*1000,start=times[0]<=ms&&ms<=times[count-1]
    let rows=changes
    if(start){
      i=0
      while(i<count-2&&times[i+1]<ms)i++
      u=(ms-times[i])/(times[i+1]-times[i])
      rows=opening
    }
    const a=rows[i],b=rows[i+1]
    if(a||b)for(let k=0;k<stride;k+=4){
      const left=a&&a[k+3],right=b&&b[k+3]
      if(!left&&!right)continue
      for(let c=k;c<k+3;c++){
        const ref=start?out[c]:0
        const x=left?a[c]-ref:0,y=right?b[c]-ref:0
        dst[c]=Math.max(0,Math.min(255,out[c]+x+(y-x)*u+.5))
      }
    }
    if(!start&&changesAt[i]!==changesAt[i+2]){
      scratch.fill(0)
      recover(i,1-u)
      recover(i+1,u)
      for(let p=0;p<stride;p+=4)for(let c=p;c<p+3;c++)
        dst[c]=Math.max(0,Math.min(255,Math.round(dst[c]+scratch[c])))
    }
    // 俯瞰と同じカットの赤から橙の点列。死角の灯は従来の色補正を残す。
    // 既に暖色の灯だけが対象。白い水幕や別の光源の色には渡さない。
    if(t>632&&t<636.1){
      const w=Math.min(1,(t-632)*5,(636.1-t)*5)
      for(let p=0;p<stride;p+=4){
        const r=dst[p],g=dst[p+1],b=dst[p+2]
        if(!r||Math.max(g,b)>.74*r)continue
        dst[p+1]=Math.round(g*(1+.096*w))
        dst[p+2]=Math.round(b*(1-.275*w))
      }
    }
    sample(t,dst)
    texture.needsUpdate=true
  }
  return {texture,update,beats,trace:delta.subarray(pulseEnd)}
}
