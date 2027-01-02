// 衣類・帽子・かばん・足場管の棚。輪郭と色は会期の写真から。読めない柄や値札は文字にせず、色だけに留める。
// 座標は呼び出し側の within の中の x・y・d（m）。
const wood=0xd9b483,steel=0xc3c8c8,red=0xa51a30,aqua=0x8fd0de,ply=0xe0bf8c
export {wood,steel,red,aqua,ply}
const kinds={
 // [半幅,肩からの下がり] の段と、袖の4点
 tee:{rows:[[.075,0],[.2,.035],[.245,.22],[.255,.7]],arm:[[.19,.03],[.37,.25],[.285,.32],[.235,.2]]},
 wide:{rows:[[.085,0],[.24,.04],[.29,.26],[.3,.74]],arm:[[.23,.035],[.42,.32],[.33,.39],[.28,.24]]},
 long:{rows:[[.075,0],[.2,.035],[.24,.22],[.25,.72]],arm:[[.19,.03],[.36,.6],[.285,.62],[.235,.2]]},
 coat:{rows:[[.09,0],[.21,.03],[.26,.24],[.28,.8]],arm:[[.2,.03],[.4,.56],[.31,.6],[.25,.22]]},
 dress:{rows:[[.1,.02],[.15,.06],[.19,.32],[.3,1.12]]},
 pants:{rows:[[.17,.06],[.2,.3],[.19,.98]]},
 skirt:{rows:[[.16,.06],[.3,.82]]}
}
export function goods(k){
 const {mobile,quad,tri,box,tube,ball,within,random,card,page}=k
 const shade=(c,f)=>{const g=v=>Math.max(0,Math.min(255,Math.round(v*f)));return g(c>>16)<<16|g(c>>8&255)<<8|g(c&255)}
 // 1着。full は正面を見せる立体、そうでなければ列の中の薄い1着。y は肩の高さ。
 function wear(name,y,tone,{t=.09,full=false,cell,cuff,kind=0,long=1}={}){
  const {rows,arm}=kinds[name],at=rows.map(([a,b])=>[a,y-b*long])
  for(let i=1;i<at.length;i++){
   const [a,p]=at[i-1],[b,q]=at[i],e=t*.22
   const pleated=full&&!mobile
   // ひだの左右端を脇の面でも共有し、斜めから見える隙間をなくす。
   const depth=(u,j,s)=>pleated?e+(t*.5-e)*(1-u*u)+t*.13*(j/(at.length-1))*Math.cos(u*9.5+s):t*.4
   for(const s of [-1,1]){
    if(pleated){
     // 幅を6つに割り、裾へ向かって浅いひだを深くする
     const f=(u,j)=>[u*at[j][0],at[j][1],s*depth(u,j,s)],c=6
     for(let n=0;n<c;n++){const l=n/c*2-1,o=(n+1)/c*2-1;quad(f(l,i),f(o,i),f(o,i-1),f(l,i-1),shade(tone,n%2?.97:1),kind)}
    }else quad([-b,q,s*t*.4],[b,q,s*t*.4],[a,p,s*t*.4],[-a,p,s*t*.4],s<0?tone:shade(tone,.94),kind)
    const edge=(j,z)=>[s*at[j][0],at[j][1],z*depth(s,j,z)]
    quad(edge(i,-1),edge(i,1),edge(i-1,1),edge(i-1,-1),shade(tone,.9),kind)
   }
  }
  if(arm)for(const s of [-1,1]){
   // 列の中では袖が真下へ落ち、肩幅の内側に収まる
   const v=arm.map(([a,b],i)=>[s*(full?a:Math.min(a,i===1?.3:i===2?.235:a)),y-b]),g=t*(full?.3:.26),f=[1,2].map(i=>v[i])
   for(const z of [-g,g])quad([...v[3],z],[...v[2],z],[...v[1],z],[...v[0],z],shade(tone,.97),kind)
   quad([...v[1],-g],[...v[1],g],[...v[0],g],[...v[0],-g],shade(tone,.93),kind)
   if(cuff!==undefined){const p=(i,j,r)=>v[i].map((z,n)=>z+(v[j][n]-z)*r),h=g*1.06,A=p(1,0,.3),B=p(2,3,.3)
    for(const z of [-h,h])quad([...f[1],z],[...f[0],z],[...A,z],[...B,z],cuff,kind);quad([...f[0],-h],[...f[0],h],[...A,h],[...A,-h],cuff,kind)}
  }
  // 胸や背中の柄。身頃の少し手前へ置く。
  if(cell){const [n,w,h,down,side=-1]=cell,z=side*(full&&!mobile?t*.62+.005:t*.4+.004);quad([-side*-w/2,y-down-h,z],[side*-w/2,y-down-h,z],[side*-w/2,y-down,z],[-side*-w/2,y-down,z],0xffffff,2,n)}
 }
 function hanger(y,tone=wood,w=.19){
  if(mobile){
   for(const s of [-1,1])quad([0,y+.022,0],[s*w,y-.038,0],[s*w,y-.016,0],[0,y+.05,0],tone)
   return
  }
  // 平らな頭と左右の肩。
  const a=w*.14,b=w*.21
  quad([-b,y+.015,0],[b,y+.015,0],[a,y+.05,0],[-a,y+.05,0],tone)
  for(const s of [-1,1]){
   quad([0,y+.015,0],[s*w,y-.038,0],[s*w,y-.016,0],[s*b,y+.015,0],tone)
  }
  // 竿を回り込む金具。列の横からも見えるよう帯を斜めにする。
  const hook=[[0,.05],[0,.089],[-.016,.105],[-.012,.123],[.01,.125],[.017,.106]]
  const edge=(i,s)=>[s*.0016,y+hook[i][1],hook[i][0]+s*.0016]
  for(let i=1;i<hook.length;i++)quad(edge(i-1,-1),edge(i-1,1),edge(i,1),edge(i,-1),0xb9bcbc,1)
 }
 // 掛け竿の一列。list=[[種類,色,...]] を端から順に、w の間へ均等に掛ける。
 function row(x0,x1,y,d,list,{t=.07,turn=Math.PI/2,every=mobile?2:1}={}){
  const n=Math.ceil(list.length/every)
  for(let i=0;i<n;i++){
   const [name,tone,opt]=list[i*every],x=x0+(x1-x0)*(i+.5)/n
   within(x,d,turn+.12*(random()-.5),()=>{hanger(y);wear(name,y-.02,shade(tone,.94+.12*random()),{t:t*every**.6,...opt})})
  }
 }
 // 着せ付けた人台。首の台と一本脚、低い三脚。
 function torso(y,name,tone,opt={}){
  const {neck=0xe9dfcc,foot=0x232428}=opt
  tube([0,y-.02,0],[0,y+.07,0],.052,neck,0,8,true,.045);tube([0,y+.07,0],[0,y+.115,0],.05,0x1b1c1e,8,8,true,.018)
  wear(name,y,tone,{t:.2,full:true,...opt})
  tube([0,.05,0],[0,y-.6,0],.012,foot,1,5)
  for(let i=0;i<3;i++){const a=i*2.094+.4;tube([0,.09,0],[.2*Math.cos(a),.036,.2*Math.sin(a)],.009,foot,1,4)}
 }
 // 帽子。up=1 は棚の上、0 は壁掛け（丸みを手前、つばを下へ）。
 function cap(x,y,d,tone,{up=1,r=.095,brim=.085,turn=0}={}){
  const c=Math.cos(turn),s=Math.sin(turn)
  const at=(a,b,z)=>{const p=a*c-b*s,q=a*s+b*c;return up?[x+p,y+z,d-q]:[x+p,y-q,d-z]}
  const n=mobile?6:9,m=mobile?2:3
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const g=(u,v)=>{const f=Math.PI/2*u/m,l=Math.PI*2*v/n;return at(r*Math.cos(f)*Math.cos(l),r*1.1*Math.cos(f)*Math.sin(l),r*1.05*Math.sin(f))}
   quad(g(j,i),g(j,i+1),g(j+1,i+1),g(j+1,i),i%3?tone:shade(tone,.94))
  }
  if(brim)for(let i=0;i<4;i++){const g=(v,o)=>{const l=Math.PI*(.12+.76*v/4);return at((r+o*.3)*Math.cos(l),(r*1.05+o)*Math.sin(l),.006-o*.18)};quad(g(i,0),g(i,brim),g(i+1,brim),g(i+1,0),shade(tone,.88))}
 }
 // 袋・かばん。中央を膨らませ、持ち手は細い帯。cell は手前の面へ。
 function bag(x,y,d,w,h,t,tone,{handle=.2,span=.42,cell,strap=tone,taper=.9,kind=0,soft=0}={}){
  // 縦横の膨らみを段で作る。口はほぼ平ら、下寄りがいちばん厚い。
  const n=mobile?2:4,m=mobile?2:4,at=(i,j,s)=>{const v=j/m,u=i/n*2-1,half=w/2*(1+(taper-1)*v);return [x+u*half,y+h*v,d+s*t/2*(.16+.84*(1-u*u)*Math.sin(Math.PI*(.16+.8*(1-v)*(1-.12*v))))]}
  const map=cell&&page.cells[cell],uv=(i,j)=>[map[0]+(map[2]-map[0])*i/n,map[3]+(map[1]-map[3])*j/m]
  for(const s of [-1,1])for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(v=>at(...v,s))
   if(map&&s<0){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(v=>uv(...v));tri(p[0],p[1],p[2],0xffffff,2,[q[0],q[1],q[2]]);tri(p[0],p[2],p[3],0xffffff,2,[q[0],q[2],q[3]])}
   else quad(...p,shade(tone,.94+.05*(j/m)),kind)
  }
  for(let j=0;j<m;j++)for(const i of [0,n])quad(at(i,j,-1),at(i,j,1),at(i,j+1,1),at(i,j+1,-1),shade(tone,.84),kind)
  for(let i=0;i<n;i++)quad(at(i,0,-1),at(i+1,0,-1),at(i+1,0,1),at(i,0,1),shade(tone,.78),kind)
  const hi=y+h
  if(handle)for(const s of mobile?[-1]:[-1,1]){
   const z=d+s*.012,q=[[-span/2*w,hi-soft],[-span*.3*w,hi+handle*.86],[0,hi+handle],[span*.3*w,hi+handle*.86],[span/2*w,hi-soft]]
   for(let i=1;i<q.length;i++){const [p,g]=[q[i-1],q[i]],n=i<2||i>3?[.012,0]:[0,.012];quad([x+p[0]-n[0],p[1]-n[1],z],[x+g[0]-n[0],g[1]-n[1],z],[x+g[0]+n[0],g[1]+n[1],z],[x+p[0]+n[0],p[1]+n[1],z],shade(strap,.96),kind)}
  }
 }
 // たたんだ服の山
 function fold(x,y,d,w,deep,n,tones,h=.028){
  for(let i=0;i<n;i++){const a=w/2*(.96+.06*random()),z=deep/2*(.95+.06*random()),o=.008*(random()-.5);box(x-a+o,x+a+o,y+i*h,y+(i+.94)*h,d-z,d+z,tones[i%tones.length],0,'b')}
 }
 // 小物の箱・瓶を間口いっぱいに一列
 function line(x0,x1,y,d,pitch,draw){const n=Math.max(1,Math.round((x1-x0)/(pitch*(mobile?1.7:1))));for(let i=0;i<n;i++)draw(x0+(x1-x0)*(i+.5)/n,y,d,i)}
 // 靴。つま先を手前へ。
 function shoe(x,y,d,tone,sole=0xeae7df,turn=0){within(x,d,turn,()=>{box(-.045,.045,y,y+.022,-.13,.13,sole,0,'b');box(-.041,.041,y+.022,y+.055,-.12,.12,tone,0,'b');box(-.036,.036,y+.055,y+.1,-.01,.115,tone,0,'b')})}

 // ---- 足場管の棚 ----
 const pipe=.0243,round=mobile?5:8
 // 縦管は角形の脚板つき。赤い樹脂の筒と銀の留め金で横管を受ける。
 function posts(xs,ds,{top=2.8,reds=[.35,.94,1.53],clamps=[2.14,2.62],skip=()=>false}={}){
  for(const [i,x] of xs.entries())for(const [j,d] of ds.entries()){
   if(skip(i,j))continue
   const h=top+.12*((i*2+j)%3)/2
   tube([x,.04,d],[x,h,d],pipe,steel,21,round);box(x-.075,x+.075,.032,.044,d-.075,d+.075,steel,1,'b')
   for(const y of reds)box(x-.058,x+.058,y-.07,y+.07,d-.05,d+.05,red,8)
   if(!mobile)for(const y of [...reds.map(y=>y-.12),...clamps])box(x-.036,x+.036,y-.035,y+.035,d-.036,d+.036,0xaab0b0,1)
  }
 }
 const pole=(a,b,r=pipe*.92,tone=steel)=>tube(a,b,r,tone,21,mobile?4:7)
 function board(x0,x1,d0,d1,y,tone,edge=tone,t=.032){box(x0,x1,y-t,y,d0,d1,edge,0,'t');quad([x0,y,d0],[x1,y,d0],[x1,y,d1],[x0,y,d1],tone)}
 // 合板の箱。open=f は手前が口。中の奥板だけ色を変える。
 function crate(x0,x1,y0,y1,d0,d1,back,t=.021){
  box(x0,x1,y0,y0+t,d0,d1,ply,6);box(x0,x1,y1-t,y1,d0,d1,ply,6)
  for(const x of [x0,x1-t])box(x,x+t,y0+t,y1-t,d0,d1,ply,6,'tb')
  box(x0+t,x1-t,y0+t,y1-t,d1-t,d1,back,0,'lrtb')
 }
 // 木の衣類掛け。両端の柱に3か所の継手、床は前後へ伸びる2本の足。
 function rack(w,{h=1.78,tone=red,rail=h-.17,foot=.42,plates=[[.05,.34],[.64,.94],[h-.35,h-.04]]}={}){
  for(const s of [-1,1]){
   const x=s*w/2
   for(const z of [-.045,.045])box(x-.021,x+.021,.05,h,z-.016,z+.016,wood,6,'tb')
   for(const [a,b] of plates){
    if(mobile){box(x-.03,x+.03,a,b,-.068,.068,tone,8);continue}
    // 外側の継手面だけを分割し、二本の柱の間を暗くする。
    box(x-.03,x+.03,a,b,-.068,.068,tone,8,'lr')
    const panel=(side,l,r,c)=>{
     const u=x+side*.03,p=side*l,q=side*r
     quad([u,a,p],[u,b,p],[u,b,q],[u,a,q],c,8)
    }
    panel(-s,-.068,.068,tone)
    panel(s,-.068,-.029,tone)
    panel(s,-.029,.029,shade(tone,.82))
    panel(s,.029,.068,tone)
   }
   for(const z of [-.028,.028])box(x+z-.017,x+z+.017,.032,.072,-foot/2,foot/2,wood,6,'b')
  }
  box(-w/2-.02,w/2+.02,h,h+.045,-.045,.045,wood,6);tube([-w/2,rail,0],[w/2,rail,0],.0125,steel,1,round,false)
 }
 // キャスター付きの木枠。inner(l,r,b,h) で中の面を描く。
 function framed(w,h,{t=.05,deep=.1,b=.13,inner}={}){
  for(const s of [-1,1]){const x=s*(w/2-t/2);box(x-t/2,x+t/2,b,h,-deep/2,deep/2,wood,6);for(const z of [-.035,.035]){ball(x,.078,z,.045,0x1d1e20,8,.045,mobile?5:7)}box(x-.03,x+.03,.09,b,-.045,.045,0x3a3b3d,1,'t')}
  box(-w/2+t,w/2-t,b,b+t*1.3,-deep/2,deep/2,wood,6,'lr');box(-w/2+t,w/2-t,h-t,h,-deep/2,deep/2,wood,6,'lr')
  inner?.(-w/2+t,w/2-t,b+t*1.3,h-t)
 }
 return {shade,wear,hanger,row,torso,cap,bag,fold,line,shoe,posts,pole,board,crate,rack,framed,card}
}
