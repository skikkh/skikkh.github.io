// 石のパーゴラの石と金物。測量した石数と頂点を保ち、稜線の欠けと割れ面、穴を通る鋼管、座金、網を立体にする。
// 金物は設計者公開の近接写真、割石の配置は同じ記事の平面図（柱10本との残差3〜22cm）と夜の写真2枚による。
import * as T from './lib/three.module.min.js'
import {stoneAccess} from './pergola-light.js'
export function chance(i){
  i=i+0x6d2b79f5|0
  let t=Math.imul(i^i>>>15,0x2c1b3c6d)
  t=Math.imul(t^t>>>12,0x297a2d39)
  return ((t^t>>>15)>>>0)/4294967296
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
// 頂点を共有する三角形ごとに石を分ける。単位 mm。
export function separate(pos,faces){
  const parent=Int32Array.from({length:pos.length/3},(_,i)=>i)
  const root=i=>{while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i}
  for(let i=0;i<faces.length;i+=3){
    const a=root(faces[i])
    parent[root(faces[i+1])]=a
    parent[root(faces[i+2])]=root(a)
  }
  const at=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]],groups=new Map()
  for(let i=0;i<faces.length;i+=3){
    const r=root(faces[i])
    if(!groups.has(r))groups.set(r,[])
    groups.get(r).push(i/3)
  }
  return [...groups.values()].map((list,id)=>{
    const used=[...new Set(list.flatMap(k=>[faces[3*k],faces[3*k+1],faces[3*k+2]]))]
    const centre=[0,1,2].map(d=>used.reduce((s,i)=>s+pos[3*i+d],0)/used.length)
    let volume=0
    for(const k of list){
      const [a,b,c]=[0,1,2].map(j=>sub(at(faces[3*k+j]),centre))
      volume+=dot(a,cross(b,c))/6
    }
    return {id,list,used,centre,side:volume<0?-1:1,volume:Math.abs(volume)*1e-9}
  })
}
// 列の折れ点と石を結び、軸線が石へ入る点と出る点を三角形との交差で求める。
export function thread(pos,faces,stones,rows){
  // 割れ面を付けた推定石は、描画用の三角形から直接通り芯との交点を取る。
  const at=faces?i=>[pos[3*i],pos[3*i+1],pos[3*i+2]]:i=>[pos.getX(i),pos.getY(i),pos.getZ(i)]
  for(const s of stones){
    let best=Infinity
    rows.forEach((row,k)=>{for(let i=1;i<row.length-1;i++){
      const d=Math.hypot(...sub(row[i],s.centre))
      if(d<best){best=d;s.row=k;s.node=i}
    }})
    const row=rows[s.row]
    s.off=best
    s.axis=unit(sub(row[s.node+1],row[s.node-1]))
    const ends=origin=>{
      let low=Infinity,high=-Infinity
      for(const k of s.list){
        const a=at(faces?.[3*k]??3*k),e=sub(at(faces?.[3*k+1]??3*k+1),a),g=sub(at(faces?.[3*k+2]??3*k+2),a)
        const h=cross(s.axis,g),det=dot(e,h)
        if(Math.abs(det)<1e-9)continue
        const t=sub(origin,a),u=dot(t,h)/det
        if(u<-1e-6||u>1.000001)continue
        const q=cross(t,e),v=dot(s.axis,q)/det
        if(v<-1e-6||u+v>1.000001)continue
        const w=dot(g,q)/det
        low=Math.min(low,w);high=Math.max(high,w)
      }
      return high-low>40?[low,high].map(w=>origin.map((v,d)=>v+s.axis[d]*w)):null
    }
    const hit=ends(row[s.node])||ends(s.centre)
    if(hit){[s.enter,s.leave]=hit}
    else{
      const half=Math.max(...s.used.map(i=>Math.abs(dot(sub(at(i),s.centre),s.axis))))*.86
      s.enter=s.centre.map((v,d)=>v-s.axis[d]*half);s.leave=s.centre.map((v,d)=>v+s.axis[d]*half);s.loose=true
    }
  }
  const pipes=[],plates=[],wires=[]
  rows.forEach((row,k)=>{
    const line=stones.filter(s=>s.row===k).sort((a,b)=>a.node-b.node||dot(sub(a.centre,b.centre),a.axis))
    let run=0
    line.forEach((s,i)=>{
      const last=line[i-1],next=line[i+1]
      const before=last?dot(sub(s.enter,last.leave),s.axis):900,after=next?dot(sub(next.enter,s.leave),s.axis):900
      s.before=Math.max(0,before);s.after=Math.max(0,after)
      if(!last)return
      if(before>4)pipes.push([last.leave,s.enter])
      // ボルトの連結板は隙間が10cm前後ある所。写真では数個おきに現れるので、連続させない。
      run++
      if(before>=96&&before<330&&run>=4){plates.push({a:last.leave,b:s.enter,turn:chance(k*61+i)>.5});run=0}
    })
    if(!line.length)return
    // 端の索は梁から最初の石まで。途中に折れ点が残る列はそれも通す。
    const head=[...row.slice(0,line[0].node),line[0].enter],tail=[...row.slice(line.at(-1).node+1).reverse(),line.at(-1).leave]
    wires.push(head,tail)
  })
  return {pipes,plates,wires}
}
// 三角形を4分割し、稜線の中点だけを内側へ欠く。元の頂点は動かさない。
export function roughen(pos,faces,stones){
  const access=stoneAccess(pos,stones)
  const count=faces.length/3,normals=new Float32Array(count*3),area=new Float32Array(count),side=new Int8Array(count)
  const at=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]]
  for(const s of stones)for(const k of s.list)side[k]=s.side
  const around=Array.from({length:pos.length/3},()=>[]),edges=new Map()
  const key=(a,b)=>a<b?a*65536+b:b*65536+a
  for(let k=0;k<count;k++){
    const [a,b,c]=[0,1,2].map(j=>at(faces[3*k+j])),m=cross(sub(b,a),sub(c,a)),l=Math.hypot(...m)
    area[k]=l*.5
    for(let d=0;d<3;d++)normals[3*k+d]=m[d]/(l||1)*side[k]
    for(let j=0;j<3;j++){
      around[faces[3*k+j]].push(k)
      const e=key(faces[3*k+j],faces[3*k+(j+1)%3])
      if(!edges.has(e))edges.set(e,[])
      edges.get(e).push(k)
    }
  }
  const N=k=>[normals[3*k],normals[3*k+1],normals[3*k+2]],soft=Math.cos(33*Math.PI/180)
  const mids=new Map()
  let deepest=0
  function mid(i,j){
    const e=key(i,j)
    let m=mids.get(e)
    if(m)return m
    const a=at(i),b=at(j),[f,g=f]=edges.get(e),nf=N(f),ng=N(g),open=dot(nf,ng)<soft
    const out=unit([nf[0]+ng[0],nf[1]+ng[1],nf[2]+ng[2]]),len=Math.hypot(...sub(a,b)),r=chance(e%2147483647)
    const move=open?-Math.min(18,.052*len)*(.25+.75*r):Math.min(9,.021*len)*(r-.5)*2
    deepest=Math.max(deepest,Math.abs(move))
    m={p:a.map((v,d)=>(v+b[d])/2+out[d]*move),open,
      ring:(access[2*i]+access[2*j])*.5,sky:(access[2*i+1]+access[2*j+1])*.5}
    mids.set(e,m)
    return m
  }
  const total=count*12,P=new Uint16Array(total*4),Q=new Int8Array(total*4),tone=new Uint8Array(total*4)
  // この石は三平面投影で模様を引くため、空いている UV にリングと空の見え率を格納。
  const exposure=new Uint8Array(total*2)
  let w=0
  for(const s of stones){
    // 最も広い面のまとまりを風化した自然面、それ以外を割れ面とする。錆色は写真で8個に1個ほど。
    let wide=0,skin=[0,-1,0]
    for(const k of s.list){
      const n=N(k)
      let sum=0
      for(const j of s.list)if(dot(n,N(j))>.94)sum+=area[j]
      if(sum>wide){wide=sum;skin=n}
    }
    const seed=chance(s.id*7+3),rust=chance(s.id*13+5)<.13?.55+.45*chance(s.id*17+1):.1*chance(s.id*19+2)
    for(const k of s.list){
      const id=[faces[3*k],faces[3*k+1],faces[3*k+2]],own=N(k)
      const natural=Math.max(0,Math.min(1,(dot(own,skin)-.80)/.13))
      const along=s.axis?dot(own,s.axis):0,gap=along>0?s.after??900:s.before??900
      const clear=1-.72*along*along*Math.exp(-gap/170)
      const corner=id.map(i=>{
        const sum=[0,0,0]
        for(const j of around[i])if(dot(own,N(j))>soft)for(let d=0;d<3;d++)sum[d]+=normals[3*j+d]*area[j]
        return unit(sum)
      })
      const p=id.map(at)
      const put=(q,n,ring,sky)=>{
        exposure[2*w]=Math.round(ring*255);exposure[2*w+1]=Math.round(sky*255)
        for(let d=0;d<3;d++){P[4*w+d]=Math.max(0,Math.round(q[d]));Q[4*w+d]=Math.round(n[d]*127)}
        tone[4*w]=seed*255;tone[4*w+1]=natural*255;tone[4*w+2]=rust*255*(.12+.88*natural);tone[4*w+3]=clear*255
        w++
      }
      const tri=(a,b,c)=>{
        const face=unit(cross(sub(b[0],a[0]),sub(c[0],a[0]))).map(v=>v*s.side)
        for(const [q,n,ring,sky] of s.side<0?[a,c,b]:[a,b,c])put(q,unit(n.map((v,d)=>v*.56+face[d]*.44)),ring,sky)
      }
      const m=[[0,1],[1,2],[2,0]].map(([a,b])=>{
        const e=mid(id[a],id[b])
        return [e.p,e.open?own:unit(corner[a].map((v,d)=>v+corner[b][d])),e.ring,e.sky]
      })
      const vertex=j=>[p[j],corner[j],access[2*id[j]],access[2*id[j]+1]]
      tri(vertex(0),m[0],m[2]);tri(m[0],vertex(1),m[1])
      tri(m[2],m[1],vertex(2));tri(m[0],m[1],m[2])
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(P,4))
  g.setAttribute('normal',new T.BufferAttribute(Q,4,true))
  g.setAttribute('tone',new T.BufferAttribute(tone,4,true))
  g.setAttribute('uv',new T.BufferAttribute(exposure,2,true))
  g.computeBoundingSphere()
  g.userData.deepest=deepest
  return g
}
const smooth='n=normalize(toolNormal)*(dot(toolNormal,n)<0.?-1.:1.);'
const relief=(scale,amount)=>`
    vec3 s1=texture2D(stoneNormal,P.zy*${scale}).xyz*2.-1.,s2=texture2D(stoneNormal,P.xz*${scale}).xyz*2.-1.,s3=texture2D(stoneNormal,P.xy*${scale}).xyz*2.-1.;
    n=normalize(n+(vec3(0.,s1.y,s1.x)*pw.x+vec3(s2.x,0.,s2.y)*pw.y+vec3(s3.xy,0.)*pw.z)*${amount});`
export const stoneHead='varying vec4 vTone;\n'
export function carryTone(mat){
  mat.vertexShader=mat.vertexShader.replace('void main(){','attribute vec4 tone;\nvarying vec4 vTone;\nvoid main(){\n  vTone=tone;')
  return mat
}
export const stoneSurface=`
    ${smooth}
    vec3 pw=pow(abs(n),vec3(5.));pw/=pw.x+pw.y+pw.z;
    float skin=vTone.y,rust=vTone.z,rough=1.-.35*skin,fine=1.-smoothstep(10.,27.,dist);
    float g1=pgTri(P*1.18,pw),g2=pgTri(P*3.1+7.3,pw),g3=pgTri(P*.42+2.1,pw);
    // 割れ面の起伏。6cm前後のうねりと2cm前後の欠け。遠くでは画素より細かいので外す。
    vec4 w1=vec4(.5,0.,0.,0.),w2=w1;
    if(fine>.01){w1=pgNoise(P*17.+vTone.x*37.);w2=pgNoise(P*47.+w1.x*2.3);}
    vec3 slope=(w1.yzw*.23+w2.yzw*.27)*rough*fine;
    base*=(.30+.86*g1+.47*g2+.22*g3)*(.85+.27*vTone.x)*(1.+fine*rough*((w1.x-.5)*.30+(w2.x-.5)*.25));
    base=mix(base,base*vec3(.80,.775,.735),skin*(.55+.75*g3));
    base=mix(base,base*vec3(.82,.64,.47),rust*smoothstep(.50,.95,g3+.30*g1+.35*w1.x));
    // 花崗岩の黒雲母と長石の粒。歩く距離で見える間だけ。
    float near=1.-smoothstep(3.,11.,dist);
    if(near>.003){
      float salt=pgNoise(P*131.).x;
      base*=1.+near*((salt-.5)*.36-.13*(1.-smoothstep(.20,.34,salt)));
    }
    ${relief('1.45','.2')}
    n=normalize(n-slope+n*dot(n,slope));
    occ*=vTone.w;
    gloss=.05;`
// 打放しの円柱。骨材の粒と、上から下へ薄く残る雨筋。
export const columnSurface=`
    ${smooth}
    vec3 pw=pow(abs(n),vec3(4.));pw/=pw.x+pw.y+pw.z;
    float c1=pgTri(P*1.31,pw),c2=pgTri(P*4.2+5.1,pw);
    float run=textureLod(grain,vec2(atan(n.z,n.x+.0001)*.63662,P.y*.055),2.).r;
    float fine=1.-smoothstep(9.,26.,dist);
    vec4 w1=vec4(.5,0.,0.,0.);
    if(fine>.01)w1=pgNoise(P*58.);
    vec3 slope=w1.yzw*.15*fine;
    base*=(.44+.72*c1+.46*c2)*(.84+.34*run)*(1.+fine*.42*(w1.x-.5));
    // b6・b7 の柱6の接地部。白い照り返しの下にごく細い陰が残る。
    if(distance(P.xz,pgFoot)<pgRadius+.04)base*=mix(.36,1.,smoothstep(.0,.047,P.y));
    n=normalize(n-slope+n*dot(n,slope));
    gloss=.05;`
export const boulderSurface=`
    vec3 pw=pow(abs(n),vec3(5.));pw/=pw.x+pw.y+pw.z;
    float g1=pgTri(P*1.31,pw),g2=pgTri(P*3.7+1.3,pw),g3=pgTri(P*.5+4.4,pw);
    float fine=1.-smoothstep(14.,36.,dist);
    vec4 w1=vec4(.5,0.,0.,0.),w2=w1;
    if(fine>.01){w1=pgNoise(P*7.5);w2=pgNoise(P*23.+w1.x*2.);}
    vec3 slope=(w1.yzw*.36+w2.yzw*.28)*fine;
    base*=(.34+.8*g1+.42*g2+.24*g3)*(1.+fine*((w1.x-.5)*.3+(w2.x-.5)*.3));
    base=mix(base,base*vec3(1.02,.80,.58),smoothstep(.42,.66,g3)*.55);
    ${relief('1.7','.2')}
    n=normalize(n-slope+n*dot(n,slope));
    gloss=.05;`
// 蔓の葉。測点の位置と向きを使い、五つに裂けた蔦の葉の形に抜く。
export const leafSurface=`
    float leafId=floor((U.y+5.)*.1);
    vec2 leafAt=vec2(U.x,U.y-10.*leafId);
    float leafSeed=fract(leafId*.618034),leafR=length(leafAt);
    float leafTurn=abs(mod(atan(leafAt.y,leafAt.x+.00001)+6.28318*leafSeed+3.14159,6.28318)-3.14159);
    float lobe=max(max(pgLobe(leafTurn,1.55),.82*pgLobe(leafTurn-1.05,1.9)),.60*pgLobe(leafTurn-2.05,2.1));
    if(leafR>max(.30,lobe))discard;
    base*=(.74+.50*leafSeed)*(.84+.26*leafR)*(1.-.22*smoothstep(.07,.0,leafTurn*leafR));
    base=mix(base,base*vec3(1.28,1.1,.62),step(.76,fract(leafId*.381966))*.5);
    gloss=.10;`
// 測点は葉の見えた部分だけで、半径の中央値が18×13mm。近接写真の葉（6〜8cm）の大きさへ戻す。
const leafScale=1.9
// 柱を登る蔦。夜の実写で柱2・3・5に縦の筋として写る。測量点は柱に無いので、筋の数と蛇行は見え方からの推定。
export function climbers(posts,which){
  const centres=[],axes=[]
  for(const id of which){
    const [x,z,r,top]=posts[id],strands=10
    for(let s=0;s<strands;s++){
      const seed=id*7919+s*613,height=top*(.62+.38*chance(seed))
      let turn=(s+.75*chance(seed+1))/strands*Math.PI*2
      for(let y=50,k=seed+2;y<height;y+=13+13*chance(k),k+=7){
        turn+=(chance(k+1)-.5)*.045
        // 筋の芯に集まり、端ほどまばら。幅は高さによって10〜30cmに変わる。
        const wide=(.10+.12*Math.abs(Math.sin(y*.0017+seed)))*(chance(k+2)+chance(k+2003)-1)
        const a=turn+wide,out=r+14+48*chance(k+3),n=[Math.cos(a),0,Math.sin(a)],t=[-n[2],0,n[0]]
        const long=15+8*chance(k+4),hang=.35+.7*chance(k+5),twist=(chance(k+6)-.5)*1.1
        // 葉先は下がりながら外へ開き、左右へもねじれる。
        const tip=[0,1,2].map(d=>n[d]*Math.sin(hang)+t[d]*Math.sin(twist)*.6-(d===1?Math.cos(hang):0)),l=Math.hypot(...tip)
        const side=cross(tip,n),m=Math.hypot(...side)
        centres.push(x+n[0]*out,y,z+n[2]*out)
        axes.push(...tip.map(v=>v/l*long),...side.map(v=>v/m*long*.86))
      }
    }
  }
  return [centres,axes]
}
export function foliage(sets,mat){
  const n=sets.reduce((s,[centres])=>s+centres.length/3,0),p=new Float32Array(n*12),uv=new Float32Array(n*8),index=new Uint32Array(n*6)
  let k=0
  for(const [centres,axes] of sets)for(let i=0;i<centres.length/3;i++,k++){
    for(const [v,[a,b]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
      for(let j=0;j<3;j++)p[12*k+3*v+j]=.001*(centres[3*i+j]+leafScale*(a*axes[6*i+j]+b*axes[6*i+j+3]))
      uv[8*k+2*v]=a;uv[8*k+2*v+1]=b+10*(k%997)
    }
    index.set([0,1,2,0,2,3].map(j=>4*k+j),6*k)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals()
  const m=new T.Mesh(g,mat)
  m.name='蔓の葉'
  return m
}
const metre=a=>new T.Vector3(a[0]*.001,a[1]*.001,a[2]*.001),up=new T.Vector3(0,1,0)
// 座金の外径 128mm と隙間の比で、両側の石に囲まれた金物が受ける光を近似。
const gapTone=gap=>new T.Color().setScalar(Math.sqrt(.24+.76*gap/Math.hypot(gap,.128)))
export function rods(paths,radius,sides,mat,name,between=false){
  const list=paths.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])).filter(([a,b])=>Math.hypot(...sub(a,b))>1)
  const m=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,sides,1,true),mat,list.length)
  m.name=name
  list.forEach(([a,b],k)=>{
    const p=metre(a),q=metre(b),d=q.clone().sub(p),l=d.length()
    if(between)m.setColorAt(k,gapTone(l))
    m.setMatrixAt(k,new T.Matrix4().compose(p.lerp(q,.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()),new T.Vector3(radius,l,radius)))
  })
  m.computeBoundingSphere()
  return m
}
// 石の両面に当たる丸座金。軸に直角、厚み12mm。
export function washers(stones,mat){
  const m=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,14),mat,stones.length*2),d=new T.Vector3()
  m.name='石を挟む丸座金'
  stones.forEach((s,k)=>[s.enter,s.leave].forEach((p,j)=>{
    d.fromArray(s.axis)
    m.setColorAt(2*k+j,gapTone((j?s.after:s.before)*.001))
    m.setMatrixAt(2*k+j,new T.Matrix4().compose(metre(p).addScaledVector(d,j?.004:-.004),new T.Quaternion().setFromUnitVectors(up,d),new T.Vector3(.064,.012,.064)))
  }))
  m.computeBoundingSphere()
  return m
}
// 2枚の添え板と4本のボルト。
export function splices(plates,mat){
  const plate=new T.InstancedMesh(new T.BoxGeometry(),mat,plates.length*2),bolt=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),mat,plates.length*4)
  plate.name='鋼管の連結板';bolt.name='連結板のボルト'
  plates.forEach(({a,b,turn},k)=>{
    const p=metre(a),q=metre(b),x=q.clone().sub(p),l=x.length()
    x.normalize()
    let y=new T.Vector3().crossVectors(x,up).normalize(),z=new T.Vector3().crossVectors(x,y)
    if(turn){const old=y;y=z;z=old.clone().negate()}
    const centre=p.lerp(q,.5),turned=new T.Quaternion().setFromUnitVectors(up,z)
    for(const s of [0,1])plate.setMatrixAt(2*k+s,new T.Matrix4().makeBasis(x,y,z).multiply(new T.Matrix4().makeScale(l*.94,.104,.011))
      .setPosition(centre.clone().addScaledVector(z,s?.031:-.031)))
    for(let j=0;j<4;j++)bolt.setMatrixAt(4*k+j,new T.Matrix4().compose(
      centre.clone().addScaledVector(x,(j&1?1:-1)*Math.min(.034,l*.24)).addScaledVector(y,j&2?.029:-.029),turned,new T.Vector3(.0125,.098,.0125)))
  })
  for(const m of [plate,bolt])m.computeBoundingSphere()
  return [plate,bolt]
}
// 索の端と梁の中心線の最短点。
export function onBeam(p,beams){
  let best={away:Infinity}
  for(const [radius,path] of beams)for(let i=1;i<path.length;i++){
    const a=path[i-1],d=sub(path[i],a),t=Math.max(0,Math.min(1,dot(sub(p,a),d)/dot(d,d))),q=a.map((v,k)=>v+d[k]*t),away=Math.hypot(...sub(p,q))
    if(away<best.away)best={away,radius,at:q}
  }
  return best
}
// 梁へ溶接した受け板。索の向きに合わせ、梁の外面から出る。
export function lugs(wires,beams,mat){
  const m=new T.InstancedMesh(new T.BoxGeometry(),mat,wires.length)
  m.name='索を受ける梁の板'
  wires.forEach((path,k)=>{
    const d=metre(path[1]).sub(metre(path[0])).normalize(),b=onBeam(path[0],beams)
    const s=new T.Vector3().crossVectors(d,up).normalize(),t=new T.Vector3().crossVectors(d,s)
    // 端が梁の中心にある列も外面にある列も、板の根元を梁の中へ2cm埋める。
    const from=Math.max(0,(b.radius-b.away)*.001)-.02
    m.setMatrixAt(k,new T.Matrix4().makeBasis(d,t,s).multiply(new T.Matrix4().makeScale(.17,.115,.014))
      .setPosition(metre(path[0]).addScaledVector(d,from+.085)))
  })
  m.computeBoundingSphere()
  return m
}
// 柱頭の鋼管の座板と蓋。
export function collars(posts,mat){
  const m=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,40),mat,posts.length*2)
  m.name='柱頭の座板と蓋'
  posts.forEach(([x,z,,elbow,cap,collar],k)=>{
    const r=collar*.001
    m.setMatrixAt(2*k,new T.Matrix4().makeScale(r*1.3,.022,r*1.3).setPosition(x*.001,elbow*.001+.011,z*.001))
    m.setMatrixAt(2*k+1,new T.Matrix4().makeScale(r*1.07,.016,r*1.07).setPosition(x*.001,cap*.001+.008,z*.001))
  })
  m.computeBoundingSphere()
  return m
}
// 石を包む網。目は夜の実写の周期（13〜17画素）を撮影位置から実寸へ直した約6cm。
// 測量した面の上に、画素の幅で平均した糸の被覆率を描く。
export function net(samples,light,chunk){
  const p=[],uv=[],index=[],row=41,col=47,cell=.06
  for(let a=0;a<3;a++){
    const at=(i,j)=>{const k=3*(a*col*row+i*row+j);return [samples[k]*.001,samples[k+1]*.001,samples[k+2]*.001]}
    let li=0,lj=0
    for(let i=0;i<col;i++)for(let j=0;j<row;j++){
      if(i)li+=Math.hypot(...sub(at(i,j),at(i-1,j)))/((col-1)*row)
      if(j)lj+=Math.hypot(...sub(at(i,j),at(i,j-1)))/((row-1)*col)
    }
    const base=p.length/3
    for(let i=0;i<col;i++)for(let j=0;j<row;j++){
      p.push(...at(i,j));uv.push(i*li/cell,j*lj/cell)
      if(i&&j){const k=base+i*row+j;index.push(k-row-1,k-1,k,k,k-row,k-row-1)}
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{night:light.uniforms.night,after:light.uniforms.after,dusk:light.uniforms.dusk,grain:light.uniforms.grain},
    vertexShader:`varying vec3 P;varying vec3 N;varying vec2 U;
      void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;U=uv;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float night,after,dusk;uniform sampler2D grain;varying vec3 P;varying vec3 N;varying vec2 U;
      ${chunk}
      float cord(float u,float h){
        float w=max(fwidth(u),.0001),d=abs(fract(u)-.5);
        float c=max(0.,min(d+.5*w,h)-max(d-.5*w,-h))/w;
        return mix(min(1.,c),2.*h,smoothstep(.45,1.3,w));
      }
      void main(){
        float cover=1.-(1.-cord(U.x,.0175))*(1.-cord(U.y,.0175));
        if(cover<.004)discard;
        float dark=max(night,smoothstep(.023,.79,after));
        vec3 n=normalize(N);if(dot(n,cameraPosition-P)<0.)n=-n;
        // 糸は近接写真で明るい灰色。空を背にすると暗く、石の前では明るく見える。
        vec3 day=mix(vec3(.45,.455,.45),vec3(.42,.35,.29),dusk)*(.86+.3*abs(n.y));
        vec3 lamp=.38*sqrt(pgLight(P,n)+.35*pgLight(P,-n))+vec3(.012,.016,.028);
        gl_FragColor=vec4(mix(day,lamp,dark),cover*.6);
      }`
  }))
  // 影の描画で一枚の板として塗られないようにする。
  m.material.allowOverride=false
  m.name='石の下の網'
  return m
}
// 割石の原形。球面を向きの異なる平面で切り落とし、割れた角と平らな面を残す。
function chip(seed){
  const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,v=new T.Vector3()
  const cuts=Array.from({length:17},(_,k)=>{
    const y=chance(seed*97+k*3)*2-1,a=chance(seed*97+k*3+1)*Math.PI*2,r=Math.sqrt(1-y*y)
    return [new T.Vector3(r*Math.cos(a),y,r*Math.sin(a)),.66+.22*chance(seed*97+k*3+2)]
  })
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).normalize()
    let r=.98
    for(const [n,h] of cuts){const c=v.dot(n);if(c>.05)r=Math.min(r,h/c)}
    p.setXYZ(i,v.x*r,v.y*r,v.z*r)
  }
  g.computeVertexNormals()
  return g
}
// 割石。盛土の高さに据え、下を埋める。[i,j,長さ,幅,角度,見える高さ]。同じ形が並ばないよう原形は3種。
export function boulders(list,place,ground,mat,offset=0){
  const group=new T.Group(),q=new T.Quaternion(),e=new T.Euler(),tint=new T.Color(),solid=[]
  group.name='植栽の割石'
  for(let form=0;form<3;form++){
    const own=list.map((v,k)=>[v,k+offset]).filter(([,k])=>k%3===form)
    if(!own.length)continue
    const m=new T.InstancedMesh(chip(form+1),mat,own.length)
    m.name='植栽の割石 '+(form+1)
    own.forEach(([[i,j,l,b,a,h],k],at)=>{
      const [x,z]=place(i,j),y=ground(x,z),r=chance(k*31+9)
      const w=Math.max(.13,l*.63),d=Math.max(.11,b*.63),t=((h??Math.min(.6,.34*(l+b)*(.8+.5*r)))+.14)/1.6
      q.setFromEuler(e.set((r-.5)*.2,-(a+.574),(chance(k*37+2)-.5)*.2))
      m.setMatrixAt(at,new T.Matrix4().compose(new T.Vector3(x,y-.14+t*.8,z),q,new T.Vector3(w,t,d)))
      const warm=chance(k*41+7)
      m.setColorAt(at,tint.setRGB(.9+.18*warm,.88+.1*warm,.9-.12*warm))
      solid.push([x,z,Math.cos(a+.574),Math.sin(a+.574),l/2,b/2])
    })
    m.computeBoundingSphere()
    group.add(m)
  }
  return {mesh:group,solid}
}
// 自然石の腰掛け。上面は平ら、小口と縁は欠けたまま。
export function benches(list,place,ground,mat){
  const box=new T.BoxGeometry(1,1,1,9,3,4),p=box.attributes.position,shift=new Map()
  for(let i=0;i<p.count;i++){
    const v=[p.getX(i),p.getY(i),p.getZ(i)],k=v.map(t=>t.toFixed(3)).join()
    if(!shift.has(k))shift.set(k,[0,1,2].map(d=>chance(shift.size*3+d+101)-.5))
    const s=shift.get(k),rim=Math.abs(v[0])>.49||Math.abs(v[2])>.49
    p.setXYZ(i,v[0]+s[0]*(rim?.016:.004),v[1]+s[1]*(rim?.035:.012),v[2]+s[2]*(rim?.034:.008))
  }
  const g=box.toNonIndexed()
  g.computeVertexNormals()
  const m=new T.InstancedMesh(g,mat,list.length)
  m.name='自然石の腰掛け'
  const solid=list.map(({at,long,wide,high,turn},k)=>{
    const [x,z]=place(...at),a=turn+.574,y=ground(x,z)
    m.setMatrixAt(k,new T.Matrix4().compose(new T.Vector3(x,y+high/2-.02,z),new T.Quaternion().setFromAxisAngle(up,-a),new T.Vector3(long,high+.04,wide)))
    m.setColorAt(k,new T.Color(1.03,.99,.92))
    return [x,z,Math.cos(a),Math.sin(a),long/2,wide/2]
  })
  m.computeBoundingSphere()
  return {mesh:m,solid}
}
