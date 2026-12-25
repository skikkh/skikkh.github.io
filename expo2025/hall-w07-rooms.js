// W07 館内の造形。順路は入口通路、搭乗ロビー、昇降機5基、展望広間、緊急通路、退避ポッド、退出口。
// 寸法は棟の実測外周と公称18×8 mの画面、施工写真の透視から割り出した。根拠と残差は調査/返却に置く。
import {builder,chamfer,eight,front,mix,mul,GLOSS,LIT} from './hall-w07-kit.js'

const {abs,cos,sin,tan,PI,max,min}=Math
export const F=.05,D=.4,C=13.5
export const doors=[C-5,C,C+5]
// 昇降機の中心。奇数番が前列、偶数番が後列。前面はどれも長辺に直交する向き。
export const lifts=[[14.35,3.55],[18.45,7.55],[11.15,11.55],[15.25,15.55],[7.95,19.55]]
const flank=(i,a,b)=>[lifts[i][0]+a*1.923,lifts[i][1]+b*1.923]
export const partitions=[[flank(4,1,-1),flank(3,-1,1)],[flank(3,-1,-1),flank(2,1,1)],[flank(2,1,-1),flank(1,-1,1)],[flank(1,-1,-1),flank(0,1,1)],[[7.95,22.2],[7.95,22.74]],[[14.35,.42],[14.35,.9]]]
export const rows=[56.6,58.4,60.2,62,63.8]
export const escapes=[59.3,62.9]
export const deck=u=>u<42.4?F:u<46.8?mix(F,D,(u-42.4)/4.4):D
export const slope=u=>u>58.4?D:u>54.2?mix(F,D,(u-54.2)/4.2):F
const cargo=[[44.2,9.9,1.15,.5,.72],[44.3,9.92,1.05,.46,.68,.55],[45.8,10.4,1.1,.52,.75],[47.2,9.8,1.2,.55,.78],[47.25,9.82,1.1,.48,.72,.6],[49.1,10.4,1.05,.5,.7],[50.2,9.9,1.1,.55,.74],
  [44.1,15,1.2,.55,.78],[45.5,15.6,1.05,.48,.7],[46.9,14.9,1.15,.52,.72],[46.95,14.92,1.05,.46,.68,.57],[48.4,15.6,1.2,.56,.78],[49.9,15,1.1,.5,.72],[50.6,16.1,.95,.45,.66]]
const barrels=[[45.1,11.6],[48.3,11.65],[48.95,11.35],[44.7,16.35],[47.8,16.55],[50.7,11.7]]
export const railRuns=[[9.35,42.7,51.3],[12.65,42.7,51.3],[14.35,42.7,51.3],[17.65,42.7,51.3]]

const white=[.8,.815,.825],orange=[.93,.52,.06],blue=[.05,.33,.63],navy=[.035,.1,.38],silver=[.5,.52,.55],coal=[.022,.024,.03]

function entry(b,art){
  const st=(s,y,t)=>{const [u,v]=front(s,t);return [u,y,v]}
  const poly=[[.13,.41],[-1.87,4.16],[.07,5.2],[18.6,5.2],[18.6,.34],[.2,.34]]
  b.frame(st)
  b.floor([.76,.78,.8],poly,F,GLOSS);b.floor([.7,.71,.72],poly,3.45)
  b.wall(white,[3.95,.34],[18.6,.34],F,3)
  b.wall(white,[.07,5.2],[18.6,5.2],F,3,[[16.23,17.83,2.5]])
  b.wall(white,[18.6,.34],[18.6,5.2],F,3.45)
  for(const [t,i]of [[.34,1],[5.2,-1]]){
    const l=i>0?3.95:.07
    b.face([.74,.755,.765],[[l,3,t],[18.6,3,t],[18.6,3.45,t+i*.56],[l,3.45,t+i*.56]])
    b.box([1.9,1.92,1.96],(l+18.6)/2,3.425,t+i*.6,18.6-l,.02,.06,LIT)
    b.box([1.9,1.92,1.96],(l+18.6)/2,3.415,t+i*1.75,17.9-l,.03,.17,LIT)
    for(let k=0;k<3;k++)b.box(coal,(l+18.6)/2,3.435,t+i*(1.12+k*.085),16.2-l,.012,.03)
    for(let s=4.4;s<18.4;s+=1.95){
      b.box([1.75,1.77,1.82],s,F,t+i*.006,.018,2.95,.01,LIT)
      b.face([1.75,1.77,1.82],[[s-.009,3,t+i*.01],[s+.009,3,t+i*.01],[s+.009,3.44,t+i*.55],[s-.009,3.44,t+i*.55]],LIT)
      b.box([1.6,1.62,1.68],s,3.438,t+i*1.5,.018,.01,1.85,LIT)
    }
  }
  b.box([.36,.37,.39],10.4,F,1.42,16.2,.004,.05)
  // 右奥の青い戸枠。壁の厚みを抜けると搭乗ロビー。
  for(const s of [16.3,17.9])b.wall([.45,.48,.52],[s,5.2],[s,5.75],F,2.5)
  b.floor([.4,.42,.46],[[16.3,5.2],[17.9,5.2],[17.9,5.75],[16.3,5.75]],2.5)
  b.floor([.2,.2,.32],[[16.3,5.2],[17.9,5.2],[17.9,5.75],[16.3,5.75]],F,GLOSS)
  for(const s of [16.17,18.03])b.box(blue,s,F,5.15,.26,2.72,.1)
  b.box(blue,17.1,2.5,5.15,1.6,.27,.1)
  for(const s of [16.29,17.91])b.box([1.8,1.85,1.95],s,F,5.09,.022,2.45,.02,LIT)
  b.box([1.8,1.85,1.95],17.1,2.49,5.09,1.62,.022,.02,LIT)
  b.frame((u,y,v)=>[u,y,v])
  for(const [p,at,last]of [[b.plane(front(0,.34),[-.4694,.88298]),s=>s,18.5],[b.plane(front(18.6,5.2),[.4694,-.88298]),s=>18.6-s,16.0]]){
    const x0=at(3.98),x1=at(last)
    p.rect(orange,(x0+x1)/2,1.98,abs(x1-x0),.52,.025,.025)
    for(const s of [7.3,13.2]){
      const x=at(s)
      p.plate(blue,chamfer(x,.55,.98,2.5,.1),.05,.05)
      for(const [m,n]of [[-.38,.72],[.38,.72],[-.38,2.88],[.38,2.88]])p.rect(coal,x+m,n,.075,.045,.056)
      p.rect([.86,.87,.88],x,1.86,1.55,.93,.22,.16,undefined,[.62,.63,.65])
      p.print([1.2,1.2,1.2],x,1.91,1.45,.82,.226,art.welcome)
      p.print([1,1,1],x,1.05,.84,.079,.057,art.goic)
    }
    p.print([.975,.985,.99],at(10.2),1.18,1.62,.4,.004,art.relief)
  }
  const end=b.plane(front(18.6,0),[.88298,.4694]),gray=[.2,.215,.235]
  end.rect(gray,2.05,F,2.9,3.35,.04,.04)
  for(const [x,y,w,h]of [[2.05,1.75,2.9,.008],[1.05,.9,.008,2.5],[3.05,.9,.008,2.5]])end.rect(coal,x,y,w,h,.045)
  end.rect([.86,.87,.88],2.05,2,1.95,1.14,.2,.16,undefined,[.6,.61,.63]);end.print([1.2,1.2,1.2],2.05,2.05,1.83,1.03,.206,art.welcome)
}

function lift(b,art,[u,v],i){
  const R=2.72,L=2*R*tan(PI/8),ring=eight(u,v,R)
  for(let k=0;k<8;k++){
    const p=ring[k],q=ring[(k+1)%8],door=k===3||k===7
    b.wall(k%2?[.125,.1,.41]:[.145,.115,.47],p,q,F,4.6,door?[[L/2-.65,L/2+.65,2.25]]:[])
    const a=(k+1)*PI/4,face=b.plane([u+R*cos(a),v+R*sin(a)],[-sin(a),cos(a)])
    if(!door){
      const dark=[.075,.06,.3],pale=[.2,.16,.58]
      face.plate(dark,[[-.27,2.35],[0,1.85],[.27,2.35],[0,2.85]],.008)
      face.plate(pale,[[-1.02,F],[-.55,F],[-.3,.75],[-.62,1.5],[-1.02,1.5]],.008);face.plate(pale,[[1.02,.4],[1.02,1.75],[.72,1.45],[.72,.7]],.008)
      face.plate(dark,[[-1.02,3.6],[-.62,3.6],[-.62,4.1],[-.2,4.1],[-.2,4.6],[-1.02,4.6]],.008);face.plate(pale,[[.35,3.4],[1.02,3],[1.02,4.2],[.35,4.2]],.008)
    }
  }
  b.floor([.02,.02,.05],ring,4.6)
  // 角の光柱。短い発光面を黒い受けで区切って上へ重ねる。
  for(let k=0;k<8;k++){
    const a=(k+.5)*PI/4,r=2.98
    const post=b.plane([u+r*cos(a),v+r*sin(a)],[-sin(a),cos(a)])
    post.rect(coal,0,F,.5,7.7,.08,.3)
    for(let j=0;j<8;j++){
      post.rect([.2,.19,.5],0,.2+j*.96,.26,.78,.125,.05);const y=.21+j*.96;b.face([[1.25,1.22,1.62],[1.25,1.22,1.62],[.46,.43,.98],[.46,.43,.98]],[post.at(-.12,y,.131),post.at(.12,y,.131),post.at(.12,y+.75,.131),post.at(-.12,y+.75,.131)],LIT);post.rect([.05,.05,.08],0,1.02+j*.96,.54,.1,.16,.08)
    }
  }
  const [low,top,soffit]=[eight(u,v,3.1,7.72),eight(u,v,3.1,8.5),eight(u,v,2.62,8)]
  for(let k=0;k<8;k++){
    const j=(k+1)%8
    b.face([.13,.12,.36],[low[k],low[j],top[j],top[k]]);b.face([.4,.44,.82],[low[k],low[j],soffit[j],soffit[k]])
  }
  b.floor([.02,.02,.05],eight(u,v,3.1),8.5);b.floor([.15,.07,.62],eight(u,v,2.62),7.99,LIT)
  for(const d of [-.34,.24])b.face([1.5,.24,.2],[[u-1+d,7.97,v+.2+d],[u-1.35+d,7.97,v-.12+d],[u-1.02+d,7.97,v-.42+d]],LIT)
  const west=b.plane([u-R,v],[0,-1])
  west.rect(coal,0,2.45,2,1.14,.2,.16);west.print([1.22,1.22,1.22],0,2.48,1.92,1.08,.206,art['gate'+(i+1)])
  for(const m of [-.5,.5])west.rect([1.5,1.45,1.8],m,2.38,.12,.02,.16,.05,LIT)
  for(const m of [-1,1])for(const n of [-1,1])west.plate([.2,.17,.55],[[m*.12,4.05+n*.08],[m*.2,4.05+n*.03],[m*.42,4.05+n*.3],[m*.34,4.05+n*.35]],.01)
  for(const m of [-.69,.69])west.rect(silver,m,F,.08,2.24,.03,.05)
  west.rect(silver,0,2.25,1.46,.07,.03,.05)
  west.plate([.2,.18,.5],chamfer(.9,1.05,.15,.85,.03),.07,.07)
  const pink=[1.08,.1,.55],y=F+.015
  b.floor(pink,[[u-2.82,v-.55],[u-2.82,v-1.15],[u-3.2,v-1.25],[u-3.85,v-.62],[u-3.85,v-.28],[u-3.55,v-.28],[u-3.55,v+.28],[u-3.85,v+.28],[u-3.85,v+.62],[u-3.2,v+1.25],[u-2.82,v+1.15],[u-2.82,v+.55]],y,LIT)
}

function lobby(b,art){
  const c=[.13,.1,.43],pale=[.175,.145,.53],wall=front(-2.6,5.75),far=front(22.7,5.75)
  const plan=[wall,[24.2,.42],[24.2,22.74],far]
  b.floor([.14,.1,.44],plan,F,GLOSS,lifts.map(([u,v])=>eight(u,v,2.7)));b.floor([.01,.01,.024],plan,9.8)
  b.wall(c,wall,far,F,9.8,[[18.9,20.5,2.5]])
  b.wall(c,wall,[24.2,.42],F,9.8);b.wall(c,far,[24.2,22.74],F,9.8)
  b.wall([.07,.06,.24],[24.2,.42],[24.2,22.74],F,9.8,doors.map(v=>[v-.42-.8,v-.42+.8,2.5]))
  for(let u=-4;u<24;u+=1.3){
    const l=max(.42,.42+(wall[0]-u)/.5316)
    if(22.7-l>.5)b.box([.03,.03,.055],u,9.42,(l+22.74)/2,.09,.36,22.74-l)
  }
  for(const v of [4.9,11.6,18.3]){
    const l=max(-4.8,wall[0]-.5316*(v-.42))+.1
    b.box([.035,.035,.06],(l+24.2)/2,9.05,v,24.2-l,.2,.16)
    for(let u=l+1;u<21;u+=3.4){
      b.rod(coal,[u,9,v+.35],[u,8.62,v+.35],.075,8);b.rod([1.5,1.2,2.1],[u,8.61,v+.35],[u,8.6,v+.35],.055,8)
    }
  }
  for(const [p,q]of partitions){b.wall(c,p,q,F,4.6);b.wall(c,[p[0]+.08,p[1]+.02],[q[0]+.08,q[1]+.02],F,4.6)}
  const p=b.plane(front(0,5.75),[-.4694,.88298])
  const spread=(h,k,o)=>p.plate(k,[[-2.45-h*.1,1.5],[-2.2,1.5-h],[4.9,1.5-h],[5.2,1.28-h],[7,1.28-h],[7.3,1.5-h],[14.7,1.5-h],[15.1+h,1.9-h],[15.1+h,4.6+h],[14.7,5+h],[9.6,5+h],[9.3,5.25+h],[-2.3,5.25+h]],o)
  spread(.14,coal,.02);spread(.06,c,.028)
  for(const [i,s]of [.45,6.2,11.95].entries()){
    p.rect([.05,.05,.09],s,1.75,5.66,3.16,.05)
    if(i===1)p.print([1.24,1.24,1.24],s,1.8,5.55,3.05,.056,art.board)
    else{
      const l=s-2.775,r=s+2.775
      b.face([[-2.775,-1.52,4],[2.775,-1.52,4],[2.775,1.52,4],[-2.775,1.52,4]],[p.at(l,1.8,.056),p.at(r,1.8,.056),p.at(r,4.85,.056),p.at(l,4.85,.056)],[-4,0])
    }
  }
  for(const s of [.4,4.4,9.1,13.4])p.plate(pale,[[s-1.3,F],[s+.9,F],[s+.25,1.12],[s-.75,1.12]],.01)
  p.plate(pale,[[2,6.4],[5.2,6.4],[7.6,9.6],[3.2,9.6]],.01);p.plate(pale,[[10,6],[13,6],[12,9.6],[8.8,9.6]],.01)
  p.rect([.08,.07,.27],5.2,F,.34,1.02,.26,.25);p.rect([.02,.02,.06],5.2,.4,.05,.52,.27)
  const end=b.plane([0,.42],[-1,0])
  end.plate(pale,[[-12.2,2.2],[-9.4,F],[-7.1,F],[-7.1,3.4],[-9.6,5.6],[-12.2,3.7]],.01)
  // 画面に沿う床の番号。前面の番号と一対になる。
  for(let i=0;i<5;i++){
    const s=-1.75+i*4.08,[u,v]=front(s,7.45),R=.66,y=F+.015
    b.floor([1.08,.1,.55],eight(u,v,R),y,LIT)
    const [l,d,r,t]=art['mark'+(i+1)],h=.46
    b.face([1.22,.115,.62],[[u-h,y+.004,v+h],[u-h,y+.004,v-h],[u+h,y+.004,v-h],[u+h,y+.004,v+h]],undefined,[[l,d],[r,d],[r,t],[l,t]])
  }
  for(const i of [1,3]){const [u,v]=lifts[i];b.floor([.42,.3,.92],eight(u-5.2,v,.72),F+.015,LIT)}
  lifts.forEach((q,i)=>lift(b,art,q,i))
}

function cabin(b,art,[u,v],index){
  const R=2.5,L=R*tan(PI/8),y0=F
  b.floor([.7,.735,.77],eight(u,v,R),F,GLOSS)
  const ring=(a,z,c,y,kind,n=8,skip=()=>false)=>{
    for(let k=0;k<n;k++){
      if(skip(k))continue
      const p=(k+.5)*2*PI/n,q=(k+1.5)*2*PI/n,e=1/cos(PI/n)
      b.face(c,[[u+a*e*cos(p),y,v+a*e*sin(p)],[u+a*e*cos(q),y,v+a*e*sin(q)],[u+z*e*cos(q),y,v+z*e*sin(q)],[u+z*e*cos(p),y,v+z*e*sin(p)]],kind)
    }
  }
  ring(.72,1.08,[.05,.2,.56],F+.012);b.floor([.9,.5,.06],[[u-.42,v-.12],[u-.2,v-.34],[u+.2,v-.34],[u+.2,v-.12]],F+.012)
  for(const s of [-1,1]){
    b.floor([.035,.037,.045],[[u+s*2.72,v-.65],[u+s*2.3,v-.65],[u+s*2.3,v-1],[u+s*1.62,v-1],[u+s*1.62,v+.55],[u+s*1.9,v+.9],[u+s*2.72,v+.65]],F+.012)
    for(const n of [-1,1]){
      b.floor([.88,.47,.05],[[u+s*2.42,v+n*1.02],[u+s*1.72,v+n*1.72],[u+s*1.25,v+n*1.62],[u+s*1.95,v+n*1.02]],F+.012)
      for(let j=0;j<4;j++)b.box([.88,.5,.06],u+s*1.42,F+.01,v+n*(.26+j*.12),.32,.003,.055)
    }
    b.floor([.055,.06,.075],[[u+s*1.02,v-2.38],[u+s*.1,v-2.38],[u+s*.3,v-1.92],[u+s*.85,v-1.92]],F+.012)
  }
  for(let k=0;k<8;k++){
    const a=(k+1)*PI/4,p=b.plane([u+R*cos(a),v+R*sin(a)],[sin(a),-cos(a)]),door=k===3||k===7
    const lean=(x,h)=>p.at(x*(1-.2*h),2.95+.42*h,.5*h)
    b.face(white,[lean(-L,0),lean(L,0),lean(L,1),lean(-L,1)])
    if(!door){
      p.around(white,-L,L,y0,2.95,[0,1.48,1.56,1.08],0,.17)
      p.screen(0,1.48,1.56,1.08,0,.13,1,[.72,.745,.78],.17,k*1.93+index*7)
      const trim=chamfer(0,1.41,1.7,1.22,.19),hole=chamfer(0,1.48,1.56,1.08,.17)
      trim.forEach((m,i)=>{const n=(i+1)%8;b.face([.86,.875,.89],[p.at(...m,.004),p.at(...trim[n],.004),p.at(...hole[n],.035),p.at(...hole[i],.035)])})
      p.plate(navy,[[-.41,.3],[.41,.3],[.41,1.14],[.28,1.27],[-.28,1.27],[-.41,1.14]],.012)
      p.rect([.86,.87,.89],0,.36,.17,.27,.02);p.rect([.72,.25,.07],0,.39,.11,.21,.024)
      for(const [m,n]of [[-.6,.35],[.6,.35]]){p.rect([.88,.89,.9],m,n+.07,.05,.07,.01);p.rect(coal,m,n,.05,.07,.01)}
      for(let j=0;j<9;j++){
        const h=.2+j*.068
        b.face([.29,.31,.35],[lean(-.68,h),lean(.68,h),lean(.68,h+.031),lean(-.68,h+.031)].map((q,i)=>[q[0]-.006*cos(a),q[1]-.006,q[2]-.006*sin(a)]))
      }
    }else{
      p.around(white,-L,L,y0,2.95,[0,y0,1.3,2.2],0,0)
      for(const m of [-.69,.69])p.rect(silver,m,F,.08,2.24,.035,.035)
      p.rect(silver,0,2.25,1.46,.08,.035,.035)
      for(const m of [-.65,.65])b.face([.44,.46,.5],[p.at(m,F,0),p.at(m,2.25,0),p.at(m,2.25,-.24),p.at(m,F,-.24)])
      b.face([.44,.46,.5],[p.at(-.65,2.25,0),p.at(.65,2.25,0),p.at(.65,2.25,-.24),p.at(-.65,2.25,-.24)])
      b.face([.09,.09,.13],[p.at(-.65,F+.01,0),p.at(.65,F+.01,0),p.at(.65,F+.01,-.24),p.at(-.65,F+.01,-.24)])
      if(k===3){
        // 上げ戸の下端だけが開口上部に残る。
        p.rect(white,0,2.1,1.3,.15,-.1,.05);p.rect(blue,0,2.1,.8,.15,-.094);p.rect(orange,0,2.1,.13,.15,-.09)
        for(const m of [-.88,.88])p.plate([.86,.87,.89],chamfer(m,1.2,.17,.75,.04),.085,.085,undefined,[.66,.68,.71])
        p.rect([.84,.85,.87],0,2.56,.42,.13,.12,.12)
      }else{
        p.plate([.1,.105,.125],[[-.68,2.38],[.68,2.38],[.74,2.52],[.74,2.94],[-.74,2.94],[-.74,2.52]],.045,.04)
        p.print([1.2,1.2,1.2],0,2.5,.27,.27,.05,art.exit)
        for(const m of [-.52,-.28,.28,.52])p.rect([.85,.87,.9],m,2.48,.12,.1,.05)
        for(const m of [-.52,.52])p.rect([.85,.87,.9],m,2.78,.08,.08,.05)
        for(const s of [-1,1]){
          const m=u+R+.24
          b.box(white,m+.33,F+.02,v+s*.69,.64,2.18,.045);b.box(navy,m+.12,F+.3,v+s*.664,.17,1.6,.008)
          for(const h of [.22,1.72])for(let j=0;j<4;j++)for(let i=0;i<3;i++)b.box(coal,m+.36+j*.055,F+h+i*.09,v+s*.664,.028,.06,.008)
          b.rod(silver,[m+.56,1.05,v+s*.66],[m+.56,1.05,v+s*.6],.012,6);b.rod(silver,[m+.56,1.05,v+s*.6],[m+.44,1.05,v+s*.6],.012,6)
        }
      }
    }
    const out=.79
    for(const s of [-1,1])p.plate(navy,[[s*L,.3],[s*.88,.3],[s*.88,.75],[s*(out+.02),.85],[s*(out+.02),1.36],[s*.93,1.5],[s*.93,2.22],[s*(out+.02),2.36],[s*(out+.02),2.74],[s*.87,2.9],[s*L,2.9]],.018)
    if(!door||k===7&&false){
      p.rect([.76,.78,.8],0,F,2*L-.09,.22,.1,.1);p.rect([.55,1.35,1.55],0,.272,2*L-.09,.018,.09,.09,LIT)
    }
  }
  ring(1.27,2,[.8,.815,.83],3.4);ring(1.98,2.02,[.12,.42,1.7],3.385,LIT);ring(1.7,1.745,coal,3.394,undefined,24,k=>[11,12,23,0].includes(k))
  const [low,top]=[eight(u,v,1.27,3.4),eight(u,v,1,4.1)]
  for(let k=0;k<8;k++){const j=(k+1)%8;b.face([.035,.038,.05],[low[k],low[j],top[j],top[k]])}
  b.fan(top.map(q=>[q[0]-u,q[2]-v,2]),top.map(q=>[q[0],4.05,q[2]]),top.map(q=>[q[0],q[2]]),[-4,0])
  for(let k=0;k<4;k++){
    const a=PI/4+k*PI/2
    for(const [m,n]of [[-.09,-.09],[.09,-.09],[-.09,.09],[.09,.09],[0,0]])b.box(coal,u+1.52*cos(a)+m,3.388,v+1.52*sin(a)+n,.05,.006,.05)
    b.rod([.6,.62,.65],[u+1.86*cos(a+.39),3.392,v+1.86*sin(a+.39)],[u+1.86*cos(a+.39),3.385,v+1.86*sin(a+.39)],.085,14)
  }
}

export const hallA=[24.4,41.6,C-6.9,C+6.9]
function terminal(b){
  const [l,r,n,f]=hallA,H=4.1,c=[.1,.125,.43],panel=[.13,.16,.52],inner=[.07,.085,.3]
  const plan=[[l,n],[r,n],[r,f],[l,f]]
  b.floor([.05,.06,.27],plan,F,GLOSS);b.floor([.022,.026,.08],plan,H)
  const sides=[28,33.5,39],views=[C-2.5,C+2.5],cut=(m)=>[m-1.475,m+1.475,2.79,1.16]
  b.wall(c,[l,n],[r,n],F,H,sides.map(u=>cut(u-l)));b.wall(c,[l,f],[r,f],F,H,sides.map(u=>cut(u-l)))
  const gate=doors.map(v=>[v-n-.8,v-n+.8,2.6])
  b.wall(c,[r,n],[r,f],F,H,[...gate,...views.map(v=>cut(v-n))]);b.wall(c,[l,n],[l,f],F,H,gate)
  function unit(p,x,w,k){
    const o=.2
    p.around(panel,x-w/2,x+w/2,.12,3.95,[x,1.16,2.95,1.63],o,.2)
    for(const [m,y,e,h]of [[x-w/2,.12,0,3.83],[x+w/2,.12,0,3.83]])b.face(panel,[p.at(m,y,o),p.at(m,y+h,o),p.at(m,y+h,0),p.at(m,y,0)])
    p.screen(x,1.16,2.95,1.63,o,.33,0,[.19,.225,.66],.2,k)
    for(const [y,h]of [[3.36,.5],[.2,.42]]){
      p.rect([.24,.29,1.24],x,y,2.02,h,o+.006,0,LIT);p.plate(inner,chamfer(x,y+(y>1?.1:-.06),1.78,h-.06,.09),o+.045,.03)
    }
    for(const s of [-1,1])for(const y of [.24,2.98])for(let i=0;i<5;i++)p.rect([.012,.014,.04],x+s*(w/2-.23),y+i*.155,.2,.085,o+.006)
    for(const s of [-1,1]){
      p.rect([.2,.24,1.1],x+s*(w/2+.1),.12,.2,3.86,.012,0,LIT);p.rect([.95,1.05,2.2],x+s*(w/2+.035),.12,.05,3.86,.1,.05,LIT)
    }
  }
  const near=b.plane([0,n],[-1,0]),away=b.plane([0,f],[1,0]),ahead=b.plane([r,0],[0,-1])
  sides.forEach((u,i)=>{unit(near,-u,3.5,i*6);unit(away,u,3.5,40+i*6)})
  views.forEach((v,i)=>unit(ahead,-v,3.08,80+i*5))
  for(const v of doors){
    for(const s of [-1,1]){
      b.wall([.05,.06,.2],[r,v+s*.8],[42,v+s*.8],F,2.6);b.wall([.05,.06,.2],[24.2,v+s*.8],[l,v+s*.8],F,2.5)
      b.box([.03,.035,.12],42.02,F+.02,v+s*.755,.72,2.45,.045);b.rod(silver,[42.28,1.05,v+s*.7],[42.28,1.3,v+s*.7],.014,6)
    }
    b.floor([.05,.06,.2],[[r,v-.8],[42,v-.8],[42,v+.8],[r,v+.8]],2.6);b.floor([.05,.06,.2],[[24.2,v-.8],[l,v-.8],[l,v+.8],[24.2,v+.8]],2.5)
    b.floor([.05,.06,.24],[[24.2,v-.8],[l,v-.8],[l,v+.8],[24.2,v+.8]],F,GLOSS);b.floor([.09,.05,.1],[[r,v-.8],[42,v-.8],[42,v+.8],[r,v+.8]],F)
    ahead.rect([.045,.055,.2],-v,2.6,1.76,.09,.03,.03)
  }
  // 八角の輪と8本の灯。光は天井面とほぼ面一。
  const u=34.1,lit=[.66,.78,1.85],a=eight(u,C,.88),z=eight(u,C,1.28)
  for(let k=0;k<8;k++){
    const j=(k+1)%8
    b.face(lit,[a[k],a[j],z[j],z[k]].map(([m,o])=>[m,H-.02,o]),LIT)
    const t=k*PI/4,at=(q,w)=>[u+q*cos(t)-w*sin(t),H-.02,C+q*sin(t)+w*cos(t)]
    const shape=[at(1.92,-.27),at(1.92,.27),at(5.95,.49),at(6.2,.33),at(6.2,-.33),at(5.95,-.49)]
    b.face([.05,.06,.18],shape.map(([m,y,o])=>[u+(m-u)*1.012,H-.012,C+(o-C)*1.012]));b.face(lit,shape,LIT)
    const d=t+PI/8
    for(const w of [-.045,.045])b.face(coal,[[2.3,w-.018],[4.1,w-.018],[4.1,w+.018],[2.3,w+.018]].map(([q,w])=>[u+q*cos(d)-w*sin(d),H-.01,C+q*sin(d)+w*cos(d)]))
    b.rod(coal,[u+2*cos(d),H-.004,C+2*sin(d)],[u+2*cos(d),H-.02,C+2*sin(d)],.13,16)
  }
  const outline=(x,z,w,h,y,c)=>{
    const o=chamfer(x,z-h/2,w,h,.3),i=chamfer(x,z-h/2+.09,w-.18,h-.18,.26)
    for(let k=0;k<8;k++){const j=(k+1)%8;b.face(c,[o[k],o[j],i[j],i[k]].map(([m,n])=>[m,y,n]))}
  }
  for(const x of [27,39.4])for(const s of [-1,1]){outline(x,C+s*5,3,2,F+.012,[.3,.33,.86]);outline(x,C+s*5,3,2,H-.008,[.15,.18,.55])}
  for(const s of [-1,1])b.box([.008,.009,.016],27.4,H-.015,C+s*2.6,4.6,.012,.8)
}

function passage(b,art){
  const [l,r,n,f]=[42,52,C-6.9,C+6.9],H=5.6,c=[.5,.4,.39],panel=[.72,.56,.53],dark=[.03,.024,.026]
  b.floor([.17,.145,.15],[[l,n],[r,n],[r,f],[l,f]],F);b.floor([.03,.02,.022],[[l,n],[r,n],[r,f],[l,f]],H)
  b.wall(c,[l,n],[l,f],F,H,doors.map(v=>[v-n-.8,v-n+.8,2.6]))
  b.wall([.2,.13,.14],[l,n],[r,n],F,H);b.wall([.2,.13,.14],[l,f],[r,f],F,H)
  b.wall(c,[r,n],[r,f],F,H,doors.map(v=>[v-n-.75,v-n+.75,2.75,D]))
  const cuts=[l,42.4,46.8,r+.6],bands=[[n,doors[0]+.9],[C-.9,C+.9],[doors[2]-.9,f]]
  for(const [p,q]of bands)for(let i=1;i<cuts.length;i++){
    const [m,o]=[cuts[i-1],cuts[i]],e=i===3?[doors.find(v=>v>p&&v<q)-.75,doors.find(v=>v>p&&v<q)+.75]:[p,q]
    if(i<3)b.face([.24,.2,.2],[[m,deck(m),p],[o,deck(o),p],[o,deck(o),q],[m,deck(m),q]])
    else{
      b.face([.24,.2,.2],[[m,D,p],[r,D,p],[r,D,q],[m,D,q]]);b.face([.18,.15,.16],[[r,D,e[0]],[o,D,e[0]],[o,D,e[1]],[r,D,e[1]]])
    }
    for(const v of [p,q])if(v>n+.1&&v<f-.1&&i>1){
      const x=min(o,r)
      b.face([.19,.15,.15],[[m,F,v],[x,F,v],[x,deck(x),v],[m,deck(m),v]]);b.box([1.6,.2,.09],(m+x)/2,F+.012,v+(v===p?-.02:.02),x-m,.03,.02,LIT)
    }
  }
  for(const [v,a,z]of railRuns){
    for(const h of [.38,.68,.98])for(const [p,q]of [[a,46.8],[46.8,z]])b.rod([.32,.28,.28],[p,deck(p)+h,v],[q,deck(q)+h,v],h>.9?.025:.013,6)
    for(let u=a;u<=z+.01;u+=1.43)b.rod([.3,.26,.26],[u,deck(u),v],[u,deck(u)+.98,v],.02,6)
  }
  for(const v of [C-2.5,C+2.5])for(let u=43.3;u<51.5;u+=1.85)for(const s of [-1,1])b.floor([.07,.055,.06],chamfer(u,v+s*.8-.55,1.2,1.1,.2),F+.012)
  for(const [u,v,w,h,d,y=0]of cargo){
    const k=[.56,.45,.43],o=F+y+.03
    b.box(k,u,o,v,w,h*.72,d);b.box([.66,.53,.5],u,o+h*.72,v,w+.07,h*.24,d+.07);b.box([.5,.4,.39],u,o+h*.96,v,w-.14,.02,d-.14)
    for(const s of [-1,1]){b.box([.42,.33,.32],u+s*w*.36,o,v,.07,h*.74,d+.045);b.box([.3,.24,.24],u+s*w*.24,o+h*.6,v,.1,.12,d+.09)}
  }
  for(const [u,v]of barrels){
    b.rod([.58,.46,.44],[u,F,v],[u,F+.88,v],.285,18)
    for(const h of [.03,.3,.58,.86])b.rod([.66,.52,.5],[u,F+h,v],[u,F+h+.035,v],.3,18)
    b.rod([.75,.68,.66],[u,F+.36,v],[u,F+.54,v],.288,18,.288,false);b.box([.62,.5,.48],u,F+.88,v,.34,.03,.1)
  }
  for(const [p,s]of [[b.plane([0,n],[-1,0]),-1],[b.plane([0,f],[1,0]),1]]){
    for(const u of [44.1,48]){
      const x=s*u
      p.plate(panel,chamfer(x,2.35,2.75,2.55,.16),.09,.09)
      for(let i=0;i<6;i++)p.plate(dark,[[x-1.05+i*.37,3.75],[x-.83+i*.37,3.75],[x-.95+i*.37,4.65],[x-1.17+i*.37,4.65]],.096)
      p.rect(dark,x,2.5,.8,.2,.096);p.rect(panel,x,2.55,.64,.1,.1)
      for(let i=0;i<4;i++)p.plate(dark,eight(x-.85+i*.3,3.2,.085),.097)
    }
    for(const u of [42.35,46.05,50.1]){
      const x=s*u
      p.plate(c,[[x-.2,1.5],[x+.2,1.5],[x+.2,2.9],[x+.29,3.1],[x+.29,4.3],[x+.2,4.5],[x+.2,5.3],[x-.2,5.3],[x-.2,4.5],[x-.29,4.3],[x-.29,3.1],[x-.2,2.9]],.14,.14)
      for(let i=0;i<17;i++)if(i!==8)p.rect(i===5?[1.7,.5,.12]:dark,x,1.65+i*.21,.2,.11,.146,0,i===5?LIT:undefined)
    }
    // 進行方向は奥の壁側。左右の壁で見る人から見た向きが逆になる。
    for(let i=0;i<3;i++){const x=s*(46.9+i*.62);p.plate([.86,.6,.56],[[x-.17*s,1.5],[x-.17*s,1.86],[x+.17*s,1.68]],.01)}
  }
  const end=b.plane([r,0],[0,-1])
  end.rect(c,-C,3.3,13.8,1.5,.3,.3)
  end.plate(c,[[-f,4.8],[-n,4.8],[-n,5.55],[-f,5.55]],.12,.12)
  for(const v of doors){
    const x=-v
    end.plate(panel,[[x-1.05,3],[x+1.05,3],[x+1.05,4.55],[x+.75,4.85],[x-.75,4.85],[x-1.05,4.55]],.55,.55)
    end.rect(dark,x,3.36,1.6,.94,.61,.06);end.print([1.25,1.25,1.25],x,3.39,1.52,.86,.616,art.warning)
    for(const y of [3.06,4.42])for(let i=0;i<5;i++)end.plate(dark,[[x-.6+i*.25,y],[x-.47+i*.25,y],[x-.41+i*.25,y+.22],[x-.54+i*.25,y+.22]],.556)
    for(const s of [-1,1]){
      end.rect(panel,x+s*.9,D,.3,2.6,.14,.14);end.rect([1.75,.62,.16],x+s*.79,1.25,.035,.6,.16,.03,LIT)
      b.wall([.26,.19,.19],[r,v+s*.75],[r+.6,v+s*.75],D,2.75)
    }
    b.floor([.26,.19,.19],[[r,v-.75],[r+.6,v-.75],[r+.6,v+.75],[r,v+.75]],2.75)
  }
  for(const v of [C-2.5,C+2.5]){
    end.rect([.2,.14,.14],-v,D,2.75,2.7,.05,.05)
    for(let i=1;i<6;i++)end.rect(dark,-v,D+i*.45,2.75,.014,.056)
    for(const s of [-1,1]){end.rect(panel,-v+s*1.42,D,.14,2.8,.12,.12);for(let i=0;i<4;i++)end.rect(dark,-v+s*1.18,D+.35+i*.52,.05,.36,.058)}
    end.rect(panel,-v,3.1,2.98,.14,.12,.12)
  }
  for(const v of [8.2,11.8,15.2,18.8])for(let u=43;u<51;u+=2.7)b.box([2,.24,.12],u+.8,H-.05,v+.25*sin(u),1.7,.03,.045,LIT)
}

export const pod=[52.6,66.2,C-6.5,C+6.5]
function capsule(b,art){
  const [l,r,n,f]=pod,c=[.36,.33,.4],panel=[.42,.385,.46],dark=[.03,.026,.038],glow={c:[2,.62,.72],w:.055}
  const plan=[[l,n],[r,n],[r,f],[l,f]],gold=[.8,1.12,.3]
  b.floor([.15,.135,.17],plan,D)
  b.wall(c,[l,n],[l,f],D,5.6,doors.map(v=>[v-n-.75,v-n+.75,2.75]))
  b.wall(c,[l,n],[r,n],D,2.9,escapes.map(u=>[u-l-.6,u-l+.6,2.6]));b.wall(c,[l,f],[r,f],D,2.9)
  for(const s of [-1,1]){
    const at=(o,y,u)=>[u,y,s<0?n+o:f-o],band=(k,o,y,p,q)=>b.face(k,[at(o,y,l),at(o,y,r),at(p,q,r),at(p,q,l)])
    band(panel,0,2.9,.45,3.12);band(c,.45,3.12,.45,3.42)
    for(let u=l+.7;u<r-.4;u+=1.15)b.box(dark,u,3.13,s<0?n+.452:f-.452,.012,.27,.006)
    // 斜めの窓、折れ梁、天井の窓を、中央の幅3 mの梁へつなぐ。
    const lean=(x,h,o)=>{const t=h/2.8;return at(mix(.45,2.65,t)+o*.62,mix(3.42,5.15,t)-o*.78,x)}
    b.pierced(c,[[l,0],[r,0],[r,2.8],[l,2.8]],[[53.5,58.9],[59.9,65.3]].map(([a,z])=>[[a,.32],[z,.32],[z-.75,2.5],[a+.75,2.5]]),lean,.34,panel,glow)
    const roof=(x,h,o)=>{const t=h/2.35;return at(mix(2.65,5,t)+o*.17,mix(5.15,5.55,t)-o*.98,x)}
    b.pierced(c,[[l,0],[r,0],[r,2.35],[l,2.35]],[[53.8,58.6],[60.2,65]].map(([a,z])=>[[a,.42],[z,.42],[z-.2,2.1],[a+.2,2.1]]),roof,.34,panel,glow)
    for(const [p,q,y,h,k]of [[-.5,2.3,3.2,6.3,0],[2.3,6.5,6.3,7,9]])b.face([[l*.62,k,0],[r*.62,k,0],[r*.62,k+3.2,0],[l*.62,k+3.2,0]],[at(p,y,l-.1),at(p,y,r+.4),at(q,h,r+.4),at(q,h,l-.1)],[-4,0])
    for(const u of [l+.45,59.4,65.75]){
      b.box(panel,u,2.92,s<0?n+.34:f-.34,.55,.5,.4)
      b.rod(dark,at(1.3,4.02,u),at(1.34,3.99,u),.17,14)
    }
  }
  b.box([.17,.15,.2],(l+r)/2,5.42,C,r-l,.16,3)
  for(const u of [54.2,57,59.4,62.2,64.8]){
    b.box(dark,u,5.41,C,.012,.012,3)
    for(const s of [-1,1])b.rod(dark,[u+.6,5.42,C+s*1.05],[u+.6,5.4,C+s*1.05],.14,14)
  }
  // 前面。上段5枚と下段5枚の窓の先に、公称18×8 mの画面を離して置く。
  const lead=(x,y,o)=>[r-.24*max(0,y-2.05)-o,y,C+x]
  const outer=s=>[[s*4.5,2.42],[s*6,2.42],[s*6.12,2.75],[s*5.05,4.62],[s*4.5,4.62]]
  const pane=(a,z,y,h,p=0,q=0)=>[[a+.14,y],[z-.14,y],[z,y+.14],[z+q,h-.14],[z+q-.14,h],[a+p+.14,h],[a+p,h-.14],[a,y+.14]]
  const holes=[pane(-1.85,1.85,2.42,4.75),pane(2.35,4.15,2.42,4.75,0,-.15),pane(-4.15,-2.35,2.42,4.75,.15,0),outer(1),outer(-1),
    pane(-1.72,1.72,1.28,1.95),pane(2.15,3.75,1.28,1.95),pane(-3.75,-2.15,1.28,1.95),pane(4.4,5.85,1.28,1.95),pane(-5.85,-4.4,1.28,1.95)]
  b.pierced(c,[[-6.5,D],[6.5,D],[6.5,3.1],[6.05,3.42],[3.85,5.15],[1.5,5.55],[-1.5,5.55],[-3.85,5.15],[-6.05,3.42],[-6.5,3.1]],holes,lead,.3,panel,glow)
  for(const x of [2.1,4.32])for(const s of [-1,1]){
    b.face(panel,[lead(s*x-.1,2.05,.08),lead(s*x+.1,2.05,.08),lead(s*x*.98+.1,5,.08),lead(s*x*.98-.1,5,.08)])
    for(const y of [2.6,3.6])b.box([.85,.42,.08],r-.24*(y-2.05)-.095,y,C+s*x,.01,.09,.07)
  }
  const nose=b.plane([r,0],[0,-1])
  for(const s of [-1,1])nose.rect(dark,-C+s*.75,.66,1.2,.36,.02)
  nose.rect([1.9,.35,.4],-C,D+.05,12.4,.035,.06,.05,LIT)
  b.face([[-9,-2.9,3],[9,-2.9,3],[9,5.1,3],[-9,5.1,3]],[[70.6,.35,4.5],[70.6,.35,22.5],[70.6,8.35,22.5],[70.6,8.35,4.5]],[-4,0])
  for(const v of [4.5,22.5])b.wall([.012,.012,.02],[r+.4,v],[70.6,v],.3,8.4)
  b.floor([.012,.012,.02],[[r+.2,4.5],[70.6,4.5],[70.6,22.5],[r+.2,22.5]],.3);b.floor([.012,.012,.02],[[r-1,4.5],[70.6,4.5],[70.6,22.5],[r-1,22.5]],8.4)
  // 立ち見の手すり。中央通路側は下へ曲げ、床まで鎖を垂らす。
  for(const u of rows)for(const s of [-1,1]){
    const a=C+s*1.18,z=C+s*5.1,h=D+1.08
    b.rod(gold,[u,h,a+s*.13],[u,h,z],.032,10);b.rod(gold,[u,h,a+s*.13],[u,h-.04,a+s*.03],.032,8);b.rod(gold,[u,h-.04,a+s*.03],[u,h-.17,a],.032,8)
    for(let j=0;j<4;j++){const v=a+s*(.45+j*1.2);b.rod([.38,.39,.43],[u,D,v],[u,h,v],.019,8)}
    for(let j=0;j<15;j++){
      const y=h-.19-j*.06,k=j%2?.016:.004
      b.rod([.85,.5,.12],[u-.016+k,y,a-.012+k],[u-.016+k,y-.06,a-.012+k],.0055,4);b.rod([.85,.5,.12],[u+.016-k,y,a+.012-k],[u+.016-k,y-.06,a+.012-k],.0055,4)
    }
    b.box(gold,u,D+.01,(a+z)/2,.13,.004,abs(z-a)+.5)
    for(let j=0;j<8;j++)for(const q of [.42,.92]){
      const v=a+s*(.2+j*.57)
      b.floor(dark,[[u+q-.16,v-.09],[u+q+.16,v+.12],[u+q+.16,v+.3],[u+q-.16,v+.09]],D+.012)
    }
  }
  for(let u=l+.7;u<r-.5;u+=.95){b.box(dark,u,D+.01,C,.5,.004,.2);for(const s of [-1,1])b.box([.62,.6,.68],u+.25,D+.01,C+s*.48,.1,.004,.3)}
  for(const [p,x,s]of [[b.plane([0,n],[-1,0]),u=>-u,-1],[b.plane([0,f],[1,0]),u=>u,1]])for(const u of escapes){
    const m=x(u)
    for(const i of [-1,1]){
      p.plate(panel,[[m+i*.62,D],[m+i*.98,D],[m+i*.98,2.35],[m+i*.72,2.78],[m,2.78],[m,2.6],[m+i*.62,2.6]],.26,.26);p.plate([1.9,1.2,.86],chamfer(m+i*.8,1.62,.09,.26,.02),.3,.04,LIT)
    }
    if(s>0){
      p.rect([.6,.22,.05],m,D,1.24,2.2,.03,.03);p.rect(dark,m,D,.014,2.2,.036);p.print([1.24,1.22,1.18],m,2.86,1,.19,.47,art.hatch)
    }else{
      b.wall([.4,.17,.07],[u-.6,n],[u-.6,n-.2],D,2.6);b.wall([.4,.17,.07],[u+.6,n],[u+.6,n-.2],D,2.6);b.floor([.3,.14,.08],[[u-.6,n],[u+.6,n],[u+.6,n-.2],[u-.6,n-.2]],2.6)
    }
    p.plate([.85,.42,.08],chamfer(m+1.22,D+.35,.22,.95,.03),.05,.05)
  }
  const back=b.plane([l,0],[0,1])
  for(const s of [-1,1]){
    back.rect([.93,.52,.06],C+s*1.16,D+.02,.74,2.28,.06,.05);back.rect([.6,.32,.05],C+s*1.16,D+.2,.52,1.9,.064);back.rect(silver,C+s*1.42,D+.98,.05,.24,.1,.04)
    back.rect(dark,C+s*2.75,D,2.1,2.35,.02)
    for(let i=0;i<14;i++)back.rect([.1,.09,.12],C+s*2.75,D+.1+i*.16,2.02,.05,.05,.03)
    for(const v of doors)back.rect(panel,v+s*.86,D,.2,2.55,.08,.08)
  }
  for(const v of doors)back.rect(panel,v,2.75,1.92,.2,.08,.08)
  for(let i=0;i<8;i++)back.rect(dark,n+.9+i*1.6,3.25,.012,2.2,.004)
}

export const quay=[52.3,65,4.45,6.8]
function arrival(b){
  const [l,r,n,f]=quay,c=[.2,.205,.225],H=3.05
  const cuts=[l,54.2,58.4,r]
  for(let i=1;i<4;i++){const [a,z]=[cuts[i-1],cuts[i]];b.face([.21,.21,.23],[[a,slope(a),n],[z,slope(z),n],[z,slope(z),f],[a,slope(a),f]])}
  b.floor([.05,.052,.06],[[l,n],[r,n],[r,f],[l,f]],H)
  b.wall(c,[l,n],[r,n],F,H,[[.15,1.85,2.6]]);b.wall(c,[l,f],[r,f],F,H,escapes.map(u=>[u-l-.6,u-l+.6,2.6,D]))
  b.wall(c,[l,n],[l,f],F,H);b.wall(c,[r,n],[r,f],F,H)
  for(const v of [n+.09,f-.09]){
    if(v<5)b.rod(silver,[54.35,slope(54.35)+.85,v],[58.4,D+.85,v],.02,8)
    else b.rod(silver,[54.35,slope(54.35)+.85,v],[58.3,D+.85,v],.02,8)
  }
  for(let u=53.4;u<r;u+=2.4)b.box([1.6,1.55,1.42],u,H-.03,(n+f)/2,1.2,.025,.08,LIT)
  for(const u of escapes)for(const s of [-1,1])b.box([.55,.23,.07],u+s*.62,D+.02,f-.34,.045,2.16,.6)
  for(const u of [52.45,54.15])b.wall([.12,.125,.14],[u,3.98],[u,n],F,2.6)
  b.floor([.12,.125,.14],[[52.45,3.98],[54.15,3.98],[54.15,n],[52.45,n]],2.6);b.floor([.15,.15,.16],[[52.45,3.98],[54.15,3.98],[54.15,n],[52.45,n]],F)
}

// 庇の下から像の背中側へ出る通路。既設の庇・舗装には重ねず、写真にある仕切りと案内だけを足す。
// 橙色の仕切りは、角の壁との間に約1.6 mの出口を残して始まる。
export const screen=[43.6,55.1,-1.5]
function porch(b,art){
  const dark=[.045,.047,.055],[l,r,v]=screen
  const end=b.plane([55.2,0],[0,-1])
  end.rect(dark,-1.26,0,5.5,4.4,.02,.12);end.print([1,1,1],-1.95,.82,4,2.222,.026,art.arrival)
  for(let i=0;i<15;i++)end.plate([.3,.235,.1],[[-3.8+i*.25,.42],[-3.7+i*.25,.42],[-3.5+i*.25,.72],[-3.6+i*.25,.72]],.026)
  const side=b.plane([42.87,0],[0,1]),mark=[.27,.28,.3]
  side.rect(dark,2.02,0,3.98,5.4,.03,.02);side.print([1,1,1],1.27,3,2.24,.84,.036,art.terminal)
  const head=(x,m)=>side.plate(m,[[x,1.82],[x+1.02,2.97],[x+1.02,2.4],[x+.52,1.82],[x+1.02,1.24],[x+1.02,.67]],.036)
  head(.36,mark);head(1.2,mark);head(2.04,mark)
  for(const [x,y,w,h]of [[1,0,.012,2.36],[2.26,0,.012,2.36],[1.63,2.36,1.27,.012]])side.rect([.01,.01,.012],x,y,w,h,.04)
  for(const x of [1.08,2.1])side.rect([.01,.01,.012],x,1.84,.2,.07,.05,.02)
  for(let u=l;u<=r;u+=.41){
    b.box([.6,.34,.05],u+.14,.12,v,.27,4.05,.05);b.box([.44,.24,.035],u+.34,.12,v+.03,.05,4.05,.035);b.rod([.09,.09,.1],[u+.14,4.17,v],[u+.14,4.35,v],.018,6)
  }
  for(const y of [4.24,4.37])b.rod([.08,.08,.09],[l-.02,y,v],[r+.1,y,v],.028,8)
  b.box([.1,.1,.11],(l+r)/2,.02,v,r-l+.1,.08,.1)
  for(const u of [48.6,52.6])b.rod([1.5,1.4,1.2],[u,5.5,2.2],[u,5.48,2.2],.09,12)
}

const ambient={
  entry:{fill:[.5,.5,.5],lamps:[1.5,4.8,8.1,11.4,14.7,17.6].map(s=>{const [u,v]=front(s,2.8);return [u,3.1,v,5.4,[.48,.48,.47]]})},
  lobby:{fill:[.1,.09,.3],lamps:[...[-.2,6.2,12].map(s=>{const [u,v]=front(s,7.3);return [u,3.4,v,8.5,[.62,.55,1.5]]}),...lifts.map(([u,v])=>[u-3.7,1.6,v,3.9,[.55,.55,1.15]]),[22.8,3.6,4,6.5,[.12,.12,.5]],[22.8,3.6,13.5,6.5,[.12,.12,.5]],[11.8,3.4,20.5,5.5,[.12,.12,.5]],[3,8.4,14,11,[.24,.15,.9]]]},
  cabins:{fill:[.44,.48,.54],lamps:lifts.flatMap(([u,v])=>[[u,3.1,v,4.4,[.6,.67,.78]],[u,.5,v,2.9,[.06,.17,.22]]])},
  terminal:{mirror:[34.1,4.08,C,7.2],fill:[.12,.14,.4],lamps:[[34.1,3.6,C,10.5,[.42,.52,1.45]],...[28,33.5,39].flatMap(u=>[[u,2.2,C-5.9,4.8,[.3,.36,1.25]],[u,2.2,C+5.9,4.8,[.3,.36,1.25]]]),[40.6,2.4,C-2.5,4.6,[.3,.36,1.25]],[40.6,2.4,C+2.5,4.6,[.3,.36,1.25]]]},
  passage:{fill:[.31,.045,.038],lamps:[...[43.8,47.2,50.4].flatMap(u=>[[u,4.9,C-4.7,6.2,[1.15,.12,.07]],[u,4.9,C+4.7,6.2,[1.15,.12,.07]]]),...doors.map(v=>[50.6,3.3,v,3.8,[1.05,.2,.13]]),[46.5,4.6,C,6,[.7,.05,.1]]]},
  pod:{fill:[.24,.055,.1],lamps:[...[55.6,59.4,63.2].flatMap(u=>[[u,3.9,C-4.6,5.6,[1.15,.14,.2]],[u,3.9,C+4.6,5.6,[1.15,.14,.2]]]),[65,1,C-3.6,4.6,[1,.16,.18]],[65,1,C+3.6,4.6,[1,.16,.18]],[58,4.9,C,7,[.36,.14,.55]],[64.4,3.8,C,6,[.5,.24,.8]]]},
  arrival:{fill:[.42,.42,.43],lamps:[53.4,56.4,60,63.4].map(u=>[u,2.8,5.6,4.6,[.6,.58,.53]])},
  porch:{fill:[.03,.03,.03],outside:1,lamps:[[48.6,5.2,2.2,6.5,[.3,.27,.21]],[52.6,5.2,2.2,6.5,[.3,.27,.21]]]}
}
export function rooms(parent,light,{map,area}){
  const make=(name,label,fn)=>{const b=builder(parent,light,label,map,ambient[name]);fn(b);return b.finish()}
  return {
    entry:make('entry','入口通路',b=>entry(b,area)),
    lobby:make('lobby','搭乗ロビー',b=>lobby(b,area)),
    cabins:make('cabins','軌道昇降機',b=>lifts.forEach((q,i)=>cabin(b,area,q,i))),
    terminal:make('terminal','展望広間',b=>terminal(b)),
    passage:make('passage','緊急通路',b=>passage(b,area)),
    pod:make('pod','退避ポッド',b=>capsule(b,area)),
    arrival:make('arrival','退出口',b=>arrival(b)),
    porch:make('porch','庇下の出口',b=>porch(b,area))
  }
}
