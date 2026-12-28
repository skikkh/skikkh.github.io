// 大屋根リング。GBRC No.1 と木材利用の公表資料を参照。
// UV の整数部は変換/木取り.py で部材の向きを判定。木目の一本ごとの揺らぎは推定。
export const timberShader=`
float woodSeed(vec2 cell) {
  vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float filteredRings(float t,float pixel){
  float fade=1.-smoothstep(.166,.72,pixel);
  float late=smoothstep(.39,.92,cos(6.2831853*t));
  return mix(.264,late,fade);
}
vec3 glulam(vec2 source,vec2 ring,vec3 p,inout vec3 n,float dist){
  bool cutEnd=source.x>13.9;
  bool post=source.x>7.9;
  float east=step(-.515,ring.x/322.)*step(ring.x/322.,.256);
  vec3 tone=post?mix(vec3(1.532,1.519,1.562),vec3(1.581,1.604,1.665),east):vec3(1.334,1.231,1.181);
  vec2 metres=source/vec2(.203,.269);
  float variation=post?ring.x*.096+ring.y*.047:p.y*.17+ring.x*.014+ring.y*.075;
  float fluted=metres.y*(post?33.3333:31.25);
  float lamella=floor(fluted);
  float r0=woodSeed(vec2(lamella,post?31.:5.));
  float r1=woodSeed(vec2(lamella+1.,post?31.:5.));
  float px=clamp(fwidth(fluted),.003,2.);
  float board=fract(fluted);
  float margin=min(board,1.-board);
  float seam=(1.-smoothstep(.002,.022+px,margin))*min(1.,.039/px);
  // 原画は13段の床板。板間の溝を避け、節を含む中央部だけを抽出する。
  float strip=source.y*13.;
  float t=fract(strip);
  float fold=t;
  vec2 coord=vec2(source.x*.821+.24*sin(variation), (floor(strip)+.077+.846*fold)/13.);
  vec2 ddx=dFdx(source)*vec2(.821,.846);
  vec2 ddy=dFdy(source)*vec2(.821,.846);
  vec3 stock=textureGrad(wood,coord,ddx,ddy).rgb;
  vec2 along=vec2(source.x*1.115+.51,source.y*.89+.179);
  vec3 grainTint=texture2D(wood,along).rgb;
  stock=max(stock,stock*.65+grainTint*.31);
  float distanceFade=1.-smoothstep(9.,30.,dist);
  vec3 base=stock*tone;
  if(dist<32.){
    // 木口の波紋、板目、接着層。画面の1画素より細い夏目は面積平均に移る。
    vec2 face=metres+vec2(0.,(r0-.5)*.019);
    float wave=sin(metres.x*3.33+variation);
    float path=metres.y+.00073*wave+.00321*sin(metres.x*1.091+variation*.37);
    path+=.00019*cos(metres.x*12.67+variation);
    float rings=path*238.+.78*sin(path*114.)+.166*wave+.193*(r0-.5);
    if(cutEnd){
      vec2 origin=vec2(.263,-.129+lamella*.032);
      vec2 delta=vec2(mod(face.x,1./.203),metres.y)-origin;
      rings=length(delta)*213.+.46*sin(14.*delta.y+variation);
      base=mix(base,vec3(.595,.427,.269)*(.93+.15*r0),.45);
    }
    float late=filteredRings(rings,fwidth(rings));
    float grainDetail=1.+(.268-late)*.128;
    float band=mix(.958,1.041,mix(r0,r1,smoothstep(.93,1.,board)));
    float shade=mix(1.,band,1.-smoothstep(.35,1.12,px));
    base*=mix(1.,grainDetail*shade*(1.-.289*seam),distanceFade);
    vec3 woodN=textureGrad(woodNormal,coord,ddx,ddy).xyz*2.-1.;
    vec3 dir=post?vec3(.0,1.,.0):normalize(vec3(p.x,.0,p.z)+vec3(.0001));
    vec3 tangent=cross(n,dir);
    vec3 bump=tangent*(woodN.y*.53+seam*.125*sign(board-.5))+cross(tangent,n)*woodN.x*.42;
    n=normalize(n+bump*distanceFade);
  }
  float warm=.988+.028*cos(variation*2.15);
  return base*warm;
}
`

// 68ead418f9 の39部品を gzip の出力から直接、編集・転送可能な独立配列に戻す。
// 座標・UV は5列の差分。積と除算の順は data.js と揃え、最後にだけ Float32 に丸める。
function timberVertices(view,n,min,range){
  const pos=new Float32Array(n*3),uv=new Float32Array(n*2)
  const [mx,my,mz,mu,mv]=min,[rx,ry,rz,ru,rv]=range
  const dy=2*n,dz=4*n,du=6*n,dv=8*n
  let x=0,y=0,z=0,u=0,v=0
  for(let a=0,b=0;a<dy;a+=2,b+=3){
    x=(x+view.getUint16(a,true))&65535
    y=(y+view.getUint16(a+dy,true))&65535
    z=(z+view.getUint16(a+dz,true))&65535
    u=(u+view.getUint16(a+du,true))&65535
    v=(v+view.getUint16(a+dv,true))&65535
    pos[b]=mx+rx*x/65534
    pos[b+1]=my+ry*y/65534
    pos[b+2]=mz+rz*z/65534
    uv[a]=mu+ru*u/65534
    uv[a+1]=mv+rv*v/65534
  }
  return {pos,uv}
}

// 255 は後続の32ビット値を使う印。再圧縮版は4列を読みながら直接索引に加算する。
// 群200だけ3個前との差分。前の値は符号付き32ビットでも下位32ビットが同じ。
function timberIndices(bytes,view,n,count,total,columns,group){
  const indices=n>65535?new Uint32Array(count):new Uint16Array(count)
  let index=0,j=count,a=0,b=0,c=0
  for(let i=0;i<count;i++){
    let code=bytes[i]
    if(code===255){
      if(columns){
        const delta=bytes[j]|bytes[j+total]<<8|bytes[j+2*total]<<16|bytes[j+3*total]<<24
        j++
        code=((group===200?a:c)+((delta>>>1)^-(delta&1)))|0
        a=b;b=c;c=code
      }else{
        code=view.getUint32(j,true)
        j+=4
      }
    }
    index+=(code>>>1)^-(code&1)
    indices[i]=index
  }
  return indices
}

export async function decodeTimber(stream,columns,signal){
  // 最大は群200の面 597228 + 4 × 299991 バイト。座標と面は同じ領域を交互に使う。
  const size=18613634,outputSize=34749718
  const bytes=new Uint8Array(597228+4*299991),view=new DataView(bytes.buffer)
  const reader=stream.getReader(),text=new TextDecoder(),parts=[]
  let chunk,at=0,consumed=0,output=0
  const invalid=()=>new TypeError('木組みの展開寸法が一致しません')
  async function read(length,offset=0){
    if(offset+length>bytes.length||consumed+length>size)throw invalid()
    consumed+=length
    while(length){
      if(!chunk||at===chunk.length){
        const {value,done}=await reader.read()
        if(signal.aborted)throw new DOMException('展開を中断しました','AbortError')
        if(done)throw invalid()
        chunk=value;at=0
      }
      const take=Math.min(length,chunk.length-at)
      bytes.set(at===0&&take===chunk.length?chunk:chunk.subarray(at,at+take),offset)
      at+=take;offset+=take;length-=take
    }
  }
  try{
    while(consumed<size){
      await read(56)
      const group=view.getUint32(0,true),n=view.getUint32(4,true)
      const count=view.getUint32(8,true),len=view.getUint32(12,true)
      output+=20*n+(n>65535?4:2)*count
      if(parts.length>=39||!n||!count||len>5||output>outputSize)throw invalid()
      const min=[],range=[]
      for(let i=0;i<5;i++){
        min.push(view.getFloat32(16+i*4,true))
        range.push(view.getFloat32(36+i*4,true))
      }
      await read(len)
      const label=text.decode(bytes.subarray(0,len))
      await read(10*n)
      const {pos,uv}=timberVertices(view,n,min,range)
      await read(count)
      let total=0
      for(let i=0;i<count;i++)total+=bytes[i]===255
      await read(4*total,count)
      const indices=timberIndices(bytes,view,n,count,total,columns,group)
      parts.push({group,label,pos,uv,indices})
    }
    // 必ず終端まで待つ。展開後の余剰と gzip の末尾・CRC エラーも取得側へ返す。
    if(parts.length!==39||output!==outputSize||at!==chunk.length)throw invalid()
    while(true){
      const {value,done}=await reader.read()
      if(signal.aborted)throw new DOMException('展開を中断しました','AbortError')
      if(done)return parts
      if(value.length)throw invalid()
    }
  }catch(error){
    await reader.cancel().catch(()=>{})
    throw error
  }finally{
    // 展開専用で次の読み手はいない。WebKit での明示解放時の停止を避け、作業領域だけを返す。
    try{bytes.buffer.transfer?.(0)}catch{/* 移譲できない場合は参照を手放す */}
  }
}
