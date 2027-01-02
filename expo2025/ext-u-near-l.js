// U12 近くの形に残っていた写真面（続き）。71-0 英国館のテラスの白い手すり壁と梁、69-0 ポーランド館の木の鱗の壁、52-0 ブラジル館の別棟の屋根、52-4 クウェート館の屋根。
// 寸法は近くの形の頂点、色は写真面の中央値（画素÷255）と、区域Fが合わせた今の見え方から決めた。新しい色は決めていない。
import {barOn} from './ext-u-uk-roof.js'
import {top53,wall53} from './ext-u-far-d.js'
import {sheet as solid,skin} from './ext-common-u-skin.js'
import {fold,louver} from './ext-u-far-g.js'
import {skinCode} from './ext-g-skins.js'
import {ukRoof} from './ext-u-uk-roof.js'
import {dash69,unit69} from './ext-u-far-e.js'
// ext-g-skins.js の applySkin は道具の関数（skinLine ほか）も差し込む。同じ名前の別の関数を持つ区域Dの材質（ドイツ館など）では式が壊れるので、式だけを差し込む
export function rawSkin(meshes,label,skin){
 // skinCode の枝は、館が合うと残りの面を全部写真へ戻し、後ろに続く別の担当の枝を止める。面の条件まで枝の入口に入れて、当てた面だけを通す
 const on=skin.where||`(${skin.venues.map(v=>`building==${v}.`).join('||')})&&(${skin.areas.map(x=>`(${x[0]})`).join('||')})`
 const rawKey='if(mapped)base=texture2D(tex,U).rgb;',code=skinCode({...skin,where:on});let n=0
 for(const m of meshes)if(m.userData.label===label)for(const t of [m.material].flat()){
  if(!t?.uniforms?.mapped?.value||t.fragmentShader.includes(code))continue
  const key=t.fragmentShader.includes('vec4 printBase=wipePhoto(')?'if(mapped)base=printBase.rgb;':rawKey
  if(t.fragmentShader.split(key).length!==2)throw Error(label+'の材質の式が合いません')
  // 同じ館に別の担当の張り替えが先にあると、後ろに足した枝は通らない。first の時は枝の先頭へ入れる
  const at=skin.first?t.fragmentShader.indexOf('if(mapped&&('):-1
  t.fragmentShader=at<0?t.fragmentShader.replace(key,()=>code+key):t.fragmentShader.slice(0,at)+code+t.fragmentShader.slice(at)
  t.needsUpdate=true;n++
 }
 if(!n)throw Error(label+'の外壁が見つかりません')
}
const white={kind:skin.paint,color:[.95,.955,.945]}
const dome65={kind:skin.paint,color:[.98,.985,.985]},roofW=[.70,.715,.72],frame52={kind:skin.paint,color:[.94,.94,.94]}
const lid={kind:skin.membrane,color:[.95,.955,.95],a:1.42},smoke={kind:skin.panel,color:[.515,.55,.573],a:1.42,b:7,c:.012}
const rim17={kind:skin.paint,color:[.498,.537,.576]}
const oculi=[[153.1,-184.1,lid],[156,-197.8,lid],[164.6,-181.2,lid],[169.7,-193.8,smoke],[160.6,-219.7,lid]]
// ルクセンブルク館の脇の、斜めに張った白い板
const slant=(c,n,area)=>area>1.5&&c[1]>2.8&&c[1]<4.6&&Math.abs(n[1])>.5&&c[0]>173&&c[0]<176.5&&c[2]<-165.5?{kind:skin.paint,color:[.94,.955,.96]}:null
const door65={kind:skin.door,color:[.33,.33,.33],c:1}
const pale94={kind:skin.paint,color:[.71,.727,.735]},cap120={kind:skin.paint,color:[.514,.537,.537]}
const box12={kind:skin.seam,color:[.788,.788,.773],a:.93},cap12={kind:skin.paint,color:[.745,.745,.729]}
const floor67={kind:skin.panel,color:[.714,.702,.69],a:1.2,b:1.2,c:.008}
const lens17={kind:skin.panel,color:[.349,.396,.427],a:1.42,b:7,c:.012},step17={kind:skin.plaster,color:[.67,.66,.628],a:.04,center:0},deck17={kind:skin.plaster,color:[.386,.424,.435],a:.04,center:0}
const blue13={kind:skin.seam,color:[.239,.29,.349],a:.9},low13={kind:skin.paint,color:[.486,.541,.573]},dome13={kind:skin.paint,color:[.851,.859,.867]},curb13={kind:skin.paint,color:[.25,.265,.28]},cap35={kind:skin.paint,color:[.902,.922,.933]},wood35={kind:skin.wood,color:[.596,.459,.31],a:1.2}
const base18={kind:skin.paint,color:[.518,.51,.494]},rail18={kind:skin.paint,color:[.367,.38,.41]}
// 19-5 コモンズAの鉄骨の枠、庇、ルーバー
const frame19={kind:skin.paint,color:[.337,.357,.369]}
const back13={kind:skin.seam,color:[.263,.318,.369],a:.9}
const awn27={kind:skin.paint,color:[.91,.906,.918]}
const pane53={kind:skin.window,color:[.40,.435,.47],c:3},festWest={kind:skin.wave,color:[.545,.59,.63],a:.28,rects:[[11.85,0,14.61,2.61,{kind:skin.door,color:[.125,.125,.13],c:2}],...[[10.16,14.3],[26.4,30.5]].map(([l,r])=>[l,5.65,r,6.4,{kind:skin.slat,color:[.30,.35,.40],a:.12,b:.7,c:.02}])]},festNorth={kind:skin.wave,color:[.545,.59,.63],a:.28,rects:[...[[-30.65,-28.3],[-25.3,-21.2],[-19.9,-15.8],[-14.5,-12.5],[-8.2,-4.1],[-3.8,.3],[1.6,5.6],[7,11],[12.3,16.3],[18.4,22.4]].map(([l,r])=>[31.45-r,6.1,31.45-l,6.8,{kind:skin.slat,color:[.30,.35,.40],a:.12,b:.7,c:.02}]),[36.11,1.21,40.19,3.01,pane53],[30.72,1.21,34.81,3.01,pane53]]}
const navy9={kind:skin.paint,color:[.118,.137,.184]},lattice9={kind:skin.slat,color:[.40,.41,.43],a:.10,b:.72,c:.02}
const cap36={kind:skin.paint,color:[.631,.647,.678]}
const awn={kind:skin.paint,color:[.945,.96,.955]}
const roof13={kind:skin.membrane,color:roofW,a:2.4,center:0,rects:[[-20.5,-8.3,-18.3,2.9,{kind:skin.panel,color:[.19,.225,.255],a:2.2,b:1.1,c:.04}]]}
const wall13={kind:skin.panel,color:[.235,.30,.354],a:.91,b:4.3,c:.01},edge13={kind:skin.paint,color:[.247,.302,.365]}
const awn13={kind:skin.paint,color:[.565,.616,.651]}
const box13={kind:skin.panel,color:[.918,.933,.918],a:1.7,b:3,c:.008},unit13={kind:skin.slat,color:[.76,.788,.788],a:.2,b:.85,c:.01},step13={kind:skin.panel,color:[.576,.553,.549],a:.3,b:1.8,c:.004}
// まねき食品（35-0、館128）の正面。木の横板、塔の屋根、日よけの梁。提灯の飾り窓と中央の画面は別に描く
const lath35={kind:skin.slat,color:[.95,.87,.765],a:.143,b:.84,c:.03,lie:1},beam35={kind:skin.paint,color:[.875,.776,.655]},step18={kind:skin.paint,color:[.647,.51,.486]},beam18={kind:skin.paint,color:[.271,.231,.263]}
const beamAt=(y,tall,n,hi)=>Math.abs(n[1])>.9?tall<.03&&[2.5,2.7,3.,3.4].some(v=>Math.abs(y-v)<.045):y>2.4&&hi<3.47
// シンガポール館（76-0）の屋上。真上の写真面の割り付け（1m=26画素）。折板の山0.56m、太陽光板は幅0.577m・奥行2.09m、板の間は明るい金物
const pv76={kind:skin.panel,color:[.235,.315,.385],a:.577,b:2.09,c:.012},walk76={kind:skin.paint,color:[.93,.945,.94]},cap76={kind:skin.paint,color:[.955,.97,.97]}
export const rowsL=[
 {g:'76',near:1,nven:32,x:-270,z:-5,a:0,u:[-16,15],v:[-12,12],half:[14,10],
  up:({y,n})=>n[1]<.98?null:y>11.84&&y<11.96?{kind:skin.seam,color:[.87,.89,.878],a:.56,center:0,rects:[[-5.38,-7.38,12.31,-1.15,pv76],[-1.46,-0.08,11.46,5.92,pv76],[-2.62,-1.15,12.92,-0.38,walk76]]}:y>14.9&&y<15.1?{kind:skin.seam,color:[.918,.937,.933],a:.56,center:90}:y>13.3&&y<13.5?{kind:skin.seam,color:[.933,.953,.945],a:.56,center:45}:y>11.6&&y<11.84?cap76:null,
  all:({y,hi,tall,n})=>Math.abs(n[1])<.2&&y>11.9&&(hi>14.9&&hi<15.1&&tall>2.9||hi>13.3&&hi<13.5&&tall>1.3)?{kind:skin.panel,color:[.78,.796,.753],a:.9,b:4,c:.006}:null},
 {g:'35',near:1,nven:128,x:-48.6,z:-151.2,a:5.2,u:[-7.5,7.5],v:[-4,7],half:[6,3],
  up:({y,n,c,tall,hi})=>c[2]>-151.1&&y<3.5?(beamAt(y,tall,n,hi)?beam35:null):y>11.5&&n[1]>.9||y>7.8&&y<8.3&&c[2]>-154&&n[1]>.9?{kind:skin.wave,color:[.83,.88,.894],a:.1}:null,
  all:({y,n,c,area,hi,tall})=>n[2]>.9&&hi>3.9&&c[2]<-150.6&&(hi-tall>2.9||hi>4.2&&hi<4.3&&hi-tall<.05&&c[0]>-43.9&&c[0]<-42.6||hi>8&&hi<8.4&&area<3.2&&(c[0]>-43.9||c[0]<-53.3))&&!(area>9)&&!(area>4&&area<4.7&&hi<7&&hi-tall>4)?lath35:c[2]>-150.6&&hi<3.47&&(y<2.45||beamAt(y,tall,n,hi))?beam35:null},
 // らぽっぽファーム（18-1、館123）の日よけの枠
 {g:'18',near:1,nven:123,x:-33.2,z:-154.8,a:4.5,u:[-8,8],v:[-6,6],half:[7,5],up:({y,n,c,tall})=>y<.14&&y>.05&&c[0]<-38.05&&c[2]>-149.25?step18:c[2]>-159.5&&tall<.03&&(Math.abs(y-3.4)<.045||Math.abs(y-3.2)<.045)?beam18:null,all:({y,n,c,hi,tall})=>c[2]>-159.5&&y>3.15&&hi<3.47&&Math.abs(n[1])<.3?beam18:null},
 {g:'71',near:1,nven:41,x:-156.2,z:111,a:16.5,u:[-7,7.5],v:[-6.5,6.5],half:[7,6.5],up:({y,n})=>y>11.85&&y<12.25&&Math.abs(n[1])>.9?white:null,all:({y,hi,tall})=>hi>10.6&&hi<10.85&&tall<1.4||y>11.85&&hi<12.3&&tall<.45?white:null},
 // 52-0 ブラジル館の別棟。折板の屋根と、南の入口を囲む白い枠（奥の壁は触らない）
 {g:'52',near:1,nven:64,x:112.8,z:70.55,a:17.4,u:[-9.4,9.4],v:[-14.2,14],half:[9.1,13.8],up:({y,n})=>y>7&&y<8&&n[1]>.9?{kind:skin.wave,color:[.612,.675,.71],a:.5}:null,turn:1},
 {g:'52',near:1,nven:64,x:112.8,z:70.55,a:17.4,u:[-10,10],v:[13.6,17.3],half:[9.5,17],s:null,up:({y})=>y>6?frame52:null,e:frame52,w:frame52,n:frame52},
 // 52-4 クウェート館の屋根。区域Gが画像の四角で塗った所の外に残っていた帯とドームの一部を、同じ白でそろえる
 {g:'52',near:1,nven:65,x:92,z:52,a:0,u:[-24,24],v:[-32,32],half:[24,32],up:({y,n,hi})=>n[1]>.4&&y>9&&hi>9.6?dome65:null,all:({y,n,c})=>y>11.9&&n[1]>.03&&c[0]>82&&c[2]<60?dome65:null},
 // 67-0 コモンズDの屋根と鼻隠し、66-0 コモンズEの屋根2枚。白く飛んでいて、暗くする検査では見つからなかった。値は離れて見る形と同じ
 {g:'67',near:1,nven:35,x:-209,z:4.7,a:-2.2,u:[-27,27],v:[-37,37],half:[25,34],
  up:({y,n})=>n[1]<.9||y<7.4?null:{kind:skin.seam,color:roofW,a:.5,center:0,rects:[[-26,-.4,26,.35,{kind:skin.paint,color:[.76,.775,.78]}],[-26,-13.9,26,-13.75,{kind:skin.paint,color:[.52,.54,.55]}]]},
  all:({P,hi,n})=>hi<7.9&&hi>7.45&&Math.min(...P.map(p=>p[1]))>6.4?{kind:skin.paint,color:Math.abs(n[2])>.7?[.25,.29,.355]:[.33,.337,.36]}:null},
 {g:'66',near:1,nven:38,x:-121.35,z:5.35,a:7.77,u:[-13,13],v:[-22,22],half:[9,19],up:({n,y})=>n[1]>.9&&y>7.9?fold:null},
 {g:'66',near:1,nven:38,x:-117.2,z:-24.7,a:7.77,u:[-12,12],v:[-14,14],half:[9,11],up:({n,y,area})=>n[1]>.9&&y>4.7&&y<5&&area>50?fold:null},
 // 67-1 ハンガリー館の赤い箱の屋根
 // ハンガリー館の赤い箱の北の端の低い屋根（y5.8）
 {g:'67',near:1,nven:36,x:-162.5,z:-37,a:0,u:[-2.5,2.5],v:[-9,9],half:[2.2,8.5],up:({y,n})=>n[1]>.9&&y>5.7&&y<5.9?{kind:skin.panel,color:[.71,.73,.753],a:.9,b:9,c:.01}:null},
 // 屋上の小さな箱の蓋（y15.9）。灰青の金属。色は元の写真面の中央値
 {g:'67',near:1,nven:37,x:-136.7,z:6.9,a:3,u:[-3.5,3.5],v:[-3,3],half:[2.6,1.8],up:({y,n})=>n[1]>.9&&Math.abs(y-15.9)<.08?{kind:skin.panel,color:[.302,.357,.404],a:1.05,b:3,c:.008}:null},
 {g:'67',near:1,nven:36,x:-165,z:-9.5,a:0,u:[-14,14],v:[-40,40],half:[6,35],up:({y,n,area})=>n[1]>.9&&y>6.2&&area>60?{kind:skin.panel,color:[.56,.396,.428],a:2.4,b:9,c:.012}:null},
 // 40-0 イタリア館の1段目の屋根の、傾いた縁
 {g:'40',near:1,nven:31,x:-247,z:-58.5,a:0,u:[-42,42],v:[-23,23],half:[41,22],up:({n,y,hi})=>n[1]>.4&&n[1]<.985&&y>8.85&&hi<9.6?{kind:skin.paint,color:[.337,.341,.365],lift:.08}:n[1]>.95&&y>9.4&&hi<9.6?{kind:skin.paint,color:[.337,.341,.357],lift:.05}:null},
 // 40-0 屋上庭園へ上がる階段2つの、丸みのある覆い。北の低い壁（近い形）
 {lit:1,g:'40',near:1,nven:31,x:-239,z:-54,a:0,u:[-9,9],v:[-16,18],half:[9,17],up:({n,y,hi,area})=>n[1]>.8&&y>9.6&&hi<12.6&&area<2?{kind:skin.seam,color:[.251,.271,.314],a:1,lift:.03}:null},
 {lit:1,g:'40',near:1,nven:31,x:-224,z:-38.4,a:0,u:[-12,12],v:[-1.5,1.5],half:[12,1],s:({hi,tall,area})=>hi>10.5&&hi<10.7&&hi-tall>9.1&&area>5?{kind:skin.panel,color:[.31,.294,.282],a:2.4,b:3,c:.01,lift:.08}:null},
 // 11-0 ルクセンブルク館の箱の屋根。離れた形と同じ額縁と板、北の平屋根2つは折板
 {g:'11',near:1,nven:2,x:190,z:-190,a:30.7,u:[-7,19.6],v:[-24,27.4],half:[20,27],up:louver},
 {g:'11',near:1,nven:2,x:176.5,z:-169.5,a:0,u:[-8,8],v:[-7,7],half:[8,7],all:({c,n,area})=>slant(c,n,area),up:({n,y,c,area})=>n[1]<.9?slant(c,n,area):y<5.05||y>5.6?null:y<5.2?{kind:skin.paint,color:[.66,.667,.675]}:{kind:skin.seam,color:[.678,.718,.725],a:.45}},
 // 1-5 関西パビリオンの裏の倉庫の平らな屋根（y7.67）。縁の幅0.35mだけ写真が残っていた。色は写真面の値
 {lit:1,g:'1',near:1,nven:94,x:303.15,z:-252.46,a:16.65,u:[-17,17],v:[-4.5,4.5],half:[16.5,3.9],up:({n,y,area})=>n[1]>.9&&Math.abs(y-7.67)<.03&&area>50?{kind:skin.paint,color:[.70,.72,.72],center:0,rects:[[-16.1,-3.56,16.1,3.56,{kind:skin.membrane,color:[.715,.75,.757],a:2.2}]]}:null},
 // 66 コモンズEの北の低い棟の、屋根の鼻隠しと、その北の設備置き場の塀（近い形と離れた形）。色は写真面の中央値
 ...[{near:1,nven:38},{far:1,ven:38}].map(k=>({lit:1,g:'66',...k,x:-117.2,z:-24.7,a:7.77,u:[-14,14],v:[-24,14],half:[8.5,11],all:({hi,tall,v})=>hi>4.7&&hi<4.8&&hi-tall>4.3?{kind:skin.paint,color:[.227,.286,.365],lift:.03}:v<-10.5&&hi>1.8&&hi<1.95?{kind:skin.panel,color:[.227,.286,.365],a:1.8,b:3,c:.012,lift:.03}:null,up:({n,y,v})=>n[1]>.9&&v<-10.5&&y>1.8&&y<1.95?{kind:skin.paint,color:[.227,.286,.365],lift:.03}:null})),
 // 38-0 バルト館からチリ館までの長い棟の折板の屋根（棟の白い押さえは写真の位置）と、縁の濃い灰色
 {g:'38',near:1,nven:24,x:-206.4,z:-87.4,a:16.5,u:[-38,38],v:[-17.5,16],half:[36.3,16],
  up:({y,n})=>n[1]>.9&&y>7.3?{kind:skin.seam,color:roofW,a:.5,center:0,rects:[[-36.4,-.76,36.4,-.01,{kind:skin.paint,color:[.76,.775,.78]}]]}:n[1]>.9&&y>6.7&&y<6.9?{kind:skin.paint,color:[.65,.636,.624]}:null,
  all:({n,y,hi})=>Math.abs(n[1])<.3&&y>7&&hi<7.55?{kind:skin.paint,color:[.327,.349,.375]}:null},
 // 1-0 関西パビリオンのまわり。離れた形（ext-u-far-g.js）と同じ色と継ぎ目を近くの形にも: XD HALL の屋根、隣の三角の屋根、設備置き場の床と箱、南へ下る白い庇
 {g:'1',near:1,nven:94,x:334,z:-258.8,a:17,u:[-13,13],v:[-19,19],half:[11,17.5],all:({n,hi,tall})=>Math.abs(n[1])<.3&&hi-tall>9.6?pale94:null,up:({n,y,area})=>n[1]>.8&&y>9.6&&y<11.3&&area>3?{kind:skin.seam,color:[.93,.95,.955],a:.5,center:90}:n[1]>.8&&y>9.6?pale94:null},
 {g:'1',near:1,nven:94,x:293,z:-243,a:17,u:[-22,22],v:[-16,16],half:[15,10],all:({n,hi,tall})=>Math.abs(n[1])<.3&&hi-tall>9.6?pale94:null,up:({n,y,area})=>n[1]>.6&&y>9.6&&y<10.5&&area>3?{kind:skin.seam,color:[.467,.514,.545],a:.5,center:0}:n[1]>.6&&y>9.6?pale94:null},
 {g:'1',near:1,nven:94,x:311,z:-235,a:17,u:[-20,18],v:[-14,14],half:[13,9],up:({n,y,hi})=>n[1]<.9||hi>8.3||y<5.7?null:y<5.9?{kind:skin.panel,color:[.56,.608,.627],a:1.8,b:1.8,c:.01}:y>8?{kind:skin.panel,color:[.86,.88,.88],a:1.5,b:1.5,c:.01}:null,all:({hi,tall})=>hi>8&&hi<8.1&&tall<.5?{kind:skin.paint,color:[.502,.553,.557]}:null},
 {g:'1',near:1,nven:94,x:301.5,z:-197.5,a:17,u:[-15,15],v:[-14,14],half:[14,13],up:({n,hi})=>n[1]>.9&&hi>3&&hi<4.75?{kind:skin.panel,color:[.93,.95,.955],a:2.4,b:9,c:.008}:null},
 // 69-0 ポーランド館の屋上。離れた形（ext-u-far-e.js）と同じ照明の列と室外機を、近くの形の床（y9.2）にも置く。y10.4 は小さな塔屋の天端と側面
 // 88-9 水辺の東の棟の窓、戸、縦格子の囲い（近い形）。割り付けは写真面を正面の図に戻して読んだ。壁はFの石積み調、西の壁画は触らない
 {lit:1,g:'88',near:1,nven:0,x:-99.88,z:162.4,a:4.6,u:[-6,6],v:[-7,7],half:[4.75,4.75],up:({n,y,hi,area})=>n[1]>.9&&(hi<4.3&&y>4.2||hi<1.2&&y>1.1)?navy9:n[1]>.9&&hi<1.72&&y>1.6?lattice9:null,
  all:({n,hi,tall,span,d})=>{
   if(Math.abs(n[1])>.3)return null
   if(hi<1.72&&tall>1.6)return lattice9
   const glass=(l,b,r,t,c)=>[l,b,r,t,{kind:skin.window,color:navy9.color,c}]
   if(hi>5.45&&hi<5.55&&tall>1.2){
    if(span<.4)return navy9
    if(n[2]>.9)return {...navy9,rects:[[.4,2.17,1],[2.22,3.9,1],[3.97,5.63,1],[5.67,7.38,2],[7.42,9.1,1]].map(([l,r,c])=>glass(l,4.32,r,5.46,c))}
    return {...navy9,rects:[n[0]>.9?glass(2.2,4.31,3.78,5.46,2):glass(7.55,4.31,9.15,5.46,2)]}
   }
   if(hi>2.05&&hi<2.1&&tall>.85&&tall<.95)return span<.4||n[2]<.9?navy9:{...navy9,rects:[glass(3.96,1.22,5.57,2.02,2)]}
   if(n[0]<-.9&&hi>2.35&&hi<2.45&&tall>2.1&&tall<2.2&&span>1.5)return {kind:skin.door,color:[.15,.155,.175],a:1.75,b:2.15,c:2}
   return null}},
 // 88-7 アンゴラ館の並びの棟の、東の長い庇の上（近い形）
 {lit:1,g:'88',near:1,nven:0,x:-103.8,z:114.5,a:0,u:[-3,3],v:[-9,9],half:[2,8],up:({n,y,hi})=>n[1]>.9&&y>3.2&&hi<3.35?{kind:skin.panel,color:[.231,.243,.275],a:1.2,b:3,c:.008}:null},
 // 19-4 休憩所4のトイレの平らな屋根（近い形）。離れた形（ext-u-far-c.js）と同じ塗りの粒。色は近い形の写真面の中央値。中庭の床も。高さは後から下げられるので、原本の高さと下げた後の両方を受ける
 {lit:1,g:'19',near:1,nven:0,x:88.5,z:-124,a:0,u:[-8,8],v:[-14,14],half:[14,14],up:({n,y,c})=>n[1]>.98&&(y>2.62&&y<2.8||y>5.1&&y<5.25)?{kind:skin.plaster,color:[.616,.663,.675],a:.012,center:0}:n[1]>.9&&y<2.62&&c[0]>88&&c[0]<93&&c[2]>-131.6&&c[2]<-124.8?{kind:skin.plaster,color:[.675,.659,.647],a:.02,center:0}:null,all:({hi,tall})=>hi-tall>2.5&&hi<3.75?{kind:skin.plaster,color:[.35,.316,.292],a:.02}:null},
 // 47-0 フェスティバル・ステーションの北西の壁（近い形）。別の館の太陽光板の写真が貼られていた。色と波板の間隔は、区域Hが実写から決めた南東の壁（long47）と同じ。高窓と格子窓の位置は写真面の割り付け
 {lit:1,g:'47',near:1,nven:53,x:205,z:23,a:-32.67,u:[-32,27],v:[-7.4,17.6],half:[31.45,16],up:({n,y,hi})=>n[1]>.9&&y>6.95&&hi<7.05?{kind:skin.paint,color:[.22,.26,.302]}:null,
  all:({n,hi,span})=>Math.abs(n[1])<.2&&hi<7.12&&span>3.9?festNorth:null,
  w:({n,u,span})=>u<-31.3&&span>2.6?festWest:null},
 // 離れた形の同じ2面。黒い地ににじんだ写真が残っていた
 {lit:1,g:'47',far:1,ven:53,x:205,z:23,a:-32.67,u:[-33,27],v:[-8,17.6],half:[31.45,16],n:({hi})=>hi<7.13?festNorth:null,w:({u})=>u<-31.3?festWest:null},
 // 52-0 ブラジル館の本体の西の壁（近い形）。クウェート館との間の、横に張った木の板と上の淡い見切り。色は写真面の中央値
 {lit:1,g:'52',near:1,nven:64,x:113.4,z:38,a:17.4,u:[-3,3],v:[-15,15],half:[3,14.5],w:({area,hi,tall})=>area<5?null:tall<1?{kind:skin.paint,color:[.784,.676,.571]}:{kind:skin.panel,color:[.682,.569,.439],a:3.6,b:.19,c:.008}},
 // 52-4 クウェート館の東の階段の側壁。塗り壁、戸3枚、斜めの硝子の手すり。寸法は頂点、色は写真面の中央値
 {lit:1,g:'52',near:1,nven:65,x:105,z:53,a:17.4,u:[-.4,.5],v:[-18,11],half:[.3,11],e:({u,tall,hi,area})=>area<.5?null:u<0?{kind:skin.glass,color:[.74,.83,.92],a:.56,b:1.05,c:.03}:{kind:skin.plaster,color:[.561,.545,.525],a:.02,lift:.05,rects:[[19.77,.3,21.51,2.73,door65],[13.77,.3,15.52,2.73,door65],[11.35,.3,13.09,2.73,door65]]}},
 // クウェート館の中庭の円い筒（半径2.4m、y6.4〜11.2）と、足元の円い床
 {lit:1,g:'52',near:1,nven:65,x:84.8,z:67,a:0,u:[-6,6],v:[-6,6],half:[3,3],all:({c,n,hi,y,tall})=>Math.hypot(c[0]-84.8,c[2]-67)<2.8&&y>6.3&&hi<11.3&&tall>4.7&&Math.abs(n[1])<.2?{kind:skin.plaster,color:[.93,.93,.91],a:.02}:null,up:({c,n,y})=>n[1]>.9&&y>6.3&&y<6.45?{kind:skin.plaster,color:[.592,.576,.557],a:.03,center:0}:null},
 // ブラジル館の2棟の間の低い渡り屋根、クウェート館の軒の東の見切り、オーストリア館の横の赤い小屋の塔の天端（どれも近い形、色は写真面の中央値）
 {lit:1,g:'52',near:1,nven:64,x:118,z:56,a:17.4,u:[-14,14],v:[-8,8],half:[14,8],up:({n,y,hi})=>n[1]>.9&&y>5.1&&hi<5.4?{kind:skin.panel,color:[.655,.639,.625],a:.9,b:3.6,c:.012}:null},
 {lit:1,g:'52',near:1,nven:65,x:97,z:34,a:17.4,u:[-20,20],v:[-46,46],half:[14,45],e:({y,hi,tall})=>y>9.2&&hi<9.8&&tall<.6?{kind:skin.paint,color:[.804,.812,.816]}:null},
 {lit:1,g:'52',near:1,nven:63,x:163,z:112,a:0,u:[-20,20],v:[-20,20],half:[20,20],up:({n,y,hi})=>n[1]>.9&&y>12.6&&hi<12.7?{kind:skin.paint,color:[.518,.38,.40]}:null},
 // リングサイドの長い店2棟（館120と番号の無い棟）の、屋根のまわりの立ち上がりと笠木（近い形）。色は写真面の中央値
 {lit:1,g:'1',near:1,nven:120,x:200,z:-300,a:17,u:[-90,90],v:[-60,60],half:[80,40],all:({n,hi,tall})=>Math.abs(n[1])<.2&&hi>4.3&&hi<4.8&&hi-tall>3.9?cap120:null,up:({n,y})=>n[1]>.9&&y>4.7&&y<4.8?{kind:skin.paint,color:[.478,.49,.498]}:null},
 {lit:1,g:'1',near:1,nven:0,x:264,z:-259,a:17,u:[-40,40],v:[-40,29],half:[30,20],all:({n,hi,tall})=>Math.abs(n[1])<.2&&hi>4.3&&hi<4.42&&hi-tall>3.95?cap120:null,up:({n,y})=>n[1]>.9&&y>4.3&&y<4.42?{kind:skin.paint,color:[.475,.51,.529]}:null},
 // 1-0 ドイツ館の前の円い木の案内所（近い形）。合板の壁、窓、戸、腰板、赤と黄の柱、軒。角度と高さは頂点、色は写真面の中央値
 {lit:1,g:'1',near:1,nven:3,x:190.41,z:-215.36,a:0,u:[-4.6,4.6],v:[-4.6,4.6],half:[4,4],
  all:({c,hi,tall,thin})=>{
   const a=(Math.atan2(c[2]+215.36,c[0]-190.41)*180/Math.PI+360)%360,lo=hi-tall,near=t=>Math.abs(a-t)<3.5
   if(lo>3.65&&hi>3.8)return {kind:skin.paint,color:[.243,.243,.243]}
   if(hi>3.8)return null
   if(thin<.2&&near(347.5)&&tall>.8)return {kind:skin.paint,color:[.933,.09,.204]}
   if(thin<.2&&near(290.5)&&tall>.8)return {kind:skin.paint,color:[.929,.812,.102]}
   if(thin<.2&&Math.abs(a-40)<2.5&&tall>2)return {kind:skin.paint,color:[.231,.231,.231]}
   if(lo<.1&&hi>2.2&&hi<2.4&&thin>.2)return {kind:skin.door,color:[.845,.835,.752],a:1.05,b:2.3,c:1}
   if(lo>1.1&&hi<3.3&&thin>.2&&tall>1.5)return {kind:skin.glass,color:[.10,.10,.105],a:4,b:4,c:.02}
   if(lo<.1&&hi<1.2&&thin>.2)return {kind:skin.wood,color:[.655,.592,.486],a:1.2}
   return thin<.2?{kind:skin.wood,color:[.70,.61,.51],a:0,grain:1}:{kind:skin.wood,color:[.667,.592,.51],a:1.25}
  },up:({y})=>y<3.8?{kind:skin.wood,color:[.70,.61,.51],a:0,grain:1}:null},
 // 17-0 ドイツ館の、丸い棟を囲む木の庇、庭の丸い天窓、外の階段、曲がった低い台（近い形）。担当が終わった区域なのでUで直す。色は写真面の中央値
 {lit:1,g:'17',near:1,nven:3,x:171,z:-215,a:0,u:[-26,24],v:[-28,24],half:[25,26],up:({n,y,c,hi,area})=>{
   if(Math.hypot(c[0]-167.1,c[2]+230.1)<3.2&&y>4.1&&hi<5.05)return n[1]>0?lens17:rim17
   if(n[1]>.9&&c[0]>169&&c[0]<179&&c[2]<-216.5&&c[2]>-227&&hi<3.55)return step17
   return n[1]>.6&&hi<1.5&&c[0]>176&&c[2]>-226&&c[2]<-195?deck17:null},
  all:({n,c,hi,tall,area})=>Math.hypot(c[0]-167.1,c[2]+230.1)<3.4&&hi-tall>3.9&&hi<5.05?rim17:c[0]>169&&c[0]<179&&c[2]<-216.5&&c[2]>-227&&tall<.25&&hi<3.7?step17:c[0]>181&&c[2]>-224&&hi<1.7&&tall<1.75&&area>.04?rim17:null},
 // 13-0 マレーシア館の屋上の、斜めの青い壁の両面と低い天端。13-1 アイルランド館の屋根の丸い天窓（近い形）。色は写真面の中央値
 {lit:1,g:'13',near:1,nven:44,x:240,z:-138.2,a:0,u:[-5,5],v:[-5,5],half:[5,5],all:({n,hi,area})=>Math.abs(n[0])>.6&&Math.abs(n[2])>.7&&hi>14.8&&area>5?blue13:null},
 // 13-0 屋上の設備置き場の西の仕切り壁と、空調の箱（近い形）。19-5 コモンズAの東と北の庇。色は写真面の中央値
 {lit:1,g:'13',near:1,nven:44,x:219.4,z:-137.5,a:5.1,u:[-.8,.8],v:[-1.5,1.6],half:[.4,1.3],all:({hi,tall})=>hi>14.8&&hi-tall>10.5?{kind:skin.seam,color:[.212,.259,.322],a:.9}:null,up:({y})=>y>14.8?{kind:skin.paint,color:[.235,.286,.345]}:null},
 {lit:1,g:'13',near:1,nven:44,x:233.1,z:-141.1,a:5.1,u:[-1.95,1.95],v:[-1,1],half:[1.75,.75],all:({hi,tall})=>hi<11.8&&hi-tall>10.5?{kind:skin.panel,color:[.541,.592,.627],a:1.75,b:1.08,c:.012}:null,up:({y})=>y>11.6&&y<11.8?{kind:skin.panel,color:[.537,.584,.624],a:1.75,b:1.5,c:.012,center:0}:null},
 {lit:1,g:'19',near:1,nven:45,x:139.5,z:-125,a:5,u:[-41,41],v:[-30,30],half:[40,27],all:({hi,tall,span})=>hi<3.35&&hi-tall>2.95||tall<.36||span<.36?frame19:null,up:({y,hi})=>y>.3&&hi<7.1?frame19:null},
 {lit:1,g:'13',near:1,nven:44,x:231,z:-142.5,a:5.1,u:[-13,14],v:[-1.6,1.6],half:[13,1.6],all:({n,hi,tall,area})=>Math.abs(n[2])>.9&&hi>14.8&&hi-tall>10.5&&area>2?back13:null},
 {lit:1,g:'13',near:1,nven:44,x:200,z:-120,a:0,u:[-8,8],v:[-6,6],half:[8,6],up:({n,y,hi})=>n[1]>.9&&y>13.35&&hi<13.5?low13:null},
 {lit:1,g:'13',near:1,nven:43,x:252.4,z:-125.1,a:0,u:[-1.6,1.6],v:[-1.6,1.6],half:[1.6,1.6],up:({y})=>y>11.4?dome13:null,all:({hi,tall})=>hi-tall>11.25?(hi<11.95?curb13:dome13):null},
 // 35-0 の木の壁の棟の、屋根の立ち上がり、庇の梁の天端（近い形）。会場番号128と129
 {lit:1,g:'35',near:1,nven:128,x:-49,z:-158,a:5.2,u:[-12,12],v:[-14,14],half:[10,12],up:({n,y,hi,area})=>n[1]<.9?null:area<1.5&&(y>8.1&&hi<8.25||y>12)?cap35:y>3.3&&hi<3.45||y>2.6&&hi<2.75?beam35:null,all:({hi,tall,area})=>hi<8.25&&hi-tall>7.8?wood35:hi<3.45&&hi-tall>2.95?beam35:null},
 // 18番の区画の、番号の無い平屋の仮設棟の、スロープ、踏み段、手すり、庇の縁、軒の縁（近い形）。色は写真面の中央値（ベージュの鋼板と灰色の手すり）
 {lit:1,g:'18',near:1,nven:0,x:18,z:-208,a:0,u:[-10,10],v:[-10,10],half:[10,10],up:({y,hi,area})=>hi<1.05||y>4&&area<1&&hi<4.42?base18:y>1&&hi<2&&area<.2?rail18:null,
  all:({hi,tall,area})=>hi<1.1?(area>.6?base18:rail18):hi-tall>3.8&&hi<4.42||tall>4&&area<.12?base18:hi>3&&hi<3.3&&tall<.4?rail18:hi<2&&area<.2?rail18:hi-tall<.45&&area<2.2&&hi<1.7?base18:null},
 // 38-0 の長い棟の南の、店の看板の箱の天端（近い形）。色は写真面の中央値
 {lit:1,g:'38',near:1,nven:24,x:-205,z:-102,a:16.3,u:[-40,40],v:[-12,12],half:[40,10],up:({n,y,hi,area})=>n[1]>.95&&area<9&&(y>6.4&&hi<6.9||y>7.5&&hi<7.7||y>3.5&&hi<3.6)?{kind:skin.paint,color:y>7?[.784,.796,.82]:[.452,.473,.48]}:null},
 // 12-0〜2 東エントランス側の木の箱3つの屋根と、立ち上がりの内側、笠木（近い形）。色は元の写真面の中央値
 {lit:1,g:'12',near:1,nven:0,x:284.5,z:-69,a:0,u:[-9,9],v:[-9,9],half:[9,9],up:({y})=>y>2.2?(y<2.38?box12:cap12):null,all:({hi,tall})=>hi<2.6&&hi-tall>2.2?cap12:null},
 // 67-2 オマーン館の北端の、赤い布の先の床（近い形）。色は元の写真面の中央値
 {lit:1,g:'67',near:1,nven:36,x:-165,z:-32.5,a:0,u:[-14,14],v:[-14,14],half:[5,4],up:({y,n})=>n[1]>.9&&y<.4?floor67:null},
 // 27-2 太陽のつぼみの隣の白い棟の、戸の上の小さな庇（近い形）
 {lit:1,g:'27',near:1,nven:0,x:-834,z:-420,a:0,u:[-11,11],v:[-12,12],half:[11,12],up:({n,y,hi,area})=>y>2.2&&hi<2.5&&area<.8?awn27:null,all:({hi,tall})=>hi<2.5&&hi-tall>2.2?awn27:null},
 // 44-2 と 44-8 西ゲートの店2棟の、屋上の立ち上がりの内側と笠木（近い形）。番号の無い棟で検査から漏れていた。色は写真面の中央値
 {lit:1,g:'44',near:1,nven:0,x:-695,z:-256.5,a:33.6,u:[-33,33],v:[-14,14],half:[30,10],up:({n,y,hi})=>n[1]>.9&&y>5.65&&hi<5.76?{kind:skin.paint,color:[.49,.529,.561]}:null,all:({n,hi,tall})=>Math.abs(n[1])<.3&&hi>5.6&&hi<5.76&&hi-tall>4.85?{kind:skin.panel,color:[.357,.40,.435],a:1.8,b:3,c:.008}:null},
 {lit:1,g:'44',near:1,nven:132,x:-630.5,z:-213.5,a:33.9,u:[-52,52],v:[-14,14],half:[48,10],up:({n,y,hi})=>n[1]>.9&&y>5.28&&hi<5.35?{kind:skin.paint,color:[.471,.506,.533]}:null,all:({n,hi,tall})=>Math.abs(n[1])<.3&&hi>5.28&&hi<5.35&&hi-tall>4.48?{kind:skin.panel,color:[.357,.404,.447],a:1.8,b:3,c:.008}:null},
 // 69-0 ポーランド館の東の切れ込みの奥の、縦長の6枚硝子の窓と両開きの戸（近い形と離れた形の両方）。寸法と色は写真面を正面の図に戻して読んだ
 {g:'69',ven:39,nven:39,x:-128.8,z:70.88,a:-33.4,u:[-1.5,1.5],v:[-.16,.16],half:[1.34,.1],s:({n})=>Math.abs(n[1])<.2?{kind:skin.wave,color:[.375,.368,.368],a:.25,rects:[...[[4.18,6.88],[6.88,7.88],[7.88,8.68]].map(([b,t])=>[.17,b,1.99,t,{kind:skin.window,color:[.373,.392,.404],c:2}]),[.10,8.68,2.06,8.88,{kind:skin.paint,color:[.192,.247,.286]}],[.43,.08,2.14,2.12,{kind:skin.door,color:[.165,.165,.165],c:2}]]}:null},
 {g:'69',near:1,nven:39,x:-145.8,z:74.5,a:0,u:[-21,21],v:[-16,16],half:[21,16],
  up:({y,n,u,v})=>n[1]>.9&&Math.abs(y-10.4)<.06&&u>-5.5&&u<-.8&&v>6?{kind:skin.membrane,color:[.33,.40,.40],a:1.2}:null,
  all:({y,hi,n,c})=>Math.abs(n[1])<.2&&y>9.1&&hi<10.5&&c[0]>-151&&c[0]<-147.4&&c[2]>80.8?{kind:skin.paint,color:[.44,.51,.51]}:null,
  slabs:[...dash69.map(s=>[...s,9.2,9.33,[.80,.80,.74]]),...unit69.map(([a,b,l,w,d])=>[a,b,l,Math.max(w,.2),d,9.2,l>.5?9.65:9.95,[.78,.79,.79]])]},
 // 88-0 の低い棟（館の番号0）の屋上。水色がかった灰色の床と、白い箱の天端
 {g:'88',near:1,nven:0,x:-95,z:114,a:0,u:[-10,10],v:[-7,8],half:[9,6.5],
  up:({y,n})=>n[1]<.9?null:Math.abs(y-3.9)<.06?{kind:skin.membrane,color:[.529,.596,.624],a:1.6}:y>4.2&&y<7?{kind:skin.panel,color:[.745,.75,.755],a:1.3,b:1.9,c:.008}:null,
  // 2階の波板と白い箱の側面は離れた形（ext-u-far-h.js）と同じ。1階の曲がった壁は、近くの丘と同じ吹き付け
  all:({y,hi,tall,n,c})=>Math.abs(n[1])>.2?null:y>3.85?(hi<6.4&&tall>2.2?{kind:skin.panel,color:[.83,.85,.855],a:1.2,b:1.2,c:.01}:{kind:skin.wave,color:[.56,.565,.58],a:.3}):n[2]>.3||c[0]>-85.8?{kind:skin.plaster,color:[.57,.565,.55],a:.04}:null},
 // 88-9 壁画のある棟の屋根、軒の側面、軒裏。離れた形（ext-u-far-g.js、ext-u-far-h.js）と同じ。壁画の面は触らない
 {g:'88',near:1,nven:0,x:-99.9,z:162.45,a:4.5,u:[-7.5,6.5],v:[-6.8,6.8],half:[6.2,6.6],
  up:({n,y,u,v})=>u<-4.7&&y>2.55&&y<3.1?{kind:skin.paint,color:[.27,.30,.345]}:n[1]<-.5?y>5.4?{kind:skin.paint,color:[.125,.149,.188]}:null:u<-4.4&&y>.2&&y<.36?{kind:skin.concrete,color:[.624,.635,.673],a:1.8,b:.9,center:0}:n[1]>.9&&y>6.4?{kind:skin.seam,color:[.682,.737,.76],a:.55,center:90,rects:[2.75,-.95].map(b=>[-6,b-.04,6,b+.04,{kind:skin.paint,color:[.76,.80,.82]}])}:null,
  all:({y,n,tall,hi,u,c})=>u<-4.7&&y>2.55&&hi<3.1?{kind:skin.paint,color:[.27,.30,.345]}:u<-4.4&&hi<.36?{kind:skin.concrete,color:[.624,.635,.673],a:1.8,b:.9}:c[2]>167.9&&hi<1.8?{kind:skin.slat,color:[.47,.49,.53],a:.12,b:.85,c:.01}:y>5.5&&tall<1.3?{kind:skin.paint,color:[.517,.548,.582]}:null},
 // 17-0 ドイツ館の丸い屋根の縁（y8.9〜9.2、9.2〜9.5、10.1〜10.4）と軒裏。写真面は一色なので同じ値の塗った金物
 {g:'17',near:1,nven:3,x:160,z:-190,a:0,u:[-18,18],v:[-20,20],half:[13,17],up:({n,y})=>n[1]<-.9&&y>8.87?rim17:null,all:({hi,tall})=>tall<.36&&[9.2,9.5,10.4].some(h=>Math.abs(hi-h)<.07)?rim17:null},
 // 19-5 コモンズAの屋根（3,710㎡）。離れた形（ext-u-far-c.js）と同じ折板と棟の押さえ
 {g:'19',near:1,nven:45,x:139.5,z:-125,a:5,u:[-41,41],v:[-28,28],half:[40,27],up:({n,y,area})=>n[1]>.9&&y>7.2&&y<7.8&&area>50?{kind:skin.seam,color:roofW,a:.45,center:0,rects:[[-41,-.7,41,-.15,{kind:skin.paint,color:[.76,.775,.78]}]]}:null},
 // 38-0 の西の端の、低い塀のような囲い（y3.6〜6.5）。青みの灰色の板
 {g:'38',near:1,nven:24,x:-219.5,z:-106.2,a:16.5,u:[-6,6],v:[-3,3],half:[5.6,2],
  up:({y,n})=>n[1]>.9&&Math.abs(y-6.5)<.08?{kind:skin.paint,color:[.51,.541,.592]}:null,
  all:({y,hi,n})=>Math.abs(n[1])<.3&&y>3.5&&hi<6.6?{kind:skin.panel,color:[.475,.504,.56],a:1.2,b:3,c:.008}:null},
 // 17-0 ドイツ館の屋根の5つの天窓の覆い（直径5.7m）。4つは白、1つは灰色。中心は頂点から測った
 {g:'17',ven:3,x:161,z:-201,a:0,u:[-14,14],v:[-24,24],half:[14,24],up:({n,c,y})=>y>8.3&&n[1]>.8&&n[1]<.99995?oculi.find(o=>Math.hypot(c[0]-o[0],c[2]-o[1])<3.1)?.[2]??null:null},
 // 13-0 マレーシア館の塔屋の白い屋根（太陽光板の列）、設備置き場の壁と箱、吹き抜けの階段の段。板床と庭は区域E。割り付けは離れた形（ext-u-far-c.js）と同じ
 // 庇（y13.0〜13.2）は板の下と縁も
 {g:'13',near:1,nven:44,x:210.7,z:-136.4,a:5,u:[-8,8],v:[-1.2,1.2],half:[8,1.2],all:({y,hi})=>y>12.95&&hi<13.25?awn13:null},
 {g:'13',near:1,nven:44,x:219,z:-128.5,a:5,u:[-27,27],v:[-19,19],half:[27,17],
  up:({y,hi,n,c,area})=>n[1]<.98||area<.15?null:y>14.86&&hi<14.92?area>3?roof13:edge13:y>13.55&&hi<13.65?box13:y>5.5&&hi<9.3&&c[0]>213&&c[2]>-124?step13:y>13.1&&hi<13.25&&area>5||y>11.6&&hi<11.8?awn13:null,
  s:({y,tall,area,n})=>Math.abs(n[1])>.2?null:tall>4&&y>10.5&&area>3?wall13:y>10.5&&tall<3.1&&tall>2.9?box13:y>10.5&&tall<2.5&&tall>2.3?unit13:null,
  n:({y,tall,area,n,c})=>Math.abs(n[1])>.2?null:tall>4&&y>10.5&&area>3&&c[2]>-138?wall13:y>10.5&&tall<3.1&&tall>2.9?box13:y>10.5&&tall<2.5&&tall>2.3?unit13:null,
  e:({y,tall,n})=>Math.abs(n[1])>.2?null:y>10.5&&tall<3.1&&tall>2.9?box13:y>10.5&&tall<2.5&&tall>2.3?unit13:null,
  w:({y,tall,n})=>Math.abs(n[1])>.2?null:y>10.5&&tall<3.1&&tall>2.9?box13:y>10.5&&tall<2.5&&tall>2.3?unit13:null},
 // 53-0 いのちの未来の屋上の床と円い塔。値と割りは離れた形と同じ（ext-u-far-d.js）。傾いた縁より下の水の膜は触らない
 {g:'53',near:1,nven:77,x:23.5,z:54.5,a:-18,u:[-23,28],v:[-22,22],half:[23,19],up:i=>i.n[1]>.95&&i.y>11.85?top53(i):null,all:i=>i.hi-i.tall>11.7&&i.hi>12.5?wall53(i):null},
 // 40-0 イタリア館の東の棟の、外へ傾いた黒い軒と縁
 {g:'40',near:1,nven:31,x:-217,z:-51,a:16.5,u:[-20,20],v:[-20,20],half:[19,19],up:({n,y,hi,area})=>y>13&&hi<14.5&&(n[1]<.97||y>14.3)&&hi>14.2?{kind:skin.paint,color:[.337,.341,.357]}:null,all:({y,hi})=>y>13&&hi<14.5&&hi>14.2?{kind:skin.paint,color:[.337,.341,.357]}:null},
 // 31-1 の西の戸口の上の、小さな丸い庇
 {g:'31',near:1,nven:14,x:-117.8,z:-214.2,a:0,u:[-2,2],v:[-3,3],half:[2,3],up:({y,hi})=>y>2.6&&hi<3.3?awn:null,all:({y,hi})=>y>2.6&&hi<3.3?awn:null},
 // 36-2 セルビア館の屋上の、階段状の立ち上がりの笠木と内側の壁（赤い吹き抜けの壁は除く）
 {g:'36',near:1,nven:18,x:-219.5,z:-160.5,a:0,u:[-14,14],v:[-19,12],half:[14,19],
  up:({n,y,hi,c})=>n[1]<.9||hi>11.4?null:y>10.75||hi>11.2&&y>10.5?cap36:y>10.5&&c[2]<-178.3?{kind:skin.paint,color:[.93,.96,.96]}:null,
  all:({n,y,hi,c})=>Math.abs(n[1])>.3?null:y>10.55&&hi<11.4?cap36:y>8.4&&hi<11.4&&(hi<10.7&&!(c[0]<-220.4&&c[2]>-167.2)||c[0]>-208.6&&n[0]<-.9||c[2]<-177.7&&n[2]>.9)?{kind:skin.panel,color:[.575,.61,.65],a:2.4,b:4,c:.008}:null},
 // 40-0 イタリア館の東の棟の白い屋根。離れた形と同じ継ぎ目
 {g:'40',near:1,nven:31,x:-221,z:-51,a:16.5,u:[-20,20],v:[-20,20],half:[19,19],up:({n,y,area})=>n[1]>.97&&y>13.9&&y<14.3&&area>20?{kind:skin.seam,color:[.645,.672,.678],a:.9,center:0}:null},
 // 77-0 ブルガリア館の屋根。離れた形と近くの形の両方。白く飛んでいて、同じ理由で見落としていた
 {g:'77',ven:33,x:-275.5,z:14.3,a:-4.336,u:[-14,14],v:[-11,11],half:[14,11],up:({n,y,area})=>n[1]>.9&&y>7.6?area>30?{kind:skin.seam,color:roofW,a:.5,center:0}:{kind:skin.paint,color:[.76,.775,.78]}:null}
]
// 32-0 インド館の白い枠と、36-0 ウズベキスタン館の屋上の木の格子。細い面が数千枚あるので、重ねずに塗りの式だけを替える
const pic='texture2D(tex,U).rgb'
// インド館の外側の4枚の布は、別の式が写真を見分けに使っている。ここまで替えると布がまだらになるので、布の面（枠と同じ平面）は外す
const across='dot(P.xz,vec2(.88256,-.47021))',along='dot(P.xz,vec2(.47038,.88246))'
// 同じ平面にある幅15cmの枠は、位置（奥行き5.4mごと、間口3.59mごと）で布と分けて塗る
const sheet=`(abs(${across}+52.98)<.07||abs(${across}+29.555)<.06)&&abs(mod(${along}+245.745+2.7,5.4)-2.7)>.085||(abs(${along}+292.205)<.05||abs(${along}+244.455)<.04)&&abs(mod(abs(${across}+40.76)-2.705+1.795,3.59)-1.795)>.085`
// 71-0 英国館の、正面以外の穴あき板。元の画像では1枚の板の写真（46×46画素）を約1450回使い回している。
// 画像の中の位置から板の中の位置を求め、正面の板（uk-block.js）と同じ3×3の穴を計算で描く。無地の板は同じ白にする
const tile=(x,y,w,h)=>`(U.x>${(x-1)/3072}&&U.x<${(x+w+1)/3072}&&U.y>${(y-1)/3072}&&U.y<${(y+h+1)/3072})`
const punched=(x,y,w,h,nx,ny,rx,ry)=>{
 const q=`((U*3072.-vec2(${x}.,${y}.))/vec2(${w}.,${h}.))`,c=`abs(fract((${q}-.05)/.9*vec2(${nx}.,${ny}.))-.5)`,f=`max(fwidth(${q})*vec2(${nx}.,${ny}.),vec2(.001))`
 return [tile(x,y,w,h),'raw',[`mix(vec3(.80,.80,.79)*(1.-.12*smoothstep(.47,.495,max(abs(${q}.x-.5),abs(${q}.y-.5)))),vec3(.17,.19,.20),(1.-smoothstep(${rx}-${f}.x*.5,${rx}+${f}.x*.5,${c}.x))*(1.-smoothstep(${ry}-${f}.y*.5,${ry}+${f}.y*.5,${c}.y)))`]]
}
const plates=[[2058,734,46,46,3,3,'.21','.21'],[2065,586,46,46,3,3,'.21','.21'],[2136,682,46,99,4,3,'.17','.09'],[2138,541,46,98,4,3,'.17','.09']]
// インド館の屋根の床。離れた形の同じ面と縁にも使う（写真が残っていた）
const indiaDeck=[`n.y>.95&&abs(P.y-7.8)<.15`,'raw',[`mix(vec3(.90,.925,.932),vec3(.77,.81,.823),step(-286.,${along})*step(${along},-252.)*step(-49.,${across})*step(${across},-32.5))*(1.+.05*(texture2D(grain,P.xz*.31).g-.5))`]]
export function indiaFar(lo){
 try{rawSkin(lo,'2-sky-2',{venues:[16],areas:[indiaDeck,[`P.y>7.96`,'raw',['vec3(.955,.955,.96)*(1.+.04*(texture2D(grain,P.xz*.7+P.y*.3).g-.5))']]]})}
 catch(e){console.warn('U13 インド館の離れた形の屋根を替えられない',e)}
}
// null²（ヌルヌル、60-1）の離れた形。近くの形は鏡の膜（membrane.js）だが、離れた形は白と灰色の無地の箱だった。
// 空と地面の映り込みを、見る向きと面の向きから式で描く。雲の形は実際の空とは一致しない（近似）。4mごとに膜の継ぎ目。
const back79='reflect(normalize(P-cameraPosition),n)',cloud79=`smoothstep(.50,.74,texture2D(grain,${back79}.xz/max(.12,${back79}.y)*.035+P.xz*.0009).g)`
const sky79=`mix(mix(vec3(.50,.55,.61),vec3(.075,.125,.31),smoothstep(.02,.75,${back79}.y)),vec3(.60,.62,.64),.55*${cloud79})`
export function nullFar(lo){
 try{rawSkin(lo,'2-sky-0',{venues:[79],areas:[[`P.y>.05&&n.y>-.5`,'raw',[`(${back79}.y>0.?${sky79}:vec3(.27,.275,.285))*(1.+.04*(texture2D(grain,P.xz*.11+P.y*.09).g-.5))`]]]})}
 catch(e){console.warn('U13 null²の離れた形の塗りを替えられない',e)}
}
// 迎賓館（46-1）の中庭の水面の、離れた形。近くの形（event-walls.js）と同じ楕円と軒の寸法で、映り込みを空と軒の裏に分ける
const pond46=`length((mat2(.95846,-.28522,.28522,.95846)*(P.xz-vec2(382.319,268.0385)+${back79}.xz/max(.05,${back79}.y)*6.38))/vec2(28.708,17.777))`
export function guestFar(lo){
 // 離れた形の水面は床の面と高さが同じで、離れると床が縞に覗く。水面だけ12cm上げる（周りの硝子の壁の足元に隠れる高さ）
 for(const m of lo)if(m.userData.label==='2-2-0'){
  const p=m.geometry?.attributes.position,v=m.geometry?.attributes.venue;if(!p?.array?.length||!v||m.userData.pond46)continue
  const o=m.position
  let k=0
  for(let i=0;i<p.count;i++)if(Math.round(v.getX(i))===133&&p.getY(i)>.2&&p.getY(i)<.4){const x=p.getX(i)+o.x-382.319,z=p.getZ(i)+o.z-268.0385;if(Math.hypot((.95846*x+.28522*z)/28.708,(-.28522*x+.95846*z)/17.777)<1.12){p.setY(i,p.getY(i)+.12);k++}}
  if(k){p.needsUpdate=true;m.userData.pond46=k}
 }
 try{rawSkin(lo,'2-2-0',{venues:[133],areas:[[`n.y>.9&&P.y<.6&&length((mat2(.95846,-.28522,.28522,.95846)*(P.xz-vec2(382.319,268.0385)))/vec2(28.708,17.777))<1.02`,'raw',[`mix(vec3(.05,.066,.076),mix(${sky79},vec3(.10,.12,.125),smoothstep(.97,1.01,${pond46})),.72)`]]]})}
 catch(e){console.warn('U13 迎賓館の離れた形の水面を替えられない',e)}
}
// 飯田グループの館と隣の館（30群、離れた形）に残った細い面。88: 屋根の縁の平たい帯、87: 低い立ち上がりの内側と笠木、入口の脇のくさび形の塀
export function strips30(lo){
 try{rawSkin(lo,'2-1-0',{venues:[88,87],areas:[
  ['building==88.&&n.y>.9&&P.y>9.5&&P.y<10.1','raw',['vec3(.90,.93,.935)*(1.+.05*(texture2D(grain,P.xz*.4).g-.5))']],
  ['building==87.&&P.y>10.5&&P.y<11.45&&P.z<-364.&&(abs(n.y)<.3||P.y>11.3)','raw',['vec3(.78,.785,.785)*(1.+.05*(texture2D(grain,P.xz*.4+P.y*.3).g-.5))']],
  ['building==87.&&P.y<4.3&&P.x>-177.3&&P.x<-172.5&&P.z>-360.&&P.z<-354.5','raw',['vec3(.44,.435,.47)*(1.+.16*(texture2D(grain,P.xz*.23+P.y*.17).g-.5))']]]})}
 catch(e){console.warn('U13 30群の離れた形の細い面を替えられない',e)}
}
// 離れた形に残った小さな面。区画ごとに、館と位置だけで選ぶ（写真の色は見ない）
const tone=(c,k=.05)=>['raw',[`vec3(${c})*(1.+${k}*(texture2D(grain,P.xz*.4+P.y*.23).g-.5))`]]
const bits={
 // クラゲ館の南の塗り壁の外の、低い白い床と塀（白い屋根と丘は別の担当の塗りのまま）
 53:['2-sky-0',78,[['P.z>120.&&P.x>3.8&&P.x<27.1&&(n.y>.9&&P.y<.2||abs(n.y)<.3&&(P.y<3.09||P.x<6.1&&P.z<128.6&&P.y<4.02))',...tone('.757,.761,.749',.05)]],true],
 // ウォータープラザ東の店の白い看板の地
 60:['2-sky-0',67,[['n.z<-.9&&P.y>3.62&&P.y<7.01&&(P.x>66.1&&P.x<72.95&&P.y<6.62||P.x>77.2&&P.x<84.9)',...tone('.835,.855,.86',.03)]]],
 // 56-2 の前の低い棟の屋根
 56:['2-sky-2',59,[['n.y>.9&&P.y>2.5&&P.y<3.2',...tone('.918,.93,.906')]]],
 // ベルギー館の北の低い屋上
 40:['2-1-0',30,[['n.y>.9&&P.y>8.2&&P.y<9.5&&P.z<-113.',...tone('.78,.796,.788',.08)]]],
 // オーストラリア館の膜の開口の奥（日陰。中の絵は読めないので一色、推定）
 31:['2-1-0',14,[['n.z<-.5&&P.z<-252.&&P.y<8.4',...tone('.33,.37,.40',.08)]]]}
export function smalls(byGroup,only){
 for(const [g,[label,venue,areas,first]]of Object.entries(bits))if((!only||only===g)&&byGroup[g])
  try{rawSkin(byGroup[g].lo,label,{first:!!first,venues:[venue],areas})}catch(e){console.warn('U13 離れた形の小さな面を替えられない',g,e)}
}
// 飯田グループの館（87）と隣の館（88）の屋上の、近い形。離れた形（ext-u-far-g.js、strips30）と同じ色。床は幅1.2mの継ぎ目
const deck=(c,x,z,w)=>['raw',[`vec3(${c})*(1.+.05*(texture2D(grain,P.xz*.4).g-.5))*(1.-.16*(1.-smoothstep(.006,.006+max(fwidth(P.x)+fwidth(P.z),.004),abs(fract(dot(P.xz,vec2(${x},${z}))/${w.toFixed(3)})-.5)*${w.toFixed(3)}))*min(1.,.02/max(fwidth(P.x)+fwidth(P.z),.004)))`]]
// 白いドーム（34群、館89）の外を回る低い庇の膜。下の面と柱は触らない
export function eave34(meshes){
 if(!meshes.some(m=>m.userData.label==='3-34-0'))return
 try{rawSkin(meshes,'3-34-0',{venues:[89],areas:[['n.y>.6&&P.y>2.5&&P.y<3.4&&P.x<-284.&&P.x>-298.&&P.z<-243.&&P.z>-272.',...tone('.95,.96,.95',.03)]]})}
 catch(e){console.warn('U13 ドームの低い庇を替えられない',e)}
}
export function roof30(meshes){
 if(!meshes.some(m=>m.userData.label==='3-30-0'))return
 const E='building==87.&&P.z<-363.8&&',O='building==87.&&P.z>-346.&&P.z<-322.&&P.x<-158.&&'
 try{rawSkin(meshes,'3-30-0',{venues:[87,88],areas:[
  [E+'n.y>.9&&P.y>10.4&&P.y<10.9',...deck('.86,.88,.88','.42','.9075',1.2)],
  [E+'n.y>.9&&P.y>12.4&&P.y<12.7',...tone('.55,.61,.625')],
  [E+'P.y>10.55&&P.y<12.85',...tone('.78,.785,.785')],
  // 屋上の溝の内側の壁（床の高さまで落ち込んでいて、外からは見えない）
  [E+'P.x>-163.8&&P.x<-157.7&&P.z<-370.&&P.z>-374.&&P.y<=10.65&&abs(n.y)<.5',...tone('.45,.48,.50')],
  [O+'n.y>.9&&P.y>12.3&&P.y<12.7',...deck('.62,.635,.639','.0','1.',1)],
  [O+'n.y>.9&&P.y>10.2&&P.y<10.5',...tone('.64,.68,.71')],
  [O+'n.y>.6&&P.y>9.3&&P.y<10.2',...deck('.86,.88,.88','.53','.848',1.2)],
  [O+'abs(n.y)<.3&&P.y>9.45&&P.y<10.45',...tone('.60,.64,.66')],
  ['building==88.&&n.y>.9&&P.y>9.5&&P.y<10.1',...deck('.87,.895,.905','.42','.9075',1.2)],
  ['building==88.&&n.y>.9&&P.y>=10.1&&P.y<10.5',...tone('.918,.925,.93')],
  ['building==88.&&abs(n.y)<.3&&P.y>9.72&&P.y<10.32',...tone('.70,.72,.73')]]})}
 catch(e){console.warn('U13 30群の近い形の屋上を替えられない',e)}
}
// 水辺の西の棟（84群、館140）のセブン‐イレブンの店先。店の中は64mより近づくと読み込まれて開く。それより遠いと元の写真が見えていたので、
// 同じ位置に桟、硝子、板壁、扉を描く。店の台に描かれたミャクミャクの絵（幅4.9m、高さ1.4m）は形を変えずに元のまま残す
export function front84(meshes){
 if(!meshes.some(m=>m.userData.label==='3-84-0'))return
 const t='dot(P.xz,vec2(-.37689,-.92626))',w='max(fwidth(P.x)+fwidth(P.z)+fwidth(P.y),.004)'
 const span=(a,b)=>`(step(${a},${t})*step(${t},${b}))`,bar=(v,x,r)=>`(1.-smoothstep(${r},${r}+${w},abs(${v}-(${x}))))`
 const bars=xs=>xs.reduce((a,x)=>a?`max(${a},${bar(t,x,'.034')})`:bar(t,x,'.034'),'')
 const frames=`max(max(${bars(['-17.6','-16.6','-15.6','-14.6','-13.4','-12.65','-11.7','-10.7','-9.75','-8.75'])},${bars(['-7.72','-6.75','-5.85','-4.9','-3.95','-1.02','-.05','.95','1.9','3.','3.85','4.75'])}),max(${bar('P.y','2.38','.04')},${bar('P.y','.07','.05')}))`
 const glass=`mix(vec3(.105,.108,.11),vec3(.15,.155,.16),smoothstep(.3,2.6,P.y))`
 const shelf=`(${glass}+vec3(.10,.10,.105)*${span('-7.7','-5.9')}*step(.3,P.y)*step(P.y,2.)*${bar('fract(P.y/.34)*.34','.17','.03')})`
 const plank=`vec3(.24,.25,.285)*(1.-.18*(1.-smoothstep(.008,.008+${w},abs(fract(${t}/.15)-.5)*.15))*min(1.,.03/${w}))`
 const poster=`mix(mix(vec3(.42,.58,.40),vec3(.22,.50,.53),smoothstep(.3,2.2,P.y)),vec3(.62,.74,.74),1.-smoothstep(.95,1.05,length(vec2((${t}+.53)/.33,(P.y-1.6)/.56))))`
 const door=`mix(vec3(.45,.45,.43),vec3(.20,.21,.22),step(abs(${t}-1.3),.14)*step(1.8,P.y)*step(P.y,2.18))`
 const mid=`mix(mix(mix(${shelf},${plank},${span('-3.95','-1.02')}),${poster},${span('-1.02','-.05')}),${door},${span('.95','2.3')}*step(P.y,2.38))`
 const wall=`mix(${mid},vec3(.50,.49,.47),(${frames})*(1.-${span('-3.9','-1.06')}))`
 try{rawSkin(meshes,'3-84-0',{first:true,venues:[140],areas:[[`P.y<3.03&&abs(dot(P.xz,vec2(.92626,-.37689))+263.85)<.12&&n.x>.8&&${t}>-17.66&&${t}<4.85&&!(${t}>-12.66&&${t}<-7.74&&P.y<1.46)`,'raw',[`(${wall})*(1.+.05*(texture2D(grain,vec2(${t},P.y)*.5).g-.5))`]]]})}
 catch(e){console.warn('U15 水辺の西の棟の店先を替えられない',e)}
}
export function thinFrames(meshes){
 const label=meshes.find(m=>['3-17-0','3-37-2','3-32-0','3-36-0','3-71-0'].includes(m.userData.label))?.userData.label
 if(!label)return
 try{rawSkin(meshes,label,label==='3-32-0'
  ?{venues:[16],areas:[indiaDeck,[`P.y>7.96&&abs(n.y)<.95||min(${pic}.r,${pic}.b)>.80&&abs(${pic}.r-${pic}.b)<.08&&!(abs(n.y)<.1&&P.y<8.45&&(${sheet}))`,'raw',['vec3(.955,.955,.96)*(1.+.04*(texture2D(grain,P.xz*.7+P.y*.3).g-.5))']]]}
  // ドイツ館の屋根の縁の金物
  :label==='3-17-0'?{venues:[3],areas:[[`abs(n.y)<.3&&P.y>8.3&&(${oculi.map(o=>`distance(P.xz,vec2(${o[0].toFixed(1)},${o[1].toFixed(1)}))<3.05`).join('||')})`,'raw',['vec3(.792,.706,.59)*(1.+.06*(texture2D(grain,vec2(atan(n.x,n.z)*1.4,P.y*.7)).g-.5))']],[`n.y>.95&&P.y>7.7&&${pic}.b-${pic}.r>.035`,'raw',['vec3(.498,.537,.576)*(1.+.05*(texture2D(grain,P.xz*.7).g-.5))']]]}
  // コモンズCの屋根の北半分（南半分は別の担当の立体の折板が覆う）。白い押さえは写真の位置
  :label==='3-37-2'?{venues:[23],areas:[[`n.y>.95&&abs(P.y-7.5)<.1`,'raw',[(()=>{const u='dot(P.xz-vec2(-129.,-87.),vec2(.99656,.0829))',v='dot(P.xz-vec2(-129.,-87.),vec2(-.0829,.99656))',f=`max(fwidth(${u}),.002)`
   return `(${v}>-15.7&&${v}<-14.25?vec3(.76,.775,.78):vec3(.70,.715,.72)*(1.-.20*(1.-smoothstep(.05,.05+${f},abs(fract(${u}/.5)-.5)*.5))*(1.-smoothstep(.08,.35,${f}))))`})()]]]}
  :label==='3-71-0'
  ?{venues:[41],areas:[...ukRoof,[`P.y>3.1&&abs(${pic}.r-${pic}.b)<.5&&!(${plates.map(p=>tile(...p.slice(0,4))).join('||')})`,'raw',[`mix(vec3(.235,.245,.26),vec3(.80,.80,.79),smoothstep(.34,.40,dot(${pic},vec3(.333))))`]],...plates.map(p=>punched(...p))]}
  :{venues:[17],areas:[[`P.y>10.4&&${pic}.r>.62&&${pic}.r-${pic}.b>.05`,'raw',['(n.y>.5?vec3(.835,.762,.706):vec3(.782,.684,.612))*(1.+.10*(texture2D(grain,P.xz*.9+P.y*2.3).r-.5))']]]})}
 catch(e){console.warn('U12 細い枠の塗りを替えられない',label,e)}
 // コモンズBの端の棟（館の番号19）の店の正面。足場の台、屋根の鼻隠し、白い切り文字。形は元の立体のまま
 if(label==='3-36-0')try{rawSkin(meshes,label,{venues:[19],areas:[
  ['n.y>.9&&P.y>3.1&&P.y<3.45&&P.z>-153.4','raw',['vec3(.43,.438,.468)*(1.+.05*(texture2D(grain,P.xz*.7).g-.5))']],
  ['abs(n.y)<.3&&P.y>7.18&&P.y<7.56','raw',['vec3(.278,.282,.298)']],
  [`P.y>3.4&&P.y<6.75&&P.z>-152.6&&min(${pic}.r,${pic}.b)>.68&&abs(${pic}.r-${pic}.b)<.3`,'raw',['vec3(.93,.945,.955)']]]})}
 catch(e){console.warn('U13 店の正面の塗りを替えられない',e)}
}
// ポーランド館の近くの形。区域Fは写真の色を木の色へ寄せていたので、鱗の1枚ごとの濃淡がにじんだ写真のままだった。木の部分を、一定の木の色と板ごとの差、木目に替える。
const from='base=mix(base,mix(base,vec3(polTone),.35)*mix(vec3(2.20,1.74,1.42),vec3(1.25,1.13,1.2),duration()),polWood);'
export function polandWood(meshes){
 if(meshes.some(m=>m.userData.label==='3-69-0'))try{rawSkin(meshes,'3-69-0',{venues:[39],areas:[[`n.y>.95&&abs(P.y-9.2)<.07&&${pic}.r-${pic}.b<.13`,'raw',['vec3(.455,.545,.548)*(1.+.07*(texture2D(grain,P.xz*.13).g-.5)+.04*(texture2D(grain,P.xz*.9).r-.5))']],
  // 鱗の板の下に見える角波の外壁と、戸2枚。位置は写真面を正面の図に戻して読んだ
  [`abs(n.y)<.3&&n.z>.5&&P.z>81.&&P.x>-154.&&P.x<-139.4&&(P.y<2.38||P.y>9.1&&P.y<10.5&&${pic}.r-${pic}.b<.25)`,'raw',[`(P.y<2.12&&(abs(P.x+151.64)<.46||abs(P.x+147.585)<.46)?(P.y<.76?vec3(.33,.30,.255):vec3(.165,.17,.165)):vec3(.62,.569,.486)*(1.-.16*(1.-smoothstep(.02,.02+fwidth(P.x),abs(fract(P.x/.49)-.5)*.49)))*(1.+.05*(texture2D(grain,P.xy*.3).g-.5)))`]]]})}
 catch(e){console.warn('U13 ポーランド館の屋上の塗りを替えられない',e)}
 const done=new Set()
 for(const root of meshes)root.traverse?.(m=>{
  const t=m.material;if(!t?.fragmentShader?.includes(from)||done.has(t))return
  done.add(t);t.fragmentShader=t.fragmentShader.replace(from,`
      vec2 polSide=normalize(vec2(-n.z,n.x)+vec2(1e-5));float polU=dot(P.xz-vec2(-143.,70.),polSide);
      vec2 polCell=floor(vec2(polU/1.08+.5*mod(floor(P.y/.62),2.),P.y/.62));
      float polId=fract(sin(dot(polCell,vec2(12.9898,78.233)))*43758.5453),polGrain=texture2D(grain,vec2(polU*.21,P.y*2.7)+polId).r;
      vec3 polNew=vec3(1.68,1.143,.722)*(.93+.10*polId+.08*(polGrain-.5));
      base=mix(base,mix(polNew,polNew*vec3(.568,.649,.845),duration()),smoothstep(.12,.22,polWarm));`)
  t.needsUpdate=true})
}

// U13 小さな面の塗り。[画像の名前, 館の番号, 式]。色は元の写真面の中央値（画素÷255）
// マレーシア館の室外機4列の天板。[中心X, Z, 羽根の間隔, 台数, 羽根の半径]。位置と数は真上の写真から
const fans13=[[216,-142.2,1.25,4,.45],[215.85,-140.5,.64,8,.25],[221.9,-141.8,.64,6,.25],[220.8,-140.1,.82,2,.32]].map(([x,z,p,n,r])=>{
 const q=`dot(P.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(.997,.0767))`,v=`dot(P.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(-.0767,.997))`,d=`length(vec2((fract(${q}/${p}${n%2?'+.5':''})-.5)*${p},${v}))`
 return [`n.y>.95&&abs(P.y-13.)<.08&&abs(${q})<${(n*p/2+.35).toFixed(3)}&&abs(${v})<.85`,'raw',[`mix(vec3(.561,.592,.608),vec3(.27,.29,.30)*(1.+.35*step(.5,fract(${d}/.07))*(1.-smoothstep(.01,.05,fwidth(${d})))),1.-smoothstep(${r},${r}+max(fwidth(${d}),.004),${d}))`]]})
const more=[
 // 88-0 アンゴラ館の奥の、番号の無い低い箱。折板の壁に、にじんだ写真の濃淡が残っていた。値は写真面の中央値
 ['3-88-0',0,[['P.x>-104.4&&P.x<-91.&&P.z>112.5&&P.z<121.3&&P.y>3.93&&P.y<7.&&abs(n.y)<.4','raw',['vec3(.56,.572,.588)*(1.-.24*smoothstep(.28,.40,abs(fract((abs(n.x)>abs(n.z)?P.z:P.x)/.25)-.5))*(1.-smoothstep(.3,1.,fwidth(P.x)*4.+fwidth(P.z)*4.)))']]]],
 // 52-4 クウェート館。円筒のまわりのくぼみの床（y6.4）と、くぼみへ下る膜、前庭のきのこ形の日除け
 ['3-52-0',65,[['n.y>.95&&abs(P.y-6.4)<.06&&P.x>81.&&P.x<91.5&&P.z>59.&&P.z<72.5','raw',['vec3(.592,.576,.557)*(1.+.05*(texture2D(grain,P.xz*.5).g-.5))']],
  ['n.y>.33&&P.y>6.45&&P.y<11.&&P.x>78.&&P.x<94.5&&P.z>58.&&P.z<76.','raw',['vec3(.955,.965,.96)']],
  ['n.y>.33&&P.y>3.1&&P.y<5.25&&P.x>83.&&P.x<93.&&P.z>74.&&P.z<81.5','raw',['vec3(.965,.972,.96)']]]],
 // 52-1 赤い棟（館の番号63）の折板の屋根。山は短手へ走り、間隔は写真から約0.5m
 ['3-52-0',63,[['n.y>.9&&(P.y>9.85&&P.y<10.55||abs(P.y-12.2)<.06)','raw',['vec3(.500,.348,.365)*(1.-.22*(1.-smoothstep(.05,.05+max(fwidth(dot(P.xz,vec2(.675,.738))),.002),abs(fract(dot(P.xz,vec2(.675,.738))/.5)-.5)*.5))*(1.-smoothstep(.08,.35,fwidth(dot(P.xz,vec2(.675,.738))))))']],
  ['n.y>.9&&abs(P.y-10.8)<.12','raw',['vec3(.514,.376,.396)']]]],
 ['3-56-0',59,[['n.y>.95&&abs(P.y-2.9)<.08&&P.x>181.&&P.z<91.','raw',['vec3(.94,.95,.945)']]]],
 // 13-0 マレーシア館の設備置き場の床（y10.6）と室外機の天板
 ['3-13-1',44,[...fans13,['n.y>.95&&abs(P.y-13.)<.08','raw',['vec3(.561,.592,.608)']],
  ['n.y>.95&&abs(P.y-10.6)<.06&&P.x>210.9&&P.z<-134.6&&dot(P.xz-vec2(218.4,-136.4),vec2(-.0767,.997))<.05','raw',['vec3(.596,.639,.667)*(1.+.06*(texture2D(grain,P.xz*.13).g-.5))']]]],
 // トイレ7（60-1、88-0）の2枚の低い屋根。壁は前からある樹脂の壁とWの部品
 ['3-60-0',0,[['n.y>.9&&P.y>2.05&&P.y<2.95&&P.x>-50.&&P.x<-34.5&&P.z>158.&&P.z<176.','raw',['vec3(.85,.882,.89)*(1.+.05*(texture2D(grain,P.xz*.35).g-.5))']]]],['3-88-0',0,[['n.y>.9&&P.y>2.05&&P.y<2.95&&P.x>-50.&&P.x<-34.5&&P.z>158.&&P.z<176.','raw',['vec3(.85,.882,.89)*(1.+.05*(texture2D(grain,P.xz*.35).g-.5))']]]],
 // 60-0 国際機関館の北西の端の両開きの鋼の戸。幅1.91m、高さ2.63m、合わせ目と上の枠は写真面を正面の図に戻して読んだ
 ['3-60-0',67,[['n.z>.9&&P.y<2.632&&P.x<24.2&&P.z<131.&&P.z>129.8&&dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807))>.93&&dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807))<2.84','raw',[`(P.y>2.42?vec3(.225,.245,.29):vec3(.375,.40,.455))*(1.-.45*(1.-smoothstep(.006,.006+fwidth(dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807))),min(abs(dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807))-1.82),min(dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807))-.93,2.84-dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807)))))))*mix(vec3(1.),vec3(1.5),step(abs(dot(P.xz-vec2(21.37,130.),vec2(.9598,.2807))-1.95),.07)*step(abs(P.y-.98),.018))`]]]],
 // 36-2 セルビア館の屋上の立ち上がりと笠木。値は写真面の中央値
 ['3-36-0',18,[['P.x<-208.2&&P.x>-229.3&&P.z>-165.1&&P.z<-149.9&&P.y>11.17&&P.y<11.36&&abs(n.y)<.5','raw',['vec3(.97,.985,.99)']],
  ['P.x<-208.2&&P.x>-229.3&&P.z>-165.1&&P.z<-149.9&&P.y>10.62&&P.y<11.36&&n.y>-.5&&!(n.y>.5&&P.y<11.2)&&(P.y>10.74||distance(P.xz,vec2(-212.,-150.6))>.7)','raw',['vec3(.63,.643,.673)*(1.+.05*(texture2D(grain,vec2(P.x+P.z,P.y)*.4).g-.5))']]]],
 // 5-0 モナコ館の低い円い棟の屋上（y4.4）。板張りの床
 ['3-5-0',9,[['n.y>.95&&abs(P.y-4.4)<.06','raw',['vec3(.631,.573,.529)*(1.-.2*(1.-smoothstep(.004,.004+max(fwidth(P.x),.002),abs(fract(P.x/.145)-.5)*.145))*(1.-smoothstep(.02,.1,fwidth(P.x))))*(1.+.08*(texture2D(grain,P.xz*vec2(3.,.4)).g-.5))']]]]
]
// まねき食品の塔の正面の画面。夕空に赤い提灯が上がる映像の一場面を、升目ごとの点で描く。画面なので時刻では変えない
const s35='vec2(dot(P.xz-vec2(-50.12,-151.30),vec2(.9959,.0905)),P.y-4.08)',c35=`(${s35}/vec2(.17,.24))`,h35=`fract(sin(dot(floor(${c35}),vec2(127.1,311.7)))*43758.5453)`,l35=`(abs(fract(${c35})-.5-vec2(.25,.2)*(fract(${h35}*vec2(37.,91.))-.5)))`
more.push(['3-35-0',128,[['n.z>.9&&P.y>4.11&&P.y<10.97&&P.x>-50.12&&P.x<-47.07&&P.z<-150.95&&P.z>-151.36','raw',[`mix(mix(vec3(.25,.245,.25),vec3(.33,.315,.385),smoothstep(1.2,3.4,${s35}.y)*(1.-smoothstep(4.6,7.4,${s35}.y))),mix(vec3(.62,.17,.15),vec3(.90,.36,.27),fract(${h35}*53.)),step(${h35},.36*smoothstep(1.9,3.6,${s35}.y))*step(${l35}.x,.24)*step(${l35}.y,.27))`]]]])
export function moreRaw(meshes){front84(meshes);for(const [label,venue,areas] of more)if(meshes.some(m=>m.userData.label===label))try{rawSkin(meshes,label,{first:true,where:`building==${venue}.&&(${areas.map(x=>`(${x[0]})`).join('||')})`,areas})}catch(e){console.warn('U13 塗りを替えられない',label,e)}}

// マレーシア館の設備置き場の白いダクトと小さな室外機。平面の位置は真上の写真（1m=28.95画素、左上がX191・Z-148）、高さは推定
export function malaysiaDucts(meshes,light){
 const NAME='U13 マレーシア館の屋上のダクト',m=meshes.find(o=>o.userData.label==='3-13-1');if(!m||m.getObjectByName(NAME))return
 const s=solid(),bar=barOn(s),at=(x,y)=>[191+x/28.95,-148+y/28.95],W={kind:skin.paint,color:[.90,.925,.93]},G={kind:skin.paint,color:[.561,.592,.608]}
 for(const [a,b,c,d]of[[593,180,958,209],[948,209,948,246],[958,213,1000,216],[1000,210,1008,256],[1005,252,1088,260],[907,243,905,328]])bar(at(a,b),at(c,d),.52,11.05,.5,W)
 for(const [a,b,c,d]of[[862,320,896,323],[918,327,940,329]])bar(at(a,b),at(c,d),.42,10.62,.75,G)
 const o=s.mesh(light,NAME);o.userData.group=13;m.add(o)}
