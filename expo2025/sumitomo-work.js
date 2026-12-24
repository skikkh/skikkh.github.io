// 住友館の近景を数コマに分けて組む仕組み。館の本体（sumitomo.js）と、入館後に読み込む部分（sumitomo-visit.js）で共用する。
import * as T from './lib/three.module.min.js'
// 持ち時間は1コマに約4msで、館の全部品で共有する。
// make は区切りごとに yield する関数。見える所まで来たら urgent にして、残りをその場で仕上げる。
export function workshop(){
 const jobs=new Map()
 let until=0
 return {
   frame(){until=performance.now()+4},
   advance(name,make,urgent){
     if(!urgent&&performance.now()>=until)return
     let steps=jobs.get(name)
     if(!steps)jobs.set(name,steps=make())
     for(;;){
       const {done,value}=steps.next()
       if(done){jobs.delete(name);return value}
       if(!urgent&&performance.now()>=until)return
     }
   },
   cancel:name=>jobs.delete(name),
   has:name=>jobs.has(name)
 }
}
// 区切り付きの組立を、その場で最後まで進める。
export function finishNow(steps){
 for(;;){
   const {done,value}=steps.next()
   if(done)return value
 }
}
// computeVertexNormals と同じ、面積で重みを付けた頂点法線。大きな形でも歩行を止めないよう区切って求める。
export function* normals(g){
 const p=g.attributes.position.array,index=g.index.array,out=new Float32Array(p.length)
 for(let t=0;t<index.length;t+=3){
   if(t%60000===59997)yield
   const a=index[t]*3,b=index[t+1]*3,c=index[t+2]*3
   const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2],vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2]
   const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
   for(const i of [a,b,c]){out[i]+=x;out[i+1]+=y;out[i+2]+=z}
 }
 yield
 for(let i=0;i<out.length;i+=3){
   const l=Math.hypot(out[i],out[i+1],out[i+2])||1
   out[i]/=l;out[i+1]/=l;out[i+2]/=l
 }
 g.setAttribute('normal',new T.BufferAttribute(out,3))
}
// 岩・根・幹のような丸い面の、頂点で均した向き。形と当たりは変えず、面の折れ目が陰影に出るのを抑えるために材質へ渡す。
// 同じ位置の頂点をまとめ、面の広さで重みを付ける。角の立った箱や板は向きが揃わないので 0 のまま残し、面ごとの向きを使わせる。
export function* softened(pos,idx,rounded){
 const n=pos.length/3,group=new Int32Array(n).fill(-1),places=new Map()
 const grid=v=>Math.round(v*1024)+65536
 for(let i=0;i<n;i++){
   if(i%40000===39999)yield
   if(!rounded(i))continue
   const key=(grid(pos[3*i])*131072+grid(pos[3*i+1]))*131072+grid(pos[3*i+2])
   let g=places.get(key)
   if(g===undefined)places.set(key,g=places.size)
   group[i]=g
 }
 yield
 const sum=new Float32Array(3*places.size),area=new Float32Array(places.size)
 places.clear()
 for(let t=0;t<idx.length;t+=3){
   if(t%60000===59997)yield
   const i=idx[t],j=idx[t+1],k=idx[t+2]
   if(group[i]<0||group[j]<0||group[k]<0)continue
   const a=3*i,b=3*j,c=3*k
   const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2]
   const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)
   for(let h=t;h<t+3;h++){
     const g=group[idx[h]]
     sum[3*g]+=x;sum[3*g+1]+=y;sum[3*g+2]+=z;area[g]+=l
   }
 }
 yield
 const out=new Int8Array(3*n)
 for(let i=0;i<n;i++){
   if(i%40000===39999)yield
   const g=group[i]
   if(g<0)continue
   const x=sum[3*g],y=sum[3*g+1],z=sum[3*g+2],l=Math.hypot(x,y,z)
   if(l<.68*area[g]||!l)continue
   out[3*i]=Math.round(127*x/l);out[3*i+1]=Math.round(127*y/l);out[3*i+2]=Math.round(127*z/l)
 }
 return new T.BufferAttribute(out,3,true)
}

// 大きな区画は通常の配列を伸ばしてから描画用に複写せず、初めから属性ごとに書く。
// 容量は初期値。部材を増やした場合も伸長し、使用した範囲だけを描画へ渡す。
// 森の座標は折返しの変形と法線の集計が済むまで倍精度を保つ。
export function meshStore(vertices,faces,{compact=false,round=false}={}){
 let count=0,length=0
 let pos=round?new Float64Array(vertices*3):new Float32Array(vertices*3)
 let col=new Uint8Array(vertices*3)
 let style=compact?new Uint8Array(vertices*2):new Float32Array(vertices*2)
 let uv=compact?new Int8Array(vertices*2):new Float32Array(vertices*2)
 const Index=vertices>65535?Uint32Array:Uint16Array
 let curved=round&&new Uint8Array(vertices)
 let index=new Index(faces*3)
 function grow(a,size){
   const next=new a.constructor(size)
   next.set(a)
   return next
 }
 function vertex(x,y,z,t,k,f,u,v){
   if(count===vertices){
     vertices+=Math.ceil(vertices/2)
     pos=grow(pos,vertices*3);col=grow(col,vertices*3)
     style=grow(style,vertices*2);uv=grow(uv,vertices*2)
     if(round)curved=grow(curved,vertices)
   }
   if(count===65535&&index instanceof Uint16Array)index=new Uint32Array(index)
   const i=count*3,j=count*2
   pos[i]=x;pos[i+1]=y;pos[i+2]=z
   col[i]=t>>>16;col[i+1]=t>>>8;col[i+2]=t
   if(round)curved[count]=round(k)
   if(compact){
     const kind=style[j]=Math.round(k*4)
     style[j+1]=Math.round(T.MathUtils.clamp(f*127,0,255))
     if(kind===9||kind===13||kind===44){
       uv[j]=Math.round(T.MathUtils.clamp(u,-1,1)*127)
       uv[j+1]=Math.round(T.MathUtils.clamp(v,-1,1)*127)
     }
   }else{
     style[j]=k;style[j+1]=f;uv[j]=u;uv[j+1]=v
   }
   return count++
 }
 const idx={
   get length(){return length},
   push(){
     const end=length+arguments.length
     if(end>index.length)index=grow(index,Math.max(end,Math.ceil(index.length*1.5)))
     for(let i=0;i<arguments.length;i++)index[length++]=arguments[i]
     return length
   },
   // 開口を閉じる面を末尾へ移す。
   splice(start){
     const tail=index.slice(start,length)
     length=start
     return tail
   }
 }
 function* geometry(){
   const g=new T.BufferGeometry(),coords=pos.subarray(0,count*3),ids=index.subarray(0,length)
   if(round){
     g.setAttribute('normal',yield* softened(coords,ids,i=>curved[i]))
     yield
   }
   g.setAttribute('position',new T.BufferAttribute(round?new Float32Array(coords):coords,3))
   g.setAttribute('color',new T.BufferAttribute(col.subarray(0,count*3),3,true))
   g.setAttribute('style',new T.BufferAttribute(style.subarray(0,count*2),2))
   g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,count*2),2,compact))
   g.setIndex(new T.BufferAttribute(ids,1))
   yield
   g.computeBoundingSphere()
   return g
 }
 return {vertex,idx,get count(){return count},get pos(){return pos.subarray(0,count*3)},geometry}
}
