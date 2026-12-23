// ドームAの水の展示。鹿おどし、撥水の傾斜板、池、S字の川、海の円盤を高低順に組む。
// 位置は公式写真2枚の逆投影。平面位置の誤差は0.25m程度、高さは脚と柵を基準に合わせた。
import {baseA,A,glassA,wallsA,levelA,polar} from './hall-w06-plan.js'
import {batch,finish,smoothRing,ribbon} from './hall-w06-kit.js'
const rad=Math.PI/180,enamel=[.875,.885,.885],under=[.60,.63,.64],leg=[.80,.82,.82]
const dir=[Math.cos(38*rad),Math.sin(38*rad)],across=[-dir[1],dir[0]]
export const board={high:[1.12,2.14],top:2.29,low:2.0,length:3.5,half:1.0}
const onBoard=(s,t)=>[board.high[0]-dir[0]*s+across[0]*t,board.high[1]-dir[1]*s+across[1]*t]
const boardHeight=s=>board.top+(board.low-board.top)*s/board.length
const river=[[-1.79,-1.68,.45,1.80],[-1.45,-1.81,.5,1.79],[-1.1,-1.8,.55,1.78],[-.84,-1.54,.55,1.77],[-.55,-1.5,.44,1.76],[-.3,-1.7,.4,1.75],[-.32,-2.03,.4,1.74],[-.5,-2.32,.4,1.73],[-.55,-2.6,.36,1.72],[-.42,-2.76,.3,1.71],[-.25,-2.71,.26,1.71],[-.1,-2.45,.34,1.70],[.1,-2.1,.38,1.69],[.35,-2.05,.38,1.69],[.62,-2.3,.46,1.68],[.78,-2.5,.42,1.67],[1.0,-2.49,.42,1.665],[1.18,-2.42,.3,1.66]]
const source=[[-2.75,-.60,.24,1.87],[-2.78,-.85,.38,1.865],[-2.65,-1.35,.55,1.86],[-2.3,-1.75,.65,1.855],[-1.9,-1.9,.6,1.85],[-1.6,-1.95,.4,1.845]]
const crescent=[[1.3,-1.85,.16,1.19],[1.75,-2.05,.34,1.185],[1.95,-2.35,.46,1.18],[1.9,-2.65,.5,1.175],[1.55,-2.9,.6,1.17],[1.1,-2.98,.75,1.17],[.65,-3.0,.65,1.165],[.35,-3.02,.4,1.16]]
const chute=[[1.06,-2.52,.20,1.65],[.86,-2.32,.17,1.52],[.60,-2.05,.16,1.40],[.36,-1.82,.19,1.33],[.42,-1.55,.24,1.297]]
const lake0=smoothRing([[-1.5,-.94],[-1.95,-.02],[-2.55,1.07],[-2.82,1.19],[-2.94,1.0],[-2.94,.3],[-2.71,-.41],[-2.39,-.77],[-1.95,-.95]],5)
const lake1=smoothRing(Array.from({length:12},(_,i)=>{const a=i*30*rad,u=.62*Math.cos(a),v=.30*Math.sin(a);return [-2.75-.451*u-.893*v,.2+.893*u-.451*v]}),3)
const bigLake=smoothRing([[-1.05,-3.18],[-.92,-2.99],[-.45,-2.92],[.12,-2.95],[.48,-3.12],[.50,-3.36],[.20,-3.53],[-.28,-3.585],[-.74,-3.50],[-1.0,-3.38]],4)
const circle=(X,Y,r,n)=>Array.from({length:n},(_,i)=>[X+r*Math.cos(i*2*Math.PI/n),Y+r*Math.sin(i*2*Math.PI/n)])
export function basin(mobile){
  const G=batch(A,baseA),D=batch(A,baseA),W=batch(A,baseA),L=batch(A,baseA),n=mobile?40:72
  const legs=(pts,h)=>{for(const [X,Y]of pts)if(Math.hypot(X,Y)<3.62)G.tube(leg,[X,0,Y],[X,typeof h==='function'?h(X,Y):h,Y],.008,mobile?4:6)}
  // 池の底。斜路の側面が水盤を囲む。
  G.slab([.69,.715,.715],circle(0,0,glassA,64),.004,0)
  const rim=Array.from({length:76},(_,i)=>polar(glassA-.012,124+261*i/75))
  G.wall([.80,.815,.81],rim,0,(i,p)=>levelA(p[0]*1.02,p[1]*1.02)+.004)
  // 傾斜板。撥水の突起は面の材質で作り、板だけを別の面にする。
  const c=[onBoard(0,-board.half),onBoard(board.length,-board.half),onBoard(board.length,board.half),onBoard(0,board.half)]
  const along=p=>(board.high[0]-p[0])*dir[0]+(board.high[1]-p[1])*dir[1],side=p=>(p[0]-board.high[0])*across[0]+(p[1]-board.high[1])*across[1]
  D.slab(enamel,c,p=>boardHeight(along(p)),.022,enamel,p=>[along(p),side(p)])
  const m=onBoard(.29,0);G.box([.875,.885,.88],m[0],1.115,m[1],.55,2.22,2.0,38)
  for(let i=0;i<4;i++)for(const t of [-.86,0,.86]){const s=.95+i*.80,[X,Y]=onBoard(s,t);legs([[X,Y]],boardHeight(s)-.02);if(i)G.tube(leg,[...onBoard(s-.8,t)].flatMap((v,k)=>k?[boardHeight(s-.8)-.07,v]:[v]),[X,boardHeight(s)-.07,Y],.008,5)}
  // 鹿おどし。逆U管から落ちる水を傾いた管が受ける。
  for(let i=0;i<8;i++){
    const t=(i-3.5)*.246,s=.18,h=boardHeight(s),at=(a,y,b=0)=>{const [X,Y]=onBoard(a,t+b);return [X,h+y,Y]}
    L.pipe([.84,.92,.94],[at(s,0),at(s,.128),at(s+.018,.141),at(s+.040,.141),at(s+.054,.128),at(s+.054,.066)],.0062,mobile?5:8)
    const tilt=.10+.12*((i*.618)%1)
    L.tube([.80,.90,.92],at(s-.01,.046+tilt*.13),at(s+.27,.046-tilt*.13),.013,mobile?6:10)
    G.box([.58,.60,.60],at(s+.12,0)[0],h+.018,at(s+.12,0)[2],.012,.05,.05,38)
    for(const a of [.02,.17,.24])for(const b of [-.02,.02])G.tube([.72,.74,.74],at(s+a,-.012,b),at(s+a,.022,b),.0035,4)
    G.box([.10,.11,.11],at(s+.04,0)[0],h-.004,at(s+.04,0)[2],.05,.004,.05,38)
    for(const a of [.42,.60]){const p=at(a+.05*((i*.38)%1),0,.05);G.box([.80,.815,.815],p[0],boardHeight(a)+.012,p[2],.045,.022,.032,38+i*17)}
    W.tube([.0,.2,(i*.618)%1],at(s+.054,.066),at(s+.054,.03),.0035,5)
    const lane=j=>{const a=.30+1.05*j/7,[X,Y]=onBoard(a,t+.05*Math.sin(j*1.9+i*2.1));return [X,boardHeight(a)+.004,Y]}
    for(let j=0;j<6;j++){const a=lane(j),b=lane(j+1);W.face([.026,0,i*.12],[[a[0]-across[0]*.026,a[1],a[2]-across[1]*.026],[a[0]+across[0]*.026,a[1],a[2]+across[1]*.026],[b[0]+across[0]*.026,b[1],b[2]+across[1]*.026],[b[0]-across[0]*.026,b[1],b[2]-across[1]*.026]],[[j*.15,-1],[j*.15,1],[j*.15+.15,1],[j*.15+.15,-1]],[0,1,0])}
  }
  W.face([0,.3,0],[[.72,-.92],[3.44,-.92],[3.44,.92],[.72,.92]].map(([s,t])=>{const [X,Y]=onBoard(s,t);return [X,boardHeight(s)+.004,Y]}),[[.72,-.92],[3.44,-.92],[3.44,.92],[.72,.92]],[0,1,0])
  const plate=(ring,h,thick=.018)=>G.slab(enamel,ring,h,thick,[.79,.805,.81])
  plate(lake0,1.98);plate(lake1,1.90);plate(bigLake,1.24)
  plate(circle(-2.95,.9,.5,mobile?28:44),1.45);plate(circle(1.25,-1.25,1.0,mobile?44:80),1.28);plate(circle(-1.4,-2.55,.66,mobile?36:60),1.30)
  const leaf=(pts,phase,flow=1)=>{
    const f=ribbon(pts),k=mobile?6:10,N=pts.length*k
    let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
    const cap=t=>{const e=Math.min(t*len/(pts[0][2]*.5),(1-t)*len/(pts.at(-1)[2]*.5));return e<1?Math.sqrt(Math.max(.0004,1-(1-e)**2)):1}
    const at=(t,s,y=0)=>{const p=f(t,(2*s-1)*cap(t));return [p[0],p[1]+y,p[2]]}
    G.grid(N,4,(t,s)=>at(t,s),enamel);G.grid(N,1,(t,s)=>at(t,1-s,-.018),under)
    for(const e of [0,1])G.grid(N,1,(t,s)=>at(t,e,-.018*s),[.78,.795,.80])
    if(flow)W.grid(N,4,(t,s)=>at(.02+.96*t,.5+.42*(s-.5),.004),[.09,0,phase],(t,s)=>[t*len,2*s-1])
    const places=[]
    for(let i=0;i<=len/.36;i++){const t=Math.min(1,.04+i*.36/len),s=i%2?.84:.16;if(t<.97){const p=at(t,s);places.push([p[0],p[2]]);legs([[p[0],p[2]]],p[1]-.02)}}
    return f
  }
  leaf(source,.13);leaf(river,.42);leaf(crescent,.71);leaf(chute,.27)
  for(const [X,Y,r,h,m]of [[1.25,-1.25,.74,1.26,8],[-1.4,-2.55,.47,1.28,6],[-2.95,.9,.33,1.43,4]]){
    const ring=circle(X,Y,r,m);legs(ring,h);ring.forEach((p,i)=>{const q=ring[(i+1)%m];if(Math.hypot(...p)<3.6&&Math.hypot(...q)<3.6)G.tube(leg,[p[0],h-.05,p[1]],[q[0],h-.05,q[1]],.007,4)})
  }
  legs([[-1.75,-.72],[-2.1,-.2],[-2.62,.72],[-2.78,.15],[-2.35,-.55]],1.96);legs([[-2.95,.52],[-2.52,-.13],[-2.72,.2]],1.88);legs([[-.75,-3.2],[-.2,-3.38],[.28,-3.25],[-.2,-3.05]],1.22)
  // 水溜まり、縁を回る筋、落水、排水孔
  const pool=(X,Y,h,a,rx,ry,phase)=>W.face([.5,.1,phase],[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[X+Math.cos(a)*u*rx-Math.sin(a)*v*ry,h+.005,Y+Math.sin(a)*u*rx+Math.cos(a)*v*ry]),[[-1,-1],[1,-1],[1,1],[-1,1]],[0,1,0])
  pool(-2.45,.32,1.98,1.16,.92,.24,.1);pool(-2.75,.2,1.90,2.04,.52,.22,.35);pool(1.25,-1.25,1.28,.4,.36,.18,.62);pool(-1.4,-2.55,1.30,.9,.24,.13,.84);pool(-.28,-3.26,1.24,.1,.58,.22,.5)
  const arcFlow=(X,Y,r0,r1,a0,a1,h,phase)=>W.grid(mobile?20:36,2,(t,s)=>{const a=(a0+(a1-a0)*t)*rad,r=r0+(r1-r0)*t*t+(s-.5)*.16;return [X+r*Math.cos(a),h+.004,Y+r*Math.sin(a)]},[.08,0,phase],(t,s)=>[t*(r0+r1)/2*Math.abs(a1-a0)*rad,2*s-1])
  arcFlow(1.25,-1.25,.86,.40,195,-60,1.28,.33);arcFlow(-1.4,-2.55,.56,.22,40,300,1.30,.56)
  const fall=(X,Y,h0,h1,phase)=>{W.tube([.0,.2,phase],[X,h0,Y],[X+.012,h1,Y-.008],.0055,6,.0035);pool(X,Y,h1,.3,.09,.07,phase)}
  fall(-2.93,.42,1.975,1.905,.2);fall(-2.42,-.36,1.895,1.86,.4);fall(-2.96,.74,1.895,1.455,.6);fall(.36,-1.58,1.30,1.283,.8);fall(-.02,-2.96,1.69,1.245,.15);fall(.30,-3.04,1.16,1.12,.9)
  G.slab([.07,.085,.09],circle(1.25,-1.25,.028,14),1.284,.004)
  G.box([.05,.055,.06],-1.4,1.303,-2.55,.036,.006,.036,20)
  return {solid:G,board:D,water:W,glass:L}
}
export function enamelSkin(light,kind){
  return finish(light,`
  float near=smoothstep(7.5,1.2,dist),relief=0.;
  if(kind>.5&&n.y>.5&&U.x>.62){
    // 矢羽の突起。1段ごとに斜めの向きを替える。
    vec2 q=U/vec2(.030,.034);float row=floor(q.y);
    vec2 f=fract(vec2(q.x+.5*mod(row,2.),q.y))-.5;
    f.x+=(mod(row,2.)<.5?1.:-1.)*f.y*.78;
    float fw=max(fwidth(q.x),fwidth(q.y));
    float bump=(1.-smoothstep(.15,.24+fw,abs(f.x)))*(1.-smoothstep(.32,.44+fw,abs(f.y)));
    float shadeB=(1.-smoothstep(.15,.24+fw,abs(f.x-.16)))*(1.-smoothstep(.32,.44+fw,abs(f.y)))-bump;
    float keep=1.-smoothstep(.55,1.5,fw);
    relief=keep*(-.22*max(shadeB,0.)-.05*bump)-(1.-keep)*.045;
  }
  float up=n.y;
  float fill=.71+.285*smoothstep(-.35,.95,up);
  float edge=pow(1.-sat(dot(n,eye)),4.);
  vec3 sheen=vec3(.965,.985,.985);
  float shadow=.012*field(P.xz*2.1);
  vec3 day=tint*fill*sheen+shadow+relief+vec3(.06,.07,.072)*edge;
  // 水盤の奥は周囲の壁で暗く沈む
  float depth=smoothstep(1.35,.15,P.y-.22)*(1.-smoothstep(.95,1.,up)*.35);
  day*=1.-.23*depth;
  vec3 eve=(tint*vec3(.90,.82,.69)*(.30+.60*fill*fill)+relief*.8+vec3(.08,.06,.03)*edge)*(1.-.55*depth);
  tint=mix(day,eve,on);`,{uniforms:{kind:{value:kind}},head:'uniform float kind;'})
}
export function waterSkin(light){
  const m=finish(light,`
  float type=col.y*10.,mask=0.,body=0.,spark=0.,ph=col.z*17.;
  vec2 p=U;
  if(type<.5){
    float mid=.40*sin(p.x*2.3+ph)+.17*sin(p.x*6.1-ph*1.7)+.10*sin(p.x*13.1+time*.8+ph);
    float w=.115+.10*field(vec2(p.x*4.-time*.45,ph))+.03*sin(p.x*21.-time*2.1);
    float flow=smoothstep(-.18,.05,field(vec2(p.x*.75-time*.33,ph+4.))+.10);
    float bead=smoothstep(.16,.30,field(vec2(p.x*9.-time*2.4,ph+9.)));
    float d=abs(p.y-mid)/max(w,.05);
    mask=max(flow*(1.-smoothstep(.78,1.,d)),bead*(1.-smoothstep(.45,.75,d)));
    body=sqrt(max(0.,1.-d*d));
    spark=smoothstep(.30,.43,field(vec2(p.x*19.-time*3.1,p.y*6.+ph)));
  }else if(type<1.5){
    float a=atan(p.y,p.x),edge=.78+.17*field(vec2(a*1.6+ph,2.))+.07*sin(a*5.+ph+time*.35);
    float d=length(p)/edge;
    mask=1.-smoothstep(.94,1.,d);body=sqrt(max(0.,1.-pow(d,7.)));
    float r=field(p*5.+vec2(time*.7,-time*.4))+.6*field(p*11.-vec2(time*.9,time*.3));
    spark=smoothstep(.27,.46,r);
  }else if(type<2.5){
    float s=field(vec2(P.x*90.+P.z*70.,P.y*16.+time*17.));
    mask=.42+.3*step(.05,s);body=.75;spark=smoothstep(.18,.36,s);
  }else{
    // 突起の間を転がる水滴
    vec2 cell=vec2(.31,.034);float lane=floor(p.y/cell.y);
    float r=fract(sin(lane*91.7)*4375.5),speed=.16+.33*r;
    float x=(p.x-time*speed)/cell.x+r*13.;float id=floor(x);
    float k=fract(sin(id*37.1+lane*17.3)*9341.7);
    vec2 q=vec2((fract(x)-.5)*cell.x,(fract(p.y/cell.y)-.5)*cell.y+.006*sin(p.x*105.));
    float s=.0045+.009*k*k,d=length(q*vec2(.72,1.))/s;
    mask=step(.42,k)*(1.-smoothstep(.72,1.,d));body=sqrt(max(0.,1.-d*d));spark=step(.62,body)*step(.3,fract(k*7.));
  }
  if(mask<.02)discard;
  vec3 day=mix(vec3(.60,.655,.675),vec3(.845,.875,.885),smoothstep(.08,.75,body));
  day+=spark*vec3(.30,.31,.30);
  vec3 eve=mix(vec3(.33,.30,.25),vec3(.62,.55,.42),smoothstep(.08,.75,body))+spark*vec3(.62,.52,.32);
  tint=mix(day,eve,on);`,{transparent:true,alpha:'mask*mix(.82,.46,smoothstep(.2,.9,body))'})
  m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-3
  return m
}
