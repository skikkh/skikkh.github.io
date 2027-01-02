// ウォータープラザマーケットプレイス東。1階の入口から階段で2階のフードコートとテラスへ歩ける。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {builder,geometry,materials,carve,DOORS,WARM} from './water-east-visit-kit.js'
import {atlas} from './water-east-visit-print.js'
import {lobby,hall,facade,tableShape,chairShape,placing} from './water-east-visit-court.js'
import {cafeRoom,mareRoom,giftRoom,shopFront,cafeTable,mareTable,cafeChair,mareChair} from './water-east-visit-shops.js'
import {plaza,benchShape,railing,roofTop,panes} from './water-east-visit-plaza.js'
import {eastToiletWall} from './ext-w-gate-toilets.js'
import {eastBoards,upperBoard} from './ext-w-water-east-boards.js'
import {bank,banners} from './water-east-visit-shore.js'
import {groundLevel,yardHeight,cafeTables,mareTables,benches,cafe,mare,gift} from './water-east-visit-ground-plan.js'
import {court as court2,inside,level,walls,doors,doorSide,tables,chairs,terraceTables,toWorld,toPlan,F1,F2,west1,west2,core} from './water-east-visit-plan.js'
const label='3-61-0'
// 既存外壁のうち、立体の窓に替える範囲。[壁, 始点, 終点, 下端, 上端]
const holes=[['C',0,9.975,-.04,3.041],['X7',24.76,32.6,-.04,3.041],['X7',25.31,32.6,4.17,7.23],['Y5',-.02,33.25,4.17,7.23],['B',7.4,25.93,4.17,7.23],['A',-.03,26.68,4.17,7.23],
 ['C',20.885,27.9,-.04,3.041],['B',-.02,25.93,-.04,3.041],['A',-.03,26.68,-.04,3.041],['X7',5.47,12.2,-.04,3.041],
 ...panes.flatMap(([w,l,r])=>[.5,.55].map(d=>[w,l-.01,r+.01,4.17,5.31,d]))]
const order=['main','east','west','food','foodB','mare','shop']
function openings(){
 return holes.map(([n,l,r,b,t,d=0])=>{const w=walls[n],[ax,az]=toWorld(...w.a),[bx,bz]=toWorld(...w.b);const p=(bx-ax)/w.length,q=(bz-az)/w.length;return {at:[ax+q*d,az-p*d],dir:[p,q],l,r,b,t,tol:d?.02:.03}})
}
export function installHall({meshes,light,mobile,terrainMap}){
 const shell=meshes.find(m=>m.userData.label===label),cut=carve(shell,openings())
 if(!cut)throw Error('東水辺の外壁が見つかりません')
 const page=atlas(mobile),mat=materials(light,page.tex),parts=[],made=[]
 const put=(b,glass,name)=>{
  if(!b.i.length)return
  const m=new T.Mesh(geometry(b),glass?mat.clear:mat.solid)
  m.name='東水辺 '+name;m.userData.hall='B61-0';if(glass)m.renderOrder=2
  parts.push(m);meshes.push(m);return m
 }
 const both=(name,draw)=>{const k=builder(page.cells);draw(k);const m=put(k.solid,false,name);put(k.clear,true,name+'の透ける面');return m}
 const field=(x,z)=>{const y=terrainMap?.ground?.(x,z);return Number.isFinite(y)?y:0},ground=(x,z)=>yardHeight(x,z,field)
 const warm=draw=>k=>k.zoned(WARM,()=>draw(k))
 both('外の窓とテラス',k=>{facade(k);eastToiletWall(k);shopFront(k);railing(k);roofTop(k);banners(k)});both('階段と通路',lobby);{const m=eastBoards(light,toWorld,west1,23.72,F1);parts.push(m);meshes.push(m)};const stores=parts.length;both('醗酵食堂',warm(cafeRoom));both('MARE',mareRoom);both('felissimore',giftRoom);const below=parts.slice(stores);const yard=both('広場の日傘と岸',k=>{plaza(k,ground);bank(k)});const upper=parts.length,court=both('2階フードコート',hall);{const m=upperBoard(light,toWorld,west2,core.wc[0],F2);parts.push(m);meshes.push(m)}const above=parts.slice(upper)
 const seats=(name,shape,list,host=yard)=>{
  const k=builder(page.cells);shape(k)
  for(const [b,glass] of [[k.solid,false],[k.clear,true]]){
   if(!b.i.length)continue
   const m=new T.InstancedMesh(geometry(b),glass?mat.clear:mat.solid,list.length)
   list.forEach((x,i)=>m.setMatrixAt(i,x));m.instanceMatrix.needsUpdate=true;m.name='東水辺 '+name;m.frustumCulled=false;m.userData.floor=name.startsWith('食堂')||name.startsWith('MARE')?1:name.startsWith('広場')?0:2;if(glass)m.renderOrder=1
   attachDetail(host,m);made.push(m)
  }
 }
 seats('食卓',tableShape,[...tables.map(([u,v])=>placing(u,F2,v)),...terraceTables.map(([u,v])=>placing(u,F2,v,Math.PI/2))])
 seats('椅子',chairShape,[...chairs.map(([u,v,s])=>placing(u,F2,v,s>0?Math.PI:0)),...terraceTables.flatMap(([u,v])=>[[-.86,0],[.86,Math.PI]].map(([a,t])=>placing(u+a,F2,v,t)))])
 // 1階の店と広場
 const flat=(u,v,t=0)=>placing(u,F1,v,t),sides=(list,a,b)=>list.flatMap(([u,v])=>[[-1,0],[1,Math.PI]].flatMap(([s,t])=>b.map(d=>flat(u+s*a,v+d,t))))
 seats('食堂の卓',warm(cafeTable),cafeTables.map(([u,v])=>flat(u,v,Math.PI/2)));seats('食堂の椅子',warm(cafeChair),sides(cafeTables,.6,[-.3,.3]))
 seats('MAREの卓',mareTable,mareTables.map(([u,v])=>flat(u,v)))
 const chairsM=sides(mareTables,.56,[0]);seats('MAREの白い椅子',mareChair(0xeeece6),chairsM.filter((_,i)=>(i*7+(i>>2))%5<3));seats('MAREの青緑の椅子',mareChair(0x2f9d94),chairsM.filter((_,i)=>(i*7+(i>>2))%5>=3))
 seats('広場の食卓',benchShape,benches.map(([u,v,t])=>placing(u,ground(...toWorld(u,v)),v,t)),yard)
 // 自動扉。人が近づいたら左右へ引く
 const slides=mat.uniforms.slides.value,open=new Float64Array(DOORS),dirs=order.map(n=>{const w=walls[doors[n].wall],[ax,az]=toWorld(...w.a),[bx,bz]=toWorld(...w.b);return new T.Vector3((bx-ax)/w.length,0,(bz-az)/w.length)})
 let before=null
 return {
  floor(x,z,eye){const h=ground(x,z),y=groundLevel(x,z,eye,h);return y===undefined?level(x,z,eye,h):y},
  update(camera,seconds){
   const {x,y,z}=camera.position,dt=before===null?1:Math.max(0,Math.min(.1,seconds-before));before=seconds
   order.forEach((n,i)=>{
    const [a,d]=doorSide(n,x,z),up=n==='east'||n==='west',near=Math.abs(a)<doors[n].half+1.2&&Math.abs(d)<2.7&&(y>F2)===up
    const goal=near?doors[n].half-.09:0,step=dt*1.15;open[i+1]+=Math.max(-step,Math.min(step,goal-open[i+1]));slides[i+1].copy(dirs[i]).multiplyScalar(open[i+1])
   })
   const far=(x-153)**2+(z-229)**2>9000;// 隠れている階は描かない。上は2階の広間、下は三つの店の中にいるときだけ切り替える
   const [u,v]=toPlan(x,z),up=y>F2+.6&&y<8&&inside(court2,u,v),down=y<3&&[cafe,mare,gift].some(q=>inside(q,u,v))
   for(const m of below)m.visible=!up;for(const m of above)m.visible=!down
   for(const m of made)m.visible=!far&&!(up&&m.userData.floor===1)&&!(down&&m.userData.floor===2)
  },
  dispose(){for(const m of made)m.dispose();page.tex.dispose();if(page.tex.image)page.tex.image.width=page.tex.image.height=1},
  parts,cut,plan:toPlan
 }
}
