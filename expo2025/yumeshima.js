import {record,follow} from './ext-l-ink.js'
// 夢洲駅・南東出入口。原点は PLATEAU 0-7 の水平外接矩形の中心。
// +z は正面からエレベーター側。太陽工業の施工寸法で膜の外周を拘束する。
import * as T from './lib/three.module.min.js'
import {track as handrailPath} from './escalators.js'
import {batch} from './scenery.js'
import {contacts} from './contacts.js'
import {incandescent} from './fixtures.js'
import {glyphs} from './yumeshima-letters.js'

const cx=562.40716,cz=-298.88409,u=.773014043528,v=.634388909509
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const white=0xf1f0e9,steel=0xd4d4cd,sill=0x989896,lead=0x303239,rail=0xcd862e
const toe=-37.75,drainSlope=.018/(-37.53-toe)
const floor=z=>z< -37.53?Math.max(0,z-toe)*drainSlope:
 .018+.364*T.MathUtils.clamp((z+37.53)/4.53,0,1)
const frontPiers=[5.08,-2.49]

// 駅の組立中も会場の大階段を歩ける。踏面と踊り場は stairwell、曲線は stationBank と共用。
const pitch=.309,flight=14*pitch+1.47,lip=-26.43,foot=lip+3*flight+14*pitch
// 会期の南改札は大階段の左手。屋外と改札階が共有する側壁を駅内座標で指定。
// 床の端からの奥行き・開口寸法は、写真の見通しと既存の柱割りを使った近似。
export const court={z:-17.46,wall:-8.73,foot:82,from:66,to:78,head:3.6,back:82-(28.21-foot)}
const upperComb=-26.18+.7,lowerComb=foot-1.48
const mainBelt=handrailPath({h:9.6,comb:0,exit:lowerComb-upperComb})
const profile=[mainBelt.low,...mainBelt.lengths,mainBelt.top].map(d=>mainBelt.point(d))
export function stationDrop(distance,belt=false){
 if(belt){
   const q=lowerComb-lip-distance
   for(let i=1;i<profile.length;i++){
     const [x,y]=profile[i-1],[u,v]=profile[i]
     if(q<=u)return 9.6-y-(v-y)*Math.max(0,q-x)/(u-x)
   }
   return 0
 }
 if(distance<0)return 0
 const k=Math.min(3,Math.floor(distance/flight))
 return .16*(15*k+Math.min(15,1+Math.floor((distance-k*flight)/pitch)))
}
function stairLane(t,d){
 return d>=-26.95&&d<foot+.4&&(
   t>=-2&&Math.abs(t-1.25)>=.23&&Math.abs(t-4.81)>=.23&&t<8.2||
   d< -26.13&&Math.abs(t-(-8.73+3.5*1.6225))<=.28)
}
export function stationLevel(x,z){
 const a=x-cx,b=z-cz
 if(Math.abs(a)>41||Math.abs(b)>42)return
 const t=-a*u-b*v,d=a*v-b*u
 if(Math.abs(t)<8.22&&d>=toe&&d< -26.95)return floor(d)
 if(stairLane(t,d))return .382-stationDrop(d-lip,t< -2)
 if(d>33.33&&d<35.36&&Math.abs(t+5.075)<2.22)return d<34.36?.024:0
}
function block(x,z){
 const a=x-cx,b=z-cz
 if(Math.abs(a)>41||Math.abs(b)>42)return false
 const t=-a*u-b*v,d=a*v-b*u
 if(Math.abs(t)>10.76||d< -37.74||d>34.44)return false
 if(d< -33.25)return Math.abs(Math.abs(t)-8.51)<.31
 if(d< -26.95&&d>=-27.83&&t>=-8.73&&t< -2.24){
   const center=-7.91875+1.6225*Math.floor((t+8.73)/1.6225)
   if(Math.abs(t-center)>.38)return true
 }
 if(stairLane(t,d))return false
 if(d< -26.95)return Math.abs(t)>=8.22||frontPiers.some(q=>Math.abs(t-q)<.48&&Math.abs(d+32.58)<.53)
 if(d>33.33&&Math.abs(t+5.075)<2.22)return false
 return d<28.16?Math.abs(t)<10.52:t>=-10.4&&t<=10.69
}

function faces(parent,name,mat){
 const p=[],c=[]
 function add(a,b,d,e,k){
   const col=new T.Color(k).convertLinearToSRGB()
   for(const v of (a===e||a.every((x,i)=>x===e[i]))?[a,b,d]:[a,b,d,a,d,e]){
     p.push(...v)
     c.push(col.r,col.g,col.b)
   }
 }
 add.finish=()=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.computeVertexNormals()
   const m=new T.Mesh(g,mat);m.name=name;parent.add(m)
 }
 return add
}

function finish(light,role){
 const mat=light.material(10,null,[1,1,1],true)
 // PTFE透過光、駅名の両端とEV庇直上の照り返し。実写からの近似で調光演出は付けない。
 const local=`
   vec2 stationD=P.xz-vec2(562.40716,-298.88409);
   vec2 axisS=vec2(.77301404,.63438891);
   float sx=-dot(axisS,stationD),sz=dot(vec2(axisS.y,-axisS.x),stationD);
   float indoors=(1.-smoothstep(9.32,10.28,abs(sx)))*smoothstep(-34.2,-31.3,sz)*(1.-smoothstep(27.,29.,sz));
   float wash=exp(-pow(abs(abs(sx)-8.37)*.79,2.)-pow(abs(P.y-4.31)*(2.1+.81*max(abs(sx)-7.,0.)),2.))*step(sz,-33.15);
   float door=exp(-pow(abs(sx+5.08)*.35,2.)-pow(abs(P.y-1.86)*.51,2.))*step(32.5,sz);
   float spots=exp(-pow(abs(abs(sx+3.35)-.242)*3.25,2.)-pow(abs(P.y-2.86)*1.49,2.))*step(34.,sz);
   result+=base*(indoors*(.23+.56*power)+power*(wash*1.24+door*.68+spots*1.36)*vec3(1.,.918,.828));`
 const treatment={
   frame:local,
   roof:`float under=1.-smoothstep(-.4,.35,n.y);
     result=mix(result,base*vec3(1.,.973,.907)*(.81+.195*max(sun.y,0.)),under*(1.-power)*.79);
     result+=base*power*mix(.18,.871,under);`,
   glass:`float edge=pow(1.-sat(dot(n,view)),3.);
     vec3 bounce=mix(vec3(.117,.207,.24),vec3(.493,.721,.776),.48+.44*view.y);
     result=mix(result,base*(.75+.22*power)+bounce*(.33+.58*edge)*(1.-.73*power),.72);`,
   deck:local+`
     result+=base*power*(.24+.06*smoothstep(-38.,-31.,sz));
     vec2 landingCoords=vec2(sx,sz)/.3;
     vec2 rTile=abs(fract(landingCoords+.5)-.5);
     vec2 pix=max(vec2(.001),fwidth(landingCoords));
     float line=max(1.-smoothstep(.003,.006+pix.x*.56,rTile.x),1.-smoothstep(.003,.006+pix.y*.56,rTile.y));
     result+=vec3(.108,.107,.106)*line*(1.-smoothstep(.13,.58,max(pix.x,pix.y)));
     if(base.r>2.*base.b){
       vec2 ax=vec2(sx+5.485+.15,sz+27.79);
       if(P.y<0.)ax=vec2(mod(sx+8.73,1.6225)-.81125,sz+3.486);
       // 屋外階段の中間踊り場。上側の蹴上げから285mm空けた列の端を基準にする。
       if(P.y<0.&&sx> -2.24&&sz< -8.)ax=vec2(sx,mod(sz+22.104,5.796)-.285);
       vec2 d=fract(ax/.06)-.5;
       float q=max(fwidth(ax.x),fwidth(ax.y))/.06;
       float cap=1.-smoothstep(.115,.195+.45*q,length(d));
       float relief=(.24-.83*d.y-.39*d.x)*cap*(1.-smoothstep(.14,.73,q));
       result=base*(.86+.095*power+relief);
     } `
 }
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',treatment[role]+'\n if(any(isnan(result))')
 if(role==='glass'){
   mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
   mat.fragmentShader=mat.fragmentShader.replace('0.,16.),1.);','0.,16.),.886+.109*edge);')
 }
 return mat
}

const front=-35.325,back=30.875,edge=12.75
const columns=Array.from({length:10},(_,k)=>-31.93+6.505*k)
function roofHeight(x,z){
 // 側面撮影で確認した軒の折れ点に合わせた棟、横断は扁平な円弧。
 const a=Math.max(0,(-5.02-z)/(-5.02-front)),b=Math.max(0,(z+5.02)/(back+5.02))
 const h=7.46+2.04*a+.043*b
 const radius=(edge**2+2.86**2)/5.72
 return h+Math.sqrt(radius*radius-x*x)-radius
}
// 横断方向は一つの連続した鋼管として張り、各区間の継ぎ目の重複した小口を省く。
function curvedRibs(S,sections,n){
 const points=[],tri=[]
 function arc(z,h,r,count){
   const first=points.length/3
   for(let i=0;i<=n;i++){
     const x=edge*(2*i/n-1),y=roofHeight(x,z)-h
     const theta=Math.atan2(roofHeight(x+.01,z)-roofHeight(x-.01,z),.02)
     for(let j=0;j<count;j++){
       const a=j*2*pi/count,d=r*Math.cos(a)
       points.push(x-d*Math.sin(theta),y+d*Math.cos(theta),z+r*Math.sin(a))
       if(!i)continue
       const p=first+i*count+j,q=p-j+(j+1)%count
       tri.push(p-count,q-count,p,q-count,q,p)
     }
   }
 }
 for(let j=1;j<sections.length-1;j++){
   const z=sections[j],main=j%2===1
   arc(z,main?.39:.26,main?.148:.0695,main?10:8)
   arc(z,.041,.021,5)
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(tri)
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.computeVertexNormals()
 const tube=finish(S.light,'frame')
 tube.uniforms.tint.value.set(.831,.831,.802)
 const m=new T.Mesh(geometry,tube)
 m.name='横断アーチの鋼管';S.group.add(m)
}

function canopy(S){
 const {pipe,box,slim,rod,cloth,sheet}=S
 const ys=(x,z,dy)=>[x,roofHeight(x,z)+dy,z]
 const line=(x,z,h)=>V(...ys(x,z,h))
 const sections=[front]
 columns.forEach((z,i)=>{
   sections.push(z)
   if(i<9)sections.push((z+columns[i+1])/2)
 })
 sections.push(back)
 const n=44
 curvedRibs(S,sections,n)
 for(let i=0;i<=n;i++){
   const x=edge*(2*i/n-1),x1=edge*(2*(i+1)/n-1)
   for(let j=0;j<sections.length;j++){
     const z=sections[j],z1=sections[j+1]
     if(i<n){
       if(z1!=null){
         const at=(x,t)=>ys(x,z+(z1-z)*t,-.058*4*t*(1-t))
         for(let k=0;k<4;k++)cloth(at(x,k/4),at(x,(k+1)/4),at(x1,(k+1)/4),at(x1,k/4),0xfaf9f5)
       }
       const end=!j||j===sections.length-1
       if(end){
         sheet(ys(x,z,0),ys(x1,z,0),ys(x1,z,-.34),ys(x,z,-.34),white)
         if(i%2===0)slim(x,roofHeight(x,z)-.16,z+(j?.002:-.002),.009,.318,.006,sill)
       }else{
         const main=j%2===1,h=main?.39:.26
         slim.bar(line(x,z,-.048),line(x,z,-h),.046,steel,.062)
       }
     }
     if(z1!=null&&i%4===2)for(let k=0;k<4;k++){
       const at=t=>line(x,z+(z1-z)*t,-.012-.058*4*t*(1-t))
       slim.bar(at(k/4),at((k+1)/4),.024,steel,.024)
     }
   }
 }
 for(let i=1;i<sections.length;i++){
   const z=sections[i-1],z1=sections[i]
   for(const x of [-edge,edge]){
     sheet(ys(x,z,0),ys(x,z,-.245),ys(x,z1,-.245),ys(x,z1,0),white)
     box.bar(line(x,z,-.16),line(x,z1,-.16),.121,steel,.175)
     pipe.bar(line(x*.984,z,-.39),line(x*.984,z1,-.39),.18,steel)
   }
   for(const x of [-9.73,0,9.73])pipe.bar(line(x,z,-.397),line(x,z1,-.397),.202,steel)
 }
 for(const z of columns)for(const s of [-1,1]){
   const x=s*9.73,h=roofHeight(x,z)-.39
   const baseY=z< -30.9?5.08:.492
   pipe(x,(baseY+h)/2,z,.463,h-baseY,.463,white)
   pipe(x,h-.561,z,.499,.075,.499,steel)
   for(const y of [h-.15,h-.08])pipe(x,y,z,.48,.036,.48,steel)
   const a=line(x,z,-.39),b=line(s*12.54,z,-.39)
   const near=a.clone().lerp(b,.11)
   rod.bar(near,near.clone().lerp(b,.012),.311,sill)
   // 沿面で確認できる軒樋から柱への折れと竪樋
   const out=line(s*12.66,z,-.58)
   rod.bar(line(s*12.66,z,-.18),out,.104,sill)
   rod.bar(out,V(10.01*s,out.y-.12,z),.104,sill)
   rod(10.01*s,(out.y-.12+baseY)/2,z,.105,out.y-.12-baseY,.105,sill)
 }
}

function sideScreens(S){
 const {box,glass,slim}=S
 // 側面の直視写真の黒い縦枠。手前の短い2区画を独立に測った。
 const marks=[398,431,463,515,567,618,670,722,774,825,877,928,980,1031,1082,1134,1185,1236,1287,1338,1390,1441,1492,1543,1595,1646,1697,1749,1800,1852,1904,1953,2006,2056,2106,2157,2208,2253]
 const zAt=p=>-30.9+(p-398)*59.1/1855
 const top=z=>1.894+1.303*Math.max(0,(-4.76-z)/26.14)**1.48
 for(const s of [-1,1]){
   const x=s*10.196
   box(s*10.112,.257,-1.35,.286,.514,59.1,white)
   box(x,.528,-1.35,.082,.051,59.1,lead)
   for(const [i,p]of marks.entries()){
     const z=zAt(p),h=top(z)
     box(x+s*.048,(h+.36)/2-.057,z,.105,h-.474,.083,lead)
     if(i===marks.length-1)continue
     const a=zAt(marks[i+1]),t=top(a)
     glass([x,.532,z],[x,h,z],[x,t,a],[x,.532,a],0x99c6be)
     slim.bar(V(x,h,z),V(x,t,a),.017,0x80a6a0,.028)
   }
   // 踊り場から見える側壁上端
   box(s*9.785,.246,-1.35,.368,.492,59.1,white)
   for(const z of columns.slice(1)){
     box(s*10.322,.216,z,.081,.432,.09,sill)
     slim(s*10.268,.387,z,.12,.11,.081,sill)
   }
 }
}

function nameplate(parent,light,plane){
 const shapes=glyphs.map(([edge,...holes])=>{
   function contour(row){
     const p=[]
     for(let i=0;i<row.length;i+=2)p.push(new T.Vector2((row[i]-579)*.00746,(72-row[i+1])*.00746))
     return p
   }
   const shape=new T.Shape(contour(edge))
   for(const ring of holes)shape.holes.push(new T.Path(contour(ring)))
   return shape
 })
 const m=new T.Mesh(new T.ExtrudeGeometry(shapes,{depth:.079,bevelEnabled:false}),light.material(10,null,[.069,.069,.083]))
 m.name='夢洲駅 YUMESHIMA STATION・切文字'
 // 壁面と同じ1.3対5.08の傾斜。押し出しの始端を壁面に接する位置に置く。
 m.rotation.set(-Math.atan2(1.3,5.08),pi,0)
 m.position.set(-.08,4.26,plane(4.26)+.0008);parent.add(m)
}

function symbols(S){
 const {box,glow,detail}=S
 const blue=0x142470
 for(const s of [-1,1]){
   for(const [x,y,z] of [[10.415,4.155,-31.92],[s===1?10.48:10.16,4.33,33.13]]){
     box(s*(x+.049),y,z,.097,.904,.914,steel)
     box(s*(x+.103),y,z,.015,.807,.81,blue)
     const p=(dy,dz)=>[s*(x+.114),y+dy,z-s*dz]
     for(const dz of [-.229,.018])glow(p(-.233,dz-.072),p(-.233,dz+.068),p(.223,dz+.152),p(.223,dz+.012),0xffffff)
     glow(p(-.233,.194),p(-.233,.302),p(-.056,.302),p(-.056,.172),0xffffff)
   }
   for(const [x,z,arrow]of [[10.415,-31.81,true],[s===1?10.48:10.16,33.86,false]]){
     const y=2.37,w=arrow?.982:.61
     box(s*(x+.025),y,z,.046,.62,w,sill)
     box(s*(x+.052),y,z,.012,.576,w-.035,white)
     const face=s*(x+.066),q=z-(arrow?.17:0)
     const draw=(a,b,c,d,r=.023)=>detail.bar(V(face,y+a,q+b),V(face,y+c,q+d),r,lead)
     if(arrow){
       draw(0,.236,0,.585)
       for(const i of [-1,1])draw(0,.585,i*.129,.463)
     }
     for(const i of [-1,1]){
       draw(-.208,.172*i,.05,.172*i);draw(i>0?.05:-.208,-.172,i>0?.05:-.208,.172)
       draw(.15-.083*i,.084*i,.15+.081*i,.084*i,.016)
       for(const k of [-1,1])draw(.15+.081*i,.084*i,.15+.026*i,.084*i+k*.049,.016)
     }
     for(const k of [-1,0,1]){
       draw(-.064,k*.092,-.141,k*.092,.038)
       detail(face,y-.021,q+k*.092,.018,.041,.036,lead)
     }
   }
 }
}

function lettering(S,name,x,y,z,w,h,paint){
 // 印刷面の文字のみ作図する。
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=Math.round(canvas.width*h/w)
 const c=record(canvas)
 c.scale(2048/w,2048/w)
 function text(label,left,baseline,width,height,color){
   c.font='bold 140px "Hiragino Sans",Arial,sans-serif'
   const m=c.measureText(label)
   c.save();c.translate(left,baseline)
   c.scale(width/m.width,height/(m.actualBoundingBoxAscent||103))
   c.fillStyle=color;c.fillText(label,0,0);c.restore()
 }
 paint(c,text)
 const tex=new T.CanvasTexture(canvas);tex.anisotropy=8
 const mat=follow(S.light.material(10,tex,[1,1,1]),tex)
 mat.side=T.FrontSide
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))','result+=base*(.189+.78*power); if(any(isnan(result))')
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z)
 m.name=name;S.near.add(m);return m
}

function entrance(S){
 const {sheet,box,slim,rod,glow}=S
 const top=5.08,beam=3.66,back=-30.9
 const plane=y=>-32.7-y*1.3/top
 sheet([-10.415,top,-34],[10.415,top,-34],[8.73,beam,plane(beam)],[-8.73,beam,plane(beam)],white)
 sheet([-8.73,beam,plane(beam)],[8.73,beam,plane(beam)],[8.73,beam,back],[-8.73,beam,back],steel)
 sheet([-10.415,top,-34],[10.415,top,-34],[10.415,top,back],[-10.415,top,back],white)
 sheet([-10.415,top,back],[10.415,top,back],[10.415,beam,back],[-10.415,beam,back],white)
 for(const s of [-1,1]){
   const x=10.415*s,i=8.73*s
   sheet([x,top,-34],[i,beam,plane(beam)],[i,0,plane(0)],[x,0,plane(0)],white)
   sheet([x,top,-34],[x,0,plane(0)],[x,0,back],[x,top,back],white)
   sheet([i,beam,plane(beam)],[i,0,plane(0)],[i,0,back],[i,beam,back],white)
   sheet([x,beam,back],[x,0,back],[i,0,back],[i,beam,back],white)
   for(const y of [1.016,2.032,3.048,4.064]){
     const f=plane(y)
     slim(x,y,(f+back)/2,.007,.009,back-f,0xb9b8b3)
   }
   for(const y of [2.14,beam]){
     slim(s*9.58,y,plane(y)-.001,1.664,.008,.005,0xc7c6c0)
   }
   // 正面両端の小型投光器が内向きに切文字の脇を照らす
   rod.bar(V(s*9.16,4.33,-33.79),V(s*9.16,4.33,-34.093),.099,sill)
   rod.bar(V(s*9.21,4.33,-34.093),V(s*9.005,4.33,-34.093),.108,lead)
   const point=(dy,dz)=>[s*9.000,4.33+dy,-34.093+dz]
   glow(point(.031,.031),point(.031,-.031),point(-.031,-.031),point(-.031,.031),0xfff0d6)
 }
 for(const x of frontPiers){
   const y=floor(-32.58)
   box(x,(beam+y)/2,-32.58,.489,beam-y,.597,white)
   box(x,y+.065,-32.58,.502,.13,.613,sill)
 }
 for(const x of [-8.74,-5.34,-1.71,1.779,5.342,8.74]){
   slim.bar(V(x,top,-34.002),V(x,beam,plane(beam)-.002),.01,0xbdbcb6,.006)
 }
 for(const x of [7.04,6.64,6.22,3.51,3.08,2.67,-.09,-.93,-3.73,-4.18,-4.6]){
   rod(x,beam-.009,-31.787,.18,.018,.18,sill)
   const a=(dx,dz)=>[x+dx,beam-.019,-31.787+dz]
   for(let j=0;j<8;j++){
     const c=k=>a(Math.cos(k*pi/4)*.064,Math.sin(k*pi/4)*.064)
     glow(a(0,0),c(j),c(j+1),a(0,0),0xfff9e9)
   }
 }
 for(const x of [8.46,-8.46]){
   rod(x,beam-.028,-33.49,.146,.056,.146,steel)
   rod(x,beam-.069,-33.49,.087,.034,.087,lead)
 }
 for(const x of [6.72,1.28,-5.68])rod(x,beam-.042,-32.88,.077,.084,.077,sill)
 slim(0,beam-.005,-32.461,17.455,.009,.013,sill)
 nameplate(S.group,S.light,plane)
 lettering(S,'広場側への歓迎表示',0,4.179,-30.893,14.4,1.01,(c,t)=>{
    t('Welcome  to',.06,.922,6.39,.889,'#2574ad');t('EXPO2025',7,.922,7.31,.889,'#d51b28')
 })
}

function landing(S){
 const {sheet,slim,rod,deck,occlude}=S
 const gray=0x59575a
 for(const [a,b,w]of [[toe,-37.53,8.61],[-37.53,-33,8.61],[-33,-26.43,8.73]]){
   const p=(s,z)=>[s*w,floor(z),z]
   deck(p(-1,a),p(-1,b),p(1,b),p(1,a),gray)
   for(const s of [-1,1])sheet(p(s,a),p(s,b),[w*s,0,b],[w*s,0,a],sill)
 }
 const h=floor(-27)
 for(const s of [-1,1]){
   for(let i=0;i<6;i++){
     const z=-37.41+i*.945,y=floor(z)
     rod(s*8.51,y+.412,z,.068,.829,.068,rail)
     for(const q of [.62,.858])rod.bar(V(8.51*s,y+q,z),V(8.51*s,floor(z+.945)+q,z+.945),.042,rail)
   }
   rod(s*8.51,h+.416,-31.74,.066,.84,.066,rail)
   for(const q of [.62,.858])rod.bar(V(8.51*s,h+q,-31.74),V(8.51*s,h+q,-27.07),.042,rail)
   for(const z of [-30,-28.28,-27.07])rod(s*8.51,h+.424,z,.066,.848,.066,rail)
 }
 const k=Math.hypot(1,drainSlope),pitch=-Math.atan(drainSlope)
 function grate(x,z,w,d,h,c,base=0){
   z+=drainSlope*h/(2*k*k)
   slim(x,floor(z)+base+h/2,z,w,h/k,d*k,c,0,pitch)
 }
 for(let i=0;i<56;i++)grate(-8.25+i*.3,-37.65,.291,.20,.0016,lead)
 for(let j=0;j<10;j++)grate(0,-37.74+j*.02,16.79,.009,.0014,sill,.0016)
 for(const x of frontPiers)occlude(x,-32.58,.49,.61,.45,0,h+.004,.52)
}

// 地上から見通せる吹き抜けだけを切り抜く。地下の改札やホームは対象外。
export function stationOpening(shape){
 const footprint=[[-8.71,-26.46],[8.71,-26.46],[8.71,28.23],[-8.71,28.23]]
 shape.holes.push(new T.Path(footprint.map(([x,z])=>new T.Vector2(cx-u*x+v*z,-cz+v*x+u*z))))
}
// 島の直下まで延びる海面だけを避け、地下の空間を水没させない。
export const stationCut=`
  if(P.x>534.&&P.x<590.&&P.z< -269.&&P.z> -328.){
    vec2 ds=P.xz-vec2(562.40716,-298.88409);
    if(abs(dot(ds,vec2(.773014,.634389)))<8.84&&abs(dot(ds,vec2(.634389,-.773014))-.885)<27.48)discard;
  }
`
// 夢洲駅の主出入口。6月の上り映像（約4分08秒から4分50秒）の運行例。
// +u は地下から地上側、駅の局所座標では -z。隣の大階段の踊り場には追従しない。
function stationBank(S,high,low,start,stop,end){
 const {sheet,glass,rod,slim,near,light}=S
 // 地下と地上の取付板を除いた移動区間。寸法は映像と隣の60段からの近似。
 const upper=upperComb,lower=lowerComb,route=mainBelt
 // 40.8〜44.9秒に櫛歯を通過した6段の間隔の中央値は0.8秒。所要は約42秒。
 const run=route.top-route.low,pitch=run/52,velocity=pitch/.8
 const n=Math.ceil(run/pitch)+2, lanes=[1,1,1,-1]
 const left=-8.73,lane=(8.73-2.24)/4
 const centers=lanes.map((d,i)=>left+(i+.5)*lane)
 const rail=[route.low,...route.lengths,route.top].map(d=>{
   const [u,h]=route.point(d)
   return [lower-u,low+h]
 })
 function height(z){
   if(z<=upper)return high
   for(let k=1;k<rail.length;k++){
     const [a,h]=rail[k-1],[b,j]=rail[k]
     if(z>=b)return h+(j-h)*(a-z)/(a-b)
   }
   return low
 }
 // 踏段の間に空が抜けないよう、傾斜に沿った底板とスカートを固定する。
 const plate=(x,w,z,h,q,j,c)=>sheet([x-w/2,h,z],[x+w/2,h,z],[x+w/2,j,q],[x-w/2,j,q],c)
 for(let k=1;k<rail.length;k++){
   const [a,h]=rail[k-1],[b,j]=rail[k]
   plate(left+2*lane,4*lane,a,h-.229,b,j-.229,0x24262a)
   for(const x of centers)for(const s of [-1,1]){
     const edge=x+s*.508
     sheet([edge,h-.23,a],[edge,h+.081,a],[edge,j+.081,b],[edge,j-.23,b],0x434746)
     plate(x+s*(lane*.25+.254),lane*.5-.508,a,h+.082,b,j+.082,0x646c6c)
   }
 }
 for(const x of centers){
   plate(x,lane,upper,high+.014,-27.56,high+.014,0x82837e)
   plate(x,lane,end+1.02,low+.014,lower,low+.014,0x82837e)
   for(const [z,h,sgn]of [[upper,high,-1],[lower,low,1]]){
     slim(x,h+.016,z+.041*sgn,1.016,.015,.082,0xd9ae45)
   }
   for(const s of [-1,1]){
     const r=x+.636*s
     // 4台の各両側。隣の台とのすき間には独立した手すりが並ぶ。
     // ガラスの上縁に沿う黒いベルト。断面を共有し、分割ごとの小口は作らない。
     const path=[[end+.67,low],...rail,[-27.175,high]],strip=[]
     for(let k=0;k<=12;k++){
       const a=k*pi/12
       strip.push([end+.67+.438*Math.sin(a),low+.438-.438*Math.cos(a),Math.sin(a),-Math.cos(a)])
     }
     for(let k=1;k+1<path.length;k++){
       const [z,h]=path[k],[p,y]=path[k-1],[q,j]=path[k+1]
       const d=Math.hypot(j-y,p-q)
       strip.push([z,h+.876,(j-y)/d,(p-q)/d])
     }
     for(let k=0;k<=12;k++){
       const a=k*pi/12
       strip.push([-27.175-.438*Math.sin(a),high+.438+.438*Math.cos(a),-Math.sin(a),Math.cos(a)])
     }
     for(let k=1;k<strip.length;k++){
       const [zp,yp,b,c]=strip[k-1],[zq,yq,d,e]=strip[k]
       const p=(i,j)=>[r+i*.042,yp+c*j*.029,zp+b*j*.029]
       const q=(i,j)=>[r+i*.042,yq+e*j*.029,zq+d*j*.029]
       for(const side of [-1,1]){
         sheet(p(-1,side),p(1,side),q(1,side),q(-1,side),0x1b1e23)
         sheet(p(side,-1),p(side,1),q(side,1),q(side,-1),0x222428)
       }
       if(k<=12||k>=strip.length-12){
         const center=k<=12?[r,low+.438,end+.67]:[r,high+.438,-27.175]
         glass(center,[r,yp,zp],[r,yq,zq],center,0x99b5af)
       }
     }
     for(let k=1;k<path.length;k++){
       const [z,h]=path[k-1],[q,j]=path[k]
       glass([r,h+.876,z],[r,j+.876,q],[r,j,q],[r,h,z],0x99b5af)
       for(const v of [-.065,.065]){
         sheet([r+v,h+.117,z],[r+v,j+.117,q],[r+v,j-.011,q],[r+v,h-.011,z],0x70736f)
       }
       plate(r,.13,z,h+.12,q,j+.12,0xafb4af)
     }
     for(const [z,h]of [[upper,high],[lower,low]]){
       const edge=x+s*.519
       S.glow([edge,h+.039,z-.1],[edge,h+.084,z-.1],[edge,h+.084,z+.1],[edge,h+.039,z+.1],0xf6eacc)
     }
   }
 }
 // 壁側と大階段側の間にある各列の境界。上端の案内と下端の進行表示。
 for(let j=0;j<=4;j++){
   const x=left+lane*j
   if(j>0&&j<4){
     slim(x,high+.37,-27.28,.216,.705,.121,0xb7b9b7)
     slim(x,high+.55,-27.352,.184,.118,.01,0xe6e5e1)
     slim(x,high+.565,-27.36,.153,.028,.005,0x9f3736)
   }
   const t=x+(j===0?.17:j===4?-.17:0)
   rod(t,low+.48,end+1.02,.224,.96,.224,0xa7a69c)
   rod(t,high+.453,-27.645,.154,.91,.154,0xb99f74)
   slim(t,low+.762,end+1.13,.135,.225,.018,0x172421)
   const col=j<3?0x32d580:0xe24636
   const point=(a,b)=>[t+a,low+.762+b,end+1.14]
   sheet(point(-.046,-.016),point(.046,-.016),point(.046,.016),point(-.046,.016),col)
   if(j<3){
     sheet(point(-.013,-.076),point(.013,-.076),point(.013,.038),point(-.013,.038),col)
     sheet(point(-.049,.028),point(.049,.028),point(0,.082),point(-.049,.028),col)
   }
 }
 // 降り口の2列の点状面、下階の各4枚幅。正確な敷設端と長手方向の位置は近似。
 function warning(x,z,y,n,m,sign){
   for(let a=0;a<n;a++)for(let b=0;b<m;b++){
     const p=x+.3*(a-n*.5)+.002,q=p+.296,r=z+sign*(.3*b+.002),s=r+sign*.296
     S.deck([p,y,r],[q,y,r],[q,y,s],[p,y,s],0xe2ac28)
   }
 }
 warning(left+2*lane,-27.79,high+.009,21,1,-1)
 warning(left+2*lane,-28.39,high+.009,21,2,-1)
 for(const x of centers){
   warning(x,end+1.23,low+.009,4,2,1)
   for(const [z,h,dir,l] of [[upper,high,-1,-27.56],[lower,low,1,end+1.02]]){
     for(const s of [-1,1])slim(x+s*.519,h+.024,(l+z)/2,.018,.02,Math.abs(l-z),0x292a2b)
     slim(x,h+.024,z+dir*.46,1.004,.016,.012,0x292a2b)
   }
 }
 // 1段を全列で共有。正面の蹴上げだけが直前の踏面まで伸び、両端では水平にそろう。
 const unit=new T.Group(),step=faces(unit,'主出入口の踏段',null)
 const yellow=0xf4a438
 const top=(a,b,p,q,c)=>step([a,0,-p],[b,0,-p],[b,0,-q],[a,0,-q],c)
 top(-.505,.505,0,.078,yellow)
 top(-.505,.505,.945,1,yellow)
 top(-.505,-.478,.078,.945,yellow)
 top(.478,.505,.078,.945,yellow)
 top(-.478,.478,.078,.945,0x46474b)
 step([-.505,-1,0],[.505,-1,0],[.505,-.08,0],[-.505,-.08,0],0x292a2c)
 step([-.505,-.08,0],[.505,-.08,0],[.505,0,0],[-.505,0,0],yellow)
 step.finish()
 const belt=new T.InstancedMesh(unit.children[0].geometry,finish(light,'frame'),n*4)
 belt.name='夢洲駅・主出入口の踏段'
 belt.instanceMatrix.setUsage(T.DynamicDrawUsage)
 belt.boundingSphere=new T.Sphere(V(left+lane*2,(high+low)*.5,(end+stop)*.5),14)
 near.add(belt)
 const tr=new T.Matrix4()
 function update(t,active,moving){
   belt.visible=active
   if(!active||!moving&&belt.count!==n*4)return
   let count=0
   for(let j=0;j<lanes.length;j++){
     const dist=t*velocity*lanes[j]/pitch
     const first=route.low+(dist-Math.floor(dist)-1)*pitch
     let [u,h]=route.point(first),prev=h
     for(let k=1;k<=n;k++){
       const [next,y]=route.point(first+k*pitch)
       const a=Math.max(0,u),b=Math.min(lower-upper,next)
       if(b-a>.00001){
         tr.makeScale(1,Math.max(.001,h-prev),b-a)
         tr.setPosition(centers[j],low+h+.005,lower-a)
         belt.setMatrixAt(count++,tr)
       }
       u=next;prev=h;h=y
     }
   }
   belt.count=count
   belt.instanceMatrix.needsUpdate=true
 }
 S.advance=update
 return height
}

// 正面の松文字。会期中の正面写真と9月映像2:34を基に、枝の位置と輪郭だけを簡略化。
// 第三者写真、周囲の広告・ロゴ・マスコットは画像として使わない。
function pineWall(S,low){
 const w=17.35,h=5.35
 lettering(S,'吹き抜け正面・松の夢洲',0,low+6.38,28.17,w,h,(c,text)=>{
   c.fillStyle='#bdbeb9';c.fillRect(0,0,w,h)
   c.save();c.scale(w/960,h/300)
   c.lineJoin=c.lineCap='round'
   function line(path,color,size){
     c.beginPath();c.moveTo(path[0],path[1])
     for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1])
     c.strokeStyle=color;c.lineWidth=size;c.stroke()
   }
   const branches=[
    [225,65,317,64,356,54,413,55,446,47],[293,39,314,85],[401,25,385,86],
    [231,111,269,86,389,91,424,100,412,125,303,128,270,113,269,99],
    [314,93,310,115,297,124],[363,93,355,118,348,128],
    [177,182,206,150,295,148,359,144,422,157,404,177,373,182],
    [327,144,277,165,235,175],[275,171,342,170,375,182,326,208,301,232,235,246,174,251],
    [234,185,278,211,318,223],[549,102,524,103,507,113,501,136,514,144],
    [524,155,505,173,499,196],[543,159,508,219,486,256],
    [577,240,613,198,615,157,629,100,622,85,600,92],
    [544,185,565,168,571,148],[660,194,665,167,655,142,633,135],
    [662,119,688,96,697,139,691,173,678,206,677,239],
    [726,190,729,166,712,138],[740,108,755,89,772,84,780,123,768,153,785,199,795,241]]
   for(const p of branches){line(p,'#363831',13);line(p,'#705b4c',7)}
   const foliage=[[232,54,32],[266,45,29],[303,30,34],[364,43,30],[414,32,28],[445,51,26],[266,91,27],[347,83,35],[411,93,33],[182,154,36],[244,146,29],[345,142,32],[421,146,32],[226,182,30],[357,172,31],[204,225,32],[172,241,30],[505,94,21],[519,151,20],[587,78,31],[637,75,23],[574,143,24],[648,142,24],[691,91,27],[746,103,28],[780,75,29],[760,156,27]]
   for(const [x,y,r] of foliage)for(let i=0;i<6;i++){
     c.beginPath();c.ellipse(x+(i%3-1)*r*.64,y-(i<3?0:7)+Math.sin(x+i)*4,r*.66,r*.34,0,0,2*pi)
     c.fillStyle=['#214738','#305641','#416955'][Math.floor(i/2)];c.fill()
   }
   c.restore()
   Array.from('YUMESHIMA').forEach((a,i)=>text(a,.83+i*1.82,5.23,a==='I'?.13:.74,.71,'#e6e7e2'))
 }).rotation.y=pi
}
function stairwell(S){
 const {box,sheet,rod,deck}=S
 const start=lip,high=floor(start),rise=.16,depth=pitch
 const grade=14*depth,rest=1.47,low=high-60*rise
 // 段鼻の輝度ピーク58本と上端の2本。勾配と踊り場の奥行は投影からの近似。
 const end=foot,stop=-26.18
 for(const s of [-1,1]){
   const x=8.73*s
   const side=(a,b,bottom)=>sheet([x,high,a],[x,high,b],[x,bottom,b],[x,bottom,a],0xe6e4dd)
   if(s<0)side(start,28.21,low)
   else{
     const a=foot+court.foot-court.to,b=foot+court.foot-court.from
     side(start,a,low);side(a,b,low+court.head);side(b,28.21,low)
     // 駅を準備する前にも穴の奥に空や地面の裏を見せない。壁は室内カメラより外。
     // 開口の両端から壁を直角に延ばすと、改札から振り返った際の斜めの視線を遮る。
     // 背面は合成中の視点の範囲（駅内 x=20〜80）の外に置く。
     const far=x+17.46,p=foot+court.foot-81,q=foot+court.foot-19
     sheet([x,low,p],[x,low,q],[far,low,q],[far,low,p],0x595559)
     sheet([x,low+court.head,q],[x,low+court.head,p],[far,low+court.head,p],[far,low+court.head,q],0x4d4948)
     for(const t of [p,q])sheet([x,low,t],[far,low,t],[far,low+court.head,t],[x,low+court.head,t],0x4d4948)
     sheet([far,low,p],[far,low,q],[far,low+court.head,q],[far,low+court.head,p],0x303136)
   }
   box(x+s*.44,.211,.88,.88,.422,54.65,steel)
 }
 sheet([-8.73,high,28.21],[8.73,high,28.21],[8.73,low,28.21],[-8.73,low,28.21],white)
 // 吹き抜け側に見える薄い立上り。階段とエスカレーターの勾配差は各段でふさぐ。
 const escalator=stationBank(S,high,low,start,stop,end)

 sheet([-8.73,low,end],[8.73,low,end],[8.73,low,28.21],[-8.73,low,28.21],0x8c8782)
 // 点字ブロックの分岐を、開口内の誘導と合わせる。9月の映像 2:42 と改札外の写真。
 const across=foot+court.foot-(court.from+court.to)/2
 box(.0,low+.004,across,17.46,.008,.30,0xe6ae2e)
 box(-7.28,low+.004,(end+across)/2,.30,.008,across-end-.30,0xe6ae2e)
 pineWall(S,low)
 for(let i=0;i<4;i++){
   const z=start+i*(grade+rest),y=high-i*rise*15
   for(let j=0;j<15;j++){
     const a=z+j*depth,b=j===14?a+rest:a+depth,h=y-j*rise
     sheet([-2.24,h,a],[8.73,h,a],[8.73,h-rise,a],[-2.24,h-rise,a],0x414044)
     if(i!==3||j!==14){
       const x=-2.24
       sheet([x,escalator(a),a],[x,escalator(b),b],[x,h-rise,b],[x,h-rise,a],sill)
     }
     if(i!==3||j!==14)sheet([-2.24,h-rise,a],[8.73,h-rise,a],[8.73,h-rise,b],[-2.24,h-rise,b],0x615f5f)
     // ZElHy1NFGzo 177・185秒。細い黄線の先に金属の縁。段から突き出さず遠景にも残す。
     const lip=(p,q,c)=>sheet([-2.24,h+.0016,p],[-2.24,h+.0016,q],[8.73,h+.0016,q],[8.73,h+.0016,p],c)
     lip(a-.045,a-.008,0xf1b329)
     lip(a-.008,a,0xa29f95)
     // 188・195秒。手すりの間で二列に分かれ、中央に灰色一枚分。端の割付は近似。
     if(i<3&&j===14){
       const level=h-rise+.003
       for(const [x,n] of [[-1.8,9],[1.68,9],[5.22,10]])for(let k=0;k<n;k++){
         const l=x+k*.3+.002,r=l+.296
         for(const offset of [.285,.885]){
           const p=a+offset+.002,q=p+.296
           deck([l,level,p],[l,level,q],[r,level,q],[r,level,p],0xe2ac28)
         }
       }
     }
   }
   for(const [x,dx]of [[-2.18,0],[1.25,.103],[1.25,-.103],[4.81,.103],[4.81,-.103],[8.62,0]]){
     for(const q of [.617,.89]){
       const a=V(x+dx,y+q,z),b=V(x+dx,y+q-15*rise,z+grade)
       rod.bar(a,b,.053,rail)
       if(i!==3)rod.bar(b,V(x+dx,b.y,b.z+rest),.053,rail)
       if(!i)rod.bar(a,V(x+dx,a.y,z-.31),.053,rail)
     }
     for(const j of [0,5,10,14]){
       const a=y-15*rise*j/14,b=y-j*rise-(j===14?rise:0)
       rod(x+dx,(b+a+.89)/2,z+depth*j,.068,.89+a-b,.068,rail)
     }
   }
 }
}

function rear(S){
 const {box,slim,glow,rod}=S
 const x=-5.075
 // ガラスの終端の向こうはEVの棟。背面の開口位置と出幅は都市モデルの小庇の端点を基準にする。
 box(.16,1.63,30.47,20.64,3.26,4.54,white)
 // 0-7 の内周と床高3.26。EV側の一段高い部分は空撮で読める段差に合わせる。
 box(.16,4.16,28.50,20.64,1.8,.60,white)
 box(.16,4.16,33.907,20.64,1.8,.594,white)
 box(-9.865,4.16,31.205,.59,1.8,4.81,white)
 box(10.18,4.16,31.205,.60,1.8,4.81,white)
 box(-3.795,3.855,31.205,11.55,1.19,4.81,0xaaa9a5)
 box(5.93,3.273,31.205,7.90,.026,4.81,0x949697)
 for(const d of [29.12,29.59]){
   rod(2.091,4.082,d,.039,1.592,.039,sill)
   let last=V(2.091,4.878,d)
   for(let i=1;i<=6;i++){
     const a=i*pi/6,q=V(1.91+.181*Math.cos(a),4.878+.181*Math.sin(a),d)
     rod.bar(last,q,.039,sill);last=q
   }
   rod(1.729,4.664,d,.039,.428,.039,sill)
 }
 for(const [a,b] of [[-10.16,-7.55],[-2.60,10.48]]){
   box((a+b)/2,1.63,33.472,b-a,3.26,1.464,white)
   // 幅木は施工写真の角の比（壁高5.06に対し0.67と0.75）。板の目地は幅木の上で止まる。
   box((a+b)/2,.335,34.214,b-a,.67,.026,steel)
   box((a+b)/2,.71,34.216,b-a,.08,.034,sill)
 }
 box(x,2.838,33.472,4.95,.844,1.464,white)
 box(x,1.215,32.762,4.95,2.402,.051,0xd4d1bf)
 box(x,.012,33.551,4.95,.024,1.62,sill)
 for(let j=0;j<12;j++)slim(x,.024,34.37+j*.013,5.18,.018,.006,lead)
 for(const s of [-1,1]){
   const m=x+1.18*s
   box(m,1.082,32.824,1.01,2.146,.051,lead)
   for(const k of [-1,1])box(m+k*.239,1.084,32.856,.472,2.113,.015,sill)
   box(x+s*.371,1.868,32.799,.379,.294,.026,white)
   box(x+s*.371,1.866,32.816,.209,.15,.01,lead)
   box(x+s*2.459,1.426,33.54,.039,.932,.36,lead)
 }
 box(x,1.245,32.804,.18,.867,.036,sill)
 box(x,1.432,32.829,.125,.147,.014,lead)
 for(const y of [1.254,.936])rod.bar(V(x,y,32.831),V(x,y,32.845),.028,lead)
 box(x,1.079,32.836,.041,.089,.021,lead)
 for(const y of [1.254,.936])box(x-.21,y,32.79,.146,.068,.014,sill)
 for(const s of [-1,1]){
   box(x+s*2.434,1.372,33.54,.012,.684,.317,white)
   rod(x+s*2.853,1.2,34.289,.064,2.4,.064,sill)
   slim(x+s*2.853,2.42,34.389,.083,.064,.31,sill)
   rod(x+s*2.13,2.334,33.792,.085,.12,.085,lead)
 }

 for(const z of [32.96,33.22])for(const s of [-1,1])slim(x+s*2.476,1.211,z,.018,2.353,.012,sill)
 for(const a of [-8.6,-7.1,-5.61,-4.11,-2.61,-1.1,.4,1.9,3.4,4.9,6.4,7.9,9.4]){
   const low=a> -7.55&&a< -2.6?2.55:.75
   slim(a,(low+5.06)/2,34.207,.014,5.06-low,.011,0xb9b8b1)
 }
 box(x,2.475,34.917,5.89,.15,1.43,sill)
 for(const d of [-1.86,0,1.86]){
   rod(x+d,2.652,34.345,.091,.203,.091,lead)
   rod.bar(V(x+d,2.72,34.204),V(x+d,2.72,35.025),.072,lead)
   rod(x+d,2.641,35.018,.063,.18,.063,lead)
 }
 box(x,2.275,33.237,3.417,.258,.082,lead)

 box(x,2.403,33.661,4.933,.026,1.096,steel)
 lettering(S,'1号出入口・エレベーター上の案内',x,2.275,33.281,3.36,.207,(c,t)=>{
   c.fillStyle='#efefea';c.fillRect(0,0,3.36,.207);c.fillStyle='#142255';c.fillRect(0,0,.528,.207)
   c.fillStyle='#fff'
   for(const d of [.031,.077]){
     c.beginPath();c.moveTo(d,.163);c.lineTo(d+.024,.044);c.lineTo(d+.052,.044);c.lineTo(d+.029,.163);c.fill()
   }
   c.fillRect(.123,.124,.023,.039)
   t('Osaka Metro',.158,.156,.346,.065,'#fff')
   t('夢洲駅',.911,.153,.336,.112,'#24262a');t('Yumeshima Station',1.278,.159,.49,.056,'#24262a')
   c.fillStyle='#202229';c.beginPath();c.arc(1.89,.101,.062,0,pi*2);c.fill();t('1',1.872,.138,.036,.071,'#fff');t('出入口',1.98,.115,.215,.069,'#1f1f20')
   c.fillStyle='#178343';c.beginPath();c.arc(2.509,.095,.051,0,pi*2);c.fill();t('C',2.476,.128,.065,.068,'#fff');t('中央線',2.59,.104,.23,.064,'#313233')
   c.fillStyle='#303333';c.fillRect(2.572,.119,.558,.009);c.fillRect(3.165,.042,.094,.111)
   c.fillStyle='#fff';c.fillRect(3.18,.074,.067,.044)
   for(const d of [0,.039])c.fillRect(3.183+d,.114,.017,.019)
 })
 for(const s of [-1,1]){
   const q=x+1.652+s*.157
   rod(q,2.627,35.432,.034,.16,.034,lead)
   rod.bar(V(q,2.682,35.499),V(q,2.71,35.368),.119,lead)
   const at=(a,b)=>[q+a,2.706+b,35.361]
   glow(at(-.039,-.04),at(.039,-.04),at(.039,.04),at(-.039,.04),0xfff8df)
   const t=s===1?10.48:10.16
   rod((t+.093)*s,1.88,29.455,.099,3.76,.099,sill)
   box((t+.093)*s,3.832,29.455,.14,.268,.141,sill)
   for(let j=1;j<7;j++)slim((t+.004)*s,2.905,28.195+j*.861,.009,4.31,.013,0xb9b8b1)
   box((t+.006)*s,.335,31.2,.026,.67,6.03,steel)
   box((t+.008)*s,.71,31.2,.034,.08,6.03,sill)
 }
 // 背面の西の角に近い点検口。地上と上空の施工写真で、幅約1m、高さ約2.1m。
 box(8.08,1.14,34.222,.99,2.02,.04,white)
 for(const s of [-1,1])slim(8.08+s*.51,1.14,34.236,.026,2.07,.03,sill)
 for(const y of [.117,2.163])slim(8.08,y,34.236,1.046,.026,.03,sill)
 rod(8.46,1.05,34.258,.028,.15,.028,lead)
}
export function yumeshima(scene,light){
 const group=new T.Group(),near=new T.Group()
 group.name='夢洲駅・南東出入口';near.name='支柱と案内の細部'
 group.position.set(cx,0,cz);group.rotation.y=Math.atan2(v,-u)
 scene.add(group);group.add(near)
 const frame=finish(light,'frame'),metal=light.material(10,null,[1,1,1])
 const S={group,near,light,occlude:contacts(near)}
 const sets=[]
 function part(parent,name,mat,geo){
   const put=batch(parent,mat,geo)
   sets.push([put,name]);return put
 }
 S.box=part(group,'壁と柱脚',frame)
 S.pipe=part(group,'白い鋼管',frame,new T.CylinderGeometry(.5,.5,1,16))
 S.slim=part(near,'目地と支持材',metal)
 S.rod=part(near,'手すりと樋',metal,new T.CylinderGeometry(.5,.5,1,8))
 S.detail=part(near,'エレベーターの図記号',metal)
 S.cloth=faces(group,'PTFE膜',finish(light,'roof'))
 S.sheet=faces(group,'出入口と軒の見付け',frame)
 S.glass=faces(group,'ガラス袖壁',finish(light,'glass'))
 S.deck=faces(group,'踊り場',finish(light,'deck'))
 S.glow=faces(group,'誘導灯と照明の面',incandescent(light,[1.,.975,.924],1.46,.96))
 canopy(S);sideScreens(S);entrance(S);landing(S);stairwell(S);rear(S);symbols(S)
 for(const key of ['glass','sheet','cloth','deck','glow'])S[key].finish()
 for(const [builder,name]of sets)builder.add().name=name
 S.occlude.add()
 function update(p,seconds=0){
   const a=p.x-cx,b=p.z-cz
   near.visible=a*a+b*b<141*141
   S.advance(seconds,near.visible,a*a+b*b<56*56)
 }
 return {group,block,update}
}
