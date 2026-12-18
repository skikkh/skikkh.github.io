// 静けさの森東。公式348-2/3、06OC95883E。手すり外の土と叢だけ。
// 森の40cm頂点を共用。ゼロは既設面を維持し、北の既設斜面へ接続する。
const lip=[[70.8,-106.98],[71.0,-106.62],[71.4,-106.38],[71.8,-106.21],[72.0,-106.01],[72.6,-105.7],[73.0,-105.38],[73.4,-105.29],[74.0,-105.16],[74.6,-105.15],[75.0,-105.1],[75.8,-104.91],[76.2,-104.76],[77.0,-104.55],[77.4,-104.32],[77.8,-104.04],[78.0,-103.64],[78.2,-103.7],[78.4,-104.1],[78.6,-104.27]]
function depth(x,z){
 if(x<70.8||x>=78.6)return -1
 let i=1
 while(lip[i][0]<x)i++
 const [a,b]=lip[i-1],[c,d]=lip[i]
 return Math.min(b+(d-b)*(x-a)/(c-a)-z,-.79*(x-77.8)-.61*(z+102.84)-.13,x-70.8,78.78-.52*Math.min(2,Math.max(0,-z-105.1))-x,z+108.4)
}
const grass=atob('bGxsZ2VaJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbGxsa2tlUgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbGxsbGxhS1UBAF9REwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGxsbGJaQ19aMhcAEB5MVVFAMkxPAAAAAAAAAAAAAAAAAAAAAAAAAABsSFVXRUxSVD0BGkVgXV1bVlZITjkQWgAAAAAAAAAAAAAAAAAAAAAAAAApMzpUYVpSTFJVV2NkX15SSlBJQSgRDwAAAAAAAAAAAAAAAAAAAAAAHTxeZmZeWlhZXmFfXFhXVVBMWDEQDxUXFQAAAAAAAAAAAAAAAAAAAABDYGVkY2hqbmpubGloZWZiYVUYGxw6P2VOAAAAAAAAAAAAAAAAAAAAVWRlZ2tpbHB2dXNzc3BwXllWU1xba2cqAQAAADEAAAAAAAAAAAAAADRTXmVaXVdiXmZobGlrYWFdXWldX10BAQEAAFhYAAAAAAAAAAAAAAAAAAAAAQEBKFpcYWVkYWBicnBuYFtVUwEASABmAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASVVdbZ2tqZV1bV1UBbGVhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaWF9bVltdXFgBAU1LAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVJUWVlSUEtDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABOUlJTT0M6AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUdSTTsBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABLRAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA')
function cell(i,j){return i>=0&&i<39&&j>=0&&j<19?grass.charCodeAt(i+j*39):0}
export function rampLevels(y,rgba,x0,z0,nx,step,width,scale){
 if(step!==.4||scale!==10)return
 const col=Math.round((70.8-x0)/step),row=Math.round((-108.4-z0)/step)
 const table=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECAwQFBQUGBQUFBQUFBQYBAAAAAAMOFR0lJygoKSsrKignKR0DAAAAAAMQGig1Oj0+QUNCPjs6OyoEAAAAAAEIFCAxOTxAQUJBPTs6OjUPAAAAAAAABA4hLDI1ODw6Nzg2NDAdAQAAAAAAAAEJFhsfIyotLCwvLykiCgAAAAAAAAAAAQIDBAkPExgeIyAdFAEAAAAAAAAAAAAAAAAAAQQJDRIUFggAAAAAAAAAAAAAAAAAAAAAAAIIDwYAAAAAAAAAAAAAAAAAAAAAAAAABAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAA')
 for(let n=0;n<table.length;n++){
   const h=table.charCodeAt(n)
   if(h)y[col+n%21+nx*(row+Math.floor(n/21))]=h
 }
 // 10cm材質格子。通路のマスクと進入判定チャンネルは変更しない。
 for(let j=-1083;j<=-1036;j++)for(let i=709;i<=786;i++){
   const x=i/10,z=j/10,d=depth(x,z)
   if(d<=0)continue
   const n=4*(i-x0*10+width*(j-z0*10))
   if(rgba[n+1]||rgba[n+3])continue
   let s=0,w=0
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
     const v=cell(Math.round((i-710)/2)+a,Math.round((j+1072)/2)+b)
     if(!v)continue
     const f=(2-Math.abs(a))*(2-Math.abs(b))
     s+=f*Math.min(1,(v-1)/39);w+=f
   }
   const fade=Math.min(1,d*7.6,(z+108.4)*1.1),v=w?s/w:(x<77.2?.72:0)
   rgba[n]=Math.max(rgba[n],Math.round(fade*(93+144*v)))
   rgba[n+2]=Math.max(rgba[n+2],Math.round(fade*250))
 }
}
// 植生のある格子に限り通り抜けを止める。手すりの内側を空ける。
export function rampBlocked(x,z){
 if(x<70.74||x>78.89||z< -107.53||z> -103.49)return false
 const i=Math.round((x-71)*5),j=Math.round((z+107.2)*5)
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
   if(cell(a,b)<16)continue
   if((x-71-a*.2)**2+(z+107.2-b*.2)**2<.295**2)return true
 }
 return false
}
export function rampBed(cells,key){
 const byTile=new Map()
 for(let n=0;n<grass.length;n++){
   const h=grass.charCodeAt(n)
   if(!h)continue
   const u=355+n%39,v=-536+Math.floor(n/39),t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
   if(!t?.interior||t.local||t.guide||t.school||t.shadowOnly)continue
   if(!byTile.has(t))byTile.set(t,[])
   if(h>1)byTile.get(t).push(u/5,v/5,(h-1)*.01)
 }
 for(const [t,add]of byTile){
   const orig={...t}
   t.monaco=(make,ground,low)=>{
     // 既設の乱数と手前以外の全ての個体を残す。
     const rows=make(orig,ground),out=[]
     for(let k=0;k<rows.length;k+=9){
       const i=Math.round((rows[k]-71)*5),j=Math.round((rows[k+2]+107.2)*5)
       if(cell(i,j))continue
       for(let a=0;a<9;a++)out.push(rows[k+a])
     }
     if(!low)for(let k=0;k<add.length;k+=3){
       const u=add[k],v=add[k+1],h=add[k+2]
       const phase=Math.sin(u*4.983+v*6.54)*Math.sin(u*5.132-v*3.39)
       const arc=Math.abs(9.32*u+16.12*v+3.43*phase)
       for(let c=0;c<(h>.57?2:1);c++){
         const t=(arc+2.39996*c)%6.2831853
         const d=c?.066:.044*phase,x=u+d*Math.cos(t),a=v+d*Math.sin(t)
         // 舗装との境に見えるのは葉先。株元は植え込みの内側に置く。
         const inset=Math.max(0,.247+.034*phase-depth(x,a))
         const z=a-inset
         const w=Math.min(.198+.205*h+inset*.58,.247+depth(x,z)*.43,-.79*(x-77.8)-.61*(z+102.84)-.062)
         if(w<.08)continue
         const y=ground(x,z)
         const stem=Math.max(.107,h+ground(u,v)-y)
         out.push(x,y-.009,z,w,stem*(1.028+.12*Math.sin(t)+.107*phase)+.009,t,.91+.138*phase,1.046+.051*Math.sin(t),0)
       }
     }
     return new Float32Array(out)
   }
 }
}
