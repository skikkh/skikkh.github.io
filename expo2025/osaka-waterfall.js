// E02 正面448・西304。会期映像 QHDg_Nxh8MI 24.625–30.531秒 / 3137.301–3138.903秒。
// 節点は osaka.dat。水膜がすぼまり、縁がほどけ、粒に分かれる位置と流速は映像からの近似。
import * as T from './lib/three.module.min.js'
import {batch} from './osaka-entry.js'
export function fallingWater(root,materials,light,mobile,west=false){
  const p=west?new T.Vector3(311.62,3.5,-178.55):new T.Vector3(340.47,3.7,-166.72)
  const end=west?new T.Vector3(310.94,.038,-178.19):new T.Vector3(340.073,.038,-166.048)
  const dx=end.x-p.x,dz=end.z-p.z,drop=p.y-end.y,reach=Math.hypot(dx,dz)
  const ux=dx/reach,uz=dz/reach,flight=Math.sqrt(2*drop/9.81)
  const k=batch(),rows=mobile?18:32,beads=(mobile?70:112)+(west?(mobile?26:46):0)
  const edges=[-1,-.41,.48,1],cols=mobile?3:4
  // 3筋の上端をつなぎ、両縁と折り目だけ光を強く返す。裏面も共通のガラス材で描く。
  for(let j=0;j<=rows;j++)for(let b=0;b<3;b++)for(let i=0;i<cols;i++){
    const rim=(b===0&&i===0)||(b===2&&i===cols-1)
    const a=k.pt(p,0xffffff,0,rim?.83:i===cols-1?.44:.19)
    if(j&&i)k.face(a-3*cols-1,a-3*cols,a,a-1)
  }
  // 水滴はそれぞれ幅と長さを変え、細長い反射の芯から縁へ透ける。固定した初期値から毎回同じ時刻を再現。
  const parts=[]
  let seed=west?304:448
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<beads;i++){
    const a=k.pt(p,0x9bafbf,0,.05)
    k.pt(p,0xbacfd9,0,.18);k.pt(p,0xffffff,0,.78)
    k.pt(p,0xfaffff,0,.29);k.pt(p,0xeaf8ff,0,.08)
    k.index.push(a,a+1,a+2,a,a+2,a+3,a+4,a+2,a+1,a+4,a+3,a+2)
    // 西の夜は3138.502秒のように、膜の近くから縁が飛び散る。
    const fringe=west&&i%3===0
    const size=rand(),angle=rand()*Math.PI*2
    parts.push({a,phase:(i+rand())/beads,start:(fringe?.11:.46)+.18*rand(),
      drift:(rand()-.5)*(fringe?.36:.15),side:(rand()-.5)*(fringe?.47:.16),
      width:.004+.0125*size,len:.012+(fringe?.047:west?.088:.069)*size*rand(),
      ca:Math.cos(angle),sa:Math.sin(angle),bias:rand()-.5,fringe})
  }
  const mesh=k.build(root,materials.glass,west?'E02 西の膜端の落水':'E02 正面の膜端の落水')
  mesh.geometry.boundingSphere=new T.Sphere(p.clone().lerp(end,.5),2.44)
  light.cutouts.push({m:mesh,mat:materials.glass,cutout:materials.cutout})
  // 静止中の長い履歴で水が霞まないよう、見えている流れの幅だけ同じ合成を短い履歴で行う。
  // カメラを止めた時も滴は動く。既存の材質と同じプログラムなので、両方の描画方式で共通。
  const steps=12,curve=Array.from({length:steps+1},()=>new T.Vector3())
  let seen,strip
  mesh.onBeforeRender=(renderer,scene,camera)=>{seen=camera}
  const flows=light.osakaFlowHistory ??= []
  flows.push((grade,camera,temporal)=>{
    if(strip)strip.visible=false
    const active=temporal&&seen===camera&&mesh.visible&&grade.material.uniforms.cycle.value>.34
    seen=null
    if(!active||camera.position.distanceToSquared(p)>26*26)return
    for(let i=0;i<=steps;i++){
      const t=i/steps,q=curve[i]
      q.set(p.x+dx*t,p.y-drop*t*t,p.z+dz*t).applyMatrix4(camera.matrixWorldInverse)
      if(q.z>-.5)return
      const depth=-q.z
      q.applyMatrix4(camera.projectionMatrix)
      q.z=depth
    }
    if(!strip){
      const m=grade.material,g=new T.PlaneGeometry(2,2,1,steps)
      const history=new T.ShaderMaterial({vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,
        defines:m.defines,uniforms:{...m.uniforms,cycle:{value:.34}},depthTest:false,depthWrite:false})
      strip=new T.Mesh(g,history)
      strip.name=mesh.name+'の履歴'
      strip.renderOrder=grade.renderOrder+1
      strip.frustumCulled=false
      // 撮影時の等倍描画も同じ grade を使う。通常フレームの外に補正を持ち越さない。
      strip.onAfterRender=()=>{strip.visible=false}
      grade.add(strip)
    }
    const {position,uv}=strip.geometry.attributes,aspect=camera.aspect
    for(let i=0;i<=steps;i++){
      const a=curve[Math.max(0,i-1)],b=curve[Math.min(steps,i+1)],q=curve[i]
      const x=(b.x-a.x)*aspect,y=b.y-a.y
      const r=(.144+(west?.111:.024)*i/steps)*camera.projectionMatrix.elements[5]/q.z
      const scale=r/Math.max(.00001,Math.hypot(x,y))
      for(let j=0;j<2;j++){
        const k=(j?1:-1)*scale,u=q.x-k*y/aspect,v=q.y+k*x
        position.setXY(i*2+j,u,v)
        uv.setXY(i*2+j,.5+.5*u,.5+.5*v)
      }
    }
    position.needsUpdate=uv.needsUpdate=true
    strip.visible=true
  })
  const pos=mesh.geometry.attributes.position
  // 水の面の傾きと一緒に縁の反射を動かす。共通のガラス材を使い、夜は照明の色かぶりを補う。
  const reflection=pos.clone().setUsage(T.DynamicDrawUsage)
  const colors=mesh.geometry.attributes.color
  for(let i=0;i<colors.count;i++)reflection.setXYZ(i,colors.getX(i),colors.getY(i),colors.getZ(i))
  mesh.geometry.setAttribute('color',reflection)
  pos.setUsage(T.DynamicDrawUsage)
  let red,green,blue
  function shine(i,power){
    reflection.setXYZ(i,red*power,green*power,blue*power)
  }
  const {sin,cos,min,max}=Math
  let last=-1,lastDark=-1
  return (eye,t)=>{
    const near=eye.distanceToSquared(p)<(mobile?51:80)**2
    mesh.visible=near
    if(!near)return
    const dark=max(light.uniforms.night.value,light.uniforms.after.value)
    if(last===t&&lastDark===dark)return
    last=t;lastDark=dark
    red=1+2.45*dark;green=1+3.57*dark;blue=1+4.71*dark
    const clock=t+(west?1.37:0)
    // v は出水からの経過時間の比。波の位相を出水時刻に結びつけ、落ちるほど鉛直速度が増す。
    for(let j=0;j<=rows;j++){
      const v=.76*j/rows,h=p.y-drop*v*v,t0=clock-v*flight
      const wobble=v*(.029*sin(12*t0)+.011*sin(54*t0))
      const advance=reach*v+v*(.036*cos(15*t0)+.012*sin(42*t0))
      const half=(.027+.087/(1+13*v*v))*(1+.14*sin(36*t0)*v)
      const split=west?max(0,(v-.17)/.59):max(0,(v-.38)/.38)
      for(let b=0;b<3;b++){
        const wave=sin(51*t0+2*b)
        const cut=(b===1?.69:west?.48:.59)+.063*cos(14*t0+3*b)+.04*wave
        const width=min(1,max(0,(cut-v)/.16))
        const middle=(edges[b]+edges[b+1])*.5
        for(let i=0;i<cols;i++){
          const u=middle+(edges[b+1]-edges[b])*(i/(cols-1)-.5)*width
          const side=half*u+wobble+split*(.027*wave+.016*(b-1))
          const bend=sin(4*u+25*t0),wavelet=cos(9*u-59*t0)
          const fold=west?.024*bend+.014*wavelet:.018*bend+.009*wavelet
          const d=advance+min(1,v*8)*(fold+.025*u*u)+.027*split*cos(43*t0+b)
          const id=(j*3+b)*cols+i
          pos.setXYZ(id,p.x+ux*d-uz*side,h,p.z+uz*d+ux*side)
          const rim=(b===0&&i===0)||(b===2&&i===cols-1)
          const glint=max(0,wavelet+.35*bend)
          shine(id,(rim?1.74:i===cols-1?1.21:.79)+.34*bend+.68*glint*glint)
        }
      }
    }
    for(let i=0;i<parts.length;i++){
      const q=parts[i],cycle=clock/(flight*(1-q.start))+q.phase
      const life=cycle-Math.floor(cycle),v=q.start+(1-q.start)*life
      const t0=clock-v*flight
      const d=reach*v+v*(.036*cos(15*t0)+.012*sin(42*t0))+q.drift*life
      const side=v*(.033*sin(12*t0)+.011*sin(54*t0))+q.side*(q.fringe?.36+.64*life:.22+.78*life)
      const x=p.x+ux*d-uz*side,z=p.z+uz*d+ux*side,h=p.y-drop*v*v
      const scale=min(1,life*9,(1-life)*26)*(1+.24*sin(38*clock+i))
      const r=q.width*scale*(1+.25*sin(24*t0)),l=min(q.len*scale*(.45+.78*v),h-end.y),tilt=l/(2*drop*v)
      const a=q.a,rx=q.ca*r,rz=q.sa*r
      const flash=sin(47*clock+2*i)
      shine(a+1,.62-.32*flash)
      shine(a+2,2.41+.91*flash)
      shine(a+3,1.06+.52*flash)
      pos.setXYZ(a,x-dx*tilt+rz*q.bias,h+l,z-dz*tilt-rx*q.bias)
      pos.setXYZ(a+1,x+rx,h+q.bias*l,z+rz)
      pos.setXYZ(a+2,x-rz*.69,h-(.24+.4*q.bias)*l,z+rx*.69)
      pos.setXYZ(a+3,x-rx,h-(.16+q.bias)*l,z-rz)
      pos.setXYZ(a+4,x+dx*tilt+rx*.44,h-l,z+dz*tilt+rz*.44)
    }
    pos.needsUpdate=true
    reflection.needsUpdate=true
  }
}
