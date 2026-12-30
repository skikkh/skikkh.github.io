// 風の広場 G棟。左が牛カツ京都勝牛 大阪・関西万博店、右がエスニックフュージョンレストラン。
// 客が通れるのは、勝牛の2つの戸、エスニックの正面と右側面の戸、客席まで。厨房、注文台の内側、裏の戸、左端の区画は通さない。
import * as T from './lib/three.module.min.js'
import {builder,clearMaterial,lighting,printMaterial,repeat,solidMaterial} from './b26-wind-g-kit.js'
import {E,K,LEFT,PARTY,POSE,RIGHT,ethnic,floor,katsu,toLocal} from './b26-wind-g-plan.js'
import {prints} from './b26-wind-g-print.js'
import {backing,closedRoom,frames,openShell,panes} from './b26-wind-g-shell.js'
import * as KATSU from './b26-wind-g-katsu.js'
import * as ETHNIC from './b26-wind-g-ethnic.js'
const [OX,OZ,AX,AZ]=POSE,H=Math.PI/2,TURN=[0,Math.PI,H,-H]
const oak=[[.62,.36,.155],[.57,.325,.135],[.66,.39,.175]]
export function installHall({meshes,light,mobile}){
 const cut=openShell(meshes),reach=mobile?36:52,text=prints(mobile),MID=(PARTY[0]+PARTY[1])/2
 const solid=solidMaterial(light),clear=clearMaterial(light,reach),print=printMaterial(light);print.uniforms.windPrint.value=text.texture
 const own=[],add=(m,name,order=0)=>{
  m.name='B26-G '+name;m.renderOrder=order;m.userData.group=26
  m.position.set(OX,0,OZ);m.rotation.y=Math.atan2(-AZ,AX);m.updateMatrix();m.matrixAutoUpdate=false
  meshes.push(m);own.push(m);return m
 }
 const shop=(id,name,kit,furniture)=>{
  const lamp=lighting(kit.light),B=builder(mobile,lamp),C=builder(mobile,lamp),P=builder(mobile,lamp),list=[]
  kit.build({B,C,P,at:text.at,mobile,lamp})
  list.push(add(new T.Mesh(B.geometry(),solid),name+' 造作'))
  if(C.count)list.push(add(new T.Mesh(C.geometry(),clear),name+' 什器の硝子',3))
  if(P.count)list.push(add(new T.Mesh(P.geometry(),print),name+' 文字と表示',2))
  for(const [part,geometry,spots] of furniture(mobile))list.push(add(repeat(part,geometry,solid,spots,lamp),name+' '+part))
  return {id,list}
 }
 const shops=[
  shop('katsu','勝牛',KATSU,m=>[
   ['椅子',KATSU.chair(m),katsu.chairs.map(([a,q,f],i)=>[a,q,TURN[f],1,1,oak[i%3]])],
   ['卓',KATSU.table(m),katsu.tables.map(([a,q,w,d],i)=>[a,q,w>=d?0:H,Math.max(w,d),Math.min(w,d),oak[(i+1)%3].map(x=>x*1.12)])],
   ['卓上の物',KATSU.caddy(m),katsu.tables.map(([a,q,w,d,n])=>n==='傘の列'?[a+.26,q,0]:n==='祭り絵の列'?[a-.26,q,0]:[a,q+(katsu.chairs.some(c=>Math.abs(c[0]-a)<w/2&&c[1]>q&&c[1]-q<.8)?-.26:.26),H])]]),
  shop('ethnic','エスニック',ETHNIC,m=>[
   ['椅子',ETHNIC.chair(m),ethnic.chairs.map(([a,q,f,n,k])=>[a,q,TURN[f],1,1,ETHNIC.TONES[k]])],
   ['卓',ETHNIC.table(m),ethnic.tables.map(([a,q,w,d])=>[a,q,w>=d?0:H,Math.max(w,d),Math.min(w,d)])]])]
 const G=builder(mobile);panes(G,mobile);add(new T.Mesh(G.geometry(),clear),'正面と側面の硝子',4)
 const A=builder(mobile);frames(A,mobile);add(new T.Mesh(A.geometry(true),light.material(9,null,[1,1,1],true)),'枠と竪樋と戸')
 const D=builder(mobile,()=>[.5,.5,.5,0]);closedRoom(D);add(new T.Mesh(D.geometry(),solid),'左端の閉じた区画')
 const X=builder(mobile,()=>[.5,.5,.5,0]);backing(X);const doors=add(new T.Mesh(X.geometry(),solid),'遠景の戸口')
 let done=false,shown=''
 // 店内では自分の店だけ、外では届く距離の店を描く。硝子は同じ距離で不透明へ寄せてあるため、入替わりは見えない。
 const show=(a,y,q)=>{
  const inside=y<4.4&&q>.12&&q<K.back+1&&a>LEFT&&a<RIGHT,mine=inside?(a<MID?'katsu':'ethnic'):''
  let any=true,key=''
  for(const s of shops){
   const k=s.id==='katsu',[l,r,b]=k?[LEFT,MID,K.back]:[MID,RIGHT,E.back]
   // 正面、または右側面の硝子が見える側だけ。
   const faced=q<.12||!k&&a>RIGHT,far=Math.hypot(Math.max(0,l-a,a-r),Math.max(0,-q,q-b),Math.max(0,y-3))
   s.show=inside?s.id===mine:faced&&far<reach;any&&=s.show;key+=s.show?1:0
  }
  key+=inside?'i':'';if(key===shown)return
  shown=key
  for(const s of shops)for(const m of s.list)m.visible=s.show
  doors.visible=!inside&&!any
 }
 show(0,1.7,-6)
 return {
  floor,cut,used:text.used,share:text.share,shops,
  update(camera){if(done)return;const {x,y,z}=camera.position,[a,q]=toLocal(x,z);show(a,y,q)},
  dispose(){if(done)return;done=true;text.dispose();print.uniforms.windPrint.value=null;for(const m of own){m.visible=false;if(m.isInstancedMesh)m.dispose()}}
 }
}
// 2店は上の1回の組立で作る。読込表と案内の符号だけを店ごとに分けるための2件目で、床も部材も持たない。
export const neighbour={installHall:()=>({floor(){}})}
