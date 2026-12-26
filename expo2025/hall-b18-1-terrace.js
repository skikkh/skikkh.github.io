// らぽっぽファームのテラス。板張り、柵、天幕の裏、机と長椅子。寸法は既存の骨組みと公式の全景写真から。
import {F,TREAD,NORTH,SKIN,posts,canopies,pit,tables,benches,ropes} from './hall-b18-1-plan.js'
import {K} from './hall-b18-1-kit.js'

const DECK=0x9d5040,RAIL=0x86402b,CREAM=0xd8ceb0,BLACK=0x231f1e,STEEL=0xb4b6b5,WOOD=0x9d8a66,AMBER=0xc6892f,TACTILE=0xe3ab2c

function boards(b,y,points){b.face(K.deck,DECK,points.map(([u,v])=>[u,y,v]))}
// 点字の警告帯。30cm角に5列5行の突起。
function tactile(b,u0,u1,v0,v1,y,dots){
  b.box(K.paint,TACTILE,u0,u1,y,y+.006,v0,v1,0,'y')
  if(!dots)return
  const nu=Math.round((u1-u0)/.06),nv=Math.round((v1-v0)/.06),du=(u1-u0)/nu,dv=(v1-v0)/nv,r=.0125,t=.0075
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const u=u0+(i+.5)*du,v=v0+(j+.5)*dv,top=[[u-t,y+.011,v],[u,y+.011,v+t],[u+t,y+.011,v],[u,y+.011,v-t]],low=[[u-r,y+.006,v],[u,y+.006,v+r],[u+r,y+.006,v],[u,y+.006,v-r]]
    b.face(K.paint,0xecb93a,top)
    for(let k=0;k<4;k++)b.face(K.paint,TACTILE,[low[k],low[(k+1)%4],top[(k+1)%4],top[k]])
  }
}
export function decks(b,mobile){
  const y=F+SKIN
  boards(b,y,[[-5.18,-7.55],[-5.18,4.63],[4.17,4.63],[4.17,-7.55]])
  boards(b,y,[[-7.78,-7.55],[-7.78,-5.08],[-5.18,-5.08],[-5.18,-7.55]])
  // 正面の花壇と主床の間。既存の形では抜けている部分を同じ高さで続ける。
  boards(b,y,[[-7.78,-5.08],[-7.78,3.74],[-5.27,5.63],[-5.18,5.63],[-5.18,-5.08]])
  b.face(K.paint,0x4a2a22,[[-7.74,F-.03,3.7],[-5.27,F-.03,5.58],[-5.18,F-.03,-5.08],[-7.78,F-.03,-5.08]])
  // 板の下の幕板。花壇の端から斜めの柵まで。
  b.box(K.woodV,RAIL,-7.785,-7.755,.02,F+SKIN,3.3,3.76,0,'yY')
  boards(b,y,[[1.84,4.63],[1.84,7.62],[4.17,7.62],[4.17,4.63]])
  boards(b,TREAD+SKIN,[[-8.65,-7.44],[-8.65,-5.31],[-7.79,-5.31],[-7.79,-7.44]])
  b.box(K.paint,0x5a3026,-7.8,-7.772,TREAD,F+SKIN,-7.44,-5.31,0,'yY')
  boards(b,NORTH+SKIN,[[4.19,6.4],[4.19,7.62],[4.61,7.62],[4.61,6.4]])
  // スロープ。既存の面にわずかに重ねる。
  b.face(K.deck,DECK,[[-2.352,.012,5.84],[-2.352,.012,7.61],[1.84,y,7.61],[1.84,y,5.84]])
  // 柵の外の低い板敷き。植込みの縁までは会場の舗装の上に薄く敷かれている。
  const low=.016,edge=[[-8.62,3.42],[-8.62,4.6],[-7.03,5.86],[-5.1,6.02],[-2.35,7.56],[-2.35,5.72],[-5.24,5.72],[-7.79,3.8],[-7.79,3.42]]
  boards(b,low,[edge[0],edge[1],edge[7],edge[8]])
  boards(b,low,[edge[1],edge[2],edge[6],edge[7]])
  boards(b,low,[edge[2],edge[3],edge[6]])
  boards(b,low,[edge[3],edge[4],edge[5],edge[6]])
  const dots=!mobile
  tactile(b,-8.6,-8.3,-7.42,-5.33,TREAD+SKIN,dots)
  tactile(b,-7.7,-7.4,-7.42,-5.33,y,dots)
  tactile(b,-2.72,-2.42,5.86,7.42,low,dots)
  tactile(b,3.8,4.1,6.42,7.6,y,dots)
}
// 角材の柵。path は笠木の折れ線、柱は間隔 step ごと。
function railing(b,path,base,top,step,w=.09){
  for(let i=1;i<path.length;i++){
    const [a,c]=[path[i-1],path[i]],L=Math.hypot(c[0]-a[0],c[1]-a[1]),du=(c[0]-a[0])/L,dv=(c[1]-a[1])/L,n=Math.max(1,Math.round(L/step))
    const yaw=Math.atan2(du,dv)
    b.at([(a[0]+c[0])/2,0,(a[1]+c[1])/2],yaw,()=>{
      // 部品の座標 (x=沿う方向, y, z=直交)
      b.box(K.woodV,RAIL,-L/2-.05,L/2+.05,top-.042,top,-.062,.062,i*.13)
      for(let k=0;k<=n;k++){const x=-L/2+L*k/n;b.box(K.woodY,RAIL,x-.022,x+.022,base,top-.042,-w/2,w/2,k*.37,'yY')}
    })
  }
}
export function railings(b){
  const top=F+1.02,e=.05
  railing(b,[[pit.s-e,pit.w-e],[pit.s-e,pit.e+e],[pit.n+e,pit.e+e],[pit.n+e,pit.w-e],[pit.s-e,pit.w-e]],F,top,.42)
  // 斜めの柵の内側と外側。常設の柵の面に、柱と笠木の凹凸を付ける。
  const d=[2.47/3.098,1.87/3.098]
  for(const side of [-1,1]){
    const off=.062*side,a=[-7.75-d[1]*off,3.76+d[0]*off],c=[-5.28-d[1]*off,5.63+d[0]*off]
    railing(b,[a,c],.02,1.268,.4,.05)
  }
}
export function frames(b){
  // 柱の足元の薄緑の目印
  for(const [u,v] of posts)b.box(K.paint,0x54b79c,u-.077,u+.077,F+.045,F+.095,v-.097,v+.097,0,'yY')
  // 柱と梁の接合部の継手とボルト
  for(const [u,v] of posts){
    b.box(K.metal,0x3a2c2b,u-.12,u+.12,3.05,3.24,v-.094,v+.094,0,'yY')
    for(const x of [-.095,.095])for(const y of [3.09,3.145,3.2])for(const s of [-1,1])b.box(K.metal,0x5d4e4c,u+x-.012,u+x+.012,y-.012,y+.012,v+s*.094-.008,v+s*.094+.008)
  }
  // 天幕の低い側を受ける樋と縦樋
  for(const [v,h,down] of [[-7.45,2.5,-4.98],[.93,2.54,-4.98],[5.66,2.54,-4.98]]){
    b.box(K.paint,CREAM,-5.06,1.72,h-.07,h+.03,v-.05,v+.05)
    b.box(K.paint,0x9d957c,-5.03,1.69,h+.012,h+.032,v-.035,v+.035,0,'y')
    const s=v<0?1:-1
    b.pipe(K.paint,CREAM,[[down,h-.06,v],[down,h-.16,v],[down+.02,h-.24,v+s*.08],[down+.02,h-.34,v+s*.12],[down+.02,F+.1,v+s*.12]],.038,8)
    for(const y of [.75,1.6])b.box(K.metal,STEEL,down-.03,down+.07,y,y+.02,v+s*.12-.045,v+s*.12+.045)
  }
}
export function awnings(b,mobile){
  const step=mobile?4:8
  for(const [s,n,w,e,hw,he] of canopies){
    const waves=Math.round((n-s)/.37),N=waves*step,at=(i,t)=>{
      const q=i/N,sag=.10*Math.sin(Math.PI*t),fold=.066*Math.abs(Math.sin(Math.PI*q*waves))
      return [s+(n-s)*q,hw+(he-hw)*t-.014-sag*.35-fold,w+(e-w)*t]
    }
    const M=mobile?3:6
    for(let i=0;i<N;i++){
      for(let j=0;j<M;j++)b.face(K.cloth,AMBER,[at(i,j/M),at(i,(j+1)/M),at(i+1,(j+1)/M),at(i+1,j/M)],.3)
      // 折り目の端は生成りの縁が見える
      for(const t of [0,1]){
        const p=at(i,t),q=at(i+1,t),h=(t?he:hw)+.004,o=t?.004:-.004
        b.face(K.paint,0xe9dfc4,[[p[0],p[1],p[2]+o],[q[0],q[1],q[2]+o],[q[0],h,q[2]+o],[p[0],h,p[2]+o]])
      }
    }
    // 幕を送る白い引き紐
    for(const u of [s+.12,n-.12])b.pipe(K.paint,0xd9d6cd,[[u,3.2,w+.16],[u,hw+.02,w+.17],[u,1.35,w+.17]],.007,4)
  }
}
// 電球の列。戻り値は電球の位置。
export function strings(b,mobile){
  const bulbs=[],gap=mobile?.42:.28
  const hang=(a,c,sag)=>{
    const L=Math.hypot(...a.map((x,i)=>x-c[i])),n=Math.max(2,Math.round(L/gap)),path=[]
    for(let i=0;i<=n;i++){const t=i/n,p=[0,1,2].map(k=>a[k]+(c[k]-a[k])*t);p[1]-=sag*4*t*(1-t);path.push(p);if(i&&i<n)bulbs.push(p)}
    b.pipe(K.paint,BLACK,path,.006,3)
  }
  for(const [s,n,w,e,hw,he] of canopies){
    hang([s-.05,hw+.02,w+.1],[s-.05,he+.02,e-.1],.1)
    hang([n+.05,hw+.0,w+.1],[n+.05,he+.0,e-.1],.13)
    hang([s+.06,hw-.1,w+.3],[n-.06,he-.12,e-.3],.16)
  }
  // 注文口の前と吹抜けの上を渡る列
  hang([1.86,2.72,-7.3],[3.85,2.9,-3.4],.2);hang([1.86,2.72,-2.7],[3.85,2.9,.3],.18);hang([1.86,2.7,.95],[3.85,2.9,4.5],.18)
  hang([-3.3,2.74,-2.7],[-.1,2.6,.9],.22)
  return bulbs
}
// 角材を組んだ机と長椅子。x が長手。
function desk(b,L,y,seed){
  const w=.6
  for(let i=0;i<4;i++){const z=-w/2+i*w/4;b.box(K.woodV,WOOD,-L/2,L/2,y+.655,y+.7,z+.003,z+w/4-.003,seed+i*.21)}
  for(const s of [-1,1]){
    const x=s*(L/2-.1)
    b.box(K.woodU,WOOD,x-.03,x+.03,y+.565,y+.655,-.27,.27,seed+.5)
    for(const z of [-.09,.09])b.box(K.woodY,WOOD,x-.022,x+.022,y+.09,y+.565,z-.078,z+.078,seed+z)
    b.box(K.woodU,WOOD,x-.03,x+.03,y,y+.09,-.3,.3,seed+.7)
  }
  b.box(K.woodV,WOOD,-L/2+.12,L/2-.12,y+.27,y+.41,-.02,.02,seed+.33)
  for(const z of [-.042,.042])b.box(K.woodY,WOOD,-.045,.045,y+.2,y+.655,z-.02,z+.02,seed+.9)
}
function seat(b,L,y,seed){
  for(const z of [-.076,.076])b.box(K.woodV,WOOD,-L/2,L/2,y+.38,y+.42,z-.073,z+.073,seed+z)
  for(const s of [-1,1]){
    const x=s*(L/2-.13)
    b.box(K.woodU,WOOD,x-.025,x+.025,y+.315,y+.38,-.135,.135,seed+.4)
    b.box(K.woodY,WOOD,x-.02,x+.02,y+.07,y+.315,-.08,.08,seed+.6)
    b.box(K.woodU,WOOD,x-.025,x+.025,y,y+.07,-.15,.15,seed+.8)
  }
  b.box(K.woodV,WOOD,-L/2+.15,L/2-.15,y+.15,y+.25,-.017,.017,seed+.2)
  b.box(K.woodY,WOOD,-.035,.035,y+.13,y+.38,.017,.05,seed+.1)
}
// at() の x は東、a=π/2 で北を向く。木目の番号は回した後の向きに合わせて付け替える。
const swap=b=>({box:(k,...r)=>b.box(k===K.woodV?K.woodU:k===K.woodU?K.woodV:k,...r)})
export function furniture(b){
  const y=F+SKIN
  tables.forEach(([u,v,L,a],i)=>b.at([u,y,v],a*Math.PI/2,()=>desk(a?swap(b):b,L,0,i*.17)))
  benches.forEach(([u,v,L,a],i)=>b.at([u,y,v],a*Math.PI/2,()=>seat(a?swap(b):b,L,0,i*.23)))
  // 机の上の三角の案内札。文字は写真から読み取れないため、色の面だけにする。
  tables.forEach(([u,v,L,a],i)=>{
    if(i%3!==1)return
    b.at([u,y+.7,v],a*Math.PI/2+.12*(i%5-2),()=>{
      const x=L/2-.2,p=[[-.07,0,.05],[.07,0,.05],[.07,.125,0],[-.07,.125,0]],m=(q,s)=>q.map(([c,h,z])=>[x+c,h,z*s])
      b.face(K.paint,0xf0f0ec,m(p,1));b.face(K.paint,0xf0f0ec,m([p[1],p[0],p[3],p[2]],-1))
      const n=[[-.052,.03,.0395],[.052,.03,.0395],[.052,.092,.0147],[-.052,.092,.0147]]
      b.face(K.paint,0x4c63a4,n.map(([c,h,z])=>[x+c,h,z+.001]))
    })
  })
}
// 注文口の前の、赤い帯の仕切り
export function queue(b){
  const y=F+SKIN
  ropes.forEach(([u,v],i)=>{
    b.lathe(K.metal,0x3b3b3d,[u,y,v],[[.155,0],[.155,.012],[.06,.03],[.026,.045]],16)
    b.lathe(K.metal,0x2d2d2f,[u,y,v],[[.026,.045],[.026,.9],[.034,.905],[.034,.965],[.0,.972]],10)
    if(i){const p=ropes[i-1];b.box(K.paint,0xc02a2c,u-.003,u+.003,y+.87,y+.92,p[1]+.03,v-.03)}
  })
}
