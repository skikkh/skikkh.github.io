// ウォータープラザ水際。設営時の点群と会期の写真から、各通路の左右の手すり芯を採る。
// u は西から東へ、v は最前列の手すりから会場側へ。岸壁の折れに合わせて原点を補正する。
import * as T from './lib/three.module.min.js'
import {vert,air,varying,shade} from './light.js'
import {promenade,quayWalks} from './south-quay.js'
import {quayBeds,quayBedRanges,quayStairs,bedFront,bedEdge} from './ext-quay-beds.js'
const {from:shoreWest,to:shoreEast,wet,width:lip}=promenade
const c=1/Math.hypot(1,.292),s=.292*c,low=.034,high=.882
const west=-150,east=160.45,back=12.42
const hedge=0x24242a,cap=0x38383c,stone=0xcacac8,gold=0xe2c8b2
const gradient=u=>u< -7.7?.00586:u>10.8?.00384:(12.375+.00384*10.8-12.553+.00586*7.7)/18.5
const shift=u=>u< -7.7?12.553+.00586*u:u>10.8?12.375+.00384*u:12.553-.00586*7.7+gradient(u)*(u+7.7)
function xyz(u,v,y){
  const d=v-shift(u)
  return new T.Vector3(-61+c*u+s*d,y,184.188+s*u-c*d)
}
const blocks=[
  [-137.86,-69.2,high,[[-137.86,-136.5],[-128.1,-126.8],[-118.5,-117.2],[-108.9,-107.6],[-99.3,-98],[-89.6,-88.3],[-80,-78.7],[-70.7,-69.2]]],
  [-56.8,-38.25,high,[[-56.8,-55.35],[-48.3,-47],[-39.96,-38.5]]],
  [-38.25,33.3,low,[[-38,-36.6],[-28.9,-27.6],[-19,-17.7],[-9.1,-7.8],[.8,2.2],[10.9,12.2],[20.9,22.2],[31.3,32.8]]],
  [33.3,51.6,high,[[33.3,34.8],[41.7,43.1]]],
  [64,148.15,high,[[64,65.5],[74.2,75.5],[84.5,85.9],[94.9,96.2],[105.3,106.6],[115.6,116.9],[126,127.3],[136.3,137.6],[146.7,148.15]]]
]
const slopes=[[west,-137.86,-1,2.85],[-69.2,-56.8,1,4.65],[51.6,64,-1,4.65],[148.15,east,1,2.85]]
// 西と東の台の両端は、階段の海側の端と折返しの坂の縁が v=7.72 でそろう。階段の幅は実写47・895・900の点字ブロック13枚（3.9m）と両端の余白から約4.7m。
const westEdge=7.72
const bays=[[-117.2,-108.9],[-7.8,.8],[43.1,51.6]]
// 踏み面を作った寸法から歩行高を得る。通行判定では地面の高さ 0 と通行不可を区別する。
let zones
const bucketAt=u=>Math.floor((u-shoreWest+1)/4)
function register(u0,u1,v0,v1,y,dx=0,dz=0){
  const z={u0,u1,v0,v1,y,dx,dz}
  for(let i=bucketAt(u0);i<=bucketAt(u1);i++)
    (zones[i]??=[]).push(z)
}
export function terraceLevel(x,z){
  if(x< -237||x>121||z<129||z>252||!zones)return
  const u=(x+61)*c+(z-184.188)*s
  if(u<shoreWest-.18||u>shoreEast+.18)return
  const v=(x+61)*s-(z-184.188)*c+shift(u)
  if(v< -1.21)return
  if(v<.23)return false
  if(v>15.45)return
  const bucket=zones[bucketAt(u)]
  let height
  if(bucket)for(let i=bucket.length-1;i>=0;i--){
    const t=bucket[i]
    if(u<t.u0-.00003||u>t.u1+.00003||v<t.v0-.00003||v>t.v1+.00003)continue
    if(t.y===false)return false
    const y=t.y+t.dx*(u-t.u0)+t.dz*(v-t.v0)
    if(height===undefined||y>height)height=y
  }
  return height
}

// 15 cm の通過点の間だけ手すりの角を横切る近道を避ける。折れ点で直線を分割する。
function crosses(a,f,b,g){
  const left=bucketAt(Math.min(a,b)),right=bucketAt(Math.max(a,b))
  const du=b-a,dv=g-f
  for(let j=Math.max(0,left);j<=Math.min(zones.length-1,right);j++){
    const cells=zones[j]
    if(!cells)continue
    for(let i=cells.length-1;i>=0;i--){
      const t=cells[i]
      if(t.y!==false)break
      if(Math.max(f,g)<t.v0||Math.min(f,g)>t.v1||Math.max(a,b)<t.u0||Math.min(a,b)>t.u1)continue
      if(!du||!dv)return true
      const u0=(t.u0-a)/du,u1=(t.u1-a)/du,v0=(t.v0-f)/dv,v1=(t.v1-f)/dv
      if(Math.max(0,Math.min(u0,u1),Math.min(v0,v1))<=Math.min(1,Math.max(u0,u1),Math.max(v0,v1)))return true
    }
  }
  return false
}
export function terraceClear(p,q){
  if(!zones||Math.min(p.x,q.x)>121||Math.max(p.x,q.x)< -237||Math.min(p.z,q.z)>252||Math.max(p.z,q.z)<129)return true
  let a=(p.x+61)*c+(p.z-184.188)*s,f=(p.x+61)*s-(p.z-184.188)*c
  let b=(q.x+61)*c+(q.z-184.188)*s,g=(q.x+61)*s-(q.z-184.188)*c
  if(a>b){const u=a,v=f;a=b;f=g;b=u;g=v}
  if(b<shoreWest-.19||a>shoreEast+.19||Math.min(f,g)>4||Math.max(f,g)< -14)return true
  for(const k of [-7.7,10.8])if(a<k&&b>k){
    const v=f+(k-a)*(g-f)/(b-a)
    if(crosses(a,f+shift(a),k,v+shift(k)))return false
    a=k;f=v
  }
  return !crosses(a,f+shift(a),b,g+shift(b))
}
export function waterTerraces(scene,light){
  zones=[]
  const obstructions=[],matrices=[],tints=[],tags=[]
  const paving=[],corners=[],slabIndex=[]
  const transform=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0)
  function record(color,tag){
    const e=transform.elements
    for(let i=0;i<16;i++)matrices.push(e[i])
    tints.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255)
    tags.push(tag)
  }
  // 台形の上面は両端の座標を共有し、折返しの勾配は天端に沿わせる。
  function box(a,b,l,r,y,h,color=stone,tag=0,dy=0,dv=0){
    if(b-a<.001||r-l<.001)return
    for(const t of [-7.7,10.8])if(a<t&&b>t){
      const rise=dy*(t-a)/(b-a)
      box(a,t,l,r,y,h,color,tag,rise,dv)
      box(t,b,l,r,y+rise,h,color,tag,dy-rise,dv)
      return
    }
    // 240-0、241-0、244-0。手すりから陸側へ約145mmまでは客席と同じ平滑な床。
    // 登録する高さと踏み面は一枚のまま。描画の箱だけを縁で分ける。
    if(tag===3&&a>=-38.25&&b<=33.3&&l===8.4&&r===9.47){
      box(a,b,l,8.815,y,h,0xcccac7,0)
      l=8.815
    }
    const w=b-a,d=r-l,e=shift(b)-shift(a)
    const p=xyz((a+b)*.5,(l+r)*.5,y+(dy+dv-h)*.5)
    transform.set(c*w-s*e,0,-s*d,p.x,dy,h,-dv,p.y,s*w+c*e,0,c*d,p.z,0,0,0,1)
    // 240～244 の敷石と 47・896 の両端の細粒舗装は、広場と同じ地面の材質へ渡す。
    // 位置、踏み面、傾斜は元の変換を使い、観覧席の箱群からは除く。
    if(tag===3&&(a>=-38.25&&b<=33.3||b<=-147.15||a>=157.6||a>=-61.5&&b<=-56.7||a>=51.5&&b<=56.3)){
      const slab=new T.BoxGeometry().applyMatrix4(transform)
      const first=paving.length/3
      paving.push(...slab.attributes.position.array)
      corners.push(...slab.attributes.normal.array)
      for(const k of slab.index.array)slabIndex.push(k+first)
      return
    }
    record(color,tag)
  }
  // 陸側の切り口と芝際の座標をそのまま使う。既存の敷石と同じ描画にまとめる。
  function triangle(a,b,d){
    const n=new T.Vector3().crossVectors(b.clone().sub(a),d.clone().sub(a))
    if(n.y<0){const p=b;b=d;d=p;n.negate()}
    n.normalize()
    for(const p of [a,b,d]){
      slabIndex.push(paving.length/3)
      paving.push(p.x,p.y,p.z)
      corners.push(n.x,n.y,n.z)
    }
  }
  function pole(u,v,y,t,w=.034,color=hedge){
    box(u-w/2,u+w/2,v-w/2,v+w/2,t,t-y,color,1)
  }
  function bar(a,f,y,b,g,t,w=.034,color=hedge,tag=1,d=w){
    const p=xyz(a,f,y),r=xyz(b,g,t),v=r.clone().sub(p)
    const len=v.length()
    if(len<.001)return
    q.setFromUnitVectors(axis,v.normalize())
    if(tag===7)q.setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(v.z,v.x))
    transform.compose(p.lerp(r,.5),q,tag===7?new T.Vector3(len+w*.43,.005,w):new T.Vector3(w,len+w*.43,d))
    record(color,tag)
  }
  function block(a,b,f,g,pad=.183){
    obstructions.push([Math.min(a,b)-pad,Math.max(a,b)+pad,Math.min(f,g)-pad,Math.max(f,g)+pad,false])
  }
  function floor(a,b,l,r,y,dy=0,dv=0,color=stone,tag=0){
    if(b-a<.006||r-l<.006)return
    // 端の踊り場だけ48cmですり付ける。背後で元の横断勾配と交わる箇所は
    // 二つの平面の高い方を採り、描画と歩行の三角形の対角を揃える。
    if(tag===3&&(a===west||b===east)){
      const left=a===west,u=left?a:b,t=u+(left?.48:-.48),base=.005
      const x0=Math.min(u,t),x1=Math.max(u,t),k=(y-base)/(t-u)
      const start=left?base:y
      // 箱と地盤の頂点の単精度化の差を覆うため、5mm高い方の縁を0.3mm延ばす。
      const edge=left?u-.0003:u+.0003
      if(l===back){
        const p=xyz(edge,l,base),q=xyz(t,l,y),w=xyz(edge,r,base),e=xyz(t,r,base)
        triangle(p,q,e)
        triangle(p,w,e)
        register(x0,x1,l,r,base)
        // p-q-e は u と v の両方に傾く。
        const dz=(base-y)/(r-l)
        register(x0,x1,l,r,start,k,dz)
      }else{
        box(Math.min(edge,t),Math.max(edge,t),l,r,start,1.42,color,tag,k*(x1-x0))
        register(x0,x1,l,r,start,k)
      }
      if(left)a=t
      else b=t
    }
    box(a,b,l,r,y,Math.max(.18,1.38+y+Math.abs(dy)+Math.abs(dv)),color,tag,dy,dv)
    register(a,b,l,r,y,dy/(b-a),dv/(r-l))
  }
  function rail(a,f,y,b,g,t,style=0,protect=true,sharedStart=false){
    const h=style===2?.84:1.038,n=Math.ceil(Math.hypot(b-a,g-f)/1.91)
    if(protect)block(a,b,f,g)
    for(let j=sharedStart?1:0;j<=n;j++){
      const k=j/n,u=a+(b-a)*k,v=f+(g-f)*k,r=y+(t-y)*k
      pole(u,v,r-.025,r+h,.039)
      pole(u,v,r,r+.027,.09,cap)
    }
    for(const d of style===2?[.62,h]:style===1?[.12,.47,.76,h]:[.23,.63,h])
      bar(a,f,y+d,b,g,t+d,d===h?.046:.029,d===h?0x2d3032:hedge)
  }
  function warning(a,b,f,g,y){
    box(a,b,f,g,y+.004,.004,gold,2)
  }
  // 背後の格子とは別に、最前列の通路と護岸。客席に向く面だけに細い照明を付ける。
  floor(shoreWest,shoreEast,0,lip,wet,0,0,0xc4c4c3)
  box(west,east,-.48,.01,wet+.072,.67,0x8c8d8d)
  box(shoreWest,shoreEast,-.475,-.111,wet+.089,.018,0x676769,6)
  function front(l,r){
    pole(l,.014,wet,wet+1.092,.044)
    box(l,r,-.024,.052,wet+1.091,.054,0xcdced0,1)
    box(l,r,.051,.065,wet+1.054,.019,0xd6c7ab,4)
    for(const h of [.16,.39,.62,.85])box(l,r,.008,.018,wet+h,.010,0x383d42,1) // 中の4本は細い線（894では約1cm以下）
  }
  for(let l=west;l<east;l+=1.92)front(l,Math.min(east,l+1.92))
  // 46-0・896-1。最前列は折返しの横を通り抜ける。外端でだけ柵を岸に返す。
  for(const [a,b,stop,end] of [[-177.36,west,-177.36,shoreWest],[east,186.34,186.34,shoreEast]]){
    const count=Math.round((b-a)/1.92)
    for(let j=0;j<count;j++)front(a+(b-a)*j/count,a+(b-a)*(j+1)/count)
    if(stop===b)pole(stop,.014,wet,wet+1.092,.044)
    for(const v of [1.19,lip])pole(stop,v,wet,wet+1.092,.044)
    box(stop-.038,stop+.038,.052,lip,wet+1.091,.054,0xcdced0,1)
    for(const h of [.16,.39,.62,.85])box(stop-.005,stop+.005,.024,lip,wet+h,.010,0x383d42,1)
    block(stop,end,0,lip)
  }
  for(const u of [west,east]){
    rail(u,2.36,wet,u,4.39,wet+(low-wet)/3,1,false)
    rail(u,4.39,wet+(low-wet)/3,u,6.41,low,1,false)
    // 坂の入口が広場へ開く（47、895）。
    rail(u,6.05,low,u,6.41,low,1,false)
    block(u,u,2.36,6.3)
  }
  // 47-2・895-1。上通路はマーケットプレイス前の舗装と同じ高さ。
  const pt=([x,z,h])=>new T.Vector3(x,h,z)
  for(const rows of quayWalks)for(let j=1;j<rows.length;j++){
    const a=rows[j-1].row,b=rows[j].row
    triangle(pt(a[0]),pt(a[1]),pt(b[0]))
    triangle(pt(a[1]),pt(b[1]),pt(b[0]))
  }
  for(const [a,b,r] of [[shoreWest,west,13.27],[east,shoreEast,14.63]]){
    register(a,b,7.68,r,0)
    block(a,b,lip,7.47)
  }
  // 06OC95982A・84E の座板の点列と 46-1・895-1 の折り曲げた白い腰掛け。
  // 座面の両端を丸め、下の空間を残す。印字や仮設のコーンは描かない。
  for(const u of [-175.53,-171.43,-167.33,-163.24,-159.14,168.38,172.74,177.11,181.47,185.84]){
    const v=u<0?8.97:8.93-(u-168.38)*.003,l=v-.277,r=v+.277
    // 46-0・47-0。無地の白。6は護岸の石の濃淡で縞に見えるため使わない。
    const seat=(a,b,y,h,dy=0)=>box(u+a,u+b,l,r,y,h,0xd9e4ee,7,dy)
    seat(-.92,.92,.425,.06)
    for(const d of [-1,1]){
      const a=d<0?-.99:.92
      seat(a,a+.07,.37,.37)
      seat(a,a+.07,d<0?.37:.425,.055,d<0?.055:-.055)
    }
    block(u-.99,u+.99,l,r)
  }
  // 5 段の大きな座段。中央は一段を二分、東西は三分して間の小階段をつくる。
  for(const [a,b,y,aisles] of blocks){
    const highSide=y===high,rise=(y-wet)/5,k=highSide?3:2
    let edge=a
    function bench(l,r){
      if(l>=r)return
      const recess=(l===-36.6||l===116.9)
      if(recess)block(l,r,3.598,3.602,.136) // 1 段目を欠く部分から座段へ飛び上がらない
      for(let j=0;j<5;j++){
        const v=lip+1.2*j,t=wet+(j+1)*rise-(recess&&j===0?rise:0)
        floor(l,r,v,v+1.2,t)
      }
      if(r-l<.72)return
      const bay=bays.some(([s,e])=>l===s&&r===e)
      const z=bay?7.49:8.67
      rail(l+.08,z,y,r-.08,z,y)
    }
    for(const [l,r] of aisles){
      bench(edge,l)
      edge=r
      for(let i=0;i<5;i++){
        const f=lip+1.2*i,t=wet+(i+1)*rise
        for(let j=0;j<k;j++){
          const v=f+j*1.2/k,st=t-rise*(k-1-j)/k
          floor(l,r,v,v+1.2/k,st,0,0,0xcccac7)
          box(l+.064,r-.064,v+.016,v+.054,st+.003,.003,0x8c8985,1)
        }
        for(const u of [l,r]){
          const f0=f+.115,f1=f+.344
          pole(u,f0,t-rise,t+.518)
          pole(u,f1,t-rise,t+.518)
          bar(u,f0,t+.518,u,f1,t+.518)
          block(u,u,f0,f1,.137)
        }
      }
      warning(l+.063,r-.063,1.84,2.14,wet)
      // 上端の警告帯は最上段に収める。段鼻の端（54 mm）から6 mm空ける。
      const last=8.4-1.2/k
      warning(l+.04,r-.04,last+.06,last+.36,y)
    }
    bench(edge,b)

    for(const [l,r] of aisles)for(const u of [l,r]){
      const start=7.27
      rail(u,start,y,u,8.58,y,2)
    }
  }

  // 西端、西側、東側、東端は三列の折返し。上下の踊り場に向かって開口を左右反転する。
  for(const [a,b,up,width] of slopes){
    const l=a+1.82,r=b-1.82,step=(low-wet)/3,end=westEdge,lane=(end-lip)/3
    for(let k=0;k<3;k++){
      const v=lip+lane*k,fromLeft=(k===1?-up:up)===1
      const h=wet+(k+(fromLeft?0:1))*step,t=wet+(k+(fromLeft?1:0))*step
      floor(a,l,v,v+lane,h)
      floor(l,r,v,v+lane,h,t-h)
      floor(r,b,v,v+lane,t)
      if(k===0){
        if(fromLeft)rail(l,v,wet,b,v,wet,2)
        else rail(a,v,wet,r,v,wet,2)
      }
      if(k!==2){
        rail(l,v+lane,h,r,v+lane,t,2)
        const p=fromLeft?a:b
        rail(p,v+lane,fromLeft?h:t,fromLeft?l:r,v+lane,fromLeft?h:t,2)
      }
      if(k===2){
        if(fromLeft)rail(a,end,high,b-width,end,high)
        else rail(a+width,end,high,b,end,high)
      }
    }
    {
      const q=up===1?r+.3:l-.3,p=a===west?-147.7:b===east?159.05:up===1?-60.85:55.3
      warning(q-.15,q+.15,6.25,7.45,low)
      warning(p-.15,p+.15,12.95,14.45,low)
      // 広場の誘導の帯の端（X-203.8、Z140.0）から坂の足元へ折れてつながる（895）。
      if(a===west){
        warning(-149.5,-148.95,13.75,14.35,low)
        warning(-148.95,-147.86,13.75,14.05,low)
      }else if(b===east){
        // 広場の誘導の帯の端（X93.1、Z224.9）から坂の足元へ（47、空中写真）。
        for(const [u,v,s,t,y] of [[159.3,17.05,159.47,15.35,.004],[159.47,15.35,159.54,14.65,.013],[159.54,14.65,159.6,13.9,.021]])bar(u,v,y,s,t,y,.3,gold,7)
        warning(159.2,159.75,13.75,14.05,low-.012)
      }
    }
    const lo=up===1?b-width:a,hi=up===1?b:a+width
    for(const u of [a,b]){
      // 両端の通行止めは上の手すりの所で済み。開いた入口に見えない壁を残さない。
      if(u!==west&&u!==east){
        block(u,u,2.52,8.4)
        for(let j=0;j<5;j++){
          const v=lip+1.2*j,base=wet+(j+1)*(high-wet)/5
          bar(u,v,base+.65,u,v+1.2,base+.65+(high-wet)/5,.042)
          pole(u,v,base-.02,base+.65,.041)
        }
      }
    }
    for(const u of [lo,hi]){
      if(u!==west&&u!==east&&(u===a||u===b))rail(u,8.4,high,u,back,high)
    }
  }
  // 陸側の通り。側壁の内側だけ横階段でつなぎ、階段の下を天端まで埋めない。
  const cross=[[-147.65,1,5,westEdge],[-61.65,-1,5,westEdge],[-38.88,-1],[33.85,1,5],[56.4,1,5,westEdge],[157.96,-1,5,westEdge]]
  // 244-4。東は5段、最初の段鼻 u=33.10。下の横列が坂下の警告列と並ぶ。
  for(const [m,sign,count=6,l=9.47] of cross){
    const r=12.42,step=.30,wide=l<9
    const u=m-sign*step*count/2,t=m+sign*step*count/2
    for(let j=0;j<count;j++){
      const p=u+(j+.5)*step*sign,y=low+(j+1)*(high-low)/count
      floor(p-step/2,p+step/2,l,r,y)
      if(!wide)box(p-sign*.117-.019,p-sign*.117+.019,l+.08,r-.08,y+.004,.004,0x908e8d,1)
      if(wide){
        // 端に立ち上がりは無く、段の小口がそのまま見える。一段目と最上段の中央に、埋め込みの足元灯。
        if(j===0||j===count-1){
          const q=p-sign*(step/2+.004),v=(l+r)/2
          box(q-.004,q+.004,v-.125,v+.125,y-.045,.075,0x9c8468,1)
          box(q-.0065,q+.0065,v-.095,v+.095,y-.069,.027,0xd6c7ab,4)
        }
      }else for(const v of [l,r]){
        box(p-step/2,p+step/2,v-.058,v+.058,y+.031,1.37,stone,0)
      }
    }
    for(const v of wide?[l+.03,r+.03]:[l,r]){
      rail(u,v,low,t,v,high,2)
      rail(u-sign*.294,v,low,u,v,low,2)
      rail(t,v,high,t+sign*.39,v,high,2)
    }
    for(const [p,y] of [[u-.49*sign,low],[t+.49*sign,high]]){
      // 240-1。階段下の5枚は坂前の横列とは別。上下の横列はつながらない。
      if(wide){
        // 895・900: 点字ブロックは13枚で3.9m。下は最初の蹴上げから0.45m手前、上は最後の蹴上げから0.44m奥。
        const q=y===low?u-.45*sign:t+.14*sign,mid=(l+r)/2
        warning(q-.15,q+.15,mid-1.95,mid+1.95,y)
      }else if(count===5||m===-38.88&&y===low){
        const mid=count===5?(y===low?32.61:34.80):-37.755
        const start=shift(mid)-(count===5?1.81:1.615)
        box(mid-.15,mid+.15,start,start+1.50,y+.004,.004,0xecab7f,2)
        const edge=0x7d7982
        box(mid-.225,mid-.15,start,start+1.5,y+.002,.002,edge,7)
        box(mid+.15,mid+.225,start,start+1.5,y+.002,.002,edge,7)
        // 陸側の端は既存の手すり下端の通行余白に合わせて切る。
        box(mid-.225,mid+.225,start-.075,start,y+.002,.002,edge,7)
        box(mid-.225,mid+.225,start+1.50,start+(count===5?1.575:1.513),y+.002,.002,edge,7)
      }else warning(p-.15,p+.15,l+.05,r-.05,y)
    }
  }
  function top(a,b,y){
    const tag=y===low?3:0,color=y===low?0x99999c:0xc6c6c3
    const run=[]
    for(const c of cross)if(c[3]){const m=c[0],half=c[2]*.15;if(m+half>a&&m-half<b)run.push([Math.max(a,m-half),Math.min(b,m+half)])}
    // 階段が海側の縁まで広がる所は、歩廊も階段の両側だけに敷く。
    let from=a
    const lane=(p,q)=>floor(p,q,slopes.some(s=>p>=s[0]-.001&&q<=s[1]+.001)?westEdge:8.4,9.47,y,0,0,color,tag)
    for(const [p,q] of run){lane(from,p);from=q}
    lane(from,b)
    for(const [m,,count=6] of cross){
      const half=count*.15
      if(m+half<=a||m-half>=b)continue
      floor(a,m-half,9.47,12.42,y,0,0,color,tag)
      a=m+half
    }
    floor(a,b,9.47,12.42,y,0,0,color,tag)
  }
  for(const [a,b,y]of blocks)top(a,b,y)
  for(const [a,b,up,width]of slopes){
    const l=up===1?b-width:a+width
    top(a,l,up===1?high:low)
    top(l,b,up===1?low:high)
  }
  for(const [u,sign] of [[-38.25,-1],[33.3,1]]){
    block(u,u,lip,9.47)
    rail(u,7.33,high,u,9.47,high,2)
    for(let j=0;j<5;j++){
      const v=lip+1.2*j,base=wet+(j+1)*(high-wet)/5
      bar(u,v,base+.61,u,v+1.2,base+.61+(high-wet)/5,.038)
      pole(u,v,base-.05,base+.61)
    }
  }
  // 通りとの高低差を吸収する裏側のスロープ、段床と段鼻。
  const ramp=(l,r,a,b)=>{
    // 上側の開口1.54 mを広場と同じ高さにし、勾配は手すりの端で止める。
    const edge=b>a?r-1.54:l+1.54
    floor(l,edge,back,15.03,a,high-a)
    floor(edge,r,back,15.03,high,b-high)
    if(a>low)rail(l,back,a,l,15.03,a)
    if(b>low)rail(r,back,b,r,15.03,b)
    rail(l,15.03,a,edge,15.03,high,2)
    rail(edge,15.03,high,r,15.03,b,2,true,true) // 折れ点の支柱は共用
    if(b>a)rail(l,back,high,edge,back,high)
    else rail(edge,back,high,r,back,high)
  }
  const stairs=(l,r)=>{
    const n=6
    for(let i=0;i<n;i++){
      const v=back+i*.387,y=high-(i+1)*(high-low)/n
      floor(l,r,v,v+.387,y,0,0,0xcccac9)
      box(l,r,v+.343,v+.377,y+.003,.003,0x9d9b98,1)
    }
    const k=Math.ceil((r-l)/6.85)
    for(let j=0;j<=k;j++){
      const u=l+(r-l)*j/k
      rail(u,back,high,u,back+n*.387,low,2)
      if(j>0&&j<k)for(const [v,h] of [[back-.31,high],[back+n*.387,low]])rail(u,v,h,u,v+.31,h,2)
    }
    warning(l+.08,r-.08,back-.65,back-.35,high)
    warning(l+.08,r-.08,back+n*.387+.26,back+n*.387+.56,.001)
  }
  ramp(-147.15,-129,low,high)
  for(const [l,r] of quayStairs)stairs(l,r)
  for(const [l,r] of quayBedRanges){
    // 端の芝の斜面の上だけ手すり。中ほどは植え込みが台へ張り出す。
    rail(l,back,high,l+bedEdge-.5,back,high)
    rail(r-bedEdge+.5,back,high,r,back,high)
    block(l,r,back,back+6*.387)
    block(l+bedEdge,r-bedEdge,bedFront,back)
  }
  quayBeds(scene,light,xyz,back,high,low)
  ramp(-80.3,-61.45,high,low)
  ramp(-56.8,-38.25,high,low)
  ramp(33.3,51.6,low,high)
  // 坂の口は、横階段の足元とほぼ同じ線にそろう（47、空中写真）。
  ramp(55.9,74.9,low,high)
  // 東の階段と植え込みは上でまとめて作った。
  ramp(138.25,158.3,high,low)
  // 既存地盤との取合いは広場からすり付ける。
  for(const [a,b] of [[west,-147.15],[-61.45,-56.8],[-38.25,33.3],[51.6,55.9],[158.3,east]])
    floor(a,b,back,15.24,low,0,-.029,0x99999c,3)

  // 車いす区画の橙色の標示と可動の伴走者席。個々の座板の位置は撮影時の近似。
  function marking(u,v,y){
    const orange=0xe38a38
    const ink=(x,z,l,r,w=.049)=>bar(u-x,v+z,y+.005,u-l,v+r,y+.005,w,orange,7,w)
    for(let i=0;i<15;i++){
      const a=-1.86-.322*i,b=a-.322
      ink(-.075+.239*Math.cos(a),.115+.237*Math.sin(a),-.075+.239*Math.cos(b),.115+.237*Math.sin(b),.042)
    }
    ink(-.064,-.252,-.04,.016,.066)
    ink(-.059,-.083,.132,-.083,.041)
    ink(-.04,.016,.18,.016,.062)
    ink(.18,.016,.291,.265,.061)
    ink(.291,.265,.349,.222)
    for(let j=-3;j<=3;j++){
      const half=Math.sqrt(.075**2-(j*.022)**2)
      ink(-.066-half,-.331+j*.022,-.066+half,-.331+j*.022,.023)
    }
  }
  for(const [l,r] of bays){
    const y=l>-10&&l<1?low:high
    box(l+.11,r-.11,8.43,10.64,y+.003,.004,0x9ba4af)
    const w=(r-l-.28)/8
    for(let i=0;i<=8;i++){
      const u=l+.14+w*i
      box(u-.021,u+.021,8.45,10.61,y+.007,.004,0xe08a40,7)
      if(i!==8)marking(u+w*.48,9.79,y+.004)
    }
    for(const v of [8.45,10.61])box(l+.12,r-.12,v-.018,v+.018,y+.007,.004,0xe08a40,7)
    for(const k of [.49,1.02,2.33,3.51,5.42,6.56,7.12]){
      const u=l+.14+w*(8-k),v=9.25+(k%1-.5)*.23
      block(u-.244,u+.244,v-.89,v+.89)
      for(const i of [-1,1])for(const j of [-1,1])pole(u+.162*i,v+.72*j,y+.001,y+.097,.069,0x595453)
      for(let j=0;j<3;j++){
        const h=y+.195+.124*j
        box(u-.224,u+.224,v-.868,v+.868,h,.116,j===1?0x9f6854:0xac7360,5)
      }
      for(let j=0;j<8;j++)box(u-.236,u+.236,v-.884+j*.221,v-.671+j*.221,y+.47,.026,0xb6826a,5)
    }
  }
  for(const [l,r] of [[-27.33,-19.17],[-17.4,-9.24],[-7.46,.6],[1.59,10.79],[12.4,20.72]])
    rail(l,12.49,low,r,12.49,low)
  for(const args of obstructions)register(...args)
  const n=tags.length,geometry=new T.BoxGeometry()
  geometry.setAttribute('surface',new T.InstancedBufferAttribute(new Float32Array(tags),1))
  const mesh=new T.InstancedMesh(geometry,terraceMaterial(light),n)
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3)
  mesh.instanceMatrix.array.set(matrices)
  mesh.computeBoundingSphere()
  mesh.name='ウォータープラザの観覧席'
  scene.add(mesh)
  const apron=new T.BufferGeometry()
  apron.setAttribute('position',new T.Float32BufferAttribute(paving,3))
  apron.setAttribute('normal',new T.Float32BufferAttribute(corners,3))
  apron.setIndex(slabIndex)
  const path=new T.Mesh(apron,light.material(1))
  path.name='ウォータープラザ・広場に続く敷石'
  scene.add(path)
}

function terraceMaterial(light){
  const part='varying float face;varying vec2 shore;\n'
  return new T.ShaderMaterial({uniforms:light.uniforms,
    vertexShader:part+'attribute float surface;\n'+vert.replace('P=world.xyz;',`
      P=world.xyz;
      vec2 q=P.xz-vec2(-61.,184.188);
      shore=vec2(q.x+.292*q.y,.292*q.x-q.y)*.959912;
      shore.y+=mix(12.553+.00586*shore.x,12.375+.00384*shore.x,clamp((shore.x+7.7)/18.5,0.,1.));
      face=surface;`),
    fragmentShader:part+varying+air+shade+`
    uniform float captureFloor;
    float cutLine(float v,float width,float footprint){
      float f=max(footprint,.0001);
      return (1.-smoothstep(max(0.,width-f),width+f,abs(fract(v+.5)-.5)))*min(1.,width/f);
    }
    // 向きも間隔もそろわない濃淡。三角関数の積み重ねは、近くで布の織り目のような格子に見える。
    float slabSpot(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+23.71);return fract((p.x+p.y)*p.x*17.3);}
    float slabNoise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(slabSpot(i),slabSpot(i+vec2(1.,0.)),f.x),mix(slabSpot(i+vec2(0.,1.)),slabSpot(i+vec2(1.,1.)),f.x),f.y);
    }
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(toolNormal),base=col;
      float power=max(night,smoothstep(.023,.79,after));
      float upward=sat(n.y*.5+.5);
      float direct=sat(dot(n,sun));
      if(power<.995&&direct>.01)direct=lightAt(P,n)*sqrt(direct);
      float u=shore.x,v=shore.y;
      vec2 span=fwidth(shore);
      float pixel=max(length(span),fwidth(P.y)),close=1.-smoothstep(.025,.12,pixel);
      vec2 slab=vec2(u,v+P.y*1.37);
      // 鏝でならした跡のゆるい濃淡と、細かい骨材の粒。協会の360度実写 898-0、900-1。
      vec2 sweep=slab+.35*vec2(slabNoise(slab*1.9),slabNoise(slab.yx*1.7+9.3));
      float trowel=.62*slabNoise(sweep*vec2(1.15,2.1))+.38*slabNoise(sweep*vec2(4.7,7.9)+31.);
      float pat=sat(.44+.62*(slabNoise(slab*63.)-.5)+.45*(slabNoise(slab.yx*137.+5.)-.5));
      if(face<.5){
        float gap=cutLine((u+.1)/3.6,.002,span.x/3.6);
        if(v<2.396)gap+=cutLine((v+.026)/1.2,.005,span.y/1.2);
        base*=.94-.21*gap+.05*(trowel-.5)+.045*(pat-.44)*close;
        if(v>2.36&&v<8.36&&n.y>.95)
          base*=.82+.18*smoothstep(.0,.14,1.2-mod(v+.005,1.2));
        if(n.y<.1){
          vec2 form=vec2(u/.91,P.y/.386);
          vec2 r=(fract(form+.5)-.5)*vec2(.91,.386);
          base*=.984-.24*close*(1.-smoothstep(.005,.016,length(r)));
        }
      }else if(abs(face-2.)<.5){
        vec2 stud=(fract(shore/.06)-.5)*.06;
        float d=length(stud);
        base*=1.-.14*max(cutLine(u/.30,.007,span.x/.30),cutLine(v/.30,.007,span.y/.30));
        base*=1.+(.25*dot(stud,vec2(-35.,-42.))-.07)*(1.-smoothstep(.01,.014,d))*(1.-smoothstep(.007,.03,pixel));
      }else if(abs(face-3.)<.5){
        float row=floor(v/.18),cell=(u+row*.25)/.507;
        float hash=fract(sin(row*13.152+floor(cell)*41.623)*1379.176);
        float grout=max(cutLine(v/.18,.012,span.y/.18),cutLine(cell,.005,span.x/.507));
        base*=.95+(.25*(hash-.5)-.21*grout)*(1.-smoothstep(.06,.22,pixel));
      }else if(abs(face-5.)<.5){
        float grain=v*120.+sin(u*24.+15.*P.y)+.47*sin(u*8.+P.y*62.);
        base*=1.+.054*close*(sin(grain*2.25)+cos(grain*.9));
      }else if(abs(face-6.)<.5)base*=1.+(pat-.5)*close;
      // 協会の360度実写 49-0〜4・898-0〜4。昼のコンクリートは広場の舗装と同じ無彩色に見える。
      // 日光の暖色で茶色に寄る分だけを、舗装の walkFine と同じ向きに弱く補う。明るさと夜は変えない。
      if(face<.5||abs(face-3.)<.5||abs(face-6.)<.5)base*=mix(vec3(.97,1.045,1.13),vec3(1.),power);
      vec3 sky=mix(vec3(.413,.425,.433),vec3(.625,.637,.652),upward);
      vec3 key=mix(vec3(.602,.576,.554),vec3(.93,.422,.221),dusk);
      vec3 result=base*mix(sky+key*direct,vec3(.144,.148,.173)*(.55+.45*upward),power);
      if(abs(face-1.)<.5)result+=.096*pow(sat(dot(normalize(normalize(cameraPosition-P)+sun),n)),36.)*direct;
      float line=power*(1.-.78*waterNight);
      if(abs(face-4.)<.5)result+=line*vec3(3.1,2.05,1.25);
      if(face<.5){
        float band=exp(-.62*v*v-.19*(P.y+1.)*(P.y+1.));
        result+=line*base*vec3(.34,.23,.119)*band;
      }
      gl_FragColor=vec4(haze(result,P),1.);
    }`
  })
}
