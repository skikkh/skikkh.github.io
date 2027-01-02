// 種類の違う木の置き換え。会場の木の一覧（grove.json）では同じ広葉樹になっていた所を、松と株立ちに替える。
// 松の位置は測量の幹（grove.json の行）。公式VR 885 の立ち位置を (-224.4, 98.6) と解くと、写真の松の方位が測量の幹と平均0.2度で合い、12本とも植え床に入る。
// 高さは測量の梢と、写真の梢の画素から出した値の平均。
import * as T from './lib/three.module.min.js'
import {plant} from './measured-canopy.js'
import {clump,whip} from './ext-common-s-clump.js'
import {pineShape} from './ext-common-s-pine.js'
// X, Z, 高さ, 1=下枝が残って混んだ木。
export const pines=[[-232.275,89.575,6.1],[-229.969,90.561,6.7],[-224.47,90.327,8.4],[-221.48,88.609,7.1],[-219.293,86.596,9.7],[-219.137,95.695,5.7,1],[-218.138,95.489,5.4,1],
 [-218.881,104.793,5.5],[-220.272,106.402,6.6],[-223.159,108.52,5.9],[-224.779,105.229,8.4],[-227.653,109.447,8.4]]
// トイレ5の前。中心と高さは区域W（公式VR 645・647・649）。土の面は 0.63m。
export const stools=[[88.10,.63,-334.06,3.1,1.0],[74,.63,-337.30,3.5,1.15]]
// 一覧の中の、置き換える木。885 の写真で、この範囲に写る木は上の松だけ。一覧の (-219.079,88.894) と (-212.126,97.552) は、写真では照明の柱。
// 最後の1本は、トイレ5の奥の細い若木（649 の方位19度と合う一覧の木）。
export const saplings=[[90.414,-368.077,6.8]]
// 文明の森の芝の中の若木5本（区域Gが公式VR 28-3・27-1 と製作会社の写真で確かめた位置）。幹は灰白で細く1本、枝は短く斜め上へ。
export const civil=[[109.86,148.39,5.7],[113.28,147.3,6.0],[113.81,143.95,5.5],[117.5,139.4,6.0],[117.75,143.2,5.8]]
// 根元から数本に分かれる木。X, Z, 高さ, 幹の数, 梢の広がり, 枝のない下の割合。
// 南東の島は、一覧の7行が実写29-3では1本の株立ち。オマーン館の前庭は、実写859で2本あるうちの足りない1本。
export const multi=[[134.45,156.65,5.8,7,1.9,.34],[-155.6,30.5,6,4,1.15,.36],
 [161.686,134.964,4.6,7,1.25,.22],[161.316,139.866,3.9,6,1.0,.2],[161.736,143.264,4.3,6,1.3,.2]]
// スイス館の前庭の3本（公式VR 30）。一覧の同じ位置の木と置き換える。後ろの2つは、同じ株の別の幹と、館の花飾りの弧を木と数えた物。
const swiss=[...multi.slice(-3),[163.038,143.456],[163.146,144.755]]
const lone=(x,z)=>x>132.5&&x<136.5&&z>154&&z<159||civil.some(([a,b])=>Math.hypot(x-a,z-b)<1.2)
export const replaced=(x,z)=>swiss.some(([a,b])=>x===a&&z===b)||x>-236&&x<-212&&z>83&&z<119||saplings.some(([a,b])=>x===a&&z===b)||lone(x,z)
export function specialStools(scene,ground){
  for(const [i,[x,z,h]] of saplings.entries()){
    let tree;plant(scene,{x,y:ground(x,z)-.02,z,name:'トイレ5の奥の若木 '+(i+1),seed:770200+i,tree:()=>tree??=whip(770200+i,h),trim:null,dry:.2,warm:.2})
  }
  for(const [i,[x,z,h]] of civil.entries()){
    let tree;plant(scene,{x,y:ground(x,z)-.02,z,name:'文明の森の若木 '+(i+1),seed:770300+i,tree:()=>tree??=whip(770300+i,h,{bare:.34,spread:.82}),trim:null,dry:.1,warm:.1})
  }
  for(const [i,[x,z,h,stems,spread,bare]] of multi.entries()){
    let tree;plant(scene,{x,y:ground(x,z)-.02,z,name:'株立ちの木 '+(i+1),seed:770400+i,tree:()=>tree??=clump(770400+i,h,{stems,foot:.24,spread,bare}),trim:null,dry:.2,warm:.15})
  }
  for(const [i,[x,y,z,h,s]] of stools.entries()){
    let tree;const seed=770100+i
    plant(scene,{x,y,z,name:'トイレ5の前の株立ち '+(i+1),seed,tree:()=>tree??=clump(seed,h,{stems:11+2*i,spread:.80*s}),trim:null,dry:.1,warm:.2})
  }
}
// 行は [X, Z, 高さ, 茂り方, 床の高さ（無ければ ground）]。
export function pineGrove(scene,material,skyView,ground,mobile,list=pines){
  const full=[17,11,.13],forms=mobile?[[11,8],full]:[[11,8],[12,9.5],[14,11],full],m4=new T.Matrix4(),tint=new T.Color(),sets=[],reach=mobile?[4,16]:[9,38],away=mobile?120:200
  const rows=list.map(([x,z,h,dense,floor],i)=>({x,z,h,y:floor??ground(x,z)-.03,a:i*2.4,f:dense?forms.length-1:i%(forms.length-1),v:.94+.12*((i*.618)%1)}))
  for(const [f,[seed,top,low]] of forms.entries()){
    const own=rows.filter(q=>q.f===f)
    if(!own.length)continue
    // 近い形は、近づいて初めて作る。離れた形だけを最初に用意する。
    const level=mobile?[0,1,3]:[0,1,2,3],mesh=level.map(()=>null),around=new T.Sphere(new T.Vector3((Math.min(...own.map(q=>q.x))+Math.max(...own.map(q=>q.x)))/2,own[0].y+5,(Math.min(...own.map(q=>q.z))+Math.max(...own.map(q=>q.z)))/2))
    around.radius=Math.max(...own.map(q=>Math.hypot(q.x-around.center.x,q.z-around.center.z)+.6*q.h))+6
    const make=l=>{
      const m=new T.InstancedMesh(skyView(pineShape(seed,top,level[l]%3,low,level[l]===3)),material,own.length)
      m.name=['松・遠景 ','松・近景 ','松・至近 ','松・遠方 '][level[l]]+f;m.boundingSphere=around;m.matrixAutoUpdate=false;m.castShadow=true;m.setColorAt(0,tint.setRGB(1,1,1));scene.add(m)
      return m
    }
    mesh[mesh.length-1]=make(mesh.length-1)
    sets.push({own,mesh,make})
  }
  let last=null
  return p=>{
    if(last&&Math.hypot(p.x-last[0],p.z-last[1])<1)return
    last=[p.x,p.z]
    for(const {own,mesh,make} of sets){
      const n=mesh.map(()=>0)
      for(const q of own){
        const d=Math.hypot(p.x-q.x,p.z-q.z),l=d>=away?mesh.length-1:Math.min(mesh.length-2,d<reach[0]?2:d<reach[1]?1:0),k=n[l]++,c=q.h*Math.cos(q.a),s=q.h*Math.sin(q.a)
        mesh[l]??=make(l);mesh[l].setMatrixAt(k,m4.set(c,0,-s,q.x,0,q.h,0,q.y,s,0,c,q.z,0,0,0,1));mesh[l].setColorAt(k,tint.setRGB(q.v,q.v,q.v))
      }
      for(const l of mesh.keys())if(mesh[l]){mesh[l].count=n[l];mesh[l].visible=n[l]>0;mesh[l].instanceMatrix.needsUpdate=true;mesh[l].instanceColor.needsUpdate=true}
    }
  }
}
