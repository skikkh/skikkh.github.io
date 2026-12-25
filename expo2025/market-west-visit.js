// リングサイドマーケットプレイス西 AFRICAN FOOD&GOODS棟（3-0・120）と隣の飲食棟。
// 外の本階段から2階のデッキ・PANAF' の客席・舞台、1階の2店までを、一続きに歩ける実構造にする。
// 共有ファイルの既存メッシュは読み込み後に該当面だけをつぶし、階段・看板・立体文字・屋外席・北面は触らない。
import * as T from './lib/three.module.min.js'
import {access as inner,plan,F1,F2,HEAD,SOFFIT,deck,door,shopDoors,kyo} from './market-west-visit-plan.js'
import {builder,materials,press,shadows,K} from './market-west-visit-kit.js'
import {openShell,outside,names} from './market-west-visit-deck.js'
import {dining} from './market-west-visit-panaf.js'
import {star,animate,ramen} from './market-west-visit-shops.js'
import {upperPrints,lowerPrints} from './market-west-visit-prints.js'
import {kyoto,tsukumo,kyotoPrints} from './market-west-visit-kyoto.js'
import {brew} from './market-west-visit-brew.js'
import {accessBrew,roomAt} from './market-west-visit-brew-plan.js'
// 隣棟の外廊下と店を先に見て、範囲の外は既存の判定へ渡す。
export const access=(x,z,eye)=>{const [s,t]=plan(x,z);return accessBrew(s,t,eye)??inner(x,z,eye)}
export function installHall({meshes,light,mobile}){
  const mat=materials(light),own=[],textures=[],opened=openShell(meshes)
  // 繰り返しの家具は組み立て済みのメッシュを受け取る。
  const add=(g,m,name,order)=>{const o=g.isMesh?g:new T.Mesh(g,m);o.name='西市場 '+name;o.matrixAutoUpdate=false;if(order)o.renderOrder=order;meshes.push(o);own.push(o);return o}
  const ext=builder(),room=builder(),upper=builder(),lower=builder(),next=builder(),glass=builder(),fx=shadows()
  const up=press(2048,mobile),down=press(2048,mobile),side=press(2048,mobile),A=upperPrints(up),B=lowerPrints(down),C=kyotoPrints(side)
  outside(ext,room,glass,mobile)
  dining(T,upper,glass,up,A,fx,mobile);ramen(upper,up,A,fx,mobile)
  star(lower,down,B,fx,mobile);animate(lower,down,B,fx,mobile)
  kyoto(next,side,C,fx,mobile);tsukumo(next,side,C,fx,mobile)
  // 通路口の右の案内表示。
  side.hang(C.pict[0],[50.7,deck.front-.014],[51.02,deck.front-.014],2.06,2.38,.006);side.hang(C.pict[1],[50.7,deck.front-.014],[51.02,deck.front-.014],1.64,2.02,.006)
  // 入口の両脇の品書きと西の窓の絵。内側からも読める。
  up.both(A.savanna,[47.13,.03],[48.07,.03],F2+.13,F2+2.28,.008);up.both(A.posterL,[48.19,.03],[49.12,.03],F2+.13,F2+2.28,.008);up.both(A.posterR,[51.38,.03],[52.3,.03],F2+.13,F2+2.28,.008)
  // 窓に貼られた既存の看板の裏。店内側は白い台紙に見える。
  for(const [l,r,a,b] of [[69.322,69.9,1.141,2.076],[69.136,70.005,.863,1.092],[70.12,71.068,.283,1.537],[71.219,72.015,.235,2.326],[72.255,72.896,1.331,2.065]])lower.quad([r,a,.02],[l,a,.02],[l,b,.02],[r,b,.02],0xe9e9ea)
  // 外の部材は、既存の正面と同じ材質・建物番号で照らす。
  const shell=meshes.find(m=>m.name===names.shell),venue=shell?.geometry.attributes.venue?.getX(0)
  const facade=add(ext.geometry(venue??0),shell?light.material(0,null,[1,1,1],true,true,3):mat.solid(),'デッキ・手すり・建具')
  const porch=add(room.geometry(),mat.solid(),'デッキの床と軒天'),hall=add(upper.geometry(),mat.solid(),'2階の店内'),shops=add(lower.geometry(),mat.solid(),'1階の店内'),street=add(next.geometry(),mat.solid(),'京の小路の店内')
  const ground=add(fx.geometry(),mat.shade(),'什器の接地影',1)
  const s1=up.finish(),s2=down.finish(),s3=side.finish();textures.push(s1.texture,s2.texture,s3.texture)
  const p1=add(s1.geometry,mat.print(s1.texture),'2階の文字と図',2),p2=add(s2.geometry,mat.print(s2.texture),'1階の文字と図',2),p3=add(s3.geometry,mat.print(s3.texture),'京の小路の文字と図',2)
  const panes=add(glass.geometry(),mat.glass(),'建具のガラス',3)
  // 遠くから見る時だけ、窓の奥を暗い面で受ける。
  const far=builder();far.quad([53.97,5.4,.3],[80.4,5.4,.3],[80.4,8.7,.3],[53.97,8.7,.3],0x3a4148);far.quad([64.9,.1,.3],[80.4,.1,.3],[80.4,3.3,.3],[64.9,3.3,.3],0x34383d);far.quad([46.4,F2,.3],[53.1,F2,.3],[53.1,HEAD,.3],[46.4,HEAD,.3],0x3a4148);far.quad([deck.west,F2,deck.ramen+.3],[deck.turn,F2,deck.ramen+.3],[deck.turn,HEAD,deck.ramen+.3],[deck.west,HEAD,deck.ramen+.3],0x33373c);far.quad([kyo.l,.1,kyo.front+.3],[kyo.r,.1,kyo.front+.3],[kyo.r,3,kyo.front+.3],[kyo.l,3,kyo.front+.3],0x3f4246)
  // 西隣の棟。外廊下・醸造所の店・ピザ店・1階の店先。
  const west=brew({meshes,light,mat,add,mobile,venue:shell?venue??0:undefined});textures.push(west.texture)
  const cover=add(far.geometry(),mat.solid(),'遠景の窓の奥');cover.visible=false
  for(const o of own)o.updateMatrix()
  // どの部屋の中か。店内では、壁の向こうの部屋を描かない。
  const zone=(s,y,t)=>s<26.3?roomAt(s,y,t):y>4.9&&y<9.4?(s>deck.turn&&s<80.4&&t>.02&&t<9.6||s<deck.turn&&s>deck.west&&t>deck.ramen&&t<6.2?'上':''):y>5.2?'':s>64.8&&s<80.5&&t>.02&&t<10.7?'店':s>31.3&&s<40.15&&t>kyo.front+.02&&t<9?'京':''
  // 西から見る時、C棟の躯体が京の小路の正面（s 31.3〜40.5）を完全に隠すか。視線が C棟の東の角のどちら側を通るかで決まる。
  const masked=(s,y,t)=>{const f=(26.3-s)/(kyo.r+.35-s);return s<22&&t+(kyo.front-t)*f>-10.7&&y+(3.3-y)*f<5.3}
  // 戸口。[中心, 建具の線, 開きの半分, 2階か]
  const gates=[[door.m,0,1.3,1],[shopDoors[0].m,0,1.2,0],[75.8,0,.8,0],[kyo.door.m,kyo.front,1.2,0],...west.gates]
  let within=null
  function update(camera){
    const {x,y,z}=camera.position,[s,t]=plan(x,z),d=Math.hypot(Math.max(0,31-s,s-80),Math.max(0,-t-5,t-10),y>30?y-30:0),at=zone(s,y,t)
    const target=at?1:.9*Math.max(0,...gates.map(([a,b,w,up])=>(y>5)===!!up&&Math.abs(s-a)<w?1-Math.abs(t-b)/1.1:0))
    within=within===null?target:within+(target-within)*.12;mat.cue.within.value=within
    const near=d<(mobile?62:88);ground.visible=near;cover.visible=!near
    west.update(s,y,t,at)
    for(const [list,k] of [[[hall,p1],'上'],[[shops,p2],'店'],[[street,p3],'京']])for(const o of list)o.visible=near&&(!at||at===k)&&!(k==='京'&&masked(s,y,t))
  }
  function dispose(){for(const t of textures)t.dispose();west.dispose()}
  return {floor:access,update,dispose,stats:()=>({opened,west:west.stats(),facade:facade.geometry.index.count/3,porch:porch.geometry.index.count/3,upper:upper.faces,lower:lower.faces,next:next.faces,glass:panes.geometry.index.count/3,prints:(s1.geometry.index.count+s2.geometry.index.count+s3.geometry.index.count)/3})}
}
