// 前方が +Z、乗降側が +X。車体・扉・灯火を分けて車列全体で共有する。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const v=(...a)=>new T.Vector3(...a)
const rubber=0x171822,chrome=0xbfc5c8,glass=0x324459,trim=0x222835,white=0xffffff
function parts(){
 const pos=[],col=[],index=[]
 function face(k,...pts){
   const c=new T.Color(k).convertLinearToSRGB(),j=pos.length/3
   for(const p of pts){pos.push(...p);col.push(c.r,c.g,c.b)}
   for(let n=2;n<pts.length;n++)index.push(j,j+n-1,j+n)
 }
 function box(k,x,y,z,w,h,d){
   const row=a=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*w/2,y+a*h/2,z+j*d/2])
   const a=row(-1),b=row(1)
   face(k,...b);face(k,...a.reverse());a.reverse()
   for(let i=0;i<4;i++){const j=(i+1)%4;face(k,a[i],a[j],b[j],b[i])}
 }
 function arrays(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(index);g.computeVertexNormals()
   const {position,color,normal}=g.attributes
   return {position:position.array,color:color.array,normal:normal.array,index:g.index.array}
 }
 function tint(low,high,a,b,c,d){
   face(low,a,b,c,d)
   const h=new T.Color(high).convertLinearToSRGB()
   for(const j of [col.length-6,col.length-3]){col[j]=h.r;col[j+1]=h.g;col[j+2]=h.b}
 }
 return {face,box,arrays,tint}
}
// 寸法はJPN TAXIの公表値。Z正側が前。+Xの後席だけが車外へ張り出して開く。
const tyre=.31075,front=1.39,back=front-2.75
function taxi(){
 const body=parts(),fixed=parts(),door=parts(),pane=parts(),rear=parts(),lights=parts(),wheel=parts()
 const band=0x121c28,silver=0xa0acb4,edge=0x0a111b
 // ボンネットと窓の肩をつなぐ。角に面を取り、ガラスの上下で曲率を変える。
 const rows=[
  [.19,.84,-2.112,2.102,.19],[.32,.84,-2.2,2.193,.16],[.53,.8475,-2.196,2.2,.123],
  [.706,.84,-2.14,2.128,.134],[.846,.816,-2.093,2.042,.137],
  [.954,.81,-2.071,1.273,.088],[1.535,.712,-1.907,.588,.082],
  [1.62,.694,-1.852,.47,.092],[1.697,.631,-1.794,.335,.119],[1.75,.465,-1.624,.076,.133]]
 function section([y,w,b,f,r]){
   return [[-w,y,b+r],[-w+r,y,b],[w-r,y,b],[w,y,b+r],[w,y,f-r],[w-r,y,f],[-w+r,y,f],[-w,y,f-r]]
 }
 let prev=section(rows[0])
 fixed.face(rubber,...prev)
 for(let i=1;i<rows.length;i++){
   const cur=section(rows[i])
   for(let k=0;k<cur.length;k++){
     if(i<8&&(k===3||k===7))continue
     const n=(k+1)%8
     if(i===6&&k%2){
       fixed.tint(k===1?0x192735:0x2f404f,0x849596,prev[k],prev[n],cur[n],cur[k])
     }else body.face(white,prev[k],prev[n],cur[n],cur[k])
   }
   prev=cur
 }
 body.face(white,...prev)
 const aft=-.98,fore=-.008
 // 乗降口の床と両側の縦枠。ステップの奥から後席下までを閉じる。
 fixed.face(trim,[-.83,.32,-.985],[.817,.32,-.985],[.817,.32,0],[-.83,.32,0])
 fixed.face(rubber,[-.8,.321,-.78],[.775,.321,-.78],[.775,.321,-.067],[-.8,.321,-.067])
 fixed.face(silver,[.776,.322,-.783],[.82,.322,-.783],[.82,.322,-.064],[.776,.322,-.064])
 // 奥の肘掛けの陰とガラス。座面の手前を丸め、背は後ろに少し傾ける。
 const width=.554
 function cloth(tone,a,b,h=width,offset=0){
   fixed.face(tone,[offset-h,...a],[offset+h,...a],[offset+h,...b],[offset-h,...b])
 }
 const pads=[[.32,-.803],[.446,-.791],[.505,-.809],[.529,-.847],[.516,-1.184],[1.064,-1.292],[1.089,-1.34]]
 const tones=[0x262e39,0x4a515b,0x626b74,0x454c58,0x383f4b,0x555d6b]
 tones.forEach((tone,i)=>cloth(tone,pads[i],pads[i+1]))
 fixed.face(0x313b46,...pads.slice(0,5).map(p=>[width,...p]),[width,.32,-1.184])
 fixed.face(trim,[width,.516,-1.184],[width,1.064,-1.292],[width,1.089,-1.34],[width,.516,-1.315])
 for(const s of [-1,1]){
   cloth(0x2d3541,[.32,.14],[1.093,.008],.278,s*.354)
   cloth(0x414b57,[1.093,.008],[1.097,.105],.278,s*.354)
   cloth(0x384452,[1.08,.052],[1.333,.074],.111,s*.354)
   cloth(0x3b4452,[1.06,-1.312],[1.283,-1.344],.132,s*.398)
 }
 fixed.face(0x202631,[-.561,.32,-.985],[.561,.32,-.985],[.561,.32,-1.225],[-.561,.32,-1.225])
 fixed.face(0x303841,[-.766,.32,0],[-.766,.32,-.972],[-.766,.94,-.972],[-.766,.94,0])
 fixed.face(0x505864,[-.767,.69,-.706],[-.676,.65,-.736],[-.676,.65,-.262],[-.767,.69,-.19])
 fixed.face(trim,[-.767,.474,-.8],[-.676,.65,-.736],[-.676,.65,-.262],[-.767,.474,-.23])
 fixed.tint(0x263341,0x506571,[-.795,.951,-.932],[-.795,.951,-.074],[-.697,1.517,-.074],[-.697,1.517,-.932])
 for(const z of [-.857,-.052]){
   const post=z<-.2?.073:.012
   fixed.face(band,[.792,.32,z-post],[.792,.32,z+post],[.657,1.62,z+post],[.657,1.62,z-post])
   for(const f of [-post,post])fixed.face(band,[.557,.32,z+f],[.792,.32,z+f],[.657,1.62,z+f],[.55,1.62,z+f])
 }
 // 取り付けはセンターピラーの内側。乗降口の幅720mmは保つ。
 const grip=0xffc535,post=0x303947
 const mount=(y,h,z,t)=>fixed.face(post,[.478,y-.021,-.045],[.478,y+.021,-.045],[.478,h+.017,z],[.478,h-.017,z])
 mount(.83,.866,-.157)
 mount(1.245,1.199,-.139)
 fixed.face(grip,[.465,.86,-.143],[.465,1.205,-.125],[.483,1.205,-.14],[.483,.86,-.158])
 fixed.face(0xdaa22b,[.501,.86,-.143],[.501,1.205,-.125],[.483,1.205,-.14],[.483,.86,-.158])
 fixed.face(0x493b18,[.465,.86,-.143],[.501,.86,-.143],[.501,1.205,-.125],[.465,1.205,-.125])
 for(const y of [.83,1.245])fixed.face(post,[.465,y-.023,-.045],[.632,y-.023,-.045],[.632,y+.023,-.045],[.465,y+.023,-.045])
 // 吊り革の帯と中の抜け。取付寸法は推定。
 const hang=(y,z)=>[.432+(z+.504)*.32,y,z]
 fixed.face(post,hang(1.75,-.521),hang(1.75,-.487),hang(1.48,-.487),hang(1.48,-.521))
 const out=[hang(1.501,-.504),hang(1.368,-.581),hang(1.368,-.427)]
 const inner=[hang(1.461,-.504),hang(1.388,-.547),hang(1.388,-.461)]
 for(let i=0;i<3;i++){
   const n=(i+1)%3
   fixed.face(i===1?0xffcf45:0xe3aa2a,out[i],out[n],inner[n],inner[i])
 }
 for(const s of [-1,1]){
   const side=(m,k,a,b,x,y,u,v,h,t)=>m.face(k,[s*x,y,a],[s*x,y,b],[s*h,t,v],[s*h,t,u])
   const level=(m,k,z,b,x,y,h,t)=>side(m,k,z,b,x,y,z,b,h,t)
   const wall=(m,k,a,b)=>level(m,k,a,b,.84,.19,.84,.706)
   const wing=(cx)=>{
     // 車輪を車体から突き出さずタイヤハウスをくり抜く。
     const well=(x,r,t)=>[s*x,tyre+r*Math.sin(t),cx+r*Math.cos(t)]
     for(let i=0;i<8;i++){
       const a=Math.PI*i/8,b=Math.PI*(i+1)/8
       const l=well(.84,.358,a),r=well(.84,.358,b)
       body.face(white,l,r,[r[0],.706,r[2]],[l[0],.706,l[2]])
       fixed.face(band,l,r,well(.841,.337,b),well(.841,.337,a))
       fixed.face(rubber,well(.841,.337,a),well(.841,.337,b),well(.562,.337,b),well(.562,.337,a))
     }
     for(const m of [-1,1]){
       const a=cx+.358*m
       wallStrip(a,cx+.337*m)
     }
     function wallStrip(a,b){level(fixed,band,a,b,.84,.19,.84,tyre)}
     fixed.face(rubber,[s*.562,.19,cx-.359],[s*.562,.19,cx+.359],[s*.562,.69,cx+.359],[s*.562,.69,cx-.359])
   }
   wing(front);wing(back)
   wall(body,white,back+.358,aft)
   wall(body,white,fore,front-.358)
   for(const k of [1,-1]){
     const z=k===1?front+.358:back-.358
     for(let r=1;r<=3;r++){
       const end=j=>rows[j][k===1?3:2]-k*rows[j][4]
       const pt=(j,cap)=>[s*(cap?rows[j][1]:.84),rows[j][0],cap?end(j):z]
       body.face(white,pt(r-1,false),pt(r-1,true),pt(r,true),pt(r,false))
     }
   }
   const leaf=s===1?door:body,film=s===1?pane:fixed
   level(leaf,white,aft,fore,.84,.32,.84,.706)
   level(fixed,band,aft,fore,.84,.19,.84,.32)
   level(fixed,band,.006,.948,.842,.19,.842,.238)
   for(const [a,b,m] of [[-2.006,aft,body],[aft,fore,leaf],[fore,1.994,body]]){
     const lo=a<-2,hi=b>0
     side(m,white,a,b,.84,.706,lo?-1.956:a,hi?1.905:b,.816,.846)
     side(m,white,lo?-1.956:a,hi?1.905:b,.816,.846,lo?-1.983:a,hi?1.185:b,.81,.954)
   }
   for(const [m,z0,z1,b,t] of [[fixed,-1.983,aft,-1.76,aft],[film,aft,fore,aft,fore],[fixed,fore,1.185,fore,.378]]){
     side(m,edge,z0,z1,.81,.954,b,t,.694,1.62)
     const a=z0+.062,c=z1-.063
     m.tint(z1>0?0x243340:0x182636,z1>0?0x617580:0x435765,
       [s*.813,.99,a],[s*.813,.99,c],[s*.716,1.533,t-.044],[s*.716,1.533,b+.065])
     level(m,silver,a-.046,c+.047,.814,.955,.814,.972)
   }
   // 肩から屋根へ回り込む所の折れを、前後のピラーの形に合わせる。
   fixed.face(band,[s*.81,.954,-1.983],[s*.712,1.535,-1.825],[s*.694,1.62,-1.76])
   fixed.face(band,[s*.81,.954,1.185],[s*.712,1.535,.506],[s*.694,1.62,.378])
   side(fixed,band,-1.983,-1.817,.818,.954,-1.76,-1.682,.699,1.62)
   side(fixed,band,1.105,1.185,.819,.954,.322,.38,.704,1.62)
   side(film,band,-.778,-.765,.824,.986,-.778,-.765,.717,1.547)
   for(const z of [aft,fore,.965]){
     const m=z===aft?film:fixed
     level(m,edge,z-.005,z+.005,.846,.326,.846,.707)
     level(m,edge,z-.005,z+.005,.846,.707,.816,.95)
   }
   for(const [m,z] of [[film,-.147],[fixed,.14]]){
     level(m,band,z-.091,z+.091,.841,.799,.841,.847)
     m.box(chrome,s*.849,.828,z,.034,.026,.151)
   }
   level(film,silver,-.917,-.078,.848,.326,.848,.345)
   fixed.box(trim,s*.856,1.011,.96,.147,.047,.068)
   fixed.box(band,s*.94,1.063,.958,.17,.106,.122)
   fixed.face(silver,[s*.859,1.074,1.021],[s*1.025,1.074,1.021],[s*1.025,1.11,1.021],[s*.859,1.11,1.021])
   fixed.face(silver,[s*.859,1.117,.9],[s*1.025,1.117,.9],[s*1.025,1.117,1.02],[s*.859,1.117,1.02])
   fixed.face(0x8596a4,[s*.874,1.036,.893],[s*1.012,1.036,.893],[s*1.012,1.094,.893],[s*.874,1.094,.893])
 }
 // フロントの横桟を五段に分け、左右の丸い灯具と反射板を別の面にする。
 const panel=(g,k,x,y,z,w,h)=>g.face(k,[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z])
 const ellipse=(g,k,x,y,z,w,h)=>{
   g.face(k,...Array.from({length:10},(_,j)=>[x+w*Math.cos(j*Math.PI/5),y+h*Math.sin(j*Math.PI/5),z]))
 }
 function nose(g,k,x,y,z,w,h,top,dz){
   g.face(k,[x-w,y,z],[x+w,y,z],[x+top,y+h,z+dz],[x-top,y+h,z+dz])
 }
 nose(fixed,edge,0,.234,2.141,.41,.092,.428,.057)
 nose(fixed,silver,0,.362,2.199,.443,.166,.457,.004)
 nose(fixed,chrome,0,.528,2.203,.456,.271,.476,-.106)
 nose(fixed,edge,0,.529,2.205,.446,.258,.459,-.102)
 // 正面の車体の傾斜に沿わせ、ナンバーとグリルの間を分ける。
 panel(fixed,trim,0,.45,2.205,.437,.081)
 panel(fixed,silver,0,.397,2.208,.177,.09)
 panel(fixed,0x174035,0,.397,2.21,.166,.0825)
 for(let j=0;j<5;j++){
   const y=.58+j*.044,z=2.2-(y-.53)*.409+.009
   nose(fixed,j===0?chrome:0x9ba5ad,0,y,z,.44,.014,.44,-.006)
 }
 for(const x of [-.306,-.166,-.071,.071,.166,.306])
   nose(fixed,band,x,.571,2.197,.012,.199,.011,-.077)
 ellipse(fixed,chrome,0,.675,2.186,.078,.057)
 ellipse(fixed,0x22313a,0,.675,2.188,.055,.035)
 for(const s of [-1,1]){
   const nx=s*.61
   nose(fixed,silver,nx,.634,2.165,.171,.18,.151,-.087)
   nose(fixed,band,nx,.646,2.166,.158,.152,.139,-.073)
   nose(fixed,0x77818b,nx,.663,2.161,.143,.117,.12,-.055)
   ellipse(fixed,edge,s*.619,.709,2.149,.073,.067)
   ellipse(lights,0xfff6e7,s*.619,.709,2.151,.05,.049)
   nose(lights,0xfef8e4,nx,.649,2.169,.144,.013,.139,-.006)
   nose(lights,0xc98028,s*.748,.686,2.154,.013,.074,.014,-.04)
   ellipse(fixed,band,s*.688,.381,2.205,.056,.056)
   ellipse(fixed,0x626970,s*.688,.381,2.206,.033,.033)
   // 後端は左右の縦灯と外側まで巻く二色のランプ。金具と窓枠は非発光。
   nose(fixed,0x571923,s*.665,.59,-2.185,.112,.335,.124,.071)
   nose(rear,0xf63529,s*.67,.615,-2.184,.091,.274,.099,.061)
   nose(fixed,0x9a9994,s*.668,.682,-2.171,.086,.088,.088,.02)
   nose(rear,0xe52722,s*.669,.969,-2.082,.039,.551,.032,.152)
   fixed.face(0x911e21,[s*.85,.612,-2.06],[s*.848,.612,-1.86],[s*.819,.923,-1.85],[s*.819,.923,-1.981])
   nose(fixed,0x851e1b,s*.665,.315,-2.204,.014,.138,.014,.002)
 }
 panel(fixed,trim,0,.519,-2.2,.194,.113)
 panel(fixed,0x1c483f,0,.519,-2.203,.1675,.0825)
 panel(fixed,chrome,0,.639,-2.166,.268,.016)
 panel(fixed,edge,0,1.507,-1.938,.211,.026)
 panel(rear,0xff2513,0,1.516,-1.941,.186,.011)
 // フロントガラスの外縁、車内側の座席影、ルームミラーとワイパー。
 const screen=(x,y,d=.011)=>[x,y,1.273-(y-.954)*(.685/.581)+d]
 const rect=(k,a,b,c,d,e)=>fixed.face(k,screen(a,c,e),screen(b,c,e),screen(b,d,e),screen(a,d,e))
 rect(band,-.718,.718,.954,.984,.016)
 for(const s of [-1,1]){
   fixed.face(trim,screen(s*.72,.956),screen(s*.676,.956),screen(s*.571,1.529),screen(s*.63,1.529))
   const x=s*.35
   fixed.face(0x263440,screen(x-.145,.984),screen(x+.145,.984),screen(x+.093,1.163),screen(x-.095,1.163))
   rect(0x2d3948,x-.083,x+.082,1.12,1.215,.013)
   const u=s===1?0:-.596
   fixed.face(edge,screen(u,.971,.023),screen(u+.582,.987,.023),screen(u+.582,.997,.023),screen(u,.981,.023))
 }
 rect(trim,-.109,.109,1.405,1.451,.014)
 rect(trim,-.02,.02,1.451,1.535,.014)
 // 行灯は車体と独立した小判形。車番・事業者名は入れない。
 fixed.box(edge,0,1.756,-.19,.299,.022,.172)
 for(let j=0;j<10;j++){
   const led=(i,y,scale)=>[.168*Math.cos(i*Math.PI/5)*scale,y,-.19+.081*Math.sin(i*Math.PI/5)*scale]
   lights.face(0xfff8da,led(j,1.767,1),led(j+1,1.767,1),led(j+1,1.88,.76),led(j,1.88,.76))
   lights.face(0xfff4cc,led(j,1.88,.76),led(j+1,1.88,.76),[0,1.917,-.19])
 }
 // 185/65R15。前輪と後輪のトレッド、左右のホイールの裏表を分ける。
 const radial=(x,r,j)=>[x,r*Math.cos(j*Math.PI/8),r*Math.sin(j*Math.PI/8)]
 for(let i=0;i<16;i++){
   const k=i+1
   wheel.face(rubber,radial(-.0925,tyre,i),radial(-.0925,tyre,k),radial(.0925,tyre,k),radial(.0925,tyre,i))
   wheel.face(silver,radial(.095,.19,i),radial(.095,.19,i+.41),[.095,0,0])
 }
 wheel.face(0x161925,...Array.from({length:16},(_,i)=>radial(.0925,tyre,i)))
 wheel.face(0x363b45,...Array.from({length:12},(_,i)=>radial(.0937,.202,i*4/3)))
 wheel.face(0x757e86,...Array.from({length:8},(_,i)=>radial(.096,.063,i*2)))
 wheel.face(rubber,...Array.from({length:10},(_,i)=>radial(-.0925,tyre,i*1.6)))
 const shapes={body,fixed,door,pane,rear,lights,wheel}
 for(const key in shapes)shapes[key]=shapes[key].arrays()
 return shapes
}
const paint=[0x17243a,0x172032,0x131722,0x212634,0xe1e3dc,0x162039,0x172231,0x262933,0x1b1e25,0x353d4c]
const tones=paint.map(c=>new T.Color(c).convertLinearToSRGB())
// 再入場用に車種共通の頂点と索引の数値だけを保持。車列・材質・描画用属性は共有しない。
let model
export function fleet(group,light,limit){
 const pieces=model??=taxi(),items=[],opposite=new T.Matrix4().makeRotationY(Math.PI)
 const coat=light.material(10,null,[1,1,1],true)
 const lamp=light.material(10,null,[1,1,1],true)
 // 車体、ドア、ランプ、タイヤ。接地影には印を付けない。
 for(const mat of [coat,lamp])mat.fragmentShader=mat.fragmentShader.replace('vec4(clamp(haze(result,P),0.,16.),1.)','vec4(clamp(haze(result,P),0.,16.),0.)')
 lamp.fragmentShader=lamp.fragmentShader.replace('if(any(isnan(result))',
   'result+=col*(.49+1.36*power);\n  if(any(isnan(result))')
 function part(shape,name,material=coat,n=1){
   const geometry=new T.BufferGeometry()
   for(const key of ['position','color','normal'])geometry.setAttribute(key,new T.BufferAttribute(shape[key],3))
   geometry.setIndex(new T.BufferAttribute(shape.index,1))
   const obj=new T.InstancedMesh(geometry,material,limit*n)
   obj.name=name;group.add(obj);items.push(obj)
   obj.boundingSphere=new T.Sphere()
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
   return obj
 }
 const body=part(pieces.body,'タクシー・車体'),fixed=part(pieces.fixed,'窓・座席・クローム')
 const door=part(pieces.door,'左後席・スライドドア'),pane=part(pieces.pane,'後席・ドア窓')
 const lights=part(pieces.lights,'前照灯と行灯',lamp)
 const rear=part(pieces.rear,'尾灯・制動灯',lamp),wheel=part(pieces.wheel,'前後輪',coat,4)
 // 一緒に生成・解放する同じ姿勢の部品は、描画用の行列も共用する。
 fixed.instanceMatrix=rear.instanceMatrix=lights.instanceMatrix=body.instanceMatrix
 pane.instanceMatrix=door.instanceMatrix
 const shade=contacts(group)
 for(let i=0;i<limit;i++)shade(0,0,1.57,3.92,.69,0,.008,.42)
 const shadow=shade.add()
 shadow.name='車底の接地影';items.push(shadow)
 const bounds=new T.Box3(),range=new T.Sphere()
 const base=new T.Matrix4(),offset=new T.Matrix4(),world=new T.Matrix4(),flipped=new T.Matrix4()
 const tint=new T.Color(),up=v(0,1,0),left=v(),normal=v()
 const slots=[]
 let count=0,changed=false
 const place=(mesh,i,local)=>mesh.setMatrixAt(i,world.multiplyMatrices(base,local))
 function put(a,id,path){
   const i=count++,last=slots[i]
   bounds.expandByPoint(a.point)
   // 停車中も扉・制動灯は独立して動く。表示順がずれた枠は別の車として更新。
   if(last&&last.path===path&&last.id===id&&last.s===a.s&&last.door===a.door&&last.brake===a.brake)return
   const slot=last??(slots[i]={})
   slot.path=path;slot.id=id;slot.s=a.s;slot.door=a.door;slot.brake=a.brake
   changed=true
   left.crossVectors(up,a.dir).normalize()
   normal.crossVectors(a.dir,left)
   base.makeBasis(left,normal,a.dir).setPosition(a.point)
   body.setMatrixAt(i,base)
   body.setColorAt(i,tones[(id*7+Math.floor(id/9))%tones.length])
   rear.setColorAt(i,tint.setScalar(a.brake?1.54:.22))
   place(door,i,offset.makeTranslation(.143*Math.min(1,4*a.door),0,-.786*a.door))
   place(shadow,i,offset.makeScale(2.41,1,4.76).setPosition(0,.009,0))
   // 左右の回転は前後で共通。前後別のトレッドと車軸位置は元の値を使う。
   offset.makeRotationX(a.s/tyre)
   flipped.multiplyMatrices(offset,opposite)
   place(wheel,4*i,flipped.setPosition(-.7425,tyre,front))
   place(wheel,4*i+1,offset.setPosition(.7425,tyre,front))
   place(wheel,4*i+2,flipped.setPosition(-.735,tyre,back))
   place(wheel,4*i+3,offset.setPosition(.735,tyre,back))
 }
 function flush(){
   if(count){bounds.getBoundingSphere(range);range.radius+=3.3;bounds.makeEmpty()}
   for(const m of items){
     m.count=m===wheel?count*4:count
     m.visible=count>0
     if(count)m.boundingSphere.copy(range)
   }
   // 前回が未描画のまま表示台数が減り、再び増える場合も使用範囲を全て送る。
   if(changed){
     for(const m of [body,door,shadow,wheel])upload(m.instanceMatrix,m.count)
     door.instanceColor=body.instanceColor
     upload(body.instanceColor,count)
     upload(rear.instanceColor,count)
   }
   slots.length=count
   count=0;changed=false
 }
 // 描画が間引かれても古い更新範囲を積み上げない。車輪だけは台数の4倍。
 function upload(attr,n){
   attr.clearUpdateRanges()
   attr.addUpdateRange(0,n*attr.itemSize)
   attr.needsUpdate=true
 }
 function dispose(){
   group.removeFromParent()
   for(const m of items){
     m.dispose()
     m.geometry.dispose()
   }
   group.clear()
   // 車体と灯火は複数メッシュで共有。照明側の共通テクスチャには触れない。
   coat.dispose();lamp.dispose();shadow.material.dispose()
 }
 return {put,flush,dispose}
}
