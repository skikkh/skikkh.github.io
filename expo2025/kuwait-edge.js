// 点群の前縁。左からの見上げとsbpの正面で端面の返りを照合。
// |間口|、幕と縁の接合高さ、前後距離。測点のない短区間のみ補間。
import {location27,parts27,turn} from './kuwait-parts.js'
const rim=[[0,7.31,49.54],[.5,7.4,49.59],[1,7.63,49.72],[1.5,7.99,49.87],[2,8.44,50.04],[3,9.5,50.46],[4,10.67,50.99],[5,11.91,51.6],[6,13.05,52.4],[7,14.02,53.13],[8,14.84,53.83],[9,15.31,54.28],[10,15.51,54.51],[11,15.56,54.45],[12,15.36,54.01],[13,14.88,52.92],[13.5,14.39,52],[13.8,13.87,50.94],[13.9,13.25,49.43],[13.9,12.31,47.57],[13.9,11.52,45.7],[13.9,10.22,42],[13.9,9.19,38.25],[13.9,8.57,34.52],[13.9,8.26,30.8],[13.9,8.8,23],[13.9,9.29,13],[13.9,9.29,0]]
function sample(i,t){
 const a=rim[Math.max(0,i-1)],b=rim[i],c=rim[i+1],d=rim[Math.min(i+2,rim.length-1)]
 return b.map((u,j)=>{
  const l=i===0?(j===0?.5:0):(c[j]-a[j])*.5,r=(d[j]-u)*.5
  return u+t*(l+t*(3*(c[j]-u)-2*l-r+t*(2*(u-c[j])+l+r)))
 })
}
export function edge27(base,meshes,light){
 const {position:p,venue}=base.geometry.attributes
 // 上の面と下面が別の頂点を持つ。谷の上側だけを実測の曲線に戻し、張り出した板金の裏へ納める。
 for(let i=0;i<p.count;i++){
  if(venue.getX(i)!==65||p.getY(i)<7.4)continue
  const [u,d]=location27(p.getX(i),p.getZ(i)),x=Math.abs(u)
  if(d<46.7||x>13.797)continue
  const j=rim.findIndex(a=>a[0]>x),[ax,ay,az]=rim[j-1],[bx,by,bz]=rim[j]
  const t=(x-ax)/(bx-ax),y=ay+t*(by-ay),z=az+t*(bz-az),h=p.getY(i)
  const f=Math.max(0,Math.min(1,(d-z+3.9)*.53))
  if(h>y+.31)p.setY(i,h-(h-y-.31)*f)
  if(d>z-.09){
   const delta=d-z+.09
   p.setX(i,p.getX(i)+.304473*delta)
   p.setZ(i,p.getZ(i)-.952521*delta)
  }
 }
 p.needsUpdate=true
 const {face,beam,box,ball,finish}=parts27(meshes,light,base)
 const metal=[.76,.785,.8],back=[.46,.45,.43],line=[1,.89,.74,1],membrane=[.92,.9,.84,2]
 for(const sign of [-1,1]){
  let prev
  for(let i=0;i<rim.length-1;i++){
   const count=i<20?5:2
   for(let j=0;j<=count;j++){
    if(i&&j===0)continue
    const t=j/count,[x,y,d]=sample(i,t)
    const [a,,b]=sample(i,t-.01),[r,,s]=sample(i,t+.01)
    const w=Math.hypot(s-b,r-a),dx=(s-b)/w,dz=(a-r)/w
    const at=(l,h)=>[sign*(x+dx*l),y+h,d+dz*l]
    const row=[at(-.03,.47),at(-.05,.445),at(-.05,.013),at(-.024,-.018),at(.39,-.041),at(.433,-.041),at(.445,-.032),at(.755,-.012),at(.84,.285)]
    if(prev)for(let n=0;n<row.length;n++){
     const m=(n+1)%row.length
     face(n===4?line:n===6||n===7?membrane:n===3||n===5?back:metal,prev[n],prev[m],row[m],row[n])
    }
    prev=row
   }
  }
 }
 // 中心の円筒上端とライト。開幕時の球・台座は通常会期の昼夜に残さない。
 for(let j=0;j<16;j++){
  const a=turn*j/16,x=Math.sin(a)*1.76,z=42.73+1.76*Math.cos(a)
  beam(back,[x,11.15,z],[x,11.36,z],.035)
  box([.15,.145,.15],x,11.42,z,.21,.16,.16)
 }
 finish('折返しと縁の連続灯',170,edgeLight)
 // sbp 4月12日と開幕式の直径4mの映像球。特別な夜景の時だけ。
 // 徳岡設計の竣工写真とsbp 58。球の下の覆い、外側に露出する枠と振れ止め。
 box([.42,.41,.425],0,11.88,42.74,3,1.46,2.7)
 for(const sign of [-1,1]){
  const x=sign*1.496
  for(const d of [41.411,44.069]){
   beam(metal,[x,11.249,d],[x,12.968,d],.018,6)
   if(d>43.)beam(back,[sign*1.581,14.189,43.881],[sign*2.416,11.136,42.91],.007,4)
  }
  beam(metal,[x,12.962,41.411],[x,12.962,44.069],.016,6)
  beam(back,[sign*1.408,13.781,43.872],[x,11.791,44.069],.008,4)
 }
 ball([.45,.85,1,3],0,14.6,42.74,2,2,2,36,22)
 finish('開幕時の球形スクリーン',140,`
  if(dream<.5)discard;
  rgb=col*(.45+.42*diffuse);
  if(k>2.){
   vec3 unit27=normalize(vec3(x,y-14.6,z-42.74));
   // 開幕写真の正面側。球面に沿う継ぎ目と最下部の丸い留め。映像の切替順は不明。
   float taper27=length(unit27.xz);
   float wave27=abs(sin(6.*atan(unit27.x,unit27.z+.00001)));
   float fold27=1.-smoothstep(.008,.067,wave27*taper27);
   float bottom27=1.-smoothstep(.019,.039,abs(taper27-.227));
   float pin27=(1.-smoothstep(.11,.358,wave27))*bottom27*step(unit27.y,0.);
   float point27=sat(-.495*unit27.y+.664*unit27.z+.145);
   rgb=mix(vec3(.172,.664,.883),vec3(.752,1.128,1.312),point27)*(.966-.065*fold27-.5*pin27);
  }else if(col.r<.44){
   float wall27=grain27(floor(vec2(x+z*.11,y*.36)*28.));
   rgb=vec3(.483,.317,.265)*(.922+.049*wall27+.034*sin(x*43.+1.12*sin(y*3.)));
  }
 `)
}
const edgeLight=`
 float spec27=pow(sat(dot(reflect(-V,N),sun)),32.);
 rgb=col*(.49+.48*diffuse+.22*glint)+vec3(.42*spec27);
 rgb=mix(rgb,vec3(.14,.123,.125)+col*(.11+.16*glint),late);
 if(k>1.5)rgb=mix(col*.82,mix(vec3(.42,.45,.976),vec3(1.15,.55,.32),dream),late);
 else if(k>.5)rgb=mix(col*.81,col*3.8,late);
`
