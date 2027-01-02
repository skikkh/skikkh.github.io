// ガスパビリオン おばけワンダーランド（29-0）と TECH WORLD（テックワールド、29-1）を離れて見る軽い形の外壁。
// 近くでは flame.js と mountain.js の専用の材質に替わるが、軽い形には、隣の館の影や骨が写り込んだぼやけた写真面が残っていた。
// 色は新しく決めず、近くの形で使っている仕上げの値（膜、金属の段、蛇紋石、裏の壁）に合わせる。
// 三角の戸口とガラスの入口だけは、元の写真面の暗い所の中央値。
import {register,coat,coatable} from './ext-c-one.js'
export const A=23.63*Math.PI/180
const c=Math.cos(A).toFixed(5),s=Math.sin(A).toFixed(5)
export const gasCode=`
      if(mapped&&P.y>.62&&P.y<20.6&&P.x>-150.&&P.x<-72.&&P.z>-394.&&P.z<-325.){
       vec2 gasW=P.xz-vec2(-107.,-372.);float gasU=gasW.x*${c}-gasW.y*${s},gasV=gasW.x*${s}+gasW.y*${c};
       float gasGrain=.975+.05*texture2D(grain,vec2(P.x+P.z,P.y)*.21).g;
       if(gasU>-41.6&&gasU<-12.2&&gasV>-4.55&&gasV<35.2){
        float gasZ=(P.x+125.763)*.42223+(P.z+347.265)*.90649;
        bool gasDoor=gasZ>14.4&&gasZ<15.4&&dot(n.xz,vec2(.42223,.90649))>.97;
        base=(gasDoor?vec3(.247,.302,.349):vec3(.912,.914,.921))*gasGrain;
       }else if(gasU>=-12.2&&gasU<19.4&&gasV>-14.6&&gasV<38.4&&P.y>(gasV>19.?.62:.1)){
        float gasQ=(P.x+98.782)*.95887-(P.z+362.297)*.28385,gasR=(P.x+98.782)*.28385+(P.z+362.297)*.95887;
        float gasA=n.x*.95887-n.z*.28385,gasB=n.x*.28385+n.z*.95887;
        bool gasGlass=P.y<3.2&&gasR>20.7&&gasR<26.&&gasQ>-2.8&&gasQ<17.3&&abs(n.y)<.5;
        bool gasStone=P.y>11.&&gasR>7.5&&gasR<13.1&&gasQ>-10.5&&gasQ<3.7&&abs(gasB)>.93&&abs(gasA)>.2||P.y<2.7&&n.y>.6&&n.y<.8&&gasR>22.9&&gasR<24.9&&gasQ>3.7&&gasQ<10.8;
        bool gasFold=gasA>.9&&gasQ>11.?P.y<(gasR+14.3)*.3236:gasV>14.9;
        base=(gasGlass?vec3(.247,.302,.349):gasStone?vec3(.100,.124,.119):gasFold?vec3(.903,.905,.922):vec3(.395,.427,.438))*gasGrain;
       }
      }`
// 材質の差し替え。軽い形（2-）と、部品の下に残る元の近景（3-）の両方。
register('gas',gasCode)
export function gasSkin(meshes,light){
 let done=0
 for(const root of meshes)root.traverse(m=>{
  const mat=m.material,label=m.userData.label||''
  if(!/^[23]-/.test(label)||+m.userData.group!==29||mat?.uniforms?.kind?.value!==0||mat.userData.gasC)return
  if(!coatable(mat)){if(/^3-29-0/.test(label))throw Error('ガスパビリオンとTECH WORLDの材質を確認');return}
  mat.userData.gasC=true
  coat(mat,'gas');done++
 })
 return done
}
