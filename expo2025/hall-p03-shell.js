// P03 の床・天井・外周壁・戸・吊り看板。会期中の館内写真(2025-07〜10)の見え方に合わせる。
// 梁・柱・照明の位置は、写真で数えた間隔を区画の割付に合わせた推定。
import {K} from './hall-p03-kit.js'
import {wide,deep,rear,level,gates,shut,bay,cuts,eastFace,westFace,backFace,backEnd,nations,rooms,islands,corners,stage,extinguishers,aed,pin,smooth} from './hall-p03-plan.js'

const iron=0x2c2f33,wallTone=0x3f4246,duct=0xcfc9bb
export function shell(k,p){
 const {part,box,wall,poly,rod,cyl,print,block,round,mobile}=k
 const W=wide-.28,D=deep-.28
 part('床と外周')
 // 磨いた明るい床。館内全体を 6m 角に分け、遠くの陰影の補間を保つ。
 for(let u=.2;u<W;u+=6.26)for(let d=0;d<rear;d+=6){
  const a=Math.min(W+.08,u+6.26),b=Math.min(rear,d+6)
  poly([[u,level,d],[a,level,d],[a,level,b],[u,level,b]],0xc6c2ba,K.floor)
 }
 // 戸の下枠から外の舗装へ渡す金物
 for(const g of gates)poly([[g.a,level,0],[g.b,level,0],[g.b,.012,-.34],[g.a,.012,-.34]],0x85898d,K.metal)
 // 正面の内側。ガラス面と戸の抜けを残す
 const y1=6.96,f=.45
 const open=[...gates.map(g=>[g.a-.06,g.b+.06,3]),[bay[0],bay[1],3.02]].sort((a,b)=>a[0]-b[0])
 let u=.2
 for(const [a,b,h] of open){wall(u,f,a,f,0,y1,.06,wallTone);wall(a,f,b,f,h,y1,.06,wallTone,K.paint,false);u=b}
 wall(u,f,W+.08,f,0,y1,.06,wallTone)
 // 開口の見込み。壁の芯から外の戸枠まで
 for(const [a,b,h] of open){for(const x of [a,b])box(x,.2,0,.06,.46,h,0x4a4d52);box((a+b)/2,.2,h-.04,b-a,.46,.06,0x4a4d52)}
 k.solids.push({a:[.2,.2],b:[gates[1].a-.06,.2],h:.25},{a:[gates[1].b+.06,.2],b:[gates[0].a-.06,.2],h:.25},{a:[gates[0].b+.06,.2],b:[W,.2],h:.25})
 // 閉じた避難口の内面
 for(const x of shut){
  box(x,f+.045,0,1.72,.03,3.02,0x53565b)
  for(const s of [-1,1]){box(x+s*.4,f+.07,.03,.77,.03,2.9,0x474a4f);rod([x+s*.09,.86,f+.11],[x+s*.09,1.2,f+.11],.014,0xa9adb1);box(x+s*.2,f+.088,.62,.1,.012,.44,0x5f7482,K.lamp)}
 }
 // ガラスの内側の白い方立
 for(let i=0;i<=20;i++)box(bay[0]+(bay[1]-bay[0])*i/20,.36,.03,.045,.09,2.96,0xd7dadd)
 wall(.23,.2,.23,rear,0,y1,.06,wallTone);wall(W,.2,W,rear,0,y1,.06,wallTone)
 // 奥の間仕切り。便所の入口2か所とファンクションスペースの戸
 const holes=[[63.35,65.2],[58.4,59.9]]
 u=W
 for(const [a,b] of holes){wall(u,rear,b,rear,0,y1,.12,0x484b4f);wall(b,rear,a,rear,2.5,y1,.12,0x484b4f,K.paint,false);u=a}
 wall(u,rear,.23,rear,0,y1,.12,0x484b4f)
 for(const [a,b] of holes){
  // 視線を切る壁まで。内部は立ち入り範囲の確認ができないため作らない。
  for(const x of [a,b])wall(x,rear,x,rear+1.5,0,2.5,.08,0x6a6d70);wall(a,rear+1.5,b,rear+1.5,0,2.5,.08,0x8b8d8f)
  poly([[a,level,rear],[b,level,rear],[b,level,rear+1.5],[a,level,rear+1.5]],0x9b9995,K.floor);poly([[a,2.5,rear],[b,2.5,rear],[b,2.5,rear+1.5],[a,2.5,rear+1.5]],0xb9b9b6)
  k.solids.push({a:[a,rear+.3],b:[b,rear+.3],h:.3})
 }
 print('n_wc',[60.3,rear-.07],[62.9,rear-.07],2.55,3.2)
 for(const x of [45.6,32.2]){box(x,rear-.075,.03,1.8,.03,2.3,0x5a5d61);for(const s of [-1,1])rod([x+s*.08,.95,rear-.12],[x+s*.08,1.2,rear-.12],.014,steelLight);print('n_exit',[x-.3,rear-.09],[x+.3,rear-.09],2.5,2.8,{lit:true})}
 print('n_function',[37.8,rear-.07],[40.2,rear-.07],1.7,2.58)
 for(const g of gates){const x=g.u;box(x,f+.1,3.26,.7,.08,.36,0xdfe4e0);print('n_exit',[x+.32,f+.15],[x-.32,f+.15],3.28,3.6,{lit:true})}

 part('天井')
 // 折板屋根と鋼の架構
 poly([[.2,7.28,.1],[W,7.28,.1],[W,7.28,rear],[.2,7.28,rear]],0xb8ae9f,K.deck)
 const frames=[.6,westFace+.02,19.1,29.6,39.9,50.4,eastFace-.02,W-.4],rows=cuts.east
 for(const x of frames)box(x,rear/2,6.28,.26,rear-.6,.5,iron,K.metal)
 for(const d of [.75,...rows])box(wide/2,d,6.5,W-.4,.16,.32,iron,K.metal)
 for(let i=0;i<(mobile?22:41);i++)box(1.4+i*(mobile?3.4:1.81),rear/2,6.9,.07,rear-.6,.16,0x3a3d41,K.metal)
 // 筋交いの丸鋼
 for(let i=0;i<frames.length-1;i++)for(let j=0;j<rows.length-1;j+=mobile?2:1){
  const a=frames[i],b=frames[i+1],c=rows[j],e=rows[j+1]
  rod([a,6.72,c],[b,6.72,e],.011,0xb8bcc0,K.metal,3);rod([b,6.72,c],[a,6.72,e],.011,0xb8bcc0,K.metal,3)
 }
 // 柱。区画の境ごとの黒い角柱
 const posts=[]
 for(const d of cuts.east)posts.push([eastFace-.16,d]);for(const d of cuts.west)posts.push([westFace+.16,d])
 for(const x of cuts.back)posts.push([x,backFace-.16])
 for(const [x,d] of posts){box(x,d,0,.2,.2,6.6,iron,K.metal);block(x,d,.2,.2)}
 // 断熱材で覆った2本のダクトと吹出口
 for(const d of [3.25,28.1]){
  box(wide/2,d,5.36,W-2,.92,.74,duct,K.cloth)
  for(let i=0;i<15;i++){const x=4+i*4.8;cyl(x,d-.0,5.12,.2,.17,.25,0xa8a79f,10);for(const s of [-1,1])for(const [r,c] of [[.17,0x9a9d9e],[.1,0x222427]])poly(Array.from({length:10},(_,j)=>[x+1.6+r*Math.cos(j*Math.PI/5),5.74+r*Math.sin(j*Math.PI/5),d+s*(.47+(r<.12?.012:0))]),c)}
  for(let i=0;i<24;i++)rod([2+i*3.1,6.1,d-.36],[2+i*3.1,6.9,d-.36],.007,0xb8bcc0,K.metal,3)
 }
 // 1.2m の直管形照明。床の反射の周期と同じ割付
 for(let i=0;i<20;i++)for(let j=0;j<10;j++){
  const x=3.6*(i+.5),d=4.1*(j+.5)
  box(x,d,5.36,1.24,.055,.05,0x3a3d41);poly([[x-.6,5.355,d-.026],[x+.6,5.355,d-.026],[x+.6,5.355,d+.026],[x-.6,5.355,d+.026]],0xfff4dd,K.lamp)
  if(!mobile)for(const s of [-1,1])rod([x+s*.52,5.41,d],[x+s*.52,6.6,d],.005,0xb0b4b8,K.metal,3)
 }

 part('吊り看板')
 for(const n of nations){
  const r=rooms[n.main]
  if(r){const c=n.main===1||n.main===16||n.main===23?.35:-.32;banner(k,n,r.o[0]-r.f[0]*.98+r.r[0]*c,r.o[1]-r.f[1]*.98+r.r[1]*c,Math.atan2(r.f[1],r.f[0]))}
 }
 const hung={kosovo:[63.0-1.9,22.6,.5],png:[53.6,20.6,2.2],uganda:[45.8,20.9,.8],barbados:[34.2,20.6,2.2],stkitts:[23.6,20.3,.7],nmacedonia:[17.0,19.9,2.4]}
 for(const n of nations){
  if(hung[n.id])banner(k,n,...hung[n.id])
  const o=islands.find(o=>o.marks[n.island])
  if(o){const [a,b]=o.marks[n.island],c=middle(o.edge),t=Math.atan2(b-c[1],a-c[0]);banner(k,n,a+Math.cos(t)*.7,b+Math.sin(t)*.7,t+Math.PI/2)}
 }
 for(const o of corners){const e=o.pts[2],s=Math.sign(o.pts[0][0]-e[0]);banner(k,nations.find(n=>n.island===o.ids[0]),e[0]+s*2.9,34.3,0);banner(k,nations.find(n=>n.island===o.ids[1]),e[0]+s*1.05,33.2,0)}

 // 国の標語の幕。国別の看板の間に下がる。場所は館内写真1枚ずつからの推定。
 mottoFlag('v_palau',60.2,(rooms[5].o[1]-rooms[5].w/2)*.44+(rooms[6].o[1]-rooms[6].w/2)*.56,0);mottoFlag('v_png',52,26.6,0)
 function mottoFlag(slot,u,d,yaw){k.inner(u,d,yaw,()=>{for(const s of [1,-1])k.inner(0,0,s>0?0:Math.PI,()=>k.print(slot,[-.44,0],[.44,0],2.98,5.88,{off:.006}));k.box(0,0,5.88,.94,.024,.024,0x9a9fa3);k.box(0,0,2.96,.92,.02,.02,0xc3c7ca);for(const s of [-1,1])k.rod([s*.42,5.88,0],[s*.42,6.5,0],.004,0xb0b4b8,K.metal,3)})}

 part('共用の什器')
 // センターステージ。床の円と奥の映像面、卓、スピーカー
 const [su,sd]=stage.c
 const disc=(r,y,c,kind)=>poly(Array.from({length:40},(_,i)=>[su+r*Math.cos(i*Math.PI/20),y,sd+r*Math.sin(i*Math.PI/20)]),c,kind)
 disc(stage.r,level+.005,0x4a4d52,K.carpet);disc(stage.r-.12,level+.009,0x7d8186,K.carpet)
 // 館内案内図の板。案内図の「現在位置」に立つ。
 const [bu,bd]=stage.board
 k.inner(bu,bd,-Math.PI/2,()=>{
  box(0,.06,.03,2.36,.12,2.2,0x4b4d50);print('n_map',[-1.05,0],[1.05,0],.46,2.06,{off:.005})
  for(const s of [-1,1])box(s*1.05,.06,.03,.1,.6,.03,0x3c3e41);block(0,.06,2.36,.5)
 })
 k.inner(su+2.2,sd,Math.PI/2,()=>{k.screen('s_people',[1.1,-.02],[-1.1,-.02],1.25,2.5);for(const s of [-.8,.8])rod([s,.03,.08],[s,1.25,.08],.03,0x26282b);block(0,.05,2.2,.3)})
 for(const [a,b] of [[su+2,sd+2.05],[su+2,sd-2.05]]){box(a,b,.03,.34,.34,.9,0x1d1e21);cyl(a,b,.95,.02,.02,.5,0x1d1e21,6);box(a,b,1.42,.36,.32,.52,0x1d1e21);block(a,b,.4,.4)}
 p.draped(su+1.45,sd,.55,1.7,.74,'m_weave')
 for(const [a,b] of extinguishers){cyl(a,b,level,.13,.13,.02,0xc9ccd0,10);cyl(a,b,.06,.075,.075,.42,0xc81f27,9);cyl(a,b,.48,.03,.03,.09,0x202225,6);round(a,b,.12)}
 box(aed[0],aed[1],level,.36,.3,1.42,0xe9eaea);print('n_aed',[aed[0]-.16,aed[1]-.151],[aed[0]+.16,aed[1]-.151],.98,1.3);block(aed[0],aed[1],.36,.3)
 // 入口側の列仕切り。戸口の奥 2m を空ける
 p.rope([[52.2,2.3],[54.1,2.4],[56.0,2.35]])
}
const steelLight=0xb8bcc0
const middle=a=>a.reduce((s,q)=>[s[0]+q[0]/a.length,s[1]+q[1]/a.length],[0,0])

// 国別の吊り看板。上から三色の円弧と点描地図、国名とSDGsの色、国旗。両面。
function banner(k,n,u,d,yaw){
 const w=.44,y0=2.98,h=[.72,.7,1.86],[px,py]=pin(n)
 k.inner(u,d,yaw,()=>{
  for(const s of [1,-1])k.inner(0,0,s>0?0:Math.PI,()=>{
   k.print('flag_'+n.id,[-w,0],[w,0],y0,y0+h[0]-.12,{off:.006});k.print('name_'+n.id,[-w,0],[w,0],y0+h[0]-.12,y0+h[0]-.12+h[1]-.1,{off:.006})
   const b=y0+h[0]+h[1]-.22,t=b+h[2]-.16
   k.print('map_'+n.map,[-w,0],[w,0],b,t,{off:.006})
   const x=-w+2*w*px,y=t-(t-b)*py
   k.poly(Array.from({length:8},(_,i)=>[x+.024*Math.cos(i*Math.PI/4),y+.024*Math.sin(i*Math.PI/4),-.012]),0xd8232c);k.box(x,-.008,b,.006,.003,y-b,0x5b9a4a)
  })
  const top=y0+h[0]+h[1]+h[2]-.38
  k.box(0,0,top,.94,.024,.024,0x9a9fa3);k.box(0,0,y0-.02,.92,.02,.02,0xc3c7ca)
  for(const s of [-1,1])k.rod([s*.42,top,0],[s*.42,6.5,0],.004,0xb0b4b8,K.metal,3)
 })
}
