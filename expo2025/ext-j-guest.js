// 迎賓館（46-1）の屋根、楕円の輪、西の壁。
// 元の写し込みは屋根全体が同じ白で、輪に黒い継ぎ目が放射状に写っていた。実物は、中央の低い面が淡い暖かい灰色、
// 外周の傾いた帯と楕円の輪と南の棟が継ぎ目の見えない白。西の壁は黒でなく明るい灰色の板で、約1mの暗い切れ目が入る。
// 根拠: 公式VRの360度実写 808番の2（夕方）、リング一周の動画2本（2025年10月6日10時ごろの1346〜1357秒、会期初めの快晴の1186〜1190秒）、空中写真 51357371。
import {repaint} from './ext-j-hall.js'

const X=386.31,Z=273.29,NX=-.29237,NZ=.9563
export const local=(x,z)=>[(x-X)*NZ-(z-Z)*NX,(x-X)*NX+(z-Z)*NZ]
const world=(u,y,v)=>[X+u*NZ+v*NX,y,Z-u*NX+v*NZ]
// 青が赤より .015 以上強いと硝子扱い（空の映り込み）になるので、それより小さく保つ。
const white=[.80,.80,.80],field=[.65,.638,.622],side=[.62,.62,.625],pane=[.62,.632,.634],bright=[.50,.50,.505],slit=[.15,.15,.155],metal=[.36,.36,.365]
// 西の壁の暗い切れ目（中庭の中心からの奥行き）。撮影位置からの逆算で、誤差は約1m。
export const slits=[[-28.61,-27.86],[-27.34,-27.19],[-16.42,-15.43],[-11.59,-10.48],[-6.03,-4.8]]
export const wallFrom=-32.36,wallTo=9.7
// 中央の面の縁（入口側）に並ぶ小さな金物。動画の2コマから間隔は約3.2m。
export const hooks=Array.from({length:21},(_,i)=>-36.2+i*3.2)
const near=(a,b,e=.08)=>Math.abs(a-b)<e
const inside=q=>q.every(p=>{const [u,v]=local(p[0],p[2]);return u>-62.7&&u<55.7&&v>-39.9&&v<45.4&&p[1]>3.3&&p[1]<8.2})
const lamp=q=>q.every(p=>{const [u,v]=local(p[0],p[2]);return v>28.7&&v<31&&u>-25.4&&u<15.2&&p[1]>6.6})
// 面の種類。屋根の形は元のまま使う。
export function part(q,up){
 if(!inside(q)||up<-.3)return null
 const c=[0,1,2].map(k=>(q[0][k]+q[1][k]+q[2][k])/3),[u,v]=local(c[0],c[2])
 // 中庭の内側（ガラスの回廊と柳）には触れない。
 const e=((u+6.03)/22.6)**2+((v+3.62)/13.9)**2
 if(e<1&&c[1]<5.5)return null
 if(lamp(q)&&!q.every(p=>near(p[1],6.63,.05)))return 'lamp'
 if(up>.9&&q.every(p=>near(p[1],5.6)))return 'field'
 if(up>.9&&v>37.4&&c[1]<6)return 'field'
 if(up>.3)return 'white'
 // 立つ面は、黒い外壁（04）が受け持つ低い壁を除き、屋根の段差と輪の側面だけ。
 return q.every(p=>p[1]>5.5)?'side':null
}
// 中央の面の細い筋（長辺に沿い、間隔1.16m。空中写真の周期から）と、広い面のごくわずかな濃淡。白い面には線を入れない。
const finish=`
    if(n.y>.5){
      vec2 g=P.xz-vec2(386.31,273.29);
      float px,at;
      if(base.r-base.b>.02){
        const float pitch=1.16;
        vec2 way=vec2(-.29237,.9563);
        float along=dot(g,way);px=max(abs(dot(way,dFdx(P).xz))+abs(dot(way,dFdy(P).xz)),.0005);
        at=(fract(along/pitch)-.5)*pitch;
        float hold=clamp(.05/px,0.,1.),soft=max(px,.004);
        base*=1.+.05*(1.-smoothstep(.012,.012+soft,abs(at-.014)))*hold-.16*(1.-smoothstep(.012,.012+soft,abs(at+.018)))*hold;
        base*=.985+.03*fract(sin(floor(along/pitch)*12.9898)*43758.5453)*clamp(pitch/px,0.,1.);
      }
      base*=.975+.05*texture2D(grain,P.xz*.013).g;
    }`
export function guestRoof(meshes,light,scene){
 const far=scene?'・遠景':''
 const take=(name,rgb,kind,extra)=>repaint(meshes,light,scene,{name:'迎賓館 '+name+far,group:46,rgb,finish,pick:(q,up)=>part(q,up)===kind,extra})
 take('中央の屋根',field,'field')
 take('白い屋根と輪',white,'white')
 take('屋根の段差と輪の側面',side,'side')
 // 金物は最後に置く。先に置くと、後の張り替えが屋根の面として塗り直してしまう。
 take('南の棟の天窓',pane,'lamp',scene?null:put=>{
  // 金物は低い箱。形は動画の画素より細かく読めないので、寸法は推定。
  for(const u of hooks){
   const l=u-.16,r=u+.16,b=-35.72,f=-35.3,y=5.6,t=5.86
   put(metal,world(l,t,b),world(l,t,f),world(r,t,f),world(r,t,b))
   put(metal,world(l,y,f),world(r,y,f),world(r,t,f),world(l,t,f))
   put(metal,world(l,y,b),world(l,y,f),world(l,t,f),world(l,t,b))
   put(metal,world(r,y,f),world(r,y,b),world(r,t,b),world(r,t,f))
  }
 })
}
export function guestWest(meshes,light,scene){
 const far=scene?'・遠景':''
 repaint(meshes,light,scene,{name:'迎賓館 西の明るい壁'+far,group:46,rgb:bright,pick(q,up){
  if(Math.abs(up)>.3)return false
  return q.every(p=>{const [u,v]=local(p[0],p[2]);return u<-43.15&&u>-43.8&&v<9.9&&v>-32.8&&p[1]<3.6})&&'drop'
 },extra(put){
  // 離れて見る形は、壁の端と高さが近景とわずかに違う。
  const from=scene?-32.71:wallFrom,high=scene?3.53:3.33,low=scene?3.49:3.53
  const U=v=>-43.59+(v-wallFrom)*.29/(wallTo-wallFrom)
  const top=v=>high+(v-from)*(low-high)/(wallTo-from)
  let v=from
  for(const [a,b] of [...slits,[wallTo,wallTo]]){
   if(a>v)put(bright,world(U(v),-.02,v),world(U(a),-.02,a),world(U(a),top(a),a),world(U(v),top(v),v))
   if(b>a)put(slit,world(U(a),-.02,a),world(U(b),-.02,b),world(U(b),top(b),b),world(U(a),top(a),a))
   v=b
  }
 }})
}
