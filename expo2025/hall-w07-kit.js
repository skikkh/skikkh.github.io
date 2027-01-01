// W07 館内の座標、面の組立、照明、文字版面。
// u は正面右の角から長辺に沿って奥へ、v は長辺の外壁から館内へ。s,t は正面の壁に沿う座標。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {attachDetail} from './detail-assets.js'

const X=-327.222,Z=-219.018,A=.55352,B=.83283,E=.4694,G=.88298
export const world=(u,y,v)=>[X+A*u-B*v,y,Z-B*u-A*v]
export const local=(x,z)=>[A*(x-X)-B*(z-Z),-B*(x-X)-A*(z-Z)]
export const front=(s,t)=>[G*t-E*s,G*s+E*t]
export const along=(u,v)=>[G*v-E*u,G*u+E*v]
export const mix=(a,b,t)=>a+(b-a)*t
export const mul=(c,k)=>c.map(v=>v*k)
export const eight=(u,v,r,y)=>Array.from({length:8},(_,i)=>{
  const a=(i+.5)*Math.PI/4,R=r/Math.cos(Math.PI/8)
  return y===undefined?[u+R*Math.cos(a),v+R*Math.sin(a)]:[u+R*Math.cos(a),y,v+R*Math.sin(a)]
})
const MATTE=[-1,0],GLOSS=[-2,0],LIT=[-3,0]
const LAMPS=12

const fragment=varying+air+`
uniform sampler2D art;
uniform float captureFloor,outside;
uniform vec4 lampAt[${LAMPS}];
uniform vec3 lampTone[${LAMPS}];
uniform vec3 fill;
uniform vec4 mirror;
float dot2(vec2 p){return fract(sin(dot(p,vec2(41.37,289.11)))*43758.547);}
float soft(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(dot2(i),dot2(i+vec2(1.,0.)),f.x),mix(dot2(i+vec2(0.,1.)),dot2(i+vec2(1.,1.)),f.x),f.y);
}
// 広間の床の映り込み。壁の縦の光は細長く残り、天井の8本の灯は広くぼける。
vec3 reflected(vec3 R){
  if(mirror.w<=0.||R.y<.03)return vec3(0.);
  vec3 o=P-mirror.xyz;
  vec2 p=vec2(${A}*o.x-${B}*o.z,-${B}*o.x-${A}*o.z),d=vec2(${A}*R.x-${B}*R.z,-${B}*R.x-${A}*R.z)+vec2(1e-5);
  float toEnd=d.x>0.?max(0.,mirror.w-p.x)/d.x:99.,toSide=max(0.,6.7-p.y*sign(d.y))/abs(d.y);
  float far=min(toEnd,toSide),y=o.y+R.y*far;
  vec2 hit=p+d*far;
  float side=abs(mod(hit.x+3.35,5.5)-2.75);
  float gap=toEnd<toSide?min(abs(abs(hit.y)-.93),abs(abs(hit.y)-4.07)):abs(side-1.79);
  float wide=.07+.022*far;
  vec3 light=vec3(.95,1.05,2.2)*exp(-gap*gap/(wide*wide))*(1.-smoothstep(-.7,.5,y))*step(-8.2,hit.x);
  far=-o.y/R.y;hit=p+d*far;
  float a=mod(atan(hit.y,hit.x)+.392699,.785398)-.392699,r=length(hit);
  float spoke=(1.-smoothstep(.1,.95,abs(r*sin(a))))*smoothstep(.6,2.6,r)*(1.-smoothstep(5.2,7.4,r));
  return light+vec3(.2,.24,.62)*spoke;
}
// 表示面は作品映像を使わず、星空・空・待機面だけを静止で描く。
vec3 display(vec2 p,float kind,vec2 px){
  if(kind<.5||kind>2.5&&kind<3.5){
    vec3 c=vec3(.010,.011,.034);
    float cloud=soft(p*.31+3.7)*.6+soft(p*.83)*.3+soft(p*2.1)*.1;
    c+=vec3(.105,.046,.26)*smoothstep(.52,.86,cloud);
    for(int j=0;j<2;j++){
      vec2 q=p*(j==0?3.1:7.3),i=floor(q);
      vec2 h=vec2(dot2(i+7.1),dot2(i+19.7));
      float d=length(fract(q)-.2-.6*h),pick=dot2(i+31.3);
      float size=max(px.x*(j==0?3.1:7.3),.045);
      c+=vec3(.86,.9,1.1)*(1.-smoothstep(.0,size*1.5,d))*step(.72,pick)*(.35+1.2*h.x);
    }
    if(kind>2.5){
      float h=p.y+.55+.016*p.x*p.x;
      c=mix(c,mix(vec3(.05,.16,.42),vec3(.24,.42,.62),soft(p*1.4+9.)),1.-smoothstep(-.05,.05,h));
      c+=vec3(.12,.36,.9)*exp(-max(h,0.)*3.4)*step(0.,h);
    }
    return c;
  }
  if(kind<1.5){
    float h=p.y+.12;
    vec3 c=mix(vec3(.66,.86,1.02),vec3(.06,.30,.86),smoothstep(0.,1.2,h));
    float cloud=soft(p*vec2(1.3,2.3)+2.)*.62+soft(p*vec2(3.1,5.2))*.27+soft(p*9.)*.11;
    c=mix(c,vec3(1.06,1.08,1.1),smoothstep(.47,.76,cloud)*smoothstep(-.1,.22,h));
    vec3 sea=mix(vec3(.23,.47,.66),vec3(.08,.28,.52),smoothstep(0.,-.7,h));
    return mix(sea,c,smoothstep(-.015,.015,h));
  }
  if(kind<2.5){
    float cloud=soft(p*1.7+5.)*.6+soft(p*4.1)*.28+soft(p*9.)*.12;
    return mix(vec3(.05,.27,.83),vec3(1.08,1.1,1.12),smoothstep(.42,.73,cloud));
  }
  vec2 q=abs(p);
  float line=1.-smoothstep(.012,.013+px.x,abs(q.x*.8+q.y-1.52));
  float rim=smoothstep(2.35,2.72,q.x);
  return mix(vec3(.36,.37,.47),vec3(.86,.78,1.14),rim)*(1.-.32*line)*(.82+.14*p.y);
}
void main(){
  if(P.y<captureFloor)discard;
  vec2 px=fwidth(col.xy);
  vec3 n=normalize(cross(dFdx(P),dFdy(P))+vec3(1e-9));
  vec3 ink=texture2D(art,max(U,vec2(0.))).rgb;
  if(U.x<-3.5){gl_FragColor=vec4(haze(display(col.xy,col.z,px)*(col.z>.5&&col.z<2.5?.92:1.25),P),1.);return;}
  vec3 c=col;
  if(U.x>=0.)c*=ink;
  float peak=max(max(col.r,col.g),col.b);
  if(U.x<-2.5||peak>1.18){gl_FragColor=vec4(haze(c,P),1.);return;}
  vec3 eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  bool gloss=U.x<-1.5;
  vec3 lit=fill*(.78+.22*n.y),shine=vec3(0.),R=reflect(-eye,n);
  for(int i=0;i<${LAMPS};i++){
    vec4 lamp=lampAt[i];
    if(lamp.w<=0.)continue;
    vec3 d=lamp.xyz-P;
    float far=dot(d,d)/(lamp.w*lamp.w);
    if(far>=1.)continue;
    vec3 l=normalize(d);
    float a=(1.-far)*(1.-far);
    lit+=lampTone[i]*a*(.24+.76*max(dot(n,l),0.));
    if(gloss){
      vec3 m=normalize(vec3(R.x,R.y*.42,R.z)),k=normalize(vec3(l.x,l.y*.42,l.z));
      shine+=lampTone[i]*a*pow(max(dot(m,k),0.),46.);
    }
  }
  if(gloss)shine+=reflected(R);
  if(outside>.5){
    float daylight=1.-max(after,night);
    float open=smoothstep(4.6,.2,P.y)*.35+.65;
    lit+=mix(vec3(.045,.05,.075),mix(vec3(.56,.60,.66),vec3(.62,.46,.42),dusk),daylight)*open*(.62+.38*n.y);
  }
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  c=c*lit*(.985+.03*grain)+shine*(.13+.5*pow(1.-sat(dot(eye,n)),4.));
  if(any(isnan(c)))c=vec3(0.);
  gl_FragColor=vec4(haze(c,P),1.);
}`

export function builder(parent,light,name,art,{lamps=[],fill=[.2,.2,.2],outside=0,mirror}={}){
  const pos=[],tone=[],tex=[],idx=[]
  let map=(a,y,b)=>[a,y,b]
  function face(c,pts,kind=MATTE,uv){
    const n=pos.length/3
    pts.forEach((p,i)=>{
      pos.push(...world(...map(...p)))
      tone.push(...(Array.isArray(c[0])?c[i]:c));tex.push(...(uv?uv[i]:kind))
      if(i>1)idx.push(n,n+i-1,n+i)
    })
  }
  function fan(c,pts,flat,kind){
    const ids=T.ShapeUtils.triangulateShape(flat.map(([a,b])=>new T.Vector2(a,b)),[])
    for(const tri of ids)face(Array.isArray(c[0])?tri.map(i=>c[i]):c,tri.map(i=>pts[i]),kind)
  }
  function floor(c,poly,y,kind,holes=[]){
    const V2=l=>l.map(([a,b])=>new T.Vector2(a,b)),all=[...poly,...holes.flat()]
    for(const tri of T.ShapeUtils.triangulateShape(V2(poly),holes.map(V2)))face(c,tri.map(i=>[all[i][0],y,all[i][1]]),kind)
  }
  function wall(c,[a,b],[x,z],lo,hi,holes=[],kind){
    const len=Math.hypot(x-a,z-b),at=d=>[a+(x-a)*d/len,b+(z-b)*d/len]
    const piece=(l,r,y,h)=>{
      if(r-l<.002||h-y<.002)return
      const [p,q]=at(l),[m,n]=at(r)
      face(c,[[p,y,q],[m,y,n],[m,h,n],[p,h,q]],kind)
    }
    let last=0
    for(const [l,r,top,bottom=lo]of [...holes].sort((p,q)=>p[0]-q[0])){
      piece(last,l,lo,hi);piece(l,r,top,hi);piece(l,r,lo,bottom);last=r
    }
    piece(last,len,lo,hi)
  }
  function box(c,a,y,b,w,h,d,kind){
    const l=a-w/2,r=a+w/2,n=b-d/2,f=b+d/2,t=y+h
    face(c,[[l,y,f],[r,y,f],[r,t,f],[l,t,f]],kind);face(c,[[l,y,n],[r,y,n],[r,t,n],[l,t,n]],kind)
    face(c,[[l,y,n],[l,y,f],[l,t,f],[l,t,n]],kind);face(c,[[r,y,n],[r,y,f],[r,t,f],[r,t,n]],kind)
    face(c,[[l,t,n],[r,t,n],[r,t,f],[l,t,f]],kind);face(c,[[l,y,n],[r,y,n],[r,y,f],[l,y,f]],kind)
  }
  function rod(c,p,q,r,n=8,r2=r,caps=true){
    const a=new T.Vector3(...p),b=new T.Vector3(...q),d=b.clone().sub(a).normalize()
    const e=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const f=new T.Vector3().crossVectors(d,e)
    const ring=(o,m)=>Array.from({length:n},(_,i)=>{
      const k=i*2*Math.PI/n
      return o.clone().addScaledVector(e,m*Math.cos(k)).addScaledVector(f,m*Math.sin(k)).toArray()
    })
    const l=ring(a,r),h=ring(b,r2)
    for(let i=0;i<n;i++){const j=(i+1)%n;face(c,[l[i],l[j],h[j],h[i]])}
    if(caps){face(c,l);face(c,h)}
  }
  // 壁の上の板。横方向は見る人の右、o は手前への浮き。[横,高さ] の輪郭に厚みを付ける。
  function plane([a,b],[da,db]){
    const l=Math.hypot(da,db),c=da/l,s=db/l
    const at=(x,y,o=0)=>[a+c*x+s*o,y,b+s*x-c*o]
    function plate(k,poly,o=0,depth=0,kind,rim=k){
      fan(k,poly.map(([x,y])=>at(x,y,o)),poly,kind)
      if(depth)poly.forEach(([x,y],i)=>{
        const [m,n]=poly[(i+1)%poly.length]
        face(rim,[at(x,y,o),at(m,n,o),at(m,n,o-depth),at(x,y,o-depth)])
      })
    }
    const rect=(k,x,y,w,h,o=0,depth=0,kind,rim)=>plate(k,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],o,depth,kind,rim)
    function print(k,x,y,w,h,o,[l,d,r,t]){
      face(k,[at(x-w/2,y,o),at(x+w/2,y,o),at(x+w/2,y+h,o),at(x-w/2,y+h,o)],MATTE,[[l,d],[r,d],[r,t],[l,t]])
    }
    // 画面と縁を奥へ落とす。角を切った輪郭は写真の窓に合わせる。
    function screen(x,y,w,h,o,depth,kind,rim,cut=.16,shift=0){
      const poly=chamfer(x,y,w,h,cut),inner=chamfer(x,y+.03,w-.1,h-.06,cut)
      fan(inner.map(([m,n])=>[m-x+shift,n-y-h*.38,kind]),inner.map(([m,n])=>at(m,n,o-depth)),inner,[-4,0])
      poly.forEach((p,i)=>{
        const q=poly[(i+1)%poly.length],m=inner[(i+1)%inner.length],n=inner[i]
        face(rim,[at(...p,o),at(...q,o),at(...m,o-depth),at(...n,o-depth)])
      })
    }
    // 窓の分だけ抜いた壁。上下左右の面と、切り角の三角を足す。
    function around(k,l,r,lo,hi,[x,y,w,h],o=0,cut=.16){
      rect(k,(l+x-w/2)/2,lo,x-w/2-l,hi-lo,o);rect(k,(r+x+w/2)/2,lo,r-x-w/2,hi-lo,o)
      rect(k,x,lo,w,y-lo,o);rect(k,x,y+h,w,hi-y-h,o)
      if(cut)for(const i of [-1,1])for(const [m,j]of [[y,1],[y+h,-1]])
        plate(k,[[x+i*w/2,m],[x+i*(w/2-cut),m],[x+i*w/2,m+j*cut]],o)
    }
    return {at,plate,rect,print,screen,around}
  }
  // 穴のある板。at で曲面・斜面に置き、穴の縁を奥行きの分だけ折り返す。
  function pierced(c,outline,holes,at,depth,rim,strip){
    const V2=l=>l.map(([x,y])=>new T.Vector2(x,y)),all=[...outline,...holes.flat()]
    for(const tri of T.ShapeUtils.triangulateShape(V2(outline),holes.map(V2)))face(c,tri.map(i=>at(...all[i],0)))
    for(const hole of holes)hole.forEach((p,i)=>{
      const q=hole[(i+1)%hole.length]
      face(rim,[at(...p,0),at(...q,0),at(...q,-depth),at(...p,-depth)])
      if(strip){
        const m=.05,n=.05+strip.w/depth,cx=hole.reduce((t,v)=>t+v[0],0)/hole.length,cy=hole.reduce((t,v)=>t+v[1],0)/hole.length
        // 折り返しの光に、手前の面へ回る細い縁を足す。どの向きから見ても輪が途切れない。
        const x=q[1]-p[1],y=p[0]-q[0],l=Math.hypot(x,y)*(x*(p[0]-cx)+y*(p[1]-cy)<0?-1:1)/.03,far=v=>[v[0]+x/l,v[1]+y/l]
        face(strip.c,[at(...p,.01),at(...q,.01),at(...far(q),.01),at(...far(p),.01)],LIT)
        face(strip.c,[at(...p,-depth*m+.012),at(...q,-depth*m+.012),at(...q,-depth*n+.012),at(...p,-depth*n+.012)],LIT)
      }
    })
  }
  function finish(show=true){
    const g=new T.BufferGeometry()
    for(const [key,list,size]of [['position',pos,3],['color',tone,3],['uv',tex,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(list,size))
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
    const at=Array.from({length:LAMPS},(_,i)=>{
      const l=lamps[i]
      return l?new T.Vector4(...world(l[0],l[1],l[2]),l[3]):new T.Vector4(0,0,0,0)
    })
    const rgb=Array.from({length:LAMPS},(_,i)=>new T.Vector3(...(lamps[i]?.[4]||[0,0,0])))
    const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:fragment,side:T.DoubleSide,vertexColors:true,
      uniforms:{...light.uniforms,art:{value:art},outside:{value:outside},lampAt:{value:at},lampTone:{value:rgb},fill:{value:new T.Vector3(...fill)},
        mirror:{value:mirror?new T.Vector4(...world(mirror[0],mirror[1],mirror[2]),mirror[3]):new T.Vector4(0,0,0,0)}}})
    const mesh=new T.Mesh(g,mat)
    mesh.name='W07 '+name;mesh.userData.group=34;mesh.visible=show
    attachDetail(parent,mesh)
    return mesh
  }
  return {face,fan,floor,wall,box,rod,plane,pierced,finish,frame:f=>{map=f},get triangles(){return idx.length/3}}
}
export {MATTE,GLOSS,LIT}
export function chamfer(x,y,w,h,c=.12,d=c){
  const l=x-w/2,r=x+w/2,t=y+h
  return [[l+c,y],[r-c,y],[r,y+d],[r,t-d],[r-c,t],[l+c,t],[l,t-d],[l,y+d]]
}

// 写真で読めた文だけを描き直す。図案化された標章、人物、機体は描かない。
export function lettering(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const a=pen(canvas.getContext('2d',{alpha:false}),letters),area={}
  a.fillStyle='#000';a.fillRect(0,0,2048,2048)
  const face='"Hiragino Sans","Noto Sans JP",sans-serif'
  function tile(key,x,y,w,h,draw,back='#000'){
    a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip()
    a.fillStyle=back;a.fillRect(0,0,w,h)
    const text=(s,m,n,size,color='#fff',weight=700,align='center',width)=>{
      a.font=weight+' '+size+'px '+face;a.fillStyle=color;a.textAlign=align;a.textBaseline='alphabetic'
      width?a.fillText(s,m,n,width):a.fillText(s,m,n)
    }
    const shape=(pts,color,line)=>{
      a.beginPath();pts.forEach(([m,n],i)=>i?a.lineTo(m,n):a.moveTo(m,n));a.closePath()
      if(line){a.strokeStyle=color;a.lineWidth=line;a.lineJoin='miter';a.stroke()}else{a.fillStyle=color;a.fill()}
    }
    draw(text,shape,w,h);a.restore()
    area[key]=[(x+2)/2048,1-(y+h-2)/2048,(x+w-2)/2048,1-(y+2)/2048]
  }
  const octagon=(x,y,w,h,c)=>[[x-w+c,y-h],[x+w-c,y-h],[x+w,y-h+c],[x+w,y+h-c],[x+w-c,y+h],[x-w+c,y+h],[x-w,y+h-c],[x-w,y-h+c]]
  for(let i=1;i<6;i++){
    const n='0'+i
    tile('gate'+i,((i-1)%4)*512,Math.floor((i-1)/4)*288,512,288,(text,shape,w,h)=>{
      for(const s of [-1,1]){
        for(const q of [-1,1]){
          shape([[256+s*250,144+q*128],[256+s*200,144+q*128],[256+s*150,144+q*84],[256+s*150,144+q*62],[256+s*250,144+q*104]],'#8f7df0')
          shape([[256+s*240,144+q*70],[256+s*214,144+q*70],[256+s*184,144+q*36],[256+s*210,144+q*36]],'#e4863e')
        }
        shape([[256+s*256,136],[256+s*160,136],[256+s*160,152],[256+s*256,152]],'#e4683a')
      }
      shape(octagon(256,140,134,116,52),'#0c0d22');shape(octagon(256,140,132,114,52),'#a9d4f4',9)
      shape(octagon(256,140,112,94,42),'#5868c8',4)
      text('STAND BY',256,78,30);text(n,256,186,118,'#fff',800);shape([[236,212],[276,212],[256,234]],'#ffd34e')
    },'#120f2c')
    tile('mark'+i,((i-1)%4)*256+1024,288+Math.floor((i-1)/4)*256,256,256,text=>text(n,128,172,124,'#2a0b9c',800),'#fff')
  }
  tile('board',0,576,768,448,(text,shape)=>{
    shape([[0,0],[118,0],[82,54],[82,150],[40,190],[0,190]],'#f0902c');shape([[768,0],[650,0],[686,54],[686,150],[728,190],[768,190]],'#f0902c')
    text('搭乗開始',384,62,46);text('BOARDING NOW',384,112,44,'#7fc6ff')
    text('目的地',250,172,25,'#fff',600);text('スタージャブロー',500,172,25,'#fff',600);text('DESTINATION',250,202,24);text('STAR JABURO',500,202,24)
    text('機　名',250,250,25,'#fff',600);text('スペースキャビン',500,250,25,'#fff',600);text('LIFT MODEL',250,280,24);text('SPACE CABIN',500,280,24)
    for(let i=0;i<5;i++){
      shape([[250,300+i*28],[630,300+i*28],[630,322+i*28],[250,322+i*28]],'#ef7a25');text('0'+(i+1),580,319+i*28,20)
      shape([[130,308+i*28],[240,308+i*28],[240,314+i*28],[130,314+i*28]],'#7ee6a8')
    }
  },'#17123a')
  tile('welcome',768,800,640,360,(text,shape)=>{
    shape([[0,302],[640,302],[640,306],[0,306]],'#2c5fd6');text('W E L C O M E',320,120,40,'#2c50c8',600)
    text('GUNDAM OPEN INNOVATION CONSORTIUM',320,204,25,'#3f7cf0',600,'center',560);text('the Gundam Open Innovation Consortium,',320,340,22,'#dfe9ff',500)
  },'#02040c')
  tile('goic',0,1024,768,72,text=>text('GUNDAM OPEN INNOVATION CONSORTIUM',384,51,34,'#fff',700,'center',740),'#0d58a6')
  tile('relief',0,1096,768,190,text=>{
    for(const [d,c]of [[2,'#9c9ea2'],[-2,'#fff'],[0,'#d2d4d6']]){
      text('GOIC has an advanced unmanned',20+d,54+d,42,c,500,'left',720)
      text('control system for the safe use',20+d,110+d,42,c,500,'left',720);text('of mobile suits.',20+d,166+d,42,c,500,'left')
    }
  },'#d2d4d6')
  tile('exit',1408,800,192,192,(text,shape)=>{
    shape([[96,14],[178,14],[178,178],[96,178]],'#f3fbf4')
    a.strokeStyle=a.fillStyle='#0c7a3e';a.lineWidth=17;a.lineCap='round';a.lineJoin='round'
    a.beginPath();a.arc(102,46,15,0,7);a.fill()
    a.strokeStyle='#fff'
    a.beginPath();a.moveTo(92,72);a.lineTo(76,112);a.lineTo(98,132);a.lineTo(90,166);a.moveTo(76,112);a.lineTo(56,140);a.lineTo(28,146);a.moveTo(90,76);a.lineTo(60,82);a.lineTo(46,104);a.stroke()
    a.strokeStyle='#0c7a3e';a.beginPath();a.moveTo(98,76);a.lineTo(118,100);a.lineTo(140,92);a.stroke()
  },'#0c7a3e')
  tile('warning',768,1160,640,360,(text,shape)=>{
    shape([[14,14],[626,14],[626,346],[14,346]],'#fff',8);shape([[44,64],[596,64],[596,296],[44,296]],'#ffd6e2',5)
    text('WARNING',320,52,34);text('WARNING',320,336,34);shape([[320,102],[402,250],[238,250]],'#fff',10);text('!',320,238,104)
    for(const s of [-1,1])for(let i=0;i<4;i++)shape([[320+s*(140+i*30),180],[320+s*(118+i*30),140],[320+s*(132+i*30),140],[320+s*(154+i*30),180],[320+s*(132+i*30),220],[320+s*(118+i*30),220]],'#ffdbe4')
  },'#c50f38')
  tile('arrival',0,1286,576,320,(text,shape)=>{
    text('ARRIVAL',288,140,150,'#e4ad3c',700,'center',345);shape([[46,164],[530,164],[530,173],[46,173]],'#e4ad3c')
    text('EMERGENCY EXIT',288,277,122,'#e4ad3c',700,'center',512)
  },'#15161a')
  tile('terminal',0,1606,768,288,(text,shape)=>{
    shape(octagon(190,42,170,30,18),'#d9dbde');text('Orbital Elevator',190,55,36,'#1e2125',600,'center',300)
    text('OSAKA',20,132,66,'#dfe1e4',800,'left',290);text('YUMESHIMA',20,194,66,'#dfe1e4',800,'left',560);text('TERMINAL',20,256,66,'#dfe1e4',800,'left',440)
    text('From Earth to Space',20,284,24,'#dfe1e4',500,'left')
  },'#1b1d21')
  tile('hatch',1408,992,512,96,(text,shape)=>{
    for(let i=0;i<4;i++)for(const s of [0,310])shape([[30+s+i*42,74],[52+s+i*42,74],[76+s+i*42,22],[54+s+i*42,22]],'#1d1d20')
    shape(octagon(256,48,34,34,20),'#1d1d20',8);shape(octagon(256,48,12,18,6),'#1d1d20')
  },'#fff')
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=8;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
  return {map,area,release(){map.dispose();canvas.width=canvas.height=1}}
}
