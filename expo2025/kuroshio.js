import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {incandescent} from './fixtures.js'
import {batch} from './scenery.js'
const v=(...p)=>new T.Vector3(...p)
const A=-.9848864,B=-.1732015,x0=-42.77061,z0=-237.97895
const world=(x,y,z)=>[x0+A*x+B*z,y,z0-B*x+A*z]

export async function kuroshio(scene,light){
  const {stairs,fins}=await fetch('model/tides.json').then(r=>r.json())
  const g=new T.Group()
  g.name='スペイン館・黒潮'
  g.position.set(x0,0,z0);g.rotation.y=Math.atan2(B,A)
  g.visible=false
  scene.add(g)
  const support=batch(g,light.material(10,null,[1,1,1]))
  const cool=batch(g,incandescent(light,[.122,.713,1.04],.897,.667))
  const warm=batch(g,incandescent(light,[1.,.843,.672],1.673,.83))
  // 段端の溝・照明カバー・白く光る区間を別部材にする。中央を横切る光の長さは竣工写真から。
  const markers=[[-1.16,4.82],[.826,3.6],[-3.93,5.7],[-1.15,2.793],[.19,3.127],[-3.842,4.4],
    [-1.053,3.44],[1.669,4.76],[-2.46,2.64],[-3.34,4.26],[.341,3.931],[-1.009,2.892],
    [-1.926,3.41],[.124,3.442],[-3.215,4.68],[-1.9,3.436],[-.079,2.647],[-.991,4.163]]
  let i=0
  for(const [a,b,z,h,k] of stairs){
    const l=b-a,y=h-.051,m=(b+a)*.5
    support(m,h-.012,z+.005,l-.017,.02,.012,0x8a9da1)
    if(k)continue
    const [u,d]=markers[i++]
    support(m,y,z+.01,l-.034,.057,.021,0x536872)
    if(z<45)cool(m,y,z+.025,l-.041,.033,.008,0xcdf7ff)
    // 広場側からは白い区間が飛び石のように見える。上半分は段自体が黄色で、白線の数が少ない。
    if(z>26.){
      warm(u,y,z+.032,d,.041,.009,0xfffcf5)
      light.rig.line(world(u-d*.49,y,z+.061),world(u+d*.49,y,z+.061),[.047,.036,.026],2.91,.254,.818,[B,-.26,A])
    }
  }
  for(const [a,b,z,y,h]of fins){
    const m=(a+b)*.5,l=b-a
    support(m,h-.044,z+.012,l-.023,.087,.025,0x183446)
    cool(m,h-.047,z+.032,l-.035,.041,.017,0xb8eafa)
    support(m,y+.015,z+.012,l-.033,.028,.024,0x244150)
    for(let j=a+.07;j<b-.155;j+=1.196)support(j,h-.044,z+.041,.014,.083,.008,0x192831)
  }
  // 奥の発光面。出入口の外側、庇下の梁から離れた位置。深さと照明の変化は推定。
  const outline=new T.Shape()
  outline.moveTo(-5.72,0);outline.lineTo(5.72,0)
  outline.absellipse(0,0,5.72,4.94,0,Math.PI,false)
  outline.closePath()
  const rear=new T.Mesh(new T.ExtrudeGeometry(outline,{steps:1,depth:.164,bevelEnabled:false,curveSegments:64}),light.material(5,null,[.083,.087,.081]))
  rear.position.set(0,7.409,.045);g.add(rear)
  const disk=new T.Mesh(new T.ShapeGeometry(outline,64),new T.ShaderMaterial({uniforms:light.uniforms,
    vertexShader:vert,fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec2 q=U/vec2(5.72,4.94);
      float d=length(q);
      float s=.501+.488*cos(time*.09);
      vec3 day=mix(vec3(.987,.124,.018),vec3(1.51,.716,.128),.234+.252*q.y+.207*s);
      vec3 sun=mix(vec3(.981,.069,.011),vec3(1.43,.604,.156),.057+.669*q.y+.21*s);
      vec3 c=mix(day,sun,max(after,night));
      c+=vec3(.32,.161,.027)*pow(clamp(1.-d,0.,1.),1.51);
      c*=1.-.043*smoothstep(.998,1.,d);
      gl_FragColor=vec4(haze(c,P),1.);
    }`}))
  disk.name='太陽の広場・発光面'
  disk.position.set(0,7.409,.212)
  g.add(disk)
  for(let j=0;j<4;j++){
    const u=(j-2)*2.85
    light.rig.line(world(u,9.1,.351),world(u+2.85,9.1,.351),[4.23,1.132,.181],13.239,1.59,.41,[B,-.34,A])
  }
  // 入り口両脇の文字の下、植栽帯から上向きに照らす灯具。
  for(const [a,b]of [[-13.5,-8.21],[7.28,11.2]]){
    for(let j=0;j<4;j++){
      const u=a+(b-a)*(j+.5)*.25
      light.rig.line(world(u-.078,1.04,45.591),world(u+.078,1.04,45.591),[.973,.712,.421],4.26,.416,0,[-B,1.84,-A])
    }
  }
  support.add();warm.add();cool.add()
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
  return {walkable,boundary,level,update(on){g.visible=on}}
}
