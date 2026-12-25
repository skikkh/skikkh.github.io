// P07 の部材をひとまとめにする組立器と、SkyDrive SD-05 実物大模型。
// 座標は館の正面左端を原点に、+u を正面右、+v を通り側、y を上とする（棟の建具と同じ）。
import * as T from './lib/three.module.min.js'
export const ORIGIN=[160.82603,-79.11242],AXIS=[-.211898,-.9772918]
export const world=(u,v)=>[ORIGIN[0]+AXIS[1]*u+AXIS[0]*v,ORIGIN[1]-AXIS[0]*u+AXIS[1]*v]
export const local=(x,z)=>{const a=x-ORIGIN[0],b=z-ORIGIN[1];return [a*AXIS[1]-b*AXIS[0],a*AXIS[0]+b*AXIS[1]]}
// 材の区分。シェーダーの K と対応する。
export const M={matte:0,gloss:1,metal:2,glow:3,mural:4,print:5,screen:6,projection:7,floor:8,carpet:9,deck:10,hull:11,flight:12}
const tau=Math.PI*2
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
const hex=k=>typeof k==='number'?[(k>>16&255)/255,(k>>8&255)/255,(k&255)/255]:k
export function builder(){
 const P=[],N=[],C=[],U=[],K=[],I=[]
 const put=(p,n,c,uv,k)=>{P.push(...p);N.push(...n);C.push(...c);U.push(...uv);K.push(k);return K.length-1}
 const B={
  put,tri:(a,b,c)=>I.push(a,b,c),get faces(){return I.length/3},
  quad(k,tone,a,b,c,d,uv=[[0,0],[1,0],[1,1],[0,1]]){
   const n=unit(cross(sub(b,a),sub(d,a))),t=hex(tone),tones=Array.isArray(tone)&&Array.isArray(tone[0])?tone:[t,t,t,t]
   const i=[a,b,c,d].map((p,j)=>put(p,n,tones[j],uv[j],k)),flat=(p,q,r)=>Math.hypot(...cross(sub(q,p),sub(r,p)))<1e-9
   if(!flat(a,b,c))I.push(i[0],i[1],i[2]);if(!flat(a,c,d))I.push(i[0],i[2],i[3])
  },
  // 中心、幅・高さ・奥行、水平の向き、前後の傾き
  box(k,tone,x,y,z,w,h,d,turn=0,tilt=0,skip=''){
   const s=Math.sin(turn),c=Math.cos(turn),S=Math.sin(tilt),Q=Math.cos(tilt)
   const at=(a,b,e)=>{const p=b*h/2,q=e*d/2,y1=p*Q-q*S,z1=p*S+q*Q,x1=a*w/2;return [x+x1*c+z1*s,y+y1,z-x1*s+z1*c]}
   const f=(name,...p)=>{if(!skip.includes(name))B.quad(k,tone,...p)}
   f('F',at(-1,-1,1),at(1,-1,1),at(1,1,1),at(-1,1,1));f('B',at(1,-1,-1),at(-1,-1,-1),at(-1,1,-1),at(1,1,-1))
   f('R',at(1,-1,1),at(1,-1,-1),at(1,1,-1),at(1,1,1));f('L',at(-1,-1,-1),at(-1,-1,1),at(-1,1,1),at(-1,1,-1))
   f('T',at(-1,1,1),at(1,1,1),at(1,1,-1),at(-1,1,-1));f('D',at(-1,-1,-1),at(1,-1,-1),at(1,-1,1),at(-1,-1,1))
  },
  // 断面が円か楕円の棒。flat で縦を薄くする。
  tube(k,tone,a,b,r0,r1=r0,n=10,caps=true,flat=1){
   const d=unit(sub(b,a)),up=Math.abs(d[1])>.96?[1,0,0]:[0,1,0],s=unit(cross(d,up)),t=cross(s,d),c=hex(tone),rows=[]
   for(const [q,r]of [[a,r0],[b,r1]]){const row=[];for(let i=0;i<=n;i++){const x=Math.cos(i/n*tau),y=Math.sin(i/n*tau)*flat,m=unit([0,1,2].map(j=>s[j]*x*flat+t[j]*y/flat));row.push(put([0,1,2].map(j=>q[j]+(s[j]*x+t[j]*y)*r),m,c,[i/n,q===a?0:1],k))}rows.push(row)}
   for(let i=0;i<n;i++)I.push(rows[0][i],rows[0][i+1],rows[1][i+1],rows[0][i],rows[1][i+1],rows[1][i])
   if(caps)for(const [q,r,m]of [[a,r0,d.map(v=>-v)],[b,r1,d]]){if(r<.004)continue;const o=put(q,m,c,[.5,.5],k),row=[];for(let i=0;i<=n;i++){const x=Math.cos(i/n*tau),y=Math.sin(i/n*tau)*flat;row.push(put([0,1,2].map(j=>q[j]+(s[j]*x+t[j]*y)*r),m,c,[0,0],k))}for(let i=0;i<n;i++)I.push(o,row[i],row[i+1])}
  },
  // 格子の点列を滑らかな一枚の面にする。
  loft(k,tone,rows){
   const c=hex(tone),n=rows.length,m=rows[0].length,ids=rows.map((row,j)=>row.map((p,i)=>put(p,unit(cross(sub(row[Math.min(m-1,i+1)],row[Math.max(0,i-1)]),sub(rows[Math.min(n-1,j+1)][i],rows[Math.max(0,j-1)][i]))),c,[i/(m-1),j/(n-1)],k)))
   const area=(a,b,d)=>Math.hypot(...cross(sub(b,a),sub(d,a)))>1e-9
   for(let j=0;j<n-1;j++)for(let i=0;i<m-1;i++){const a=rows[j][i],b=rows[j][i+1],d=rows[j+1][i+1],e=rows[j+1][i];if(area(a,b,d))I.push(ids[j][i],ids[j][i+1],ids[j+1][i+1]);if(area(a,d,e))I.push(ids[j][i],ids[j+1][i+1],ids[j+1][i])}
  },
  // 綿入りの張り地。中心、横と縦の向き、幅・高さ・厚み、縫い目の分割
  pad(k,tone,o,u,v,w,h,d,cols=1,rows=1){
   const n=cross(u,v),nx=Math.max(8,cols*4),ny=Math.max(8,rows*4),g=[]
   for(let j=0;j<=ny;j++){const row=[];for(let i=0;i<=nx;i++){const s=i/nx,t=j/ny,edge=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(2*s-1),6))*Math.max(0,1-Math.pow(Math.abs(2*t-1),6))),tuft=cols*rows>1?.55+.45*Math.sqrt(Math.abs(Math.sin(s*cols*Math.PI)*Math.sin(t*rows*Math.PI))):1,q=d*edge*tuft
     row.push([0,1,2].map(a=>o[a]+u[a]*(s-.5)*w+v[a]*(t-.5)*h+n[a]*q))}g.push(row)}
   B.loft(k,tone,g)
  },
  // 版の一部を貼る面。a 左下、b 右下、c 右上、d 左上（読む側から）
  sheet(k,rect,size,tone,a,b,c,d){const [x,y,w,h]=rect,e=.6,q=(s,t)=>[(x+e+(w-2*e)*s)/size,(y+e+(h-2*e)*t)/size];B.quad(k,tone,a,b,c,d,[q(0,1),q(1,1),q(1,0),q(0,0)])},
  mesh(name,material){
   const g=new T.BufferGeometry(),n=K.length,p=new Float32Array(n*3),m=new Float32Array(n*3)
   for(let i=0;i<n;i++){
    const [x,z]=world(P[i*3],P[i*3+2]);p[i*3]=x;p[i*3+1]=P[i*3+1];p[i*3+2]=z
    const u=N[i*3],v=N[i*3+2];m[i*3]=AXIS[1]*u+AXIS[0]*v;m[i*3+1]=N[i*3+1];m[i*3+2]=-AXIS[0]*u+AXIS[1]*v
   }
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3))
   g.setAttribute('tone',new T.BufferAttribute(new Float32Array(C),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));g.setAttribute('part',new T.BufferAttribute(new Float32Array(K),1))
   g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));g.computeBoundingSphere();g.computeBoundingBox()
   const mesh=new T.Mesh(g,material);mesh.name=name;return mesh
  }
 }
 return B
}
// 胴体の断面。[機首方向, 半幅, 下端, 上端]。高さは台の上面から。
// 根拠: 全長11.5m・全幅11.3m・高さ3m（回転翼を含む）と、乗降段0.6mに対する写真上の比。
export const HULL=[[2.98,.07,.98,1.1],[2.9,.24,.82,1.26],[2.74,.4,.7,1.44],[2.45,.56,.58,1.66],[2.05,.69,.48,1.86],[1.55,.79,.41,2.01],[1,.85,.38,2.1],[.4,.88,.37,2.15],[-.3,.88,.39,2.17],[-.9,.84,.46,2.17],[-1.45,.77,.62,2.16],[-1.95,.75,.8,2.17],[-2.4,.735,.96,2.17],[-2.8,.72,1.08,2.16],[-3.06,.71,1.13,2.15]]
export const HULL_AT={u:18,y:.676,v:-9}
export function section(f){
 let i=0;while(i<HULL.length-2&&f<HULL[i+1][0])i++
 const a=HULL[i],b=HULL[i+1],t=Math.max(0,Math.min(1,(a[0]-f)/(a[0]-b[0])))
 return [1,2,3].map(j=>a[j]+(b[j]-a[j])*t)
}
const POW=2.45
export function flank(f,y,side,off=0){
 const [w,b,t]=section(f),m=(b+t)/2,h=(t-b)/2,q=Math.max(-1,Math.min(1,(y-m)/h))
 return side*(w*Math.pow(Math.max(0,1-Math.pow(Math.abs(q),POW)),1/POW)+off)
}
const at=(a,y,f)=>[HULL_AT.u+a,HULL_AT.y+y,HULL_AT.v+f]
function skin(B,k,rows=56,cols=44){
 // 機首から排気口まで。uv は (機首方向, 高さ)、tone.x は左右。色分けと開口はシェーダーの曲線で切る。
 const ids=[],pts=[]
 for(let j=0;j<=rows;j++){
  const f=2.98-6.04*j/rows,[w,b,t]=section(f),m=(b+t)/2,h=(t-b)/2,row=[]
  for(let i=0;i<=cols;i++){const a=i/cols*tau,c=Math.cos(a),s=Math.sin(a);row.push([w*Math.sign(c)*Math.pow(Math.abs(c),2/POW),m+h*Math.sign(s)*Math.pow(Math.abs(s),2/POW),f])}
  pts.push(row)
 }
 for(let j=0;j<=rows;j++){
  const row=[]
  for(let i=0;i<=cols;i++){
   const l=pts[j][(i+cols-1)%cols],r=pts[j][(i+1)%cols],p=pts[Math.max(0,j-1)][i],q=pts[Math.min(rows,j+1)][i],o=pts[j][i]
   let n=unit(cross(sub(r,l),sub(q,p)));if(n[0]*o[0]+n[1]*(o[1]-1.25)<0)n=n.map(v=>-v)
   row.push(B.put(at(...o),n,[o[0]*.5+.5,0,0],[o[2],o[1]],k))
  }
  ids.push(row)
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){B.tri(ids[j][i],ids[j+1][i+1],ids[j][i+1]);B.tri(ids[j][i],ids[j+1][i],ids[j+1][i+1])}
 const tip=B.put(at(0,1.04,3.01),[0,0,1],[.5,0,0],[3.01,1.04],k);for(let i=0;i<cols;i++)B.tri(tip,ids[0][i],ids[0][i+1])
}
// 回転翼の支持点。前から 2・3・2・3・2 の12点。全幅11.1m・全長11.4mに収めた写真からの割付。
export const NODES={Fl:[-1.62,4.95],Fr:[1.62,4.95],Al:[-3.2,2.48],A:[0,2.48],Ar:[3.2,2.48],Bl:[-4.72,0],Br:[4.72,0],Cl:[-3.2,-2.48],C:[0,-2.48],Cr:[3.2,-2.48],Dl:[-1.62,-4.95],Dr:[1.62,-4.95]}
const LINKS=[['Fl','Fr',0],['Fl','A',0],['Fr','A',0],['Fl','Al',0],['Fr','Ar',0],['Al','A',0],['Ar','A',0],['Al','Bl',0],['Ar','Br',0],['A','C',0],['Bl','Cl',1],['Br','Cr',1],['Cl','C',1],['Cr','C',1],['Cl','Dl',1],['Cr','Dr',1],['C','Dl',1],['C','Dr',1],['Dl','Dr',2]]
// 一体成形の座席。[前後, 高さ, 半幅, 側部の張出し] を座面の先端から頭部まで並べる。
const SEAT=[[.45,.33,.17,0],[.425,.395,.215,.02],[.3,.41,.235,.045],[.12,.39,.24,.06],[0,.395,.24,.07],[-.09,.47,.243,.085],[-.15,.62,.25,.1],[-.2,.8,.252,.1],[-.24,.94,.225,.075],[-.262,1.01,.165,.03],[-.275,1.06,.135,.012],[-.29,1.15,.14,.02],[-.305,1.24,.128,.018],[-.31,1.285,.1,.008],[-.312,1.3,.05,0]]
function bucket(B,x,y,z,k,shell){
 const side=(a,off)=>SEAT.map(([p,q,w,e],i)=>{const [f,g]=SEAT[Math.max(0,i-1)],[m,n]=SEAT[Math.min(SEAT.length-1,i+1)],l=Math.hypot(m-f,n-g),nz=(n-g)/l,ny=-(m-f)/l,d=e*Math.pow(Math.abs(a),2.6)+off;return [x+a*w*(off<0?1.04:1),y+q+ny*d,z+p+nz*d]})
 const cut=[-1,-.86,-.66,-.4,0,.4,.66,.86,1],turn=g=>g[0].map((_,i)=>g.map(row=>row[i]))
 B.loft(M.matte,k,turn(cut.map(a=>side(a,0))));B.loft(M.gloss,shell,turn(cut.map(a=>side(a,-.075)).reverse()))
 for(const a of [-1,1]){const q=[side(a,0),side(a,-.075)];B.loft(M.gloss,shell,a<0?q:q.reverse())}
 // 肩の帯通し
 B.box(M.matte,0x25262b,x,y+.9,z-.215,.03,.16,.02,0,-.2)
}
export function skydrive(B,glass){
 const G=M.gloss,D=M.metal,white=[.93,.935,.95],dark=0x1b1d22,tubeDark=0x4a4d55,cream=0xd9cfbd,tan=0xb98a55,navy=0x141c3a
 skin(B,M.hull);skin(glass,M.hull)
 // 排気口の内側と縁
 for(let i=0;i<22;i++){const a=i/22*tau,b=(i+1)/22*tau,q=(t,s,f,y=1.64,h=.51)=>{const c=Math.cos(t),d=Math.sin(t);return at(.71*s*Math.sign(c)*Math.pow(Math.abs(c),.82),y+h*s*Math.sign(d)*Math.pow(Math.abs(d),.82),f)}
  B.quad(M.matte,0x0b0c0f,q(a,.9,-3.05),q(b,.9,-3.05),q(b,.62,-1.9),q(a,.62,-1.9));B.quad(G,white,q(a,1,-3.06),q(b,1,-3.06),q(b,.9,-3.08),q(a,.9,-3.08))
  B.quad(M.matte,0x0b0c0f,q(a,.62,-1.9),q(b,.62,-1.9),q(b,0,-1.88),q(a,0,-1.88))}
 // 客室の床、背後の隔壁、計器台と画面
 B.quad(M.carpet,0x1a2440,at(-.7,.66,-.42),at(.72,.66,-.42),at(.58,.66,2),at(-.58,.66,2))
 B.quad(M.matte,navy,at(-.72,.66,-.44),at(.74,.66,-.44),at(.6,2.02,-.44),at(-.6,2.02,-.44))
 B.box(M.matte,0x1a1b20,HULL_AT.u-.02,HULL_AT.y+1.06,HULL_AT.v+1.98,.16,.62,.3,0,-.32);B.box(M.matte,0x17181c,HULL_AT.u,HULL_AT.y+1.4,HULL_AT.v+1.84,.72,.34,.1,0,-.3)
 B.quad(M.glow,[.56,.7,.72],at(.24,1.28,1.775),at(-.24,1.28,1.775),at(-.24,1.5,1.845),at(.24,1.5,1.845))
 for(const s of [-1,1])B.box(M.glow,[1,.98,.92],HULL_AT.u+s*.31,HULL_AT.y+1.4,HULL_AT.v+1.78,.02,.2,.02,0,-.3)
 // 前1席（淡い若草）と後ろ2席（淡い茶）。背は頭部まで一体、側面に張出し。
 for(const [a,f,k]of [[-.08,.78,0xb9c4b8],[-.33,-.12,0xc2925c],[.33,-.12,0xc2925c]]){
  const x=HULL_AT.u+a,z=HULL_AT.v+f,y=HULL_AT.y
  B.box(G,dark,x,y+.8,z+.14,.3,.24,.26);bucket(B,x,y+.62,z,k,dark)
 }
 // 跳ね上げた左舷の扉。内張り、窓、縁。
 {
  const p=(f,s,l)=>at(.62+s*1.02,2.12+.36*Math.sin(s*1.75)+l,f),fs=[-.4,.02,.48,.94,1.34],ss=[0,.28,.55,.8,1]
  for(const [l,k]of [[.05,white],[0,cream]])for(let i=0;i<4;i++)for(let j=0;j<4;j++){if(i>0&&i<3&&j>1&&j<3)continue;B.quad(G,k,p(fs[i],ss[j],l),p(fs[i+1],ss[j],l),p(fs[i+1],ss[j+1],l),p(fs[i],ss[j+1],l))}
  for(let i=0;i<4;i++){B.quad(G,white,p(fs[i],1,0),p(fs[i+1],1,0),p(fs[i+1],1,.05),p(fs[i],1,.05))}
  for(const f of [fs[0],fs[4]])for(let j=0;j<4;j++)B.quad(G,white,p(f,ss[j],0),p(f,ss[j+1],0),p(f,ss[j+1],.05),p(f,ss[j],.05))
  glass.quad(M.matte,[.12,.16,.3],p(.02,.55,.03),p(.94,.55,.03),p(.94,.8,.03),p(.02,.8,.03))
 }
 // 前照灯。中央の横帯から Y 字に開く。
 const seg=(f,y,g,z,w)=>{for(const s of [-1,1]){const n=5,q=[];for(let i=0;i<=n;i++){const e=f+(g-f)*i/n,h=y+(z-y)*i/n;q.push([e,h])}
  for(let i=0;i<n;i++){const [a,b]=q[i],[c,d]=q[i+1],l=Math.hypot(c-a,d-b)||1,nx=-(d-b)/l*w,ny=(c-a)/l*w
   B.quad(M.glow,[1.7,1.68,1.65],...[[a-nx,b-ny],[c-nx,d-ny],[c+nx,d+ny],[a+nx,b+ny]].map(([e,h])=>at(flank(e,h,s,.012),h,e)))}}}
 seg(2.68,1.12,2.36,1.12,.032);seg(2.38,1.12,2.08,1.36,.036);seg(2.38,1.12,2.14,.84,.036)
 // 降着装置と後部の安定板
 for(const s of [-1,1]){
  B.tube(D,0x24262b,at(s*.93,.045,1.75),at(s*.93,.045,-1.7),.035);B.tube(D,0x24262b,at(s*.93,.045,1.75),at(s*.9,.17,2.12),.035,.03)
  for(const f of [1,-.95])B.tube(D,0x24262b,at(s*.93,.05,f),at(s*.6,.62,f*.86),.032,.04)
  const a=[at(s*.6,.86,-1.1),at(s*.56,.98,-1.95),at(s*1.46,.1,-2.85),at(s*1.5,.1,-2.25)],b=a.map(p=>[p[0],p[1]-.05,p[2]])
  B.quad(G,white,...a);B.quad(G,white,...b);for(let i=0;i<4;i++)B.quad(G,white,a[i],a[(i+1)%4],b[(i+1)%4],b[i])
 }
 // 支柱と骨組み。前半は暗色、後半は白、最後尾は紺の水平翼。
 const Y=2.74,node=k=>at(NODES[k][0],Y-(k[0]==='F'?-.02:k[0]==='D'?.12:0),NODES[k][1])
 B.tube(D,0xa9adb5,at(0,2.08,1.1),node('A'),.13,.085,12);B.tube(D,0xa9adb5,at(0,2.1,.1),node('A'),.07,.06)
 for(const s of [-1,1])B.quad(G,white,at(s*.17,2.12,-.75),at(s*.17,2.1,-2.1),at(s*.15,Y,-2.74),at(s*.15,Y,-2.16))
 B.quad(G,white,at(-.17,2.12,-.75),at(.17,2.12,-.75),at(.15,Y,-2.16),at(-.15,Y,-2.16));B.quad(G,white,at(.17,2.1,-2.1),at(-.17,2.1,-2.1),at(-.15,Y,-2.74),at(.15,Y,-2.74))
 for(const [a,b,c]of LINKS){
  if(c===2){const p=node(a),q=node(b);B.tube(G,0x1c2a86,p,q,.15,.15,12,true,.32);continue}
  const main=a==='C'||b==='C';B.tube(c?G:D,c?white:tubeDark,node(a),node(b),c?(main?.2:.13):.088,c?(main?.15:.12):.088,14,false,c?.62:1)
 }
 for(const s of [-1,1]){const p=[at(s*1,Y+.3,-4.9),at(s*1,Y+.3,-5.14),at(s*1.02,Y-.62,-5.02),at(s*1.02,Y-.62,-4.74)];B.quad(G,white,...p);B.quad(G,white,...p.map(q=>[q[0]+s*.03,q[1],q[2]]))}
 for(const [k,[a,f]]of Object.entries(NODES)){
  const rear=k[0]==='C'||k[0]==='D'||k[0]==='B',p=node(k),pod=rear?white:tubeDark,mat=rear?G:D,r=.72,spin=a*1.7+f*.9
  B.tube(mat,pod,[p[0],p[1]-(rear?.34:.2),p[2]],[p[0],p[1]+.1,p[2]],rear?.1:.115,rear?.2:.15,16);if(rear&&k!=='C')B.tube(mat,pod,[p[0],p[1]-.34,p[2]],[p[0],p[1]-.36,p[2]],.1,.03,16);B.tube(M.matte,dark,[p[0],p[1]+.1,p[2]],[p[0],p[1]+.2,p[2]],.12,.1,14)
  B.tube(M.matte,dark,[p[0],p[1]+.2,p[2]],[p[0],p[1]+.28,p[2]],.05,.025,8)
  for(let i=0;i<3;i++){
   const t=spin+i*tau/3,c=Math.cos(t),s=Math.sin(t),q=(d,w,h)=>[p[0]+c*d-s*w,p[1]+.225+h,p[2]+s*d+c*w]
   B.quad(G,0x17181c,q(.05,-.03,-.01),q(.28,-.062,-.012),q(.28,.05,.024),q(.05,.03,.01));B.quad(G,0x17181c,q(.28,-.062,-.012),q(r,-.022,.004),q(r,.022,.012),q(.28,.05,.024))
  }
 }
}
