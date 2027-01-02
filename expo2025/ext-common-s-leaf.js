// 会場の広葉樹・枝先の葉。協会の360度実写 866-0〜3、180-2・3、28-1 に多い、細長い葉が枝先に集まる姿を手本にした。
// 樹種の同定ではない。葉の大きさは写真の幹や手すりとの比から、長さ10〜13cm、幅3〜4cm。
// 近くの一枚ずつの葉と、離れて見る房の画像は、同じ葉柄の位置と向きから作る。距離で葉の並びが変わらない。
import * as T from './lib/three.module.min.js'
const tau=2*Math.PI,breadth=.39,span=1.16
// 1本の小枝の葉13枚。下の4枚は互い違い、残る9枚は枝先に輪になって開く。
const blades=Array.from({length:13},(_,i)=>{
  const low=i<4,k=i-4
  const angle=low?(i%2?-1:1)*(1.02+.16*Math.sin(i*3.8)):-1.36+2.72*((k*4)%9)/8+.10*Math.sin(k*5.1)
  return {foot:low?.20+.135*i+.02*Math.sin(i*4.4):.765+.021*k,u:Math.sin(angle),v:Math.cos(angle),
    length:(low?.262:.292-.030*Math.abs(angle))*(1+.10*Math.sin(i*2.57+.4)),width:.040+.005*Math.cos(i*4.33),
    // 小枝の面から起き上がる向き。房の画像では面に投影した形になる。
    lift:.62*Math.sin(i*2.4+.7),tone:.50+.32*Math.sin(1.81*i+.43)}
})
// 葉身の幅。付け根寄りで最も広く、先は細くとがる。
const outline=t=>Math.max(0,4.25*t*(1-t)*(1.28-.56*t))
// 房の画像。R=覆う割合、G=明るさ、B・A=葉の向き。
export function shootField(){
  const n=256,buf=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=((i+.5)/n*2-1)*breadth,y=(j+.5)/n*span,k=(j*n+i)*4
    if(y<=.94&&Math.abs(x)<.0085-.005*y)buf.set([255,18,128,128],k)
    for(const b of blades){
      const c=Math.cos(b.lift),l=b.length*Math.hypot(b.u*c,b.v),u=b.u*c*b.length/l,v=b.v*b.length/l
      const along=(x*u+(y-b.foot)*v)/l
      if(along<0||along>1)continue
      const side=(x*v-(y-b.foot)*u)/b.width,t=(along-.10)/.90
      if(Math.abs(side)>Math.max(t<.02?.06:.03,outline(t)))continue
      buf[k]=255
      buf[k+1]=t<0?18:Math.round(255*(.21+.51*b.tone+.16*t-(Math.abs(side)<.07?.07:0)))
      buf[k+2]=Math.round(128+89*u-26*side)
      buf[k+3]=Math.round(128+103*v)
    }
  }
  const tex=new T.DataTexture(buf,n,n)
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=2
  tex.needsUpdate=true
  return tex
}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// 主軸と2本の側軸。側軸は実際の分かれ目で向きを変える。
const shoots=[[0,0,0,1,1],[.24,2.16,.86,.74,.95],[.50,4.59,.98,.66,.88]].map(([start,angle,open,length,width])=>{
  const radial=V(Math.cos(angle),Math.sin(angle),0)
  const stem=radial.clone().multiplyScalar(Math.sin(open));stem.z=Math.cos(open)
  const across=radial.clone().multiplyScalar(Math.cos(open));across.z=-Math.sin(open)
  if(start)across.applyAxisAngle(stem,.66)
  const normal=stem.clone().cross(across)
  const at=(x,t,lift=0)=>V(0,0,start).addScaledVector(stem,t*length).addScaledVector(across,x*width).addScaledVector(normal,lift*width)
  return {at,normal,across,stem,width}
})
function shape(position,facing,seed,index,near){
  const g=new T.InstancedBufferGeometry(),n=position.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('limb',new T.Float32BufferAttribute(near?new Float32Array(3*n):facing,3))
  g.setAttribute('seedData',new T.Float32BufferAttribute(seed,4))
  if(near)g.setAttribute('facing',new T.Float32BufferAttribute(facing,4))
  g.setIndex(index);g.instanceCount=0
  if(!near)return g
  let extent=0
  for(let i=0;i<position.length;i+=3)extent=Math.max(extent,Math.hypot(position[i],position[i+1],position[i+2]-.5))
  // tree-view.js の視野判定。株の全ての向き、風、葉先の垂れを含む。
  g.userData.bounds=(a,k,s,i)=>{
    const x=a[k+4]-a[k],y=a[k+5]-a[k+1],z=a[k+6]-a[k+2]
    s[i]=a[k]+x*.5;s[i+1]=a[k+1]+y*.5;s[i+2]=a[k+2]+z*.5;s[i+3]=(extent+.12)*Math.hypot(x,y,z)+.34
  }
  return g
}
// 少し離れた枝先。1枝あたり三角8枚。
export function sprayShape(){
  const position=[],normal=[],seed=[],index=[]
  for(const [i,{at,normal:n0,across,stem}]of shoots.entries()){
    const k=position.length/3,steps=i?1:2
    for(let j=0;j<=steps;j++)for(const side of [-1,1]){
      const t=j/steps
      position.push(...at(side*breadth,t*span).toArray())
      normal.push(...n0.clone().addScaledVector(across,.35*side).addScaledVector(stem,.44*(t-.4)).toArray())
      seed.push(2.25,.5,t,side)
    }
    for(let j=k;j<k+2*steps;j+=2)index.push(j,j+1,j+2,j+2,j+1,j+3)
  }
  return shape(position,normal,seed,index,false)
}
// 目の前の枝先。葉は主脈で折れ、縁が反り、先が下がる。1枝39枚、三角252枚（前は27枚、261枚）。
export function leafShape(){
  const position=[],facing=[],seed=[],index=[]
  const put=(p,n,kind,tone,t,x)=>{position.push(p.x,p.y,p.z);facing.push(n.x,n.y,n.z,0);seed.push(kind,tone,t,x);return position.length/3-1}
  for(const [i,{at,normal,across,stem,width}]of shoots.entries()){
    const start=position.length/3
    for(let j=0;j<2;j++)for(let k=0;k<3;k++){
      const n=normal.clone().multiplyScalar(Math.cos(tau*k/3)).addScaledVector(across,Math.sin(tau*k/3))
      put(at(0,j*.94).addScaledVector(n,width*(j?.0028:.0085)),n,.25,.5,k/3,0)
      if(j){const a=start+k,b=start+(k+1)%3;index.push(a,b,a+3,a+3,b,b+3)}
    }
    for(const [j,b]of blades.entries()){
      const c=Math.cos(b.lift),s=Math.sin(b.lift),tilt=Math.sin(2.62*j+3.4*i)
      // 葉の伸びる向き、葉の幅の向き、葉の表。
      const along=across.clone().multiplyScalar(b.u*c).addScaledVector(normal,b.u*s+.10*tilt).addScaledVector(stem,b.v).normalize()
      const face=normal.clone().addScaledVector(across,-.5*b.u*s).addScaledVector(along,-normal.dot(along)).normalize()
      const wide=along.clone().cross(face).normalize().applyAxisAngle(along,.42*tilt)
      face.copy(wide).cross(along).normalize()
      const foot=at(0,b.foot),L=b.length*width
      const point=(t,x)=>foot.clone().addScaledVector(along,L*(.10+.90*t)).addScaledVector(wide,b.width*width*x)
        .addScaledVector(face,width*(.010*Math.abs(x)-(.020+.012*Math.cos(j*3+i))*t*t))
      const kind=.96+.12*b.tone
      const blade=(p,t,x)=>put(p,face.clone().addScaledVector(wide,-.26*x).addScaledVector(along,.22*t).normalize(),kind,b.tone,t,x)
      const o=blade(foot,0,0)
      blade(point(.30,-.98),.30,-.98);blade(point(.66,-.80),.66,-.80)
      blade(point(1,0),1,0)
      blade(point(.66,.80),.66,.80);blade(point(.30,.98),.30,.98)
      const m=blade(point(.46,0),.46,0)
      for(let k=0;k<6;k++)index.push(o+k,o+(k+1)%6,m)
    }
  }
  return shape(position,facing,seed,index,true)
}
// 離れた木の枝1本分（約1.7m）の房の画像。細い側枝が2度分かれ、その先ごとに近くの葉と同じ大きさの葉が集まる。
export function branchField(){
  const n=512,buf=new Uint8Array(n*n*4)
  let s=20417
  const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  function stroke(x,y,l,a,w,tint,leaf){
    const c=Math.cos(a),d=Math.sin(a),u=x+c*l,v=y+d*l
    for(let j=Math.max(0,Math.floor(Math.min(y,v)-w));j<=Math.min(n-1,Math.ceil(Math.max(y,v)+w));j++)
      for(let i=Math.max(0,Math.floor(Math.min(x,u)-w));i<=Math.min(n-1,Math.ceil(Math.max(x,u)+w));i++){
        const t=((i-x)*c+(j-y)*d)/l,e=Math.abs((j-y)*c-(i-x)*d)/w
        if(t<0||t>1||e>(leaf?Math.max(.12,outline(t)):1-.6*t))continue
        const k=4*(j*n+i)
        buf[k]=255;buf[k+1]=255*tint*(leaf?.80+.20*t:1);buf[k+2]=128+Math.round(113*c);buf[k+3]=128+Math.round(110*d)
      }
  }
  // 小枝に沿って1枚ずつ互い違いに付く。束にすると、離れたとき帯状の塊に見える。
  function leaves(x,y,a,l,from){
    const c=Math.cos(a),d=Math.sin(a),m=Math.max(2,Math.round(l*(1-from)/7.5))
    for(let k=0;k<=m;k++){
      const t=from+(1-from)*(k+.5*rand())/(m+.5),end=k===m,b=end?a+.3*(rand()-.5):a+(k%2?1:-1)*(.55+.60*rand()),g=2+3*rand()
      const u=x+c*l*t+g*Math.cos(b),v=y+d*l*t+g*Math.sin(b),long=19+9*rand(),wide=3.9+1.6*rand(),tint=.40+.60*rand()
      // すでに葉がある所へは重ねない。隙間を残して、縮んでも塊にしない。
      if(!end&&[.35,.6,.85].filter(q=>buf[4*(Math.round(v+Math.sin(b)*long*q)*n+Math.round(u+Math.cos(b)*long*q))]).length>1)continue
      stroke(u,v,long,b,wide,tint,true)
    }
  }
  stroke(256,0,440,Math.PI/2,3.2,.27,false);leaves(256,380,Math.PI/2,82,0)
  for(let j=0;j<21;j++){
    const y=30+j*19.5,side=j%2?1:-1,a=Math.PI/2-side*(1.18-.030*j+.36*(rand()-.5)),l=(206-5.6*j)*(.62+.50*rand())
    stroke(256,y,l,a,1.5,.29,false);leaves(256,y,a,l,.42)
    const c=Math.cos(a),d=Math.sin(a)
    for(let q=1,m=Math.max(1,Math.round(l/46));q<=m;q++){
      const t=1-q/(m+.8),b=a+(q%2?1:-1)*(.60+.45*rand()),g=34+30*rand(),x=256+c*l*t,z=y+d*l*t
      stroke(x,z,g,b,1.1,.31,false);leaves(x,z,b,g,.30)
    }
  }
  const tex=new T.DataTexture(buf,n,n)
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}
