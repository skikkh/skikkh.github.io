import {readModel} from './resources.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {unpack,texture} from './data.js'
import {goldWidth} from './ceramic.js'
import {batch} from './scenery.js'
const A=-.9848864,B=-.1732015,x0=-42.77061,z0=-237.97895
const world=(x,y,z)=>[x0+A*x+B*z,y,z0-B*x+A*z]
const skin='3-31-1'

// b31 には隣接館も入る。起動時は C13 専用の区画だけを展開し、他館の画像は要求しない。
// data.js と同じ可変長 index・5成分の差分符号。表の順序には依存しない。
async function shell(light){
  const data=await unpack('b31'),view=new DataView(data),text=new TextDecoder()
  let i=0
  const uint=()=>{i+=4;return view.getUint32(i-4,true)}
  const float=()=>{i+=4;return view.getFloat32(i-4,true)}
  while(i<data.byteLength){
    const group=uint(),n=uint(),count=uint(),len=uint()
    const lo=Array.from({length:5},float),scale=Array.from({length:5},float)
    const label=text.decode(new Uint8Array(data,i,len));i+=len
    if(label!==skin){
      i+=10*n
      const delta=new Uint8Array(data,i,count);i+=count
      for(const k of delta)if(k===255)i+=4
      continue
    }
    if(group!==31||n!==29220||count!==62316)throw Error('スペイン館の区画を再確認してください')
    const xyz=new Float32Array(3*n),uv=new Float32Array(2*n)
    for(let a=0;a<5;a++){
      const target=a<3?xyz:uv,stride=a<3?3:2
      let x=0
      for(let j=0;j<n;j++){
        x=(x+view.getUint16(i,true))&65535;i+=2
        target[j*stride+(a<3?a:a-3)]=lo[a]+scale[a]*x/65534
      }
    }
    const delta=new Uint8Array(data,i,count);i+=count
    const indices=new Uint16Array(count)
    let v=0
    for(let j=0;j<count;j++){
      const k=delta[j]===255?uint():delta[j]
      v+=(k>>>1)^-(k&1)
      indices[j]=v
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    geometry.setAttribute('venue',new T.BufferAttribute(new Uint8Array(n).fill(12),1))
    geometry.setIndex(new T.BufferAttribute(indices,1))
    geometry.computeBoundingSphere()
    const m=new T.Mesh(geometry,light.material(0,await texture(label),undefined,false,true))
    partitionRail(m,light)
    m.name='スペイン館・段床と切文字'
    return m
  }
  throw Error('スペイン館の専用メッシュがありません')
}

// 元のガラスは不透明な陶板と同じ材質になっている。上下を結ぶ辺と面の幅で
// 広い面だけを分け、柱・小口・細い二段手すりはそのまま残す。
function partitionRail(mesh,light){
  const geo=mesh.geometry,p=geo.attributes.position,id=geo.index.array
  const hull=[],glass=[]
  for(let j=0;j<id.length;j+=3){
    let window=false
    for(let k=0;k<3;k++){
      const a=id[j+k],b=id[j+(k+1)%3],c=id[j+(k+2)%3]
      const h=Math.abs(p.getY(a)-p.getY(b))
      if(Math.abs(h-1.05)>.003&&Math.abs(h-.833)>.003)continue
      if(Math.hypot(p.getX(a)-p.getX(b),p.getZ(a)-p.getZ(b))>.006)continue
      const w=Math.hypot(p.getX(c)-p.getX(a),p.getZ(c)-p.getZ(a))
      if(w>.14&&w<1.26&&p.getY(a)>.37&&p.getY(a)<8.48){window=true;break}
    }
    const dst=window?glass:hull
    dst.push(id[j],id[j+1],id[j+2])
  }
  geo.setIndex(hull)
  const panes=new T.BufferGeometry()
  panes.setAttribute('position',p)
  panes.setIndex(glass)
  const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,
    side:T.DoubleSide,transparent:true,depthWrite:false,allowOverride:false,
    fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
      float f=pow(1.-sat(abs(dot(v,n))),4.);
      vec3 sky=atmosphere(reflect(-v,n));
      vec3 tint=vec3(.376,.624,.692)*mix(.82,.173,max(night,after));
      gl_FragColor=vec4(haze(mix(tint,sky,.23+.64*f),P),.063+.307*f);
    }`})
  mat.forceSinglePass=true
  const rail=new T.Mesh(panes,mat)
  rail.name='外階段のガラス欄干'
  mesh.add(rail)
}

function separate(low){
  // 低精細側は複数館でアトラス共有。地中の下面は両レベルに残す。
  const part=low.find(m=>m.userData.group===31&&m.userData.label==='2-1-0')
  if(!part)throw Error('スペイン館の遠景区画がありません')
  const g=part.geometry,venue=g.attributes.venue,idx=g.index.array,keep=[]
  for(let j=0;j<idx.length;j+=3){
    const a=idx[j],b=idx[j+1],c=idx[j+2]
    if(venue.getX(a)===12&&venue.getX(b)===12&&venue.getX(c)===12)continue
    keep.push(a,b,c)
  }
  if(idx.length-keep.length!==3543)throw Error('スペイン館の遠景面を再確認してください')
  g.setIndex(keep)
}

function split(meshes){
  // group 31 の通常の読み込みで再取得した分だけ破棄。共用中の texture は freeMeshes に渡さない。
  const i=meshes.findIndex(m=>m.userData.label===skin)
  if(i===-1)throw Error('スペイン館の近景区画がありません')
  const [part]=meshes.splice(i,1)
  part.geometry.dispose()
  part.material.dispose()
}

// 実寸の細い線が遠くでサブピクセルになるときだけ発光部の投影幅を補償。
function lens(light){
  return new T.ShaderMaterial({
    uniforms:light.uniforms,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-2,
    vertexShader:vert.replace('P=world.xyz;',`
      #ifdef USE_INSTANCING
        float thickness=length(instanceMatrix[1].xyz);
        float d=length(world.xyz-cameraPosition);
        float on=max(night,smoothstep(.023,.79,after));
        float widen=min(.112,max(0.,d*.00093-thickness));
        world.y+=position.y*widen*on;
      #endif
      P=world.xyz;`).replace('void main()', 'uniform float night,after; void main()'),
    fragmentShader:varying+air+`
      uniform float captureFloor;
      void main(){
        if(P.y<captureFloor)discard;
        vec3 n=normalize(cross(dFdx(P),dFdy(P)));
        float facing=abs(dot(n,normalize(cameraPosition-P)));
        float on=max(night,smoothstep(.023,.79,after));
        float d=distance(P,cameraPosition);
        vec3 cover=vec3(.5,.543,.548)*(.72+.26*facing+.24*sat(dot(n,sun)));
        float energy=mix(1.,.72,smoothstep(28.,169.,d));
        vec3 lit=col*(.69+.31*facing)*energy;
        gl_FragColor=vec4(haze(mix(cover,lit,on),P),1.);
      }`
  })
}

export async function kuroshio(scene,light,low){
  const [{stairs,fins},building]=await Promise.all([
    readModel('model/tides.json'),shell(light)
  ])
  separate(low)
  const g=new T.Group()
  g.name='スペイン館・黒潮'
  g.position.set(x0,0,z0);g.rotation.y=Math.atan2(B,A)
  scene.add(building,g)
  const near=new T.Group()
  g.add(near)
  const metal=light.material(10,null,[1,1,1])
  const support=batch(g,metal),detail=batch(near,metal)
  const emit=batch(g,lens(light))
  const blue=new T.Color(.129,.671,1.04),amber=new T.Color(1.807,.641,.126)
  const white=new T.Color(1.92,1.705,1.527)

  // 段端の溝、レンズ、白く光る区間。上段の黄は蹴上ごとに陶板の境界まで。
  const markers=[[-1.16,4.82],[.826,3.6],[-3.93,5.7],[-1.15,2.793],[.19,3.127],[-3.842,4.4],
    [-1.053,3.44],[1.669,4.76],[-2.46,2.64],[-3.34,4.26],[.341,3.931],[-1.009,2.892]]
  function line(a,b,h,z,color,height=.03){
    if(b-a>.01)emit((a+b)*.5,h,z,b-a,height,.009,color)
  }
  let i=0
  for(const [a,b,z,h,k] of stairs){
    const l=b-a,y=h-.052,m=(b+a)*.5
    support(m,h-.012,z+.005,l-.017,.02,.012,0xa4afb1)
    detail(m,h+.0005,z-.028,l-.017,.004,.054,0xb2b9b6)
    const upper=z<26
    if(!upper&&k)continue
    support(m,y,z+.009,l-.034,.054,.02,0x536872)
    if(upper){
      const r=goldWidth(z)
      if(!k)line(a+.02,-r,y,z+.023,blue)
      line(-r,r,y,z+.023,amber,.033)
      if(!k)line(r,b-.02,y,z+.023,blue)
    }else{
      const [u,d]=markers[i++],left=u-d/2,right=u+d/2
      if(z<45){
        line(a+.02,left,y,z+.023,blue)
        line(right,b-.02,y,z+.023,blue)
      }
      line(left,right,y,z+.023,white,.041)
      light.rig.line(world(left,y,z+.061),world(right,y,z+.061),[.047,.036,.026],2.91,.254,.818,[B,-.26,A])
    }
  }
  for(const [a,b,z,y,h] of fins){
    const m=(a+b)*.5,l=b-a
    // 階段側から見える分割庇の木口。上の青い見切りと下の押縁を残す。
    if(a*b>0){
      const side=a>0?1:-1,x=side>0?b:a
      // 西拡大5・6。階段中央側の切断面は外周と異なり両端の横座標が等しい。
      const inner=side>0?a:b,span=(h-y-.046)/3
      for(let j=0;j<3;j++){
        detail(inner-side*.006,y+.021+(j+.5)*span,z-1,.014,span-.005,1.997,
          [0xbd8358,0xd9a679,0xc28760][j])
      }
      detail(inner-side*.009,h-.012,z-1,.022,.024,1.998,0x535458)
      detail(inner-side*.006,y+.01,z-1,.018,.019,1.998,0x946544)
      const dx=side>0?.1615:-.1574
      const lo=y+.029,step=(h-.088-lo)/3
      for(let k=0;k<3;k++){
        detail(x-dx/2+side*.005,lo+(k+.5)*step,z-1,.012,step-.004,Math.hypot(2,dx)-.004,
          [0xb97b54,0xd29a6e,0xbf865f][k],Math.atan2(dx,2))
      }
    }
    support(m,h-.044,z+.012,l-.023,.087,.025,0x183446)
    line(a+.018,b-.018,h-.047,z+.029,blue,.035)
    support(m,y+.015,z+.012,l-.033,.028,.024,0x244150)
    for(let j=a+.07;j<b-.155;j+=1.196)detail(j,h-.044,z+.036,.014,.083,.008,0x192831)
  }

  // 既存モデルの段上にある幅 3.04 m の腰掛け状の箱。通路側小口の足元灯。
  for(const [x,y,z] of [[-6.019,1.945,39.012],[6.559,2.245,37.012],[-10.565,2.545,35.012],
      [5.594,2.845,33.012],[-7.55,3.146,31.012],[4.608,3.445,29.012],
      [-5.515,3.746,27.011],[3.063,4.346,25.011],[-8.04,4.996,23.011],
      [-9.065,6.196,19.011],[9.093,6.796,17.011]]){
    const side=Math.sign(x)
    detail(x-side*.007,y+.102,z-.246,.017,.103,.29,0x525c5d)
    emit(x-side*.017,y+.098,z-.246,.007,.045,.225,white)
  }

  // 右の開口と欄間の枠。段下の既存の斜面に載せる。
  function jamb(u,y,w,h){
    const t=Math.atan2(.52619,.8502)
    support(9.793+Math.cos(t)*u+.017*Math.sin(t),y,18.373-Math.sin(t)*u+.017*Math.cos(t),w,h,.057,0x403735,t)
  }
  for(const x of [.032,2.97,4.016])jamb(x,2.578,.064,5.156)
  jamb(2.024,3.476,4.048,.115)
  jamb(2.024,5.124,4.048,.064)

  // 奥の矩形の発光面を、前方の既存の梁と張り出しで隠す。見える輪郭が視点で変わる。
  const rear=new T.Mesh(new T.BoxGeometry(14.4,4.98,.146),light.material(10,null,[.073,.073,.071]))
  // 正面は発光板のみ。蓋を重ねると遠方で深度精度が足りなくなる。
  const box=rear.geometry
  const back=Array.from(box.index.array).filter((_,j)=>box.attributes.normal.getZ(box.index.array[j])<.9)
  box.clearGroups()
  box.setIndex(back)
  rear.position.set(0,9.887,.113)
  g.add(rear)
  const disk=new T.Mesh(new T.PlaneGeometry(14.4,4.98),new T.ShaderMaterial({
    uniforms:light.uniforms,vertexShader:vert,fragmentShader:varying+air+`
      uniform float captureFloor;
      void main(){
        if(P.y<captureFloor)discard;
        vec2 q=vec2(2.*U.x-1.,U.y);
        float power=max(night,smoothstep(.023,.79,after));
        float glow=1.-smoothstep(.06,1.19,length(vec2(q.x,.87*(q.y-.52))));
        vec3 day=mix(vec3(.606,.103,.042),vec3(1.071,.365,.095),glow);
        vec3 lit=mix(vec3(1.41,.354,.076),vec3(2.25,.862,.299),glow);
        gl_FragColor=vec4(haze(mix(day,lit,power),P),1.);
      }`
  }))
  disk.name='太陽の広場・発光面'
  disk.position.set(0,9.887,.186)
  g.add(disk)
  for(let j=0;j<4;j++){
    const u=(j-2)*3.565
    light.rig.line(world(u,9.1,.351),world(u+3.565,9.1,.351),[3.16,.863,.145],13.239,1.59,.41,[B,-.34,A])
  }

  // 植栽帯は v=45.263 で一段低くなる。切文字を照らす灯具を下段に据える。
  const spot=batch(near,metal,new T.CylinderGeometry(.078,.073,.167,12))
  for(const [a,b] of [[-14.69,-8.976],[6.95,11.41]]){
    for(let j=0;j<4;j++){
      const u=a+(b-a)*(j+.5)*.25
      detail(u,.575,45.591,.153,.063,.148,0x343536)
      spot(u,.682,45.591,.98,1,.98,0x333735,0,-.31)
      detail(u,.763,45.566,.106,.01,.104,0xf5d496,0,-.31)
      light.rig.line(world(u-.061,.78,45.565),world(u+.061,.78,45.565),[1.06,.838,.571],4.26,.416,0,[-B,2.48,-A])
    }
  }
  support.add();detail.add();spot.add();emit.add()
  beds(g,light)
  near.visible=false
  function update(p){
    const dx=p.x-x0,dz=p.z-z0,x=dx*A-dz*B,z=dx*B+dz*A
    near.visible=Math.hypot(Math.max(0,Math.abs(x)-15),Math.max(0,-z,z-49),p.y-4)<54
  }
  function path(x,z){
    if(x< -63||x> -35||z< -293||z> -236)return
    const dx=x-x0,dz=z-z0,u=dx*A-dz*B,r=dx*B+dz*A
    if(r<6.14||r>51.32||u< -4.92||u>3.6)return
    return r
  }
  function walkable(x,z){return path(x,z)!==undefined}
  function boundary(x,z){
    if(z< -294||z> -224||x< -73||x> -26)return false
    const u=A*(x-x0)-B*(z-z0),r=B*(x-x0)+A*(z-z0)
    return r> -2.4&&r<49.688&&u> -7.67&&u<5.36
  }
  function level(x,z,ground){
    const r=path(x,z)
    if(r===undefined)return ground(x,z)
    // 足元の接地点は段の辺と一致。頭は踏み切りの前から滑らかに上げる。
    let h=0
    for(const [,,s,k]of stairs){
      if(r>=s+.164)break
      const t=T.MathUtils.clamp((s+.164-r)/.324,0,1)
      h+=t*t*(3-2*t)*(k-h)
    }
    return h
  }
  return {walkable,boundary,level,update,split}
}

// 西班0・3 で切文字の脚元に見える葉束。モデル内の二段の花壇の天端に合わせる。
function beds(g,light){
  const p=[],c=[],idx=[]
  function fan(x,y,z,h,r,tint){
    const count=24
    for(let j=0;j<count;j++){
      const a=j*2.39996+x,u=Math.sqrt((j+.5)/count),cs=Math.cos(a),sn=Math.sin(a)
      const k=p.length/3
      for(let l=0;l<=3;l++){
        const t=l/3,d=r*(.135+t*t*.865)*u
        const width=(.023+.014*u)*(1.-t*.92)
        for(const sign of [-1,1]){
          p.push(x+d*cs+sign*width*sn,y-.011+h*(t-.59*t*t*u*u),z+d*sn-sign*width*cs)
          const b=(.42+.61*t)*(.84+.16*u)
          c.push(...tint.map(v=>v*b))
        }
        if(l){
          const a=k+2*l
          idx.push(a-2,a-1,a,a,a-1,a+1)
        }
      }
    }
  }
  const straw=[.866,.734,.486],green=[.443,.541,.314]
  for(const x of [-15.39,-14.63,-13.83,-13.25,-12.48,-11.65,-11.25,-10.08,-9.06,-8.35,6.1,7.03,7.85,8.48,9.36,9.76,10.4,11.1,11.73,12.61]){
    const w=Math.sin(5.6*x),s=Math.sin(7.11*x)
    fan(x,.544,45.99+.15*s,.82+.234*w,.51+.11*s,straw)
    fan(x+.23,.544,46.49+.135*w,.514+.16*s,.432+.09*w,green)
    fan(x+.14,.894,44.18+.21*s,.612+.14*w,.37+.08*s,green)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const foliage=new T.Mesh(geo,light.material(11,null,[1,1,1],true))
  foliage.name='切文字前の植栽帯'
  g.add(foliage)
}
