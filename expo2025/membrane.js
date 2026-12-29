import {readModel,modelSignal} from './resources.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {field,optics} from './silver.js'
import {instrument,lettering} from './throat.js'
import {scoreLights} from './null2-display.js'
import {gallery} from './portalGlass.js'
import {drive,panelTag} from './null2-motion.js'
import {annexReading} from './null2-annex.js'
import {reading} from './null2-clock.js'
import {adaptiveSkin} from './knock.js'
import {sheetVertex} from './null2-sheet.js'
import {unpack} from './data.js'
const V=(...a)=>new T.Vector3(...a)
const origin=V(-16.434,0,150.559)
const common=air+optics
export async function mirrorPavilion(renderer,scene,light,mobile,film,ground){
  const [observed,silver]=await Promise.all([readModel('model/iris.json'),field()])
  const applyLight=scoreLights(observed)
  // model/irises.dat の有音4面の中心だけは最初から保持し、遠景でも音源位置を変えない。
  const horns=[
    [-19.071082373577315,9.300508201122284,149.35041903864075],
    [-28.545741902138097,6.294336140155792,142.87688350815216],
    [-17.337159920214134,2.2729717567563057,157.84428994216208],
    [-25.466843670243193,4.246905967593193,146.1745777457315]
  ]
  const table=new Map()
  const probe=V(-31.56,4.19,158.43)
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const makeTarget=()=>new T.WebGLCubeRenderTarget(mobile?256:film?1024:512,{type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const cube=makeTarget()
  const camera=new T.CubeCamera(.12,6500,cube)
  camera.position.copy(probe)
  const group=new T.Group()
  group.name='null²　固定のホルン・鏡面と駆動膜'
  const uniforms={...light.uniforms,annexAmount:wrap(0),silverField:wrap(silver),secondaryLED:light.uniforms.hornSignal,logotype:wrap(lettering()),letter:wrap(0),twists:wrap(new T.Vector4()),eastTwists:wrap(new T.Vector4()),
    singleTravel:wrap(V()),singleTilt:wrap(V()),strokes:wrap(Array.from({length:4},()=>new T.Vector4())),flexion:wrap(Array.from({length:4},()=>new T.Vector4())),localScene:wrap(cube.texture),origin:wrap(probe)}
  scene.add(group);group.visible=false
  // 近景の切替時は待っている区画だけを離脱させる。通信は一度だけで、全体の停止時には中断。
  // 別の館へ移ったままなら展開済みのバイト列だけを短時間で手放し、立体は作らない。
  let prepared=false,packet=null,expiry
  function forget(){
    packet=null
    clearTimeout(expiry)
  }
  modelSignal.addEventListener('abort',forget,{once:true})
  async function prepare(signal){
    if(prepared||signal?.aborted||modelSignal.aborted)return
    if(!packet){
      const job=packet=unpack('irises',modelSignal)
      job.then(()=>{
        if(job===packet)expiry=setTimeout(forget,12000)
      },()=>{if(job===packet)forget()})
    }
    let array,leave
    try{
      array=signal?await Promise.race([packet,new Promise(done=>{
        leave=()=>done(null)
        signal.addEventListener('abort',leave,{once:true})
      })]):await packet
    }finally{
      if(leave)signal.removeEventListener('abort',leave)
    }
    if(!array||prepared||signal?.aborted||modelSignal.aborted)return
    forget()
    const dv=new DataView(array)
    const size=dv.getUint32(0,true)
    const {tags,meshes}=JSON.parse(new TextDecoder().decode(new Uint8Array(array,4,size)))
    // 読みかけの配列から一部だけを会場に足すと再取得時に重複する。先に終端まで照合。
    const bytes=n=>{
      if(!Number.isSafeInteger(n)||n<0)throw Error('null² の形状データ件数')
      return n
    }
    let offset=4+size,end=offset
    for(const [,n] of tags)end+=bytes(n)
    for(const [,n,m] of meshes)end+=36*bytes(n)+2*bytes(m)
    if(end!==array.byteLength)throw Error('null² の形状データ長')
    const parts=new T.Group(),mappings=[]
    for(const [name,n] of tags){
      mappings.push([name,new Uint8Array(array,offset,n).slice()]);offset+=n
    }
    for(const [id,count,total,direction,focus,radius] of meshes){
      const geometry=new T.BufferGeometry()
      const raw=offset%4?new Float32Array(array.slice(offset,offset+count*36)):new Float32Array(array,offset,count*9)
      offset+=count*36
      const points=new Float32Array(count*3),normals=points.slice(),params=points.slice()
      const v=(-.367)**2+.93**2
      for(let i=0,p=0;i<raw.length;i+=9,p+=3){
        const x=raw[i],z=raw[i+2]
        points[p]=origin.x+(-.367*x-.93*z)/v
        points[p+1]=raw[i+1]
        points[p+2]=origin.z+(.93*x-.367*z)/v
        normals[p]=raw[i+3];normals[p+1]=raw[i+4];normals[p+2]=raw[i+5]
        params[p]=raw[i+6];params[p+1]=raw[i+7];params[p+2]=raw[i+8]
      }
      for(const [name,array] of [['position',points],['normal',normals],['mechanical',params]])geometry.setAttribute(name,new T.BufferAttribute(array,3))
      geometry.setIndex(new T.BufferAttribute(new Uint16Array(array.slice(offset,offset+total*2)),1));offset+=total*2
      instrument(parts,uniforms,common,geometry,id,direction,focus,radius)
    }
    for(const [name,value] of mappings)table.set(name,value)
    group.add(...parts.children)
    prepared=true
  }
  if(film)await prepare()
  const mirror=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms,vertexShader:vert,
    fragmentShader:varying+common+`
      #ifdef ACTUATOR
        varying vec3 rest,axisN;
      #endif
      void main(){
        if(P.y<captureFloor)discard;
        #ifdef ACTUATOR
          vec2 here=rest.xz-vec2(-16.434,150.559);
        #else
          vec2 here=P.xz-vec2(-16.434,150.559);
        #endif
        vec2 uv=vec2(dot(here,U0),dot(here,V0));
        #ifdef ACTUATOR
          vec3 normal0=normalize(cross(dFdx(rest),dFdy(rest)));
        #else
          vec3 normal0=normalize(cross(dFdx(P),dFdy(P)));
        #endif
        vec2 dir=abs(dot(normal0.xz,U0))<.703?U0:V0;
        bool vertical=abs(normal0.y)<.5;
        if(vertical&&P.y<2.228){
          if(abs(uv.y+.038)<.015&&abs(uv.x+4.069)<.97)discard;
          if(abs(uv.x-.981)<.012&&abs(uv.y+13.03)<.985)discard;
        }
        bool faceU=abs(dot(normal0.xz,U0))>.703;
        #ifndef ACTUATOR
          // 別棟中央とホルン5左の吊り面。境界をまたぐ三角形の隣接部を残す。
          if(vertical&&!faceU&&abs(uv.y+.039)<.012&&uv.x>.991&&uv.x<2.95&&P.y>2.231&&P.y<4.061)discard;
          if(vertical&&!faceU&&abs(uv.y-12.106)<.018&&uv.x> -23.&&uv.x< -19.03&&P.y>.25&&P.y<4.468)discard;
        #endif
        float side=faceU?uv.y:uv.x-1.;
        vec2 local=vec2(side,P.y-.25);
        if(!vertical)local=vec2(uv.y,uv.x-1.);
        float wide=4.024;
        if(P.y>8.32||(uv.x< -3.05&&uv.y<-.13&&P.y>4.36))wide=8.057;
        if(uv.x>9.2||uv.y>16.2||P.y<2.28&&uv.y<-.06&&uv.x< -6.)wide=2.016;
        #ifdef ACTUATOR
          if(faceNumber>2.5&&faceNumber<3.5){
            wide=4.01;
            local=(vec2(uv.x,P.y)-vec2(-5.04,4.33))*wide/vec2(4.05,3.94);
          }
          if(faceNumber>4.5){
            wide=2.016;
            local=vec2((uv.x-.991)/1.959,(rest.y-2.231)/1.83)*wide;
          }else if(faceNumber>3.5){
            wide=4.024;
            local=vec2((uv.x+23.)/3.97,(rest.y-.25)/4.218)*wide;
          }
        #endif
        #ifndef ACTUATOR
          // 224-0・224-4。60-2の庇底（40・41）だけを奥行方向の二枚に分ける。
          if(!vertical&&abs(P.y-4.468)<.006&&uv.x> -23.01&&uv.x< -19.02&&uv.y>12.10&&uv.y<14.13){
            local=wide*(uv-vec2(-22.999,12.106))/vec2(3.972,1.007);
          }
        #endif
        #ifndef ACTUATOR
          // 60-2 西北西の下段。張り出しの下で中央区画だけに反射の座標を合わせる。
          if(vertical&&!faceU&&abs(uv.y-12.106)<.018&&uv.x> -25.05&&uv.x< -15.03&&P.y<4.47){
            vec2 target=vec2((uv.x+23.)/3.97-6.,(P.y-.25)/4.218)*wide;
            float region=smoothstep(-25.036,-23.,uv.x)*(1.-smoothstep(-19.03,-15.048,uv.x));
            local=mix(local,target,region);
          }
        #endif
        vec2 coord=fract(local/wide)*2.-1.;
        vec2 d=abs(coord);
        float sideDist=max(d.x,d.y);
        float w=max(.00012,.64*fwidth(sideDist));
        float edge=1.-smoothstep(.996-w,.996+w,sideDist);
        #ifdef ACTUATOR
          // 折り返す前の膜座標で画素幅を測り、継ぎ目と重なる長さを両軸で積算。
          vec2 halfPixel=max(fwidth(local)/wide,vec2(.00006));
          vec2 offset=1.-d;
          vec2 overlap=max(vec2(0.),min(offset+halfPixel,vec2(.004))-max(offset-halfPixel,vec2(-.004)));
          vec2 clearPart=1.-clamp(overlap/(2.*halfPixel),0.,1.);
          edge=clearPart.x*clearPart.y;
        #endif
        vec2 cell=floor(local/wide);
        float phase=dot(cell,vec2(3.7,5.2));
        // 未観測の平面には周期的な擬似変形を与えない。
        vec2 twist=coord*(.019*exp(-39.*(1.-d))+.0061*(1.-d.yx*d.yx));
        twist+=.00088*sin(local*vec2(8.,3.71)+phase);
        #ifdef ACTUATOR
          normal0=normalize(axisN);
          twist*=.25;
        #endif
        vec3 normal=normalize(normal0+vec3(twist.x*dir.x,twist.y,twist.x*dir.y)*(vertical?1.:.19));
        #ifndef ACTUATOR
        if(annexAmount>0.&&abs(uv.y-12.106)<.018&&abs(dot(normal0.xz,V0))>.99){
          vec2 slope=annexSlope(vec3(uv.x,P.y,uv.y))*sign(dot(normal0.xz,V0));
          normal=normalize(normal+vec3(slope.x*U0.x,slope.y,slope.x*U0.y));
        }
        #endif
        vec3 col=reflectCity(P,normal,.26+.45*pow(sideDist,8.));
        vec3 silver=vec3(.489,.519,.56);
        col=mix(silver*.12,col,edge);
        #ifdef ACTUATOR
          vec2 point=vec2(faceNumber<1.5?uv.y:uv.x,rest.y);
          float contact=contactEdge(point,faceNumber);
          float span=max(.0005,fwidth(contact));
          // 接合跡が見える範囲だけ縁の反射を分ける。寸法は投影径からの近似。
          float rim=(1.-smoothstep(.002,.006+span*.58,abs(contact)))*sat(.009/span);
          float centre=1.-smoothstep(-.007-span,.0+span,contact);
          col=mix(col,silver*.82,centre*.24);
          col=mix(col,contact<0.?silver*1.1:silver*.084,rim*.87);
        #endif
        float entrance=(1.-smoothstep(3.93,7.36,P.y))*(1.-smoothstep(7.,12.,length(uv-vec2(0.,.5))));
        vec3 reflected=reflect(normalize(P-cameraPosition),normal);
        float thin=exp(-pow(abs(reflected.y-.036)*31.,2.))+.46*exp(-pow(abs(reflected.y+.173)*13.,2.));
        col+=night*edge*(.06+.136*entrance)*(.05+.52*thin)*vec3(.804,.683,.52);
        col+=night*entrance*vec3(.043,.072,.116)*(.188+.352*edge);
        if(!vertical)col*=.74;

        float cornice=1.-smoothstep(.004,.012,min(abs(local.x-2.*floor(local.x/2.+.5)),abs(local.y-2.*floor(local.y/2.+.5))));
        float lower=1.-smoothstep(3.4,8.,P.y);
        col+=vec3(.052,.071,.108)*night;
        col+=(vec3(.027,.036,.044)+.014*phase/19.)*night*lower;
        #ifdef ACTUATOR
          if(faceNumber>2.5&&faceNumber<3.5){
            float dist=abs(fract((P.y-4.33)*1.26904+.5)-.5)*.788;
            float px=max(.0001,fwidth(P.y));
            float part=(1.-smoothstep(.0018,.0032+.6*px,dist))*sat(.0034/px);
            col*=1.-part*.73;
            cornice=0.;
          }
        #endif
        col*=1.-cornice*.17*(1.-smoothstep(.008,.066,length(fwidth(local))));
        if(P.y<.047)col=vec3(.033,.036,.041);
        gl_FragColor=vec4(haze(col*.967,P),1.);
      }
    `
  })
  const movingMaterial=new T.ShaderMaterial({
    defines:{ACTUATOR:1},side:T.DoubleSide,uniforms,vertexShader:sheetVertex,fragmentShader:mirror.fragmentShader
  })
  const patches=adaptiveSkin(group,mobile,movingMaterial)
  const {reflect}=gallery(scene,light,uniforms,common,ground)
  let last='',frame=-1,extraSkin=null
  function makeExtraSkin(){
    if(extraSkin)return
    const positions=[],panels=[],indices=[]
    const norm=.367*.367+.93*.93
    function grid(panel,n,u0,width,y0,height,v0,slope){
      const first=panels.length
      for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
        const u=u0+width*x/n,v=v0+slope*x/n
        positions.push(origin.x+(-.367*u-.93*v)/norm,y0+height*y/n,origin.z+(.93*u-.367*v)/norm)
        panels.push(panel)
        if(x<n&&y<n){
          const i=first+y*(n+1)+x
          indices.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1)
        }
      }
    }
    grid(4,mobile?48:96,-23,3.97,.25,4.218,12.106,0)
    // Fの既存面はu方向に僅かに傾く。外周を固定し、Eと同じ描画にまとめる。
    grid(5,mobile?24:48,.991,1.959,2.231,1.83,-.038,-.002)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('panel',new T.Float32BufferAttribute(panels,1))
    geometry.setIndex(indices)
    geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.2
    extraSkin=new T.Mesh(geometry,movingMaterial)
    extraSkin.name='null² 別棟と吊り面の可動膜（深さ推定）'
    group.add(extraSkin)
  }
  function split(items){
    for(const m of items){
      // 60-4。224-0・1で床から離れる西北西の鏡下端。下面と側面の共有位置を一緒に上げる。
      const pos=m.geometry.attributes.position
      const rim=m.userData.label==='3-60-0'?[30930,31153,31155,31228]:
        !m.userData.label&&m.geometry.index.count===489?[62,69]:null
      if(rim&&rim.every(i=>Math.abs(pos.getY(i)+.026)<.003&&
        Math.abs((pos.getX(i)+16.434)*.93+(pos.getZ(i)-150.559)*.367+16.184)<.012)){
        for(const i of rim)pos.setY(i,.405)
        pos.needsUpdate=true
      }
      const mapping=table.get(m.userData.label)
      if(!mapping)continue
      const g=m.geometry,index=g.index.array
      if(mapping.length*3!==index.length)throw Error('鏡面パッチの索引が一致しません')
      const other=[],metal=[]
      for(let i=0;i<mapping.length;i++){
        const tag=panelTag(mapping[i],g.attributes.position,index,i*3)
        if(tag>=8)patches.face(g.attributes.position,index,i*3,tag-8)
        if(tag>1)continue
        const dest=tag===1?metal:other
        dest.push(index[i*3],index[i*3+1],index[i*3+2])
      }
      if(!metal.length)continue
      g.setIndex(other.concat(metal));g.clearGroups()
      g.addGroup(0,other.length,0)
      g.addGroup(other.length,metal.length,1)
      m.material=[m.material,mirror]
    }
    patches.finish()
    makeExtraSkin()
    last='';face=0;pending=null
    if(!front)warm=new Uint8Array(6)
  }
  // 携帯では、表示中の6面を残したまま次の景色を1面ずつ撮る。
  // 初回だけは映り込みがそろうまで区画の遠景をそのまま見せる。
  let front=null,back=cube,face=0,collecting='',pending=null
  function showDetail(on){
    for(const m of pending.lo)m.visible=!on
    for(const m of pending.hi)m.visible=on
  }
  // 初めて鏡面に入る背後の材質を、6方向のうち次に使う分だけ先にリンクする。
  // 入力と表示を止めず、完成した6面の切り替え・寸法・反射時刻は従来と同じ。
  const parallel=mobile&&renderer.isWebGLRenderer&&renderer.extensions.has('KHR_parallel_shader_compile')
  // 初回の六面が未完成のまま離れた場合、旧訪問の完了通知は旧配列にだけ返す。
  let warm=new Uint8Array(6)
  const linking=new Set()
  function preparedFace(view){
    if(!parallel||front||warm[face]===2)return true
    if(warm[face]===1)return false
    const slot=face,visit=warm
    const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
    const batch=new T.Group()
    scene.traverseVisible(m=>{
      if(m.material&&m.layers.test(view.layers)&&(m.isMesh||m.isLine||m.isPoints)&&
        (!m.frustumCulled||frustum.intersectsObject(m)))batch.children.push(m)
    })
    visit[slot]=1
    const job=renderer.compileAsync(batch,view,scene).then(()=>{visit[slot]=2},e=>{
      visit[slot]=e?.linkPending?0:2
      if(!modelSignal.aborted)console.warn('鏡面の先行準備',e)
    })
    linking.add(job)
    job.then(()=>linking.delete(job))
    return false
  }
  function captureFace(){
    if(!back)back=makeTarget()
    const target=renderer.getRenderTarget(),index=renderer.getActiveCubeFace()
    const level=renderer.getActiveMipmapLevel(),xr=renderer.xr.enabled
    const texture=back.texture,mips=texture.mipmapsAutoUpdate
    if(camera.coordinateSystem!==renderer.coordinateSystem){
      camera.coordinateSystem=renderer.coordinateSystem
      camera.updateCoordinateSystem()
    }
    camera.updateMatrixWorld(true)
    try{
      renderer.xr.enabled=false
      texture.mipmapsAutoUpdate=face===5&&mips
      renderer.setRenderTarget(back,face)
      if(!preparedFace(camera.children[face]))return false
      renderer.render(scene,camera.children[face])
    }finally{
      texture.mipmapsAutoUpdate=mips
      renderer.setRenderTarget(target,index,level)
      renderer.xr.enabled=xr
    }
    if(++face<6)return false
    face=0
    texture.needsPMREMUpdate=true
    uniforms.localScene.value=texture
    const previous=front
    front=back;back=previous
    return true
  }
  // b60 の固定鏡・ホルン・可動膜と、同じ反射を使う入口・北西のガラスを囲む。
  // 原点からの u,v と x,z の範囲を使用。水面や路面に映す際も水平成分は共通。
  // 最大1.184倍の投影幅に余裕を足し、
  // 視点が外側にあり、四隅の光線が全てさらに外へ進む場合だけ省く。
  function lookingAway(view){
    if(!view.isPerspectiveCamera||view.parent||view.view?.enabled)return false
    const p=view.projectionMatrix.elements
    if(p[8]||p[9]||!(p[0]>0&&p[5]>0))return false
    view.updateMatrixWorld()
    const m=view.matrixWorld.elements,x=m[12]-origin.x,z=m[14]-origin.z
    function outside(a,b,lo,hi){
      const d=a*x+b*z
      if(d>=lo&&d<=hi)return false
      const forward=-(a*m[8]+b*m[10])
      const span=1.2*(Math.abs(a*m[0]+b*m[2])/p[0]+Math.abs(a*m[4]+b*m[6])/p[5])
      return d<lo?forward+span<-.001:d>hi&&forward-span>.001
    }
    return outside(-.367,.93,-25.5,15.5)||outside(-.93,-.367,-20.5,20.5)||
      outside(1,0,-16.6,20.9)||outside(0,1,-28.2,21.8)
  }
  function update(view,sec,tile){
    const state=reading(sec,light.uniforms.night.value>.5)
    uniforms.letter.value=applyLight(light.uniforms.hornSignal.value,state)
    drive(state,uniforms)
    uniforms.annexAmount.value=state.scene===5?annexReading(state.second):0
    group.visible=!!tile?.hi
    if(!group.visible){
      face=0;pending=null
      if(mobile&&back&&front){back.dispose();back=null}
      return
    }
    const u=light.uniforms
    const key=[u.night.value,u.dream.value,u.rain.value,Math.round(u.after.value*13),Math.round(u.dusk.value*10),Math.round(u.sun.value.x*10)].join('.')
    if(!face&&key===last){
      if(Math.abs(sec-frame)<(film?4:6))return
      // 初回・再入場・光の変化・撮影途中は従来通り。最後の完了時刻を進めず、
      // 同じ夜景の定期更新は振り向いた最初の枠から再開する。
      if(mobile&&!film&&front&&u.night.value>.5&&lookingAway(view))return
    }
    if(key!==collecting){collecting=key;face=0}
    if(mobile&&!front){
      // チェコ館と null² は同じ区画。螺旋回廊の近くでは、隣館の鏡面を
      // 6方向とも準備する間も、取り付けたガラスと回廊を描き続ける。
      const {x,z}=view.position
      const radius=Math.hypot(x-17.94,z-157.15)
      // マルタ館も同じ区画。映像が始まる距離に入ったら、開いた戸・欄間を遠景の閉じた面に戻さない。
      // 引いた画角でも、視線の中心がマルタ館正面にある間は取得済みの近景を保つ。
      const mx=x-37.26,my=view.position.y-3,mz=z-171.69,axis37=view.matrixWorld.elements
      const dist37=mx*mx+my*my+mz*mz,along37=mx*axis37[8]+my*axis37[9]+mz*axis37[10]
      const maltaNear=tile.hi.maltaTransomOrder&&(dist37<=38*38||(along37>0&&dist37-along37*along37<8.3*8.3))
      const court=radius<=24&&radius<Math.hypot(x-origin.x,z-origin.z)||maltaNear
      // 同じ区画60のマルタ館と国際機関館側でも、鏡の初回撮影で来場者の前に遠景を戻さない。
      const entrance=court||tile.boxes?.[0]?.containsPoint(view.position)||tile.boxes?.[6]?.containsPoint(view.position)
      if(!pending&&!entrance)pending={lo:tile.lo,hi:tile.hi.filter(m=>m.visible)}
      if(pending){
        showDetail(true)
        if(entrance)pending=null
      }
    }
    const old=u.wetMirror.value,level=u.wetLevel.value
    u.wetMirror.value=null;u.wetLevel.value=-100
    reflect.visible=mirror.visible=group.visible=false
    try{
      if(mobile){
        if(!captureFace())return
        pending=null
      }else camera.update(renderer,scene)
      // 切り替え時は前の時刻の鏡面や遠景を残像にしない。
      const changed=mobile&&last!==key
      last=key;frame=sec
      return changed
    }finally{
      if(pending)showDetail(false)
      reflect.visible=group.visible=!pending
      mirror.visible=true
      u.wetMirror.value=old;u.wetLevel.value=level
    }
  }

  return {split,update,prepare,group,horns,reflect,linking,get firstReflection(){return !!pending&&!front}}
}
