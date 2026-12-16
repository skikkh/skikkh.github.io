import {gateArms} from './gate-arms.js'
import {gateGreeting} from './gate-greeting.js'
import {readModel} from './resources.js'
import {yumeshima} from './yumeshima.js'
import {outerWalk} from './outer-walk.js'
import {gateApproach} from './gate-approach.js'
import {sortingStation} from './sorting-station.js'
// 立面は PLATEAU 0-9・44-3。軒天の断面、柱列と機器の列は会期中の
// 移動計測点群を集計。正面向きが +z となる右手系。鋼材の厚み等は推定値。
import * as T from './lib/three.module.min.js'
import {channel,incandescent} from './fixtures.js'
import {contacts} from './contacts.js'
import {batch} from './scenery.js'
const PI=Math.PI, V=(...v)=>new T.Vector3(...v)
const metal=0xafb1af, warm=0xdeddd4, pearl=0xeeeae2, satin=0x8a9094, charcoal=0x303236, rubber=0x252633
const specs=[
 {key:117,cx:556.63,cz:-147.41,u:.77591,v:.63085,span:119.11,edge:14.51,eave:8.21,low:3.48,ridge:-4.28},
 {key:131,cx:-589.42,cz:-286.10,u:.83236,v:.55424,span:146,edge:16,eave:6.84,low:3.19,ridge:-1.85}
]

export function withoutOldGates(meshes){
 for(const mesh of meshes){
   if(![0,44].includes(mesh.userData.group))continue
   const g=mesh.geometry,attr=g.attributes.venue.array,I=g.index.array,keep=[]
   for(let i=0;i<I.length;i+=3){
     const k=attr[I[i]]
     if(k!==116&&k!==117&&k!==131)keep.push(I[i],I[i+1],I[i+2])
   }
   if(keep.length<I.length)g.setIndex(keep)
 }
 return meshes
}

function section(spec,z){
 const {eave,ridge,low,edge}=spec
 const f=Math.abs((z-ridge)/((z>ridge?edge:-edge)-ridge))
 const curve=z>ridge?.61*f+.39*f*f:.27*f+.73*f*f
 return low+(eave-low)*curve
}
function roofSection(parent,near,spec,light,box,led){
 const {span,edge,eave,key}=spec
 const east=key===117
 const half=span/2, count=east?266:300, pitch=2*edge/count
 const cross=new T.Shape()
 // 外周の極薄の鼻先と、下がる船底の断面を分ける。垂直な端面も塞ぐ。
 const stock=east?.009:.012
 const knots=[]
 for(let j=0;j<=count;j++){
   const z=(j-count*.5)*pitch
   const h=section(spec,z)
   knots.push([z,h])
   if(j===0)cross.moveTo(-z,h+.003)
   else cross.lineTo(-z,h+.003)
 }
 cross.lineTo(-edge,eave+.13);cross.lineTo(edge,eave+.13);cross.closePath()
 const roof=new T.ExtrudeGeometry(cross,{depth:span,bevelEnabled:false,steps:1})
 roof.rotateY(PI/2);roof.translate(-half,0,0)
 const shell=new T.Mesh(roof,light.material(8,null,[1,1,1]))
 shell.name='大屋根の船底断面'
 parent.add(shell)
 const cedar=light.material(8,null,[1,1,1])
 // 近景は板ごとの実体。節と板目は現地に見える幅を基に材の局所座標で計算。
 const sections=Math.ceil(span/2),length=span/sections
 const tiles=new T.InstancedMesh(new T.BoxGeometry(),cedar,sections*count)
 tiles.name='軒裏の杉小幅板'
 const o=new T.Object3D()
 for(let j=0;j<count;j++){
   const [za,ha]=knots[j],[zb,hb]=knots[j+1]
   const slope=Math.atan2(hb-ha,pitch)
   o.rotation.x=-slope
   o.scale.set(length-.004,stock,Math.hypot(pitch,hb-ha)-.0027)
   for(let k=0;k<sections;k++){
     o.position.set(-half+(k+.5)*length,(ha+hb-stock)*.5,.5*(za+zb))
     o.updateMatrix();tiles.setMatrixAt(j*sections+k,o.matrix)
   }
 }
 tiles.computeBoundingSphere()
 near.add(tiles)
 for(const side of [-1,1]){
   box(0,eave+.058,side*(edge+.019),span,.148,.034,0xd3cec0)
   box(0,eave+.137,side*(edge+.006),span,.014,.061,0xb1b1a8)
   box(0,eave-.01,side*(edge-.025),span,.021,.048,0xc6a478)
   const line=side*(edge-.17)
   led(0,section(spec,line)-.04,line,span-.18,.022,.056,0xffe1a5)
 }
}
// 新旧の軒先で表示が異なる。駅・バス側の2行分を一列に並べ、場内側には門名だけ。
function lettering(parent,spec,light,letters,box){
 const {key,eave}=spec,east=key===117
 const type=channel(parent,letters,light)
 for(const s of [1,-1]){
   const front=s>0
   const z=east?front?13.21:-13.24:front?14.33:-14.14
   const dir=V(0,0,s)
   const label=east?'東ゲート EAST GATE':'西ゲート WEST GATE'
   const y=eave+(east?.481:.734)
   const width=east?18.14:18.91
   const segs=front?
     [['EXPO 2025 OSAKA,KANSAI,JAPAN',east?-12.44:-10.36,east?34.07:34.24,1.72],[label,east?15.82:18.15,width,1.79]]:
     [[label,east?-2.33:0,width,1.783]]
   for(const [name,x,l,h] of segs){
     type(name,V(x,y,z),dir,l,h,.14)
     const base=eave+.128,length=y-base
     const supports=Math.ceil(l/2.48)
     for(let i=0;i<=supports;i++){
       const q=x+(i/supports-.5)*(l-.212)
       box(q,base+(length+1.297)*.5,z-s*.213,.043,length+1.297,.078,0x8d9091)
       box(q,base+.032,z-s*.213,.172,.062,.245,0x747b82)
     }
     for(let j of [.06,1.282])box(x,y+j,z-s*.081,l,.046,.161,0x858886)
   }
 }
}


function roofSupports(s){
 const {spec,box,bolt,pipe,lip,led,barrier}=s
 const east=spec.key===117
 const axes=east?[-58.08,-50.04,-38.04,-26.04,-14.04,-2.06,9.94,21.94,33.94,45.94,57.9]:
   Array.from({length:13},(_,i)=>(i-6)*11.835)
 for(const [j,x] of axes.entries()){
   const end=j===0||j===axes.length-1
   const depths=east?(end?[-13,-10,-5,0,5,10,13]:[-13,-10,0,10,13]):[-14,-10,-6,-2,2,6,10,14]
   for(let z of depths){
     const h=section(spec,z)-.033
     const center=east&&z===0
     const w=center?.424:east?.302:.287
     const d=center?.463:east?.285:.297
     barrier(x,z,w,d)
     box(x,h*.5,z,w,h,d,pearl)
     box(x,.052,z,w+.016,.098,d+.016,0xbcbec0)
     box(x,.009,z,w+.041,.018,d+.041,0x999b9d)
     // 頭部の傾きは各柱芯の接線方向
     const tilt=Math.atan((section(spec,z+.055)-section(spec,z-.055))/.11)
     const a=w*.5,b=d*.5
     box(x,h-.034,z,w+.015,.105,d+.015,0xcdd0c8,0,-tilt)
     for(let sx of [-1,1])for(let sz of [-1,1]){
       lip(x+sx*(a-.026),h*.5,z+sz*(b+.002),.004,h-.209,.003,0xd2d1c9)
       bolt(x+sx*(a-.033),.087,z+sz*(b+.01),.016,.012,.016,satin,0,PI/2)
     }
     if(center){
       box(x,h*.5,z+.24,w-.047,h-.17,.013,0xd5d7d2)
       box(x,.407,z+.257,.208,.512,.026,metal)
       lip(x,.41,z+.272,.188,.481,.005,0xe3e2dc)
       lip(x+.07,.405,z+.281,.015,.065,.008,satin)
     }
   }
   // 狭角のダウンライト。夜景の写真で見える2列のピッチと、器具の凹みを合わせる。
   const next=axes[j+1]
   if(next===undefined)continue
   for(const slope of [-1,1])for(let k=0;k<3;k++){
     const p=x+(next-x)*(k+.5)/3
     for(const z of (east?[slope*11.45,slope*7.04]:[slope*12.,slope*7.9])){
       const h=section(spec,z)-.048
       const tilt=Math.atan((section(spec,z-.055)-section(spec,z+.055))/.11)
       pipe(p,h,z,.115,.046,.115,satin,0,tilt)
       pipe(p,h-.021,z,.091,.019,.091,charcoal,0,tilt)
       led(p,h-.033,z,.067,.008,.067,0xffdea7,0,tilt)
     }
   }
 }
 gateArms(s)
 // グレーチングと機器は従来の柱列側。
 for(const z of [10,-10]){
   const y=east?3.55:3.46,width=axes.at(-1)-axes[0]
   if(east?z>0:z<0){
     box(0,y,z,.001+width,.166,.104,warm)
     box(0,y+.07,z,.001+width,.025,.123,metal)
     for(let x=-width/2;x<width/2-.44;x+=1.99){
       const w=Math.min(width/2-x,1.988)
       led(x+w*.5,y-.088,z,w-.032,.014,.073,0xffe5ba)
     }
   }
   const run=z>0?z-.32:z+.32
   box(0,.0015,run,width,.003,.244,0x66686a)
   for(let x=-width/2;x<width/2-.15;x+=.995){
     const w=Math.min(width/2-x,.992)
     lip(x+w*.5,.0041,run,w-.009,.002,.223,0xa9a9a5)
     lip(x+.058,.0058,run,.013,.001,.099,0x5c6263)
     lip(x+w-.058,.0058,run,.013,.001,.099,0x5c6263)
   }
   for(const x of axes){
     const face=z<0?-.213:.213
     lip(x,y-.072,z+face,.182,.209,.105,metal)
     box(x,y-.073,z+face*1.27,.128,.136,.151,0x4d555d)
     pipe(x,y-.072,z+face*1.62,.083,.034,.083,rubber,0,PI/2)
     pipe(x,y-.072,z+face*1.71,.049,.011,.049,0x222533,0,PI/2)
   }
 }
}
function labelNumber(s,x,y,z,number,side=false){
 const text=String(number)
 const {label,mat}=s
 for(let i=0;i<text.length;i++){
   const at=(i-(text.length-1)*.5)*.132
   const pos=side?V(x,y,z+at):V(x+at,y,z)
   const mesh=label(text[i],pos,side?V(-1,0,0):V(0,0,1),text[i]==='1'?.07:.114,.19,.002,mat)
   mesh.name='案内番号 '+number
 }
}
// 手荷物検査のテーブル類。白い天板・ローラー、灰色の筐体、返却側の脚とキャスター。
function conveyor(s,x,z,dir){
 const {box,pipe,lip,bolt,barrier,led}=s
 barrier(x,z,.778,3.81)
 const front=z+.534
 box(x,.075,z,.696,.094,1.064,0x484c50)
 box(x,.389,z,.757,.58,1.226,0x9ca2a0)
 box(x,.662,z,.795,.083,1.31,0x383a3d)
 for(let side of [-1,1]){
   box(x+side*.356,.962,z,.075,.561,1.216,0x959c9f)
   box(x+side*.357,1.014,z+.617,.076,.665,.019,satin)
   lip(x+side*.38,.393,z,.006,.445,.929,0x808687)
   lip(x+side*.385,.396,z,.004,.424,.913,0xb7bcb9)
   for(let g of [-1,1]){
     const zz=z+g*1.773
     pipe(x+side*.291,.36,zz,.041,.581,.041,satin)
     pipe(x+side*.291,.094,zz,.053,.065,.053,metal)
     pipe(x+side*.291,.046,zz,.092,.04,.092,rubber,0,0,PI/2)
     lip(x+side*.325,.642,z+g*1.248,.031,.079,1.267,satin)
   }
 }
 box(x,1.314,z,.789,.17,1.235,0x747b7f)
 box(x,1.413,z,.807,.03,1.271,metal)
 box(x,.675,z,.605,.036,3.784,0x585d60)
 for(let g of [-1,1]){
   box(x,.967,z+g*.589,.629,.536,.015,0x1c1e21)
   for(let k=0;k<13;k++)lip(x+(k-6)*.048,.975,z+g*.602,.045,.514,.011,0x2e3030)
   for(let k=0;k<17;k++){
     pipe(x,.687,z+g*(.664+.071*k),.054,.61,.054,0xc3c7c3,0,0,PI/2)
   }
   box(x,.64,z+g*1.888,.681,.094,.034,metal)
   bolt(x+dir*.233,.645,z+g*1.908,.021,.012,.021,satin,0,PI/2)
 }
 box(x,1.294,front+.093,.376,.043,.02,0x474747)
 for(let i=0;i<3;i++){
   led(x-.126+.079*i,1.294,front+.105,.049,.021,.006,[0xd14a33,0xfdc63b,0x40c490][i])
 }
 box(x+dir*.32,1.438,z+.453,.114,.025,.114,0xe5ad2b)
 pipe(x+dir*.32,1.464,z+.453,.061,.032,.061,0xb12b23)
 // パイプ脚の折り畳みテーブル
 const u=x+dir*.834
 barrier(u,z+.283,.67,1.792)
 box(u,.707,z+.283,.658,.043,1.786,0x999e9e)
 box(u,.734,z+.283,.666,.018,1.793,0xe8e7e1)
 for(const g of [-1,1]){
   const v=z+.284+g*.746
   for(let j of [-1,1]){
     pipe(u+j*.262,.355,v,.027,.664,.027,0x92989a)
     pipe(u+j*.262,.021,v,.039,.042,.039,rubber)
   }
   pipe(u,.216,v,.025,.528,.025,metal,0,0,PI/2)
 }
}
// 検査機の前面と背面、番号を独立した立体として配置する。
function lane(s,x,z,n,dir){
 const {box,barrier,lip,led,bolt}=s
 for(let k of [-1,1]){
   const p=x+.452*k
   box(p,1.084,z,.092,2.168,.585,0x969da4)
   box(p,.089,z,.122,.178,.643,0x576068)
   box(p,1.25,z+.297,.082,1.917,.012,0x87919b)
   box(p,1.194,z-.299,.08,1.966,.015,0xb6babb)
   lip(p-k*.048,1.098,z+.273,.011,1.672,.025,0x35414a)
   for(let i=0;i<7;i++)lip(p-k*.049,.41+i*.216,z+.288,.008,.1,.008,0x64747c)
   bolt(p,1.921,z+.312,.017,.019,.017,metal,0,PI/2)
   barrier(p,z,.13,.664)
 }
 box(x,2.209,z,.998,.198,.601,0x929aa2)
 box(x,2.088,z+.068,.793,.033,.326,0x616a76)
 box(x,2.216,z+.307,.332,.174,.023,0x777f88)
 led(x,2.081,z+.211,.071,.009,.009,0x47bb87)
 labelNumber(s,x,2.118,z+.32,n)
 labelNumber(s,x-.503,1.767,z,n,true)
 conveyor(s,x+dir*1.047,z,dir)
}


function readerSurface(){
 // 上面だけを傾けた筒。円環・窓・縁材はこの平面に沿わせる。
 const g=new T.CylinderGeometry(.5,.5,1,44)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,.5-p.getZ(i)*.331)
 return g
}
function turnstile(s,x,z){
 const {box,lip,bolt,led,barrier,pipe,drum,round,orb,sleeve,lightBar}=s
 barrier(x,z,.372,.412)
 box(x,.014,z,.384,.028,.388,0x858a88)
 for(let i of [-1,1])for(let j of [-1,1])bolt(x+.15*i,.037,z+.153*j,.024,.021,.024,satin)
 round(x,.091,z,.306,.124,.306,satin)
 round(x,.274,z,.302,.395,.302,0xcccfc9)
 round(x,.49,z,.306,.056,.306,0xc4c7c1)
 round(x,.666,z,.226,.305,.226,0x1b1e22)
 round(x,.654,z,.231,.281,.231,0x0c101a)
 box(x,.646,z+.117,.041,.206,.008,0x252839)
 lightBar(x,.646,z+.124,.017,.159,.005,0x858bff)
 drum(x,.998,z,.308,.36,.308,0xbfc4c4)
 const tilt=Math.atan(.331*.36/.308)
 const c=Math.cos(tilt),d=Math.sin(tilt)
 const cap=(y,w,h,color)=>round(x,1.178+c*y,z+d*y,w,h,w/c,color,0,tilt)
 cap(.005,.308,.01,charcoal)
 cap(.011,.299,.004,0x1b1b22)
 cap(.013,.277,.003,0xf3b92d)
 cap(.015,.267,.003,0x1e2023)
 const panel=(r,y,t,w,h,l,k)=>lip(x+r,1.178+y*c-t*d,z+t*c+y*d,w,h,l,k,0,tilt)
 panel(0,.017,0,.121,.002,.182,0xf2eedd)
 panel(0,.019,0,.114,.002,.175,0x2b2931)
 panel(0,.021,0,.091,.003,.132,0xeadfb0)
 panel(0,.024,0,.08,.003,.123,0x767168)
 panel(0,.026,0,.076,.003,.118,0x3b4451)
 for(let j=0;j<3;j++)panel(-.03+.005*j,.028+j*.0001,.003,.002,.001,.098,0x768480)
 // 後方の小型の白い器具と別の取付け柱。表示だけで、カメラ入力や顔の取得はない。
 const q=z-.325
 barrier(x,q,.214,.191)
 box(x,.016,q,.244,.032,.215,0x929797)
 box(x,.731,q,.114,1.405,.093,0xbdbfbd)
 for(let side of [-1,1])lip(x+.037*side,.728,q+.049,.006,1.399,.009,satin)
 sleeve(x,1.395,q+.038,.181,.155,.181,0xe4e4df,0,PI/2)
 sleeve(x,1.395,q+.118,.126,.013,.126,0x656569,0,PI/2)
 orb(x,1.395,q+.126,.117,.113,.119,0x20232b)
 round(x,1.402,q+.184,.05,.011,.05,0x3a4358,0,PI/2)
 for(let side of [-1,1])for(let j of [-1,1]){
   bolt(x+.053*side,1.395+j*.053,q+.119,.009,.009,.009,0x5c6065,0,PI/2)
 }
}
function cone(s,x,z,blue){
 const {box,pipe,safety,barrier}=s
 const body=blue?0x246fb2:0xe03c21
 box(x,.027,z,.35,.054,.35,body)
 box(x,.063,z,.356,.044,.356,0x313436)
 pipe(x,.088,z,.301,.033,.301,body)
 safety(x,.395,z,.273,.597,.273,body)
 for(let h of [.243,.39,.538]){
   const w=.28-(h-.096)*.36
   s.band(x,h,z,w,.072,w,pearl)
 }
 pipe(x,.707,z,.058,.035,.058,body)
 pipe(x,.726,z,.023,.005,.023,rubber)
 barrier(x,z,.364,.364)
}
function boundary(s,a,b,z){
 const n=Math.max(1,Math.round(Math.abs(b-a)/2.25))
 const step=(b-a)/n
 for(let j=0;j<=n;j++){
   const x=a+j*step
   stanchion(s,x,z)
   if(j<n)s.box(x+step*.5,.897,z,Math.abs(step)-.074,.055,.006,0xd22c33)
 }
 s.barrier((a+b)*.5,z,Math.abs(a-b),.04)
}
function barricade(s,x,z,length){
 const {box,lip,pipe,barrier}=s
 const edge=length/2
 const count=Math.max(1,Math.round(length/1.865))
 barrier(x,z,.09,length)
 for(let i=0;i<=count;i++){
   const q=z-edge+i*length/count
   pipe(x,.509,q,.037,.992,.037,metal)
   pipe(x,.029,q,.133,.058,.133,0x53595f)
   box(x,.014,q,.442,.027,.055,0x999b9b)
   pipe(x,.987,q,.055,.039,.055,satin)
   if(i===count)continue
   for(let y of [.191,.991])pipe(x,y,q+length/count*.5,.032,length/count,.032,metal,0,PI/2)
   for(let k=1;k<15;k++)lip(x,.591,q+length/count*k/15,.017,.785,.017,metal)
 }
}
function stanchion(s,x,z,h=.918){
 const {pipe,barrier}=s
 barrier(x,z,.222,.222)
 pipe(x,.014,z,.319,.028,.319,0x3d4248)
 pipe(x,.033,z,.268,.016,.268,satin)
 pipe(x,.511*h,z,.051,h*.909,.051,0xc1c2bf)
 pipe(x,h-.037,z,.077,.11,.077,0x474e54)
 pipe(x,h+.025,z,.08,.016,.08,metal)
}
function pathRails(s,x,z0,z1){
 const n=Math.max(1,Math.round((z1-z0)/2.2))
 const len=(z1-z0)/n
 for(let i=0;i<=n;i++){
   stanchion(s,x,z0+i*len)
   if(i<n)s.box(x,.894,z0+(i+.5)*len,.009,.063,len-.066,0x3c4350)
 }
 s.barrier(x,(z0+z1)*.5,.054,z1-z0)
}
function gateCabinet(s,x,z){
 const {box,lip,pipe,led,bolt,barrier}=s
 barrier(x,z,.894,.476)
 box(x,.059,z,.831,.118,.457,0x8e9494)
 box(x,.767,z,.803,1.323,.424,0xe1e1de)
 box(x,1.447,z,.854,.052,.476,pearl)
 box(x,.776,z-.215,.764,1.253,.015,0x969a9d)
 box(x,.776,z-.231,.752,1.241,.018,pearl)
 lip(x-.294,.747,z-.253,.026,.196,.031,satin)
 for(let i=0;i<5;i++)lip(x,.292+i*.022,z-.244,.392,.009,.012,0xb7babd)
 for(let k of [-1,1])bolt(x+k*.312,.08,z-.233,.026,.013,.026,metal,0,PI/2)
 pipe(x,1.21,z-.245,.119,.022,.119,0xb4322d,0,PI/2)
 led(x,1.21,z-.263,.044,.041,.005,0xff5555)
 pipe(x+.54,.32,z,.071,.641,.071,warm)
 pipe(x+.475,.64,z,.071,.143,.071,warm,0,0,PI/2)
 barrier(x+.54,z,.076,.076)
}

function equipment(s){
 const east=s.spec.key===117
 const pitch=east?12:11.835
 const front=east?4.09:5.28,inner=east?-2.12:-1.995
 const departure=east?-6.71:-6.51
 const xs=[]
 // 西は端部の広い通路を外した中央11間、東は中央9間。機器は前後に千鳥配置。
 const axes=east?Array.from({length:9},(_,i)=>45.94-i*12):Array.from({length:11},(_,i)=>(5-i)*pitch)
 for(const [i,x] of axes.entries()){
   const offset=east?2.375:2.542
   if(east||i)xs.push([x+pitch*.5,inner])
   xs.push([x+offset,front],[x-offset,front])
   const stem=x+.57
   // 梁の取付けとレーンを隔てる細い支柱
   for(const z of [front+1.87,inner-1.96]){
     const y=Math.min(3.031,section(s.spec,z)-.21)
     s.box(stem,y*.5,z,.072,y,.072,warm)
     s.box(stem,.043,z,.148,.086,.148,satin)
     s.barrier(stem,z,.092,.092)
   }
   if(i||east){
     const mid=x+pitch*.5
     for(let k of [-1,1])pathRails(s,mid+k*1.126,inner+2.39,front+1.56)
   }
   for(const dir of [-1,1]){
     const laneX=x+dir*offset
     barricade(s,laneX+dir*1.183,front+6.268,4.45)
     pathRails(s,laneX+dir*.845,front+1.976,front+3.795)
   }
   if(i%3===1)gateCabinet(s,x, -14.812)
 }
 // 端部の広い開口は通行可能なままにする
 for(const [i,[x,z]] of xs.entries()){
   const dir=z===front?Math.sign(x-axes.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a)):1
   lane(s,x,z,i+1,dir)
   const center=z===front?x+dir*.177:x
   turnstile(s,center-.762,departure)
   turnstile(s,center+.762,departure)
   if(i+1<xs.length){
     const [nx,nz]=xs[i+1]
     const other=nz===front?nx+((i+1)%3===(east?1:0)?.177:-.177):nx
     const left=other+.926,right=center-.926
     if(right-left>.53)boundary(s,left,right,departure-.863)
   }
   if(!east)cone(s,center+.932,-8.715,i===1||i===12||i===20||i===29)
   if(z===inner){
     const top=section(s.spec,departure)-.423
     for(let k of [-1,1]){
       const p=center+k*1.386
       s.box(p,top*.5,departure,.063,top,.074,warm)
       s.barrier(p,departure,.083,.083)
     }
     s.box(center,top,departure,2.91,.118,1.71,pearl)
     s.box(center,top-.074,departure,2.775,.034,1.664,satin)
     s.led(center,top-.117,departure-.527,2.641,.042,.065,0xffe6c4)
   }
 }
 const rail=axes[0]-axes.at(-1)
 for(const z of [front+1.87,inner-1.96]){
   const y=Math.min(3.03,section(s.spec,z)-.21)
   s.box((axes[0]+axes.at(-1))*.5+.57,y,z,rail+.15,.109,.072,warm)
   s.led((axes[0]+axes.at(-1))*.5+.57,y-.061,z,rail,.013,.062,0xffefcd)
 }
}
function build(parent,spec,light,letters){
 const {cx,cz,u,v,span,edge,key}=spec
 const group=new T.Group(),near=new T.Group(),mid=new T.Group()
 group.position.set(cx,0,cz)
 group.rotation.y=Math.atan2(v,-u)
 group.name=key===117?'東ゲート':'西ゲート'
 parent.add(group)
 group.add(mid,near)
 const surface=light.material(9,null,[1,1,1])
 const bright=incandescent(light,[1.,.89,.75],1.86,1.32)
 const round=new T.CylinderGeometry(.5,.5,1,12)
 const boltGeo=new T.CylinderGeometry(.5,.5,1,6)
 const label=channel(near,letters,light)
 const items=[]
 function make(g,mat,geo){
   const b=batch(g,mat,geo);items.push(b)
   return b
 }
 const box=make(group,surface)
 const led=make(group,bright)
 const pipe=make(mid,surface,round),lip=make(near,surface),bolt=make(near,surface,boltGeo)
 const mat=light.material(9,null,[1.11,1.12,1.13])
 const ao=contacts(near)
 const masks=new Map()
 const hash=(x,z)=>Math.floor(x/2)+Math.floor(z/2)*128
 function barrier(x,z,w,d){
   if(w<5&&d<5){
     const broad=d>1.5||w<.14
     ao(x,z,w,d,broad?.217:.487,0,.004,broad?.66:.45)
   }
   const a=x-w*.5-.197,b=x+w*.5+.197,c=z-d*.5-.197,f=z+d*.5+.197
   for(let i=Math.floor(a/2);i<=Math.floor(b/2);i++)for(let j=Math.floor(c/2);j<=Math.floor(f/2);j++){
     const k=i+j*128
     if(!masks.has(k))masks.set(k,[])
     masks.get(k).push([a,b,c,f])
   }
 }
 const normal=1/Math.hypot(u,v)
 const local=(x,z)=>[(-u*(x-cx)-v*(z-cz))*normal,(v*(x-cx)-u*(z-cz))*normal]
 function block(x,z){
   if(Math.abs(x-cx)>90||Math.abs(z-cz)>78)return false
   const [t,q]=local(x,z)
   return masks.get(hash(t,q))?.some(([a,b,c,f])=>t>=a&&t<=b&&q>=c&&q<=f)||false
 }
 const kit={spec,box,pipe,lip,bolt,led,barrier,label,mat}
 roofSection(group,near,spec,light,box,led)
 lettering(group,spec,light,letters,box)
 roofSupports(kit)
 gateGreeting(group,light,key===117)
 const material=incandescent(light,[.81,.912,1.],1.51,1.95)
 equipment({...kit,box:make(mid,surface),led:make(mid,bright),pipe:make(mid,surface,round),
   lightBar:make(near,material),drum:make(mid,surface,readerSurface()),
   round:make(mid,surface,new T.CylinderGeometry(.5,.5,1,23)),
   orb:make(near,surface,new T.SphereGeometry(.5,15,10)),
   sleeve:make(mid,surface,round),safety:make(mid,surface,new T.CylinderGeometry(.096,.5,1,20)),
   band:make(mid,surface,new T.CylinderGeometry(.462,.573,1,20))
 })
 ao.add()
 for(const b of items)b.add()
 function update(p){
   const [t,q]=local(p.x,p.z)
   const d=Math.hypot(Math.max(0,Math.abs(t)-span*.5),Math.max(0,Math.abs(q)-edge),p.y*.62)
   near.visible=d<63
   mid.visible=d<254
 }
 return {block,update,group}
}
export async function portals(scene,light){
 const letters=await readModel('model/letters.json')
 const list=specs.map(s=>build(scene,s,light,letters))
 list.push(sortingStation(scene,light))
 list.push(gateApproach(scene,light,true),outerWalk(scene,light),yumeshima(scene,light))
 return {update(p,seconds){for(const g of list)g.update(p,seconds)},block(x,z){return list.some(g=>g.block(x,z))}}
}
