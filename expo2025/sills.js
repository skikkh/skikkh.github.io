import {indiaFrontBlocked} from './india-front.js'
import {coastThreshold} from './capulana.js'
import {villagePassageBlocked,villagePassageLevel} from './village-passage.js'
import {northBlocked} from './market-north.js'
import {windBlocked} from './wind-court.js'
import {serviceFronts} from './gate-rear.js'
import {eastShelterBlocked} from './east-shelter.js'
import {earthBlocked} from './earth-service.js'
import {italyLeftBlocked} from './italy-foyer.js'
import {cabinetBackBlocked} from './cabinet-back.js'
import {luxAnnexBlocked} from './lux-annex.js'
import {pavilionLimits} from './pavilion-limits.js'
import {kansaiSidesBlocked} from './kansai-sides.js'
import {kansaiAnnexBlocked} from './kansai-annex.js'
import {kansaiHallBlocked,kansaiHallLevel} from './kansai-hall.js'
import {coBeingFeetBlocked} from './co-being-feet.js'
import {serviceBayBlocked} from './service-bay.js'
import {villageEavesBlocked} from './village-eaves.js'
import {lifeBoxesBlocked} from './life-boxes.js'
import {gableEdgeBlocked} from './gable-edge.js'
import {curveUnitBlocked} from './curve-unit.js'
import {westPairBlocked} from './west-bay-pair.js'
import {screenYardBlocked} from './screen-yard.js'
import {panelSeamBlocked} from './panel-seam.js'
import {dialogueEntryBlocked} from './dialogue-entry.js'
import {dhowBasinBlocked} from './dhow-basin.js'
import {kuraBlocked} from './kura-front.js'
import {arenaBackBlocked} from './arena-back-plan.js'
import {maltaBlocked} from './malta-basin.js'
import {bambooBlocked} from './bamboo-front.js'
import {waBlocked} from './wa-rings.js'
import {palmBlocked} from './palm-corner.js'
import {readModel} from './resources.js'
import {unFixture,unSoffit} from './un-counters.js'
import {redCrossBay} from './red-cross.js'
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {channel,incandescent} from './fixtures.js'
import {festival,rampLevel,switchShed} from './festival.js'
import {feast,feastGround} from './feast.js'
import {theatre,stageGround,stageBlocked} from './theatre.js'
import {waraii,laughterGround} from './waraii.js'
import {conch,conchGround} from './conch.js'
import {messe,messeGround} from './messe.js'
import {orbital} from './orbital.js'
import {ocean,bridgeLevel} from './ocean.js'
import {brocade,brocadeGround} from './brocade.js'
import {brocadeRearBlocked} from './brocade-rear.js'
import {flame,flameGround} from './flame.js'
import {studio} from './studio.js'
import {mountain,mountainGround} from './mountain.js'
import {fronts} from './fronts.js'
import {commonsFront} from './commons-front.js'
import {attachDetail} from './detail-assets.js'
import {travelRoomBlocked} from './travel-room.js'
const V=(...p)=>new T.Vector3(...p)
const black=0x282b31,seam=0x191d23,steel=0x666c76,edge=0x797f87,chrome=0xbec0c3,handle=0xb4babb
const half=Math.PI/2
function kit(data,scene,light,letters){
  const g=new T.Group()
  const {key,n,x,z}=data
  g.name='庇と入口　'+key
  g.position.set(x,0,z);g.rotation.y=Math.atan2(...n)
  g.visible=false
  scene.add(g)
  const solid=light.material(5,null,[1,1,1]),machined=light.material(10,null,[1,1,1])
  const emissive=incandescent(light,[1,.947,.834],2.21,.655)
  const box=batch(g,solid),metal=batch(g,machined),lens=batch(g,emissive)
  const pipe=batch(g,machined,new T.CylinderGeometry(.5,.5,1,12))
  const disk=batch(g,solid,new T.CylinderGeometry(.5,.5,1,20))
  const unit=batch(g,emissive,new T.CylinderGeometry(.5,.5,1,12))
  const print=channel(g,letters,light)
  function world(a,b,c){return [x+n[1]*a+n[0]*c,b,z-n[0]*a+n[1]*c]}
  // 発光面と被照面を別々に作る。法線の背後へ回る光を抑える。
  function beam(u,y,v,l,rgb,r,soft,dir,day=0){
    const [dx,dy,dz]=dir
    light.rig.line(world(u-l*.5,y,v),world(u+l*.5,y,v),rgb,r,soft,0,[n[1]*dx+n[0]*dz,dy,-n[0]*dx+n[1]*dz],day)
  }
  function add(){
    for(const fn of [box,metal,pipe,disk,lens,unit]){
      const mesh=fn.add()
      fn.close()
      if(!mesh.count){g.remove(mesh)}
      else mesh.computeBoundingBox()
    }
  }
  return {g,light,solid,machined,emissive,box,metal,lens,pipe,disk,unit,beam,print,world,add,...data}
}
const brass=0xc39661,ink=0x25252a,alloy=0xc9c4b4,edgeSteel=0x666a71,front=V(0,0,1)
function exhibit(S,start){
  if(S.key==='P04'&&start<9)return start<5?'beira':'maputo'
  if(S.key==='P04'&&start>51)return start<54?'amman':'wadi'
  if(S.key==='P04'&&start>40)return 'lima'
  if(S.key==='P14'&&start>15&&start<19)return start<18?'poster':'hanoi'
  if(S.key==='S02'&&start<10)return 'textile'
  if(S.key==='S02'&&start<20)return start<18?'white':'tunis'
  if(S.key==='S02'&&start<32)return start<28?'blue':'wood'
  if(S.key==='S02'&&start<46)return start<42?'blue':'algeria'
  if(S.key==='S02'&&start<58)return 'baltic'
  if(S.key==='S02')return 'union'
}
function threshold(S,x,d,w,h,style){
  if(style==='beira'||style==='maputo')return coastThreshold(S,x,d,w,h,style)
  // 外から見通せる部分。実写にない背面は暗部で終端とし、原点を開口中心に固定する。
  const {box,metal,beam,lens,pipe,print}=S
  const z=d-2.5
  const jordan=style==='amman'||style==='wadi',chile=style==='textile'
  const vn=style==='hanoi'||style==='poster',lim=style==='lima',white=style==='white'
  const width=w-.124,edge=width*.5
  const wood=style==='wood',blue=style==='blue',grid=style==='baltic',clear=grid||style==='algeria'||style==='union'
  const wall=blue?0x142339:wood?0xb88457:clear?0xd2c9af:jordan?0x95512d:chile?0xd9b6a1:vn||white?0xeadccd:lim?0xa8151e:0x182033
  const floor=jordan?0x8d7655:chile||white?0xcdc5b3:lim?0x606368:0x575869
  const light=clear?[1.637,1.541,1.262]:wood?[2.836,1.927,1.08]:jordan?[4.269,2.173,.898]:vn?[3.317,2.656,2.01]:white?[3.76,3.958,3.696]:chile?[3.328,2.674,2.143]:lim?[2.6,2.3,2.1]:[1.82,1.36,1.226]
  const glow=jordan?0xffbf66:vn?0xf8cd8a:white?0xe8faff:0xffe4c4
  box(x,.008,d-1.211,width,.018,2.804,floor)
  box(x,h-.086,d-1.227,w,.057,2.895,black)
  box(x,h*.5,z-.049,width,h,.09,wall)
  for(const a of [-1,1]){
    const side=x+a*(edge+.026)
    box(side,h*.5,d-1.26,.054,h,2.518,wall)
    metal(side-a*.043,.049,d-1.25,.039,.087,2.471,0x433c3c)
    if(jordan||chile){
      lens(side-a*.04,.121,d-1.423,.017,.024,2.029,glow)
      for(let j=0;j<(jordan?41:16);j++)box(side-a*.038,h*.5,z+.077+j*(jordan?.061:.151),.018,h-.24,.015,jordan?0xa2683d:0xc2a18e)
    }
    // 開き戸の裏、小口と縦の引手
    const u=x+a*(edge-.054)
    metal(u,h*.476,d-.581,.057,h-.156,1.143,0x535052)
    box(u-a*.032,h*.476,d-.592,.013,h-.22,1.077,wall)
    metal(u-a*.069,1.125,d-1.006,.038,.439,.035,0xe3d2b6)
    for(let y of [.931,1.313])metal(u-a*.056,y,d-1.006,.069,.021,.021,alloy)
    metal(x+a*(edge-.147),h-.165,d,.254,.034,.095,edgeSteel)
  }
  for(const v of [d+.153,z+.78]){
    box(x,h-.124,v,.743,.04,.184,ink)
    lens(x,h-.15,v,.671,.012,.128,glow)
    beam(x,h-.201,v,.621,light.map(v=>v*.787),5.31,.839,[0,-.93,-.226],.475)
  }
  beam(x,1.585,d+.167,w*.742,light.map(v=>v*.681),6.026,.782,[0,-.881,.498],.576)
  if(blue){
    box(x,h*.51,z+.051,width*.69,h*.86,.054,0x142134)
    lens(x,h*.781,z+.089,.648,.024,.024,0x65abdc)
    beam(x,1.647,z+.524,.591,[.071,.313,.825],2.774,.393,[0,-.194,-.967],.215)
  }else if(grid){
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      const u=x+(i-2)*.415,v=.269+j*.441
      box(u,v,z+.053,.407,.429,.104,0xe7e3d7)
      if((i*12+j*7)%9<4)box(u,v,z+.117,.151,.176,.028,0xabafa1)
    }
  }else if(style==='union'){
    for(let i=-3;i<=3;i++){
      metal(x+i*.286,h*.491,z+.086,.029,h-.21,.06,0x747777)
      box(x+i*.286,h*.49,z+.043,.267,h-.263,.043,i%3?0x283d40:0x365052)
    }
  }else if(style==='algeria'){
    for(let i=0;i<7;i++){
      const t=2*Math.PI*i/7
      pipe(x+.263*Math.cos(t),1.448+.263*Math.sin(t),z+.148,.186,.036,.187,[0xee9943,0xc8392b,0xecdcba,0x107361,0x68ad8a,0x74a7aa,0xe49134][i],0,half)
    }
  }else if(jordan||wood){
    const wooden=style==='amman'||wood
    if(wooden){
      for(let j=0;j<38;j++){
        const u=x+(j-18.5)*.056
        box(u,h*.5,z+.113,.031,h-.198,.092,[0x8b462a,0x783e28,0xab7445,0xb57339][(j*173)%7%4])
        if(j%4===1)lens(u+.019,h*.522,z+.096,.012,h-.293,.049,glow)
      }
    }else{
      box(x,1.121,z+.113,1.529,1.988,.197,0x7e4222)
      box(x,1.117,z+.249,1.208,1.522,.101,0x4a2b23)
      box(x,.472,z+.411,1.748,.907,.342,0x6a3624)
      metal(x,.948,z+.414,1.81,.047,.388,0x865633)
      lens(x,1.917,z+.311,1.206,.024,.031,0xf8bc62)
    }
  }else if(vn){
    for(let j=0;j<8;j++){
      const u=x+(j-3.5)*.278
      const col=[0x7d201d,0xe9ac1f,0x0d8366,0xdf3343][j%4]
      box(u,.262,z+.052,.273,.49,.07,col)
      if(style==='poster'){
        for(let i=0;i<5;i++)box(u,.731+i*.437,z+.047,.273,.427,.07,[0xf6c245,0x2f988c,0xd65b41,0x69739b][(j+i)%4])
      }
    }
    if(style==='hanoi'){
      pipe(x,1.979,z+.093,.512,.092,.512,0x952527,0,half)
      pipe(x,1.979,z+.148,.412,.021,.412,brass,0,half)
      print('V I E T  N A M',V(x,1.462,z+.086),front,1.116,.172,.014,S.light.material(5,null,[.667,.136,.079]))
    }
  }else if(chile){
    for(let j=-6;j<=6;j++){
      const u=x+j*.157
      box(u,h*.5,z+.193,.146,h-.174,.067,[0xe5bba5,0xdd975c,0xc67052,0xd49577,0xf0b390][(j+7)%5],-.284)
      for(let y of [1.08,1.152,1.618,2.232,2.282])box(u,y,z+.232,.144,.031,.007,0xbd5341,-.284)
    }
    lens(x,.129,z+.321,1.981,.034,.034,glow)
    if(x<7.48)print('Chile',V(x,.737,z+.289),front,1.37,.462,.024,S.light.material(5,null,[.61,.026,.062]))
    else for(let j=0;j<3;j++)metal(x-.804+j*.14,1.081,z+.331,.036,1.919,.046,0xc97b4b)
  }else if(lim){
    for(let i=-2;i<=2;i++)for(let j=0;j<6;j++){
      box(x+i*.371,.30+.41*j,z+.084,.287,.28,.08,0x661824,0,0,Math.PI*.25)
    }
  }else if(white){
    for(let a of [-1,1])for(let j=0;j<3;j++){
      metal(x+a*.454,.856+j*.472,z+.155,.557,.371,.054,0x9d815b)
      box(x+a*.454,.856+j*.472,z+.194,.513,.324,.037,0xb4a58d)
    }
  }else{
    pipe(x,1.421,z+.155,.881,.148,.881,0xd7a568,0,half)
    pipe(x,1.421,z+.235,.813,.019,.813,0x936045,0,half)
    for(let j=0;j<12;j++)metal(x,1.421,z+.258,.658,.012,.012,brass,0,0,Math.PI*j/12)
  }
}
function door(S,row){
  // 原点を各開口の左下にし、元の記録画像の引き延ばしを避ける。各戸の背面に室内側の暗がりを設ける。
  const [start,base,d,w,h,nx,nz]=row
  const {box,metal,pipe,beam,lens,key}=S
  const cx=start+w*.5,top=h+base
  const style=key==='P04'||key==='P14'?1:0
  const angle=Math.atan2(nx,nz)-S.g.rotation.y
  const cos=Math.cos(angle),sin=Math.sin(angle)
  const parts=(fn,x,y,z,l,b,t,c,pitch=0,roll=0)=>fn(start+x*cos+z*sin,y,d-x*sin+z*cos,l,b,t,c,angle,pitch,roll)
  function panel(...args){parts(box,...args)}
  function brushed(...args){parts(metal,...args)}
  function tube(...args){parts(pipe,...args)}
  const jamb=.073,lintel=top-.079
  const leaf=(w-2*jamb-.009)/2
  const finish=key==='P04'?0x646871:key==='P14'?0x4d535d:0x515764
  // 47-4のP15。公式168-1の開いた二つの入口。中央の角柱と周りの見付けは残す。
  const mobileBay=key==='P14'&&(Math.abs(start-28.4172)<.001||Math.abs(start-31.0094)<.001)
  const opening=mobileBay?'mobility':exhibit(S,start)
  if(mobileBay){
    panel(w*.5,top*.5,-1.218,w,top,.046,0x151823)
    panel(w*.5,top-.093,-.576,w-.148,.034,1.218,0x282b32)
    panel(w*.5,.012,-.584,w-.148,.022,1.235,0x4f5360)
    for(const dir of [-1,1]){
      const u=w*.5+dir*(w*.5-.107)
      brushed(u,lintel*.5,-.566,.064,lintel-.088,1.124,finish)
      panel(u-dir*.037,lintel*.5,-.586,.012,lintel-.158,1.016,0x242932)
      brushed(u-dir*.073,1.024,-.917,.039,.376,.031,alloy)
      for(const y of [.87,1.179])brushed(u-dir*.055,y,-.917,.059,.019,.022,alloy)
    }
  }else if(!opening)panel(w*.5,top*.5,-.211,w,top,.051,0x131722)
  else threshold(S,cx,d,w,top,opening)
  brushed(w*.5,.009,.009,w,.018,.245,0x979995)
  for(const off of [.092,.104,.116])panel(w*.5,.0185,off,w,.001,.005,steel)
  brushed(w*.5,top-.037,.008,w,.074,.155,steel)
  panel(w*.5,lintel+.0025,.005,w,.005,.082,seam)
  for(const a of [-1,1]){
    const mid=w*.5+a*(leaf*.5+.0045)
    const out=w*.5+a*(w-jamb)*.5
    const lock=w*.5+a*.124
    brushed(out,(lintel+.023)*.5,.008,jamb,lintel-.013,.155,steel)
    brushed(out-a*.034,lintel*.5,.09,.005,lintel,.009,edge)
    if(opening)continue
    panel(mid+a*(leaf-.013)*.5,lintel*.5,-.003,.019,lintel,.083,seam)
    const low=.029
    const insert=style===1?.234:.186,window=style===1?.181:.596
    const y=style===1?1.036:1.488
    const a0=y-window*.5,a1=y+window*.5,ww=style===1?.185:.161
    const inner=mid-a*leaf*.5,outer=mid+a*leaf*.5
    const hole=inner+a*(style===1?leaf-.117:insert+ww*.5)
    if(style===1){
      panel(mid,(low+lintel)*.5,.001,leaf-.012,lintel-low-.006,.068,finish)
      if(a===1){
        // 角型の落し込み引手。扉の小窓とは異なる位置。
        brushed(inner+.062,y,.044,.108,.212,.018,0x737e88)
        panel(inner+.062,y,.054,.083,.181,.004,seam)
        brushed(inner+.034,y,.061,.015,.158,.012,chrome)
      }
    }else{
      panel(mid,(low+a0)*.5,.001,leaf-.012,a0-low,.068,finish)
      panel(mid,(a1+lintel-.005)*.5,.001,leaf-.012,lintel-a1-.005,.068,finish)
      const ix=inner+a*.006,ox=outer-a*.006
      const l=hole-a*ww*.5,r=hole+a*ww*.5
      panel((ix+l)*.5,y,.001,Math.abs(ix-l),window,.068,finish)
      panel((ox+r)*.5,y,.001,Math.abs(ox-r),window,.068,finish)
      for(const j of [-1,1]){
        brushed(hole+j*(ww-.015)*.5,y,.004,.015,window,.078,0x303944)
        brushed(hole,y+j*(window-.017)*.5,.004,ww-.03,.017,.078,0x353b43)
        brushed(hole+j*(ww-.035)*.5,y,.017,.005,window-.034,.006,0x666f76)
      }
      brushed(hole,y,-.007,ww-.03,window-.034,.01,0x172436)
      for(const height of [.978,1.33]){
        tube(lock,height,.045,.044,.024,.044,handle,half)
        tube(lock,height,.082,.026,.052,.026,handle,half)
      }
      tube(lock,1.154,.107,.029,.381,.029,chrome)
      tube(lock,.873,.041,.047,.017,.047,edge,half)
      panel(lock,.873,.051,.004,.017,.003,seam)
    }
    brushed(mid,.083,.037,leaf-.014,.088,.004,0x666c78)
    for(const at of [.214,lintel*.48,lintel-.197]){
      const hx=outer-a*.006
      tube(hx,at,.043,.024,.117,.024,0x858d96)
      tube(hx,at,.043,.025,.007,.025,black)
    }
    brushed(inner+a*.139,lintel-.192,.044,.046,.149,.018,edge)
  }
  // 天井の奥、扉の前から床と見込み面を照らす。
  if(opening)return
  const shade=key==='S02'&&start<21?[1.,.692,.625]:[.843,.894,1.02]
  const fixture=d+.624
  box(cx,top-.061,fixture,.536,.073,.156,black)
  lens(cx,top-.103,fixture,.476,.011,.103,0xfffbef)
  beam(cx,top-.138,fixture,.479,shade,3.68,.496,[0,-.87,-.52])
}
function bracket(S,x,reach){
  const {box,metal,lens,profile,key}=S
  const [lo,hi,face,under]=profile
  const y=hi+.049,z=face-.024
  // 梁を上下から挟む金具と、2灯それぞれに傾いた反射板。
  metal(x,hi+.008,z,.112,.016,.148,steel)
  metal(x,lo-.009,z,.112,.018,.148,steel)
  metal(x,(lo+hi)*.5,face+.061,.096,hi-lo,.021,steel)
  if(reach>.01)metal(x,y,z+reach*.5,.078,.057,reach+.039,steel)
  // 168-0、q4Lo-j-nnrk 14秒。ベトナム正面で見える二対。梁上の台と裏に下がる中央の金具。
  const vn=key==='P14'&&(Math.abs(x-18.284)<.001||Math.abs(x-20.989)<.001)
  if(vn){
    metal(x,hi+.043,z+.014,.468,.028,.102,0x282b32)
    metal(x,lo-.011,face+.049,.142,.025,.117,0x303338)
    metal(x,lo+.055,face+.108,.047,.224,.037,0x24272d,0,-.548)
    metal(x,lo-.046,face+.164,.061,.026,.039,0x45474b)
  }
  for(const s of [-1,1]){
    const a=s*.227
    const up=x+s*.164,base=key==='S02'?under-.009:Math.min(under+.08,lo-.128)
    metal(x+s*.145,y+.062,z+reach+.039,.028,.135,.042,0x414649,0,.411)
    metal(x+s*.081,y,z+reach,.146,.066,.049,black,0,0,s*.27)
    const pitch=1.028
    // +z 側の背面に放熱フィン。-z 側の光は上向きに看板へ。
    const cy=y+.134,cz=z+reach+.058
    box(up,cy,cz,.249,.211,.079,0x30343a,a,pitch)
    if(vn){
      // 背面の浅い張出しと折れ返しの縁。光軸・レンズ・点灯時刻は維持。
      const edge=(dx,dy,dz,w,h,d,color)=>{
        const r=dy*Math.sin(pitch)+dz*Math.cos(pitch)
        metal(up+dx*Math.cos(a)+r*Math.sin(a),cy+dy*Math.cos(pitch)-dz*Math.sin(pitch),cz-dx*Math.sin(a)+r*Math.cos(a),w,h,d,color,a,pitch)
      }
      edge(0,0,.047,.249,.21,.012,0x202328)
      edge(0,.073,.056,.202,.026,.01,0x4b4f55)
      for(const k of [-1,1])edge(k*.123,0,.002,.011,.205,.113,0x1f2228)
    }
    for(let i=-2;i<=2;i++){
      const du=i*.0386
      metal(up+du*Math.cos(a)+.024*Math.sin(a),cy-.041,cz-du*Math.sin(a)+.024*Math.cos(a),.013,.171,.022,0x44464b,a,pitch)
    }
    lens(up-.022*Math.sin(a),cy+.037,cz-.022*Math.cos(a),.209,.163,.008,0xf1eee5,a,pitch)
    const down=x+s*.145
    metal(x+s*.066,(lo+base)*.5,z-.062,.062,lo-base,.057,black)
    const dip=-1.111
    box(down,base-.049,z-.077,.227,.195,.064,black,a,dip)
    lens(down-.017*Math.sin(a),base-.081,z-.077-.017*Math.cos(a),.187,.149,.009,0xfffcf1,a,dip)
    for(const sign of [-1,1]){
      const h=sign*.074
      metal(down+h-.007,base-.012,z-.058,.012,.123,.026,0x595c64,a,dip)
    }
  }
}
function awning(S){
  const {box,metal,beam,profile,joints,key}=S
  const [lo,hi,z,under,inner,outer]=profile
  const tun=x=>key==='S02'&&x>11.41&&x<24.71
  for(const [i,x] of joints.entries()){
    if(tun(x))continue
    const before=joints[i-1],next=joints[i+1]
    const separate=key!=='S17'&&(before==null||x-before>1.65)&&!redCrossBay(S,x,z,true)&&!unFixture(S,x)
    const reach=key==='S02'&&x>24?.481:key==='P04'&&x>36&&x<48?.364:key==='P13'?.171:0
    const replaced=key==='P04'&&x<24
    if(separate&&!replaced)bracket(S,x,reach)
    const f=key==='C20'||key==='P04'
    if(separate&&!replaced){
      const bright=f?[1.836,1.452,.938]:[1.515,1.436,1.302]
      const warm=key==='P14'&&x>11&&x<24
      if(reach>.3){
        beam(x,hi+.165,z+reach,.48,bright,5.681,.912,[0,.894,-.41])
        beam(x,hi+1.013,z+reach+.227,2.37,bright.map(v=>v*1.172),5.382,1.342,[0,.82,-.51])
        // ムラを保ったまま上方に戻る拡散光。街路側へは投射しない。
        beam(x,hi+2.714,z+reach+1.124,2.966,bright.map(v=>v*1.271),5.114,1.752,[0,-.058,-1])
      }else beam(x,hi+.187,z+.008,.396,warm?[1.57,.435,.267]:bright,4.66,.698,[0,.834,-.71])
      beam(x,under-.151,z-.151,.457,warm?[1.297,.49,.286]:[1.58,1.503,1.414],5.054,.52,[0,-.848,-.39])
    }
    if(next==null||next-x<.61||tun((x+next)*.5))continue
    if(redCrossBay(S,(x+next)*.5,z,true)||unSoffit(S,(x+next)*.5))continue
    const gap=next-x
    const length=outer-inner
    const mid=x+gap*.5
    const v=(inner+outer)*.5
    // 下面の波形鋼板を52mm成の山形に折る。途中の点灯金具には干渉させない。
    const count=Math.ceil((gap-.174)/.114)
    for(let j=0;j<count;j++){
      const dx=(j+.5)*(gap-.174)/count
      const t=x+.087+dx
      metal(t,under-.027,v,.047,.013,length-.02,0x696e74)
      for(const sign of [-1,1])metal(t+sign*.034,under-.014,v,.032,.009,length-.02,0x565b62,0,0,sign*.772)
    }
    metal(mid,under-.016,outer-.012,gap-.17,.043,.024,steel)
    box(mid,under-.032,inner+.023,gap-.176,.056,.046,black)
    if(unFixture(S,x))continue
    metal(x,under-.055,v,.092,.106,length,0x3e4449)
    metal(x,under-.109,v,.122,.014,length,0x737984)
  }
}
// 門の枠と絵扉は常駐する。館内の転送中は閉じた状態で見せる。
// 区画41の遠景はよしもとと共用。入口の幅6.40m・高さ5.38mに一致する2面だけ退ける。
function conchDoorway(S,low){
  const mesh=low.find(m=>m.userData.group===+S.group&&m.userData.label==='2-1-0')
  const g=mesh?.geometry,ix=g?.index,p=g?.attributes.position
  if(!p||!ix)return
  const {x,z,n}=S
  let corner=0
  function at(j){
    const dx=p.getX(j)-x,dz=p.getZ(j)-z
    if(Math.abs(dx*n[0]+dz*n[1])>.012)return false
    const u=dx*n[1]-dz*n[0],y=p.getY(j)
    if(Math.abs(Math.abs(u)-3.2)>.012||Math.min(Math.abs(y+.026),Math.abs(y-5.357))>.012)return false
    corner|=1<<((u>0?1:0)+(y>2?2:0))
    return true
  }
  const face=[]
  for(let j=0;j<ix.count;j+=3){
    corner=0
    if(at(ix.getX(j))&&at(ix.getX(j+1))&&at(ix.getX(j+2)))
      face.push([j,ix.getX(j),ix.getX(j+1),ix.getX(j+2),corner])
  }
  if(face.length!==2||(face[0][4]|face[1][4])!==15||face[0][4]===face[1][4])return
  let opened=false
  S.commonsNear=pos=>{
    const dx=pos.x-x,dz=pos.z-z
    const near=pos.y<11&&dx*dx+dz*dz<(opened?22*22:18*18)
    if(opened!==near){
      for(const [i,a,b,c] of face){
        ix.setX(i+1,near?a:b)
        ix.setX(i+2,near?a:c)
      }
      ix.needsUpdate=true
      opened=near
    }
    return near
  }
}

// モナコ館。地図から入口へ移動した直後、半径6mの遠景が半径4.5mの風除室を覆う。
// 区画5の受信中だけ軒下を開く。座標は hall-c10-kit と hall-c10-main の主棟に合わせる。
function monacoEntrance(scene,light,low){
  const x=32.8478,z=-266.9091
  const get=label=>low.find(m=>m.userData.group===5&&m.userData.label===label)
  const walls=get('2-0-0'),ceiling=get('')
  const w=walls?.geometry.attributes.position,f=ceiling?.geometry.attributes.position
  if(w?.count!==192||f?.count!==44)return
  const source=[]
  function record(attr,i){
    const y=attr.getY(i)
    if(Math.abs(y-.5)>.003)return false
    source.push([attr,i,y])
    return true
  }
  // 柱列の両端を含む円弧の鉛直な外壁と、その下面だけを対象にする。
  for(let i=0;i<10;i++){
    const a=(97.58-i*22.54)*Math.PI/180,j=[121,118,123,125,127,129,131,133,135,137][i]
    const u=w.getX(j),v=w.getZ(j)
    if(Math.hypot(u-x-6.04*Math.cos(a),v-z-6.04*Math.sin(a))>.068||!record(w,j))return
    const top=j===118?119:j-1
    if(Math.abs(w.getY(top)-13.308)>.006||Math.hypot(w.getX(top)-u,w.getZ(top)-v)>.004)return
    let matched=false
    for(let k=22;k<44;k++)if(Math.hypot(f.getX(k)-u,f.getZ(k)-v)<.004)matched=true
    if(!matched)return
  }
  for(let k=22;k<44;k++){
    const d=Math.hypot(f.getX(k)-x,f.getZ(k)-z)
    if(d<5.88||d>8.39||!record(f,k))return
  }
  let lobby,open=false
  return pos=>{
    const r=open?13:11
    const next=walls.visible&&ceiling.visible&&pos.y<5.17&&pos.x>x-1.8&&pos.z<z+4.75&&
      (pos.x-x)**2+(pos.z-z)**2<r*r
    if(next===open)return
    if(!lobby)lobby=monacoLobby(scene,light,x,z)
    for(const [a,k,y] of source)a.setY(k,next?5.17:y)
    w.needsUpdate=f.needsUpdate=true
    open=lobby.visible=next
  }
}
// 同じ円弧、階段の芯と踊り場、扉の敷物。表示を切り替えたら館内の形状に任せる。
function monacoLobby(scene,light,x,z){
  const g=new T.Group()
  g.name='C10　受信中の玄関'
  const mat=incandescent(light,[1,.936,.855],.73,1.08)
  const box=batch(g,mat),disc=batch(g,mat,new T.CylinderGeometry(.5,.5,1,32))
  const white=0xfffefb,steel=0x77818a,blue=0x24659a,trim=0x3c5162
  const along=(r,a)=>[x+r*Math.cos(a*Math.PI/180),z+r*Math.sin(a*Math.PI/180)]
  function wall([a,b],[c,d],bottom,top,width,tone){
    box((a+c)/2,(bottom+top)/2,(b+d)/2,Math.hypot(c-a,d-b)+.006,top-bottom,width,tone,-Math.atan2(d-b,c-a))
  }
  const span=(r,a,b,y,h,w,color)=>wall(along(r,a),along(r,b),y,h,w,color)
  disc(x,.006,z,8.96,.048,8.96,0xb2aea7)
  disc(x,5.145,z,11.95,.05,11.95,white)
  disc(x,2.57,z,1.20,5.12,1.20,white)
  const bend=[-69.1,-61.3,-43.2,-25.2,-7.3,10.7,28.5,46.3,64.6,82.6,100.9]
  for(const a of bend){
    const [mx,mz]=along(4.5,a)
    box(mx,2.56,mz,.054,5.15,.084,steel,-(90+a)*Math.PI/180)
  }
  for(let a=-72;a<101;a+=6){
    span(4.39,a,a+6,2.72,2.99,.43,trim)
    span(4.38,a,a+6,2.68,2.72,.46,steel)
  }
  for(const [a,b] of [[-45,-28.5],[65,82]])span(3.92,a,b,.031,.041,1.02,0x79573e)
  // 階段室の下枠は window-runs.js の012、退出側は主棟と同じ敷居に合わせる。
  for(const [mx,mz,nx,nz,w,door] of [[36.5,-269.6,.8269,-.5623,.45,true],[34.105,-262.638,.2827,.9592,.53,false]]){
    const rot=-Math.atan2(-nx,nz)
    const piece=(u,v,y,b,d,h,tone)=>box(mx+nz*u+nx*v,y,mz-nx*u+nz*v,b,h,d,tone,rot)
    piece(0,-.08,.016,w*2,.44,.032,steel)
    if(door){
      // ドア脇の縦長のはめ殺しと上枠。敷居とは原点が異なる。
      const side=(a,b,lo,hi,d0,d1,k)=>{
        const u=(a+b)/2,v=(d0+d1)/2
        box(36.10701325+nz*u+nx*v,(lo+hi)/2,-270.03440443-nx*u+nz*v,b-a,hi-lo,d1-d0,k,rot)
      }
      side(-1.044,-.957,-.026,2.721,-.012,.197,steel)
      side(-.131,-.046,-.026,2.721,-.008,.158,steel)
      side(-1.46,-1.044,2.262,2.322,-.011,.097,steel)
      side(-1.46,-1.414,-.026,2.27,-.177,.009,steel)
      side(-1.414,-1.009,.02,2.224,-.177,-.145,0x26343f)
      for(const h of [-.026,2.224])side(-1.414,-1.009,h,h+.046,-.177,.009,steel)
    }else{
      for(const u of [-.52,.52])piece(u,0,1.375,.048,.048,2.69,steel)
      piece(0,0,2.34,1.04,.044,.044,steel)
    }
  }
  // 天井の弧を刻む溝。奥の低い位置と吹抜けの天井を分ける。
  for(const [r,a,b,h,tone] of [[3.35,118,207,2.62,0xffffff],[3.02,221,287,2.62,steel],
    [2.72,120,300,5.12,0xffffff],[3.9,-60,96,5.12,0xffffff],[2.9,-36,72,5.12,steel]]){
    for(let i=a;i<b;i+=9)span(r,i,Math.min(b,i+9),h-.014,h,.056,tone)
  }
  // 左側は17段の回り階段。段鼻と濃い笠木を少ない部材で表す。
  const rise=(2.99-.03)/17
  for(let i=0;i<17;i++){
    const a=-9.2+i*218.5/17,b=a+218.5/17,y=.03+rise*(i+1)
    span(1.4,a,b,y-rise,y,1.6,0xd6d0c5)
    span(.62,a,b,y+1.02,y+1.09,.078,0x5c3427)
  }
  // 同じ勾配で笠木を通し、段ごとの切れ目で階段が角張らないようにする。
  const rail=a=>Math.min(4.04,1.06+rise/2+2.96*Math.max(0,Math.min(1,(a+9.2)/218.5)))
  for(let a=-18.7;a<218;a+=5){
    const b=Math.min(218,a+5),y=rail(a),h=rail(b)
    const [u,v]=along(2.245,a),[m,n]=along(2.245,b)
    const l=Math.hypot(u-m,v-n)
    span(2.238,a,b,0,(h+y)/2-.036,.077,a<113||a>213?white:blue)
    box((m+u)/2,(y+h)/2-.033,(n+v)/2,Math.hypot(l,h-y)+.009,.071,.12,0x5c3427,-Math.atan2(n-v,m-u),0,Math.atan2(h-y,l))
  }
  wall(along(.61,275.3),along(2.2,212.6),0,2.62,.052,white)
  for(let a=112;a<290;a+=6){
    if(a>=220)span(3.91,a,Math.min(a+6,290.1),0,5.14,.13,white)
    if(a<192)span(4.45,a,Math.min(192,a+6),0,5.14,.09,blue)
    span(2.19,a,a+6,2.62,2.99,4.28,a<216?blue:white)
  }
  // ロビー奥。二つの展示室の間だけ通用扉が奥に下がる。
  const p2=along(4.21,204.8),e1=along(5.9,204.5),e2=along(5.98,214.9)
  wall(along(4.28,191.5),p2,0,5.14,.09,blue)
  wall(p2,e1,0,5.14,.09,0x205585)
  wall(e1,e2,0,5.14,.09,0x205585)
  wall(e2,along(4.79,220.5),0,5.14,.09,white)
  wall(along(4.79,220.5),along(3.9,219.8),0,5.14,.09,white)
  span(5.86,206.6,213.6,.03,2.08,.055,0x2a2e33)
  for(const [u,v,w,h,b,tone] of [[.42,1.62,.34,.3,.1,white],[.42,1.74,.22,.06,.11,trim],[.32,.92,.24,.62,.09,white],[.32,1.2,.135,.137,.11,0xbd2035]]){
    const a=Math.atan2(e1[1]-p2[1],e1[0]-p2[0])
    box(p2[0]+u*Math.cos(a)-(.044+b/2)*Math.sin(a),v+h/2,p2[1]+u*Math.sin(a)+(.044+b/2)*Math.cos(a),w,h,b,tone,-a)
  }
  for(const a of [264.4,273.6])span(3.805,a,a+9,.03,2.13,.079,0x849199)
  span(3.79,263.3,283.7,2.13,2.20,.07,steel)
  span(3.79,285.6,287.1,.95,1.20,.07,steel)
  const [fx,fz]=along(2.62,3)
  disc(fx,.043,fz,.28,.025,.28,0x222529)
  box(fx,.55,fz,.028,1,.028,steel)
  box(fx,1.135,fz,.026,.18,.34,white,-Math.PI/60)
  wall(along(3.91,290),along(4.5,290.9),0,5.14,.12,white)
  for(const put of [box,disc]){put.add();put.close()}
  scene.add(g)
  return g
}

// 47-4。低精細では共用棟の庇の先が一枚の壁になり、六つの戸口をまとめて隠していた。
// 近景と共通の建具寸法で壁を軒下へ戻す。区画47の遠景の子にして、切替時に残さない。
function sharedPorch(s,low){
  const get=label=>low.find(m=>m.userData.group===47&&m.userData.label===label)
  const shell=get('2-2-0'),base=get('')?.geometry,g=shell?.geometry
  const name='47-4 三館の軒下と出入口（遠景）'
  if(s.group!=='47'||shell?.getObjectByName(name)||g?.index?.count!==2425*3||base?.index?.count!==305*3)return
  const p=g.attributes.position,b=base.attributes.position,I=g.index.array,J=base.index.array
  const {world,doors,profile,joints}=s
  if(p.count!==3061||b.count!==319||doors.length!==6||Math.abs(s.w-36.5834)>.01)return
  const check=(a,j,list)=>list.every((id,k)=>a[3*j+k]===id)
  if(!check(I,1515,[1809,1810,1811,1809,1811,1812])||
     !check(J,217,[221,222,223])||!check(J,219,[225,222,221]))return
  const at=(attr,k)=>[attr.getX(k),attr.getY(k),attr.getZ(k)]
  function match(attr,k,u,h,v){
    const a=at(attr,k)
    return world(u,h,v).every((x,i)=>Math.abs(x-a[i])<.012)
  }
  if(!match(p,1809,36.677,3.719,1.74)||!match(p,1810,-1.644,3.718,1.8)||
     !match(p,1811,-1.644,.467,1.8)||!match(p,1812,36.677,.467,1.74)||
     !match(b,221,.087,.467,-23.775)||!match(b,222,36.677,.467,1.74)||
     !match(b,223,-1.644,.467,1.8)||!match(b,225,36.633,.468,-26.155))return
  if(![3.1956,5.7878,15.8064,18.3986,28.4172,31.0094].every((x,i)=>{
    const [u,y,d,w,h]=doors[i]
    return Math.abs(u-x)<.002&&Math.abs(y+h-2.979)<.002&&Math.abs(d+2.0163)<.002&&Math.abs(w-2.3634)<.002
  }))return

  const P=[],C=[],K=[],bottom=-.026
  function face(a,b,c,d,col){
    const k=P.length/3
    for(const q of [a,b,c,d]){P.push(...q);C.push(col>>16,col>>8&255,col&255)}
    K.push(k,k+1,k+2,k,k+2,k+3)
  }
  const height=(a,y)=>[a[0],y,a[2]]
  const panel=(a,b,y,h,c)=>face(height(a,y),height(b,y),height(b,h),height(a,h),c)
  const wall=(l,r,y,h,d,c)=>panel(world(l,0,d),world(r,0,d),y,h,c)
  const side=(x,d,e,y,h,c)=>panel(world(x,0,d),world(x,0,e),y,h,c)
  const flat=(l,r,y,d,e,c)=>face(world(l,y,d),world(r,y,d),world(r,y,e),world(l,y,e),c)
  function box(x,y,z,w,h,d,c){
    const l=x-w/2,r=x+w/2,a=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2
    wall(l,r,a,t,f,c);wall(r,l,a,t,k,c)
    side(l,k,f,a,t,c);side(r,f,k,a,t,c)
    flat(l,r,t,f,k,c);flat(l,r,a,k,f,c)
  }
  // 下面217と219が戸口を横切っていた。元の四隅で下げ、残す側面と裏側の継ぎ目を塞ぐ。
  const rim=[223,221,225,222].map(i=>at(b,i)),foot=rim.map(q=>height(q,bottom))
  face(...foot,0x525762)
  for(let i=0;i<3;i++)face(rim[i],rim[i+1],foot[i+1],foot[i],0x45464b)

  // 軒先の上辺は元の屋根に接続する。下端・軒天・梁は既存の awning と同じ位置。
  const [lo,hi,,under,inner,outer]=profile
  const L=at(p,1810),R=at(p,1809),A=world(0,0,0),B=world(s.w,0,0)
  function lip(x){
    const t=(x+1.644)/38.321
    return [L[0]+t*(R[0]-L[0]),0,L[2]+t*(R[2]-L[2])]
  }
  const U=lip(0),V=lip(s.w)
  face(L,R,height(R,hi),height(L,hi),0x525e6d)
  panel(L,R,lo,hi,0x666c76);panel(L,R,under,lo,0x3e4449)
  panel(L,U,bottom,under,0x515764);panel(V,R,bottom,under,0x515764)
  panel(U,A,bottom,under,0x45464b);panel(B,V,bottom,under,0x45464b)
  face(...[A,B,V,U].map(q=>height(q,under)),0x565b62)
  for(const x of joints)box(x,under-.055,(inner+outer)/2,.092,.106,outer-inner,0x3e4449)

  let edge=0
  for(const [i,[x,y,d,w,h]] of doors.entries()){
    const end=x+w,c=x+w/2,head=y+h
    wall(edge,x,bottom,under,0,0x60616a)
    wall(x,end,head,under,0,0x45464b)
    side(x,d,0,bottom,head,0x515764);side(end,0,d,bottom,head,0x515764)
    flat(x,end,head,d,0,0x303239);flat(x,end,.004,0,d,0x575869)
    // P16 の片開きと P15・P14 の両開き。開口の奥には板を置かない。
    const jamb=i<2?w/2-1.066:.073
    box(c,head-.037,d+.008,w,.074,.155,steel)
    box(c,i<2?.021:.009,d+.009,w,i<2?.034:.018,.245,0x979995)
    for(const sign of [-1,1]){
      box(c+sign*(w-jamb)/2,head/2-.037,d+.008,jamb,head-.074,.155,steel)
      // P15 は hall-p15-room の外開き。P14 は共通建具の内開きが残る。
      if(i===2||i===3){
        const u=12.194+(i===2?4.8:7.39)+sign*1.13
        box(u,1.47,-1.42,.045,2.86,1.08,0x5d6b7c)
      }else if(i>=4)box(c+sign*(w/2-.107),1.45,d-.566,.064,2.812,1.124,0x4d535d)
    }
    if(i<2){
      // myaku-entry の閉じた側と hall-p16 の外向きに90度開く側。
      box(c-.536,1.477,-1.981,1.054,2.853,.044,0x40444d)
      box(c+1.041,1.477,-1.454,.044,2.853,1.054,0x40444d)
      for(const y of [.846,1.12]){
        box(c-.447,y,-1.928,.029,.037,.078,0xa0a0a0)
        box(c+.981,y,-1.016,.078,.037,.029,0xa0a0a0)
      }
      box(c-.447,.983,-1.888,.024,.309,.028,0xafafb1)
      box(c+.941,.983,-1.016,.028,.309,.024,0xafafb1)
    }
    edge=end
  }
  wall(edge,s.w,bottom,under,0,0x60616a)
  for(const x of [3.18,5.67,8.17])box(x,1.49,.056,.095,2.98,.103,0x303239)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(C,3,true))
  geo.setIndex(K);geo.computeBoundingSphere()
  const part=new T.Mesh(geo,s.light.material(0,null,[1,1,1],true))
  part.name=name;part.userData.group=47
  attachDetail(shell,part)
  // 面番号は他の処理も参照する。元の4面だけを縮退し、並びと共有頂点を変えない。
  for(const [index,f]of [[I,1515],[I,1516],[J,217],[J,219]])index[3*f+1]=index[3*f+2]=index[3*f]
  g.index.needsUpdate=base.index.needsUpdate=true
}

// 近景待ちの着地点に重なる遠景の壁だけを開く。退場・近景の読込後は元に戻す。
function landingFront(s,low,group,count,first,ids,x,y,z){
  if(+s.group!==group||s.commonsNear)return
  const m=low.find(m=>m.userData.group===group&&m.userData.label==='2-1-0')
  const ix=m?.geometry.index,j=3*first
  if(ix?.count!==3*count||ids.some((v,i)=>ix.getX(j+i)!==v))return
  const cut=[ids[0],ids[0],ids[0],ids[3],ids[3],ids[3]]
  let open=false
  s.commonsNear=p=>{
    const near=m.visible&&(p.x-x)**2+(p.y-y)**2+(p.z-z)**2<(open?9:4)
    if(near!==open){
      ix.array.set(near?cut:ids,j)
      ix.needsUpdate=true
      open=near
    }
    return near
  }
}

export async function sills(scene,light,letters,ring,low,mobile){
  const attachCommons=await commonsFront(scene,light,low,mobile)
  const swap=switchShed(ring)
  const [data,flowers,orbs,detail]=await Promise.all(['sills','jasmine','orbs','detail'].map(k=>readModel('model/'+k+'.json')))
  const store=new Map(),colliders=[]
  const tick=[]
  for(const info of [...data,...detail]){
    const s=kit(info,scene,light,letters)
    if(!store.has(info.group))store.set(info.group,[])
    store.get(info.group).push(s)
    const block=(a,b,c,d,r=.198)=>{
      const [x,,z]=s.world(a,0,b),[u,,v]=s.world(c,0,d)
      colliders.push([x,z,u-x,v-z,r*r])
    }
    attachCommons(s,block,letters)
    if(info.profile){
      for(const row of info.doors)if(!redCrossBay(s,row[0],row[2],false)&&!unFixture(s,row[0],true))door(s,row)
      awning(s)
    }
    if(info.key==='P13'){
      festival(s,block)
      tick.push(()=>swap(s.g.visible))
    }
    if(s.key==='W02')mountain(s,block)
    else if(s.key==='W04')await brocade(s,block)
    else if(s.key==='W03')flame(s,block)
    else if(s.key==='W10-S'||s.key==='W10-B')theatre(s,block)
    else if(s.key==='W10')waraii(s,block,low)
    else if(s.key==='W09'){
      conch(s,block)
      conchDoorway(s,low)
    }
    else if(s.key==='W11')messe(s,block)
    else if(s.key==='W07')orbital(s,block)
    else if(s.key==='W06')ocean(s,block)
    else if(s.key==='W05')feast(s,block)
    else if(s.key==='W01')studio(s,block)
    else fronts(s,block,tick,flowers,orbs)
    if(s.key==='P14')sharedPorch(s,low)
    if(s.key==='W05')landingFront(s,low,30,1968,1723,[2135,2136,2137,2136,2138,2137],-193.5635,2.142,-285.3268)
    if(s.key==='S02')landingFront(s,low,38,70,66,[98,99,100,98,100,101],-172.9416,1.67,-94.2191)
    s.add()
  }
  function split(k,meshes){
    for(const s of store.get(k)||[]){
      s.attachAtlas?.(meshes)
      s.cutCommons?.(meshes)
    }
    for(const {cut} of store.get(k)||[])for(const [label,ids]of Object.entries(cut)){
      const m=meshes.find(o=>o.userData.label===label)
      if(!m)throw Error('建具の参照先がありません '+label)
      const index=m.geometry.index
      for(const i of ids){
        if(i*3+2>=index.count)throw Error('建具の位置を更新してください '+label)
        index.array[3*i+1]=index.array[3*i+2]=index.array[3*i]
      }
      index.needsUpdate=true
    }
  }
  const lobby=monacoEntrance(scene,light,low)
  function update(groups,t,pos){
    lobby?.(pos)
    for(const {key,hi} of groups){
      const list=store.get(key)
      if(list)for(const part of list)part.g.visible=part.commonsNear?.(pos)||!!hi
    }
    for(const fn of tick)fn(t)
  }
  function blocked(x,z){
    if(stageBlocked(x,z)||indiaFrontBlocked(x,z))return true
    // 関西パビリオンの館内は、外壁の囲いより先に館内の床だけで決める。
    if(kansaiHallLevel(x,z)!==undefined||kansaiHallBlocked(x,z))return kansaiHallBlocked(x,z)
    if(travelRoomBlocked(x,z))return true
    if(northBlocked(x,z))return true
    if(windBlocked(x,z))return true
    if(eastShelterBlocked(x,z))return true
    if(earthBlocked(x,z))return true
    if(italyLeftBlocked(x,z))return true
    if(cabinetBackBlocked(x,z))return true
    if(luxAnnexBlocked(x,z))return true
    if(kansaiSidesBlocked(x,z))return true
    if(villageEavesBlocked(x,z))return true
    if(pavilionLimits(x,z))return true
    if(kansaiAnnexBlocked(x,z))return true
    if(coBeingFeetBlocked(x,z))return true
    if(serviceBayBlocked(x,z))return true
    if(lifeBoxesBlocked(x,z)||gableEdgeBlocked(x,z))return true
    if(villagePassageBlocked(x,z))return true
    if(curveUnitBlocked(x,z))return true
    if(westPairBlocked(x,z))return true
    if(screenYardBlocked(x,z))return true
    if(panelSeamBlocked(x,z))return true
    if(dialogueEntryBlocked(x,z))return true
    if(dhowBasinBlocked(x,z))return true
    if(kuraBlocked(x,z))return true
    if(arenaBackBlocked(x,z))return true
    if(maltaBlocked(x,z))return true
    if(bambooBlocked(x,z))return true
    if(waBlocked(x,z))return true
    if(brocadeRearBlocked(x,z))return true
    if(palmBlocked(x,z))return true
    if(x>615&&x<663&&z>-129&&z<-89){
      const u=x-650.7397257,v=z+99.89174575
      const a=.77474705*u+.63227131*v,h=-.63227131*u+.77474705*v
      if(a>-43&&a<12.34&&h>-.75&&h<.14)return true
      if(h>=.14&&h<1.015){
        for(const [l,r,f]of serviceFronts)if(a>l-.13&&a<r+.13&&h<f+.15)return true
        if(a>-.99&&a<0&&h<.196)return true
      }
    }
    // 32-1の折れ壁。既存の歩行用地図で抜けていた両端と扉前の段を含む。
    if(x> -243&&x< -235&&z> -286&&z< -278){
      const u=x+239.7396288,v=z+283.58030448
      const a=.67765658*u+.73537852*v,h=-.73537852*u+.67765658*v
      if(a> -2.49&&a<4.975&&h>-.67&&h<.236)return true
      if(a>-.055&&a<1.302&&h>=.236&&h<.334)return true
      if(a>1.452&&a<2.804&&h>=.236&&h<.332)return true
      if(a>2.576&&a<4.779&&h>=.236&&h<.526)return true
    }
    for(const [cx,cz,dx,dz,r]of colliders){
      const u=x-cx,v=z-cz
      if(Math.abs(u)>Math.abs(dx)+1||Math.abs(v)>Math.abs(dz)+1)continue
      const a=Math.max(0,Math.min(1,(u*dx+v*dz)/Math.max(.00001,dx*dx+dz*dz)))
      if((u-a*dx)**2+(v-a*dz)**2<r)return true
    }
    return false
  }
  const cloth=new Map()
  for(const [id,items] of store)for(const part of items)if(part.prepareCloth){
    if(part.commonsNear||cloth.has(id))throw Error('入口の描画条件が重複しています '+id)
    cloth.set(id,part)
  }
  return {cloth,split,update,blocked,rampLevel:(x,z)=>kansaiHallLevel(x,z)??villagePassageLevel(x,z)??messeGround(x,z)??conchGround(x,z)??stageGround(x,z)??laughterGround(x,z)??bridgeLevel(x,z)??brocadeGround(x,z)??flameGround(x,z)??feastGround(x,z)??mountainGround(x,z)??rampLevel(x,z)}
}
