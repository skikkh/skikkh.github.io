// らぽっぽファームの入口まわりの自立看板。立て看板、献立の画架、出口専用の札。
import {F,TREAD,SKIN,board,easel,exits} from './hall-b18-1-plan.js'
import {K} from './hall-b18-1-kit.js'
import {R} from './hall-b18-1-print.js'

const PINE=0xd3a763,CHROME=0xb9bcbe
export function signs(b){
  // 立て看板。丸い台座の支柱に、下端を手前へ出して掛ける。
  b.at([board.u,F+SKIN,board.v],board.turn,()=>{
    b.lathe(K.metal,0x3b3c3f,[0,0,-.03],[[.25,0],[.25,.012],[.12,.05],[.04,.075],[0,.08]],24)
    b.pipe(K.metal,CHROME,[[0,.07,-.05],[0,1.74,-.09]],.016,8);b.pipe(K.metal,CHROME,[[-.34,1.72,-.075],[.34,1.72,-.075]],.009,5)
    const w=.37,q=[[-w,.12,.05],[w,.12,.05],[w,1.84,-.06],[-w,1.84,-.06]]
    b.print(q,R.board);b.face(K.paint,0xe6e1d8,q.map(([x,y,z])=>[x,y,z-.006]).reverse())
    for(const x of [-w,w])b.pipe(K.metal,CHROME,[[x,.12,.046],[x,1.84,-.064]],.006,4)
  })
  // 木の画架と甘い物の献立
  b.at([easel.u,TREAD+SKIN,easel.v],.1,()=>{
    for(const s of [-1,1])b.pipe(K.woodY,PINE,[[s*.27,0,.13],[s*.05,1.16,-.05]],.017,4)
    b.pipe(K.woodY,PINE,[[0,0,-.24],[0,1.18,-.06]],.015,4)
    b.box(K.woodV,PINE,-.34,.34,.33,.365,.03,.115);b.box(K.woodY,PINE,-.03,.03,.99,1.12,-.05,-.01);b.box(K.woodV,PINE,-.2,.2,.2,.225,.06,.085)
    const w=.43,q=[[-w,.367,.1],[w,.367,.1],[w,.922,.012],[-w,.922,.012]]
    b.print(q,R.sweets);b.face(K.paint,0xe9e6de,q.map(([x,y,z])=>[x,y,z-.006]).reverse())
  })
  // 出口専用の札。会場の通路側から読む。
  exits.forEach(([u,v],i)=>b.at([u,F+SKIN,v],i?-.08:.1,()=>{
    b.lathe(K.metal,CHROME,[0,0,0],[[.15,0],[.15,.01],[.05,.03],[.02,.045]],20);b.pipe(K.metal,CHROME,[[0,.04,0],[0,.98,0]],.017,8)
    const w=.125,q=z=>[[-w,.8,z],[w,.8,z],[w,1.15,z],[-w,1.15,z]]
    b.box(K.paint,0xe9e6de,-w-.004,w+.004,.796,1.154,.017,.027);b.print(q(.029),R.exit);const p=q(.015);b.print([p[1],p[0],p[3],p[2]],R.exit)
  }))
}
