import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {batch} from './scenery.js'
const tau=2*Math.PI
const V=(...args)=>new T.Vector3(...args)
const cylinder=(n=10)=>new T.CylinderGeometry(.5,.5,1,n)

// 70 mm の開口を持つステンレス網。遠方は1画素内の被覆率を積分してちらつきを抑える。
export function webnet(light){
  const net=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+`
  float wire(float x,float size){
    float a=abs(fract(x+.5)-.5),pixel=max(.0002,fwidth(x));
    float k=smoothstep(.077,.81,pixel);
    return mix(clamp((size-a)/pixel+.5,0.,1.)*min(1.,2.*size/pixel),2.*size,k);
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
export async function illumination(scene,light,mobile){
  const [data,letters]=await Promise.all(['fixtures','letters'].map(f=>fetch('model/'+f+'.json').then(r=>r.json())))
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
    for(const [x,y,z] of data[key]){
      const u=Math.atan2(z,x),dx=Math.cos(u)*sign,dz=Math.sin(u)*sign
      const {mount,lamp,disc}=bay(x,z)
      const a=V(x+.109*dx,y-.028,z+.109*dz)
      const b=V(x+.24*dx,y-.113,z+.24*dz)
      const l=V(x+.247*dx,y-.119,z+.247*dz)
      mount(x,y-.266,z,.046,.573,.048,steel,-u)
      mount(x+.054*dx,y+.016,z+.054*dz,.16,.052,.129,shade,-u)
      lamp.bar(a,b,.115,shade)
      disc.bar(b,l,.091,0xffecbc)
      push(l.x+.014*dx,l.y-.018,l.z+.014*dz,.853,[1.46,.926,.512])
    }
  }
  for(const key of ['lipIn','lipOut']){
    const sign=key==='lipIn'?-1:1
    for(const [x,y,z] of data[key]){
      const dx=x/Math.hypot(x,z)*sign,dz=z/Math.hypot(x,z)*sign
      const {lamp,mount}=bay(x,z)
      mount(x,y,z,.28,.142,.22,bronze,-Math.atan2(z,x))
      lamp.bar(V(x,y,z),V(x+dx*.31,y-.22,z+dz*.31),.16,shade)
      push(x+dx*.377,y-.25,z+dz*.377,.763,[1.331,.854,.363])
    }
  }
  for(const s of sections){s.mount.add();s.lamp.add();s.disc.add()}
  for(const [x,y,z,type] of data.path){
    const low=type===1||type===2
    const w=low?.092:.132
    torch(x,y*.5-.04,z,w,y-.07,w,shade)
    torch(x,.105,z,w*1.76,.21,w*1.76,bronze)
    torch(x,.038,z,w*2.7,.069,w*2.7,steel)
    if(low){
      torch(x,y+.067,z,.173,.061,.173,shade)
      prism(x,y-.009,z,.157,.096,.157,0xffdc91)
      push(x,y,z,.733,[1.47,.824,.263])
    }else{
      const a=Math.atan2(z,x)+Math.PI/2
      strut(x,y+.104,z,.39,.211,.321,shade,-a)
      for(const j of [-1,1]){
        const u=x+j*.374*Math.cos(a),v=z+j*.374*Math.sin(a)
        strut(u,y+.14,v,.538,.103,.345,shade,-a,0,.12*j)
        slab(u,y+.074,v,.449,.034,.274,0xfffbe9,-a,0,.12*j)
        push(u,y-.011,v,1.8,[1.873,1.72,1.522])
      }
    }
  }
  const type=channel(group,letters,light)
  for(const east of [true,false]){
    const cx=east?556.63:-589.42,cz=east?-147.41:-286.10
    const u=east?.77591:.83236,v=east?.63085:.55424
    const p=(t,h,s)=>V(cx+u*t+v*s,h,cz+v*t-u*s)
    const h=east?8.19:6.8,span=east?118.92:145.8
    const a=-Math.atan2(v,u),edge=east?14.45:16.
    const normal=V(v,0,-u)
    // 発光文字の背面レール
    for(const side of [1,-1]){
      for(let t=-span*.5+.42;t<span*.5;t+=1.857){
        const b=p(t,h-.056,(edge-.257)*side)
        strut(b.x,b.y,b.z,.714,.085,.222,bronze,a)
        slab(b.x,b.y-.054,b.z,.701,.018,.144,0xffe5ab,a)
        push(b.x,b.y-.077,b.z,.593,[1.208,.827,.481])
      }
      const outer=p(0,h-.119,side*(edge-.01))
      strut(outer.x,outer.y,outer.z,span,.272,.235,0x998677,a)
      slab(outer.x,h-.018,outer.z,span,.034,.251,0xfff6d6,a)
      const z0=side*(edge-.454)
      for(let x=-32;x<=32;x+=2.46){
        const b=p(x,h+.34,z0)
        strut(b.x,b.y,b.z,.068,.846,.089,bronze,a)
      }
      const signWidth=east?19.17:20.42
      const dir=normal.clone().multiplyScalar(side)
      type((east?'東ゲート EAST GATE':'西ゲート WEST GATE'),p(-16.82*side,h+.414,side*(edge-.317)),dir,signWidth,1.58,.142)
      type('EXPO 2025 OSAKA,KANSAI,JAPAN',p(10.77*side,h+.414,side*(edge-.317)),dir,32.71,1.33,.142)
      const bottom=p(0,h+.382,z0)
      strut(bottom.x,bottom.y,bottom.z,64.,.081,.273,bronze,a)
    }
    for(let i=-14;i<=14;i++){
      const t=i*3.89
      const x=p(t,h-.127,0)
      slab(x.x,x.y,x.z,.036,.015,2*edge-.65,0xffecbc,a)
      // 改札端末、天板と通路を区切るステンレスの支柱
      const l=p(t,.543,1.72)
      strut(l.x,l.y,l.z,.356,1.09,1.428,0x736e6a,a)
      strut(l.x,1.104,l.z,.391,.062,1.46,silver,a)
      const lid=p(t,1.192,2.12)
      strut(lid.x,lid.y,lid.z,.274,.153,.418,shade,a,.13)
      slab(lid.x,lid.y+.087,lid.z,.207,.014,.272,0x44b9b3,a,.13)
      for(const s of [-1.49,4.8]){
        const post=p(t,.503,s)
        torch(post.x,post.y,post.z,.082,1.01,.082,steel)
        torch(post.x,.068,post.z,.197,.131,.197,shade)
      }
    }
  }
  torch.add();strut.add();prism.add();slab.add()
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
  return {group,update,type,posts:data.path}
}
