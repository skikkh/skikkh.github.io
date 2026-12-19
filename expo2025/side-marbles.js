// 004 フランス館側面。06OC95894B の観測点から三つの表面を局所座標で格納。
// 前庭・反対側の器物は残す。読み込みに失敗した場合も、先に台座を外さない。
import * as T from './lib/three.module.min.js'
import {surface} from './statues.js'
import {incandescent} from './fixtures.js'
import {batch} from './scenery.js'
export async function sideMarbles(scene,light,ring){
 const name='添付6 側面の三像'
 const proxy=ring.find(m=>m.userData.group===208),g=proxy?.geometry
 if(!g||g.index.count!==10968||g.drawRange.start!==984||scene.getObjectByName(name))return
 const p=g.attributes.position,I=g.index.array,intervals=[[328,638],[638,842],[914,1042]]
 for(const [a,b]of intervals)for(let k=3*a;k<3*b;k++){
  const n=I[k]
  if(p.getX(n)<221.19||p.getX(n)>227.96||p.getZ(n)<-6.32||p.getZ(n)>-1.88||p.getY(n)>3.62)return
 }
 let body
 try{body=await surface('cour-marble')}catch(e){console.warn('フランス館側面の代替形状を保持',e);return}
 const group=new T.Group()
 group.position.set(224,0,-4)
 const fig=new T.Mesh(body,marble(light,[.94,.923,.895]))
 fig.name=name
 group.add(fig)
 const block=batch(group,marble(light,[1,1,1]))
 const angle=Math.atan2(.47969,.87744)
 for(const [x,z,w,d,h,a]of [[-2.325,.18,1.244,1.215,1.269,0],[-.72,.157,.697,.699,1.447,Math.PI/4],[3.273,.153,1.679,1.064,1.527,0]]){
  const u=.87744*x+.47969*z,v=.87744*z-.47969*x
  block(u,(h-.056)/2,v,w,h-.008,d,0xdbd9dc,angle+a)
  block(u,h-.014,v,w+.012,.028,d+.012,0xedece9,angle+a)
 }
 block.add().name='添付6 側面の角台'
 for(const [a,b]of intervals)for(let j=3*a;j<3*b;j+=3)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 crown(group,light)
 scene.add(group)
}
// 正面の灯りとは別。壁と彫像が同時に写る会期写真（資料/灯り/仏0・1・3・4）に合わせる。
// 4本の芯と上端を点群断面から採る。器具の出力は色と明暗の表現値。
const poles=[[-3.51,.1,1],[.245,.1,-1],[1.52,.08,1],[5.03,.04,-1]]
const point=(u,y,d)=>new T.Vector3(.87744*u+.47969*d,y,.87744*d-.47969*u)
export function marbleLampBlock(x,z){
 const a=x-224,b=z+4
 if(Math.abs(a)>5||Math.abs(b)>3)return false
 const u=.87744*a-.47969*b,v=.47969*a+.87744*b
 return poles.some(([c,t])=>(u-c)**2+(v-t)**2<.042)
}
function crown(group,light){
 const metal=batch(group,light.material(10,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,8))
 const lamp=batch(group,incandescent(light,[1.,.886,.65],1.72,.83),new T.CylinderGeometry(.5,.5,1,12))
 const paint=0x454348
 for(const [x,z,s]of poles){
  const q=(dx,y,d)=>point(x+s*dx,y,z+d)
  const base=q(0,-.013,0),arm=q(0,3.525,0),fork=q(-.081,4.128,.544)
  metal.bar(base,q(0,.079,0),.236,0x3d3b3c)
  metal.bar(base,arm,.077,paint)
  metal.bar(arm,fork,.056,paint)
  for(const [a,b,dx,dz] of [[arm,q(.254,5.291,-.423),.057,.132],[fork,q(-.047,5.081,.57),.127,-.013],[fork,q(.526,5.506,.973),.065,-.152]]){
   metal.bar(a,b,.048,paint)
   const head=b.clone().add(q(dx,0,dz).sub(q(0,0,0)))
   const axis=q(.008,-.159,-.025).sub(q(0,0,0))
   metal.bar(b,head,.035,paint)
   metal.bar(head,head.clone().addScaledVector(axis,.69),.128,0x25252a)
   lamp.bar(head.clone().addScaledVector(axis,.66),head.clone().addScaledVector(axis,.74),.106,0xfff4dc)
  }
 }
 metal.add().name='添付6 分岐照明と器具'
 lamp.add().name='添付6 投光面'
}
function marble(light,tint){
 const mat=light.material(12,null,tint)
 const hook='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 mat.fragmentShader=mat.fragmentShader.replace(hook,`
    float litMarble=max(night,smoothstep(.26,.88,after));
    vec3 toL=normalize(vec3(.22,.84,.47));
    vec3 toR=normalize(vec3(-.51,.76,.38));
    float wash=.315+.615*max(0.,dot(n,toL))+.468*max(0.,dot(n,toR));
    wash*=.49+.51*smoothstep(.041,1.477,P.y);
    result+=litMarble*base*(vec3(.954,.755,.502)*wash+vec3(.135,.013,.008)*max(.0,-n.z));
  `+hook)
 return mat
}
// 既存の幕の3区間のみ。元の分類で同じひだの半分だけが異なる材になっていた箇所を含む。
export function sideVeil(meshes){
 const m=meshes.find(o=>o.userData.label==='3-47-0')
 const src=m?.material?.[6],tag='#elif LAYER == 6'
 if(!src?.fragmentShader?.includes(tag)||meshes.some(o=>o.name==='添付6 側面の幕'))return
 const g=m.geometry,p=g.attributes.position,I=g.index.array,cut=[],vertices=[]
 for(let j=0;j<I.length;j+=3){
  let low=20,high=0,ok=true
  for(let k=j;k<j+3;k++){
   const i=I[k],x=p.getX(i)-224,z=p.getZ(i)+4,h=p.getY(i)
   const u=.87744*x-.47969*z,d=.47969*x+.87744*z
   if(u< -8.47||u>5.52||d< -1.66||d>-.78){ok=false;break}
   low=Math.min(low,h);high=Math.max(high,h)
  }
  if(!ok||Math.abs(low-.074)>.009||high<15.9||high>16.67)continue
  cut.push(j)
  for(let k=j;k<j+3;k++)vertices.push(p.getX(I[k]),p.getY(I[k]),p.getZ(I[k]))
 }
 if(cut.length!==216)return
 const before=src.fragmentShader.indexOf(tag),end=src.fragmentShader.indexOf('#endif',before)
 if(end<before)return
 const shader=src.fragmentShader.slice(0,before)+tag+`
  vec2 at=P.xz-vec2(224.,-4.);
  float u=dot(at,vec2(.87744,-.47969));
  float facing=abs(dot(n.xz,vec2(.47969,.87744)));
  float fold=.537+.379*facing+.052*sat(P.y/16.);
  float hem=1.-smoothstep(.012,.051,abs(P.y-.166));
  float stitch=stroke(P.y/.758,.0025);
  vec3 linen=vec3(.788,.828,.873)*(.744+.174*sat(dot(n,sun))+.067*sat(P.y/15.))*fold;
  float down=exp(-.359*(16.7-P.y));
  float ridge=.5+.5*cos(2.741*(u-4.68));
  float flank=(.251+.471*ridge+.262*down+.51*down*ridge)*fold;
  vec3 side=mix(vec3(1.349,.127,.136),vec3(1.318,.427,.135),ridge*down)*flank;
  // 退場口の側は白、彫刻の背後は赤。上端投光の間で色をなじませる。
  vec3 neutral=vec3(.79,.893,.995)*(.425+.43*ridge+.343*down)*fold;
  side=mix(neutral,side,smoothstep(-7.72,-6.21,u));
  float uplight=(1.-smoothstep(.4,4.57,P.y))*(.5+.5*cos((u-3.38)*1.179));
  side+=vec3(.53,.361,.167)*uplight*smoothstep(-6.1,-4.3,u);
  color=mix(linen,side,on)*(1.-.18*hem-.074*stitch);
 `+src.fragmentShader.slice(end)
 const material=new T.ShaderMaterial({defines:{LAYER:6},uniforms:src.uniforms,side:T.DoubleSide,vertexShader:src.vertexShader,fragmentShader:shader})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const curtain=new T.Mesh(geo,material)
 curtain.name='添付6 側面の幕';curtain.userData.group=47
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(curtain)
}
