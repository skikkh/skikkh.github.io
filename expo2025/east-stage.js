import {ledPar,sx300,cabinetFinish} from './stage-rig.js'
import {buildVenueNormals} from './normal-fast.js'
// 東内の客席・広場。地面の上面を歩行判定にも使う。
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'

const X=271.011,Z=-61.287,top=.26,angle=26.55*Math.PI/180,cs=Math.cos(angle),sn=Math.sin(angle)
const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2
const corners=[[252,-76],[301,-76],[301,-10],[252,-10]]
const local=(u,h,v)=>V(X+cs*u-sn*v,top+h,Z+sn*u+cs*v)
const stale=[[267.395,-26.574],[266.398,-26.168],[267.302,-25.474],[268.106,-24.879],
  [269.719,-22.689],[271.023,-22.097],[277.93,-27.53],[277.75,-24.4]]
export function eastPlayTree(x,z){
  return x>266&&x<279&&z> -28&&z< -22&&stale.some(([u,v])=>(x-u)**2+(z-v)**2<.0064)
}
export function eastOpening(shape){
  shape.holes.push(new T.Path(corners.map(([x,z])=>new T.Vector2(x,-z))))
}
function clearOld(ring){
  for(const m of ring){
    if(m.userData.group!==205)continue
    const g=m.geometry,p=g.attributes.position,ids=g.index.array,keep=[]
    const inside=i=>(p.getX(i)-X)**2+(p.getZ(i)-Z)**2<100
    for(let j=0;j<ids.length;j+=3)
      if(!inside(ids[j])||!inside(ids[j+1])||!inside(ids[j+2]))keep.push(ids[j],ids[j+1],ids[j+2])
    if(keep.length!==ids.length)g.setIndex(new T.BufferAttribute(new ids.constructor(keep),1))
  }
}
function surface(scene,light,raw){
  const cells=new Array(49*66),view=new DataView(raw)
  // 200-2/3、06OC95894C。弾性舗装の東端と隣の通路の共用頂点、隣接三角形に同じ調整。
  // Xは295mからのmm、Zはmm、最後の値はXの移動mm。遊具と円の頂点は固定。
  const rim=new Map()
  for(const [x,z,dx]of [[1060,-26207,271],[1500,-25881,265],[1700,-25733,262],[1955,-25500,249],[2266,-25215,228],[2718,-24633,100],[2993,-24000,65],[3000,-23984,65],[3011,-23959,65],[3100,-23167,190],[3005,-22500,251],[3000,-22467,251],[2968,-22243,258],[2700,-21244,276],[2629,-21000,275],[2407,-20239,255],[2244,-19500,250],[2200,-19300,250],[2155,-18480,247],[2190,-18000,242],[2208,-17763,237],[2256,-17114,175],[2200,-16500,176],[1964,-15903,230],[1577,-15372,239],[1500,-15308,238],[1128,-15000,233],[1093,-14972,233],[2264,-20718,269],[2480,-21000,280],[2633,-21200,280],[2780,-23565,125],[2839,-21964,280],[2868,-22500,250],[2885,-22830,225],[3000,-21000,280],[3000,-22500,250],[3000,-24000,61]])rim.set(x*65536+z,dx*.001)
  // 南の裾は別方向の実測。旧XとZに対応するZと高さの変化量、単位はmm。
  const toe=new Map()
  for(const [x,z,dz,dy]of [[0,-14802,350,10],[42,-14790,360,11],[567,-14767,360,12],[1093,-14972,53,9],[1128,-15000,52,9],[0,-15000,0,10],[1500,-15000,0,8]])toe.set(x*65536+z,[dz*.001,dy*.001])
  let pos=0
  const read=()=>{const n=view.getUint32(pos,true);pos+=4;return n}
  const index=(x,z)=>Math.min(Math.floor(x-252),48)+49*Math.min(Math.floor(z+76),65)
  const names=['光の広場・舗装勾配','光の広場・弾性舗装と芝地','東内・円形木床と掘り込み客席','東内・蹴上げと段鼻']
  for(let j=0;j<4;j++){
    const count=read(),n=read(),xyz=new Float32Array(3*count),color=new Uint8Array(3*count)
    for(let i=0;i<count;i++){
      for(let d=0;d<3;d++){xyz[3*i+d]=view.getFloat32(pos,true);pos+=4}
      if(j<2&&xyz[3*i]>294.99&&xyz[3*i]<298.2&&xyz[3*i+2]<-14.74&&xyz[3*i+2]>-26.3){
        const key=Math.round((xyz[3*i]-295)*1000)*65536+Math.round(xyz[3*i+2]*1000)
        if(rim.has(key))xyz[3*i]+=rim.get(key)
        const t=toe.get(key)
        if(t){xyz[3*i+2]+=t[0];xyz[3*i+1]+=t[1]}
      }
      const c=read()
      color[3*i]=c>>16;color[3*i+1]=c>>8;color[3*i+2]=c
    }
    // 光の広場の遊具下。実写198～200。客席の芝、遊具、木床の色は維持。
    if(j===1){
      const chips={0xc6c852:0x829498,0x68a040:0x528769,0xb9325e:0x803e72,0x479cbf:0x117be4,0x285687:0x0c4796,0xded795:0xa8aeac}
      for(let i=0;i<count;i++){
        const q=i*3,tone=chips[color[q]*65536+color[q+1]*256+color[q+2]]
        // 200-2手前の赤紫の丸の下は独立した緑。東側の弾性面、他の赤と黄には触れない。
        if(tone===0x117be4&&xyz[q]<280.89&&xyz[q+2]<-24.92){
          color[q]=82;color[q+1]=135;color[q+2]=105
        }else if(tone){color[q]=tone>>16;color[q+1]=tone>>8;color[q+2]=tone}
      }
    }
    const ids=new Uint16Array(raw,pos,n)
    pos+=2*n
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(xyz,3))
    if(j)g.setAttribute('color',new T.BufferAttribute(color,3,true))
    g.setIndex(new T.BufferAttribute(ids,1))
    // 光の広場の勾配面も、共有先の「夢洲の地面」と同じ頂点属性で描く。
    // 同じ舗装を法線の有無だけで2本リンクすることを防ぐ。盛土用の法線は従来どおり別管理。
    buildVenueNormals(g)
    const material=j?light.material(9,null,[1,1,1],true):light.material(1)
    if(j===1){
      const start='vec3 base=tint*col;'
      material.fragmentShader=material.fragmentShader.replace(start,start+`
        if(P.z> -33.){
          vec2 local=P.xz-vec2(277.5865,-19.968);
          float aa=clamp(.55*length(fwidth(P.xz)),.001,.08);
          // 200-2と06OC95894C。既存の青い三角形内で濃淡を区切る。西端の狭い縁と丸い張り出し。
          if(P.x>280.89&&P.x<285.54&&P.z< -22.68&&col.b-col.g>.235&&col.r<.095){
            float u=P.x-282.,v=-P.z-23.5;
            float bend=max(v-3.5,0.);
            float rim=u+.5162-.1582*v-.1001*v*v-.5563*bend*bend;
            float cap=.974*(length((vec2(u,v)-vec2(1.1808,2.8349))/vec2(1.1121,1.1775))-1.);
            float cut=max(-v,min(rim,cap));
            base=mix(vec3(12.,71.,150.),vec3(17.,123.,228.),smoothstep(-aa,aa,cut))/255.;
          }
          // 200-3と06OC95894C。ピンクの丸、淡色の円弧と小円。既設の同一面に刻む。
          float r=length(local);
          if(abs(r-3.047)<.53){
            // 200-3/4の境で長い弧が短い弧に変わる。撮影者の足元はつながない。
            float a=atan(local.y,local.x);
            a+=a<-.87?6.283185:0.;
            float offset=abs(r-3.047);
            vec4 arcs=abs(vec4(a)-vec4(-.544,1.994,2.51,3.178))-vec4(.115,.113,.118,.276);
            float gap=min(min(arcs.x,arcs.y),min(arcs.z,arcs.w));
            gap=min(gap,abs(a-3.823)-.065);
            float band=length(vec2(offset,max(.0,gap)*3.047))-.143;
            float dots=min(min(length(local-vec2(2.958,.493)),length(local-vec2(2.804,1.218))),
              min(length(local-vec2(2.479,1.700)),min(length(local-vec2(2.081,2.257)),length(local-vec2(1.637,2.688)))))-.143;
            base=mix(base,vec3(.518,.562,.781),1.-smoothstep(-aa,aa,min(band,dots)));
            float d=length(local-vec2(2.885,-.464))-.283;
            base=mix(base,vec3(.504,.234,.447),1.-smoothstep(-aa,aa,d));
          }
          float grainMix=(texture2D(grain,P.xz*2.78).r-.5)*.638;
          base*=1.+grainMix*(1.-smoothstep(.002,.025,aa));
        }
      `)
    }
    if(j===2||j===3){
      const start='vec3 base=tint*col;'
      const finish='if(any(isnan(result))'
      material.fragmentShader=material.fragmentShader.replace(start,start+`
        vec2 woodUV=mat2(${cs},${-sn},${sn},${cs})*(P.xz-vec2(${X},${Z}));
        vec2 grainUV=vec2(woodUV.x*.84,woodUV.y*.16+P.y*.25);
        float fiber=dot(texture2D(wood,grainUV).rgb,vec3(.25,.55,.20));
        base*=${j===2?'(.615+.29*fiber)':'(.91+.09*fiber)'};
      `).replace(finish,`
        vec2 stair=woodUV-vec2(.9,2.70);
        float stepsGlow=exp(-4.9*abs(stair.x-stair.y*.257))*smoothstep(-.6,.13,stair.y)*(1.-smoothstep(2.22,2.65,stair.y));
        result+=base*power*(vec3(.084,.071,.05)+vec3(.48,.242,.067)*stepsGlow);
      `+finish)
    }
    const m=new T.Mesh(g,material)
    m.name=names[j];scene.add(m)
    if(j===3)continue
    for(let i=0;i<n;i+=3){
      const a=3*ids[i],b=3*ids[i+1],c=3*ids[i+2]
      const x=xyz[a],y=xyz[a+1],z=xyz[a+2]
      const u=xyz[b]-x,v=xyz[b+2]-z,s=xyz[c]-x,t=xyz[c+2]-z,det=u*t-v*s
      if(Math.abs(det)<1e-10)continue
      const f=[x,y,z,t/det,-s/det,-v/det,u/det,xyz[b+1]-y,xyz[c+1]-y]
      for(let h=Math.floor(z+Math.min(0,v,t));h<=z+Math.max(0,v,t);h++)
        for(let w=Math.floor(x+Math.min(0,u,s));w<=x+Math.max(0,u,s);w++)
          (cells[index(w,h)]??=[]).push(f)
    }
  }
  function level(x,z){
    if(x<252||x>301||z< -76||z> -10)return
    const cell=cells[index(x,z)]
    if(!cell)return
    for(let i=cell.length-1;i>=0;i--){
      const f=cell[i],a=x-f[0],b=z-f[2],u=f[3]*a+f[4]*b,v=f[5]*a+f[6]*b
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return f[1]+u*f[7]+v*f[8]
    }
  }
  return level
}

// 断面が異なる部品を一つの描画にまとめる。
function parts(){
  const xyz=[],rgb=[],ids=[],tags=[]
  function point(p,c,du=0,v=0){
    rgb.push(c>>16&255,c>>8&255,c&255);tags.push((c>>>24)+du,v)
    return xyz.push(p.x,p.y,p.z)/3-1
  }
  function quad(a,b,c,d,col){
    const i=point(a,col)
    point(b,col);point(c,col);point(d,col)
    ids.push(i,i+1,i+2,i,i+2,i+3)
  }
  function tube(a,b,r,col,k=8,r2=r){
    const w=b.clone().sub(a).normalize()
    const u=V(0,Math.abs(w.y)<.93?1:0,Math.abs(w.y)<.93?0:1).cross(w).normalize()
    const v=w.clone().cross(u)
    const j=xyz.length/3
    for(let i=0;i<k;i++){
      const d=u.clone().multiplyScalar(Math.cos(tau*i/k)).addScaledVector(v,Math.sin(tau*i/k))
      point(a.clone().addScaledVector(d,r),col);point(b.clone().addScaledVector(d,r2),col)
      const p=j+2*i,q=j+2*((i+1)%k)
      ids.push(p,q,q+1,p,q+1,p+1)
      if(i>0&&i<k-1)ids.push(j,q,p,j+1,p+1,q+1)
    }
  }
  function pipe(points,r,col,up,loop=false,sides=10){
    const start=xyz.length/3,n=points.length
    for(let i=0;i<n;i++){
      const one=points[loop?(i+1)%n:Math.min(n-1,i+1)]
      const prev=points[loop?(i+n-1)%n:Math.max(0,i-1)]
      const a=one.clone().sub(prev).normalize(),b=up.clone().cross(a).normalize(),c=a.clone().cross(b)
      for(let k=0;k<sides;k++){
        point(points[i].clone().addScaledVector(b,r*Math.cos(tau*k/sides)).addScaledVector(c,r*Math.sin(tau*k/sides)),col)
        if(i===n-1&&!loop)continue
        const j=start+i*sides,u=start+(i+1)%n*sides,t=(k+1)%sides
        ids.push(j+k,j+t,u+k,j+t,u+t,u+k)
      }
    }
  }
  function box(p,w,h,d,col,yaw=0){
    const va=V(Math.cos(yaw),0,Math.sin(yaw)).multiplyScalar(w*.5)
    const vb=V(-Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(d*.5)
    const q=(a,b,t)=>p.clone().addScaledVector(va,a).addScaledVector(vb,b).add(V(0,h*t,0))
    const layer=y=>[q(-1,-1,y),q(1,-1,y),q(1,1,y),q(-1,1,y)]
    const lo=layer(-.5),hi=layer(.5)
    quad(...lo,col);quad(...hi.slice().reverse(),col)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],hi[i],hi[j],lo[j],col)}
  }
  function mesh(group,material,name){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    geo.setAttribute('uv',new T.Float32BufferAttribute(tags,2))
    geo.setIndex(ids);buildVenueNormals(geo)
    const m=new T.Mesh(geo,material)
    m.name=name;group.add(m)
    return m
  }
  return {quad,tube,box,mesh,point,ids,pipe}
}


function stage(scene,light,level,blocks,mobile){
  const base=parts(),near=parts()
  const white=0xebeae6,metal=0xb5b4ae,slate=0x29282b
  const bar=(a,b,r=.027,c=white,s=8)=>base.tube(local(...a),local(...b),r,c,s)
  const wire=(a,b,r=.011,c=metal)=>near.tube(local(...a),local(...b),r,c,5)
  const box=(x,h,z,w,d,t,c)=>base.box(local(x,h,z),w,d,t,c,angle)
  // 防風メッシュ。平行な割付を曲面に落として中央で縫い合わせる。
  const N=mobile?72:112,rings=mobile?19:27,basin=parts()
  const height=(u,v)=>{
    const q=u*u+v*v
    return 4.546+q*(.10572-.00009145*q)-.002*u-.0052*v-.00071*(u*u-v*v)+.00069*u*v
  }
  const bowl=(u,v,h=0)=>local(u,height(u,v)+h,v)
  const ring=(r,y)=>Array.from({length:N},(_,i)=>local(r*Math.sin(tau*i/N),y,r*Math.cos(tau*i/N)))
  basin.point(bowl(0,0),0xf0eeea)
  for(let j=1;j<=rings;j++)for(let i=0;i<N;i++){
    const r=j*5.055/rings,t=tau*i/N,u=r*Math.sin(t),v=r*Math.cos(t)
    const a=basin.point(j===rings?local(u,7.346,v):bowl(u,v),0xf0eeea),b=i+1===N?a-N+1:a+1
    if(j===1)basin.ids.push(0,a,b)
    else basin.ids.push(a-N,a,b,a-N,b,b-N)
  }
  const sky=light.material(9,null,[1,1,1],true)
  // 真下からはわずかに上端が透け、浅い入射角では濃くなる。地表や背景を網の上に重ねない。
  sky.transparent=true;sky.depthWrite=false;sky.forceSinglePass=true
  sky.fragmentShader=sky.fragmentShader.replace('if(any(isnan(result))',`
    vec2 stageUV=mat2(${cs},${-sn},${sn},${cs})*(P.xz-vec2(${X},${Z}));
    float facingMesh=clamp(abs(dot(n,view)),.0,1.);
    vec2 grid=stageUV*vec2(162.,143.);
    vec2 fibres=cos(grid*6.283185)*(1.-smoothstep(vec2(.16),vec2(.67),fwidth(grid)));
    float woven=1.-.028*(fibres.x+fibres.y);
    float radius=length(stageUV);
    float topEdge=smoothstep(4.51,5.13,radius);
    vec2 toward=stageUV*vec2(.29,.235)+vec2(.05,.26);
    float soft=exp(-dot(toward,toward));
    vec3 dayMesh=result*.54+vec3(.336,.302,.249)*(.72+.28*abs(n.y))*(1.-.74*after);
    vec3 moonMesh=vec3(.873,.825,.668)*(.70+.64*soft-.21*topEdge)+result*.08;
    float through=clamp(.752+.209*(1.-facingMesh)+.051*power+.085*topEdge,.73,.983);
    result=mix(dayMesh,moonMesh,power)*woven;
    if(any(isnan(result))`).replace('haze(result,P),0.,16.),1.);','haze(result,P),0.,16.),through);')
  basin.mesh(scene,sky,'東内・雲の器の防風メッシュ')
  const up=V(0,1,0)
  base.pipe(ring(5.10,7.398),.100,0x1e7e6de,up,true,14)
  near.pipe(ring(5.095,7.295),.017,0x5aeaaa1,up,true,7)
  near.pipe(ring(5.012,7.362),.016,0x5c7c5bc,up,true,6)
  for(let j=0;j<112;j++){
    const a=tau*j/112,x=Math.sin(a),z=Math.cos(a)
    wire([5.005*x,7.353,5.005*z],[5.092*x,7.294,5.092*z],.007,0xb5b1a8)
  }
  for(let i=-4;i<=4;i++){
    const v=i*1.044,limit=Math.sqrt(5.055**2-v*v),line=[]
    for(let j=0;j<=32;j++){
      const u=(j/16-1)*limit
      line.push(j===0||j===32?local(u,7.346,v):bowl(u,v,-.009))
    }
    near.pipe(line,.012,0x585807c,V(-sn,0,cs),false,5)
  }
  const spine=Array.from({length:41},(_,i)=>i&&i<40?bowl(0,(i-20)*.25275,-.011):local(0,7.346,(i-20)*.25275))
  near.pipe(spine,.009,0x5b6b4ac,V(cs,0,sn),false,5)
  // 張力材の弛みを付けた下弦と四隅の受け。
  for(const s of [-1,1]){
    for(const rear of [false,true]){
      const q=[]
      for(let k=0;k<=22;k++){
        const f=k/22,u=3.847*(f*2-1),v=3.847*s
        q.push(local(rear?v:u,5.544-1.21*f*(1-f),rear?u:v))
      }
      near.pipe(q,.007,0xaaa9a2,up,false,4)
    }
  }
  const ground=(u,v)=>{
    const p=local(u,0,v)
    return (level(p.x,p.z)??0)-top
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=a*4.055,z=b*4.055,y=ground(x,z)
    bar([x,y,z],[a*3.74,8.5,b*3.74],.087,white,14)
    bar([x,y,z],[x,y+.043,z],.134,metal,14)
    const post=(y)=>4.055-(4.055-3.74)*(y-ground(x,z))/(8.50-ground(x,z))
    const attach=post(7.4),anchor=post(5.544)
    bar([a*attach,7.398,b*attach],[a*3.58,7.398,b*3.58],.059)
    wire([a*post(7.22),7.22,b*post(7.22)],[a*3.63,7.375,b*3.63],.023,white)
    wire([a*anchor,5.51,b*anchor],[a*anchor,5.58,b*anchor],.096,0xbcbab2)
    wire([a*post(6.51),6.51,b*post(6.51)],[a*post(6.64),6.64,b*post(6.64)],.094,0xd6d4ce)
    wire([a*post(6.579),6.579,b*post(6.579)],[a*3.887,6.48,b*3.887],.026,metal)
    blocks.push([x,z,.325])
    for(const k of [0,1]){
      const u=k?7.25*a:4.055*a,v=k?4.055*b:7.25*b
      const end=[u,ground(u,v),v],upper=[a*3.81,6.56,b*3.81]
      bar(upper,end,.015,0xcbcac4,5)
      const q=upper.map((d,j)=>.9*end[j]+.1*d)
      wire(q,end,.024,0xc3bfb4)
      blocks.push([(u+upper[0]*.135)/1.135,(v+upper[2]*.135)/1.135,.395])
    }
  }
  // 4m付近の波板とその下の白い横桟、バトン。下向きの黒い器具は非点灯時。
  const front=-.76,back=-6.69,w=3.59
  const panel=(x,h,z)=>local(x,h,z)
  const stripes=mobile?54:76
  for(let i=0;i<stripes;i++){
    const a=w*(2*i/stripes-1),b=w*(2*(i+1)/stripes-1)
    for(const d of [0,1]){
      const lo=4.025,hi=4.085,m=(a+b)*.5
      const x1=d?m:a,x2=d?b:m,y1=d?hi:lo,y2=d?lo:hi
      base.quad(panel(x1,y1,back),panel(x1,y1,front),panel(x2,y2,front),panel(x2,y2,back),0x2d5d4d1)
    }
  }
  for(let i=0;i<=8;i++){
    const v=-.91-.704*i
    bar([-4.09,3.98,v],[4.09,3.98,v],.037)
  }
  for(const x of [-3.64,-1.24,1.24,3.64]){
    bar([x,3.9,back],[x,3.9,front],.045)
    if(Math.abs(x)<2)bar([x,4.095,back],[x,4.095,front],.018,0xb1a9a1)
    for(const z of [-.91,-2.32,-3.73,-5.14,-5.84])bar([x,3.9,z],[x,3.45,z],.019)
  }
  for(const z of [-.91,-2.32,-3.73,-5.14,-5.84])
    bar([-3.98,3.455,z],[3.98,3.455,z],.033)
  bar([-2.92,3.305,-5.14],[3.19,3.305,-5.14],.074,0x9d9a93)
  for(const a of [-1,1]){
    bar([a*3.9,3.51,-5.84],[a*3.9,3.51,-.84],.047)
    bar([a*3.9,3.57,-3.93],[a*3.9,3.98,-3.93],.06)
    wire([a*3.81,6.23,-3.81],[a*3.6,4.06,-6.55],.016)
    wire([a*3.81,6.23,-3.81],[a*3.6,4.06,-.93],.016)
    // 西日側の写真（P1188289、P1188290）で波板より上に見える白い投光器。
    for(const v of [-6.542,-5.136]){
      const h=local(a*3.944,4.231,v),aim=V(-a*cs*.63-sn,.756,cs-a*sn*.63).normalize()
      wire([a*3.944,3.98,v],[a*3.944,4.132,v],.026,0xbcbab3)
      const aimAt=t=>h.clone().addScaledVector(aim,t)
      near.tube(aimAt(-.11),aimAt(.12),.065,white,12)
      near.tube(aimAt(.121),aimAt(.127),.057,0x6929089,10)
      for(const w of [-1,1])near.tube(local(a*3.944,4.092,v),local(a*3.944+.071*w,4.231,v),.011,metal,6)
    }
    const barAxis=V(cs,0,sn)
    const axis=(x,y,z)=>V(x*cs-z*sn,y,x*sn+z*cs).normalize()
    // 計画はサイドモニター床置き。会期は左右とも内向きの塊が床から3mの高さにある。
    const def=a<0?[3.69,3.121,-.875,.241]:[3.643,3.104,-.851,.417]
    sx300(base,near,local(a*def[0],def[1],def[2]),axis(-a*def[3],-.33,1),a,
      {pos:local(a*def[0],3.455,-.91),bar:barAxis})
    sx300(base,near,local(a*(a<0?3.62:3.64),a<0?3.164:3.12,a<0?-2.631:-2.59),axis(-a,-.43,-.1),-a,
      {pos:local(a*3.64,3.455,-2.32),bar:barAxis})
    for(const [u,h,v,rail,tx,tz] of [
      [1.68,3.219,-1.178,-.91,-.52,-2.73],[2.28,3.218,-1.19,-.91,.75,-2.80],
      [2.88,3.202,-1.181,-.91,-1.5,-2.66],[1.5,3.217,-2.625,-2.32,-.65,-2.78],
      [2.89,3.194,-2.641,-2.32,-1.13,-2.915],
      [1.77,3.09,a<0?-3.52:-3.89,-3.73,-.86,-1.1],
      [a<0?2.82:2.98,3.067,a<0?-3.61:-3.75,-3.73,.55,-1.95]
    ]){
      const p=local(a*u,h,v),direction=local(a*tx,1.24,tz).sub(p)
      ledPar(base,near,p,direction,local(a*u,3.455,rail),barAxis,0x732302b)
    }
    for(const z of [-.91,-2.32,-3.73]){
      wire([a*3.74,3.493,z],[a*1.43,3.493,z],.009,slate)
      for(const u of [1.24,3.64]){
        wire([a*(u-.027),3.455,z],[a*(u+.027),3.455,z],.041,0xb8b5ad)
        wire([a*u,3.90,z-.041],[a*u,3.9,z+.041],.055,0xc5c2ba)
      }
    }
  }
  box(3.35,.766,-5.2,.93,1.53,1.24,0xc4a986)
  box(3.35,1.54,-5.2,.94,.033,1.265,0xb59d7e)
  box(3.35,.85,-4.57,.64,.69,.03,0xbdaf9a)
  blocks.push([3.35,-5.2,.75])
  // 夜景記録で見える階段の琥珀色の点列と白色の広場灯。切替は会場共通の照明に従う。
  const levels=[-.9,-.68,-.45,-.23,0]
  for(let i=0;i<4;i++)for(const half of [0,1]){
    const u=.9+i*.15+half*.077,v=2.70+i*.583+half*.29
    const h=levels[i+1]-(half?0:(levels[i+1]-levels[i])*.5)
    bar([u,h-.014,v+.112],[u,h+.005,v+.112],.042,0x3d9c498,12)
  }
  for(const a of [-1,1])for(const [x,z] of [[6.14*a,3.35],[3.55*a,6.24]]){
    const y=ground(x,z)
    bar([x,y,z],[x,y+.15,z],.105,0x666563,12)
    bar([x,y+.15,z],[x,y+.24,z],.095,0x4e5e8e2,12)
    blocks.push([x,z,.27])
  }
  const mat=light.material(9,null,[1,1,1],true)
  const insert='if(any(isnan(result))'
  mat.fragmentShader=mat.fragmentShader.replace(insert,`
    if(U.x>9.5){
      ${cabinetFinish}
    }else if(U.x>.5){
      if(U.x<1.5)result+=power*vec3(.226,.205,.162)*(.60+.40*abs(n.y));
      else if(U.x<2.5){
        vec2 roofPos=mat2(${cs},${-sn},${sn},${cs})*(P.xz-vec2(${X},${Z}));
        float spill=exp(-.38*dot(roofPos-vec2(2.92,-4.35),roofPos-vec2(2.92,-4.35)));
        result+=power*vec3(.329,.307,.255)*(.54+.41*abs(n.y)+1.17*spill);
      }else if(U.x<3.5)result+=power*vec3(7.6,3.27,.77);
      else if(U.x<4.5)result+=power*vec3(5.5,5.81,6.0);
      else if(U.x<5.5)result+=power*vec3(.272,.249,.202);
      else if(U.x<6.5)result+=power*vec3(5.2,4.95,4.06);
      else result=result*.48+base*.036;
    }
  `+insert)
  base.mesh(scene,mat,'東内・波板、吊りスピーカーと照明')
  return near.mesh(scene,mat,'東内・防風メッシュのはぎ目、支持金物と機器細部')
}

function playground(scene,light,level,stops){
  const m=parts(),dark=0x393f41,green=0x358164,grey=0xc7c6c2
  const ground=(x,z)=>level(x,z)??0
  // 支柱を個別に接地する。ベンチの下の舗装にも勾配がある。
  const foot=p=>V(p.x,ground(p.x,p.z),p.z)
  function frame(x,z,t=-.36){
    const c=Math.cos(t),s=Math.sin(t),y=ground(x,z)
    return (u,h,v)=>V(x+u*c-v*s,y+h,z+u*s+v*c)
  }
  function block(p,r){stops.push([p.x,p.z,r])}
  function slide(a,b,w,c){
    const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),end=foot(b).y+.21
    const at=(t,s,h)=>{
      const f=t<.78?t*1.14:.8892+(t-.78)*.50364
      return V(a.x+t*dx+s*dz/L,a.y+(end-a.y)*f+h,a.z+t*dz-s*dx/L)
    }
    for(let i=0;i<8;i++){
      const t=i/8,k=(i+1)/8
      m.quad(at(t,-w,0),at(k,-w,0),at(k,w,0),at(t,w,0),c)
      for(const s of [-w,w]){
        m.quad(at(t,s,-.05),at(k,s,-.05),at(k,s,.13),at(t,s,.13),c)
        m.tube(at(t,s,.13),at(k,s,.13),.045,c)
      }
      if(i%2===0)block(at(k,0,0),w+.17)
    }
    for(const s of [-w,w]){
      const q=at(.84,s,0)
      m.tube(q,foot(q),.035,dark)
    }
  }
  for(const [x,z] of [[287.65,-33.50],[287.60,-32.20],[292.90,-33.15],[292.90,-31.85]]){
    const p=frame(x,z,.064)
    for(const a of [-.924,.924]){
      for(let i=-2;i<=2;i++)m.box(p(a,.426,i*.096),1.818,.053,.087,0xc9ac8a,.064)
      for(const d of [-.69,.69]){
        const s=p(a+d,.391,-.193),t=p(a+d,.391,.193)
        m.tube(s,t,.019,dark)
        for(const e of [s,t])m.tube(e,foot(e),.019,dark)
      }
      for(const d of [-.63,0,.63])block(p(a+d,0,0),.42)
    }
  }
  // Hikari-32・34、06OC95894B/C。白板を両側の脚の内側に納める。
  for(const [x,z,d] of [[271.355,-30.321,.43],[289.07,-27.26,.43]]){
    const p=frame(x,z,d)
    for(const a of [-.481,.481]){
      const end=p(a,1.618,0)
      m.tube(foot(end),end,.049,0x606363,12)
      block(end,.233)
      for(const y of [.568,1.455])m.box(p(a*.89,y,0),.052,.059,.055,0x434749,d)
    }
    m.box(p(0,1.008,0),.839,1.022,.048,0xecebe8,d)
    for(const u of [-.356,.356])for(const y of [.555,1.463]){
      m.tube(p(u,y,-.029),p(u,y,.029),.013,0x6b7172)
    }
    if(x<275){
      // 200-1の青い上下二領域。文字、コードは未解読。
      m.box(p(0,1.265,.026),.201,.185,.003,0x2487bf,d)
      m.box(p(0,1.051,.026),.201,.17,.003,0x2973aa,d)
    }
  }
  // 198-3と200-1で独立した白い表示体。印刷の色域だけに留める。
  {
    const d=.43,p=frame(273.024,-29.552,d)
    m.box(p(0,.239,0),.55,.478,.48,0xf3f2ec,d)
    m.box(p(0,.903,0),.55,.85,.48,0xd4e0d1,d)
    m.box(p(0,1.321,0),.558,.026,.487,0xf1f1ed,d)
    for(const s of [-1,1]){
      m.box(p(0,.229,s*.241),.252,.206,.003,0xc4c6c3,d)
      for(let j=0;j<9;j++)m.box(p(0,.146+j*.02,s*.244),.236,.006,.003,0x959b97,d)
      m.quad(p(-.274,.48,s*.242),p(.274,.48,s*.242),p(.274,.94,s*.242),p(-.274,.78,s*.242),s>0?0x749975:0x87928e)
      m.box(p(0,1.204,s*.243),.546,.134,.003,0xe8eae1,d)
    }
  }
  // 西側の２台の塔、渡り廊下と滑り台。
  const p=frame(267.35,-25.53)
  for(const [u,v,h,roof]of [[0,0,1.55,3.5],[1.73,4.04,1.18,2.98]]){
    block(p(u,0,v),1.05)
    for(const a of [-.52,.52])for(const b of [-.52,.52]){
      const post=p(u+a,v===0?roof:3.095,v+b)
      m.tube(foot(post),post,.05,dark)
    }
    m.box(p(u,h-.06,v),1.21,.12,1.24,0x746e5f,-.36)
    if(v===0){
      m.tube(p(0,roof,0),p(0,4.13,0),1.25,0x7895a8,6,.025)
    }else{
      for(const a of [-1,1]){
        m.quad(p(u-.773,3.49,v),p(u+.773,3.49,v),p(u+.773,2.985,v+a*.659),p(u-.773,2.985,v+a*.659),0x97c34e)
      }
    }
    if(v===0){
      m.box(p(-.545,1.99,.01),.07,.84,1.09,green,-.36)
      m.box(p(-.545,.54,.01),.07,.89,1.09,green,-.36)
    }else{
      m.box(p(u-.54,1.58,v),.07,.78,1.09,green,-.36)
    }
    for(const a of [-1,1]){
      const z=v+a*.545
      if((v===0&&a===-1)||(v>0&&a===1))continue
      for(let i=-3;i<=3;i++)
        m.tube(p(u+i*.135,h,z),p(u+i*.135,h+.82,z),.025,green)
      m.tube(p(u-.54,h+.82,z),p(u+.54,h+.82,z),.045,green)
    }
  }
  // 塔手前側の登り口。傾斜したパネルと左右の縁材。
  function incline(start,end,width,shade){
    const u=V(end.z-start.z,0,start.x-end.x).normalize().multiplyScalar(width/2)
    const a=start.clone().sub(u),b=start.clone().add(u),c=end.clone().add(u),d=end.clone().sub(u)
    m.quad(a,b,c,d,shade)
    m.tube(a,d,.04,green);m.tube(b,c,.04,green)
    block(start.clone().lerp(end,.65),width*.58)
  }
  const ramp=p(2.65,0,-.08)
  incline(p(.39,1.56,.19),foot(ramp),.91,green)
  slide(p(.045,1.55,-.54),p(1.11,0,-3.11),.337,green)
  slide(p(2.27,1.18,4.04),p(3.75,0,4.04),.332,green)
  for(const a of [-.42,.42]){
    const pts=[p(.35+a,1.55,.17),p(1.69+a,1.33,1.05),p(1.73+a,1.18,3.5)]
    for(let j=0;j<2;j++){
      const start=pts[j],end=pts[j+1],high=V(0,.891,0)
      m.tube(start,end,.06,grey)
      m.tube(start.clone().add(high),end.clone().add(high),.04,grey)
      for(let i=0;i<10;i++){
        const b=start.clone().lerp(end,i/10)
        m.tube(b,b.clone().add(high),.016,grey,6)
        const across=b.clone().add(V(-2*a*Math.cos(-.36),0,-2*a*Math.sin(-.36)))
        if(a>0){
          m.tube(b,across,.077,0x999385,6)
          if(i%3===0)block(b.clone().lerp(across,.5),.526)
        }
      }
    }
  }
  // 東側の交差する白いアーチと、橙色の滑り台。点群で追える主材のみ。
  const q=frame(293,-21.17)
  for(let a=0;a<2;a++){
    const arc=t=>q(a?0:3.72*Math.sin(t),2.72*Math.cos(t),a?3.73*Math.sin(t):0)
    const path=Array.from({length:37},(_,i)=>arc((i-18)*tau/72))
    path[0]=foot(path[0]);path[36]=foot(path[36])
    m.pipe(path,.078,0xe0ddd2,q(a,0,a?0:1).sub(q(0,0,0)))
    for(let i=0;i<=36;i+=3)block(path[i],.46)
  }
  const rope=0x9b374b,blue=0x62b3ce
  const center=q(0,1.185,0)
  m.tube(center,center.clone().add(V(0,.048,0)),.769,blue,18)
  block(center,1.25)
  function net(a,b,c,d,width,height){
    const line=(p,t)=>m.tube(p,t,.021,rope,5)
    for(let j=0;j<=height;j++)line(a.clone().lerp(d,j/height),b.clone().lerp(c,j/height))
    for(let j=0;j<=width;j++)line(a.clone().lerp(b,j/width),d.clone().lerp(c,j/width))
  }
  // 赤い登り網はスキャンの端点に合わせて張る。網目の細部は近似。
  for(let i=0;i<4;i++){
    const f=(x,h,z)=>q(x*Math.cos(tau*i/4)-z*Math.sin(tau*i/4),h,x*Math.sin(tau*i/4)+z*Math.cos(tau*i/4))
    const a=f(.53,1.2,.53),b=f(.53,1.2,-.53)
    const c=f(3.33,1.19,0),d=f(3.66,.47,0)
    for(const e of [a,b])m.tube(e,c,.026,rope,6)
    const r=f(1.69,.78,-1.59),s=f(1.69,.78,1.59)
    for(const e of [r,s])m.tube(e,d,.023,rope,6)
    net(a,b,r,s,6,5)
    for(const e of [r,s]){
      block(e,.47)
      m.tube(e,foot(e),.023,rope,6)
    }
    if(i===1||i===3)m.quad(a,b,f(.53,.1,-.53),f(.53,.1,.53),blue)
  }
  const ledge=q(-1.47,1.04,2.18)
  m.box(ledge,1.05,.13,1.04,blue,-.36)
  for(const x of [-1.98,-.99]){
    const e=q(x,1.04,2.18)
    m.tube(foot(e),e,.05,grey)
    m.tube(q(x,1.55,2.18),e,.046,rope)
  }
  m.tube(q(-1.98,1.55,2.18),q(-.99,1.55,2.18),.036,rope)
  slide(q(-1.98,1.1,2.18),q(-3.88,0,2.18),.421,0xec973e)
  // 点群で独立して取れる円形器具2基、シーソー、白い腰掛け。
  for(const [x,z,h,r]of [[277.35,-27.08,.404,.584],[277.59,-20.28,.089,.9]]){
    const k=frame(x,z,.72),b=k(0,h,0)
    m.tube(k(0,0,0),k(0,h-.056,0),.15,dark)
    m.tube(k(0,h-.058,0),b,r,green,28)
    block(b,r+.15)
    if(h>.3){
      for(const a of [-.245,.245])m.tube(k(a,h,0),k(a,h+.72,0),.035,grey)
      m.tube(k(-.245,h+.72,0),k(.245,h+.72,0),.04,grey)
    }else for(const a of [-1,1]){
      m.box(k(.53*a,h+.225,0),.23,.46,.73,0x93bf49,.72)
      m.box(k(.434*a,h+.457,0),.44,.079,.72,0x98c950,.72)
      m.box(k(.66*a,h+.65,0),.075,.366,.72,green,.72)
    }
  }
  const t=frame(284.08,-17.4,.69)
  m.box(t(0,.402,0),2.93,.122,.88,0x87918b,.69)
  for(const a of [-1,1]){
    const col=a>0?0x95444a:0x447c9c
    const e=t(a*.96,.34,0)
    m.tube(foot(e),e,.119,dark)
    m.box(t(a*1.24,.509,0),.606,.11,1.024,col,.69)
    m.box(t(a*1.507,.697,0),.066,.349,1.024,col,.69)
    for(const h of [-.411,.411])m.tube(t(a*.966,.541,h),t(a*.966,.955,h),.034,grey)
    m.tube(t(a*.966,.955,-.411),t(a*.966,.955,.411),.034,grey)
    for(const d of [0,.61,1.22])block(t(a*d,0,0),.61)
  }
  for(const [x,z,yaw]of [[273.75,-25.9,.52],[285.7,-20.24,.27],[273.24,-18.8,.89],[288.6,-15.44,-.16]]){
    const k=frame(x,z,yaw)
    block(k(0,0,0),.71)
    const oval=(j,s)=>{
      const a=tau*j/20
      const u=.694*Math.sin(a),v=.478*Math.cos(a)
      if(!s)return foot(k(.82*u,0,.82*v))
      const h=[0,.19,.324,.446,.48][s],r=[.82,1,.91,.63,.11][s]
      return k(u*r,h,v*r)
    }
    for(let i=0;i<20;i++)for(let j=0;j<4;j++)
      m.quad(oval(i,j),oval(i+1,j),oval(i+1,j+1),oval(i,j+1),0xe7e5dc)
    m.tube(k(0,.461,0),k(0,.481,0),.081,0xe7e5dc,12)
  }
  return m.mesh(scene,light.material(9,null,[1,1,1],true),'光の広場・遊具、案内板、ベンチ')
}

export async function eastStage(scene,light,ring,mobile){
  const raw=await unpack('east-plaza')
  const level=surface(scene,light,raw)
  clearOld(ring)
  const blocks=[],stops=[]
  const detail=stage(scene,light,level,blocks,mobile)
  const play=playground(scene,light,level,stops)
  const blocked=(x,z)=>{
    if(x<252||x>301||z< -76||z> -10)return false
    const dx=x-X,dz=z-Z,u=dx*cs+dz*sn,v=dz*cs-dx*sn
    if(z< -50)return blocks.some(([a,b,r])=>(a-u)**2+(b-v)**2<r*r)
    // 二本脚の間では既存の半径35cmの円を掲示面の細い矩形に合わせる。
    if(z> -31&&z< -26){
      const i=x-(x<280?271.355:289.07),j=z+(x<280?30.321:27.26)
      if(Math.abs(i)<.8&&Math.abs(j)<.6){
        const c=Math.cos(.43),s=Math.sin(.43)
        if(Math.hypot(Math.max(0,Math.abs(c*i+s*j)-.42),Math.max(0,Math.abs(c*j-s*i)-.024))<.19)return true
      }
    }
    if(Math.abs(x-273.024)<.7&&Math.abs(z+29.552)<.7){
      const i=x-273.024,j=z+29.552,c=Math.cos(.43),s=Math.sin(.43)
      if(Math.hypot(Math.max(0,Math.abs(c*i+s*j)-.275),Math.max(0,Math.abs(c*j-s*i)-.24))<.19)return true
    }
    return stops.some(([a,b,r])=>(a-x)**2+(b-z)**2<r*r)
  }
  const deck=(x,z)=>(x-X-.70*sn)**2+(z-Z+.70*cs)**2<6.6**2
  function update(p){
    detail.visible=(p.x-X)**2+(p.z-Z)**2<(mobile?48:88)**2
    play.visible=(p.x-280)**2+(p.z+24)**2<(mobile?138:215)**2
  }
  return {level,blocked,deck,update}
}

// 東外の円形舞台でも同じ部材の集約処理を使う。
export {parts as stageParts}
