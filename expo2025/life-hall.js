// X02。膜構造協会に掲載された平面に合わせ、まほろば中心を原点、南辺を横軸にとる。
// 両階の高さと腰までの二重メッシュ、中央の内法高は公表値。動線幅や折れは図上の読取り。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {signs,scenery} from './life-displays.js'
import {waterLight,feed} from './cascades.js'

const cx=19.184,cz=51.502,C=.9726207,S=.2323983,F=.096,L=4.9,top=F+L
const place=(x,z,h=0)=>new T.Vector3(cx+C*x-S*z,h,cz+S*x+C*z)
const polar=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r]
const plus=(p,q,t=1)=>[p[0]+t*q[0],p[1]+t*q[1]]
const along=([x,z])=>[.8*(x-8.15)+.6*(z-4.24),-.6*(x-8.15)+.8*(z-4.24)]
const escal=(u,v=0)=>[8.15+.8*u-.6*v,4.24+.6*u+.8*v]
const rise=s=>F+L*Math.max(0,Math.min(1,(s-1.21)/8.49))
const stairA=-.80,stairB=1.53,stairSteps=30
const stepLevel=a=>top-L*Math.max(0,Math.min(1,(a-stairA)/(stairB-stairA)))
const edge=[
 [-16.59,-3.4],[-16.71,-4.3],[-16.63,-5.29],[-16.39,-6.25],[-15.99,-7.15],[-15.42,-7.96],
 [-14.78,-8.61],[-13.95,-9.17],[-13.12,-9.55],[17.89,-20.21],[18.81,-20.39],[19.78,-20.31],
 [20.62,-20.01],[21.45,-19.42],[22.08,-18.62],[22.44,-17.68],[22.56,-16.64],[21.02,11.38],
 [20.95,11.88],[20.55,13.17],[20.03,14.2],[19.35,14.97],[18.56,15.56],[17.63,16.02],
 [16.69,16.28],[15.65,16.38],[-8.2,16.38],[-9.09,16.28],[-10.13,15.95],[-10.99,15.49],
 [-11.85,14.79],[-12.45,14.05],[-12.97,13.09],[-13.27,12.11],[-13.5,11.18]]
const opening=[[0,7.78],[0,14],[15.85,14],[16.7,13.88],[17.54,13.52],[18.3,12.87],[18.84,12.13],
 [19.06,11.14],[19.08,8.82],[18.78,6.76],[16.62,5.86],[16.65,4.67],[13.83,4.62],[7.45,1.57]]
const upperBack=[[7.05,1.75],[14.23,4.62],[16.7,4.68],[16.63,5.91],[20.33,7.48]]
const upper=[
 [-15.51,-3.59],[-15.62,-4.5],[-15.43,-5.62],[-15.02,-6.65],[-14.32,-7.51],[-13.18,-8.35],
 [8.1,-15.48],[10.1,-15.65],[12,-14.79],[13.42,-13.07],[13.9,-10.61],[13.56,-5.73],[7.1,-3.33],
 ...upperBack,[20.16,10.9],[19.64,12.63],[18.44,14.17],[17.28,14.88],[15.7,15.27],[-8.18,15.27],
 [-9.73,14.98],[-11.08,14.18],[-12.02,12.82],[-12.64,10.78]]
// 二階北の二枚の遮光壁、上り口の壁。描画と接触に同じ折れ線を使う。
const partition=[[[.92,-13.06],[1.94,-10.16]],[[-.4,-10.38],[1.31,-5.78]],[[11.35,15.3],[11.35,8.79],escal(5.88,1.12)]]
const northWall=[[-6.28,-4.87],[-8.56,-6.34],[-6.49,-8.09],[-7.35,-9.36]]
const backWall=[[-3.16,-7.06],[-5.88,-11.93]]
const exitWay=[[-4.95,-3.28],[-4.52,-4.66],[-6.54,-6.31],[-4.93,-7.65],[-6.68,-10.31],[-8.17,-9.27],[-9.38,-9.43],[-10.35,-10.51],[-11.13,-11.11]]
const wallsFirst=[northWall,backWall,opening.slice(1),[[0,7.8],[0,9.46]],[[0,11.94],[0,14]]]
function inside(p,x,z){
 let hit=false
 for(let j=0,k=p.length-1;j<p.length;k=j++){
  const [a,b]=p[j],[c,d]=p[k]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
 }
 return hit
}
function touch(x,z,p,r){
 for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],u=p[i][0]-a,v=p[i][1]-b
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  if((x-a-t*u)**2+(z-b-t*v)**2<r*r)return true
 }
 return false
}
function arc(r,a,b,n){
 const q=[]
 for(let j=0;j<=n;j++)q.push(polar(r,a+(b-a)*j/n))
 return q
}

// 上方へすぼまるカテナリー形状。b53の各層の断面から水平面を控え、曲がり角は両辺から等距離にする。
function insideLine(inset){
 const normal=([x,z],[u,v])=>{
  const l=Math.hypot(u-x,v-z)
  return [(z-v)/l,(u-x)/l]
 }
 return edge.map((a,i)=>{
   const p=normal(edge[(edge.length+i-1)%edge.length],a),n=normal(a,edge[(i+1)%edge.length])
   const k=inset/(1+p[0]*n[0]+p[1]*n[1])
   return [a[0]+(p[0]+n[0])*k,a[1]+(p[1]+n[1])*k]
 })
}

// 6-0・7-0。南口は水盤両端の石をつなぐ狭い渡り。u,v は建物南辺の基準軸。
// 水面側の両端は basins.js の端点と同じ。手前の溝で広場の面に戻る。
const deckLip=21.947
const landingHeight=v=>Math.min(F,Math.max(.006,.006+.09*(deckLip-v)/5.56))
const landingEdge=(v,right)=>{
 const f=(v-15.358)/5.339
 return right?-1.559-.696*f:-4.551-1.187*f
}

// 通路の外側で上階の床に飛ばないように、前の視点の高さも使う。階段は30段を滑らかに歩く。
// 原データの水盤は基礎の下にも続く。西・北西・南の実際の床と交差する部分だけ別に扱う。
const eastWall=[...edge,edge[0]]
const secondWall=[...upper,upper[0]]
const outlet=[[-8.7,-9.32],[-9.38,-9.43],[-10.35,-10.51],[-11.13,-11.11],[-12.34,-12.15]]
const wayToScreen=[[0,10.69],[4.77,10.72],[9.55,10.72],[13.96,12.12],[17.04,8.02],[8.68,2.83],[7.72,3.92]]
// 西の門の脇で通路へ張り出す短い黒い壁。描画と同じ位置・長さ。
const gateFins=[46.78,49.56,50.99,54.21]
// 外膜の内側を支える細い柱の列。描画と接触で共用する。
const gatePosts=[[4.642,44.2,4.748,46.58,2],[4.633,49.76,4.52,50.97,2],[4.48,54.21,4.34,59.29,5]].flatMap(([x,z,a,d,end])=>
 Array.from({length:end+1},(_,i)=>[x+(a-x)*i/end,z+(d-z)*i/end]))
const stairSide=arc(7.281,stairA,1.25,24)
const lowerTurn=polar(6.28,stairB)
const foyerTurn=[lowerTurn,[-1.5,6.14],[-4.67,4.13],[-6,1.78],[-6.09,-1.34],...exitWay]
export function lifeFloor(x,z,eye=1.67){
 if(x<1.91||x>45.48||z<34.94||z>72.25)return
 const a=x-cx,b=z-cz,u=a*C+b*S,v=b*C-a*S
 const y=eye-1.67
 const [s,t]=along([u,v]),r=Math.hypot(u,v),angle=Math.atan2(v,u)
 const high=y>2.55&&y<7.25
 if(s>-.577&&s<11.948&&Math.abs(t)<1.02){
  const h=rise(s)
  if(Math.abs(y-h)<.28)return Math.abs(t)<.425?h:false
  if(high?s>5.27:s<6.33)return false
 }
 if(angle>stairA-.06&&angle<stairB+.06&&r>5.02&&r<7.28){
  if(r<5.48||r>7.01||Math.abs(stepLevel(angle)-y)>.29)return false
  return stepLevel(angle)
 }
 if(high&&inside(edge,u,v)){
  if(s>4.87&&s<11.52&&t>-1.4&&t<1.36)return false
  if(!inside(upper,u,v)||r<5.61||touch(u,v,secondWall,.28)||r<7.62&&touch(u,v,stairSide,.27))return false
  if(touch(u,v,partition[0],.25)||touch(u,v,partition[1],.25)||touch(u,v,partition[2],.25))return false
  if(upperClosed(u,v))return false
  return top
 }
 if(y>.39&&y<4.68&&inside(edge,u,v))return false
 // 出口の水切りと北西のゲート。北外周の暗い通路に続く。
 if(u< -8.45&&v< -8.8&&touch(u,v,outlet,.96)){
  if(v< -11.83&&u< -11.92)return
  if(!touch(u,v,outlet,v> -9.84?.68:.42))return false
  return F*Math.min(1,Math.max(0,(v+11.87)/1.32))
 }
 // 門の奥、上の札と下の貼紙を持つ黒い台の手前で止める。左右の支柱は床の上。
 if(v>15.12&&v<=deckLip&&u> -6.42&&u< -1.167){
  if(u<landingEdge(v,false)+.151||u>landingEdge(v,true)-.151)return false
  if(v<16.651||v<17.708&&Math.abs(u+3.237)>.459)return false
  return landingHeight(v)
 }
 if(!inside(edge,u,v)){
  if(touch(u,v,eastWall,.31)&&!(x<4.2&&z>45.7&&z<55.33))return false
  return
 }
 if(x>3.4&&x<5){
  for(const c of gateFins)if(Math.abs(z-c)<.2&&Math.abs(x-5.452+.025931*c)<.66)return false
  for(const [a,c]of gatePosts)if((x-a)**2+(z-c)**2<.03)return false
 }
 if(x<4.2&&z>45.6&&z<55.52)return
 if(x<10.25&&z>=45.4&&z<55.09)return
 if(touch(u,v,eastWall,.65))return false
 if(r<5.42){
  if(r<2.17||r>4.44&&Math.abs(angle)<2.26)return false
  return F
 }
 // 円筒の外壁が退場路の口で終わる小口。
 if((u+5.836)**2+(v+4.852)**2<.053)return false
 if(r<7.52){
  if(touch(u,v,foyerTurn,.76)||u< -4.1&&r<7.36&&r>5.37&&Math.abs(angle)>2.05)return F
  return false
 }
 for(const wall of wallsFirst)if(touch(u,v,wall,.27))return false
 if(v< -3&&touch(u,v,exitWay,.814))return F
 if(u<0&&v> -4.83&&r>8.76){
  if(v>14.92||u< -12.2&&v< -3.58)return false
  if(u> -2.02&&(v<9.81||v>11.71))return false
  if(v>13.19&&u> -1.4||u> -2.31&&u< -1.37&&v>8.65&&v<9.79)return false
  return F
 }
 if(v> -7.62&&v< -4.72&&u< -8.11&&u> -15.28&&v>(u+8.62)*.17-6.38)return F
 if(u<=0)return false
 if(s>-.56&&s<6.33&&Math.abs(t)<1.24&&s>.015)return false
 if((touch(u,v,wayToScreen,.73)||r>8.36&&inside(opening,u,v))&&!groundClosed(u,v))return F
 return false
}

// 二階。竣工平面の来場経路と丹青社の各室写真、協会の館内360度を突合。
// 家具の寸法と展示室を仕切る位置は推定。道の両側で実物の見付けと歩行範囲を揃える。
const gardenSide=[[10.48,7.65],[10.87,9.04],[10.98,10.42],[10.907,11.41],[10.56,12.87],[9.93,13.98]]
const gardenEnd=[[9.64,14.12],[8.15,14.735],[6.85,14.848],[5.61,14.64],[4.264,14.026]]
const familySide=[[-14.508,-.13],[-12.699,-.927],[-11.725,-1.118],[-10.41,-1.069],[-9.43,-.727]]
const familyBack=[[-12.36,5.816],[-7.925,5.816]]
const boxWalls=[
 [[3.95,15.34],[3.95,10.995]],[[3.95,8.217],[3.95,7.467],[-4.597,7.467]],
 [[-5.216,15.32],[-5.216,10.679]],[[-4.805,8.668],[-4.805,5.913]],
 [[-12.839,5.89],[-7.91,5.89]],[[-5.677,5.99],[-5.677,.195]],
 [[-14.676,-1.553],[-9.36,-1.553]],[[-7.23,-1.553],[-5.1,-1.553]],
 [[-6.677,-10.362],[-5.692,-7.006]]
]
const doorLights=[
 [[-13.62,-1.67],[-13.62,-5.294],0], [[-13.62,-5.34],[-11.23,-5.34],0],
 [[-11.23,-5.34],[-11.23,-7.676],1], [[-11.23,-7.675],[-6.81,-8.513],0],
 [[-7.694,-2.857],[-7.694,-1.657],1],[[-6.309,-2.87],[-7.694,-2.87],1]
]
const stagePlan=[
 [3.44,-14.037,8.585,-11.786],[10.385,-12.702,13.61,-8.09],
 [9.72,-7.41,12.1,-5.33],[7.948,-13.526,9.342,-11.636]
]
const cinemaWall=[[-6.064,-10.514],[-.61,-12.342]]
const sofas=[-4.076,-2.79,.647,1.96]
const benches=[[-4.34,7.919],[3.79,7.919]]
const ride=[[-4.919,14.934],[3.847,14.934]]
const movieSeats=[[-5.11,-7.653],[-3.848,-8.066]]
function upperClosed(x,z){
 if(z>6.59){
  if(x>3.88&&(touch(x,z,gardenSide,.342)||touch(x,z,gardenEnd,.344)||
    (x-6.38)**2+(z-12.299)**2<1.82||(x-8.656)**2+(z-10.702)**2<.549))return true
  if(x<4.28&&(touch(x,z,ride,.33)||touch(x,z,benches,.609)))return true
  if((x-8.26)**2+(z-13.86)**2<.194||(x-10.23)**2+(z-7.14)**2<.194)return true
  if(z>10.942&&z<14.269&&sofas.some(u=>Math.abs(x-u)<.686))return true
  if(x< -7.619&&z>7.38&&z<13.681)return true
 }
 if(x< -5.24&&z> -1.72&&z<6.1){
  if(touch(x,z,familySide,.32)||touch(x,z,familyBack,.9))return true
  if((x< -9.314&&(z<.12||x< -12.14&&z<1.173))||x< -11.882&&z>3.576||x< -13.48||x> -6.87&&z>1.41&&z<5.34)return true
  if((x+12.158)**2+(z-4.358)**2<1.05||(x+8.712)**2+(z-4.779)**2<.573)return true
 }
 if(x< -5.14&&z< -1.33){
  if(x< -11.34&&z< -5.201||z< -7.71&&x< -6.743)return true
  for(const [p,q] of doorLights)if(touch(x,z,[p,q],.36))return true
 }
 if((x-13.78)**2+(z-4.98)**2<.17)return true
 if(z< -5.2){
  if(x<=0&&(touch(x,z,cinemaWall,.45)||touch(x,z,movieSeats,.58)))return true
  if(x>2.8)for(const [a,b,c,d]of stagePlan)if(x>a-.252&&x<c+.252&&z>b-.252&&z<d+.252)return true
 }
 for(const wall of boxWalls)if(touch(x,z,wall,.264))return true
 return false
}
function groundClosed(x,z){
 // 幕の裏は、上りエスカレーターの赤い壁(軸から1.091m)まで。壁の反対側は乗り口へ折り返す通路なので塞がない。
 const behind=along([x,z])[1]>.82
 if(behind&&x>2.2&&x<10.69&&z<displayLine(x)+1.376)return true
 // 台の右端と幕の裏。円弧の中心から見た端の向きで区切る。
 if(behind&&x>=10.69){
  const u=x-scene.x,v=z-scene.z,r=Math.hypot(u,v)
  if(v<0&&Math.atan2(v,u)<scene.to+.6/r&&z<displayLine(x)+1.376)return true
 }
 return (x-1.65)**2+(z-8.694)**2<.28
}

// 幅1mの柄。端が密な縦糸を繰り返し、横糸は幅約2mm・間隔7mm。
// 横糸より画素が広いときは、その画素の中の糸の占有率に戻す。
function cloth(light,open){
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.uniforms},vertexShader:vert,
   transparent:open,depthWrite:!open,
   fragmentShader:varying+air+waterLight+feed+`
 uniform float captureFloor;
 float comb(float phase,float coverage,float width){
   float edge=abs(fract(phase+.5)-.5);
   float w=min(width*.52,.18)+.0001;
   float narrow=1.-smoothstep(coverage*.5-w,coverage*.5+w,edge);
   return mix(narrow,coverage,smoothstep(.12,.71,width));
 }
 void main(){
   float u=U.y, h=P.y-.096, e=max(night,after);
   float dist=length(cameraPosition-P);
   vec3 N=normalize(toolNormal);
   vec3 V=normalize(cameraPosition-P);
   if(dot(N,V)<0.)N=-N;
   vec3 planeNormal=cross(dFdx(P),dFdy(P));
   planeNormal*=inversesqrt(max(1.e-24,dot(planeNormal,planeNormal)));
   if(dot(planeNormal,V)<0.)planeNormal=-planeNormal;
   // 上端で空に向く丸みを帯の内部へ連続させる。縦の折り返しは残す。
   float topCurve=smoothstep(10.433,11.647,h);
   vec3 wallNormal=normalize(mix(N,planeNormal,.776-.768*topCurve));
   vec2 run=normalize(wallNormal.xz+vec2(.000001));
   float wrapTop=smoothstep(10.95,11.985,h);
   float liftAtTop=.091+.131*wrapTop;
   vec3 roll=normalize(vec3(run.x,liftAtTop,run.y));
   N=normalize(mix(wallNormal,roll,.831*topCurve));
   float grazing=pow(1.-sat(dot(N,V)),3.);
   float scale=max(.0,fwidth(u)),heightScale=fwidth(h);
   float angle=atan(P.z-51.502,P.x-19.184);
   float g=fract(u+.5)-.5;
   float dense=pow(max(0.,1.-abs(g)*2.),2.);
   float across=comb(h/.007,.285714,heightScale/.007);
   float threadAt=u*14.+sign(g)*8.*(1.-pow(1.-abs(g)*2.,3.))+16.*floor(u+.5);
   float warp=comb(threadAt,.028+.096*dense,scale*(14.+48.*dense));
   float wire=comb(u,.017,scale);
   float yarn=1.-(1.-across)*(1.-warp)*(1.-wire);
   // メッシュ外面にだけ流す。たわみの中央を速く、縦の押さえに近い所を遅くする。
   float t=time;
   float depart=t-travelFromRim(h);
   float film=1.-step(2.5,U.x);
   float opening=waterSupply(depart,angle)*film;
   float panel=floor(u),side=abs(fract(u)-.5)*2.;
   float local=rnd2(vec2(panel,-7.310));
   // 吐出する時点の幅の違いと網目のたわみ。疎な中央で下がり、押さえでちぎれる。
   float delay=turbulence(vec2(.59*panel,.44*depart));
   // 幅1mの一柄ごとに中央が少し深い。寄った水は細い筋になり、流れの境は留め具に近付く。
   float channel=turbulence(vec2(8.56*u,.342*depart+panel));
   float bend=(fract(u)-.5+.074*(channel-.5))*(1.+.162*(delay-.5));
   float drain=turbulence(vec2(u*2.73-.234*depart,h*1.45+panel));
   float stone=turbulence(vec2(u*1.24,h*2.18+panel));
   // 会期4Kで確認した南西の四つの帯。値は中央と縁を通過する同じ波の時間差の近似。
   // 角の立ち上がりでは浅く、下で流れを分ける。画面座標・カメラの向きには依存しない。
   float panelDepth=.121+.144*local;
   float full=smoothstep(.361,.959,h*.015+.51*local+.461*delay);
   float wetShoulder=.328+.672*full;
   if(panel>=116.)wetShoulder=.653+.332*full;
   if(panel==111.){panelDepth=.366;wetShoulder=1.;}
   else if(panel==110.){panelDepth=.127;wetShoulder=.791;}
   else if(panel==112.){panelDepth=.224;wetShoulder=.679;}
   else if(panel==113.){panelDepth=.167;wetShoulder=.937;}
   float settling=smoothstep(.015,.96,11.92-h);
   float flare=smoothstep(6.43,10.75,h);
   float warpSag=mix(.846+.353*stone,1.,flare);
   if(panel==111.)warpSag*=1.18-.581*smoothstep(9.74,11.378,h);
   if(panel==110.)warpSag*=.299+.981*smoothstep(9.59,10.855,h);
   float tip=1.-pow(min(1.,abs(bend)*2.02),1.19+.291*(delay-.5));
   float sag=tip*warpSag*panelDepth*(.491+.558*settling)*(.667+.608*delay);
   float grate=smoothstep(.027,.224,1.-side);
   float margin=.034+.966*grate;
   float gutter=turbulence(vec2(u*32.5+drain,h*.489+depart*1.272));
   float splitFlow=clamp(.65+(stone-.5)*1.17+(gutter-.5)*.92+(channel-.5)*.52,.08,1.14);
   float thin=smoothstep(.038,.752,.47*channel+.27*delay+.26*stone);
   float feedSpread=turbulence(vec2(u*1.83+5.,.392*depart+.28*panel));
   float trace=depart+sag+.032*(channel-.5)+(.072*drain-.034)*side+.015*(gutter-.5)*side;
   float flux=turbulence(vec2(u*1.12,trace*1.26));
   float shake=turbulence(vec2(u*5.1,trace*4.87));
   float pinch=turbulence(vec2(u*11.85+shake*.574,trace*16.98));
   float cadence=3.04+1.685*local;
   if(panel==110.)cadence=3.06;
   if(panel==111.)cadence=3.81;
   float streamEdge=turbulence(vec2(u*4.86,trace*2.89));
   float perturb=turbulence(vec2(panel+120.5,trace*1.909));
   float bubbles=turbulence(vec2(u*12.5-.187*h,trace*9.8+.812*h));
   float phase=trace*cadence+.214*shake+.119*pinch+.62*perturb+.13*flux+.151*bubbles+.256*streamEdge;
   float curl=6.28318*phase;
   float crest=.5+.5*cos(curl);
   float limit=1.-smoothstep(.177,.792,min(1.,fwidth(phase)));
   float nerve=turbulence(vec2(u*1.65+6.1,trace*.511));
   float currentFlow=mix(.348,.982,smoothstep(.008,.742,.467*nerve+.28*flux+.173*thin+.08*local));
   float jet=opening*currentFlow*(.82+.266*splitFlow);

   float rivetFlow=turbulence(vec2(4.31*u+.117*stone,depart*.457+panel));
   float pulseWidth=.172+.921*smoothstep(.137,.801,.317*splitFlow+.285*feedSpread+.253*flux+.145*rivetFlow);
   float ripple=limit*margin*(.096+.822*splitFlow)*pulseWidth*wetShoulder*(.062+.938*smoothstep(.276,.811,.15*pinch+.31*thin+.211*flux+.233*streamEdge+.096*delay));
   float pulseLine=pow(crest,4.85)*ripple*jet;
   float presence=smoothstep(.031,.58,jet);
   float water=mix(.492,turbulence(vec2(u*19.8+.74*shake,trace*7.83)),presence);
   float drop=mix(.503,turbulence(vec2(u*72.+.25*crest,trace*38.)),presence);
   float fleck=pow(max(.0,.43*water+.57*drop),7.);
   float lens=1.-smoothstep(.008,.093,scale);
   float sharpLight=pow(sat(1.37*fleck+.47*water+.257*drop+.385*crest),11.)*lens*jet*ripple;
   float wash=jet*(.051+.346*water+fleck*1.86)*lens;
   float fall=(.16*jet+.79*jet*water+wash)*(.653+.344*crest);
   float cut=abs(h-3.5);
   float knot=comb(h-3.5,.032,heightScale)*step(cut,.46);
   if(P.y<captureFloor)discard;
   float slip=sin(curl+.261*drop)*jet*(.396*ripple+.092*limit*margin*wetShoulder);
   float tension=(water-.5)*.033+slip*(fract(u)-.5)*.137;
   vec3 slope=normalize(N+vec3(N.z*tension,.046*slip+.028*(drop-.5)*presence,-N.x*tension));
   vec3 ray=reflect(-V,slope);
   float spec=pow(sat(dot(ray,sun)),132.)*(.162+.61*jet);
   float rim=smoothstep(-.1,.76,ray.y);
   vec3 sky=mix(vec3(.173,.182,.196),atmosphere(ray),.23+.63*rim);
   vec3 fire=vec3(1.,.9,.8);
   float horizon=pow(sat(1.-abs(ray.y)),6.);
   vec3 grey=vec3(.053,.058,.067);
   float foot=exp(-max(h,.0)*.631);
   float lampPos=abs(fract(u*.71276+.3)-.5);
   float cone=exp(-lampPos*lampPos/(.004+.029*h*h));
   vec3 led=waterReading(angle);
   float power=1.-smoothstep(3.24,5.29,h);
   float glint=fall*fall*sat(1.31-.21*h);
   float outFacing=1.-smoothstep(.0,.18,dot(V,normalize(P-vec3(19.184,P.y,51.502)))+.04);
   float sheen=.17+.83*grazing;
   float dropLight=(.006*jet+.057*wash+.026*pulseLine)*lens;
   // 鉛直に伝う水は、乾いた膜よりも斜めからの空の写り込みが強い。
   // 大小の鞍の遮光は光源をたどって開口先端の投影位置で判定する。
   vec3 radial=normalize(vec3(P.x-19.184,.0001,P.z-51.502));
   float isOuter=smoothstep(-.02,.22,dot(radial,V));
   float solar=smoothstep(.061,.58,dot(N,sun))*smoothstep(.03,.47,sun.y)*isOuter;
   vec2 toLip=vec2(P.z,h)+max(0.,P.x-2.893)/max(.134,-sun.x)*sun.zy;
   vec2 ap=abs(toLip.x-vec2(47.924,52.593))/vec2(2.024,2.24);
   vec2 shape=pow(ap,vec2(2.08))+pow(max(vec2(.0001),toLip.y/vec2(3.55,4.978)),vec2(1.214));
   float inShade=(1.-smoothstep(.955,1.083,min(shape.x,shape.y)))*(1.-smoothstep(4.,5.16,P.x));
   float facingGap=length(V-dot(N,V)*N);
   float span=smoothstep(.436,.893,facingGap)*isOuter;

   float lit=(.289+.711*span)*(.82+.18*solar);
   float activeWater=sat(jet*(.958+.21*drop));
   float stripe=comb(u+.004*jet*(shake-.5),.035,scale+.017);
   float gather=comb(u*.5-.18,.014,scale*.5+.019);
   float current=.12+.88*sat(.433*fall+.387*water+.16*mix(.51,shake,presence)+.45*fleck);
   float prismatic=.52+.42*current+.19*sharpLight;
   vec3 bluewhite=vec3(.577,.669,.823);
   vec3 glazeLight=bluewhite*(.037+.196*span)*solar*prismatic;
   glazeLight+=mix(vec3(.246,.311,.398),bluewhite,grazing)*(.031+.225*span)*solar*(.216+.784*activeWater);
   glazeLight+=vec3(.94,.951,1.)*solar*(.029+.194*span)*(1.14*stripe+.46*gather+.26*drop+.212*sharpLight);
   glazeLight*=(1.-.917*inShade)*(.361+.639*activeWater);
   vec3 tail=vec3(.575,.695,.864)*solar*(.7+span)*wire*(.151+.193*wash);
   glazeLight+=tail*(.891-.824*inShade)*(.273+.727*activeWater);
   float westGate=(1.-smoothstep(4.6,11.,P.x))*smoothstep(39.,44.1,P.z)*(1.-smoothstep(55.66,65.,P.z));
   float aurora=smoothstep(.82,1.6,2.66*led.b-1.47*led.r+.39*(.5+.5*cos(.161*time-angle)));
   float violet=.5+.5*cos(.114*time+angle*2.67);
   vec3 cold=mix(vec3(.316,.472,1.),vec3(.754,.799,1.),.23+.32*aurora);
   vec3 pearl=mix(vec3(.732,.443,.864),vec3(1.,.794,.625),violet);
   vec3 scatter=mix(pearl,cold,.335+.625*aurora);
   vec3 caustic=scatter*(.167+.573*led.g+.068*led.r);
   float under=exp(-max(h,0.)*.929);
   float streak=(.146+.457*cone)*(.611+.732*jet)*(.753+.207*current);
   vec3 colour=grey;
   float opacity=1.;
   if(U.x<1.5){
     // 上下の黒い二次膜とその上を走る水の指向反射。大きな明暗は水脈の落差と縦の留め付け。
     vec3 coat=mix(vec3(.013,.017,.023),vec3(.031,.04,.055),yarn);
     float glaze=.937+jet*(.262*water+.169*shake-.217);
     vec3 daylight=coat*glaze+sky*(.051+.316*grazing+.031*rim+.048*dropLight);
     daylight+=fire*(dropLight*.635+spec*(.135+wash*.45))*.91;
     daylight+=mix(vec3(.087,.112,.149),vec3(.32,.354,.368),grazing)*(pulseLine*.163+.061*fall+.055*horizon);
     float specular=pow(sat(dot(ray,sun)),41.);
     float dip=slip*(.512+.775*water);
     float trough=pulseLine*(.642+.673*drop);
     float glimmer=sat(.5+.35*mix(.5,flux,presence)-abs(sun.y-ray.y)*1.84);
     float splash=.37+.63*smoothstep(.12,.58,flux);
     vec3 glintSky=mix(vec3(.556,.661,.871),vec3(.933,.954,1.),glimmer);
     daylight+=glazeLight*(.826+.327*trough-.257*dip);
     daylight+=glintSky*splash*(.138*trough-.119*dip+.081*sharpLight)*(.176+.64*solar+.071*span);
     daylight+=vec3(.712,.793,.924)*specular*jet*(.164+.103*water+.107*trough);
     // 隣の帯が暗くても空を受ける角では明るく写る。
     float facing=dot(normalize(ray.xz+vec2(.000001)),normalize(sun.xz+vec2(.000001)));
     float bright=pow(sat(facing),4.)*(.52+.48*sat(.472+sun.y))*smoothstep(.01,.398,ray.y);
     float exposed=sat(.2+solar*.74+grazing*.28);
     float filmSlope=dot(ray,sun);
     float wetSky=pow(sat(facing),14.)*smoothstep(.004,.31,ray.y);
     float stripeSky=smoothstep(.04,.623,1.-abs(filmSlope-.15))*.26+pow(sat(1.-abs(ray.y-.33)),3.);
     float veil=smoothstep(-.125,.618,ray.y);
     float runnel=comb(u*16.7+.013*shake,.37,scale*16.7);
     float silk=.619+.291*thin+.156*runnel;
     float verticalReflect=.147+.767*veil+.385*bright;
     float shoulder=pow(sat(1.-(11.83-h)*.912),2.);
     vec3 reflected=vec3(.773,.812,.897)*(verticalReflect+.063);
     float torn=smoothstep(.086,.893,.62*channel+.38*stone);
     daylight+=reflected*exposed*jet*silk*(.046+.078*stripeSky+.12*shoulder+.105*wetSky);
     daylight+=vec3(.657,.744,.92)*(.928+.105*water)*stripe*jet*.13;
     daylight-=min(daylight*.515,reflected*exposed*jet*(.044*trough+.084*max(.0,dip)+.106*(1.-torn)));
     vec3 whiteSky=vec3(.706,.784,.926)*(.77+.29*glimmer);
     daylight+=whiteSky*(.061+.381*bright+.215*span+.017*veil)*(.819-.66*inShade)*exposed*(.546+.454*activeWater);
     // 空を反射する面には裾側の淡い空色が回り、留め付け部から膜の中央へ水の厚みが変わる。
     vec3 daylightBand=vec3(.301,.324,.351)*(.34+.48*veil+.13*sat(ray.y+.7));
     daylight+=daylightBand*(.066+.124*veil)*(.34+.66*jet)*(.86-.73*inShade)*isOuter;
     vec3 reflection=reflect(-V,N);
     float skyWrap=dot(normalize(reflection.xz+vec2(.000001)),normalize(sun.xz+vec2(.000001)));
     float toward=smoothstep(.33,.988,skyWrap);
     float shadeWrap=1.-smoothstep(.123,.776,skyWrap);
     float edgeBlur=smoothstep(.041,.425,reflection.y)*smoothstep(.21,.453,sun.y);
     float reflectedSun=pow(sat(skyWrap),17.);
     vec3 coolGrey=vec3(.455,.483,.514);
     float dampen=.206+.288*shadeWrap;
     vec3 lobe=coolGrey*(.051+.342*reflectedSun+.229*span);
     daylight=mix(daylight,daylight*(.596+.171*toward)+lobe*dampen,edgeBlur*activeWater);
     daylight*=1.-edgeBlur*shadeWrap*.239;
     // 縦方向に伸びる空の写り込みは、上半球とカーテン面の角度に従う。
     float crownBand=smoothstep(.162,.291,reflection.y)*(1.-smoothstep(.583,.925,reflection.y));
     float dew=.038+.587*pow(sat(skyWrap),9.75)+.249*span+.154*smoothstep(.43,.78,facingGap)*smoothstep(.18,.66,skyWrap);
     float fluxReflection=mix(.311,.946,sat(.486+.151*jet+.294*opening+.049*streamEdge*jet));
     float skyEdge=smoothstep(.36,.817,grazing);
     vec3 broadCoat=vec3(.75,.807,.965)*dew*(1.-.852*inShade)*(.91+.34*span);
     daylight+=broadCoat*crownBand*(.016+.291*opening)*fluxReflection*isOuter;
     daylight+=coolGrey*(.036+.154*skyEdge)*(.443+.557*jet)*veil;
     float weir=smoothstep(.088,1.13,topCurve);
     float rivulet=pow(sat(.536+.31*specular+.412*reflectedSun+.2*solar+.23*span),2.);
     float washer=(1.-smoothstep(10.927,11.834,h));
     daylight*=1.-.246*topCurve*shadeWrap;
     daylight+=vec3(.11,.122,.141)*.223*opening*(.948-.753*toward)*isOuter;
     daylight*=1.-.068*opening*(.811+.33*solar);
     daylight+=vec3(.992,.973,.92)*pow(sat(dot(reflection,sun)),14.)*weir*opening*(.117+.159*crest+.095*flux)*isOuter;
     daylight+=vec3(.747,.775,.849)*rivulet*opening*(.041*pulseLine-.032*dip)*washer*isOuter;
     daylight+=vec3(.847,.895,.958)*wire*isOuter*opening*.068;
     daylight*=1.-.052*side*side*(.64+.41*smoothstep(-.13,.73,skyWrap))*opening;

     // 端で細く分かれた波が、裾でまた一つに寄る。濡れた押さえは光の向きによって細く反射する。
     float warpLine=comb(u*18.+.031*water,.236,18.*scale);
     float basin=smoothstep(.0,.38,1.-side);
     float chipped=smoothstep(.31,.84,.35*water+.28*drop+.37*gutter)*grate;
     float knife=pow(crest,13.)*limit*chipped*jet*wetShoulder;
     float rimLight=(.019+.186*span+.378*wetSky+.136*solar)*isOuter*activeWater;
     float bead=(.13+.87*warpLine)*(.39+.61*basin);
     daylight+=vec3(.835,.894,.975)*rimLight*(knife*bead*1.634+wire*(.276+.676*gutter)*(.179+.311*flare)+.063*warpLine*drop*jet);
     daylight*=1.-.143*knife*(1.-bead)*isOuter;
     // 乾いた縦糸、薄く覆う水、筋ごとに光を返す波頭。直射が当たる列だけ明るく返る。
     float foil=comb(u*15.+.014*channel+.021*water,.273,scale*15.);
     float darkLine=comb(u+.023,.031,scale);
     float shear=smoothstep(.931,.999,crest);
     float broken=(.109+.809*feedSpread+.329*rivetFlow)*(.231+.828*splitFlow);
     float fringe=(.748-.561*shear)*(.72+.28*drain);
     float spine=comb(u+.004*channel,.014,scale);
     float reflectionBand=pow(sat(skyWrap),8.);
     float sunFacing=smoothstep(.08,.74,solar+.181*bright);
     float silvery=(.24+.69*opening)*(.22+.69*reflectionBand+.42*span);
     float glass=margin*jet*wetShoulder*broken*limit*isOuter;
     float blade=smoothstep(.21,.953,water*.281+gutter*.26+drop*.465);
     float slit=comb(u*14.87+.18*blade,.433,scale*14.87);
     float row=(1.-smoothstep(.162,.994,wetShoulder))*.069;
     daylight*=1.-isOuter*(.526*darkLine+.119*wire+row)*(.49+.51*opening);
     daylight*=1.-.271*foil*fringe*isOuter*opening;
     daylight+=vec3(.647,.735,.888)*isOuter*silvery*(.419*spine*(.73+.624*blade)+.036*foil*(.12+.82*blade));
     daylight+=vec3(.835,.89,.964)*glass*shear*(.002+.029*slit+.093*blade)*(.32+.091*sunFacing+.184*reflectionBand);
     float hollow=pow(1.-crest,4.36)*smoothstep(.14,.724,drop+.139*water);
     daylight*=1.-min(.59,glass*hollow*(.047+.239*foil));
     daylight+=vec3(.204,.246,.306)*horizon*.102*isOuter;

     daylight+=vec3(.751,.823,.924)*isOuter*opening*(.047*(1.-span)*(.66+.56*channel)+.017*wetShoulder*slit);
     daylight*=1.-.13*span*span*isOuter*opening;
     float glossy=pow(sat(1.-abs(dot(reflection,sun)-.686)*1.2),3.);
     float strip=smoothstep(.0,.731,jet)*(.28+.72*wetShoulder);
     float trickle=smoothstep(.0,.25,side)*(.42+.58*drop)*(.25+.75*warpLine);
     daylight+=vec3(.7,.83,.969)*isOuter*strip*(.018+.085*glossy)*trickle;

     daylight=mix(daylight,min(daylight,daylight*.738+vec3(.085)),.143*topCurve);
     daylight=mix(daylight,vec3(dot(daylight,vec3(.285,.56,.155))),.371);
     daylight=max(daylight,coat*.466);
     daylight*=1.-.347*inShade;
     daylight+=vec3(.17,.207,.284)*activeWater*(sharpLight+.21*stripe)*(.066+.13*span);
     float onGate=smoothstep(2.8,4.9,h);
     vec3 nightfall=vec3(.014,.016,.027)+led*(.043+.085*cone+.102*pulseLine)*exp(-max(h-3.56,.0)*.241);
     nightfall+=vec3(.137,.175,.24)*(.043*slip+.146*pulseLine+.498*dropLight)*(.831+.67*grazing);
     nightfall+=caustic*(.182+.38*cone+.181*glint)*power*(.28+foot*1.14);
     nightfall+=caustic*streak*.117*exp(-max(h-3.55,0.)*.42);
     nightfall*=.578+.124*activeWater;
     colour=mix(daylight,nightfall,e)*(.83+.19*glaze)*(.95-.42*wire-.196*knot-.13*dense);
     colour+=sky*(.021*onGate)*grazing;
     // 不透明な黒い外膜の描画先の空き成分に、落水が見分けられる面だけ目印を置く。
     opacity=1.-.875*smoothstep(.0,.173,jet)*(1.-smoothstep(.065,.221,heightScale));
   }else if(U.x<3.5){
     // 内網は水を流さず、実際に奥行きを置いて手前の網と干渉させる。
     float outer=1.-step(2.5,U.x);
     float dropAlpha=(.177*jet+.212*fall+.011*crest*jet)*outer;
     opacity=clamp(.042+yarn*1.08+dropAlpha+.409*grazing+.187*wire+.32*knot+isOuter*outer*(.018+.207*span+.184*solar+.164*e),.04,1.);
     vec3 day=vec3(.032,.036,.05)*(.61+.31*fall+.23*warp);
     day+=sky*(.062+.39*grazing+.18*wash)*outer+fire*(.058*spec+.12*wash)*outer;
     day*=1.-.59*outFacing;
     day+=glazeLight*(.021+1.164*outer);
     day*=1.-.357*inShade;
     day+=vec3(.117,.134,.162)*outer*sharpLight*solar*lit;
     vec3 auburn=mix(vec3(1.,.718,.462),vec3(1.,.251,.103),exp(-.37*abs(P.z-54.)));
     vec3 nightfall=vec3(.011,.015,.024)+caustic*(.193+.287*cone+.35*glint)*(.42+foot*.67)*(.48+.52*outer);
     nightfall+=caustic*(1.687*under*cone+.139*wash*wash+streak*.375)*outer;
     nightfall+=auburn*westGate*(.144+.149*water+.365*pow(max(0.,1.-foot),1.6))*(.52+.34*outer);
     nightfall+=caustic*outer*(.24+.38*sharpLight+.072*stripe)*(.412+.438*cone)*foot;
     // 下の帯は炭素繊維の網だけ。水の伝う筋は光って奥を隠し、乾いた筋からは待ち列と赤い壁が透ける（昼と夜の来場者の写真）。
     float lane=floor(u),wetLane=smoothstep(.38,.62,rnd2(vec2(lane,3.71))+.13*sin(time*.043+lane*2.4));
     opacity=clamp(opacity*mix(mix(.62,.34,e),mix(.92,1.,e),wetLane),.04,1.);
     nightfall*=mix(vec3(.17,.16,.24),vec3(.86,.84,1.16),wetLane);
     day*=mix(.72,1.,wetLane);
     colour=mix(day,nightfall,e)*(1.-.433*wire-.35*knot);
   }else{
     // 円筒形の塔屋は主外壁よりも縦の繋ぎが細かく、水を流さない。
     float rib=comb(u*1.65,.064,scale*1.65);
     vec3 coat=mix(vec3(.026,.032,.044),vec3(.057,.066,.078),rim)*(.9-.32*rib+.13*yarn);
     colour=mix(coat+sky*(.083+.39*grazing)+fire*.36*spec,vec3(.014,.015,.023)+led*(.013+.028*grazing),e);
   }
   gl_FragColor=vec4(haze(colour,P),opacity);
 }`})
 m.forceSinglePass=false
 return m
}

// 投影した輪郭の弧長で縦目をつなぐ。方位角だけで柄を回すと、角で間隔が変わってしまう。
function envelope(make,light,meshes,pos,surface,crown){
 const main=make(),skin=make(),liner=make()
 const lengths=[0]
 for(let i=1;i<eastWall.length;i++)lengths.push(lengths[i-1]+Math.max(1,Math.round(Math.hypot(eastWall[i][0]-eastWall[i-1][0],eastWall[i][1]-eastWall[i-1][1]))))
 const around=lengths.at(-1)
 const read=i=>new T.Vector3().fromBufferAttribute(pos,i)
 const cache=new Map()
 function project(k){
  if(cache.has(k))return cache.get(k)
  const p=read(k),a=p.x-cx,b=p.z-cz,u=a*C+b*S,v=b*C-a*S
   // 旧データの膜には改修前の西二門の開口が残る。端板に重なる所まで同じ変位で降ろす。
   if(p.x>3.362&&p.x<4.108&&p.y>1.32&&p.y<3.53&&p.z>45.95&&p.z<54.964){
     const big=p.z>50.19
     const u=Math.min(1,(p.y-1.32)/1.70)
     p.y-=(big?.278:.301)*u*u*(3.-2.*u)
   }
  let score=1e6,best=0
  for(let i=1;i<eastWall.length;i++){
    const [x,z]=eastWall[i-1],dx=eastWall[i][0]-x,dz=eastWall[i][1]-z
    const t=Math.min(1,Math.max(0,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)))
    const d=(u-x-dx*t)**2+(v-z-dz*t)**2
    if(d<score){
     score=d
     best=lengths[i-1]+t*(lengths[i]-lengths[i-1])
    }
  }
  const q={p,u,v,s:p.y>3.52&&Math.abs(best-Math.round(best))<.139?Math.round(best):best}
  cache.set(k,q)
  return q
 }
 function inset({p,u,v}){
   // 折れ点で網が離れないよう、同じ地点は内外とも同じだけばらして配置する。
   const dx=C*.83+S*.36,dz=S*.83-C*.36
   if(v< -7.6)return place(u+.43,v+.79,p.y)
   if(v>14.2)return place(u+(u< -8?.37:0),v-.9,p.y)
   if(v>11.12&&u< -12)return p.clone().add(new T.Vector3(dx,0,dz))
   return p.clone().add(new T.Vector3(.895,0,.023))
 }
 for(let j=0;j<surface.length;j+=3){
   const a=project(surface[j]),b=project(surface[j+1]),c=project(surface[j+2])
   const h=Math.max(a.p.y,b.p.y,c.p.y),u=(a.u+b.u+c.u)/3,v=(a.v+b.v+c.v)/3
   const low=h<3.72&&(u< -9.94||v>15.92)
   const s=[a.s,b.s,c.s]
   if(Math.max(...s)-Math.min(...s)>around*.5)for(let t=0;t<3;t++)if(s[t]<around*.4)s[t]+=around
   if(low){
     skin.layer(a.p,b.p,c.p,...s,2)
     liner.layer(inset(a),inset(b),inset(c),...s,3)
   }else main.layer(a.p,b.p,c.p,...s,1)
 }
 for(let j=0;j<crown.length;j+=3){
  const q=[read(crown[j]),read(crown[j+1]),read(crown[j+2])]
  const s=q.map(p=>Math.atan2(p.z-cz,p.x-cx))
  if(Math.max(...s)-Math.min(...s)>4)for(let k=0;k<3;k++)if(s[k]<0)s[k]+=2*Math.PI
  main.layer(...q,...s.map(t=>t*7.25),4)
 }
 // 陽の反射が三角形の境で切れないよう、膜の縦の折れの接線だけを平均。
 // 面積の大きな平面に引かれないよう各三角形の角度で重みを付ける。
 function tangent(mesh){
  const {position:p,normal:n,uv}=mesh.geometry.attributes
  const sums=new Map(),links=new Array(p.count),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),axis=new T.Vector3()
  for(let i=0;i<p.count;i++){
   const row=i-i%3
   a.fromBufferAttribute(p,i)
   axis.fromBufferAttribute(n,i)
   const k=Math.round(a.x*1000)+':'+Math.round(a.y*1000)+':'+Math.round(a.z*1000)+':'+uv.getX(i)
   if(!sums.has(k))sums.set(k,new T.Vector3())
   b.fromBufferAttribute(p,row+(i+1)%3).sub(a)
   c.fromBufferAttribute(p,row+(i+2)%3).sub(a)
   links[i]=sums.get(k).addScaledVector(axis,b.angleTo(c))
  }
  for(let i=0;i<n.count;i++){
   const f=links[i].normalize()
   axis.fromBufferAttribute(n,i)
   if(f.dot(axis)>.82)n.setXYZ(i,f.x,f.y,f.z)
  }
  return mesh
 }
 tangent(main.mesh(cloth(light,false),'X02 黒い膜の水脈と塔屋'))
 const mat=cloth(light,true)
 const inner=liner.mesh(mat,'X02 待ち列の内網')
 const outer=skin.mesh(mat,'X02 入口外側の水と炭素繊維')
 tangent(inner);tangent(outer)
 // 同一の材質で、遠い網から描く。視点移動で入れ替える。
 return p=>{
   const a=p.x-cx,b=p.z-cz
   const outside=!inside(edge,a*C+b*S,b*C-a*S)
   outer.renderOrder=outside?1:0
   inner.renderOrder=outside?0:1
 }
}

// 局所座標で床・壁・手すりの接合を統一する。各面をまとめて描画する。
function parts(b){
 const at=([x,z],y)=>place(x,z,y)
 const floor=(ring,h,c,k=0,cuts=[])=>{
  const vec=a=>a.map(q=>new T.Vector2(q[0],q[1]))
  const points=[...ring,...cuts.flat()].map(p=>at(p,h))
  const faces=T.ShapeUtils.triangulateShape(vec(ring),cuts.map(vec))
  for(const [i,j,l] of faces)b.tri(points[i],points[l],points[j],c,k)
 }
 const wall=(p,q,a,h,c,k=0)=>b.quad(at(p,a),at(q,a),at(q,h),at(p,h),c,k)
 const row=(path,a,h,c,k=0)=>{
  for(let i=1;i<path.length;i++)wall(path[i-1],path[i],a,h,c,k)
 }
 const beam=(p,q,y,w,h,c,k=0)=>b.bar(at(p,y),at(q,y),w,h,c,k)
 const strip=(path,y,w,h,c,k=0)=>{
  for(let i=1;i<path.length;i++)beam(path[i-1],path[i],y,w,h,c,k)
 }
 const post=(p,r,y,h,c,k=0,n=10)=>{
  const o=at(p,y)
  b.post(o.x,o.z,r,y,h,c,k,n)
 }
 const block=(p,a,h,w,d,c,k=0)=>b.bar(at(p,a),at(p,h),w,d,c,k)
 return {at,floor,wall,row,beam,strip,post,block}
}

// 高い棟の内側と屋上。航空写真・屋根面の正射と06OC9598の壁面側の測点から
// 上面の範囲・高さを読む。隠れた架台、配管の高さ・断面と接合方法は近似。
function roofPlant(b){
 const {at,beam,strip,post,floor}=parts(b)
 const steel=0x7a8792,white=0xd1d6dd,dull=0x4d5a67,dark=0x353b44
 const base=11.874
 // 円筒上端。八辺で終わる天端と、周辺の立ち上がりの見切りは分離。
 const border=Array.from({length:9},(_,i)=>polar(6.458,i*Math.PI/4-.333))
 floor(border.slice(0,8),16.702,0x889299,23)
 strip(border,16.735,.073,.131,0x666d78,20)
 // 北の長手の設備列。長手軸は外壁に沿う。
 function bank(a,h,y,w,n,c){
   const [x,z]=a,[X,Z]=h
   const d=Math.hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d
   const pt=(i,s)=>[x+i*u-s*v,z+i*v+s*u]
   beam(pt(-.1,0),pt(d+.1,0),12.036,w+.15,.315,dark,20)
   beam(a,h,(12.19+y)*.5,w,y-12.19,c,21)
   beam(pt(-.034,0),pt(d+.034,0),y+.018,w+.09,.054,c,20)
   for(let i=0;i<=n;i++){
    const l=d*i/n
    beam(pt(l,-w*.5-.035),pt(l,w*.5+.035),y+.051,.039,.033,dull,20)
    for(const j of [-1,1]){
     const p=pt(l,j*(w*.5+.002))
     post(p,.047,12.198,y-12.162,0xa7b2b8,20,4)
    }
   }
 }
 bank([9.05,-12.83],[15.41,-14.93],14.67,2.43,6,0x8b979e)
 bank([5.91,-11.56],[7.68,-12.17],13.96,3.34,3,0x67727e)
 bank([17.1,-15.82],[18.73,-16.34],13.45,1.88,2,0x535e65)
 bank([9.11,-4.96],[11.98,-4.96],15.55,5.62,3,0x596571)
 bank([11.69,6.69],[16.13,6.91],14.975,2.42,4,0xe3e6e5)
 bank([16.08,-6.53],[17.3,-6.52],14.62,1.74,1,0xc1c6c9)
 bank([17.84,-6.34],[19.58,-6.21],14.05,1.79,1,0xebede9)
 bank([14.12,-1.53],[18.4,-1.31],13.18,1.94,7,0x465463)
 bank([15.22,.88],[17.88,.99],15.09,2.73,5,0x526171)
 bank([11.06,3.9],[14.61,4.19],14.83,3.04,7,0x475160)
 // 風道の曲りを矩形断面で追い、空中で途切れないよう、両端に縦管を下ろす。
 function duct(path,y,w,h,c,end=12.07){
  const pts=[path[0]]
  for(let i=1;i+1<path.length;i++){
   const a=path[i-1],m=path[i],q=path[i+1],j=plus(a,m,-1),k=plus(q,m,-1)
   const l=Math.hypot(...j),r=Math.hypot(...k),bend=Math.min(l*.42,r*.42,w*.92)
   for(let n=0;n<5;n++){
    const t=n/4
    pts.push(plus(plus(m,j,((1-t)**2)*bend/l),k,t*t*bend/r))
   }
  }
  pts.push(path.at(-1))
  let old,along=0
  const dir=(u,v)=>{const d=plus(v,u,-1),l=Math.hypot(...d);return[d[0]/l,d[1]/l]}
  for(const [i,p] of pts.entries()){
   const m=dir(pts[Math.max(0,i-1)],pts[Math.max(1,i)])
   const n=dir(pts[Math.min(i,pts.length-2)],pts[Math.min(pts.length-1,i+1)])
   const bisector=plus(m,n)
   const f=w*.5/Math.max(1.15,n[0]*bisector[0]+n[1]*bisector[1])
   const normal=[-bisector[1]*f,bisector[0]*f],a=plus(p,normal),d=plus(p,normal,-1)
   const row=[at(a,y-h/2),at(d,y-h/2),at(d,y+h/2),at(a,y+h/2)]
   if(old){
    const next=along+Math.hypot(...plus(p,pts[i-1],-1))
    for(let v=0;v<4;v++){
     const j=(v+1)%4
     b.quad(old[v],row[v],row[j],old[j],c,22,along,next)
    }
    along=next
   }
   if(!i||i===pts.length-1){
    const d=i?-1:1
    const t=plus(p,m,-d*w*.46)
    const q=plus(p,m,d*w*.46)
    beam(t,q,(y-h*.5+end)*.5,w,y-h*.5-end+.016,c,20)
    beam(t,q,y,w,h,c,20)
   }
   old=row
  }
 }
 duct([[6.14,-5.14],[7.23,-6.49],[9.6,-6.56],[10.27,-6.02],[10.71,-5.15],[10.62,-2.34]],15.92,1.31,1.087,0x909ea8)
 duct([[10.47,-7.91],[12.03,-7.93],[12.03,-5.01],[11.74,-2.26]],15.58,.69,.65,white)
 duct([[16.79,-6.82],[16.9,-10.1],[15.81,-10.17],[15.66,-7.07],[16.48,-6.93]],14.525,.68,.598,steel)
 duct([[19.14,-6.22],[19.4,-11.61],[18.28,-11.64],[18.28,-7.93]],12.94,1.29,.94,0x65717d)
 duct([[9.94,-.72],[11.51,-.37],[12.79,.77],[15.87,.92],[16.34,1.52],[16.36,3.71]],15.89,1.06,.784,0x63717d,14.36)
 duct([[8.29,3.67],[8.94,3.64],[9.05,1.13],[10.81,1.15]],14.29,.747,.743,0xa7afb8)
 duct([[6.534,7.28],[9.21,8.18],[14.94,8.67]],12.68,1.126,.93,steel)
 // 屋根の縁の二本の線と、機器の上を通る細い列。
 const parapet=[[.98,-13.308],[18.95,-19.002],[21.13,-16.93],[19.49,11.28],[18.91,12.51],[16.89,14.54],[12.16,14.91]]
 for(const shift of [0,.239]){
  const path=parapet.map(([x,z],i)=>[x-(i?shift:0),z+(i<3?shift:-shift)])
  strip(path,12.335,.094,.108,0xc5d1d7,20)
  if(!shift)for(let i=1;i<path.length;i++){
    const a=path[i-1],d=plus(path[i],a,-1),n=Math.ceil(Math.hypot(...d)/2.87)
    for(let j=0;j<n;j++)post(plus(a,d,j/n),.047,base,.461,dull,20,5)
  }
 }
 for(let i=0;i<6;i++){
   const x=i*.239
   strip([[5.32+x,-10.55],[6.25+x,-8.23-x],[17.93-x*.362,-12.3-x],[18.02-x*.362,-10.78]],12.4+i*.042,.121,.104,0x485461,20)
 }
 for(let i=0;i<4;i++){
   const d=i*.266
   strip([[15.71,-3.95+d],[18.9,-3.74+d],[20.13,-5.02+d]],12.682,.092,.112,0xbac3c8,20)
 }
 strip([[19.46,-.35],[19.27,5.19],[17.08,5.07]],12.54,.446,.449,0xa7afb3,20)
 for(const [x,z,h]of [[5.98,-9.34,.63],[8.52,-9.7,.67],[18.1,-10.86,.81],[17.97,-3.25,.82],[19.32,2.48,.56],[13.96,-1.15,1.21],[14.18,-6.5,1.21],[12.72,-9.94,.63]]){
   post([x,z],.071,base,h,0x555f69,20,5)
   beam([x-.338,z],[x+.338,z],base+h-.05,.088,.076,dull,20)
 }
 // 中央の縦長の白い経路。
 strip([[13.95,-.88],[14.22,-8.1],[14.69,-10.86],[18.22,-11.79]],13.18,.334,.419,0xc4c9cc,20)
 strip([[12.94,-9.21],[12.22,-11.86]],12.62,.682,.597,0xdadfdf,20)
}

// 透明仕切り、鏡面塗装の鋼板、レールの反射をそれぞれ屋内で計算する。
// 外周の位置を平面図と共有し、外光と灯りの寄与を分ける。
function finish(light,see=false){
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{...light.uniforms},
   transparent:see,depthWrite:!see,vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 vec2 roomAxis(vec2 p){return vec2(.9726207*p.x+.2323983*p.y,-.2323983*p.x+.9726207*p.y);}
 float lineAt(float x,float width,float span){
   return (1.-smoothstep(max(.0,width-span*.5),width+span*.52+.0001,abs(fract(x+.5)-.5)))*(1.-smoothstep(.19,.93,span));
 }
 float hashSpot(vec2 p){
   vec3 h=fract(p.xyx*vec3(.1051,.1137,.0979));h+=dot(h,h.yzx+33.33);
   return fract((h.x+h.y)*h.z);
 }
 float spots(vec2 p){ vec2 d=fract(p)-.5;return exp(-dot(d,d)*14.13); }
 void main(){
   vec2 q=roomAxis(P.xz-vec2(19.184,51.502));
   float r=length(q),h=P.y-.096,t=U.x,e=max(night,after);
   vec3 N=normalize(toolNormal),V=normalize(cameraPosition-P);
   vec3 R=reflect(-V,N);
   vec2 axis=roomAxis(R.xz);
   vec2 tile=q*vec2(6.667,3.333);
   vec2 sw=fwidth(tile);
   vec2 slope=vec2(dot(q,vec2(.8,.6)),dot(q,vec2(-.6,.8)));
   float stepDx=fwidth(slope.y)*280.,foldDx=fwidth(slope.x)*7.;
   float seamDx=fwidth(r),angle=atan(q.y,q.x);
   float hemDx=fwidth(angle)*7.4;
   float clothDx=fwidth(U.y)*1.21;
   if(P.y<captureFloor)discard;
   float rim=pow(1.-abs(dot(V,N)),3.6);
   float gloss=.074+.91*rim;
   float l=.5+.5*abs(N.y);
   float hot=pow(sat(dot(R,normalize(vec3(-.61,.68,.31)))),14.);
   vec3 warm=vec3(1.,.729,.469),cherry=vec3(1.,.024,.042);
   vec3 pigment=pow(max(col,vec3(0.)),vec3(.463));
   float window=sat(.47-.63*R.y);
   float glow=spots(q/vec2(2.6,2.34));
   float speed=mod(time,360.);
   vec3 tint=pigment*(.325+.33*l+.38*glow);
   float showPhase=.5-.5*cos(time*.1512);
   float showWave=.5+.5*sin(time*.752+angle*2.1);
   vec3 showColor=mix(vec3(.983,.08,.951),vec3(.753,.93,1.),smoothstep(.23,.59,showPhase));
   showColor=mix(showColor,vec3(.102,.819,.997),.82*smoothstep(.805,.998,showPhase));
   float opacity=1.;
   float tileNoise=.5,tileJoint=0.,roughTile=.0;
   if(t<.5){
     // 梁と奥の暗幕、木部と展示架台。
     float energy=.21+.38*l+.27*glow+.057*(1.-e);
     tint=pigment*energy+vec3(.052,.054,.062)*gloss;
     tint+=warm*.017*hot;
   }else if(t<1.5){
     // 小口をずらした石調タイル。トップライトは西の開口に向かうほど強い。
     if(t>1.15){tile=q/.16;sw=sw*vec2(.9375,1.875);tile.x+=.5*mod(floor(tile.y),2.);}
     else tile.y+=.5*mod(floor(tile.x),2.);
     float joint=max(lineAt(tile.x,.011,sw.x),lineAt(tile.y,.006,sw.y));
     float noise=hashSpot(floor(tile))-.5;
     tileNoise=noise+.5;
     tileJoint=joint;
     roughTile=(hashSpot(floor(146.*q))-.5)*(1.-smoothstep(.006,.056,seamDx));
     float tileTone=.31+noise*.078+.222*joint;
     float slit=sat((16.1+q.x-.21*q.y)*.148);
     float span=1.-smoothstep(1.67,7.14,abs(P.z-50.53));
     float pale=exp(-.47*abs(P.z-48.13))*span;
     float red=exp(-.48*abs(P.z-52.59))*span;
     float sky=pow(max(.0,1.-slit),2.);
     vec3 ambient=mix(vec3(.72,.754,.776)*(.46+sky+.13*glow),vec3(.44,.38,.345)*(.67+.3*glow),e);
     tint=tileTone*ambient+vec3(.49,.56,.62)*(1.-e)*rim*(.25+.61*sky);
     tint+=(pale*warm+red*vec3(1.,.21,.065))*(.037+.17*gloss+.052*sky)*(.37+.82*e);
     tint+=cherry*(.05+.42*gloss)*exp(-abs(r-8.15)*.42);
     tint+=vec3(.116,.104,.072)*glow*gloss;
     // 導入の台の下端から床へこぼれる光。
     float lip=q.y-8.534-.0485*(q.x-4.84)*(q.x-4.84);
     tint+=vec3(.57,.45,.3)*exp(-7.6*max(lip,0.))*step(-.03,lip)*smoothstep(2.36,2.5,q.x)*(1.-smoothstep(10.5,10.66,q.x));
   }else if(t<2.5){
     // 赤い外弧。反射方向と窓面の交点で縦の連結部と梁を映す。
     float d=abs((3.67-P.x)/min(R.x,-.16));
     float across=P.z+d*R.z,level=h+d*R.y;
     float portal=step(R.x,-.13)*smoothstep(-.38,.11,level)*(1.-smoothstep(3.24,3.89,level))*step(abs(across-50.5),12.);
     float mesh=.39+.61*smoothstep(.01,.17,abs(fract(across)-.5));
     float open=1.-smoothstep(.89,1.43,min(abs(across-52.58),abs(across-48.1)));
     float highlight=(.12+.54*(1.-e))*portal*mix(mesh,1.,open);
     float strip=exp(-15.*abs(R.y-.274));
     float sector=sin(4.93*angle+.72*h);
     float base=.779+.117*sector+.125*cos(2.33*h+angle*5.);
     tint=pigment*base+highlight*vec3(.683,.664,.72)+warm*(gloss*.24+.076*strip);
     tint+=vec3(.24,.094,.077)*hot+vec3(.11,.036,.008)*pow(.5+.5*cos(5.44*angle),5.);
     tint*=1.-.32*lineAt(angle*7.4,.009,hemDx);
   }else if(t<3.5){
     float stripe=pow(.5+.5*sin(R.y*20.+R.x*8.),3.);
     tint=pigment*(.34+.53*stripe+.142*rim+.17*l+.31*hot);
     tint+=warm*(.68*hot+.087*stripe);
     tint+=vec3(.147,.022,.029)*(.5-.5*axis.y);
     if(t>3.1)tint=pigment*(.486+.23*glow+.424*rim)*mix(1.,.276,e);
   }else if(t<4.5){
     tint=pigment*(1.63+.47*l);
   }else if(t<5.5){
     // 入口側に乳白の下パネル、上り側に無色の透明防落板。
     float milky=step(.38,fract(t));
     float border=pow(1.-abs(dot(N,V)),5.);
     float band=exp(-abs(R.y-.15-.057*axis.y)*206.);
     float halo=exp(-abs(R.y+.08-.126*axis.x)*39.);
     float glaze=.25*hot+.88*band+.22*halo;
     vec3 reflected=mix(vec3(.169,.224,.231),vec3(.496,.566,.592),window);
     reflected+=cherry*(.182+.24*gloss)*max(.0,axis.y);
     tint=mix(reflected+warm*glaze,vec3(.28,.281,.297)+.14*warm*glaze,milky);
     opacity=min(.96,.174+.159*gloss+.72*border+.56*glaze+.571*milky);
   }else if(t<6.5){
     // 糸の幕。U.y は幕へ向く灯の間隔を1とする長さで、実寸は1.21倍。明るさと幅は映像3.5秒の五本の光から。
     // 光の中心は上ほど灯の真裏から左へ寄る（高さ2.5m以上の四本とも約0.1m、1.9mで約0.02m）。
     float y=U.y*1.21,m=(fract(U.y+.5+.079*smoothstep(1.7,2.7,h))-.5)*1.21,px=clothDx,top=(h-2.8)/.31;
     float fine=(hashSpot(vec2(floor(y/.007),3.7))-.5)*(1.-smoothstep(.0025,.011,px));
     float strand=(hashSpot(vec2(floor(y/.023),8.1))-.5)*(1.-smoothstep(.009,.036,px));
     float drape=.5*sin(y*71.+2.1*sin(y*9.7))*(1.-smoothstep(.03,.09,px));
     float weave=1.+.26*fine+.17*strand+.09*drape;
     float shade=mix(.95,.565,smoothstep(.7,2.9,h))*(1.-.82*smoothstep(3.22,3.46,h));
     float w=mix(.17,.138,smoothstep(1.7,3.1,h));
     float beam=exp(-.69*m*m/(w*w))*step(t,6.2)*smoothstep(.0,.1,3.31-2.6*m*m-h);
     tint=pigment*shade*weave;
     tint+=vec3(.56,.035,.055)*smoothstep(.95,2.75,h)*beam*(.86+.62*(weave-.7));
     tint+=vec3(0.,.19,.17)*exp(-top*top)*beam*beam*weave;
   }else if(t<7.5){
     float grooves=lineAt(slope.y*280.,.18,stepDx);
     tint=pigment*(.82-.58*grooves+.27*l+.21*gloss);
   }else if(t<8.5){
     tint=pigment*(.82+.33*glow+.16*l)+warm*.044;
     // 白い台の起伏。灯は幕側の天井の縁にあるため、奥へ向く斜面が明るい。
     if(t>8.1)tint*=.64+.42*abs(dot(N,normalize(vec3(.139,.8,-.584))));
   }else if(t<9.5){
     float pool=spots(q*.328+.24);
     tint=pigment*(.42+.56*pool+.19*glow)+warm*(.068+.073*gloss)*pool;
     tint+=.013*(hashSpot(floor(q*160.))-.5)*(1.-smoothstep(.002,.014,seamDx));
   }else if(t<10.5){
     tint=pigment*vec3(.87,.98,1.14)*(.95+.22*sin(speed*.39+q.x*1.27+q.y*.48));
   }else if(t<11.5){
     tint=pigment*(.23+.43*glow+gloss*.21);
   }else if(t<12.5){
     // 協会映像192〜214秒の色相と灯数を周期へ写す。各光柱は直径と光路長を反映。
     float band=floor(angle*4.7746483+.5);
     float lit=.31+.68*showWave;
     float chosenBeam=1.-step(.43,abs(mod(band+2.,5.)-2.));
     float slant=smoothstep(.24,.71,showPhase);
     float mainBeam=mix(chosenBeam,1.,slant);
     float density=1.-(h-.02)/12.632;
     float width=.038+.126*density;
     float a=band*.20943951;
     vec3 axis3=vec3(cos(a),0.,sin(a));
     vec3 long3=normalize(vec3(0.,1.,0.)-axis3*.1668);
     vec3 cross3=cross(long3,vec3(roomAxis(V.xz).x,V.y,roomAxis(V.xz).y));
     vec3 arcPos=vec3(q.x,0.,q.y)-(1.016+2.107*density)*axis3;
     float offset=abs(dot(arcPos,normalize(cross3)))/width;
     float fade=exp(-offset*offset*6.9)*(1.-smoothstep(.47,.919,offset));
     float edge=smoothstep(.83,4.85,h);
     float filament=.82+.18*cos(17.21*a+2.39*h+sin(h*1.58-a)*1.46+time*.37);
     float shaping=(.25+.7*edge)*(.35+.624*smoothstep(.03,3.6,length(cameraPosition-P)));
     float textureNoise=hashSpot(vec2(floor(angle*360.),floor(67.*h-speed*4.)));
     float blend=mix(.461+.66*textureNoise,filament,.69);
     tint=showColor*(1.097+.312*lit);
     opacity=mainBeam*shaping*blend*(.252+.199*chosenBeam+.091*lit)*fade;
   }else if(t<13.5){
     tint=pigment*(.52+.29*l+.17*glow)+warm*hot*.17;
   }else if(t<14.5){
     float sideGlow=exp(-2.6*abs(q.y-8.294));
     float blue=exp(-abs(q.y-14.383)*.661);
     float lounge=exp(-2.1*abs(q.y-11.051))*sat(.5+.53*cos((q.x-1.242)*1.424));
     tint=pigment*.447+warm*(sideGlow*.64+lounge*.535)+vec3(.12,.245,.43)*blue*(.32+gloss);
   }else if(t<15.5){
     // 座面の織り、壁際での金物の照り返し。
     float fibres=(hashSpot(floor(P.xz*181.+P.y*147.))-.5)*.068*(1.-smoothstep(.0017,.019,seamDx));
     tint=pigment*(.312+.185*l+.267*glow+fibres)+vec3(.138,.18,.22)*rim;
     tint+=vec3(.15,.278,.354)*hot+warm*gloss*.049;
   }else if(t<17.5){
     vec2 lightA=q-vec2(-11.2,4.78),lightB=q-vec2(-7.21,1.45);
     float reflected=.208*exp(-.45*dot(lightA,lightA))+.347*exp(-.573*dot(lightB,lightB));
     float room=.84+.09*glow+reflected;
     tint=pigment*vec3(.961,.924,.865)*room+warm*hot*.1;
     if(t>16.5)tint*=.96+.055*(hashSpot(floor(q*245.))-.5);
   }else if(t<18.5){
     vec3 eyeLight=normalize(vec3(-.614,1.,.517));
     float nr=abs(dot(N,eyeLight)),ng=abs(N.y);
     float highlight=pow(sat(dot(R,eyeLight)),18.);
     float turns=(.5+.5*sin(h*4.03+angle*4.-speed*.386));
     float thread=.54+.46*cos(121.*angle+22.*sin(12.*h));
     float density=.79+.21*mix(thread,1.,smoothstep(.002,.018,seamDx));
     float bounce=.093+.506*nr+.277*ng+.224*turns;
     tint=pigment*(mix(showColor,vec3(1.,.62,.61),.118)*bounce*density+.012);
     float accent=pow(sat(dot(normalize(vec3(-.76,.36,.51)),R)),6.);
     tint+=showColor*(highlight*.7+gloss*.235+rim*.32)*(.38+showWave);
     tint+=vec3(1.03,.47,.435)*(accent*.53+.37*rim)*(.46+.58*showWave);
     if(h>12.5)tint+=showColor*1.4;
   }else if(t<19.5){
     float dist=r-3.123;
     float lightFall=pow(.5+.5*cos(30.*angle),12.)*exp(-8.4*abs(dist));
     float direct=smoothstep(.21,.89,showPhase);
     float moon=.22+.8*direct;
     float shaft=.5+.5*cos(30.*angle+dot(R.xz,vec2(2.8,.358)));
     float specular=exp(-1.977*abs(dist))*.325*shaft;
     tint=vec3(.019,.014,.021)+showColor*(moon*lightFall*.846+specular*moon+.02*showWave);
   }else{
     float nLight=sat(dot(N,sun));
     float upper=abs(N.y);
     float coating=.935+.065*hashSpot(floor(q*1.77));
     float cov=0.;
     if(t>22.5){
       cov=lineAt(q.x*.9,.013,sw.x*.138)+.38*lineAt(q.y*.241,.007,sw.y*.073);
       coating=.967-.08*smoothstep(5.31,6.53,r);
     }else if(t>21.5){
       cov=lineAt(U.y*1.248,.023,(sw.x+.91*sw.y)*.238);
     }else if(t>20.5){
       cov=lineAt(h*7.82,.256,abs(stepDx)*.028+.08)*(1.-upper);
       coating*=.73+.245*upper;
     }
     float bright=smoothstep(11.83,12.69,P.y);
     float base=.33+.19*upper+.53*nLight;
     vec3 skyFlash=vec3(.28,.348,.458)*rim+vec3(1.,.917,.853)*pow(sat(dot(sun,R)),38.);
     vec3 alloy=pigment*(.81+.19*coating)*(.82+.18*bright)*(1.-.291*cov);
     tint=alloy*mix(vec3(.945,.987,1.04)*base,vec3(.088,.101,.135)*(.69+.31*upper),e);
     tint+=skyFlash*(.078+.18*gloss)*(1.-.91*e);
   }
   // 西口の手前は実写229-0のように開口部越しに映る暗部を残す。
   // 目が開口を越えると、待合の内観で見える陰影へ滑らかに移す。
   vec2 obs=roomAxis(cameraPosition.xz-vec2(19.184,51.502));
   float zone=min(min(obs.x+16.17-.216*obs.y,16.218-obs.y),min((obs.y+.35*obs.x+13.54)*.946,19.28-obs.x));
   float courtyard=1.-smoothstep(-3.212,2.4,zone);
   float western=(1.-smoothstep(1.82,4.66,cameraPosition.x));
   float patio=max(courtyard,western)*(1.-smoothstep(3.77,6.12,P.y));
   if(t<2.5 || t>5.5&&t<6.5){
    float dr=.0;
    if(t<1.5&&t>.5){
     dr=smoothstep(.0,.276,P.x-2.17)*(1.-smoothstep(3.42,5.87,P.x));
     float zoneGate=exp(-abs(P.z-47.985)*1.242)+.14*exp(-abs(P.z-52.651)*1.393);
     float pools=exp(-abs(P.x-4.161)*.355)*zoneGate;
     tint+=vec3(1.,.706,.391)*pools*e*(.226+.681*rim)*(.862+.643*rain);
    }
    vec3 seen=mix(vec3(.088,.106,.132)+.316*dr,vec3(.764,.722,.669)+.217*dr,e);
    if(t>1.5&&t<2.5)seen=mix(vec3(.076,.055,.078),vec3(1.21,.867,.622),e);
    tint*=mix(vec3(1.),seen,patio);
    if(t>1.15&&t<1.31){
     // 南の渡り。室内の赤や室内照明を残さず、開口部への接近で外光を絞る。
     float lit=smoothstep(16.64,19.45,q.y);
     float lightIn=.21+.79*lit;
     float edgeShine=pow(sat(dot(R,sun)),21.)*(.056+.91*rain);
     vec3 slab=vec3(.33,.328,.347)*(.54+.65*lit+.102*rim);
     vec3 b=mix(slab,vec3(.068,.058,.081)*(.788+.253*lightIn),e);
     tint=b*(.829+.36*tileNoise+.675*tileJoint+.415*roughTile)+vec3(1.,.831,.607)*edgeShine*lightIn;
     tint+=e*vec3(.281,.084,.136)*exp(-.724*abs(q.y-16.79))*(.208+.524*rim);
    }
   }
   gl_FragColor=vec4(haze(tint,P),opacity);
 }`})
 mat.forceSinglePass=true
 return mat
}

// 西の待機空間、出口、導入展示。形状の根拠は設計者の発表図2・3・5と石本建築事務所の内観。
function waiting(b,g){
 const {at,floor,wall,row,beam,strip,post}=parts(b)
 const glass=parts(g),iron=0x202024,dark=0x141318
 floor(edge,F,0x605e61,1)
 row(eastWall,-.015,F,0x292a2e,0)
 // 既設の広場からゲートの内側へ。水盤の上まで一様に広げない。
 const west=z=>4.992-.025931*z
 const ramp=(l,r,a,d,y,w)=>{
  const f=(p,h)=>new T.Vector3(p[0],h,p[1])
  b.quad(f(l,y),f(r,y),f(a,w),f(d,w),0x696767,1)
 }
 ramp([2.41,45.59],[2.41,55.45],[west(55.45)+.02,55.45],[west(45.59)+.02,45.59],.009,F)
 ramp([9.295,37.162],[11.442,36.692],[12.66,38.773],[10.535,38.98],.012,F+.003)
 // 南。角の黒い小割、3枚の受枠と縦溝。網の手前で床を分断しない。
 const stonePt=(u,v,dh=0)=>at([u,v],landingHeight(v)+dh)
 const left=v=>stonePt(landingEdge(v,false)+.012,v)
 const right=v=>stonePt(landingEdge(v,true)-.012,v)
 const slabEnd=16.381
 b.quad(left(slabEnd),right(slabEnd),right(deckLip),left(deckLip),0x686770,1.22)
 // 南の二列の細い排水溝。縁金物は別面とし、真横からも見せる。
 const seam=(x,z,u,v,y,w,h,c,k=3.2)=>b.bar(stonePt(x,z,y),stonePt(u,v,y),w,h,c,k)
 for(const x of [-5.422,-2.801]){
  seam(x,20.981,x,21.94,.001,.087,.003,0x17191e,0)
  for(let j=-2;j<=2;j++)seam(x+j*.019,20.972,x+j*.019,21.946,.004,.007,.004,0x686971)
  for(let j=0;j<9;j++)seam(x-.042,21.002+j*.114,x+.042,21.002+j*.114,.004,.005,.004,0x43464a)
 }
 for(const [u,v,r]of [[-3.71,19.635,.344],[-4.25,20.557,.344],[-3.356,20.557,.344],[-3.684,18.389,.244]]){
  for(const j of [-1,1]){
   const q=j*r
   seam(u+q,v-r,u+q,v+r,.0016,.024,.003,0x26282a,0)
   seam(u-r,v+q,u+r,v+q,.0016,.024,.003,0x26282a,0)
   seam(u+q,v-r,u+q,v+r,.0045,.008,.003,0x7a7e84)
   seam(u-r,v+q,u+r,v+q,.0045,.008,.003,0x7a7e84)
  }
 }
 seam(-6.01,deckLip,-2.44,deckLip,-.002,.023,.006,0x463931,0)
 // 6-0で金属の柱の間、奥に台があり、その先で目線が遮られる。
 const stand=(u,v,y)=>at([-3.155+u,16.061+v],F+y)
 b.bar(stand(-.329,0,.45),stand(.329,0,.45),.469,.868,0x191923,0)
 b.bar(stand(-.363,0,.902),stand(.363,0,.902),.538,.039,0x4a4647,3.2)
 b.bar(stand(-.142,.013,.925),stand(-.142,.013,1.177),.088,.078,0x27445a,3)
 b.bar(stand(.051,0,.961),stand(.051,-.032,1.215),.175,.023,0x453f42)
 b.quad(stand(-.047,.026,.926),stand(.145,.026,.926),stand(.145,-.009,1.218),stand(-.047,-.009,1.218),0xd5ccca,3.2)
 b.quad(stand(-.045,.039,.931),stand(.143,.039,.931),stand(.143,.034,.973),stand(-.045,.034,.973),0xa04e4b,0)
 b.bar(stand(-.025,.25,.538),stand(-.025,.25,.849),.241,.014,0xd4d7e1,3.2)
 b.quad(stand(-.127,.265,.556),stand(.081,.265,.556),stand(.081,.265,.631),stand(-.127,.265,.631),0x2e658d,3.2)
 const mainVoid=arc(5.13,stairB,Math.PI*2+stairA,65).concat(arc(7.28,stairA,stairB,39))
 // ピロティの天井と折板。窓に近い帯のみ天井が低い。
 const cap=[[-15.62,-3.81],[-15.49,-5.86],[-14.43,-7.66],[-12.82,-8.82],[-8.58,-10.15],[-4.8,-4.91],[-6.98,.066],[-4.8,5.35],[0,7.41],[.03,15.53],[-8.38,15.53],[-10.84,14.52],[-12.47,12.09]]
 floor(cap,3.67,0x181719,0)
 floor(insideLine(.072),4.54,0x0e0f11,0,[mainVoid,[escal(4.96,-1.14),escal(11.37,-1.14),escal(11.37,1.14),escal(4.96,1.14)]])
 // 取り付け金物と通路の天井。中央は円筒シアターの周りを巻く。
 for(let i=0;i<51;i++){
  const u=-15.16+i*.295,v=Math.min(14.2+Math.min(0,(u+11)*2.16),(u+16.226)*4.72-3.4)
  const begin=-Math.sqrt(Math.max(0,7.45*7.45-u*u))+1.32
  const start=u< -8.3?(-8.91+Math.max(0,-u-13)*1.62):Math.max(.5,-begin)
  beam([u,start],[u,v],3.648,.104,.041,0x333236)
 }
 for(const z of [-7.4,-4.44,-1.34,1.79,4.9,8.02,11.15,14.16]){
  const left=Math.max(-15.03+Math.max(0,z)*.214+Math.max(0,-z-6.29)*.56,-15.585+z*.214)
  const right=z>8?-.09:-Math.sqrt(Math.max(.3,8.21*8.21-z*z))
  beam([left,z],[right,z],3.572,.116,.158,0x35383e)
  beam([left,z+.139],[right,z+.139],3.555,.048,.054,0x0a090d)
  for(let t=left+.6;t<right-.2;t+=1.453){
   post([t,z+.139],.036,3.385,.137,iron,0,8)
   post([t,z+.139],.048,3.366,.022,0xffe4b9,4,8)
  }
 }
 for(const r of [8.96,9.5,9.84,10.11,10.43]){
  const a=arc(r,1.571,3.759,56)
  strip(a,3.41,.093,.093,0x242125,0)
  strip(a,3.37,.078,.023,0x524953,0)
 }
 // 鏡面赤の鋼板は手前へ開き、上端が張り出す。裏側は避難路・シアターの暗い壁。
 const flare=(a,h)=>polar(7.82-.18*Math.cos(a)+.204*h+.0401*h*h,a)
 const rowCuts=[0,.078,.151,.4,.8,1.18,1.58,2,2.4,2.8,3.12,3.34,3.55,3.75,4.8]
 const arcEnd=3.806
 for(let j=1;j<rowCuts.length;j++){
  const h=rowCuts[j-1],k=rowCuts[j]
  for(let i=0;i<58;i++){
   const a=1.571+(arcEnd-1.571)*i/58,d=1.571+(arcEnd-1.571)*(i+1)/58
   b.quad(at(flare(a,h),h+F),at(flare(d,h),h+F),at(flare(d,k),k+F),at(flare(a,k),k+F),
      k<=.151?0x9a5748:k<3.54?0xc10c22:0x181619,k<=.151?3:k<3.54?2:0)
  }
 }
 for(const y of [3.24,3.38,3.52]){
  const a=[]
  for(let i=0;i<=69;i++)a.push(flare(1.571+(arcEnd-1.571)*i/69,y+.26))
  strip(a,F+y,.055,.04,0x231b1e,0)
 }
 // 内外の網の間に、幅を残した通路とシャドーライン。
 const railEdge=insideLine(.158)
 for(let j=1;j<railEdge.length;j++){
  const a=railEdge[j-1],d=railEdge[j]
  if(a[0]< -13&&a[1]> -9.56||a[0]< -9&&a[1]>9){
   beam(a,d,3.65,.188,.072,iron)
  }
 }
 for(const [x,z]of gatePosts)b.post(x,z,.021,F,3.56,0x222227,3,7)
 for(const z of gateFins){
  const hi=z<50?2.82:3.17
  const p=new T.Vector3(west(z),F,z),q=p.clone().add(new T.Vector3(.92,0,.021))
  b.quad(p,q,q.clone().setY(hi),p.clone().setY(hi),iron,0)
  b.bar(q,q.clone().setY(hi),.036,.043,0x696667,3)
 }
 for(const [x0,x1] of [[-2.56,0],[-8.08,-3.86]]){
  beam([x0,15.5],[x1,15.5],3.596,.18,.112,0x3d4247)
  for(let x=x0;x<=x1+.01;x+=.985)post([x,15.5],.018,F,3.54,0x353941,3,7)
 }
 // 南小口の内側は、黒い短い返しをつける。
 for(const u of [-3.89,-2.33])wall([u,15.2],[u,16.37],F,3.69,iron)
 // 5.5秒の正面開口。黒枠とその手前の曇り部、上の透明面、協賛表示の側の透明面を別部材にする。
 const r1=[-.126,9.46],r2=[0,11.94],l=[0,14]
 const p=[-1.68,8.77]
 glass.wall(p,r1,F,F+.99,0xb6c1c5,5.44)
 glass.wall(p,r1,F+.99,F+3.06,0xb6c1c5,5)
 glass.wall(r2,l,F,F+3.06,0xb6c1c5,5)
 for(const pair of [[p,r1],[r1,r2],[r2,l]]){
   const [x,z]=pair[0]
   post([x,z],.033,F,3.14,0x101114,3,8)
   beam(...pair,F+3.07,.085,.1,0x101114)
   beam(...pair,F+.031,.065,.06,iron)
  }
 beam(p,r1,F+.989,.033,.032,0x39393f,3)
 wall([0,7.68],[0,14],F+3.06,4.89,iron)
 row(opening.slice(1),F,4.69,0x101012)
 wall([0,7.81],[0,9.43],F,3.72,0xb31723,2)
 post([-.647,13.623],.172,F,.046,0x595556,3,14)
 beam([-.65,13.253],[-.65,14.003],F+1.103,.26,1.99,0x171617)
 beam([-.812,13.295],[-.812,13.961],F+1.21,.02,1.35,0xd52a32,10)
 // 透明面前の青い機器と白い枠、左の端末、ゴムマット。
 beam([-1.206,8.945],[-1.206,9.66],F+.585,.543,1.17,0x30639f,8)
 beam([-1.491,8.959],[-1.491,9.65],F+.967,.028,.327,0xb3b4aa,3)
 beam([-1.215,8.931],[-1.215,9.66],F+1.22,.561,.117,0xe7e4d8,8)
 beam([-1.218,9.05],[-1.218,9.524],F+1.33,.267,.146,0x1d1c21)
 for(let j=0;j<14;j++)beam([-1.515,8.971],[-1.515,9.631],F+.818+j*.023,.014,.008,0x373932)
 for(let j=0;j<3;j++)post([-1.43+.439*j,9.44],.031,F,.943,0x847e73,3)
 floor([[-2.14,9.52],[-.05,9.52],[-.05,11.86],[-2.14,11.86]],F+.006,0x4b4441,9)
}

// 設計者の発表図の上下階を同じ巻上げ軸で結ぶ。上端の背面は吹抜けとして切り欠く。
function promenade(b,g){
 const {at,floor,wall,row,beam,strip,post}=parts(b),glass=parts(g)
 const charcoal=0x141316,steel=0x999897,coal=0x1b181b
 const hole=arc(5.12,stairB,Math.PI*2+stairA,65).concat(arc(7.28,stairA,stairB,39))
 const landing=[escal(5.08,-1.14),escal(11.35,-1.14),escal(11.35,1.14),escal(5.08,1.14)]
 // 上り口の角は外装に触れない。裏側の実測できない機械室側には足を入れない。
 floor(insideLine(.084),top,0x5e575e,9,[hole,landing])
 row([...landing,landing[0]],4.535,top,0x262227)
 row([...hole,hole[0]],4.54,top,0x171518)
 floor(insideLine(.57),10.86,0x111015,0,[arc(4.74,0,Math.PI*2*95/96,95)])
 row(secondWall,top,10.86,charcoal)
 for(const p of partition)row(p,top,10.86,0x101014)
 // 上りのエスカレーター。段の溝と黄の境界、下端の巻返し、左右の透明な転落防止板。
 const atS=(s,t,h=0)=>at(escal(s,t),rise(s)+h)
 const l=8.49/30
 for(let i=-1;i<=30;i++){
  const x=i<0?0:i>29?9.7:1.21+l*i,d=i<0?1.21:i>29?11.33:x+l
  const y=rise((x+d)/2),next=rise(d+.5*l)
  beam(escal(x,0),escal(d,0),y-.036,1.102,.072,0x626065,7)
  if(i<30)wall(escal(d,-.55),escal(d,.55),y,next,0x38373a,7)
  beam(escal(d-.022,-.55),escal(d-.022,.55),y+.003,.018,.006,0xe0ae41,8)
 }
 for(const sign of [-1,1]){
  const rails=[[0,.056],[1.21,.056],[9.70,.056],[11.33,.056]]
  for(let j=1;j<rails.length;j++){
   const x=rails[j-1][0],q=rails[j][0],w=sign*.647
   b.bar(atS(x,sign*.527,.007),atS(q,sign*.527,.007),.024,.009,0xeec34d,8)
   b.bar(atS(x,w,.018),atS(q,w,.018),.158,.228,0x8e8b89,3)
   b.bar(atS(x,sign*.905,-.141),atS(q,sign*.905,-.141),.378,.445,0x848386,3)
   g.quad(atS(x,w,.126),atS(q,w,.126),atS(q,w,.947),atS(x,w,.947),0xc2c6cf,5)
   for(const h of [.168,.906,.957])b.bar(atS(x,w,h),atS(q,w,h),.034,.02,0xb1b2b3,3)
   b.bar(atS(x,w,1.),atS(q,w,1.),.085,.053,charcoal)
   b.bar(atS(x,w+.05*sign,.846),atS(q,w+.05*sign,.846),.014,.021,0xffe7c2,4)
  }
  for(const end of [0,11.33]){
   const p=escal(end,sign*.647),hs=end?top:F
   let last
   for(let j=0;j<=14;j++){
    const a=j*Math.PI/14,x=end+(end?1:-1)*Math.sin(a)*.397,r=at(escal(x,sign*.647),hs+.595+.405*Math.cos(a))
    if(last){
     b.bar(last,r,.085,.052,charcoal)
     g.tri(last,r,at(p,hs+.565),0xc2c6cf,5)
    }
    last=r
   }
  }
 }
 const maroon=0xb80826
 for(const sign of [-1,1])for(const [a,c]of [[0,1.21],[1.21,9.7],[9.7,11.33]]){
   const q=(s,h)=>atS(s,sign*1.092,h)
   b.quad(q(a,-.26),q(c,-.26),q(c,.115),q(a,.115),0x848483,3)
   if(sign>0)b.quad(atS(a,-1.09,-.29),atS(c,-1.09,-.29),atS(c,1.09,-.29),atS(a,1.09,-.29),charcoal,0)
 }
 // 二階に出ている赤い壁は吹抜けの範囲まで。着床側の下部は動線を折り返す空間。
 const tall=(s,h)=>at(escal(s,1.091),h)
 for(const [a,d]of [[-.68,1.21],[1.21,5.08],[5.08,9.7],[9.7,11.44]]){
  const cap=a<5?4.48:9.24
  const foot=s=>Math.max(F,rise(s)-.29)
  b.quad(tall(a,foot(a)),tall(d,foot(d)),tall(d,cap),tall(a,cap),maroon,2)
 }
 for(const h of [.185,.926])for(const [a,c] of [[0,1.21],[1.21,9.70],[9.70,11.31]]){
   b.bar(atS(a,1.035,h),atS(c,1.035,h),.02,.044,0xffdfbc,4)
 }
 for(const [s,h,w,d,,metal]of prints){
   const y=h+F
   beam(escal(s-w*.5-.03,1.045),escal(s+w*.5+.03,1.045),y,.069,d+.054,metal?0x9b643c:0x181717,metal?3:0)
   beam(escal(s-w*.5,1.006),escal(s+w*.5,1.006),y,.012,d,0xbcb8b6,8)
 }
 // 2階上端の柱と梁。天井桟とスポットは庇と区別する。
 for(const p of [[8.26,13.86],[10.23,7.14],[13.78,4.98],[12.45,-10.1],[-11.42,12.9],[-13.38,-6.68]])
   post(p,.144,top,5.82,0x262429,3,14)
 for(let i=0;i<8;i++){
  const v=4.6+i*1.44,edge=i===7?18.63:19.2
  beam([6.24,v],[edge,v],10.48,.19,.24,0x212326)
  beam([6.32,v-.09],[edge-.1,v-.09],10.21,.034,.055,0x464349)
  for(let j=0;j<4;j++){
   const p=[6.89+j*3.66,v]
   post(p,.086,10.01,.276,0x141516,0,7)
   post(p,.069,9.988,.025,0xffeed3,4,7)
  }
 }
 // 降り側の見通しと、ガラス手すりの端部。
 for(const [x,y]of [[escal(5.08,-1.14),escal(11.35,-1.14)],[escal(5.08,1.14),escal(5.08,-1.14)]]){
  glass.wall(x,y,top+.065,top+1.117,0xa4babb,5)
  beam(x,y,top+1.14,.07,.069,steel,3)
  beam(x,y,top+.045,.077,.086,steel,3)
  const n=Math.ceil(Math.hypot(x[0]-y[0],x[1]-y[1])/1.21)
  for(let j=0;j<=n;j++)post(plus(x,[y[0]-x[0],y[1]-x[1]],j/n),.021,top,1.126,steel,3,6)
 }
 // まほろば側の黒い階段。階段開口の内側に円筒の耐震壁、外側に手すり。
 for(let j=0;j<stairSteps;j++){
  const a=stairA+(stairB-stairA)*j/stairSteps,d=stairA+(stairB-stairA)*(j+1)/stairSteps
  const y=stepLevel((a+d)/2),l=stepLevel(d+(d-a)*.5)
  floor([polar(5.14,a),polar(7.3,a),polar(7.3,d),polar(5.14,d)],y,0x353036,9)
  wall(polar(5.14,d),polar(7.3,d),l-.012,y,0x18171b)
  beam(polar(5.21,d-.004),polar(7.25,d-.004),y+.007,.041,.014,0x8d8375,8)
  for(const r of [5.215,7.195]){
    if(j%2===0)post(polar(r,a),.026,y-.081,1.04,0x262529,3,7)
    b.bar(at(polar(r,a),stepLevel(a)+.907),at(polar(r,d),stepLevel(d)+.907),.054,.061,0x474544,3)
    if(j%3===0)post(polar(r,a),.019,y+.158,.024,0xf8bc81,4,7)
  }
 }
 row(arc(7.281,stairA,1.25,36),F,10.9,coal)
 row(arc(7.281,1.25,stairB,6),F,top+.04,coal)
 row(arc(5.2,stairB,6.283+stairA,68),top,10.86,charcoal)
}

function roundWall(b){
 const {floor,row,strip}=parts(b)
 const inner=arc(4.69,-2.149,2.149,76),outer=arc(5.125,-2.149,2.149,76)
 floor(arc(4.72,0,2*Math.PI*79/80,79),F+.014,0x191619,19)
 floor(arc(4.77,0,2*Math.PI*79/80,79),F+13,0x030305)
 row(inner,F,13.115,0x0c0b0e)
 row(outer,F,4.66,0x171419)
 for(const i of [0,76])row([inner[i],outer[i]],F,4.63,0x20191e)
 row(arc(4.69,2.149,6.283185-2.149,35),3.48,13.115,0x100e12)
 row(arc(7.59,1.48,3.835,61),F,4.63,0x151318)
 for(const line of [northWall,backWall]){
  row(line,F,4.67,0x1a181e)
  strip(line,F+.14,.069,.031,0x866756,3)
 }
 // 避難口の足元灯。中央の床だけ暗く落とす。
 for(const r of [7.47,5.22]){
  strip(arc(r,1.68,2.07,12),F+.035,.029,.017,0x9c744f,4)
 }
}


// 部屋ごとに床の反射、実際に光る面と裏の枠を分け、入口から正対した時に壁を透かさない。
function upperRooms(b){
 const {at,row,wall,floor,strip,post,beam}=parts(b)
 const {egg,shape,link,person}=crafts(b),panels=[]
 const H=top,white=0xf9eedb,grey=0x24202a,silver=0xbdbcbc,blue=0x285679
 const garden=[4,7,1016,499],windowWall=[1029,5,500,501],carView=[3,516,1018,387]
 const seats=[1030,516,498,387],film=[3,929,1015,449],lantern=[1030,930,498,448]
 const edge=[[0,0],[1,0],[1,1],[0,1]]
 const board=(arr,h,size,area,f=0,weight=.076)=>{
  const [x,y,w,d]=area,len=arr.slice(1).map(([a,z],i)=>Math.hypot(a-arr[i][0],z-arr[i][1]))
  const total=len.reduce((sum,v)=>sum+v,0)
  let s=x
  for(let i=0;i<len.length;i++){
   const p=arr[i],q=arr[i+1],v=[(q[0]-p[0])/len[i],(q[1]-p[1])/len[i]]
   const n=[-v[1],v[0]],b=h+H,u=b+size,m=len[i]/total*w
   panels.push([at(p,b),at(q,b),at(q,u),at(p,u),s,y,m,d])
   const A=plus(p,n,-.018),B=plus(q,n,-.018)
   beam(plus(A,n,-weight/2),plus(B,n,-weight/2),(b+u)/2,weight,size+.06,grey)
   s+=m
   if(f){
    for(let j=0;j<=f;j++){
     const t=plus(p,v,len[i]*j/f)
     beam(plus(t,v,-.008),plus(t,v,.008),u-size/2,.064,size,0x251e21,11)
    }
   }
  }
  if(f){
   const rows=Math.max(1,Math.round(size/.266))
   for(let j=0;j<=rows;j++)strip(arr,H+h+size*j/rows,.052,.016,0x251e21,11)
  }else{
   for(const dy of [-.017,size+.017])strip(arr,H+h+dy,.032,.029,0x212227,3)
  }
 }
 const area=(x,z,w,d,h,c,k=0)=>floor(edge.map(([a,b])=>[x+w*a,z+b*d]),H+h,c,k)
 const rung=(x,z,y,w,d,t,c,k=13)=>beam([x-w/2,z],[x+w/2,z],H+y,d,t,c,k)
 function bush(x,z,y,s,i=0){
  const stem=[x,z,H+y]
  for(let j=0;j<19;j++){
   const a=i+2.39996*j,v=[Math.cos(a),Math.sin(a)],d=[v[1],-v[0]]
   const l=s*(.156+.03*(j%7)),h=s*(.135+.112*(j%5)),w=s*(.05+.009*(j%3))
   const center=plus(stem,v,l*.54),K=at(stem,H+y)
   const A=at(plus(center,d,w),H+y+h*.76),B=at(plus(center,d,-w),H+y+h*.76),E=at(plus(stem,v,l),H+y+h)
   const green=[0x466432,0x52813c,0x8ca737,0x467454,0x386846][(j+i)%5]
   b.tri(K,A,E,green,8);b.tri(K,E,B,green,8)
  }
 }
 for(const p of boxWalls)row(p,H,10.86,0x111016)
 // 曲面映像の中央に緑の展示台。エスカレーターを降り、台の手前を西へ歩く。
 board(gardenSide,.124,3.772,garden)
 board(gardenEnd,.134,3.69,garden)
 const island=[6.38,12.299],pivot=[8.656,10.702]
 post(island,.971,H,.456,0x53554a,9,30)
 post(island,.957,H+.451,.055,0x344f26,13,30)
 for(let i=0;i<18;i++){
  const [a,v]=plus(island,polar(.55+.058*(i%6),i*2.399))
  bush(a,v,.49,.82+.18*(i%5),i)
 }
 person(island,H+.478,.876,2,0x5e4b34)
 post(pivot,.55,H,.023,0xf3eeeb,4,22)
 shape(pivot,[[H+.021,.49,.49],[H+.284,.38,.38],[H+.862,.197,.197],[H+.93,.208,.208],[H+.935,.01,.01]],0xece8e9,8,20)
 for(let i=1;i<=5;i++)post(pivot,.516-.064*i,H+i*.15,.039,i%2?0x628749:grey,13,16)
 for(const t of [-1,1]){
  link([...pivot,H+.917],[8.656+.335*t,10.694,H+1.461],.035,0xd5d5d5,3)
  link([8.656+.335*t,10.694,H+1.461],[8.627+.253*t,10.755,H+1.64],.031,silver,3)
 }
 egg(pivot,H+1.208,.103,.145,.179,0x524844,3)
 // 乗り物展示。長い座面と向かい合う座面を分け、天井の曲線灯と発光板は実体を持つ。
 floor([[-5.208,7.5],[3.941,7.5],[3.941,14.989],[-5.208,14.989]],H+.007,0x37404d,14)
 board(ride.slice().reverse(),.463,3.44,carView)
 board([[-8.134,13.388],[-8.134,7.597]],.504,2.816,seats)
 const bench=(p,q,parts,n=1)=>{
  const w=Math.hypot(q[0]-p[0],q[1]-p[1]),v=[(q[0]-p[0])/w,(q[1]-p[1])/w],d=[v[1]*n,-v[0]*n]
  const atU=(a,b)=>plus(plus(p,v,a),d,b)
  const span=(u,h,b,w,l,t,c,k=0)=>beam(atU(u-l/2,b),atU(u+l/2,b),H+h,w,t,c,k)
  span(w/2,.238,-.008,.512,w,.299,0x171d23)
  span(w/2,.09,-.252,.034,w,.053,0xf8dd93,4)
  for(let i=0;i<parts;i++){
   const x=w*(i+.5)/parts,l=w/parts-.017
   span(x,.436,-.024,.59,l,.137,blue,15)
   span(x,.598,.221,.139,l,.201,0x132d44,15)
   span(x,.813,.249,.139,l,.27,blue,15)
   span(x,.968,.269,.15,l,.087,0x204564,15)
   span(x,.495,-.312,.008,l,.008,0x6292a9,15)
  }
  for(const u of [.034,w-.034]){
   span(u,.506,0,.624,.064,.31,0x1b3546,15)
   const rail=[[.28,1.031],[.154,.938],[-.218,.741],[-.277,.7],[-.285,.422]]
   for(let j=1;j<rail.length;j++){
    const [a,h]=rail[j-1],[b,y]=rail[j]
    link([...atU(u,a),H+h],[...atU(u,b),H+y],.042,silver,3)
   }
  }
 }
 bench(...benches,11)
 for(let i=0;i<sofas.length;i++){
  const u=sofas[i],n=i%2?1:-1
  bench([u,11.331],[u,13.925],3,n)
  post([u,14.057],.033,H,.985,silver,3,8)
  post([u,14.057],.038,H+.97,.045,0xf4cd90,8)
 }
 const ceiling=(x,z,t=0)=>{
  const a=(z-11.16)*.271
  return at([x,z],H+3.42+.563*Math.cos(a*1.4)+t)
 }
 for(const v of [9.1,13.41]){
  b.bar(ceiling(-5.17,v),ceiling(3.94,v),.087,.082,0x232634,3)
  b.bar(ceiling(-5.17,v,-.049),ceiling(3.94,v,-.049),.032,.014,0xc7e0ff,4)
 }
 for(let j=0;j<5;j++){
  const x=-5.071+j*2.189
  for(let i=0;i<12;i++)b.bar(ceiling(x,7.51+i*.61,.262),ceiling(x,7.51+(i+1)*.61,.262),.054,.069,0x22252b)
 }
 for(let j=0;j<11;j++)for(let i=0;i<6;i++){
  const x=-4.617+j*.766,z=8.245+i*1.109,l=(j*5+i*3)%9*.176
  const w=.279+.021*((j+i*7)%4)
  const square=s=>edge.map(([u,v])=>ceiling(x+w*((2*u-1)*Math.cos(l)-(2*v-1)*Math.sin(l)),z+w*((2*u-1)*Math.sin(l)+(2*v-1)*Math.cos(l)),s))
  const low=square(.053),high=square(.153)
  b.quad(...high,0x0c1017)
  b.quad(...low,[0x587fdf,0xacc1ff,0x305ec4,0x497bcb,0x928bca,0x749cd6][(3*j+5*i)%6],10)
  for(let t=0;t<4;t++)b.quad(low[t],high[t],high[(t+1)%4],low[(t+1)%4],0x13181d)
 }
 // 居間。壁面から浮く額の背面光、色を分けた円形の敷物、庭に向いた食卓。
 const room=[[-14.93,-1.46],[-5.71,-1.46],[-5.71,5.828],[-12.72,5.828],[-14.273,4.79]]
 floor(room,H+.007,0xeee2cb,16)
 row(room.slice(3).concat([room[0]]),H,10.51,0xe1d3b3,16)
 row(room.slice(0,2).map(([x,z],j)=>[j?-9.406:x,z]),H,10.51,0xeadeca,16)
 wall([-7.199,-1.49],[-5.686,-1.49],H,10.51,0xeee0c5,16)
 row([[-5.69,.2],[-5.69,5.766]],H,10.51,0xdac9b8,16)
 wall(...familyBack,H,10.52,0xd9c39c,16)
 board(familySide,.018,3.85,windowWall)
 const circle=[-10.266,2.941],A=-.592
 const loc=([x,v])=>plus(circle,[x*Math.cos(A)-v*Math.sin(A),x*Math.sin(A)+v*Math.cos(A)])
 const cross=(p,q,h)=>{
  const dx=q[0]-p[0],dz=q[1]-p[1]
  let last=p
  for(let j=1;j<=8;j++){
   const t=j/8,u=[p[0]+dx*t,p[1]+dz*t]
   if((Math.hypot(...u)<h)!==(Math.hypot(...last)<h)){
    const b=dx*p[0]+dz*p[1],a=dx*dx+dz*dz,d=Math.sqrt(Math.max(0,b*b-a*(p[0]*p[0]+p[1]*p[1]-h*h)))
    const s=(-b+(Math.hypot(...u)<h?-d:d))/a
    return [p[0]+dx*s,p[1]+dz*s]
   }
   last=u
  }
 }
 const pigments=[0x6b142d,0x9c442e,0x8c3240,0xe5b442,0xa28779,0x394f66,0xd9b175,0x462c3f,0x74705f,0xcf6945,0x335965]
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
  const rect=edge.map(([x,z])=>[(i+x)*.757,(j+z)*.757]),piece=[]
  for(let k=0;k<4;k++){
   const p=rect[k],q=rect[(k+1)%4]
   if(Math.hypot(...p)<2.056)piece.push(p)
   const hit=cross(p,q,2.056)
   if(hit)piece.push(hit)
  }
  // 円周に沿って色の境界を分割する。
  for(let m=0;m<96;m++){
   const p=polar(2.056,m*Math.PI/48)
   if(p[0]>=rect[0][0]&&p[1]>=rect[0][1]&&p[0]<=rect[2][0]&&p[1]<=rect[2][1])piece.push(p)
  }
  if(piece.length<3)continue
  const x=piece.reduce((a,p)=>a+p[0],0)/piece.length,y=piece.reduce((a,p)=>a+p[1],0)/piece.length
  piece.sort((p,q)=>Math.atan2(p[1]-y,p[0]-x)-Math.atan2(q[1]-y,q[0]-x))
  floor(piece.map(loc),H+.014,pigments[(i*13+j*5+62)%11],17)
 }
 function stool([x,z],c,r=.38,base=0){
  const y=H+base
  for(const s of [-1,1])for(const t of [-1,1])link([x+s*r*.8,z+t*r*.76,y],[x+s*r*.68,z+t*r*.616,y+.43],.037,0x845238)
  beam([x-r,z],[x+r,z],y+.459,1.72*r,.115,c,15)
  beam([x-r*.96,z-.76*r],[x+r*.96,z-.76*r],y+.695,.098,.54,c,15)
  beam([x-r,z-.8*r],[x+r,z-.8*r],y+.946,.157,.093,c,15)
  for(const sign of [-1,1])beam([x+r*sign,z-.753*r],[x+r*sign,z+.641*r],y+.67,.094,.218,c,15)
 }
 stool([-12.28,4.269],0xb92e37,.435)
 stool([-8.697,4.723],0x4f3936,.411)
 const veneer=0x976139
 rung(-10.4,5.514,1.546,2.94,.162,1.998,0xbb8c5a,16)
 rung(-10.4,5.47,2.58,2.867,.136,.035,0xffdb90,4)
 rung(-10.4,5.368,.559,2.914,.436,.542,veneer,16)
 for(let j=0;j<5;j++)rung(-11.626+j*.611,5.138,.561,.01,.025,.521,0x392113)
 for(let j=0;j<11;j++){
  const a=-11.34+.457*(j%5)+.04*Math.cos(11*j),h=1.11+.424*Math.floor(j/5)+.11*Math.sin(4*j)
  rung(a,5.395,h,.37,.07,.319,grey,3)
  board([[a+.162,5.353],[a-.162,5.353]],h-.144,.289,[4+j*128,1403,120,125],0,.018)
 }
 for(const x of [-8.55,-8.19])post([x,5.48],.014,H+2.421,2.724,silver,3,6)
 rung(-8.32,5.414,1.664,1.345,.198,1.64,0xac7f48,16)
 board([[-7.755,5.306],[-8.88,5.306]],1.231,.84,[19,37,992,420])
 for(const [x,z,dx]of [[-13.148,.007,1.718],[-6.291,3.22,.776]]){
  rung(x,z,.779,dx,.644,.074,0xd2a476,16)
  for(const s of [-1,1])for(const k of [-1,1])post([x+dx*.437*s,z+.233*k],.03,H+.016,.739,0x815632,13,7)
 }
 for(const [x,z]of [[-13.619,.611],[-12.775,.57],[-6.31,2.66],[-6.27,4.249]])stool([x,z],0xc8b08f,.242)
 for(let j=0;j<24;j++){
  if(j%3===1)bush(-6.06,1.74+(j%11)*.278,.012,.988,j)
  else bush(-11.695+j*.141,5.143,.038,.553+.062*(j%4),j)
 }
 for(const p of [[-13.59,4.136],[-9.92,-.354]]){
  post(p,.027,H,1.626,0x815230,3,7)
  shape(p,[[H+1.325,.343,.343],[H+1.736,.238,.238],[H+1.746,.012,.012]],0xfad49b,8,16)
  post(p,.291,H+1.33,.014,0xffc163,4,14)
 }
 // 上下に積んだ透光展示。格子は映像面の手前にあり、端の見付けも実体を持つ。
 for(const [i,[a,q,s]]of doorLights.entries()){
  const w=Math.hypot(q[0]-a[0],q[1]-a[1]),slats=Math.round(w/.305)
  const seq=i===0?[q,a]:i===4?[a,q]:[a,q]
  board(seq,.122,2.49,s?[1370,928,143,448]:lantern,slats)
  beam(a,q,H+.069,.155,.135,0x4d3328)
  beam(a,q,H+2.69,.184,.185,0x301e14)
  if(i<4)board(seq,2.811,2.419,[1032,925,237,95],slats,.15)
  for(const p of [a,q]){
   post(p,.069,H,i<4?5.329:2.733,0x271912,11,4)
  }
 }
 // 森の映像が切り替わる小シアター。恒久席と床のフリースペースを分ける。
 board(cinemaWall,.695,2.522,film)
 const ax=[.948,-.318],front=[.318,.948],origin=[-4.37,-7.865]
 for(let j=0;j<2;j++){
  const p=plus(origin,ax,j*1.204-.681)
  beam(p,plus(p,ax,1.334),H+.304,.346,.073,0x716b69,13)
  for(const t of [.121,1.114])post(plus(p,ax,t),.024,H,.281,grey)
 }
 const marked=plus(origin,ax,-1.771),right=plus(marked,ax,.858)
 strip([marked,right,plus(right,front,1.375),plus(marked,front,1.375),marked],H+.012,.046,.011,0xd9d6ce,13)
 const pM=plus(plus(marked,ax,.39),front,.759)
 strip(arc(.195,.641,5.192,12).map(p=>plus(pM,p)),H+.012,.04,.009,white,13)
 strip([[-.081,-.259],[-.023,-.066],[.13,-.088],[.234,.031],[.29,0]].map(p=>plus(pM,p)),H+.014,.039,.009,white,13)
 post(plus(pM,[-.087,-.259]),.044,H+.011,.01,white,13)
 // 暗幕と3面の舞台。正面の網、木のベンチ、低い円卓と2脚、青い壁の照明を独立させる。
 for(const [a,b,c,d]of stagePlan){
  rung((a+c)/2,(b+d)/2,.171,c-a,d-b,.342,0x402d22)
  area(a,b,c-a,d-b,.347,a===3.44?0x89a52d:a===9.72?0x5679c5:0xaf8465,8)
 }
 board([[3.553,-13.94],[7.947,-13.94]],.39,2.618,[60,111,937,382])
 for(let i=0;i<4;i++)post([3.552+1.467*i,-13.8],.031,H+.345,2.713,silver,3,7)
 for(let j=0;j<2;j++)for(let i=-18;i<41;i++){
  const h=.399+Math.max(0,-i*.117),t=.399+Math.min(2.585,4.314-i*.117)
  if(h>=t-.01)continue
  const plane=y=>[3.536+i*.117+y-.399,-13.836,H+(j?3.384-y:y)]
  link(plane(h),plane(t),.008,0x789296,3)
 }
 for(let j=0;j<6;j++)rung(7.136,-12.41-.104*Math.min(j,3),j>3?.804+.192*(j-3):.779,1.482,.1,j>3?.17:.049,0x995331,8)
 for(const d of [-1,1])post([7.136+.569*d,-12.586],.041,H+.349,.427,0x513221)
 person([5.951,-12.821],H+.362,.78,4,0xe897ca)
 const robot=(x,z,s,base)=>{
  const y=H+base,c=0xbb8745
  for(let j=0;j<3;j++)link([x,z,y+.384*s],[...plus([x,z],polar(.33*s,2.09*j)),y],.081*s,0x222325)
  post([x,z],.092*s,y+.258*s,.712*s,0x171622,3)
  shape([x,z],[[y+.947*s,.14*s,.116*s],[y+1.1*s,.134*s,.119*s],[y+1.348*s,.221*s,.127*s],[y+1.394*s,.099*s,.106*s]],c,3,10)
  post([x,z],.046*s,y+1.39*s,.183*s,silver,3)
  egg([x,z],y+1.566*s,.116*s,.124*s,.15*s,0xd8b38a,8)
  for(const i of [-1,1]){
   const elbow=[x+.281*s*i,z+.098*s,y+(i<0?1.003:1.20)*s]
   const end=[x+.434*s*i,z+.22*s,y+(i<0?.922:1.505)*s]
   link([x+.16*s*i,z,y+1.33*s],elbow,.079*s,c)
   link(elbow,end,.069*s,silver)
   egg(end,end[2],.047*s,.052*s,.071*s,c)
   egg([x+.045*s*i,z+.117*s],y+1.57*s,.022*s,.011*s,.021*s,grey,13,6)
  }
 }
 robot(4.596,-12.36,1.076,.353)
 wall([13.2,-8.21],[13.2,-12.652],H+.335,H+3.765,0xa46a47,13)
 board([[13.128,-11.486],[13.128,-9.947]],.951,2.163,[519,89,367,377])
 for(let j=0;j<3;j++)beam([13.056,-11.55],[13.056,-9.914],H+.91+j*1.13,.112,.114,0x321f16)
 for(let i=0;i<2;i++){
  const z=-11.729+2.369*i,x=11.53
  stool([x,z],0xe4dcc5,.462,.356)
  person([x,z+.11],H+.586,.902,5,i?0xa32429:0xbbc8d4)
 }
 post([11.807,-10.331],.474,H+.767,.059,0xbb936f,8,24)
 post([11.807,-10.331],.061,H+.351,.425,grey,3)
 bush(12.931,-9.117,.363,1.961)
 beam([11.955,-7.608],[11.955,-5.33],H+2.048,.181,3.501,0x2e72ac,8)
 stool([10.267,-6.91],0xd4b897,.373,.363)
 person([10.24,-6.857],H+.562,.921,5,0x46515b)
 person([11.416,-6.43],H+.356,.972,3,0x34647e)
 robot(10.622,-5.706,.953,.354)
 post([10.439,-6.264],.298,H+1.327,.043,0x86344a,8,18)
 post([10.439,-6.264],.086,H+.342,1.,grey)
 for(let i=0;i<3;i++){
  const a=8.106+.539*i
  post([a,-12.093],.051,H+.349,2.72,0xb48450,13)
  beam([a,-12.093],[a,-13.406],H+2.846,.126,.099,0xc59255,13)
 }
 // 上部の照明レール。スポットの照射点は下の材質計算にも反映。
 for(const [x,z,u,v] of [[-13.51,4.79,-6.11,4.79],[-14.66,-.089,-7.31,-.089],[-5.73,-9.74,-1.03,-11.35],
  [3.573,-11.51,9.768,-11.51],[9.31,-12.092,9.31,-5.656],[-9.462,-5.64,-13.507,-4.998]]){
  beam([x,z],[u,v],9.376,.098,.089,0x38323a,13)
  for(let j=0;j<4;j++){
   const p=plus([x,z],[u-x,v-z],(j+.5)*.25)
   post(p,.097,9.032,.336,0x171218,13,8)
   post(p,.068,9.013,.02,0xffecc6,4,8)
  }
 }
 return panels
}

// まほろば。内側の有効高は13mで、塔屋の外形高と区別する。
// 公開360度の3体の配置と衣装の稜線を読む。顔・衣装は簡略な立体、動作は光だけを近似する。
function theatre(b,shafts){
 const {at,post}=parts(b),{link,egg}=crafts(b)
 const silk=0xe7dedc,shadow=0x17181c
 post([0,0],1.916,F+.005,.403,0x16141c,19,60)
 post([0,0],1.768,F+.408,.315,0x1e1626,19,60)
 for(let j=0;j<3;j++){
  const d=Math.PI+.244+2*Math.PI*j/3
  const V=polar(1,d),U=[-V[1],V[0]]
  const atP=(u,v,h=0)=>[u*U[0]+v*V[0],u*U[1]+v*V[1],F+h]
  const local=(u,v,h)=>at(atP(u,v),F+h)
  function mold(profiles,c=silk,n=20){
   for(let i=1;i<profiles.length;i++){
    const curve=([y,w,b,z,yaw=0],m)=>{
     const t=2*Math.PI*m/n+yaw
     return local(w*Math.sin(t),z+b*Math.cos(t),y)
    }
    for(let k=0;k<n;k++)b.quad(curve(profiles[i-1],k),curve(profiles[i],k),curve(profiles[i],k+1),curve(profiles[i-1],k+1),c,18)
   }
  }
  // 下から支える曲面・胴・額をそれぞれ異なる断面で作る。
  mold([[.72,.28,.292,.779],[1.112,.359,.231,.676],[1.592,.319,.216,.665],[1.924,.258,.186,.759],
   [2.124,.202,.139,.793],[2.316,.248,.166,.831],[2.473,.278,.181,.858],[2.559,.198,.126,.88],
   [2.63,.085,.083,.876],[2.739,.076,.087,.861],[2.816,.096,.091,.846]])
  mold([[2.705,.052,.073,.934],[2.767,.113,.154,.921],[2.818,.145,.155,.889],[2.913,.155,.186,.866],
   [3.018,.148,.18,.842],[3.091,.104,.127,.836],[3.124,.01,.012,.828]],0xfae8dd)
  for(const sign of [-1,1]){
   const x=sign*.068,p=atP(x,1.048,2.894)
   egg(p,p[2],.023,.017,.007,0xd3e5fa,4,8)
   const bend=.113*Math.cos(3*j+sign)
   const axis=[[.229*sign,.837,2.481,.091],[.307*sign,.859,2.469,.095],[.498*sign,.986,2.254+bend,.068],
    [.586*sign,1.062,2.321+bend,.063],[.796*sign,1.194,2.428+bend,.036],[.876*sign,1.215,2.461+bend,.042]]
   for(let w=1;w<axis.length;w++){
    const point=([x,z,h,r],i)=>local(x,z+r*Math.cos(i*.628319),h+r*Math.sin(i*.628319))
    for(let m=0;m<10;m++)b.quad(point(axis[w-1],m),point(axis[w-1],m+1),point(axis[w],m+1),point(axis[w],m),silk,18)
   }
   for(let m=-2;m<3;m++){
    const hand=[.87*sign,1.209+.012*m,2.46+bend],end=[(.997-.017*m*m)*sign,1.224+.023*m,2.544+.028*m+bend]
    link(atP(...hand),atP(...end),.014,silk,18)
   }
  }
  // 袖から裾へ向かう有機的な折れ。前と後ろをずらして空洞を持たせる。
  for(const sign of [-1,1]){
   const p=(i,k)=>{
    const a=i/18,t=k/16
    const curl=Math.sin(3.5*a*Math.PI+.839*t+.72*j)
    const ridge=sign>0?.835:.322
    const peak=1.968+ridge*a+.191*Math.sin(19.37*a+.47*j)*a-.174*Math.sin(4.76*a)
    const height=.722+(peak-.722)*t+.21*Math.sin(4.74*a+.2*t)*Math.sin(3.02*t)
    const wing=.017+.113*Math.sin(5.19*t+a)+a*(.759+.36*Math.sin(6.017*t-1.917))+.094*curl
    const swirl=1.471+1.9*t-3.927*a
    const v=.612+(.31+.53*Math.sin(2.13*t))*Math.sin(swirl)+.131*curl-.107*t
    return local(wing*sign,v,height)
   }
   for(let i=0;i<18;i++)for(let t=0;t<16;t++){
    b.quad(p(i,t),p(i+1,t),p(i+1,t+1),p(i,t+1),[0xf1eae7,0xc8b8ba,0xd7cccf,0x968187,0xf0d9db,0xcfbfc1][i%6],18)
    if(t===15)b.bar(p(i,t+1),p(i+1,t+1),.014,.013,0xdabfc9,18)
   }
  }
 }
 // 竣工写真の光束は複数方向から中央を囲む。天井側を束ねたライトと床の受けを同じ軸に置く。
 for(let i=0;i<30;i++){
  const a=i*Math.PI/15,side=polar(1,a+Math.PI/2)
  const ray=(f,j)=>{
   const m=2*Math.PI*j/7
   const p=plus(polar(3.123-2.107*f,a),polar(1,a),(.164-.126*f)*Math.cos(m))
   return at(plus(p,side,(.164-.126*f)*Math.sin(m)),F+.02+12.632*f)
  }
  for(let j=0;j<7;j++)shafts.quad(ray(0,j),ray(0,j+1),ray(1,j+1),ray(1,j),0xf7efff,12)
  const origin=polar(1.016,a)
  post(origin,.061,F+12.656,.323,shadow,0,8)
  post(origin,.051,F+12.649,.01,0xdabcff,18,8)
 }
 for(let j=0;j<7;j++){
  const p=polar(4.605,-2.003+j*.646)
  post(p,.051,F+.02,.138,0x403744,19,8)
 }
}
function displayLine(x){return 7.814+.0485*(x-4.84)**2}
// 幕と天井の縁は同じ中心の円弧。公式360度映像3.5秒(水平・横90度)の灯15台と天井の縁を、台の前縁を固定して解いた。
// 灯の画素残差1.9、縁0.7。目の高さは床上1.55±0.1mで、奥行きも同じ割合だけ不確か。
const scene={x:6.452,z:12.905,lip:6.092,cloth:6.669,from:-2.2032,to:-.6,lamp:-2.1108,step:.09073}
const onArc=(r,a)=>[scene.x+r*Math.cos(a),scene.z+r*Math.sin(a)]
const smoothTable=(q,x)=>{
 if(x<=q[0][0])return q[0][1]
 if(x>=q.at(-1)[0])return q.at(-1)[1]
 let i=1
 while(q[i][0]<x)i++
 const [a,b]=[q[i-1],q[i]],w=b[0]-a[0],t=(x-a[0])/w
 const m=j=>j<1||j>q.length-2?0:(q[j+1][1]-q[j-1][1])/(q[j+1][0]-q[j-1][0])*w
 return (2*t**3-3*t*t+1)*a[1]+(t**3-2*t*t+t)*m(i-1)+(3*t*t-2*t**3)*b[1]+(t**3-t*t)*m(i)
}
// 白い面と暗い前面の境、白い面と幕の境から読んだ高さ。前は横位置、奥は円弧の角度。写らない両端は端の値を延ばす。
const frontRise=[[4.01,.269],[4.26,.218],[4.51,.146],[4.85,.105],[5.16,.104],[5.43,.145],[5.69,.22],[5.9,.297],[6.08,.332],[6.29,.318],
 [6.5,.254],[6.72,.176],[6.91,.146],[7.2,.141],[7.51,.162],[7.83,.197],[8.28,.254],[8.71,.28],[9.26,.3]]
const backRise=[[-2.158,.579],[-2.146,.521],[-2.037,.267],[-2,.323],[-1.961,.386],[-1.931,.389],[-1.905,.359],[-1.705,.194],[-1.672,.255],
 [-1.635,.332],[-1.604,.362],[-1.567,.335],[-1.518,.22],[-1.474,.18],[-1.298,.295],[-1.225,.38],[-1.162,.416],[-1.098,.415],[-.993,.369],[-.95,.331],[-.88,.265],[-.821,.214]]
const ribs=[[scene.from,2.42],[-1.931,4.02],[-1.705,5.2],[-1.604,6.08],[-1.474,7.12],[-1.162,8.62],[scene.to,10.54]]
const rib=a=>{
 const x=smoothTable(ribs,a),f=[x,displayLine(x)+.72],b=onArc(scene.cloth,a)
 return {f,b,low:smoothTable(frontRise,x),high:smoothTable(backRise,a)}
}
function deckRise(x,z){
 let a=scene.from,b=scene.to
 for(let i=0;i<22;i++){
  const m=(a+b)/2,{f,b:e}=rib(m)
  if((e[0]-f[0])*(z-f[1])-(e[1]-f[1])*(x-f[0])>0)a=m;else b=m
 }
 const {f,b:e,low,high}=rib((a+b)/2),u=e[0]-f[0],v=e[1]-f[1]
 return low+(high-low)*Math.max(0,Math.min(1,((x-f[0])*u+(z-f[1])*v)/(u*u+v*v)))
}
// 展示。[中心x,z,大きさ, 台座の左右・奥・手前・天面, 札の柱x,z]。中央の四体は映像の接地点から。
// 左の土偶と右端の座る像は写っておらず、写らない範囲に収める配置だけが条件。
const exhibits=[
 {at:[2.86,8.36],size:.462,plinth:[2.53,3.19,8.1,8.62,.926],plate:[3.55,8.4]},
 {at:[3.3,7.42],size:.746,plinth:[2.72,3.55,7.17,8.08,.42],plate:[3.667,7.526]},
 {at:[5.09,7.19],size:1.45,plinth:[4.54,5.62,6.52,7.8,.35],plate:[5.851,7.695],card:[5.44,7.58]},
 {at:[7.61,7.88],size:1.115,plinth:[7.2,8.12,7.34,8.11,.415],plate:[8.412,8.147],card:[8.04,7.97]},
 {at:[9.47,7.99],size:.79,plinth:[9.02,9.82,7.8,8.44,.518],plate:[10.108,8.456],card:[9.75,8.29]},
 {at:[10.68,9.12],size:.81,plate:[11.1,9.45]}]
// 説明札は幅0.41・奥行0.42の一枚板。四枚とも45度に傾き、中心は床から1.12m、向きは建物の南北にそろう。
// 柱は板の手前寄りに付く。板の中心は四枚とも柱より約9cm奥。
const plateAt=({plate:[x,z]},lift=0)=>(u,t)=>[x+u,z-.09-(t*.21-lift)*Math.SQRT1_2,F+1.125+(t*.21+lift)*Math.SQRT1_2]
// 楕円の断面と回転した裾。展示台の上面を基準に据える。
function crafts(b){
 const {at,beam,wall,floor,post}=parts(b)
 function shape([x,z],rows,c,k=8,n=12){
  const p=([y,w,d,dx=0,dz=0],a)=>at([x+dx+w*Math.cos(a),z+dz+d*Math.sin(a)],y)
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,u=(i+1)*Math.PI*2/n
   b.quad(p(rows[j-1],a),p(rows[j-1],u),p(rows[j],u),p(rows[j],a),c,k)
  }
 }
 function egg(p,h,w,d,r,c,k=8,n=12){
  const rows=[]
  for(let i=0;i<=6;i++){
   const a=Math.PI*(i/6-.5)
   rows.push([h+Math.sin(a)*r,Math.cos(a)*w,Math.cos(a)*d])
  }
  shape(p,rows,c,k,n)
 }
 function link(a,u,r,c,k=13){b.bar(at(a,a[2]),at(u,u[2]),r,r,c,k)}
 function person([x,z],base,s,kind,c){
  const radial=([u,v])=>[x+u*s,z+v*s]
  const point=([u,v,h])=>[x+u*s,z+v*s,base+h*s]
  const bulb=(p,w,d,r,col,k=13,n=10)=>egg(radial(p),base+p[2]*s,w*s,d*s,r*s,col,k,n)
  const model=(rows,col,k=13,n=14)=>shape([x,z],rows.map(([h,w,d,u=0,v=0])=>[base+s*h,s*w,s*d,s*u,s*v]),col,k,n)
  const arm=(p,q,r,col,k=13)=>link(point(p),point(q),r*s,col,k)
  const clay=kind<2,cast=kind===2,seated=kind===5
  if(kind===0){
   for(const sign of [-1,1]){
    bulb([sign*.136,0,.175],.149,.153,.176,c)
    arm([.097*sign,0,.535],[sign*.32,.006,.59],.132,c)
    bulb([sign*.29,0,.59],.071,.081,.079,c)
   }
   model([[.225,.21,.123],[.33,.179,.152],[.422,.142,.105],[.54,.178,.114],[.59,.065,.062],[.644,.073,.061]],c)
   for(const sign of [-1,1])bulb([sign*.078,.098,.472],.057,.057,.055,c)
   model([[.59,.051,.056],[.641,.096,.087],[.735,.169,.074],[.79,.205,.086],[.82,.183,.087],[.829,.001,.001]],0xaaa08a)
   for(const j of [-1,1])arm([j*.14,.094,.772],[0,.101,.659],.014,0x4c433c)
   return
  }
  const suit=kind===3,cloth=kind===4
  const face=clay||cast?c:0xd5aa86
  const hair=clay?0x8c5131:cast?0x413f30:0x251d20
  const h=seated?1.244:1.59
  if(!seated){
   for(const k of [-1,1])bulb([k*.103,.036,.052],.085,.157,.052,cast?c:hair)
   model([[.067,.184,.139],[.105,.235,.171],[.301,.203,.176],[.611,.187,.123],[.753,.17,.14],[.992,.153,.118],[1.269,.229,.13],[1.317,.204,.112],[1.407,.086,.088]],c,cast?3:13)
   const bands=cast?9:clay?3:5
   for(let i=0;i<bands;i++){
    const y=.129+i*(clay?.22:.095)
    model([[y,.246-.006*i,.179],[y+.026,.243-.006*i,.179]],cloth?0xe39c5a:cast?0x524933:clay?0xb47248:0x433d37,cast?3:13,10)
   }
  }else{
   beam([x-.235*s,z-.11*s],[x+.235*s,z-.11*s],base+.274*s,.383*s,.549*s,0xdfd1bb,8)
   model([[.54,.233,.258,0,.094],[.59,.198,.15,0,.043],[.791,.147,.116],[.995,.216,.105],[1.103,.094,.084]],c)
   for(const sign of [-1,1]){
    arm([sign*.095,.026,.57],[sign*.094,.311,.536],.17,c)
    arm([sign*.094,.311,.536],[sign*.094,.344,.095],.099,0x38404a)
    bulb([sign*.094,.391,.067],.069,.141,.06,0x242225)
   }
   for(const sign of [-1,1])arm([sign*.115,.082,1.044],[0,.126,.967],.073,0xe2dfd7)
   bulb([0,.156,.985],.077,.029,.04,0xa21a23)
  }
  bulb([0,0,h-.161],.065,.074,.11,face)
  bulb([0,.01,h],.126,.133,.174,face,cast?3:13,12)
  bulb([0,-.033,h+.07],.137,.132,.122,hair)
  if(cast||suit||cloth)bulb([0,-.041,h+.199],.079,.071,.077,hair)
  if(suit)model([[h+.121,.149,.128],[h+.197,.127,.139],[h+.296,.122,.14],[h+.31,0,0]],hair)
  if(clay)model([[h+.078,.141,.145],[h+.125,.161,.141],[h+.19,.113,.126],[h+.205,.031,.041]],0xc58358)
  if(seated||cloth)for(const k of [-1,1])bulb([k*.121,-.009,h-.014],.037,.11,.137,hair)
  for(const k of [-1,1]){
   bulb([k*.047,.133,h+.012],.022,.008,clay?.023:.007,0x281e1a,0,6)
   const hand=clay?[k*.081,.174,.966]:cast&&k===1?[.312,.141,1.348]:seated?[k*.097,.278,.615]:[k*.085,.191,1.013]
   const elbow=seated?[k*.207,.036,.748]:[k*.252,.061,1.017]
   const shoulder=[k*.165,0,seated?.983:1.251]
   const sleeve=seated?0xe3dfd5:c
   arm(shoulder,elbow,clay?.093:seated?.109:.156,sleeve)
   arm(elbow,hand,clay?.069:seated?.075:.096,seated?face:sleeve)
   bulb(hand,.043,.042,.078,face)
   if(cloth||suit){
    model([[.912,.176,.135],[.982,.176,.133]],cloth?0xf5ac43:0x5e3930)
    arm([k*.146,.097,1.332],[-k*.045,.147,1.012],.038,0xf1d59d)
    for(let i=0;i<11;i++)bulb([k*(.09+.052*Math.sin(i*6.51)),.152,.172+i*.062],.036,.017,.029,i%2?0xd3a66c:0x934357,8,5)
   }
  }
  bulb([0,.144,h-.023],.015,.02,.027,face)
  bulb([0,.137,h-.066],.025,.006,clay?.018:.006,0x5a2c23,0,6)
 }
 // 埴輪・仏像・能装束・文楽人形。公式360度映像3.5秒の輪郭を、像の全高を1.9とした高さと幅で写す。
 // 顔立ちと文様は大きな色分けまで。x は向かって右、z は手前。
 function relic([x,z],base,s,kind){
  const p=([u,v,h])=>at([x+u*s,z+v*s],base+h*s)
  const mix=(c,k)=>[16,8,0].reduce((a,m)=>a|Math.max(0,Math.min(255,Math.round((c>>m&255)*k)))<<m,0)
  // 断面を上下につなぐ面。fold は襞の深さ、色は高さと角度から返す。
  const body=(rows,c,n=24,fold=0,k=13)=>{
   const q=([h,w,d,u=0,v=0],a)=>{const r=1+fold*Math.cos(a*9+h*5);return p([u+w*r*Math.cos(a),v+d*r*Math.sin(a),h])}
   for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,e=(i+1)*2*Math.PI/n
    b.quad(q(rows[j-1],a),q(rows[j-1],e),q(rows[j],e),q(rows[j],a),typeof c==='function'?c(j,i,a):c,k)
   }
  }
  const ball=(u,v,h,w,d,r,c,n=12,k=13)=>{const R=[];for(let i=0;i<=8;i++){const a=Math.PI*(i/8-.5);R.push([h+Math.sin(a)*r,Math.cos(a)*w,Math.cos(a)*d,u,v])}body(R,c,n,0,k)}
  const limb=(list,c,n=10)=>{for(let j=1;j<list.length;j++){
   const [a,e]=[list[j-1],list[j]],A=p(a),B=p(e),dir=B.clone().sub(A).normalize(),side=new T.Vector3().crossVectors(dir,Math.abs(dir.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),up=new T.Vector3().crossVectors(dir,side)
   const o=(P,r,t)=>P.clone().addScaledVector(side,Math.cos(t)*r*s).addScaledVector(up,Math.sin(t)*r*s)
   for(let i=0;i<n;i++){const t=i*2*Math.PI/n,w=(i+1)*2*Math.PI/n;b.quad(o(A,a[3],t),o(A,a[3],w),o(B,e[3],w),o(B,e[3],t),c,13)}
  }}
  // 垂れた袖。上辺と下辺を結ぶ厚みのある布で、マス目ごとに色を変えられる。
  const drape=(top,low,depth,c,m=8,n=10)=>{
   const at2=(i,j,f)=>{const a=i/m,t=j/n,w=Math.sin(Math.PI*a);return p([top[0][0]+(top[1][0]-top[0][0])*a+((low[0][0]+(low[1][0]-low[0][0])*a)-(top[0][0]+(top[1][0]-top[0][0])*a))*t,(top[0][1]+(top[1][1]-top[0][1])*a)*(1-t)+(low[0][1]+(low[1][1]-low[0][1])*a)*t+f*depth*(.35+.65*w)*(1-.5*t)+.012*Math.sin(a*14+t*2),top[0][2]+(top[1][2]-top[0][2])*a+((low[0][2]+(low[1][2]-low[0][2])*a)-(top[0][2]+(top[1][2]-top[0][2])*a))*t])}
   for(const f of [-1,1])for(let i=0;i<m;i++)for(let j=0;j<n;j++)b.quad(at2(i,j,f),at2(i+1,j,f),at2(i+1,j+1,f),at2(i,j+1,f),typeof c==='function'?c(i,j,f):c,13)
   for(let i=0;i<m;i++)for(const j of [0,n])b.quad(at2(i,j,-1),at2(i+1,j,-1),at2(i+1,j,1),at2(i,j,1),typeof c==='function'?c(i,j?n-1:0,1):c,13)
   for(let j=0;j<n;j++)for(const i of [0,m])b.quad(at2(i,j,-1),at2(i,j,1),at2(i,j+1,1),at2(i,j+1,-1),typeof c==='function'?c(i?m-1:0,j,1):c,13)
  }
  // 表面に沿う丸い文。
  const dot=(u,v,h,r,c,lift=.004)=>{const o=[u,v+lift,h];for(let i=0;i<8;i++){const a=i*Math.PI/4,e=a+Math.PI/4;b.quad(p(o),p([u+r*Math.cos(a),v+lift,h+r*Math.sin(a)]),p([u+r*Math.cos(e),v+lift,h+r*Math.sin(e)]),p(o),c,13)}}
  if(kind===1){
   // 膝に琴を載せて腰掛ける赤土の像。
   const c=0xc4694a,d=0x9d4a33
   body([[0,.235,.235],[.3,.225,.225],[.57,.21,.21],[.62,.25,.235],[.64,.24,.22],[.641,0,0]],(j,i)=>j===3?d:c)
   for(const h of [.13,.46])body([[h,.243,.243],[h+.035,.24,.24]],d)
   for(const e of [-1,1])limb([[e*.09,.12,.74,.085],[e*.10,.29,.70,.075],[e*.10,.30,.38,.062],[e*.10,.31,.30,.07],[e*.10,.38,.29,.045]],c)
   body([[.62,.19,.15],[.78,.185,.14],[.95,.155,.115],[1.12,.175,.12],[1.2,.13,.10],[1.25,.075,.075],[1.32,.08,.08]],c)
   ball(0,.012,1.43,.115,.12,.155,c,16)
   body([[1.50,.135,.14],[1.56,.15,.15],[1.66,.145,.145],[1.74,.10,.105],[1.755,0,0]],(j)=>j<2?d:c)
   for(const e of [-1,1]){
    limb([[e*.13,-.01,1.5,.04],[e*.15,.02,1.25,.042],[e*.13,.07,1.02,.035],[e*.12,.09,.93,.02]],d,8)
    limb([[e*.17,0,1.15,.055],[e*.235,.06,.94,.05],[e*.14,.22,.84,.042],[e*.12,.28,.82,.03]],c)
    dot(e*.042,.128,1.45,.014,0x3d1c14)
   }
   dot(0,.128,1.37,.016,0x3d1c14)
   b.quad(p([-.30,.13,.80]),p([.16,.13,.83]),p([.16,.31,.79]),p([-.30,.31,.76]),d,13);b.quad(p([-.30,.31,.76]),p([.16,.31,.79]),p([.16,.31,.75]),p([-.30,.31,.72]),c,13)
  }else if(kind===2){
   // 蓮の台に立つ銅の像。片手を上げ、片手を下ろす。
   const c=0x6a5e47,lo=0x50462f,hi=0x867859,mid=0x5e533d
   const petal=(j,i)=>i%2?mid:c
   body([[0,.37,.34],[.035,.385,.355],[.09,.36,.33],[.15,.31,.285],[.155,.285,.26],[.21,.29,.265],[.235,.27,.25],[.27,.215,.20],[.33,.20,.185],[.36,.235,.215],[.43,.245,.225],[.46,.225,.21],[.462,0,0]],(j,i)=>j===2||j===3||j===10?petal(j,i):j===4||j===7?lo:c,32,.012)
   for(const e of [-1,1]){ball(e*.075,.09,.49,.058,.105,.036,c);limb([[e*.075,.02,.49,.062],[e*.075,.01,.62,.07]],c)}
   body([[.53,.185,.12],[.60,.175,.125],[.74,.168,.128],[.88,.165,.125],[1.02,.172,.125],[1.10,.17,.122],[1.19,.14,.105],[1.27,.125,.095],[1.36,.142,.105],[1.45,.162,.108],[1.51,.155,.092],[1.545,.075,.065],[1.60,.055,.055]],(j,i)=>j===6?hi:j<6&&i%7===3?mid:c,28,.024)
   // 腰から膝へ渡る布の襞。
   for(const [h,r,sag]of [[1.13,.168,.03],[1.05,.178,.05],[.97,.176,.055],[.86,.175,.05],[.75,.175,.06],[.66,.178,.045]]){
    const seg=t=>{const a=Math.PI*(.04+.92*t);return [Math.cos(a)*r,Math.sin(a)*.135,h-sag*Math.sin(Math.PI*t),.011]}
    limb(Array.from({length:11},(_,i)=>seg(i/10)),h>1.1?hi:lo,5)
   }
   limb([[-.15,.05,1.42,.008],[-.05,.108,1.30,.009],[.10,.10,1.13,.01]],hi,5)
   limb([[-.165,0,1.45,.055],[-.215,.01,1.22,.045],[-.225,.05,1.02,.035],[-.225,.075,.95,.03]],c);ball(-.228,.09,.90,.026,.034,.06,c)
   limb([[.165,0,1.45,.055],[.225,.02,1.24,.046],[.205,.13,1.38,.034],[.195,.145,1.42,.026]],c);ball(.195,.15,1.485,.03,.022,.06,c)
   for(const h of [1.30,1.03])for(const e of [-1,1])if(e<0||h>1.2)limb([[e*.222-.05,.02,h,.01],[e*.222+.05,.02,h,.01]],hi,5)
   // 両脇に垂れる長い布。
   for(const [e,a]of [[-1,1.0],[1,1.22]])limb([[e*.24,.03,a,.022],[e*.225,.05,a-.22,.02],[e*.20,.03,.78,.022],[e*.215,.03,.58,.026],[e*.235,.05,.46,.014]],lo,7)
   ball(0,.018,1.655,.078,.088,.098,c,18);ball(0,-.005,1.71,.084,.088,.055,lo,16);body([[1.75,.05,.05],[1.79,.046,.046],[1.83,.03,.03],[1.845,0,0]],lo,12)
   for(const e of [-1,1]){limb([[e*.08,0,1.67,.012],[e*.085,.01,1.58,.012]],c,6);limb([[e*.018,.101,1.665,.004],[e*.046,.095,1.667,.004]],lo,4)}
   ball(0,.105,1.64,.011,.014,.022,c,8);limb([[-.022,.1,1.605,.005],[.022,.1,1.605,.005]],lo,4)
  }else if(kind===3){
   // 翁の面、烏帽子、狩衣と丸文の袴。
   const robe=0x65584a,gold=0x8c6a45,edge=0x75614a,skirt=0x33203a,silver=0xaaa3a6
   for(const e of [-1,1])ball(e*.065,.16,.045,.052,.12,.045,0xeae4da)
   body([[.09,.17,.14],[.16,.26,.17],[.30,.325,.19],[.46,.33,.19],[.58,.27,.175],[.66,.235,.16]],skirt,28,.035)
   for(const [u,h,r]of [[-.22,.17,.045],[-.24,.40,.05],[-.07,.28,.052],[-.10,.48,.05],[.08,.17,.05],[.10,.40,.052],[.23,.29,.048],[.25,.47,.044],[-.02,.12,.035],[.24,.14,.034]]){const e=Math.sqrt(Math.max(.02,1-(u/.34)**2));dot(u,.188*e,h,r,silver,.014)}
   body([[.56,.215,.18],[.60,.21,.18],[.67,.205,.175]],robe,24)
   body([[.64,.222,.186],[.685,.222,.186]],0xa98a4e,24);b.quad(p([-.03,.193,.645]),p([.03,.193,.645]),p([.03,.193,.68]),p([-.03,.193,.68]),0xd7bd78,13)
   const cell=(i,j)=>(i+j*2)%4===0?gold:(i+j)%3===0?edge:robe
   body([[.68,.215,.18],[.80,.222,.178],[.95,.225,.172],[1.10,.23,.165],[1.24,.24,.158],[1.36,.235,.142],[1.44,.17,.115],[1.49,.085,.08]],(j,i)=>cell(i,j),32)
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){const u=-.15+i*.1+(j%2)*.05,h=.76+j*.105;if(Math.abs(u)<.2)dot(u,.178*Math.sqrt(1-(u/.27)**2),h,.034,gold,.006),dot(u,.178*Math.sqrt(1-(u/.27)**2),h,.018,0x6f5a41,.009)}
   const pat=(i,j,f)=>j===9?0xd8cdbd:(i%3===1&&j%3===1)?gold:(i+j)%4===0?edge:robe
   drape([[-.17,.02,1.42],[-.47,.09,1.21]],[[-.20,.03,.60],[-.525,.10,.47]],.075,(i,j,f)=>j===9?0xd8cdbd:(i+j)%5===0?0x574a3f:0x493e37)
   drape([[.17,.02,1.42],[.47,.06,1.24]],[[.21,.03,.56],[.545,.08,.40]],.075,pat)
   for(const [u,h]of [[-.43,.47],[.525,.40]]){limb([[u,.09,h,.006],[u,.09,h-.16,.006]],0xe2dccb,5);ball(u,.09,h-.18,.014,.014,.03,0xe2dccb,6)}
   // 開いた扇を持つ右の袖口。
   limb([[-.40,.13,1.13,.03],[-.36,.19,1.08,.026]],0xb58c5f)
   for(let i=0;i<7;i++){const a=.55+i*.2,e=a+.2,o=[-.36,.21,1.05];b.quad(p(o),p([o[0]+.24*Math.cos(a),.22,o[2]+.24*Math.sin(a)]),p([o[0]+.24*Math.cos(e),.222,o[2]+.24*Math.sin(e)]),p(o),i%2?0xd6b471:0xe9d8a7,13)}
   for(const e of [-1,1])b.quad(p([e*.012,.118,1.43]),p([e*.085,.10,1.52]),p([e*.062,.115,1.53]),p([0,.13,1.45]),0xe9e4dc,13)
   ball(0,.02,1.62,.088,.098,.115,0xa77a4d,18)
   for(const e of [-1,1]){limb([[e*.024,.117,1.645,.007],[e*.055,.105,1.638,.007]],0x3a2718,5);ball(e*.05,.10,1.675,.02,.012,.009,0xe5dccb,8)}
   ball(0,.122,1.61,.017,.018,.028,0x9b6f45,8);limb([[-.032,.115,1.568,.006],[.032,.115,1.568,.006]],0x3a2718,5)
   limb([[0,.118,1.535,.018],[0,.135,1.46,.013],[0,.14,1.38,.004]],0xd9cdb6,7)
   body([[1.68,.093,.098],[1.76,.088,.095],[1.86,.08,.088],[1.91,.045,.06],[1.915,0,0]],0x17151a,18)
   for(const e of [-1,1])limb([[e*.09,.04,1.70,.006],[e*.075,.05,1.88,.006],[0,.05,1.92,.006]],0xb99b58,5)
  }else{
   // 紫の振袖に朱の帯。白い顔と花の髪飾り。
   const silk=0x4a2076,cream=0xe9d9b5,rose=0xd76f86,verm=0xd6402c
   body([[.02,.36,.24],[.07,.375,.25],[.10,.365,.245],[.40,.29,.20],[.70,.225,.165],[.90,.195,.145],[.98,.185,.14]],(j)=>j<3?0xc22630:silk,28,.025)
   body([[.96,.195,.15],[1.04,.20,.155],[1.22,.195,.15],[1.27,.185,.14]],(j)=>j===3?0x2a1420:verm,24)
   b.quad(p([-.14,.158,1.05]),p([.13,.158,1.05]),p([.13,.158,1.14]),p([-.14,.158,1.14]),0xe8a56a,13)
   body([[1.26,.18,.14],[1.38,.235,.14],[1.47,.25,.13],[1.53,.16,.105],[1.56,.07,.07]],silk,24)
   drape([[-.18,.02,1.50],[-.36,.06,1.38]],[[-.26,.03,.30],[-.43,.08,.27]],.05,(i,j)=>j===9?0xc22630:(i*3+j*5)%11===0?cream:(i*5+j*3)%13===0?rose:silk)
   drape([[.18,.02,1.50],[.33,.05,1.38]],[[.25,.03,.27],[.385,.07,.24]],.05,(i,j)=>j===9?0xc22630:(i*3+j*4)%11===0?cream:(i*5+j*3)%13===0?rose:silk)
   for(const [u,h,r,c]of [[-.22,.22,.06,cream],[-.06,.16,.05,rose],[.14,.24,.065,cream],[.25,.40,.045,rose],[-.14,.42,.055,cream],[.03,.36,.04,0xe49a4f],[.10,.54,.05,cream],[-.19,.60,.045,rose],[-.02,.68,.05,cream],[.15,.74,.04,rose],[-.12,.82,.035,0xe49a4f],[-.15,1.40,.04,cream],[.17,1.36,.038,cream],[.05,.23,.04,0xe49a4f],[-.27,.33,.05,rose],[.18,.60,.04,cream],[-.05,.52,.04,rose],[.27,.14,.05,cream],[-.24,.10,.05,cream],[.04,.82,.034,cream]]){
    if(h<1)for(let i=0;i<3;i++){const a=u*9+i*2.1,y=.25-.108*h,q=t=>[u+(r+.01+t*.05)*Math.cos(a),y*Math.sqrt(Math.max(.05,1-((u+(r+.01+t*.05)*Math.cos(a))/(.37-.19*h))**2))+.01,h+(r+.01+t*.05)*Math.sin(a),.0045];limb([q(0),q(1)],i%2?cream:rose,3)}
    const w=h>1?.25:.37-.19*h,d=h>1?.142:.25-.108*h,v=d*Math.sqrt(Math.max(.05,1-(u/w)**2))
    dot(u,v,h,r,c,.012);dot(u,v,h,r*.42,c===cream?rose:cream,.017)
   }
   limb([[.12,.17,1.02,.017],[.15,.19,.75,.016],[.13,.23,.42,.016],[.14,.25,.24,.018]],verm,7)
   for(const e of [-1,1])b.quad(p([-e*.02,.146,1.30]),p([e*.12,.10,1.53]),p([e*.075,.11,1.56]),p([-e*.055,.15,1.32]),e<0?0x1d1420:0xc22630,13)
   limb([[0,0,1.55,.045],[0,.01,1.62,.045]],0xf0e3d8)
   ball(0,.02,1.70,.085,.092,.105,0xf3e9e0,18);ball(0,-.02,1.755,.115,.105,.085,0x17131a,18);ball(0,-.075,1.68,.105,.06,.10,0x17131a,14)
   for(const e of [-1,1]){ball(e*.095,-.01,1.70,.035,.06,.07,0x17131a,10);limb([[e*.022,.112,1.715,.005],[e*.048,.105,1.717,.005]],0x1b1418,4)}
   limb([[-.013,.112,1.65,.006],[.013,.112,1.65,.006]],0xb52430,5)
   for(let i=0;i<9;i++){const a=Math.PI*(.02+i*.12);ball(.125*Math.cos(a),.03+.02*(i%2),1.77+.085*Math.sin(a),.032,.03,.03,i%3===1?cream:i%3?0xd8535f:0xe79a86,8)}
   for(const e of [-1,1])limb([[e*.13,.05,1.78,.007],[e*.15,.06,1.64,.005]],0xd8b36a,4)
  }
 }
 return {shape,egg,link,person,relic}
}

// 導入。展示台は起伏のある白い一続きの面。幕・灯・台・札の位置は公式360度映像3.5秒の一コマと照合。
function prologue(b){
 const {at,floor,wall,strip,post,beam}=parts(b)
 const {person,relic,egg}=crafts(b)
 const span=(n,f)=>Array.from({length:n+1},(_,i)=>f(scene.from+(scene.to-scene.from)*i/n))
 const lines=span(104,rib),deep=11,body=0x6a4b47,snow=0xe3bdaa
 const spot=({f,b:e,low,high},t)=>at([f[0]+(e[0]-f[0])*t,f[1]+(e[1]-f[1])*t],F+low+(high-low)*t)
 for(let j=1;j<lines.length;j++){
  const l=lines[j-1],r=lines[j]
  b.quad(at(l.f,F+.031),at(r.f,F+.031),at(r.f,F+r.low),at(l.f,F+l.low),body)
  for(let i=0;i<deep;i++)b.quad(spot(l,i/deep),spot(r,i/deep),spot(r,(i+1)/deep),spot(l,(i+1)/deep),snow,8.3)
 }
 for(const l of [lines[0],lines.at(-1)])b.quad(at(l.f,F),at(l.b,F),at(l.b,F+l.high),at(l.f,F+l.low),body)
 // 前面の下端に細い灯。床への照り返しは床の材質側で同じ線から計算する。
 strip(lines.map(l=>[l.f[0],l.f[1]-.012]),F+.019,.022,.02,0x766b4a,4)
 // 糸を垂らした幕。二台ごとの灯の間隔を1とする座標を材質に渡し、光と糸を同じ位置に置く。
 const top=F+3.95,cloth=span(88,a=>[...onArc(scene.cloth,a),(a-scene.lamp)/(2*scene.step)])
 for(let j=1;j<cloth.length;j++){
  const [p,q]=[cloth[j-1],cloth[j]]
  b.quad(at(p,F),at(q,F),at(q,top),at(p,top),0x9e0712,6,p[2],q[2])
 }
 const lip=span(88,a=>onArc(scene.lip,a)),rear=span(44,a=>onArc(scene.cloth+.035,a))
 for(let j=1;j<rear.length;j++)wall(rear[j-1],rear[j],F,top,0x141013)
 // 天井は台の前縁より0.3m手前まで。映像の上端では途切れず、それより手前は写っていない。奥の縁と幕の間は灯を隠す暗い溝。
 floor([...lip,...lines.map(l=>[l.f[0],l.f[1]+.3]).reverse()],F+3.421,0x96604e,8)
 for(let j=1;j<lip.length;j++)wall(lip[j-1],lip[j],F+3.424,top,0x1a0d0c)
 floor([...lip,...rear.slice().reverse()],top,0x0b0606)
 strip(lip,F+3.424,.013,.012,0xb98a78,8)
 // 幕へ向く筒と、展示へ向く灯が一台おき。向きの違いで見える面の明るさが変わる。
 const tube=(a,d,r,c,k,n=10)=>{
  const dir=d.clone().sub(a).normalize(),u=new T.Vector3(-dir.z,0,dir.x).normalize(),v=new T.Vector3().crossVectors(dir,u)
  const o=(p,i)=>p.clone().addScaledVector(u,r*Math.cos(i*2*Math.PI/n)).addScaledVector(v,r*Math.sin(i*2*Math.PI/n))
  for(let i=0;i<n;i++){b.quad(o(a,i),o(a,i+1),o(d,i+1),o(d,i),c,k);b.tri(d,o(d,i),o(d,i+1),c,k)}
 }
 for(let i=-1;i<17;i++){
  const a=scene.lamp+i*scene.step
  if(i%2===0){
   const p=onArc(scene.lip+.068,a)
   post(p,.056,F+3.209,top-F-3.209,0x171114,0,10)
   post(p,.044,F+3.204,.005,0x9a8a86,4,10)
  }else{
   const lens=at(onArc(scene.lip+.05,a),F+3.205),tail=at(onArc(scene.lip+.204,a),F+3.334)
   tube(tail,lens,.056,0x171114,0)
   const d=lens.clone().sub(tail).normalize()
   tube(lens.clone(),lens.clone().addScaledVector(d,.004),.046,0xfff3e8,4)
  }
 }
 for(const [j,item]of exhibits.entries()){
  const [x,z]=item.at,s=item.size,[px,pz]=item.plate
  let y=F+deckRise(x,z)
  if(item.plinth){
   const [l,r,n,f,h]=item.plinth,c=[[l,f],[r,f],[r,n],[l,n]]
   y=F+h
   for(let i=0;i<4;i++)wall(c[i],c[(i+1)%4],F+.06,y,0x695049,13)
   floor(c,y,0x2c2023,11)
   strip([...c,c[0]],y-.002,.007,.006,0x8f7a70,13)
  }
  if(j>0&&j<5)relic([x,z],y,s,j)
  else person([x,z],y,s,j,[0x887e6b,,,,,0x29232f][j])
  // 台座の右手前の小さな札。図と文字は読めないため、白い縁と灰色の面だけ。
  if(item.card){
   const [u,v]=item.card,q=(a,d,k)=>at([u+a,v+d],y+.006+k-d*.26)
   b.quad(q(-.043,.038,0),q(.043,.038,0),q(.043,-.038,0),q(-.043,-.038,0),0xd9cdc4,8)
   b.quad(q(-.026,.021,.002),q(.026,.021,.002),q(.026,-.023,.002),q(-.026,-.023,.002),0x8b7d77,8)
   b.quad(q(-.043,.038,0),q(.043,.038,0),at([u+.043,v+.038],y),at([u-.043,v+.038],y),0x4a3d3b)
  }
  // 平たい灰色の柱に、傾いた白い板を載せる。面の題と行の濃淡は案内用の画像側。
  const foot=F+deckRise(px,pz)-.03,crown=F+1.032
  beam([px-.0625,pz],[px+.0625,pz],(foot+crown)/2,.03,crown-foot,0xd2a994,13)
  const g=plateAt(item),e=t=>{const [u,v,h]=g(0,t);return at([u,v],h)}
  b.bar(e(-1),e(1),.41,.01,0xdcc3b4,8)
 }
 // 台の手前の低い縄。映像に写る二本の柱は約4m離れ、縄はほとんどたるまない。両端の柱は推定。
 const fence=[2.36,4.25,8.23,10.7].map(x=>[x,displayLine(x)+.72+(x<9?.12:.2)])
 for(const [j,q]of fence.entries()){
  post(q,.185,F,.014,0x17161a,0,20);post(q,.0165,F,.46,0x17161a,3,8)
  for(let i=0;i<8&&j;i++){
   const o=fence[j-1],r=t=>at([o[0]+(q[0]-o[0])*t,o[1]+(q[1]-o[1])*t],F+.452-.16*t*(1-t))
   b.bar(r(i/8),r((i+1)/8),.006,.006,0x17161a,0)
  }
 }
 // 西の短い壁と曲面。小型展示の毛並みと額面は遠景の色と輪郭にとどめる。
 wall([0,7.97],[2.51,7.97],F,F+3.51,0xab0c20,2)
 b.quad(at([2.51,7.97],F),at(onArc(scene.cloth,scene.from),F),at(onArc(scene.cloth,scene.from),F+3.51),at([2.51,7.97],F+3.51),0x8e1724,6.3,0,.37)
 post([1.65,8.694],.21,F,.056,0x838585,3)
 post([1.65,8.694],.056,F,.856,0x9a9c9b,3)
 const p=[1.65,8.694]
 egg(p,F+1.134,.216,.203,.289,0xac8358,13)
 egg(p,F+1.39,.221,.198,.193,0xc2a477,13)
 for(const i of [-1,1]){
  egg([p[0]+.219*i,p[1]+.089],F+1.136,.102,.11,.26,0xbd945f,13,8)
  egg([p[0]+.134*i,p[1]+.185],F+.857,.086,.144,.091,0x9d7245,13,8)
 }
 beam([1.57,8.894],[1.73,8.894],F+1.378,.024,.198,0xed978f,8)
 egg([1.65,8.923],F+1.378,.036,.005,.036,0xc22232,8,8)
}

const prints=[
 // 昇降路右手。丹青社の竣工写真3と石本の内観5から、額の列と縦横を読み取った。
 // 上と下で照合できない中央部は推定。
 [1.23,1.95,.683,.792,0,0],[1.22,2.81,.675,.558,1,0],[2.073,1.97,.529,.55,2,1],
 [2.01,2.93,.531,.89,3,1],[2.805,2.89,.66,1.36,4,0],[3.553,2.475,.442,.525,5,1],
 [3.787,3.57,.595,1.45,6,0],[4.368,3.14,.343,.49,7,1],[4.711,3.892,.649,.659,8,0],
 [5.608,4.22,.672,.615,9,1],[5.591,4.972,.676,.72,10,0],[6.522,5.30,.79,.65,11,0],
 [7.27,5.42,.492,.685,12,1],[7.28,6.20,.491,.61,13,0],[8.185,6.396,1.025,.757,14,0],
 [9.151,5.905,.56,.632,15,1],[9.13,6.72,.59,.644,16,0]]
function displays(light,meshes,projection){
 const image=new T.Texture()
 image.anisotropy=4
 const indices=[],points=[],uv=[]
 const panel=(a,b,c,d,x,y,w,h)=>{
  const i=points.length/3
  for(const p of [a,b,c,d])points.push(p.x,p.y,p.z)
  for(const [u,v]of [[x,y+h],[x+w,y+h],[x+w,y],[x,y]])uv.push(u/1536,1-v/1536)
  indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 if(projection){
  for(const args of projection)panel(...args)
 }else{
 const side=(x,z,h)=>place(x,z,F+h)
 const front=(x,z,w,a,h,...view)=>panel(side(x,z,a),side(x,z+w,a),side(x,z+w,a+h),side(x,z,a+h),...view)
 front(-.016,11.99,1.334,.65,2.232,3,3,514,849)
 front(-.835,13.307,.644,.531,1.221,537,4,287,526)
 for(const [s,h,w,d,i] of prints){
  const A=(dx,dh)=>place(...escal(s+dx*w,.993),h+F+dh*d)
  panel(A(.5,-.5),A(-.5,-.5),A(-.5,.5),A(.5,.5),9+215*(i%7),881+176*Math.floor(i/7),196,159)
 }
 const title=(x,y)=>place(x,8.017,y+F)
 panel(title(.36,1.66),title(2.51,1.66),title(2.51,2.454),title(.36,2.454),859,2,664,241)
 for(const [j,item]of exhibits.entries()){
  const g=plateAt(item,.009),p=(u,t)=>{const [x,z,h]=g(u,t);return place(x,z,h)}
  panel(p(-.203,-.99),p(.203,-.99),p(.203,.99),p(-.203,.99),662+292*(j%3),j<3?572:1236,288,288)
 }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const mat=new T.ShaderMaterial({side:T.FrontSide,uniforms:{...light.uniforms,ink:{value:image}},vertexShader:vert,
  fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D ink;
 void main(){
  if(P.y<captureFloor)discard;
  vec4 paper=texture2D(ink,U);
  if(paper.a<.42)discard;
  vec3 tint=paper.rgb*vec3(.94,.874,.786);
  if(U.x>.34&&U.x<.55&&U.y>.63)tint=paper.rgb*1.135;
  if(U.y<.446)tint*=vec3(.915,.884,.937);
  if(U.x>.43&&(U.y<.196||U.y>.438&&U.y<.629))tint=paper.rgb;
  if(P.y>5.3){
    // 二階。車窓の色が変わる。格子とスクリーンは立体で投影面から離す。
    float city=step(.405,U.y)*(1.-step(.661,U.y))*step(.12,U.y);
    float pulse=.5+.5*sin(time*.25+1.3*U.x);
    float field=step(.661,U.y);
    float shoji=step(.665,U.x)*step(.096,U.y)*(1.-step(.402,U.y));
    tint=paper.rgb*vec3(.96,1.,1.054)*(1.085+.219*field);
    tint*=mix(vec3(1.),mix(vec3(.41,.477,.951),vec3(1.18,1.13,1.2),pulse),city);
    tint*=mix(vec3(1.),vec3(.877,.919,.845)*(.91+.11*sin(.418*time+P.x)),shoji);
    float thin=1536.*length(fwidth(U));
    tint*=1.-.055*sin(U.y*4825.)*(1.-smoothstep(.32,1.6,thin));
   }
   gl_FragColor=vec4(haze(tint,P),1.);
 }`})
 const mesh=new T.Mesh(g,mat)
 mesh.name=projection?'いのちの未来・X02 二階の展示投影':'いのちの未来・X02 協賛表示と案内・上り口の額'
 mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
  if(m!==mat||image.image)return
  const c=document.createElement('canvas')
  c.width=c.height=1536
  if(projection)scenery(c.getContext('2d'))
  else signs(c.getContext('2d'))
  image.image=c;image.needsUpdate=true
 }
 mat.addEventListener('dispose',()=>{image.dispose();image.image=null})
 meshes.push(mesh)
 return mesh
}

export function lifeInterior(make,light,meshes,pos,surface,crown){
 const visit=envelope(make,light,meshes,pos,surface,crown)
 const solid=finish(light),trans=finish(light,true)
 const plant=make()
 roofPlant(plant)
 const rooftop=plant.mesh(solid,'X02 屋根・列状の機器と配管')
 const foyer=make(),glass=make(),halls=make(),stairs=make()
 waiting(foyer,glass)
 roundWall(foyer)
 promenade(stairs,glass)
 const landing=stairs.mesh(solid,'X02 エスカレーター・上階・下り階段')
 const shell=foyer.mesh(solid,'X02 待機空間・鋼板耐震壁と床')
 const glazing=glass.mesh(trans,'X02 入口の透明部・手すり')
 prologue(halls)
 const start=halls.mesh(solid,'X02 いのちの歩みの展示台と赤いひだ')
 const board=displays(light,meshes)
 const upstairs=make()
 const clips=displays(light,meshes,upperRooms(upstairs))
 const second=upstairs.mesh(solid,'X02 二階 車窓・居間・障子と劇中の舞台')
 const middle=make(),rays=make()
 theatre(middle,rays)
 const stage=middle.mesh(solid,'X02 円形の舞台と三体')
 const beams=rays.mesh(trans,'X02 中央劇場の光柱')
 const panels=[-1,1].map(sign=>{
    const p=make(),{beam}=parts(p)
    const a=10.7,b=10.7+1.242*sign
    beam([-.02,a],[-.02,b],F+1.516,.083,3.031,0x262429)
    beam([-.06,a],[-.06,a+.022*sign],F+1.526,.025,3.05,0x101013,3)
    beam([-.071,a],[-.071,b],F+.139,.018,.173,0x383639,3)
    return p.mesh(solid,'X02 導入展示への黒い仕切り')
 })
 return p=>{
  visit(p)
  const x=p.x-cx,z=p.z-cz,u=C*x+S*z,v=C*z-S*x
  const near=p.y<12.3&&Math.hypot(x,z)<39
  rooftop.visible=p.y>8.1||Math.hypot(x,z)>29
  start.visible=p.y<5.2&&Math.hypot(x,z)<23
  // 退場路の奥からは、円筒の口を通して舞台の端が見える。
  stage.visible=beams.visible=p.y<13.53&&(Math.hypot(x,z)<9.38||p.y<3&&u< -4&&v< -6&&Math.hypot(x,z)<14.6)
  // 下り階段では、足元の高さになっても吹抜けの上に二階が見え続ける。
  const below=Math.hypot(u,v)<7.7&&(v>5.1||u>4.4)
  clips.visible=second.visible=(p.y>3.26||below)&&p.y<12.24&&Math.hypot(x,z)<27
  board.visible=p.y<11&&Math.hypot(x,z)<28
  glazing.visible=near
  landing.visible=p.y<18&&Math.hypot(x,z)<47
  shell.visible=p.y<37&&Math.hypot(x,z)<102
  const d=p.y<3.93?Math.hypot(u,(v-10.7)*1.26):10
  // 5.5秒では戸が閉じている。開放量は歩行時に確保するための補間。
  const passage=T.MathUtils.smoothstep(2.84-d,0,1.84)*1.242
  for(const [j,leaf]of panels.entries()){
   const t=j?passage:-passage
   leaf.position.set(-S*t,0,C*t)
   leaf.visible=near
  }
 }
}
