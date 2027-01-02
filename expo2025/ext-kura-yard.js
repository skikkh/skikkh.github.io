// くら寿司の南西の壁ぎわ。白い鋼板の囲い、観音開きの門、配電設備の箱、トイレの前の灰色の設備箱。
// 位置は協会の360度実写 308-2・3 の高精細版から。立ち位置は店とトイレの棟の5つの角で解き（角の残差0.08度以下）、大阪市の2025年の空中写真の囲いの角と0.4m以内で合う。
// 高さは店の壁の高さとの比で決めた（誤差0.1m前後）。海側の端の面は 280-1 から。札と幕の字は書かず、無地の面だけを置く。
import {workbench} from './facility-kit.js'
const S=[-732,-501.9],d=[-.8315,-.5556],o=[-.5556,.8315]
// u=南の角から海へ、n=壁から外へ。
const at=(u,n)=>[S[0]+d[0]*u+o[0]*n,S[1]+d[1]*u+o[1]*n]
const white=0xf0f0ee,joint=0xc9cacb,beige=0xc4b8a6,edge=0xb0a593,concrete=0xaeaca6,metal=0x7c8083,grey=0x7c7e80,dark=0x3b4144
const U0=1.03,U1=20.3,N=4.16,top=1.85
export const kuraYard={build(scene,light,ground){
  const k=workbench(scene,light,'くら寿司の白い囲いと配電設備',-742,-503,13,ground)
  // 1区間の板。a→b の順に、外側を side で示す。
  const run=(p,q,side,rib)=>{
    const L=Math.hypot(q[0]-p[0],q[1]-p[1]),t=[(q[0]-p[0])/L,(q[1]-p[1])/L],m=[-t[1]*side,t[0]*side]
    const on=(s,w)=>[p[0]+t[0]*s+m[0]*w,p[1]+t[1]*s+m[1]*w],bar=(s,e,w,a,b,r,c=white)=>k.strip(on(s,w),on(e,w),a,b,r,c)
    bar(.04,L-.04,0,.13,1.80,.02)
    bar(.04,L-.04,.012,1.795,1.835,.05);bar(.04,L-.04,.03,.94,1.0,.055);bar(.04,L-.04,.012,.115,.15,.04)
    bar(.04,L-.04,-.03,-.03,.10,.12,concrete)
    // 板の継ぎ目。長い面は山形の筋、短い面は板幅ごとの細い線と留めねじ。
    if(rib)for(let s=.16;s<L-.1;s+=.2){bar(s,s+.05,.016,.15,.945,.014);bar(s,s+.05,.016,.995,1.795,.014)}
    else for(let s=.32;s<L-.1;s+=.9){
      bar(s-.003,s+.003,.0115,.15,.945,.003,joint);bar(s-.003,s+.003,.0115,.995,1.795,.003,joint)
      for(const y of [.55,1.2,1.38,1.56])bar(s+.03,s+.045,.013,y,y+.013,.006,metal)
    }
    return bar
  }
  const post=(u,n,w=.075,h=top)=>k.strip(at(u-w/2,n),at(u+w/2,n),-.03,h,w,white)
  // 広場側の面と門
  run(at(U0,3.11),at(U0,N),1,false);const face=run(at(U0,1.3),at(U0,3.11),1,false)
  for(const n of [N,3.11])post(U0,n)
  for(const n of [1.3,.05])post(U0,n,.11)
  for(const [a,b]of [[.115,.665],[.685,1.235]]){
    const bar=(p,q,w,y0,y1,r,c=white)=>k.strip(at(U0-w,p),at(U0-w,q),y0,y1,r,c)
    bar(a,b,0,.09,1.80,.03);bar(a,b,.02,1.76,1.80,.02);bar(a,b,.02,.95,1.01,.022);bar(a,b,.02,.09,.13,.02)
    for(const n of [a+.012,b-.012])bar(n-.012,n+.012,.02,.09,1.80,.02)
    const m=a<.5?b-.05:a+.05
    bar(m-.007,m+.007,.045,.12,.44,.014,metal);bar(m-.055,m+.055,.05,.96,.985,.018,metal)
  }
  k.strip(at(U0-.075,.63),at(U0-.075,.72),.93,1.03,.03,metal)
  // 囲いの札は黒い地だけ
  face(.05,.42,.026,1.27,1.69,.006,dark)
  // トイレ側の長い面と、海側の端の面
  const step=(U1-U0)/8
  for(let i=0;i<8;i++){run(at(U0+i*step,N),at(U0+(i+1)*step,N),1,true);post(U0+(i+1)*step,N)}
  run(at(U1,N),at(U1,2.2),1,false);run(at(U1,2.2),at(U1,.04),1,false);post(U1,2.2);post(U1,.07)
  k.strip(at(U1+.035,.5),at(U1+.035,2.12),.16,1.80,.006,0xf4f4f2)
  // 配電設備。折り返しのある平らな屋根は壁より張り出す。
  k.strip(at(1.8,2.68),at(5,2.68),-.03,.12,2.05,concrete)
  k.strip(at(1.82,2.68),at(4.98,2.68),.12,2.34,1.95,beige)
  k.strip(at(1.70,2.68),at(5.10,2.68),2.32,2.52,2.20,beige)
  for(const y of [2.32,2.515])k.strip(at(1.695,2.68),at(5.105,2.68),y,y+.012,2.21,edge)
  for(const n of [1.71,2.68,3.65])k.strip(at(1.814,n-.006),at(1.814,n+.006),.12,2.32,.012,edge)
  k.strip(at(1.812,1.92),at(1.812,2.42),1.95,2.22,.012,white)
  k.collide(at(U0,0),at(U0,N),.1);k.collide(at(U0,N),at(U1,N),.1);k.collide(at(U1,N),at(U1,0),.1)
  // トイレの入口の前の灰色の設備箱。蓋の折り返しと、短い面の小さな引手。
  const A=[-742.02,-494.63],B=[-743.12,-495.21]
  k.strip(A,B,-.03,.05,.84,concrete);k.strip(A,B,.05,.74,.86,grey);k.strip(A,B,.735,.775,.89,grey)
  const v=[(B[0]-A[0])/1.2436,(B[1]-A[1])/1.2436],w=[-v[1],v[0]],P=(s,t)=>[A[0]+v[0]*s+w[0]*t,A[1]+v[1]*s+w[1]*t]
  for(const t of [-.2,.2])k.strip(P(-.006,t-.03),P(-.006,t+.03),.62,.65,.014,dark)
  k.strip(P(-.003,-.003),P(-.003,.003),.06,.73,.008,metal)
  k.collide(A,B,.88)
  const made=k.end()
  for(const m of made.group.children)if(m.name==='普通')m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;','base*=.985+tile*.03;').replace('base=weathered(base,n,P,dist,sampleGrit);','base*=vec3(1.31,1.17,1.05);')
  return made
}}
