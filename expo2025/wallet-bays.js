// 台帳123・4-5。案内地の本館とは別棟。右上の小さな赤い像だけは現行の色を使う。
import {edgeFrames} from './edge-frames.js'
const pose=[95.4187851,-246.6773376,-.986285709,-.165046962]
export function walletBays(meshes,light){
 const frames=[.344,.373,.39]
 const faces=[]
 // 左端の下段は片側の点が薄く、他の4組より浅い。上窓とは左右端も異なる。
 for(const [j,l,r,m,depth] of [
  [78,.569,2.233,1.397,.046],[66,2.464,4.047,3.241,.089],
  [64,4.212,5.797,4.989,.109],[62,5.961,7.544,6.744,.108],
  [60,7.708,9.293,8.411,.115]
 ]){
  for(const upper of [false,true]){
   const start=upper?(j===78?76:j+8):j
   const a=upper&&j===78 ? .555:l,b=upper?2.23:.132,t=upper?3.04:j===78?2.099:2.085
   const d=upper&&j===78 ? .086:depth
   faces.push({pose,runs:[[start,start+1]],range:[a,r,b,t],depth:d,
    glass:upper?[.592,.633,.646]:[.509,.557,.576],
    ribs(strip){
     const w=j===60 ? .023 : j===78 ? .069:.058
     strip(a,a+.034,b,t,frames,.005)
     strip(r-.034,r,b,t,frames,.005)
     strip(a+.034,r-.034,b,b+.038,frames,.005)
     strip(a+.034,r-.034,t-.044,t,frames,.005)
     strip(m-w,m+w,b+.038,t-.044,frames,-.012)
    }})
  }
 }
 const count=meshes.length
 edgeFrames(meshes,light,'3-4-0','C06 別棟の連窓',4,faces)
 if(meshes.length===count)return
 const mat=meshes[count].material
 const wall=meshes.find(o=>o.userData.label==='3-4-0').material.uniforms?.tex?.value
 if(!wall)return
 // 元の68・69番のUVから表示部の色の変化のみ拾う。判読できない図柄や文字は描き足さない。
 mat.uniforms.tex={value:wall}
 mat.fragmentShader=mat.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;',`
   float along=dot(P.xz-vec2(95.418785,-246.677338),vec2(-.165046962,.986285709));
   vec2 q=vec2(along,P.y);
   vec2 bounds=abs(q-vec2(8.804,2.64));
   if(U.x>.5&&bounds.x<.265&&bounds.y<.297){
    vec2 uv=mix(vec2(.41051733,.35872720),vec2(.42028847,.3544371),(q-vec2(7.708,2.23))/vec2(1.585,.81));
    float fade=1.-smoothstep(.80,1.,max(bounds.x/.265,bounds.y/.297));
    base=mix(base,texture2D(tex,uv).rgb,fade);
   }`)
}
