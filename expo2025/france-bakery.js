// P12　La Boulangerie。会期の対面販売窓、上段のパンと下段のサンド・焼き菓子。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {air,vert,varying} from './light.js'
import {printed} from './france-menu.js'
import {barriers,boards,supports} from './france-line.js'

const V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi
const {sin,cos,pow}=Math
// 形ごとに原型一つを作る。断面を進行方向に沿って動かし、巻き方や焼き色を変える。
function template(draw){
 const xyz=[],colors=[],indices=[]
 function sheet(m,n,fn){
   const base=xyz.length/3
   for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
     const k=xyz.length/3
     const [x,y,z,c,b=1]=fn(i/m,j/n,i,j)
     xyz.push(x,y,z)
     colors.push((c>>16)*b/255,(c>>8&255)*b/255,(c&255)*b/255)
     if(i*j){
       const a=k-n-2
       indices.push(a,a+1,k,a,k,k-1)
     }
   }
 }
 function seed(x,y,z,w,h,d,c,n=6){
   sheet(4,n,(u,t)=>{
     const r=sin(pi*u)
     return [x+w*r*cos(tau*t),y+h*cos(pi*u),z+d*r*sin(tau*t),c,1.08-.21*u]
   })
 }
 draw(sheet,seed)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.computeVertexNormals();geo.computeBoundingSphere()
 return geo
}
function croissant(stripe){
 return template(sheet=>{
   // 左右の先端は下・手前に曲がる。生地の重なりは一周ごとに一段開く。
   sheet(50,11,(u,v,i,j)=>{
     const s=u*2-1,a=v*tau
     const roll=5.5*s+.16*cos(a)+.17*sin(a)
     const edge=.5+.5*cos(tau*roll)
     const r=.0368*(1-.86*pow(Math.abs(s),1.41))*(1-.177*edge)*(i===0||i===50?.15:1)
     const layer=.5+.5*cos(roll*tau*2.3+.37*sin(a+.32*i))
     const color=stripe&&Math.abs(roll-Math.round(roll))<.148?stripe:layer>.84?0xffc66d:0xe69039
     return [.086*s,.016*(1-s*s)+r*sin(a),.027*s*s+.961*r*cos(a),color,
       (.85+.13*layer+.14*sin(a)+.044*sin(43*i+9*j))*(1.07-.19*edge)]
   })
 })
}
function filled(swiss){
 return template((sheet,seed)=>{
   const bend=x=>Math.sign(x)*pow(Math.abs(x),.635)
   // 切り口と折り込み。上に粉糖とチョコレートの粒を載せる。
   sheet(18,18,(u,t,i)=>{
     const r=i===0||i===18?.022:i===1||i===17?.84:1
     const a=t*tau+.043*sin(16*u)
     return [r*.058*bend(cos(a)),r*.032*bend(sin(a)),(u-.5)*.118,
       swiss&&sin(a)>.65&&u>.165?0xffedcf:i%3===0?0xb15c1b:0xe7933c,.899+.12*cos(55*u)+.07*sin(a)]
   })
   for(const x of [-1,1]){
     seed(x*.018,-.003,.058,.016,.011,.004,0x452519)
     if(swiss)seed(x*.027,.031,-.018,.011,.004,.011,0x573229)
   }
   if(swiss)seed(.002,.033,.012,.012,.006,.011,0x40271c)
 })
}
function raisin(){
 return template((sheet,seed)=>{
   sheet(48,7,(u,t,i)=>{
     const a=u*tau*2.74,r=.008+.048*u+.011*cos(t*tau)
     return [r*cos(a),r*sin(a),.022*sin(t*tau)+.008*cos(2.7*a),i%2?0xe79035:0xebad5e,.94+.14*sin(t*tau)]
   })
   for(let i=1;i<11;i++){
     const r=.019+.032*i/11,a=1.75*i
     seed(cos(a)*r,sin(a)*r,.018,.006,.005,.004,0x452519)
   }
 })
}
function canele(){
 return template(sheet=>{
   sheet(7,24,(u,t,i,j)=>{
     const r=[0,.026,.03,.029,.026,.025,.019,.001][i]*(j%2?.843:1)
     return [r*cos(t*tau),[0,.001,.012,.042,.057,.061,.063,.058][i],r*sin(t*tau),i>5?0xe8aa65:i>2?0x8b3917:0xb45420,.91+.088*cos(16*t)]
   })
 })
}
function biscuit(color){
 return template((sheet,seed)=>{
   sheet(5,20,(u,v,i,j)=>{
     const r=[0,.034,.038,.038,.034,0][i]*(1+.017*sin(2.51327*j))
     return [r*cos(tau*v),r*sin(tau*v),.014*(u-.5),color,i===3||i===2?.79:1.07+.066*sin(j*2)]
   })
   for(let i=0;i<9;i++){
     const a=i*2.4,r=.031*Math.sqrt(i/9)
     seed(r*cos(a),r*sin(a),.007,.0019,.0012,.001,0x754124,4)
   }
 })
}
function sandwich(ham,basil=false){
 return template((sheet,seed)=>{
   for(const s of [1,-1]){
     sheet(22,10,(u,v,i)=>{
       const a=tau*v,f=Math.abs(2*u-1)
       const r=ham?i===0||i===22?.07:1:Math.sqrt(1-f**4)
       return [(u-.5)*.214,s*(.022+.018*r*sin(a)),.042*r*cos(a),ham&&s===1?0xde9139:0xffdb89,.942+.066*sin(a)+.049*sin(27*u)]
     })
   }
   if(ham){
     for(let i=0;i<3;i++)seed(.069*(i-1),.001,.001,.051,.011,.047,i===1?0xffe19e:0xef9986)
   }else{
     for(let i=0;i<7;i++)seed((i-3)*.026,.001,.027,.018,.013,.015,(basil?[0x789633,0xef5d2c,0xfff1ce,0xd69655]:[0x92af47,0xef5d2c,0xb9ca7d,0x699434])[i%4])
   }
 })
}
function pastryTrays(root,material){
 const rows=new Map()
 function item(type,x,y,z,yaw=0,tilt=0,scale=1){
   let make=rows.get(type)
   if(!make){
     const parts=[()=>croissant(0xba2617),()=>filled(true),()=>croissant(0x90932c),()=>croissant(0),()=>filled(false),raisin,()=>sandwich(true),()=>sandwich(false,true),()=>sandwich(false),canele,()=>biscuit(0xeb8761),()=>biscuit(0xb6a244),()=>biscuit(0xe4bd70)]
     make=batch(root,material,parts[type]())
     rows.set(type,make)
   }
   const seed=sin(89*x+71*y+z*163)
   scale*=1+.038*seed
   make(x,y,z,scale,scale,scale,seed<0?0xfff3e3:0xf8faff,yaw+.056*seed,tilt,.034*seed)
 }
 function finish(){
   for(const [i,m] of rows)m.add().name='パンと焼き菓子 '+i
 }
 return {item,finish}
}

function shopLight(light,food=false){
 return new T.ShaderMaterial({
   vertexShader:vert,vertexColors:food,side:T.DoubleSide,uniforms:light.uniforms,fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 norm=normalize(cross(dFdx(P),dFdy(P)));
      vec3 dir=normalize(cameraPosition-P);
      vec3 source=normalize(vec3(.57,1.,-.44));
      float reflection=pow(max(dot(normalize(source+dir),norm),0.),26.);
      float rim=1.-abs(dot(norm,dir));
      vec3 warm=mix(vec3(1.02,.974,.909),vec3(1.115,1.,.84),night);
      float beam=.82+.31*max(dot(norm,source),0.);
      vec3 lightColor=warm*(col*beam+vec3(.12*reflection+.023*rim));
      ${food?`
      // 焼き目の粒と照り。投影の画素幅より細い凹凸はならす。
      float grain=sin(863.*P.x+991.*P.y)*cos(905.*P.y+792.*P.z);
      float strength=1.-smoothstep(.0007,.0027,length(fwidth(P)));
      lightColor*=1.+.103*grain*strength;
      lightColor+=vec3(.175,.128,.073)*pow(max(dot(reflect(-dir,norm),vec3(0.,1.,0.)),0.),6.);
      `:''}
      gl_FragColor=vec4(haze(lightColor,P),1.);
    }`})
}
function glazing(light){
 return new T.ShaderMaterial({
   vertexShader:vert,side:T.DoubleSide,uniforms:light.uniforms,
   transparent:true,forceSinglePass:true,depthWrite:false,fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec3 d=normalize(cameraPosition-P);
      vec3 ray=reflect(-d,n);
      float rim=1.-abs(dot(d,n));
      float bars=pow(.5+.5*sin(14.*ray.x-8.*ray.z),12.);
      float film=.046+.18*rim*rim+.11*bars*max(ray.y+.34,0.);
      vec3 color=mix(vec3(.78,.862,.931),vec3(.833,.63,.49),night);
      gl_FragColor=vec4(haze(color,P),film);
    }`})
}

function outside(root,light,page){
 const frame=light.material(10,null,[1,1,1])
 const block=batch(root,frame),post=batch(root,frame,new T.CylinderGeometry(.5,.5,1,16))
 const black=0x232329
 for(const [x,z,h] of supports){
   post(x,h*.5,z,.402,h,.402,0x38383b)
   post(x,h-.04,z,.413,.08,.413,black)
 }
 for(const path of barriers){
   for(const [i,[x,z]] of path.entries()){
     post(x,.018,z,.293,.029,.293,black)
     post(x,.481,z,.053,.922,.053,black)
     post(x,.923,z,.071,.126,.071,0x242329)
     if(!i)continue
     const [u,v]=path[i-1]
     const yaw=Math.atan2(v-z,x-u)
     const length=Math.hypot(x-u,z-v)
     for(const half of [-1,1]){
       block((x+u)*.5+half*(x-u)*.25,.92,(z+v)*.5+half*(z-v)*.25,
         length*.5+.002,.051,.005,0xd51937,yaw,0,half*.018)
     }
   }
 }
 // 黒枠の立札と、白いコーンに差し込んだ最後尾札・列の中の価格表。
 const [[a,b]]=boards
 block(a,.014,b,.37,.027,.321,black)
 block(a,.507,b-.039,.053,1.003,.051,black)
 block(a,1.22,b,.385,.523,.044,black)
 page('bread',a,1.22,b+.0235,.33,.458)
 const cone=batch(root,frame,new T.CylinderGeometry(.025,.179,.779,28))
 const holes=batch(root,frame,new T.SphereGeometry(.5,10,7))
 for(let j=1;j<=2;j++){
   const [u,v]=boards[j]
   block(u,.023,v,.404,.041,.404,black)
   post(u,.043,v,.376,.019,.376,0x44454b)
   cone(u,.437,v,1,1,1,0xf0efea)
   for(let k=0;k<6;k++){
     const a=k*pi/3+j*.29
     for(const [y,r] of [[.18,.152],[.413,.106]]){
       holes(u+r*sin(a),y,v+r*cos(a),.063,.109,.007,0x222226,a,-.201)
     }
   }
   post(u,.876,v,.035,.171,.035,black)
   if(j===1){
     block(u,1.031,v+.026,.553,.353,.016,0xf4f4ed)
     page('queue',u,1.031,v+.036,.546,.35)
   }else{
     block(u,1.036,v+.032,.604,.415,.021,0xf2f2ed)
     for(const i of [0,1])page(i?'macaron':'bread',u+(i-.5)*.294,1.036,v+.045,.294,.407)
     block(u,.693,v+.104,.212,.295,.008,0xf4f4ed)
     page('campaign',u,.693,v+.11,.209,.291)
   }
 }
 holes.add().name='白いコーンの通気孔'
 block.add().name='パンの待機列と店頭の立札'
 post.add().name='パン屋の柱とベルトポール'
 cone.add()
}
function shop(root,light,pages){
 const metal=shopLight(light)
 const box=batch(root,metal)
 const tube=batch(root,metal,new T.CylinderGeometry(.5,.5,1,16))
 const glaze=batch(root,glazing(light))
 const small=new T.Group()
 root.add(small)
 const trays=pastryTrays(small,shopLight(light,true))
 const {page}=pages
 const dark=0x272428,bright=0xe5d2ae,steel=0xaca5a0,brass=0xbe9446
 const width=7.248/3
 // 3-47-0 の開口は u=-2.468～4.780、背面 v=-.689。室内の通路と一体化させない。
 box(1.156,1.25,-.674,7.243,1.655,.022,0x252225)
 box(1.156,2.187,-.456,7.24,.282,.038,0x333133)
 box(1.156,1.954,-.164,7.234,.177,.064,0xede3d9)
 box(1.156,1.851,-.202,7.21,.023,.21,0xfff6db)
 box(1.156,.393,-.316,7.22,.718,.593,0x262225)
 box(1.156,.759,-.295,7.21,.048,.644,steel)
 box(1.156,.783,.025,7.214,.008,.011,0xffeee1)
 const ticket=(id,x,y,z,w=.102)=>{
   const h=w*.69,r=-.17
   box(x,y+h*.5,z,w+.005,h+.004,.004,0xe9e7d9,0,r)
   page(id,x,y+h*.5,z+.0026,w,h,r)
   box(x,y+.0017,z+.005,w*.32,.007,.012,brass)
 }
 function display(t){
   const left=-2.468+t*width,x=left+1.517,w=1.721,cash=left+.326
   // 支柱、折り上げ扉と温白色の帯灯。裏側の作業台と焼成機。
   for(const side of [-1,1]){
     const u=left+width*(.5+.5*side)
     if(t>0&&side===-1)continue
     box(u,1.416,-.107,.077,1.256,.074,steel)
     box(u,1.437,-.069,.023,1.193,.011,0xe6ded3)
     if(t<2){
       for(const [kind,y] of [['shake',1.69],['ice',1.444]]){
         box(u,y,-.053,.173,.241,.014,0xf4efeb)
         page(kind,u,y,-.045,.169,.235)
       }
     }
   }
   box(x,1.497,-.647,1.064,.663,.022,0x79736b)
   for(let i=0;i<11;i++){
     box(x,1.208+i*.055,-.626,.948,.037,.024,0x232228)
     box(x,1.192+i*.055,-.607,.92,.007,.009,0xc0afa1)
   }
   box(cash,1.635,-.606,.538,.306,.068,0x363337)
   for(const j of [-1,1]){
     box(cash+.231*j,1.633,-.565,.011,.294,.028,0xd1c5ad)
     box(x+j*(w*.5-.011),1.118,-.344,.023,.683,.55,0x393538)
     box(x+j*(w*.5-.011),1.118,-.066,.023,.687,.019,steel)
   }
   // 会計口はケースの左。飲み物と甘味のメニューは手前の台に2枚。
   box(cash,.995,-.497,.565,.426,.258,0xbcb8b6)
   box(cash,.859,-.357,.571,.124,.01,0xd9d2c9)
   box(cash+.021,1.253,-.339,.046,.214,.041,0x333138)
   box(cash+.021,1.327,-.328,.302,.169,.045,0x232326,0,-.127)
   box(cash+.021,1.327,-.304,.279,.146,.006,0x252d33,0,-.127)
   box(cash+.152,1.186,-.275,.045,.039,.211,0x45414a)
   box(cash+.152,1.235,-.162,.124,.076,.141,0x181c23,0,-.35)
   box(cash+.152,1.273,-.147,.105,.011,.118,0x41617a,0,-.35)
   for(const s of [-1,1]){
     const u=cash+.117*s
     box(u,.789,-.13,.218,.007,.302,0xf6eee4)
     page('drink',u,.793,-.13,.209,.296,-pi/2)
   }
   // ステンレスのリブ、棚、照明、前面ガラス。
   for(const y of [.815,1.105,1.45]){
     box(x,y,-.335,w-.032,.024,.539,0x292729)
     box(x,y+.015,-.332,w-.058,.006,.519,y>.85?0x655347:0x9c8a6e)
     box(x,y,-.061,w-.017,.013,.011,steel)
     box(x,y-.012,-.116,w-.05,.005,.007,0xfff1be)
   }
   for(let j=0;j<32;j++)box(x-.789+j*.051,.838,-.341,.009,.011,.498,0xddc697)
   for(const y of [.973,1.277]){
     box(x,y,-.581,w-.058,.21,.028,y<1?0x826c46:0x42342a)
     for(let j=0;j<5;j++)box(x,y+.034*(j-2),-.563,w-.065,.006,.009,0xaea294)
   }
   glaze(x,1.129,-.048,w-.033,.631,.003,0xffffff)
   // 上段は写真の左から順に抹茶、ルージュ、プレーン、ショコラ、カヌレ、レザン、スイス。
   const top=[[2,-.701],[0,-.46],[3,-.205],[4,.033],[9,.209],[5,.408],[1,.675]]
   for(const [type,dx] of top){
     const u=x+dx
     ticket(type,u,1.125,-.081)
     for(let j=0;j<3;j++){
       const v=-.176-.135*j
       if(type===9){
         for(const s of [-1,1])trays.item(type,u+s*.038,1.125,v)
         if(j!==0)trays.item(type,u,1.184,v)
       }else if(type===5){
         for(const s of [-1,1])trays.item(type,u+s*.058,1.181,v,.04,-.23,.986)
       }else if(type===1||type===4){
         for(const s of [-1,1])trays.item(type,u+s*.055,1.153,v,0,0,.906)
       }else{
         trays.item(type,u,1.143,v,-.39+j*.039,0,1.16)
         if(j>0)trays.item(type,u-.026,1.202,v+.068,-.37,0,1.075)
       }
     }
   }
   // 下段のトレー。会期中の在庫差があるので3窓で並びを変える。
   if(t!==1){
     for(const [type,dx] of [[6,-.549],[7,0],[8,.548]]){
       ticket(type,x+dx,.843,-.113,.125)
       for(let k=0;k<(type===6?4:3);k++)for(const s of [-1,1]){
         trays.item(type,x+dx+s*.119,.885,-.173-k*.103,.092*s)
       }
     }
   }else{
     ticket(9,x-.614,.843,-.106)
     for(let i=0;i<5;i++)for(let k=0;k<5;k++)trays.item(9,x-.762+i*.076,.844,-.188-k*.082)
     for(const [type,dx] of [[10,-.204],[11,.195],[12,.584]]){
       ticket(type,x+dx,.844,-.112)
       for(let j=-1;j<=1;j++)for(let k=0;k<9;k++)
         trays.item(type,x+dx+j*.091,.884,-.167-k*.036,0,-.49)
     }
   }
   // Janat × Maison Kayser の袋、金色の蓋の缶3種、贈答箱。
   const basket=x-.419
   box(basket,1.647,-.445,.481,.325,.138,0xf3ad22)
   page('bag',basket,1.647,-.375,.476,.321)
   for(const s of [-1,1])tube.bar(V(basket+s*.128,1.809,-.357),V(basket,1.721,-.32),.021,0x38271b)
   tube(basket,1.493,-.261,.393,.044,.279,0x7a7468)
   for(let j=0;j<3;j++){
     const u=basket+(j-1)*.119,v=-.224-(j%2===0?.051:0)
     tube(u,1.579,v,.098,.139,.098,0xf4f1ed)
     tube(u,1.653,v,.101,.013,.101,0xd69d50)
     tube(u,1.521,v,.101,.008,.101,0xae854a)
     page('tin',u,1.585,v+.0494,.068,.114)
     page(['earl','aime','pomme'][j],u,1.545,v+.05,.044,.010)
     ticket(j+13,u,1.467,-.077,.103)
   }
   for(let j=0;j<2;j++){
     const u=x-.099+.085*j
     tube(u,1.551,-.198,.067,.165,.067,j?0xc1c3b9:0xb4c6c6)
     tube(u,1.656,-.198,.029,.083,.029,0xc8d6d1)
     tube(u,1.703,-.198,.034,.019,.034,j?0x78c5c8:0xe4d7c6)
   }
   for(let j=0;j<(t===1?4:2);j++){
     box(x+.213,1.5+j*.073,-.357,.273,.071,.28,0xe6dfd0)
     page('logo',x+.213,1.503+j*.073,-.216,.071,.059)
   }
   if(t===1){
     box(x+.246,1.611,-.099,.191,.268,.014,0xd3bfab)
     page('gift',x+.246,1.611,-.091,.186,.262)
   }else{
     box(x+.466,1.556,-.26,.341,.064,.227,0xe4dfd2)
     box(x+.466,1.661,-.384,.339,.161,.014,0xfff4ec,0,-.105)
     trays.item(0,x+.472,1.604,-.263,-.2)
   }
 }
 for(let t=0;t<3;t++)display(t)
 box.add().name='ブーランジュリーの販売窓・レジ・棚と照明'
 tube.add().name='紅茶の缶と瓶'
 glaze.add().name='陳列ケースのガラス'
 trays.finish()
 return small
}

export function bakery(parent,light,origin,angle){
 const root=new T.Group()
 root.name='フランス館のパン屋'
 root.position.copy(origin);root.rotation.y=angle;parent.add(root)
 const counter=new T.Group();root.add(counter)
 const pages=printed(root,light)
 outside(root,light,pages.page)
 const baked=shop(counter,light,pages)
 pages.finish()
 const center=V(1.165,1.5,0).applyAxisAngle(V(0,1,0),angle).add(origin)
 return eye=>{
   const d=center.distanceToSquared(eye)
   root.visible=d<66*66
   if(d>90*90)pages.release()
   baked.visible=d<14*14
 }
}
