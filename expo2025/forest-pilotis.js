import {kioskWalk} from './forest-kiosk-ground.js'
// 静けさの森 20-1。既存の高床外形・階段・三本柱を使い、下面の梁と窓枠、路面を補う。
const frames=new WeakMap()
const name='高床の梁と階段'
const axle=[57.508,-48.545]
const rails=(r,i,y)=>{
  const t=(i*15-115.42)*Math.PI/180
  return [axle[0]+r*Math.cos(t),y,axle[1]+r*Math.sin(t)]
}
// 実測した下面は梁下と鋼製デッキが別の高さ。7面を識別できた時だけデッキを上げる。
export function pilotisShell(mesh){
  if(mesh.userData.group!==20||mesh.userData.label!=='3-20-0')return
  const g=mesh.geometry,p=g.attributes.position,ids=g.index.array
  const deck=new Set(),other=new Set()
  const at=i=>Math.abs(p.getY(i)-4.717)<.004&&p.getX(i)>56.4&&p.getX(i)<64.6&&p.getZ(i)>-55.6&&p.getZ(i)<-44.8
  let hits=0
  for(let i=0;i<ids.length;i+=3){
    const j=ids[i],k=ids[i+1],l=ids[i+2]
    let selected=false
    if(at(j)&&at(k)&&at(l)){
      const area=(p.getX(k)-p.getX(j))*(p.getZ(l)-p.getZ(j))-(p.getX(l)-p.getX(j))*(p.getZ(k)-p.getZ(j))
      selected=Math.abs(area)>.61
    }
    if(selected)hits++
    const into=selected?deck:other
    into.add(j);into.add(k);into.add(l)
  }
  if(hits!==7)return
  for(const j of deck)if(other.has(j))return
  for(const j of deck)p.setY(j,5.105)
  p.needsUpdate=true
  let parts
  mesh.addEventListener('added',()=>{
    parts=frames.get(mesh.parent)
    if(parts)parts.visible=true
  })
  mesh.addEventListener('removed',()=>{
    if(parts)parts.visible=false
    parts=null
  })
}
// らせん側板と踏板で反射する面が違う。角度方向の波形は画素より細かくなる前に弱める。
export const pilotisFinish=`
  if(venueGroup==20&&P.x>56.36&&P.x<65.08&&P.z> -55.65&&P.z< -44.78){
    vec2 local20=P.xz-vec2(57.508,-48.545);
    float radius20=length(local20);
    float dark20=duration();
    vec2 q20=P.xz-vec2(58.895,-52.522);
    vec2 tri20=vec2(dot(q20,vec2(.335,.942)),dot(q20,vec2(-.942,.335)));
    vec2 sweep20=P.xz-vec2(59.765,-48.553);
    float fanR20=length(sweep20);
    bool blue20=abs(tri20.y)<.061&&tri20.x>-.008&&tri20.x<1.974&&P.y>1.72&&P.y<4.72&&abs(dot(n.xz,vec2(-.942,.335)))>.91;
    bool gold20=P.y>=2.253&&P.y<4.72&&P.x>61.095&&P.z> -49.11&&P.z< -46.801&&abs(fanR20-2.172)<.041&&abs(n.y)<.32;
    if(blue20||gold20){
      // 黄は円筒座標、青は面内の距離で測り、折れ目でも孔のピッチを保つ。
      vec2 radial20=normalize(sweep20);
      vec2 face20=blue20?vec2(-.942,.335):radial20;
      float side20=blue20?tri20.y:fanR20-2.169;
      float u20=blue20?tri20.x:2.175*(atan(sweep20.y,sweep20.x)+.25);
      float v20=P.y-(blue20?1.723:2.257);
      float w20=blue20?.654*v20:2.49;
      float course20=blue20?.998:.82;
      float border20=min(min(w20-u20,u20),abs(fract(v20/course20+.5)-.5)*course20);
      bool outer20=dot(view.xz,face20)>.0;
      vec3 coated20=blue20?vec3(.124,.634,.777):vec3(.893,.747,.376);
      base=outer20?coated20:vec3(.806,.813,.794);
      if(border20>.033&&abs(dot(n.xz,face20))>.94){
        // 原形は厚み全体の体積。手前の一面だけを薄い有孔板として使う。
        vec2 grid20=vec2(u20/.0196,v20/.0168);
        float lod20=1.-smoothstep(.34,.91,max(fwidth(grid20.x),fwidth(grid20.y)));
        grid20.x+=.5*mod(floor(grid20.y),2.);
        float hole20=length(fract(grid20)-.5);
        if((outer20&&side20<0.)||(!outer20&&side20>0.)||hole20<.342*lod20)discard;
        base*=mix(.738,1.,lod20);
      }
      gloss=.061;
    }else if(radius20<1.035&&P.y<6.34&&(P.y<4.71||dot(P.xz-vec2(56.444,-52.685),vec2(.902,-.432))<-.012)){
      float pitch20=atan(local20.y,local20.x)*27.37465;
      float iron20=1.-smoothstep(.18,.51,fwidth(pitch20));
      float flute20=sin(6.2831853*pitch20)*iron20;
      bool side20=abs(n.y)<.38&&radius20>.969;
      vec3 N20=n;
      if(side20){
        n=normalize(n+.42*flute20*vec3(-n.z,0.,n.x));
        vec3 sky20=reflect(-view,n);
        float glint20=smoothstep(-.52,.65,sky20.y);
        base=(vec3(.110,.139,.162)+(.13+.077*flute20)*glint20*vec3(.73,.92,1.08))*(.89+.22*sampleGrit.g);
        gloss=.148;
      }else{
        base=vec3(.092,.105,.109)*(.9+.21*sampleGrit.g);
        gloss=.058;
      }
      // 竣工時の夕景2方向。側板の外側と反対側には伝えない。
      if(dark20>.001&&(!side20||dot(N20.xz,local20)<0.)){
        vec2 v20=local20-vec2(-.392,.812);
        float h20=min(abs(P.y-1.891),abs(P.y-4.371));
        float drop20=1.-smoothstep(.08,.98,h20);
        float fall20=drop20*(1.-smoothstep(.35,1.17,length(v20)));
        base+=vec3(2.81,1.523,.486)*fall20*dark20*(.69+.31*max(0.,N20.y))*(.85+.14*flute20);
      }
    }else if(P.y>4.7){
      if(n.y<-.96&&P.y<5.16){
        float deck20=dot(P.xz,vec2(.902,-.432))*4.38;
        float ridge20=sin(6.2831853*deck20)*(1.-smoothstep(.2,.49,fwidth(deck20)));
        base=vec3(.288,.402,.39)*(.91+.43*ridge20+.15*sampleGrit.g);
        gloss=.114;
      }else if(abs(n.y)<.28){
        vec2 corner20=P.xz-vec2(62.469,-55.574);
        float wall20=dot(P.xz,vec2(-n.z,n.x))*31.65;
        float corr20=sin(wall20*6.2831853)*(1.-smoothstep(.19,.49,fwidth(wall20)));
        bool one20=abs(dot(P.xz-vec2(57.17,-53.033),vec2(.432,.902)))<.04&&P.x>57.16&&P.x<58.70&&P.y>6.25&&P.y<7.25;
        bool two20=abs(dot(P.xz-vec2(63.597,-47.552),vec2(.9,.436)))<.045&&P.z< -47.545&&P.z> -49.12&&P.y>6.268&&P.y<7.27;
        if(one20||two20){
          vec3 ray20=reflect(-view,n);
          float pane20=one20?step(57.93,P.x):step(-48.33,P.z);
          ray20=normalize(ray20+vec3(0.,.073*(pane20-.5),0.));
          base=mix(vec3(.063,.086,.126),vec3(.21,.314,.394)+.2*atmosphere(ray20),smoothstep(-.56,.4,ray20.y)*(.82+.16*sin(8.8*ray20.x+pane20*3.14)));
          gloss=.308;
        }else{
          if(length(corner20)<1.07&&P.x<62.475)base=vec3(.207,.58,.782);
          if(abs(dot(corner20,vec2(.902,-.432)))<.036&&P.x>62.44&&P.y<4.717+length(corner20)*.703)base=vec3(.994,.777,.192);
          base*=1.+.081*corr20;
          n=normalize(n+.283*corr20*vec3(-n.z,0.,n.x));
          gloss=.099;
        }
      }
    }else if(P.x>63.10&&P.y>3.15&&abs(n.y)<.32){
      float corr20=dot(P.xz,vec2(-n.z,n.x))*31.65;
      float rib20=sin(corr20*6.2831853)*(1.-smoothstep(.19,.49,fwidth(corr20)));
      base=vec3(.923,.748,.224)*(1.+.086*rib20);
      n=normalize(n+.302*rib20*vec3(-n.z,0.,n.x));
      gloss=.117;
    }
  }`


// 曲面の縁は実測の分割点に接続。折板と梁の交差高さ、手すりの径と支持点は写真からの推定。
export function structure(kit){
 const {strip,pipe,mix}=kit
 const A=[58.831,-52.657],B=[62.81,-51.407],C=[60.978,-46.805]
 const girders=[[A,B],[B,C],[C,A],[A,[58.39,-53.611]],[A,[56.99,-51.78]],[B,[63.69,-52.059]],[C,[59.828,-46.06]],[C,[60.68,-45.21]]]
 const rim=[[56.444,-52.685],[62.469,-55.574],[63.573,-53.269],[63.247,-53.113],[64.538,-50.418],[63.678,-48.64],[64.039,-48.465],[62.927,-46.169],[60.195,-44.859]]
 const inside=rim.map(p=>mix(p,[60.68,-50.433],.02))
 for(let i=0;i<inside.length;i++)girders.push([inside[i],inside[(i+1)%inside.length]])
 const steel=0x656879
 for(const [i,[a,b]] of girders.entries()){
   const y=4.713+.0013*i
   strip(a,b,y+.035,5.105,.071,steel,name)
   strip(a,b,y,y+.036,i<8?.209:.159,0x888690,name)
   strip(a,b,5.071-.001*i,5.109,.169,steel,name)
 }
 // 柱際の縦樋。通路に張り出さないように点群の柱断面と照合。
 const at=(p,y)=>[p[0],y,p[1]]
 const base=[60.786,-46.613]
 pipe(at(base,-.029),at(base,4.491),.066,0xbac1c6,name,12)
 const elbow=[[60.786,4.491,-46.613],[60.764,4.565,-46.629],[60.708,4.61,-46.681],[60.632,4.627,-46.765],[60.17,4.627,-47.325]]
 for(let i=1;i<elbow.length;i++)pipe(elbow[i-1],elbow[i],.066,0xbac1c6,name,10)
 for(const y of [.39,2.52,4.19]){
   pipe(at(base,y),at(base,y+.053),.072,0x868990,name,10)
   pipe(at(C,y+.024),at(base,y+.024),.017,steel,name,6)
 }
 // 黄色の曲面と青の三角板。穴の細かさは距離に応じて減衰させる。
 const fan=[[61.873,-49.094],[61.929,-48.783],[61.94,-48.47],[61.905,-48.159],[61.827,-47.856],[61.705,-47.566],[61.543,-47.298],[61.344,-47.055],[61.12,-46.85]]
 for(let i=1;i<fan.length;i++)for(const y of [2.257,3.066,3.878,4.677]){
   strip(fan[i-1],fan[i],y,y+.042,.062,0xcac4a6,name)
 }
 for(const i of [0,fan.length-1])pipe(at(fan[i],2.257),at(fan[i],4.713),.026,0xc7c0b2,name,6)
 pipe([58.889,1.735,-52.495],[59.543,4.713,-50.687],.036,0x4f9cb1,name,6)
 // 三角板の横枠と、窓の両脇の丸い突出部。用途・機種を推定して発光させない。
 for(const y of [2.721,3.719,4.678]){
   strip([58.895,-52.522],mix([58.895,-52.522],[59.553,-50.675],(y-1.723)/2.994),y-.026,y+.026,.109,0x65a6b3,name)
 }
 for(const [x,y,z]of [[63.22,6.90,-46.78],[64.64,6.83,-49.71]]){
   pipe([x-.045,y,z-.022],[x+.088,y,z+.043],.082,0xb99832,name,12)
   pipe([x+.088,y,z+.043],[x+.114,y,z+.055],.092,0xf3ca49,name,12)
 }
 const skirt=[[64.039,4.151,-48.465],[64.15,3.846,-48.693],[64.274,3.573,-48.95],[64.421,3.364,-49.254],[64.585,3.234,-49.592],[64.756,3.184,-49.945],[64.928,3.179,-50.301]]
 for(let i=1;i<skirt.length;i++)for(const offset of [.012,.072]){
   const point=([x,y,z])=>[x+.004,y+offset,z+.002]
   pipe(point(skirt[i-1]),point(skirt[i]),offset<.02?.016:.009,offset<.02?0xd7bb67:0x967940,name,5)
 }
 // 階段の外周には縦目の波板と黒い手すり。24段、踏面で約219mmずつ上がる。
 const rimAt=(i,dy)=>rails(1.008,i,.92+.1095*i+dy)
 for(let i=0;i<48;i++){
   pipe(rimAt(i,.116),rimAt(i+1,.116),.018,0x272732,name,6)
   if(i%2===0)pipe(rimAt(i,-.987),rimAt(i,.119),.018,0x30323a,name,6)
 }
 // 4月2日の夕景2方向で見える短い暖色の線。投影位置だけを近似し、外面や全周は光らせない。
 for(const [start,end,h] of [[88,129,1.78],[106,127,4.23]]){
   const rod=t=>rails(.972,(t+115.42)/15,h+(t-95)*.00675)
   for(let i=0;i<4;i++)pipe(rod(start+(end-start)*i/4),rod(start+(end-start)*(i+1)/4),.016,0xffecb2,name,7)
 }
 // 写真の丸い埋込灯。縁の外径は近傍の幅に対する比からの概算。
 for(const [x,z] of [[59.75,-47.38],[61.43,-48.66]]){
   pipe([x,-.003,z],[x,.02,z],.071,0x8c8784,name,20)
   pipe([x,.019,z],[x,.022,z],.055,0x565a63,name,20)
   pipe([x,.021,z],[x,.023,z],.036,0xcfdade,name,16)
 }
 // たて枠と窓台。白い側、黄の側で枠の明るさを分ける。
 for(const [p,q,b,t,color] of [
   [[57.17,-53.033],[58.688,-53.761],6.257,7.24,0xd7d7d6],
   [[63.597,-47.552],[64.351,-49.11],6.275,7.264,0xd5d1c9]]){
   strip(p,q,b-.026,b+.028,.111,color,name)
   strip(p,q,t-.023,t+.02,.129,color,name)
   strip(p,q,b-.032,b-.016,.183,0x9a9ca1,name)
   for(const [l,r] of [[0,.021],[.489,.511],[.979,1]])strip(mix(p,q,l),mix(p,q,r),b+.027,t-.023,.071,color,name)
 }
}
export function lightFrame(scene,group){
 const frame=group.getObjectByName(name)
 frames.set(scene,frame)
 frame.visible=false
 frame.material.fragmentShader=frame.material.fragmentShader.replace('if(any(isnan(result))',`
   if(P.y<.024&&col.b>.83&&col.g>.81)result+=vec3(5.1,4.84,4.29)*duration();
   if(col.r>.98&&col.g>.89&&col.b<.76)result+=vec3(4.376,2.36,.867)*duration();
   if(any(isnan(result))`)
}

// 20-1。黄色の線と青緑の舗装は別の測点列。曲がる誘導帯の幅と端の点状ブロックは20-0と共通。
export const route=[[62.06,-39.95],[61.41,-41],[60.65,-42],[60.14,-43],[60.1,-44.7],[60.07,-46.5],[60.12,-47.5],[60.2,-49],[60.25,-50],[60.29,-51.7],[60.39,-52.5],[60.58,-53.5],[60.82,-54.5],[60.97,-55],[61.36,-56],[61.76,-57],[62.25,-58],[62.8,-59],[63.34,-60],[63.94,-61],[64.424,-61.656]]
// 20-0背面の傾斜した縞。縞ごとに壁面の反射点から切片、勾配と幅を推定。
export const wallStripes=`
      if(U.y>3.99){
        float edgeF=abs(P.x+0.672*P.y-54.150)-0.2530;
        edgeF=min(edgeF,abs(P.x+0.659*P.y-55.118)-0.2515);
        edgeF=min(edgeF,abs(P.x+0.604*P.y-55.958)-0.2610);
        edgeF=min(edgeF,abs(P.x+0.589*P.y-56.830)-0.2230);
        edgeF=min(edgeF,abs(P.x+0.573*P.y-57.690)-0.2175);
        edgeF=min(edgeF,abs(P.x+0.501*P.y-58.382)-0.2060);
        edgeF=min(edgeF,abs(P.x+0.466*P.y-59.086)-0.2070);
        edgeF=min(edgeF,abs(P.x+0.540*P.y-59.921)-0.2060);
        edgeF=min(edgeF,abs(P.x+0.535*P.y-60.789)-0.2030);
        float spanF=clamp(.56*fwidth(edgeF),.0002,.4);
        base=mix(vec3(.162,.804,.685),base,smoothstep(-spanF,spanF,edgeF));
      }`

export function paint(kit){
 const {slab,surface}=kit
 // 土と舗装の間。手前の樹木の島を覆わない。
 const edge=[[51.64,-54.99],[52.13,-54.95],[53.31,-54.97],[54.44,-55.12],[55.57,-55.44],[56.64,-55.92],[57.61,-56.51],[58.47,-57.18],[59.25,-57.85],[60.0,-58.36],[60.92,-58.86],[60.73,-59.46],[61.62,-60.03],[62.86,-60.6],[63.22,-61.8],[65.16,-61.7],[64.43,-59.98],[63.26,-58.28],[62.92,-57.35],[62.98,-56.26],[63.08,-55.82],[63.32,-54.92],[63.64,-54.12],[64.07,-53.4],[64.57,-52.87],[65.2,-52.39],[66.04,-52.03],[66.56014,-51.86221],[67.1,-51.23],[67.29,-50.96],[67.45,-50.42],[67.54289,-50.24702],[67.07,-49.34],[65.77,-49.48],[64.91,-48.72],[63.12,-46.81],[62.61,-46.19],[61.42,-45.98],[61.01,-45.34],[60.97,-44.18],[61.33,-42.9],[62.15,-41.78],[62.84,-41.12],[63.91,-41.25],[64.59,-40.49],[62.26,-39.28],[60.69,-39.0],[59.08,-38.79],[56.56,-38.9],[56.12,-40.91],[57.29,-41.16],[58.26,-41.96],[58.69,-42.98],[58.79,-44.13],[58.51,-45.33],[57.79,-46.16],[57.02,-46.51],[55.67,-46.58],[54.62,-46.39],[53.33,-46.03],[52.65,-47.67],[52.06,-48.32],[51.88,-49.52],[51.71,-50.69],[51.8,-52.33]]
 slab(edge,-.005,.012,0x41404a,'個室前の舗装')
 // 13本を個別に測定。奥の9本は白い壁の下端へつなげる。
 const marks=[
  [52.311,.096,.466,-53.82,-50.02],[53.12,.147,.49,-54.35,-49.32],
  [54.139,.119,.478,-55.13,-48.1],[55.145,.108,.502,-55.45,-47.38],
  [56.11,.108,.416,-55.9,-46.88],[57.038,.102,.424,-56.51,-46.77],
  [57.877,.098,.401,-57.35,-46.98],[58.678,.100,.405,-57.9,-47.42],
  [59.465,.098,.412,-58.5,-47.73],[60.321,.108,.419,-58.84,-50.03],
  [61.215,.104,.42,-58.43,-51.265],[62.091,.082,.411,-57.84,-53.175],[62.839,.081,.265,-57.04,-54.94]]
 const ink=0x65dac1
 // 曲面へ当たる9本。端を壁の片側へ延ばし、裏面には抜かない。
 const join=[[54.15,-55.028,.506],[55.118,-55.261,.503],[55.958,-55.593,.522],[56.83,-56.026,.446],[57.69,-56.524,.435],[58.382,-57.118,.412],[59.086,-57.739,.414],[59.921,-58.279,.412],[60.789,-58.744,.406]]
 const tile=points=>surface(points,[0,1,2,0,2,3],ink,'個室前の舗装')
 for(const [i,[a,s,w,t,u]] of marks.entries()){
   const wall=join[i-2],stop=side=>u+.22*((marks[i+side]?.[4]??u)-u)
   // FOOD の D の外周点を除外し、右奥3本の切り口を別々に測る。
   const near=side=>i===9?(side<0?[60.65,.016,-49.78]:[61.056,.016,-50.281]):
     i===10?(side<0?[61.47,.016,-50.92]:[61.815,.016,-51.65]):
     i===11?(side<0?[62.105,.016,-52.83]:[62.49,.016,-53.58]):
     [a+(stop(side)+55)*s+side*w*.5,.016,stop(side)]
   const far=side=>{
     if(i===10&&side===1)return [60.969,.016,-58.812]
     if(!wall)return [a+(t+55)*s+side*w*.5,.016,t]
     const [x,z,width]=wall
     const dx=side*width*.5
     const slope=(join[Math.min(8,i-1)][1]-join[Math.max(0,i-3)][1])/(join[Math.min(8,i-1)][0]-join[Math.max(0,i-3)][0])
     return [x+dx,.016,z+slope*dx-.077]
   }
   tile([far(-1),near(-1),near(1),far(1)])
 }
 letters(tile)
 kioskWalk(kit,tile,letters)
}
// 黄帯の両側とも南から北に読む。角度は北から時計回り、字の上側は進行方向の左。
function letters(tile,row,h=.893,b=.076){
 const run=row||[
   [60.60,-41.00,-37,.135],[60.29,-41.41,-37,.388],[59.95,-41.96,-27,.392],
   [59.70,-42.45,-26,.415],[59.49,-43.28,-2,.494],[59.48,-43.97,-1,.623],
   [59.46,-44.63,-1,.456],[59.45,-45.04,-1,.404],[59.45,-45.5,-1,.109],
   [59.44,-46.07,-1,.509],[59.44,-46.70,3,.493],
   [60.75,-47.31,3,.456],[60.78,-47.91,3,.505],[60.82,-48.54,3,.509],[60.85,-49.13,3,.458]
 ]
 for(const [i,[x,z,angle,w]]of run.entries()){
   const letter='INFORMATIONFOOD'[i]
   const a=Math.PI*angle/180,c=Math.cos(a),s=Math.sin(a)
   const point=(u,v)=>[x+u*s+v*c,.017,z-u*c+v*s]
   function line(u,v,r,t){
     const d=Math.hypot(r-u,t-v),l=b*(t-v)/d*.5,m=b*(r-u)/d*.5
     tile([point(u-l,v+m),point(r-l,t+m),point(r+l,t-m),point(u+l,v-m)])
   }
   const path=ps=>{for(let j=1;j<ps.length;j++)line(...ps[j-1],...ps[j])}
   // 圧縮した長円の縁。DとRは左の縦棒へ接続する。
   function curve(center,length,rightOnly){
     const size=w*.5-b*.5
     const at=(j,t)=>{
       const phi=j*Math.PI/10
       const bend=x=>Math.sign(x)*Math.pow(Math.abs(x),.775)
       return point((size+t)*bend(Math.cos(phi)),center+(length+t)*bend(Math.sin(phi)))
     }
     for(let j=-5;j<(rightOnly?5:15);j++){
       tile([at(j,-b*.5),at(j+1,-b*.5),at(j+1,b*.5),at(j,b*.5)])
     }
   }
   const r=w*.5-b*.5,l=-r,p=h*.5-b*.5,t=-p
   if(letter==='O')curve(0,p,false)
   if('FNDRMI'.includes(letter))line(letter==='I'?0:l,-h*.5,letter==='I'?0:l,h*.5)
   if('NFMRD'.includes(letter)){
     if(letter==='N'||letter==='M'){
       line(r,-h*.5,r,h*.5)
       if(letter==='M')path([[l,t],[0,p*.39],[r,t]])
       else line(l,t,r,p)
     }else{
       const k=letter==='D'?p:letter==='F'?-.042:.012
       line(-w*.5,t,letter==='F'?w*.5:0,t)
       line(-w*.5,k,letter==='F'?r:0,k)
       if(letter!=='F')curve((t+k)*.5,(k-t)*.5,true)
       if(letter==='R')line(-.017,k,r,p)
     }
   }else if(letter==='A'){
     path([[l,p],[0,t],[r,p]])
     line(l*.7,.116,r*.7,.116)
   }else if(letter==='T'){
     line(-w*.5,t,w*.5,t)
     line(0,t,0,h*.5)
   }
 }
}
