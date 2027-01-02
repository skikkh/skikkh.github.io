import {hillLevel} from './ext-d-hill-level.js'
import {forestSlope} from './woods-ascent.js'
import {fringeLevels,fringeMaterial} from './woods-aprons.js'
import {clumpLevels} from './woods-clump.js'
import {rampLevels} from './woods-ramp.js'
import {readModel} from './resources.js'
import {shores,finishShore} from './shore.js'
import {trailInk,trailFloor} from './ext-d-forest-paths.js'
import {heights} from './patches.js'
import {hillFloor} from './hill-survey.js'
import * as T from './lib/three.module.min.js'
import {plantEdge,plantGreen} from './ext-d-plant-lines.js'

// 塗り分けに使う写しだけ、道と植え込みの間のすき間（幅0.3〜0.6m）を下草の地面でふさぐ。
// 元の区分は植え込みの値が道の手前で薄れ、そこに広場の灰色の舗装が帯になって出ていた。実写357では、土色の道が草に直に接する。
// 歩ける範囲と植物の置き場所は元の区分のまま。
export function closeVerge(land,width,height){
 const out=land.slice(),near=(x,y,r,c,min)=>{
  for(let j=Math.max(0,y-r);j<=Math.min(height-1,y+r);j++)for(let i=Math.max(0,x-r);i<=Math.min(width-1,x+r);i++)
   if((i-x)**2+(j-y)**2<=r*r&&land[4*(i+width*j)+c]>min)return true
  return false
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=4*(x+width*y)
  if(land[k]>239||land[k+1]>111||land[k+2]<200||land[k+3]&3)continue
  if(near(x,y,7,1,200)&&near(x,y,9,0,90))out[k]=255
 }
 return out
}
// 10cmの地表区分と40cmの高さを共用し、足元、木の根元、空撮用の地形を一致させる。
export async function relief(unpack){
 const [plan,raw,patches,shoreRaw]=await Promise.all([readModel('model/woods.json'),unpack('woods'),heights(unpack),unpack('shore')])
 const {origin:[x0,z0],span:[w,d],shape:[ny,nx],scale,heightStep:step}=plan
 const cells=nx*ny
 const values=hillFloor(new Uint16Array(raw,0,cells),x0,z0,nx,step),landscape=new Uint8Array(raw,cells*2)
 const width=w*scale+1,height=d*scale+1
 if(landscape.length!==4*width*height)throw Error('地形データのサイズが違います')
 rampLevels(values,landscape,x0,z0,nx,step,width,scale)
 clumpLevels(values,landscape,x0,z0,nx,step,width,scale)
 fringeLevels(values,landscape,nx,width)
 plantEdge(landscape,x0,z0,width,height,scale)
 const inside=(x,z)=>x>=x0&&x<x0+w&&z>=z0&&z<z0+d
 const at=(x,z)=>4*(Math.round((x-x0)*scale)+width*Math.round((z-z0)*scale))
 function ground(x,z){
   const y=Math.max(originalLevel(x,z),hillLevel(x,z))
   if(x>77.5&&x<93.32&&z> -113.41&&z< -99.85)return Math.max(y,forestSlope(x,z))
   return y
 }
 function originalLevel(x,z){
   if(!inside(x,z))return patches.ground(x,z)
   const u=(x-x0)/step,v=(z-z0)/step
   const i=Math.min(nx-2,Math.floor(u)),j=Math.min(ny-2,Math.floor(v))
   const s=u-i,t=v-j,k=i+nx*j
   // PlaneGeometry の対角線に合わせ、二つの三角面のどちらかを線形補間
   const a=values[k],b=values[k+1],c=values[k+nx],h=values[k+nx+1]
   return shore.sample(x,z)+.01*(s+t<=1?a+(b-a)*s+(c-a)*t:h+(c-h)*(1-s)+(b-h)*(1-t))
 }
 function block(x,z){
   if(!inside(x,z))return false
   const k=at(x,z),water=landscape[k+3]&7
   if(water!==2||z> -95.2||landscape[k])return water!==0
   // 東水盤の乾いた岸。西の園路との合流部だけ中央の区分が欠ける。
   const join=z>=-97&&path(x-1,z)&&path(x+1,z)
   return !((path(x,z)||join)&&shore.sample(x,z,4)>.48&&
     originalLevel(x,z)>=plan.pools[1][0]+.025)
 }
 const planted=(x,z)=>inside(x,z)?landscape[at(x,z)]/255:0
 const path=(x,z)=>inside(x,z)&&landscape[at(x,z)+1]>111
 function surface(scene,light,shape){
   patches.add(scene,light,shape)
   shape.holes.push(new T.Path([[x0,z0],[x0+w,z0],[x0+w,z0+d],[x0,z0+d]].map(([x,z])=>new T.Vector2(x,-z))))
   const channel=new T.DataTexture(closeVerge(landscape,width,height),width,height)
   channel.minFilter=T.LinearMipmapLinearFilter;channel.magFilter=T.LinearFilter
   channel.generateMipmaps=true;channel.anisotropy=4;channel.needsUpdate=true
   api.texture=channel
   const tile=light.forestFloor?light.forestFloor(channel):light.material(1,channel)
   finishShore(tile);trailFloor(tile)
   fringeMaterial(tile);plantGreen(tile)
   // 高低差を復元した休憩所4の地表は、明るい土の仕上げ。
   tile.fragmentShader=tile.fragmentShader.replace('if(any(isnan(result))',`
     if(P.x>61.6&&P.x<83.6&&P.z<-109.2&&P.z>-141.6){
       float band4=min(min(P.x-61.6,83.6-P.x),min(P.z+141.6,-109.2-P.z));
       float noise4=texture2D(grain,P.xz*.562).g;
       vec3 loose4=vec3(.71,.666,.607)*(.56+noise4*.38)*(.33+.67*vis)*(.905+.095*n.y)*(1.-after*.894);
       result=mix(result,loose4,.821*smoothstep(.0,2.2,band4));
     }
     if(any(isnan(result))`)
   // 遠くからの一望と近接時の描画範囲を分け、区画の境界では高さを共有
   for(let j=0;j<ny-1;j+=96)for(let i=0;i<nx-1;i+=96){
     const sx=Math.min(nx-1-i,96),sy=Math.min(ny-1-j,96)
     const geo=shore.grid(i,j,sx,sy,step)
     const p=geo.attributes.position,uv=geo.attributes.uv
     let k=0
     for(let v=0;v<=sy;v++)for(let u=0;u<=sx;u++,k++){
       p.setXYZ(k,x0+step*(i+u),.01*values[i+u+nx*(j+v)],z0+step*(j+v))
       uv.setXY(k,((i+u)*step*scale+.5)/width,((j+v)*step*scale+.5)/height)
     }
     shore.detail(geo,i,j,sx,sy);trailInk(geo)
     geo.computeBoundingSphere()
     const ground=new T.Mesh(geo,tile)
     ground.name='静けさの森・築山と歩道'
     scene.add(ground)
   }
 }
 const shore=shores(shoreRaw,plan,landscape)
 const api={shore,ground,inside,path,planted,block,surface,plan}
 return api
}
