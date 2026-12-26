// P13 館内の外殻、屋根の鉄骨、窓、仕切り幕、前室の区画、入口の扉。高さは1FL基準。
import {axis,deck,FL,FACE,HALF,INNER,ENTRY,VEIL,GATE,STORE,STALL} from './hall-p13-plan.js'
import {PAINT,FLOOR,CLOTH,PANEL,ROOF,METAL,LAMP,GLOSS,HOUSE_Y,houseRows,foyerRows,houseCols} from './hall-p13-kit.js'
export const BLACK=[.088,.088,.096],RED=[.50,.012,.105],WALL=[.30,.305,.315],STEEL=[.205,.21,.22],DARK=[.05,.052,.058]
export const PANELS=[.73,.73,.715],ALUMI=[.60,.615,.63],WHITE=[.86,.86,.85]
const sides=[-1,1],slope=Math.atan(.0463),range=(n,f)=>Array.from({length:n},(_,i)=>f(i))

export function* shell(k){
  const {quad,box,rod,mobile}=k,E=INNER,F=FACE-.14
  quad([.235,.235,.245],[[7.3,0,-E],[7.3,0,E],[F+.02,0,E],[F+.02,0,-E]],{n:[0,1,0],nx:mobile?16:28,ny:mobile?34:62,kind:FLOOR})
  for(const d of sides){
    yield
    quad(WALL,[[7.3,0,d*E],[F,0,d*E],[F,deck(E),d*E],[7.3,deck(E),d*E]],{n:[0,0,-d],nx:mobile?22:44,ny:mobile?4:7,kind:PANEL})
    quad(WALL,[[.14,3,d*E],[7.3,3,d*E],[7.3,deck(E),d*E],[.14,deck(E),d*E]],{n:[0,0,-d],nx:3,ny:2,kind:PANEL})
    box(DARK,(7.3+F)/2,.15,d*(E-.012),F-7.3,.3,.024,{skip:[0,1,2]})
    yield
    // 屋根。折板の山は棟と直交する。
    quad([.44,.445,.455],[[.14,deck(0),0],[F,deck(0),0],[F,deck(E),d*E],[.14,deck(E),d*E]],{n:[0,-1,0],nx:mobile?20:40,ny:mobile?3:6,kind:ROOF})
  }
  yield
  // 舞台裏の妻壁は幕の上からだけ見える。
  for(const d of sides)quad(WALL,[[.14,3,0],[.14,3,d*E],[.14,deck(E),d*E],[.14,deck(0),0]],{n:[1,0,0],nx:5,ny:3,kind:PANEL})
  // 正面の妻壁。入口①②の二か所だけを抜く。
  const cuts=[-E,...ENTRY.flat().filter(v=>Math.abs(v)>4),E].sort((a,b)=>a-b)
  const wall=(a,b,y)=>quad(WALL,[[F,y,b],[F,y,a],[F,deck(a),a],[F,deck(b),b]],{n:[-1,0,0],nx:Math.ceil((b-a)/1.3),ny:4,kind:PANEL})
  for(let i=0;i<cuts.length-1;i++){
    const a=cuts[i],b=cuts[i+1],door=ENTRY.find(e=>Math.abs(e[0]-a)<.01),y=door?door[2]-FL:0
    if(a<0&&b>0){wall(a,0,0);wall(0,b,0)}else wall(a,b,y)
    if(!door)box(DARK,F-.012,.15,(a+b)/2,.024,.3,b-a,{skip:[1,2]})
  }
}

export function* frames(k){
  const {box,rod,at,mobile}=k,y0=deck(10.81)
  const post=(u,s,h,along)=>{
    if(mobile)return box(STEEL,u,h/2,s,along?.2:.2,h,.2,{kind:METAL,skip:[2,3]})
    for(const t of [-.094,.094])box(STEEL,u+(along?t:0),h/2,s+(along?0:t),along?.012:.2,h,along?.2:.012,{kind:METAL,skip:[2,3]})
    box(STEEL,u,h/2,s,along?.18:.01,h,along?.01:.18,{kind:METAL,skip:[2,3]})
  }
  for(let i=0;i<11;i++){
    const u=axis(i)
    yield
    for(const d of sides){
      if(i>0)post(u,d*10.81,y0-.2)
      // 山形の大梁。H形鋼のウェブと下フランジ。
      at(u,(deck(0)+y0)/2-.02,d*5.405,0,()=>{
        for(let j=0;j<4;j++){
          const z=-4.06+j*2.707
          box(STEEL,0,-.2,z,.012,.36,2.72,{kind:METAL,skip:[2,3,4,5]});box(STEEL,0,-.385,z,.2,.016,2.72,{kind:METAL,skip:[4,5]})
        }
      },d*slope)
    }
  }
  // 棟方向の小梁、軒の桁、胴縁。
  for(let i=0;i<10;i++){
    const u=axis(i)+2.7
    yield
    for(const s of [0,-2.7,2.7,-5.4,5.4,-8.1,8.1,-10.8,10.8])box(STEEL,u,deck(s)-.13,s,5.3,.2,.1,{kind:METAL,skip:[0,1,3]})
    // 水平ブレース。
    for(const d of sides)for(const [a,b] of [[0,5.4],[5.4,10.8]]){
      if(mobile&&i%2)continue
      rod(STEEL,[u-2.7,deck(a)-.27,d*a],[u+2.7,deck(b)-.27,d*b],.016,{n:4});rod(STEEL,[u-2.7,deck(b)-.27,d*b],[u+2.7,deck(a)-.27,d*a],.016,{n:4})
    }
    if(i<1)continue
    for(const d of sides){
      box(STEEL,u,3.47,d*10.94,5.4,.15,.13,{kind:METAL,skip:[0,1]})
      if([1,3,7,8].includes(i))for(const [a,b] of [[.1,3.4],[3.55,6.6]])for(const f of [-1,1])rod(STEEL,[u-2.62*f,a,d*10.9],[u+2.62*f,b,d*10.9],.026,{n:4})
    }
  }
  // 妻壁の間柱。
  // 正面の±8.1は入口①②の開口に当たるため立てない。
  for(const s of [-5.4,-2.7,0,2.7,5.4]){post(FACE-.25,s,deck(s)-.3,true);post(.25,s,deck(s)-.3,true)}
}

export function openings(k){
  const {box,quad,rod,lit}=k
  // 側壁の窓。高窓の位置は断面図、低い2組は既存外殻の消防隊進入口と同じ面。日中も暗幕で閉じた状態。
  const high=[[7.4,10.68],[11.78,16.15],[17.25,21.6],[22.7,27.06],[30.6,31.9],[33.6,37.9],[39,43.4],[44.5,48.9],[49.95,54.3]].map(r=>[...r,5.64,6.6])
  const low=[[22.67,26.75,1.18,2.98],[28.06,32.14,1.18,2.98],[11.75,16.12,1.95,2.95]]
  for(const d of sides)for(const [a,b,y0,y1] of [...high,...low]){
    const s=d*(INNER-.03),n=b-a<2?1:4
    quad([.030,.034,.040],[[a,y0,s],[b,y0,s],[b,y1,s],[a,y1,s]],{n:[0,0,-d],nx:n,kind:GLOSS})
    for(const y of [y0,y1])box(DARK,(a+b)/2,y,s,b-a+.09,.09,.07,{skip:[0,1]})
    for(let i=0;i<=n;i++)box(DARK,a+(b-a)*i/n,(y0+y1)/2,s,i%n?.055:.09,y1-y0,.07,{skip:[2,3]})
  }
  // 固定の防煙垂れ壁。Y8は断面図と同じ赤。Y5は色の記載がなく、透明のシートとして置く。
  const red=axis(7),clear=axis(4)
  for(const d of sides)for(const [a,b] of [[0,3.03],[3.03,6.07],[6.07,9.1],[9.1,10.98]])for(const f of [-1,1])
    quad(RED,[[red+f*.006,5.3,d*a],[red+f*.006,5.3,d*b],[red+f*.006,deck(b)-.4,d*b],[red+f*.006,deck(a)-.4,d*a]],{n:[f,0,0],nx:3,ny:2,kind:GLOSS})
  for(const u of [red,clear])box(STEEL,u,5.285,0,.035,.035,21.9,{kind:METAL,skip:[4,5]})
  k.into('glass')
  for(const d of sides)quad([.5,.53,.55],[[clear,5.3,0],[clear,5.3,d*10.98],[clear,deck(10.98)-.4,d*10.98],[clear,deck(0)-.4,0]],{n:[1,0,0],nx:4})
  k.into('shell')
}

// 高さ4.8mの仕切り。客席側は黒、前室側は赤のベルベット。間のトラスが戸口の小口に見える。
export function veil(k){
  const {quad,box,truss,mobile}=k,[b,r]=VEIL,[g0,g1,gh]=GATE,W=10.6,H=4.8,h=(b+r)/2
  const face=(color,u,n)=>{
    for(const d of sides){
      const sheet=(a,c,y,m)=>quad(color,[[u,y,d*a],[u,y,d*c],[u,H,d*c],[u,H,d*a]],{n:[n,0,0],nx:m,ny:4,kind:CLOTH})
      sheet(0,g0,0,3);sheet(g0,g1,gh,2);sheet(g1,W,0,6)
      const e=u+n*(n<0?1.38:1.6)
      quad(color,[[u,0,d*W],[e,0,d*W],[e,H,d*W],[u,H,d*W]],{n:[0,0,-d],nx:2,ny:4,kind:CLOTH})
    }
  }
  face(BLACK,b,-1);face(RED,r,1)
  for(const d of sides){
    for(const s of [g0,g1])quad(BLACK,[[b,0,d*s],[r,0,d*s],[r,gh,d*s],[b,gh,d*s]],{n:[0,0,(s===g0?1:-1)*d],ny:3,kind:CLOTH})
    quad(BLACK,[[b,gh,d*g0],[r,gh,d*g0],[r,gh,d*g1],[b,gh,d*g1]],{n:[0,-1,0],kind:CLOTH})
    for(const s of [1.97,5.9,10.4])truss([h,.02,d*s],[h,H-.3,d*s],.24)
    truss([h,H-.13,0],[h,H-.13,d*W],.24)
  }
}

// アルミ支柱と白いパネルの間仕切り。1枚は約1m幅。
function partition(k,a,b,h,color=PANELS){
  const {quad,rod,box}=k,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/.99)),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l
  for(const f of [-1,1]){
    const o=.012*f,p=[a[0]-z*o,a[1]+x*o],q=[b[0]-z*o,b[1]+x*o]
    quad(color,[[p[0],.05,p[1]],[q[0],.05,q[1]],[q[0],h-.04,q[1]],[p[0],h-.04,p[1]]],{n:[-z*f,0,x*f],nx:n,ny:3})
  }
  for(let i=0;i<=n;i++){const u=a[0]+(b[0]-a[0])*i/n,s=a[1]+(b[1]-a[1])*i/n;rod(ALUMI,[u,0,s],[u,h,s],.02,{n:k.mobile?4:8,caps:!k.mobile})}
  for(const y of [.03,h-.025])box(ALUMI,(a[0]+b[0])/2,y,(a[1]+b[1])/2,l,.05,.03,{kind:METAL,turn:Math.atan2(-z,x),skip:[0,1]})
}
export function* stalls(k){
  const {box,rod}=k,{u0,w,n,out}=STALL,inner=STALL.in,end=u0+w*n,H=2.98
  for(const d of sides){
    yield
    partition(k,[u0+.06,d*out],[end,d*out],H)
    for(const i of STALL.walls[d])partition(k,[u0+i*w+(i?0:.06),d*inner],[u0+i*w+(i?0:.06),d*out],H)
    // 正面の上枠と、共同区画の上だけに渡る梁。出展者名と什器は写真が無いため置かない。
    box(ALUMI,(u0+end)/2,H-.025,d*inner,w*n,.05,.04,{kind:METAL})
    for(let i=0;i<=n;i++){
      rod(ALUMI,[u0+i*w+(i?0:.06),0,d*inner],[u0+i*w+(i?0:.06),H,d*inner],.025,{n:k.mobile?4:8})
      if(!STALL.walls[d].includes(i))box(ALUMI,u0+i*w,H-.025,d*(inner+out)/2,.04,.05,out-inner,{kind:METAL})
    }
    // ブースの背面へ回る通路の戸。関係者用なので閉じておく。
    partition(k,[end,d*out],[end,d*(HALF-.2)],H)
    box(ALUMI,end+.03,1.02,d*(out+.16),.03,.03,.11,{kind:METAL})
    // 客席後方の倉庫。
    const [a,b,p,q]=STORE
    partition(k,[a,d*p],[a,d*q],H);partition(k,[a,d*p],[b,d*p],H);partition(k,[a,d*q],[b,d*q],H)
    box(ALUMI,a-.03,1.02,d*(q-.86),.03,.11,.03,{kind:METAL})
  }
}

export function* houseLights(k){
  const {rod,box,lit,mobile}=k
  // 客席灯。写真では管の下に黒い円筒が約1.9mおきに下がる。消灯中も見えるよう筒は別に作る。
  for(const u of [...houseRows,...foyerRows]){
    yield
    rod(DARK,[u,HOUSE_Y+.12,-10.6],[u,HOUSE_Y+.12,10.6],.024,{n:4})
    for(const s of [-9,-5.4,-1.8,1.8,5.4,9])rod(DARK,[u,HOUSE_Y+.12,s],[u,deck(s)-.02,s],.006,{n:3})
    for(const s of houseCols){
      box(DARK,u,HOUSE_Y+.07,s,.05,.06,.16,{skip:[3]})
      rod(DARK,[u,HOUSE_Y+.05,s],[u,HOUSE_Y-.22,s],.058,{n:mobile?5:10})
      lit([.004,.005,.010,3.4],()=>rod(WHITE,[u,HOUSE_Y-.212,s],[u,HOUSE_Y-.215,s],.046,{n:mobile?5:10,caps:true,kind:LAMP}))
    }
  }
  // 天井吊りの四方向空調。舞台前の写真で2台が見える。後方と前室の台数は推定。
  for(const [u,s] of [[18.6,-3.9],[18.6,4.4],[30.8,-5.2],[30.8,5.2],[45.9,-4],[45.9,4]]){
    const y=5.92,cream=[.60,.60,.58]
    box([.33,.335,.34],u,y+.17,s,.84,.26,.84);box(cream,u,y+.02,s,.95,.04,.95);box([.30,.30,.295],u,y-.003,s,.5,.008,.5)
    for(const d of sides){box(DARK,u+d*.35,y-.003,s,.05,.008,.6);box(DARK,u,y-.003,s+d*.35,.6,.008,.05)}
    for(const a of sides)for(const b of sides)rod(DARK,[u+a*.4,y+.3,s+b*.4],[u+a*.4,deck(s)-.02,s+b*.4],.006,{n:3})
  }
}

// 入口①②。会期中の写真では両開きの扉が外壁へ折り返して開いている。
export function entrance(k){
  const {box,quad,rod}=k,leaf=[.155,.165,.18],F=FACE-.14
  for(const [a,b,top] of ENTRY){
    const h=top-FL,m=(a+b)/2
    // 壁の厚みと枠、敷居。
    for(const [s,n] of [[a,1],[b,-1]])box(leaf,FACE-.06,h/2,s+n*.025,.2,h,.05,{kind:METAL,skip:[2,3]})
    box(leaf,FACE-.06,h-.03,m,.2,.06,b-a,{kind:METAL,skip:[4,5]})
    quad([.42,.43,.44],[[F,.002,a],[F,.002,b],[FACE+.02,.002,b],[FACE+.02,.002,a]],{n:[0,1,0],kind:METAL})
    quad([.36,.365,.37],[[FACE+.02,.002,a],[FACE+.02,.002,b],[FACE+.42,-FL+.006,b],[FACE+.42,-FL+.006,a]],{n:[.07,1,0],kind:METAL})
    for(const [s,d] of [[a,-1],[b,1]]){
      const c=s+d*.71,u=FACE+.065
      box(leaf,u,h/2-.02,c,.045,h-.05,1.36,{kind:METAL})
      for(const y of [.35,h/2,h-.35])rod(ALUMI,[u,y-.07,s+d*.02],[u,y+.07,s+d*.02],.014,{n:5})
      // 上端の閉鎖装置。写真では吊元のそばに白く見える。
      box(WHITE,u+.045,h-.12,s+d*.24,.05,.062,.26)
      box(ALUMI,u+.06,h-.075,s+d*.13,.018,.018,.3,{kind:METAL,turn:.2*d})
    }
  }
}
