import * as T from './lib/three.module.min.js'
import {V,axis,brushed,parts,sheet,meshBatch,attach} from './join.js'
import {texture,releaseTexture} from './data.js'
import {incandescent} from './fixtures.js'
import {thicket} from './thicket.js'
import {iidaSurface,iidaBase} from './ext-c-iida.js'
import {grade,edge,slope,top,ramp,rampRise,rampLeft,rampRight,onRamp,FOOT,HEAD,curbLow,ropes,crate} from './ext-c-iida-front.js'

const dark=0x1e2028,steel=0x828181,red=0x942437,half=Math.PI/2
export function brocadeGround(x,z){
  if(x< -159||x> -128||z< -341||z> -308)return
  const a=x+162.26,b=z+333.41
  const u=.87354*a-.48676*b,v=.48676*a+.87354*b
  if(onRamp(u,v))return rampRise(v)
  if(u< -6.976||u>rampRight(Math.max(v,HEAD))||v<4.7||v>edge(u))return
  if(v<Math.max(4.704,17.305-.814*u))return
  return grade(u,v)
}

function textile(S,tex,fold=false){
  const m=brushed(S,[1,1,1],`
    vec3 pw=localP;
    vec3 gnI=vec3(.87354*n.x-.48676*n.z,n.y,.48676*n.x+.87354*n.z);
    vec2 loom=${fold?'vec2(pw.x-.418*pw.z,pw.z+.344*pw.x)':'U'};
    vec2 ta=loom/vec2(11.97,6.9);// 柄1枚の大きさ（m）。縦は来場者の写真から、横は布の幅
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
    // 花の淡い色は、来場者の写真と360度実写の両方で、黄みでなく桃色に寄る（青:緑 1.1〜1.2）。
    pigment.b*=mix(1.,1.22,smoothstep(.03,.34,pigment.g));
    base=pigment*vec3(.960,.800,.760)*(.977+.033*sampleGrit.r+strand-.286*seam);
    base=mix(base*vec3(.873,.731,.763),base,flare);
    float gather=sin(loom.x*41.+3.*sin(loom.y*5.33))*exp(-slit*63.);
    n=normalize(n+vec3(.013,-.044,.031)*gather+vec3(.074,-.143,.071)*strand);
    gloss=.143+.085*onWhite;
  `,`
    float slope=sat(dot(n,view));
    float rimSilk=pow(1.-slope,3.);
    float axial=dot(view,normalize(vec3(.874,.12,-.487)));
    result+=atmosphere(reflect(-view,n))*(.036+.147*rimSilk+.08*pow(1.-abs(axial),5.))*(1.-power)*smoothstep(-.35,.25,reflect(-view,n).y);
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
    float ribDepth=1.-.42*sat(abs(gnI.x)*1.26)*(.98-.866*smoothstep(4.6,10.86,pw.y));
    float foldDay=smoothstep(-.62,.42,n.y);
    result*=mix((.656+.344*ribDepth)*mix(.44,.84,foldDay),.476-.18*blueL,power);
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
  // 庇の柱。360度実写525・527・528の交点では、手前の列には無く、館の口の前に並ぶ（前後の誤差は約1m）。
  for(const [x,z,h]of [[12.98,6.88,3.35],[14.96,6.97,3.32],[18.97,8.18,3.30],[18.38,8.3,3.30],[22.181,.94,3.04]]){
    const floor=grade(x,z)
    pipe(x,(floor+h)/2,z,.24,h-floor,.24,0x24262b)
    pipe(x,floor+.098,z,.387,.197,.387,dark)
    for(let a of [floor+.233,h-.448,h-.36])pipe(x,a,z,.359,.042,.357,railTrim)
    block(x,z,x,z,.363)
  }
}
const railTrim=0x615050
function carpet(S,block,stone){
  const {box,metal,beam,pipe}=S
  const floor=brushed(S,[.360,.505,.760],`
    // 手前の縁に沿う5列の鋲。粒が画素より小さくなる距離では描かない。
    float brink=(localP.z-23.6-.1*localP.x)*.995,climb=17.95+.075*(31.5-localP.z);
    bool walkway=localP.z>7.9&&localP.x>climb&&localP.x<climb+2.1;
    float before=walkway?localP.z-31.5:brink;
    vec2 g=vec2(localP.x,localP.z-.1*localP.x)/.3;g.y=g.y*.5+.5*mod(floor(g.x),2.);
    if(before>0.){
      vec2 stud=vec2(localP.x,before-.10)/.06,atStud=fract(stud)-.5;
      if(stud.y<0.||stud.y>5.||length(atStud)>.24||fwidth(stud.x)>.6)discard;
      base=vec3(.80,.81,.82);g=vec2(.25);
    }
    vec2 width=max(vec2(.0003),fwidth(g));
    vec2 d=abs(fract(g)-.5);
    vec2 edge=(1.-smoothstep(vec2(.001),vec2(.011)+.71*width,d))*min(vec2(1.),.012/width);
    if(before<=0.)base=mix(base,vec3(.902,.921,.938),max(edge.x,edge.y)*.789);
    base*=.79+.2*sampleGrit.r;
    gloss=.112;
  `)
  // 遠くまで見せる下の床より必ず手前に描く。
  floor.polygonOffset=true;floor.polygonOffsetFactor=-4;floor.polygonOffsetUnits=-24
  const line=(x,z)=>[x,grade(x,z)+.013,z]
  sheet(S,slope.map(p=>line(...p)),floor,0,'青い床の斜面')
  sheet(S,top.map(p=>line(...p)),floor,.108,'青い床の奥')
  const rise=([u,v])=>[u,rampRise(v)+.045,v]
  for(const r of ramp)sheet(S,r.map(rise).toReversed(),floor,.12,'東側の斜路')
  const band=(a,b,w,y)=>sheet(S,[[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y,b[1]+w],[a[0],y,a[1]+w]],floor,0,'縁の鋲')
  band([-6.9,edge(-6.9)+.02],[17.8,edge(17.8)+.02],.5,.019)
  band([rampLeft(FOOT)+.06,FOOT+.02],[rampRight(FOOT)-.06,FOOT+.02],.5,.019)
  // 斜路の両脇、黒い箱、鎖の柵、植え床の縁は通れない。
  block(rampRight(FOOT)+.07,FOOT,rampRight(HEAD)+.07,HEAD,.157)
  block(rampLeft(FOOT)-.06,FOOT,rampLeft(13.5)-.06,13.5,.12)
  const inner=([x,z])=>[.8735437*(x+162.26)-.4867457*(z+333.41),.4867457*(x+162.26)+.8735437*(z+333.41)]
  block(...inner(crate[0]),...inner(crate[1]),.65)
  block(...curbLow[0],...curbLow[1],.16)
  for(const run of ropes)for(let i=1;i<run.length;i++)block(...inner(run[i-1]),...inner(run[i]),.12)
  for(const s of [[22.2,3.851,22.0,8.2],[-6.813,22.6,9.537,8.73],[9.537,8.73,14.522,4.819]]){
    const [x,z,u,v]=s,a=V(...line(x,z)),b=V(...line(u,v))
    metal.bar(a,b,.084,steel)
    block(x,z,u,v,.157)
  }
  const J=axis(S,-6.971,22.7,5.534,12.3)
  const letters=incandescent(S.light,[ .173,.521,1.],3.28,.641)
  const h=.84
  const p=(u,y,v=0)=>J.p(u,y,v).toArray()
  // 館名の壁は、手前の低い縁から1.5mかけて高さ0.84mまで斜めに立ち上がり、そこから上端は水平（実写527に点を重ねて読んだ）。
  sheet(S,[p(1.2,h),[-7,h,21.05],[-6.986,h,16.668],p(14.617,h,-2.981),p(14.617,h)],stone,h+.018,'地覆と館名サイン')
  sheet(S,[p(-.3,.12),p(-.3,.12,-.18),p(1.2,h,-.18),p(1.2,h)],stone,h+.018,'館名の壁の斜めの端')
  sheet(S,[[-6.985,h,21.05],[-35.4,h,20.8],[-35.4,h,17.2],[-19.41,h,16.5],[-6.985,h,16.536]],stone,h+.012)
  J.print('飯田グループホールディングス×大阪公立大学',3.63,.68,.03,4.25,.2,.04,letters)
  J.print('Iida Group Holdings × Osaka Metropolitan University',3.27,.487,.034,3.55,.1,.024,letters)
  J.metal(3.27,.487,.008,3.72,.155,.014,0xd3d6d8)
  J.beam(3.6,.357,.483,4.3,[.031,.144,3.527],4.261,.687,[0,-.563,.714])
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
  // 上下の縁の間の斜面に、低い下草と、まばらな低木。葉の色は来場者の写真（2025年6月）と360度実写529の両方で、灰色がかった黄緑。
  let seed=9173
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  for(let j=0;j<74;j++){
    const x=-35+27.6*(j+rnd())/74,t=.12+.76*rnd(),v=22.62-1.6*t,y=.10+.68*t
    tufts.cluster(x,y,v,.24,.13+.12*rnd(),[0x47552c,0x5a6838,0x39452a,0x6b6a42],7)
    if(j%4===1)tufts.cluster(x,y,v,.40,.62+.34*rnd(),[0x5d6c37,0x76813f,0x4a5a2e,0x86894f,0x6a5a3c],20)
  }
  // 斜面に立つ大きい投光器。5.0mおきに5台（360度実写527と529の4方向で位置を確かめた）。
  for(let j=0;j<5;j++){
    const x=-29.2+5*j,v=21.9,y=.30
    pipe(x,y+.36,v,.13,.74,.13,dark)
    S.box(x,y+.77,v,.44,.1,.34,dark)
    S.box(x,y+1.02,v+.02,.70,.36,.36,0x26272b,0,.5)
    metal(x,y+1.10,v-.17,.60,.26,.03,steel,0,.5)
    S.beam(x,y+1.2,v-.3,.5,[1.35,.38,.44],9.446,1.45,[0,.728,-.672])
  }
  tufts.end()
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
    // 館名の壁、植え床の上の縁、布の裾の帯。雨だれの式を通さない淡い灰白（写真2種類で確認）。
    if(him.y<1.04&&him.z>7.&&him.x<6.)base=(abs(n.y)<.5?vec3(.845,.860,.865):vec3(.640,.655,.660))*(.95+.07*sampleGrit.r),occ=max(occ,.88);
    else if(him.y>8.23)base=vec3(.709,.719,.741)*(.823+.17*sampleGrit.b);
    else if(him.y<1.92&&him.z>12.)base=vec3(.601,.584,.561);
    else if(him.y>2.68&&him.z>4.415)base=vec3(.294,.073,.097);
    else if(him.z< -14.)base=vec3(.50,.52,.54);
  `)
  iidaBase(T,S,attach,shell)
  parts(S,{shell,fan,liner})
  const textileWall=iidaSurface(T,S,mat,attach)
  reveal(textileWall.geometry)
  for(const m of S.g.children)if(m.name==='W04　shell'||m.name==='W04　liner')reveal(m.geometry)
  carpet(S,block,shell);gateway(S,block,mat);cover(S,block)
}
