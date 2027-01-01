// C05 コモンズ-F館内。カザフスタン・アルメニア・ブルネイの三区画と共用通路。
// 2025年7〜9月の来館記録と竣工写真から組んだ。実写の画像は使わず、読めない本文は行の濃淡に留める。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {kit} from './hall-c05-kit.js'
import {drawInk,drawScreens,inkSize,screenSize} from './hall-c05-print.js'
import {shell} from './hall-c05-shell.js'
import {kazakhstan} from './hall-c05-kz.js'
import {armenia,notice} from './hall-c05-am.js'
import {brunei} from './hall-c05-bn.js'
import {finishC05} from './hall-c05-finish.js'
import {hallFloor,world} from './hall-c05-route.js'
function sheet(draw,[w,h],scale,renderer){
 const page=document.createElement('canvas')
 page.width=w*scale;page.height=h*scale
 const c=pen(page.getContext('2d'),letters)
 c.scale(scale,scale);draw(c)
 const map=new T.CanvasTexture(page)
 map.flipY=false;map.premultiplyAlpha=true
 map.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||4)
 return map
}
// 正面の近景は閉館時の暗い面で戸口を塞いでいる。館内がある間だけ二枚を畳み、左の深い袖を壁厚に納める。
const frontName='コモンズ-F　正面',ironName='鉄骨・立体文字・国旗'
export function openFront(group){
 const g=group?.children.find(m=>m.name===ironName)?.geometry,p=g?.attributes.position,co=g?.attributes.color
 if(!p||!co||!g.index)return
 const s=-.990401,c=-.138223,old=[],hide=new Set(),rgb=co.array
 const tone=(i,...v)=>v.every((a,j)=>rgb[i*3+j]===a)
 for(let i=0;i<p.count;i++){
   const x=p.getX(i)-2.16431,z=p.getZ(i)+15.50612,u=x*c-z*s,d=x*s+z*c,y=p.getY(i)
   if(y>3.4||u<1.7||u>13.9||d>.06||d<-1.2)continue
   if(tone(i,22,29,37)&&u>11.5&&Math.abs(d+.132)<.02||tone(i,17,21,26)&&u<4.2&&Math.abs(d+1.053)<.02)hide.add(i)
   else if(u<4.2&&d<-.2){
     // 奥へ伸びる袖と上枠の端だけを、外壁の内側へ戻す。
     const e=-.03-d;old.push([i,p.getX(i),p.getZ(i)]);p.setX(i,p.getX(i)+s*e);p.setZ(i,p.getZ(i)+c*e)
   }
 }
 const ix=g.index.array,faces=[]
 for(let t=0;t<ix.length;t+=3)if(hide.has(ix[t])&&hide.has(ix[t+1])&&hide.has(ix[t+2])){faces.push([t,ix[t+1],ix[t+2]]);ix[t+1]=ix[t+2]=ix[t]}
 if(!faces.length&&!old.length)return
 p.needsUpdate=true;g.index.needsUpdate=true
 return {geometry:g,faces:faces.length,edges:old.length,close(){
   for(const [i,x,z] of old){p.setX(i,x);p.setZ(i,z)}
   for(const [t,a,b] of faces){ix[t+1]=a;ix[t+2]=b}
   p.needsUpdate=true;g.index.needsUpdate=true
 }}
}
export function installHall({meshes,light,renderer,mobile}){
 const scale=mobile?.5:1
 const ink=sheet(drawInk,inkSize,scale,renderer),film=sheet(drawScreens,screenSize,mobile?.625:1,renderer)
 const solid=finishC05(light,ink,film),clear=finishC05(light,ink,film,true)
 const panes=kit(),parts=[]
 for(const [name,build] of [['共用通路・躯体',shell],['カザフスタン',(k,g)=>{kazakhstan(k,g);notice(k,6.86,5.98,-Math.PI*.5)}],['アルメニア',armenia],['ブルネイ',brunei]]){
   const k=kit();build(k,panes);parts.push(k.mesh(solid,name))
 }
 const glass=panes.mesh(clear,'透明覆いとLED');glass.renderOrder=3;parts.push(glass)
 for(const m of parts){m.matrixWorld.copy(m.matrix);m.matrixWorldNeedsUpdate=true}
 meshes.push(...parts)
 const [cx,cz]=world(7.6,12.4),opened=new Map()
 let checked=-9
 return {
   floor:hallFloor,
   update(camera,seconds){
     // 通路の奥まで見える距離だけ展示を描く。外が遠い間は躯体だけで戸口の奥行を保つ。
     const near=Math.hypot(camera.position.x-cx,camera.position.z-cz)<46&&camera.position.y<14
     for(let i=1;i<parts.length;i++)parts[i].visible=near
     if(seconds-checked<.6&&seconds>=checked)return
     checked=seconds
     let root=parts[0].parent
     if(!root)return
     while(root.parent)root=root.parent
     const group=root.getObjectByName(frontName),g=group?.children.find(m=>m.name===ironName)?.geometry
     if(g&&!opened.has(g)){const part=openFront(group);if(part)opened.set(g,part)}
   },
   dispose(){
     for(const part of opened.values())part.close()
     opened.clear();ink.dispose();film.dispose()
   }
 }
}
