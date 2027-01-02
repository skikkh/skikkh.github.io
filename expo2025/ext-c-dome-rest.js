// ブルーオーシャン・ドーム（34-1）の西の付属棟のうち、東の壁、北東の斜めの壁、張り出し、屋根の上。
// 元はドームの影や室外機まで写り込んだ、ぼやけた写真面だった。
// 色は元の写真面の区画ごとの中央値だけを使い、変えていない。東の面の南24mは緑の壁（ext-c-dome-green.js）が覆う。
// 屋根の高さは実写547と549で3.66m。測量の形は3.90mなので、屋根と上端の見切りを0.24m下げる。
// 部品の位置と大きさは、元の写真面を壁の正面へ展開して読んだ値。奥行きは写真で読めないので推定。
// 斜めの壁の外側（ドーム本体）には掛けない。
// 四角い面が窓か扉か板かは読めないため、取っ手、桟、文字は付けない。
import {register,coat,coatable} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
const restCode=`
      if(mapped&&P.x>-298.6&&P.x<-291.3&&P.z>-245.4&&P.z<-204.6&&P.y>-.2&&P.y<6.7&&(P.x<-292.45?(P.x+292.5)*.898-(P.z+239.4)*.441<.12||P.z>-239.4:P.z>-230.1&&P.z<-225.7&&P.y<3.2&&n.x>-.3)){
       vec3 restC;
       if(n.y>.7){
        restC=P.y>6.2?vec3(.871,.898,.886):P.y>4.2?vec3(.816,.851,.863):P.y<3.3?vec3(.965,.988,.984):P.z<-227.9?vec3(.667,.702,.714):vec3(.835,.863,.867);
        restC*=.96+.08*texture2D(grain,P.xz*.041).g;
       }else if(P.y>3.72){
        // 南の目隠しは縦の細い格子で、奥が透ける。格子は ext-c-dome-wing.js。
        if(P.z>-229.75&&P.z<-229.1&&abs(n.z)>.7)discard;
        restC=n.x>.5?vec3(.671,.710,.722):n.x<-.5?vec3(.549,.596,.608):n.z<0.?vec3(.608,.647,.655):vec3(.576,.616,.631);
       }
       else if(P.x>-291.6)restC=vec3(.576,.627,.647);
       else if(n.x>.7)restC=P.z>-227.9?(P.y>3.46?vec3(.482,.529,.561):vec3(.380,.463,.486)):P.y<2.76&&P.z<-229.9&&P.z>-238.7?vec3(.565,.616,.643):vec3(.749,.796,.800);
       else if(n.x>.3)restC=vec3(.604,.647,.655);
       else if(n.z<-.5)restC=P.x>-292.7?vec3(.576,.627,.647):vec3(.471,.514,.525);
       else restC=vec3(.431,.490,.494);
       base=restC*(.965+.07*texture2D(grain,vec2((P.x+P.z)*.37,P.y*.37+P.x*.11)).r);
      }`
// 離れて見る軽い形（2-）のドーム3棟の膜と、2つの出入口のひさし。元は池やリングの影が写り込んだ写真面だった。
// 近くでは ocean.js の膜に替わるので、同じ膜の値（.956,.949,.922）にする。出入口の暗い面は元の写真面の中央値。
// 球の中心と半径は、軽い形の頂点に当てはめた値（ずれ0.75m以内）。
export const SHELLS=[[-274.20,-13.98,-252.08,25.85,21.74],[-282.60,-2.15,-224.12,9.70,9.46],[-265.84,-2.22,-279.10,9.96,9.71]]
export const DOORS=[[.960,.279,-325.3,-322.5,132.0,140.4],[.831,.556,-367.2,-364.6,79.6,87.4]]
const g2=v=>v.toFixed(3)
export const shellCode=`
      if(mapped&&P.x>-296.5&&P.x<-251.&&P.z>-290.5&&P.z<-212.&&P.y>.06&&P.y<12.2&&!(n.y>.9&&P.y<.3)){
       bool shellOn=false,shellDoor=false;vec3 shellD;
${SHELLS.map(([x,y,z,R,r])=>`       shellD=P-vec3(${g2(x)},${g2(y)},${g2(z)});if(abs(length(shellD)-${g2(R)})<.75&&dot(normalize(shellD),n)>.70&&length(shellD.xz)<${g2(r+.6)})shellOn=true;`).join('\n')}
${DOORS.map(([a,b,e0,e1,t0,t1])=>`       {float shellE=dot(P.xz,vec2(${g2(a)},${g2(b)})),shellT=dot(P.xz,vec2(${g2(b)},${g2(-a)}));if(shellE>${g2(e0)}&&shellE<${g2(e1)}&&shellT>${g2(t0)}&&shellT<${g2(t1)}&&P.y<4.4)shellDoor=true;}`).join('\n')}
       if(shellOn||shellDoor){
        vec3 shellC=vec3(.956,.949,.922)*(.981+.04*texture2D(grain,vec2(P.x*.731+P.z*.682,P.y)*.218).r);
        base=shellDoor?mix(vec3(.454,.476,.483),shellC,smoothstep(.56,.68,dot(base,vec3(.3333)))):shellC;
       }
      }`
// 材質の差し替え。近景（3-）と離れて見る軽い形（2-）の両方。
register('domeShell',shellCode);register('domeRest',restCode)
// 付属棟の屋根の頂点を0.24m下げる。目隠しの板の上端（6.5m）とドームには触れない。
export const lowered=(x,y,z)=>x>-298.7&&x<-292.2&&z>-245.4&&z<-204.6&&y>3.6&&y<4.02
const done=new WeakSet()
function lower(m){
 const p=m.geometry.attributes.position
 if(done.has(p))return
 done.add(p)
 let n=0
 for(let i=0;i<p.count;i++)if(lowered(p.getX(i),p.getY(i),p.getZ(i))){p.setY(i,p.getY(i)-.24);n++}
 if(n)p.needsUpdate=true
}
export function domeRest(meshes,light){
 let near=0
 for(const root of meshes)root.traverse(m=>{
  const mat=m.material,label=m.userData.label||''
  if(!/^[23]-/.test(label)||m.userData.group!==34||mat?.uniforms?.kind?.value!==0||mat.userData.domeRestC)return
  if(!coatable(mat)){if(/^3-34-0/.test(label))throw Error('ドームの付属棟の材質を確認');return}
  mat.userData.domeRestC=true
  lower(m)
  coat(mat,'domeRest',...(/^2-/.test(label)?['domeShell']:[]));near++
 })
 return near
}
// 東の壁の面のx。測量の面はわずかに折れている。
export const eastX=z=>z>-221?-292.749+(-205-z)*.00775:-292.625+(-221-z)*.0046
const WALL=0x61767c,PALE=0x84969a,UPPER=0xbfcbcc,EDGE=0x69798a,UNIT=0xd4dcdc,FAN=0x7e8a90,NE=0x9aa5a7
// 東の壁の部品: [名前, z南, z北, y下, y上, 壁からの出, 色]
export const EAST=[
 ['開口の上枠',-229.95,-238.75,2.74,2.84,.10,UPPER],
 ['開口の南の枠',-229.90,-230.02,.0,2.84,.10,UPPER],
 ['開口の北の枠',-238.64,-238.76,.0,2.84,.10,UPPER],
 ['開口の中の柱',-234.02,-234.18,.0,2.74,.06,PALE],
 ['開口の暗い面1',-232.6,-233.95,.75,2.74,.012,EDGE],
 ['開口の暗い面2',-236.3,-238.6,1.2,2.74,.012,EDGE],
 ['室外機',-234.45,-236.10,.95,2.42,.42,UNIT],
 ['室外機の台',-234.50,-236.05,.0,.95,.36,PALE],
]
// 北東の斜めの壁の部品: [名前, 南の角からの距離, 〃, y下, y上, 出, 色]
export const SLANT=[
 ['暗い四角',.42,1.32,1.42,2.52,.03,0x6b797d],
 ['隣の四角',1.32,2.16,1.42,2.52,.02,0x909c9e],
 ['縦の暗い帯',3.20,3.92,.0,3.56,.02,0x7c898e],
 ['縦の管の帯',4.00,4.45,.0,3.56,.05,0x87949a],
 ['上端の見切り',.02,6.05,3.54,3.64,.06,NE],
]
export function domeRestParts(scene,light,ground){
 const kit=workbench(scene,light,'ブルーオーシャン・ドームの付属棟の東側',-292.5,-222,60,ground)
 // 壁へ2cm食い込ませ、手前へ出を取る。
 const slab=(a,b,o,y1,y2,out,c)=>{const w=out+.02,k=(out-.02)/2;kit.strip([a[0]+o[0]*k,a[1]+o[1]*k],[b[0]+o[0]*k,b[1]+o[1]*k],y1,y2,w,c)}
 for(const [,s,n,y1,y2,out,c]of EAST)slab([eastX(s),s],[eastX(n),n],[1,0],y1,y2,out,c)
 // 室外機の丸い送風口（写真では北寄りに1つ）。
 const x=eastX(-235.4)+.42
 kit.pipe([x-.01,1.72,-235.55],[x+.012,1.72,-235.55],.40,FAN,'普通',28)
 kit.pipe([x+.005,1.72,-235.55],[x+.03,1.72,-235.55],.09,UNIT,'普通',16)
 for(const r of [.18,.29,.40])for(let j=0;j<24;j++){
  const a=j/24*Math.PI*2,b=(j+1)/24*Math.PI*2
  kit.pipe([x+.022,1.72+r*Math.sin(a),-235.55+r*Math.cos(a)],[x+.022,1.72+r*Math.sin(b),-235.55+r*Math.cos(b)],.006,UNIT,'普通',6)
 }
 // 張り出しの屋根の縁。
 for(const [n,s,y]of [[-229.9,-227.9,2.70],[-227.9,-225.87,3.08]])kit.strip([-291.42,n],[-291.42,s],y-.10,y+.03,.05,0xe6eeee)
 // 斜めの壁。
 const L=Math.hypot(2.7,5.5),d=[-2.7/L,-5.5/L],o=[-d[1],d[0]],at=u=>[-292.5+d[0]*u+o[0]*.05,-239.4+d[1]*u+o[1]*.05]
 for(const [,a,b,y1,y2,out,c]of SLANT)slab(at(a),at(b),o,y1,y2,out,c)
 return kit.end()
}
