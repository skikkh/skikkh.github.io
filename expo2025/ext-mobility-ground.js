// 会場の西の外周道路と海のあいだの空き地（X -830〜-625、Z -760〜-480 付近）。
// 大阪市の2025年の空中写真（1画素約0.4m）で、砂利の管理路、轍、泥地、草むら、溝の境を読み取った。誤差は0.5〜1m。
// 元の地面は8mおきの色を引き延ばしていたため、境がにじみ、砂利の上に黄緑の帯が出ていた。その上へ細かい面を重ねる。色は元の地面（yume-coast.js）の表の値だけを使う。
// 護岸、道路、赤茶色の資材の山は対象にしない。草の高さと種類は確かめていない。
import * as T from './lib/three.module.min.js'
import {longTuft,longTuftFar} from './ext-common-s-turf.js'
const {hypot,min,max,floor,sin,cos,round}=Math
const len=hypot(462,694),du=462/len,dv=694/len,clip=t=>min(1,max(0,t))
// u=岸に沿って北東へ、v=岸の縁から陸へ。
const at=(u,v)=>[-965+du*u+dv*v,-338-dv*u+du*v]
const U0=246,U1=530,V0=4,V1=50.6
// 元の地面と同じ断面。
const base=v=>-.74*clip((v-.68)/1.6)*clip((51.928-v)/9.2)
const rgb=k=>[k>>16&255,k>>8&255,k&255]
// 砂利と草は、続きの岸（ext-west-shore.js、ext-west-south.js）と同じ見え方になる値。もとの表の値（0xbdb8a9、0x515d37、0x64703e）は日なたで黄色く光っていた。
const gravel=rgb(0xb7b5b2),pale=rgb(0xb7b5b2),rut=rgb(0x969592),mud=rgb(0x817f70),wet=rgb(0x676e54),green=rgb(0x3d4430),tuft=rgb(0x4e5437),dry=rgb(0x9a9786),dark=rgb(0x465139)
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
function noise(x,y){
  const i=floor(x),j=floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b)
  return (hash(i,j)*(1-s)+hash(i+1,j)*s)*(1-t)+(hash(i,j+1)*(1-s)+hash(i+1,j+1)*s)*t
}
const line=(p,u)=>{for(let i=1;i<p.length;i++)if(u<=p[i][0]){const [a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*clip((u-a)/(c-a))}return p.at(-1)[1]}
// 砂利の陸側の縁。356〜392 は草むらの手前へ張り出す砂利の広がり。
const edge=[[246,20.2],[251,21],[254,23.6],[259,24.4],[266,22.2],[272,20.3],[308,20],[332,21],[345,20.6],[362,21.4],[372,22.5],[388,24.2],[396,21.8],[404,20.4],[430,19.8],[470,19.2],[530,18.8]]
// 草むらと泥地を分ける斜めの線、砂利の舌、水ぎわの青い草の切れ。
const weeds=[[246,278],[280,307],[310,328],[356,359],[380,396],[430,442],[476,492],[494,521]]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const wild=(u,v)=>noise(u*.16+7,v*.23)*.6+noise(u*.53,v*.61+19)*.4
export function groundTone(u,v){
  const n=wild(u,v),soft=(noise(u*.31,v*.9)-.5)*1.1,e=line(edge,u)
  if(v<7.1&&v>4.2&&weeds.some(([a,b])=>u>a+soft&&u<b+soft)&&v<6.3+soft)return mix(green,tuft,n)
  if(v<e+soft*.6){
    // 4本の轍と、乾いて白い所。
    const r=[11.4,13.1,14.8,16.7].reduce((m,q,i)=>max(m,1-Math.abs(v-q-.25*sin(u*.045+i))/.42),0),bright=clip((noise(u*.055+3,v*.35)-.56)*5)*(v<10||v>17?1:.25)
    return mix(mix(gravel,pale,bright),rut,clip(r)*(.35+.5*noise(u*.12,i4(v))))
  }
  if(Math.abs(v-34.8)<.42)return dark
  if(v>34.8){
    // 道路の法面。青い草に、枯れた帯が横へ延びる。
    return mix(mix(green,tuft,clip((n-.25)*1.9)),dry,clip((noise(u*.09,v*.42+40)-.63)*3.2)*.55)
  }
  const cross=373+(34.8-v)*1.9
  if(u<340+soft*5)return mix(mud,wet,clip((noise(u*.05,v*.3+9)-.5)*2.2+(v>31?.25:0)))
  if(u<356+soft*4)return mix(v<27+soft*3?pale:mud,wet,clip((n-.55)*2))
  if(u<cross+soft*4)return mix(mix(gravel,mud,clip((v-24)/9)),tuft,clip((n-.6)*2.4))
  const damp=clip((u-388)/14)*clip((v-31.2+soft)/.9)*clip((noise(u*.04,2)-.3)*2)
  return mix(mix(mix(green,tuft,clip((n-.2)*1.7)),dry,clip((noise(u*.11+30,v*.19)-.52)*3)*.8),dark,damp*.7)
}
const i4=v=>floor(v/1.7)
const grassy=(u,v)=>v>35.6||v<34.2&&v>line(edge,u)+.8&&u>373+(34.8-v)*1.9+3||v>4.6&&v<5.9&&weeds.some(([a,b])=>u>a+1&&u<b-1)
export const mobilityGround={build(scene,light){
  const P=[],C=[],J=[],nu=237,nv=96
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    const u=U0+(U1-U0)*i/nu,v=V0+(V1-V0)*j/nv,[x,z]=at(u,v),g=.93+.14*hash(i,j)
    P.push(x,base(v)+.045,z);for(const c of groundTone(u,v))C.push(min(255,round(c*g)))
    // 両端は直線で切らず、不ぞろいにもとの地面へ渡す。
    if(i&&j&&min(u-U0,U1-u)>2+15*noise(v*.23,u<388?7:19)+3*hash(i,j)){const a=(i-1)*(nv+1)+j-1,b=a+nv+1;J.push(a,b,a+1,a+1,b,b+1)}
  }
  // 面の表は上。
  {const [a,b,c]=J,y=(P[3*b+2]-P[3*a+2])*(P[3*c]-P[3*a])-(P[3*b]-P[3*a])*(P[3*c+2]-P[3*a+2]);if(y<0)for(let i=0;i<J.length;i+=3)[J[i+1],J[i+2]]=[J[i+2],J[i+1]]}
  const root=new T.Group();root.name='西の外周道路の海側の空き地';scene.add(root)
  const add=(p,c,idx,name)=>{
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));g.setIndex(idx);g.computeVertexNormals()
    const m=light.material(5,null,[1,1,1],true);m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
    const o=new T.Mesh(g,m);o.name=name;root.add(o);return o
  }
  add(P,C,J,'砂利の管理路と草むら')
  return {group:root,block:()=>false,update(e){root.visible=hypot(e.x-at(388,27)[0],e.z-at(388,27)[1])<1500}}
}}
// 草の株。丈のある草の手本（ext-common-s-turf.js の longTuft）を、草むらの所へ1.2mおきにばらして置く。色と明るさは隣の空き地（ext-west-scrub.js）と同じ決め方。
export function seaWasteRows(step=1){
  const rows=[],S=1.2
  for(let i=0;i<(U1-U0-2)/S;i++)for(let j=0;j<(V1-V0-.8)/S;j++){
    const k=i*64+j,u=U0+1+(i+.5+.8*(hash(k,11)-.5))*S,v=V0+.4+(j+.5+.8*(hash(k,23)-.5))*S,n=wild(u,v)
    if(!grassy(u,v)||n<.16||step>1&&hash(k,29)>1/step)continue
    const [x,z]=at(u,v),dryness=clip((noise(u*.09,v*.42+40)-.5)*3)
    rows.push(x,base(v)+.01,z,(.78+.36*hash(k,31))*Math.sqrt(step),(v<7?.34:.44)+.42*hash(k,37),6.2831853*hash(k,51),.70+.2*hash(k,61),.88+.09*dryness+.07*hash(k,71))
  }
  return rows
}
// 48m四方の区画ごとに、足元・中景・遠景の3つの形を1つの形状に入れ、描く範囲だけを替える。
export function seaWastePlants(scene,material,skyView,mobile){
  const rows=seaWasteRows(mobile?2:1),SIZE=48,tiles=new Map(),shape=[longTuft(true),longTuft(false),longTuftFar()].map(skyView),all={},range=[],index=[],m4=new T.Matrix4(),tint=new T.Color()
  let first=0
  for(const g of shape){
    range.push([index.length,g.index.count]);for(const i of g.index.array)index.push(i+first)
    for(const k in g.attributes){const a=g.attributes[k],s=a.normalized?1/(2**(8*a.array.BYTES_PER_ELEMENT-(a.array instanceof Int8Array||a.array instanceof Int16Array?1:0))-1):1,o=all[k]??={n:a.itemSize,d:[]};for(const q of a.array)o.d.push(q*s)}
    first+=g.attributes.position.count
  }
  for(let k=0;k<rows.length;k+=8){const id=floor(rows[k]/SIZE)+','+floor(rows[k+2]/SIZE);if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(k)}
  const shared=Object.entries(all).map(([k,{n,d}])=>[k,new T.Float32BufferAttribute(d,n)]),order=new T.Uint16BufferAttribute(index,1)
  for(const [id,list] of tiles){
    const [tx,tz]=id.split(',').map(Number),g=new T.BufferGeometry();for(const [k,a] of shared)g.setAttribute(k,a)
    g.setIndex(order);g.setDrawRange(...range[2])
    const m=new T.InstancedMesh(g,material,list.length);m.name='西の外周道路の海側・草の株'
    list.forEach((k,i)=>{
      const c=rows[k+3]*cos(rows[k+5]),d=rows[k+3]*sin(rows[k+5]),v=rows[k+6],q=rows[k+7]
      m4.set(c,0,-d,rows[k],0,rows[k+4],0,rows[k+1],d,0,c,rows[k+2],0,0,0,1);m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v*q,v,v*(2-q)))
    })
    m.computeBoundingSphere();m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false
    m.onBeforeRender=(renderer,root,camera)=>{
      const e=camera.matrixWorld.elements,d=hypot(max(tx*SIZE-e[12],0,e[12]-(tx+1)*SIZE),max(tz*SIZE-e[14],0,e[14]-(tz+1)*SIZE),max(0,e[13]-2))
      g.setDrawRange(...d>420?[range[2][0],0]:range[d<(mobile?6:12)?0:d<(mobile?28:55)?1:2])
    }
    scene.add(m)
  }
}
