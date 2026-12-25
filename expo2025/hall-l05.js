// L05 未来の都市の館内。入口と出口の戸を開け、近づいた区画から順に組み立てる。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {along as plaza,buildPart} from './wind-forms.js'
import {F,at,door,fromAB,height,level,lineA,lineB,local,onLine,release} from './hall-l05-plan.js'
import {builder,lightField,materials,section,K,track} from './hall-l05-kit.js'
import {VEIL,nearMap,veilArt,veilMaterial} from './hall-l05-veil.js'
import {corridorA,hallA,lobby,westArt} from './hall-l05-west.js'
import {corridorB,hallB,midArt} from './hall-l05-mid.js'
import {eastArt,hallNorth,heads} from './hall-l05-east.js'
import {exitRoom,hallSouth,southArt} from './hall-l05-south.js'
import {screenEast,screenWest,exitU,exitV} from './hall-l05-plan.js'

const r=Math.hypot(1,.18),rr=1+.18*.18
const st=(x,z)=>{const [a,b]=plaza(x,z),A=-(a+19.445)*r,B=(b-157.7)*r;return [(A+.18*B)/rr,(B-.18*A)/rr]}
const collapse=(I,t)=>{I[t+1]=I[t+2]=I[t]}

// 西端：閉じた4枚の葉と、奥の一枚壁だけを外し、開口のある壁と開いた葉を足す。
function openWest(meshes){
 const old=meshes.find(m=>m.name==='029 西端の戸、腰桟、黒い台座と白い管')
 if(!old)return []
 const p=old.geometry.attributes.position,I=old.geometry.index.array;let gone=0
 for(let t=0;t<I.length;t+=3){
  const v=[0,1,2].map(k=>[...st(p.getX(I[t+k]),p.getZ(I[t+k])),p.getY(I[t+k])]),s=v.map(q=>q[0]),lo=Math.min(...s),hi=Math.max(...s)
  const leaf=v.every(q=>q[1]>-4.62&&q[1]<-4.3&&q[2]<2.165)&&(lo>27.69&&hi<29.665||lo>29.965&&hi<31.935)
  const back=v.every(q=>Math.abs(q[1]+4.56)<.012)&&hi-lo>9
  if(leaf||back){collapse(I,t);gone++}
 }
 if(!gone)return []
 old.geometry.index.needsUpdate=true
 const part=buildPart(),ab=(s,t)=>[-19.445-(s-.18*t)/r,157.70+(.18*s+t)/r],inner=0x343a44,frame=0xb3bcc4,trim=0x848e9b
 for(const [a,b,y] of [[25.57,27.69,-.036],[29.65,29.98,-.036],[31.92,34.84,-.036],[27.69,29.65,2.15],[29.98,31.92,2.15]])part.wall(ab(a,-4.56),ab(b,-4.56),y,3.97,inner)
 // 外へ開いた葉。框・桟・取っ手は閉じた葉と同じ見付け。
 for(const [hinge,dir] of [[27.70,1],[29.64,-1],[29.99,1],[31.91,-1]]){
  const L=.945,q=(d,o=0)=>ab(hinge+dir*(.022+o),-4.45+d),line=(d,e,y,h,w,c)=>part.bar(q(d),q(e),y,h,w,c)
  for(const [y,h,c] of [[.075,1.066,0x758491],[1.129,2.096,0x627381]])part.wall(q(.03),q(L-.03),y,h,c,24)
  for(const [y,h] of [[.007,.078],[1.063,1.132],[2.093,2.151]])line(0,L,y,h,.05,frame)
  for(const d of [0,L-.06])line(d,d+.06,.007,2.15,.055,frame)
  for(const o of [-.05,.05]){part.bar(q(L-.14,o),q(L-.12,o),.673,1.118,.02,trim)}
 }
 const add=part.mesh(old.material,'L05 開いた入口の戸');add.userData.group=25
 meshes.push(add);return [add]
}

// 東端：実測した開口の内側だけを抜く。周囲の見込みと小庇は既存のまま。
function openEast(base){
 const {attributes:{position:p,venue},index}=base.geometry,I=index.array;let gone=0
 for(let t=1018*3;t<1050*3;t+=3){
  const v=[0,1,2].map(k=>{const i=I[t+k];return [...plaza(p.getX(i),p.getZ(i)),p.getY(i)]})
  if(venue.getX(I[t])!==110||v.some(([a,b])=>Math.abs(b-16.955)>.04))continue
  const y=v.map(q=>q[2]),a=v.map(q=>q[0])
  if(Math.max(...a)-Math.min(...a)<4||Math.min(...y)>.8||Math.max(...y)>2.32)continue
  collapse(I,t);gone++
 }
 index.needsUpdate=true;return gone
}

// 正面の大きな面から、斜め回廊のガラスの範囲だけを同じ材質の別部材に分ける。
function windows(base,meshes){
 const {attributes:{position:p,uv,venue},index}=base.geometry,I=index.array,zones=[]
 for(const f of [lineA,lineB]){
  // [壁の線, 立面での位置]。上へ行くほど開口は東へ寄る。
  const e=f.map(l=>[1.2,9.6].map(y=>{let py=212;for(let i=0;i<14;i++){const [u,v]=onLine(l,py);py+=(32.80-(.4476-.00022*u)*(y-(.909-.0036*u))-v)/.1741*.9}return [onLine(l,py)[0],y]}))
  // 実際の外装は折れていて、床際では計算より.5mほど室内寄りにある。壁の中に隠れる幅だけ両側へ広げる。
  zones.push(e.map(([[a,b],[c,d]],i)=>({k:(c-a)/(d-b),u:a-(c-a)/(d-b)*b+(i?.5:-.5)})))
 }
 const rest=[],glass=[]
 for(let t=0;t<I.length;t+=3){
  if(I[t]===I[t+1]||venue.getX(I[t])!==110)continue
  const v=[0,1,2].map(k=>{const i=I[t+k],x=p.getX(i),z=p.getZ(i),[u,w]=local(x,z);return [u,p.getY(i),w,x,z,uv.getX(i),uv.getY(i)]})
  if(Math.min(...v.map(q=>q[2]))<27.2)continue
  let body=[v],hit=false
  for(const [l,h] of zones){
   const next=[]
   for(const poly of body){
    let q=poly
    for(const f of [c=>c[0]-l.u-l.k*c[1],c=>h.u+h.k*c[1]-c[0],c=>10.6-c[1]]){
     const inside=[],outside=[]
     for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],m=f(a),n=f(b);(m>=0?inside:outside).push(a);if(m>=0!==n>=0){const c=a.map((x,j)=>x+(b[j]-x)*m/(m-n));inside.push(c);outside.push(c)}}
     if(outside.length>2)next.push(outside);q=inside;if(q.length<3)break
    }
    if(q.length>2){glass.push(q);hit=true}
   }
   body=next
  }
  if(hit){rest.push(...body);collapse(I,t)}
 }
 index.needsUpdate=true
 const make=(list,name)=>{
  const P=[],U=[],V=[];for(const q of list)for(let i=2;i<q.length;i++)for(const c of [q[0],q[i-1],q[i]]){P.push(c[3],c[1],c[4]);U.push(c[5],c[6]);V.push(110)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('venue',new T.Uint8BufferAttribute(V,1));g.computeBoundingSphere()
  const m=new T.Mesh(g,base.material);m.name=name;m.userData.group=25;return m
 }
 const out=[]
 if(glass.length){const a=make(rest,'L05 正面の残りの面'),b=make(glass,'L05 斜め回廊の外から見たガラス');meshes.push(a,b);out.push(b)}
 // 歩道側の実測の戸は、暗いガラス面だけを別の並びに移す。
 const street=meshes.find(m=>m.name==='膜の前のガラス戸と管・歩道側の白い折れ')
 if(street){
  const g=street.geometry,J=g.index.array,w=g.attributes.uv,pane=[]
  for(let t=0;t<J.length;t+=3)if(w.getY(J[t])>9.5&&w.getY(J[t])<11.5){pane.push(J[t],J[t+1],J[t+2]);collapse(J,t)}
  if(pane.length){
   g.index.needsUpdate=true;const h=new T.BufferGeometry();for(const k of Object.keys(g.attributes))h.setAttribute(k,g.attributes[k].clone());h.setIndex(pane);h.computeBoundingSphere()
   const m=new T.Mesh(h,street.material);m.name='L05 歩道側の戸の暗いガラス';m.userData.group=25;meshes.push(m);out.push(m)
  }
 }
 return out
}

const poly=l=>l.map(([x,y])=>at(x,y))
const within=(u,v,l)=>{let hit=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const [a,b]=l[i],[c,d]=l[j];if((b>v)!==(d>v)&&u<(v-b)*(c-a)/(d-b)+a)hit=!hit}return hit}
const zones={
 lobby:[door(35,-4.62),...poly([[236.6,30.6],[260,81.6]]),at(171,81.6),door(25,-4.62)],
 A:[at(152,81.6),onLine(lineA[0],81.6),onLine(lineA[0],220),at(176,220)],
 a:[onLine(lineA[0],81.6),onLine(lineA[1],81.6),onLine(lineA[1],220),onLine(lineA[0],220)],
 B:[onLine(lineA[1],81.6),onLine(lineB[0],81.6),onLine(lineB[0],220),onLine(lineA[1],220)],
 b:[onLine(lineB[0],81.6),onLine(lineB[1],81.6),onLine(lineB[1],220),onLine(lineB[0],220)],
 C:[onLine(lineB[1],81.6),at(965,81.6),at(965,128),at(974.2,128),at(974.2,145.6),at(952.6,145.6),at(952.6,220),onLine(lineB[1],220)],
 out:[at(952.6,145.6),at(974.2,145.6),at(974.2,174),at(975.6,174),at(975.6,201),at(974.2,201),at(974.2,220),at(952.6,220)]
}
const sight={lobby:['lobby','A'],A:['lobby','A','a'],a:['A','a','B'],B:['a','B','b'],b:['B','b','H','N'],C:['b','H','N','S','out'],out:['out','N','S'],west:['lobby'],east:['out']}

export function installHall({meshes,light,renderer,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-25-0')
 if(!base?.geometry?.index||base.geometry.index.count!==7950)return {floor:level,dispose:release}
 openWest(meshes);openEast(base)
 const panes=windows(base,meshes)
 const map=lightField(mobile),mats=materials(light,map),arts={},held=[],parts={}
 // 絵は1フレームに約9msずつ描き進める。描き終わるまで false を返し、同じ段階を繰り返す。
 const art=(k,make)=>()=>{if(!arts[k]){arts[k]=make(renderer,mobile);return false}return arts[k].paint(9)}
 const near=()=>held[0]||(held[0]=nearMap())
 const build=(k,draw,a,extra)=>{const list=section(k,draw,{base,light,map,mats,art:a,mobile,extra});map.commit();return list}
 // ①の幕と床は、映り込みを含む専用の材質。
 function veil(){
  const a=arts['幕'],b=builder(),room=[]
  for(const [list,o] of [[screenWest,0],[screenEast,VEIL.east]]){
   const q=track(list);b.grid((s,t)=>{const p=q.at(s*q.length);return [p[0],F+.05+(VEIL.high-.05)*t,p[1]]},Math.ceil(q.length/.3),1,[1,1,1],0,s=>[-2,o+s*q.length])
   for(let i=0;i<q.length;i+=1.3){const c=a.mean(o+i+.6),e=Math.min(q.length,i+1.3);room.push([q.at(i),q.at(e),4.6,c.map(x=>x*.78),true])}
  }
  b.flat([at(153.4,82.4),onLine(lineA[0],82.4),onLine(lineA[0],219),at(177.4,219)],F,[1,1,1],1)
  const mesh=b.finish(()=>veilMaterial(light,map,a,near(),mobile),'L05 幕と映る床');attachDetail(base,mesh)
  map.add([at(153.4,82.4),onLine(lineA[0],82.4),onLine(lineA[0],219),at(177.4,219)],{screens:room});map.commit()
  return [mesh]
 }
 const work={
  lobby:[art('西',westArt),()=>build('待機室',lobby,arts['西'])],
  A:[art('西',westArt),art('幕',veilArt),()=>{near()},veil,()=>build('ホールA',hallA,arts['西'])],
  a:[art('西',westArt),()=>build('回廊A',corridorA,arts['西'])],
  B:[art('中',midArt),()=>build('ホールB',hallB,arts['中'])],
  b:[art('中',midArt),()=>build('回廊B',corridorB,arts['中'])],
  H:[art('東',eastArt),()=>build('頭部',heads,arts['東'])],
  N:[art('東',eastArt),()=>build('ホールC北',hallNorth,arts['東'])],
  S:[art('南',southArt),()=>build('ホールC南',hallSouth,arts['南'])],
  out:[art('南',southArt),()=>build('出口',exitRoom,arts['南'])]
 }
 const step={},done=k=>step[k]>=work[k].length
 function advance(k){const i=step[k]||0,made=work[k][i]();if(made===false)return;if(Array.isArray(made))(parts[k]||(parts[k]=[])).push(...made);step[k]=i+1}
 let shown='',tick=0,dead=false
 function where(p){
  const [u,v]=local(p.x,p.z)
  if(p.y<11)for(const k in zones)if(within(u,v,zones[k]))return k
  const y=Math.max(0,p.y-2)
  if(Math.hypot(u+2,v-4,y)<46&&u<10)return 'west'
  if(Math.hypot(u-142,v-27,y)<46&&u>132)return 'east'
  return Math.hypot(Math.max(0,-u,u-144),Math.max(0,-v,v-34),y)<30?'near':'far'
 }
 function update(camera){
  if(dead)return
  const p=camera.position,here=where(p),view=sight[here]||[],inside=!!zones[here];tick++
  // 立っている区画はその場で、見える隣は1フレームに一段ずつ。近くにいる間に残りも用意する。
  if(inside)for(const k of here==='C'?['H','N','S']:[here])while(!done(k)&&(tick>1||k===(here==='C'?'H':here)))advance(k)
  const wait=view.find(k=>!done(k))||(here!=='far'&&tick%5===0?(p.x<-640?['lobby','A','a','B','b','H','N','S','out']:['out','S','N','H','b','B','a','A','lobby']).find(k=>!done(k)):null)
  if(wait)advance(wait)
  const key=here+view.filter(done).join()
  if(key!==shown){
   shown=key
   for(const k in parts)for(const m of parts[k])m.visible=view.includes(k)
   for(const m of panes)m.visible=!['A','a','B','b','C'].includes(here)
  }else if(wait&&parts[wait])for(const m of parts[wait])m.visible=view.includes(wait)
 }
 function dispose(){
  if(dead)return
  dead=true;map.dispose();for(const k in arts)arts[k].dispose();for(const t of held)t.dispose();release()
 }
 return {floor:level,update,dispose,parts,arts,progress:()=>Object.keys(work).filter(done).length/Object.keys(work).length}
}
