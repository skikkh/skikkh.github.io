import {railOffset} from './escalators.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'

// PLATEAU frn:5010 の上り通路。横断路・昇降機に向かう下の通路は既存の処理に任せる。
// 木組みのGPU転送が済むと座標配列は解放されるため、歩行に使う面だけ先に取り出す。
const ramps=[[4436,8386],[18575,4052],[40115,1434]]
// frn:2000 のうち内縁、高い歩廊とその前後、展望部の縁。低い植栽柵や昇降機は含まない。
const fences=[[0,516],[1132,436],[1684,956],[3376,996],[4540,620],[5204,1548],[32560,140],[32764,324],[33116,444],[33560,68],[33664,1004],[34668,180],[47996,284],[48280,20],[73340,236],[73828,380],[99280,332],[128552,300],[129200,988],[130188,716],[165896,292],[195620,372],[195992,612],[198020,28]]
// RU-in73/74・65/66。横断路両端と途中の勾配を元の床面から読み、上段と別の歩行面にする。
const spans=[[23147,2],[23513,2]]
const landings=[[23143,4],[23515,4]]
const railsAcross=[[47174,2],[1582,2],[73814,2],[129086,2]]
const cell=x=>Math.floor(x*.25)
function store(map,shape,left,right,near,far,pad){
  for(let x=cell(left-pad);x<=cell(right+pad);x++)for(let z=cell(near-pad);z<=cell(far+pad);z++){
    const i=x*256+z
    if(!map.has(i))map.set(i,[])
    map.get(i).push(shape)
  }
}
function surface(map,geo,first,count,main){
  const v=geo.attributes.position.array,idx=geo.index.array,uv=geo.attributes.uv.array
  for(let j=3*first;j<3*(first+count);j+=3){
    const a=idx[j]*3
    if(v[a+1]<10.7||main&&uv[idx[j]*2]>=1.5)continue
    const x=v[a],z=v[a+2],r=x*x+z*z
    if(main&&r>316*316&&!(x>268&&z> -182&&z<12))continue
    const b=idx[j+1]*3,c=idx[j+2]*3,y=v[a+1]
    const dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z,dy=v[b+1]-y,ey=v[c+1]-y
    const det=dx*ez-dz*ex
    if(Math.abs(det)<1e-6)continue
    const u=(dy*ez-ey*dz)/det,w=(dx*ey-ex*dy)/det
    if(u*u+w*w>.52)continue
    const face=[x,z,y,ez/det,-ex/det,-dz/det,dx/det,u,w]
    store(map,face,Math.min(x,v[b],v[c]),Math.max(x,v[b],v[c]),Math.min(z,v[b+2],v[c+2]),Math.max(z,v[b+2],v[c+2]),.002)
  }
}
function height(map,x,z){
  const list=map.get(cell(x)*256+cell(z))
  if(!list)return
  let h=-1
  for(const f of list){
    const dx=x-f[0],dz=z-f[1],s=f[3]*dx+f[4]*dz
    if(s<-.00012||s>1.00012)continue
    const t=f[5]*dx+f[6]*dz
    if(t>=-.00012&&s+t<=1.00012)h=Math.max(h,f[2]+f[7]*dx+f[8]*dz)
  }
  if(h>10.6)return h
}
// 幅約50mmの網の上面で内部の辺を相殺し、両小口を結ぶ二辺の中点を笠木の軸にする。
function centre(geo,first,count){
  const v=geo.attributes.position,idx=geo.index.array
  const points=new Map(),edges=new Map(),ids=[]
  for(let i=first*3;i<(first+count)*3;i++){
    const j=idx[i],x=v.getX(j),y=v.getY(j),z=v.getZ(j)
    const key=x+'/'+z
    if(!points.has(key))points.set(key,{id:points.size,x,z,y,next:[]})
    const p=points.get(key)
    p.y=Math.max(p.y,y)
    ids.push(p)
  }
  for(let i=0;i<ids.length;i+=3){
    if(ids[i].y!==v.getY(idx[first*3+i])||ids[i+1].y!==v.getY(idx[first*3+i+1])||ids[i+2].y!==v.getY(idx[first*3+i+2]))continue
    for(let j=0;j<3;j++){
      const a=ids[i+j],b=ids[i+(j+1)%3],key=Math.min(a.id,b.id)*1024+Math.max(a.id,b.id)
      if(!edges.delete(key))edges.set(key,[a,b])
    }
  }
  const ends=[]
  for(const [a,b] of edges.values()){
    if(Math.hypot(a.x-b.x,a.z-b.z)<.095)ends.push(a,b)
    else{a.next.push(b);b.next.push(a)}
  }
  if(ends.length!==4)throw Error('屋上の柵の小口を再照合してください '+first)
  function side(p){
    const path=[]
    while(p&&path.length<=points.size){
      const next=p.next.find(q=>q!==path.at(-1))
      path.push(p);p=next
    }
    return path
  }
  const left=side(ends[0]),right=side(ends[1])
  // 分岐の2か所は片側だけに中間頂点がある。対応する頂点だけを組にする。
  const path=[]
  for(const a of left){
    const b=right.find(q=>Math.abs(q.x-a.x)<.086&&Math.abs(q.z-a.z)<.086)
    if(!b)continue
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=(a.y+b.y)*.5
    const move=x*x+z*z<308**2&&railOffset(x,z,a===left[0]||a===left.at(-1))
    if(move){
      a.move=b.move=move
      path.push([x+move[0],y,z+move[1]])
    }else path.push([x,y,z])
  }
  if(path.length!==Math.min(left.length,right.length))throw Error('屋上の柵の対応を再照合してください '+first)
  // 網・笠木・接触判定を一緒に動かし、旧モデルの折返しだけが乗降口へ残るのを防ぐ。
  for(let i=0;i<ids.length;i++){
    const p=ids[i]
    if(p.move){
      const index=idx[first*3+i]
      v.setX(index,p.x+p.move[0])
      v.setZ(index,p.z+p.move[1])
    }
  }
  return path
}
export function ringWalk(ring,scene,light){
  const floor=new Map(),ramp=new Map(),barriers=new Map(),rails=[]
  const get=id=>ring.find(m=>m.userData.group===id).geometry
  const steps=get(101),net=get(200)
  if(steps.index.count!==46251*3||net.index.count!==199076*3)throw Error('屋上の通路の位置を再照合してください')
  for(const m of ring)if(m.userData.group===100)surface(floor,m.geometry,0,m.geometry.index.count/3,true)
  for(const [first,n] of ramps)surface(ramp,steps,first,n,false)
  const doors=[],underpass=new Map()
  for(const [first,n] of spans)surface(underpass,steps,first,n,false)
  for(const [first,n] of spans)surface(floor,steps,first,n,false)
  for(const [first,n] of [...fences,...railsAcross]){
    const path=centre(net,first,n)
    rails.push(path)
    if(rails.length>fences.length){
      const far=path.reduce((a,b)=>Math.hypot(a[0],a[2])>Math.hypot(b[0],b[2])?a:b)
      if((rails.length-fences.length)%2)doors.push([far])
      else doors.at(-1).push(far)
    }
    for(let j=1;j<path.length;j++){
      const [x,y,z]=path[j-1],[u,h,v]=path[j],dx=u-x,dz=v-z
      const a=[x,z,y,dx,dz,h-y,1/(dx*dx+dz*dz)]
      store(barriers,a,Math.min(u,x),Math.max(u,x),Math.min(v,z),Math.max(v,z),.91)
    }
  }
  net.attributes.position.needsUpdate=true
  for(const [[x,y,z],[u,h,v]] of doors){
    const dx=u-x,dz=v-z
    const a=[x,z,y,dx,dz,h-y,1/(dx*dx+dz*dz)]
    store(barriers,a,Math.min(u,x),Math.max(u,x),Math.min(v,z),Math.max(v,z),.91)
  }
  const slab=(x,z)=>height(floor,x,z)
  const high=(x,z)=>height(ramp,x,z)
  // 南西は上段が横断路の真上を通る。重なる部分では、今歩いている高さに続く床を優先。
  function level(x,z,eye){
    const top=high(x,z)
    if(top===undefined)return slab(x,z)
    if(top>eye){
      const low=height(underpass,x,z)
      if(low!==undefined&&Math.abs(low+1.67-eye)<.62)return low
    }
    return top
  }
  function blocked(x,z,eye){
    const list=barriers.get(cell(x)*256+cell(z))
    if(!list)return false
    for(const a of list){
      const dx=x-a[0],dz=z-a[1],s=Math.min(1,Math.max(0,(dx*a[3]+dz*a[4])*a[6]))
      if((dx-s*a[3])**2+(dz-s*a[4])**2>.24**2)continue
      const head=eye-(a[2]+s*a[5])
      if(head>-.85&&head<1.05)return true
    }
    return false
  }
  // 手すり灯は近くに縁がある場合だけ軸に合わせる。旧データの植栽柵の上端を床と誤認しない。
  function anchor(x,y,z,inner){
    const list=barriers.get(cell(x)*256+cell(z))
    let best=inner?.9:.8,out=[x,y,z]
    if(list)for(const a of list){
      const s=Math.min(1,Math.max(0,((x-a[0])*a[3]+(z-a[1])*a[4])*a[6]))
      const u=a[0]+s*a[3],v=a[1]+s*a[4],gap=Math.hypot(x-u,z-v)
      if(gap>=best)continue
      best=gap
      out=[u,a[2]+s*a[5]-(inner?.63:.69),v]
    }
    return out
  }
  if(scene)boards(scene,light,steps,high,slab)
  return {slab,high,blocked,rails,anchor,doors,level}
}

// 上面を既存の三角形から取り出す。表裏が混ざるため法線を上に向け、
// 形を変えずに長い辺を中点で分割する。隣の面も同じ中点を使う。
function boards(scene,light,steps,high,slab){
  const v=steps.attributes.position,idx=steps.index.array
  const pos=[],norm=[],uv=[],shared=new Map(),faces=[]
  const vec=i=>new T.Vector3().fromBufferAttribute(v,i)
  for(const [start,n] of [...ramps,...spans,...landings])for(let j=start*3;j<3*(start+n);j+=3){
    const a=vec(idx[j]),b=vec(idx[j+1]),c=vec(idx[j+2])
    const face=T.Triangle.getNormal(a,b,c,new T.Vector3())
    if(Math.abs(face.y)<.82)continue
    const mid=a.clone().add(b).add(c).multiplyScalar(1/3)
    const back=landings.some(p=>p[0]===start)
    const cross=back||spans.some(p=>p[0]===start)
    const h=back?mid.y:(cross?slab:high)(mid.x,mid.z)
    if(h===undefined||Math.abs(h-mid.y)>.003)continue
    const points=face.y<0?[a,c,b]:[a,b,c]
    if(face.y<0)face.negate()
    const row=points.map(p=>{
      const key=p.x+'/'+p.y+'/'+p.z
      if(!shared.has(key))shared.set(key,new T.Vector3())
      const normal=shared.get(key)
      normal.add(face)
      return {p,normal,cross}
    })
    faces.push(row)
    idx[j+1]=idx[j+2]=idx[j]
  }
  const emit=(a,b,c)=>{
    const x=a.p.distanceToSquared(b.p),y=b.p.distanceToSquared(c.p),z=c.p.distanceToSquared(a.p)
    if(Math.max(x,y,z)>25){
      if(y>=x&&y>=z)[a,b,c]=[b,c,a]
      else if(z>=x)[a,b,c]=[c,a,b]
      const mid={cross:a.cross,p:a.p.clone().lerp(b.p,.5),normal:a.normal.clone().lerp(b.normal,.5).normalize()}
      emit(a,mid,c);emit(mid,b,c)
      return
    }
    for(const {p,normal} of [a,b,c]){
      pos.push(p.x,p.y,p.z)
      norm.push(normal.x,normal.y,normal.z)
      uv.push(a.cross?1:0,0)
    }
  }
  for(const n of shared.values())n.normalize()
  for(const f of faces)emit(...f)
  steps.index.needsUpdate=true
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  const material=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,
    fragmentShader:varying+air+shade+`
    uniform sampler2D wood;
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      float r=length(P.xz);
      vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
      vec2 axis=P.xz/r;
      vec2 across=vec2(-axis.y,axis.x);
      // 外側の高い歩廊は長手張り。角度の切れ目で画像が飛ばないよう全周で410回。
      vec2 u=vec2(atan(P.z,P.x)*65.2535267,(r-333.)*.627);
      vec2 dx=vec2(dot(across,dFdx(P.xz))*65.2535267/r,dot(axis,dFdx(P.xz))*.627);
      vec2 dy=vec2(dot(across,dFdy(P.xz))*65.2535267/r,dot(axis,dFdy(P.xz))*.627);
      // 横断路の板目を進行方向に通す。両方の偏微分を分岐の手前で求める。
      vec2 lateral=vec2(r*.217,atan(P.z,P.x)*156.);
      vec2 lx=dFdx(lateral),ly=dFdy(lateral);
      if(U.x>.5){u=lateral;dx=lx;dy=ly;}
      vec3 stock=textureGrad(wood,u,dx,dy).rgb;
      float beam=abs(fract(u.y*13.)-.5);
      float seam=.919+.081*smoothstep(.0,.05+13.*(abs(dx.y)+abs(dy.y)),beam);
      float dusk=max(night,after);
      float direct=lightAt(P,n)*sat(dot(n,sun));
      float luma=dot(stock,vec3(.32,.51,.17));
      vec3 board=.281+mix(vec3(luma),stock,.245)*.917;
      vec3 base=board*vec3(1.069,1.041,1.126)*seam;
      if(U.x>.5)base*=vec3(.884,.822,.729);
      vec3 fill=mix(vec3(.765,.795,.835),vec3(.31,.293,.287)+spill*.16,dusk);
      vec3 result=base*(fill+direct*vec3(.42,.38,.33)*(1.-dusk));
      if(rain>.001){
        float fres=pow(1.-sat(dot(v,n)),4.);
        result=mix(result,result*.66+atmosphere(reflect(-v,n))*(.033+.40*fres),rain);
      }
      gl_FragColor=vec4(haze(result,P),1.);
    }`})
  const m=new T.Mesh(g,material)
  m.name='大屋根リング・登り通路の板面'
  scene.add(m)
}
