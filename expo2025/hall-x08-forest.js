// X08 森の集会所（棟50）の室内。旧校舎の木柱と亜鉛めっきの鉄骨、赤いラチス梁、木の椅子と大型画面。
// 外装は event-walls.js で組み立て、内側に開いた入口の硝子に通行判定を合わせる。
import * as T from './lib/three.module.min.js'
import {K,builder,plates,materials,displayMaterial} from './hall-x08-kit.js'
import {fixedPrint} from './static-memory.js'

// r は南向き、q は西向き。室は r4.14〜17.01 × q3.66〜11.06。柱間1.82m（動線図8頁と既存の西面7区画）。
const c=.20116687880864817,s=.9795569850041327,r0=-35.31530732178766,q0=20.350477649096423
export const place=(r,y,q)=>[(r+r0)*c-(q+q0)*s,y,(r+r0)*s+(q+q0)*c]
export const local=(x,z)=>[x*c+z*s-r0,z*c-x*s-q0]
const FLOOR=.02,axes=[4.2,6.02,7.84,9.66,11.48,13.31,15.13,16.95],north=[4.3,5.55,7.4,9.2]
const zinc=[.44,.465,.475],red=[.20,.040,.028],old=[.27,.185,.115],dim=[.17,.105,.066],oak=[.44,.165,.050],white=[.60,.61,.58]

// 椅子の置き方は写真の列（画面へ向けた6列、壁側と中央寄りに通り道）。わずかな乱れは固定値。
export const chairs=[]
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 if(i===5&&j===5)continue
 const a=Math.sin(i*12.9+j*78.2)*.5,b=Math.sin(i*39.3+j*11.1)*.5
 chairs.push([6.9+i*1.04+a*.16,4.95+j*.86+b*.12,a*.22])
}
function chair(){
 const b=builder((u,y,d)=>[u,y,d]),{box,beam,tube}=b
 for(const d of [-.17,.17]){
  box(K.timber,oak,-.20,.20,0,.04,d-.02,d+.02,.2)
  beam(K.timber,oak,[.17,.03,d],[.215,.79,d],.032,.045,1.2);box(K.timber,oak,-.165,-.125,.03,.41,d-.016,d+.016,1.4)
  box(K.timber,oak,-.16,.19,.365,.405,d-.014,d+.014,.3)
 }
 box(K.timber,oak.map(x=>x*1.08),-.20,.165,.41,.432,-.19,.19,.5)
 box(K.timber,oak,.198,.216,.66,.775,-.155,.155,2.3)
 tube(K.steel,[.5,.36,.10],[-.02,.10,-.17],[-.02,.10,.17],.008,6)
 return b.geometry()
}

function room(b,pl){
 const {face,box,beam,tube}=b
 face(K.slab,[.46,.455,.435],[[4.16,FLOOR,3.68],[16.99,FLOOR,3.68],[16.99,FLOOR,11.0],[4.16,FLOOR,11.0]])
 // 柱。古い木柱の内側に鉄骨を抱かせる。
 for(const r of axes)for(const [q,e] of [[3.86,1],[10.82,-1]]){
  const o=q-e*.13
  if(e>0)box(K.timber,dim,r-.06,r+.06,FLOOR,7.95,o-.06,o+.05,1.1+r*.03%1)
  for(const x of [-.065,.055])box(K.steel,zinc,r+x,r+x+.010,FLOOR,3.93,q-.08,q+.08)
  box(K.steel,zinc,r-.055,r+.055,FLOOR,3.93,q-.005,q+.005)
 }
 for(const q of north){
  for(const x of [-.075,.065])box(K.steel,zinc,4.20,4.36,FLOOR,3.93,q+x,q+x+.010)
  box(K.steel,zinc,4.275,4.285,FLOOR,3.93,q-.065,q+.065)
 }
 // 鉄骨の横架材と足元の枠
 for(const [q,e] of [[3.78,3.94],[10.74,10.9]]){box(K.steel,zinc,4.2,16.95,3.73,3.93,q,e);box(K.steel,zinc,4.2,16.95,FLOOR,FLOOR+.10,q+.02,e-.02)}
 box(K.steel,zinc,4.2,4.36,3.73,3.93,3.8,10.9);box(K.steel,zinc,4.2,4.34,FLOOR,FLOOR+.10,3.8,10.9)
 // 東側の古い引違い窓。下は白い板、上は細かい桟。
 for(let i=0;i<axes.length-1;i++){
  const a=axes[i]+.07,z=axes[i+1]-.07,q=3.70
  for(const [y,t] of [[.80,.90],[1.58,1.67],[2.70,2.80],[3.56,3.66],[4.42,4.52],[5.12,5.19],[6.02,6.12],[6.74,6.80],[7.5,7.6]])box(K.timber,old,a,z,y,t,q-.03,q+.05,.2+i*.09)
  for(const [y,t] of [[.90,1.58],[4.52,5.12]])box(K.frost,white,a,z,y,t,q-.01,q+.012)
  for(const [y,t] of [[1.67,2.70],[5.19,6.02],[6.12,6.74],[6.80,7.5]])for(let j=0;j<=5;j++){const r=a+(z-a)*j/5;box(K.timber,old,r-.013,r+.013,y,t,q-.012,q+.024,1.3)}
 }
 // 赤いラチス梁。上に古い木の梁、束を添える。下端に線状の灯り。
 const p=3.98,t=10.7,low=3.93,high=4.47
 for(const r of axes.slice(1,-1)){
  for(const x of [-.055,.015]){box(K.red,red,r+x,r+x+.04,low,low+.075,p,t);box(K.red,red,r+x,r+x+.04,high-.075,high,p,t)}
  const n=16;for(let i=0;i<n;i++){const u=p+(t-p)*i/n,v=p+(t-p)*(i+1)/n;beam(K.red,red,[r,i%2?high-.04:low+.04,u],[r,i%2?low+.04:high-.04,v],.05,.045)}
  box(K.timber,dim,r-.065,r+.065,high+.01,high+.20,p-.2,t+.2,2.3)
  for(const q of [5.5,7.36,9.22])box(K.timber,old,r-.085,r+.085,low-.08,high+.36,q-.075,q+.075,1.4)
  for(const [e,f] of [[4.3,7.1],[7.6,10.4]]){box(K.lamp,[1.5,1.32,1.02],r-.02,r+.02,low-.035,low-.012,e,f);box(K.steel,[.62,.62,.6],r-.03,r+.03,low-.012,low,e,f)}
 }
 // 屋根裏。合板の下地に木の垂木と赤い母屋、細い筋かい。
 const roof=q=>q>6.04?8.70-(q-6.04)*.2391:8.70-(6.04-q)*.2395
 for(const [e,f] of [[3.7,6.04],[6.04,11.0]]){
  const y=q=>roof(q)-.10
  face(K.plaster,[.56,.43,.265],[[4.18,y(e),e],[16.97,y(e),e],[16.97,y(f),f],[4.18,y(f),f]])
  for(let r=4.2;r<17;r+=.607)beam(K.timber,old,[r,y(e)-.05,e],[r,y(f)-.05,f],.045,.09,2.1+r*.07%.8)
  for(let q=e+.35;q<f;q+=.92)for(const x of [-.025,.012])box(K.red,red,4.2,16.95,y(q)-.20,y(q)-.105,q+x,q+x+.014)
  for(let i=1;i<6;i+=2)for(const [m,n] of [[axes[i],axes[i+1]],[axes[i+1],axes[i]]])tube(K.red,red,[m,y(e)-.22,e+.1],[n,y(f)-.22,f-.1],.012,5)
 }
 for(const r of axes.slice(1,-1)){beam(K.timber,dim,[r,high+.3,6.04],[r,roof(6.04)-.2,6.04],.13,.13,1.2);for(const q of [4.9,7.4,8.9])beam(K.timber,dim,[r,high+.2,q],[r,roof(q)-.2,q],.10,.10,1.5)}
 // 北の硝子の前のキャスター台付き大型画面と、脇の案内、柱形の音響
 {
  const r=5.05,q=6.45,y=1.14
  box(K.black,[.014,.014,.015],r-.03,r+.03,y,y+1.12,q-.97,q+.97)
  pl.add(3,[[r+.032,y+.02,q+.95],[r+.032,y+.02,q-.95],[r+.032,y+1.10,q-.95],[r+.032,y+1.10,q+.95]],[0,0,960,540],1024)
  box(K.black,[.02,.02,.021],r-.09,r-.02,FLOOR+.10,y+.1,q-.20,q+.20)
  for(const e of [-.42,.42]){beam(K.black,[.035,.035,.036],[r-.30,FLOOR+.09,q+e*.8],[r+.42,FLOOR+.09,q+e],.05,.045);for(const x of [-.30,.42])tube(K.black,[.02,.02,.02],[r+x,FLOOR+.035,q+e*(x<0?.8:1)-.018],[r+x,FLOOR+.035,q+e*(x<0?.8:1)+.018],.035,10)}
  box(K.black,[.035,.035,.036],r-.12,r-.06,FLOOR+.07,FLOOR+.12,q-.4,q+.4)
  tube(K.steel,[.6,.6,.59],[5.0,FLOOR,4.95],[5.0,FLOOR+.018,4.95],.14,16);tube(K.steel,[.6,.6,.59],[5.0,FLOOR,4.95],[5.0,1.16,4.95],.010,6)
  box(K.timber,[.35,.26,.16],4.985,5.0,1.14,1.40,4.86,5.04);pl.add(1,[[5.004,1.155,5.025],[5.004,1.155,4.875],[5.004,1.385,4.875],[5.004,1.385,5.025]],[0,560,150,230],1024)
  box(K.black,[.016,.016,.017],5.35,5.72,FLOOR,FLOOR+.62,10.02,10.38);box(K.black,[.016,.016,.017],5.49,5.57,FLOOR+.62,FLOOR+2.02,10.16,10.24)
  box(K.black,[.016,.016,.017],4.62,4.92,FLOOR+.42,FLOOR+.68,4.35,4.68);for(const e of [4.38,4.65])box(K.black,[.02,.02,.02],4.64,4.66,FLOOR,FLOOR+.42,e-.01,e+.01)
 }
}
// 画面は、移築の記録映像に出る「窓の光が落ちた教室の床」を面だけで描き起こす。元の映像は使わない。
function picture(){
 const v=document.createElement('canvas');v.width=v.height=1024
 const g=v.getContext('2d');g.fillStyle='#050405';g.fillRect(0,0,1024,1024)
 g.fillStyle='#0d0a0b';g.fillRect(0,0,960,150)
 g.filter='blur(5px)'
 for(const [x,y,w,h,k,tone] of [[90,170,300,60,-70,'#7d4a44'],[430,165,280,55,-60,'#8d5850'],[210,280,250,105,120,'#a8655a'],[480,270,230,95,120,'#9a5b51'],[330,410,210,90,130,'#8a5048'],[560,400,190,80,120,'#74433d']]){
  g.fillStyle=tone;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-12);g.lineTo(x+w+k,y+h);g.lineTo(x+k,y+h+14);g.closePath();g.fill()
  g.fillStyle='#120b0b';g.fillRect(x+w/2+k/2-5,y-10,9,h+20)
 }
 g.filter='none'
 g.fillStyle='#ecebe2';g.fillRect(0,560,150,230);g.fillStyle='#6a6961'
 for(let i=0;i<6;i++)g.fillRect(24,610+i*22,i===0?70:i%2?100:88,2)
 const t=new T.CanvasTexture(v);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
 return fixedPrint(t)||t
}

const R=.17
const solids=[[4.9,5.5,5.4,7.45],[4.8,5.2,4.75,5.15],[5.35,5.72,10.02,10.38],[4.6,4.95,4.3,4.7]]
export function forestFloor(r,q,feet){
 if(r<3.9||r>18.4||q<3.4||q>11.3||feet>1.6||feet< -.6)return
 // 南の両開き戸（r17.0、q9.2〜10.9）だけが出入口。
 // 棟50の入口の木柱と両扉。足元の金具と通行半径を含む。
 if(r>15.94&&r<17.16&&((q>9.04&&q<9.434)||(q>10.740&&q<11.127)))return false
 if(r>16.6&&q>9.434&&q<10.74)return FLOOR
 if(r>17.25)return
 if(r<4.55||r>16.7||q<4.16||q>10.5)return false
 for(const [a,b,e,f] of solids)if(r>a-R&&r<b+R&&q>e-R&&q<f+R)return false
 for(const [a,b] of chairs)if(Math.abs(r-a)<.30&&Math.abs(q-b)<.28)return false
 return FLOOR
}
export function installHall({meshes,light}){
 const shared={show:{value:new T.Vector4(1,1,0,0)},screenTint:{value:new T.Vector3()},reel:{value:new T.Vector4(0,0,0,0)}}
 const {solid,glass}=materials(light,shared);glass.dispose()
 const plate=picture(),display=displayMaterial(light,{...shared,plate:{value:plate}})
 const b=builder(place),pl=plates(place);room(b,pl)
 const parts=[[b.geometry(),'X08 森の集会所の室内',solid],[pl.geometry(),'X08 森の集会所の画面',display]].map(([g,name,m])=>Object.assign(new T.Mesh(g,m),{name}))
 const seats=new T.InstancedMesh(chair(),solid,chairs.length);seats.name='X08 森の集会所の椅子';parts.push(seats)
 const M=new T.Matrix4(),turn=new T.Matrix4()
 chairs.forEach(([r,q,a],i)=>{const [x,y,z]=place(r,FLOOR,q);M.set(c,0,-s,x,0,1,0,y,s,0,c,z,0,0,0,1).multiply(turn.makeRotationY(a));seats.setMatrixAt(i,M)})
 seats.computeBoundingSphere()
 for(const m of parts){m.userData.group=50;meshes.push(m)}
 return {
  floor(x,z,eyeY){const [r,q]=local(x,z);return forestFloor(r,q,eyeY-1.67)},
  update(camera){const [r,q]=local(camera.position.x,camera.position.z),near=Math.hypot(Math.max(0,-r,r-23),Math.max(0,-q,q-12))<55;for(const m of parts)m.visible=near},
  dispose(){plate.dispose();seats.dispose()},
  stats:{parts}
 }
}
