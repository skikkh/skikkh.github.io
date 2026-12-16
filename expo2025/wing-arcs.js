// 側幕に映る桃色・青緑の弧。軌跡、線に垂直な半値幅、相対RGBを左右別に保持。
// 高さは幕の上端から0.1 m、横は外端から0.01 m。射出口や空中の光路は含まない。
export function readArcs(buffer){
  const [version,rows]=JSON.parse(new TextDecoder().decode(buffer))
  if(version!==1||rows.length!==19)throw Error('側幕の弧の形式')
  for(let i=0;i<rows.length;i++){
    const [t,...sides]=rows[i],first=i===0,last=i===rows.length-1
    if(!Number.isInteger(t)||sides.length!==2||(first?t!==612351:t<=rows[i-1][0]||t-rows[i-1][0]>140)||last&&t!==614588)
      throw Error('側幕の弧の時刻')
    for(const branches of sides){
      const seen=new Set()
      if((first||last)&&branches.length)throw Error('側幕の弧の消灯')
      for(const line of branches){
        const [id,y]=line,n=(line.length-2)/5
        if(!line.every(Number.isInteger)||!Number.isInteger(n)||n<3||id<1||id>6||seen.has(id)||y<0||y+3*(n-1)>=230)
          throw Error('側幕の弧の区間')
        seen.add(id)
        for(let k=2;k<line.length;k+=5){
          if(line[k]<0||line[k]>4600||line[k+1]<1||line[k+1]>200||line.slice(k+2,k+5).some(c=>c<0||c>255))
            throw Error('側幕の弧の断面')
        }
      }
    }
  }
  return rows
}

// 高さをそろえて軌跡を補間する。別の枝や離れた欠測は結ばない。
function section(line,y,out){
  if(!line)return false
  const step=(y-line[1])/3
  if(step<0||step>(line.length-7)/5)return false
  const i=Math.min(Math.floor(step),(line.length-12)/5),k=2+5*i,f=step-i
  for(let c=0;c<5;c++)out[c]=line[k+c]*(1-f)+line[k+5+c]*f
  return out[2]+out[3]+out[4]>0
}
// 既存の230×115の受光量に、測定した断面の接線方向へ短い線素を置く。
// 隣り合う断面や過去の光の量は加算しない。
function stroke(out,right,y,x,slope,width,r,g,b){
  const cx=right?x/20-.25:229.25-x/20,cy=114.25-y*.5
  const weight=1/Math.hypot(1,slope)
  const dx=(right?slope:-slope)*weight,dy=-weight
  const half=(right?1.23:1.03)*width/40,w2=half*half+.21
  const extent=Math.ceil(2.5*Math.sqrt(w2)+1.3)
  const top=Math.max(0,Math.floor(cy)-extent),bottom=Math.min(114,Math.ceil(cy)+extent)
  const left=Math.max(0,Math.floor(cx)-extent),end=Math.min(229,Math.ceil(cx)+extent)
  // 同画角の断面差で左右の露出を別に補正し、飽和しても色の比を保つ。
  const gain=Math.min(right?1.215:1.06,255/Math.max(1,r,g,b))*half/Math.sqrt(w2)
  for(let j=top;j<=bottom;j++)for(let i=left;i<=end;i++){
    const u=i-cx,v=j-cy
    const d=u*dy-v*dx,p=Math.max(0,Math.abs(u*dx+v*dy)-.29/weight)
    const q=.693*d*d/w2+2.9*p*p
    if(q>4.)continue
    const m=Math.exp(-q)*gain,k=4*(230*j+i)
    out[k]=Math.max(out[k],Math.round(r*m))
    out[k+1]=Math.max(out[k+1],Math.round(g*m))
    out[k+2]=Math.max(out[k+2],Math.round(b*m))
  }
}
export function arcReceiver(rows,right){
  const a=new Float32Array(5),b=new Float32Array(5)
  const side=right?2:1
  function draw(out,line,y,amount,v){
    if(!amount)return
    const k=2+5*Math.min(Math.floor((y-line[1])/3),(line.length-12)/5)
    stroke(out,right,y,v[0],(line[k+5]-line[k])/30,v[1],v[2]*amount,v[3]*amount,v[4]*amount)
  }
  return (ms,out)=>{
    if(!(ms>rows[0][0]&&ms<rows[rows.length-1][0]))return false
    let j=1
    while(rows[j][0]<ms)j++
    const past=rows[j-1],next=rows[j],f=(ms-past[0])/(next[0]-past[0])
    const l=past[side],r=next[side]
    if(!l.length&&!r.length||!r.length&&f===1)return false
    out.fill(0)
    for(let id=1;id<=6;id++){
      const p=l.find(s=>s[0]===id),q=r.find(s=>s[0]===id)
      if(!p&&!q)continue
      const low=Math.min(p?.[1]??230,q?.[1]??230)
      const high=Math.max(p?p[1]+3*(p.length-7)/5:0,q?q[1]+3*(q.length-7)/5:0)
      for(let y=low;y<=high;y++){
        const left=section(p,y,a),rightNow=section(q,y,b)
        if(left&&rightNow&&Math.abs(a[0]-b[0])<400){
          // 近傍の同じ枝だけを移動。傾きも対応する両時刻で求める。
          const k=2+5*Math.min(Math.floor((y-p[1])/3),(p.length-12)/5)
          const h=2+5*Math.min(Math.floor((y-q[1])/3),(q.length-12)/5)
          const slope=((p[k+5]-p[k])*(1-f)+(q[h+5]-q[h])*f)/30
          for(let c=0;c<5;c++)a[c]+=(b[c]-a[c])*f
          stroke(out,right,y,a[0],slope,a[1],a[2],a[3],a[4])
        }else{
          if(left)draw(out,p,y,1-f,a)
          if(rightNow)draw(out,q,y,f,b)
        }
      }
    }
    return l.length?(r.length?1:1-f):f
  }
}
