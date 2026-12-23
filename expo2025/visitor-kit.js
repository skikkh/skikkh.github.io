// 来場者サービス施設の館内備品と、営業時間・外壁の切り欠きの共通処理。
// 座標は service-kit.js と同じ局所枠（u=正面から見て左→右、y=高さ、z=手前）。a は u,z 平面での向き。
import * as T from './lib/three.module.min.js'
import {finish} from './gate-room-kit.js'
import {rounded} from './service-kit.js'
import {rows} from './service-marks.js'
const TAU=2*Math.PI,{cos,sin,PI}=Math

// 直前に作った「建具」へ、ゲート付属棟と同じ黒灰色の石目を付ける。
export function slate(meshes,name){
  const mesh=meshes.find(m=>m.name===name+' 建具')
  if(mesh)finish({group:{getObjectByName:k=>k==='外壁'?mesh:null}})
  return mesh
}
// 建物の仮の外壁から、3頂点が test(x,y,z) を満たす面だけを外す。元の面番号は保つ。
export function strip(meshes,own,test){
  let hit=0
  for(const m of meshes){
    if(own.includes(m)||!m.geometry.index||m.userData.group==null)continue
    const p=m.geometry.attributes.position,I=m.geometry.index.array,mask=new Uint8Array(p.count);let any=0
    for(let i=0;i<p.count;i++)if(test(p.getX(i),p.getY(i),p.getZ(i)))mask[i]=any=1
    if(!any)continue
    for(let i=0;i<I.length;i+=3)if(mask[I[i]]&&mask[I[i+1]]&&mask[I[i+2]]&&(I[i]!==I[i+1])){I[i+1]=I[i+2]=I[i];hit++}
    m.geometry.index.needsUpdate=true
  }
  return hit
}
// 営業時間 [開始,終了) の外で、室内の灯りを落とす（dim）、または閉館時だけ見せる（shut）。
const isShut=(light,[from,to])=>{const h=light.sceneHour;return Number.isFinite(h)&&(h<from||h>=to)}
export function hours(meshes,light,span,{dim=[],shut=[]}){
  for(const [list,mode]of [[dim,0],[shut,1]])for(const name of list)for(const m of meshes){
    if(m.name!==name||m.userData.hours)continue
    const mat=m.material,u={value:isShut(light,span)?1:0};m.userData.hours=span
    if(!mat.uniforms.serviceShut){
      mat.uniforms.serviceShut=u
      mat.fragmentShader=mat.fragmentShader.replace('uniform float captureFloor;','uniform float captureFloor,serviceShut;')
      mat.fragmentShader=mode
        ?mat.fragmentShader.replace('if(P.y<captureFloor)discard;','if(P.y<captureFloor||serviceShut<.5)discard;')
        :mat.fragmentShader.replace('float level=mix(glow.x*.86,glow.y,on);','float level=mix(glow.x*.86,glow.y,on)*mix(1.,kind==2.?.05:.2,serviceShut);')
          .replace('*mix(glow.x,glow.y,lampOn());','*mix(glow.x,glow.y,lampOn())*mix(1.,.3,serviceShut);')
    }
    const live=mat.uniforms.serviceShut
    m.onBeforeRender=()=>{const v=isShut(light,span)?1:0;if(live.value!==v){live.value=v;mat.uniformsNeedUpdate=true}}
  }
}
// 枠の中で a だけ回した小さな枠。
export function turn(u,z,a){const c=cos(a),s=sin(a);return (i,j)=>[u+c*i-s*j,z+s*i+c*j]}
function part(q,u,z,a){
  const at=turn(u,z,a)
  return {at,
    box:(i,j,w,d,y,h,hex)=>q.turned(...at(i,j),w,d,y,h,a,hex),
    pipe:(pts,r,hex,n=6)=>q.tube(pts.map(([i,y,j])=>{const [p,t]=at(i,j);return [p,y,t]}),r,hex,n),
    // 車輪。軸は i 方向。
    wheel(i,y,j,r,t,hex,{hub=0x9a9da0,spokes=6,n=20,rim=.09}={}){
      const ring=(d,k)=>Array.from({length:n},(_,e)=>{const g=e*TAU/n,[p,v]=at(i+d,j+k*cos(g));return [p,y+k*sin(g),v]}),P=q.P
      const o=[ring(-t/2,r),ring(t/2,r)],m=[ring(-t/2,r*(1-rim*1.6)),ring(t/2,r*(1-rim*1.6))]
      for(let e=0;e<n;e++){const f=(e+1)%n;for(const [A,B]of [[o[0],o[1]],[m[1],m[0]],[o[1],m[1]],[m[0],o[0]]])q.quad(P(...A[e]),P(...B[e]),P(...B[f]),P(...A[f]),hex)}
      for(let e=0;e<spokes;e++){const g=e*TAU/spokes+.3,[p,v]=at(i,j),[p2,v2]=at(i,j+r*.86*cos(g));q.tube([[p,y,v],[p2,y+r*.86*sin(g),v2]],spokes>8?.0022:.012,hub,3)}
      const [p1,v1]=at(i-t*.8,j),[p3,v3]=at(i+t*.8,j);q.tube([[p1,y,v1],[p3,y,v3]],.03,hub,6)
    }}
}
// 手動の車いす。前は j の正の向き。cloth=座面と背、big=大きい駆動輪の有無。
// 西ゲートの貸出車（銀の枠、紺・えんじの布、黒い肘当てと足載せ）と、館内の黒い介助型に合わせた。
export function wheelchair(b,u,z,a,{cloth=0x232a55,big=true,wood=0xb9b7a6}={}){
  const q=b.room,{box,pipe,wheel}=part({...q,P:b.P},u,z,a),w=.22,black=0x1a1a1d,r=big?.29:.2
  for(const s of [-1,1]){
    const x=s*w
    wheel(s*(w+.055),r,-.17,r,.03,big?0x6c6c6c:0x2a2a2d,{spokes:big?12:5,hub:big?0xb4b6b8:0x2a2a2d,n:big?22:16,rim:big?.07:.1})
    if(big)wheel(s*(w+.085),r,-.17,r*.88,.012,0xaeb0b2,{spokes:0,rim:.03,n:20})
    wheel(x,.085,.27,.085,.03,black,{spokes:0,n:12,rim:.45})
    // 背の柱と握り、座の枠、前脚と足載せ。
    pipe([[x,.3,-.18],[x,.9,-.24],[x,.95,-.3],[x,.95,-.4]],.012,wood);pipe([[x,.95,-.36],[x,.95,-.45]],.017,black)
    pipe([[x,.45,-.2],[x,.46,.2],[x,.42,.27],[x,.13,.36]],.012,wood);pipe([[x,.18,-.17],[x,.18,.22]],.01,wood);pipe([[x,.46,.2],[x,.16,.24]],.011,wood)
    pipe([[x*1.08,.46,.1],[x*1.08,.68,.1],[x*1.08,.68,-.2]],.011,wood);box(x*1.08,-.04,.05,.3,.68,.705,black);box(x*1.08,-.05,.012,.28,.5,.66,black)
    box(x*.62,.42,.15,.16,.12,.14,black);box(x*.98,.31,.03,.1,.16,.3,black)
  }
  pipe([[-w,.44,-.12],[w,.2,.02]],.009,wood);pipe([[w,.44,-.12],[-w,.2,.02]],.009,wood)
  box(0,0,w*1.94,.4,.445,.475,cloth);box(0,-.215,w*1.94,.022,.5,.9,cloth)
}
// 歩行車（白い枠、黒い座と取っ手、赤い袋）。
export function rollator(b,u,z,a,{frame=0xd8d2a8}={}){
  const q=b.room,{box,pipe,wheel}=part({...q,P:b.P},u,z,a),black=0x202023
  for(const s of [-1,1]){
    const x=s*.24
    for(const j of [-.26,.26])wheel(x,.09,j,.09,.028,black,{spokes:0,n:12,rim:.45})
    pipe([[x,.1,-.26],[x*.95,.86,-.1],[x*.95,.9,-.2]],.013,frame);pipe([[x,.1,.26],[x*.95,.56,-.02]],.013,frame);pipe([[x*.95,.89,-.1],[x*.95,.89,-.27]],.018,black)
  }
  box(0,.02,.4,.24,.53,.56,black);box(0,.14,.34,.12,.24,.52,0xa61f33)
}
// 帯で仕切る柱。
export function post(b,u,z,{h=.98,r=.024}={}){
  b.skin.lathe(u,z,[[.17,.0],[.17,.014],[.05,.03],[r,.05],[r,h-.1]],0x8d8f92,14);b.skin.lathe(u,z,[[r+.012,h-.1],[r+.012,h],[.001,h+.004]],0x2b2b2e,14)
}
export function belt(b,p,q,hex=0xa81a2c,y=.92){
  const n=6,at=i=>{const t=i/n;return [p[0]+(q[0]-p[0])*t,y-.03*sin(PI*t),p[1]+(q[1]-p[1])*t]}
  for(let i=0;i<n;i++){const A=at(i),B=at(i+1);b.skin.quad(b.P(A[0],A[1]-.024,A[2]),b.P(B[0],B[1]-.024,B[2]),b.P(B[0],B[1]+.024,B[2]),b.P(A[0],A[1]+.024,A[2]),hex)}
}
// 白い張りの長椅子（木の脚）。
export function settee(b,u,z,a,w=1.5,d=.5){
  const {box}=part({...b.room,P:b.P},u,z,a);box(0,0,w,d,.3,.42,0xe9e8e4);box(0,0,w-.03,d-.03,.27,.3,0xc7ab86)
  for(const i of [-1,1])for(const j of [-1,1])box(i*(w/2-.05),j*(d/2-.05),.045,.045,0,.27,0xb48d62)
}
// 発券・受付の端末。白い箱に、少し寝かせた画面と読み取り口。screen は [原稿,横,縦]。
export function kiosk(b,u,z,a,screen,{h=1.12}={}){
  const {box,at}=part({...b.room,P:b.P},u,z,a),white=0xe2e3e2
  box(0,0,.56,.42,.04,h,white);box(0,-.02,.5,.34,0,.04,0x55575a);box(0,.0,.52,.12,h,h+.05,0xc9cbcb)
  const P=(i,y,j)=>{const [p,t]=at(i,j);return b.P(p,y,t)},y0=h+.05,y1=h+.42
  const f=[[-.29,.1],[.29,.1]],k=[[-.29,-.02],[.29,-.02]]
  b.room.quad(P(...[f[0][0],y0,f[0][1]]),P(f[1][0],y0,f[1][1]),P(k[1][0],y1,k[1][1]),P(k[0][0],y1,k[0][1]),0xdfe0df)
  b.room.quad(P(.29,y0,-.06),P(-.29,y0,-.06),P(-.29,y1,-.07),P(.29,y1,-.07),0xcfd0cf)
  for(const s of [-.29,.29])b.room.quad(P(s,y0,.1),P(s,y0,-.06),P(s,y1,-.07),P(s,y1,-.02),0xcfd0cf)
  b.room.quad(P(-.29,y1,-.02),P(.29,y1,-.02),P(.29,y1,-.07),P(-.29,y1,-.07),0xdfe0df)
  if(screen){const e=.012,g=t=>[y0+.03+(y1-y0-.06)*t,.1-.12*(.08+.84*t)+e];const [ya,ja]=g(0),[yb,jb]=g(1);b.print(screen,[P(-.25,ya,ja),P(.25,ya,ja),P(.25,yb,jb),P(-.25,yb,jb)],{outside:false})}
  box(-.13,.212,.16,.012,h-.32,h-.2,0x2a2b2e);box(.12,.215,.18,.02,h-.36,h-.12,0x1d1e21);box(.12,.23,.1,.012,h-.3,h-.2,0x3c3f44)
}
// 台車付きの縦置き画面。
export function display(b,u,z,a,screen,{w=.62,h=1.1,y=.98}={}){
  const {box,at,pipe}=part({...b.room,P:b.P},u,z,a),black=0x18181b
  for(const i of [-1,1])box(i*.22,0,.05,.5,.05,.09,black);box(0,0,.44,.06,.05,.09,black);for(const i of [-1,1])for(const j of [-1,1])box(i*.22,j*.22,.05,.05,0,.05,0x2c2c30)
  pipe([[0,.08,-.03],[0,y+h*.4,-.03]],.028,black,8);box(0,0,w,.045,y,y+h*.36,black)
  if(screen){const P=(i,k)=>{const [p,t]=at(i,.026);return b.P(p,k,t)};b.print(screen,[P(-w/2+.02,y+.02),P(w/2-.02,y+.02),P(w/2-.02,y+h*.36-.02),P(-w/2+.02,y+h*.36-.02)],{outside:false})}
}
// 天井の埋込灯と、直管形の灯。levels は昼と夜。
export function downlights(b,list,y,{r=.075,levels=[1.75,1.75]}={}){
  b.on(...levels,2);for(const [u,z]of list){const n=12,p=(i,k)=>b.P(u+k*cos(i*TAU/n),y-.004,z+k*sin(i*TAU/n)),c=b.P(u,y-.004,z);for(let i=0;i<n;i+=2)b.room.quad(p(i+2,r),p(i+1,r),p(i,r),c,0xfff3df)}
  b.on(.75,.9);for(const [u,z]of list)b.room.lathe(u,z,[[r+.018,y-.001],[r+.018,y-.008],[r,y-.008]],0xe7e7e5,12)
}
export function battens(b,list,y,{w=.07,levels=[1.7,1.75]}={}){
  b.on(...levels,2);for(const [l,r,z0,z1]of list)b.room.box(l,r,y-.05,y-.012,z0,z1,0xfbf8f0,{top:false,back:true})
}
// 壁の二段の手すり。[u0,z0]→[u1,z1] の線の、壁から離れる向き (nu,nz)。
export function rails(b,p,q,[nu,nz],{hex=0x9b9c9d}={}){
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=.055,n=Math.max(2,Math.round(l/1.5))
  for(const y of [.66,.86])b.room.tube([[p[0]+nu*d,y,p[1]+nz*d],[q[0]+nu*d,y,q[1]+nz*d]],.017,hex,8)
  for(let i=0;i<=n;i++){const t=.02+.96*i/n,u=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;for(const y of [.66,.86])b.room.box(Math.min(u,u+nu*d)-.012,Math.max(u,u+nu*d)+.012,y-.035,y-.006,Math.min(z,z+nz*d)-.012,Math.max(z,z+nz*d)+.012,0xc4c5c5)}
}
// 黄色い誘導帯。点列の線分は軸に平行。幅0.3m、線状の突起4本、曲がり角と端は点状。
export function guide(b,pts,{y=.012,hex=0xe0a81c,solid=b.skin,out=false}={}){
  const w=.15,bump=0xd09a18
  const cap=new Set(pts.map(p=>p.join()))
  for(let i=1;i<pts.length;i++){
    const [u0,z0]=pts[i-1],[u1,z1]=pts[i],along=Math.abs(u1-u0)>Math.abs(z1-z0),lo=along?Math.min(u0,u1):Math.min(z0,z1),hi=along?Math.max(u0,u1):Math.max(z0,z1),c=along?z0:u0
    along?solid.slab(lo-w,hi+w,y,c-w,c+w,hex):solid.slab(c-w,c+w,y,lo-w,hi+w,hex)
    const n=Math.max(1,Math.round((hi-lo-.3)/.3)),s=(hi-lo-.3)/n
    if(hi-lo>.45)for(let k=0;k<n;k++)for(let j=0;j<4;j++){const p=c-.105+.07*j,g=lo+w+s*k;along?solid.slab(g+.012,g+s-.012,y+.005,p-.013,p+.013,bump):solid.slab(p-.013,p+.013,y+.005,g+.012,g+s-.012,bump)}
  }
  for(const key of cap){const [u,z]=key.split(',').map(Number);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const p=u-.12+.06*i,q=z-.12+.06*j;solid.slab(p-.011,p+.011,y+.005,q-.011,q+.011,bump)}}
}
// 会場の仮柵（銀色の縦格子）。p→q の1枚。
export function fence(b,p,q,h=1.06){
  const s=b.skin,l=Math.hypot(q[0]-p[0],q[1]-p[1]),at=(t,y)=>[p[0]+(q[0]-p[0])*t/l,y,p[1]+(q[1]-p[1])*t/l],hex=0xb9bdc0,n=Math.round(l/.13),r=.09
  s.tube([at(.02,.1),at(.02,h-r),at(.02+r,h),at(l-.02-r,h),at(l-.02,h-r),at(l-.02,.1)],.019,hex,6);s.tube([at(.02,.17),at(l-.02,.17)],.012,hex,5)
  for(let i=1;i<n;i++)s.tube([at(l*i/n,.17),at(l*i/n,h)],.0075,hex,4)
  const nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;for(const t of [.3,l-.3]){const [u,,z]=at(t,0);s.tube([[u-nx*.27,.015,z-nz*.27],[u+nx*.27,.015,z+nz*.27]],.016,hex,5);s.tube([[u,.015,z],[u,.17,z]],.014,hex,5)}
}
// 引き分けの自動扉。leaves=[[部品名の頭,[動く向き x,z],動く長さ]…]。営業時間内に目の位置が扉へ近づくと開く。
export function sliding(meshes,light,center,span,leaves,near=3){
  const state={t:0,at:0}
  const move=camera=>{
    const now=performance.now(),e=camera.matrixWorld.elements,d=Math.hypot(e[12]-center[0],e[14]-center[1]),dt=Math.min(.1,Math.max(0,(now-state.at)/1000));if(now-state.at<4)return
    const goal=!isShut(light,span)&&d<near?1:0;state.t=now-state.at>2000?goal:state.t+Math.max(-dt*1.4,Math.min(dt*1.4,goal-state.t));state.at=now
  }
  for(const [head,[x,z],len]of leaves)for(const m of meshes)if(m.name.startsWith(head+' ')){
    m.frustumCulled=false;m.userData.leaf={x:x*len,z:z*len}
    m.onBeforeRender=(_,__,camera)=>{move(camera);const s=state.t*state.t*(3-2*state.t);m.matrix.makeTranslation(x*len*s,0,z*len*s);m.matrixWorld.copy(m.matrix)}
  }
  return state
}
// 常設の建物（facility-kit.js）の部材から、test を満たす面を近景の間だけ外す。外した面の横の範囲（axis の内積）を返す。
export function hollow(parent,names,test,axis,own){
  const found={}
  for(const name of names){
    const mesh=parent?.getObjectByName(name),index=mesh?.geometry.index;if(!index)continue
    // 頂点は建物の中心からの差で持つので、会場座標へ戻して調べる。
    const p=mesh.geometry.attributes.position,I=index.array,saved=[],{x:cx,z:cz}=parent.position;let lo=Infinity,hi=-Infinity
    for(let i=0;i<I.length;i+=3){
      if(I[i]===I[i+1])continue
      const q=[I[i],I[i+1],I[i+2]].map(k=>[p.getX(k)+cx,p.getY(k),p.getZ(k)+cz]);if(!test(q,name))continue
      saved.push([i,I[i+1],I[i+2]]);for(const v of q){const u=axis(v);lo=Math.min(lo,u);hi=Math.max(hi,u)}I[i+1]=I[i+2]=I[i]
    }
    if(!saved.length)continue
    index.needsUpdate=true;found[name]=[lo,hi,saved.length]
    own.geometry.addEventListener('dispose',()=>{for(const [i,a,c]of saved){I[i+1]=a;I[i+2]=c}index.needsUpdate=true})
  }
  return found
}
// 折れ線に沿う床の帯。
export function ribbon(q,P,pts,w,y,hex){
  const n=pts.length,side=i=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(n-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,x=-(c[1]-a[1])/l*w/2,z=(c[0]-a[0])/l*w/2;return [P(pts[i][0]+x,y,pts[i][1]+z),P(pts[i][0]-x,y,pts[i][1]-z)]}
  for(let i=1;i<n;i++){const [a,b]=side(i-1),[c,d]=side(i);q.quad(a,b,d,c,hex)}
}
// 会場の飲料の自動販売機（幅1.15〜1.26m、高さ1.83m）。商品の列は写真で読める色の並びだけを描き、商品名は入れない。商品窓は夜に光るので別の原稿にする。
export function vending(b){
  const body=b.cell(420,610,(c,w,h)=>{
    c.fillStyle='#e2e4e8';c.fillRect(0,0,w,h);c.fillStyle='#b5243a';c.fillRect(368,24,52,420);c.beginPath();c.moveTo(270,362);c.quadraticCurveTo(330,440,420,430);c.lineTo(420,362);c.closePath();c.fill()
    c.fillStyle='#1f3f92';c.beginPath();c.arc(424,600,196,0,7);c.fill();c.beginPath();c.arc(420,14,32,0,7);c.fill();c.fillStyle='#eef0f4';c.beginPath();c.moveTo(262,520);c.quadraticCurveTo(330,440,384,560);c.quadraticCurveTo(340,500,262,520);c.fill()
    c.fillStyle='#f0f2f7';c.fillRect(40,380,150,104);c.fillStyle='#8fa5dc';c.beginPath();c.ellipse(70,410,20,17,0,0,7);c.fill();rows(c,96,428,74,1,1,{t:11,color:'#a4a9c0'});for(let i=0;i<3;i++)rows(c,204,386+i*17,34,2,5,{t:3,color:i?'#a34':'#567'})
    c.fillStyle='#202227';c.fillRect(256,378,40,46);c.fillStyle='#dfeaf0';c.fillRect(263,383,26,20);c.fillStyle='#17181b';c.fillRect(340,344,46,22);c.fillStyle='#d8dadc';c.fillRect(386,280,18,32);c.fillRect(370,318,46,10)
    c.fillStyle='#17181b';c.fillRect(104,512,222,72);c.fillStyle='#34373c';c.fillRect(112,522,206,30)
  },.72)
  const shelf=lists=>b.cell(346,334,(c,w,h)=>{
    c.fillStyle='#fbfdff';c.fillRect(0,0,w,h)
    lists.forEach((list,j)=>{const y=[14,124,226][j],k=[74,72,80][j],p=(w-36)/list.length;list.forEach((hex,i)=>{const x=18+p*i,q=p*.2;c.fillStyle=hex;rounded(c,x+q/2,y+12,p-q,k-12,3);c.fill();c.fillRect(x+p*.33,y,p*.34,10);c.fillStyle='#ffffffa8';c.fillRect(x+q/2,y+30,p-q,9);c.fillStyle='#ffffff70';c.fillRect(x+q/2+1,y+14,2,k-18);c.fillStyle='#2a3f9c';c.beginPath();c.ellipse(x+p/2,y+k+8,p*.36,5,0,0,7);c.fill()});c.fillStyle='#565b63';c.fillRect(8,y+k+14,w-16,2)})
  },.9)
  const blue='#2f78c4',sky='#44aad2',yel='#dfcb3a',clear='#bcd9e8',pink='#e58bb4',gold='#e3b24a'
  const wares=[shelf([[blue,sky,yel,clear,clear,pink,pink,pink,pink],[blue,sky,yel,clear,clear,pink,pink,pink,pink],[sky,sky,yel,yel,gold,pink,gold,pink,gold]]),shelf([[blue,blue,blue,sky,sky,sky,yel,yel,yel,clear,clear,clear],[blue,blue,blue,sky,sky,sky,yel,yel,yel,clear,clear,clear],[blue,blue,blue,blue,blue,blue,yel,yel,yel,yel,yel,yel]])]
  // 横の面。赤地に白と青の波。
  const side=b.cell(220,520,(c,w,h)=>{
    c.fillStyle='#b5243a';c.fillRect(0,0,w,h);c.fillStyle='#e6e9ee';c.beginPath();c.moveTo(w,40);c.bezierCurveTo(w*.55,60,w*.75,190,w*.3,200);c.quadraticCurveTo(0,215,0,300);c.lineTo(0,h);c.lineTo(w,h);c.closePath();c.fill()
    c.fillStyle='#1f3f92';c.beginPath();c.moveTo(w,120);c.bezierCurveTo(w*.7,150,w*.95,260,w*.55,262);c.bezierCurveTo(w*.2,270,w*.1,330,0,420);c.lineTo(0,h);c.lineTo(w,h);c.closePath();c.fill()
    c.fillStyle='#eef0f4';c.beginPath();c.moveTo(w,h*.93);c.quadraticCurveTo(w*.6,h*.62,w*.18,h*.9);c.quadraticCurveTo(w*.58,h*.7,w,h);c.closePath();c.fill()
  },.7)
  return {body,wares,side}
}
// 1台を置く。back=背の z、front=前面の z。end=横の面の絵を出す側（-1左、1右）。
export function vend(b,V,l,r,back,front,i=0,end=0){
  const {skin:s,on,print,P}=b,k=(r-l)/1.26;s.box(l,r,.04,1.83,back,front-.012,0xd9dbde,{back:true});s.box(l+.03,r-.03,0,.04,back+.04,front-.05,0x2a2b2e)
  on(.95,.74);print(V.body,[l+.004,r-.004,.045,1.826,front]);on(1.05,1.18);print(V.wares[i%2],[l+.062*k,l+1.1*k,.752,1.748,front+.004])
  if(end){const u=end>0?r+.004:l-.004,[p,q]=end>0?[front-.012,back]:[back,front-.012];on(.9,.45);print(V.side,[P(u,.045,p),P(u,.045,q),P(u,1.826,q),P(u,1.826,p)])}
}
