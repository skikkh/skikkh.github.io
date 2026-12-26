// S20 ポーランド館の館内。受付、上り階段、2階の7展示、下り階段、創意の園、歴世、詩、ホール、ショップまでを一続きにする。
// レストランは館外の専用口から入る別区画で、展示側とは壁で分かれる。
import * as T from './lib/three.module.min.js'
import {at,back,UNIT,F1,F2,C1,C2,CLOUD,pts,rooms,oval,grow,inside as within,diner,C0} from './hall-s20-plan.js'
import {K,solidMaterial,clearMaterial,lighting,batch,seeded,side} from './hall-s20-kit.js'
import {lettering,botany,menus} from './hall-s20-print.js'
import {printMaterial,plantMaterial,sceneMaterial} from './hall-s20-screen.js'
import {lower,descent,dining,lowerLights} from './hall-s20-lower.js'
import {upper,upperLights} from './hall-s20-upper.js'
import {tone,mix} from './hall-s20-parts.js'
import {attachDetail} from './detail-assets.js'
import {walkway} from './hall-s20-walk.js'

export function installHall({meshes,light,mobile}){
 const src=meshes.find(m=>m.userData.label==='3-69-0')
 const cut=src?openings(src):0
 const lamp=lighting({...lowerLights,...upperLights})
 const make=()=>batch(lamp),s=make(),clear=make(),glow=make(),print=make(),art=make(),scene=make(),cloth=make(),menu=make()
 art.picture=make()
 const text=lettering(mobile),plants=botany(mobile),bills=menus(mobile),parts={s,clear,cloth,glow,ink:text.box,ink1:print,art,scene,mobile}
 lower(parts)
 descent({s,glow,print,ink:text.box,mobile})
 const spots=upper(parts)
 dining({s,clear,menu,bills:bills.box,mobile})
 fronts(s,clear)
 const own=[],add=(g,m,name,order=0)=>{const mesh=new T.Mesh(g,m);mesh.name='S20 館内 '+name;mesh.renderOrder=order;mesh.matrixAutoUpdate=false;meshes.push(mesh);own.push(mesh);return mesh}
 const zones=[]
 const spread=(b,m,name,order)=>{for(const {zone,geometry} of b.pieces(zoneOf)){const mesh=add(geometry,m,name+' '+zone,order);zones.push([mesh,zone])}}
 // 区画ごとに材質を複製しない。共通の解放処理は同じ材質の二度目のdisposeを無視できる。
 spread(s,solidMaterial(light),'造作')
 spread(scene,sceneMaterial(light,mobile),'投影')
 spread(art.picture,plantMaterial(light,plants,false),'図版')
 spread(print,printMaterial(light,text.map),'文字',2)
 spread(menu,printMaterial(light,bills.map),'品書き',2)
 spread(art,plantMaterial(light,plants,true),'植物の投影',3)
 spread(glow,clearMaterial(light,true),'灯のにじみ',3)
 const veil=clearMaterial(light)
 spread(cloth,veil,'投影の幕',1)
 spread(clear,veil,'硝子と鎖',4)
 // 柳のブラシ140本。向きを個別に持ち、木の面を軽く掃く。
 const brush=new T.InstancedMesh(willow(make(),mobile),solidMaterial(light),spots.length),M=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(0,1,0),N=new T.Vector3()
 brush.name='S20 館内 オーラ';brush.matrixAutoUpdate=false;brush.frustumCulled=true;meshes.push(brush);own.push(brush);zones.push([brush,'ellipse'])
  // 実写の市松の向き。最上段だけ、ほぼ垂直・斜め・横が混じる。
 const rest=spots.map(({i,j})=>(j===4?[3.12,2.72,2.95,-1.62,2.8,3.12,2.68][i%7]:(i+j)%2?-2.55:1.96)+(((i*7+j*13)%11)-5)*.018)
 const pose=t=>{
  spots.forEach(({p,n,i,j},k)=>{
   // 個々の間隔をずらす。動作の周期は実測していない推定値。
   const cycle=3.4+((i*5+j*3)%7)*.31,f=(t+((i*17+j*29)%23)*.37)%cycle,w=f<1.1?Math.sin(f/1.1*Math.PI*2)*(1-f/1.1):0
   const a=rest[k]+.24*w,c=Math.cos(a),q=Math.sin(a)
   N.set(n[0],0,n[1]);X.set(n[1],0,-n[0])
   M.set(X.x*c,-X.x*q,N.x,p[0], q,c,0,p[1], X.z*c,-X.z*q,N.z,p[2], 0,0,0,1)
   brush.setMatrixAt(k,M)
  })
  brush.instanceMatrix.needsUpdate=true
 }
 pose(0);brush.computeBoundingSphere()
 const way=walkway(),centre=at(1070,560),table=at(290,420)
 let done=false,shown=''
 return {
  floor:way.floor,
  update(camera,seconds){
   if(done)return
   const p=camera.position,d=Math.hypot(p.x-centre[0],p.z-centre[1])
   const [X,Y]=back(p.x,p.z),inside=way.footprint(X,Y),high=p.y>F2+.9,middle=p.y>F1+2.05
   const state=way.diner(X,Y)&&p.y<3.3?'d':inside?(high?'u':middle?'m':'l')+(X>1480?'e':X<1010&&Y>540?'w':'c'):d<26?'near':Math.hypot(p.x-table[0],p.z-table[1])<24?'west':'far'
   if(state!==shown){
    shown=state
    const view=sight(state)
    for(const [mesh,zone] of zones)mesh.visible=view.has(zone)
   }
   if(brush.visible&&inside&&p.y>F1+3)pose(seconds)
  },
  dispose(){
   if(done)return
   done=true;text.map.dispose();plants.dispose();bills.map.dispose();brush.dispose?.()
   for(const m of own)m.visible=false
  },
  cut,spots:spots.length
 }
}
// 区画。上下の吹抜けと窓越しに見える区画だけを残す。部屋の縁を壁の厚みだけ広げて判定する。
const field={
 garden:grow(rooms.lower[2],16),entry:grow(pts('504,121 715,225 682,350 679,400 685,465 699,516 733,583 567,706 494,618 444,507 431,450 426,412 430,306 454,217'),18),
 descent:grow(pts('1551,400 1564,450 1573,500 1580,551 1580,618 1572,689 1553,727 1534,812 1612,838 1632,792 1651,723 1665,617 1664,564 1658,499 1650,456 1622,378'),12),
 dark:grow(rooms.upper[3],14),harvest:grow(rooms.upper[2],18),ellipse:grow(rooms.upper[1],16),
 ascent:pts('733,570 567,706 601,735 679,800 746,832 834,866 897,882 990,900 1000,769 926,712 870,690 810,652 780,600'),hall:oval(1.09,48)
}
// レストランの床壁と家具、奥の棚。館外の入口まわりの扉と札も含む。
const cafe=grow(diner.room,8),pantry=pts('100,560 140,546 208,668 165,692')
function zoneOf(x,y,z){
 const [X,Y]=back(x,z),at=k=>within(field[k],X,Y)
 if(y<3.3&&(within(cafe,X,Y)||X<462&&Y<178))return y<2.6&&within(pantry,X,Y)?'wares':'diner'
 if(at('descent')&&(y>C1+.4||Y<815||y<F1+2&&X>1545&&Y<838))return 'descent'
 if(y>C1+.42){
  for(const k of ['ascent','dark','harvest','ellipse'])if(at(k))return k
  if(X>1380&&Y<430)return 'east'
  return X>1190?'spirit':'cloud'
 }
 for(const k of ['hall','garden','entry'])if(at(k))return k
 // 店の薄い仕切り壁と床の端。展示側の造作はこの範囲にない。
 if(X<420&&Y<840&&y<3.3)return 'diner'
 if(X>560&&Y>560&&(X-700)<(Y-470)*1.35-((X>900)?(X-900)*1.2:0))return 'ascent'
 return X>1375&&Y<620||X>930&&Y<310?'hall':X>960&&Y>745?'ascent':'shop'
}
const all=['entry','ascent','descent','garden','shop','hall','harvest','dark','ellipse','east','spirit','cloud']
const views={
 // 店の中、館の中心からは遠いが店には近い西側。
 d:['diner','wares'],west:['entry','shop','harvest','cloud','diner','wares'],
 far:['entry','shop','harvest','cloud','diner'],near:['diner','wares','entry','ascent','shop','hall','garden','harvest','dark','cloud','east','descent'],
 lc:['entry','ascent','descent','garden','shop','hall','cloud','harvest','east'],lw:['entry','ascent','garden','shop','hall','cloud','spirit','harvest'],le:['descent','garden','shop','hall','east','spirit','entry','ascent'],
 mw:['descent','entry','ascent','cloud','spirit','shop','garden','harvest','dark'],mc:all,me:['descent','garden','east','spirit','shop','hall','ellipse'],
 uc:['ascent','descent','harvest','dark','ellipse','east','spirit','cloud','entry','shop','hall'],uw:['descent','entry','ascent','harvest','dark','cloud','spirit','ellipse','east'],ue:['descent','garden','ellipse','east','spirit','cloud','ascent','hall','harvest','shop']
}
const sets=Object.fromEntries(Object.entries(views).map(([k,v])=>[k,new Set(v)]))
const sight=k=>sets[k]||(sets.all??=new Set(all))
// 既存外装のガラスだけを抜く。番号と座標の両方が合う面に限る。
function openings(src){
 const {index,attributes:{position:p}}=src.geometry
 if(!index||index.count!==489147)return 0
 const I=index.array,groups=[
  [[189,190],.1,2.82,[495,101],[733,212]],[[848,849,850,851,852,853,854],.1,9.04,[495,101],[733,212]],
  [[101,102,103,104,105,106,842,843],.1,3.66,[784,127],[1019,295]],[[567,568],4.44,8.27,[784,127],[1019,295]],[[547,548],4.17,8.86,[1675,470],[1746,424]],
  // レストランの入口。上の看板帯と切文字、床の敷居は既存のまま残す。
  [[93,94,129,130,283,284],.1,2.80,[240,92],[452,179]]
 ]
 let count=0
 for(const [faces,lo,hi,a,b] of groups){
  const u=at(...a),v=at(...b),l=Math.hypot(v[0]-u[0],v[1]-u[1]),t=[(v[0]-u[0])/l,(v[1]-u[1])/l]
  for(const f of faces){
   let ok=true
   for(let k=0;k<3;k++){const i=I[f*3+k],x=p.getX(i)-u[0],y=p.getY(i),z=p.getZ(i)-u[1],e=x*t[0]+z*t[1];if(y<lo-.02||y>hi+.02||e< -.25||e>l+.25||Math.abs(x*t[1]-z*t[0])>.25)ok=false}
   if(ok&&I[f*3]!==I[f*3+1]){I[f*3+1]=I[f*3+2]=I[f*3];count++}
  }
 }
 if(count){
  const inner=clearLobby(src);count+=inner;index.needsUpdate=true
 }
 // 平らな暖色を重ねていた仮のガラスを、本物の室内を通すガラスへ置き換える。桟と切文字はそのまま。
 const old=src.getObjectByName('S20 入口ガラスの反射');if(old&&count)old.visible=false
 return count
}
// 平面図では、1階の西の前室に上階の外壁と組木は降りてこない。低い板を抜き、外壁は前室の天井より上だけに切り詰める。
const drum=pts('1019,295 1032,282 1049,267 1067,253 1086,240 1105,229 1125,218 1146,208 1167,200 1189,193 1211,187 1233,183 1255,181')
function clearLobby(src){
 const {index,attributes}=src.geometry,p=attributes.position,I=index.array,path=[[1000,312],...drum],n=side(path,[1080,180]),out=path.map((q,i)=>{const [x,z]=at(...q);return back(x+n[i][0]*1.06,z+n[i][1]*1.06)}),low=path.map((q,i)=>{const [x,z]=at(...q);return back(x-n[i][0]*.05,z-n[i][1]*.05)}),zone=[...low,...out.reverse()]
 const tall=[99,100,121,122,217,218,317,318,527,528,614,615,638,639,642,672,673,698,699,748,749,809,810],box=[at(1000,300),at(1262,90)],x0=box[0][0],x1=box[1][0],z0=box[1][1],z1=box[0][1]
 const keep=Object.fromEntries(Object.keys(attributes).map(k=>[k,[]]))
 let count=0
 const near=i=>{const [X,Y]=back(p.getX(i),p.getZ(i));return drum.some((q,k)=>k&&dist(X,Y,drum[k-1],q)<7)}
 // 三角形を決めた高さで切り、上側だけを同じ頂点属性で作り直す。
 const trim=(faces,TOP,near)=>{
  for(const f of faces){
   const v=[I[f*3],I[f*3+1],I[f*3+2]]
   if(v[0]===v[1]||!v.every(near))continue
   const corners=v.map(i=>Object.fromEntries(Object.entries(attributes).map(([k,a])=>[k,Array.from({length:a.itemSize},(_,c)=>a.array[(a.isInterleavedBufferAttribute?i*a.data.stride+a.offset:i*a.itemSize)+c])]))),poly=[]
   for(let k=0;k<3;k++){const a=corners[k],b=corners[(k+1)%3],ya=p.getY(v[k]),yb=p.getY(v[(k+1)%3]);if(ya>=TOP)poly.push(a);if((ya>=TOP)!==(yb>=TOP)){const t=(TOP-ya)/(yb-ya);poly.push(Object.fromEntries(Object.entries(a).map(([n,q])=>[n,q.map((w,c)=>w+t*(b[n][c]-w))])))}}
   for(let k=1;k+1<poly.length;k++)for(const q of [poly[0],poly[k],poly[k+1]])for(const [n,w] of Object.entries(q))keep[n].push(...w)
   I[f*3+1]=I[f*3+2]=I[f*3];count++
  }
 }
 trim(tall,3.3,near)
 // レストランの外デッキ側。1階のガラスだけを室内側の扉へ置き換え、上階の面は残す。
 trim([56,57],C0,i=>{const [X,Y]=back(p.getX(i),p.getZ(i));return dist(X,Y,[88,495],[173,479])<4})
 if(count){
  const g=new T.BufferGeometry()
  for(const [k,a] of Object.entries(attributes)){const c=a.array.constructor,whole=!(a.array instanceof Float32Array);g.setAttribute(k,new T.BufferAttribute(c.from(keep[k],v=>whole?Math.round(v):v),a.itemSize,a.normalized))}
  const wall=new T.Mesh(g,Array.isArray(src.material)?src.material[0]:src.material);wall.name='S20 前室の上に残す外壁';attachDetail(src,wall)
 }
 // 低い組木。全頂点が前室の天井高より下で、中心が外壁の外側1.06mまでの面だけ。
 for(let j=0;j<I.length;j+=3){
  const a=I[j],x=p.getX(a);if(x<x0||x>x1)continue
  const z=p.getZ(a);if(z<z0||z>z1)continue
  const b=I[j+1],c=I[j+2],top=Math.max(p.getY(a),p.getY(b),p.getY(c));if(top>3.72||top<.3||a===b)continue
  const [X,Y]=back((x+p.getX(b)+p.getX(c))/3,(z+p.getZ(b)+p.getZ(c))/3)
  if(X<1264&&within(zone,X,Y)){I[j+1]=I[j+2]=a;count++}
 }
 return count
}
const dist=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*t,y-a[1]-v*t)}
// 入口・ショップ・東窓のガラスと、営業中の開いた扉。
function fronts(s,clear){
 const pane=(a,b,y0,y1,room,p=.02,gap=0)=>{
  const u=at(...a),v=at(...b),l=Math.hypot(v[0]-u[0],v[1]-u[1]),n=[(v[1]-u[1])/l,-(v[0]-u[0])/l]
  clear.in(room);clear.quad([[u[0]+n[0]*gap,y0,u[1]+n[1]*gap],[v[0]+n[0]*gap,y0,v[1]+n[1]*gap],[v[0]+n[0]*gap,y1,v[1]+n[1]*gap],[u[0]+n[0]*gap,y1,u[1]+n[1]*gap]],[n[0],0,n[1]],[[0,0],[l,0],[l,1],[0,1]],{k:1,p,c:[1,1,1]})
  return {u,v,l,n,yaw:Math.atan2(n[0],n[1])}
 }
 // 扉は外へ約86度開く。平面図の円弧と写真の向きから置く。
 const leaf=(hinge,along,out,w,y1,room,open=1.5)=>{
  const c=Math.cos(open),q=Math.sin(open),d=[along[0]*c+out[0]*q,along[1]*c+out[1]*q],e=[hinge[0]+d[0]*w,hinge[1]+d[1]*w],m=[(hinge[0]+e[0])/2,(hinge[1]+e[1])/2],n=[d[1],-d[0]],yaw=Math.atan2(n[0],n[1])
  clear.in(room);clear.quad([[hinge[0],F1+.02,hinge[1]],[e[0],F1+.02,e[1]],[e[0],y1,e[1]],[hinge[0],y1,hinge[1]]],[n[0],0,n[1]],[[0,0],[w,0],[w,1],[0,1]],{k:1,p:.02,c:[1,1,1]})
  s.in(room)
  for(const r of [hinge,e])s.block([r[0],(F1+y1)/2,r[1]],[.055,y1-F1-.02,.05],tone.frame,{yaw})
  for(const [y,h] of [[F1+.07,.12],[y1-.05,.08]])s.block([m[0],y,m[1]],[w,h,.05],tone.frame,{yaw})
  for(const k of [-1,1])s.tube([e[0]-d[0]*.09+n[0]*.055*k,F1+.75,e[1]-d[1]*.09+n[1]*.055*k],[e[0]-d[0]*.09+n[0]*.055*k,F1+1.55,e[1]-d[1]*.09+n[1]*.055*k],.014,tone.steel,6)
 }
 // 入口：既存の桟（局所X 1.096・2.907・4.72m）に合わせる。
 {const X=-154.94,Z=63.85,c=.908837,q=.417151,point=u=>[X+c*u,Z+q*u],out=[q,-c],k=u=>back(...point(u))
  pane(k(.005),k(5.57),2.815,9.016,'harvest');pane(k(.005),k(1.06),F1,2.815,'entry');pane(k(4.75),k(5.57),F1,2.815,'entry')
  for(const [h,sign] of [[1.15,1],[2.853,-1],[2.961,1],[4.666,-1]])leaf(point(h).map((v,i)=>v+out[i]*.09),[c*sign,q*sign],out,.84,2.78,'entry')
  // ガラス線から室内の床・天井までの帯と、2階床の小口。
  const strip=pts('495,101 733,212 716,228 500,126')
  s.in('entry');s.level(strip,F1+.0005,1,tone.oak,{angle:1.05});s.level(strip,C1,-1,{k:K.plain,c:[.72,.5,.3]});s.in('harvest');s.level(strip,F2+.0005,1,tone.oak,{angle:1.12});s.level(strip,C2,-1,tone.ceiling)
  const a=point(.005),b=point(5.57);s.quad([[a[0]-out[0]*.03,C1,a[1]-out[1]*.03],[b[0]-out[0]*.03,C1,b[1]-out[1]*.03],[b[0]-out[0]*.03,F2,b[1]-out[1]*.03],[a[0]-out[0]*.03,F2,a[1]-out[1]*.03]],[out[0],0,out[1]],[[0,0],[5.5,0],[5.5,.7],[0,.7]],{k:K.plain,c:[.2,.16,.12]})
 }
 // ショップ：両脇の固定ガラスと2枚扉。
 {const a=[784,127],d=[947,244],p=[833,163],q=[901,211],yaw=(()=>{const u=at(...p),v=at(...q);return Math.atan2(v[1]-u[1],-(v[0]-u[0]))})()
  const g=pane(p,q,2.84,3.64,'shop');pane(a,p,F1,3.64,'shop');pane(q,d,F1,3.64,'shop');pane(a,[1019,295],4.45,8.27,'cloud')
  s.in('shop');for(const r of [a,p,q,d]){const [x,z]=at(...r);s.block([x,(F1+3.64)/2,z],[.07,3.64-F1,.11],tone.frame,{yaw:g.yaw})}
  {const u=at(...a),v=at(...d),l=Math.hypot(v[0]-u[0],v[1]-u[1]);for(const y of [2.83,3.62])s.block([(u[0]+v[0])/2,y,(u[1]+v[1])/2],[l,.07,.1],tone.frame,{yaw:g.yaw});for(const [r,e] of [[a,p],[q,d]]){const i=at(...r),j=at(...e);s.block([(i[0]+j[0])/2,F1+.04,(i[1]+j[1])/2],[Math.hypot(j[0]-i[0],j[1]-i[1]),.08,.1],tone.frame,{yaw:g.yaw})}}
  const u=at(...p),v=at(...q),l=Math.hypot(v[0]-u[0],v[1]-u[1]),t=[(v[0]-u[0])/l,(v[1]-u[1])/l]
  leaf(u.map((w,i)=>w+t[i]*.06+g.n[i]*.08),t,g.n,l/2-.08,2.78,'shop');leaf(v.map((w,i)=>w-t[i]*.06+g.n[i]*.08),t.map(w=>-w),g.n,l/2-.08,2.78,'shop')
  const strip=pts('784,127 1019,295 1003,326 790,148');s.level(pts('784,127 948,244 925,264 790,150'),F1+.0005,1,tone.oak,{angle:-.5});s.level(pts('784,127 948,244 925,264 790,150'),C1,-1,tone.ceiling)
  s.in('cloud');s.level(strip,F2+.0005,1,tone.oak,{angle:.16});s.level(strip,CLOUD,-1,tone.hammer)
  s.in('shop');s.wall([[947,244],[926,258],[910,284],[923,293]],F1,C1,[870,320],tone.white,{raw:true});s.wall([[1037,306],[1013,303],[1009,311]],F1,C1,[980,330],tone.white,{raw:true})
 }
 // レストラン：既存の上階の桟（ガラス線の端から1.71・3.54m）に合わせた2枚扉と両脇の固定ガラス。
 {const t=[.92798,.37261],out=[t[1],-t[0]],point=e=>[-160.37+t[0]*e,63.694+t[1]*e],k=e=>back(...point(e)),yaw=Math.atan2(out[0],out[1]),bar=(a,b,y,h,d=.1)=>{const m=point((a+b)/2);s.block([m[0],y,m[1]],[b-a,h,d],tone.frame,{yaw})}
  for(const [a,b] of [[.03,1.71],[3.54,4.85]])pane(k(a),k(b),F1,C0,'diner')
  s.in('diner')
  for(const e of [.03,1.71,3.54,4.85]){const m=point(e);s.block([m[0],(F1+C0)/2,m[1]],[.07,C0-F1,.11],tone.frame,{yaw})}
  bar(0,4.876,C0-.035,.07);bar(.03,1.71,F1+.04,.08);bar(3.54,4.85,F1+.04,.08)
  for(const [e,sign] of [[1.765,1],[3.485,-1]])leaf(point(e).map((v,i)=>v+out[i]*.08),t.map(v=>v*sign),out,.86,C0-.08,'diner')
 }
 // 外デッキ側：平面図どおり西の1枚が扉。来場者の出入りに使った記録を確認できないため、閉じた姿にする。
 {const a=at(88.5,495),b=at(173.5,479.3),l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-t[1],t[0]],yaw=Math.atan2(n[0],n[1]),point=e=>[a[0]+t[0]*e,a[1]+t[1]*e],HEAD=F1+2.03
  pane([88.5,495],[173.5,479.3],F1,C0,'diner')
  s.in('diner')
  for(const [e,w] of [[.03,.06],[.96,.08],[l-.03,.06]]){const m=point(e);s.block([m[0],(F1+C0)/2,m[1]],[w,C0-F1,.1],tone.frame,{yaw})}
  for(const [e0,e1,y,h,d] of [[0,l,C0-.03,.06,.1],[0,l,HEAD+.03,.06,.1],[.06,.92,F1+.07,.12,.06],[.06,.92,HEAD-.04,.08,.06],[1,l-.06,F1+.04,.08,.1]]){const m=point((e0+e1)/2);s.block([m[0],y,m[1]],[e1-e0,h,d],tone.frame,{yaw})}
  for(const e of [.095,.885]){const m=point(e);s.block([m[0],(F1+HEAD)/2,m[1]],[.07,HEAD-F1,.06],tone.frame,{yaw})}
  for(const k of [-1,1]){const m=point(.17);s.tube([m[0]+n[0]*.06*k,F1+.75,m[1]+n[1]*.06*k],[m[0]+n[0]*.06*k,F1+1.55,m[1]+n[1]*.06*k],.014,tone.steel,6)}
 }
}
// 柳のブラシ。皮付きの細い枝と、淡い穂先。長さ約34cm。
function willow(b,mobile){
 const rand=seeded(140),l=[.95,.79,.61,0],handle={k:K.twig,c:[.31,.21,.15],light:l},tie={k:K.plain,c:[.72,.53,.31],light:l},n=mobile?11:20
 b.tube([0,-.17,0],[.004,-.05,.003],.0105,handle,mobile?6:9);b.tube([.004,-.05,.003],[0,.07,0],.0115,handle,mobile?6:9);b.tube([0,.045,0],[0,.082,0],.017,tie,mobile?6:9)
 b.tube([0,0,-.075],[0,0,0],.007,{k:K.steel,c:[.4,.38,.35],light:l},5)
 for(let i=0;i<n;i++){const g=i*2.4,r=Math.sqrt((i+.5)/n),x=Math.cos(g)*r,z=Math.sin(g)*r;b.tube([x*.014,.07,z*.012],[x*.043,.155+.022*rand(),z*.026-.012],.0042,{k:K.twig,c:mix([.78,.58,.34],[.93,.76,.52],rand()),light:l},3)}
 return b.geometry()
}
