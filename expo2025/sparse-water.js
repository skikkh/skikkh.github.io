// 収録の時刻を変えず、補間に必要な前後2標本だけ復元する。逆送りでも同じ行から再開できる。
function pair(n,size,decode){
  const cache=[new Uint16Array(size),new Uint16Array(size)]
  const last=[-1,-1]
  return frame=>{
    if(!Number.isInteger(frame)||frame<0||frame>=n)throw Error('水上演目の時刻')
    const k=frame&1
    const a=cache[k]
    if(frame!==last[k]){
      a.fill(0)
      decode(frame,a)
      last[k]=frame
    }
    return a
  }
}
export function sweepRows(buffer,n,pixels){
  const start=24+4*(n+1),index=new Uint32Array(buffer,24,n+1)
  if(index[0]||start+2*index[n]!==buffer.byteLength)throw Error('扇状照明の長さ')
  for(let i=0;i<n;i++)if(index[i+1]<=index[i]||index[i+1]-index[i]>pixels)throw Error('扇状照明の位置')
  const words=new Uint16Array(buffer,start)
  return pair(n,pixels,(i,row)=>{
    let at=0,v=0
    for(let j=index[i],end=index[i+1];j<end;j++){
      v=(v+words[j])&65535
      if(v&32768)at+=v&32767
      else row[at++]=v
    }
    if(at!==pixels)throw Error('扇状照明の記録範囲')
  })
}

export function sectionRows(buffer,n,rows,edits){
  const index=new Uint32Array(buffer,0,n+1)
  const count=index[n],bytes=rows/8
  if(!Number.isInteger(bytes)||index[0]||4*(n+1)+n*bytes+count*2!==buffer.byteLength)throw Error('噴流の断面数')
  for(let i=0;i<n;i++)if(index[i+1]<index[i]||index[i+1]-index[i]>rows)throw Error('噴流の位置')
  const mask=new Uint8Array(buffer,4*(n+1),n*bytes)
  const vals=new Uint8Array(buffer,mask.byteOffset+mask.byteLength)
  // jet-crestの補正は0の標本を点灯させる場合もあるため、行を展開した後に反映。
  const changes=new Map()
  for(const key in edits){
    const at=Number(key),i=Math.floor(at/rows)
    if(!changes.has(i))changes.set(i,[])
    changes.get(i).push(at%rows,edits[key])
  }
  return pair(n,rows,(i,row)=>{
    let p=index[i]
    for(let k=0,j=i*bytes;k<rows;k+=8,j++){
      let b=mask[j]
      while(b){
        const bit=b&-b
        row[k+31-Math.clz32(bit)]=vals[p]|(vals[count+p]<<8)
        p++
        b^=bit
      }
    }
    if(p!==index[i+1])throw Error('噴流の記録範囲')
    const c=changes.get(i)
    if(c)for(let k=0;k<c.length;k+=2)row[c[k]]=c[k+1]
  })
}
