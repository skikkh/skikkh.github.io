// P32の正面。原点はPLATEAU内の看板左端の地表投影。開口幅、庇、取付フレームを別々に扱う。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {channel,incandescent} from './fixtures.js'
import {air,vert,varying} from './light.js'
const V=(...a)=>new T.Vector3(...a)
const x0=84.76431,z0=121.28131,nx=.2831188,nz=-.9590849
const Z=V(0,0,1),pi=Math.PI
const paper=0xf4f4ef,steel=0x999c9b,white=0xe9e8dd,ink=0x242936,dark=0x3c424b,smoke=0x6b727a
export const local=(s,y,z)=>[x0+nz*s+nx*z,y,z0-nx*s+nz*z]
export function counterAccess(x,z){
 const sx=x-x0,sz=z-z0
 const u=sx*nz-sz*nx,v=sx*nx+sz*nz
 if(!(u>-.52&&u<8.32&&v> -3.73&&v<1.68))return null
 if(v>-.674)return true
 return v> -2.44&&((u>1.239&&u<3.47)||(u>4.34&&u<6.574))
}

function placard(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
   if(P.y<captureFloor)discard;
   vec2 q=U;
   float offset=min(abs(q.x-.121),min(abs(q.x-.503),abs(q.x-.88)));
   float width=.021+q.y*.175;
   float wash=exp(-offset*offset/(width*width))*exp(-.824*q.y);
   float frame=1.-smoothstep(.0,.029,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
   float on=max(night,smoothstep(.04,.8,after));
   vec3 noon=vec3(.916,.939,1.)*(.841+.14*max(0.,sun.x));
   vec3 glow=vec3(.657,.642,.62)+vec3(.87,.753,.528)*wash;
   vec3 paint=mix(noon,glow,on)*(1.-.25*frame);
   gl_FragColor=vec4(haze(paint,P),1.);
 }`})
}

function signs(parent,light,letters,box,rod){
 const type=channel(parent,letters,light)
 const pigment=c=>new T.ShaderMaterial({
   uniforms:{...light.uniforms,ink:{value:new T.Color(c).convertLinearToSRGB()}},
   vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
   uniform float captureFloor;
   uniform vec3 ink;
   void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     float on=max(night,smoothstep(.06,.791,after));
     float oblique=.943+.057*sat(dot(n,normalize(cameraPosition-P)));
     vec3 light=mix(vec3(.83,.895,.985),vec3(.982,.924,.879),on);
     gl_FragColor=vec4(haze(ink*light*oblique,P),1.);
   }`})
 const blue=pigment(0x0945a2),black=pigment(0x292734),silver=pigment(0x545261),cream=pigment(0xf6f4ee)
 const ann=pigment(0xc71a32),japan=pigment(0xd41b3d)
 const front=.023
 function text(label,x,y,z,w,h,mat,depth=.0053){
   return type(label,V(x,y-h*.5,z),Z,w,h,depth,mat)
 }
 function logo(x,y,z,scale=1){
   const material=pigment(0xe62e4b)
   const radius=.279*scale
   const round=(u,v,r,mat,d)=>{
     const stamp=new T.Mesh(new T.CylinderGeometry(r,r,.003,40).rotateX(pi/2),mat)
     stamp.position.set(x+u*scale,y+v*scale,z+d);parent.add(stamp)
   }
   round(-.374,0,radius,material,.002)
   for(const [s,t,size] of [[-.457,-.077,.093],[-.25,-.12,.064],[-.09,.06,.035]]){
     for(let j=0;j<5;j++){
       const a=j*2*pi/5+.21
       round(s+Math.sin(a)*size*.6,t+Math.cos(a)*size*.6,size*.385*scale,cream,.0054)
     }
     round(s,t,size*.13*scale,japan,.0075)
   }
   text('Japan.',x+.225*scale,y+.146*scale,z+.003,.567*scale,.147*scale,black)
   text('Tax-free',x+.257*scale,y-.011*scale,z+.003,.625*scale,.113*scale,silver)
   text('Counter',x+.247*scale,y-.158*scale,z+.003,.598*scale,.113*scale,silver)
 }
 function memo(x,y,z,k=1){
   const r=.274*k
   const stamp=new T.Mesh(new T.CylinderGeometry(r,r,.005,56).rotateX(pi/2),black)
   stamp.position.set(x,y,z+.0026);parent.add(stamp)
   const bar=(sx,sy,dx,dy,angle=0)=>box(x+sx*k,y+sy*k,z+.007,dx*k,dy*k,.002,0xf6f7fc,0,0,angle)
   for(const s of [-1,1])bar(-.028,.115*s,.203,.016)
   bar(-.127,0,.015,.231);bar(.069,-.066,.016,.1);bar(.069,.093,.014,.036)
   for(let a=0;a<3;a++)bar(-.063,.05-.048*a,.063,.011)
   bar(.073,.047,.199,.03,.786)
   bar(.148,.122,.029,.033,.786)
 }
 // 額縁、2枚の見付け、継目、左右のトラス
 box(3.9028,5.318,-.028,7.804,3.412,.056,0x333943)
 const panel=new T.Mesh(new T.PlaneGeometry(7.42,3.105),placard(light))
 panel.position.set(3.9028,5.31,.021)
 parent.add(panel)
 box(3.903,5.31,.022,.011,3.106,.002,0xa8a9a5)
 for(const s of [-1,1]){
   const x=3.9028+s*3.811
   for(const a of [-1,1])box(x+a*.074,5.318,.021,.027,3.411,.033,dark)
   for(let i=0;i<17;i++){
     const k=5.318+(i-8)*.198
     rod.bar(V(x-.074,k-.098,.019),V(x+.074,k+.098,.019),.014,smoke)
     rod.bar(V(x-.074,k+.098,.019),V(x+.074,k-.098,.019),.014,smoke)
   }
   box(3.903,5.317+s*1.649,.013,7.795,.081,.046,dark)
   for(let j=0;j<21;j++)box(.223+.368*j,5.317+s*1.585,.017,.108,.036,.055,smoke)
 }
 logo(2.043,6.281,front,1.036)
 memo(5.765,6.281,front)
 text('Tax Refund',2.052,5.567,front,2.659,.281,blue)
 text('Center',2.052,5.196,front,1.708,.283,blue)
 for(const [j,name] of ['退税中心','退稅中心'].entries())text(name,1.482+1.151*j,4.734,front,.939,.183,blue)
 text('부가세 환급 센터',2.052,4.39,front,1.481,.188,blue)
 text('パビリオン / イベント',5.768,5.622,front,2.191,.207,black)
 text('当日登録',5.768,5.201,front,2.132,.462,black)
 text('Pavilion and Event',5.768,4.633,front,1.98,.154,black)
 text('On-Site Registration',5.768,4.31,front,2.151,.17,black)
 const makeCurve=(p,left)=>{
   const q=new T.Shape()
   q.moveTo(-1.2,0);q.lineTo(-1.2,2.003)
   q.quadraticCurveTo(0,left?2.78:1.25,1.2,2.003)
   q.lineTo(1.2,0);q.closePath()
   const mesh=new T.Mesh(new T.ExtrudeGeometry(q,{bevelEnabled:false,depth:.003,curveSegments:22}),left?blue:ann)
   mesh.position.set(p,.298,-.875)
   parent.add(mesh)
 }
 const l=-.685,r=8.412
 for(const x of [l,r]){
   box(x,1.735,-.897,2.414,2.89,.041,paper)
   makeCurve(x,x===l)
 }
 logo(l,2.789,-.873,.893);memo(r,2.79,-.873,1.06)
 for(const [i,s] of ['Tax','Refund','Center'].entries())text(s,l,1.942-i*.284,-.868,[.592,1.14,1.114][i],.183,cream)
 for(const [i,s] of ['退税中心','退稅中心','부가세 환급 센터'].entries())text(s,l,1.047-i*.221,-.868,i===2?1.01:.646,.119,cream)
 text('パビリオン / イベント',r,1.553,-.868,1.838,.135,cream)
 text('当日登録',r,1.234,-.868,1.836,.346,cream)
 text('Pavilion and Event',r,.827,-.868,1.571,.14,cream)
 text('On-Site Registration',r,.588,-.868,1.819,.139,cream)
 box(11.428,1.733,-.898,2.695,2.901,.038,paper)
 text('国際赤十字・赤新月運動館',11.428,2.393,-.877,2.46,.192,ann)
 text('International Red Cross and Red Crescent Movement Pavilion',11.428,2.137,-.877,2.443,.074,ann)
}


function entrance(group,light,box,pipe){
 const bright=batch(group,incandescent(light,[1.,.911,.731],2.361))
 const interior=batch(group,light.material(11,null,[1.183,1.093,.866]))
 const fill=batch(group,light.material(11,null,[1.173,1.101,.968]))
 const blue=0x164294
 for(const [left,right] of [[-2.3644,1.024],[6.793,13.035]]){
   const x=(left+right)*.5,w=right-left
   box(x,1.827,-.947,w,3.118,.048,0x93948e)
   for(let j=0;j<4;j++)box(x,.65+j*.771,-.919,w-.012,.762,.008,[0x93918a,0x96948e,0x8d8d86,0x93928b][j])
 }
 // 2.689 m と2.703 mの開口。窓の奥は観測できた仕切り・ベルトパーテーションまで。
 const corridorX=3.91
 interior(corridorX,2.21,-13.35,11.495,4.42,.107,paper)
 box(corridorX,.019,-7.98,11.49,.038,10.724,0xb1b09e)
 interior(corridorX,3.447,-7.98,11.495,.127,10.724,0xc6c4bb)
 for(const dir of [-1,1]){
   interior(corridorX+dir*5.694,1.692,-7.981,.103,3.383,10.703,0xd4d3c6)
   for(let i=0;i<4;i++)bright(corridorX+dir*2.091,3.368,-3.847-i*2.81,3.184,.032,.084,0xffeebe)
 }
 for(const [a,b] of [[1.024,3.713],[4.09,6.793]]){
   const width=b-a,m=(b+a)/2
   fill(m,3.118,-2.576,width,.497,.037,0x423e38)
   box(m,3.357,-2.53,width,.024,.101,white)
   box(m,2.841,-2.53,width,.087,.101,0x9fa5a7)
   light.rig.line(local(a+.232,2.92,-6.4),local(b-.232,2.92,-6.4),[7.813,6.721,4.83],7.27,.87,.51)
   box(m,.022,-2.589,width,.044,.164,steel)
   for(const x of [a+.038,b-.038]){
     box(x,1.706,-2.53,.072,3.317,.103,steel)
     box(x,1.42,-2.471,.031,2.748,.012,white)
   }
   for(let j=0;j<5;j++){
     const k=j*.195
     box(m,3.353,-1.056-k,width-.103,.033,.071,0x696c6b)
   }
   light.rig.line(local(a+.224,3.181,-2.539),local(b-.224,3.181,-2.539),[4.81,4.062,2.829],5.9,.936,.56)
   for(let j=0;j<3;j++){
     const x=m+(j-1)*1.207
     for(let i=0;i<6;i++){
       const d=-3.267-1.54*i
       pipe(x,.057,d,.343,.039,.343,0x424750)
       pipe(x,.547,d,.057,.948,.057,steel)
       pipe(x,.984,d,.083,.113,.083,ink)
       if(i<5)box(x,.998,d-.77,.012,.053,1.457,blue)
     }
   }
   for(let j=-1;j<=1;j++){
     const x=m+1.317*j
     interior(x,.477,-12.33,1.28,.873,.488,blue)
     fill(x,.935,-12.33,1.279,.042,.57,white)
     box(x,1.071,-12.341,.053,.23,.046,ink)
     box(x,1.296,-12.344,.506,.304,.046,dark)
     box(x,.965,-12.174,.298,.022,.143,ink)
   }
 }
 for(let i=0;i<5;i++){
   const x=.9145+(i-1)*2.991
   for(let s of [-1,1]){
     const u=x+s*.16
     box(u,3.341,-.374,.041,.184,.041,dark)
     box(u,3.217,-.364,.249,.092,.228,smoke,0,0,.291*s)
     bright(u+.015*s,3.166,-.364,.21,.018,.184,0xffefcd,0,0,.291*s)
     box(u,3.63,.672,.041,.257,.051,ink)
     box(u,3.822,.665,.232,.163,.141,smoke,-s*.302,.509)
     bright(u+.019*s,3.866,.597,.201,.137,.019,0xfff2dc,-s*.302,.509)
   }
   light.rig.line(local(x-.231,3.129,-.36),local(x+.231,3.129,-.36),[1.233,1.012,.801],4.78,.412,.673)
 }
 for(let j=0;j<18;j++)box(4.87,3.438,-.796+j*.089,13.947,.031,.041,smoke)
 for(let j=0;j<3;j++){
   const x=.917+2.991*j
   light.rig.line(local(x-.145,3.861,.594),local(x+.145,3.861,.594),[.903,.741,.544],4.9,.548)
 }
 // 上段の薄い横桟と掲示の無い面への雨仕舞
 box(4.817,7.52,-.881,14.322,.403,.092,0x626c79)
 box(4.817,7.737,-.831,14.322,.035,.126,0x879099)
 bright.add();interior.add();fill.add()
}
export async function registration(scene,light){
 const letters=await fetch('model/letters.json').then(r=>r.json())
 const group=new T.Group()
 group.name='P32　免税センターとパビリオン・イベント当日登録'
 group.position.set(x0,0,z0);group.rotation.y=Math.atan2(nx,nz)
 const mat=light.material(10,null,[1,1,1])
 const box=batch(group,mat),pipe=batch(group,mat,new T.CylinderGeometry(.5,.5,1,24))
 signs(group,light,letters,box,pipe)
 entrance(group,light,box,pipe)
 box.add();pipe.add()
 group.visible=false
 scene.add(group)
 function split(hi){
   const source=hi.find(m=>m.userData.label==='3-60-0')
   if(!source)throw Error('P32 の建物がありません')
   const g=source.geometry,a=g.index.array
   // null²の鏡面パッチは同じファイルの三角形番号を参照するので、元の番号をずらさず除く。
   const ids=[13,14,30,31,76,81,82,87,103,...Array.from({length:14},(_,i)=>1843+i)]
   for(const i of ids)a[3*i+2]=a[3*i+1]=a[3*i]
   g.index.needsUpdate=true
 }
 return {group,split}
}
