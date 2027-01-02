// 交通56　車載基地局の面の仕上げと、閉じた立体を積む道具。
// 外の光、影、天候は会場共通の材質をそのまま使う。撮影時の影や照りは色に含めない。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying,colorPassOnly} from './light.js'
import {printedPanel} from './panel-print.js'
import {toWorld} from './indoor-56-plan.js'
const {PI,cos,sin,hypot,abs,min,max,round,sqrt}=Math,TAU=2*PI
// 色と [映り込み, 金属の筋, 奥まった暗さ]。値は材料の種類からの見積もりで、実測ではない。
const M=(c,shine=0,metal=0,cover=0)=>({c:[c>>16&255,c>>8&255,c&255],f:[shine,metal,cover].map(v=>round(255*v))})
export const S={
 white:M(0xe8eaeb,.42),trim:M(0xc9cdcf,.3,1),glass:M(0x12171b,1),plastic:M(0x282a2c,.12),rubber:M(0x1b1c1d,.02),
 chassis:M(0x2a2c2e,.05,0,.25),arch:M(0x17181a,0,0,.6),steel:M(0xaeb2b4,.3,1),lens:M(0xdde2e4,.8),tail:M(0x8d1c1a,.6),amber:M(0xcf892b,.6),
 beige:M(0xd7cfbc,.16),beigeEdge:M(0xc8c0ad,.16),louvre:M(0x34373a,.05,0,.35),blade:M(0x4a4e50,.1),seam:M(0x5f605d,.02,0,.3),
 board:M(0xe0e3e4,.2),back:M(0xb9bdbf,.15),pole:M(0xbfc3c5,.3,1),collar:M(0x3a3d40,.1),cable:M(0x191a1b,.06),
 green:M(0x2f7d5c,.16),foot:M(0x8e9290,.05),black:M(0x1a1b1d,.3),red:M(0xbd1f2b,.4),beacon:M(0xa3161c,.85),box:M(0xd3d6d6,.12),lid:M(0xeceeee,.16)
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{const l=hypot(...v)||1;return v.map(o=>o/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// 列の中ほど。頂点はここからの差で持ち、会場の原点から離れた所でも桁を落とさない。
export const center=[30,164]
const [CX,CZ]=toWorld(...center)
// 点は置いた物の座標 [前, 高さ, 右]。pose で広場の局所系へ直す。立体は1つずつ閉じ、面の向きは体積の符号でそろえる。
export function builder(mobile){
 const pos=[],nor=[],col=[],fin=[],ix=[],solids=[]
 let O=[0,0,1,0],fact='車両の一般部'
 const api={mobile,solids,get triangles(){return ix.length/3},raw:{pos,ix},
  // 置く場所と向き。turn は上から見た回転（前の軸が +x から +q へ）。
  at(x,q,turn,fn){const p=O;O=[x,q,cos(turn),sin(turn)];fn();O=p},
  by(name,fn){const p=fact;fact=name;fn();fact=p},
  solid(faces,m){
   let v=0;const o=faces[0].p[0]
   for(const {p} of faces)for(let i=2;i<p.length;i++)v+=dot(sub(p[0],o),cross(sub(p[i-1],o),sub(p[i],o)))
   const start=ix.length
   for(const face of faces){
    const p=v<0?[...face.p].reverse():face.p,ns=face.n&&(v<0?[...face.n].reverse():face.n)
    let n=[0,0,0];for(let i=2;i<p.length;i++){const c=cross(sub(p[i-1],p[0]),sub(p[i],p[0]));n=n.map((a,k)=>a+c[k])}n=unit(n)
    const k=pos.length/3,f=face.m??m
    p.forEach((q,i)=>{
     const [x0,q0,c,s]=O,x=x0+q[0]*c-q[2]*s-center[0],z=q0+q[0]*s+q[2]*c-center[1],e=ns?ns[i]:n,ex=e[0]*c-e[2]*s,ez=e[0]*s+e[2]*c
     pos.push(-.77591*x+.63085*z,q[1],-.63085*x-.77591*z);nor.push(...[-.77591*ex+.63085*ez,e[1],-.63085*ex-.77591*ez].map(w=>round(127*w)))
     col.push(...f.c);fin.push(...f.f)
    })
    for(let i=2;i<p.length;i++)ix.push(k,k+i-1,k+i)
   }
   solids.push([fact,start,ix.length])
  },
  // 8点の箱。e は底の4点と上の4点。
  hexa(e,m){api.solid([[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]].map(f=>({p:f.map(i=>e[i])})),m)},
  box(s0,s1,y0,y1,w0,w1,m){api.hexa([[s0,y0,w0],[s1,y0,w0],[s1,y0,w1],[s0,y0,w1],[s0,y1,w0],[s1,y1,w0],[s1,y1,w1],[s0,y1,w1]],m)},
  // 向きと傾きのある板。o は中心、寸法は [横, 高さ, 厚さ]、face は表の向き（度、広場の側が0、広場から見て左が正）、tip は上が前へ倒れる角度。
  board(o,[w,h,t],face,tip,m){
   const a=face*PI/180,b=tip*PI/180,f=[sin(a),0,-cos(a)],r=[cos(a),0,sin(a)],n=[f[0]*cos(b),-sin(b),f[2]*cos(b)],u=[f[0]*sin(b),cos(b),f[2]*sin(b)]
   const p=(i,j,k)=>o.map((v,x)=>v+r[x]*i*w/2+u[x]*j*h/2+n[x]*k*t/2)
   api.hexa([p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1),p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)],m)
   return {n,r,u}
  },
  // 2点を結ぶ丸棒。両端もふさぐ。
  rod(a,b,r,m,seg=8,r1=r){
   const d=unit(sub(b,a)),h=abs(d[1])>.9?[1,0,0]:[0,1,0],u=unit(cross(d,h)),v=cross(d,u)
   const dir=Array.from({length:seg},(_,i)=>{const t=TAU*(i+.5)/seg;return u.map((x,j)=>x*cos(t)+v[j]*sin(t))})
   const A=dir.map(e=>a.map((x,j)=>x+e[j]*r)),B=dir.map(e=>b.map((x,j)=>x+e[j]*r1)),F=[{p:[...A].reverse()},{p:B}]
   for(let i=0;i<seg;i++){const j=(i+1)%seg;F.push({p:[A[i],A[j],B[j],B[i]],n:[dir[i],dir[j],dir[j],dir[i]]})}
   api.solid(F,m)
  },
  pipe(list,r,m,seg=6){for(let i=1;i<list.length;i++)api.rod(list[i-1],list[i],r,m,seg)},
  // 2点を結ぶ角材。
  beam(a,b,w,h,m){
   const d=unit(sub(b,a)),r=unit(cross(d,abs(d[1])>.95?[1,0,0]:[0,1,0])),u=cross(r,d),c=o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>o.map((v,k)=>v+r[k]*i*w/2+u[k]*j*h/2))
   api.hexa([...c(a),...c(b)],m)
  },
  // 回した形。軸 w は単位の向き、profile は [軸方向, 半径, 色?]。両端の半径は0。
  spin(o,w,profile,m,seg=16){
   const h=abs(w[1])>.9?[1,0,0]:[0,1,0],u=unit(cross(w,h)),v=cross(w,u),F=[]
   const dir=i=>{const t=TAU*i/seg;return u.map((x,j)=>x*cos(t)+v[j]*sin(t))},pt=(p,i)=>{const e=dir(i%seg);return o.map((x,j)=>x+w[j]*p[0]+e[j]*p[1])}
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j],l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[0]-a[0])/l,nr=(b[1]-a[1])/l,n=i=>{const e=dir(i%seg);return e.map((x,k)=>x*nx-w[k]*nr)},k=b[2]??m
    for(let i=0;i<seg;i++){
     if(a[1]<1e-6)F.push({p:[pt(a,i),pt(b,i+1),pt(b,i)],n:[n(i),n(i+1),n(i)],m:k})
     else if(b[1]<1e-6)F.push({p:[pt(a,i),pt(a,i+1),pt(b,i)],n:[n(i),n(i+1),n(i)],m:k})
     else F.push({p:[pt(a,i),pt(a,i+1),pt(b,i+1),pt(b,i)],n:[n(i),n(i+1),n(i+1),n(i)],m:k})
    }
   }
   api.solid(F,m)
  },
  // 表と裏の輪郭（同じ数の点）を結ぶ立体。窓、合わせ目、斜めの板に使う。
  prism(A,B,m,edge){
   const n=A.length,[u,v]=[unit(sub(A[1],A[0])),0],w=unit(A.slice(2).reduce((s,p,i)=>s.map((x,k)=>x+cross(sub(A[i+1],A[0]),sub(p,A[0]))[k]),[0,0,0])),t=cross(w,u)
   const tri=T.ShapeUtils.triangulateShape(A.map(p=>new T.Vector2(dot(sub(p,A[0]),u),dot(sub(p,A[0]),t))),[]),F=[]
   // 三角形分割の向きは輪郭の向きに合わせる。
   for(const [a,b,c] of tri){const s=dot(cross(sub(A[b],A[a]),sub(A[c],A[a])),w)>0,g=s?[a,b,c]:[a,c,b];F.push({p:g.map(i=>A[i])},{p:[g[2],g[1],g[0]].map(i=>B[i])})}
   for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[A[j],A[i],B[i],B[j]],m:edge?.(i)})}
   api.solid(F,m)
  },
  // 側面の輪郭 [前, 高さ] を左右へ押し出す。half(高さ) は左右の半分の幅。
  extrude(line,half,m,edge){api.prism(line.map(([s,y])=>[s,y,half(y)]),line.map(([s,y])=>[s,y,-half(y)]),m,edge)},
  geometry(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Int8BufferAttribute(nor,3,true))
   g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true));g.setAttribute('finish',new T.Uint8BufferAttribute(fin,3,true))
   g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1));g.computeBoundingSphere();g.computeBoundingBox()
   return g
  }
 }
 return api
}
export const place=mesh=>{mesh.position.set(CX,0,CZ);mesh.updateMatrix();mesh.matrixAutoUpdate=false;return mesh}
const output='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
// 塗装、ガラス、樹脂、金属。共通の金属材質から、筋の反射を金属の面だけに絞り、空と地面の映り込みを足す。
export function paint(light){
 const mat=light.material(10,null,[1,1,1],true)
 const swap=(a,b)=>{if(!mat.fragmentShader.includes(a))console.warn('車載基地局の材質に合わせる行がありません',a.slice(0,40));mat.fragmentShader=mat.fragmentShader.replace(a,b)}
 mat.vertexShader='attribute vec3 finish;varying vec3 fitF;\n'+mat.vertexShader.replace('U=uv;','U=vec2(0.);fitF=finish;')
 swap('gloss=kind==10?.153:.077;','gloss=mix(.012,.17,fitF.x);occ*=1.-.8*fitF.z;')
 swap('if((kind==9||kind==10)&&dist<31.){','if(fitF.y>.5&&dist<31.){')
 swap(output,`{
    float edgeF=pow(1.-sat(dot(n,view)),5.);
    vec3 rayF=reflect(-view,n),envF=mix(vec3(.37,.365,.36)*(1.-.92*power),atmosphere(rayF),smoothstep(-.05,.18,rayF.y));
    result=mix(result,envF,fitF.x*(.045+.72*edgeF)*(1.-.8*fitF.z));
  }
  `+output)
 mat.fragmentShader='varying vec3 fitF;\n'+mat.fragmentShader
 return mat
}
// 緑の網。細い線は画素より細くなるので、線が画素を覆う割合を不透明度にする。uv は実寸（m）。
export const MESH={across:.05,down:.1,wire:.0036}
export function netting(light){
 const f=v=>v.toFixed(5),mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+shade+`
  uniform float captureFloor;
  float strand(float p,float k){
   float a=max(fwidth(p),.0001),n=abs(fract(p+.5)-.5);
   float e=max(0.,min(n+a*.5,k*.5)-max(n-a*.5,-k*.5))/a;
   return mix(e,k,smoothstep(.36,.89,a));
  }
  void main(){
   if(P.y<captureFloor)discard;
   float across=strand(U.x/${f(MESH.across)},${f(MESH.wire/MESH.across)}),down=strand(U.y/${f(MESH.down)},${f(MESH.wire/MESH.down)});
   float a=across+down-across*down;
   if(a<.004)discard;
   vec3 n=normalize(toolNormal),view=normalize(cameraPosition-P);
   if(dot(n,view)<0.)n=-n;
   float dark=max(night,smoothstep(.14,.79,after));
   vec3 day=mix(vec3(.60,.64,.67),vec3(.50,.47,.56),dusk)+mix(vec3(.62,.53,.43),vec3(.80,.52,.25),dusk)*lightAt(P,n)*(.35+.65*sat(dot(n,sun)));
   vec3 c=vec3(.184,.490,.361)*mix(day,vec3(.085,.105,.15),dark);
   gl_FragColor=vec4(haze(c,P),a);
  }`})
 mat.forceSinglePass=true;mat.allowOverride=false
 return colorPassOnly(mat)
}
// 網の面。[左下, 右下, 高さ] の並び。
export function nets(list){
 const p=[],n=[],u=[],ix=[]
 for(const [[x0,q0],[x1,q1],y0,y1] of list){
  const k=p.length/3,l=hypot(x1-x0,q1-q0),nx=(q1-q0)/l,nq=-(x1-x0)/l
  for(const [x,q,y,s] of [[x0,q0,y0,0],[x1,q1,y0,l],[x1,q1,y1,l],[x0,q0,y1,0]]){const [X,Z]=toWorld(x,q);p.push(X-CX,y,Z-CZ);n.push(-.77591*nx+.63085*nq,0,-.63085*nx-.77591*nq);u.push(s,y)}
  ix.push(k,k+1,k+2,k,k+2,k+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeBoundingSphere()
 return g
}
// 白地に赤の docomo。線の太さと間隔は手元の文章からは決まらないので、標準の字形に近い丸と縦棒で組む。字間は写真との照合待ち。
export const PLATE={w:.9,h:.3}
export function docomo(c,w,h){
 c.fillStyle='#f5f5f3';c.fillRect(0,0,w,h)
 const x=.34*h,r=.5*x,t=.235*x,mid=.54*h,step=1.13*x,wide=1.72*x,total=4*step+wide+x
 let o=(w-total)/2+r
 c.strokeStyle='#cc0033';c.lineWidth=t;c.lineCap='butt';c.lineJoin='round'
 const ring=(a=0,b=TAU)=>{c.beginPath();c.arc(o,mid,r-t/2,a,b);c.stroke()}
 // d
 ring();c.beginPath();c.moveTo(o+r-t/2,mid-1.05*x);c.lineTo(o+r-t/2,mid+r);c.stroke();o+=step
 ring();o+=step
 ring(.23*PI,1.77*PI);o+=step*.97
 ring();o+=step*.5+.06*x
 // m
 c.beginPath();c.moveTo(o+t/2,mid+r);c.lineTo(o+t/2,mid-r)
 const a=(wide-t)/4,top=mid-r+t/2+a
 c.moveTo(o+t/2,top);c.arc(o+t/2+a,top,a,PI,TAU);c.lineTo(o+t/2+2*a,mid+r);c.moveTo(o+t/2+2*a,top);c.arc(o+t/2+3*a,top,a,PI,TAU);c.lineTo(o+t/2+4*a,mid+r);c.stroke()
 o+=wide+.13*x+r
 ring()
}
export function plate(light,mobile){
 return printedPanel(light,10,()=>{const k=mobile?256:512,e=document.createElement('canvas');e.width=k;e.height=round(k*PLATE.h/PLATE.w);docomo(e.getContext('2d'),e.width,e.height);return e})
}
