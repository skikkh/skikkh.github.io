// C11のみ。PLATEAU棟5の正面中央が原点。入口から見て右がx、屋外がz。長さはm。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {ends} from './turkiye-tips.js'
import {patterns} from './flag-shapes.js'
const X=13.76433969,Z=-295.21321106,C=-.99398867,S=.10948301
const dark=0x21212a,steel=0x999a9d,post=0x3b393f,red=0x911a2a

// 正面上部。動画1.26秒・2.26秒とPLATEAUの赤い範囲を確認。
// 会場の既存の旗と同じ図形を使い、撮影されていない動きは足さない。
function banner(k){
 const [,,,h]=patterns.tr[0]
 const parts=patterns.tr[1]
 const [,cx,cy,r]=parts[1][1],[,ix,iy,ir]=parts[2][1]
 const width=3.66,height=2.4,center=-.04,mid=4.778
 const ground=0xb22436
 // 元の庇上面（172〜173）と梁3本の端（40253〜40262）の隠れる範囲で切る。
 const top=mid+height*.5
 k.skin(center,(top+3.812)*.5,.006,width,top-3.812,.012,ground)
 for(const [a,b] of [[-1.727,-.0705],[.0697,1.7262]]){
  k.skin((a+b)*.5,3.742,.006,b-a,.14,.012,ground)
 }
 // 外円と内円は交点でつなぎ、同じ高さに別の赤い円を重ねない。
 const factor=height/h
 const x=center-width*.5+width*(70/212),y=mid+(h*.5-cy)*factor
 const d=(ix-cx)*factor,R=r*factor,I=ir*factor
 const t=Math.acos((R*R+d*d-I*I)/(2*R*d))
 const u=Math.acos((R*R-d*d-I*I)/(2*I*d))
 const moon=new T.Shape()
 moon.absarc(x,y,R,t,2*Math.PI-t,false)
 moon.absarc(x+d,y+(cy-iy)*factor,I,2*Math.PI-u,u,true)
 moon.closePath()
 const star=new T.Shape()
 const x0=center-width*.5+width*(120/212)
 for(let j=0;j<10;j++){
  const a=Math.PI-j*Math.PI*.2,rr=(j%2?.381966:1)*60*factor
  const px=x0+Math.cos(a)*rr,py=mid+Math.sin(a)*rr
  if(!j)star.moveTo(px,py)
  else star.lineTo(px,py)
 }
 star.closePath()
 const white=k.light.material(9,null,[1.18,1.17,1.14])
 white.polygonOffset=true;white.polygonOffsetFactor=-1;white.polygonOffsetUnits=-2
 const mark=new T.Mesh(new T.ShapeGeometry([moon,star],30),white)
 mark.position.z=.0124;mark.name='正面の国旗';k.g.add(mark)
}
function entrance(k){
 const {wall,metal,pipe}=k
 const l=-1.618,r=1.677,m=(l+r)*.5,w=r-l
 // 元の開口面6、7の周囲に見付け。上の庇と広場側の2本の柱は元の測量面を維持する。
 for(const [a,b] of [[-6.367,l],[r,6.367]]){
  wall((a+b)/2,3.656,-.052,b-a,7.312,.104,0x342c31)
 }
 wall(m,5.2425,-.052,w,4.139,.104,0x342c31)
 metal(m,3.155,.043,w,.116,.198,0x302b30)
 metal(m,3.262,.045,w,.098,.11,0x342d32)
 metal(m,.062,-.012,w,.124,.21,post)
 for(const s of [-1,1]){
  const u=s<0?l:r
  metal(u+s*.049,1.665,.041,.098,3.33,.193,dark)
  metal(u-s*.022,1.613,.052,.044,2.977,.154,post)
  // 測量時の閉扉。左右の開扉時だけ見える赤い裏面と歓迎文は別試写で確認した。
  const edge=u-s*.051,inner=m+s*.005
  const width=Math.abs(edge-inner),center=(edge+inner)*.5
  metal(center,1.609,.011,width,2.966,.061,0x414048)
  metal(inner+s*.009,1.609,.043,.018,2.966,.009,0x2a282e)
  for(const h of [.276,1.973,2.88])pipe(edge,h,.056,.036,.174,.036,steel)
 }
 wall(m,1.6105,-.038,w,2.973,.034,0x1f1b1e)
 banner(k)
}

function side(k){
 const {metal,wall,skin,pipe}=k
 // 正面に向かって右側の壁。1.8mごとの開口と覆いの位置は棟5の面番号と点群から。
 const left=-16.26,right=-36.061
 const all=(left+right)/2
 wall(6.308,3.6565,all,.048,7.313,left-right,0x26252e)
 function pane(z,lo,hi,cover=false){
  const h=hi-lo,y=(lo+hi)*.5,columns=2
  for(const s of [-1,1]){
   metal(6.378,y,z+s*.871,.112,h,.058,0x292933)
   metal(6.379,y+s*(h*.5-.026),z,.111,.052,1.684,0x292933)
  }
  for(let j=0;j<columns;j++){
   const pitch=1.684/columns,center=z+(j-(columns-1)*.5)*pitch
   metal(6.35,y,center,.036,h-.105,pitch-.016,cover?(lo>3?0x782130:j===0?0x812033:0x512d37):lo>3?0x43444b:0x41434b)
   if(j)metal(6.392,y,center-pitch*.5,.083,h-.105,.043,0x302f38)
  }
 }
 for(let i=0;i<11;i++){
  const u=-17.16-1.8*i
  const printed=!(i%2)
  const paint=printed?skin:wall
  const pigment=printed?red:0x34323b
  const slab=(lo,hi)=>{
   const y0=lo===0?0:lo+.002,y1=hi===7.313?hi:hi-.002
   const a=i===10?right+.0005:u-.8985,b=i===0?left:u+.8985
   paint(printed?6.365:6.349,(y0+y1)*.5,(a+b)*.5,printed?.066:.034,y1-y0,b-a,pigment)
  }
  if(i===4){
   // 元の面40〜43。片側に不透明な赤色が残る。扉表示や取っ手は確認できない。
   slab(0,.144)
   metal(6.367,1.44,u,.071,2.593,1.797,0x621f29)
   skin(6.406,1.439,u,.009,2.55,1.754,red)
   slab(2.737,3.017)
  }else if(i>=5&&i<=7){
   slab(0,1.032)
   pane(u,1.032,2.368,i===6)
   slab(2.368,3.017)
  }else slab(0,3.017)
  if(i===6){
   slab(3.017,5.31)
   pane(u,5.31,5.975,true)
   slab(5.975,7.313)
  }else if(printed)slab(3.017,7.313)
  else{
   slab(3.017,5.31)
   if(i===1||i===5)pane(u,5.31,5.975)
   else slab(5.31,5.975)
   slab(5.975,7.313)
  }
 }
 // 点群に連続する2本の縦材。上端が庇裏に届く位置まで。
 for(const [x,z] of [[6.594,-22.65],[6.621,-34.068]]){
  pipe(x,3.6565,z,.178,7.313,.178,0x292831)
 }
}

// 管ごとの位置は実測形状。土1.jpg一枚で区別できる群の中心に近い管を白色にする。
// 隠れている区間と反対側に照明の並びを推定・複写しない。時系列は扱わない。
// 赤い縦材は直径5.6cmの細い丸い管。元の測量の形はこれより太く、すき間が塞がって黒ずんだ1枚の壁に見えていた。
// 太さは協会の360度実写 RL-in26・27 の白い端の幅（約5.4〜5.7cm）。軸の位置と下端の高さは変えない。
export const TUBE=28
function thin(mesh){
 const pos=mesh.geometry.getAttribute('position'),cell=new Map(),k=(a,b)=>Math.floor(a/100)*4000+Math.floor(b/100)
 for(const [x,,z]of ends){const i=k(x,z);cell.has(i)?cell.get(i).push([x,z]):cell.set(i,[[x,z]])}
 let n=0,wide=0
 for(let i=0;i<pos.count;i++){
  const dx=(pos.getX(i)-X)*1000,dz=(pos.getZ(i)-Z)*1000,x=dx*C-dz*S,z=dx*S+dz*C
  if(Math.abs(x)>8700||z<-36300||z>3300)continue
  let hit
  for(let a=-1;a<2&&!hit;a++)for(let b=-1;b<2&&!hit;b++)hit=cell.get(k(x+a*100,z+b*100))?.find(q=>Math.hypot(x-q[0],z-q[1])<45)
  if(!hit)continue
  const r=Math.hypot(x-hit[0],z-hit[1]);if(r<TUBE)continue
  const u=(hit[0]+(x-hit[0])*TUBE/r)*.001,w=(hit[1]+(z-hit[1])*TUBE/r)*.001
  pos.setX(i,X+u*C+w*S);pos.setZ(i,Z-u*S+w*C);n++;wide=Math.max(wide,r)
 }
 pos.needsUpdate=true;mesh.userData.thin=[n,wide]
}
function tips(mesh){
 const geo=mesh.geometry,pos=geo.getAttribute('position'),uv=geo.getAttribute('uv')
 const tip=new Float32Array(pos.count)
 const bands=[
  [2,2921,[[0,10],[12,16],[18,23],[29,34],[36,74],[78,103]],[8,20,32,44,56,68,80,93]],
  [2,2761,[[0,9],[11,16],[28,74],[78,103]],[8,32,44,56,68,80,92,103]],
  [0,-8383,[[0,120]],[5,17,44,56,67,80,92,104,116]],
  [0,-8223,[[107,132],[163,240]],[111,164,177,189,202,213,226,238]],
 ]
 // 既存の管を半径の内側にある頂点で識別。正負は白・赤、絶対値は管下端の標高。
 const near=new Map()
 const key=(u,v)=>Math.round(u/150)*1000+Math.round(v/150)
 for(const [axis,q,observed,bright] of bands){
  const row=ends.filter(p=>p[axis]===q).sort((a,b)=>a[2-axis]-b[2-axis])
  for(const [j,[x,y,z]] of row.entries()){
   if(!observed.some(([a,b])=>a<=j&&j<=b))continue
   const id=key(x,z)
   if(!near.has(id))near.set(id,[])
   near.get(id).push([x,z,y*.001*(bright.includes(j)?1:-1)])
  }
 }
 for(let i=0;i<pos.count;i++){
  if(uv.getX(i)>.007)continue
  const dx=(pos.getX(i)-X)*1000,dz=(pos.getZ(i)-Z)*1000
  const x=dx*C-dz*S,z=dx*S+dz*C,id=key(x,z)
  for(const d of [0,1,-1,1000,1001,999,-1000,-1001,-999]){
   const row=near.get(id+d)
   if(!row)continue
   for(const [u,v,y] of row)if((x-u)**2+(z-v)**2<43*43)tip[i]=y
   if(tip[i])break
  }
 }
 geo.setAttribute('trTip',new T.BufferAttribute(tip,1))
}
function illuminate(mesh){
 // 元の六角管と既存の立体館名の表面で発光させ、重なり面を作らない。
 const material=mesh.material
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!material.fragmentShader.includes(end))throw Error('棟5の照明シェーダーを確認')
 const vertex='void main(){'
 if(!material.vertexShader.includes(vertex))throw Error('棟5の頂点入力を確認')
 material.vertexShader='attribute float trTip; varying float trEnd;\n'+material.vertexShader.replace(vertex,vertex+'trEnd=trTip;')
 material.fragmentShader='varying float trEnd;\n'+material.fragmentShader.replace(end,`
  float trOn=max(night,smoothstep(.06,.82,after));
  float trHeight=P.y-abs(trEnd);
  float trSoft=clamp(fwidth(trHeight)*.5,.001,.04);
  // 既設六角管だけに細い反射。端の発光の長さと時刻は維持。
  if(abs(trEnd)>.1&&trHeight>.115&&abs(n.y)<.15){
   float rim=pow(1.-sat(abs(dot(n,view))),4.);
   result+=rim*vec3(.071,.025,.018)*mix(1.,.45,trOn);
  }
  if(abs(trEnd)>.1&&trHeight>-.002&&trHeight<.115+trSoft){
   float trLid=1.-smoothstep(.115-trSoft,.115+trSoft,trHeight);
   float trRim=smoothstep(.033-trSoft,.052+trSoft,abs(trHeight-.0575));
   // 会期動画11.52秒。昼は赤い管と乳白の下端の境が見える。既存の夜間の色分けは保持。
   float diffuser=(1.-trOn)*trLid*(1.-trRim*.28);
   float endShade=.38+.43*sat(dot(n,sun))+.09*abs(dot(n,view));
   result=mix(result,vec3(.611,.587,.562)*endShade,.76*diffuser);
   result+=trOn*trLid*(.69+.55*trRim)*(trEnd>0. ? vec3(.83,.97,1.17) : vec3(.73,.068,.034));
  }
  vec2 trD=P.xz-vec2(13.76433969,-295.21321106);
  vec2 trUV=vec2(dot(trD,vec2(-.99398867,-.10948301)),dot(trD,vec2(.10948301,-.99398867)));
  if(P.y>6.086&&P.y<7.611&&((trUV.x< -8.477&&trUV.x> -8.51&&abs(trUV.y)<2.01)||
       (trUV.y>3.009&&trUV.y<3.03&&abs(trUV.x)<7.87))){
   result+=trOn*texture2D(tex,U).rgb*(trUV.x>3. ? .98 : 1.26);
  }
  ${end}`)
 material.needsUpdate=true
}

export function turkiyeFront(scene,light){
 const group=new T.Group()
 group.name='C11 トルコ館'
 group.position.set(X,0,Z)
 group.rotation.y=Math.atan2(S,C)
 group.visible=false;scene.add(group)
 const frame=light.material(10,null,[1,1,1])
 const k={g:group,light,wall:batch(group,light.material(5,null,[1,1,1])),
  metal:batch(group,frame),skin:batch(group,light.material(9,null,[1,1,1])),
  pipe:batch(group,frame,new T.CylinderGeometry(.5,.5,1,24))}
 entrance(k);side(k)
 for(const [label,fn] of Object.entries({壁:k.wall,金具:k.metal,赤い面:k.skin,縦材:k.pipe}))fn.add().name=label
 function split(meshes){
  const m=meshes.find(o=>o.userData.label==='3-5-0')
  if(!m||m.geometry.index.count!==43654*3)throw Error('トルコ館の面を再計測')
  const index=m.geometry.index
  const a=index.array
  // 正面扉・壁、側壁とその開口。元の番号を維持し、モナコ館の面は変更しない。
  for(const j of [4,5,6,7,8,9,40,41,42,43,66,67,68,69,70,71,72,73,76,77,...Array.from({length:36},(_,i)=>116+i)]){
   a[j*3+1]=a[j*3+2]=a[j*3]
  }
  index.needsUpdate=true
  tips(m);thin(m);illuminate(m)
  group.visible=true
 }
 return {group,split}
}
