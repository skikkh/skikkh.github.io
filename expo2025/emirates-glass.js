// P18　東角の連続する二面。測量面の位置を保ったまま原画の代わりに透過面を置く。
import * as T from './lib/three.module.min.js'
import {wallKit,facade} from './glazing.js'
import {emiratesCourt} from './emirates-court.js'
const pose=[269.231127,88.590045,.4340454,-.900891]
import {emiratesMeasured as measured,emiratesRoof,emiratesRoofAt as roofHeight,emiratesSide as slant,emiratesDoors as doors,emiratesOutline as outline} from './emirates-interior-data.js'
const roof=emiratesRoof.slice(0,7)
const side=[-41.03,-38.64,-32.6,-26.52,-20.53,-14.58,-8.39,-2.32,-.026]
const row=[2.84,5.65,8.5,11.31,14.12]
const color=0xdfe6e7,edge=0xb4bec1
const key='3-47-0'
function create(light,source){
  const {glass,metal,pieces,finish}=wallKit(light,'061',...pose)
  const round=pieces(10,new T.CylinderGeometry(.5,.5,1,8,1))
  const depth=x=>x< -5.594?(x+5.594)*.0093:x>6.37?(x-6.37)*.00135:0
  const bar=(x,y,z,l,t,d,c=color)=>glass(x,y,z,l,t,d,c)
  // 格子の立ち位置は点群の強い反射位置を優先。屋根の折点とは別。
  const uprights=[-5.76,.15,6.15,12.15,18.30]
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
  // 上端は細い枠だけ。その奥の下がり壁は屋根下面と一緒に emirates-palms.js が置く（夜景 首4）。
  bar(-8.43,15.93,-20.53,.214,.2,41)
  sideWall()
  for(const [a,b,w] of [[-35,-27.7,.98],[-13.3,-6.1,1.03],[-2.5,-.1,1.07]]){
    const z=(a+b)/2
    bar(sx(z)-w/2,b> -1?2.449:2.494,z,w,.119,b-a)
  }
  for(const [a,b,h] of doors){
    for(const z of [a,b])bar(sx(z)-.086,h/2,z,.18,h,.077,edge)
    const z=(a+b)/2
    bar(sx(a)-.088,h,z,.18,.09,b-a,edge)
    // 敷居の溝。25秒の入口では床と舗装の境に暗い細い線が通る。
    metal(sx(z)-.02,.016,z,.085,.012,b-a,0x4a4d4d)
  }
  const panes=[]
  for(const [a,b,h,wide] of doors){
    const w=(b-a)/2-.05
    // 両開きの戸。閉じた組は間口の面に、開いた組は外側へ振る（入口は約105度、出口は約90度）。
    for(const s of [1,-1])leaf(s>0?a+.045:b-.045,s,w,h-.05,wide?(a>-20?1.83:1.57):0)
  }
  // 一枚の戸。縦框・上下の框・ガラス・両面の長い丸棒の取っ手。
  function leaf(hinge,s,w,h,turn){
    const c=Math.cos(turn),n=-Math.sin(turn),x0=sx(hinge)-.105,yaw=Math.atan2(n,c*s)
    const at=(l,y,off=0)=>[x0+n*l+off*c,y,hinge+s*c*l-off*n*s]
    const box=(l,y,wide,tall,deep,k=edge)=>{const p=at(l,y);glass(p[0],p[1],p[2],deep,tall,wide,k,yaw)}
    box(.035,h/2+.01,.07,h,.05);box(w-.035,h/2+.01,.07,h,.05)
    box(w/2,h-.03,w-.14,.08,.048);box(w/2,.075,w-.14,.11,.048)
    for(const o of [.085,-.085]){
      const p=at(w-.1,.62,o),q=at(w-.1,1.58,o)
      round.bar(new T.Vector3(...p),new T.Vector3(...q),.034,0x5d4a3e)
      for(const y of [.8,1.4])round.bar(new T.Vector3(...at(w-.1,y,0)),new T.Vector3(...at(w-.1,y,o)),.016,0x9a968f)
    }
    if(turn)panes.push([at(.07,.13),at(w-.07,.13),at(w-.07,h-.07),at(.07,h-.07)])
  }
  // 海側の斜めの側壁。夜景の首0・首4で、正面と同じ高さの横桟と白い柱が奥へ続くのが見える。
  // 柱の位置と、12.4mから先が連続した明るい面になることは点群の断面による。
  function sideWall(){
    const yaw=-Math.atan(.26919),k=Math.hypot(1,.26919),inward=[-.26919/k,1/k]
    const end=12.433
    for(const x of [-5.6,-.06,5.66,11.44]){
      const h=roofHeight(x)-.54
      glass(x+inward[0]*.16,h/2,slant(x)+inward[1]*.16,.242,h,.374,color,yaw)
    }
    glass(end,roofHeight(end)/2-.15,slant(end),.10,roofHeight(end)-.3,.14,edge,yaw)
    for(let i=1;i<roof.length;i++){
      const [b,p]=roof[i-1],[a,h]=roof[i]
      glass.bar(new T.Vector3(b,p-.298,slant(b)+.02),new T.Vector3(a,h-.298,slant(a)+.02),.576,color,.24)
      if(b>=end)continue
      for(const y of row){
        if(y>p-.57)continue
        const t=y<=h-.57?a:b+(a-b)*(p-y-.57)/(p-h)
        if(t>b)glass((b+t)/2,y,slant((b+t)/2)-.03,(t-b)*k,.113,.17,color,yaw)
      }
    }
    // 館内図の切れ目と、扉枠らしい点（3.5・4.6m）にある片側の戸。開閉方向と高さは未確認。
    for(const x of [3.5,4.62])glass(x,1.18,slant(x)-.03,.07,2.36,.13,edge,yaw)
    glass(4.06,2.36,slant(4.06)-.03,1.12*k,.08,.13,edge,yaw)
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
  function extend(geometry,more){
    const old=geometry.attributes.position.array,all=new Float32Array(old.length+more.length)
    all.set(old);all.set(more,old.length)
    geometry.setAttribute('position',new T.Float32BufferAttribute(all,3));geometry.computeVertexNormals()
    return geometry
  }
  // 斜めの側壁を屋根の折れで分け、外向きの三角形にする。
  function sidePoints(from,to){
    const stops=[from,...emiratesRoof.map(p=>p[0]).filter(x=>x>from+.01&&x<to-.01),to],points=[]
    for(let i=1;i<stops.length;i++){
      const a=stops[i-1],b=stops[i],A=[a,-.03,slant(a)],B=[b,-.03,slant(b)],C=[b,roofHeight(b),slant(b)],D=[a,roofHeight(a),slant(a)]
      points.push(...A,...C,...B,...A,...D,...C)
    }
    return points
  }
  const solid=extend(clip(false),sidePoints(12.433,59.11))
  // 奥の端面は、外側の仕上げを確かめられる写真がないので元の面を残し、館内側だけ無地の壁を立てる。
  {
    const [a,b]=[outline[1],outline[2]],i=[-.84,-.53].map(v=>v*.09),h=roofHeight(50)-.02
    const p=[a[0]+i[0],a[1]+i[1]],q=[b[0]+i[0],b[1]+i[1]]
    extend(solid,[p[0],0,p[1],q[0],h,q[1],q[0],0,q[1],p[0],0,p[1],p[0],h,p[1],q[0],h,q[1]])
  }
  const wall=new T.Mesh(solid,light.material(0,null,[.81,.827,.823],false,true))
  wall.name='P18 不透明の壁';root.add(wall)
  const skinGeometry=clip(true)
  // 側壁の透明部と、開いた戸のガラスを同じ膜へ加える。戸は両側から見えるので二面。
  extend(skinGeometry,sidePoints(-8.40,12.433))
  extend(skinGeometry,panes.flatMap(([a,b,c,d])=>[a,b,c,a,c,d,a,c,b,a,d,c].flat()))
  const skin=light.material(0,null,[.202,.296,.366],false,true)
  // 開いた扉の間口にはガラスを残さない。
  skin.fragmentShader=skin.fragmentShader.replace('vec3 base=tint*col;',`vec3 base=tint*col;
    vec2 door18=P.xz-vec2(${pose[0]},${pose[1]});
    door18=vec2(-.900891*door18.x-.4340454*door18.y,.4340454*door18.x-.900891*door18.y);
    if(door18.x>-8.53&&door18.x<-8.3&&P.y<2.38&&(${doors.filter(d=>d[3]).map(d=>`door18.y>${d[0].toFixed(2)}&&door18.y<${d[1].toFixed(2)}`).join('||')}))discard;`)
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
  const film=new T.Mesh(skinGeometry,skin);film.name='P18 ガラス';root.add(film)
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
  // 海側の斜めの側壁。模様を貼った平面を、ガラスと明るい面に置き換える。
  for(const i of [10371,10372,10455,10456,10457,10458,10459,10460,10461,10462]){
    for(let a=3*i;a<3*i+3;a++){
      const j=ix[a]*3,x=p[j]-pose[0],z=p[j+2]-pose[1]
      const u=x*pose[3]-z*pose[2],v=x*pose[2]+z*pose[3]
      if(Math.abs(v-slant(u))>.12)return null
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
