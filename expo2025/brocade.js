import * as T from './lib/three.module.min.js'
import {V,axis,brushed,parts,sheet,meshBatch,attach} from './join.js'
import {texture,releaseTexture} from './data.js'
import {incandescent} from './fixtures.js'
import {thicket} from './thicket.js'

const dark=0x1e2028,steel=0x828181,red=0x942437,half=Math.PI/2
const saturate=v=>Math.min(1,Math.max(0,v))
const grade=(x,z)=>.768*saturate((22.385+.0611*x-z)/14.496)
export function brocadeGround(x,z){
  if(x< -159||x> -129||z< -341||z> -308)return
  const a=x+162.26,b=z+333.41
  const u=.87354*a-.48676*b,v=.48676*a+.87354*b
  if(u< -6.976||u>21.831||v<4.7||v>22.414+.0611*u)return
  if(v<Math.max(4.704,17.305-.814*u))return
  return grade(u,v)
}

function textile(S,tex,fold=false){
  const m=brushed(S,[1,1,1],`
    vec3 pw=localP;
    vec3 gnI=vec3(.87354*n.x-.48676*n.z,n.y,.48676*n.x+.87354*n.z);
    vec2 loom=${fold?'vec2(pw.x-.418*pw.z,pw.z+.344*pw.x)':'U'};
    vec2 ta=loom*(12./16.)/8.977;
    vec3 pigment=texture2D(tex,ta).rgb;
    float onWhite=smoothstep(.12,.736,pigment.g);
    // 近距離でだけ現れる縦横の糸と縫合部の皺。画素以下の糸は被覆率でなじませる。
    vec2 silk=loom*vec2(165.,211.);
    vec2 gridSilk=sin(6.2831853*silk)*(1.-smoothstep(vec2(.11),vec2(.494),fwidth(silk)));
    float strand=gridSilk.x*.048+gridSilk.y*.039;
    float b=loom.x/2.01366+.0035*sin(loom.y*3.56);
    float w0=max(.00003,fwidth(b));
    float slit=abs(fract(b)-.5);
    float seam=(1.-smoothstep(.0007,.00221+w0,slit))*min(1.,.00423/w0);
    float flare=smoothstep(.833,1.479,pw.y);
    base=pigment*vec3(1.016,.917,.989)*(.977+.033*sampleGrit.r+strand-.286*seam);
    base=mix(base*vec3(.873,.731,.763),base,flare);
    float gather=sin(loom.x*41.+3.*sin(loom.y*5.33))*exp(-slit*63.);
    n=normalize(n+vec3(.013,-.044,.031)*gather+vec3(.074,-.143,.071)*strand);
    gloss=.143+.085*onWhite;
  `,`
    float slope=sat(dot(n,view));
    float rimSilk=pow(1.-slope,3.);
    float axial=dot(view,normalize(vec3(.874,.12,-.487)));
    result+=atmosphere(reflect(-view,n))*(.036+.147*rimSilk+.08*pow(1.-abs(axial),5.))*(1.-power);
    result+=base*(vec3(.146,.121,.082)+.119*rimSilk)*(1.-power)*mix(1.21,.323,sat(n.y));
    // 白＋微赤の投光をベースに、青で地色を抑えて白い文様を浮かせる。
    // 周回とスパンごとの切替えを独立に制御。実演のプログラム未公開のため秒数は推定。
    float a=atan((pw.x+5.57)*.76,pw.z+3.29);
    float fi=fract(a*.1591549+.5);
    float phaseL=mod(time,58.);
    float blueCue=smoothstep(25.,31.,phaseL)*(1.-smoothstep(37.,43.,phaseL));
    float runL=pow(.5+.5*cos(6.2831853*(fi-time*.064)),9.);
    float bayL=floor(fi*28.);
    float bandL=.5+.5*sin(bayL*.659+time*1.59);
    float waveL=smoothstep(38.,44.,phaseL)*(1.-smoothstep(52.,57.,phaseL));
    float solid=smoothstep(13.,16.44,phaseL)*(1.-smoothstep(18.,24.,phaseL));
    float blueL=sat(blueCue*(.876+.192*bandL)+waveL*runL);
    vec3 sourceL=mix(vec3(1.351,1.013,1.043),vec3(1.382,.014,.045),solid);
    sourceL=mix(sourceL,vec3(.044,.217,1.489),blueL);
    float running=mix(.98,.61+.671*bandL+.947*runL,waveL);
    float spread=.416+.328*pw.y;
    float distSpot=abs(fract((pw.x+1.967)/3.118)-.5)*3.118;
    float floorL=exp(-pow(distSpot/spread,2.)-pow(abs(pw.y-2.1)/3.416,2.));
    float cove=exp(-pow(abs(pw.y-9.684)/4.68,2.));
    float soffit=1.-smoothstep(.25,.82,n.y);
    float under=exp(-abs(dot(n,vec3(.87354,0.,-.48676)))*1.206);
    float rimArc=pow(abs(2.*fract(fi*28.)-1.),6.);
    float influence=(.06+.816*floorL+.316*runL+.221*under)*(.464+.653*soffit)+.161*cove;
    float angleL=smoothstep(.1,.926,pw.y)*(.963-.157*rimArc);
    vec3 lit=(base*base*.407+base*.593)*(sourceL*influence*running*angleL);
    lit+=vec3(.263,.325,.577)*blueL*onWhite*influence;
    vec3 tulle=vec3(.685,.468,.352)*pow(.5+.5*cos(a*18.),12.)*exp(-abs(length((pw.xz-vec2(-5.62,-3.18))*vec2(.814,1.153))-10.26)*.48)*cove;
    float ribDepth=1.-.552*sat(abs(gnI.x)*1.26)*(.98-.866*smoothstep(4.6,10.86,pw.y));
    result*=mix(.656+.344*ribDepth,.476-.18*blueL,power);
    result+=power*ribDepth*(lit+tulle)*${fold?'.431':'.767'};
  `,10)
  m.uniforms.tex.value=tex
  return m
}
// 補間曲面の共通辺を同じ式で描く。谷を越えて法線を平均しない。
export function surface(S,mat,data=S.fabric,order=5,name='西陣織　曲面ごとの張力と袖の折り返し'){
  const [xyz,nrm,index,uvs]=data
  const xyzOut=[],idx=[],uvOut=[]
  const pt=(v,i)=>V(v[3*i]*.001,v[i*3+1]*.001,v[i*3+2]*.001)
  const vs=Array.from({length:xyz.length/3},(_,k)=>pt(xyz,k))
  const ns=vs.map((_,k)=>pt(nrm,k).normalize())
  const point=V()
  for(let q=0;q<index.length;q+=4){
    const an=index[q],bn=index[q+1],cn=index[q+2],code=index[q+3]
    const A=vs[an],B=vs[bn],C=vs[cn]
    const dir=(a,b,s)=>{
      const n=ns[a],p=vs[a],l=vs[b],o=V().subVectors(l,p)
      const smooth=s===0?0:s===1?.051:.931
      return p.clone().addScaledVector(o,1/3).addScaledVector(n,-smooth*n.dot(o)/3)
    }
    const ab=dir(an,bn,code&3),ba=dir(bn,an,code&3),bc=dir(bn,cn,(code>>2)&3),cb=dir(cn,bn,(code>>2)&3),ca=dir(cn,an,(code>>4)&3),ac=dir(an,cn,(code>>4)&3)
    const mid=V().add(ab).add(ba).add(bc).add(cb).add(ca).add(ac).multiplyScalar(.25).addScaledVector(A,-1/6).addScaledVector(B,-1/6).addScaledVector(C,-1/6)
    const base=q*1.5
    for(let j=0;j<=order;j++){
      const width=order+1-j
      for(let i=0;i<width;i++){
        const t=i/order,v=j/order,u=1.-t-v
        point.copy(A).multiplyScalar(u*u*u).addScaledVector(B,t*t*t).addScaledVector(C,v*v*v)
          .addScaledVector(ab,3*u*u*t).addScaledVector(ba,3*u*t*t)
          .addScaledVector(bc,3*t*t*v).addScaledVector(cb,3*v*v*t)
          .addScaledVector(ca,3*v*v*u).addScaledVector(ac,3*u*u*v)
          .addScaledVector(mid,6*u*t*v)
        const id=xyzOut.length/3
        xyzOut.push(point.x,point.y,point.z)
        if(uvs.length)for(let h=0;h<2;h++)uvOut.push((uvs[base+h]*u+uvs[base+2+h]*t+uvs[base+4+h]*v)*.001)
        if(j>0){
          const k=id-width-1
          idx.push(k,k+1,id)
          if(i!==0)idx.push(id-1,k,id)
        }
      }
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyzOut,3))
  if(uvOut.length)geom.setAttribute('uv',new T.Float32BufferAttribute(uvOut,2))
  geom.setIndex(idx)
  geom.computeVertexNormals()
  // 共有頂点上の滑らかな曲面のみ補間。折り返しの鋭い稜線は残す。
  const keys=new Map(),normal=geom.attributes.normal
  const du=V()
  for(let i=0;i<normal.count;i++){
    const key=[0,1,2].map(j=>Math.round(xyzOut[i*3+j]*500)).join(',')
    if(!keys.has(key))keys.set(key,[])
    keys.get(key).push(i)
  }
  for(const neighbors of keys.values()){
    if(neighbors.length<2)continue
    const group=neighbors.map(i=>V().fromBufferAttribute(normal,i))
    for(let j=0;j<neighbors.length;j++){
      du.copy(group[j])
      for(let k=0;k<neighbors.length;k++)if(k!==j&&group[k].dot(group[j])>.678)du.add(group[k])
      du.normalize();normal.setXYZ(neighbors[j],du.x,du.y,du.z)
    }
  }
  return attach(S,name,geom,mat)
}

function cover(S,block){
  const {metal,box,pipe,lens,beam}=S
  // 外側のひだの谷と内側の支持環。それぞれ異なる長さの照明列。
  const spokes=[
    [[2.98,3.57,14.84],[16.02,3.17,4.71]],
    [[6.80,3.58,18.57],[17.31,3.17,6.08]],
    [[11.07,3.61,21.54],[18.80,3.18,7.13]],
    [[15.89,3.55,23.55],[20.47,3.17,7.83]],
    [[21.18,3.61,24.43],[22.39,3.14,8.17]]
  ]
  const neon=meshBatch(S,incandescent(S.light,[1.,.826,.665],3.93,1.108))
  const lamp=(a,b)=>{
    const p=(v,dy=0)=>V(...a).lerp(V(...b),v).add(V(0,dy,0))
    metal.bar(p(0,-.054),p(1,-.054),.129,0x382729,.143)
    for(let j=0;j<5;j++){
      const t=.077+j*.185
      for(let d of [-.032,.032]){
        const f=v=>p(v,-.102).add(V(d,0,0))
        metal.bar(f(t-.056),f(t+.056),.061,0x726562)
        neon.bar(f(t-.051).add(V(0,-.037,0)),f(t+.051).add(V(0,-.037,0)),.029,0xf7e6c6)
      }
      const v=p(t,-.18)
      beam(v.x,v.y,v.z,1.193,[3.903,3.01,2.481],6.23,.984,[0,-1,0],.335)
    }
    for(let t of [.0,.29,.576,.822])metal.bar(p(t,-.132),p(t+.014,-.132),.14,dark,.089)
  }
  for(const [a,b]of spokes)lamp(a,b)
  neon.add()
  for(const [x,z,h]of [[6.225,15.445,3.998],[10.10,18.209,3.93],[14.345,20.195,3.93],[18.878,21.368,3.86],[22.181,.94,3.04]]){
    const floor=grade(x,z)
    pipe(x,floor+.098,z,.387,.197,.387,dark)
    for(let a of [floor+.233,h-.448,h-.36])pipe(x,a,z,.359,.042,.357,railTrim)
    block(x,z,x,z,.363)
  }
}
const railTrim=0x615050
function carpet(S,block){
  const {box,metal,beam,pipe}=S
  const floor=brushed(S,[.397,.569,.742],`
    vec2 g=vec2(localP.x,localP.z-.0611*localP.x)/.309;
    vec2 width=max(vec2(.0003),fwidth(g));
    vec2 d=abs(fract(g)-.5);
    vec2 edge=(1.-smoothstep(vec2(.001),vec2(.011)+.71*width,d))*min(vec2(1.),.012/width);
    base=mix(base,vec3(.902,.921,.938),max(edge.x,edge.y)*.789);
    base*=.79+.2*sampleGrit.r;
    gloss=.112;
  `)
  const line=(x,z)=>[x,grade(x,z)+.013,z]
  sheet(S,[line(-6.962,21.955),line(9.612,8.848),line(16.554,3.851),line(21.831,3.851),line(21.831,23.709)],floor,.108,'藍の舗装とスロープ')
  for(const s of [[21.874,3.851,21.874,23.779],[-6.813,22.029,9.537,8.73],[9.537,8.73,14.522,4.819]]){
    const [x,z,u,v]=s,a=V(...line(x,z)),b=V(...line(u,v))
    metal.bar(a,b,.084,steel)
    block(x,z,u,v,.157)
  }
  const J=axis(S,-6.971,22.055,5.534,12.05)
  const letters=incandescent(S.light,[ .173,.521,1.],3.28,.641)
  const stone=S.light.material(5,null,[.771,.758,.739])
  const h=.634
  const p=(u,y,v=0)=>J.p(u,y,v).toArray()
  sheet(S,[p(.014,h),p(14.617,h),p(14.617,h,-2.981),[-6.986,h,16.668]],stone,h+.018,'地覆と館名サイン')
  sheet(S,[[-6.971,h,22.051],[-19.71,h,21.853],[-19.41,h,17.458],[-6.985,h,16.536]],stone,.646)
  J.print('飯田グループホールディングス×大阪公立大学',4.093,.335,.059,6.715,.237,.054,letters)
  J.print('Iida Group Holdings × Osaka Metropolitan University',4.129,.164,.053,6.671,.133,.038,letters)
  J.metal(4.09,.319,.031,6.68,.024,.051,steel)
  J.beam(4.117,.357,.483,5.76,[.031,.144,3.527],4.261,.687,[0,-.563,.714])
  block(-19.614,21.914,-6.973,22.076,.268)
  const cas=meshBatch(S,incandescent(S.light,[1.,.558,.591],2.237,.364))
  for(let i=0;i<5;i++){
    const x=1.69+2.762*i,v=-.812
    J.box(x,h+.046,v,.336,.092,.237,dark)
    J.metal(x,h+.131,v,.294,.041,.163,0x54545e)
    J.box(x,h+.232,v,.361,.196,.242,0x292628,0,1.034)
    J.put(cas,x,h+.321,v-.064,.317,.033,.147,0xfac7bf,0,-.622)
    J.beam(x,h+.377,v-.131,.242,[.664,.306,.322],6.331,.716,[0,.694,-.719])
  }
  cas.add()
  const tufts=thicket(S,'庇脇の植込み',402)
  for(let j=0;j<61;j++){
    const t=13.17*j/61
    const d=18.971+.574*Math.sin(t*1.712)
    const x=-19.543+t*.92
    if(j%2===1)tufts.cluster(x,h,d+.594,.294,.626+.227*Math.sin(4.637*t),[0x594229,0x5c2c24,0x3a5629,0x734838,0x36251e,0x6e5a2a],14)
    tufts.cluster(x,h,d+1.131,.197,.318+.126*Math.sin(3.51*t),[0x4c5527,0x785241,0x8c5935,0x473729],7)
    if(j%6===3){
      const v=21.115
      pipe(x,.702,v,.269,.146,.269,dark)
      pipe(x,.891,v,.092,.334,.092,deepShade)
      pipe(x,1.116,v,.387,.34,.387,dark,0,.817)
      metal(x,1.227,v-.182,.338,.047,.348,steel,0,.82)
      S.beam(x,1.381,v-.358,.321,[1.117,.316,.367],9.446,1.299,[0,.728,-.672])
    }
  }
  tufts.end()
  for(const [x,z,v]of [[-6.937,22.033,11.2],[21.759,23.748,14.86]]){
    const f=t=>V(x,grade(x,z-t)+.059,z-t)
    if(x>0){
      metal.bar(f(0),f(v),.067,railTrim)
      for(let i=0;i<9;i++){
        const q=i*v/8
        pipe.bar(f(q),f(q).add(V(0,.838,0)),.043,steel)
      }
      for(let d of [.623,.842])pipe.bar(f(0).add(V(0,d,0)),f(v).add(V(0,d,0)),.045,0xccccce)
    }
  }
}
const deepShade=0x3a3a3e
// 清水建設の竣工写真と5月の来場記で確認できる、左右の赤い戸と花柄の前室。
// 既設の建具の二つの中心と床高を維持。奥行き・見付け・開き角度は近似。
// 旧外皮が前室へ張り出していた範囲に見切りを作る。外周に残る三角形の法線と織り目を補間する。
function reveal(g){
  const attrs=Object.entries(g.attributes),a=attrs.map(([,b])=>Array.from(b.array)),out=[]
  const index=g.index.array,vs=a[attrs.findIndex(([k])=>k==='position')]
  const len=Math.hypot(9.42,7.45),c=9.42/len,s=7.45/len
  const x=i=>c*(vs[3*i]-9.32)-s*(vs[3*i+2]-8.62)-.45*len
  const y=i=>vs[3*i+1]
  const z=i=>-s*(vs[3*i]-9.32)-c*(vs[3*i+2]-8.62)
  const planes=[i=>z(i)+.85,i=>3.47-z(i),i=>4.20-y(i),i=>5.32-x(i),i=>5.32+x(i),i=>y(i)-.66]
  function add(i,j,t){
    const k=vs.length/3
    for(let m=0;m<a.length;m++){
      const r=a[m],n=attrs[m][1].itemSize
      for(let b=0;b<n;b++)r.push(r[n*i+b]+(r[n*j+b]-r[n*i+b])*t)
    }
    return k
  }
  for(let j=0;j<index.length;j+=3){
    const A=index[j],B=index[j+1],C=index[j+2]
    if(planes.some(f=>f(A)<=0&&f(B)<=0&&f(C)<=0)){out.push(A,B,C);continue}
    let inside=[A,B,C]
    for(const f of planes){
      if(!inside.length)break
      const keep=[],rest=[]
      let v=inside[inside.length-1],d=f(v)
      for(const w of inside){
        const e=f(w)
        if(d*e<0){const k=add(v,w,d/(d-e));keep.push(k);rest.push(k)}
        if(e<=0)keep.push(w)
        if(e>=0)rest.push(w)
        v=w;d=e
      }
      for(let m=2;m<keep.length;m++)out.push(keep[0],keep[m-1],keep[m])
      inside=rest
    }
  }
  g.setIndex(out)
  for(let i=0;i<attrs.length;i++){const [k,b]=attrs[i];g.setAttribute(k,new T.Float32BufferAttribute(a[i],b.itemSize))}
  if(g.attributes.normal)g.normalizeNormals();else g.computeVertexNormals()
}
function blossom(S,wall,mat,h){
  const c=wall.len*.45,span=wall.len*.2,r=5.24,d=2.66
  const p=(x,y,z)=>wall.p(c+x,h+y,-z)
  const xyz=[],st=[],idx=[]
  function vertex(x,y,z,u=x,v=y){
    const k=xyz.length/3
    xyz.push(...p(x,y,z).toArray());st.push((u+5.23)/10.16,(v+1.817)/10.16)
    return k
  }
  function strip(n,at){
    for(let i=0;i<=n;i++){
      const j=xyz.length/3
      at(i/n)
      if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  // 庇から半円形の奥壁まで見える内張り。二つの曲面で目地を連続させる。
  const q=(a,z)=>{
    const t=z/d
    return [(r-.85*t)*Math.cos(a),(.08*t+3.18)*Math.sin(a),z]
  }
  for(let i=0;i<8;i++)strip(72,t=>{
    const a=t*Math.PI
    for(let j of [i,i+1]){
      const z=j*d/8
      vertex(...q(a,z),4.33*(Math.PI/2-a),z)
    }
  })
  strip(72,t=>{
    const [x,y]=q(Math.PI*t,0)
    vertex(x,y,0);vertex(x,4.35,0)
  })
  for(const [x,x2] of [[-c,-r],[r,wall.len-c]]){
    strip(1,t=>{for(const u of [x,x2])vertex(u,4.35*t,0)})
  }
  for(let i=0;i<72;i++)S.metal.bar(p(...q(Math.PI*i/72,-.011)),p(...q(Math.PI*(i+1)/72,-.011)),.028,0x612636)
  // 奥の小アーチと五つの床付けスポット。確認できた位置だけを灯す。
  const R=1.726,H=2.16,E=span-.65,A=span+.65
  for(const side of [-1,1]){
    const cap=x=>3.26*Math.sqrt(Math.max(0,1-(x/(r-.85))**2))
    for(const [u,v,low] of [[0,R,null],[R,E,0],[E,A,2.16],[A,r-.85,0]]){
      strip(42,t=>{
        const x=u+(v-u)*t,edge=low??H*Math.sqrt(Math.max(0,1-(x/R)**2))
        vertex(side*x,edge,d);vertex(side*x,cap(x),d)
      })
    }
    for(const x of [E,A])wall.box(c+side*x,h+1.09,-3.01,.057,2.18,.73,0xb62527)
    wall.box(c+side*span,h+2.188,-3.01,1.35,.075,.73,0xa12125)
  }
  for(let i=0;i<6;i++)strip(48,t=>{
    const a=t*Math.PI
    for(let j of [i,i+1]){
      const l=j*Math.PI/12,k=Math.cos(l),x=R*Math.cos(a),y=H*Math.sin(a)
      vertex(x*k,y*k,d+.655*Math.sin(l),x*(1-.93*j/6),y*(1-.93*j/6))
    }
  })
  const lining=brushed(S,[1,1,1],`
    vec3 blossomColor=texture2D(tex,U).rgb;
    vec2 localGate=localP.xz-vec2(9.32,8.62);
    float archU=dot(localGate,vec2(.7844,-.6204))-5.403;
    float archV=dot(localGate,vec2(-.6204,-.7844));
    float lampX=clamp(floor(archU/.638+.5),-2.,2.)*.638;
    float lampY=max(P.y-.779,0.);
    float cones=exp(-pow(abs(archU-lampX)/(.075+lampY*.51),2.)-1.4*lampY)*smoothstep(2.62,3.01,archV);
    float wash=.28+.41*exp(-.12*archU*archU-.34*(lampY-1.47)*(lampY-1.47));
    base=blossomColor*.49;
    gloss=.105;
  `,`
    result+=blossomColor*(vec3(.9,.72,.67)*wash+vec3(1.2,.88,.57)*cones);
  `,10)
  lining.uniforms.tex=mat.uniforms.tex
  lining.side=T.DoubleSide
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  geo.setIndex(idx);attach(S,'西陣織の前室と花柄の奥壁',geo,lining)
  for(let j=-2;j<=2;j++){
    const x=j*.638,z=d+.655*Math.sqrt(1-(x/R)**2)-.153
    wall.pipe(c+x,h+.022,-z,.109,.044,.109,0x49353a)
    wall.lens(c+x,h+.046,-z,.077,.005,.077,0xffddbb)
  }
  for(const side of [-1,1]){
    for(const i of [-1,1]){
      const x=side*span+i*.615
      // 両開きの状態。取っ手も開いた戸の面に合わせる。
      wall.box(c+x,h+1.076,-d+.334,.051,2.134,.634,0xc72627)
      for(const z of [.08,.565])wall.metal(c+x,h+1.07,-d+z,.057,2.116,.008,0x8b1922)
      for(const y of [.85,1.29])wall.metal(c+x-i*.063,h+y,-d+.556,.099,.021,.021,0xc19b80)
      S.pipe.bar(p(x-i*.114,.81,d-.556),p(x-i*.114,1.33,d-.556),.025,0xd8b697)
    }
    for(const i of [-1,0,1]){
      const x=side*(2.54+i*.14),y=2.44,z=1.39
      S.pipe.bar(p(x,y+.067,z-.082),p(x,y-.055,z+.082),.087,0x261d23)
      wall.lens(c+x,h+y-.056,-z-.083,.051,.014,.042,0xffe9cc)
    }
    S.metal.bar(p(side*2.23,2.55,1.39),p(side*2.8,2.55,1.39),.044,0x341a23)
  }
}
function gateway(S,block,mat){
  const {metal,box,pipe,beam,lens}=S
  const wall=axis(S,9.32,8.62,18.74,1.17)
  const h=.779
  wall.box(wall.len*.5,h-.049,-1.76,wall.len,.135,4.32,0x746e80)
  blossom(S,wall,mat,h)
  // 近景の読込まで奥を塞ぎ、館を離れたら元の不透明な板に戻す。
  wall.box(wall.len*.5,1.656,-3.481,wall.len,2.856,.088,dark)
  block(9.321,8.619,18.741,1.17,.228)
  // 並び列の両端は通り抜けられる。
  for(let j=0;j<4;j++){
    const x=2.28+1.389*j,z=20.813-1.691*j
    const coord=t=>[x+7.218*t,z+3.71*t]
    const at=(t,d)=>{const [x,z]=coord(t);return V(x,grade(x,z)+d+.012,z)}
    for(let i=0;i<=4;i++){
      const p=at(i/4,0)
      pipe(p.x,p.y+.018,p.z,.258,.042,.258,0xcacace)
      pipe(p.x,p.y+.487,p.z,.039,.953,.039,0xebeae9)
      pipe(p.x,p.y+.937,p.z,.064,.084,.064,0xe9ebee)
      if(!i)continue
      const point=t=>at((i-1+t)/4,.935-.253*t*(4-4*t))
      for(let k=0;k<9;k++)pipe.bar(point(k/9),point((k+1)/9),.015,0xf4efed)
    }
    block(...coord(0),...coord(1),.129)
  }
}
export async function brocade(S,block){
  // W04の入口の衝突・床・曲面は常設。両方の織物に使う原寸画像は近景の表示前に転送する。
  const mat=textile(S,null),fan=textile(S,null,true)
  S.prepareCloth=async(signal,upload)=>{
    if(mat.uniforms.tex.value)return
    const tex=await texture('brocade',true,signal,upload)
    mat.uniforms.tex.value=fan.uniforms.tex.value=tex
  }
  S.releaseCloth=()=>{
    S.g.visible=false
    mat.uniforms.tex.value=fan.uniforms.tex.value=null
    releaseTexture('brocade')
  }
  const liner=brushed(S,[.51,.076,.123],'','result+=power*vec3(.177,.019,.033);')
  const shell=brushed(S,[.243,.216,.218],`
    vec3 him=localP;
    if(him.y>8.23)base=vec3(.709,.719,.741)*(.823+.17*sampleGrit.b);
    else if(him.y<1.92&&him.z>12.)base=vec3(.601,.584,.561);
    else if(him.y>2.68&&him.z>4.415)base=vec3(.294,.073,.097);
  `)
  parts(S,{shell,fan,liner})
  const textileWall=surface(S,mat)
  reveal(textileWall.geometry)
  for(const m of S.g.children)if(m.name==='W04　shell'||m.name==='W04　liner')reveal(m.geometry)
  carpet(S,block);gateway(S,block,mat);cover(S,block)
}
