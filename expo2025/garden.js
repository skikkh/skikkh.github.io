import {distanceToPond,trail} from './pond.js'
import * as T from './lib/three.module.min.js'
import {texture} from './data.js'
import {air,shade,wrap} from './light.js'
import {batch} from './scenery.js'
const tau=Math.PI*2,s=Math.sin,c=Math.cos
let seed=4845
function rand(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
const V=(...v)=>new T.Vector3(...v)
const vert=`varying vec3 P;varying vec3 C;varying vec2 U;varying vec3 N;
uniform float time;
void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  U=vec2(uv.x,1.-uv.y);C=instanceColor;N=normalize(instanceMatrix[2].xyz);
  p.x+=min(.033,length(instanceMatrix[1].xyz)*.018)*sin(time*1.85+p.x*.8+p.z*.4)*uv.y;
  P=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
function blades(group,light,tex,crown=false){
  const params={leaves:wrap(tex),time:light.uniforms.time}
  const common=`
      varying vec3 P;varying vec3 C;varying vec2 U;varying vec3 N;
      uniform sampler2D leaves;
      vec3 plant(){
        vec4 leaf=texture2D(leaves,U);
        if(leaf.a<.34)discard;
        return leaf.rgb;
      }`
  const mat=new T.ShaderMaterial({
    uniforms:{...light.uniforms,...params},side:T.DoubleSide,allowOverride:false,
    vertexShader:vert,fragmentShader:air+shade+common+`
    void main(){
      vec3 leaf=plant();
      vec3 n=normalize(vec3(N.x*.22,.8,N.z*.22));
      float direct=lightAt(P,n);
      vec3 k=leaf*C*(vec3(.79,.85,.92)+direct*mix(vec3(.83,.85,.55),vec3(1.28,.63,.18),dusk));
      if(night>.5){
        float led=pow(.5+.5*cos(.57*P.x+.11*P.z+time*.35),2.);
        vec3 glow=mix(vec3(.29,.65,1.76),vec3(.096,1.35,.68),led);
        k=k*.173+leaf*glow*(.093+dream*.46)*(.47+led*.76);
        k+=leaf*(.02+.42*exp(-abs(P.y-1.)*.6))*vec3(.87,.46,.16);
      }
      gl_FragColor=vec4(haze(k,P),1.);
    }`
  })
  const cutout=new T.ShaderMaterial({uniforms:params,side:T.DoubleSide,allowOverride:false,
    vertexShader:vert,fragmentShader:common+`void main(){gl_FragColor=vec4(plant(),1.);}`})
  if(crown){
    for(const m of [mat,cutout]){
      m.vertexShader=m.vertexShader.replace("  P=p.xyz;","  p.y+=length(instanceMatrix[1].xyz)*(.143-.676*dot(position.xy,position.xy)); P=p.xyz;")
      if(m===mat)m.fragmentShader=m.fragmentShader.replace("vec4 leaf=texture2D(leaves,U);","if(cameraPosition.y<P.y+.6)discard; vec4 leaf=texture2D(leaves,U);")
    }
  }
  const b=batch(group,mat,crown?new T.PlaneGeometry(1,1,5,5):new T.PlaneGeometry())
  b.finish=()=>{
    const m=b.add()
    light.cutouts.push({m,mat,cutout})
    return m
  }
  return b
}
function flowers(){
  const xyz=[],color=[],indices=[]
  function petal(x,y,z,a,b,d,w,size,k){
    const off=xyz.length/3
    for(const [u,v,h] of [[0,0,0],[.52,-.51,.23],[.52,.51,.23],[1,-.29,.45],[1,.29,.45]]){
      xyz.push(x+u*d*c(a)-v*w*s(a),y+u*b+h*size,z+u*d*s(a)+v*w*c(a))
      color.push(k[0]*(.84+.23*u),k[1]*(.76+.27*u),k[2]*(.73+.29*u))
    }
    for(const i of [0,1,2,1,3,2,2,3,4])indices.push(off+i)
  }
  for(let j=0;j<6;j++){
    let angle=j*2.4,r=rand()*.11,x=r*c(angle),z=r*s(angle),y=rand()*.071
    for(let k=0;k<6;k++)petal(x,y,z,k*1.047+angle,rand()*.019,.03,.026,.012,[1,1,1])
    petal(x,y+.009,z,angle,.009,.015,.021,.012,[1,.79,.12])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(indices)
  return g
}
function roof(scene,nav,light,herb,bush,mobile){
  const flower=flowers()
  const mat=light.material(5,null,[1.15,1.12,1.07],true)
  const color=[0xf47292,0xffb528,0xffdedf,0xbb97ff,0xf84825,0xeddb50]
  const clusters=[]
  const groups=32
  for(let sector=0;sector<groups;sector++){
    const petals=batch(scene,mat,flower)
    const center=tau*(sector+.5)/groups
    for(let i=0;i<(mobile?101:192);i++){
      const a=tau*(sector+rand())/groups,r=315.04+rand()*1.53
      if(c(a*14+.5)<-.77)continue
      const x=c(a)*r,z=s(a)*r,h=nav.height(x,z)
      if(h<11||h>14)continue
      let d=.57+rand()*.56
      herb(x,h+.168*d,z,d*1.16,d,1,0x94d66b,-a+rand()*1.82,rand()*.45)
      herb(x,h+.177*d,z,d*1.06,d,1,0x92dc69,-a-rand()*2.12,-.67)
      bush(x,h+.221*d,z,d*1.2,d*1.35,1,0x9ec46a,-a,-1.25)
      let k=color[Math.floor(a*28.4+Math.floor(rand()*1.25))%color.length]
      if(rand()>.16)petals(x,h+.269*d,z,1.26,1,1.26,k,a,-.35+rand()*.51)
    }
    const m=petals.add()
    m.visible=false
    clusters.push([m,315*c(center),315*s(center)])
  }
  return p=>{
    for(const [m,x,z] of clusters)m.visible=p.y>5&&p.y<50&&(p.x-x)**2+(p.z-z)**2<94*94
  }
}
export async function garden(scene,light,nav,mobile){
  const [list,...maps]=await Promise.all([fetch('model/grove.json').then(r=>r.json()),...['tree','branch','herb','crown','bush'].map(k=>texture(k))])
  const trees=list.filter(([x,z])=>!trail(x,z))
  const [trunk,twig,herb,canopy,bush]=maps.map((tex,i)=>blades(scene,light,tex,i===3))
  const wood=batch(scene,light.material(5,null,[1,1,1]),new T.CylinderGeometry(.25,.5,1,6))
  const colors=[0xdfe58e,0xc5e1be,0xf4de74,0xbbe59a,0xddf8a2,0xefe5a4].map(v=>new T.Color(v).convertLinearToSRGB())
  for(let [x,z,h] of trees){
    if(z-.292*x>185&&x>-197&&x<66)continue
    if(Math.hypot(x,z)>500)h*=1.28
    const a=rand()*tau,k=colors[Math.floor(rand()*colors.length)].clone().multiplyScalar(.85+rand()*.46)
    trunk(x,h*.48,z,h*1.05,h*1.078,1,k,a)
    trunk(x,h*.48,z,h*.97,h*1.078,1,k,a+1.57)
    canopy(x,h*.71,z,h*.98,h*.94,1,k,a,-1.57)
    wood(x,h*.238,z,.034*h,h*.491,.034*h,0x655744)
    for(let j=0;j<(mobile?3:7);j++){
      let b=a+j*2.4,r=h*(.091+rand()*.124),y=(.495+.233*rand())*h
      let tx=x+r*c(b),tz=z+r*s(b)
      let size=h*(.235+.173*rand())
      if(j%3===0)wood.bar(V(x,h*.31,z),V(tx,y,tz),h*.014,0x625344)
      twig(tx,y,tz,size,size*.9,1,k,b,-.8+rand()*1.6,rand()*.68-.34)
    }
    for(let j=0;j<3;j++)herb(x+rand()-.5,.23,z+rand()-.5,1.16,1,1,0xa1cf81,a+j*2.11,-.18)
  }
  for(let i=0;i<(mobile?1600:3350);i++){
    let x=rand()*133-52,z=rand()*105-151
    if(trail(x,z)||distanceToPond(x,z)>59)continue
    let size=.8+rand()*2.4
    twig(x,.47*size,z,size*1.2,size,1,colors[i%6],i,rand()-.5)
    herb(x,.23,z,1.11,.91,1,0x99c762,i+1,rand()-.5)
  }
  const update=roof(scene,nav,light,herb,bush,mobile)
  for(let b of [trunk,twig,herb,canopy,bush])b.finish()
  wood.add()
  return {trees,update}
}
