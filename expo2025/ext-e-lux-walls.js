// ルクセンブルク館（区画11）の、ぼやけた写真のままだった立つ壁。正面の8面（lux-frame.js「C02 外壁」）と同じ割り付けを、残りの全部の壁へ広げる。
// 根拠: 協会の360度実写 RL-in17、RL-in18（リングの下）。膜の板は1段約0.91mで、上の段が下の段へかぶさり、段の境に黒い見切りと留め具が並ぶ。
// 赤と青の細い帯が1.79mごとに入り、段ごとに半分ずれる。1つおきに、赤と青の間へ白い細い帯が入る。
// 箱形の棟の屋根は緑がかった灰色だった。2025年の空中写真（昼）とリング上の実写（夕方）の両方で青みの灰色なので直す。溝の間隔は元の形のまま。
// 膜の下に隠れる奥の棟（11-3など）は、空中写真で読めないので触らない。
import * as T from './lib/three.module.min.js'
const AX=[.86015,.51004],AZ=[.51004,-.86015],ORG=[192.891,-201.804],BASE=.135,STEP=.913
// 店の開口（lux-retail.js）と館の出入口（lux-visit.js）が、近づくと外す面。元の面を残し、外れている間はこちらも消す。
const DOORS=new Set([5883,5884,5967,5971,5988,5989,6014,6015,6034,6035,6058,6059,5930,5931,6048,6049,6044,6045,6005,6006,5954,5955])
const pattern=`
  {
    // col.x 段の高さ、col.y 段の数、col.z 壁の左端からの長さ+1。0なら黒い見切り。
    float du=fwidth(col.z)*.75,dv=fwidth(P.y)*.75,at=col.z-1.;
    vec3 sheet=vec3(.440,.432,.448),edge=vec3(.030,.032,.036);
    if(col.y<.5){
      // 屋根。col.x は溝を横切る長さ。
      float w=abs(fract(col.x/.63)-.5)*.63,ridge=1.-smoothstep(.028,.034+fwidth(col.x),w);
      base=vec3(.297,.309,.326)*(1.-.4*ridge*min(1.,.06/max(fwidth(col.x),.001)));
    }
    else if(col.z<.5)base=edge;
    else{
      float rows=floor(col.y+.5),r=(P.y-${BASE.toFixed(3)})/col.x,row=clamp(floor(r),0.,rows-1.),v=(r-row)*col.x;
      float odd=mod(floor(rows-1.-row+.5),2.),q=at-(odd>.5?.19:1.092),k=floor(q/1.79),w=q-k*1.79;
      float tone=fract(sin(k*12.99+row*78.23+rows*3.1)*43758.5);
      base=sheet*(.93+.14*tone);
      // 上の段の下端が落とす陰と、板の重なりの継ぎ目。
      base*=1.-.45*smoothstep(col.x-.20-dv,col.x-.04,v);
      float seam=1.-smoothstep(.004,.006+du,abs(w));base*=1.-.55*seam*min(1.,.012/max(du,.001));
      #define LUX_BAND(c,h) (smoothstep(c-h-du,c-h+du*.2,w)*(1.-smoothstep(c+h-du*.2,c+h+du,w))*min(1.,2.*h/max(du,.001)))
      float inside=smoothstep(.03,.05,v)*(1.-smoothstep(col.x-.05,col.x-.03,v));
      if(k>-1.||w>1.2){
        base=mix(base,vec3(.50,.075,.105),LUX_BAND(.20,.026)*inside);
        base=mix(base,vec3(.115,.30,.56),LUX_BAND(.57,.020)*inside);
        if(mod(k,2.)<.5)base=mix(base,vec3(.55,.54,.50),LUX_BAND(.385,.011)*inside);
      }
      if(r<0.)base=edge*2.;
      base=mix(base,edge,step(col.x-.043,v));
    }
  }
`
export function luxWalls(meshes,light,scene){
 // 正面の8面は会期映像1点から決めた緑みの黒だった。夕方の360度実写2地点の日陰では中立な濃い灰色なので、間へ寄せる。
 const front=meshes.find(m=>m.name==='C02 外壁')?.material,black='vec3(.096,.131,.142)'
 if(front){if(front.fragmentShader.includes(black))front.fragmentShader=front.fragmentShader.replace(black,'vec3(.205,.209,.223)');else console.error('E12 正面の色の行が見つからない')}
 const planes=new Map(),roofs=[];let host=null,cut=0
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==11||!m.material.uniforms?.mapped?.value)continue
  const near=m.userData.label==='3-11-0';if(near)host=I
  let own=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>{const x=p.getX(I[i+k])-ORG[0],z=p.getZ(I[i+k])-ORG[1];return [x*AX[0]+z*AX[1],p.getY(I[i+k]),x*AZ[0]+z*AZ[1]]})
   if(t.some(q=>q[0]<-3.4||q[0]>23||q[2]<-38.8||q[2]>12.1||q[1]>7.5))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   // この座標は左右が反転しているので、外積の向きを逆に取る。
   const x=-(e[1]*f[2]-e[2]*f[1]),y=e[2]*f[0]-e[0]*f[2],z=-(e[0]*f[1]-e[1]*f[0]),h=Math.hypot(x,y,z)
   if(h<1e-6)continue
   if(y<-.999*h&&h>.8&&t[0][1]>2.7&&t.every(q=>q[2]>-.3)){roofs.push(t);I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true;continue}
   const ax=Math.abs(x)>Math.abs(z)?0:2,s=Math.sign(ax?z:x);if(Math.abs(ax?z:x)<.9996*h)continue
   const at=(t[0][ax]+t[1][ax]+t[2][ax])/3
   const key=[...planes.keys()].find(q=>q[0]===ax&&q[1]===s&&Math.abs(q[2]-at)<.02)||[ax,s,at]
   if(!planes.has(key))planes.set(key,[])
   const door=near&&DOORS.has(i/3)
   planes.get(key).push({t,door:door?i:-1,g,i});own++
  }
  cut+=own
 }
 if(cut<100){console.error('E12 ルクセンブルク館の壁が見つからない '+cut);return}
 const P=[],C=[],U=[],J=[],guard=[]
 for(const [[ax,s,at],list]of planes){
  // 外から見て左→右の長さ。
  const along=q=>ax?-s*q[0]:s*q[2],place=(u,y,d)=>{
   const a=ax?-s*u:at+s*d,b=ax?at+s*d:s*u
   return [ORG[0]+a*AX[0]+b*AZ[0],y,ORG[1]+a*AX[1]+b*AZ[1]]
  }
  // 同じ平面でも離れた壁は別に割り付ける。
  const parts=[]
  for(const o of list){
   const u=o.t.map(along);o.l=Math.min(...u);o.r=Math.max(...u);o.top=Math.max(...o.t.map(q=>q[1]))
   const join=parts.filter(w=>w.some(v=>v.l<o.r+.01&&v.r>o.l-.01)),one=[o,...join.flat()]
   for(const w of join)parts.splice(parts.indexOf(w),1)
   parts.push(one)
  }
  for(const w of parts){
   const left=Math.min(...w.map(o=>o.l)),top=Math.max(...w.map(o=>o.top)),n=Math.max(1,Math.round((top-BASE)/STEP)),step=(top-BASE)/n
   // 館名の字や金物のような小さな面は、元のまま残す。
   if(Math.max(...w.map(o=>o.r))-left<.9||top-Math.min(...w.flatMap(o=>o.t.map(q=>q[1])))<.9)continue
   for(const o of w){
    if(o.door<0){const I=o.g.index.array;I[o.i+1]=I[o.i+2]=I[o.i];o.g.index.needsUpdate=true}
    const b=P.length/3
    for(const q of o.t){P.push(...place(along(q),q[1],o.door>=0?.008:0));C.push(step,n,along(q)-left+1);U.push(0,0)}
    J.push(b,b+1,b+2);if(o.door>=0)guard.push([J.length-3,o.door])
   }
   if(scene||top<1)continue
   // 段の境の黒い見切り。壁のある所だけに、開口をまたがずに付ける。
   for(let row=0;row<n;row++){
    const y=BASE+(row+1)*step-.03,runs=[]
    for(const o of w){
     if(o.door>=0)continue
     const c=[]
     for(const [i,j]of [[0,1],[1,2],[2,0]]){const a=o.t[i],b=o.t[j];if((a[1]-y)*(b[1]-y)<0)c.push(along(a)+(along(b)-along(a))*(y-a[1])/(b[1]-a[1]))}
     if(c.length===2)runs.push([Math.min(...c),Math.max(...c)])
    }
    runs.sort((a,b)=>a[0]-b[0]);const join=[]
    for(const r of runs){const z=join.at(-1);if(z&&r[0]<z[1]+.02)z[1]=Math.max(z[1],r[1]);else join.push([...r])}
    const bar=(l,r,b,t,d)=>{
     const f=[[l,b,d],[r,b,d],[r,t,d],[l,t,d],[l,b,0],[r,b,0],[r,t,0],[l,t,0]],o=P.length/3
     for(const q of [[0,1,2,3],[4,5,1,0],[3,2,6,7],[4,0,3,7],[1,5,6,2]]){const z=P.length/3;for(const k of q){P.push(...place(...f[k]));C.push(1,1,0);U.push(0,0)}J.push(z,z+1,z+2,z,z+2,z+3)}
     return o
    }
    for(const [l,r]of join){
     if(r-l<.1)continue
     bar(l,r,y-.013,y+.036,.045)
     for(let u=Math.ceil((l-left-.2)/.895)*.895+.2+left;u<r-.05;u+=.895)if(u>l+.05)bar(u-.036,u+.036,y-.036,y+.048,.064)
    }
   }
  }
 }
 for(const t of roofs){
  const b=P.length/3
  for(const q of t){P.push(ORG[0]+q[0]*AX[0]+q[2]*AZ[0],q[1],ORG[1]+q[0]*AX[1]+q[2]*AZ[1]);C.push(q[0]+20,0,1);U.push(0,0)}
  J.push(b,b+1,b+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true),row='  float lambert=sat(dot(n,sun));'
 if(mat.fragmentShader.split(row).length!==2)console.error('E12 壁の色の行が見つからない')
 mat.fragmentShader=mat.fragmentShader.replace(row,()=>pattern+row)
 mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='ルクセンブルク館 膜の壁';m.userData.group=11
 if(host&&guard.length){
  const J2=g.index.array,keep=guard.map(([j])=>J2[j+1])
  m.onBeforeRender=()=>{
   let change=false
   guard.forEach(([j,i],k)=>{const v=host[i]===host[i+1]?J2[j]:keep[k];if(J2[j+1]!==v){J2[j+1]=v;change=true}})
   if(change)g.index.needsUpdate=true
  }
 }
 meshes.push(m);if(scene)scene.add(m)
}
