import * as T from './lib/three.module.min.js'
import {record,within} from './ext-l-ink.js'
import {air,shade,vert,varying,wrap} from './light.js'

const X=-21.232,Z=110.809,Y=.778,deg=Math.PI/180
// 大阪の水平日時計。北を盤の上に取り、目盛りは等角に割らない。
// 盤の文字・目盛りと針の文字は1枚の濃度図を共用する。
function lettering(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=1152
  const ctx=record(canvas)
  ctx.fillStyle='#000'
  ctx.fillRect(0,0,1024,1152)
  ctx.translate(512,512)
  ctx.strokeStyle=ctx.fillStyle='#fff'
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(let i=-42;i<=42;i++){
    const h=i*2.5*deg
    const theta=Math.atan2(Math.sin(34.65*deg)*Math.sin(h),Math.cos(h))
    ctx.save()
    ctx.rotate(theta)
    ctx.lineWidth=i%6===0?4.7:i%3===0?2.25:1.54
    ctx.beginPath();ctx.moveTo(0,-228);ctx.lineTo(0,-424);ctx.stroke()
    if(i%6===0){
      ctx.font='bold 44px Arial,sans-serif'
      ctx.fillText(String(12+i/6),0,-455,43)
    }
    ctx.restore()
  }
  ctx.font='bold 74px Georgia,serif';ctx.fillText('SEIKO',0,112,268)
  ctx.font='18px Arial,sans-serif';ctx.fillText('Horizontal Sundial',0,181)
  ctx.font='13px sans-serif';ctx.fillText('水平型日時計',0,201)
  ctx.textAlign='left';ctx.fillText('均時差表',-205,228)
  // 見本で確認できる表組。個々の分秒は写真から判別できない。
  ctx.lineWidth=1.61
  ctx.strokeRect(-205,240,410,146)
  ctx.lineWidth=.73
  for(let i=1;i<36;i++)ctx.fillRect(-205+410*i/36,240,.84,146)
  for(let i=1;i<12;i++)ctx.fillRect(-205,240+146*i/12,410,.84)
  ctx.textAlign='center'
  ctx.fillStyle='#fff'
  ctx.setTransform(1,0,0,1,0,0)
  ctx.font='56px sans-serif';ctx.fillText('日　時　計',262,1086)
  ctx.font='35px Arial,sans-serif';ctx.fillText('Horizontal Sundial',626,1089)
  const rgba=ctx.getImageData(0,0,1024,1152).data
  const data=new Uint8Array(1024*1152)
  for(let i=0;i<data.length;i++)data[i]=rgba[i*4]
  canvas.width=canvas.height=1
  const texture=new T.DataTexture(data,1024,1152,T.RedFormat)
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.anisotropy=4
  texture.needsUpdate=true
  return texture
}

// G空間の06OC95981D。高さごとに腕木・文字盤・土を分け、器は回転面に緩い凹凸を付ける。
function makeClock(){
  const xyz=[],normals=[],uv=[],index=[]
  function append(g,mode){
    const start=xyz.length/3,p=g.attributes.position,n=g.attributes.normal
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      xyz.push(x,y,z)
      normals.push(n.getX(i),n.getY(i),n.getZ(i))
      uv.push(mode,g.attributes.uv.getY(i))
    }
    if(g.index)for(const i of g.index.array)index.push(start+i)
    else for(let i=0;i<p.count;i++)index.push(start+i)
    g.dispose()
  }
  const shape=[[.001,-.012],[.356,-.012],[.356,.103],[.376,.123],[.391,.153],[.492,.211],
    [.583,.269],[.656,.322],[.728,.374],[.78,.415],[.812,.477],[.856,.527],[.887,.574],
    [.919,.624],[.944,.673],[.956,.71],[.956,.728],[.948,.751],[.93,.77],[.904,.777],[.871,.777]]
  const body=new T.LatheGeometry(shape.map(([r,y])=>new T.Vector2(r,y)),96)
  const p=body.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=Math.atan2(z,x)
    const scale=1+Math.min(1,Math.max(0,(y-.104)*2))*(.019*Math.cos(6*t-2.6)+.013*Math.sin(5*t-.2)+.006*Math.sin(t))
    p.setXYZ(i,x*scale,y,z*scale)
  }
  body.computeVertexNormals()
  append(body,2)
  append(new T.CircleGeometry(.91,96).rotateX(-Math.PI/2).translate(0,Y+.002,0),0)
  const outline=new T.Shape()
  outline.moveTo(.018,Y-.001)
  outline.lineTo(-1.104,1.564)
  outline.quadraticCurveTo(-1.195,1.609,-1.17,1.508)
  outline.lineTo(-1.086,1.371)
  outline.bezierCurveTo(-1.041,1.31,-1.151,1.294,-1.087,1.233)
  outline.bezierCurveTo(-1.048,1.194,-.966,1.215,-.989,1.128)
  outline.lineTo(-1.023,1.017)
  outline.quadraticCurveTo(-1.051,.941,-.987,.942)
  outline.bezierCurveTo(-.749,.97,-.546,.901,-.32,Y-.001)
  outline.closePath()
  const fin=new T.ExtrudeGeometry(outline,{depth:.047,steps:1,curveSegments:8,bevelThickness:.007,bevelSize:.006,bevelSegments:3})
  fin.translate(0,0,-.0235).rotateY(-Math.PI*.5).rotateY(.014)
  append(fin,1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

// セイコーの発表と会場写真で確認できる青緑の内照。発光の波形と時報の長さは近似。
export function jellyClock(scene,light){
  const pulse=wrap(0)
  const material=new T.ShaderMaterial({
    uniforms:{...light.uniforms,ink:wrap(lettering()),pulse},
    vertexShader:vert,fragmentShader:varying+air+shade+`
    uniform sampler2D ink;
    uniform float pulse,captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 p=P-vec3(-21.232,0.,110.809);
      vec3 n=normalize(toolNormal);
      vec3 v=normalize(cameraPosition-P);
      float view=max(0.,dot(v,n));
      float edge=pow(clamp(1.-view,0.,1.),2.7);
      float direct=max(0.,dot(sun,n))*lightAt(P,n);
      float sky=smoothstep(-.95,.43,n.y);
      float on=max(night,after);
      float wave=sin(p.x*3.8+p.z*1.8+time*.636)*.27+sin(4.6*p.z-time*.473)*.19;
      vec3 led=mix(vec3(.061,.364,.916),vec3(.013,.884,.637),.5+wave);
      led*=.895+.088*sin(time*1.75)+.457*pulse;
      vec3 base=vec3(.938,.949,.972);
      float glow=.04;
      if(U.x<.5){
        float mark=texture2D(ink,vec2(.5+p.x/1.859,(.5+p.z/1.859)*.888889)).r;
        base=mix(vec3(.435,.463,.506),vec3(1.),mark);
        glow=.045+mark*.38;
      }else if(U.x<1.5){
        // 針の東西面では文字の送り方向も反転させる。
        float side=n.x<0.?1.:-1.;
        vec2 q=vec2((p.z+.693)*.821-(p.y-1.135)*.571,(p.z+.693)*.571+(p.y-1.135)*.821);
        vec2 t=vec2(.5+side*q.x/.866,(1088.-q.y*1120.)/1152.);
        float mark=texture2D(ink,t).r;
        if(abs(n.x)>.97&&abs(t.x-.5)<.5&&abs(q.y)<.05)base=mix(base,vec3(.094,.138,.224),mark);
        glow=.51;
      }else{
        float baseEdge=smoothstep(.116,.28,p.y);
        base*=.69+.31*baseEdge;
        glow=(.87+.26*edge+.16*wave)*baseEdge;
      }
      vec3 tint=vec3(.46,.5,.59)*(.65+.35*sky)+vec3(.611,.56,.485)*direct;
      vec3 day=base*tint+vec3(.051,.073,.121)*edge;
      day+=vec3(.13,.125,.106)*pow(max(0.,dot(reflect(-sun,n),v)),28.)*direct;
      // 225-0。白い受けの回り込みと盤面の淡い目盛り。内照の基準色は変えない。
      if(U.x<.5){
        float scale=clamp((base.r-.435)/.565,0.,1.);
        vec3 porcelain=mix(vec3(.742,.767,.842),vec3(.911,.932,.978),scale);
        day=porcelain*(.962+.038*sky+.051*direct)+vec3(.026,.029,.036)*edge;
      }else if(U.x>1.5){
        vec3 bounce=vec3(.786,.783,.816)*(.87+.13*sky);
        day=max(day,bounce*base+vec3(.114,.105,.107)*edge);
      }
      vec3 nightColor=vec3(.189,.199,.272)*base+led*glow*base;
      gl_FragColor=vec4(haze(mix(day,nightColor,on),P),1.);
    }`
  })
  within(material,'ink',material.uniforms.ink.value.image)
  const clock=new T.Mesh(makeClock(),material)
  clock.name='クラゲ館 セイコー クラゲ日時計'
  clock.position.set(X,0,Z)
  scene.add(clock)
  let lastHour,hit=-20
  function update(eye){
    clock.visible=clock.position.distanceToSquared(eye)<153**2
    const h=light.sceneHour,t=light.uniforms.time.value
    if(lastHour!==undefined&&h>lastHour&&h-lastHour<.08&&Math.floor(h)>Math.floor(lastHour))hit=t
    lastHour=h
    const elapsed=t-hit
    pulse.value=elapsed>0&&elapsed<4?Math.sin(Math.PI*elapsed/4):0
  }
  const blocked=(x,z)=>(x-X)**2+(z-Z)**2<1.101**2||(Math.abs(x-X)<.173&&z>Z-1.31&&z<=Z)
  return {update,blocked}
}
