// コモンズ-Dの造形部品。面・箱・回転体・管を区域ごとに束ね、材質は1種類に統合する。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {toWorld,toLocal,SITE} from './hall-s14-plan.js'
const {cos,sin,PI,hypot,max,min}=Math
// 描き方の番号。印刷と映像以外は寸法に基づく模様だけを使う。
export const S={matte:0,metal:1,glow:2,print:3,banner:4,wood:5,carpet:6,leaf:7,salt:8,resin:9,copper:10,deck:11,marble:12,cloth:13,plank:14,screen:15,saltbrick:16,wicker:17,sky:18,satin:19}
export function toolkit({light,mobile,signs,banners}){
  const lots=new Map(),glass=[],shapes=[]
  let lot,frame={u:0,d:0,c:1,s:0,y:0},tint=[1,1,1]
  function use(name){
    lot=lots.get(name)
    if(!lot)lots.set(name,lot={p:[],n:[],uv:[],c:[],f:[],i:[]})
  }
  // 区画の座標。xは入って右、zは奥、yは上。
  const plan=(x,z)=>[frame.u+x*frame.c-z*frame.s,frame.d+x*frame.s+z*frame.c]
  function point(x,y,z){
    const [u,d]=plan(x,z),[X,Z]=toWorld(u,d)
    return [X,y+frame.y,Z]
  }
  function place(u,d,angle,fn,y=0){
    const old=frame
    frame={u,d,c:cos(angle),s:sin(angle),y}
    try{fn()}finally{frame=old}
  }
  function turn(x,z,angle,fn,y=0){
    const [u,d]=plan(x,z),c=cos(angle),s=sin(angle),old=frame
    frame={u,d,c:old.c*c-old.s*s,s:old.s*c+old.c*s,y:old.y+y}
    try{fn()}finally{frame=old}
  }
  function room(rgb,fn){const old=tint;tint=rgb;try{fn()}finally{tint=old}}
  const shade=(k,style)=>{
    const raw=style===S.glow||style===S.screen||style===S.sky
    return [k>>16,k>>8&255,k&255].map((v,i)=>min(255,raw?v:v*tint[i]))
  }
  function push(points,normals,k,style,uv,extra=0){
    const base=lot.p.length/3,rgb=shade(k,style)
    points.forEach((q,i)=>{
      lot.p.push(...q);lot.n.push(...normals[i]);lot.uv.push(...uv[i]);lot.c.push(...rgb);lot.f.push(style,extra)
    })
    return base
  }
  const cross=(a,b,c)=>{
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
    return n.map(t=>t/l)
  }
  function face(list,k,style=0,uv,extra=0){
    const q=list.map(p=>point(...p)),n=cross(q[0],q[1],q[2])
    if(!uv){
      const w=hypot(q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]),e=q[1].map((v,i)=>(v-q[0][i])/(w||1))
      const up=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]]
      uv=q.map(p=>{const r=p.map((v,i)=>v-q[0][i]);return [r[0]*e[0]+r[1]*e[1]+r[2]*e[2],r[0]*up[0]+r[1]*up[1]+r[2]*up[2]]})
    }
    const b=push(q,q.map(()=>n),k,style,uv,extra)
    for(let i=2;i<q.length;i++)lot.i.push(b,b+i-1,b+i)
  }
  // 任意の凹多角形の床・天井・切抜き板。
  function flat(list,y,k,style=0){
    const v=list.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(v,[])
    const q=list.map(([x,z])=>point(x,y,z)),b=push(q,q.map(()=>[0,1,0]),k,style,list)
    for(const t of tri)lot.i.push(b+t[0],b+t[1],b+t[2])
  }
  function plate(outline,z,k,style=0,depth=0){
    const v=outline.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(v,[])
    for(const e of depth?[0,depth]:[0]){
      const q=outline.map(([x,y])=>point(x,y,z+e)),n=cross(point(0,0,0),point(1,0,0),point(0,1,0))
      const b=push(q,q.map(()=>n),k,style,outline)
      for(const t of tri)lot.i.push(b+t[0],b+t[1],b+t[2])
    }
    if(depth)outline.forEach((p,i)=>{const q=outline[(i+1)%outline.length];face([[p[0],p[1],z],[q[0],q[1],z],[q[0],q[1],z+depth],[p[0],p[1],z+depth]],k,style)})
  }
  function box(x0,x1,y0,y1,z0,z1,k,style=0,open=''){
    const v=(i,j,l)=>[i?x1:x0,j?y1:y0,l?z1:z0]
    face([v(0,0,0),v(1,0,0),v(1,1,0),v(0,1,0)],k,style)
    if(!open.includes('b'))face([v(1,0,1),v(0,0,1),v(0,1,1),v(1,1,1)],k,style)
    face([v(0,0,1),v(0,0,0),v(0,1,0),v(0,1,1)],k,style)
    face([v(1,0,0),v(1,0,1),v(1,1,1),v(1,1,0)],k,style)
    if(!open.includes('t'))face([v(0,1,0),v(1,1,0),v(1,1,1),v(0,1,1)],k,style)
    if(y0>.05&&!open.includes('u'))face([v(0,0,1),v(1,0,1),v(1,0,0),v(0,0,0)],k,style)
  }
  const crate=(x,y,z,w,h,d,k,style=0,open)=>box(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,k,style,open)
  // 回転体。profileは[高さ,半径,色]。
  function lathe(x,z,profile,k,{n=16,style=0,sx=1,sz=1,y=0}={}){
    if(mobile)n=max(5,Math.round(n*.62))
    const rows=profile.map(([h,r,c=k],j)=>{
      const a=profile[max(0,j-1)],b=profile[min(profile.length-1,j+1)],slope=hypot(b[0]-a[0],b[1]-a[1])||1
      const ny=(a[1]-b[1])/slope,nr=(b[0]-a[0])/slope,q=[],m=[],uv=[]
      for(let i=0;i<=n;i++){
        const t=2*PI*i/n,p=point(x+r*sx*cos(t),y+h,z+r*sz*sin(t)),o=point(x,y+h,z),e=point(x+cos(t),y+h,z+sin(t))
        q.push(p);m.push([(e[0]-o[0])*nr,ny,(e[2]-o[2])*nr]);uv.push([t*max(.1,r),h])
      }
      return push(q,m,c,style,uv)
    })
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
      const a=rows[j-1]+i,b=rows[j]+i
      if(profile[j-1][1]>.0005)lot.i.push(a,a+1,b+1)
      if(profile[j][1]>.0005)lot.i.push(a,b+1,b)
    }
  }
  const post=(x,z,y0,y1,r,k,style=0,n=10)=>lathe(x,z,[[y0,r],[y1,r],[y1,0]],k,{n,style})
  function ball(x,y,z,rx,ry,rz,k,style=0,n=10){
    const p=[],m=max(4,Math.round(n*.6))
    for(let j=0;j<=m;j++){const a=-PI/2+PI*j/m;p.push([ry*sin(a),cos(a)])}
    lathe(x,z,p,k,{n,style,sx:rx,sz:rz,y})
  }
  // 骨組み・枝・手足。各点に半径を指定できる。
  function tube(points,r,k,style=0,n=7){
    if(mobile)n=max(4,n-2)
    const q=points.map(p=>point(...p))
    let axis,rows=[]
    q.forEach((p,j)=>{
      const a=q[max(0,j-1)],b=q[min(q.length-1,j+1)],t=b.map((v,i)=>v-a[i]),l=hypot(...t)||1,f=t.map(v=>v/l)
      const seed=axis||(Math.abs(f[1])>.8?[1,0,0]:[0,1,0]),e=seed[0]*f[0]+seed[1]*f[1]+seed[2]*f[2]
      let u=seed.map((v,i)=>v-e*f[i]);const m=hypot(...u)||1;u=u.map(v=>v/m);axis=u
      const w=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]],R=Array.isArray(r)?r[j]:r,ring=[],nn=[],uv=[]
      for(let i=0;i<=n;i++){
        const h=2*PI*i/n,v=u.map((s,k2)=>s*cos(h)+w[k2]*sin(h))
        ring.push(p.map((s,k2)=>s+v[k2]*R));nn.push(v);uv.push([h*max(.05,R),j*.2])
      }
      rows.push(push(ring,nn,k,style,uv))
    })
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)lot.i.push(rows[j-1]+i,rows[j-1]+i+1,rows[j]+i+1,rows[j-1]+i,rows[j]+i+1,rows[j]+i)
  }
  // 布・帆・曲面。fn(a,b)は0〜1の格子に対する位置。
  function sheet(nu,nv,fn,k,style=S.cloth,map){
    if(mobile){nu=max(1,Math.ceil(nu*.6));nv=max(1,Math.ceil(nv*.6))}
    const q=[],uv=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=fn(i/nu,j/nv);q.push(point(...p));uv.push(map?map(i/nu,j/nv):[i/nu*2,j/nv*2])}
    const w=nu+1,nn=q.map((_,o)=>{
      const i=o%w,j=(o-i)/w,a=q[j*w+max(0,i-1)],b=q[j*w+min(nu,i+1)],c=q[max(0,j-1)*w+i],d=q[min(nv,j+1)*w+i]
      return cross([0,0,0],b.map((v,t)=>v-a[t]),d.map((v,t)=>v-c[t]))
    })
    const s=push(q,nn,k,style,uv)
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*w+i;lot.i.push(a,a+1,a+w+1,a,a+w+1,a+w)}
  }
  // 印刷面。[x,z]から見て右へ dir の向きに幅w。看板・写真は signs、吊り旗は banners に描く。
  function sign(key,x,y,z,w,h,dir=[1,0],style=S.print,atlas=signs,k=0xffffff){
    const r=atlas.cell(key)
    face([[x,y,z],[x+dir[0]*w,y,z+dir[1]*w],[x+dir[0]*w,y+h,z+dir[1]*w],[x,y+h,z]],k,style,[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]])
  }
  // 額・映像器。厚みのある縁を付ける。dirは印刷の右方向、面は dir の左手側へ向く。
  function framed(key,x,y,z,w,h,dir=[1,0],{edge=0x17191d,depth=.045,style=S.print,rim=.022,atlas=signs}={}){
    const back=[-dir[1],dir[0]]
    const at=(s,t)=>[x+dir[0]*s+back[0]*t,z+dir[1]*s+back[1]*t]
    const bar=(a,b,c,d)=>{
      const p=at(a,-depth),q=at(b,-depth),r=at(b,.004),o=at(a,.004)
      face([[p[0],c,p[1]],[q[0],c,q[1]],[q[0],d,q[1]],[p[0],d,p[1]]],edge)
      face([[p[0],d,p[1]],[q[0],d,q[1]],[r[0],d,r[1]],[o[0],d,o[1]]],edge)
      face([[o[0],c,o[1]],[r[0],c,r[1]],[q[0],c,q[1]],[p[0],c,p[1]]],edge)
      face([[o[0],c,o[1]],[p[0],c,p[1]],[p[0],d,p[1]],[o[0],d,o[1]]],edge)
      face([[q[0],c,q[1]],[r[0],c,r[1]],[r[0],d,r[1]],[q[0],d,q[1]]],edge)
    }
    if(rim){bar(-rim,w+rim,y-rim,y);bar(-rim,w+rim,y+h,y+h+rim);bar(-rim,0,y,y+h);bar(w,w+rim,y,y+h)}
    else bar(0,w,y,y+h)
    const o=at(0,-depth*(rim?.6:1)-.004)
    sign(key,o[0],y,o[1],w,h,dir,style,atlas)
  }
  const tv=(key,x,y,z,w,dir=[1,0],h=w*.565)=>framed(key,x,y,z,w,h,dir,{style:S.screen,edge:0x101216})
  function pane(list){
    const q=list.map(p=>point(...p)),n=cross(q[0],q[1],q[2])
    for(let i=2;i<q.length;i++)glass.push([q[0],n],[q[i-1],n],[q[i],n])
  }
  function vitrine(x0,x1,y0,y1,z0,z1){
    pane([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]]);pane([[x1,y0,z1],[x0,y0,z1],[x0,y1,z1],[x1,y1,z1]])
    pane([[x0,y0,z1],[x0,y0,z0],[x0,y1,z0],[x0,y1,z1]]);pane([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]])
    pane([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]])
  }
  // 通行の障害。造形と同じ座標系で登録する。
  const stop={
    box(x0,x1,z0,z1){shapes.push({poly:[plan(x0,z0),plan(x1,z0),plan(x1,z1),plan(x0,z1)]})},
    disc(x,z,r){shapes.push({disc:plan(x,z),r})},
    line(list,r=.05){shapes.push({line:list.map(p=>plan(...p)),r})}
  }
  // 置き台。造形と障害を同時に作る。
  function plinth(x0,x1,y,z0,z1,k=0xf0f0ee,style=0){box(x0,x1,.016,y,z0,z1,k,style);stop.box(x0,x1,z0,z1)}
  function drumTable(x,z,r,y,k=0xf2f1ee,style=0,top=k){
    lathe(x,z,[[.016,r],[y-.03,r],[y-.03,r+.015,top],[y,r+.015,top],[y,0,top]],k,{n:28,style});stop.disc(x,z,r)
  }
  // 展示用の人台。衣服は裾広がりの回転体、袖と飾りは各区画で重ねる。
  function figure(x,z,{y=.016,skin=0xe9e4da,gown=0x9a2f38,hem=.3,waist=.17,style=S.cloth,arms=true,head=true,height=1.74,trim}={}){
    const h=height/1.74,Y=v=>y+v*h
    lathe(x,z,[[Y(.06),hem],[Y(.5),hem*.86],[Y(.98),waist+.02],[Y(1.08),waist],[Y(1.3),waist+.045],[Y(1.42),waist+.03],[Y(1.47),.07]],gown,{n:16,style,sz:.78})
    if(trim)for(const [a,b,k] of trim)lathe(x,z,[[Y(a),.012+hem+(waist-hem)*min(1,a/1.02)],[Y(b),.012+hem+(waist-hem)*min(1,b/1.02)]],k,{n:16,style,sz:.78})
    if(arms)for(const e of [-1,1])tube([[x+e*.17,Y(1.4),z],[x+e*.27,Y(1.14),z-.02],[x+e*.25,Y(.93),z-.13]],[.062,.053,.036],gown,style)
    lathe(x,z,[[Y(1.44),.056],[Y(1.53),.05]],skin,{n:10})
    if(head)ball(x,Y(1.635),z,.077,.112*h,.092,skin,0,12)
    crate(x,.017,z,.44,.012,.44,0xb8c2c4,S.metal);stop.disc(x,z,.27)
  }
  function pot(x,z,r,h,k,{plant='bush',tall=1.1,leaf=0x3d6a36}={}){
    lathe(x,z,[[.016,r*.72],[h,r],[h,r*.88],[h-.05,r*.86,0x3b3027],[h-.05,0,0x3b3027]],k,{n:16});stop.disc(x,z,r)
    const n=mobile?26:58,g=2.39996
    if(plant==='palm'){
      tube([[x,h-.05,z],[x+.03,h+tall*.5,z],[x,h+tall,z+.02]],[.05,.06,.05],0x72583a,S.wicker,7)
      for(let i=0;i<(mobile?11:20);i++){
        const a=i*g,l=.5+.16*sin(i*3.1),e=[cos(a),sin(a)],lift=.3+.25*sin(i*1.7)
        const c=(t,s)=>[x+e[0]*l*t-e[1]*s,h+tall+lift*t*1.6-l*1.25*t*t,z+e[1]*l*t+e[0]*s]
        for(let j=0;j<3;j++){const t=j/3,u=(j+1)/3;face([c(t,-.05*sin(PI*(t+.12))),c(u,-.05*sin(PI*min(1,u+.05))),c(u,.05*sin(PI*min(1,u+.05))),c(t,.05*sin(PI*(t+.12)))],leaf,S.matte)}
      }
      return
    }
    tube([[x,h-.05,z],[x+.02,h+tall*.62,z+.01]],[.018,.011],0x6a5138)
    for(let i=0;i<n;i++){
      const a=i*g,v=(i+.5)/n,rr=(.1+.24*sin(PI*min(1,v*1.05)))*(.6+.4*sin(i*5.3)**2)*max(.8,tall),Y=h+.12+tall*v
      const X=x+cos(a)*rr,Z=z+sin(a)*rr,s=.085,c=cos(a*1.7),e=sin(a*1.7)
      face([[X,Y,Z],[X+c*s,Y+.05,Z+e*s],[X+c*s*2,Y+.03+.05*sin(i),Z+e*s*2],[X+c*s-e*.035,Y+.02,Z+e*s+c*.035]],leaf)
    }
  }
  // 緑化壁。葉の模様の面から実際の葉を浮かせる。
  function hedge(x0,x1,y0,y1,z,dir=1,count=26){
    face([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],0x477c36,S.leaf)
    const n=Math.round((x1-x0)*(y1-y0)*(mobile?count*.35:count))
    for(let i=0;i<n;i++){
      const a=(i*.61803)%1,b=(i*.7548776+.13)%1,c=(i*.5698)%1,x=x0+a*(x1-x0),y=Math.max(.13,y0)+b*(y1-Math.max(.13,y0)),s=.05+.045*c,t=c*6.28
      const col=[0x4f8c3b,0x6aa84d,0x37682c,0x86b85a][i%4],e=z-dir*(.035+.05*c)
      face([[x,y,z],[x+s*cos(t),y+s*sin(t),e],[x+s*1.5*cos(t+.5),y+s*1.5*sin(t+.5),e-dir*.012],[x+s*cos(t+1),y+s*sin(t+1),e]],col)
    }
  }
  function shelf(x0,x1,y0,y1,z0,z1,cols,rows,k,{back=k,style=0,lit}={}){
    const t=.022,w=(x1-x0)/cols,h=(y1-y0)/rows
    face([[x0,y0,z1-.01],[x1,y0,z1-.01],[x1,y1,z1-.01],[x0,y1,z1-.01]],lit||back,lit?S.glow:style)
    for(let i=0;i<=cols;i++)box(x0+i*w-t/2,x0+i*w+t/2,y0,y1,z0,z1,k,style,'b')
    for(let j=0;j<=rows;j++)box(x0,x1,y0+j*h-t/2,y0+j*h+t/2,z0,z1,k,style,'b')
    return (i,j)=>[x0+(i+.5)*w,y0+j*h+t/2,(z0+z1)/2]
  }
  // 棚の中の小物。写真で見えた容器の種別だけを組み替える。
  function goods(x,y,z,seed,palette,kind='mix',s=1){
    const k=palette[seed%palette.length],t=kind==='mix'?['box','jar','bottle','bowl'][seed%4]:kind
    if(t==='box')crate(x,y,z,.1*s,(.12+.05*(seed%3))*s,.07*s,k)
    else if(t==='jar')lathe(x,z,[[0,.042*s],[.1*s,.045*s],[.115*s,.036*s],[.13*s,.036*s],[.13*s,0]],k,{n:9,y})
    else if(t==='bottle')lathe(x,z,[[0,.035*s],[.17*s,.036*s],[.21*s,.013*s],[.28*s,.013*s],[.28*s,0]],k,{n:9,style:S.metal,y})
    else if(t==='bowl')lathe(x,z,[[0,.03*s],[.05*s,.08*s],[.08*s,.09*s],[.03*s,.02*s]],k,{n:11,y})
    else if(t==='bag'){crate(x,y,z,.24*s,.18*s,.09*s,k,S.cloth);tube([[x-.07*s,y+.18*s,z],[x-.05*s,y+.27*s,z],[x+.05*s,y+.27*s,z],[x+.07*s,y+.18*s,z]],.008*s,k,0,4)}
    else if(t==='cloth'){for(let j=0;j<3;j++)crate(x,y+.045*j*s,z,.26*s,.042*s,.2*s,palette[(seed+j)%palette.length],S.cloth)}
    else if(t==='carving')carving(x,y,z,seed,k,s)
  }
  // 木彫の立像。頭・胴・腕を持つ小像で、写真に写る高さ15〜60cmの範囲に使う。
  function carving(x,y,z,seed,k,s=1){
    const h=(.24+.1*(seed%4))*s,r=.045*s*(1+.2*(seed%2)),lean=.02*s*(seed%3-1)
    lathe(x,z,[[0,r*1.25],[.02*s,r*1.25],[.02*s,r*.55],[h*.3,r*.75],[h*.45,r*.6],[h*.66,r*.95],[h*.76,r*.4]],k,{n:8,style:S.satin,y})
    ball(x+lean,y+h*.88,z,r*.62,h*.13,r*.7,k,S.satin,8)
    for(const e of [-1,1])tube([[x+e*r*.9,y+h*.68,z],[x+e*r*1.3,y+h*(.5+.12*(seed%3)),z-r*.4],[x+e*r*.5,y+h*(.42+.2*(seed%2)),z-r*.9]],r*.23,k,S.satin,5)
  }
  function stool(x,z,r,h,k,top=k,legs=4,style=S.wood){
    lathe(x,z,[[h-.055,r*.95],[h-.05,r],[h-.008,r],[h,r*.94],[h,0]],top,{n:16,style})
    for(let i=0;i<legs;i++){const a=i*2*PI/legs+.4;tube([[x+cos(a)*r*.72,h-.05,z+sin(a)*r*.72],[x+cos(a)*r*.98,.016,z+sin(a)*r*.98]],.016,k,style,5)}
    stop.disc(x,z,r)
  }
  function queue(list,k=0xb91d2d,metal=0xb9bbbe){
    list.forEach((p,i)=>{
      post(p[0],p[1],.016,.045,.16,metal,S.metal,14);post(p[0],p[1],.045,.96,.024,metal,S.metal,8);stop.disc(p[0],p[1],.13)
      if(i){const q=list[i-1];sheet(6,1,(a,b)=>[q[0]+(p[0]-q[0])*a,.89-.05*sin(PI*a)-.05*b,q[1]+(p[1]-q[1])*a],k,S.matte)}
    })
    stop.line(list,.04)
  }
  const uniforms={...light.uniforms,s14Signs:{value:signs.texture},s14Banners:{value:banners.texture}}
  const material=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms,
    vertexShader:'attribute vec2 s14;varying vec2 kindOf;\n'+vert.replace('U=uv;','U=uv;kindOf=s14;'),
    fragmentShader:varying+air+`
    uniform float captureFloor;
    uniform sampler2D s14Signs,s14Banners;
    varying vec2 kindOf;
    float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float soft2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),f.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),f.x),f.y);}
    float seam(float v,float w){float a=abs(fract(v)-.5);float f=max(fwidth(v),.0008);return smoothstep(.5-w-f,.5-w+f*.2,a)*min(1.,w*3./f+.12);}
    // 吊り照明の並び。造形側と同じ割付で床への映り込みを求める。
    float lampAt(vec2 q){
      vec2 cell=vec2(3.15,2.52),id=floor(q/cell),c=(id+.5)*cell,r=q-c;
      if(mod(id.x+id.y,2.)>.5)r=r.yx;
      vec2 e=max(abs(r)-vec2(.6,.03),0.);
      return exp(-dot(e,e)*9.);
    }
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
      if(dot(n,v)<0.)n=-n;
      vec2 s=P.xz-vec2(${SITE.x.toFixed(5)},${SITE.z.toFixed(5)});
      vec2 q=vec2(s.x*${SITE.nz.toFixed(7)}-s.y*${SITE.nx.toFixed(7)},-s.x*${SITE.nx.toFixed(7)}-s.y*${SITE.nz.toFixed(7)});
      float k=floor(kindOf.x+.5),dark=max(night,after);
      vec3 base=col,add=vec3(0.);
      float gloss=0.,flatLit=0.;
      if(k==3.||k==15.)base*=texture2D(s14Signs,U).rgb;
      else if(k==4.)base*=texture2D(s14Banners,U).rgb;
      else if(k==5.){float g=soft2(vec2(U.x*1.6,U.y*31.))*.6+soft2(vec2(U.x*4.,U.y*96.))*.4;base*=.86+.25*g;}
      else if(k==14.){float row=floor(U.y/.15);float x=U.x+.41*mod(row,3.);float id=hash2(vec2(row,floor(x/1.2)));
        base*=(.8+.3*id)*(.9+.17*soft2(vec2(U.x*3.,U.y*60.)))*(1.-.45*max(seam(U.y/.15+.5,.012),seam(x/1.2+.5,.0018)));gloss=.12;}
      else if(k==6.)base*=.83+.3*hash2(floor(P.xz*170.))*exp(-.09*distance(P,cameraPosition))+.04*soft2(P.xz*9.);
      else if(k==7.){float a=soft2(U*17.),b=soft2(U*41.+7.);base*=.45+.72*a*b+.42*b;}
      else if(k==8.){float a=soft2(P.xy*13.+P.z*9.),b=soft2(P.zy*31.);base*=.72+.36*a+.2*b;add+=base*(.22+.34*exp(-1.25*P.y))*vec3(1.1,.78,.5);gloss=.1;}
      else if(k==9.){base*=.985+.03*soft2(P.xz*.7);base*=1.-.13*max(seam(q.x/4.2+.5,.0022),seam(q.y/4.2+.5,.0022));gloss=.3;}
      else if(k==10.){vec2 g=vec2(U.x/.11,U.y/.165);float id=hash2(floor(g));base*=(.84+.24*id)*(1.-.34*max(seam(g.x+.5,.025),seam(g.y+.5,.02)))*(.9+.2*soft2(U*23.));gloss=.4;}
      else if(k==11.){base*=1.42*(.92+.12*soft2(q*vec2(9.,.35)));}
      else if(k==12.){float a=soft2(P.xz*1.1+soft2(P.xz*2.3)*1.2);base*=.965+.05*a-.02*smoothstep(.2,.0,abs(a-.52));gloss=.26;}
      else if(k==13.){vec2 g=U*150.;float f=exp(-.8*max(fwidth(g.x),fwidth(g.y)));base*=1.-.12*f*(sin(g.x*6.28)*sin(g.y*6.28)*.5+.5);}
      else if(k==16.){vec2 g=vec2(U.x/.2,U.y/.2);float id=hash2(floor(g));base*=(.75+.46*id)*(.86+.26*soft2(P.xz*23.))*(1.-.4*max(seam(g.x+.5,.03),seam(g.y+.5,.03)));gloss=.2;add+=base*.12;}
      else if(k==17.){vec2 g=vec2(U.x/.035,U.y/.018);float f=exp(-1.2*max(fwidth(g.x),fwidth(g.y)));base*=1.-.28*f*(.5+.5*sin(g.x*6.28+3.14*floor(g.y)))-.12*f*seam(g.y,.12);}
      // 天井の直管と壁際の投光器。昼夜とも館内灯で保ち、昼だけ正面側に外光を足す。
      float side=abs(n.x*.93+n.z*.36),up=n.y;
      float light1=up>0.?mix(.76,1.,up):mix(.76,.64,-up);
      light1*=.93+.1*side;
      vec2 tang=normalize(vec2(-n.z,n.x)+vec2(.0001));
      float along=dot(P.xz,tang),wall=1.-abs(up);
      float pool=pow(.5+.5*cos(along*4.75),2.);
      light1*=1.+wall*.15*pool*smoothstep(.55,2.2,P.y)*(1.-smoothstep(2.7,3.5,P.y))*step(P.y,4.2);
      light1*=1.-wall*.24*exp(-P.y*7.)*step(.02,P.y);
      light1*=mix(1.,.9,smoothstep(3.8,6.4,P.y));
      float daylight=(1.-dark)*exp(-max(0.,q.y)/7.)*smoothstep(12.5,17.,q.x)*(1.-smoothstep(31.,36.,q.x));
      light1+=daylight*.13*(.55+.45*max(0.,-(-n.x*${SITE.nx.toFixed(4)}-n.z*${SITE.nz.toFixed(4)})));
      vec3 lamp=mix(vec3(1.,.985,.955),vec3(1.,.965,.905),dark*.6);
      vec3 color=base*light1*lamp;
      if(k==1.){
        vec3 r=reflect(-v,n);float f=pow(1.-abs(dot(n,v)),3.);
        vec2 hit=q+vec2(r.x*${SITE.nz.toFixed(4)}-r.z*${SITE.nx.toFixed(4)},-r.x*${SITE.nx.toFixed(4)}-r.z*${SITE.nz.toFixed(4)})*max(0.,5.7-P.y)/max(.12,r.y);
        color=base*(.55+.36*abs(r.y)+.1*sin(r.y*11.))*lamp+vec3(.95,.94,.9)*(.17*f+(r.y>.12?.5*lampAt(hit):0.));
      }
      if(k==19.){vec3 h=normalize(v+vec3(.18,1.,.1));color+=vec3(1.,.96,.9)*(.17*pow(max(0.,dot(n,h)),26.)+.05*pow(1.-abs(dot(n,v)),3.));}
      if(gloss>0.){
        vec3 r=reflect(-v,n);float f=gloss*(.3+1.7*pow(1.-abs(dot(n,v)),4.));
        if(r.y>.03){
          vec2 g=vec2(r.x*${SITE.nz.toFixed(4)}-r.z*${SITE.nx.toFixed(4)},-r.x*${SITE.nx.toFixed(4)}-r.z*${SITE.nz.toFixed(4)});
          vec2 hit=q+g*(5.7-P.y)/r.y;
          float lit=step(0.,hit.x)*step(hit.x,47.4)*step(0.,hit.y)*step(hit.y,65.3)*lampAt(hit)*(1.-smoothstep(9.,26.,distance(hit,q)));
          color=mix(color,vec3(.17,.175,.185),f*.42)+vec3(1.,.98,.94)*lit*f*.95;
        }
      }
      color+=add;
      if(k==2.)color=col*1.12;
      if(k==15.)color=base*(1.04+.05*dark);
      if(k==18.)color=col*mix(vec3(1.12,1.15,1.2),vec3(.07,.08,.11),dark);
      gl_FragColor=vec4(haze(color,P),1.);
    }`})
  const clear=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...light.uniforms},vertexShader:vert,
    fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
      float f=pow(1.-abs(dot(n,v)),3.);vec3 r=reflect(-v,n);
      float bar=smoothstep(.93,.99,sin((r.x+r.z)*6.+P.y*.6));
      gl_FragColor=vec4(haze(mix(vec3(.62,.68,.7),vec3(1.),bar),P),.055+.34*f+.1*bar);
    }`})
  clear.forceSinglePass=true
  function build(){
    const out=[]
    for(const [name,b] of lots){
      if(!b.i.length)continue
      const g=new T.BufferGeometry(),n=b.p.length/3
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.p),3))
      g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(b.n,v=>Math.round(max(-1,min(1,v||0))*127)),3,true))
      g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b.uv),2))
      g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(b.c,v=>Math.round(v)),3,true))
      g.setAttribute('s14',new T.BufferAttribute(Uint8Array.from(b.f),2))
      g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(b.i):new Uint16Array(b.i),1))
      g.computeBoundingSphere()
      const m=new T.Mesh(g,material);m.name='S14 '+name;m.userData.group=67
      out.push(m)
    }
    if(glass.length){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(glass.flatMap(v=>v[0]),3))
      g.setAttribute('normal',new T.Float32BufferAttribute(glass.flatMap(v=>v[1]),3))
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(glass.length*2),2))
      g.computeBoundingSphere()
      const m=new T.Mesh(g,clear);m.name='S14 展示ケースの透明板';m.userData.group=67;m.renderOrder=3
      out.push(m)
    }
    lots.clear()
    return out
  }
  return {S,mobile,use,plan,point,place,turn,room,face,flat,plate,box,crate,lathe,post,ball,tube,sheet,sign,framed,tv,pane,vitrine,stop,plinth,drumTable,figure,pot,hedge,shelf,goods,carving,stool,queue,shapes,build,signs,banners}
}

// 描画の一枚に版面を詰める。高さの順に場所を割り付け、初めて使う版だけを描く。
export function atlas(width,height,scale,recipes,pad=3){
  const canvas=document.createElement('canvas')
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  const ctx=pen(canvas.getContext('2d'),letters),used=new Map(),spot=new Map(),shelves=[]
  ctx.scale(scale,scale)
  ctx.fillStyle='#d8d6d0';ctx.fillRect(0,0,width,height)
  let top=0
  for(const [key,[w,h]] of Object.entries(recipes).sort((a,b)=>b[1][1]-a[1][1]||b[1][0]-a[1][0])){
    const W=w+pad*2,H=h+pad*2
    // 同じ段で下に余る場所にも、低い版を積む。
    let row=shelves.filter(r=>r.h>=H&&r.x+W<=r.end).sort((a,b)=>a.h-b.h)[0]
    if(!row){
      if(top+H>height)throw Error('S14の版面が一枚に収まりません '+key)
      shelves.push(row={x:0,y:top,h:H,end:width});top+=H
    }
    spot.set(key,[row.x+pad,row.y+pad])
    if(row.h-H>16)shelves.push({x:row.x,y:row.y+H,h:row.h-H,end:row.x+W})
    row.x+=W
  }
  function cell(key){
    const done=used.get(key)
    if(done)return done
    if(!recipes[key])throw Error('S14の版面が未定義です '+key)
    const [w,h,draw]=recipes[key],[x,y]=spot.get(key)
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(-pad,-pad,w+pad*2,h+pad*2);ctx.clip()
    draw(ctx,w,h);ctx.restore()
    const r=[(x+.5)/width,1-(y+.5)/height,(x+w-.5)/width,1-(y+h-.5)/height]
    used.set(key,r)
    return r
  }
  const texture=new T.CanvasTexture(canvas)
  texture.anisotropy=4
  return {cell,texture,canvas,used,spot,get filled(){return top/height}}
}
export {toLocal,T}
