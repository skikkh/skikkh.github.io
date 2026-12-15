// 第7章の赤い波。280灯それぞれの測光値を一周期ずつ保持する。
// 時計は公式映像のカットごとに測定。噴射量と炎の寿命は元の記録を使う。
export function redTide(buffer,jets){
  const view=new DataView(buffer),bytes=new Uint8Array(buffer)
  const n=view.getUint16(4,true),cuts=view.getUint16(8,true),frames=view.getUint16(10,true)
  const colors=16+32*cuts,base=colors+6,flash=base+n*jets
  if(view.getUint32(0)!==0x52543032||n!==64||view.getUint16(6,true)!==jets||
     cuts!==4||frames!==210||bytes.length!==flash+frames*jets)throw Error('赤い波の測定点数')
  const clock=new Float64Array(buffer,16,cuts*4)
  for(let i=0;i<clock.length;i+=4){
    if(!(clock[i]<clock[i+1]&&clock[i+3]>0&&Number.isFinite(clock[i+2])&&
         (!i||clock[i]>clock[i-3])))throw Error('赤い波の時刻')
  }
  const r=bytes[colors],g=bytes[colors+1],b=bytes[colors+2]
  const dr=(bytes[colors+3]-r)/255,dg=(bytes[colors+4]-g)/255,db=(bytes[colors+5]-b)/255
  function phase(i,t){
    const x=clock[i+2]+(t-clock[i])*clock[i+3]
    return (x-Math.floor(x))*n
  }
  return function apply(t,out){
    // 連続点火中はリング上の2映像に赤い芯が写った灯だけ。既存の橙と残光を保つ。
    if(t>734&&t<744.45){
      const at=(t-734)*20,i=Math.min(frames-2,Math.floor(at)),u=at-i
      for(let k=0,p=flash+i*jets;k<jets*4;k+=4,p++){
        const v=bytes[p]+(bytes[p+jets]-bytes[p])*u
        if(v>0&&out[k]<bytes[12])out[k]+=Math.round((bytes[12]-out[k])*v/255)
      }
      return
    }
    if(!(t>682.314&&t<695.583))return
    let i=0
    while(i+4<clock.length&&clock[i+4]<=t)i+=4
    const end=clock[i+1],cross=t>end&&i+4<clock.length
    const f=phase(i,Math.min(t,end)),j=Math.floor(f),u=f-j
    const h=cross?phase(i+4,clock[i+4]):0,m=Math.floor(h),v=h-m
    const blend=cross?(t-end)/(clock[i+4]-end):0
    const w=Math.min(1,(t-682.314)/.086,(695.583-t)/.084)
    // 公式の切替フレーム間だけ、切替前の最後と切替後の最初を補間する。
    let p=base+j*jets,q=base+((j+1)%n)*jets,a=base+m*jets,b2=base+((m+1)%n)*jets
    for(let k=0;k<4*jets;k+=4,p++,q++,a++,b2++){
      let s=bytes[p]+(bytes[q]-bytes[p])*u
      if(cross)s+=blend*(bytes[a]+(bytes[b2]-bytes[a])*v-s)
      out[k]=Math.round(out[k]+(r+dr*s-out[k])*w)
      out[k+1]=Math.round(out[k+1]+(g+dg*s-out[k+1])*w)
      out[k+2]=Math.round(out[k+2]+(b+db*s-out[k+2])*w)
    }
  }
}
