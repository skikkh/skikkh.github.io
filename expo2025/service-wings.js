// フューチャーライフゾーン L77、L81、L82。
// 位置は会期中点群の壁面投影を会場の X、Z へ戻したもの。アリーナ側は既存屋根を残す。
import {workbench} from './facility-kit.js'
const angle=33.7*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
function basis(x,z){
 return {
   pos:(u,v)=>[x+u*c-v*s,z+u*s+v*c],
   uv:(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]
 }
}
const west=basis(-751,-502)
const rows=[
  // u は既存軒先下の垂直面。開口と袖壁の奥行は点群から測定。
  {id:5,...basis(-829,-396),u:5.486,slope:-.00138,side:1,v0:-24.406,v1:24,h:2.994,
    openings:[[-22.62,-20.52,7.5],[-17.97,-16.26,6.83]]},
  {id:6,...basis(-719,-346),u:-4.975,slope:-.0016,side:-1,v0:-23.623,v1:24.687,h:2.762,
    openings:[[-21.67,-19.62,3.7],[-17.07,-15.32,2.6],[8.98,11.88,6.85],[21.91,23.76,3.04]]}
]
const gray=0x534f50,inner=0x7c7066
function compact(kit){
 const {pos}=west
 const wall=(a,b,u,v,lo=null,hi=2.83,col=gray,th=.111)=>
   kit.strip(pos(a,b),pos(u,v),lo,hi,th,col,'外装',lo===null)
 // 上部は両端の屋根が平行でない。下部は両側に通り抜けられる前室。
 kit.slab([pos(-6.89,-4.89),pos(8.18,-4.89),pos(5.63,4.41),pos(-6.89,4.41)],2.83,5.25,0x534f52,'外装')
 wall(-6.08,-4.87,8.11,-4.87)
 wall(-6.08,-4.87,-6.08,2.03)
 wall(8.11,-4.87,6.23,2.03)
 wall(-6.08,2.03,-2.81,2.03)
 wall(1.82,2.03,6.23,2.03)
 wall(-6.05,4.38,5.72,4.38)
 wall(-2.81,2.03,1.82,2.03,2.45)
 // 前室内の両側の縁と右側の暗い面。戸の開き方や金具は特定できない。
 wall(-1.39,1.54,-1.39,2.04,null,2.45,inner,.087)
 wall(-.66,1.92,-.66,2.04,null,2.45,inner,.087)
 wall(.45,1.92,.45,2.04,null,2.45,inner,.087)
 wall(1.64,1.41,1.64,2.04,null,2.45,inner,.105)
 wall(.4935,2.01,1.5875,2.01,null,2.45,0x4a4444,.064)
 kit.slab([pos(-6.87,-4.8),pos(8.08,-4.8),pos(5.62,4.38),pos(-6.87,4.38)],-.026,.009,0x655c58,'床')
 wall(-6.89,4.41,5.63,4.41,5.214,5.28,0x989592,.126)
 wall(-6.89,-4.9,-6.89,4.41,5.214,5.28,0x989592,.126)
 wall(8.18,-4.89,5.63,4.41,5.214,5.28,0x989592,.126)
 wall(-6.89,-4.89,8.18,-4.89,5.214,5.28,0x989592,.126)
 wall(-6.09,4.16,5.78,4.16,2.825,2.91,inner,.35)
 wall(6.04,2.07,5.45,4.24,2.79,2.92,0x706865,1.05)
 wall(-6.98,-4.35,-6.98,1.93,2.81,2.92,0x6b6564,1.74)
}
function longRoom(kit,o){
 const {pos,u,slope,side,v0,v1,h,openings}=o
 const at=(d,v)=>pos(u+v*slope-side*d,v)
 const cut=(d,v,e,b,y0=null,y1=h,w=.10,col=gray)=>kit.strip(at(d,v),at(e,b),y0,y1,w,col,'外装',y0===null)
 let prev=v0
 for(const [l,r,len] of openings){
   const y=o.id===5?2.54:2.61
   cut(.05,prev,.05,l)
   cut(.05,l,.05,r,y,h)
   for(const z of [l,r]){
     cut(.046,z,len,z,null,y,.092,inner)
     cut(-.014,z,.06,z,null,y,.11,0xafa28f)
   }
   cut(.018,l,.018,r,y-.026,y+.04,.095,0xb8a992)
   kit.slab([at(.09,l),at(.09,r),at(len,r),at(len,l)],y,y+.074,0x827971,'外装')
   kit.slab([at(-.06,l),at(-.06,r),at(len,r),at(len,l)],-.026,.009,0xaaa597,'床')
   prev=r
 }
 cut(.05,prev,.05,v1)
}
function build(scene,light,ground){
 const kit=workbench(scene,light,'西岸トイレ L77 L81 L82',-772,-423,133,ground)
 compact(kit)
 for(const o of rows)longRoom(kit,o)
 const out=kit.end()
 const mat=out.group.getObjectByName('外装').material
 mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
   base*=.947+tile*.117;
   base*=1.0-.195*(1.-smoothstep(.0,.235,abs(P.y)));
 `)
 out.passage=(x,z)=>{
   if(Math.abs(x+772)>99||Math.abs(z+423)>99)return false
   const [a,b]=west.uv(x,z)
   if(a> -8.21&&a<8.41&&b>2.22&&b<4.17)return true
   if(b>=4.62&&b<6.48&&a> -7.86&&a<6.65)return true
   for(const o of rows){
     const [u,v]=o.uv(x,z),d=o.side*(o.u+o.slope*v-u)
     if(d> -1.66&&d<7.5&&o.openings.some(([p,q,h])=>v>p+.16&&v<q-.16&&d<h-.21))return true
   }
   return false
 }
 return out
}
function replaces(x,y,z){
 if(Math.abs(x+772)>99||Math.abs(z+423)>99)return false
 const [a,b]=west.uv(x,z)
 if(a> -7.41&&a<8.47&&b> -4.22&&b<5.69)return true
 for(const o of rows){
   const [u,v]=o.uv(x,z)
   if(y<o.h+.055&&Math.abs(u-o.u-v*o.slope)<.101&&v>o.v0-.12&&v<o.v1+.12)return true
 }
 return false
}
// 測量した長辺だけを補正。背面と庇の色は現状維持。
const finish=rows.map((o,i)=>`
    {
      vec2 dw=P.xz-vec2(${i===0?'-829.,-396.':'-719.,-346.'});
      vec2 uvw=vec2(dot(dw,vec2(.83195,.55484)),dot(dw,vec2(-.55484,.83195)));
      if(P.y>${o.h}&&P.y<5.7&&abs(uvw.y)<24.79&&abs(uvw.x-(${o.u}))<.16&&abs(n.y)<.4){
        float bands=texture2D(grain,vec2(uvw.y*.24,P.y*.002)).r;
        base=vec3(.338,.326,.325)*(.784+.45*bands);
        gloss=.115;
      }
    }`).join('')
export const serviceWings={groups:[27,44],build,replaces,finish}
