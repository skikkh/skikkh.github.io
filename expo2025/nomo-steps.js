// 055 南側。East-056/057、3-46-1、06OC95894E・06OC95990E・06OC96900A。
// 西の膜とその照明、既設階段下面、北側の扉はそのまま使う。
import * as T from './lib/three.module.min.js'
import {nomoLowerSouth} from './nomo-lower.js'
const cs=.999657,sn=.02619
// 階段下を通る鏡面の折れ線。歩行判定にも使い、踊り場の下の空間は残す。
export const southSkirt=[[-5.51,-14.3,4.91],[-5.49,-4.56,4.91],[-2.33,-1.99,4.91],[-2.48,-1.81,4.91],[-2.76,-1.45,4.6],[-.25,.59,4.6],[.04,.24,4.6],[.23,0,4.91]]
 .map(([u,d,h])=>[490.63824+cs*u-sn*d,44.80389+sn*u+cs*d,h])
export function nomoSteps(meshes,light){
 const source=meshes.find(m=>m.userData.label==='3-46-0')
 if(!source||meshes.some(m=>m.name==='添付2 南壁と外階段'))return
 const g=source.geometry,p=g.attributes.position,I=g.index.array
 if(p.count!==34752||Math.abs(p.getX(29527)-490.638)>.01)return
 const cut=[],face=new Set([29526,29527,29550,29551,29552,29553,29554,29555,29556,29557])
 for(let i=0;i<I.length;i+=3){
  const a=I[i],b=I[i+1],c=I[i+2],l=Math.min(a,b,c),h=Math.max(a,b,c)
  if(l>=29289&&h<=29304||l>=29332&&h<=29475||face.has(a)&&face.has(b)&&face.has(c))cut.push(i)
 }
 if(cut.length!==120)return
 const P=[],C=[],U=[],J=[]
 function v(a,color,tag=0,t=0){
  const [u,h,d]=a
  P.push(490.63824+cs*u-sn*d,h,44.80389+sn*u+cs*d)
  C.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255)
  U.push(tag,t)
 }
 function quad(a,b,c,d,color,tag=0){
  const j=P.length/3
  for(const f of [a,b,c,d])v(f,color,tag)
  J.push(j,j+1,j+2)
  if(d!==a)J.push(j,j+2,j+3)
 }
 const up=([x,y,z],h)=>[x,y+h,z]
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 function panel(a,b,h,color,tag){quad(a,b,up(b,h),up(a,h),color,tag)}
 function bar(a,b,w,h,color,tag=0){
  let x=b[2]-a[2],z=a[0]-b[0]
  if(!(x||z))x=1
  const r=w*.5/Math.hypot(x,z)
  const side=([u,y,d],k)=>[u+k*x*r,y,d+k*z*r]
  const f=[side(a,1),side(a,-1),side(b,-1),side(b,1)]
  for(let i=0;i<4;i++)panel(f[i],f[(i+1)%4],h,color,tag)
  quad(...f,color,tag);quad(...f.map(q=>up(q,h)),color,tag)
 }
 function box(l,r,b,h,d,e,c,tag=0){bar([l,b,(d+e)/2],[r,b,(d+e)/2],e-d,h-b,c,tag)}
 // 南壁の扉と開口は壁を抜き、浅い見込みを設ける。
 const white=0xdedee1,silver=0xbabdc2,shade=0x656671
 const wall=(a,b,y,h,tag=1)=>panel([a,y,0],[b,y,0],h-y,white,tag)
 wall(.23,2.93,-.026,4.91);wall(0,2.93,4.91,8.61)
 wall(2.93,5.1,3.72,8.61);wall(5.1,16.72,-.026,8.61)
 wall(2.93,5.1,-.026,.59)
 for(const x of [2.93,5.06])box(x,x+.04,.59,3.72,-.07,.055,silver)
 box(2.92,5.11,3.653,3.73,-.07,.072,0xa7a8ad)
 for(const x of [2.97,4.015])box(x,x+1.045,.587,3.66,-.069,-.046,0xdbdce1)
 box(4.006,4.024,.59,3.66,-.042,-.035,0x88888e)
 for(const x of [3.94,4.09])box(x-.022,x+.022,1.53,1.72,-.05,.018,shade)
 box(2.92,5.1,.565,.612,-.07,.052,shade)
 box(.2,16.7,-.03,.555,0,.015,0xb6b5b6)
 box(-.02,32.04,8.55,8.638,-.087,.061,silver)
 // 縦樋と背かご付きタラップ。下端は設備越しに確認できる所まで。
 for(const x of [16.08,16.47])box(x-.054,x+.054,.02,8.64,0,.14,0xc8c7c8)
 for(const x of [14.29,14.87])box(x-.032,x+.032,1.68,9.65,.21,.272,silver)
 for(let i=0;i<=26;i++)box(14.29,14.87,1.77+i*.293,1.803+i*.293,.228,.26,0x8c8e94)
 for(let j=0;j<5;j++)for(const x of [14.29,14.87])box(x-.032,x+.032,1.86+j*1.56,1.92+j*1.56,0,.25,silver)
 function cage(i,y){return [14.58+.366*Math.cos(i*Math.PI/10),y,.238+.66*Math.sin(i*Math.PI/10)]}
 for(const y of [5.91,6.83,7.74,8.66,9.57])for(let j=0;j<10;j++)bar(cage(j,y),cage(j+1,y),.02,.036,silver)
 for(let j=0;j<=10;j+=2){const [x,y,d]=cage(j,5.91);box(x-.014,x+.014,y,9.61,d-.014,d+.014,silver)}
 // 東寄りは大判の割り付け。上端の四口は文字ではない。
 const slots=[27.99,28.89,29.8,30.71]
 wall(16.72,32.034,-.03,6.215,2);wall(16.72,32.034,6.874,8.61,2)
 let prev=16.72
 for(const l of slots){
  const r=l+.687
  wall(prev,l,6.215,6.874,2)
  box(l,r,6.215,6.874,-.11,-.095,0x404047)
  for(const x of [l,r])box(x-.014,x+.014,6.2,6.89,-.107,.019,0x97969b)
  for(const y of [6.215,6.874])box(l,r,y-.014,y+.014,-.106,.019,0x9a999c)
  prev=r
 }
 wall(prev,32.034,6.215,6.874,2)
 for(let j=0;j<=8;j++){
  const x=16.73+j*1.91
  box(x-.018,x+.018,-.025,8.55,0,.049,0xb1afb1)
 }
 // 鏡面は角をまたいで折れ、踊り場の下に入る。板と立ちはぜは nomo-lower.js。
 const outer=[[-7.91,.51,-10.94],[-7.86,3.09,-5.65],[-7.87,3.09,-3.40],[-6.65,3.09,-2.39],[-4.02,4.95,-.21],[-1.25,4.95,2.09],[.17,4.95,.35]]
 const inner=[[-5.77,.51,-10.96],[-5.72,3.09,-5.67],[-5.72,3.09,-4.55],[-5.22,3.09,-4.15],[-2.62,4.95,-1.93]]
 const rail=0xc7cbd1
 // 外側は、上から下の縁まで通る薄い縦の板が約0.13mおきに並ぶ。段の高さに留めの帯が通り、1枚おきに金具がある（公式VR 150）。
 function balustrade(a,b){
  const l=Math.hypot(a[0]-b[0],a[2]-b[2]),count=Math.max(2,Math.round(l/.128)),nx=-(b[2]-a[2])/l,nz=(b[0]-a[0])/l
  const off=([x,y,d],k,h)=>[x+nx*k,y+h,d+nz*k]
  bar(up(a,-.35),up(b,-.35),.05,.46,0xadb2bb)
  bar(off(a,.055,1.16),off(b,.055,1.16),.05,.03,silver)
  bar(off(a,.032,-.03),off(b,.032,-.03),.012,.05,silver)
  for(let j=0;j<count;j++){
   const p=mix(a,b,j/count)
   // 縁の板の上では板の出を小さくし、影のちらつきを出さない。
   bar(off(p,.025,-.35),off(p,.037,-.35),j?.02:.03,.46,rail)
   bar(off(p,.03,.11),off(p,.08,.11),j?.014:.03,1.06,rail)
   if(j%2)bar(off(p,.028,-.05),off(p,.092,-.05),.03,.09,silver)
  }
 }
 // 内側は、縁の下まで続く無地の板。上に細い手すりが載る。
 function sheet(a,b){bar(up(a,-.35),up(b,-.35),.03,1.5,0xadb2bb);bar(up(a,1.15),up(b,1.15),.05,.03,silver)}
 for(const [path,make] of [[outer,balustrade],[inner,sheet]]){
  for(let i=1;i<path.length;i++)make(path[i-1],path[i])
  const [x,y,d]=path.at(-1)
  box(x-.025,x+.025,y-.343,y+1.191,d-.025,d+.025,rail)
 }
 for(let j=0;j<5;j++){
  const a=outer[j],b=inner[j],c=outer[j+1],d=inner[j+1]
  if(j===4){quad(a,b,[-2.33,4.95,-1.69],c,silver);quad(c,[-2.33,4.95,-1.69],outer[6],outer[5],silver);continue}
  const count=[15,1,1,11][j],rise=(c[1]-a[1])/count
  for(let k=0;k<count;k++){
   const u=mix(a,c,k/count),w=mix(b,d,k/count)
   if(rise)panel(u,w,rise,0x96969c)
   quad(up(u,rise),up(w,rise),mix(b,d,(k+1)/count),mix(a,c,(k+1)/count),0xbcc0c5)
  }
 }
 panel(outer[0],inner[0],-.35,shade)
 box(-7.85,-5.83,-.03,.169,-11.52,-10.93,0x9ea1a6)
 box(-7.85,-5.83,.16,.341,-11.24,-10.93,0xb2b7be)
 box(-7.64,-6.04,-.03,.16,-10.88,-10.41,0xa6a4a2)
 const geo=new T.BufferGeometry()
 for(const [key,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(key,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 const hook='vec3 base=tint*col;'
 mat.fragmentShader=mat.fragmentShader.replace(hook,hook+`
  if(U.x>.5 && U.x<2.5){
    vec2 q=vec2(dot(P.xz-vec2(490.63824,44.80389),vec2(.999657,.02619)),P.y);
    if(U.x<1.5){
      float t=q.x/.117;
      float amp=1.-smoothstep(.146,.48,fwidth(t));
      base*=1.-(.074+.071*cos(6.283185*t))*amp;
      n=normalize(n+.19*amp*sin(6.283185*t)*vec3(.999657,0.,.02619));
    }else{
      float dy=abs(fract((q.y-.61)/1.33+.5)-.5)*1.33;
      float fw=max(.004,fwidth(q.y));
      base*=1.-.225*(1.-smoothstep(.003,.006+fw,dy))*min(1.,.021/fw);
    }
    gloss=.053;
  }`)
 const part=new T.Mesh(geo,mat)
 part.name='添付2 南壁と外階段';part.userData.group=46
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(part,nomoLowerSouth(light,southSkirt))
}
