// 団体休憩所 東（E43、建築物0-10）の屋根まわりの近景。丸柱、箱形の軒樋と帯金、折れて柱へ寄る竪樋、軒を受ける斜めの板、継手の板、膜の裏、直管の照明。
// 位置は公式VR 159・160・161番の画素を、柱の芯と軒の線へ投影して求めた。帯金は0.58m、押さえの横材は柱間の6等分。
// 屋根の面と梁は group-roofs.js のまま。西の休憩所（west-rest.js）と同じ製品なので、部材の色はそちらの値をそのまま使う。
export const eastRestRows={h:3.9215,s:-.15408,eave:5.075,end:31.99,
  back:[-4.06,-4.28,-3.92,-3.95,-3.98,-3.82,-4.01,-3.98],
  front:[4.02,3.79,4.17,4.12,4.09,4.27,4.06,4.12],
  columns:[-31,-22.125,-13.22,-4.43,4.405,13.3,22.075,30.905]}
const white=0xe9e7e3,pipe=0xe4e2de
// LOD3の角柱の三角形だけを一点へ畳む。索引の数は変えない。
function removePosts(meshes,[cx,cz,dx,dz],r){
  let n=0
  for(const m of meshes){
    if(m.isInstancedMesh||String(m.userData.group)!=='0')continue
    const g=m.geometry,idx=g.index?.array,p=g.attributes.position;if(!idx)continue
    const before=n
    for(let i=0;i<idx.length;i+=3){
      const q=[idx[i],idx[i+1],idx[i+2]].map(j=>{const a=p.getX(j)-cx,b=p.getZ(j)-cz;return [a*dx+b*dz,-a*dz+b*dx]})
      const k=r.columns.findIndex(u=>Math.abs(q[0][0]-u)<.23);if(k<0)continue
      const v=q[0][1]<0?r.back[k]:r.front[k]
      if(q.every(([a,b])=>Math.abs(a-r.columns[k])<.23&&Math.abs(b-v)<.23)){idx[i+1]=idx[i+2]=idx[i];n++}
    }
    if(n>before)g.index.needsUpdate=true
  }
  return n
}
export function eastRestRoof(meshes,b,at){
  const r=eastRestRows,{columns,eave,end}=r,s=b.skin,under=(v,drop=0)=>r.h+r.s*v-drop
  removePosts(meshes,at,r)
  const foot=[[.13,0],[.13,.012],[.095,.013]]
  r.back.forEach((v,i)=>s.lathe(columns[i],v,[...foot,[.095,under(v,.02)]],white,14))
  r.front.forEach((v,i)=>{
    const u=columns[i],p=u-.23,lip=under(eave)
    s.lathe(u,v,[...foot,[.095,under(v,.02)]],white,14)
    // 竪樋。軒樋の底から真下へ約0.35m、斜めに柱の北側へ寄り、柱に添って床まで下りる。
    s.tube([[p,.02,v],[p,2.5,v],[p,2.6,v+.09],[p,2.72,eave-.03],[p,2.82,eave+.07],[p,lip-.02,eave+.07]],.055,pipe,8)
    for(const y of [.45,1.6,2.5]){s.lathe(p,v,[[.055,y],[.063,y+.004],[.063,y+.032],[.055,y+.036]],0x9da1a5,8);s.box(p+.05,u-.085,y+.008,y+.028,v-.012,v+.012,0x9da1a5,{back:true})}
    // 軒の先を受ける斜めの板。柱の頭の下から、軒の近くの横材まで。
    const a=[v+.1,under(v,.5)],c=[eave-.42,under(eave-.42,.05)],t=.05
    for(const e of [-1,1]){
      const w=u+e*t
      s.quad(b.P(w,a[1],a[0]),b.P(w,c[1],c[0]),b.P(w,c[1],c[0]+.1),b.P(w,a[1]-.02,a[0]+.13),0xdfddd8);s.quad(b.P(w,a[1]-.02,a[0]+.13),b.P(w,c[1],c[0]+.1),b.P(w,c[1],c[0]),b.P(w,a[1],a[0]),0xdfddd8)
    }
    s.quad(b.P(u-t,a[1]-.02,a[0]+.13),b.P(u+t,a[1]-.02,a[0]+.13),b.P(u+t,c[1],c[0]+.1),b.P(u-t,c[1],c[0]+.1),0xd6d3cd);s.quad(b.P(u-t,c[1],c[0]+.1),b.P(u+t,c[1],c[0]+.1),b.P(u+t,a[1]-.02,a[0]+.13),b.P(u-t,a[1]-.02,a[0]+.13),0xd6d3cd)
  })
  // 柱の左右で弦材をつなぐ板とボルト。
  for(const line of [r.back,r.front])line.forEach((v,i)=>{for(const e of [-1,1]){
    const u=columns[i]+e*.7;if(Math.abs(u)>end-.2)continue
    s.box(u-.165,u+.165,under(v,.54),under(v,.02),v-.035,v+.035,0xdfddd8,{back:true})
    for(const x of [-.05,.05])for(const y of [.15,.28,.41])s.box(u+x-.011,u+x+.011,under(v,y+.011),under(v,y-.011),v-.045,v+.045,0xa9a7a2,{back:true})
  }})
  // 軒樋。低い軒の先に箱形で付き、0.58mごとに帯金。
  const gy=under(eave)
  s.box(-end-.05,end+.05,gy-.02,gy+.135,eave+.005,eave+.145,0xdde1e4,{back:true,top:false})
  for(let i=0,n=Math.round(2*end/.58);i<=n;i++){const u=-end+2*end*i/n;s.box(u-.013,u+.013,gy-.025,gy+.14,eave,eave+.151,0x9a9fa3,{back:true})}
  // 膜の裏。光を通す白い布。梁の際をわずかに暗くする。
  const frames=columns.flatMap((u,i)=>i?[(columns[i-1]+u)/2,u]:[u])
  const edge=[-end+.02,...frames,end-.02],vs=[-eave+.01,-2.6,0,2.6,eave-.01]
  b.on(1.28,.2) // 夜は下向きの照明の照り返しだけ。明るくすると床の映り込みに四角い切れ目が出る
  for(let i=1;i<edge.length;i++){
    const l=edge[i-1],e=edge[i],m=(l+e)/2
    for(let j=0;j<4;j++)for(const [p,q,f,g]of [[l,m,.93,1.02],[m,e,1.02,.93]])
      b.room.quad(b.P(p,under(vs[j],.014),vs[j]),b.P(q,under(vs[j],.014),vs[j]),b.P(q,under(vs[j+1],.014),vs[j+1]),b.P(p,under(vs[j+1],.014),vs[j+1]),0xefe9df,[f,g,g,f])
  }
  // 膜を押さえる細い横材（梁の間に2本）と、対角の引き線。
  const A=-eave+.1,B=eave-.12,q=.022
  for(let i=1;i<frames.length;i++)for(const f of [1/3,2/3]){
    const u=frames[i-1]+(frames[i]-frames[i-1])*f
    s.quad(b.P(u-q,under(A,.04),A),b.P(u+q,under(A,.04),A),b.P(u+q,under(B,.04),B),b.P(u-q,under(B,.04),B),0xd2cfc9)
    for(const e of [-1,1])s.quad(b.P(u+e*q,under(A,.04),A),b.P(u+e*q,under(B,.04),B),b.P(u+e*q,under(B,.004),B),b.P(u+e*q,under(A,.004),A),0xbdbab5)
  }
  for(let i=1;i<columns.length;i++)for(const [p,z]of [[-3.9,3.95],[3.95,-3.9]])s.tube([[columns[i-1]+.1,under(p,.12),p],[columns[i]-.1,under(z,.12),z]],.007,0x9b9893,3)
  // 直管の照明。柱の列と、その中間の梁の下に2台ずつ、梁に沿って付く。
  for(const u of frames)for(const v of [-2.05,2.05]){
    const y=under(v,.56)
    for(const e of [-.4,.4])s.box(u-.02,u+.02,y-.06,y+.03,v+e-.02,v+e+.02,0x55585b,{back:true})
    s.box(u-.06,u+.06,y-.09,y-.06,v-.62,v+.62,0xe6e6e3,{back:true})
    b.on(.86,.62);b.room.box(u-.045,u+.045,y-.13,y-.09,v-.6,v+.6,0xfbf6ea,{back:true,top:false})
  }
  b.on(.88,.44)
}
