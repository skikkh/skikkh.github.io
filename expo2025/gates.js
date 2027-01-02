import {gateArms} from './gate-arms.js'
import {gateGreeting} from './gate-greeting.js'
import {exitNotices} from './gate-notices.js'
import {readModel} from './resources.js'
import {yumeshima} from './yumeshima.js'
import {outerWalk} from './outer-walk.js'
import {road} from './taxi-dawn-path.js'
import {gateApproach} from './gate-approach.js'
import {sortingStation} from './sorting-station.js'
// 立面は PLATEAU 0-9・44-3、柱列と機器の列は会期中の移動計測点群を集計。
// 屋根は第200回の船底形と杉板に復元。文字、柱位置、灯列と改札設備は会期の再照合後のものを使用。
// 正面向きが +z となる右手系。鋼材の厚み等は推定値。
import * as T from './lib/three.module.min.js'
import {channel,incandescent} from './fixtures.js'
import {contacts} from './contacts.js'
import {batch} from './scenery.js'
const PI=Math.PI, V=(...v)=>new T.Vector3(...v)
const metal=0xafb1af, warm=0xdeddd4, pearl=0xeeeae2, satin=0x8a9094, charcoal=0x303236, rubber=0x252633
const specs=[
 {key:117,cx:556.63,cz:-147.41,u:.77591,v:.63085,span:119.11,edge:14.51,eave:8.21,low:3.48,tilt:0,ridge:-4.28},
 {key:131,cx:-589.42,cz:-286.10,u:.83236,v:.55424,span:146,edge:16,eave:6.84,low:3.19,tilt:0,ridge:-1.85}
]
const eastAxes=[-58.08,-50.04,-38.04,-26.04,-14.04,-2.06,9.94,21.94,33.94,45.94,57.9]
const westAxes=Array.from({length:13},(_,i)=>(i-6)*11.835)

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

function rim(spec,x){return spec.eave+spec.tilt*x}
function section(spec,z){
 const {eave,ridge,low,edge}=spec
 const f=Math.abs((z-ridge)/((z>ridge?edge:-edge)-ridge))
 const curve=z>ridge?.61*f+.39*f*f:.27*f+.73*f*f
 return low+(eave-low)*curve
}
// 柱頭と器具の取付高は、板の下面と同じ横断面から取る。
function soffit(spec,x,z){return section(spec,z)}
function slope(spec,x,z){
 return [0,(section(spec,z+.055)-section(spec,z-.055))/.11]
}
function roofSection(parent,near,spec,light,box){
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
 // 東ゲートの大屋根の上面は、棟の屋根と同じ青みのある灰色の金属（空中写真と2025年4月の斜め空撮）。軒裏の木の色を上に出さない。
 // 夜の軒裏の灯りは上面に当たらないので、柱などの箱とは別の材質にする。
 if(east){
   const lid=new T.Mesh(new T.BoxGeometry(span-.02,.02,2*edge-.06),light.material(0,null,[.66,.69,.72]))
   lid.name='大屋根の上面';lid.position.y=eave+.137;parent.add(lid)
 }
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
 }
}
// 軒先の文字。語ごとの中心は、正面の写真を最前列の柱の間隔で会場寸法に直した値。コンマはない。
// 字の倍率は縦横同じで、英字は大文字の高さ約1.44m。
const latin='EXPO 2025 OSAKA KANSAI JAPAN',latinSize=.0141,kanaSize=.0126
const heading=[[0,420],[420,780],[780,1330],[1330,1900],[1900,2409]]
const wordCentres={
 117:{front:[-26.63,-20.86,-13.96,-5.99,1.76,10.04,16.72,22.77],back:[3.82,-2.71,-8.81],base:.7,deck:[.13,.3,.58],pitch:4,bay:[-14.04,9.94]},
 131:{front:[-24.98,-19.22,-12.14,-4.27,3.42,11.81,18.64,24.78],back:[6.41,-.71,-6.95],base:1.1,deck:[.13,.66,.94],pitch:3.945,bay:[-11.835,11.835]}
}
function arrange(letters,words){
 const placed=[]
 let left=1/0,right=-1/0
 for(const [name,from,to,at,size,foot]of words){
   const glyphs=letters[name][2].filter(o=>o[0]?.length>=6&&o[0][0]>from&&o[0][0]<to)
   let a=1/0,b=-1/0
   for(const [outer]of glyphs)for(let i=0;i<outer.length;i+=2){a=Math.min(a,outer[i]);b=Math.max(b,outer[i])}
   placed.push([glyphs,(a+b)/2,at,size,foot])
   left=Math.min(left,at-(b-a)*.5*size);right=Math.max(right,at+(b-a)*.5*size)
 }
 const curves=[]
 for(const [glyphs,middle,at,size,foot]of placed)for(const o of glyphs)curves.push(o.map(line=>
   line.map((v,i)=>i%2?(v-foot)*size:(v-middle)*size+at-left)))
 return {entry:[right-left,1.5,curves],left,right}
}
function lettering(parent,spec,light,letters,box){
 const {key,tilt}=spec,east=key===117,plan=wordCentres[key]
 const gate=east?'東ゲート EAST GATE':'西ゲート WEST GATE'
 const roll=Math.atan(tilt),signs={},type=channel(parent,signs,light)
 for(const s of [1,-1]){
   const front=s>0
   const z=east?front?13.21:-13.24:front?14.33:-14.14
   const at=front?plan.front:plan.back,skip=front?5:0
   const words=[...(front?heading.map(([a,b],i)=>[latin,a,b,at[i],latinSize,4]):[]),
     [gate,0,520,s*at[skip],kanaSize,2],[gate,520,950,s*at[skip+1],latinSize,9],[gate,950,1400,s*at[skip+2],latinSize,9]]
   const {entry,left,right}=arrange(letters,words),length=right-left,x=s*(left+right)*.5
   const title=(front?latin+' ':'')+gate
   signs[title]=entry
   const mesh=type(title,V(x,rim(spec,x)+plan.base,z),V(0,0,s),length,1.5,.14)
   mesh.name='軒先文字・'+title;mesh.rotation.z=s*roll
   // 軒の上の台座、その上の梁、文字の裏の細い縦材。場内側の台座は柱2本分。
   const from=front?x-length*.5-.5:plan.bay[0]-.12,to=front?x+length*.5+.3:plan.bay[1]+.12
   const [foot,seat,top]=plan.deck,middle=(from+to)*.5
   box(middle,rim(spec,middle)+(seat+top)*.5,z-s*.03,to-from,top-seat,.3,0x565a62,0,0,roll)
   const blocks=Math.max(1,Math.round((to-from)/plan.pitch))
   for(let i=0;i<=blocks;i++){
     const q=from+.12+(to-from-.24)*i/blocks
     box(q,rim(spec,q)+(foot+seat)*.5,z-s*.03,.26,seat-foot,.42,0x8f949d)
   }
   const posts=Math.ceil(length/1.48)
   for(let i=0;i<=posts;i++){
     const q=x+(i/posts-.5)*(length-.3)
     box(q,rim(spec,q)+(top+plan.base+1.3)*.5,z-s*.13,.045,plan.base+1.3-top,.06,0x6d7278)
   }
 }
}


function roofSupports(s){
 const {spec,box,bolt,pipe,lip,barrier}=s
 const east=spec.key===117
 const axes=east?eastAxes:westAxes
 for(const [j,x] of axes.entries()){
   const end=j===0||j===axes.length-1
   // 西の列は点群と会期中の夜景で、灯列から測って従来より約0.45m広場側。
   const depths=east?(end?[-13,-10,-5,0,5,10,13]:[-13,-10,0,10,13]):[-13.55,-9.55,-5.55,-1.55,2.45,6.45,10.45,14.45]
   for(let z of depths){
     const h=soffit(spec,x,z)-.033
     const center=east&&z===0
     const w=center?.424:east?.302:.287
     const d=center?.463:east?.285:.297
     barrier(x,z,w,d)
     box(x,h*.5,z,w,h,d,pearl)
     box(x,.052,z,w+.016,.098,d+.016,0xbcbec0)
     box(x,.009,z,w+.041,.018,d+.041,0x999b9d)
     // 頭部は軒天の傾きに沿わせる
     const [along,across]=slope(spec,x,z)
     const a=w*.5,b=d*.5
     box(x,h-.034,z,w+.015,.105,d+.015,0xcdd0c8,0,-Math.atan(across),Math.atan(along))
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
 }
 // 軒天の点は発光しない小型の機器。東は柱から±3m、西は場内側と広場側に1列ずつ、1スパン3個。
 function sensor(x,z){
   const h=soffit(spec,x,z)-(east?.009:.012),[along,across]=slope(spec,x,z)
   const pitch=-Math.atan(across),roll=Math.atan(along)
   pipe(x,h-.018,z,.084,.036,.084,0x55585b,0,pitch,roll)
   pipe(x,h-.052,z,.056,.034,.056,0xd9d9d3,0,pitch,roll)
 }
 if(east)for(const x of axes.slice(1,-1))for(const k of [-3,3])for(const z of [-12,-5.85,-2,2,5.85,12])sensor(x+k,z)
 else for(let j=1;j<axes.length;j++)for(let k=0;k<3;k++)for(const z of [-12,12])sensor(axes[j-1]+(axes[j]-axes[j-1])*(k+.5)/3,z)
 gateArms(s)
 if(east){
   // 機器の列に沿う2本と、広場側の軒先の真下の1本の溝蓋。幅約0.48m、約1.5mごとに短い白札。
   const from=axes[0]+.4,to=axes.at(-1)-.4,n=Math.round((to-from)/1.5),step=(to-from)/n
   for(const z of [-4.8,2.1,14.68]){
     // 東誘導格子の3組目。東カルバートから東案内へ続く300mmの両側で蓋と縁を切る。
     const t=-54.909359-.004617304*z
     const cover=(put,l,r,y,q,h,d,c)=>{
       for(const [a,b] of [[l,Math.min(r,t-.152)],[Math.max(l,t+.152),r]])
         if(b>a)put((a+b)*.5,y,q,b-a,h,d,c)
     }
     cover(box,from,to,.0015,z,.003,.48,0x8f8d86)
     for(const side of [-1,1])cover(lip,from,to,.0036,z+side*.232,.0016,.016,0x5d6060)
     for(let i=0;i<n;i++){
       const x=from+(i+.5)*step
       cover(lip,x-step*.5+.006,x+step*.5-.006,.0036,z,.0016,.44,0xb5b2a9)
       lip(x,.0052,z,.05,.0014,.2,0xe9e8e2)
     }
   }
   for(const x of axes.slice(1,-1)){
     // 場内側の柱は内向きの高さ約3mに+x向きのカメラ、広場側は足元の箱。
     lip(x,3.0,-10+.2,.11,.15,.115,metal)
     box(x+.075,3.02,-10+.33,.27,.095,.1,pearl)
     pipe(x+.225,3.0,-10+.33,.078,.04,.078,rubber,0,0,PI/2)
     lip(x,.4,10-.19,.125,.2,.1,0xd9d8d2)
     lip(x,.4,10-.243,.07,.09,.008,satin)
   }
 }else for(const [j,x]of axes.entries()){
   // 内側の柱は頭部近くに白いカメラ、最前列の中央の柱は高さ約3.2mに黒いカメラ。
   if(!j||j===axes.length-1)continue
   const y=soffit(spec,x,-5.55)-.26
   lip(x+.19,y,-5.55,.1,.12,.1,metal)
   box(x+.29,y-.03,-5.55,.12,.1,.23,pearl)
   pipe(x+.29,y-.03,-5.7,.074,.06,.074,rubber,0,PI/2)
   if(j===6||j===7){
     lip(x-.2,3.2,-13.55,.12,.05,.07,0x3b3e43)
     pipe(x-.27,3.12,-13.55,.13,.13,.13,0x25272c)
   }
 }
}
function labelNumber(s,x,y,z,number,side=0,k=1){
 const text=String(number)
 const {label,mat}=s
 for(let i=0;i<text.length;i++){
   const at=(i-(text.length-1)*.5)*.132*k
   const pos=side?V(x,y,z-at*side):V(x+at,y,z)
   const mesh=label(text[i],pos,side?V(side,0,0):V(0,0,1),(text[i]==='1'?.07:.114)*k,.19*k,.002,mat)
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
 led(x,2.081,z+.211,.071,.009,.009,0x47bb87)
 if(s.spec.key===117){
   box(x,2.216,z+.307,.332,.174,.023,0x777f88)
   labelNumber(s,x,2.118,z+.32,n)
   labelNumber(s,x-.503,1.767,z,n,-1)
 }else{
   // 西は横架材の左端に白い箱、右端に番号。同じ番号が右脚の外側面にもある。
   box(x-.27,2.213,z+.309,.38,.15,.026,0xe6e6e2)
   labelNumber(s,x+.36,2.15,z+.303,n,0,.66)
   labelNumber(s,x+.5,2.0,z,n,1,.66)
 }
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
// 退場側の箱。西は柱の両脇に高低の一組で、高い方に赤い灯、両方に赤い銘板。東は灯柱のそばの白い箱。
function gateCabinet(s,x,z,w,h,lamp,plate){
 const {box,lip,pipe,led,bolt,barrier}=s
 barrier(x,z,w+.04,.476)
 box(x,.059,z,w,.118,.44,0x8e9494)
 box(x,.118+(h-.17)*.5,z,w-.028,h-.17,.41,0xe1e1de)
 box(x,h-.026,z,w+.023,.052,.462,pearl)
 box(x,.13+(h-.24)*.5,z-.215,w-.07,h-.24,.02,pearl)
 lip(x-w*.35,h*.52,z-.235,.026,.17,.025,satin)
 for(let i=0;i<5;i++)lip(x,.25+i*.022,z-.23,w*.47,.009,.012,0xb7babd)
 for(let k of [-1,1])bolt(x+k*w*.375,.08,z-.225,.026,.013,.026,metal,0,PI/2)
 if(plate)lip(x,plate,z-.229,.3,.085,.008,0xb4322d)
 if(lamp){
   pipe(x,lamp,z-.24,.119,.022,.119,0xb4322d,0,PI/2)
   led(x,lamp,z-.257,.058,.054,.005,0xff5555)
 }
}
// 東の改札の上の白い枠。点群は縦桁3本(z=-7.4,-6,-4.4)と約4mごとの横桁、高さは夜景から約2.65m。
// 桁の間は夜空が透ける。柱は横桁の下で、改札の間の帯の位置に置く。
function shelter(s){
 const {box,lip,barrier}=s
 const lines=[-57.2,-52.8,-49.6]
 for(const x of eastAxes.slice(2,-1))for(const k of [.45,4.4,8.45])if(x+k<52)lines.push(x+k)
 lines.sort((a,b)=>a-b)
 const from=lines[0]-.28,to=lines.at(-1)+.28,y=2.65
 for(const [q,w]of [[-7.37,.075],[-5.98,.05],[-4.43,.075]])box((from+to)*.5,y,q,to-from,.1,w,pearl)
 for(const x of lines){
   for(const k of [-1,1])box(x+k*.21,y-.005,-5.9,.06,.09,2.94,pearl)
   // 端から2本目の横桁の柱だけは、夜景で見える位置(通路の外側)に立つ。
   const post=x===-52.8?-53.75:x
   for(const q of [-7.37,-4.43]){
     const top=y-.05
     box(post,top*.5,q,.07,top,.07,0xe0dfd8)
     lip(post,.02,q,.16,.04,.16,satin)
     box(post,y-.06,q,.44,.05,.055,pearl)
     for(const k of [-1,1])lip(post+k*.09,y-.14,q,.03,.19,.04,pearl,0,0,k*-.785)
     barrier(post,q,.07,.07)
   }
 }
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
   if(i||east){
     const mid=x+pitch*.5
     for(let k of [-1,1])pathRails(s,mid+k*1.126,inner+2.39,front+1.56)
   }
   for(const dir of [-1,1]){
     const laneX=x+dir*offset
     if(east&&i===axes.length-1&&dir<0)barricade(s,-53.91,10.525,3.25)
     else barricade(s,laneX+dir*1.183,front+6.268,4.45)
     pathRails(s,laneX+dir*.845,front+1.976,front+3.795)
   }
 }
 if(east){
   shelter(s)
   gateCabinet(s,-53.62,-8.2,.62,.92,0,0)
   gateCabinet(s,-49.5,-8.62,.6,.88,0,0)
 }else for(const x of [47.34,0,-47.34]){
   gateCabinet(s,x+.72,-9.55,.72,1.05,0,.86)
   gateCabinet(s,x-.71,-9.55,.75,1.6,1.42,1.2)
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
 roofSection(group,near,spec,light,box)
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
 const pages=exitNotices({near,light,box:make(near,surface),pipe,barrier},key===117)
 ao.add()
 for(const b of items)b.add()
 let shown=false
 function update(p){
   const [t,q]=local(p.x,p.z)
   const d=Math.hypot(Math.max(0,Math.abs(t)-span*.5),Math.max(0,Math.abs(q)-edge),p.y*.62)
   near.visible=d<63
   mid.visible=d<254
   if(near.visible)pages(t,p.y,q)
   else if(shown)pages(1e4,0,1e4)
   shown=near.visible
 }
 return {block,update,group}
}
// taxi-dawn-road.js の上り側壁と同じ断面。s=516 の先は桁下が開くので地上を残す。
function southRampBarrier(){
 const left=[],right=[],rows=new Map(),radius=.245 // outer-walk.js の歩行半径
 for(let s=246;s<=516;s+=2){
   const p=road.at(s),f=road.along(s),r=Math.hypot(f.x,f.z)
   const edge=q=>[Math.fround(p.x-f.z*q/r),Math.fround(p.z+f.x*q/r)]
   left.push(edge(-5.72));right.push(edge(9.28))
 }
 // 両壁と端の輪郭を南北8mごとに登録。内側への着地と、外側からの身体の接触を防ぐ。
 const outline=left.concat(right.reverse())
 let west=Infinity,east=-Infinity
 for(let i=0;i<outline.length;i++){
   const [a,b]=outline[i],[u,v]=outline[(i+1)%outline.length],dx=u-a,dz=v-b
   west=Math.min(west,a-radius);east=Math.max(east,a+radius)
   const edge={a,b,v,dx,dz,len2:dx*dx+dz*dz}
   for(let j=Math.floor((Math.min(b,v)-radius)/8);j<=Math.floor((Math.max(b,v)+radius)/8);j++){
     if(!rows.has(j))rows.set(j,[])
     rows.get(j).push(edge)
   }
 }
 return (x,z)=>{
   if(x<west||x>east)return false
   const edges=rows.get(Math.floor(z/8))
   if(!edges)return false
   let inside=false
   for(const {a,b,v,dx,dz,len2} of edges){
     const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/len2,0,1)
     if((x-a-t*dx)**2+(z-b-t*dz)**2<radius**2)return true
     if((b>z)!==(v>z)&&x<a+(z-b)*dx/dz)inside=!inside
   }
   return inside
 }
}
export async function portals(scene,light){
 const letters=await readModel('model/letters.json')
 const list=specs.map(s=>build(scene,s,light,letters))
 list.push(sortingStation(scene,light))
 list.push(gateApproach(scene,light,true),outerWalk(scene,light),yumeshima(scene,light))
 const ramp=southRampBarrier()
 return {update(p,seconds){for(const g of list)g.update(p,seconds)},block(x,z){return ramp(x,z)||list.some(g=>g.block(x,z))}}
}
