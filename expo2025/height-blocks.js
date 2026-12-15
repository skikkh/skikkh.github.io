// 16×16の区画で、同一の高さと同一の通行判定をそれぞれ共有。地図・歩行・見下ろしの座標はそのまま。
export function heightBlocks(buffer){
  let p=5242880
  function read(size){
    const count=new DataView(buffer).getUint32(p,true)
    const index=new Uint16Array(buffer,p+4,65536)
    p+=4+index.byteLength
    if(!count||count>65535)throw Error('地形の区画数')
    const data=new Uint8Array(buffer,p,size*count)
    p+=data.byteLength
    for(let i=0;i<65536;i++)if(index[i]>=count)throw Error('地形の参照範囲')
    return {data,index}
  }
  const wall=read(32),roof=read(256)
  if(p!==buffer.byteLength)throw Error('地形の長さ')
  const block=i=>((i>>>16)<<8)|((i>>>4)&255)
  const cell=i=>((i>>>8)&240)|(i&15)
  return {
    blocked:i=>Boolean(wall.data[wall.index[block(i)]*32+(cell(i)>>3)]&(128>>(i&7))),
    height:i=>roof.data[roof.index[block(i)]*256+cell(i)]
  }
}
