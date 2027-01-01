// E02 会期展示。設計図の座標は東畑建築事務所・GBRC 図2、館内は協会全周を柱心で標定。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import * as hall from './osaka-entry.js'
import {batch,surface} from './osaka-entry.js'
import {atriumDisplay,futureCity,finaleAndLife,rebornChallenge} from './osaka-atrium.js'
import {rebornRooms,food,rebornStage,healthOne,healthTwo,deckRise} from './osaka-visit.js'
import {forecourt,courtBench} from './osaka-court.js'
import {fallingWater} from './osaka-waterfall.js'
import {printRects} from './osaka-print.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),up=(p,y)=>p.clone().setY(y),Y=V(0,1,0)
const room=(u,v,y=0)=>V(312.227273+.19103339*u-.057263608*v,y,-281.183357+.056551896*u+.191657639*v)
const XY=a=>a.map(q=>room(...q))
const center=(a,b,f=.5)=>a.clone().lerp(b,f)
const toward=(a,b)=>b.clone().sub(a).setY(0).normalize()
const basis=(x,z,nx,nz)=>{
  const n=V(nx,0,nz).normalize(),r=V(n.z,0,-n.x)
  const at=(s,h,d=0)=>V(x,h,z).addScaledVector(r,s).addScaledVector(n,d)
  at.r=r;at.n=n
  return at
}
const faceTo=(p,t)=>basis(p.x,p.z,t.x-p.x,t.z-p.z)
const along=(a,b)=>basis((a.x+b.x)/2,(a.z+b.z)/2,a.z-b.z,b.x-a.x)
const curve=(v,closed=false,steps=4)=>new T.CatmullRomCurve3(v,closed).getPoints(v.length*steps).slice(0,closed?-1:undefined)
const white=0xf8f5f0,lit=3,metal=2,wood=1,tau=2*Math.PI
const small=1e-8
function inside(v,x,z){
  let odd=false
  for(let i=0,j=v.length-1;i<v.length;j=i++){
    const a=v[i],b=v[j]
    if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)odd=!odd
  }
  return odd
}
function distance2(x,z,a,b){
  const dx=b.x-a.x,dz=b.z-a.z
  const k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/Math.max(small,dx*dx+dz*dz)))
  return (a.x+k*dx-x)**2+(a.z+k*dz-z)**2
}
// 実行時に組む図版。写真は貼らず、読めた題名と配色・形だけを描く。区画ごとに1枚。
function album(mobile){
  const size=1024,scale=mobile?.75:1.5
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size*scale
  const map=new T.CanvasTexture(canvas)
  map.flipY=false;map.anisotropy=mobile?2:8
  // {名前:[幅,高さ,描画]} を高い順に詰め、面へ写す矩形を返す。
  function pack(cells){
    const c=pen(canvas.getContext('2d'),letters),rects={}
    let x=2,y=2,row=0
    c.save();c.scale(scale,scale)
    c.fillStyle='#e9e7e2';c.fillRect(0,0,size,size)
    for(const [name,[w,h,draw]] of Object.entries(cells).sort((a,b)=>b[1][1]-a[1][1])){
      if(x+w+2>size){x=2;y+=row+4;row=0}
      if(y+h+2>size)throw Error('E02 の図版が1枚に収まりません: '+name)
      c.save();c.beginPath();c.rect(x-1,y-1,w+2,h+2);c.clip();c.translate(x,y)
      draw(c,w,h);c.restore()
      rects[name]=[x/size,y/size,w/size,h/size]
      x+=w+4;row=Math.max(row,h)
    }
    c.restore();map.needsUpdate=true
    return rects
  }
  return {map,pack}
}
// 局所の面と衝突線は同じ頂点で作る。歩行は必要な区画だけ初回に生成可能。
function kit(group,light,mobile,materials,label,ink){
  const B=batch(),G=batch(),A=batch(),C=batch()
  const floors=[],solids=[],tests=[],screens=[]
  function line(a,b,r=.228,y=0){solids.push([a,b,r*r,y])}
  function fence(path,r,y=0,closed=false){
    for(let i=1;i<path.length;i++)line(path[i-1],path[i],r,y)
    if(closed)line(path.at(-1),path[0],r,y)
  }
  function block(path,y=0,r=.202){tests.push([path,y]);fence(path,r,y,true)}
  const disk=(p,r,y=0)=>line(p,p,r+.22,y)
  let rise
  function elevation(shift){
    rise=shift
    for(const k of [B,G,A,C])k.elevation(shift)
  }
  function floor(path,h=.015,priority=0){
    floors.push({path,h:rise&&typeof h==='number'&&h>4.95?(x,z)=>h+deckRise(x,z):h,priority})
  }
  function box(at,x,y,z,w,h,d,c,k=0){
    B.cube(at(x,y,z),at.r.clone().multiplyScalar(w),V(0,h,0),at.n.clone().multiplyScalar(d),c,k)
  }
  function plate(path,h,c,k=0,holes=[]){
    const flat=[path,...holes].map(r=>r.map(p=>new T.Vector2(p.x,p.z)))
    const tris=T.ShapeUtils.triangulateShape(flat[0],flat.slice(1))
    const ids=flat.flat().map(p=>B.pt(V(p.x,h,p.y),c,k,.958*p.x+.285*p.y))
    for(const [a,b,c] of tris)B.index.push(ids[a],ids[b],ids[c])
  }
  function wall(path,lo,hi,c,k=0,closed=false){
    let s=0
    for(let i=1;i<path.length+Number(closed);i++){
      const a=path[i-1],b=path[i%path.length],t=s+a.distanceTo(b)
      B.sheet(a,b,lo,hi,c,k,s,t);s=t
    }
  }
  function slab(path,lo,hi,c,k=0){
    wall(path,lo,hi,c,k,true);plate(path,hi,c,k);if(lo>.024)plate(path,lo,c,k)
  }
  function rod(a,b,r,c,k=metal,n=6,r2=r){B.rod(a,b,r,c,k,n,r2)}
  function drum(p,y,h,r,c,k=0,n=mobile?20:36,r2=r){rod(up(p,y),up(p,y+h),r,c,k,n,r2)}
  function hoop(p,y,r,t,c,k=metal,n=mobile?24:40){
    const q=i=>V(p.x+r*Math.cos(i*tau/n),y,p.z+r*Math.sin(i*tau/n))
    for(let i=0;i<n;i++)rod(q(i),q(i+1),t,c,k,5)
  }
  // UV の原点は紙面左上。組版面は表だけを出し、裏は筐体に持たせる。
  function print(id,at,x,y,z,w,h,tilt=0,from=0,to=1){
    const [s,t,a,b]=printRects[id]
    const q=(u,v)=>A.pt(at(x+(u-.5)*w,y+(.5-v)*h*Math.cos(tilt),z+(v-.5)*h*Math.sin(tilt)),0xffffff,
      (s+.5+(a-1)*(from+(to-from)*u))/2048,(t+.5+(b-1)*v)/2048)
    const start=q(0,1)
    A.face(start,q(1,1),q(1,0),q(0,0))
    return start
  }
  // 図版の矩形 r を平面へ。from〜to は左右の一部。曲面は左から右への折れ線に分ける。
  let sheet
  function art(cells){
    sheet??=album(mobile)
    return sheet.pack(cells)
  }
  function put(r,at,x,y,z,w,h,tilt=0,from=0,to=1){
    const [s,t,a,b]=r,e=.0006
    const q=(u,v)=>C.pt(at(x+(u-.5)*w,y+(.5-v)*h*Math.cos(tilt),z+(v-.5)*h*Math.sin(tilt)),0xffffff,
      s+e+(a-2*e)*(from+(to-from)*u),t+e+(b-2*e)*v)
    C.face(q(0,1),q(1,1),q(1,0),q(0,0))
  }
  // 四隅を [位置,u,v] で指定する図版。半円の画面のように上端が斜めの面に使う。
  const tile=([s,t,a,b],q,e=.0006)=>C.face(...q.map(([p,u,v])=>C.pt(p,0xffffff,s+e+(a-2*e)*u,t+e+(b-2*e)*v)))
  function mural(r,path,lo,hi,out=.012){
    const run=[0]
    for(let i=1;i<path.length;i++)run[i]=run[i-1]+path[i].distanceTo(path[i-1])
    for(let i=1;i<path.length;i++){
      const at=along(path[i-1],path[i]),l=run[i]-run[i-1]
      put(r,at,0,(lo+hi)/2,out,l+.004,hi-lo,0,run[i-1]/run.at(-1),run[i]/run.at(-1))
    }
  }
  function monitor(start,p){
    screens.push({start,p,active:false})
  }
  let tex
  function view(p){
    if(!tex||!screens.length)return
    for(const screen of screens){
      const active=p.distanceToSquared(screen.p)<.6724
      if(active===screen.active)continue
      const [s,t,w,h]=printRects[active?'測定':'待機']
      screen.active=active
      for(let i=0;i<4;i++){
        const u=i===1||i===2,v=i<2
        tex.setXY(screen.start+i,(s+.5+(w-1)*u)/2048,(t+.5+(h-1)*v)/2048)
      }
      tex.needsUpdate=true
    }
  }
  function archPaper(id,at,w,h,y){
    const [s,t,a,b]=printRects[id],sides=mobile?24:44
    const q=(x,v)=>A.pt(at(w*x,y+h*v,.004),0xffffff,
      (s+.5+(a-1)*(.5+.5*x))/2048,(t+.5+(b-1)*(1-v))/2048)
    const origin=q(0,0)
    let last=q(1,0)
    for(let i=1;i<=sides;i++){
      const theta=Math.PI*i/sides
      const next=q(Math.cos(theta),Math.sin(theta))
      A.index.push(origin,last,next)
      last=next
    }
  }
  function arcText(id,at,r,y,angle,h){
    const [s,t,a,b]=printRects[id]
    const steps=mobile?20:36
    for(let i=0;i<=steps;i++){
      const u=i/steps,alpha=(u-.5)*angle
      let n
      for(const v of [1,0]){
        const radius=r+h*(.5-v)
        n=1+A.pt(at(Math.sin(alpha)*radius,y+Math.cos(alpha)*radius,.009),0xffffff,
          (s+.5+(a-1)*u)/2048,(t+.5+(b-1)*v)/2048)
      }
      if(i)A.face(n-4,n-2,n-1,n-3)
    }
  }
  function rail(path,band=0x403b3c,y=.023,height=.87){
    for(const p of path){
      drum(p,y,.034,.166,0xbdb5a9,6,14,.11)
      rod(up(p,y+.032),up(p,y+height),.019,0xcac8c2,6,7)
      drum(p,y+height-.085,.118,.04,0x535253,2,9)
    }
    for(let j=1;j<path.length;j++)B.beam(up(path[j-1],y+height-.03),up(path[j],y+height-.03),.053,.009,band,0)
    fence(path,.23,y)
  }
  function finish(){
    const solid=B.build(group,materials.solid,label)
    // 写真6の回り込みを白い成形面と足元に限る。印刷・表示・金物は素材の色を維持。
    if(label.includes('再生医療')||label.includes('食と文化')){
      const g=solid.geometry,{color,uv}=g.attributes
      const C=new Float32Array(color.array.length)
      const medical=label.includes('再生医療')
      for(let i=0;i<color.count;i++){
        const j=i*3,t=uv.getX(i),val=Math.min(color.array[j],color.array[j+1],color.array[j+2])
        const gain=t===0&&val>160?(medical?1.194:1.142):t===1&&val>85?1.163:1
        for(let q=0;q<3;q++)C[j+q]=color.array[j+q]*gain/255
      }
      g.setAttribute('color',new T.BufferAttribute(C,3))
    }
    if(G.index.length){
      const m=G.build(group,materials.glass,label+' 透明部')
      light.cutouts.push({m,mat:materials.glass,cutout:materials.cutout})
    }
    if(A.index.length){
      const paper=A.build(group,materials.paper,label+' の印刷面')
      ink.push(paper)
      if(screens.length)tex=paper.geometry.attributes.uv.setUsage(T.DynamicDrawUsage)
    }
    if(C.index.length)C.build(group,materials.board(sheet.map),label+' の図版')
    const cells=new Map()
    for(const item of solids){
      const [a,b,r2]=item,r=Math.sqrt(r2)
      for(let i=Math.floor((Math.min(a.x,b.x)-r)/3);i<=Math.floor((Math.max(a.x,b.x)+r)/3);i++){
        for(let j=Math.floor((Math.min(a.z,b.z)-r)/3);j<=Math.floor((Math.max(a.z,b.z)+r)/3);j++){
          const id=i*512+j
          if(!cells.has(id))cells.set(id,[])
          cells.get(id).push(item)
        }
      }
    }
    return {floors,cells,tests,view,rest:sheet&&(()=>sheet.map.dispose())}
  }
  return {V,up,Y,room,XY,center,toward,basis,faceTo,along,curve,white,lit,metal,wood,tau,
    B,G,A,elevation,line,fence,block,disk,floor,box,plate,wall,slab,rod,drum,hoop,print,arcText,archPaper,art,put,tile,mural,monitor,rail,finish,mobile}
}
const station=[room(362,461),room(404,457),room(423,421)]
const step=(name,a,b,dir)=>({code:'E02',name,mode:'walk',zone:'大阪ヘルスケアパビリオン',index:-1,
  p:up(a,dir>0?7.83:1.69).toArray(),t:up(b,dir>0?7.93:1.79).toArray(),fov:65,stairs:true,dir,
  label:dir>0?'ミライのライドで2階へ':'ライドホール1階へ'})
const trips=station.map((p,i)=>{
  const a=center(p,room(373,408),.27)
  return {p,a,up:step('ミライのじぶん',a,room(373,384),1),down:step('カラダ測定ポッド',a,room(374,378),-1)}
})
export function rebornInterior(parent,entry,light,mobile,postAt,eventPaper,bank,west){
  const bench=courtBench(mobile)
  const ink=[],art={value:null},materials={},parts=[]
  const prints={set visible(v){for(const m of ink)m.visible=v}}
  const load=postAt(prints,art,mobile,'osaka-reborn-print',mobile?53:69)
  function zone(name,p,r,build,padding=mobile?32:48){
    const root=new T.Group();root.name='E02 '+name;root.visible=false
    parent.add(root)
    let shape
    function get(){
      if(!shape){
        materials.solid??=surface(light)
        materials.glass??=surface(light,true)
        materials.cutout??=new T.MeshBasicMaterial({visible:false})
        if(!materials.paper){
          materials.paper=eventPaper(light,art)
          // 館内の発光表示と印刷。既存印刷材の同じプログラムを用いる。
          materials.paper.uniforms.night={value:0}
          materials.paper.uniforms.after={value:0}
          materials.board=map=>{
            const m=eventPaper(light,{value:map})
            m.uniforms.night=m.uniforms.after={value:0}
            return m
          }
        }
        let finish=materials
        if(name==='再生医療とミライ人間洗濯機'||name==='ミライの食と文化'){
          if(!materials.indoor){
            const indoor=surface(light)
            for(const key of ['night','after','dusk']){
              const original=light.uniforms[key]
              if(original)indoor.uniforms[key]={get value(){return .225*original.value}}
            }
            materials.indoor=indoor
          }
          finish={...materials,solid:materials.indoor}
        }
        const k=kit(root,light,mobile,finish,root.name,ink)
        build(k,root);shape=k.finish();prints.visible=!!art.value
      }
      return shape
    }
    parts.push({root,p,r,get,padding})
  }
  zone('再生医療とミライ人間洗濯機',room(284,255),19,atriumDisplay)
  zone('ミライの食と文化',room(205,391),21,food)
  zone('カラダ測定ポッド',room(371,391,1.8),19,k=>rebornRooms(k,station,'測定'),mobile?13:19)
  zone('ミライのじぶんと回廊',room(309,335),43,k=>rebornRooms(k,station,'南'))
  zone('都市とヘルスケア',room(350,112),24,k=>rebornRooms(k,station,'北'))
  zone('ミライのヘルスケア1',room(209,382,8),19,healthOne,mobile?9:16)
  zone('ミライのヘルスケア2',room(355,118,7),21,healthTwo,mobile?9:16)
  zone('ミライの都市',room(355,118,2),22,futureCity,mobile?9:15)
  zone('終幕と人生ゲーム',room(333.5,156.8,2),15,finaleAndLife,mobile?9:14)
  // アトリウムの木壁に開口がある版だけで組み立てる（接続例は統合.md）。
  if(hall.challengeBay)zone('リボーンチャレンジ',room(246.8,176.3,2),18,rebornChallenge,mobile?9:14)
  zone('リボーンステージと案内',room(252,484),33,(k,root)=>{
    rebornStage(k,bank,west)
    bench.set(root,materials.solid,forecourt(k,bank))
  })
  const anchor=room(303,287,2)
  let pending,ready
  function printReady(p){
    const job=load(Math.hypot(p.x-anchor.x,p.z-anchor.z,p.y-2))
    if(!job){pending=ready=null;return}
    if(job!==pending){
      pending=job
      ready=new Promise(resolve=>{
        const timer=setTimeout(resolve,1800)
        const done=()=>{clearTimeout(timer);resolve()}
        job.then(done,done)
      })
    }
    return ready
  }
  let lastBench,benchReady,lastPaper,both
  function prepare(p){
    const paper=printReady(p),figure=bench.prepare(p)
    if(!figure)return paper
    if(figure!==lastBench){
      lastBench=figure
      benchReady=new Promise(resolve=>{
        const timer=setTimeout(resolve,1800)
        figure.then(()=>{clearTimeout(timer);resolve()})
      })
      both=undefined
    }
    if(!paper)return benchReady
    if(!both||paper!==lastPaper){lastPaper=paper;both=Promise.all([paper,benchReady])}
    return both
  }
  let stream,second
  function update(p,seconds){
    for(const part of parts){
      const d=p.distanceTo(part.p),show=d<part.r+part.padding
      if(show){
        part.shape=part.get();part.shape.view(p);part.awake=true
      }else if(part.awake&&d>part.r+part.padding+7){
        // 図版の GPU 側の写しだけを返す。戻れば次の描画で同じ画素から載せ直す。
        part.awake=false;part.shape.rest?.()
      }
      part.root.visible=show
    }
    if(!stream&&materials.glass&&(p.x-340.47)**2+(p.z+166.72)**2<74**2)stream=fallingWater(parent,materials,light,mobile)
    if(!second&&materials.glass&&(p.x-311.62)**2+(p.z+178.55)**2<74**2)second=fallingWater(parent,materials,light,mobile,true)
    if(stream)stream(p,seconds)
    if(second)second(p,seconds)
    prepare(p)
  }
  function access(x,z,eye=1.67){
    if(x<300||x>405||z< -273||z> -152||eye>8.44)return
    const h=eye-1.67
    if(entry.interiorWall(x,z,h))return false
    let found,score=Infinity
    const nearby=[]
    for(const {p,r,get} of parts){
      if((x-p.x)**2+(z-p.z)**2>(r+3)**2)continue
      const shape=get()
      nearby.push(shape)
      for(const f of shape.floors){
        if(!inside(f.path,x,z))continue
        const y=typeof f.h==='number'?f.h:f.h(x,z)
        const delta=Math.abs(y-h)
        if(delta>.72||delta-f.priority>=score)continue
        found=y;score=delta-f.priority
      }
    }
    const cell=Math.floor(x/3)*512+Math.floor(z/3)
    for(const {cells,tests} of nearby){
      const solids=cells.get(cell)
      if(solids)for(const [a,b,r,y] of solids)if(Math.abs(h-y)<1.45&&distance2(x,z,a,b)<r)return false
      for(const [path,y] of tests)if(Math.abs(h-y)<1.45&&inside(path,x,z))return false
    }
    if(found!==undefined)return found
    if(h>.8&&nearby.length&&x>314&&x<399&&z< -165&&z> -264)return false
  }
  function prompt({mode,base:p}){
    if(mode!=='walk'||p.x<341||p.x>379||p.z< -197||p.z> -160)return
    for(const t of trips)if((p.x-t.a.x)**2+(p.z-t.a.z)**2<2.22**2)return p.y>4?t.down:t.up
  }
  return {prepare,update,access,prompt,trips}
}

// 下り回廊のカーテンウォール。外殻の三角形を位置・勾配ごと残して透過材へ移す。
export function northGlazing(group,light,faces){
  const panes=batch()
  for(const [a,b,c] of faces){
    if(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()<1e-12)continue
    for(const v of [a,b,c])panes.index.push(panes.pt(v,0x86becd,0,.205))
  }
  const mat=surface(light,true),m=panes.build(group,mat,'E02 下り回廊の外窓')
  light.cutouts.push({m,mat,cutout:new T.MeshBasicMaterial({visible:false})})
  return m
}
