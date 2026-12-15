// 噴流・水幕とは独立した水中灯の直射。時刻補正の適用済み配列を再度ずらさない。
export function ledCore(buffer,source,n,jets,raster){
  const view=new DataView(buffer)
  const count=view.getUint16(6,true),steady=view.getUint32(8,true),first=view.getUint32(12,true)
  if(view.getUint32(0)!==0x4c454431||view.getUint16(4,true)!==jets||
     count<3||buffer.byteLength!==16+count*2+7*(steady+first))throw Error('水中灯の測光データ')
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
    texture.needsUpdate=true
  }
  return {texture,update}
}
