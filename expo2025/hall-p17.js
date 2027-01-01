import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {skins,toHall,FL} from './hall-p17-skin.js'
import {buildHall} from './hall-p17-build.js'
import {CLOTH,PRINT,VIEW,drawCloth,drawPrints,drawViews} from './hall-p17-art.js'

// 北東の入口扉と南西の出口扉。既存の外壁は同じ寸法の一枚板なので、開口だけを切り取る。
const DOOR=[-12.30,-9.96],HEAD=2.46+FL,WALLS=[6.05,-6.03]

// 通れる床。体の幅を見込んで壁・展示・什器から離した範囲（館の座標 d0,d1,u0,u1）。
const ways=[
  [-12.15,-10.12,5.2,7.05],[-13.0,2.45,3.56,5.42],[-14.5,-12.9,3.76,5.42],[2.2,22.55,-5.13,5.13],[.7,2.45,-1.52,1.52],[-1.95,.95,-1.6,1.6],[-12.48,-1.7,-1.95,1.95],
  [-12.48,-9.80,-3.75,-1.9],[-13.0,2.45,-5.42,-3.56],[-14.5,-12.9,-5.42,-3.76],[-12.15,-10.12,-7.05,-5.2]]
const blocks=[
  [4.99,7.56,-3.87,3.87],[-9.28,-5.74,-3.4,-1.1],[9.45,20.17,-3.87,-2.14],[9.45,20.17,2.14,3.87],[17.18,20.17,-2.2,2.2],
  ...[-1.95,1.95].flatMap(u=>[11.5,12.45,13.4].map(d=>[d-.38,d+.38,u-.38,u+.38]))]
const within=(l,d,u)=>l.some(([a,b,e,f])=>d>=a&&d<=b&&u>=e&&u<=f)

// 館の座標で与えた長方形の内側だけを、壁の一枚板から取り除く。属性は辺上で補間する。
function openDoors(geometry){
  const {index,attributes}=geometry,p=attributes.position
  if(!index||!p)return
  const names=Object.keys(attributes),size=names.map(n=>attributes[n].itemSize),old=index.array,keep=[],added=[],start=p.count
  const read=i=>{const v=[...toHall(p.getX(i),p.getZ(i)),p.getY(i)];v.data=names.flatMap(n=>{const a=attributes[n];return Array.from({length:a.itemSize},(_,k)=>a.array[i*a.itemSize+k])});return v}
  const cut=(poly,axis,at,sign)=>{
    const out=[]
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],x=(a[axis]-at)*sign,y=(b[axis]-at)*sign
      if(x>=0)out.push(a)
      if(x>=0!==y>=0){const t=x/(x-y),v=a.slice(0,3).map((q,k)=>q+(b[k]-q)*t);v.data=a.data.map((q,k)=>q+(b.data[k]-q)*t);out.push(v)}
    }
    return out
  }
  let hit=0
  for(let j=0;j<old.length;j+=3){
    const [a,b,c]=[old[j],old[j+1],old[j+2]]
    if(a===b||b===c||a===c){keep.push(a,b,c);continue}
    // 大半の面は館の扉と無関係なので、位置だけで先に落とす。
    const x=p.getX(a),z=p.getZ(a),[,u0]=toHall(x,z),wall=WALLS.find(w=>Math.abs(u0-w)<.05)
    if(wall===undefined){keep.push(a,b,c);continue}
    const tri=[a,b,c].map(read)
    if(tri.some(v=>Math.abs(v[1]-wall)>.05)||tri.every(v=>v[0]<=DOOR[0])||tri.every(v=>v[0]>=DOOR[1])||tri.every(v=>v[2]>=HEAD)){keep.push(a,b,c);continue}
    hit++
    const middle=cut(cut(tri,0,DOOR[0],1),0,DOOR[1],-1)
    for(const part of [cut(tri,0,DOOR[0],-1),cut(tri,0,DOOR[1],1),cut(middle,2,HEAD,1)])for(let k=2;k<part.length;k++)added.push(part[0],part[k-1],part[k])
  }
  if(!hit)return
  const total=start+added.length;let at=0
  for(const [n,name] of names.entries()){
    const a=attributes[name],s=size[n],data=new a.array.constructor(total*s);data.set(a.array)
    added.forEach((v,i)=>{for(let k=0;k<s;k++){const q=v.data[at+k];data[(start+i)*s+k]=a.array instanceof Float32Array?q:Math.round(q)}})
    at+=s;geometry.setAttribute(name,new T.BufferAttribute(data,s,a.normalized))
  }
  for(let i=0;i<added.length;i++)keep.push(start+i)
  geometry.setIndex(new T.BufferAttribute(total>65535?Uint32Array.from(keep):Uint16Array.from(keep),1))
  return hit
}

function print(size,scale,draw,renderer,alpha){
  const c=document.createElement('canvas');c.width=Math.round(size[0]*scale);c.height=Math.round(size[1]*scale)
  draw(pen(c.getContext('2d'),letters),c.width,c.height)
  const t=new T.CanvasTexture(c);t.flipY=false;t.premultiplyAlpha=!!alpha
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true
  t.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||1);fixedPrint(t)
  return t
}

export function installHall({meshes,light,renderer,mobile}){
  const src=meshes.find(m=>m.userData.label==='3-47-0')
  if(src)for(const m of [src,...src.children])if(m.geometry&&m.name!=='第18便063 木箱脇の水盤・支柱の根元')openDoors(m.geometry)
  const plain=(...c)=>{const t=new T.DataTexture(new Uint8Array(c),1,1);t.needsUpdate=true;return t}
  const own=new Set(),slots={cloth:plain(24,34,130,255),prints:plain(0,0,0,0),views:plain(96,120,128,255)}
  for(const t of Object.values(slots))own.add(t)
  const {solid,glass}=skins(light,slots),form=buildHall(mobile)
  const body=new T.Mesh(form.solid,solid),pane=new T.Mesh(form.glass,glass)
  body.name='P17　カタール館の館内';pane.name='P17　カタール館 展示窓の硝子';pane.renderOrder=2
  // 遠景では外壁が隠すため描かない。読み込んだ直後の一枚目は update が距離で決める。
  body.visible=pane.visible=false
  meshes.push(body,pane)
  const scale=mobile?.5:1
  const jobs=[['prints',()=>print(PRINT,mobile?.625:1,drawPrints,renderer,true)],['cloth',()=>print(CLOTH,scale,drawCloth,renderer)],['views',()=>print(VIEW,scale,drawViews,renderer)]]
  let closed=false
  function ready(all){
    do{
      const [name,make]=jobs.shift(),t=make(),before=solid.uniforms[name].value
      own.add(t);solid.uniforms[name].value=t;own.delete(before);before.dispose()
    }while(all&&jobs.length)
  }
  return {
    // eyeY は床から1.67m。上空・屋根上の視点は会場側の判定に任せる。
    floor(x,z,eyeY){
      if(closed||eyeY>4.2)return
      const [d,u]=toHall(x,z),a=Math.abs(u)
      if(d<-29.6||d>23.65||a>7.05)return
      if(a>6.25){
        // 扉前の敷居から外周の通路まで、6cmの段を緩く下る。
        if(d>=-12.15&&d<=-10.12)return FL*Math.max(0,Math.min(1,(6.95-a)/.7))
        return
      }
      return within(ways,d,u)&&!within(blocks,d,u)?FL:false
    },
    update(camera){
      if(closed)return
      const {x,y,z}=camera.position,[d,u]=toHall(x,z)
      const gap=Math.hypot(Math.max(0,-29.5-d,d-23.6),Math.max(0,Math.abs(u)-6.1),Math.max(0,y-9.3))
      body.visible=pane.visible=gap<46
      // 印刷面は館へ近づいてから一枚ずつ作る。館内へ直接移ったときは一度に揃える。
      if(jobs.length&&gap<24)ready(gap<.01)
    },
    dispose(){
      if(closed)return
      closed=true;jobs.length=0
      for(const t of own)t.dispose()
      own.clear()
    }
  }
}
