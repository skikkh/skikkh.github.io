import {buildVenueNormals} from './normal-fast.js'
import * as T from './lib/three.module.min.js'

// 舗装からの比高と低い植生の位置は2区画の点群から。葉姿、粒状感と個体数は描画近似。
export function alignStock(trees){
  // アイルランド館の前。葉のかたまりの中心は根元から約0.8m南東。協会の360度実写 190・193、2025年の空中写真。
  const irish=trees.find(a=>a[0]===260.194&&a[1]===-108.528)
  if(irish?.length===16){irish[0]=258.95;irish[1]=-109.75;irish[3]=.5;irish[4]=.65}
  const row=trees.find(a=>a[0]===-19.068&&a[1]===10.574)
  if(!row||row.length<6)return
  row[0]-=.075;row[1]+=.203
  row[3]+=.075;row[4]-=.203
}

export function rootbed(raw,field){
  const view=new DataView(raw)
  const terrain=view.getUint32(4,true),count=view.getUint32(8,true)
  const fineCount=view.getUint32(12,true)
  const clusters=view.getUint32(16,true)
  if(view.getUint32(0)!==0x52544233||raw.byteLength!==20+8*terrain+10*count+7*fineCount+6565*clusters)throw Error('植樹床の補正データが不正です')
  const key=(i,j)=>i+j*4096
  function tile(x,z){return field.cells.get(key(Math.floor(x/8),Math.floor(z/8)))}
  const changed=new Map(),patches=new Set()
  function retain(t){
    if(!t||t.shadowOnly)throw Error('対象に植樹床がありません')
    if(!patches.has(t)){
      t.previous={...t}
      t.data=t.data.slice()
      t.local=[[],[]]
      patches.add(t)
    }
  }
  let p=20
  for(let i=0;i<terrain;i++,p+=8){
    const u=view.getInt16(p,true),v=view.getInt16(p+2,true)
    const t=tile(u/5,v/5)
    retain(t)
    const offset=4*(u-5*t.x+40*(v-5*t.z))
    t.data.set(new Uint8Array(raw,p+4,4),offset)
    changed.set(key(u,v),!view.getUint8(p+4))
  }
  for(let i=0;i<count;i++,p+=10){
    const x=.01*view.getInt16(p,true),z=.01*view.getInt16(p+2,true)
    const t=tile(x,z)
    retain(t)
    const kind=view.getUint8(p+9)
    t.local[+(kind===2)].push(x,0,z,view.getUint8(p+4)*.01,view.getUint8(p+5)*.01+.009,
      view.getUint8(p+6)*Math.PI/128,view.getUint8(p+7)*.005,view.getUint8(p+8)*.005,kind)
  }
  // 幅10cmの細分面と歩行の参照面で差分を共用する。
  const samples=new Map()
  const key10=(x,z)=>x+32768*z
  for(let i=0;i<fineCount;i++,p+=7){
    const x=view.getInt16(p,true),z=view.getInt16(p+2,true)
    samples.set(key10(x,z),[view.getInt8(p+4)*.001,view.getUint8(p+5),view.getUint8(p+6)])
  }
  // 5本の直近に限定した25mm格子。10cm四方ごとに分割が必要かを先に記録する。
  const bumps=new Map(),smallCells=new Set()
  for(let k=0;k<clusters;k++,p+=6565){
    const x=4*view.getInt16(p,true),z=4*view.getInt16(p+2,true)
    for(let j=0;j<=80;j++)for(let i=0;i<=80;i++){
      const h=view.getInt8(p+4+i+81*j)
      if(!h)continue
      const u=x+i,v=z+j
      bumps.set(key10(u,v),.001*h)
      for(const I of [Math.floor((u-1)/4),Math.floor(u/4)])
        for(const J of [Math.floor((v-1)/4),Math.floor(v/4)])smallCells.add(key10(I,J))
    }
  }
  const coarse=field.rise
  function grain(x,z){
    const i=Math.floor(x),j=Math.floor(z),s=x-i,t=z-j
    const k=key10(i,j)
    if(s+t<=1)return (1-s-t)*(bumps.get(k)??0)+s*(bumps.get(k+1)??0)+t*(bumps.get(k+32768)??0)
    return (s+t-1)*(bumps.get(k+32769)??0)+(1-s)*(bumps.get(k+32768)??0)+(1-t)*(bumps.get(k+1)??0)
  }
  function height(x,z){return samples.get(key10(x,z))?.[0]??0}
  field.rise=(x,z)=>{
    if(!((x> -28.8&&x< -15&&z>.62&&z<19.33)||(x> -88&&x< -72&&z> -137.4&&z< -119.6)))return coarse(x,z)
    const i=Math.floor(x*10),j=Math.floor(z*10),u=x*10-i,v=z*10-j
    const a=Math.floor(i/2),b=Math.floor(j/2)
    const U=x*5-a,V=z*5-b
    const s=field.level(a,b),e=field.level(a+1,b),f=field.level(a,b+1),h=field.level(a+1,b+1)
    const orig=U+V<=1?s+(e-s)*U+(f-s)*V:h+(e-h)*(1-V)+(f-h)*(1-U)
    return Math.max(0,orig+(smallCells.has(key10(i,j))?grain(x*40,z*40):0)+(u+v<=1?height(i,j)*(1-u-v)+height(i+1,j)*u+height(i,j+1)*v:
      height(i+1,j+1)*(u+v-1)+height(i,j+1)*(1-u)+height(i+1,j)*(1-v)))
  }
  field.refine=(geo,xyz,indices,local)=>{
    // 旧区画は既存面を維持し、細分化した2区画だけ独立した視錐台判定を行う。
    if(!local){
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      geo.setAttribute('rootTint',new T.BufferAttribute(new Uint8Array(xyz.length),3,true))
      geo.setIndex(indices)
      return
    }
    const out=[],ink=new Uint8Array(xyz.length),more=[],mid=new Map()
    function attr(x,z){return samples.get(key10(Math.round(x*10),Math.round(z*10)))}
    function edge(i,j){
      const x=(xyz[i*3]+xyz[j*3])*.5,z=(xyz[i*3+2]+xyz[j*3+2])*.5
      return attr(x,z)
    }
    for(let i=0;i<xyz.length;i+=3){
      const item=attr(xyz[i],xyz[i+2])
      if(item){ink[i]=255;ink[i+1]=item[1];ink[i+2]=item[2]}
    }
    function half(i,j,value){
      const x=(xyz[i*3]+xyz[j*3])*.5,z=(xyz[i*3+2]+xyz[j*3+2])*.5
      const k=key10(Math.round(x*10),Math.round(z*10))
      if(mid.has(k))return mid.get(k)
      const t=xyz.length/3
      xyz.push(x,(xyz[i*3+1]+xyz[j*3+1])*.5+(value?.[0]??0),z)
      more.push(value?255:0,value?.[1]??0,value?.[2]??0)
      mid.set(k,t)
      return t
    }
    for(let k=0;k<indices.length;k+=3){
      const a=indices[k],b=indices[k+1],c=indices[k+2]
      const x=xyz[a*3],z=xyz[a*3+2]
      if(x< -88||x> -14||z< -138||z>20){out.push(a,b,c);continue}
      const p=edge(a,b),q=edge(b,c),r=edge(c,a)
      if(!p&&!q&&!r&&!ink[a*3]&&!ink[b*3]&&!ink[c*3]){out.push(a,b,c);continue}
      const d=half(a,b,p),e=half(b,c,q),f=half(c,a,r)
      out.push(a,d,f,d,b,e,f,e,c,d,e,f)
    }
    for(let i=0;i<ink.length;i+=3)if(ink[i])xyz[i+1]+=attr(xyz[i],xyz[i+2])[0]
    const extra=new Map(),fine=[]
    function halfFine(a,b){
      const x=(xyz[3*a]+xyz[3*b])*.5,z=(xyz[3*a+2]+xyz[3*b+2])*.5
      const key=key10(Math.round(x*40),Math.round(z*40))
      if(extra.has(key))return extra.get(key)
      const k=xyz.length/3
      xyz.push(x,(xyz[3*a+1]+xyz[3*b+1])*.5,z)
      for(let j=0;j<3;j++){
        const A=a*3+j,B=b*3+j
        more.push(Math.round(((A<ink.length?ink[A]:more[A-ink.length])+(B<ink.length?ink[B]:more[B-ink.length]))*.5))
      }
      extra.set(key,k)
      return k
    }
    function quarter(a,b,c,depth){
      if(depth===0){fine.push(a,b,c);return}
      const d=halfFine(a,b),e=halfFine(b,c),f=halfFine(c,a)
      quarter(a,d,f,depth-1);quarter(d,b,e,depth-1);quarter(f,e,c,depth-1);quarter(d,e,f,depth-1)
    }
    for(let i=0;i<out.length;i+=3){
      const a=out[i],b=out[i+1],c=out[i+2]
      const x=xyz[3*a],z=xyz[3*a+2]
      if(x< -88||x> -14||z< -138||z>20){fine.push(a,b,c);continue}
      const u=Math.floor((x+xyz[3*b]+xyz[3*c])*10/3),v=Math.floor((z+xyz[3*b+2]+xyz[3*c+2])*10/3)
      if(smallCells.has(key10(u,v)))quarter(a,b,c,2)
      else fine.push(a,b,c)
    }
    // 高さは分割後に一度だけ足す。親の変位を子へ繰り返し加算しない。
    for(let k=0;k<xyz.length;k+=3){
      if(xyz[k]< -88||xyz[k]> -14||xyz[k+2]< -138||xyz[k+2]>20)continue
      xyz[k+1]+=bumps.get(key10(Math.round(xyz[k]*40),Math.round(xyz[k+2]*40)))??0
    }
    const color=new Uint8Array(xyz.length)
    color.set(ink);color.set(more,ink.length)
    geo.setAttribute('rootTint',new T.BufferAttribute(color,3,true))
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setIndex(fine)
    if(extra.size)buildVenueNormals(geo)
  }
  // 既存の区画内乱数を変えず、置換対象に限って旧株を除く。
  return function connect(ground,specimens,lowCover){
    for(const t of patches)for(let k=0;k<2;k++){
      const output=t.local[k]
      for(let i=0;i<output.length;i+=9)output[i+1]=ground(output[i],output[i+2])-.009
      const src=(k?lowCover:specimens)(t.previous,ground)
      for(let i=0;i<src.length;i+=9){
        const x=src[i],z=src[i+2],u=Math.round(x*5),v=Math.round(z*5)
        if(changed.has(key(u,v)))continue
        let overlaps=false
        for(let a=u-3;a<=u+3&&!overlaps;a++)for(let b=v-3;b<=v+3;b++)
          if(changed.get(key(a,b))&&Math.hypot(a*.2-x,b*.2-z)<src[i+3]+.142){overlaps=true;break}
        if(!overlaps)for(let n=0;n<9;n++)output.push(src[i+n])
      }
      t.local[k]=new Float32Array(output)
      if(k)delete t.previous
    }
  }
}

export function bankFinish(mat){
  const anchor='base=mix(base,tint,blend);'
  mat.vertexShader='#ifdef RAISED_BED\nattribute vec3 rootTint; varying vec3 forestTone;\n#endif\n'+mat.vertexShader.replace('void main(){','void main(){\n#ifdef RAISED_BED\nforestTone=rootTint;\n#endif\n')
  mat.fragmentShader='#ifdef RAISED_BED\nvarying vec3 forestTone;\n#endif\n'+mat.fragmentShader
  if(!mat.fragmentShader.includes(anchor))throw Error('植樹床の土色を確認してください')
  mat.fragmentShader=mat.fragmentShader.replace(anchor,`
    if((P.x> -28.5&&P.x< -15.6&&P.z>1.&&P.z<19.)||
       (P.x> -87.6&&P.x< -72.6&&P.z> -137.&&P.z< -120.)){
      // 近くの土で舗装の継ぎ目を見せず、傾いた面に沿って細かな凹凸を戻す。
      vec2 earthUv=vec2(.458*P.x+.889*P.z,.889*P.x-.458*P.z)+P.y*vec2(.4,.26);
      vec3 flecks=textureLod(grain,earthUv*3.3,clamp(log2(max(.65,dist*.89)),0.,5.)).rgb;
      float fineGround=(1.-smoothstep(.006,.036,footprint))*strength;
      // 土の色はS02で会場の資料に合わせた。濃い茶色だった頃の青寄せは外し、明るさの差だけを残す。
      tint=mix(tint,tint*.776,1.-leafy);
      #ifdef RAISED_BED
        float rootOnly=smoothstep(.12,.97,forestTone.r);
        float shadeTone=forestTone.g/max(.001,forestTone.r)-.5;
        tint*=1.+rootOnly*shadeTone*.92;
        tint=mix(tint,tint*vec3(.948,.945,.887),forestTone.b*.62);
      #endif
      // 混じり合った土粒の強弱を画素幅に合わせて消し、斜視で粒の格子が残らないようにする。
      vec2 patchUv=earthUv*vec2(.733,.369)+humus.gb*.157;
      vec3 clump=textureLod(grain,patchUv,clamp(log2(max(.57,dist*.16)),0.,6.)).rgb;
      float darkPatch=smoothstep(.368,.71,clump.g*.73+chips.b*.27);
      float earthMix=(1.-smoothstep(.27,.71,leafy))*(1.-.42*rain);
      tint*=mix(vec3(1.),mix(vec3(.9,.922,.959),vec3(1.108,1.079,1.043),darkPatch),earthMix);
      tint*=1.+(.695*flecks.b-.311)*fineGround;
      tint*=1.-.18*collar;
      tint+=vec3(.116,.088,.051)*fineGround*smoothstep(.523,.78,flecks.g)*earthMix;
      vec3 normalEarth=normalize(cross(dFdx(P),dFdy(P)));
      #ifdef RAISED_BED
        // 25mm格子の斜面だけで三角形の平面反射を和らげる。
        if(abs(toolNormal.y)>.27)normalEarth=normalize(mix(normalEarth,normalize(toolNormal)*sign(toolNormal.y),.59*rootOnly));
      #endif
      // 細かい凹凸の陰影。距離に応じて画素より小さくなる前に減衰させる。
      vec2 fineUv=earthUv*vec2(79.,111.)+.61*flecks.gb;
      float n0=soilGrain(floor(fineUv)+.713);
      float n1=soilGrain(floor(fineUv)+.421);
      vec2 mote=fract(fineUv)-.5+.5*(vec2(n0,n1)-.5);
      float mineral=(1.-smoothstep(.002,.009,footprint))*(1.-smoothstep(.09,.35,length(mote)));
      tint*=.977*(1.+.53*mineral*(n0-.38));
      normalEarth.xz+=.52*mote*mineral;
      n=normalize(mix(n,normalEarth,blend*.84)+vec3(flecks.g-.51,0.,flecks.r-.45)*(.46*blend*fineGround));
    }
    `+anchor)
}
