// 広い草地の足元を埋める草。遠くから見る大きな株のすき間に平らな緑が見えないよう、カメラの近くだけ、普通の大きさの株を敷き詰める（S44）。
// field: {x,z,s,nx,nz,kind,y} 升の表（kind 0=草なし、1〜4=草の枯れ具合、5以上=低木の下も草）。big: 近くでは隠す大きな株の束。
// 株の位置は升の番号だけで決まるので、離れて戻っても同じ所に同じ株が立つ。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
// [敷き詰める距離, 粗い形で敷く距離, 1升の一辺の株数]
export const fillReach=mobile=>mobile?[7,0,3]:[13,34,3]
const hash=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return ((n^n>>>16)>>>0)/4294967296}
export function fillRows(field,px,pz,mobile){
  const {x:X,z:Z,s:S,nx,nz,kind,y}=field,[near,far,k]=fillReach(mobile),close=[],away=[],R=Math.max(near,far)
  const at=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&kind[j*nx+i]?y[j*nx+i]:null
  const i0=Math.max(0,Math.floor((px-R-X)/S)),i1=Math.min(nx-1,Math.floor((px+R-X)/S)),j0=Math.max(0,Math.floor((pz-R-Z)/S)),j1=Math.min(nz-1,Math.floor((pz+R-Z)/S))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const q=j*nx+i;if(!kind[q])continue
    for(let c=0;c<k*k;c++){
      const id=q*16+c,a=hash(id),b=hash(id+7e6),e=hash(id+2e7),f=hash(id+4e7),u=(c%k+.5+(a-.5)*.9)/k,v=(Math.floor(c/k)+.5+(b-.5)*.9)/k
      const x=X+(i+u)*S,z=Z+(j+v)*S,d=Math.hypot(x-px,z-pz)
      if(d>=R)continue
      const fine=d<near;if(!fine&&(c%2||d>=far))continue
      // 高さは、まわりの升の値をなめらかにつなぐ。
      const I=Math.floor(i+u-.5),J=Math.floor(j+v-.5),tx=i+u-.5-I,tz=j+v-.5-J;let sum=0,w=0
      for(const [m,n,g] of [[I,J,(1-tx)*(1-tz)],[I+1,J,tx*(1-tz)],[I,J+1,(1-tx)*tz],[I+1,J+1,tx*tz]]){const h=at(m,n);if(h!==null){sum+=g*h;w+=g}}
      const dry=Math.min(4,kind[q]),wide=(fine?.36+.16*e:.62+.2*e)*(mobile?1.35:1)
      ;(fine?close:away).push([x,sum/w-.015,z,wide,(.30+.26*f)*(1+.1*dry),6.2831853*hash(id+6e7),.70+.02*dry+.2*e,.86+.06*dry+.08*f])
    }
  }
  return [close,away]
}
export function fieldFill(scene,material,skyView,field,big,mobile){
  const [near]=fillReach(mobile),m4=new T.Matrix4(),tint=new T.Color(),cap=mobile?[700,0]:[2600,5200];let sets=null,last=null,hidden=[]
  const {x:X,z:Z,s:S,nx,nz}=field
  const restore=()=>{for(const [m,i,sx] of hidden){m.instanceMatrix.array.set(sx,16*i);m.instanceMatrix.needsUpdate=true}hidden=[]}
  return p=>{
    // 会場の中から見る間は何もしない。
    const i=Math.floor((p.x-X)/S),j=Math.floor((p.z-Z)/S),R=20
    const on=i>-R&&j>-R&&i<nx+R&&j<nz+R&&p.y<9
    if(!on){if(last){restore();for(const m of sets||[])m.visible=false;last=null}return}
    if(last&&Math.hypot(p.x-last[0],p.z-last[1])<.6)return
    const rows=fillRows(field,p.x,p.z,mobile);last=[p.x,p.z];restore()
    if(!sets){
      if(!rows[0].length&&!rows[1].length)return
      sets=[longTuft(false),...(mobile?[]:[sparse()])].map((g,k)=>{const m=new T.InstancedMesh(skyView(g),material,cap[k]);m.name='空き地の足元の草・'+['近景','中景'][k];m.setColorAt(0,tint.setRGB(1,1,1));m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false;scene.add(m);return m})
    }
    sets.forEach((m,k)=>{
      const n=m.count=Math.min(cap[k],rows[k].length);m.visible=n>0
      for(let q=0;q<n;q++){const [x,y,z,w,h,a,v,hue]=rows[k][q],c=w*Math.cos(a),s=w*Math.sin(a);m.setMatrixAt(q,m4.set(c,0,-s,x,0,h,0,y,s,0,c,z,0,0,0,1));m.setColorAt(q,tint.setRGB(v*hue,v,v*(2-hue)))}
      if(n)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    })
    // 葉の幅が広く見える大きな株は、足元では隠す。
    for(const m of big){
      const b=m.boundingSphere;if(Math.hypot(b.center.x-p.x,b.center.z-p.z)>b.radius+near)continue
      const a=m.instanceMatrix.array
      for(let q=0;q<m.count;q++)if(Math.hypot(a[16*q+12]-p.x,a[16*q+14]-p.z)<near-1){hidden.push([m,q,a.slice(16*q,16*q+16)]);for(let e=0;e<12;e++)a[16*q+e]=0;m.instanceMatrix.needsUpdate=true}
    }
  }
}
// 中景の形。近い形の葉のうち、葉ごとに先の三角だけを残すと細くなりすぎるので、株の平均の色の三角6枚で表す。
export function sparse(){
  const src=longTuft(false),c=src.attributes.color,mean=[0,0,0];for(let i=0;i<c.count;i++)for(let k=0;k<3;k++)mean[k]+=c.getComponent(i,k)/c.count
  const pos=[],nor=[],col=[],uv=[]
  for(let k=0;k<6;k++){
    const a=k*2.399963,d=.55*Math.sqrt((k+.5)/6),x=d*Math.cos(a),z=d*Math.sin(a),t=a*1.7,u=.13*Math.cos(t),v=.13*Math.sin(t),h=.7+.3*((k*.618)%1)
    for(const [i,y,j,l] of [[x-u,0,z-v,.82],[x+u,0,z+v,.82],[x*1.5,h,z*1.5,1.2]]){pos.push(i,y,j);const q=Math.hypot(.4,1);nor.push(.4*Math.cos(a)/q,1/q,.4*Math.sin(a)/q);col.push(...mean.map(e=>e*l));uv.push(0,y)}
  }
  const g=new T.BufferGeometry();for(const [n,d,k] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(d,k))
  g.setIndex(Array.from({length:18},(_,i)=>i));return g
}
