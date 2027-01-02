// 共通の手本「丸い葉の低木の植え込み」。枝先に葉が輪になって付く株が重なり合い、土を隠す。株の位置、本数、葉姿は描画近似で、樹種の同定ではない。
// 根拠: 公式VR 481・482（デジタルウォレットパークの前）、484（空中歩廊の足元と、トルコ館の東）の高精細の切り出しと空中写真。範囲と丈は測量の植え床の升。
import * as T from './lib/three.module.min.js'
// 実写でこの低木を確かめた植え床 [X0, Z0, X1, Z1]。写真の無い植え床へは広げない。
export const thickets=[[31,-299,40,-286],[22,-286,39,-279],[51,-294.5,59,-277],[46,-267,55,-252],[94,-282,113,-262]]
export const inThicket=(x,z)=>thickets.some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
// 半径1、高さ1。level 2=至近、1=近景、0=中景。
export function whorlTuft(level){
  const r=random(61723),pos=[],nor=[],col=[],uv=[],index=[]
  const put=(p,n,c,u,v)=>{pos.push(...p);nor.push(...n);col.push(...c);uv.push(u,v);return pos.length/3-1}
  const shoots=[20,40,54][level],ring=[4,7,9][level],size=[.36,.215,.175][level]
  for(let i=0;i<shoots;i++){
    // 枝先は半球の面に並べ、低い枝先ほど横を向く。
    const f=Math.sqrt((i+.5)/shoots),a=i*2.399963+.4*r(),c=Math.cos(a),s=Math.sin(a),up=Math.sqrt(Math.max(0,1-f*f)),q=.90+.16*r()
    const tip=[c*f*.84*q,(.13+.79*up)*q,s*f*.84*q],d=[c*f*.75,.55+.45*up,s*f*.75],dl=Math.hypot(...d);d.forEach((v,k)=>d[k]=v/dl)
    const root=[tip[0]*.35,tip[1]*.12,tip[2]*.35]
    if(level){
      const w=.010,g=[.27,.215,.135],m=tip.map((v,k)=>(v+root[k])/2+(k===1?.06:0)),k=[]
      for(const [p,e] of [[root,w],[m,w*.7],[tip,w*.4]])k.push(put([p[0]-s*e,p[1],p[2]+c*e],[0,1,0],g,0,-1),put([p[0]+s*e,p[1],p[2]-c*e],[0,1,0],g,0,-1))
      index.push(k[0],k[1],k[3],k[0],k[3],k[2],k[2],k[3],k[5],k[2],k[5],k[4])
    }
    const u=[d[2],0,-d[0]],ul=Math.hypot(...u)||1;if(Math.hypot(d[0],d[2])<1e-3){u[0]=1}else u.forEach((v,k)=>u[k]=v/ul)
    const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],fresh=r(),shade=(.34+.68*tip[1])*(.86+.28*r())
    // 上の輪は明るい新しい葉、その下に暗い古い葉の輪をもう1つ重ねる。
    for(const [low,n] of [[0,ring],[1,level?ring-2:2]])for(let j=0;j<n;j++){
      const g=j*6.283185/n+low*.45+.35*r(),open=(low?1.45:.62+.55*r()),l=size*(.78+.4*r())*(low?1.1:1),w=l*(level?.20:.30)
      const o=tip.map((q,k)=>q-d[k]*low*.13),e=d.map((q,k)=>q*Math.cos(open)+(u[k]*Math.cos(g)+v[k]*Math.sin(g))*Math.sin(open))
      const t=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]],tl=Math.hypot(...t)||1;t.forEach((q,k)=>t[k]=q/tl)
      const N=[d[0]*.55-e[0]*.2,.72+.2*d[1],d[2]*.55-e[2]*.2],nl=Math.hypot(...N);N.forEach((q,k)=>N[k]=q/nl)
      const h=shade*(low?.55:1)*(.88+.24*r()),y=low?0:fresh,C=[(.275+.13*y)*h,(.430+.13*y)*h,(.185+.035*y)*h]
      const at=(x,m,b=0)=>[0,1,2].map(k=>o[k]+e[k]*l*x+t[k]*w*m+(k===1?-.22*l*x*x+b*l:0))
      // 葉は先の3分の1がいちばん広い、へら形。
      if(level===2){
        const p=put(at(0,0),N,C.map(q=>q*.75),0,0),A=put(at(.38,-.62,.05),N,C,-1,.38),B=put(at(.38,.62,.05),N,C.map(q=>q*.93),1,.38),D=put(at(.72,-1,.05),N,C,-1,.72),E=put(at(.72,1,.05),N,C.map(q=>q*.93),1,.72),F=put(at(1,0),N,C.map(q=>q*1.1),0,1)
        index.push(p,B,A,A,B,E,A,E,D,D,E,F)
      }else if(level){
        const p=put(at(0,0),N,C.map(q=>q*.75),0,0),A=put(at(.65,-1),N,C,-1,.65),B=put(at(.65,1),N,C.map(q=>q*.95),1,.65),F=put(at(1,0),N,C.map(q=>q*1.1),0,1)
        index.push(p,B,A,A,B,F)
      }else{
        const p=put(at(0,0),N,C.map(q=>q*.8),0,0),A=put(at(.85,-1),N,C,-1,.85),B=put(at(.85,1),N,C,1,.85)
        index.push(p,B,A)
      }
    }
  }
  let top=0,wide=0
  for(let i=0;i<pos.length;i+=3){top=Math.max(top,pos[i+1]);wide=Math.max(wide,Math.hypot(pos[i],pos[i+2]))}
  for(let i=0;i<pos.length;i+=3){pos[i]/=wide;pos[i+2]/=wide;pos[i+1]/=top}
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(index);return g
}
// 遠景: 中景の葉を枝先ごとに3枚に1枚だけ残し、重心のまわりに広げる。上の明るい葉と下の暗い葉の割合は中景と同じ。
export function whorlFar(){
  const g=whorlTuft(0),q=g.attributes.position.array,index=g.index.array,out=[]
  for(let t=0;t<index.length/3;t++){
    if(t%6%3!==Math.floor(t/6)%3)continue
    const v=[0,1,2].map(k=>index[t*3+k])
    for(let k=0;k<3;k++){const m=(q[v[0]*3+k]+q[v[1]*3+k]+q[v[2]*3+k])/3;for(const i of v)q[i*3+k]=m+(q[i*3+k]-m)*1.62}
    out.push(...v)
  }
  for(let i=0;i<q.length;i+=3)q[i+1]=Math.max(0,q[i+1])
  // 使う頂点だけを残す。
  const h=new T.BufferGeometry();for(const [name,a]of Object.entries(g.attributes)){const d=[];for(const i of out)for(let k=0;k<a.itemSize;k++)d.push(a.array[i*a.itemSize+k]);h.setAttribute(name,new T.Float32BufferAttribute(d,a.itemSize))}
  h.setIndex(out.map((_,i)=>i));return h
}
// 株の列 [x, y, z, 幅, 高さ, 向き, 明るさ, 色味]。cell(x,z) は植え床の升 {top 丈m, clear 縁か幹までのm} か null を返す。
export function thicketRows(cell,ground){
  const rows=[],step=.46,set=(px,pz,c,k)=>{
      // 縁の株は低く、内へ行くほど高い。測量の丈の凹凸を半分だけ混ぜる。
      const inner=Math.min(1,(c.clear-.34)/.8),h=Math.min(1.05,(.50+.24*inner)*(.84+.36*k[0])+.22*Math.min(1,c.top))
      // 縁と幹へはみ出さないよう、周りの点が植え床に入るまで株を細くする。
      let w=Math.min(c.clear-.08,.36+.13*k[1]);const over=()=>[.05,.10,.16].some(e=>[0,1,2,3,4,5,6,7].some(q=>!cell(px+(w-e)*Math.cos(q*.785),pz+(w-e)*Math.sin(q*.785))))
      while(w>=.26&&over())w-=.04
      if(w<.26)return
      rows.push(px,ground(px,pz)-.02,pz,w,h,k[2]*6.2831853,.86+.26*k[3],.93+.16*k[1])
  }
  thickets.forEach(([x0,z0,x1,z1],id)=>{
    const r=random(4177+id*977)
    for(let j=0,z=z0;z<z1;z+=step*.866,j++)for(let x=x0+(j%2)*step/2;x<x1;x+=step){
      const px=x+(r()-.5)*.20,pz=z+(r()-.5)*.20,k=[r(),r(),r(),r()],c=cell(px,pz)
      if(c&&c.clear>=.38)set(px,pz,c,k)
    }
    // 縁に沿って、間のあいた所へ低い株を足す。
    for(let z=z0+.1;z<z1;z+=.2)for(let x=x0+.1;x<x1;x+=.2){
      const k=[r()*.5,r(),r(),r()],c=cell(x,z)
      if(!c||c.clear<.34||c.clear>.62)continue
      let free=true;for(let i=0;i<rows.length&&free;i+=8)free=Math.hypot(rows[i]-x,rows[i+2]-z)>.36
      if(free)set(x,z,c,k)
    }
  })
  return rows
}
// 植え込みの範囲では、元の草と低木のうち4分の1の草だけを残し、低木の間から穂先を出す。
export function parted(rows){
  let any=false;for(let i=0;i<rows.length&&!any;i+=9)any=inThicket(rows[i],rows[i+2])
  if(!any)return rows
  const out=[]
  for(let i=0;i<rows.length;i+=9)if(!inThicket(rows[i],rows[i+2])||(!rows[i+8]&&rows[i+5]*7.13%1<.25))for(let k=0;k<9;k++)out.push(rows[i+k])
  return new Float32Array(out)
}
// 植え床ごとに束を分け、画面の外の束は描かない。至近と近景は1束のまま（近くにいる時だけ描く）。
export const thicketReach=mobile=>mobile?[2.6,8,40,150]:[4,12,70,220]
export function thicket(scene,material,skyView,cell,ground,mobile){
  const rows=thicketRows(cell,ground),count=rows.length/8,reach=thicketReach(mobile),m4=new T.Matrix4(),tint=new T.Color()
  const zone=new Uint8Array(count),size=thickets.map(()=>0)
  for(let i=0;i<count;i++){const x=rows[i*8],z=rows[i*8+2];zone[i]=Math.max(0,thickets.findIndex(b=>x>b[0]-.3&&x<b[2]+.3&&z>b[1]-.3&&z<b[3]+.3));size[zone[i]]++}
  const make=(shape,name,n,sphere)=>{
    const m=new T.InstancedMesh(shape,material,Math.max(1,n))
    m.name='丸い葉の低木・'+name;m.frustumCulled=!!sphere;m.matrixAutoUpdate=false;m.count=0;m.visible=false;m.setColorAt(0,tint.setRGB(1,1,1));if(sphere)m.boundingSphere=sphere;scene.add(m);return m
  }
  const ball=id=>{const b=new T.Box3();for(let i=0;i<count;i++)if(zone[i]===id)b.expandByPoint(new T.Vector3(rows[i*8],rows[i*8+1]+.5,rows[i*8+2]));const s=b.isEmpty()?new T.Sphere():b.getBoundingSphere(new T.Sphere());s.radius+=1.1;return s}
  const balls=thickets.map((_,id)=>ball(id)),middle=skyView(whorlTuft(0)),far=skyView(whorlFar())
  const near=[make(skyView(whorlTuft(2)),'至近',count),make(skyView(whorlTuft(1)),'近景',count)]
  const mids=balls.map((b,id)=>make(middle,'中景'+(id+1),size[id],b)),fars=balls.map((b,id)=>make(far,'遠景'+(id+1),size[id],b)),all=[...near,...mids,...fars]
  let last=null
  return p=>{
    if(last&&Math.hypot(p.x-last[0],p.y-last[1],p.z-last[2])<.7)return
    last=[p.x,p.y,p.z];for(const m of all)m.count=0
    for(let i=0;i<rows.length;i+=8){
      const d=Math.hypot(rows[i]-p.x,Math.max(0,p.y-rows[i+1]-1.8),rows[i+2]-p.z)*(.92+.16*rows[i+5]/6.2831853);if(!(d<reach[3]))continue
      const id=zone[i/8],m=d<reach[0]?near[0]:d<reach[1]?near[1]:d<reach[2]?mids[id]:fars[id],k=m.count++
      const c=rows[i+3]*Math.cos(rows[i+5]),s=rows[i+3]*Math.sin(rows[i+5]),v=rows[i+6],hue=rows[i+7]
      m.setMatrixAt(k,m4.set(c,0,-s,rows[i],0,rows[i+4],0,rows[i+1],s,0,c,rows[i+2],0,0,0,1));m.setColorAt(k,tint.setRGB(v*hue,v,v*(2-hue)))
    }
    for(const m of all){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
  }
}
