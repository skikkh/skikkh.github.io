// 休憩所4の格子。施工図のD13縦横 + φ6斜交、標準間隔200/約280mm。
// 接地部の増し配筋は屋根・地形の測定差が小さい側に絞った。
import * as T from './lib/three.module.min.js'
import {vault,contacts} from './hill-survey.js'
const A=.0890635764,c=Math.cos(A),s=Math.sin(A),N=154
function at(i,j){
 if(i<0||i>=N||j<0||j>=N)return null
 const q=vault.charCodeAt(i+j*N)
 if(!q)return null
 const u=i*.2-15,v=j*.2-16
 return [78+c*u-s*v,q*.02+.9,-125+s*u+c*v]
}
function clearance(x,z,ground){
 const u=(x-78)*c+(z+125)*s,v=(z+125)*c-(x-78)*s
 const i=Math.round((u+15)*5),j=Math.round((v+16)*5)
 const a=at(i,j)
 if(!a)return Infinity
 return a[1]-.04-ground(x,z)
}
export function bars(scene,light,ground){
 const original=scene.children.find(m=>m.userData.group===205)
 if(!original)return null
 const g=original.geometry,p=g.attributes.position,t=g.index.array
 const mask=new Uint8Array(p.count)
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
   mask[i]=x>62.6&&x<94.8&&z> -141.2&&z< -109.4&&y>.99&&y<4.34
 }
 let removed=0
 for(let i=0;i<t.length;i+=3){
   if(mask[t[i]]&&mask[t[i+1]]&&mask[t[i+2]]){
     t[i+1]=t[i+2]=t[i]; removed++
   }
 }
 g.index.needsUpdate=true
 // 地盤の三角形と標高補間が一致するところで、D13下端を丘の頂に合わせる。
 const anchors=new Set(contacts.map(([i,j])=>i+j*N))
 const group=new T.Group()
 group.position.set(78,0,-125)
 group.name='休憩所4・鉄筋シェル'
 group.userData.removed=removed
 group.userData.contacts=[]
 function build(diagonal){
   const coords=[],idx=[]
   function run(i,j,di,dj,down,r,extra=false){
     const l=Math.hypot(di,dj),ax=(c*di-s*dj)/l,az=(s*di+c*dj)/l
     let last=-1,phase=0
     for(;i>=0&&j>=0&&i<N&&j<N;i+=di,j+=dj){
       let q=at(i,j)
       if(extra&&q){
         const b=diagonal?q:at(i+(dj?1:0),j+(di?1:0))
         if(b&&q[1]-ground(q[0],q[2])<.94)q=q.map((a,k)=>(a+b[k])*.5)
         else q=null
       }
       if(!q){last=-1;phase=0;continue}
       const x=q[0],z=q[2],base=ground(x,z)
       const contact=anchors.has(i+j*N)&&!extra
       const y=contact?base+.038:Math.max(q[1],base+.038)
       if(last>=0&&phase++%2===0&&at(i+di,j+dj)&&!extra&&!contact&&y-base>.692)continue
       const k=coords.length/3
       if(contact&&di===0)group.userData.contacts.push([x,z,y-down-r-base])
       coords.push(x-78,y-down+r,z+125,
         x-78-az*r,y-down,z+125+ax*r,
         x-78,y-down-r,z+125,
         x-78+az*r,y-down,z+125-ax*r)
       if(last>=0)for(let a=0;a<4;a++){
         const b=(a+1)%4
         idx.push(last+a,last+b,k+a,k+a,last+b,k+b)
       }
       last=k
     }
   }
   for(let i=0;i<N;i++){
     if(diagonal){
       if(i%2)continue
       run(i,0,1,1,.009,.003)
       run(i,N-1,1,-1,.003,.003)
       if(i){run(0,i,1,1,.009,.003);run(0,N-1-i,1,-1,.003,.003)}
       run(i+1,0,1,1,.009,.003,true)
       run(i+1,N-1,1,-1,.003,.003,true)
       run(0,i+1,1,1,.009,.003,true)
       run(0,N-2-i,1,-1,.003,.003,true)
     }else{
       run(i,0,0,1,.0315,.0065)
       run(0,i,1,0,.0185,.0065)
       run(i,0,0,1,.0315,.0065,true)
       run(0,i,1,0,.0185,.0065,true)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(coords.length/3*2),2))
   geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
   const mat=light.material(9,null,[.377,.43,.46])
   mat.fragmentShader=mat.fragmentShader.replace('gloss=.168;',`
      vec3 skySteel=atmosphere(reflect(-view,normalize(n)));
      base=base*.756+skySteel*.236;
      gloss=.316;`)
   const o=new T.Mesh(geo,mat)
   o.name=diagonal?'丸鋼 6mm':'異形鉄筋 D13'
   group.add(o)
   return o
 }
 build(false)
 const crossed=build(true)
 scene.add(group)
 return {group,update(x,z,y){
   const r=Math.hypot(x-78,z+125,y-3)
   group.visible=r<186
   crossed.visible=r<64
 },low(x,z){return x>62&&x<95&&z> -142&&z< -109&&clearance(x,z,ground)<1.956}}
}
