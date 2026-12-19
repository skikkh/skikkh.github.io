// 055 南側。East-056/057、3-46-1、06OC95894E・06OC95990E・06OC96900A。
// 西の膜とその照明、既設階段下面、北側の扉はそのまま使う。
import * as T from './lib/three.module.min.js'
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
 const P=[],C=[],U=[],J=[],cs=.999657,sn=.02619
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
 // 鏡面は角をまたいで折れ、踊り場の下に入る。面ごとの横位置を渡す。
 const skirt=[[-5.51,-14.3],[-5.49,-4.56],[-2.33,-1.99],[-2.48,-1.81],[-2.76,-1.45],[-.25,.59],[.04,.24],[.23,0]]
 let length=0
 for(let i=1;i<skirt.length;i++){
  const [a,b]=skirt[i-1],[c,d]=skirt[i],ta=i<5?4.91:4.6,tb=i<4||i===7?4.91:4.6,j=P.length/3
  v([a,-.025,b],silver,3,length);v([a,ta,b],silver,3,length)
  length+=Math.hypot(c-a,d-b)
  v([c,tb,d],silver,3,length);v([c,-.025,d],silver,3,length)
  J.push(j,j+1,j+2,j,j+2,j+3)
 }
 const outer=[[-7.91,.51,-10.94],[-7.86,3.09,-5.65],[-7.87,3.09,-3.40],[-6.65,3.09,-2.39],[-4.02,4.95,-.21],[-1.25,4.95,2.09],[.17,4.95,.35]]
 const inner=[[-5.77,.51,-10.96],[-5.72,3.09,-5.67],[-5.72,3.09,-4.55],[-5.22,3.09,-4.15],[-2.62,4.95,-1.93]]
 const rail=0xc7cbd1
 function balustrade(a,b){
  const count=Math.max(2,Math.round(Math.hypot(a[0]-b[0],a[2]-b[2])/.128))
  bar(up(a,-.35),up(b,-.35),.112,.46,0xadb2bb)
  for(const y of [.16,.67,1.16])bar(up(a,y),up(b,y),.039,y>1?.047:.021,silver)
  for(let j=0;j<count;j++){
   const [x,y,d]=mix(a,b,j/count),r=j?.016:.026
   box(x-r,x+r,y-.342,y+1.174,d-r,d+r,rail)
  }
 }
 for(const path of [outer,inner]){
  for(let i=1;i<path.length;i++)balustrade(path[i-1],path[i])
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
  }else if(U.x>2.5){
    vec2 q=vec2(U.y/.479,(P.y+.022)/.619);
    vec2 pix=fwidth(q);
    float fade=1.-smoothstep(.15,.49,max(pix.x,pix.y));
    vec2 bend=q*6.283185;
    vec2 wave=sin(bend+vec2(.225*sin(q.y*2.1),.281*cos(2.7*q.x)));
    wave.y*=.69+.37*cos(bend.x+.15*sin(3.215*q.y));
    wave.x+=.283*sin(2.59*q.y+q.x*1.316)+.2*cos(bend.y-.3*bend.x);
    wave.y+=.11*sin(q.x*1.45+q.y*.76);
    vec3 tangent=vec3(-n.z,0.,n.x);
    n=normalize(n+fade*(tangent*wave.x*.189+vec3(0.,1.,0.)*(wave.y*.268+.062*wave.x)));
    vec3 ray=reflect(-view,n);
    float rim=smoothstep(.017,.317,abs(ray.y+.052+.164*sin(10.*ray.x)+.088*cos(18.*ray.z)));
    float glow=smoothstep(.05,.42,ray.y)*(.47+.53*sin(10.*ray.x+2.*ray.y));
    vec3 silver=mix(vec3(.56,.524,.47),vec3(.978,.932,.913),smoothstep(-.145,.167,ray.y));
    vec2 edge=abs(fract(q+.5)-.5);
    vec2 seam=1.-smoothstep(vec2(.002),.008+pix,edge);
    base=mix(vec3(.703,.665,.646),(silver*(.55+.45*rim)+.11*glow)*(1.-.27*max(seam.x,seam.y)),fade);
    gloss=.128;
  }`)
 const part=new T.Mesh(geo,mat)
 part.name='添付2 南壁と外階段';part.userData.group=46
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(part)
}
