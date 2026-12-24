// P02 マレーシア館。既存外殻の入口だけを開け、2階の展示から1階の売店までを取り付ける。
// 図面・写真との対応は 第167回 マレーシア館/調査/返却/統合.md。
import * as T from './lib/three.module.min.js'
import {COS,SIN,OX,OZ,Y1,Y2,VOID,APRON,GLAZING,ENTRY2,techWall,toLocal,level} from './hall-p02-plan.js'
import {artwork} from './hall-p02-art.js'
import {builder} from './hall-p02-parts.js'
import {culture} from './hall-p02-culture.js'
import {tech,bars,portraits} from './hall-p02-tech.js'
import {hollow} from './hall-p02-tree.js'
import {ground,entrance,living} from './hall-p02-cafe.js'
import {finishes} from './hall-p02-shade.js'
import {openShell} from './hall-p02-shell.js'
const place=new T.Matrix4().set(COS,0,-SIN,OX,0,1,0,0,SIN,0,COS,OZ,0,0,0,1)
// 屋外の楕円舞台と、外階段の下の擦り付け。会場の共通材質と日影を使う。
function outdoors(light){
 const P=[],N=[],C=[],I=[],deck=[.52,.39,.27],edge=[.36,.26,.18],stone=[.62,.6,.57],n=64
 const put=(u,y,v,m,c)=>{P.push(OX+u*COS-v*SIN,y,OZ+u*SIN+v*COS);N.push(m[0]*COS-m[2]*SIN,m[1],m[0]*SIN+m[2]*COS);C.push(...c);return P.length/3-1}
 const cu=23.35,cv=28.86,a=4.52,b=3.04,h=.17
 // 長手に並ぶ床板。板ごとに少し色を変え、縁は楕円で切る。
 const rows=38
 for(let i=0;i<rows;i++){
  const z0=-b+2*b*i/rows,z1=-b+2*b*(i+1)/rows-.012,k=.93+.13*((i*7)%5)/4,m=Math.min(1,Math.max(Math.abs(z0),Math.abs(z1))/b),w0=a*Math.sqrt(Math.max(0,1-(z0/b)**2)),w1=a*Math.sqrt(Math.max(0,1-(z1/b)**2))
  if(m>=1&&w0+w1<.2)continue
  const c=deck.map(x=>x*k),j=put(cu-w0,h,cv+z0,[0,1,0],c);put(cu+w0,h,cv+z0,[0,1,0],c);put(cu+w1,h,cv+z1,[0,1,0],c);put(cu-w1,h,cv+z1,[0,1,0],c);I.push(j,j+2,j+1,j,j+3,j+2)
 }
 for(let i=0;i<n;i++){
  const at=t=>[Math.cos(t*Math.PI*2/n),Math.sin(t*Math.PI*2/n)],[c,s]=at(i),[d,e]=at(i+1),l=(x,y)=>{const q=Math.hypot(x*b,y*a);return [x*b/q,0,y*a/q]}
  const j=put(cu+a*c,0,cv+b*s,l(c,s),edge);put(cu+a*d,0,cv+b*e,l(d,e),edge);put(cu+a*d,h+.004,cv+b*e,l(d,e),edge);put(cu+a*c,h+.004,cv+b*s,l(c,s),edge);I.push(j,j+1,j+2,j,j+2,j+3)
 }
 const at=(m,w)=>[34.245+.7092*m+.705*w,27.875+.705*m-.7092*w],up=[.0291,.99915,.0289]
 {const [p,q,r,s]=[at(0,-2.05),at(0,2.05),at(APRON.reach,2.05),at(APRON.reach,-2.05)],y=APRON.rise,j=put(p[0],y,p[1],up,stone);put(q[0],y,q[1],up,stone);put(r[0],.004,r[1],up,stone);put(s[0],.004,s[1],up,stone);I.push(j,j+1,j+2,j,j+2,j+3)
  for(const [x,z] of [[p,s],[q,r]]){const j=put(x[0],0,x[1],[0,1,0],stone);put(x[0],y,x[1],[0,1,0],stone);put(z[0],.004,z[1],[0,1,0],stone);I.push(j,j+1,j+2)}}
 const g=new T.BufferGeometry()
 for(const [name,data] of [['position',P],['normal',N],['color',C]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setIndex(I);g.computeBoundingSphere()
 const m=new T.Mesh(g,light.material(0,null,[1,1,1],true));m.name='P02 屋外の楕円舞台';m.userData.group=13
 return m
}
// 湾曲壁の縦型画面。床の映り込みに中心と向きを渡す。
const upright=portraits.map(v=>{let i=1;while(i<techWall.length-1&&techWall[i][1]<v)i++;const [a,p]=techWall[i-1],[c,q]=techWall[i],l=Math.hypot(c-a,q-p);return new T.Vector4(a+(c-a)*(v-p)/(q-p),v,(q-p)/l,-(c-a)/l)})
export function installHall({meshes,light,renderer,mobile,terrainMap}){
 const base=meshes.find(m=>m.userData.label==='3-13-1')
 const shell=base&&openShell(base,toLocal,{GLAZING,ENTRY2,Y2})
 if(!shell)return {floor(){},dispose(){}}
 const fine=!mobile,ink=artwork(mobile),posts=bars.map(p=>new T.Vector2(...p))
 const parts=[],panes=[]
 function add(name,build,zone){
  // 不透明とガラスは必ず同じ階の高さで組む
  const b=builder(),g=builder(),lift=b.floor;b.floor=y=>{lift(y);g.floor(y)};build(b,g)
  for(const [part,clear] of [[b,false],[g,true]])if(part.size){
   const m=part.mesh(finishes(light,ink,posts,upright,clear),'P02 '+name+(clear?'　ガラスと網':''),place)
   m.userData.group=13;m.renderOrder=clear?2:0
   if(clear)panes.push(m)
   parts.push([m,zone]);meshes.push(m)
  }
 }
 add('文化展示と進歩の道',(b,g)=>culture(b,g,fine),'west')
 add('技術展示と都市模型',(b,g)=>tech(b,g,fine),'east')
 add('調和の樹と曲線階段',(b,g)=>hollow(b,g,fine),'hollow')
 add('映像室と東の広間',(b,g)=>living(b,g,fine),'living')
 add('売店とカフェ',(b,g)=>ground(b,g,fine),'cafe')
 add('2階の入口',(b,g)=>entrance(b,g),'gate')
 const stage=outdoors(light);meshes.push(stage)
 let closed=false,state=''
 return {
  floor:level,
  // 上下階を同時に描かない。館の外で遠い時は、口のガラスだけを暗く閉じて残す。
  update(camera){
   const {x,y,z}=camera.position,[u,v]=toLocal(x,z)
   const away=Math.hypot(Math.max(0,-u,u-46.7),Math.max(0,-v,v-28.7),Math.max(0,y-11))
   const within=away===0&&y<10.6&&(u>28?v<20.8+Math.max(0,u-28.8)*.72:v<(y>4.9?22.5:25.66-.32969*(u-6.7)))
   const deep=((u-VOID.u)/8.6)**2+((v-VOID.v)/5.4)**2>1
   const next=!within?(away>75?'far':'out'):y>Y2+.6&&deep?'upper':y<Y1+2.6&&deep?(u<28.4?'cafe':'lower'):'hollow'
   if(next===state)return
   state=next
   const show={far:['gate'],out:['west','east','hollow','living','cafe','gate'],upper:['west','east','hollow','gate'],cafe:['cafe','living'],lower:['cafe','living','hollow'],hollow:['west','east','hollow','living']}[next]
   for(const [m,zone] of parts)m.visible=show.includes(zone)||next==='far'&&panes.includes(m)&&zone==='cafe'
   for(const m of panes)m.material.uniforms.solid.value=next==='far'?1:0
  },
  dispose(){if(closed)return;closed=true;ink.dispose();ink.image.width=ink.image.height=1}
 }
}
