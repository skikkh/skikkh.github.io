// N05 リングサイドマーケットプレイス西の2階。SOLEIL EXPO2025 STORE（D-202）、「遊んでい館？」と館内の Q CAFE（D-205）、西の外階段から既存の外廊下へ続く通路。
// 既存の躯体は塞いだ面の2階の高さだけを切り抜き、1階・隣の店・既存の階段と外廊下は変えない。間のビール店（D-203・D-204）は market-west-visit-brew.js が作る。
import {builder,materials,press,shadows} from './market-west-visit-kit.js'
import {names} from './market-west-visit-deck.js'
import {roomAt as brewRoom} from './market-west-visit-brew-plan.js'
import {T} from './hall-n05-kit.js'
import {FD,TOP,plan,access,roomAt,doors,market,cafeDoor,tables,chairs} from './hall-n05-plan.js'
import {carve,outside} from './hall-n05-shell.js'
import {prints} from './hall-n05-prints.js'
import {playShell,playRoom,playSets} from './hall-n05-play.js'
import {soleilShell,soleilRoom,soleilSets} from './hall-n05-soleil.js'
// 戸口の前後1.1m。隣の店の戸も含め、両方の館で同じ明るさへ慣らす。
const gates=[...doors.map(d=>({m:d.m,e:d.e,n:d.n})),...[...market,cafeDoor].map(d=>({m:[d.m,d.t],e:[1,0],n:[0,-1]}))]
export function installHall({meshes,light,mobile}){
  const mat=materials(light),own=[],block=meshes.find(m=>m.userData?.label===names.block),venue=block?.geometry.attributes.venue?.getX(0)
  const add=(o,m,name,order)=>{if(!o.isMesh){o=new T.Mesh(o,m);o.name='西市場 '+name}o.matrixAutoUpdate=false;o.updateMatrix();if(order)o.renderOrder=order;meshes.push(o);own.push(o);return o}
  const opened=carve(block)
  const ext=builder(),porch=builder(),glass=builder(),far={遊:builder(),陽:builder()},near={遊:builder(),陽:builder()},panes={遊:builder(),陽:builder()},fx={遊:shadows(),陽:shadows()}
  outside(ext,porch,glass,mobile);playShell(far.遊,mobile);soleilShell(far.陽,mobile)
  const p=press(2048,mobile),A=prints(p)
  playRoom(near.遊,panes.遊,p,A,fx.遊,mobile)
  // 戸の右の窓に貼られた品書き。外から読め、店内からは白い台紙に見える。戸の上に札は写らない。
  const [l,r,t,y0,y1]=[7.12,7.82,cafeDoor.t,FD+.80,FD+1.92];p.hang(A.qmenu,[l,t],[r,t],y0,y1,.022,.25);porch.quad([r,y0,t-.012],[l,y0,t-.012],[l,y1,t-.012],[r,y1,t-.012],0xeeeef0)
  const inkP=p.cut();soleilRoom(near.陽,panes.陽,p,A,fx.陽,mobile);const sheet=p.finish()
  const solid=mat.solid(),ink=mat.print(sheet.texture),pane=mat.glass(),shade=mat.shade()
  add(ext.geometry(venue),venue===undefined?solid:light.material(0,null,[1,1,1],true,true,3),'西端の外廊下の手すりと外壁');add(porch.geometry(),solid,'西端の外廊下の床・軒天・建具');add(glass.geometry(),pane,'西端の建具のガラス',3)
  // 床・壁・天井・注文台は近景の間ずっと描き、離れても窓の奥を暗い箱にしない。小物と家具だけを距離で外す。
  const rooms={};for(const k of ['遊','陽']){
    const name=k==='遊'?'遊んでい館':'ソレイユ',base=add(far[k].geometry(),solid,name+'の店内')
    const fine=[add(near[k].geometry(),solid,name+'の什器'),add(panes[k].geometry(),pane,name+'の硝子の箱',3),add(k==='遊'?inkP:sheet.geometry,ink,name+'の文字と図',2),add(fx[k].geometry(),shade,name+'の接地影',1)]
    const sets=(k==='遊'?playSets:soleilSets)(solid,mobile).map(m=>add(m));rooms[k]={base,fine,sets}
  }
  const limit=mobile?46:76,close=mobile?30:52
  const span={遊:[-8.4,8.3,-13.4,9.2],陽:[-63.8,-39.5,-28.6,-9.4]}
  let within=null
  function update(camera){
    const {x,y,z}=camera.position,[s,t]=plan(x,z),at=roomAt(s,y,t),other=!at&&brewRoom(s,y,t),high=y>30?y-30:0
    const target=at||other?1:.9*Math.max(0,...gates.map(d=>{const u=(s-d.m[0])*d.e[0]+(t-d.m[1])*d.e[1],v=(s-d.m[0])*d.n[0]+(t-d.m[1])*d.n[1];return y>5&&y<TOP&&Math.abs(u)<.9?1-Math.abs(v)/1.1:0}))
    within=within===null?target:within+(target-within)*.12;mat.cue.within.value=within
    for(const k in rooms){
      const [l,r,a,b]=span[k],d=Math.hypot(Math.max(0,l-s,s-r),Math.max(0,a-t,t-b),high),R=rooms[k],show=!other&&(!at||at===k)
      // 隣の店の窓越しに見えることがあるため、床と壁は、見通しのない部屋にいる時だけ外す。
      R.base.visible=!at||at===k;for(const m of R.fine)m.visible=show&&d<limit;for(const m of R.sets)m.visible=show&&d<(at===k?limit:close)
    }
  }
  // 形と材質は呼び出し側が片付ける。ここでは版面の画像と、繰り返しの配置だけを返す。
  function dispose(){sheet.texture.dispose();for(const k in rooms)for(const m of rooms[k].sets)m.dispose()}
  const faces=m=>m.geometry.index.count/3*(m.isInstancedMesh?m.count:1)
  return {floor:access,update,dispose,stats:()=>({opened,seats:chairs.length,tables:tables.length,faces:Object.fromEntries(own.map(m=>[m.name.replace('西市場 ',''),faces(m)])),total:own.reduce((a,m)=>a+faces(m),0),draws:own.length})}
}
