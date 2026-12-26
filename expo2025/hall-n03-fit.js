// 客席と共用の什器。黒い仕切り台・受付の台と、繰り返しの高卓・食卓・椅子・提灯。
import * as T from './lib/three.module.min.js'
import {builder} from './market-west-visit-kit.js'
import {F as F0,bays,BAY,desk,highs,tables,chairs} from './hall-n03-plan.js'
import {place} from './hall-n03-kit.js'
import {Q} from './hall-n03-light.js'
import {swarm} from './hall-n03-lantern.js'
export function fittings(B,fx,mobile){
  for(const {l,r,t,k,water,box} of bays){
    const m=(l+r)/2,w=r-l
    // 背の低い黒い壁と、両端の袖、奥行の浅い台。
    B.box(m,t,F0,BAY,w,.09,0x1b1b1e,Q.panel,1.2,0,15|16);for(const s of [l+.03,r-.03])B.box(s,t+k*.40,F0,BAY,.06,.78,0x1b1b1e,Q.matte,0,0,15|16)
    B.box(m,t+k*.42,F0,.84,w-.14,.66,0x232327,Q.panel,.62,0,k>0?4:1);B.box(m,t+k*.42,.84,.88,w-.12,.72,0x3a3a3d,Q.gloss,0,0,15|16)
    // 給水の機器と見られる水色の印の位置に、鋼の箱と積んだコップ。
    if(water!==null){const s=Math.max(l+.38,Math.min(r-.38,water));B.box(s,t+k*.34,.88,1.40,.46,.42,0xc3c7c8,Q.metal,0,0,15|16);B.box(s,t+k*.56,.96,1.06,.30,.03,0x2a2b2e,0,0,0,k>0?4:1);if(!mobile)for(const x of [-.36,.36])if(s+x>l+.15&&s+x<r-.15)B.cyl(s+x,t+k*.40,.88,1.16,.045,.05,0xe9ebea,Q.matte,0,8,1)}
    if(box&&!mobile)B.box(box[0]-.25,t+k*.40,.88,.99,.5,.4,0x8f7a5a,Q.wood,0,0,15|16)
    fx.under(m,F0,t+k*.36,w+.3,1.2,.40)
  }
  // 受付の台。濃い灰の L 形と、西側の白い板。
  desk.forEach(([s,t,w,d],i)=>{B.box(s,t,F0,i===2?1.1:1.02,w,d,[0x3a3a3d,0x3a3a3d,0xe7e5df][i],Q.panel,.9,0,15|16);fx.under(s,F0,t,w+.3,d+.3,.36)})
}
// 木目の丸い天板、黒い柱、黒い円盤の足。
function high(mobile){const b=builder(true),n=mobile?12:20;b.cyl(0,0,.975,1.0,.31,.31,0xb98d5c,Q.wood,0,n,3);b.cyl(0,0,.02,.975,.038,.038,0x17171a,Q.matte,0,mobile?6:10,0);b.cyl(0,0,F0,.035,.215,.20,0x1c1c1f,Q.gloss,0,mobile?10:18,1);return b.geometry()}
function table(mobile){const b=builder(true);b.box(0,0,.705,.735,.72,.58,0xb5864f,Q.wood,0,0,63);for(const x of [-1,1])for(const z of [-1,1])b.box(x*.315,z*.245,F0,.705,.035,.035,0x17171a,Q.matte,0,0,mobile?5:15);if(!mobile)for(const z of [-1,1])b.box(0,z*.245,.66,.705,.60,.025,0x17171a,Q.matte,0,0,15);return b.geometry()}
// 黒い椅子。座と背は薄い合板、脚は細い鋼。背は +x 側。
function chair(fine){
  const b=builder(true),c=0x232226,leg=0x141416
  b.box(-.01,0,.435,.455,.40,.40,c,Q.gloss,0,0,63)
  const p=[[.185,.60],[.205,.70],[.222,.80]];for(let i=1;i<3;i++)for(const [x,q] of [[-.19,-.07],[-.07,.07],[.07,.19]]){const k=z=>.02*(1-(z/.19)**2);b.quad([p[i-1][0]+k(q),p[i-1][1],q],[p[i-1][0]+k(x),p[i-1][1],x],[p[i][0]+k(x),p[i][1],x],[p[i][0]+k(q),p[i][1],q],c,Q.gloss)}
  for(const z of [-1,1]){
    if(fine){b.rod([.17,.44,z*.18],[.225,.80,z*.185],.010,leg,Q.matte,0,5);b.rod([.17,.44,z*.18],[.215,0,z*.20],.011,leg,Q.matte,0,5);b.rod([-.17,.44,z*.18],[-.205,0,z*.20],.011,leg,Q.matte,0,5)}
    else{b.box(.20,z*.185,.44,.62,.018,.018,leg,0,0,0,5);b.box(.195,z*.19,0,.44,.02,.02,leg,0,0,0,5);b.box(-.19,z*.19,0,.44,.02,.02,leg,0,0,0,5)}
  }
  return b.geometry()
}
function paper(mobile){const b=builder(true),n=mobile?7:12;b.cyl(0,0,.03,.47,.18,.18,0xf4ead2,Q.washi,1.06,n,0);b.cyl(0,0,0,.035,.165,.182,0x1b1a1c,0,0,n,2);b.cyl(0,0,.465,.50,.182,.165,0x1b1a1c,0,0,n,1);return b.geometry()}
export function furniture(solid,fx,mobile){
  const out=[],add=(g,list,name)=>{const m=new T.InstancedMesh(g,solid,list.length);m.name='のれん '+name;m.frustumCulled=false;list.forEach((q,i)=>m.setMatrixAt(i,q));out.push(m);return m}
  const D=add(high(mobile),highs.map(([s,t],i)=>place(s,F0,t,i*.7)),'高卓'),E=add(table(mobile),tables.map(([s,t])=>place(s,F0,t)),'食卓'),L=add(paper(mobile),swarm.map(([s,t,y])=>place(s,y,t)),'吊り提灯')
  const seats=chairs.map(([s,t,k],i)=>({s,t,m:place(s,F0,t,(k>0?0:Math.PI)+.05*Math.sin(i*2.7))})),near=mobile?null:add(chair(true),seats.map(q=>q.m),'椅子・近景'),far=add(chair(false),seats.map(q=>q.m),'椅子')
  for(const [s,t] of highs)fx.under(s,F0,t,.8,.8,.34);for(const [s,t] of tables)fx.under(s,F0,t,1.5,.8,.30)
  let last=null
  // 視点が動いた時だけ、近い椅子と遠い椅子を振り分け直す。
  function sort(s,t){
    if(!near||last&&Math.hypot(s-last[0],t-last[1])<.8)return
    last=[s,t];let a=0,b=0;for(const q of seats)if(Math.hypot(q.s-s,q.t-t)<6)near.setMatrixAt(a++,q.m);else far.setMatrixAt(b++,q.m)
    near.count=a;far.count=b;near.instanceMatrix.needsUpdate=far.instanceMatrix.needsUpdate=true
  }
  sort(0,0)
  return {list:out,hanging:L,sort,dispose(){for(const m of out)m.dispose()}}
}
