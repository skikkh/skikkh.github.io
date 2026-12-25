// W06 館内の面をまとめる部品。位置は平面図の座標 [X右, 床からの高さ, Y手前] で受け取る。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {place} from './hall-w06-plan.js'
const tau=Math.PI*2
export function batch(D,base){
  const pos=[],nor=[],rgb=[],uv=[],ix=[]
  const o=place(D,0,0,0),ex=place(D,1,0,0).sub(o),ez=place(D,0,0,1).sub(o)
  const at=p=>[o.x+p[0]*ex.x+p[2]*ez.x,base+p[1],o.z+p[0]*ex.z+p[2]*ez.z]
  const turn=(x,y,z)=>[x*ex.x+z*ez.x,y,x*ex.z+z*ez.z]
  const put=(p,n,c,u)=>{pos.push(...at(p));nor.push(...turn(...n));rgb.push(...c);uv.push(u?u[0]:0,u?u[1]:0);return pos.length/3-1}
  const cross=(a,b,c)=>{
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],l=Math.hypot(...n)
    return l>1e-12?n.map(k=>k/l):[0,1,0]
  }
  const self={
    get count(){return ix.length/3},
    face(color,pts,coords,normal){
      const n=normal||cross(pts[0],pts[1],pts[2]),j=pos.length/3
      pts.forEach((p,i)=>put(p,n,color,coords?.[i]))
      for(let i=2;i<pts.length;i++)ix.push(j,j+i-1,j+i)
    },
    // 連続面。隣の点との差から滑らかな法線を取る。
    grid(n,m,fn,color,coords){
      const P=[],first=pos.length/3,fixed=typeof color!=='function'
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P.push(fn(i/n,j/m))
      const g=(i,j)=>P[Math.max(0,Math.min(m,j))*(n+1)+Math.max(0,Math.min(n,i))]
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const a=g(i-1,j),b=g(i+1,j),c=g(i,j-1),d=g(i,j+1)
        const nrm=cross([0,0,0],[b[0]-a[0],b[1]-a[1],b[2]-a[2]],[d[0]-c[0],d[1]-c[1],d[2]-c[2]])
        put(g(i,j),nrm,fixed?color:color(i/n,j/m),coords?.(i/n,j/m))
        if(i&&j){const k=first+j*(n+1)+i;ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
      }
    },
    // 折れ線の壁。bottom/top は数値か、点番号と座標から高さを返す関数。
    wall(color,path,bottom,top,thick=0,coords,capColor){
      const f=(v,i)=>typeof v==='function'?v(i,path[i]):v
      const side=[0,1].map(k=>path.map((p,i)=>{
        if(!thick||!k)return p
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
        return [p[0]+thick*(b[1]-a[1])/l,p[1]-thick*(b[0]-a[0])/l]
      }))
      let run=0
      for(let i=1;i<path.length;i++){
        const len=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
        const b0=f(bottom,i-1),b1=f(bottom,i),t0=f(top,i-1),t1=f(top,i)
        for(const q of thick?side:[side[0]]){
          const n=k=>{const a=q[Math.max(0,k-1)],b=q[Math.min(q.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,0,-(b[0]-a[0])/l]}
          const j=pos.length/3,s=[[i-1,b0,0],[i,b1,len],[i,t1,len],[i-1,t0,0]]
          for(const [k,h,d]of s)put([q[k][0],h,q[k][1]],n(k),color,coords?coords(run+d,h):[run+d,h])
          ix.push(j,j+1,j+2,j,j+2,j+3)
        }
        if(thick){
          const [p,q]=side
          self.face(capColor||color,[[p[i-1][0],t0,p[i-1][1]],[p[i][0],t1,p[i][1]],[q[i][0],t1,q[i][1]],[q[i-1][0],t0,q[i-1][1]]],null,[0,1,0])
        }
        run+=len
      }
      if(thick)for(const i of [0,path.length-1]){
        const [p,q]=side.map(s=>s[i])
        self.face(color,[[p[0],f(bottom,i),p[1]],[q[0],f(bottom,i),q[1]],[q[0],f(top,i),q[1]],[p[0],f(top,i),p[1]]])
      }
    },
    // 上から見た輪郭の板。凹んだ形も分割する。
    slab(color,ring,h,thick=.012,sideColor=color,coords){
      const pts=ring.map(p=>new T.Vector2(p[0],p[1])),tri=T.ShapeUtils.triangulateShape(pts,[])
      const H=typeof h==='function'?h:()=>h
      for(const s of thick?[0,1]:[0]){
        const j=pos.length/3
        for(const p of ring)put([p[0],H(p)-s*thick,p[1]],[0,1-2*s,0],s?sideColor:color,coords?coords(p):[p[0],p[1]])
        for(const [a,b,c]of tri)ix.push(j+a,j+b,j+c)
      }
      if(thick)for(let i=0;i<ring.length;i++){
        const p=ring[i],q=ring[(i+1)%ring.length]
        self.face(sideColor,[[p[0],H(p)-thick,p[1]],[q[0],H(q)-thick,q[1]],[q[0],H(q),q[1]],[p[0],H(p),p[1]]])
      }
    },
    // 中央・寸法・図上の向き(度)。向き0は幅がX、奥行がY。
    box(color,X,h,Y,w,t,d,a=0,uvScale){
      const c=Math.cos(a*tau/360),s=Math.sin(a*tau/360),m=(x,y,z)=>[X+x*c-z*s,h+y,Y+x*s+z*c]
      const x=w/2,y=t/2,z=d/2
      const F=[[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]],[[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],[[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]]]
      F.forEach((f,i)=>{
        const long=i<2?w:i<4?d:w,tall=i<4?t:d
        self.face(color,f.map(p=>m(...p)),uvScale===0?null:[[0,0],[long,0],[long,tall],[0,tall]])
      })
    },
    // code=[始端の長さ,番号]。番号は材質が端からの距離を求めるための印で、周の位置に足して渡す。
    tube(color,a,b,r,n=6,r2=r,cap=false,code){
      const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)
      if(l<1e-6)return
      const u=d.map(v=>v/l),k=Math.abs(u[1])<.9?[0,1,0]:[1,0,0]
      let p=[u[1]*k[2]-u[2]*k[1],u[2]*k[0]-u[0]*k[2],u[0]*k[1]-u[1]*k[0]];const pl=Math.hypot(...p);p=p.map(v=>v/pl)
      const q=[u[1]*p[2]-u[2]*p[1],u[2]*p[0]-u[0]*p[2],u[0]*p[1]-u[1]*p[0]],j=pos.length/3
      for(let i=0;i<=n;i++){
        const c=Math.cos(i*tau/n),s=Math.sin(i*tau/n),m=[0,1,2].map(e=>p[e]*c+q[e]*s)
        const x0=code?code[0]:0,v=code?code[1]+.01+.98*i/n:i/n;put([0,1,2].map(e=>a[e]+m[e]*r),m,color,[x0,v]);put([0,1,2].map(e=>b[e]+m[e]*r2),m,color,[x0+l,v])
        if(i)ix.push(j+2*i-2,j+2*i,j+2*i+1,j+2*i-2,j+2*i+1,j+2*i-1)
      }
      if(cap)for(const [e,g]of [[a,r],[b,r2]])self.face(color,Array.from({length:n},(_,i)=>[0,1,2].map(x=>e[x]+g*(p[x]*Math.cos(i*tau/n)+q[x]*Math.sin(i*tau/n)))))
    },
    pipe(color,path,r,n=6){for(let i=1;i<path.length;i++)self.tube(color,path[i-1],path[i],r,n)},
    ball(color,X,h,Y,r,n=10,m=6,ry=r,coords){
      const j=pos.length/3
      for(let b=0;b<=m;b++)for(let a=0;a<=n;a++){
        const t=Math.PI*(b/m-.5),x=Math.cos(t)*Math.cos(a*tau/n),z=Math.cos(t)*Math.sin(a*tau/n),y=Math.sin(t)
        put([X+x*r,h+y*ry,Y+z*r],[x,y,z],color,coords?coords(x,y,z):[a/n,b/m])
        if(a&&b){const k=j+b*(n+1)+a;ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
      }
    },
    // 水平の円と環
    ring(color,X,h,Y,r0,r1,n=32,a0=0,a1=360,coords){
      self.grid(Math.max(2,Math.round(n)),1,(s,t)=>{const a=(a0+(a1-a0)*s)*tau/360,r=r0+(r1-r0)*t;return [X+r*Math.cos(a),typeof h==='function'?h(a*360/tau,r):h,Y+r*Math.sin(a)]},color,coords)
    },
    geometry(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeBoundingSphere();g.computeBoundingBox()
      return g
    }
  }
  return self
}
// 本体と同じ色空間と霧。昼夜の量 on と、面を表裏とも見る法線 n を用意する。
export function finish(light,code,{uniforms={},transparent=false,alpha='1.',head='',side=T.DoubleSide,depthWrite=!transparent}={}){
  const m=new T.ShaderMaterial({
    vertexShader:vert,vertexColors:true,side,transparent,depthWrite,uniforms:{...light.uniforms,...uniforms},
    fragmentShader:varying+air+`
uniform float captureFloor;
${head}
float grain(vec2 pos){
  vec3 h=fract(vec3(pos.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z)-.5;
}
float field(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),f.x),f.y);
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal);
  vec3 eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  float on=max(night,after);
  float dist=distance(P,cameraPosition);
  vec3 tint=col;
${code}
  gl_FragColor=vec4(haze(tint,P),${alpha});
}`})
  if(transparent)m.forceSinglePass=true
  return m
}
export function smoothRing(points,steps=6){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],0,p[1])),true,'centripetal')
  return Array.from({length:points.length*steps},(_,i)=>{const p=curve.getPoint(i/(points.length*steps));return [p.x,p.z]})
}
// 中心線 [X,Y,幅,高さ] から左右の縁と断面の凹みを持つ面を作る
export function ribbon(points){
  const P=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],p[3],p[1])),false,'centripetal')
  const last=points.length-1
  const width=t=>{const k=Math.min(last-1e-6,t*last),i=Math.floor(k),f=k-i,s=f*f*(3-2*f);return points[i][2]*(1-s)+points[i+1][2]*s}
  const at=(t,s)=>{
    const p=P.getPoint(t),a=P.getPoint(Math.max(0,t-.004)),b=P.getPoint(Math.min(1,t+.004)),l=Math.hypot(b.x-a.x,b.z-a.z)||1
    const w=width(t)*.5*s
    return [p.x+(b.z-a.z)/l*w,p.y+.03*s*s-.018,p.z-(b.x-a.x)/l*w]
  }
  at.width=width
  return at
}
