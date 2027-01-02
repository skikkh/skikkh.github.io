// 大屋根リングの柱の間にある設備の囲い、木の縦格子6か所。北の1か所（fixtures.js の northTimberScreens）と同じ物。
// これまで屋上の金網と同じ半透明の灰色で描いていた。格子の位置と割り付けは元の面のまま使い、木と奥の下地の色を付ける。
// 根拠: 協会の360度実写 573-4（西）、531-2（北西）、662-1（北）。ほかの4か所は、面の割り付けが同じことからの推定。
import * as T from './lib/three.module.min.js'
// 中心X, 中心Z, 向き, 半分の奥行（放射方向）, 半分の幅, 下端, 上端
export const screens=[[287.5639,168.5338,0.5291,3.4214,7.3623,0.6,3.65],[-174.5355,-283.9721,-2.1218,3.5057,7.1059,0.2,3.18],[-250.1396,220.2416,2.4196,3.346,6.9464,0.5,3.6],[58.7224,328.0053,1.3935,3.3452,6.944,0.5,3.6],[-333.303,3.8475,3.1353,3.5023,5.3013,0.66,3.64],[258.5817,210.2538,0.6993,3.344,1.5451,0.5,3.6]]
// 屋上の金網の面から6か所を抜き出す。戻り値は [面の番号, 囲いの番号] の並び。
export function screenFaces(position,index){
  const out=[]
  for(let i=0;i<index.length;i+=3){
    if(index[i]===index[i+1])continue
    let site=-1
    for(let k=0;k<3;k++){
      const x=position[3*index[i+k]],y=position[3*index[i+k]+1],z=position[3*index[i+k]+2]
      if(y>3.75){site=-1;break}
      const n=screens.findIndex(([a,b,t,h,w,lo,hi])=>{const c=Math.cos(t),s=Math.sin(t),p=x-a,q=z-b;return Math.abs(p*c+q*s)<h+.03&&Math.abs(q*c-p*s)<w+.03&&y>lo-.03&&y<hi+.03})
      if(n<0||k&&n!==site){site=-1;break}
      site=n
    }
    if(site>=0)out.push([i,site])
  }
  return out
}
export function ringScreens(scene,light){
  const src=scene.children.find(m=>m.userData.group===200)?.geometry
  if(!src?.index?.array||!src.attributes.position.array)return
  const P=src.attributes.position.array,I=src.index.array,faces=screenFaces(P,I)
  screens.forEach(([a,b,t,h,w,lo,hi],site)=>{
    const c=Math.cos(t),s=Math.sin(t),map=new Map(),pos=[],rgb=[],index=[]
    for(const [i,n] of faces){
      if(n!==site)continue
      for(let k=0;k<3;k++){
        const j=I[i+k]
        if(!map.has(j)){
          const x=P[3*j],y=P[3*j+1],z=P[3*j+2],u=(z-b)*c-(x-a)*s,v=(x-a)*c+(z-b)*s
          const depth=Math.max(Math.abs(u)-w,Math.abs(v)-h)+.13,along=Math.abs(u)>w-.14?v:u
          const f=(.95+.05*Math.sin(along*37))*(.74+.26*Math.min(1,Math.max(0,depth*8)))
          // 元の面は下端が床から20〜66cm浮く。実写では床のすぐ上まで格子がある。
          map.set(j,pos.length/3);pos.push(x,y<screens[site][5]+.12?.05:y,z)
          rgb.push(...(depth<-.015?[74,54,41]:[176*f,122*f,80*f]))
        }
        index.push(map.get(j))
      }
    }
    if(!index.length)return
    // 100mより遠くでは、四方の面を1枚ずつの板で描く。色は、外を向いた格子の面積と、その間に見える奥の下地の割合から出す。
    const near=index.length,back=[74,54,41]
    for(const [nu,nv]of [[1,0],[-1,0],[0,1],[0,-1]]){
      const edge=nu?w:h,half=nu?h:w,face=2*half*(hi-lo);let area=0;const sum=[0,0,0]
      for(let i=0;i<near;i+=3){
        const q=[0,1,2].map(k=>{const j=3*index[i+k],x=pos[j]-a,z=pos[j+2]-b;return [z*c-x*s,pos[j+1],x*c+z*s]})
        if(!q.every(p=>(nu?p[0]*nu:p[2]*nv)>edge-.14))continue
        const e=q[1].map((v,k)=>v-q[0][k]),f=q[2].map((v,k)=>v-q[0][k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
        if(l<1e-9||Math.abs(nu?n[0]:n[2])/l<.7)continue
        // 格子の表と裏を2回数えないよう、面積は半分にする。
        area+=l/4;for(let k=0;k<3;k++)sum[k]+=l/4*(rgb[3*index[i]+k]+rgb[3*index[i+1]+k]+rgb[3*index[i+2]+k])/3
      }
      const cover=Math.min(1,area/face),tone=area?sum.map((v,k)=>v/area*cover+back[k]*(1-cover)):back,j=pos.length/3
      for(const [p,y]of [[-half,.05],[half,.05],[half,hi],[-half,hi]]){const u=nu?nu*edge:p,v=nu?p:nv*edge;pos.push(a+v*c-u*s,y,b+v*s+u*c);rgb.push(...tone)}
      // 外向きになる巡りを選ぶ。
      const P=k=>[pos[3*(j+k)],pos[3*(j+k)+1],pos[3*(j+k)+2]],A=P(0),B=P(1),D=P(2),e=B.map((v,k)=>v-A[k]),f=D.map((v,k)=>v-A[k]),out=(e[1]*f[2]-e[2]*f[1])*(A[0]+D[0]-2*a)+(e[0]*f[1]-e[1]*f[0])*(A[2]+D[2]-2*b)
      for(const k of out>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])index.push(j+k)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(index);g.computeBoundingSphere()
    const m=new T.Mesh(g,light.material(5,null,[1.2,1.2,1.2],true));m.name='リングの柱間の木格子 '+site
    const all=index.length;g.setDrawRange(0,near);m.onBeforeRender=(r,root,camera)=>{const e=camera.matrixWorld.elements;if(Math.hypot(e[12]-a,e[13]-2,e[14]-b)>100)g.setDrawRange(near,all-near);else g.setDrawRange(0,near)}
    scene.add(m)
  })
  // 面の番号は保ち、抜き出した面だけ金網の描画から外す。
  for(const [i] of faces)I[i+1]=I[i+2]=I[i]
  src.index.needsUpdate=true
}
