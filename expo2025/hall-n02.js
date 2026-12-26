// リングサイドマーケットプレイス東 C-105〜C-108 の内装。
// 大阪ハラルムガルEXPO2025店、PAULANER IMBISS、SOFRA produced by Mrs.Istanbul、景福宮。
import * as T from './lib/three.module.min.js'
import {access,local,roomAt,stores,world} from './hall-n02-plan.js'
import {builder,materials,press,shadows} from './hall-n02-kit.js'
import {openFront,fronts,braces} from './hall-n02-front.js'
import {furnish} from './hall-n02-furniture.js'
import {mughalPrints,paulanerPrints,palacePrints} from './hall-n02-prints.js'
import {mughal} from './hall-n02-mughal.js'
import {paulaner} from './hall-n02-paulaner.js'
import {sofra} from './hall-n02-sofra.js'
import {palace} from './hall-n02-palace.js'
export {access}
export function installHall({meshes,light,mobile}){
  const cut=openFront(meshes)
  // 店先の作りが変わっていた場合は、閉じた外観のまま何も足さない。
  if(!cut)return {floor(){},stats:()=>({opened:false})}
  const first=meshes.length,textures=[],loose=[]
  const drop=()=>{for(const t of textures)t.dispose();cut.close()}
  try{
    const mat=materials(light),{cue}=mat,solid=mat.solid(),shade=mat.shade(),rooms=stores.map(()=>({always:[],near:[]}))
    loose.push(solid,shade)
    const add=(geometry,material,name,list,order=0)=>{
      const m=geometry.isMesh?geometry:new T.Mesh(geometry,material)
      m.name='東市場・'+name;m.renderOrder=order;m.matrixAutoUpdate=false;m.updateMatrix()
      list?.push(m);loose.push(m);return m
    }
    const all=[],front=builder(),outer=builder(),fx=stores.map(()=>shadows()),panes=builder(),nets=builder()
    fronts(outer,front,panes,fx[0],mobile);braces(front)
    const chairs=furnish(()=>solid,mobile,{under(u,v,...q){fx[stores.findIndex(s=>u>s.l&&u<s.r)].under(u,v,...q)}})
    const sheetA=press(2048,mobile),sheetB=press(2048,mobile);sheetA.use('0')
    const ra=mughalPrints(sheetA);sheetA.use('1');const rb=paulanerPrints(sheetA);sheetB.use('3');const rc=palacePrints(sheetB)
    const parts=[[mughal,sheetA,ra],[paulaner,sheetA,rb],[sofra],[palace,sheetB,rc]]
    parts.forEach(([make,p,r],i)=>{
      const b=builder(),d=builder();p?.use(String(i))
      make({b,d,g:nets,fx:fx[i],p,r,mobile})
      const {always,near}=rooms[i],id=stores[i].id
      add(b.geometry(),solid,id+'・店内',always);if(d.faces)add(d.geometry(),solid,id+'・小物と灯り',near)
      chairs[i].forEach((m,k)=>add(m,null,id+(k?'・卓':'・椅子'),near));add(fx[i].geometry(),shade,id+'・足元',near,1)
    })
    const a=sheetA.finish(),b=sheetB.finish();textures.push(a.texture,b.texture)
    const pa=mat.print(a.texture),pb=mat.print(b.texture);loose.push(pa,pb)
    add(a['0'],pa,'C-105・掲示',rooms[0].always,2);add(a['1'],pa,'C-106・掲示',rooms[1].always,2);add(b['3'],pb,'C-108・掲示',rooms[3].always,2)
    const net=mat.glass();add(nets.geometry(),net,'C-106・天井の網',rooms[1].near,2)
    add(front.geometry(),solid,'店先の内側と戸',all);add(panes.geometry(),mat.glass(),'店先のガラス',all,3)
    // 外の方立と桟は、既存の店先と同じ計算で照らす。
    const og=outer.geometry(),source=cut.shop.geometry.attributes.venue,om=light.material(0,null,[1,1,1],true,true,1)
    if(cut.shop.material.fragmentShader)om.fragmentShader=cut.shop.material.fragmentShader
    if(source)og.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(og.attributes.position.count).fill(source.getX(0)),1))
    add(og,om,'店先の方立',all)
    for(const m of [...all,...rooms.flatMap(r=>[...r.always,...r.near])])meshes.push(m)
    // 店の中心と、小物を見せる距離。
    const center=stores.map(s=>world((s.l+s.r)/2,0,s.front-7)),reach=mobile?34:54
    let last
    return {
      floor:access,
      update(camera,seconds=0){
        const {x,y,z}=camera.position,[u,v]=local(x,z),inside=y<3.95?roomAt(u,v):-1
        const goal=inside>=0?1:0,step=last===undefined||seconds>.5?1:1-Math.exp(-Math.max(0,seconds)*5)
        cue.within.value+=(goal-cue.within.value)*step;if(Math.abs(goal-cue.within.value)<.004)cue.within.value=goal
        last=inside
        rooms.forEach((r,i)=>{
          const seen=inside<0||inside===i,near=seen&&Math.hypot(x-center[i][0],z-center[i][2])<reach
          for(const m of r.always)m.visible=seen
          for(const m of r.near)m.visible=near
        })
      },
      dispose:drop,
      stats:()=>({opened:true,cut:cut.counts,prints:[a.used,b.used],inside:last,triangles:meshes.slice(first).filter(m=>loose.includes(m)).reduce((s,m)=>s+m.geometry.index.count/3*(m.count??1),0)})
    }
  }catch(error){
    // 途中で止まったときは、足した面と開けた店先を元に戻す。
    for(const o of loose){o.geometry?.dispose();if(o.isMaterial)o.dispose()}
    meshes.length=first;drop();throw error
  }
}
