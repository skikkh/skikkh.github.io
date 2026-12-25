// L08 白い膜張りの床と階段、水風呂と風船の屋根、椅子のある天幕、海側の寝椅子。
// 主要寸法は竣工写真1・2・5・14・17・20・23・26 の逆算。床の細かな折れ面は主な段差だけにまとめた。
import {GROUND,DECK,TERRACE,BLOOM,heat,bath,lounge,stairs,ramp,seaSteps,rise,deckAt,terrace,tent,deckLoop,chairs,loungers,petals,poolEdge} from './hall-l08-plan.js'
import {rad,sunMark} from './hall-l08-kit.js'

const sheet=0xe3e5e8,side=0xd3d6da,seam=0xb9bdc2,alu=0x9ba0a6,steel=0xa9adb0,resin=0xd8d2c4
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

export function decking(b,gravel){
  const hole=Array.from({length:72},(_,i)=>{const a=i/72*Math.PI*2,r=poolEdge(a,.6);return [bath.u+Math.cos(a)*r,bath.v+Math.sin(a)*r]})
  // 折れ線で三つに分け、中央はラウンジへ緩やかに上がる面にする。
  const cut=(loop,line,sign)=>loop.flatMap((a,i)=>{
    const c=loop[(i+1)%loop.length],p=(a[0]-line)*sign,q=(c[0]-line)*sign,out=p>=0?[a]:[]
    if(p*q<0){const t=p/(p-q);out.push([line,a[1]+(c[1]-a[1])*t])}
    return out
  })
  const flat=cut(deckLoop,rise.u0,1),rest=cut(deckLoop,rise.u0,-1)
  b.deck(flat,0,DECK,sheet,side,[hole])
  b.deck(cut(rest,rise.u1,1),0,deckAt,0xe0e2e5,side);b.deck(cut(rest,rise.u1,-1),0,deckAt,sheet,side)
  // 膜の継ぎ目と留め具の並び。
  for(const line of [[[rise.u0,6.1],[rise.u0,10.75]],[[rise.u1,6.1],[rise.u1,11.3]],[[rise.u1,8.4],[rise.u0,7.7]],[[14.9,11.0],[15.4,6.2]],[[11.2,10.3],[14.7,7.6],[15.4,6.2]],[[18.6,11.5],[18.9,6.6],[20.5,6.7]],[[15.4,6.2],[21.1,6.0]]])
    for(let i=1;i<line.length;i++){
      const [a,c]=[line[i-1],line[i]],len=Math.hypot(c[0]-a[0],c[1]-a[1]),t=Math.atan2(c[1]-a[1],c[0]-a[0])/rad
      const n=Math.ceil(len/.42),at=q=>[a[0]+(c[0]-a[0])*q/n,a[1]+(c[1]-a[1])*q/n],e=[-(c[1]-a[1])/len*.008,(c[0]-a[0])/len*.008]
      for(let q=0;q<n;q++){
        const [x,y]=at(q),[z,w]=at(q+1),[o,r]=at(q+.5),h=deckAt(x)+.004,k=deckAt(z)+.004
        b.face([[x-e[0],h,y-e[1]],[z-e[0],k,w-e[1]],[z+e[0],k,w+e[1]],[x+e[0],h,y+e[1]]],seam)
        b.box(o,r,deckAt(o)+.002,deckAt(o)+.009,.022,.022,t,0x8d9196)
      }
    }
  // 椅子の段と斜めの縁。
  const t=terrace,k=t.slope,H=TERRACE
  b.face([[t.u0,H,t.v0],[t.u1,H,t.v0],[t.u1,H,t.v1],[t.u0,H,t.v1]],0xe6e8ea)
  const bend=[t.u0,rise.u1,rise.u0,t.u1]
  for(let i=0;i<3;i++){const [p,q]=[bend[i],bend[i+1]];b.face([[p,H,t.v1],[q,H,t.v1],[q,deckAt(q)+.003,t.v1+k],[p,deckAt(p)+.003,t.v1+k]],0xd9dce0)}
  b.face([[t.u1,H,t.v1],[t.u1,DECK+.003,t.v1+k],[t.u1+k,DECK+.003,t.v1+k]],0xd9dce0)
  b.face([[t.u1,H,t.v0],[t.u1,H,t.v1],[t.u1+k,DECK+.003,t.v1+k],[t.u1+k,DECK+.003,t.v0]],0xdee1e4)
  b.face([[t.u0,rise.top,t.v0],[t.u0,rise.top,t.v1+k],[t.u0,H,t.v1],[t.u0,H,t.v0]],side)
  for(let u=t.u0+.3;u<t.u1;u+=.5)b.slab(u-.011,u+.011,H,H+.006,t.v1-.05,t.v1-.028,0x8d9196)
  // 海側の大階段。膜で包んだ丸い段鼻が少し垂れる。
  const {foot,top,half,count}=stairs,x=top[0]-foot[0],y=top[1]-foot[1],len=Math.hypot(x,y),e=[x/len,y/len],f=[-e[1],e[0]],run=len/(count-1)
  const at=(a,q)=>[foot[0]+e[0]*a+f[0]*q,foot[1]+e[1]*a+f[1]*q],riser=(DECK-GROUND)/count
  for(let i=0;i<count;i++){
    const h=GROUND+riser*(i+1),a=run*i,n=12
    const nose=(s,d,z)=>{const q=(s*2-1)*half,p=at(a+d,q);return [p[0],h+z-.012*Math.abs(Math.sin(s*Math.PI*5)),p[1]]}
    b.grid((s,q)=>[nose(s,.03,-riser),nose(s,.0,-.05),nose(s,.015,-.008),nose(s,.05,0),nose(s,i<count-1?run+.03:.12,0)][Math.round(q*4)],n,4,i%2?0xdde0e4:0xe3e5e9)
    for(const q of [-half,half]){
      const [p,r]=[at(a,q),at(len+.02,q)]
      b.face([[p[0],h-riser,p[1]],[r[0],h-riser,r[1]],[r[0],h,r[1]],[p[0],h,p[1]]],side)
    }
  }
  // 階段と植え込みの間の細い斜路。
  const [r0,r1,r2,r3]=ramp
  b.face([[r0[0],GROUND+.012,r0[1]],[r1[0],GROUND+.012,r1[1]],[r2[0],deckAt(r2[0])+.004,r2[1]],[r3[0],deckAt(r3[0])+.004,r3[1]]],0xd7dade)
  b.face([[r1[0],0,r1[1]],[r2[0],0,r2[1]],[r2[0],deckAt(r2[0]),r2[1]],[r1[0],GROUND+.01,r1[1]]],side)
  // 寝椅子のある舗装へ下りる段。
  const s=seaSteps
  for(let i=0;i<s.count-1;i++){
    const h=rise.top-(rise.top-GROUND)*(i+1)/s.count
    b.slab(s.u0,s.u1,0,h,s.v+s.run*i,s.v+s.run*(i+1),i%2?sheet:0xdfe2e5)
  }
  // ラウンジの台。床との差は約7cm。
  const ring=(r,n=30)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [lounge.u+Math.cos(a)*r,lounge.v+Math.sin(a)*r]})
  b.deck(ring(3.66,48),0,BLOOM-.006,sheet,side,[ring(3.3).reverse()])
  // 粒の見える樹脂舗装。
  gravel.face([[18.6,GROUND,10.9],[31.72,GROUND,11.35],[31.72,GROUND,14.95],[18.6,GROUND,14.95]],0x8a8277)
  gravel.face([[3.4,GROUND,12.9],[10.8,GROUND,12.4],[10.8,GROUND,15.4],[3.4,GROUND,15.4]],0x8a8277)
  // 熱室脇の低い手すり枠。
  const [p,q]=[[20.33,9.76],[19.35,10.16]]
  for(const o of [p,q])b.bar([o[0],DECK-.02,o[1]],[o[0],DECK+1.28,o[1]],.05,.05,0xeceae4)
  for(const h of [1.255,.93])b.bar([p[0],DECK+h,p[1]],[q[0],DECK+h,q[1]],.05,.05,0xeceae4)
  // 床下の送風口に付く記号の格子。写真14。
  sunMark(b,[11.45,.62,11.02],[-.98,0,-.17],[0,1,0],.2,0x5b6066)
}

export function waterBath(b,film,glow,bed){
  const {u,v}=bath
  // 層状に積まれた灰色の縁。内側の壁は底まで続く。
  const prof=[[0,bath.bed]]
  for(let y=.06;y<1.05;y+=.075)prof.push([prof.length%2?.04:0,y])
  bed.lathe(u,v,prof,0x5d6062,72,poolEdge)
  const rim=[[1.0,1.02],[1.012,1.06],[1.03,1.075],[1.035,1.095],[1.065,1.11],[1.075,1.128],[1.12,1.138],[1.20,1.135],[1.225,1.12],[1.262,1.112],[1.275,1.092],[1.31,1.08],[1.318,1.05],[1.335,1.03],[1.335,DECK-.01]]
  b.lathe(u,v,rim.map(([r,y],i)=>[(r-1)/.335,y,i%2?0x777673:0x64635f]),0x6b6a66,108,poolEdge)
  bed.disc(u,v,bath.bed,.1,0xe6ece8,72,poolEdge)
  // 白い玉石。
  let seed=71;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  for(let i=0;i<420;i++){
    const a=rnd()*6.283,r=Math.sqrt(rnd())*(poolEdge(a,0)-.05),s=.022+.02*rnd(),x=u+Math.cos(a)*r,z=v+Math.sin(a)*r,y=bath.bed+.012,t=rnd()*3
    const c=[.8+.16*rnd(),.86+.11*rnd(),.84+.1*rnd()],top=[x,y+s*.8,z],loop=Array.from({length:5},(_,k)=>{const q=t+k*1.2566;return [x+Math.cos(q)*s*1.3,y,z+Math.sin(q)*s]})
    for(let k=0;k<5;k++)bed.face([loop[k],loop[(k+1)%5],top],c)
  }
  // 手すり側の三枚の踏み板。
  for(const [i,y] of [.70,.42,.14].entries()){
    const loop=Array.from({length:9},(_,k)=>{const a=(-128+9.5*k)*rad,r=.9;return [u+Math.cos(a)*r,v+Math.sin(a)*r]})
    loop.push([u+.42-.03*i,v-.50+.17*i],[u-.42+.03*i,v-.50+.17*i]);bed.deck(loop,y-.045,y,0xb7c0be,0x8d9694)
  }
  for(const q of [-.43,.43])b.tube([[u+q,.55,v-.74],[u+q,1.62,v-.80],[u+q,1.79,v-.88],[u+q,1.84,v-1.02],[u+q,1.79,v-1.16],[u+q,1.62,v-1.23],[u+q,DECK,v-1.36]],.021,steel,10),b.tube([[u+q,1.32,v-.79],[u+q,1.32,v-1.33]],.014,steel,8)
  // 五枚の膜。四つの頂点（先端・首・床の二点）をもつ空気膜を、骨は首で交差する二本組で描く。
  for(const g of petals){
    const c=Math.cos(g*rad),s=Math.sin(g*rad),at=(r,y,w)=>[u+c*r-s*w,y,v+s*r+c*w]
    const tip=at(1.33,5.06,0),neck=at(.17,4.08,0),L=at(1.41,DECK+.05,-.53),R=at(1.41,DECK+.05,.53)
    const patch=(A,B,C,swell,dir)=>film.grid((p,t)=>{
      const e=mix(mix(A,B,t),mix(A,C,t),p),k=swell*Math.sin(Math.PI*Math.min(1,t*1.02))*Math.sin(Math.PI*p)
      return [e[0]+dir[0]*k,e[1],e[2]+dir[1]*k]
    },8,12,0xe0e1e2)
    patch(tip,L,R,.2,[c,s])
    patch(tip,neck,L,.1,[s,-c]);patch(tip,neck,R,.1,[-s,c])
    patch(neck,L,R,-.06,[c,s])
    b.bar(L,R,.05,.06,alu)
    for(const w of [-.045,.045]){
      b.bar(at(1.35,DECK,w),at(.15,4.1,w),.05,.075,alu)
      b.bar(at(.13,4.03,w),at(1.35,5.12,w),.05,.075,alu)
    }
    glow.bar(at(1.285,DECK+.12,0),at(.15,3.96,0),.018,.012,[.86,.88,1.25])
    b.slab(u+c*1.30-.05,u+c*1.30+.05,DECK,DECK+.05,v+s*1.30-.05,v+s*1.30+.05,0x7f8488)
    // 先端どうしと風船を留める細い索。
    const h=petals[(petals.indexOf(g)+1)%5]*rad;b.tube([at(.86,4.68,0),[u+Math.cos(h)*.86,4.68,v+Math.sin(h)*.86]],.004,0x6d7175,4)
  }
  // 首の輪、投光器、雨の出る円盤、交差する支持棒、風船。
  b.lathe(u,v,[[.10,3.94],[.2,3.96],[.2,4.12],[.10,4.15]],0x6f7479,20)
  b.lathe(u,v,[[.0,3.72],[.085,3.72],[.1,3.76],[.1,3.92],[.05,3.96]],0x8b8f93,16)
  b.lathe(u+.16,v-.05,[[0,3.50],[.15,3.50],[.15,3.525],[.02,3.55],[.012,3.92]],0xb9bdc0,24)
  for(let i=0;i<12;i++)for(const d of [-1,1]){
    const a=i/12*Math.PI*2,q=a+d*1.05
    b.tube([[u+Math.cos(a)*.13,4.14,v+Math.sin(a)*.13],[u+Math.cos((a+q)/2)*.105,4.6,v+Math.sin((a+q)/2)*.105],[u+Math.cos(q)*.24,5.15,v+Math.sin(q)*.24]],.008,0x53575b,5)
  }
  b.ring(u,v,5.16,.25,.022,0x606468,24)
  const Y=6.2,rx=1.2,ry=1.11
  film.lathe(u,v,Array.from({length:23},(_,i)=>{const a=-Math.PI/2+Math.PI*i/22;return [Math.cos(a)*rx,Y+Math.sin(a)*ry]}),0xe7e8e9,48,(a,r)=>r*(1-.007*Math.pow(Math.abs(Math.cos(a*8)),14)))
  b.ring(u,v,Y-.17,rx*.992,.026,0xd4d6d7,48)
  for(let i=0;i<4;i++){const a=(36+90*i)*rad;b.box(u+Math.cos(a)*(rx+.01),v+Math.sin(a)*(rx+.01),Y-.21,Y-.13,.05,.08,a/rad,0x5f6366)}
}

export function shelter(b,film,glow){
  const {u0,u1,v0,v1}=tent,low=3.22,bend=3.68,high=4.06,vb=v1-.42
  const section=[[v0,DECK-.02],[v0,high],[vb,bend],[v1,low]]
  const n=6
  for(let i=0;i<=n;i++){
    const u=u0+(u1-u0)*i/n
    b.bar([u,DECK-.02,v0],[u,high,v0],.075,.075,alu);b.bar([u,high,v0],[u,bend,vb],.07,.09,alu);b.bar([u,bend,vb],[u,low,v1],.07,.09,alu)
  }
  for(const [v,y] of [[v0,high],[vb,bend],[v1,low],[v0,DECK+1.02]])b.bar([u0,y,v],[u1,y,v],.075,.07,alu)
  for(const u of [u0,u1]){b.bar([u,DECK-.02,v1],[u,low,v1],.09,.09,0xd6d8d8);b.bar([u,DECK+1.02,v0],[u,DECK+1.02,v1],.06,.05,alu)}
  // 半透明の屋根布は支点間でわずかに垂れる。背面と両妻は白布、上段は透ける窓。
  for(let i=0;i<n;i++){
    const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n
    film.grid((s,t)=>[a+(c-a)*s,high+.045+(bend-high)*t-.035*Math.sin(Math.PI*s)*Math.sin(Math.PI*t),v0+(vb-v0)*t],6,4,0xd9dde2)
    film.grid((s,t)=>[a+(c-a)*s,bend+.045+(low-bend)*t,vb+(v1+.03-vb)*t],3,1,0xe2e5e8)
    film.grid((s,t)=>[a+(c-a)*s,DECK-.01+(high-DECK)*t,v0-.045+.02*Math.sin(Math.PI*s)*Math.sin(Math.PI*t)],6,4,0xe4e6e8)
  }
  for(const u of [u0-.045,u1+.045])film.face([[u,DECK-.02,v0],[u,DECK-.02,v1],[u,low,v1],[u,bend,vb],[u,high,v0]],0xe2e4e7)
  // 荷物掛けの横棒と曲がった鉤。
  b.bar([15.3,DECK+1.72,v0+.09],[20.85,DECK+1.72,v0+.09],.03,.05,steel)
  for(let u=9.1;u<20.8;u+=u<15?.5:.38){const y=u<15?TERRACE+1.42:DECK+1.70;b.tube([[u,y+.05,v0+.1],[u,y-.05,v0+.12],[u,y-.09,v0+.16],[u,y-.05,v0+.2],[u,y-.01,v0+.2]],.007,0x8b8f92,5)}
  b.bar([9.0,TERRACE+1.44,v0+.09],[14.9,TERRACE+1.44,v0+.09],.03,.05,steel)
  // 熱室前の二台のシャワー。白い柱、混合栓、ホースと手元の頭。
  for(const [u,v] of [[20.72,5.45],[19.55,5.38]]){
    b.slab(u-.045,u+.045,DECK,DECK+2.2,v-.045,v+.045,0xe9e8e3)
    b.tube([[u-.1,DECK+1.02,v+.08],[u+.1,DECK+1.02,v+.08]],.024,steel,9)
    b.tube([[u,DECK+1.02,v+.05],[u,DECK+1.95,v+.055],[u,DECK+2.03,v+.13],[u,DECK+2.03,v+.3]],.011,steel,7)
    b.lathe(u,v+.31,[[0,DECK+1.985],[.1,DECK+1.985],[.1,DECK+2.0],[.015,DECK+2.03]],steel,18)
    b.tube([[u+.06,DECK+1.0,v+.1],[u+.13,DECK+.72,v+.12],[u+.12,DECK+.9,v+.13],[u+.09,DECK+1.22,v+.09]],.008,0x777c80,6)
    b.tube([[u+.09,DECK+1.2,v+.09],[u+.1,DECK+1.36,v+.13]],.017,0x3f4346,8)
    b.slab(u-.16,u+.16,DECK+.002,DECK+.006,v+.18,v+.5,0x8f959a)
  }
  // 音響の小箱と灯り。
  for(const u of [10.7,14.9,18.9])b.slab(u-.11,u+.11,3.02,3.2,v0+.08,v0+.26,0x55595d)
  glow.slab(u0+.2,u1-.2,low+.02,low+.034,v1-.08,v1-.055,[.62,.68,1.2])
  chairs.forEach(([u,v])=>armchair(b,u,TERRACE,v));loungers.forEach(([u,v])=>lounger(b,u,GROUND,v))
}

// 断面が長方形の細い帯を、点列 [v,y] に沿わせる。
function slat(b,u,path,w,t,color){
  b.grid((s,q)=>{
    const i=Math.round(s*(path.length-1)),p=path[i],a=path[Math.max(0,i-1)],c=path[Math.min(path.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])
    const n=[-(c[1]-a[1])/l,(c[0]-a[0])/l],k=Math.round(q*4)%4,x=k===0||k===3?-1:1,z=k<2?1:-1
    return [u+x*w/2,p[1]+n[1]*z*t/2,p[0]+n[0]*z*t/2]
  },path.length-1,4,color)
}
function armchair(b,u,y,v){
  // 背は長棟側、座面は海側。
  const path=[[.36,.40],[.30,.425],[.05,.40],[-.17,.385],[-.25,.43],[-.30,.6],[-.40,.93]].map(([a,h])=>[v+a,y+h])
  for(let i=0;i<9;i++)slat(b,u-.24+.06*i,path,.043,.016,0xcfc7b8)
  for(const [a,h] of [[-.40,.93],[-.27,.5],[.33,.415]])b.bar([u-.27,y+h,v+a],[u+.27,y+h,v+a],.03,.022,0xc8c0b0)
  for(const s of [-1,1]){
    b.tube([[u+s*.24,y+.39,v+.27],[u+s*.30,y,v+.40]],.017,0xc3bbab,7);b.tube([[u+s*.24,y+.39,v-.2],[u+s*.29,y,v-.42]],.017,0xc3bbab,7)
    slat(b,u+s*.31,[[v+.33,y+.60],[v+.1,y+.635],[v-.18,y+.625],[v-.35,y+.70]],.055,.02,0xd3cbbc)
    b.tube([[u+s*.27,y+.41,v+.24],[u+s*.31,y+.60,v+.28]],.013,0xc3bbab,6)
  }
}
function lounger(b,u,y,v){
  const path=[[-.88,.19],[-.72,.285],[-.52,.39],[-.32,.41],[-.12,.325],[.08,.255],[.26,.27],[.44,.38],[.64,.55],[.84,.74]].map(([a,h])=>[v+a,y+h])
  for(let i=0;i<14;i++)slat(b,u-.31+.0477*i,path,.034,.016,0xcac5b8)
  for(const i of [1,3,5,7,9])b.bar([u-.33,path[i][1]-.018,path[i][0]],[u+.33,path[i][1]-.018,path[i][0]],.034,.018,0xb9b4a7)
  for(const s of [-1,1])b.tube([[u+s*.31,y+.02,v-.62],[u+s*.31,y+.37,v-.5],[u+s*.31,y+.3,v+.02],[u+s*.31,y+.02,v+.16],[u+s*.31,y+.02,v+.5],[u+s*.31,y+.47,v+.58]],.015,0xb4afa2,6)
}
