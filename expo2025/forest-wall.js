import {wallStripes} from './forest-pilotis.js'
import * as T from './lib/three.module.min.js'

// 静けさの森・休憩所3、20-0。開口と壁の折れ点は躯体、庇と足元は点群から。
const frameName='個室の外壁と灯具'
export function womenRooms(kit,figures){
 const {from,to,pt,wall,deck,plank,pipe,surface,shift}=kit
 const plan=points=>points.map(([x,z])=>from(x,z))
 const front=plan([[49.2702,-57.7934],[50.5073,-57.2664],[51.3557,-57.0585],[52.2485,-56.9545],[53.1397,-56.9672],[54.0215,-57.0957],[54.8908,-57.3399],[55.7033,-57.6918],[56.4602,-58.1513],[57.1597,-58.7143],[58.0032,-59.4317],[58.9341,-60.0722],[60.0998,-60.6952]]),back=plan([[48.2879,-55.971],[49.8542,-55.3038],[50.9904,-55.0253],[52.1446,-54.8908],[53.305,-54.9074],[54.4522,-55.0746],[55.5839,-55.3925],[56.6539,-55.8559],[57.6481,-56.4595],[58.4755,-57.1254],[59.26,-57.7927],[60.0091,-58.308],[60.9778,-58.8258]])
 const sills=[0.7417,0.2705,0.2959,0.2884,0.2884,0.3001,0.2828,0.2827,0.2953,0.5047,0.5272,0.4991],ends=[1.3447,0.8735,0.8988,0.8913,0.8912,0.9029,0.8855,0.8854,0.8979,1.1073,1.1299,1.1018]
 // 背面の反射は2.4mまで。妻は手前の2.85mから奥へ片流れになる。
 const sides=[front[0],...back,front.at(-1)].map(to)
 for(let j=1;j<sides.length;j++){
   const a=sides[j-1],b=sides[j],u=b[0]-a[0],v=b[1]-a[1],len=Math.hypot(u,v)
   const g=new T.BoxGeometry(len+.006,1,.098)
   const {uv,position}=g.attributes
   for(let k=0;k<uv.count;k++){
     const t=position.getX(k)/len+.5
     const slope=j===1?1.-t:j===sides.length-1?t:0
     position.setY(k,position.getY(k)<0?-.031:2.435+.437*slope)
     uv.setXY(k,t*len,j>1&&j<sides.length-1&&position.getZ(k)>0?4:3)
   }
   g.rotateY(-Math.atan2(v,u)).translate((a[0]+b[0])/2,0,(a[1]+b[1])/2)
   kit.mesh(g,frameName,0xd6d7db)
   kit.collide(a,b,.098)
 }
 // 屋根の端は前板の内側に納める。
 deck([...front.map((a,j)=>kit.mix(a,back[j],.033)),...back.slice().reverse()],2.34,2.427,0xdcdad8)
 for(let j=0;j<12;j++){
   const A=front[j],B=front[j+1],a=sills[j],b=ends[j],width=Math.hypot(B[0]-A[0],B[1]-A[1])*kit.k
   const left=to(A),right=to(B),yaw=Math.atan2(right[1]-left[1],right[0]-left[0])
   const mid=j===0?.595:a*.55
   const point=(s,n=0)=>shift(A,B,n,s)
   // 区間ごとの横距離をUVに持たせ、壁の光が手前の柱や扉に移らないようにする。
   function panel(x0,x1,low,high,depth,thick,color,part){
     if(x1-x0<.0001)return
     const c=(x0+x1)*.5,[x,z]=to(point(c,depth)),g=new T.BoxGeometry(x1-x0,high-low,thick)
     const {uv,position}=g.attributes
     for(let k=0;k<uv.count;k++)uv.setXY(k,c-mid+position.getX(k),part)
     g.rotateY(-yaw).translate(x,(low+high)*.5,z)
     kit.mesh(g,frameName,color)
   }
   kit.collide(left,right,.112)
   panel(-.004,a,-.031,2.872,.063,.126,0xd7d7d4,0)
   panel(b,width,-.031,2.872,.063,.126,0xd7d7d4,0)
   panel(a,b,2.019,2.872,.063,.126,0xd7d7d4,0)
   plank(point(a,.115),point(b,.115),0x382e2a,.027,2.018,.014)
   plank(point(a+.011,.041),point(a+.027,.041),0x994838,.069,2.016,.02)
   plank(point(b-.026,.041),point(b-.011,.041),0x994838,.069,2.016,.02)
   panel(a+.029,b-.029,.04,2.006,.069,.032,0xc0bab1,1)
   figures([point(a+.029),point(b-.029)],.045,0xd3b8e3,'women')
   const h=point(a+.079,-.029)
   pipe(pt(point(a+.079,.055),.847),pt(h,.847),.017,0x777272,'鋼板',8)
   pipe(pt(h,.847),pt(point(a+.211,-.029),.847),.014,0x797676,'鋼板',8)
   // 黒い取付座、筐体と上下の発光面。竣工写真とTOTOの写真で照合。
   const y=1.328
   plank(point(mid-.035,-.016),point(mid+.035,-.016),0x323130,.036,y+.082,y-.082)
   plank(point(mid-.042,-.067),point(mid+.042,-.067),0x39383a,.079,y+.104,y-.104)
   for(const sign of [1,-1]){
     const y0=y+.105*sign
     panel(mid-.029,mid+.029,y0-.0015,y0+.0015,-.08,.064,0xf0ebdf,2)
   }
 }
 const markers=plan([[50.21,-58.225],[51.067,-57.973],[51.854,-57.793],[52.732,-57.784],[53.465,-57.81],[54.262,-57.985],[55.003,-58.253],[55.67,-58.621],[56.421,-59.126],[57.042,-59.736],[58.034,-60.441],[59.103,-61.014]])
 for(const a of markers){
   const edge=Array.from({length:20},(_,j)=>pt([a[0]+Math.cos(j*Math.PI*.1)*.164/kit.k,a[1]-Math.sin(j*Math.PI*.1)*.164/kit.k],.018))
   surface(edge,edge.slice(2).flatMap((_,j)=>[0,j+1,j+2]),0xbf6450,'舗装')
 }
 // 3.45mの水平断面と3.00〜3.15mの柱の位置。
 const brow=plan([[49.14,-57.27],[49.66,-58.56],[50.44,-58.38],[51.36,-58.12],[52.41,-57.96],[52.91,-57.96],[53.4,-58.04],[53.9,-58.15],[54.4,-58.25],[54.9,-58.45],[55.4,-58.76],[55.9,-59.06],[56.4,-59.46],[57.9,-60.67],[58.4,-60.97],[58.9,-61.17],[59.4,-61.48],[59.9,-61.68],[60.4,-61.78],[61.25,-61.98],[61.63,-60.61],[60.9,-60.49],[60.4,-60.28],[59.9,-59.98],[59.4,-59.78],[58.9,-59.47],[58.4,-59.07],[57.9,-58.77],[57.4,-58.27],[56.9,-57.86],[56.4,-57.56],[55.9,-57.26],[55.4,-57.05],[54.9,-56.85],[54.4,-56.75],[53.9,-56.65],[53.4,-56.54],[52.9,-56.5],[52.4,-56.54],[51.9,-56.53],[51.4,-56.63],[50.9,-56.73],[50.4,-56.83],[49.9,-57.02]])
 deck(brow,3.335,3.466,0xd8999c)
 const posts=plan([[50.61,-57.53],[53.16,-57.29],[55.60,-58.01],[57.89,-59.72],[59.89,-60.83]])
 for(const a of posts){
   pipe(pt(a,0),pt(a,3.349),.055,0xe4c8cb)
   pipe(pt(a,3.247),pt(a,3.333),.062,0xe0bbc3)
   const [x,z]=to(a)
   kit.collide([x-.002,z],[x+.002,z],.11)
 }
 return front
}

export function lightDoors(group){
 const paving=group.getObjectByName('個室前の舗装').material
 paving.fragmentShader=paving.fragmentShader.replace('base=weathered(base,n,P,dist,sampleGrit);','base*=.947+.104*sampleGrit.r;').replace('base*=.89+tile*.237;',`
    // 骨材の粗さを二つの縮尺で重ねる。路面の距離に合わせてミップで減衰。
    vec3 stoneF=texture2D(grain,P.xz*1.79).rgb;
    float aggregateF=.61*stoneF.r+.39*texture2D(grain,vec2(P.x+P.z,P.z-P.x)*.86).g;
    vec2 cellF=P.xz*79.;
    float fineF=texture2D(grain,cellF*.0068359375).r-.5;
    aggregateF+=fineF*.85;
    base*=clamp(1.03+(aggregateF-.5)*.99,.45,1.66);
    gloss=.027;`).replace('if(any(isnan(result))',`
   if(duration()>.0&&P.x>59.0&&P.x<62.1&&P.z> -49.4&&P.z< -46.7){
     float spotF=min(length(P.xz-vec2(59.75,-47.38)),length(P.xz-vec2(61.43,-48.66)));
     result+=vec3(.153,.128,.101)*duration()*(1.-smoothstep(.0,.43,spotF));
   }
   float speckF=(texture2D(grain,P.xz*.517).g-.5)*.53;
   result*=clamp(1.+speckF,.78,1.23);
   result+=vec3(.026,.025,.028)*(1.-after)*(1.-direct*.78);
   if(any(isnan(result))`)
 const curved=group.getObjectByName(frameName).material
 curved.fragmentShader=curved.fragmentShader.replace('base*=.89+tile*.237;',`
    // 壁は縦波、扉は面の反射を保つ。投影された波の間隔を隣の画素との差で測る。
    float pitchF=U.x*26.38;
    float fadeF=1.-smoothstep(.19,.5,fwidth(pitchF));
    float waveF=sin(pitchF*6.2831853)*fadeF;
    vec2 uvF=vec2((P.x-P.z)*.97,P.y*.26);
    float brushF=texture2D(grain,uvF).r-.50;
    if(abs(U.y-2.)>.5&&abs(n.y)<.3){
      ${wallStripes}
      float doorF=1.-step(.5,abs(U.y-1.));
      vec3 acrossF=vec3(-n.z,0.,n.x);
      n=normalize(n+acrossF*(mix(.48,.069,doorF)*waveF+.036*brushF));
      vec3 rayF=reflect(-view,n);
      float floorF=1.-smoothstep(.10,.89,P.y);
      float skyF=smoothstep(-.26,.35,rayF.y);
      vec3 earthF=mix(vec3(.247,.231,.226),vec3(.644,.493,.451),smoothstep(-.7,.02,rayF.y));
      vec3 mirrorF=mix(earthF,vec3(.63,.584,.546)+.29*atmosphere(rayF),skyF);
      float glossF=mix(.21,.32,doorF)+.14*pow(max(0.,1.-abs(dot(view,n))),2.);
      base=mix(base*vec3(1.026,.961,.916),mirrorF,glossF);
      base*=1.+.079*brushF+mix(.12,.027,doorF)*waveF-.21*floorF;
      gloss=.276+.066*doorF;
    }`).replace('if(any(isnan(result))',`
   if(abs(U.y-2.)>.5){
     // 縦波に乗る空と向かいの庇・路面の柔らかな映り込み。
     vec3 rF=reflect(-view,n);
     float skyF=smoothstep(-.58,.51,rF.y);
     float doorF=1.-step(.5,abs(U.y-1.));
     float reflectedF=1.-smoothstep(1.41,2.96,P.y);
     vec3 shineF=mix(vec3(.098,.061,.052),vec3(.136,.113,.117),skyF);
     shineF+=reflectedF*(vec3(.069,.034,.014)+vec3(.021,.01,.009)*doorF);
     result+=shineF*(.42+.25*doorF)*(1.-after)*(.73+.27*ambientLight);
   }
   if(U.y<.5){
     if(power>.001){
       float awayF=abs(P.y-1.328)-.104;
       float reachF=1.-smoothstep(.25,.776,awayF);
       float weightF=abs(U.x)/(.046+.193*max(.0,awayF));
       float coneF=(1.-smoothstep(.31,1.16,weightF))*reachF*smoothstep(-.019,.043,awayF);
       result+=power*(vec3(1.31,1.04,.733)*coneF/(1.+5.37*awayF*awayF)+vec3(.043,.035,.026)*reachF/(1.+85.*U.x*U.x));
     }
   }else if(abs(U.y-2.)<.5){
     result+=power*vec3(3.36,2.78,2.18);
   }
   if(any(isnan(result))`)
}


// 黄色い誘導路の中心。森地表の色点とTOTO納入写真の路面の交点から。
const way=[[54.39,-58.94],[54.64,-59.57],[54.99,-60.22],[55.46,-61.03],[56.01,-61.88],[56.47,-62.52],[56.89,-63.10],[57.51,-63.82],[58.13,-64.49],[58.96,-65.44]]
export function approach(kit,front,junction,route){
 const {slab,to,surface}=kit
 const pavement='個室前の舗装'
 // 植栽の土際から手洗い前まで。座標が異なる図面と実測値を混ぜない。
 const edge=[[47.3,-61.25],[48.1,-61.1],[48.8,-60.46],[49.44,-60.03],[50.05,-59.84],[50.7,-59.74],[51.38,-59.73],[52.04,-59.9],[52.34,-60.76],[52.7,-61.58],[53.1,-62.32],[53.56,-63.05],[54.11,-63.67],[54.72,-64.22],[55.48,-64.81],[56.43,-65.5],[56.93,-66.25],[57.38,-67.32],[57.88,-68.44],[58.38,-69.63],[58.6,-69.55],[59.51,-68.82],[59.99,-68.61],[60.06,-66.98],[60.2,-65.66],[60.71,-63.16],[60.77,-60.96]]
 slab([...edge,...front.map(to).reverse(),[47.35,-58.18]],-.006,.014,0x575659,pavement)
 const gold=0xf3cb69,lip=0xffdc75
 function blocks(path,stop){
   const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)))
   const L=curve.getLength()
   const at=(s,c,y)=>{
     const f=Math.max(0,Math.min(1,s/L)),p=curve.getPointAt(f),t=curve.getTangentAt(f)
     return [p.x-t.z*c+t.x*(s-f*L),y,p.z+t.x*c+t.z*(s-f*L)]
   }
   const strip=(p,q,c,b,h,ink,mat='舗装')=>surface([at(p,c,h),at(q,c,h),at(q,b,h),at(p,b,h)],[0,2,1,0,3,2],ink,mat)
   const bars=Math.round((L-.30)/.30),step=(L-.30)/bars
   // 約30cm角。曲線の内側と外側で長さが違うので端点の法線を隣と共有する。
   for(let j=0;j<bars;j++){
     let start=.15+j*step,end=start+step
     strip(start+.002,end-.002,-.15,.15,.019,gold)
     for(let k=0;k<4;k++){
       const c=(k-1.5)*.075
       strip(start+.007,end-.007,c-.011,c+.011,.024,lip)
       for(const s of [-1,1]){
         const a=c+.011*s,b=c+.016*s
         surface([at(start+.007,a,.024),at(end-.007,a,.024),at(end-.007,b,.019),at(start+.007,b,.019)],s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],0xe5b646,'舗装')
       }
     }
   }
   // 写真のT形端部と分岐。点状突起の細部は近似。
   function dots(d,c){
     strip(d-.148,d+.148,c-.148,c+.148,.019,gold)
     const ps=[],is=[]
     for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){
       const a=d+.055*i,b=c+.055*j
       const k=ps.length
       ps.push(at(a,b,.024))
       for(let r=0;r<6;r++){
         const t=r*Math.PI/3
         ps.push(at(a+Math.cos(t)*.012,b+Math.sin(t)*.012,.019))
         is.push(k,k+1+(r+1)%6,k+1+r)
       }
     }
     surface(ps,is,lip,'舗装')
   }
   if(stop)for(const c of [-.3,0,.3])dots(0,c)
   dots(L,0)
 }
 blocks(route,true)
 blocks(way,true)
 // 森南の既設誘導ブロックへ合流。樹木に隠れる箇所は両端をつなぐ。
 const branch=[58.074,-67.36]
 blocks([way.at(-1),[58.55,-66.32],branch],false)
 blocks([branch,[57.62,-68.09],[57.25,-68.89],[56.62,-70.41],[56.23,-71.31],[55.60,-72.84],[55.31,-73.51]],false)
 blocks([branch,[58.77,-68.035],[59.13,-68.61]],false)
 // 男性入口へ折れる枝と共用個室側への継ぎ目。
 const men=[60.167,-64.171]
 blocks([way.at(-1),[59.55,-64.937],men],false)
 blocks([men,[60.84,-63.28],junction],false)
 blocks([men,[60.96,-64.87]],false)
 // WOMEN は W が分岐側。文字の上辺が黄色い線の側。路面に直接描かれた形状を用いる。
 const ink=0xd27556
 let plane=(u,v)=>[56.718-1.113*u-.583*v-.057*u*(1-u),.018,-63.201+1.647*u-.398*v+.074*u*v]
 const fill=loop=>{
   const xy=loop.map(([u,v])=>new T.Vector2(u,v))
   surface(loop.map(p=>plane(...p)),T.ShapeUtils.triangulateShape(xy,[]).flatMap(([a,b,c])=>[a,c,b]),ink,'舗装')
 }
 const letter=(s,w,points)=>fill(points.map(([u,v])=>[s+w*u,v]))
 letter(0,.221,[[0,0],[.132,0],[.272,.746],[.435,0],[.565,0],[.725,.743],[.874,0],[1,0],[.803,1],[.653,1],[.498,.291],[.346,1],[.191,1]])
 const oval=[]
 for(let k=0;k<24;k++){
   const a=k*Math.PI/12,x=Math.cos(a),y=Math.sin(a)
   for(const r of [0,1])oval.push(plane(.343+(.085-.03*r)*x,.5+(.496-.081*r)*y))
 }
 surface(oval,Array.from({length:24},(_,i)=>{const a=i*2,b=(a+2)%48;return [a,a+1,b,b,a+1,b+1]}).flat(),ink,'舗装')
 letter(.47,.168,[[0,1],[0,0],[.21,0],[.5,.71],[.79,0],[1,0],[1,1],[.84,1],[.84,.279],[.59,.925],[.41,.925],[.16,.279],[.16,1]])
 letter(.68,.122,[[1,0],[1,.086],[.211,.086],[.211,.443],[.92,.443],[.92,.529],[.211,.529],[.211,.914],[1,.914],[1,1],[0,1],[0,0]])
 letter(.845,.155,[[0,1],[0,0],[.191,0],[.823,.758],[.823,0],[1,0],[1,1],[.809,1],[.177,.241],[.177,1]])
 // 男性入口手前の赤い色点に合わせる。共用の誘導帯を文字で覆わない。
 plane=(u,v)=>[59.62+1.004*u-.55*v,.018,-64.46+1.266*u+.432*v]
 letter(0,.334,[[0,1],[0,0],[.15,0],[.5,.7],[.85,0],[1,0],[1,1],[.87,1],[.87,.275],[.56,.92],[.44,.92],[.13,.275],[.13,1]])
 letter(.409,.229,[[1,0],[1,.086],[.173,.086],[.173,.443],[.92,.443],[.92,.529],[.173,.529],[.173,.914],[1,.914],[1,1],[0,1],[0,0]])
 letter(.712,.288,[[0,1],[0,0],[.15,0],[.86,.788],[.86,0],[1,0],[1,1],[.85,1],[.14,.212],[.14,1]])
}
