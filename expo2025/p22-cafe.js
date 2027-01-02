// P22 スイス館 4階のハイジカフェを館へ取り付ける。地上の入口と赤いホール、昇降機、4階の踊り場と店内。
// 地上の部材は小さいので入館時に作り、店内は昇降機に乗ってから数回に分けて作る。離れたら店内だけ返す。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {hallPosition,hallTurn,toHall} from './hall-p22-plan.js'
import {F1,F4,entry,cab,leaves,heidi,ball,elevator,cafeFloor,place,atEntry} from './p22-cafe-plan.js'
import {AT,groundParts,cabParts,leafParts,entryParts,heidiParts,cafeSteps} from './p22-cafe-form.js'
import {cafeLooks} from './p22-cafe-look.js'
import {cafeSheet} from './p22-cafe-print.js'
import {shadeSteps} from './p22-cafe-shade.js'
const {hypot,min,max,abs,atan2,PI}=Math

// 外装の面のうち、店や入口の空間へ出てくる物だけを、そこにいる間だけ畳む。
// 面数が合わない組は外装が変わったとみなして触らず、記録に残す。離れたら元の索引へ戻す。
export function shellFaces(group){
  const part=name=>group?.children.find(m=>m.name===name)?.geometry
  const foil=part('気泡膜と鉄骨・円窓・館名')
  if(!foil?.index?.array?.length||!foil.attributes.position?.array)return null
  const pick=(g,test,count)=>{
    const a=g.index.array,at=g.attributes.position,uv=g.attributes.uv,out=[]
    const p=i=>[at.getX(i),at.getY(i),at.getZ(i)]
    for(let i=0;i<a.length;i+=3){const k=uv.getX(a[i]);if(test(k,()=>[p(a[i]),p(a[i+1]),p(a[i+2])]))out.push([i,a[i+1],a[i+2]])}
    return out.length===count?[g,a,out]:null
  }
  const {a,b,l,t}=entry,onWall=p=>{const s=(p[0]-a[0])*t[0]+(p[2]-a[1])*t[1],d=(p[0]-a[0])*t[1]-(p[2]-a[1])*t[0];return abs(d)<.01&&s>-.01&&s<l+.01}
  const inner=f=>f.some(p=>hypot(...p.map((v,k)=>v-ball.c[k]))<4.655)&&f.some(p=>p[1]>=11.4)
  const low=[pick(foil,(k,f)=>k===9&&f().every(onWall),9)]
  const high=[
    pick(foil,k=>k===30||k===31,984),
    pick(foil,(k,f)=>(k===12||k===19)&&inner(f()),3019),
    // 後ろの窓のガラスは、透明膜の区画ではなくこの区画にある（番号23の30面のうち4階の8面）
    pick(foil,(k,f)=>k===23&&f().every(p=>p[1]>12.2&&p[0]>-.5),8)
  ]
  const fold=list=>{
    const known=list.filter(Boolean);let shut=false
    return next=>{
      if(next===shut)return
      shut=next
      for(const [g,a,saved] of known){for(const [i,b,c] of saved){a[i+1]=next?a[i]:b;a[i+2]=next?a[i]:c}g.index.needsUpdate=true}
    }
  }
  const found=[...low,...high].map(x=>!!x)
  if(!found.every(Boolean))console.warn('P22 カフェ 外装の面が合いません',found)
  return {low:fold(low),high:fold(high),found}
}

export function installCafe({meshes,light,mobile}){
  const lift=elevator(),walk=cafeFloor(lift),mat=cafeLooks(light),paper=mat.print(null)
  // 作る前と返した後に置く、何も描かない三角形
  const dot=()=>{const g=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['color',3],['uv',2]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n),n));g.setIndex([0,1,2]);g.boundingSphere=new T.Sphere(new T.Vector3(),0);return g}
  const top=(g,name,order=0)=>{
    const m=new T.Mesh(g,mat.solid)
    m.name='P22 館内 '+name;m.userData.group=56;m.position.set(...hallPosition);m.rotation.y=hallTurn;m.visible=false;m.renderOrder=order
    m.updateMatrixWorld();meshes.push(m);return m
  }
  const add=(to,g,material,name,p=[0,0,0],turn=0)=>{
    const m=new T.Mesh(g,material);m.name=to.name+' '+name;m.userData.group=56
    m.position.set(...p);m.rotation.y=turn;m.renderOrder=material===paper?6:material===mat.clear?4:0
    attachDetail(to,m);return m
  }
  // 地上。扉は2枚とも、近づくと外へ開く。
  const hall=groundParts(),ground=top(hall.solid,'カフェの入口')
  add(ground,hall.prints,paper,'印刷')
  const face=atan2(-entry.t[1],entry.t[0]),jamb=s=>[entry.a[0]+entry.t[0]*s-entry.n[0]*.05,F1,entry.a[1]+entry.t[1]*s-entry.n[1]*.05]
  const gates=[[1,entry.s0+.006],[-1,entry.s1-.006]].map(([q,s])=>({q,m:add(ground,entryParts(q),mat.solid,'扉',jamb(s),face)}))
  // かごと、その扉
  const box=cabParts(),car=top(box.solid,'カフェの昇降機')
  add(car,box.prints,paper,'印刷')
  const pair=(to,at,y,v)=>[0,1].map(i=>({i,m:add(to,leafParts(at,!i),mat.solid,'扉',[cab.door0+.5*i,y,v[i]])}))
  const slide=(list,q)=>{for(const {i,m} of list)m.position.x=cab.door0+.5*i+q*(i?.5:1)}
  const carDoors=pair(car,AT.cab,0,leaves.car),lowDoors=pair(ground,AT.hall,F1,leaves.hall)
  // 4階。形は後から入れる。
  const cafe=top(dot(),'ハイジカフェ'),clear=add(cafe,dot(),mat.clear,'窓と戸棚のガラス'),prints=add(cafe,dot(),paper,'印刷')
  const highDoors=pair(cafe,AT.landing,F4,leaves.hall),hinge=[heidi.u,F4,heidi.v1],door=heidiParts()
  const red=[[door.solid,mat.solid],[door.clear,mat.clear],[door.prints,paper]].map(([g,m])=>add(cafe,g,m,'赤い扉',hinge))
  const slots=[[cafe,'solid'],[clear,'clear'],[prints,'prints']]
  let work=null,built=false,sheet=null,dim=null,shade=null,shell,shown='',done=false,last=null,gate=0,red01=0

  function fill(parts){
    for(const [m,k] of slots){m.geometry.dispose();m.geometry=parts?.[k]??dot()}
    built=!!parts
  }
  function advance(all){
    if(built)return
    work??=cafeSteps(mobile)
    let r;do r=work.next();while(all&&!r.done)
    if(r.done){work=null;fill(r.value)}
  }
  // 床の影の表。1コマに1段ずつ計算し、できたら差し替える。それまでは影なし。
  function darken(){
    if(shade)return
    dim??=shadeSteps(mobile)
    const r=dim.next()
    if(r.done){dim=null;shade=r.value;mat.shadeMap.value=shade}
  }
  function lighten(){dim=null;if(shade){mat.shadeMap.value=mat.blank;shade.dispose();shade=null}}
  function drop(){
    work=null;lighten()
    if(built)fill(null)
    if(sheet){paper.uniforms.sheet.value=null;sheet.dispose();sheet=null}
  }
  return {
    lift,
    floor:walk,
    get above(){return shown==='cafe'||shown==='cab'},
    update(camera,seconds){
      if(done)return
      const p=camera.position,[u,v]=toHall(p.x,p.z),at=place(u,v,p.y),s=lift.state
      const dt=last===null?0:min(.1,max(0,seconds-last));last=seconds
      lift.update(u,v,p.y-1.67,seconds)
      if(!shell){const g=ground.parent?.getObjectByName?.('スイス館');if(g)shell=shellFaces(g)??{low(){},high(){}}}
      if(at!==shown){
        shown=at
        ground.visible=at==='hall';car.visible=!!at;cafe.visible=at==='cafe'
        // 直に来たときは、入口も扉も開いた所から見せる
        if(at==='hall'&&dt===0)gate=1
      }
      shell?.low(at==='hall');shell?.high(at==='cafe')
      if(!at){
        if((built||work||sheet||dim||shade)&&hypot(u-entry.m[0],v-entry.m[1],p.y-1.7)>(mobile?22:32))drop()
        return
      }
      if(!sheet){sheet=cafeSheet();paper.uniforms.sheet.value=sheet}
      if(at==='cafe'){advance(true);darken()}
      else if(at==='cab'||s.rider||s.y>F1+1){if(built)darken();else advance(false)}
      // 扉と表示
      const ease=(q,to,t)=>q+max(-dt/t,min(dt/t,to-q)),soft=q=>q*q*(3-2*q)
      if(at==='hall'){
        const [out,along]=atEntry(u,v);gate=ease(gate,hypot(out,along)<3.2?1:0,1.1)
        for(const {q,m} of gates)m.rotation.y=face-q*soft(gate)*PI*.49
        slide(lowDoors,soft(s.open[0]))
      }else if(at==='cafe'){
        red01=ease(red01,hypot(u-heidi.u,v+10.49)<2.2?1:0,.9)
        for(const m of red)m.rotation.y=soft(red01)*1.5
        slide(highDoors,soft(s.open[1]))
      }
      car.position.y=hallPosition[1]+s.y
      slide(carDoors,soft(s.y<(F1+F4)/2?s.open[0]:s.open[1]))
      const calls=s.phase==='move'&&!s.rider||s.phase==='shut'&&!s.rider
      mat.lift.value.set(lift.level(),s.way,calls&&at==='hall'?1:0,calls&&at==='cafe'?1:0)
    },
    dispose(){
      if(done)return
      done=true;shell?.low(false);shell?.high(false);work=null;lighten();mat.blank.dispose()
      if(sheet){sheet.dispose();sheet=null}
    }
  }
}
