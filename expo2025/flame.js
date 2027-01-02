import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {V,forward,parts,sheet,brushed,axis,studs,meshBatch} from './join.js'
import {ornament} from './ornament.js'
import {gasName} from './ext-l-gas-name.js'

const steel=0x96999f,deep=0x2a2b35,post0=0x62676d,rail=0x41434a,white=0xebeae3,half=Math.PI/2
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
  if(v<=27.86&&v>=25.16&&u> -3.26)return front*sat((u+3.26)/13.481)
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
// 入口の「OBAKE WONDERLAND」。公式VR 525（方位111.5度）から字ごとの位置、傾き、太さを読み、丸い線の字を立体の面で作る。画像は使わない。
// 右端の「E」「RLAND」は飾りの布に隠れるため、見える字と同じ太さで並べた（未確認）。
const strokes={O:'M.5 .06Q.06 .06 .06 .5T.5 .94T.94 .5T.5 .06',B:'M.1 .04V.96M.1 .08H.5Q.9 .1 .86 .3Q.8 .48 .3 .49Q.94 .5 .92 .74Q.9 .94 .1 .93',A:'M.04 .96L.42 .04H.58L.96 .96M.24 .66H.76',K:'M.1 .04V.96M.9 .06L.2 .52L.92 .95',
    E:'M.92 .06H.1V.94H.92M.1 .5H.76',W:'M.02 .02L.26 .95L.5 .3L.72 .95L.98 .06',N:'M.08 .96V.06L.92 .94V.04',D:'M.1 .06V.94H.4Q.92 .9 .92 .5T.4 .06H.1',R:'M.1 .96V.06H.5Q.92 .1 .88 .32Q.84 .54 .14 .54M.44 .54L.94 .95',L:'M.1 .04V.94H.92'}
// [字,左,上,幅,高さ,傾き,線の太さ]。単位は写真の画素。
const logo=[['O',378,186,92,94,-.03,33],['B',502,184,64,98,.02,31],['A',588,182,68,98,.02,29],['K',676,186,62,96,.03,31],['E',762,190,58,94,.05,31],
    ['W',274,296,108,98,.05,31],['O',402,328,48,56,.02,23],['N',474,326,44,58,.03,21],['D',540,328,42,56,.01,21],['E',602,328,38,56,.01,21],['R',660,327,42,57,-.01,21],['L',722,326,36,56,-.02,21],['A',776,322,46,58,-.03,21],['N',842,318,46,58,-.05,21],['D',910,312,48,60,-.06,21]]
function strokePoints(d){
  const lines=[];let buf=[],p=[0,0],line=null,c=null,last=null
  for(const m of d.matchAll(/([MLHVQTCZ])|(-?\d*\.?\d+)/g)){
    if(m[1]){c=m[1];last=c==='T'||c==='Q'?last:null;buf=[];continue}
    buf.push(+m[2])
    const need={M:2,L:2,H:1,V:1,Q:4,T:2,C:6}[c];if(buf.length<need)continue
    const v=buf;buf=[]
    if(c==='M'){p=v;line=[p];lines.push(line);c='L';last=null;continue}
    if(c==='H'||c==='V'||c==='L'){p=c==='H'?[v[0],p[1]]:c==='V'?[p[0],v[0]]:v;line.push(p);last=null;continue}
    const a=p,ctrl=c==='Q'?[v[0],v[1]]:c==='T'?(last?[2*p[0]-last[0],2*p[1]-last[1]]:p):[v[0],v[1]],e=v.slice(-2)
    for(let i=1;i<=9;i++){const t=i/9,u=1-t
      line.push(c==='C'?[0,1].map(k=>u*u*u*a[k]+3*u*u*t*v[k]+3*u*t*t*v[k+2]+t*t*t*v[k+4]):[0,1].map(k=>u*u*a[k]+2*u*t*ctrl[k]+t*t*e[k]))}
    p=e;last=c==='C'?null:ctrl
  }
  return lines
}
function obakeLogo(S,at,scale){
  const mat=S.light.material(10,null,[1,1,1],true);mat.side=T.DoubleSide
  mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))','result=max(result,base*.72*max(night,smoothstep(.022,.792,after)));if(any(isnan(result))')
  // 角と端だけを丸で埋める。
  const o=ornament(S,'ガスパビリオン・OBAKE WONDERLAND',mat),stops=[[0,0xa6d3f2],[.32,0x62aeea],[.62,0x79bcec],[1,0xd3e8f4]]
  const shade=t=>{t=sat(t);let i=0;while(i<2&&t>stops[i+1][0])i++;const [a,p]=stops[i],[b,q]=stops[i+1],k=(t-a)/(b-a);return [16,8,0].reduce((s,h)=>s|Math.round((p>>h&255)*(1-k)+(q>>h&255)*k)<<h,0)}
  const draw=(points,width,depth,tint)=>{
    const r=width/2,put=(x,y)=>at((x-606)*scale,(345-y)*scale,depth)
    points.forEach(([x,y],i)=>{
      const q0=points[i-1],q1=points[i+1],a0=q0&&q1?Math.atan2(y-q0[1],x-q0[0])-Math.atan2(q1[1]-y,q1[0]-x):9
      if(Math.cos(a0)<.985||!q0||!q1)o.grid(14,1,(t,l)=>put(x+l*r*Math.cos(t*2*Math.PI),y+l*r*Math.sin(t*2*Math.PI)),(t,l)=>tint(y+l*r*Math.sin(t*2*Math.PI)),true)
      if(!i)return
      const [u,v]=points[i-1],q=Math.hypot(x-u,y-v)||1,nx=-(y-v)/q*r,ny=(x-u)/q*r
      o.grid(2,1,(t,l)=>put(u+(x-u)*l+nx*(2*t-1),v+(y-v)*l+ny*(2*t-1)),(t,l)=>tint(v+(y-v)*l+ny*(2*t-1)))
    })
  }
  const flick=strokePoints('M243 291Q262 284 280 300')[0]
  const list=logo.map(([k,x,y,w,h,turn,t],i)=>[strokePoints(strokes[k]).map(line=>line.map(([a,b])=>{const u=(a-.5)*w,v=(b-.5)*h,c=Math.cos(turn),s=Math.sin(turn);return [x+w/2+u*c-v*s,y+h/2+u*s+v*c]})),t,i<5?[168,300]:[282,408]])
  for(const [lines,t,[a,b]]of list)for(const l of lines){draw(l,t+22,0,()=>0x10161f);draw(l,t,a===168?.012:.018,y=>shade((y-a)/(b-a)))}
  draw(flick,34,0,()=>0x10161f);draw(flick,13,.018,y=>shade((y-282)/126))
  o.end()
}
function frames(S,block,cloth){
  const {box,metal,pipe,beam,lens,print}=S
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
  function entry(left,right,cx,yTop,z,rank){
    const y0=walk(z),opening=rank===0?3.768:rank===1?2.458:2.357
    const y1=opening+y0
    const sides=y=>[left+(cx-left)*(y-y0)/(yTop-y0),right+(cx-right)*(y-y0)/(yTop-y0)]
    const [a,b]=sides(y1),center=(a+b)*.5
    // 上部の押縁。透明ガラス、開いた扉と奥の室は hall-w03.js が同じ区画と一緒に作る。
    const top=V(cx,yTop,z+.017)
    const h=y1+.356*(yTop-y1)
    const [al,ar]=sides(h)
    metal((al+ar)/2,h,z+.018,ar-al,.067,.093,rail)
    metal(center,y1,z+.029,b-a,.103,.144,rail)
    for(const [s,u,v] of [[-1,left,a],[1,right,b]]){
      metal.bar(V(u,y0,z+.025),top,.088,steel)
      sheet(S,[[u,y0,z-.008],[v,y0,z-.008],[v,y1,z-.008]],S.light.material(5,null,[.785,.773,.743]))
      metal(v,opening*.5+y0,z+.008,.088,opening,.158,steel)
      block(u,z,v,z,.232)
    }
    block(left,z,right,z,.216)
    if(rank!==2){
      const scale=rank===1?.37:1,r1=rank?.188:.305
      const hollow=S.light.material(5,null,[.045,.083,.178])
      // 上下の小さな字は白、縁は黒。中央の題字は線の太い絵文字なので、字ごとの面で作る。
      const k=.0056*scale,mid=y1+(r1+.29)*scale
      obakeLogo(S,(x,y,d)=>V(center+x,mid+y,z+.12+d),k)
      for(const [word,y,w,t]of [['ガスパビリオン',1.18,1.198,.153],['おばけワンダーランド',-.476,1.861,.153]]){
        const py=mid+y*scale
        print(word,V(center,py-.015*scale,z+.072),forward,(w+.065)*scale,(t+.027)*scale,.093,hollow)
        print(word,V(center,py,z+.175),forward,w*scale,t*scale,.036,brilliant)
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
  gleam.add()
}

// 帯が並ぶ各列は点群の支点を結んだもの。支点の高さ、ねじれの経過と明暗は動画をもとに近似。
function ribbons(S,block){
  const {metal,pipe,lens,beam}=S
  // 柱の頂の高さは、360度実写523・525・667の3地点で立ち位置を解き直して測った（同じ柱の差は0.1〜0.2m）。
  // 頂が木の梁に隠れて測れない -10.61 の1本だけは、見える所（4.0m）より上を隣と同じ高さにした。
  const top=a=>a.map(([x,z,h])=>[x,z,h-.31])
  const out=top([[-13.117,24.764,2.66],[-10.61,24.754,4.65],[-6.987,27.607,4.63],[-2.611,28.135,3.08],[.38,28.135,4.69],[1.412,28.135,3.2],[5.32,28.135,2.66],[6.414,28.135,4.14],[10.371,28.135,3.5],[12.881,28.135,4.62]])
  const inner=top([[-13.117,21.588,2.8],[-9.63,21.703,4.64],[-6.14,24.409,2.7],[-1.485,24.456,4.08],[.056,24.456,3.74],[3.025,24.456,4.48],[4.069,24.456,3.78],[7.579,24.456,4.7],[9.05,24.456,3.45],[13.989,24.489,4.14]])
  // 斜めの支え棒の向き（柱の足から見て、棒の足がある側）。0は写真で見えない柱で、棒を置かない。
  const lean=[[0,0,-1,1,-1,1,-1,1,-1,1],[0,0,1,-1,1,-1,1,-1,1,1]]
  const ribbons=ornament(S,'前庭のねじれ帯',brushed(S,[1,1,1],'','result+=atmosphere(reflect(-view,n))*(.092+.244*pow(1.-sat(abs(dot(n,view))),2.))*(1.-power*.81);',10,true))
  const post=(x,z,h,side)=>{
    if(!side)return
    const g=(a,b)=>flameGround(S.world(a,0,b)[0],S.world(a,0,b)[2])||0,w=x+side*1.02
    metal.bar(V(w,g(w,z)+.01,z+.13),V(x-side*.09,h+.62,z+.13),.052,post0)
    pipe(w,g(w,z)+.03,z+.13,.15,.05,.15,rail)
  }
  out.forEach(([x,z,h],i)=>post(x,z,h,lean[0][i]));inner.forEach(([x,z,h],i)=>post(x,z,h,lean[1][i]))
  // 奥の細い柱（523と525の交点。頂は約3.3m）
  pipe(-.33,1.93,15.61,.12,2.74,.12,rail);post(-.33,15.61,2.99,-1);block(-.33,15.61,-.33,15.61,.16)
  for(const [x,z,h]of [...out,...inner]){
    const y=flameGround(S.world(x,0,z)[0],S.world(x,0,z)[2])||0
    pipe(x,(y+h)*.5+.106,z,.205,h-y+.212,.205,post0)
    pipe(x,h+.235,z,.212,.071,.212,deep)
    pipe(x,h+.281,z,.074,.063,.074,steel)
    pipe(x,y+.077,z,.213,.154,.213,rail)
    for(const k of [.045,.107])pipe(x,y+k,z,.218,.017,.218,steel)
    block(x,z,x,z,.28)
    metal(x,h-.569,z,.195,.082,.177,deep)
    metal(x,h-.6,z-.21,.089,.066,.327,rail)
    metal(x,h-.598,z-.349,.322,.046,.213,rail,0,-.551)
    lens(x,h-.628,z-.328,.292,.015,.183,0xf4faff,0,-.551)
    if(z<25)beam(x,h-.692,z-.344,.191,[1.016,1.272,1.982],5.223,.542,[0,-.875,-.412])
  }
  for(let i=0;i<out.length;i++){
    const [u,v,h]=inner[i],[x,z,k]=out[i]
    // 帯の端を留める綱。柱と柱の間で垂れる（360度実写523で、中央が弦より約0.6m低い）。
    const slack=Math.min(.6,.45*Math.abs(h-k)),side=e=>[x+(u-x)*e,z+(v-z)*e,k+(h-k)*e-slack*4*e*(1-e)],rope=e=>{const a=side(e);return V(a[0],a[2],a[1])}
    for(let j=0;j<10;j++)pipe.bar(rope(j/10),rope((j+1)/10),.03,0xb9bdc0)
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
      const sag=Math.min(Math.max(.05,Math.min(y1,y0)-2.24),1.261,.214*length+.138+.288*Math.sin(Math.PI*f))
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
  const deck=brushed(S,[.610,.650,.700],`
    vec2 pGas=localP.xz/vec2(.581,.862);
    vec2 pxGas=max(fwidth(pGas),vec2(.0002));
    vec2 edgeGas=abs(fract(pGas)-.5);
    float lineGas=max(0.,1.-min(edgeGas.x/(.004+pxGas.x),edgeGas.y/(.004+pxGas.y)));
    base*=.952+.086*sampleGrit.g-.26*lineGas*min(1.,.009/max(.001,.5*(pxGas.x+pxGas.y)));
  `)
  const rect=(x,z,w,d,y1,y2)=>[[x,y1,z],[x+w,y1,z],[x+w,y2,z+d],[x,y2,z+d]]
  sheet(S,rect(-14.077,14.6,28.499,10.31,walk(14.6),front),deck,.688,'待機列の床')
  // 扉より奥は、膜の外に残る谷と両脇だけに床を敷く。館内の二重床とは重ねない。
  for(const edge of [[[-14.077,11.16],[-13.5,11.16],[-13,13.3],[-12.5,14.6],[-14.077,14.6]],[[-4.35,11.78],[-1.58,11.78],[-.65,13.3],[.5,14.6],[-2.6,14.6],[-3.7,13.3]],[[5.6,11.16],[7.1,11.16],[7.5,13.3],[7.95,14.6],[4.05,14.6],[4.65,13.3],[5.45,11.78]],[[13.02,11.16],[14.422,11.16],[14.422,14.6],[13.1,14.6]]])
    sheet(S,edge.map(([x,z])=>[x,walk(z),z]),deck,.6)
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
  for(const x of [-6.961]){
    around(x,24.36,walk(24.36),x,24.913,front)
    around(x,24.91,front,x,26.212,.01)
    around(x,26.214,.01,x,26.59,.01)
  }
  for(const x of [-12.12,-8.915])studs(S,x,24.12,walk(24.12)+.002,8,1)
  // 隅角の蛇籠。水平と縦の溶接金網の奥に割栗石。
  const pebble=ornament(S,'蛇籠と基壇の砕石',S.light.material(5,null,[1,1,1],true))
  let state=41719
  const r=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296
  const grey=[0x69645d,0x857a6d,0x726d66,0x47443e,0x6f6764,0x898484,0x585453]
  // 石積みのかご。中の石は見える面だけに置く。hide は、その高さより下が床に隠れる側 [負の側, 正の側]。
  const gabion=(x,z,u,v,H,W,hide,fence)=>{
    const G=axis(S,x,z,u,v),n=Math.floor(G.len/.164),rows=Math.round(H/.145),up=(H-.06)/rows
    G.box(G.len/2,H/2-.03,0,G.len-.12,H-.1,W*2-.12,0x4c4a48)
    block(x,z,u,v,W*2+.02)
    const stone=(u,y,v,wide)=>{const p=G.p(u,0,v);pebble.bead(p.x,y,p.z,wide?.094:.07,.058+r()*.05,wide?.07:.094,grey[Math.floor(7*r())],r(),5,r())}
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const u=.08+i*.164+.05*r(),y=.075+j*up+.04*r()
      for(const e of [0,1])if(y>hide[e])stone(u,y,e?W-.05:.05-W,false)
      if(j<3)stone(u,H-.06+.03*r(),-.17+.17*j,true)
    }
    for(let j=0;j<rows;j++)for(let i=0;i<4;i++)for(const u of [.03,G.len-.03])stone(u,.075+j*up,-.21+.14*i,true)
    for(const v of [-W-.02,W+.02]){
      for(let j=0;j<=14;j++)G.metal(G.len/2,.02+j*(H-.02)/14,v,G.len,.007,.007,rail)
      for(let j=0;j<=G.len/.1014;j++)G.metal(j*.1014,H/2,v,.007,H,.007,rail)
    }
    for(const u of [0,G.len]){
      for(let j=0;j<=14;j++)G.metal(u,.02+j*(H-.02)/14,0,.007,.007,W*2,rail)
      for(let j=0;j<=6;j++)G.metal(u,H/2,-W+j*W/3,.007,H,.007,rail)
    }
    // 上の金網の柵
    const lines=Math.round(fence/.075)
    for(let j=0;j<=lines;j++)G.metal(G.len/2,H+.02+j*(fence-.02)/lines,-.05,G.len,.008,.008,0x8c9094)
    for(let j=0;j<=G.len/.151;j++)G.metal(j*.151,H+fence/2,-.05,.008,fence,.008,0x8c9094)
  }
  // 階段の西（360度実写525と526）、階段の東から正面全体（523と525）、東の縁（523と667）。高さは3本とも約1.45m。
  gabion(-14.75,28.3,-14.75,21.2,1.45,.30,[-1,.45],.24)
  gabion(-6.62,24.91,10,24.91,1.45,.26,[.55,-1],.23)
  gabion(14.72,14.7,14.72,28.05,1.45,.26,[-1,.45],.43)
  // 階段の東の足元の低いかごと、石の天板
  box(-6.75,.24,26.62,.54,.48,.54,0x4c4a48)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(const e of [-1,1]){
    pebble.bead(-6.95+i*.135,.07+j*.115,26.62+e*.26,.07,.055+r()*.03,.05,grey[Math.floor(7*r())],r(),5,r())
    pebble.bead(-6.75+e*.26,.07+j*.115,26.42+i*.135,.05,.055+r()*.03,.07,grey[Math.floor(7*r())],r(),5,r())
  }
  box(-6.75,.505,26.62,.74,.05,.72,0xa9adb0)
  block(-7.02,26.62,-6.48,26.62,.54)
  const x0=-3.26,x1=10.221
  sheet(S,[[x0,.004,25.18],[x1,front,25.18],[x1,front,27.864],[x0,.004,27.864]],deck,.136,'前庭へ上る横断スロープ')
  sheet(S,rect(x1,24.91,4.19,2.965,front,front),deck,front+.01)
  for(const v of [25.24,27.823]){
    around(x0,v,0,x1,v,front,10)
    if(v>27)around(x1,v,front,14.387,v,front,3)
  }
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
  // 管の列と館名の字の位置は、360度実写523と667の足元と両端から読んだ（管は長さ約8m、館名の字は高さ約0.8mで管の上）。
  const A=axis(S,3.5,29.4,11.55,30.2)
  // 植え床の土。手前の縁は石の列。階段の東の小さい床と、斜路の前の長い床の2つ。
  const front2=u=>30.15+.09*(u-3.5),soil=brushed(S,[.170,.135,.105],'base*=.62+.76*sampleGrit.g;')
  sheet(S,[[-2.9,.05,28.02],[14.4,.05,28.02],[14.4,.05,front2(14.4)],[-2.9,.05,front2(-2.9)]],soil,.09,'植え込みの土')
  sheet(S,[[-6.35,.05,25.22],[-4.5,.05,25.22],[-4.3,.05,27.7],[-6.2,.05,27.9]],soil,.09,'植え込みの土')
  const cap=incandescent(S.light,[.991,.969,.913],2.385,1.062)
  // 字の下端は管の上。高さは360度実写523の仰角と距離から求めた。
  const name=gasName(cap,S.light.material(5,null,[.394,.401,.395]))
  name.position.copy(A.p(A.len*.5-.11,.66,.1));name.rotation.y=Math.atan2(A.face.x,A.face.z);S.g.add(name)
  const pipeRing=ornament(S,'亜鉛めっき管の小口')
  // 植え込み。株の位置と丈は360度実写523・525・667の交点（株の形は草木の担当Sの部品へ差し替えられる）。
  // 低木は担当Sの ext-common-s-gas-bed.js が描く。ここは後の小石の並びを変えないため、乱数だけを進める。
  for(let i=0;i<30;i++)r()
  for(const [a,b,f]of [[-2.9,14.4,front2],[-6.2,-4.3,()=>27.85]])for(let u=a;u<b;u+=.17)for(let j=0;j<4;j++)pebble.bead(u+.1*r(),.06+.05*r(),f(u)-.08-.17*j+.06*r(),.075+.06*r(),.055+.05*r(),.075+.05*r(),grey[Math.floor(7*r())],r(),6,r())
  const y=.51
  for(let i=0;i<52;i++){
    const s=(i+.5)*A.len/52
    for(let j=0;j<3;j++){
      const point=A.p(s+(j%2===1?.096:0),0,.33-.165*j)
      const x=point.x,z=point.z,d=.078+.026*r()
      const h=j===0?.46+.16*r():.54+.11*r()
      pipe(x,(h-.066)*.5,z,d*2,h-.054,d*2,[0x727378,0x50535a,0x99999e][Math.floor(3*r())])
      S.disk(x,h-.054,z,d*1.86,.01,d*1.86,deep)
      pipeRing.grid(11,3,(u,v)=>{
        const t=u*2*Math.PI,o= v>.5?.937:1
        return [x+Math.cos(t)*d*o,h-(v===0?.076:v===1?.063:0),z+Math.sin(t)*d*o]
      },0x9c9da3,true)
    }
    if(i%3===1)A.metal(s,.27,-.12,.027,.5,.037,steel)
  }
  for(let i=0;i<4;i++){
    const t=(i+.5)*A.len/4
    A.beam(t,y,.349,3.414,[1.148,1.036,.825],3.611,.825,[0,-.779,.588])
  }
  block(3.5,29.4,11.55,30.2,.8)
  block(-2.9,28.6,14.4,28.6,.5)
  pebble.end();pipeRing.end()
}
const rearGable=[[2.71,-.011,-18.31],[-11.88,-.011,-18.21],[-11.88,2.75,-18.21],[-11.22,3.96,-18.21],[-6.2,15.87,-18.23],[-6.17,15.93,-18.23],[1.77,4.38,-18.3],[2.71,3.27,-18.31]]
export function flame(S,block){
  const cloth=satin(S),[mm,idx]=S.surfaces.cloth
  // 測量モデルの先頭15面は奥の妻面を3.1m窪ませているが、1階平面図では最後の通り芯に妻壁があり、
  // メイン展示室がそこまで続く。窪みの面を外し、縁の内側の線で妻壁を張る。
  if(idx.slice(0,45).some(i=>mm[i*3+2]>-15000)||idx.slice(45,48).every(i=>mm[i*3+2]<-15000))throw Error('W03 奥の妻面の面番号を再計測してください')
  parts({...S,surfaces:{...S.surfaces,cloth:[mm,idx.slice(45)]}},{cloth})
  sheet(S,rearGable,cloth)
  frames(S,block,cloth)
  podium(S,block)
  ribbons(S,block)
}
