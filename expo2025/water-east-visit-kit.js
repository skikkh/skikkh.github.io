// ウォータープラザマーケットプレイス東の形状の組み立てと材質。座標は water-east-visit-plan.js の図面座標 (u,y,v)。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {toWorld,frame,P1,P5,P4,P3,PB} from './water-east-visit-plan.js'
const tau=Math.PI*2
// 材質の番号
export const K={matte:0,metal:1,print:2,floor:3,lamp:4,board:5,wood:6,deck:7,gloss:8,shadow:9,glass:10,decal:11,duct:12,siding:13,tile:14,lantern:15,mat:16,cloth:17,turf:18}
const clearKinds=new Set([K.shadow,K.glass,K.decal])
// 部位。0 室内、1 屋外、2 テラス（庇と屋根の下）
export const IN=0,OUT=1,DECK=2,WARM=3   // 3 は電球色の室内（醗酵食堂）
export function builder(cells){
 const batch=()=>({p:[],c:[],k:[],u:[],i:[]}),solid=batch(),clear=batch()
 let ou=0,ov=0,ca=1,sa=0,zone=IN,door=0,slide=0,raw=false
 // 局所の枠。x は右、y は上、d は奥。turn=0 で x=u、d=v。
 const place=(x,y,d)=>{
  const u=ou+x*ca-d*sa,v=ov+x*sa+d*ca
  if(raw)return [u,y,v]
  const [X,Z]=toWorld(u,v);return [X,y,Z]
 }
 const api={
  solid,clear,cells,
  within(u,v,turn,draw){
   const old=[ou,ov,ca,sa],c=Math.cos(turn),s=Math.sin(turn)
   const nu=ou+u*ca-v*sa,nv=ov+u*sa+v*ca
   ou=nu;ov=nv;ca=old[2]*c-old[3]*s;sa=old[3]*c+old[2]*s
   draw();[ou,ov,ca,sa]=old
  },
  zoned(z,draw){const old=zone;zone=z;draw();zone=old},
  moving(index,sign,draw){door=index;slide=sign;draw();door=slide=0},
  local(draw){const old=raw;raw=true;draw();raw=old},
  quad(a,b,c,e,tone,kind=0,cell,clip){
   const g=clearKinds.has(kind)?clear:solid,n=g.p.length/3
   let [l,t,r,h]=typeof cell==='string'?cells[cell]||miss(cell):cell||[0,0,0,0]
   if(clip){const [x0,x1,y0,y1]=clip,w=r-l,k=h-t;[l,r,t,h]=[l+w*x0,l+w*x1,t+k*(1-y1),t+k*(1-y0)]}
   const put=(q,x,y)=>{g.p.push(...place(...q));g.c.push(tone>>16,tone>>8&255,tone&255);g.k.push(kind,zone,door,slide+1);g.u.push(x,y)}
   put(a,l,h);put(b,r,h);put(c,r,t);put(e,l,t)
   g.i.push(n,n+1,n+2,n,n+2,n+3)
  },
  tri(a,b,c,tone,kind=0,uv){
   const g=clearKinds.has(kind)?clear:solid,n=g.p.length/3
   ;[a,b,c].forEach((q,j)=>{g.p.push(...place(...q));g.c.push(tone>>16,tone>>8&255,tone&255);g.k.push(kind,zone,door,slide+1);g.u.push(...(uv?.[j]||[0,0]))})
   g.i.push(n,n+1,n+2)
  },
  // 省く面を skip に書く。f=手前 k=奥 l r t b
  box(l,r,b,h,f,k,tone,kind=0,skip=''){
   const q=api.quad
   if(!skip.includes('f'))q([l,b,f],[r,b,f],[r,h,f],[l,h,f],tone,kind)
   if(!skip.includes('k'))q([r,b,k],[l,b,k],[l,h,k],[r,h,k],tone,kind)
   if(!skip.includes('l'))q([l,b,k],[l,b,f],[l,h,f],[l,h,k],tone,kind)
   if(!skip.includes('r'))q([r,b,f],[r,b,k],[r,h,k],[r,h,f],tone,kind)
   if(!skip.includes('t'))q([l,h,f],[r,h,f],[r,h,k],[l,h,k],tone,kind)
   if(!skip.includes('b'))q([l,b,k],[r,b,k],[r,b,f],[l,b,f],tone,kind)
  },
  // 手前を向く印刷面。lean は上端を奥へ倒す量
  card(x,y,d,w,h,cell,kind=K.print,lean=0,tone=0xffffff,clip){api.quad([x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d+lean],[x-w/2,y+h,d+lean],tone,kind,cell,clip)},
  flat(poly,y,tone,kind=0){for(const t of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]))api.tri(...t.map(i=>[poly[i][0],typeof y==='function'?y(...poly[i]):y,poly[i][1]]),tone,kind)},
  tube(p,q,r,tone,kind=K.metal,n=8,cap=false,R=r){
   const a=q.map((x,i)=>x-p[i]),l=Math.hypot(...a),k=a.map(x=>x/l),e=Math.abs(k[1])>.9?[1,0,0]:[0,1,0]
   const cross=(m,n)=>[m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0]]
   let f=cross(k,e);const m=Math.hypot(...f);f=f.map(x=>x/m);const g=cross(k,f)
   const at=(o,i,s)=>o.map((x,j)=>x+s*(f[j]*Math.cos(i/n*tau)+g[j]*Math.sin(i/n*tau)))
   for(let i=0;i<n;i++){api.quad(at(p,i,r),at(p,i+1,r),at(q,i+1,R),at(q,i,R),tone,kind);if(cap){api.tri(p,at(p,i,r),at(p,i+1,r),tone,kind);api.tri(q,at(q,i+1,R),at(q,i,R),tone,kind)}}
  },
  // 回転体。profile は [半径,高さ]
  turned(x,d,profile,tone,kind=0,n=14,cell){
   for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
    const [r,y]=profile[j-1],[R,Y]=profile[j],a=i/n*tau,b=(i+1)/n*tau
    const c=typeof tone==='function'?tone(j):tone
    api.quad([x+r*Math.cos(a),y,d+r*Math.sin(a)],[x+r*Math.cos(b),y,d+r*Math.sin(b)],[x+R*Math.cos(b),Y,d+R*Math.sin(b)],[x+R*Math.cos(a),Y,d+R*Math.sin(a)],c,kind,cell)
   }
  },
  shadow(x,d,w,h,y,tone=0x000000){const g=clear,n=g.p.length/3;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){g.p.push(...place(x+a*w,y,d+b*h));g.c.push(tone>>16,tone>>8&255,tone&255);g.k.push(K.shadow,zone,0,1);g.u.push((a+1)/2,(b+1)/2)}g.i.push(n,n+1,n+2,n,n+2,n+3)}
 }
 const miss=name=>{throw Error('東水辺の印刷面がありません '+name)}
 return api
}
export function geometry(b){
 const g=new T.BufferGeometry(),n=b.p.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(b.p.length).fill(0),3))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b.c),3,true))
 g.setAttribute('finish',new T.BufferAttribute(new Uint8Array(b.k),4))
 g.setAttribute('uv',new T.BufferAttribute(Uint16Array.from(b.u,v=>Math.round(Math.min(1,Math.max(0,v))*65535)),2,true))
 g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(b.i):new Uint16Array(b.i),1))
 g.computeBoundingSphere()
 return g
}
// ---- 材質 ----------------------------------------------------------------------
const plane=(a,b)=>{ // 室内を正とする会場座標の直線
 const [ax,az]=toWorld(...a),[bx,bz]=toWorld(...b),l=Math.hypot(bx-ax,bz-az),p=(bx-ax)/l,q=(bz-az)/l
 return new T.Vector3(q,-p,-(ax*q-az*p))
}
export const DOORS=8
export function materials(light,atlas){
 const {ex,ey,base,su,sv}=frame
 const uniforms={...light.uniforms,waterPage:{value:atlas},planE:{value:new T.Vector4(ex[0]/su,ex[1]/su,ey[0]/sv,ey[1]/sv)},planO:{value:new T.Vector2(...base)},
  glassA:{value:plane(P4,P3)},glassB:{value:plane(P5,P4)},glassC:{value:plane(P1,P5)},glassT:{value:plane(P1,PB)},
  slides:{value:Array.from({length:DOORS},()=>new T.Vector3())}}
 const head=`
varying float layer;
varying float zoneV;
uniform sampler2D waterPage;
uniform float captureFloor;
uniform vec4 planE;
uniform vec2 planO;
uniform vec3 glassA,glassB,glassC,glassT;
float grainW(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float softW(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grainW(i),grainW(i+vec2(1.,0.)),f.x),mix(grainW(i+vec2(0.,1.)),grainW(i+1.),f.x),f.y);}
void main(){
 if(P.y<captureFloor)discard;
 float part=zoneV>2.5?0.:zoneV;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 float face=abs(dot(eye,n)),rim=pow(clamp(1.-face,0.,1.),4.);
 vec2 e=P.xz-planO,q=vec2(dot(e,planE.xy),dot(e,planE.zw));
 int k=int(layer+.5);
 float on=max(night,smoothstep(.13,.82,after));
 bool upper=P.y>4.12;
 vec3 R=reflect(-eye,n);
 // 室内。線状の LED は常時点灯。窓の光は壁際ほど強い。
 float dA=dot(glassA.xy,P.xz)+glassA.z,dB=dot(glassB.xy,P.xz)+glassB.z,dC=dot(glassC.xy,P.xz)+glassC.z,dT=dot(glassT.xy,P.xz)+glassT.z;
 float north=upper?max(dT,0.):max(dC,0.);
 float pane=exp(-.30*max(dA,0.))+.8*exp(-.30*max(dB,0.))+.62*exp(-.34*north);
 vec3 lampW=upper?vec3(1.66,1.63,1.56):vec3(1.52,1.48,1.39);
 vec3 room=lampW*(.66+.19*n.y+.07*abs(dot(n.xz,vec2(.8,.6))));
 if(upper)room*=.72+.28*smoothstep(8.7,7.0,P.y);else room*=.80+.20*smoothstep(3.95,3.3,P.y);
 room+=vec3(.36,.40,.44)*(1.-on)*pane*(.74+.2*n.y);
 if(zoneV>2.5)room*=vec3(1.07,.97,.79);
 // 屋外。庇・屋根の下は空の一部だけが見え、夜は室内の光がこぼれる。
 vec3 outer=mix(vec3(.47,.49,.53)*(.74+.26*n.y),vec3(.026,.031,.047),on);
 // 夜は店の窓明かりが、壁から離れるほど弱く広場へ届く
 if(part>.5&&P.y<4.2)outer+=lampW*vec3(1.,.93,.80)*.24*on*exp(-.17*max(max(max(-dA,-dB),-dC),0.))*(.85+.15*n.y);
 if(part>.5&&on<.98)outer+=lightAt(P,n)*max(dot(n,sun),0.)*mix(vec3(.88,.83,.74),vec3(.62,.36,.2),dusk)*(1.-on);
 if(part>1.5)outer=mix(vec3(.50,.52,.54)*(.76+.24*n.y),lampW*.30*(.8+.2*n.y),on)+(part>1.5&&on<.98?lightAt(P,n)*max(dot(n,sun),0.)*vec3(.72,.67,.58)*(1.-on):vec3(0.));
 vec3 E=part<.5?room:outer;
`
 const solidMain=head+`
 vec3 base=col;
 if(k==2||k==5)base=texture2D(waterPage,U).rgb*col;
 if(k==15&&U.x+U.y>.0001)base=texture2D(waterPage,U).rgb;
 bool alongU=abs(dot(n.xz,planE.zw))>.7;
 float along=abs(n.y)>.5||alongU?q.x:q.y;
 float far=exp(-.07*length(cameraPosition-P));
 if(k==3){
  // 磨いた土間。色むらと細かな骨材だけを残す。
  float m=softW(q*.55)*.6+softW(q*2.3)*.4,s=grainW(floor(q*160.));
  base*=.93+.11*m+(.05*s-.025)*far;
 }
 if(k==14){
  vec2 g=abs(fract(q/.6)-.5);float seam=step(.4955,max(g.x,g.y));
  base*=(.95+.07*grainW(floor(q/.6)))*(1.-.22*seam*far);
 }
 if(k==6)base*=.93+.05*sin(along*2.3+P.y*3.+q.x*1.7)+.05*(softW(vec2(q.x*2.2,q.y*34.))-.5)*far*2.;
 if(k==18)base*=.88+.16*softW(q*.7)+.07*softW(q*5.)+.16*(grainW(floor(q*70.))-.5)*far*far;
 if(k==16)base*=.9+.14*grainW(floor(q*85.));
 vec3 lit=base*base*E;
 if(k==3||k==14)lit+=E*(.012+.16*rim)*.6;
 if(k==7){
  // 合成床版の溝。法線だけを揺らして明暗を付ける。
  float w=fract(q.x/.30),ridge=smoothstep(.0,.07,w)*(1.-smoothstep(.5,.57,w));
  lit*=mix(.86,mix(.70,1.10,ridge),far*.75+.25);
 }
 if(k==13){
  float w=fract(along/(abs(n.y)>.5?.42:.10)),r=smoothstep(.0,.12,w)*(1.-smoothstep(.55,.67,w));
  lit*=mix(.92,mix(.72,1.16,r),far);
 }
 if(k==12){
  // しわの寄ったアルミ箔。粗いしわと細かいしわで明暗を散らし、継ぎ目の帯を入れる
  float a=softW(vec2(along*6.,P.y*11.+q.x*2.+q.y*2.)),b=softW(vec2(along*21.+a*5.,P.y*34.-a*3.)),w=a*.45+b*.55;
  float seam=smoothstep(.46,.485,abs(fract(along/1.25)-.5));
  lit*=mix(.86,.34+1.15*smoothstep(.22,.82,w),far*.8+.2)*(1.-.18*seam*far);lit+=E*(.03+.16*rim)+E*.42*pow(smoothstep(.55,.9,w),3.)*far;
 }
 if(k==1){
  lit*=(.76+.28*face)*(part>.5?mix(part>1.5?1.7:2.3,1.,on):1.);lit+=E*(.02+.26*rim)+E*.10*pow(max(0.,dot(R,normalize(vec3(.12,1.,.1)))),20.);
 }
 if(k==8)lit+=E*(.04*rim+.14*pow(max(0.,dot(R,normalize(vec3(.1,1.,-.08)))),30.));
 // 日傘の布。裏にも空の光が透ける
 if(k==17)lit+=base*base*mix(vec3(.34,.36,.40),vec3(.02),on)*mix(.35,1.,step(cameraPosition.y,P.y));
 if(k==4)lit=base*base*mix(1.5,1.9,on);
 if(k==5)lit=base*base*mix(1.05,1.28,on)+E*.015;
 if(k==15)lit=base*base*mix(1.02,1.34,on)*(.80+.20*face);
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),1.);
}`
 const clearMain=head+`
 vec3 lit;float alpha;
 if(k==9){
  alpha=.42*(1.-smoothstep(.1,1.,length((U-.5)*2.)));lit=vec3(.008);
 }else if(k==11){
  vec4 art=texture2D(waterPage,U);alpha=art.a*.97;if(alpha<.02)discard;
  lit=art.rgb*art.rgb*col*mix(max(outer,room*.72),room*1.05,on);
 }else{
  // 透明ガラス。見る側の反対の明るさで映り込みを変える。
  bool within_=dA>.02&&dB>.02&&(upper?dT:dC)>.02;
  vec2 c=cameraPosition.xz;
  bool inside_=cameraPosition.y>P.y-3.2&&dot(glassA.xy,c)+glassA.z>0.&&dot(glassB.xy,c)+glassB.z>0.&&dot(upper?glassT.xy:glassC.xy,c)+(upper?glassT.z:glassC.z)>0.;
  vec3 scene;
  if(inside_||within_)scene=lampW*.32;
  else if(R.y>0.)scene=mix(atmosphere(normalize(vec3(R.x,max(.02,R.y),R.z)))*.92,vec3(.17,.18,.19)*(1.-on)+.01,smoothstep(.42,.12,R.y)*.55);
  else scene=mix(vec3(.30,.31,.33),vec3(.014,.017,.028),on);
  float f=.045+.955*pow(clamp(1.-face,0.,1.),5.);
  alpha=clamp(f*(inside_?.5:1.05)+.018+(1.-col.r)*.75,0.,.94);
  lit=scene*mix(vec3(1.),col*col,.35);
 }
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),alpha);
}`
 const anchor=['U=uv;','vec4 world=vec4(position,1.);']
 if(anchor.some(a=>!vert.includes(a)))throw Error('東水辺の頂点シェーダーの差し込み位置がありません')
 const vertexShader='attribute vec4 finish;\nuniform vec3 slides['+DOORS+'];\nvarying float layer;\nvarying float zoneV;\n'+vert.replace(anchor[0],'U=uv;layer=finish.x;zoneV=finish.y;')
  .replace(anchor[1],'vec4 world=vec4(position+(finish.z>.5?slides[int(finish.z+.5)]*(finish.w-1.):vec3(0.)),1.);')
 const make=glass=>{
  const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:varying+air+shade+(glass?clearMain:solidMain),vertexColors:true,side:T.DoubleSide,transparent:glass,depthWrite:!glass})
  if(glass)m.forceSinglePass=true
  return m
 }
 return {solid:make(false),clear:make(true),uniforms}
}
// ---- 既存外壁の切り抜き ------------------------------------------------------------
// 壁と同じ面の三角形から矩形を抜き、残りを同じ形状へ戻す。隣の店が後から自分の間口を探せるよう、別の面へは分けない。
function clip(poly,axis,at,side){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],m=(a[axis]-at)*side,n=(b[axis]-at)*side
  if(m>=0)out.push(a)
  if(m>=0!==n>=0)out.push(a.map((v,k)=>v+(b[k]-v)*m/(m-n)))
 }
 return out
}
const size=p=>{let s=0;for(let i=2;i<p.length;i++)s+=Math.abs((p[i-1][0]-p[0][0])*(p[i][1]-p[0][1])-(p[i][0]-p[0][0])*(p[i-1][1]-p[0][1]))/2;return s}
export function carve(mesh,holes){
 const g=mesh?.geometry
 if(!g?.index?.array||!g.attributes.position?.array)return 0
 const old=g.index.array,p=g.attributes.position,names=Object.keys(g.attributes),index=[],more=names.map(()=>[]);let next=p.count,cut=0
 for(let j=0;j<old.length;j+=3){
  const ids=[old[j],old[j+1],old[j+2]]
  if(ids[0]===ids[1]||ids[1]===ids[2]){index.push(...ids);continue}
  const t=ids.map(i=>[p.getX(i),p.getY(i),p.getZ(i)])
  let list=null
  for(const h of holes){
   const f=t.map(([x,y,z])=>{const a=x-h.at[0],b=z-h.at[1];return [a*h.dir[0]+b*h.dir[1],y,a*h.dir[1]-b*h.dir[0]]})
   if(!f.every(q=>Math.abs(q[2])<(h.tol||.02)))continue
   const e=i=>[Math.min(f[0][i],f[1][i],f[2][i]),Math.max(f[0][i],f[1][i],f[2][i])],[x0,x1]=e(0),[y0,y1]=e(1)
   if(x1<=h.l||x0>=h.r||y1<=h.b||y0>=h.t)continue
   list??=[[[1,0,0],[0,1,0],[0,0,1]]]
   const to=w=>[w[0]*f[0][0]+w[1]*f[1][0]+w[2]*f[2][0],w[0]*f[0][1]+w[1]*f[1][1]+w[2]*f[2][1],...w]
   list=list.flatMap(poly=>{
    let core=poly.map(to);const keep=[]
    for(const [axis,at,side] of [[0,h.l,-1],[0,h.r,1],[1,h.b,-1],[1,h.t,1]]){
     const out=clip(core,axis,at,side);if(out.length>2&&size(out)>1e-6)keep.push(out.map(q=>q.slice(2)))
     core=clip(core,axis,at,-side);if(core.length<3)break
    }
    if(core.length<3||size(core)<1e-6)return [poly]
    cut++
    return keep
   })
  }
  if(!list){index.push(...ids);continue}
  for(const poly of list){
   const first=next
   for(const w of poly){
    names.forEach((n,a)=>{const s=g.attributes[n];for(let k=0;k<s.itemSize;k++){
     const v=ids.map(i=>s.getComponent(i,k)),whole=n==='venue'||n==='onShell'||!(s.array instanceof Float32Array)&&!s.normalized
     more[a].push(whole?v[0]:v[0]*w[0]+v[1]*w[1]+v[2]*w[2])
    }})
    next++
   }
   for(let i=2;i<poly.length;i++)index.push(first,first+i-1,first+i)
  }
 }
 if(!cut)return 0
 names.forEach((n,a)=>{
  const s=g.attributes[n],array=new s.array.constructor(next*s.itemSize);array.set(s.array.subarray(0,p.count*s.itemSize))
  const attr=new T.BufferAttribute(array,s.itemSize,s.normalized)
  for(let i=0;i<more[a].length;i++)attr.setComponent(p.count+Math.floor(i/s.itemSize),i%s.itemSize,more[a][i])
  g.setAttribute(n,attr)
 })
 g.setIndex(new T.BufferAttribute(next>65535?new Uint32Array(index):new Uint16Array(index),1))
 return cut
}
