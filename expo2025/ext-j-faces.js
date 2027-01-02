// EXPOホールの南北の黒い壁と外階段、日本館の金属の屋根と板の奥の壁。
// どちらも、1mあたり10画素に満たない写し込みで、青い硝子のように見えていた面を、実物の素材へ置き換える。
// 根拠: 協会の360度実写 807-1・808-2・808-3（リングの上）、90-0・91-0・91-1・591-1・595-1・599-2（地上）、149-1・149-2（東の裏）と、
// 大阪市の2025年の空中写真 51357371。黒い壁は夕方の807と昼に近い149の両方で、赤みも青みも無いつや消しに見える。
import * as T from './lib/three.module.min.js'

// 赤と青の差を .015 より小さく保ち、硝子扱い（空の映り込み）を避ける。
const hall=[.2,.2,.206],coal=[.165,.165,.171],recess=[.105,.105,.11],slate=[.414,.431,.438],ash=[.348,.36,.359],mist=[.332,.365,.398],walk=[.47,.455,.462]
const cap=[.56,.475,.40],film=[.79,.80,.80],steel=[.15,.15,.155],step=[.26,.262,.268],unit=[.66,.665,.67],edge=[.5,.505,.512],wood=[.62,.495,.40],old=[.50,.44,.395],dark=[.13,.13,.135]
// 東の棟の北の端の壁。縦筋の無い左官で、担当Wが動画2本（XBm5CdfFjyo 360秒、XTX2CHgS_SQ 2572秒）で決めた値。
const plaster=[.361,.361,.369]
const JX=394.2,JZ=81.3,HX=380.78,HZ=161.35
const read='if(mapped)base=texture2D(tex,U).rgb;'
// 壁は縦の細い折り目、金属屋根は中心へ向かう継ぎ目。線が画素より細い遠さでは、同じ割合の濃淡に薄める。
// 折り目は149-2に淡い縦筋として写るが、間隔は読めない。角波の一般的な寸法（働き幅の中で約0.1m）に置いた推定。
const finish=`
    {
      vec2 japanHub=P.xz-vec2(394.2,81.3);float japanRadius=length(japanHub);
      bool pavilion=P.z<123.5;
      if(abs(n.y)<.5&&!(base.r>.5&&base.r-base.b>.1)&&base.r<.3){
        float along=U.x,pitch=.1,px=max(fwidth(along),.0005);
        float at=abs(fract(along/pitch)-.5)*2.,seen=1.-smoothstep(.25,.8,px/pitch);
        base*=1.+seen*(.13*smoothstep(.35,.5,at)-.16*(1.-smoothstep(.12,.3,at)));
        base*=.965+.07*texture2D(grain,vec2(along,P.y)*.021).g;
        // 1枚の幅（約0.9m）ごとの、ごくわずかな色の差
        base*=1.+.03*(fract(sin(floor(along/.9)*12.9898)*43758.5453)-.5)*(1.-smoothstep(.3,1.2,px));
      }
      else if(abs(n.y)<.5&&base.r-base.b>.1){
        // 離れて見る日本館の木の板。幅12cmのひき板ごとの色の差。
        float px=max(fwidth(U.x),.0005);
        base*=1.+.16*(fract(sin(floor(U.x/.122)*12.9898)*43758.5453)-.5)*(1.-smoothstep(.06,.3,px));
        base*=.93+.14*texture2D(grain,vec2(U.x*.3,P.y*.02)).g;
      }
      else if(n.y>.7&&P.y>5.5&&base.b-base.r>.05){
        float along=pavilion?atan(japanHub.y,japanHub.x)*52.:dot(P.xz,vec2(.2907,-.9568)),pitch=.45;
        vec2 way=pavilion?vec2(-japanHub.y,japanHub.x)/japanRadius*52./japanRadius:vec2(.2907,-.9568);
        float px=max(abs(dot(way,dFdx(P).xz))+abs(dot(way,dFdy(P).xz)),.0005);
        float at=(fract(along/pitch)-.5)*pitch,hold=clamp(.05/px,0.,1.),soft=max(px,.004);
        float lit=(1.-smoothstep(.012,.012+soft,abs(at-.012)))*hold,dim=(1.-smoothstep(.012,.012+soft,abs(at+.022)))*hold;
        // 近景では照り返しの記録が木の色を拾って茶色く寄る。その分だけ戻す。
        if(pavilion)base*=vec3(.95,1.02,1.12);
        base*=1.+.10*lit-.28*dim+.045*(fract(sin(floor(along/pitch)*12.9898)*43758.5453)-.5)*clamp(pitch/px,0.,1.)+.08*(texture2D(grain,P.xz*.017).g-.47);
      }
    }`
// 離れて見る木の板。リングの影に入ると黒に近く沈むので、日陰へ回る広場の照り返しを足す（595-1・597-1の日陰の板は明るい木の色）。
const lit='  vec3 result=base*(light*occ+key*direct);'
const shade='  if(abs(n.y)<.5&&base.r-base.b>.06)light+=vec3(.36,.315,.27)*(1.-vis)*(1.-after)*(1.-dusk*.6);\n'
// 日本館の平らな壁は、三角ごとの位置で色を選ぶと対角線で斜めに割れる。斜めの辺を分け合う同じ平面の三角をまとめ、広い方の色にそろえる。
function whole(faces){
 const edges=new Map(),root=faces.map((_,i)=>i),find=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i},key=p=>p.map(v=>v.toFixed(2)).join()
 faces.forEach((f,i)=>{
  if(Math.abs(f.n[1])>.1||f.venue===103||f.q[0][2]>131.5)return
  f.d=f.n[0]*f.q[0][0]+f.n[1]*f.q[0][1]+f.n[2]*f.q[0][2]
  for(let k=0;k<3;k++){
   const a=f.q[k],b=f.q[(k+1)%3],rise=Math.abs(a[1]-b[1]),flat=Math.hypot(a[0]-b[0],a[2]-b[2])
   if(rise<.4||flat<.1)continue
   const e=[key(a),key(b)].sort().join('|'),j=edges.get(e)
   if(j===undefined){edges.set(e,i);continue}
   const g=faces[j];if(f.n[0]*g.n[0]+f.n[1]*g.n[1]+f.n[2]*g.n[2]>.999&&Math.abs(f.d-g.d)<.05)root[find(i)]=find(j)
  }
 })
 const best=new Map()
 faces.forEach((f,i)=>{const r=find(i),m=best.get(r)||best.set(r,new Map()).get(r);m.set(f.rgb,(m.get(f.rgb)||0)+f.s)})
 faces.forEach((f,i)=>{let top=0;for(const [k,a]of best.get(find(i)))if(a>top+1e-6){top=a;f.rgb=k}})
}
function skin(meshes,light,scene,name,group,pick,extra){
 if(meshes.some(m=>m.name===name))return
 const P=[],C=[],V=[],J=[],U=[]
 let venue=0,taken=0
 const faces=[]
 const put=(rgb,...q)=>{
  const i=P.length/3
  // 折り目と板目の横の座標。面の向きを水平に測る。
  const [a,b,c]=q,nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),l=Math.hypot(nx,nz)||1
  for(const p of q){P.push(...p);C.push(...rgb);V.push(venue);U.push(((p[0]-390)*-nz+(p[2]-140)*nx)/l,p[1])}
  J.push(i,i+1,i+2);if(q.length>3)J.push(i,i+2,i+3)
 }
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes.position,I=g?.index?.array
  // 写し込みの材質（3-…、2-…）と、写真の無い裏側をまとめた淡い無地の面（名前も札も空）だけを対象にし、ほかの担当の部品には触れない。
  if(!I||!p?.array||m.isInstancedMesh||!(m.userData.label===''&&!m.name||/^\d-/.test(m.userData.label||'')&&m.material?.uniforms?.tex?.value))continue
  let cut=0
  for(let j=0;j<I.length;j+=3){
   if(I[j]===I[j+1]||I[j+1]===I[j+2])continue
   const q=[0,1,2].map(k=>{const n=I[j+k];return [p.getX(n),p.getY(n),p.getZ(n)]}),[a,b,c]=q
   const e=b.map((v,k)=>v-a[k]),f=c.map((v,k)=>v-a[k])
   const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)
   if(l<1e-7)continue
   venue=g.attributes.venue?.getX(I[j])||0
   const rgb=pick(q,y/l,venue,[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3],[x/l,z/l],l/2)
   if(!rgb)continue
   if(rgb!=='drop')faces.push({rgb,q,venue,s:l/2,n:[x/l,y/l,z/l]})
   I[j+1]=I[j+2]=I[j];cut++;taken++
  }
  if(cut)g.index.needsUpdate=true
 }
 if(!taken)return
 whole(faces)
 for(const f of faces){venue=f.venue;put(f.rgb,...f.q)}
 extra?.(put,v=>{venue=v})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(0,null,[1,1,1],true,true,group)
 if(!mat.fragmentShader.includes(read))throw new Error('ext-j-faces: 差し込む行が無い')
 mat.fragmentShader=mat.fragmentShader.replace(read,read+finish)
 if(scene&&mat.fragmentShader.includes(lit))mat.fragmentShader=mat.fragmentShader.replace(lit,shade+lit)
 const m=new T.Mesh(g,mat)
 m.name=name;m.userData.group=group
 meshes.push(m)
 if(scene)scene.add(m)
}
// 空中写真で、灰色の金属の屋根が入る扇形（中心からの角度、内側の半径）。残りは白い膜。
const grey=[[-146,-118,0],[-96,-70,26.5],[-37,-11.7,0],[11.3,37,26.5],[155,181,0]]
const metal=(x,z)=>{
 const a=Math.atan2(z,x)*180/Math.PI,r=Math.hypot(x,z)
 return grey.some(([p,q,s])=>r>s&&(a>=p&&a<=q||a+360>=p&&a+360<=q))
}
const stair=([x,y,z])=>x>366&&x<386.4&&z>189&&z<197.4&&y<8.1
function choose(scene){return (q,up,venue,[x,y,z],n,area)=>{
 const r=Math.hypot(x-JX,z-JZ),h=Math.hypot(x-HX,z-HZ)
 // 夜の照明の番号が、日本館は102、ホールは103。隣のウーマンズ パビリオンの外殻などには触れない。
 const pavilion=(venue===102||!venue&&r<52&&h>39)&&r<63&&z<131.5,annex=(venue===103||venue===102||!venue)&&x>373&&x<452&&z>126&&z<213&&h>31.2
 if(pavilion){
  if(up>.7){
   if(y>5.2&&r>46.5)return slate
   if(y>7&&r<42)return scene?(metal(x-JX,z-JZ)?slate:film):area<.35?cap:slate
   return area<.35&&y>1?cap:walk
  }
  if(up<-.7)return recess
  // 東の三日月の棟の、両端の平らな壁。三角ごとの位置で選ぶと色が斜めに割れるので、面でまとめて決める。
  {const u=(x-JX)/r,v=(z-JZ)/r,a=Math.atan2(v,u)*180/Math.PI
   if(Math.abs(n[0]*u+n[1]*v)<.05&&r>46.9&&r<60&&x>JX){if(Math.abs(a+49.1)<.5||Math.abs(a-55.2)<.5)return plaster}}
  const wide=Math.max(...q.map((p,i)=>Math.hypot(p[0]-q[(i+1)%3][0],p[2]-q[(i+1)%3][2])))
  // 近景でも、東の上段に木の板へ替わっていない羽根が残る（91-0で木の板と確かめた）。
  if(!scene&&r>33&&r<43&&y>5&&wide<2.7&&Math.max(...q.map(p=>p[1]))-Math.min(...q.map(p=>p[1]))>1.8)return wide<.42?dark:old
  if(scene&&r>31){
   if(r>52&&x>410)return coal
   return wide<.42?dark:r<41&&y>6?old:wood
  }
  // 中庭を囲む板の列。軽い形だけが写真の面で、近景は別の部品の木の板
  if(scene&&r<23&&y>5)return wide<.42?dark:old
  // 板の列より上へ出る胴の壁は、黒ではなく青みの灰色（595番の1、597番の1、591番の1で確かめた）
  if(r<46&&Math.max(...q.map(p=>p[1]))>7.2)return scene?ash:mist
  return y<2.6&&r>42?recess:coal
 }
 // ホールの円すいに食い込む、塔の西と裏の棟の北西の端の壁
 const nib=venue===103&&Math.abs(up)<.2&&q.every(p=>p[1]<10.8&&(p[0]>379&&p[0]<383.5&&p[2]>191.5&&p[2]<195||p[0]>390.7&&p[0]<395.3&&p[2]>131.9&&p[2]<134.3))
 // 外階段の足元と、塔の西の壁に残る細い面
 const foot=venue===103&&h>28&&z>188&&(x>372&&x<381&&y<3||x>388&&x<396&&y>4)&&Math.abs(up)<.9
 if(nib||foot)return hall
 if(!annex)return null
 if(up>.7){
  if(stair([x,y,z])||y<.5)return steel
  if(y>7&&y<7.9&&x>410&&x<436&&z>196)return unit
  return slate
 }
 return stair([x,y,z])&&Math.abs(n[0])<2&&y<8?steel:hall
}}
// 壁の天端の笠木。807-1で、壁の上の縁だけが細く明るい。
const rims=[[[389.51,10.66,196.54],[393.75,10.66,197.81]],[[393.75,9.24,197.81],[408.59,8.92,202.23]],[[386.8,25.48,197.24],[390.72,25.48,196.24]],[[390.72,25.48,196.24],[389.82,25.48,193.1]],[[389.82,25.48,193.1],[386.21,25.48,193.84]],[[386.21,25.48,193.84],[386.8,25.48,197.24]],[[395.52,9.6,132.99],[402.96,7.55,135.21]]]
function coping(put,a,b){
 const l=Math.hypot(b[0]-a[0],b[2]-a[2]),x=-(b[2]-a[2])/l*.13,z=(b[0]-a[0])/l*.13,t=.09
 const at=(p,s,h)=>[p[0]+x*s,p[1]+h,p[2]+z*s]
 const quad=(p,q,s,t2)=>{put(edge,p,q,s,t2);put(edge,t2,s,q,p)}
 quad(at(a,-1,t),at(a,1,t),at(b,1,t),at(b,-1,t))
 for(const s of [-1,1])quad(at(a,s,-.06),at(b,s,-.06),at(b,s,t),at(a,s,t))
}
// 外階段の段。元は両脇の板の間が斜めの一枚板だった。登りと踊り場の位置は元の形のまま、蹴上げを約17cmに割る。
const runs=[[[374.0,1.66,192.52],[378.74,4.45,194.02]],[[380.03,4.45,194.45],[384.62,7.19,195.92]]]
function steps(put,[a,b]){
 const n=Math.round((b[1]-a[1])/.17),dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n,dz=(b[2]-a[2])/n,l=Math.hypot(dx,dz)
 const wx=-dz/l*.70,wz=dx/l*.70
 for(let i=0;i<n;i++){
  const x=a[0]+dx*i,y=a[1]+dy*i,z=a[2]+dz*i,Y=y+dy
  const p=(k,h,s)=>[x+dx*k+wx*s,h,z+dz*k+wz*s]
  put(step,p(0,Y,-1),p(0,Y,1),p(1,Y,1),p(1,Y,-1))
  put(steel,p(0,y,-1),p(0,y,1),p(0,Y,1),p(0,Y,-1));put(steel,p(0,Y,-1),p(0,Y,1),p(0,y,1),p(0,y,-1))
  // 段鼻の滑り止め
  put(edge,p(.02,Y+.004,-1),p(.02,Y+.004,1),p(.14,Y+.004,1),p(.14,Y+.004,-1))
 }
}
export function eastFaces(meshes,light,scene){
 skin(meshes,light,scene,scene?'日本館とホールの遠景の素材':'日本館とホールの壁と金属屋根',46,choose(scene),(put,venue)=>{
  venue(103)
  // 北西の壁は、離れて見る形には無い。笠木だけが浮かないように、最後の1本を外す
  for(const [a,b] of scene?rims.slice(0,-1):rims)coping(put,a,b)
  if(!scene)for(const r of runs)steps(put,r)
 })
}
