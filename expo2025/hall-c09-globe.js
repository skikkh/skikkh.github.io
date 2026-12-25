// C09 主展示。輪島塗大型地球儀「夜の地球」、台座、ガラス箱、都市パネル4面。
// 球の直径1mは公式資料の値。環・台座・箱は、公式写真と会期写真で球を基準にした比率から決めた。
import {vitrine,cities,caseWidth,caseDepth,inner,drape} from './hall-c09-plan.js'
import {globe,lamps} from './hall-c09-shade.js'
import {kind} from './hall-c09-form.js'
const K=kind,tau=Math.PI*2
const lacquer=[.012,.011,.012],black=[.03,.03,.034],soft=[.052,.053,.06]
export const towards=n=>n[0]?[0,0,n[0]>0?-1:1]:[n[1]>0?1:-1,0,0]
export function globeStand(b){
  const {x,y,z,r,tilt,lon}=globe,s=Math.sin(tilt),c=Math.cos(tilt)
  // 経度140度が入口側を向き、北極は入口から見て右へ23.4度傾く。
  const at=(la,lo)=>{
    const d=lo-lon*Math.PI/180,p=Math.sin(la),q=Math.cos(la),a=q*Math.cos(d),e=q*Math.sin(d)
    return [-s*p-c*e,c*p-s*e,-a]
  }
  const U=128,V=72,grid=[]
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const n=at(Math.PI*(.5-j/V),tau*(i/U-.5))
    grid.push(b.vertex([x+r*n[0],y+r*n[1],z+r*n[2]],n,[1,1,1],K.globe,i/U,j/V))
  }
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=grid[j*(U+1)+i],d=grid[(j+1)*(U+1)+i];b.index.push(a,d,d+1,a,d+1,a+1)}
  // 子午環。極軸を含む面にあり、入口から正対して見える。
  const ri=.522,ro=.578,t=.018,N=60
  const arc=(q,side,rad,dz)=>{const h=q*Math.PI,a=[-s*Math.cos(h)+side*-c*Math.sin(h),c*Math.cos(h)+side*-s*Math.sin(h)];return [x+rad*a[0],y+rad*a[1],z+dz]}
  for(const side of [1,-1])for(let i=0;i<N;i++){
    const a=i/N,d=(i+1)/N
    for(const face of [-1,1]){
      // 表から見て北極の右側は正字、左側は鏡字用の段を使う。
      const v=side*face<0?0:.5
      b.quad(arc(a,side,ro,face*t),arc(d,side,ro,face*t),arc(d,side,ri,face*t),arc(a,side,ri,face*t),lacquer,K.scale,[a,v+.004,d,v+.004,d,v+.496,a,v+.496])
    }
    b.quad(arc(a,side,ro,-t),arc(d,side,ro,-t),arc(d,side,ro,t),arc(a,side,ro,t),[.36,.225,.095],K.ware)
    b.quad(arc(a,side,ri,-t),arc(d,side,ri,-t),arc(d,side,ri,t),arc(a,side,ri,t),[.2,.13,.06],K.ware)
  }
  // 両極の軸受けと、北極の外へ出る小さな金の摘み。
  for(const e of [1,-1])b.tube([[x-s*e*.497,y+c*e*.497,z],[x-s*e*.526,y+c*e*.526,z]],.013,[.66,.6,.5],K.metal,12)
  b.tube([[x-s*.576,y+c*.576,z],[x-s*.6,y+c*.6,z],[x-s*.622,y+c*.622,z]],q=>.014*(1-q*.75),[.62,.42,.17],K.ware,12)
  // 水平環。上面だけに朱の雲形。
  b.lathe(x,y,z,[[.588,0],[.766,0]],lacquer,K.ring,112)
  b.lathe(x,y,z,[[.588,0],[.588,-.042],[.588,-.042],[.73,-.05],[.755,-.052],[.772,-.04],[.778,-.022],[.774,-.006],[.766,0]],lacquer,K.lacquer,112)
  // 台座の円盤。中心へ向かって段を重ね、子午環の下端を受ける。
  const f=vitrine.base
  b.lathe(x,f,z,[[0,.2],[.4,.2],[.455,.215],[.478,.24],[.478,.262],[.462,.285],[.44,.292],[.44,.292],[.425,.275],[.33,.27],[.33,.27],[.322,.292],[.3,.296],[.3,.296],[.285,.28],[.205,.28],[.205,.28],[.197,.31],[.17,.316],[.17,.316],[.155,.3],[.112,.3],[.112,.3],[.11,.4],[.118,.52],[.1,.54],[.03,.54]],lacquer,K.lacquer,72)
  // 四本の柱は環の45度方向。横木の先に四角い受けと丸脚。
  for(let i=0;i<4;i++){
    const q=Math.PI/4+i*Math.PI/2,C=Math.cos(q),S=Math.sin(q),px=x+.685*C,pz=z+.685*S
    b.bar([x+.2*C,f+.185,z+.2*S],[x+.79*C,f+.185,z+.79*S],.085,.062,lacquer,K.lacquer)
    b.bar([x+.6*C,f+.19,z+.6*S],[x+.79*C,f+.19,z+.79*S],.155,.08,lacquer,K.lacquer)
    b.lathe(px,f,pz,[[.052,.23],[.062,.245],[.052,.262],[.052,.262],[.044,.275],[.047,.6],[.047,.6],[.052,.608],[.047,.617],[.047,.617],[.041,1.0],[.047,1.02],[.047,1.02],[.056,1.034],[.05,1.05],[.05,1.05],[.066,1.082]],lacquer,K.lacquer,28)
    b.lathe(px+.03*C,f,pz+.03*S,[[.0,.0],[.032,.004],[.062,.028],[.074,.066],[.064,.104],[.046,.12],[.036,.13],[.04,.152]],lacquer,K.lacquer,28)
  }
}
export function glassRoom(b,g){
  const {x,z,half:h,top,base}=vitrine
  b.quad([x-h,base,z+h],[x+h,base,z+h],[x+h,base,z-h],[x-h,base,z-h],[.36,.352,.34],K.carpet)
  b.box(x-h,x+h,0,base-.002,z-h,z+h,black,K.matte,'tb')
  for(const i of [-1,1])for(const j of [-1,1])b.box(x+i*h-.07,x+i*h+.07,base,top,z+j*h-.07,z+j*h+.07,soft,K.matte,'b')
  for(const i of [-1,1]){
    b.box(x+i*h-.07,x+i*h+.07,top-.14,top,z-h,z+h,soft);b.box(x-h,x+h,top-.14,top,z+i*h-.07,z+i*h+.07,soft)
    b.box(x+i*h-.05,x+i*h+.05,base,base+.05,z-h,z+h,black);b.box(x-h,x+h,base,base+.05,z+i*h-.05,z+i*h+.05,black)
    // 灯具を吊る横桟。
    b.box(x-h,x+h,top-.1,top-.05,z+i*1.62-.03,z+i*1.62+.03,black);b.box(x+i*1.62-.03,x+i*1.62+.03,top-.1,top-.05,z-h,z+h,black)
  }
  b.quad([x-h,top-.02,z-h],[x+h,top-.02,z-h],[x+h,top-.02,z+h],[x-h,top-.02,z+h],[.06,.062,.07],K.matte)
  for(const [a,y,c] of lamps){
    const dx=(x-a)*.16,dz=(z-c)*.16
    b.tube([[a-dx*.34,y+.12,c-dz*.34],[a,y,c]],.042,black,K.matte,14)
    b.tube([[a+dx*.004,y-.002,c+dz*.004],[a+dx*.02,y-.012,c+dz*.02]],q=>.036*(1-q),[3.1,3.05,2.9],K.glow,14)
  }
  // 床の埋込灯4か所と、奥の両隅にある黒い箱。
  for(const i of [-1,1])for(const j of [-1,1])b.lathe(x+i*.98,base,z+j*.98,[[0,.004],[.056,.004],[.056,.004],[.07,.002]],[1.9,1.86,1.72],K.glow,20)
  for(const i of [-1,1])b.box(x+i*1.62-.31,x+i*1.62+.31,base,base+.8,z+1.31,z+1.93,soft)
  for(const i of [-1,1]){
    g.quad([x-h+.07,base+.05,z+i*h],[x+h-.07,base+.05,z+i*h],[x+h-.07,top-.14,z+i*h],[x-h+.07,top-.14,z+i*h],[1,1,1],0)
    g.quad([x+i*h,base+.05,z-h+.07],[x+i*h,base+.05,z+h-.07],[x+i*h,top-.14,z+h-.07],[x+i*h,top-.14,z-h+.07],[1,1,1],0)
  }
}
export function cityCases(b,g,uvTown,uvSheet){
  const w=caseWidth/2,D=caseDepth,grey=[.27,.277,.292]
  for(const {id,x,z,n} of cities){
    const r=towards(n)
    // 壁の点から、a=横（正対して右が正）、y=高さ、d=手前。
    const at=(a,y,d)=>[x+r[0]*a+n[0]*d,y,z+r[2]*a+n[1]*d]
    const rect=(a0,a1,y0,y1,d,col,k,t)=>b.quad(at(a0,y0,d),at(a1,y0,d),at(a1,y1,d),at(a0,y1,d),col,k,t)
    const slab=(a0,a1,y0,y1,d0,d1,col,k=0)=>{
      rect(a0,a1,y0,y1,d1,col,k)
      b.quad(at(a0,y1,d1),at(a1,y1,d1),at(a1,y1,d0),at(a0,y1,d0),col,k);b.quad(at(a0,y0,d0),at(a1,y0,d0),at(a1,y0,d1),at(a0,y0,d1),col,k)
      b.quad(at(a0,y0,d0),at(a0,y0,d1),at(a0,y1,d1),at(a0,y1,d0),col,k);b.quad(at(a1,y0,d1),at(a1,y0,d0),at(a1,y1,d0),at(a1,y1,d1),col,k)
    }
    slab(-w,w,0,.84,0,D,black);slab(-w-.01,w+.01,.84,.872,0,D+.01,[.36,.365,.375])
    slab(-w,w,.872,2.36,0,.095,grey);slab(-w-.02,w+.02,2.36,2.5,0,D+.02,black)
    // 画面の背後に離して掛けた黒漆の板。側面は厚み25mm。
    slab(-.52,.52,1.125,1.97,.135,.16,lacquer,K.lacquer)
    const [u0,v0,u1,v1]=uvTown[id];rect(-.52,.52,1.125,1.97,.162,[1,1,1],K.city,[u0,v1,u1,v1,u1,v0,u0,v0])
    // コの字の台。上面が下から来る光を受ける。
    slab(-.23,.23,.95,.972,.26,.43,[.95,.95,.9],K.glow);slab(-.23,-.15,.872,.95,.26,.43,[.5,.5,.5]);slab(.15,.23,.872,.95,.26,.43,[.5,.5,.5])
    const [a,c,e,f]=uvSheet[id];slab(-.085,.085,.655,.76,D,D+.012,black);rect(-.085,.085,.655,.76,D+.014,[.94,.94,.94],K.print,[a,f,e,f,e,c,a,c])
    for(const q of [-.34,.34]){const o=at(q,2.33,.42);b.box(o[0]-.03,o[0]+.03,2.3,2.36,o[2]-.03,o[2]+.03,[1.25,1.3,1.4],K.glow)}
    g.quad(at(-w,.872,D),at(w,.872,D),at(w,2.36,D),at(-w,2.36,D),[1,1,1],0)
    for(const q of [-w,w])g.quad(at(q,.872,.095),at(q,.872,D),at(q,2.36,D),at(q,2.36,.095),[1,1,1],0)
    // ガラスの小口は青緑に見える。
    for(const q of [-w,w]){const m=at(q,.872,D),k=at(q,2.36,D);b.bar(m,k,.01,.01,[.1,.3,.31],K.glow)}
  }
}
export function hallDrapes(b,curtain){
  const gap=.045,o={depth:.03}
  curtain(b,[inner.x0,inner.z1-gap],[inner.x1,inner.z1-gap],4.12,o)
  curtain(b,[inner.x0+gap,drape],[inner.x0+gap,inner.z1],4.12,o);curtain(b,[inner.x1-gap,drape],[inner.x1-gap,inner.z1],4.12,o)
}
