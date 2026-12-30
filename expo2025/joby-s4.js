// Joby S4(ジョビー・エスフォー) N542JX、ANA 塗装。2025年9月30日〜10月13日に大阪・関西万博の会場で飛んだ機体。
// 単位 m。+X 前、+Y 上、+Z 右。地上で主輪と前輪が y=0 に着く。形は会期中の実写7枚から逆算した(根拠は 返却.md)。
import {soften,clamp,mix,smooth,curve,loft,mirror,merge,ring,bar,tube,lathe,foil,text,blob,canvasTex,skyEnv,disposeAll} from './evtol-kit.js'
import {buildJobyCabin,paintLining} from './joby-cabin.js'
const DY=-.05,X0=-3.45,X1=3.33,Yb=.45,Yt=2.15
const yT=curve([[3.30,.945],[3.285,.995],[3.26,1.04],[3.2,1.12],[3.1,1.215],[2.95,1.335],[2.78,1.455],[2.5,1.61],[2.27,1.715],[2,1.82],[1.8,1.885],[1.5,1.97],[1.2,2.045],[.9,2.08],[.5,2.085],[0,2.05],[-.5,1.985],[-1.28,1.88],[-2,1.785],[-2.6,1.70],[-3.1,1.61],[-3.42,1.555]])
const yB=curve([[3.30,.905],[3.285,.865],[3.26,.835],[3.2,.79],[3,.715],[2.6,.62],[2.1,.55],[1.5,.51],[1,.505],[.5,.55],[0,.645],[-.5,.765],[-1,.92],[-1.5,1.075],[-2,1.21],[-2.6,1.35],[-3.1,1.465],[-3.42,1.52]])
const wd=curve([[3.30,.03],[3.285,.075],[3.26,.115],[3.17,.195],[3,.295],[2.65,.435],[2.07,.585],[1.7,.67],[1,.755],[.3,.77],[-.3,.725],[-1.1,.585],[-1.5,.49],[-2,.375],[-2.6,.25],[-3.1,.13],[-3.42,.03]])
const ex=curve([[3.3,2],[2.6,2.2],[1.7,2.7],[1,2.9],[0,2.8],[-1.5,2.4],[-3.4,2.1]])
// 側面から見た図柄の座標(x,y)。左右と別の写真で 2〜3cm 以内に合ったものの平均
const OVAL=[[-.54,1.53],[-.53,1.70],[-.44,1.81],[-.28,1.87],[.07,1.895],[.5,1.895],[1.0,1.87],[1.42,1.805],[1.8,1.685],[2.06,1.575],[2.3,1.425],[2.52,1.23],[2.61,1.07],[2.61,.96],[2.55,.88],[2.42,.79],[2.1,.695],[1.68,.66],[1.08,.685],[.68,.75],[.36,.83],[0,.98],[-.27,1.16],[-.45,1.35]]
const BAND=[[1.755,1.835],[1.77,1.808],[1.93,1.725],[2.13,1.635],[2.32,1.525],[2.5,1.39],[2.65,1.225],[2.725,1.09],[2.735,.99],[2.685,.875],[2.56,.775],[2.36,.71],[2.09,.65],[1.7,.59],[1.42,.565],[1.2,.54],[1.0,.48]]
const WIN={front:[[1.735,1.66],[1.79,1.35],[1.885,1.05],[1.93,.80],[1.985,.725],[2.1,.715],[2.33,.78],[2.5,.885],[2.575,.985],[2.55,1.10],[2.44,1.245],[2.26,1.40],[2.02,1.545],[1.83,1.64],[1.765,1.68]],
 mid:[[.83,1.53],[.80,1.62],[.86,1.695],[1.0,1.70],[1.30,1.655],[1.42,1.60],[1.50,1.48],[1.575,1.27],[1.59,1.09],[1.545,1.02],[1.44,1.0],[1.05,1.035],[.93,1.08],[.88,1.20]],
 rear:[[-.2,1.58],[-.18,1.70],[-.06,1.765],[.12,1.775],[.36,1.735],[.48,1.66],[.555,1.48],[.60,1.27],[.57,1.12],[.48,1.075],[.2,1.09],[0,1.14],[-.11,1.24],[-.17,1.40]]}
const C={white:'#eef0f1',black:'#08090a',navy:'#04206f',blue:'#0534ae',light:'#2b95e8',mark:'#16246e'}
const FUS={h:Yt-Yb,L:X1-X0}
function fuselageGeo(T,off=0,nx=120,na=88){
  const xs=[];for(let i=0;i<nx;i++){const t=i/(nx-1);xs.push(mix(3.30,-3.42,t*.86+.14*(1-Math.cos(t*Math.PI))/2))}
  xs.splice(1,0,3.297,3.292,3.285,3.275)
  const R=xs.map(x=>{const t=yT(x)-off,b=yB(x)+off;return ring(x,(t+b)/2,Math.max(.004,(t-b)/2),Math.max(.004,wd(x)-off),ex(x),na)})
  const half=s=>{const r=R.map(q=>{const o=[];for(let k=0;k<=na/2;k++)o.push(q[(na/4*3+s*k+2*na)%na]);return o})   // 下の中心線から上の中心線まで
    const g=loft(T,r,{closed:false,uv:(i,j,p)=>[s>0?(p[0]-X0)/FUS.L:(X1-p[0])/FUS.L,(p[1]-Yb)/FUS.h]})
    // 中心線の法線をそろえる
    const n=g.attributes.normal,c=na/2+1;for(let i=0;i<r.length;i++)for(const j of[0,c-1]){const k=i*c+j,x=n.getX(k),y=n.getY(k),l=Math.hypot(x,y)||1;n.setXYZ(k,x/l,y/l,0)}return g}
  return [half(1),half(-1)]
}
function jobyLogo(c,x,y,w,color){   // 左下(x,y)=印の左端と字の下端、w は全幅
  const u=w/.85;c.save();c.translate(x,y-.182*u);c.scale(.31*u/10.5,.205*u/10);c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=.85
  c.stroke(new Path2D('M.4 1.9C1.9 4.9 3.1 9.4 5.4 9.4C7.8 9.4 9.6 4.4 10.1 2.3C10.4 .9 9.3 .5 8.2 1.5C6 3.4 4.3 5.2 2.6 4.4C1.5 3.8 .8 2.9 .4 1.9Z'))
  c.restore();text(c,'Joby',x+.345*u,y,.172*u,{w:.505*u,b:.125,gap:2.2,color,cap:'round',join:'round'})
}
function anaLogo(c,x,y,h,color,slash=true,stripe=C.light){
  const w=h*2.72;text(c,'ANA',x,y,h,{w,b:.19,gap:1.5,skew:.26,color});if(!slash)return
  const s=x+w+h*.10;for(const [a,b,f] of[[0,.50,color],[.50,.68,stripe]]){c.fillStyle=f;c.beginPath();c.moveTo(s+h*a,y+h*.10);c.lineTo(s+h*b,y+h*.10);c.lineTo(s+h*(b+.60),y-h*1.12);c.lineTo(s+h*(a+.60),y-h*1.12);c.fill()}
}
function myaku(c,x,y,k){   // 後ろの窓の下の貼り絵。形と色の配置だけの近似
  c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#1f55c0';blob(c,[[-1.75,.55],[-1.2,.35],[-.6,-.35],[.3,-.4],[.9,.2],[1.25,1.0],[1.7,1.45],[1.75,2.2],[.6,1.75],[-.6,1.2]]);c.fill()
  c.fillStyle='#c4161c';for(const [a,b,r] of[[-1.25,.1,.42],[-1.0,-.62,.5],[-.35,-1.1,.55],[.3,-.75,.5],[.85,-.15,.52],[1.2,.55,.5],[1.45,1.25,.52]]){c.beginPath();c.arc(a,b,r,0,7);c.fill()}
  c.fillStyle='#1f55c0';blob(c,[[-.95,.55],[-.7,-.05],[0,-.25],[.55,.1],[.75,.7],[.7,1.35],[0,1.15]]);c.fill()
  c.fillStyle='#fff';blob(c,[[-.45,.2],[.25,.3],[.1,.85],[-.2,.8]]);c.fill()
  for(const [a,b] of[[-1.02,-.62],[-.38,-1.15],[1.42,1.12]]){c.fillStyle='#fff';c.beginPath();c.arc(a,b,.25,0,7);c.fill();c.fillStyle='#1c2f86';c.beginPath();c.arc(a+.05,b+.03,.13,0,7);c.fill()}
  c.restore()
}
function paintFuselage(c,w,h,right,marks){
  const s=w/FUS.L,X=x=>right?(x-X0)*s:(X1-x)*s,Y=y=>(Yt-y)*s,P=a=>a.map(([x,y])=>[X(x),Y(y)]),fwd=right?1:-1
  c.fillStyle=C.white;c.fillRect(0,0,w,h)
  // 尾部の青、下縁の水色
  c.fillStyle=C.navy;c.beginPath();c.moveTo(X(-1.93),0);blobTo(c,P([[-1.93,1.78],[-2.02,1.68],[-2.17,1.57],[-2.33,1.43],[-2.52,1.32]]));c.lineTo(X(-2.55),h);c.lineTo(X(X0),h);c.lineTo(X(X0),0);c.fill()
  c.strokeStyle=C.light;c.lineWidth=.055*s;c.beginPath();blobTo(c,P([[-2.42,1.29],[-2.8,1.415],[-3.2,1.50],[-3.45,1.53]]),true);c.stroke()
  // 外板の継ぎ目
  c.strokeStyle='rgba(60,66,74,.5)';c.lineWidth=Math.max(1,.004*s);const rr=(a,b,p,q,r)=>{c.beginPath();c.roundRect(Math.min(X(a),X(p)),Y(q),Math.abs(X(a)-X(p)),(q-b)*s,r*s);c.stroke()}
  rr(-1.36,1.02,-.70,1.70,.05);c.beginPath();c.moveTo(X(-1.62),0);c.lineTo(X(-1.70),h);c.stroke();c.beginPath();c.moveTo(X(.28),Y(.75));c.quadraticCurveTo(X(.22),Y(.66),X(.05),Y(.6));c.stroke()
  // 機首と風防の黒、扉まわりの黒
  c.fillStyle=C.black;c.beginPath();c.moveTo(X(X1),0);c.lineTo(X(1.735),0);blobTo(c,P(BAND),false,true);c.lineTo(X(1.0),h);c.lineTo(X(X1),h);c.fill()
  blob(c,P(OVAL));c.fill()
  // 扉の継ぎ目(黒の中の細い線)
  c.strokeStyle='rgba(70,74,80,.55)';c.lineWidth=Math.max(1,.004*s)
  for(const a of[[[1.66,1.74],[1.72,1.36],[1.80,1.0],[1.84,.68]],[[.73,1.88],[.70,1.5],[.76,1.1],[.86,.73]]]){c.beginPath();blobTo(c,P(a),true);c.stroke()}
  // 取っ手
  c.fillStyle='#c9ccce';for(const [x,y] of[[.745,1.165],[-.285,1.275]]){c.beginPath();c.roundRect(X(x)-.022*s,Y(y)-.055*s,.044*s,.11*s,.012*s);c.fill()}
  c.fillStyle='#8d9194';c.beginPath();c.roundRect(X(.96)-.03*s,Y(1.08)-.01*s,.06*s,.02*s,.005*s);c.fill()
  if(marks){
    const L=(a,b)=>right?X(a):X(b)       // 見た目の左端
    text(c,'N542JX',L(-2.02,-.62),Y(1.315),.295*s,{w:1.40*s,b:.145,gap:2.3,color:'#14161a',cap:'round',join:'round'})
    text(c,'EXPERIMENTAL',L(1.0,1.485),Y(.765),.052*s,{w:.485*s,b:.15,color:'#d9dcde'})
    // AERO TOYOTA(エアロトヨタ)の貼り紙
    const ax=L(-.99,-.55),ay=Y(1.125),u=.125*s;c.fillStyle='#c8202a';c.strokeStyle='#c8202a';c.lineWidth=u*.07;c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+u*.32,ay-u);c.lineTo(ax+u*1.05,ay);c.closePath();c.stroke();c.beginPath();c.moveTo(ax+u*.42,ay-u);c.lineTo(ax+u*.8,ay-u);c.lineTo(ax+u*1.4,ay);c.lineTo(ax+u*1.12,ay);c.fill()
    text(c,'AERO',ax+u*1.5,ay-u*.55,u*.42,{b:.13,color:'#3a3d42'});text(c,'TOYOTA',ax+u*1.5,ay,u*.42,{b:.13,color:'#3a3d42'})
    c.save();blob(c,P(OVAL.map(([x,y])=>[x,y-.012])));c.clip();myaku(c,X(.12),Y(1.02),.165*s);c.restore()
  }
  c.globalCompositeOperation='destination-out';for(const k in WIN){blob(c,P(WIN[k]));c.fill()}
  // 風防の透ける範囲(黒い縁を残す)
  c.beginPath();c.moveTo(X(1.86),0);blobTo(c,P([[1.83,1.85],[1.87,1.80],[2.10,1.69],[2.32,1.575],[2.53,1.43],[2.70,1.275],[2.84,1.15],[2.98,1.075],[3.10,1.045],[3.18,1.055],[3.215,1.10]]),false,true);c.lineTo(X(3.23),0);c.fill();c.globalCompositeOperation='source-over'
}
function blobTo(c,p,start=false,line=false){if(start)c.moveTo(...p[0]);else c.lineTo(...p[0]);const n=p.length,g=i=>p[clamp(i,0,n-1)];for(let i=0;i<n-1;i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}}
// 主翼(右)。[z, 前縁x, 後縁x, 厚みの中心y, 厚み]
const WING=[[.30,1.80,-1.30,1.90,.20],[.48,1.52,-.92,1.935,.205],[.60,1.28,-.64,1.955,.195],[.72,1.12,-.44,1.975,.185],[.86,1.055,-.335,1.995,.178],[1.05,1.045,-.285,2.02,.176],[1.5,1.075,-.21,2.075,.176],[2.1,1.115,-.11,2.145,.178],[2.65,1.15,-.025,2.175,.172],[3.1,1.18,.05,2.155,.155],[3.6,1.21,.13,2.125,.145],[4.2,1.248,.225,2.095,.135],[4.8,1.288,.32,2.065,.125],[5.30,1.32,.40,2.045,.115]]
const wingAt=z=>{let i=0;while(i<WING.length-2&&z>WING[i+1][0])i++;const a=WING[i],b=WING[i+1],t=(z-a[0])/(b[0]-a[0]);return a.map((v,k)=>mix(v,b[k],t))}
const fusTop=(x,z)=>{const t=yT(x),b=yB(x),w=wd(x),k=Math.abs(z)/w;return k>=1?(t+b)/2:(t+b)/2+(t-b)/2*(1-k**ex(x))**(1/ex(x))}
const wingRing=([z,l,t,y,h])=>foil(l,t,h).map(([x,q])=>{let Y=y+q-.012;if(z<.84){const k=smooth(.84,.66,z)*Math.max(smooth(-.30,-.62,x),smooth(1.06,1.34,x));Y=mix(Y,fusTop(x,z)-.012,k)}if(z<wd(x))Y=Math.max(Y,fusTop(x,z)-.022);return[x,Y,z]})
// V 尾翼(右)。[s, 前縁x, 後縁x, y, z, 厚み]
const FIN=[[0,-1.62,-3.38,1.555,.02,.14],[.14,-1.90,-3.30,1.70,.28,.135],[.3,-1.955,-3.14,1.85,.55,.12],[1,-1.80,-2.47,2.80,1.985,.075]]
const TILT={in:[2.532,2.558,2.65],tip:[.77,2.02,5.65],tail:[-1.8275,2.88,2.26]}   // 回転翼の傾き軸
const PR={in:{ax:-.338,hub:.188},tip:{ax:.128,hub:1.004},tail:{ax:.01,hub:.4825}}      // 傾き軸から見た軸線の高さ、金属環の位置
const RP=1.5
function bladeGeo(T){   // 根元が原点、+Y が翼端、+X が推力の向き。取り付け角 0 のときの形
  const st=[[.10,.10,.075,58],[.17,.13,.07,50],[.26,.205,.06,42],[.40,.255,.045,33],[.60,.278,.034,25],[.85,.272,.026,18],[1.08,.24,.02,13.5],[1.27,.200,.015,10.5],[1.385,.172,.012,9],[1.43,.150,.010,8],[1.46,.122,.009,8],[1.485,.080,.007,8],[1.50,.018,.004,8]]
  const col=y=>y>1.40?[.86,.87,.87]:y>1.372?[.012,.012,.013]:y>1.352?[.86,.87,.87]:[.011,.0115,.0125],R=[]
  const sec=(y,c,t,a)=>{const k=(a-18)*Math.PI/180,co=Math.cos(k),si=Math.sin(k),dr=y>1.3?-(((y-1.3)/.2)**2.2)*.085:0;return foil(.32*c,-.68*c,t*1.0,{n:12,te:.002,camber:.03}).map(([u,v])=>[v*co+u*si+dr,y,u*co-v*si])}
  const at=y=>{let i=0;while(i<st.length-2&&y>st[i+1][0])i++;const a=st[i],b=st[i+1],t=(y-a[0])/(b[0]-a[0]);return a.map((v,k)=>mix(v,b[k],t))}
  const ys=[.10,.17,.26,.33,.40,.5,.6,.72,.85,.97,1.08,1.18,1.27,1.3515,1.3525,1.3715,1.3725,1.3995,1.4005,1.43,1.46,1.475,1.485,1.494,1.5]
  for(const y of ys)R.push(sec(...at(y)))
  return loft(T,R,{cap:[true,true],color:(i)=>col(ys[i])})
}
export const VIEWS={
  右前:{eye:[9.5,2.2,9.5],target:[.2,1.7,0],fov:36},左前:{eye:[9.5,2.0,-9.5],target:[.2,1.7,0],fov:36},正面:{eye:[14,1.7,0],target:[0,1.9,0],fov:38},右側面:{eye:[.0,2.0,17],target:[0,1.9,0],fov:26},左側面:{eye:[0,2,-17],target:[0,1.9,0],fov:26},
  右後:{eye:[-9.5,3.4,9],target:[-.2,1.8,0],fov:36},後面:{eye:[-14,2.4,0],target:[0,2,0],fov:32},上:{eye:[-.2,19,.01],target:[-.2,0,0],fov:50},機首:{eye:[5.6,1.5,-3.4],target:[1.6,1.3,0],fov:36},操縦席:{eye:[1.22,1.37,0],target:[2.3,1.07,.02],fov:74},計器盤:{eye:[1.118,1.305,-.56],target:[2.01,.906,.136],fov:51},客室:{eye:[1.50,1.65,0],target:[.35,1.31,-.035],fov:86,o:{cabin:'passenger'}},後ろの席から:{eye:[.30,1.37,-.42],target:[1.05,.97,.25],fov:84,o:{cabin:'passenger'}}}
export function buildJobyS4({T,light=0,options={}}={}){
  const o={marks:true,interior:true,textureWidth:4096,environment:undefined,envIntensity:1,pilot:false,shadows:true,cabin:'expo',screen:true,...options},full=o.interior&&o.cabin==='passenger',group=new T.Group(),body=new T.Group();group.name='JobyS4_N542JX';body.position.y=DY;group.add(body)
  const ownEnv=o.environment===undefined,env=ownEnv?skyEnv(T,clamp(light)):o.environment,mats=[]
  const mat=(p,k='MeshPhysicalMaterial')=>{const m=new T[k]({envMap:env??null,envMapIntensity:o.envIntensity,...p});mats.push(m);return m}
  const paint=(p={})=>mat({color:C.white,roughness:.34,metalness:0,clearcoat:.9,clearcoatRoughness:.06,...p})
  const M={white:paint(),navy:paint({color:C.navy,envMapIntensity:o.envIntensity*.7}),dark:mat({color:'#17191b',roughness:.6,metalness:.3,envMapIntensity:o.envIntensity*.6}),inner:mat({color:'#85898c',vertexColors:true,roughness:.7,metalness:.2,side:T.DoubleSide,envMapIntensity:o.envIntensity*.5},'MeshStandardMaterial'),steel:mat({color:'#b9bbbd',roughness:.32,metalness:.95}),frame:mat({color:'#8b8f93',roughness:.45,metalness:.7}),card:mat({color:'#d8dadb',roughness:.8},'MeshStandardMaterial'),pale:mat({color:'#b9b09f',roughness:.4,metalness:.6}),spin:paint({color:'#040405',roughness:.4,clearcoat:.8,clearcoatRoughness:.03,envMapIntensity:o.envIntensity*.7}),
    blade:mat({color:'#ffffff',vertexColors:true,roughness:.55,metalness:0,envMapIntensity:o.envIntensity*.45},'MeshStandardMaterial'),tire:mat({color:'#121314',roughness:.88},'MeshStandardMaterial'),leg:paint({color:'#e6e8ea'}),seat:mat({color:'#24272b',roughness:.85},'MeshStandardMaterial'),trim:mat({color:'#101214',roughness:.9,side:T.DoubleSide},'MeshStandardMaterial'),
    glass:mat({color:'#12100c',roughness:.03,metalness:0,transparent:true,opacity:.60,clearcoat:1,clearcoatRoughness:.02,depthWrite:false})}
  const add=(g,m,n,p=body)=>{const q=new T.Mesh(g,m);q.name=n;q.castShadow=o.shadows;q.receiveShadow=o.shadows;p.add(q);return q},both=(g,m,n,p=body)=>[add(g,m,n+'_右',p),add(mirror(g),m,n+'_左',p)]
  const V=(...a)=>new T.Vector3(...a),mx=(p=[0,0,0],r=[0,0,0],s=[1,1,1])=>new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...s))
  // ── 胴体
  const tw=o.textureWidth,th=Math.round(tw*FUS.h/FUS.L),geo=fuselageGeo(T),inn=fuselageGeo(T,.03,70,56),sides=[true,false]
  sides.forEach((r,i)=>{
    const map=canvasTex(T,tw,th,(c,w,h)=>paintFuselage(c,w,h,r,o.marks)),n=r?'右':'左'
    add(geo[i],paint({color:'#ffffff',map,alphaTest:.5,alphaToCoverage:true,clearcoat:.7}),'胴体_'+n);const lw=full?4096:2048,lm=canvasTex(T,lw,Math.round(lw*th/tw),(c,w,h)=>{paintFuselage(c,w,h,r,false);c.globalCompositeOperation='source-in';c.fillStyle='#ffffff';c.fillRect(0,0,w,h);soften(c,w,h);if(full){const s=w/FUS.L;paintLining(c,w,h,{s,WIN,X:x=>r?(x-X0)*s:(X1-x)*s,Y:y=>(Yt-y)*s})}}),L=add(inn[i],mat({color:full?'#ffffff':'#121315',map:lm,alphaTest:.5,alphaToCoverage:true,roughness:full?.62:.9,side:T.BackSide,...(full?{envMapIntensity:o.envIntensity*.55,emissive:'#ffffff',emissiveMap:lm,emissiveIntensity:.07}:{})},'MeshStandardMaterial'),'内張り_'+n);L.castShadow=false
  })
  const gl=fuselageGeo(T,.014,90,72);gl.forEach((g,i)=>{const q=add(g,M.glass,'窓_'+(i?'左':'右'));q.castShadow=false;q.renderOrder=2
    // 窓は前半だけ
    const c=72/2+1,idx=[...g.index.array].filter((_,k,a)=>{const t=k-k%3;const x=g.attributes.position.getX(a[t]),y=g.attributes.position.getY(a[t]);return x>-.35&&y>(x>2.62?1.0:x>1.7?mix(.68,.80,clamp((x-1.7)/.9)):.93)&&!(x<1.66&&y>1.80)});g.setIndex(idx)})
  // ── 主翼
  const wingTex=canvasTex(T,1024,512,(c,w,h)=>{c.fillStyle=C.white;c.fillRect(0,0,w,h);const u=z=>z/5.4*w,v=x=>(2-x)/3.4*h;c.strokeStyle='rgba(70,76,84,.6)';c.lineWidth=1.4
    const ln=a=>{c.beginPath();a.forEach(([z,x],i)=>i?c.lineTo(u(z),v(x)):c.moveTo(u(z),v(x)));c.stroke()}
    const hinge=z=>{const a=wingAt(z);return a[2]+(a[1]-a[2])*.24};for(const [a,b] of[[1.0,2.32],[3.0,4.18],[4.2,5.2]])ln([[a,wingAt(a)[2]-.1],[a,hinge(a)],[b,hinge(b)],[b,wingAt(b)[2]-.1]])
    c.strokeStyle='rgba(70,76,84,.22)';for(const z of[1.0,1.7,3.3,4.2]){ln([[z,wingAt(z)[1]],[z,hinge(z)]])}ln([[.9,wingAt(.9)[1]-.17],[2.3,wingAt(2.3)[1]-.17]]);ln([[3.1,wingAt(3.1)[1]-.15],[5.2,wingAt(5.2)[1]-.15]])})
  const wz=[];for(let i=0;i<WING.length-1;i++)for(let k=0;k<4;k++)wz.push(mix(WING[i][0],WING[i+1][0],k/4));wz.push(5.30)
  const wc=[1,2,3,4].map(k=>curve(WING.map(q=>[q[0],q[k]])))
  const wing=loft(T,wz.map(z=>wingRing([z,...wc.map(f=>f(z))])),{cap:[false,true],uv:(i,j,p)=>[p[2]/5.4,1-(2-p[0])/3.4]})
  both(wing,paint({color:'#ffffff',map:wingTex}),'主翼')
  // 翼端とナセルをつなぐ小さな覆い
  both(loft(T,[[5.08,1.02,.62,.06],[5.12,1.10,.56,.10],[5.17,1.15,.52,.132],[5.24,1.17,.50,.152],[5.33,1.16,.49,.164],[5.42,1.10,.50,.170],[5.56,.98,.54,.165]].map(([z,l,t,h])=>foil(l,t,h,{te:.05,camber:0}).map(([x,q])=>[x,wc[2](Math.min(z,5.3))+q+.004,z])),{cap:[true,true]}),M.white,'翼端の覆い')
  // ── 内側ナセル(固定部)
  const IN=[[2.44,.44,2.232,.252,.255],[2.436,.44,2.232,.262,.264],[2.3,.36,2.23,.272,.274],[2.1,.2,2.222,.281,.284],[1.85,.08,2.212,.282,.286],[1.6,0,2.202,.268,.275],[1.35,0,2.194,.238,.25],[1.1,0,2.188,.197,.212],[.85,0,2.184,.152,.168],[.6,0,2.18,.108,.12],[.38,0,2.172,.066,.066],[.2,0,2.165,.02,.02]]
  const NI=[1,2,3,4].map(k=>curve(IN.map(q=>[q[0],q[k]]))),ixs=[2.44,2.436];for(let x=2.42;x>.2;x-=.045)ixs.push(x)
  const nac=loft(T,ixs.map(x=>ring(x,NI[1](x),NI[2](x),NI[3](x),2.15,56,0,NI[0](x)).map(p=>{   // 連結機構を避ける側面のふくらみ
    const s=smooth(1.78,1.88,p[0])*smooth(2.42,2.36,p[0])*smooth(2.17,2.21,p[1])*smooth(2.47,2.42,p[1])*.020;return[p[0],p[1],p[2]+Math.sign(p[2])*s]})),{uv:(i,j,p)=>[(p[0]-.2)/2.5,(p[1]-1.93)/.6]})
  const nt=outer=>right=>canvasTex(T,1536,368,(c,w,h)=>{const s=w/2.5,X=x=>right?(x-.2)*s:(2.7-x)*s,Y=y=>(2.53-y)*s;c.fillStyle=C.white;c.fillRect(0,0,w,h)
    c.fillStyle='rgba(60,66,74,.75)';for(let x=1.15;x<2.4;x+=.05){c.beginPath();c.arc(X(x),Y(2.105+.02*Math.sin((x-1.1)*2.4)),1.7,0,7);c.fill()}
    c.strokeStyle='rgba(60,66,74,.45)';c.lineWidth=1.3;c.beginPath();c.moveTo(X(1.45),Y(2.02));c.lineTo(X(1.55),Y(2.09));c.lineTo(X(2.36),Y(2.09));c.stroke()
    if(!o.marks)return;const lx=(a,b)=>right?X(a):X(b);outer?jobyLogo(c,lx(1.33,1.87),Y(2.175),.85*s,'#1b1d22'):anaLogo(c,lx(1.29,2.12),Y(2.135),.222*s,C.mark)})
  // 右ナセルは +Z 面(外)を右から、-Z 面(内)を左から見る。左右 4 面ぶん別の図柄
  const splitZ=(g,s)=>{const q=g.clone(),p=g.attributes.position,a=g.index.array,k=[];for(let i=0;i<a.length;i+=3){const z=p.getZ(a[i])+p.getZ(a[i+1])+p.getZ(a[i+2]);if(s>0?z>=0:z<0)k.push(a[i],a[i+1],a[i+2])}q.setIndex(k);if(s<0){const u=q.attributes.uv=g.attributes.uv.clone();for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i))}return q}
  for(const S of[1,-1]){const G=new T.Group();G.position.z=S*2.65;G.name='内側ナセル_'+(S>0?'右':'左');body.add(G)
    for(const f of[1,-1])add(splitZ(nac,f),paint({color:'#ffffff',map:nt(f===S)(f>0)}),'外板',G)}
  const din=loft(T,[ring(2.438,2.232,.246,.249,2.15,40,0,.44),ring(2.36,2.231,.252,.255,2.15,40,0,.4),ring(2.2,2.23,.255,.258,2.15,40,0,.3),ring(1.95,2.215,.24,.25,2.15,40),ring(1.945,2.215,.15,.16,2.15,40),ring(1.94,2.215,.02,.02,2.15,40)],{inward:true,color:(i,j,p)=>{const k=mix(1,.10,smooth(2.16,2.30,p[1]))*mix(.62,1,smooth(1.95,2.3,p[0]));return[k,k,k]}})
  const struts=[],deep=[],pale=[];deep.push([bar(T,[1.93,2.31,0],[2.05,2.33,0],.44,.24,{e:3,n:24})],[new T.CylinderGeometry(.095,.095,.16,24).rotateZ(Math.PI/2),mx([2.10,2.20,-.09])],[bar(T,[2.05,2.41,-.17],[2.05,2.41,.17],.05,.05)])
  for(const [y,z] of[[2.12,-.16],[2.06,-.05],[2.06,.08],[2.12,.17]])deep.push([new T.CylinderGeometry(.016,.016,.012,14).rotateZ(Math.PI/2),mx([1.957,y,z])])
  for(const [y,z] of[[2.18,-.12],[2.15,.13]])deep.push([new T.SphereGeometry(.022,10,8),mx([2.16,y,z])])
  for(const s of[-1,1]){const n=[2.26,2.265,s*.105];struts.push([bar(T,[1.98,2.13,s*.205],n,.050,.022,{a2:.040})],[bar(T,[1.98,2.40,s*.185],n,.045,.022,{a2:.040})],[bar(T,[1.98,2.13,s*.205],[1.98,2.40,s*.185],.04,.02,{up:[1,0,0]})],[bar(T,[2.05,2.19,s*.20],[2.20,2.33,s*.135],.024,.018)],[new T.CylinderGeometry(.036,.036,.05,18).rotateX(Math.PI/2),mx(n)]);deep.push([new T.CylinderGeometry(.018,.018,.056,12).rotateX(Math.PI/2),mx(n)]);pale.push([bar(T,[2.20,2.225,s*.243],[2.385,2.225,s*.241],.17,.010,{e:8,up:[0,0,1]})])}
  const sg=merge(T,struts),dg=merge(T,deep),pg=merge(T,pale);for(const S of[1,-1]){const G=new T.Group();G.position.z=S*2.65;body.add(G);add(din,M.inner,'ナセル内面',G);add(sg,M.frame,'連結の台座',G);add(dg,M.dark,'奥の機器',G);add(pg,M.pale,'口元の板',G)}
  // ── 傾く回転翼ユニット 6 基
  const spin=lathe(T,[[.052,.0],[.052,.176],[.06,.182],[.10,.190],[.15,.195],[.20,.190],[.26,.170],[.31,.141],[.35,.112],[.385,.082],[.415,.054],[.436,.030],[.447,.012],[.45,.0]],48),hubB=lathe(T,[[-.115,.0],[-.115,.135],[-.062,.135],[-.060,.190],[-.045,.190],[-.043,.17],[.04,.17],[.052,.172]],44),collar=lathe(T,[[-.040,.165],[-.038,.181],[.046,.181],[.048,.165]],48)
  const wire=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2+.13*(i%3);wire.push([new T.BoxGeometry(.034,i%2?.022:.036,.020),mx([-.084,Math.sin(a)*.15,Math.cos(a)*.15],[-a,0,i%3*.2]),i%7==3?'#7a2a20':i%2?'#c9cbcc':'#6d7074'])}
  const cowl=loft(T,[[0,.44,2.232,.262,.264],[.25,.34,2.231,.26,.262],[.5,.22,2.229,.252,.255],[.75,.10,2.226,.236,.24],[.92,.03,2.223,.218,.222],[1,0,2.22,.195,.198]].map(([t,s,y,h,w])=>ring(mix(2.445,2.632,t),y,h,w,2.1,48,0,s))),cowlIn=loft(T,[ring(2.446,2.232,.25,.252,2.1,40,0,.44),ring(2.60,2.225,.20,.205,2.1,40,0,.1),ring(2.63,2.22,.10,.10,2.1,40)],{inward:true})
  const nacT=loft(T,[[.90,.128,.16,.16,2],[.897,.128,.185,.185,2],[.87,.126,.212,.212,2],[.80,.122,.232,.232,2],[.66,.117,.244,.246,2.1],[.45,.113,.250,.252,2.1],[.2,.105,.247,.252,2.15],[-.05,.082,.230,.243,2.2],[-.25,.052,.192,.220,2.3],[-.38,.012,.150,.194,2.4],[-.46,-.018,.115,.168,2.5],[-.50,-.036,.090,.142,2.5],[-.52,-.046,.066,.115,2.5],[-.53,-.052,.036,.075,2.4]].map(([x,y,h,w,e])=>ring(x,y,h,w,e,48)),{cap:[true,true]})
  const nacA=loft(T,[[.375,.01,.165,.165,2],[.372,.01,.185,.185,2],[.35,.01,.206,.206,2],[.28,.01,.226,.226,2],[.12,.008,.236,.235,2],[-.08,.0,.226,.222,2],[-.28,-.012,.188,.192,2.1],[-.46,-.038,.135,.148,2.2],[-.6,-.068,.083,.10,2.3],[-.69,-.09,.044,.06,2.3],[-.735,-.10,.016,.025,2]].map(([x,y,h,w,e])=>ring(x,y,h,w,e,44)),{cap:[true,true]})
  const blade=bladeGeo(T),bls=[blade,mirror(blade)].map((g,i)=>{const b=new T.InstancedMesh(g,M.blade,15);b.name='回転翼_'+(i?'逆回り':'正回り');b.frustumCulled=false;b.castShadow=o.shadows;body.add(b);return b})
  const disc=canvasTex(T,256,256,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(8,8,9,.0)');g.addColorStop(.12,'rgba(8,8,9,.55)');g.addColorStop(.5,'rgba(8,8,9,.34)');g.addColorStop(.88,'rgba(8,8,9,.20)');g.addColorStop(.905,'rgba(190,192,194,.34)');g.addColorStop(.92,'rgba(8,8,9,.22)');g.addColorStop(.94,'rgba(205,207,209,.36)');g.addColorStop(.995,'rgba(205,207,209,.22)');g.addColorStop(1,'rgba(205,207,209,0)');c.fillStyle=g;c.fillRect(0,0,w,w)})
  const discM=new T.MeshBasicMaterial({map:disc,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:0,color:'#ffffff'});mats.push(discM);const discG=new T.CircleGeometry(RP,64).rotateY(Math.PI/2)
  const num=mat({color:'#ffffff',map:canvasTex(T,64,64,c=>{c.clearRect(0,0,64,64);text(c,'7',12,58,52,{b:.15,color:'#17191c'})}),transparent:true,roughness:.5,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2},'MeshStandardMaterial')
  const units=[]
  for(const kind of['in','tip','tail'])for(const S of[1,-1]){
    const [px,py,pz]=TILT[kind],{ax,hub}=PR[kind],G=new T.Group();G.position.set(px,py,S*pz);G.name={in:'内側',tip:'翼端',tail:'尾翼'}[kind]+'回転翼_'+(S>0?'右':'左');body.add(G)
    if(kind==='in'){const g=new T.Matrix4().makeTranslation(-px,-py,0);add(cowl.clone().applyMatrix4(g),M.white,'前側の覆い',G);add(cowlIn.clone().applyMatrix4(g),M.trim,'覆いの内面',G)
      const fr=[],bx=[];bx.push([loft(T,[ring(2.355,2.255,.130,.135,3,28,0,-.2),ring(2.375,2.255,.165,.170,3,28,0,-.2),ring(2.50,2.25,.185,.185,3,28,0,-.1),ring(2.63,2.225,.17,.17,3,28)],{cap:[true,true]})])
      for(const z of[-.12,-.04,.04,.12])bx.push([bar(T,[2.378,2.11,z],[2.322,2.39,z],.022,.03,{up:[1,0,0]})]);bx.push([bar(T,[2.335,2.32,-.15],[2.335,2.32,.15],.03,.03,{up:[1,0,0]})],[tube(T,[[2.37,2.14,-.10],[2.32,2.2,.0],[2.33,2.3,.09]],.010,14,6)])
      for(const s of[-1,1]){fr.push([bar(T,[2.61,2.14,s*.196],[2.47,2.405,s*.150],.050,.022,{a2:.046})],[bar(T,[2.61,2.36,s*.186],[2.47,2.405,s*.150],.040,.020)],[bar(T,[2.61,2.14,s*.196],[2.61,2.36,s*.186],.036,.020,{up:[1,0,0]})],[new T.CylinderGeometry(.030,.030,.045,16).rotateX(Math.PI/2),mx([2.47,2.405,s*.140])])}
      add(merge(T,bx).applyMatrix4(g),M.dark,'傾く機構の箱',G);add(merge(T,fr).applyMatrix4(g),M.frame,'傾き枠',G)
    }else if(kind==='tip'){add(nacT,M.white,'ナセル',G);const b=[];b.push([new T.SphereGeometry(1,16,10),mx([-.485,-.118,-S*.05],[0,0,.55],[.018,.035,.05])]);
      const sf=(x,z,up)=>{const y=.055-.195*(1-Math.abs(z/.222)**2.3)**(1/2.3),n=V(-.12,-(((.055-y)/.195)**1.3)/.195,Math.sign(z)*Math.abs(z/.222)**1.3/.222).normalize(),v=V(1,0,0).addScaledVector(n,-n.x).normalize(),u=V().crossVectors(v,n);return new T.Matrix4().makeBasis(u,v,n).setPosition(V(x,y,z).addScaledVector(n,up))}
      const q=new T.Shape();q.moveTo(-.034,.03);q.lineTo(.034,.03);q.quadraticCurveTo(.034,-.036,-.002,-.036);q.quadraticCurveTo(-.034,-.03,-.034,.03);b.push([new T.ShapeGeometry(q,8),sf(-.235,S*.15,.003)]);add(merge(T,b),M.trim,'排気口',G)
      if(o.marks&&S>0){const P=new T.Mesh(new T.PlaneGeometry(.085,.085),num);P.applyMatrix4(sf(-.225,-.015,.004));P.name='番号7';G.add(P)}}   // 左の番号は写真で読めず未作成
    else add(nacA,M.navy,'ナセル',G)
    const H=new T.Group();H.position.set(hub,ax,0);G.add(H);add(collar,M.steel,'金属環',H);add(hubB,M.dark,'軸受',H);add(merge(T,wire),M.blade,'配線',H);const R=new T.Group();H.add(R);add(spin,M.spin,'スピナー',R)
    const D=new T.Mesh(discG,discM);D.name='回転の残像';D.position.x=.13;D.visible=false;D.renderOrder=3;H.add(D);units.push({kind,S,G,H,R,D,dir:(kind==='tail'?-1:1)*(kind==='in'?-S:S),phase:[.2,.75,.05,.5,.33,.9][units.length]})
  }
  // 内側の連結腕(傾きに合わせて伸縮して見える)
  const armG=new T.BoxGeometry(1,.034,.024),arms=[];for(const S of[1,-1])for(const s of[-1,1])for(const [a,b] of[[[2.26,2.265],[2.47,2.405]],[[2.05,2.40],[2.47,2.39]]]){const m=add(armG,M.frame,'連結腕');arms.push({m,S,s,a,b})}
  // ── V 尾翼
  const finC=[1,2,3,4,5].map(k=>curve(FIN.map(q=>[q[0],q[k]]))),fs=[];for(let i=0;i<=22;i++)fs.push(i/22)
  const finSpan=Math.hypot(2.80-1.555,1.985-.02),dirS=[(2.80-1.70)/finSpan,(1.985-.28)/finSpan],nl=Math.hypot(...dirS),nY=dirS[1]/nl,nZ=-dirS[0]/nl
  const fin=loft(T,fs.map(s=>{const [l,t,y,z,h]=finC.map(f=>f(s));return foil(l,t,h,{camber:0}).map(([x,q])=>[x,y+q*nY,z+q*nZ])}),{cap:[false,true],uv:(i,j)=>{const s=fs[i],n=45,k=j%n,c=k<=22?(1+Math.cos(k/22*Math.PI))/2:(1-Math.cos((k-22)/22*Math.PI))/2;return[s,1-c]}})
  const finT=(outer,right)=>canvasTex(T,1024,768,(c,w,h)=>{c.fillStyle=outer?C.navy:C.blue;c.fillRect(0,0,w,h);c.fillStyle=C.light;c.fillRect(0,h*.80,w,h*.2)
    c.strokeStyle='rgba(150,190,235,.55)';c.lineWidth=2;if(outer){c.beginPath();c.moveTo(w*.98,h*.22);c.lineTo(w*.40,h*.30);c.quadraticCurveTo(w*.26,h*.33,w*.24,h*.55);c.stroke()}
    c.strokeStyle='rgba(10,20,60,.55)';for(const x of[.30,.56,.80]){c.beginPath();c.moveTo(w*x,h*.62);c.lineTo(w*x,h);c.stroke()}c.beginPath();c.moveTo(w*.16,h*.62);c.lineTo(w*.97,h*.62);c.stroke()
    if(outer&&o.marks){c.save();c.translate(w*.60,h*.40);c.transform(1,0,0,1,0,0);const sx=w/2.2,sy=h/1.0;if(right){c.scale(sx,-sy)}else{c.rotate(Math.PI);c.scale(sx,-sy)}   // 字の上が後縁側
      c.scale(1,1);text(c,'ANA',-.47,.15,.30,{w:1.02,b:.2,gap:1.5,skew:.2,color:'#dfe4ea'});c.restore()}})
  const finHalf=(g,up)=>{const q=g.clone(),n=45,a=g.index.array,k=[];for(let i=0;i<a.length;i+=3){const t=(a[i]%(n+1)+a[i+1]%(n+1)+a[i+2]%(n+1))/3;if(up?t<22.01:t>=22.01)k.push(a[i],a[i+1],a[i+2])}q.setIndex(k);return q}
  for(const up of[true,false]){const g=finHalf(fin,up);add(g,paint({color:'#ffffff',map:finT(!up,true),clearcoat:.5,envMapIntensity:o.envIntensity*.6}),'尾翼_右');add(mirror(g),paint({color:'#ffffff',map:finT(!up,false),clearcoat:.5,envMapIntensity:o.envIntensity*.6}),'尾翼_左')}
  // ── 脚
  const gears=[],tire=new T.TorusGeometry(.105,.047,14,32),rim=new T.CylinderGeometry(.075,.075,.06,24).rotateX(Math.PI/2),hubc=new T.CylinderGeometry(.03,.03,.085,16).rotateX(Math.PI/2)
  const wheel=(p,at)=>{const w=new T.Group();w.position.set(...at);p.add(w);add(tire,M.tire,'タイヤ',w);const q=[[rim,null,'#9a9da0'],[hubc,null,'#d5d7d9']];for(let i=0;i<8;i++)q.push([new T.CylinderGeometry(.010,.010,.066,8).rotateX(Math.PI/2),mx([Math.cos(i*.7854)*.053,Math.sin(i*.7854)*.053,0]),'#2a2c2e']);add(merge(T,q),(M.blade2??=mat({vertexColors:true,color:'#ffffff',roughness:.45,metalness:.6},"MeshStandardMaterial")),'車輪',w);return w}
  for(const S of[1,-1]){
    const A=[.83,.60,.50*S],W=[.19,.20,1.288*S],F=[.338,.036,1.26*S],G=new T.Group();G.position.set(...A);G.name='主脚_'+(S>0?'右':'左');body.add(G)
    const r=W.map((v,i)=>v-A[i]),e=[r[0]+.03,r[1]+.035,r[2]+.005*S],l=[];l.push([bar(T,[0,0,0],[r[0]*.42,r[1]*.42,r[2]*.42],.085,.062,{a2:.072,b2:.055,e:5})],[bar(T,[r[0]*.40,r[1]*.40,r[2]*.40],e,.066,.048,{a2:.058,b2:.045,e:5})],[bar(T,[e[0]+.02,e[1],e[2]-.02*S],[r[0]-.005,r[1],r[2]+.075*S],.05,.04,{e:5})],[bar(T,[r[0],r[1],r[2]+.07*S],[r[0]-.06,r[1]+.005,r[2]+.072*S],.035,.03,{e:5})])
    add(merge(T,l),M.leg,'脚柱',G);add(merge(T,[[tube(T,[[-.02,.03,.03*S],[.05,-.05,.06*S],[r[0]*.3,r[1]*.3-.05,r[2]*.3],[r[0]*.65,r[1]*.65-.045,r[2]*.65],[e[0]+.05,e[1]-.02,e[2]]],.0075,28,6)],[bar(T,[-.03,.0,.0],[-.13,.055,-.02*S],.05,.03)]]),M.dark,'配管',G);wheel(G,r)
    gears.push({G,q0:new T.Quaternion().setFromUnitVectors(V(...r).normalize(),V(...F.map((v,i)=>v-A[i])).normalize())})
  }
  {const A=[2.80,.66,0],W=[3.13,.20,0],F=[3.045,.075,0],G=new T.Group();G.position.set(...A);G.name='前脚';body.add(G);const r=W.map((v,i)=>v-A[i]),k=[.50,-.275,0],l=[]
    l.push([bar(T,[.02,-.02,0],[k[0]*.55,k[1]*.55,0],.082,.075,{e:5})],[bar(T,[k[0]*.5,k[1]*.5,0],k,.066,.062,{e:5})],[new T.CylinderGeometry(.034,.034,.13,18),mx([k[0]+.005,k[1]-.035,0])],[bar(T,[k[0]-.01,k[1]-.09,-.075],[k[0]-.01,k[1]-.09,.075],.05,.035,{up:[1,0,0]})])
    for(const s of[-1,1])l.push([bar(T,[k[0],k[1]-.09,s*.072],[r[0],r[1],s*.072],.042,.02,{e:5,a2:.036})]);add(merge(T,l),M.leg,'脚柱',G);add(merge(T,[[tube(T,[[.03,0,.045],[k[0]*.5,k[1]*.5+.045,.03],[k[0]-.03,k[1]+.04,.03],[k[0]+.02,k[1]-.07,.05]],.007,20,6)],[new T.CylinderGeometry(.02,.02,.09,12),mx([k[0]+.045,k[1]-.03,0])]]),M.dark,'配管',G);wheel(G,r)
    gears.push({G,q0:new T.Quaternion().setFromUnitVectors(V(...r).normalize(),V(...F.map((v,i)=>v-A[i])).normalize())})}
  // ── 計測棒、アンテナ、気流の受感部
  const bm=[[lathe(T,[[2.72,0],[2.72,.045],[2.78,.046],[4.36,.036],[4.40,.028],[4.41,.012],[4.98,.008],[5.03,.003],[5.05,0]],20),mx([0,.86,.205])],[bar(T,[2.66,.83,.19],[3.13,.80,.20],.11,.10,{e:5,a2:.09,b2:.075})]]
  for(const [x,r,y] of[[4.62,0,-.03],[4.76,1.57,0]])bm.push([new T.BoxGeometry(.05,.05,.004),mx([x,.86+y,.205+(r?.03:0)],[r,0,0])]);add(merge(T,bm),M.dark,'計測棒')
  const wh=[[lathe(T,[[0,.02],[.03,.012],[.05,.006],[.55,.003],[.56,0]],10).rotateZ(Math.PI/2),mx([.90,2.075,0],[0,0,.36])],[lathe(T,[[0,.03],[.02,.012],[.24,.005],[.25,0]],10).rotateZ(Math.PI/2),mx([.62,2.08,.06],[0,0,.1])],[bar(T,[-.55,1.965,0],[-.61,2.06,0],.012,.09,{a2:.01,b2:.05})],[bar(T,[-1.10,1.895,0],[-1.12,1.93,0],.03,.12,{a2:.02,b2:.09})],[bar(T,[-1.42,1.10,0],[-1.46,.99,0],.012,.10,{a2:.01,b2:.06})],[bar(T,[-.75,.86,0],[-.78,.76,0],.012,.10,{a2:.01,b2:.06})],[new T.SphereGeometry(1,20,12),mx([-.34,.70,0],[0,0,-.22],[.16,.055,.09])],[bar(T,[1.62,.52,0],[1.60,.44,0],.012,.08,{a2:.01,b2:.05})]];add(merge(T,wh),M.white,'アンテナ')
  for(const S of[1,-1]){const q=[];for(const [x,y] of[[2.80,1.07],[2.75,.925]]){const t=yT(x),b=yB(x),k=Math.abs((y-(t+b)/2)/((t-b)/2)),z=wd(x)*(1-k**ex(x))**(1/ex(x));q.push([new T.SphereGeometry(1,18,10),mx([x,y,S*(z+.004)],[0,S*.42,0],[.075,.022,.012]),'#e4e6e8'],[bar(T,[x,y,S*z],[x+.02,y,S*(z+.05)],.02,.012,{e:2}),null,'#c9ccce'],[bar(T,[x+.015,y,S*(z+.05)],[x+.12,y,S*(z+.05)],.012,.012,{e:2}),null,'#8f9396'])}add(merge(T,q),M.blade2,'受感部')}
  // ── 尾灯・航法灯(形は小さく、点灯色だけ切り替える)
  const lamp=(c,p,r=.022)=>{const m=new T.MeshStandardMaterial({color:'#dfe3e6',emissive:c,emissiveIntensity:0,roughness:.2});mats.push(m);const q=add(new T.SphereGeometry(r,14,10),m,'灯火');q.position.set(...p);q.castShadow=false;return m};const lampT=lamp('#ffffff',[-3.44,1.54,0]);const lampF=[1,-1].map(S=>lamp(S>0?'#25ff6a':'#ff2a20',[1.26,2.04,S*5.36],.018))
  // ── 室内。cabin:'expo' は操縦席だけ(会場の写真では、中と後ろの窓に座席が写っていない)、'passenger' は Joby の展示機と同じ 4 席つき
  if(o.interior){const r=buildJobyCabin({T,o,mat,shape:{yT,yB,wd,ex},WIN,jobyLogo,full});body.add(r.group);mats.push(...r.materials)}
  // ── 動き
  const st={tilt:0,rotor:0,blur:0,gearLoad:1,pitch:null,night:clamp(light),time:0,lights:false},Q=new T.Quaternion(),Qi=new T.Quaternion(),m1=new T.Matrix4(),m2=new T.Matrix4(),m3=new T.Matrix4(),tmp=V()
  function update(n={}){
    Object.assign(st,n);const tilts=typeof st.tilt==='number'?{in:st.tilt,tip:st.tilt,tail:st.tilt}:{in:0,tip:0,tail:0,...st.tilt};const k=[0,0];body.updateMatrixWorld(true);const inv=m3.copy(body.matrixWorld).invert()
    for(const u of units){const t=clamp(tilts[u.kind]),a=(1-t)*Math.PI/2;u.G.rotation.z=a;const rot=(st.rotor*u.dir)+u.phase*1.2566;u.R.rotation.x=rot;u.G.updateMatrixWorld(true)
      const pitch=(st.pitch??mix(13,40,t))*Math.PI/180*u.dir;u.D.visible=st.blur>.02
      for(let i=0;i<5;i++){m1.makeRotationX(rot+i*1.25664);m2.makeTranslation(.13,0,0);m1.premultiply(m2);m2.makeRotationY(pitch);m1.multiply(m2);m1.premultiply(u.H.matrixWorld).premultiply(inv);if(st.blur>.98)m1.scale(tmp.set(1e-4,1e-4,1e-4));const w=u.dir<0?1:0;bls[w].setMatrixAt(k[w]++,m1)}}
    for(const b of bls)b.instanceMatrix.needsUpdate=true;discM.opacity=clamp(st.blur)
    const ti=clamp(tilts.in),c=(1-ti)*Math.PI/2;for(const {m,S,s,a,b} of arms){const dx=b[0]-TILT.in[0],dy=b[1]-TILT.in[1],x=TILT.in[0]+dx*Math.cos(c)-dy*Math.sin(c),y=TILT.in[1]+dx*Math.sin(c)+dy*Math.cos(c);m.position.set((a[0]+x)/2,(a[1]+y)/2,S*2.65+s*.10);m.scale.x=Math.hypot(x-a[0],y-a[1]);m.rotation.z=Math.atan2(y-a[1],x-a[0])}
    for(const g of gears)g.G.quaternion.copy(Qi.identity()).slerp(g.q0,1-clamp(st.gearLoad))
    const on=st.lights?1:0;lampT.emissiveIntensity=on*3;lampF.forEach(m=>m.emissiveIntensity=on*3);
  }
  update()
  return{group,update,dispose(){disposeAll(group);for(const m of mats)m.dispose();if(ownEnv)env.dispose()},eye:[1.22,1.42+DY,0],target:[3.0,1.20+DY,0],state:st}
}
