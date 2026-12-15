// 門・番号が一致し、連続して輪郭を追えた旗だけを対象とする。
import * as T from './lib/three.module.min.js'
import {folds} from './flag-folds.js'

const nx=16,ny=7,row=nx+1,count=row*(ny+1),length=count*3
function decode(original,encoded){
 const bytes=atob(encoded)
 const frames=[]
 const work=new T.BufferGeometry()
 const p=new T.Float32BufferAttribute(original,3)
 work.setAttribute('position',p)
 const indices=[]
 for(let y=1;y<=ny;y++)for(let x=1;x<=nx;x++){
   const b=y*row+x,a=b-row
   indices.push(a-1,b-1,b,b,a,a-1)
 }
 work.setIndex(indices)
 // 16×8点。各行最初の頂点は支持辺なので変位を格納しない。
 const step=nx*(ny+1)*3*2
 if(!bytes.length||bytes.length%step)throw Error('旗布の記録長が不正です')
 for(let k=0;k<bytes.length;){
   for(let i=0;i<length;i++){
     if(i%(row*3)<3)continue
     const q=bytes.charCodeAt(k++)|bytes.charCodeAt(k++)<<8
     p.array[i]=original[i]+(q<<16>>16)*.00025
   }
   work.computeVertexNormals()
   frames.push([p.array.slice(),work.attributes.normal.array.slice()])
 }
 work.dispose()
 return frames
}

export function flagPlayback(g,east,rectangles,light){
 const attrs=[g.attributes.position,g.attributes.normal]
 const clips=[]
 for(const [id,first,code] of rectangles){
   const record=folds[(east?'東':'西')+id]
   if(!record||record[0]!==code)continue
   const offset=first*3
   const rest=attrs.map(attr=>attr.array.slice(offset,offset+length))
   clips.push({offset,rest,frames:decode(rest[0],record[2]),start:record[1]})
 }
 for(const attr of attrs)attr.setUsage(T.DynamicDrawUsage)
 let previous=null
 return seconds=>{
   // 夜の映像から変位を抽出できていない。時刻が渡されない場合も従来の静止形状に戻す。
   const active=Number.isFinite(seconds)&&!light.uniforms.night.value
   const now=active?seconds:null
   if(now===previous||!clips.length)return
   previous=now
   for(const attr of attrs)attr.clearUpdateRanges()
   for(const {offset,rest,frames,start} of clips){
     const n=frames.length
     const frame=active?T.MathUtils.euclideanModulo((seconds-start)*10,n):0
     const j=Math.floor(frame),weight=frame-j
     const a=active?frames[j]:rest,b=active?frames[(j+1)%n]:rest
     for(let k=0;k<2;k++){
       const attr=attrs[k],buffer=attr.array,x=a[k],y=b[k]
       for(let i=0;i<length;i++)buffer[offset+i]=x[i]+(y[i]-x[i])*weight
       attr.addUpdateRange(offset,length)
     }
   }
   for(const attr of attrs)attr.needsUpdate=true
 }
}
