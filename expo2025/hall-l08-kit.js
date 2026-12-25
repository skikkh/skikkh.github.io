// L08 万博サウナ「太陽のつぼみ」の館内だけで使う座標と作図。
// u は黒い長棟の海側の壁に沿う北東向き、v はそこから海へ向かう距離（m）。既存建物の面から求めた。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

const O=[-846.4246,-380.5563],D=[.55603,-.83116],N=[-.83116,-.55603]
export const place=(u,y,v)=>[O[0]+u*D[0]+v*N[0],y,O[1]+u*D[1]+v*N[1]]
export const local=(x,z)=>[(x-O[0])*D[0]+(z-O[1])*D[1],(x-O[0])*N[0]+(z-O[1])*N[1]]
export const rad=Math.PI/180
export const tone=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]

export function batch(){
  const pos=[],col=[],uv=[],ix=[]
  const push=(p,c,q)=>{pos.push(...place(...p));col.push(...c);uv.push(...(q||[0,0]));return pos.length/3-1}
  const paint=c=>Array.isArray(c)?c:tone(c)
  // 頂点を共有しない平らな面。点は [u,高さ,v]。
  function face(points,color,coords){
    const c=paint(color),j=pos.length/3
    points.forEach((p,i)=>push(p,c,coords?.[i]))
    for(let i=2;i<points.length;i++)ix.push(j,j+i-1,j+i)
  }
  // 中心・向き(度)・長さ・奥行きで置く箱。向きは u 軸から v 軸へ測る。
  function box(u,v,y0,y1,length,depth,angle,color){
    const c=Math.cos(angle*rad),s=Math.sin(angle*rad),a=length/2,b=depth/2
    const k=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([p,q])=>[u+p*c-q*s,v+p*s+q*c])
    const at=(i,y)=>[k[i][0],y,k[i][1]]
    face([at(0,y1),at(1,y1),at(2,y1),at(3,y1)],color)
    face([at(3,y0),at(2,y0),at(1,y0),at(0,y0)],color)
    for(let i=0;i<4;i++){const j=(i+1)%4;face([at(i,y0),at(j,y0),at(j,y1),at(i,y1)],color)}
  }
  const slab=(u0,u1,y0,y1,v0,v1,color)=>box((u0+u1)/2,(v0+v1)/2,y0,y1,Math.abs(u1-u0),Math.abs(v1-v0),0,color)
  // 角材。始点と終点は [u,高さ,v]。
  function bar(a,b,w,h,color){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),x=q.clone().sub(p).normalize()
    const z=x.clone().cross(Math.abs(x.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const y=z.clone().cross(x)
    const end=o=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>o.clone().addScaledVector(z,i*w/2).addScaledVector(y,j*h/2).toArray())
    const l=end(p),r=end(q)
    for(let i=0;i<4;i++){const j=(i+1)%4;face([l[i],r[i],r[j],l[j]],color)}
    face(l,color);face([...r].reverse(),color)
  }
  // 滑らかな面。f(i,j) は [u,高さ,v,U,V]。
  function grid(f,ni,nj,color){
    const c=paint(color),j0=pos.length/3
    for(let i=0;i<=ni;i++)for(let j=0;j<=nj;j++){
      const p=f(i/ni,j/nj)
      push(p.slice(0,3),p[5]?paint(p[5]):c,p.length>3?[p[3],p[4]]:undefined)
    }
    for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){
      const a=j0+i*(nj+1)+j,b=a+nj+1
      ix.push(a,b,b+1,a,b+1,a+1)
    }
  }
  function tube(path,r,color,n=8,closed=false){
    const pts=path.map(p=>new T.Vector3(...p)),count=pts.length,rows=[]
    let z=null
    for(let i=0;i<count;i++){
      const a=pts[closed?(i+count-1)%count:Math.max(0,i-1)],b=pts[closed?(i+1)%count:Math.min(count-1,i+1)]
      const x=b.clone().sub(a).normalize()
      if(!z)z=x.clone().cross(Math.abs(x.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0))
      z.addScaledVector(x,-x.dot(z)).normalize()
      const y=z.clone().cross(x)
      rows.push(Array.from({length:n+1},(_,k)=>{const t=k/n*Math.PI*2;return pts[i].clone().addScaledVector(z,Math.cos(t)*r).addScaledVector(y,Math.sin(t)*r).toArray()}))
    }
    if(closed)rows.push(rows[0])
    const m=rows.length-1
    grid((s,t)=>rows[Math.round(s*m)][Math.round(t*n)],m,n,color)
  }
  const ring=(u,v,y,r,t,color,n=40)=>tube(Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [u+Math.cos(a)*r,y,v+Math.sin(a)*r]}),t,color,8,true)
  // 回転体。断面は [半径,高さ]。wave(角度,半径,高さ) で半径を変える。
  function lathe(u,v,profile,color,n=32,wave=null){
    const m=profile.length-1
    grid((s,t)=>{
      const [r,y,c]=profile[Math.round(s*m)],a=t*Math.PI*2,q=wave?wave(a,r,y):r
      return [u+Math.cos(a)*q,y,v+Math.sin(a)*q,a,y,c]
    },m,n,color)
  }
  function disc(u,v,y,r,color,n=40,wave=null){
    const c=paint(color),j=push([u,y,v],c,[0,0])
    for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,q=wave?wave(a,r,y):r;push([u+Math.cos(a)*q,y,v+Math.sin(a)*q],c,[a,1])}
    for(let i=0;i<n;i++)ix.push(j,j+1+i,j+2+i)
  }
  // 多角形の天面と側面。y1 は高さか、(u,v) から高さを返す関数。loop と穴は [u,v]。穴の側面は張らない。
  function deck(loop,y0,y1,top,side=top,holes=[]){
    const h=typeof y1==='function'?y1:()=>y1
    const flat=q=>q.map(p=>new T.Vector2(...p)),all=[loop,...holes].flat()
    for(const t of T.ShapeUtils.triangulateShape(flat(loop),holes.map(flat)))face(t.map(i=>[all[i][0],h(...all[i]),all[i][1]]),top)
    if(y0<h(...loop[0]))loop.forEach((a,i)=>{const b=loop[(i+1)%loop.length];face([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],h(...b),b[1]],[a[0],h(...a),a[1]]],side)})
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  return {face,box,slab,bar,grid,tube,ring,lathe,disc,deck,geometry,get count(){return ix.length/3}}
}

// 太陽の記号。十本の扇形。a,b は面の横と縦の単位方向、c は中心。
export function sunMark(b,c,right,up,r,color){
  for(let i=0;i<10;i++){
    const m=(90+36*i)*rad,half=11.6*rad,inner=.5*r,narrow=5.2*rad
    const at=(t,q)=>c.map((e,k)=>e+(right[k]*Math.cos(t)+up[k]*Math.sin(t))*q)
    const arc=Array.from({length:6},(_,k)=>at(m-half+2*half*k/5,r))
    b.face([at(m-narrow,inner),...arc,at(m+narrow,inner)],color)
  }
}

const head=`
 uniform float captureFloor;
 float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z)-.5;}
`
// 館内用の材質。日中は膜越しの光、夜は照明の場面で決まるため、屋外の共通陰影とは分ける。
export function material(light,body,{uniforms={},alpha='1.',declare=''}={}){
  return new T.ShaderMaterial({
    vertexShader:vert,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},
    fragmentShader:varying+air+head+declare+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,after),opacity=1.;
  vec3 tint=col;
  `+body+`
  gl_FragColor=vec4(clamp(haze(tint,P),0.,16.),`+alpha+`);
 }`})
}
export function clear(mat){mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;return mat}
