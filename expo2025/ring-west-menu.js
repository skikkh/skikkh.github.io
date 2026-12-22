// 西の階段、角壁の五連。公式RL-out33、門真市の催事画像と出店資料。
// 料理とトレイを重ねて作図。テクスチャは看板に近づいたときだけ大きくする。
import * as T from './lib/three.module.min.js'
function menu(scale){
 const a=document.createElement('canvas')
 a.width=Math.round(2112*scale);a.height=Math.round(1080*scale)
 const c=a.getContext('2d',{alpha:false})
 c.scale(a.width/2112,a.height/1080)
 let state=37
 const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const ivory='#fffaf0',umami='#712d17',rice='#f8e0ad',char='#331f18',toast='#c8762d',gold='#f7b951'
 function at(x,y,r,fx,k=1){
   c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fx();c.restore()
 }
 function rect(x,y,w,h,k,r=0){
   c.beginPath()
   if(r)c.roundRect(x,y,w,h,r)
   else c.rect(x,y,w,h)
   c.fillStyle=k;c.fill()
 }
 function oval(x,y,w,h,k,r=0){
   c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=k;c.fill()
 }
 function path(s,k){
   c.fillStyle=k;c.fill(new Path2D(s))
 }
 function grad(x,y,w,h,...pal){
   const t=c.createLinearGradient(x,y,w,h)
   pal.forEach((q,i)=>t.addColorStop(i/(pal.length-1),q))
   return t
 }
 function line(s,w,k){
   c.strokeStyle=k;c.lineWidth=w;c.stroke(new Path2D(s))
 }
 function plate(x,y,w,h){
   oval(x+3,y+7,w+3,h+2,'#46201532')
   oval(x,y,w,h,grad(x,y-h,x,y+h,'#e5e6df','#fff','#dfdace'))
   oval(x,y-3,w*.918,h*.91,ivory)
 }
 function garnish(x,y,w,h,n,pal,t=6){
   for(let j=0;j<n;j++){
     const angle=rnd()*Math.PI*2,r=Math.sqrt(rnd())
     oval(x+w*r*Math.cos(angle),y+h*r*Math.sin(angle),t*(.23+rnd()),t*(.21+.32*rnd()),pal[Math.floor(rnd()*pal.length)],rnd()*3.14)
   }
 }
 const chive=['#92b838','#305e29','#dee85c','#468538','#ebecd4']
 const browns=['#5f291a','#a64418','#e98a49','#79432a','#ffd974']
 const greens=(x,y,k=1)=>garnish(x,y,36*k,25*k,58,chive,10*k)
 function roast(x,y,w,h,rot){
   at(x,y,rot,()=>{
     rect(-w,-h,w*2,h*2,grad(-w,-h,w,h,'#8f3921','#d96b3b','#813318','#431b18'),8)
     for(let i=-3;i<4;i++)rect(-w*.82,i*h*.26,w*1.65,2.4,i%2?'#542216aa':'#efa378b0',1)
     garnish(0,0,w*.88,h*.85,48,['#49190d','#f6c985','#f4ad5b','#9e3e1d'],3.2)
   })
 }
 function sushi(){
   at(174,190,-.24,()=>{
     rect(-186,-66,372,151,'#ba6140',10)
     rect(-185,-73,372,133,grad(-160,-61,166,62,'#c03f32','#f8bf6c','#b34128'),7)
     rect(-169,-62,338,114,'#63140c',6)
     for(let i=0;i<12;i++){
       const x=-140+56*(i%6),y=i<6?-32:17
       at(x,y,-.43,()=>{
         oval(0,6,24,32,rice)
         if(i%6===4){
           oval(0,0,25,31,'#1c2920');oval(0,-8,22,20,'#8f3f1b')
           garnish(0,-7,17,15,26,['#fda136','#d6450c','#f57817'],5)
         }else{
           const p=['#b74243','#de5c32','#ecd8ad','#e68c55','#eec889','#e8b138'][i%6]
           rect(-22,-35,44,61,grad(0,-35,0,26,p,'#ffeece',p),14)
           for(let j=-2;j<=2;j++)rect(-18,10*j,34,2,'#fff4cf94')
         }
       })
     }
     greens(144,-55,.58)
   })
 }
 function beef(x,y,lid){
   at(x,y,.14,()=>{
     if(lid)rect(-171,-120,326,141,grad(0,-126,0,30,'#18130e','#52372b','#251816'),7)
     rect(-155,-42,317,153,'#261b15',6)
     rect(-155,-61,317,147,grad(-160,0,155,0,'#b2803e','#efc877','#b77738'),7)
     rect(-143,-53,293,126,'#7e391e',4)
     for(let j=0;j<7;j++)roast(-113+39*j,6,27,52,-.16+.21*rnd())
     greens(116,-20,.6)
     garnish(0,4,130,43,64,['#efc577','#fff7b7','#a85521'],3.3)
   })
 }
 function pancake(x,y){
   at(x,y,.12,()=>{
     rect(88,-157,33,158,char,12)
     oval(-9,5,163,94,'#4a3728')
     oval(-9,-2,159,91,toast)
     oval(-9,-8,151,83,'#a8552c')
     garnish(-9,-7,147,80,530,[...browns,'#e0aa57','#eecc84','#57803b','#32442a','#abad3e'],11)
     path('M15,27L164,-4L212,90L76,104Z',ivory)
     path('M32,34L192,-2L156,91L97,97Z',toast)
     garnish(135,48,32,32,102,[...browns,...chive],9)
   })
 }
 function skewers(){
   at(210,198,.15,()=>{
     oval(-4,78,183,88,'#dabca1')
     rect(-155,-4,304,146,grad(-152,65,150,47,'#595345','#f7ecd5','#aaa796','#312731'),13)
     rect(-147,5,286,122,'#91744d',9)
     rect(-130,8,95,97,'#efeadd',17);greens(-91,36,1.36)
     rect(-82,-150,72,159,grad(-82,-22,-10,-22,'#ba5d0e','#ffe364','#ffba23','#cb710b'),11)
     oval(-46,-143,36,11,'#fff6dc');rect(-72,-133,6,122,'#fff7c3aa',4)
     rect(33,-101,47,113,umami,6);rect(38,-121,36,21,'#a52117',3)
     rect(39,-73,35,34,'#261714',6)
     for(let i=0;i<5;i++)at(-71+i*44,79,-.47,()=>{
       rect(-2,-109,4,158,'#c8a16b')
       rect(-16,-50,33,93,grad(-16,4,18,3,'#ab5117','#fcb450','#af5720'),14)
       garnish(0,-7,14,40,72,['#d86521','#ffe397','#995115'],3.2)
     })
   })
 }
 function gyoza(){
   at(193,485,-.38,()=>{
     plate(0,0,158,78)
     for(let i=0;i<6;i++){
       const x=-105+42*i
       at(x,-1,-.25,()=>{
         oval(0,0,30,56,'#ffda87')
         oval(1,-5,19,44,grad(0,-45,0,43,'#eec896','#bb5d23','#eb862f','#fedb9e'))
         garnish(0,-1,16,39,35,['#b85c29','#8e350d','#eda04d'],3)
         for(let j=-2;j<=2;j++)oval(18,16*j,10,7,'#fde2ab')
       })
     }
   })
   plate(270,652,81,61);oval(270,651,49,38,'#bc5b25')
   garnish(271,650,41,33,112,['#efb654','#eb963e','#934015'],4)
 }
 function basil(){
   at(222,883,-.28,()=>{
     plate(1,5,155,99);oval(0,0,122,80,'#59412a')
     garnish(0,0,116,76,441,[...browns,'#56331e','#3d5124','#ce3f27','#7f9320'],9)
     oval(6,-45,73,42,'#fff7df');oval(-1,-50,33,28,'#ffac12')
     greens(-81,20,.82)
   })
 }
 function octopus(){
   at(197,181,-.27,()=>{
     path('M-157,81V-20 Q-158,-96 -65,-100 Q-59,-164 5,-143 Q43,-138 50,-86 Q147,-73 150,28L145,112L-145,111Z','#792319')
     oval(-14,-111,53,57,'#c23521');oval(2,-114,27,11,'#39130c')
     path('M-148,-26L144,-26L132,85L-124,94Z','#4a1e11')
     for(let j=0;j<8;j++){
       const px=-97+65*(j%4),py=j<4?-21:34
       oval(px,py,41,35,grad(px-18,py-26,px+13,py+31,'#f3ad4f','#a44a1c','#571712'))
       garnish(px,py,36,29,58,[...browns,'#f0c978','#5a6d28'],5)
     }
     for(let i=0;i<9;i++)line('M'+(-150+31*i)+' -32l45 83',3.6,'#f9db9c')
   })
 }
 function ramen(){
   at(205,531,-.16,()=>{
     plate(0,9,169,124);oval(0,4,144,98,'#deac4a')
     garnish(0,5,132,90,390,['#fbe690','#fad473','#bba53e','#f6edc0'],8)
     for(let j=-1;j<=1;j++){
       oval(65+38*j,8-15*j,49,38,'#c08361',-.45)
       oval(65+38*j,5-15*j,44,31,'#f2cc9b',-.45)
     }
     greens(-72,-36,1)
     for(let i=0;i<18;i++)line('M'+(-80+i*3)+' 33q-20 -83 27 -174',3.8,i%3?'#f2cb53':'#d6a53d')
     for(let j=0;j<2;j++)rect(-48,-145+8*j,218,5,char)
   })
 }
 function bread(){
   at(225,892,.01,()=>{
     rect(-151,-8,302,89,'#b77b38',21)
     for(let i=0;i<31;i++)rect(-142+9*i,15,5,55,'#eec785',2)
     for(let j=0;j<10;j++){
       const x=-120+52*(j%5),y=j<5?-44:4
       oval(x,y,37,47,grad(x-20,y-35,x+19,y+41,'#ffe395','#d5822e','#87441f'),-.31+.23*j)
       garnish(x,y,25,30,32,['#f8dc8f','#e8c588','#ffeec7'],4)
     }
     for(let i=-1;i<=1;i++)line('M63,-33l'+(36*i)+' -95',7,'#a47a3b')
   })
 }
 function fries(){
   at(195,180,.19,()=>{
     oval(-38,47,137,72,'#986039');oval(-38,41,131,63,'#f7d37d')
     garnish(-33,42,123,58,178,['#fcf8b8','#d8622c','#316c41','#fff0b9','#bf4833'],10)
     for(let j=0;j<11;j++)at(4+57*rnd(),-56,(rnd()-.5)*1.89,()=>rect(-9,-71,18,122,grad(-9,0,9,0,'#c7841a','#faca65','#ee9c38'),6))
   })
 }
 function cutlet(x,y,k){
   at(x,y,.055,()=>{
     oval(0,11,146,99,'#762823')
     oval(0,-7,142,90,'#2d201c')
     oval(0,-11,134,81,rice);greens(94,20)
     for(let j=0;j<6;j++)at(-111+40*j,-23,-.39,()=>{
       rect(-22,-60,42,112,'#aa5614',9);rect(-16,-56,30,92,'#eed2a2',6)
       garnish(0,43,19,14,24,['#ffac27','#b76528','#ee9934'],6)
     })
     oval(-9,34,37,27,'#ea6921');oval(-16,24,12,5,'#ffcd78')
   },k)
 }
 function fillet(){
   at(205,844,-.32,()=>{
     oval(0,4,144,113,'#7b2414');oval(0,-4,141,106,'#ae391c')
     for(let j=0;j<6;j++)roast(-56+56*(j%3),-45+74*(j/3|0),28,32,.12+rnd()*.4)
     greens(-100,-41,.59);rect(94,-52,24,133,'#cdb267')
   })
 }
 function field(j,fn){
   c.save();c.translate(6+420*j,0);c.beginPath();c.rect(5,32,410,1015);c.clip();fn();c.restore()
 }
 rect(0,0,2112,1080,'#542625')
 rect(7,30,2098,1018,'#fffdf6')
 rect(6,5,2100,29,grad(0,0,2070,0,'#aa1d25','#cf1f25','#972323','#642021'))
 field(0,()=>{sushi();beef(196,493,true);pancake(159,857)})
 field(1,()=>{skewers();gyoza();basil()})
 field(3,()=>{octopus();beef(210,523,true);fillet()})
 field(4,()=>{fries();ramen();bread()})
 field(2,()=>{
   // RL-out33、判読未了の上2行と上下の印。元の4帯だけを濃度別に輪郭化。
   path('M39,146 40,155 52,166 205,166 265,170 287,169 297,170 310,170 317,172 355,172 363,166 365,163 364,147 359,143 344,145 310,146 302,145 223,144 203,141 180,142 172,140 161,142 99,142 54,136 44,138 40,142ZM98,103 99,115 115,124 212,124 226,121 245,127 285,129 296,128 303,125 309,117 308,108 305,104 284,103 271,96 239,95 230,98 211,94 201,97 179,94 149,96 139,91 118,91 108,93 100,97Z','#23253335')
   path('M47,147 48,155 54,161 83,163 128,161 165,164 199,159 218,165 237,166 282,164 317,167 349,167 356,165 358,161 358,151 355,149 297,149 274,150 237,146 179,146 171,144 156,145 83,145 76,143 54,143ZM108,110 109,114 113,119 130,120 180,121 188,119 212,119 227,116 242,122 259,124 281,123 284,119 283,114 276,104 267,100 239,100 223,107 220,104 211,101 203,103 189,102 181,99 148,100 141,96 122,96 111,100Z','#23253358')
   path('M350,160 350,156 347,154 290,155 282,157 286,160 301,160 323,164 345,164ZM208,154 215,161 222,163 250,163 265,160 268,158 262,155 237,150 220,150 209,152ZM57,151 58,156 84,160 108,160 125,156 166,160 177,155 176,151 170,147 124,148 69,146ZM235,113 243,118 257,117 262,114 265,109 258,105 242,104 236,108ZM123,111 124,114 132,117 151,119 175,119 198,114 184,104 149,104 141,102 131,104Z','#23253377')
   path('M148,227 154,223 160,224 168,231 168,235 162,241 157,240 147,232ZM15,202 15,232 21,230 67,228 73,225 76,230 73,243 76,247 81,248 124,247 134,251 166,249 179,251 209,250 214,247 215,240 223,236 229,238 231,244 240,248 287,250 299,246 307,238 311,238 315,243 325,247 336,247 349,236 400,235 400,220 358,218 350,215 338,202 333,200 250,199 233,205 221,207 214,202 200,197 181,198 166,205 120,203 108,197 92,197 82,201 74,208 70,219 54,217 37,212 23,211Z','#79253635')
   path('M268,240 285,246 293,241 297,235 297,231 295,229 279,229ZM15,215 15,226 40,225 45,223 37,217 24,217ZM268,211 269,215 274,218 292,217 299,229 306,232 313,232 318,229 320,220 330,214 324,208 318,207 278,208ZM77,212 77,220 82,231 82,240 100,245 136,239 128,231 117,230 113,227 114,217 117,214 122,212 132,212 142,217 164,218 175,229 175,243 179,247 204,247 210,240 214,227 214,212 212,208 200,202 184,202 165,212 120,209 108,202 91,202Z','#79253658')
   path('M185,206 175,214 183,229 183,237 186,240 199,241 204,237 206,232 207,212 200,206ZM81,213 80,217 89,236 97,240 107,240 117,236 110,232 107,224 111,214 109,208 105,206 90,206Z','#79253677')
   path('M56,564 73,565 71,564ZM178,528 186,522 207,522 222,528 229,533 229,536 220,542 205,542 180,535 178,533ZM20,509 20,529 33,533 47,533 50,535 55,534 61,538 71,541 113,539 119,544 121,552 125,557 132,559 159,559 180,555 339,559 350,555 356,545 365,539 365,524 360,520 349,514 329,511 268,511 262,509 237,509 233,511 205,511 202,509 197,511 193,509 185,509 182,511 178,509 127,509 122,514 100,526 72,526 47,531 42,528 39,522 39,509Z','#79253635')
   path('M156,542 159,537 164,537 170,540 161,545ZM68,534 71,537 101,536 106,533 101,531 83,530 74,531ZM118,524 125,536 128,551 135,555 145,556 168,551 210,551 234,554 297,554 318,555 325,551 322,542 322,531 331,521 331,517 326,515 273,516 256,513 209,516 208,517 222,523 229,527 235,533 234,537 225,544 218,546 195,545 183,541 171,540 172,525 177,520 177,516 165,516 154,513 131,514 124,517 119,521ZM30,509 20,509 20,525 24,525 29,522 31,518Z','#79253658')
   path('M141,538 139,539 141,542 139,549 142,551 147,551 150,549 149,546 146,543 145,538ZM126,521 126,524 133,530 141,533 158,529 163,525 162,520 153,517 133,518ZM232,520 234,525 240,530 239,540 231,546 233,550 251,551 317,550 316,545 300,535 292,537 268,537 265,533 266,520 253,516 244,516ZM20,511 20,521 26,517 26,514Z','#79253677')
   c.fillStyle='#841f24';c.textAlign='center';c.textBaseline='middle'
   c.font='800 88px "Hiragino Kaku Gothic ProN","Noto Sans CJK JP",sans-serif'
   c.fillText('大阪のれん',210,330,384)
   c.fillText('グルメ',210,438,271)
   cutlet(190,678,1.22)
   for(let j=0;j<9;j++){
     const x=77+132*(j%3),y=834+78*Math.floor(j/3)
     rect(x-16,y-30,34,57,grad(x-16,y,x+16,y,'#f8e598',['#efa23f','#c78640','#8a963b','#f4edc5','#a06627','#8c8b37'][j%6],'#72512a'),5)
     oval(x,y-27,17,5,'#f8f6d9');oval(x,y+26,16,3,'#9a7b52')
   }
 })
 rect(0,1049,2112,31,'#292930')
 rect(225,1049,300,31,'#3a3235')
 rect(592,1049,420,31,'#fffbe8')
 return a
}

// 実測の5区画。u は棟の長手、v はリングから店に向かう。階段の奥で正面と直交する。
export function westStairMenu(meshes,light,frame,venue){
 const xyz=[],uv=[],idx=[]
 const edges=[-20.38,-19.53,-18.705,-17.855,-17.03,-16.18]
 const pt=(z,h,drop)=>[36.056-.0072*(z+18.2)-drop,h,z]
 function quad(q,x=50,y=1063,w=0,h=0){
   const base=xyz.length/3
   for(const p of q)xyz.push(...p)
   for(const [i,j]of [[0,1],[1,1],[1,0],[0,0]])uv.push((x+w*i)/2112,1-(y+j*h)/1080)
   idx.push(base,base+1,base+2,base,base+2,base+3)
 }
 function rail(l,r,lo,hi,d,D,x){
   const p=pt(l,lo,d),q=pt(r,lo,d),a=pt(l,hi,d),b=pt(r,hi,d)
   const t=pt(l,lo,D),u=pt(r,lo,D),m=pt(l,hi,D),n=pt(r,hi,D)
   quad([t,u,n,m],x);quad([p,t,m,a],x);quad([u,q,b,n],x)
   quad([m,n,b,a],x);quad([p,q,u,t],x)
 }
 // 濃い枠、出隅の納まり、上の5灯。背面奥行は現状の壁まで。
 rail(-20.425,-16.137,.141,2.77,-.901,-.034,50)
 for(let j=0;j<5;j++){
   const l=edges[j],r=edges[j+1],mid=(l+r)*.5
   quad([pt(l,.285,0),pt(r,.285,0),pt(r,2.427,0),pt(l,2.427,0)],7+420*j,3,418,1040)
   rail(mid-.343,mid+.343,2.482,2.623,-.014,.059,355)
   rail(mid-.295,mid+.295,2.523,2.567,.059,.063,755)
 }
 for(const z of edges)rail(z-.016,z+.016,.24,2.448,-.023,.043,355)
 for(const h of [.263,2.446])rail(-20.411,-16.148,h-.022,h+.022,-.018,.046,355)
 const g=new T.BufferGeometry(),tex=new T.Texture(),compact=innerWidth<800||navigator.maxTouchPoints>1
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(xyz.length/3).fill(venue),1))
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const mat=light.material(10,tex,[1,1,1])
 mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    if(U.y>.025){
      result=.15*result+base*vec3(.923,.893,.824)*(.922+.082*power);
    }else if(U.x>.30){
      result=base*vec3(1.54,1.38,1.12);
    }
    if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name='西の階段奥・大阪のれんの五面'
 m.position.copy(frame.position);m.rotation.copy(frame.rotation)
 const center=g.boundingSphere.center.clone().applyQuaternion(m.quaternion).add(m.position)
 let level=0
 m.onBeforeRender=(_r,_s,camera,_g,active)=>{
   if(active!==mat)return
   const eye=camera.matrixWorld.elements
   const d2=(eye[12]-center.x)**2+(eye[13]-center.y)**2+(eye[14]-center.z)**2
   const next=d2<(level===2?24*24:17*17)?2:1
   if(level===next)return
   if(level)tex.dispose()
   tex.image=menu(next===1?.25:compact?.75:1)
   tex.anisotropy=compact?4:8
   tex.needsUpdate=true;level=next
 }
 meshes.push(m)
}
