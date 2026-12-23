// X07 館内の造形をまとめる部品。座標は hall-x07-plan.js の [u,高さ,v]。
// 展示ごとにメッシュを増やさず、部屋単位の一つの形へ頂点色と刷り面を集める。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {rooms,inside,seg} from './hall-x07-plan.js'

export const pi=Math.PI
const X=-85.5785,Z=39.2394,C=.9636,S=.2673
// 面の種類。刷り面は 0〜1 の画像座標、それ以外は負の番号で区別する。
export const K={paint:1,floor:2,metal:3,glow:4,straw:5,wood:6,deck:7,gloss:8,ceramic:9,soil:10,wall:11,bark:12}
export const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export const mul=(a,t)=>a.map(x=>x*t)
export const seeded=n=>()=>{n=(n*16807)%2147483647;return (n-1)/2147483646}
// 折れ線や多角形の角を滑らかにする（通過点は保つ）
export function curve(p,n=6,closed=true){
 const out=[],m=p.length,at=i=>closed?p[(i+m)%m]:p[Math.max(0,Math.min(m-1,i))]
 for(let i=0;i<(closed?m:m-1);i++){
  const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2)
  for(let j=0;j<n;j++){
   const t=j/n,t2=t*t,t3=t2*t
   out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))
  }
 }
 if(!closed)out.push([...p[m-1]])
 return out
}
export const area=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2}
// 多角形を内側(負)・外側(正)へ平行に移す
export function offset(p,d,closed=true){
 const s=closed&&area(p)<0?-1:1,m=p.length
 return p.map((q,i)=>{
  const a=closed?p[(i+m-1)%m]:p[Math.max(0,i-1)],b=closed?p[(i+1)%m]:p[Math.min(m-1,i+1)]
  let x=0,y=0
  for(const [f,g] of [[a,q],[q,b]]){const l=Math.hypot(g[0]-f[0],g[1]-f[1]);if(l>1e-6){x+=(g[1]-f[1])/l;y-=(g[0]-f[0])/l}}
  const l=Math.hypot(x,y)||1
  return [q[0]+s*d*x/l,q[1]+s*d*y/l]
 })
}
export const disc=(u,v,r,n=32,s=r)=>Array.from({length:n},(_,i)=>[u+r*Math.cos(i*2*pi/n),v+s*Math.sin(i*2*pi/n)])
export function capsule([u,v,r,l],n=12){
 const out=[]
 for(const [k,c] of [[0,l-r],[1,-(l-r)]])for(let i=0;i<=n;i++){const a=pi*(k+i/n);out.push([u+r*Math.cos(a),v+c+r*Math.sin(a)])}
 return out
}
export function batch(){
 const pos=[],nor=[],col=[],tex=[],idx=[]
 const put=(p,n,c,s,t)=>{
  pos.push(X+C*p[0]+S*p[2],p[1],Z+S*p[0]-C*p[2])
  nor.push(C*n[0]+S*n[2],n[1],S*n[0]-C*n[2]);col.push(c[0],c[1],c[2]);tex.push(s,t)
 }
 const flat=(a,b,c)=>{
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1
  return n.map(x=>x/l)
 }
 const b={
  get count(){return idx.length/3},
  // 平らな多角形。uv を渡すと刷り面になる。
  face(k,c,p,uv,n){
   const s=pos.length/3,m=n||flat(p[0],p[1],p[2])
   p.forEach((q,i)=>put(q,m,c,uv?uv[i][0]:-k,uv?uv[i][1]:0))
   for(let i=2;i<p.length;i++)idx.push(s,s+i-1,s+i)
  },
  // 頂点ごとに法線を持つ曲面。g は [行][列] の点、n は同じ並びの法線。
  mesh(k,c,g,n,uv){
   const s=pos.length/3,w=g[0].length
   g.forEach((r,i)=>r.forEach((q,j)=>put(q,n[i][j],Array.isArray(c[0])?c[i]:c,uv?uv[i][j][0]:-k,uv?uv[i][j][1]:0)))
   for(let i=1;i<g.length;i++)for(let j=1;j<w;j++){const a=s+(i-1)*w+j-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w)}
  },
  cap(k,c,p,y){
   const s=pos.length/3
   for(const q of p)put([q[0],y,q[1]],[0,1,0],c,-k,0)
   for(const t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))idx.push(s+t[0],s+t[1],s+t[2])
  },
  // 平面の折れ線に沿って立ち上がる面。smooth で曲面として滑らかに照らす。
  ribbon(k,c,p,y0,y1,{closed=false,smooth=false,lean=0}={}){
   const q=closed?[...p,p[0]]:p
   if(!smooth){for(let i=1;i<q.length;i++){const [a,e]=q[i-1],[f,g]=q[i];b.face(k,c,[[a,y0,e],[f,y0,g],[f,y1,g],[a,y1,e]])}return}
   const m=offset(p,1,closed),n=p.map((r,i)=>[m[i][0]-r[0],0,m[i][1]-r[1]])
   if(closed)n.push(n[0])
   const o=lean?offset(p,lean,closed):p,r=closed?[...o,o[0]]:o
   b.mesh(k,c,[q.map(e=>[e[0],y0,e[1]]),r.map(e=>[e[0],y1,e[1]])],[n,n])
  },
  slab(k,c,p,y0,y1,{smooth=false,bottom=false,top=true}={}){
   b.ribbon(k,c,p,y0,y1,{closed:true,smooth})
   if(top)b.cap(k,c,p,y1)
   if(bottom)b.cap(k,c,p,y0)
  },
  box(k,c,[u0,v0,u1,v1],y0,y1,{bottom=false}={}){b.slab(k,c,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],y0,y1,{bottom})},
  // 向きを持つ箱。a は向き(rad)、w は幅、d は奥行き。
  block(k,c,u,v,a,w,d,y0,y1,o){
   const s=Math.sin(a),e=Math.cos(a),q=(x,y)=>[u+x*e-y*s,v+x*s+y*e]
   b.slab(k,c,[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)],y0,y1,o)
  },
  // 二点を結ぶ丸棒
  rod(k,c,p,q,r,r2=r,n=6,ends=false){
   const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1,z=d.map(x=>x/l)
   const h=Math.abs(z[1])>.9?[1,0,0]:[0,1,0],a=[z[1]*h[2]-z[2]*h[1],z[2]*h[0]-z[0]*h[2],z[0]*h[1]-z[1]*h[0]],m=Math.hypot(...a),x=a.map(i=>i/m)
   const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],g=[[],[]],e=[]
   for(let i=0;i<=n;i++){const t=i*2*pi/n,o=x.map((j,f)=>j*Math.cos(t)+y[f]*Math.sin(t));e.push(o);g[0].push(p.map((j,f)=>j+r*o[f]));g[1].push(q.map((j,f)=>j+r2*o[f]))}
   b.mesh(k,c,g,[e,e])
   if(ends){b.face(k,c,g[0].slice(0,n),null,z.map(i=>-i));b.face(k,c,g[1].slice(0,n),null,z)}
  },
  // 折れ線に沿う丸棒
  pipe(k,c,p,r,n=6){for(let i=1;i<p.length;i++)b.rod(k,c,p[i-1],p[i],r,r,n)},
  // 回転体。profile は [半径,高さ] の並び。
  lathe(k,c,u,v,profile,n=20,su=1,sv=1){
   const g=[],m=[]
   profile.forEach(([r,y],i)=>{
    const a=profile[Math.max(0,i-1)],e=profile[Math.min(profile.length-1,i+1)],dr=e[0]-a[0],dy=e[1]-a[1],l=Math.hypot(dr,dy)||1
    g.push([]);m.push([])
    for(let j=0;j<=n;j++){const t=j*2*pi/n;g[i].push([u+su*r*Math.cos(t),y,v+sv*r*Math.sin(t)]);m[i].push([dy/l*Math.cos(t),-dr/l,dy/l*Math.sin(t)])}
   })
   b.mesh(k,c,g,m)
  },
  ball(k,c,u,y,v,r,h=r,n=10,m=6,s=r){
   const g=[],e=[]
   for(let i=0;i<=m;i++){const a=(i/m-.5)*pi;g.push([]);e.push([]);for(let j=0;j<=n;j++){const t=j*2*pi/n,o=[Math.cos(a)*Math.cos(t),Math.sin(a),Math.cos(a)*Math.sin(t)];e[i].push(o);g[i].push([u+r*o[0],y+h*o[1],v+s*o[2]])}}
   b.mesh(k,c,g,e)
  },
  // 立てた刷り面。a は見る人から見て左下、e は右下の平面位置。glow>0 で自ら光る。
  sheet(rect,a,e,y0,y1,{glow=0,tint=[.92,.92,.92],lift=0}={}){
   const l=Math.hypot(e[0]-a[0],e[1]-a[1])||1,n=[(e[1]-a[1])/l*lift,-(e[0]-a[0])/l*lift]
   const [x0,t0,x1,t1]=rect,p=[a[0]-n[0],a[1]-n[1]],q=[e[0]-n[0],e[1]-n[1]]
   b.face(0,glow?[2+glow,1,1]:tint,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[[x0,t0],[x1,t0],[x1,t1],[x0,t1]])
  },
  // 任意の四隅の刷り面。左下・右下・右上・左上の順。
  print(rect,p,{glow=0,tint=[.92,.92,.92]}={}){
   const [x0,t0,x1,t1]=rect
   b.face(0,glow?[2+glow,1,1]:tint,p,[[x0,t0],[x1,t0],[x1,t1],[x0,t1]])
  },
  // 曲がった壁に沿う刷り面
  wrap(rect,p,y0,y1,{glow=0,tint=[.92,.92,.92]}={}){
   const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
   const [x0,t0,x1,t1]=rect,e=l.at(-1)
   for(let i=1;i<p.length;i++){const f=x0+(x1-x0)*l[i-1]/e,g=x0+(x1-x0)*l[i]/e;b.print([f,t0,g,t1],[[p[i-1][0],y0,p[i-1][1]],[p[i][0],y0,p[i][1]],[p[i][0],y1,p[i][1]],[p[i-1][0],y1,p[i-1][1]]],{glow,tint})}
  },
  geometry(){
   const g=new T.BufferGeometry()
   for(const [k,a,n] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',tex,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
   g.setIndex(idx);g.computeBoundingSphere()
   return g
  }
 }
 return b
}

// 床面の配光。スポットの円、台の足元の帯、投影の色を、建物の平面に沿った小さな画像へまとめる。
const grid={u0:-.4,v0:-.4,w:33.6,h:72,step:.15}
export function lightMap(ambient,spots,strips,shades){
 const W=Math.round(grid.w/grid.step),H=Math.round(grid.h/grid.step),a=new Float32Array(W*H*3),own=new Int8Array(W*H).fill(-1)
 const names=Object.keys(rooms),at=(i,j)=>[grid.u0+(i+.5)*grid.step,grid.v0+(j+.5)*grid.step]
 const span=(u0,v0,u1,v1,f)=>{
  const i0=Math.max(0,Math.floor((u0-grid.u0)/grid.step)),i1=Math.min(W-1,Math.ceil((u1-grid.u0)/grid.step)),j0=Math.max(0,Math.floor((v0-grid.v0)/grid.step)),j1=Math.min(H-1,Math.ceil((v1-grid.v0)/grid.step))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const [u,v]=at(i,j);f(j*W+i,u,v)}
 }
 names.forEach((n,k)=>{
  const p=rooms[n],u=p.map(q=>q[0]),v=p.map(q=>q[1]),c=ambient[n]||[.1,.1,.1]
  span(Math.min(...u)-.3,Math.min(...v)-.3,Math.max(...u)+.3,Math.max(...v)+.3,(i,x,y)=>{
   if(own[i]>=0)return
   if(!inside(x,y,p)){let d=9;for(let j=0;j<p.length;j++)d=Math.min(d,seg(x,y,...p[j],...p[(j+1)%p.length]));if(d>.3)return}
   own[i]=k;a[i*3]=c[0];a[i*3+1]=c[1];a[i*3+2]=c[2]
  })
 })
 const id=n=>names.indexOf(n)
 const add=(i,c,t)=>{a[i*3]+=c[0]*t;a[i*3+1]+=c[1]*t;a[i*3+2]+=c[2]*t}
 // [部屋,u,v,半径,[r,g,b],縁の硬さ]
 for(const [n,u,v,r,c,e=.5] of spots){const k=id(n);span(u-r,v-r,u+r,v+r,(i,x,y)=>{if(own[i]!==k)return;const d=Math.hypot(x-u,y-v)/r;if(d<1){const t=Math.min(1,(1-d)/(1-e));add(i,c,t*t*(3-2*t))}})}
 // [部屋,折れ線,届く距離,[r,g,b]]
 for(const [n,p,r,c] of strips){
  const k=id(n),u=p.map(q=>q[0]),v=p.map(q=>q[1])
  span(Math.min(...u)-r,Math.min(...v)-r,Math.max(...u)+r,Math.max(...v)+r,(i,x,y)=>{
   if(own[i]!==k)return
   let d=9;for(let j=1;j<p.length;j++)d=Math.min(d,seg(x,y,...p[j-1],...p[j]))
   if(d<r){const t=1-d/r;add(i,c,t*t)}
  })
 }
 // [多角形,残す明るさ,にじみ]
 for(const [p,t,e] of shades){
  const u=p.map(q=>q[0]),v=p.map(q=>q[1])
  span(Math.min(...u)-e,Math.min(...v)-e,Math.max(...u)+e,Math.max(...v)+e,(i,x,y)=>{
   let d=0;if(!inside(x,y,p)){d=9;for(let j=0;j<p.length;j++)d=Math.min(d,seg(x,y,...p[j],...p[(j+1)%p.length]))}
   if(d<e){const m=t+(1-t)*d/e;a[i*3]*=m;a[i*3+1]*=m;a[i*3+2]*=m}
  })
 }
 const q=new Uint8Array(W*H*4)
 for(let i=0;i<W*H;i++){for(let j=0;j<3;j++)q[i*4+j]=Math.max(0,Math.min(255,Math.round(255*Math.sqrt(a[i*3+j]/2.4))));q[i*4+3]=255}
 const t=new T.DataTexture(q,W,H,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
const shade=`
 uniform sampler2D prints,pool;
 uniform float captureFloor,house,fade;
 float grit(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grit(i),grit(i+vec2(1.,0.)),f.x),mix(grit(i+vec2(0.,1.)),grit(i+vec2(1.,1.)),f.x),f.y);}
 vec2 plan(vec3 p){vec2 d=p.xz-vec2(-85.5785,39.2394);return vec2(dot(d,vec2(.9636,.2673)),dot(d,vec2(.2673,-.9636)));}
 // 終幕室だけは、投影の間に客席の灯りを落とす
 float lit(vec2 q){return mix(1.,house,step(56.1,q.y));}
 vec3 lamp(vec2 q){vec3 c=texture2D(pool,(q+.4)/vec2(33.6,72.)).rgb;return c*c*2.4*lit(q);}
`
export function hallMaterial(light,uniforms){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,vertexShader:vert,uniforms:{...light.uniforms,house:{value:1},fade:{value:1},...uniforms},fragmentShader:varying+air+shade+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,eye)<0.)n=-n;
  vec2 q=plan(P),side=vec2(dot(n.xz,vec2(.9636,.2673)),dot(n.xz,vec2(.2673,-.9636)));
  float up=n.y,wall=1.-abs(up);
  vec3 base=col,L;
  float kind=U.x<0.?floor(.5-U.x):0.,gloss=.05,self=0.;
  if(kind<.5){
   vec4 t=texture2D(prints,U);
   // 地のない文字は、縮んで見えるほど細い線が消えやすい。縮小の度合いに合わせて残す濃さを下げ、色のにじみも戻す。
   vec2 wide=fwidth(U)*4096.;
   if(t.a<mix(.42,.17,smoothstep(1.2,4.5,max(wide.x,wide.y))))discard;
   t.rgb=min(vec3(1.),t.rgb/max(t.a,.17));
   if(col.r>1.99){base=mix(vec3(.035,.03,.027),t.rgb*(col.r-2.),fade);self=1.;}else base=t.rgb*col;
  }
  // 上からの配光。壁や台の側面は、すぐ手前の床へ届く光と高さの減衰から求める。
  L=lamp(q+side*.3);
  float high=max(0.,P.y-2.3);
  L*=mix(1.,(.66+.3*smoothstep(0.,1.5,P.y))*exp(-high*high*.1),wall);
  L*=mix(1.,.42,step(up,-.5));
  vec3 r=reflect(-eye,n);
  if(kind>1.5&&kind<2.5){
   // 300mm角の石張り。石ごとの色むら、細い目地、つやの弱い映り込み。
   vec2 g=q/.3,id=floor(g),f=abs(fract(g)-.5),w=fwidth(g);
   float far=max(w.x,w.y),tone=grit(id+7.);
   vec2 line=smoothstep(vec2(.494)-w*.75,vec2(.4975),f)*min(vec2(1.),.008/max(w,vec2(.0001))+.18);
   float joint=max(line.x,line.y)*(1.-smoothstep(.1,.5,far));
   base*=.95+.08*tone+.04*(cloud(q*9.)-.5)+.05*(cloud(q*37.)-.5)*(1.-smoothstep(.02,.2,far));
   base=mix(base,base*vec3(.965,.95,.93),step(.86,grit(id+3.)));
   base=mix(base,base*vec3(.6,.575,.54),joint*.8);
   base=mix(base,base*.985,smoothstep(.1,.5,far));
   gloss=.1*(1.-joint);
  }else if(kind>2.5&&kind<3.5){
   // 刷毛目のある金属板。まわりの明るさを縦に引き伸ばして映す。
   float brush=grit(vec2(floor(P.y*420.),floor(dot(q,vec2(.7,.7))*3.)));
   vec3 around=lamp(q+side*1.1)*.75+.03;
   base=base*(.94+.09*brush);
   L=mix(L,around*(.62+.55*smoothstep(-.4,.7,r.y)),.6);
   gloss=.2;
  }else if(kind>3.5&&kind<4.5)self=1.;
  else if(kind>4.5&&kind<5.5){
   float s=cloud(vec2(q.x*61.+q.y*9.,q.y*17.))*.5+cloud(vec2(q.y*73.-q.x*13.,q.x*19.))*.5;
   base*=.45+1.05*s;
  }else if(kind>5.5&&kind<6.5){
   float s=dot(q,vec2(.83,.56));
   float ring=cloud(vec2(s*5.+P.y*38.,P.y*3.+s*1.3)),fine=cloud(vec2(s*19.,P.y*220.));
   base*=.86+.2*ring+.08*fine;gloss=.07;
  }else if(kind>6.5&&kind<7.5){
   // 天井まわり。照明の漏れだけで見えるため、配光図ではなく弱い一定の光にする。
   L=vec3(.6)*lit(q)+.12*lamp(q);
  }else if(kind>7.5&&kind<8.5)gloss=.55;
  else if(kind>8.5&&kind<9.5)gloss=.32;
  else if(kind>9.5&&kind<10.5)base*=.55+.75*cloud(q*43.)*(.6+.8*cloud(q*11.));
  else if(kind>10.5&&kind<11.5){
   // 濃い灰色の塗り壁。910mmごとの継ぎ目と、わずかな塗りむら。
   float s=dot(q,vec2(-side.y,side.x))/.91,w=fwidth(s);
   float seam=smoothstep(.4955-w,.4985,abs(fract(s)-.5))*(1.-smoothstep(.02,.2,w));
   base*=(1.-.45*seam)*(.95+.1*cloud(vec2(s*7.,P.y*6.)));gloss=.11;
  }else if(kind>11.5)base*=.55+.8*cloud(vec2(dot(q,vec2(.8,.6))*90.,P.y*7.));
  vec3 c;
  if(self>.5)c=base;
  else{
   float soft=.74+.26*up+.06*side.x-.05*side.y;
   float fres=pow(1.-max(0.,dot(n,eye)),4.);
   vec3 seen=lamp(q+vec2(dot(r.xz,vec2(.9636,.2673)),dot(r.xz,vec2(.2673,-.9636)))*1.4);
   float spot=pow(max(0.,r.y),26.);
   c=base*L*soft+gloss*(seen*(.05+.5*fres)+L*spot*1.6);
  }
  gl_FragColor=vec4(haze(c,P),1.);
 }`})
}
// ガラスと透明樹脂。色は薄く、斜めから見た縁の映り込みだけを足す。
export function glassMaterial(light,uniforms){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,vertexShader:vert,uniforms:{...light.uniforms,house:{value:1},fade:{value:1},...uniforms},fragmentShader:varying+air+shade+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
  if(dot(n,eye)<0.)n=-n;
  vec2 q=plan(P);
  vec3 r=reflect(-eye,n);
  float fres=pow(1.-max(0.,dot(n,eye)),3.);
  vec3 seen=lamp(q+vec2(dot(r.xz,vec2(.9636,.2673)),dot(r.xz,vec2(.2673,-.9636)))*2.)*.3+.02;
  float a=U.y<0.?-U.y:.055;
  vec3 c=col*(.15+.55*lamp(q));
  gl_FragColor=vec4(haze(mix(c,seen,fres*.8),P),clamp(a+fres*.34,0.,.9));
 }`})
}
