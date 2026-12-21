// 背面の2段の窓、配管とサービス戸。3-52-0を面ごとに正対させ、点群の非反射部と照合。
import {parts27} from './kuwait-parts.js'
export function service27(meshes,light,base){
 const {face,beam,box,finish}=parts27(meshes,light,base)
 const frame=[.63,.657,.672],dark=[.14,.15,.166],pipe=[.22,.22,.23],shade=[.075,.102,.13]
 const glass=[]
 for(const [x,w] of [[-8.28,1.74],[-5.32,1.74],[-1.68,1.73],[1.85,1.74],[5.14,1.02]]){
  for(const y of [5.36,8.41]){
   const h=1.11
   box(shade,x,y,-32.266,w,h,.02)
   for(const s of [-1,1]){
    box(frame,x+s*w*.5,y,-32.318,.05,h+.06,.14)
    box(frame,x,y+s*h*.5,-32.321,w,.046,.14)
   }
   if(w>1.1)box(frame,x,y,-32.332,.038,h,.061)
   if(y<6&&x>-3&&w>1.1)box(frame,x,y-.06,-32.339,w,.028,.054)
   glass.push([x,y,w,h])
   if(y>8&&Math.abs(x)<2){
    for(let j=0;j<2;j++){
     box(pipe,x,y+.85+j*.56,-32.29,w,.53,.06)
     for(let k=0;k<7;k++)box(frame,x,y+.64+j*.56+k*.07,-32.34,w,.022,.08)
    }
   }
  }
 }
 for(let j=0;j<5;j++){
  const x=5.82+j*.32,y=3.5+j*.22
  beam(pipe,[x,10-j*.22,-32.43],[x,y,-32.43],.096,9)
  const u=j<2?3.18+j*.19:6.65+j*.24
  beam(pipe,[x,y,-32.43],[u,y,-32.43],.097,9)
  beam(pipe,[u,y,-32.43],[u,j<2?2.68:.02,-32.43],.097,9)
  for(const h of [5.3,7.3,9.04])box(dark,x,h,-32.39,.23,.046,.27)
 }
 for(const [x,w]of [[-11.27,1.68],[1.83,1.82],[4.95,1]]){
  box(pipe,x,1.55,-32.302,w,2.51,.093)
  box(x>4?dark:frame,x,1.55,-32.356,w-.11,2.36,.064)
  if(w>1.25)box(pipe,x,1.55,-32.4,.02,2.34,.021)
  box(dark,x+.09,1.22,-32.419,.045,.29,.061)
 }
 for(const [d,w] of [[-26.86,1.13],[-24.18,1.71],[-19.58,1.14],[-5.83,1.12],[5.56,1.12],[13.6,1.69],[19.6,1.67],[22,1.66]]){
  box(pipe,13.572,1.55,d,.076,2.46,w)
  box(frame,13.616,1.55,d,.064,2.34,w-.097)
  if(w>1.4)box(pipe,13.656,1.55,d-.19,.02,2.33,.02)
  box(dark,13.68,1.29,d+.24,.054,.22,.046)
  for(const y of [.57,2.43])box(dark,13.663,y,d-w/2+.095,.032,.09,.133)
 }
 // 3-52-0 既設ガラス手摺の不透明な内外面を外し、上下の小口を残す。
 const {index,attributes:{venue}}=base.geometry
 const panes=[7819,7820,7821,7822,7823,7824,7825,7826]
 const rail=panes.every(j=>venue.getX(index.array[3*j])===65)
 const a=d=>6.83-Math.max(0,d-12.4)*.23518
 if(rail){
  for(const j of panes)index.array[3*j+1]=index.array[3*j+2]=index.array[3*j]
  index.needsUpdate=true
  for(const [d,e,n]of [[0,12.4,11],[12.4,33.31,18]]){
   for(const h of [0,1.05])beam(frame,[13.32,a(d)+h,d],[13.32,a(e)+h,e],.031)
   for(let j=0;j<=n;j++){
    const u=d+(e-d)*j/n
    box(pipe,13.321,a(u)+.526,u,.066,1.065,.026)
   }
  }
 }
 finish('裏手の設備と建具・側面手摺',80,`
 rgb=col*(.565+diffuse*.307+.064*glint)*mix(vec3(1.),vec3(.225,.235,.283),late);
 `)
 for(const [x,y,w,h]of glass)face(frame,[x-w/2,y-h/2,-32.314],[x-w/2,y+h/2,-32.314],[x+w/2,y+h/2,-32.314],[x+w/2,y-h/2,-32.314])
 if(rail)for(const [d,e]of [[0,12.4],[12.4,33.31]])
  face(frame,[13.32,a(d),d],[13.32,a(d)+1.05,d],[13.32,a(e)+1.05,e],[13.32,a(e),e])
 finish('窓と手摺のガラス',80,glass27,true)
}
export const glass27=`
 vec3 R27=reflect(-V,N);
 float air27=smoothstep(-.08,.12,R27.y);
 vec3 reflection27=mix(vec3(.34,.31,.287)*mix(1.,.24,late),atmosphere(normalize(vec3(R27.x,abs(R27.y),R27.z))),air27);
 rgb=mix(col*vec3(.31,.42,.46),reflection27,.59+.37*glint);
 opacity=.216+.529*glint;
`
