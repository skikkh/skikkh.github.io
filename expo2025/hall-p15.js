// P15 ベトナム館の内装。棟47の近景と一緒に取り付け、離れると解放する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {WIDTH,DEPTH,pool,world,local,hallFloor} from './hall-p15-plan.js'
import {regions,drawArt} from './hall-p15-art.js'
import {kit} from './hall-p15-kit.js'
import {build} from './hall-p15-room.js'

const SHOW=42,HIDE=50,MAKE=30
// 人形劇は定時の公演。300秒の周期のうち後半だけ、人形が簾の奥から水面へ出る。
const CYCLE=300,OPEN=170,CLOSE=290,TRAVEL=9
export function stagePosition(seconds){
  const t=((seconds%CYCLE)+CYCLE)%CYCLE
  const v=Math.max(0,Math.min(1,Math.min((t-OPEN)/TRAVEL,(CLOSE-t)/TRAVEL)))
  return v*v*(3.-2.*v)
}
const noise=`
float grain(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float drift(vec2 p){
  vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
}`
// 館内の灯りは頂点に焼いてある。ここでは材質の表情と会場共通の霞だけを足す。
const surfaces={
  // 塗装、木、陶器。縁だけわずかに光を拾う。
  solid:`float rim=pow(max(0.,1.-abs(dot(n,eye))),4.);tint*=1.+.16*rim;tint+=.018*rim;`,
  print:`tint*=texture2D(art,U).rgb;`,
  glow:`vec4 image=texture2D(art,max(U,vec2(0.)));if(U.x>-.5)tint*=image.rgb;`,
  // 灰みの砂色に白と茶の粒が混じるカーペット。粒は離れるほど平均の色へ消す。
  carpet:`
    float span=length(fwidth(U)),fine=1.-smoothstep(.004,.02,span),mid=1.-smoothstep(.03,.14,span);
    vec3 base=mix(vec3(.735,.7,.65),vec3(.8,.765,.715),drift(U*3.1));
    base+=mid*.16*(drift(U*34.)-.5)*vec3(1.,.97,.92)+fine*.34*(grain(floor(U*190.))-.5);
    tint*=base;`,
  // 緑に濁った水。ゆっくり動く面で上の灯りと赤い屋根を映す。
  water:`
    vec2 q=P.xz*5.;
    float a=drift(q*1.7+vec2(time*.17,time*.08)),b=drift(q*3.1-vec2(time*.11,time*.19));
    vec3 face=normalize(vec3((a-.5)*.34,1.,(b-.5)*.34));
    vec3 back=reflect(-eye,face);
    float fresnel=.05+.7*pow(clamp(1.-dot(eye,face),0.,1.),4.);
    vec3 mirror=mix(vec3(.10,.09,.08),vec3(.42,.17,.13),smoothstep(.0,.55,back.y)*(1.-smoothstep(.55,.9,back.y)));
    mirror+=vec3(1.,.93,.78)*smoothstep(.965,.995,back.y*.7+.3*drift(back.xz*9.+a))*.9;
    // 水中の灯りで水面そのものが明るい緑に見える。
    tint=mix(vec3(.085,.52,.29)*(.84+.32*a),mirror,fresnel*.8)+vec3(.12,.24,.17)*pow(b,3.);`
}
function materials(light,art){
  const make=(name,body,extra={})=>new T.ShaderMaterial({
    vertexShader:vert,vertexColors:true,side:T.DoubleSide,
    uniforms:{...light.uniforms,...(['print','glow','folk'].includes(name)?{art}:{})},
    fragmentShader:varying+air+noise+`
uniform float captureFloor;
uniform sampler2D art;
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P),tint=col*2.;
  if(dot(n,eye)<0.)n=-n;
  float opacity=1.;
  ${body}
  gl_FragColor=vec4(haze(tint,P),opacity);
}`,...extra})
  const all={}
  for(const [name,body]of Object.entries(surfaces))all[name]=make(name,body)
  all.actors=make('actors',surfaces.solid)
  all.folk=make('folk',surfaces.print)
  all.glass=make('glass','float edge=pow(max(0.,1.-abs(dot(n,eye))),3.);tint=vec3(.88,.95,.95);opacity=.07+.4*edge;',{transparent:true,depthWrite:false})
  return all
}
export function installHall({meshes,light,mobile}){
  const blank=new T.DataTexture(new Uint8Array([138,130,120,255]),1,1);blank.needsUpdate=true
  const art={value:blank},looks=materials(light,art),parts=[]
  // 組立が済むまでの仮の形。点を一つに集めた三角形なので何も描かれない。
  const waiting=()=>{
    const g=new T.BufferGeometry(),zero=n=>new T.Float32BufferAttribute(new Float32Array(3*n),n),[x,,z]=world(WIDTH/2,0,DEPTH/2)
    g.setAttribute('position',new T.Float32BufferAttribute([x,0,z,x,0,z,x,0,z],3));g.setAttribute('normal',zero(3));g.setAttribute('color',zero(3));g.setAttribute('uv',zero(2))
    return g
  }
  for(const [name,material]of Object.entries(looks)){
    const mesh=new T.Mesh(waiting(),material)
    mesh.name='P15 内装 '+name;mesh.visible=false;mesh.matrixAutoUpdate=false
    mesh.renderOrder=name==='glass'?2:0
    meshes.push(mesh);parts.push([name,mesh])
  }
  let work=null,ready=false,shown=false,closed=false,printed=null,last=performance.now(),entry
  function assemble(limit){
    const start=performance.now()
    work??=(()=>{const k=kit(regions,mobile);return {k,steps:build(k,mobile)}})()
    while(work.steps.length){
      work.steps.shift()()
      if(performance.now()-start>limit)return
    }
    for(const [name,mesh]of parts)if(work.k.batches[name]){mesh.geometry.dispose();mesh.geometry=work.k.geometry(name)}
    work.k.release();work=null;ready=true
  }
  function print(){
    const canvas=document.createElement('canvas')
    drawArt(canvas,mobile?.5:1)
    printed=new T.CanvasTexture(canvas)
    printed.flipY=false;printed.anisotropy=4;printed.generateMipmaps=true;printed.minFilter=T.LinearMipmapLinearFilter
    art.value=printed
  }
  // 外装に置かれていた仮の戸口（館名の板と台）は、本来の館内が見える間だけ外す。
  function opening(){
    const scene=parts[0][1].parent,group=scene?.getObjectByName('庇と入口　P14')
    if(!group)return []
    const saved=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
    const within=v=>v.x>15.7&&v.x<20.9&&v.z<-2.06&&v.z>-4.7
    group.updateMatrixWorld(true)
    const inverse=group.matrixWorld.clone().invert()
    group.traverse(o=>{
      if(o===group||!o.isMesh)return
      const relative=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
      if(o.isInstancedMesh){
        const list=[]
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,m);const original=m.clone();m.premultiply(relative).decompose(p,q,s)
          if(within(p)&&Math.abs(s.x)<6)list.push([i,original])
        }
        if(list.length)saved.push({mesh:o,list})
      }else{
        o.geometry.computeBoundingBox()
        const box=o.geometry.boundingBox.clone().applyMatrix4(relative)
        if(within(box.getCenter(p))&&box.min.x>15.6&&box.max.x<21)saved.push({mesh:o,visible:o.visible})
      }
    })
    return saved
  }
  function temporary(on){
    if(on&&!entry)return
    entry??=opening()
    const none=new T.Matrix4().makeScale(0,0,0)
    for(const {mesh,list,visible}of entry){
      if(!list){mesh.visible=on?visible:false;continue}
      for(const [i,original]of list)mesh.setMatrixAt(i,on?original:none)
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  function show(on){
    if(shown===on)return
    shown=on;temporary(!on)
    for(const [,mesh]of parts)mesh.visible=on&&mesh.geometry.index!==null
  }
  const [actors,folk]=['actors','folk'].map(id=>parts.find(([name])=>name===id)[1]),[ax,,az]=world(0,0,0),[bx,,bz]=world(-Math.sin(pool.yaw),0,Math.cos(pool.yaw))
  function perform(seconds){
    const out=stagePosition(seconds),back=1-out
    actors.visible=folk.visible=out>0
    if(!out)return
    // 簾の奥から前へ約1m。水面の揺れに合わせてわずかに上下する。
    actors.position.set((bx-ax)*back,.012*Math.sin(seconds*2.3)*out-.02*back,(bz-az)*back)
    actors.updateMatrix()
  }
  return {
    floor:(x,z,eye)=>closed?undefined:hallFloor(x,z,eye),
    update(camera,seconds=0){
      if(closed)return
      const now=performance.now(),gap=Math.min(600,now-last);last=now
      const p=camera.position,[u,d]=local(p.x,p.z)
      const far=Math.hypot(Math.max(0,-u,u-WIDTH),Math.max(0,-d,d-DEPTH),Math.max(0,p.y-7))
      if(far>HIDE){show(false);return}
      if(far>SHOW&&!shown)return
      // 直行で館内に現れたときは一度に、歩いて近づくときは1枚の描画時間の一部だけを使って組み立てる。
      if(!ready){assemble(far<3?Infinity:Math.max(7,gap*.45));if(!ready)return}
      else if(!printed&&far<MAKE)print()
      show(true)
      perform(seconds)
    },
    dispose(){
      if(closed)return
      show(false);closed=true
      work?.k.release();work=null
      printed?.dispose();blank.dispose();art.value=null;entry=null
    }
  }
}
