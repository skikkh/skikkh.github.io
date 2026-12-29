import {finePattern} from './fine-pattern.js'
import {eastLanternLight} from './east-lantern.js'
import {readModel} from './resources.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {batch} from './scenery.js'
import {overLiftLanding} from './escalators.js'
const tau=2*Math.PI
const V=(...args)=>new T.Vector3(...args)
const cylinder=(n=10)=>new T.CylinderGeometry(.5,.5,1,n)

// 70 mm の開口を持つステンレス網。遠方は1画素内の被覆率を積分してちらつきを抑える。
export function webnet(light){
  const net=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+finePattern+`
  float wire(float x,float size){
    float w=strandWidth(x);
    // 1画素未満の菱網は手前と奥の線が重なる。実寸を解像する近景と周期平均は残す。
    float unresolved=smoothstep(size,2.*size,w)*(1.-smoothstep(.12,.7,w));
    return strand(x,size*(1.-.27*unresolved),w);
  }
  void main(){
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    float r=length(P.xz);
    float angle=atan(P.z,P.x);
    float s=angle*51.328*.999;
    float d=distance(P,cameraPosition);
    vec2 weave=vec2(s*89.7625,P.y/.12124);
    if(r>332.)weave.x=angle*765.944;
    else if(r<309.)weave.x=angle*698.723;
    float a=wire(weave.x+weave.y,.0124);
    float b=wire(weave.x-weave.y,.0124);
    float cable=wire(weave.x/32.,.00112);
    float metal=.05+max(a,b)*.43;
    float opacity=1.-(1.-a)*(1.-b)*(1.-cable);
    vec3 color=vec3(.388,.371,.351)*(.69+.37*max(0.,dot(n,sun)))+metal*.21;
    color=mix(color,vec3(.34,.244,.151)+vec3(.24,.173,.121)*metal,max(night,after));
    if(P.y<10.9){
      color=mix(vec3(.49,.487,.458),vec3(.25,.193,.115),night);
      opacity=.74;
    }
    gl_FragColor=vec4(haze(color,P),opacity);
  }`})
  net.forceSinglePass=true
  return net
}
export function incandescent(light,value=[1.,.822,.619],power=1.56,off=.69){
  return new T.ShaderMaterial({uniforms:{...light.uniforms,lamp:wrap(V(...value)),watt:wrap(power),unlit:wrap(off)},vertexShader:vert,
    side:T.DoubleSide,fragmentShader:varying+air+`
    uniform vec3 lamp;
    uniform float watt,unlit;
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      float on=max(night,smoothstep(.022,.792,after));
      float l=.41+.59*abs(dot(normalize(cameraPosition-P),n));
      vec3 offColor=vec3(.74,.742,.716)*unlit*(.61+.63*sat(dot(sun,n))+.31*l);
      vec3 value=mix(offColor,lamp*watt*(l*.845+.155),on);
      gl_FragColor=vec4(haze(value*col,P),1.);
    }`})
}
function beacons(scene,light,lights){
  const res=wrap(900)
  const mat=new T.ShaderMaterial({
    uniforms:{...light.uniforms,res},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    attribute vec3 radiance;
    attribute float size;
    uniform float res,night,after,captureFloor;
    varying vec3 energy;
    varying float radius;
    void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*v;
      float projected=res/projectionMatrix[0][0];
      float diameter=size*res*projectionMatrix[1][1]/max(1.,-v.z);
      gl_PointSize=clamp(diameter,4.,132.);
      radius=diameter;
      energy=radiance*max(night,smoothstep(.017,.71,after))*min(1.,diameter*.26);
      if(position.y<captureFloor||-v.z<.05)energy=vec3(0.);
    }`,
    fragmentShader:`
      varying vec3 energy;
      varying float radius;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float r2=dot(q,q);
        float point=min(.052+.042/max(.8,radius),.125);
        float center=exp(-r2/(point*point));
        float glow=(.133*exp(-r2*9.)+.024*exp(-r2*2.3))*(1.-smoothstep(.68,1.,r2));
        gl_FragColor=vec4(energy*(center+glow),1.);
      }`
  })
  const points=new T.BufferGeometry()
  const pos=[],sizes=[],tints=[]
  for(const [x,y,z,d,c] of lights){pos.push(x,y,z);sizes.push(d);tints.push(...c)}
  points.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  points.setAttribute('size',new T.Float32BufferAttribute(sizes,1))
  points.setAttribute('radiance',new T.Float32BufferAttribute(tints,3))
  const fly=new T.Points(points,mat)
  fly.renderOrder=9
  fly.onBeforeRender=renderer=>{const t=renderer.getRenderTarget();res.value=t?.height||renderer.domElement.height}
  scene.add(fly)
  return fly
}
// 実際の輪郭から押し出したチャンネル文字。裏側・柱と足の支えも作る。
export function channel(scene,letters,light){
  const lit=incandescent(light,[1.,.94,.818],1.534,1.26)
  const side=light.material(5,null,[.394,.401,.395])
  const cache={}
  return function type(label,at,normal,width,height,depth=.08,mat=lit){
    let [w,h,curves]=letters[label]
    const code=label+'-'+width+'-'+height
    if(!cache[code]){
      const segments=curves.filter(o=>o[0]?.length>=6).map(o=>{
        const paths=o.map(values=>{
          const pts=[]
          for(let j=0;j<values.length;j+=2)pts.push(new T.Vector2((values[j]/w-.5)*width,values[j+1]/h*height))
          return pts
        })
        const outer=new T.Shape(paths[0])
        outer.holes=paths.slice(1).map(p=>new T.Path(p))
        return outer
      })
      let g=new T.ExtrudeGeometry(segments,{depth,bevelEnabled:true,bevelSegments:1,bevelSize:Math.min(height*.009,.012),bevelThickness:depth*.13,steps:1})
      // 文字数に依存しない2回の描画にまとめる
      const runs=[[],[]]
      for(let gr of g.groups)for(let j=0;j<gr.count;j++)runs[gr.materialIndex].push(gr.start+j)
      g.clearGroups()
      g.setIndex(runs[0].concat(runs[1]))
      g.addGroup(0,runs[0].length,0);g.addGroup(runs[0].length,runs[1].length,1)
      cache[code]=g
    }
    const m=new T.Mesh(cache[code],[mat,side])
    m.position.copy(at);m.rotation.y=Math.atan2(normal.x,normal.z)
    scene.add(m)
    return m
  }
}
// RL-out32/33。地上の木格子は屋上の金網と同じ群に収録。旧面の位置・割付をそのまま使用。
function northTimberScreens(scene,light){
  const src=scene.children.find(m=>m.userData.group===200&&m.geometry?.index?.count===199076*3)?.geometry
  if(!src)return
  const begin=166456*3,end=195376*3,base=68782,count=11296
  const attr=src.attributes.position,old=src.index.array
  if(attr.itemSize!==3||attr.count<base+count||old[begin]===old[begin+1])return
  const indices=new Uint16Array(end-begin+18)
  for(let i=begin;i<end;i++){
    const j=old[i]-base
    if(j<0||j>=count)return
    indices[i-begin]=j
  }
  const pos=new Float32Array((count+12)*3),rgb=new Uint8Array(pos.length)
  pos.set(attr.array.subarray(base*3,(base+count)*3))
  for(let j=0;j<count;j++){
    const i=j*3,x=pos[i]+35.818,y=pos[i+1],z=pos[i+2]+331.39
    if(Math.abs(x)>5.64||Math.abs(z)>4.02||y<-.2||y>2.8)return
    const u=.99475*x-.1023*z,v=.1023*x+.99475*z
    // 既存の奥行約12cm。正面の木口と側面、奥の下地で明暗を分ける。
    const depth=Math.max(Math.abs(u)-5.17,Math.abs(v)-3.374)
    const along=Math.abs(u)>5.16?v:u
    const factor=(.95+.05*Math.sin(along*37))*(.74+.26*Math.min(1,Math.max(0,depth*8)))
    if(depth<-.015){
      rgb[i]=88;rgb[i+1]=54;rgb[i+2]=36
    }else{
      rgb[i]=161*factor;rgb[i+1]=70*factor;rgb[i+2]=33*factor
    }
  }
  // 700-3/4 柱の端の小掲示。白地、上の暗色部、下帯だけ。文字・記号は読めない。
  function plate(k,w,h,y,offset,color){
    const j=count+4*k
    for(let i=0;i<4;i++){
      const u=(i===0||i===3?-1:1)*w*.5
      pos.set([-30.844+.99475*u-.1023*offset,y+(i<2?-1:1)*h*.5,-335.736-.1023*u-.99475*offset],(j+i)*3)
      rgb.set(color,(j+i)*3)
    }
    indices.set([j,j+2,j+1,j,j+3,j+2],end-begin+6*k)
  }
  plate(0,.171,.221,1.43,.008,[206,204,197])
  plate(1,.046,.101,1.45,.01,[42,48,57])
  plate(2,.143,.037,1.354,.01,[70,79,88])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
  g.setIndex(new T.BufferAttribute(indices,1))
  g.computeBoundingSphere()
  const m=new T.Mesh(g,light.material(5,null,[1.79,1.87,1.82],true))
  m.name='リング北側の柱間の木格子と小掲示'
  // 既設柵の面番号は保ち、この区画だけ金網の描画から外す。
  old.fill(old[begin],begin,end)
  src.index.needsUpdate=true
  scene.add(m)
}

export async function illumination(scene,light,mobile,ground,sky){
  northTimberScreens(scene,light)
  const [data,letters]=await Promise.all(['fixtures','letters'].map(f=>readModel('model/'+f+'.json')))
  const group=new T.Group(),metal=new T.Group()
  group.name='照明と入口';metal.name='天井灯・手すり灯の器具'
  const body=light.material(5,null,[1,1,1])
  const shade=0x343534,bronze=0x665b4a,steel=0x85817a,silver=0xc7c3ba
  const points=[]
  const push=(x,y,z,size=.93,rgb=[1.98,1.59,1.16])=>points.push([x,y,z,size,rgb])
  const emissive=incandescent(light)
  const torch=batch(metal,body,cylinder(8))
  const strut=batch(metal,body)
  const prism=batch(metal,emissive,cylinder(8))
  const slab=batch(metal,emissive)
  const sections=Array.from({length:16},()=>{
    const local=new T.Group()
    metal.add(local)
    return {local,mount:batch(local,body),lamp:batch(local,body,cylinder(7)),disc:batch(local,emissive,cylinder(7))}
  })
  const bay=(x,z)=>sections[Math.floor((Math.atan2(z,x)+tau)%tau*16/tau)]
  for(const [x,y,z] of data.ceiling){
    const {mount,lamp,disc}=bay(x,z)
    mount(x,y-.032,z,.207,.085,.227,shade)
    lamp(x,y-.139,z,.16,.165,.16,bronze)
    disc(x,y-.224,z,.133,.018,.133,0xfff8ee)
    push(x,y-.239,z,.864,[1.972,1.737,1.53])
  }
  for(const key of ['inner','outer']){
    const sign=key==='inner'?1:-1
    for(const [px,py,pz] of data[key]){
      if(key==='inner'&&overLiftLanding(px,pz))continue
      const [x,y,z]=sky.anchor(px,py,pz,key==='inner')
      const u=Math.atan2(z,x),dx=Math.cos(u)*sign,dz=Math.sin(u)*sign
      const {mount,lamp,disc}=bay(x,z)
      const a=V(x+.109*dx,y-.028,z+.109*dz)
      const b=V(x+.24*dx,y-.113,z+.24*dz)
      const l=V(x+.247*dx,y-.119,z+.247*dz)
      mount(x,y-.266,z,.046,.573,.048,steel,-u)
      mount(x+.054*dx,y+.016,z+.054*dz,.16,.052,.129,shade,-u)
      lamp.bar(a,b,.115,shade)
      disc.bar(b,l,.091,0xffecbc)
      light.rig.line([l.x,l.y-.024,l.z],[l.x+dx*.043,l.y-.026,l.z+dz*.043],[.638,.349,.164],3.47,.294,.812,[dx,-1.88,dz])
      push(l.x+.014*dx,l.y-.018,l.z+.014*dz,.853,[1.46,.926,.512])
    }
  }
  for(const key of ['lipIn','lipOut']){
    const sign=key==='lipIn'?-1:1
    for(const [i,[x,y,z]] of data[key].entries()){
      if(key==='lipIn'&&overLiftLanding(x,z))continue
      const dx=x/Math.hypot(x,z)*sign,dz=z/Math.hypot(x,z)*sign
      const {lamp,mount}=bay(x,z)
      // 海上の内周で床裏より47〜48mm低い座金を上に延ばす。灯筒が既に梁に
      // 接する9地点を除き、灯体・座金下端・照準は保つ。i は原本の円周順。
      const rise=key==='lipIn'&&z>202+.292*x&&(y===12.302||y===12.303)&&
        ![58,64,77,83,89,108,114,133,139].includes(i) ? .052 : 0
      mount(x,y+rise*.5,z,.28,.142+rise,.22,bronze,-Math.atan2(z,x))
      lamp.bar(V(x,y,z),V(x+dx*.31,y-.22,z+dz*.31),.16,shade)
      push(x+dx*.377,y-.25,z+dz*.377,.763,[1.331,.854,.363])
    }
  }
  for(const s of sections){s.mount.add();s.lamp.add();s.disc.add()}
  // 柱心・全高・高所断面の主軸は点群から。器具の奥行、点検蓋、取付金具は写真からの推定。
  // 06OC95982D、Inochi-35。座板を貫く規則配置の1点のみ除外。実測柱は残す。
  // 水辺の箱付き柱は二連の実測形へ置換。
  // 実測で床のみが反射した20地点。形と発光を同時に除く。
  const emptyQuay=new Set([-191.2,-182.0,-172.8,-163.6,-154.4,-145.2,-136.0,-126.8,-117.6,-108.4,-7.2,2.0,11.2,20.4,29.6,38.8,48.0,66.4,75.6,84.8])
  const paths=data.path.filter(([x,h,z,type])=>!(type===2&&h===.825&&emptyQuay.has(x)&&Math.abs(z-.292*x-185)<.001)&&!(type===9&&x===-200.952&&z===137.12)&&!(type===2&&x===-16.4&&z===180.211&&h===.825))
  for(const [x,h,z,type,a=0] of paths){
    const foot=ground(x,z),top=foot+h,low=type===1||type===2
    const d=low?.092:type===4?.209:type===6?.143:.177
    const cap=low?.07:.11
    const dx=Math.cos(a),dz=Math.sin(a),dark=0x232628
    torch(x,foot+(h-cap)*.5,z,d,h-cap,d,shade)
    torch(x,foot+.102,z,d*1.34,.201,d*1.34,dark)
    torch(x,foot+.031,z,d*1.94,.061,d*1.94,shade)
    if(low){
      torch(x,top+.067,z,.173,.061,.173,shade)
      prism(x,top-.009,z,.157,.096,.157,0xffdc91)
      push(x,top,z,.733,[1.47,.824,.263])
      light.rig.line([x,top-.023,z],[x,top+.029,z],[.434,.244,.111],2.96,.291,.34)
      continue
    }
    for(let t=0;t<4;t++){
      const b=a+Math.PI*(.25+t*.5)
      torch(x+.815*d*Math.cos(b),foot+.076,z+.815*d*Math.sin(b),.029,.033,.029,steel)
    }
    strut(x-.479*d*dx,foot+.635,z-.479*d*dz,.018,.42,d*.56,dark,-a)
    strut(x-.513*d*dx,foot+.635,z-.513*d*dz,.011,.396,d*.492,shade,-a)
    for(const v of [.464,.806])strut(x-.559*d*dx,foot+v,z-.559*d*dz,.008,.009,.009,steel,-a)
    torch(x,top-.111,z,d*1.09,.093,d*1.09,dark)
    if(type===9){
      // 設備柱には発光部を設けない。
      torch(x,top-.045,z,d,.089,d,steel)
      for(let i=0;i<3;i++){
        const k=a+i*tau/3,c=Math.cos(k),s=Math.sin(k),y=top-.385
        strut(x+c*.145,y,z+s*.145,.152,.073,.06,shade,-k)
        strut(x+c*.227,y,z+s*.227,.167,.314,.183,0xaaaeb0,-k,0,-.18)
        strut(x+c*.311,y-.018,z+s*.311,.009,.274,.154,0x5e6264,-k,0,-.18)
      }
      continue
    }
    const watt=h*h*.637,span=h*2.103
    const shine=(u,y,v,power,ax,az,len,scale)=>{
      light.rig.line([u-ax*len,y,v-az*len],[u+ax*len,y,v+az*len],
          [power,.791*power,.551*power],span,.833,.978,[.192*ax,-1,.192*az])
      push(u,y-.025,v,scale,[1.824,1.498,1.12])
    }
    if(type===8){
      torch(x,top-.047,z,d,.091,d,dark)
      torch(x,foot+h*.604,z,d+.008,.048,d+.008,0xb03829)
      for(let i=0;i<4;i++){
        const k=a+i*2.39996,c=Math.cos(k),s=Math.sin(k),y=top-.343-i*.367
        const pivot=V(x+c*.19,y,z+s*.19),end=V(x+c*.358,y-.17,z+s*.358)
        strut(x+c*.13,y,z+s*.13,.116,.046,.064,shade,-k)
        torch.bar(pivot.clone().lerp(end,-.244),end,.159,dark)
        prism.bar(end,end.clone().lerp(pivot,-.075),.134,0xfff9f0)
        shine(end.x,y-.181,end.z,watt*.243,c*2.8,s*2.8,.017,.865)
      }
    }else if(type===7&&x>280&&x<500){
      torch(x,top-.134,z,.321,.112,.321,dark)
      torch(x,top-.054,z,.936,.098,.936,shade)
      prism(x,top-.115,z,.877,.021,.877,0xfff9f0)
      shine(x,top-.127,z,watt,dx,dz,.317,1.52)
    }else{
      const both=type===7
      const arm=type===5?1.237:type===6?.591:both?.499:.585
      const width=type===6?.277:both?.364:.316,len=both?.412:.499
      strut(x,top-.097,z,d+.021,.159,d+.014,dark,-a)
      for(const sign of both?[-1,1]:[1]){
        const q=arm-len*.5,c=dx*sign,s=dz*sign,u=x+c*q,v=z+s*q
        strut(x+c*q*.5,top-.062,z+s*q*.5,q,.112,d*.795,shade,-a)
        strut(u,top-.053,v,len,.105,width,shade,-a)
        strut(u,top-.108,v,len*.96,.017,width*.944,dark,-a)
        slab(u,top-.119,v,len*.832,.014,width*.789,0xfff7e8,-a)
        shine(u,top-.133,v,watt*(both?.5:1),c,s,len*.401,both?1.11:1.39)
      }
    }
  }
  // Kaze-22/23、06OC95770A-197-390。円盤灯1本。屋外通路に収まるよう照射長と向きを調整。
  {
    const x=-669.0981,z=-556.0877,y=ground(x,z),h=y+5.815
    paths.push([x,6,z])
    for(const [lo,hi,d] of [[0,.036,.326],[.036,2.68,.22],[2.68,4.37,.178],
        [4.37,5.475,.143],[5.475,5.831,.076],[5.875,6,.615]]){
      torch(x,y+(lo+hi)/2,z,d,hi-lo,d,0x232628)
    }
    prism(x,y+5.852,z,.55,.052,.55,0xd7d0bd)
    light.rig.line([x-.156,h,z],[x+.156,h,z],[15.62,11.48,6.61],8,.841,.971,[-.9513,-.35,-.30825])
  }
  // 東西の門は、屋根の断面、文字、通路各列の部材を gates.js でまとめて作る。
  torch.add();strut.add();prism.add();slab.add()
  eastLanternLight(push,ground)
  const dots=beacons(group,light,points)
  group.add(metal);scene.add(group)
  function update(camera){
    const p=camera.position
    for(const [j,s] of sections.entries()){
      const t=(j+.5)*tau/16
      s.local.visible=Math.hypot(p.x-322*Math.cos(t),p.z-322*Math.sin(t))<(mobile?124:171)&&p.y<68
    }
    dots.visible=light.uniforms.night.value>.5||light.uniforms.after.value>.03
  }
  return {group,update,type:channel(group,letters,light),posts:paths}
}
