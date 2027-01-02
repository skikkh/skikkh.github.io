// S72 トイレ2。残念石5個と庭石2個、石に載る木の屋根、砕石の築山。
// 形は zannen-rock-forms.js の実測値。模様は計算で作り、写真は使わない。
import * as T from './lib/three.module.min.js'
import {turn,rise,side,rocks,folds,bank,canopy,slope,shell} from './zannen-rock-forms.js'
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
// ---- 旧形状の撤去。面の総数と並びの照合値が一致した版だけを対象にする。
export function clearShell(m){
  if(m.userData.label!==shell.label||m.userData.rockCleared)return
  const index=m.geometry.index,ix=index.array
  if(ix.length!==shell.count)return
  let mark=0
  for(let i=0;i<ix.length;i++)mark=(mark*31+ix[i])>>>0
  if(mark!==shell.mark)return
  const cut=bytes(shell.faces)
  for(let f=0;f<ix.length/3;f++)if(cut[f>>3]&(128>>(f&7)))ix[f*3+1]=ix[f*3+2]=ix[f*3]
  index.needsUpdate=true
  m.userData.rockCleared=true
}
// 木組みの中に入っていた旧屋根と梁。敷地内で完結する面だけを数え、数が違えば残す。
function clearCanopy(scene){
  const hits=[]
  for(const m of scene.children){
    if(m.userData.group!==101||!m.geometry?.index)continue
    const p=m.geometry.attributes.position,ix=m.geometry.index.array
    const inside=new Uint8Array(p.count)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(x>-233.2&&x<-222.7&&y>3.4&&y<4.2&&z>74.3&&z<85.4)inside[i]=1
    }
    for(let i=0;i<ix.length;i+=3){
      if(ix[i]===ix[i+1]||!inside[ix[i]]||!inside[ix[i+1]]||!inside[ix[i+2]])continue
      hits.push([m.geometry.index,i])
    }
  }
  if(hits.length!==176)return false
  for(const [index,i]of hits)index.array[i+1]=index.array[i+2]=index.array[i]
  for(const index of new Set(hits.map(h=>h[0])))index.needsUpdate=true
  return true
}
// ---- 雑音（格子点の擬似乱数を滑らかにつなぐ。値は -1〜1）
const cell=(x,y,z)=>{
  let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0
  h=Math.imul(h^h>>>13,1103515245);h^=h>>>16
  return (h&65535)/32767.5-1
}
function noise(x,y,z){
  const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z)
  const f=t=>t*t*(3-2*t),u=f(x-a),v=f(y-b),w=f(z-c)
  const row=(j,k)=>mix(cell(a,b+j,c+k),cell(a+1,b+j,c+k),u)
  return mix(mix(row(0,0),row(1,0),v),mix(row(0,1),row(1,1),v),w)
}
const fbm=(x,y,z,n=3)=>{let s=0,a=.55;for(let i=0;i<n;i++){s+=a*noise(x,y,z);x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+1.9;a*=.5}return s}
// ---- 築山
const ground=new Int8Array(bytes(bank.data).buffer)
const level=(i,j)=>{
  if(i<0||j<0||i>=bank.w||j>=bank.d)return null
  const v=ground[j*bank.w+i]
  return v===-128?null:v/100
}
export function bankHeight(x,z){
  const u=(x-bank.x)/bank.step,v=(z-bank.z)/bank.step,i=Math.floor(u),j=Math.floor(v)
  const q=[level(i,j),level(i+1,j),level(i,j+1),level(i+1,j+1)]
  if(q.some(h=>h===null))return null
  return mix(mix(q[0],q[1],u-i),mix(q[2],q[3],u-i),v-j)
}
// ---- 石の面。u は周の列、v は高さの段。縦の角は決まった列に固定してあり、その左右は別々の曲線でつなぐ。
const TAU=Math.PI*2,surfaces={}
function shape(name){
  if(surfaces[name])return surfaces[name]
  const [x0,z0,x1,z1,y0,y1,data]=rocks[name],a=new Uint16Array(bytes(data).buffer),[cols,turns]=folds[name]||[[]]
  const angles=cols.length?new Int16Array(bytes(turns).buffer):null,sharp=new Uint8Array(turn),gap=cols.length?cols.map((c,q)=>(cols[(q+1)%cols.length]-c+turn)%turn||turn):[]
  for(const c of cols)sharp[c]=1
  const wrap=i=>(i%turn+turn)%turn,at=(j,i)=>a[j*turn+wrap(i)]/1000
  const aim=(j,u)=>{
    if(!angles)return u/turn*TAU
    const w=(u%turn+turn)%turn;let q=0
    for(let k=0;k<cols.length;k++)if((w-cols[k]+turn)%turn<gap[k]){q=k;break}
    const n=cols.length,p=(q+1)%n,A=angles[j*n+q]/5000;let B=angles[j*n+p]/5000;while(B<=A)B+=TAU
    return A+(B-A)*((w-cols[q]+turn)%turn)/gap[q]
  }
  // 4点の曲線でつなぎ、割れ面を平らに保つため直線を混ぜる
  const curve=(p,q,r,s,t)=>mix(q+(r-q)*t,.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t*t*t),.72)
  return surfaces[name]=(u,v)=>{
    const i=Math.floor(u),t=u-i,j=Math.min(rise-2,Math.floor(v)),f=v-j,l=sharp[wrap(i)],m=sharp[wrap(i+1)]
    const line=k=>{const e=clamp(k,0,rise-1),q=at(e,i),r=at(e,i+1);return curve(l?2*q-r:at(e,i-1),q,r,m?2*r-q:at(e,i+2),t)}
    const r=curve(line(j-1),line(j),line(j+1),line(j+2),f)
    let c0=aim(j,u),c1=aim(j+1,u);c1-=Math.round((c1-c0)/TAU)*TAU
    const th=mix(c0,c1,f),k=Math.min(1,v/side),w=Math.max(0,(v-side)/(rise-1-side)),up=w>=1?Math.PI/2:Math.atan(Math.tan(w*Math.PI/2*.999)*.42),c=Math.cos(up)*r
    return [mix(x0,x1,k)+Math.cos(th)*c,mix(y0,y1,k)+Math.sin(up)*r,mix(z0,z1,k)+Math.sin(th)*c]
  }
}
// ---- 歩行。石は胴の高さ（0.25〜1.8m）でいちばん張り出した所で止める。
const girth={}
export function stoneBlock(x,z,margin=.20){
  for(const [name,[x0,z0,x1,z1]]of Object.entries(rocks)){
    const cx=(x0+x1)/2,cz=(z0+z1)/2,d=Math.hypot(x-cx,z-cz)
    if(d>1.6)continue
    const bin=(px,pz)=>((Math.atan2(pz,px)/TAU*turn)%turn+turn)%turn|0
    if(!girth[name]){
      const g=girth[name]=new Float32Array(turn),face=shape(name)
      for(let v=0;v<rise-1;v+=.5)for(let u=0;u<turn;u+=.5){
        const q=face(u,v);if(q[1]<.25||q[1]>1.8)continue
        const b=bin(q[0]-cx,q[2]-cz),r=Math.hypot(q[0]-cx,q[2]-cz);for(const k of [b,(b+1)%turn])g[k]=Math.max(g[k],r)
      }
    }
    const b=bin(x-cx,z-cz)
    if(d<Math.max(girth[name][b],girth[name][(b+1)%turn])+margin)return true
  }
  return false
}
// 二棟の間から南西の庭へ抜ける園路。IMG_7708で石Eと外壁の間に続く舗装の中心線。会場の格子では幅が足りない所だけを開ける。
const lane=[[-229.9,81.2],[-230.50,82.75],[-230.52,83.65],[-231.15,85.0],[-231.45,87.2]]
export function rockLane(x,z){
  if(x<-232.2||x>-229||z<80.8||z>87.7)return false
  for(let i=0;i+1<lane.length;i++){
    const [a,b]=lane[i],u=lane[i+1][0]-a,v=lane[i+1][1]-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v))
    if(Math.hypot(x-a-u*t,z-b-v*t)<.34)return !stoneBlock(x,z)
  }
  return false
}
// ---- 石ごとの表情。色は sRGB 値、位置は会場座標。
// 模様: [x,y,z, 横,縦, 色, 強さ, 粗さ]。粗さは割れ肌の凹凸(m)で、古い肌は小さい。
// 列: 角に並ぶ矢跡。knot=角の列、way=角から面へ入る向き、at=高さ、w,h,d=幅・高さ・深さ
// 割れ目: 折れ線 [x,y,z,幅]。幅0は区切り
// 穴: 四角い矢穴。[中心, 幅, 高さ, 深さ]
const looks={
  A:{base:0x9e9080,dark:0x7d7167,pale:0xb8aea1,rough:.008,streak:.18,band:.03,fleck:.36,bump:1,calm:.50,
    cracks:[[-225.284,1.751,77.701,.0028],[-225.243,1.622,77.612,.0032],[-225.219,1.535,77.558,.0026]],marks:[
    [-225.49,1.32,78.27,.15,.62,0x967a58,.55,.006],[-225.26,1.32,77.74,.14,.28,0x957653,.50,.006],[-225.37,2.14,77.72,.30,.18,0x978062,.45,.007],
    [-225.17,1.27,77.42,.25,.42,0xb0b0ae,.66,.009],[-225.30,2.22,77.47,.19,.11,0xaeaca8,.50,.009],[-225.39,1.65,78.06,.12,.11,0xaaa8a4,.50,.008],
    [-225.23,.76,77.83,.29,.23,0x574a42,.70,.007],[-225.95,.92,77.08,.13,.28,0x6a6461,.55,.009],[-225.22,1.82,77.52,.17,.10,0x6a5f57,.50,.008],[-225.26,.77,77.94,.05,.035,0xb7a690,.6,.005],
    [-226.19,1.58,77.05,.55,.75,0x918a82,.4,.009],[-225.62,2.55,77.75,.9,.10,0xb7b2a8,.45,.012]]},
  B:{base:0xa6957f,dark:0x7e7165,pale:0xbdb4a5,rough:.007,streak:.14,band:.03,fleck:.36,bump:.95,calm:.45,
    marks:[
    [-223.64,1.76,80.03,.36,.36,0xaaa8a4,.70,.024],[-223.44,.89,80.01,.30,.46,0x6c6966,.62,.009],[-223.91,1.10,79.35,.36,.75,0x9a876d,.50,.005],
    [-223.72,1.38,79.52,.21,.055,0xc8b69e,.62,.014],[-223.81,1.89,79.67,.06,.03,0x8f6450,.60,.006],[-223.58,1.54,79.91,.06,.045,0xb58a78,.60,.012],
    [-224.57,1.75,79.47,.28,.62,0x9b9ba1,.7,.024]],
    rows:[{knot:6,way:1,at:[1.467,1.338,1.223,1.099,.923],w:.11,h:.075,d:.036,soft:1}]},
  C:{base:0xc6c0b4,dark:0xaaa59b,pale:0xdedad0,rough:.008,streak:.05,band:.01,fleck:.74,bump:.62,marks:[
    [-233.32,2.21,76.23,.20,.17,0xa57559,.72,.006],[-233.41,1.95,76.39,.17,.13,0xa87a5c,.66,.006],[-233.49,1.74,76.41,.20,.12,0xb0885f,.58,.006],[-233.55,1.86,76.70,.24,.13,0xb48e6a,.54,.006],
    [-233.52,1.37,76.44,.24,.24,0xb99e7a,.42,.006],[-233.62,1.08,76.86,.13,.30,0xb4906a,.46,.006],[-233.40,.42,76.16,.13,.09,0xa87a4c,.6,.006],[-233.50,2.90,76.62,.09,.08,0x9a7052,.6,.008],[-233.38,2.55,76.44,.05,.09,0x8b6e52,.55,.006],
    [-233.06,2.22,75.95,.075,.075,0x84694c,.85,.005],[-232.83,2.25,75.95,.035,.03,0x9c8058,.8,.005],[-232.71,2.30,75.96,.035,.03,0x9c8058,.7,.005],[-232.92,1.76,75.96,.045,.045,0xa58a62,.7,.005],[-233.10,1.75,75.94,.05,.035,0x9c8058,.75,.005],[-232.57,.67,76.18,.09,.16,0xa08660,.6,.006]],
    cracks:[[-232.570,1.454,76.126,.0016],[-232.836,1.420,76.009,.0022],[-233.054,1.290,75.967,.0014],[0,0,0,0],[-233.335,.700,75.930,.0024],[-233.393,.748,76.129,.0016]],
    rows:[{knot:44,way:1,at:[2.453,2.326,2.178,2.024,1.885,1.731,1.579,1.456,1.266,1.118,.953,.797,.669,.541,.386,.295],w:.092,h:.036,d:.030,rust:1}]},
  D:{base:0xaba497,dark:0x736c66,pale:0xcac5bb,rough:.008,streak:.45,band:.14,fleck:.38,bump:.8,calm:.7,marks:[
    [-230.62,.75,76.36,.10,.34,0x4a4644,.95,.007],[-230.59,1.15,76.39,.13,.22,0x6d645c,.7,.007],[-230.43,.93,76.38,.05,.65,0x927a5e,.55,.006],
    [-230.14,1.25,76.44,.36,.65,0x8d8782,.6,.010],[-230.77,2.24,76.53,.45,.24,0xb5b1a6,.55,.012],[-231.20,1.57,76.70,.24,.95,0x9d9a96,.6,.012],[-231.11,1.89,76.54,.10,.10,0x9c7d58,.5,.008]]},
  E:{base:0x8d8176,dark:0x655d58,pale:0xa89f95,rough:.010,streak:.2,band:.06,fleck:.46,bump:.8,
    cracks:[[-232.682,2.086,83.075,.006],[-232.676,2.042,82.973,.009],[-232.678,1.967,82.928,.012],[-232.680,1.894,82.861,.011],[-232.685,1.835,82.743,.012],[-232.700,1.757,82.653,.008],[-232.692,1.671,82.619,.006],[-232.670,1.541,82.606,.010],[-232.640,1.535,82.464,.009]],marks:[
    [-231.95,1.43,83.42,.70,1.30,0xaf9c7e,.80,.011],[-231.30,1.23,83.10,.20,1.3,0x8a7860,.7,.024],[-232.73,2.04,83.22,.24,.26,0x5a4f50,.8,.007],
    [-232.70,1.82,82.54,.20,.40,0x8f8984,.6,.009],[-232.74,1.88,83.35,.10,.75,0x9d948c,.7,.011],[-232.70,1.03,82.78,.17,.12,0x9a7f5c,.55,.007],
    [-232.79,1.16,83.34,.17,.10,0x8f7a5d,.5,.007],[-232.35,2.58,83.2,.8,.10,0xaaa298,.55,.015],
    [-232.71,1.00,82.84,.14,.10,0x8f6a45,.52,.007],[-232.79,1.08,83.40,.15,.11,0x8f6a45,.52,.007]],
    rows:[{knot:24,way:-1,at:[2.472,2.184,1.978,1.423,1.242],w:.17,h:.150,d:.050,soft:1}],
    holes:[{at:[-232.708,.984,82.838],w:.175,h:.095,d:.085,lean:.26},{at:[-232.789,1.083,83.394],w:.185,h:.100,d:.090,lean:.17}]},
  F:{base:0xa89f93,dark:0x837c73,pale:0xbbb5ab,rough:.004,streak:0,band:0,fleck:.45,bump:.7,marks:[
    [-234.37,.47,83.40,.09,.07,0x937f5e,.45,.004],[-234.34,.33,83.58,.08,.06,0x8d7650,.45,.004],[-233.85,.42,83.70,.28,.25,0xa08a73,.35,.004]]},
  G:{base:0xaaa294,dark:0x7d7160,pale:0xc4c0b5,rough:.009,streak:0,band:0,fleck:.45,bump:1,marks:[
    [-229.67,.68,85.98,.42,.17,0x9b8d75,.5,.022],[-229.96,.53,86.09,.40,.16,0x92846a,.5,.022]]}
}
const rgb=v=>[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]
// 近景の一つは数万面あるので、段の途中で処理を区切れる形にする。
const whole=work=>{let s;do s=work.next();while(!s.done);return s.value}
function*stone(name,columns,lines,fine){
  const at=shape(name),look=looks[name],cap=rise-1.001
  // 会場座標から石の面の座標へ。粗く探してから寄せる。
  const find=p=>{
    let best=[0,0,1e9]
    const test=(u,v)=>{const q=at(u,v),d=(q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2;if(d<best[2])best=[u,v,d]}
    for(let v=0;v<rise-1;v++)for(let u=0;u<turn;u++)test(u,v)
    for(let s=.5;s>.02;s*=.5){const [u,v]=best;for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)test(u+b*s,clamp(v+c*s,0,cap))}
    return best
  }
  const across=(u,v)=>{const a=at(u-.5,v),b=at(u+.5,v);return Math.hypot(a[0]-b[0],a[2]-b[2])}
  const along=(u,v)=>{const a=at(u,Math.max(0,v-.5)),b=at(u,Math.min(cap,v+.5));return Math.abs(a[1]-b[1])}
  const cuts=[],knots=(folds[name]||[[]])[0]
  if(fine){
    for(const row of look.rows||[]){
      const off=k=>Math.abs((k-row.knot+turn*1.5)%turn-turn/2),r={...row,knot:knots.reduce((a,b)=>off(b)<off(a)?b:a,knots[0]??row.knot)}
      // 角の列の上で高さの合う段を求める
      const level=y=>{let a=0,b=side+4;for(let n=0;n<24;n++){const m=(a+b)/2;if(at(r.knot,m)[1]<y)a=m;else b=m}return (a+b)/2}
      r.at.forEach((y,i)=>{const v=level(y),hu=r.w/2/across(r.knot+r.way*1.2,v);cuts.push({row:r,u:r.knot+r.way*hu,v,hu,hv:r.h/2/Math.max(.02,along(r.knot,v))*(1+.25*noise(i*3.7,2,5)),d:r.d*(1+.3*noise(i*2.3,8,1)),seed:y*37})})
    }
    for(const h of look.holes||[]){const [u,v]=find(h.at);cuts.push({u,v,hu:h.w/2/across(u,v),hv:h.h/2/Math.max(.02,along(u,v)),d:h.d,hole:true,lean:(h.lean||0)*across(u,v)/Math.max(.02,along(u,v))})}
  }
  // 角の列は必ず格子に含め、矢跡の縁にも線を足す
  const us=[],vs=Array.from({length:lines+1},(_,i)=>i*cap/lines)
  for(let i=0;i<columns;i++){const u=i*turn/columns;if(!knots.some(k=>Math.abs((u-k+turn*1.5)%turn-turn/2)<turn/columns*.5&&u!==k))us.push(u)}
  for(const k of knots)if(!us.includes(k))us.push(k)
  const add=(l,v,e)=>{for(const q of [v-e,v,v+e])l.push(q)}
  for(const c of cuts){
    if(c.row&&c.row.soft)for(const s of [-1,-.5,0,.5,1])vs.push(clamp(c.v+s*c.hv,0,cap))
    else for(const s of [-c.hv,c.hv])add(vs,clamp(c.v+s,0,cap),.06)
    if(c.hole)for(const s of [-c.hu,c.hu])add(us,((c.u+s)%turn+turn)%turn,.06)
  }
  for(const r of new Set(cuts.map(c=>c.row).filter(Boolean))){const h=cuts.filter(c=>c.row===r).reduce((s,c)=>s+c.hu/r.at.length,0);for(const s of [.25,.5,1,1.5,2])us.push(((r.knot+r.way*h*s)%turn+turn)%turn)}
  for(const l of [us,vs]){l.sort((a,b)=>a-b);for(let i=l.length-1;i>0;i--)if(l[i]-l[i-1]<.004)l.splice(i,1)}
  const nu=us.length,nv=vs.length,p=new Float32Array(nu*nv*3),col=new Float32Array(nu*nv*3)
  const base=rgb(look.base),dark=rgb(look.dark),pale=rgb(look.pale),[x0,z0,x1,z1]=rocks[name],ox=(x0+x1)/2,oz=(z0+z1)/2
  for(let j=0;j<nv;j++){if(fine&&j%4===3)yield;for(let i=0;i<nu;i++){
    const u=us[i];let v=vs[j]
    // 傾いた四角い穴の周りだけ、格子を同じ傾きへずらす
    for(const h of cuts)if(h.lean){let du=u-h.u;du-=Math.round(du/turn)*turn;const w=(1-smooth(1.2,3.2,Math.abs(du)/h.hu))*(1-smooth(1.3,4,Math.abs(v-h.v)/h.hv));v=clamp(v-h.lean*du*w,0,cap)}
    const row=vs[j],q=at(u,v),k=(j*nu+i)*3
    // 面の向き
    const a=at(u-.3,v),b=at(u+.3,v),c=at(u,Math.max(0,v-.3)),d=at(u,Math.min(cap,v+.3))
    const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-c[0],d[1]-c[1],d[2]-c[2]]
    let n=[f[1]*e[2]-f[2]*e[1],f[2]*e[0]-f[0]*e[2],f[0]*e[1]-f[1]*e[0]],l=Math.hypot(...n)
    if(l<1e-6||v>rise-2)n=[0,1,0];else n=n.map(t=>t/l)
    if((n[0]*(q[0]-ox)+n[2]*(q[2]-oz))+n[1]*.4<-.05)n=n.map(t=>-t)
    // 模様と割れ肌
    let rough=look.rough
    const spread=fbm(q[0]*1.7,q[1]*1.7,q[2]*1.7,4),fleck=fbm(q[0]*6.3+9,q[1]*6.3,q[2]*6.3,3)
    const run=noise(q[0]*7.3,q[1]*.8,q[2]*7.3)*look.streak+noise(q[0]*1.6,q[1]*27,q[2]*1.6)*look.band*2
    const calm=look.calm??1,tone=clamp(.5+(spread*.62+fleck*.24)*calm-run*.5,0,1)
    const t=[0,1,2].map(m=>tone<.42?mix(dark[m],base[m],tone/.42):mix(base[m],pale[m],(tone-.42)/.58*.62))
    for(const [x,y,z,rx,ry,hex,power,r]of look.marks){
      const s=Math.hypot((q[0]-x)/rx,(q[1]-y)/ry,(q[2]-z)/rx)+.42*fleck+.24*spread
      const w=power*(1-smooth(.62,1.08,s))
      if(w<=0)continue
      // 近景の染みは材質の側で縁を荒らして描く
      if(!fine){const m=rgb(hex);for(let h=0;h<3;h++)t[h]=mix(t[h],m[h]*(1+.22*fleck),w)}
      rough=mix(rough,r,w/power)
    }
    let push=0
    if(fine){
      push=rough*(1.5*fbm(q[0]*4.1,q[1]*(rough>.018?9.5:4.1),q[2]*4.1,4)+.55*noise(q[0]*23,q[1]*23,q[2]*23))
      for(const h of cuts){
        let du=u-h.u;du-=Math.round(du/turn)*turn
        const a=Math.abs(du)/h.hu,b=Math.abs(row-h.v)/h.hv
        if(a>1.0001||b>1.0001)continue
        let depth=h.d,edge=1,shade=.34
        if(h.hole)depth*=1-.12*b*b
        else{
          // 角の側へ開いた溝。soft は石の古い割れ口で、奥へ三角に浅くなる
          const deep=((u-h.row.knot+turn*1.5)%turn-turn/2)*h.row.way/(2*h.hu)
          edge=h.row.soft?1-smooth(.30,1,Math.max(0,deep)+b*b*.85):(1-.55*smooth(.35,1,deep))*(1-smooth(.80,1.0001,b))*(1-smooth(.92,1.0001,deep));shade=h.row.soft?.80:.52
        }
        push-=depth*edge
        const dim=mix(1,shade,edge);for(let m=0;m<3;m++)t[m]*=dim*(h.row&&h.row.rust?mix(1,[1.12,.96,.72][m],edge):1)
      }
    }
    // 接地の湿りと土。築山に近い数cmだけ暗くする
    const soil=bankHeight(q[0]+n[0]*.06,q[2]+n[2]*.06)??0,foot=1-.26*(1-smooth(.0,.11,q[1]-soil))
    for(let m=0;m<3;m++){p[k+m]=q[m]+n[m]*push;col[k+m]=clamp(t[m]*foot)}
  }}
  // 頂点は一点に集まるので平均する
  const top=[0,0,0],last=(nv-1)*nu;for(let i=0;i<nu;i++)for(let m=0;m<3;m++)top[m]+=p[(last+i)*3+m]/nu
  for(let i=0;i<nu;i++)for(let m=0;m<3;m++)p[(last+i)*3+m]=top[m]
  const faces=[]
  for(let j=0;j+1<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;faces.push(a,c,b,b,c,d)}
  return {p,col,faces}
}
function geometry(parts){
  let n=0,f=0;for(const g of parts){n+=g.p.length;f+=g.faces.length}
  const p=new Float32Array(n),c=new Float32Array(n),ix=new Uint32Array(f)
  let a=0,b=0
  for(const g of parts){p.set(g.p,a);c.set(g.col,a);for(let i=0;i<g.faces.length;i++)ix[b+i]=g.faces[i]+a/3;a+=g.p.length;b+=g.faces.length}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('color',new T.BufferAttribute(c,3))
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(n/3*2),2));geo.setIndex(new T.BufferAttribute(ix,1))
  geo.computeVertexNormals()
  return geo
}
// 築山の面。step は格子の間引き。
function gravel(step,fine){
  const p=[],col=[],faces=[],id=new Map()
  const vertex=(i,j)=>{
    const key=i+','+j;if(id.has(key))return id.get(key)
    const x=bank.x+i*bank.step,z=bank.z+j*bank.step
    let y=bankHeight(Math.min(x,bank.x+(bank.w-1.001)*bank.step),Math.min(z,bank.z+(bank.d-1.001)*bank.step))
    if(y===null)y=level(Math.round(i),Math.round(j))
    if(y===null){id.set(key,-1);return -1}
    if(fine&&y>.01)y+=.011*noise(x*5.1,3,z*5.1)
    const s=.96+.07*fbm(x*.9,1,z*.9);p.push(x,y,z);col.push(.715*s,.690*s,.700*s);id.set(key,p.length/3-1);return p.length/3-1
  }
  for(let j=0;j+step<bank.d;j+=step)for(let i=0;i+step<bank.w;i+=step){
    const q=[vertex(i,j),vertex(i+step,j),vertex(i,j+step),vertex(i+step,j+step)]
    if(q.some(v=>v<0))continue
    if(Math.max(...q.map(v=>p[v*3+1]))<-.03)continue
    faces.push(q[0],q[2],q[1],q[1],q[2],q[3])
  }
  return {p:Float32Array.from(p),col:Float32Array.from(col),faces}
}
// 縁と石の足元に転がる砕石。実寸20〜35mmの角ばった粒。
function chips(){
  const p=[],col=[],faces=[];let seed=17
  const rnd=()=>{seed=Math.imul(seed^seed>>>15,2246822519)+13|0;seed=Math.imul(seed^seed>>>13,3266489917);return ((seed^seed>>>16)>>>0)/4294967296}
  const put=(x,y,z,r)=>{
    const b=p.length/3,t=rnd()*6.283,s=.80+.32*rnd(),c=Math.cos(t),q=Math.sin(t),w=[.75+.5*rnd(),.55+.35*rnd(),.75+.5*rnd()]
    for(const [a,e,f]of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
      const u=(a+.35*(rnd()-.5))*r*w[0],v=(e+.35*(rnd()-.5))*r*w[1],h=(f+.35*(rnd()-.5))*r*w[2]
      p.push(x+u*c-h*q,y+v,z+u*q+h*c);col.push(.725*s,.696*s,.703*s)
    }
    for(const [i,j,k]of [[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]])faces.push(b+i,b+k,b+j)
  }
  const width=bank.w*bank.step,depth=bank.d*bank.step
  for(let i=0;i<46000&&p.length<3*6*2900;i++){
    const x=bank.x+rnd()*width,z=bank.z+rnd()*depth,y=bankHeight(x,z)
    if(y===null||y<-.02||y>.075)continue
    if(rnd()>1-y*9)continue
    put(x,Math.max(y,0)+.003,z,.009+.009*rnd())
  }
  return {p:Float32Array.from(p),col:Float32Array.from(col),faces}
}
// 築山の間と戸の前のコンクリート。縁は実写を地面へ投影して読んだ。築山の下へ延びる部分は見えない。
function concrete(){
  const p=[],col=[],faces=[]
  for(const loop of [
    [[-229.16,73.73],[-227.65,73.80],[-226.05,74.14],[-225.76,74.86],[-224.5,78.6],[-225.15,80.16],[-229.88,83.78],[-230.54,85.5],[-231.02,87.28],[-231.96,86.88],[-231.62,82.73],[-230.21,77.54],[-230.0,75.0]],
    [[-234.25,77.05],[-232.98,76.79],[-234.38,81.98],[-235.15,82.10],[-235.40,81.05],[-235.42,80.26],[-235.38,79.48],[-234.98,78.30]],
    [[-227.58,86.78],[-222.85,83.17],[-222.00,84.20],[-222.60,85.15],[-223.30,86.00],[-225.00,87.30],[-226.90,88.10]]]){
    const b=p.length/3,flat=loop.map(([x,z])=>new T.Vector2(x,-z)),turned=T.ShapeUtils.isClockWise(flat)?[...loop].reverse():loop
    for(const [x,z]of turned){p.push(x,.012,z);col.push(.558,.546,.547)}
    for(const f of T.ShapeUtils.triangulateShape(turned.map(([x,z])=>new T.Vector2(x,-z)),[]))faces.push(b+f[0],b+f[1],b+f[2])
  }
  return {p:Float32Array.from(p),col:Float32Array.from(col),faces}
}
// ---- 屋根と受け材
// 屋根の高さ。わずかな水勾配があり、梁と受け材の頂はこの下面に合わせる。
const roofTop=(x,z)=>slope.top+slope.sx*(x+227.9)+slope.sz*(z-79.9),soffit=(x,z)=>roofTop(x,z)-slope.thick
function loopPoints(){
  const o=[],n=canopy.length
  for(let i=0;i<n;i++){
    let a=canopy[(i+n-1)%n],b=canopy[i],c=canopy[(i+1)%n],d=canopy[(i+2)%n];o.push(b)
    const l=Math.hypot(c[0]-b[0],c[1]-b[1]);if(l>.7)continue
    // 直線部に続く端では、直線の向きだけを使って膨らみを防ぐ
    const near=(p,q)=>{const k=Math.hypot(p[0]-q[0],p[1]-q[1]);return k>.7?[0,1].map(m=>q[m]+(p[m]-q[m])*l/k):p};a=near(a,b);d=near(d,c)
    for(const t of [1/3,2/3])o.push([0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t)))
  }
  return o
}
function inset(loop,d){
  const n=loop.length;let area=0
  for(let i=0;i<n;i++){const a=loop[i],b=loop[(i+1)%n];area+=a[0]*b[1]-a[1]*b[0]}
  const s=Math.sign(area)
  return loop.map((p,i)=>{const a=loop[(i+n-1)%n],b=loop[(i+1)%n],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return [p[0]-z/l*d*s,p[1]+x/l*d*s]})
}
function timber(){
  const p=[],col=[],faces=[]
  const push=(x,y,z,c)=>{p.push(x,y,z);col.push(c,c,c*1.04);return p.length/3-1}
  // 輪を上下に積む。段の角は共有しない。
  function rings(list,shadeOf=()=>1){
    for(let k=0;k+1<list.length;k++){
      const a=list[k],b=list[k+1],n=a.length,s=shadeOf(k),base=p.length/3
      for(const l of [a,b])for(const q of l)push(...q,s)
      for(let i=0;i<n;i++){const j=(i+1)%n;faces.push(base+i,base+j,base+n+i,base+j,base+n+j,base+n+i)}
    }
  }
  function lid(loop,y,up,c){
    const b=p.length/3;for(const q of loop)push(q[0],y,q[1],c)
    for(const f of T.ShapeUtils.triangulateShape(loop.map(q=>new T.Vector2(q[0],q[1])),[]))faces.push(...(up?[b+f[0],b+f[2],b+f[1]]:[b+f[0],b+f[1],b+f[2]]))
  }
  const outer=loopPoints(),h=slope.thick
  const at=(d,t)=>inset(outer,d).map(([x,z])=>[x,soffit(x,z)+t*h,z])
  // 縁は、厚い下の板・溝・薄い板・溝・上の板の五層。溝には詰め木が並ぶ
  const layers=[[.010,0],[0,.03],[0,.37],[.018,.38],[.018,.45],[.003,.46],[.003,.63],[.018,.64],[.018,.71],[.004,.72],[.004,.975],[.012,1]]
  rings(layers.map(([d,t])=>at(d,t)),k=>k===3||k===7?.34:k<3?1.18:1)
  for(const [lo,hi]of [[.38,.455],[.64,.715]]){
    const a=inset(outer,.018),b=inset(outer,.005);let run=0
    for(let i=0;i<outer.length;i++){
      const j=(i+1)%outer.length,l=Math.hypot(outer[j][0]-outer[i][0],outer[j][1]-outer[i][1])
      for(let s=.09-run;s<l-.03;s+=.18){
        const p0=clamp(s/l),p1=clamp((s+.085)/l),q=[[a,p0],[b,p0],[b,p1],[a,p1]].map(([o,t])=>[mix(o[i][0],o[j][0],t),mix(o[i][1],o[j][1],t)])
        const n=p.length/3;for(const t of [lo,hi])for(const [x,z]of q)push(x,soffit(x,z)+t*h,z,.80)
        faces.push(n,n+1,n+5,n,n+5,n+4,n+1,n+2,n+6,n+1,n+6,n+5,n+2,n+3,n+7,n+2,n+7,n+6)
      }
      run=(run+l)%.18
    }
  }
  const face=(loop,height,up,c)=>{const b=p.length/3;for(const [x,z]of loop)push(x,height(x,z),z,c);for(const f of T.ShapeUtils.triangulateShape(loop.map(q=>new T.Vector2(q[0],q[1])),[]))faces.push(...(up?[b+f[0],b+f[2],b+f[1]]:[b+f[0],b+f[1],b+f[2]]))}
  face(inset(outer,.010),soffit,false,.80);face(inset(outer,.012),roofTop,true,1.12)
  // 屋根の下の二本の梁。それぞれ下の棟の長手に平行。北と東の端は写真2〜4枚の視線が1〜3cmで交わり、反対の端はb04とi08に写る
  for(const [x,z,ux,uz,l,low]of [[-230.09,75.51,-.2526,.9676,7.85,2.80],[-223.89,79.69,-.795,.607,8.00,2.755]]){
    const t=[[0,1],[l,1],[l,-1],[0,-1]].map(([d,s])=>[x+ux*d-uz*s*.071,z+uz*d+ux*s*.071])
    rings([t.map(([x,z])=>[x,low,z]),t.map(([x,z])=>[x,soffit(x,z)+.012,z])],()=>.85);lid(t,low,false,.72);lid([...t].reverse(),low,false,.72)
  }
  // 石と屋根・梁をつなぐ受け材。下へ細くなる箱で、向かい合う二面にだけ約5cm間隔の積層が見える。底は石の頂の座へ沈む。[x,z,天,底,積層の面の幅,無地の面の幅,積層の面の向き]
  for(const [x,z,top,low,wide,deep,face]of [[-226.07,77.79,soffit(-226.07,77.79)+.02,2.52,.515,.55,-.95],[-224.35,80.05,2.75,2.33,.375,.35,-.65],[-230.52,77.14,2.80,2.41,.375,.35,-1.315],[-232.03,82.93,2.80,2.43,.375,.35,-1.315]]){
    const n=[Math.cos(face),Math.sin(face)],m=[-n[1],n[0]],count=Math.round((top-low)/.052)*2,h=(top-low)/count
    const size=y=>mix(.70,1,Math.pow((y-low)/(top-low),.8)),at=(a,b,y)=>[x+n[0]*a+m[0]*b,y,z+n[1]*a+m[1]*b]
    const quad=(q,c)=>{const b=p.length/3;for(const v of q)push(...v,c);faces.push(b,b+1,b+2,b,b+2,b+3)}
    for(let i=0;i<count;i++){
      const lo=low+i*h,hi=lo+h,k=size(lo),g=size(hi),back=i%2?.007:0
      for(const s of [1,-1]){
        const A=y=>s*((y===lo?k:g)*deep/2-back),B=y=>(y===lo?k:g)*wide/2*s
        quad([at(A(lo),-B(lo),lo),at(A(hi),-B(hi),hi),at(A(hi),B(hi),hi),at(A(lo),B(lo),lo)],back?.62:1.12)
        quad([at(A(lo),B(lo),lo),at(A(hi),B(hi),hi),at(-A(hi),B(hi),hi),at(-A(lo),B(lo),lo)],.92)
      }
    }
    const k=[[1,-1],[1,1],[-1,1],[-1,-1]];lid(k.map(([a,b])=>{const q=at(a*deep*.35,b*wide*.35,low);return [q[0],q[2]]}),low,false,.6);lid(k.map(([a,b])=>{const q=at(a*deep/2,b*wide/2,top);return [q[0],q[2]]}),top,true,.6)
  }
  return {p:Float32Array.from(p),col:Float32Array.from(col),faces}
}
// ---- 材質
const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',mark='base*=.89+tile*.237;'
// 砕石に埋めた投光器。IMG_7706・7708・7712の光の向きと、砕石上に見える光源から置いた。[x,y,z,強さ]
export const floods=[[-222.51,0,80.56,1.],[-222.17,0,80.24,.8],[-225.24,0,76.36,.85],[-231.14,0,75.51,.95],[-233.77,0,75.17,.8],[-233.12,0,83.35,.9]].map(([x,y,z,k])=>[x,Math.max(0,bankHeight(x,z)??0)+.09,z,k])
// 小径灯。[x,z,頂の高さ]。実写で位置を確かめた11本。
export const lamps=[[-228.98,74.13,.66],[-225.66,75.21,.68],[-232.06,75.56,.81],[-227.52,77.54,.68],[-222.74,80.40,.82],[-222.16,82.80,.74],[-233.97,79.50,.77],[-224.39,77.53,.80],[-233.61,82.91,.88],[-228.00,87.15,.85],[-230.80,87.13,.68]]
const lights=[...floods.map(([x,y,z,k])=>[x,y,z,-k]),...lamps.map(([x,z,y])=>[x,y-.09,z,.42])]
// 投光器（強さが負）は上へ、小径灯は四方へ照らす。
const helpers=`
  const vec4 rkLight[${lights.length}]=vec4[${lights.length}](${lights.map(l=>`vec4(${l.map(v=>v.toFixed(3)).join()})`).join()});
  vec3 rockGlow(vec3 at,vec3 n){
    float sum=0.;
    for(int i=0;i<${lights.length};i++){
      vec3 d=rkLight[i].xyz-at;float q=dot(d,d);if(q>42.)continue;
      float l=inversesqrt(q),k=rkLight[i].w;
      if(k<0.)k*=-1.5*smoothstep(-.12,.55,-d.y*l);
      sum+=k*max(0.,dot(n,d)*l+.14)/(1.14*(.09+q));
    }
    return sum*vec3(1.04,.79,.455);
  }
  float rkHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  // 立体の格子点をつなぐ雑音。値は -.5〜.5
  float rkNoise(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
    return mix(mix(mix(rkHash(i),rkHash(i+e.yxx),f.x),mix(rkHash(i+e.xyx),rkHash(i+e.yyx),f.x),f.y),
      mix(mix(rkHash(i+e.xxy),rkHash(i+e.yxy),f.x),mix(rkHash(i+e.xyy),rkHash(i+e.yyy),f.x),f.y),f.z)-.5;
  }
  // 画素より細かい粒はちらつくので、画面で1.5画素ほどに見える粗さの粒へ段階的に替える。
  float rkGrain(vec3 p,float f){float l=log2(f),e=floor(l),k=exp2(e);return mix(rkNoise(p*k+11.),rkNoise(p*k*2.+11.),l-e);}
`
const stains=`
  uniform vec4 spotAt[16];uniform vec4 spotInk[16];uniform float spotPower[16];uniform vec4 crackAt[12];uniform vec3 skin;
`
function finish(mat,body,flood=1,extra=''){
  const f=mat.fragmentShader
  if(!f.includes(mark)||!f.includes(end))return mat
  mat.fragmentShader=f.replace('void main(){',extra+helpers+'\nvoid main(){').replace(mark,body)
    .replace(end,`if(power>.0001&&dist<120.)result+=base*rockGlow(P,n)*power*${flood.toFixed(2)};\n  ${end}`)
  return mat
}
// 花崗岩。長石の白、石英の灰、黒雲母の粒と、風化した肌の凹凸。染みと割れ目は石ごとの実測位置。
const granite=`
  {
    vec3 smoothN=normalize(toolNormal);smoothN*=dot(smoothN,n)<0.?-1.:1.;
    // 割れ角では面の向き、肌では滑らかな向きを使う
    n=normalize(mix(n,smoothN,smoothstep(.70,.94,dot(smoothN,n))));
    vec3 dx=dFdx(P),dy=dFdy(P),q=P-vec3(-228.,0.,80.);
    float pix=max(1e-5,sqrt(length(dx)*length(dy)));
    vec3 tone=col;
    float big=.6*rkNoise(q*1.7+2.)+.4*rkNoise(q*4.1+9.),mid=rkNoise(q*11.+4.),fine=rkNoise(q*27.+1.),pit=0.;
    float v1=1.-smoothstep(.25,.8,pix*11.),v2=1.-smoothstep(.25,.8,pix*27.),v3=1.-smoothstep(.25,.8,pix*66.);
    if(v3>0.)pit=rkNoise(q*66.+5.);
    float hole=min(1.,dot(col,vec3(.333))*2.7);
    for(int i=0;i<16;i++){
      vec4 a=spotAt[i];if(a.w<=0.)break;
      vec3 d=(P-a.xyz)/vec3(a.w,spotInk[i].w,a.w);float s=dot(d,d);if(s>2.9)continue;
      s=sqrt(s)+.45*big+(.44*mid+.38*fine+.16*pit)*(1.-.72*smoothstep(.10,.28,a.w));
      tone=mix(tone,spotInk[i].rgb*(1.+.5*mid)*hole,spotPower[i]*(1.-smoothstep(mix(.60,.35,smoothstep(.10,.28,a.w)),1.02,s)));
    }
    float gap=0.;
    if(crackAt[0].w>0.&&dist<26.){
      vec3 w=P+.05*vec3(mid,fine,mid)+.012*vec3(pit,-pit,fine);float line=9.;
      for(int i=0;i<11;i++){
        vec4 a=crackAt[i],b=crackAt[i+1];if(a.w<=0.||b.w<=0.)continue;
        vec3 e=b.xyz-a.xyz;float t=clamp(dot(w-a.xyz,e)/dot(e,e),0.,1.),r=mix(a.w,b.w,t);
        vec3 o=w-a.xyz-e*t;o-=.92*smoothN*dot(o,smoothN);
        line=min(line,length(o)/max(r,pix*.7)+max(0.,pix*.7/r-1.)*.5);
      }
      gap=1.-smoothstep(.45,1.35,line);
    }
    float speck=clamp(.95/pix,12.,210.),mica=rkGrain(q,speck),felt=rkGrain(q.zxy+3.,speck*.42),strong=mix(.30,1.,smoothstep(24.,105.,speck));
    // 凹凸の高さから面の傾きを作る
    float h=(mid*.030*v1+fine*.0155*mix(.25,1.,skin.z)*v2+pit*mix(.0092,.0068,skin.z)*v3)*skin.y-gap*.010;
    vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
    if(dist<40.)n=normalize(abs(det)*n-(det<0.?-1.:1.)*(dFdx(h)*r1+dFdy(h)*r2)*(1.-smoothstep(22.,40.,dist)));
    float hollow=clamp((.42*skin.z*mid*v1+.80*skin.z*fine*v2+mix(.80,.85,skin.z)*pit*v3)*skin.y,-.5,.5);
    base=tone*(1.+.24*skin.z*big)*(1.+.50*hollow);
    base*=1.-skin.x*strong*mix(.62,.26,smoothstep(3.,9.,dist))*smoothstep(.135,.27,-mica);
    base*=1.+skin.x*strong*.24*smoothstep(.02,.26,mica)+.24*strong*felt;
    base*=1.-.66*gap;
    base=max(base*vec3(.985,.895,.883),vec3(.012));
    gloss=.022;
  }`
// 白に近い灰の砕石。床との色の比を、協会の360度実写886（夕方の日陰）と来場者の写真（曇りの昼）の2台に合わせた。青みは写真の空の色なので入れない。約20mmの角ばった粒を前後に重ね、下になった粒の際だけを暗くする。
const pebble=`
  {
    vec3 smoothN=normalize(toolNormal);smoothN*=dot(smoothN,n)<0.?-1.:1.;n=smoothN;
    vec3 q=P-vec3(-228.,0.,80.);
    float wx=length(dFdx(P)),wy=length(dFdy(P)),pix=max(1e-5,mix(min(wx,wy),max(wx,wy),.42)),near=1.-smoothstep(.20,.58,pix*52.);
    vec2 s=q.xz+n.xz*q.y*1.2;
    float grain1=rkGrain(vec3(s.x,q.y,s.y),clamp(.72/pix,6.,75.)),grain2=rkNoise(vec3(s.x,q.y,s.y)*7.);
    vec3 tone=col*.93*(1.+.16*rkNoise(q*1.3)+.20*grain2);
    vec3 far=tone*(1.+.34*grain1)*(1.-.12*smoothstep(.07,.30,-grain1));
    base=far;
    vec3 rough=vec3(grain1,0.,grain2)*.55;
    if(near>0.){
      vec2 g=s*52.,id=floor(g),f=g-id,best=id,away=vec2(0.);float a=9.,b=9.,la=0.,lb=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 o=vec2(float(i),float(j)),c=id+o;vec3 r=hash32(c+3.7);
        vec2 w=o+.5+.44*(2.*r.xy-1.)-f;float t=r.z*6.2832,u=.72+.62*fract(r.x*7.31),low=fract(r.y*9.17);
        vec2 e=vec2(cos(t)*w.x+sin(t)*w.y,(cos(t)*w.y-sin(t)*w.x)*1.42);
        // 丸と角の中間の形。low が大きい粒ほど下にある
        vec2 k=abs(e);float d=mix(length(e),max(k.x+k.y*.35,k.y+k.x*.35),.65)*u+.42*low;
        if(d<a){b=a;lb=la;a=d;la=low;best=c;away=w;}else if(d<b){b=d;lb=low;}
      }
      vec3 r=hash32(best+3.7),z=hash32(best+81.3);
      vec2 turn=vec2(cos(z.y*6.2832),sin(z.y*6.2832));
      float under=smoothstep(-.30,.40,la-lb),rim=1.-smoothstep(.0,mix(.22,.72,under),b-a);
      // 一粒を二つの割れ面に分ける
      float facet=smoothstep(-.06,.06,dot(away,turn)+.14*(z.z-.5));
      vec2 tilt=(r.xy-.5)*1.25+(facet-.5)*1.2*turn;
      vec3 stone=tone*(.68+.54*z.z)*mix(vec3(1.),vec3(1.05,1.01,.94),step(.86,r.x))*(1.+.35*grain1);
      stone*=(1.12-.40*la)*(1.+.26*(facet-.5)*(turn.x*.6+turn.y*.8))*(1.-rim*mix(.06,.66,under));
      base=mix(far,stone*1.10,near);
      rough=mix(rough,vec3(tilt.x-away.x*.55,0.,tilt.y-away.y*.55)*.50,near);
    }
    n=normalize(n+rough);
    gloss=.018;
  }`
// 焼いた黒い木。木目は屋根の一方向にそろう。
const charred=`
  {
    vec2 along=vec2(-.374,-.928),cross2=vec2(-.928,.374);
    vec2 g=abs(n.y)>.6?vec2(dot(P.xz,along),dot(P.xz,cross2)):vec2(dot(P.xz,abs(n.x)>abs(n.z)?vec2(0.,1.):vec2(1.,0.)),P.y);
    float pix=length(fwidth(g));
    float broad=texture2D(grain,vec2(g.x*.11,g.y*1.7)).r;
    float line=noise2(vec2(g.x*2.3,g.y*88.))*(1.-smoothstep(.4,1.2,pix*88.));
    float fibre=noise2(vec2(g.x*9.,g.y*310.))*(1.-smoothstep(.4,1.2,pix*310.));
    // 下面は幅約18cmの板。板ごとに焼け方が違う
    float strip=g.y/.18,plank=hash22(vec2(floor(strip),floor(g.x/2.4+.37*floor(strip)))).x;
    float joint=1.-smoothstep(.004,.004+max(pix,.002)/.18*1.3,abs(fract(strip)-.5)<.5?min(fract(strip),1.-fract(strip)):1.);
    bool under=abs(n.y)>.6;
    base=vec3(.150,.156,.172)*col*(.62+.72*broad+.74*line+.62*fibre);
    if(under)base*=(.85+.30*plank)*(1.-.25*joint*(1.-smoothstep(.01,.04,pix)));
    base+=vec3(.040,.044,.052)*smoothstep(.20,.42,line);
    if(dist<16.)n=normalize(mix(n,surfaceNormal(woodNormal,g*vec2(.31,1.9),n,view,1.),.42*(1.-smoothstep(5.,16.,dist))));
    gloss=.105;
  }`
// 打ち放しの園路。骨材の細かな粒と、うっすらした刷毛目。
const paving=`
  {
    vec3 q=P-vec3(-228.,0.,80.);
    float pix=max(1e-5,sqrt(length(dFdx(P))*length(dFdy(P))));
    float broad=rkNoise(q*.9)*.6+rkNoise(q*3.1+4.)*.4,sand=rkGrain(q,clamp(.6/pix,8.,210.));
    base=col*(1.+.20*broad+.30*sand);
    base*=1.-.18*smoothstep(.22,.36,rkNoise(q*46.))*(1.-smoothstep(5.,12.,dist));
    gloss=.03;
  }`
export function rockGarden(scene,light){
  const removed=clearCanopy(scene),group=new T.Group()
  group.name='残念石と屋根'
  const make=(body,extra)=>finish(light.material(5,null,[1,1,1],true),body,1,extra),bed=make(pebble),wood=finish(light.material(5,null,[1,1,1],true),charred,2.6)
  // 石ごとの染み・割れ目・粒の強さ。式は共通で、値だけを替える。
  const skinOf=name=>{
    const m=make(granite,stains),look=looks[name],fill=(n,f)=>Array.from({length:n},(_,i)=>f(i)),v=a=>new T.Vector4(...a)
    const marks=look?.marks||[],cracks=look?.cracks||[]
    m.uniforms.spotAt={value:fill(16,i=>v(marks[i]?.slice(0,4)||[0,0,0,0]))}
    m.uniforms.spotInk={value:fill(16,i=>v(marks[i]?[...rgb(marks[i][5]),marks[i][4]]:[0,0,0,1]))}
    m.uniforms.spotPower={value:fill(16,i=>marks[i]?.[6]||0)}
    m.uniforms.crackAt={value:fill(12,i=>v(cracks[i]||[0,0,0,0]))}
    m.uniforms.skin={value:new T.Vector3(look?.fleck??.6,look?.bump??.8,look?.calm??1)}
    return m
  }
  const mesh=(parts,mat,name)=>{const m=new T.Mesh(geometry(parts),mat);m.name=name;m.castShadow=m.receiveShadow=true;group.add(m);return m}
  const names=Object.keys(rocks)
  const far=[mesh(names.map(n=>whole(stone(n,32,20,false))),skinOf(),'石・遠景'),mesh([gravel(4,false)],bed,'砕石・遠景'),mesh([concrete()],Object.assign(make(paving),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),'園路のコンクリート・遠景')]
  if(removed)mesh([timber()],wood,'屋根と受け材')
  scene.add(group)
  // 近づいた最初の一度だけ、割れ肌と矢穴のある面を作る。1フレームに使う時間は約10msまで。
  const queue=[...names.map(n=>function*(){const small=n==='F'||n==='G',g=yield*stone(n,small?96:128,small?52:90,true);yield;return mesh([g],skinOf(n),'石'+n)}),
    function*(){return mesh([gravel(1,true)],bed,'砕石')},function*(){return mesh([chips()],bed,'砕石の粒')}]
  let work=null,refreshed=false,path=null
  const near=[]
  return {group,removed,names,
    update(p){
      const d=Math.hypot(p.x+228,p.z-80,p.y)
      const staying=refreshed&&group.visible
      group.visible=d<430
      if(!group.visible)return
      // 戸の前の通路は、石の細部より先に、離れた所や真上からも見えるようにする。地面のすぐ上の面なので奥行きは書かない。
      if(!path&&d<160){path=mesh([concrete()],make(paving),'園路のコンクリート');path.castShadow=false;Object.assign(path.material,{depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});path.renderOrder=.5}
      if(d<46&&(work||queue.length)){
        const from=performance.now()
        do{work??=queue.shift()();const s=work.next();if(s.done){s.value.visible=false;near.push(s.value);work=null;break}}while(performance.now()-from<10)
      }
      const ready=!work&&!queue.length&&d<52
      if(near[0]&&near[0].visible===ready)return
      // 近景がまだ空でも、初回と再進入を除き、遠景2枚の表示が変わらなければ影を保つ。
      if(!near.length&&staying&&far[0].visible&&far[1].visible)return
      for(const m of near)m.visible=ready
      for(const m of far)m.visible=!ready
      // 遠景の形で焼いた影を残すと割れ肌に縞が出る。切り替えた時だけ影を描き直す。
      light.refresh?.()
      refreshed=true
    },
    // 検査用。近景をすべて作る。
    complete(){while(work||queue.length){work??=queue.shift()();const m=whole(work);m.visible=true;near.push(m);work=null}for(const m of far)m.visible=false;return near}
  }
}
