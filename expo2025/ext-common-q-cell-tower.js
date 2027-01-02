// 会場の携帯電話の基地局と見られる塔6本（共通部品Q）。3方へ向く縦長のアンテナが、上下2段の型と1段の型がある。事業者と機種は未確認。
// 位置: 1段の1本目、2段の2・3本目は会期の測量点群の芯。2段の1本目と4本目は木の一覧に混じっていた柱の点。1段の2本目は実写7地点から解いた（誤差0.3m）。
// 形と高さ: 協会の360度実写 171、402、12、13、28（2段）、314、308、309（1段）。色は前からある西ゲート脇の塔のアンテナと、銀色の設備の柱の金物の色（銀の地の色だと実写171、402より明る過ぎた）。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const STEEL=0x5e6264,BLACK=0x35373a,CASE=0x35373a,DARK=0x232628,GREY=0x5e6264
// X, Z, 段の数, アンテナの向き(方位の度。残り2つは120度ずつ), 途中の機器[高さ, 方位, 柱からの距離, 幅, 高さ, 奥行]
export const cellTowers=[
  [247.1,34.75,2,322,[[7.6,322,.2,.26,.42,.16],[6.35,322,.2,.26,.7,.16]]],
  [-85.3,-138.62,2,135,[[9.35,45,.24,.16,.3,.14]]],
  [168,65.57,2,230,[]],
  [87.26,130.52,2,72,[]],
  [-685.75,-443.1,1,30,[[6.95,31,.2,.24,.5,.15],[6.3,75,.24,.24,.6,.15],[5.4,121,.3,.26,.42,.12],[5,301,.3,.14,.28,.12],[4.8,121,.78,.3,.56,.09]]],
  [-741.24,-479.87,1,32,[[6.9,211,.2,.24,.5,.15],[6.3,300,.26,.2,.42,.12],[5.7,31,.46,.34,.5,.14],[5.4,211,.62,.3,.6,.09]]]
]
export const cellTowerTree=(x,z)=>cellTowers.some(([a,b])=>Math.hypot(a-x,b-z)<1.2)
const TIERS={2:[[13.4,1.82,.76,.21],[11,1.82,.62,.15]],1:[[9.32,2.15,.5,.05]]} // 中心の高さ、長さ、柱からの距離、上へ開く傾き
export function cellTowerRow(scene,light,ground){
  const group=new T.Group();group.name='基地局の塔';scene.add(group)
  const paint=light.material(9,null,[1,1,1],true);paint.vertexColors=true
  const p=new T.Vector3(),n=new T.Vector3(),tone=new T.Color(),shade=contacts(group),up=new T.Vector3(0,1,0)
  const items=cellTowers.map(([x,z,tiers,first,gear])=>{
    const y=ground(x,z)||0,steel=tiers===2?STEEL:BLACK,base=new T.Matrix4().makeTranslation(x,y,z)
    const make=near=>{
      const pos=[],nor=[],col=[],idx=[]
      const add=(g,hex,m)=>{const a=g.attributes,at=pos.length/3,q=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
        for(let i=0;i<a.position.count;i++){p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(q).normalize();pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)}
        if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i);g.dispose()}
      // 方位の度の向きを+Xにした座標
      const face=(az,u,v,w=0)=>base.clone().multiply(new T.Matrix4().makeRotationY(-(az-90)*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(u,v,w))
      const rod=(az,a,b,r,hex,k=8)=>{const s=new T.Vector3(...a),d=new T.Vector3(...b).sub(s),l=d.length();add(new T.CylinderGeometry(r,r,l,near?k:4).translate(0,l/2,0),hex,face(az,0,0).multiply(new T.Matrix4().compose(s,new T.Quaternion().setFromUnitVectors(up,d.normalize()),new T.Vector3(1,1,1))))}
      const top=tiers===2?14.2:10.2,R=tiers===2?.134:.11
      add(new T.LatheGeometry([[0,0],[R+.13,0],[R+.13,.025],[R,.026],[R,top*.62],[R-.03,top*.63],[R-.03,top-.01],[0,top]].map(v=>new T.Vector2(...v)),near?28:8),steel,base)
      if(near)for(let k=0;k<12;k++)add(new T.CylinderGeometry(.018,.018,.05,6),GREY,face(k*30,R+.09,.05))
      // 柱に沿う線の束と、束を留める帯
      const low=TIERS[tiers].at(-1),feed=low[0]-low[1]/2
      for(const [k,r]of near?[[0,.03],[13,.024],[25,.03],[38,.022],[178,.024],[191,.02],[205,.026],[300,.024]]:[[12,.05]])rod(first+60+k,[R+.035,.15,0],[R+.035,feed+.1,0],r,DARK,7)
      if(near)for(let v=.8;v<feed;v+=.75)add(new T.TorusGeometry(R+.045,.007,5,24).rotateX(Math.PI/2).scale(1.08,1,1.08),steel,base.clone().multiply(new T.Matrix4().makeTranslation(0,v,0)))
      for(const [mid,len,reach,lean]of TIERS[tiers])for(let k=0;k<3;k++){
        const az=first+120*k,m=face(az,reach,mid).multiply(new T.Matrix4().makeRotationZ(-lean)),at=(u,v,w)=>m.clone().multiply(new T.Matrix4().makeTranslation(u,v,w))
        if(!near){add(new T.BoxGeometry(.17,len,.39),CASE,m);continue}
        // 前へ丸みのある箱
        const s=new T.Shape(),w=.195;s.moveTo(-.075,-w);s.lineTo(.03,-w);s.quadraticCurveTo(.085,-w,.088,-w+.07);s.lineTo(.088,w-.07);s.quadraticCurveTo(.085,w,.03,w);s.lineTo(-.075,w)
        add(new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false,curveSegments:6}).translate(0,0,-len/2).rotateX(-Math.PI/2),CASE,m)
        // 裏の縦の桟、線の口、上下の腕
        add(new T.BoxGeometry(.03,len*.92,.09),DARK,at(-.09,0,0))
        for(let j=0;j<6;j++)for(const e of[-1,1])add(new T.CylinderGeometry(.014,.014,.05,8).rotateZ(Math.PI/2),GREY,at(-.095,-len*.36+j*len*.12,.12*e))
        for(const [e,h]of[[1,len*.33],[-1,-len*.33]]){
          const u=reach+Math.sin(lean)*h-.1,v=mid+h*Math.cos(lean)
          rod(az,[.09,v-.05*e,0],[u*.6,v-.05*e,0],.021,steel);rod(az,[u*.6,v-.05*e,0],[u,v,0],.021,steel)
          add(new T.BoxGeometry(.05,.09,.13),steel,face(az,u,v));add(new T.TorusGeometry(R-.02,.016,6,24).rotateX(Math.PI/2),steel,base.clone().multiply(new T.Matrix4().makeTranslation(0,v-.05*e,0)))
        }
        // 箱の下から柱へたるむ線
        for(const e of[-.09,0,.09]){const b=reach-Math.sin(lean)*len/2-.03,c=mid-len/2*Math.cos(lean)
          add(new T.TubeGeometry(new T.CatmullRomCurve3([[b,c,e],[b-.02,c-.16,e],[b*.55,c-.24,e*.8],[R+.02,c-.12,e*.5],[R+.02,c+.1,e*.4]].map(q=>new T.Vector3(...q))),12,.009,5),DARK,face(az,0,0))}
      }
      for(const [h,az,d,w,t,b]of gear){
        add(new T.BoxGeometry(b,t,w),CASE,face(az,d+b/2-.04,h))
        for(const e of[-1,1])rod(az,[.05,h+t*.3*e,0],[d,h+t*.3*e,0],.018,steel)
        if(near){for(let k=-3;k<=3;k++)add(new T.BoxGeometry(.012,t*.86,.008),DARK,face(az,d+b-.036,h,k*w*.13));rod(az,[d+.02,h-t/2,.04],[d*.6,h-t/2-.22,.04],.008,DARK,5);rod(az,[d*.6,h-t/2-.22,.04],[R,h-t/2-.1,.04],.008,DARK,5)}
      }
      if(tiers===1){ // 1段の型の頂に立つ、きのこ形の受信機
        rod(first+180,[.13,10.05,0],[.13,10.98,0],.017,steel);add(new T.SphereGeometry(.09,near?18:6,near?8:3,0,Math.PI*2,0,Math.PI/2).scale(1,.75,1),CASE,face(first+180,.13,11.01));add(new T.CylinderGeometry(.09,.05,.035,near?18:6),CASE,face(first+180,.13,10.995))
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
      const e=new T.Mesh(g,paint);e.name='基地局の塔'+(near?'・近景':'・遠景');group.add(e);return e
    }
    shade(x,z,.5,.5,.5,0,y+.003,.2)
    const pair={x,z,far:make(false),near:make(true)};pair.near.visible=false;return pair
  })
  shade.add()
  return q=>{for(const e of items){const d=(q.x-e.x)**2+(q.z-e.z)**2;e.near.visible=d<55**2;e.far.visible=!e.near.visible&&d<420**2}}
}
