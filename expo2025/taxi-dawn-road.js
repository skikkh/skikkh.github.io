import * as T from './lib/three.module.min.js'
import {road,branch,W,A,bend,join,breaks,bridgeFrame,foot,footFrame} from './taxi-dawn-path.js'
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
 if(p===road&&s>=bend)return bridgeFrame(s)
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
   // 第2分岐。台と反射帯を同じ車路基準で組み、先端の暗い抜けを残す。
   const t=.188
   for(let j=0;j<4;j++){
     const corner=(k,h)=>point(k%4<2?t:-t,h,(k+1)%4<2?t:-t)
     m.face(0x383637,corner(j,0),corner(j+1,0),corner(j+1,.033),corner(j,.033))
   }
   m.face(0x393737,point(-t,.033,-t),point(-t,.033,t),point(t,.033,t),point(t,.033,-t))
   for(let j=0;j<12;j++){
     const edge=(i,y)=>point((.155-.18*y)*Math.cos(i*Math.PI/6),y,(.155-.18*y)*Math.sin(i*Math.PI/6))
     for(const [a,b,k] of [[.033,.35,0xe34b1c],[.35,.47,white],[.47,.67,0xe34b1c]])
       m.face(k,edge(j,a),edge(j+1,a),edge(j+1,b),edge(j,b))
   }
   m.face(0x522716,...Array.from({length:12},(_,j)=>point(.0344*Math.cos(j*Math.PI/6),.67,.0344*Math.sin(j*Math.PI/6))))
 }
 for(const s of [36,42,48,54,60,66]){
   const at=frame(branch,s),d=branch.along(s)
   const pt=(x,h,z=0)=>{const p=at(-2.19+x,h);return [p[0]+d.x*z,p[1],p[2]+d.z*z]}
   const k=0x342d25,y=0xf7ca35
   // 山形板の正面位置を保持して小口・背面・支持柱に厚みを持たせる。
   function slab(l,r,b,t,z,w,front,back){
     m.face(front,pt(l,b,z),pt(r,b,z),pt(r,t,z),pt(l,t,z))
     m.face(back,pt(l,b,z+w),pt(l,t,z+w),pt(r,t,z+w),pt(r,b,z+w))
     for(const x of [l,r])m.face(back,pt(x,b,z),pt(x,t,z),pt(x,t,z+w),pt(x,b,z+w))
     for(const h of [b,t])m.face(back,pt(l,h,z),pt(l,h,z+w),pt(r,h,z+w),pt(r,h,z))
   }
   slab(-.037,.037,0,1.735,.036,.074,curb,0x8b8e8c)
   slab(-.31,.31,.86,1.78,0,.036,y,0x929897)
   for(const sign of [-1,1]){
     const q=(x,h)=>pt(x,1.32+sign*h,-.008)
     m.face(k,q(.24,0),q(-.065,.418),q(-.266,.418),q(.035,0))
   }
 }
}
const soffit=s=>-.62-.48*Math.max(0,(s-bend)/(join-bend))
// 東広場の擁壁端から外周車道へ。桁の側面を閉じ、上の柵を両側で受ける。
function landing(base,metal){
 const last=bridgeFrame(road.length)
 for(let i=1;i<foot.length;i++){
   const a=footFrame(foot[i-1]),b=footFrame(foot[i])
   base.face(ka,a(0),b(0),b(1),a(1))
   // 外周の帯3の路肩線と中央線までつなぐ。端部は車道側へ縁石の幅だけ寄せる。
   const stripe=(t,u,v)=>{
     const k=(t-foot[0])/(foot.at(-1)-foot[0]),d=u+(v-u)*k,f=footFrame(t)
     return [f(d-.0047,.008),f(d+.0047,.008)]
   }
   for(const [u,v] of [[.015,.49/15.5],[.5,7.51/15.5],[.975,1-.49/15.5]]){
     let before=stripe(foot[i-1],u,v)
     for(let j=1;j<=8;j++){
       const after=stripe(foot[i-1]+(foot[i]-foot[i-1])*j/8,u,v)
       base.face(white,before[0],after[0],after[1],before[1])
       before=after
     }
   }
   // 歩道側の舗装は縁石から、柵だけは擁壁の既設の笠木から始める。
   const rail=i===1?(k,h)=>last(k*15-5.72,h):a
   for(const k of [0,1]){
     const u=a(k),v=b(k),r=k?1-.083/15:.083/15
     metal.face(curb,u,v,[v[0],0,v[2]],[u[0],0,u[2]])
     for(const q of [k,r])metal.face(0xb5b2ad,rail(q,.574),b(q,.574),b(q,.746),rail(q,.746))
     metal.face(0xb5b2ad,rail(k,.746),b(k,.746),b(r,.746),rail(r,.746))
     const posts=[foot[i-1],(foot[i-1]+foot[i])/2]
     if(i===foot.length-1){
       posts.push(foot[i]-.083)
       metal.face(0xb5b2ad,b(k,.574),b(k,.746),b(r,.746),b(r,.574))
     }
     const post=x=>{
       const f=(x-foot[i-1])/(foot[i]-foot[i-1])
       return (q,y=0)=>{const p=rail(q,y),v=b(q,y);return p.map((n,j)=>n+(v[j]-n)*f)}
     }
     for(const t of posts){
       const l=post(t),h=post(t+.083)
       for(const q of [k,r])metal.face(0xbcc1c3,l(q),h(q),h(q,.674),l(q,.674))
       for(const f of [l,h])metal.face(0xbcc1c3,f(k),f(r),f(r,.674),f(k,.674))
     }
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
     // 取付部の標高折点をまたぐと白線が沈む。折点で切り、次の2m刻みに戻る。
     if(ramp&&s>=join)next=Math.min(end,Math.floor(s/2)*2+2,breaks.find(u=>u>s)??end)
     const a=frame(p,s),b=frame(p,next)
     const strip=(geom,k,l,r,h=0,t=h)=>geom.face(k,a(l,h),b(l,h),b(r,t),a(r,t))
     const line=(q,w=.145)=>strip(base,white,q-w/2,q+w/2,ramp&&s>=join?.008:.005)
     const [l,r]=edge
     // カーブと勾配が重なる所で、全幅を斜めに結ぶ面に白線が沈まないようにする。
     if(ramp&&s<join&&(s>=bend||Math.abs(a(0)[1]-b(0)[1])>.08)){
       strip(base,ka,l,-1.78)
       strip(base,ka,-1.78,1.79)
       strip(base,ka,1.79,5.21)
       strip(base,ka,5.21,r)
     }else if(!ramp||s<join)strip(base,ka,l,r)
     // 取付部の既設面には標示と中央分離帯だけを載せる。
     if(!ramp&&s<23)continue
     line(l+.38);line(r-.38)
     if(ramp){
       for(const q of [-1.78,5.21]){
         if(s<246){
           if(s%10<5)line(q,.16)
         }else{
           // 高架の車線境界には2列の短い破線。間にはみ出す長い線をなくす。
           for(let j=0;j<2;j++){
             const mark=t=>frame(p,s+(next-s)*t)
             const start=mark(.5*j+.06),finish=mark(.5*j+.34)
             for(const q1 of [q-.145,q+.145]){
               base.face(white,start(q1-.088,.011),finish(q1-.088,.011),finish(q1+.088,.011),start(q1+.088,.011))
             }
           }
         }
       }
       if(s>245){
         // 両端の路肩、中央分離帯の短線。曲率に合わせて2 mごとに地面を参照。
         for(const q of [l+.67,1.39,2.5,r-.67]){
           const at=frame(p,s+(next-s)*.49)
           base.face(white,a(q-.11,.011),at(q-.11,.011),at(q+.11,.011),a(q+.11,.011))
         }
         if(s%14===0){
           for(const [q,u] of [[1.19,-.25],[2.69,4.13]]){
             const at=frame(p,s+(next-s)*.84)
             base.face(white,a(q-.105,.015),at(u-.058,.015),at(u+.058,.015),a(q+.105,.015))
           }
         }
         for(const q of s>=join?[1.79]:[l,r,1.79]){
           const sign=q===r?-1:1,w=q===1.79?.31:.252,u=q+w*sign
           const bottom=t=>q===1.79?0:soffit(t)
           metal.face(curb,a(q,bottom(s)),b(q,bottom(next)),b(q,.655),a(q,.655))
           metal.face(0x999a9b,a(u,bottom(s)),b(u,bottom(next)),b(u,.655),a(u,.655))
           strip(metal,0xc7c9c8,q,u,.655)
           if(q===1.79){
             if(next===end)metal.face(curb,b(q),b(u),b(u,.655),b(q,.655))
             continue
           }
           if(next===join)metal.face(curb,b(q,soffit(next)),b(u,soffit(next)),b(u,.655),b(q,.655))
           // 白い笠木と細い支柱。欄間は視線が通るようにして背後の道路を残す。
           const inner=q+sign*.078
           for(const h of [.696,1.42]){
             strip(metal,0xbcc3c7,inner,inner,h,h+.055)
             strip(metal,0xe4e7e6,q,inner,h+.055)
           }
           const at=frame(p,Math.min(next,s+.065))
           metal.face(0xc7ccce,a(inner,.65),at(inner,.65),at(inner,1.476),a(inner,1.476))
           metal.face(0x919ba3,a(q,.65),a(inner,.65),a(inner,1.476),a(q,1.476))
           metal.face(0xadb4bb,at(q,.65),at(inner,.65),at(inner,1.476),at(q,1.476))
         }
         // 橋上の照明柱。支点は分離帯に置き、近接する外周道路と同じ形の灯具を使う。
         if(s%42===0){
           const q=1.945,tone=0x3b4147
           const post=(mid,bottom,top,w,z,k)=>{
             const front=frame(p,s-z),back=frame(p,s+z)
             const left=mid-w,right=mid+w
             for(const end of [front,back])metal.face(k,end(left,bottom),end(right,bottom),end(right,top),end(left,top))
             for(const x of [left,right])metal.face(k,front(x,bottom),back(x,bottom),back(x,top),front(x,top))
             for(const h of [bottom,top])metal.face(k,front(left,h),front(right,h),back(right,h),back(left,h))
           }
           post(q,.6,1.09,.132,.164,0x85878a)
           post(q,1.06,12.04,.074,.074,tone)
           for(const side of [-1,1]){
             post(q+side*.28,11.93,12.048,.31,.106,tone)
             post(q+side*.36,11.903,11.931,.17,.093,0xb9bdba)
           }
         }
         if(s<join){
           // 東広場の桁厚は接合断面で1.1m。外壁と桁裏を同じ断面まで延ばす。
           metal.face(0x777777,a(l,soffit(s)),b(l,soffit(next)),b(r,soffit(next)),a(r,soffit(s)))
         }
         // 上り勾配の側壁。
         if(s<515)for(const q of [l,r]){
           const u=a(q,-.6),v=b(q,-.6)
           metal.face(0x9b9b98,u,v,[v[0],0,v[2]],[u[0],0,u[2]])
         }
         if(next===516){
           const u=b(l,soffit(next)),v=b(r,soffit(next))
           metal.face(0x9b9b98,[u[0],0,u[2]],[v[0],0,v[2]],v,u)
         }
       }else if(s%8===0)line(1.79)
     }else{
       if(s%10<6)line(3.52)
       for(const q of [l,r])strip(metal,curb,q,q,0,.34)
     }
   }
   if(ramp)landing(base,metal)
   else{
     guide(metal)
     // 第2北端。西広場は district の回転のみなので、接する2点の局所Xだけ W の倍率を除く。
     const point=(x,z)=>{const [a,b]=W(x,z);return [a,.017,b]}
     const [ox,oz]=W(0,0),[ux,uz]=W(1,0),dx=ux-ox,dz=uz-oz
     const plazaX=Math.fround(-197.63)/Math.hypot(dx,dz)
     const plaza=z=>{
       const [x,b]=W(plazaX,z),Z=Math.fround(b)
       // 単精度で刻みの粗い世界Zを先に確定し、広場の辺に沿ってXを求める。
       return [x-(Z-b)*dz/dx,.017,Z]
     }
     base.face(ka,point(-224.2,749.9),point(-212.7,749.9),point(-210,781),point(-224.2,781))
     // 新設路の始端は yumeshima-road.js の north[0] と同じ2点で固定。
     base.face(ka,point(-224.2,781),plaza(781),plaza(810),point(-203.63,810),point(-216,810),point(-224.2,800))
   }
   const label=ramp?'夢洲南高架橋':'観光外周道路から第2北端へ'
   base.finish(group,light,label+'・舗装')
   metal.finish(group,light,label+'・防護柵',true)
 }
}
// 現地の記憶による黄一色のバー。支点・高さ・開放動作は推定。
// 第1は第1走行車線の車両入口、外周道路は分岐前の2車線をまたぐ。
export function closure(group,light,p){
 const root=new T.Group(),c=p.at(p.gate),d=p.along(p.gate)
 root.name=p.first?'第1交通ターミナル入口':'観光外周道路・進入制限'
 group.add(root)
 root.position.copy(c);root.rotation.y=Math.atan2(d.x,d.z)
 const start=p.first?-1.94:-1.74,end=p.first?1.83:5.24
 const y=1.02,yellow=0xffca19
 const box=(g,x,y,z,w,h,r,color)=>{
   const l=x-w*.5,b=y-h*.5,n=z-r*.5
   const v=(a,d,e)=>[l+w*a,b+h*d,n+r*e]
   for(const u of [0,1]){
     const i=1-u
     g.face(color,v(0,0,u),v(i,u,u),v(1,1,u),v(u,i,u))
     g.face(color,v(u,0,0),v(u,i,u),v(u,1,1),v(u,u,i))
     g.face(color,v(0,u,0),v(u,u,i),v(1,u,1),v(i,u,u))
   }
 }
 const mount=shapes(),arm=shapes()
 box(mount,start,.055,0,.45,.11,.55,0x505159)
 box(mount,start,.17,0,.31,.12,.33,0x34353b)
 box(mount,start,.652,0,.253,.858,.265,0x50525a)
 box(mount,start,.74,-.132,.222,.59,.018,0x929298)
 box(mount,start,y,0,.296,.25,.294,0x414449)
 box(mount,start,y,-.155,.162,.16,.082,0x1f242a)
 box(mount,start,y,-.252,.10,.10,.03,0xabb0ae)
 for(const a of [-.159,.159])for(const b of [-.214,.214])
   box(mount,start+a,.129,b,.052,.036,.052,0x76777c)
 mount.finish(root,light,'遮断棒の支点と固定金具',true)
 const length=end-start
 box(arm,(length-.092)*.5,0,0,length+.092,.103,.073,yellow)
 box(arm,.079,0,0,.308,.136,.092,0x5b6067)
 const beam=arm.finish(root,light,'黄色い遮断棒',true)
 beam.position.set(start,y,-.205)
 // 不透明な車と遮断棒にだけ、前フレームを残さないための印を付ける。
 beam.material.fragmentShader=beam.material.fragmentShader.replace('vec4(clamp(haze(result,P),0.,16.),1.)','vec4(clamp(haze(result,P),0.,16.),0.)')
 return (t,visible=true)=>{
   root.visible=visible
   beam.rotation.z=t*1.53589
 }
}
