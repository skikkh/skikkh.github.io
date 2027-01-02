// 会場の南の池と駐車場の間の空き地の草。リングの上から見ると広く目立つのに、地面の色だけで草の丈が無かった。
// 根拠: 公式VR 807（リングの上。会期後半）の高精細を、区域Rが解いた立ち位置から会場座標の真上の図へ直し、草の続く範囲を読んだ。水平線、駐車場の角、道の縁が合う。
// 池に沿う幅35〜60mは暗い砂利と土、北西に砂の溜まり、残りは草が一面。草が一面に続く姿は区域Jの J07 が読売テレビの動画1352秒でも確かめている。
// 輪郭は大阪市の2025年の空中写真と ext-j-shore.js の lot。遠い側ほど読みは粗い（奥行きで数m）。草の丈（0.35〜0.7m）、1株ずつの位置、種類は推定。
// 立ち入れない所なので、離れて見る粗い株が主。色は会場の草と同じ材質のまま。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
export const field=[[351,337],[368,341],[390,347.7],[395,352],[409.3,363.6],[423.6,375.7],[437.9,386.4],[452.1,398.6],[457.1,403.6],[476,429],[461,446],[440,482],[420,520],[390,559],[366,592],[337,632],[300,634],[180,617]]
export const inField=(x,z)=>{let c=false;for(let i=0,j=field.length-1;i<field.length;j=i++){const [a,b]=field[i],[u,v]=field[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const hash=(x,z)=>{const v=Math.sin(x*127.1+z*311.7)*43758.5453;return v-Math.floor(v)}
const swell=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b}
// 草が続く範囲。1つ目が一面の草地、あとは海側の茂み。
export const meadows=[[[398,364],[412,378],[432,392],[449,412],[460,430],[454,447],[440,482],[420,520],[390,559],[366,592],[358,580],[352,550],[350,528],[358,508],[357,493],[342,491],[331,478],[326,456],[327,440],[340,420],[350,400],[362,381],[380,369]],
  [[291,602],[311,604],[315,632],[298,633]],[[232,596],[244,604],[241,624],[222,621]]]
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[u,v]=P[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
// 縁は3mほど入り組ませ、外には所々に株を残す。
export const grassy=(x,z)=>{const u=x+6*(swell(x/7,z/7)-.5),v=z+6*(swell(x/7+40,z/7+13)-.5);return meadows.some(P=>inside(P,u,v))?hash(x+3,z)<.97:swell(x/8+9,z/8+61)>.90&&hash(x,z+5)<.5}
// 株の列 [x, y, z, 幅, 丈, 向き, 明るさ, 色味]
export function lotRows(mobile){
  let s=33791;const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296,rows=[],step=mobile?3.6:2.4
  for(let z=337;z<636;z+=step)for(let x=180;x<477;x+=step){
    const u=x+(r()-.5)*step*.9,v=z+(r()-.5)*step*.9,e=r(),f=r(),a=r()*6.2831853,g=r(),m=mobile?2.9:2.3
    if(!inField(u,v)||![[m,0],[-m,0],[0,m],[0,-m]].every(([i,j])=>inField(u+i,v+j))||!grassy(u,v))continue
    rows.push([u,-.02,v,(1.35+.35*e)*(mobile?1.35:1),.35+.34*f,a,.70+.22*g,.94+.14*e])
  }
  return rows
}
// 半径1、丈1の草のまとまり。離れた時は葉の束を1つの三角で表し、近くでは細い葉の株を寄せる。
export function lotPatch(near,blades=8){
  const pos=[],nor=[],col=[],uv=[],src=longTuft(false,true),c=src.attributes.color;let s=5099
  const r=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
  if(near){
    const p=src.attributes.position,n=src.attributes.normal,t=src.attributes.uv,I=src.index.array
    for(let k=0;k<3;k++){const a=k*2.094,d=.46,h=.72+.28*r(),q=.30
      for(const i of I){pos.push(d*Math.cos(a)+q*p.getX(i),h*p.getY(i),d*Math.sin(a)+q*p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.getX(i),c.getY(i),c.getZ(i));uv.push(t.getX(i),t.getY(i))}}
  }else{
    const mean=[0,0,0];for(let i=0;i<c.count;i++)for(let k=0;k<3;k++)mean[k]+=c.getComponent(i,k)/c.count
    for(let k=0;k<blades;k++){
      const a=k*2.399963+.5*r(),d=.86*Math.sqrt((k+.5)/blades),x=d*Math.cos(a),z=d*Math.sin(a),turn=r()*Math.PI,w=.235+.08*r(),h=.66+.34*(k?r():1),u=Math.cos(turn)*w,v=Math.sin(turn)*w
      for(const [i,y,j,l]of[[x-u,0,z-v,.86],[x+u,0,z+v,.86],[x+(r()-.5)*.3,h,z+(r()-.5)*.3,1.22]]){pos.push(i,y,j);const q=Math.hypot(.3,1);nor.push(.3*Math.cos(a)/q,1/q,.3*Math.sin(a)/q);col.push(...mean.map(e=>e*l));uv.push(0,y)}
    }
  }
  const g=new T.BufferGeometry();for(const [n,d,k]of[['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(d,k))
  g.setIndex(Array.from({length:pos.length/3},(_,i)=>i));return g
}
// 区画の一番近い所までの距離で [細かい形, 描かない]。地上では建物と堤に隠れるので、近い時だけ描く。
export const lotReach=[28,720,170]
export function southLot(scene,material,skyView,mobile){
  let sets,near,coarse
  return p=>{
    if(Math.hypot(p.x-345,p.z-480)>lotReach[1]+190){if(sets)for(const m of sets)m.visible=false;return}
    if(!sets){
      const tiles=new Map(),m4=new T.Matrix4(),tint=new T.Color();coarse=skyView(lotPatch(false,mobile?6:8))
      for(const q of lotRows(mobile)){const id=Math.floor(q[0]/75)+','+Math.floor(q[2]/75);if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(q)}
      sets=[...tiles.values()].map(list=>{
        const m=new T.InstancedMesh(coarse,material,list.length);m.name='南の空き地の草'
        list.forEach(([x,y,z,w,h,a,v,hue],i)=>{const c=w*Math.cos(a),d=w*Math.sin(a);m4.set(c,0,-d,x,0,h,0,y,d,0,c,z,0,0,0,1);m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v*hue,v,v*(2-hue)))})
        m.computeBoundingSphere();m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false;scene.add(m);return m
      })
    }
    for(const m of sets){
      const c=m.boundingSphere.center,d=Math.max(0,Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z)-m.boundingSphere.radius)
      m.visible=d<(p.y>6?lotReach[1]:lotReach[2])
      const g=d<lotReach[0]&&!mobile?near??=skyView(lotPatch(true)):coarse;if(m.geometry!==g)m.geometry=g
    }
  }
}
