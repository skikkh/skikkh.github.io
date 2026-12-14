import {incandescent} from './fixtures.js'
import {V,forward,parts,sheet,panes,brushed,axis,studs,meshBatch} from './join.js'
import {ornament} from './ornament.js'

const steel=0x96999f,deep=0x2a2b35,rail=0x41434a,white=0xebeae3,half=Math.PI/2
const front=.521
const walk=(z)=>front+Math.max(0,24.91-z)*.0062
const sat=v=>Math.max(0,Math.min(1,v))
// 点群の床の折れ線。プロムナードには4段、右奥に沿ってもう1本の傾斜路。
export function flameGround(x,z){
  if(x< -132||x> -100||z< -342||z> -314)return
  const u=.90648964*(x+125.763)-.42222806*(z+347.265)
  const v=.42222806*(x+125.763)+.90648964*(z+347.265)
  if(u< -14.069||u>14.412||v<14.609||v>28.404)return
  if(v<24.91)return walk(v)
  if(u< -6.94)return front*sat((26.212-v)/1.302)
  if(v<=24.98)return front
  if(v<=27.86&&u> -3.26)return front*sat((u+3.26)/13.481)
  return 0
}

function satin(S){
  const m=brushed(S,[.912,.914,.921],`
    vec3 pg=localP;
    // 銀色の膜。光沢の方向を稜線の方へ寄せ、張力のかかる足元の皺にだけ細い法線変化を加える。
    vec3 gn=vec3(.90649*n.x-.42223*n.z,n.y,.42223*n.x+.90649*n.z);
    vec3 gu=vec3(.90649,0.,-.42223);
    float nearHem=exp(-abs(pg.y-.848)*.818);
    float foldV=pg.z+.21*pg.x;
    float ridge=foldV*.296+pg.y*.008;
    float thick=max(.005,fwidth(ridge));
    float line=(1.-smoothstep(.0008,.0025+thick,abs(fract(ridge)-.5)))*min(1.,.006/thick);
    float warp=sin(23.*foldV+pg.y*3.713+sin(4.*foldV))*nearHem;
    warp+=.262*sin(pg.y*1.61+foldV*4.3);
    n=normalize(n+.014*warp*vec3(.42223,.11,.90649));
    base*=.979+.023*sampleGrit.g-.148*line;
    gloss=.316;
  `,`
    float rimP=pow(1.-sat(abs(dot(view,n))),3.);
    float cam=dot(gu,view);
    result+=atmosphere(reflect(-view,n))*(.058+rimP*.246)*(1.-after*.88);
    float distanceToEdge=min(abs(pg.x+12.14-.21*(pg.y-.88)),abs(pg.x+3.48+.442*(pg.y-.88)));
    distanceToEdge=min(distanceToEdge,min(abs(pg.x-.219-.245*(pg.y-.91)),abs(pg.x-5.445+.217*(pg.y-.91))));
    distanceToEdge=min(distanceToEdge,min(abs(pg.x-9.49-.131*(pg.y-.66)),abs(pg.x-13.22+.092*(pg.y-.66))));
    float metalHem=smoothstep(14.68,17.71,pg.z)*exp(-distanceToEdge*11.11);
    result*=.994+.067*metalHem;
    float cyanRidge=.42+.58*pow(abs(gn.z),1.27);
    float cyanCoat=.67+.33*sin(pg.z*1.47+pg.y*.212+cam);
    float crest=smoothstep(1.1,10.,pg.z);
    float blueFoot=exp(-abs(pg.y-2.4)*.184);
    float innerFold=smoothstep(12.47,15.11,pg.z)*(.224+.776*(1.-smoothstep(16.56,18.03,pg.z)));
    float faint=exp(-abs(pg.z-4.861)*.224);
    float goldFold=exp(-pow(abs(pg.x+11.971)/1.485,2.))*exp(-pg.y*.207);
    vec3 stripRgb=vec3(.016,.102,1.091)*(.21+.328*cyanRidge+.299*rimP)*(.13+.889*blueFoot);
    stripRgb+=vec3(.141,.376,.991)*innerFold*(.214+.671*cyanCoat);
    stripRgb+=vec3(.117,.221,.452)*(.04+.279*faint)*(.44+.56*cyanCoat);
    stripRgb+=vec3(.736,.246,.019)*goldFold*(1.-smoothstep(15.11,16.957,pg.z));
    result+=power*(stripRgb*(.19+.919*crest)*(.22+.78*smoothstep(.43,.931,pg.y))+.153*vec3(.726,.808,1.)*metalHem);
  `,5)
  return m
}
function frames(S,block,cloth){
  const {box,metal,pipe,beam,lens,print}=S
  const glass=panes(S,[.106,.217,.328],.271)
  const aqua=incandescent(S.light,[.54,.892,1.],2.77,1.136)
  const brilliant=incandescent(S.light,[.771,.867,1.],3.1,1.24)
  const gleam=meshBatch(S,brilliant)
  // PLATEAUに無かった東の奥行き。傾きの違う左右の膜を入口中央で切り、下端に収める。
  const p=[11.695,17.363,19.579],a=[9.487,.661,19.633],b=[13.216,.661,19.566]
  const l=[10.055,.612,19.625],r=[12.805,.612,19.571],c=[11.69,14.844,19.574]
  const d=[10.006,.578,15.023],e=[12.473,.578,15.023],f=[11.37,10.91,15.023]
  for(const v of [[a,l,c,p],[p,c,r,b],[l,d,f,c],[c,f,e,r],[a,d,l],[r,e,b]])sheet(S,v,cloth)
  const fins=[
    [[-12.154,.894,17.682],[-9.372,14.257,17.674],[-3.484,.904,17.671]],
    [[.219,.908,17.666],[2.963,12.066,17.654],[5.445,.914,17.66]],[a,p,b]
  ]
  for(const [x,y,z] of fins){
    const top=V(...y)
    for(const bot of [x,z]){
      const base=V(...bot),dir=top.clone().sub(base).normalize()
      const foot=walk(bot[2])
      const dz=bot[2]+.037
      pipe.bar(base,top,.045,0xbebfbe)
      for(const s of [-1,1])metal(bot[0]+s*.065,foot+.039,dz-.174,.049,.077,.269,0x79797e)
      metal(bot[0],foot+.013,dz-.131,.299,.026,.288,0x7d8186)
      if(bot[1]-foot>.11)metal.bar(V(bot[0],foot+.036,dz-.059),base,.092,steel)
      const rivets=Math.floor(top.distanceTo(base)/1.865)
      for(let j=0;j<rivets;j++){
        const pos=base.clone().addScaledVector(dir,.266+j*1.865)
        pipe(pos.x,pos.y,pos.z+.014,.044,.031,.044,0x9ca4a8,0,half)
      }
      block(bot[0],bot[2],bot[0],bot[2]-.26,.248)
    }
    const k=y[1]-1.68
    metal(y[0],k,y[2]-.371,.138,.114,.228,deep)
    gleam(y[0],k-.062,y[2]-.371,.097,.014,.165,0xa5cfff)
    beam(y[0],k-.112,y[2]-.366,.114,[.372,.637,2.928],5.897,.72,[0,-1,-.124])
  }
  const clear=S.light.material(5,null,[.231,.274,.393])
  function entry(left,right,cx,yTop,z,rank){
    const y0=walk(z),opening=rank===0?3.768:rank===1?2.458:2.357
    const y1=opening+y0,back=z-3.692
    const sides=y=>[left+(cx-left)*(y-y0)/(yTop-y0),right+(cx-right)*(y-y0)/(yTop-y0)]
    const [a,b]=sides(y1),center=(a+b)*.5
    // 上部の固定ガラスと押縁。台形の両脇に、前室の壁を折り込む。
    sheet(S,[[a,y1,z-.081],[b,y1,z-.081],[cx,yTop,z-.081]],clear)
    const top=V(cx,yTop,z+.017)
    const h=y1+.356*(yTop-y1)
    const [al,ar]=sides(h)
    metal((al+ar)/2,h,z+.018,ar-al,.067,.093,rail)
    metal(center,y1,z+.029,b-a,.103,.144,rail)
    for(const [s,u,v] of [[-1,left,a],[1,right,b]]){
      metal.bar(V(u,y0,z+.025),top,.088,steel)
      sheet(S,[[u,y0,z-.008],[v,y0,z-.008],[v,y1,z-.008]],S.light.material(5,null,[.785,.773,.743]))
      metal(v,opening*.5+y0,z+.008,.088,opening,.158,steel)
      box(v,opening*.5+y0,(z+back)*.5,.071,opening,z-back,0xc7ccd6)
      block(u,z,v,z,.232)
    }
    block(left,z,right,z,.216)
    const panels=rank?2:4,pitch=(b-a)/panels
    box(center,y0-.007,(z+back)*.5,b-a,.031,z-back,0xaba9ad)
    box(center,y1+.053,(z+back)*.5,b-a,.096,z-back,deep)
    box(center,.5*opening+y0,back,b-a,opening,.063,0x1b2341)
    for(let j=0;j<panels;j++){
      const u=a+(j+.5)*pitch,v=z+.013
      const q=(j===1||j===2)&&!rank
      if(q)glass(u,y0+opening*.5,v,pitch-.087,opening-.128,.029,0x9cabad)
      else box(u,y0+opening*.5,v-.021,pitch-.071,opening-.088,.07,rank?0xccc9c0:0xe3e2dd)
      for(let s of [-1,1]){
        metal(u+s*(pitch-.038)*.5,y0+.5*opening,v+.022,.037,opening,.058,steel)
        metal(u,y0+.5*opening+s*(opening-.075)*.5,v,.99*pitch,.073,.112,steel)
        if(!q||s!==(j===1?1:-1))continue
        const x=u+s*(pitch*.5-.149)
        pipe(x,y0+1.16,v+.124,.038,1.672,.038,0xcbcbcb)
        for(const lvl of [.414,1.898])pipe(x,y0+lvl,v+.076,.038,.108,.038,steel,0,half)
      }
      if(q){
        box(u,y0+1.13,back+.256,pitch*.64,1.144,.451,0x41485d)
        gleam(u,y0+1.51,back+.49,pitch*.52,.181,.018,0x919fff)
        gleam(u,y1-.041,z-1.05,.611,.039,.105,0xd4f1ff)
      }
    }
    if(rank!==2){
      const scale=rank===1?.37:1,r1=rank?.188:.305
      const hollow=S.light.material(5,null,[.045,.083,.178])
      for(const [word,l,y,w,t]of [['WONDERLAND',0,r1,3.86,.476],['OBAKE',0,r1+.443,2.53,.521],['ガスパビリオン',0,r1+1.052,1.198,.153],['おばけワンダーランド',0,r1-.19,1.861,.153]]){
        const x=center+l*scale,py=y1+y*scale
        print(word,V(x,py-.015*scale,z+.072),forward,(w+.065)*scale,(t+.027)*scale,.093,hollow)
        print(word,V(x,py,z+.175),forward,w*scale,t*scale,.036,t<.16?brilliant:aqua)
      }
      for(let t of [-1,1]){
        const x=center+t*1.738*scale
        metal(x,y1+.007,z+.158,.116,.099,.326,deep)
        lens(x,y1+.044,z+.298,.104,.055,.026,0xc2d1ee,0,-1.062)
        beam(x,y1+.204,z+.413,.164,[.372,.565,.996],2.249,.396,[0,.721,-.694])
      }
    }
    beam(center,y1-.35,z-.658,.74*(b-a),[1.698,2.594,6.646],4.691,1.174,[0,-.72,-.484],.921)
    beam(center,y1-.221,z+.314,.684*(b-a),[.361,.879,3.14],6.248,.914,[0,-.721,.599])
    beam(center,1.692,z+1.381,.719*(b-a),[.311,.798,2.285],4.36,1.162,[0,.369,-.912])
    if(!rank){
      beam(center,1.631,back+.944,1.187,[2.427,4.389,7.198],3.352,.671,[0,-.314,-.981],.677)
      for(const x of [-1.28,-.674,.674,1.28]){
        metal(center+x,2.386,back+.054,.068,3.332,.098,0x596679)
        gleam(center+x,2.644,back+.109,.027,2.317,.023,0x3780db)
      }
    }
    for(const [s,u]of [[-1,left],[1,right]]){
      const a=u+s*.073
      const v=rank===2?18.441:17.155
      metal(a,y0+.077,v,.211,.166,.351,deep)
      gleam(a,y0+.183,v,.191,.042,.236,0x808bff)
      beam(a,y0+.24,v,.226,[.023,.392,4.667],7.361,.903,[-.18*s,.974,-.18])
    }
  }
  entry(-11.968,-3.72,-9.863,9.749,14.661,0)
  entry(.79,4.034,2.334,9.062,15.068,1)
  entry(10.006,12.473,11.37,10.91,15.024,2)
  for(const [u,z,x,v] of [[-14,14.609,-12.154,17.682],[-12.154,17.682,-11.912,14.663],[-4.143,14.663,-3.484,17.671],[-3.484,17.671,.219,17.666],[.219,17.666,.834,15.069],[4.072,15.071,5.446,17.671],[5.446,17.671,6.018,14.622],[7.711,14.623,9.486,19.633],[9.486,19.633,10.021,15.051],[12.472,15.056,13.219,19.566],[13.219,19.566,14.391,14.637]])block(u,z,x,v,.226)
  glass.add();gleam.add()
}

// 帯が並ぶ各列は点群の支点を結んだもの。支点の高さ、ねじれの経過と明暗は動画をもとに近似。
function ribbons(S,block){
  const {metal,pipe,lens,beam}=S
  const h1=[-13.117,21.588,4.932],h2=[-9.63,21.703,5.047],h3=[-6.14,24.409,4.178]
  const left=[[-13.117,24.764,4.372],[-10.61,24.754,5.123],[-6.987,27.607,3.89]]
  const out=[...left,[-2.611,28.135,4.835],[.38,28.135,3.953],[1.412,28.135,3.953],[5.32,28.135,5.231],[6.414,28.135,5.231],[10.371,28.135,3.964],[12.881,28.135,3.964]]
  const inner=[h1,h2,h3,[-1.485,24.456,4.787],[.056,24.456,4.787],[3.025,24.456,3.947],[4.069,24.456,3.947],[7.579,24.456,5.089],[9.05,24.456,5.089],[13.989,24.489,4.451]]
  const ribbons=ornament(S,'前庭のねじれ帯',brushed(S,[1,1,1],'','result+=atmosphere(reflect(-view,n))*(.092+.244*pow(1.-sat(abs(dot(n,view))),2.))*(1.-power*.81);',10,true))
  for(const [x,z,h]of [...out,...inner]){
    const y=flameGround(S.world(x,0,z)[0],S.world(x,0,z)[2])||0
    pipe(x,(y+h)*.5+.106,z,.133,h-y+.212,.133,rail)
    pipe(x,h+.235,z,.146,.071,.146,deep)
    pipe(x,h+.281,z,.074,.063,.074,steel)
    pipe(x,y+.077,z,.213,.154,.213,rail)
    for(const k of [.045,.107])pipe(x,y+k,z,.218,.017,.218,steel)
    block(x,z,x,z,.231)
    metal(x,h-.569,z,.195,.082,.177,deep)
    metal(x,h-.6,z-.21,.089,.066,.327,rail)
    metal(x,h-.598,z-.349,.322,.046,.213,rail,0,-.551)
    lens(x,h-.628,z-.328,.292,.015,.183,0xf4faff,0,-.551)
    if(z<25)beam(x,h-.692,z-.344,.191,[1.016,1.272,1.982],5.223,.542,[0,-.875,-.412])
  }
  for(let i=0;i<out.length;i++){
    const [u,v,h]=inner[i],[x,z,k]=out[i]
    pipe.bar(V(x,k,z),V(u,h,v),.078,rail)
    const side=e=>[x+(u-x)*e,z+(v-z)*e,k+(h-k)*e]
    if(i===0)continue
    const width=Math.hypot(out[i-1][0]-x,out[i-1][1]-z)
    if(width<1.97)continue
    const [r,s,l]=out[i-1],[a,b,c]=inner[i-1]
    const n=i===1?13:16
    for(let j=0;j<n;j++){
      const f=(j+.5)/n,g=f
      const [x1,z1,y1]=side(g)
      const x0=r+(a-r)*f,z0=s+(b-s)*f,y0=l+(c-l)*f
      const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz)
      const sag=Math.min(y1-2.771,y0-2.688,1.261,.214*length+.138+.288*Math.sin(Math.PI*f))
      const point=(t,d)=>{
        const theta=Math.PI*t*(i%2===0?1:-1)+.041*j
        const h=.088*(d-.5)
        const x=x0+t*dx,z=z0+t*dz
        const y=y0+(y1-y0)*t-sag*(1-Math.pow(2*t-1,2))
        return [x-h*dz/length*Math.cos(theta),y+h*Math.sin(theta),z+h*dx/length*Math.cos(theta)]
      }
      ribbons.grid(18,1,point,j%2===0?0xdbdadd:0xc4c2c5)
      metal(x1,y1-.021,z1,.097,.105,.097,steel)
    }
  }
  ribbons.end()
}
function podium(S,block){
  const {box,metal,pipe,beam}=S
  const deck=brushed(S,[.716,.694,.641],`
    vec2 pGas=localP.xz/vec2(.581,.862);
    vec2 pxGas=max(fwidth(pGas),vec2(.0002));
    vec2 edgeGas=abs(fract(pGas)-.5);
    float lineGas=max(0.,1.-min(edgeGas.x/(.004+pxGas.x),edgeGas.y/(.004+pxGas.y)));
    base*=.952+.086*sampleGrit.g-.26*lineGas*min(1.,.009/max(.001,.5*(pxGas.x+pxGas.y)));
  `)
  const rect=(x,z,w,d,y1,y2)=>[[x,y1,z],[x+w,y1,z],[x+w,y2,z+d],[x,y2,z+d]]
  sheet(S,rect(-14.077,11.16,28.499,13.75,walk(11.16),front),deck,.688,'待機列の床')
  for(let i=0;i<4;i++){
    const z=24.91+.3255*i,y=(4-i)*front*.25
    sheet(S,rect(-14.077,z,7.154,.3255,y,y),deck,y+.006)
    for(const off of [.04,.057,.074])metal(-10.49,y+.002,z+.3255-off,7.117,.004,.011,rail)
  }
  const around=(x,z,y,u,v,h,div=1)=>{
    for(let j=0;j<=div;j++){
      const t=j/div,w=x+t*(u-x),p=z+t*(v-z),r=y+(h-y)*t
      pipe(w,r+.441,p,.043,.885,.043,0xc3c5c9)
      pipe(w,r+.036,p,.099,.073,.099,0x898e93)
    }
    for(const s of [.681,.896])pipe.bar(V(x,y+s,z),V(u,h+s,v),.045,0xd3d6d7)
    block(x,z,u,v,.185)
  }
  for(const x of [-14.041,-6.961]){
    around(x,24.36,walk(24.36),x,24.913,front)
    around(x,24.91,front,x,26.212,.01)
    around(x,26.214,.01,x,26.59,.01)
  }
  for(const x of [-12.12,-8.915])studs(S,x,24.12,walk(24.12)+.002,8,1)
  // 隅角の蛇籠。水平と縦の溶接金網の奥に割栗石。
  box(-5.2,.687,25.223,3.211,1.374,.609,0x5c5957)
  block(-6.866,25.52,-3.464,25.52,.196)
  block(-3.518,24.917,-3.518,25.53)
  const pebble=ornament(S,'蛇籠と基壇の砕石',S.light.material(5,null,[1,1,1],true))
  let state=41719
  const r=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296
  const grey=[0x69645d,0x857a6d,0x726d66,0x47443e,0x6f6764,0x898484,0x585453]
  for(let j=0;j<9;j++)for(let i=0;i<19;i++){
    const x=-6.69+i*.164+.054*r(),y=.074+j*.151+.052*r()
    for(let v of [24.919,25.528])pebble.bead(x,y,v,.093,.061+r()*.066,.094,grey[Math.floor(7*r())],r(),5,r())
  }
  for(let v of [24.809,25.633]){
    for(let j=0;j<=14;j++)metal(-5.209,.023+j*.097,v,3.282,.012,.012,rail)
    for(let j=0;j<=33;j++)metal(-6.812+.098*j,.698,v,.011,1.37,.014,rail)
  }
  const x0=-3.26,x1=10.221
  sheet(S,[[x0,.004,24.955],[x1,front,24.955],[x1,front,27.864],[x0,.004,27.864]],deck,.136,'前庭へ上る横断スロープ')
  sheet(S,rect(x1,24.91,4.19,2.965,front,front),deck,front+.01)
  for(const v of [24.978,27.823]){
    around(x0,v,0,x1,v,front,10)
    if(v>27)around(x1,v,front,14.387,v,front,3)
  }
  around(14.393,27.82,front,14.393,14.62,walk(14.62),11)
  around(-14.037,24.371,walk(24.371),-14.037,14.69,walk(14.69),7)
  // 簡易列整理用のチェーンと支柱。行き止まりを作らず両端を開ける。
  for(let j=0;j<3;j++){
    const v=19.767+j*1.986,x0=-4.953+j*.291
    const y=walk(v)
    for(let i=0;i<7;i++){
      const x=x0+i*1.853
      pipe(x,y+.027,v,.277,.054,.277,deep)
      pipe(x,y+.487,v,.037,.927,.037,0xc5c6c6)
      pipe(x,y+.953,v,.056,.114,.056,rail)
      if(!i)continue
      const f=t=>V(x-1.853+1.853*t,y+.949-.176*4*t*(1.-t),v)
      for(let k=0;k<7;k++)pipe.bar(f(k/7),f((k+1)/7),.016,0xf0efec)
    }
    block(x0,v,x0+11.118,v,.139)
  }
  // 現地で斜めに並ぶ異径パイプ。管口の暗色は穴の内側に下げる。
  const A=axis(S,-4.305,27.613,11.856,29.19)
  const cap=incandescent(S.light,[.991,.969,.913],2.385,1.062)
  A.print('GAS PAVILION',A.len*.5,.96,.018,12.164,1.086,.151,cap)
  const pipeRing=ornament(S,'亜鉛めっき管の小口')
  const shrubs=ornament(S,'基壇周囲の低木',S.light.material(5,null,[1,1,1],true))
  const y=1.016
  for(let i=0;i<71;i++){
    const s=(i+.5)*A.len/71
    for(let j=0;j<3;j++){
      const point=A.p(s+(j%2===1?.096:0),0,.087+.198*j)
      const x=point.x,z=point.z,d=.094+.041*r()
      let h=j===0?.86+.113*r():.267+(.712-.136*j)*r()
      h=Math.min(h,.93)
      pipe(x,(h-.066)*.5,z,d*2,h-.054,d*2,[0x727378,0x50535a,0x99999e][Math.floor(3*r())])
      S.disk(x,h-.054,z,d*1.86,.01,d*1.86,deep)
      pipeRing.grid(11,3,(u,v)=>{
        const t=u*2*Math.PI,o= v>.5?.937:1
        return [x+Math.cos(t)*d*o,h-(v===0?.076:v===1?.063:0),z+Math.sin(t)*d*o]
      },0x9c9da3,true)
    }
    if(i%3===1)A.metal(s,.539,-.046,.027,.983,.037,steel)
    const p=A.p(s,0,.711)
    pebble.bead(p.x,.076,p.z,.137,.075+.061*r(),.141,grey[Math.floor(7*r())],r(),6)
    if((i>=4&&i<19)||(i>24&&i<33)||(i>50&&i<62))for(let n=0;n<9;n++){
      const t=n*.694+r()*.031,h=.112+r()*.424
      const col=[0x2a4b22,0x677438,0x426422,0x4e8035][n%4]
      shrubs.bead(p.x+.117*Math.sin(t),h*.54,p.z+.113*Math.cos(t),.069,h*.539,.052,col,.753*(r()-.5),5,.883*(r()-.5))
    }
  }
  for(let i=0;i<4;i++){
    const t=(i+.5)*A.len/4
    A.beam(t,y,.349,3.414,[1.148,1.036,.825],3.611,.825,[0,-.779,.588])
  }
  block(-4.326,28.377,11.75,29.994,.317)
  block(-4.408,27.688,-4.336,28.377,.223)
  block(11.856,29.189,11.761,29.997,.231)
  pebble.end();pipeRing.end();shrubs.end()
}
export function flame(S,block){
  const cloth=satin(S)
  parts(S,{cloth})
  frames(S,block,cloth)
  podium(S,block)
  ribbons(S,block)
}
