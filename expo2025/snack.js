import * as T from './lib/three.module.min.js'
import {record,screenInk} from './ext-l-ink.js'
import {air,vert,varying} from './light.js'
const origin=[-57, .847,183.22]
const V=(...a)=>new T.Vector3(...a)
const pi=Math.PI,tau=2*pi
let seed=28255
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
function coloredMesh(group,geo,mat,x,y,z){
  const obj=new T.Mesh(geo,mat)
  obj.position.set(x,y,z)
  group.add(obj);return obj
}
const foodShader=varying+air+`
uniform vec3 pigment;
uniform int type;
uniform sampler2D wood,grain;
float random3(vec3 v){
  v=fract(v*vec3(.1031,.11369,.13787));
  v+=dot(v,v.zyx+19.19);
  return fract((v.x+v.y)*v.z);
}
float fbm(vec3 v){
  vec3 i=floor(v),f=fract(v);
  f=f*f*(3.-2.*f);
  return mix(mix(mix(random3(i),random3(i+vec3(1,0,0)),f.x),mix(random3(i+vec3(0,1,0)),random3(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(random3(i+vec3(0,0,1)),random3(i+vec3(1,0,1)),f.x),mix(random3(i+vec3(0,1,1)),random3(i+1.),f.x),f.y),f.z);
}
void main(){
  vec3 v=normalize(cameraPosition-P);
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 q=P-vec3(-57.,.847,183.22);
  float gloss=.09;
  vec3 base=pigment*col;
  float sheen=0.;
  float occ=1.;
  if(type==1){
    float b=fbm(q*147.)+.4*fbm(q*488.)+.22*fbm(q*1700.);
    float sauce=smoothstep(.024,.027,q.y+.015*(b-.81)+.004*sin(q.x*246.+q.z*172.));
    vec3 cooked=mix(vec3(.55,.166,.025),vec3(1.1,.73,.27),b*.75);
    base=mix(cooked,mix(vec3(.172,.039,.014),vec3(.59,.168,.037),b*.62),sauce);
    n=normalize(n+(vec3(fbm(q*981.),fbm(q*1256.),fbm(q*780.))-.5)*(.19-.14*sauce));
    gloss=.09+.51*sauce;
    occ=.24+.76*smoothstep(.004,.029,q.y);
    sheen=.25*sauce;
  }else if(type==2){
    base=texture2D(wood,q.xz*1.2).rgb*vec3(1.26,1.24,1.22);
    float d=length(q.xz/vec2(.151,.075));
    occ=.35+.65*smoothstep(.60,1.18,d);
    occ*=.46+.54*smoothstep(.034,.062,length(q.xz-vec2(.186,.051)));
    occ*=1.-.36*(1.-smoothstep(.65,1.22,length((q.xz-vec2(.036,-.031))/vec2(.16,.07))));
  }else if(type==3){
    base*=.75+texture2D(wood,vec2(q.x*.9,q.z*2.4+q.y)).rgb*.52;
    occ=.47+.53*smoothstep(.001,.031,q.y);
  }else if(type==4){
    base*=vec3(.96,1.,1.09);
    sheen=.46;gloss=.65;
  }
  float diffuse=sat(dot(n,sun));
  vec3 key=mix(vec3(.52,.48,.45),vec3(.97,.61,.39),dusk);
  vec3 clr=(vec3(.62,.6,.58)+n.y*.09+key*diffuse)*base*occ;
  vec3 glow=atmosphere(reflect(-v,n));
  clr+=pow(sat(dot(normalize(sun+v),n)),62.)*gloss;
  clr+=glow*sheen*(.18+pow(1.-sat(dot(v,n)),2.5));
  if(night>.5)clr=clr*vec3(.87,.67,.6)+vec3(.12,.14,.32)*sheen;
  gl_FragColor=vec4(clr,1.);
}`
export function snack(scene,light){
  const group=new T.Group()
  group.name="大阪のたこ焼き"
  group.position.set(...origin)
  scene.add(group)
  const mat=(type,hex=0xffffff)=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:foodShader,side:T.DoubleSide,uniforms:{...light.uniforms,type:{value:type},pigment:{value:new T.Color(hex).convertLinearToSRGB()}}})
  const box=(w,h,d,m,x,y,z)=>coloredMesh(group,new T.BoxGeometry(w,h,d),m,x,y,z)
  const cyl=(r,r2,h,m,x,y,z)=>coloredMesh(group,new T.CylinderGeometry(r,r2,h,48),m,x,y,z)
  const line=(pts,r,m)=>coloredMesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(6,pts.length*2),r,6,false),m,0,0,0)
  const floor=mat(2),bamboo=mat(3,0xf7d293),dark=mat(0,0x5f5142)
  for(let i=-2;i<=2;i++)box(1.17,.048,.121,floor,0,-.024,i*.122)
  cyl(.056,.066,.802,dark,0,-.449,0)
  cyl(.34,.36,.047,dark,0,-.824,0)
  // 舟皿は舟底、側板、縁の三層
  let vertices=[],idx=[]
  const rim=[]
  for(let i=0;i<=96;i++){
    const t=tau*i/96,c=Math.cos(t),s=Math.sin(t)
    const a=Math.sign(c)*Math.pow(Math.abs(c),.72)
    const b=Math.sign(s)*Math.pow(Math.abs(s),.76)
    const end=Math.abs(a)**6
    vertices.push(0,.0017,0,.118*a,.002,.061*b*(1-end*.245),.147*a,.032+end*.016,.077*b*(1-end*.4))
    rim.push(V(.147*a,.032+end*.016,.077*b*(1-end*.4)))
    let k=i*3
    if(i)idx.push(k-3,k-2,k+1,k-2,k-1,k+1,k+1,k-1,k+2)
  }
  const hull=new T.BufferGeometry()
  hull.setAttribute('position',new T.Float32BufferAttribute(vertices,3));hull.setIndex(idx)
  coloredMesh(group,hull,bamboo,0,0,0)
  line(rim,.0011,bamboo)
  const crust=mat(1),mayo=mat(0,0xffebbc),pick=mat(0,0xf0ce98)
  const curl=new T.PlaneGeometry(1,1,5,2)
  const curlPts=curl.getAttribute('position')
  for(let i=0;i<curlPts.count;i++){
    const u=curlPts.getX(i),v=curlPts.getY(i)
    curlPts.setXYZ(i,u,v*(.44+.56*Math.cos(2.7*u))+.16*Math.sin(9*u),.14*Math.cos(6*u)+.055*Math.sin(u*13+v*4))
  }
  curl.computeVertexNormals()
  const flakes=new T.InstancedMesh(curl,mat(0),1600)
  const chives=new T.InstancedMesh(new T.TorusGeometry(.0025,.00054,4,11),mat(0),72)
  let leaves=0
  const transform=new T.Object3D()
  let f=0
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const x=(i-1.5)*.052+random()*.003,z=side*.0258+random()*.002,y=.029
    const geo=new T.SphereGeometry(.0266,54,36)
    const p=geo.attributes.position
    for(let j=0;j<p.count;j++){
      let a=V().fromBufferAttribute(p,j)
      a.multiplyScalar(.989+.031*Math.sin(a.x*541+a.y*317)*Math.sin(a.z*402)+.028*Math.sin(a.z*128+a.y*99))
      a.y*=.981
      p.setXYZ(j,a.x,a.y,a.z)
    }
    coloredMesh(group,geo,crust,x,y,z)
    for(let j=-2;j<=2;j++){
      const pts=[]
      let offset=.00918*j+random()*.0013-.00061
      for(let k=-14;k<=14;k++){
        const t=k*(.119+.004*Math.sin(i+.11*k))+Math.sin(j*4.)*.096
        const u=offset+.0034*Math.sin(t*1.27+.52+i*.77)+.0019*t+.00042*Math.cos(6*t+j)
        const radius=Math.sqrt(.02637**2-u**2)*(.993+.018*Math.sin(t*15+i)+.011*Math.cos(t*22+j))
        pts.push(V(x+u,y+radius*Math.cos(t)*.981,z+radius*Math.sin(t)))
      }
      line(pts,.00094+random()*.00067,mayo)
    }
    for(let k=0;k<200;k++){
      const t=tau*random(),a=random()*1.32
      transform.position.set(x+.0268*Math.sin(a)*Math.cos(t),y+.0267*Math.cos(a)+random()*.002,z+.0268*Math.sin(a)*Math.sin(t))
      const bonito=k%4===0
      transform.scale.setScalar(.00056+random()*.001)
      if(bonito)transform.scale.set(.004+random()*.013,.0025+random()*.0043,.004+random()*.008)
      transform.rotation.set(pi*.5+random()*1.8-.9,t,random()*pi)
      transform.updateMatrix()
      flakes.setMatrixAt(f,transform.matrix)
      flakes.setColorAt(f++,new T.Color(bonito?[0xc8875d,0xe2ab7a,0xecc698][k%3]:[0x233914,0x314414,0x586728][k%3]).convertLinearToSRGB())
    }
    for(let k=0;k<9;k++){
      const a=random()*tau,l=random()*1.15
      transform.position.set(x+.027*Math.cos(a)*Math.sin(l),y+.0293*Math.cos(l),z+.027*Math.sin(a)*Math.sin(l))
      transform.scale.set(.51+random()*.71,.69+random()*.63,1+random())
      transform.rotation.set(1.32+random()*.65,l,random()*pi)
      transform.updateMatrix()
      chives.setMatrixAt(leaves,transform.matrix)
      chives.setColorAt(leaves++,new T.Color([0x49772a,0x91b43d,0x74983e][k%3]).convertLinearToSRGB())
    }
  }
  group.add(flakes,chives)
  for(let j=0;j<2;j++)line([V(-.081+j*.009,.037,.022),V(-.107+j*.012,.082,.035),V(-.137+j*.015,.134,.049)],.0011,pick)
  // 冷たい飲み物と氷
  const cream=mat(0,0xfaf1df),paper=mat(0,0x165fa4),ice=mat(4,0x88d9dd)
  const x=.186,z=.051
  coloredMesh(group,new T.CylinderGeometry(.044,.034,.136,64,1,true),paper,x,.069,z)
  const rimCup=coloredMesh(group,new T.TorusGeometry(.0438,.00206,10,72),cream,x,.137,z)
  rimCup.rotation.x=pi*.5
  cyl(.035,.035,.005,cream,x,.005,z);cyl(.0438,.0433,.002,mat(4,0x744122),x,.128,z)
  for(let k=0;k<11;k++){
    const a=k*2.4,r=.007+.023*Math.sqrt(random())
    const iceBlock=new T.BoxGeometry(.016,.013,.018,4,4,4)
    const pos=iceBlock.getAttribute('position')
    for(let j=0;j<pos.count;j++){
      const v=V().fromBufferAttribute(pos,j)
      const corner=v.clone().clamp(V(-.0048,-.0033,-.0058),V(.0048,.0033,.0058))
      v.sub(corner).normalize().multiplyScalar(.0032).add(corner)
      pos.setXYZ(j,v.x,v.y,v.z)
    }
    iceBlock.computeVertexNormals()
    coloredMesh(group,iceBlock,ice,x+r*Math.cos(a),.129+random()*.004,z+r*Math.sin(a)).rotation.set(random(),a,random())
  }
  line([V(x+.015,.126,z),V(x+.019,.195,z+.006),V(x+.031,.223,z+.023)],.0033,cream)
  for(let i=0;i<7;i++){
    coloredMesh(group,new T.CylinderGeometry(.04361-i*.00029,.0435-i*.00029,.00183,56,1,true),cream,x,.128-i*.004,z)
  }
  const board=document.createElement('canvas')
  board.width=1024;board.height=512
  const ctx=record(board)
  ctx.fillStyle='#fff9e6';ctx.fillRect(0,0,1024,512)
  ctx.fillStyle='#133a85';ctx.fillRect(30,30,964,452)
  ctx.fillStyle='#ff513d';ctx.beginPath();ctx.arc(808,252,154,0,tau);ctx.fill()
  ctx.fillStyle='#fff';ctx.font='bold 86px sans-serif';ctx.fillText('EXPO 2025',94,183)
  ctx.font='bold 55px sans-serif';ctx.fillText('大阪・関西万博',94,301)
  ctx.font='34px sans-serif';ctx.fillText('夢洲　　2025.04.13  —  10.13',94,414)
  ctx.strokeStyle='#fff';ctx.lineWidth=11;ctx.beginPath();ctx.ellipse(790,247,176,74,-.42,0,tau);ctx.stroke()
  const ticket=new T.CanvasTexture(board)
  const souvenir=coloredMesh(group,new T.PlaneGeometry(.173,.086),new T.MeshBasicMaterial({map:ticket,side:T.DoubleSide}),-.211,.002,.003)
  souvenir.rotation.set(-pi/2,0,pi+.22)
  screenInk(souvenir)
  return group
}
