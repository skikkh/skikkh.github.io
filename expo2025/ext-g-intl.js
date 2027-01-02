// 国際機関館の棟（60-6、館の番号67）。壁はコモンズ棟と同じ割石柄の板、屋根は折板、裏の扉と目隠しの柵。
// 根拠: 協会の360度実写 23（北面、方位25・90・155度）、26・27・13（東面。割石柄の壁と、壁の前の黒い目隠し）。
// 旗と看板の印刷は文字の担当の範囲なので、元のまま残す。
import {applySkin,skinFrames} from './ext-g-skins.js'
import {slateGLSL} from './ext-common-slate.js'
const label='3-60-0',key='texture2D(tex,U).rgb'
const hue=`max(max(${key}.r,${key}.g),${key}.b)-min(min(${key}.r,${key}.g),${key}.b)`,lum=`dot(${key},vec3(.3,.5,.2))`
const box=([a,b,c,d])=>`q.x>${a.toFixed(1)}&&q.x<${c.toFixed(1)}&&q.y>${b.toFixed(1)}&&q.y<${d.toFixed(1)}`
const wall=[[4,282,42,654],[64,282,112,654],[535,335,592,495],[535,494,592,651],[579,313,593,336]]
// 北面の下の段（掲示が混じる所）は、掲示の四角の外だけを壁にする
const low=[42,282,61,654]
const door=[[562,261,577,283],[576,262,591,283],[1007,664,1022,686]],steel=[.42,.45,.50],black=[.085,.09,.10]
const areas=[[[57.6,282,61.6,654],'paint',[[.36,.355,.36]],.04],[[410,653,594,1024.5],'ribAcross',[[.53,.60,.63],.5],.12],
 ...door.map(b=>[b,'paint',[steel],.12]),
 [box(wall[0])+`&&${key}.b-${key}.r>.3`,'paint',[[.012,.54,.78]],.10],
 ...wall.map(b=>[b,'slate',[.92],.03]),
 [box(low)+`&&${hue}<.07&&${lum}>.2&&${lum}<.62`,'slate',[.92],.03],
 [[60,282,64.6,654],'paint',[[.30,.33,.37]]],[[0,282,3.6,654],'seam',[[.30,.33,.37],3],.12],
 [box([903,576,938,733])+`&&${lum}<.3`,'paint',[black],.08],[[903,576,938,733],'paint',[[.60,.64,.70]],.10],
 [[876,574,904,733],'panelsAcross',[[.398,.402,.405],.9,.17],.10],
 [`${hue}<.08&&${lum}<.16`,'paint',[[.05,.066,.10]],.12]]
const areas2=areas.concat([['true','keep',[]]])
export const skin={scale:.1584,venues:[67],areas:areas2,panes:[],plane:'abs(n.y)>.5?vec2(dot(P.xz,vec2(.958,.287)),dot(P.xz,vec2(-.287,.958))):vec2(dot(P.xz,normalize(vec2(n.z,-n.x)+vec2(1e-5,0.))),P.y)'}
const frames={...skin,panes:door.map(b=>[[b[0]+.6,b[1]+.4,b[2]-.6,b[3]-1.6],2,[],steel,[.46,.49,.53],.05])}
export function intlNear(meshes,light){
 if(!meshes.some(m=>m.userData.label===label))return
 applySkin(meshes,label,skin);skinFrames(meshes,label,frames,light,60)
}
// 看板の間の壁（当日登録と赤十字の区画）は別の部品で、粒の細かい明るい灰色だった。棟の壁と同じ割石柄にそろえる。
export function intlPanels(scene){
 const g=scene.children.find(m=>m.name==='P32　免税センターとパビリオン・イベント当日登録');if(!g)throw Error('当日登録の区画が見つかりません')
 const seen=new Set()
 g.traverse(o=>{for(const t of [o.material].flat()){
  if(!t?.fragmentShader||seen.has(t))continue
  for(const [key,u] of [['vec3 base=tint*col*(1.+pattern*(1.-smoothstep(.056,.155,unit)));','vec2(wallUV.x,P.y)'],['vec3 base=tint*col*(1.+roughWall*(1.-smoothstep(.056,.153,pixel)));','vec2(dot(P.xz,vec2(-.9590849,-.2831188)),P.y)']])
   if(t.fragmentShader.includes(key)){
    t.fragmentShader=t.fragmentShader.replace(key,()=>`vec3 base=slateWall(${u})*.92;`).replace('void main(){',a=>(t.fragmentShader.includes('vec3 slateWall(')?'':slateGLSL)+a);t.needsUpdate=true;seen.add(t)
   }
 }})
 if(seen.size!==2)throw Error('当日登録と赤十字の壁の材質の式が合いません')
}
