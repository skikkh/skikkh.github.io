import {readModel} from './resources.js'
// オーストリア館「未来を作曲」。PLATEAU の街路設備を面のまま残さず、
// 上弦・下弦の中心から 91 m × 4.3 m の曲面を組み直す。根拠は制作記録を参照。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,shade} from './light.js'
import {batch} from './scenery.js'
import {channel,incandescent} from './fixtures.js'
import {staircase} from './steps.js'
import {austriaWalk} from './austria-walk.js'
import {stalls} from './stalls.js'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
// 斜材と弦材。27-0・28-1・29-1 のどれでも、外から見ると淡い木の色。赤く見えるのは内側の網。
const cream=0xe4cbaa
const L=91,W=4.30

// 面上の座標。幅に合わせて法線をもう一度直交化し、交差する木材の層を分ける。
function sampler(samples){
 const frames=samples.map(t=>[V(...t.slice(0,3)),V(...t.slice(3,6)),V(...t.slice(6,9))])
 const a=V(),b=V(),o=V()
 return (s,y=0,d=0,out=V())=>{
   let u=Math.min(182,Math.max(0,s*2)),i=Math.min(181,Math.floor(u)),t=u-i
   const A=frames[i],B=frames[i+1]
   a.lerpVectors(A[1],B[1],t).normalize()
   b.lerpVectors(A[2],B[2],t)
   b.addScaledVector(a,-b.dot(a)).normalize()
   o.lerpVectors(A[0],B[0],t)
   return out.copy(o).addScaledVector(a,y).addScaledVector(b,d)
 }
}

// 可展面に沿わせた断面。部材の表裏・木端・木口を閉じる。
function stock(group,mat,sample,name){
 const pos=[],uv=[],rgb=[],idx=[]
 const v=V(),c=new T.Color()
 function vertex(x,y,d,u,t,light=1){
   sample(x,y,d,v)
   pos.push(v.x,v.y,v.z)
   uv.push(u,t)
   rgb.push(light*c.r,light*c.g,light*c.b)
 }
 function add(x,y,s,h,wide,depth,z,k,count,seed=0){
   const dx=s-x,dy=h-y
   const len=Math.hypot(dx,dy),nx=dy/len*wide*.5,ny=-dx/len*wide*.5
   const start=pos.length/3
   c.setHex(k).convertLinearToSRGB()
   for(let j=0;j<=count;j++){
     const f=j/count,px=x+dx*f,py=y+dy*f
     const d=f*len+seed
     vertex(px+nx,py+ny,z+depth*.5,d,wide)
     vertex(px-nx,py-ny,z+depth*.5,d,0)
     vertex(px-nx,py-ny,z-depth*.5,d,-depth,.76)
     vertex(px+nx,py+ny,z-depth*.5,d,-wide-depth,.76)
     if(!j)continue
     let q=start+(j-1)*4
     for(let a=0;a<4;a++){
       let p=q+a,r=q+(a+1)%4
       idx.push(p,p+4,r+4,p,r+4,r)
     }
   }
   const end=start+count*4
   idx.push(start,start+1,start+2,start,start+2,start+3,end,end+2,end+1,end,end+3,end+2)
 }
 function end(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setIndex(idx);geo.computeBoundingSphere()
   const wood=new T.Mesh(geo,mat)
   wood.name=name
   group.add(wood)
   return wood
 }
 return {add,end}
}

function woodLight(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,vertexColors:true,side:T.DoubleSide,
   fragmentShader:varying+air+shade+`
   uniform float captureFloor;
   uniform sampler2D wood;
   void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 view=normalize(cameraPosition-P);
     float day=1.-max(night,smoothstep(.01,.965,after));
     float beam=lightAt(P,n)*sat(dot(n,sun));
     float tex=texture2D(wood,U*vec2(.213,.765)).g;
     float edge=abs(fract(U.y*26.5+.2)-.5);
     float split=(1.-smoothstep(.4,.5,edge))*(1.-smoothstep(.16,.74,fwidth(U.y)*26.5));
     vec3 timber=col*(.71+.42*tex+.087*split);
     vec3 noon=timber*(vec3(.36,.413,.48)*(.89+.25*n.y)+vec3(.986,.854,.664)*beam);
     float recess=abs(dot(view,n));
     float warm=dot(n,normalize(vec3(151.,9.,116.7)-P));
     float direct=.37+.44*sat(.43+warm)+.213*sat(-n.y);
     float spray=.5+.5*sin(.35*P.x-.27*P.z+P.y*.693);
     float spruce=smoothstep(.31,.71,col.g);
     vec3 lit=timber*mix(vec3(1.06,.839,.717),vec3(1.43,1.19,.773),spruce);
     lit*=direct*(.723+.452*spray);
     lit+=vec3(.172,.1,.057)*pow(1.-recess,2.)+.022;
     gl_FragColor=vec4(haze(mix(lit,noon,day),P),1.);
   }`})
}
function truss(parent,near,light,point){
 const rods=stock(parent,woodLight(light),point,'トウヒの上下弦材・265本の斜材')
 const dowel=batch(near,light.material(10,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,8))
 const bolt=(x,y,d,side,diam=.041)=>{
   const end=point(x,y,d+side*.009)
   dowel.bar(point(x,y,d),end,diam,0x887669)
 }
 for(let edge of [-1,1]){
   rods.add(0,edge*2.055,L,edge*2.055,.19,.4,0,cream,455)
   rods.add(.076,edge*1.941,L-.076,edge*1.941,.038,.31,0,0xbe8254,455)
   const s=edge<0?.094:L-.094
   rods.add(s,-1.959,s,1.959,.188,.39,0,cream,7)
 }
 for(let i=0;i<265;i++){
   const orientation=i%2===0?1:-1
   const mid=.145+i*(L-.29)/264
   // 両層の芯は 134 mm 離し、同じ向きの部材は長手方向 688 mm 間隔。
   const span=2.69*orientation
   const a=Math.max(.173,Math.min(L-.173,mid-span*.5))
   const b=Math.max(.173,Math.min(L-.173,mid+span*.5))
   const h=1.926
   const ya=(a-mid)*(2*h)/span,yb=(b-mid)*(2*h)/span
   const color=[0xdcc2a4,0xd5b998,0xe0c8ad,0xcfb393,0xd9bfa2][(i*7)%5]
   rods.add(a,ya,b,yb,.108,.13,.067*orientation,color,Math.max(4,Math.ceil(Math.hypot(b-a,yb-ya)*3.83)),i*.357)
   for(const [x,y] of [[a,ya],[b,yb]]){
     if(Math.abs(y)>1.902)for(const side of [-1,1])for(let j=0;j<2;j++)bolt(x+j*.075-.0375,Math.sign(y)*2.046,.2*side,side,.032)
   }
 }
 for(let e of [-1,1]){
   const x=e<0?.096:L-.096
   for(let j=0;j<12;j++)for(let side of [-1,1])bolt(x,j*.346-1.903,.195*side,side)
 }
 rods.end()
 dowel.add().name='木口と弦材の留め具'
}


function mantle(group,light,point){
 const v=V(),pos=[],uv=[],idx=[]
 for(let k=0;k<=455;k++){
   const s=k*.2
   for(let j=0;j<7;j++){
     const y=j*.64-1.92
     point(s,y,.15,v)
     pos.push(v.x,v.y,v.z)
     uv.push(s,y)
     const i=7*k+j
     if(k&&j)idx.push(i-8,i-1,i,i-8,i,i-7)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 const mat=new T.ShaderMaterial({
   uniforms:light.uniforms,vertexShader:vert,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
   fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
     if(P.y<captureFloor)discard;
     vec3 view=normalize(cameraPosition-P);
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     float lighted=max(night,smoothstep(.08,.92,after));
     float f=abs(fract(U.y/.752+.5)-.5)*.752;
     if(U.x>.74&&U.x<7.98&&abs(U.y)<.45)f=.752-abs(U.y);
     float onLine=exp(-f*13.);
     float rim=exp(-(1.98-abs(U.y))*4.);
     vec2 q=U*vec2(102.,93.);
     float l=max(fwidth(q.x),fwidth(q.y));
     float fiber=min(abs(fract(q.x)-.5),abs(fract(q.y)-.5));
     float veil=1.-smoothstep(.135,.212,fiber);
     veil=mix(veil,.54,smoothstep(.18,.96,l));
     float flag=step(84.76,U.x),pale=flag*(1.-step(.648,abs(U.y)));
     vec3 face=mix(vec3(.881,.117,.105),vec3(.97,.949,.924),pale);
     float alignment=sat(n.y*.72+.49);
     vec3 tint=mix(face*(.655+.451*alignment+.3*sat(dot(sun,n))),face*(.62+.43*rim+onLine*.45),lighted);
     vec3 flash=vec3(1.,.95,.875);
     if(flag>.5){
       float r=length((U-vec2(87.84,1.86))*vec2(.62,1.02));
       tint+=vec3(.4,.48,.611)*lighted*exp(-r*.72);
     }
     tint+=lighted*flash*onLine*.178;
     float front=gl_FrontFacing?1.:.5;
     float a=veil*(.316+front*.414+.256*(1.-sat(dot(n,view))));
     a+=veil*.304*max(flag,1.-smoothstep(7.23,10.,U.x));
     gl_FragColor=vec4(haze(tint,P),min(.974,a));
   }`})
 const net=new T.Mesh(g,mat)
 net.name='五線譜内側の赤い網と上端の国旗'
 net.renderOrder=1
 group.add(net)
}

function faceAlong(point,s,h,d){
 const z=point(s,h,d+.01).sub(point(s,h,d)).normalize()
 const y=point(s,h+.01,d).sub(point(s,h,d)).normalize()
 const x=y.clone().cross(z).normalize()
 return new T.Matrix4().makeBasis(x,y,z).setPosition(point(s,h,d))
}
function music(group,point,light,letters){
 const lit=incandescent(light,[1.,.805,.637],2.79,1.14)
 const rims=stock(group,light.material(10,null,[.66,.593,.502]),point,'曲げ加工した照明の下地')
 const leds=stock(group,lit,point,'五線の乳白カバー')
 const dot=incandescent(light,[1.,.922,.853],3.34,1.07)
 const note=stock(group,dot,point,'音符の符尾と縦線')
 const lines=(n,a,b)=>{
    const y=n*.752
    rims.add(a,y,b,y,.093,.047,.185,0xb5a58b,Math.ceil((b-a)*5.1))
    leds.add(a,y,b,y,.059,.049,.233,0xffffff,Math.ceil((b-a)*5.1))
 }
 for(let n=-2;n<=2;n++){
   if(n===0){lines(n,.2,.92);lines(n,8.03,67.55);lines(n,74.21,84.58)}
   else if(n===-1||n===1){lines(n,.2,1.04);lines(n,7.95,84.58)}
   else lines(n,.2,84.58)
 }
 // オーストリアのチャンネル文字を幅方向・奥行きごとに曲面上へ投影する。
 const type=channel(group,letters,light)
 function bend(label,s,y,w,h,deep=.092){
   const m=type(label,V(),V(0,0,1),w,h,deep,dot)
   m.geometry=m.geometry.clone()
   const p=m.geometry.attributes.position,v=V()
   for(let i=0;i<p.count;i++){
     point(s+p.getX(i),y+p.getY(i),.167+p.getZ(i),v)
     p.setXYZ(i,v.x,v.y,v.z)
   }
   m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()
 }
 Array.from('オーストリア').forEach((g,i)=>bend(g,1.599+1.139*i,g==='ー'?-.065:-.494,1.008,g==='ー'?.124:1.027))
 bend('AUSTRIA',70.92,-.425,5.82,.817)
 // 写真で読める音符の配置と「歓喜の歌」冒頭の音程。位置、譜割りには推定を含む。
 const pitches=[0,0,1,2,2,1,0,-1,-2,-2,-1,0,0,-1,-1,0,0,1,2,2,1,0,-1,-2,-2,-1,0,-1,-2,-2]
 const disk=new T.CylinderGeometry(.5,.5,.047,36).rotateX(pi/2)
 const heads=new T.InstancedMesh(disk,dot,28)
 let count=0
 for(let k=0;k<pitches.length;k++){
   const s=10.26+2.305*k
   if(s>67.3&&s<74.34)continue
   const y=pitches[k]*.376
   const down=pitches[k]>=0?-1:1
   const dx=.294*down
   let matrix=faceAlong(point,s,y,.298)
   matrix.multiply(new T.Matrix4().makeRotationZ(.344)).scale(V(.734,.519,1))
   heads.setMatrixAt(count++,matrix)
   note.add(s+dx,y+.042*down,s+dx,y+1.36*down,.061,.044,.297,0xfaf1ea,4)
 }
 heads.count=count
 heads.computeBoundingSphere();group.add(heads)
 rims.end();leds.end();note.end()
}
function disconnect(mesh,ranges){
 const g=mesh.geometry,a=g.index.array
 const next=[]
 let t=0
 for(const [first,last] of [...ranges].sort((a,b)=>a[0]-b[0])){
   if(3*(last+1)>a.length)throw Error('部材索引が範囲外')
   for(;t<first*3;t++)next.push(a[t])
   t=(last+1)*3
 }
 for(;t<a.length;t++)next.push(a[t])
 g.setIndex(next)
 return (a.length-next.length)/3
}

export async function staff(scene,light,ring,extra=[]){
 const [data,letters]=await Promise.all(['score','letters'].map(k=>readModel('model/'+k+'.json')))
 const root=new T.Group(),near=new T.Group()
 root.name='P23　オーストリア館'
 scene.add(root);root.add(near)
 const point=sampler(data.axis)
 const old=ring.find(m=>m.userData.group===103)
 const removed=disconnect(old,data.original.concat(data.stands,extra))
 const counters=stalls(root,near,light,letters)
 const stair=staircase(root,near,light,data.stair,point)
 stair.group.visible=false
 for(const s of [2.93,7.5,15,21,35,43,58,69,78]){
   light.rig.line(point(s-1.81,-.1,.21).toArray(),point(s+1.81,-.1,.21).toArray(),[6.45,3.25,1.63],7.55,.76)
 }
 truss(root,near,light,point)
 mantle(root,light,point)
 music(root,point,light,letters)
 const plates=batch(near,light.material(10,null,[1,1,1]))
 const pin=batch(near,light.material(10,null,[1,1,1]),new T.CylinderGeometry(.5,.5,1,8))
 for(const [a,b] of data.pylons){
   const [x,,z]=a
   plates(x,.026,z,.541,.052,.513,0x31333b)
   for(const sx of [-1,1])for(const sz of [-1,1])pin(x+.195*sx,.071,z+.185*sz,.071,.038,.071,0x8f8478)
 }
 plates.add();pin.add()
 return {root,removed,walk:austriaWalk(data.stair),
  split(hi){
   const stairMesh=hi.find(m=>m.userData.label==='3-52-0')
   disconnect(stairMesh,[data.stair.omit])
  },
  update(p,shown){
   const dist=Math.hypot(p.x-150,p.y-6.5,p.z-116.6)
   counters(p)
   near.visible=dist<58
   stair.group.visible=shown;stair.details.visible=shown
 }}
}
