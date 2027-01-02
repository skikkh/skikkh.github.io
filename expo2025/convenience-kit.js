// 会場内コンビニの什器・商品・看板・ガラス。店に近づいたときだけ convenience.js から読む。
// three と共通シェーダーは呼び出し側から受け取り、ここでは取得しない。
// 座標は店先の左端が原点。x は右、y は上、d は室内への奥行き（m）。
// 本体と同じ文字の原稿とThree.jsを使う。店頭の表示は会場の初期化後に始まる。
const record=canvas=>globalThis.expoInk.record(canvas)
const inkMesh=(...args)=>globalThis.expoInk.inkMesh(...args)
const tau=Math.PI*2
export const jp='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
export const latin='Arial,"Helvetica Neue","Hiragino Sans",sans-serif'

// 印刷面は1店につき1枚。文字は写真で読めたものだけを描き、読めない札は濃淡と図形に留める。
function printPage(T,mobile,side=2048){
 const canvas=document.createElement('canvas'),k=mobile?.5:1
 canvas.width=canvas.height=side*k
 // 字は画像に入れず、store の面へ輪郭のまま付ける。
 const c=record(canvas),cells={}
 c.scale(k,k)
 let x=4,y=4,line=0
 function cell(name,w,h,draw){
  if(x+w+4>side){x=4;y+=line+6;line=0}
  if(y+h+4>side)throw new Error('印刷面が不足 '+name)
  cells[name]=[(x+.5)/side,(y+.5)/side,(x+w-.5)/side,(y+h-.5)/side,w/h]
  c.save();c.beginPath();c.rect(x-1.5,y-1.5,w+3,h+3);c.clip();c.translate(x,y);draw(c,w,h);c.restore()
  x+=w+6;line=Math.max(line,h)
 }
 function finish(){
  const t=new T.CanvasTexture(canvas)
  t.flipY=false;t.anisotropy=mobile?2:8;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
  return t
 }
 return {cell,cells,finish,used:()=>(y+line)/side}
}
export function fill(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
export function words(c,text,x,y,size,color='#fff',{align='left',weight=600,face=jp,max,line=0,width=2}={}){
 c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='alphabetic'
 if(line){c.strokeStyle=line;c.lineWidth=width;c.lineJoin='round';c.strokeText(text,x,y,max)}
 c.fillStyle=color;c.fillText(text,x,y,max)
}
export function shape(c,points,color){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()
}
export function dot(c,x,y,a,b,color,turn=0){c.beginPath();c.ellipse(x,y,a,b,turn,0,tau);c.fillStyle=color;c.fill()}
export function curve(c,points,color,width){
 c.beginPath();c.moveTo(...points[0])
 for(let i=1;i<points.length;i++){const p=points[i];p.length===4?c.quadraticCurveTo(...p):c.lineTo(...p)}
 c.strokeStyle=color;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.stroke()
}

export function storeKit(T,env,site,store){
 const {light,mobile,air,shade,vert,varying}=env
 const page=printPage(T,mobile,store.side||2048)
 const batch=()=>({p:[],c:[],k:[],u:[],i:[]}),solid=batch(),clear=batch()
 const [X,Z,dx,dz]=site.at
 let ox=0,od=0,ca=1,sa=0,door=0,slide=0,seed=site.key*7919%2147483647
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const world=(x,y,d)=>{
  const u=ox+x*ca-d*sa,v=od+x*sa+d*ca
  return [X+dx*u+dz*v,y,Z+dz*u-dx*v]
 }
 // rot 0 は店先を向く什器。πで奥向き、+π/2で左壁付け、-π/2で右壁付け。
 function within(x,d,rot,draw){
  const old=[ox,od,ca,sa],c=Math.cos(rot),s=Math.sin(rot)
  ox+=x*ca-d*sa;od=old[1]+x*sa+d*ca
  ca=old[2]*c-old[3]*s;sa=old[3]*c+old[2]*s
  draw();[ox,od,ca,sa]=old
 }
 function moving(index,sign,draw){door=index;slide=sign;draw();door=slide=0}
 const see=kind=>kind>=9&&kind<=11||kind===16||kind===18?clear:solid
 function vertex(b,q,tone,kind,u=0,v=0){
  b.p.push(...world(...q));b.c.push(tone>>16,tone>>8&255,tone&255);b.k.push(kind,door,slide+1,0);b.u.push(u,v)
 }
 // 左下、右下、右上、左上
 function quad(a,b,c,e,tone,kind=0,cell){
  const g=see(kind),n=g.p.length/3,[l,t,r,h]=typeof cell==='string'?page.cells[cell]:cell||[0,0,0,0]
  vertex(g,a,tone,kind,l,h);vertex(g,b,tone,kind,r,h);vertex(g,c,tone,kind,r,t);vertex(g,e,tone,kind,l,t)
  g.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 function tri(a,b,c,tone,kind=0,uv){
  const g=see(kind),n=g.p.length/3
  ;[a,b,c].forEach((q,j)=>vertex(g,q,tone,kind,...(uv?.[j]||[0,0])));g.i.push(n,n+1,n+2)
 }
 // skip に含めた面を省く。f=手前 k=奥 l r t b
 function box(l,r,b,h,f,k,tone,kind=0,skip=''){
  if(!skip.includes('f'))quad([l,b,f],[r,b,f],[r,h,f],[l,h,f],tone,kind)
  if(!skip.includes('k'))quad([r,b,k],[l,b,k],[l,h,k],[r,h,k],tone,kind)
  if(!skip.includes('l'))quad([l,b,k],[l,b,f],[l,h,f],[l,h,k],tone,kind)
  if(!skip.includes('r'))quad([r,b,f],[r,b,k],[r,h,k],[r,h,f],tone,kind)
  if(!skip.includes('t'))quad([l,h,f],[r,h,f],[r,h,k],[l,h,k],tone,kind)
  if(!skip.includes('b'))quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],tone,kind)
 }
 // 正面を向く印刷面。lean は上端を奥へ倒す量。
 function card(x,y,d,w,h,cell,kind=2,lean=0,tone=0xffffff){
  quad([x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d+lean],[x-w/2,y+h,d+lean],tone,kind,cell)
 }
 function tube(p,q,r,tone,kind=1,n=mobile?5:8,cap=true,r2=r){
  const a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],l=Math.hypot(a,b,c);if(l<1e-6)return
  const t=[a/l,b/l,c/l],m=Math.abs(t[1])<.9?[0,1,0]:[1,0,0]
  const s=[t[1]*m[2]-t[2]*m[1],t[2]*m[0]-t[0]*m[2],t[0]*m[1]-t[1]*m[0]],e=Math.hypot(...s);s.forEach((v,i)=>s[i]=v/e)
  const v=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]],g=see(kind),o=g.p.length/3
  for(let i=0;i<=n;i++){
   const w=tau*i/n,x=Math.cos(w),y=Math.sin(w)
   vertex(g,p.map((z,j)=>z+r*(x*s[j]+y*v[j])),tone,kind);vertex(g,q.map((z,j)=>z+r2*(x*s[j]+y*v[j])),tone,kind)
   if(i<n)g.i.push(o+2*i,o+2*i+2,o+2*i+1,o+2*i+1,o+2*i+2,o+2*i+3)
  }
  if(cap)for(let i=1;i<n-1;i++)g.i.push(o+1,o+2*i+1,o+2*i+3)
 }
 const post=(x,d,b,h,r,tone,kind=1,r2=r,n)=>tube([x,b,d],[x,h,d],r,tone,kind,n,true,r2)
 function ball(x,y,d,r,tone,kind=0,ry=r,n=mobile?6:9){
  const m=Math.ceil(n/2)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const at=(a,b)=>{const p=Math.PI*a/m-Math.PI/2,t=tau*b/n;return [x+r*Math.cos(p)*Math.cos(t),y+ry*Math.sin(p),d+r*Math.cos(p)*Math.sin(t)]}
   quad(at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i),tone,kind)
  }
 }
 const shadow=(x,d,a,b)=>quad([x-a,.034,d-b],[x+a,.034,d-b],[x+a,.034,d+b],[x-a,.034,d+b],0,9,[0,0,1,1])
 const pane=(l,r,b,h,d,tone=0xffffff)=>quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,10)
 const film=(l,r,b,h,d,cell,tone=0xffffff)=>quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,11,cell)

 // ---- 商品 ----
 const round=mobile?5:8
 function bottle(x,y,d,h,r,cap,liquid,label){
  const cell=page.cells[label],n=round
  tube([x,y,d],[x,y+.6*h,d],r,liquid,8,n,false)
  tube([x,y+.6*h,d],[x,y+.87*h,d],r,liquid,8,n,false,r*.42)
  tube([x,y+.87*h,d],[x,y+h,d],r*.45,cap,8,Math.min(6,n),true)
  // 札は正面の半周だけ。背面は客から見えない。
  if(cell){
   const [l,t,q,b]=cell,m=mobile?3:5
   for(let i=0;i<m;i++){
    const at=(j,z)=>{const a=Math.PI*(j/m);return [x-1.03*r*Math.cos(a),y+z*h,d-1.03*r*Math.sin(a)]}
    quad(at(i,.17),at(i+1,.17),at(i+1,.52),at(i,.52),0xffffff,7,[l+(q-l)*i/m,t,l+(q-l)*(i+1)/m,b])
   }
  }
 }
 const stub=(x,y,d,h,r,cap,liquid)=>{box(x-r*.9,x+r*.9,y,y+.75*h,d-r*.9,d+r*.9,liquid,8,'kb');box(x-r*.42,x+r*.42,y+.75*h,y+h,d-r*.4,d+r*.4,cap,8,'kb')}
 function pack(x,y,d,w,h,t,cell,side=0xe6e2da){
  card(x,y,d,w,h,cell,7)
  quad([x-w/2,y,d+t],[x-w/2,y,d],[x-w/2,y+h,d],[x-w/2,y+h,d+t],side,8)
  quad([x+w/2,y,d],[x+w/2,y,d+t],[x+w/2,y+h,d+t],[x+w/2,y+h,d],side,8)
  quad([x-w/2,y+h,d],[x+w/2,y+h,d],[x+w/2,y+h,d+t],[x-w/2,y+h,d+t],side,8)
 }
 // 袋物。中央を膨らませ、上下の溶着部は薄く残す。
 function pouch(x,y,d,w,h,cell,side=0xd8d4cb,t=.035){
  const [l,a,r,b]=page.cells[cell],m=(l+r)/2,n=(a+b)/2,c=[x,y+h*.48,d-t]
  const p=[[x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d+.012],[x-w/2,y+h,d+.012]],u=[[l,b],[r,b],[r,a],[l,a]]
  for(let i=0;i<4;i++)tri(p[i],p[(i+1)%4],c,0xffffff,7,[u[i],u[(i+1)%4],[m,n]])
  quad([x+w/2,y,d],[x-w/2,y,d],[x-w/2,y+h,d+.012],[x+w/2,y+h,d+.012],side,8)
 }
 function riceBall(x,y,d,s,cell){
  const [l,a,r,b]=page.cells[cell],top=[x,y+s*1.02,d+s*.34]
  const p=[[x-s*.52,y,d],[x+s*.52,y,d],[x+s*.42,y,d+s*.66],[x-s*.42,y,d+s*.66]]
  tri(p[0],p[1],top,0xffffff,7,[[l,b],[r,b],[(l+r)/2,a]])
  tri(p[1],p[2],top,0x26392f,8);tri(p[3],p[0],top,0x26392f,8)
 }
 function cup(x,y,d,r,h,tone,lid,kind=8){
  tube([x,y,d],[x,y+h,d],r*.8,tone,kind,round,false,r)
  tube([x,y+h,d],[x,y+h*1.08,d],r*1.06,lid,8,round,true,r*.98)
 }
 // 棚板の端から端まで、前後2列を並べる。携帯は前列だけで間隔を広げる。
 function run(l,r,pitch,draw,back=true){
  const n=Math.max(1,Math.floor((r-l)/(pitch*(mobile?1.32:1)))),s=(r-l)/n
  for(let i=0;i<n;i++)draw(l+s*(i+.5),i,0)
  if(back&&!mobile)for(let i=0;i<n;i++)draw(l+s*(i+.5),i,1)
 }

 // ---- 什器 ----
 // 白い内装の開放冷蔵ケース。w は幅、goods(段,左,右,y,d) が商品を置く。
 function openCase(w,{h=2.02,deep=.74,levels=5,base=.36,goods,body=0x24262a,inner=0xf0f1ee,rail=0xe9eaea,lit=true,bays=Math.round(w/1.2)}={}){
  box(0,w,.03,base-.04,.02,deep,body,0,'kb')
  for(let i=0;i<Math.round(w/.05);i+=1)if(!mobile)box(i*.05+.012,i*.05+.038,.09,.2,.012,.02,0x101214,0,'kbt')
  box(-.02,w+.02,base-.04,base+.05,-.01,.05,rail,1,'kb')
  quad([0,base,.05],[w,base,.05],[w,base,deep-.04],[0,base,deep-.04],inner)
  quad([0,base,deep-.04],[w,base,deep-.04],[w,h-.12,deep-.04],[0,h-.12,deep-.04],inner,12)
  for(const x of [0,w])box(x-.022,x+.022,.03,h,.02,deep,body)
  box(0,w,h-.14,h,.0,deep,0xf2f2ef,0,'k')
  for(let i=1;i<bays;i++)box(w*i/bays-.012,w*i/bays+.012,base,h-.14,.17,deep-.04,0xd2d4d3,1,'kbt')
  if(lit)box(.03,w-.03,h-.17,h-.142,.06,.1,0xffffff,4,'kt')
  for(let i=0;i<levels;i++){
   const y=base+.02+(h-.2-base)*i/levels,front=i?.2-.028*(levels-i)*.2:.08
   if(i){
    box(.02,w-.02,y-.02,y,front,deep-.05,0xe7e9e7,0,'k')
    box(.02,w-.02,y-.026,y+.022,front-.012,front,rail,0,'k')
    if(lit)quad([.03,y-.022,front+.02],[w-.03,y-.022,front+.02],[w-.03,y-.022,front+.05],[.03,y-.022,front+.05],0xfffffa,4)
    if(!mobile)for(let k=0;.2+k*.3<w;k++)box(.12+k*.3,.18+k*.3,y-.021,y+.016,front-.016,front-.013,0xfcfcf6,0,'kltbr')
   }
   for(let k=0;k<bays;k++)goods?.(i,w*k/bays+.035,w*(k+1)/bays-.035,y,front+.05,k)
  }
 }
 // 扉付きの壁面冷蔵庫。濃いアルミ枠の内側に縦の照明管、奥に飲料棚。
 function cooler(w,n,{h=2.06,base=.2,levels=5,goods,sheet,frame=0x3c3a37,deep=.62}={}){
  box(0,w,.03,base,.0,.1,0x1f2022,0,'kb')
  box(0,w,h,h+.1,-.01,.1,frame,1,'k')
  quad([0,base,deep],[w,base,deep],[w,h,deep],[0,h,deep],0xe9efef,12)
  quad([0,base,.08],[w,base,.08],[w,base,deep],[0,base,deep],0xdfe4e2,12)
  const s=w/n
  for(let i=0;i<=n;i++)box(i*s-.032,i*s+.032,base,h,-.005,.07,frame,1,'bt')
  for(let i=0;i<n;i++){
   const l=i*s+.03,r=(i+1)*s-.03
   for(const [a,b] of [[l,l+.035],[r-.035,r]])box(a,b,base+.03,h-.03,-.02,.012,frame,1,'k')
   for(const [a,b] of [[base+.01,base+.06],[h-.055,h]])box(l,r,a,b,-.02,.012,frame,1,'k')
   box(r-.075,r-.05,.86,1.3,-.062,-.04,0xc9cac8,1)
   for(const x of [l+.055,r-.055])box(x-.01,x+.01,base+.1,h-.08,.045,.06,0xffffff,4,'k')
   for(let j=0;j<levels;j++){
    const y=base+.03+(h-base-.06)*j/levels
    if(j)box(l,r,y-.016,y,.12,deep-.02,0xeceeed,12,'k')
    goods?.(j,l+.06,r-.06,y,.17,i)
   }
   pane(l+.035,r-.035,base+.06,h-.055,-.004,0xd8e6e2)
  }
  if(sheet)film(.04,w-.04,base+.06,h-.055,-.009,sheet)
 }
 // 両面の黒い陳列棚。x方向に幅w、dの手前と奥の両面を使う。
 function gondola(w,deep,{h=1.42,levels=5,tone=0x1e1f21,rail=0x2b2d30,front,back,base=.12}={}){
  box(0,w,.03,base,.03,deep-.03,0x141517,0,'b')
  box(0,w,base,h,deep/2-.012,deep/2+.012,tone,0,'b')
  for(const x of [0,w])box(x-.012,x+.012,base,h,.12,deep-.12,tone)
  const side=(draw)=>{
   for(let i=0;i<levels;i++){
    const y=base+.02+(h-base-.06)*i/levels,near=i?.05+.012*i:.0
    box(0,w,y-.022,y,near,deep/2-.012,tone,0,'k')
    box(0,w,y-.028,y+.02,near-.01,near,rail,0,'k')
    if(!mobile)for(let k=0;.16+k*.34<w;k++)quad([.1+k*.34,y-.02,near-.013],[.16+k*.34,y-.02,near-.013],[.16+k*.34,y+.016,near-.013],[.1+k*.34,y+.016,near-.013],0xf0f0e8,0)
    const bays=Math.max(1,Math.round(w/.9))
    for(let k=0;k<bays;k++)draw?.(i,w*k/bays+.03,w*(k+1)/bays-.03,y,near+.03,k)
   }
  }
  side(front)
  if(back)within(w,deep,Math.PI,()=>side(back))
 }
 // 腰高の冷凍平台。上面は開放、縁はアルミとガラス。
 function freezer(w,deep,{h=.86,body=0x1c1d20,goods,glass=.16,tone=body,lip=0xbfc2c3}={}){
  box(0,w,.03,.12,.05,deep-.05,0x101113,0,'b')
  box(0,w,.12,h-.09,0,deep,tone,tone===body?0:13,'tb')
  for(const [l,r,f,k] of [[-.02,w+.02,-.02,.05],[-.02,w+.02,deep-.05,deep+.02],[-.02,.05,.05,deep-.05],[w-.05,w+.02,.05,deep-.05]])box(l,r,h-.1,h,f,k,lip,1)
  const y=h-.3
  quad([.05,y,.05],[w-.05,y,.05],[w-.05,y,deep-.05],[.05,y,deep-.05],0xe9f0f2,12)
  for(const [a,b] of [[[.05,.05],[w-.05,.05]],[[w-.05,deep-.05],[.05,deep-.05]],[[.05,deep-.05],[.05,.05]],[[w-.05,.05],[w-.05,deep-.05]]])
   quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],h-.09,b[1]],[a[0],h-.09,a[1]],0xf4f7f7,12)
  const n=Math.max(2,Math.round(w/.42))
  for(let i=1;i<n;i++)box(.05+(w-.1)*i/n-.004,.05+(w-.1)*i/n+.004,y,h-.12,.05,deep-.05,0xf6f7f7,1,'b')
  for(let i=0;i<n;i++)goods?.(i,.05+(w-.1)*i/n+.02,.05+(w-.1)*(i+1)/n-.02,y,.07,deep-.07)
  if(glass){
   for(const d of [0,deep])pane(0,w,h,h+glass,d,0xe4f2ee)
   for(const x of [0,w])quad([x,h,0],[x,h,deep],[x,h+glass,deep],[x,h+glass,0],0xe4f2ee,10)
   for(const d of [0,deep])box(0,w,h+glass-.006,h+glass+.006,d-.006,d+.006,0xd5dad9,1)
  }
 }
 // 平台の中の寝かせた商品
 function flat(l,r,f,k,y,cell,tone=0xffffff,rows=5){
  const n=mobile?Math.ceil(rows*.7):rows,s=(k-f)/n
  for(let i=0;i<n;i++){
   const lift=.025+.02*random(),a=f+s*(i+.06),b=f+s*(i+.94)
   quad([l,y+lift,a],[r,y+lift,a],[r,y+lift+.055,b],[l,y+lift+.055,b],tone,7,cell)
   quad([l,y,a],[r,y,a],[r,y+lift,a],[l,y+lift,a],0xb9b2a8,8)
  }
 }
 function belt(points,{tone=0x17181a,strap=0x17181a,h=.93,base=.17,kind=0,y=.03}={}){
  for(const [x,d] of points){
   post(x,d,y,y+.02,base,tone,kind,base*.96,mobile?8:14)
   post(x,d,y+.02,y+h,.029,tone,kind)
   post(x,d,y+h-.075,y+h+.012,.036,0x15161a,0)
   shadow(x,d,.3,.3)
  }
 }
 function strap(a,b,tone,y=.93){
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],drop=.018
  for(const [p,q,s,t] of [[a,m,0,drop],[m,b,drop,0]])quad([p[0],y-.05-s,p[1]],[q[0],y-.05-t,q[1]],[q[0],y-t,q[1]],[p[0],y-s,p[1]],tone)
 }
 // 自動両引き戸。葉は開き量ぶん左右のFIXの内側へ重なる。
 function autoDoor(c,w,head,index,{tone=0xa9a9a5,jamb=.05,b=.035,sensor=true}={}){
  const l=c-w/2,r=c+w/2
  for(const x of [l,r])box(x-jamb/2,x+jamb/2,b,head,-.05,.12,tone,1,'b')
  box(l-jamb/2,r+jamb/2,head-.02,head+.1,-.07,.13,tone,1)
  if(sensor)box(c-.13,c+.13,head+.015,head+.075,-.1,-.07,0x25272a,8,'k')
  box(l,r,.0,.034,-.05,.13,0x8e8f8d,1,'b')
  for(const s of [-1,1])moving(index,s,()=>{
   const a=s<0?l+jamb/2:c+.002,e=s<0?c-.002:r-jamb/2
   for(const [p,q] of [[a,a+.055],[e-.055,e]])box(p,q,b+.01,head-.02,.055,.1,tone,1,'b')
   box(a,e,b+.01,b+.11,.055,.1,tone,1,'b');box(a,e,head-.09,head-.02,.055,.1,tone,1)
   pane(a+.055,e-.055,b+.11,head-.09,.078)
   store.leaf?.(api,index,s,a+.055,e-.055,.074)
  })
 }
 // 方立・無目・ガラス。xs は方立の芯、heads は横桟の芯。
 function sash(xs,b,top,heads,{tone=0xa9a9a5,w=.056,deep=[-.045,.075],skip=()=>false,glass=true}={}){
  for(const x of xs)box(x-w/2,x+w/2,b,top,...deep,tone,1,'bt')
  const l=xs[0]-w/2,r=xs.at(-1)+w/2
  box(l,r,b,b+.07,deep[0]-.006,deep[1],tone,1);box(l,r,top-.055,top,deep[0]-.006,deep[1],tone,1)
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1]+w/2,e=xs[i]-w/2,rows=[b+.07,...heads,top-.055]
   for(let j=0;j<rows.length-1;j++){
    const y=rows[j]+(j?.03:0),h=rows[j+1]-(j===rows.length-2?0:.03)
    if(j&&!skip(i-1,j-.5))box(a,e,rows[j]-.03,rows[j]+.03,...deep,tone,1,'lr')
    if(glass&&!skip(i-1,j))pane(a,e,y,h,.012)
   }
  }
 }
 // 木ルーバーの天井。右奥へ少しずつ長さをずらし、数本おきに線状照明を抱かせる。
 function louvres({x0,x1,d0,d1,y=2.98,pitch=.34,inside:keep=()=>true,tone=0xc9ab82}){
  let row=0
  for(let d=d0;d<d1;d+=pitch,row++){
   let x=x0+((row*1.37)%2.1)-2.1,k=0
   while(x<x1){
    const l=Math.max(x0,x),r=Math.min(x1,x+2.7+((row*5+k*3)%4)*.36)
    if(r-l>.25&&keep((l+r)/2,d)&&keep(l,d)&&keep(r,d)){
     const drop=((row*3+k*5)%4)*.055
     box(l+.03,r-.03,y-.16-drop,y-drop,d-.022,d+.022,tone,6)
     if((row+k*2)%3===0)box(l+.22,r-.22,y-.172-drop,y-.158-drop,d-.03,d+.03,0xffe0b0,4,'t')
    }
    x=r+.02;k++
    if(r>=x1)break
   }
  }
 }

 const api={T,mobile,world,page,quad,tri,box,card,tube,post,ball,shadow,pane,film,within,moving,random,bottle,stub,pack,pouch,riceBall,cup,run,openCase,cooler,gondola,freezer,flat,belt,strap,autoDoor,sash,louvres,site}
 store.print(page.cell,{mobile,id:site.id})
 store.build(api)
 const texture=page.finish()

 // ---- 描画 ----
 const uniforms={...light.uniforms,storePage:{value:texture},storeSite:{value:new T.Vector4(...site.at)},storeEdge:{value:new T.Vector4(...(site.edge||[-1e3,1e3,1e3,1e3]))},lamp:{value:new T.Vector3(...store.lamp(site.id))},doorGap:{value:new T.Vector4()}}
 const head=`
varying float layer;
uniform sampler2D storePage;
uniform float captureFloor;
uniform vec4 storeSite,storeEdge;
uniform vec3 lamp;
float grainS(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float grainV(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grainS(i),grainS(i+vec2(1.,0.)),f.x),mix(grainS(i+vec2(0.,1.)),grainS(i+1.),f.x),f.y);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
 float face=abs(dot(eye,n)),rim=pow(clamp(1.-face,0.,1.),4.);
 vec2 e=P.xz-storeSite.xy,q=vec2(dot(e,storeSite.zw),dot(e,vec2(storeSite.w,-storeSite.z)));
 int k=int(layer+.5);
 float on=max(night,smoothstep(.13,.82,after)),indoor=step(.02,q.y)*step(storeEdge.x,q.x)*step(q.x,storeEdge.y)*step(P.y,storeEdge.z);
 float glassWay=storeEdge.y<1e2?min(q.y,max(0.,storeEdge.y-q.x)+3.*step(storeEdge.w,q.y)+4.*step(q.x,3.9)):q.y;
 vec3 R=reflect(-eye,n);
 // 店内は常時点灯。ガラスから届く昼光は奥へ行くほど減る。
 vec3 room=lamp*(.80+.22*n.y+.06*abs(dot(n.xz,vec2(.8,.6))));
 room+=vec3(.30,.335,.37)*(1.-on)*exp(-.5*glassWay)*(.72+.28*max(0.,dot(n.xz,vec2(-storeSite.w,storeSite.z))));
 // 庇の下は空の一部だけが見える。夜は店内の光が舗装へこぼれる。
 vec3 outer=mix(vec3(.37,.40,.445)*(.74+.26*n.y),vec3(.026,.031,.047),on);
 if(indoor<.5&&on<.98)outer+=lightAt(P,n)*max(dot(n,sun),0.)*mix(vec3(.88,.83,.74),vec3(.62,.36,.2),dusk)*(1.-on);
 outer+=lamp*on*.46*exp(-.5*(storeEdge.y<1e2?min(abs(q.y)+3.*max(0.,-.2-q.x),abs(q.x-storeEdge.y)+3.*step(storeEdge.w,q.y)):abs(q.y))-.55*max(0.,P.y-3.))*(.72+.28*n.y);
 vec3 E=mix(outer,room,indoor);
`
 const solidMain=head+`
 vec3 base=col;
 if(k==2||k==5||k==7||k==14)base=texture2D(storePage,U).rgb*col;
 float across=abs(n.y)>.5?0.:1.;
 float along=abs(n.x*storeSite.z+n.z*storeSite.w)>.7?q.y:q.x;
 if(k==3){
  // 木目床。板は店先と平行。継ぎ目と木目は遠くで平均色へ戻す。
  float row=floor(q.y/.148),shift=grainS(vec2(row,3.))*1.6,board=floor((q.x+shift)/1.21);
  float t=grainS(vec2(board,row)),far=exp(-.09*length(cameraPosition-P));
  vec2 cell=vec2(fract((q.x+shift)/1.21)*1.21,fract(q.y/.148)*.148);
  float seam=step(cell.y,.0022)+step(cell.x,.0022);
  float vein=sin(q.y*160.+7.*sin(q.x*2.1+t*31.)+t*40.)*.5+.5;
  base*=.86+.2*t+(.09*vein-.045)*far;base*=1.-.42*min(1.,seam)*far;
 }
 if(k==6)base*=.93+.1*sin(along*3.+P.y*170.+q.y*9.);
 if(k==13){
  float w=along/.092,t=grainS(vec2(floor(w),5.));
  float wide=clamp(fwidth(w),.045,1.);base*=(.92+.13*t)*(1.-.34*.045/wide*step(fract(w),wide));base*=.975+.05*grainV(vec2(along*70.,P.y*1.6+t*9.));
 }
 if(k==19||k==20){
  // 19=幅10cmの羽目板（上部の見切り）、20=幅18cmの板と節（下の大きな木壁）
  float wide=k==19?.1:.18,w=along/wide,far=exp(-.045*length(cameraPosition-P)),id=floor(w),t=grainS(vec2(id,k==19?floor(P.y/1.9):3.));
  base*=k==19?.84+.3*t:.93+.13*t;
  float vein=sin(P.y*5.+t*40.+3.*sin(fract(w)*6.3+t*9.))*sin(fract(w)*31.+t*17.+.6*sin(P.y*2.3+t*5.));
  base*=1.+.055*vein*far;base*=1.-(k==19?.5:.26)*step(fract(w),k==19?.07:.028)*far;
  if(k==20){vec2 kn=vec2(fract(w)-.5,fract(P.y*1.35+t*7.)-.5);float z=grainS(vec2(id,floor(P.y*1.35+t*7.)));
   if(z>.62){kn-=vec2(z-.8,z-.78)*1.1;base*=1.-.42*far*smoothstep(.055,.018,length(kn*vec2(wide,.74)*2.2));}}
 }
 if(k==21){
  // 亜鉛めっき・銀色の断熱材。細かなしわと斑だけを明暗で出す
  base*=.9+.1*grainV(vec2(along,P.y)*46.)+.1*grainV(vec2(along+P.y,P.y-q.y)*11.);
 }
 if(k==23){
  // 継ぎ目のない一枚板。木目は長い方へ流す
  float s=abs(n.y)>.5?q.x+q.y:P.y,t=grainS(vec2(floor(q.y*8.),floor(q.x*3.)));
  base*=.94+.04*t+.06*grainV(vec2(s*95.,along*1.7+t*9.));
 }
 if(k==22&&abs(n.y)<.5){
  // 横張りの突板
  float w=P.y/.125,t=grainS(vec2(floor(w),floor(along/1.7+floor(w)*.37)));
  base*=(.9+.17*t)*(1.-.4*step(fract(w),.03));base*=.975+.045*sin(along*13.+t*50.+3.*sin(along*2.1+t*9.)+P.y*90.);
 }
 // 庇のない外壁は空全体から光を受ける
 if(k==19||k==20)E+=vec3(.27,.285,.30)*(1.-on)+vec3(.05,.044,.037)*on;
 if(k==15)base*=.93+.1*grainS(floor(q*90.))+.05*grainS(floor(q*7.));
 // 室内の色は写真の画面色から採っている。画面全体の色調処理が入力をほぼそのまま出すため、二乗せずに渡す。
 vec3 lit=mix(base*base,pow(max(base,0.),vec3(1.12)),indoor)*E;
 if(k==12)lit=base*base*mix(vec3(.93,.98,1.),vec3(1.02,1.04,1.05),on)*(.86+.12*n.y);
 if(k==17){
  // 縦波の金属板。凹凸は形状ではなく法線だけで陰影を付ける。
  float wave=cos(along*82.);lit*=.86+.26*wave;lit+=lamp*.05*pow(max(0.,wave),6.);
 }
 if(k==1||k==21){
  lit*=.74+.3*face;lit+=E*(.03+.32*rim);
  lit+=E*.16*pow(max(0.,dot(R,normalize(vec3(.12,1.,.1)))),22.);
 }
 if(k==8||k==7){
  lit+=E*(.05*rim+.2*pow(max(0.,dot(R,normalize(vec3(.1,1.,-.08)))),34.));
 }
 if(k==4)lit=base*base*mix(1.25,1.9,on);
 if(k==5)lit=base*base*mix(1.,1.32,on)+E*.02;
 if(k==14){
  // 点発光の看板。画素が見分けられる距離だけ粒を出し、離れれば面の平均輝度と一致させる。
  vec2 led=vec2(along,P.y)*160.;float px=max(fwidth(led.x),fwidth(led.y)),visible=1.-smoothstep(.22,.62,px);
  vec2 g=fract(led)-.5;float bead=exp(-dot(g,g)*15.)*4.8;
  lit=base*base*mix(1.12,1.5,on)*mix(1.,bead,visible);
 }
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),1.);
}`
 const clearMain=head+`
 vec3 lit;float alpha;
 if(k==9){
  alpha=.4*(1.-smoothstep(.06,1.,length((U-.5)*2.)));lit=vec3(.008);
 }else if(k==11){
  vec4 art=texture2D(storePage,U);alpha=art.a*.97;if(alpha<.02)discard;
  lit=art.rgb*art.rgb*col*mix(max(outer,room*.72),room*1.05,on);
 }else if(k==18){
  // 発光看板が庇の裏へ映る淡い光。昼は見えない。
  float r=length((U-.5)*2.);alpha=on*.62*exp(-3.1*r*r)*(1.-smoothstep(.75,1.,r));if(alpha<.004)discard;
  lit=col*col*1.15;
 }else if(k==16){
  alpha=.34+.3*rim;lit=col*col*E*1.15;
 }else{
  // 透明な板。空・店先の広場の映り込みと、斜めから見た反射だけを足す。
  vec2 ce=cameraPosition.xz-storeSite.xy,cq=vec2(dot(ce,storeSite.zw),dot(ce,vec2(storeSite.w,-storeSite.z)));
  bool shopSide=storeEdge.y<1e2?cq.y>0.&&cq.x>storeEdge.x&&cq.x<storeEdge.y:dot(cameraPosition.xz-P.xz,vec2(storeSite.w,-storeSite.z))>0.;
  vec3 scene;
  if(indoor>.5||shopSide)scene=lamp*.34;
  else if(R.y>.0)scene=mix(atmosphere(normalize(vec3(R.x,max(.02,R.y),R.z)))*.92,vec3(.17,.18,.19)*(1.-on)+.01,smoothstep(.42,.12,R.y)*.55);
  else scene=mix(vec3(.30,.31,.33),vec3(.014,.017,.028),on);
  float f=.045+.955*pow(clamp(1.-face,0.,1.),5.);
  alpha=clamp(f*(shopSide?.55:1.05)+.018,0.,.94);
  lit=scene*mix(vec3(1.),col*col,.35);
 }
 gl_FragColor=vec4(clamp(haze(lit,P),0.,16.),alpha);
}`
 const anchor=['U=uv;','vec4 world=vec4(position,1.);']
 if(anchor.some(a=>!vert.includes(a)))throw new Error('頂点シェーダーの差し込み位置がありません')
 const vertexShader='attribute vec4 finish;\nuniform vec4 doorGap,storeSite;\nvarying float layer;\n'+vert.replace(anchor[0],'U=uv;layer=finish.x;')
  .replace(anchor[1],'vec4 world=vec4(position+(finish.y<2.5?vec3(storeSite.z,0.,storeSite.w):vec3(storeSite.w,0.,-storeSite.z))*(finish.z-1.)*(finish.y<.5?0.:finish.y<1.5?doorGap.x:finish.y<2.5?doorGap.y:doorGap.z),1.);')
 function mesh(b,glass){
  const g=new T.BufferGeometry(),n=b.p.length/3
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b.c),3,true))
  g.setAttribute('finish',new T.BufferAttribute(new Uint8Array(b.k),4))
  g.setAttribute('uv',new T.BufferAttribute(Uint16Array.from(b.u,v=>Math.round(v*65535)),2,true))
  g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(b.i):new Uint16Array(b.i),1))
  g.computeBoundingSphere()
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:varying+air+shade+(glass?clearMain:solidMain),vertexColors:true,side:T.DoubleSide,transparent:glass,depthWrite:!glass})
  if(glass)material.forceSinglePass=true
  else material.addEventListener('dispose',()=>{texture.dispose();if(texture.image)texture.image.width=texture.image.height=1})
  const m=new T.Mesh(g,material)
  m.name=(glass?'コンビニ ガラスと接地影 ':'コンビニ 店先と店内 ')+site.id
  m.userData={group:Number(site.key)}
  if(glass)m.renderOrder=2
  inkMesh(m,material,texture,{keep:i=>glass?b.k[i*4]===11:[2,5,7,14].includes(b.k[i*4])})
  return m
 }
 const parts=[mesh(solid,false),mesh(clear,true)],gap=site.doors.map(()=>0)
 // 自動扉は人が近づくと開く。葉の移動量だけを渡し、形状は作り直さない。
 function update([x,d],dt){
  site.doors.forEach(([c,w,side],i)=>{
   const near=side?Math.abs(d-c)<w*.5+1.1&&Math.abs(x-side)<2.7:Math.abs(x-c)<w*.5+1.1&&d> -2.7&&d<2.6,target=near?w*.5-.09:0
   const max=dt*1.15
   gap[i]+=Math.max(-max,Math.min(max,target-gap[i]))
  })
  uniforms.doorGap.value.set(gap[0],gap[1]||0,gap[2]||0,0)
 }
 return {parts,update,stats:{page:page.used(),solid:solid.i.length/3,clear:clear.i.length/3,cells:page.cells}}
}

// ---- 各店で使う備品 ----
export function shelfGoods(k,drinks,{rices=['rice1','rice2'],breads=['bread1','bread2','bread3'],pot='pots',box='carton',tin='can'}={}){
 const {bottle,stub,pack,pouch,riceBall,cup,run,quad,card,random}=k,pick=a=>a[Math.floor(random()*a.length)]
 const line=(name)=>(l,r,y,d)=>{const [cap,liquid,label,h]=drinks[name];run(l,r,.079,(x,i,b)=>b?stub(x,y,d+.09,h,.033,cap,liquid):bottle(x,y,d+.035,h,.033,cap,liquid,label))}
 const rice=(l,r,y,d)=>run(l,r,.115,(x,i,b)=>riceBall(x+.006*(random()-.5),y,d+b*.1,.1,rices[i%5===3?1:0]))
 const bread=(l,r,y,d)=>run(l,r,.16,(x,i,b)=>b||pouch(x,y,d+.02,.145,.115,breads[i%breads.length]))
 const pots=(tone,lid)=>(l,r,y,d)=>run(l,r,.1,(x,i,b)=>{cup(x,y,d+.05+b*.1,.043,.07,tone,lid);if(!b)card(x,y+.012,d+.003,.07,.045,pot,7)})
 const trays=(l,r,y,d)=>run(l,r,.21,(x,i,b)=>{if(b)return;for(let j=0;j<2;j++){const a=y+j*.05;quad([x-.095,a,d],[x+.095,a,d],[x+.095,a+.045,d+.012],[x-.095,a+.045,d+.012],0x26231f,8);quad([x-.095,a+.045,d+.012],[x+.095,a+.045,d+.012],[x+.095,a+.045,d+.16],[x-.095,a+.045,d+.16],[0xb98245,0xd8c9a8,0x8f5a34][(i+j)%3],8);card(x,a+.004,d-.002,.08,.032,pot,7)}})
 const cartons=(l,r,y,d)=>run(l,r,.078,(x,i,b)=>b||pack(x,y,d,.066,.12,.07,box))
 const sacks=(...set)=>(l,r,y,d)=>{const c=pick(set);run(l,r,.128,(x,i,b)=>{if(b)return;pouch(x,y,d+.03,.118,.158,(i&3)===3?pick(set):c)})}
 const cans=(l,r,y,d)=>run(l,r,.083,(x,i,b)=>{for(let j=0;j<(b?1:2);j++){cup(x,y+j*.078,d+.045+b*.09,.036,.07,b?0x3c8a45:0xc7922c,0xd9d6cb);if(!b)card(x,y+j*.078+.01,d+.004,.06,.05,tin,7)}})
 const boxes=(...set)=>(l,r,y,d)=>run(l,r,.092,(x,i,b)=>b||pack(x,y,d,.08,.15,.08,set[i%set.length],0xe9e4d8))
 return {line,rice,bread,pots,trays,cartons,sacks,cans,boxes}
}
export function shell(k,outline,h,open={},{wall=0x8c9c9c,wallKind=0,floor=0xc49a68,floorKind=3,ceiling=0x3b3c3b,skirt=0x2c2f2d}={}){
 const {quad}=k
 // 店内の床・壁・天井。外形の順に、手前の一辺（店先のガラス）を除いて立てる。
 const tris=k.T.ShapeUtils.triangulateShape(outline.map(([a,b])=>new k.T.Vector2(a,b)),[])
 for(const t of tris){const p=t.map(i=>outline[i]);k.tri(...p.map(([x,d])=>[x,.03,d]),floor,floorKind);k.tri(...p.map(([x,d])=>[x,h,d]),ceiling)}
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length];if(a[1]<.2&&b[1]<.2)continue;const low=open[i]||.03;quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],wall,wallKind);if(open[i])continue
  const n=[b[1]-a[1],a[0]-b[0]],l=Math.hypot(...n);quad([a[0],.03,a[1]].map((v,j)=>j===1?v:v+(j?n[1]:n[0])/l*-.012),[b[0],.03,b[1]].map((v,j)=>j===1?v:v+(j?n[1]:n[0])/l*-.012),[b[0]-n[0]/l*.012,.13,b[1]-n[1]/l*.012],[a[0]-n[0]/l*.012,.13,a[1]-n[1]/l*.012],skirt)}
}
export function register(k,x,d,rot=0,front='coffeeSign'){
 k.within(x,d,rot,()=>{
  const {box,quad,card,post}=k
  box(-.19,.19,.9,.96,.05,.42,0xe9e9e4,8,'b');post(0,.24,.96,1.12,.02,0xb5b7b6)
  quad([-.17,1.1,.2],[.17,1.1,.2],[.17,1.34,.27],[-.17,1.34,.27],0xe7e8e4,8);quad([-.15,1.12,.194],[.15,1.12,.194],[.15,1.32,.262],[-.15,1.32,.262],0xb9d9ea,4)
  quad([.17,1.1,.3],[-.17,1.1,.3],[-.17,1.34,.31],[.17,1.34,.31],0x2a2c2f);box(.24,.36,.9,1.06,.08,.26,0xf0f0ea,8,'b');box(-.36,-.25,.9,.93,.06,.2,0x2a2c2f,0,'b')
  card(.3,.94,.078,.09,.07,front,2)
 })
}
export function matAt(k,c,w,f=.62,b=1.6,tone=0x6f6f7a){k.quad([c-w/2,.036,f],[c+w/2,.036,f],[c+w/2,.036,b],[c-w/2,.036,b],tone,15);for(const [l,r,a,e] of [[c-w/2-.03,c+w/2+.03,f-.03,f],[c-w/2-.03,c+w/2+.03,b,b+.03],[c-w/2-.03,c-w/2,f,b],[c+w/2,c+w/2+.03,f,b]])k.quad([l,.038,a],[r,.038,a],[r,.038,e],[l,.038,e],0x232428)}
export function umbrellas(k,x,d,rot,n=9){
 k.within(x,d,rot,()=>{
  const {tube,box}=k
  for(const y of [.35,.95])box(-.36,.36,y,y+.018,-.12,.12,0x1b1c1e);for(const a of [-.36,.36])tube([a,.03,0],[a,1.5,0],.012,0x1b1c1e,0,5)
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const u=-.31+.62*i/(n-1),dark=i>n*.55&&j===1,c=dark?0x26272a:0xf1f2ef,y=.38+.6*j,z=-.05+.05*(i%3)
   tube([u,y,z],[u+.012,y+.42,z],.012,c,8,5,false,.02);tube([u+.012,y+.42,z],[u+.012,y+.5,z-.02],.007,c,8,5);tube([u+.012,y+.5,z-.02],[u+.012,y+.52,z-.07],.008,c,8,5);tube([u+.012,y+.52,z-.07],[u+.012,y+.46,z-.09],.008,c,8,5)
  }
 })
}
export function basketStack(k,x,d,tone=0x5b6065){
 k.within(x,d,.1,()=>{for(let i=0;i<9;i++){const y=.2+i*.055;k.box(-.23-.002*i,.23+.002*i,y,y+.045,-.16,.16,i%2?tone:tone-0x080808,8,'b')}k.box(-.24,.24,.1,.13,-.17,.17,0xb5b7b8,1);for(const a of [-.2,.2])for(const b of [-.14,.14])k.ball(a,.065,b,.032,0x1c1d1f,0,.032,6);k.shadow(0,0,.32,.26)})
}
export function screen(k,x,y,d,w,h,rot,cell,kind=5){k.within(x,d,rot,()=>{k.box(-w/2-.02,w/2+.02,y-.02,y+h+.02,.012,.06,0x141517,8);k.card(0,y,.008,w,h,cell,kind)})}
