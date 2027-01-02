// 静けさの森の東の水盤の岸の石積みと、北の端の洗い出しの床。今までは測量の起伏に石の色を塗った面で、溶けたように丸かった。
// 線と高さは、3Dが持つ岸の測量から取った。北の端の約6mと南の端の約11mは、会場の測量点群の床の図から読んだ。見え方は協会の360度実写389番と364番で確かめた。
import * as T from './lib/three.module.min.js'
import {masonry,along,stoneMaterial} from './ext-d-plant-walls.js'
import {tuft} from './ext-d-thai-yard.js'
import {field} from './ext-d-grass-field.js'
import {pathLight} from './ext-d-forest-paths.js'
import {mound,store} from './ext-d-small-blocks.js'
// [x, z, 岸の床から上の高さ]。南から北へ。陸は進む向きの右（東）
const bank=[[34.5,-84.15,0.5],[35.6,-84.35,0.66],[36.8,-84.45,0.72],[38.0,-84.6,0.75],[39.0,-84.9,0.75],[40.0,-85.2,0.75],[40.95,-85.6,0.75],[41.65,-86.15,0.72],[42.0,-86.9,0.7],[42.1,-87.6,0.74],[42.55,-88.1,0.72],[43.4,-88.45,0.5],[44.4,-88.97,0.47],[44.77,-89.37,0.49],[45.37,-89.87,0.54],[46.03,-90.28,0.55],[46.74,-90.6,0.55],[47.44,-90.87,0.6],[48.06,-91.17,0.68],[48.5,-91.56,0.74],[48.79,-92.13,0.71],[49.05,-92.83,0.69],[49.43,-93.5,0.68],[49.84,-94.12,0.67],[50.16,-94.73,0.66],[50.47,-95.35,0.66],[50.71,-96.02,0.64],[50.73,-96.53,0.55],[50.48,-96.96,0.25],[50.04,-97.56,0.25],[49.89,-98.32,0.27],[49.93,-99.07,0.41],[49.95,-99.8,0.48],[50.0,-100.53,0.5],[50.05,-101.26,0.52],[50.14,-101.97,0.57],[50.22,-102.71,0.61],[50.29,-103.44,0.6],[50.37,-104.17,0.63],[50.38,-104.87,0.62],[50.27,-105.53,0.63],[50.03,-106.19,0.62],[49.7,-106.83,0.61],[49.35,-107.48,0.6],[49.01,-108.17,0.55],[48.71,-108.83,0.48],[48.42,-109.51,0.44],[48.21,-110.27,0.33],[48.25,-111.05,0.31],[48.37,-111.76,0.29],[48.32,-112.4,0.43],[48.09,-113.02,0.54],[47.73,-113.62,0.53],[47.3,-114.2,0.47],[46.87,-114.82,0.39],[46.46,-115.44,0.39],[46.05,-116.06,0.38],[45.62,-116.65,0.38],[45.15,-117.19,0.4],[44.62,-117.65,0.4],[44.01,-118.06,0.41],[43.38,-118.46,0.41],[42.93,-118.76,0.4],[42.52,-119.15,0.38],[42.2,-119.75,0.33],[41.95,-120.5,0.22]]
// 洗い出しの床の西の縁。北の端は砂色のコンクリートとの境で、まっすぐ切れる
const west=[[39.9,-120.14],[40.43,-119.28],[40.9,-118.4],[41.3,-117.5],[41.62,-116.5],[41.8,-115.4],[41.9,-114.6]]
const seeded=n=>()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
function side(line,x,z){let best=99,s=99;for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v))),q=Math.hypot(x-a-u*t,z-b-v*t);if(q<best){best=q;s=(Math.sign(-(x-a)*v+(z-b)*u)||1)*q}}return s}
const offset=(x,z)=>x<32||x>56||z<-125||z>-81?9:side(bank,x,z)
const north=bank.slice(-16)
// 床の縁までの距離。正は床の内側。石の下へ25cm入れる
const ring=[...west,...north.filter(p=>p[1]<-114.6).map(p=>[p[0]+.2,p[1]-.12])]
export function eastFloor(x,z){if(x<38||x>49||z<-123||z>-112)return -9;let d=99,inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[j],[c,e]=ring[i],u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t));if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)inside=!inside}return inside?d:-d}
// 床と石の上に生える株だけを除く
export function eastGarden(cells){
 for(const t of cells.values()){
  if(t.shadowOnly||t.x+8<33||t.x>53||t.z+8< -123||t.z> -82)continue
  const old=t.bankLimit,wall=t.wallLimit,cut=all=>{const out=[];for(let i=0;i<all.length;i+=9){const q=offset(all[i],all[i+2]);if(eastFloor(all[i],all[i+2])>-.1||(q>-.6&&q<.55))continue;for(let j=0;j<9;j++)out.push(all[i+j])}return new Float32Array(out)}
  t.wallLimit=all=>cut(wall?wall(all):all);t.bankLimit=all=>cut(old?old(all):all)
 }
}
// 石の奥の地面だけを、石の面より下げる。手前の床と、歩く高さは変えない
function sink(scene){let n=0
 for(const o of scene.children){if(o.name!=='静けさの森・築山と歩道')continue
  const p=o.geometry.attributes.position,b=o.position;if(!p.array.length)throw Error('水盤の岸の地形を、画面へ送る前に直してください')
  for(let i=0;i<p.count;i++){const x=p.getX(i)+b.x,z=p.getZ(i)+b.z,q=offset(x,z);if(q<0||q>.86)continue
   const top=.70+Math.max(0,q-.20)*1.2,y=p.getY(i);if(y>top){p.setY(i,top);n++}}}
 return n}
export function eastRocks(scene,light,ground,park,map){
 const root=new T.Group();root.name='東の水盤の石積み';scene.add(root)
 const mat=pathLight(stoneMaterial(light),map),counts=[],grass=[],bush=[],r=seeded(6173),parts=5,n=(bank.length-1)/parts
 for(let k=0;k<parts;k++){
  const a=Math.round(k*n),b=Math.round((k+1)*n),cut=bank.slice(a,b+1),w={name:'東の水盤の石積み'+(k+1),line:cut.map(p=>[p[0],p[1]]),h:cut.map(p=>p[2]/.86+.07+Math.max(0,ground(p[0]-.8,p[1]+.3)-.80)),base:.72,whole:bank,from:a,split:.17,big:.30},g=masonry(w,31+k),m=w.line[Math.floor(w.line.length/2)],lod=new T.LOD()
  lod.name=w.name;lod.position.set(m[0],0,m[1])
  for(const [q,d] of [[g.near,0],[g.far,15]]){q.translate(-m[0],0,-m[1]);const o=new T.Mesh(q,mat);o.name=w.name+'の石';o.castShadow=o.receiveShadow=true;lod.addLevel(o,d,.05)}
  lod.addLevel(new T.Object3D(),150,.05);lod.updateMatrix();root.add(lod);counts.push(g.count)
  const {at,length}=along(w);for(let i=0;i<length*15;i++){const q=at(r()*length),e=.92+1.0*r(),x=q.p[0]+q.n[0]*e,z=q.p[1]+q.n[1]*e;if(park.path(x,z)||park.block(x,z)||eastFloor(x,z)>-.1)continue;grass.push([x,z,ground(x,z)-.02,.7+.6*r(),r()*6.283])}
 }
 const sunk=sink(scene)
 // 北の床の西の縁まで茂る草（389番の左手）
 const edge=[];for(let i=1;i<west.length;i++){const a=west[i-1],b=west[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];for(let j=0;j<l*20;j++){const s=r(),u=.05+.9*Math.pow(r(),1.4),x=a[0]+(b[0]-a[0])*s-n[0]*u,z=a[1]+(b[1]-a[1])*s-n[1]*u;if(eastFloor(x,z)>-.05||park.block(x,z))continue;edge.push([x,z,ground(x,z)-.02,(u<.3?.55:.85)+.4*r(),r()*6.283])}}
 // 石の上へかぶさる葉の細かい低木（389番の正面の右）
 for(let i=0;i<26;i++){const z=-114.9+2.5*r(),s=north.reduce((m,p)=>Math.abs(p[1]-z)<Math.abs(m[1]-z)?p:m),q=-.25+1.25*r(),x=s[0]+q;bush.push([x,z,q<.4?.80+.9*Math.max(0,q):ground(x,z)-.05,.8+.4*r(),r()*6.283])}
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const Q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3(),up=new T.Vector3(0,1,0),put=(a,h)=>([x,z,y,k,t],m)=>m.compose(p.set(x,y,z),Q.setFromAxisAngle(up,t),s.set(a*k,h*k,a*k)),shrub=[1,.34,.13].map(f=>{const k=store();mound(k,0,0,0,1,1,Math.round(900*f),77,[[.40,.48,.24],[.46,.52,.28],[.34,.42,.20]],.17/Math.sqrt(f));return k.geometry()}),blades=()=>[0,1,2].map(l=>tuft(823,44,.015,.8,[[.42,.52,.19],[.50,.59,.24],[.55,.59,.28]],undefined,l))
 field(root,'東の水盤の石の奥の草',blades(),leaf,grass,put(.46,.50),170)
 field(root,'東の水盤の床の西の縁の草',blades(),leaf,edge,put(.46,.50),170)
 field(root,'東の水盤の石にかぶさる低木',shrub,leaf,bush,put(.34,.55),200)
 root.userData.count={stones:counts,grass:grass.length,edge:edge.length,bush:bush.length,sunk};root.updateMatrixWorld(true);return root
}
