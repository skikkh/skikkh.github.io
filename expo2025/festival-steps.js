// P13。光の広場の仮設風除室。既存211の最上段 y=.407 と踊り場 y=.545 は残す。
import * as T from './lib/three.module.min.js'
const edge=62.727,run=.320
export function stationStep(u,v){
  if(v<=-12.49||v>=-9.99||u<edge||u>edge+3*run+.16)return
  // 最下段から16cmは実写で連続する平場。広域の旧進入制限が4cm先に残る。
  if(u>=edge+3*run)return 0
  return u<edge+run?.407:u<edge+2*run?.272:.136
}
export function stationStairs(S){
  for(let n=1;n<=2;n++){
    const x=edge+run*(n+.5),y=.136*(3-n)
    S.box(x,y*.5-.007,-11.249,run,y+.014,2.518,0xb6b4b0)
    S.metal(x+run*.5-.026,y+.002,-11.249,.052,.006,2.501,0x96948e)
  }
  S.metal(edge+run-.026,.410,-11.249,.052,.006,2.501,0x96948e)
}
// 支柱は斜路端から内側にある。実写171-3で握りの端は下向きに戻る。
export function stationRail(pipe,level,v,iron){
 const p=(x,y)=>new T.Vector3(x,y,v)
 const line=(a,b)=>pipe.bar(a,b,.044,iron)
 const l=62.946,r=69.104
 for(const x of [l,63.867,65.855,67.842,68.894]){
   const y=level(x)
   pipe(x,y+.38,v,.047,.774,.047,iron)
   pipe(x,y+.184,v,.077,.047,.077,iron)
   pipe(x,y+.751,v,.059,.052,.059,iron)
 }
 line(p(l,level(l)+.773),p(r,level(r)+.773))
 for(const [x,s] of [[l,-1],[r,1]]){
   const y=level(x)+.773
   let q=p(x,y)
   for(let i=1;i<=5;i++){
     const a=Math.PI*i/10,r=p(x+.096*s*Math.sin(a),y-.096*(1-Math.cos(a)))
     line(q,r);q=r
   }
   line(q,p(q.x,q.y-.102))
 }
}
// 既設の帯から手前に見える外縁と見切り。文字は既存の立体書体を使う。
export function stationRim(S,pt,angle){
 const strip=(a,y,w,h,t,c)=>S.metal(...pt(a,y,.048).toArray(),w,h,t,c,angle)
 for(const y of [3.83,6.659])strip(0,y,10.49,.064,.116,0x30343d)
 for(const u of [-5.197,0,5.197]){
   strip(u,5.246,u===0?.264:.158,2.765,.108,0x363742)
   strip(u+.005,5.245,u===0?.192:.112,2.762,.119,0x454652)
 }
}
