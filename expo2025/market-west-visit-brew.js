// リングサイドマーケットプレイス西の隣棟。看板「世界最古のビール醸造所」の店とピザ店、2階の外廊下、1階の店先の取付け。
// 看板と外廊下は常に描き、店内と家具は近くにいる時だけ描く。毎フレームの計算は距離の判定だけ。
import {builder,press,shadows} from './market-west-visit-kit.js'
import {FD,BAND,doors,seats} from './market-west-visit-brew-plan.js'
import {frontage,leakage} from './market-west-visit-brew-light.js'
import {openBrew,brewShell,leaks} from './market-west-visit-brew-shell.js'
import {beerRoom,pizzaRoom} from './market-west-visit-brew-room.js'
import {furniture} from './market-west-visit-brew-furniture.js'
import {brewPrints,pizzaPrints} from './market-west-visit-brew-prints.js'
export function brew({meshes,light,mat,add,mobile,venue}){
  const opened=openBrew(meshes),ext=builder(),deck=builder(),hall=builder(),next=builder(),glass=builder(),fx=shadows(),p=press(2048,mobile),A=brewPrints(p),Z=pizzaPrints(p)
  brewShell(ext,deck,glass,p,A,Z,mobile);const outer=p.cut()
  beerRoom(hall,glass,p,A,fx,mobile);const inner=p.cut()
  pizzaRoom(next,glass,p,Z,fx,mobile);const sheet=p.finish(),ink=mat.print(sheet.texture)
  const facade=add(ext.geometry(venue),venue===undefined?mat.solid():light.material(0,null,[1,1,1],true,true,3),'隣棟の外廊下の手すりと外壁')
  const porch=add(deck.geometry(),mat.solid(),'隣棟の外廊下の床・軒天・建具'),signs=add(outer,ink,'隣棟の看板と掲示',2)
  const solid=mat.solid(),beer=add(hall.geometry(),solid,'醸造所の店内'),pizza=add(next.geometry(),solid,'ピザ店の店内')
  const beerInk=add(inner,ink,'醸造所の文字と図',2),pizzaInk=add(sheet.geometry,ink,'ピザ店の文字と図',2),ground=add(fx.geometry(),mat.shade(),'隣棟の家具の接地影',1),panes=add(glass.geometry(),mat.glass(),'隣棟のガラス',3)
  const front=opened.tex?add(opened.front,frontage(light,opened.tex),'隣棟の1階の店先'):null,spill=add(leaks(),leakage(light),'隣棟の店先から漏れる光',2)
  const kit=furniture(solid,mobile),sets=kit.meshes.map(m=>add(m,null,m.name.replace('西市場 ','')))
  // 遠くから見る時の窓の奥。灯りの点いた天井寄りと、卓の並ぶ下半分。
  const far=builder();for(const [a,b] of [[[-9.42,-13],[4.0,-13]],[[3.7,-13.3],[3.7,-8]],[[4.09,-7.6],[23.4,-7.6]],[[-18.4,-18.1],[-12.5,-18.1]]]){const q=(l,h,c)=>far.quad([a[0],l,a[1]],[b[0],l,b[1]],[b[0],h,b[1]],[a[0],h,a[1]],c);q(FD,FD+1.05,0x857663);q(FD+1.05,BAND,0xc3bba8)}
  const cover=add(far.geometry(),solid,'隣棟の遠景の窓の奥');cover.visible=false
  const kegs=sets.find(m=>m.name.includes('樽')),tables=sets.filter(m=>m!==kegs)
  function update(s,y,t,at){
    const d=Math.hypot(Math.max(0,-18.5-s,s-26.3),Math.max(0,-21.5-t,t-12.5),y>30?y-30:0),own=at==='醸'||at==='伊',near=d<(mobile?52:80)&&(!at||own),close=near&&(own||d<(mobile?20:42))
    beer.visible=beerInk.visible=kegs.visible=near&&at!=='伊';pizza.visible=pizzaInk.visible=near&&at!=='醸'
    ground.visible=close;panes.visible=d<(mobile?70:120);cover.visible=!near&&!at;for(const m of tables)m.visible=close
    spill.visible=light.uniforms.night.value>.02&&d<150
    if(close)kit.sort(s,t,y>FD-.5&&y<FD+4.5)
  }
  const faces=m=>m.geometry.index.count/3
  // 形・材質・画像は呼び出し側が片付ける。繰り返しの配置だけをここで返す。
  return {texture:sheet.texture,update,dispose:kit.dispose,gates:doors.map(d=>[d.m,d.t,.9,1]),stats:()=>({opened:opened.counts,seats,chairs:kit.chairs,kegs:kit.kegs,facade:faces(facade),porch:faces(porch),beer:faces(beer),pizza:faces(pizza),glass:faces(panes),prints:faces(signs)+faces(beerInk)+faces(pizzaInk),front:front?front.geometry.attributes.position.count/3:0,furniture:Object.fromEntries(sets.map(m=>[m.name.replace('西市場 ',''),faces(m)+'×'+m.count]))})}
}
