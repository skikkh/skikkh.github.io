import * as T from './lib/three.module.min.js'
import {finishes} from './chuo-gloss.js'

// 仕上げの指定。code は 0–99 が塗装・石・樹脂の粗さ、100–199 が金属の粗さ、201–255 が発光の強さ。
// grain は 模様の番号と割付、最後が箱の縁の丸み（0.4mm単位）。
export function look(code,p=0,a=0,b=0,edge=null,kind='不透明'){return {code,p,a,b,edge,kind}}
export const lamp=power=>look(200+Math.max(1,Math.min(55,Math.round(power/.12))),0,0,0,0)
const table={
 '':look(60),'艶':look(16),'半艶':look(34),'金属':look(124),'鏡面':look(108),'梨地':look(142),'黒艶':look(9),
 '灯':lamp(6.6),'弱灯':lamp(1.5),'標識灯':lamp(2.6),'ガラス':look(20,0,0,0,0,'ガラス'),'側窓':look(18,0,0,0,0,'側窓')
}
// 発光表示は 200+明るさ×50。印刷面は粗さの指定がそのまま使える。LIMIT は束ねる形の頂点数の上限。
const FACE=250,LIMIT=6000

// 同じ形と材質を可動単位ごとに1回の描画にまとめ、退場時にこの場面が所有するものだけを解放する。
export function workshop(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.035,270)
 scene.background=new T.Color(0x05070a)
 const paint=finishes(),maps=new Set(),planes=new T.PlaneGeometry()
 const panel=new T.BufferGeometry()
 panel.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
 panel.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2))
 panel.setIndex([0,1,2]);panel.computeVertexNormals()
 const boxShape=new T.BoxGeometry(),rodShape=new T.CylinderGeometry(.5,.5,1,10,1)
 const thickRod=new T.CylinderGeometry(.5,.5,1,36,1),thinRod=new T.CylinderGeometry(.5,.5,1,6,1)
 // 基本形状は組立の途中でも解放し、仕上げ時に再登録されても一度だけ破棄する。
 const shapes=new Set([panel,boxShape,rodShape,thickRod,thinRod,planes])
 const v=(...a)=>new T.Vector3(...a)
 const up=v(0,1,0),q=new T.Quaternion(),matrix=new T.Matrix4(),p=v(),size=v(),euler=new T.Euler()
 const prints=atlas(maps),welded=new Map()
 // 重なる頂点を1つにまとめた写し。面ごとの法線は保つ。
 function weld(g,mapped){
   const key=g.id+(mapped?'u':'')
   if(welded.has(key))return welded.get(key)
   const {position:a,normal:b,uv:c}=g.attributes,seen=new Map(),keep=[],order=[]
   const near=x=>Math.round(x*2e4)
   for(let i=0;i<a.count;i++){
     const k=[near(a.getX(i)),near(a.getY(i)),near(a.getZ(i)),near(b.getX(i)),near(b.getY(i)),near(b.getZ(i)),mapped?near(c.getX(i))+'/'+near(c.getY(i)):''].join()
     if(!seen.has(k)){seen.set(k,keep.length);keep.push(i)}
     order.push(seen.get(k))
   }
   const out={a,b,c,keep,index:g.index?Array.from(g.index.array,i=>order[i]):order}
   welded.set(key,out)
   return out
 }
 // 数の少ない形は、頂点ごとに色と仕上げを持つ1つの形へ束ねて1回で描く。
 function fuse(m,items){
   const mapped=items.some(o=>o.mapped),n=items.reduce((k,o)=>k+o.w.keep.length*o.list.length,0),count=items.reduce((k,o)=>k+o.w.index.length*o.list.length,0)
   const position=new Float32Array(n*3),normal=new Int16Array(n*4),tint=new Uint8Array(n*4),grain=new Uint8Array(n*4),uv=mapped?new Float32Array(n*2):null
   const index=n>65535?new Uint32Array(count):new Uint16Array(count)
   let i=0,j=0
   for(const {w,list} of items)for(const {at:e,c,l,m:shift} of list){
     const base=i,x=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],y=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],z=e[8]*e[8]+e[9]*e[9]+e[10]*e[10]
     for(const k of w.keep){
       const px=w.a.getX(k),py=w.a.getY(k),pz=w.a.getZ(k),nx=w.b.getX(k),ny=w.b.getY(k),nz=w.b.getZ(k)
       const ax=nx/x,ay=ny/y,az=nz/z,u=e[0]*ax+e[4]*ay+e[8]*az,v=e[1]*ax+e[5]*ay+e[9]*az,q=e[2]*ax+e[6]*ay+e[10]*az
       const s=32767*Math.min(1,Math.hypot(nx,ny,nz))/(Math.hypot(u,v,q)||1)
       position[i*3]=e[0]*px+e[4]*py+e[8]*pz+e[12];position[i*3+1]=e[1]*px+e[5]*py+e[9]*pz+e[13];position[i*3+2]=e[2]*px+e[6]*py+e[10]*pz+e[14]
       normal[i*4]=u*s;normal[i*4+1]=v*s;normal[i*4+2]=q*s
       tint[i*4]=c>>16&255;tint[i*4+1]=c>>8&255;tint[i*4+2]=c&255;tint[i*4+3]=l.code
       grain[i*4]=l.p+32*(shift||0);grain[i*4+1]=l.a;grain[i*4+2]=l.b
       if(uv&&w.c){uv[i*2]=w.c.getX(k);uv[i*2+1]=w.c.getY(k)}
       i++
     }
     for(const k of w.index)index[j++]=base+k
   }
   const g=new T.BufferGeometry()
   g.setIndex(new T.BufferAttribute(index,1));g.setAttribute('position',new T.BufferAttribute(position,3))
   g.setAttribute('normal',new T.BufferAttribute(normal,4,true));g.setAttribute('tint',new T.BufferAttribute(tint,4,true));g.setAttribute('grain',new T.BufferAttribute(grain,4,true))
   if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2))
   shapes.add(g)
   const mesh=new T.InstancedMesh(g,m,1)
   mesh.setMatrixAt(0,matrix.identity())
   return mesh
 }
 function wrap(g,m,list,cells){
   // 頂点は共用し、部材ごとの色と仕上げだけを持つ。
   const shape=new T.BufferGeometry(),n=list.length
   shape.index=g.index
   for(const k of ['position','normal','uv'])if(g.attributes[k])shape.setAttribute(k,g.attributes[k])
   const tint=new Uint8Array(n*4),grain=new Uint8Array(n*4),mesh=new T.InstancedMesh(shape,m,n)
   const cell=cells?new Uint16Array(n*4):null
   list.forEach(({at,c,l,cut,m},i)=>{
     mesh.instanceMatrix.array.set(at,i*16)
     tint.set([c>>16&255,c>>8&255,c&255,l.code],i*4)
     grain.set([l.p+32*(m||0),l.a,l.b,l.edge||0],i*4)
     if(cell)cell.set(cut.map(x=>Math.round(x*65535)),i*4)
   })
   shape.setAttribute('tint',new T.InstancedBufferAttribute(tint,4,true))
   shape.setAttribute('grain',new T.InstancedBufferAttribute(grain,4,true))
   if(cell)shape.setAttribute('cell',new T.InstancedBufferAttribute(cell,4,true))
   shapes.add(shape);shapes.add(g)
   return mesh
 }
 function group(parent=scene,name=null,zone=0){
   const object=new T.Group(),batches=new Map(),labels=[]
   parent.add(object)
   const stamps=[],area=paint.area(name||parent.userData.area||'駅',zone)
   object.userData.area=name||parent.userData.area||'駅'
   // local は斜めの面や車端に向けた作業座標、shift は動く部品の番号（描画側が扉や灯火として動かす）。
   let local=null,shift=0
   const settle=()=>(local?matrix.premultiply(local):matrix).toArray()
   function push(g,l,c){
     const k=g.id+l.kind
     if(!batches.has(k))batches.set(k,{g,kind:l.kind,list:[]})
     batches.get(k).list.push({at:settle(),c,l,m:shift})
   }
   function add(g,l,c,x,y,z,w,h,d){
     matrix.compose(p.set(x,y,z),q,size.set(w,h,d))
     push(g,l,c)
   }
   function resolve(type,c){
     if(typeof type==='object'&&type)return type
     if(type)return table[type]||table['']
     return c===0xa9b1b4||c===0xb5b9bb||c===0xc9cdd0?table['金属']:table['']
   }
   function detail(g,type,x,y,z,c,ry=0,scale=1,rx=0,rz=0){
     q.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
     const s=typeof scale==='number'?[scale,scale,scale]:scale
     add(g,resolve(type,c),c,x,y,z,...s)
   }
   function box(x,y,z,w,h,d,c,type='',rz=0,rx=0,ry=0){
     q.setFromEuler(euler.set(rx,ry,rz,'XYZ'))
     const l=resolve(type,c),least=Math.min(w,h,d)
     const edge=l.edge??Math.min(9,Math.round(least*.16/.0004))
     add(boxShape,l.edge===edge?l:{...l,edge},c,x,y,z,w,h,d)
   }
   function bar(a,b,width,c,type='',shape=rodShape){
     const vec=v(...b).sub(p.set(...a)),h=vec.length()
     q.setFromUnitVectors(up,vec.normalize())
     add(width>.24&&shape===rodShape?thickRod:shape,resolve(type,c),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,width,h,width)
   }
   const wire=(a,b,width,c,type='')=>bar(a,b,width,c,type,thinRod)
   function facet(a,b,c,color,type=''){
     const m=v(...a),u=v(...b).sub(m),w=v(...c).sub(m)
     matrix.makeBasis(u,w,u.clone().cross(w).normalize()).setPosition(m)
     push(panel,{...resolve(type||'半艶',color),kind:'両面',edge:0},color)
   }
   // 広い面を2枚の三角形で張る。angle は z+ 向きからの水平の回転、tilt は面の起き上がり。
   function sheet(x,y,z,w,h,c,type='',angle=0,tilt=0){
     q.setFromEuler(euler.set(tilt,angle,0,'YXZ'))
     add(planes,resolve(type,c),c,x,y,z,w,h,1)
   }
   // 固定の看板。art を渡すと独自の版下、文字だけなら1行で組む。
   function sign(x,y,z,w,h,angle,msg,bg='#111921',fg='#fff',{art=null,px=0,power=0,tilt=0,rough=30,roll=0}={}){
     const cell=prints.place(msg,w,h,bg,fg,art,px)
     q.setFromEuler(euler.set(tilt,angle,roll,'YXZ'))
     matrix.compose(p.set(x,y,z),q,size.set(w,h,1))
     labels.push({at:settle(),c:0xffffff,l:look(power?Math.min(255,200+Math.round(power*50)):rough),cell,m:shift})
   }
   // 地の仕上げを透かす1色の文字や記号。塗装の上へ直接刷った表記に使う。
   function decal(x,y,z,w,h,angle,msg,color,{art=null,px=0,tilt=0,rough=40,roll=0}={}){
     const cell=prints.place(msg,w,h,null,'#fff',art,px)
     q.setFromEuler(euler.set(tilt,angle,roll,'YXZ'))
     matrix.compose(p.set(x,y,z),q,size.set(w,h,1))
     stamps.push({at:settle(),c:color,l:look(rough),cell,m:shift})
   }
   // 動く表示。同じ内容の面を何か所に置いても画像1枚・描画1回で済ませる。
   function screen(name,width,height,places,power=1){
     const canvas=document.createElement('canvas')
     canvas.width=width;canvas.height=height
     const map=new T.CanvasTexture(canvas)
     map.colorSpace=T.SRGBColorSpace;map.name=name;map.anisotropy=4
     maps.add(map)
     const list=places.map(([x,y,z,w,h,angle,tilt=0])=>{
       q.setFromEuler(euler.set(tilt,angle,0,'YXZ'))
       matrix.compose(p.set(x,y,z),q,size.set(w,h,1))
       return {at:settle(),c:0xffffff,l:look(Math.min(255,Math.round(FACE*power))),cut:[0,0,1,1],m:shift}
     })
     const mesh=wrap(planes,paint.make(area,'印刷',map),list,true)
     mesh.name=name;object.add(mesh)
     return mesh
   }
   function finish(){
     const small=new Map(),place=(mesh,kind)=>{if(kind==='ガラス'||kind==='側窓')mesh.renderOrder=2;object.add(mesh)}
     for(const o of batches.values()){
       // 縁を丸める箱と、個々の中心から動きを求める可動柵の扉は束ねない。
       const solid=o.kind==='不透明'&&o.g===boxShape,mapped=o.list.some(i=>i.l.p===11||i.l.p===17||i.l.p===20)
       const w=!solid&&o.g.attributes.position.count*o.list.length<4*LIMIT&&!o.list.some(i=>i.m===7)?weld(o.g,mapped):null
       if(w&&w.keep.length*o.list.length<=LIMIT){
         if(!small.has(o.kind))small.set(o.kind,[])
         small.get(o.kind).push({w,mapped,...o})
       }else place(wrap(o.g,paint.make(area,o.kind),o.list),o.kind)
     }
     for(const [kind,items] of small){
       const m=paint.make(area,kind)
       place(items.length>1?fuse(m,items):wrap(items[0].g,m,items[0].list),kind)
       if(items.length>1)for(const o of items)shapes.add(o.g)
     }
     for(const [kind,set] of [['印刷',labels],['転写',stamps]])if(set.length){
       const mesh=wrap(planes,paint.make(area,kind,prints.map),set.map(l=>({...l,cut:l.cell.uv})),true)
       mesh.name=kind==='印刷'?'看板':'表記';mesh.renderOrder=kind==='印刷'?0:1;object.add(mesh)
       set.length=0
     }
     batches.clear()
     return object
   }
   // 作業座標の指定。x は見る人の右、y は上、z は手前。引数なしで元へ戻す。
   function frame(origin,right,above,toward){
     local=origin?new T.Matrix4().makeBasis(v(...right),v(...above),v(...toward)).setPosition(...origin):null
   }
   return {object,area,box,bar,wire,facet,sheet,sign,decal,screen,finish,detail,resolve,frame,move:k=>{shift=k}}
 }
 // 同じ造りの車両を2両目以降は頂点も行列も共用して置く。
 function repeat(source,parent){
   const object=new T.Group()
   parent.add(object)
   for(const o of source.children){
     if(o.isGroup){const g=repeat(o,object);g.position.copy(o.position);g.userData={...o.userData};g.name=o.name;continue}
     const mesh=new T.InstancedMesh(o.geometry,o.material,0)
     mesh.instanceMatrix=o.instanceMatrix;mesh.count=o.count;mesh.renderOrder=o.renderOrder;mesh.name=o.name
     if(!o.boundingSphere)o.computeBoundingSphere()
     mesh.boundingSphere=o.boundingSphere
     object.add(mesh)
   }
   object.userData={...source.userData}
   return object
 }
 function dispose(){
   scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
   paint.dispose()
   for(const g of shapes)g.dispose()
   for(const map of maps)map.dispose()
   maps.clear();shapes.clear();welded.clear();scene.clear();prints.clear()
 }
 return {scene,camera,group,repeat,dispose,shared:paint.shared,mirror:paint.mirror,area:paint.area,make:paint.make,maps,prints}
}

// 分けて進める組立を最後まで続けて行う。
export function complete(steps){
 for(;;){const r=steps.next();if(r.done)return r.value}
}
// 固定の看板を1枚の画像に詰める。高さの近いものを同じ段に並べ、置いた順にその場で描く。
function atlas(maps){
 const W=2048,H=1536,cells=new Map(),rows=[]
 let map=null,c=null,used=0
 function open(){
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
   map=new T.CanvasTexture(canvas);map.name='固定看板'
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;maps.add(map)
   c=canvas.getContext('2d')
 }
 function place(msg,w,h,bg,fg,art,px){
   if(!map)open()
   const key=[msg,(w/h).toFixed(2),bg,fg].join('|')
   if(cells.has(key))return cells.get(key)
   const high=px||Math.max(18,Math.min(150,Math.round(62*(h/.2)**.62)))
   const wide=Math.min(W-4,Math.round(high*w/h)),need=Math.ceil((high+4)/6)*6
   // 駅と車両の96面。文字を縮めず、少し背の高い既存の段の余白も使う。
   let row=rows.filter(r=>r.h>=need&&r.h<=need*1.8+6&&r.x+wide+2<=W).sort((a,b)=>a.h-b.h)[0]
   if(!row){
     if(used+need>H)throw Error('看板の画像に収まりません')
     row={x:2,y:used+2,h:need};rows.push(row);used+=need
   }
   const {x,y}=row
   row.x+=wide+4
   c.save();c.translate(x,y)
   if(bg){c.fillStyle=bg;c.fillRect(-1,-1,wide+2,high+2)}
   c.beginPath();c.rect(0,0,wide,high);c.clip()
   const ink=pen(c);ink.ground=bg||'rgba(0,0,0,0)'
   if(art)art(ink,wide,high)
   else ink.text(msg,wide/2,high*.53,high*.62,wide*.94,fg)
   c.restore()
   map.needsUpdate=true
   const cell={uv:[x/W,1-(y+high)/H,(x+wide)/W,1-y/H]}
   cells.set(key,cell)
   return cell
 }
 return {place,get used(){return used/H},get map(){if(!map)open();return map},clear(){cells.clear();rows.length=0;map=c=null}}
}
// 看板と表示器で共用する書き込み。
export function pen(c){
 const face='"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif'
 return {c,
   rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)},
   round(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},
   text(s,x,y,n,max,col='#f4f7f8',align='center',weight=600){
     c.fillStyle=col;c.font=weight+' '+n+'px '+face;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
   },
   disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()},
   ring(x,y,r,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,7);c.stroke()},
   path(col,...pts){c.fillStyle=col;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill()},
   line(col,w,...pts){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()}
 }
}
