// F42 休憩所4。鉄筋屋根の端に並ぶトイレ、祈祷室と授乳室の外側。
import {roomTool} from './bathhouse-kit.js'
import {bars} from './hill-vault.js'
const matrix=[71.2760415,-112.202827,.00451563765,-.0505671531]
function expose(pos){
 let k=0
 const [X,Z,a,b]=matrix,d=a*a+b*b
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)-X,z=pos.getZ(i)-Z,y=pos.getY(i)
   if(x<9||x>26||z< -27||z>2||y>2.594)continue
   const u=(x*a+z*b)/d,v=(z*a-x*b)/d
   if(u>20&&u<499&&v>205&&v<430){pos.setY(i,2.6);k++}
 }
 if(k)pos.needsUpdate=true
 return k
}
export const hillRooms={groups:[19],expose,build}
function build(scene,light,ground){
 const kit=roomTool(scene,light,ground,'休憩所4・鉄筋の丘のトイレ',[254,298],32,matrix)
 const {wall,plank,doors,deck,basins,urinals,mix,from}=kit
 const earth=0xd1b499,dark=0x342927,inside=0x38312e,lime=0xcfc2b6
 const slab=(P,c=earth)=>wall(P,c,2.6,.146,0,true,c===earth?'土壁':'室内')
 const lit=(a,b,n)=>{
   for(let i=0;i<n;i++){
     const m=mix(a,b,(i+.5)/n)
     plank(m,kit.shift(m,b,0,.084),0xffecd2,.085,2.456,2.436,false,'灯')
   }
 }
 const opening=(p,q)=>plank(p,q,earth,.147,2.6,2.117,false,'土壁')
 const seq=(p,q,n)=>Array.from({length:n+1},(_,i)=>mix(p,q,i/n))
 const inner=(p,q,n)=>doors(seq(p,q,n),dark,inside,2.467,'室内',.74)
 function floor(p){
   deck(p,0,.015,lime,'室内')
   deck(p,2.46,2.584,dark,'室内')
 }
 // 西側の列。小便器七台と奥の四室。
 slab([[24,306],[24,266],[145,266],[145,302],[163,302]])
 slab([[24,324],[24,341],[61,341],[61,387]])
 opening([24,306],[24,324])
 floor([[24,266],[145,266],[145,341],[24,341]])
 slab([[145,302],[145,341],[61,341]],dark)
 slab([[76,341],[76,305]],dark)
 inner([76,305],[145,305],4)
 urinals([33,266],[138,266],7,.15)
 basins(seq([71,334],[30,334],3))
 lit([37,295],[141,295],4)
 // 共用・バリアフリー・カームダウン室の外扉。
 for(const [p,q]of [[61,81],[81,100],[100,149],[149,198],[198,225],[225,251]])doors([[p,387],[q,387]],earth,earth,2.6,'土壁',.865)
 slab([[251,387],[281,387],[281,381]])
 slab([[281,354],[281,341],[352,341]])
 doors([[281,354],[281,381]],earth,earth,2.6,'土壁',.885)
 // 祈祷・授乳とおむつ替えスペースの外形。入口奥の内装は未確定。
 slab([[163,302],[191,302],[225,302],[225,341],[145,341]])
 slab([[225,302],[225,257],[189,257],[189,212],[490,212],[490,377],[406,377],[406,373]])
 slab([[352,341],[364,341],[364,305],[406,305],[406,352]])
 opening([406,352],[406,373])
 // 女性側。二列の扉と壁沿いの洗面。
 floor([[382,212],[490,212],[490,377],[406,377],[406,304],[382,304]])
 slab([[382,305],[382,212]],dark)
 inner([420,214],[420,304],5)
 inner([456,214],[456,373],9)
 basins(seq([413,344],[413,307],4))
 lit([439,217],[439,369],6)
 const o=kit.end()
 for(const m of o.group.children){
   const mat=m.material
   if(m.name==='土壁')mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',`
     vec2 facing=vec2(dot(P.xz,vec2(n.z,-n.x)),P.y);
     float spot=texture2D(grain,facing*.327).b;
     float dustWall=texture2D(grain,facing*3.11).r;
     base*=.61+.426*dustWall+.259*spot;
     gloss=.047;`)
   else if(m.name!=='鋼板'){
     const lamp=m.name==='灯'?'vec3(2.17,1.89,1.32)':'base*vec3(.266,.218,.175)'
     mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))','result+='+lamp+'; if(any(isnan(result))')
   }
 }
 const canopy=bars(scene,light,ground)
 if(canopy){
   const tick=o.update,block=o.block
   o.update=p=>{tick(p);canopy.update(p.x,p.z,p.y)}
   o.block=(x,z)=>block(x,z)||canopy.low(x,z)
 }
 o.passage=(x,z)=>{
   if(x<81||x>96||z< -139||z> -108)return false
   const [u,v]=from(x,z)
   return u>2&&u<144&&v>266&&v<341||u>383&&u<491&&v>212&&v<378&&
    (u>406||v<305||v>347)||u>58&&u<281&&v>387&&v<421||u>281&&u<407&&v>344&&v<405
 }
 return o
}
