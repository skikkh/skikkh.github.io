// P13 屋内イベントスペースの舞台、LED、スピーカーの足場、吊り灯具、客席、操作卓。
import * as T from './lib/three.module.min.js'
import {deck,BACK,LED,STAGE,WING,STEP,TOWER,WEIGHT,DESK} from './hall-p13-plan.js'
import {CLOTH,METAL,LAMP,SCREEN,BOARDS,GLOSS,PIPES,PIPE_Y,wash,trios,beams} from './hall-p13-kit.js'
import {BLACK,STEEL,DARK,ALUMI,WHITE,PANELS} from './hall-p13-room.js'
const sides=[-1,1],pitchBlack=[.028,.028,.032],lens=[.9,.92,.95]

export function stage(k){
  const {quad,box,rod,chain,truss,lit,mobile}=k,H=4.8,W=10.6,[u0,u1,half,y]=STAGE
  // 背面の黒幕と、側壁沿いに1.2m返る袖。
  quad(BLACK,[[BACK,0,-W],[BACK,0,W],[BACK,H,W],[BACK,H,-W]],{n:[1,0,0],nx:mobile?14:26,ny:mobile?5:8,kind:CLOTH})
  for(const d of sides)quad(BLACK,[[BACK,0,d*W],[8.93,0,d*W],[8.93,H,d*W],[BACK,H,d*W]],{n:[0,0,-d],nx:2,ny:5,kind:CLOTH})
  rod(ALUMI,[BACK-.03,H+.01,-W],[BACK-.03,H+.01,W],.025)
  for(const d of sides){truss([8.95,.02,d*(W+.18)],[8.95,H,d*(W+.18)],.24);truss([BACK-.16,H-.12,0],[BACK-.16,H-.12,d*W],.24)}
  // LED 6.4×3.855m。10×6のキャビネット。平時は消灯。上演中の映像は催しごとの著作物なので再現しない。
  const l0=.97,l1=4.825
  quad([.034,.035,.040],[[LED,l0,-3.2],[LED,l0,3.2],[LED,l1,3.2],[LED,l1,-3.2]],{n:[1,0,0],nx:mobile?6:10,ny:mobile?4:6,kind:SCREEN})
  box(pitchBlack,LED-.06,l1+.004,0,.118,.008,6.4);box(pitchBlack,LED-.04,.935,0,.1,.07,6.4)
  for(const d of sides){
    // 足場幅7.456mの両端はLEDと同じ面まで黒布で覆う。
    quad(BLACK,[[LED-.03,.9,d*3.2],[LED-.03,.9,d*3.728],[LED-.03,l1,d*3.728],[LED-.03,l1,d*3.2]],{n:[1,0,0],ny:4,kind:CLOTH})
    quad(BLACK,[[LED-.03,0,d*3.728],[BACK,0,d*3.728],[BACK,l1,d*3.728],[LED-.03,l1,d*3.728]],{n:[0,0,d],nx:2,ny:4,kind:CLOTH})
  }
  // 主舞台と両袖。1.8×0.9mの平台。
  const top=(a,b,p,q,n,m)=>quad([.088,.089,.096],[[a,y,p],[a,y,q],[b,y,q],[b,y,p]],{n:[0,1,0],nx:n,ny:m,kind:BOARDS})
  top(u0,u1,-half,half,mobile?14:26,mobile?8:16)
  quad(BLACK,[[u1,0,-half],[u1,0,half],[u1,y-.02,half],[u1,y-.02,-half]],{n:[1,0,0],nx:mobile?8:14,ny:2,kind:GLOSS})
  box(DARK,u1+.006,y-.012,0,.014,.024,2*half,{kind:METAL})
  const [w0,w1,w]=WING,deck0=w0+STEP
  for(const d of sides){
    top(deck0,w1,...(d<0?[-w,-half]:[half,w]),4,5)
    quad(BLACK,[[w1,0,d*half],[w1,0,d*w],[w1,y,d*w],[w1,y,d*half]],{n:[1,0,0],nx:2,ny:2,kind:GLOSS})
    quad(BLACK,[[w1,0,d*half],[u1,0,d*half],[u1,y-.02,d*half],[w1,y-.02,d*half]],{n:[0,0,d],nx:4,ny:2,kind:GLOSS})
    quad(BLACK,[[deck0,0,d*w],[w1,0,d*w],[w1,y,d*w],[deck0,y,d*w]],{n:[0,0,d],nx:3,ny:2,kind:GLOSS})
    // 袖階段。奥の幕側から袖へ四段で上がる。
    for(let i=0;i<3;i++)box(DARK,w0+.15+i*.3,.1125*(i+1),d*(half+w)/2,.3,.225*(i+1),w-half-.06)
    // 手摺。写真では端が丸く下へ戻る。
    const s=d*(w+.05),bend=Array.from({length:mobile?4:7},(_,i,n=mobile?3:6)=>{const t=Math.PI/2*i/n;return [w1-.75+.16*Math.sin(t),y+.78+.16*Math.cos(t),s]})
    chain(STEEL,[[w0+.2,.95,s],[deck0,y+.94,s],...bend,[w1-.59,.02,s]],.021,{n:mobile?4:7});for(const u of [w0+.35,deck0+.05])rod(STEEL,[u,.02,s],[u,u<deck0?1.1:y+.94,s],.019)
    rod(STEEL,[deck0+.05,y+.5,s],[w1-.59,y+.5,s],.016)
  }
}

export function* towers(k){
  const {box,rod,lit,mobile}=k,[u0,u1,a,b]=TOWER,levels=[.42,1.85,3.21,4.6]
  const cab=(u,y,s,w,h,d,grille=true)=>{
    box([.034,.034,.037],u,y+h/2,s,d,h-.012,w-.012)
    if(!grille)return
    box([.058,.058,.062],u+d/2+.004,y+h/2,s,.008,h-.05,w-.05,{kind:METAL})
    if(!mobile)for(const t of [-1,1])box(STEEL,u,y+h/2,s+t*w/2,.16,.05,.012,{kind:METAL})
  }
  for(const d of sides){
    // 四段の足場。柱、横桟、筋交い、床、斜めの控え。
    for(const u of [u0,u1])for(const s of [a,b]){
      rod(DARK,[u,.03,d*s],[u,4.68,d*s],.03);box(DARK,u,.015,d*s,.15,.02,.15)
      rod(DARK,[u,.95,d*s],[u+(u===u0?-.32:.32),.03,d*(s+(s===a?-.02:.36))],.02,{n:4})
    }
    for(const y of levels){
      yield
      for(const u of [u0,u1])rod(DARK,[u,y,d*a],[u,y,d*b],.024);for(const s of [a,b])rod(DARK,[u0,y,d*s],[u1,y,d*s],.024)
      if(y<4)for(let i=0;i<5;i++)box([.11,.112,.118],u0+.17+i*.302,y+.04,d*(a+b)/2,.27,.035,b-a-.08)
    }
    for(let i=0;i<4;i++){
      const y0=i?levels[i-1]+.05:.06,y1=levels[i]-.05
      if(i)for(const u of [u0,u1])for(const f of [0,1])rod(DARK,[u,y0,d*(f?a:b)],[u,y1,d*(f?b:a)],.013,{n:4})
      if(i)for(const s of [a,b])rod(DARK,[u0,y0,d*s],[u1,y1,d*s],.013,{n:4})
    }
    for(let i=0;i<14;i++)rod(DARK,[u0,.25+i*.31,d*(b-.42)],[u0,.25+i*.31,d*b],.011,{n:4})
    yield
    // 音響基本プラン。片側に全域4台、下向き1台、低域2台、横向き2台。最下段は増幅器の棚。
    const s=d*6.72,q=d*6.1,front=u1-.26
    for(let i=0;i<4;i++)cab(front,2.43+i*.305,s,.58,.30,.42)
    cab(front,1.93,s,.58,.48,.5);cab(front-.04,1.93,q,.58,.42,.62);cab(front-.04,2.36,q,.58,.40,.6)
    box(DARK,front-.1,.80,s-d*.32,.5,.66,.55,{kind:METAL})
    for(let i=0;i<5;i++)box([.16,.165,.175],front+.155,.56+i*.115,s-d*.32,.01,.085,.48,{kind:METAL})
    // 重しの置き場。
    const [w0,w1]=WEIGHT;for(const u of [w0,w1])for(const t of [a,b])rod(DARK,[u,.02,d*t],[u,.98,d*t],.022,{n:4})
    for(const t of [a,b])rod(DARK,[w0,.96,d*t],[w1,.96,d*t],.02,{n:4});for(let i=0;i<3;i++)box([.13,.13,.135],(w0+w1)/2,.13+i*.2,d*(a+b)/2,.7,.18,1.3-i*.25)
  }
}

// 吊りバトンφ48.6と灯具。並びは照明基本プラン、灯体の形は写真の輪郭に合わせる。
export function* rig(k){
  const {box,rod,chain,lit,mobile}=k,seg=mobile?6:12,Y=PIPE_Y
  for(const u of PIPES){
    yield
    rod(DARK,[u,Y,-10.7],[u,Y,10.7],.0243,{n:mobile?4:6})
    for(let s=-9.9;s<10;s+=1.8){rod([.34,.345,.35],[u,Y,s],[u,deck(s)-.02,s],.006,{n:3});box(STEEL,u,Y,s,.05,.075,.03,{kind:METAL})}
    // 配線は管に沿って少したるむ。
    if(!mobile)for(let i=0;i<11;i++){const s=-5.4+i;chain(DARK,[[u+.03,Y-.02,s],[u+.045,Y-.10-.03*(i%3),s+.5],[u+.03,Y-.02,s+1]],.009,{n:3})}
  }
  const dark=[.045,.046,.05],off=.05
  const aim=(p,to)=>{const d=to.map((x,i)=>x-p[i]),n=Math.hypot(...d);return d.map(x=>x/n)}
  const on=(p,d,t)=>p.map((x,i)=>x+d[i]*t)
  // 吊り金具と腕。
  const yoke=(u,s,y,r)=>{
    box(dark,u,Y-.05,s,.05,.09,.045);for(const t of [-1,1])box(dark,u,(Y-.09+y)/2,s+t*r,.032,Y-.09-y,.008,{kind:METAL,skip:[2,3]})
    box(dark,u,Y-.09,s,.032,.01,2*r,{kind:METAL})
  }
  const face=(p,d,r,color,power,rest=off)=>lit([color[0]*power,color[1]*power,color[2]*power,rest],()=>rod(lens,p,on(p,d,.004),r,{n:seg,caps:true,kind:LAMP}))
  for(const l of beams){
    const p=l.p,d=l.d
    yield
    if(l.kind==='mover'){
      box(dark,l.u,Y-.12,l.s,.28,.11,.3);for(const t of [-1,1])box(dark,l.u,Y-.32,l.s+t*.15,.09,.3,.035)
      rod(dark,on(p,d,-.15),on(p,d,.12),.105,{n:seg,caps:true});face(on(p,d,.122),d,.085,l.c,3)
    }else if(l.kind==='par'){
      yoke(l.u,l.s,p[1],.12);rod(dark,on(p,d,-.12),on(p,d,.09),.098,{n:seg,caps:true});face(on(p,d,.092),d,.08,l.c,3)
    }else{
      // LED脇の三連灯は足場から腕を出す。
      rod(dark,on(p,d,-.10),on(p,d,.06),.085,{n:seg,caps:true});face(on(p,d,.062),d,.07,l.c,l.c[0]>.8?4:2.2);rod(DARK,[l.u-.12,l.y+.02,l.s],[l.u,l.y,l.s],.014,{n:4})
    }
  }
  for(const d of sides){rod(DARK,[8.83,4.37,d*3.7],[8.83,4.37,d*5.4],.024);rod(DARK,[8.83,.02,d*5.35],[8.83,4.45,d*5.35],.024)}
  // 羽根付きの投光器。写真では舞台前の管に左右4台ずつ、中央の群灯を挟む。
  const flood=(p,to,power)=>{
    const d=aim(p,to),h=Math.hypot(d[0],d[2]),turn=Math.atan2(d[0],d[2]),pitch=Math.asin(-d[1])
    yoke(p[0],p[2],p[1],.17);rod(dark,on(p,d,-.24),on(p,d,.08),.105,{n:seg,caps:true,r1:.145});rod([.13,.13,.14],on(p,d,.081),on(p,d,.1),.135,{n:seg})
    face(on(p,d,.092),d,.118,[.62,.72,.95],power)
    k.at(...on(p,d,.1),turn,()=>{for(const [x,y,rz] of [[0,1,0],[0,-1,0],[1,0,1],[-1,0,1]])box(dark,x*.19,y*.19,.10,rz?.008:.27,rz?.27:.008,.2,{kind:METAL,pitch:rz?0:-y*.5,turn:rz?x*.5:0})},pitch)
  }
  for(const s of [-4.63,-3.6,-2.57,-1.54,1.54,2.57,3.6,4.63]){yield;flood([16.62,Y-.42,s],[12.6,1.2,s*.55],.9)}
  for(const d of sides)for(const s of [5.42,6.26,7.12]){yield;flood([14.01,Y-.46,d*s],[12.2,1.1,d*.6],s<6?1.5:.25)}
  // 四灯の群灯。舞台上の3台と前後の管に3台ずつ、計9台。
  for(const [u,list] of [[14.2,[-3.27,0,3.27]],[16.92,[-5.56,0,5.56]],[27.75,[-5.75,0,5.75]]])for(const s of list){
    yield
    const p=[u,Y-.34,s];yoke(u,s,p[1],.26);box(dark,u,p[1],s,.12,.46,.46)
    for(const a of sides)for(const b of sides){const e=[u+(u<16?.065:u<20?-.065:-.065),p[1]+a*.115,s+b*.115],d=[u<16?1:-1,-.12,0];rod([.12,.12,.125],on(e,d,-.01),on(e,d,.02),.094,{n:seg});face(on(e,d,.004),d,.085,[1,.8,.5],u<16?.05:.12,.35)}
  }
  // 後方の管のカッター10台。細長い筒が舞台を向く。
  for(let i=0;i<10;i++){
    yield
    const s=-5.21+i*1.158,p=[27.4,Y-.33,s],d=aim(p,[13,1.4,s*.8]);yoke(p[0],s,p[1],.13)
    rod(dark,on(p,d,-.24),on(p,d,.12),.115,{n:seg,caps:true});rod(dark,on(p,d,.12),on(p,d,.44),.088,{n:seg,r1:.098,caps:true});face(on(p,d,.443),d,.076,[.6,.7,.9],.3)
  }
  // LEDの足元に並ぶ棒状の灯具。写真では画面幅にほぼ等しい一列の点が見える。
  for(let i=0;i<6;i++){
    yield
    const s=-2.6+i*1.04;box(dark,LED+.12,.955,s,.09,.09,1)
    for(let j=0;j<(mobile?6:12);j++){const t=s-.45+.9*j/(mobile?5:11);lit([.05,.11,.5,off],()=>box(lens,LED+.167,.965,t,.006,.03,mobile?.06:.036,{kind:LAMP,skip:[0]}))}
  }
  // 避難口誘導灯。舞台両脇の黒幕の前に一つずつ見える。
  for(const d of sides)exit(k,BACK+.12,2.9,d*7.6)
}
// 公共の図記号（避難口）。緑地に白の戸口と人の形。
function exit(k,u,y,s){
  const {box,lit}=k;box(WHITE,u-.02,y,s,.05,.27,.27)
  lit([.95,1,.97,1.02],()=>{
    box([.03,.55,.27],u+.008,y,s,.004,.24,.24,{kind:LAMP,skip:[0]})
    const part=(a,b,w,h,r=0)=>box([.93,.98,.95],u+.0115,y+b,s-a,.002,h,w,{kind:LAMP,skip:[0],pitch:r})
    part(.052,.005,.075,.19)
    part(-.022,.072,.030,.030,.78);part(-.020,.024,.030,.066,.35);part(-.052,.030,.055,.014,-.5);part(.012,.040,.05,.014,.4);part(-.045,-.030,.016,.075,.75);part(-.004,-.034,.016,.075,-.6);part(-.078,-.066,.04,.014,.2)
  })
}

// 操作卓。写真の黒幕と銀のトラスを背に、机、調整卓、ノートPCと画面が並ぶ。
export function desk(k){
  const {box,rod,quad,lit,truss,mobile}=k,[u0,u1,half]=DESK,ply=[.46,.29,.15]
  for(const [a,b,c,d] of [[u0,u0,-half,half]])quad(BLACK,[[a,0,c],[b,0,d],[b,1.02,d],[a,1.02,c]],{n:[-1,0,0],nx:6,ny:2,kind:GLOSS})
  box(DARK,u0+.02,1.03,0,.05,.03,2*half);for(const d of sides)box(BLACK,(u0+u1)/2,.51,d*half,u1-u0,1.02,.03)
  for(let i=0;i<6;i++){const s=-2.3+i*.92;box(ply,u0+.42,.70,s,.6,.03,.9);for(const a of [-.26,.26])for(const b of sides)rod(DARK,[u0+.42+a,0,s+b*.42],[u0+.42+a,.69,s+b*.42],.014,{n:4})}
  const at=(s,fn)=>k.at(u0+.4,.715,s,Math.PI/2,fn)
  // 局所座標は x=左右、y=高さ、z=操作者側。画面は操作者（後方）を向く。
  const glow=(x,y,z,w,h,pitch,c=[.10,.26,.62])=>{lit([.55,.6,.8,.85],()=>{k.at(x,y,z,0,()=>{
    quad(c,[[-w/2,-h/2,.006],[w/2,-h/2,.006],[w/2,h/2,.006],[-w/2,h/2,.006]],{n:[0,0,1],kind:LAMP});quad([.86,.9,.95],[[-w*.32,-h*.42,.008],[w*.46,-h*.42,.008],[w*.46,h*.3,.008],[-w*.32,h*.3,.008]],{n:[0,0,1],kind:LAMP})
    for(const [a,b] of [[-.10,.06],[.22,.06]])quad([.03,.05,.12],[[(a-.1)*w,(b-.08)*h,.01],[(a+.14)*w,(b-.08)*h,.01],[(a+.14)*w,(b+.14)*h,.01],[(a-.1)*w,(b+.14)*h,.01]],{n:[0,0,1],kind:LAMP})
  },pitch)})}
  // 音響卓と照明卓。
  const mixer=(s,w,n)=>at(s,()=>{
    box(DARK,0,.06,.02,w,.12,.52,{pitch:.10});box([.10,.102,.11],0,.13,.02,w-.05,.012,.46,{pitch:.10,kind:METAL})
    for(let i=0;i<n;i++){const x=-w/2+.09+(w-.18)*i/(n-1);box([.02,.02,.022],x,.139,.10,.012,.006,.13,{pitch:.1});box([.62,.63,.65],x,.147,.06+.09*((i*37%11)/11),.016,.014,.026,{pitch:.1})}
    box(DARK,0,.30,-.215,w*.36,.20,.03,{pitch:-.35});glow(0,.30,-.20,w*.34,.17,-.35)
  })
  mixer(-1.75,.90,mobile?8:16);mixer(1.65,1.0,mobile?8:18)
  // ノートPC4台と24型の画面2枚。
  for(const s of [-.82,-.3,.32,2.62])at(s,()=>{box([.42,.43,.45],0,.012,.08,.35,.018,.24,{kind:METAL});box([.05,.05,.055],0,.022,.05,.30,.004,.11);box([.40,.41,.43],0,.135,-.075,.35,.235,.01,{kind:METAL,pitch:-.26});glow(0,.135,-.069,.32,.205,-.26)})
  for(const s of [-2.62,.92])at(s,()=>{box(DARK,0,.01,-.1,.22,.02,.18);rod(DARK,[0,.01,-.12],[0,.24,-.12],.02);box(DARK,0,.38,-.12,.55,.33,.035);glow(0,.38,-.10,.52,.295,0)})
  // 手元灯と機材箱、消火器。
  for(const s of [-1.2,2.15])at(s,()=>{k.chain(DARK,[[0,0,-.2],[0,.36,-.2],[0,.40,-.12]],.007,{n:4});lit([1.6,1.2,.7,1.6],()=>box([1,.86,.62],0,.392,-.105,.05,.008,.03,{kind:LAMP}))})
  box([.13,.13,.14],u0+1.35,.27,-2.45,.5,.54,.62);for(const a of sides)box(ALUMI,u0+1.35+a*.25,.27,-2.45,.02,.55,.63,{kind:METAL,skip:[4,5]})
  rod([.62,.03,.03],[u1-.1,.02,2.7],[u1-.1,.46,2.7],.07,{n:mobile?6:12,caps:true,kind:GLOSS});rod(DARK,[u1-.1,.46,2.7],[u1-.1,.55,2.7],.02)
  // 折りたたみ椅子6脚。写真の1脚は濃紺。
  const navy=[.045,.075,.15]
  for(let i=0;i<6;i++){
    const s=-2.3+i*.92,u=u0+1.02
    box(navy,u,.44,s,.40,.035,.42);box(navy,u+.21,.70,s,.03,.24,.42,{roll:-.14})
    for(const d of sides){rod(STEEL,[u-.22,.01,s+d*.21],[u+.24,.82,s+d*.21],.011,{n:4});rod(STEEL,[u+.24,.01,s+d*.21],[u-.16,.44,s+d*.21],.011,{n:4})}
  }
}
// 両脇の通路を舞台の手前で閉じる鎖。備品一覧の白いチェーンスタンド。位置は推定。
export function chains(k){
  const {rod,chain,mobile}=k,u=14.78
  for(const d of sides){
    const list=[7.95,9.2,10.4]
    for(const s of list){rod(PANELS,[u,.03,d*s],[u,.83,d*s],.021,{n:mobile?5:9,caps:true});rod(PANELS,[u,0,d*s],[u,.035,d*s],.127,{n:mobile?8:16,caps:true,r1:.115})}
    for(let i=0;i<2;i++)chain(PANELS,Array.from({length:mobile?5:9},(_,j,n=mobile?4:8)=>{const t=j/n;return [u,.79-.72*t*(1-t),d*(list[i]+(list[i+1]-list[i])*t)]}),.010,{n:4})
  }
}

// 重ね置きの椅子。黒い樹脂の背、灰色の座、鋼線の脚。写真の輪郭に合わせた一脚を配る。
export function chair(k){
  const {box,rod,chain,quad,lit,mobile}=k,back=[.085,.086,.092],seat=[.50,.505,.52],wire=[.52,.53,.55],n=mobile?3:4
  k.into('seat')
  // 焼き込みの代わりに面の向きだけを持たせ、場所ごとの明るさは配置側の色で掛ける。
  lit((p,o)=>{const v=(.34+.52*Math.max(0,o.y)+.20*Math.max(0,-o.x))*(p.y<.4?.62:1);return [v,v,v,v]},()=>{
    box(seat,-.01,.445,0,.42,.032,.44,{turn:0});box(back,-.01,.425,0,.38,.012,.40)
    // 背は上へ広がり、左右がわずかに前へ回る。
    const y=[.60,.70,.80],w=[.205,.222,.215],u=[.196,.214,.238],bend=.024
    for(const f of [0,1])for(let j=0;j<2;j++)for(const d of [-1,0,1]){
      if(d===0){quad(back,[[u[j]+f*.014,y[j],-w[j]*.5],[u[j]+f*.014,y[j],w[j]*.5],[u[j+1]+f*.014,y[j+1],w[j+1]*.5],[u[j+1]+f*.014,y[j+1],-w[j+1]*.5]],{n:[f?1:-1,.1,0]});continue}
      quad(back,[[u[j]+f*.014,y[j],d*w[j]*.5],[u[j]+f*.014-bend,y[j],d*w[j]],[u[j+1]+f*.014-bend,y[j+1],d*w[j+1]],[u[j+1]+f*.014,y[j+1],d*w[j+1]*.5]],{n:[f?1:-1,.1,(f?1:-1)*d*.25]})
    }
    for(const d of sides){
      const s=d*.225
      chain(wire,[[-.18,.43,s*.94],[-.21,.012,s],[.22,.012,s],[.16,.44,s*.98],[.215,.785,s*.95]],.0085,{n})
    }
    rod(wire,[.215,.785,-.214],[.215,.785,.214],.0085,{n})
    rod(wire,[-.18,.425,-.21],[-.18,.425,.21],.0085,{n})
  })
  k.into('shell')
}

// 青い光の筋。仕込み写真の状態の間だけ加算で重ねる。
export function haze(mobile){
  const pos=[],nor=[],tone=[],glow=[],idx=[],n=mobile?8:16
  for(const l of beams){
    const a=l.p.map((x,i)=>x+l.d[i]*.13),r0=.075,ang=Math.acos(l.k)*(l.kind==='trio'?.9:.62),len=Math.min(l.far,l.kind==='trio'?6.4:4.2),r1=r0+Math.tan(ang)*len
    const w=new T.Vector3(...l.d),x=new T.Vector3(1,0,0);if(Math.abs(w.x)>.8)x.set(0,0,1);x.cross(w).normalize();const y=new T.Vector3().crossVectors(w,x),first=pos.length/3
    const e=l.kind==='trio'?(l.c[0]>.8?.62:.12):l.kind==='mover'?.30:.26
    for(let j=0;j<=1;j++)for(let i=0;i<n;i++){
      const t=2*Math.PI*i/n,c=Math.cos(t),s=Math.sin(t),r=j?r1:r0,q=[0,1,2].map(m=>x.getComponent(m)*c+y.getComponent(m)*s)
      pos.push(...[0,1,2].map(m=>a[m]+l.d[m]*len*j+q[m]*r));nor.push(...q);tone.push(...l.c,j);glow.push(e,0,0,0)
    }
    for(let i=0;i<n;i++){const p=first+i,q=first+(i+1)%n;idx.push(p,q,p+n,q,q+n,p+n)}
  }
  const g=new T.BufferGeometry()
  for(const [name,list,size] of [['position',pos,3],['normal',nor,3],['tone',tone,4],['glow',glow,4]])g.setAttribute(name,new T.Float32BufferAttribute(list,size))
  g.setIndex(idx);g.computeBoundingSphere()
  return g
}
