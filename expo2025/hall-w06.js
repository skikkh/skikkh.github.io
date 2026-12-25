// W06 BLUE OCEAN DOME 館内。竹のドームA、中央の待機通路・劇場・退場通路、紙管のドームCを順に歩く。
import * as T from './lib/three.module.min.js'
import {A,B,C,baseA,baseB,baseC,place,hallFloor,rampB,angleOf,screenB} from './hall-w06-plan.js'
import {oceanCoords} from './inlet.js'
import {batch} from './hall-w06-kit.js'
import {bamboo,paperTubes,carbonGrid,skin,bulge,membraneSkin,pipeSkin,timberSkin,spheres} from './hall-w06-shells.js'
import {basin,enamelSkin,waterSkin,spoutSkin} from './hall-w06-water.js'
import {roomA,passage,theatre,roomC} from './hall-w06-rooms.js'
import {paint,flooring,dark,halo,print,glazing,sphereScreen,seaScreen} from './hall-w06-finish.js'
import {panelPrint,exitPrint,smallPrint,earthPrint,filmPrint} from './hall-w06-prints.js'
import {fit} from './hall-w06-fit.js'
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function installHall({meshes,light,mobile}){
  const centre=place(B,0,baseB+screenB.h,screenB.base)
  const stage={show:{value:0},cue:{value:new T.Vector3()},glow:{value:new T.Vector3()},led:{value:centre}}
  const prints={panel:panelPrint(mobile),exit:exitPrint(mobile),small:smallPrint(mobile),earth:earthPrint(mobile),film:filmPrint(mobile)}
  const ofB=spheres[1],outsideB=new T.Vector4(ofB.x,ofB.y,ofB.z,ofB.r+.02),within=S=>new T.Vector4(S.x,S.y,S.z,-(S.r-.04)),gate=S=>new T.Vector2(S.x-ofB.x,S.z-ofB.z).normalize()
  const skins={
    paint:paint(light),floor:flooring(light,0),tile:flooring(light,1),stud:flooring(light,2),glass:glazing(light),water:waterSkin(light),spout:spoutSkin(light),
    enamel:enamelSkin(light,0),board:enamelSkin(light,1),wood:timberSkin(light,0),tube:timberSkin(light,1),dark:dark(light,stage,0),passage:dark(light,stage,1),
    halo:halo(light),pipes:pipeSkin(light,stage),led:sphereScreen(light,stage,prints.earth,prints.film),sea:seaScreen(light,prints.small),
    panel:print(light,prints.panel,0),exit:print(light,prints.exit,0,1),screen:print(light,prints.small,1,0,1),small:print(light,prints.small,0),
    veilA:membraneSkin(light,stage,outsideB,0,gate(spheres[0])),veilC:membraneSkin(light,stage,outsideB,.3,gate(spheres[2])),veilB:membraneSkin(light,stage,new T.Vector4(),1),
    bulgeA:membraneSkin(light,stage,within(spheres[0]),0),bulgeC:membraneSkin(light,stage,within(spheres[2]),.3)
  }
  const zones={},doors=[]
  const add=(zone,name,part,material,order=0)=>{
    if(!part.count)return
    const m=new T.Mesh(part.geometry(),material)
    m.name='W06 '+name;m.userData.group=34;m.renderOrder=order;m.visible=false
    ;(zones[zone]??=[]).push(m);meshes.push(m)
    return m
  }
  // 扉は蝶番を原点にした別の面。視点が近づくと開き、離れると閉じる。
  function leaf(zone,D,base,{a,b,open,h,kind}){
    const o=place(D,a[0],0,a[1]),p=place(D,b[0],0,b[1]).sub(o),q=place(D,open[0],0,open[1]).sub(o),l=p.length()
    let turn=Math.atan2(p.z,p.x)-Math.atan2(q.z,q.x)
    if(turn>Math.PI)turn-=2*Math.PI;if(turn<-Math.PI)turn+=2*Math.PI
    const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],body=batch(D,base),sheet=batch(D,base)
    const bar=(t,y,w,v,d,c)=>{const [X,Y]=at(t);body.box(c,X,y,Y,w,v,d,ang)}
    if(kind==='glass'){
      const [u,v]=[at(.02),at(.98)];sheet.face([.8,.9,.86],[[u[0],.04,u[1]],[v[0],.04,v[1]],[v[0],h,v[1]],[u[0],h,u[1]]])
      for(const y of [.05,h-.03])bar(.5,y,l-.02,.075,.034,[.68,.70,.69]);for(const t of [.02,.98])bar(t,h/2,.036,h-.03,.034,[.68,.70,.69])
      for(const s of [-1,1]){const [X,Y]=at(.88),c=Math.cos(ang*Math.PI/180),d=Math.sin(ang*Math.PI/180);body.tube([.74,.755,.75],[X-d*.055*s,.80,Y+c*.055*s],[X-d*.055*s,1.32,Y+c*.055*s],.014,8,.014,true)}
    }else{
      // 通路側は黒、ドームC側は淡い灰色
      if(kind==='black'){const [X,Y]=at(.5);sheet.box([.775,.785,.765],X+.0245,h/2+.012,Y,l-.012,h-.02,.004,ang)}
      const c=kind==='white'?[.865,.87,.855]:[.085,.088,.092]
      bar(.5,h/2+.012,l-.012,h-.02,.042,c);for(const s of [-1,1]){const [X,Y]=at(.90),k=Math.cos(ang*Math.PI/180),d=Math.sin(ang*Math.PI/180);body.tube([.62,.63,.63],[X-d*.05*s,.88,Y+k*.05*s],[X-d*.05*s,1.16,Y+k*.05*s],.011,8,.011,true)}
    }
    const mid=place(D,(a[0]+b[0])/2,0,(a[1]+b[1])/2)
    for(const [part,mat]of [[body,kind==='black'?skins.passage:skins.paint],[sheet,kind==='black'?skins.paint:skins.glass]]){
      const m=add(zone,'扉',part,mat,mat===skins.glass?2:0)
      if(!m)continue
      m.geometry.translate(-o.x,0,-o.z);m.geometry.computeBoundingSphere();m.position.set(o.x,0,o.z);m.updateMatrix()
      doors.push({m,turn,x:mid.x,z:mid.z})
    }
  }
  {
    const {G,doors:list}=roomA(mobile),W=basin(mobile)
    add('A','ドームA 壁と手すり',G.paint,skins.paint);add('A','ドームA 床',G.floor,skins.floor);add('A','ドームA 触知鋲',G.stud,skins.stud,1)
    add('A','ドームA 建築の解説',G.panel,skins.panel);add('A','ドームA 竹と紙管の実物',G.wood,skins.wood);add('A','ドームA 金物',G.metal,skins.paint)
    add('A','水の展示 台',W.solid,skins.enamel);add('A','水の展示 撥水板',W.board,skins.board);add('A','水の展示 水',W.water,skins.water,1);add('A','水の展示 硝子管',W.glass,skins.spout,2)
    add('A','ドームA 硝子',G.glass,skins.glass,3)
    list.forEach(d=>leaf('A',A,baseA,d))
    const S=bamboo(mobile);add('shellA','竹集成材の籠目',S.wood,skins.wood);add('shellA','竹の金物と灯',S.metal,skins.paint)
    add('shellA','ドームA 膜の内側',skin(A,mobile),skins.veilA);add('shellA','ドームA側の中央膜',bulge(A,mobile),skins.bulgeA)
  }
  {
    const wait=passage(1,mobile),exit=passage(-1,mobile),show=theatre(mobile)
    add('wait','待機通路',wait.G.dark,skins.passage);add('wait','待機通路の光',wait.G.halo,skins.halo,2);add('wait','待機通路の画面',wait.G.screen,skins.screen)
    add('exit','退場通路',exit.G.dark,skins.passage);add('exit','退場通路の図版',exit.G.print,skins.exit);add('exit','退場通路の光',exit.G.halo,skins.halo,2)
    exit.doors.forEach(d=>leaf('gate',B,baseB,d))
    add('show','劇場 客席と円盤',show.G.dark,skins.dark);add('show','劇場 半球LED',show.G.led,skins.led);add('show','劇場 席の目印',show.G.mark,skins.dark);add('show','劇場 足元の光',show.G.halo,skins.halo,2)
    add('show','劇場 膜の内側',skin(B,mobile,.06,2.5),skins.veilB);add('show','劇場 炭素繊維管と鋼管',carbonGrid(mobile).pipes,skins.pipes)
  }
  {
    const {G,doors:list}=roomC(mobile)
    add('C','ドームC 壁と器具',G.paint,skins.paint);add('C','ドームC 床',G.floor,skins.tile);add('C','ドームC 木部と腰掛け',G.wood,skins.tube);add('C','ドームC 金物',G.metal,skins.paint)
    add('C','ドームC 題字',G.title,skins.small);add('C','ドームC 冊子と札',G.small,skins.small);add('C','ドームC 海の映像',G.led,skins.sea);add('C','ドームC 壁の灯',G.halo,skins.halo,2);add('C','ドームC 硝子',G.glass,skins.glass,3)
    list.forEach(d=>leaf('C',C,baseC,d))
    const paper=paperTubes(mobile);add('shellC','紙管の立体トラス',paper.wood,skins.tube);add('shellC','ドームC 膜の内側',skin(C,mobile,.045,.2,paper.studs),skins.veilC);add('shellC','ドームC側の中央膜',bulge(C,mobile),skins.bulgeC)
  }
  const anchor=meshes.find(m=>m.name==='W06 ドームA 床')
  let joint,tries=0,closed=false
  function link(){
    if(joint||closed||tries>240||!anchor.parent)return
    if(tries++%20)return
    const skinA=anchor.parent.getObjectByName('A 竹集成材の膜')
    if(skinA)joint=fit(skinA)
  }
  const set=(zone,on)=>{for(const m of zones[zone]||[])m.visible=on}
  function sight(x,z){
    // 視点のある部屋と、開いた扉の先だけを描く
    const [u,v]=oceanCoords(x,z),ax=A.x-u,ay=A.z-v,cx=C.x-u,cy=C.z-v,bx=B.x-u,by=B.z-v
    const rb=Math.hypot(bx,by),ra=Math.hypot(ax,ay),rc=Math.hypot(cx,cy),a=angleOf(bx,by)
    const c=Math.cos(C.a),s=Math.sin(C.a),cu=-cx*c-cy*s,cd=-cx*s+cy*c
    const inB=rb<18.72,porchA=!inB&&bx<0&&Math.abs(by)<1.1&&rb<21.2,porchC=!inB&&bx>0&&Math.abs(by)<1.1&&rb<21.2
    const inA=!inB&&!porchA&&(ra<9.45||Math.abs(ax)<3.75&&ay>0&&ay<10.7),inC=!inB&&!porchC&&(rc<9.45||Math.abs(cu)<3.45&&cd>0&&cd<10.3)
    const outer=rb>15.7&&!(by>14&&Math.abs(bx)<6.6),ramp=!outer&&rb>13.34&&!(a>60.7&&a<119.3)
    const left=bx<0,top=ramp?rampB(a):0
    const inWait=inB&&left&&(outer||ramp),inExit=inB&&!left&&(outer||ramp),inShow=inB&&!outer&&!ramp
    const doorA=Math.hypot(bx+19.79,by)<6.5,doorC=Math.hypot(bx-19.79,by)<6.5
    const open=!inA&&!inB&&!inC&&!porchA&&!porchC
    set('A',inA||porchA||inWait&&doorA||open&&ra<46&&ay>-2);set('shellA',inA||porchA||inWait&&doorA)
    set('wait',porchA||inWait||inA&&doorA||inShow&&left&&a<136);set('show',inShow||ramp&&top>.35)
    set('exit',porchC||inExit||inC&&doorC||inShow&&!left&&(a<60.7||a>44));set('C',inC||porchC||inExit&&doorC||open&&rc<46&&cd>-2);
    // ドームCとの間の扉は、通路を隠している間も残して開口を塞ぐ
    set('gate',inC||porchC||inExit||inShow&&!left&&(a<60.7||a>44)||open&&rc<46&&cd>-2);set('shellC',inC||porchC||inExit&&doorC)
    joint?.indoors(!open)
    return {inShow,open}
  }
  // 客電点灯の状態で地球が映り、暗転後に確認できた3場面を順に映す
  function play(t){
    const p=((t%112)+112)%112,{show,cue,glow}=stage
    show.value=smooth(18,22,p)*(1-smooth(106,111,p))
    const earth=smooth(3,6,p)*(1-smooth(50,53,p)),eye=smooth(53,56,p)*(1-smooth(77,80,p)),debris=smooth(80,83,p)*(1-smooth(103,106,p))
    cue.value.set(earth,eye,debris)
    glow.value.set(.055*earth+.10*eye+.165*debris,.17*earth+.235*eye+.105*debris,.42*earth+.31*eye+.095*debris)
  }
  let last
  return {
    floor:hallFloor,
    update(camera,seconds){
      link();play(seconds)
      const p=camera.position
      sight(p.x,p.z)
      for(const d of doors)if(d.m.visible){
        const k=smooth(4.2,2.3,Math.hypot(p.x-d.x,p.z-d.z)),r=d.turn*k
        if(d.m.rotation.y!==r){d.m.rotation.y=r;d.m.updateMatrix()}
      }
      last=seconds
    },
    dispose(){
      closed=true
      joint?.restore();joint=null
      for(const t of Object.values(prints))t?.dispose()
      for(const m of Object.values(skins))m.dispose()
    }
  }
}
