// P18　東角の連続する二面。測量面の位置を保ったまま原画の代わりに透過面を置く。
import * as T from './lib/three.module.min.js'
import {wallKit,facade} from './glazing.js'
import {emiratesCourt} from './emirates-court.js'
const pose=[269.231127,88.590045,.4340454,-.900891]
const measured=[[6.348,-35.507,0.693],[12.354,-34.468,0.587],[8.371,-33.408,0.805],[2.358,-31.452,0.702],[14.343,-30.412,0.81],[-1.668,-30.529,0.594],[6.342,-29.458,0.596],[-6.601,-28.485,0.8],[20.355,-28.413,0.733],[12.402,-27.436,0.82],[4.411,-27.485,0.628],[24.353,-27.416,0.606],[-5.653,-26.507,0.613],[0.366,-26.463,0.601],[14.391,-26.453,0.696],[-1.704,-24.471,0.806],[2.376,-24.479,0.714],[18.362,-24.441,0.605],[6.287,-23.461,0.797],[-6.677,-22.518,0.919],[-3.643,-22.462,0.613],[2.367,-21.449,0.705],[-5.651,-20.472,0.702],[0.392,-20.458,0.617],[24.35,-19.448,0.788],[8.275,-19.448,0.836],[-3.663,-18.488,0.593],[2.403,-17.44,0.798],[-5.642,-16.464,0.894],[-1.637,-16.456,0.812],[-3.641,-14.451,0.704],[4.353,-13.483,0.604],[-6.68,-12.493,0.791],[6.307,-11.485,0.697],[10.338,-11.431,0.878],[2.354,-10.476,0.812],[-3.685,-8.475,0.691],[14.288,-8.403,0.649],[6.37,-7.411,0.637],[10.318,-7.48,0.626],[-5.695,-6.479,0.798],[0.3,-6.469,0.798],[16.237,-6.395,0.539],[4.275,-5.472,0.876],[-1.667,-4.504,0.9],[12.298,-4.412,0.676],[-3.701,-2.495,0.793],[14.31,-2.451,0.816],[0.309,-2.466,0.597],[18.305,-2.42,0.676],[6.305,-1.487,0.762]]
const roof=[[-8.46,16.029],[-5.594,14.743],[.395,12.49],[6.373,11.091],[12.433,10.236],[18.391,9.816],[44.809,9.695]]
const side=[-41.03,-38.64,-32.6,-26.52,-20.53,-14.58,-8.39,-2.32,-.026]
const row=[2.84,5.65,8.5,11.31,14.12]
const doors=[[-34.64,-32.69,2.437],[-32.29,-30.34,2.397],[-29.90,-27.95,2.437],[-12.98,-11.03,2.436],[-10.63,-8.68,2.396],[-8.24,-6.29,2.436],[-2.30,-.23,2.352]]
const color=0xdfe6e7,edge=0xb4bec1
const key='3-47-0'
function create(light,source){
  const {glass,finish}=wallKit(light,'061',...pose)
  const depth=x=>x< -5.594?(x+5.594)*.0093:x>6.37?(x-6.37)*.00135:0
  const bar=(x,y,z,l,t,d,c=color)=>glass(x,y,z,l,t,d,c)
  // 格子の立ち位置は点群の強い反射位置を優先。屋根の折点とは別。
  const uprights=[-5.76,.15,6.15,12.15,18.30]
  function roofHeight(x){
    const k=roof.findIndex(p=>p[0]>x)
    const [l,h]=roof[k-1],[b,t]=roof[k]
    return h+(t-h)*(x-l)/(b-l)
  }
  for(const x of uprights){
    const h=roofHeight(x)-.54
    bar(x,h/2,depth(x)-.14,.242,h,.374)
  }
  bar(-8.46,7.74,-.026,.032,15.48,.032,edge)
  // 柱の間隔と屋根の折れを合わせ、横桟は屋根に当たる位置で終える。
  for(let i=0;i<roof.length;i++){
    const [a,h]=roof[i],v=depth(a)
    if(i===0)continue
    const [b,k]=roof[i-1],w=depth(b)
    glass.bar(new T.Vector3(b,k-.298,w),new T.Vector3(a,h-.298,v),.576,color,.24)
    if(a>18.4)continue
    for(const y of row){
      if(y>k-.57)continue
      const end=y<=h-.57?a:b+(a-b)*(k-y-.57)/(k-h)
      if(end>b){
        const dz=depth(end)-w
        glass((b+end)/2,y,w+dz*.5+.042,Math.hypot(end-b,dz),.113,.17,color,-Math.atan2(dz,end-b))
      }
    }
  }
  for(const [a,b,h] of [[25.073,29.720,2.32],[36.502,38.62,2.414]]){
    for(const x of [a,b])bar(x,h/2,depth(x)+.04,.088,h,.145,edge)
    bar((a+b)/2,h,depth((a+b)/2)+.04,b-a,.081,.145,edge)
  }
  const sx=z=>-8.46-.00146*z
  for(const z of side.slice(0,-1))bar(sx(z),7.74,z,.236,15.48,.169)
  for(const y of row)glass(sx(-20.51),y,-20.51,.133,.109,Math.hypot(41.02,41.02*.00146),color,-Math.atan(.00146))
  bar(-8.43,15.73,-20.53,.214,.602,41)
  for(const [a,b,w] of [[-35,-27.7,.98],[-13.3,-6.1,1.03],[-2.5,-.1,1.07]]){
    const z=(a+b)/2
    bar(sx(z)-w/2,b> -1?2.449:2.494,z,w,.119,b-a)
  }
  for(const [a,b,h] of doors){
    for(const z of [a,b])bar(sx(z)-.086,h/2,z,.18,h,.077,edge)
    const z=(a+b)/2
    bar(sx(a)-.088,h,z,.18,.09,b-a,edge)
    bar(sx(z)-.125,h/2,z,.09,h,.048,edge)
  }
  const root=finish()
  emiratesCourt(root,light)
  // 天端を測量屋根の各勾配に合わせる。標本の上方は欠けが多く、その高さで切らない。
  const points=[],indices=[]
  for(const [x,z,r] of measured){
    const start=points.length/3
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
      const y=roofHeight(u+.00146*v)
      points.push(u,-.02,v,u,y+.02,v)
      const s=start+2*i,j=start+2*((i+1)%24)
      indices.push(s,j,s+1,s+1,j,j+1)
    }
  }
  const trunks=new T.BufferGeometry()
  trunks.setAttribute('position',new T.Float32BufferAttribute(points,3))
  trunks.setIndex(indices)
  trunks.computeVertexNormals()
  const bark=light.material(14,null,[.58,.418,.285],false,true)
  bark.fragmentShader=bark.fragmentShader.replace('vec3 fixtures=vec3(0.);',
    'vec3 fixtures=facadeLight(P,n,view,base,sampleGrit);')
  // 資料/灯り/首0・首2。ガラス横桟の間に見える帯は約14列。
  // 後で加わる15本も同じ材質。幹の法線から周方向を作り、閉じ目で周期を保つ。
  // FACADESでは共通シェーダーのkindが0に固定される。柱専用材だけ対象分岐を有効にする。
  bark.fragmentShader=bark.fragmentShader.replace('if(kind==14){', 'if(kind==0){')
  bark.fragmentShader=bark.fragmentShader.replace('vec3 alb=tint*col;',`
    vec3 alb=tint*col;
    float band18=P.y*5.;
    float angle18=atan(toolNormal.z,toolNormal.x+.000001);
    float angular18=length(fwidth(toolNormal.xz))*19.10;
    float wrap18=angle18*19.098593;
    float axis18=max(.001,fwidth(band18));
    float joint18=1.-smoothstep(.043,.092+.42*axis18,abs(fract(band18+.5)-.5));
    float near18=1.-smoothstep(.26,.91,axis18);
    // 葉軸の幅や色の差は4K近景で確認できる。軸ごとの変動は近景だけに残す。
    float strand18=mod(floor(wrap18)+60.,120.);
    float variation18=fract(sin(strand18*12.9898+19.18)*43758.5453);
    float fine18=1.-smoothstep(.2,.77,angular18);
    float rib18=sin(wrap18*6.2831853+.12*sin(P.y*1.7+variation18*6.2831853))*fine18;
    float sub18=sin(wrap18*12.5663706+variation18*.9)*
      (1.-smoothstep(.18,.65,fwidth(wrap18*2.)));
    float color18=1.+fine18*(variation18-.5)*.48;
    float seamCell18=floor(P.y*2.7+variation18*7.);
    float seamRand18=fract(sin(strand18*43.19+seamCell18*17.37)*19341.137);
    float seamPos18=fract(P.y*2.7+variation18*7.);
    float overlap18=step(.78,seamRand18)*(1.-smoothstep(.035,.11,abs(seamPos18-.5)))*fine18;
    float shape18=(1.-.36*near18*joint18+.095*rib18+.065*sub18-.17*overlap18)*color18;
    float foot18=1.-smoothstep(.1,3.15,P.y);
    float highlight18=pow(max(0.,dot(n.xz,normalize(vec2(.45,-.81)))),3.);
    result=(result+alb*vec3(.22,.18,.13)*(1.-power)+alb*power*vec3(.44,.319,.202)*(.19+foot18+.29*highlight18))*shape18;
    alb*=shape18;`)
  root.add(new T.Mesh(trunks,bark))
  root.updateMatrix()
  const inv=root.matrix.clone().invert()
  // 18.39mより先は点群が連続した明るい面。折点で元三角形を切り、開口をそのまま残す。
  function clip(near){
    const geometry=new T.BufferGeometry(),points=[]
    for(let i=0;i<source.length;i+=9){
      const tri=[0,3,6].map(j=>new T.Vector3().fromArray(source,i+j).applyMatrix4(inv))
      const poly=[]
      for(let j=0;j<3;j++){
        const a=tri[j],b=tri[(j+1)%3]
        const inside=a.x<18.391
        if(near===inside)poly.push(a)
        if(inside!==(b.x<18.391))poly.push(a.clone().lerp(b,(18.391-a.x)/(b.x-a.x)))
      }
      for(let j=2;j<poly.length;j++)for(const p of [poly[0],poly[j-1],poly[j]])points.push(p.x,p.y,p.z)
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geometry.computeVertexNormals()
    return geometry
  }
  root.add(new T.Mesh(clip(false),light.material(0,null,[.81,.827,.823],false,true)))
  const skinGeometry=clip(true)
  const skin=light.material(0,null,[.202,.296,.366],false,true)
  skin.transparent=true
  skin.fragmentShader=skin.fragmentShader.replace('if(any(isnan(result))',`
    vec3 ray=reflect(-view,n);
    vec3 env=mix(vec3(.214,.187,.146)*mix(1.,.16,power),
        atmosphere(ray)*mix(.6,.126,power),smoothstep(-.05,.19,ray.y));
    result=mix(result,env,.26+.25*pow(1.-sat(dot(n,view)),4.));
    if(any(isnan(result))`).replace('haze(result,P),0.,16.),1.);',
    'haze(result,P),0.,16.),.31+.64*pow(1.-sat(dot(n,view)),5.));')
  skin.depthWrite=false
  skin.side=T.FrontSide
  root.add(new T.Mesh(skinGeometry,skin))
  return root
}
const source=new WeakMap()
const build=facade(key,l=>create(l,source.get(l)),(ix,p)=>{
  if(ix.length!==26641*3)return null
  const ids=[]
  for(let i=10373;i<=10448;i++){
    for(let a=3*i;a<3*i+3;a++){
      const j=ix[a]*3,x=p[j]-pose[0],z=p[j+2]-pose[1]
      const u=x*pose[3]-z*pose[2],v=x*pose[2]+z*pose[3]
      if(i<10431?Math.abs(u+8.46)>.075:Math.abs(v)>.063)return null
    }
    ids.push(i*3)
  }
  return ids
})
export function install(meshes,light){
  if(!source.has(light)){
    const g=meshes.find(m=>m.userData.label===key)?.geometry
    if(g?.index.count!==26641*3)return
    const p=g.attributes.position.array,v=[]
    for(let i=10373*3;i<10449*3;i++){
      const j=3*g.index.array[i];v.push(p[j],p[j+1],p[j+2])
    }
    source.set(light,v)
  }
  build(meshes,light)
  // 外装はfacadeのキャッシュで再入場時に再利用される。区画が外れた時は
  // WebGLの子部材・インスタンスのGPU資源を解放し、次回は自動的に再転送する。
  const owner=meshes.find(m=>m.userData.label===key)
  const root=owner?.getObjectByName('外装061')
  if(root)owner.geometry.addEventListener('dispose',()=>{
    root.traverse(part=>{
      if(part.isInstancedMesh)part.dispose()
      part.geometry?.dispose()
      if(Array.isArray(part.material))part.material.forEach(m=>m.dispose())
      else part.material?.dispose()
    })
  })
}
