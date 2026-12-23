import * as T from './lib/three.module.min.js'
import {road,branch,W,A} from './taxi-dawn-path.js'
const ka=0x47494b,white=0xe2e2d9,curb=0xaeaba8
function shapes(){
 const pos=[],color=[],idx=[]
 function face(hex,...points){
   const n=pos.length/3,c=new T.Color(hex).convertLinearToSRGB()
   for(const p of points){pos.push(...p);color.push(c.r,c.g,c.b)}
   for(let i=2;i<points.length;i++)idx.push(n,n+i,n+i-1)
 }
 function finish(parent,light,name,metal=false){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(color,3))
   g.setIndex(idx);g.computeVertexNormals()
   const mat=light.material(metal?10:17,null,[1,1,1],true)
   if(!metal)mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',
     'vec3 base=tint*col*(.88+.24*texture2D(grain,P.xz*.72).g);')
   const obj=new T.Mesh(g,mat)
   obj.name=name;parent.add(obj)
   return obj
 }
 return {face,finish}
}
function frame(p,s){
 const c=p.at(s),f=p.along(s),r=Math.hypot(f.x,f.z)
 return (q,h=0)=>[c.x-f.z*q/r,c.y+h,c.z+f.x*q/r]
}
// 10/3 車内映像 12:15～12:23。右折側の導流帯、反射帯付きコーンと連続山形板。
function guide(m){
 for(let s=2;s<=32;s+=3){
   const at=frame(branch,s),d=branch.along(s)
   const q=-2.34
   function point(x,y,z){
     const p=at(q+x,y)
     p[0]+=d.x*z;p[2]+=d.z*z
     return p
   }
   m.face(white,point(-.7,.012,-1),point(.45,.012,.42),point(.45,.012,.83),point(-.7,.012,-.59))
   for(let j=0;j<8;j++){
     const edge=(i,y)=>point((.155-.18*y)*Math.cos(i*Math.PI/4),y,(.155-.18*y)*Math.sin(i*Math.PI/4))
     for(const [a,b,k] of [[.01,.35,0xe34b1c],[.35,.47,white],[.47,.67,0xe34b1c]])
       m.face(k,edge(j,a),edge(j+1,a),edge(j+1,b),edge(j,b))
   }
 }
 for(const s of [36,42,48,54,60,66]){
   const at=frame(branch,s),pt=(x,h)=>at(-2.19+x,h)
   const k=0x342d25,y=0xf7ca35
   m.face(curb,pt(-.037,.03),pt(.037,.03),pt(.037,.92),pt(-.037,.92))
   m.face(y,pt(-.31,.86),pt(.31,.86),pt(.31,1.78),pt(-.31,1.78))
   for(const sign of [-1,1]){
     const q=(x,h)=>{const p=pt(x,1.32+sign*h),d=branch.along(s);return [p[0]-d.x*.008,p[1],p[2]-d.z*.008]}
     m.face(k,q(.24,0),q(-.065,.418),q(-.266,.418),q(.035,0))
   }
 }
}
// 既存の外周舗装はそのまま使う。高架部と北の分岐だけを補う。
export function roadway(group,light){
 // taxi-access.js の車道外縁で止まる出庫路から環道側へ。既存面の折点に合わせる。
 const exit=shapes()
 const tip=(a,q)=>{const [x,z]=A(a,q);return [x,.012,z]}
 exit.face(ka,tip(-34.3,10.2),tip(-30.4,14),tip(-47.6,14),tip(-47.6,10.2))
 exit.finish(group,light,'第1出庫・環道側の接続・舗装')
 for(const p of [road,branch]){
   const ramp=p===road,end=ramp?p.length:p.mark(-3)
   const base=shapes(),metal=shapes()
   const edge=ramp?[-5.72,9.28]:[-2.08,9.1]
   let next=0
   while(next<end){
     const s=next
     next=Math.min(end,s+2)
     const a=frame(p,s),b=frame(p,next)
     const strip=(geom,k,l,r,h=0,t=h)=>geom.face(k,a(l,h),b(l,h),b(r,t),a(r,t))
     const line=(q,w=.145)=>strip(base,white,q-w/2,q+w/2,.005)
     const [l,r]=edge
     strip(base,ka,l,r)
     if(!ramp&&s<23)continue
     line(l+.38);line(r-.38)
     if(ramp){
       for(const q of [-1.78,5.21]){
         if(s%10<5)line(q,.16)
         if(s>250&&s%4===0){line(q-.32,.12);line(q+.32,.12)}
       }
       if(s>245){
         for(const q of [l,r,1.79]){
           const sign=q===r?-1:1,w=q===1.79?.31:.252,u=q+w*sign
           const bottom=q===1.79?0:-.62
           strip(metal,curb,q,q,bottom,.655)
           strip(metal,0x999a9b,u,u,bottom,.655)
           strip(metal,0xc7c9c8,q,u,.655)
           if(q===1.79)continue
           for(const h of [.82,1.25])strip(metal,curb,q,q,h,h+.049)
           metal.face(0xa9aeb2,a(q,.65),a(u,.65),a(u,1.31),a(q,1.31))
         }
         strip(metal,0x777777,l,r,-.62)
         // 上り勾配の側壁。
         if(s<515)for(const q of [l,r]){
           const u=a(q,-.6),v=b(q,-.6)
           metal.face(0x9b9b98,u,v,[v[0],0,v[2]],[u[0],0,u[2]])
         }
       }else if(s%8===0)line(1.79)
     }else{
       if(s%10<6)line(3.52)
       for(const q of [l,r])strip(metal,curb,q,q,0,.34)
     }
   }
   if(!ramp){
     guide(metal)
     // 第2北端の入出庫部。既存平面の境界 x=-197.63 まで。
     const point=(x,z)=>{const [a,b]=W(x,z);return [a,.017,b]}
     base.face(ka,point(-224.2,749.9),point(-212.7,749.9),point(-210,781),point(-224.2,781))
     base.face(ka,point(-224.2,781),point(-197.63,781),point(-197.63,810),point(-216,810),point(-224.2,800))
   }
   const label=ramp?'夢洲南高架橋':'観光外周道路から第2北端へ'
   base.finish(group,light,label+'・舗装')
   metal.finish(group,light,label+'・防護柵',true)
 }
}
// 門扉の方式・幅は未同定。横断線を空ける動きだけを仮の可搬柵で表す。
export function closure(group,light,p){
 const root=new T.Group(),c=p.at(p.gate),d=p.along(p.gate)
 root.name=p.first?'第1交通ターミナル入口':'観光外周道路・進入制限'
 group.add(root)
 root.position.copy(c);root.rotation.y=Math.atan2(d.x,d.z)
 const center=p.first?0:1.81,reach=p.first?1.88:3.47
 const leaves=[]
 for(const side of [-1,1]){
   const g=shapes(),sign=side
   function panel(x,y,z,w,h,depth,k){
     const a=x*sign,b=(x+w)*sign
     const v=(u,t,e)=>[u,y+h*t,z+depth*e]
     for(const e of [0,1]){
       g.face(k,v(a,0,e),v(a,1,e),v(b,1,e),v(b,0,e))
       g.face(k,v(a,e,0),v(a,e,1),v(b,e,1),v(b,e,0))
     }
     for(const u of [a,b])g.face(k,v(u,0,0),v(u,1,0),v(u,1,1),v(u,0,1))
   }
   for(const x of [.025,reach-.16]){
     panel(x-.064,0,-.155,.189,.067,.31,0x373638)
     panel(x,.067,-.034,.058,.84,.068,0xe6a239)
   }
   for(const y of [.36,.784])for(let i=0;i<12;i++)
     panel(i*reach/12,y,-.032,reach/12,.081,.064,i%2?0xffcc50:0x393836)
   const leaf=g.finish(root,light,'側方へ退避する仮柵',true)
   leaves.push({leaf,side})
 }
 return value=>{
   const angle=value*Math.PI/2
   for(const {leaf,side} of leaves){
     leaf.rotation.y=side*angle
     leaf.position.set(center+side*reach*(1-Math.cos(angle)),0,reach*Math.sin(angle))
   }
 }
}
