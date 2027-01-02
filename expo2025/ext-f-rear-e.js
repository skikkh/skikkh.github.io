// コモンズ-Cの西の裏庭（X -173〜-162、Z -72〜-57）。コンクリートの台と、白い平屋の箱。
// 位置と形は大阪市の2025年の空中写真（1画素約0.33m、誤差は約0.5m）。来場者の通路やリングの上の実写には写らない。
// 箱の高さ2.6mは、一般的な仮設の箱からの推定で未確認。台の上の設備と、東の白い2基は、種類が分からないため置かない。
import * as T from './lib/three.module.min.js'
const pad=[[-168.8,-72.4],[-165.2,-71.4],[-163.9,-69],[-167,-57.4],[-173,-59.3],[-171.5,-64],[-170,-70]]
export function rearE(scene,light,ground){
 const root=new T.Group();root.name='コモンズ-Cの西の裏庭の台と箱';scene.add(root)
 const spot='base*=.89+tile*.237;'
 const make=(tint,code)=>{const m=light.material(5,null,tint);if(!m.fragmentShader.includes(spot))throw Error('裏庭の台の材質');m.fragmentShader=m.fragmentShader.replace(spot,code);return m}
 const mesh=(name,P,N,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2).fill(.3),2));const o=new T.Mesh(g,m);o.name=name;root.add(o)}
 // 三角形を、外向きの法線にそろえて積む。
 const tri=(P,N,a,b,c,n)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),d=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];for(const p of d>0?[a,b,c]:[a,c,b]){P.push(...p);N.push(...n)}}
 const prism=(P,N,ring,y0,y1)=>{
  const shape=ring.map(p=>new T.Vector2(...p)),turn=T.ShapeUtils.isClockWise(shape)?-1:1
  for(const f of T.ShapeUtils.triangulateShape(shape,[]))tri(P,N,...f.map(i=>[ring[i][0],y1,ring[i][1]]),[0,1,0])
  ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[turn*(b[1]-a[1])/l,0,-turn*(b[0]-a[0])/l],A=[a[0],y0,a[1]],B=[b[0],y0,b[1]],C=[b[0],y1,b[1]],D=[a[0],y1,a[1]];tri(P,N,A,B,C,n);tri(P,N,A,C,D,n)})
 }
 const base=ground(-168,-65)
 {const P=[],N=[];prism(P,N,pad,base-.05,base+.10)
  mesh('コンクリートの台',P,N,make([.62,.62,.61],'{float w=1.-smoothstep(4.,18.,dist);base*=1.+.10*(texture2D(grain,P.xz*.083).r-.5)+w*.14*(texture2D(grain,(P.xz+P.y)*1.1).g-.47);}'))}
 {const P=[],N=[],c=[-163.5,-59.1],s=Math.sin(-.092),k=Math.cos(-.092),ring=(w,l)=>[[-w,-l],[w,-l],[w,l],[-w,l]].map(([x,z])=>[c[0]+x*k+z*s,c[1]-x*s+z*k]),y=ground(...c)
  prism(P,N,ring(1.37,2.14),y-.02,y+2.54);prism(P,N,ring(1.42,2.19),y+2.52,y+2.60)
  mesh('白い平屋の箱',P,N,make([.70,.705,.70],'base*=1.+.05*(texture2D(grain,P.xz*.21+P.y*.17).r-.5);'))}
 return root
}
