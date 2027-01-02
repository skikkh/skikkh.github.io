import {record,follow} from './ext-l-ink.js'
// P23。黒い円粒の床、鉄骨の蹴込みと踊り場、展望デッキの建具。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'
import {batch} from './scenery.js'
import {localPoint,rises} from './austria-walk.js'
const V=(...a)=>new T.Vector3(...a)
const brown=0x894235
export function deckFinish(light,point){
 // 上方に実際にある五線の中心をサンプルして、床から見た光の方向を求める。
 const notes=[18,21,24,27,30,56,59,62,65,68,71,74,77,80,83].map(s=>point(s,0,.233))
 return new T.ShaderMaterial({
  uniforms:{...light.uniforms,notes:{value:notes}},vertexShader:vert,vertexColors:true,side:T.DoubleSide,
  fragmentShader:varying+air+shade+`
  uniform float captureFloor;
  uniform vec3 notes[15];
  void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
    if(dot(n,v)<0.)n=-n;
    float late=max(night,smoothstep(.05,.88,after));
    float beam=lightAt(P,n)*sat(dot(n,sun));
    vec3 finish=col;
    vec3 reflected=vec3(0.);
    if(n.y>.95){
      vec2 at=P.xz-vec2(157.799,107.229);
      vec2 q=vec2(dot(at,vec2(.674,.739)),dot(at,vec2(-.739,.674)))/.026;
      float visibility=1.-smoothstep(.25,1.04,max(fwidth(q.x),fwidth(q.y)));
      vec2 cell=fract(q+.5)-.5;
      float edge=length(cell);
      float rim=exp(-1600.*(edge-.418)*(edge-.418))*visibility;
      // 粒の縁の傾斜を階段座標から会場座標へ戻す。
      vec2 radial=mat2(.674,.739,-.739,.674)*cell;
      n=normalize(n+vec3(radial.x,0.,radial.y)*rim*.54);
      finish*=1.-.34*rim;
      vec3 r=reflect(-v,n);
      float glancing=pow(1.-sat(dot(v,n)),3.);
      reflected=atmosphere(r)*(.087+.352*glancing)*(.58+.42*beam);
      if(late>.0){
        float sheen=0.;
        for(int i=0;i<15;i++){
          vec3 d=notes[i]-P;
          float l2=max(.5,dot(d,d));
          float k=sat(dot(r,d*inversesqrt(l2)));
          sheen+=(pow(k,35.)+.12*pow(k,5.))/(1.+l2*.015);
        }
        reflected+=vec3(.97,.708,.538)*sheen*(.234+.493*glancing)*late;
      }
    }
    vec3 noon=finish*(vec3(.375,.425,.496)*(.89+.21*n.y)+vec3(.93,.835,.691)*beam);
    vec3 nightfall=finish*vec3(.69,.57,.49)*(.78+.19*n.y);
    gl_FragColor=vec4(haze(mix(noon,nightfall,late)+reflected,P),1.);
  }`
 })
}
// 踏面の接する辺を平面位置で照合し、上の段の手前だけに縦板を置く。
export function risers(frame,rim){
 for(const {p,q,length,y} of rises(rim)){
   const angle=Math.atan2(p[2]-q[2],q[0]-p[0])
   const x=(p[0]+q[0])/2,z=(p[2]+q[2])/2
   // 735.05・742.44秒。踏面端の明るい折返しは上端に限定。細い既設の丸縁とは高さを分ける。
   const lip=.010
   frame(x,(p[1]+y-lip)/2-.001,z,length,p[1]-y-.002-lip,.012,brown,angle)
   frame(x,p[1]-.002-lip/2,z,length,lip,.014,0xc5b5a4,angle)
 }
}
// PLATEAUの円断面16頂点。下から斜材、踊り場、折返しの丸柱、上の床梁まで。
export function support(handle,frame){
 const a=V(155.248,-.026,117.2105),b=V(154.2365,2.614,116.26875)
 handle.bar(a,b,.3,brown)
 handle.bar(b,V(154.2367,8.149,116.269),.3,brown)
 for(const [floor,from,to] of [[8.5986,6.851,10.975],[3.0641,6.757,9.58]]){
   const p=localPoint(4.279,floor,(from+to)/2)
   const angle=Math.atan2(-.739,.674)
   frame(p.x,floor-.271,p.z,.018,.356,to-from,brown,angle)
   frame(p.x,floor-.44,p.z,.285,.019,to-from,brown,angle)
   frame(p.x,floor-.102,p.z,.285,.018,to-from,brown,angle)
 }
}
export function cap(frame,handle,a,b,railsIndex,joins){
 const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5)
 const angle=Math.atan2(-delta.z,delta.x),pitch=Math.asin(delta.y/delta.length())
 frame(mid.x,mid.y-.024,mid.z,delta.length()+.006,.048,.05,0x995643,angle,0,pitch)
 // 実写で見える握りは上面の角材より下、歩行側。外側の網とは別に通す。
 // 各区間の左右で同じ高さの踏面に乗る方を採った符号。
 const inset=[-1,1,1,1,1,1,-1,1,-1,-1,-1,-1,-1,1,1,-1,-1,1,-1,1,1,-1,-1,-1,1,1,1,1,1,-1,-1][railsIndex]
 const n=V(-delta.z,0,delta.x).normalize().multiplyScalar(inset*.085)
 n.y=-.285
 handle.bar(a.clone().add(n),b.clone().add(n),.039,0x985645)
 for(const end of [a,b]){
   const key=end.toArray().join(','),inner=end.clone().add(n)
   const other=joins.get(key)
   if(other&&other.distanceTo(inner)>.012)handle.bar(other,inner,.039,0x985645)
   else joins.set(key,inner)
 }
 const count=Math.max(1,Math.ceil(delta.length()/1.51))
 for(let j=0;j<=count;j++){
   const p=a.clone().lerp(b,j/count);p.y-=.31
   handle.bar(p,p.clone().add(V(n.x,.008,n.z)),.018,brown)
 }
}

// 現地の印刷面。文字・矢印は縮小時にも読めるよう別の版を作り、枠とは分ける。
function printed(root,light,width,height,x,y,z,angle,draw){
 const paper=document.createElement('canvas')
 paper.width=height>width?512:1024;paper.height=Math.round(paper.width*height/width)
 const ctx=record(paper)
 ctx.scale(paper.width/1024,paper.width/1024)
 draw(ctx,1024,1024*height/width)
 const map=new T.CanvasTexture(paper)
 map.anisotropy=8
 const sheet=new T.Mesh(new T.PlaneGeometry(width,height),follow(light.material(10,map,[1,1,1]),map))
 sheet.position.set(x,y,z);sheet.rotation.y=angle
 sheet.name='案内板の印刷面'
 root.add(sheet)
}
function sound(ctx,w,h){
 ctx.fillStyle='#743b31';ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#fff8e9'
 ctx.font='bold 49px sans-serif';ctx.fillText('サウンド・オブ・オーストリア',48,.44*h,650)
 ctx.font='bold 57px sans-serif';ctx.fillText('SOUND OF AUSTRIA',48,.76*h,620)
 ctx.font='21px sans-serif';ctx.fillText('ここをタッチ',716,.71*h,100);ctx.fillText('Touch here',716,.83*h,95)
 ctx.strokeStyle='#fff6e8';ctx.lineWidth=5;ctx.lineJoin='round'
 ctx.fillStyle='#e44128';ctx.beginPath();ctx.arc(889,.42*h,47,0,2*Math.PI);ctx.fill()
 ctx.beginPath();ctx.arc(889,.42*h,25,Math.PI,2*Math.PI);ctx.stroke()
 ctx.fillStyle='#743b31'
 ctx.beginPath();ctx.moveTo(878,.64*h);ctx.lineTo(878,.42*h)
 ctx.bezierCurveTo(878,.42*h-14,899,.42*h-14,899,.42*h)
 ctx.lineTo(899,.54*h)
 for(let i=0;i<3;i++){
  ctx.quadraticCurveTo(908+18*i,.53*h+7*i,917+18*i,.54*h+7*(i+1))
 }
 ctx.lineTo(953,.8*h);ctx.quadraticCurveTo(952,.92*h,926,.92*h)
 ctx.lineTo(900,.92*h);ctx.lineTo(850,.68*h);ctx.quadraticCurveTo(844,.58*h,878,.68*h)
 ctx.closePath();ctx.fill();ctx.stroke()
}
function cafeLabel(ctx,w,h){
 ctx.fillStyle='#381c1c';ctx.fillRect(0,0,w,h)
 ctx.fillStyle=ctx.strokeStyle='#fff8ec';ctx.lineWidth=13
 ctx.beginPath();ctx.moveTo(155,430);ctx.lineTo(413,164);ctx.lineTo(679,430);ctx.stroke()
 ctx.font='bold 80px sans-serif';ctx.fillText('カフェテリア',145,630);ctx.fillText('＆バー',145,729)
 ctx.font='bold 93px sans-serif';ctx.fillText('Cafeteria',145,832);ctx.fillText('& Bar',145,935)
}
function glass(light){
 return new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,transparent:true,depthWrite:false,
   fragmentShader:varying+air+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 d=normalize(P-cameraPosition),n=normalize(toolNormal);
      vec3 r=reflect(d,n);
      float f=pow(1.-abs(dot(d,n)),4.);
      vec3 tint=mix(vec3(.26,.29,.3),atmosphere(r),.55);
      gl_FragColor=vec4(haze(tint,P),.14+.58*f);
    }`})
}
// 3階のカフェ前は建物の開口内。4階は屋外廊下の先にある赤褐色の凹部。
// 奥行きと見付けはPLATEAUの開口に合わせ、実写で判別できない扉や室内は設けない。
export function landings(q,light,rails){
 const root=new T.Group()
 root.name='カフェ前と展望デッキの開口'
 root.position.set(157.799,0,107.229)
 root.rotation.y=-Math.atan2(.739,.674);root.scale.set(.999802,1,.999802)
 q.add(root)
 const metal=light.material(10,null,[1,1,1])
 const box=batch(root,metal),tube=batch(root,metal,new T.CylinderGeometry(.5,.5,1,16))
 const brick=0x753727,copper=0x995646
 function flutes(a,b,h,y,v){
   const count=Math.round((b-a)/.049)
   for(let j=0;j<count;j++)box(a+(j+.5)*(b-a)/count,y+h/2,v,.033,h,.024,copper)
 }
 function jamb(a,b,y,back){
   const mid=(a+b)/2,ceil=y+2.448
   for(const x of [a,b])box(x,y+1.224,4.738,.043,2.448,.039,brick)
   box(mid,ceil,4.738,b-a+.043,.043,.039,copper)
   box(mid,y+.004,4.7,b-a,.008,.068,0x6c6563)
   box(10.98,y+.004,3.359,3.102,.008,2.652,0x343231)
   box(10.98,ceil-.01,3.35,3.104,.018,2.64,0x53261e)
   box(10.98,y+1.222,2.036,3.108,2.43,.023,brick)
   flutes(9.43,back,2.43,y,2.06)
   box(9.433,y+1.224,3.282,.024,2.432,2.515,0x452620)
   box(12.528,y+1.224,3.366,.03,2.43,2.682,brick)
   box(12.503,y+.055,3.366,.03,.11,2.682,0x502621)
 }
 jamb(10.411,12.554,5.5927,10.82)
 jamb(9.41,12.554,8.5986,12.53)
 // 立面の縦目地。開口をまたいで塞がない。
 flutes(9.414,10.41,2.447,5.593,4.601)
 flutes(6.057,9.392,5.452,5.593,4.754)
 flutes(12.583,13.003,5.452,5.593,4.754)
 flutes(9.405,12.56,.511,8.062,4.754)
 flutes(6.06,13.009,1.541,11.078,4.754)
 const left=10.82,right=12.5,m=(left+right)/2,doorY=5.593
 // 写真でカーテンが閉じている状態。ガラスの奥に別の面でひだを作る。
 const cloth=new T.PlaneGeometry(right-left,2.413,120,1),p=cloth.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.025*Math.sin(p.getX(i)*32))
 cloth.computeVertexNormals()
 const curtain=new T.Mesh(cloth,light.material(10,null,[.812,.805,.741]))
 curtain.position.set(m,doorY+1.216,2.098);root.add(curtain)
 const pane=new T.Mesh(new T.PlaneGeometry(right-left,2.413),glass(light))
 pane.position.set(m,doorY+1.216,2.19);root.add(pane)
 for(const x of [left,right])box(x,doorY+1.216,2.155,.062,2.43,.105,0xada69f)
 for(const y of [.028,2.396])box(m,doorY+y,2.155,right-left,.056,.105,0xada69f)
 for(let j=0;j<15;j++){
   const x=left+.097+j*.106
   tube(x,doorY+1.487,2.193,.029,.002,.029,j%2?0x79736b:0xe2dfd9,0,Math.PI/2)
 }
 box(10.524,7.033,2.097,.366,.548,.029,0x331c1a)
 printed(root,light,.366,.548,10.524,7.033,2.113,0,cafeLabel)
 // 手すりの2ヶ所に見える「サウンド・オブ・オーストリア」。再生や架空の音源は加えない。
 function sign(i,part,count,side){
   const [a,b]=rails[i].map(r=>V(...r))
   const dir=b.clone().sub(a),width=dir.length()/count-.072,theta=Math.atan2(-dir.z,dir.x)
   const center=a.clone().lerp(b,(part+.5)/count)
   const y=center.y-.165
   const n=V(Math.sin(theta),0,Math.cos(theta)).multiplyScalar(side)
   const plate=center.addScaledVector(n,.015)
   const board=batch(q,metal)
   board(plate.x,y,plate.z,width,.222,.051,0x733d30,theta)
   const inner=plate.clone().addScaledVector(n,.029)
   printed(q,light,width,.222,inner.x,y,inner.z,theta+(side===1?0:Math.PI),sound)
   const sensor=inner.addScaledVector(dir.normalize(),side*(width*.5-.045)).addScaledVector(n,.012)
   board(sensor.x,y+.066,sensor.z,.061,.085,.024,0x191a21,theta)
   board.add().name='サウンド・オブ・オーストリア'
 }
 sign(6,1,3,-1)
 sign(14,1,2,1)
 // 踊り場から下り口に向かって右の案内板。
 const platePos=localPoint(8.83,9.594,6.838)
 box(8.83,9.594,6.838,1.343,.212,.042,0x40221b)
 printed(q,light,1.343,.212,platePos.x-.017,platePos.y,platePos.z+.016,root.rotation.y,(ctx,w,h)=>{
   ctx.fillStyle='#42271e';ctx.fillRect(0,0,w,h)
   ctx.strokeStyle=ctx.fillStyle='#fff5e5';ctx.lineWidth=3
   ctx.beginPath();ctx.moveTo(111,30);ctx.lineTo(60,80);ctx.lineTo(111,130);ctx.stroke()
   ctx.font='bold 32px sans-serif';ctx.fillText('カフェテリア＆バー',141,69)
   ctx.font='bold 36px sans-serif';ctx.fillText('Cafeteria & Bar',141,111)
 })
 box.add();tube.add()
}
