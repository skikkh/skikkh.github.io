// 離れて見る軽い形の壁。元の写真の色で素材を分け、壁の向きに沿った座標で割り付けを描く。
// m.x は壁に沿った水平の距離、m.y は高さ。屋根と床は上から見た座標。
import {applySkin} from './ext-g-skins.js'
export const wallPlane='(abs(n.y)>.6?P.xz:vec2(dot(P.xz,normalize(vec2(-n.z,n.x)+vec2(1e-5,0.))),P.y))'
const k='texture2D(tex,U).rgb',lum=`dot(${k},vec3(.33))`
export const inBox=(x0,x1,z0,z1)=>`P.x>${x0.toFixed(1)}&&P.x<${x1.toFixed(1)}&&P.z>${z0.toFixed(1)}&&P.z<${z1.toFixed(1)}`
export const tone=(a,b)=>`${lum}>${a.toFixed(2)}&&${lum}<=${b.toFixed(2)}`
export function farWalls(lo,labels,box,areas){
 for(const label of labels)if(lo.some(m=>m.userData.label===label))applySkin(lo,label,{where:inBox(...box),plane:wallPlane,areas})
}

const dark=[.108,.100,.092]
export function southFar(groups){
 const g59=groups['59']?.lo,g60=groups['60']?.lo
 if(g59)farWalls(g59,['2-sky-0'],[45,79,155,190],[[tone(-1,.30),'siding',[dark,.13,.45],.05],[tone(.30,.62)+'&&n.y>.5','siding',[[.20,.18,.165],.13,.4]],['abs(n.y)>.5&&'+tone(.62,.80),'boards',[[.20,.18,.165],.14,.4]]])
 if(g60){
  farWalls(g60,['2-sky-0'],[20,81,104,149],[['n.y>.5','seam',[[.563,.633,.667],.45],.10],['n.y<-.5','paint',[[.74,.73,.70]]],[`${tone(.35,.72)}&&abs(${k}.r-${k}.b)<.16`,'slate',[1]],[tone(-1,.14),'paint',[[.045,.045,.05]]]])
  // 60-5（虹の壁画の棟）。壁画と自動販売機の面は、近い形（ext-u-boxes.js）と同じ範囲をそのまま残し、窓と戸は位置を決めて張る。色で分けると壁画がまだらに崩れる
  {
   const q='vec2((P.x+21.39)*.8805+(P.z-185.7)*.4741,(P.z-185.7)*.8805-(P.x+21.39)*.4741)',east='n.x*.8805+n.z*.4741>.8',south='n.z*.8805-n.x*.4741>.8',west='n.x*.8805+n.z*.4741<-.8'
   const at=(side,h,[l,b,r,t])=>`${side}&&${h}>${l.toFixed(2)}&&${h}<${r.toFixed(2)}&&P.y>${b.toFixed(2)}&&P.y<${t.toFixed(2)}`,E=`(7.-${q}.y)`,S=`(${q}.x+7.)`,V=`(${q}.y+7.)`,pane=w=>[w,'paint',[[.055,.065,.075]],.3]
   farWalls(g60,['2-sky-0'],[-30,-12,178,193],[[at(east,E,[5.2,-.1,11.75,5.62]),'keep',[]],
    ...[[2.6,4.3,4.3,5.5],[2.57,.3,4.33,2.42]].map(r=>pane(at(east,E,r))),...[2.6,4.35,6.2,7.95,9.75].map(l=>pane(at(south,S,[l,4.32,l+1.66,5.53]))),pane(at(west,V,[7.9,4.3,9.6,5.52])),
    ['abs(n.y)<.5','slate',[1.15]],['n.y>.5','seam',[[.65,.705,.73],.45]],['true','paint',[[.05,.053,.058]]]])
  }
  farWalls(g60,['2-sky-0'],[-30,-12,180,192],[['abs(n.y)<.5&&'+tone(.2,.6),'slate',[1.15]],['n.y>.5','seam',[[.65,.705,.73],.45]]])
  farWalls(g60,['2-sky-0','2-2-0'],[-35,5,118,179],[['abs(n.y)<.5&&P.y>.4','mirror',[2.4,2.4],.5],['n.y>.5&&P.y>2.','seam',[[.94,.95,.95],.6]],['n.y<-.5','mirror',[2.4,2.4],.4]])
 }
}
