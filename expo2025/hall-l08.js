// L08 万博サウナ「太陽のつぼみ」。受付から退館までを一続きの通行にする。
// 根拠と推定の区別は hall-l08-plan.js の注記を参照。人物と公演の音・映像は含めない。
import * as T from './lib/three.module.min.js'
import {batch,material,clear,local} from './hall-l08-kit.js'
import {level,bath,wall,heat,DECK,ROOM,furniture,poolEdge} from './hall-l08-plan.js'
import {entrance,indoors} from './hall-l08-rooms.js'
import {decking,waterBath,shelter} from './hall-l08-deck.js'
import {steamRoom,loungeRoom,trimFilm} from './hall-l08-buds.js'
import {printed,coords} from './hall-l08-print.js'

const LAST='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
const TILE='base*=.89+tile*.237;'

// 受付棟の海側の外壁だけを外す。庇、屋根、隣の黒い長棟、膜の面には触れない。
export function openWall(meshes){
  let count=0
  for(const m of meshes){
    if(m.userData.label!=='3-27-0'||!m.geometry?.index)continue
    const p=m.geometry.attributes.position,ix=m.geometry.index.array
    for(let j=0;j<ix.length;j+=3){
      if(ix[j]===ix[j+1]||ix[j+1]===ix[j+2]||ix[j]===ix[j+2])continue
      const hit=[0,1,2].every(k=>{const i=ix[j+k],[u,v]=local(p.getX(i),p.getZ(i));return u>wall.u0-.05&&u<wall.u1+.05&&Math.abs(v-wall.v)<.035&&p.getY(i)<3.02})
      if(hit){ix[j+1]=ix[j+2]=ix[j];count++}
    }
    m.geometry.index.needsUpdate=true
  }
  return count
}

export function installHall({meshes,light}){
  openWall(meshes)
  const parts=[]
  const add=(b,mat,name,range,order=0)=>{
    const m=new T.Mesh(b.geometry(),mat)
    m.name='L08 '+name;m.userData.group=27;m.renderOrder=order
    meshes.push(m);parts.push([m,range]);return m
  }
  const solid=batch(),film=batch(),gravel=batch(),glow=batch(),room=batch(),lamp=batch(),glass=batch(),steam=batch(),bed=batch(),water=batch(),skin=batch(),print=batch(),blooms=batch()
  entrance(solid);decking(solid,gravel);waterBath(solid,film,glow,bed);shelter(solid,film,glow)
  indoors(room,lamp,glass);steamRoom(steam);loungeRoom(blooms,glow,skin,water)
  // 水面。縁の内側の波形に合わせる。
  water.disc(bath.u,bath.v,bath.water,.03,0x2c5a60,72,poolEdge)
  // 頭上の円盤から落ちる水の筋。
  for(let i=0;i<34;i++){const a=i*2.39996,r=.022*Math.sqrt(i),x=bath.u+.16+Math.cos(a)*r,z=bath.v-.05+Math.sin(a)*r;glass.face([[x-.0035,bath.water,z],[x+.0035,bath.water,z],[x+.0035,3.49,z],[x-.0035,3.49,z]],[.86,.93,1],[[9,0],[9,0],[9,1],[9,1]])}
  // 掲示。のれんの先の外壁、売り場の見出し、棚の上の二枚、押印台の札、ストーブの銘。
  const V=wall.v+.03,shelf=furniture.shop[0][1]-.03,counter=furniture.shop[2][0]
  const sheet=(name,a,b,y0,y1)=>print.face([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],0xffffff,coords(name))
  sheet('board',[38.95,V],[38.38,V],1.36,2.183)
  sheet('shop',[43.6,wall.back+.075],[41.6,wall.back+.075],2.02,2.42)
  sheet('title',[shelf,6.2],[shelf,7.5],1.92,2.42);sheet('supporters',[shelf,8.0],[shelf,8.9],1.9,2.42)
  sheet('stamp',[counter+.077,9.75],[counter+.077,9.35],ROOM+.79,ROOM+1.117)
  sheet('maker',[heat.u-.21,heat.v-.10],[heat.u-.21,heat.v+.10],DECK+1.215,DECK+1.262)

  const outdoor=light.material(5,null,[1,1,1],true)
  const cloth=light.material(5,null,[1,1,1],true)
  // 膜は日中は裏からの光、夜は下からの白と薄紫の照明。竣工写真26・27の色で、点滅の周期は仮定しない。
  cloth.fragmentShader=cloth.fragmentShader.replace(LAST,`
   float back=1.-abs(dot(n,view));
   result=mix(result,vec3(.79,.815,.845)*(.70+.18*back),.36*(1.-power));
   result+=power*mix(vec3(.10,.11,.27),vec3(.52,.53,.80),1.-smoothstep(.9,4.6,P.y))*(.72+.28*abs(dot(n,view)));
   `+LAST)
  const stone=light.material(5,null,[1,1,1],true)
  stone.fragmentShader=stone.fragmentShader.replace(TILE,`
   vec2 pebble=floor(P.xz*58.);
   float bit=fract(sin(dot(pebble,vec2(12.9898,78.233)))*43758.5453);
   base*=mix(.62+.74*bit,1.,smoothstep(7.,22.,dist));gloss=.05;`)
  add(solid,outdoor,'通路・床・天幕の骨と家具',150)
  add(film,cloth,'水風呂の膜・風船・天幕の布',190)
  add(gravel,stone,'樹脂舗装',90)
  const emit='tint=col*mix(.42,1.28,on);'
  add(glow,material(light,emit),'骨と輪に沿う灯り',120)
  add(lamp,material(light,'tint=col;'),'室内の照明',45)
  add(room,material(light,`
   float k=.63+.29*max(0.,dot(n,normalize(vec3(.22,.9,.36))))+.1*max(0.,-n.y);
   k*=.86+.14*smoothstep(.49,1.25,P.y);
   if(n.y>.9&&P.y<.52)k*=.9+.26*(grain(floor(P.xz*170.))+.5)*step(0.,1.);
   tint*=k*vec3(1.03,1.01,.965);`),'受付と更衣室',46)
  add(steam,material(light,`
   vec3 wash=mix(vec3(1.),mix(vec3(.17,.33,1.02),vec3(.05,.20,.98),smoothstep(1.1,4.6,P.y)),on);
   if(max(col.r,col.b)>1.2){tint=col*mix(.42,1.2,on);}
   else if(U.y>29.){
    // 重なった布。裾は下の段と離れて明るく、留めた上端と境の柱際は二重になって沈む。
    float s=U.x,f=U.y-30.,t=(P.y-2.9)/2.96;
    tint=vec3(.885,.900,.822)*(1.-.17*f*f)*(1.-.16*t)*(1.-.12*pow(abs(s),6.))*wash;
   }else if(U.x>15.){
    tint=vec3(.955,.972,.975)*(.90+.10*smoothstep(1.,2.4,P.y))*wash;
   }else{
    float k=.66+.28*max(0.,n.y)+.10*abs(dot(n,normalize(vec3(.55,.1,.83))));
    if(n.y>.9&&P.y<1.03)k*=.86+.30*(grain(floor(P.xz*140.))+.5);
    tint*=k*wash;
   }`),'熱室',34)
  add(blooms,material(light,`
   float open=.60+.30*max(0.,dot(n,sun))*(1.-on)+.18*max(0.,n.y);
   if(n.y>.9&&P.y<1.49)open*=.88+.26*(grain(floor(P.xz*150.))+.5);
   vec3 day=tint*open*mix(vec3(1.03,1.03,1.05),vec3(1.02,.86,.74),dusk*(1.-on));
   vec3 ring=vec3(.10,.42,1.02)*(.55+.45*max(0.,n.y));
   tint=mix(day,tint*ring,on);`),'ラウンジの床・寝床・器・骨',60)
  add(bed,material(light,`
   float depth=max(0.,${bath.water.toFixed(2)}-P.y);
   float ray=sin(P.x*13.+time*1.1+sin(P.z*9.))*sin(P.z*14.-time*.9+sin(P.x*11.));
   tint*=(.72+.24*max(0.,n.y)+.13*ray*(1.-on))*exp(-depth*vec3(1.25,.20,.16));
   tint*=mix(vec3(1.05,1.1,1.1),vec3(.42,.46,1.02),on);`),'水風呂の槽と玉石',26)
  const surface=clear(material(light,`
   vec2 w=P.xz*3.1;float t=time*.9,r=length(P.xz-vec2(${place2(bath.u+.16,bath.v-.05)}));
   vec3 wave=normalize(vec3(.05*sin(w.x*2.3+t)+.04*sin(w.y*3.7-t*1.3+w.x),1.,.05*cos(w.y*2.9+t*.8)+.03*sin(w.x*4.1+t*1.6)));
   wave=normalize(wave+vec3(P.x-(${place2(bath.u+.16,bath.v-.05).split(',')[0]}),0.,P.z-(${place2(bath.u+.16,bath.v-.05).split(',')[1]}))*.9*sin(r*46.-time*10.)*exp(-r*4.2));
   if(n.y<0.)wave=-wave;
   float edge=.03+.97*pow(1.-max(dot(wave,eye),0.),5.);
   vec3 deep=mix(vec3(.10,.27,.30),vec3(.07,.09,.33),on);
   tint=mix(deep,atmosphere(reflect(-eye,wave)),edge);
   opacity=.30+.66*edge;`,{alpha:'opacity'}))
  add(water,surface,'水面',50,3)
  const pane=clear(material(light,`
   float edge=pow(1.-abs(dot(n,eye)),3.);
   if(U.x>8.){tint=col*mix(.92,.62,on);opacity=.13+.12*sin(P.y*31.+time*34.+P.x*90.);}
   else if(col.r>1.){tint=mix(vec3(.80,.81,.80),vec3(.91,.915,.90),smoothstep(1.3,2.1,P.y));opacity=.96;}
   else{tint=mix(col*.55,atmosphere(reflect(-eye,n)),.30+.5*edge);opacity=.16+.4*edge;}`,{alpha:'opacity'}))
  add(glass,pane,'ガラス・鏡・落水',44,4)
  add(skin,clear(material(light,`
   float edge=pow(1.-abs(dot(n,eye)),3.);
   tint=mix(col,atmosphere(reflect(-eye,n)),.4)*mix(1.,.8,on)+vec3(.05,.16,.4)*on;opacity=.055+.26*edge;`,{alpha:'opacity'})),'ラウンジの透明膜',70,5)
  const texture=printed()
  add(print,material(light,`
   tint=texture2D(print,U).rgb*mix(.93,P.x>-817.?.93:.62,on);`,{uniforms:{print:{value:texture}},declare:'uniform sampler2D print;\n'}),'掲示',40)

  // 既設の熱室の膜は会場全体の設備側にあり、近景の読込後に親が決まる。初回の更新で一度だけ室内側を外す。
  const swaps=[];let tried=0
  function trim(seconds){
    if(swaps.length||seconds<tried)return
    let root=parts[0][0].parent;if(!root)return
    while(root.parent)root=root.parent
    const group=root.getObjectByName('移管施設 165');tried=seconds+2
    if(!group)return
    for(const m of [...group.children]){
      if(!m.isMesh||!m.geometry.index)continue
      const shape=trimFilm(T,m,group.position);if(!shape)continue
      const next=new T.Mesh(shape,m.material)
      next.name=m.name+'・室内を除く';next.renderOrder=m.renderOrder
      m.visible=false;group.add(next);swaps.push([m,next])
    }
  }
  return {
    floor(x,z,eye){
      if(eye-1.67>2.6)return
      const [u,v]=local(x,z)
      return level(u,v)
    },
    update(camera,seconds=0){
      trim(seconds)
      const [u,v]=local(camera.position.x,camera.position.z)
      const d=Math.hypot(Math.max(0,1-u,u-46),Math.max(0,2-v,v-15),Math.max(0,camera.position.y-9))
      for(const [m,r] of parts)m.visible=d<r
    },
    dispose(){
      for(const [m,next] of swaps){m.visible=true;next.removeFromParent();next.geometry.dispose()}
      swaps.length=0;texture.dispose()
    }
  }
}
function place2(u,v){const x=-846.4246+u*.55603-v*.83116,z=-380.5563-u*.83116-v*.55603;return x.toFixed(3)+','+z.toFixed(3)}
