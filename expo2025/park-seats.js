import {playRise} from './playground-stems.js'
import {clumpBed} from './woods-clump.js'
import {tipAxis,tipY,tipTrees,tipSeed,tipBed,tipSoil,tipPost,tipBlocked} from './woods-tip.js'
import {woodsAxis,woodsSeed,woodsPost,woodsSoil} from './woods-post.js'
import {commonsAxis,commonsPost,commonsSeed} from './commons-post.js'
import {guideTree,guideSlope} from './east-guide-bed.js'
import {westKiosks,westKiosksBlocked} from './park-kiosks.js'
import {westBed,sizeMonaco} from './monaco-palms.js'
import {alignSchool,schoolBed,schoolBlocked} from './school-border.js'
import {westEdges,westPlants} from './hall-west.js'
import {springGarden,springBed,springTree,springBlocked} from './garden-spring.js'
import {northStems,northOpen} from './park-north.js'
import {peruBed,peruTrees,peruGrass,peruBlocked} from './peru-verge.js'
import {stems} from './park-stems.js'
import {measuredPlants,localPlant,openPlots} from './park-plants.js'
import {solidFootings} from './collar.js'
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import {austriaPots,austriaPotsBlocked} from './austria-pots.js'

// いのちパーク両脇の植樹列。会場の10cm点群、座面中心X,Zと脚の方向（rad、六分の一周期）。
// 先の19基の日傘のうち1、7、8、13は写真からの逆投影、2は台座の写る位置に合わせた。
// 10は点群の柱心から約12cmの範囲で描画枝との交差を回避。他は点群の柱心。14・15は協会の地上実写で開傘を確認。14は枝から約16cm調整。会期を通じた固定位置ではない。
const seats=[
  [-40.85,133.69,0.136],[-49.96,127.61,0.16],[-38.84,130.22,-0.478],
  [-53.15,125.24,0.371],[-39.9,126.89,-0.229],[-53.18,121.11,0.219],
  [-36.45,125.68,-0.299],[-30.37,117.84,-0.167],[-48.21,112.05,-0.382],
  [-34.21,116.01,-0.098],[-46.59,108.24,-0.11],[-51.62,106.12,0.074],
  [-28.52,112.77,-0.11],[-35.07,110.0,0.183],[-48.87,105.57,0.459],
  [-31.5,110.53,0.194],[-51.15,102.21,-0.318],[-31.87,104.19,0.068],
  [-27.45,105.08,0.349],[-29.17,101.75,0.453],[-47.21,93.69,-0.38],
  [-25.98,99.87,0.506],[-51.37,90.0,0.273],[-23.25,97.66,0.262],
  [-19.38,96.76,0.142],[-49.83,86.83,0.507],[-50.89,81.58,0.147],
  [-49.24,78.29,-0.207],[-10.69,82.26,0.331],[-4.82,83.11,0.164],
  [-57.53,64.94,-0.472],[-49.5,66.71,0.354],[-11.77,78.37,-0.487],
  [-8.22,79.33,-0.192],[-46.1,65.48,-0.017],[-2.17,79.14,-0.397],
  [-10.51,75.17,-0.442],[-60.16,59.16,0.314],[0.71,77.15,0.158],
  [-46.28,53.08,-0.245],[-5.2,63.83,0.031],[-7.24,60.98,0.121],
  [-5.25,58.12,0.371],[-39.68,45.35,-0.022],[-37.6,39.78,0.219],
  [-34.14,40.29,-0.438],[-32.72,37.43,-0.428],[-4.78,44.72,-0.016],
  [-54.597,139.889,-0.15],[-64.915,142.853,-0.416],[-71.4,148.001,0.134],
  [-45.232,148.339,-0.4],[-41.365,148.45,0.423],[-77.298,148.66,-0.036],
  [-93.14,151.167,-0.211],[-81.199,151.167,-0.037],[-38.983,151.29,0.177],
  [-87.316,152.429,0.238],[-99.905,153.679,0.063],[-92.357,154.631,-0.494],
  [-26.159,168.796,0.49],[-24.086,172.745,0.392],[-16.775,179.278,-0.392],
  [17.387,81.097,-0.414],[25.726,85.55,-0.192],[-84.216,52.585,0.417]
]
const umbrellas=[
  [-52.177,127.919],[-41.335,128.428],[-33.425,111.935],[-48.674,102.909],
  [-30.314,106.605],[-25.852,102.908],[-49.639,92.064],[-21.5,100.01],
  [-49.066,83.55],[-11.735,80.481],[-8.161,63.603],[-2.89,81.232],
  [-14.787,87.581],[-55.625,63.259],[-49.944,64.332],
  [-85.211,150.06],[-97.42,152.722],[14.903,80.686],[-75.799,149.344],
  // 協会 Inochi-32・35 の開傘。柱心は06OC95982C・D、角度は台座外縁の近似。
  [-54.321,141.876,.42],[-17.65,177.358,-.183]
]
// 手前左右と中ほどに見える、腰掛けのない植樹穴。
const bare=[[-36.56,43.14],[-50.376,123.06],...openPlots,[-50.634,109.187],...northOpen,[-48.177,90.25]]
const tau=Math.PI*2,cs=Math.cos,sn=Math.sin
// 傘と座板を拾った座標及び一つの株の重複だけを除く。元の樹冠の乱数列は維持。
export function parkNonTree(x,z){
 // 独立した実測株を下で描く。共通の幹と樹冠を二重に生成しない。
 if(springTree(x,z)||localPlant(x,z))return true
 // G-5202。公式217-3と218-3、06OC95980C・981Cの設備柱。隣の株は残す。
 if(x===-46.654&&z===61.34)return true
 if(x===-54.361&&z===141.885||x===-17.749&&z===177.362)return true
 // 南西の2基の傘と、座板で止まり幹の連続がない4点。元の生成順を変えない。
 if(x< -84&&x> -98&&z>149&&z<154&&(
   x===-85.213&&z===149.973||
   x===-93.81&&z===150.426||
   x===-93.6&&z===152.025||
   x===-88.399&&z===152.193||
   x===-97.496&&z===152.649||
   x===-88.193&&z===153.192))return true
 if(x===-61.22&&z===60.15||x===-48.707&&z===68.952||x===-9.585&&z===73.313)return true
 if(x< -52||x> -5||z<65||z>130)return false
 return x===-41.445&&z===128.905||x===-30.383&&z===106.441||
   x===-45.06&&z===109.331||x===-50.129&&z===65.461||
   x===-50.047&&z===78.861||x===-50.636&&z===80.664||
   x===-9.728&&z===82.514||x===-51.159&&z===109.568||
   x===-32.402&&z===103.253||x===-29.344&&z===112.735||
   x===-28.437&&z===113.929||x===-30.62&&z===116.743||
   x===-5.928&&z===82.591||x===-9.359&&z===77.512
}
// 06OC95980A。高さ30〜60cmに連続する角の外形と地上90〜135cmの幹。
const planters=[[-242.814,27.391,-.0479,.589],[-234.604,27.276,-.0226,.594]]
// トイレ4前。06OC95880A の高さ30、60、90cmと壁の上端から横断位置を取る。
// X,Z は前の幹候補から0.56radの座標。外壁、内壁、天端高、外・内に出る腰掛けの水平距離。
const canyonSections=[
 [2.12,.63,2.13,.99,1.055,0,0],[1.76,.56,1.68,1.28,1.041,.16,0],
 [1.29,.52,1.2,1.61,1.036,.29,0],[.93,.43,.83,1.59,1.07,.23,.14],
 [.55,.22,.42,1.42,1.086,.15,.11],[.11,-.05,.01,1.22,1.11,0,.35],
 [-.31,.014,-.33,1.2,1.158,0,.43],[-.61,.19,-.63,1.32,1.207,0,.42],
 [-.65,.54,-.78,1.48,1.252,0,.32],[-1.08,1.11,-1.04,1.87,1.285,0,.22],
 [-1.6,1.38,-1.24,2.08,1.313,0,.13],[-2.09,1.55,-1.34,2.33,1.336,0,.11],
 [-2.38,2.1,-1.41,2.57,1.392,0,.14],[-2.62,2.53,-1.45,2.82,1.424,0,.18],
 [-2.63,3.04,-1.44,3.11,1.44,0,.19],[-2.53,3.57,-1.39,3.4,1.388,.04,.24],
 [-2.29,4.06,-1.25,3.75,1.343,.09,.25],[-2.12,4.47,-1,4.06,1.322,.18,.23],
 [-1.86,4.81,-.75,4.3,1.262,.29,.17],[-1.48,5.04,-.48,4.57,1.252,.25,.39],
 [-.94,5.22,-.28,4.7,1.257,.34,.41],[-.39,5.43,.01,4.79,1.276,.45,.47],
 [.17,5.56,.23,4.8,1.265,.39,.44],[.68,5.64,.58,4.72,1.216,.35,.41],
 [1.13,5.48,.87,4.54,1.22,.16,.24],[1.55,5.2,1.13,4.35,1.23,.03,.13],
 [1.86,4.83,1.35,4.09,1.201,0,.13],[2.18,4.13,1.5,3.9,1.138,.11,0],
 [2.65,3.85,1.48,3.55,1.136,.05,0],[2.86,3.43,1.45,3.34,1.121,0,0],
 [2.79,3.13,1.38,3.22,1.047,0,0],[2.5,2.83,1.34,3.17,1.018,0,0],
 [2.1,2.73,1.29,3.12,.966,0,0],[1.64,2.81,1.21,3.06,.938,0,0],
 [1.22,2.9,1.15,3.01,.91,0,0]
]
function canyonPoint(x,z){return [-233.276+cs(.56)*x-sn(.56)*z,-254.103+sn(.56)*x+cs(.56)*z]}
// 同じ2断面の間で角を落とす。地表で歩行者を止める外周も同じ補間を使用。
const sections=[canyonSections[0]]
for(let i=1;i<canyonSections.length;i++){
 const a=canyonSections[i-1],b=canyonSections[i]
 for(const t of [.19,.81])sections.push(a.map((v,j)=>v+(b[j]-v)*t))
}
sections.push(canyonSections[canyonSections.length-1])
const slices=sections.map(([u,v,s,t,h,a,b])=>{
 const [x,z]=canyonPoint(u,v),[y,w]=canyonPoint(s,t)
 const l=Math.hypot(y-x,w-z),c=(y-x)/l,d=(w-z)/l
 return {x,z,c,d,l,h,a,b,at:(q,k)=>[x+q*c,k,z+q*d]}
})
const canyonOuter=slices.map(t=>t.at(-t.a,0)).concat(slices.map(t=>t.at(t.l+t.b,0)).reverse())
function canyonBlocked(x,z,margin=.22){
 if(x< -240||x> -230||z< -256||z> -246)return false
 let inside=false
 for(let i=0,j=canyonOuter.length-1;i<canyonOuter.length;j=i++){
   const [u,,v]=canyonOuter[i],[a,,b]=canyonOuter[j],m=a-u,n=b-v
   if((v>z)!==(b>z)&&x<u+m*(z-v)/n)inside=!inside
   const h=Math.max(0,Math.min(1,((x-u)*m+(z-v)*n)/(m*m+n*n)))
   if((x-u-h*m)**2+(z-v-h*n)**2<margin*margin)return true
 }
 return inside
}
function canyonMesh(scene,light){
 const material=light.material(5,null,[1,1,1],true)
 // 積層面の細部だけを近景の陰影で近似。遠方での縞のちらつきは抑える。
 material.fragmentShader=material.fragmentShader.replace('base*=.89+tile*.237;',`base*=.89+tile*.237;
   float band=31.*(P.y+.002*(tile.r-.5));
   float detail=1.-smoothstep(.18,.47,fwidth(band));
   float rib=1.-smoothstep(.04,.24,abs(fract(band)-.5));
   if(abs(n.y)<.71)base*=1.-detail*(.18*rib+.08*tile.r);
   else if(base.r<.19)base*=.70+.44*tile.r;
 `)

 const group=new T.Group(),f=form(),contact=contacts(group)
 group.name='土の峡谷前・ベンチ一体型プランター'
 let last
 for(const [i,t]of slices.entries()){
   const {x,z,c,d,l,h,a,b,at}=t
   const lip=Math.min(.091,.18*l)
   const path=[at(-a,-.012),at(-a,.323),at(0,.332),at(.017,h-.024),at(.032,h),at(lip,h),at(lip,h-.038),
     at(l-lip,h-.038),at(l-lip,h),at(l-.032,h),at(l-.017,h-.024),at(l,.332),at(l+b,.323),at(l+b,-.012)]
   const clay=0xa86d53,burnt=0x95604b,cap=0xb78064
   const colors=[burnt,cap,clay,clay,cap,burnt,0x57432e,burnt,cap,clay,clay,cap,burnt]
   if(last)for(let j=0;j<path.length-1;j++)f.face([path[j],last[j],last[j+1],path[j+1]],colors[j])
   if(i===0||i===slices.length-1){
     for(let j=0;j<6;j++)f.face([path[j],path[j+1],path[12-j],path[13-j]],clay)
   }
   const [u,,v]=at(l*.5,0)
   if(i%2===0)contact(u,v,l+.08,.52,.17,-Math.atan2(d,c),.004,.14)
   last=path
 }
 const mesh=new T.Mesh(f.finish(),material)
 mesh.name=group.name
 group.add(mesh);contact.add();scene.add(group)
 return group
}
// 壁や座面を下草に誤認した地表を、立ち上がりの内側でだけ除外する。
// t.data は展開後の当該区画用。shadowOnly の共有領域には書かない。
export function prepareCanyon(cells,key){
 tipSeed(cells,key)
 woodsSeed(cells,key)
 commonsSeed(cells,key)
 peruBed(cells,key)
 tipBed(cells,key)
 clumpBed(cells,key)
 playRise(cells,key)
 springBed(cells,key)
 schoolBed(cells,key)
 // 既存の20cm格子表土が実測の開口からにじまないようにする。隣接床と高さは変えない。
 for(const [x,z,,r] of openPlots.concat(northOpen)){
   for(let v=Math.floor(z*5)-8;v<=Math.ceil(z*5)+8;v++)
   for(let u=Math.floor(x*5)-8;u<=Math.ceil(x*5)+8;u++){
     if((u/5-x)**2+(v/5-z)**2>(r+.54)**2)continue
     const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
     if(!t?.interior)continue
     const j=u-5*t.x+40*(v-5*t.z)
     if(!t.data[j*4+2])t.interior[j]=2
   }
 }
 for(let i=-31;i<=-29;i++)for(let j=-32;j<=-31;j++){
   const t=cells.get(key(i,j))
   if(!t?.interior)continue
   for(let k=0;k<1600;k++)if(canyonBlocked(t.x+k%40*.2,t.z+Math.floor(k/40)*.2,.48)){
     t.interior[k]=2
     t.data.fill(0,4*k,4*k+4)
   }
 }
}
// 実測の緑色の高さ（横断間の94パーセンタイル、cm）。本数、個々の葉、向きは描画近似。
const tops=[45,76,89,87,85,96,91,76,50,50,47,58,69,66,68,58,61,65,69,39,38,37,55,58,42,43,48,66,82,89,106,110,110,0]
function canyonFoliage(t,rows){
 if(t.x!==-240||t.z!==-256)return rows
 const extra=[]
 for(let j=0;j<tops.length;j++){
   const a=slices[2*j+1],b=slices[2*j+2]
   const [u,,v]=a.at(a.l*.5,0),[x,,z]=b.at(b.l*.5,0)
   const h=(a.h+b.h)*.5-.065,l=(a.l+b.l)*.5
   if(tops[j]<18||l<.3)continue
   extra.push((u+x)*.5,h,(v+z)*.5,Math.min(l*.36,.41),tops[j]*.01+.027,
      Math.atan2(z-v,x-u)+Math.PI,.91,.94,1)
 }
 const out=new Float32Array(rows.length+extra.length)
 out.set(rows);out.set(extra,rows.length)
 return out
}
// 高さだけを描画の直前に折り返す。歩行と地形の基準面に段差は追加しない。
const raisedRoots=[[2911,-233.276,-254.103,...canyonPoint(-.213,.64),1.066],[2912,-232.87,-253.106,...canyonPoint(.814,.964),.989]]
export function plantLevels(park){
 woodsSoil(park)
 tipSoil(park)
 return {ground(x,z){
   if(x> -235&&x< -231&&z> -255&&z< -251)for(const [,,,u,v,h]of raisedRoots)if(x===u&&z===v)return h
   return park.ground(x,z)
 }}
}

export function alignParkTrees(trees){
 peruTrees(trees)
 tipTrees(trees)
 // 元の順序と接触はそのまま使う。南の2地点は上層とつながらない低木。
 for(const [i,x,z] of [[4759,271.37,-14.299],[4775,282.885,-11.069]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // Hikari-34。4767と4770の上段は4771の横枝、下段は生垣。独立した木としては数えない。
 for(const [i,x,z] of [[4767,282.876,-12.669],[4770,282.08,-11.964],[4771,283.981,-11.776]]){
   const row=trees[i]
   if(row?.[0]!==x||row[1]!==z)continue
   if(i===4771)row.parkFork=true
   else row.hallFork=true
 }
 // 4780の低木と4777の横枝。元の根元と植え込みの進入判定は両方保つ。
 for(const [i,x,z] of [[4777,290.088,-10.613],[4780,290.498,-9.015]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // 199-3。4755の低木、4756から広がる横枝。元の衝突域も維持する。
 for(const [i,x,z] of [[4755,268.946,-18.284],[4756,269.651,-17.388]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // 200-4。4757と4758の高さの重なり。元の根元の判定は保つ。
 for(const [i,x,z] of [[4757,271.563,-15.5],[4758,269.565,-15.088]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // 200-4。4760の7軸と4761の低い株。元の根元の判定は保つ。
 for(const [i,x,z] of [[4760,273.475,-13.611],[4761,272.884,-12.008]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // 200-4。4764の低い枝と4765側の株。元の根元の判定は保つ。
 for(const [i,x,z] of [[4764,275.171,-13.422],[4765,276.772,-13.232]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // 200-3。東端の高木とその南側2株。元の根元の判定は保つ。
 for(const [i,x,z] of [[4766,293.373,-13.133],[4773,294.982,-11.743],[4776,292.786,-10.929]]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z)row.parkFork=true
 }
 // 200-3。二つの株から伸びる枝と4771・4777の樹冠の下を覆う低木。旧位置の歩行判定は保つ。
 for(const [i,x,z] of [[4768,289.078,-12.307],[4769,287.979,-12.1],[4772,286.881,-11.793],[4774,285.483,-11.485],[4778,287.19,-10.395],[4779,288.291,-10.102]]){
   const row=trees[i]
   if(row?.[0]!==x||row[1]!==z)continue
   row.parkFork=true
 }
 // 198-4。旧軸の接触と低木を保持。白い箱と灯柱4742は別。
 const westTree=trees[4746]
 if(westTree?.[0]===259.402&&westTree[1]===-25.426)westTree.parkFork=true
 const play=trees[4763]
 if(play?.[0]===277.762&&play[1]===-14.938)play.parkFork=true
 const sensor=trees[751]
 if(sensor?.[0]===78.1&&sensor[1]===-108.8)sensor.hallFork=true
 const pole=trees[3622]
 if(pole?.[0]===102.027&&pole[1]===-87.861)pole.hallFork=true
  guideTree(trees)
 alignSchool(trees)
 sizeMonaco(trees)
 // 樹冠だけを置換。座席、通行判定、既存の接地影の座標を保つ。
 for(const s of northStems){
   const t=trees[s[3]]
   if(t?.[0]===s[4]&&t[1]===s[5])t.parkFork=true
 }
 for(const [i,x,z,u,v,lift]of raisedRoots){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z){row[0]=u;row[1]=v;row[2]-=lift;row[3]+=x-u;row[4]+=z-v}
 }
 for(const [i,x,z,u,v] of [
   [4842,-242.357,27.039,-242.812,27.365],[4843,-234.953,27.794,-234.613,27.251],
   [5089,-36.87,43.083,-36.62,43.20]
 ]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z){row[0]=u;row[1]=v;row[3]+=x-u;row[4]+=z-v}
 }
 // 座面より上の高さ75〜105cmで確認した株の中心。樹高は維持。
 for(const [i,x,z,u,v] of [
   [5408,-92.502,151.718,-93.085,151.182],[5445,-41.329,148.005,-41.41,148.4],
   [5456,-17.337,179.259,-16.801,179.193],[6367,-84.7,53.11,-84.231,52.492],
   [5320,-28.549,111.93,-28.431,112.67],[5260,-50.566,108.365,-50.634,109.187],
   [5314,-31.994,104.651,-31.858,104.282],[5433,-36.066,125.473,-36.417,125.553]
 ]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z){row[0]=u;row[1]=v}
 }
 // 西端の一つの座面で株分かれ。低い断面の中心に寄せ、上部の重心位置は維持。
 for(const [i,x,z,u,v] of [
   [5207,-56.837,64.102,-57.39,64.68],[5208,-58.035,64.509,-57.69,64.83],
   [5209,-57.029,65.403,-57.59,65.03]
 ]){
   const row=trees[i]
   if(row?.[0]===x&&row[1]===z){row[0]=u;row[1]=v;row[3]+=x-u;row[4]+=z-v}
 }
}
// 西側の樹冠の下にも座面と幹の連続断面。既存の木の生成順を動かさずに補う。
export function parkStock(trees){
 const x=-46.303,z=53.025
 if(!trees.some(([a,b])=>Math.abs(x-a)<.5&&Math.abs(z-b)<.5))
   trees.push([x,z,4.65,.171,.183,.148,1.573,1.205,1.125,1.229,1.257,1.392,1.106,1.435])
 // 西端奥の座面。もとの3要素の行を伸ばすと以降の全樹冠の乱数がずれる。
 if(!trees.some(([a,b])=>Math.abs(a+60.199)<.5&&Math.abs(b-59.214)<.5))
   trees.push([-60.199,59.214,7.05,-.028,-.15,.159,1.26,1.25,1.063,1.126,1.233,1.133,1.321,1.001])
}
const cells=new Map()
function cell(x,z){return Math.floor(x/4)+Math.floor(z/4)*512}
function register(x,z,r,foot=null){
 const p=[x,z,r,foot]
 for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
 for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++){
   const k=i+j*512
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(p)
 }
}
for(const [x,z] of solidFootings){
 // 休憩所3の南、G-1736。樹幹候補の中心でなく、複数の高さで測った柱に合わせる。
 if(x===60.1&&z===-41.9)register(60.03,-41.717,.372)
 else register(x,z,Math.sqrt(.23))
}
// 日本興業の会場納入仕様 φ2400。座面の外半径に合わせる。
const seatRadius=1.20
westEdges(register)
for(const [x,z] of seats)register(x,z,seatRadius+.22)
for(const [x,z,,r] of openPlots.concat(northOpen))register(x,z,r+.22)
// Inochi-30。植穴南側に張り出す低い細枝（地上約1.35〜1.7m）の下だけを避ける。
register(-84.33,154.77,.415,[1,0,.015,.17])
// 台座の角も含めて歩行者の半径22cmを確保。東側の1基は表示と同じ回転・縮尺。
const east=9,eastAngle=.38,eastSize=.962
for(const [i,[x,z]] of umbrellas.entries()){
 const a=i===east?eastAngle:umbrellas[i][2]||0,f=i===east?eastSize:1
 register(x,z,.66,[cs(a),sn(a),.301*f,.304*f])
}
const guides=[[-48.922,69.421,1.8262],[-9.599,72.854,1.8416]]
for(const [x,z,a] of guides)register(x,z,.91,[cs(a),sn(a),.6225,.261])
const mast=[-43.766,101.744]
register(...mast,.338)
const post218=[-46.56,61.399]
register(...post218,.322)
register(...tipAxis,.32)
// 単幹の判定の外へ傾く3方向。地際から目線までの断面に通行余裕を含める。
register(277.552,-14.488,.39)
register(277.537,-14.711,.28)
register(278.034,-14.922,.395)
// 4759・4775の低い枝の水平範囲。足元の円より外側の枝を植樹帯内で避ける。
register(271.59,-14.479,.849,[1,0,.525,.345])
register(282.725,-10.909,.694,[1,0,.325,.345])
// 低い緑の測点とその上に伸びる葉。舗装側は旧幹中心からの判定より狭く取る。
register(282.87,-12.748,.399)
register(282.05,-12.01,.395)
// 200-3の低い枝が重なる2株の枝下に沿う。
register(286.4709,-10.8194,0.7009,[0.752301,0.65882,0.4251,0.2206])
register(287.2372,-11.0971,0.6546,[0.290788,0.956787,0.3537,0.2491])
register(288.2982,-11.1621,0.6771,[0.342282,0.939597,0.4298,0.1495])
register(286.2306,-11.424,0.4456,[-0.351123,0.936329,0.2008,0.0983])
register(286.5205,-10.0912,0.3694,[0.887217,0.461353,0.0619,0.1338])
register(288.6488,-12.2507,0.5858,[0.5547,0.83205,0.2432,0.2705])
register(287.6631,-11.8024,0.6052,[0.131247,0.99135,0.2289,0.3073])
register(289.2066,-11.906,0.4212,[0.986394,0.164399,0.119,0.1598])
register(286.2903,-11.9115,0.3758,[-0.287348,0.957826,0.1483,0.0406])
register(289.26,-12.5179,0.5293,[-0.743294,0.668965,0.202,0.2315])
register(288.1806,-10.5031,0.4455,[0.573462,0.819232,0.1657,0.1499])
register(285.6695,-10.957,0.5906,[0.772726,0.634739,0.2629,0.2584])
register(286.7122,-9.993,0.3218,[1.0,0.0,0.0366,0.0928])
register(288.6373,-10.8049,0.3463,[0.691905,0.721988,0.1217,0.025])
register(285.3338,-10.6933,0.4499,[0.090536,0.995893,0.1989,0.1112])
register(288.41,-11.6284,0.3329,[-0.768221,0.640184,0.0984,0.0512])
register(287.1421,-11.2462,0.7798,[0.135113,0.99083,0.3472,0.4366])
register(288.8455,-12.561,0.4128,[0.894427,0.447214,0.1618,0.1012])
register(289.3489,-12.1456,0.4118,[0.090536,0.995893,0.1701,0.0844])
register(286.3966,-9.9649,0.2739,[1.0,0.0,0.0335,0.0397])
register(288.2623,-10.6749,0.6295,[0.025633,0.999671,0.3837,0.1373])
register(287.0603,-11.779,0.4664,[-0.282166,0.959366,0.243,0.0252])
register(286.2028,-10.5476,0.5359,[-0.604927,0.796281,0.3067,0.0669])
register(286.608,-11.7591,0.5104,[0.488603,0.872506,0.284,0.0501])
register(285.5199,-11.1514,0.4444,[0.83205,0.5547,0.212,0.0672])
register(289.0315,-11.9956,0.4091,[0.707107,0.707107,0.1641,0.0899])
// 200-3の東の3か所の枝下に沿う。
register(292.9008,-11.2645,1.0226,[0.8135,0.581566,0.796,0.0859])
register(294.8263,-11.6651,0.9041,[0.833346,0.552751,0.6732,0.11])
register(294.0209,-12.9828,0.6958,[0.681285,0.732019,0.4614,0.1078])
register(292.7161,-10.5918,0.8777,[0.851944,-0.523634,0.649,0.0935])
register(292.8482,-11.0389,0.9803,[0.43,0.902829,0.7527,0.0918])
register(293.9142,-12.9178,0.7505,[0.180104,-0.983647,0.5202,0.0935])
register(294.5179,-11.9023,0.6663,[0.393919,0.919145,0.4338,0.096])
register(293.8466,-13.1785,0.6275,[0.985856,-0.167595,0.392,0.1037])
register(292.5259,-10.8173,0.9428,[0.394388,-0.918944,0.7154,0.0877])
register(295.3954,-11.589,0.4776,[0.849719,-0.527235,0.2365,0.0971])
register(292.8017,-10.6893,1.0056,[0.700405,-0.713746,0.7789,0.0858])
register(294.0135,-13.1846,0.5807,[0.749838,0.661622,0.3469,0.0916])
register(292.7492,-10.7209,0.7928,[0.992465,0.122527,0.5653,0.0792])
register(292.7732,-11.4407,0.7608,[0.945476,0.325691,0.5332,0.0773])
register(294.6161,-11.9289,0.6507,[0.281803,0.959472,0.4225,0.0725])
register(292.876,-11.1615,0.8474,[0.8,0.6,0.6223,0.0618])
register(294.3282,-12.0741,0.5102,[0.26963,-0.962964,0.2775,0.078])
register(294.049,-12.8118,0.4543,[0.54134,-0.840804,0.2154,0.0871])
register(292.7073,-10.9152,0.9091,[0.157991,-0.987441,0.6822,0.0823])
register(293.8228,-13.3017,0.4884,[0.261591,-0.965179,0.2542,0.0796])
register(295.4049,-11.6579,0.4011,[0.567102,0.823648,0.1624,0.0757])
register(294.4481,-11.7791,0.5836,[0.707107,0.707107,0.3502,0.0901])
register(292.4434,-11.4869,0.564,[0.519947,0.854199,0.3407,0.0301])
register(292.8932,-11.3686,0.807,[0.814665,0.579931,0.5843,0.0288])
register(293.99,-13.1149,0.5764,[0.94299,0.33282,0.3522,0.0397])
register(293.5527,-12.2127,0.2539,[1.0,0.0,0.0225,0.0225])
register(292.836,-11.589,0.2472,[0.988372,0.152057,0.0178,0.0178])
register(293.6998,-10.6678,0.2536,[0.852323,0.523016,0.0225,0.0222])
register(294.073,-13.408,0.2472,[0.896744,-0.442549,0.0178,0.0178])
register(295.0023,-11.473,0.3074,[0.855623,0.517599,0.0585,0.0623])
register(294.622,-11.483,0.2472,[0.475819,0.879543,0.0178,0.0178])
// 200-4で重なる2か所の枝下に沿う。
register(275.7782,-13.6009,1.0116,[0.741042,-0.671459,0.7827,0.1038])
register(275.7866,-13.2818,1.0255,[0.969826,-0.2438,0.7969,0.1024])
register(275.8074,-13.547,1.0365,[-0.960754,-0.277401,0.8076,0.1057])
register(275.8579,-13.5103,0.8367,[0.737839,-0.674976,0.6061,0.1027])
register(275.9917,-13.3367,0.8399,[0.975141,0.221583,0.6121,0.0846])
register(276.1456,-13.3975,0.8172,[0.777245,-0.629198,0.5892,0.0849])
register(276.089,-13.6418,0.8728,[0.151407,0.988472,0.6454,0.084])
register(276.4011,-13.675,0.9951,[-0.845995,-0.53319,0.769,0.0793])
register(275.7949,-13.1523,1.0003,[0.999929,0.011896,0.7732,0.0889])
register(275.6676,-13.4356,0.9247,[-0.588858,-0.808236,0.6979,0.0815])
register(276.2679,-13.7882,0.878,[0.428973,-0.903317,0.651,0.0806])
register(276.2883,-13.3389,0.9282,[0.730799,0.682593,0.7041,0.0545])
register(276.0463,-13.6649,0.9698,[-0.990281,0.139084,0.7434,0.0809])
register(275.7005,-13.5404,0.9011,[-0.609911,-0.79247,0.6775,0.0466])
register(276.5571,-13.4913,0.9312,[0.561687,0.82735,0.7055,0.0721])
register(275.1708,-13.7371,0.4186,[-0.925272,0.379304,0.1809,0.077])
register(276.0262,-13.3725,0.9918,[0.9402,-0.340623,0.768,0.0518])
register(275.6599,-14.1691,0.3872,[-0.385806,-0.92258,0.1617,0.0337])
register(276.1862,-13.2063,1.0365,[0.979379,0.20203,0.8133,0.044])
register(275.1116,-13.8041,0.3883,[-0.927033,0.37498,0.1639,0.0279])
register(276.3605,-13.6841,0.4284,[0.893336,-0.449389,0.1925,0.0745])
register(275.02,-13.24,0.2472,[-0.999995,-0.003058,0.0178,0.0178])
register(277.0,-13.14,0.2472,[0.999098,0.042457,0.0178,0.0178])
// 200-4で重なる2か所の枝下に沿う。
register(273.178,-12.1604,0.7267,[0.76821,0.640198,0.4965,0.0904])
register(273.257,-12.4622,1.0201,[-0.248582,0.968611,0.7912,0.1045])
register(273.3472,-12.0589,0.6209,[0.348779,-0.937205,0.3903,0.0824])
register(273.9494,-12.8356,0.8348,[0.801412,0.598113,0.6018,0.116])
register(273.2388,-12.2778,0.8278,[-0.973841,-0.22723,0.5993,0.0887])
register(273.4831,-12.8506,0.937,[-0.853282,0.52145,0.706,0.1133])
register(273.9608,-12.8274,0.9692,[0.521263,0.853396,0.7398,0.1049])
register(273.7522,-12.216,0.872,[-0.869488,0.493954,0.6442,0.0863])
register(273.19,-12.4446,0.6631,[-0.927201,-0.374565,0.4316,0.0913])
register(274.0831,-13.1833,0.4807,[0.047191,-0.998886,0.2444,0.0849])
register(273.8367,-12.1869,1.0244,[-0.770348,0.637624,0.798,0.0841])
register(273.267,-12.4515,0.9937,[-0.192763,0.981245,0.7676,0.0789])
register(273.1717,-12.2629,0.6715,[0.54917,0.835711,0.4427,0.0778])
register(272.9048,-12.2497,0.8288,[-0.978906,-0.204313,0.6032,0.0659])
register(273.5682,-12.1278,1.0054,[-0.772653,0.634828,0.7813,0.0578])
register(273.6427,-13.0225,0.4764,[0.692532,0.721387,0.2478,0.0576])
register(272.1819,-12.2256,0.2916,[-0.948683,0.316228,0.0673,0.0178])
register(273.0289,-12.1304,0.5789,[0.095155,0.995463,0.3474,0.0816])
register(273.7225,-13.5975,0.2646,[0.242536,-0.970143,0.033,0.0269])
register(273.384,-12.443,0.2486,[-0.426619,0.904432,0.0199,0.0176])
register(273.96,-12.935,0.2815,[0.894427,0.447214,0.042,0.042])
// 200-4で重なる2か所の枝下に沿う。植込みの内側に閉じた9cm弱の隙間は既存株の接触範囲に含める。
register(271.91,-15.08,.22)
register(272.3198,-15.2777,0.7645,[-0.115881,-0.993263,0.5313,0.1098])
register(272.4724,-14.9609,0.6633,[0.840297,-0.542127,0.4288,0.1045])
register(269.3142,-14.9771,0.8044,[-0.995997,0.089384,0.5717,0.1114])
register(272.2102,-15.2198,0.8455,[0.017389,-0.999849,0.6181,0.0817])
register(272.52,-15.2654,0.7712,[-0.806732,-0.590918,0.5432,0.0813])
register(269.4713,-14.9167,0.7047,[-0.815036,0.57941,0.4756,0.0827])
register(272.255,-15.2725,0.5971,[0.448788,-0.893638,0.3667,0.079])
register(272.4802,-15.1803,0.8512,[0.732868,0.680371,0.6261,0.0627])
register(269.2496,-14.6201,0.3543,[-0.182089,0.983282,0.1171,0.0617])
register(272.3777,-15.0368,0.6138,[0.367508,-0.93002,0.3856,0.0694])
register(272.878,-14.5899,0.3528,[-0.972387,0.233373,0.11,0.0707])
register(268.8227,-14.9542,0.3527,[-0.33282,0.94299,0.1078,0.0738])
register(272.075,-14.715,0.283,[-0.801392,0.59814,0.0549,0.0268])
register(272.8751,-14.6663,0.2569,[-0.169907,0.98546,0.0275,0.0215])
register(272.48,-15.4,0.2472,[0.247123,-0.968984,0.0178,0.0178])
register(268.79,-15.063,0.2472,[-0.996773,-0.080277,0.0178,0.0178])
// 葉の下端までの枝の測定に沿う。北東の小枝は砂利の外へ伸びている。
register(269.3541,-17.6142,0.7465,[-0.043187,-0.999067,0.508,0.1305])
register(269.1875,-17.4534,0.7295,[-0.460398,0.887713,0.4952,0.1111])
register(270.5456,-16.9911,1.055,[0.817339,0.576157,0.8285,0.0869])
register(270.5163,-17.8104,0.8229,[0.723171,-0.690669,0.5953,0.0823])
register(268.7064,-17.7593,0.7337,[-0.863629,-0.504128,0.5061,0.0754])
register(269.0315,-17.4805,0.806,[0.420269,-0.907399,0.5784,0.0807])
register(270.309,-17.0669,0.8798,[0.687745,0.725953,0.6519,0.0882])
register(270.911,-16.7796,0.5498,[0.998194,0.060076,0.318,0.0797])
register(268.6064,-16.9929,0.4803,[-0.544988,0.838444,0.2467,0.0767])
register(270.8572,-17.9559,0.4792,[0.793482,-0.608593,0.2483,0.0668])
register(269.049,-18.1233,0.7231,[-0.420124,-0.907467,0.4962,0.0701])
register(268.3298,-18.1205,0.405,[-0.768771,-0.639524,0.1753,0.0527])
register(271.2256,-16.453,0.4049,[0.941742,0.336336,0.1699,0.0678])
register(269.0743,-17.1439,0.5073,[-0.999308,-0.037184,0.2797,0.0561])
register(268.7346,-17.043,0.383,[-0.748188,0.663487,0.143,0.074])
register(270.3834,-16.9863,0.8228,[0.654763,0.755834,0.5964,0.0733])
register(271.201,-16.598,0.4916,[-0.0971,0.995275,0.2676,0.0322])
register(268.201,-18.013,0.2963,[-0.892959,-0.450139,0.0692,0.027])
register(270.936,-18.253,0.2656,[0.763091,-0.646291,0.039,0.0196])
register(269.326,-18.103,0.2695,[-0.058267,-0.998301,0.0336,0.0336])
register(270.796,-17.8205,0.2472,[0.886823,-0.46211,0.0178,0.0178])
// 外縁の4777。歩行者の高さに張る低い枝の4区間。判定は植え込みの内側のみ。
register(290.571,-10.116,.715,[1,0,.34,.318])
register(289.69,-11.09,.756,[.70710678,.70710678,.471,.176])
register(289.586,-10.4,.566,[.9486833,-.31622777,.302,.133])
register(290.618,-11.008,.68,[.89442719,-.4472136,.373,.25])
register(...woodsAxis,.278)
register(...commonsAxis,.304)
for(const [x,z,a,r] of planters)register(x,z,1.13,[cs(a),sn(a),r,r])
export function parkSeatBlocked(x,z){
 if(tipBlocked(x,z)||peruBlocked(x,z))return true
 if(x>526.88&&x<532&&z> -85&&z< -82.18&&guideSlope(x,z))return true
 if(austriaPotsBlocked(x,z))return true
 if(westKiosksBlocked(x,z)||springBlocked(x,z)||canyonBlocked(x,z)||schoolBlocked(x,z)||westBed(x,z))return true
 const group=cells.get(cell(x,z))
 if(group)for(const [u,v,r,foot] of group){
   const a=x-u,b=z-v
   if(a*a+b*b>=r*r)continue
   if(!foot)return true
   const [c,s,w,d]=foot
   const dx=Math.max(0,Math.abs(c*a+s*b)-w),dz=Math.max(0,Math.abs(c*b-s*a)-d)
   if(dx*dx+dz*dz<.22*.22)return true
 }
 return false
}

// 8m区画の生成時のみ。座板の高さに届く株の水平な広がりを植樹穴に収める。
// 既存の本数・草丈・色・向き・生成順を保持。根元の高さは移動先の地表から再取得。
export function fitParkFoliage(t,rows,ground){
 if(t.x===112&&t.z===-88)return peruGrass(rows,ground)
 if(t.x===-240&&t.z===-256)return canyonFoliage(t,rows)
 // 座面内で置換する7株。区画内で低木を二重生成しない。
 const north=t.x>=-40&&t.x<=-24&&t.z>=96&&t.z<=112||t.x>=-8&&t.x<=24&&t.z>=72&&t.z<=88
 if(north||t.x>=-48&&t.x<=-32&&t.z>=120&&t.z<=152){
   for(const [x,z] of north?northStems:stems){
     if(x<t.x-1||x>t.x+9||z<t.z-1||z>t.z+9)continue
     let n=0
     for(let i=0;i<rows.length;i+=9){
       if((rows[i]-x)**2+(rows[i+2]-z)**2<.97**2)continue
       if(i!==n)rows.copyWithin(n,i,i+9)
       n+=9
     }
     rows=rows.subarray(0,n)
   }
 }
 // 置換先の株元を二重描画しない。隣接する植栽は残す。
 if(t.x>=-64&&t.x<=-16&&t.z>=128&&t.z<=184){
   let next=0
   for(let i=0;i<rows.length;i+=9){
     const a=rows[i],b=rows[i+2]
     if((a+54.597)**2+(b-139.889)**2<.97**2||(a+16.775)**2+(b-179.278)**2<.97**2)continue
     if(next!==i)rows.copyWithin(next,i,i+9)
     next+=9
   }
   rows=rows.subarray(0,next)
 }
 if(t.x< -112||t.x>32||t.z<24||t.z>184)return rows
 for(let i=0;i<rows.length;i+=9){
   const x=rows[i],z=rows[i+2],w=rows[i+3]
   if(rows[i+1]+1.19*rows[i+4]<.366)continue
   const nearby=cells.get(cell(x,z))
   if(!nearby)continue
   for(const [a,b,r]of nearby){
     if(r<seatRadius+.22)continue
     const dx=x-a,dz=z-b,d2=dx*dx+dz*dz
     if(d2>seatRadius*seatRadius)continue
     const reach=Math.sqrt(d2)+1.26*w
     if(reach>.827){
       const scale=.827/reach
       rows[i]=a+dx*scale
       rows[i+2]=b+dz*scale
       rows[i+1]=ground(rows[i],rows[i+2])-.009
       rows[i+3]=w*scale
     }
     break
   }
 }
 return rows
}

const pt=(r,y,a)=>[cs(a)*r,y,sn(a)*r]
const offset=(p,q)=>p.map((x,i)=>x+q[i])
function form(){
 const pos=[],tint=[],ids=[]
 function face(list,color){
   const i=pos.length/3
   for(const p of list){
     pos.push(...p)
     tint.push(color>>16,color>>8&255,color&255)
   }
   for(let k=2;k<list.length;k++)ids.push(i,i+k-1,i+k)
 }
 function bar(a,b,w,d,color){
   const A=new T.Vector3(...a),B=new T.Vector3(...b)
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())
   const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>new T.Vector3(x/2,0,z/2).applyQuaternion(q).toArray())
   const r=ring.map(p=>offset(a,p)),s=ring.map(p=>offset(b,p))
   face(r,color);face(s,color)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face([r[i],r[j],s[j],s[i]],color)
   }
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(tint,3,true))
   g.setIndex(ids);g.computeVertexNormals()
   return g
 }
 return {face,bar,finish}
}
function circle(){
 const f=form(),step=tau/6,iron=0x333337
 for(let j=0;j<6;j++){
   const a=j*step
   // 6枚の弧状の板。脚の上で小さな継ぎ目を設ける。
   for(let i=0;i<7;i++){
     const s=a+i*step/7+(i===0?.003:0),e=a+(i+1)*step/7-(i===6?.003:0)
     const edge=(r,h,d,y,col)=>f.face([pt(r,h,s),pt(r,h,e),pt(d,y,e),pt(d,y,s)],col)
     edge(.85,.428,seatRadius-.008,.428,0x686e76)
     edge(seatRadius-.008,.428,seatRadius,.42,0x5b5f68)
     edge(seatRadius,.42,seatRadius,.377,0x484951)
     edge(.85,.377,.85,.428,0x5f6064)
     edge(.85,.377,seatRadius,.377,0x4a4b50)
   }
   for(const b of [a+.003,a+step-.003])
     f.face([pt(.85,.377,b),pt(seatRadius,.377,b),pt(seatRadius-.008,.428,b),pt(.85,.428,b)],0x535458)
   for(const h of [.012,.366])f.bar(pt(.881,h,a),pt(1.15,h,a),.024,.024,iron)
   for(const r of [.894,1.137])f.bar(pt(r,0,a),pt(r,.379,a),.044,.046,iron)
 }
 const g=f.finish(),uv=new Int8Array(2*g.attributes.position.count)
 uv.fill(-1)
 g.setAttribute('uv',new T.Int8BufferAttribute(uv,2))
 return g
}
function shade(){
 const f=form(),iron=0x25272b
 f.bar([0,0,0],[0,.094,0],.601,.597,iron)
 for(const z of [-.297,.297])f.bar([-.30,.077,z],[.30,.077,z],.017,.014,0xb3ba5f)
 for(let j=0;j<8;j++){
   const a=j*tau/8,b=(j+1)*tau/8
   const pipe=(r,h,y)=>f.face([pt(r,y,a),pt(r,y,b),pt(r,h,b),pt(r,h,a)],iron)
   pipe(.026,.085,2.519);pipe(.049,1.861,2.019);pipe(.044,.092,.243)
   const corner=pt(1.604,2.01,a)
   f.face([pt(.324,2.425,a),pt(.324,2.425,b),pt(1.604,2.01,b),corner],0x11382f)
   f.face([pt(.352,2.442,a),pt(.352,2.442,b),[0,2.534,0]],0x12382e)
   f.bar([0,2.532,0],corner,.018,.018,iron)
   f.bar([0,1.925,0],pt(.69,2.304,a),.015,.015,iron)
 }
 return f.finish()
}
function fixture218(){
 // 218-3 上部の張出しは地上3.45〜3.9mの反射。機種と発光は未確認。
 const f=form(),iron=0x292a30
 for(let i=0;i<12;i++){
   const a=i*tau/12,b=(i+1)*tau/12
   f.face([pt(.083,0,a),pt(.083,0,b),pt(.054,3.83,b),pt(.054,3.83,a)],iron)
   f.face([pt(.054,3.83,a),pt(.054,3.83,b),pt(.035,3.83,b),pt(.035,3.83,a)],iron)
   f.face([pt(.035,3.83,a),pt(.035,3.83,b),pt(.035,4.22,b),pt(.035,4.22,a)],iron)
   f.face([pt(.035,4.22,a),pt(.035,4.22,b),[0,4.22,0]],iron)
 }
 for(const [x,z] of [[.09,-.274],[-.237,-.069],[-.016,.248]]){
   f.bar([0,3.56,0],[x,3.56,z],.043,.051,iron)
   f.bar([.92*x,3.43,.92*z],[1.08*x,3.803,1.08*z],.164,.155,0x27292f)
 }
 f.bar([.036,3.12,.161],[.087,3.12,-.21],.046,.052,iron)
 f.bar([.071,3.07,-.206],[.071,3.156,-.206],.104,.086,0x33353b)
 f.bar([.03,3.026,.15],[.03,3.166,.15],.148,.124,0x33353b)
 return f.finish()
}
// 写真中央左の黒い設備柱。支柱と点群で輪郭が取れる取付物のみ。用途や配光は未確定。
function fixture(){
 const f=form(),iron=0x333337
 for(let i=0;i<12;i++){
   const a=i*tau/12,b=(i+1)*tau/12
   f.face([pt(.087,0,a),pt(.087,0,b),pt(.078,4.22,b),pt(.078,4.22,a)],iron)
 }
 for(const [x,z] of [[-.204,-.112],[-.044,.281],[.29,.028]]){
   f.bar([0,3.16,0],[x,3.16,z],.056,.045,iron)
   f.bar([x,2.817,z],[x,3.18,z],.16,.158,0x2d2d31)
 }
 f.bar([0,3.78,0],[.325,3.78,0],.064,.061,iron)
 f.bar([.291,3.551,0],[.291,3.975,0],.173,.149,0x35363a)
 f.bar([0,4.058,0],[0,4.32,.091],.052,.048,iron)
 return f.finish()
}
// 西と東の樹木に見えていた案内板2基。西向き面は公式の周囲219・213から判読できる範囲。
// 東の一基は228-0・4と227-0で東面を照合。距離と細かな地名は判読保留。
function guide(){
 const f=form(),dark=0x222328
 const post=(u,v,y0,y1,w,d,c)=>f.bar([u,y0,v],[u,y1,v],w,d,c)
 post(0,0,0,.32,1.133,.419,0x28282e)
 post(0,0,.32,.353,1.245,.522,dark)
 post(0,0,.353,3.31,1.208,.482,0xc5c6c9)
 post(0,0,3.31,3.346,1.238,.509,dark)
 for(const u of [-.604,.604])for(const v of [-.24,.24])post(u,v,.353,3.31,.025,.024,dark)
 return f.finish()
}
function lettering(group,light){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1
 const pos=[],uv=[],ix=[]
 const [ex,ez,ea]=guides[1]
 ;[...guides,[ex,ez,ea+Math.PI]].forEach(([x,z,a],i)=>{
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     const h=(u-.5)*1.185
     pos.push(x+cs(a)*h-sn(a)*.243,.355+v*2.954,z+sn(a)*h+cs(a)*.243)
     uv.push((u+i)/3,v)
   }
   ix.push(...[0,1,2,0,2,3].map(j=>j+i*4))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 const m=new T.Mesh(geo,mat)
 m.name='広場案内・確認済みの文字'
 m.onBeforeRender=(_r,_s,_c,_g,material)=>{
   if(material!==mat||tex.image)return
   const page=document.createElement('canvas')
   page.width=528;page.height=440
   const c=page.getContext('2d',{alpha:false}),dark='#191b20'
   c.fillStyle='#c5c6c9';c.fillRect(0,0,528,440)
   function text(t,x,y,w,h,color=dark,align='left'){
     c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
     c.font='bold '+h+'px "Hiragino Sans",sans-serif';c.fillText(t,x,y,w)
   }
   function mark(x,y,w,color,t){
     c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,30,15);c.fill()
     text(t,x+w/2,y+16,w-9,w>32?13:20,'white','center')
   }
   function arrow(x,y,a){
     c.save();c.translate(x,y);c.rotate(a)
     c.strokeStyle=dark;c.lineWidth=2.5;c.beginPath()
     c.moveTo(-13,0);c.lineTo(12,0)
     c.moveTo(1,-10);c.lineTo(12,0);c.lineTo(1,10);c.stroke();c.restore()
   }
   for(const east of [false,true]){
     c.fillStyle='#737477'
     for(const y of east?[111,179]:[94,164])c.fillRect(10,y,155,1)
     arrow(26,22,-Math.PI/2)
     mark(11,42,30,'#ad171e','E')
     mark(47,42,east?77:30,'#007854',east?'P 01-32':'P')
     if(east)text('トイレ',14,83,38,9)
     const h=east?128:111
     arrow(25,h,Math.PI)
     text('休憩所',31,h+18,62,9)
     c.fillStyle='#88a72e';c.beginPath();c.arc(18,h+34,6,0,tau);c.fill()
     text('静けさの森',31,h+34,70,9)
     arrow(148,east?199:183,0)
     if(east)mark(91,221,74,'#007854','P 34-38')
     const v=east?270:212
     text('トイレ',156,v,48,9,dark,'right')
     text('ウォータープラザ',156,v+21,93,9,dark,'right')
     text('Water Plaza',156,v+31,79,6,dark,'right')
     c.translate(176,0)
   }
   // 228-0の四隅に合わせて座標を正規化。小さい文字列は長さと行位置だけを表す。
   c.fillStyle='#d9d9da';c.fillRect(0,0,176,440)
   arrow(27,23,-Math.PI/2)
   mark(12,46,32,'#db7947','S');mark(50,46,32,'#1185bb','W')
   mark(88,46,32,'#13acda','C');mark(12,82,32,'#8bb749','L')
   arrow(26,157,Math.PI);arrow(148,228,0)
   c.fillStyle='#99999c'
   for(const y of [141,213])c.fillRect(12,y,151,1)
   for(const [x,y,w] of [[13,123,39],[55,123,28],[86,123,14],[13,129,52],[34,177,41],[34,183,27],
      [13,195,57],[73,195,17],[13,201,61],[85,246,46],[92,252,35],[89,265,42],[87,271,44]]){
     c.fillStyle=y===129||y%6===3?'#909198':'#4d5058';c.fillRect(x,y,w,2.5)
   }
   for(const [x,y,k]of [[20,180,'#74747a'],[154,249,'#77787e'],[154,267,'#e6c737']]){
     c.fillStyle=k;c.beginPath();c.arc(x,y,6.7,0,tau);c.fill()
     c.fillStyle='#fff';c.fillRect(x-3.5,y-1,7,2);c.fillRect(x-1,y-3.5,2,7)
   }
   // 下段の図の色域と園路。案内先や細部を推定で書き足さない。
   c.save();c.translate(13,289)
   c.fillStyle='#e4d9d7';c.fillRect(0,0,150,72)
   c.fillStyle='#b0c5d2';c.fillRect(0,0,13,72)
   c.fillStyle='#b9ca98';c.fillRect(99,2,50,66)
   for(let i=0;i<7;i++)for(let j=0;j<4;j++){
     const x=22+i*17,y=3+j*16
     c.fillStyle=i>4?'#99b680':j%2?'#ceb3ac':'#cfbbb5'
     c.fillRect(x,y,10+((i+j)%3),11)
   }
   c.strokeStyle='#f6f4f2';c.lineWidth=5
   c.beginPath();c.ellipse(79,33,45,27,-.18,0,tau);c.stroke()
   c.beginPath();c.moveTo(18,50);c.lineTo(100,12);c.lineTo(146,53);c.stroke()
   c.strokeStyle='#858788';c.lineWidth=1.3
   c.beginPath();c.ellipse(64,36,37,18,-.22,0,tau);c.stroke()
   c.fillStyle='#e45b66';c.fillRect(83,27,20,13);c.fillRect(88,33,10,14)
   c.fillStyle='#805050';c.beginPath();c.arc(84,41,2.5,0,tau);c.fill()
   c.restore()
   for(let j=0;j<6;j++){c.fillStyle='#9b9b9b';c.fillRect(15+24*j,366,16,2)}
   tex.image=page;tex.anisotropy=2;tex.needsUpdate=true
 }
 group.add(m)
 return m
}
function bed(){
 const f=form()
 for(let i=0;i<32;i++){
   const s=i*tau/32,t=(i+1)*tau/32
   f.face([[0,.018,0],pt(.91,.013,s),pt(.91,.013,t)],0x493b2a)
   f.face([pt(.91,.013,s),pt(.97,.002,s),pt(.97,.002,t),pt(.91,.013,t)],0x3d3526)
 }
 return f.finish()
}
function boxesOfSoil(scene,material){
 // 色は各段の地上点群から。個々の板割、金具や未知の装飾は足さない。
 const group=new T.Group(),contact=contacts(group)
 group.name='コモンズD付近・二つの植樹箱'
 const f=form()
 for(const [x,z,a,r] of planters){
   const p=(i,j,h)=>[x+i*cs(a)-j*sn(a),h,z+i*sn(a)+j*cs(a)]
   const square=(s,y)=>[p(-s,-s,y),p(s,-s,y),p(s,s,y),p(-s,s,y)]
   const bottom=square(r,-.008),top=square(r,.748),lip=square(r-.065,.748),earth=square(r-.065,.716)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     f.face([bottom[i],top[i],top[j],bottom[j]],0x6c5946)
     f.face([top[i],lip[i],lip[j],top[j]],0xa58e72)
     f.face([lip[i],earth[i],earth[j],lip[j]],0x544330)
   }
   f.face(earth.reverse(),0x655139)
   contact(x,z,1.48,1.48,.52,-a,.004,.16)
 }
 const mesh=new T.Mesh(f.finish(),material)
 mesh.name=group.name;group.add(mesh);contact.add();scene.add(group)
 return group
}
// 日本興業 NIKKO WORKS №20250515 p.2。リング状の光が座板の下から床と土へ落ちる。
// 照度と配光は写真からの近似。時間は会場共通。足元の接地影は既設の contacts と合成。
function seatLight(group,light,metal,soil){
 const anchor='if(any(isnan(result))'
 const spill=`
    float d=(r-1.025)*2.64;
    float e=1./(1.+d*d);
    float flux=e*sqrt(e)*(.82+.18*smoothstep(.45,.92,r));
    vec3 lamp=vec3(1.,.785,.486)*flux;`
 soil.vertexShader=soil.vertexShader.replace('U=uv;',`U=gl_InstanceID<${seats.length}?position.xz:vec2(4.,4.);`)
 soil.fragmentShader=soil.fragmentShader.replace(anchor,`
   if(power>.001&&U.x<2.){
     float r=length(U);${spill}
     result=rgbLight(result,(2.35*base+vec3(.11,.135,.139))*lamp*power);
   }
 `+anchor)
 metal.fragmentShader=metal.fragmentShader.replace(anchor,`
   if(U.x<-.5&&power>.001){
     float y=clamp(P.y/.377,0.,1.);
     float bottom=step(.372,P.y)*step(P.y,.38)*max(0.,-n.y);
     vec3 bounce=vec3(1.,.785,.486)*power;
     result=rgbLight(result,bounce*(bottom*.64+base*(.44+.56*y)*(1.-smoothstep(.365,.42,P.y))));
   }
 `+anchor)
 const {grain,night,after,captureFloor}=light.uniforms
 const mat=new T.ShaderMaterial({uniforms:{grain,night,after,captureFloor},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
     varying vec2 local,world;
     void main(){
       vec4 v=modelMatrix*instanceMatrix*vec4(position,1.);
       local=position.xz;
       world=v.xz;
       gl_Position=projectionMatrix*viewMatrix*v;
     }`,
   fragmentShader:`
     varying vec2 local,world;
     uniform float night,after,captureFloor;
     uniform sampler2D grain;
     void main(){
       float r=length(local);
       if(r>2.42||r<.959||captureFloor>.002)discard;
       ${spill}
       float across=min(abs(local.y),abs(.8660254*abs(local.x)-.5*abs(local.y)));
       float partial=1.-.48*(1.-smoothstep(.008,.125+.15*abs(r-1.025),across));
       float grit=texture2D(grain,world*1.93).r;
       float power=max(night,smoothstep(.023,.79,after));
       float fall=(1.-smoothstep(1.92,2.42,r))*(1.-smoothstep(65.,164.,distance(cameraPosition.xz,world)));
       gl_FragColor=vec4(lamp*smoothstep(.958,.978,r)*partial*(.629+.229*grit)*power*fall,1.);
     }`})
 const g=new T.PlaneGeometry(4.84,4.84).rotateX(-Math.PI/2)
 const m=new T.InstancedMesh(g,mat,seats.length),o=new T.Object3D()
 seats.forEach(([x,z,a],j)=>{
   o.position.set(x,.002,z);o.rotation.y=-a;o.updateMatrix()
   m.setMatrixAt(j,o.matrix)
 })
 m.name='円形ベンチ・足元の反射光';m.renderOrder=-8;m.computeBoundingSphere()
 group.add(m)
 return m
}
export function parkSeats(scene,light){
 const group=new T.Group(),shadow=contacts(group)
 group.name='いのちパーク・円形座面と日傘'
 const metal=light.material(10,null,[1,1,1],true),matte=light.material(5,null,[1,1,1],true)
 const tip=new T.Mesh(tipPost(form()),metal)
 tip.name='静けさの森・西端の黒い器具柱726'
 tip.position.set(tipAxis[0],tipY,tipAxis[1])
 scene.add(tip)
 const extra=new T.Mesh(woodsPost(form()),metal)
 extra.name='静けさの森・二段の器具柱751'
 extra.position.set(woodsAxis[0],0,woodsAxis[1])
 scene.add(extra)
 const m=new T.Mesh(commonsPost(form()),metal)
 m.name='コモンズ前・三方向の器具柱3622'
 m.position.set(commonsAxis[0],0,commonsAxis[1])
 scene.add(m)
 const updateGarden=springGarden(T,scene,light)
 const updatePlants=measuredPlants(T,scene,matte)
 const canyonGroup=canyonMesh(scene,light)
 const austria=austriaPots(T,scene,matte)
 const plantersGroup=boxesOfSoil(scene,matte)
 function add(name,items,geo,mat){
   const m=new T.InstancedMesh(geo,mat,items.length),q=new T.Object3D()
   m.name=name
   items.forEach(([x,z,angle=0],i)=>{
     q.position.set(x,0,z);q.rotation.y=-angle
     // 東側の2株の間の1基。裾の点列は地上約2.1m。
     if(items===umbrellas&&i===east){
       q.rotation.y=-eastAngle
       q.scale.set(eastSize,1.043,eastSize)
     }else if(items[i][3]&&name==='植樹穴'){
       const ratio=items[i][3]/.97
       q.scale.set(ratio,1,ratio)
     }else q.scale.setScalar(1)
     q.updateMatrix()
     m.setMatrixAt(i,q.matrix)
   })
   m.computeBoundingSphere();group.add(m)
 }
 add('円形ベンチ',seats,circle(),metal)
 add('緑の日傘',umbrellas,shade(),matte)
 add('広場案内・筐体',guides,guide(),metal)
 const kiosks=westKiosks(group,light,metal,shadow)
 const faces=lettering(group,light)
 for(const [x,z,a] of guides)shadow(x,z,1.14,.42,.47,-a,.004,.23)
 add('中央左・設備柱',[mast],fixture(),metal)
 shadow(...mast,.18,.18,.48,0,.003,.15)
 add('いのち西・設備柱218',[post218],fixture218(),metal)
 shadow(...post218,.176,.176,.48,0,.003,.15)
 // 既存の地表照明、陰影と粒材を共用。土と舗装の境界は円周の実形状で切る。
 const soil=light.material(5,null,[1,1,1],true)
 const anchor='float lambert=sat(dot(n,sun));'
 soil.fragmentShader=soil.fragmentShader.replace(anchor,`
    vec3 grit=texture2D(grain,P.xz*2.13).rgb;
    vec3 fines=texture2D(grain,P.zx*.94).rgb;
    vec2 v=P.xz*vec2(119.,148.);
    float noise=fract(52.982*fract(dot(floor(v),vec2(.06711,.00584))));
    float fade=1.-smoothstep(.004,.018,max(fwidth(P.x),fwidth(P.z)));
    base*=.22+.75*grit.g+.52*fines.r+.41*(noise-.5)*fade;
    base=mix(base,base*vec3(.47,.88,.33),smoothstep(.42,.7,fines.g)*.67);
    base+=vec3(.077,.057,.032)*smoothstep(.83,.94,noise)*fade;
    gloss=.02;
    n=normalize(n+vec3(grit.r-.5,0.,grit.g-.5)*.29);
 `+anchor)
 const west=westPlants(T,scene,soil)
 const glow=seatLight(group,light,metal,soil)
 add('植樹穴',[...seats,...bare],bed(),soil)
 for(const [i,[x,z]] of umbrellas.entries())shadow(x,z,.6,.6,.56,i===east?-eastAngle:-(umbrellas[i][2]||0),.003,.13)
 for(const [x,z,a] of seats)for(let j=0;j<6;j++){
   const t=a+tau*j/6
   shadow(x+1.016*cs(t),z+1.016*sn(t),.285,.075,.38,-t,.022,.21)
 }
 shadow.add()
 scene.add(group)
 return p=>{
   kiosks(p)
   updateGarden(p)
   updatePlants(p)
   west(p)
   austria(p)
   canyonGroup.visible=p.y<135&&Math.abs(p.x+235)<112&&Math.abs(p.z+252)<112
   plantersGroup.visible=p.y<130&&Math.abs(p.x+239)<100&&Math.abs(p.z-27)<100
   group.visible=p.y<175&&Math.abs(p.x+31)<165&&Math.abs(p.z-98)<187
   glow.visible=group.visible&&(light.uniforms.night.value>0||light.uniforms.after.value>.023)
   faces.visible=group.visible&&p.y<36&&Math.abs(p.x+29)<63&&Math.abs(p.z-71)<47
 }
}
