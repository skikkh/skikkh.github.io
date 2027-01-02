// トイレ6の足元と斜面。浅い池と玉石、板の橋、石を積んだ斜面、すき間のある階段、壁の留め木。
// 根拠: 建設通信新聞の動画 VaeIOBhszuo（晴れた昼）、協会の360度実写361番（朝焼け）、大阪市の2025年の空中写真。
// 日よけの傘は、この3つのどれにも写っていないので置かない。
export const pond=[[-11.04,-6.49],[-15.35,.53],[-15.3,3.2],[-12.9,5.4],[-11.1,2.8],[-11.6,-4.55]]
export const bridge=[[-11.6,-4.55],[-11.1,2.8],[-12.9,5.4],[-12.2,6.3],[-9.75,5.42],[-9.3,2.6],[-9.3,-4.3],[-9.75,-4.5]]
const slope=[[-9.7,-.05],[-9.3,.05],[-8.05,.42],[-5.05,1.31],[-1.05,2.5],[2.5,3.56],[3.45,3.84],[5.4,3.84],[8.05,4.65],[14.05,6.43],[17.5,7.45]]
export const slopeY=x=>{let i=1;while(i<slope.length-1&&slope[i][0]<x)i++;const [a,b]=[slope[i-1],slope[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}
const inside=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r}
export const inPond=(x,z)=>inside(pond,x,z)
export const inBridge=(x,z)=>inside(bridge,x,z)
export function stepStream(kit,{world,pt}){
  let seed=6061;const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const tint=(c,k)=>[16,8,0].reduce((o,h)=>o|Math.min(255,Math.round((c>>h&255)*k))<<h,0)
  // 平たい玉石。底の輪、肩の輪、頂の13点。法線は面ごとにならす。
  const stone=(x,y,z,r,flat,color,tilt=0)=>{
    const a=rnd()*6.283,e=.68+.3*rnd(),pts=[],F=[],n=r>.05?7:6,c=Math.cos(a),s=Math.sin(a)
    const ring=(k,h)=>{for(let i=0;i<n;i++){const t=i/n*6.283+.3*(i%2),q=r*k*(.9+.2*rnd()),u=q*Math.cos(t),v=q*e*Math.sin(t),X=x+u*c-v*s,Z=z+u*s+v*c;pts.push(pt(X,y+h+tilt*(X-x),Z))}}
    ring(1,-.2*flat);ring(.93,.42*flat);ring(.6,.85*flat);pts.push(pt(x,y+flat,z))
    for(let i=0;i<n;i++){const j=(i+1)%n;F.push(i,i+n,j,j,i+n,j+n,i+n,i+2*n,j+n,j+n,i+2*n,j+2*n,i+2*n,3*n,j+2*n)}
    kit.surface(pts,F,tint(color,.9+.2*rnd()),'普通')
  }
  const greys=[0x9f9994,0x948f8a,0x86817d,0xaba49c,0x797571,0x9c9285,0x928d89]
  // 斜面の石。階段の両脇の帯と、上の壁ぎわ。
  const bed=(x0,x1,z0,z1,step)=>{
    for(let x=x0;x<x1;x+=step)for(let z=z0+step*.4;z<z1;z+=step){
      const X=x+(rnd()-.5)*step*.8,Z=Math.min(z1-.1,Math.max(z0+.1,z+(rnd()-.5)*step*.8)),r=step*(.33+.36*rnd()*rnd()+.1*rnd())
      const t=(slopeY(X+.05)-slopeY(X-.05))/.1
      stone(X,slopeY(X)+.012,Z,r,r*.55,greys[Math.floor(rnd()*7)],t)
    }
  }
  bed(-9.25,17.2,-6.4,-4.25,.235);bed(-9.25,15.6,2.62,5.36,.235);bed(14.2,16.6,-4.2,2.6,.3)
  // 池の水。暗い底に玉石が透け、縁に大きめの石。
  kit.slab(pond.map(p=>world(...p)),-.03,.014,0x4a4238,'水')
  const box=[Math.min(...pond.map(p=>p[0])),Math.max(...pond.map(p=>p[0])),Math.min(...pond.map(p=>p[1])),Math.max(...pond.map(p=>p[1]))]
  for(let i=0;i<150;i++){const x=box[0]+rnd()*(box[1]-box[0]),z=box[2]+rnd()*(box[3]-box[2]);if(!inPond(x,z)||x>-11.7&&z>-4.6)continue
    const near=Math.min(1,Math.abs(x+14.2)/3);if(rnd()<.35*near)continue
    stone(x,.004,z,.07+.12*rnd()*rnd(),.035+.03*rnd(),greys[Math.floor(rnd()*7)])}
  stone(-11.98,.0,-2.35,.34,.36,0xa39c95);stone(-12.35,.0,-5.6,.22,.2,0xaaa39b)
  for(const [x,z,r] of [[-10.75,-6.4,.3],[-11.25,-5.9,.24],[-10.35,-5.9,.26],[-11.0,-5.25,.22],[-10.5,-5.0,.2],[-11.7,-5.1,.17],[-10.1,-5.3,.22]])stone(x,0,z,r,r*.8,greys[Math.floor(rnd()*7)])
  for(let i=1;i<pond.length-1;i++)kit.collide(world(...pond[i-1]),world(...pond[i]),.25)
  kit.collide(world(-11.75,-4.5),world(-11.25,2.7),.16)
  kit.collide(world(-10.5,-7.2),world(-11.5,-4.75),.3)
  // 板の橋。長手が南北の板。よく歩く所は塗装がはげて木の色が出る。色の切り替えは「板」の式で描く。
  kit.slab(bridge.map(p=>world(...p)),-.02,.075,0x9fb0b2,'板')
  // 二つの階段の間の通路も、橋と同じ板敷き。
  kit.slab([[-9.4,-1.8],[-1.2,-1.8],[-1.2,.15],[-9.4,.15]].map(p=>world(...p)),-.02,.03,0x9fb0b2,'板')
  // 橋の北の端に立つ淡い青の柱と、通路の南の壁の足元の黒い格子蓋。
  kit.pipe(pt(-11.29,.07,-4.17),pt(-11.29,1.95,-4.17),.03,0x9fb6b6,'普通')
  kit.box(...(q=>[q[0],.079,q[1]])(world(-9.62,.45)),.26,.008,.36,.0705,0x55524a,'普通')
  // 板の継ぎ目に付く45mm角の留め木（動画の接写）。間隔は板幅.224m、段は.51mおき。
  const pegs=(a,b,z,side,low,skip)=>{
    for(let k=Math.ceil((a+6.6)/.224);k*.224-6.6<b;k++){
      const x=k*.224-6.6,top=slopeY(x)+1.26,[X,Z]=world(x,z+side*.02)
      for(let y=1.52-.51*Math.ceil((1.52-low(x)-.1)/.51)+.51;y<top;y+=.51)if(!skip?.(x,y))kit.box(X,y,Z,.045,.05,.042,.0705,0xc3a288)
    }
  }
  pegs(-9.45,17,-6.475,1,slopeY);pegs(-9.45,15.4,5.375,-1,slopeY)
  pegs(-9.45,-1.35,-1.838,1,()=>0);pegs(-9.45,-1.35,.188,-1,()=>0)
  pegs(-9.45,15.4,5.462,1,()=>0,(x,y)=>x>-3.2&&y<2.75||x>-7&&x<-2.9&&y>1.2&&y<2.2)
  // 池を囲む塀の留め木。笠木のすぐ下、中ほど、足元の3段（納入事例の外観と、動画の47秒）。
  const fence=(a,b,along,o)=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L*o,(b[0]-a[0])/L*o],yaw=.0705-Math.atan2(b[1]-a[1],b[0]-a[0]),u=along?1:0,off=along?0:6.6
    const lo=Math.min(a[u],b[u]),hi=Math.max(a[u],b[u])
    for(let k=Math.ceil((lo+off+.06)/.224);k*.224-off<hi-.06;k++){const t=(k*.224-off-a[u])/(b[u]-a[u]),[X,Z]=world(a[0]+(b[0]-a[0])*t+n[0]*.02,a[1]+(b[1]-a[1])*t+n[1]*.02)
      for(const y of [.10,.53,1.01])kit.box(X,y,Z,.045,.05,.042,yaw,0xc3a288)}
  }
  fence([-11.18,-6.74],[-18.68,5.46],1,1);fence([-11.04,-6.49],[-18.23,5.21],1,-1)
  fence([-18.68,5.46],[-13.54,5.46],0,1);fence([-18.23,5.21],[-13.43,5.21],0,-1)
  // 通路の上の正面の板と、その下の淡い面。
  for(let i=0;i<9;i++){const z=-1.8+(i+.5)*2.0/9;kit.strip(world(-1.17,z-.104),world(-1.17,z+.104),2.56,3.86,.05,tint(0xc79a72,.94+.1*rnd()),'普通')
    for(const y of [2.72,3.2,3.68])if(i)kit.box(...((q)=>[q[0],y,q[1]])(world(-1.215,z-.111)),.045,.05,.045,.0705,0xb98f6b)}
  {const q=[[-1.21,2.56,-1.8],[-1.21,2.56,.18],[-.72,2.3,.18],[-.72,2.3,-1.8]].map(v=>pt(...v));kit.surface(q,[0,1,2,0,2,3,0,2,1,0,3,2],0xc9dcd6,'普通')}
}
export const streamShaders={
  水:`base=vec3(.115,.098,.078);
      {vec2 q=P.xz*vec2(8.6,9.4)+.9*vec2(noise2(P.xz*1.7),noise2(P.zx*1.9+5.));vec2 c=floor(q);float m=9.,m2=9.,id=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 g=c+vec2(float(i),float(j));vec2 o=vec2(noise2(g*3.17+1.3),noise2(g*5.71+7.9));float d=length(g+o-q);if(d<m){m2=m;m=d;id=noise2(g*2.3+4.4);}else if(d<m2)m2=d;}
      float seen=1.-smoothstep(.35,1.5,fwidth(q.x)+fwidth(q.y));
      float body=smoothstep(.0,.42,m2-m)*(1.-.45*smoothstep(.2,.75,m));
      vec3 peb=mix(vec3(.19,.155,.095),vec3(.40,.34,.24),smoothstep(.25,.75,id));
      base=mix(vec3(.185,.155,.105),mix(vec3(.125,.10,.068),peb*(.75+.5*noise2(P.xz*23.)),body),seen)*(.82+.36*noise2(P.xz*.8+2.));
      vec3 wn=normalize(n+vec3(.018*(noise2(P.xz*9.)-.5),0.,.018*(noise2(P.zx*8.+3.)-.5)));
      float fr=.03+.97*pow(1.-sat(dot(view,wn)),5.);base=mix(base,atmosphere(reflect(-view,wn)),fr*.75);}
      gloss=.5;`,
  板:`{vec2 dW=P.xz-vec2(67.75,-178.53);vec2 lW=vec2(dW.x*.997516+dW.y*.070442,dW.y*.997516-dW.x*.070442);
      float bW=lW.x/.145,wW=fwidth(bW),eW=.5-abs(fract(bW)-.5),idW=floor(bW);
      float seamW=(1.-smoothstep(.012,.03+wW,eW))*min(1.,.12/max(wW,.01));
      float grW=texture2D(wood,vec2(lW.y*.31+idW*.37,lW.x*1.3)).r;
      float wornW=smoothstep(.42,.62,noise2(vec2(lW.y*.75+3.,idW*.9))*.55+.62*smoothstep(-2.6,.9,lW.y)*(1.-smoothstep(4.4,6.,lW.y)));
      if(lW.x>-9.4)wornW=.85*(1.-smoothstep(.55,.95,abs(lW.y+.82)))*(.75+.25*noise2(vec2(lW.y*1.5,idW)));
      base=mix(vec3(.60,.665,.675),vec3(.70,.60,.51),wornW)*(.88+.24*grW)*(1.-.45*seamW*step(.5,n.y));
      if(n.y<.5)base*=.42;}
      gloss=.05;`}
