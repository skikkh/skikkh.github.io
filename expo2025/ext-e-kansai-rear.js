// 関西パビリオンの裏の黒い棟（1-5の北側）、北隣の「OSAKA」の倉庫（1-3）、XD HALL（1-2）の西・北・東の壁の細部。
// 位置は、リングの上の協会の360度実写（749番、RU-in25）の角5点から立ち位置を解いて測り、元の立体模型の側面の写真（会期前の空撮）と照らした。
// 西の面は、正面から写る地上の360度実写（690番、RL-out22）で壁の両角と高さから立ち位置を解いて測り直した（残差は画像上で1画素前後）。
// 08件目は、この黒い棟の窓を北隣の白い倉庫に付け、黒い棟を白く塗っていた。
import {metalMaterial,finish} from './ext-w-metal.js'
import * as T from './lib/three.module.min.js'
const PITCH=.15,DARK=[.172,.160,.160],TRIM=[.10,.095,.095],SASH=[.030,.030,.032],GLASS=[.085,.095,.105],BLIND=[.50,.515,.52]
// 面: 外から見て左の下の角、右の下の角。
const side=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];return {a,d,n:[-d[1],d[0]],l}}
const at=(f,u,y,q)=>[f.a[0]+f.d[0]*u+f.n[0]*q,y,f.a[1]+f.d[1]*u+f.n[1]*q]
const westFace=side([284.6,-248.2],[281.2,-236.85]),northFace=side([321.4,-237.2],[284.6,-248.2]),southFace=side([281.8,-236.7],[303.2,-241.9]),corner=side([281.2,-236.87],[281.8,-236.7])
function box(put,f,rgb,l,r,b,t,e,d=0){
 const w=(u,y,q)=>at(f,u,y,q+.03)
 put([w(l,b,e),w(r,b,e),w(r,t,e),w(l,t,e)],rgb)
 put([w(l,b,d),w(l,b,e),w(l,t,e),w(l,t,d)],rgb.map(c=>c*.9));put([w(r,b,e),w(r,b,d),w(r,t,d),w(r,t,e)],rgb.map(c=>c*.9))
 put([w(l,t,e),w(r,t,e),w(r,t,d),w(l,t,d)],rgb);put([w(l,b,d),w(r,b,d),w(r,b,e),w(l,b,e)],rgb.map(c=>c*.6))
}
// 引き違いの窓。片側だけ白い日よけが下りて見える（749番）。white は白く見える側（0=左、1=右、-1=どちらも暗い）。
function window(put,f,l,r,b,t,white,sash=SASH){
 const w=.06,m=(l+r)/2
 box(put,f,sash,l,r,b,b+w,.05);box(put,f,sash,l,r,t-w,t,.05);box(put,f,sash,l,l+w,b+w,t-w,.05);box(put,f,sash,r-w,r,b+w,t-w,.05);box(put,f,sash,m-.035,m+.035,b+w,t-w,.04)
 for(const [i,p,q]of [[0,l+w,m-.035],[1,m+.035,r-w]])put([at(f,p,b+w,.045),at(f,q,b+w,.045),at(f,q,t-w,.045),at(f,p,t-w,.045)],i===white?BLIND:GLASS)
}
// 平らな壁。元の棟の三角形は大きく、色の境をまたぐので使わず、同じ外形の四角で張り直す（高さは元の模型の外形）。
const PAPER=[.71,.735,.79]
const wall=(tri,f,rgb,l,r,b,t,rib)=>{
 const q=[[l,b],[r,b],[r,t],[l,t]],p=q.map(([u,y])=>at(f,u,y,.03)),u=rib?q.map(([k])=>k/PITCH):null
 for(const k of [[0,1,2],[0,2,3]])tri(k.map(i=>p[i]),rgb,u&&k.map(i=>u[i]))
}
export function kansaiRear(light,far){
 const P=[],C=[],U=[]
 const tri=(q,rgb,u)=>{q.forEach((p,i)=>{P.push(...p);C.push(...rgb);U.push(u?u[i]:0,u?finish.rib:finish.paint)})}
 const put=(q,rgb)=>{for(let k=2;k<q.length;k++)tri([q[0],q[k-1],q[k]],rgb)}
 // 実写 RL-out22 の約35m先では、同じ画面の手前の棟の折り目は見えるのに、この棟は平らな板で、横の継ぎ目が2本だけ。
 wall(tri,westFace,DARK,0,westFace.l,0,10.15);wall(tri,southFace,DARK,0,southFace.l,5.4,10.1);wall(tri,corner,DARK,0,corner.l,5.4,10.15)
 wall(tri,northFace,DARK,0,18.8,0,5.8);wall(tri,northFace,DARK,18.8,northFace.l,0,10.1)
 wall(tri,storeW,PAPER,0,storeW.l,0,7.7);wall(tri,storeN,PAPER,0,storeN.l,0,7.7);wall(tri,storeE,PAPER,0,storeE.l,0,7.7)
 wall(tri,hallW,PAPER,0,hallW.l-.6,0,9.9);wall(tri,hallE,PAPER,0,hallE.l,0,11.5);wall(tri,hallN,PAPER,0,hallN.l-.5,0,11.5)
 if(!far)details(put)
 whiteDetails(put)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,metalMaterial(light,{pitch:PITCH,depth:.012,mouth:.225,floor:.175}))
 m.name='関西パビリオン 裏の黒い棟と白い倉庫';m.userData.group=1
 return m
}
function details(put){
 // 西面（管理用の車路の側）。W() へ渡す値は南の角（白い壁との境）からの距離。
 // 正面から写る RL-out22 で測り直した（749番から解いた前の値は、約0.8m北へずれていた）。
 const L=westFace.l,W=u=>L-u,LAMP=[.55,.56,.57],NOTE=[.62,.63,.64]
 for(const [r,l,b,t,w]of [[3.52,5.24,7.61,9.0,1],[1.33,3.09,7.6,9.05,0],[5.69,7.44,4.42,5.79,0],[3.53,5.27,4.4,5.8,1],[1.36,3.09,4.41,5.8,1]])window(put,westFace,W(l),W(r),b,t,w)
 for(const u of [7.05,6.1,5.06,3.92])box(put,westFace,LAMP,W(u)-.07,W(u)+.07,5.89,6.04,.12)
 for(const u of [7.07,5.05,3.93])box(put,westFace,LAMP,W(u)-.06,W(u)+.06,2.76,2.89,.1)
 box(put,westFace,LAMP,W(2.4),W(2.2),2.34,2.54,.2)
 for(const y of [3.43,6.5])box(put,westFace,TRIM,0,L,y-.012,y+.012,.006)
 // 樋、扉と札、設備の箱、奥の戸口と庇。
 box(put,westFace,TRIM,W(1.12),W(1.07),.02,5.68,.05);box(put,westFace,NOTE,W(1.65),W(1.28),5.77,5.83,.12);box(put,westFace,TRIM,W(3.03),W(1.1),2.02,2.06,.03)
 box(put,westFace,[.13,.13,.135],W(2.2),W(1.17),.02,2.0,.02);box(put,westFace,NOTE,W(1.87),W(1.43),1.37,1.82,.028)
 box(put,westFace,TRIM,W(8.02),W(5.74),2.24,2.32,.9);box(put,westFace,[.05,.05,.053],W(7.27),W(5.8),.02,2.15,.015)
 box(put,westFace,NOTE,W(6.59),W(6.1),1.38,1.86,.024);box(put,westFace,NOTE,W(7.6),W(7.28),1.36,1.61,.02);box(put,westFace,NOTE,W(7.6),W(7.28),1.02,1.27,.02)
 box(put,westFace,[.60,.61,.62],W(4.35),W(3.32),.08,1.67,.65,.12)
 // 北面。窓は空撮の写真から。ぼやけているため位置は±0.4m。
 const N=northFace.l,E=u=>N-u
 for(const [r,l,b,t]of [[9.6,10.9,8.05,9.4],[13,14.4,8.05,9.4],[10.3,11.7,4.8,6.05],[13,14.4,4.8,6.05]])window(put,northFace,E(l),E(r),b,t,0)
 // 角の見切り、上端の笠木、足元のコンクリート。
 for(const [f,l,h]of [[westFace,L,10.02],[northFace,N,5.75]]){
  box(put,f,[.42,.42,.41],0,l,-.02,.12,.03)
  box(put,f,TRIM,l-.09,l+.012,.12,h,.012);box(put,f,TRIM,-.012,.09,.12,f===westFace?10.0:5.75,.012)
 }
}
// 白い倉庫と XD HALL の細部。put は ext-kansai-side.js の白い壁と同じ材質へ積む。
const storeS=side([286.26,-253.45],[317.8,-244.0])
const storeW=side([292.27,-273.54],[286.26,-253.45]),storeN=side([323.8,-264.1],[292.27,-273.54])
const hallW=side([329.9,-274.7],[322,-248.1]),hallE=side([337.9,-243.4],[345.8,-270]),hallN=side([345.8,-270],[329.9,-274.7]),storeE=side([317.8,-244],[323.8,-264.1])
// 関西パビリオンの白い西の壁。u は北の端（黒い棟との境）から南へ。RL-out22 の正面と 749番の上から。
const whiteW=side([281.2,-236.85],[275.07,-216.33])
// ext-kansai-side.js の白い壁と同じ材質へ積む（この材質の明るさの補正を扉にも効かせ、壁と同じ白にそろえる）。
export function westDoors(put){
 const box1=(rgb,l,r,b,t,e,d)=>box(put,whiteW,rgb,l,r,b,t,e,d),leaf=[.695,.72,.775],line=[.50,.515,.55],lid=[.66,.685,.735]
 // 小さい扉と庇、両開きの大きい扉と庇。
 box1(leaf,.17,.95,.04,2.13,.02);for(const u of [.13,.95])box1(line,u,u+.025,.04,2.15,.03);box1(line,.13,.975,2.13,2.155,.03);box1(line,.84,.88,.95,1.1,.06);box1(lid,-.1,1.16,2.2,2.28,.55)
 box1(leaf,2.05,4.52,.03,2.91,.02);for(const u of [2.03,3.27,4.52])box1(line,u,u+.02,.03,2.92,.03);for(const u of [3.2,3.35])box1(line,u,u+.035,.95,1.12,.06);box1(lid,1.74,4.64,2.95,3.03,.9)
 for(const y of [.4,1.5,2.5])for(const u of [2.03,4.52])box1(line,u-.03,u+.05,y,y+.14,.04)
 box1([.50,.51,.54],3.62,4.2,.9,1.02,.03)
 // 黒い片開き扉。白い字は読めないので入れない。
 box1([.045,.04,.04],9.62,10.48,.02,1.98,.05);box1([.13,.095,.09],9.68,10.42,.04,1.92,.056);box1(line,9.72,9.76,.92,1.05,.1)
 // 角の灯具から庇へ垂れる電線と、大きい扉の右を下りる管。
 box1(leaf,-.43,-.12,3.32,3.55,.2)
 const wire=[[-.12,3.44],[.3,3.22],[.8,3.05],[1.3,2.98],[1.8,2.98]]
 wire.slice(1).forEach(([u,y],i)=>{const [p,q]=wire[i];put([at(whiteW,p,q-.02,.07),at(whiteW,u,y-.02,.07),at(whiteW,u,y+.02,.07),at(whiteW,p,q+.02,.07)],line)})
 box1(line,4.6,4.66,.03,2.95,.08);box1(line,4.55,4.71,1.2,1.5,.12)
 box1([.69,.715,.77],15.6,15.8,2.7,5.1,.012)
}
function whiteDetails(put){
 const sash=[.42,.43,.44]
 // 倉庫の西。上の窓、下の細い窓、戸口の囲い。
 window(put,storeW,9.7,11.4,5.2,6.9,-1,sash);window(put,storeW,9.7,11.4,2.75,3.4,-1,sash)
 box(put,storeW,[.60,.615,.63],9.45,11.6,0,2.4,1.1);box(put,storeW,[.30,.31,.32],10.05,11,.03,2.05,1.115)
 // 倉庫の南の茶色の面。黒い棟との間に見える西の端だけ（749番）。上下2段の窓と投光器。
 window(put,storeS,.28,2.22,.7,2.92,-1,sash);box(put,storeS,sash,.34,2.16,1.93,2.0,.045);box(put,storeS,[.62,.63,.65],1.12,1.52,6.35,6.75,.25)
 // 倉庫の北。窓は幅1.75mの並び。u は東から。
 const l=storeN.l
 for(const [b,t,us]of [[5.4,7.06,[23.6,25.35,9.3,11.05,12.8,.3,2.05]],[1.45,3.1,[23.6,25.35,18.2,19.95,9.3,11.05,12.8,14.55,.3,2.05,3.8]]])for(const u of us)window(put,storeN,l-u-1.7,l-u,b,t,-1,sash)
 // XD HALL。目地、換気口、屋根の波の端、樋。
 for(const [f,vents]of [[hallW,[[1,2.5,8]]],[hallE,[[1.4,3.2,4.5],[25.2,26.7,7.7]]]]){
  for(let k=1;k<4;k++)box(put,f,[.52,.54,.58],f.l*k/4-.02,f.l*k/4+.02,.1,9.4,.008)
  for(const [a,b,y]of vents)box(put,f,[.22,.23,.24],a,b,y-.18,y+.18,.03)
  for(let u=.3;u<f.l-.3;u+=.55)box(put,f,[.30,.31,.34],u,u+.3,(f===hallW?9.9:11.5)-.48,(f===hallW?9.9:11.5)-.22,.014)
 }
 box(put,hallN,[.36,.37,.39],.78,.92,.1,6.7,.12)
}
// 張り直す面に載った三角形か。XD HALL の南の正面は xd-hall.js が作る。
const rebuilt=[westFace,northFace,southFace,corner,storeW,storeN,storeE,hallW,hallE,hallN]
export const rearWall=(t,nx,nz)=>rebuilt.some(f=>nx*f.n[0]+nz*f.n[1]>.93&&t.every(p=>{const x=p[0]-f.a[0],z=p[2]-f.a[1],u=x*f.d[0]+z*f.d[1],q=x*f.n[0]+z*f.n[1];return u>-.35&&u<f.l+.35&&Math.abs(q)<.45&&(f!==southFace&&f!==corner||p[1]>5.2)}))
