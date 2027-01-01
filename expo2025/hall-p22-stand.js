import {FLOOR,stands,standAxes,screenPanel,shelves,shelfStock,shopVent,counter,tubes} from './hall-p22-plan.js'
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
    prints.quad('fake',at(-.0815,1.868,0),L3,[0,1,0],.36,.0202,[.95,.95,.95],minus(W3))
    for(const [k,z] of [['input',-.09],['made',.39]])prints.quad(k,at(-.092,1.783,z),L3,[0,1,0],.085,.0238,[.95,.95,.95],minus(W3))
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

// 売店。11本の柱に円い棚を通し、上に白い球の灯を載せる。棚の高さと品は写真で見えた5本が実測、残りは推定。
// 品は形と色だけを置き、銘柄・値札・絵柄は写真で読めないため付けない。
export function shopFittings(b,mobile){
  const rnd=seeded(41),white=[.95,.935,.88],kraft=[.80,.66,.40],red=[.70,.065,.075],entry=tubes.shop.a,{abs,sqrt,atan2,hypot}=Math
  shelves.forEach(([u,v],index)=>{
    // 品は戸口へ向けて並べる。x は戸口から見た右、z は手前
    const l=hypot(entry[0]-u,entry[1]-v),f=[(entry[0]-u)/l,(entry[1]-v)/l],s=[f[1],-f[0]],turn=atan2(s[1],s[0])
    const at=(x,z)=>[u+s[0]*x+f[0]*z,v+s[1]*x+f[1]*z],box=(x,y,z,h,color,a=0)=>{const p=at(x,z);b.use(color,0,5);b.box([p[0],y+h[1],p[1]],h,turn+a)}
    const round=(x,z,y,color,profile,sides=mobile?7:11)=>{const p=at(x,z);b.use(color,0,5);b.lathe(p[0],p[1],profile.map(([r,h])=>[r,y+h]),sides)}
    b.use(white,4,5);b.lathe(u,v,[[.034,FLOOR],[.034,FLOOR+.014],[.0185,FLOOR+.016],[.0185,2.21]],mobile?8:12)
    b.use([1,.97,.88],25,5);b.ball([u,2.30,v],.098,mobile?16:26)
    const bottle=(x,z,y,dark)=>{
      round(x,z,y,dark?[.045,.060,.035]:[.66,.085,.12],[[.036,0],[.0375,.012],[.0375,.155],[.031,.182],[.0135,.212],[.0135,.226]])
      round(x,z,y,dark?[.52,.40,.16]:[.60,.055,.09],[[.0148,.214],[.0148,.284],[0,.285]],mobile?6:8);round(x,z,y,[.93,.91,.86],[[.0382,.050],[.0382,.118]])
    }
    // 小さな牛の置物。4本脚・胴・頭だけの簡単な形に斑を付ける
    const cow=(x,z,y,a,k,dark)=>{
      const p=at(x,z),q=turn+a,c=Math.cos(q),e=sin(q),g=(i,h,j,half,color)=>{b.use(color,0,5);b.box([p[0]+(i*c-j*e)*k,y+h*k,p[1]+(i*e+j*c)*k],half.map(o=>o*k),q)},pale=[.93,.91,.87],spot=dark?[.05,.045,.05]:[.33,.17,.09]
      g(0,.062,0,[.050,.026,.024],pale);g(.062,.086,0,[.020,.018,.017],spot);if(!mobile){g(-.018,.070,0,[.020,.020,.0255],spot);g(.026,.058,0,[.012,.014,.0255],spot)}
      for(const i of [-.036,.036])g(i,.018,0,[.008,.018,.021],pale)
    }
    // 透明な袋に入った小物の山。色の異なる小片を重ねる
    const heap=(y,q,count,colors)=>{for(let i=0;i<count;i++){const a=i*2.39996,r=q*.80*sqrt((i+.5)/count),p=[u+r*cos(a),v+r*sin(a)],h=.020+.018*rnd(),up=.052*(1-r/q)*(i%3);b.use(colors[i%colors.length],0,5);b.box([p[0],y+up+h,p[1]],[.026+.012*rnd(),h,.017+.010*rnd()],a*1.7)}}
    shelfStock[index].forEach(([top,q,kind],level)=>{
      // 天板と、薄い下面の縁
      b.use(white,0,5);b.lathe(u,v,[[0,top-.026],[q-.004,top-.026],[q,top-.022],[q,top-.003],[q-.003,top],[0,top]],mobile?20:32);b.use(white,4,5);b.lathe(u,v,[[.034,top-.060],[.034,top-.026]],8)
      const row=(count,gap,z=.09)=>Array.from({length:count},(_,i)=>[(i-(count-1)/2)*gap,z*(1-.18*abs(i-(count-1)/2))])
      if(kind==='white')for(const [x,z] of row(4,.125))bottle(x,z,top,true)
      else if(kind==='wine'){for(const [i,[x,z]] of row(4,.118).entries())bottle(x,z,top,i<2);bottle(.06,-.12,top,false)}
      else if(kind==='rose')for(const [x,z] of row(2,.150,.07))bottle(x,z,top,false)
      else if(kind==='kraft')for(const s of [-1,1]){box(s*.092,top,.05,[.084,.070,.062],kraft,s*.05);box(s*.092,top+.1402,.05,[.018,.0012,.064],[.66,.52,.29],s*.05)}
      else if(kind==='cup')for(const [x,z] of [...row(4,.115,.12),[-.08,-.12],[.09,-.10]]){round(x,z,top,[.94,.92,.87],[[.038,0],[.041,.006],[.041,.098],[.036,.099],[.034,.085],[0,.084]]);round(x,z,top,red,[[.0415,.030],[.0415,.066]])}
      else if(kind==='red'){
        // 赤い小箱の積み重ね、赤い円錐、立てた絵札2枚
        box(-.155,top,.07,[.050,.050,.045],red,.1);box(-.150,top+.1,.07,[.032,.028,.030],[.62,.05,.07],-.2);box(-.055,top,.09,[.052,.043,.040],[.75,.09,.09],.05)
        round(.085,.08,top,red,[[.068,0],[.070,.012],[.008,.192],[0,.195]],mobile?9:16)
        for(const [x,a] of [[-.02,.16],[.185,-.18]]){box(x,top,-.05,[.080,.088,.004],[.93,.86,.76],a);box(x-.03,top+.05,-.044,[.016,.040,.004],red,a);box(x+.034,top+.03,-.044,[.012,.026,.004],[.62,.46,.30],a)}
      }else if(kind==='album'){box(.0,top,.02,[.112,.104,.010],[.72,.78,.66],.06);box(.005,top+.018,.033,[.088,.050,.003],[.90,.86,.80],.06);box(.02,top+.03,.037,[.040,.022,.002],[.72,.30,.30],.06);box(-.13,top,.05,[.055,.014,.050],[.86,.80,.62],.3)}
      else if(kind==='card'){box(-.13,top,.07,[.040,.040,.034],[.92,.90,.86],.2);for(const [x,z,a,c] of [[.0,.0,.1,[.88,.72,.66]],[.115,.05,-.25,[.80,.83,.78]]]){box(x,top,z,[.070,.076,.005],[.93,.91,.86],a);box(x,top+.020,z+.006,[.050,.040,.003],c,a)}}
      else if(kind==='crate'){box(-.09,top,.04,[.095,.060,.075],kraft,.08);box(-.09,top+.121,.04,[.080,.010,.060],[.90,.84,.72],.08);box(.125,top,.03,[.070,.078,.060],[.70,.54,.33],-.12)}
      else if(kind==='stripe'){for(let i=0;i<3;i++){const x=-.15+i*.125;box(x,top,.06,[.055,.082,.045],[.93,.91,.86],.04*i);for(let k=0;k<4;k++)box(x,top+.022+k*.036,.107,[.044,.007,.002],i===1?red:[.12,.11,.12],.04*i)}box(.21,top,.02,[.036,.050,.050],red,.2)}
      else if(kind==='cow'){const c=level>1?6:9;for(let i=0;i<c;i++){const a=2*PI*i/c+.3,r=q*(i%3===2?.32:.66);cow(r*sin(a),r*cos(a),top,a*1.3,level>1?1.05:.92,(i+index)%2===0)}if(level<2)heap(top,q*.62,mobile?6:12,[[.90,.88,.86],[.78,.77,.76]])}
      else if(kind==='pack')heap(top,q,mobile?20:44,[[.36,.17,.10],[.88,.80,.76],[.70,.32,.32],[.93,.91,.88],[.30,.14,.09],[.80,.62,.46]])
    })
  })
  // 会計台。角の丸い白い台
  const {a,b:e,r}=counter,l=hypot(e[0]-a[0],e[1]-a[1]),d=[(e[0]-a[0])/l,(e[1]-a[1])/l],w=[-d[1],d[0]],o=[]
  for(const [p,q0] of [[a,PI/2],[e,-PI/2]])for(let i=0;i<=10;i++){const q=q0+PI*i/10,m=[d[0]*cos(q)+w[0]*sin(q),d[1]*cos(q)+w[1]*sin(q)];o.push([p[0]+r*m[0],p[1]+r*m[1],...m])}
  const edge=(from,to,k)=>b.sheet(o.length,1,(i,j)=>{const q=o[Math.round(i*o.length)%o.length];return [[q[0]-q[2]*k,from+(to-from)*j,q[1]-q[3]*k],[q[2],0,q[3]]]})
  b.use([.55,.53,.49],0,5);edge(FLOOR,.13,.035);b.use(white,0,5);edge(.13,.95,0);edge(.955,.985,-.012);b.poly(o.map(q=>[q[0]+q[2]*.012,.985,q[1]+q[3]*.012]).reverse(),[0,1,0])
  // 床の吸気口。細い桟を並べた長方形
  const [p0,p1,p2,p3]=shopVent,y=FLOOR+.003,mixed=(i,j)=>[0,1].map(k=>(p0[k]*(1-j)+p1[k]*j)*(1-i)+(p3[k]*(1-j)+p2[k]*j)*i)
  const strip=(i0,i1,j0,j1,h)=>b.poly([mixed(i0,j0),mixed(i0,j1),mixed(i1,j1),mixed(i1,j0)].map(q=>[q[0],h,q[1]]),[0,1,0])
  b.use([.62,.57,.47],0,5);strip(0,1,0,1,y);b.use([.09,.085,.08],0,5);for(let j=0;j<4;j++)strip(.025,.975,.10+.215*j,.24+.215*j,y+.0015)
}
