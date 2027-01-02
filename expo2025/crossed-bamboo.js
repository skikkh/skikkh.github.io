// 竹六商店 02・05・09、anna 1002667、会期点群の横断。Xの交点を基準に、座面側は局所-Z。
import * as T from './lib/three.module.min.js'
import {bambooSeats} from './reed-positions.js'
const V=(...a)=>new T.Vector3(...a)
// 協会夜景4.54秒・西マーケット5月7日・会期中の夜の歩行映像。交点の下に光が見える地点。
const litSeats=[[408.716,-100.735],[396.146,-123.392],[399.613,-125.836],[-433.23,-184.445],[426.636,-126.735],[487.467,-122.553],[267.443,-88.06],[-40.189,-64.383],[462.9,-94.647],[127.002,-82.844],[-76.645,-105.859],[87.932,-89.947],[132.551,-84.161],[-72.527,-105.535],[492.629,-122.703],[192.839,-98.726],[-216.438,-135.33],[-86.188,-117.246],[457.407,-93.53],[80.035,-94.596],[-40.865,-67.767],[-136.224,-122.312],[-142.369,-121.311],[274.257,-91.476],[114.957,-79.058],[-439.03,-183.757],[-537.752,-206.707],[-528.639,-194.016],[-609.296,-227.934],[-603.916,-226.733],[526.958,-67.904],[544.118,-74.362],[522.414,-64.713],[539.207,-80.502],[345.195,-109.321],[340.14,-108.2],[347.226,-127.377],[-347.509,-166.082],[-346.398,-190.164],[-344.116,-161.514],[-351.404,-190.668],[-549.995,-210.935],[-678.778,-283.244],[-643.522,-260.577],[-638.929,-258.808],[-659.003,-265.879]]
// 協会 Mori-01 / Mori-02、06OC95884D。森の2基は長い庇を持たず、背の上端まで約1.5m。
const forestSeats=[[-1.713,-44.64,16.954,.619,true],[-5.574,-43.473,17.123,.619,true]]
const items=bambooSeats.concat(forestSeats).map(([x,z,angle,slope,short=false])=>{
  const a=angle*Math.PI/180
  const wash=+litSeats.some(([u,v])=>Math.abs(x-u)<.02&&Math.abs(z-v)<.02)
  return {x,z,a,short,wash:short?-1:wash,c:Math.cos(a),s:Math.sin(a),slope}
})
export function crossedAt(x,z){
  if(z> -18||z< -287||x< -682||x>548)return false
  for(const r of items){
    const dx=x-r.x,dz=z-r.z
    if(Math.abs(dx)>2.65||Math.abs(dz)>2.65)continue
    const u=Math.abs(dx*r.c+dz*r.s),v=dz*r.c-dx*r.s
    const p=Math.max(0,u-1.925),q=Math.max(0,-.885-v,v-.72)
    if(p*p+q*q<.19*.19)return true
  }
  return false
}

// 竹の先の高さ(m)。実写177の左から順。
const tips=[3.34,3.33,3.35,3.33,3.39,3.42,3.37,3.45,3.41,3.36,3.39,3.35,3.33,3.4,3.47,3.46,3.5,3.38,3.42,3.45,3.42,3.4,3.43,3.5,3.42,3.48,3.5,3.44,3.41,3.46,3.45]
// 近景では筒の小口・節・座面の巻き・交差に掛かる綾掛け・端板を別々に組む。
function form(level,short=false){
  const near=level===2,mid=level===1,points=[],indices=[],tints=[],coords=[]
  const put=(p,col,u=0,v=-1)=>{
    points.push(p.x,p.y,p.z)
    tints.push(((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255)
    coords.push(u,v)
  }
  function rod(start,end,r,colour,n,r2=r,bamboo=false,cap=false,seed=0,rail=false){
    const f=end.clone().sub(start),length=f.length()
    f.normalize()
    const side=V(1,0,0)
    if(Math.abs(f.x)>.9)side.set(0,1,0)
    const other=f.clone().cross(side).normalize()
    side.crossVectors(other,f)
    const path=[]
    if(near&&cap)path.push([.058,r*.69,0x48311e],[0,r*.69,0x745332],[0,r,0xe6c190])
    path.push([0,r,colour])
    if(bamboo&&near){
      for(let y=.14+.027*(seed%6);y<length-.09;y+=.29+.021*((seed+Math.floor(y*3))%4)){
        const R=r+(r2-r)*y/length
        path.push([y-.009,R,colour],[y,R+.0019,0x99744e],[y+.009,R,colour])
      }
    }
    path.push([length,r2,colour])
    if(near&&cap)path.push([length,r2,0xe6c190],[length,r2*.7,0xbb8e60],[length-.058,r2*.7,0x48311e])
    const offset=points.length/3
    for(let j=0;j<path.length;j++){
      const [h,radius,col]=path[j]
      for(let k=0;k<n;k++){
        const a=k*2*Math.PI/n
        put(start.clone().addScaledVector(f,h).addScaledVector(side,Math.cos(a)*radius).addScaledVector(other,Math.sin(a)*radius),col,Math.cos(a),bamboo?h:rail?-2:-1)
        if(j&&(path[j-1][0]!==h||path[j-1][1]!==radius)){
          const i=offset+n*j+k,b=offset+n*j+(k+1)%n
          indices.push(i-n,b-n,b,b,i,i-n)
        }
      }
    }
    if(near||mid)for(let k=1;k<n-1;k++){
      const end=offset+(path.length-1)*n
      indices.push(offset,offset+k+1,offset+k,end,end+k,end+k+1)
    }
  }
  const steel=short?0x8d9298:0xbabbb7,tie=0x3b2c26
  const metal=(a,b,r)=>rod(a,b,r,steel,near?8:4)
  const lash=(a,b)=>rod(a,b,.006,tie,5)
  const shaft=near?9:mid?6:4
  const tones=short?[0xb7835d,0xcba67a,0xbd976f,0xc59a73,0xb59169]:[0xc79b67,0xd8b17e,0xc79d70,0xd2a976,0xd5ac78]
  // 実物は棒の先がそろわず、結び目から先が左右と前後へ少しずつ散る。先の高さは360度実写177の腰掛けで1本ずつ読んだ（165の腰掛けも同じ幅に入る）。
  // 結び目（高さ1.13m）は等間隔のまま動かさず、先と根元だけを散らす。散り方は実写の間隔のむら（最大約4cm）に合わせた近似。
  const loose=(k,m)=>{const q=Math.sin(k*12.9898+m*78.233)*43758.5453;return (q-Math.floor(q))*2-1}
  for(let j=0;j<31;j++){
    const x=(j-15)*.123
    if(short){
      // 背の測線は地上15cmから傾いたまま一列。下端と上端は切り口、横桟の結束は裏側へ回す。
      rod(V(x,.034,-.593),V(x,1.492,.267),.032,tones[(j+2)%5],shaft,.029,true,near,31+j)
      if(near){
        for(const d of [-1,1]){
          lash(V(x-d*.037,1.078,-.008),V(x+d*.037,1.155,.026))
          lash(V(x+d*.037,1.155,.026),V(x+d*.037,1.113,.139))
          lash(V(x+d*.037,1.113,.139),V(x-d*.037,1.078,-.008))
        }
      }
      continue
    }
    const top=tips[j],lx=.036*loose(j,1),lz=.045*loose(j,2),at=y=>V(x+lx*(y-1.13)/2.3,y,.692-(y-.045)*2.196/3.546+lz*(y-1.13)/2.3)
    rod(at(.045),at(top),.032,tones[j%5],shaft,.025,true,false,j)
    const end=1.415+.035*loose(j,3),ex=.012*loose(j,4)
    if(j<30)rod(V(x+.0615,.04,-.621),V(x+.0615+ex,end,-.621+(end-.04)*.838/1.375),.029,tones[(j+2)%5],shaft,.028,true,false,31+j)
    if(near){
      for(const d of [-1,1]){
        lash(V(x-d*.059,1.082,-.046),V(x+d*.059,1.194,-.047))
        lash(V(x-d*.059,1.082,.103),V(x+d*.059,1.194,.098))
        lash(V(x-d*.059,.302,.573),V(x+d*.059,.366,.533))
      }
    }
  }
  // 座板は長手に並ぶ6本。竹材の肉厚と内部の暗部を分離。
  for(let j=0;j<6;j++){
    const z=-.836+j*.066
    rod(V(-1.93,.408,z),V(1.93,.408,z),.0325,tones[(j+3)%5],near?14:mid?8:5,.0325,true,true,j+3)
  }
  const barZ=short?.112:.033
  rod(V(-1.921,1.12,barZ),V(1.921,1.12,barZ),.026,steel,near?8:4,.026,false,false,0,true)
  // 背の側の下の横管は竹の内側にあり、表には結びだけが見える（公式VR 126番）。森の2基（short）は前のまま。
  const back=short?.562:.446
  for(const z of [-.676,back])metal(V(-1.927,.333,z),V(1.927,.333,z),.036)
  if(near||mid){
    for(const x of [-1.58,-.79,-.182,.182,.79,1.58]){
      const bearing=short?.356:.332
      metal(V(x,bearing,-.873),V(x,bearing,-.431),.021)
      if(near){
        for(let j=0;j<6;j++){
          const z=-.836+j*.066
          for(let k=0;k<6;k++){
            const point=m=>V(x,.408+.035*Math.cos(Math.PI*(m/6-.5)),z+.035*Math.sin(Math.PI*(m/6-.5)))
            lash(point(k),point(k+1))
          }
        }
        for(const z of [-.872,-.469])lash(V(x,.413,z),V(x,.318,z))
      }
    }
    if(short){
      // 裏の水平管を左右の脚と座下の桟へ接続する。端板の内側に短い支点が繰り返す。
      for(const x of [-1.58,-.79,.79,1.58]){
        metal(V(x,.012,-.66),V(x,.34,-.66),.013)
        metal(V(x,.012,.561),V(x,.34,.561),.013)
        metal(V(x,.336,-.676),V(x,.336,.562),.022)
        metal(V(x,.009,-.674),V(x,.009,.563),.01)
      }
    }
    for(const x of [-1.86,1.86]){
      if(short)metal(V(x,.352,-.866),V(x,.352,-.46),.024)
      for(const z of [-.66,back-.001]){
        metal(V(x,0,z),V(x,.34,z),.011)
        metal(V(x,.337,z),V(x,.708,.014),.014)
      }
      metal(V(x,.016,-.674),V(x,.016,back+.001),.011)
    }
  }
  // 側面の三方に分かれる鋼板と横桟
  for(const sign of [-1,1]){
    const x=sign*1.913
    function plate(y,z,b,d,w){
      const theta=Math.atan2(d-z,b-y),dy=w*.5*Math.sin(theta),dz=-w*.5*Math.cos(theta)
      const i=points.length/3
      for(const f of [-.009,.009])for(const [h,p]of [[y+dy,z+dz],[y-dy,z-dz],[b-dy,d-dz],[b+dy,d+dz]])put(V(x+f,h,p),steel)
      for(const [a,b,c,d] of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])indices.push(i+a,i+b,i+c,i+c,i+d,i+a)
    }
    plate(.604,.02,1.15,short?.112:.02,.073)
    plate(.64,.02,.33,-.714,.075)
    plate(.64,.02,.334,back+.038,.075)
    if(near){
      for(const [y,z]of [[.336,-.682],[.336,back-.006],[1.127,short?.112:.02]])rod(V(x-.016,y,z),V(x+.016,y,z),.015,0x74767b,8)
      for(const v of [-.64,back-.002])metal(V(x-sign*.067,.326,v),V(x-sign*.067,1.115,short?.112:.022),.01)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setIndex(indices)
  for(const [name,data,n]of [['position',points,3],['color',tints,3],['uv',coords,2]])geom.setAttribute(name,new T.Float32BufferAttribute(data,n))
  geom.computeVertexNormals()
  return geom
}
// 床面を起点に日光の向きへたどり、斜めの竹と交わる部分だけを減光する。
function shade(light){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:light.uniforms,
  vertexShader:`
    uniform vec3 sun;
    attribute vec2 inclination;
    varying vec3 axis;
    varying vec2 ground;
    varying float slope,lowLight;
    varying float fade;
    void main(){
      vec4 w=instanceMatrix*vec4(position,1.);
      ground=position.xz;
      slope=inclination.x;
      lowLight=inclination.y;
      axis=vec3(dot(instanceMatrix[0].xyz,sun),sun.y,dot(instanceMatrix[2].xyz,sun));
      fade=1.-smoothstep(16.,42.,distance(w.xyz,cameraPosition));
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,
  fragmentShader:`
    varying vec3 axis;
    varying vec2 ground;
    varying float slope,lowLight;
    varying float fade;
    uniform float night,after,rain;
    float mask(float origin,float gradient,float low,float high,float shift){
      float den=axis.z+gradient*axis.y;
      float t=(origin-ground.y)/((den<.0?-1.:1.)*max(abs(den),.001));
      float y=t*axis.y;
      float x=ground.x+t*axis.x+shift;
      float err=abs(x-.123*floor(.5+x/.123));
      float aa=clamp(fwidth(x)*.56+.0022*max(0.,y),.002,.042);
      float k=1.-smoothstep(.031-aa,.031+aa,err);
      return k*smoothstep(low-.017,low+.017,y)*(1.-smoothstep(high-.017,high+.017,y))*(1.-smoothstep(1.86,1.895,abs(x)));
    }
    void main(){
      float stripes=lowLight<-.5?mask(-.613,-.59,.034,1.492,.0):max(mask(.72+1.157*(slope-.619),slope,.05,3.42,.0),mask(-.647,-.608,.045,1.415,.0615));
      vec2 at=ground+axis.xz*.412/max(.1,axis.y);
      float seated=(1.-smoothstep(1.86,1.93,abs(at.x)))*(1.-smoothstep(.16,.212,abs(at.y+.67)));
      float contact=exp(-3.6*length(max(abs(ground+vec2(.0,.18))-vec2(1.72,.51),vec2(.0))));
      float sunlit=fade*smoothstep(.18,.41,axis.y)*(1.-max(night,max(rain,after)));
      float alpha=max(stripes,seated)*sunlit*.362*(1.-smoothstep(3.1,5.,max(abs(ground.x),abs(ground.y))));
      gl_FragColor=vec4(.018,.022,.037,alpha+contact*.122*fade);
      if(lowLight>.5&&max(night,after)>.0){
        float reach=length(max(abs(ground)-vec2(1.69,.16),vec2(.0)));
        float glow=fade*max(night,smoothstep(.023,.79,after))*.72*exp(-3.6*reach*reach);
        gl_FragColor=mix(gl_FragColor,vec4(1.05,.713,.411,.78),glow);
      }
    }`})
  const g=new T.PlaneGeometry(10,10).rotateX(-Math.PI/2)
  const mesh=new T.InstancedMesh(g,mat,items.length)
  mesh.name='竹日よけ・地面の縞'
  mesh.renderOrder=-7
  return mesh
}
export function crossedBamboo(scene,light,nav,mobile){
  const group=new T.Group()
  group.name='竹のベンチ'
  const mat=light.material(9,null,[1,1,1],true)
  const washVarying='varying vec3 benchWash;\n'
  mat.vertexShader=washVarying+'attribute vec2 inclination;\n'+mat.vertexShader.replace('vec4 world=vec4(position,1.);',`
    vec4 world=vec4(position,1.);
    float response=mix(.24,1.,step(.09,color.r-color.b));
    float front=step(position.z,-.022);
    float seat=step(abs(position.y-.408),.05)*step(position.z,-.47);
    float outside=smoothstep(.1,.62,-normal.z);
    response*=mix(1.,mix(1.-.95*outside,.23+.37*max(.0,normal.y),seat),front);
    benchWash=vec3(position.y,inclination.y,response*(.88-.39*normal.z*sign(position.z)));
    world.z+=(.619-inclination.x)*max(position.y-1.157,.0);
  `)
  mat.fragmentShader=washVarying+mat.fragmentShader.replace('vec3 base=tint*col;',`
    vec3 base=tint*col;
    if(U.y>=0.){
      float skin=sin(61.*U.x+1.72*U.y)+.42*sin(107.*U.x-2.16*U.y);
      base*=1.+.038*skin*(1.-smoothstep(.018,.095,fwidth(U.x)));
    }`)
  // 横桟の下側を照射帯とする近似。型番、取付金具、配線は不明。
  mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    if(benchWash.y>.5&&power>.0){
      float h=benchWash.x;
      float wash=(1.-smoothstep(.98,1.28,h))*(1.24-.49*smoothstep(.04,.89,h));
      wash+=.67*smoothstep(.66,1.0,h)*(1.-smoothstep(1.0,1.12,h));
      result+=base*vec3(1.022,.816,.523)*power*wash*(.82-.3*n.y)*benchWash.z;
      if(U.y< -1.5)result+=power*vec3(2.37,1.91,1.09)*smoothstep(.38,.89,-n.y);
    }
    if(any(isnan(result))`)
  const layers=[0,1,2].map(i=>{
    const m=new T.InstancedMesh(form(i),mat,items.length)
    m.name=['竹の日よけ・遠景','竹のベンチ・中景','竹のベンチ・小口と結束'][i]
    return m
  })
  const low=[0,1,2].map(i=>{
    const m=new T.InstancedMesh(form(i,true),mat,forestSeats.length)
    m.name=['森の腰掛け・遠景','森の腰掛け・背と支持架台','森の腰掛け・竹の小口と結束'][i]
    return m
  })
  const shadow=shade(light)
  const tmp=new T.Object3D()
  const rows=items.map(r=>{
    tmp.position.set(r.x,nav.ground(r.x,r.z),r.z)
    tmp.rotation.y=-r.a
    tmp.updateMatrix()
    const matrix=tmp.matrix.clone()
    const floor=matrix.clone()
    floor.elements[13]+=.003
    return {...r,matrix,floor}
  })
  const all=[...layers,...low,shadow]
  group.add(...all);scene.add(group)
  for(const m of all){
    m.geometry.setAttribute('inclination',new T.InstancedBufferAttribute(new Float32Array(2*m.instanceMatrix.count),2).setUsage(T.DynamicDrawUsage))
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
  let px=Infinity,py=Infinity,pz=Infinity
  return p=>{
    if((px-p.x)**2+(pz-p.z)**2+(py-p.y)**2<.09)return
    px=p.x;py=p.y;pz=p.z
    for(const m of all)m.count=0
    for(const r of rows){
      const d=(r.x-px)**2+(r.z-pz)**2+(py-1.5)**2
      if(d>(mobile?122:179)**2)continue
      const tier=r.short?low:layers
      const m=d<(mobile?9:13)**2?tier[2]:d<(mobile?32:45)**2?tier[1]:tier[0]
      m.geometry.attributes.inclination.setXY(m.count,r.slope,r.wash)
      m.setMatrixAt(m.count++,r.matrix)
      if(d<43**2){
        shadow.geometry.attributes.inclination.setXY(shadow.count,r.slope,r.wash)
        shadow.setMatrixAt(shadow.count++,r.floor)
      }
    }
    for(const m of all){m.visible=m.count>0;if(m.visible){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.inclination.needsUpdate=true}}
  }
}
