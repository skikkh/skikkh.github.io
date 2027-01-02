// 西ゲートの南東の黒と灰色の館（34-6）の外壁。元は粗い写真を貼った面で、赤い庇の下は地面まで塞がった箱になっていた。
// 協会の360度実写 962-4・960-3・943-2 と大阪市の2025年の空中写真から、板の割付（目地の高さ3.77・6.38・8.06・9.70m、側面は3.9・5.85・7.75・8.9・9.55m）、
// 角の濃い板、雨樋、前へ出た白い小板、赤い庇と角の柱、庇の下の硝子面を起こした。1枚ごとの幅と濃さの並びは写真に似せた推定。
// 館名、社名の看板、像、絵は本人の指示により新しく作らない。南東の面は943-2。
import {skin,along} from './ext-b-next-hall.js'
import {clearPlan} from './ext-b-warehouses.js'
const A=[-353.3,-221.6],B=[-327.2,-219],C=[-303.5,-254.7],F=[-306.2,-292.5]
const PLAN=[[-353.8,-221.4],[-343.6,-219.3],[-325.7,-216.2],[-312.2,-239.2],[-302.1,-253.8],[-286.9,-279.5],[-289.2,-284.1],[-294.6,-287.7],[-306.2,-293]]
const H=10.8,ROW=[.12,3.77,6.38,8.06,9.70,10.72],DARK=[.216,.228,.233],SEAM=[.127,.13,.133],RED=[.60,.035,.06]
const TONE=[[.316,.325,.329],[.438,.44,.44],[.517,.52,.521],[.58,.60,.63],[.62,.645,.68],[.70,.725,.76],[.84,.865,.89]]
const rnd=n=>{const v=Math.sin(n*127.1+9.7)*43758.5453;return v-Math.floor(v)}
export function pavilionSkin(meshes,light,far){
 const name='西ゲートの南東の館',base=meshes.find(m=>m.userData.group===34&&m.geometry?.attributes?.venue)||meshes[0]
 if(!base||meshes.some(m=>m.name.startsWith(name)))return
 const id=base.geometry.attributes.venue?.getX(base.geometry.index?.array[0]||0)||0,S=skin()
 clearPlan(meshes,PLAN,16,t=>{
  const u=t[1].map((v,k)=>v-t[0][k]),v=t[2].map((v,k)=>v-t[0][k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)
  if(l<1e-7)return true
  const y=t.map(p=>p[1]),hi=Math.max(...y),lo=Math.min(...y),d=(n[0]*t[0][0]+n[2]*t[0][2])/l,ny=n[1]/l
  if(hi<.3)return ny<0
  // 正面2面と庇。近くで見る形では orbital.js の実測の板と庇が受け持つので、離れて見る形だけ替える。
  const face=Math.abs(ny)<.1&&(n[0]/l>.7&&(Math.abs(d+393.8)<.15&&t.every(p=>p[2]>-254.9)||Math.abs(d+390.6)<.3)||n[2]/l>.95&&(Math.abs(d+186)<.7||Math.abs(d+156)<.7)),lip=Math.abs(ny)>.6&&hi<4.7&&lo>3.6&&t.every(p=>p[2]>-240.2)
  if(face||lip)return !!far
  // 北西の側面は下で立て直す。
  if(Math.abs(ny)<.1&&n[0]/l<-.7&&d>416.75&&d<417.2)return true
  const rgb=ny>.6?(hi>14.2?[.76,.775,.79]:hi>13.6?[.66,.68,.70]:hi>11?[.60,.62,.64]:[.496,.5,.494]):ny<-.6?[.312,.315,.314]:hi>14.2?[.72,.735,.75]:lo>9.9?[.358,.36,.358]:[.306,.312,.311]
  S.quad(rgb,...t,t[2]);return true
 })
 // 正面2面。板を1枚ずつ並べ、間に目地を残す。
 const front=(p0,p1,seed,south)=>{
  const [p,e,o,l]=along(p0,p1),q=(c,s0,s1,y0,y1,d)=>{const g=(s,y)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d];S.quad(c,g(s0,y0),g(s1,y0),g(s1,y1),g(s0,y1))}
  q(SEAM,0,l,-.03,H,0);S.box([.378,.38,.378],p,e,o,-.02,l+.02,10.72,H+.04,-.25,.05);S.box([.264,.265,.265],p,e,o,0,l,-.03,.12,0,.03)
 for(let r=0;r<5;r++){
   let s=.02,k=0
   while(s<l-.02){
    // 南の面は西へ行くほど濃い板と細い板が増える。南東の面は淡い板がほぼ同じ幅で並ぶ（943-2）。
    const z=seed+r*97+k*3.1,f=rnd(z+.4),far=south?Math.max(0,1-s/13):0;let w=.95-far*.42*rnd(z);if(l-s-w<.4)w=l-s-.02
    const open=r===0&&(south?s>l-7.95:s<7.05)
    if(!open){
     const g=.11+.44*far,edge=south&&s<1.1,c=edge?(k?[.348,.355,.357]:DARK):f<g*.35?TONE[0]:f<g*.7?TONE[1]:f<g?TONE[2]:f<g+.08?[.66,.64,.66]:f<.66?TONE[4]:TONE[5]
     q(c,s+.008,s+w-.008,ROW[r]+.008,ROW[r+1]-.008,.022)
     // 前へ出た鏡のような小板。二つの面が合う角の近くに集まり、一部は上端より高い。
     const near=south?l-s:s
     if(r>0&&near<13&&rnd(z+7)<.36){const h=.9+.9*rnd(z+2),y=ROW[r]+.1+rnd(z+3)*Math.max(0,ROW[r+1]-ROW[r]-h),a=s+.05+.2*rnd(z+5),up=r===4&&near<3.5?1.1:0;S.box([.80,.835,.875],p,e,o,a,a+.38,y+up,y+up+h,.022,.10)}
    }
    s+=w;k++
   }
  }
  return {p,e,o,l,q}
 }
 // 庇の下、二つの面が合う角の両側7.6mは硝子と細い方立。
 if(far)for(const [g,a,b]of [[front(A,B,3,true),18.62,26.2],[front(B,C,511,false),.02,7.62]]){
  const bar=(c,...k)=>S.box(c,g.p,g.e,g.o,...k)
  g.q([.137,.15,.151],a,b,.12,3.77,.012);for(let s=a;s<=b;s+=.945)bar([.50,.52,.54],s,s+.05,.05,3.77,0,.09);bar([.40,.42,.44],a,b,.05,.14,0,.09)
 }
 // 北西の側面。横長の板、角の縦の板、雨樋、灯り。
 {
  const [p,e,o,l]=along(F,A),b=(c,...k)=>S.box(c,p,e,o,...k),q=(c,s0,s1,y0,y1,d)=>{const f=(s,y)=>[p[0]+e[0]*s+o[0]*d,y,p[1]+e[1]*s+o[1]*d];S.quad(c,f(s0,y0),f(s1,y0),f(s1,y1),f(s0,y1))}
  q(SEAM,0,l,-.03,H,0);b([.179,.185,.188],-.02,l+.02,H-.08,H+.04,-.25,.05)
  const Y=[-.03,1.95,3.9,5.85,7.75,8.9,9.55,10.72]
  for(let i=0;i<7;i++){for(let s=0;s<l-1.1;s+=6){const f=.96+.07*rnd(i*13+s);q(DARK.map(v=>v*f),s+.006,Math.min(s+6,l-1.1)-.006,Y[i]+.006,Y[i+1]-.006,.02)}}
  for(const [a,c]of [[-.03,3.9],[3.9,7.75],[7.75,10.72]])q([.164,.172,.178],l-1.08,l-.01,a+.006,c-.006,.028)
  for(const s of [l-6.25,l-28,l-50,l-72]){b([.2,.21,.215],s-.06,s+.06,.1,10.4,.05,.17);for(const y of [1.1,3.3,5.5,7.7,9.8])b([.46,.48,.50],s-.08,s+.08,y,y+.04,.02,.18)}
  b([.105,.11,.11],l-1.9,l-1.45,3.4,3.5,.02,.32)
 }
 // 赤い庇。西の端と北東の端へ細くなる。下面も赤い。角に丸柱。
 if(far){
  const w=[[-343.4,-220.55],[-327.2,-218.95],[-313.3,-239.9]],r=[[-343.6,-219.6],[-325.9,-216.5],[-312.5,-239.4]],y0=3.77,y1=4.5,f=(p,y)=>[p[0],y,p[1]]
  for(let i=0;i<2;i++){
   S.quad(RED,f(r[i],y0),f(r[i+1],y0),f(r[i+1],y1),f(r[i],y1))
   S.quad([.50,.03,.05],f(w[i],y0),f(w[i+1],y0),f(r[i+1],y0),f(r[i],y0))
   S.quad(RED,f(r[i],y1),f(r[i+1],y1),f(w[i+1],y1),f(w[i],y1))
  }
  S.quad(RED,f(w[0],y0),f(r[0],y0),f(r[0],y1),f(w[0],y1));S.quad(RED,f(r[2],y0),f(w[2],y0),f(w[2],y1),f(r[2],y1))
  const c=[-326.95,-217.75],R=.17
  for(let i=0;i<14;i++){const a=i/14*6.28319,b=(i+1)/14*6.28319,m=(t,y)=>[c[0]+R*Math.sin(t),y,c[1]+R*Math.cos(t)];S.quad([.60,.62,.64],m(a,-.03),m(b,-.03),m(b,y0),m(a,y0))}
 }
 meshes.push(S.mesh(light.material(10,null,[1,1,1],true,false,34),name+' 外壁',id))
}
