// 静けさの森の西の水盤の岸の石積み。今までは測量の起伏に石の色を塗った面で、溶けたように丸かった。角ばった石を1つずつ組む。
// 線と高さは、3Dが持つ岸の測量（shore.js の高さと石の範囲）から取った等高線。水面は 0.796m。見え方は協会の360度実写356番で確かめた。
import * as T from './lib/three.module.min.js'
import {masonry,along,stoneMaterial} from './ext-d-plant-walls.js'
import {tuft} from './ext-d-thai-yard.js'
import {field} from './ext-d-grass-field.js'
// [x, z, 水面から上の高さ]。南西から北東へ
export const bank=[[-18.2,-102.93,0.32],[-18.61,-103.4,0.3],[-18.82,-104.21,0.31],[-18.51,-104.97,0.34],[-18.12,-105.63,0.39],[-17.68,-106.25,0.55],[-17.26,-106.83,0.61],[-16.83,-107.46,0.67],[-16.35,-108.06,0.73],[-15.88,-108.61,0.73],[-15.51,-109.19,0.76],[-15.36,-109.8,0.8],[-15.38,-110.5,0.81],[-15.49,-111.2,0.8],[-15.69,-111.9,0.77],[-15.89,-112.62,0.78],[-16.02,-113.4,0.73],[-15.9,-114.23,0.68],[-15.47,-114.94,0.62],[-14.96,-115.47,0.59],[-14.53,-116.01,0.52],[-14.18,-116.63,0.45],[-13.91,-117.27,0.4],[-13.86,-117.91,0.33],[-13.77,-118.72,0.31],[-13.21,-119.34,0.32],[-12.58,-119.77,0.41],[-11.94,-120.18,0.49],[-11.36,-120.59,0.55],[-10.78,-121.06,0.58],[-10.17,-121.51,0.61],[-9.51,-121.85,0.66],[-9.02,-122.22,0.69],[-8.47,-122.75,0.69],[-7.92,-123.12,0.73],[-7.48,-123.61,0.73],[-7.05,-124.17,0.73],[-6.71,-124.81,0.67],[-6.42,-125.47,0.6],[-6.17,-126.17,0.5],[-5.89,-126.88,0.39],[-5.6,-127.58,0.37],[-5.1,-128.25,0.31],[-4.28,-128.37,0.31],[-3.65,-128.38,0.3],[-2.97,-128.59,0.31],[-2.24,-128.76,0.46],[-1.68,-129.0,0.47],[-1.26,-129.48,0.43],[-0.83,-130.08,0.45],[-0.45,-130.71,0.54],[-0.05,-131.36,0.49],[0.43,-131.98,0.43],[1.03,-132.51,0.32],[1.69,-132.92,0.29]]
const seeded=n=>()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
// 岸の線からの距離。正は陸の側
export function offset(x,z){let best=9,side=9;for(let i=1;i<bank.length;i++){const [a,b]=bank[i-1],[c,d]=bank[i],u=c-a,v=d-b,l=u*u+v*v,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/l)),q=Math.hypot(x-a-u*t,z-b-v*t);if(q<best){best=q;side=(Math.sign(-(x-a)*v+(z-b)*u)||1)*q}}return side}
// 石の陰になる所の地面を、石の面より16cm下げる。下げないと、溶けた形の起伏が石の間から突き出る。歩く高さは変えない
function sink(scene){let n=0
 for(const o of scene.children){if(o.name!=='静けさの森・築山と歩道')continue
  const p=o.geometry.attributes.position,b=o.position;if(!p.array.length)throw Error('水盤の岸の地形を、画面へ送る前に直してください')
  for(let i=0;i<p.count;i++){const x=p.getX(i)+b.x,z=p.getZ(i)+b.z;if(x<-20||x>3||z<-135||z>-101)continue
   const q=offset(x,z);if(q<-.5||q>.86)continue
   const top=.56+Math.max(0,q-.16)*1.26,y=p.getY(i);if(y>top){p.setY(i,top);n++}}}
 return n}
export function westRocks(scene,light,ground,park){
 const root=new T.Group();root.name='西の水盤の石積み';scene.add(root)
 const mat=stoneMaterial(light),counts=[],grass=[],r=seeded(5531),parts=4,n=(bank.length-1)/parts
 for(let k=0;k<parts;k++){
  const a=Math.round(k*n),b=Math.round((k+1)*n),cut=bank.slice(a,b+1),w={name:'西の水盤の石積み'+(k+1),line:cut.map(p=>[p[0],p[1]]),h:cut.map(p=>p[2]/.86+.07),base:.72,whole:bank,from:a,split:.17},g=masonry(w,11+k),m=w.line[Math.floor(w.line.length/2)],lod=new T.LOD()
  lod.name=w.name;lod.position.set(m[0],0,m[1])
  for(const [q,d] of [[g.near,0],[g.far,15]]){q.translate(-m[0],0,-m[1]);const o=new T.Mesh(q,mat);o.name=w.name+'の石';o.castShadow=o.receiveShadow=true;lod.addLevel(o,d,.05)}
  lod.addLevel(new T.Object3D(),150,.05);lod.updateMatrix();root.add(lod);counts.push(g.count)
  // 石の奥。平らに残っていた石の色の面を、草の株で覆う
  const {at,length}=along(w);for(let i=0;i<length*15;i++){const q=at(r()*length),e=.92+1.0*r(),x=q.p[0]+q.n[0]*e,z=q.p[1]+q.n[1]*e;grass.push([x,z,ground(x,z)-.02,.7+.6*r(),r()*6.283])}
 }
 const sunk=sink(scene)
 // 道の外側。実写では草が道の縁まで茂り、裸の帯が無い（356番）。縁は shore.js の外側の線と同じ円
 const edge=[];for(let d=106;d<190;d+=.07){const a=(d+.06*r())*Math.PI/180,u=.05+.88*Math.pow(r(),1.5),x=2.81538+(27.384+u)*Math.cos(a),z=-106.64112-(27.384+u)*Math.sin(a);if(z>-101||park.path(x,z)||park.block(x,z))continue;edge.push([x,z,ground(x,z)-.02,(u<.3?.55:.8)+.4*r(),r()*6.283])}
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const Q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3(),up=new T.Vector3(0,1,0)
 field(root,'西の水盤の石の奥の草',[0,1,2].map(l=>tuft(823,44,.015,.8,[[.42,.52,.19],[.50,.59,.24],[.55,.59,.28]],undefined,l)),leaf,grass,([x,z,y,k,a],m)=>m.compose(p.set(x,y,z),Q.setFromAxisAngle(up,a),s.set(.46*k,.50*k,.46*k)),170)
 field(root,'西の水盤の道の外側の草',[0,1,2].map(l=>tuft(823,44,.015,.8,[[.42,.52,.19],[.50,.59,.24],[.55,.59,.28]],undefined,l)),leaf,edge,([x,z,y,k,a],m)=>m.compose(p.set(x,y,z),Q.setFromAxisAngle(up,a),s.set(.46*k,.50*k,.46*k)),170)
 root.userData.count={stones:counts,grass:grass.length,verge:edge.length,sunk};root.updateMatrixWorld(true);return root
}
