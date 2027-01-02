// ポップアップステージ北の黒い小屋の北側に立つ、側幕つきの白い組み立てテント（約3m角、軒2.1m、頂3.0m）。元の3Dには無かった。
// 位置と大きさは協会の360度実写 648 と 650（リングの下の2か所）の視線の交点。北と西は側幕、東は開いている。南は小屋に隠れて見えないので幕を付けない。
// 会期の早い空中写真には写っていない。会期の途中から置かれた物。
import * as T from './lib/three.module.min.js'
import {builder,instanced} from './ext-common-p-parasol.js'
const FABRIC=7,STEEL=8,R=1.5,EAVE=2.10,TOP=3.0,made=new Map()
export const TENT=[69.1,-287.95,18*Math.PI/180]
export const tentFoot=(()=>{const [x,z,a]=TENT,c=Math.cos(a),s=Math.sin(a),r=R+.25;return [[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c])})()
function form(near){
 if(made.has(near))return made.get(near)
 const b=builder()
 // 格子の面を両面で張る。pt(i,j)は0〜1
 const sheet=(pt,nx,ny,out)=>{
  for(const back of [false,true]){
   const g=Array.from({length:nx+1},(_,i)=>Array.from({length:ny+1},(_,j)=>{
    const h=.01,u=i/nx,v=j/ny,A=pt(Math.min(1,u+h),v),B=pt(Math.max(0,u-h),v),C=pt(u,Math.min(1,v+h)),D=pt(u,Math.max(0,v-h))
    const n=new T.Vector3(A[0]-B[0],A[1]-B[1],A[2]-B[2]).cross(new T.Vector3(C[0]-D[0],C[1]-D[1],C[2]-D[2])).normalize();if(n.x*out[0]+n.y*out[1]+n.z*out[2]<0)n.negate()
    const p=pt(u,v),k=back?-.004:0;return b.put([p[0]+n.x*k,p[1]+n.y*k,p[2]+n.z*k],[n.x,n.y,n.z].map(q=>back?-q:q),FABRIC,.6)}))
   const p=pt(.5,.5),q=pt(.6,.5),r=pt(.5,.6),c=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).cross(new T.Vector3(r[0]-p[0],r[1]-p[1],r[2]-p[2])),same=c.x*out[0]+c.y*out[1]+c.z*out[2]>0
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const [w,x,y,z]=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]];b.idx.push(...(same!==back?[w,x,y,w,y,z]:[w,y,x,w,z,y]))}
  }
 }
 const N=near?8:2,side=[[1,0],[0,1],[-1,0],[0,-1]]
 for(const [ox,oz]of side){
  const tx=-oz,tz=ox
  // 屋根の4面。中ほどが少したるむ
  sheet((u,v)=>{const e=.02+.98*v,t=(u*2-1)*e;return [R*(ox*e+tx*t),EAVE+(TOP-EAVE)*(1-e)**1.42,R*(oz*e+tz*t)]},N,near?6:2,[ox,2,oz])
  // 垂れ幕。下の縁がわずかに外へ開く
  sheet((u,v)=>{const t=u*2-1,o=R+.012+.018*v+(near?.008*v*Math.sin(u*23):0);return [ox*o+tx*R*t*1.01,EAVE-.30*v,oz*o+tz*R*t*1.01]},near?16:1,near?2:1,[ox,0,oz])
 }
 // 側幕。北（-z）と西（-x）。斜めに引かれたしわ
 for(const [ox,oz,q]of [[0,-1,0],[-1,0,2.1]]){
  const tx=-oz,tz=ox
  sheet((u,v)=>{const t=u*2-1,y=(EAVE-.06)*(1-v),f=near?.030*Math.sin(u*8+v*6+q)*Math.sin(Math.PI*Math.min(1,v*1.1))+.018*Math.sin(u*21-v*9+q*2)*(.3+.7*v)+.010*Math.sin(u*37+v*17+q):0,o=R-.03+f;return [ox*o+tx*(R-.02)*t,y+.015,oz*o+tz*(R-.02)*t]},near?40:1,near?12:1,[ox,0,oz])
 }
 for(const x of [-1,1])for(const z of [-1,1]){b.box(x*(R-.07),1.03,z*(R-.07),.04,2.06,.04,STEEL);if(near)b.box(x*(R-.07),.01,z*(R-.07),.10,.02,.10,STEEL)}
 if(near)for(const [ox,oz]of side){const tx=-oz,tz=ox,at=t=>[(R-.07)*(ox+tx*t),2.0,(R-.07)*(oz+tz*t)];b.bar(at(-1),at(1),.025,.03,STEEL)}
 const g=b.done();made.set(near,g);return g
}
export function stageTent(scene,light,ground){
 const [x,z,a]=TENT,g=new T.Group();g.name='ポップアップステージ北・白いテントの組';scene.add(g)
 const y=Math.max(0,Math.min(.4,ground(x,z)||0))
 instanced(g,light,form,[[x,y,z,a]],'ポップアップステージ北・側幕つきの白いテント')
}
