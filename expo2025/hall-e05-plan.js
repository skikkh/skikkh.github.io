// E05 三菱未来館。設計者提供の各階平面図（1px=0.1945m）を、測量済みの外殻の先端と長軸に重ねた館内座標。
// u は先端（サンカクパーク側）から長軸方向、v は長軸の右手（南西側が正）。高さは会場の Y。
const X0=514.410461,Z0=-17.280861,ex=.94129,ez=.33757
export const F1=1.93,F2=6.21,PIT=-2.02
export const world=(u,v)=>[X0+u*ex-v*ez,Z0+u*ez+v*ex]
export const local=(x,z)=>[(x-X0)*ex+(z-Z0)*ez,-(x-X0)*ez+(z-Z0)*ex]
// すり鉢の外周は楕円、底は先端側へ伸びた卵形。
export const bowl={u:33.55,a:33.55,b:17.15}
export const egg={u:33.2,tail:25.8,nose:15,b:10.85}
const oval=(u,v,s=1)=>{const p=(u-bowl.u)/(bowl.a*s),q=v/(bowl.b*s);return p*p+q*q<1}
const inEgg=(u,v,d)=>{const p=(u-egg.u)/((u<egg.u?egg.tail:egg.nose)-d),q=v/(egg.b-d);return p*p+q*q<1}
// 入口の幅広い階段だけは世界のZ軸に平行。
export const entry={x0:527.75,x1:533.6,top:-25.55,foot:-19.95,steps:12,level:.25}
export const stair={u0:12.75,u1:19.68,half:1.1,outer:1.65,risers:23}
// 展示室の六角形と、先に退出する右奥の扉。
export const hex=[[16.4,-3],[22.8,-6.45],[23.7,-6.45],[29.9,-3.05],[29.9,3],[23.7,6.45],[22.8,6.45],[16.4,2.95]]
export const slant={a:[29.9,3],d:[-.8738,.4862],n:[.4862,.8738],length:7.095,door:[3.62,5.28]}
export const lift={up:32.75,down:34.85,v:3.7,half:.5}
export const theatre={u0:15.8,u1:28.9,v0:-5.6,v1:5.7,rows:[-1.1,.27,1.52,2.8,4.05],long:[16.7,27.8],short:[16.7,25.3]}
export const turn=([u,v])=>[67.35-u,-v]
export const ramp={p:[9.3,12.3],d:[-.78,-.6258],n:[-.6258,.78],length:23.1,width:5.55,top:1.5,base:.48}
export const landing=[[9.3,12.3],[14.4,14.4],[14.4,23.1],[5.84,16.63]]
export const seatPit=[[3.3,0],[9.45,-3.1],[9.45,3.05]]
export const cubes=[
 // 半地下。写真の手前左右と、対岸の列。向きは少しずつ異なる。
 [14.9,-3.4,.2],[16.2,-4.6,-.15],[15.2,3.3,-.1],[16.9,4.3,.12],[13.2,3.1,.3],[13.1,-3.2,-.2],
 [31.4,-8.2,.1],[32.6,-8.4,-.1],[33.7,-8.1,.2],[36.8,7.6,.1],[38,7.1,-.2],[39.2,7.4,.2],[37.4,5.9,.4],[38.7,5.7,0],[40.1,6.1,.1],
 [43.2,-4.6,.1],[44,-3.5,-.2],[44.4,-2.2,.15]]
export const deckCubes=[[12.1,-6.05,0],[12.1,-5.5,0],[11.6,.5,.1],[11.6,-.5,-.1]]
export const lamps=(()=>{const r=[];for(const t of [.42,.78,1.15,1.52,1.9,2.32,2.78,3.5,3.96,4.38,4.76,5.13,5.5,5.86]){
 const c=Math.cos(t),s=Math.sin(t);r.push([egg.u+c*((c<0?egg.tail:egg.nose)-1.25),s*(egg.b-1.25)])}return r})()
export const fans=[[23.4,-8.4],[23.8,8.5],[41.8,-8],[42.2,8.1]]
function inside(poly,u,v){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))hit=!hit
 }
 return hit
}
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
const along=(s,o)=>[slant.a[0]+slant.d[0]*s+slant.n[0]*o,slant.a[1]+slant.d[1]*s+slant.n[1]*o]
const lerp=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
const at=h=>()=>h
export const bridgeLevel=v=>lerp(F1,ramp.top,(v-6.9)/6.3)
const rampFrame=(u,v)=>{const a=u-ramp.p[0],b=v-ramp.p[1];return [a*ramp.d[0]+b*ramp.d[1],a*ramp.n[0]+b*ramp.n[1]]}
// 名前、形、高さ。部屋の内法から体の幅だけ控えた通行域。上下階は目高で選び分ける。
export const areas=[
 ['半地下へ下りる階段',(u,v,x,z)=>x>entry.x0+.25&&x<entry.x1-.25&&z>=entry.top-1.2&&z<=entry.foot+.02,(u,v,x,z)=>lerp(entry.level,PIT,(z-entry.top)/(entry.foot-entry.top))],
 ['階段下の溝蓋',(u,v,x,z)=>x>entry.x0+.25&&x<entry.x1-.25&&z>entry.foot&&z<-16.4&&!nearStair(u,v),at(PIT)],
 ['ウェイティングパーク',(u,v)=>inEgg(u,v,1.35)&&!nearStair(u,v)&&!cubes.some(([a,b])=>Math.hypot(u-a,v-b)<.46)&&!fans.some(([a,b])=>Math.hypot(u-a,v-b)<.5),at(PIT)],
 ['展示階への階段',(u,v)=>u>=stair.u0-.02&&u<=stair.u1+.02&&Math.abs(v)<.9,u=>lerp(PIT,F1,(u-stair.u0)/(stair.u1-stair.u0))],
 ['プレショー',(u,v)=>insetHex(u,v,.3)&&!(u<stair.u1&&Math.abs(v)<stair.outer+.25)&&u<29.35,at(F1)],
 ['プレショーの出口',poly([along(slant.door[0]+.25,-.6),along(slant.door[1]-.25,-.6),along(slant.door[1]-.25,.6),along(slant.door[0]+.25,.6)]),at(F1)],
 ['搭乗口前の通路',poly([along(5.75,.3),along(-.1,.3),[31.38,3.35],[31.38,6.2],[24.9,6.2]]),at(F1)],
 ['上りエスカレーターの入口',poly(rect(31.2,32.2,4.3,6)),at(F1)],
 ['上りエスカレーター下部',poly(rect(31.98,33.5,lift.v,6.2)),at(F1)],
 ['上りエスカレーター',poly(rect(lift.up-.38,lift.up+.38,-lift.v,lift.v)),(u,v)=>lerp(F1,F2,(lift.v-v)/(2*lift.v))],
 ['二階の降り口',poly(rect(31.98,35.55,-6.2,-lift.v)),at(F2)],
 ['スタンバイへの開口',poly(rect(32.05,33.5,-7.1,-6)),at(F2)],
 ['スタンバイ',poly([[14.9,-6.95],[19.5,-9.35],[41.3,-9.35],[41.3,-6.95]]),at(F2)],
 ['シアター1への扉',poly(rect(29.65,31.15,-7.1,-6)),at(F2)],
 ['シアター2への扉',poly(rect(36.25,38,-7.1,-6)),at(F2)],
 ['シアター1前の通路',poly(rect(29.2,31.4,-6.3,6.3)),at(F2)],
 ['シアター2前の通路',poly(rect(35.98,38.15,-6.3,6.3)),at(F2)],
 ...[p=>p,turn].flatMap((f,i)=>[
  ['シアター'+(i+1),(u,v)=>{const [a,b]=f([u,v]);return a>16.05&&a<28.65&&b>-3.4&&b<5.45&&!seated(a,b)},at(F2)],
  ['シアター'+(i+1)+'の入口',(u,v)=>{const [a,b]=f([u,v]);return a>28.4&&a<29.5&&b>-1.15&&b<.0},at(F2)],
  ['シアター'+(i+1)+'の出口',(u,v)=>{const [a,b]=f([u,v]);return a>28.4&&a<29.5&&b>4.92&&b<5.62},at(F2)]]),
 ['通路からテラス',(u,v)=>v>6&&v<7.3&&(u>29.65&&u<31.15||u>36.25&&u<38),at(F2)],
 ['テラス側の渡り',poly(rect(28.4,40.9,7,9.3)),at(F2)],
 ['下りエスカレーターの入口',poly(rect(34.1,35.5,6,7.3)),at(F2)],
 ['下りエスカレーター上部',poly(rect(33.98,35.55,lift.v,6.2)),at(F2)],
 ['下りエスカレーター',poly(rect(lift.down-.38,lift.down+.38,-lift.v,lift.v)),(u,v)=>lerp(F1,F2,(v+lift.v)/(2*lift.v))],
 ['一階の降り口',poly(rect(33.98,35.55,-6.2,-lift.v)),at(F1)],
 ['展示通路への開口',poly(rect(34.1,35.5,-7.1,-6)),at(F1)],
 ['ポストショー',poly([[14.9,-6.95],[19.4,-9.3],[41.3,-9.3],[41.3,-6.95]]),at(F1)],
 ['展示通路から前室',poly(rect(17.25,19.9,-7.1,-6)),at(F1)],
 ['解説と映像の前室',poly([[13.95,-6.2],[20.9,-6.2],[16.2,-3.55],[13.95,-3.4]]),at(F1)],
 ['サンカクパークへの開口',poly(rect(12.9,14.3,-5.35,-3.2)),at(F1)],
 ['サンカクパーク',(u,v)=>u<13.2&&u>1.4&&Math.abs(v)<.5112*u-.64&&!nearSeats(u,v)&&!deckCubes.some(([a,b])=>Math.hypot(u-a,v-b)<.42),at(F1)],
 ['退場口',poly([[10.45,4.4],[12.6,5.5],[12.75,7.9],[10.45,6.7]]),at(F1)],
 ['退場の橋',(u,v)=>u>9.62&&u<14&&v>.5112*u+.3&&v<12.6+.41*(u-9.3),(u,v)=>bridgeLevel(v)],
 ['退場の踊り場',poly([[9.25,12.35],[14,14.1],[14,22.35],[6.05,16.35]]),(u,v)=>bridgeLevel(v)],
 ['退場スロープ',(u,v)=>{const [a,b]=rampFrame(u,v);return a>-.25&&a<ramp.length+.05&&b>.35&&b<ramp.width-.35},(u,v)=>lerp(ramp.top,ramp.base,rampFrame(u,v)[0]/ramp.length)]
]
function poly(p){return (u,v)=>inside(p,u,v)}
function nearStair(u,v){return u>stair.u0-.05&&u<stair.u1+.55&&Math.abs(v)<stair.outer+.25&&!(Math.abs(v)<.9&&u<stair.u0+.05)}
function nearSeats(u,v){return u>3&&u<9.75&&Math.abs(v)<.5+(u-3.3)*.504+.12}
function insetHex(u,v,d){
 for(let i=0;i<hex.length;i++){
  const [a,b]=hex[i],[c,e]=hex[(i+1)%hex.length],l=Math.hypot(c-a,e-b)
  if(((u-a)*(e-b)-(v-b)*(c-a))/l>-d)return false
 }
 return true
}
function seated(u,v){
 return theatre.rows.some((r,i)=>v>r-.36&&v<r+.42&&u>theatre.long[0]-.12&&u<(i<2?theatre.short[1]:theatre.long[1])+.12)
}
// 退場路の側面と下を外からすり抜けない範囲。
const footing=(u,v)=>{
 const [a,b]=rampFrame(u,v)
 return a>0&&a<ramp.length&&b>-.2&&b<ramp.width+.2||inside(landing,u,v)||u>9.1&&u<14.6&&v>4&&v<14.5
}
export function areaAt(x,z,foot){
 const [u,v]=local(x,z)
 let best=null
 for(const [name,test,level] of areas){
  if(!test(u,v,x,z))continue
  const h=level(u,v,x,z),d=Math.abs(h-foot)
  if(d<=.8&&(!best||d<best.d-.0001))best={name,h,d}
 }
 return best
}
export function floor(x,z,eye){
 if(x<496||x>582||z< -30||z>16)return undefined
 const [u,v]=local(x,z)
 if(u< -14||u>68)return undefined
 const found=areaAt(x,z,eye-1.67)
 if(found)return found.h
 if(oval(u,v,1.004)||footing(u,v))return false
 return undefined
}
export {oval,inEgg,inside,rampFrame,along,lerp}
