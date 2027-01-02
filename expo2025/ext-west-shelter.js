// 西ゲート店舗棟の前の、屋根付きの休憩台。木の床、黒い鋼の門形4つ、木の垂木、黒い板の太陽電池、丸いコンクリートの台に載る木の腰掛け、斜めの板。
// 実物は協会の360度実写947・948・949。門形の足元と床の角を2地点の画素から床へ戻して測った（2地点の差は0.3〜0.6m）。空中写真（2025年3月より前）には写らない。
import * as T from './lib/three.module.min.js'
import {layer} from './ext-grey-halls.js'
import {workbench} from './facility-kit.js'
// 西ゲートの向きに沿う座標。a は棟に沿って南東、b は棟へ向かう。
const O=[-589.42,-286.1],A=[.83236,.55424],B=[-.55424,.83236]
const at=([a,y,b])=>[O[0]+A[0]*a+B[0]*b,y,O[1]+A[1]*a+B[1]*b],turn=([a,y,b])=>[A[0]*a+B[0]*b,y,A[1]*a+B[1]*b]
const DECK=.2,L=66.4,R=68.62,MID=(L+R)/2,EAVE=2.05,RIDGE=2.76,frames=[-15.98,-18.74,-19.68,-22.44],DEEP=.38
const planks=[.375,.35,.34],wood=[.46,.37,.325],seat=[.42,.335,.285],board=[.36,.325,.305],inner=[.54,.345,.265],steel=[.1,.105,.113],stone=[.55,.55,.54]
export const westShelter={build(scene,light,ground){
  const t=layer();let seed=7
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  // 6面体。c は中心、u v w は半分の辺（向き付き）。grain が1なら u に沿う木目。
  const box=(c,u,v,w,rgb,grain=0,skip='')=>{
    const lit=.93+.13*rnd(),tone=grain?rgb.map(x=>x*lit):rgb,shift=rnd()*9,len=p=>Math.hypot(...p)
    const face=(n,p,q,id)=>{if(skip.includes(id))return
      const k=[[-1,-1],[1,-1],[1,1],[-1,1]],along=len(p)>=len(q)
      t.put(k.map(([i,j])=>at([0,1,2].map(m=>c[m]+n[m]+p[m]*i+q[m]*j))),turn(n.map(x=>x/len(n))),tone,
        k.map(([i,j])=>grain?[10+shift+(along?i*len(p):j*len(q)),(along?j*len(q):i*len(p))+shift]:[0,0]))}
    const neg=p=>p.map(x=>-x)
    face(v,u,w,'t');face(neg(v),u,w,'b');face(w,u,v,'f');face(neg(w),u,v,'k');face(u,v,w,'e');face(neg(u),v,w,'s')
  }
  const slab=(a0,a1,y0,y1,b0,b1,rgb,grain=0,skip)=>{
    const c=[(a0+a1)/2,(y0+y1)/2,(b0+b1)/2],h=[[(a1-a0)/2,0,0],[0,(y1-y0)/2,0],[0,0,(b1-b0)/2]]
    // 木目はいちばん長い辺に沿わせる
    box(c,...h,rgb,grain,skip)
  }
  // 床。板は棟と直角に走り、門形の足元の2列だけ細い帯が通る。
  const D=[-22.98,-15.56,65.32,70.42],rows=[D[2],L-.03,L+.13,R-.13,R+.03,D[3]]
  slab(D[0]+.04,D[1]-.04,.02,.165,D[2]+.04,D[3]-.04,[.05,.045,.04],0,'tb')
  const n=Math.round((D[1]-D[0])/.142),w=(D[1]-D[0])/n
  for(let i=0;i<n;i++)for(const [p,q]of [[rows[0],rows[1]],[rows[2],rows[3]],[rows[4],rows[5]]])slab(D[0]+i*w+.0025,D[0]+(i+1)*w-.0025,.165,DECK,p,q,planks,1,'b')
  for(const [p,q]of [[rows[1],rows[2]],[rows[3],rows[4]]])for(let a=D[0];a<D[1]-.1;a+=1.855)slab(a+.002,Math.min(D[1],a+1.855)-.002,.165,DECK-.002,p+.004,q-.004,[.33,.315,.31],1,'b')
  // 縁の幕板は上下2枚
  for(const [y0,y1]of [[.012,.1],[.104,.163]]){
    for(const b of [D[2]-.012,D[3]-.012])slab(D[0],D[1],y0,y1,b,b+.024,board,1)
    for(const a of [D[0]-.012,D[1]-.012])slab(a,a+.024,y0,y1,D[2],D[3],board,1)
  }
  const run=(R-L)/2,rise=RIDGE-EAVE,slope=Math.hypot(run,rise),dir=s=>[0,rise/slope,-s*run/slope],up=s=>[0,run/slope,s*rise/slope]
  const mul=(p,k)=>p.map(x=>x*k),add=(...p)=>[0,1,2].map(i=>p.reduce((s,q)=>s+q[i],0))
  for(const a of frames){
    const half=DEEP/2
    for(const s of [-1,1]){
      const face=s>0?R:L,to=x=>face-s*x
      // 柱: 外は黒い板の横重ね、前後の縁は黒い形鋼、内は木の横板。足元は黒い土台。
      slab(a-half+.02,a+half-.02,DECK,DECK+.13,Math.min(to(.015),to(.115)),Math.max(to(.015),to(.115)),steel)
      for(const e of [-1,1])slab(a+e*half-(e>0?.03:0),a+e*half+(e<0?.03:0),DECK+.1,EAVE,Math.min(to(0),to(.12)),Math.max(to(0),to(.12)),steel)
      for(let y=DECK+.12;y<EAVE-.02;y+=.226){const c=[a,y+.113,to(.016)];box(c,[half-.028,0,0],[0,.111,s*-.005],[0,.0002,s*.012],steel.map(x=>x*1.12))}
      for(let y=DECK+.14,k=0;y<EAVE-.06;y+=.128,k++)slab(a-half+.03,a+half-.03,y,Math.min(EAVE-.02,y+.1245),Math.min(to(.095),to(.118)),Math.max(to(.095),to(.118)),inner,1,'eskb'.replace(s>0?'k':'f',''))
      // 屋根へ折れる腕
      const mid=add([a,EAVE,face],mul(dir(s),slope/2)),d=dir(s),o=up(s)
      for(const e of [-1,1])box(add(mid,[e*(half-.015),0,0],mul(o,-.055)),mul(d,slope/2+.02),mul(o,.062),[.015,0,0],steel)
      for(let k=0;k<6;k++)box(add([a,EAVE,face],mul(d,slope*(k+.5)/6),mul(o,-.004)),mul(d,slope/12+.006),mul(o,.007),[half-.028,0,0],steel.map(x=>x*1.12))
      for(let k=0;k<9;k++)box(add([a,EAVE,face],mul(d,.09+(slope-.14)*(k+.5)/9),mul(o,-.105)),mul(d,(slope-.14)/18-.0015),mul(o,.011),[half-.03,0,0],inner,1)
    }
  }
  for(const [p,q]of [[frames[1],frames[0]],[frames[3],frames[2]]]){
    const a0=p+DEEP/2,a1=q-DEEP/2
    for(const s of [-1,1]){
      const face=s>0?R:L,d=dir(s),o=up(s)
      slab(a0,a1,EAVE-.13,EAVE-.03,face-s*.05-.02,face-s*.05+.02,steel)
      // 垂木は軒から棟へ。軒先は桁の上に出て、鋼の受けに挟まる。
      for(let i=0;i<12;i++){
        const a=a0+(a1-a0)*(i+.5)/12
        box(add([a,EAVE-.005,face],mul(d,slope/2-.03),mul(o,-.01)),mul(d,slope/2+.02),mul(o,.05),[.019,0,0],wood,1)
        slab(a-.026,a+.026,EAVE-.05,EAVE+.015,face-s*.05-.03,face-s*.05+.03,steel)
      }
      // 棟側へ向いた面にだけ、黒い硝子の太陽電池
      if(s>0){
        const c=add([(a0+a1)/2,EAVE,face],mul(d,slope*.53),mul(o,.062))
        box(c,mul(d,slope*.40),mul(o,.014),[(a1-a0)/2-.1,0,0],[.035,.042,.06]);box(add(c,mul(o,-.006)),mul(d,slope*.40+.012),mul(o,.014),[(a1-a0)/2-.088,0,0],[.09,.092,.095])
      }
    }
    slab(a0,a1,RIDGE-.12,RIDGE-.03,MID-.02,MID+.02,steel)
  }
  // 二つの棟が向き合う側の妻は木の横板でふさぐ。
  for(const [a,e]of [[frames[1]+DEEP/2-.05,1],[frames[2]-DEEP/2+.05,-1]]){
    slab(a-.025,a+.025,EAVE-.1,EAVE-.02,L+.1,R-.1,steel)
    for(let y=EAVE-.02;y<RIDGE-.14;y+=.126){
      const h=Math.min(y+.123,RIDGE-.14),b=(R-L)/2-.09-(h-EAVE)*(run/rise);if(b<.05)break
      slab(a-.012,a+.012,y,h,MID-b,MID+b,inner,1)
    }
    slab(Math.min(a,a+e*.13),Math.max(a,a+e*.13),EAVE+.06,EAVE+.19,MID+.32,MID+.42,[.03,.03,.032])
  }
  // 柱の内側の差し込み口と灯り
  for(const a of frames)slab(a-.05,a+.05,DECK+.82,DECK+.9,L+.118,L+.15,[.04,.04,.042])
  // 腰掛け: 角材2本を、丸いコンクリートの台2つで受ける。
  const drum=(a,b,r,h)=>{const N=28,p=i=>[a+r*Math.cos(i*Math.PI*2/N),b+r*Math.sin(i*Math.PI*2/N)]
    for(let i=0;i<N;i++){const [c,d]=p(i),[e,f]=p(i+1),nn=p(i+.5);const m=[(nn[0]-a)/r,0,(nn[1]-b)/r]
      t.put([at([c,DECK,d]),at([e,DECK,f]),at([e,DECK+h-.012,f]),at([c,DECK+h-.012,d])],turn(m),stone,[[0,0],[0,0],[0,0],[0,0]])
      const g=.988;t.put([at([a,DECK+h,b]),at([a+(c-a)*g,DECK+h,b+(d-b)*g]),at([a+(e-a)*g,DECK+h,b+(f-b)*g])],[0,1,0],stone,[[0,0],[0,0],[0,0]])
      t.put([at([c,DECK+h-.012,d]),at([e,DECK+h-.012,f]),at([a+(e-a)*g,DECK+h,b+(f-b)*g]),at([a+(c-a)*g,DECK+h,b+(d-b)*g])],turn([m[0]*.7,.714,m[2]*.7]),stone,[[0,0],[0,0],[0,0],[0,0]])}}
  for(const a of [-17.06,-20.98]){
    drum(a+.42,67.74,.25,.33);drum(a-.62,67.36,.25,.33)
    for(const b of [67.48,67.66])box([a,DECK+.375,b+.0],[.94,0,-.0],[0,.07,0],[0,0,.0875],seat,1)
  }
  // 床へ上がる斜めの板。黒い縁と横桟。
  const r=[-24.42,D[0]-.01,65.5,66.52],k=16
  for(let i=0;i<k;i++){const a=r[0]+(r[1]-r[0])*(i+.5)/k,y=.018+(DECK-.018)*(i+.5)/k;box([a,y,(r[2]+r[3])/2],[(r[1]-r[0])/k/2-.004,(DECK-.018)/k/2,0],[0,.012,0],[0,0,(r[3]-r[2])/2-.03],i<k*.34?steel:board,i<k*.34?0:1)}
  for(const b of [r[2],r[3]])box([(r[0]+r[1])/2,.018+(DECK-.018)/2,b],[(r[1]-r[0])/2,(DECK-.018)/2,0],[0,.032,0],[0,0,.018],steel)
  const m=light.material(5,null,[1,1,1],true),old=m.fragmentShader
  m.fragmentShader=old.replace('if(U.x>8.){',`if(U.x>8.){
      vec3 grainy=texture2D(wood,vec2(U.x*.41,U.y*1.9)).rgb;
      base=col*(.55+.9*dot(grainy,vec3(.25,.65,.1)));gloss=.04;
    }else if(U.x>80.){`)
  if(m.fragmentShader===old)throw Error('休憩台: 材質の式の目印がありません')
  // 柱と腰掛けは通り抜けない。床へは歩いて上がれないので、床の縁は止めない（中へ入ると床の高さは変わらない）。
  const [X,,Z]=at([-19.2,0,67.9]),hit=workbench(scene,light,'屋根付きの休憩台の当たり',X,Z,7,ground)
  for(const a of frames)for(const b of [L,R]){const p=at([a-DEEP/2,0,b]),q=at([a+DEEP/2,0,b]);hit.collide([p[0],p[2]],[q[0],q[2]],.14)}
  for(const a of [-17.06,-20.98]){const p=at([a-.94,0,67.57]),q=at([a+.94,0,67.57]);hit.collide([p[0],p[2]],[q[0],q[2]],.4)}
  const made=hit.end(),mesh=t.mesh(m,'西ゲート広場の屋根付きの休憩台',44);mesh.position.set(-X,0,-Z);made.group.add(mesh)
  return made
}}
