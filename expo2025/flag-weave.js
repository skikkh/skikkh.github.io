// 門・番号が一致し、連続して輪郭を追えた旗だけを対象とする。
import * as T from './lib/three.module.min.js'
import {readFold} from './flag-folds.js'

const nx=16,ny=7,row=nx+1,count=row*(ny+1),length=count*3,step=nx*(ny+1)*3
function makeWork(){
 const work=new T.BufferGeometry()
 const indices=[]
 for(let y=1;y<=ny;y++)for(let x=1;x<=nx;x++){
   const b=y*row+x,a=b-row
   indices.push(a-1,b-1,b,b,a,a-1)
 }
 work.setIndex(indices)
 return work
}

// 10Hzの補間に必要な隣接2コマだけを保持。法線の生成順序とFloat32の丸めは元と同じ。
function slot(){
 const position=new T.BufferAttribute(new Float32Array(length),3)
 const normal=new T.BufferAttribute(new Float32Array(length),3)
 return {index:-1,position,normal,arrays:[position.array,normal.array]}
}
function frame(work,clip,target,index){
 if(target.index!==index){
   const original=clip.rest[0],p=target.position.array
   p.set(original)
   let k=index*step
   // 16×8点。各行最初の頂点は支持辺なので変位を格納しない。
   for(let i=0;i<length;i++){
     if(i%(row*3)<3)continue
     p[i]=original[i]+clip.samples[k++]*.00025
   }
   work.setAttribute('position',target.position)
   work.setAttribute('normal',target.normal)
   work.computeVertexNormals()
   target.index=index
 }
 return target.arrays
}

export function flagPlayback(g,east,rectangles,light){
 const attrs=[g.attributes.position,g.attributes.normal]
 const clips=[]
 for(const [id,first,code] of rectangles){
   const record=readFold((east?'東':'西')+id,code)
   if(!record)continue
   const offset=first*3
   const rest=attrs.map(attr=>attr.array.slice(offset,offset+length))
   clips.push({offset,rest,...record,left:slot(),right:slot()})
 }
 for(const attr of attrs)attr.setUsage(T.DynamicDrawUsage)
 let previous=null,work
 return seconds=>{
   // 夜の映像から変位を抽出できていない。時刻が渡されない場合も従来の静止形状に戻す。
   const active=Number.isFinite(seconds)&&!light.uniforms.night.value
   const now=active?seconds:null
   if(now===previous||!clips.length)return
   previous=now
   if(active&&!work)work=makeWork()
   for(const attr of attrs)attr.clearUpdateRanges()
   for(const clip of clips){
     const {offset,rest,samples,start,left,right}=clip
     let a=rest,b=rest,weight=0
     if(active){
       const n=samples.length/step
       const t=T.MathUtils.euclideanModulo((seconds-start)*10,n)
       const j=Math.floor(t),next=(j+1)%n
       weight=t-j
       // 逆再生・末尾での折返し・時刻ジャンプでも、既存のコマは上書きしない。
       const swap=right.index===j||left.index===next
       a=frame(work,clip,swap?right:left,j)
       b=frame(work,clip,swap?left:right,next)
     }
     for(let k=0;k<2;k++){
       const attr=attrs[k],buffer=attr.array,x=a[k],y=b[k]
       for(let i=0;i<length;i++)buffer[offset+i]=x[i]+(y[i]-x[i])*weight
       attr.addUpdateRange(offset,length)
     }
   }
   for(const attr of attrs)attr.needsUpdate=true
 }
}
