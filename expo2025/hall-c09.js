// C09「夜の地球」館内。正面左の入口、プロローグ、映像、展示室、エピローグ、正面右の出口を一筆で歩く。
// 2025年5〜6月の会期写真・映像を基準とし、10月に確認した工芸の展示替えは混ぜない。
import * as T from './lib/three.module.min.js'
import {form,kind as K} from './hall-c09-form.js'
import {origin,cosine,sine,shell,doors,inner,partition,lobby,story,drape,gaps,nameWall,counters,counterSize,booth,ropes,closing,exitDrape,guidePost,level,toLocal,hallFloor} from './hall-c09-plan.js'
import {materials} from './hall-c09-shade.js'
import {drawArt,drawCities,drawRule} from './hall-c09-art.js'
import {globeStand,glassRoom,cityCases,hallDrapes,towards} from './hall-c09-globe.js'
import {nightLights} from './hall-c09-night.js'
const wall=[.17,.172,.182],wallB=[.235,.237,.25],black=[.045,.046,.052],steel=[.05,.052,.058],pale=[.7,.7,.68],silver=[.74,.75,.76],warm=[1.42,1.2,.84]
const smooth=v=>v*v*(3-2*v)

// 布。gapsの中央で左右に分け、上端を閉じたまま下へ行くほど脇へ寄せる。
function curtain(b,[x0,z0],[x1,z1],top,{bottom=.03,holes=[],dots=false,pitch=.34,depth=.055,color=[.094,.1,.112],rise=.55}={}){
  const len=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/len,dz=(z1-z0)/len
  const cuts=[0,...holes.map(([a,c,m=(a+c)/2])=>m),len]
  for(let i=0;i<cuts.length-1;i++){
    const a=cuts[i],e=cuts[i+1],left=i?holes[i-1][1]-a:0,right=i<holes.length?e-holes[i][0]:0
    const at=(u,v)=>{
      const s=a+(e-a)*u,open=Math.pow(v,rise)
      const near=q=>1-smooth(Math.min(1,q/Math.min(1.7,(e-a)*.9)))
      const shift=(left?left*near(s-a):0)*open-(right?right*near(e-s):0)*open
      const fold=depth*(.35+.65*v)*(Math.sin(s*6.2832/pitch)+.35*Math.sin(s*6.2832/pitch*2.3+1.7))
      const gather=(left?near(s-a):0)+(right?near(e-s):0)
      const o=fold*(1+.7*gather*open)
      return [x0+dx*(s+shift)-dz*o,top+(bottom-top)*v,z0+dz*(s+shift)+dx*o]
    }
    b.sheet(Math.max(6,Math.ceil((e-a)/pitch*5)),12,at,color,K.cloth,dots?(u,v)=>[2+a+(e-a)*u,top+(bottom-top)*v]:(u,v)=>[u*.999,v])
  }
}
function build(uv,uvTown){
  const a=form(),h=form(),g=form()
  const quadOn=(b,n,x,y,z,w,t,d,col,k,s)=>{
    const r=towards(n),at=(p,q)=>[x+r[0]*p+n[0]*d,y+q,z+r[2]*p+n[1]*d]
    b.quad(at(-w/2,-t/2),at(w/2,-t/2),at(w/2,t/2),at(-w/2,t/2),col,k,s&&[s[0],s[3],s[2],s[3],s[2],s[1],s[0],s[1]])
  }
  const slabOn=(b,n,x,y,z,w,t,d0,d1,col,k=0)=>{
    const r=towards(n),p=(m,d)=>[x+r[0]*m+n[0]*d,z+r[2]*m+n[1]*d],q=[p(-w/2,d0),p(w/2,d1)]
    b.box(Math.min(q[0][0],q[1][0]),Math.max(q[0][0],q[1][0]),y-t/2,y+t/2,Math.min(q[0][1],q[1][1]),Math.max(q[0][1],q[1][1]),col,k)
  }
  // 額。壁の光溜まり、銀の枠、版面、上から照らす小型灯を一組にする。
  function frame(n,x,y,z,w,t,name,{lamp=true,top=3.0,reach=.42}={}){
    if(lamp){
      const lo=Math.max(.5,y-t/2-.7),hi=top-.02,half=w/2+reach,up=top+.1
      quadOn(a,n,x,(lo+hi)/2,z,half*2,hi-lo,.006,[half,up-lo,up-y],K.pool,[-half,up-hi,half,up-lo])
      const r=towards(n),px=x+n[0]*.44,pz=z+n[1]*.44
      a.bar([x-n[0]*.05,top+.03,z-n[1]*.05],[px,top+.12,pz],.022,.022,black);a.tube([[px,top+.17,pz],[px-n[0]*.05,top+.0,pz-n[1]*.05]],.036,black,K.matte,12)
      a.tube([[px-n[0]*.05,top-.001,pz-n[1]*.05],[px-n[0]*.052,top-.008,pz-n[1]*.052]],q=>.03*(1-q),[2.1,2.05,1.95],K.glow,12)
      void r
    }
    slabOn(a,n,x,y,z,w+.036,t+.036,.012,.036,[.6,.61,.62],K.metal)
    quadOn(a,n,x,y,z,w,t,.0385,[.97,.965,.95],K.print,uv[name])
  }
  function display(n,x,y,z,w,name){
    const t=w*9/16
    slabOn(a,n,x,y,z,w+.034,t+.04,.012,.072,[.025,.026,.03]);quadOn(a,n,x,y+.004,z,w,t,.0745,[1.12,1.12,1.14],K.screen,uv[name])
  }
  const plate=(b,n,x,y,z,w,t,name,d=.006)=>quadOn(b,n,x,y,z,w,t,d,[.94,.94,.93],K.print,uv[name])
  const west=[1,0],east=[-1,0],front=[0,-1],back=[0,1]

  // 床。敷居だけを斜めにして外の舗装とつなぐ。
  const grey=[.47,.48,.5]
  a.quad([shell.x0,level,drape],[shell.x1,level,drape],[shell.x1,level,shell.z0+.02],[shell.x0,level,shell.z0+.02],grey,K.floor)
  h.quad([shell.x0,level,shell.z1-.02],[shell.x1,level,shell.z1-.02],[shell.x1,level,drape],[shell.x0,level,drape],[.15,.15,.155],K.carpet)
  for(const [x0,x1] of [doors.entry,doors.exit]){
    a.quad([x0,level,shell.z0+.02],[x1,level,shell.z0+.02],[x1,.004,shell.z0-.13],[x0,.004,shell.z0-.13],[.42,.43,.44],K.metal)
    // 開口の見込み。
    a.box(x0-.005,x0+.05,0,doors.top,shell.z0-.02,inner.z0,steel);a.box(x1-.05,x1+.005,0,doors.top,shell.z0-.02,inner.z0,steel);a.box(x0,x1,doors.top-.06,doors.top+.01,shell.z0-.02,inner.z0,steel)
  }
  // 外周の内張り。下は黒い板、上は白い断熱板と黒い鉄骨。展示室側は暗幕の背後になる。
  const bay=1.808,panel=2.7,roof=5.76
  for(const [b,z0,z1] of [[a,inner.z0,drape],[h,drape,inner.z1]])for(const [x,n] of [[inner.x0,west],[inner.x1,east]]){
    const lay=(y0,y1,c)=>n[0]>0?b.quad([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1],c):b.quad([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],c)
    lay(0,panel,n[0]>0?wallB:wall);lay(panel,roof,b===a?pale:[.2,.205,.21])
    for(let z=shell.z0+.16,i=0;z<shell.z1;z+=bay,i++){
      if(z<z0-.01||z>z1)continue
      const c=x+n[0]*.06
      b.box(c-.055,c+.055,panel,roof,z-.055,z+.055,steel)
      if(z+bay<z1&&i%3===1)for(const [p,q] of [[panel+.1,4.05],[4.05,panel+.1],[4.15,roof-.1],[roof-.1,4.15]])b.bar([c,p,z],[c,q,z+bay],.022,.022,steel)
      if(b===a)a.box(x-(n[0]>0?0:.004),x+(n[0]>0?.004:0),.06,panel,z-.004,z+.004,[.075,.076,.08])
    }
    b.box(x+n[0]*.06-.05,x+n[0]*.06+.05,4.05,4.15,z0,z1,steel);b.box(x-.02,x+.02,panel-.03,panel+.03,z0,z1,black)
  }
  const wallX=(b,z,n,x0,x1,y0,y1,c)=>n[1]>0?b.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],c):b.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],c)
  for(const [x0,x1] of [[inner.x0,doors.exit[0]],[doors.exit[1],doors.entry[0]],[doors.entry[1],inner.x1]])wallX(a,inner.z0,back,x0,x1,0,doors.top,wall)
  wallX(a,inner.z0,back,inner.x0,inner.x1,doors.top,roof,pale);wallX(h,inner.z1,front,inner.x0,inner.x1,0,roof,[.2,.2,.2])
  for(let x=inner.x0+.05;x<inner.x1;x+=bay){a.box(x-.055,x+.055,doors.top,roof,inner.z0+.01,inner.z0+.12,steel);if(x+bay<inner.x1)for(const [p,q] of [[3.1,4.5],[4.5,3.1]])a.bar([x,p,inner.z0+.07],[x+bay,q,inner.z0+.07],.022,.022,steel)}
  a.box(inner.x0,inner.x1,4.5,4.6,inner.z0+.01,inner.z0+.11,steel);a.box(inner.x0,inner.x1,doors.top-.02,doors.top+.08,inner.z0+.01,inner.z0+.1,steel)

  // 間仕切り。上は開いたまま天井の鉄骨が見通せる。
  const high=3.0,[pa,pb]=partition
  a.box(pa,pb,0,high,inner.z0,drape-.02,wall,K.matte,'bw');a.quad([pa,0,inner.z0],[pa,0,drape-.02],[pa,high,drape-.02],[pa,high,inner.z0],wallB);for(const x of [pa-.002,pb+.002])for(let z=inner.z0+.9;z<drape;z+=.91)a.box(x-.003,x+.003,.05,high,z-.004,z+.004,[.075,.076,.08])
  const [sa,sb]=story,[ma,mb]=gaps.movie,lintel=2.52
  a.box(pb,ma,0,high,sa,sb,wall,K.matte,'wb');a.box(mb,inner.x1,0,high,sa,sb,wall,K.matte,'eb');a.box(ma,mb,lintel,high,sa,sb,wall,K.matte,'we')
  curtain(a,[ma+.02,(sa+sb)/2],[mb-.02,(sa+sb)/2],lintel,{holes:[[.14,mb-ma-.18]],pitch:.17,depth:.03,rise:.28})
  for(const x of [ma-.2,mb+.2])plate(a,front,x,1.5,sa,.17,.17,'food')

  // 受付の間。館名壁の両脇に金の点の布。左側は仕切り帯で閉じる。
  const lz=lobby,[na,nb]=nameWall
  a.box(na,nb,0,2.68,lz-.05,lz+.06,black,K.matte,'b');plate(a,front,(na+nb)/2,1.345,lz-.05,2.43,2.6,'nameWall',.004)
  curtain(a,[pb+.02,lz],[na-.01,lz],2.68,{holes:[[gaps.noren[0]-pb-.02,gaps.noren[1]-pb-.02]],dots:true,pitch:.42,depth:.04,bottom:.14,color:[.085,.088,.1],rise:.34})
  curtain(a,[nb+.01,lz],[inner.x1,lz],2.68,{dots:true,pitch:.42,depth:.04,bottom:.14,color:[.085,.088,.1]})
  a.box(pb,inner.x1,2.66,2.72,lz-.03,lz+.03,black)
  curtain(a,[doors.entry[0]+.04,inner.z0+.05],[doors.entry[1]-.04,inner.z0+.05],doors.top-.04,{bottom:2.56,pitch:.3,depth:.025})
  plate(a,west,pb,1.62,-33.3,.21,.262,'notice');plate(a,west,pb,1.28,-33.3,.21,.262,'notice')

  // プロローグ。右手に解説と制作工程、左手にSTORY 1〜4。
  frame(west,pb,1.62,-31.05,1.36,.952,'intro',{reach:.2})
  ;['wood','urushi','shine'].forEach((name,i)=>frame(west,pb,1.6,-29.73-i*-1.2,.98,.69,name,{reach:.11}))
  ;[1,2,3,4].forEach((n,i)=>frame(east,inner.x1,1.6,-31.45+i*1.25,.98,.69,'story'+n,{top:2.7,reach:.135}))

  // 映像の部屋。向かい合う壁に画面が2台ずつ。
  for(const [n,x,top] of [[west,pb,high],[east,inner.x1,2.7]]){
    frame(n,x,1.62,-25.55,.9,.634,'making',{top})
    for(const z of [-23.35,-19.55]){display(n,x,1.68,z,1.45,'movie');plate(a,n,x,1.42,z+1.13,.22,.29,n===west?'guide':'guideRight')}
  }
  const post=(x,z)=>{a.lathe(x,level,z,[[0,.018],[.15,.012],[.16,0]],silver,K.metal,20);a.tube([[x,level+.01,z],[x,.93,z]],.025,silver,K.metal,12);a.tube([[x,.93,z],[x,.96,z]],.03,silver,K.metal,12)}
  const belt=(x0,z0,x1,z1)=>{post(x0,z0);post(x1,z1);const N=8;for(let i=0;i<N;i++){const p=i/N,q=(i+1)/N,s=v=>.89-.03*Math.sin(v*Math.PI);a.quad([x0+(x1-x0)*p,s(p)-.025,z0+(z1-z0)*p],[x0+(x1-x0)*q,s(q)-.025,z0+(z1-z0)*q],[x0+(x1-x0)*q,s(q)+.025,z0+(z1-z0)*q],[x0+(x1-x0)*p,s(p)+.025,z0+(z1-z0)*p],[.62,.055,.085],K.ware)}}
  for(const [x0,z0,x1,z1] of ropes){belt(x0,z0,x1,z1);plate(a,front,(x0+x1)/2,.79,z0,.21,.154,'care')}
  belt(closing[0],closing[1],closing[2],closing[1])

  // 展示室との境の暗幕。人が通る二か所だけ左右へ寄る。
  const cut=q=>[q[0]-inner.x0,q[1]-inner.x0]
  curtain(a,[inner.x0,drape],[inner.x1,drape],4.12,{holes:[[...cut([gaps.epilogue[0]-.12,gaps.epilogue[1]]),gaps.epilogue[1]-.22-inner.x0],cut(gaps.hall)],pitch:.36,depth:.05,rise:.3})
  a.tube([[inner.x0,4.14,drape],[inner.x1,4.14,drape]],.024,steel,K.metal,8)

  // エピローグ。右手（間仕切り側）に工芸の展示台、左手に映像と投票台。
  frame(east,pa,1.72,-17.55,.8,.565,'mark',{reach:.25});frame(east,pa,1.72,-18.85,.8,.565,'densan',{reach:.25})
  ;[['casting',.95,.665],['metal',.95,.665],['wajima',.8,.565],['kutani',.8,.565]].forEach(([n,w,t],i)=>frame(east,pa,1.92,counters[i],w,t,n))
  frame(east,pa,1.72,-29.05,.9,.64,'ishikawa');display(east,pa,1.7,-30.75,1.45,'noto');frame(east,pa,1.55,-32.35,.62,.91,'song')
  frame(west,inner.x0,1.62,-17.7,.8,.565,'heart',{top:2.7});display(west,inner.x0,1.68,-19.55,1.45,'hands')
  ;[['producers',-21.5],['producers',-22.5],['leaflet',-23.5]].forEach(([n,z])=>frame(west,inner.x0,1.62,z,.6,.848,n,{top:2.7,reach:.2}))
  for(const z of counters){
    const [d,w]=counterSize,x0=pa-d,x1=pa,z0=z-w/2,z1=z+w/2,t=.92,r=1.44
    a.box(x0,x1,0,t,z0,z1,[.15,.152,.162],K.matte,'b');stage(a,z,t)
    g.quad([x0,t,z0],[x0,t,z1],[x0,r,z1],[x0,r,z0],[1,1,1],0);g.quad([x0,t,z0],[x1,t,z0],[x1,r,z0],[x0,r,z0],[1,1,1],0);g.quad([x0,t,z1],[x1,t,z1],[x1,r,z1],[x0,r,z1],[1,1,1],0);g.quad([x0,r,z0],[x0,r,z1],[x1,r,z1],[x1,r,z0],[1,1,1],0)
    for(const q of [z0,z1]){a.bar([x0,t,q],[x0,r,q],.007,.007,[.34,.42,.43],K.glow);a.bar([x0,r,q],[x1,r,q],.006,.006,[.27,.34,.35],K.glow)}a.bar([x0,r,z0],[x0,r,z1],.006,.006,[.27,.34,.35],K.glow)
  }
  wares(a,g,uv)
  // 投票台。黒い布の机、画面、押しボタン画面4台、案内板。
  const bz=booth.z,bd=booth.depth
  a.box(inner.x0,inner.x0+bd,0,.78,bz-booth.width/2,bz+booth.width/2,[.04,.041,.046],K.matte,'b')
  display(west,inner.x0,1.72,bz,1.45,'yes')
  const lean=(z,w,t,name,x)=>{const c=.97,s=.243,p=(m,q)=>[x-q*s,.79+q*c,z-m];a.quad(p(-w/2,0),p(w/2,0),p(w/2,t),p(-w/2,t),[1,1,1],K.screen,[uv[name][0],uv[name][3],uv[name][2],uv[name][3],uv[name][2],uv[name][1],uv[name][0],uv[name][1]]);a.quad(p(w/2+.008,-.006).map((v,i)=>i?v:v-.012),p(-w/2-.008,-.006).map((v,i)=>i?v:v-.012),p(-w/2-.008,t+.008).map((v,i)=>i?v:v-.012),p(w/2+.008,t+.008).map((v,i)=>i?v:v-.012),[.42,.43,.44],K.metal)}
  for(let i=0;i<4;i++)lean(bz+.72-i*.33,.185,.255,'tablet',inner.x0+.42);lean(bz-.72,.235,.31,'card',inner.x0+.42)
  // 出口の幕と誘導灯。
  const {z:ez,x:[e0,e1],gap}=exitDrape;curtain(a,[e0,ez],[e1,ez],3.12,{holes:[[...gap,gap[0]+.24].map(v=>v-e0)],pitch:.3,depth:.045,rise:.4});a.tube([[e0-.05,3.14,ez],[e1+.05,3.14,ez]],.02,steel,K.metal,8)
  const sign=(b,n,x,y,z)=>{slabOn(b,n,x,y,z,.36,.22,.01,.05,[.5,.52,.5]);quadOn(b,n,x,y,z,.34,.2,.053,[1.05,1.12,1.05],K.screen,uv.exit)}
  sign(a,back,3.66,3.34,inner.z0+.1);sign(h,back,3.7,4.3,drape+.02);sign(h,front,7.3,3.5,inner.z1-.1);sign(h,west,inner.x0+.1,3.5,-3.9)

  // 壁際の電球色の帯照明。扉、間仕切り、展示台の下では切れる。
  const band=(x0,x1,runs)=>{for(const [z0,z1] of runs)a.quad([x0,level+.006,z1],[x1,level+.006,z1],[x1,level+.006,z0],[x0,level+.006,z0],warm,K.glow)}
  const free=(z0,z1,blocks)=>{const out=[];let p=z0;for(const [m,n] of blocks.slice().sort((u,v)=>u[0]-v[0])){if(m>p)out.push([p,m]);p=Math.max(p,n)}if(z1>p)out.push([p,z1]);return out}
  const left=free(-34.1,-16.65,[[sa,sb],[lz-.07,lz+.07]]);band(inner.x1-.075,inner.x1-.012,left);band(pb+.012,pb+.075,left)
  band(pa-.075,pa-.012,free(-34.1,-16.65,counters.map(z=>[z-counterSize[1]/2,z+counterSize[1]/2])));band(inner.x0+.012,inner.x0+.075,free(-34.1,-16.65,[[bz-booth.width/2,bz+booth.width/2]]))

  // 外へ開いた四枚の扉。既設の軒と旗に触れない角度で留める。
  for(const [hx,dir,name] of [[doors.entry[0],-1,'doorIn'],[doors.entry[1],1,null],[doors.exit[1],1,'doorOut'],[doors.exit[0],-1,null]]){
    const w=1.83,c=.866*dir,s=-.5,z=shell.z0-.035,p=(m,y,o)=>[hx+c*m-s*dir*o*dir,y,z+s*m-.866*o]
    const face=(o,col)=>{const q=[p(0,.02,o),p(w,.02,o),p(w,doors.top-.03,o),p(0,doors.top-.03,o)];a.quad(...(dir*o>0?q:q.reverse()),col)}
    face(.022,[.115,.118,.126]);face(-.022,[.105,.108,.116])
    a.quad(p(w,.02,.022),p(w,.02,-.022),p(w,doors.top-.03,-.022),p(w,doors.top-.03,.022),steel);a.quad(p(0,doors.top-.03,.022),p(w,doors.top-.03,.022),p(w,doors.top-.03,-.022),p(0,doors.top-.03,-.022),steel)
    for(const y of [.3,1.5,2.7])a.tube([[hx,y-.07,z-.02],[hx,y+.07,z-.02]],.016,silver,K.metal,10)
    a.tube([p(w-.1,.95,.03),p(w-.1,.95,.075),p(w-.22,.95,.075)],.011,silver,K.metal,8)
    if(name){const u=uv[name],m0=.62,m1=.92,y0=1.12,y1=1.72,l=dir<0?[m1,m0]:[m0,m1];a.quad(p(l[0],y0,.026),p(l[1],y0,.026),p(l[1],y1,.026),p(l[0],y1,.026),[.94,.94,.93],K.print,[u[0],u[3],u[2],u[3],u[2],u[1],u[0],u[1]])}
  }
  plate(a,front,7.24,1.5,shell.z0-.008,.62,1.015,'facility')

  ceiling(a,h,roof)
  const {x:gx,z:gz}=guidePost
  h.box(gx-.13,gx+.13,level,.98,gz-.09,gz+.09,[.2,.2,.21]);h.box(gx-.115,gx+.115,.74,.94,gz+.09,gz+.094,black)
  h.quad([gx-.08,.822,gz+.096],[gx+.015,.822,gz+.096],[gx+.015,.858,gz+.096],[gx-.08,.858,gz+.096],[.85,.85,.83],K.glow);h.quad([gx+.015,.79,gz+.096],[gx+.085,.84,gz+.096],[gx+.085,.84,gz+.096],[gx+.015,.89,gz+.096],[.85,.85,.83],K.glow)
  hallDrapes(h,curtain);globeStand(h);glassRoom(h,g);cityCases(h,g,uvTown,uv)
  return {front:a.geometry(),hall:h.geometry(),glass:g.geometry()}
}
// 展示台の天板と背後の壁。卓上灯2本の光だまりと、品物の後ろへ伸びる影を頂点の明るさで持つ。
const lots=[[[6.76,-.44,.1,.2],[6.78,.02,.17,.1],[6.61,.33,.05,.11],[6.71,.44,.05,.06]],[[6.71,-.5,.05,.14],[6.76,0,.1,.08],[6.6,.42,.085,.1]],[[6.68,-.3,.15,.03],[6.75,.32,.06,.3]],[[6.74,-.26,.14,.16],[6.74,.34,.075,.34]]]
function stage(b,z,y){
  const lot=lots[counters.indexOf(z)],[d,w]=counterSize,lights=[[6.47,.62],[6.47,-.62]]
  const glow=(px,q)=>.5*Math.exp(-(((px-6.76)/.3)**2+((q+.2)/.34)**2))+.42*Math.exp(-(((px-6.72)/.3)**2+((q-.32)/.3)**2))
  const shadow=(px,q)=>lot.reduce((s,[ox,oz,r,h])=>{const [lx,lz]=lights[oz>0?0:1],l=Math.hypot(ox-lx,oz-lz)||1,ux=(ox-lx)/l,uz=(oz-lz)/l,a=(px-ox)*ux+(q-oz)*uz,c=(px-ox)*uz-(q-oz)*ux,e=r+h*1.1,k=Math.hypot(a>0?a/e:a/r,c/(r*1.02));return s*(k<1.18?.22+.78*smooth(Math.max(0,(k-.72)/.46)):1)},1)
  b.sheet(66,30,(u,v)=>[partition[0]-.003-(d-.006)*v,y+.004,z-w/2+.003+(w-.006)*u],(u,v)=>{const px=partition[0]-d*v,q=(u-.5)*w,e=.17+glow(px,q)*shadow(px,q);return [e,e*.995,e*.985]},K.matte)
  b.sheet(40,12,(u,v)=>[partition[0]-.009,y+.004+.5*v,z+w/2-.004-(w-.008)*u],(u,v)=>{const q=(.5-u)*w,h=.5*v,e=.26+.8*Math.exp(-(((h-.2)/.2)**2+((q+.18)/.36)**2))+.66*Math.exp(-(((h-.2)/.2)**2+((q-.36)/.28)**2));return [e,e,e*1.02]},K.matte)
}
// 工芸の現物。5〜6月の展示の4台分。
function wares(a,g,uv){
  const y=.925,x=6.76
  const lamp=(px,pz,tx,tz)=>{a.lathe(px,y,pz,[[0,.006],[.034,.004],[.036,0]],silver,K.metal,18);a.tube([[px,y,pz],[px,y+.27,pz]],.004,silver,K.metal,8);const l=Math.hypot(tx-px,tz-pz)||1,dx=(tx-px)/l,dz=(tz-pz)/l;a.tube([[px-dx*.03,y+.3,pz-dz*.03],[px+dx*.03,y+.265,pz+dz*.03]],.026,[.5,.51,.52],K.metal,16);a.tube([[px+dx*.031,y+.264,pz+dz*.031],[px+dx*.034,y+.262,pz+dz*.034]],q=>.021*(1-q),[2.2,2.2,2.2],K.glow,16)}
  const arch=(p,q,r,col,k=K.ware)=>a.tube(Array.from({length:13},(_,i)=>{const t=i/12;return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+Math.sin(Math.PI*t)*q[3],p[2]+(q[2]-p[2])*t]}),r,col,k,8)
  // 1 南部鉄器、箱根寄木細工、樺細工。
  let z=counters[0]
  const iron=[.6,.55,.48]
  a.lathe(x,y,z-.44,[[0,0],[.06,.004],[.09,.04],[.098,.09],[.08,.142],[.045,.166],[.045,.166],[.04,.176],[.02,.185],[.02,.185],[.012,.2],[.018,.212],[0,.222]],iron,K.ware,36,t=>t>.45?[.33,.21,.14]:iron)
  arch([x+.02,y+.14,z-.44-.074],[x-.02,y+.14,z-.44+.074,.17],.007,[.42,.33,.25]);a.tube([[x-.03,y+.078,z-.44+.075],[x-.044,y+.1,z-.44+.115],[x-.054,y+.148,z-.44+.136]],q=>.02-.01*q,iron,K.ware,12)
  const u=uv.yosegi,c=Math.cos(.5),s=Math.sin(.5),P=(m,h,n)=>[x+.02+m*c-n*s,y+h,z+.02+m*s+n*c],m=.125,n=.185,q=[u[0],u[3],u[2],u[3],u[2],u[1],u[0],u[1]],side=[u[0],u[3],u[2],u[3],u[2],(u[1]+2*u[3])/3,u[0],(u[1]+2*u[3])/3]
  a.quad(P(-m,.105,n),P(m,.105,n),P(m,.105,-n),P(-m,.105,-n),[1,.96,.9],K.print,q)
  for(const [i,j] of [[[-m,n],[m,n]],[[m,n],[m,-n]],[[m,-n],[-m,-n]],[[-m,-n],[-m,n]]])a.quad(P(i[0],0,i[1]),P(j[0],0,j[1]),P(j[0],.105,j[1]),P(i[0],.105,i[1]),[.78,.72,.66],K.print,side)
  const bark=[.15,.06,.045],trim=[.55,.4,.17]
  a.lathe(x-.15,y,z+.33,[[0,0],[.047,0],[.048,.056],[.048,.056],[.046,.058],[.046,.108],[.046,.108],[.04,.112],[.04,.112],[0,.112]],bark,K.ware,32,t=>t>.35&&t<.62?trim:t>.9?[.62,.37,.16]:bark)
  a.lathe(x-.05,y,z+.44,[[0,0],[.05,0],[.051,.05],[.051,.05],[.046,.058],[0,.06]],bark,K.ware,32)
  lamp(x-.27,z-.62,x,z-.3);lamp(x-.27,z+.62,x-.1,z+.3)
  // 2 東京銀器、江戸切子、尾張七宝。
  z=counters[1]
  const ag=[.62,.6,.55]
  a.lathe(x-.05,y,z-.5,[[0,0],[.03,.002],[.056,.03],[.05,.052],[.022,.078],[.015,.12],[.018,.128],[.012,.136],[0,.146]],ag,K.ware,24)
  arch([x-.05,y+.115,z-.517],[x-.05,y+.04,z-.55,.055],.0035,ag);a.tube([[x-.05,y+.035,z-.452],[x-.05,y+.06,z-.428],[x-.05,y+.115,z-.416]],q=>.007-.004*q,ag,K.ware,10)
  const lobe=t=>2*Math.pow(Math.abs(Math.cos(3*t)),.7)-1
  const tint=(t,p)=>{const w=.5+.5*Math.sin(p*Math.PI*6+t*5),v=.5+.5*Math.sin(p*Math.PI*6+2.3-t*4);return [.7+.24*v,.78+.12*w*(1-v)-.16*v,.86+.1*w]}
  g.sheet(72,12,(p,v)=>{const t=p*Math.PI*2,r=(.07+.115*Math.pow(v,.62))*(1+.05*v*lobe(t));return [x+r*Math.cos(t),y+.004+.15*v+.02*v*v*lobe(t),z+r*Math.sin(t)]},(p,v)=>tint(v,p),1)
  g.lathe(x,y,z,[[0,.004],[.05,.004]],[.86,.9,.94],1,36)
  a.tube(Array.from({length:49},(_,i)=>{const t=i/24*Math.PI,r=.185*(1+.05*lobe(t));return [x+r*Math.cos(t),y+.154+.02*lobe(t),z+r*Math.sin(t)]}),.0045,[.72,.82,.88],K.ware,8)
  for(let i=0;i<6;i++)for(const o of [-1,1]){const t=i*Math.PI/3;a.tube(Array.from({length:7},(_,j)=>{const v=.12+.88*j/6,w=t+o*v*.52,r=.07+.115*Math.pow(v,.62)+.002;return [x+r*Math.cos(w),y+.004+.15*v,z+r*Math.sin(w)]}),.0021,[.74,.86,.92],K.ware,6)}
  a.lathe(x-.16,y+.012,z+.42,[[.05,.018],[.075,.03],[.088,.052],[.07,.072],[.055,.076],[.055,.076],[.045,.088],[.02,.094],[.02,.094],[.013,.1],[.012,.108],[0,.111]],[.82,.8,.71],K.ware,32)
  for(let i=0;i<3;i++){const t=i*2.094;a.tube([[x-.16+.05*Math.cos(t),y+.036,z+.42+.05*Math.sin(t)],[x-.16+.058*Math.cos(t),y+.008,z+.42+.058*Math.sin(t)]],.009,[.78,.76,.68],K.ware,8)}
  a.box(x-.25,x-.07,y,y+.008,z+.51,z+.33,[.04,.04,.045],K.ware)
  lamp(x-.27,z-.63,x,z-.1);lamp(x-.28,z+.63,x-.1,z+.3)
  // 3 輪島塗の盆と花器。
  z=counters[2]
  const ink=[.028,.025,.027],gold=[.86,.6,.17],shu=[.72,.19,.07]
  a.lathe(x-.08,y,z-.3,[[0,.006],[.14,.006],[.14,.006],[.146,.03],[.15,.032],[.152,.028],[.146,0]],ink,K.ware,48)
  for(const [px,pz,w,l,k] of [[-.03,.05,.02,.014,gold],[.02,.075,.016,.012,gold],[.065,-.01,.02,.012,gold],[-.075,-.05,.016,.01,gold]])a.box(x-.08+px-w/2,x-.08+px+w/2,y+.0065,y+.008,z-.3+pz-l/2,z-.3+pz+l/2,k,K.ware)
  a.tube([[x-.1,y+.008,z-.34],[x-.13,y+.008,z-.31],[x-.12,y+.008,z-.27],[x-.15,y+.008,z-.24]],.003,shu,K.ware,6);a.tube([[x-.1,y+.008,z-.34],[x-.09,y+.008,z-.3],[x-.13,y+.008,z-.27],[x-.11,y+.008,z-.22]],.003,shu,K.ware,6)
  for(const [o,l] of [[-.05,.4],[.035,.4]])a.box(x+o-.032,x+o+.032,y,y+.02,z+.32-l/2+(o<0?.05:-.05),z+.32+l/2+(o<0?.05:-.05),ink,K.ware)
  const vz=z+.32,vh=.37,ow=.062,od=.034
  a.sheet(28,2,(p,v)=>{const t=p*Math.PI*2,e=Math.abs(Math.cos(t))**1.15*Math.sign(Math.cos(t));return [x-.01-od*Math.sin(t),y+.02+vh*v,vz+ow*e]},ink,K.ware)
  a.sheet(28,1,(p,v)=>{const t=p*Math.PI*2;return [x-.01-od*.9*Math.sin(t)*v,y+.02+vh-.006,vz+ow*.94*Math.cos(t)*v]},[.05,.045,.045],K.ware)
  const tri=(pz,py,r)=>{const bx=x-.01-od*Math.sqrt(Math.max(0,1-(pz/ow)**2))-.0012;a.quad([bx,y+py+r,vz+pz+r],[bx,y+py+r,vz+pz-r],[bx,y+py,vz+pz],[bx,y+py,vz+pz],gold,K.ware)}
  for(const [i,j] of [[0,0],[-1,1],[1,1]])tri(i*.0195,.25-j*.036,.0185)
  for(const [i,j] of [[-2,0],[-1,1],[1,1],[0,2],[2,2]])tri(i*.0195,.118-j*.036,.0185)
  lamp(x-.28,z-.63,x-.08,z-.3);lamp(x-.27,z+.63,x,z+.3)
  // 4 九谷焼の皿と花瓶。皿は後ろを上げて立て掛ける。
  z=counters[3]
  const w=uv.pine,cu=(w[0]+w[2])/2,cv=(w[1]+w[3])/2,ru=(w[2]-w[0])/2*.985,rv=(w[3]-w[1])/2*.985
  const dish=(o,k)=>(p,v)=>{const t=p*Math.PI*2,r=.17*v,l=Math.max(0,v-.82)*.1+o,m0=r*Math.cos(t),m1=r*Math.sin(t);return [x-.06+m0*.95-l*.3,y+.022+(m0+.17)*.3+l*.95,z-.26-m1*k]}
  a.sheet(48,6,dish(.002,1),[1.02,1.02,.98],K.print,(p,v)=>[cu+ru*v*Math.sin(p*Math.PI*2),cv-rv*v*Math.cos(p*Math.PI*2)]);a.sheet(48,6,dish(-.006,1),[.6,.52,.12],K.ware)
  a.box(x-.13,x+.1,y,y+.012,z-.16,z-.36,[.04,.04,.045],K.ware)
  const vase=[[0,0],[.05,0],[.056,.03],[.066,.14],[.074,.24],[.077,.29],[.072,.325],[.05,.35],[.026,.363],[.019,.375],[.017,.44],[.021,.452],[.015,.453]],rows=[]
  for(let i=0;i<vase.length-1;i++)for(let j=0,n=i<2?1:i<7?5:2;j<n;j++)rows.push([0,1].map(e=>vase[i][e]+(vase[i+1][e]-vase[i][e])*j/n))
  rows.push(vase[vase.length-1])
  a.lathe(x-.02,y,z+.34,rows,[.6,.6,.44],K.ware,90,(t,p)=>{const f=(i,j,q)=>{const v=Math.sin(i*127.1+j*311.7+q*74.7)*43758.5453;return v-Math.floor(v)},c=Math.floor(p*22),leaf=f(Math.floor(p*30),Math.floor(t*17),1);return leaf<.12+.62*t?[.62+.3*f(c,3,2),.47+.2*f(c,3,2),.1]:[.5+.12*f(c,1,4),.6+.08*f(c,1,5),.46+.1*f(c,1,6)]})
  lamp(x-.28,z-.62,x-.06,z-.26);lamp(x-.27,z+.62,x,z+.34)
}
// 天井。屋根の折板、ラチス梁、耐火被覆の梁、銀色の風道、空調機。
function ceiling(a,h,roof){
  const lo=4.86,hi=5.46,x0=inner.x0+.05,x1=inner.x1-.05
  for(const [b,z0,z1,c] of [[a,inner.z0,drape,[.6,.63,.62]],[h,drape,inner.z1,[.2,.21,.22]]]){
    b.quad([inner.x0,roof,z0],[inner.x1,roof,z0],[inner.x1,roof,z1],[inner.x0,roof,z1],c)
    for(let z=z0+.1;z<z1;z+=.6)b.box(inner.x0,inner.x1,roof-.05,roof-.002,z,Math.min(z+.27,z1),c.map(v=>v*.86),K.matte,'t')
  }
  for(let z=shell.z0+1.0,i=0;z<shell.z1-.3;z+=1.808,i++){
    const b=z<drape?a:h
    if(Math.abs(z-drape)<.2)continue
    b.box(x0,x1,lo-.035,lo+.035,z-.03,z+.03,steel);b.box(x0,x1,hi-.035,hi+.035,z-.03,z+.03,steel)
    const n=16,s=(x1-x0)/n
    for(let j=0;j<n;j++)b.bar([x0+j*s,j%2?hi:lo,z],[x0+(j+1)*s,j%2?lo:hi,z],.03,.03,steel)
  }
  for(const x of [3.1,6.2,9.3,12.4]){a.box(x-.03,x+.03,hi+.02,hi+.09,inner.z0+.02,drape,steel);h.box(x-.03,x+.03,hi+.02,hi+.09,drape,inner.z1,steel)}
  for(const x of [4.7,10.5]){a.box(x-.1,x+.1,4.98,5.3,inner.z0+.02,drape,[.62,.52,.37]);h.box(x-.1,x+.1,4.98,5.3,drape,inner.z1,[.3,.26,.2])}
  // 吊りレール。
  for(const x of [2.2,5.6,8.9,12.7])a.box(x-.017,x+.017,4.42,4.46,inner.z0+.2,drape-.3,[.62,.63,.63])
  for(const z of [-32.6,-28.6,-24.6,-20.6])a.box(inner.x0+.1,inner.x1-.1,4.46,4.49,z-.015,z+.015,[.62,.63,.63])
  const duct=(b,p,r=.105)=>{
    const q=[];for(let i=0;i<p.length-1;i++)for(let j=0;j<6;j++){const t=j/6,A=p[Math.max(0,i-1)],B=p[i],C=p[i+1],D=p[Math.min(p.length-1,i+2)];q.push([0,1,2].map(e=>.5*(2*B[e]+(C[e]-A[e])*t+(2*A[e]-5*B[e]+4*C[e]-D[e])*t*t+(3*B[e]-A[e]-3*C[e]+D[e])*t*t*t)))}
    q.push(p[p.length-1]);b.tube(q,r,silver,K.metal,14)
  }
  const cassette=(b,x,z)=>{b.box(x-.42,x+.42,4.42,4.68,z-.42,z+.42,[.52,.53,.53]);b.box(x-.47,x+.47,4.38,4.42,z-.47,z+.47,[.86,.86,.84]);for(let i=-3;i<=3;i++)b.box(x-.2,x+.2,4.374,4.38,z+i*.055-.012,z+i*.055+.012,[.3,.31,.31]);for(const [p,q] of [[-.38,-.38],[.38,.38],[-.38,.38],[.38,-.38]])b.bar([x+p,4.68,z+q],[x+p,hi,z+q],.01,.01,silver)}
  for(const [x,z] of [[9.0,-30.6],[12.6,-30.6],[9.0,-22.4],[12.6,-22.4],[2.0,-31],[5.2,-31],[2.0,-25.4],[5.2,-25.4],[2.0,-19.8],[5.2,-19.8]])cassette(a,x,z)
  for(const [x,z] of [[2.2,-13.6],[12.4,-13.6]])cassette(h,x,z)
  for(const [x,z] of [[10.9,-29.2],[10.9,-21.2],[3.6,-28.2],[3.6,-22.4]]){
    a.box(x-.36,x+.36,4.66,4.96,z-.3,z+.3,[.3,.31,.32],K.metal)
    duct(a,[[x+.34,4.8,z],[x+.75,4.8,z],[x+1.0,4.72,z+.5],[x+.8,4.74,z+1.15],[x+1.25,4.8,z+1.7],[x+1.3,4.8,z+3.4]]);duct(a,[[x-.34,4.8,z],[x-.8,4.82,z+.1],[x-1.05,4.78,z-.6],[x-1.05,4.8,z-2.2]])
  }
  duct(h,[[3,4.82,-15.4],[5,4.82,-15.2],[7.5,4.8,-15.5],[10.5,4.82,-15.2],[12.8,4.82,-15.4]])
}
// 既設の外壁から、実寸の両扉の面だけを外す。軒、看板、隣棟の面は対象に入らない。
function openDoors(meshes){
  const base=meshes.find(m=>m.userData.label==='3-6-0')
  if(!base)return 0
  const p=base.geometry.attributes.position,index=base.geometry.index,I=index.array
  let count=0
  for(let i=0;i<I.length;i+=3){
    if(I[i]===I[i+1]||I[i+1]===I[i+2]||I[i]===I[i+2])continue
    let ok=true,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
    for(let j=0;ok&&j<3;j++){
      const k=I[i+j],[x,z]=toLocal(p.getX(k),p.getZ(k)),y=p.getY(k)
      ok=Math.abs(z-shell.z0)<.012&&y<doors.top+.02
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
    }
    if(!ok||y1-y0<2.9||![doors.entry,doors.exit].some(d=>Math.abs(x0-d[0])<.012&&Math.abs(x1-d[1])<.012))continue
    I[i+1]=I[i+2]=I[i];count++
  }
  if(count)index.needsUpdate=true
  return count
}
export function installHall({meshes,light,mobile}){
  openDoors(meshes)
  const art=drawArt(mobile),town=drawCities(mobile),rule=drawRule(),nights=new T.Texture()
  nights.flipY=false;nights.wrapS=T.RepeatWrapping;nights.anisotropy=8
  let closed=false
  const image=new Image()
  image.onload=()=>{if(!closed){nights.image=image;nights.needsUpdate=true}}
  image.src=nightLights
  const {solid,glass}=materials(light,{sheet:art.texture,town:town.texture,rule,nights})
  const shapes=build(art.uv,town.uv),parts=[]
  for(const [name,geometry,material] of [['手前の区画と天井',shapes.front,solid],['展示室の地球儀と都市パネル',shapes.hall,solid],['ガラス',shapes.glass,glass]]){
    const m=new T.Mesh(geometry,material)
    m.name='C09 '+name;m.userData.group=6
    m.position.set(origin[0],0,origin[1]);m.rotation.y=-Math.atan2(sine,cosine);m.updateMatrixWorld()
    if(material===glass)m.renderOrder=6
    meshes.push(m);parts.push(m)
  }
  return {
    floor:hallFloor,
    // 外からは扉越しに手前の区画だけが見える。展示室は、出口の幕の間から奥まで見通せる距離に限って描く。
    update(camera){
      const [x,z]=toLocal(camera.position.x,camera.position.z)
      const away=Math.hypot(Math.max(0,shell.x0-x,x-shell.x1),Math.max(0,shell.z0-z,z-shell.z1))
      const low=camera.position.y<5.7
      parts[0].visible=away<70;parts[1].visible=low&&away<24;parts[2].visible=low&&away<6
    },
    dispose(){
      closed=true;image.onload=null;image.removeAttribute('src')
      for(const t of [art.texture,town.texture,rule,nights])t.dispose()
    }
  }
}
