import {poleCluster} from './palm-corner.js'
// 06OC95871E。緑の層の範囲、奥行き、色は10cm区画で集計。葉の輪郭・枚数・向きは描画近似。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {air,shade} from './light.js'

const stems=[[-292.065,-220.247],[-292.053,-218.347],[-292.045,-216.947],
             [-292.128,-214.146],[-292.121,-213.047],[-292.101,-209.847]]
// ブラジル館別棟の立ち上がり管2本。樹木生成の乱数順は変えない。
// 風の広場 H 棟。幹の基準点が壁の箱と二段架台の中にある2件だけを除く。
export const wallTree=(x,z)=>(x===-600.888&&z===-454.449)||(x===-603.059&&z===-449.735)||
  // 88-7の立上り管と設備。幹の位置が機器の内側になる3件だけを除外。
  (x===-101.671&&z===107.677)||(x===-99.37&&z===107.863)||(x===-85.669&&z===107.979)||
  // D棟北側の二段架台の内部。樹木の生成順序は変更しない。
  (x===-14.759&&z===-380.434)||(x===9.589&&z===-372.783)||poleCluster(x,z)||(x===130.935&&z===45.057)||(x===128.775&&z===51.471)||x< -292&&x> -292.2&&stems.some(([a,b])=>a===x&&b===z)
const origin=-220.4,plane=z=>-292.1-.008*(z+214)

export function surface(light){
  return new T.ShaderMaterial({
    uniforms:light.uniforms,side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      varying vec3 P,N,C;
      varying vec2 L;
      void main(){
        P=position;N=normal;C=color;L=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader:air+shade+`
      varying vec3 P,N,C;
      varying vec2 L;
      uniform float captureFloor;
      uniform highp sampler3D bounce;
      void main(){
        if(P.y<captureFloor)discard;
        vec3 v=normalize(cameraPosition-P),n=normalize(N);
        if(dot(n,v)<0.)n=-n;
        float thin=step(0.,L.y),axis=abs(L.x);
        float ridge=1.-smoothstep(.025,.093+fwidth(axis),axis);
        float seam=abs(fract(L.y*6.-axis*.89-.28*axis*axis)-.5);
        float veins=1.-smoothstep(.014,.082+fwidth(seam),seam);
        float detail=(1.-smoothstep(.1,.55,fwidth(L.x)))*thin;
        float margin=smoothstep(.74,1.,axis);
        vec3 base=pow(C,vec3(.91,.91,.92))*(1.+detail*(.28*ridge+.082*veins+.135*margin));
        float sunlit=dot(n,sun);
        float level=night>.99?0.:lightAt(P,sunlit<0.?-n:n);
        float filt=pow(sat(dot(-v,sun)),4.)*thin;
        float transmit=sat(-sunlit)*thin*(.34+.18*margin)+filt*.53;
        vec3 key=mix(vec3(1.06,.987,.79),vec3(1.25,.715,.37),dusk);
        vec3 sky=mix(vec3(.72,.68,.54),vec3(.64,.81,.99),sat(.52+.5*n.y));
        // 葉群中の空からの散乱光。大きく傾いた葉にも拡散光が届く。
        vec3 diffuse=mix(base,vec3(dot(base,vec3(.32,.57,.11))),.116);
        vec3 c=diffuse*(sky*vec3(1.19,1.03,1.04)*(1.63+.23*n.y)+key*level*(.14+.75*sat(sunlit)+transmit));
        float spec=pow(sat(dot(reflect(-v,n),sun)),mix(34.,74.,rain));
        c+=key*level*thin*(spec*(.12+.22*rain)+.032*pow(1.-sat(dot(v,n)),3.));
        float power=max(night,smoothstep(.17,1.,after));
        if(power>.001){
          vec3 pos=vec3((P.xz+n.xz*.65+vec2(684.,456.))/vec2(1368.,864.),clamp((P.y-.47)/3.55+.5,.5,7.5)/24.+2./3.);
          vec4 b=texture(bounce,pos);
          vec3 lit=base*(vec3(.25,.33,.47)+.49*b.rgb+vec3(.86,.636,.38)*b.a);
          c=mix(c,lit,power);
        }
        gl_FragColor=vec4(haze(c*(.63+.37*smoothstep(0.,.22,P.y)),P),1.);
      }`
  })
}

function build(raw,mobile,detail){
  const v=new DataView(raw),w=v.getUint16(4,true),h=v.getUint16(6,true)
  const bottom=v.getFloat32(8,true),data=new Uint8Array(raw,12)
  if(v.getUint32(0)!==0x57414c32||w!==117||h!==30||data.length!==5*w*h+Math.ceil(25*w*h/8))throw Error('壁面の断面データが不正です')
  const k=(i,j)=>5*(i+j*w)
  const inWall=(i,j)=>i>=0&&i<w&&j>=0&&j<h&&data[k(i,j)]>0
  const zAt=i=>origin+i*.1,yAt=j=>bottom+j*.1
  let seed=58410
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const idx=[],pts=[],rgb=[],uv=[],cells=[]
  function add(x,y,z,c,a,b,l){
    pts.push(x,y,z);rgb.push(c[0]*l,c[1]*l,c[2]*l);uv.push(a,b)
    return pts.length/3-1
  }
  const corners=new Map()
  function corner(i,j){
    const id=i+(w+1)*j
    if(corners.has(id))return corners.get(id)
    const c=[0,0,0]
    let n=0,d=0
    for(let a=i-1;a<=i;a++)for(let b=j-1;b<=j;b++)if(inWall(a,b)){
      const off=k(a,b)
      for(let m=0;m<3;m++)c[m]+=(data[off+2+m]/255)**2
      d+=data[off]-80;n++
    }
    for(let m=0;m<3;m++)c[m]/=n
    const z=zAt(i),y=yAt(j),x=plane(z)+d*.001/n
    const p=add(x,y,z,c,0,-1,.52)
    corners.set(id,p)
    return p
  }
  function rim(a,b){
    // 窓見込みなどの切り口を既存の背面まで接続。内側の材質は未確認のため陰影のみ。
    function edge(id){
      const z=pts[id*3+2],c=rgb.slice(id*3,id*3+3)
      return add(plane(z)-.61,pts[id*3+1],z,c,0,-1,.24)
    }
    const c=edge(a),d=edge(b)
    idx.push(a,c,b,b,c,d)
  }
  const bounds=new Float32Array(w).fill(-Infinity)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(inWall(i,j)){
    const a=corner(i,j),b=corner(i,j+1),c=corner(i+1,j+1),d=corner(i+1,j)
    idx.push(a,b,c,c,d,a)
    if(!inWall(i-1,j))rim(a,b)
    if(!inWall(i,j+1))rim(b,c)
    if(!inWall(i+1,j))rim(c,d)
    if(!inWall(i,j-1))rim(d,a)
    const off=k(i,j),hi=(data[off+1]-80)*.001
    bounds[i]=Math.max(bounds[i],hi)
    cells.push({i,j,a,b,c,d,hi,color:[2,3,4].map(m=>(data[off+m]/255)**2)})
  }
  const layers=detail?(mobile?6:9):0,capacity=pts.length/3+8*layers*cells.length
  const xyz=new Float32Array(capacity*3),tint=new Uint8Array(capacity*3),coord=new Int8Array(capacity*2)
  const faces=new Uint32Array(idx.length+24*layers*cells.length)
  // 元の Float32Array への書き込みと同じ丸めを挟み、色とUVを直接格納する。
  const byte=t=>Math.min(255,Math.round(Math.fround(t)*255))
  const signed=t=>Math.round(Math.fround(t)*127)
  xyz.set(pts);faces.set(idx)
  for(let i=0;i<rgb.length;i++)tint[i]=byte(rgb[i])
  for(let i=0;i<uv.length;i++)coord[i]=signed(uv[i])
  let cursor=pts.length/3,count=idx.length
  const counts=[count]
  function bladeOK(z,y){
    const u=(z-origin)*10,v=(y-bottom)*10
    if(u<0||u>=w||v<0||v>=h)return false
    if(inWall(Math.floor(u),Math.floor(v)))return true
    const a=Math.floor(u*5)+w*5*Math.floor(v*5)
    return (data[5*w*h+(a>>3)]&(128>>(a&7)))!==0
  }
  function leaf(o,first){
    const {i,j,a,b,c,d,hi,color}=o
    const s=.04+.92*rand(),t=.04+.92*rand()
    const z=zAt(i+s),y=yAt(j+t)
    const x=(1-Math.max(s,t))*pts[a*3]+Math.max(t-s,0)*pts[b*3]+Math.min(s,t)*pts[c*3]+Math.max(s-t,0)*pts[d*3]
    const az=(rand()-.5)*5.83+.62*Math.sin(z*10+y*6)
    const sn=Math.sin(az),cs=Math.cos(az)
    const span=.043+.056*rand(),width=span*(.142+.174*rand())
    const tilt=(rand()-.5)*.53
    const dx=Math.max(.012,(plane(z)+hi-x)*(.54+.46*rand()))
    const tone=.84+.53*rand()
    const warm=.95+.15*rand()
    const base=cursor-first
    function vertex(u,v,f,l){
      const r=cursor++
      let yy=y+span*v*cs*-1+width*u*sn,zz=z+span*v*sn+width*u*cs
      // 根元を固定。張り出しは開口縁の実測した2cm区画に限る。
      let m=1
      while(!bladeOK(zz,yy)&&m>.025){
        m*=.73
        yy=y+(yy-y)*.73;zz=z+(zz-z)*.73
      }
      const front=plane(zz)+bounds[Math.floor((zz-origin)*10)]
      xyz[r*3]=Math.min(front-.0001,x+dx*f+.008*(z-zz)+width*(u*tilt-.29*Math.abs(u))*m)
      xyz[r*3+1]=yy;xyz[r*3+2]=zz
      tint[r*3]=byte(color[0]*l*tone*warm)
      tint[r*3+1]=byte(color[1]*l*tone)
      tint[r*3+2]=byte(color[2]*l*tone*(2-warm))
      coord[r*2]=signed(u);coord[r*2+1]=signed(v)
    }
    vertex(0,0,-.085,.29)
    vertex(-.93,.32,.53,.72);vertex(0,.31,.61,.74);vertex(.9,.29,.52,.76)
    vertex(-.89,.61,.86,.91);vertex(0,.65,.99,.98);vertex(.91,.64,.91,.95)
    vertex(0,1,.69+.28*warm*sn,1.04)
    for(const off of [0,1,2,0,2,3,1,4,2,2,4,5,2,5,3,3,5,6,4,7,5,5,7,6])faces[count++]=base+off
  }
  const g=new T.BufferGeometry(),normal=new Int8Array(capacity*3)
  // 壁面と葉の各層は頂点を共有しない。層内の番号で法線を計算し、作業配列を次の層で再利用する。
  function packNormals(first,start){
    g.setAttribute('position',new T.BufferAttribute(xyz.subarray(first*3,cursor*3),3))
    g.setIndex(new T.BufferAttribute(faces.subarray(start,count),1))
    g.computeVertexNormals()
    const src=g.attributes.normal.array
    for(let i=0;i<src.length;i++)normal[first*3+i]=Math.round(src[i]*127)
    if(first)for(let i=start;i<count;i++)faces[i]+=first
  }
  packNormals(0,0)
  g.deleteAttribute('normal')
  for(let r=0;r<layers;r++){
    const first=cursor,start=count
    for(const o of cells)leaf(o,first)
    packNormals(first,start)
    counts.push(count)
  }
  g.deleteAttribute('normal')
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('color',new T.BufferAttribute(tint,3,true))
  g.setAttribute('uv',new T.BufferAttribute(coord,2,true))
  g.setIndex(new T.BufferAttribute(faces,1))
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  g.computeBoundingSphere()
  g.setDrawRange(0,counts[0])
  return {g,counts,bounds}
}

export async function greenwall(scene,light,nav,mobile){
  const raw=await unpack('greenwall')
  const base=build(raw,mobile,false),{bounds}=base
  let detail=null
  const wall=new T.Mesh(base.g,surface(light))
  wall.name='緑壁・06OC95871E'
  // 描くのは ext-c-dome-green.js の壁（南の面と北の端まで続く）。ここは通れない範囲だけを受け持つ。
  const blocked=nav.blocked
  nav.blocked=(x,z)=>{
    if(z>=origin&&z<origin+11.7&&x> -292.8&&x<=plane(z)+bounds[Math.floor((z-origin)*10)])return true
    // 測量の届かない南の面と東の面の両端、出入口の前の斜路。
    if(x> -292.8&&x<=plane(z)+.15&&z> -227.9&&z< -204.3||x> -292.8&&x< -290.65&&z> -209.4&&z< -203.4||x> -297.7&&x< -291.9&&z> -204.8&&z< -204.25)return true
    return blocked(x,z)
  }
  return p=>{
    if(!wall.parent)return
    const d=Math.hypot(p.x+292.08,Math.max(0,Math.abs(p.z+214.55)-5.85),Math.max(0,p.y-3.1))
    const far=mobile?16:24
    if(d>far){
      wall.geometry=base.g
      if(detail&&d>far+18){detail.g.dispose();detail=null}
      return
    }
    detail??=build(raw,mobile,true)
    wall.geometry=detail.g
    const n=d<(mobile?4:6)?detail.counts.length-1:d<(mobile?9:12)?4:2
    detail.g.setDrawRange(0,detail.counts[n])
  }
}
