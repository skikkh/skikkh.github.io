import {xdHall} from './xd-hall.js'
// 008　本体の正面右に連なる高さの低い壁。既存の4分割戸と別棟1-3は対象外。
import * as T from './lib/three.module.min.js'
export function kansaiSides(meshes,light){
 xdHall(meshes,light)
 const base=meshes.find(m=>m.userData.label==='3-1-0'),name='E01 脇の二面と上端'
 if(!base||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,venue}}=base.geometry,I=index.array,remove=[]
 const x=291.176758,z=-200.407196,s=-.93187285,c=.36278505
 for(let j=0;j<I.length;j+=3){
  if(I[j]===I[j+1]||I[j]===I[j+2])continue
  let a=12,b=-1
  for(let k=0;k<3;k++){
   const v=I[j+k],u=(p.getX(v)-x)*c-(p.getZ(v)-z)*s,d=(p.getX(v)-x)*s+(p.getZ(v)-z)*c
   if(Math.abs(d)>.002||p.getY(v)>4.564){a=12;break}
   a=Math.min(a,u);b=Math.max(b,u)
  }
  if(Math.abs(a)<.002&&Math.abs(b-11.84245)<.002)remove.push(j)
 }
 if(remove.length!==2)return
 const P=[],J=[],C=[],w=11.84245,h=2.625,f=-.0236,l=.705,r=10.86,d=-.081
 function quad(rgb,...rect){
  const k=P.length/3
  for(const [u,y,v=0]of rect){P.push(x+c*u+s*v,y,z+c*v-s*u);C.push(...rgb)}
  J.push(k,k+1,k+2,k,k+2,k+3)
 }
 const wall=[.574,.572,.546],edge=[.395,.404,.393]
 quad(wall,[0,h],[w,h],[w,3.1139],[0,4.56259])
 quad(wall,[0,f],[l,f],[l,h],[0,h])
 quad(wall,[r,f],[w,f],[w,h],[r,h])
 quad(edge,[l,h],[r,h],[r,h,d],[l,h,d])
 quad(edge,[l,f],[l,f,d],[l,h,d],[l,h])
 quad(edge,[r,f,d],[r,f],[r,h],[r,h,d])
 // 5.55〜5.75は下部の戻り点が途切れる。奥を作らず両脇に残る低い反射値まで。
 for(const [a,b,rgb] of [[l,5.48,[.161,.146,.133]],[5.48,5.805,[.097,.093,.09]],[5.805,r,[.22,.214,.205]]]){
  quad(rgb,[a,f,d],[b,f,d],[b,h,d],[a,h,d])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue.getX(I[remove[0]])),1))
 g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,1))
 m.name=name;m.userData.group=1
 for(const j of remove)I[j+2]=I[j+1]=I[j]
 index.needsUpdate=true;meshes.push(m)
}

// 低い部分の両壁 40〜43。既存の歩行地図だけでは右側が抜ける。
export function kansaiSidesBlocked(x,z){
 if(x<290||x>310||z< -201||z> -188)return false
 const X=x-291.176758,Z=z+200.407196
 const u=.36278505*X+.93187285*Z,d=-.93187285*X+.36278505*Z
 // 両壁の見付け幅に歩行者の離隔を加える。内部の既存通路には延ばさない。
 return (u>-.24&&u<12.0825&&d>-.33&&d<.24)||
        (u>11.602&&u<12.0825&&d> -14.37&&d<.24)
}
