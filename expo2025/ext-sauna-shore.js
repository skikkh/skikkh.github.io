// 万博サウナ「太陽のつぼみ」の海側。コンクリートの防護柵、銀色の高い手すり、制御箱、白い布、シュロとソテツの植え込み。
// 位置は大阪市の2025年の空中写真（防護柵の線、木の位置）と、KOMPASの竣工写真2枚（花びらの先端15点から撮影位置を解いた）から。二つで合う物だけを置く。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {leafSkin} from './ext-sea-hedge.js'
const {sin,cos,PI,hypot,sqrt,max,min}=Math
// 団体休憩所Aの軸。u は通路に沿う向き、v は陸側が正。
const at=(u,v)=>[-794.091+.554176*u+.832399*v,-473.793-.832399*u+.554176*v]
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647

function leafKit(){
  const pos=[],color=[],uv=[],normal=[],index=[]
  const put=(p,n,c)=>{pos.push(...p);normal.push(...n);color.push(...c);uv.push(0,0);return pos.length/3-1}
  const tri=(a,b,c,k,tip=k)=>{
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;if(n[1]<0)l=-l
    // 葉は薄く光を通すので、向きを少し上へ寄せる。
    n=n.map((q,i)=>q/l*.6+(i===1?.4:0));const m=hypot(...n);n=n.map(q=>q/m)
    index.push(put(a,n,k),put(b,n,tip),put(c,n,k))
  }
  const done=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);return g}
  return {tri,done}
}
// 扇形の葉。柄の先から細い裂片が放射状に開き、先が垂れる。
function fan(k,from,dir,length,size,tone,r,droop=.35){
  const flat=hypot(dir[0],dir[2])||1,side=[-dir[2]/flat,0,dir[0]/flat],hub=from.map((q,i)=>q+dir[i]*length-(i===1?length*length*.10:0))
  const w=.012;k.tri([from[0]-side[0]*w,from[1],from[2]-side[2]*w],hub,[from[0]+side[0]*w,from[1],from[2]+side[2]*w],[.30,.36,.16])
  const d=[dir[0],dir[1]-.25,dir[2]],n=17
  for(let i=0;i<n;i++){
    const a=(i/(n-1)-.5)*4.6,c=cos(a),s=sin(a),l=size*(.80+.20*c)*(.92+.16*r()),e=[0,1,2].map(j=>d[j]*c+side[j]*s)
    const q=[-e[2],0,e[0]].map(v=>v*l*.055),mid=hub.map((v,j)=>v+e[j]*l*.55+(j===1?.03:0)),tip=hub.map((v,j)=>v+e[j]*l-(j===1?l*droop:0)),g=tone.map(v=>v*(.82+.32*r()))
    const L=mid.map((v,j)=>v-q[j]),R=mid.map((v,j)=>v+q[j]);k.tri(hub,L,R,g);k.tri(L,tip,R,g,g.map(v=>v*1.12))
  }
}
const green=[.145,.27,.075],fresh=[.25,.36,.10],dry=[.46,.40,.17]
function clump(){
  const k=leafKit(),r=seeded(4177)
  for(let i=0;i<11;i++){const a=i*2.4+r()*.5,up=.75+1.1*(1-i/11)+.2*r(),d=[cos(a),up,sin(a)],l=hypot(...d);fan(k,[0,.02,0],d.map(v=>v/l),.62+.50*(1-i/14)*(.8+.4*r()),.44+.12*r(),i%4===3?fresh:green,r)}
  return k.done()
}
function trunkPalm(){
  const k=leafKit(),r=seeded(911),H=3.0
  // 繊維の残る茶色い幹。上ほど太く毛羽立つ。
  const ring=(y,q)=>Array.from({length:9},(_,i)=>{const a=i/8*2*PI,o=q*(1+.14*sin(i*3.7+y*9));return [cos(a)*o+.10*sin(y*.7),y,sin(a)*o]})
  for(let j=0;j<12;j++){const a=ring(j*H/12,.10+.05*(j/12)**2),b=ring((j+1)*H/12,.10+.05*((j+1)/12)**2),c=j%2?[.23,.165,.10]:[.30,.22,.14];for(let i=0;i<8;i++){k.tri(a[i],b[i],a[i+1],c);k.tri(a[i+1],b[i],b[i+1],c)}}
  const top=[.10*sin(H*.7),H,0]
  for(let i=0;i<24;i++){const f=i/24,a=i*2.4,up=1.25-1.9*f,d=[cos(a),up,sin(a)],l=hypot(...d);fan(k,top,d.map(v=>v/l),.55+.12*r(),.55+.1*r(),f>.72?dry:f<.3?fresh:green,r,.45)}
  return k.done()
}
function cycad(){
  // ソテツ。短い幹から、細い小葉の並ぶ羽根形の葉が弓なりに開く。
  const k=leafKit(),r=seeded(2203),h=.55
  const ring=(y,q)=>Array.from({length:8},(_,i)=>[cos(i/7*2*PI)*q,y,sin(i/7*2*PI)*q])
  for(let j=0;j<4;j++){const a=ring(j*h/4,.17),b=ring((j+1)*h/4,.17+(j%2?.02:-.02));for(let i=0;i<7;i++){k.tri(a[i],b[i],a[i+1],[.17,.13,.09]);k.tri(a[i+1],b[i],b[i+1],[.21,.16,.11])}}
  for(let i=0;i<30;i++){
    const f=i/30,a=i*2.4,up=.45+1.15*(1-f),L=1.05+.2*r(),c=cos(a),s=sin(a),p=t=>[c*L*t*(.45+.55*f)*.95,h+L*(up*.62*t-.62*t*t*(.5+.6*f)),s*L*t*(.45+.55*f)*.95],n=15
    for(let j=2;j<n;j++){const q=p(j/n),e=p((j+.7)/n),w=.155*sqrt(max(0,sin(PI*min(1,j/n+.06)))),g=[.115,.225,.06].map(v=>v*(.85+.35*r()));for(const o of [-1,1])k.tri(q,[q[0]-s*w*o+(e[0]-q[0])*2,q[1]+w*.38,q[2]+c*w*o+(e[2]-q[2])*2],e,g)}
  }
  return k.done()
}

// 一般的な断面の凸な柱。端をわずかに斜めに落とし、継ぎ目が見えるようにする。
function block(k,u0,u1,color){
  const w=[[-.30,0],[-.30,.09],[-.165,.36],[-.09,.90],[.09,.90],[.165,.36],[.30,.09],[.30,0]],n=w.length,V=-6.08,P=[],F=[]
  for(const [u,s]of [[u0,1],[u1,-1]])for(const [a,y]of w){const [x,z]=at(u+s*.025*(y/.9),V+a);P.push([x,y,z])}
  const C=[0,1,2].map(j=>P.reduce((q,p)=>q+p[j],0)/P.length)
  const add=(a,b,c)=>{const [p,q,r]=[P[a],P[b],P[c]],u=q.map((v,i)=>v-p[i]),v=r.map((o,i)=>o-p[i]),N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];F.push(...(N[0]*(p[0]-C[0])+N[1]*(p[1]-C[1])+N[2]*(p[2]-C[2])>0?[a,b,c]:[a,c,b]))}
  for(let i=0;i<n-1;i++){add(i,i+1,n+i);add(i+1,n+i+1,n+i)}
  for(const o of [0,n]){add(o,o+1,o+6);add(o,o+6,o+7);add(o+1,o+2,o+5);add(o+1,o+5,o+6);add(o+2,o+3,o+4);add(o+2,o+4,o+5)}
  const Q=[],G=[];F.forEach((i,j)=>{Q.push(P[i]);G.push(j)});k.surface(Q,G,color)
}
function cloth(k,u0,u1,v,y0,y1,fold,color){
  const n=Math.ceil((u1-u0)/.09),P=[],F=[]
  for(let i=0;i<=n;i++)for(const y of [y0,y1]){const u=u0+(u1-u0)*i/n,[x,z]=at(u,v+fold*sin(i*1.9)*(y===y0?1:.6));P.push([x,y+(y===y0?.02*sin(i*.7):0),z])}
  for(let i=0;i<n;i++){const a=i*2;F.push(a,a+2,a+1,a+1,a+2,a+3)}
  k.surface([...P,...P.map(p=>[p[0],p[1],p[2]+.004])],[...F,...F.map((_,i)=>F[i-i%3+[0,2,1][i%3]]+P.length)],color)
}
export const saunaShore={build(scene,light,ground){
  const X=-846,Z=-398,k=workbench(scene,light,'太陽のつぼみの海側の防護柵と植え込み',X,Z,28,ground)
  const steel=0xa3a7aa,pole=0x8b9093,concrete=0xbdbbb5
  const quad=(u0,u1,v0,v1,y0,y1,c,kind)=>k.slab([at(u0,v0),at(u0,v1),at(u1,v1),at(u1,v0)],y0,y1,c,kind)
  // 砕石と、植え床の土。
  quad(-108.7,-61.8,-7.18,-6.40,-.02,.014,0x7d8385,'石')
  quad(-108.6,-77.2,-5.78,-4.98,-.02,.10,0x4b3d2f,'石');quad(-92.0,-77.2,-4.98,-4.0,-.02,.10,0x4b3d2f,'石');quad(-108.6,-106.5,-4.98,1.8,-.02,.10,0x4b3d2f,'石')
  // 防護柵。約2.05m間隔。-91.5〜-88.7 は布と制御箱のすき間。
  for(let i=0;i<13;i++)block(k,-88.70+i*2.05+.035,-88.70+(i+1)*2.05-.035,i%3?concrete:0xc5c3bd)
  for(let i=0;i<8;i++)block(k,-91.50-(i+1)*2.05+.035,-91.50-i*2.05-.035,i%3===1?0xc5c3bd:concrete)
  cloth(k,-91.5,-88.7,-6.02,.16,.86,.03,0xe4e6e8);cloth(k,-108.6,-107.2,-5.80,.10,2.80,.09,0xb9bdc0)
  // 高い手すり。
  for(let u=-79.1;u>-108.7;u-=2.15)k.strip(at(u-.025,-5.72),at(u+.025,-5.72),0,2.82,.05,steel,'鋼板')
  k.strip(at(-108.6,-5.72),at(-77.2,-5.72),2.80,2.86,.06,steel,'鋼板')
  // 音響の箱と柱。
  for(const u of [-87.9,-99.1]){const [x,z]=at(u,-5.5);k.pipe([x,0,z],[x,3.25,z],.028,pole,'普通',8);k.strip(at(u-.29,-5.5),at(u+.29,-5.5),3.12,3.62,.30,0x9da1a3);k.strip(at(u-.25,-5.665),at(u+.25,-5.665),3.16,3.58,.012,0x7d8184)}
  // 制御箱。台、扉の合わせ目、ひさし。
  k.strip(at(-90.78,-6.72),at(-89.58,-6.72),-.02,.07,.62,concrete);k.strip(at(-90.68,-6.72),at(-89.68,-6.72),.07,.84,.48,0xc6cacd);k.strip(at(-90.71,-6.72),at(-89.65,-6.72),.84,.87,.54,0xd3d6d8)
  k.strip(at(-90.185,-6.965),at(-90.175,-6.965),.10,.82,.008,0x7d8388);k.strip(at(-90.10,-6.97),at(-90.07,-6.97),.42,.54,.02,0x6b7074)
  k.collide(at(-108.7,-6.0),at(-62,-6.0),.75)
  const made=k.end()
  for(const m of made.group.children)if(m.name==='普通')m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;','base*=.95+tile*.10;').replace('base=weathered(base,n,P,dist,sampleGrit);','base*=1.;')
  const material=leafSkin(light)
  const r=seeded(7411),low=[]
  for(let u=-108.1;u<-77.6;u+=.52+r()*.16)low.push([u,u<-92.6&&u>-99.4?-5.32:-4.98+(r()-.5)*.2])
  for(let u=-92.2;u<-77.6;u+=.60+r()*.22)low.push([u,-4.42+(r()-.5)*.2])
  for(let v=-4.5;v<1.6;v+=.55)for(const u of [-107.9,-107.1])low.push([u+(r()-.5)*.3,v+(r()-.5)*.3])
  const q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),z=new T.Vector3(),M=new T.Matrix4(),tone=new T.Color()
  const plant=(name,geometry,list,size)=>{
    const m=new T.InstancedMesh(geometry,material,list.length)
    list.forEach(([u,v],i)=>{const [x,y]=at(u,v),s=size*(.86+.30*r()),b=.86+.24*r();m.setMatrixAt(i,M.compose(p.set(x-X,.08,y-Z),q.setFromAxisAngle(up,r()*6.28),z.set(s,s*(.92+.22*r()),s)));m.setColorAt(i,tone.setRGB(b,b,b))})
    m.name=name;m.computeBoundingSphere();made.group.add(m)
  }
  plant('シュロの若木',clump(),low,1.18)
  plant('シュロの木',trunkPalm(),[[-92.4,-4.6],[-107.8,-4.3],[-79.2,-4.5]],1)
  plant('ソテツ',cycad(),[[-91.4,-4.75],[-80.6,-4.75]],1.1)
  return made
}}
// 花びらの塔の台（27-5）と縁（27-2）に貼られていた、ぼやけた写真をやめる。台は床と同じ白い膜、縁は地面に近い灰色の床板。
export const saunaRims=`
    #ifdef FACADES
    if(mapped&&venueGroup==27&&P.x< -834.5&&P.z> -411.&&P.z< -384.&&P.y<1.62){
      float budFar=distance(P.xz,vec2(-851.361,-390.103)),budNear=distance(P.xz,vec2(-840.7,-405.722));
      if(budFar<5.2){
        float turn=atan(P.z+390.103,P.x+851.361)*9.0,fold=abs(fract(turn*.35)-.5);
        base=vec3(.845,.848,.85)*(.97+.03*noise2(P.xz*1.7+P.y));
        base*=1.-.16*(1.-smoothstep(.004,.004+fwidth(turn*.35)*1.5,fold));
      }else if(budNear<5.&&P.y<.45)base=vec3(.50,.51,.52)*(.96+.06*noise2(P.xz*9.));
    }
    #endif
`
