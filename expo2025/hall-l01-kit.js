// L01の部材と材質。色は頂点、uvは[仕上げの種別, 灯具から届く光の強さ]。灯りは組立時に頂点へ焼き付ける。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,shade} from './light.js'
import {site} from './wind-forms.js'
import {small,large,partitions} from './hall-l01-plan.js'
export const PAINT=0,BRICK=1,GLOW=2,WOOD=3,METAL=4,BOARD=5,CLOTH=6,RAIL=7,LENS=8
export const hex=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255]
const v2=(a,b)=>`vec2(${a.toFixed(3)},${b.toFixed(3)})`

// 灯具。展示室のスポットは常時、庇の投光器は夜だけ点く。
const lamp=(p,aim,k,cone=[.70,.93])=>{const d=aim.map((v,i)=>v-p[i]),l=Math.hypot(...d);return {p,d:d.map(v=>v/l),k,cone}}
const largeY=large.ceiling-.30,smallY=small.ceiling-.28
export const spots={
 // b=117.5のレールの三灯は実写の間隔。ほかは作品の位置に向けて割り付けた推定。
 large:[
  ...[13.80,13.27,12.78,12.25].map(a=>lamp([a,117.50,largeY],[a-.05,119.10,1.55],.48)),
  ...[15.75,17.25,18.55].map(a=>lamp([a,117.50,largeY],[a+.25,116.06,1.75],.85)),
  lamp([8.9,117.50,largeY],[8.6,115.9,1.5],.95),
  ...[117.0,118.35,119.45,120.55,121.65,122.55].map((b,i)=>lamp([18.35,b,largeY],[20.02,[117.55,118.75,119.5,120.62,121.7,122.4][i],1.62],1.05)),
  ...[125.2,127.6].map(b=>lamp([18.35,b,largeY],[20.02,b+.1,1.7],.75)),
  ...[9.35,10.15,10.95,11.65].map(a=>lamp([a,119.62,largeY],[a-.05,121.0,1.75],.62)),
  lamp([17.35,122.5,largeY],[17.6,120.8,1.05],1.35),lamp([18.35,123.6,largeY],[18.2,120.9,1.05],1.2),
  ...[8.2,12.4].map(a=>lamp([a,126.6,largeY],[a,129.9,1.6],.8)),
  ...[121.5,125.5].map(b=>lamp([8.0,b,largeY],[6.3,b+.2,1.6],.75))
 ],
 small:[
  ...[2.55,3.96,4.79,5.47,6.20,6.72,7.38,7.80,8.42].map((a,i)=>lamp([a,100.10,smallY],[a+(i%2?.5:-.4),98.6,.9],.55)),
  ...[3.28,3.80,4.40,4.97,5.58,6.14,6.87,7.54].map((a,i)=>lamp([a,98.35,smallY],[a+(i%3-1)*.4,97.0,1.0],.6)),
  ...[1.93,2.59,3.22,4.05,4.84,5.57,6.30].map(a=>lamp([a,96.60,smallY],[a+.05,94.2,1.95],.80)),
  ...[9.4,11.3].map(a=>lamp([a,96.60,smallY],[a+.1,94.2,1.95],.75))
 ],
 yard:[
  // 棟木と中庭側の梁の投光器。夜の実写で光る位置から取り、奥の一台ずつは同じ間隔で補う。
  ...[.45,5.6,10.8].map((a,i)=>lamp([a,105.22,8.05-.039*(a-3)],[a+1.2,109.6,.3],[33,33,30][i],[.30,.88])),
  ...[4.9,11.9,18.4].map((a,i)=>lamp([a,115.60,6.05-.043*(a-8)],[a-.8,110.2,.3],[25,25,17][i],[.30,.88])),
  ...[7.14,9.49,11.94].map(a=>lamp([a,115.36,4.06],[a-.2,113.1,.3],3.4,[.55,.9])),
  ...[2.07,5.01,7.82].map(a=>lamp([a,101.84,4.02],[a+.2,104.3,.4],3.4,[.55,.9]))
 ]
}
const crossed=(l,p)=>partitions.some(({p:[a0,b0],q:[a1],w,top})=>{
 const s=b0-w/2,e=b0+w/2,near=l[1]<b0?s:e
 if((l[1]-near)*(p[1]-near)>=-1e-6)return false
 const t=(near-l[1])/(p[1]-l[1]),a=l[0]+(p[0]-l[0])*t,y=l[2]+(p[2]-l[2])*t
 return a>a0&&a<a1&&y<top
})
const inside=(a,b,r)=>a>r.a0-.06&&a<r.a1+.06&&b>r.b0-.03&&b<r.b1+.06
// 夜の中庭へ、開いた扉から漏れる室内の明るさ。
const doors=[[large.openings[0],large.line,1],[large.openings[1],large.line,1],[small.openings[0],small.line,-1],[small.openings[1],small.line,-1]]
function lampAt(p,n,free){
 const big=inside(p[0],p[1],large)&&p[2]<large.ceiling+.05,tiny=inside(p[0],p[1],small)&&p[2]<small.ceiling+.05
 const reach=big||tiny?81:196
 let e=0
 for(const l of big?spots.large:tiny?spots.small:spots.yard){
  // 届かない灯りは平方根の前に落とす。組立を短くするため。
  const x=l.p[0]-p[0],y=l.p[1]-p[1],z=l.p[2]-p[2],q=x*x+y*y+z*z
  if(q<.0025||q>reach)continue
  const along=-(x*l.d[0]+y*l.d[1]+z*l.d[2]);if(along<=0)continue
  let c=x*n[0]+y*n[1]+z*n[2];if(free)c=Math.abs(c);if(c<=0)continue
  const r=Math.sqrt(q),t=Math.min(1,(along/r-l.cone[0])/(l.cone[1]-l.cone[0]))
  if(t<=0||big&&crossed(l.p,p))continue
  c/=r
  e+=l.k*c*t*t*(3-2*t)/Math.max(r*r,.35)
 }
 if(!big&&!tiny)for(const [[a0,a1],b,s]of doors){
  const v=[(a0+a1)/2-p[0],b-p[1],2.1-p[2]],r=Math.hypot(...v),face=v[1]*s/r
  if(face<=0)continue
  const c=(v[0]*n[0]+v[1]*n[1]+v[2]*n[2])/r;if(!free&&c<=0)continue
  e+=.55*(a1-a0)*3.4*face*Math.abs(c)/(3.14*r*r+(a1-a0)*3.4)
 }
 return Math.min(e,1.6)
}
export function builder(){
 const pos=[],rgb=[],uv=[],ix=[]
 // out は面の表側。省くと両側から光を受ける薄い物として扱う。
 function face(points,color,kind=PAINT,out){
  const j=pos.length/3,c=typeof color==='number'?hex(color):color
  const [o,p,q]=points,u=p.map((v,i)=>v-o[i]),w=q.map((v,i)=>v-o[i])
  let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l)
  if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*(out[2]??0)<0)n=n.map(v=>-v)
  points.forEach((v,i)=>{pos.push(...site(...v));rgb.push(...c);uv.push(kind,kind===GLOW||kind===LENS?0:lampAt(v,n,!out));if(i>1)ix.push(j,j+i-1,j+i)})
 }
 // 平行四辺形を細かく分ける。灯りの広がりを頂点で受けるため。
 function sheet(o,u,w,color,kind,out,step=.5){
  const n=Math.max(1,Math.ceil(Math.hypot(...u)/step-1e-6)),m=Math.max(1,Math.ceil(Math.hypot(...w)/step-1e-6))
  const at=(i,j)=>o.map((v,k)=>v+u[k]*i/n+w[k]*j/m)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)face([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],color,kind,out)
 }
 function wall(p,q,y0,y1,color,kind,out,step){sheet([...p,y0],[q[0]-p[0],q[1]-p[1],0],[0,0,y1-y0],color,kind,out,step)}
 // 中心線p→q、幅w、高さy0〜y1の箱。
 function box(p,q,w,y0,y1,color,kind=PAINT,{top=color,step=2,bottom=y0>.02}={}){
  const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,t=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-t[1],t[0]],e=w/2
  const A=[p[0]+n[0]*e,p[1]+n[1]*e],B=[q[0]+n[0]*e,q[1]+n[1]*e],C=[q[0]-n[0]*e,q[1]-n[1]*e],D=[p[0]-n[0]*e,p[1]-n[1]*e]
  wall(A,B,y0,y1,color,kind,n,step);wall(B,C,y0,y1,color,kind,t,step);wall(C,D,y0,y1,color,kind,[-n[0],-n[1]],step);wall(D,A,y0,y1,color,kind,[-t[0],-t[1]],step)
  const lid=(y,c,s)=>sheet([...A,y],[B[0]-A[0],B[1]-A[1],0],[D[0]-A[0],D[1]-A[1],0],c,kind,[0,0,s],step)
  lid(y1,top,1);if(bottom)lid(y0,color,-1)
 }
 const block=(c,a,b,y0,y1,color,kind,o)=>box([c[0]-a/2,c[1]],[c[0]+a/2,c[1]],b,y0,y1,color,kind,o)
 // 任意の二点を結ぶ棒。[a,b,y]。
 function rod(p,q,r,color,kind=PAINT,n=4,r2=r){
  const d=q.map((v,i)=>v-p[i]),l=Math.hypot(...d);if(l<1e-5)return
  const e=d.map(v=>v/l),t=Math.abs(e[2])<.9?[0,0,1]:[1,0,0],cross=(m,k)=>[m[1]*k[2]-m[2]*k[1],m[2]*k[0]-m[0]*k[2],m[0]*k[1]-m[1]*k[0]]
  let g=cross(e,t);const m=Math.hypot(...g);g=g.map(v=>v/m);const f=cross(e,g)
  const s=n===4?Math.PI/4:0,at=(o,j,k)=>{const x=Math.cos(s+j*2*Math.PI/n)*k,y=Math.sin(s+j*2*Math.PI/n)*k;return [0,1,2].map(i=>o[i]+g[i]*x+f[i]*y)}
  for(let j=0;j<n;j++){const h=s+(j+.5)*2*Math.PI/n;face([at(p,j,r),at(p,j+1,r),at(q,j+1,r2),at(q,j,r2)],color,kind,[0,1,2].map(i=>g[i]*Math.cos(h)+f[i]*Math.sin(h)))}
 }
 function round(c,r0,r1,y0,y1,color,kind=PAINT,n=12,{top=color,cap=true}={}){
  const at=(j,r,y)=>[c[0]+r*Math.cos(j*2*Math.PI/n),c[1]+r*Math.sin(j*2*Math.PI/n),y]
  for(let j=0;j<n;j++){const h=(j+.5)*2*Math.PI/n;face([at(j,r0,y0),at(j+1,r0,y0),at(j+1,r1,y1),at(j,r1,y1)],color,kind,[Math.cos(h),Math.sin(h),0])}
  if(cap)face(Array.from({length:n},(_,j)=>at(j,r1,y1)),top,kind,[0,0,1])
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g
 }
 return {face,sheet,wall,box,block,rod,round,geometry,get size(){return ix.length/3}}
}
// 版面・影・透明箱。uvをそのまま渡す。
export function plates(){
 const pos=[],rgb=[],uv=[],ix=[]
 return {
  add(points,coords,color=[1,1,1]){const j=pos.length/3;points.forEach((v,i)=>{pos.push(...site(...v));rgb.push(...color);uv.push(...coords[i]);if(i>1)ix.push(j,j+i-1,j+i)})},
  geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g}
 }
}
const [oa,ob]=[[...small.openings,...large.openings].map(([l,h])=>`vec4(${((l+h)/2).toFixed(3)},${(h-l).toFixed(3)},`),[small.line,small.line,large.line,large.line]]
const common=varying+air+shade+`
 uniform float captureFloor;
 float hash(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float field(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 vec2 turned(vec2 q){return vec2(dot(q,vec2(.83082827,.55652887)),dot(q,vec2(-.55652887,.83082827)));}
 vec2 local(vec2 p){return turned(p-vec2(-579.94689,-680.955632));}
 // 開いた扉の面から届く外光。cは中央a・幅・扉列のb・上端。
 float doorway(vec3 p,vec3 n,vec4 c,float side){
  vec3 d=vec3(c.x,c.z,c.w*.5+.2)-p;float r=max(dot(d,d),.02),l=inversesqrt(r),A=c.y*(c.w-.35);
  return A*max(0.,d.y*side*l)*(.12+.88*max(0.,dot(n,d)*l))/(3.1416*r+A);
 }
 vec3 received(vec3 place,vec3 n,float bulb,float on){
  vec2 q=local(place.xz);vec3 p=vec3(q,place.y),N=vec3(turned(n.xz),n.y);
  bool big=q.x>${(large.a0-.1).toFixed(2)}&&q.x<${(large.a1+.12).toFixed(2)}&&q.y>${(large.b0-.075).toFixed(3)}&&q.y<${(large.b1+.12).toFixed(2)}&&place.y<${(large.ceiling+.06).toFixed(2)};
  bool tiny=q.x>${(small.a0-.1).toFixed(2)}&&q.x<${(small.a1+.1).toFixed(2)}&&q.y>${(small.b0-.1).toFixed(2)}&&q.y<${(small.b1+.025).toFixed(3)}&&place.y<${(small.ceiling+.06).toFixed(2)};
  vec3 open=mix(vec3(.80,.86,.90),vec3(.62,.52,.52),dusk)*(1.-.955*on)*(1.-.16*rain);
  vec3 direct=mix(vec3(.62,.555,.455),vec3(.80,.50,.25),dusk)*(1.-on)*(1.-.8*rain);
  if(big||tiny){
   float gate=big?doorway(p,N,${oa[2]}${ob[2]},${(large.door).toFixed(2)}),-1.)+doorway(p,N,${oa[3]}${ob[3]},${(large.door).toFixed(2)}),-1.)
                 :doorway(p,N,${oa[0]}${ob[0]},${(small.door).toFixed(2)}),1.)+doorway(p,N,${oa[1]}${ob[1]},${(small.door).toFixed(2)}),1.);
   // 床は煉瓦の茶、壁は白。跳ね返りの色と、隅に向かう暗さだけを足す。
   vec3 room=big?vec3(.565,.525,.475):vec3(.50,.485,.455);
   vec4 e=big?vec4(q.x-${large.a0.toFixed(2)},${large.a1.toFixed(2)}-q.x,q.y-${large.b0.toFixed(2)},${large.b1.toFixed(2)}-q.y):vec4(q.x+1.25,12.95-q.x,q.y-94.2,101.7-q.y);
   vec4 k=1.-exp(-max(e,vec4(0.))*2.6);
   float corner=N.y>.7||N.y<-.7?mix(.74,1.,k.x*k.y*k.z*k.w):mix(.80,1.,(abs(N.x)>.7?k.z*k.w:k.x*k.y)*(1.-exp(-(max(0.,place.y-.3))*3.2)));
   vec3 lit=room*(1.+.07*N.y)*corner+vec3(1.,.90,.765)*bulb+open*gate*(big?2.1:1.75);
   if(tiny&&q.y>97.9&&on<.98)lit+=direct*lightAt(place,n)*sat(dot(n,sun))*smoothstep(97.9,99.2,q.y);
   return lit;
  }
  // 大屋根の下。桟の間から空が見えるので影は薄く、日の差す面だけを強くする。
  float up=n.y*.5+.5;
  vec3 lit=open*(.63+.27*up)+vec3(.045,.05,.075)*on;
  if(on<.98){float c=sat(dot(n,sun));if(c>0.)lit+=direct*lightAt(place,n)*mix(c,sqrt(c),.35);}
  return lit+vec3(.98,.94,.87)*bulb*on*.9;
 }
`
const material=(light,body,{map=null,transparent=false,offset=0}={})=>new T.ShaderMaterial({vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent,depthWrite:!transparent,
 polygonOffset:!!offset,polygonOffsetFactor:offset,polygonOffsetUnits:offset,
 uniforms:{...light.uniforms,map:{value:map}},fragmentShader:common+`uniform sampler2D map;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=normalize(cameraPosition-P);if(dot(n,eye)<0.)n=-n;
  float on=max(night,after),far=distance(P,cameraPosition),alpha=1.;vec3 tint=col;
 `+body+`
  gl_FragColor=vec4(haze(tint,P),alpha);
 }`})
export const surface=light=>material(light,`
  int kind=int(U.x+.5);
  // 微分は分岐の前で取る。WebGPUでは分岐の中で使えない。
  vec2 q=local(P.xz),dq=max(fwidth(q),vec2(.00001));float dy=max(fwidth(P.y),.00001);
  if(kind==2)tint=col*(1.25+.25*on);
  else if(kind==8)tint=col*mix(.55,1.7,on);
  else{
   vec3 lit=received(P,n,U.y,on);
   if(kind==1){
    // 242×52mmの煉瓦を半枚ずつずらす。長手は街路から奥の向きで、室内外を通して同じ割付。
    float row=floor(q.y/.052);vec2 g=vec2(q.x/.242+.5*mod(row,2.),q.y/.052),id=vec2(floor(g.x),row),f=fract(g);
    vec2 px=dq/vec2(.242,.052),e=(.5-abs(f-.5))*vec2(.242,.052);
    float w=max(px.y*.052,.0004),fade=smoothstep(.16,.75,px.y);
    float gap=1.-smoothstep(.0022,.0022+w*1.2,min(e.x,e.y));
    float tone=hash(id),mottle=field(q*1.3)*.6+field(q*4.7+3.)*.4;
    vec3 brick=tint*(.90+.17*tone)*mix(vec3(1.),vec3(1.05,.985,.93),hash(id+9.));
    brick=mix(brick,brick*.60,gap*.85);
    tint=mix(brick,tint*.93,fade)*(.90+.19*mottle);
    if(P.y<8.){float graze=pow(1.-sat(dot(n,eye)),4.);tint+=vec3(.06,.065,.07)*graze*(1.-.7*on);}
   }else if(kind==3){
    vec3 a=abs(n);vec2 s=a.y>.6?q:vec2(q.x+q.y,P.y);
    float grain=field(vec2(s.x*5.,s.y*85.))*.6+field(vec2(s.x*17.,s.y*190.))*.4;
    tint*=mix(.90+.17*grain,.985,smoothstep(2.,8.,far));
   }else if(kind==4){
    float g=pow(1.-sat(dot(n,eye)),3.);tint=tint*(.80+.28*sat(n.y))+vec3(.12)*g*(1.-.6*on);
   }else if(kind==5){
    // 天井板。目地は910×1820mm。
    vec2 g=vec2(q.x/1.82,q.y/.91),w=dq/vec2(1.82,.91),e=.5-abs(fract(g)-.5);
    float j=max((1.-smoothstep(.0012,.0012+w.x,e.x))*min(1.,.0024/w.x),(1.-smoothstep(.0024,.0024+w.y,e.y))*min(1.,.0048/w.y));
    tint*=1.-.42*j;
   }else if(kind==6){
    vec2 s=vec2(q.x+q.y,P.y)*520.;float px=max(dq.x+dq.y,dy)*520.;
    tint*=1.+.05*sin(s.x)*sin(s.y)*(1.-smoothstep(.5,2.4,px));
   }else if(kind==7){
    float s=q.x/.028,w=dq.x/.028;tint*=mix(.42+.75*step(.38,fract(s)),.84,smoothstep(.25,.8,w));
   }
   tint*=lit;
  }`)
export const print=light=>material(light,`
  vec4 t=texture2D(map,U);
  if(t.a<.45)discard;
  // 赤の成分は版面の明るさ、青は灯具の光の量。
  tint=t.rgb*received(P,n,col.b*.6,on)*col.r;`,{offset:-1})
// 台や車の足元の柔らかい影。
export const contact=light=>material(light,`
  vec2 e=1.-abs(U);float s=smoothstep(0.,col.g,e.x)*smoothstep(0.,col.b,e.y);
  tint=vec3(.035,.032,.035);alpha=s*col.r;if(alpha<.004)discard;`,{transparent:true,offset:-2})
export const acrylic=light=>material(light,`
  float edge=pow(1.-sat(dot(n,eye)),2.6);
  tint=vec3(.84,.85,.84)*(1.-.18*on);alpha=.07+.40*edge+col.r*.35;`,{transparent:true})
