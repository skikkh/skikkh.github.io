// リングサイドマーケットプレイス西の隣棟。看板「世界最古のビール醸造所」の店（D-203・D-204）とピザ店、2階の外廊下、C棟1階のうどん店、1階の店先の取付け。
// D-205 の「遊んでい館？」は hall-n05.js が受け持つ。ここではその窓と戸だけを作る。
// 看板と外廊下は常に描き、店内と家具は近くにいる時だけ描く。離れるにつれ、窓の奥の灯りの面（far）へ溶かして替える。毎フレームの計算は距離の判定だけ。
import {builder,press,shadows} from './market-west-visit-kit.js'
import {FD,doors,cafeDoor,seats,udon} from './market-west-visit-brew-plan.js'
import {frontage,leakage,veil} from './market-west-visit-brew-light.js'
import {openBrew,brewShell,leaks} from './market-west-visit-brew-shell.js'
import {beerRoom,pizzaRoom,udonRoom} from './market-west-visit-brew-room.js'
import {furniture} from './market-west-visit-brew-furniture.js'
import {brewPrints,pizzaPrints,udonPrints} from './market-west-visit-brew-prints.js'
export function brew({meshes,light,mat,add,mobile,venue,far}){
  const opened=openBrew(meshes),ext=builder(),deck=builder(),hall=builder(),next=builder(),noodle=builder(),glass=builder(),fx=shadows(),p=press(2048,mobile),A=brewPrints(p),Z=pizzaPrints(p),low=press(1024,mobile),U=udonPrints(low)
  brewShell(ext,deck,glass,p,A,Z,{...U,press:low},mobile);const outer=p.cut(),shopfront=low.cut()
  beerRoom(hall,glass,p,A,fx,mobile);const inner=p.cut()
  pizzaRoom(next,glass,p,Z,fx,mobile);const sheet=p.finish(),ink=mat.print(sheet.texture)
  udonRoom(noodle,glass,low,U,fx,mobile);const slip=low.finish(),ink1=mat.print(slip.texture)
  const facade=add(ext.geometry(venue),venue===undefined?mat.solid():light.material(0,null,[1,1,1],true,true,3),'隣棟の外廊下の手すりと外壁')
  const porch=add(deck.geometry(),mat.solid(),'隣棟の外廊下の床・軒天・建具'),signs=add(outer,ink,'隣棟の看板と掲示',2),posters=add(shopfront,ink1,'うどん店の窓の札と品書き',2)
  const solid=mat.solid(),beer=add(hall.geometry(),solid,'醸造所の店内'),pizza=add(next.geometry(),solid,'ピザ店の店内'),shop=add(noodle.geometry(),solid,'うどん店の店内')
  const beerInk=add(inner,ink,'醸造所の文字と図',2),pizzaInk=add(sheet.geometry,ink,'ピザ店の文字と図',2),shopInk=add(slip.geometry,ink1,'うどん店の文字と図',2),ground=add(fx.geometry(),mat.shade(),'隣棟の家具の接地影',1),panes=add(glass.geometry(),mat.glass(),'隣棟のガラス',3)
  const front=opened.tex?add(opened.front,frontage(light,opened.tex),'隣棟の1階の店先'):null,spill=add(leaks(),leakage(light),'隣棟の店先から漏れる光',2)
  const kit=furniture(solid,mobile),sets=kit.meshes.map(m=>add(m,null,m.name.replace('西市場 ','')))
  const kegs=sets.find(m=>m.name.includes('樽')),benches=sets.filter(m=>kit.udon.includes(m)),tables=sets.filter(m=>m!==kegs&&!benches.includes(m))
  function update(s,y,t,at){
    const high=y>30?y-30:0,d=Math.hypot(Math.max(0,-39.5-s,s-26.3),Math.max(0,-24.1-t,t-12.5),high),limit=mobile?52:80,own=at==='醸'||at==='伊',near=d<limit,close=near&&(own||!at&&d<(mobile?20:42)),fade=veil(d,limit)
    // うどん店はC棟だけの距離で決める。2階の店内からは見えない。
    const d1=Math.hypot(Math.max(0,udon.l-s,s-udon.r),Math.max(0,udon.t-t,t-9),high),near1=d1<limit&&(!at||at==='う'),close1=near1&&(at==='う'||d1<(mobile?20:42))
    beer.visible=beerInk.visible=kegs.visible=near&&(!at||at==='醸');pizza.visible=pizzaInk.visible=near&&(!at||at==='伊');shop.visible=shopInk.visible=near1
    ground.visible=close||close1;for(const m of tables)m.visible=close;for(const m of benches)m.visible=close1
    far.set('醸',beer.visible?fade:1);far.set('伊',pizza.visible?fade:1);far.set('う',near1?veil(d1,limit):1)
    spill.visible=Math.max(light.uniforms.night.value,light.uniforms.after.value)>.02&&d<150
    if(close)kit.sort(s,t,y>FD-.5&&y<FD+4.5)
  }
  const faces=m=>m.geometry.index.count/3
  // 形・材質・画像は呼び出し側が片付ける。繰り返しの配置だけをここで返す。
  return {textures:[sheet.texture,slip.texture],update,dispose:kit.dispose,gates:[...[...doors,cafeDoor].map(d=>[d.m,d.t,.9,1]),[udon.door.m,udon.t,.95,0]],stats:()=>({opened:opened.counts,seats,chairs:kit.chairs,kegs:kit.kegs,facade:faces(facade),porch:faces(porch),beer:faces(beer),pizza:faces(pizza),udon:faces(shop),glass:faces(panes),prints:[signs,beerInk,pizzaInk,posters,shopInk].reduce((a,m)=>a+faces(m),0),front:front?front.geometry.attributes.position.count/3:0,furniture:Object.fromEntries(sets.map(m=>[m.name.replace('西市場 ',''),faces(m)+'×'+m.count]))})}
}
