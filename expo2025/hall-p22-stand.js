import {FLOOR,stands,standAxes,screenPanel} from './hall-p22-plan.js'
import {seeded} from './hall-p22-form.js'
// ③ 金属管と二色性の色板を積んだ展示台。位置と列数は平面図、段と色は会期写真。
// 台の上の物は写真で形が分かったものを置き、どの台に載るかは未確認。
const {PI,cos,sin,max}=Math,[L,W]=standAxes,H=.35
export function displays(b,clear,prints,mobile){
  const rnd=seeded(77),black=[.045,.045,.05]
  for(const [index,s] of stands.entries()){
    const deck=FLOOR+H*s.rows,n=s.cells,at=(x,y,z)=>[s.p[0]+W[0]*x+L[0]*z,y,s.p[1]+W[1]*x+L[1]*z]
    const w=s.width/2,l=s.length/2,turn=Math.atan2(W[1],W[0]),X=[-w,0,w],Z=Array.from({length:n+1},(_,i)=>-l+s.length*i/n)
    const tube=(p,q,r=.0095)=>b.tube([at(...p),at(...q)],r,mobile?4:6)
    b.use([1,1,1],12,3)
    for(const x of X)for(const z of Z)tube([x,FLOOR,z],[x,deck,z])
    for(let j=0;j<=s.rows;j++){
      const y=FLOOR+.012+(H*s.rows-.012)*j/s.rows
      for(const x of X)tube([x,y,-l],[x,y,l]);for(const z of Z)tube([-w,y,z],[w,y,z])
      b.use(black,4,3);for(const x of X)for(const z of Z)b.box(at(x,y,z),[.021,.021,.021],turn);b.use([1,1,1],12,3)
    }
    // 内側で光る縦の細い灯
    b.use([1,.94,.72],1,3);for(let i=0;i<n;i++)for(const x of [-w*.5,w*.5])if((i+(x>0?1:0))%2===0)b.tube([at(x,FLOOR+.03,Z[i]+.03),at(x,deck-.03,Z[i]+.03)],.0065,4)
    b.use([.96,.93,.80],1,3)
    const plate=(points,hue)=>{clear.use([hue,1,1],20,3);clear.poly(points.map(p=>at(...p)))}
    for(let i=0;i<n;i++)for(let k=0;k<2;k++){
      const x0=X[k],x1=X[k+1],z0=Z[i],z1=Z[i+1]
      for(let j=0;j<=s.rows;j++){const y=FLOOR+.014+(H*s.rows-.014)*j/s.rows;plate([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],.13*j+.06*i+.21*k+index*.17)}
      for(let j=0;j<s.rows;j++){
        const y0=FLOOR+.02+H*j,y1=y0+H-.03
        if(k===0){plate([[0,y0,z0],[0,y0,z1],[0,y1,z1],[0,y1,z0]],.19*j+.31*i+index*.11);plate([[-w,y0,z0],[-w,y0,z1],[-w,y1,z1],[-w,y1,z0]],.23*j+.08*i+.4)}
        else plate([[w,y0,z0],[w,y0,z1],[w,y1,z1],[w,y1,z0]],.17*j+.12*i+.7)
        if(rnd()>.35)plate([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],.29*j+.2*k+index*.2)
      }
    }
    for(let k=0;k<2;k++)for(let j=0;j<s.rows;j++){const y=FLOOR+.02+H*j;plate([[X[k],y,l],[X[k+1],y,l],[X[k+1],y+H-.03,l],[X[k],y+H-.03,l]],.21*j+.5+.2*k)}
    if(s.top){
      // 上の透明な箱。背面だけ濃い板
      const top=deck+2*H
      b.use([1,1,1],12,3)
      for(const x of [-w,w])for(const z of Z)tube([x,deck,z],[x,top,z])
      for(const x of [-w,w])tube([x,top,-l],[x,top,l]);for(const z of Z)tube([-w,top,z],[w,top,z])
      b.use(black,4,3);for(const x of [-w,w])for(const z of Z)b.box(at(x,top,z),[.021,.021,.021],turn)
      clear.use([1,1,1],21,3)
      for(const x of [-w,w])clear.poly([at(x,deck,-l),at(x,deck,l),at(x,top,l),at(x,top,-l)]);for(const z of [-l,l])clear.poly([at(-w,deck,z),at(w,deck,z),at(w,top,z),at(-w,top,z)])
    }
    contents(b,prints,{index,at,deck,w,l,turn})
  }
  // 独立した薄い縦の画面
  const p=screenPanel.p,a=Math.atan2(L[1],L[0])
  b.use(black,4,3);b.box([p[0],1.10,p[1]],[screenPanel.half,1.0,.022],a);b.box([p[0],FLOOR+.012,p[1]],[screenPanel.half,.012,.17],a)
  prints.quad('epfl',[p[0]-W[0]*.026,1.62,p[1]-W[1]*.026],[L[0],0,L[1]],[0,1,0],.19,.063,[.95,.95,.95],[-W[0],0,-W[1]])
}
function contents(b,prints,{index,at,deck,w,l,turn}){
  const L3=[L[0],0,L[1]],W3=[W[0],0,W[1]],minus=v=>v.map(q=>-q),white=[1.3,1.31,1.32],dark=[.10,.10,.11]
  const line=(p,r,n=8)=>b.tube(p.map(q=>at(...q)),r,n)
  const round=(x,z,profile,sides=20)=>{const p=at(x,0,z);b.lathe(p[0],p[2],profile.map(([r,y])=>[r,y+deck]),sides)}
  if(index===0){
    // 探査機の質量分析器。透明な台、円筒の胴、上の金属球
    b.use([.85,1.0,1.02],4,3);round(0,0,[[.17,.012],[.17,.026],[0,.026]]);round(0,0,[[.12,.10],[.12,.125],[0,.125]])
    for(let i=0;i<3;i++){const a=2*PI*i/3;b.use([.62,.66,.70],12,3);line([[.14*cos(a),deck+.026,.14*sin(a)],[.09*cos(a),deck+.23,.09*sin(a)]],.012,6)}
    b.use([1.45,1.06,.42],4,3);round(0,0,[[.075,.03],[.075,.23],[.11,.24],[.11,.265],[.07,.275],[.07,.34],[0,.34]])
    b.use([.9,.55,.22],4,3);for(let i=0;i<6;i++){const a=2*PI*i/6;line([[.052*cos(a),deck+.34,.052*sin(a)],[.052*cos(a),deck+.43,.052*sin(a)]],.012,6)}
    b.use([1.5,1.24,.72],4,3);b.ball(at(0,deck+.53,0),.085,20)
  }else if(index===1){
    // 骨の模型と黒い切断装置、束ねた配線
    b.use([1.65,.92,.52],0,3);line([[-.10,deck+.10,-.52],[-.08,deck+.26,-.44],[-.03,deck+.37,-.31]],.035,10);line([[-.03,deck+.37,-.31],[.0,deck+.36,-.18],[.02,deck+.27,-.02]],.072,12)
    b.use([1.7,1.28,.86],0,3);b.ball(at(-.02,deck+.37,-.29),.078,14,[1,.86,1])
    b.use(dark,4,3);b.box(at(.0,deck+.30,.16),[.075,.07,.16],turn);line([[0,deck+.23,.16],[0,deck+.02,.16]],.035,10);line([[0,deck+.06,.16],[0,deck+.06,-.45]],.020,8)
    b.use([.55,.56,.58],4,3);b.box(at(.0,deck+.26,.40),[.085,.10,.075],turn)
    for(let i=0;i<9;i++){b.use(i%4===0?[.9,.08,.06]:i%4===1?[.1,.62,.28]:[.82,.83,.84],0,3);const q=(i-4)*.014;line([[q,deck+.35,.30],[q*1.6,deck+.47-.008*i,.42],[q*2+.02,deck+.33,.56],[q,deck+.05,.60]],.0055,5)}
    b.use(dark,4,3);b.box(at(-w-.055,deck-.06,.05),[.05,.035,.16],turn)
    for(const [z,c] of [[-.02,[1,.10,.07]],[.12,[.08,.78,.26]]]){b.use(c,1,3);const p=at(-w-.055,0,z);b.lathe(p[0],p[2],[[.018,deck-.025],[.018,deck-.013],[0,deck-.012]],14)}
    prints.quad('laser',at(-w*.42,deck+.012,.06),L3,W3,.30,.137,[.92,.95,.93],[0,1,0])
  }else if(index===2){
    // 金色の小片で覆った球を吊り、背後の黒い画面に粒の塊を映す
    b.use([.012,.013,.02],1,3);b.poly([at(w*.80,deck+.03,-l+.04),at(w*.80,deck+.03,l-.04),at(w*.80,deck+.66,l-.04),at(w*.80,deck+.66,-l+.04)])
    for(const [z,y,r] of [[-.33,.33,.072],[.10,.44,.060],[.40,.30,.066]]){
      b.use([1.5,1.18,.52],12,3);b.ball(at(-.02,deck+y,z),r*.94,14)
      for(let i=0;i<46;i++){const e=Math.asin(1-2*(i+.5)/46),a=i*2.39996,d=[cos(e)*cos(a),sin(e),cos(e)*sin(a)],o=at(-.02,deck+y,z).map((v,k)=>v+d[k]*r),u=[-sin(a),0,cos(a)],v=[-sin(e)*cos(a),cos(e),-sin(e)*sin(a)],h=r*.19;b.use([1.6+.3*(i%2),1.32,.68],4,3);b.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>o.map((m,k)=>m+(u[k]*p+v[k]*q)*h)),d)}
      b.use([.6,.6,.62],4,3);line([[-.02,deck+y+r,z],[-.02,deck+.70,z]],.0022,4)
    }
    for(let i=0;i<80;i++){const a=i*2.39996,r=.105*Math.sqrt(i/80);b.use(i%3?[.95,.42,.22]:[1,.78,.60],1,3);b.box(at(w*.80-.006,deck+.36+r*sin(a),.06+r*cos(a)),[.003,.005,.005],turn)}
    b.use([1,.55,.26],1,3);line([[w*.80-.006,deck+.46,.06],[w*.80-.006,deck+.655,.075]],.0035,4)
    prints.quad('qubits',at(-w*.36,deck+.012,0),L3,W3,.24,.156,[.92,.95,.93],[0,1,0])
  }else if(index===3){
    // 柔らかい輪を段状に積んだ装置
    for(let i=0;i<5;i++){b.use(i%2?[1.55,.56,.48]:[1.5,1.47,1.40],0,3);const R=.135-.016*i,y=deck+.07+i*.105;b.tube(Array.from({length:24},(_,k)=>{const a=2*PI*k/24;return at(R*cos(a),y,R*sin(a))}),.050-.004*i,10,true)}
    b.use([1.35,.86,.30],0,3);b.ball(at(0,deck+.60,0),.045,12)
  }else if(index===4){
    // 低い台の上に支柱で立つ横長の画面
    b.use(dark,4,3);for(const z of [-.12,.12])line([[0,deck,z],[0,1.72,z]],.020,8);b.box(at(-.05,1.62,0),[.030,.30,.52],turn)
    b.use([.20,.23,.26],1,3);b.poly([at(-.082,1.37,-.49),at(-.082,1.37,.49),at(-.082,1.82,.49),at(-.082,1.82,-.49)],minus(W3))
    for(const z of [-.24,.24]){
      // 並んだ2枚の弧状の像。題字は読めないため載せない
      for(let i=0;i<4;i++){b.use([.45+.1*i,.47+.1*i,.50+.1*i],1,3);const p=[];for(let k=0;k<=12;k++){const a=.2+1.1*k/12;p.push(at(-.084,1.42+(.10+.05*i)*sin(a)*1.6,z-.2+(.10+.05*i)*cos(a)*1.7))}b.tube(p,.006,4)}
      b.use([.86,.80,.22],1,3);b.box(at(-.084,1.52,z+.10),[.003,.05,.018],turn)
    }
  }else if(index===5){
    // 首のない胴体に着せた暗色の上衣と、手旗
    b.use([.16,.17,.18],15,3);const p=at(0,0,0),shape=[[.125,.03],[.140,.16],[.150,.34],[.165,.46],[.120,.55],[.055,.585]]
    b.lathe(p[0],p[2],shape.map(([r,y])=>[r,y+deck]),22,.72);b.use([.72,.55,.40],0,3);b.lathe(p[0],p[2],[[.050,deck+.575],[.046,deck+.64],[0,deck+.645]],16)
    b.use([.15,.16,.17],15,3);for(const s of [-1,1])line([[0,deck+.49,s*.155],[-.02,deck+.33,s*.205],[-.055,deck+.15,s*.19]],.040,10)
    b.use([.72,.72,.74],4,3);line([[-.16,deck+.01,.12],[-.16,deck+.55,.10]],.0045,5)
    const o=at(-.163,deck+.45,.10),q=(z,y)=>[o[0]-L[0]*z,o[1]+y,o[2]-L[1]*z]
    b.use([1.35,.06,.07],0,3);b.poly([q(0,-.085),q(.17,-.085),q(.17,.085),q(0,.085)],minus(W3));b.use([1.6,1.6,1.6],0,3)
    for(const [a,h] of [[.052,.017],[.017,.052]]){const f=(z,y)=>{const r=q(z,y);return [r[0]-W[0]*.002,r[1],r[2]-W[1]*.002]};b.poly([f(.085-a,-h),f(.085+a,-h),f(.085+a,h),f(.085-a,h)],minus(W3))}
  }else if(index===6){
    // 白い協働ロボット。関節に灰色の輪と緑の灯
    b.use(white,4,3);round(0,.18,[[.085,.012],[.085,.10],[.070,.13],[0,.13]])
    const j=[[0,deck+.13,.18],[0,deck+.20,.18],[-.02,deck+.36,.36],[-.02,deck+.60,.24],[-.02,deck+.58,-.02],[-.02,deck+.46,-.12]]
    line(j.slice(0,3),.052,14);line(j.slice(2,4),.045,14);line(j.slice(3,5),.043,14);line(j.slice(4),.034,12)
    for(const i of [1,2,3,4]){b.use(white,4,3);b.ball(at(...j[i]),i<3?.070:.058,16);b.use([.35,.36,.38],4,3);const [x,y,z]=j[i];line([[x-.075,y,z],[x-.062,y,z]],.050,14);b.use([.16,.92,.50],1,3);b.tube(Array.from({length:18},(_,k)=>{const a=2*PI*k/18;return at(x-.077,y+.046*sin(a),z+.046*cos(a))}),.004,4,true)}
    b.use([.05,.18,.28],0,3);line([[.05,deck+.16,.20],[.07,deck+.38,.42],[.05,deck+.62,.27],[.04,deck+.62,.0]],.007,5)
    // 左端の縦画面
    b.use(dark,4,3);b.box(at(w*.55,deck+.35,l-.19),[.018,.32,.165],turn)
    prints.quad('inveel',at(w*.55-.021,deck+.35,l-.19),L3,[0,1,0],.155,.30,[1,1,1],minus(W3))
  }else if(index===8){
    // 赤い飛行前の保護覆いと金属球
    const o=[0,-.12]
    b.use([.80,.92,.92],4,3);b.ball(at(o[0],deck+.20,o[1]),.105,22);round(...o,[[.060,.012],[.060,.10],[0,.10]])
    b.use([1.25,.05,.17],4,3);for(const s of [-1,1]){b.poly([at(.13,deck+.012,o[1]+.02*s),at(.02,deck+.012,o[1]+.19*s),at(.02,deck+.36,o[1]+.19*s),at(.13,deck+.36,o[1]+.02*s)]);b.box(at(.075,deck+.375,o[1]+.105*s),[.07,.010,.085],turn+.55*s)}
    b.use([.72,.74,.78],4,3);line([[.13,deck+.01,o[1]],[.13,deck+.41,o[1]]],.014,10);for(const y of [.08,.19,.30])line([[.02,deck+y,o[1]+.19],[-.03,deck+y,o[1]+.23]],.011,8)
  }
}
