import {readModel} from './resources.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {unpack,texture} from './data.js'
import {goldSpan,seaRiser} from './ceramic.js'
import {finePattern} from './fine-pattern.js'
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
  // 手すりの柱と笠木は銀色の金属（来場者4人の写真）。つながった部材ごとに分け、階段の両脇に立つ2組だけを抜き出す
  const same=new Map(),root=new Int32Array(p.count)
  for(let j=0;j<p.count;j++){
    const key=Math.round(p.getX(j)*200)+','+Math.round(p.getY(j)*200)+','+Math.round(p.getZ(j)*200)
    if(!same.has(key))same.set(key,j)
    root[j]=same.get(key)
  }
  const find=j=>{while(root[j]!==j)j=root[j]=root[root[j]];return j}
  for(let j=0;j<hull.length;j+=3){const a=find(hull[j]);root[find(hull[j+1])]=a;root[find(hull[j+2])]=a}
  const box=new Map()
  for(const j of hull){
    const dx=p.getX(j)-x0,dz=p.getZ(j)-z0,u=Math.abs(dx*A-dz*B),r=dx*B+dz*A,y=p.getY(j),k=find(j)
    const q=box.get(k)
    if(!q)box.set(k,[u,u,y,y,r,r])
    else{q[0]=Math.min(q[0],u);q[1]=Math.max(q[1],u);q[2]=Math.min(q[2],y);q[3]=Math.max(q[3],y);q[4]=Math.min(q[4],r);q[5]=Math.max(q[5],r)}
  }
  const railAt=j=>{const q=box.get(find(j));return q[0]>4&&q[1]<15.2&&q[2]>.1&&q[3]<8.6&&q[4]<-3&&q[5]>49}
  const body=[],posts=[]
  for(let j=0;j<hull.length;j+=3)(railAt(hull[j])?posts:body).push(hull[j],hull[j+1],hull[j+2])
  if(posts.length!==30807)console.warn('スペイン館の手すり: 分けた数',posts.length)
  geo.setIndex(body)
  const steel=new T.BufferGeometry()
  steel.setAttribute('position',p)
  steel.setIndex(posts)
  steel.computeBoundingSphere()
  const frame=new T.Mesh(steel,light.material(10,null,[.60,.605,.60]))
  frame.name='外階段の銀色の手すり'
  frame.castShadow=frame.receiveShadow=true
  mesh.add(frame)
  const panes=new T.BufferGeometry()
  panes.setAttribute('position',p)
  panes.setIndex(glass)
  const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,
    side:T.DoubleSide,transparent:true,depthWrite:false,allowOverride:false,
    fragmentShader:varying+air+finePattern+`
    uniform float captureFloor;
    // 柱の間は細いステンレスの菱形の金網（来場者 expo-keikei の近い写真。網の目の寸法は近似）
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec2 t=normalize(vec2(-n.z,n.x)+vec2(1e-5));
      vec2 q=vec2(dot(P.xz,t)/.060,P.y/.104);
      float a=strand(q.x+q.y,.0125,strandWidth(q.x+q.y)),b=strand(q.x-q.y,.0125,strandWidth(q.x-q.y));
      vec3 wire=vec3(.50,.51,.51)*(.62+.38*abs(dot(n,sun)))*mix(1.,.10,max(night,after));
      gl_FragColor=vec4(haze(wire,P),1.-(1.-a)*(1.-b));
    }`})
  mat.forceSinglePass=true
  const rail=new T.Mesh(panes,mat)
  rail.name='外階段の手すりの金網'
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
    uniforms:{...light.uniforms,lineRows:{value:1080}},side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-2,
    vertexShader:vert.replace('P=world.xyz;',`
      #ifdef USE_INSTANCING
        float thickness=length(instanceMatrix[1].xyz);
        float d=length(world.xyz-cameraPosition);
        float on=max(night,smoothstep(.023,.79,after));
        float widen=min(.19,max(0.,max(d*.00093,2.5*d/(projectionMatrix[1][1]*lineRows))-thickness)); // 画面の1行より細いと点線に切れるので、1.25行の太さを保つ
        world.y+=position.y*widen*on;
      #endif
      P=world.xyz;`)
    // 線と台座の差は約1cmしかなく、離れると奥行きの丸めで破線に見えた。画面の位置を動かさず、少し手前の奥行きにする
    .replace('gl_Position=projectionMatrix*viewMatrix*world;','gl_Position=projectionMatrix*viewMatrix*world;gl_Position.z+=projectionMatrix[3][2]*(.02/max(gl_Position.w,.05)+.0004)-.0003;')
    .replace('void main()', 'uniform float night,after,lineRows; void main()'),
    fragmentShader:varying+air+`
      uniform float captureFloor;
      void main(){
        if(P.y<captureFloor)discard;
        vec3 n=normalize(cross(dFdx(P),dFdy(P)));
        float facing=abs(dot(n,normalize(cameraPosition-P)));
        float on=max(night,smoothstep(.023,.79,after));
        float d=distance(P,cameraPosition);
        vec3 cover=mix(vec3(.5,.543,.548),vec3(.72,.60,.38),step(1.2,col.r/max(col.b,.01))*step(.5,1.-col.g/col.r))*(.72+.26*facing+.24*sat(dot(n,sun)));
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
  const glowing=lens(light),emit=batch(g,glowing)
  const blue=new T.Color(.10,.74,1.95),amber=new T.Color(2.6,.80,.12)
  const white=new T.Color(1.92,1.705,1.527)

  const sandStrip=new T.Color(.895*.8,.725*.8,.425*.8)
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
    const [gl,gr]=goldSpan(z),sunny=gr>gl
    // 段鼻の下の細い帯は、下の蹴込みと同じ色で少し暗いだけ（正面の写真 koneko2008 では、帯と蹴込みの明るさの比は .88）
    const riser=seaRiser(z),strip=(p,q,k)=>{if(q-p>.02)support((p+q)/2,y,z+.009,q-p,.054,.02,k)}
    if(sunny){strip(a+.017,gl,riser);strip(gl,gr,sandStrip);strip(gr,b-.017,riser)}else strip(a+.017,b-.017,riser)
    if(upper){
      if(sunny){
        if(!k)line(a+.02,gl,y,z+.023,blue)
        line(gl,gr,y,z+.023,amber,.033)
        if(!k)line(gr,b-.02,y,z+.023,blue)
      }else if(!k)line(a+.02,b-.02,y,z+.023,blue)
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
    support(m,h-.044,z+.012,l-.023,.087,.025,0x7f9ba3)
    line(a+.018,b-.018,h-.047,z+.029,blue,.035)
    support(m,y+.015,z+.012,l-.033,.028,.024,0x244150)
    for(let j=a+.07;j<b-.155;j+=1.196)detail(j,h-.044,z+.036,.014,.083,.008,0x192831)
  }

  // 横板と横板の間の立ち上がり。いちばん上の段では館内の橙色が隙間から見えていた。
  for(const [a,b,z,y] of fins)for(const [p,q,w,,h] of fins){
    if(Math.abs(w-z-2)>.1)continue
    const l=Math.max(a,p)+.05,r=Math.min(b,q)-.05
    if(r-l>.3)support((l+r)*.5,(h+y)*.5,z-.30,r-l,y-h+.03,.03,0x2c5f6c)
  }
  // 既存モデルの段上にある幅 3.04 m の腰掛け状の箱。通路側小口の足元灯。
  for(const [x,y,z] of [[-6.019,1.945,39.012],[6.559,2.245,37.012],[-10.565,2.545,35.012],
      [5.594,2.845,33.012],[-7.55,3.146,31.012],[4.608,3.445,29.012],
      [-5.515,3.746,27.011],[3.063,4.346,25.011],[-8.04,4.996,23.011],
      [-9.065,6.196,19.011],[9.093,6.796,17.011]]){
    const side=Math.sign(x)
    detail(x-side*.007,y+.102,z-.246,.017,.103,.29,0xc4cac6)
    emit(x-side*.017,y+.098,z-.246,.007,.045,.225,white)
  }

  // 右の開口と欄間の枠。段下の既存の斜面に載せる。
  function jamb(u,y,w,h){
    const t=Math.atan2(.52619,.8502)
    support(9.793+Math.cos(t)*u+.017*Math.sin(t),y,18.373-Math.sin(t)*u+.017*Math.cos(t),w,h,.057,0xb9b8b3,t)
  }
  for(const x of [.032,2.97,4.016])jamb(x,2.578,.064,5.156)
  jamb(2.024,3.476,4.048,.115)
  jamb(2.024,5.124,4.048,.064)
  // 戸の前の濃い紺の足拭き。大きさと位置は写真から逆算した値で、誤差は約0.3m
  {const t=Math.atan2(.52619,.8502),u=1.10,v=.85
    support(9.793+.8502*u+.52619*v,.012,18.373-.52619*u+.8502*v,1.5,.016,.86,0x23262f,t)}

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
  const rowsAt=new T.Vector2()
  g.traverse(o=>{if(o.material===glowing)o.onBeforeRender=r=>{glowing.uniforms.lineRows.value=r.getRenderTarget?.()?.height||r.getDrawingBufferSize(rowsAt).y}})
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
  return {walkable,boundary,level,update,split,stairs}
}
