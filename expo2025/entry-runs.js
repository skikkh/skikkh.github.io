// 西ゲート外の W63、西ゲート内の W55、北東の E45。
// 局所座標は各正面の壁面を奥行 0 とした m。入口ごとの手前幅・奥行は会期中点群の断面。
import {workbench} from './facility-kit.js'
import {plan,elevation,finish} from './gate-room-kit.js'
import {plaza} from './w55-plaza.js'
const runs=[
  {id:'W63',group:26,origin:[-579,-446,33.7],axis:0,plane:-5.42,sign:1,l:-28.36,r:28.92,
   eave:-.936,cap:3.891,head:3.64,opening:2.17,
   // 3つのうち中央の面だけ手前から約38cm。両脇は奥まで回り込む。
   mouths:[[-13.65,-12.73,3.88,-13.77,-12.62,3.88],[-11.41,-10.51,.38],[-9.64,-8.71,3.88,-9.77,-8.62,3.88]]},
  {id:'W55',group:34,origin:[-433,-225,33.7],axis:1,plane:-3.97,sign:-1,l:-13.656,r:24.204,
   eave:-.897,cap:4.412,head:3.025,opening:2.135,
   // 奥に計測面がないところに扉や個室は追加しない。
   mouths:[[-12.75,-11.67,1.35,-12.92,null], [3.46,4.53,2.16,3.28,null],
            [6.43,7.35,.38],[7.87,8.82,.42],
            [10.66,11.73,3.31,10.48,11.98],[22.47,23.56,3.38,22.28,23.73,3.38]]},
  {id:'E45',group:1,origin:[262,-267,16.69],axis:0,plane:13.48,sign:-1,l:-24.51,r:24.004,
   eave:-1.394,cap:3.008,head:2.919,opening:2.357,
   mouths:[[-5.97,-4.93,.36],[-2.48,-1.17,2.49,-2.67,-1.02],[.99,2.29,1.65,.88,2.58],
           [2.94,4.09,.37],[6.65,7.69,.37],[10.13,11.4,1.435,null,11.53,1.435],[15.61,16.8,.37]]}
]
function setup(o){
  const base=plan(...o.origin)
  const pos=(u,d)=>o.axis?base.pos(u,o.plane+d*o.sign):base.pos(o.plane+d*o.sign,u)
  function local(x,z){
    const t=base.uv(x,z)
    return [t[1-o.axis],(t[o.axis]-o.plane)*o.sign]
  }
  const [X,Z]=o.origin
  function near(x,z){return Math.abs(x-X)<42&&Math.abs(z-Z)<42}
  function replaces(x,y,z){
    if(!near(x,z)||y>o.cap+.04||y<-.11)return false
    const [u,d]=local(x,z)
    // W55 は翼棟を含むL字の外形を、正面・側面・背面・屋上とも立体の外装へ置き換える。
    if(o.id==='W55')return plaza.outline(u,d)
    return u>o.l-.08&&u<o.r+.08&&Math.abs(d-o.eave)<.075
  }
  function build(scene,light,ground){
    if(o.id==='W55')return plaza.build({o,pos,local,near},scene,light,ground)
    const kit=workbench(scene,light,'トイレ入口 '+o.id,X,Z,46,ground)
    const {side,front}=elevation(kit,{pos})
    const {l,r,head,cap,eave,opening}=o
    const color=o.id==='W63'?0x645e5c:0x897d70
    const frame=0x817972
    // 上端の出と両端を既存の屋根・妻面へ接続する。
    // E45 の南端は、公式VR RL-out22 で庇の先だけが見え、袖壁は無い。
    for(const x of o.id==='E45'?[l+.048]:[l+.048,r-.048])side(x,eave,.015,null,head,color,.096,'外壁')
    // E45 上方にある一段奥の外壁は既存のまま。
    front(l,r,(eave+.114)/2,head,cap,0x6a635f,.114-eave)
    front(l,r,.061,opening,head,color,.122)
    let at=l
    for(const [a,b,d,left,right,back] of o.mouths){
      front(at,a,.061,null,opening,color,.122)
      at=b
      // 北東だけ。点群で奥行約37cmの4面は床上1.95m、深い3入口は2.25mから面が揃う。
      const lintel=o.id==='E45'?(d<.6?1.95:2.25):opening
      if(lintel<opening)front(a,b,.061,lintel,opening,color,.122)
      const lo=left??a,hi=right??b
      for(const [x,u] of [[a,lo],[b,hi]]){
        side(x,-.023,.129,null,lintel,frame,.052,'鋼板')
        if(x!==u)front(Math.min(x,u),Math.max(x,u),.148,null,lintel,0x8f847b,.051,'普通')
        if(u===left||u===right||d<.6)side(u,.119,d,null,lintel,0x9e9791,.083,'普通')
      }
      front(a,b,.047,lintel-.028,lintel+.023,frame,.15,'鋼板')
      if(back||d<.6)front(lo,hi,back??d,null,lintel,back?0x7c776f:0x575457,.074,'普通')
      const path=[pos(lo,-.027),pos(hi,-.027),pos(hi,d),pos(lo,d)]
      kit.slab(path,-.029,.009,0x716f6b,'床')
      kit.slab(path,lintel,lintel+.065,0x9a948f,'普通')
    }
    front(at,r,.061,null,opening,color,.122)
    if(o.id==='W63'){
      // 元の窓列処理 162 にあった地際の機器を同じ軸で保持。
      for(const x of [10.2,11.8])front(x,x+.9,-.233,null,.76,0x6c6c69,.47,'普通')
    }else if(o.id==='E45'){
      // 入口の右袖から折れる短い壁。奥の横壁は離れており連結しない。
      front(2.137,2.579,1.659,null,opening,0x9e9791,.083,'普通')
      front(-.43,1.22,4.679,null,opening,0x9e9791,.084,'普通')
    }
    const item=finish(kit.end())
    // 点群の色・継ぎ目は低コントラスト。表面の斑点を抑える。
    const mat=item.group.getObjectByName('外壁').material
    mat.fragmentShader=mat.fragmentShader.replace('1.13*(q-.5)+1.42*(speck-.5)+.93*(fine-.5)', '.38*(q-.5)+.51*(speck-.5)+.29*(fine-.5)')
    item.passage=(x,z)=>{
      if(!near(x,z))return false
      const [u,t]=local(x,z)
      if(t<eave-.93||t>4)return false
      if(t<-.176&&u>l+.23&&u<r-.23)return true
      for(const [a,b,d] of o.mouths)if(u>a&&u<b&&t<d-.14)return true
      return false
    }
    return item
  }
  function vertical(p,i,j,k){
    return Math.max(p.getY(i),p.getY(j),p.getY(k))-Math.min(p.getY(i),p.getY(j),p.getY(k))>.34
  }
  // W55 は屋上の水平面も外す。地盤と重なる床の面だけは残す。
  const above=(p,i,j,k)=>Math.max(p.getY(i),p.getY(j),p.getY(k))>.12
  return {groups:[o.group],replaces,vertical:o.id==='W55'?above:vertical,build}
}
export const serviceEntries=runs.map(setup)
