// 5 Hz の等間隔に丸める前の光源の標本時刻。単位 ms。無補正と高速点灯区間はゼロ。
export function lampClock(buffer,n,jets){
  const header=new DataView(buffer)
  if(buffer.byteLength!==8+n*jets||header.getUint32(0)!==0x4c4d5031||
      header.getUint16(4,true)!==n||header.getUint16(6,true)!==jets)
    throw Error('灯心の標本時刻')
  const phase=new Int8Array(buffer,8)
  for(let j=0;j<phase.length;j++){
    if(Math.abs(phase[j])>100||((j<jets||j>=phase.length-jets)&&phase[j])||
       (j>=jets&&phase[j]-phase[j-jets]<-100))throw Error('灯心の時刻範囲')
  }
  const stride=jets*4
  return function lightAt(data,out,i,u){
    const ms=u*200
    for(let k=0,j=i*jets;k<stride;k+=4,j++){
      let p=j*4,x=u
      const a=phase[j],b=phase[j+jets]
      if(a||b){
        if(ms<a){
          p-=stride
          const z=phase[j-jets]-200
          x=(ms-z)/(a-z)
        }else if(ms>200+b){
          p+=stride
          x=(ms-200-b)/(200+phase[j+2*jets]-b)
        }else x=(ms-a)/(200+b-a)
      }
      for(let c=0;c<3;c++)out[k+c]=data[p+c]+x*(data[p+c+stride]-data[p+c])+.5
      // 噴出は別に同期済み。高さ・発射時刻には測光の遅れを加えない。
      p=j*4+3
      out[k+3]=data[p]+u*(data[p+stride]-data[p])+.5
    }
  }
}
