// 未来の都市（25-0）の前の広場。打ち放しコンクリートの看板の壁（北東の面と端は白い板）、白い笠と黒い筒の灯柱3本、黒い車止め。
// 位置は協会の360度実写268・269・274・275・305の画素を交わらせて出した。壁は大阪市の2025年の空中写真にも線で写り、両者の差は約0.9m（中間に置いた）。灯柱は0.5〜1.5mの差。
// 壁の字（館名、協賛の会社名、番号の札）は描かない。文字の担当Lへ頼んだ。
import * as T from './lib/three.module.min.js'
import {layer} from './ext-grey-halls.js'
import {workbench} from './facility-kit.js'
const E=[-696.35,-543.75],A=[-.91104,-.41233],B=[-.41233,.91104],LEN=6.55
// a は南東の端から壁に沿って、b は北東（くら寿司の側）へ。
const at=(a,y,b)=>[E[0]+A[0]*a+B[0]*b,y,E[1]+A[1]*a+B[1]*b],turn=(a,y,b)=>[A[0]*a+B[0]*b,y,A[1]*a+B[1]*b]
const concrete=[.55,.55,.54],white=[.82,.82,.812],black=[.06,.062,.068]
const lamps=[[-698.85,-556.43],[-709.97,-561.12],[-720.64,-565.72]],post=[-693.1,-547.2],guide=[-699.3,-523.4,.5875],west=[-637,-249,-.9833]
// 白い案内の塔。くら寿司の前の広場（304・305・306で位置と向きが合う）と、西ゲート広場の植え床の西の端（968。969は立ち位置のずれが大きく使っていない）。字は描かない。
function sign(t,x,z,g,W=1,D=.39,top=3.26){
    const n=[Math.cos(g),Math.sin(g)],u=[-n[1],n[0]],edge=[.12,.125,.13]
    const brick=(w,d,y0,y1,c)=>{for(const [m,l,h,o]of [[n,u,w,d],[n.map(v=>-v),u,w,d],[u,n,d,w],[u.map(v=>-v),n,d,w]]){
        const p=(s,y,e=0)=>[x+m[0]*(o/2+e)+l[0]*s*h/2,y,z+m[1]*(o/2+e)+l[1]*s*h/2];t.put([p(-1,y0),p(1,y0),p(1,y1),p(-1,y1)],[m[0],0,m[1]],c)
        if(c===panel){const k=1-.03/h;for(const [s,r]of [[-1,-k],[k,1]])t.put([p(s,y0,.001),p(r,y0,.001),p(r,y1,.001),p(s,y1,.001)],[m[0],0,m[1]],edge)
          for(const [e,f]of [[y0,y0+.022],[y1-.022,y1]])t.put([p(-1,e,.0012),p(1,e,.0012),p(1,f,.0012),p(-1,f,.0012)],[m[0],0,m[1]],edge)}}
      const c4=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+u[0]*i*w/2+n[0]*j*d/2,y1,z+u[1]*i*w/2+n[1]*j*d/2]);t.put(c4,[0,1,0],c===panel?edge:c)}
    const panel=[1.08,1.08,1.08];brick(W-.06,D-.09,-.05,.31,[.2,.205,.215]);brick(W,D,.31,top,panel)
}
const stop=(hit,[x,z,g])=>{const s=Math.sin(g)*.45,c=Math.cos(g)*.45;hit.collide([x-s,z+c],[x+s,z-c],.2)}
export const futurePlaza={build(scene,light,ground){
  const t=layer();let seed=11
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,dim=(c,k)=>c.map(v=>v*k)
  const quad=(p,n,c)=>t.put(p,n,c)
  const slab=(a0,a1,y0,y1,b0,b1,c,skip='')=>{
    if(!skip.includes('t'))quad([at(a0,y1,b0),at(a1,y1,b0),at(a1,y1,b1),at(a0,y1,b1)],[0,1,0],c)
    for(const [k,b,s]of [['k',b0,-1],['f',b1,1]])if(!skip.includes(k))quad([at(a0,y0,b),at(a1,y0,b),at(a1,y1,b),at(a0,y1,b)],turn(0,0,s),c)
    for(const [k,a,s]of [['s',a0,-1],['e',a1,1]])if(!skip.includes(k))quad([at(a,y0,b0),at(a,y0,b1),at(a,y1,b1),at(a,y1,b0)],turn(s,0,0),c)
  }
  // 回転体。帯ごとに [高さ, 半径, 色]。
  const lathe=(x,z,rows,n=20)=>{
    for(let k=1;k<rows.length;k++){
      const [y0,r0]=rows[k-1],[y1,r1,c]=rows[k],l=Math.hypot(y1-y0,r0-r1);if(l<1e-6)continue
      for(let i=0;i<n;i++){
        const g=[i,i+1].map(j=>[Math.cos(j/n*2*Math.PI),Math.sin(j/n*2*Math.PI)]),m=(i+.5)/n*2*Math.PI,q=[]
        q.push([x+g[0][0]*r0,y0,z+g[0][1]*r0]);if(r0)q.push([x+g[1][0]*r0,y0,z+g[1][1]*r0])
        if(r1)q.push([x+g[1][0]*r1,y1,z+g[1][1]*r1]);q.push([x+g[0][0]*r1,y1,z+g[0][1]*r1])
        quad(q,[Math.cos(m)*(y1-y0)/l,(r0-r1)/l,Math.sin(m)*(y1-y0)/l],c)
      }
    }
  }
  // コンクリートの面。約0.93mごとの型枠の縦目地、裾から0.2mの打ち継ぎ、型枠1枚に2列4段の穴。
  const H=2.14,n=7,w=(LEN-.06)/n,back=-.17
  slab(.05,LEN,-.05,H,back,.1,concrete,'kf')
  for(let i=0;i<n;i++){
    const l=.06+i*w,r=l+w,pane=(a0,a1,y0,y1,b,c)=>quad([at(a0,y0,b),at(a1,y0,b),at(a1,y1,b),at(a0,y1,b)],turn(0,0,-1),c)
    const tone=.96+.07*rnd()
    pane(l,r,-.05,.2,back,dim(concrete,tone*.97));pane(l,r,.2,H,back,dim(concrete,tone))
    pane(l-.004,l+.004,-.05,H,back-.0015,dim(concrete,.6));pane(l,r,.198,.204,back-.0015,dim(concrete,.72))
    for(const a of [l+w*.24,l+w*.79])for(const y of [.5,.99,1.49,1.98]){
      const ring=(r,b,c)=>quad(Array.from({length:8},(_,k)=>at(a+r*Math.cos(k*Math.PI/4),y+r*Math.sin(k*Math.PI/4),b)),turn(0,0,-1),c)
      ring(.021,back-.002,dim(concrete,.72));ring(.013,back-.003,dim(concrete,.42))
    }
  }
  // 北東の白い板と、南東の端を包む白い板。板はコンクリートより少し高い。裾は灰色の細い金物。
  slab(0,LEN+.02,.075,2.2,.1,.15,white);slab(.02,LEN,-.05,.075,.1,.135,[.42,.42,.43])
  slab(-.03,.05,.02,2.2,back-.03,.15,white)
  // 灯柱。白い裾、黒い筒、間に灰色がかった透ける筒、細い首、下が開いた白い笠。
  const smoke=[.2,.195,.18]
  // 柱の形は共通部品Qの ext-common-q-ring-mast.js（Q57）が描く。ここは通れない範囲だけ残す。位置もQ57の測り直した値
  for(const [x,z]of []){
    lathe(x,z,[[-.05,.215],[.95,.215,white],[.965,.21,white],[.965,.2,black],[2.15,.2,black],[2.16,.192,black],[3.38,.192,smoke],[3.39,.205,black],[3.47,.205,black],[3.475,.198,[.3,.3,.29]],[3.5,.198,[.3,.3,.29]],[3.5,.2,black],[5.98,.2,black],[6.03,.17,black],[6.03,.045,black],[6.62,.045,black]])
    lathe(x,z,[[6.62,.045],[6.6,.3,dim(white,.93)],[6.5,.53,dim(white,.97)],[6.47,.575,white],[6.5,.59,white],[6.78,.56,white],[6.87,.49,white],[6.9,.3,white],[6.905,0,white]],28)
    for(const [y,s]of [[1.13,.045]])for(const u of [-.55,.05]){
      const d=[Math.cos(u),Math.sin(u)],r=.203,p=(i,j)=>[x+d[0]*r-d[1]*s*i,y+s*j,z+d[1]*r+d[0]*s*i];quad([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],[d[0],0,d[1]],[.6,.6,.6])}
  }
  // 車止め。四角いコンクリートの台、黒い筒、太い頭、横に小さな箱。
  {const [x,z]=post
    for(const [y0,y1,s,c]of [[-.02,.05,.19,[.56,.56,.54]]]){const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(A[0]*i+B[0]*j)*s,z+(A[1]*i+B[1]*j)*s])
      quad(p.map(([a,b])=>[a,y1,b]),[0,1,0],c);p.forEach((q,i)=>{const r=p[(i+1)%4],m=[(q[0]+r[0])/2-x,(q[1]+r[1])/2-z],l=Math.hypot(...m);quad([[q[0],y0,q[1]],[r[0],y0,r[1]],[r[0],y1,r[1]],[q[0],y1,q[1]]],[m[0]/l,0,m[1]/l],c)})}
    lathe(x,z,[[.05,.072],[.8,.072,black],[.8,.105,black],[.93,.105,black],[.935,.1,dim(black,.5)],[.945,.1,dim(black,.5)],[.95,.105,black],[1,.1,black],[1.03,.07,black],[1.035,0,black]])
    for(const [y0,y1]of [[.48,.78]]){const o=[A[0]*.7+B[0]*.7,A[1]*.7+B[1]*.7],l=Math.hypot(...o),d=o.map(v=>v/l),e=[-d[1],d[0]]
      const p=(i,j,y)=>[x+d[0]*i+e[0]*j,y,z+d[1]*i+e[1]*j],f=(q,n)=>quad(q,n,dim(black,1.2))
      f([p(.13,-.05,y0),p(.13,.05,y0),p(.13,.05,y1),p(.13,-.05,y1)],[d[0],0,d[1]]);f([p(.05,-.05,y1),p(.13,-.05,y1),p(.13,.05,y1),p(.05,.05,y1)],[0,1,0])
      for(const s of [-1,1])f([p(.05,s*.05,y0),p(.13,s*.05,y0),p(.13,s*.05,y1),p(.05,s*.05,y1)],[e[0]*s,0,e[1]*s])}
  }
  sign(t,...guide)
  const X=-705,Z=-545,hit=workbench(scene,light,'未来の都市の前の看板の壁と灯柱の当たり',X,Z,29,ground)
  const p=at(0,0,0),q=at(LEN,0,0);hit.collide([p[0],p[2]],[q[0],q[2]],.2)
  for(const [x,z]of lamps)hit.collide([x-.05,z],[x+.05,z],.22)
  hit.collide([post[0]-.03,post[1]],[post[0]+.03,post[1]],.12)
  stop(hit,guide)
  const made=hit.end(),mesh=t.mesh(light.material(5,null,[1,1,1],true),'未来の都市の前の看板の壁と灯柱',25);mesh.position.set(-X,0,-Z);made.group.add(mesh)
  return made
}}
export const westSign={build(scene,light,ground){
  const t=layer(),[X,Z]=west;sign(t,...west)
  const hit=workbench(scene,light,'西ゲート広場の案内の塔の当たり',X,Z,2,ground);stop(hit,west)
  const made=hit.end(),mesh=t.mesh(light.material(5,null,[1,1,1],true),'西ゲート広場の案内の塔',44);mesh.position.set(-X,0,-Z);made.group.add(mesh)
  return made
}}
// 風の広場: 案内の塔（301・302）、会場の地図の箱（300・301。地図と絵は描かない）、鍵を掛ける短い角柱10本（322。0.52m間隔の2列、鍵は列の外側の面）。
const wind=[-672.56,-474.2,1.445],map=[-655.8,-456.3,2.159],lock=[-640.61,-489.0]
export const windFixtures={build(scene,light,ground){
  const t=layer(),X=-656.5,Z=-472,iron=[.31,.317,.33]
  sign(t,...wind);sign(t,...map,1.9,.89,2.48)
  const u=[.5548,-.832],n=[.832,.5548]
  const hit=workbench(scene,light,'風の広場の案内の塔と角柱の当たり',X,Z,24,ground)
  for(const s of [1,-1])for(let i=-2;i<=2;i++){
    const x=lock[0]+n[0]*.255*s+u[0]*.525*i,z=lock[1]+n[1]*.255*s+u[1]*.525*i
    const at=(a,y,b)=>[x+u[0]*a+n[0]*b*s,y,z+u[1]*a+n[1]*b*s],w=.07,H=.75
    t.put([at(-.15,.012,-.15),at(.15,.012,-.15),at(.15,.012,.15),at(-.15,.012,.15)],[0,1,0],[.6,.6,.59])
    t.put([at(-w,H,-w),at(w,H,-w),at(w,H,w),at(-w,H,w)],[0,1,0],iron.map(v=>v*1.25))
    for(const [p,q,m]of [[[-w,w],[w,w],[n[0]*s,0,n[1]*s]],[[-w,-w],[w,-w],[-n[0]*s,0,-n[1]*s]],[[w,-w],[w,w],[u[0],0,u[1]]],[[-w,-w],[-w,w],[-u[0],0,-u[1]]]])
      t.put([at(p[0],0,p[1]),at(q[0],0,q[1]),at(q[0],H,q[1]),at(p[0],H,p[1])],m,iron)
    const face=(a,b,y0,y1,o,c)=>t.put([at(a,y0,w+o),at(b,y0,w+o),at(b,y1,w+o),at(a,y1,w+o)],[n[0]*s,0,n[1]*s],c)
    for(const y of [.18,.445]){face(-.055,.055,y,y+.24,.001,[.09,.092,.097]);face(-.052,.052,y+.003,y+.237,.002,iron.map(v=>v*.94));face(-.014,.014,y+.075,y+.15,.006,[.62,.62,.62]);face(-.02,.02,y+.03,y+.042,.004,[.05,.05,.052])}
    hit.collide([x-.02,z],[x+.02,z],.14)
  }
  stop(hit,wind);{const [x,z,g]=map,s=Math.sin(g)*.6,c=Math.cos(g)*.6;hit.collide([x-s,z+c],[x+s,z-c],.86)}
  const made=hit.end(),mesh=t.mesh(light.material(5,null,[1,1,1],true),'風の広場の案内の塔と角柱',26);mesh.position.set(-X,0,-Z);made.group.add(mesh)
  return made
}}
