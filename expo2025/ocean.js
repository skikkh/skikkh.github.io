import * as T from './lib/three.module.min.js'
import {baselines,profiles,worldOcean,oceanCoords,seaColour} from './inlet.js'
import {V,axis,brushed,sheet,attach,meshBatch,panes,studs} from './join.js'
import {ornament} from './ornament.js'
import {incandescent} from './fixtures.js'
import {air} from './light.js'

const half=Math.PI/2,tau=2*Math.PI,cos=Math.cos,sin=Math.sin
const steel=0xa3a6a5,charcoal=0x464b4f,iron=0x343c45,white=0xececeb
const saturate=v=>Math.min(1,Math.max(0,v))
function pathZ(x){return -23.073+(x-25.814)*.4238}
function exitZ(x){return -15.283-(x+26.76)*.5227}
const bridge=(x,z)=>.087+.126*saturate((z-pathZ(x))/10.3)
const platform=(x,z)=>.087+.14*saturate((z-exitZ(x))/5.2)
export function bridgeLevel(x,z){
  if(x< -284||x> -228||z< -293||z> -199)return
  const [u,v]=oceanCoords(x,z)
  if(u>=25.812&&u<=32.974&&v>=pathZ(u)&&v< -7.04)return bridge(u,v)
  if(u> -30.335&&u< -21.196&&v>=exitZ(u)&&v< -6.18){
    const x=u+27.658,z=v+.781
    if(Math.abs(x*.939476+z*.342615)<3.139)return platform(u,v)
  }
}
const crown=(D,u)=>.217+(D.top-.217)*Math.max(0,1.-.552*Math.abs(u/D.w)-.448*(u/D.w)**2)
const radiusAt=(D,y)=>Math.sqrt(Math.max(.000001,D.radius**2-(y-D.y)**2))
function aperture(D,phi){
  if(!D.w||cos(phi)<0)return .061
  let h=.217
  if(Math.abs(sin(phi)*D.r)>D.w)return .061
  for(let i=0;i<7;i++)h=crown(D,sin(phi)*radiusAt(D,h))
  return h
}
// 入口側の、骨の透ける範囲。入口の向きから測った角度の余弦と、球の中心から見た高さの正弦。
export const sector={cos:.42,top:.90}
const dome=D=>[D.x,D.y,D.z].map(v=>v.toFixed(4)).join(',')
export const clear=(D,n,e=0)=>{const l=Math.hypot(n.x,n.z)||1;return (n.x*sin(D.a)-n.z*cos(D.a))/l>sector.cos-e&&n.y<sector.top+e}
// 骨の節が膜を内から押す小さな出っ張り。節は pipes と同じ正二十面体の分割から取る。
export function bosses(D){
  const g=new T.IcosahedronGeometry(1,D.bamboo?3:4),p=g.attributes.position,all=new Map()
  const at=j=>V().fromBufferAttribute(p,j).applyAxisAngle(V(1,0,0),.55357).normalize()
  const add=v=>{const k=[v.x,v.y,v.z].map(x=>Math.round(x*2000)).join(':');if(D.radius*v.y+D.y>.55&&!clear(D,v))all.set(k,v)}
  for(let j=0;j<p.count;j+=3){const P=[at(j),at(j+1),at(j+2)];for(let i=0;i<3;i++)add(D.bamboo?P[i].clone().lerp(P[(i+1)%3],.5).normalize():P[i])}
  g.dispose();return [...all.values()]
}
export const boss={high:.13,wide:.34}
function luminous(S,small){
  const m=brushed(S,[.956,.949,.922],`
    vec3 pq=localP;
    float xq=pq.x-.842,zq=pq.z+.67;
    float distQ=length(vec2(xq,zq));
    float arcD=atan(xq,-zq)*21.;
    float vv=abs(dot(n,view));
    float raised=.025*sin(dot(pq.xz,vec2(14.148,12.1))+pq.y*.447)*exp(-.635*abs(pq.y-.196));
    float bandD=pq.x*.731+pq.z*.682;
    float stitch=abs(fract(bandD/2.406)-.5);
    float footprint=max(fwidth(bandD/2.406),.0001);
    float ridgeD=(1.-smoothstep(.0014,footprint+.004,stitch))*min(1.,.006/footprint);
    n=normalize(n+(raised+.0016*sin(pq.y*17.1))*vec3(-.875,.082,.457));
    float clothNoise=texture2D(grain,vec2(bandD,pq.y)*.218).r;
    base*=.981+.04*clothNoise-${small?'0.':'.156'}*ridgeD;
    ${small?`// 入口側だけ膜が一枚で、骨の三角が透ける。ほかは白い膜。
    vec3 domeQ=pq.x>0.?pq-vec3(${dome(profiles[0])}):pq-vec3(${dome(profiles[2])});
    float frontQ=dot(normalize(domeQ.xz+vec2(1e-5)),pq.x>0.?vec2(0.,-1.):vec2(${sin(profiles[2].a).toFixed(4)},${(-cos(profiles[2].a)).toFixed(4)}));
    float riseQ=domeQ.y/length(domeQ),clearQ=smoothstep(${(sector.cos-.012).toFixed(3)},${sector.cos},frontQ)*(1.-smoothstep(${sector.top},${sector.top+.006},riseQ))*step(.006,abs(length(domeQ)-(pq.x>0.?${profiles[0].radius.toFixed(4)}:${profiles[2].radius.toFixed(4)})-.02));
    base*=1.-.20*clearQ;
    // 裾の白い帯の上の縫い目。
    base*=1.-.13*(1.-smoothstep(.006,.014+fwidth(pq.y),abs(pq.y-.47)));`:''}
    gloss=.167;
  `,`
    float duskHalo=pow(1.-sat(abs(dot(n,view))),3.);
    float groundShade=smoothstep(.081,1.667,pq.y);
    vec3 filmSky=atmosphere(reflect(-view,n))*(.041+.14*duskHalo);
    result+=filmSky*(1.-power);
    vec3 cue=cobaltBeam(arcD);
    float interval=abs(fract(arcD/2.061+.5)-.5)*2.061;
    float vertical=exp(-pow(abs(pq.y-2.116)*.153,1.681))*(1.-.97*smoothstep(5.882,12.45,pq.y));
    float rip=.733+.267*cos(.718*arcD-time*1.221+pq.y*.581);
    float beamSpread=.678+pq.y*.488;
    float fall=exp(-pow(interval/beamSpread,2.));
    float approach=smoothstep(-6.9,6.,-zq);
    float nightFade=mix(.21,.767,approach);
    float fringe=exp(-abs(pq.y-.348)*1.412);
    float glare=(.251+.613*fall)*vertical*(.74+.51*rip)*nightFade;
    // 主ドームの水中照明。波による焦線を縁から上へ弱める。
    float dither=sin(time*2.01+1.971*arcD+sin(arcD*1.61+pq.y*4.924-time*.563));
    vec3 spillSea=cue*(.017+glare+.096*fringe*(dither+.658));
    spillSea+=vec3(.224,.248,.36)*(.048+.19*duskHalo+.118*sat(n.y));
    // 竹・紙管側は内部の透過光が主体。入口側の弧に暖色の偏りを作る。
    float cX=pq.x>0.?29.31:-27.658;
    float azq=atan(pq.x-cX,-pq.z-.61);
    float wash=.184+.424*max(.0,sin(azq*9.1+.981*sin(pq.y*.83)))+.592*groundShade;
    vec3 radianceD=vec3(1.323,.926,.54)*wash*.914+vec3(.177,.249,.394)*duskHalo;
    radianceD+=vec3(.139,.171,.297)*pow(sat(n.y),6.);
    vec3 illuminationD=${small?'radianceD':'spillSea'};
    result=mix(result,result*vec3(.237,.284,.411)+illuminationD*(1.-.137*ridgeD),power);
    result+=base*(1.-power)*(.061+.176*(1.-sat(n.y)))*(.625+.375*groundShade);
    result*=.82+.18*smoothstep(.02,.491,pq.y);
    // 昼の直射側は繊維の反射に肩を持たせ、白膜の縫い目と曲率を残す。
    float peakD=max(max(result.r,result.g),result.b);
    result/=1.+(1.-power)*.19*max(peakD-.62,0.);
  `,10)
  m.fragmentShader=seaColourHeader(m.fragmentShader)
  if(small){
    // 奥行きを書く。書かないと、仕上げの隅の陰影が膜の裏の骨組みを拾い、膜に灰色のまだらが出る。
    m.transparent=true;m.depthWrite=true;m.side=T.FrontSide
    // 膜のすぐ内側にある骨組みの影を、日の当たる外側の面に落とさない。大ドームや周りの建物の影は残す。
    if(!m.fragmentShader.includes('lightAt(P,'))throw Error('膜の影を分けられません')
    m.fragmentShader=m.fragmentShader.replaceAll('lightAt(P,','lightAt(P+n*.9,')
    m.fragmentShader=m.fragmentShader.replace('vec4(clamp(haze(result,P),0.,16.),1.)','vec4(clamp(haze(result,P),0.,16.),mix(.985-.045*clearQ,.571,power)+.150*duskHalo+.051*power)')
  }
  return m
}
function seaColourHeader(f){return f.replace('void main(){',seaColour+'\nvoid main(){')}
// 球冠の水平半径と高さを同時に固定する。入口は下端の緯度を変えて開ける。
function membrane(S,D,mat){
  const A=D.w?400:184,B=D.w?110:58,pos=[],norm=[],idx=[],uv=[],knots=D.w?bosses(D):[]
  const center=V(D.x,D.y,D.z)
  for(let j=0;j<=A;j++){
    const phi=tau*j/A-Math.PI,a=D.a+phi
    const y=aperture(D,phi)
    const start=Math.asin((y-D.y)/D.radius)
    for(let k=0;k<=B;k++){
      const elevation=start+(half-start)*(k/B)
      const n=V(sin(a)*cos(elevation),sin(elevation),-cos(a)*cos(elevation))
      const p=center.clone().addScaledVector(n,D.radius)
      const flat=D.w&&clear(D,n,.045),face=n.clone()
      if(!flat)for(const q of knots){
        const c=face.dot(q);if(c<.985)continue
        const l=D.radius*Math.sqrt(Math.max(0,2-2*c)),h=boss.high*Math.exp(-l/boss.wide)
        if(h<.0008)continue
        p.addScaledVector(face,h);n.addScaledVector(q.clone().addScaledVector(face,-c).normalize(),-h/boss.wide*Math.min(1,l/.12))
      }
      n.normalize()
      const b=pos.length/3
      pos.push(...p.toArray());norm.push(...n.toArray());uv.push(j/A,k/B)
      if(j&&k)idx.push(b-B-2,b-B-1,b-1,b-1,b-B-1,b)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  attach(S,D.bamboo?'A 竹集成材の膜':D.paper?'C 紙管の膜':'B 炭素繊維の膜',g,mat)
}
function perimeter(S,D,o){
  const count=D.w?127:204
  const angle=D.w?Math.asin(D.w/D.r):0
  const bend=(t,y,d)=>V(D.x+sin(t)*d,y,D.z-cos(t)*d)
  const opening=D.w?D.a+angle:0
  const curve=(u,v)=>{
    const ang=opening+(tau-2*angle)*u,h=.033+.193*v
    return bend(ang,h,radiusAt(D,h)+.031)
  }
  o.grid(count,1,curve,0xdfdddb)
  o.grid(count,1,(u,v)=>bend(opening+(tau-2*angle)*u,.211+v*.039,radiusAt(D,.236)+.076),0xd0d1d6)
  for(let i=0;i<count;i+=2){
    const p=curve(i/count,.624)
    S.pipe(p.x,p.y,p.z,.061,.195,.061,steel)
  }
}
function carbon(S,D,o){
  const U=V(.731,0,.682).normalize(),Z=V(-.682,0,.731).normalize(),center=V(D.x,D.y,D.z)
  for(let j=-9;j<=8;j++){
    const d=(j+.5)*2.406-D.x*.731-D.z*.682
    const l=Math.sqrt(D.radius**2-d*d)
    const ang=Math.acos((.234-D.y)/l)
    const pt=t=>{
      const a=ang*(2*t-1)
      return center.clone().addScaledVector(U,d).addScaledVector(Z,sin(a)*l).add(V(0,cos(a)*l,0))
    }
    let last=pt(0)
    const count=Math.ceil(ang*l*2/.498)
    for(let k=1;k<=count;k++){
      const p=pt(k/count)
      S.pipe.bar(last,p,.019,0xcecfd1)
      if(k%2===1){
        const n=p.clone().sub(center).normalize()
        S.metal.bar(p.clone().addScaledVector(n,-.011),p.clone().addScaledVector(n,.04),.044,0xb9bfc8)
      }
      last=p
    }
    // CFRPのΦ100の二層グリッド。被覆の下に沿わせ、縁の隙間からだけ見える。
    for(const t of [0,1]){
      const a=pt(t),b=pt(t?1-1/count:1/count)
      a.lerp(center,.006);b.lerp(center,.006)
      S.pipe.bar(a,b,.1,charcoal)
    }
  }
}
// 連絡部の膜の半径。中ほどで約4.85m。
export const saddle=v=>6.1-1.25*Math.sin(Math.PI*v)**2
function tunnel(S,D,o,cloth){
  const sg=D.x>0?1:-1,center=profiles[1]
  const end=center.x+sg*17.76,start=D.x-sg*5.071
  const surface=(u,v)=>{
    const theta=.056+(Math.PI-.112)*u,x=start+(end-start)*v
    const s=.5+.5*cos(tau*(v-.487))
    const rad=5.15-1.413*s+.714*v
    return [x,.063+rad*sin(theta),-.67+rad*cos(theta)]
  }
  o.grid(44,31,surface,0xddcbb2)
  // 外の白い膜。両端が広がって2つのドームへなだらかにつながる鞍の形。
  const sag=(u,v)=>{const theta=.02+(Math.PI-.04)*u,x=start+(end-start)*v,rad=saddle(v);return V(x,.08+rad*sin(theta),-.67+rad*cos(theta)*1.02)}
  const P=[],J=[],A=48,B=24
  for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){P.push(...sag(i/A,j/B).toArray());if(i&&j){const b=j*(A+1)+i,q=[b-A-2,b-A-1,b-1,b-1,b-A-1,b];J.push(...(sg>0?q:q.toReversed()))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(J);attach(S,'連絡部の外の白い膜',g,cloth)
  // 小さいドームの側に二重の縫い目、大きいドームの側に一重の縫い目。
  for(const v of [.40,.435,.80])for(let k=0;k<40;k++)S.pipe.bar(sag(k/40,v).add(V(0,.01,0)),sag((k+1)/40,v).add(V(0,.01,0)),.05,0xf4f4f1)
  for(let i=1;i<=7;i++){
    const t=i/8
    for(let k=0;k<32;k++)S.pipe.bar(V(...surface(k/32,t)),V(...surface((k+1)/32,t)),.023,steel)
  }
}

function pipes(S,D,cloth){
  // 正二十面体を細分化し、各頂点を球面上へ。Aは各辺の中点を結ぶ籠目、Cは内外二層。
  const g=new T.IcosahedronGeometry(1,D.bamboo?3:4),p=g.attributes.position
  const center=V(D.x,D.y,D.z),cache=new Set(),nodes=new Set()
  const id=v=>[v.x,v.y,v.z].map(x=>Math.round(x*10000)).join(':')
  const color=D.bamboo?0xb18755:0xbb935d
  const node=meshBatch(S,S.solid,new T.SphereGeometry(.5,11,7))
  const inside=(p,margin=.0)=>{
    const x=p.x-D.x,z=p.z-D.z
    const u=x*cos(D.a)+z*sin(D.a),v=x*sin(D.a)-z*cos(D.a)
    if(v>4.9&&Math.abs(u)<D.w+.1&&p.y<crown(D,u)+.074+margin)return false
    if(Math.hypot(p.x-.842,p.z+.67)<radiusAt(profiles[1],p.y)+margin)return false
    return p.y>.183+margin
  }
  function pin(a,r){
    const tag=id(a)
    if(nodes.has(tag)||!inside(a,.06))return
    nodes.add(tag)
    node(a.x,a.y,a.z,r,r,r,D.bamboo?0x966632:0xd2aa69)
  }
  function bar(a,b,r,paint,curve=true){
    const ta=id(a),tb=id(b),tag=ta<tb?ta+' '+tb:tb+' '+ta
    if(cache.has(tag))return
    cache.add(tag)
    let u=a
    const l=curve?4:1
    for(let k=1;k<=l;k++){
      const t=k/l
      const v=a.clone().lerp(b,t)
      if(curve)v.sub(center).setLength(a.distanceTo(center)).add(center)
      if(!inside(u)&&!inside(v)){u=v;continue}
      const a1=u.clone(),b1=v.clone()
      if(!inside(a1)||!inside(b1)){
        const flip=!inside(a1)
        let lo=0,hi=1
        for(let k=0;k<7;k++){
          const f=(lo+hi)*.5
          if(inside(u.clone().lerp(v,f))===flip)hi=f;else lo=f
        }
        if(flip)a1.lerp(v,hi)
        else b1.lerp(u,1.-lo)
      }
      if(a1.distanceToSquared(b1)>.000144){
        if(D.bamboo)S.box.bar(a1,b1,r,paint,r*.587)
        else S.disk.bar(a1,b1,r,paint)
      }
      u=v
    }
  }
  // 透ける範囲で膜の表に見える、骨の白い筋。膜と同じ材質の薄い帯で、球面に沿わせる。
  const band=[],mesh=[],lines=new Set()
  function strip(a,b){
    const tag=[id(a),id(b)].sort().join(' ');if(lines.has(tag))return;lines.add(tag)
    const side=a.clone().sub(center).cross(b.clone().sub(center)).normalize().multiplyScalar(.042),N=6;let last=-1
    for(let k=0;k<=N;k++){
      const v=a.clone().lerp(b,k/N).sub(center).setLength(D.radius+.02).add(center)
      if(!inside(v)){last=-1;continue}
      const t=band.length/3;band.push(...v.clone().add(side).toArray(),...v.clone().sub(side).toArray())
      if(last>=0)mesh.push(last,last+1,t,t,last+1,t+1)
      last=t
    }
  }
  const pt=(j,r)=>V().fromBufferAttribute(p,j).applyAxisAngle(V(1,0,0),.55357).multiplyScalar(D.radius-r).add(center)
  for(let j=0;j<p.count;j+=3){
    const P=[pt(j,.147),pt(j+1,.147),pt(j+2,.147)]
    if(Math.max(...P.map(p=>p.y))<.16)continue
    const inner=P.map((v,i)=>v.clone().lerp(P[(i+1)%3],.5).sub(center).setLength(D.radius-.179).add(center))
    if(D.bamboo){
      for(let k=0;k<3;k++){
        const a=inner[k],b=inner[(k+1)%3]
        const mid=v=>v.clone().sub(center).setLength(D.radius-.409).add(center)
        bar(a,b,.159,color);bar(mid(a),mid(b),.141,0xae8356)
        bar(a,mid(a),.114,0x946c40,false)
        pin(a,.152)
      }
    }else{
      const core=P[0].clone().add(P[1]).add(P[2]).multiplyScalar(1/3).sub(center).setLength(D.radius-.937).add(center)
      pin(core,.30)
      for(let k=0;k<3;k++){
        const a=P[k],b=P[(k+1)%3]
        pin(a,.30)
        bar(a,b,.1378,color,false)
        bar(a,core,.1143,0xbe9e74,false)
        const c=inner[k].clone().sub(center).setLength(D.radius-.708).add(center)
        bar(c,core,.1143,0xc9aa73,false)
        pin(c,.288)
      }
    }
    // 膜の内側に見える白い骨。竹のドームは籠目、紙管のドームは三角。
    const skin=(D.bamboo?inner:P).map(v=>v.clone().sub(center).setLength(D.radius+.004).add(center))
    for(let k=0;k<3;k++){const a=skin[k],b=skin[(k+1)%3];if(clear(D,a.clone().lerp(b,.5).sub(center).normalize()))strip(a,b)}
  }
  g.dispose()
  node.add()
  const veil=new T.BufferGeometry();veil.setAttribute('position',new T.Float32BufferAttribute(band,3));veil.setIndex(mesh);attach(S,'小ドームの膜の白い筋',veil,cloth)
  // 膜の裏の遮光層。骨組みの影から奥が透け抜けるのを防ぐ。
  const lining=brushed(S,[.806,.772,.687],'','result+=power*vec3(.896,.624,.306)*(.643+.237*sat(n.y));',10)
  const L=ornament(S,'小ドームの内張り',lining)
  L.grid(92,29,(u,v)=>{
    const a=tau*u-Math.PI,h=aperture(D,a)
    const start=Math.asin((h-D.y)/(D.radius-.534))
    const phi=start+(half-start)*v
    return V(sin(a+D.a)*cos(phi),sin(phi),-cos(a+D.a)*cos(phi)).multiplyScalar(D.radius-(D.paper?1.104:.558)).add(center)
  },0xeee9d6,true)
  L.end()
  // 下端に沿った投光器、壁端の支持金具。光を膜と見込みに向ける。
  for(let i=0;i<18;i++){
    const a=i*tau/18+D.a
    if(Math.abs(i-9)>7)continue
    const x=D.x+sin(a)*(D.r-1.19),z=D.z-cos(a)*(D.r-1.19)
    if(Math.hypot(x-.842,z+.67)<21.7)continue
    S.disk(x,.211,z,.18,.329,.18,iron)
    S.unit(x,.415,z,.151,.059,.151,0xffc28a)
    S.beam(x,.469,z,.238,[4.548,3.112,1.361],5.668,.954,[sin(a)*.36,.922,-cos(a)*.36])
  }
}
function portal(S,D,block){
  const al=cos(D.a),si=sin(D.a),cx=D.x,cz=D.z
  const q=(u,y,d)=>V(cx-u*al+d*si,y,cz-u*si-d*al)
  const pa=q(-D.w,0,D.lip),pb=q(D.w,0,D.lip)
  const J=axis(S,pa.x,pa.z,pb.x,pb.z)
  const {metal,beam,pipe,lens,box}=S
  const mat=brushed(S,[.933,.931,.884],'','result+=power*vec3(.32,.236,.132)*sat(.918+n.y*.606);')
  const P=ornament(S,'来場者通路のアーチ・水切り',mat)
  const lip=(u)=>D.lip-.069*u*u
  const base=D.bamboo?.216:.234
  const arch=(u,d)=>q(u,crown(D,u),d)
  for(const sign of [-1,1]){
    P.grid(29,8,(t,k)=>{
      const u=D.w*sign*t
      const cap=crown(D,u)
      const d0=Math.sqrt(Math.max(.1,radiusAt(D,cap)**2-u*u))
      const dist=lip(u)
      return arch(u,d0-.263+(dist-d0+.263)*k)
    },white)
    P.grid(29,1,(t,k)=>{
      const u=D.w*sign*t
      return q(u,crown(D,u)-k*.186,lip(u))
    },white)
    P.grid(29,1,(t,k)=>{
      const u=D.w*sign*t
      return q(u,crown(D,u)-.186,lip(u)-3.061*k)
    },white)
    for(let j=0;j<28;j++){
      const u=D.w*sign*j/28,v=D.w*sign*(j+1)/28
      metal.bar(q(u,crown(D,u)-.166,lip(u)+.028),q(v,crown(D,v)-.166,lip(v)+.028),.048,steel)
    }
    for(let d of [-.498,-1.381]){
      const start=q(0,D.top-.223,D.lip+d)
      const end=q(1.621*sign,crown(D,1.621)-.222,lip(1.621)+d)
      metal.bar(start,end,.067,charcoal)
      lens.bar(start.add(V(0,-.041,0)),end.add(V(0,-.041,0)),.034,0xffdfac)
    }
  }
  P.end()
  const z0=D.lip-2.861,z1=D.lip-6.313
  const hgate=2.49,width=4.374
  const glass=panes(S,[.32,.346,.318],.25)
  const backColor=D.bamboo?0xf1e5d6:0xf2f1e9
  const moon=brushed(S,[1,1,1],'','result+=base*(vec3(.329,.254,.116)+vec3(.861,.595,.251)*power);')
  const pale=meshBatch(S,moon)
  const support=meshBatch(S,incandescent(S.light,[1.,.854,.564],2.371,1.958))
  const lining=brushed(S,[.821,.832,.86],'','result+=vec3(.184,.138,.081)+power*vec3(.81,.476,.249);')
  const w=D.w
  J.box(w,base-.059,z1-D.lip*.87,2*w,.114,9.42,0xaba49c)
  J.put(pale,w,1.779,z1-D.lip-.075,width*1.484,3.212,.113,backColor)
  J.put(pale,w,base-.016,z1-D.lip+2.067,width+.142,.026,4.711,0xbeb8a6)
  J.put(support,w,3.199,z1-D.lip+.375,4.34,.053,.47,white)
  for(let j=0;j<=8;j++){
    const x=w+(j-4)*.485
    J.metal(x,2.87,z1-D.lip+.242,.052,.86,.113,0xa78559,0,0,j%2?.607:-.607)
    if(j%2===1)J.put(support,x,2.602,z1-D.lip+.158,.223,.039,.105,0xffd694)
  }
  for(const sign of [-1,1]){
    const c=D.w+sign*(width/2+.589)
    const t=D.w-.057
    const A=q((width*.5)*sign,base,z0),B=q((width*.5)*sign,2.507,z0)
    const C=q((width*.5+.749)*sign,1.649,z0),E=q(t*sign,base,z0)
    sheet(S,[A,B,C,E].map(p=>p.toArray()),lining)
    J.put(pale,c-sign*.568,1.326,z1-D.lip+1.696,.117,2.229,3.378,backColor)
    J.metal(w+sign*(width*.5+.041),1.331,z0-D.lip+.076,.07,2.222,.076,steel)
  }
  for(let j=0;j<4;j++){
    const x=w+width*(j-1.5)/4,d=z0-D.lip
    J.put(glass,x,base+hgate*.5,d,width*.25-.026,hgate-.051,.026,0xccccbd)
    J.metal(x-width*.125,base+hgate*.5,d,.039,hgate,.081,0x99958f)
    for(let s of [0,hgate])J.metal(x,base+s,d,width*.25,.064,.138,steel)
    if(j===1||j===2){
      const u=w+(j===1?-.119:.119)
      J.pipe(u,1.315,d+.111,.033,.468,.033,0x979794)
      for(let y of [1.112,1.518])J.pipe(u,y,d+.068,.026,.089,.026,0xb9b6a2,0,half)
    }
  }
  J.metal(w+width/2,base+hgate*.5,z0-D.lip,.044,hgate,.079,0x99958f)
  J.metal(w,base+hgate+.073,z0-D.lip,width+.13,.137,.3,0x989695)
  J.lens(w,base+hgate-.088,z0-D.lip,width-.188,.041,.098,0xfff8cc)
  J.beam(w,hgate-.189,z0-D.lip+.621,2.716,[6.84,5.137,3.046],5.42,.742,[0,-.79,.633],.383)
  J.beam(w,hgate-.161,z0-D.lip-.257,2.291,[3.81,3.361,2.274],5.631,.754,[0,-.206,-.921],.627)
  glass.add();pale.add();support.add()
  const a=q(-D.w,0,z0+.349),b=q(D.w,0,z0+.349)
  block(a.x,a.z,b.x,b.z,.185)
  if(D.bamboo){
    // 入口から見えるドームAの曲面展示台
    const K=ornament(S,'ドームAの水の軌道',S.light.material(10,null,[1,1,1],true))
    const at=(t,v)=>{
      const a=(t*1.19-.189)*tau
      return q(1.091*cos(a)*(1.62-.741*t)+(v-.5)*.44*cos(a),1.211+.172*sin(a+.914),z1+.717+.572*sin(a)+v*.245*sin(a))
    }
    K.grid(61,3,at,0xf6f6ef)
    for(let l=0;l<11;l++){
      const p=at(l/11,.5)
      pipe(p.x,.669,p.z,.018,1.017,.018,steel)
    }
    K.end()
  }
}

function approach(S,block){
  const {pipe,metal,beam,box}=S
  const deck=brushed(S,[.500,.535,.580],`
    vec2 p=localP.xz;
    float w=max(.0001,fwidth(p.y));
    float groove=(1.-smoothstep(.002,.006+w,abs(fract(p.y/.252)-.5)*.252))*min(1.,.01/w);
    base*=.897+.191*sampleGrit.b-.449*groove;
    gloss=.134;
  `)
  const light=incandescent(S.light,[.849,.924,1.],3.073,.936)
  for(const [i,edge]of baselines.entries()){
    const start=i===0?1:0,end=i===0?6:i===1?7:4
    for(let j=start;j<end-1;j++){
      const [a,b]=edge[j],[c,d]=edge[j+1]
      const u=V(a,.039,b),v=V(c,.039,d)
      // 南の水盤は縁の立ち上がりが無く、砕石の岸（ext-c-dome-shore.js）が水際まで続く。
      if(i!==1)metal.bar(u,v,.081,0x5e625f,.083)
      block(a,b,c,d,.198)
    }
  }
  // 入口橋の足元に鋲列、外周に細柱とワイヤー。橋端と水際の境界を共有する。
  const p=(x,z)=>V(x,bridge(x,z),z)
  const first=25.814,last=32.973
  const base=-7.123
  const points=[p(first,pathZ(first)),p(last,pathZ(last)),p(last,base),p(first,base)]
  sheet(S,points.map(p=>p.toArray()),deck,.13,'入口の橋')
  const exit=[[-26.76,-15.283],[-21.202,-18.187],[-25.23,-5.87],[-30.336,-5.711]]
  sheet(S,exit.map(([u,v])=>[u,platform(u,v),v]),deck,.133,'出口の橋')
  // 出口は89×87mmの底板を桁内に収める。y0,y1は各列の両端で底板の最も低い隅に接する桁上面の高さ。
  for(const [a,b,c,d,y0,y1]of [[first,pathZ(first),first,-9.823],[last,pathZ(last),last,-9.83],
    [-26.714,-15.238,-28.678,-9.981,.087,.1639],[-21.303,-18.065,-24.176,-9.612,.0871,.1823]]){
    const step=Math.round(Math.hypot(c-a,d-b)/1.591)
    const q=t=>{
      const x=a+(c-a)*t,z=b+(d-b)*t
      return V(x,y0===undefined?bridge(x,z):y0+(y1-y0)*t,z)
    }
    for(let j=0;j<=step;j++){
      const v=q(j/step)
      pipe(v.x,v.y+.166,v.z,.038,.333,.038,charcoal)
      S.unit(v.x,v.y+.341,v.z,.042,.027,.042,0xf9ce81)
      metal(v.x,v.y+.017,v.z,.089,.035,.087,steel)
      if(!j)continue
      for(const height of [.072,.281])pipe.bar(q((j-1)/step).add(V(0,height,0)),v.clone().add(V(0,height,0)),.009,steel)
      beam(v.x,v.y+.365,v.z,.048,[.098,.076,.045],1.108,.179,[a===first?1:-1,-.99,0])
    }
    block(a,b,c,d,.166)
  }
  for(let i=0;i<34;i++){
    const z=-21.377+.299*i,x=30.441
    for(let j=0;j<4;j++)box(x+j*.075,bridge(x,z)+.011,z,.027,.015,.265,0xe7e3d8)
  }
  studs(S,30.559,-21.727,bridge(30.559,-21.727),2,1,0,0xefece7)
  for(let j=0;j<6;j++){
    const z=-19.648+j*1.532,x=29.462
    const pos=p(x,z)
    pipe(x,pos.y+.021,z,.242,.042,.242,0xe9e8dd)
    pipe(x,pos.y+.457,z,.037,.873,.037,0xecece6)
    pipe(x,pos.y+.891,z,.062,.102,.062,0xeeeae7)
    if(j===0)continue
    const at=t=>p(x,z-1.532+1.532*t).add(V(0,.9-.18*4*t*(1-t),0))
    for(let k=0;k<7;k++)pipe.bar(at(k/7),at((k+1)/7),.014,0xe7e3d6)
  }
  block(29.462,-19.648,29.462,-11.988,.12)
  const J=axis(S,22.654,-22.913,16.95,-25.586)
  J.print('BLUE OCEAN DOME',J.len/2,.118,.0,6.129,.467,.095,light)
  J.metal(J.len*.5,.099,-.057,J.len,.054,.076,steel)
  for(let j=0;j<7;j++){
    const x=.105+(J.len-.21)*j/6
    J.metal(x,.066,-.057,.069,.12,.09,steel)
  }
  J.beam(J.len*.5,.293,.057,J.len-.64,[.307,.41,.607],2.183,.551,[0,-1,.452])
  const lamp=meshBatch(S,incandescent(S.light,[.614,.85,1.],2.391,.422))
  for(let i=-11;i<=12;i++){
    const angle=i*2.061/21,x=.842+21.817*sin(angle),z=-.67-21.817*cos(angle)
    if(i>10||i< -10)continue
    S.disk(x,.012,z,.172,.043,.172,0x595b5e)
    lamp(x,.039,z,.094,.008,.089,0x84c6ef,-angle)
  }
  lamp.add()
}
function vapour(S){
  const g=new T.BufferGeometry()
  // 雨とは別に、膜の表面から横へ流れるごく細かな霧。水際では濃度を下げて水中灯を見せる。
  const pos=[],times=[],powers=[]
  const c=profiles[1]
  for(let j=0;j<15;j++){
    const t=(j-7)*.1538,y=2.673+1.377*Math.sin(j*3.717),r=radiusAt(c,y)
    for(let n=0;n<61;n++){
      pos.push(c.x+sin(t)*(r+.072),y,c.z-cos(t)*(r+.072))
      times.push((n*.618034+j*.431)%1,t)
      powers.push((n*17.112+j*16.753)%1)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(times,2));g.setAttribute('weight',new T.Float32BufferAttribute(powers,1))
  const mat=new T.ShaderMaterial({
    uniforms:S.light.uniforms,depthTest:true,depthWrite:false,transparent:true,
    vertexShader:`
      attribute float weight;
      uniform float time;
      varying float opacity;
      varying vec3 q;
      varying float along;
      void main(){
        float phase=fract(uv.x+time*(.168+.061*weight));
        float a=uv.y;
        vec3 p=position;
        float push=sin(4.17*a-time*.531);
        float drift=sin(6.21*uv.x+3.*weight+time*.68);
        p+=vec3(.295+1.454*push+drift*1.84,-1.583+3.661*weight,1.382*drift-2.01)*phase;
        p+=vec3(sin(a),.04,-cos(a))*phase*(4.63+.816*push);
        q=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
        float cue=smoothstep(.22,.866,sin(time*.223+2.983*a));
        opacity=cue*.044*sin(phase*3.1415926)*(.331+.669*weight);
        along=a*21.;
        gl_PointSize=clamp((163.+584.*phase)*projectionMatrix[1][1]/max(.031,gl_Position.w),.1,127.);
      }`,
    fragmentShader:air+seaColour+`
      varying float opacity;
      varying float along;
      varying vec3 q;
      void main(){
        vec2 a=gl_PointCoord-.5;
        float f=4.*dot(a,a);
        vec3 rgb=mix(vec3(.825,.882,.915),cobaltBeam(along)*.497,night);
        gl_FragColor=vec4(haze(rgb,q),opacity*(1.-smoothstep(.042,.99,f)));
      }`
  })
  const m=new T.Points(g,mat)
  m.name='中央ドームの噴霧';m.renderOrder=3;S.g.add(m)
}
export function ocean(S,block){
  const subject=luminous(S,false),skin=luminous(S,true)
  const ribs=ornament(S,'下端の固定リング',S.light.material(10,null,[1,1,1],true))
  const neck=ornament(S,'連絡部の膜',brushed(S,[1,1,1],'','result+=power*vec3(.673,.432,.19)*(.639+.346*sat(n.y));',10,true))
  for(const D of profiles){
    membrane(S,D,D.w?skin:subject)
    perimeter(S,D,ribs)
    if(!D.w){carbon(S,D,ribs);continue}
    pipes(S,D,skin)
    portal(S,D,block)
    tunnel(S,D,neck,skin)
  }
  ribs.end();neck.end()
  approach(S,block)
  vapour(S)
}
