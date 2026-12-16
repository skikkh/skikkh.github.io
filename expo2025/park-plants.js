// いのちパーク南東・南西。地上の主幹と枝の広がりは会期測量、残る葉と株元は協会 Inochi-32 と35。
// 各7バイトは接続先、X・Z (2cm)、Y (2.5cm)、半径 (mm)、枝先の葉の相対量。
// 上部の接続、葉形・色と下草の密度は描画近似。撮影日と樹種は未同定。
const trees=[
 [-54.597,139.889,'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'],
 [-16.775,179.278,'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']
]
export function localPlant(x,z){
 return x===-54.573&&z===139.986||x===-16.801&&z===179.193
}
export function measuredPlants(T,scene,mat){
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const tau=2*Math.PI
 // 遠景も同じ節と枝の接続を使い、見えない細片だけをまとめる。
 function shape(n,code,far){
   let seed=n?5456:5395
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const data=atob(code),byte=i=>data.charCodeAt(i),pts=[],children=[]
   for(let j=0;j<data.length;j+=7){
     const parent=byte(j)+256*byte(j+1)
     const p=V((byte(j+2)<<24>>24)*.02,byte(j+3)*.025,(byte(j+4)<<24>>24)*.02)
     children.push(0)
     if(parent!==65535)children[parent]++
     pts.push([parent,p,byte(j+5)*.001,byte(j+6)/255])
   }
   const pos=[],rgb=[],ix=[]
   function point(p,c,f){
     pos.push(p.x,p.y,p.z)
     rgb.push(Math.min(255,c[0]*f),Math.min(255,c[1]*f),Math.min(255,c[2]*f))
     return pos.length/3-1
   }
   const axis=V(0,1,0),east=V(1,0,0)
   function rod(a,b,ra,rb,c,sides){
     const d=b.clone().sub(a)
     if(d.lengthSq()<.000029)return
     d.normalize()
     const h=V().crossVectors(d,Math.abs(d.y)>.85?east:axis).normalize(),v=V().crossVectors(d,h)
     const start=pos.length/3
     for(let j=0;j<sides;j++){
       const angle=j*tau/sides,k=start+2*j,l=start+2*((j+1)%sides)
       const u=h.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle))
       const f=.83+.28*rand()
       point(a.clone().addScaledVector(u,ra).addScaledVector(d,-.3*ra),c,f*(a.y<.05?.54:.98))
       point(b.clone().addScaledVector(u,rb).addScaledVector(d,.32*rb),c,f)
       ix.push(k,l,k+1,l+1,k+1,l)
       if(j>=2)ix.push(start,start+2*j,start+2*j-2,start+1,start+2*j-1,start+2*j+1)
     }
   }
   function blade(a,angle,len,w,up,c,f){
     const h=V(Math.cos(angle),0,Math.sin(angle))
     const d=h.clone().multiplyScalar(len).addScaledVector(axis,up)
     const side=V(-h.z,.38*rand()-.19,h.x).multiplyScalar(w)
     const m=a.clone().addScaledVector(d,.47).addScaledVector(axis,.25*w)
     const k=point(a,c,.56*f)
     point(m.clone().add(side),c,.83*f)
     point(m.clone().addScaledVector(axis,.34*w),c,1.07*f)
     point(m.clone().sub(side),c,.94*f)
     point(a.clone().add(d),c,(.88+rand()*.27)*f)
     ix.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3)
   }
   // 上下を追跡した幹を滑らかにつなぐ。分岐で親と同じ太さの子を複製しない。
   const bark=n?[168,143,125]:[166,146,121]
   const forks=pts.map(()=>[]),branchStart=new Map()
   for(const [j,[id]]of pts.entries())if(id!==65535)forks[id].push(j)
   function spine(k){
     const [,p,r]=pts[k],kids=forks[k]
     for(const child of kids){
       const ids=[k,child]
       while(forks[ids.at(-1)].length===1)ids.push(forks[ids.at(-1)][0])
       const last=ids.at(-1)
       const rr=kids.length===1?r:Math.min(r,pts[child][2]*1.22)
       const m=far?3:rr>.029?10:rr>.013?7:rr>.007?5:4
       let u
       const first=pos.length/3
       const nodes=ids.map((i,j)=>{
         const p=pts[i][1].clone()
         if(j>0&&j<ids.length-1){
           p.multiplyScalar(.70).addScaledVector(pts[ids[j-1]][1],.15).addScaledVector(pts[ids[j+1]][1],.15)
         }
         return p
       })
       branchStart.set(last,nodes.at(-2))
       const profile=ids.map((i,j)=>j?Math.min(rr,pts[i][2]):rr)
       for(let j=0;j<ids.length;j++){
         const tangent=nodes[Math.min(j+1,ids.length-1)].clone().sub(nodes[Math.max(0,j-1)]).normalize()
         if(!u)u=V().crossVectors(tangent,Math.abs(tangent.y)>.85?east:axis).normalize()
         else u.addScaledVector(tangent,-tangent.dot(u)).normalize()
         const v=V().crossVectors(tangent,u)
         const center=nodes[j].clone().addScaledVector(tangent,j===0?-.34*rr:j===ids.length-1?.31*profile[j]:0)
         const radius=profile[j]
         for(let l=0;l<m;l++){
           const a=l*tau/m,spoke=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
           const variation=1+.21*(rand()-.5)+.078*Math.sin(6*a+j*.19+child)
           const next=point(center.clone().addScaledVector(spoke,radius*(.95+.1*rand())),bark,variation*(center.y<.08?.52:1))
           if(j){
             const b=l===m-1?next+1-m:next+1
             ix.push(next-m,b-m,next,next,b-m,b)
           }
         }
       }
       const end=pos.length/3-m
       for(let j=2;j<m;j++)ix.push(first,first+j,first+j-1,end,end+j-1,end+j)
       spine(last)
     }
   }
   for(const [j,[id]]of pts.entries())if(id===65535)spine(j)
   for(const [i,[parent,b,r,light]]of pts.entries()){
     if(parent===65535)continue
     const a=branchStart.get(i)

     if(children[i]||b.y<1.57)continue
     const d=b.clone().sub(a).normalize()
     seed=i+8191*(n+2)
     const leaf=n?light>.169:light>.018
     if(far&&!leaf)continue
     for(let j=0;j<(far?2:leaf?5:3);j++){
       const t=.24+j*(far?.55:.176),angle=rand()*tau,tip=a.clone().lerp(b,t)
       const end=tip.clone().addScaledVector(d,.096+.095*rand()).addScaledVector(V(Math.sin(angle),.46,Math.cos(angle)),.067+.056*rand())
       rod(tip,end,.0032,.00155,bark,3)
       if(!leaf)continue
       const count=far?3:(n?2:5)+Math.floor(5*light+rand()*2)
       for(let u=0;u<count;u++){
         const joint=tip.clone().lerp(end,(u+1)/count)
         const green=rand()<(n?.29:.82)
         blade(joint,angle+u*2.396,(.042+.041*rand())*(far?1.59:n?1:1.15),(.015+.017*rand())*(far?1.85:n?1:1.14),.027-.066*rand(),green?[122,159,61]:[182,146,64],.64+.5*rand())
       }
     }
   }
   // 低い葉群の開きと草丈。座板・脚から離し、葉元は植樹穴内の土へ埋める。
   for(let i=0;i<(far?72:168);i++){
     seed=(i+173)*107979+(n+1)*831713
     const a=tau*rand(),r=.25+.566*Math.sqrt(rand())
     const x=r*Math.cos(a),z=r*Math.sin(a)
     // 実測座板の支持脚と水平材に寄せない。
     const slot=(a+(n?.392:.15))*6
     const limit=Math.cos(slot)>.53?.838:.952
     const f=.48+.34*(1+Math.sin(a*3+.7))*.5+.3*rand()
     const cover=n?1:.57+.43*Math.max(0,Math.cos(a-.16))
     const high=((n?.161:.201)*f+.157*rand())*cover
     for(let j=0;j<(far?4:9);j++){
       const angle=tau*rand()
       const root=V(x+.074*(rand()-.5),.009,z+.074*(rand()-.5))
       const h=high*(.48+.44*rand()),w=(.009+.009*rand())*(far?1.8:1.)
       const base=point(root,[36,57,18],f)
       for(let s=1;s<=2;s++){
        const t=s*.5,d=(.042+.094*rand())*t*t
        const q=V(root.x+Math.cos(angle)*d,.009+h*(s===1?.71:1),root.z+Math.sin(angle)*d)
        const u=V(-Math.sin(angle)*w,0,Math.cos(angle)*w)
        const scale=Math.max(1,Math.hypot(q.x,q.z)/limit)
        q.x/=scale;q.z/=scale
        point(q.clone().addScaledVector(u,s===1?1:.09),[93,140,48],f*t+.23)
        point(q.clone().addScaledVector(u,s===1?-1:-.09),[120,146,48],f*t+.2)
       }
       ix.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4)
     }
   }
   if(n){
     // 235-3、主幹の手前左の葉群。
     for(let j=0;j<(far?7:12);j++){
       seed=76543+j*223331
       const a=tau*rand(),p=V(.342+.115*(rand()-.5),.01,.337+.111*(rand()-.5))
       const b=V(p.x+.125*Math.cos(a),.62+rand()*.425,p.z+.125*Math.sin(a))
       rod(p,b,.007,.003,[76,64,29],4)
       for(let i=0;i<22;i+=far?3:1){
         const t=.11+.89*(i+1)/22,l=a+2.39*i
         const q=p.clone().lerp(b,t)
         const end=q.clone().add(V(.075*Math.cos(l),.028,.075*Math.sin(l)))
         rod(q,end,.0021,.0014,[71,85,27],3)
         for(let u=0;u<(far?2:4);u++)blade(q.clone().lerp(end,.25+.25*u),l+u*1.87,.051+.044*rand(),.018+.023*rand(),.057-.091*rand(),[95,150,47],.62+.51*rand())
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
   g.setIndex(ix)
   g.computeVertexNormals()
   const normals=g.getAttribute('normal').array,packed=new Int8Array(normals.length)
   for(let i=0;i<packed.length;i++)packed[i]=Math.round(127*normals[i])
   g.setAttribute('normal',new T.Int8BufferAttribute(packed,3,true))
   // 有効範囲は原点から7m以内。座標の量子化誤差は軸当たり約0.11mm以下。
   const points=new Int16Array(pos.length)
   for(let i=0;i<points.length;i++)points[i]=Math.round(pos[i]*4681)
   g.setAttribute('position',new T.Int16BufferAttribute(points,3,true))
   return g
 }
 const list=trees.map(([ox,oz,code],n)=>{
   const coarse=shape(n,code,true)
   const m=new T.Mesh(coarse,mat)
   m.scale.setScalar(7)
   m.name='円内の実測株・'+(n?63:49)
   m.position.set(ox,0,oz)
   scene.add(m)
   let fine=null,close=false
   return p=>{
     const d=(p.x-ox)**2+(p.z-oz)**2+(p.y-2.5)**2
     if(close?d<43**2:d>=34**2)return
     close=!close
     if(close&&!fine)fine=shape(n,code,false)
     m.geometry=close?fine:coarse
   }
 })
 return p=>{list[0](p);list[1](p)}
}
