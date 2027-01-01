import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {inset} from './dome-shell.js'
import {drawMural,muralParts,muralWidth} from './hall-l07-mural.js'
import {area,circle,drawCeiling,drawPrints,film,sheet} from './hall-l07-print.js'
import {at,batch,center,clip,divide,dome,floorY,gate,glassAt,glassLength,glassSide,hatch,inner,lip,partition,recess,roomLight,roomMaterial,shellRadius,show,showFrame,showLocal,tone,towards,westSide,westWall} from './hall-l07-kit.js'

const white=tone(0xe9e9e6),concrete=tone(0xb4aea2),black=tone(0x1d1c1c),steel=tone(0xa9abad),pipe=tone(0x9d968b),red=tone(0xc92320)
// 壁画の折点。3枚の会期中写真から同時に求めた平面位置。[壁画の横画素, u, w]
const muralLine=[[0,-5.37,-.01],[muralParts.A,-5.1,-.14],[muralParts.B,-4.04,-.64],[muralParts.C-110,-1.2,-1.19]]
// 右側は、目・丸・星の三つの図柄を3枚の写真で対応させて奥行きを決める。
const muralLineR=[[muralParts.C-110,1.5,-1.3],[muralParts.C+33,2.26,-1.27],[muralParts.C+169,2.97,-1.04],[muralParts.C+318,3.48,-.7],[muralParts.D,3.74,-.5],[muralParts.E,4.69,.33],[muralWidth,6.74,1.98]]
const muralTop=2.33,scale=muralTop/373
// WAVEの会期中写真に写る座席31個。位置と幅を床面へ投影。[u,w,半幅,大きい物,色]
const seats=[[-4.6,3.37,.46,1,'y'],[-4.59,3.97,.26,0,'b'],[-3.8,2.83,.25,0,'o'],[-3.54,4.26,.26,0,'p'],[-2.95,3.82,.52,1,'b'],[-2.24,2.58,.25,0,'y'],[-1.88,2.69,.22,0,'o'],[-2.78,4.75,.25,0,'g'],[-1.75,3.39,.23,0,'o'],[-2.37,4.69,.23,0,'p'],[-.75,2.66,.23,0,'p'],[-.88,3.5,.24,0,'p'],[-1.57,4.22,.23,0,'b'],[-.13,3.1,.23,0,'o'],[-1.72,5.17,.25,0,'y'],[1.24,2.74,.46,1,'g'],[-.37,3.96,.23,0,'b'],[-1.06,5.06,.24,0,'l'],[.55,3.61,.25,0,'b'],[-.21,4.44,.26,0,'b'],[2.48,2.79,.43,1,'o'],[.37,4.45,.25,0,'y'],[2.0,3.4,.28,0,'g'],[1.05,4.32,.25,0,'g'],[-.38,5.37,.26,0,'p'],[3.87,2.63,.27,0,'b'],[2.36,3.71,.26,0,'p'],[.39,5.1,.26,0,'g'],[3.06,3.97,.19,0,'y'],[4.74,3.12,.21,0,'o'],[-2.22,5.39,.23,0,'o']]
const fabric={y:0xc0a13a,b:0xaaa186,o:0x828b5c,p:0xc99a80,g:0x93a0a2,l:0xb3bb84}
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
// 吹付けの大きなうねり。見上げと斜めの写真にある約1mの波を厚さの範囲内で付ける。
const swell=(x,z)=>.022*Math.sin(x*3.1+1.7*Math.sin(z*1.9))+.018*Math.sin(z*4.3+1.3*Math.sin(x*2.3)+.7)

export function curve(line,steps=9){
 // 折点を通る滑らかな線。画素は区間ごとの弧長に比例させる。
 const out=[]
 for(let i=0;i<line.length-1;i++){
  const p=line[Math.max(0,i-1)],a=line[i],b=line[i+1],q=line[Math.min(line.length-1,i+2)],row=[]
  for(let j=0;j<=steps;j++){
   const t=j/steps,h=k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-q[k])*t*t+(3*a[k]-p[k]-3*b[k]+q[k])*t*t*t)
   row.push([h(1),h(2)])
  }
  const len=[0];for(let j=1;j<row.length;j++)len.push(len[j-1]+Math.hypot(row[j][0]-row[j-1][0],row[j][1]-row[j-1][1]))
  for(let j=i?1:0;j<row.length;j++)out.push([a[0]+(b[0]-a[0])*len[j]/len.at(-1),...show(...row[j])])
 }
 return out
}
const wallL=curve(muralLine),wallR=curve(muralLineR)

// 歩行。目の高さで殻に触れる範囲、壁、什器を除く。
const blocks=[]
const blockBox=(f,u,U,w,W,pad=.2)=>blocks.push({f,u:u-pad,U:U+pad,w:w-pad,W:W+pad})
const blockRound=(x,z,r,pad=.18)=>blocks.push({x,z,r:r+pad})
function beside(x,z,list){
 let best=1e9,side=1
 for(let i=1;i<list.length;i++){
  const [,a,b]=list[i-1],[,c,d]=list[i],dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  const l=Math.hypot(x-a-dx*t,z-b-dz*t)
  if(l<best){best=l;side=Math.sign(dx*(z-b)-dz*(x-a))||1}
 }
 return [best,side]
}
function hallFloor(x,z,eye){
 if(x>-709.7||x<-730.2||z>-292||z<-316.4||eye>3.4)return
 const lx=-306.0856-z,lz=x+710.8302
 // アーチの奥の屋外。白い壁とガラス面まで歩ける。
 if(lz<.62&&lz>-3.6&&Math.abs(lx)<3.25&&glassSide(x,z)<0){
  if(lz>lip(lx)[1]+.1)return Math.abs(lx)<3.05?0:undefined
  if(lip(lx)[0]<1.62&&lz>lip(lx)[1]-.35)return false
  if(lz<inset(lx)+.24||lx>2.55)return false
  for(const b of blocks)if(b.outside&&within(b,x,z))return false
  if(glassSide(x,z)>-.2&&!inDoor(x,z))return false
  return 0
 }
 if(shellRadius(x,z)>9.25)return
 if(inDoor(x,z))return floorY
 if(inner(x,z)<1.72)return false
 for(const b of blocks)if(!b.outside&&within(b,x,z))return false
 // 有孔板の壁。東が風除室、西が館内。
 const wall=z<partition.end?partition.face:partition.face+(partition.turn[0]-partition.face)*(z-partition.end)/(partition.turn[1]-partition.end)
 const [a,b]=partition.open
 if(x>wall-.2&&x<wall+.34)return z>a+.19&&z<b-.19?floorY:false
 if(x>=wall+.34)return glassSide(x,z)>.2?floorY:false
 // 壁画の裏、モニターの箱の奥、北端の袖板より先は設備の区画。
 const [u,w]=showLocal(x,z)
 for(const list of [wallL,wallR]){const [d,s]=beside(x,z,list);if(d<.24||d<4&&s<0&&insideRun(x,z,list))return false}
 if(u>-1.35&&u<1.7&&w<-.95||u<-5.3&&w<-.05*(u+5.3)+.2||w<-1.4)return false
 if(u>=6.75&&u<9.6&&w<behind(u)+.22)return false
 return floorY
}
function insideRun(x,z,list){
 const [,a,b]=list[0],[,c,d]=list.at(-1),t=((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)
 return t>0&&t<1
}
// 壁画の北端から曲面壁へ続く茶色の袖板。
const endPanel=[show(6.62,1.72),show(8.05,-.05)]
const behind=u=>1.95-1.24*(u-6.79)
function within(b,x,z){
 if(b.f){const a=x-b.f.x,c=z-b.f.z,u=a*b.f.right[0]+c*b.f.right[1],w=a*b.f.out[0]+c*b.f.out[1];return u>b.u&&u<b.U&&w>b.w&&w<b.W}
 return Math.hypot(x-b.x,z-b.z)<b.r
}
const door=[.1,1.36]
function inDoor(x,z){
 const [ax,az]=glassAt(0),[bx,bz]=glassAt(1),d=(x-ax)*(bx-ax)+(z-az)*(bz-az),s=glassSide(x,z)
 return d>door[0]+.2&&d<door[1]-.2&&Math.abs(s)<=.72
}

// 既設の東アーチ。暗い仮の面を外し、低かった天井をドーム裏の高さまで上げる。
function openGate(meshes){
 const mesh=meshes.find(m=>m.name==='一般施設052')
 if(!mesh)return false
 const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color,uv=g.attributes.uv,venue=g.attributes.venue
 const pos=[],nor=[],col=[],tex=[],n0=g.attributes.normal
 const under=(lx,lz)=>{const [x,z]=gate(lx,lz);return Math.max(0,inner(x,z)-.03)}
 const near=(a,b,t=.012)=>Math.abs(a-b)<t
 let removed=0,raised=0
 for(let i=0;i<p.count;i+=3){
  const v=[0,1,2].map(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)]),r=c.getX(i),b=c.getZ(i)
  const onWall=v.map(q=>Math.abs(q[2]-inset(q[0]))<.0006)
  const dark=near(r,.161)&&near(b,.165)&&v.every(q=>q[0]<-2.5)
  const ceiling=near(r,.855)&&near(b,.792)&&onWall.some(Boolean)&&!onWall.every(Boolean)
  if(dark||ceiling){removed++;continue}
  const ns=[0,1,2].map(k=>[n0.getX(i+k),n0.getY(i+k),n0.getZ(i+k)])
  v.forEach((q,k)=>{if(onWall[k]&&q[1]>.2&&near(r,.933)&&v.every((_,j)=>onWall[j])){q[1]=under(q[0],q[2]);raised++}})
  v.forEach((q,k)=>{pos.push(...q);nor.push(...ns[k]);col.push(c.getX(i+k),c.getY(i+k),c.getZ(i+k));tex.push(uv?uv.getX(i+k):0,0)})
 }
 // 縁から0.18mで殻の裏へ上がり、奥の壁まで続く面。
 const cells=44,rows=9,point=(i,j)=>{
  const x=-3.24+6.48*i/cells,[y,z]=lip(x),back=inset(x),d=j?.18+(z-back-.18)*(j-1)/(rows-1):0
  return [x,j?Math.max(y*(j===1?1:.4),under(x,z-d)):y,z-d]
 }
 const face=(a,b,d,color,mark)=>{
  const n=new T.Triangle(...[a,b,d].map(q=>new T.Vector3(...q))).getNormal(new T.Vector3())
  for(const q of [a,b,d]){pos.push(...q);nor.push(n.x,n.y,n.z);col.push(...color);tex.push(mark,0)}
 }
 const grey=[.855,.835,.792],light=[.933,.91,.875]
 for(let i=0;i<cells;i++)for(let j=0;j<rows;j++){const a=point(i,j),b=point(i+1,j),d=point(i+1,j+1),e=point(i,j+1);face(a,b,d,grey,2);face(a,d,e,grey,2)}
 for(let j=0;j<rows;j++){const a=point(cells,j),b=point(cells,j+1),q=[a[0],-.026,a[2]],r=[b[0],-.026,b[2]];face(q,r,b,light,3);face(q,b,a,light,3)}
 const next=new T.BufferGeometry(),set=(k,v,s)=>next.setAttribute(k,new T.Float32BufferAttribute(v,s))
 set('position',pos,3);set('normal',nor,3);set('color',col,3);set('uv',tex,2)
 if(venue)next.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(venue.getX(0)),1))
 next.computeBoundingSphere();mesh.geometry=next;g.dispose()
 return {removed,raised}
}

function buildShell(shell){
 const list=[],rings=30,steps=104,v=(i,j)=>{
  const r=9.02*Math.sin(Math.PI/2*i/rings)**.86,[x,z]=dome(r,2*Math.PI*j/steps);return [x,Math.max(0,inner(x,z)-swell(x,z)*smooth(8.95,8.2,r)),z]
 }
 for(let i=0;i<rings;i++)for(let j=0;j<steps;j++){const a=v(i,j),b=v(i+1,j),c=v(i+1,j+1),d=v(i,j+1);if(i)list.push([a,b,d]);list.push([b,c,d])}
 const hole=(x,z)=>Math.hypot(x-hatch[0],z-hatch[1])-.49
 let t=divide(list,q=>q.some(p=>hole(p[0],p[2])<.32),3)
 t=clip(clip(clip(t,hole),recess),westSide)
 const normal=([x,,z])=>{const e=.05,h=(a,b)=>inner(a,b)-swell(a,b),n=[(h(x+e,z)-h(x-e,z))/(2*e),-1,(h(x,z+e)-h(x,z-e))/(2*e)],l=Math.hypot(...n);return n.map(k=>k/l)}
 for(const q of t)shell.tri(...q,concrete,0,q.map(normal))
 // 西の設備庭との境。既設の外壁の裏側を同じ吹付けで閉じる。
 for(let i=1;i<westWall.length;i++)strip(shell,along(westWall[i-1],westWall[i],6),0,(x,z)=>Math.max(0,inner(x,z)),concrete,0)
 return t.length
}
function buildFloor(floor){
 const list=[],rings=16,steps=72,v=(i,j)=>{const [x,z]=dome(8.98*i/rings,2*Math.PI*j/steps);return [x,floorY,z]}
 for(let i=0;i<rings;i++)for(let j=0;j<steps;j++){const a=v(i,j),b=v(i+1,j),c=v(i+1,j+1),d=v(i,j+1);if(i)list.push([a,b,d]);list.push([b,c,d])}
 const up=[[0,1,0],[0,1,0],[0,1,0]]
 for(const q of clip(clip(list,recess),westSide))floor.tri(...q,[.40,.405,.41],0,up)
}
function strip(b,path,bottom,top,color,kind,flip=1){
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],h=typeof top==='function'?top(...p):top,k=typeof top==='function'?top(...q):top
  if(h<=bottom&&k<=bottom)continue
  b.quad([p[0],bottom,p[1]],[q[0],bottom,q[1]],[q[0],Math.max(bottom,k),q[1]],[p[0],Math.max(bottom,h),p[1]],color,kind)
 }
}
const along=(a,b,n)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])

function buildWalls(solid,print,glow,glass){
 const {face,back,open:[a,b],end,turn,head}=partition,cap=(x,z)=>inner(x,z)-swell(x,z)+.02
 let north=-306;while(inner(face,north)>.03)north-=.05
 // 館内側は有孔板。北へ曲面壁まで、南は折れて曲面壁へ続く。
 strip(solid,along([face,north],[face,a],24),0,cap,white,1)
 strip(solid,along([face,a],[face,b],6),head+floorY,cap,white,1)
 strip(solid,along([face,b],[face,end],1),0,cap,white,1)
 let far=.98;while(far<1.6&&inner(face+(turn[0]-face)*far,end+(turn[1]-end)*far)>.03)far+=.02
 const last=[face+(turn[0]-face)*far,end+(turn[1]-end)*far]
 strip(solid,along([face,end],last,9),0,cap,white,0)
 // 風除室側と開口の三方枠。
 strip(solid,along([back,-303.5],[back,a],3),0,cap,white,0);strip(solid,along([back,a],[back,b],6),head+floorY,cap,white,0)
 strip(solid,along([back,b],[back+.03,end],1),0,cap,white,0);strip(solid,along([back+.03,end],[last[0]+.12,last[1]],9),0,cap,white,0)
 const f=towards([face,(a+b)/2],[face-1,(a+b)/2]),half=(b-a)/2
 for(const s of [-1,1])solid.box(f,s>0?half-.055:-half-.045,s>0?half+.045:-half+.055,0,head+.05,-.14,.025,white)
 solid.box(f,-half,half,head-.05,head+.05,-.14,.025,white)
 // 誘導灯と監視カメラ。扉の上の順序は来場写真のとおり。
 solid.box(f,-.11,.11,head+.14,head+.36,0,.05,white)
 print.quad(at(f,-.1,head+.15,.066),at(f,.1,head+.15,.066),at(f,.1,head+.35,.066),at(f,-.1,head+.35,.066),[1.6,1.6,1.6],1,area('exit'))
 const cam=[face-.09,head+.63,(a+b)/2-1.27]
 solid.tube([face,cam[1],cam[2]],cam,.055,white,0,14);solid.tube(cam,[cam[0]-.01,cam[1]-.07,cam[2]],.05,tone(0xc9cbcc),0,14,0,true,.028)
 // 黒枠のガラス面。両開きの扉は風除室側へ開いた状態。
 const roof=d=>{const [x,z]=glassAt(d);return Math.max(.04,inner(x,z)-.05)},base=towards(glassAt(0),glassAt(0,1))
 const F={x:glassAt(0)[0],z:glassAt(0)[1],right:[glassAt(1)[0]-glassAt(0)[0],glassAt(1)[1]-glassAt(0)[1]],out:[glassAt(0,1)[0]-glassAt(0)[0],glassAt(0,1)[1]-glassAt(0)[1]]}
 const post=(d,w=.045)=>solid.box(F,d-w/2,d+w/2,-.01,roof(d),-.04,.04,black,5)
 for(const d of [.03,door[0]-.01,door[1]+.01,2.02,2.55,glassLength-.03])post(d)
 solid.box(F,door[0],door[1],head,head+.06,-.04,.04,black,5)
 // 外の白壁と最初の柱の間を塞ぐ。
 solid.box(F,-.16,.01,-.01,roof(0),-.03,.03,white)
 const pane=(d,D,y)=>{for(let i=0;i<4;i++){const e=d+(D-d)*i/4,g=d+(D-d)*(i+1)/4;glass.quad(at(F,e,y,0),at(F,g,y,0),at(F,g,roof(g),0),at(F,e,roof(e),0),[.10,.13,.13],0)
  solid.quad(at(F,e,roof(e)-.05,.03),at(F,g,roof(g)-.05,.03),at(F,g,roof(g),.03),at(F,e,roof(e),.03),black,5)}}
 pane(door[1]+.03,2,.03);pane(2.04,2.53,.03);pane(2.57,glassLength-.05,.03);pane(door[0],door[1],head+.08)
 for(const [h,s]of [[door[0]+.02,1],[door[1]-.02,-1]]){
  const l={x:F.x+F.right[0]*h,z:F.z+F.right[1]*h,right:F.out,out:F.right.map(k=>-s*k)}
  // 扉の向きだけが変わる別の枠。取手は館外側に縦長。
  solid.box(l,.04,.10,0,head,-.02,.02,black,5);solid.box(l,.58,.64,0,head,-.02,.02,black,5);solid.box(l,.04,.64,0,.09,-.02,.02,black,5);solid.box(l,.04,.64,head-.07,head,-.02,.02,black,5)
  glass.quad(at(l,.1,.09,0),at(l,.58,.09,0),at(l,.58,head-.07,0),at(l,.1,head-.07,0),[.10,.13,.13],0)
  solid.tube(at(l,.54,.75,.055),at(l,.54,1.35,.055),.013,steel,5,8);solid.tube(at(l,.54,.75,-.055),at(l,.54,1.35,-.055),.013,steel,5,8)
  blockBox(l,.0,.66,-.03,.03,.12)
 }
 return base
}

// 壁画。設備の吸排気口は面を抜き、桟を一枚ずつ付ける。
function buildMural(mural,solid){
 const vent=[]
 for(const [k,w]of [['A',187],['D',206]]){const o=muralParts[k];vent.push([o+4,o+w-4,5,52,6],[o+3,o+w-4,153,330,15])}
 const P=(q,y)=>[q[1],y,q[2]],st=(q,y)=>[q[0]/muralWidth,y/muralTop]
 for(const line of [wallL,wallR]){
  const cut=new Set(line.map(q=>q[0]))
  for(const v of vent)for(const x of [v[0],v[1],(v[0]+v[1])/2-1.5,(v[0]+v[1])/2+1.5])if(x>line[0][0]&&x<line.at(-1)[0])cut.add(x)
  const find=x=>{let i=1;while(i<line.length-1&&line[i][0]<x)i++;const a=line[i-1],b=line[i],t=(x-a[0])/(b[0]-a[0]);return [x,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
  const xs=[...cut].sort((a,b)=>a-b).map(find)
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],b=xs[i],m=(a[0]+b[0])/2,dx=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dz),n=[-dz/l,dx/l],s=n[0]*(show(0,3)[0]-a[1])+n[1]*(show(0,3)[1]-a[2])>0?1:-1
   const off=(q,d)=>[q[0],q[1]+n[0]*s*d,q[2]+n[1]*s*d]
   let y=0;const holes=vent.filter(v=>m>v[0]&&m<v[1]).map(v=>[(373-v[3])*scale,(373-v[2])*scale,v]).sort((p,q)=>p[0]-q[0])
   const panel=(y0,y1)=>mural.quad(P(a,y0+floorY),P(b,y0+floorY),P(b,y1+floorY),P(a,y1+floorY),[1,1,1],0,[st(a,y0),st(b,y0),st(b,y1),st(a,y1)])
   for(const [y0,y1,v]of holes){
    panel(y,y0);y=y1
    const A=off(a,-.07),B=off(b,-.07);solid.quad(P(A,y0),P(B,y0),P(B,y1+.02),P(A,y1+.02),tone(0x4a4541))
    if(Math.abs(m-(v[0]+v[1])/2)<1.6){panel(y0,y1);continue}
    const pitch=(y1-y0)/v[4]
    for(let j=0;j<v[4];j++){
     const e=y0+pitch*(j+.10),g=e+pitch*.60,C=off(a,-.012),D=off(b,-.012)
     mural.quad(P(a,e+floorY),P(b,e+floorY),P(D,g+floorY),P(C,g+floorY),[1,1,1],0,[st(a,e),st(b,e),st(b,g),st(a,g)])
     solid.quad(P(C,g+floorY),P(D,g+floorY),P(off(b,-.05),g+floorY),P(off(a,-.05),g+floorY),tone(0xcfcfcb))
    }
   }
   panel(y,muralTop)
   const A=off(a,-.1),B=off(b,-.1);solid.quad(P(a,muralTop+floorY),P(b,muralTop+floorY),P(B,muralTop+floorY),P(A,muralTop+floorY),white);solid.quad(P(A,0),P(B,0),P(B,muralTop+floorY),P(A,muralTop+floorY),tone(0x8f8270))
   if(line===wallR&&i===xs.length-1)solid.quad(P(b,0),P(B,0),P(B,muralTop+floorY),P(b,muralTop+floorY),white)
   if(line===wallL&&i===1)solid.quad(P(a,0),P(A,0),P(A,muralTop+floorY),P(a,muralTop+floorY),white)
  }
 }
 // 箱の裏で見えない区間、左端から曲面壁への戻り、北端の袖板。無地とし、図柄を足さない。
 strip(solid,[wallL.at(-1).slice(1),wallR[0].slice(1)],0,muralTop+floorY,white,0)
 const turn=[wallL[0].slice(1)],u0=muralLine[0][1],w0=muralLine[0][2]
 for(let k=.35;k<9;k+=.35){const q=show(u0-k*.82,w0-k*.57);turn.push(q);if(inner(...q)<.05||westSide(...q)<.05)break}
 strip(solid,turn,0,(x,z)=>Math.min(muralTop+floorY,inner(x,z)),white,0)
 turn.slice(1).forEach((q,i)=>{const p=turn[i],f=towards([(p[0]+q[0])/2,(p[1]+q[1])/2],q);blockBox(f,-.03,.03,-.18,.18,.2)})
 const side=along(endPanel[0],endPanel[1],1);let k=1;while(inner(...show(6.62+1.43*k,1.72-1.77*k))>.05&&k<4)k+=.05
 const reach=show(6.62+1.43*k,1.72-1.77*k)
 strip(solid,along(side[0],reach,10),0,(x,z)=>Math.min(1.72,inner(x,z)),tone(0x6d4d38),3)
 const g=towards([(side[0][0]+reach[0])/2,(side[0][1]+reach[1])/2],reach),len=Math.hypot(reach[0]-side[0][0],reach[1]-side[0][1])/2
 blockBox(g,-.03,.03,-len,len,.2)
}

function buildScreen(solid,print){
 // 98型。外形2.195×1.255m、下端1.15m。箱の張出し0.72m、前面の立上り0.42m。
 const f=showFrame(0,0),W=1.13,shape=[[-1.2,0],[.72,0],[.72,.42],[.03,.97],[.03,1.13],[-.02,1.13],[-.02,2.44],[-1.2,2.44]]
 solid.profile(f,-W,W,shape.slice(0,5).concat([[-1.2,1.13]]),white);solid.box(f,-W,W,1.13,2.44,-1.2,-.03,white)
 solid.box(f,-W,W,0,.03,-1.18,.7,tone(0x4d4c4b))
 // 遠景では数mmの重なりが前後を失う。黒い縁は枠4本とし、映像の裏に面を置かない。
 for(const [u,U,y,Y]of [[-1.0975,1.0975,1.15,1.172],[-1.0975,1.0975,2.388,2.405],[-1.0975,-1.078,1.172,2.388],[1.078,1.0975,1.172,2.388]])solid.box(f,u,U,y,Y,-.03,.04,black,5)
 print.quad(at(f,-1.08,1.17,.032),at(f,1.08,1.17,.032),at(f,1.08,2.39,.032),at(f,-1.08,2.39,.032),[1.12,1.12,1.12],1,area('video'))
 solid.box(f,.12,.19,2.44,2.475,-.05,0,tone(0xd7d9da));blockBox(f,-W,W,-1.3,.72)
}
function buildLamps(solid,glow){
 // 発光箱。寸法は写真の3点から幅0.6m、全高1.1m。台座は白。
 const put=(f,w=.3,h=1.1)=>{solid.box(f,-w-.015,w+.015,0,.31,-w+.02,w+.015,white);glow.box(f,-w,w,.31,h,-w+.02,w,[1.32,1.31,1.27]);blockBox(f,-w,w,-w,w)}
 put(showFrame(-2.93,-.38));put(showFrame(2.98,.14,-8));put(showFrame(5.62,1.72,-38));put(towards([partition.face-.42,-303.05],[partition.face-2,-303.05]),.24,1.02)
 const p=showFrame(2.05,.5,18);solid.box(p,-.24,.24,0,1,-.24,.24,tone(0xb9b6ae));blockBox(p,-.24,.24,-.24,.24)
 // 壁画の上端から下がる細長い機器。用途は未確認。
 const [a,b]=[wallR[Math.round(wallR.length*.8)],wallR[Math.round(wallR.length*.8)+1]],m=[(a[1]+b[1])/2,(a[2]+b[2])/2],q=towards(m,show(3.4,4.6))
 solid.box(q,-.06,.06,1.42,2.36,0,.09,white)
}
function buildSeats(solid,mobile){
 const cols=mobile?12:18,rows=mobile?6:9,pw=(v,k)=>Math.sign(v)*Math.abs(v)**k
 for(const [u,w,half,big,key]of seats){
  const a=half*(big?1.06:1),b=big?.37:half,h=big?.43:.42,g=big?.35*Math.sin(u*7):u*3,f=showFrame(u,w,g*57),color=tone(fabric[key])
  const P=(i,j)=>{const t=2*Math.PI*i/cols,q=Math.PI*j/rows,r=Math.sin(q)**.52;return {p:at(f,a*r*Math.cos(t),h/2-h/2*pw(Math.cos(q),.72),b*r*Math.sin(t)),n:[0,1,2].map(k=>{const c=Math.cos(t)*Math.sin(q),s=Math.sin(t)*Math.sin(q);return k===1?-Math.cos(q):(k?f.right[1]*c+f.out[1]*s:f.right[0]*c+f.out[0]*s)})}}
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const k=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];solid.quad(...k.map(o=>o.p),color,4,null,k.map(o=>o.n))}
  if(big)for(const s of [-.5,0,.5])blockRound(f.x+f.right[0]*a*s,f.z+f.right[1]*a*s,b*.92,.16);else blockRound(f.x,f.z,half,.16)
 }
}
// 傾いた画面、換気の長穴、白い本体。来場写真と制作会社の写真から高さ1.2m、幅0.72m。
function terminal(solid,print,f,outside){
 const w=.36
 solid.profile(f,-w,w,[[-.25,0],[.25,0],[.25,.83],[-.04,1.2],[-.25,1.2]],white)
 const p=(u,k,d=0)=>{const y=.83+.37*k,z=.25-.29*k;return at(f,u,y+.617*d,z+.787*d)}
 const slab=(u,U,k,K,d,color,kind)=>solid.quad(p(u,k,d),p(U,k,d),p(U,K,d),p(u,K,d),color,kind)
 const ring=(U,k,K,V,m,M,d,color)=>{slab(-U,U,k,m,d,color,5);slab(-U,U,M,K,d,color,5);slab(-U,-V,m,M,d,color,5);slab(V,U,m,M,d,color,5)}
 ring(.325,.05,.95,.315,.07,.93,.014,black);ring(.315,.07,.93,.29,.12,.89,.014,tone(0x9d9fa1))
 print.quad(p(-.29,.12,.014),p(.29,.12,.014),p(.29,.89,.014),p(-.29,.89,.014),outside?[.82,.82,.82]:[1.02,1.02,1.02],1,area('home'))
 for(const s of [-1,1])for(let i=0;i<3;i++)solid.box(f,s*.17-.085,s*.17+.085,.71-i*.045,.722-i*.045,.24,.252,tone(0x6c6d6e))
 blockBox(f,-w,w,-.25,.3);if(outside)blocks.at(-1).outside=true
}
function buildTerminals(solid,print){
 // 南の曲面壁沿い。内観写真で数えられる8台、中心間隔は幅の約1.4倍。
 for(let i=0,t=2.42;i<8;i++){
  const c=dome(7.48,t),f=towards(c,center);terminal(solid,print,f)
  const e=dome(7.48,t-.01);t-=.01*1.02/Math.hypot(e[0]-c[0],e[1]-c[1])
 }
 const o=gate(-1.53,inset(-1.53)+.36);terminal(solid,print,towards(o,[o[0]+2,o[1]]),true)
}

// 北の鹿島コーナー。曲面壁の足元に沿う座標 s（西から東、m）と、手前 w を使う。
const northStart=(()=>{let best=0,min=9;const p=show(7.4,.75);for(let t=-3.2;t<0;t+=.01){const [x,z]=dome(8.8,t),d=Math.hypot(x-p[0],z-p[1]);if(d<min){min=d;best=t}}return best})()
function northAt(s,w){
 let t=northStart,left=Math.abs(s);const sign=s<0?-1:1
 while(left>0){const a=dome(8.8,t),b=dome(8.8,t+sign*.005);left-=Math.hypot(b[0]-a[0],b[1]-a[1]);t+=sign*.005}
 const a=dome(8.8,t),e=dome(8.8,t+.004),l=Math.hypot(e[0]-a[0],e[1]-a[1]),r=[(e[0]-a[0])/l,(e[1]-a[1])/l],o=[-r[1],r[0]],k=o[0]*(center[0]-a[0])+o[1]*(center[1]-a[1])>0?1:-1
 return {x:a[0]+o[0]*k*w,z:a[1]+o[1]*k*w,right:r,out:[o[0]*k,o[1]*k]}
}
export const northSpot=(s,w)=>{const f=northAt(s,w);return [f.x,f.z]}
const pipesA=[[.3,.26,.26,'kt'],[.8,.17,.17],[1.27,.25,.25],[1.76,.24,.24],[2.1,.52,.12],[2.13,.13,.13],[2.6,.27,.27,'cuco'],[2.36,.77,.22],[1.6,.70,.26,'suicom'],[1.1,.64,.17],[.86,.47,.13],[.94,.84,.13],[.55,.70,.21],[.12,.69,.15]]
const pipesB=[[.24,.24,.24],[.63,.145,.145,'digits'],[.93,.115,.115],[1.27,.21,.21,'future'],[.4,.74,.30,'concrete'],[.88,.46,.22],[1.22,.58,.165],[.86,.84,.145],[1.13,.88,.14]]
function buildPipes(solid,print,glow,start,list,seed){
 const f=northAt(start+1.3,.62),place=(s,y,w)=>at(f,s-1.3,y,w)
 list.forEach(([s,y,r,sign],i)=>{
  const front=.34+.12*Math.sin(i*2.7+seed)-(y>.55?.12:0),back=-.27+.05*Math.sin(i*1.9)
  solid.tube(place(s,y,back),place(s,y,front),r,pipe,2,r>.2?28:20,r-.018)
  if(sign)print.disc(place(s,y,front+.014),[f.right[0],0,f.right[1]],[0,1,0],r*1.03,[1,1,1],0,circle(sign),40)
  else if(i%4===2)print.quad(...[[-.045,-.055],[.045,-.055],[.045,.055],[-.045,.055]].map(([a,b])=>at(f,s-1.3+a,y+r+.010,front-.09+b)),[1,1,1],0,area('small'))
 })
 glow.box(f,-1.1,1.1,.06,.1,-.42,-.37,[1.5,1.02,.66])
 blockBox(f,-1.55,1.62,-.7,.42)
}
function buildStamp(solid,print,glass,f){
 // 床の案内、黄黒の注意帯、赤い台、透明な覆い、昇降機構。
 const flat=(u,U,w,W,y,name)=>print.quad(at(f,u,y,W),at(f,U,y,W),at(f,U,y,w),at(f,u,y,w),[1,1,1],0,area(name))
 flat(-.85,.85,.26,.94,.009,'floor');solid.quad(at(f,-.85,.009,.26),at(f,.85,.009,.26),at(f,.85,.009,-.62),at(f,-.85,.009,-.62),tone(0xc9cacb))
 flat(-.88,.88,.97,1.245,.009,'strip')
 for(const s of [-1,1])for(const [u,w,dark,g]of [[.48,-.12,1,1.5],[.5,-.30,1,1.5],[.42,.2,0,.2]]){
  const c=Math.cos(g),t=Math.sin(g);for(const [m,a,b]of [[-.05,.052,.075],[.09,.042,.045]]){const q=[];for(let i=0;i<14;i++){const e=i*Math.PI/7,x=a*Math.cos(e),z=m+b*Math.sin(e);q.push(at(f,s*(u+x*c-z*t),.018,w+x*t+z*c))}for(let i=2;i<14;i++)solid.tri(q[0],q[i-1],q[i],dark?tone(0x26241f):tone(0xeeeeec))}
 }
 solid.box(f,-.2,.2,.004,.05,-.42,.18,red);solid.box(f,-.17,.17,.004,.045,.18,.62,red);flat(-.165,.165,.24,.61,.056,'drawer')
 solid.box(f,-.17,.17,.05,.09,.13,.19,tone(0xe4cf1f));solid.tube(at(f,-.05,.075,.63),at(f,.05,.075,.63),.012,steel,5,8)
 for(const s of [-1,1]){solid.box(f,s*.13-.018,s*.13+.018,.05,.80,-.16,-.12,steel,5);solid.box(f,s*.1-.03,s*.1+.03,.09,.24,-.10,.06,steel,5);solid.box(f,s*.06-.012,s*.06+.012,.8,.93,-.14,-.11,black,5);solid.tube(at(f,s*.13,.05,.02),at(f,s*.13,.42,.02),.012,steel,5,8)}
 solid.tube(at(f,0,.2,-.02),at(f,0,.58,-.02),.078,tone(0xcfc8b8),2,20);solid.tube(at(f,0,.16,-.02),at(f,0,.2,-.02),.085,steel,5,20)
 solid.box(f,-.11,.11,.05,.32,.10,.115,steel,5);solid.box(f,-.045,.045,.10,.23,.115,.127,black,5)
 solid.tube(at(f,-.27,.90,-.125),at(f,.27,.90,-.125),.013,steel,5,10)
 const pr=[f.right[0],0,f.right[1]];print.disc(at(f,0,.47,.134),pr,[0,1,0],.082,[1,1,1],0,circle('weight'),28)
 print.quad(at(f,-.075,.92,-.10),at(f,.075,.92,-.10),at(f,.075,1.083,-.12),at(f,-.075,1.083,-.12),[1,1,1],0,area('tall'))
 for(const [name,w]of [['lift',-.115],['press',-.055]])flat(-.045,.045,w-.03,w,.806,name)
 const cover=[[-.21,-.42],[.21,-.42],[.21,.02],[.17,.12],[.08,.18],[-.08,.18],[-.17,.12],[-.21,.02]]
 cover.forEach(([a,b],i)=>{const [c,d]=cover[(i+1)%8];glass.quad(at(f,a,.05,b),at(f,c,.05,d),at(f,c,.8,d),at(f,a,.8,b),[.42,.45,.46],1);if(i>1)glass.tri(at(f,cover[0][0],.8,cover[0][1]),at(f,a,.8,b),at(f,c,.8,d),[.42,.45,.46],1)})
 blockBox(f,-.21,.21,-.45,.64,.14)
}
function hanging(solid,print,p,[tx,tz],r,name,extra){
 const f=towards(p,[tx,tz]),y=Math.min(2.05,inner(...p)-r-.16),c=[f.right[0],0,f.right[1]]
 solid.tube(at(f,0,y,-.012),at(f,0,y,.012),r,black,0,2,0,false)
 print.disc(at(f,0,y,.014),c,[0,1,0],r,[1,1,1],0,circle(name),44);solid.disc(at(f,0,y,-.014),c,[0,1,0],r,white,0,null,36)
 for(const s of [-.55,.55])solid.tube(at(f,s*r,y+r*.82,0),[at(f,s*r,0,0)[0],inner(...p)-.02,at(f,s*r,0,0)[2]],.004,steel,5,5)
 if(extra)print.quad(at(f,-r*1.05,y-r-.19,.006),at(f,r*1.05,y-r-.19,.006),at(f,r*1.05,y-r-.01,.006),at(f,-r*1.05,y-r-.01,.006),[1,1,1],0,area('injury'))
}
function buildCounter(solid,print,f){
 // 半円の前面、三方の立上り、点描の丸い模様。模様は小さな円を面へ重ねる。
 const R=.52,arc=(t,r,y,k=0)=>at(f,r*Math.sin(t),y,(r+k)*Math.cos(t)*.8-.05),n=28
 for(let i=0;i<n;i++){const a=-Math.PI/2+Math.PI*i/n,b=-Math.PI/2+Math.PI*(i+1)/n;solid.quad(arc(a,R,0),arc(b,R,0),arc(b,R,.86),arc(a,R,.86),concrete,2);solid.tri(at(f,0,.86,-.05),arc(a,R,.86),arc(b,R,.86),concrete,2)}
 solid.quad(at(f,-R,0,-.05),at(f,R,0,-.05),at(f,R,.86,-.05),at(f,-R,.86,-.05),concrete,2)
 solid.box(f,-.6,.6,.86,.90,-.38,.40,concrete,2);solid.box(f,-.6,.6,.9,1.13,-.38,-.35,concrete,2)
 for(const s of [-1,1])solid.box(f,s>0?.57:-.6,s>0?.6:-.57,.9,1.13,-.38,.36,concrete,2)
 for(const [t0,y0,r]of [[-.98,.36,.27],[.95,.52,.24]])for(let i=-11;i<12;i++)for(let j=-11;j<12;j++){
  const x=(i+(j&1)*.5)*.026,y=j*.0235;if(Math.hypot(x,y)>r||y0+y<.02||y0+y>.84)continue
  const t=t0+x/R;if(Math.abs(t)>1.5)continue
  const d=.0075,e=d/R;solid.quad(arc(t-e,R+.007,y0+y),arc(t,R+.007,y0+y-d),arc(t+e,R+.007,y0+y),arc(t,R+.007,y0+y+d),tone(0x5f5b56))
 }
 // 白い見本立てと青緑のスタンプ。掲示の未読文字は作らない。
 solid.box(f,-.13,.13,.92,1.36,-.33,-.315,white);solid.box(f,.27,.42,.9,.93,.02,.16,white);solid.tube(at(f,.34,.93,.09),at(f,.34,1.03,.09),.02,tone(0x55a99a),0,12)
 blockBox(f,-.6,.6,-.42,.42)
}
function buildBench(solid,print,f){
 const wood=[0xc7a06b,0xb98f5c,0xd1ad79,0xc39a63,0xcaa673],n=25,mid=(t)=>[.0+.1*Math.sin(t*2),0]
 // コンクリートの植え鉢と、放射状の板25枚。鉢は壁に接する半長円。
 const a=.56,b=.42,E=(t,k,y)=>at(f,a*k*Math.cos(t),y,b*k*Math.sin(t)+.05)
 for(let i=0;i<30;i++){const t=2*Math.PI*i/30,s=2*Math.PI*(i+1)/30;solid.quad(E(t,.82,0),E(s,.82,0),E(s,1,.5),E(t,1,.5),concrete,2);solid.quad(E(t,1,.5),E(s,1,.5),E(s,.93,.5),E(t,.93,.5),concrete,2);solid.tri(at(f,0,.46,.05),E(t,.94,.46),E(s,.94,.46),tone(0x3a2f25))}
 for(let i=0;i<n;i++){
  const t=-.42+(Math.PI+.84)*i/n,s=t+(Math.PI+.84)/n*.86,o=.50+.10*Math.sin((i/n)*Math.PI),col=tone(wood[(i*7)%5]),p=(q,k,y)=>at(f,(a+.03+k*o)*Math.cos(q),y,(b+.03+k*o)*Math.sin(q)+.05)
  solid.quad(p(t,0,.42),p(s,0,.42),p(s,1,.42),p(t,1,.42),col,3);solid.quad(p(t,1,.375),p(s,1,.375),p(s,1,.42),p(t,1,.42),col,3)
  solid.quad(p(t,0,.375),p(t,1,.375),p(t,1,.42),p(t,0,.42),col,3);solid.quad(p(s,0,.375),p(s,1,.375),p(s,1,.42),p(s,0,.42),col,3)
  if(i%5===2)solid.quad(p(t,-.2,.18),p(s,-.2,.18),p(s,.8,.37),p(t,.8,.37),steel,5)
 }
 // 赤い葉、羊歯、椰子。一枚ごとに位置と向きを変えた葉で作る。
 let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647
 const leaf=(x,y,z,g,up,l,w,c)=>{const d=[Math.cos(g),Math.sin(g)],q=(k,m,h)=>at(f,x+d[0]*k-d[1]*m,y+h,z+d[1]*k+d[0]*m),A=q(0,0,0),B=q(l*.5,w,l*up*.7),C=q(l,0,l*up*.72),D=q(l*.5,-w,l*up*.7),M=q(l*.5,0,l*up*.62);solid.tri(A,B,M,c);solid.tri(B,C,M,c);solid.tri(A,M,D,c);solid.tri(M,C,D,c)}
 for(let i=0;i<150;i++){const t=R()*6.28,k=Math.sqrt(R())*.95,x=a*k*Math.cos(t),z=b*k*Math.sin(t)+.05;leaf(x,.48+R()*.13*(1.3-k),z,t+R()-.5,.2+R()*.9,.09+R()*.05,.025,tone([0x4d7a34,0x6b9a45,0x3d6a2f][i%3]))}
 for(let i=0;i<46;i++){const t=.1+R()*2.95,k=.45+R()*.5,x=a*k*Math.cos(t),z=b*k*Math.sin(t)+.05;leaf(x,.52+R()*.14,z,t+R()*.8-.4,.35+R()*.7,.15+R()*.06,.045,tone([0xb23a4b,0xc75768,0x9c2b3a][i%3]))}
 for(let i=0;i<13;i++){const t=R()*6.28,l=.34+R()*.18;for(let k=1;k<9;k++){const q=k/9,x=l*q*Math.cos(t)*.8,z=l*q*Math.sin(t)*.7-.05,y=.55+.55*q-.32*q*q;for(const s of [-1,1])leaf(x,y,z,t+s*1.05,.1,.13*(1.1-q*.6),.012,tone(0x5c8f3e))}}
 // 壁側に寄せた丸い解説板。
 const x=partition.face-.012,z=f.z+.42,c=[x,1.62,z];solid.tube([x+.012,1.62,z],[x,1.62,z],.42,black,0,2,0,false);print.disc([x-.016,1.62,z],[0,0,1],[0,1,0],.42,[1,1,1],0,circle('bench'),48)
 for(let i=0;i<7;i++){const t=-.3+3.74*i/6;blockRound(f.x+f.right[0]*.8*Math.cos(t)+f.out[0]*(.68*Math.sin(t)+.05),f.z+f.right[1]*.8*Math.cos(t)+f.out[1]*(.68*Math.sin(t)+.05),.3,.14)}
 blockRound(f.x,f.z,.55,.1)
}
function buildNorth(solid,print,glow,glass){
 buildPipes(solid,print,glow,.25,pipesA,0);buildPipes(solid,print,glow,3.35,pipesB,2)
 const s=northAt(2.72,2.02),aim=show(3.2,5),st={...towards([s.x,s.z],[s.x+s.out[0],s.z+s.out[1]])}
 buildStamp(solid,print,glass,st)
 const c=northAt(4.72,1.95),cf=towards([c.x,c.z],[c.x+c.out[0],c.z+c.out[1]]);buildCounter(solid,print,cf)
 const at1=northAt(4.62,1.72);hanging(solid,print,[at1.x,at1.z],aim,.36,'base');const at2=northAt(2.72,1.5);hanging(solid,print,[at2.x,at2.z],aim,.26,'stamp',true)
 const bz=c.z+1.18,bf=towards([partition.face-.5,Math.min(-308.35,bz)],[partition.face-2,Math.min(-308.35,bz)]);buildBench(solid,print,bf)
 // 曲面壁の丸い吹出口。写真で見える2か所。
 for(const q of [3.75,5.75]){
  const e=northAt(q,0);let w=0;while(inner(e.x+e.out[0]*w,e.z+e.out[1]*w)<1.28&&w<2)w+=.01
  const p=[e.x+e.out[0]*w,1.27,e.z+e.out[1]*w],d=[e.out[0]*.85,-.5,e.out[1]*.85],o=k=>p.map((v,i)=>v+d[i]*k)
  solid.tube(o(0),o(.045),.125,white,0,24,.075);solid.tube(o(-.03),o(.01),.078,tone(0x8f4a34),0,20)
 }
 return {stamp:[s.x,s.z],wash:northSpot(2.9,.35)}
}
function buildHatch(solid,glow){
 const [x,z]=hatch,n=40,R=.5,p=(i,y)=>{const t=2*Math.PI*i/n;return [x+R*Math.cos(t),y===null?inner(x+R*Math.cos(t),z+R*Math.sin(t))-.03:y,z+R*Math.sin(t)]},top=4.72
 for(let i=0;i<n;i++)solid.quad(p(i,null),p(i+1,null),p(i+1,top),p(i,top),concrete,2)
 // 開閉式の窓。金属枠2本と蝶番の間に乳白面。
 glow.disc([x,top-.01,z],[1,0,0],[0,0,1],R,[1,1,1],2,null,n)
 const f=showFrame(0,-1.11);for(const w of [-.34,.02]){const q=(u,y,W)=>at(f,u,y,W);solid.quad(q(-.48,top-.06,w),q(.48,top-.06,w),q(.48,top-.06,w+.07),q(-.48,top-.06,w+.07),steel,5)}
 for(const u of [-.3,.3])solid.box(f,u-.03,u+.03,top-.14,top-.06,-.03,.05,steel,5)
}

function canvasTexture(w,h,paint){
 if(typeof document==='undefined'){const t=new T.DataTexture(new Uint8Array([210,210,210,255]),1,1);t.needsUpdate=true;return t}
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(pen(c.getContext('2d'),letters),w,h)
 const t=new T.CanvasTexture(c);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t
}
// 什器の接地影。床の全面を一枚に描き、昼夜とも同じ位置に置く。
function drawShade(c,w,h){
 c.fillStyle='#fff';c.fillRect(0,0,w,h);const k=w/24,X=x=>(x+732)*k,Z=z=>(z+316)*k
 for(const b of blocks){
  if(b.outside)continue
  const pad=b.f?.2:.16;c.save()
  if(b.f){c.translate(X(b.f.x),Z(b.f.z));c.transform(b.f.right[0],b.f.right[1],b.f.out[0],b.f.out[1],0,0);c.fillStyle='rgba(24,22,24,.082)';for(let i=0;i<8;i++){const m=pad+.05-i*.032;c.fillRect((b.u+m)*k,(b.w+m)*k,(b.U-b.u-2*m)*k,(b.W-b.w-2*m)*k)}}
  else{const r=(b.r-pad)*1.35*k,g=c.createRadialGradient(X(b.x),Z(b.z),r*.35,X(b.x),Z(b.z),r);g.addColorStop(0,'rgba(20,18,20,.55)');g.addColorStop(.62,'rgba(20,18,20,.40)');g.addColorStop(1,'rgba(20,18,20,0)');c.fillStyle=g;c.beginPath();c.arc(X(b.x),Z(b.z),r,0,7);c.fill()}
  c.restore()
 }
}

export function installHall({meshes,light,renderer,mobile}){
 blocks.length=0
 const gateResult=openGate(meshes)
 const shell=batch(),floor=batch(),solid=batch(),print=batch(),mural=batch(),glow=batch(),glass=batch()
 buildShell(shell);buildFloor(floor);buildWalls(solid,print,glow,glass);buildMural(mural,solid);buildScreen(solid,print);buildLamps(solid,glow)
 buildSeats(solid,mobile);buildTerminals(solid,print);const north=buildNorth(solid,print,glow,glass);buildHatch(solid,glow)
 const small=mobile?.5:1,wide=mobile?2048:4096
 const textures=[canvasTexture(sheet*small,sheet*small,c=>drawPrints(c,small)),canvasTexture(wide,Math.round(wide*373/muralWidth),drawMural),canvasTexture(mobile?1024:1792,mobile?576:1008,drawCeiling),canvasTexture(1024*small,1024*small,drawShade)]
 const [words,art,sky,shade]=textures,lampSpots=[[-2.93,-.38],[2.98,.14],[5.62,1.72]].map(([u,w])=>{const [x,z]=show(u,w);return [x,.75,z]})
 const shared=roomLight(lampSpots,[north.stamp[0],3,north.stamp[1]],north.wash)
 const read=`
 vec3 picture(vec4 q){return pow(q.rgb,vec3(2.2));}`
 // 吹付けコンクリートの粒、うねり、しみ。粒は近距離だけ法線へ反映する。
 const finish=`
 vec3 bumped(vec3 n,float h,float k){
  vec3 dx=dFdx(P),dy=dFdy(P),r=cross(dy,n),s=cross(n,dx);float det=dot(dx,r);
  vec3 g=sign(det)*(dFdx(h)*r+dFdy(h)*s);return normalize(abs(det)*n-k*g);
 }`
 const mat=(body,extra,options)=>roomMaterial(light,shared,body,extra,options,read+finish)
 const add=(b,material,name,order)=>{
  if(!b.pos.length)return
  const m=new T.Mesh(b.geometry(),material);m.name='L07 '+name;m.userData.group=44;if(order)m.renderOrder=order;meshes.push(m);parts.push(m)
 }
 const parts=[]
 add(shell,mat(`
  float px=max(length(dFdx(P)),length(dFdy(P)));
  float coarse=lump(P*58.)*.5+lump(P*123.+7.)*.32+lump(P*247.+3.)*.18,near=1.-smoothstep(.003,.012,px);
  n=bumped(n,coarse,.0075*near);
  float cloud=lump(P*vec3(.72,1.6,.72)+3.)*.70+lump(P*vec3(1.9,3.1,1.9))*.30;
  tint*=mix(.60,1.30,smoothstep(.24,.76,cloud))*(1.-.24*near*smoothstep(.56,.30,coarse));
  vec2 q=plan(P);
  vec3 lightHere=room(P,n,dayPart);
  // 壁画の裏から上向きの電球色。明るい所は写真を天井へ戻した横-3.4、1.4、5.2mの3か所、高さ3.3〜4.0m。
  float back=-1.15+.062*q.x*q.x-.02*q.x;
  vec3 spread=(vec3(q.x)-vec3(-3.4,1.4,5.2))/vec3(.85,.95,.85);
  float up=dot(exp(-spread*spread),vec3(1.))*(1.-smoothstep(back-.5,back+.1,q.y))*exp(-max(P.y-3.3,0.)*4.2);
  lightHere+=vec3(1.,.38,.07)*.62*up*step(1.6,P.y);
  // 天井の投影範囲。2枚の来場写真を曲面へ戻した縁。天窓の盛り上がりの手前は弧、左右は斜めに広がる。奥の端は未撮影。
  float wide=abs(q.x),rim=wide<2.?-.42-.1125*wide*wide:-.87+(wide-2.)*(q.x<0.?1.2:.93);
  vec2 uv=vec2(q.x/${(film.half*2).toFixed(2)}+.5,(q.y-(${film.near.toFixed(2)}))/${film.depth.toFixed(2)});
  float beam=smoothstep(rim,rim+.03,q.y)*(1.-smoothstep(${(film.near+film.depth-.05).toFixed(2)},${(film.near+film.depth).toFixed(2)},q.y))*(1.-smoothstep(${(film.half-.05).toFixed(2)},${film.half.toFixed(2)},wide))*step(2.6,P.y);
  beam*=mix(1.45,.55,smoothstep(.7,4.6,length(q-vec2(.6,.2))));
  vec3 film=picture(texture2D(ceilingArt,clamp(uv,0.,1.)));
  tint*=lightHere;
  tint+=beam*film*(.72+.12*on)*mix(.70,1.1,smoothstep(.26,.74,cloud))*(1.-.30*near*smoothstep(.56,.30,coarse));`,{ceilingArt:{value:sky}}),'吹付けコンクリートの内殻')
 add(floor,mat(`
  // 50cm角の敷物。隣り合う枚の毛の向きだけを変える。
  vec2 q=plan(P),c=floor(q*2.),f=fract(q*2.);float px=max(length(dFdx(q)),length(dFdy(q)));
  tint*=(mod(c.x+c.y,2.)<.5?.955:1.035)*(.96+.08*cell(vec3(c,3.)));
  tint*=1.+(.16*(cell(vec3(floor(P.xz*260.),1.))-.5)+.10*(lump(vec3(P.xz*48.,2.))-.5))*(1.-smoothstep(.002,.012,px));
  float line=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*.5;tint*=1.-.10*(1.-smoothstep(.001,.003+px,line))*(1.-smoothstep(.004,.02,px));
  tint*=room(P,n,dayPart)*texture2D(contactShade,vec2((P.x+732.)/24.,1.-(P.z+316.)/24.)).r;`,{contactShade:{value:shade}}),'床')
 add(solid,mat(`
  float kind=floor(U.x+.5),px=max(length(dFdx(P)),length(dFdy(P)));float shine=0.;
  if(kind==1.){
   // 有孔板。40mm間隔の小穴と、約0.9mごとの継ぎ目。
   vec2 q=vec2(P.z,P.y),h=(fract(q/.04)-.5)*.04;float far=smoothstep(.004,.016,px);
   tint*=1.-mix(.72*(1.-smoothstep(.0035,.0045+px*.5,length(h))),.045,far);
   float s=abs(fract(q.x/.91)-.5)*.91;tint*=1.-.10*smoothstep(.450,.453,s)*(1.-far);
  }else if(kind==2.){float a=lump(P*7.)*.6+lump(P*23.)*.4;tint*=.84+.30*a;n=bumped(n,a,.002*(1.-smoothstep(.004,.02,px)));}
  else if(kind==3.){float a=lump(P*vec3(9.,42.,9.));tint*=.82+.34*a;}
  else if(kind==4.){tint*=.93+.14*cell(floor(P*420.))*(1.-smoothstep(.0015,.006,px));tint*=.72+.28*smoothstep(.02,.30,P.y);}
  else if(kind==5.){shine=.20+.5*pow(1.-abs(dot(n,eye)),3.);}
  vec3 lit=room(P,n,dayPart);tint=tint*lit+shine*lit*.30*(.4+.6*max(reflect(-eye,n).y,0.));
  tint*=.80+.20*smoothstep(0.,.16,P.y);`),'壁・什器・展示')
 add(print,mat(`
  vec4 q=texture2D(printArt,U);vec3 color=picture(q)*tint;
  // 1を超える色を持つ面は映像。文字の縁は画像側の縮小階層で保つ。
  tint=max(max(col.r,col.g),col.b)==1.?color*room(P,n,dayPart):color*mix(.92,.80,on);`,{printArt:{value:words}}),'文字と映像')
 add(mural,mat(`
  vec2 q=U;float seam=1.;for(int i=0;i<4;i++){float x=i==0?${(muralParts.A/muralWidth).toFixed(5)}:i==1?${(muralParts.B/muralWidth).toFixed(5)}:i==2?${(muralParts.D/muralWidth).toFixed(5)}:${(muralParts.E/muralWidth).toFixed(5)};float d=abs(q.x-x)*11.41;seam=min(seam,smoothstep(.0015,.003+fwidth(q.x)*11.41,d));}
  tint=picture(texture2D(muralArt,q))*(.72+.28*seam)*room(P,n,dayPart)*1.05;`,{muralArt:{value:art}}),'壁画')
 add(glow,mat(`
  float open=step(1.5,U.x);
  tint=mix(tint*mix(.96,.86,smoothstep(.4,1.1,P.y)),mix(vec3(.05,.06,.08),vec3(1.35,1.45,1.52),clamp(dayPart,0.,1.)),open);`),'発光する箱と天窓')
 add(glass,mat(`
  float edge=pow(1.-abs(dot(n,eye)),3.),cover=step(.5,U.x);
  vec3 reflected=atmosphere(reflect(-eye,n))*mix(.5,.18,on);
  tint=mix(tint*.4+reflected*(.10+.5*edge),vec3(.62,.65,.66)*(.25+.55*edge),cover);
  alpha=mix(.30+.45*edge,.12+.38*edge,cover);`,{},{transparent:true,depthWrite:false}),'入口と展示の透明板',2)
 // 建物から離れたら館内だけを隠す。入口のガラス越しに見える距離は残す。
 function update(camera){
  const d=Math.hypot(camera.position.x-center[0],camera.position.z-center[1])
  for(const m of parts)m.visible=d<46
 }
 return {floor:hallFloor,update,gate:gateResult,dispose(){for(const t of textures)t.dispose()}}
}
