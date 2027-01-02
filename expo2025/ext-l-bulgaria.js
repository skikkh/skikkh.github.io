// ブルガリア館〔Bulgaria〕の前庭の、黒い石の板8枚の「БЪЛГАРИЯ」。
// 元の立体では、字の面が板の面から約5cm奥にあり、「Ъ」「Р」の2枚だけ板がくり抜かれていた。ほかの6字は板の面に隠れて黒く見えた。
// 字の形、色、並びは元のまま、字の面だけを板の6mm手前へ出す。協会の360度実写576では、右の6字がどれも板の面で白く読める。
// 板の前面は z=A*x+B。
const A=-.0713,B=-11.8295,r=Math.hypot(1,A)
export function raiseSlabLetters(meshes){
  const m=meshes.find(m=>m.userData.group===103&&m.userData.label==='signs'),p=m?.geometry?.attributes.position,I=m?.geometry?.index
  if(!p?.array||!I?.array)return 0
  const depth=i=>(p.getZ(i)-A*p.getX(i)-B)/r
  const deep=i=>{const x=p.getX(i),y=p.getY(i),w=depth(i);return x>-299.6&&x<-292.5&&y>.9&&y<1.72&&w>-.07&&w<-.03}
  const face=new Set()
  for(let k=0;k<I.count;k+=3){
    const v=[I.getX(k),I.getX(k+1),I.getX(k+2)]
    if(v[0]===v[1]||!v.every(deep))continue
    // 板の面と平行な面だけ。字の縁の面は動かさない。
    const [a,b,c]=v,area=(p.getX(b)-p.getX(a))*(p.getY(c)-p.getY(a))-(p.getX(c)-p.getX(a))*(p.getY(b)-p.getY(a))
    if(Math.abs(area)>1e-7)for(const i of v)face.add(i)
  }
  for(const i of face){const s=.006-depth(i);p.setXYZ(i,p.getX(i)-A/r*s,p.getY(i),p.getZ(i)+s/r)}
  if(face.size)p.needsUpdate=true
  return face.size
}
