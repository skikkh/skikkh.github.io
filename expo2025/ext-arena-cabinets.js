// 円形の広場の芝の中にある、白い配電盤の列2か所と、その下の明るいコンクリートの台。
// 形は協会の360度実写 328-0（表）・324-1・324-4（裏）、台の輪郭は大阪市の2025年の空中写真（誤差0.5m前後）。盤の高さは目の高さとの比で約1.55m。
// 銘板と小窓の中は読めないので、暗い小窓だけを入れる。
import {workbench} from './facility-kit.js'
const body=0xd8d6d0,line=0x8d908e,base=0xb9bab7,glass=0x23272b,concrete=0xacaaa7
// slab=台の四隅。from,to=盤を並べる辺（扉の側から見て左から右）。at=左端からの距離、units=両開きの盤の数、side=横の小さい箱[距離,幅,高さ,奥行き]。
const sets=[
  {name:'北西',slab:[[-773.3,-427.2],[-777.8,-420.6],[-772.2,-416.1],[-767.2,-422.2]],from:[-773.3,-427.2],to:[-777.8,-420.6],inset:.15,at:1.4,units:3,side:[[5.05,.75,.95,.62]]},
  {name:'南東',slab:[[-730,-387.8],[-725,-395.6],[-720,-392.2],[-724.4,-385.6]],from:[-724.4,-385.6],to:[-720,-392.2],inset:.9,at:2.4,units:4,side:[[1.35,.62,.86,.6],[.75,.32,.42,.36]]}]
function build(set,scene,light,ground){
  const {slab,from,to,inset}=set,l=Math.hypot(to[0]-from[0],to[1]-from[1]),u=[(to[0]-from[0])/l,(to[1]-from[1])/l]
  const cx=slab.reduce((s,p)=>s+p[0]/4,0),cz=slab.reduce((s,p)=>s+p[1]/4,0)
  let v=[-u[1],u[0]];if((cx-from[0])*v[0]+(cz-from[1])*v[1]<0)v=[-v[0],-v[1]]
  const kit=workbench(scene,light,'円形の広場の配電盤 '+set.name,cx,cz,7,ground)
  // s=左端からの距離、d=扉の面から奥へ。
  const at=(s,d)=>[from[0]+u[0]*s+v[0]*(inset+d),from[1]+u[1]*s+v[1]*(inset+d)]
  const y=ground(cx,cz)
  const area=slab.reduce((s,p,i)=>{const q=slab[(i+1)%4];return s+p[0]*q[1]-q[0]*p[1]},0)
  kit.slab(area<0?slab:[...slab].reverse(),y-.08,y+.018,concrete)
  const bar=(s,t,d,a,b,w,color)=>kit.strip(at(s,d),at(t,d),y+a,y+b,w,color)
  const wide=1.13,deep=.66,top=1.55
  for(let i=0;i<set.units;i++){
    const s=set.at+i*wide,e=s+wide-.012
    bar(s+.02,e-.02,deep/2,.018,.07,deep-.04,base)
    bar(s,e,deep/2,.07,top-.03,deep,body)
    for(const [a,b]of [[s+.012,s+wide/2-.008],[s+wide/2+.004,e-.012]]){
      // 扉2枚。すき間は暗い線、下に換気の当て板。
      bar(a,b,-.008,.10,top-.055,.016,body)
      bar(a+.10,b-.03,-.021,.15,.42,.012,body)
      bar((a+b)/2-.016,(a+b)/2+.016,-.030,.268,.30,.008,line)
    }
    bar(s+wide/2-.007,s+wide/2+.003,-.004,.10,top-.055,.010,line)
    bar(s+.12,s+.235,-.020,top-.33,top-.10,.010,glass)
    for(const x of [wide/2-.052,wide/2+.034])bar(s+x,s+x+.022,-.028,.76,.88,.026,line)
  }
  const end=set.at+set.units*wide
  bar(set.at-.03,end+.02,deep/2-.02,top-.03,top,deep+.10,body)
  kit.collide(at(set.at,deep/2),at(end,deep/2),deep)
  for(const [s,w,h,d]of set.side){
    const m=.03+d/2
    bar(s+.04,s+w-.04,m,.018,.08,d-.08,base)
    bar(s,s+w,m,.08,h-.05,d,body)
    bar(s-.02,s+w+.02,m,h-.05,h,d+.04,body)
    bar(s+w*.55,s+w*.72,.022,h-.13,h-.10,.012,glass)
    kit.collide(at(s,m),at(s+w,m),d)
  }
  return kit.end()
}
export const arenaCabinets=sets.map(set=>({build:(...a)=>build(set,...a)}))
