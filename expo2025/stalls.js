import {record,follow} from './ext-l-ink.js'
// 現地で記録された3棟の外接形と軒の高さ。軒と腰の間接照明、店内の棚と機器を分離。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {restCorner,restCornerBlocked} from './rest-corner.js'
import {contacts} from './contacts.js'
import {channel,incandescent} from './fixtures.js'
import {air,vert,varying} from './light.js'
const pi=Math.PI, V=(...p)=>new T.Vector3(...p)
const ivory=0xf1ebe1,white=0xe5e7e6,dark=0x353338,silver=0xbec1be,grey=0x666566
const units=[
 [143.8125,117.267,-112.04,3.677,2.7325,2.238,3.8768,3.587],
 [148.2534,112.168,-112.78,3.467,2.501,2.221,3.667,3.306],
 [151.30,126.904,-50.43,3.408,2.402,2.189,3.667,3.285]
]
export function boothBlock(x,z){
 if(restCornerBlocked(x,z))return true
 if(x<140||x>154||z<109||z>130)return false
 return units.some(([u,v,theta,w,d])=>{
   const angle=theta*pi/180
   const dx=Math.abs((x-u)*Math.cos(angle)-(z-v)*Math.sin(angle))-w*.5+.38
   const dz=Math.abs((z-v)*Math.cos(angle)+(x-u)*Math.sin(angle))-d*.5+.38
   return Math.hypot(Math.max(0,dx),Math.max(0,dz))<.616
 })
}

function chips(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
    uniform float captureFloor;
    uniform sampler2D grain;
    float salt(vec2 q){
      vec3 f=fract(q.xyx*vec3(.1197,.1067,.1111));
      f+=dot(f,f.zxy+16.49);
      return fract(f.y*(f.z+f.x));
    }
    void main(){
      if(P.y<captureFloor)discard;
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec2 q=vec2(dot(P.xz,vec2(.46,.843)),P.y);
      float tex=texture2D(grain,q*2.17).g;
      float tint=salt(floor(q*61.));
      vec2 chip=q*8.;
      float key=salt(floor(chip));
      vec2 p=fract(chip)-.5+vec2(.21-key*.45,.13-tint*.22);
      float flower=step(.67,key)*(1.-smoothstep(.16,.24,length(p)+.041*sin(atan(p.y,p.x)*7.)));
      vec3 hue=key>.765?vec3(.72,.337,.225):vec3(.404,.666,.671);
      vec3 paint=mix(vec3(.791,.796,.783),hue,flower)*(.887+.114*tex+.093*tint);
      float lamp=exp(-max(.0,.976-P.y)*5.);
      vec3 lit=paint*vec3(.872,.723,.512)*(.33+lamp*1.32);
      vec3 daylight=paint*(.514+.62*max(0.,dot(n,sun)));
      gl_FragColor=vec4(haze(mix(daylight,lit,max(night,smoothstep(.18,.973,after))),P),1.);
    }`})
}
// 値札等の印刷面も、紙の寸法・枚数と留め具は表示板ごとに独立。
function sheets(light){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=1024
 const c=record(canvas)
 c.fillStyle='#fff9eb';c.fillRect(0,0,768,1024)
 c.textAlign='center';c.fillStyle='#b3342e';c.font='bold italic 62px Georgia'
 c.fillText('Flavors to Go',384,117)
 c.fillStyle='#793a36';c.font='bold 36px sans-serif';c.fillText('オーストリアの味',384,185)
 for(const [i,a] of ['はちみつがけソフトクリーム','オーストリアビール','白ワイン','赤ワイン'].entries()){
   c.fillStyle='#b84740';c.fillRect(54,246+165*i,658,3)
   c.fillStyle='#383436';c.textAlign='left';c.font='bold 36px sans-serif'
   c.fillText(a,56,319+165*i)
   c.font='30px Georgia'
   c.fillText(['Soft Ice Cream with Honey','Austrian Beer','White Wine','Red Wine'][i],56,373+165*i)
 }
 c.fillStyle='#b3342e';c.fillRect(0,974,768,50)
 const tex=new T.CanvasTexture(canvas)
 tex.anisotropy=8
 return follow(light.material(11,tex,[1,.97,.961]),tex)
}

function roofFans(box,pipe,fin,x,y,z){
 box(x,y+.268,z,.795,.536,.337,0xdddbcf)
 box(x-.113,y+.276,z+.17,.531,.511,.008,0x9a9788)
 pipe(x-.113,y+.276,z+.179,.491,.006,.491,0x484848,0,pi/2)
 pipe(x-.113,y+.276,z+.185,.155,.012,.155,silver,0,pi/2)
 for(let j=-11;j<=11;j++)fin(x-.113+.021*j,y+.276,z+.195,.007,.498,.011,white)
 for(let j=-12;j<=12;j++)fin(x-.113,y+.276+.02*j,z+.204,.508,.007,.007,white)
 for(let s of [-1,1])box(x+s*.271,y-.034,z,.073,.068,.418,grey)
}
function curve(w,d,r){
 const a=w*.5,b=d*.5
 const shape=new T.Shape()
 shape.moveTo(-a+r,-b)
 shape.lineTo(a-r,-b);shape.absarc(a-r,-b+r,r,-pi/2,0,false)
 shape.lineTo(a,b-r);shape.absarc(a-r,b-r,r,0,pi/2,false)
 shape.lineTo(-a+r,b);shape.absarc(-a+r,b-r,r,pi/2,pi,false)
 shape.lineTo(-a,-b+r);shape.absarc(-a+r,-b+r,r,pi,pi*1.5,false)
 shape.closePath()
 return shape
}
function booth(parent,light,materials,letters,i){
 const [x,z,theta,w,d,h,topW,topD]=units[i]
 const a=theta*pi/180
 const local=new T.Group(),near=new T.Group()
 local.name=['テイクアウト窓口','ショップ','案内カウンター'][i]
 parent.add(local)
 local.position.set(x,0,z);local.rotation.y=a
 local.add(near)
 const {body,lit,rim,floral,menu}=materials
 const box=batch(local,body),bar=batch(local,rim)
 const fin=batch(near,body),tube=batch(near,body,new T.CylinderGeometry(.5,.5,1,20))
 const hot=batch(near,lit),cap=batch(near,lit,new T.CylinderGeometry(.5,.5,1,16))
 const pipe=batch(local,body,new T.CylinderGeometry(.5,.5,1,18))
 function solid(y,height,width,depth,radius,offset,mat){
   const geom=new T.ExtrudeGeometry(curve(width,depth,radius),{bevelEnabled:false,depth:height,curveSegments:6})
   geom.rotateX(-pi/2)
   const obj=new T.Mesh(geom,mat);obj.position.set(0,y,offset);local.add(obj)
 }
 const sh=contacts(local)
 sh(0,0,w-.21,d-.21,.612,0,.01,.74);sh.add()
 const front=d*.5,side=w*.5
 solid(0,.099,w-.085,d-.085,.525,0,materials.skirt)
 solid(.099,.862,w,d,.55,0,floral)
 solid(.961,.021,w+.043,d+.043,.571,0,rim)
 solid(.982,.063,w+.112,d+.112,.603,0,materials.shell)
 solid(h,.036,topW-.035,topD-.035,.629,.315,materials.shell)
 solid(h+.036,.041,topW,topD,.64,.315,i===2?materials.shell:rim)
 solid(h+.077,.114,topW+.006,topD+.006,.645,.315,materials.shell)
 solid(h+.191,.164,w-1.07,d-.962,.607,0,materials.plain)
 const world=(u,y,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a)]
 if(i!==2){
   light.rig.line(world(-side+.314,h-.059,front+.28),world(side-.314,h-.059,front+.28),[2.65,1.982,1.182],4.722,.561,.63)
   light.rig.line(world(-side+.268,1.07,front+.12),world(side-.268,1.07,front+.12),[.49,.363,.212],2.78,.431,.8)
 }
 for(const s of [-1,1]){
   for(const t of [-1,1]){
     const u=s*(side-.497),v=t*(front-.188)
     pipe(u,(h+1.045)*.5,v,.064,h-1.045,.064,ivory)
   }
   if(i<2){
    box(s*(side-.09),1.127,0,.033,.162,d-1.21,silver)
    box(s*(side-.086),2.09,0,.047,.26,d-1.15,white)
    box(s*(side-.13),2.113,0,.118,.19,d-1.1,0x78746a)
    for(let j=0;j<7;j++)fin(s*(side-.066),2.009+j*.028,0,.02,.009,d-1.17,0xa49d90)
   }
 }
 if(i===2){
   const type=channel(near,letters,light)
   // 14-3。カウンター幅より広い屋根の端に文字が載る。
   type('AUSTRIA',V(0,h+.207,topD*.5+.234),V(0,0,1),1.489,.255,.034,materials.ink)
   box(0,h+.201,topD*.5+.24,1.501,.017,.041,0x262837)
   box(.178,1.163,.423,.428,.236,.056,0x302f2b)
   box(.178,1.057,.398,.235,.022,.214,silver)
 }else{
   const span=h-1.045
   box(0,1.045+span*.5,-front+.05,w-1,span,.081,ivory)
   box(0,h-.083,front-.11,w-1.022,.166,.16,0xd7caba)
   for(const s of [-1,1]){
     bar(0,h-.042,s*.51,w-.65,.048,.064,0xffe0ae)
     box(s*(side-.69),1.045+.5*span,front-.082,.047,span,.078,ivory)
   }
   for(const [row,y] of [1.077,1.421,1.771].entries()){
     box(0,y,-front+.342,w-.896,.035,.41,0xb6a89a)
     bar(0,y-.022,-front+.529,w-.992,.009,.026,0xffdab2)
     for(let j=0;j<16;j++){
       const u=(j-7.5)*(w-.99)/16
       const t=(row*11+Math.floor(j/3)+i*4)%7
       const pigment=[0x5d341e,0x828d43,0xeeb36d,0xbf3a36,0xbca284,0x772f39,0xd49a63][t]
       if(t<4){
         const size=t<2?.218:.167
         tube(u,y+size/2+.018,-front+.381,.078,size,.078,pigment)
         tube(u,y+size+.048,-front+.381,.034,.06,.034,pigment)
         tube(u,y+size+.085,-front+.381,.041,.017,.041,0xf8d89e)
         cap(u,y+.113,-front+.381,.079,.076,.079,0xe9d9b4)
       }else{
         fin(u,y+.109,-front+.344,.126,.182,.149,pigment)
         hot(u,y+.11,-front+.268,.088,.085,.004,t===5?0xe7d2bc:0xb35134)
       }
     }
   }
   box(.31,1.128,.243,.624,.166,.343,0xb1b0a9)
   box(.311,1.318,.289,.398,.216,.036,0x31323a,0,-.178)
   fin(.311,1.319,.307,.346,.162,.009,0x2e3a4e,0,-.178)
   for(let j=0;j<4;j++){
     const u=-.669+j*.145
     tube(u,1.151,front-.23,.088,.212,.088,0x4c3524)
     tube(u,1.287,front-.23,.037,.061,.037,0x52412a)
     cap(u,1.151,front-.23,.089,.091,.089,j%2?0xd6d097:0xf0e4d8)
   }
   if(i===0){
     for(const s of [-1,1]){
       const b=new T.Mesh(new T.PlaneGeometry(.408,.546),menu)
       b.position.set(s*(side-.69),1.806,front-.031);near.add(b)
       fin(s*(side-.69),2.085,front-.04,.408,.02,.022,grey)
     }
     for(const s of [-1,1]){
       tube(s*.345,h+.384,.32,.241,.059,.241,silver)
       const vent=new T.Mesh(new T.SphereGeometry(.214,24,12),materials.shell)
       vent.scale.y=1.13;vent.position.set(s*.345,h+.599,.32)
       near.add(vent)
       for(let j=0;j<24;j++){
         let a=j*pi/12
         for(let m=0;m<6;m++){
           const edge=k=>V(Math.sin(k*.41+.31)*.216*Math.cos(a+k*.16)+s*.345,h+.599-.243*Math.cos(k*.41+.31),Math.sin(k*.41+.31)*.216*Math.sin(a+k*.16)+.32)
           tube.bar(edge(m),edge(m+1),.009,0xbcbab5)
         }
       }
     }
     roofFans(fin,tube,fin,0,h+.424,-.389)
   }else{
     box(-side+.051,1.637,0,.051,1.179,d-1.345,grey)
     for(let j=0;j<38;j++)fin(-side+.015,1.062+.03*j,0,.021,.026,d-1.354,0x857879)
   }
 }
 for(const b of [box,bar,pipe,fin,tube,hot,cap])b.add()
 return near
}
export function stalls(parent,near,light,letters){
 const materials={body:light.material(10,null,[1,1,1]),plain:light.material(10,null,[.701,.689,.676]),shell:light.material(10,null,[.821,.812,.779]),floral:chips(light),skirt:light.material(10,null,[.167,.135,.115]),lit:light.material(11,null,[1.13,1.04,.922]),rim:incandescent(light,[1.,.777,.522],2.07,1.205),menu:sheets(light),ink:light.material(5,null,[.081,.096,.149])}
 const parts=units.map((_,i)=>booth(parent,light,materials,letters,i))
 const corner=restCorner(parent,light)
 return p=>{
  corner(p)
  for(let i=0;i<parts.length;i++)parts[i].visible=Math.hypot(p.x-units[i][0],p.z-units[i][1],p.y-1.25)<34
 }
}
